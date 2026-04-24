import { useState, useCallback, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Header } from './components/Header';
import { HomePage } from './pages/HomePage';
import { MatchPage } from './pages/MatchPage';
import { MessagePage } from './pages/MessagePage';
import { ProfilePage } from './pages/ProfilePage';
import { SearchPage } from './pages/SearchPage';

type PageType = '发现' | '匹配' | '消息' | '我的' | '搜索';

const pageVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 30 : -30,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction < 0 ? 30 : -30,
    opacity: 0,
  }),
};

function getUnreadMessageCountFromStorage(): number {
  try {
    const saved = localStorage.getItem('skillswap_conversations');
    if (saved) {
      const conversations = JSON.parse(saved);
      return conversations.reduce((total: number, conv: { unreadCount: number }) => {
        return total + (conv.unreadCount || 0);
      }, 0);
    }
  } catch {
    return 0;
  }
  return 0;
}

function App() {
  const [currentPage, setCurrentPage] = useState<PageType>('发现');
  const [searchQuery, setSearchQuery] = useState('');
  const [direction, setDirection] = useState(0);
  const [unreadMessageCount, setUnreadMessageCount] = useState(() => {
    return getUnreadMessageCountFromStorage();
  });

  const pageOrder: PageType[] = ['发现', '匹配', '消息', '我的', '搜索'];

  useEffect(() => {
    const updateUnreadCount = () => {
      setUnreadMessageCount(getUnreadMessageCountFromStorage());
    };

    updateUnreadCount();

    const interval = setInterval(updateUnreadCount, 1000);

    return () => clearInterval(interval);
  }, []);

  const handleNavChange = useCallback((nav: string) => {
    const page = nav as PageType;
    if (page === currentPage) return;

    const currentIndex = pageOrder.indexOf(currentPage);
    const newIndex = pageOrder.indexOf(page);
    setDirection(newIndex > currentIndex ? 1 : -1);
    setCurrentPage(page);
  }, [currentPage]);

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
    if (query.trim()) {
      handleNavChange('搜索');
    }
  }, [handleNavChange]);

  const renderPage = () => {
    switch (currentPage) {
      case '发现':
        return <HomePage key="home" />;
      case '匹配':
        return <MatchPage key="match" />;
      case '消息':
        return <MessagePage key="message" />;
      case '我的':
        return <ProfilePage key="profile" />;
      case '搜索':
        return <SearchPage key="search" initialQuery={searchQuery} />;
      default:
        return <HomePage key="home" />;
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <Header
        activeNav={currentPage}
        onNavChange={handleNavChange}
        onSearch={handleSearch}
        searchQuery={searchQuery}
        unreadMessageCount={unreadMessageCount}
      />
      
      <AnimatePresence mode="wait" custom={direction}>
        <motion.div
          key={currentPage}
          custom={direction}
          variants={pageVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{
            x: { type: 'spring', stiffness: 300, damping: 30 },
            opacity: { duration: 0.3 },
          }}
        >
          {renderPage()}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export default App;
