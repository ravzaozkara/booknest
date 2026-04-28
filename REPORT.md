# BookNest — Personal Reading List Manager
## Internet Programming Project Report

---

**Student Name:** Nergis Ravza Özkara
**Student Number:** 220513419
**GitHub Username:** ravzaozkara
**Public Repository:** https://github.com/ravzaozkara/booknest
**Course:** Internet Programming
**Instructor:** F. Kuzey Edes Huyal
**University:** Altınbaş University — Software Engineering
**Submission Date:** 30 April 2026

---

## 1. Project Aim and Target Users

BookNest is a small, full-stack web application that lets a single reader manage a personal reading list. Its purpose is to give a quiet, organised place where books that someone wants to read, is currently reading, or has finished can all live together — with notes, ratings, genres, and cover images attached. The target user is a casual reader, university student, or hobbyist who wants something simpler and more personal than a large social platform such as Goodreads. The aim was also pedagogical: the project intentionally exercises every layer of a small web system — semantic markup, custom styling, dynamic client-side behaviour, a REST API, and a relational database — so that each part of the curriculum is visible in the final artefact and can be discussed honestly.

## 2. HTML Structure

The application is composed of five static HTML pages — `index.html` (Home), `library.html`, `add.html`, `book.html`, and `about.html` — all served from the `public/` directory. Each page follows the same skeleton: a `<header>` containing the sticky `<nav>`, a `<main>` element that wraps page-specific content (often broken into `<section>` blocks with `aria-label` attributes), and a shared `<footer>`. Headings follow a strict outline: a single `<h1>` per page, then `<h2>` and `<h3>` for sub-sections. Form fields are paired with `<label for="…">` for accessibility, and forms use `aria-live` regions so screen readers announce success and error feedback. Page-specific JavaScript is loaded at the bottom of each document to avoid blocking rendering.

## 3. CSS Styling and Design Choices

The design language is intentionally warm and library-like rather than the generic neon-and-gradient look that AI-generated sites often have. The palette is built around a parchment background (`#f6f1e7`), an ink-blue used for headings and the brand mark (`#1f3a5f`), and an amber accent (`#d97706`) reserved for primary calls-to-action and active navigation states. Typography pairs **Lora** (a calm transitional serif used for headings, brand mark, and stat numbers) with **Inter** (a clean sans-serif for body copy and UI). The whole stylesheet sits in a single, sectioned file (`public/css/style.css`) and uses CSS custom properties — `--bg`, `--ink`, `--accent`, `--radius`, `--shadow-md`, and so on — so that the design tokens are defined in one place and reused throughout. Layout is built with CSS Grid (the book grid uses `repeat(auto-fill, minmax(220px, 1fr))`) and Flexbox (toolbars, navigation). A single mobile breakpoint at 768px collapses the navigation into a hamburger menu and stacks two-column form rows.

## 4. JavaScript and Dynamic Features

All client-side behaviour is plain, framework-free JavaScript split into focused files: `nav.js` (active link highlighting and the mobile menu toggle, shared on every page), `home.js` (fetches `/api/stats` and runs an ease-out cubic count-up animation on the four hero counters), `library.js` (loads books once and then handles search, status filtering, and sorting entirely in memory so the UI feels instant), `add.js` (form validation and `POST` submission), and `book.js` (detail view, inline edit form, and delete confirmation). The library page uses event delegation: a single `click` listener on the grid container resolves the clicked card and navigates to its detail URL, which is more efficient than wiring a listener per card. Communication with the backend happens through the `fetch` API exclusively — no page reloads after the initial document load.

## 5. Database and Data Handling

Persistence is provided by **SQLite** through the `better-sqlite3` driver. SQLite was chosen because it is file-based, requires no separate server process, and ships with the project as a single `booknest.db` file that is created automatically on first run. The schema is one well-defined table called `books` with columns for `id`, `title`, `author`, `genre`, `status`, `rating`, `cover_url`, `notes`, `created_at`, and `updated_at`. A `CHECK` constraint on `status` keeps it restricted to one of three valid values, and a second `CHECK` enforces that `rating` is between 1 and 5. The Express layer exposes a small REST API — `GET /api/stats`, `GET /api/books`, `GET /api/books/:id`, `POST /api/books`, `PUT /api/books/:id`, `DELETE /api/books/:id` — and every handler validates input, returns proper HTTP status codes (200, 201, 400, 404, 500), and is wrapped in `try/catch` so a thrown exception always produces a clean JSON error rather than a stack trace. The database is seeded with eight realistic sample books on first run (titles such as *The Pragmatic Programmer*, *Clean Code*, *1984*, and *Sapiens*) so that the UI looks populated immediately.

## 6. Main Pages of the Website

**Home (`index.html`).** The landing page introduces BookNest with a short hero section, a one-line tagline, a longer descriptive paragraph, and two call-to-action buttons. Below the hero, four stat cards show the live total number of books, the count of completed books, those currently being read, and those still on the *want to read* list. Each number animates from zero to its target value. The screenshot is `01-home.png`.

