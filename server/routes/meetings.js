const express = require('express');
const db = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();
router.use(auth);

router.get('/', (req, res) => {
  const meetings = db.prepare(
    'SELECT * FROM meetings WHERE user_id = ? ORDER BY date, time'
  ).all(req.user.id);
  res.json(meetings.map(m => ({ ...m, attendees: m.attendees ? JSON.parse(m.attendees) : [] })));
});

router.post('/', (req, res) => {
  const { title, description, date, time, duration, attendees, location } = req.body;
  if (!title || !date || !time)
    return res.status(400).json({ error: 'Title, date, and time are required' });
  const result = db.prepare(
    'INSERT INTO meetings (user_id, title, description, date, time, duration, attendees, location) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(req.user.id, title, description || null, date, time, duration || 60,
    attendees ? JSON.stringify(attendees) : null, location || null);
  res.json({ id: result.lastInsertRowid, ...req.body, attendees: attendees || [], user_id: req.user.id });
});

router.put('/:id', (req, res) => {
  const { title, description, date, time, duration, attendees, location } = req.body;
  db.prepare(
    'UPDATE meetings SET title=?, description=?, date=?, time=?, duration=?, attendees=?, location=? WHERE id=? AND user_id=?'
  ).run(title, description || null, date, time, duration || 60,
    attendees ? JSON.stringify(attendees) : null, location || null, req.params.id, req.user.id);
  res.json({ success: true });
});

router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM meetings WHERE id=? AND user_id=?').run(req.params.id, req.user.id);
  res.json({ success: true });
});

module.exports = router;