import React, { useEffect, useState } from 'react';
import { BookOpen, HelpCircle, ChevronRight, Clock, Trash2, ShieldAlert } from 'lucide-react';
import { SessionHistoryItem } from '../types';
import { DEMO_HISTORY } from '../data';

interface HistoryPanelProps {
  onLoadDemo: (type: 'subjective' | 'objective') => void;
  onSelectSaved: (id: string) => void;
}

export default function HistoryPanel({ onLoadDemo, onSelectSaved }: HistoryPanelProps) {
  const [localHistory, setLocalHistory] = useState<SessionHistoryItem[]>([]);

  useEffect(() => {
    // Load local storage histories if any
    const saved = localStorage.getItem('inkmark_sessions');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const list: SessionHistoryItem[] = parsed.map((s: any) => ({
          id: s.id,
          type: s.questions ? 'subjective' : 'objective',
          className: s.className,
          date: s.date,
          studentCount: s.submissions?.length || 0,
          averageScore: parseFloat((s.results?.reduce((acc: number, r: any) => acc + (r.overallScore || r.totalScore || 0), 0) / (s.results?.length || 1)).toFixed(2)),
          maxScore: s.questions?.[0]?.maxMarks ? s.questions.reduce((acc: number, q: any) => acc + q.maxMarks, 0) : 10,
          passRate: 100
        }));
        setLocalHistory(list);
      } catch (e) {
        console.error("Error reading storage history:", e);
      }
    }
  }, []);

  const handleDeleteHistory = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Are you sure you want to permanently delete this session from memory? This cannot be undone.")) {
      const saved = localStorage.getItem('inkmark_sessions');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          const filtered = parsed.filter((s: any) => s.id !== id);
          localStorage.setItem('inkmark_sessions', JSON.stringify(filtered));
          setLocalHistory(filtered.map((s: any) => ({
            id: s.id,
            type: s.questions ? 'subjective' : 'objective',
            className: s.className,
            date: s.date,
            studentCount: s.submissions?.length || 0,
            averageScore: 7.5,
            maxScore: 10,
            passRate: 100
          })));
        } catch (err) {
          console.error(err);
        }
      }
    }
  };

  const allItems = [...localHistory, ...DEMO_HISTORY.filter(h => !localHistory.some(lh => lh.id === h.id))];

  return (
    <div id="history_panel_container" className="p-6 max-w-4xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-serif font-semibold text-ink dark:text-ink-dark flex items-center gap-2">
          <Clock className="w-6 h-6 text-mark" />
          Exam & Submission Repository
        </h2>
        <p className="text-sm text-ink-muted dark:text-ink-muted-dark mt-1">
          Open a previously preloaded standard classroom analysis set or manage your persistent uploads.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Dynamic Demo Quick load */}
        <div 
          onClick={() => onLoadDemo('subjective')}
          id="load_subjective_demo_card"
          className="border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-slate-900 rounded-xl p-5 cursor-pointer hover:shadow-lg transition-all duration-200 hover-card flex flex-col justify-between"
        >
          <div>
            <div className="w-10 h-10 rounded-lg bg-orange-100 dark:bg-orange-950 flex items-center justify-center text-mark mb-4">
              <BookOpen className="w-5 h-5" />
            </div>
            <h3 className="font-serif font-bold text-lg dark:text-ink-dark">Load Biology Subjective Demo</h3>
            <p className="text-xs text-ink-muted dark:text-ink-muted-dark mt-2 leading-relaxed">
              Instantly populate a complete biology classroom grading session. Experience the premium **Live Marginalia** highlights and class heatmap ledger with override logs.
            </p>
          </div>
          <button className="text-xs font-semibold text-mark flex items-center gap-1 mt-4">
            Activate Demo Sandbox <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div 
          onClick={() => onLoadDemo('objective')}
          id="load_objective_demo_card"
          className="border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-slate-900 rounded-xl p-5 cursor-pointer hover:shadow-lg transition-all duration-200 hover-card flex flex-col justify-between"
        >
          <div>
            <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-950 flex items-center justify-center text-correct mb-4">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <h3 className="font-serif font-bold text-lg dark:text-ink-dark">Load Chemistry Objective Demo</h3>
            <p className="text-xs text-ink-muted dark:text-ink-muted-dark mt-2 leading-relaxed">
              Explore automatic reading and deterministic grading of OMR/Bubble/MCQ Sheets. Try the interactive **Item Analysis** tab and wrong-answer distractor mapping.
            </p>
          </div>
          <button className="text-xs font-semibold text-correct flex items-center gap-1 mt-4">
            Activate MCQ Sandbox <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-slate-950 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-slate-900">
          <span className="text-xs font-semibold tracking-wider text-ink dark:text-ink-dark uppercase">Available Session List</span>
        </div>
        <div className="divide-y divide-neutral-100 dark:divide-neutral-900">
          {allItems.length === 0 ? (
            <div className="p-8 text-center text-sm text-ink-muted dark:text-ink-muted-dark">
              No sessions in storage yet. Build your first process using the checker tabs above!
            </div>
          ) : (
            allItems.map((item, idx) => (
              <div 
                key={item.id + '_' + idx}
                onClick={() => {
                  if (item.id === 'hist-01' || item.id === 'demo-hist-03') onLoadDemo('subjective');
                  else if (item.id === 'hist-02') onLoadDemo('objective');
                  else onSelectSaved(item.id);
                }}
                className="p-4 flex items-center justify-between hover:bg-neutral-50 dark:hover:bg-slate-900 cursor-pointer transition-colors"
              >
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg mt-0.5 ${
                    item.type === 'subjective' 
                      ? 'bg-orange-50 text-mark dark:bg-orange-950/40' 
                      : 'bg-green-50 text-correct dark:bg-green-950/40'
                  }`}>
                    {item.type === 'subjective' ? <BookOpen className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4" />}
                  </div>
                  <div>
                    <h4 className="font-serif font-semibold text-sm dark:text-white flex items-center gap-2">
                      {item.className}
                      {item.id.includes('demo') || item.id.includes('hist') ? (
                        <span className="text-[10px] bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 font-sans px-1.5 py-0.5 rounded uppercase font-bold">Demo</span>
                      ) : null}
                    </h4>
                    <div className="flex items-center gap-3 text-xs text-ink-muted dark:text-ink-muted-dark mt-1">
                      <span>{item.date}</span>
                      <span>•</span>
                      <span>{item.studentCount} student papers</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="font-mono text-sm font-semibold dark:text-white">
                      Avg: {item.averageScore}/{item.maxScore}
                    </div>
                    <div className="text-[10px] text-ink-muted dark:text-ink-muted-dark uppercase tracking-wider">
                      Pass Rate: {item.passRate}%
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-ink-muted" />
                  
                  {!item.id.includes('hist') && !item.id.includes('demo') && (
                    <button 
                      onClick={(e) => handleDeleteHistory(item.id, e)}
                      className="p-1 px-1.5 hover:bg-red-50 dark:hover:bg-red-950/30 text-rose-500 rounded transition-colors"
                      title="Delete entry"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
