import React, { useState, useEffect, useRef } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Auth from './components/Auth';
import ThemeSelector from './components/ThemeSelector';
import CalendarView from './components/CalendarView';
import GymGatekeeper from './components/GymGatekeeper';
import MacroTracker from './components/MacroTracker';
import WorkoutLogger from './components/WorkoutLogger';
import Analytics from './components/Analytics';
import { LogOut, Dumbbell, Activity, CalendarDays } from 'lucide-react';
import gsap from 'gsap';
import { Analytics as VercelAnalytics } from '@vercel/analytics/react';

// Style imports
import './styles/theme.css';
import './styles/index.css';
import './styles/components.css';

function MainDashboard() {
  const { currentUser, logout, getLogForDate } = useApp();
  const [selectedDate, setSelectedDate] = useState(() => {
    // Default to today in YYYY-MM-DD local timezone
    return new Date().toISOString().split('T')[0];
  });

  const log = getLogForDate(selectedDate);
  
  const dashboardRef = useRef(null);

  // Stagger entry animations for the dashboard panels on mount
  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      
      tl.fromTo(".dash-header", 
        { opacity: 0, y: -20 },
        { opacity: 1, y: 0, duration: 0.6 }
      )
      .fromTo(".glass-card", 
        { opacity: 0, y: 30, scale: 0.98 },
        { opacity: 1, y: 0, scale: 1, duration: 0.6, stagger: 0.1 },
        "-=0.4"
      );
    }, dashboardRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={dashboardRef} className="app-container" style={{ minHeight: '100vh' }}>
      
      {/* Header Panel */}
      <header className="dash-header glass-card flex-between" style={{ marginBottom: '1.5rem', padding: '1rem 1.5rem', opacity: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div className="flex-center" style={{ 
            background: 'var(--accent-gradient)', 
            width: '40px', 
            height: '40px', 
            borderRadius: '10px',
            boxShadow: 'var(--accent-glow)'
          }}>
            <Activity size={22} color="var(--text-accent)" />
          </div>
          <div>
            <h1 className="text-glow" style={{ fontSize: '1.25rem', color: 'var(--accent-color)', fontWeight: '800' }}>
              FLEXTRACK
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.75rem' }}>
              Welcome back, <strong style={{ color: 'var(--text-primary)' }}>{currentUser.name}</strong>!
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <ThemeSelector />
          <button 
            className="btn-secondary" 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.4rem', 
              padding: '0.5rem 0.8rem',
              fontSize: '0.85rem' 
            }}
            onClick={logout}
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      {/* Grid Dashboard */}
      <main className="grid-dashboard">
        
        {/* LEFT COLUMN: Calendar, Gatekeeper & Macros */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <CalendarView selectedDate={selectedDate} setSelectedDate={setSelectedDate} />
          
          <GymGatekeeper selectedDate={selectedDate}>
            <MacroTracker selectedDate={selectedDate} />
          </GymGatekeeper>
        </div>

        {/* RIGHT COLUMN: Gym Exercise Logging & Analytics */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {log.attendedGym && (
            <WorkoutLogger selectedDate={selectedDate} />
          )}
          <Analytics selectedDate={selectedDate} />
        </div>

      </main>
      
      <footer style={{ 
        textAlign: 'right', 
        fontSize: '0.75rem', 
        color: 'var(--text-secondary)', 
        marginTop: '2rem', 
        opacity: 0.65,
        paddingBottom: '1rem'
      }}>
        Created by <span style={{ color: 'var(--accent-color)', fontWeight: 'bold', textShadow: 'var(--accent-glow)' }}>Piyush</span>
      </footer>
    </div>
  );
}

export default function AppWrapper() {
  return (
    <AppProvider>
      <App />
      <VercelAnalytics />
    </AppProvider>
  );
}

function App() {
  const { currentUser } = useApp();

  if (!currentUser) {
    return <Auth />;
  }

  return <MainDashboard />;
}
