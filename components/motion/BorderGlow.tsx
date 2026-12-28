'use client';

import { useEffect } from 'react';

const RADIUS = 260; // same as the gradient in app/animations.css

/**
 * Tells every `.glow` tile on the page where the cursor is, so its border can light up near it.
 * Rendered once, in the layout.
 */
export default function BorderGlow() {
  useEffect(() => {
    let x = 0;
    let y = 0;
    let frame = 0;

    const update = () => {
      frame = 0;
      const tiles = Array.from(document.querySelectorAll<HTMLElement>('.glow'));
      // Measure everything first, then write, so the browser only lays out the page once.
      const boxes = tiles.map((tile) => tile.getBoundingClientRect());
      tiles.forEach((tile, i) => {
        const box = boxes[i];
        const isNear =
          x > box.left - RADIUS &&
          x < box.right + RADIUS &&
          y > box.top - RADIUS &&
          y < box.bottom + RADIUS;
        if (isNear) {
          tile.style.setProperty('--mx', `${x - box.left}px`);
          tile.style.setProperty('--my', `${y - box.top}px`);
        } else {
          tile.style.removeProperty('--mx');
          tile.style.removeProperty('--my');
        }
      });
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      x = e.clientX;
      y = e.clientY;
      schedule();
      // Tiles move under a still cursor while scrolling. Adding the same listener again is a no-op.
      window.addEventListener('scroll', schedule, { passive: true });
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', schedule);
      cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}
