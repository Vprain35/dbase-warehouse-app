import sqlite3

# Connect to (or create) the database file
conn = sqlite3.connect("sports_warehouse.db")
cursor = conn.cursor()

# Create the inventory table
cursor.execute("""
CREATE TABLE IF NOT EXISTS inventory (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 0,
    price REAL NOT NULL,
    supplier TEXT,
    last_restocked DATE,
    location TEXT
);
""")

# Insert sample data
sample_data = [
    ('Basketball', 'Balls', 50, 19.99, 'SportCo', '2026-04-01', 'A1'),
    ('Baseball Bat', 'Equipment', 30, 45.00, 'BatMakers Inc.', '2026-03-28', 'B2'),
    ('Hockey Mask', 'Protective Gear', 15, 89.99, 'IceGuard', '2026-03-30', 'C3'),
    ('Soccer Ball', 'Balls', 40, 24.99, 'SportCo', '2026-04-02', 'A2'),
    ('Tennis Racket', 'Equipment', 20, 79.99, 'RacketPro', '2026-03-25', 'B1')
]

cursor.executemany("""
INSERT INTO inventory (name, category, quantity, price, supplier, last_restocked, location)
VALUES (?, ?, ?, ?, ?, ?, ?)
""", sample_data)

# Save (commit) changes
conn.commit()

# Optional: print out the data to verify
cursor.execute("SELECT * FROM inventory")
rows = cursor.fetchall()

for row in rows:
    print(row)

# Close connection
conn.close()