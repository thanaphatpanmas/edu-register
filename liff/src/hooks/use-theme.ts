import * as React from 'react';

export default function useTheme() {
  const [mode, setMode] = React.useState<'dark' | 'light' | null>(null);
  const [isThemeLoaded, setIsThemeLoaded] = React.useState(false);

  React.useEffect(() => {
    const storedTheme = localStorage.getItem('theme') as 'dark' | 'light';
    setMode(storedTheme ?? 'light');
    setIsThemeLoaded(true);
  }, []);

  React.useEffect(() => {
    if (mode) {
      localStorage.setItem('theme', mode);
    }
  }, [mode]);

  function toggleMode() {
    setMode((prevMode) => (prevMode === 'dark' ? 'light' : 'dark'));
  }

  return { mode, toggleMode, isThemeLoaded };
}
