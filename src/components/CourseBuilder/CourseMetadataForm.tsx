import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useBuilder } from './BuilderContext';
import { useEffect, useMemo } from 'react';
import { Palette } from 'lucide-react';

export default function CourseMetadataForm() {
  const { state, updateMetadata } = useBuilder();

  // Convert HSL to Hex for color picker
  const hslToHex = (hsl: string): string => {
    const match = hsl.match(/(\d+)\s+(\d+)%\s+(\d+)%/);
    if (!match) return '#dddddd';
    
    const h = parseInt(match[1]) / 360;
    const s = parseInt(match[2]) / 100;
    const l = parseInt(match[3]) / 100;
    
    const hueToRgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    };
    
    let r, g, b;
    if (s === 0) {
      r = g = b = l;
    } else {
      const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      const p = 2 * l - q;
      r = hueToRgb(p, q, h + 1/3);
      g = hueToRgb(p, q, h);
      b = hueToRgb(p, q, h - 1/3);
    }
    
    const toHex = (x: number) => {
      const hex = Math.round(x * 255).toString(16);
      return hex.length === 1 ? '0' + hex : hex;
    };
    
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  };

  // Convert HSL to RGB
  const hslToRgb = (hsl: string): { r: number, g: number, b: number } => {
    const match = hsl.match(/(\d+)\s+(\d+)%\s+(\d+)%/);
    if (!match) return { r: 221, g: 221, b: 221 };
    
    const h = parseInt(match[1]) / 360;
    const s = parseInt(match[2]) / 100;
    const l = parseInt(match[3]) / 100;
    
    const hueToRgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    };
    
    let r, g, b;
    if (s === 0) {
      r = g = b = l;
    } else {
      const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      const p = 2 * l - q;
      r = hueToRgb(p, q, h + 1/3);
      g = hueToRgb(p, q, h);
      b = hueToRgb(p, q, h - 1/3);
    }
    
    return {
      r: Math.round(r * 255),
      g: Math.round(g * 255),
      b: Math.round(b * 255)
    };
  };

  // Convert HEX to HSL
  const hexToHsl = (hex: string): string => {
    const r = parseInt(hex.slice(1, 3), 16) / 255;
    const g = parseInt(hex.slice(3, 5), 16) / 255;
    const b = parseInt(hex.slice(5, 7), 16) / 255;
    
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0, s = 0, l = (max + min) / 2;

    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
        case g: h = ((b - r) / d + 2) / 6; break;
        case b: h = ((r - g) / d + 4) / 6; break;
      }
    }
    
    return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
  };

  // Get current values
  const currentHex = useMemo(() => hslToHex(state.metadata.themeColor), [state.metadata.themeColor]);
  const currentRgb = useMemo(() => hslToRgb(state.metadata.themeColor), [state.metadata.themeColor]);

  // Auto-generate slug from title
  useEffect(() => {
    if (state.metadata.title && !state.metadata.slug) {
      const generatedSlug = state.metadata.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      updateMetadata({ slug: generatedSlug });
    }
  }, [state.metadata.title]);

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="title">Course Title *</Label>
        <Input
          id="title"
          placeholder="e.g., Advanced Web Development"
          value={state.metadata.title}
          onChange={(e) => updateMetadata({ title: e.target.value })}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="slug">Course URL *</Label>
        <Input
          id="slug"
          placeholder="Auto-generated from title"
          value={state.metadata.slug}
          onChange={(e) => updateMetadata({ slug: e.target.value })}
        />
        <p className="text-xs text-foreground/60">
          This will be used in the URL: /courses/{state.metadata.slug || 'your-url'}
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="summary">Course Description</Label>
        <Textarea
          id="summary"
          placeholder="Describe what students will learn in this course..."
          value={state.metadata.summary}
          onChange={(e) => updateMetadata({ summary: e.target.value })}
          rows={3}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="heroImage">Hero Image URL</Label>
        <Input
          id="heroImage"
          placeholder="https://example.com/image.jpg"
          value={state.metadata.heroImage}
          onChange={(e) => updateMetadata({ heroImage: e.target.value })}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="themeColor" className="flex items-center gap-2">
          <Palette className="w-4 h-4" />
          Theme Color
        </Label>
        <div className="flex gap-2 items-center">
          <input
            type="color"
            id="themeColorPicker"
            value={currentHex}
            className="w-12 h-10 rounded cursor-pointer border border-border"
            onChange={(e) => {
              const hsl = hexToHsl(e.target.value);
              updateMetadata({ themeColor: hsl });
            }}
          />
          <div className="flex-1 space-y-1">
            <Input
              id="themeColor"
              placeholder="#D6C7BC"
              value={currentHex.toUpperCase()}
              onChange={(e) => {
                const hex = e.target.value;
                if (/^#[0-9A-F]{6}$/i.test(hex)) {
                  const hsl = hexToHsl(hex);
                  updateMetadata({ themeColor: hsl });
                }
              }}
            />
            <div className="flex items-center gap-2 text-xs text-foreground/60">
              <span className="font-mono">HEX: {currentHex.toUpperCase()}</span>
              <span>•</span>
              <span className="font-mono">RGB: {currentRgb.r}, {currentRgb.g}, {currentRgb.b}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
