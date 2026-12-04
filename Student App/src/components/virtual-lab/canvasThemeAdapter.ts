/**
 * canvasThemeAdapter.ts
 * Contrast-aware CanvasRenderingContext2D theme proxy so all 30+ preset & AI simulations
 * render with crisp legibility in both Light Studio (#F8FAFC) and Dark Lab (#020617) modes.
 */

export type CanvasThemeMode = "light" | "dark";

interface RGB {
  r: number;
  g: number;
  b: number;
  a?: number;
}

const NAMED_COLORS: Record<string, RGB> = {
  white: { r: 255, g: 255, b: 255 },
  black: { r: 0, g: 0, b: 0 },
  cyan: { r: 0, g: 255, b: 255 },
  aqua: { r: 0, g: 255, b: 255 },
  yellow: { r: 255, g: 255, b: 0 },
  lime: { r: 0, g: 255, b: 0 },
};

function parseColor(input: string): RGB | null {
  const s = input.trim().toLowerCase();
  if (NAMED_COLORS[s]) return NAMED_COLORS[s];

  if (s.startsWith("#")) {
    const hex = s.slice(1);
    if (hex.length === 3) {
      return {
        r: parseInt(hex[0] + hex[0], 16),
        g: parseInt(hex[1] + hex[1], 16),
        b: parseInt(hex[2] + hex[2], 16),
      };
    }
    if (hex.length === 6 || hex.length === 8) {
      return {
        r: parseInt(hex.slice(0, 2), 16),
        g: parseInt(hex.slice(2, 4), 16),
        b: parseInt(hex.slice(4, 6), 16),
        a: hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : undefined,
      };
    }
    return null;
  }

  const rgbMatch = s.match(
    /^rgba?\(\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)(?:\s*,\s*(\d+(?:\.\d+)?))?\s*\)$/
  );
  if (rgbMatch) {
    return {
      r: Number(rgbMatch[1]),
      g: Number(rgbMatch[2]),
      b: Number(rgbMatch[3]),
      a: rgbMatch[4] !== undefined ? Number(rgbMatch[4]) : undefined,
    };
  }

  return null;
}

function formatColor(r: number, g: number, b: number, a?: number): string {
  if (a !== undefined && a < 1) {
    return `rgba(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)}, ${Number(a.toFixed(3))})`;
  }
  return `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;
}

/**
 * Deterministically adapts dark-canvas simulation colors to high-contrast Light Studio colors.
 */
export function adaptColorForLightCanvas<T>(value: T): T {
  if (typeof value !== "string") return value;
  const parsed = parseColor(value);
  if (!parsed) return value;

  const { r, g, b, a } = parsed;
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  const maxC = Math.max(r, g, b);
  const minC = Math.min(r, g, b);
  const saturation = maxC === 0 ? 0 : (maxC - minC) / maxC;

  // 1. Dark background box fills -> clean white/slate paper fills
  if (lum < 0.18 && saturation < 0.5) {
    return formatColor(248, 250, 252, a) as unknown as T;
  }

  // 2. Near-white / very light gray text & axes -> crisp dark slate ink (#0F172A / #334155)
  if (lum > 0.78 && saturation < 0.25) {
    return formatColor(15, 23, 42, a) as unknown as T;
  }

  // 3. Muted slate labels (#94a3b8, #cbd5e1) -> readable slate-600 (#475569)
  if (lum >= 0.55 && lum <= 0.78 && saturation < 0.25) {
    return formatColor(71, 85, 105, a) as unknown as T;
  }

  // 4. Bright neon strokes (cyan, yellow, light green) -> deeper textbook contrast
  if (lum > 0.65 && saturation >= 0.25) {
    // Cyan / Sky -> Cobalt Blue (#2563EB)
    if (b > r + 40 && g > 140) {
      return formatColor(37, 99, 235, a) as unknown as T;
    }
    // Yellow / Gold -> Deep Amber (#D97706)
    if (r > 180 && g > 160 && b < 130) {
      return formatColor(217, 119, 6, a) as unknown as T;
    }
    // Bright Green -> Emerald-600 (#16A34A)
    if (g > r + 35 && g > b + 20) {
      return formatColor(22, 163, 74, a) as unknown as T;
    }
    // Generic bright pastel -> darken by 38% for paper contrast
    return formatColor(r * 0.62, g * 0.62, b * 0.62, a) as unknown as T;
  }

  return value;
}

function wrapGradient(gradient: CanvasGradient): CanvasGradient {
  return new Proxy(gradient, {
    get(target, prop, receiver) {
      if (prop === "addColorStop") {
        return (offset: number, color: string) =>
          target.addColorStop(offset, adaptColorForLightCanvas(color));
      }
      const val = Reflect.get(target, prop, receiver);
      return typeof val === "function" ? val.bind(target) : val;
    },
  });
}

/**
 * Returns a contrast-safe CanvasRenderingContext2D proxy when `theme === "light"`,
 * or the raw context untouched when `theme === "dark"`.
 */
export function createThemedCanvasContext(
  ctx: CanvasRenderingContext2D,
  theme: CanvasThemeMode
): CanvasRenderingContext2D {
  if (theme === "dark") return ctx;

  return new Proxy(ctx, {
    set(target, prop, value) {
      if (prop === "fillStyle" || prop === "strokeStyle" || prop === "shadowColor") {
        return Reflect.set(target, prop, adaptColorForLightCanvas(value));
      }
      return Reflect.set(target, prop, value);
    },
    get(target, prop) {
      if (prop === "createLinearGradient" || prop === "createRadialGradient" || prop === "createConicGradient") {
        return (...args: any[]) => {
          const fn = (target as any)[prop] as (...a: any[]) => CanvasGradient;
          return wrapGradient(fn.apply(target, args));
        };
      }
      const val = Reflect.get(target, prop, target);
      return typeof val === "function" ? val.bind(target) : val;
    },
  });
}
