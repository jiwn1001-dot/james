'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookText, Sparkles, X, RotateCcw, Save, Calendar, Clock } from 'lucide-react';

type Sentiment = 'HAPPY' | 'SAD' | 'ANGRY' | 'SURPRISED' | 'NEUTRAL';

interface AnalysisResult {
  title: string;
  sentiment: Sentiment;
  analysis: string;
}

interface DiaryEntry {
  datetime: string;
  diary: string;
}

const sentiments = [
  { type: 'HAPPY', emoji: '😊', label: '행복' },
  { type: 'SAD', emoji: '😢', label: '슬픔' },
  { type: 'ANGRY', emoji: '😠', label: '화남' },
  { type: 'SURPRISED', emoji: '😲', label: '놀람' },
  { type: 'NEUTRAL', emoji: '😐', label: '평온' },
];

export default function Home() {
  const [content, setContent] = useState('');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [diaryList, setDiaryList] = useState<DiaryEntry[]>([]);
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const onAnalyze = async () => {
    if (!content.trim()) return;
    setLoading(true);
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      });
      const data = await res.json();
      setResult(data);
    } catch (error) {
      console.error('Analysis failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const onSave = async () => {
    if (!content.trim()) return;
    setSaving(true);
    try {
      const res = await fetch(process.env.NEXT_PUBLIC_APPS_SCRIPT_URL!, {
        method: 'POST',
        mode: 'no-cors', // Apps Script requires no-cors sometimes, or careful CORS headers
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          datetime: now.toLocaleString(),
          diary: content,
        }),
      });
      // Since no-cors doesn't return response body, we assume success or handle it differently
      alert('일기가 저장되었습니다!');
      onRestart();
    } catch (error) {
      console.error('Save failed:', error);
      alert('저장 중 오류가 발생했습니다.');
    } finally {
      setSaving(false);
    }
  };

  const onRestart = () => {
    setContent('');
    setResult(null);
  };

  const fetchList = async () => {
    setLoading(true);
    try {
      const res = await fetch(process.env.NEXT_PUBLIC_APPS_SCRIPT_URL!);
      const data = await res.json();
      setDiaryList(data);
      setShowModal(true);
    } catch (error) {
      console.error('Fetch list failed:', error);
      alert('목록을 가져오는 데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const selectDiary = (entry: DiaryEntry) => {
    setContent(entry.diary);
    // You might want to parse datetime here if needed for the display
    setShowModal(false);
    setResult(null); // Clear previous analysis when loading old one
  };

  return (
    <div className="min-h-screen bg-[#F0F2F5] text-[#333] p-4 md:p-8 font-sans">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <header className="flex justify-between items-start">
          <div className="space-y-1">
            <h1 className="text-4xl font-bold text-[#1A202C]">
              {now.getMonth() + 1}월 {now.getDate()}일
            </h1>
            <div className="flex items-center gap-4 text-[#718096]">
              <span className="flex items-center gap-1 font-medium">
                {['일', '월', '화', '수', '목', '금', '토'][now.getDay()]}요일
              </span>
              <span className="flex items-center gap-1">
                <Clock size={16} />
                {now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>
          <button
            onClick={fetchList}
            className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-all font-medium text-[#4A5568]"
          >
            <BookText size={18} className="text-[#6366F1]" />
            일기 목록
          </button>
        </header>

        <main className="space-y-6">
          <h2 className="text-2xl font-bold text-center text-[#2D3748]">오늘의 일기 회고</h2>

          {/* Diary Input Section */}
          <div className="relative bg-white rounded-[2rem] shadow-xl overflow-hidden group">
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="오늘 하루는 어떠셨나요? 당신의 마음을 들려주세요."
              className="w-full h-80 p-8 text-lg resize-none focus:outline-none placeholder-gray-300 text-gray-700"
            />
            <div className="absolute bottom-6 right-6">
              <button
                onClick={onAnalyze}
                disabled={loading || !content.trim()}
                className={`
                  flex items-center gap-2 px-6 py-3 rounded-2xl font-bold transition-all
                  ${loading || !content.trim() 
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                    : 'bg-[#8B5CF6] text-white shadow-lg hover:shadow-xl hover:scale-105 active:scale-95'}
                `}
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Sparkles size={20} />
                )}
                AI 분석하기
              </button>
            </div>
          </div>

          {/* AI Result Section */}
          <AnimatePresence>
            {result && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="space-y-8 py-4"
              >
                <div className="text-center space-y-2">
                  <span className="text-sm font-bold text-[#8B5CF6] tracking-widest uppercase">AI 추천 제목</span>
                  <h3 className="text-2xl font-bold text-gray-800">{result.title}</h3>
                </div>

                <div className="bg-white/50 backdrop-blur-sm rounded-[2rem] p-8 border border-white space-y-8">
                  <div className="flex justify-around items-center max-w-2xl mx-auto">
                    {sentiments.map((s) => (
                      <div key={s.type} className="flex flex-col items-center gap-3">
                        <motion.div
                          animate={result.sentiment === s.type ? {
                            scale: 1.4,
                            filter: 'grayscale(0%)',
                            y: -5
                          } : {
                            scale: 1,
                            filter: 'grayscale(100%) opacity(40%)',
                            y: 0
                          }}
                          transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                          className={`
                            text-5xl cursor-default
                            ${result.sentiment === s.type ? 'drop-shadow-lg' : ''}
                          `}
                        >
                          {s.emoji}
                        </motion.div>
                        <span className={`text-xs font-bold ${result.sentiment === s.type ? 'text-[#8B5CF6]' : 'text-gray-400'}`}>
                          {s.label}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="bg-white rounded-2xl p-6 shadow-sm border border-indigo-50 leading-relaxed text-gray-700">
                    <p className="font-medium text-lg italic text-[#4A5568]">
                      "{result.analysis}"
                    </p>
                  </div>
                </div>

                {/* Bottom Actions */}
                <div className="flex justify-center gap-4">
                  <button
                    onClick={onRestart}
                    className="flex items-center gap-2 bg-white text-gray-600 px-8 py-3 rounded-2xl font-bold shadow-md hover:shadow-lg transition-all border border-gray-100"
                  >
                    <RotateCcw size={20} />
                    재시작
                  </button>
                  <button
                    onClick={onSave}
                    disabled={saving}
                    className="flex items-center gap-2 bg-[#10B981] text-white px-8 py-3 rounded-2xl font-bold shadow-md hover:shadow-lg hover:scale-105 transition-all disabled:opacity-50"
                  >
                    {saving ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <Save size={20} />
                    )}
                    저장하기
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      {/* Diary List Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowModal(false)}
              className="absolute inset-0 bg-black/20 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
            >
              <div className="p-8 border-b flex justify-between items-center bg-gray-50">
                <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                  <BookText size={22} className="text-[#6366F1]" />
                  과거 일기 목록
                </h3>
              <button 
                onClick={() => setShowModal(false)}
                className="p-2 hover:bg-gray-200 rounded-full transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                {diaryList.length === 0 ? (
                  <div className="text-center py-12 text-gray-400">
                    저장된 일기가 없습니다.
                  </div>
                ) : (
                  diaryList.map((entry, i) => (
                    <button
                      key={i}
                      onClick={() => selectDiary(entry)}
                      className="w-full text-left p-4 rounded-2xl border border-gray-100 hover:border-indigo-200 hover:bg-indigo-50/50 transition-all group"
                    >
                      <div className="flex items-center gap-2 text-xs font-bold text-indigo-500 mb-1 uppercase tracking-wider">
                        <Calendar size={12} />
                        {entry.datetime}
                      </div>
                      <p className="text-gray-700 line-clamp-2 leading-snug">
                        {entry.diary}
                      </p>
                    </button>
                  ))
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Pretendard:wght@400;500;600;700&display=swap');
        
        body {
          font-family: 'Pretendard', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        }

        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #E2E8F0;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #CBD5E0;
        }
      `}</style>
    </div>
  );
}
