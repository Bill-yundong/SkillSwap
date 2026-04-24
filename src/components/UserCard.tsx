import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { User } from '../types';
import { SkillCard } from './SkillCard';

interface UserCardProps {
  user: User;
  index?: number;
  onInitiateExchange?: (user: User) => void;
}

const cardVariants = {
  hidden: { opacity: 0, scale: 0.95, y: 30 },
  visible: (index: number) => ({
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      delay: index * 0.15,
      duration: 0.5,
      ease: [0.25, 0.46, 0.45, 0.94],
    },
  }),
  exit: {
    opacity: 0,
    scale: 0.95,
    transition: { duration: 0.3 },
  },
};

const expandVariants = {
  collapsed: { height: 'auto' },
  expanded: { height: 'auto' },
};

const contentVariants = {
  hidden: { opacity: 0, height: 0 },
  visible: {
    opacity: 1,
    height: 'auto',
    transition: {
      duration: 0.4,
      ease: 'easeInOut',
    },
  },
};

export function UserCard({ user, index = 0, onInitiateExchange }: UserCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [selectedOfferSkill, setSelectedOfferSkill] = useState<string | null>(null);
  const [selectedNeedSkill, setSelectedNeedSkill] = useState<string | null>(null);

  const canInitiateExchange = selectedOfferSkill !== null && selectedNeedSkill !== null;

  const handleInitiateExchange = () => {
    if (onInitiateExchange) {
      onInitiateExchange(user);
    }
  };

  return (
    <motion.div
      custom={index}
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100"
    >
      <motion.div
        onClick={() => setIsExpanded(!isExpanded)}
        className="p-6 cursor-pointer hover:bg-gray-50 transition-colors"
        whileHover={{ backgroundColor: 'rgba(249, 250, 251, 1)' }}
      >
        <div className="flex items-center gap-4">
          <div className="relative">
            <img
              src={user.avatar}
              alt={user.name}
              className="w-16 h-16 rounded-full border-4 border-gray-100"
            />
            {user.online && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute bottom-0 right-0 w-5 h-5 bg-emerald-500 rounded-full border-4 border-white"
              />
            )}
          </div>

          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-lg font-bold text-gray-800">{user.name}</h3>
              {user.online && (
                <span className="text-xs text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                  在线
                </span>
              )}
            </div>
            <p className="text-sm text-gray-500 mb-2 line-clamp-1">{user.bio}</p>
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-1">
                <svg className="w-4 h-4 text-amber-500" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
                <span className="font-semibold text-gray-700">{user.rating}</span>
                <span className="text-gray-400">({user.reviewCount} 评价)</span>
              </div>
              <div className="flex items-center gap-1 text-gray-500">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span>{user.location}</span>
              </div>
            </div>
          </div>

          <motion.div
            animate={{ rotate: isExpanded ? 180 : 0 }}
            transition={{ duration: 0.3 }}
            className="flex-shrink-0"
          >
            <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </motion.div>
        </div>

        <div className="flex items-center gap-6 mt-4 pt-4 border-t border-gray-100">
          <div className="flex items-center gap-2">
            <span className="text-emerald-500 font-medium text-sm">
              提供 {user.skills.length} 项技能
            </span>
            <div className="flex -space-x-2">
              {user.skills.slice(0, 3).map((skill) => (
                <div
                  key={skill.id}
                  className="w-6 h-6 rounded-full border-2 border-white bg-emerald-100 flex items-center justify-center"
                >
                  <span className="text-xs text-emerald-600 font-bold">
                    {skill.name.charAt(0)}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-rose-500 font-medium text-sm">
              需要 {user.needs.length} 项技能
            </span>
            <div className="flex -space-x-2">
              {user.needs.slice(0, 3).map((skill) => (
                <div
                  key={skill.id}
                  className="w-6 h-6 rounded-full border-2 border-white bg-rose-100 flex items-center justify-center"
                >
                  <span className="text-xs text-rose-600 font-bold">
                    {skill.name.charAt(0)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            variants={contentVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
            className="border-t border-gray-100"
          >
            <div className="p-6 space-y-6">
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-3 h-3 rounded-full bg-emerald-500" />
                  <h4 className="font-semibold text-gray-800">提供的技能</h4>
                  {selectedOfferSkill && (
                    <span className="text-xs text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                      已选择 1 项
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {user.skills.map((skill, idx) => (
                    <SkillCard
                      key={skill.id}
                      skill={skill}
                      type="offer"
                      isSelected={selectedOfferSkill === skill.id}
                      onClick={() => setSelectedOfferSkill(
                        selectedOfferSkill === skill.id ? null : skill.id
                      )}
                      index={idx}
                    />
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-3 h-3 rounded-full bg-rose-500" />
                  <h4 className="font-semibold text-gray-800">需要的技能</h4>
                  {selectedNeedSkill && (
                    <span className="text-xs text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full">
                      已选择 1 项
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {user.needs.map((skill, idx) => (
                    <SkillCard
                      key={skill.id}
                      skill={skill}
                      type="need"
                      isSelected={selectedNeedSkill === skill.id}
                      onClick={() => setSelectedNeedSkill(
                        selectedNeedSkill === skill.id ? null : skill.id
                      )}
                      index={idx}
                    />
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100">
                <motion.button
                  whileHover={{ scale: canInitiateExchange ? 1.02 : 1 }}
                  whileTap={{ scale: canInitiateExchange ? 0.98 : 1 }}
                  onClick={handleInitiateExchange}
                  disabled={!canInitiateExchange}
                  className={`
                    w-full py-3 px-6 rounded-xl font-semibold text-white
                    transition-all duration-300
                    ${canInitiateExchange
                      ? 'bg-gradient-to-r from-violet-600 to-indigo-600 shadow-lg hover:shadow-xl cursor-pointer'
                      : 'bg-gray-300 cursor-not-allowed'
                    }
                  `}
                >
                  {canInitiateExchange ? (
                    <span className="flex items-center justify-center gap-2">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                      </svg>
                      发起技能交换请求
                    </span>
                  ) : (
                    '请先选择一项对方提供的技能和一项你可以提供的技能'
                  )}
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
