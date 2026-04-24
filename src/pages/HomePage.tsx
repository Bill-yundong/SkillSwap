import { motion } from 'framer-motion';
import { useState } from 'react';
import { UserCard } from '../components/UserCard';
import { RadarSearchModal } from '../components/RadarSearchModal';
import { mockUsers, skillCategories, categoryColors } from '../data/mockData';
import type { SkillCategory as SkillCategoryType } from '../types';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const heroVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: 'easeOut',
    },
  },
};

const categoryPills = Object.entries(skillCategories).map(([key, value]) => ({
  key: key as SkillCategoryType,
  label: value,
}));

export function HomePage() {
  const [selectedCategory, setSelectedCategory] = useState<SkillCategoryType | 'all'>('all');
  const [filterType, setFilterType] = useState<'all' | 'online'>('all');
  const [isRadarModalOpen, setIsRadarModalOpen] = useState(false);

  const filteredUsers = mockUsers.filter((user) => {
    const categoryMatch =
      selectedCategory === 'all' ||
      user.skills.some((s) => s.category === selectedCategory) ||
      user.needs.some((n) => n.category === selectedCategory);

    const onlineMatch = filterType === 'all' || user.online;

    return categoryMatch && onlineMatch;
  });

  const handleInitiateExchange = (user: typeof mockUsers[0]) => {
    console.log('发起与', user.name, '的技能交换');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-violet-50/30">
      <motion.div
        variants={heroVariants}
        initial="hidden"
        animate="visible"
        className="relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-violet-600/10 to-indigo-600/10" />
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-violet-300/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-indigo-300/20 rounded-full blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.3, type: 'spring', stiffness: 200 }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-violet-100 text-violet-700 rounded-full text-sm font-medium mb-4"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              已有 6 位用户在线等待技能交换
            </motion.div>
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              用你的技能，
              <span className="bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
                换取想要的技能
              </span>
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-8">
              无需金钱，只需技能。用英语翻译换取修图服务，用编程教学换取健身指导，
              在这里每个人都是老师，也是学生。
            </p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
            >
              <motion.button
                whileHover={{ scale: 1.05, boxShadow: '0 20px 40px rgba(139, 92, 246, 0.3)' }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setIsRadarModalOpen(true)}
                className="group relative inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-semibold rounded-2xl shadow-lg shadow-violet-500/25 overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-violet-500 to-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative flex items-center gap-3">
                  <motion.div
                    animate={{
                      rotate: [0, 360],
                    }}
                    transition={{
                      duration: 4,
                      repeat: Infinity,
                      ease: 'linear',
                    }}
                    className="relative"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <motion.div
                      className="absolute -top-1 -right-1 w-2 h-2 bg-emerald-400 rounded-full"
                      animate={{
                        scale: [1, 1.5, 1],
                        opacity: [1, 0.5, 1],
                      }}
                      transition={{
                        duration: 1.5,
                        repeat: Infinity,
                      }}
                    />
                  </motion.div>
                  <span>雷达搜索附近技能</span>
                  <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </div>
              </motion.button>
            </motion.div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 mb-8">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setSelectedCategory('all')}
              className={`
                px-4 py-2 rounded-full text-sm font-medium transition-all duration-200
                ${selectedCategory === 'all'
                  ? 'bg-gray-900 text-white shadow-lg'
                  : 'bg-white text-gray-600 hover:bg-gray-100 shadow-sm'
                }
              `}
            >
              全部
            </motion.button>
            {categoryPills.map((category) => (
              <motion.button
                key={category.key}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSelectedCategory(category.key)}
                className={`
                  px-4 py-2 rounded-full text-sm font-medium transition-all duration-200
                  ${selectedCategory === category.key
                    ? 'text-white shadow-lg'
                    : 'bg-white text-gray-600 hover:bg-gray-100 shadow-sm'
                  }
                `}
                style={
                  selectedCategory === category.key
                    ? { backgroundColor: categoryColors[category.key] }
                    : {}
                }
              >
                {category.label}
              </motion.button>
            ))}
          </div>

          <div className="flex items-center justify-center gap-4 mb-8">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setFilterType('all')}
                className={`
                  px-3 py-1.5 rounded-lg text-sm font-medium transition-all
                  ${filterType === 'all'
                    ? 'bg-violet-100 text-violet-700'
                    : 'text-gray-500 hover:text-gray-700'
                  }
                `}
              >
                全部用户
              </button>
              <button
                onClick={() => setFilterType('online')}
                className={`
                  px-3 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5
                  ${filterType === 'online'
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'text-gray-500 hover:text-gray-700'
                  }
                `}
              >
                <span className={`w-2 h-2 rounded-full ${filterType === 'online' ? 'bg-emerald-500' : 'bg-gray-300'}`} />
                仅在线
              </button>
            </div>
            <div className="h-6 w-px bg-gray-200" />
            <span className="text-sm text-gray-500">
              找到 <span className="font-semibold text-gray-700">{filteredUsers.length}</span> 位匹配用户
            </span>
          </div>
        </div>
      </motion.div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 lg:grid-cols-2 gap-6"
        >
          {filteredUsers.map((user, index) => (
            <UserCard
              key={user.id}
              user={user}
              index={index}
              onInitiateExchange={handleInitiateExchange}
            />
          ))}
        </motion.div>

        {filteredUsers.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20"
          >
            <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
              <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">没有找到匹配的用户</h3>
            <p className="text-gray-500">试试其他技能分类，或者发布你的技能需求</p>
          </motion.div>
        )}
      </div>

      <RadarSearchModal
        isOpen={isRadarModalOpen}
        onClose={() => setIsRadarModalOpen(false)}
      />
    </div>
  );
}
