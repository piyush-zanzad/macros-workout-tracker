import React, { useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { TrendingUp, Clock, CalendarRange, ListChecks } from 'lucide-react';
import gsap from 'gsap';

export default function Analytics({ selectedDate }) {
  const { getWorkoutsDurationAnalytics, getLogForDate } = useApp();
  const { weekly, monthly, annual, rawWeekly } = getWorkoutsDurationAnalytics();
  const log = getLogForDate(selectedDate);
  
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const ctx = gsap.context(() => {
      // Stagger animate bars
      gsap.fromTo(".bar-fill", 
        { height: "0%" },
        { height: (i, el) => el.getAttribute('data-height') + "%", duration: 0.8, stagger: 0.05, ease: "power2.out" }
      );
    }, containerRef);
    return () => ctx.revert();
  }, [weekly, selectedDate]);

  // Formatter for duration (e.g. 90 -> "1h 30m")
  const formatDuration = (mins) => {
    if (mins <= 0) return '0h';
    const hrs = Math.floor(mins / 60);
    const m = mins % 60;
    if (hrs === 0) return `${m}m`;
    if (m === 0) return `${hrs}h`;
    return `${hrs}h ${m}m`;
  };

  // Find max duration in the week to scale the bar chart
  const maxWeeklyDuration = Math.max(...rawWeekly.map(d => d.duration), 60); // min scale is 60 mins

  return (
    <div ref={containerRef} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* 1. Workout duration aggregations */}
      <div className="glass-card">
        <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Clock size={18} color="var(--accent-color)" />
          <span>Gym Attendance Analytics</span>
        </h3>

        <div className="duration-summary-grid">
          <div className="duration-card">
            <div className="duration-label">Weekly</div>
            <div className="duration-val text-glow">{formatDuration(weekly)}</div>
          </div>
          <div className="duration-card">
            <div className="duration-label">Monthly</div>
            <div className="duration-val text-glow" style={{ color: 'var(--accent-secondary)', textShadow: 'var(--accent-secondary-glow)' }}>
              {formatDuration(monthly)}
            </div>
          </div>
          <div className="duration-card">
            <div className="duration-label">Annually</div>
            <div className="duration-val text-glow">{formatDuration(annual)}</div>
          </div>
        </div>

        {/* 2. Custom SVG Bar Chart of training duration */}
        <h4 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.75rem', marginTop: '1.25rem' }}>
          Last 7 Days (Minutes Lifted)
        </h4>
        
        <div className="bar-chart-visual">
          {rawWeekly.map((item, idx) => {
            const heightPercent = Math.min((item.duration / maxWeeklyDuration) * 90, 90) + 5; // offset a bit so it renders a small line
            const isSelectedDay = item.dateStr === selectedDate;
            return (
              <div key={idx} className="bar-column">
                <div 
                  className={`bar-fill ${isSelectedDay ? 'accent-two' : ''}`}
                  data-height={heightPercent}
                  style={{ 
                    height: '0%', /* Animate to heightPercent via GSAP */
                    boxShadow: isSelectedDay ? 'var(--accent-secondary-glow)' : 'var(--accent-glow)'
                  }}
                  title={`${item.day}: ${item.duration} mins`}
                />
                <span className="bar-label" style={{ 
                  color: isSelectedDay ? 'var(--accent-secondary)' : 'var(--text-secondary)',
                  fontWeight: isSelectedDay ? 'bold' : 'normal'
                }}>
                  {item.day}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Daily Exercise list summary */}
      <div className="glass-card">
        <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ListChecks size={18} color="var(--accent-color)" />
          <span>Exercise Summary ({selectedDate})</span>
        </h3>

        {log.exercises.length === 0 ? (
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', padding: '1rem 0', textAlign: 'center' }}>
            No exercises completed on this day.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {log.exercises.map((ex, idx) => {
              // Calculate sets and reps overview
              const totalSets = ex.sets.length;
              const maxWeight = Math.max(...ex.sets.map(s => s.weightKg), 0);
              const maxReps = Math.max(...ex.sets.map(s => s.reps), 0);

              return (
                <div key={idx} style={{ 
                  padding: '0.75rem', 
                  background: 'rgba(255, 255, 255, 0.02)', 
                  border: '1px solid rgba(255, 255, 255, 0.05)',
                  borderRadius: '8px'
                }}>
                  <div className="flex-between">
                    <strong style={{ fontSize: '0.95rem', color: 'var(--text-primary)' }}>{ex.name}</strong>
                    <span style={{ fontSize: '0.8rem', color: 'var(--accent-color)', fontWeight: 'bold' }}>
                      {totalSets} Sets
                    </span>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                    Peak Performance: {maxWeight} kg x {maxReps} reps
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: '0.4rem' }}>
                    {ex.sets.map((set, sIdx) => (
                      <span key={sIdx} style={{ 
                        fontSize: '0.7rem', 
                        padding: '0.15rem 0.4rem', 
                        background: 'rgba(255,255,255,0.04)', 
                        borderRadius: '4px',
                        border: '1px solid rgba(255,255,255,0.06)'
                      }}>
                        Set {sIdx+1}: {set.weightKg}kg x {set.reps}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}
