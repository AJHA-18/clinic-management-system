import { useState } from 'react';
import Dashboard    from './pages/Dashboard';
import Patients     from './pages/Patients';
import Appointments from './pages/Appointments';
import Doctors      from './pages/Doctors';
import Records      from './pages/Records';
import './index.css';

const NAV = [
  { key: 'dashboard',    label: 'Dashboard',    icon: (
    <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
      <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
      <rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>
    </svg>
  )},
  { key: 'patients',     label: 'Patients',     icon: (
    <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
      <circle cx="9" cy="7" r="4"/>
      <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
    </svg>
  )},
  { key: 'appointments', label: 'Appointments', icon: (
    <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
      <line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/>
      <line x1="3" y1="10" x2="21" y2="10"/>
    </svg>
  )},
  { key: 'doctors',      label: 'Doctors',      icon: (
    <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
      <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
    </svg>
  )},
  { key: 'records',      label: 'Records',      icon: (
    <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
      <polyline points="14 2 14 8 20 8"/>
      <line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>
      <polyline points="10 9 9 9 8 9"/>
    </svg>
  )},
];

export default function App() {
  const [page, setPage] = useState('dashboard');

  const renderPage = () => {
    switch (page) {
      case 'patients':     return <Patients />;
      case 'appointments': return <Appointments />;
      case 'doctors':      return <Doctors />;
      case 'records':      return <Records />;
      default:             return <Dashboard onNavigate={setPage} />;
    }
  };

  return (
    <div style={{ display:'flex', height:'100vh', background:'#f0f4f8', fontFamily:"'Plus Jakarta Sans', sans-serif" }}>

      {/* ── Sidebar ── */}
      <aside style={{
        width:'230px', flexShrink:0,
        background:'linear-gradient(160deg, #0f172a 0%, #134e4a 100%)',
        display:'flex', flexDirection:'column',
        boxShadow:'4px 0 24px rgba(0,0,0,0.15)'
      }}>

        {/* Logo */}
        <div style={{ padding:'24px 20px 20px', borderBottom:'1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'12px' }}>
            {/* SVG Logo Mark */}
            <div style={{
              width:'40px', height:'40px',
              background:'linear-gradient(135deg, #14b8a6, #0891b2)',
              borderRadius:'12px',
              display:'flex', alignItems:'center', justifyContent:'center',
              boxShadow:'0 4px 12px rgba(20,184,166,0.4)'
            }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
              </svg>
            </div>
            <div>
              <p style={{ margin:0, fontSize:'15px', fontWeight:'700', color:'white', letterSpacing:'-0.3px' }}>ClinicMS</p>
              <p style={{ margin:0, fontSize:'10px', color:'rgba(255,255,255,0.45)', letterSpacing:'0.5px', textTransform:'uppercase' }}>Health Management</p>
            </div>
          </div>
        </div>

        {/* Nav Items */}
        <nav style={{ flex:1, padding:'12px 10px' }}>
          <p style={{ fontSize:'10px', color:'rgba(255,255,255,0.3)', fontWeight:'600', letterSpacing:'1px', textTransform:'uppercase', padding:'8px 10px 4px' }}>Menu</p>
          {NAV.map(({ key, label, icon }) => {
            const active = page === key;
            return (
              <button key={key} onClick={() => setPage(key)} className="nav-btn" style={{
                width:'100%', textAlign:'left',
                padding:'10px 12px',
                fontSize:'13px', fontWeight: active ? '600' : '500',
                display:'flex', alignItems:'center', gap:'10px',
                border:'none', cursor:'pointer',
                borderRadius:'10px',
                marginBottom:'2px',
                background: active ? 'rgba(20,184,166,0.2)' : 'transparent',
                color:      active ? '#5eead4' : 'rgba(255,255,255,0.55)',
                boxShadow:  active ? 'inset 0 0 0 1px rgba(20,184,166,0.3)' : 'none',
              }}>
                <span style={{ opacity: active ? 1 : 0.7 }}>{icon}</span>
                {label}
                {active && (
                  <span style={{ marginLeft:'auto', width:'6px', height:'6px', borderRadius:'50%', background:'#14b8a6' }}/>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom user card */}
        <div style={{ padding:'16px', borderTop:'1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
            <div style={{
              width:'34px', height:'34px', borderRadius:'50%',
              background:'linear-gradient(135deg, #14b8a6, #0891b2)',
              display:'flex', alignItems:'center', justifyContent:'center',
              fontSize:'13px', fontWeight:'700', color:'white'
            }}>A</div>
            <div>
              <p style={{ margin:0, fontSize:'12px', fontWeight:'600', color:'rgba(255,255,255,0.85)' }}>Admin</p>
              <p style={{ margin:0, fontSize:'10px', color:'rgba(255,255,255,0.35)' }}>admin@clinic.com</p>
            </div>
          </div>
        </div>
      </aside>

      {/* ── Main Content ── */}
      <main style={{ flex:1, overflowY:'auto' }} key={page} className="page-enter">
        {renderPage()}
      </main>
    </div>
  );
}