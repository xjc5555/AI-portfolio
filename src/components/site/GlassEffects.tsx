"use client";

import { useEffect, useRef } from "react";

// Red and green encode the horizontal and vertical offsets of the rounded rim.
function rimMap(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) return;
  const pixels = context.createImageData(width, height);
  const radius = Math.min(height / 2, 24);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const dx = x - Math.max(radius, Math.min(x, width - radius));
      const dy = y - Math.max(radius, Math.min(y, height - radius));
      const distance = Math.hypot(dx, dy);
      const depth = Math.min(1, Math.max(0, (radius - distance) / 8));
      const strength = -120 * Math.sin(Math.PI * depth) / Math.max(distance, 1);
      const offset = (y * width + x) * 4;
      pixels.data[offset] = 128 + dx * strength;
      pixels.data[offset + 1] = 128 + dy * strength;
      pixels.data[offset + 3] = 255;
    }
  }
  context.putImageData(pixels, 0, 0);
  return canvas.toDataURL();
}

export function GlassEffects() {
  const filters = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    if ("chrome" in window) {
      filters.current?.querySelectorAll("feImage").forEach((image) => {
        const size = image.id === "glass-round" ? 48 : 160;
        const map = rimMap(size, 48);
        if (map) image.setAttribute("href", map);
      });
      root.classList.add("glass-refraction");
    }

    return () => {
      root.classList.remove("glass-refraction");
    };
  }, []);

  return (
    <svg ref={filters} aria-hidden="true" width="0" height="0" className="pointer-events-none absolute">
      <defs>
        {["pill", "round"].map((shape) => (
          <filter key={shape} id={`rim-${shape}`} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feImage id={`glass-${shape}`} width="100%" height="100%" preserveAspectRatio="none" result="rim" />
            <feDisplacementMap in="SourceGraphic" in2="rim" scale="12" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        ))}
      </defs>
    </svg>
  );
}
