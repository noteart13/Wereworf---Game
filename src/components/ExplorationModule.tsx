
import React, { useRef, useEffect, useState } from 'react';
import { Player, RoleType } from '../game/types';

interface ExplorationProps {
  players: Player[];
  onPlayerAction: (type: string, targetId?: string) => void;
  onPhaseEnd: (collectedItems: string[]) => void;
}

const ExplorationModule: React.FC<ExplorationProps> = ({ players, onPlayerAction, onPhaseEnd }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [playerPosition, setPlayerPosition] = useState({ x: 400, y: 300 });
  const [timeLeft, setTimeLeft] = useState(60); // 60 seconds of exploration

  // Simple Movement
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      setPlayerPosition(prev => {
        let { x, y } = prev;
        const speed = 8;
        if (e.key === 'w' || e.key === 'ArrowUp') y -= speed;
        if (e.key === 's' || e.key === 'ArrowDown') y += speed;
        if (e.key === 'a' || e.key === 'ArrowLeft') x -= speed;
        if (e.key === 'd' || e.key === 'ArrowRight') x += speed;
        
        // Bounds
        x = Math.max(0, Math.min(800, x));
        y = Math.max(0, Math.min(600, y));
        return { x, y };
      });
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Timer
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          clearInterval(timer);
          onPhaseEnd([]);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [onPhaseEnd]);

  // Render Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let frameId: number;
    const render = () => {
      ctx.clearRect(0, 0, 800, 600);

      // Background (Dark forest vibe)
      ctx.fillStyle = '#1a2e1a';
      ctx.fillRect(0, 0, 800, 600);
      
      // Draw Trees (Randomized pattern placeholders)
      ctx.fillStyle = '#0a1a0a';
      for (let i = 0; i < 50; i++) {
        const tx = (i * 12345) % 800;
        const ty = (i * 54321) % 600;
        ctx.beginPath();
        ctx.arc(tx, ty, 15, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw Items (Simple blue crystals as placeholder items)
      ctx.fillStyle = '#4488ff';
      for (let i = 0; i < 10; i++) {
        const ix = (i * 33333) % 800;
        const iy = (i * 77777) % 600;
        const distToPlayer = Math.hypot(ix - playerPosition.x, iy - playerPosition.y);
        
        if (distToPlayer < 250) {
          ctx.beginPath();
          ctx.moveTo(ix, iy - 10);
          ctx.lineTo(ix + 6, iy);
          ctx.lineTo(ix, iy + 10);
          ctx.lineTo(ix - 6, iy);
          ctx.fill();
          
          if (distToPlayer < 30) {
             ctx.fillStyle = 'white';
             ctx.font = '10px Inter';
             ctx.fillText('Nhấn E để nhặt', ix - 30, iy - 15);
          }
        }
      }

      // Draw Fog of War (Gradient around player)
      const gradient = ctx.createRadialGradient(
        playerPosition.x, playerPosition.y, 50,
        playerPosition.x, playerPosition.y, 250
      );
      gradient.addColorStop(0, 'rgba(0,0,0,0)');
      gradient.addColorStop(1, 'rgba(0,0,0,0.85)');
      
      // Fill the fog
      ctx.fillStyle = gradient;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(playerPosition.x, playerPosition.y, 250, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';

      // Draw Other Players
      players.filter(p => p.id !== 'player_1' && p.isAlive).forEach(p => {
        const dist = Math.hypot(p.position.x - playerPosition.x, p.position.y - playerPosition.y);
        if (dist < 250) {
          // Visible
          ctx.fillStyle = '#ff4444'; // Subtle glow for AI
          ctx.beginPath();
          ctx.arc(p.position.x, p.position.y, 10, 0, Math.PI * 2);
          ctx.fill();
          
          if (dist < 80) {
            ctx.fillStyle = 'white';
            ctx.font = '10px Inter';
            ctx.fillText(p.name, p.position.x - 10, p.position.y - 15);
          } else {
             ctx.fillStyle = 'rgba(255,255,255,0.5)';
             ctx.fillText('???', p.position.x - 10, p.position.y - 15);
          }
        }
      });

      // Draw Home Player
      ctx.fillStyle = '#44ff44';
      ctx.beginPath();
      ctx.arc(playerPosition.x, playerPosition.y, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'white';
      ctx.lineWidth = 2;
      ctx.stroke();

      frameId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(frameId);
  }, [players, playerPosition]);

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center bg-black overflow-hidden rounded-xl border border-white/10 shadow-2xl">
      <div className="absolute top-4 left-4 z-10 px-4 py-2 bg-black/60 backdrop-blur-md rounded-lg border border-white/20 text-white font-mono">
        <div className="text-xs opacity-60">THỜI GIAN CÒN LẠI</div>
        <div className="text-xl font-bold">{Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}</div>
      </div>

      <div className="absolute top-4 right-4 z-10 space-y-2">
        <div className="px-3 py-1 bg-green-900/40 text-green-300 text-xs rounded-full border border-green-500/30">
          ● PHA THĂM DÒ (NGÀY)
        </div>
      </div>

      <canvas 
        ref={canvasRef} 
        width={800} 
        height={600} 
        className="cursor-crosshair w-full aspect-[4/3] max-w-4xl max-h-[70vh]"
      />

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-4 pointer-events-none">
        <div className="px-4 py-2 bg-black/50 backdrop-blur rounded-lg border border-white/10 text-white/70 text-sm">
          Sử dụng <span className="text-white font-bold">WASD</span> để di chuyển
        </div>
      </div>
    </div>
  );
};

export default ExplorationModule;
