CREATE TABLE IF NOT EXISTS lists (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    list_id INTEGER NOT NULL REFERENCES master_list(id),
    item TEXT NOT NULL,
    description TEXT,
    photo TEXT
);
