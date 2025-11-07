import { useEffect } from 'react';
import { useCourseStore } from '@/store/useCourseStore';

// Convert HSL string to hex color for meta tag
function hslToHex(hsl: string): string {
  // Parse HSL string like "210 70% 55%" or "hsl(210, 70%, 55%)"
  const matches = hsl.match(/(\d+)\s+(\d+)%\s+(\d+)%/);
  if (!matches) return '#f5f1e8'; // Default off-white fallback
  
  const h = parseInt(matches[1]) / 360;
  const s = parseInt(matches[2]) / 100;
  const l = parseInt(matches[3]) / 100;
  
  let r, g, b;
  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1/3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1/3);
  }
  
  const toHex = (x: number) => {
    const hex = Math.round(x * 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function useThemeColor() {
  const { currentCourseColor } = useCourseStore();

  useEffect(() => {
    // Get the theme color - either course color or default off-white from design system
    const themeColor = currentCourseColor || '40 25% 94%'; // --background from index.css
    const hexColor = hslToHex(themeColor);
    
    // Update theme-color meta tag for browser UI theming
    let metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (!metaThemeColor) {
      metaThemeColor = document.createElement('meta');
      metaThemeColor.setAttribute('name', 'theme-color');
      document.head.appendChild(metaThemeColor);
    }
    metaThemeColor.setAttribute('content', hexColor);
    
    // Update root background color for consistent theming
    document.documentElement.style.backgroundColor = `hsl(${themeColor})`;
    
    console.log('🎨 Theme color updated:', hexColor, `hsl(${themeColor})`);
  }, [currentCourseColor]);

  return { currentCourseColor };
}
