const path = require('path');
const Database = require('better-sqlite3');

const DB_PATH = path.join(__dirname, 'booknest.db');
const db = new Database(DB_PATH);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS books (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    title       TEXT NOT NULL,
    author      TEXT NOT NULL,
    genre       TEXT,
    status      TEXT NOT NULL CHECK (status IN ('want_to_read','reading','completed')),
    rating      INTEGER CHECK (rating BETWEEN 1 AND 5),
    cover_url   TEXT,
    notes       TEXT,
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Seed sample books on first run so screenshots and the UI look populated.
const count = db.prepare('SELECT COUNT(*) AS n FROM books').get().n;
if (count === 0) {
  const seed = db.prepare(`
    INSERT INTO books (title, author, genre, status, rating, cover_url, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const samples = [
    {
      title: 'The Pragmatic Programmer',
      author: 'Andrew Hunt & David Thomas',
      genre: 'Software Engineering',
      status: 'completed',
      rating: 5,
      cover_url: 'https://covers.openlibrary.org/b/isbn/9780135957059-L.jpg',
      notes: 'Timeless advice on craftsmanship, abstractions, and pragmatic decision-making.'
    },
    {
      title: 'Clean Code',
      author: 'Robert C. Martin',
      genre: 'Software Engineering',
      status: 'completed',
      rating: 4,
      cover_url: 'https://covers.openlibrary.org/b/isbn/9780132350884-L.jpg',
      notes: 'A staple for writing readable, maintainable functions and classes.'
    },
    {
      title: '1984',
      author: 'George Orwell',
      genre: 'Dystopian Fiction',
      status: 'completed',
      rating: 5,
      cover_url: 'https://covers.openlibrary.org/b/isbn/9780451524935-L.jpg',
      notes: 'A chilling exploration of surveillance, language, and political control.'
    },
    {
      title: 'Sapiens: A Brief History of Humankind',
      author: 'Yuval Noah Harari',
      genre: 'History',
      status: 'reading',
      rating: null,
      cover_url: 'https://covers.openlibrary.org/b/isbn/9780062316097-L.jpg',
      notes: 'Currently on the Agricultural Revolution chapter.'
    },
    {
      title: 'Eloquent JavaScript',
      author: 'Marijn Haverbeke',
      genre: 'Programming',
      status: 'reading',
      rating: null,
      cover_url: 'https://covers.openlibrary.org/b/isbn/9781593279509-L.jpg',
      notes: 'Working through the higher-order functions chapter.'
    },
    {
      title: 'The Design of Everyday Things',
      author: 'Don Norman',
      genre: 'Design',
      status: 'want_to_read',
      rating: null,
      cover_url: 'https://covers.openlibrary.org/b/isbn/9780465050659-L.jpg',
      notes: 'Recommended for the UX module.'
    },
    {
      title: 'Atomic Habits',
      author: 'James Clear',
      genre: 'Self-Help',
      status: 'want_to_read',
      rating: null,
      cover_url: 'https://covers.openlibrary.org/b/isbn/9780735211292-L.jpg',
      notes: 'Plan to read after finals.'
    },
    {
      title: 'Refactoring',
      author: 'Martin Fowler',
      genre: 'Software Engineering',
      status: 'completed',
      rating: 4,
      cover_url: 'https://covers.openlibrary.org/b/isbn/9780134757599-L.jpg',
      notes: 'A practical catalogue of refactoring moves with worked examples.'
    }
  ];

  const insertMany = db.transaction((rows) => {
    for (const r of rows) {
      seed.run(r.title, r.author, r.genre, r.status, r.rating, r.cover_url, r.notes);
    }
  });
  insertMany(samples);
  console.log(`[db] Seeded ${samples.length} sample books.`);
}

module.exports = db;
