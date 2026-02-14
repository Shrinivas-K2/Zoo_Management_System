-- Active: 1743998426760@@127.0.0.1@3306@zoomanagement
CREATE DATABASE IF NOT EXISTS ZooManagement;
USE ZooManagement;

CREATE TABLE IF NOT EXISTS Zoo (
    Zoo_ID INT PRIMARY KEY AUTO_INCREMENT,
    Name VARCHAR(255) NOT NULL,
    Location VARCHAR(255),
    Contact_Info VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS Enclosure (
    Enclosure_ID INT PRIMARY KEY AUTO_INCREMENT,
    Location VARCHAR(255),
    Size VARCHAR(255),
    Habitat_Type VARCHAR(255),
    Zoo_ID INT,
    FOREIGN KEY (Zoo_ID) REFERENCES Zoo(Zoo_ID) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS Animal (
    Animal_ID INT PRIMARY KEY AUTO_INCREMENT,
    Name VARCHAR(255) NOT NULL,
    Species VARCHAR(255) NOT NULL,
    Age INT,
    Gender ENUM('Male', 'Female'),
    Health_Status VARCHAR(255),
    Feed_Schedule VARCHAR(255),
    Enclosure_ID INT,
    Zoo_ID INT,
    FOREIGN KEY (Zoo_ID) REFERENCES Zoo(Zoo_ID) ON DELETE CASCADE,
    FOREIGN KEY (Enclosure_ID) REFERENCES Enclosure(Enclosure_ID) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS Vet (
    Vet_ID INT PRIMARY KEY AUTO_INCREMENT,
    Name VARCHAR(255),
    Contact_Info VARCHAR(255),
    Specialization VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS Medical_Record (
    Record_ID INT PRIMARY KEY AUTO_INCREMENT,
    Animal_ID INT,
    Date DATE,
    Treatment VARCHAR(255),
    Vet_ID INT,
    FOREIGN KEY (Animal_ID) REFERENCES Animal(Animal_ID) ON DELETE CASCADE,
    FOREIGN KEY (Vet_ID) REFERENCES Vet(Vet_ID) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS Employee (
    Employee_ID INT PRIMARY KEY AUTO_INCREMENT,
    Name VARCHAR(255),
    Role ENUM('Manager', 'Staff', 'Veterinarian'),
    Contact_Info VARCHAR(255),
    Salary DECIMAL(10, 2),
    Zoo_ID INT,
    FOREIGN KEY (Zoo_ID) REFERENCES Zoo(Zoo_ID) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS Task (
    Task_ID INT PRIMARY KEY AUTO_INCREMENT,
    Description VARCHAR(255),
    Deadline DATE,
    Employee_ID INT,
    FOREIGN KEY (Employee_ID) REFERENCES Employee(Employee_ID) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS Visitor (
    Visitor_ID INT PRIMARY KEY AUTO_INCREMENT,
    Name VARCHAR(255),
    Email VARCHAR(255) UNIQUE,
    Phone VARCHAR(15)
);

CREATE TABLE IF NOT EXISTS Ticket_Types (
    Type_ID INT PRIMARY KEY AUTO_INCREMENT,
    Type_Name VARCHAR(100) NOT NULL UNIQUE,
    Price DECIMAL(10, 2) NOT NULL
);

CREATE TABLE IF NOT EXISTS Ticket (
    Ticket_ID INT PRIMARY KEY AUTO_INCREMENT,
    Price DECIMAL(10, 2),
    Date DATE,
    Visitor_ID INT,
    Zoo_ID INT,
    Type_ID INT,
    Purchase_Date DATETIME,
    FOREIGN KEY (Visitor_ID) REFERENCES Visitor(Visitor_ID) ON DELETE SET NULL,
    FOREIGN KEY (Zoo_ID) REFERENCES Zoo(Zoo_ID) ON DELETE CASCADE,
    FOREIGN KEY (Type_ID) REFERENCES Ticket_Types(Type_ID) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS Stall (
    Stall_ID INT PRIMARY KEY AUTO_INCREMENT,
    Name VARCHAR(255),
    Location VARCHAR(255),
    Type ENUM('Food', 'Souvenir', 'Merchandise'),
    Zoo_ID INT,
    FOREIGN KEY (Zoo_ID) REFERENCES Zoo(Zoo_ID) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS Item (
    Item_ID INT PRIMARY KEY AUTO_INCREMENT,
    Name VARCHAR(255),
    Price DECIMAL(10, 2),
    Stock INT,
    Stall_ID INT,
    FOREIGN KEY (Stall_ID) REFERENCES Stall(Stall_ID) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS Users (
    User_ID INT PRIMARY KEY AUTO_INCREMENT,
    Username VARCHAR(255) UNIQUE NOT NULL,
    Password VARCHAR(255) NOT NULL,
    Role ENUM('admin', 'employee', 'visitor') NOT NULL,
    Employee_Reference_ID INT NULL,
    Visitor_Reference_ID INT NULL,
    FOREIGN KEY (Employee_Reference_ID) REFERENCES Employee(Employee_ID) ON DELETE CASCADE,
    FOREIGN KEY (Visitor_Reference_ID) REFERENCES Visitor(Visitor_ID) ON DELETE CASCADE
);

DROP PROCEDURE IF EXISTS AddAnimal;
DELIMITER //
CREATE PROCEDURE AddAnimal(
    IN p_Name VARCHAR(255),
    IN p_Species VARCHAR(255),
    IN p_Age INT,
    IN p_Gender VARCHAR(10),
    IN p_Health_Status VARCHAR(255),
    IN p_Feed_Schedule VARCHAR(255),
    IN p_Enclosure_ID INT,
    IN p_Zoo_ID INT
)
BEGIN
    INSERT INTO Animal (Name, Species, Age, Gender, Health_Status, Feed_Schedule, Enclosure_ID, Zoo_ID)
    VALUES (p_Name, p_Species, p_Age, p_Gender, p_Health_Status, p_Feed_Schedule, p_Enclosure_ID, p_Zoo_ID);
END //
DELIMITER ;




select * from users
;

INSERT INTO Zoo (Name, Location, Contact_Info) VALUES
('National Zoological Park', 'Delhi', '011-23456789'),
('Bannerghatta Biological Park', 'Bengaluru', '080-29776466');

INSERT INTO Employee (Name, Role, Contact_Info, Salary, Zoo_ID) VALUES
('Rajesh Kumar', 'Manager', 'rajesh@zoo.com', 75000.00, 1),
('Anita Sharma', 'Veterinarian', 'anita@zoo.com', 68000.00, 1),
('Kiran Reddy', 'Staff', 'kiran@zoo.com', 35000.00, 2);

INSERT INTO Users (Username, Password, Role, Employee_Reference_ID) VALUES
('admin1', 'admin123', 'admin', 18),
('employee1', 'emp123', 'employee', 19);

INSERT INTO Users (Username, Password, Role, Visitor_Reference_ID) VALUES
('rahul_user', 'rahul123', 'visitor', 1);

INSERT INTO Enclosure (Location, Size, Habitat_Type, Zoo_ID) VALUES
('Zone A', 'Large', 'Savannah', 1),
('Zone B', 'Medium', 'Rainforest', 1),
('Zone C', 'Large', 'Grassland', 2);

INSERT INTO Animal (Name, Species, Age, Gender, Health_Status, Feed_Schedule, Enclosure_ID, Zoo_ID) VALUES
('Simba', 'Lion', 5, 'Male', 'Healthy', '10:00 AM', 1, 1),
('Maya', 'Elephant', 12, 'Female', 'Healthy', '09:00 AM', 1, 1),
('Rio', 'Parrot', 3, 'Male', 'Under Observation', '08:00 AM', 2, 1),
('Zara', 'Zebra', 6, 'Female', 'Healthy', '11:00 AM', 3, 2);


