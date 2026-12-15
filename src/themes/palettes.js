export const DEFAULT_THEME_ID = 'morning-tide';

export const THEMES = [
  {
    id: 'morning-tide',
    name: 'Morning Tide',
    description: 'Cool sea-glass paper with calm slate ink',
    isDark: false,
    vars: {
      '--bg-primary': '#F2F6F7',
      '--bg-card': '#FFFFFF',
      '--bg-subtle': '#E6EFF1',
      '--text-primary': '#1C2730',
      '--text-muted': '#5C6D78',
      '--accent': '#4A7B82',
      '--accent-soft': '#DCE9EB',
      '--border': '#D9E4E7',
    },
  },
  {
    id: 'warm-pebble',
    name: 'Warm Pebble',
    description: 'Soft linen paper with sage moss accents',
    isDark: false,
    vars: {
      '--bg-primary': '#F7F5F0',
      '--bg-card': '#FFFFFF',
      '--bg-subtle': '#EFECE4',
      '--text-primary': '#232220',
      '--text-muted': '#68655E',
      '--accent': '#6B7F6A',
      '--accent-soft': '#E2E8E1',
      '--border': '#E3DFD5',
    },
  },
  {
    id: 'matcha-mist',
    name: 'Matcha Mist',
    description: 'Botanical cream-green with crisp forest ink',
    isDark: false,
    vars: {
      '--bg-primary': '#F2F6F2',
      '--bg-card': '#FFFFFF',
      '--bg-subtle': '#E4EDE5',
      '--text-primary': '#1E2B22',
      '--text-muted': '#566B5D',
      '--accent': '#5A8266',
      '--accent-soft': '#DCE8DF',
      '--border': '#D7E3DA',
    },
  },
  {
    id: 'terracotta-clay',
    name: 'Terracotta Clay',
    description: 'Sunbaked plaster with warm sienna highlights',
    isDark: false,
    vars: {
      '--bg-primary': '#F8F2EE',
      '--bg-card': '#FFFDFB',
      '--bg-subtle': '#EFE4DD',
      '--text-primary': '#2D211B',
      '--text-muted': '#756157',
      '--accent': '#B86B52',
      '--accent-soft': '#F0DFD8',
      '--border': '#E6D8D0',
    },
  },
  {
    id: 'lavender-dusk',
    name: 'Lavender Dusk',
    description: 'Twilight stationery with muted plum accents',
    isDark: false,
    vars: {
      '--bg-primary': '#F5F3F8',
      '--bg-card': '#FFFFFF',
      '--bg-subtle': '#EAE6F0',
      '--text-primary': '#25212E',
      '--text-muted': '#676075',
      '--accent': '#7B689E',
      '--accent-soft': '#E6E0F0',
      '--border': '#DFDAE8',
    },
  },
  {
    id: 'deep-ocean',
    name: 'Deep Ocean',
    description: 'Low-glare midnight ink with soft seafoam',
    isDark: true,
    vars: {
      '--bg-primary': '#14181B',
      '--bg-card': '#1E2429',
      '--bg-subtle': '#272F36',
      '--text-primary': '#EAEFF2',
      '--text-muted': '#98A6B0',
      '--accent': '#74AEB5',
      '--accent-soft': '#24383C',
      '--border': '#2E3840',
    },
  },
];

export function getThemeById(themeId) {
  return THEMES.find((t) => t.id === themeId) || THEMES[0];
}

export function applyThemeToDocument(themeId) {
  const theme = getThemeById(themeId);
  if (typeof document === 'undefined') return theme;

  const root = document.documentElement;
  Object.entries(theme.vars).forEach(([key, value]) => {
    root.style.setProperty(key, value);
  });

  root.style.colorScheme = theme.isDark ? 'dark' : 'light';
  root.dataset.theme = theme.id;

  const metaThemeColor = document.querySelector('meta[name="theme-color"]');
  if (metaThemeColor) {
    metaThemeColor.setAttribute('content', theme.vars['--bg-primary']);
  }

  return theme;
}
