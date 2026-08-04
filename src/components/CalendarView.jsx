import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import gsap from 'gsap';

export default function CalendarView({ selectedDate, setSelectedDate }) {
  const { dailyLogs, currentUser } = useApp();
  
  // Parse initial selectedDate (format: YYYY-MM-DD)
  const [currentYear, setCurrentYear] = useState(() => {
    const d = new Date(selectedDate);
    return isNaN(d.getTime()) ? new Date().getFullYear() : d.getFullYear();
  });
  
  const [currentMonth, setCurrentMonth] = useState(() => {
    const d = new Date(selectedDate);
    return isNaN(d.getTime()) ? new Date().getMonth() : d.getMonth();
  });

  const gridRef = useRef(null);

  // Constants
  const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const YEARS = [];
  const startYear = 2020;
  const endYear = 2035;
  for (let y = startYear; y <= endYear; y++) {
    YEARS.push(y);
  }

  // Animate calendar cells when month changes
  useEffect(() => {
    if (!gridRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(gridRef.current.children,
        { opacity: 0, scale: 0.8, y: 10 },
        { opacity: 1, scale: 1, y: 0, duration: 0.35, stagger: 0.01, ease: "power2.out" }
      );
    }, gridRef);
    return () => ctx.revert();
  }, [currentMonth, currentYear]);

  // Calculations for calendar grid
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay();
  
  const prevMonthDays = new Date(currentYear, currentMonth, 0).getDate();
  
  const days = [];

  // Previous month padding days
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    const dayVal = prevMonthDays - i;
    const m = currentMonth === 0 ? 11 : currentMonth - 1;
    const y = currentMonth === 0 ? currentYear - 1 : currentYear;
    days.push({
      day: dayVal,
      month: m,
      year: y,
      isCurrentMonth: false
    });
  }

  // Current month days
  for (let i = 1; i <= daysInMonth; i++) {
    days.push({
      day: i,
      month: currentMonth,
      year: currentYear,
      isCurrentMonth: true
    });
  }

  // Next month padding days (fill up to complete the grid of 6 weeks * 7 days = 42 cells or to clean multiples)
  const remainingCells = 42 - days.length;
  for (let i = 1; i <= remainingCells; i++) {
    const m = currentMonth === 11 ? 0 : currentMonth + 1;
    const y = currentMonth === 11 ? currentYear + 1 : currentYear;
    days.push({
      day: i,
      month: m,
      year: y,
      isCurrentMonth: false
    });
  }

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(prev => prev - 1);
    } else {
      setCurrentMonth(prev => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(prev => prev + 1);
    } else {
      setCurrentMonth(prev => prev + 1);
    }
  };

  const isFutureDay = (dayObj) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const cellDate = new Date(dayObj.year, dayObj.month, dayObj.day);
    return cellDate > today;
  };

  const handleSelectDay = (dayObj) => {
    if (isFutureDay(dayObj)) return; // Restrict selecting upcoming days
    const formattedMonth = String(dayObj.month + 1).padStart(2, '0');
    const formattedDay = String(dayObj.day).padStart(2, '0');
    const dateStr = `${dayObj.year}-${formattedMonth}-${formattedDay}`;
    setSelectedDate(dateStr);
  };

  // Helper to check if a specific day went to the gym
  const hasGymAttendanceObj = (dayObj) => {
    if (!currentUser) return false;
    const formattedMonth = String(dayObj.month + 1).padStart(2, '0');
    const formattedDay = String(dayObj.day).padStart(2, '0');
    const dateStr = `${dayObj.year}-${formattedMonth}-${formattedDay}`;
    
    const userLogs = dailyLogs[currentUser.id] || {};
    const log = userLogs[dateStr];
    return log && log.attendedGym;
  };

  const isSelectedObj = (dayObj) => {
    const formattedMonth = String(dayObj.month + 1).padStart(2, '0');
    const formattedDay = String(dayObj.day).padStart(2, '0');
    const dateStr = `${dayObj.year}-${formattedMonth}-${formattedDay}`;
    return dateStr === selectedDate;
  };

  return (
    <div className="glass-card calendar-widget">
      <div className="calendar-header">
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <select 
            className="form-input" 
            style={{ 
              padding: '0.35rem 1.8rem 0.35rem 0.6rem', 
              fontSize: '0.95rem', 
              background: 'var(--input-bg)', 
              borderColor: 'var(--border-color)',
              fontWeight: '700',
              color: 'var(--accent-color)',
              cursor: 'pointer',
              borderRadius: '8px',
              outline: 'none',
              appearance: 'none',
              backgroundImage: 'url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%23a0a0ba\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3e%3cpolyline points=\'6 9 12 15 18 9\'%3e%3c/polyline%3e%3c/svg%3e")',
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'right 0.5rem center',
              backgroundSize: '1em'
            }}
            value={currentMonth}
            onChange={(e) => setCurrentMonth(Number(e.target.value))}
          >
            {MONTHS.map((m, idx) => (
              <option key={m} value={idx} style={{ background: 'var(--bg-app)', color: 'var(--text-primary)' }}>
                {m}
              </option>
            ))}
          </select>

          <select 
            className="form-input" 
            style={{ 
              padding: '0.35rem 1.8rem 0.35rem 0.6rem', 
              fontSize: '0.95rem', 
              background: 'var(--input-bg)', 
              borderColor: 'var(--border-color)',
              fontWeight: '700',
              color: 'var(--accent-color)',
              cursor: 'pointer',
              borderRadius: '8px',
              outline: 'none',
              appearance: 'none',
              backgroundImage: 'url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%23a0a0ba\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3e%3cpolyline points=\'6 9 12 15 18 9\'%3e%3c/polyline%3e%3c/svg%3e")',
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'right 0.5rem center',
              backgroundSize: '1em'
            }}
            value={currentYear}
            onChange={(e) => setCurrentYear(Number(e.target.value))}
          >
            {YEARS.map(y => (
              <option key={y} value={y} style={{ background: 'var(--bg-app)', color: 'var(--text-primary)' }}>
                {y}
              </option>
            ))}
          </select>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="btn-secondary" style={{ padding: '0.4rem' }} onClick={handlePrevMonth}>
            <ChevronLeft size={18} />
          </button>
          <button className="btn-secondary" style={{ padding: '0.4rem' }} onClick={handleNextMonth}>
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div className="calendar-grid">
        {WEEKDAYS.map(day => (
          <div key={day} className="calendar-day-label">{day}</div>
        ))}
      </div>

      <div ref={gridRef} className="calendar-grid" style={{ marginTop: '0.25rem' }}>
        {days.map((dayObj, index) => {
          const isSelected = isSelectedObj(dayObj);
          const hasGym = hasGymAttendanceObj(dayObj);
          const isFuture = isFutureDay(dayObj);
          return (
            <div
              key={index}
              className={`calendar-day ${dayObj.isCurrentMonth ? 'current-month' : 'other-month'} ${isSelected ? 'selected' : ''}`}
              style={{
                position: 'relative',
                ...(isFuture ? { opacity: 0.18, cursor: 'not-allowed', pointerEvents: 'none' } : {})
              }}
              onClick={() => handleSelectDay(dayObj)}
            >
              <span style={{ transform: !isFuture ? 'translateY(-4px)' : 'none', fontSize: '0.85rem' }}>{dayObj.day}</span>
              {!isFuture && (
                <span style={{ 
                  position: 'absolute', 
                  bottom: '2px', 
                  fontSize: '0.7rem', 
                  fontWeight: '800',
                  lineHeight: 1,
                  color: hasGym ? 'var(--success-color)' : 'var(--error-color)',
                  textShadow: hasGym ? 'var(--success-glow)' : 'var(--error-glow)'
                }}>
                  {hasGym ? '✓' : '✗'}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
