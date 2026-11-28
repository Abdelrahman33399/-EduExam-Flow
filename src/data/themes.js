// الاتجاهات الأربعة (الألوان نفسها في styles/themes.css)
export const THEMES = [
  { id: 'raseen', name: 'رصين', desc: 'كحلي وذهبي، رسمي وأكاديمي', swatch: ['#16283F', '#A9822F', '#F6F4EF'], swatchDark: ['#8FB2D6', '#C9A75F', '#0D1520'] },
  { id: 'safaa', name: 'صفاء', desc: 'أخضر مزرق، هادئ ومريح للعين', swatch: ['#0E6E60', '#1F9C86', '#F2F6F6'], swatchDark: ['#57C6AF', '#7FD9C6', '#0A1513'] },
  { id: 'hiss', name: 'حِس', desc: 'بنفسجي حيوي ومنظم', swatch: ['#4438CA', '#E9A227', '#F5F5FD'], swatchDark: ['#9C93FF', '#FFC46B', '#0F0E20'] },
  { id: 'wahaj', name: 'وهج', desc: 'برتقالي دافئ ومشجع', swatch: ['#C2570C', '#17606F', '#FFF8F1'], swatchDark: ['#FF8A3D', '#5CC0D3', '#1A120C'] },
];

export const DEFAULT_THEME = 'safaa';
export const DEFAULT_MODE = 'light';
export const isValidTheme = (id) => THEMES.some((t) => t.id === id);
export const isValidMode = (m) => m === 'light' || m === 'dark';
