import { motion } from 'framer-motion';
import type { Skill, SkillCategory, SkillLevel } from '../types';
import { 
  categoryColors, 
  categoryBgColors, 
  categoryTextColors, 
  skillCategories,
  levelLabels 
} from '../data/mockData';

interface SkillCardProps {
  skill: Skill;
  type: 'offer' | 'need';
  isSelected?: boolean;
  onClick?: () => void;
  index?: number;
}

const levelColors: Record<SkillLevel, string> = {
  beginner: 'bg-green-100 text-green-700',
  intermediate: 'bg-blue-100 text-blue-700',
  advanced: 'bg-purple-100 text-purple-700',
  expert: 'bg-amber-100 text-amber-700',
};

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (index: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: index * 0.1,
      duration: 0.4,
      ease: 'easeOut',
    },
  }),
  hover: {
    scale: 1.03,
    y: -5,
    transition: {
      duration: 0.3,
      ease: 'easeOut',
    },
  },
  tap: {
    scale: 0.98,
  },
};

const shimmerVariants = {
  animate: {
    backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
    transition: {
      duration: 3,
      repeat: Infinity,
      ease: 'linear',
    },
  },
};

export function SkillCard({ 
  skill, 
  type, 
  isSelected = false, 
  onClick,
  index = 0 
}: SkillCardProps) {
  const categoryColor = categoryColors[skill.category];
  const categoryBgColor = categoryBgColors[skill.category];
  const categoryTextColor = categoryTextColors[skill.category];

  return (
    <motion.div
      custom={index}
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      whileHover="hover"
      whileTap="tap"
      onClick={onClick}
      className={`
        relative p-4 rounded-xl cursor-pointer overflow-hidden
        ${isSelected 
          ? 'ring-2 ring-violet-500 bg-violet-50' 
          : 'bg-white shadow-sm hover:shadow-md'
        }
        ${type === 'need' ? 'border-l-4 border-rose-400' : 'border-l-4 border-emerald-400'}
        transition-shadow
      `}
    >
      {isSelected && (
        <motion.div
          variants={shimmerVariants}
          animate="animate"
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `linear-gradient(90deg, transparent, rgba(139, 92, 246, 0.08), transparent)`,
            backgroundSize: '200% 100%',
          }}
        />
      )}

      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <div 
            className={`w-3 h-3 rounded-full`}
            style={{ backgroundColor: categoryColor }}
          />
          <h4 className="font-semibold text-gray-800">{skill.name}</h4>
        </div>
        <span className={`
          text-xs px-2 py-1 rounded-full font-medium
          ${levelColors[skill.level]}
        `}>
          {levelLabels[skill.level]}
        </span>
      </div>

      <p className="text-sm text-gray-600 mb-3 line-clamp-2">
        {skill.description}
      </p>

      <div className="flex items-center justify-between">
        <span className={`
          text-xs px-2 py-1 rounded-full font-medium
          ${categoryBgColor} ${categoryTextColor}
        `}>
          {skillCategories[skill.category]}
        </span>
        
        <div className="flex flex-wrap gap-1">
          {skill.tags.slice(0, 2).map((tag) => (
            <span 
              key={tag} 
              className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded"
            >
              #{tag}
            </span>
          ))}
          {skill.tags.length > 2 && (
            <span className="text-xs text-gray-400">+{skill.tags.length - 2}</span>
          )}
        </div>
      </div>

      <motion.div
        className="absolute top-2 right-2 opacity-50"
        animate={isSelected ? { rotate: 360 } : {}}
        transition={{ duration: 0.5 }}
      >
        {type === 'offer' ? (
          <svg className="w-5 h-5 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
        ) : (
          <svg className="w-5 h-5 text-rose-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
        )}
      </motion.div>
    </motion.div>
  );
}
