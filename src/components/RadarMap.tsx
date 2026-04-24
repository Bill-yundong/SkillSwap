import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { categoryColors, skillCategories } from '../data/mockData';
import { generateRadarSkills, skillIconEmojis } from '../data/radarData';
import type { RadarSkill, Ripple, Particle } from '../types/radar';

interface RadarMapProps {
  isScanning: boolean;
  onSkillHit?: (skill: RadarSkill) => void;
  onScanComplete?: () => void;
}

const CANVAS_SIZE = 500;
const CENTER = CANVAS_SIZE / 2;
const MAX_RADIUS = 220;
const RIPPLE_SPEED = 3;
const PARTICLE_COUNT = 12;

export function RadarMap({ isScanning, onSkillHit, onScanComplete }: RadarMapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [skills, setSkills] = useState<RadarSkill[]>([]);
  const [hitSkills, setHitSkills] = useState<Set<string>>(new Set());
  const [scanAngle, setScanAngle] = useState(0);
  const [scanProgress, setScanProgress] = useState(0);
  const [isInitialized, setIsInitialized] = useState(false);

  const radarSkills = useMemo(() => {
    return generateRadarSkills(CENTER, CENTER, MAX_RADIUS);
  }, []);

  useEffect(() => {
    setSkills(radarSkills);
    setIsInitialized(true);
  }, [radarSkills]);

  const addParticles = useCallback((x: number, y: number, color: string) => {
    const newParticles: Particle[] = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const angle = (i / PARTICLE_COUNT) * Math.PI * 2;
      const speed = 1 + Math.random() * 3;
      newParticles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        maxLife: 1,
        color,
        size: 2 + Math.random() * 3,
      });
    }
    setParticles((prev) => [...prev, ...newParticles]);
  }, []);

  const checkCollision = useCallback(
    (rippleRadius: number) => {
      skills.forEach((skill) => {
        if (skill.isHit) return;

        const distance = Math.sqrt(
          Math.pow(skill.x - CENTER, 2) + Math.pow(skill.y - CENTER, 2)
        );

        const collisionThreshold = 15;
        if (
          Math.abs(distance - rippleRadius) < collisionThreshold &&
          rippleRadius > 20
        ) {
          setSkills((prev) =>
            prev.map((s) =>
              s.id === skill.id ? { ...s, isHit: true, hitTime: Date.now() } : s
            )
          );
          setHitSkills((prev) => new Set([...prev, skill.id]));
          addParticles(skill.x, skill.y, categoryColors[skill.category]);

          if (onSkillHit) {
            onSkillHit(skill);
          }
        }
      });
    },
    [skills, onSkillHit, addParticles]
  );

  useEffect(() => {
    if (!isScanning || ripples.length === 0) return;

    const interval = setInterval(() => {
      setRipples((prev) => {
        const updated = prev
          .map((r) => ({
            ...r,
            radius: r.radius + r.speed,
            opacity: 1 - r.radius / r.maxRadius,
          }))
          .filter((r) => r.radius < r.maxRadius);

        updated.forEach((r) => {
          checkCollision(r.radius);
        });

        const maxRipple = updated.reduce(
          (max, r) => (r.radius > max.radius ? r : max),
          updated[0]
        );
        if (maxRipple) {
          setScanProgress((maxRipple.radius / maxRipple.maxRadius) * 100);
        }

        if (updated.length === 0 && onScanComplete) {
          setTimeout(onScanComplete, 500);
        }

        return updated;
      });
    }, 16);

    return () => clearInterval(interval);
  }, [isScanning, ripples.length, checkCollision, onScanComplete]);

  useEffect(() => {
    if (!isScanning) return;

    const interval = setInterval(() => {
      setScanAngle((prev) => (prev + 2) % 360);
    }, 16);

    return () => clearInterval(interval);
  }, [isScanning]);

  useEffect(() => {
    if (particles.length === 0) return;

    const interval = setInterval(() => {
      setParticles((prev) =>
        prev
          .map((p) => ({
            ...p,
            x: p.x + p.vx,
            y: p.y + p.vy,
            vy: p.vy + 0.1,
            life: p.life - 0.02,
          }))
          .filter((p) => p.life > 0)
      );
    }, 16);

    return () => clearInterval(interval);
  }, [particles.length]);

  useEffect(() => {
    if (isScanning && ripples.length === 0) {
      const initialRipples: Ripple[] = [];
      for (let i = 0; i < 3; i++) {
        initialRipples.push({
          id: i,
          radius: i * 30,
          maxRadius: MAX_RADIUS,
          opacity: 1,
          speed: RIPPLE_SPEED,
        });
      }
      setRipples(initialRipples);
      setSkills(radarSkills.map((s) => ({ ...s, isHit: false, hitTime: 0 })));
      setHitSkills(new Set());
      setScanProgress(0);
      setParticles([]);
    }
  }, [isScanning, ripples.length, radarSkills]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const draw = () => {
      ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

      const bgGradient = ctx.createRadialGradient(
        CENTER,
        CENTER,
        0,
        CENTER,
        CENTER,
        MAX_RADIUS
      );
      bgGradient.addColorStop(0, 'rgba(15, 23, 42, 0.95)');
      bgGradient.addColorStop(0.7, 'rgba(15, 23, 42, 0.9)');
      bgGradient.addColorStop(1, 'rgba(15, 23, 42, 0.7)');

      ctx.fillStyle = bgGradient;
      ctx.beginPath();
      ctx.arc(CENTER, CENTER, MAX_RADIUS, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(139, 92, 246, 0.15)';
      ctx.lineWidth = 1;

      for (let i = 1; i <= 4; i++) {
        const radius = (MAX_RADIUS / 4) * i;
        ctx.beginPath();
        ctx.arc(CENTER, CENTER, radius, 0, Math.PI * 2);
        ctx.stroke();

        if (i % 2 === 0) {
          ctx.fillStyle = 'rgba(148, 163, 184, 0.5)';
          ctx.font = '10px monospace';
          ctx.textAlign = 'center';
          const km = Math.round((i / 4) * 5);
          ctx.fillText(`${km}km`, CENTER + radius + 20, CENTER);
        }
      }

      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(CENTER, CENTER);
        ctx.lineTo(
          CENTER + Math.cos(angle) * MAX_RADIUS,
          CENTER + Math.sin(angle) * MAX_RADIUS
        );
        ctx.stroke();
      }

      if (isScanning) {
        const scanGradient = ctx.createConicGradient(
          (scanAngle * Math.PI) / 180 - Math.PI / 6,
          CENTER,
          CENTER
        );
        scanGradient.addColorStop(0, 'rgba(139, 92, 246, 0)');
        scanGradient.addColorStop(0.2, 'rgba(139, 92, 246, 0.1)');
        scanGradient.addColorStop(0.4, 'rgba(139, 92, 246, 0.3)');
        scanGradient.addColorStop(0.5, 'rgba(139, 92, 246, 0.5)');
        scanGradient.addColorStop(0.6, 'rgba(139, 92, 246, 0.3)');
        scanGradient.addColorStop(0.8, 'rgba(139, 92, 246, 0.1)');
        scanGradient.addColorStop(1, 'rgba(139, 92, 246, 0)');

        ctx.fillStyle = scanGradient;
        ctx.beginPath();
        ctx.moveTo(CENTER, CENTER);
        ctx.arc(
          CENTER,
          CENTER,
          MAX_RADIUS,
          (scanAngle * Math.PI) / 180 - Math.PI / 4,
          (scanAngle * Math.PI) / 180 + Math.PI / 4
        );
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = 'rgba(139, 92, 246, 0.8)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(CENTER, CENTER);
        ctx.lineTo(
          CENTER + Math.cos((scanAngle * Math.PI) / 180) * MAX_RADIUS,
          CENTER + Math.sin((scanAngle * Math.PI) / 180) * MAX_RADIUS
        );
        ctx.stroke();
      }

      ripples.forEach((ripple) => {
        ctx.strokeStyle = `rgba(139, 92, 246, ${ripple.opacity * 0.6})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(CENTER, CENTER, ripple.radius, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = `rgba(167, 139, 250, ${ripple.opacity * 0.3})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(CENTER, CENTER, ripple.radius + 3, 0, Math.PI * 2);
        ctx.stroke();
      });

      skills.forEach((skill) => {
        const color = categoryColors[skill.category];
        const isHit = skill.isHit;
        const timeSinceHit = isHit ? Date.now() - skill.hitTime : 0;
        const pulseScale = isHit && timeSinceHit < 300 ? 1 + Math.sin(timeSinceHit / 50) * 0.3 : 1;
        const nodeRadius = 12 * pulseScale;

        if (isHit) {
          const glowRadius = nodeRadius + 8 + Math.sin(timeSinceHit / 100) * 4;
          const glowGradient = ctx.createRadialGradient(
            skill.x,
            skill.y,
            0,
            skill.x,
            skill.y,
            glowRadius
          );
          glowGradient.addColorStop(0, `${color}60`);
          glowGradient.addColorStop(0.5, `${color}20`);
          glowGradient.addColorStop(1, 'transparent');

          ctx.fillStyle = glowGradient;
          ctx.beginPath();
          ctx.arc(skill.x, skill.y, glowRadius, 0, Math.PI * 2);
          ctx.fill();
        }

        const nodeGradient = ctx.createRadialGradient(
          skill.x - nodeRadius * 0.3,
          skill.y - nodeRadius * 0.3,
          0,
          skill.x,
          skill.y,
          nodeRadius
        );
        nodeGradient.addColorStop(0, isHit ? '#ffffff' : color);
        nodeGradient.addColorStop(1, color);

        ctx.fillStyle = nodeGradient;
        ctx.beginPath();
        ctx.arc(skill.x, skill.y, nodeRadius, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = isHit ? '#ffffff' : 'rgba(15, 23, 42, 0.5)';
        ctx.lineWidth = 2;
        ctx.stroke();

        if (!isHit) {
          ctx.globalAlpha = 0.6;
          ctx.font = `${nodeRadius}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(skillIconEmojis[skill.category], skill.x, skill.y + 1);
          ctx.globalAlpha = 1;
        }

        if (skill.isOnline) {
          ctx.fillStyle = '#10b981';
          ctx.beginPath();
          ctx.arc(skill.x + nodeRadius * 0.7, skill.y - nodeRadius * 0.7, 3, 0, Math.PI * 2);
          ctx.fill();
        }

        if (isHit || ripples.some((r) => Math.abs(r.radius - skill.distance) < 50)) {
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 11px sans-serif';
          ctx.textAlign = 'center';
          
          const textWidth = ctx.measureText(skill.name).width;
          const bgWidth = textWidth + 12;
          const bgHeight = 20;
          const bgX = skill.x - bgWidth / 2;
          const bgY = skill.y + nodeRadius + 8;

          ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
          ctx.beginPath();
          ctx.roundRect(bgX, bgY, bgWidth, bgHeight, 4);
          ctx.fill();

          ctx.fillStyle = '#ffffff';
          ctx.fillText(skill.name, skill.x, bgY + bgHeight / 2 + 3);

          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.roundRect(bgX, bgY - 2, bgWidth, 2, 2);
          ctx.fill();
        }
      });

      particles.forEach((particle) => {
        ctx.globalAlpha = particle.life;
        ctx.fillStyle = particle.color;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size * particle.life, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      });

      const centerGradient = ctx.createRadialGradient(
        CENTER,
        CENTER,
        0,
        CENTER,
        CENTER,
        20
      );
      centerGradient.addColorStop(0, '#ffffff');
      centerGradient.addColorStop(0.3, '#c4b5fd');
      centerGradient.addColorStop(0.6, '#8b5cf6');
      centerGradient.addColorStop(1, 'rgba(139, 92, 246, 0)');

      ctx.fillStyle = centerGradient;
      ctx.beginPath();
      ctx.arc(CENTER, CENTER, 20, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = isScanning ? '#ffffff' : '#a78bfa';
      ctx.beginPath();
      ctx.arc(CENTER, CENTER, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();

      if (isScanning) {
        const time = Date.now() / 500;
        const pulseRadius = 6 + Math.sin(time) * 3;
        ctx.strokeStyle = `rgba(139, 92, 246, ${0.5 + Math.sin(time) * 0.3})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(CENTER, CENTER, pulseRadius, 0, Math.PI * 2);
        ctx.stroke();
      }

      animationRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [
    skills,
    ripples,
    particles,
    isScanning,
    scanAngle,
  ]);

  return (
    <div className="relative flex flex-col items-center">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-violet-500/20 to-indigo-500/20 rounded-full blur-2xl" />

        <canvas
          ref={canvasRef}
          width={CANVAS_SIZE}
          height={CANVAS_SIZE}
          className="relative z-10 rounded-full"
        />

        {isScanning && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20"
          >
            <div className="bg-slate-900/90 backdrop-blur-sm rounded-xl px-4 py-2">
              <div className="flex items-center gap-3">
                <div className="flex space-x-1">
                  <motion.div
                    className="w-2 h-2 bg-violet-400 rounded-full"
                    animate={{ scale: [1, 1.5, 1] }}
                    transition={{ duration: 0.8, repeat: Infinity }}
                  />
                  <motion.div
                    className="w-2 h-2 bg-violet-400 rounded-full"
                    animate={{ scale: [1, 1.5, 1] }}
                    transition={{ duration: 0.8, repeat: Infinity, delay: 0.2 }}
                  />
                  <motion.div
                    className="w-2 h-2 bg-violet-400 rounded-full"
                    animate={{ scale: [1, 1.5, 1] }}
                    transition={{ duration: 0.8, repeat: Infinity, delay: 0.4 }}
                  />
                </div>
                <span className="text-sm text-violet-200 font-medium">
                  扫描中... {Math.round(scanProgress)}%
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </motion.div>

      <AnimatePresence>
        {hitSkills.size > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="mt-4 flex flex-wrap justify-center gap-2"
          >
            {skills
              .filter((s) => s.isHit)
              .map((skill) => (
                <motion.div
                  key={skill.id}
                  initial={{ scale: 0, rotate: -10 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{
                    type: 'spring',
                    stiffness: 500,
                    damping: 15,
                  }}
                  className="group relative"
                >
                  <motion.div
                    animate={
                      Date.now() - skill.hitTime < 500
                        ? {
                            x: [0, -3, 3, -3, 3, 0],
                            rotate: [0, -2, 2, -2, 2, 0],
                          }
                        : {}
                    }
                    transition={{ duration: 0.4 }}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl shadow-lg cursor-default"
                    style={{
                      backgroundColor: categoryColors[skill.category] + '20',
                      border: `2px solid ${categoryColors[skill.category]}`,
                    }}
                  >
                    <span className="text-lg">{skillIconEmojis[skill.category]}</span>
                    <span
                      className="text-sm font-semibold"
                      style={{ color: categoryColors[skill.category] }}
                    >
                      {skill.name}
                    </span>
                    <span className="text-xs text-gray-500 bg-white/50 px-2 py-0.5 rounded-full">
                      {skill.userCount}人
                    </span>
                  </motion.div>
                </motion.div>
              ))}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-4 flex flex-wrap justify-center gap-3">
        {Object.entries(skillCategories).map(([key, label]) => (
          <div key={key} className="flex items-center gap-1.5 text-xs text-gray-500">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: categoryColors[key as keyof typeof categoryColors] }}
            />
            <span>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
