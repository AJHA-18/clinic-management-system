import { useEffect, useState } from 'react';
import { patientAPI } from '../services/api';

const EMPTY = { first_name:'', last_name:'', email:'', phone:'', dob:'', gender:'', blood_group:'', address:'' };

const BLOOD_COLOR = {
  'A+':'#fee2e2','A-':'#fecaca','B+':'#fef3c7','B-':'#fde68a',
  'O+':'#d1fae5','O-':'#a7f3d0','AB+':'#e0e7ff','AB-':'#c7d2fe'
};

export default function Patients() {
  const [patients, setPatients] = useState([]);
  const [form,     setForm]     = useState(EMPTY);
  const [editId,   setEditId]   = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search,   setSearch]   = useState('');
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState('');

  const load = () => {
    setLoading(true);
    patientAPI.getAll()
      .then(r => setPatients(r.data))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleSubmit = async () => {
    setError('');
    try {
      if (editId) await patientAPI.update(editId, form);
      else        await patientAPI.create(form);
      setForm(EMPTY); setEditId(null); setShowForm(false);
      load();
    } catch(e) { setError(e.message); }
  };

  const handleEdit = (p) => {
    setForm({ ...p, dob: p.dob?.split('T')[0] ?? '' });
    setEditId(p.id); setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this patient?')) return;
    try { await patientAPI.remove(id); load(); }
    catch(e) { setError(e.message); }
  };

  const filtered = patients.filter(p =>
    `${p.first_name} ${p.last_name} ${p.email}`.toLowerCase().includes(search.toLowerCase())
  );

  const inp = {
    width:'100%', padding:'9px 12px', fontSize:'13px',
    border:'1.5px solid #e2e8f0', borderRadius:'10px',
    outline:'none', fontFamily:"'Plus Jakarta Sans',sans-serif",
    transition:'border 0.2s',
    background:'#f8fafc', color:'#0f172a',
  };

  return (
    <div style={{ padding:'28px', maxWidth:'1200px' }}>

      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'24px' }}>
        <div>
          <h1 style={{ margin:0, fontSize:'22px', fontWeight:'700', color:'#0f172a' }}>Patients</h1>
          <p style={{ margin:'4px 0 0', fontSize:'13px', color:'#64748b' }}>{patients.length} registered patients</p>
        </div>
        <button className="btn-primary" onClick={() => { setForm(EMPTY); setEditId(null); setShowForm(true); }} style={{
          background:'linear-gradient(135deg,#0d9488,#0891b2)',
          color:'white', border:'none', padding:'10px 20px',
          borderRadius:'10px', fontSize:'13px', fontWeight:'600',
          cursor:'pointer', display:'flex', alignItems:'center', gap:'6px',
          boxShadow:'0 4px 12px rgba(13,148,136,0.3)'
        }}>
          <span style={{ fontSize:'18px', lineHeight:1 }}>+</span> Add Patient
        </button>
      </div>

      {error && (
        <div style={{ marginBottom:'16px', padding:'12px 16px', background:'#fef2f2', border:'1px solid #fecaca', borderRadius:'10px', color:'#b91c1c', fontSize:'13px' }}>
          ⚠️ {error}
        </div>
      )}

      {/* Search */}
      <div style={{ position:'relative', marginBottom:'20px' }}>
        <span style={{ position:'absolute', left:'14px', top:'50%', transform:'translateY(-50%)', fontSize:'16px' }}>🔍</span>
        <input placeholder="Search by name or email…" value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ ...inp, paddingLeft:'40px', background:'white', border:'1.5px solid #e2e8f0', width:'360px' }}
          onFocus={e => e.target.style.borderColor='#0d9488'}
          onBlur={e  => e.target.style.borderColor='#e2e8f0'}
        />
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
            {editId ? '✏️ Edit Patient' : '➕ New Patient'}
          </h2>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'14px' }}>
            {[['first_name','First Name'],['last_name','Last Name'],['email','Email Address'],['phone','Phone Number']].map(([field,label]) => (
              <div key={field}>
                <label style={{ fontSize:'12px', fontWeight:'600', color:'#475569', display:'block', marginBottom:'6px' }}>{label}</label>
                <input value={form[field]} onChange={e => setForm({...form,[field]:e.target.value})}
                  style={inp}
                  onFocus={e => e.target.style.borderColor='#0d9488'}
                  onBlur={e  => e.target.style.borderColor='#e2e8f0'}
                />
              </div>
            ))}
            <div>
              <label style={{ fontSize:'12px', fontWeight:'600', color:'#475569', display:'block', marginBottom:'6px' }}>Date of Birth</label>
              <input type="date" value={form.dob} onChange={e => setForm({...form,dob:e.target.value})}
                style={inp}
                onFocus={e => e.target.style.borderColor='#0d9488'}
                onBlur={e  => e.target.style.borderColor='#e2e8f0'}
              />
            </div>
            <div>
              <label style={{ fontSize:'12px', fontWeight:'600', color:'#475569', display:'block', marginBottom:'6px' }}>Gender</label>
              <select value={form.gender} onChange={e => setForm({...form,gender:e.target.value})}
                style={inp}
                onFocus={e => e.target.style.borderColor='#0d9488'}
                onBlur={e  => e.target.style.borderColor='#e2e8f0'}
              >
                <option value="">Select gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize:'12px', fontWeight:'600', color:'#475569', display:'block', marginBottom:'6px' }}>Blood Group</label>
              <select value={form.blood_group} onChange={e => setForm({...form,blood_group:e.target.value})}
                style={inp}
                onFocus={e => e.target.style.borderColor='#0d9488'}
                onBlur={e  => e.target.style.borderColor='#e2e8f0'}
              >
                <option value="">Select blood group</option>
                {['A+','A-','B+','B-','O+','O-','AB+','AB-'].map(b => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize:'12px', fontWeight:'600', color:'#475569', display:'block', marginBottom:'6px' }}>Address</label>
              <input value={form.address} onChange={e => setForm({...form,address:e.target.value})}
                style={inp}
                onFocus={e => e.target.style.borderColor='#0d9488'}
                onBlur={e  => e.target.style.borderColor='#e2e8f0'}
              />
            </div>
          </div>
          <div style={{ display:'flex', gap:'10px', justifyContent:'flex-end', marginTop:'20px' }}>
            <button onClick={() => setShowForm(false)} style={{
              padding:'9px 20px', fontSize:'13px', fontWeight:'600',
              border:'1.5px solid #e2e8f0', borderRadius:'10px',
              background:'white', color:'#475569', cursor:'pointer',
              transition:'all 0.2s'
            }}>Cancel</button>
            <button className="btn-primary" onClick={handleSubmit} style={{
              padding:'9px 24px', fontSize:'13px', fontWeight:'600',
              border:'none', borderRadius:'10px', cursor:'pointer',
              background:'linear-gradient(135deg,#0d9488,#0891b2)',
              color:'white', boxShadow:'0 4px 12px rgba(13,148,136,0.3)'
            }}>{editId ? 'Update Patient' : 'Save Patient'}</button>
          </div>
        </div>
      )}

      {/* Table */}
      <div style={{ background:'white', borderRadius:'16px', border:'1px solid #f1f5f9', overflow:'hidden', boxShadow:'0 2px 8px rgba(0,0,0,0.06)' }}>
        <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'13px' }}>
          <thead>
            <tr style={{ background:'#f8fafc' }}>
              {['Patient','Email','Phone','Blood','DOB','Gender','Actions'].map(h => (
                <th key={h} style={{ textAlign:'left', padding:'12px 20px', fontSize:'11px', fontWeight:'600', color:'#94a3b8', textTransform:'uppercase', letterSpacing:'0.5px' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              [1,2,3,4].map(i => (
                <tr key={i}>
                  {[1,2,3,4,5,6,7].map(j => (
                    <td key={j} style={{ padding:'14px 20px' }}>
                      <div className="skeleton" style={{ height:'14px', width: j===1?'140px':'90px' }}/>
                    </td>
                  ))}
                </tr>
              ))
            ) : filtered.map((p, i) => (
              <tr key={p.id} style={{ borderTop:'1px solid #f8fafc', transition:'background 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.background='#f8fafc'}
                onMouseLeave={e => e.currentTarget.style.background='transparent'}>
                <td style={{ padding:'14px 20px' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
                    <div style={{
                      width:'36px', height:'36px', borderRadius:'50%', flexShrink:0,
                      background:`hsl(${(i*53+160)%360},55%,88%)`,
                      display:'flex', alignItems:'center', justifyContent:'center',
                      fontSize:'12px', fontWeight:'700',
                      color:`hsl(${(i*53+160)%360},55%,30%)`
                    }}>
                      {p.first_name?.[0]}{p.last_name?.[0]}
                    </div>
                    <span style={{ fontWeight:'600', color:'#0f172a' }}>{p.first_name} {p.last_name}</span>
                  </div>
                </td>
                <td style={{ padding:'14px 20px', color:'#475569', maxWidth:'180px', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{p.email || '—'}</td>
                <td style={{ padding:'14px 20px', color:'#475569', whiteSpace:'nowrap' }}>{p.phone || '—'}</td>
                <td style={{ padding:'14px 20px' }}>
                  {p.blood_group
                    ? <span style={{ fontSize:'11px', fontWeight:'700', padding:'3px 10px', borderRadius:'999px', background: BLOOD_COLOR[p.blood_group] || '#f1f5f9', color:'#1e293b' }}>{p.blood_group}</span>
                    : <span style={{ color:'#94a3b8' }}>—</span>}
                </td>
                <td style={{ padding:'14px 20px', color:'#475569', whiteSpace:'nowrap' }}>{p.dob?.split('T')[0] || '—'}</td>
                <td style={{ padding:'14px 20px', color:'#475569', textTransform:'capitalize' }}>{p.gender || '—'}</td>
                <td style={{ padding:'14px 20px' }}>
                  <div style={{ display:'flex', gap:'8px' }}>
                    <button onClick={() => handleEdit(p)} style={{
                      padding:'5px 12px', fontSize:'12px', fontWeight:'600',
                      border:'1.5px solid #e2e8f0', borderRadius:'8px',
                      background:'white', color:'#0d9488', cursor:'pointer',
                      transition:'all 0.15s'
                    }}
                      onMouseEnter={e => { e.target.style.background='#f0fdfa'; e.target.style.borderColor='#0d9488'; }}
                      onMouseLeave={e => { e.target.style.background='white';   e.target.style.borderColor='#e2e8f0'; }}
                    >Edit</button>
                    <button onClick={() => handleDelete(p.id)} style={{
                      padding:'5px 12px', fontSize:'12px', fontWeight:'600',
                      border:'1.5px solid #fee2e2', borderRadius:'8px',
                      background:'white', color:'#ef4444', cursor:'pointer',
                      transition:'all 0.15s'
                    }}
                      onMouseEnter={e => { e.target.style.background='#fef2f2'; }}
                      onMouseLeave={e => { e.target.style.background='white';   }}
                    >Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}