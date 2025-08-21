DROP DATABASE IF EXISTS tfw_cycles;

CREATE DATABASE IF NOT EXISTS tfw_cycles
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;
USE tfw_cycles;


CREATE TABLE local_authority
(
    id   INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    CONSTRAINT unique_local_authority_name UNIQUE (name)
) ENGINE = InnoDB;


CREATE TABLE station
(
    id                 INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name               VARCHAR(100) NOT NULL,
    capacity           INT UNSIGNED NOT NULL,
    local_authority_id INT UNSIGNED NOT NULL,
    CONSTRAINT fk_station_local_authority
        FOREIGN KEY (local_authority_id)
            REFERENCES local_authority (id)
            ON UPDATE CASCADE
            ON DELETE RESTRICT,
    CONSTRAINT unique_station_name UNIQUE (name)
) ENGINE = InnoDB;


CREATE TABLE camera
(
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50),
    conf DECIMAL(3,2) unsigned not null,
    iou DECIMAL(3,2) unsigned not null,
    imgsz INT unsigned not null,
    calibrated BOOL DEFAULT FALSE NOT NULL,
    calibration_accuracy DECIMAL(5,2),
    calibration_message TEXT,
    calibrated_at TIMESTAMP NULL
) ENGINE = InnoDB;


CREATE TABLE sensor_update_event
(
    id        BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    timestamp DATETIME(3) NOT NULL,
    is_on     TINYINT(1)  NOT NULL COMMENT '1 = active / bike present'
) ENGINE = InnoDB;


CREATE TABLE station_cameras
(
    station_id INT UNSIGNED NOT NULL,
    camera_id  INT UNSIGNED NOT NULL,
    PRIMARY KEY (station_id, camera_id),
    CONSTRAINT fk_sc_station FOREIGN KEY (station_id)
        REFERENCES station (id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_sc_camera FOREIGN KEY (camera_id)
        REFERENCES camera (id)
        ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE = InnoDB;


CREATE TABLE station_sensors
(
    station_id INT UNSIGNED    NOT NULL,
    sensor_id  BIGINT UNSIGNED NOT NULL,
    PRIMARY KEY (station_id, sensor_id),
    CONSTRAINT fk_ss_station FOREIGN KEY (station_id)
        REFERENCES station (id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_ss_sensor FOREIGN KEY (sensor_id)
        REFERENCES sensor_update_event (id)
        ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE = InnoDB;


CREATE TABLE bicycle_count_update
(
    id         BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    camera_id  INT UNSIGNED NOT NULL,
    timestamp  DATETIME(3)  NOT NULL,
    bike_count INT UNSIGNED NOT NULL,
    CONSTRAINT fk_bcu_camera FOREIGN KEY (camera_id)
        REFERENCES camera (id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    INDEX idx_bcu_camera_timestamp (camera_id, timestamp)
) ENGINE = InnoDB;

CREATE TABLE station_total_update
(
    id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    station_id  INT UNSIGNED NOT NULL,
    timestamp   DATETIME(3)  NOT NULL,
    total_count INT UNSIGNED NOT NULL,
    CONSTRAINT fk_stu_station FOREIGN KEY (station_id)
        REFERENCES station (id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    INDEX idx_stu_station_timestamp (station_id, timestamp DESC),
    UNIQUE KEY uk_stu_station_timestamp (station_id, timestamp)
) ENGINE = InnoDB;

CREATE TABLE sensor
(
    id         BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    station_id INT UNSIGNED NOT NULL,
    name       VARCHAR(100) NOT NULL,
    CONSTRAINT fk_sensor_station
        FOREIGN KEY (station_id)
            REFERENCES station (id)
            ON UPDATE CASCADE
            ON DELETE CASCADE
) ENGINE = InnoDB;

ALTER TABLE sensor_update_event
    ADD COLUMN sensor_id BIGINT UNSIGNED AFTER id,
    ADD CONSTRAINT fk_event_sensor
        FOREIGN KEY (sensor_id)
            REFERENCES sensor (id)
            ON UPDATE CASCADE
            ON DELETE CASCADE;

ALTER TABLE station_sensors
    DROP FOREIGN KEY fk_ss_sensor;

ALTER TABLE station_sensors
    ADD CONSTRAINT fk_ss_sensor
        FOREIGN KEY (sensor_id)
            REFERENCES sensor (id)
            ON UPDATE CASCADE ON DELETE CASCADE;

