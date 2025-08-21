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
MAX_UTILISATION = 1.2
NOISE = 0.07
RANDOM_SEED = 42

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


def bell_curve(x, midpoint, sigma):
    # returns the value of x in a bell curve
    return math.exp(-((x - midpoint) ** 2) / (2 * sigma ** 2))


def asym_bell_curve(x, midpoint, sigma_left, sigma_right):
    # returns the value of x in an asymmetric bell curve
    sigma = sigma_left if x < midpoint else sigma_right
    return bell_curve(x, midpoint, sigma)


def hourly_profile(hour, is_weekend):
    # gives weekend days a peak in the middle of the day with a long rolloff
    if is_weekend:
        peak_time = bell_curve(hour, 13, 3.5)
        return 0.05 + 0.65 * peak_time
    # gives weekdays 3 smaller peaks throughout the day to try to make the data look like
    # there are rush hours
    else:
        morning_rush = asym_bell_curve(hour, 8, 0.8, 0.6)
        evening_rush = asym_bell_curve(hour, 17, 0.8, 1.5)
        lunchtime = bell_curve(hour, 12, 2.5) * 0.25
        baseline = 0.03

        return baseline + 0.75 * morning_rush + 0.65 * evening_rush  + lunchtime

def monthly_seasonality(month):
    # adds a small multiplier based on the month of the year, winter months are
    # less busy and summer months are more busy
    angle = 2 * math.pi * (month - 1) / 12
    return 1.0 + 0.2 * math.cos(angle - math.pi / 2)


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

def generate_counts_for_timestamp(ts_local,
                                  stations,
                                  station_to_cameras,
                                  rng,
                                  max_utilization_scale,
                                  noise_scale):

    # returns count data for a timestamp

    is_weekend = ts_local.weekday() >= 5
    hour = ts_local.hour
    month = ts_local.month

    result = {}
    season = monthly_seasonality(month)

    for st in stations:
        cams = station_to_cameras.get(st.id, [])
        if not cams:
            continue

        base_rate = hourly_profile(hour, is_weekend)

        rate = base_rate * season

        rate = min(rate, 1.0) * max_utilization_scale

        noise = rng.normal(loc=1.0, scale=noise_scale)
        rate = max(0.0, min(1.2, rate * noise))

        target_total = int(round(st.capacity * rate))

        per_cam = split_across_cameras(target_total, cams, rng)

        result[st.id] = {cam_id: cnt for cam_id, cnt in zip(cams, per_cam)}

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


def main():
    rng = np.random.default_rng(RANDOM_SEED)

    local_tz = tz.gettz(TIMEZONE)

    start_date = datetime.strptime(START_DATE, "%Y-%m-%d").date()
    end_date = datetime.strptime(END_DATE, "%Y-%m-%d").date()
    if end_date <= start_date:
        print("ERROR: end must be after start")
        sys.exit(1)

    # Inclusive start, exclusive end of day
    start_dt_local = datetime.combine(start_date, datetime.min.time()).replace(tzinfo=local_tz)
    end_dt_local = datetime.combine(end_date, datetime.min.time()).replace(tzinfo=local_tz)

    # Connect
    conn = connect_mariadb(DB_HOST, PORT, USER, PASSWORD, DATABASE)

    stations, mapping = fetch_stations_and_cameras(conn)

    if not stations:
        print("No stations found (check DB or --stations filter).")
        sys.exit(1)

    # Prepare iteration
    step = timedelta(minutes = FREQ_MINUTES)
    last_by_camera = {}
    buffer = []
    station_totals_buffer = []

    # Iterate timestamps
    ts = start_dt_local
    total_inserts = 0
    total_ticks = 0

    print(f"Seeding from {START_DATE} to {END_DATE} every {FREQ_MINUTES} minutes...")
    while ts < end_dt_local:
        # Drop timezone -> naive local string for DB
        ts_naive = ts.replace(tzinfo=None)
        # Compute station/camera counts
        per_station = generate_counts_for_timestamp(
            ts, stations, mapping, rng,
            max_utilization_scale=MAX_UTILISATION,
            noise_scale=NOISE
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

        # Calculate station totals if any camera changed
        if camera_changes_this_tick:
            for st_id, cam_map in per_station.items():
                # Calculate total count for this station at this timestamp
                station_total = sum(last_by_camera.get(cam_id, 0) for cam_id in cam_map.keys())
                station_totals_buffer.append((st_id, ts_naive.strftime("%Y-%m-%d %H:%M:%S.%f"), station_total))

        # Flush in batches
        if len(buffer) >= BATCH_SIZE:
            bulk_insert_bcu(conn, buffer)
            total_inserts += len(buffer)
            buffer.clear()
        
        if len(station_totals_buffer) >= BATCH_SIZE:
            bulk_insert_station_totals(conn, station_totals_buffer)
            station_totals_buffer.clear()
        total_ticks += 1
        ts += step

    # Flush remaining
    if buffer:
        bulk_insert_bcu(conn, buffer)
        total_inserts += len(buffer)
        buffer.clear()
    
    if station_totals_buffer:
        bulk_insert_station_totals(conn, station_totals_buffer)
        station_totals_buffer.clear()

    print(f"Done. Iterations: {total_ticks}. Rows inserted: {total_inserts}.")

    conn.close()


if __name__ == "__main__":
    main()