const express = require('express');
const db = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

router.get('/', (req, res) => {
  const tasks = db.prepare(
    'SELECT * FROM tasks WHERE user_id = ? ORDER BY due_date, created_at'
  ).all(req.user.id);
  res.json(tasks.map(t => ({ ...t, completed: !!t.completed })));
});

router.post('/', (req, res) => {
  const { title, description, due_date, priority } = req.body;
  if (!title) return res.status(400).json({ error: 'Title is required' });
  const result = db.prepare(
    'INSERT INTO tasks (user_id, title, description, due_date, priority) VALUES (?, ?, ?, ?, ?)'
  ).run(req.user.id, title, description || null, due_date || null, priority || 'medium');
  res.json({ id: result.lastInsertRowid, ...req.body, completed: false, user_id: req.user.id });
});

router.put('/:id', (req, res) => {
  const { title, description, due_date, priority, completed } = req.body;
  db.prepare(
    'UPDATE tasks SET title=?, description=?, due_date=?, priority=?, completed=? WHERE id=? AND user_id=?'
  ).run(title, description || null, due_date || null, priority || 'medium',
    completed ? 1 : 0, req.params.id, req.user.id);
  res.json({ success: true });
});

router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM tasks WHERE id=? AND user_id=?').run(req.params.id, req.user.id);
  res.json({ success: true });
});

module.exports = router;