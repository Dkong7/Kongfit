import { useState } from 'react';
import { pb } from '../lib/pocketbase';

export default function LoginScreen({ onLogin }) {
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      await pb.collection('users').authWithPassword(email, password);
      onLogin();
    } catch(err) {
      setError('Email o contraseña incorrectos');
    }
    setLoading(false);
  };

  return (
    <div style={{
      minHeight:'100vh', background:'#0a0614',
      display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center',
      padding:'24px',
    }}>
      {/* Franjas animadas */}
      <div style={{
        position:'fixed', top:0, left:0, right:0, height:'4px',
        background:'repeating-linear-gradient(-45deg,#5e227f 0,#5e227f 10px,#39ff14 10px,#39ff14 20px)',
      }} />
      <div style={{
        position:'fixed', bottom:0, left:0, right:0, height:'4px',
        background:'repeating-linear-gradient(-45deg,#5e227f 0,#5e227f 10px,#39ff14 10px,#39ff14 20px)',
      }} />

      {/* Card */}
      <div style={{
        width:'100%', maxWidth:'400px',
        background:'#0f0820',
        border:'2px solid #5e227f',
        boxShadow:'0 0 40px rgba(94,34,127,0.6)',
      }}>
        {/* Header */}
        <div style={{
          background:'#5e227f', padding:'24px 32px',
          borderBottom:'2px solid #39ff14',
          textAlign:'center',
        }}>
          <div style={{
            color:'#39ff14', fontFamily:'monospace', fontWeight:900,
            fontSize:'28px', letterSpacing:'6px', textTransform:'uppercase',
            textShadow:'0 0 20px rgba(57,255,20,0.5)',
          }}>KONGFIT</div>
          <div style={{
            color:'rgba(255,255,255,0.6)', fontFamily:'monospace',
            fontSize:'10px', letterSpacing:'4px', marginTop:'4px',
          }}>MAGI OS /// ACCESO PILOTO</div>
        </div>

        {/* Form */}
        <form onSubmit={handleLogin} style={{ padding:'32px' }}>
          <div style={{ marginBottom:'20px' }}>
            <label style={{
              display:'block', color:'#9b8ab4', fontFamily:'monospace',
              fontSize:'9px', letterSpacing:'3px', textTransform:'uppercase', marginBottom:'8px',
            }}>Email</label>
            <input
              type="email" value={email} autoComplete="email"
              onChange={e => setEmail(e.target.value)} required
              style={{
                width:'100%', padding:'12px 14px', background:'rgba(94,34,127,0.15)',
                border:'2px solid #2a1a4a', color:'#fff', fontFamily:'monospace',
                fontSize:'14px', outline:'none', boxSizing:'border-box',
                transition:'border-color 0.2s',
              }}
              onFocus={e => e.target.style.borderColor='#5e227f'}
              onBlur={e => e.target.style.borderColor='#2a1a4a'}
              placeholder="piloto@kongfit.com"
            />
          </div>

          <div style={{ marginBottom:'28px' }}>
            <label style={{
              display:'block', color:'#9b8ab4', fontFamily:'monospace',
              fontSize:'9px', letterSpacing:'3px', textTransform:'uppercase', marginBottom:'8px',
            }}>Contraseña</label>
            <input
              type="password" value={password} autoComplete="current-password"
              onChange={e => setPassword(e.target.value)} required
              style={{
                width:'100%', padding:'12px 14px', background:'rgba(94,34,127,0.15)',
                border:'2px solid #2a1a4a', color:'#fff', fontFamily:'monospace',
                fontSize:'14px', outline:'none', boxSizing:'border-box',
                transition:'border-color 0.2s',
              }}
              onFocus={e => e.target.style.borderColor='#5e227f'}
              onBlur={e => e.target.style.borderColor='#2a1a4a'}
              placeholder="••••••••"
            />
          </div>

          {error && (
            <div style={{
              marginBottom:'16px', padding:'10px 14px',
              background:'rgba(211,0,0,0.15)', border:'1px solid #d30000',
              color:'#ff6b6b', fontFamily:'monospace', fontSize:'11px', letterSpacing:'1px',
            }}>
              ⚠️ {error}
            </div>
          )}

          <button type="submit" disabled={loading} style={{
            width:'100%', padding:'14px',
            background: loading ? '#2a1a4a' : '#39ff14',
            color: loading ? '#6b5a8a' : '#000',
            border:'none', cursor: loading ? 'not-allowed' : 'pointer',
            fontFamily:'monospace', fontWeight:900, fontSize:'12px',
            letterSpacing:'4px', textTransform:'uppercase',
            boxShadow: loading ? 'none' : '0 0 20px rgba(57,255,20,0.4)',
            transition:'all 0.2s',
          }}>
            {loading ? 'CONECTANDO...' : '▶ INICIAR SESIÓN'}
          </button>
        </form>

        {/* Footer */}
        <div style={{
          padding:'12px 32px', borderTop:'1px solid #1a0a2e',
          textAlign:'center', color:'#3a2a5a', fontFamily:'monospace',
          fontSize:'9px', letterSpacing:'2px',
        }}>
          SISTEMA PRIVADO — SOLO PILOTOS AUTORIZADOS
        </div>
      </div>
    </div>
  );
}