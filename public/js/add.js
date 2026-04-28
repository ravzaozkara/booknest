// add.js — client-side validation + POST to /api/books.
// The Rating dropdown is locked unless Status = Completed (a small UX touch
// the report calls out as a "challenge solved").

const $form = document.getElementById('add-form');
const $status = document.getElementById('status');
const $rating = document.getElementById('rating');
const $feedback = document.getElementById('form-feedback');
let submitting = false;

document.addEventListener('DOMContentLoaded', () => {
  syncRatingState();
  $status.addEventListener('change', syncRatingState);
  $form.addEventListener('submit', onSubmit);
});

function syncRatingState() {
  if ($status.value === 'completed') {
    $rating.disabled = false;
  } else {
    $rating.disabled = true;
    $rating.value = '';
  }
}

async function onSubmit(e) {
  e.preventDefault();
  if (submitting) return; // guard against double-click

  clearErrors();
  const payload = collect();
  const errors = validate(payload);

  if (Object.keys(errors).length) {
    showErrors(errors);
    return;
  }

  submitting = true;
  setFeedback('Saving…', '');

  try {
    const res = await fetch('/api/books', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      const msg = (data.errors && data.errors.join(' ')) || data.error || 'Could not save the book.';
      setFeedback(msg, 'error');
      submitting = false;
      return;
    }

    setFeedback('Book added! Redirecting to your library…', 'success');
    setTimeout(() => (window.location.href = '/library.html'), 800);
  } catch (err) {
    console.error(err);
    setFeedback('Network error. Please try again.', 'error');
    submitting = false;
  }
}

function collect() {
  return {
    title: document.getElementById('title').value.trim(),
    author: document.getElementById('author').value.trim(),
    genre: document.getElementById('genre').value.trim() || null,
    status: $status.value,
    rating: $rating.value ? Number($rating.value) : null,
    cover_url: document.getElementById('cover_url').value.trim() || null,
    notes: document.getElementById('notes').value.trim() || null
  };
}

function validate(p) {
  const errs = {};
  if (!p.title) errs.title = 'Please enter a title.';
  if (!p.author) errs.author = 'Please enter an author.';
  if (p.cover_url) {
    try {
      new URL(p.cover_url);
    } catch {
      errs.cover_url = 'Cover URL is not a valid URL.';
    }
  }
  return errs;
}

function clearErrors() {
  document.querySelectorAll('.field-error').forEach((el) => (el.textContent = ''));
  document.querySelectorAll('.invalid').forEach((el) => el.classList.remove('invalid'));
  setFeedback('', '');
}

function showErrors(errs) {
  Object.entries(errs).forEach(([field, msg]) => {
    const input = document.getElementById(field);
    if (input) input.classList.add('invalid');
    const slot = document.querySelector(`[data-error-for="${field}"]`);
    if (slot) slot.textContent = msg;
  });
  setFeedback('Please fix the highlighted fields.', 'error');
}

function setFeedback(text, kind) {
  $feedback.textContent = text;
  $feedback.className = 'form-feedback' + (kind ? ' ' + kind : '');
}
