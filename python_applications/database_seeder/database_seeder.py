import math
import sys
from dataclasses import dataclass
from datetime import timedelta, date, datetime
import pymysql
import numpy as np
from dateutil import tz

DB_HOST = "localhost"
PORT = 3306
USER = "root"
PASSWORD = "comsc"
DATABASE = "tfw_cycles"
START_DATE = (date.today() - timedelta(days=365)).isoformat()
END_DATE = date.today().isoformat()
FREQ_MINUTES = 30
BATCH_SIZE = 1000
TIMEZONE = "Europe/London"
NOISE = 0.15
RANDOM_SEED = 42
SENSORS_PER_STATION = 10

CAP_REF  = 39.0
CAM_REF  = 2.0
MIN_S    = 0.2
MAX_S    = 1.0

def get_max_utilisation_for_stations(capacity):
    small_def = 20
    large_def = 40

    min_utilisation = 1.0
    max_utilisation = 2.0

    if capacity <= small_def:
        return min_utilisation
    elif capacity >= large_def:
        return max_utilisation
    else:
        ratio = (capacity - small_def) / (large_def - small_def)
        return min_utilisation + ratio * (max_utilisation - min_utilisation)


_day_intensity_cache = {}

@dataclass
class Station:
    id: int
    name: str
    capacity: int

def connect_mariadb(host, port, user, password, db):
    return pymysql.connect(
        host=host, port=port, user=user, password=password, database=db,
        charset="utf8mb4", autocommit=False, cursorclass=pymysql.cursors.DictCursor
    )

def fetch_stations_and_cameras(connection):
    with connection.cursor() as cur:
        cur.execute(f"SELECT id, name, capacity from station ORDER BY id")
        stations = [Station(**row) for row in cur.fetchall()]

        cur.execute("""
            SELECT sc.station_id, sc.camera_id
            FROM station_cameras sc
            JOIN camera c ON c.id = sc.camera_id
            ORDER BY sc.station_id, sc.camera_id
        """)

        station_camera_map = {}
        for row in cur.fetchall():
            station_camera_map.setdefault(row["station_id"], []).append(row["camera_id"])

        return stations, station_camera_map


def create_sensors_for_stations(connection, stations):
    sensor_rows = []
    station_sensor_map = {}
    
    for station in stations:
        sensor_ids = []
        for i in range(SENSORS_PER_STATION):
            sensor_name = f"Sensor-{station.id}-{i+1}"
            sensor_rows.append((station.id, sensor_name))
        
    with connection.cursor() as cur:
        if sensor_rows:
            cur.execute("DELETE FROM sensor_update_event")
            cur.execute("DELETE FROM station_sensors") 
            cur.execute("DELETE FROM sensor")
            
            sql = "INSERT INTO sensor (station_id, name) VALUES (%s, %s)"
            cur.executemany(sql, sensor_rows)
            
            cur.execute("""
                SELECT s.id, s.station_id, s.name 
                FROM sensor s 
                ORDER BY s.station_id, s.id
            """)
            
            for row in cur.fetchall():
                station_id = row["station_id"]
                sensor_id = row["id"]
                station_sensor_map.setdefault(station_id, []).append(sensor_id)
                
                cur.execute(
                    "INSERT INTO station_sensors (station_id, sensor_id) VALUES (%s, %s)",
                    (station_id, sensor_id)
                )
    
    connection.commit()
    return station_sensor_map


def bell_curve(x, midpoint, sigma):
    # returns the value of x in a bell curve
    return math.exp(-((x - midpoint) ** 2) / (2 * sigma ** 2))


def asym_bell_curve(x, midpoint, sigma_left, sigma_right):
    # returns the value of x in an asymmetric bell curve
    sigma = sigma_left if x < midpoint else sigma_right
    return bell_curve(x, midpoint, sigma)


def hourly_profile(hour, is_weekend):
    base_value = 0.05
    # when i was running the script before there were never really any zeros happening
    # in the small stations, so this will hopefully spread the charts out a bit
    # by making it so that the stations are 'closed' between 12am and 4am
    if 0 <= hour <= 4:
        return 0.0

    # gives weekend days a peak in the middle of the day with a long rolloff
    if is_weekend:
        peak_time = bell_curve(hour, 13, 3.5)
        return base_value + 0.65 * peak_time
    # gives weekdays 3 smaller peaks throughout the day to try to make the data look like
    # there are rush hours
    else:
        morning_rush = asym_bell_curve(hour, 8, 0.8, 0.6)
        evening_rush = asym_bell_curve(hour, 17, 0.8, 1.5)
        lunchtime = bell_curve(hour, 12, 2.5) * 0.25

        return base_value + 0.75 * morning_rush + 0.65 * evening_rush  + lunchtime

