const path = require('path');
const express = require('express');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const VALID_STATUSES = ['want_to_read', 'reading', 'completed'];

// Validate the request body for POST/PUT /api/books.
// Returns an array of human-readable error messages (empty when valid).
function validateBook(body, { partial = false } = {}) {
  const errors = [];
  const { title, author, status, rating, cover_url } = body || {};

  if (!partial || title !== undefined) {
    if (!title || typeof title !== 'string' || !title.trim()) {
      errors.push('Title is required.');
    }
  }
  if (!partial || author !== undefined) {
    if (!author || typeof author !== 'string' || !author.trim()) {
      errors.push('Author is required.');
    }
  }
  if (!partial || status !== undefined) {
    if (!VALID_STATUSES.includes(status)) {
      errors.push(`Status must be one of: ${VALID_STATUSES.join(', ')}.`);
    }
  }
  if (rating !== null && rating !== undefined && rating !== '') {
    const n = Number(rating);
    if (!Number.isInteger(n) || n < 1 || n > 5) {
      errors.push('Rating must be an integer between 1 and 5.');
    }
  }
  if (cover_url && typeof cover_url === 'string' && cover_url.length > 1000) {
    errors.push('Cover URL is too long.');
  }
  return errors;
}

// GET /api/stats — counts for the home page hero.
app.get('/api/stats', (req, res) => {
  try {
    const total = db.prepare('SELECT COUNT(*) AS n FROM books').get().n;
    const completed = db.prepare("SELECT COUNT(*) AS n FROM books WHERE status='completed'").get().n;
    const reading = db.prepare("SELECT COUNT(*) AS n FROM books WHERE status='reading'").get().n;
    const want_to_read = db.prepare("SELECT COUNT(*) AS n FROM books WHERE status='want_to_read'").get().n;
    res.json({ total, completed, reading, want_to_read });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load stats.' });
  }
});

// GET /api/books — list, with optional ?status= and ?q= filters.
app.get('/api/books', (req, res) => {
  try {
    const { status, q } = req.query;
    const where = [];
    const params = [];

    if (status && VALID_STATUSES.includes(status)) {
      where.push('status = ?');
      params.push(status);
    }
    if (q && typeof q === 'string' && q.trim()) {
      where.push('(LOWER(title) LIKE ? OR LOWER(author) LIKE ?)');
      const like = `%${q.trim().toLowerCase()}%`;
      params.push(like, like);
    }

    const sql = `SELECT * FROM books ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY datetime(created_at) DESC`;
    const rows = db.prepare(sql).all(...params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load books.' });
  }
});

// GET /api/books/:id — single book by id.
app.get('/api/books/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid id.' });
    const row = db.prepare('SELECT * FROM books WHERE id = ?').get(id);
    if (!row) return res.status(404).json({ error: 'Book not found.' });
    res.json(row);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load book.' });
  }
});

// POST /api/books — create a new book.
app.post('/api/books', (req, res) => {
  try {
    const errors = validateBook(req.body);
    if (errors.length) return res.status(400).json({ errors });

    const { title, author, genre, status, rating, cover_url, notes } = req.body;
    const result = db.prepare(`
      INSERT INTO books (title, author, genre, status, rating, cover_url, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      title.trim(),
      author.trim(),
      genre ? String(genre).trim() : null,
      status,
      rating ? Number(rating) : null,
      cover_url ? String(cover_url).trim() : null,
      notes ? String(notes).trim() : null
    );
    const row = db.prepare('SELECT * FROM books WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(row);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create book.' });
  }
});

// PUT /api/books/:id — update an existing book.
app.put('/api/books/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid id.' });

    const existing = db.prepare('SELECT * FROM books WHERE id = ?').get(id);
    if (!existing) return res.status(404).json({ error: 'Book not found.' });

    const errors = validateBook(req.body, { partial: true });
    if (errors.length) return res.status(400).json({ errors });

    const merged = { ...existing, ...req.body };
    db.prepare(`
      UPDATE books
         SET title=?, author=?, genre=?, status=?, rating=?, cover_url=?, notes=?, updated_at=CURRENT_TIMESTAMP
       WHERE id=?
    `).run(
      String(merged.title).trim(),
      String(merged.author).trim(),
      merged.genre ? String(merged.genre).trim() : null,
      merged.status,
      merged.rating ? Number(merged.rating) : null,
      merged.cover_url ? String(merged.cover_url).trim() : null,
      merged.notes ? String(merged.notes).trim() : null,
      id
    );
    const row = db.prepare('SELECT * FROM books WHERE id = ?').get(id);
    res.json(row);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update book.' });
  }
});

// DELETE /api/books/:id — remove a book.
app.delete('/api/books/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid id.' });
    const result = db.prepare('DELETE FROM books WHERE id = ?').run(id);
    if (result.changes === 0) return res.status(404).json({ error: 'Book not found.' });
    res.status(200).json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete book.' });
  }
});

app.listen(PORT, () => {
  console.log(`BookNest running on http://localhost:${PORT}`);
});
