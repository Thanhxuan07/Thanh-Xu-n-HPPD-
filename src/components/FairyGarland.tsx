import React from 'react';

export const FairyGarland: React.FC = () => {
  const bulbs = Array.from({ length: 18 }).map((_, i) => ({
    x: (i / 17) * 100,
    y: 12 + Math.sin((i / 17) * Math.PI * 3) * 8 + (i % 2 === 0 ? 12 : 4),
    dur: `${2 + (i % 5) * 0.45}s`,
    delay: `${(i % 7) * 0.25}s`,
    color: i % 5 === 0 ? '#ffcf70' : i % 3 === 0 ? '#f7e5b5' : '#ffdf9e',
  }));

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-20 h-16 overflow-hidden opacity-85"
    >
      <svg
        viewBox="0 0 100 18"
        preserveAspectRatio="none"
        className="h-12 w-full"
        fill="none"
      >
        <path
          d="M0 3 Q 16 14, 33 4 T 66 5 T 100 3"
          stroke="rgba(232, 200, 130, 0.28)"
          strokeWidth="0.25"
        />
      </svg>
      {bulbs.map((b, i) => (
        <span
          key={i}
          className="twinkle-dot absolute rounded-full"
          style={
            {
              left: `${b.x}%`,
              top: `${Math.max(4, Math.min(34, b.y * 0.72))}px`,
              width: i % 2 === 0 ? '6px' : '4.5px',
              height: i % 2 === 0 ? '6px' : '4.5px',
              backgroundColor: b.color,
              boxShadow: `0 0 12px 3px rgba(255, 205, 110, 0.75)`,
              '--twinkle-dur': b.dur,
              '--twinkle-delay': b.delay,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
};
