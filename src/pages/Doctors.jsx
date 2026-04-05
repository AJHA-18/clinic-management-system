import { useEffect, useState } from 'react';
import { doctorAPI } from '../services/api';

const EMPTY = { first_name:'', last_name:'', specialization:'', email:'', phone:'', available_days:'' };

const SPEC_COLOR = [
  'linear-gradient(135deg,#0d9488,#0891b2)',
  'linear-gradient(135deg,#7c3aed,#a855f7)',
  'linear-gradient(135deg,#d97706,#f59e0b)',
  'linear-gradient(135deg,#dc2626,#f87171)',
  'linear-gradient(135deg,#0891b2,#06b6d4)',
];

export default function Doctors() {
  const [doctors,  setDoctors]  = useState([]);
  const [form,     setForm]     = useState(EMPTY);
  const [editId,   setEditId]   = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState('');

  const load = () => {
    setLoading(true);
    doctorAPI.getAll()
      .then(r => setDoctors(r.data))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleSubmit = async () => {
    setError('');
    try {
      if (editId) await doctorAPI.update(editId, form);
      else        await doctorAPI.create(form);
      setForm(EMPTY); setEditId(null); setShowForm(false); load();
    } catch(e) { setError(e.message); }
  };

  const handleEdit   = (d) => { setForm(d); setEditId(d.id); setShowForm(true); };
  const handleDelete = async (id) => {
    if (!window.confirm('Delete this doctor?')) return;
    try { await doctorAPI.remove(id); load(); }
    catch(e) { setError(e.message); }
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
          <h1 style={{ margin:0, fontSize:'22px', fontWeight:'700', color:'#0f172a' }}>Doctors</h1>
          <p style={{ margin:'4px 0 0', fontSize:'13px', color:'#64748b' }}>{doctors.length} doctors on staff</p>
        </div>
        <button className="btn-primary" onClick={() => { setForm(EMPTY); setEditId(null); setShowForm(true); }} style={{
          background:'linear-gradient(135deg,#0d9488,#0891b2)',
          color:'white', border:'none', padding:'10px 20px',
          borderRadius:'10px', fontSize:'13px', fontWeight:'600',
          cursor:'pointer', boxShadow:'0 4px 12px rgba(13,148,136,0.3)'
        }}>+ Add Doctor</button>
      </div>

      {error && (
        <div style={{ marginBottom:'16px', padding:'12px 16px', background:'#fef2f2', border:'1px solid #fecaca', borderRadius:'10px', color:'#b91c1c', fontSize:'13px' }}>
          ⚠️ {error}
        </div>
      )}

      {/* Form */}
      {showForm && (
        <div style={{
          background:'white', border:'1px solid #e2e8f0', borderRadius:'16px',
          padding:'24px', marginBottom:'24px',
          boxShadow:'0 4px 24px rgba(0,0,0,0.08)',
          animation:'fadeSlideIn 0.3s ease'
        }}>
          <h2 style={{ margin:'0 0 20px', fontSize:'15px', fontWeight:'700', color:'#0f172a' }}>
            {editId ? '✏️ Edit Doctor' : '🩺 New Doctor'}
          </h2>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'14px' }}>
            {[['first_name','First Name'],['last_name','Last Name'],['specialization','Specialization'],['email','Email Address'],['phone','Phone Number']].map(([field,label]) => (
              <div key={field}>
                <label style={{ fontSize:'12px', fontWeight:'600', color:'#475569', display:'block', marginBottom:'6px' }}>{label}</label>
                <input value={form[field]} onChange={e => setForm({...form,[field]:e.target.value})} style={inp}
                  onFocus={e => e.target.style.borderColor='#0d9488'}
                  onBlur={e  => e.target.style.borderColor='#e2e8f0'}/>
              </div>
            ))}
            <div>
              <label style={{ fontSize:'12px', fontWeight:'600', color:'#475569', display:'block', marginBottom:'6px' }}>Available Days</label>
              <input placeholder="e.g. Mon,Wed,Fri" value={form.available_days}
                onChange={e => setForm({...form,available_days:e.target.value})} style={inp}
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
            }}>{editId ? 'Update Doctor' : 'Save Doctor'}</button>
          </div>
        </div>
      )}

      {/* Doctor Cards Grid */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'16px' }}>
        {loading ? (
          [1,2,3,4,5,6].map(i => (
            <div key={i} style={{ background:'white', borderRadius:'16px', padding:'20px', border:'1px solid #f1f5f9' }}>
              <div style={{ display:'flex', alignItems:'center', gap:'12px', marginBottom:'16px' }}>
                <div className="skeleton" style={{ width:'52px', height:'52px', borderRadius:'50%' }}/>
                <div style={{ flex:1 }}>
                  <div className="skeleton" style={{ height:'14px', width:'120px', marginBottom:'6px' }}/>
                  <div className="skeleton" style={{ height:'12px', width:'80px' }}/>
                </div>
              </div>
              <div className="skeleton" style={{ height:'12px', width:'100%', marginBottom:'8px' }}/>
              <div className="skeleton" style={{ height:'12px', width:'80%' }}/>
            </div>
          ))
        ) : doctors.map((d, i) => (
          <div key={d.id} className="card-hover" style={{
            background:'white', borderRadius:'16px',
            border:'1px solid #f1f5f9', padding:'20px',
            boxShadow:'0 2px 8px rgba(0,0,0,0.06)',
          }}>
            {/* Top */}
            <div style={{ display:'flex', alignItems:'center', gap:'12px', marginBottom:'16px' }}>
              <div style={{
                width:'52px', height:'52px', borderRadius:'50%', flexShrink:0,
                background: SPEC_COLOR[i % SPEC_COLOR.length],
                display:'flex', alignItems:'center', justifyContent:'center',
                fontSize:'16px', fontWeight:'700', color:'white',
                boxShadow:`0 4px 12px rgba(0,0,0,0.15)`
              }}>
                {d.first_name?.[0]}{d.last_name?.[0]}
              </div>
              <div style={{ minWidth:0 }}>
                <p style={{ margin:0, fontSize:'14px', fontWeight:'700', color:'#0f172a', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>
                  Dr. {d.first_name} {d.last_name}
                </p>
                <span style={{
                  fontSize:'11px', fontWeight:'600', padding:'2px 8px',
                  borderRadius:'999px', background:'#f0fdfa', color:'#0d9488',
                  display:'inline-block', marginTop:'4px'
                }}>{d.specialization || 'General'}</span>
              </div>
            </div>

            {/* Info */}
            <div style={{ display:'flex', flexDirection:'column', gap:'8px', marginBottom:'16px' }}>
              <div style={{ display:'flex', alignItems:'center', gap:'8px' }}>
                <span style={{ fontSize:'13px' }}>📧</span>
                <span style={{ fontSize:'12px', color:'#475569', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{d.email || '—'}</span>
              </div>
              <div style={{ display:'flex', alignItems:'center', gap:'8px' }}>
                <span style={{ fontSize:'13px' }}>📞</span>
                <span style={{ fontSize:'12px', color:'#475569' }}>{d.phone || '—'}</span>
              </div>
              <div style={{ display:'flex', alignItems:'center', gap:'8px', flexWrap:'wrap' }}>
                <span style={{ fontSize:'13px' }}>📅</span>
                <div style={{ display:'flex', gap:'4px', flexWrap:'wrap' }}>
                  {(d.available_days || '').split(',').filter(Boolean).map(day => (
                    <span key={day} style={{
                      fontSize:'10px', fontWeight:'600', padding:'2px 7px',
                      borderRadius:'6px', background:'#f0f9ff', color:'#0369a1'
                    }}>{day.trim()}</span>
                  ))}
                  {!d.available_days && <span style={{ fontSize:'12px', color:'#94a3b8' }}>—</span>}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div style={{ display:'flex', gap:'8px', paddingTop:'14px', borderTop:'1px solid #f1f5f9' }}>
              <button onClick={() => handleEdit(d)} style={{
                flex:1, padding:'8px', fontSize:'12px', fontWeight:'600',
                border:'1.5px solid #e2e8f0', borderRadius:'10px',
                background:'white', color:'#0d9488', cursor:'pointer', transition:'all 0.15s'
              }}
                onMouseEnter={e => { e.target.style.background='#f0fdfa'; e.target.style.borderColor='#0d9488'; }}
                onMouseLeave={e => { e.target.style.background='white';   e.target.style.borderColor='#e2e8f0'; }}
              >✏️ Edit</button>
              <button onClick={() => handleDelete(d.id)} style={{
                flex:1, padding:'8px', fontSize:'12px', fontWeight:'600',
                border:'1.5px solid #fee2e2', borderRadius:'10px',
                background:'white', color:'#ef4444', cursor:'pointer', transition:'all 0.15s'
              }}
                onMouseEnter={e => { e.target.style.background='#fef2f2'; }}
                onMouseLeave={e => { e.target.style.background='white';   }}
              >🗑️ Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}