const express = require('express');
const router  = express.Router();
const db      = require('../config/db');

router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM doctors ORDER BY first_name ASC');
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM doctors WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Doctor not found' });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/', async (req, res) => {
  const { first_name, last_name, specialization, email, phone, available_days } = req.body;
  if (!first_name || !last_name)
    return res.status(400).json({ success: false, message: 'first_name and last_name are required' });
  try {
    const [result] = await db.query(
      `INSERT INTO doctors (first_name, last_name, specialization, email, phone, available_days)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [first_name, last_name, specialization, email, phone, available_days]
    );
    const [newRow] = await db.query('SELECT * FROM doctors WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, data: newRow[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put('/:id', async (req, res) => {
  const { first_name, last_name, specialization, email, phone, available_days } = req.body;
  try {
    const [result] = await db.query(
      `UPDATE doctors SET first_name=?, last_name=?, specialization=?, email=?, phone=?, available_days=? WHERE id=?`,
      [first_name, last_name, specialization, email, phone, available_days, req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Doctor not found' });
    const [updated] = await db.query('SELECT * FROM doctors WHERE id = ?', [req.params.id]);
    res.json({ success: true, data: updated[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const [result] = await db.query('DELETE FROM doctors WHERE id = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Doctor not found' });
    res.json({ success: true, message: 'Doctor deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;