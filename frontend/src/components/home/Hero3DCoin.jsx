import { useEffect, useRef, useCallback } from 'react';
import './Hero3DCoin.css';

const SLICE_COUNT = 29;
const edgeSlices = Array.from(
  { length: SLICE_COUNT },
  (_, i) => -7 + (i * 14) / (SLICE_COUNT - 1)
);

// Outer 200x200 circle + inner BLCK '3' mark path (evenodd cutout = true see-through hole)
const OUTER_CIRCLE_PATH =
  'M 100 0 A 100 100 0 1 0 100 200 A 100 100 0 1 0 100 0 Z';
const CUTOUT_THREE_PATH =
  'M 63.4 38.0 L 122.7 38.0 L 128.1 38.8 L 142.7 48.8 L 151.2 58.0 L 152.8 61.9 L 152.8 68.0 L 153.5 68.8 L 152.8 80.4 L 149.7 88.1 L 144.3 95.8 L 148.1 98.1 L 154.3 104.2 L 158.1 111.2 L 159.7 116.6 L 159.7 132.0 L 155.1 140.4 L 148.1 149.7 L 136.6 159.7 L 124.3 162.0 L 56.5 162.0 L 41.9 149.7 L 40.3 147.4 L 40.3 144.3 L 122.0 144.3 L 125.8 143.5 L 133.5 140.4 L 138.9 135.0 L 142.0 126.6 L 141.2 121.2 L 138.9 115.8 L 132.7 109.6 L 125.0 106.5 L 120.4 105.8 L 41.1 105.8 L 40.3 105.0 L 40.3 88.1 L 118.1 88.1 L 127.3 85.0 L 133.5 78.0 L 135.0 70.3 L 132.7 63.4 L 126.6 58.0 L 119.6 55.7 L 43.4 55.7 L 43.4 52.6 L 47.2 48.8 L 56.5 41.9 L 62.6 38.8 Z';
const COIN_COMBINED_PATH = `${OUTER_CIRCLE_PATH} ${CUTOUT_THREE_PATH}`;

const DEFAULT_ROT_X = 16;

function CoinSvg({ variant, gradId, mirror = false }) {
  const isFace = variant === 'face';

  return (
    <svg
      viewBox="0 0 200 200"
      className="w-full h-full block overflow-visible pointer-events-none select-none"
      aria-hidden="true"
    >
      <defs>
        {isFace ? (
          <radialGradient id={gradId} cx="34%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#2df5f5" />
            <stop offset="28%" stopColor="#0cc2c2" />
            <stop offset="62%" stopColor="#068F8F" />
            <stop offset="86%" stopColor="#046b6b" />
            <stop offset="100%" stopColor="#024545" />
          </radialGradient>
        ) : (
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#057c7c" />
            <stop offset="50%" stopColor="#024444" />
            <stop offset="100%" stopColor="#012424" />
          </linearGradient>
        )}
      </defs>

      <g transform={mirror ? 'translate(200, 0) scale(-1, 1)' : undefined}>
        <path
          d={COIN_COMBINED_PATH}
          fillRule="evenodd"
          clipRule="evenodd"
          fill={`url(#${gradId})`}
        />
        {isFace ? (
          <>
            <circle
              cx="100"
              cy="100"
              r="98.5"
              fill="none"
              stroke="rgba(255,255,255,0.42)"
              strokeWidth="2"
            />
            <path
              d={CUTOUT_THREE_PATH}
              fill="none"
              stroke="rgba(255,255,255,0.42)"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
          </>
        ) : (
          <>
            <circle
              cx="100"
              cy="100"
              r="99"
              fill="none"
              stroke="#0dc4c4"
              strokeOpacity="0.6"
              strokeWidth="1.5"
            />
            <path
              d={CUTOUT_THREE_PATH}
              fill="none"
              stroke="#022e2e"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          </>
        )}
      </g>
    </svg>
  );
}