def day_intensity(d, station: Station, n_cams: int, rng):

    key = (d.year, d.month, d.day, station.id)
    if key in _day_intensity_cache:
        return _day_intensity_cache[key]

    cap = max(1, station.capacity)
    cams = max(1, n_cams)

    shape = max(-1.35, min(1.0, 0.25 + 12/(cap + 20.0)))
    raw = float(rng.gamma(shape = shape, scale=1.0/0.7))

    s_cap = CAP_REF / (CAP_REF + cap)
    s_cam = CAM_REF / (CAM_REF + float(cams))
    s = max(MIN_S, min(MAX_S, s_cap * s_cam))

    di = 1.0 + s * (raw - 1.0)

    di = max(0.00, min(1.8, di))

    _day_intensity_cache[key] = di
    return di

def monthly_seasonality(month):
    # adds a small multiplier based on the month of the year, winter months are
    # less busy and summer months are more busy
    angle = 2 * math.pi * (month - 1) / 12
    return 1.0 + 0.5 * math.cos(angle - math.pi / 2)


def split_across_cameras(total, camera_ids, rng):
    # This distributes the 'count' across all the cameras in the station.

    n = len(camera_ids)

    if n == 1:
        return [total]

    alpha = np.ones(n) * 1.5
    raw = rng.dirichlet(alpha)
    alloc = np.floor(raw * total).astype(int)
    remainder = total - int(alloc.sum())

    if remainder > 0:
        idx = rng.choice(n, size=remainder, replace=True, p=raw)
        for i in idx:
            alloc[i] += 1
    return alloc.tolist()

def generate_sensor_events_for_timestamp(ts_local, 
                                        stations,
                                        station_to_sensors,
                                        station_to_cameras,
                                        rng):
    
    is_weekend = ts_local.weekday() >= 5
    hour = ts_local.hour
    month = ts_local.month
    d = ts_local.date()
    
    sensor_events = {}
    season = monthly_seasonality(month)
    
    for st in stations:
        sensors = station_to_sensors.get(st.id, [])
        cams = station_to_cameras.get(st.id, [])
        if not sensors:
            continue
            
        base_rate = hourly_profile(hour, is_weekend)
        di = day_intensity(d, st, len(cams), rng)
        
        rate = base_rate * season * di
        station_max_util = get_max_utilisation_for_stations(st.capacity)
        rate = min(rate, 1.0) * station_max_util
        
        for sensor_id in sensors:
            prob_on = min(0.95, rate + rng.normal(0, 0.1))
            is_on = 1 if rng.random() < prob_on else 0
            sensor_events[sensor_id] = is_on
            
    return sensor_events


def generate_counts_for_timestamp(ts_local,
                                  stations,
                                  station_to_cameras,
                                  rng,
                                  noise_scale):

    # returns count data for a timestamp

    is_weekend = ts_local.weekday() >= 5
    hour = ts_local.hour
    month = ts_local.month
    d = ts_local.date()

    result = {}
    season = monthly_seasonality(month)

    for st in stations:
        cams = station_to_cameras.get(st.id, [])
        if not cams:
            continue

        base_rate = hourly_profile(hour, is_weekend)

        di = day_intensity(d, st, len(cams), rng)

        rate = base_rate * season * di
        station_max_util = get_max_utilisation_for_stations(st.capacity)
        rate = min(rate, 1.0) * station_max_util

        cap = max(1, st.capacity)
        cams_count = max(1, len(cams))
        s_cap = CAP_REF / (CAP_REF + cap)
        s_cam = CAM_REF / (CAM_REF + float(cams_count))
        s = max(0.18, min(1.0, s_cap * s_cam))

        scaler = max(0.02, noise_scale * s)
        noise = rng.normal(loc = 1.0, scale = scaler)
        rate = max(0.0, min(1.2, rate * noise))

        lam = max(0.0, st.capacity * rate)
        target_total = int(rng.poisson(lam))

        per_cam = split_across_cameras(target_total, cams, rng)

        result[st.id] = dict(zip(cams, per_cam))

    return result



def bulk_insert_bcu(conn, rows):
    if not rows:
        return
    sql = "INSERT INTO bicycle_count_update (camera_id, timestamp, bike_count) VALUES (%s, %s, %s)"
    with conn.cursor() as cur:
        cur.executemany(sql, rows)
    conn.commit()


