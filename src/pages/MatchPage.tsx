import { motion } from 'framer-motion';
import { RadarMap } from '../components/RadarMap';
import { useState } from 'react';
import type { RadarSkill } from '../types/radar';
import { skillIconEmojis } from '../data/radarData';
import { categoryColors, categoryBgColors, categoryTextColors, skillCategories, levelLabels } from '../data/mockData';

const pageVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4 },
  },
};

const matchFeatures = [
  {
    icon: '🎯',
    title: '智能匹配算法',
    description: '基于你的技能和需求，自动匹配最合适的交换伙伴',
  },
  {
    icon: '🔄',
    title: '双向匹配',
    description: '不仅你需要对方的技能，对方也需要你的技能，实现双赢',
  },
  {
    icon: '📊',
    title: '匹配度评分',
    description: '每个匹配都有详细的评分和兼容性分析',
  },
];

export function MatchPage() {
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

  return (
    <motion.div
      variants={pageVariants}
      initial="hidden"
      animate="visible"
      className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-indigo-50/30"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-3">
            智能技能匹配
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            发现与你技能互补的用户，实现双向技能交换
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {matchFeatures.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
            >
              <div className="text-4xl mb-4">{feature.icon}</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {feature.title}
              </h3>
              <p className="text-gray-600">{feature.description}</p>
            </motion.div>
          ))}
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
          <div className="flex flex-col lg:flex-row items-center justify-center gap-12">
            <div className="flex flex-col items-center">
              <RadarMap
                isScanning={isScanning}
                onSkillHit={handleSkillHit}
                onScanComplete={handleScanComplete}
              />
              <div className="mt-6">
                {!isScanning ? (
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleStartScan}
                    className="px-8 py-3 bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 10v4m0-4h4" />
                    </svg>
                    {scanComplete ? '重新匹配' : '开始匹配'}
                  </motion.button>
                ) : (
                  <div className="flex items-center gap-3 text-violet-600">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                      className="w-5 h-5 border-2 border-violet-200 border-t-violet-600 rounded-full"
                    />
                    <span className="font-medium">正在匹配中...</span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex-1 max-w-md">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">
                {scanComplete
                  ? `✅ 匹配完成 - 发现 ${foundSkills.length} 项可交换技能`
                  : isScanning
                  ? `🔍 正在匹配... (已发现 ${foundSkills.length} 项)`
                  : '点击开始匹配发现附近用户'}
              </h3>

              {foundSkills.length === 0 && !isScanning ? (
                <div className="text-center py-12 text-gray-500">
                  <div className="w-20 h-20 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                    <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  <p>点击上方按钮开始智能匹配</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-96 overflow-auto">
                  {foundSkills.map((skill, index) => (
                    <motion.div
                      key={skill.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                    >
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                        style={{ backgroundColor: categoryColors[skill.category] + '20' }}
                      >
                        {skillIconEmojis[skill.category]}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold text-gray-900">{skill.name}</h4>
                          {skill.isOnline && (
                            <span className="text-xs text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                              在线
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={`text-xs px-2 py-0.5 rounded-full ${categoryBgColors[skill.category]} ${categoryTextColors[skill.category]}`}>
                            {skillCategories[skill.category]}
                          </span>
                          <span className="text-xs text-gray-500">{levelLabels[skill.level]}</span>
                          <span className="text-xs text-gray-400">
                            {(skill.distance / 220 * 5).toFixed(1)}km 内
                          </span>
                        </div>
                      </div>
                      <button className="px-4 py-2 bg-violet-600 text-white text-sm font-medium rounded-lg hover:bg-violet-700 transition-colors">
                        查看
                      </button>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
