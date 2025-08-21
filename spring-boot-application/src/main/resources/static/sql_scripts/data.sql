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
       ('Ruabon', 5, 5),
       ('Shrewsbury', 19, 7),
       ('Craven Arms', 19, 7),
       ('Newtown', 14, 8),
       ('Llandrindod', 6, 8),
       ('Severn Tunnel Junction', 10, 9),
       ('Abercynon', 10, 10),
       ('Ton Pentre', 4, 10),
       ('Carmathen', 16, 11),
       ('Tenby', 8, 12),
       ('Pontarddulais', 6, 2);


INSERT INTO camera (name, conf, iou, imgsz)
VALUES ('Cardiff 1', 0.5, 0.95, 640),
       ('Cardiff 2', 0.5, 0.95, 640),
       ('Cardiff 3', 0.5, 0.95, 640),
       ('Cardiff 4', 0.5, 0.95, 640),
       ('Cardiff 5', 0.5, 0.95, 640),
       ('Cardiff 6', 0.5, 0.95, 640),
       ('Cardiff 7', 0.5, 0.95, 640),
       ('Swansea 1', 0.5, 0.95, 640),
       ('Swansea 2', 0.5, 0.95, 640),
       ('Swansea 3', 0.5, 0.95, 640),
       ('Newport 1', 0.5, 0.95, 640),
       ('Newport 2', 0.5, 0.95, 640),
       ('Chester 1', 0.5, 0.95, 640),
       ('Chester 2', 0.5, 0.95, 640),
       ('Chester 3', 0.5, 0.95, 640),
       ('Chester 4', 0.5, 0.95, 640),
       ('Wrexham General 1', 0.5, 0.95, 640),
       ('Llandudno 1', 0.5, 0.95, 640),
       ('Llandudno 2', 0.5, 0.95, 640),
       ('Ruabon 1', 0.5, 0.95, 640),
       ('Shrewsbury 1', 0.5, 0.95, 640),
       ('Craven Arms 1', 0.5, 0.95, 640),
       ('Swansea 4', 0.5, 0.95, 640),
       ('Swansea 5', 0.5, 0.95, 640),
       ('Swansea 6', 0.5, 0.95, 640),
       ('Newport 3', 0.5, 0.95, 640),
       ('Newport 4', 0.5, 0.95, 640),
       ('Wrexham General 2', 0.5, 0.95, 640),
       ('Shrewsbury 2', 0.5, 0.95, 640),
       ('Craven Arms 2', 0.5, 0.95, 640),
       ('Newtown 1', 0.5, 0.95, 640),
       ('Llandrindod 1', 0.5, 0.95, 640),
       ('Severn Tunnel Junction 1', 0.5, 0.95, 640),
       ('Abercynon 1', 0.5, 0.95, 640),
       ('Ton Pentre 1', 0.5, 0.95, 640),
       ('Carmathen 1', 0.5, 0.95, 640),
       ('Tenby 1', 0.5, 0.95, 640),
       ('Pontarddulais 1', 0.5, 0.95, 640);


# INSERT INTO sensor (station_id, name)
# VALUES
#     -- Station 4:
#     (1, 'Bay 4-1'),
#     (1, 'Bay 4-2'),
#     (1, 'Bay 4-3'),
#     (1, 'Bay 4-4'),
#     (1, 'Bay 4-5'),
#     (1, 'Bay 4-6'),
#     (1, 'Bay 4-7'),
#     -- Station 1:
#     (2, 'Bay 1-1'),
#     (2, 'Bay 1-2'),
#     (2, 'Bay 1-3'),
#     (2, 'Bay 1-4'),
#     (2, 'Bay 1-5'),
#
# -- Station 2
#     (3, 'Bay 2-1'),
#     (3, 'Bay 2-2'),
#     (3, 'Bay 2-3');

INSERT INTO station_cameras (station_id, camera_id)
VALUES -- Station 1 = Cardiff Central (capacity 152)
       (1, 1),
       (1, 2),
       (1, 3),
       (1, 4),
       (1, 5),
       (1, 6),
       (1, 7),
       
       -- Station 2 = Swansea (capacity 128)
       (2, 8),
       (2, 9),
       (2, 10),
       (2, 23),
       (2, 24),
       (2, 25),
       
       -- Station 3 = Newport (capacity 62)
       (3, 11),
       (3, 12),
       (3, 26),
       (3, 27),
       
       -- Station 4 = Chester (capacity 19)
       (4, 13),
       (4, 14),
       (4, 15),
       (4, 16),
       
       -- Station 5 = Wrexham General (capacity 24)
       (5, 17),
       (5, 28),
       
       -- Station 6 = Llandudno (capacity 30)
       (6, 18),
       (6, 19),
       
       -- Station 7 = Ruabon (capacity 5)
       (7, 20),
       
       -- Station 8 = Shrewsbury (capacity 19)
       (8, 21),
       (8, 29),
       
       -- Station 9 = Craven Arms (capacity 19)
       (9, 22),
       (9, 30),
       
       -- Station 10 = Newtown (capacity 14)
       (10, 31),
       
       -- Station 11 = Llandrindod (capacity 6)
       (11, 32),
       
       -- Station 12 = Severn Tunnel Junction (capacity 10)
       (12, 33),
       
       -- Station 13 = Abercynon (capacity 10)
       (13, 34),
       
       -- Station 14 = Ton Pentre (capacity 4)
       (14, 35),
       
       -- Station 15 = Carmathen (capacity 16)
       (15, 36),
       
       -- Station 16 = Tenby (capacity 8)
       (16, 37),
       
       -- Station 17 = Pontarddulais (capacity 6)
       (17, 38);


