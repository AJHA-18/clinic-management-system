import { useEffect, useState } from 'react';
import { statsAPI, appointmentAPI } from '../services/api';

const STATUS_STYLE = {
  scheduled: { background:'#eff6ff', color:'#1d4ed8' },
  completed:  { background:'#f0fdf4', color:'#15803d' },
  cancelled:  { background:'#fef2f2', color:'#b91c1c' },
};

const CARDS = [
  { key:'patients',     label:'Total Patients',   icon:'👥', grad:'linear-gradient(135deg,#0d9488,#0891b2)', shadow:'rgba(13,148,136,0.35)' },
  { key:'appointments', label:'Scheduled Today',  icon:'📅', grad:'linear-gradient(135deg,#7c3aed,#a855f7)', shadow:'rgba(124,58,237,0.35)' },
  { key:'doctors',      label:'Doctors on Staff', icon:'🩺', grad:'linear-gradient(135deg,#0891b2,#0ea5e9)', shadow:'rgba(8,145,178,0.35)' },
  { key:'records',      label:'Medical Records',  icon:'📋', grad:'linear-gradient(135deg,#d97706,#f59e0b)', shadow:'rgba(217,119,6,0.35)'  },
];

export default function Dashboard({ onNavigate }) {
  const [stats,   setStats]   = useState({ patients:0, appointments:0, doctors:0, records:0 });
  const [appts,   setAppts]   = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([statsAPI.get(), appointmentAPI.getAll()])
      .then(([s, a]) => { setStats(s.data); setAppts(a.data.slice(0,6)); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ padding:'28px', maxWidth:'1200px' }}>

      {/* Header */}
      <div style={{ marginBottom:'28px' }}>
        <h1 style={{ margin:0, fontSize:'22px', fontWeight:'700', color:'#0f172a' }}>Good morning, Admin 👋</h1>
        <p style={{ margin:'6px 0 0', fontSize:'13px', color:'#64748b' }}>
          Here is what is happening at your clinic today —{' '}
          <span style={{ color:'#0d9488', fontWeight:'600' }}>
            {new Date().toLocaleDateString('en-IN',{ weekday:'long', year:'numeric', month:'long', day:'numeric' })}
          </span>
        </p>
      </div>

      {/* Stat Cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'16px', marginBottom:'28px' }}>
        {CARDS.map(({ key, label, icon, grad, shadow }, i) => (
          <div key={key} className="card-hover" style={{
            background:'white', borderRadius:'16px',
            padding:'20px', cursor:'pointer',
            border:'1px solid #f1f5f9',
            boxShadow:'0 2px 8px rgba(0,0,0,0.06)',
            animationDelay:`${i*0.07}s`
          }}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'14px' }}>
              <div style={{
                width:'44px', height:'44px', borderRadius:'12px',
                background: grad,
                display:'flex', alignItems:'center', justifyContent:'center',
                fontSize:'20px',
                boxShadow:`0 4px 12px ${shadow}`
              }}>{icon}</div>
              <span style={{ fontSize:'11px', color:'#10b981', fontWeight:'600', background:'#f0fdf4', padding:'3px 8px', borderRadius:'999px' }}>↑ Live</span>
            </div>
            <p style={{ margin:'0 0 4px', fontSize:'12px', color:'#94a3b8', fontWeight:'500' }}>{label}</p>
            {loading
              ? <div className="skeleton" style={{ height:'32px', width:'60px' }}/>
              : <p style={{ margin:0, fontSize:'30px', fontWeight:'700', color:'#0f172a' }}>{stats[key] ?? 0}</p>
            }
          </div>
        ))}
      </div>

      {/* Recent Appointments */}
      <div style={{ background:'white', borderRadius:'16px', border:'1px solid #f1f5f9', overflow:'hidden', boxShadow:'0 2px 8px rgba(0,0,0,0.06)' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'18px 24px', borderBottom:'1px solid #f8fafc' }}>
          <div>
            <h2 style={{ margin:0, fontSize:'15px', fontWeight:'700', color:'#0f172a' }}>Recent Appointments</h2>
            <p style={{ margin:'2px 0 0', fontSize:'12px', color:'#94a3b8' }}>Latest scheduled visits</p>
          </div>
          <button onClick={() => onNavigate('appointments')} style={{
            background:'#f0fdfa', border:'1px solid #99f6e4',
            color:'#0d9488', fontSize:'12px', fontWeight:'600',
            padding:'7px 14px', borderRadius:'8px', cursor:'pointer'
          }}>View all →</button>
        </div>
        <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'13px' }}>
          <thead>
            <tr style={{ background:'#f8fafc' }}>
              {['Patient','Doctor','Specialization','Date','Time','Status'].map(h => (
                <th key={h} style={{ textAlign:'left', padding:'11px 24px', fontSize:'11px', fontWeight:'600', color:'#94a3b8', textTransform:'uppercase', letterSpacing:'0.5px' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              [1,2,3].map(i => (
                <tr key={i}>
                  {[1,2,3,4,5,6].map(j => (
                    <td key={j} style={{ padding:'14px 24px' }}>
                      <div className="skeleton" style={{ height:'14px', width: j===1?'120px':j===6?'80px':'90px' }}/>
                    </td>
                  ))}
                </tr>
              ))
            ) : appts.length === 0 ? (
              <tr><td colSpan={6} style={{ textAlign:'center', padding:'40px', color:'#94a3b8' }}>No appointments found</td></tr>
            ) : appts.map((a, i) => (
              <tr key={a.id} style={{ borderTop:'1px solid #f8fafc', transition:'background 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.background='#f8fafc'}
                onMouseLeave={e => e.currentTarget.style.background='transparent'}>
                <td style={{ padding:'14px 24px' }}>
                  <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
                    <div style={{
                      width:'32px', height:'32px', borderRadius:'50%', flexShrink:0,
                      background:`hsl(${(i*47+180)%360},60%,88%)`,
                      display:'flex', alignItems:'center', justifyContent:'center',
                      fontSize:'11px', fontWeight:'700',
                      color:`hsl(${(i*47+180)%360},60%,30%)`
                    }}>
                      {a.patient_name?.split(' ').map(n=>n[0]).join('').slice(0,2)}
                    </div>
                    <span style={{ fontWeight:'600', color:'#0f172a' }}>{a.patient_name}</span>
                  </div>
                </td>
                <td style={{ padding:'14px 24px', color:'#475569' }}>Dr. {a.doctor_name}</td>
                <td style={{ padding:'14px 24px' }}>
                  <span style={{ fontSize:'11px', background:'#f0f9ff', color:'#0369a1', padding:'3px 8px', borderRadius:'6px', fontWeight:'500' }}>
                    {a.specialization}
                  </span>
                </td>
                <td style={{ padding:'14px 24px', color:'#475569' }}>{a.appointment_date?.split('T')[0]}</td>
                <td style={{ padding:'14px 24px', color:'#475569' }}>{a.appointment_time?.slice(0,5)}</td>
                <td style={{ padding:'14px 24px' }}>
                  <span style={{ fontSize:'11px', padding:'4px 10px', borderRadius:'999px', fontWeight:'600', ...STATUS_STYLE[a.status] }}>
                    {a.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}