import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RadarMap } from './RadarMap';
import type { RadarSkill } from '../types/radar';
import { skillCategories, categoryColors, categoryBgColors, categoryTextColors, levelLabels } from '../data/mockData';
import { skillIconEmojis } from '../data/radarData';

interface RadarSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const overlayVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

const modalVariants = {
  hidden: {
    opacity: 0,
    scale: 0.9,
    y: 20,
  },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      type: 'spring',
      damping: 25,
      stiffness: 300,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.9,
    y: 20,
    transition: { duration: 0.2 },
  },
};

export function RadarSearchModal({ isOpen, onClose }: RadarSearchModalProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [foundSkills, setFoundSkills] = useState<RadarSkill[]>([]);
  const [scanComplete, setScanComplete] = useState(false);

  const handleSkillHit = (skill: RadarSkill) => {
    setFoundSkills((prev) => {
      if (prev.some((s) => s.id === skill.id)) return prev;
      return [...prev, skill];
    });
  };

  const handleScanComplete = () => {
    setIsScanning(false);
    setScanComplete(true);
  };

  const handleStartScan = () => {
    setIsScanning(true);
    setScanComplete(false);
    setFoundSkills([]);
  };

  const handleReset = () => {
    setIsScanning(false);
    setScanComplete(false);
    setFoundSkills([]);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          variants={overlayVariants}
          initial="hidden"
          animate="visible"
          exit="hidden"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="relative w-full max-w-4xl max-h-[90vh] overflow-auto bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-3xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between p-6 border-b border-slate-700/50 bg-gradient-to-b from-slate-900 to-transparent">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-indigo-600 rounded-xl flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 10v4m0-4h4m-4 0l-3-3m7 11l3 3" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">雷达搜索</h2>
                  <p className="text-sm text-slate-400">发现周围 5km 内的技能提供者</p>
                </div>
              </div>

              <button
                onClick={onClose}
                className="p-2 rounded-xl hover:bg-slate-700/50 transition-colors"
              >
                <svg className="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="flex flex-col items-center">
                  <RadarMap
                    isScanning={isScanning}
                    onSkillHit={handleSkillHit}
                    onScanComplete={handleScanComplete}
                  />
                </div>

                <div className="flex flex-col">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-white">
                      {scanComplete
                        ? `✅ 扫描完成 - 发现 ${foundSkills.length} 项技能`
                        : isScanning
                        ? `🔍 正在扫描... (已发现 ${foundSkills.length} 项)`
                        : '点击开始扫描'}
                    </h3>
                    {!isScanning && scanComplete && (
                      <span className="text-sm text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full">
                        完成
                      </span>
                    )}
                  </div>

                  <div className="flex-1 overflow-auto max-h-80 space-y-3 pr-2">
                    {foundSkills.length === 0 && !isScanning && !scanComplete ? (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex flex-col items-center justify-center py-12 text-slate-400"
                      >
                        <div className="w-20 h-20 mb-4 bg-slate-800 rounded-full flex items-center justify-center">
                          <svg className="w-10 h-10 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 10v4m0-4h4" />
                          </svg>
                        </div>
                        <p className="text-center">点击下方按钮开始雷达扫描<br />发现附近的技能提供者</p>
                      </motion.div>
                    ) : foundSkills.length === 0 && isScanning ? (
                      <div className="flex flex-col items-center justify-center py-12">
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                          className="w-12 h-12 border-4 border-violet-500/30 border-t-violet-500 rounded-full mb-4"
                        />
                        <p className="text-slate-400">正在扫描周围技能...</p>
                      </div>
                    ) : (
                      <AnimatePresence>
                        {foundSkills.map((skill, index) => (
                          <motion.div
                            key={skill.id}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{
                              opacity: 1,
                              x: 0,
                              transition: { delay: index * 0.05 },
                            }}
                            exit={{ opacity: 0, x: -20 }}
                            className="group relative bg-slate-800/50 rounded-xl p-4 border border-slate-700/50 hover:border-slate-600 transition-colors"
                          >
                            <div className="flex items-start gap-3">
                              <div
                                className="flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                                style={{ backgroundColor: categoryColors[skill.category] + '20' }}
                              >
                                {skillIconEmojis[skill.category]}
                              </div>

                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                  <h4 className="font-semibold text-white">{skill.name}</h4>
                                  {skill.isOnline && (
                                    <span className="flex items-center gap-1 text-xs text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                                      <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />
                                      在线
                                    </span>
                                  )}
                                </div>

                                <div className="flex flex-wrap items-center gap-2 mb-2">
                                  <span className={`text-xs px-2 py-0.5 rounded-full ${categoryBgColors[skill.category]} ${categoryTextColors[skill.category]}`}>
                                    {skillCategories[skill.category]}
                                  </span>
                                  <span className="text-xs text-slate-500 bg-slate-700/50 px-2 py-0.5 rounded-full">
                                    {levelLabels[skill.level]}
                                  </span>
                                </div>

                                <div className="flex items-center gap-4 text-xs text-slate-400">
                                  <span className="flex items-center gap-1">
                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                    </svg>
                                    {skill.userCount} 位提供者
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                    {(skill.distance / MAX_RADIUS * 5).toFixed(1)}km 内
                                  </span>
                                </div>
                              </div>

                              <button className="flex-shrink-0 p-2 rounded-lg bg-violet-500/10 text-violet-400 hover:bg-violet-500/20 transition-colors opacity-0 group-hover:opacity-100">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                </svg>
                              </button>
                            </div>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    )}
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-700/50 flex gap-3">
                    {!isScanning ? (
                      <>
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={handleStartScan}
                          className="flex-1 py-3 px-6 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold rounded-xl shadow-lg shadow-violet-500/25 transition-all flex items-center justify-center gap-2"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 10v4m0-4h4" />
                          </svg>
                          {scanComplete ? '重新扫描' : '开始扫描'}
                        </motion.button>

                        {scanComplete && foundSkills.length > 0 && (
                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handleReset}
                            className="py-3 px-6 bg-slate-700/50 hover:bg-slate-700 text-slate-300 font-semibold rounded-xl transition-all"
                          >
                            重置
                          </motion.button>
                        )}
                      </>
                    ) : (
                      <motion.button
                        disabled
                        className="flex-1 py-3 px-6 bg-slate-700/50 text-slate-400 font-semibold rounded-xl cursor-not-allowed flex items-center justify-center gap-2"
                      >
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                          className="w-5 h-5 border-2 border-slate-500/30 border-t-slate-400 rounded-full"
                        />
                        扫描中...
                      </motion.button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
