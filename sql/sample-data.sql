-- Sample data from the question set, all tables in one file.
-- Used by `npm run examples` to show each query's output.

-- Q4
CREATE TABLE Employee (id INT PRIMARY KEY, salary INT);
INSERT INTO Employee VALUES (1, 100), (2, 200), (3, 300);

-- Q5
CREATE TABLE Delivery (
  delivery_id INT PRIMARY KEY,
  customer_id INT,
  order_date DATE,
  customer_pref_delivery_date DATE
);
INSERT INTO Delivery VALUES
  (1, 1, '2019-08-01', '2019-08-02'),
  (2, 2, '2019-08-02', '2019-08-02'),
  (3, 1, '2019-08-11', '2019-08-12'),
  (4, 3, '2019-08-24', '2019-08-24'),
  (5, 3, '2019-08-21', '2019-08-22'),
  (6, 2, '2019-08-11', '2019-08-13'),
  (7, 4, '2019-08-09', '2019-08-09');

-- Q6
CREATE TABLE Promotions (employee_id INT, department VARCHAR(50), year INT, new_title VARCHAR(100));
INSERT INTO Promotions VALUES
  (1, 'Sales', 2018, 'Sales Associate'),
  (1, 'Sales', 2020, 'Sales Manager'),
  (2, 'HR',    2019, 'HR Coordinator'),
  (2, 'HR',    2021, 'HR Manager'),
  (3, 'IT',    2022, 'IT Engineer');

-- Q7
CREATE TABLE employees (emp_id INT PRIMARY KEY, salary INT, dept VARCHAR(50));
INSERT INTO employees VALUES
  (1, 70000, 'Sales'), (2, 80000, 'Sales'), (3, 80000, 'Sales'), (4, 90000, 'Sales'),
  (5, 55000, 'IT'), (6, 65000, 'IT'), (7, 65000, 'IT'),
  (8, 50000, 'Marketing'), (9, 55000, 'Marketing'),
  (10, 55000, 'HR');

-- Q8
CREATE TABLE uploaded_file (
  file_id INT PRIMARY KEY, category_id INT, upload_date DATE, file_title VARCHAR(255), extension VARCHAR(10)
);
CREATE TABLE attribute_catalog (attribute_id INT PRIMARY KEY, attribute_name VARCHAR(100), attribute_type VARCHAR(20));
CREATE TABLE extraction_rules (rule_id INT PRIMARY KEY, file_id INT, attribute_id INT);
INSERT INTO uploaded_file VALUES
  (201, 7, '2024-01-15', 'annual_report.csv', 'csv'),
  (202, 6, '2024-01-15', 'users_dump.json', 'json'),
  (203, 5, '2024-03-02', 'meeting_notes.txt', 'txt'),
  (204, 4, '2024-05-20', 'agreement.docx', 'docx');
INSERT INTO attribute_catalog VALUES
  (11, 'customer_name', 'string'),
  (12, 'record_count', 'int'),
  (13, 'reviewer_name', 'string'),
  (14, 'total_amount', 'float');
INSERT INTO extraction_rules VALUES
  (301, 201, 11), (302, 201, 12), (303, 202, 11), (304, 202, 13), (305, 204, 14);
