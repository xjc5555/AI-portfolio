"use client";

import { useEffect, useRef } from "react";

function clamp(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val));
}

function bezierPoint(
  t: number,
  width: number,
  restY: number,
  cx: number,
  cy: number,
) {
  const mt = 1 - t;
  return {
    x: 2 * mt * t * cx + t * t * width,
    y: restY + 2 * mt * t * (cy - restY),
  };
}

const PULSE_DURATION = 0.72;

export function FooterSilkString() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const state = {
      width: 1,
      height: 88,
      dpr: 1,
      isDark: document.documentElement.classList.contains("dark"),
      inView: false,
      tabVisible: document.visibilityState !== "hidden",
      reduced: reducedQuery.matches,
      disp: 0,
      vel: 0,
      pullTarget: 0,
      anchorX: 0,
      targetAnchorX: 0,
      cursorX: 0,
      targetCursorX: 0,
      engaged: false,
      hoverGlow: 0,
      hoverGlowTarget: 0,
      lastDy: null as number | null,
      pulseAge: -1,
      pulseOriginX: 0,
      rafId: null as number | null,
      lastTs: 0,
    };

    const drawPulseArc = (
      tHead: number,
      dir: -1 | 1,
      fade: number,
      w: number,
      restY: number,
      cx: number,
      cy: number,
    ) => {
      const trailT = 0.085;
      const tTail = tHead - dir * trailT;
      const rawMin = Math.min(tHead, tTail);
      const rawMax = Math.max(tHead, tTail);
      const tA = clamp(rawMin, 0, 1);
      const tB = clamp(rawMax, 0, 1);
      if (tB - tA < 0.005) return;

      const tailPt = bezierPoint(clamp(tTail, 0, 1), w, restY, cx, cy);
      const headPt = bezierPoint(clamp(tHead, 0, 1), w, restY, cx, cy);
      if (Math.hypot(headPt.x - tailPt.x, headPt.y - tailPt.y) < 2) return;

      const grad = ctx.createLinearGradient(tailPt.x, tailPt.y, headPt.x, headPt.y);
      if (state.isDark) {
        grad.addColorStop(0, "rgba(41, 151, 255, 0)");
        grad.addColorStop(0.65, `rgba(41, 151, 255, ${(0.76 * fade).toFixed(3)})`);
        grad.addColorStop(0.92, `rgba(224, 242, 255, ${(0.96 * fade).toFixed(3)})`);
        grad.addColorStop(1, "rgba(224, 242, 255, 0)");
      } else {
        grad.addColorStop(0, "rgba(0, 102, 204, 0)");
        grad.addColorStop(0.65, `rgba(0, 102, 204, ${(0.68 * fade).toFixed(3)})`);
        grad.addColorStop(0.92, `rgba(56, 152, 255, ${(0.94 * fade).toFixed(3)})`);
        grad.addColorStop(1, "rgba(56, 152, 255, 0)");
      }

      ctx.save();
      ctx.beginPath();
      const steps = 14;
      for (let i = 0; i <= steps; i++) {
        const t = tA + ((tB - tA) * i) / steps;
        const pt = bezierPoint(t, w, restY, cx, cy);
        if (i === 0) {
          ctx.moveTo(pt.x, pt.y);
        } else {
          ctx.lineTo(pt.x, pt.y);
        }
      }
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.6;
      ctx.lineCap = "round";
      ctx.stroke();
      ctx.restore();
    };

    const draw = () => {
      const w = state.width;
      const h = state.height;
      if (w <= 0 || h <= 0) return;

      const restY = h * 0.5;
      const cx = clamp(state.anchorX, w * 0.08, w * 0.92);
      const cy = state.reduced ? restY : restY + state.disp * 2;

      ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const traceFullCurve = () => {
        ctx.beginPath();
        ctx.moveTo(0, restY);
        ctx.quadraticCurveTo(cx, cy, w, restY);
      };

      // Pass 1: Crisp 1px optical hairline with uniform blue hue across full width
      traceFullCurve();
      const baseGrad = ctx.createLinearGradient(0, 0, w, 0);
      if (state.isDark) {
        baseGrad.addColorStop(0, "rgba(41, 151, 255, 0)");
        baseGrad.addColorStop(0.06, "rgba(41, 151, 255, 0.22)");
        baseGrad.addColorStop(0.94, "rgba(41, 151, 255, 0.22)");
        baseGrad.addColorStop(1, "rgba(41, 151, 255, 0)");
      } else {
        baseGrad.addColorStop(0, "rgba(0, 102, 204, 0)");
        baseGrad.addColorStop(0.06, "rgba(0, 102, 204, 0.20)");
        baseGrad.addColorStop(0.94, "rgba(0, 102, 204, 0.20)");
        baseGrad.addColorStop(1, "rgba(0, 102, 204, 0)");
      }
      ctx.strokeStyle = baseGrad;
      ctx.lineWidth = 1;
      ctx.stroke();

      if (state.reduced) return;

      const pulseEnergy =
        state.pulseAge >= 0 ? (1 - state.pulseAge / PULSE_DURATION) * 0.6 : 0;
      const energy = clamp(
        state.hoverGlow * 0.85 + Math.abs(state.disp) / 14 + pulseEnergy,
        0,
        1,
      );

      // Pass 2A: Full-span uniform resonance sheen (identical hue/brightness from left to right)
      if (energy > 0.01) {
        const resonanceGrad = ctx.createLinearGradient(0, 0, w, 0);
        if (state.isDark) {
          resonanceGrad.addColorStop(0, "rgba(41, 151, 255, 0)");
          resonanceGrad.addColorStop(0.06, `rgba(41, 151, 255, ${(0.58 * energy).toFixed(3)})`);
          resonanceGrad.addColorStop(0.94, `rgba(41, 151, 255, ${(0.58 * energy).toFixed(3)})`);
          resonanceGrad.addColorStop(1, "rgba(41, 151, 255, 0)");
        } else {
          resonanceGrad.addColorStop(0, "rgba(0, 102, 204, 0)");
          resonanceGrad.addColorStop(0.06, `rgba(0, 102, 204, ${(0.50 * energy).toFixed(3)})`);
          resonanceGrad.addColorStop(0.94, `rgba(0, 102, 204, ${(0.50 * energy).toFixed(3)})`);
          resonanceGrad.addColorStop(1, "rgba(0, 102, 204, 0)");
        }

        ctx.save();
        traceFullCurve();
        ctx.strokeStyle = resonanceGrad;
        ctx.lineWidth = 1.4;
        ctx.shadowBlur = state.isDark ? 8 : 5;
        ctx.shadowColor = state.isDark
          ? `rgba(41, 151, 255, ${(0.45 * energy).toFixed(3)})`
          : `rgba(0, 102, 204, ${(0.24 * energy).toFixed(3)})`;
        ctx.stroke();
        ctx.restore();
      }

      // Pass 2B: Unclamped symmetric specular gleam centered on real cursorX
      if (state.hoverGlow > 0.01) {
        const gleamGrad = ctx.createLinearGradient(
          state.cursorX - 160,
          0,
          state.cursorX + 160,
          0,
        );
        if (state.isDark) {
          gleamGrad.addColorStop(0, "rgba(120, 196, 255, 0)");
          gleamGrad.addColorStop(0.3, `rgba(120, 196, 255, ${(0.30 * state.hoverGlow).toFixed(3)})`);
          gleamGrad.addColorStop(0.5, `rgba(224, 242, 255, ${(0.72 * state.hoverGlow).toFixed(3)})`);
          gleamGrad.addColorStop(0.7, `rgba(120, 196, 255, ${(0.30 * state.hoverGlow).toFixed(3)})`);
          gleamGrad.addColorStop(1, "rgba(120, 196, 255, 0)");
        } else {
          gleamGrad.addColorStop(0, "rgba(0, 113, 227, 0)");
          gleamGrad.addColorStop(0.3, `rgba(0, 113, 227, ${(0.24 * state.hoverGlow).toFixed(3)})`);
          gleamGrad.addColorStop(0.5, `rgba(56, 152, 255, ${(0.68 * state.hoverGlow).toFixed(3)})`);
          gleamGrad.addColorStop(0.7, `rgba(0, 113, 227, ${(0.24 * state.hoverGlow).toFixed(3)})`);
          gleamGrad.addColorStop(1, "rgba(0, 113, 227, 0)");
        }

        ctx.save();
        traceFullCurve();
        ctx.strokeStyle = gleamGrad;
        ctx.lineWidth = 1.35;
        ctx.stroke();
        ctx.restore();
      }

      // Pass 3: Travelling pluck light pulses along the exact Bézier path
      if (state.pulseAge >= 0) {
        const progress = state.pulseAge / PULSE_DURATION;
        const fade = (1 - progress) * (1 - progress);
        if (fade > 0.01) {
          const t0 = clamp(state.pulseOriginX / w, 0.05, 0.95);
          const travel = progress * 0.96;
          drawPulseArc(t0 - travel, -1, fade, w, restY, cx, cy);
          drawPulseArc(t0 + travel, 1, fade, w, restY, cx, cy);
        }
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
      if (!state.inView || !state.tabVisible || state.reduced) return;

      const dt = state.lastTs ? Math.min((ts - state.lastTs) / 1000, 0.032) : 0.016;
      state.lastTs = ts;

      if (state.engaged) {
        state.disp += (state.pullTarget - state.disp) * (1 - Math.exp(-dt * 24));
        state.vel = 0;
      } else {
        const accel = -260 * state.disp - 8.2 * state.vel;
        state.vel += accel * dt;
        state.disp += state.vel * dt;
        state.targetAnchorX +=
          (state.width * 0.5 - state.targetAnchorX) * (1 - Math.exp(-dt * 2.5));
      }

      state.anchorX += (state.targetAnchorX - state.anchorX) * (1 - Math.exp(-dt * 18));
      state.cursorX += (state.targetCursorX - state.cursorX) * (1 - Math.exp(-dt * 22));
      state.hoverGlow += (state.hoverGlowTarget - state.hoverGlow) * (1 - Math.exp(-dt * 10));

      if (state.pulseAge >= 0) {
        state.pulseAge += dt;
        if (state.pulseAge >= PULSE_DURATION) {
          state.pulseAge = -1;
        }
      }

      const settled =
        !state.engaged &&
        Math.abs(state.disp) < 0.04 &&
        Math.abs(state.vel) < 0.08 &&
        state.hoverGlow < 0.005 &&
        state.hoverGlowTarget === 0 &&
        state.pulseAge < 0;

      if (settled) {
        state.disp = 0;
        state.vel = 0;
        state.hoverGlow = 0;
        draw();
        state.lastTs = 0;
        return;
      }

      draw();
      state.rafId = window.requestAnimationFrame(tick);
    };

    const ensureLoop = () => {
      if (state.reduced || !state.inView || !state.tabVisible) return;
      if (state.rafId === null) {
        state.lastTs = 0;
        state.rafId = window.requestAnimationFrame(tick);
      }
    };

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, rect.width);
      const h = Math.max(1, rect.height);
      const pxW = Math.max(1, Math.round(w * dpr));
      const pxH = Math.max(1, Math.round(h * dpr));
      if (canvas.width !== pxW || canvas.height !== pxH) {
        canvas.width = pxW;
        canvas.height = pxH;
      }
      const prevW = state.width;
      state.width = w;
      state.height = h;
      state.dpr = dpr;
      if (prevW <= 1) {
        state.anchorX = w * 0.5;
        state.targetAnchorX = w * 0.5;
        state.cursorX = w * 0.5;
        state.targetCursorX = w * 0.5;
        state.pulseOriginX = w * 0.5;
      }
      draw();
    };

    const triggerPulse = (originX: number) => {
      state.pulseAge = 0;
      state.pulseOriginX = clamp(originX, 0, state.width);
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (state.reduced || !state.inView) return;
      const rect = wrap.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const dy = event.clientY - (rect.top + rect.height * 0.5);

      if (x < 0 || x > rect.width) {
        if (state.engaged) {
          state.engaged = false;
          state.vel += -state.disp * 4.5;
          triggerPulse(state.anchorX);
        }
        state.hoverGlowTarget = 0;
        state.lastDy = null;
        ensureLoop();
        return;
      }

      const absDy = Math.abs(dy);
      const clampedX = clamp(x, 0, rect.width);
      if (absDy < 56) {
        if (state.hoverGlow < 0.02) {
          state.cursorX = clampedX;
        }
        state.hoverGlowTarget = 1 - absDy / 56;
        state.targetAnchorX = clampedX;
        state.targetCursorX = clampedX;
        ensureLoop();
      } else {
        state.hoverGlowTarget = 0;
      }

      const prevDy = state.lastDy;
      const crossedLine =
        prevDy !== null && ((prevDy < -4 && dy >= 0) || (prevDy > 4 && dy <= 0));

      if (crossedLine && Math.abs(dy - prevDy) > 14) {
        state.engaged = false;
        state.anchorX = clampedX;
        state.targetAnchorX = clampedX;
        state.cursorX = clampedX;
        state.targetCursorX = clampedX;
        state.vel += clamp((dy - prevDy) * 14, -460, 460);
        triggerPulse(clampedX);
        ensureLoop();
      } else if (absDy <= 26 || (state.engaged && absDy <= 32)) {
        if (!state.engaged) {
          state.anchorX = clampedX;
          state.cursorX = clampedX;
        }
        state.engaged = true;
        state.targetAnchorX = clampedX;
        state.targetCursorX = clampedX;
        state.pullTarget = clamp(dy * 0.85, -26, 26);
        ensureLoop();
      } else if (state.engaged && absDy > 32) {
        state.engaged = false;
        state.vel += -state.disp * 4.5;
        triggerPulse(state.anchorX);
        ensureLoop();
      }

      state.lastDy = dy;
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (state.reduced || !state.inView) return;
      const rect = wrap.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const dy = event.clientY - (rect.top + rect.height * 0.5);

      if (x >= 0 && x <= rect.width && Math.abs(dy) <= 36) {
        state.anchorX = x;
        state.targetAnchorX = x;
        state.cursorX = x;
        state.targetCursorX = x;
        state.engaged = false;
        state.vel += (dy >= 0 ? 1 : -1) * 320;
        state.hoverGlowTarget = Math.max(state.hoverGlowTarget, 0.9);
        triggerPulse(x);
        ensureLoop();
      }
    };

    const handlePointerLeave = () => {
      state.lastDy = null;
      state.hoverGlowTarget = 0;
      if (state.engaged) {
        state.engaged = false;
        state.vel += -state.disp * 4.5;
        triggerPulse(state.anchorX);
      }
      if (
        Math.abs(state.disp) > 0.04 ||
        Math.abs(state.vel) > 0.08 ||
        state.hoverGlow > 0.005 ||
        state.pulseAge >= 0
      ) {
        ensureLoop();
      }
    };

    let listenersAttached = false;
    const attachPointerListeners = () => {
      if (listenersAttached) return;
      listenersAttached = true;
      window.addEventListener("pointermove", handlePointerMove, { passive: true });
      window.addEventListener("pointerdown", handlePointerDown, { passive: true });
      document.addEventListener("pointerleave", handlePointerLeave);
    };

    const detachPointerListeners = () => {
      if (!listenersAttached) return;
      listenersAttached = false;
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("pointerleave", handlePointerLeave);
    };

    const handleVisibilityChange = () => {
      state.tabVisible = document.visibilityState !== "hidden";
      if (!state.tabVisible) {
        stopLoop();
      } else if (
        state.inView &&
        !state.reduced &&
        (state.engaged ||
          Math.abs(state.disp) > 0.04 ||
          state.hoverGlow > 0.005 ||
          state.pulseAge >= 0)
      ) {
        ensureLoop();
      }
    };

    const handleReducedChange = () => {
      state.reduced = reducedQuery.matches;
      if (state.reduced) {
        stopLoop();
        state.engaged = false;
        state.disp = 0;
        state.vel = 0;
        state.hoverGlow = 0;
        state.hoverGlowTarget = 0;
        state.pulseAge = -1;
        draw();
      }
    };

    const resizeObserver = new ResizeObserver(() => {
      resize();
    });
    resizeObserver.observe(wrap);

    const themeObserver = new MutationObserver(() => {
      state.isDark = document.documentElement.classList.contains("dark");
      draw();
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
        if (state.inView) {
          attachPointerListeners();
          if (
            state.engaged ||
            Math.abs(state.disp) > 0.04 ||
            state.hoverGlow > 0.005 ||
            state.pulseAge >= 0
          ) {
            ensureLoop();
          }
        } else {
          detachPointerListeners();
          stopLoop();
          state.lastDy = null;
          state.engaged = false;
          state.hoverGlowTarget = 0;
        }
      },
      { rootMargin: "80px 0px" },
    );
    intersectionObserver.observe(wrap);

    resize();
    document.addEventListener("visibilitychange", handleVisibilityChange);
    reducedQuery.addEventListener("change", handleReducedChange);

    return () => {
      stopLoop();
      detachPointerListeners();
      resizeObserver.disconnect();
      themeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      reducedQuery.removeEventListener("change", handleReducedChange);
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      className="pointer-events-none absolute inset-x-0 -top-[44px] z-20 h-[88px]"
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
