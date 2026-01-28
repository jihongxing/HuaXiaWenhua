import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Theme = 'light' | 'dark' | 'system';
type FontSize = 'small' | 'normal' | 'large' | 'xlarge';
type Language = 'zh-CN' | 'en' | 'hi' | 'es' | 'fr';

interface SettingsState {
  theme: Theme;
  fontSize: FontSize;
  language: Language;
  
  setTheme: (theme: Theme) => void;
  setFontSize: (fontSize: FontSize) => void;
  setLanguage: (language: Language) => void;
}

// Apply theme to document
const applyTheme = (theme: Theme) => {
  const root = document.documentElement;
  
  if (theme === 'system') {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    root.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
    root.classList.toggle('dark', prefersDark);
  } else {
    root.setAttribute('data-theme', theme);
    root.classList.toggle('dark', theme === 'dark');
  }
};

// Apply font size to document
const applyFontSize = (fontSize: FontSize) => {
  document.documentElement.setAttribute('data-font-size', fontSize);
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      theme: 'system',
      fontSize: 'normal',
      language: 'zh-CN',

      setTheme: (theme) => {
        applyTheme(theme);
        set({ theme });
      },

      setFontSize: (fontSize) => {
        applyFontSize(fontSize);
        set({ fontSize });
      },

      setLanguage: (language) => {
        set({ language });
      },
    }),
    {
      name: 'settings-storage',
      onRehydrateStorage: () => (state) => {
        // Apply settings on rehydration
        if (state) {
          applyTheme(state.theme);
          applyFontSize(state.fontSize);
        }
      },
    }
  )
);

// Listen for system theme changes
if (typeof window !== 'undefined') {
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    const { theme } = useSettingsStore.getState();
    if (theme === 'system') {
      applyTheme('system');
    }
  });
}