-- Inserts some dummy bicycle count updates
# INSERT INTO bicycle_count_update (camera_id, timestamp, bike_count)
# VALUES (1, '2025-07-05 01:05:00.000', 1),
#        (1, '2025-07-05 03:00:00.000', 2),
#        (1, '2025-07-05 05:00:00.000', 3),
#        (1, '2025-07-05 14:00:00.000', 4),
#        (1, '2025-07-05 22:00:00.000', 5),
#        (1, '2025-07-05 23:00:00.000', 95),
#        (2, '2025-07-06 02:05:00.000', 43),
#        (2, '2025-07-06 22:00:00.000', 8),
#        (2, '2025-07-07 10:05:00.000', 7),
#        (2, '2025-07-08 10:05:00.000', 43),
#        (2, '2025-07-10 04:05:00.000', 22),
#
#        (3, '2025-07-10 16:05:00.000', 14),
#
#        (3, '2025-07-11 10:05:00.000', 12),
#
#        (4, '2025-07-12 10:05:00.000', 54),
#        (4, '2025-07-12 11:05:00.000', 50),
#        (4, '2025-07-13 12:05:00.000', 20),
#        (5, '2025-07-12 10:05:00.000', 54),
#        (5, '2025-07-13 10:06:00.000', 45),
#
#        (16, '2025-07-10 10:05:00.000', 10),
#        (16, '2025-07-10 11:05:00.000', 20),
#        (16, '2025-07-10 12:05:00.000', 22),
#        (16, '2025-07-10 17:05:00.000', 5),
#        (16, '2025-07-10 19:05:00.000', 25),
#        (16, '2025-07-11 09:05:00.000', 10),
#        (16, '2025-07-11 14:05:00.000', 20),
#        (16, '2025-07-11 16:05:00.000', 22),
#        (16, '2025-07-11 17:05:00.000', 5),
#        (16, '2025-07-12 10:05:00.000', 25),
#        (16, '2025-07-12 13:05:00.000', 10),
#        (16, '2025-08-13 04:05:00.000', 20),
#        (16, '2025-08-13 17:05:00.000', 22),
#        (16, '2025-08-14 10:05:00.000', 5),
#        (17, '2025-08-14 10:05:00.000', 5),
#        (16, '2025-08-14 12:05:00.000', 25),
#
#        -- Station 6 = Llandudno (capacity of 30) with only 2 cameras
#        (18, '2025-08-16 09:01:00.000', 10), -- Overall = 10, UnderCapacity
#        (18, '2025-08-16 09:03:00.000', 5),-- Overall = 5, UnderCapacity
#        (18, '2025-08-16 09:04:00.000', 15),-- Overall = 15, UnderCapacity
#        (19, '2025-08-16 09:05:00.000', 16), -- Overall = 31, OverCapacity1
#        (18, '2025-08-16 10:05:00.000', 16), -- Overall = 32, OverCapacity2
#        (18, '2025-08-16 10:07:00.000', 15), -- Overall = 31, still OverCapacity2
#        (18, '2025-08-16 10:10:00.000', 5),  -- Overall = 21, UnderCapacity
#        (19, '2025-08-16 13:45:00.000', 27); -- Overall = 32, OverCapacity3


# INSERT INTO station_sensors (station_id, sensor_id)
# VALUES (1, 1),
#        (1, 2),
#        (2, 3),
#        (3, 3),
#        (3, 5);

# INSERT INTO sensor_update_event (sensor_id, timestamp, is_on)
# VALUES (1, '2025-07-05 01:10:15.123', 1),
#        (1, '2025-07-05 03:25:42.456', 0),
#        (1, '2025-07-05 18:05:00.000', 1),
#        (2, '2025-07-06 02:45:30.789', 1),
#        (2, '2025-07-06 14:12:10.111', 0),
#        (2, '2025-07-07 09:30:55.222', 1),
#        (3, '2025-07-07 16:47:03.333', 1),
#        (3, '2025-07-08 07:20:20.444', 0),
#        (4, '2025-07-08 12:05:05.555', 1),
#        (4, '2025-07-09 21:15:15.666', 1),
#        (5, '2025-07-10 05:55:25.777', 0),
#        (5, '2025-07-10 17:35:35.888', 1),
#        (1, '2025-07-11 08:08:08.008', 0),
#        (2, '2025-07-12 11:11:11.111', 1),
#        (3, '2025-07-13 13:13:13.131', 0),
#        (4, '2025-07-13 22:22:22.222', 1);
