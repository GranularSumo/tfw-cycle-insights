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

    -- Station 2:
    (3, 'Bay 2-1'),
    (3, 'Bay 2-2'),
    (3, 'Bay 2-3');

INSERT INTO sensor_update_event (sensor_id, is_on, timestamp)
VALUES (1, 0, NOW());
