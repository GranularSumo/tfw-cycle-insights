CREATE DATABASE IF NOT EXISTS demo_schema CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE demo_schema;

CREATE TABLE station
(
    station_id INT AUTO_INCREMENT PRIMARY KEY,
    name       VARCHAR(255) NOT NULL
);

CREATE TABLE image_upload
(
    image_upload_id INT AUTO_INCREMENT PRIMARY KEY,
    uploaded_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    bicycle_count   INT       NOT NULL,
    station_id      INT       NOT NULL,
    FOREIGN KEY (station_id) REFERENCES station (station_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
);