INSERT INTO local_authority (name)
VALUES ('Cardiff'),
       ('Swansea'),
       ('North District');

insert into station (name, capacity, local_authority_id)
values ('Cardiff Central Station', 125, 1),
       ('Swansea', 87, 2),
       ('Newport', 99, 1),
       ('Bangor', 12, 3);


INSERT INTO camera (type, preferred_model)
VALUES ('CCTV', 'YOLOv8'),
       ('CCTV', 'Detectron2'),
       ('CCTV', 'RF-DETR'),
       ('CCTV', 'YOLOv8'),
       ('CCTV', 'Detectron2');

INSERT INTO sensor (station_id, name)
VALUES
    -- Station 1:
    (1, 'Bay 1-1'),
    (1, 'Bay 1-2'),
    (1, 'Bay 2-1'),
    (1, 'Bay 2-2'),
    (1, 'Bay 3-1'),
    (1, 'Bay 3-2'),
    (1, 'Bay 4-1'),
    -- Station 2:
    (2, 'Bay 1-1'),
    (2, 'Bay 1-2'),
    (2, 'Bay 1-3'),
    (2, 'Bay 1-4'),
    (2, 'Bay 1-5');

INSERT INTO station_cameras (station_id, camera_id)
VALUES (1, 1),
       (1, 2),
       (2, 3),
       (3, 4),
       (3, 5);

-- Inserts some dummy bicycle count updates
-- For Station 1 (via cameras 1 and 2)
INSERT INTO bicycle_count_update (camera_id, timestamp, bike_count)
VALUES (1, '2025-07-05 01:05:00.000', 1),
       (1, '2025-07-05 03:00:00.000', 2),
       (1, '2025-07-05 05:00:00.000', 3),
       (1, '2025-07-05 14:00:00.000', 4),
       (1, '2025-07-05 22:00:00.000', 5),
       (1, '2025-07-05 23:00:00.000', 6),

       (1, '2025-07-06 02:05:00.000', 43),
       (1, '2025-07-06 22:00:00.000', 8),

       (1, '2025-07-07 10:05:00.000', 7),

       (1, '2025-07-08 10:05:00.000', 43),

       (2, '2025-07-10 04:05:00.000', 22),
       (2, '2025-07-10 16:05:00.000', 14),

       (2, '2025-07-11 10:05:00.000', 12),

       (2, '2025-07-12 10:05:00.000', 54),

       (2, '2025-07-13 10:06:00.000', 9),-- Most recent for station 1

-- For Station 2 (camera 3)
       (3, '2025-07-10 08:00:00.000', 2),
       (3, '2025-07-10 20:10:00.000', 6), -- Most recent for station 2

-- For Station 3 (cameras 4 and 5)
       (4, '2025-07-10 09:30:00.000', 3),
       (5, '2025-07-10 20:20:00.000', 7); -- Most recent for station 3

INSERT INTO station_sensors (station_id, sensor_id)
VALUES (2, 1),
       (2, 2),
       (2, 3),
       (3, 3),
       (3, 5);