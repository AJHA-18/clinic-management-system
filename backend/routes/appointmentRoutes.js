const express = require('express');
const router  = express.Router();
const db      = require('../config/db');

router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT a.*,
        CONCAT(p.first_name,' ',p.last_name) AS patient_name,
        CONCAT(d.first_name,' ',d.last_name) AS doctor_name,
        d.specialization
      FROM appointments a
      JOIN patients p ON a.patient_id = p.id
      JOIN doctors  d ON a.doctor_id  = d.id
      ORDER BY a.appointment_date DESC, a.appointment_time ASC
    `);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT a.*,
        CONCAT(p.first_name,' ',p.last_name) AS patient_name,
        CONCAT(d.first_name,' ',d.last_name) AS doctor_name,
        d.specialization
      FROM appointments a
      JOIN patients p ON a.patient_id = p.id
      JOIN doctors  d ON a.doctor_id  = d.id
      WHERE a.id = ?`, [req.params.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Appointment not found' });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/', async (req, res) => {
  const { patient_id, doctor_id, appointment_date, appointment_time, reason, notes } = req.body;
  if (!patient_id || !doctor_id || !appointment_date || !appointment_time)
    return res.status(400).json({ success: false, message: 'patient_id, doctor_id, date and time are required' });
  try {
    const [conflict] = await db.query(
      `SELECT id FROM appointments
       WHERE doctor_id=? AND appointment_date=? AND appointment_time=? AND status != 'cancelled'`,
      [doctor_id, appointment_date, appointment_time]
    );
    if (conflict.length)
      return res.status(409).json({ success: false, message: 'This time slot is already booked' });
    const [result] = await db.query(
      `INSERT INTO appointments (patient_id, doctor_id, appointment_date, appointment_time, reason, notes)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [patient_id, doctor_id, appointment_date, appointment_time, reason, notes]
    );
    const [newRow] = await db.query('SELECT * FROM appointments WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, data: newRow[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put('/:id', async (req, res) => {
  const { patient_id, doctor_id, appointment_date, appointment_time, reason, status, notes } = req.body;
  try {
    const [result] = await db.query(
      `UPDATE appointments
       SET patient_id=?, doctor_id=?, appointment_date=?, appointment_time=?, reason=?, status=?, notes=?
       WHERE id=?`,
      [patient_id, doctor_id, appointment_date, appointment_time, reason, status, notes, req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Appointment not found' });
    const [updated] = await db.query('SELECT * FROM appointments WHERE id = ?', [req.params.id]);
    res.json({ success: true, data: updated[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.patch('/:id/status', async (req, res) => {
  const { status } = req.body;
  const allowed = ['scheduled', 'completed', 'cancelled'];
  if (!allowed.includes(status))
    return res.status(400).json({ success: false, message: 'Invalid status value' });
  try {
    await db.query('UPDATE appointments SET status=? WHERE id=?', [status, req.params.id]);
    res.json({ success: true, message: `Appointment marked as ${status}` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const [result] = await db.query('DELETE FROM appointments WHERE id = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Appointment not found' });
    res.json({ success: true, message: 'Appointment deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;