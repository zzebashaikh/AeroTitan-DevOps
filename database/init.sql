CREATE DATABASE IF NOT EXISTS aerotitan_db;
USE aerotitan_db;

CREATE TABLE IF NOT EXISTS shipments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    shipment_id VARCHAR(50) NOT NULL UNIQUE,
    origin VARCHAR(100) NOT NULL,
    destination VARCHAR(100) NOT NULL,
    weight FLOAT NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'Pending'
);

CREATE TABLE IF NOT EXISTS aircraft (
    id INT AUTO_INCREMENT PRIMARY KEY,
    aircraft_id VARCHAR(50) NOT NULL UNIQUE,
    aircraft_name VARCHAR(100) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'Active'
);

INSERT INTO shipments (shipment_id, origin, destination, weight, status) VALUES
    ('AT-1001', 'Mumbai', 'Dubai', 12500, 'In Transit'),
    ('AT-1002', 'Singapore', 'Tokyo', 8750, 'Delivered'),
    ('AT-1003', 'London', 'Frankfurt', 4200, 'Pending'),
    ('AT-1004', 'New York', 'Toronto', 18000, 'In Transit'),
    ('AT-1005', 'Paris', 'Amsterdam', 6500, 'Delivered'),
    ('AT-1006', 'Sydney', 'Auckland', 9200, 'Pending'),
    ('AT-1007', 'Hong Kong', 'Seoul', 14300, 'In Transit'),
    ('AT-1008', 'Los Angeles', 'Chicago', 22000, 'Delivered'),
    ('AT-1009', 'Doha', 'Mumbai', 11500, 'Pending'),
    ('AT-1010', 'Frankfurt', 'Madrid', 7800, 'Delivered'),
    ('AT-1011', 'Tokyo', 'Singapore', 5600, 'Delivered'),
    ('AT-1012', 'Dubai', 'London', 16400, 'Delivered'),
    ('AT-1013', 'Toronto', 'New York', 3800, 'Pending'),
    ('AT-1014', 'Seoul', 'Hong Kong', 10100, 'In Transit'),
    ('AT-1015', 'Amsterdam', 'Paris', 2900, 'Delivered'),
    ('AT-1016', 'Auckland', 'Sydney', 6700, 'Pending'),
    ('AT-1017', 'Madrid', 'Frankfurt', 13200, 'In Transit'),
    ('AT-1018', 'Chicago', 'Los Angeles', 19500, 'Delivered'),
    ('AT-1019', 'Mumbai', 'Doha', 8300, 'Pending'),
    ('AT-1020', 'Frankfurt', 'London', 11000, 'In Transit');

INSERT INTO aircraft (aircraft_id, aircraft_name, status) VALUES
    ('AC-001', 'Titan-X1', 'Active'),
    ('AC-002', 'Titan-X2', 'Active'),
    ('AC-003', 'Cargo Hawk', 'Active'),
    ('AC-004', 'SkyFreighter Alpha', 'Maintenance'),
    ('AC-005', 'SkyFreighter Beta', 'Active'),
    ('AC-006', 'AeroCargo Prime', 'Active'),
    ('AC-007', 'Titan Falcon', 'Active'),
    ('AC-008', 'Cargo Eagle', 'Maintenance'),
    ('AC-009', 'SkyTitan Heavy', 'Offline'),
    ('AC-010', 'Global Freighter', 'Active');
