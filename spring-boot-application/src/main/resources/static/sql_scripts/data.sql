USE tfw_cycles;

INSERT INTO local_authority (name)
VALUES ('Cardiff'),
       ('Swansea'),
       ('Newport'),
       ('Cheshire'),
       ('Wrexham'),
       ('Conwy'),
       ('Shropshire'),
       ('Powys'),
       ('Monmouthshire'),
       ('Rhondda Cynon Taf'),
       ('Carmathenshire'),
       ('Pembrokeshire');

insert into station (name, capacity, local_authority_id)
values ('Cardiff Central', 152, 1),
       ('Swansea', 128, 2),
       ('Newport', 62, 3),
       ('Chester', 19, 4),
       ('Wrexham General', 24, 5),
       ('Llandudno', 30, 6),
       ('Ruabon', 0, 5),
       ('Shrewsbury', 19, 7),
       ('Craven Arms', 19, 7),
       ('Newtown', 14, 8),
       ('Llandrindnod', 6, 8),
       ('Severn Tunnel Junction', 10, 9),
       ('Abercynon', 10, 10),
       ('Ton Pentre', 4, 10),
       ('Carmathen', 16, 11),
       ('Tenby', 8, 12),
       ('Pontarddulais', 6, 2);


INSERT INTO camera (name, conf, iou, imgsz)
VALUES ('Camera 1', 0.5, 0.95, 640),
       ('Another Camera', 0.5, 0.95, 640),
       ('Broken Camera', 0.5, 0.95, 640),
       ('Bike Camera', 0.5, 0.95, 640),
       ('Such a Good Camera!', 0.5, 0.95, 640),
       ('Camera 2', 0.5, 0.95, 640),
       ('Camera 3', 0.5, 0.95, 640),
       ('Camera 4', 0.5, 0.95, 640),
       ('Camera 5', 0.5, 0.95, 640),
       ('Camera 6', 0.5, 0.95, 640),
       ('Camera 7', 0.5, 0.95, 640),
       ('Camera 8', 0.5, 0.95, 640),
       ('Camera 9', 0.5, 0.95, 640),
       ('Camera 10', 0.5, 0.95, 640),
       ('Camera 11', 0.5, 0.95, 640),
       ('Camera 12', 0.5, 0.95, 640),
       ('Camera 13', 0.5, 0.95, 640),
       ('Camera 14', 0.5, 0.95, 640),
       ('Camera 15', 0.5, 0.95, 640),
       ('Camera 16', 0.5, 0.95, 640),
       ('Camera 17', 0.5, 0.95, 640),
       ('Camera 18', 0.5, 0.95, 640),
       ('Camera 19', 0.5, 0.95, 640),
       ('Camera 20', 0.5, 0.95, 640),
       ('Camera 21', 0.5, 0.95, 640),
       ('Camera 22', 0.5, 0.95, 640),
       ('Camera 23', 0.5, 0.95, 640),
       ('Camera 24', 0.5, 0.95, 640),
       ('Camera 25', 0.5, 0.95, 640),
       ('Camera 26', 0.5, 0.95, 640);


INSERT INTO sensor (station_id, name)
VALUES
    -- Station 4:
    (1, 'Bay 4-1'),
    (1, 'Bay 4-2'),
    (1, 'Bay 4-3'),
    (1, 'Bay 4-4'),
    (1, 'Bay 4-5'),
    (1, 'Bay 4-6'),
    (1, 'Bay 4-7'),
    -- Station 1:
    (2, 'Bay 1-1'),
    (2, 'Bay 1-2'),
    (2, 'Bay 1-3'),
    (2, 'Bay 1-4'),
    (2, 'Bay 1-5'),

-- Station 2
    (3, 'Bay 2-1'),
    (3, 'Bay 2-2'),
    (3, 'Bay 2-3');

INSERT INTO station_cameras (station_id, camera_id)
VALUES (1, 1),
       (1, 2),
       (2, 3),
       (3, 4),
       (3, 5),
       (1, 6),
       (1, 7),
       (1, 8),
       (1, 9),
       (1, 10),
       (3, 11),
       (3, 12),
       (2, 13),
       (5, 14),
       (5, 15),
       (4, 16),
       (4, 17),
       (6, 18),
       (6, 19),
       (8, 20),
       (8, 21),
       (9, 22),
       (9, 23),
       (11, 24),
       (11, 25),
       (12, 26),
       (12, 27),
       (16, 28),
       (16, 29),
       (16, 30);


-- Inserts some dummy bicycle count updates
-- For Station 1 (via cameras 1 and 2)
INSERT INTO bicycle_count_update (camera_id, timestamp, bike_count)
VALUES (1, '2025-07-05 01:05:00.000', 1),
       (1, '2025-07-05 03:00:00.000', 2),
       (1, '2025-07-05 05:00:00.000', 3),
       (1, '2025-07-05 14:00:00.000', 4),
       (1, '2025-07-05 22:00:00.000', 5),
       (1, '2025-07-05 23:00:00.000', 95),

       (2, '2025-07-06 02:05:00.000', 43),
       (2, '2025-07-06 22:00:00.000', 8),

       (2, '2025-07-07 10:05:00.000', 7),

       (2, '2025-07-08 10:05:00.000', 43),

       (2, '2025-07-10 04:05:00.000', 22),
       (3, '2025-07-10 16:05:00.000', 14),

       (3, '2025-07-11 10:05:00.000', 12),

       (4, '2025-07-12 10:05:00.000', 54),

       (5, '2025-07-13 10:06:00.000', 9);-- Most recent for station 1


INSERT INTO station_sensors (station_id, sensor_id)
VALUES (1, 1),
       (1, 2),
       (2, 3),
       (3, 3),
       (3, 5);

INSERT INTO sensor_update_event (sensor_id, timestamp, is_on)
VALUES (1, '2025-07-05 01:10:15.123', 1),
       (1, '2025-07-05 03:25:42.456', 0),
       (1, '2025-07-05 18:05:00.000', 1),
       (2, '2025-07-06 02:45:30.789', 1),
       (2, '2025-07-06 14:12:10.111', 0),
       (2, '2025-07-07 09:30:55.222', 1),
       (3, '2025-07-07 16:47:03.333', 1),
       (3, '2025-07-08 07:20:20.444', 0),
       (4, '2025-07-08 12:05:05.555', 1),
       (4, '2025-07-09 21:15:15.666', 1),
       (5, '2025-07-10 05:55:25.777', 0),
       (5, '2025-07-10 17:35:35.888', 1),
       (1, '2025-07-11 08:08:08.008', 0),
       (2, '2025-07-12 11:11:11.111', 1),
       (3, '2025-07-13 13:13:13.131', 0),
       (4, '2025-07-13 22:22:22.222', 1);
