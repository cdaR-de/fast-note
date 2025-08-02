import { writable, type Writable } from 'svelte/store';

// Theme store
export const isDark: Writable<boolean> = writable(false);

export const themeStore = {
  // Load theme from localStorage
  async loadTheme(): Promise<void> {
    try {
      if (typeof window !== 'undefined') {
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme) {
          const isDarkTheme = savedTheme === 'dark';
          isDark.set(isDarkTheme);
          document.documentElement.classList.toggle('dark', isDarkTheme);
        } else {
          // Default to system preference
          const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
          isDark.set(prefersDark);
          document.documentElement.classList.toggle('dark', prefersDark);
        }
      }
    } catch (error) {
      console.error('Error loading theme:', error);
    }
  },

  // Toggle theme
  async toggle(): Promise<void> {
    let newValue: boolean;
    isDark.update((current: boolean) => {
      newValue = !current;
      this.saveTheme(newValue);
      return newValue;
    });
    
    // Apply theme to document
    document.documentElement.classList.toggle('dark', newValue);
  },

  // Save theme to localStorage
  async saveTheme(isDarkTheme: boolean): Promise<void> {
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem('theme', isDarkTheme ? 'dark' : 'light');
      }
    } catch (error) {
      console.error('Error saving theme:', error);
    }
  },

  // Set specific theme
  async setTheme(dark: boolean): Promise<void> {
    isDark.set(dark);
    document.documentElement.classList.toggle('dark', dark);
    await this.saveTheme(dark);
  }
}; 