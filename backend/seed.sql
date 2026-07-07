-- Sample database seed for testing Text-to-SQL
-- Run: psql -U postgres -d textosql -f seed.sql

CREATE TABLE IF NOT EXISTS customers (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    country VARCHAR(60),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    category VARCHAR(80),
    price NUMERIC(10, 2) NOT NULL,
    stock_quantity INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS orders (
    id SERIAL PRIMARY KEY,
    customer_id INTEGER REFERENCES customers(id),
    status VARCHAR(30) DEFAULT 'pending',
    total_amount NUMERIC(10, 2),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS order_items (
    id SERIAL PRIMARY KEY,
    order_id INTEGER REFERENCES orders(id),
    product_id INTEGER REFERENCES products(id),
    quantity INTEGER NOT NULL,
    unit_price NUMERIC(10, 2) NOT NULL
);

-- Seed data
INSERT INTO customers (name, email, country) VALUES
    ('Alice Johnson', 'alice@example.com', 'USA'),
    ('Bob Smith', 'bob@example.com', 'UK'),
    ('Carlos Rivera', 'carlos@example.com', 'Mexico'),
    ('Diana Chen', 'diana@example.com', 'China'),
    ('Eva Mueller', 'eva@example.com', 'Germany')
ON CONFLICT DO NOTHING;

INSERT INTO products (name, category, price, stock_quantity) VALUES
    ('Laptop Pro 15', 'Electronics', 1299.99, 50),
    ('Wireless Mouse', 'Accessories', 29.99, 200),
    ('USB-C Hub', 'Accessories', 49.99, 150),
    ('4K Monitor', 'Electronics', 599.99, 30),
    ('Mechanical Keyboard', 'Accessories', 149.99, 80)
ON CONFLICT DO NOTHING;

INSERT INTO orders (customer_id, status, total_amount) VALUES
    (1, 'completed', 1329.98),
    (2, 'pending', 599.99),
    (3, 'completed', 229.97),
    (4, 'shipped', 1299.99),
    (5, 'completed', 79.98)
ON CONFLICT DO NOTHING;

INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES
    (1, 1, 1, 1299.99),
    (1, 2, 1, 29.99),
    (2, 4, 1, 599.99),
    (3, 3, 1, 49.99),
    (3, 2, 6, 29.99),
    (4, 1, 1, 1299.99),
    (5, 2, 1, 29.99),
    (5, 3, 1, 49.99)
ON CONFLICT DO NOTHING;
