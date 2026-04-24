import type { SkillCategory, SkillLevel } from './types';

export interface RadarSkill {
  id: string;
  name: string;
  category: SkillCategory;
  level: SkillLevel;
  distance: number;
  angle: number;
  x: number;
  y: number;
  isHit: boolean;
  hitTime: number;
  isOnline: boolean;
  userCount: number;
}

export interface Ripple {
  id: number;
  radius: number;
  maxRadius: number;
  opacity: number;
  speed: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export interface RadarConfig {
  centerX: number;
  centerY: number;
  maxDistance: number;
  scanSpeed: number;
  rippleCount: number;
}
