const express = require('express');
const router  = express.Router();
const db      = require('../config/db');

router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT mr.*,
        CONCAT(p.first_name,' ',p.last_name) AS patient_name
      FROM medical_records mr
      JOIN patients p ON mr.patient_id = p.id
      ORDER BY mr.record_date DESC
    `);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/patient/:patientId', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT mr.*, CONCAT(p.first_name,' ',p.last_name) AS patient_name
       FROM medical_records mr
       JOIN patients p ON mr.patient_id = p.id
       WHERE mr.patient_id = ?
       ORDER BY mr.record_date DESC`,
      [req.params.patientId]
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/', async (req, res) => {
  const { patient_id, appointment_id, diagnosis, prescription, test_results, record_date } = req.body;
  if (!patient_id || !record_date)
    return res.status(400).json({ success: false, message: 'patient_id and record_date are required' });
  try {
    const [result] = await db.query(
      `INSERT INTO medical_records (patient_id, appointment_id, diagnosis, prescription, test_results, record_date)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [patient_id, appointment_id, diagnosis, prescription, test_results, record_date]
    );
    const [newRow] = await db.query('SELECT * FROM medical_records WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, data: newRow[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put('/:id', async (req, res) => {
  const { diagnosis, prescription, test_results, record_date } = req.body;
  try {
    const [result] = await db.query(
      `UPDATE medical_records SET diagnosis=?, prescription=?, test_results=?, record_date=? WHERE id=?`,
      [diagnosis, prescription, test_results, record_date, req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Record not found' });
    const [updated] = await db.query('SELECT * FROM medical_records WHERE id = ?', [req.params.id]);
    res.json({ success: true, data: updated[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const [result] = await db.query('DELETE FROM medical_records WHERE id = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Record not found' });
    res.json({ success: true, message: 'Record deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;