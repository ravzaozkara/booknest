// book.js — book detail page. Reads ?id= from the URL, fetches the book,
// renders it, and wires up Edit (inline form) and Delete (confirm + DELETE).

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

const $view = document.getElementById('book-view');
const $edit = document.getElementById('book-edit');
let current = null;

document.addEventListener('DOMContentLoaded', init);

async function init() {
  const id = new URLSearchParams(window.location.search).get('id');
  if (!id) return showError('No book id provided.');

  try {
    const res = await fetch(`/api/books/${encodeURIComponent(id)}`);
    if (res.status === 404) return showError('That book could not be found.');
    if (!res.ok) throw new Error('Network error');
    current = await res.json();
    renderView();
  } catch (err) {
    console.error(err);
    showError('Could not load this book.');
  }

  document.getElementById('cancel-btn').addEventListener('click', () => {
    $edit.classList.add('hidden');
    $view.classList.remove('hidden');
  });
  document.getElementById('save-btn').addEventListener('click', onSave);
}

function renderView() {
  const b = current;
  const cover = b.cover_url
    ? `<img src="${escapeAttr(b.cover_url)}" alt="Cover of ${escapeAttr(b.title)}" onerror="this.replaceWith(Object.assign(document.createElement('div'),{textContent:'${escapeAttr(b.title)}'}))" />`
    : `<div>${escapeHtml(b.title)}</div>`;

  $view.innerHTML = `
    <div class="cover">${cover}</div>
    <div class="info">
      <h1>${escapeHtml(b.title)}</h1>
      <p class="author">by ${escapeHtml(b.author)}</p>
      <div class="meta-row">
        <span class="${STATUS_BADGE[b.status]}">${STATUS_LABELS[b.status]}</span>
        ${b.genre ? `<span class="badge badge-want">${escapeHtml(b.genre)}</span>` : ''}
        ${b.rating ? `<span class="stars">${stars(b.rating)}</span>` : ''}
      </div>
      ${b.notes ? `<div class="notes">${escapeHtml(b.notes)}</div>` : ''}
      <div class="actions">
        <button id="edit-btn" class="btn btn-ghost">✎ Edit</button>
        <button id="delete-btn" class="btn btn-danger">🗑 Delete</button>
      </div>
      <p class="added">Added ${formatDate(b.created_at)}${b.updated_at !== b.created_at ? ` · updated ${formatDate(b.updated_at)}` : ''}</p>
    </div>
  `;

  document.getElementById('edit-btn').addEventListener('click', openEdit);
  document.getElementById('delete-btn').addEventListener('click', onDelete);
}

function openEdit() {
  const b = current;
  document.getElementById('e-title').value = b.title || '';
  document.getElementById('e-author').value = b.author || '';
  document.getElementById('e-genre').value = b.genre || '';
  document.getElementById('e-status').value = b.status || 'want_to_read';
  document.getElementById('e-rating').value = b.rating || '';
  document.getElementById('e-cover').value = b.cover_url || '';
  document.getElementById('e-notes').value = b.notes || '';
  $view.classList.add('hidden');
  $edit.classList.remove('hidden');
}

async function onSave() {
  const payload = {
    title: document.getElementById('e-title').value.trim(),
    author: document.getElementById('e-author').value.trim(),
    genre: document.getElementById('e-genre').value.trim() || null,
    status: document.getElementById('e-status').value,
    rating: document.getElementById('e-rating').value
      ? Number(document.getElementById('e-rating').value)
      : null,
    cover_url: document.getElementById('e-cover').value.trim() || null,
    notes: document.getElementById('e-notes').value.trim() || null
  };
  const fb = document.getElementById('edit-feedback');

  if (!payload.title || !payload.author) {
    fb.textContent = 'Title and author are required.';
    fb.className = 'form-feedback error';
    return;
  }
  if (payload.status !== 'completed') payload.rating = null;

  try {
    const res = await fetch(`/api/books/${current.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      fb.textContent = (d.errors && d.errors.join(' ')) || d.error || 'Could not save.';
      fb.className = 'form-feedback error';
      return;
    }
    current = await res.json();
    fb.textContent = 'Saved.';
    fb.className = 'form-feedback success';
    setTimeout(() => {
      $edit.classList.add('hidden');
      $view.classList.remove('hidden');
      renderView();
    }, 600);
  } catch (err) {
    console.error(err);
    fb.textContent = 'Network error.';
    fb.className = 'form-feedback error';
  }
}

async function onDelete() {
  if (!confirm(`Delete "${current.title}"? This cannot be undone.`)) return;
  try {
    const res = await fetch(`/api/books/${current.id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Delete failed');
    window.location.href = '/library.html';
  } catch (err) {
    console.error(err);
    alert('Could not delete the book.');
  }
}

function showError(msg) {
  $view.innerHTML = `<p class="loading">${escapeHtml(msg)} <a href="/library.html">Back to library</a></p>`;
}

function stars(n) {
  if (!n) return '';
  return '★'.repeat(n) + '☆'.repeat(5 - n);
}

function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso.replace(' ', 'T') + 'Z');
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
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
