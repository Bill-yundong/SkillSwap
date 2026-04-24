export interface Skill {
  id: string;
  name: string;
  category: SkillCategory;
  description: string;
  level: SkillLevel;
  tags: string[];
}

export interface User {
  id: string;
  name: string;
  avatar: string;
  bio: string;
  location: string;
  skills: Skill[];
  needs: Skill[];
  rating: number;
  reviewCount: number;
  online: boolean;
}

export interface SkillExchange {
  id: string;
  fromUser: User;
  toUser: User;
  offeredSkill: Skill;
  requestedSkill: Skill;
  status: ExchangeStatus;
  createdAt: Date;
  messages: Message[];
}

export interface Message {
  id: string;
  senderId: string;
  content: string;
  timestamp: Date;
  isRead: boolean;
}

export type SkillCategory = 
  | 'language'
  | 'design'
  | 'development'
  | 'music'
  | 'cooking'
  | 'fitness'
  | 'photography'
  | 'writing'
  | 'other';

export type SkillLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert';

export type ExchangeStatus = 'pending' | 'accepted' | 'in_progress' | 'completed' | 'cancelled';

export interface SkillNode {
  id: string;
  name: string;
  category: SkillCategory;
  x: number;
  y: number;
  radius: number;
  color: string;
  connections: string[];
}

export interface MatchResult {
  user: User;
  matchScore: number;
  compatibleSkills: {
    offered: Skill;
    requested: Skill;
  }[];
}
