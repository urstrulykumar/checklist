const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Helper: today as YYYY-MM-DD
function today() {
  return new Date().toISOString().slice(0, 10);
}

// Create checklist item
app.post('/api/items', (req, res) => {
  const { title, notes } = req.body;
  if (!title) return res.status(400).json({ error: 'Title required' });

  const sql = 'INSERT INTO checklist_items (title, notes) VALUES (?, ?)';
  db.run(sql, [title, notes || null], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({ id: this.lastID, title, notes: notes || null });
  });
});

// List all items
app.get('/api/items', (req, res) => {
  db.all('SELECT * FROM checklist_items ORDER BY created_at DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Get today's checklist with done status
app.get('/api/today', (req, res) => {
  const d = today();
  const sql = `
    SELECT i.id, i.title, i.notes,
           COALESCE(e.done, 0) AS done
    FROM checklist_items i
    LEFT JOIN checklist_entries e
      ON e.item_id = i.id AND e.date = ?
    ORDER BY i.created_at DESC
  `;
  db.all(sql, [d], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ date: d, items: rows });
  });
});

// Toggle item done for today
app.post('/api/today/:id/toggle', (req, res) => {
  const itemId = parseInt(req.params.id, 10);
  const d = today();

  const selectSql = 'SELECT id, done FROM checklist_entries WHERE item_id = ? AND date = ?';
  db.get(selectSql, [itemId, d], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });

    if (!row) {
      const insertSql =
        'INSERT INTO checklist_entries (item_id, date, done) VALUES (?, ?, 1)';
      db.run(insertSql, [itemId, d], function (err2) {
        if (err2) return res.status(500).json({ error: err2.message });
        return res.json({ item_id: itemId, date: d, done: 1 });
      });
    } else {
      const newDone = row.done ? 0 : 1;
      const updateSql = 'UPDATE checklist_entries SET done = ? WHERE id = ?';
      db.run(updateSql, [newDone, row.id], function (err2) {
        if (err2) return res.status(500).json({ error: err2.message });
        return res.json({ item_id: itemId, date: d, done: newDone });
      });
    }
  });
});

// Simple last 7 days history for an item
app.get('/api/items/:id/history', (req, res) => {
  const itemId = parseInt(req.params.id, 10);
  const sql = `
    SELECT date, done
    FROM checklist_entries
    WHERE item_id = ?
    ORDER BY date DESC
    LIMIT 7
  `;
  db.all(sql, [itemId], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.listen(PORT, () => {
  console.log(`API server running on http://localhost:${PORT}`);
});

// Delete checklist item and its entries
app.delete('/api/items/:id', (req, res) => {
  const itemId = parseInt(req.params.id, 10);
  if (!itemId) return res.status(400).json({ error: 'Invalid id' });

  db.serialize(() => {
    db.run('DELETE FROM checklist_entries WHERE item_id = ?', [itemId], function (err) {
      if (err) return res.status(500).json({ error: err.message });

      db.run('DELETE FROM checklist_items WHERE id = ?', [itemId], function (err2) {
        if (err2) return res.status(500).json({ error: err2.message });
        return res.json({ success: true });
      });
    });
  });
});

