CREATE TABLE station
(
    id       BIGINT PRIMARY KEY,
    capacity INTEGER,
    name     VARCHAR(100)
);

CREATE TABLE sensor
(
    id         BIGINT PRIMARY KEY,
    station_id BIGINT,
    name       VARCHAR(255)
);

CREATE TABLE sensor_update_event
(
    id        BIGINT AUTO_INCREMENT PRIMARY KEY,
    sensor_id BIGINT,
    timestamp TIMESTAMP,
    is_on     INTEGER
);