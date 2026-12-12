# Chapter 163 — SQL Fundamentals & Sample Database

> **Level:** 🟢 Beginner

## 📖 Definition

**SQL** (Structured Query Language) is the standard language for working with **relational databases**: databases that store data in **tables** (rows and columns) linked by **keys**.

SQL is **declarative**. You describe *what* result you want, and the database's query planner decides *how* to get it.

| Term | Meaning |
|------|---------|
| **Table** | A set of rows with the same columns |
| **Row** (record) | One item, for example one employee |
| **Column** (field) | One attribute with a fixed data type |
| **Primary key** | Column(s) that uniquely identify a row; never `NULL` |
| **Foreign key** | Column that references a key in another table |
| **Schema** | The structure: tables, columns, constraints (also a namespace in PostgreSQL) |
| **RDBMS** | The software: PostgreSQL, MySQL, SQL Server, Oracle, SQLite |

## 🧩 Command Categories

| Category | Stands for | Commands |
|----------|-----------|----------|
| **DDL** | Data Definition Language | `CREATE`, `ALTER`, `DROP`, `TRUNCATE` |
| **DML** | Data Manipulation Language | `INSERT`, `UPDATE`, `DELETE`, `MERGE` |
| **DQL** | Data Query Language | `SELECT` |
| **DCL** | Data Control Language | `GRANT`, `REVOKE` |
| **TCL** | Transaction Control Language | `BEGIN`, `COMMIT`, `ROLLBACK`, `SAVEPOINT` |

## 🔢 Common Data Types

| Type | Use | Note |
|------|-----|------|
| `INTEGER`, `BIGINT` | Whole numbers, ids | Use `BIGINT` for ids that can grow large |
| `NUMERIC(p, s)` | Money, exact decimals | Never use `FLOAT` for money |
| `VARCHAR(n)`, `TEXT` | Strings | In PostgreSQL `TEXT` is as fast as `VARCHAR` |
| `BOOLEAN` | true / false / `NULL` | SQL Server uses `BIT` |
| `DATE` | Calendar date | |
| `TIMESTAMPTZ` | A moment in time | Stored as UTC, shown in the session time zone |
| `UUID` | Globally unique ids | |
| `JSONB` | Semi-structured data | PostgreSQL; indexable |

## ⚙️ Setup

This section uses **PostgreSQL** syntax and points out where MySQL or SQL Server differ. Any one of these works:

```bash
# Docker
docker run --name sql-prep -e POSTGRES_PASSWORD=secret -p 5432:5432 -d postgres
docker exec -it sql-prep psql -U postgres
```

