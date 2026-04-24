import { motion } from 'framer-motion';
import { useState, useMemo } from 'react';
import { UserCard } from '../components/UserCard';
import { mockUsers, skillCategories, categoryColors } from '../data/mockData';
import type { SkillCategory as SkillCategoryType } from '../types';

const pageVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4 },
  },
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

interface SearchPageProps {
  initialQuery?: string;
}

export function SearchPage({ initialQuery = '' }: SearchPageProps) {
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<SkillCategoryType | 'all'>('all');
  const [filterType, setFilterType] = useState<'all' | 'online'>('all');

  const categoryPills = Object.entries(skillCategories).map(([key, value]) => ({
    key: key as SkillCategoryType,
    label: value,
  }));

  const filteredUsers = useMemo(() => {
    return mockUsers.filter((user) => {
      const queryMatch =
        searchQuery.trim() === '' ||
        user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.bio.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.skills.some((s) =>
          s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          s.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()))
        ) ||
        user.needs.some((s) =>
          s.name.toLowerCase().includes(searchQuery.toLowerCase())
        );

      const categoryMatch =
        selectedCategory === 'all' ||
        user.skills.some((s) => s.category === selectedCategory) ||
        user.needs.some((n) => n.category === selectedCategory);

      const onlineMatch = filterType === 'all' || user.online;

      return queryMatch && categoryMatch && onlineMatch;
    });
  }, [searchQuery, selectedCategory, filterType]);

  const handleInitiateExchange = (user: typeof mockUsers[0]) => {
    console.log('发起与', user.name, '的技能交换');
  };

  return (
    <motion.div
      variants={pageVariants}
      initial="hidden"
      animate="visible"
      className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-violet-50/30"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="relative max-w-2xl mx-auto mb-6">
            <input
              type="text"
              placeholder="搜索技能、用户或标签..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-white border border-gray-200 rounded-2xl text-lg focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-200 shadow-sm"
            />
            <svg
              className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>

          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              {searchQuery ? (
                <>搜索结果: <span className="text-violet-600">"{searchQuery}"</span></>
              ) : (
                '浏览所有用户'
              )}
            </h1>
            <p className="text-gray-600">
              找到 <span className="font-semibold text-gray-900">{filteredUsers.length}</span> 位匹配用户
            </p>
          </div>
        </motion.div>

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
        </div>

        {filteredUsers.length > 0 ? (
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
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20"
          >
            <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
              <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 10v4m0-4h4" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              {searchQuery ? `没有找到与 "${searchQuery}" 相关的结果` : '没有找到匹配的用户'}
            </h3>
            <p className="text-gray-500 mb-6">
              试试其他关键词，或者发布你的技能需求
            </p>
            <div className="flex items-center justify-center gap-4">
              <button
                onClick={() => setSearchQuery('')}
                className="px-6 py-2 bg-violet-600 text-white font-medium rounded-xl hover:bg-violet-700 transition-colors"
              >
                清除搜索
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
