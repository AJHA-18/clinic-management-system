const express = require('express');
const router  = express.Router();
const db      = require('../config/db');

router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM patients ORDER BY created_at DESC');
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM patients WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Patient not found' });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/', async (req, res) => {
  const { first_name, last_name, email, phone, dob, gender, blood_group, address } = req.body;
  if (!first_name || !last_name)
    return res.status(400).json({ success: false, message: 'first_name and last_name are required' });
  try {
    const [result] = await db.query(
      `INSERT INTO patients (first_name, last_name, email, phone, dob, gender, blood_group, address)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [first_name, last_name, email, phone, dob, gender, blood_group, address]
    );
    const [newRow] = await db.query('SELECT * FROM patients WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, data: newRow[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put('/:id', async (req, res) => {
  const { first_name, last_name, email, phone, dob, gender, blood_group, address } = req.body;
  try {
    const [result] = await db.query(
      `UPDATE patients SET first_name=?, last_name=?, email=?, phone=?, dob=?, gender=?, blood_group=?, address=? WHERE id=?`,
      [first_name, last_name, email, phone, dob, gender, blood_group, address, req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Patient not found' });
    const [updated] = await db.query('SELECT * FROM patients WHERE id = ?', [req.params.id]);
    res.json({ success: true, data: updated[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const [result] = await db.query('DELETE FROM patients WHERE id = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Patient not found' });
    res.json({ success: true, message: 'Patient deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;