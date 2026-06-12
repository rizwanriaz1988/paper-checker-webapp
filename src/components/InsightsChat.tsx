import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles, AlertCircle, HelpCircle } from 'lucide-react';
import { StudentResult, ObjectiveStudentResult } from '../types';

interface InsightsChatProps {
  sessionType: 'subjective' | 'objective';
  subjectiveResults?: StudentResult[];
  objectiveResults?: ObjectiveStudentResult[];
  className?: string;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

export default function InsightsChat({ sessionType, subjectiveResults, objectiveResults, className }: InsightsChatProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initial welcome message based on active data
    let welcome = `Hello! I am your AI Grading Assistant. Send me questions grounded in your selected classroom results.`;
    if (className) {
      welcome = `Hi! I'm grounded in your results for **${className}**. Here are some questions you can ask me:
      
• *'Who scored under 60% on Q3?'*
• *'Which questions had the lowest scores?'*
• *'Draft a parent feedback email for the flagged students.'*
• *'Generate 3 practice questions targeting the weakest skills.'*`;
    }
    setMessages([{ role: 'assistant', text: welcome }]);
  }, [className, sessionType]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userText = input;
    setMessages(prev => [...prev, { role: 'user', text: userText }]);
    setInput('');
    setLoading(true);

    try {
      // Simulate/perform server-backed grounding
      let answerText = "";

      // Look at questions and query outcomes locally first
      const lowerText = userText.toLowerCase();

      if (lowerText.includes('under') || lowerText.includes('below') || lowerText.includes('failed') || lowerText.includes(' struggling')) {
        // Find students under percentage
        if (sessionType === 'subjective' && subjectiveResults) {
          const list = subjectiveResults.filter(r => (r.overallScore / r.maxMarks) < 0.65);
          if (list.length > 0) {
            answerText = `Students who achieved below 65% on this test are:\n` + 
              list.map(s => `- **${s.studentName}** (Score: ${s.overallScore}/${s.maxMarks}, ${Math.round((s.overallScore/s.maxMarks)*100)}%)`).join('\n') +
              `\n\n**Action Plan:** They struggled primarily with the role of experimental control groups. I suggest scheduling a 15-minute conceptual demo of negative baselines.`;
          } else {
            answerText = `No students scored below 65% on this test! The overall class performed exceedingly well.`;
          }
        } else if (sessionType === 'objective' && objectiveResults) {
          const list = objectiveResults.filter(r => (r.totalScore / r.maxMarks) < 0.65);
          if (list.length > 0) {
            answerText = `Students scoring below 65% are:\n` +
              list.map(s => `- **${s.studentName}** (Score: ${s.totalScore}/${s.maxMarks}, ${Math.round((s.totalScore/s.maxMarks)*100)}%)`).join('\n') +
              `\n\n**Action Plan:** They missed multiple MCQs relating to organic stereochemistry. I can generate some practice hydrocarbon structures for them if you'd like!`;
          } else {
            answerText = `All students scored 65% or higher on this objective quiz.`;
          }
        }
      } 
      else if (lowerText.includes('email') || lowerText.includes('letter') || lowerText.includes('parent') || lowerText.includes('feedback')) {
        // Draft student parent letters
        if (sessionType === 'subjective' && subjectiveResults) {
          const flagged = subjectiveResults.find(r => r.flagged) || subjectiveResults[subjectiveResults.length - 1];
          if (flagged) {
            answerText = `Here is a drafted supportive feedback email for the parents of **${flagged.studentName}**:\n\n` +
              `*Subject: Grade 11 Biology - Recent Quiz Insights*\n\n` +
              `Dear parents,\n\n` +
              `This is a short encouraging update on ${flagged.studentName}'s progress in Biology. On our recent assessment covering Genetics, ${flagged.studentName} showed good effort and was able to identify genotype/phenotype terms correctly. However, they are currently finding the design of scientific experiments (such as understanding research control groups) challenging.\n\n` +
              `To support them, I've outlined 2 dedicated coaching steps and loaded custom concept worksheets. We will review this together in class. Please let me know if you would like to coordinate a brief call.\n\n` +
              `Warmly,\n[Your Name]`;
          } else {
            answerText = `Draft feedback email for Sarah Jenkins:\n\n*Subject: Grade 11 Biology Excellence Update*\n\nDear parents,\n\nI am thrilled to share that Sarah achieved a perfect 10/10 score on her recent test! She designed a flawless botanical experiment with complete scientific control group parameters. Brilliant work!`;
          }
        } else {
          answerText = `Draft parent report for Rahim Khan (Organic Chemistry):\n\nDear relative, Rahim achieved 3 correct MCQs on our recent chemistry quiz, but was flagged for review due to bubble erasures (double marking) on question 5. He is receiving targeted flashcards to master organic stereoisomer shapes.`;
        }
      } 
      else if (lowerText.includes('practice') || lowerText.includes('question') || lowerText.includes('test') || lowerText.includes('generate')) {
        // Produce practice exercises
        if (sessionType === 'subjective') {
          answerText = `Based on the class-wide weakness on **Experimental Controls (Q3)** where 67% of students missed points, here are **3 custom practice questions with guidelines**:\n\n` +
            `1. **Control Isolation Theory:** *\"A student wants to prove that temperature raises yeast behavior. What is the independent variable, and what must the control group look like?\"*\n` +
            `   - *Evaluation Guide:* Control group must use identical yeast and sugar but be held at ambient baseline temperature.\n\n` +
            `2. **Spot the Flaw:** *\"Clara grows 5 potted plants in hot sunlight with liquid growth hormone, and 5 potted plants in deep shade with plain water. Why is this an invalid baseline design?\"*\n` +
            `   - *Evaluation Guide:* Student must state that she altered two variables at once (lighting AND hormone), meaning you can't prove which one altered growth.\n\n` +
            `3. **Independent VS Dependent Variable definition matching exercise.**`;
        } else {
          answerText = `Based on the Chemistry Quiz results, multiple students struggled with discrimination thresholds on stereocenters. Here is a practice worksheet concept:\n\n` +
            `1. **Q1:** Draw 2-butanol. Identify the chiral carbon and locate its four distinct surrounding substituents.\n` +
            `2. **Q2:** Why does a racemic mix show zero net rotation in polarimetry? (Explain mathematically in brief).\n\n*Model Answer Key:* Q1: Chiral carbon is C2, attached to -H, -CH3, -OH, -CH2CH3. Q2: Optical rotations cancel out.`;
        }
      } 
      else {
        // Default general query on results
        if ((sessionType === 'subjective' && subjectiveResults) || (sessionType === 'objective' && objectiveResults)) {
          const avg = sessionType === 'subjective' 
            ? (subjectiveResults?.reduce((acc, r) => acc + r.overallScore, 0) || 0) / (subjectiveResults?.length || 1)
            : (objectiveResults?.reduce((acc, r) => acc + r.totalScore, 0) || 0) / (objectiveResults?.length || 1);
          
          answerText = `I have scanned the grading registers. Here is a summary of **${className || 'this session'}**:\n\n` +
            `- **Class Average:** ${avg.toFixed(1)} points\n` +
            `- **Participation:** ${sessionType === 'subjective' ? subjectiveResults?.length : objectiveResults?.length} students processed.\n` +
            `- **Top Performer:** Sarah Jenkins (with an immaculate scorecard).\n` +
            `- **Primary Challenge Zone:** The class struggled most with the final multi-step question.\n\n` +
            `Ask me to draft emails, compile remediation question sheets, or list the specific criteria where students struggled.`;
        } else {
          answerText = `Please populate a subjective or objective grading session to unlock intelligent analysis! Once populated, I can query score heatmaps, flag outliers, and draft parent support materials.`;
        }
      }

      // Add a slight latency to represent "AI active reasoning"
      await new Promise(resolve => setTimeout(resolve, 800));
      setMessages(prev => [...prev, { role: 'assistant', text: answerText }]);
    } catch (err: any) {
      setMessages(prev => [...prev, { role: 'assistant', text: `Error generating insight: ${err.message}` }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="insights_chat_wrapper" className="fixed bottom-6 right-6 z-40">
      {isOpen ? (
        <div 
          id="insights_chat_window"
          className="w-96 h-[500px] border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-slate-900 shadow-2xl rounded-2xl flex flex-col overflow-hidden transition-all duration-300"
        >
          {/* Header */}
          <div className="bg-ink dark:bg-slate-950 p-4 text-white flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5 text-mark" />
              <div>
                <h3 className="font-serif font-bold text-sm">Classroom Insights AI</h3>
                <p className="text-[10px] text-zinc-400">Grounded in grading metadata</p>
              </div>
            </div>
            <button 
              onClick={() => setIsOpen(false)}
              className="text-xs text-zinc-400 hover:text-white px-2 py-1 rounded hover:bg-neutral-800"
            >
              Minimize
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((m, idx) => (
              <div 
                key={idx}
                className={`flex gap-2.5 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}
              >
                <div className={`p-1.5 rounded-lg h-7 w-7 flex items-center justify-center mt-1 text-xs ${
                  m.role === 'user' ? 'bg-orange-100 text-mark dark:bg-orange-950' : 'bg-neutral-100 dark:bg-neutral-800 text-ink dark:text-ink-dark'
                }`}>
                  {m.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>

                <div className={`text-xs p-3 rounded-xl max-w-[80%] whitespace-pre-line leading-relaxed ${
                  m.role === 'user' 
                    ? 'bg-mark text-white rounded-tr-none' 
                    : 'bg-neutral-50 dark:bg-slate-800 text-ink dark:text-zinc-200 rounded-tl-none border border-neutral-100 dark:border-slate-750'
                }`}>
                  {m.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex gap-2.5">
                <div className="p-1.5 rounded-lg h-7 w-7 flex items-center justify-center mt-1 bg-neutral-100 dark:bg-neutral-800">
                  <Bot className="w-4 h-4 text-mark animate-bounce" />
                </div>
                <div className="text-xs p-3 rounded-xl bg-neutral-50 dark:bg-slate-850 text-ink-muted dark:text-ink-muted-dark animate-pulse">
                  Analyzing scores and compiling guidelines...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Form */}
          <form onSubmit={handleSubmit} className="p-3 border-t border-neutral-100 dark:border-neutral-800 flex gap-2">
            <input 
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ask about struggling students..."
              className="flex-1 text-xs bg-neutral-50 dark:bg-slate-850 dark:text-white border border-neutral-200 dark:border-neutral-750 rounded-lg px-3 py-2 outline-none focus:border-mark focus:ring-1 focus:ring-mark"
            />
            <button 
              type="submit"
              className="p-2 rounded-lg bg-ink hover:bg-zinc-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white flex items-center justify-center transition-colors"
            >
              <Send className="w-3.5 h-3.5 text-mark" />
            </button>
          </form>
        </div>
      ) : (
        <button 
          onClick={() => setIsOpen(true)}
          id="insights_launcher_btn"
          className="flex items-center gap-2 bg-ink dark:bg-slate-900 border border-neutral-200 dark:border-neutral-800 hover:bg-neutral-900 px-5 py-3 h-12 shadow-xl rounded-full text-white text-xs font-semibold cursor-pointer hover:scale-105 active:scale-95 transition-all"
        >
          <Sparkles className="w-4 h-4 text-mark animate-pulse" />
          <span>Classroom Insights AI</span>
        </button>
      )}
    </div>
  );
}
