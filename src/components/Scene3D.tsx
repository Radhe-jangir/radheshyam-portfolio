import React, { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

function buildIcosahedron(): { vertices: Vec3[]; edges: [number, number][] } {
  const phi = (1 + Math.sqrt(5)) / 2;
  const raw: Vec3[] = [
    { x: -1, y: phi, z: 0 },
    { x: 1, y: phi, z: 0 },
    { x: -1, y: -phi, z: 0 },
    { x: 1, y: -phi, z: 0 },
    { x: 0, y: -1, z: phi },
    { x: 0, y: 1, z: phi },
    { x: 0, y: -1, z: -phi },
    { x: 0, y: 1, z: -phi },
    { x: phi, y: 0, z: -1 },
    { x: phi, y: 0, z: 1 },
    { x: -phi, y: 0, z: -1 },
    { x: -phi, y: 0, z: 1 },
  ];

  const vertices = raw.map((v) => {
    const len = Math.hypot(v.x, v.y, v.z);
    return { x: v.x / len, y: v.y / len, z: v.z / len };
  });

  const edges: [number, number][] = [];
  for (let i = 0; i < vertices.length; i++) {
    for (let j = i + 1; j < vertices.length; j++) {
      const d = Math.hypot(
        vertices[i].x - vertices[j].x,
        vertices[i].y - vertices[j].y,
        vertices[i].z - vertices[j].z
      );
      if (d < 1.15) {
        edges.push([i, j]);
      }
    }
  }
  return { vertices, edges };
}

function buildInnerCube(): { vertices: Vec3[]; edges: [number, number][] } {
  const s = 0.52;
  const vertices: Vec3[] = [
    { x: -s, y: -s, z: -s },
    { x: s, y: -s, z: -s },
    { x: s, y: s, z: -s },
    { x: -s, y: s, z: -s },
    { x: -s, y: -s, z: s },
    { x: s, y: -s, z: s },
    { x: s, y: s, z: s },
    { x: -s, y: s, z: s },
  ];
  const edges: [number, number][] = [
    [0, 1], [1, 2], [2, 3], [3, 0],
    [4, 5], [5, 6], [6, 7], [7, 4],
    [0, 4], [1, 5], [2, 6], [3, 7],
  ];
  return { vertices, edges };
}

function rotatePoint(p: Vec3, ax: number, ay: number, az: number): Vec3 {
  // Rotate around X
  let y = p.y * Math.cos(ax) - p.z * Math.sin(ax);
  let z = p.y * Math.sin(ax) + p.z * Math.cos(ax);
  let x = p.x;
  // Rotate around Y
  const x2 = x * Math.cos(ay) + z * Math.sin(ay);
  const z2 = -x * Math.sin(ay) + z * Math.cos(ay);
  x = x2;
  z = z2;
  // Rotate around Z
  const x3 = x * Math.cos(az) - y * Math.sin(az);
  const y3 = x * Math.sin(az) + y * Math.cos(az);
  return { x: x3, y: y3, z };
}

const ICOSAHEDRON = buildIcosahedron();
const INNER_CUBE = buildInnerCube();

export const Scene3D: React.FC<{ className?: string }> = ({ className = '' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { theme } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isDark = theme === 'dark';

    const palette = isDark
      ? {
          accent: '187, 243, 107',
          wire: '154, 168, 191',
          glow: 'rgba(187, 243, 107, 0.22)',
          core: 'rgba(187, 243, 107, 0.9)',
          ring: 'rgba(187, 243, 107, 0.28)',
          orbitDot: '#bbf36b',
        }
      : {
          accent: '77, 118, 20',
          wire: '89, 102, 123',
          glow: 'rgba(124, 181, 24, 0.16)',
          core: 'rgba(77, 118, 20, 0.85)',
          ring: 'rgba(77, 118, 20, 0.24)',
          orbitDot: '#4d7614',
        };

    // Orbit ring points
    const ringCount = 56;
    const ringPoints: Vec3[] = Array.from({ length: ringCount }, (_, i) => {
      const t = (i / ringCount) * Math.PI * 2;
      return { x: Math.cos(t) * 1.38, y: Math.sin(t) * 1.38, z: 0 };
    });

    let width = 0;
    let height = 0;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let targetMouseX = 0;
    let targetMouseY = 0;
    let mouseX = 0;
    let mouseY = 0;
    let angle = 0;
    let rafId = 0;

    const handleMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      targetMouseX = nx * 0.55;
      targetMouseY = ny * 0.45;
    };

    window.addEventListener('pointermove', handleMove, { passive: true });

    const project = (p: Vec3, scale: number, cx: number, cy: number) => {
      const fov = 3.8;
      const zOffset = p.z + fov;
      const persp = fov / zOffset;
      return {
        sx: cx + p.x * scale * persp,
        sy: cy + p.y * scale * persp,
        depth: persp,
        z: p.z,
      };
    };

    const drawRing = (
      tiltX: number,
      tiltY: number,
      tiltZ: number,
      radiusScale: number,
      scale: number,
      cx: number,
      cy: number,
      alpha: number,
      dotPhase: number
    ) => {
      ctx.beginPath();
      const projected = ringPoints.map((pt) => {
        const rp = rotatePoint(
          { x: pt.x * radiusScale, y: pt.y * radiusScale, z: pt.z },
          tiltX,
          tiltY,
          tiltZ
        );
        return project(rp, scale, cx, cy);
      });
      projected.forEach((p, i) => {
        if (i === 0) ctx.moveTo(p.sx, p.sy);
        else ctx.lineTo(p.sx, p.sy);
      });
      ctx.closePath();
      ctx.strokeStyle = `rgba(${palette.accent}, ${alpha})`;
      ctx.lineWidth = 1.1;
      ctx.stroke();

      // Orbiting satellite node
      const idx = Math.floor(dotPhase) % projected.length;
      const sat = projected[idx];
      ctx.beginPath();
      ctx.arc(sat.sx, sat.sy, 3.2 * sat.depth, 0, Math.PI * 2);
      ctx.fillStyle = palette.orbitDot;
      ctx.fill();
    };

    const render = () => {
      if (width === 0 || height === 0) {
        if (!reducedMotion) rafId = requestAnimationFrame(render);
        return;
      }
      ctx.clearRect(0, 0, width, height);

      mouseX += (targetMouseX - mouseX) * 0.06;
      mouseY += (targetMouseY - mouseY) * 0.06;

      const cx = width * 0.5;
      const cy = height * 0.5;
      const scale = Math.min(width, height) * 0.34;

      // Ambient radial glow behind the polyhedron
      const grad = ctx.createRadialGradient(cx, cy, scale * 0.05, cx, cy, scale * 1.45);
      grad.addColorStop(0, palette.glow);
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      const ax = angle * 0.42 + mouseY * 0.9;
      const ay = angle * 0.65 + mouseX * 1.1;
      const az = angle * 0.18;

      // Draw orbital gyroscope rings
      drawRing(1.05 + mouseY * 0.4, angle * 0.25 + mouseX * 0.4, 0.2, 1.0, scale, cx, cy, 0.28, angle * 14);
      drawRing(0.45 + mouseY * 0.3, -angle * 0.35 + mouseX * 0.3, 1.1, 0.88, scale, cx, cy, 0.2, angle * 19 + 20);

      // Inner spinning cube
      const cubeProj = INNER_CUBE.vertices.map((v) =>
        project(rotatePoint(v, -ax * 1.15, -ay * 1.05, az * 0.8), scale, cx, cy)
      );
      INNER_CUBE.edges.forEach(([a, b]) => {
        const p1 = cubeProj[a];
        const p2 = cubeProj[b];
        const avgDepth = (p1.z + p2.z) * 0.5;
        const alpha = 0.22 + Math.max(0, (avgDepth + 1) * 0.26);
        ctx.beginPath();
        ctx.moveTo(p1.sx, p1.sy);
        ctx.lineTo(p2.sx, p2.sy);
        ctx.strokeStyle = `rgba(${palette.accent}, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1.25;
        ctx.stroke();
      });

      // Outer icosahedron
      const icoProj = ICOSAHEDRON.vertices.map((v) =>
        project(rotatePoint(v, ax, ay, az), scale, cx, cy)
      );

      // Depth-sorted edges
      const sortedEdges = ICOSAHEDRON.edges
        .map(([a, b]) => ({
          p1: icoProj[a],
          p2: icoProj[b],
          z: (icoProj[a].z + icoProj[b].z) * 0.5,
        }))
        .sort((e1, e2) => e2.z - e1.z);

      sortedEdges.forEach(({ p1, p2, z }) => {
        const frontness = Math.max(0, Math.min(1, (1 - z) * 0.5));
        const alpha = 0.14 + frontness * 0.48;
        ctx.beginPath();
        ctx.moveTo(p1.sx, p1.sy);
        ctx.lineTo(p2.sx, p2.sy);
        ctx.strokeStyle =
          frontness > 0.55
            ? `rgba(${palette.accent}, ${alpha.toFixed(3)})`
            : `rgba(${palette.wire}, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 0.9 + frontness * 1.1;
        ctx.stroke();
      });

      // Vertices sorted back-to-front
      const sortedVerts = [...icoProj].sort((a, b) => b.z - a.z);
      sortedVerts.forEach((p) => {
        const frontness = Math.max(0, Math.min(1, (1 - p.z) * 0.5));
        const r = 2 + frontness * 3.3;
        if (frontness > 0.6) {
          ctx.beginPath();
          ctx.arc(p.sx, p.sy, r * 2.4, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${palette.accent}, ${(frontness * 0.2).toFixed(3)})`;
          ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
        ctx.fillStyle =
          frontness > 0.5
            ? `rgba(${palette.accent}, ${(0.45 + frontness * 0.55).toFixed(3)})`
            : `rgba(${palette.wire}, ${(0.3 + frontness * 0.45).toFixed(3)})`;
        ctx.fill();
      });

      // Pulsing core nucleus
      const pulse = 1 + Math.sin(angle * 3.2) * 0.15;
      ctx.beginPath();
      ctx.arc(cx, cy, 4.5 * pulse, 0, Math.PI * 2);
      ctx.fillStyle = palette.core;
      ctx.fill();

      if (!reducedMotion) {
        angle += 0.008;
        rafId = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('pointermove', handleMove);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      className={`scene3d-canvas ${className}`}
      aria-hidden="true"
    />
  );
};
