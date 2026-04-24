import { mockUsers } from './mockData';
import { skillCategories, categoryColors } from './mockData';
import type { RadarSkill, SkillCategory } from '../types';

const skillIconEmojis: Record<SkillCategory, string> = {
  language: '🗣️',
  design: '🎨',
  development: '💻',
  music: '🎵',
  cooking: '🍳',
  fitness: '💪',
  photography: '📷',
  writing: '✍️',
  other: '🌟',
};

function generateRadarSkills(centerX: number, centerY: number, maxRadius: number): RadarSkill[] {
  const skills: RadarSkill[] = [];
  const seenSkills = new Map<string, number>();

  mockUsers.forEach((user) => {
    [...user.skills, ...user.needs].forEach((skill) => {
      const key = `${skill.name}-${skill.category}`;
      const count = seenSkills.get(key) || 0;
      seenSkills.set(key, count + 1);
    });
  });

  const uniqueSkills = Array.from(seenSkills.entries()).map(([key, count]) => {
    const [name, category] = key.split('-') as [string, SkillCategory];
    return { name, category, count };
  });

  uniqueSkills.forEach((skill, index) => {
    const angle = (index / uniqueSkills.length) * Math.PI * 2 + Math.random() * 0.3;
    const distance = 50 + Math.random() * (maxRadius - 100);

    const x = centerX + Math.cos(angle) * distance;
    const y = centerY + Math.sin(angle) * distance;

    const randomUser = mockUsers[Math.floor(Math.random() * mockUsers.length)];
    const matchingSkill = [...randomUser.skills, ...randomUser.needs].find(
      (s) => s.name === skill.name
    );

    skills.push({
      id: `radar-skill-${index}`,
      name: skill.name,
      category: skill.category,
      level: matchingSkill?.level || 'intermediate',
      distance,
      angle,
      x,
      y,
      isHit: false,
      hitTime: 0,
      isOnline: mockUsers.some((u) => u.online),
      userCount: skill.count,
    });
  });

  return skills;
}

export { skillIconEmojis, generateRadarSkills };
