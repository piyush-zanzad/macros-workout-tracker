import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Dumbbell, Plus, Trash2, ListPlus } from 'lucide-react';
import gsap from 'gsap';

const PRESET_EXERCISES = [
  'Bench Press', 'Squats', 'Deadlift', 'Overhead Press',
  'Pull-ups', 'Barbell Row', 'Dumbbell Bicep Curls', 
  'Triceps Pushdowns', 'Lateral Raises', 'Leg Press'
];

export default function WorkoutLogger({ selectedDate }) {
  const { 
    getLogForDate, 
    addExercise, 
    addSetToExercise, 
    updateSet, 
    removeSet, 
    removeExercise 
  } = useApp();

  const log = getLogForDate(selectedDate);
  const [newExerciseName, setNewExerciseName] = useState('');
  const [showPresets, setShowPresets] = useState(false);

  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(containerRef.current.children,
        { opacity: 0, y: 15 },
        { opacity: 1, y: 0, duration: 0.4, stagger: 0.08, ease: "power2.out" }
      );
    }, containerRef);
    return () => ctx.revert();
  }, [selectedDate, log.exercises.length]);

  const handleAddExerciseSubmit = (e) => {
    e.preventDefault();
    if (!newExerciseName.trim()) return;
    addExercise(selectedDate, newExerciseName.trim());
    setNewExerciseName('');
    setShowPresets(false);
  };

  const handleSelectPreset = (preset) => {
    addExercise(selectedDate, preset);
    setShowPresets(false);
  };

  return (
    <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Title Header */}
      <div className="flex-between" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Dumbbell size={20} color="var(--accent-color)" className="text-glow" />
          <h3 style={{ fontSize: '1.15rem' }}>Record Today's Lift</h3>
        </div>
        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
          {log.exercises.length} exercise(s) logged
        </span>
      </div>

      {/* Add Exercise form */}
      <div>
        <form onSubmit={handleAddExerciseSubmit} style={{ display: 'flex', gap: '0.5rem', position: 'relative' }}>
          <input
            type="text"
            className="form-input"
            placeholder="Exercise name (e.g. Incline Flyes)"
            style={{ flex: 1 }}
            value={newExerciseName}
            onChange={(e) => setNewExerciseName(e.target.value)}
            onFocus={() => setShowPresets(true)}
          />
          <button type="submit" className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <Plus size={18} />
            <span>Add</span>
          </button>

          {/* Preset list popup */}
          {showPresets && (
            <div className="search-results" style={{ width: '100%', top: '48px' }}>
              <div style={{ padding: '0.5rem 0.75rem', fontSize: '0.75rem', color: 'var(--text-secondary)', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'between', alignItems: 'center' }}>
                <span>Quick Preset Exercises</span>
                <button 
                  type="button" 
                  style={{ background: 'transparent', border: 'none', color: 'var(--accent-secondary)', cursor: 'pointer', marginLeft: 'auto', fontWeight: 'bold' }}
                  onClick={() => setShowPresets(false)}
                >
                  Close
                </button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.25rem', padding: '0.25rem' }}>
                {PRESET_EXERCISES.map(preset => (
                  <div
                    key={preset}
                    className="search-item"
                    style={{ padding: '0.5rem 0.75rem', fontSize: '0.85rem', borderRadius: '4px' }}
                    onClick={() => handleSelectPreset(preset)}
                  >
                    {preset}
                  </div>
                ))}
              </div>
            </div>
          )}
        </form>
      </div>

      {/* Exercises list */}
      <div ref={containerRef} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {log.exercises.length === 0 ? (
          <div className="flex-center" style={{ flexDirection: 'column', color: 'var(--text-secondary)', padding: '2.5rem 1rem', border: '1px dashed var(--border-color)', borderRadius: '12px', textAlign: 'center' }}>
            <ListPlus size={36} style={{ opacity: 0.3, marginBottom: '0.5rem' }} />
            <p style={{ fontSize: '0.9rem' }}>No lifts recorded for this day yet.</p>
            <p style={{ fontSize: '0.78rem', marginTop: '0.25rem' }}>Type or select a preset exercise above to begin.</p>
          </div>
        ) : (
          log.exercises.map((ex) => (
            <div key={ex.id} className="glass-card" style={{ background: 'rgba(255, 255, 255, 0.01)', padding: '1rem', border: '1px solid rgba(255, 255, 255, 0.04)' }}>
              
              {/* Exercise Card Title */}
              <div className="flex-between" style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.05)', paddingBottom: '0.5rem', marginBottom: '0.75rem' }}>
                <span style={{ fontWeight: '700', fontSize: '1rem', color: 'var(--accent-color)' }}>{ex.name}</span>
                <button 
                  className="btn-secondary" 
                  style={{ border: 'none', padding: '0.25rem', color: 'var(--text-secondary)' }}
                  onClick={() => removeExercise(selectedDate, ex.id)}
                >
                  <Trash2 size={16} />
                </button>
              </div>

              {/* Sets Table */}
              <table className="sets-table">
                <thead>
                  <tr>
                    <th style={{ width: '15%' }}>Set</th>
                    <th style={{ width: '35%', textAlign: 'center' }}>Weight (kg)</th>
                    <th style={{ width: '35%', textAlign: 'center' }}>Reps</th>
                    <th style={{ width: '15%', textAlign: 'center' }}>Del</th>
                  </tr>
                </thead>
                <tbody>
                  {ex.sets.map((set, index) => (
                    <tr key={index}>
                      <td style={{ fontWeight: '600', color: 'var(--text-secondary)' }}>{index + 1}</td>
                      <td style={{ textAlign: 'center' }}>
                        <input
                          type="number"
                          className="set-input-small"
                          value={set.weightKg}
                          onChange={(e) => updateSet(selectedDate, ex.id, index, { ...set, weightKg: e.target.value })}
                        />
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <input
                          type="number"
                          className="set-input-small"
                          value={set.reps}
                          onChange={(e) => updateSet(selectedDate, ex.id, index, { ...set, reps: e.target.value })}
                        />
                      </td>
                      <td style={{ textAlign: 'center' }}>
                        <button
                          className="btn-secondary"
                          style={{ border: 'none', padding: '0.2rem', color: 'var(--text-secondary)' }}
                          onClick={() => removeSet(selectedDate, ex.id, index)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Add Set Button */}
              <button 
                className="btn-secondary" 
                style={{ width: '100%', padding: '0.4rem', fontSize: '0.8rem', marginTop: '0.75rem', borderStyle: 'dashed' }}
                onClick={() => addSetToExercise(selectedDate, ex.id)}
              >
                + Add Set
              </button>

            </div>
          ))
        )}
      </div>

    </div>
  );
}
