import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Dumbbell, Clock, ShieldAlert, Award, RefreshCw, Edit2 } from 'lucide-react';
import gsap from 'gsap';

export default function GymGatekeeper({ selectedDate, children }) {
  const { getLogForDate, logGymAttendance, removeGymAttendance, logRestDay } = useApp();
  const log = getLogForDate(selectedDate);
  
  const [isEditingTime, setIsEditingTime] = useState(false);
  const [editStart, setEditStart] = useState('20:00');
  const [editEnd, setEditEnd] = useState('21:00');

  const containerRef = useRef(null);

  useEffect(() => {
    // Reset state on date change
    setIsEditingTime(false);
    if (log && log.gymTime) {
      setEditStart(log.gymTime.start);
      setEditEnd(log.gymTime.end);
    } else {
      setEditStart('20:00');
      setEditEnd('21:00');
    }
  }, [selectedDate, log.gymTime]);

  useEffect(() => {
    if (containerRef.current) {
      gsap.fromTo(containerRef.current,
        { opacity: 0, y: 15 },
        { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" }
      );
    }
  }, [selectedDate, log.gymDecision]);

  const handleQuickUnlock = () => {
    // Log a default session to unlock macro tracker in trained state
    logGymAttendance(selectedDate, { start: '20:00', end: '21:00' });
  };

  const handleUpdateInlineTime = (e) => {
    e.preventDefault();
    logGymAttendance(selectedDate, { start: editStart, end: editEnd });
    setIsEditingTime(false);
  };

  // 1. Trained State
  if (log.gymDecision === 'yes') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Gym Session Success Summary Card */}
        <div ref={containerRef} className="glass-card flex-between" style={{ 
          borderLeft: '4px solid var(--success-color)',
          background: 'rgba(16, 185, 129, 0.05)',
          padding: '1rem 1.5rem',
          flexWrap: 'wrap',
          gap: '1rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flex: 1, minWidth: '240px' }}>
            <div className="flex-center" style={{ 
              background: 'var(--success-color)', 
              width: '40px', 
              height: '40px', 
              borderRadius: '50%',
              boxShadow: 'var(--success-glow)',
              flexShrink: 0
            }}>
              <Dumbbell size={20} color="#000000" />
            </div>
            <div style={{ flex: 1 }}>
              <h4 style={{ color: 'var(--success-color)', fontSize: '1rem' }}>Gym Session Unlocked</h4>
              
              {isEditingTime ? (
                <form onSubmit={handleUpdateInlineTime} style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-end', flexWrap: 'wrap', marginTop: '0.5rem' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Start</label>
                    <input 
                      type="time" 
                      className="form-input" 
                      style={{ padding: '0.35rem 0.5rem', fontSize: '0.85rem', width: '90px' }} 
                      value={editStart} 
                      onChange={(e) => setEditStart(e.target.value)} 
                      required 
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>End</label>
                    <input 
                      type="time" 
                      className="form-input" 
                      style={{ padding: '0.35rem 0.5rem', fontSize: '0.85rem', width: '90px' }} 
                      value={editEnd} 
                      onChange={(e) => setEditEnd(e.target.value)} 
                      required 
                    />
                  </div>
                  <button type="submit" className="btn-primary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem', height: '34px' }}>
                    Save
                  </button>
                  <button 
                    type="button" 
                    className="btn-secondary" 
                    style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem', height: '34px' }} 
                    onClick={() => setIsEditingTime(false)}
                  >
                    Cancel
                  </button>
                </form>
              ) : (
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.1rem' }}>
                  <Clock size={14} />
                  <span>{log.gymTime.start} to {log.gymTime.end} ({log.gymTime.durationMinutes} mins)</span>
                </p>
              )}
            </div>
          </div>

          {!isEditingTime && (
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button 
                className="btn-secondary" 
                style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                onClick={() => setIsEditingTime(true)}
              >
                <Edit2 size={12} />
                <span>Adjust Time</span>
              </button>
              <button 
                className="btn-secondary" 
                style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                onClick={() => removeGymAttendance(selectedDate)}
              >
                <RefreshCw size={12} />
                <span>Reset Log</span>
              </button>
            </div>
          )}
        </div>

        {/* Display macro tracker content */}
        {children}
      </div>
    );
  }

  // 2. Rest Day State (Macro Tracker is unlocked, Workout Logger is disabled)
  if (log.gymDecision === 'no') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Rest Day Confirmation Card */}
        <div ref={containerRef} className="glass-card flex-between" style={{ 
          borderLeft: '4px solid var(--accent-secondary)',
          background: 'rgba(236, 72, 153, 0.04)',
          padding: '1.1rem 1.5rem',
          flexWrap: 'wrap',
          gap: '1rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.1rem' }}>
            <div className="flex-center" style={{ 
              background: 'var(--accent-gradient-secondary)', 
              width: '40px', 
              height: '40px', 
              borderRadius: '50%',
              boxShadow: 'var(--accent-secondary-glow)'
            }}>
              <Award size={20} color="var(--text-primary)" />
            </div>
            <div>
              <h4 style={{ color: 'var(--accent-secondary)', fontSize: '1rem' }}>Rest & Recovery Active</h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '0.15rem' }}>
                Recovery day confirmed. Macro and calorie loggers are unlocked!
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button 
              className="btn-secondary" 
              style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
              onClick={handleQuickUnlock}
            >
              <Dumbbell size={12} />
              <span>Yes, I Trained!</span>
            </button>
            <button 
              className="btn-secondary" 
              style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
              onClick={() => removeGymAttendance(selectedDate)}
            >
              <RefreshCw size={12} />
              <span>Reset Log</span>
            </button>
          </div>
        </div>

        {/* Display macro tracker content */}
        {children}
      </div>
    );
  }

  // 3. Default Display: Decision Pending
  return (
    <div ref={containerRef} className="glass-card gatekeeper-locked">
      <div className="flex-center gatekeeper-icon-glow" style={{ 
        background: 'rgba(255, 255, 255, 0.03)', 
        border: '2px solid var(--border-color)', 
        width: '64px', 
        height: '64px', 
        borderRadius: '16px' 
      }}>
        <ShieldAlert size={32} />
      </div>

      <div>
        <h3 style={{ fontSize: '1.25rem', marginBottom: '0.4rem' }}>Gym Gatekeeper Active</h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', maxWidth: '320px', margin: '0 auto' }}>
          Did you complete a workout session on this day ({selectedDate})?
        </p>
      </div>

      <div style={{ display: 'flex', gap: '1rem', width: '100%', justifyContent: 'center', marginTop: '0.5rem' }}>
        <button className="btn-secondary" style={{ minWidth: '110px' }} onClick={() => logRestDay(selectedDate)}>
          No, Rest Day
        </button>
        <button className="btn-primary" style={{ minWidth: '110px' }} onClick={handleQuickUnlock}>
          Yes, I Trained!
        </button>
      </div>
    </div>
  );
}