def bulk_insert_station_totals(conn, rows):
    if not rows:
        return
    sql = "INSERT INTO station_total_update (station_id, timestamp, total_count) VALUES (%s, %s, %s)"
    with conn.cursor() as cur:
        cur.executemany(sql, rows)
    conn.commit()


def bulk_insert_sensor_events(conn, rows):
    if not rows:
        return
    sql = "INSERT INTO sensor_update_event (sensor_id, timestamp, is_on) VALUES (%s, %s, %s)"
    with conn.cursor() as cur:
        cur.executemany(sql, rows)
    conn.commit()


def main():
    rng = np.random.default_rng(RANDOM_SEED)

    local_tz = tz.gettz(TIMEZONE)

    start_date = datetime.strptime(START_DATE, "%Y-%m-%d").date()
    end_date = datetime.strptime(END_DATE, "%Y-%m-%d").date()
    if end_date <= start_date:
        print("ERROR: end must be after start")
        sys.exit(1)

    start_dt_local = datetime.combine(start_date, datetime.min.time()).replace(tzinfo=local_tz)
    end_dt_local = datetime.combine(end_date, datetime.min.time()).replace(tzinfo=local_tz)

    conn = connect_mariadb(DB_HOST, PORT, USER, PASSWORD, DATABASE)

    stations, mapping = fetch_stations_and_cameras(conn)
    sensor_mapping = create_sensors_for_stations(conn, stations)

    if not stations:
        print("No stations found (check DB or --stations filter).")
        sys.exit(1)

    step = timedelta(minutes = FREQ_MINUTES)
    last_by_camera = {}
    last_by_sensor = {}
    buffer = []
    station_totals_buffer = []
    sensor_events_buffer = []

    ts = start_dt_local
    total_inserts = 0
    total_ticks = 0

    print(f"Seeding from {START_DATE} to {END_DATE} every {FREQ_MINUTES} minutes...")
    while ts < end_dt_local:
        ts_naive = ts.replace(tzinfo=None)
        per_station = generate_counts_for_timestamp(
            ts, stations, mapping, rng,
            noise_scale=NOISE
        )
        sensor_events = generate_sensor_events_for_timestamp(
            ts, stations, sensor_mapping, mapping, rng
        )
        
        # For each camera, insert only on change
        camera_changes_this_tick = False
        for st_id, cam_map in per_station.items():
            for cam_id, val in cam_map.items():
                prev = last_by_camera.get(cam_id, None)
                if prev is None or prev != val:
                    buffer.append((cam_id, ts_naive.strftime("%Y-%m-%d %H:%M:%S.%f"), int(val)))
                    last_by_camera[cam_id] = int(val)
                    camera_changes_this_tick = True

        # For each sensor, insert only on change
        sensor_changes_this_tick = False
        for sensor_id, is_on in sensor_events.items():
            prev = last_by_sensor.get(sensor_id, None)
            if prev is None or prev != is_on:
                sensor_events_buffer.append((sensor_id, ts_naive.strftime("%Y-%m-%d %H:%M:%S.%f"), int(is_on)))
                last_by_sensor[sensor_id] = int(is_on)
                sensor_changes_this_tick = True

        # Calculate station totals if any camera changed
        if camera_changes_this_tick:
            for st_id, cam_map in per_station.items():
                # Calculate total count for this station at this timestamp
                station_total = sum(last_by_camera.get(cam_id, 0) for cam_id in cam_map.keys())
                station_totals_buffer.append((st_id, ts_naive.strftime("%Y-%m-%d %H:%M:%S.%f"), station_total))

        if len(buffer) >= BATCH_SIZE:
            bulk_insert_bcu(conn, buffer)
            total_inserts += len(buffer)
            buffer.clear()

        if len(station_totals_buffer) >= BATCH_SIZE:
            bulk_insert_station_totals(conn, station_totals_buffer)
            station_totals_buffer.clear()
            
        if len(sensor_events_buffer) >= BATCH_SIZE:
            bulk_insert_sensor_events(conn, sensor_events_buffer)
            sensor_events_buffer.clear()
            
        total_ticks += 1
        ts += step

    if buffer:
        bulk_insert_bcu(conn, buffer)
        total_inserts += len(buffer)
        buffer.clear()

    if station_totals_buffer:
        bulk_insert_station_totals(conn, station_totals_buffer)
        station_totals_buffer.clear()
        
    if sensor_events_buffer:
        bulk_insert_sensor_events(conn, sensor_events_buffer)
        sensor_events_buffer.clear()

    print(f"Done. Iterations: {total_ticks}. Rows inserted: {total_inserts}.")

    conn.close()


if __name__ == "__main__":
    main()