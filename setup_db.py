import sqlite3
from datetime import datetime

# Connect to SQLite database (creates file if it doesn't exist)
conn = sqlite3.connect('eyetinerary.db')
cursor = conn.cursor()

# Create table for Eyetinerary with a timestamp column
cursor.execute('''
    CREATE TABLE IF NOT EXISTS Eyetinerary (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp TEXT NOT NULL,
        entry TEXT
    )
''')