const express = require('express');
const db = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

router.get('/', (req, res) => {
  const reminders = db.prepare(
    'SELECT * FROM reminders WHERE user_id = ? ORDER BY remind_at'
  ).all(req.user.id);
  res.json(reminders.map(r => ({ ...r, completed: !!r.completed })));
});

router.post('/', (req, res) => {
  const { title, description, remind_at, recurring } = req.body;
  if (!title || !remind_at)
    return res.status(400).json({ error: 'Title and remind_at are required' });
  const result = db.prepare(
    'INSERT INTO reminders (user_id, title, description, remind_at, recurring) VALUES (?, ?, ?, ?, ?)'
  ).run(req.user.id, title, description || null, remind_at, recurring || null);
  res.json({ id: result.lastInsertRowid, ...req.body, completed: false, user_id: req.user.id });
});

router.put('/:id', (req, res) => {
  const { title, description, remind_at, recurring, completed } = req.body;
  db.prepare(
    'UPDATE reminders SET title=?, description=?, remind_at=?, recurring=?, completed=? WHERE id=? AND user_id=?'
  ).run(title, description || null, remind_at, recurring || null,
    completed ? 1 : 0, req.params.id, req.user.id);
  res.json({ success: true });
});

router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM reminders WHERE id=? AND user_id=?').run(req.params.id, req.user.id);
  res.json({ success: true });
});

module.exports = router;