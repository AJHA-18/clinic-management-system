import { useEffect, useState } from 'react';
import { appointmentAPI, patientAPI, doctorAPI } from '../services/api';

const EMPTY = { patient_id:'', doctor_id:'', appointment_date:'', appointment_time:'', reason:'', notes:'' };

const STATUS_STYLE = {
  scheduled: { background:'#eff6ff', color:'#1d4ed8', border:'#bfdbfe' },
  completed:  { background:'#f0fdf4', color:'#15803d', border:'#bbf7d0' },
  cancelled:  { background:'#fef2f2', color:'#b91c1c', border:'#fecaca' },
};

export default function Appointments() {
  const [appts,    setAppts]    = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors,  setDoctors]  = useState([]);
  const [form,     setForm]     = useState(EMPTY);
  const [editId,   setEditId]   = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState('');
  const [filter,   setFilter]   = useState('all');

  const load = () => {
    setLoading(true);
    Promise.all([appointmentAPI.getAll(), patientAPI.getAll(), doctorAPI.getAll()])
      .then(([a,p,d]) => { setAppts(a.data); setPatients(p.data); setDoctors(d.data); })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleSubmit = async () => {
    setError('');
    try {
      if (editId) await appointmentAPI.update(editId, { ...form, status:'scheduled' });
      else        await appointmentAPI.create(form);
      setForm(EMPTY); setEditId(null); setShowForm(false); load();
    } catch(e) { setError(e.message); }
  };

  const handleStatusChange = async (id, status) => {
    try { await appointmentAPI.updateStatus(id, status); load(); }
    catch(e) { setError(e.message); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this appointment?')) return;
    try { await appointmentAPI.remove(id); load(); }
    catch(e) { setError(e.message); }
  };

  const displayed = filter === 'all' ? appts : appts.filter(a => a.status === filter);

  const COUNTS = {
    all:       appts.length,
    scheduled: appts.filter(a=>a.status==='scheduled').length,
    completed: appts.filter(a=>a.status==='completed').length,
    cancelled: appts.filter(a=>a.status==='cancelled').length,
  };

  const inp = {
    width:'100%', padding:'9px 12px', fontSize:'13px',
    border:'1.5px solid #e2e8f0', borderRadius:'10px',
    outline:'none', fontFamily:"'Plus Jakarta Sans',sans-serif",
    background:'#f8fafc', color:'#0f172a', transition:'border 0.2s',
  };

  return (
    <div style={{ padding:'28px', maxWidth:'1200px' }}>

      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'24px' }}>
        <div>
          <h1 style={{ margin:0, fontSize:'22px', fontWeight:'700', color:'#0f172a' }}>Appointments</h1>
          <p style={{ margin:'4px 0 0', fontSize:'13px', color:'#64748b' }}>{appts.length} total appointments</p>
        </div>
        <button className="btn-primary" onClick={() => { setForm(EMPTY); setEditId(null); setShowForm(true); }} style={{
          background:'linear-gradient(135deg,#0d9488,#0891b2)',
          color:'white', border:'none', padding:'10px 20px',
          borderRadius:'10px', fontSize:'13px', fontWeight:'600',
          cursor:'pointer', boxShadow:'0 4px 12px rgba(13,148,136,0.3)'
        }}>+ Book Appointment</button>
      </div>

      {error && (
        <div style={{ marginBottom:'16px', padding:'12px 16px', background:'#fef2f2', border:'1px solid #fecaca', borderRadius:'10px', color:'#b91c1c', fontSize:'13px' }}>
          ⚠️ {error}
        </div>
      )}

      {/* Filter Tabs */}
      <div style={{ display:'flex', gap:'8px', marginBottom:'20px' }}>
        {['all','scheduled','completed','cancelled'].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            padding:'7px 16px', borderRadius:'10px', fontSize:'12px',
            fontWeight:'600', cursor:'pointer', transition:'all 0.2s',
            textTransform:'capitalize',
            background: filter===f ? 'linear-gradient(135deg,#0d9488,#0891b2)' : 'white',
            color:       filter===f ? 'white' : '#64748b',
            border:      filter===f ? 'none'  : '1.5px solid #e2e8f0',
            boxShadow:   filter===f ? '0 4px 12px rgba(13,148,136,0.25)' : 'none',
          }}>
            {f} <span style={{ opacity:0.8, marginLeft:'4px',
              background: filter===f ? 'rgba(255,255,255,0.25)' : '#f1f5f9',
              color:       filter===f ? 'white' : '#64748b',
              padding:'1px 7px', borderRadius:'999px', fontSize:'11px'
            }}>{COUNTS[f]}</span>
          </button>
        ))}
      </div>

      {/* Form */}
      {showForm && (
        <div style={{
          background:'white', border:'1px solid #e2e8f0', borderRadius:'16px',
          padding:'24px', marginBottom:'20px',
          boxShadow:'0 4px 24px rgba(0,0,0,0.08)',
          animation:'fadeSlideIn 0.3s ease'
        }}>
          <h2 style={{ margin:'0 0 20px', fontSize:'15px', fontWeight:'700', color:'#0f172a' }}>
            {editId ? '✏️ Edit Appointment' : '📅 Book Appointment'}
          </h2>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'14px' }}>
            <div>
              <label style={{ fontSize:'12px', fontWeight:'600', color:'#475569', display:'block', marginBottom:'6px' }}>Patient</label>
              <select value={form.patient_id} onChange={e => setForm({...form,patient_id:e.target.value})} style={inp}
                onFocus={e => e.target.style.borderColor='#0d9488'}
                onBlur={e  => e.target.style.borderColor='#e2e8f0'}>
                <option value="">Select patient</option>
                {patients.map(p => <option key={p.id} value={p.id}>{p.first_name} {p.last_name}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize:'12px', fontWeight:'600', color:'#475569', display:'block', marginBottom:'6px' }}>Doctor</label>
              <select value={form.doctor_id} onChange={e => setForm({...form,doctor_id:e.target.value})} style={inp}
                onFocus={e => e.target.style.borderColor='#0d9488'}
                onBlur={e  => e.target.style.borderColor='#e2e8f0'}>
                <option value="">Select doctor</option>
                {doctors.map(d => <option key={d.id} value={d.id}>Dr. {d.first_name} {d.last_name} — {d.specialization}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize:'12px', fontWeight:'600', color:'#475569', display:'block', marginBottom:'6px' }}>Date</label>
              <input type="date" value={form.appointment_date}
                onChange={e => setForm({...form,appointment_date:e.target.value})} style={inp}
                onFocus={e => e.target.style.borderColor='#0d9488'}
                onBlur={e  => e.target.style.borderColor='#e2e8f0'}/>
            </div>
            <div>
              <label style={{ fontSize:'12px', fontWeight:'600', color:'#475569', display:'block', marginBottom:'6px' }}>Time</label>
              <input type="time" value={form.appointment_time}
                onChange={e => setForm({...form,appointment_time:e.target.value})} style={inp}
                onFocus={e => e.target.style.borderColor='#0d9488'}
                onBlur={e  => e.target.style.borderColor='#e2e8f0'}/>
            </div>
            <div>
              <label style={{ fontSize:'12px', fontWeight:'600', color:'#475569', display:'block', marginBottom:'6px' }}>Reason</label>
              <input value={form.reason} onChange={e => setForm({...form,reason:e.target.value})} style={inp}
                onFocus={e => e.target.style.borderColor='#0d9488'}
                onBlur={e  => e.target.style.borderColor='#e2e8f0'}/>
            </div>
            <div>
              <label style={{ fontSize:'12px', fontWeight:'600', color:'#475569', display:'block', marginBottom:'6px' }}>Notes</label>
              <input value={form.notes} onChange={e => setForm({...form,notes:e.target.value})} style={inp}
                onFocus={e => e.target.style.borderColor='#0d9488'}
                onBlur={e  => e.target.style.borderColor='#e2e8f0'}/>
            </div>
          </div>
          <div style={{ display:'flex', gap:'10px', justifyContent:'flex-end', marginTop:'20px' }}>
            <button onClick={() => setShowForm(false)} style={{
              padding:'9px 20px', fontSize:'13px', fontWeight:'600',
              border:'1.5px solid #e2e8f0', borderRadius:'10px',
              background:'white', color:'#475569', cursor:'pointer'
            }}>Cancel</button>
            <button className="btn-primary" onClick={handleSubmit} style={{
              padding:'9px 24px', fontSize:'13px', fontWeight:'600',
              border:'none', borderRadius:'10px', cursor:'pointer',
              background:'linear-gradient(135deg,#0d9488,#0891b2)',
              color:'white', boxShadow:'0 4px 12px rgba(13,148,136,0.3)'
            }}>{editId ? 'Update' : 'Book'}</button>
          </div>
        </div>
      )}

      {/* Table */}
      <div style={{ background:'white', borderRadius:'16px', border:'1px solid #f1f5f9', overflow:'hidden', boxShadow:'0 2px 8px rgba(0,0,0,0.06)' }}>
        <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'13px' }}>
          <thead>
            <tr style={{ background:'#f8fafc' }}>
              {['Patient','Doctor','Date','Time','Reason','Status','Actions'].map(h => (
                <th key={h} style={{ textAlign:'left', padding:'12px 20px', fontSize:'11px', fontWeight:'600', color:'#94a3b8', textTransform:'uppercase', letterSpacing:'0.5px' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              [1,2,3].map(i => (
                <tr key={i}>{[1,2,3,4,5,6,7].map(j => (
                  <td key={j} style={{ padding:'14px 20px' }}>
                    <div className="skeleton" style={{ height:'14px', width:'80px' }}/>
                  </td>
                ))}</tr>
              ))
            ) : displayed.map((a, i) => (
              <tr key={a.id} style={{ borderTop:'1px solid #f8fafc', transition:'background 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.background='#f8fafc'}
                onMouseLeave={e => e.currentTarget.style.background='transparent'}>
                <td style={{ padding:'14px 20px' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
                    <div style={{
                      width:'32px', height:'32px', borderRadius:'50%', flexShrink:0,
                      background:`hsl(${(i*53+200)%360},55%,88%)`,
                      display:'flex', alignItems:'center', justifyContent:'center',
                      fontSize:'11px', fontWeight:'700',
                      color:`hsl(${(i*53+200)%360},55%,30%)`
                    }}>{a.patient_name?.split(' ').map(n=>n[0]).join('').slice(0,2)}</div>
                    <span style={{ fontWeight:'600', color:'#0f172a' }}>{a.patient_name}</span>
                  </div>
                </td>
                <td style={{ padding:'14px 20px', color:'#475569', whiteSpace:'nowrap' }}>Dr. {a.doctor_name}</td>
                <td style={{ padding:'14px 20px', color:'#475569', whiteSpace:'nowrap' }}>{a.appointment_date?.split('T')[0]}</td>
                <td style={{ padding:'14px 20px', color:'#475569', whiteSpace:'nowrap' }}>{a.appointment_time?.slice(0,5)}</td>
                <td style={{ padding:'14px 20px', color:'#475569', maxWidth:'140px', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{a.reason || '—'}</td>
                <td style={{ padding:'14px 20px' }}>
                  <select value={a.status} onChange={e => handleStatusChange(a.id, e.target.value)} style={{
                    fontSize:'11px', fontWeight:'600', padding:'4px 10px',
                    borderRadius:'999px', cursor:'pointer', outline:'none',
                    border:`1.5px solid ${STATUS_STYLE[a.status].border}`,
                    background: STATUS_STYLE[a.status].background,
                    color:      STATUS_STYLE[a.status].color,
                  }}>
                    <option value="scheduled">Scheduled</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </td>
                <td style={{ padding:'14px 20px' }}>
                  <button onClick={() => handleDelete(a.id)} style={{
                    padding:'5px 12px', fontSize:'12px', fontWeight:'600',
                    border:'1.5px solid #fee2e2', borderRadius:'8px',
                    background:'white', color:'#ef4444', cursor:'pointer', transition:'all 0.15s'
                  }}
                    onMouseEnter={e => e.target.style.background='#fef2f2'}
                    onMouseLeave={e => e.target.style.background='white'}
                  >Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}