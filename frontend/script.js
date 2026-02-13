// Change this when you deploy the backend
const API_BASE = 'http://localhost:4000/api';

async function fetchJSON(url, options) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function loadToday() {
  const todaySectionDate = document.getElementById('today-date');
  const list = document.getElementById('today-list');
  list.innerHTML = '<li class="all-items-empty">Loading…</li>';

  try {
    const data = await fetchJSON(`${API_BASE}/today`);
    todaySectionDate.textContent = `Date: ${data.date}`;
    list.innerHTML = '';
    if (!data.items.length) {
      list.innerHTML =
        '<li class="all-items-empty">No items yet. Add one above.</li>';
      return;
    }
    data.items.forEach((item) => {
      const li = document.createElement('li');
      li.className = 'checklist-item';

      const left = document.createElement('div');
      left.className = 'checklist-left';

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.className = 'checklist-checkbox';
      checkbox.checked = !!item.done;
      checkbox.addEventListener('change', () => toggleToday(item.id));

      const main = document.createElement('div');
      main.className = 'checklist-main';

      const title = document.createElement('span');
      title.className = 'checklist-title';
      title.textContent = item.title;

      if (item.done) {
        title.classList.add('item-done-title');
      }

      main.appendChild(title);

      if (item.notes) {
        const notesSpan = document.createElement('span');
        notesSpan.className = 'checklist-notes';
        notesSpan.textContent = item.notes;
        main.appendChild(notesSpan);
      }

      left.appendChild(checkbox);
      left.appendChild(main);

      const right = document.createElement('div');
      if (item.done) {
        const badge = document.createElement('span');
        badge.className = 'badge-done';
        badge.textContent = 'Done';
        right.appendChild(badge);
      }

      li.appendChild(left);
      li.appendChild(right);
      list.appendChild(li);
    });
  } catch (e) {
    list.innerHTML = `<li class="all-items-empty">Error loading today: ${e.message}</li>`;
  }
}

async function toggleToday(id) {
  try {
    await fetchJSON(`${API_BASE}/today/${id}/toggle`, { method: 'POST' });
    await loadToday();
  } catch (e) {
    alert('Error toggling: ' + e.message);
  }
}

async function loadItems() {
  const list = document.getElementById('items-list');
  list.innerHTML = '<li class="all-items-empty">Loading…</li>';
  try {
    const items = await fetchJSON(`${API_BASE}/items`);
    list.innerHTML = '';
    if (!items.length) {
      list.innerHTML = '<li class="all-items-empty">No items yet.</li>';
      return;
    }
    items.forEach((item) => {
      const li = document.createElement('li');

      const titleSpan = document.createElement('span');
      titleSpan.className = 'all-items-title';
      titleSpan.textContent = item.title;

      const deleteBtn = document.createElement('button');
      deleteBtn.textContent = 'Delete';
      deleteBtn.className = 'btn-secondary';
      deleteBtn.addEventListener('click', () => deleteItem(item.id));

      li.appendChild(titleSpan);
      li.appendChild(deleteBtn);
      list.appendChild(li);
    });
  } catch (e) {
    list.innerHTML = `<li class="all-items-empty">Error loading items: ${e.message}</li>`;
  }
}

async function createItem(title, notes) {
  return fetchJSON(`${API_BASE}/items`, {
    method: 'POST',
    body: JSON.stringify({ title, notes })
  });
}

async function deleteItem(id) {
  if (!confirm('Delete this item and its history?')) return;
  try {
    await fetchJSON(`${API_BASE}/items/${id}`, { method: 'DELETE' });
    await loadItems();
    await loadToday();
  } catch (e) {
    alert('Error deleting item: ' + e.message);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('item-form');
  const titleInput = document.getElementById('item-title');
  const notesInput = document.getElementById('item-notes');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = titleInput.value.trim();
    const notes = notesInput.value.trim();
    if (!title) return;

    try {
      await createItem(title, notes);
      titleInput.value = '';
      notesInput.value = '';
      await loadItems();
      await loadToday();
    } catch (err) {
      alert('Error creating item: ' + err.message);
    }
  });

  loadItems();
  loadToday();
});
