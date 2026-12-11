"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import type { HeroPortraitMood } from "@/components/home/HeroStage";

export interface HeroImpulse {
  x: number;
  y: number;
  strength: number;
  id: number;
}

interface HeroLiquidSilkProps {
  sectionRef: RefObject<HTMLElement | null>;
  portraitMood: HeroPortraitMood;
  portraitFocused: boolean;
  ctaActive: boolean;
  ctaAnchor: { x: number; y: number } | null;
  impulse: HeroImpulse | null;
}

const VERTEX_SHADER = `
attribute vec2 aPos;
varying vec2 vUv;

void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

varying vec2 vUv;

uniform vec2 uResolution;
uniform float uTime;
uniform float uDark;
uniform vec2 uPointer;
uniform vec2 uPointerVel;
uniform float uPointerActive;
uniform float uScroll;
uniform float uScrollVel;
uniform float uMoodComic;
uniform float uMoodReal;
uniform float uPortraitFocus;
uniform vec2 uCtaPos;
uniform float uCtaActive;
uniform vec4 uRipples[4];

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 3; i++) {
    v += amp * noise(p);
    p = rot * p * 2.03 + vec2(13.1, 7.7);
    amp *= 0.5;
  }
  return v;
}

vec2 aspectScale() {
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  if (aspect >= 1.0) {
    return vec2(min(aspect, 2.0), 1.0);
  }
  return vec2(1.0, 1.0 / max(aspect, 0.45)) * 0.82;
}

vec2 rotate2d(vec2 p, float angle) {
  float c = cos(angle);
  float s = sin(angle);
  return mat2(c, -s, s, c) * p;
}

float rippleWave(vec2 uv, vec2 scale) {
  float total = 0.0;
  for (int i = 0; i < 4; i++) {
    vec4 rp = uRipples[i];
    if (rp.z >= 0.0 && rp.z < 3.4) {
      vec2 delta = (uv - rp.xy) * scale;
      float d = length(delta);
      float front = rp.z * 0.62;
      float ring = exp(-abs(d - front) * 13.5) * exp(-rp.z * 1.45) * rp.w;
      total += sin((d - front) * 32.0) * ring;
    }
  }
  return total;
}

vec2 rippleRefract(vec2 uv, vec2 scale) {
  vec2 offset = vec2(0.0);
  for (int i = 0; i < 4; i++) {
    vec4 rp = uRipples[i];
    if (rp.z >= 0.0 && rp.z < 3.4) {
      vec2 delta = (uv - rp.xy) * scale;
      float d = length(delta);
      vec2 dir = delta / max(d, 0.001);
      float front = rp.z * 0.62;
      float ring = exp(-abs(d - front) * 13.0) * exp(-rp.z * 1.45) * rp.w;
      offset += dir * cos((d - front) * 32.0) * ring * 0.036;
    }
  }
  return offset;
}

float silkField(vec2 uv, float t, out float foldPhase) {
  vec2 scale = aspectScale();
  vec2 p = (uv - 0.5) * scale;

  // Scroll-driven depth parallax & subtle shear
  p.y += uScroll * 0.34;
  p.x += uScroll * 0.12 + uScrollVel * 0.07;

  // Pointer push / silk parting
  vec2 ptrDelta = (uv - uPointer) * scale;
  float ptrDist2 = dot(ptrDelta, ptrDelta);
  float ptrFalloff = exp(-ptrDist2 * 7.5) * uPointerActive;
  vec2 ptrDir = ptrDelta / max(length(ptrDelta), 0.02);
  p -= ptrDir * ptrFalloff * 0.055;
  p -= uPointerVel * ptrFalloff * 0.14;

  // Propagating touch/click ripples
  p += rippleRefract(uv, scale);
  float rWave = rippleWave(uv, scale);

  // Diagonal silk flow orientation
  vec2 s = rotate2d(p, -0.38);

  // 2-stage domain warp for sculptural layered folds
  vec2 q = vec2(
    fbm(s * 1.45 + vec2(t * 0.085, -t * 0.055)),
    fbm(s * 1.45 + vec2(-t * 0.06, t * 0.07) + vec2(4.2, 1.9))
  );

  vec2 r = vec2(
    fbm(s * 1.95 + q * 1.55 + vec2(t * 0.05, t * 0.035)),
    fbm(s * 1.95 + q * 1.55 + vec2(2.7, -3.4) - vec2(t * 0.04, 0.0))
  );

  float primaryFold = s.y * 3.75 + s.x * 0.85 + q.x * 2.55 + r.y * 1.85 + t * 0.34;
  float secondaryFold = s.y * 6.3 - s.x * 1.65 + r.x * 2.15 - t * 0.24;

  foldPhase = primaryFold;

  float silkA = sin(primaryFold);
  float silkB = sin(secondaryFold) * 0.45;
  float ridge = 1.0 - abs(silkA);
  ridge = ridge * ridge;

  return silkA * 0.56 + silkB * 0.34 + ridge * 0.26 + rWave * 0.48;
}

void main() {
  vec2 uv = vUv;
  float t = uTime;
  float eps = 0.0075;

  float phaseCenter = 0.0;
  float phaseUnused = 0.0;
  float h = silkField(uv, t, phaseCenter);
  float hx = silkField(uv + vec2(eps, 0.0), t, phaseUnused);
  float hy = silkField(uv + vec2(0.0, eps), t, phaseUnused);

  vec3 N = normalize(vec3((h - hx) * 2.9, (h - hy) * 2.9, 0.19));
  vec3 V = vec3(0.0, 0.0, 1.0);

  vec2 scale = aspectScale();
  vec2 lightShift = vec2(
    (uPointer.x - 0.5) * 0.35 * uPointerActive + uScrollVel * 0.22,
    (uPointer.y - 0.5) * 0.28 * uPointerActive - uScroll * 0.25
  );
  vec3 L1 = normalize(vec3(0.55 + lightShift.x, 0.68 + lightShift.y, 0.72));
  vec3 L2 = normalize(vec3(-0.62, -0.38, 0.55));
  vec3 H1 = normalize(L1 + V);

  float diff = clamp(dot(N, L1), 0.0, 1.0);
  float bounce = clamp(dot(N, L2), 0.0, 1.0);
  float spec = pow(max(dot(N, H1), 0.0), 26.0);
  float specBroad = pow(max(dot(N, H1), 0.0), 7.5);
  float fresnel = pow(1.0 - clamp(N.z, 0.0, 1.0), 2.7);

  // Sharp optical glass caustic filament along folded crests
  float causticCore = pow(max(0.0, 1.0 - abs(sin(phaseCenter))), 10.0);
  float caustic = causticCore * smoothstep(0.12, 0.92, diff + 0.15);

  // Subtle rim dispersion along strong crests only (keeps monochrome elegance)
  float phaseR = 0.0;
  float phaseB = 0.0;
  silkField(uv + vec2(0.0032, 0.0018), t, phaseR);
  silkField(uv - vec2(0.0032, 0.0018), t, phaseB);
  float cR = pow(max(0.0, 1.0 - abs(sin(phaseR))), 11.0);
  float cB = pow(max(0.0, 1.0 - abs(sin(phaseB))), 11.0);
  vec3 causticPrism = vec3(cR * 0.86, causticCore * 0.96, cB * 1.12) * smoothstep(0.22, 0.95, diff);

  // Local pointer brilliance
  float ptrDist2 = dot((uv - uPointer) * scale, (uv - uPointer) * scale);
  float ptrGlow = exp(-ptrDist2 * 5.2) * uPointerActive;

  // CTA hover/focus optical resonance
  float ctaDist2 = dot((uv - uCtaPos) * scale, (uv - uCtaPos) * scale);
  float ctaGlow = exp(-ctaDist2 * 6.5) * uCtaActive;

  // Portrait stage focus spotlight
  float isWide = step(1.0, uResolution.x / max(uResolution.y, 1.0));
  vec2 portraitCenter = mix(vec2(0.50, 0.28), vec2(0.74, 0.50), isWide);
  float pDist2 = dot((uv - portraitCenter) * scale, (uv - portraitCenter) * scale);
  float portraitSpot = exp(-pDist2 * 4.2);

  // ---- DARK MODE PALETTE (Obsidian + Restrained Deep Navy Satin + Soft Cool Silver-Blue Ridges) ----
  vec3 darkBase = vec3(0.035, 0.037, 0.045); // matches #09090b
  vec3 darkTrough = vec3(0.022, 0.026, 0.036);
  vec3 darkFoldDefault = vec3(0.068, 0.108, 0.175);
  vec3 darkFoldComic = vec3(0.072, 0.132, 0.215);
  vec3 darkFoldReal = vec3(0.074, 0.104, 0.155);
  vec3 darkFold = mix(darkFoldDefault, darkFoldComic, uMoodComic);
  darkFold = mix(darkFold, darkFoldReal, uMoodReal);

  vec3 darkRimAccent = mix(vec3(0.16, 0.36, 0.62), vec3(0.20, 0.48, 0.74), uMoodComic);
  vec3 darkCrest = vec3(0.46, 0.60, 0.78);

  float silkSlope = smoothstep(0.08, 0.92, diff);
  vec3 darkCol = mix(darkTrough, darkBase, 0.45);
  darkCol = mix(darkCol, darkFold, silkSlope * 0.82 + bounce * 0.16);

  float satinSheen = clamp(specBroad * 0.28 + fresnel * 0.16, 0.0, 0.42);
  darkCol = mix(darkCol, darkRimAccent, satinSheen * 0.45);

  float darkRidge = clamp(spec * 0.36 + caustic * 0.30, 0.0, 0.48);
  darkCol = mix(darkCol, mix(darkRimAccent, darkCrest, 0.52), darkRidge);
  darkCol += (causticPrism - vec3(causticCore)) * 0.10;

  // Interactive lighting boosts (Dark)
  darkCol = mix(darkCol, darkCrest, ptrGlow * (0.09 + specBroad * 0.14 + caustic * 0.12));
  darkCol = mix(darkCol, vec3(0.14, 0.38, 0.72), ctaGlow * (0.24 + specBroad * 0.16));

  // Portrait focus vignette & stage highlight (Dark)
  float focusDimDark = mix(1.0, 0.80 + 0.28 * portraitSpot, uPortraitFocus);
  darkCol *= focusDimDark;
  darkCol = mix(darkCol, darkRimAccent, portraitSpot * (uMoodComic * 0.18 + uMoodReal * 0.14 + uPortraitFocus * 0.14));

  // Gentle readability sculpting behind headline column on desktop and mobile
  float leftZone = (1.0 - smoothstep(0.12, 0.62, uv.x)) * smoothstep(0.15, 0.85, uv.y) * isWide;
  darkCol = mix(darkCol, mix(darkBase, darkCol, 0.72), leftZone * 0.55);
  float mobileTextZone = (1.0 - isWide) * smoothstep(0.26, 0.50, uv.y) * smoothstep(0.96, 0.76, uv.y);
  darkCol = mix(darkCol, mix(darkBase, darkCol, 0.76), mobileTextZone * 0.50);

  // ---- LIGHT MODE PALETTE (Alabaster Silk + Cool Mist Azure + Translucent Glass Rim) ----
  vec3 lightBase = vec3(0.992, 0.995, 1.0);
  vec3 lightSilkShadowDefault = vec3(0.80, 0.885, 0.975);
  vec3 lightSilkShadowComic = vec3(0.76, 0.90, 0.99);
  vec3 lightSilkShadowReal = vec3(0.82, 0.875, 0.955);
  vec3 lightSilkShadow = mix(lightSilkShadowDefault, lightSilkShadowComic, uMoodComic);
  lightSilkShadow = mix(lightSilkShadow, lightSilkShadowReal, uMoodReal);

  vec3 lightRimAccent = mix(vec3(0.06, 0.44, 0.88), vec3(0.08, 0.60, 0.95), uMoodComic);
  float trough = smoothstep(0.92, 0.05, diff);

  vec3 lightCol = mix(lightBase, lightSilkShadow, trough * 0.78 + fresnel * 0.26);
  // Crisp pearlescent white ridges + cerulean caustic refraction
  lightCol = mix(lightCol, vec3(1.0), spec * 0.78 + specBroad * 0.32);
  lightCol = mix(lightCol, mix(lightRimAccent, vec3(1.0), 0.58), caustic * 0.56);
  lightCol += (causticPrism - vec3(causticCore)) * 0.18;

  // Interactive lighting boosts (Light)
  lightCol = mix(lightCol, mix(vec3(0.86, 0.94, 1.0), lightRimAccent, 0.22), ptrGlow * (0.25 + caustic * 0.35));
  lightCol = mix(lightCol, vec3(0.82, 0.92, 1.0), ctaGlow * 0.36);

  // Portrait focus light sculpting (Light)
  float focusDimLight = mix(1.0, 0.96 + 0.04 * portraitSpot, uPortraitFocus);
  lightCol *= focusDimLight;
  lightCol = mix(lightCol, mix(lightSilkShadow, lightRimAccent, 0.18), portraitSpot * (uMoodComic * 0.24 + uMoodReal * 0.20 + uPortraitFocus * 0.18));

  // Keep left text column airy & crisp in Light Mode
  lightCol = mix(lightCol, mix(lightBase, lightCol, 0.62), leftZone * 0.68);

  vec3 finalCol = mix(lightCol, darkCol, uDark);

  // Subtle spatial dither to eliminate 8-bit gradient banding
  float dither = (hash21(gl_FragCoord.xy + fract(uTime) * 37.0) - 0.5) * (1.8 / 255.0);
  finalCol = clamp(finalCol + dither, 0.0, 1.0);

  gl_FragColor = vec4(finalCol, 1.0);
}
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("HeroLiquidSilk shader compile error:", gl.getShaderInfoLog(shader));
    }
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(
  gl: WebGLRenderingContext,
  vertexSrc: string,
  fragmentSrc: string,
): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vertexSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSrc);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return null;
  }

  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }

  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("HeroLiquidSilk program link error:", gl.getProgramInfoLog(program));
    }
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

function clamp(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val));
}

export function HeroLiquidSilk({
  sectionRef,
  portraitMood,
  portraitFocused,
  ctaActive,
  ctaAnchor,
  impulse,
}: HeroLiquidSilkProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  const semanticRef = useRef({
    moodComicTarget: 0,
    moodRealTarget: 0,
    portraitFocusTarget: 0,
    ctaActiveTarget: 0,
    ctaX: 0.25,
    ctaY: 0.25,
  });

  const spawnRippleRef = useRef<((x: number, y: number, strength: number) => void) | null>(null);
  const lastImpulseIdRef = useRef<number>(-1);

  useEffect(() => {
    const s = semanticRef.current;
    s.moodComicTarget = portraitMood === "comic" ? 1 : 0;
    s.moodRealTarget = portraitMood === "real" ? 1 : 0;
    s.portraitFocusTarget = portraitFocused ? 1 : 0;
    s.ctaActiveTarget = ctaActive ? 1 : 0;
    if (ctaAnchor) {
      s.ctaX = clamp(ctaAnchor.x, 0, 1);
      s.ctaY = clamp(1 - ctaAnchor.y, 0, 1);
    }
  }, [portraitMood, portraitFocused, ctaActive, ctaAnchor]);

  useEffect(() => {
    if (!impulse || impulse.id === lastImpulseIdRef.current) return;
    lastImpulseIdRef.current = impulse.id;
    spawnRippleRef.current?.(clamp(impulse.x, 0, 1), clamp(1 - impulse.y, 0, 1), impulse.strength);
  }, [impulse]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;

    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
      preserveDrawingBuffer: false,
    });

    if (!gl) return;

    const program = createProgram(gl, VERTEX_SHADER, FRAGMENT_SHADER);
    if (!program) return;

    const buffer = gl.createBuffer();
    if (!buffer) {
      gl.deleteProgram(program);
      return;
    }

    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );

    const aPos = gl.getAttribLocation(program, "aPos");
    if (aPos < 0) {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      return;
    }

    gl.useProgram(program);
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uniforms = {
      uResolution: gl.getUniformLocation(program, "uResolution"),
      uTime: gl.getUniformLocation(program, "uTime"),
      uDark: gl.getUniformLocation(program, "uDark"),
      uPointer: gl.getUniformLocation(program, "uPointer"),
      uPointerVel: gl.getUniformLocation(program, "uPointerVel"),
      uPointerActive: gl.getUniformLocation(program, "uPointerActive"),
      uScroll: gl.getUniformLocation(program, "uScroll"),
      uScrollVel: gl.getUniformLocation(program, "uScrollVel"),
      uMoodComic: gl.getUniformLocation(program, "uMoodComic"),
      uMoodReal: gl.getUniformLocation(program, "uMoodReal"),
      uPortraitFocus: gl.getUniformLocation(program, "uPortraitFocus"),
      uCtaPos: gl.getUniformLocation(program, "uCtaPos"),
      uCtaActive: gl.getUniformLocation(program, "uCtaActive"),
      uRipples: [
        gl.getUniformLocation(program, "uRipples[0]"),
        gl.getUniformLocation(program, "uRipples[1]"),
        gl.getUniformLocation(program, "uRipples[2]"),
        gl.getUniformLocation(program, "uRipples[3]"),
      ],
    };

    const coarseQuery = window.matchMedia("(pointer: coarse)");
    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const ripples = Array.from({ length: 4 }, () => ({
      x: 0.5,
      y: 0.5,
      age: -1,
      strength: 0,
    }));
    let rippleWriteIdx = 0;

    const initialDark = document.documentElement.classList.contains("dark") ? 1 : 0;

    const state = {
      width: 1,
      height: 1,
      time: 4.2,
      dark: initialDark,
      darkTarget: initialDark,
      ptrX: 0.5,
      ptrY: 0.5,
      ptrTargetX: 0.5,
      ptrTargetY: 0.5,
      ptrVelX: 0,
      ptrVelY: 0,
      ptrActive: 0,
      ptrActiveTarget: 0,
      ptrInitialized: false,
      scroll: 0,
      scrollTarget: 0,
      scrollVel: 0,
      moodComic: 0,
      moodReal: 0,
      portraitFocus: 0,
      ctaActive: 0,
      ctaX: 0.25,
      ctaY: 0.25,
      inView: true,
      tabVisible: document.visibilityState !== "hidden",
      reduced: reducedQuery.matches,
      contextLost: false,
      rafId: null as number | null,
      lastTs: 0,
      drawnOnce: false,
    };

    spawnRippleRef.current = (x: number, y: number, strength: number) => {
      if (state.reduced) return;
      const slot = ripples[rippleWriteIdx];
      slot.x = x;
      slot.y = y;
      slot.age = 0;
      slot.strength = clamp(strength, 0.2, 1.5);
      rippleWriteIdx = (rippleWriteIdx + 1) % 4;
    };

    const resize = () => {
      const rect = section.getBoundingClientRect();
      const maxDpr = coarseQuery.matches ? 1.5 : 1.75;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      state.width = w;
      state.height = h;
      gl.viewport(0, 0, w, h);
    };

    const updateScrollTarget = () => {
      const rect = section.getBoundingClientRect();
      const next = clamp(-rect.top / Math.max(rect.height, 1), -0.2, 1.4);
      const delta = next - state.scrollTarget;
      state.scrollTarget = next;
      state.scrollVel = clamp(state.scrollVel + delta * 1.4, -0.8, 0.8);
    };

    const drawFrame = () => {
      if (state.contextLost) return;
      gl.useProgram(program);
      gl.uniform2f(uniforms.uResolution, state.width, state.height);
      gl.uniform1f(uniforms.uTime, state.time);
      gl.uniform1f(uniforms.uDark, state.dark);
      gl.uniform2f(uniforms.uPointer, state.ptrX, state.ptrY);
      gl.uniform2f(uniforms.uPointerVel, state.ptrVelX, state.ptrVelY);
      gl.uniform1f(uniforms.uPointerActive, state.ptrActive);
      gl.uniform1f(uniforms.uScroll, state.scroll);
      gl.uniform1f(uniforms.uScrollVel, state.scrollVel);
      gl.uniform1f(uniforms.uMoodComic, state.moodComic);
      gl.uniform1f(uniforms.uMoodReal, state.moodReal);
      gl.uniform1f(uniforms.uPortraitFocus, state.portraitFocus);
      gl.uniform2f(uniforms.uCtaPos, state.ctaX, state.ctaY);
      gl.uniform1f(uniforms.uCtaActive, state.ctaActive);

      for (let i = 0; i < 4; i++) {
        const rp = ripples[i];
        const loc = uniforms.uRipples[i];
        if (loc) gl.uniform4f(loc, rp.x, rp.y, rp.age, rp.strength);
      }

      gl.drawArrays(gl.TRIANGLES, 0, 6);

      if (!state.drawnOnce) {
        state.drawnOnce = true;
        setReady(true);
      }
    };

    const stopLoop = () => {
      if (state.rafId !== null) {
        window.cancelAnimationFrame(state.rafId);
        state.rafId = null;
      }
      state.lastTs = 0;
    };

    const tick = (ts: number) => {
      state.rafId = null;
      if (!state.inView || !state.tabVisible || state.reduced || state.contextLost) {
        return;
      }

      const dt = state.lastTs ? Math.min((ts - state.lastTs) / 1000, 0.05) : 0.016;
      state.lastTs = ts;
      state.time += dt;

      const kFast = 1 - Math.exp(-dt * 12);
      const kMed = 1 - Math.exp(-dt * 7.5);
      const kSlow = 1 - Math.exp(-dt * 5.2);

      state.dark += (state.darkTarget - state.dark) * kFast;

      const prevPtrX = state.ptrX;
      const prevPtrY = state.ptrY;
      state.ptrX += (state.ptrTargetX - state.ptrX) * kFast;
      state.ptrY += (state.ptrTargetY - state.ptrY) * kFast;
      const instVelX = (state.ptrX - prevPtrX) / Math.max(dt, 0.008);
      const instVelY = (state.ptrY - prevPtrY) / Math.max(dt, 0.008);
      state.ptrVelX += (clamp(instVelX * 0.12, -0.5, 0.5) - state.ptrVelX) * kMed;
      state.ptrVelY += (clamp(instVelY * 0.12, -0.5, 0.5) - state.ptrVelY) * kMed;
      state.ptrActive += (state.ptrActiveTarget - state.ptrActive) * kSlow;

      state.scroll += (state.scrollTarget - state.scroll) * kMed;
      state.scrollVel *= Math.exp(-dt * 6.0);

      const sem = semanticRef.current;
      state.moodComic += (sem.moodComicTarget - state.moodComic) * kSlow;
      state.moodReal += (sem.moodRealTarget - state.moodReal) * kSlow;
      state.portraitFocus += (sem.portraitFocusTarget - state.portraitFocus) * kMed;
      state.ctaActive += (sem.ctaActiveTarget - state.ctaActive) * kMed;
      state.ctaX += (sem.ctaX - state.ctaX) * kFast;
      state.ctaY += (sem.ctaY - state.ctaY) * kFast;

      for (let i = 0; i < 4; i++) {
        const rp = ripples[i];
        if (rp.age >= 0) {
          rp.age += dt;
          if (rp.age >= 3.4) {
            rp.age = -1;
          }
        }
      }

      drawFrame();
      state.rafId = window.requestAnimationFrame(tick);
    };

    const syncLoop = () => {
      if (state.reduced) {
        stopLoop();
        state.dark = state.darkTarget;
        drawFrame();
        return;
      }
      if (state.inView && state.tabVisible && !state.contextLost) {
        if (state.rafId === null) {
          state.lastTs = 0;
          state.rafId = window.requestAnimationFrame(tick);
        }
      } else {
        stopLoop();
      }
    };

    const toGlUv = (clientX: number, clientY: number) => {
      const rect = section.getBoundingClientRect();
      const x = clamp((clientX - rect.left) / Math.max(rect.width, 1), 0, 1);
      const y = clamp(1 - (clientY - rect.top) / Math.max(rect.height, 1), 0, 1);
      return { x, y };
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (state.reduced) return;
      const { x, y } = toGlUv(event.clientX, event.clientY);
      if (!state.ptrInitialized) {
        state.ptrInitialized = true;
        state.ptrX = x;
        state.ptrY = y;
      }
      state.ptrTargetX = x;
      state.ptrTargetY = y;
      state.ptrActiveTarget = 1;
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (state.reduced) return;
      const { x, y } = toGlUv(event.clientX, event.clientY);
      state.ptrTargetX = x;
      state.ptrTargetY = y;
      if (!state.ptrInitialized) {
        state.ptrInitialized = true;
        state.ptrX = x;
        state.ptrY = y;
      }
      state.ptrActiveTarget = 1;
      spawnRippleRef.current?.(x, y, event.pointerType === "touch" ? 1.15 : 0.95);
    };

    const handlePointerEnd = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || event.type === "pointerleave") {
        state.ptrActiveTarget = 0;
      }
    };

    const handleVisibilityChange = () => {
      state.tabVisible = document.visibilityState !== "hidden";
      syncLoop();
    };

    const handleReducedChange = () => {
      state.reduced = reducedQuery.matches;
      syncLoop();
    };

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      state.contextLost = true;
      stopLoop();
      setReady(false);
    };

    const handleContextRestored = () => {
      state.contextLost = false;
      resize();
      syncLoop();
    };

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (state.reduced) drawFrame();
    });
    resizeObserver.observe(section);

    const themeObserver = new MutationObserver(() => {
      state.darkTarget = document.documentElement.classList.contains("dark") ? 1 : 0;
      if (state.reduced) {
        state.dark = state.darkTarget;
        drawFrame();
      }
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        state.inView = entry.isIntersecting;
        syncLoop();
      },
      { threshold: 0 },
    );
    intersectionObserver.observe(section);

    resize();
    updateScrollTarget();
    state.scroll = state.scrollTarget;

    section.addEventListener("pointermove", handlePointerMove, { passive: true });
    section.addEventListener("pointerdown", handlePointerDown, { passive: true });
    section.addEventListener("pointerleave", handlePointerEnd);
    section.addEventListener("pointerup", handlePointerEnd, { passive: true });
    section.addEventListener("pointercancel", handlePointerEnd, { passive: true });
    window.addEventListener("scroll", updateScrollTarget, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);
    reducedQuery.addEventListener("change", handleReducedChange);
    canvas.addEventListener("webglcontextlost", handleContextLost);
    canvas.addEventListener("webglcontextrestored", handleContextRestored);

    syncLoop();

    return () => {
      spawnRippleRef.current = null;
      stopLoop();
      resizeObserver.disconnect();
      themeObserver.disconnect();
      intersectionObserver.disconnect();
      section.removeEventListener("pointermove", handlePointerMove);
      section.removeEventListener("pointerdown", handlePointerDown);
      section.removeEventListener("pointerleave", handlePointerEnd);
      section.removeEventListener("pointerup", handlePointerEnd);
      section.removeEventListener("pointercancel", handlePointerEnd);
      window.removeEventListener("scroll", updateScrollTarget);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      reducedQuery.removeEventListener("change", handleReducedChange);
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      canvas.removeEventListener("webglcontextrestored", handleContextRestored);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, [sectionRef]);

  return (
    <canvas
      ref={canvasRef}
      className="hero-silk-canvas"
      data-ready={ready ? "true" : "false"}
    />
  );
}
