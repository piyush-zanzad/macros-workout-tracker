import React from 'react';
import { useApp } from '../context/AppContext';

const THEMES = [
  { id: 'dark-neon', label: 'Dark Neon', color1: '#00f2fe', color2: '#ff007f' },
  { id: 'cyberpunk', label: 'Cyberpunk', color1: '#fed711', color2: '#bc00dd' },
  { id: 'sunset-gym', label: 'Sunset Gym', color1: '#f97316', color2: '#ec4899' },
  { id: 'clean-light', label: 'Clean Light', color1: '#6366f1', color2: '#06b6d4' }
];

export default function ThemeSelector() {
  const { currentUser, changeTheme } = useApp();

  if (!currentUser) return null;

  return (
    <div className="theme-selector-container">
      {THEMES.map((theme) => (
        <button
          key={theme.id}
          className={`theme-btn ${currentUser.theme === theme.id ? 'active' : ''}`}
          style={{
            background: `linear-gradient(135deg, ${theme.color1} 0%, ${theme.color2} 100%)`
          }}
          title={theme.label}
          onClick={() => changeTheme(theme.id)}
        />
      ))}
    </div>
  );
}
