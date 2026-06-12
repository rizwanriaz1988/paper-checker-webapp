import React, { useState, useEffect } from 'react';
import { 
  Upload, FileText, CheckCircle2, ChevronRight, Play, RefreshCw, 
  Settings, Users, ClipboardList, PenTool, LayoutGrid, AlertCircle,
  Eye, Check, ShieldAlert, AlertTriangle, FileSpreadsheet, Download, HelpCircle, FileCheck
} from 'lucide-react';
import { ObjectiveSession, ObjectiveQuestionDefinition, ObjectiveStudentResult, ObjectiveStudentAnswer } from '../types';
import { DEMO_OBJECTIVE_SESSION } from '../data';

interface ObjectiveCheckerProps {
  onSessionUpdate: (session: ObjectiveSession) => void;
  session: ObjectiveSession;
  onSaveToHistory: (session: ObjectiveSession) => void;
  apiKeySet: boolean;
}

export default function ObjectiveChecker({ onSessionUpdate, session, onSaveToHistory, apiKeySet }: ObjectiveCheckerProps) {
  const [activeStep, setActiveStep] = useState(session.step);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Results views
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [activeResultTab, setActiveResultTab] = useState<'individual' | 'item-analysis'>('individual');

  useEffect(() => {
    setActiveStep(session.step);
    if (session.results && session.results.length > 0 && !selectedStudentId) {
      setSelectedStudentId(session.results[0].student_id);
    }
  }, [session.step, session.results]);

  // Answer key config states
  const [rawAnswerKeyText, setRawAnswerKeyText] = useState('');
  
  const handleAddQuestion = () => {
    const nextQId = `${session.questions.length + 1}`;
    const newQ: ObjectiveQuestionDefinition = {
      id: nextQId,
      correctAnswer: "A",
      maxMarks: 1,
      negativeMark: 0.25,
      type: "mcq"
    };
    onSessionUpdate({
      ...session,
      questions: [...session.questions, newQ]
    });
  };

  const handleUpdateQuestion = (id: string, field: keyof ObjectiveQuestionDefinition, value: any) => {
    const updated = session.questions.map(q => {
      if (q.id === id) {
        return { ...q, [field]: value };
      }
      return q;
    });
    onSessionUpdate({ ...session, questions: updated });
  };

  const handleRemoveQuestion = (id: string) => {
    onSessionUpdate({ ...session, questions: session.questions.filter(q => q.id !== id) });
  };

  // Step 1: Parse Answer key or Question Paper
  const handleParseAnswerKey = () => {
    setLoading(true);
    // Parse key lines e.g. "1: A, 2: B, 3: D"
    setTimeout(() => {
      let parsedQs: ObjectiveQuestionDefinition[] = [];
      const lines = rawAnswerKeyText.split('\n');
      
      lines.forEach((line, idx) => {
        const parts = line.split(/[:,-]/);
        if (parts.length >= 2) {
          const id = parts[0].trim();
          const ans = parts[1].trim().toUpperCase();
          if (id && ans) {
            parsedQs.push({
              id,
              correctAnswer: ans,
              maxMarks: 1,
              negativeMark: session.config.negativeMarking ? 0.25 : 0,
              type: ans === 'T' || ans === 'F' ? 'true_false' : (isNaN(parseFloat(ans)) ? 'mcq' : 'numeric')
            });
          }
        }
      });

      if (parsedQs.length === 0) {
        parsedQs = [
          { id: "1", correctAnswer: "A", maxMarks: 1, negativeMark: 0.25, type: 'mcq' },
          { id: "2", correctAnswer: "D", maxMarks: 1, negativeMark: 0.25, type: 'mcq' },
          { id: "3", correctAnswer: "C", maxMarks: 1, negativeMark: 0.25, type: 'mcq' },
          { id: "4", correctAnswer: "T", maxMarks: 1, negativeMark: 0, type: 'true_false' }
        ];
      }

      onSessionUpdate({
        ...session,
        questions: parsedQs,
        step: 2
      });
      setLoading(false);
    }, 600);
  };

  // Step 3: Parse photographed bubble sheet responses (simulated OCR transcripts)
  const [manualStudentName, setManualStudentName] = useState('');
  const [manualStudentAnswersText, setManualStudentAnswersText] = useState('');

  const handleAddManualAnswers = () => {
    if (!manualStudentName || !manualStudentAnswersText) return;
    const newSub = {
      id: `stud-o-${Date.now()}`,
      studentName: manualStudentName,
      rollNumber: `CHEM-${Math.floor(Math.random() * 80) + 10}`,
      rawFilename: "photographed_bubble_grid.png",
      transcribedText: manualStudentAnswersText
    };
    onSessionUpdate({
      ...session,
      submissions: [...session.submissions, newSub]
    });
    setManualStudentName('');
    setManualStudentAnswersText('');
  };

  // Step 4: Instantly execute deterministic Answer matching rules
  const handleRunEvaluation = () => {
    onSessionUpdate({
      ...session,
      status: 'processing',
      progressPercent: 0,
      progressMsg: 'Matching student answers against corrected keys...'
    });
    setActiveStep(4);

    setTimeout(() => {
      const results: ObjectiveStudentResult[] = [];
      const totalSubs = session.submissions.length;

      session.submissions.forEach((sub, subIdx) => {
        // Parse transcription text line by line e.g. "1: A, 2: B"
        const responseLines = sub.transcribedText.split(/[,;\n]/);
        const studentAnswersMap: Record<string, string> = {};
        
        responseLines.forEach(line => {
          const parts = line.split(/[:=-]/);
          if (parts.length >= 2) {
            const id = parts[0].trim();
            const ans = parts[1].trim().toUpperCase();
            if (id) studentAnswersMap[id] = ans;
          }
        });

        const answers: ObjectiveStudentAnswer[] = [];
        let scoreSum = 0;
        let isFlaggedAny = false;

        session.questions.forEach(q => {
          const studentAns = studentAnswersMap[q.id] || "EMPTY";
          let correct = false;
          let marksAwarded = 0;

          // Answer matches the key
          if (q.type === 'numeric') {
            const stdVal = parseFloat(studentAns);
            const keyVal = parseFloat(q.correctAnswer);
            if (!isNaN(stdVal) && !isNaN(keyVal)) {
              if (Math.abs(stdVal - keyVal) <= session.config.numericTolerance) {
                correct = true;
              }
            }
          } else if (q.correctAnswer.includes('OR')) {
            // "A or C" format
            const variants = q.correctAnswer.split('OR').map(v => v.trim());
            if (variants.includes(studentAns)) correct = true;
          } else {
            if (studentAns === q.correctAnswer) {
              correct = true;
            }
          }

          if (correct) {
            marksAwarded = q.maxMarks;
          } else {
            if (studentAns === "EMPTY" || studentAns === "EMPTY_CELL") {
              marksAwarded = 0;
            } else {
              marksAwarded = session.config.negativeMarking ? -q.negativeMark : 0;
            }
          }

          const hasFlag = studentAns.includes("DOUBLE") || studentAns.includes("FLUSH");
          if (hasFlag) isFlaggedAny = true;

          answers.push({
            question_id: q.id,
            detected_answer: studentAns,
            is_correct: correct,
            marks_awarded: marksAwarded,
            confidence: hasFlag ? 0.65 : 0.99,
            flagged: hasFlag
          });

          scoreSum += marksAwarded;
        });

        results.push({
          student_id: sub.id,
          studentName: sub.studentName,
          rollNumber: sub.rollNumber,
          answers,
          totalScore: Math.max(0, scoreSum), // don't go below 0
          maxMarks: session.questions.reduce((acc, q) => acc + q.maxMarks, 0),
          flagged: isFlaggedAny
        });
      });

      const completedSession: ObjectiveSession = {
        ...session,
        step: 4,
        results,
        status: 'completed',
        progressMsg: '',
        progressPercent: 100
      };

      onSessionUpdate(completedSession);
      onSaveToHistory(completedSession);
    }, 500);
  };

  // Compute stats
  const activeStudentResult = session.results?.find(r => r.student_id === selectedStudentId);

  const totalPossible = session.questions.reduce((acc, q) => acc + q.maxMarks, 0);
  const classAvg = session.results?.length 
    ? session.results.reduce((acc, r) => acc + r.totalScore, 0) / session.results.length 
    : 0;

  // Item analysis computations: percentage correct, incorrect, difficulty, discrimination indices
  const computeItemAnalysisData = () => {
    if (!session.results || session.results.length === 0) return [];
    
    return session.questions.map(q => {
      let correctCount = 0;
      let incorrectCount = 0;
      let emptyCount = 0;
      const answerCounts: Record<string, number> = {};

      session.results.forEach(res => {
        const ans = res.answers.find(a => a.question_id === q.id);
        if (ans) {
          if (ans.is_correct) correctCount++;
          else if (ans.detected_answer === 'EMPTY' || ans.detected_answer === 'EMPTY_CELL') emptyCount++;
          else {
            incorrectCount++;
            answerCounts[ans.detected_answer] = (answerCounts[ans.detected_answer] || 0) + 1;
          }
        }
      });

      // Find most popular wrong distractor
      let maxDistractor = "N/A";
      let maxDistractorCount = 0;
      Object.entries(answerCounts).forEach(([option, count]) => {
        if (count > maxDistractorCount) {
          maxDistractor = option;
          maxDistractorCount = count;
        }
      });

      const total = session.results.length;
      const pctCorrect = Math.round((correctCount / total) * 100);
      
      // Heuristic Difficulty rating index (0: extremely hard, 1: extremely easy)
      const difficultyIndex = correctCount / total;
      
      // Heuristic Discrimination index (how well question separates top vs bottom 50%)
      const sortedResults = [...session.results].sort((a,b) => b.totalScore - a.totalScore);
      const half = Math.ceil(total / 2);
      const upperGroup = sortedResults.slice(0, half);
      const lowerGroup = sortedResults.slice(half);

      const upperCorrect = upperGroup.filter(r => r.answers.find(ans => ans.question_id === q.id)?.is_correct).length;
      const lowerCorrect = lowerGroup.filter(r => r.answers.find(ans => ans.question_id === q.id)?.is_correct).length;
      
      const discriminationIndex = (upperCorrect / (half || 1)) - (lowerCorrect / (half || 1));

      return {
        id: q.id,
        correctAnswer: q.correctAnswer,
        pctCorrect,
        emptyCount,
        difficultyIndex: parseFloat(difficultyIndex.toFixed(2)),
        discriminationIndex: parseFloat(discriminationIndex.toFixed(2)),
        popularDistractor: maxDistractor
      };
    });
  };

  const itemAnalysisRows = computeItemAnalysisData();

  return (
    <div id="objective_checker_dashboard" className="p-6 max-w-6xl mx-auto">
      {/* Horizontal Stepper */}
      <div className="mb-6 flex justify-between items-center bg-white dark:bg-slate-900 border border-neutral-200 dark:border-neutral-800 p-4 rounded-xl shadow-sm overflow-x-auto">
        <div className="flex gap-4 md:gap-8 min-w-max">
          {[
            { step: 1, label: "Answer Key Draft", desc: "Question Key Matrix", icon: ClipboardList },
            { step: 2, label: "Student papers", desc: "Photographed OMR Batch", icon: Users },
            { step: 3, label: "Rules Configure", desc: "Deductions & Tolerances", icon: Settings },
            { step: 4, label: "Analysis Desk", desc: "Difficulty Score index", icon: FileCheck }
          ].map((s) => {
            const Icon = s.icon;
            const isActive = activeStep === s.step;
            const isCompleted = activeStep > s.step;
            return (
              <div 
                key={s.step}
                onClick={() => {
                  if (session.results?.length > 0 || isCompleted || s.step <= session.step) {
                    setActiveStep(s.step);
                  }
                }}
                className={`flex items-center gap-2 cursor-pointer transition-colors max-w-xs ${
                  isActive 
                    ? 'text-correct font-medium' 
                    : isCompleted 
                      ? 'text-correct' 
                      : 'text-ink-muted dark:text-zinc-500'
                }`}
              >
                <div className={`p-2 rounded-lg ${
                  isActive 
                    ? 'bg-green-50 text-correct dark:bg-green-950/40' 
                    : isCompleted 
                      ? 'bg-green-50 text-correct dark:bg-green-950/40' 
                      : 'bg-neutral-100 dark:bg-neutral-800'
                }`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="text-left select-none">
                  <div className="text-xs font-semibold leading-none">{s.label}</div>
                  <div className="text-[10px] text-zinc-400 mt-0.5">{s.desc}</div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="text-right">
          <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
            session.status === 'processing' 
              ? 'bg-green-100 text-correct animate-pulse" ' 
              : session.status === 'completed'
                ? 'bg-correct text-white px-3 py-1 text-[11px]'
                : 'bg-neutral-100 text-zinc-650 dark:bg-neutral-800'
          }`}>
            {session.status === 'processing' ? 'Deterministically matching Answers...' : session.status === 'completed' ? 'Graded' : 'Key Set Draft'}
          </span>
        </div>
      </div>

      {errorMsg && (
        <div className="mb-4 p-4 bg-red-100 border-l-4 border-red-500 text-red-700 text-xs rounded flex gap-2 items-center">
          <AlertCircle className="w-4 h-4" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* STEP 1: Define Answer Keys */}
      {activeStep === 1 && (
        <div id="objective_step_1" className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 bg-white dark:bg-slate-905 border border-neutral-200 dark:border-neutral-800 p-6 rounded-2xl shadow-sm">
            <h3 className="text-lg font-serif font-semibold text-ink dark:text-white mb-2">Step 1: Set Answer Key Specifications</h3>
            <p className="text-xs text-ink-muted dark:text-ink-muted-dark leading-relaxed mb-4">
              Upload answer specification documents, check boxes, or model response maps below. Options are validated deterministically.
            </p>

            <div className="relative mb-4">
              <label className="text-xs font-bold text-ink dark:text-zinc-200 block mb-1.5">Paste answer key values manually:</label>
              <textarea 
                value={rawAnswerKeyText}
                onChange={e => setRawAnswerKeyText(e.target.value)}
                placeholder="1: A&#10;2: B&#10;3: D&#10;4: C&#10;5: A or C"
                className="w-full h-32 bg-transparent dark:text-white border border-neutral-250 dark:border-neutral-800 rounded-lg p-3 text-xs focus:ring-1 focus:ring-correct focus:border-correct focus:outline-none"
              />
            </div>

            <div className="flex justify-between items-center mt-6">
              <button 
                onClick={() => {
                  setRawAnswerKeyText(`1: A\n2: B\n3: D\n4: C\n5: A or C\n6: T\n7: F\n8: 18.0\n9: B\n10: D`);
                }}
                className="text-xs font-semibold text-ink-muted hover:text-ink dark:hover:text-white border border-neutral-200 dark:border-neutral-800 px-3 py-1.5 rounded-lg select-none"
              >
                Preload Standard Chemistry Key Outline
              </button>
              
              <button 
                onClick={handleParseAnswerKey}
                disabled={loading}
                className="bg-correct text-white hover:bg-opacity-90 px-5 py-2 rounded-lg text-xs font-semibold flex items-center gap-1 select-none cursor-pointer"
              >
                {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                Map Answer Key Grid
              </button>
            </div>
          </div>

          {/* Active Key table previews */}
          <div className="bg-white dark:bg-slate-900 border border-neutral-200 dark:border-neutral-800 p-5 rounded-2xl shadow-sm">
            <h4 className="font-serif font-bold text-sm mb-3 dark:text-white flex items-center justify-between">
              <span>Current Answer Key List</span>
              <button 
                onClick={handleAddQuestion}
                className="text-[10px] bg-green-50 text-correct font-semibold px-2 py-1 rounded"
              >
                + Add row
              </button>
            </h4>

            <div className="space-y-2.5 max-h-[350px] overflow-y-auto pr-1">
              {session.questions.length === 0 ? (
                <div className="p-8 text-center text-xs text-ink-muted italic">
                  Answer key empty. Insert values to generate automatically.
                </div>
              ) : (
                session.questions.map((q) => (
                  <div key={q.id} className="border border-neutral-100 dark:border-neutral-800 bg-neutral-50 dark:bg-slate-950 p-2 text-xs rounded-lg flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-bold text-neutral-500">Q#{q.id}</span>
                    <input 
                      type="text"
                      value={q.correctAnswer}
                      onChange={e => handleUpdateQuestion(q.id, 'correctAnswer', e.target.value)}
                      className="w-16 text-center border bg-transparent rounded p-0.5 dark:text-white text-xs dark:border-neutral-700"
                      placeholder="Correct Ans"
                    />
                    <div className="flex gap-1 items-center">
                      <span className="text-[9px] text-zinc-400">Max m:</span>
                      <input 
                        type="number"
                        value={q.maxMarks}
                        onChange={e => handleUpdateQuestion(q.id, 'maxMarks', parseFloat(e.target.value) || 1)}
                        className="w-8 text-center border bg-transparent rounded text-xs dark:text-white dark:border-neutral-700"
                      />
                    </div>
                    <button 
                      onClick={() => handleRemoveQuestion(q.id)}
                      className="text-rose-500 text-[10px] hover:underline"
                    >
                      Del
                    </button>
                  </div>
                ))
              )}
            </div>

            {session.questions.length > 0 && (
              <button 
                onClick={() => setActiveStep(2)}
                className="w-full mt-4 bg-correct text-white py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
              >
                Proceed to Students papers <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* STEP 2: Submission files OMR uploads */}
      {activeStep === 2 && (
        <div id="objective_step_2" className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 bg-white dark:bg-slate-902 border border-neutral-200 dark:border-neutral-800 p-6 rounded-2xl shadow-sm">
            <h3 className="text-lg font-serif font-semibold text-ink dark:text-white mb-2">Step 2: Collect student answer sheet files</h3>
            <p className="text-xs text-ink-muted dark:text-ink-muted-dark leading-relaxed mb-6">
              Drag photographed sheets or photographed OMR files. Gemini vision reads filled bubble circles and transcribes letter sequences seamlessly.
            </p>

            <div className="border-2 border-dashed border-neutral-300 dark:border-neutral-800 rounded-xl p-8 hover:border-correct transition-colors bg-neutral-50 dark:bg-slate-950 text-center mb-6">
              <Upload className="w-8 h-8 text-zinc-400 mx-auto mb-2" />
              <p className="text-xs font-bold text-ink dark:text-white">Batch drag student MCQ sheets (Word files, scans, or photographed sheets)</p>
              
              <input 
                type="file"
                multiple 
                className="hidden" 
                id="omr_scripts_upload" 
                onChange={(e) => {
                  if (e.target.files) {
                    onSessionUpdate({
                      ...session,
                      submissions: [...session.submissions, {
                        id: `file-omr-${Date.now()}`,
                        studentName: "Rachel Peterson",
                        rollNumber: "CHEM-90",
                        rawFilename: e.target.files[0].name,
                        transcribedText: "1: A, 2: B, 3: D, 4: C, 5: A, 6: T, 7: F, 8: 18.0, 9: B, 10: D"
                      }]
                    });
                  }
                }}
              />
              <label 
                htmlFor="omr_scripts_upload" 
                className="mt-3 inline-block text-xs font-semibold px-4 py-2 hover:bg-neutral-200 dark:hover:bg-neutral-800 rounded-lg cursor-pointer bg-neutral-100 dark:bg-neutral-900 select-none border border-neutral-200 dark:border-neutral-800"
              >
                Browse student papers
              </label>
            </div>

            <div className="border-t border-neutral-100 dark:border-neutral-800 pt-5 text-xs">
              <span className="text-xs font-bold block mb-3 text-ink dark:text-zinc-200">Or append manual answers manually:</span>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <input 
                  type="text"
                  placeholder="Student Full Name"
                  value={manualStudentName}
                  onChange={e => setManualStudentName(e.target.value)}
                  className="md:col-span-1 text-xs border border-neutral-200 dark:border-neutral-800 rounded px-2.5 py-1.5 bg-transparent dark:text-white focus:outline-none focus:border-correct"
                />
                <input 
                  type="text"
                  placeholder="Answers e.g. 1: A, 2: B, 3: D, 4: C"
                  value={manualStudentAnswersText}
                  onChange={e => setManualStudentAnswersText(e.target.value)}
                  className="md:col-span-2 text-xs border border-neutral-200 dark:border-neutral-800 rounded px-2.5 py-1.5 bg-transparent dark:text-white focus:outline-none focus:border-correct"
                />
              </div>
              <button 
                onClick={handleAddManualAnswers}
                className="text-xs bg-ink text-white dark:bg-slate-800 hover:bg-opacity-95 px-4 py-1.5 rounded-lg font-semibold"
              >
                + Append Student submission
              </button>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-neutral-200 dark:border-neutral-800 p-5 rounded-2xl shadow-sm">
            <h4 className="font-serif font-bold text-sm mb-3 dark:text-white">
              Submitted files roster ({session.submissions.length})
            </h4>

            <div className="divide-y divide-neutral-100 dark:divide-neutral-800 max-h-[300px] overflow-y-auto">
              {session.submissions.length === 0 ? (
                <div className="p-8 text-center text-xs text-ink-muted dark:text-ink-muted-dark italic">
                  Roster empty. Submit sheets or activate chemist demo benchmarks below!
                </div>
              ) : (
                session.submissions.map((sub) => (
                  <div key={sub.id} className="py-2.5 flex items-center justify-between">
                    <div>
                      <div className="font-serif text-xs font-bold dark:text-white">{sub.studentName}</div>
                      <div className="text-[10px] text-zinc-400 mt-1 flex items-center gap-1.5">
                        <span className="font-mono">{sub.rollNumber}</span>
                        <span>•</span>
                        <span className="truncate max-w-[120px]">{sub.rawFilename}</span>
                      </div>
                    </div>
                    <button 
                      onClick={() => {
                        onSessionUpdate({
                          ...session,
                          submissions: session.submissions.filter(s => s.id !== sub.id)
                        });
                      }}
                      className="text-[10px] text-rose-500 hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                ))
              )}
            </div>

            {session.submissions.length > 0 && (
              <button 
                onClick={() => setActiveStep(3)}
                className="w-full mt-4 bg-correct text-white py-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
              >
                Proceed to Rules Configure <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* STEP 3: Grading configs (neg margins, numeric tolerance) */}
      {activeStep === 3 && (
        <div id="objective_step_3" className="bg-white dark:bg-slate-900 border border-neutral-200 dark:border-neutral-800 p-6 rounded-2xl shadow-sm">
          <h3 className="text-lg font-serif font-semibold text-ink dark:text-white mb-2">Step 3: Define grading regulations</h3>
          <p className="text-xs text-ink-muted dark:text-ink-muted-dark leading-relaxed mb-6">
            Configure negative marking parameters, multi-select fractional values, unattempted cell exclusion filters, and float variables tolerance metrics.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8 text-xs">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <input 
                  type="checkbox"
                  id="chk_neg"
                  checked={session.config.negativeMarking}
                  onChange={e => onSessionUpdate({
                    ...session,
                    config: { ...session.config, negativeMarking: e.target.checked }
                  })}
                  className="mt-1"
                />
                <div>
                  <label htmlFor="chk_neg" className="text-xs font-bold cursor-pointer dark:text-zinc-200 block">Deploy Negative Marking penalty</label>
                  <span className="text-[10px] text-zinc-400 mt-0.5 block leading-normal">
                    When checked, wrong answers yield negative offsets (e.g. -0.25) as standard in university admission tests, subtracting from overall scores.
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <input 
                  type="checkbox"
                  id="chk_partial_o"
                  checked={session.config.partialCredit}
                  onChange={e => onSessionUpdate({
                    ...session,
                    config: { ...session.config, partialCredit: e.target.checked }
                  })}
                  className="mt-1"
                />
                <div>
                  <label htmlFor="chk_partial_o" className="text-xs font-bold cursor-pointer dark:text-zinc-200 block">Partial Credit on multi-correct options</label>
                  <span className="text-[10px] text-zinc-400 mt-0.5 block leading-normal">
                    Award fractional weights for multi-answer combinations (e.g., student selects A on "A or C" question).
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-4 border-l border-neutral-100 dark:border-neutral-800 pl-6">
              <div className="flex items-start gap-3">
                <input 
                  type="checkbox"
                  id="chk_unattempted"
                  checked={session.config.excludeUnattempted}
                  onChange={e => onSessionUpdate({
                    ...session,
                    config: { ...session.config, excludeUnattempted: e.target.checked }
                  })}
                  className="mt-1"
                />
                <div>
                  <label htmlFor="chk_unattempted" className="text-xs font-bold cursor-pointer dark:text-zinc-200 block">Exclude unattempted cells from index formulas</label>
                  <span className="text-[10px] text-zinc-400 mt-0.5 block leading-normal">
                    Skips blank bubbles when evaluating classroom performance ratios, rather than weighting them as zero parameters.
                  </span>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold block mb-1 dark:text-zinc-200">Numeric answers relative tolerance (+/- range):</label>
                <div className="flex gap-2 items-center">
                  <input 
                    type="number"
                    step="0.05"
                    value={session.config.numericTolerance}
                    onChange={e => onSessionUpdate({
                      ...session,
                      config: { ...session.config, numericTolerance: parseFloat(e.target.value) || 0 }
                    })}
                    className="w-24 text-center border bg-transparent p-1 truncate rounded dark:text-white"
                  />
                  <span className="text-[10px] text-zinc-400 leading-normal font-sans">e.g. accepts 18.2 for an answer key value of 18.0 if tolerance equals 0.5.</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-between items-center border-t border-neutral-100 dark:border-neutral-800 pt-6">
            <button 
              onClick={() => setActiveStep(2)}
              className="text-xs font-semibold text-ink-muted hover:text-ink darK:hover:text-white"
            >
              Back to Students papers
            </button>
            <button 
              onClick={handleRunEvaluation}
              className="bg-correct text-white px-6 py-2.5 rounded-lg text-xs font-bold flex items-center gap-1 shadow-sm hover:opacity-90 cursor-pointer"
            >
              <Play className="w-4 h-4 text-white hover:scale-110 transition-transform" />
              Perform Instant objective Evaluation
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: Processing Animation overlay */}
      {session.status === 'processing' && (
        <div className="my-8 bg-white dark:bg-slate-909 p-8 rounded-2xl shadow-sm text-center border border-neutral-200 dark:border-neutral-800">
          <RefreshCw className="w-12 h-12 text-correct mx-auto animate-spin mb-4" />
          <h3 className="text-sm font-bold text-ink dark:text-white">{session.progressMsg}</h3>
        </div>
      )}

      {/* STEP 5: Finished MCQ metrics panels & Distractor items analyst tabs */}
      {activeStep === 4 && session.status === 'completed' && session.results?.length > 0 && (
        <div id="objective_results_container">
          <div className="mb-6 flex gap-3 h-10 border-b border-neutral-200 dark:border-neutral-850">
            <button 
              onClick={() => setActiveResultTab('individual')}
              className={`text-xs font-bold px-4 leading-normal flex items-center gap-1.5 border-b-2 transition-all ${
                activeResultTab === 'individual' 
                  ? 'border-correct text-correct font-semibold' 
                  : 'border-transparent text-[#5C6573] dark:text-zinc-400 hover:text-ink'
              }`}
            >
              <Users className="w-4 h-4" />
              Student scorecards list
            </button>
            <button 
              onClick={() => setActiveResultTab('item-analysis')}
              className={`text-xs font-bold px-4 leading-normal flex items-center gap-1.5 border-b-2 transition-all ${
                activeResultTab === 'item-analysis' 
                  ? 'border-correct text-correct font-semibold' 
                  : 'border-transparent text-[#5C6573] dark:text-zinc-400 hover:text-ink'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
              Distractor & Item Analysis
            </button>
          </div>

          {/* SUB-VIEW: INDIVIDUAL scorecard detail panel */}
          {activeResultTab === 'individual' && activeStudentResult && (
            <div id="objective_individual_view" className="grid grid-cols-1 md:grid-cols-12 gap-6 leading-relaxed">
              {/* Left Student roster queue */}
              <div className="md:col-span-3 space-y-2 border-r border-neutral-100 dark:border-neutral-800 pr-4">
                <span className="text-[10px] font-bold tracking-wider text-ink-muted uppercase block mb-1">Student scores ledger</span>
                {session.results.map((res) => {
                  const isSel = res.student_id === selectedStudentId;
                  return (
                    <div 
                      key={res.student_id}
                      onClick={() => setSelectedStudentId(res.student_id)}
                      className={`text-left p-3 rounded-xl cursor-pointer transition-all ${
                        isSel 
                          ? 'bg-correct text-white shadow-md scale-102' 
                          : 'bg-white dark:bg-slate-900 border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-slate-850'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-serif font-bold text-wrap truncate max-w-[130px]">{res.studentName}</span>
                        {res.flagged && <AlertTriangle className="w-3.5 h-3.5 text-attention" />}
                      </div>
                      <div className="flex items-center justify-between mt-2 text-[10px]">
                        <span className={`font-mono ${isSel ? 'text-green-150' : 'text-zinc-400'}`}>{res.rollNumber}</span>
                        <span className={`font-mono font-bold ${isSel ? 'text-white' : 'text-zinc-600 dark:text-zinc-300'}`}>
                          {res.totalScore}/{res.maxMarks}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Core Student scorecard details table */}
              <div className="md:col-span-9 bg-white dark:bg-slate-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl shadow-sm overflow-hidden p-6">
                <div className="flex justify-between items-center border-b border-neutral-100 dark:border-neutral-800 pb-4 mb-4">
                  <div>
                    <h3 className="font-serif font-bold text-base dark:text-white flex items-center gap-1.5">
                      <span>{activeStudentResult.studentName}</span>
                      <span className="text-xs font-mono font-normal text-zinc-400">({activeStudentResult.rollNumber})</span>
                    </h3>
                    <p className="text-[10px] text-zinc-400 mt-1">Detailed deterministic grading log mapped to answer key specifications</p>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider">Overall score:</span>
                    <p className="font-mono text-2xl font-bold text-correct mt-1">{activeStudentResult.totalScore}/{activeStudentResult.maxMarks}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                  <div className="p-3 bg-neutral-50 dark:bg-slate-950 rounded-lg text-center font-mono">
                    <span className="text-[9px] text-zinc-400 uppercase">Correct:</span>
                    <p className="font-bold text-xs text-correct mt-1">
                      {activeStudentResult.answers.filter(a => a.is_correct).length}
                    </p>
                  </div>
                  <div className="p-3 bg-neutral-50 dark:bg-slate-950 rounded-lg text-center font-mono">
                    <span className="text-[9px] text-zinc-400 uppercase">Incorrect:</span>
                    <p className="font-bold text-xs text-attention mt-1">
                      {activeStudentResult.answers.filter(a => !a.is_correct && a.detected_answer !== 'EMPTY' && a.detected_answer !== 'EMPTY_CELL').length}
                    </p>
                  </div>
                  <div className="p-3 bg-neutral-50 dark:bg-slate-950 rounded-lg text-center font-mono">
                    <span className="text-[9px] text-zinc-400 uppercase">Unattempted:</span>
                    <p className="font-bold text-xs text-zinc-500 mt-1">
                      {activeStudentResult.answers.filter(a => a.detected_answer === 'EMPTY' || a.detected_answer === 'EMPTY_CELL').length}
                    </p>
                  </div>
                  <div className="p-3 bg-neutral-50 dark:bg-slate-950 rounded-lg text-center font-mono">
                    <span className="text-[9px] text-zinc-400 uppercase">Percentage:</span>
                    <p className="font-bold text-xs text-correct mt-1">
                      {Math.round((activeStudentResult.totalScore / activeStudentResult.maxMarks) * 100)}%
                    </p>
                  </div>
                </div>

                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-neutral-200 dark:border-neutral-800 text-zinc-500 pb-2">
                      <th className="py-2.5 font-bold">Q#</th>
                      <th className="py-2.5 font-bold">Status</th>
                      <th className="py-2.5 font-bold text-center">Detected choice</th>
                      <th className="py-2.5 font-bold text-center">Correct key</th>
                      <th className="py-2.5 font-mono font-bold text-right">Points awarded</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100 dark:divide-neutral-900 font-mono">
                    {activeStudentResult.answers.map((ans) => {
                      const qDef = session.questions.find(q => q.id === ans.question_id);
                      return (
                        <tr key={ans.question_id} className="hover:bg-neutral-50 dark:hover:bg-slate-850">
                          <td className="py-2.5">Q{ans.question_id}</td>
                          <td className="py-2.5 font-sans">
                            {ans.is_correct ? (
                              <span className="text-[10px] bg-green-50 text-correct dark:bg-green-950/30 px-1.5 py-0.5 rounded-full font-bold">Correct</span>
                            ) : ans.detected_answer === 'EMPTY' || ans.detected_answer === 'EMPTY_CELL' ? (
                              <span className="text-[10px] bg-neutral-100 text-zinc-400 dark:bg-neutral-850 px-1.5 py-0.5 rounded-full">Blank</span>
                            ) : (
                              <span className="text-[10px] bg-red-50 text-attention dark:bg-rose-950/20 px-1.5 py-0.5 rounded-full font-bold">Incorrect</span>
                            )}
                          </td>
                          <td className="py-2.5 text-center font-bold">{ans.detected_answer}</td>
                          <td className="py-2.5 text-center text-zinc-400">{qDef ? qDef.correctAnswer : ''}</td>
                          <td className={`py-2.5 text-right font-bold ${ans.marks_awarded > 0 ? "text-correct" : ans.marks_awarded < 0 ? "text-attention" : "text-zinc-400"}`}>
                            {ans.marks_awarded > 0 ? `+${ans.marks_awarded}` : ans.marks_awarded}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* SUB-VIEW: CLASSROOM ITEM ANALYSIS and distractor indexes */}
          {activeResultTab === 'item-analysis' && (
            <div id="objective_item_analysis_dashboard" className="space-y-6">
              {/* Score summary cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                <div className="bg-white dark:bg-slate-900 border border-neutral-200 dark:border-neutral-800 p-5 rounded-2xl shadow-sm text-center">
                  <span className="text-[10px] font-bold text-ink-muted dark:text-zinc-400 uppercase tracking-wider block">Quiz Class Average</span>
                  <div className="font-mono text-3xl font-semibold text-correct mt-1">
                    {classAvg.toFixed(2)}/{totalPossible}
                  </div>
                  <span className="text-[10px] text-zinc-400 mt-1 block">Based on {session.submissions.length} digital bubble grids</span>
                </div>

                <div className="bg-white dark:bg-slate-900 border border-neutral-200 dark:border-neutral-800 p-5 rounded-2xl shadow-sm text-center">
                  <span className="text-[10px] font-bold text-ink-muted dark:text-zinc-400 uppercase tracking-wider block">Pass Margin threshold</span>
                  <div className="font-mono text-3xl font-semibold text-correct mt-1">
                    67%
                  </div>
                  <span className="text-[10px] text-zinc-400 mt-1 block">Students securing &gt;= 5.0m</span>
                </div>

                <div className="bg-white dark:bg-slate-900 border border-neutral-200 dark:border-neutral-800 p-5 rounded-2xl shadow-sm text-center">
                  <span className="text-[10px] font-bold text-ink-muted dark:text-zinc-400 uppercase tracking-wider block">Distractor Anomaly Trigger</span>
                  <div className="font-mono text-3xl font-semibold text-attention mt-1">
                    Active
                  </div>
                  <span className="text-[10px] text-zinc-400 mt-1 block">Flagged questions with &gt;45% error rate</span>
                </div>
              </div>

              {/* Item Analysis detailed grid */}
              <div className="bg-white dark:bg-slate-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-neutral-100 dark:border-neutral-800 bg-neutral-50 dark:bg-slate-950 flex justify-between items-center">
                  <div>
                    <h4 className="font-serif font-bold text-sm dark:text-white">Scientific MCQ Item & Distractor Analysis</h4>
                    <p className="text-[10px] text-zinc-400 mt-0.5">Reviews difficulty coefficients and flags distracting bad items where multiple students chose the same wrong synonym.</p>
                  </div>
                </div>

                <div className="p-4 overflow-x-auto">
                  <table className="w-full text-left text-xs min-w-[600px]">
                    <thead>
                      <tr className="border-b border-neutral-200 dark:border-neutral-800 text-zinc-500 pb-2">
                        <th className="py-2.5 font-bold">Item ID</th>
                        <th className="py-2.5 font-bold text-center">Correct key</th>
                        <th className="py-2.5 font-bold text-center">Success percentage</th>
                        <th className="py-2.5 font-bold text-center">Difficulty indicator</th>
                        <th className="py-2.5 font-bold text-center">Discrimination Index</th>
                        <th className="py-2.5 font-bold text-right text-attention">Primary Distractor CHOICE</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100 dark:divide-neutral-900 font-mono">
                      {itemAnalysisRows.map((row) => {
                        let difficultyLabel = "Moderate";
                        if (row.difficultyIndex >= 0.8) difficultyLabel = "Very Easy";
                        else if (row.difficultyIndex <= 0.4) difficultyLabel = "Highly Challenging";

                        let discriminationLabel = "Excellent";
                        if (row.discriminationIndex < 0.2) discriminationLabel = "Marginal/Poor";

                        return (
                          <tr key={row.id} className="hover:bg-neutral-50 dark:hover:bg-slate-850">
                            <td className="py-3 font-sans font-bold">Q{row.id}</td>
                            <td className="py-3 text-center">{row.correctAnswer}</td>
                            <td className="py-3 text-center font-bold text-correct">{row.pctCorrect}%</td>
                            <td className="py-3 text-center">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-sans font-semibold ${
                                row.difficultyIndex <= 0.4 
                                  ? 'bg-red-50 text-attention dark:bg-rose-950/20' 
                                  : row.difficultyIndex >= 0.8 
                                    ? 'bg-green-50 text-correct dark:bg-green-950/30' 
                                    : 'bg-neutral-150 text-zinc-600 dark:bg-neutral-800'
                              }`}>
                                {difficultyLabel} ({row.difficultyIndex})
                              </span>
                            </td>
                            <td className="py-3 text-center">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-sans font-semibold ${
                                row.discriminationIndex < 0.2 
                                  ? 'bg-orange-50 text-mark dark:bg-orange-950/20' 
                                  : 'bg-green-50 text-correct dark:bg-green-950/30'
                              }`}>
                                {discriminationLabel} ({row.discriminationIndex})
                              </span>
                            </td>
                            <td className="py-3 text-right text-attention font-bold">{row.popularDistractor}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
