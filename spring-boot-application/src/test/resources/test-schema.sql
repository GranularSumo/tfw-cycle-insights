DROP TABLE IF EXISTS station;
CREATE TABLE station
(
    id                 BIGINT PRIMARY KEY,
    capacity           INTEGER,
    name               VARCHAR(100),
    local_authority_id BIGINT
);

DROP TABLE IF EXISTS sensor;
CREATE TABLE sensor
(
    id         BIGINT PRIMARY KEY,
    station_id BIGINT,
    name       VARCHAR(255)
);
DROP TABLE IF EXISTS camera;
CREATE TABLE camera
(
    id BIGINT PRIMARY KEY
);
DROP TABLE IF EXISTS station_cameras;
CREATE TABLE station_cameras
(
    station_id BIGINT,
    camera_id  BIGINT
);
DROP TABLE IF EXISTS station_sensors;
CREATE TABLE station_sensors
(
    station_id BIGINT,
    sensor_id  BIGINT
);

DROP TABLE IF EXISTS sensor_update_event;
CREATE TABLE sensor_update_event
(
    id        BIGINT AUTO_INCREMENT PRIMARY KEY,
    sensor_id BIGINT,
    timestamp TIMESTAMP,
    is_on     INTEGER
);
DROP TABLE IF EXISTS local_authority;
CREATE TABLE local_authority
(
    id   BIGINT PRIMARY KEY,
    name VARCHAR(100) NOT NULL
)