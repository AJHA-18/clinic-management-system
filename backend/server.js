require('dotenv').config();
const express    = require('express');
const cors       = require('cors');

const patientRoutes     = require('./routes/patientRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const doctorRoutes      = require('./routes/doctorRoutes');
const recordRoutes      = require('./routes/recordRoutes');

const app  = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/patients',     patientRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/doctors',      doctorRoutes);
app.use('/api/records',      recordRoutes);

app.get('/api/health', (_req, res) =>
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
);

app.get('/api/stats', async (_req, res) => {
  const db = require('./config/db');
  try {
    const [[{ patients }]]     = await db.query('SELECT COUNT(*) AS patients FROM patients');
    const [[{ appointments }]] = await db.query("SELECT COUNT(*) AS appointments FROM appointments WHERE status='scheduled'");
    const [[{ doctors }]]      = await db.query('SELECT COUNT(*) AS doctors FROM doctors');
    const [[{ records }]]      = await db.query('SELECT COUNT(*) AS records FROM medical_records');
    res.json({ success: true, data: { patients, appointments, doctors, records } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.use((_req, res) => res.status(404).json({ success: false, message: 'Route not found' }));

app.use((err, _req, res, _next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Internal server error' });
});

app.listen(PORT, () =>
  console.log(`🚀 Clinic API running at http://localhost:${PORT}`)
);