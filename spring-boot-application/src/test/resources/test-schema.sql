DROP TABLE IF EXISTS bicycle_count_update;
DROP TABLE IF EXISTS station_sensors;
DROP TABLE IF EXISTS station_cameras;
DROP TABLE IF EXISTS camera;
DROP TABLE IF EXISTS sensor_update_event;
DROP TABLE IF EXISTS sensor;
DROP TABLE IF EXISTS station;
DROP TABLE IF EXISTS local_authority;

CREATE TABLE station
(
    id                 BIGINT PRIMARY KEY,
    capacity           INTEGER,
    name               VARCHAR(100),
    local_authority_id BIGINT
);

CREATE TABLE sensor
(
    id         BIGINT PRIMARY KEY,
    station_id BIGINT,
    name       VARCHAR(255)
);

CREATE TABLE camera
(
    id              BIGINT PRIMARY KEY,
    name            VARCHAR(50),
    conf DECIMAL(3, 2),
    iou DECIMAL(3, 2),
    imgsz INT,
    calibrated BOOL

);

CREATE TABLE station_cameras
(
    station_id BIGINT,
    camera_id  BIGINT
);

CREATE TABLE station_sensors
(
    station_id BIGINT,
    sensor_id  BIGINT
);

CREATE TABLE sensor_update_event
(
    id        BIGINT AUTO_INCREMENT PRIMARY KEY,
    sensor_id BIGINT,
    timestamp TIMESTAMP,
    is_on     INTEGER
);

CREATE TABLE local_authority
(
    id   BIGINT PRIMARY KEY,
    name VARCHAR(100) NOT NULL
);

CREATE TABLE bicycle_count_update
(
    id         BIGINT,
    camera_id  INT,
    timestamp  datetime,
    bike_count INT
);

CREATE TABLE station_total_update
(
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    station_id  BIGINT NOT NULL,
    timestamp   TIMESTAMP NOT NULL,
    total_count INTEGER NOT NULL
);

