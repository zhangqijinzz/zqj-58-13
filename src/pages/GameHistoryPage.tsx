import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Search,
  Calendar,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  Filter,
  X,
  Trophy,
  Zap,
  Target,
  Trash2,
  Clock,
  Music,
  Star,
  TrendingUp,
  Loader2,
} from 'lucide-react';
import { useAppStore } from '../store';
import { DifficultyBadge } from '../components/DifficultyBadge';
import { triggerVibration } from '../utils/vibration';
import { cn } from '../lib/utils';
import type { Rank, Difficulty, GameHistoryRecord } from '../types';

const PAGE_SIZE = 10;

const rankConfig: Record<Rank, { label: string; className: string; glowClass: string }> = {
  S: { label: 'S', className: 'text-neon-pink', glowClass: 'drop-shadow-[0_0_20px_#FF00E5]' },
  A: { label: 'A', className: 'text-neon-cyan', glowClass: 'drop-shadow-[0_0_20px_#00F5FF]' },
  B: { label: 'B', className: 'text-electric-purple', glowClass: 'drop-shadow-[0_0_20px_#A855F7]' },
  C: { label: 'C', className: 'text-vibrant-orange', glowClass: 'drop-shadow-[0_0_20px_#FF6B35]' },
  D: { label: 'D', className: 'text-moon-dim', glowClass: '' },
};

const difficultyOptions: { value: Difficulty; label: string }[] = [
  { value: 'easy', label: '简单' },
  { value: 'normal', label: '普通' },
  { value: 'hard', label: '困难' },
  { value: 'expert', label: '专家' },
];

