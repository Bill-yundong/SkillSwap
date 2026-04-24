import { motion } from 'framer-motion';
import { useState } from 'react';
import { currentUser } from '../data/mockData';

interface HeaderProps {
  activeNav?: string;
  onNavChange?: (nav: string) => void;
  onMessageClick?: () => void;
  onProfileClick?: () => void;
  onSearch?: (query: string) => void;
  searchQuery?: string;
  unreadMessageCount?: number;
}

const headerVariants = {
  hidden: { opacity: 0, y: -20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: 'easeOut',
    },
  },
};

const navItemVariants = {
  hidden: { opacity: 0, y: -10 },
  visible: (index: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: 0.3 + index * 0.1,
      duration: 0.4,
    },
  }),
};

const navItems = [
  { name: '发现', icon: 'explore' },
  { name: '匹配', icon: 'match' },
  { name: '消息', icon: 'message' },
  { name: '我的', icon: 'profile' },
];

export function Header({
  activeNav = '发现',
  onNavChange,
  onMessageClick,
  onProfileClick,
  onSearch,
  searchQuery: externalSearchQuery,
  unreadMessageCount = 0,
}: HeaderProps) {
  const [internalSearchQuery, setInternalSearchQuery] = useState('');
  const searchQuery = externalSearchQuery !== undefined ? externalSearchQuery : internalSearchQuery;

  const handleSearchChange = (value: string) => {
    setInternalSearchQuery(value);
    if (onSearch) {
      onSearch(value);
    }
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && onSearch) {
      onSearch(searchQuery);
    }
  };

  return (
    <motion.header
      variants={headerVariants}
      initial="hidden"
      animate="visible"
      className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-gray-100"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <motion.div 
            className="flex items-center gap-3 cursor-pointer"
            whileHover={{ scale: 1.02 }}
            onClick={() => onNavChange && onNavChange('发现')}
          >
            <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-violet-500/30">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
                SkillSwap
              </h1>
              <p className="text-xs text-gray-400 -mt-1">技能交换平台</p>
            </div>
          </motion.div>

          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item, index) => (
              <motion.button
                key={item.name}
                custom={index}
                variants={navItemVariants}
                initial="hidden"
                animate="visible"
                onClick={() => onNavChange && onNavChange(item.name)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`
                  px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
                  ${activeNav === item.name
                    ? 'bg-violet-100 text-violet-700'
                    : 'text-gray-600 hover:bg-gray-100'
                  }
                `}
              >
                {item.name}
              </motion.button>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            <motion.div
              variants={navItemVariants}
              custom={3}
              initial="hidden"
              animate="visible"
              className="relative hidden sm:block"
            >
              <input
                type="text"
                placeholder="搜索技能或用户..."
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                className="w-64 pl-10 pr-4 py-2 bg-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:bg-white transition-all duration-200"
              />
              <svg
                className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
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
            </motion.div>

            <motion.button
              variants={navItemVariants}
              custom={4}
              initial="hidden"
              animate="visible"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                if (onMessageClick) {
                  onMessageClick();
                } else if (onNavChange) {
                  onNavChange('消息');
                }
              }}
              className="relative p-2 rounded-xl hover:bg-gray-100 transition-colors"
            >
              <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              {unreadMessageCount > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute top-1 right-1 w-2 h-2 bg-rose-500 rounded-full"
                />
              )}
            </motion.button>

            <motion.div
              variants={navItemVariants}
              custom={5}
              initial="hidden"
              animate="visible"
              className="relative"
            >
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  if (onProfileClick) {
                    onProfileClick();
                  } else if (onNavChange) {
                    onNavChange('我的');
                  }
                }}
                className="flex items-center gap-2"
              >
                <div className="relative">
                  <img
                    src={currentUser.avatar}
                    alt="用户头像"
                    className="w-9 h-9 rounded-full border-2 border-violet-200 hover:border-violet-400 transition-colors"
                  />
                  {currentUser.online && (
                    <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white" />
                  )}
                </div>
              </motion.button>
            </motion.div>
          </div>
        </div>
      </div>
    </motion.header>
  );
}
