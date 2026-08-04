import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Activity, User, Lock, Info } from 'lucide-react';
import gsap from 'gsap';

export default function Auth() {
  const { login, signup } = useApp();
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  
  const containerRef = useRef(null);
  const formRef = useRef(null);

  useEffect(() => {
    // Initial entrance animation
    const ctx = gsap.context(() => {
      gsap.fromTo(containerRef.current, 
        { opacity: 0, y: 40, scale: 0.95 },
        { opacity: 1, y: 0, scale: 1, duration: 0.8, ease: "power3.out" }
      );
    });
    return () => ctx.revert();
  }, []);

  const handleSwitchMode = (mode) => {
    if (mode === isLogin) return;
    
    // Switch animation
    gsap.to(formRef.current, {
      opacity: 0,
      x: mode ? -30 : 30,
      duration: 0.25,
      onComplete: () => {
        setIsLogin(mode);
        setError('');
        setName('');
        setUsername('');
        setPassword('');
        
        gsap.fromTo(formRef.current,
          { opacity: 0, x: mode ? 30 : -30 },
          { opacity: 1, x: 0, duration: 0.35, ease: "power2.out" }
        );
      }
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!username || !password || (!isLogin && !name)) {
      setError("Please fill out all fields.");
      return;
    }

    if (isLogin) {
      const res = login(username, password);
      if (!res.success) {
        setError(res.message);
      }
    } else {
      const res = signup(name, username, password);
      if (!res.success) {
        setError(res.message);
      }
    }
  };

  return (
    <div className="auth-wrapper" style={{ position: 'relative', zIndex: 5 }}>
      <div ref={containerRef} className="auth-container glass-card" style={{ opacity: 0 }}>
        
        {/* Header Logo */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '2rem' }}>
          <div className="flex-center" style={{ 
            background: 'var(--accent-gradient)', 
            width: '56px', 
            height: '56px', 
            borderRadius: '16px', 
            marginBottom: '0.75rem',
            boxShadow: 'var(--accent-glow)' 
          }}>
            <Activity size={28} color="var(--text-accent)" />
          </div>
          <h2 className="text-glow" style={{ fontSize: '1.75rem', color: 'var(--accent-color)' }}>FLEXTRACK</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '0.25rem' }}>
            Elevate Your Workout & Nutrition Tracker
          </p>
        </div>

        {/* Sliding Tabs */}
        <div className="auth-tabs">
          <button 
            className={`auth-tab ${isLogin ? 'active' : ''}`}
            onClick={() => handleSwitchMode(true)}
          >
            Login
          </button>
          <button 
            className={`auth-tab ${!isLogin ? 'active' : ''}`}
            onClick={() => handleSwitchMode(false)}
          >
            Sign Up
          </button>
        </div>

        {/* Auth form */}
        <form ref={formRef} onSubmit={handleSubmit} style={{ minHeight: '260px' }}>
          {error && (
            <div className="flex-center" style={{ 
              background: 'rgba(239, 68, 68, 0.1)', 
              border: '1px solid var(--error-color)',
              color: 'var(--error-color)',
              padding: '0.75rem',
              borderRadius: '8px',
              fontSize: '0.85rem',
              marginBottom: '1rem',
              gap: '0.5rem'
            }}>
              <Info size={16} />
              <span>{error}</span>
            </div>
          )}

          {!isLogin && (
            <div className="form-group">
              <label>Full Name</label>
              <div style={{ position: 'relative' }}>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="Alex Mercer"
                  style={{ width: '100%', paddingLeft: '2.5rem' }}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <User size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-secondary)' }} />
              </div>
            </div>
          )}

          <div className="form-group">
            <label>Username</label>
            <div style={{ position: 'relative' }}>
              <input 
                type="text" 
                className="form-input" 
                placeholder="alex101"
                style={{ width: '100%', paddingLeft: '2.5rem' }}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
              <User size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-secondary)' }} />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: '2rem' }}>
            <label>Password</label>
            <div style={{ position: 'relative' }}>
              <input 
                type="password" 
                className="form-input" 
                placeholder="••••••••"
                style={{ width: '100%', paddingLeft: '2.5rem' }}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <Lock size={18} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-secondary)' }} />
            </div>
          </div>

          <button type="submit" className="btn-primary" style={{ width: '100%', padding: '0.9rem' }}>
            {isLogin ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div style={{ 
          marginTop: '1.5rem', 
          fontSize: '0.75rem', 
          color: 'var(--text-secondary)', 
          textAlign: 'center',
          borderTop: '1px solid rgba(255, 255, 255, 0.05)',
          paddingTop: '1rem'
        }}>
          💡 Mock account preloads: <span style={{ color: 'var(--accent-color)' }}>alex</span> or <span style={{ color: 'var(--accent-color)' }}>sarah</span> (password: <span style={{ color: 'var(--accent-color)' }}>123</span>)
        </div>
      </div>
    </div>
  );
}
