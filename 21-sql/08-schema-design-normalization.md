# Chapter 170 — Schema Design & Normalization

> **Level:** 🟡 Intermediate

## 📖 Definition

**Normalization** organizes columns into tables so that each fact is stored **once**. This prevents update, insert and delete anomalies.

## ❌ An Unnormalized Table

| order_id | customer | city | products | dept_of_seller | dept_location |
|---|---|---|---|---|---|
| 101 | Asha | Pune | Pen x10, Phone x1 | Sales | Mumbai |

Problems: a list inside one cell, customer data repeated on every order, and the department location changing in hundreds of rows.

## 🪜 Normal Forms

| Form | Rule | Fix |
|------|------|-----|
| **1NF** | One value per cell, no repeating groups | One row per order line |
| **2NF** | 1NF, and no column depends on only **part** of a composite key | Move product name out of `order_items (order_id, product_id)` |
| **3NF** | 2NF, and no non-key column depends on another non-key column | Move department location into `departments` |
| **BCNF** | Every determinant is a candidate key | Stricter version of 3NF |

> Memory line: every non-key column depends on **the key, the whole key, and nothing but the key**.

4NF and 5NF deal with independent multi-valued facts and are rarely asked.

## 🔗 Relationships

| Type | How to model |
|------|--------------|
| **One-to-one** | Foreign key with a `UNIQUE` constraint |
| **One-to-many** | Foreign key on the "many" side |
| **Many-to-many** | Junction table with two foreign keys |

```sql
CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE courses  (id INTEGER PRIMARY KEY, title TEXT NOT NULL);

CREATE TABLE enrolments (
  student_id  INTEGER REFERENCES students(id),
  course_id   INTEGER REFERENCES courses(id),
  enrolled_on DATE NOT NULL DEFAULT CURRENT_DATE,
  PRIMARY KEY (student_id, course_id)
);
```

## 🔑 Choosing Keys

| Key | Pros | Cons |
|-----|------|------|
| **Natural** (email, PAN) | Meaningful | Can change, can be large |
| **Surrogate** integer | Small, fast, stable | Meaningless, guessable |
| **UUID v4** | Generated anywhere | Larger; random inserts fragment indexes |
| **UUID v7** | Generated anywhere, time-ordered | Larger; reveals creation time |

A **candidate key** is any minimal unique column set. A **composite key** has more than one column.

## ⚖️ Denormalization

Deliberately duplicating data to make reads cheaper: a cached `orders.total`, a `comment_count` column, or a reporting table. The cost is keeping the copies consistent (triggers, application code or scheduled refresh).

`order_items.unit_price` is **not** denormalization: it records a different fact, the price at the time of sale.

## 🏭 OLTP vs OLAP

| | OLTP | OLAP |
|---|------|------|
| Workload | Many small reads and writes | Large scans and aggregates |
| Design | Normalized | Star or snowflake schema |
| Storage | Row-oriented | Often columnar |

In a **star schema** a central **fact table** (sales) points to **dimension tables** (date, product, store). **SCD Type 2** keeps dimension history by adding a new row with validity dates.

## 🧭 Design Steps for an Interview

1. List the entities and the questions the system must answer.
2. Define relationships and cardinality.
3. Choose keys, types and constraints.
4. Normalize to 3NF.
5. Add indexes for the known queries.
6. Denormalize only where you can name the slow read it fixes.

## 🏋️ Practice

**1. Design tables for a library: books, several copies per book, members and loans.**

<details>
<summary>Show solution</summary>

```sql
CREATE TABLE books (
  id     INTEGER PRIMARY KEY,
  isbn   TEXT NOT NULL UNIQUE,
  title  TEXT NOT NULL
);
CREATE TABLE copies (
  id       INTEGER PRIMARY KEY,
  book_id  INTEGER NOT NULL REFERENCES books(id)
);
CREATE TABLE members (id INTEGER PRIMARY KEY, name TEXT NOT NULL);
CREATE TABLE loans (
  id          INTEGER PRIMARY KEY,
  copy_id     INTEGER NOT NULL REFERENCES copies(id),
  member_id   INTEGER NOT NULL REFERENCES members(id),
  loaned_on   DATE NOT NULL,
  due_on      DATE NOT NULL,
  returned_on DATE
);
-- A copy can have only one open loan at a time
CREATE UNIQUE INDEX one_open_loan ON loans (copy_id) WHERE returned_on IS NULL;
```

</details>

**2. `enrolments(student_id, course_id, student_name, grade)` breaks which normal form?**

<details>
<summary>Show answer</summary>

2NF. `student_name` depends only on `student_id`, which is part of the composite key. Move it to `students`.

</details>

**3. `employees(id, name, dept_id, dept_name)` breaks which normal form?**

<details>
<summary>Show answer</summary>

3NF. `dept_name` depends on `dept_id`, a non-key column. Move it to `departments`.

</details>

## ❓ Likely Interview Questions

- Explain 1NF, 2NF and 3NF with one example.
- When would you denormalize?
- Auto-increment vs UUID primary keys?
- How do you model a many-to-many relationship?
- Design the schema for an e-commerce / chat / booking system.
