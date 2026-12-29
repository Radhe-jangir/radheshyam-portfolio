import React, { useRef, useState } from 'react';

interface Tilt3DCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  maxTilt?: number;
  baseRotateX?: number;
  baseRotateY?: number;
  baseRotateZ?: number;
  glare?: boolean;
  as?: 'div' | 'article';
}

export const Tilt3DCard: React.FC<Tilt3DCardProps> = ({
  children,
  className = '',
  style,
  maxTilt = 9,
  baseRotateX = 0,
  baseRotateY = 0,
  baseRotateZ = 0,
  glare = true,
  as = 'div',
  ...rest
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [transform, setTransform] = useState<string>(
    `perspective(1100px) rotateX(${baseRotateX}deg) rotateY(${baseRotateY}deg) rotateZ(${baseRotateZ}deg)`
  );
  const [glarePos, setGlarePos] = useState<{ x: number; y: number; active: boolean }>({
    x: 50,
    y: 50,
    active: false,
  });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = cardRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    const rx = baseRotateX + (0.5 - py) * maxTilt * 2;
    const ry = baseRotateY + (px - 0.5) * maxTilt * 2;

    setTransform(
      `perspective(1100px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${(
        baseRotateZ * 0.4
      ).toFixed(2)}deg) translateZ(6px)`
    );
    if (glare) {
      setGlarePos({ x: px * 100, y: py * 100, active: true });
    }
  };

  const handlePointerLeave = () => {
    setTransform(
      `perspective(1100px) rotateX(${baseRotateX}deg) rotateY(${baseRotateY}deg) rotateZ(${baseRotateZ}deg)`
    );
    if (glare) {
      setGlarePos((prev) => ({ ...prev, active: false }));
    }
  };

  const Component = as;

  return (
    <Component
      ref={cardRef as React.RefObject<HTMLDivElement>}
      className={`tilt3d-card ${glarePos.active ? 'is-tilting' : ''} ${className}`}
      style={{
        ...style,
        transform,
      }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      {...rest}
    >
      {children}
      {glare && (
        <span
          className="tilt3d-glare"
          aria-hidden="true"
          style={{
            opacity: glarePos.active ? 1 : 0,
            background: `radial-gradient(420px circle at ${glarePos.x}% ${glarePos.y}%, var(--glare-color), transparent 55%)`,
          }}
        />
      )}
    </Component>
  );
};
