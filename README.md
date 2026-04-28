# 📖 BookNest — Personal Reading List Manager

A small, full-stack web application that lets a reader collect the books they care about — the ones they've finished, the ones they're reading right now, and the ones still waiting on the shelf — in a calm, organised place.

Built as the term project for the **Internet Programming** course at **Altınbaş University**, Software Engineering programme.

---

## Features

- **Catalogue your books.** Add titles, authors, genres, cover images, and personal notes.
- **Track your progress.** Mark each book as *Want to Read*, *Reading*, or *Completed*.
- **Rate what you've finished.** A 5-star rating field that unlocks only when a book is marked as completed.
- **Search and filter instantly.** Live search by title or author, plus filter by status and sort by date / title / rating — all client-side, no page reloads.
- **Edit and delete in place.** Inline edit form on the detail page, with a confirmation dialog before deleting.
- **Animated home stats.** A count-up animation shows total books, completed, currently reading, and want-to-read.
- **Responsive design.** Looks good on desktop and collapses to a hamburger menu on mobile.

---

## Tech Stack

| Layer       | Technology                                  |
|-------------|---------------------------------------------|
| Frontend    | HTML5, custom CSS3, vanilla JavaScript      |
| Backend     | Node.js, Express                            |
| Database    | SQLite via `better-sqlite3`                 |
| Dev tooling | `nodemon`                                   |

No frameworks, no build step. Two production dependencies. The whole thing is meant to be readable end-to-end.

---

## Screenshots

### Home
![Home page with animated stats](screenshots/01-home.png)

### Library
![Library page with all books](screenshots/02-library.png)

### Library — search
![Library after a search](screenshots/03-library-search.png)

### Add Book
![Add Book form](screenshots/04-add.png)

### Book Detail
![Book detail page](screenshots/05-book-detail.png)

### About
![About page](screenshots/06-about.png)

---

## Run it locally

You need **Node.js 18+** installed.

```bash
# 1. Install dependencies
npm install

# 2. Start the server (auto-creates and seeds booknest.db on first run)
npm start

# 3. Open the app
# http://localhost:3000
```

For development with auto-reload:

```bash
npm run dev
```

The first start creates `booknest.db` and seeds it with 8 sample books so the UI is populated immediately.

---

## REST API

| Method  | Endpoint              | Purpose                                |
|---------|-----------------------|----------------------------------------|
| GET     | `/api/stats`          | Counts for the home page hero          |
| GET     | `/api/books`          | List books (`?status=`, `?q=`)         |
| GET     | `/api/books/:id`      | Single book                            |
| POST    | `/api/books`          | Create a book                          |
| PUT     | `/api/books/:id`      | Update a book                          |
| DELETE  | `/api/books/:id`      | Delete a book                          |

All input is validated server-side; client validation is mirrored in `public/js/add.js`.

---

## Folder structure

```
booknest/
├── server.js           # Express app + REST routes
├── db.js               # SQLite setup + seed data
├── package.json
├── .gitignore
├── README.md
├── REPORT.md           # Academic report (printed submission)
├── booknest.db         # Auto-created on first run (gitignored)
├── public/
│   ├── index.html      # Home
│   ├── library.html    # Library grid + search/filter/sort
│   ├── add.html        # Add Book form
│   ├── book.html       # Book detail (edit/delete)
│   ├── about.html      # About the project
│   ├── css/
│   │   └── style.css   # Single stylesheet, sectioned with comments
│   └── js/
│       ├── nav.js      # Active link + mobile menu (shared)
│       ├── home.js     # Stats fetch + count-up animation
│       ├── library.js  # Search/filter/sort/render
│       ├── add.js      # Form validation + POST
│       └── book.js     # Detail view + edit + delete
└── screenshots/        # Used in README and REPORT
```

---

## Author

**Nergis Ravza Özkara**
Student Number: 220513419
GitHub: [@ravzaozkara](https://github.com/ravzaozkara)

Course: Internet Programming
Instructor: F. Kuzey Edes Huyal
Submission date: 30 April 2026

---

## License

MIT — see `LICENSE` (or treat the MIT terms as the licence in lieu of a separate file).
