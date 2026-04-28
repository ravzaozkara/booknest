// library.js — loads books once, then handles search / filter / sort / render
// entirely on the client for an instant, no-reload feel.

const STATUS_LABELS = {
  want_to_read: 'Want to Read',
  reading: 'Reading',
  completed: 'Completed'
};
const STATUS_BADGE = {
  want_to_read: 'badge badge-want',
  reading: 'badge badge-reading',
  completed: 'badge badge-completed'
};

let allBooks = [];

const $grid = document.getElementById('book-grid');
const $count = document.getElementById('result-count');
const $empty = document.getElementById('empty-state');
const $search = document.getElementById('search');
const $filter = document.getElementById('filter-status');
const $sort = document.getElementById('sort-by');

document.addEventListener('DOMContentLoaded', init);

async function init() {
  try {
    const res = await fetch('/api/books');
    if (!res.ok) throw new Error('Failed to load books');
    allBooks = await res.json();
    render();
  } catch (err) {
    console.error(err);
    $count.textContent = 'Could not load books. Please refresh.';
  }

  // Live updates as the user types or changes a control.
  $search.addEventListener('input', render);
  $filter.addEventListener('change', render);
  $sort.addEventListener('change', render);

  // Event delegation: any click on a card opens its detail page.
  $grid.addEventListener('click', (e) => {
    const card = e.target.closest('.book-card');
    if (card && card.dataset.id) {
      window.location.href = `/book.html?id=${card.dataset.id}`;
    }
  });
}

function render() {
  const q = $search.value.trim().toLowerCase();
  const status = $filter.value;
  const sort = $sort.value;

  let books = allBooks.slice();

  if (status) books = books.filter((b) => b.status === status);
  if (q) {
    books = books.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q)
    );
  }
  books.sort(sorter(sort));

  // Update result counter line.
  $count.textContent =
    books.length === 0
      ? 'No books match your search.'
      : `Showing ${books.length} ${books.length === 1 ? 'book' : 'books'}`;

  // Render grid or empty state.
  if (books.length === 0) {
    $grid.innerHTML = '';
    $empty.classList.remove('hidden');
  } else {
    $empty.classList.add('hidden');
    $grid.innerHTML = books.map(card).join('');
  }
}

function card(b) {
  const cover = b.cover_url
    ? `<img src="${escapeAttr(b.cover_url)}" alt="Cover of ${escapeAttr(b.title)}" onerror="this.replaceWith(Object.assign(document.createElement('div'),{textContent:'${escapeAttr(b.title)}'}))" />`
    : `<div>${escapeHtml(b.title)}</div>`;

  return `
    <article class="book-card" data-id="${b.id}" tabindex="0">
      <div class="book-cover">${cover}</div>
      <div class="book-body">
        <div class="book-title">${escapeHtml(b.title)}</div>
        <div class="book-author">${escapeHtml(b.author)}</div>
        <div class="book-meta">
          <span class="${STATUS_BADGE[b.status]}">${STATUS_LABELS[b.status]}</span>
          <span class="book-stars ${b.rating ? '' : 'empty'}">${stars(b.rating)}</span>
        </div>
      </div>
    </article>
  `;
}

function stars(n) {
  if (!n) return '☆☆☆☆☆';
  const filled = '★'.repeat(n);
  const empty = '☆'.repeat(5 - n);
  return filled + empty;
}

function sorter(key) {
  switch (key) {
    case 'created_asc':
      return (a, b) => a.created_at.localeCompare(b.created_at);
    case 'title_asc':
      return (a, b) => a.title.localeCompare(b.title);
    case 'title_desc':
      return (a, b) => b.title.localeCompare(a.title);
    case 'rating_desc':
      return (a, b) => (b.rating || 0) - (a.rating || 0);
    case 'created_desc':
    default:
      return (a, b) => b.created_at.localeCompare(a.created_at);
  }
}

function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
function escapeAttr(s) {
  return escapeHtml(s);
}
