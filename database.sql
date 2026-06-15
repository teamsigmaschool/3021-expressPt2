-- Customers table
CREATE TABLE IF NOT EXISTS customers (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  phone_number TEXT NOT NULL
);

-- Tables table
CREATE TABLE IF NOT EXISTS tables (
  id SERIAL PRIMARY KEY,
  capacity INT NOT NULL
);

-- Reservations table
CREATE TABLE IF NOT EXISTS reservations (
  id SERIAL PRIMARY KEY,
  customer_id INT REFERENCES customers(id) ON DELETE CASCADE,
  table_id INT REFERENCES tables(id) ON DELETE CASCADE,
  reservation_time TIMESTAMP WITH TIME ZONE NOT NULL,
  CONSTRAINT unique_table_time UNIQUE (table_id, reservation_time)
);
