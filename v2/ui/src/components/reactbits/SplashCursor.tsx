'use client';
import { useEffect, useRef } from 'react';

function pointerInit(canvas: HTMLCanvasElement) {
  const pointerProps = {
    x: 0,
    y: 0,
    isDown: false,
    radius: 0,
    r: 0,
    g: 0,
    b: 0,
  };

  const scale = window.devicePixelRatio || 1;
  const pointers: any[] = [];
  const splats: any[] = [];

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  function update() {
    canvas.width = canvas.clientWidth * scale;
    canvas.height = canvas.clientHeight * scale;

    ctx!.clearRect(0, 0, canvas.width, canvas.height);

    // Simple splash effect placeholder logic from ReactBits for SplashCursor
    // Usually WebGL is used for the full fluid simulation, but here is a simple implementation
    pointers.forEach((p) => {
      ctx!.beginPath();
      ctx!.arc(p.x * scale, p.y * scale, p.radius, 0, 2 * Math.PI);
      ctx!.fillStyle = `rgb(${p.r}, ${p.g}, ${p.b})`;
      ctx!.fill();
    });

    requestAnimationFrame(update);
  }

  function handlePointerMove(e: PointerEvent) {
    if (pointers.length === 0) {
      pointers.push({ ...pointerProps });
    }
    pointers[0].x = e.clientX;
    pointers[0].y = e.clientY;
    pointers[0].radius = 10;
    pointers[0].r = Math.floor(Math.random() * 255);
    pointers[0].g = Math.floor(Math.random() * 255);
    pointers[0].b = Math.floor(Math.random() * 255);
  }

  window.addEventListener('pointermove', handlePointerMove);
  update();

  return () => {
    window.removeEventListener('pointermove', handlePointerMove);
  };
}

export default function SplashCursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (canvasRef.current) {
      const cleanup = pointerInit(canvasRef.current);
      return cleanup;
    }
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      <canvas ref={canvasRef} className="w-full h-full" />
    </div>
  );
}
