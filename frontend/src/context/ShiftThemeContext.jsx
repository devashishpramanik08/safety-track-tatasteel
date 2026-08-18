/**
 * ShiftThemeContext — Day Shift (06:00-18:00) vs Night Shift (18:00-06:00) Theme Provider
 * Supports automatic time-based switching, manual user override, and localStorage persistence.
 */
import { createContext, useContext, useState, useEffect } from 'react';

const ShiftThemeContext = createContext(null);

export function getAutoShiftTheme() {
  const hour = new Date().getHours();
  return (hour >= 6 && hour < 18) ? 'day' : 'night';
}

export function ShiftThemeProvider({ children }) {
  const [shiftTheme, setShiftTheme] = useState(() => {
    const saved = localStorage.getItem('shiftThemePreference');
    if (saved === 'day' || saved === 'night') return saved;
    return getAutoShiftTheme();
  });

  const [isManual, setIsManual] = useState(() => {
    return !!localStorage.getItem('shiftThemePreference');
  });

  // Apply data-shift attribute to document element for global CSS styling
  useEffect(() => {
    document.documentElement.setAttribute('data-shift', shiftTheme);
    if (shiftTheme === 'night') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [shiftTheme]);

  // Periodic check for auto theme switch if user hasn't set manual preference
  useEffect(() => {
    if (isManual) return;
    const interval = setInterval(() => {
      const autoTheme = getAutoShiftTheme();
      setShiftTheme(autoTheme);
    }, 60000); // check every minute
    return () => clearInterval(interval);
  }, [isManual]);

  const toggleShiftTheme = () => {
    const nextTheme = shiftTheme === 'day' ? 'night' : 'day';
    setShiftTheme(nextTheme);
    setIsManual(true);
    localStorage.setItem('shiftThemePreference', nextTheme);
  };

  const resetToAuto = () => {
    setIsManual(false);
    localStorage.removeItem('shiftThemePreference');
    setShiftTheme(getAutoShiftTheme());
  };

  return (
    <ShiftThemeContext.Provider value={{ shiftTheme, toggleShiftTheme, isManual, resetToAuto }}>
      {children}
    </ShiftThemeContext.Provider>
  );
}

export function useShiftTheme() {
  const ctx = useContext(ShiftThemeContext);
  if (!ctx) throw new Error('useShiftTheme must be used within ShiftThemeProvider');
  return ctx;
}