Or use an online editor such as [DB Fiddle](https://www.db-fiddle.com/) and choose PostgreSQL.

## 🗂️ Sample Database

Run this script once. **Every chapter in this section uses these tables.**

```sql
DROP TABLE IF EXISTS logins, order_items, orders, products, customers, employees, departments;

CREATE TABLE departments (
  id        INTEGER PRIMARY KEY,
  name      TEXT NOT NULL UNIQUE,
  location  TEXT NOT NULL
);

CREATE TABLE employees (
  id          INTEGER PRIMARY KEY,
  name        TEXT NOT NULL,
  dept_id     INTEGER REFERENCES departments(id),
  manager_id  INTEGER REFERENCES employees(id),
  salary      NUMERIC(10,2) NOT NULL CHECK (salary > 0),
  hire_date   DATE NOT NULL
);

CREATE TABLE customers (
  id          INTEGER PRIMARY KEY,
  name        TEXT NOT NULL,
  email       TEXT,                       -- deliberately not UNIQUE, for practice
  city        TEXT NOT NULL,
  created_at  DATE NOT NULL
);

CREATE TABLE products (
  id        INTEGER PRIMARY KEY,
  name      TEXT NOT NULL,
  category  TEXT NOT NULL,
  price     NUMERIC(10,2) NOT NULL,
  stock     INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE orders (
  id           INTEGER PRIMARY KEY,
  customer_id  INTEGER NOT NULL REFERENCES customers(id),
  status       TEXT NOT NULL CHECK (status IN ('pending','delivered','cancelled')),
  order_date   DATE NOT NULL
);

CREATE TABLE order_items (
  order_id    INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id  INTEGER NOT NULL REFERENCES products(id),
  quantity    INTEGER NOT NULL CHECK (quantity > 0),
  unit_price  NUMERIC(10,2) NOT NULL,     -- price at the time of the sale
  PRIMARY KEY (order_id, product_id)
);

CREATE TABLE logins (
  user_id     INTEGER NOT NULL,
  login_date  DATE NOT NULL,
  PRIMARY KEY (user_id, login_date)
);

INSERT INTO departments VALUES
  (1,'Engineering','Bengaluru'), (2,'Sales','Mumbai'), (3,'Marketing','Pune'),
  (4,'HR','Delhi'), (5,'Research','Hyderabad');

INSERT INTO employees VALUES
  (1,'Anita',  1, NULL, 250000, '2018-03-12'),
  (2,'Bharat', 1, 1,    180000, '2019-07-01'),
  (3,'Chitra', 1, 2,    120000, '2020-01-15'),
  (4,'Deepak', 1, 2,    120000, '2021-06-20'),
  (5,'Esha',   1, 2,     95000, '2023-02-01'),
  (6,'Farhan', 2, 1,    150000, '2019-11-11'),
  (7,'Gauri',  2, 6,     90000, '2021-09-05'),
  (8,'Harish', 2, 6,    160000, '2022-04-18'),
  (9,'Isha',   3, 1,    110000, '2020-08-24'),
  (10,'Jatin', 3, 9,     70000, '2024-01-08'),
  (11,'Kavya', 4, 1,     85000, '2022-10-10'),
  (12,'Lokesh',NULL, 1,  60000, '2025-05-19');

INSERT INTO customers VALUES
  (1,'Asha',  'asha@example.com',  'Pune',      '2025-01-10'),
  (2,'Ravi',  'ravi@example.com',  'Mumbai',    '2025-02-14'),
  (3,'Meera', 'meera@example.com', 'Pune',      '2025-03-15'),
  (4,'John',  NULL,                'Delhi',     '2025-04-20'),
  (5,'Sana',  'sana@example.com',  'Bengaluru', '2025-06-01'),
  (6,'Ravi K','ravi@example.com',  'Mumbai',    '2025-07-07');

INSERT INTO products VALUES
  (1,'Pen','stationery',20,500),        (2,'Notebook','stationery',80,300),
  (3,'Phone','electronics',15000,40),   (4,'Laptop','electronics',60000,15),
  (5,'Headphones','electronics',2500,0),(6,'Desk','furniture',7000,10),
  (7,'Chair','furniture',4500,25);

INSERT INTO orders VALUES
  (101,1,'delivered','2026-01-05'), (102,2,'delivered','2026-01-20'),
  (103,1,'delivered','2026-02-11'), (104,3,'cancelled','2026-02-15'),
  (105,2,'delivered','2026-03-03'), (106,4,'pending',  '2026-03-18'),
  (107,1,'delivered','2026-04-09'), (108,3,'delivered','2026-04-22');

INSERT INTO order_items VALUES
  (101,1,10,20),    (101,3,1,15000),
  (102,4,1,60000),
  (103,2,5,80),     (103,5,2,2500),
  (104,4,1,60000),
  (105,3,1,14500),  (105,1,20,20),
  (106,6,1,7000),
  (107,4,1,58000),  (107,5,1,2500),
  (108,2,10,80),    (108,6,2,7000);

INSERT INTO logins VALUES
  (1,'2026-05-01'), (1,'2026-05-02'), (1,'2026-05-03'), (1,'2026-05-05'), (1,'2026-05-06'),
  (2,'2026-05-01'), (2,'2026-05-03'), (2,'2026-05-04'), (2,'2026-05-05'), (2,'2026-05-06'),
  (3,'2026-05-02');
```

The data has deliberate edge cases that interviewers like: a department with no employees, an employee with no department, a customer with no orders, a product never sold, a duplicate email, a `NULL` email, and tied salaries.

## 🌍 Real-World Use

In a typical web application the API layer (Node.js, Java, .NET) sends SQL to the database, either directly or through an ORM such as Prisma, Sequelize, TypeORM or Hibernate. Interviewers expect you to read and write the SQL underneath the ORM.

## 🏋️ Practice

**1. What is the difference between a primary key and a unique constraint?**

<details>
<summary>Show answer</summary>

A table has at most one primary key, and it cannot be `NULL`. It can have many unique constraints, and in PostgreSQL and MySQL a unique column accepts multiple `NULL`s (SQL Server allows only one).

</details>

**2. List every column and row of `departments`.**

<details>
<summary>Show solution</summary>

```sql
SELECT * FROM departments;
```

</details>

**3. Create a `suppliers` table with an id, a required unique name, and an optional phone.**

<details>
<summary>Show solution</summary>

```sql
CREATE TABLE suppliers (
  id     INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name   TEXT NOT NULL UNIQUE,
  phone  TEXT
);
```

`GENERATED ALWAYS AS IDENTITY` is the standard form. MySQL uses `AUTO_INCREMENT`; SQL Server uses `IDENTITY(1,1)`.

</details>

## ❓ Likely Interview Questions

- What is the difference between SQL and MySQL?
- What do DDL, DML, DCL and TCL mean?
- `CHAR` vs `VARCHAR` vs `TEXT`?
- Why should money not be stored as `FLOAT`?
- Can a foreign key be `NULL`? *(Yes, unless the column is declared `NOT NULL`.)*
