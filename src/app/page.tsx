'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Save, RotateCcw, BookOpen, X, ChevronRight, Bookmark } from 'lucide-react';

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
  const [mounted, setMounted] = useState(false);
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    setMounted(true);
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
      if (data.error) throw new Error(data.error);
      setResult(data);
    } catch (error) {
      console.error('Analysis failed:', error);
      alert('AI 분석 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const onSave = async () => {
    if (!content.trim()) return;
    setSaving(true);
    try {
      const res = await fetch('/api/sheets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          datetime: now.toLocaleString('ko-KR'),
          diary: content,
        }),
      });
      const data = await res.json();
      if (data.error || data.status === 'error') throw new Error(data.error || data.message);
      alert('일기가 완벽하게 저장되었습니다!');
      onRestart();
    } catch (error: any) {
      console.error('Save failed:', error);
      alert('구글 시트 저장 실패: ' + error.message + '\n\n💡해결방법: Apps Script에 새로 등록한 코드를 넣고 반드시 "새 배포"를 수행한 후, URL을 갱신해주세요.');
    } finally {
      setSaving(false);
    }
  };

  const onRestart = () => {
    setContent('');
    setResult(null);
  };

  const selectDiary = (entry: DiaryEntry) => {
    setContent(entry.diary);
    setShowModal(false);
  };

  const fetchList = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/sheets');
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setDiaryList(Array.isArray(data) ? data : []);
      setShowModal(true);
    } catch (error: any) {
      console.error('Fetch list failed:', error);
      alert('목록 조회 실패: ' + error.message + '\n\n🤔구글 시트를 아직 찾지 못한 것 같아요!');
    } finally {
      setLoading(false);
    }
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-[#F0F2F6] flex flex-col items-center py-12 px-6 font-sans">
      <div className="w-full max-w-[850px] space-y-7">
        
        {/* 정확한 디자인 헤더 */}
        <header className="flex justify-between items-start w-full">
          {/* Left Side: Date */}
          <div className="flex flex-col">
            <h1 className="text-[3.5rem] font-[900] text-[#1D2939] tracking-tight leading-none mb-2 font-['Inter',_sans-serif,-apple-system]">
              {now.getMonth() + 1}월 {now.getDate()}일
            </h1>
            <div className="text-[#8492A6] text-base font-semibold flex items-center gap-1.5 ml-1">
              <span>{['일', '월', '화', '수', '목', '금', '토'][now.getDay()]}요일</span>
              <span className="opacity-50 text-[10px]">•</span>
              <span>{now.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: true })}</span>
            </div>
          </div>
          
          {/* Right Side: Title and List Button */}
          <div className="flex flex-col items-end gap-[18px]">
            <button
              onClick={fetchList}
              className="group flex items-center justify-center gap-2 bg-white px-5 py-2 rounded-full border border-[#EAECF0] hover:border-indigo-200 hover:bg-slate-50 transition-all font-semibold text-[#475467] text-sm shadow-[0_2px_4px_rgba(0,0,0,0.02)]"
            >
              <BookOpen size={16} className="text-[#6941C6] opacity-80 group-hover:opacity-100" />
              일기 목록
            </button>
            <h2 className="text-[1.35rem] font-bold text-[#1D2939] tracking-tight pr-1">오늘의 일기 회고</h2>
          </div>
        </header>

        {/* Input Text Area Card */}
        <div className="relative w-full h-[500px] bg-white rounded-[2rem] shadow-[0_8px_30px_rgb(0,0,0,0.02)] border border-white">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="오늘 하루는 어떠셨나요? 당신의 마음을 들려주세요."
            className="w-full h-full p-10 text-[1.2rem] leading-[1.8] resize-none focus:outline-none placeholder-[#A0AEC0] text-[#2D3748] bg-transparent rounded-[2rem]"
          />
          
          <div className="absolute right-8 bottom-8">
            <button
              onClick={onAnalyze}
              disabled={loading || !content.trim()}
              className={`
                flex items-center gap-2 px-8 py-3.5 rounded-full font-bold text-[1.05rem] transition-all
                ${loading || !content.trim() 
                  ? 'bg-[#F2F4F7] text-[#98A2B3] cursor-not-allowed outline outline-1 outline-offset-0 outline-[#EAECF0]' 
                  : 'bg-[#7F56D9] text-white hover:bg-[#6941C6] hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-indigo-200/50'}
              `}
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              ) : (
                <Sparkles size={20} className={content.trim() ? "fill-white/20" : "fill-current opacity-40"} />
              )}
              AI 분석하기
            </button>
          </div>
        </div>

        {/* Result & Emojis */}
        <AnimatePresence mode="wait">
          {result ? (
            <motion.div
              key="result-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              {/* AI Details */}
              <div className="bg-white rounded-[2rem] p-10 shadow-[0_8px_30px_rgb(0,0,0,0.02)] border border-white">
                <div className="text-center mb-10 mt-2 space-y-4">
                  <span className="text-[0.7rem] font-bold text-[#EAB308] tracking-widest bg-yellow-50 px-3 py-1 rounded-full">AI ANALYSIS TITLE</span>
                  <h3 className="text-3xl font-bold text-[#1D2939] tracking-tight">{result.title}</h3>
                </div>
                
                {/* Active Emojis */}
                <div className="flex justify-between items-center px-4 max-w-2xl mx-auto mb-10">
                  {sentiments.map((s) => (
                    <div key={s.type} className="flex flex-col items-center relative">
                      <motion.div
                        animate={result.sentiment === s.type ? { scale: 1.4, filter: 'grayscale(0%)', y: -4 } : { scale: 0.9, filter: 'grayscale(100%) opacity(30%)', y: 0 }}
                        className="text-[3.5rem] leading-none select-none z-10 filter"
                      >
                        {s.emoji}
                      </motion.div>
                      {/* Active Background Faint Circle */}
                      {result.sentiment === s.type && (
                         <div className="absolute top-[10%] w-[110%] h-[110%] bg-[#F0F2F6] rounded-full -z-0 blur-md scale-125" />
                      )}
                    </div>
                  ))}
                </div>

                {/* Analysis Quote */}
                <div className="bg-[#F8FAFC] rounded-3xl p-8 relative">
                   <Bookmark className="absolute top-0 right-8 text-indigo-100 fill-indigo-50 -translate-y-[40%]" size={36} />
                   <p className="text-lg text-slate-600 font-medium leading-relaxed italic text-center">
                     "{result.analysis}"
                   </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-center gap-4 pt-4">
                <button onClick={onRestart} className="flex items-center gap-2 bg-white text-slate-600 px-7 py-3.5 rounded-full font-bold shadow-sm border hover:bg-slate-50 transition-all">
                  <RotateCcw size={18} /> 내용 비우기
                </button>
                <button onClick={onSave} disabled={saving} className="flex items-center gap-2 bg-[#12B76A] text-white px-7 py-3.5 rounded-full font-bold shadow-md hover:bg-[#039855] hover:scale-[1.02] transition-all disabled:opacity-50">
                  {saving ? <div className="w-5 h-5 border-2 border-white/50 border-t-white rounded-full animate-spin" /> : <Save size={18} />}
                  구글 시트에 일기 저장
                </button>
              </div>
            </motion.div>
          ) : (
            /* Placeholder Emoji Bar Matching Design Exactly */
            <motion.div 
              key="placeholder"
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              className="bg-white rounded-[2rem] py-10 shadow-[0_8px_30px_rgb(0,0,0,0.02)] border border-[#EDEDED]/50"
            >
              <div className="flex justify-between items-center px-12 max-w-2xl mx-auto">
                {sentiments.map((s) => (
                  <div key={s.type} className="flex flex-col items-center relative">
                    {/* Tiny faint background circle for each emoji base as seen in design */}
                    <div className="absolute inset-0 m-auto w-24 h-24 bg-[#F2F4F7] rounded-full scale-100 -z-10 blur-[1px] opacity-60 mix-blend-multiply" />
                    <div className="text-[3.5rem] filter grayscale opacity-[0.25] leading-none select-none">
                      {s.emoji}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>

      {/* History Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowModal(false)} className="absolute inset-0 bg-slate-900/20 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.96, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: 10 }} className="relative bg-white w-full max-w-xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
              <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-white sticky top-0 z-10">
                <div>
                   <h3 className="text-2xl font-bold flex items-center gap-2 text-slate-800"><BookOpen size={24} className="text-[#6941C6]" /> 일기 기록</h3>
                   <span className="text-slate-400 text-sm font-medium mt-1 inline-block">저장된 일기를 불러옵니다.</span>
                </div>
                <button onClick={() => setShowModal(false)} className="p-2.5 bg-slate-50 hover:bg-slate-100 rounded-full transition-all text-slate-500"><X size={20} /></button>
              </div>
              <div className="flex-1 overflow-y-auto p-6 space-y-3 bg-[#F9FAFB] custom-scrollbar">
                {diaryList.length === 0 ? (
                  <div className="text-center py-20">
                    <p className="text-slate-400 font-bold text-lg">기록된 일기가 없습니다.</p>
                  </div>
                ) : (
                  diaryList.map((entry, i) => (
                    <button key={i} onClick={() => selectDiary(entry)} className="w-full text-left p-6 rounded-2xl border border-slate-100 bg-white hover:border-[#D0D5DD] hover:shadow-sm transition-all group flex items-start gap-4">
                      <div className="space-y-1.5 flex-1">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-[#6941C6] bg-indigo-50 px-2 py-0.5 rounded-md">{entry.datetime}</span>
                          <ChevronRight size={16} className="text-slate-300 group-hover:text-slate-500 transition-all" />
                        </div>
                        <p className="text-slate-700 font-medium line-clamp-2 leading-relaxed">{entry.diary}</p>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <style jsx global>{`
        @import url('https://cdn.jsdelivr.net/gh/orioncactus/pretendard/dist/web/static/pretendard.css');
        body { font-family: 'Pretendard', sans-serif; -webkit-font-smoothing: antialiased; background-color: #F0F2F6; }
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #D0D5DD; border-radius: 20px; }
      `}</style>
    </div>
  );
}