**Library (`library.html`).** This is the centre of the application. A toolbar at the top hosts a search input, a status filter dropdown, and a sort dropdown. Underneath, books are rendered as a responsive grid of cards, each showing the cover image, title, author, status badge, and star rating. The default view (`02-library.png`) shows the full collection, while `03-library-search.png` shows the result of a live search.

**Add Book (`add.html`).** A single form lets the user create a new book with title, author, genre, status, rating, cover URL, and notes. Required fields are marked with a small amber asterisk, and the rating dropdown is disabled unless the chosen status is *Completed*. Screenshot: `04-add.png`.

**Book Detail (`book.html`).** Reached from any card on the library page, this view shows the full record for one book and exposes Edit and Delete actions. Edit reveals an inline form pre-filled with the current values; Delete asks for confirmation. Screenshot: `05-book-detail.png`.

**About (`about.html`).** A brief description of the project, the student's identifying information, the course context, the technology stack, and a link to the public GitHub repository. Screenshot: `06-about.png`.

## 7. Navigation and User Experience

The navigation bar is shared across every page and is sticky at the top of the viewport, with a subtle backdrop blur and a thin bottom border to separate it from the content. The current page is highlighted automatically by `nav.js`, which inspects the URL path and adds an `active` class to the matching link. On screens narrower than 768 pixels the link list collapses into a hamburger menu that opens and closes accessibly, with the toggle button reporting its state through `aria-expanded`. Forms communicate their state explicitly: while a request is in flight the submit button shows "Saving…", successful saves display a green confirmation panel, and validation errors highlight the offending field in red and surface a short message beneath it. All interactive elements are reachable by keyboard.

## 8. Challenges Faced and Solutions Applied

Three small but real challenges came up while building BookNest. The first was the empty-library state: when no books match the current search, simply showing an empty grid feels broken, so a dedicated empty-state panel was introduced with friendly text and a link to the Add page. The second was avoiding accidental duplicate submissions on the Add Book form — a fast double-click would otherwise create two identical records. This was solved with a small `submitting` flag that is set as soon as the form is dispatched and only released after the response is received. The third was the rule that a rating only makes sense for books that have actually been completed. Rather than enforcing this only at submit time, the rating dropdown is dynamically disabled and cleared whenever the status is anything other than *Completed*, and the same rule is mirrored on the server in the `validateBook` function so that bad input is rejected even if the client is bypassed.

## 9. GitHub Repository

The complete source code, including this report, the README, and all six screenshots, is published as a public GitHub repository at **https://github.com/ravzaozkara/booknest**. The repository contains the file structure described in the README, including the backend (`server.js`, `db.js`), the static frontend in `public/`, the screenshot folder, this report, and a project-level `.gitignore` that excludes `node_modules/` and the local `booknest.db` so that the repository stays small and clean.

## 10. Conclusion

Building BookNest was a useful end-to-end exercise in how the pieces of a small web application fit together. The interesting parts were not the individual technologies in isolation but the seams between them: how a `fetch` call in the browser maps to an Express route, how that route maps to a prepared SQL statement, and how the JSON response is turned back into DOM elements. The project intentionally stayed small — two production dependencies, no build step, one database table — so that every line is readable and explainable. Possible future improvements include user accounts so that more than one reader could share an instance, tagging and reading-list folders, an import-from-Goodreads tool, and reading-progress tracking measured in pages or percentage. For the scope of this course, however, the current feature set is complete and works reliably.

---

## Screenshots

### Figure 1 — Home page
![Home page with animated stats](screenshots/01-home.png)

The home page introduces BookNest with a short hero section and four live stat cards. The numbers (total, completed, reading, want to read) animate from zero on each load and are pulled from the `/api/stats` endpoint, demonstrating the round trip between database, server, and browser.

### Figure 2 — Library, full view
![Library page with all books](screenshots/02-library.png)

The Library page renders the full collection of seeded books as a responsive card grid. Each card shows the cover image, title, author, a colour-coded status badge, and a five-star rating. Hovering a card produces a small lift effect, and clicking anywhere on the card opens its detail page.

### Figure 3 — Library after a search
![Library after searching for clean](screenshots/03-library-search.png)

This screenshot shows the same Library page after typing into the search field. Filtering happens client-side in `library.js`, so results update on every keystroke without any server request — which is exactly what the project description means by "dynamic JavaScript usage".

### Figure 4 — Add Book form
![Add Book form](screenshots/04-add.png)

The Add Book form collects title, author, genre, status, rating, cover URL, and notes. Required fields are marked with an amber asterisk, and the rating dropdown is locked unless the status is *Completed*. Validation runs on the client first and is also enforced by the server.

### Figure 5 — Book detail page
![Book detail page](screenshots/05-book-detail.png)

The detail page displays one book in full, with its cover, metadata, rating, and notes panel. The Edit and Delete buttons demonstrate the U and D parts of CRUD: Edit reveals an inline form pre-filled with the current values, and Delete asks for confirmation before sending a `DELETE` request.

### Figure 6 — About page
![About page](screenshots/06-about.png)

The About page summarises the project, identifies the student, lists the technology stack, and links to the public GitHub repository. It is the page a marker is most likely to read first to understand who built the project and how.

---

Student Signature: ____________________
