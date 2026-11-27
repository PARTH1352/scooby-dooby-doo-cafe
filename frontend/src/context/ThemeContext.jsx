import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext(null);

export const THEMES = [
  { id: 'espresso', label: 'Espresso', badge: 'Warm Café' },
  { id: 'synthwave', label: 'Synthwave', badge: '80s Neon' },
  { id: 'cyberpunk', label: 'Cyberpunk', badge: 'Cyber HUD' }
];

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('scooby_theme');
    return THEMES.some((t) => t.id === saved) ? saved : 'espresso';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('scooby_theme', theme);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, themes: THEMES }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
