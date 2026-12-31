"use client";

import { useEffect, useRef } from "react";

import styles from "./palm-scene.module.css";

const fronds = ["westHigh", "westMid", "westLow", "up", "eastHigh", "eastMid", "eastLow"] as const;

function Palm({ position }: { position: string }) {
  return (
    <div className={`${styles.palm} ${position}`}>
      <span className={styles.trunk} />
      {fronds.map((frond) => (
        <span key={frond} className={`${styles.frond} ${styles[frond]}`} />
      ))}
      <span className={styles.crown} />
    </div>
  );
}

export function PalmScene() {
  const sceneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene || !CSS.supports("transform-style", "preserve-3d")) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let pointer: { x: number; y: number } | null = null;
    let driftX = 0;
    let driftY = 0;

    const update = () => {
      frame = 0;
      if (reducedMotion.matches) return;
      const bounds = scene.getBoundingClientRect();
      if (bounds.bottom <= 0 || bounds.top >= window.innerHeight) return;

      const progress = Math.min(1, Math.max(0, window.scrollY / bounds.height));
      const x = pointer ? Math.min(1, Math.max(0, (pointer.x - bounds.left) / bounds.width)) - 0.5 : 0;
      const y = pointer ? Math.min(1, Math.max(0, (pointer.y - bounds.top) / bounds.height)) - 0.5 : 0;

      const targetX = x * 24;
      const targetY = (y + progress) * 24;
      const moving = Math.abs(targetX - driftX) > 0.08 || Math.abs(targetY - driftY) > 0.08;
      driftX = moving ? driftX + (targetX - driftX) * 0.18 : targetX;
      driftY = moving ? driftY + (targetY - driftY) * 0.18 : targetY;
      scene.style.setProperty("--drift-x", `${driftX}px`);
      scene.style.setProperty("--drift-y", `${driftY}px`);
      scene.style.setProperty("--tilt-y", `${driftX * 0.08}deg`);
      if (moving) schedule();
    };

    function schedule() {
      if (!reducedMotion.matches && !frame) frame = window.requestAnimationFrame(update);
    }

    function move(event: PointerEvent) {
      if (event.pointerType === "touch" || reducedMotion.matches) return;
      pointer = { x: event.clientX, y: event.clientY };
      schedule();
    }

    function resetPointer() {
      pointer = null;
      schedule();
    }

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", resetPointer);
    scene.addEventListener("pointermove", move);
    scene.addEventListener("pointerleave", resetPointer);
    reducedMotion.addEventListener("change", resetPointer);
    schedule();

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", resetPointer);
      scene.removeEventListener("pointermove", move);
      scene.removeEventListener("pointerleave", resetPointer);
      reducedMotion.removeEventListener("change", resetPointer);
    };
  }, []);

  return (
    <div ref={sceneRef} className={styles.scene} aria-hidden="true">
      <div className={styles.stage}>
        <div className={`${styles.plane} ${styles.sky}`}>
          <span className={styles.sun} />
        </div>
        <div className={`${styles.plane} ${styles.horizon}`}>
          <span className={styles.ridge} />
          <Palm position={styles.distantPalm} />
          <Palm position={styles.sidePalm} />
        </div>
        <div className={`${styles.plane} ${styles.grove}`}>
          <Palm position={styles.mainPalm} />
          <Palm position={styles.nearPalm} />
          <span className={styles.ground} />
        </div>
      </div>
    </div>
  );
}