const formatDate = (date: Date): string => {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const formatDateTime = (date: Date): string => {
  const d = new Date(date);
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `${formatDate(d)} ${hours}:${minutes}`;
};

const toDateInputValue = (date: Date): string => {
  return formatDate(date);
};

interface HistoryItemProps {
  record: GameHistoryRecord;
  index: number;
}

function HistoryItem({ record, index }: HistoryItemProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const rankInfo = rankConfig[record.rank];

  const totalNotes = record.hitCount.perfect + record.hitCount.great + record.hitCount.good + record.hitCount.miss;

  const hitStats = useMemo(
    () => [
      {
        key: 'perfect',
        label: 'Perfect',
        count: record.hitCount.perfect,
        color: 'neon-pink',
        bg: 'bg-neon-pink/20',
        text: 'text-neon-pink',
        bar: 'bg-neon-pink',
      },
      {
        key: 'great',
        label: 'Great',
        count: record.hitCount.great,
        color: 'neon-cyan',
        bg: 'bg-neon-cyan/20',
        text: 'text-neon-cyan',
        bar: 'bg-neon-cyan',
      },
      {
        key: 'good',
        label: 'Good',
        count: record.hitCount.good,
        color: 'neon-green',
        bg: 'bg-neon-green/20',
        text: 'text-neon-green',
        bar: 'bg-neon-green',
      },
      {
        key: 'miss',
        label: 'Miss',
        count: record.hitCount.miss,
        color: 'vibrant-orange',
        bg: 'bg-vibrant-orange/20',
        text: 'text-vibrant-orange',
        bar: 'bg-vibrant-orange',
      },
    ],
    [record.hitCount]
  );

  const handleToggle = () => {
    triggerVibration(15);
    setIsExpanded(!isExpanded);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.03, 0.3) }}
      className="glass-card overflow-hidden"
    >
      <motion.button
        whileHover={{ backgroundColor: 'rgba(255,255,255,0.02)' }}
        onClick={handleToggle}
        className="w-full p-5 text-left"
      >
        <div className="flex items-center gap-4">
          <div className="relative shrink-0">
            <img
              src={record.levelSnapshot.coverImage}
              alt={record.levelSnapshot.title}
              className={cn(
                'w-16 h-16 rounded-xl object-cover',
                record.isLevelDeleted && 'grayscale opacity-60'
              )}
            />
            {record.isLevelDeleted && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-xl">
                <Trash2 className="w-5 h-5 text-moon-dim" />
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-display font-semibold text-moon-white truncate">
                {record.levelSnapshot.title}
              </h3>
              {record.isLevelDeleted && (
                <span className="shrink-0 px-2 py-0.5 text-[10px] rounded-full bg-moon-dim/15 text-moon-dim border border-moon-dim/30">
                  已下架
                </span>
              )}
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <span className="text-sm text-moon-dim truncate">{record.levelSnapshot.artist}</span>
              <DifficultyBadge difficulty={record.levelSnapshot.difficulty} size="sm" />
              <div className="flex items-center gap-1 text-xs text-moon-dim/70">
                <Clock className="w-3 h-3" />
                {formatDateTime(record.playedAt)}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-6 shrink-0">
            <div className="hidden sm:block text-right">
              <div className="flex items-center gap-1 text-moon-dim text-xs mb-1">
                <Target className="w-3 h-3" />
                <span>准确率</span>
              </div>
              <span className="font-display font-bold text-electric-purple">
                {record.accuracy.toFixed(1)}%
              </span>
            </div>

            <div className="hidden sm:block text-right">
              <div className="flex items-center gap-1 text-moon-dim text-xs mb-1">
                <Trophy className="w-3 h-3" />
                <span>分数</span>
              </div>
              <span className="font-display font-bold text-neon-cyan">
                {record.score.toLocaleString()}
              </span>
            </div>

            <div className="hidden sm:block text-right">
              <div className="flex items-center gap-1 text-moon-dim text-xs mb-1">
                <Zap className="w-3 h-3" />
                <span>最大连击</span>
              </div>
              <span className="font-display font-bold text-vibrant-orange">{record.maxCombo}</span>
            </div>

            <div className={cn('font-display font-black text-4xl', rankInfo.className, rankInfo.glowClass)}>
              {rankInfo.label}
            </div>

            <motion.div animate={{ rotate: isExpanded ? 180 : 0 }} className="text-moon-dim">
              <ChevronDown className="w-5 h-5" />
            </motion.div>
          </div>
        </div>
      </motion.button>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 pt-2 border-t border-white/5">
              <div className="grid grid-cols-3 gap-4 mb-6 sm:hidden">
                <div className="text-center p-3 rounded-xl bg-white/5">
                  <div className="flex items-center justify-center gap-1 text-moon-dim text-xs mb-1">
                    <Target className="w-3 h-3" />
                    <span>准确率</span>
                  </div>
                  <span className="font-display font-bold text-electric-purple text-lg">
                    {record.accuracy.toFixed(1)}%
                  </span>
                </div>
                <div className="text-center p-3 rounded-xl bg-white/5">
                  <div className="flex items-center justify-center gap-1 text-moon-dim text-xs mb-1">
                    <Trophy className="w-3 h-3" />
                    <span>分数</span>
                  </div>
                  <span className="font-display font-bold text-neon-cyan text-lg">
                    {record.score.toLocaleString()}
                  </span>
                </div>
                <div className="text-center p-3 rounded-xl bg-white/5">
                  <div className="flex items-center justify-center gap-1 text-moon-dim text-xs mb-1">
                    <Zap className="w-3 h-3" />
                    <span>最大连击</span>
                  </div>
                  <span className="font-display font-bold text-vibrant-orange text-lg">
                    {record.maxCombo}
                  </span>
                </div>
              </div>

              <h4 className="font-display font-semibold text-moon-white mb-4 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-neon-cyan" />
                判定详情
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                {hitStats.map((item) => {
                  const percentage = totalNotes > 0 ? (item.count / totalNotes) * 100 : 0;
                  return (
                    <div key={item.key} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className={cn('w-3 h-3 rounded-full', item.bar)} />
                          <span className="font-display font-semibold text-moon-white">
                            {item.label}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className={cn('font-display font-bold text-xl', item.text)}>
                            {item.count}
                          </span>
                          <span className="text-moon-dim/60 text-sm ml-2">
                            {percentage.toFixed(1)}%
                          </span>
                        </div>
                      </div>
                      <div className="h-3 bg-white/5 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${percentage}%` }}
                          transition={{ duration: 0.6, ease: 'easeOut' }}
                          className={cn('h-full rounded-full', item.bar)}
                          style={{
                            boxShadow: `0 0 10px var(--tw-shadow-color)`,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-6 p-4 rounded-xl bg-gradient-to-r from-neon-cyan/10 via-electric-purple/10 to-neon-pink/10 border border-white/10">
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div className="flex items-center gap-2">
                    <Music className="w-4 h-4 text-neon-cyan" />
                    <span className="text-moon-dim text-sm">总音符数</span>
                    <span className="font-display font-bold text-moon-white">{totalNotes}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Star className="w-4 h-4 text-vibrant-orange fill-vibrant-orange" />
                    <span className="text-moon-dim text-sm">命中音符</span>
                    <span className="font-display font-bold text-moon-white">
                      {totalNotes - record.hitCount.miss}
                    </span>
                    <span className="text-moon-dim/50 text-xs">
                      ({totalNotes > 0 ? (((totalNotes - record.hitCount.miss) / totalNotes) * 100).toFixed(1) : 0}%)
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function GameHistoryPage() {
  const navigate = useNavigate();
  const user = useAppStore((state) => state.user);
  const getFilteredHistory = useAppStore((state) => state.getFilteredHistory);

  const [searchQuery, setSearchQuery] = useState('');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [selectedDifficulties, setSelectedDifficulties] = useState<Difficulty[]>([]);
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const filteredRecords = useMemo(() => {
    return getFilteredHistory({
      searchQuery,
      startDate: startDate ? new Date(startDate) : null,
      endDate: endDate ? new Date(endDate) : null,
      difficulties: selectedDifficulties.length > 0 ? selectedDifficulties : undefined,
    });
  }, [getFilteredHistory, searchQuery, startDate, endDate, selectedDifficulties]);

  const visibleRecords = useMemo(() => {
    return filteredRecords.slice(0, visibleCount);
  }, [filteredRecords, visibleCount]);

  const hasMore = visibleCount < filteredRecords.length;

  const activeFilterCount =
    (startDate || endDate ? 1 : 0) + (selectedDifficulties.length > 0 ? 1 : 0);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [searchQuery, startDate, endDate, selectedDifficulties]);

  const handleLoadMore = () => {
    setIsLoadingMore(true);
    triggerVibration(10);
    setTimeout(() => {
      setVisibleCount((prev) => prev + PAGE_SIZE);
      setIsLoadingMore(false);
    }, 400);
  };

  const toggleDifficulty = (diff: Difficulty) => {
    triggerVibration(10);
    setSelectedDifficulties((prev) =>
      prev.includes(diff) ? prev.filter((d) => d !== diff) : [...prev, diff]
    );
  };

  const clearFilters = () => {
    triggerVibration(10);
    setStartDate('');
    setEndDate('');
    setSelectedDifficulties([]);
    setSearchQuery('');
  };

  if (!user) {
    return (
      <div className="min-h-screen grid-bg flex items-center justify-center">
        <div className="text-center">
          <Trophy className="w-16 h-16 text-moon-dim mx-auto mb-4" />
          <p className="text-moon-dim text-lg">请先登录</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen grid-bg pb-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-4 mb-2">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                triggerVibration(15);
                navigate('/user');
              }}
              className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-moon-dim hover:text-neon-cyan hover:border-neon-cyan/50 transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">返回个人中心</span>
            </motion.button>
          </div>
          <h1 className="text-3xl sm:text-4xl font-display font-bold text-gradient mb-2">
            游戏历史记录
          </h1>
          <p className="text-moon-dim">
            共 {filteredRecords.length} 条记录，回顾你的每一次演奏
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="glass-card p-4 sm:p-5 mb-6"
        >
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-moon-dim" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索关卡名称或艺术家..."
                className="w-full pl-11 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-moon-white placeholder:text-moon-dim/50 focus:outline-none focus:border-neon-cyan/50 focus:bg-white/[0.07] transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-moon-dim hover:text-moon-white hover:bg-white/10"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                triggerVibration(15);
                setShowFilterPanel(!showFilterPanel);
              }}
              className={cn(
                'relative flex items-center justify-center gap-2 px-5 py-3 rounded-xl border font-display font-semibold transition-all',
                showFilterPanel || activeFilterCount > 0
                  ? 'bg-neon-cyan/15 border-neon-cyan/50 text-neon-cyan'
                  : 'bg-white/5 border-white/10 text-moon-dim hover:text-moon-white hover:border-white/20'
              )}
            >
              <Filter className="w-4 h-4" />
              <span>筛选</span>
              {activeFilterCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-neon-pink text-ocean-dark text-xs font-bold flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </motion.button>
          </div>

          <AnimatePresence>
            {showFilterPanel && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="overflow-hidden"
              >
                <div className="pt-5 mt-5 border-t border-white/5 space-y-5">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <label className="text-sm font-display font-semibold text-moon-white flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-neon-cyan" />
                        日期范围
                      </label>
                      {(startDate || endDate) && (
                        <button
                          onClick={() => {
                            setStartDate('');
                            setEndDate('');
                          }}
                          className="text-xs text-moon-dim hover:text-vibrant-orange flex items-center gap-1"
                        >
                          <X className="w-3 h-3" /> 清除
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs text-moon-dim/70 block mb-1.5">开始日期</label>
                        <input
                          type="date"
                          value={startDate}
                          onChange={(e) => setStartDate(e.target.value)}
                          max={endDate || undefined}
                          className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-moon-white focus:outline-none focus:border-neon-cyan/50 transition-all [color-scheme:dark]"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-moon-dim/70 block mb-1.5">结束日期</label>
                        <input
                          type="date"
                          value={endDate}
                          onChange={(e) => setEndDate(e.target.value)}
                          min={startDate || undefined}
                          className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-moon-white focus:outline-none focus:border-neon-cyan/50 transition-all [color-scheme:dark]"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <label className="text-sm font-display font-semibold text-moon-white flex items-center gap-2">
                        <Star className="w-4 h-4 text-electric-purple" />
                        难度等级
                      </label>
                      {selectedDifficulties.length > 0 && (
                        <button
                          onClick={() => setSelectedDifficulties([])}
                          className="text-xs text-moon-dim hover:text-vibrant-orange flex items-center gap-1"
                        >
                          <X className="w-3 h-3" /> 清除
                        </button>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {difficultyOptions.map((opt) => {
                        const isSelected = selectedDifficulties.includes(opt.value);
                        return (
                          <motion.button
                            key={opt.value}
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => toggleDifficulty(opt.value)}
                            className={cn(
                              'px-4 py-2 rounded-lg border font-display font-semibold text-sm transition-all',
                              isSelected
                                ? opt.value === 'easy'
                                  ? 'bg-neon-green/20 border-neon-green/50 text-neon-green'
                                  : opt.value === 'normal'
                                  ? 'bg-neon-cyan/20 border-neon-cyan/50 text-neon-cyan'
                                  : opt.value === 'hard'
                                  ? 'bg-vibrant-orange/20 border-vibrant-orange/50 text-vibrant-orange'
                                  : 'bg-neon-pink/20 border-neon-pink/50 text-neon-pink'
                                : 'bg-white/5 border-white/10 text-moon-dim hover:border-white/20 hover:text-moon-white'
                            )}
                          >
                            {opt.label}
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>

                  {activeFilterCount > 0 && (
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={clearFilters}
                      className="w-full py-2.5 rounded-xl bg-white/5 border border-white/10 text-moon-dim hover:text-vibrant-orange hover:border-vibrant-orange/30 transition-all text-sm font-display"
                    >
                      清除所有筛选条件
                    </motion.button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {filteredRecords.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card p-12 text-center"
          >
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-white/5 flex items-center justify-center">
              <Search className="w-10 h-10 text-moon-dim" />
            </div>
            <h3 className="font-display font-semibold text-moon-white text-xl mb-2">
              没有找到匹配的记录
            </h3>
            <p className="text-moon-dim mb-4">试试调整筛选条件或搜索关键词</p>
            {(activeFilterCount > 0 || searchQuery) && (
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={clearFilters}
                className="px-5 py-2 rounded-xl bg-neon-cyan/15 border border-neon-cyan/50 text-neon-cyan font-display font-semibold"
              >
                重置筛选
              </motion.button>
            )}
          </motion.div>
        ) : (
          <>
            <div className="space-y-4">
              {visibleRecords.map((record, index) => (
                <HistoryItem key={record.id} record={record} index={index} />
              ))}
            </div>

            {hasMore && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-8 text-center"
              >
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleLoadMore}
                  disabled={isLoadingMore}
                  className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-gradient-to-r from-neon-cyan/20 to-electric-purple/20 border border-neon-cyan/40 text-neon-cyan font-display font-semibold hover:from-neon-cyan/30 hover:to-electric-purple/30 transition-all disabled:opacity-60"
                >
                  {isLoadingMore ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      加载中...
                    </>
                  ) : (
                    <>
                      <ChevronRight className="w-5 h-5" />
                      加载更多（{filteredRecords.length - visibleCount} 条剩余）
                    </>
                  )}
                </motion.button>
                <p className="mt-3 text-sm text-moon-dim/60">
                  已显示 {visibleCount} / {filteredRecords.length} 条记录
                </p>
              </motion.div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
