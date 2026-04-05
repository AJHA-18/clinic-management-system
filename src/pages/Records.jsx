import { useEffect, useState } from 'react';
import { recordAPI, patientAPI } from '../services/api';

const EMPTY = { patient_id:'', appointment_id:'', diagnosis:'', prescription:'', test_results:'', record_date:'' };

export default function Records() {
  const [records,  setRecords]  = useState([]);
  const [patients, setPatients] = useState([]);
  const [form,     setForm]     = useState(EMPTY);
  const [editId,   setEditId]   = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState('');
  const [search,   setSearch]   = useState('');

  const load = () => {
    setLoading(true);
    Promise.all([recordAPI.getAll(), patientAPI.getAll()])
      .then(([r,p]) => { setRecords(r.data); setPatients(p.data); })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleSubmit = async () => {
    setError('');
    try {
      if (editId) await recordAPI.update(editId, form);
      else        await recordAPI.create(form);
      setForm(EMPTY); setEditId(null); setShowForm(false); load();
    } catch(e) { setError(e.message); }
  };

  const handleEdit = (r) => {
    setForm({ ...r, record_date: r.record_date?.split('T')[0] ?? '' });
    setEditId(r.id); setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this record?')) return;
    try { await recordAPI.remove(id); load(); }
    catch(e) { setError(e.message); }
  };

  const filtered = records.filter(r =>
    r.patient_name?.toLowerCase().includes(search.toLowerCase()) ||
    r.diagnosis?.toLowerCase().includes(search.toLowerCase())
  );

  const inp = {
    width:'100%', padding:'9px 12px', fontSize:'13px',
    border:'1.5px solid #e2e8f0', borderRadius:'10px',
    outline:'none', fontFamily:"'Plus Jakarta Sans',sans-serif",
    background:'#f8fafc', color:'#0f172a', transition:'border 0.2s',
  };

  const ta = { ...inp, resize:'none', height:'72px' };

  return (
    <div style={{ padding:'28px', maxWidth:'1200px' }}>

      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'24px' }}>
        <div>
          <h1 style={{ margin:0, fontSize:'22px', fontWeight:'700', color:'#0f172a' }}>Medical Records</h1>
          <p style={{ margin:'4px 0 0', fontSize:'13px', color:'#64748b' }}>{records.length} records on file</p>
        </div>
        <button className="btn-primary" onClick={() => { setForm(EMPTY); setEditId(null); setShowForm(true); }} style={{
          background:'linear-gradient(135deg,#0d9488,#0891b2)',
          color:'white', border:'none', padding:'10px 20px',
          borderRadius:'10px', fontSize:'13px', fontWeight:'600',
          cursor:'pointer', boxShadow:'0 4px 12px rgba(13,148,136,0.3)'
        }}>+ Add Record</button>
      </div>

      {error && (
        <div style={{ marginBottom:'16px', padding:'12px 16px', background:'#fef2f2', border:'1px solid #fecaca', borderRadius:'10px', color:'#b91c1c', fontSize:'13px' }}>
          ⚠️ {error}
        </div>
      )}

      {/* Search */}
      <div style={{ position:'relative', marginBottom:'20px' }}>
        <span style={{ position:'absolute', left:'14px', top:'50%', transform:'translateY(-50%)', fontSize:'16px' }}>🔍</span>
        <input placeholder="Search by patient name or diagnosis…" value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ ...inp, paddingLeft:'40px', background:'white', width:'380px' }}
          onFocus={e => e.target.style.borderColor='#0d9488'}
          onBlur={e  => e.target.style.borderColor='#e2e8f0'}
        />
      </div>

      {/* Form */}
      {showForm && (
        <div style={{
          background:'white', border:'1px solid #e2e8f0', borderRadius:'16px',
          padding:'24px', marginBottom:'24px',
          boxShadow:'0 4px 24px rgba(0,0,0,0.08)',
          animation:'fadeSlideIn 0.3s ease'
        }}>
          <h2 style={{ margin:'0 0 20px', fontSize:'15px', fontWeight:'700', color:'#0f172a' }}>
            {editId ? '✏️ Edit Record' : '📋 New Medical Record'}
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
              <label style={{ fontSize:'12px', fontWeight:'600', color:'#475569', display:'block', marginBottom:'6px' }}>Record Date</label>
              <input type="date" value={form.record_date}
                onChange={e => setForm({...form,record_date:e.target.value})} style={inp}
                onFocus={e => e.target.style.borderColor='#0d9488'}
                onBlur={e  => e.target.style.borderColor='#e2e8f0'}/>
            </div>
            <div className="col-span-2" style={{ gridColumn:'1/-1' }}>
              <label style={{ fontSize:'12px', fontWeight:'600', color:'#475569', display:'block', marginBottom:'6px' }}>Diagnosis</label>
              <textarea value={form.diagnosis} onChange={e => setForm({...form,diagnosis:e.target.value})} style={ta}
                onFocus={e => e.target.style.borderColor='#0d9488'}
                onBlur={e  => e.target.style.borderColor='#e2e8f0'}/>
            </div>
            <div style={{ gridColumn:'1/-1' }}>
              <label style={{ fontSize:'12px', fontWeight:'600', color:'#475569', display:'block', marginBottom:'6px' }}>Prescription</label>
              <textarea value={form.prescription} onChange={e => setForm({...form,prescription:e.target.value})} style={ta}
                onFocus={e => e.target.style.borderColor='#0d9488'}
                onBlur={e  => e.target.style.borderColor='#e2e8f0'}/>
            </div>
            <div style={{ gridColumn:'1/-1' }}>
              <label style={{ fontSize:'12px', fontWeight:'600', color:'#475569', display:'block', marginBottom:'6px' }}>Test Results</label>
              <textarea value={form.test_results} onChange={e => setForm({...form,test_results:e.target.value})} style={ta}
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
            }}>{editId ? 'Update Record' : 'Save Record'}</button>
          </div>
        </div>
      )}

      {/* Records List */}
      <div style={{ display:'flex', flexDirection:'column', gap:'14px' }}>
        {loading ? (
          [1,2,3].map(i => (
            <div key={i} style={{ background:'white', borderRadius:'16px', padding:'20px', border:'1px solid #f1f5f9' }}>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'14px' }}>
                <div className="skeleton" style={{ height:'16px', width:'160px' }}/>
                <div className="skeleton" style={{ height:'14px', width:'80px' }}/>
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'12px' }}>
                {[1,2,3].map(j => <div key={j} className="skeleton" style={{ height:'60px', borderRadius:'10px' }}/>)}
              </div>
            </div>
          ))
        ) : filtered.length === 0 ? (
          <div style={{ textAlign:'center', padding:'60px', background:'white', borderRadius:'16px', border:'1px solid #f1f5f9', color:'#94a3b8' }}>
            <p style={{ fontSize:'32px', margin:'0 0 8px' }}>📋</p>
            <p style={{ fontSize:'14px', fontWeight:'600' }}>No records found</p>
          </div>
        ) : filtered.map((r, i) => (
          <div key={r.id} className="card-hover" style={{
            background:'white', borderRadius:'16px',
            border:'1px solid #f1f5f9', padding:'20px',
            boxShadow:'0 2px 8px rgba(0,0,0,0.06)',
          }}>
            {/* Record Header */}
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'14px' }}>
              <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
                <div style={{
                  width:'38px', height:'38px', borderRadius:'50%', flexShrink:0,
                  background:`hsl(${(i*67+160)%360},55%,88%)`,
                  display:'flex', alignItems:'center', justifyContent:'center',
                  fontSize:'12px', fontWeight:'700',
                  color:`hsl(${(i*67+160)%360},55%,30%)`
                }}>
                  {r.patient_name?.split(' ').map(n=>n[0]).join('').slice(0,2)}
                </div>
                <div>
                  <p style={{ margin:0, fontSize:'14px', fontWeight:'700', color:'#0f172a' }}>{r.patient_name}</p>
                  <p style={{ margin:0, fontSize:'11px', color:'#94a3b8' }}>
                    📅 {r.record_date?.split('T')[0]}
                  </p>
                </div>
              </div>
              <div style={{ display:'flex', gap:'8px' }}>
                <button onClick={() => handleEdit(r)} style={{
                  padding:'6px 14px', fontSize:'12px', fontWeight:'600',
                  border:'1.5px solid #e2e8f0', borderRadius:'8px',
                  background:'white', color:'#0d9488', cursor:'pointer', transition:'all 0.15s'
                }}
                  onMouseEnter={e => { e.target.style.background='#f0fdfa'; e.target.style.borderColor='#0d9488'; }}
                  onMouseLeave={e => { e.target.style.background='white';   e.target.style.borderColor='#e2e8f0'; }}
                >✏️ Edit</button>
                <button onClick={() => handleDelete(r.id)} style={{
                  padding:'6px 14px', fontSize:'12px', fontWeight:'600',
                  border:'1.5px solid #fee2e2', borderRadius:'8px',
                  background:'white', color:'#ef4444', cursor:'pointer', transition:'all 0.15s'
                }}
                  onMouseEnter={e => { e.target.style.background='#fef2f2'; }}
                  onMouseLeave={e => { e.target.style.background='white';   }}
                >🗑️ Delete</button>
              </div>
            </div>

            {/* Record Body */}
            <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'12px' }}>
              {[
                { label:'🔬 Diagnosis',   val:r.diagnosis,    bg:'#fef9f0', border:'#fde68a', color:'#92400e' },
                { label:'💊 Prescription', val:r.prescription, bg:'#f0fdf4', border:'#bbf7d0', color:'#14532d' },
                { label:'🧪 Test Results', val:r.test_results, bg:'#eff6ff', border:'#bfdbfe', color:'#1e3a5f' },
              ].map(({ label, val, bg, border, color }) => (
                <div key={label} style={{
                  background:bg, border:`1px solid ${border}`,
                  borderRadius:'12px', padding:'12px'
                }}>
                  <p style={{ margin:'0 0 6px', fontSize:'11px', fontWeight:'700', color, textTransform:'uppercase', letterSpacing:'0.5px' }}>{label}</p>
                  <p style={{ margin:0, fontSize:'12px', color:'#374151', lineHeight:'1.5' }}>{val || '—'}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}