export default function Hero3DCoin() {
  const coinRef = useRef(null);
  const animFrameRef = useRef(null);
  const dragRef = useRef({
    isDragging: false,
    startX: 0,
    startY: 0,
    startRotX: DEFAULT_ROT_X,
    startRotY: 0,
    lastX: 0,
    lastY: 0,
    lastTime: 0,
    vx: 0,
    vy: 0,
    totalDist: 0,
  });

  // Upright 3D perspective so you clearly see straight through the cut-out '3'
  const stateRef = useRef({
    rotX: DEFAULT_ROT_X,
    rotY: -22,
    rotZ: 0,
    levitateY: 0,
    mouseTiltX: 0,
    mouseTiltY: 0,
    time: 0,
  });

  useEffect(() => {
    let prevTimestamp = performance.now();

    const loop = (timestamp) => {
      const dt = Math.min((timestamp - prevTimestamp) / 1000, 0.1);
      prevTimestamp = timestamp;

      const s = stateRef.current;
      const d = dragRef.current;

      s.time += dt;

      if (!d.isDragging) {
        if (Math.abs(d.vx) > 0.05) {
          s.rotY += d.vx;
          d.vx *= 0.94;
        } else {
          s.rotY += 28 * dt;
        }

        const targetRotX = DEFAULT_ROT_X + s.mouseTiltY;
        s.rotX += (targetRotX - s.rotX) * Math.min(dt * 3, 0.15);

        s.levitateY = Math.sin(s.time * 2.2) * 8;
        s.rotZ = Math.sin(s.time * 1.5) * 3;
      }

      if (coinRef.current) {
        const totalRotX = s.rotX;
        const totalRotY = s.rotY + s.mouseTiltX;
        const totalRotZ = s.rotZ;
        const levY = s.levitateY;

        coinRef.current.style.transform = `translate3d(0, ${levY}px, 0) rotateX(${totalRotX}deg) rotateY(${totalRotY}deg) rotateZ(${totalRotZ}deg)`;

        const shadowEl =
          coinRef.current.parentElement?.querySelector('.hero-3d-coin__shadow');
        if (shadowEl) {
          const shadowScale = 1 - levY * 0.015;
          const shadowOpacity = Math.max(0.18, 0.42 - levY * 0.01);
          shadowEl.style.transform = `translate(-50%, -50%) translate3d(0, 62px, -40px) rotateX(90deg) scale(${shadowScale})`;
          shadowEl.style.opacity = shadowOpacity.toString();
        }
      }

      animFrameRef.current = requestAnimationFrame(loop);
    };

    animFrameRef.current = requestAnimationFrame(loop);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  useEffect(() => {
    const onMouseMove = (e) => {
      if (dragRef.current.isDragging) return;
      const { innerWidth, innerHeight } = window;
      const nx = (e.clientX / innerWidth - 0.5) * 2;
      const ny = (e.clientY / innerHeight - 0.5) * 2;

      stateRef.current.mouseTiltX = nx * 14;
      stateRef.current.mouseTiltY = -ny * 10;
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMouseMove);
  }, []);

  const handlePointerDown = useCallback((e) => {
    if (e.button !== undefined && e.button !== 0) return;

    e.currentTarget.setPointerCapture(e.pointerId);

    const d = dragRef.current;
    d.isDragging = true;
    d.startX = e.clientX;
    d.startY = e.clientY;
    d.lastX = e.clientX;
    d.lastY = e.clientY;
    d.lastTime = performance.now();
    d.startRotX = stateRef.current.rotX;
    d.startRotY = stateRef.current.rotY;
    d.totalDist = 0;
    d.vx = 0;
    d.vy = 0;
  }, []);

  const handlePointerMove = useCallback((e) => {
    const d = dragRef.current;
    if (!d.isDragging) return;

    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    d.totalDist =
      Math.hypot(e.clientX - d.lastX, e.clientY - d.lastY) + d.totalDist;

    const now = performance.now();
    const dt = Math.max(1, now - d.lastTime);
    d.vx = ((e.clientX - d.lastX) / dt) * 16;
    d.vy = ((e.clientY - d.lastY) / dt) * 16;
    d.lastX = e.clientX;
    d.lastY = e.clientY;
    d.lastTime = now;

    stateRef.current.rotY = d.startRotY + dx * 0.85;
    stateRef.current.rotX = Math.max(-65, Math.min(65, d.startRotX - dy * 0.55));
  }, []);

  const handlePointerUp = useCallback((e) => {
    const d = dragRef.current;
    if (!d.isDragging) return;
    d.isDragging = false;

    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {}
  }, []);

  return (
    <div className="hero-3d-scene">
      <div className="hero-3d-coin__shadow" aria-hidden="true" />

      <div
        role="presentation"
        className="hero-3d-coin-trigger"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <div ref={coinRef} className="hero-3d-coin">
          {/* 3D extruded metallic cutout thickness slices */}
          {edgeSlices.map((z, idx) => (
            <div
              key={idx}
              className="hero-3d-coin__edge-slice"
              style={{ transform: `translateZ(${z.toFixed(2)}px)` }}
              aria-hidden="true"
            >
              <CoinSvg variant="edge" gradId={`blck-coin-edge-grad-${idx}`} />
            </div>
          ))}

          {/* Front Face */}
          <div className="hero-3d-coin__face hero-3d-coin__face--front" aria-hidden="true">
            <CoinSvg variant="face" gradId="blck-coin-face-front" />
          </div>

          {/* Back Face (mirrored X to match 180deg Y rotation + inner walls) */}
          <div className="hero-3d-coin__face hero-3d-coin__face--back" aria-hidden="true">
            <CoinSvg variant="face" gradId="blck-coin-face-back" mirror />
          </div>
        </div>
      </div>
    </div>
  );
}
