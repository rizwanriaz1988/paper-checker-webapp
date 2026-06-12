import React, { useState, useEffect } from 'react';
import { 
  BookOpen, Clock, Settings, Sparkles, Sun, Moon, GraduationCap, 
  ChevronRight, ArrowRight, ShieldAlert, FileSpreadsheet, Lock, Heart 
} from 'lucide-react';
import { SubjectiveSession, ObjectiveSession, SessionHistoryItem } from './types';
import { DEMO_SUBJECTIVE_SESSION, DEMO_OBJECTIVE_SESSION } from './data';
import SubjectiveChecker from './components/SubjectiveChecker';
import ObjectiveChecker from './components/ObjectiveChecker';
import HistoryPanel from './components/HistoryPanel';
import InsightsChat from './components/InsightsChat';

export default function App() {
  // Theme state
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  
  // Navigation
  const [activeTab, setActiveTab] = useState<'landing' | 'subjective' | 'objective' | 'history' | 'settings'>('landing');

  // Master local storage-backed configurations
  const [schoolName, setSchoolName] = useState('Saint Thomas Academy');
  const [schoolLogoUrl, setSchoolLogoUrl] = useState('');
  const [apiKey, setApiKey] = useState('');

  // Active sessions
  const [subjectiveSession, setSubjectiveSession] = useState<SubjectiveSession>({
    id: `subj-${Date.now()}`,
    className: "Grade 11 Biology - Genetics & Ecosystems",
    date: new Date().toISOString().split('T')[0],
    step: 0,
    questions: [],
    rubricText: '',
    modelAnswerText: '',
    submissions: [],
    config: {
      subject: "Sciences & Math",
      strictness: "balanced",
      partialCredit: true,
      anonymousGrading: false,
      language: "English",
      calibrationMode: false
    },
    results: [],
    status: 'idle',
    progressMsg: '',
    progressPercent: 0
  });

  const [objectiveSession, setObjectiveSession] = useState<ObjectiveSession>({
    id: `obj-${Date.now()}`,
    className: "Grade 12 Organic Chemistry - Midterm Quiz",
    date: new Date().toISOString().split('T')[0],
    step: 1,
    questions: [],
    submissions: [],
    config: {
      negativeMarking: true,
      partialCredit: true,
      excludeUnattempted: false,
      numericTolerance: 0.5
    },
    results: [],
    status: 'idle',
    progressMsg: '',
    progressPercent: 0
  });

  // Load from local storage
  useEffect(() => {
    // Check dark theme
    const savedTheme = localStorage.getItem('inkmark_theme') as 'light' | 'dark';
    if (savedTheme) {
      setTheme(savedTheme);
      document.documentElement.className = savedTheme;
    } else {
      document.documentElement.className = 'light';
    }

    // Config parameters
    const savedKey = localStorage.getItem('inkmark_api_key') || '';
    setApiKey(savedKey);

    const savedSchool = localStorage.getItem('inkmark_school') || 'Saint Thomas Academy';
    setSchoolName(savedSchool);

    const savedLogo = localStorage.getItem('inkmark_logo') || '';
    setSchoolLogoUrl(savedLogo);

    // Active session loads if uncompleted
    const activeSubjStr = localStorage.getItem('active_subjective_session');
    if (activeSubjStr) {
      try { setSubjectiveSession(JSON.parse(activeSubjStr)); } catch(e){}
    }

    const activeObjStr = localStorage.getItem('active_objective_session');
    if (activeObjStr) {
      try { setObjectiveSession(JSON.parse(activeObjStr)); } catch(e){}
    }
  }, []);

  // Save session states
  const updateSubjectiveSession = (sess: SubjectiveSession) => {
    setSubjectiveSession(sess);
    localStorage.setItem('active_subjective_session', JSON.stringify(sess));
  };

  const updateObjectiveSession = (sess: ObjectiveSession) => {
    setObjectiveSession(sess);
    localStorage.setItem('active_objective_session', JSON.stringify(sess));
  };

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    localStorage.setItem('inkmark_theme', nextTheme);
    document.documentElement.className = nextTheme;
  };

  // Add a newly processed session to Local History collection
  const triggerSaveToHistory = (session: SubjectiveSession | ObjectiveSession) => {
    const isSubj = 'questions' in session && 'rubricText' in session;
    const key = 'inkmark_sessions';
    const saved = localStorage.getItem(key);
    let list: any[] = [];
    if (saved) {
      try { list = JSON.parse(saved); } catch(ex){}
    }
    // Remove duplication by ID
    list = list.filter(item => item.id !== session.id);
    list.unshift(session);
    localStorage.setItem(key, JSON.stringify(list));
  };

  // sandbox mock loaders
  const handleLoadDemoDataset = (type: 'subjective' | 'objective') => {
    if (type === 'subjective') {
      updateSubjectiveSession(DEMO_SUBJECTIVE_SESSION);
      setActiveTab('subjective');
    } else {
      updateObjectiveSession(DEMO_OBJECTIVE_SESSION);
      setActiveTab('objective');
    }
  };

  const handleSelectHistSaved = (id: string) => {
    const saved = localStorage.getItem('inkmark_sessions');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const match = parsed.find((s: any) => s.id === id);
        if (match) {
          if (match.questions) {
            updateSubjectiveSession(match);
            setActiveTab('subjective');
          } else {
            updateObjectiveSession(match);
            setActiveTab('objective');
          }
        }
      } catch (ex){}
    }
  };

  const handleSaveSettings = () => {
    localStorage.setItem('inkmark_api_key', apiKey);
    localStorage.setItem('inkmark_school', schoolName);
    localStorage.setItem('inkmark_logo', schoolLogoUrl);
    alert("Settings successfully saved. API routes synced.");
  };

  const activeResultsForChat = activeTab === 'subjective' 
    ? subjectiveSession.results 
    : objectiveSession.results;

  return (
    <div className={`min-h-screen flex flex-col ${theme === 'dark' ? 'dark' : ''}`}>
      {/* Top persistent shell navigation banner */}
      <header className="sticky top-0 z-30 bg-white/80 dark:bg-slate-950/80 backdrop-blur border-b border-neutral-200 dark:border-neutral-850 px-6 h-16 flex items-center justify-between">
        <div 
          onClick={() => setActiveTab('landing')}
          className="flex items-center gap-3 cursor-pointer select-none"
        >
          {schoolLogoUrl ? (
            <img src={schoolLogoUrl} alt="Logo" className="h-8 max-w-[40px] rounded object-contain" referrerPolicy="no-referrer" />
          ) : (
            <div className="w-8 h-8 bg-ink rounded-lg flex items-center justify-center text-mark font-mono text-base font-bold dark:bg-slate-900 border border-neutral-200 dark:border-neutral-800">
              I
            </div>
          )}
          <div>
            <h1 className="font-serif font-bold text-sm tracking-tight text-ink dark:text-white flex items-center gap-1.5 leading-none">
              InkMark AI
              <span className="font-sans text-[10px] font-semibold text-mark leading-none bg-amber-50 dark:bg-amber-950/30 px-1.5 py-0.5 rounded">Pro</span>
            </h1>
            <p className="text-[9px] text-zinc-400 mt-1 leading-none font-sans font-medium">{schoolName || 'Institutes paper corrections desk'}</p>
          </div>
        </div>

        {/* Tab triggers */}
        <nav className="hidden sm:flex items-center gap-1">
          <button 
            onClick={() => setActiveTab('landing')}
            className={`text-xs font-semibold px-3 py-1.5 rounded-lg select-none transition-colors ${
              activeTab === 'landing' 
                ? 'bg-neutral-100 dark:bg-neutral-800 text-ink dark:text-white' 
                : 'text-zinc-500 hover:bg-neutral-50 dark:hover:bg-slate-900 hover:text-ink'
            }`}
          >
            Landing Overview
          </button>
          
          <button 
            onClick={() => setActiveTab('subjective')}
            className={`text-xs font-semibold px-3 py-1.5 rounded-lg select-none transition-colors ${
              activeTab === 'subjective' 
                ? 'bg-[#EEF0EC] dark:bg-slate-900 text-ink dark:text-white' 
                : 'text-zinc-500 hover:bg-neutral-50 dark:hover:bg-slate-900 hover:text-ink'
            }`}
          >
            Subjective Paper Checker
          </button>
          
          <button 
            onClick={() => setActiveTab('objective')}
            className={`text-xs font-semibold px-3 py-1.5 rounded-lg select-none transition-colors ${
              activeTab === 'objective' 
                ? 'bg-[#EEF0EC] dark:bg-slate-950 text-ink dark:text-white' 
                : 'text-zinc-500 hover:bg-neutral-50 dark:hover:bg-slate-900 hover:text-ink'
            }`}
          >
            Objective MCQ Checker
          </button>

          <span className="w-px h-4 bg-neutral-200 dark:bg-neutral-800 mx-2" />

          <button 
            onClick={() => setActiveTab('history')}
            className={`text-xs font-semibold px-3 py-1.5 rounded-lg select-none transition-colors ${
              activeTab === 'history' 
                ? 'bg-neutral-100 dark:bg-neutral-800 text-ink dark:text-white' 
                : 'text-zinc-500 hover:bg-neutral-50 dark:hover:bg-slate-900 hover:text-ink'
            }`}
          >
            Repository Store
          </button>

          <button 
            onClick={() => setActiveTab('settings')}
            className={`text-xs font-semibold px-3 py-1.5 rounded-lg select-none transition-colors ${
              activeTab === 'settings' 
                ? 'bg-neutral-100 dark:bg-neutral-800 text-ink dark:text-white' 
                : 'text-zinc-500 hover:bg-neutral-50 dark:hover:bg-slate-900 hover:text-ink'
            }`}
          >
            Settings
          </button>
        </nav>

        {/* Right side controls */}
        <div className="flex items-center gap-3">
          <button 
            onClick={toggleTheme}
            className="p-2 border border-neutral-200 dark:border-neutral-800 dark:text-zinc-300 rounded-lg hover:bg-neutral-50 dark:hover:bg-slate-900 cursor-pointer"
            title="Toggle Light/Dark Theme"
          >
            {theme === 'light' ? <Moon className="w-4 h-4 text-zinc-650" /> : <Sun className="w-4 h-4 text-zinc-300" />}
          </button>
          
          <button 
            onClick={() => handleLoadDemoDataset('subjective')}
            className="text-xs bg-ink dark:bg-slate-800 text-white px-3.5 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 select-none animate-pulse hover:bg-opacity-95"
          >
            <Sparkles className="w-3.5 h-3.5 text-mark" />
            Sandbox Mode
          </button>
        </div>
      </header>

      {/* Main Container Content */}
      <main className="flex-1 pb-16">
        {/* LANDING PAGE - Explaining both checker layouts */}
        {activeTab === 'landing' && (
          <div id="landing_hero_section" className="p-6 max-w-5xl mx-auto flex flex-col justify-center min-h-[calc(100vh-140px)]">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="text-[10px] bg-amber-50 text-mark dark:bg-amber-950/20 px-3 py-1 rounded-full font-bold uppercase tracking-wider select-none">
                AI grading suite for schools
              </span>
              <h2 className="text-4xl md:text-5xl font-serif font-black text-ink dark:text-white mt-4 tracking-tight leading-tight">
                Grade an entire class's papers in minutes.
              </h2>
              <p className="text-sm text-ink-muted dark:text-zinc-400 mt-3 leading-relaxed">
                Upload three parameters: **question prompt sheets**, **rubric schemes / model keys**, and **student booklets batch folders**. InkMark AI instantly processes subjective evaluations and deterministic MCQ bubble OMR checklists.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
              {/* ENTRY CARD: Subjective Checker */}
              <div 
                onClick={() => setActiveTab('subjective')}
                id="landing_subjective_entrance_card"
                className="bg-white dark:bg-slate-900 border border-neutral-250 dark:border-neutral-800 p-6 rounded-2xl shadow-sm cursor-pointer hover:shadow-xl hover:border-mark transition-all hover-card flex flex-col justify-between"
              >
                <div>
                  <div className="w-12 h-12 bg-orange-50 dark:bg-orange-950 text-mark flex items-center justify-center rounded-xl mb-6">
                    <BookOpen className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-serif font-bold text-ink dark:text-white">Subjective Paper Checker</h3>
                  <p className="text-xs text-ink-muted dark:text-zinc-400 mt-2.5 leading-relaxed">
                    Check long essays, written biology questions, history papers, and language derivations. Awards partial marks fairly by mapping exact student quotes onto C1, C2 criteria codes with a full teacher score override audit pipeline.
                  </p>
                </div>
                <div className="flex items-center gap-1.5 text-mark font-semibold text-xs mt-6 select-none">
                  Check a class's essays <ArrowRight className="w-4 h-4 hover:translate-x-1 transition-transform" />
                </div>
              </div>

              {/* ENTRY CARD: Objective Checker */}
              <div 
                onClick={() => setActiveTab('objective')}
                id="landing_objective_entrance_card"
                className="bg-white dark:bg-slate-900 border border-neutral-250 dark:border-neutral-800 p-6 rounded-2xl shadow-sm cursor-pointer hover:shadow-xl hover:border-correct transition-all hover-card flex flex-col justify-between"
              >
                <div>
                  <div className="w-12 h-12 bg-green-50 dark:bg-green-950 text-correct flex items-center justify-center rounded-xl mb-6">
                    <ShieldAlert className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-serif font-bold text-ink dark:text-white">Objective Paper Checker</h3>
                  <p className="text-xs text-ink-muted dark:text-zinc-400 mt-2.5 leading-relaxed">
                    Instantly evaluate chemistry MCQs, numeric answers, matchings, Fill in the blanks and bubble sheets. Runs non-ambiguous vision checks on photographed bubble grids, offering item analysts wrong-answer distractor breakdowns.
                  </p>
                </div>
                <div className="flex items-center gap-1.5 text-correct font-semibold text-xs mt-6 select-none">
                  Check a class's MCQ sheets <ArrowRight className="w-4 h-4 hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>

            {/* Quick calibration mode helper footer */}
            <div className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 text-center text-xs text-zinc-400 max-w-md mx-auto">
              💡 **Want to see a fully loaded report first?** Click **"Sandbox Mode"** in the top right to instantly load sample cohorts without any manual uploads or keys!
            </div>
          </div>
        )}

        {/* ACTIVE MODULE CONTAINER TABS */}
        {activeTab === 'subjective' && (
          <SubjectiveChecker
            session={subjectiveSession}
            onSessionUpdate={updateSubjectiveSession}
            onSaveToHistory={triggerSaveToHistory}
            apiKeySet={!!apiKey}
          />
        )}

        {activeTab === 'objective' && (
          <ObjectiveChecker
            session={objectiveSession}
            onSessionUpdate={updateObjectiveSession}
            onSaveToHistory={triggerSaveToHistory}
            apiKeySet={!!apiKey}
          />
        )}

        {activeTab === 'history' && (
          <HistoryPanel 
            onLoadDemo={handleLoadDemoDataset}
            onSelectSaved={handleSelectHistSaved}
          />
        )}

        {activeTab === 'settings' && (
          <div id="settings_panel_module" className="p-6 max-w-xl mx-auto bg-white dark:bg-slate-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl shadow-sm mt-8">
            <h3 className="text-lg font-serif font-semibold text-ink dark:text-white mb-2">School & API Key settings</h3>
            <p className="text-xs text-ink-muted dark:text-ink-muted-dark leading-relaxed mb-6">
              Customize parent report templates, branding school header logos, and paste your unique Gemini API Key to enable handwritten vision extraction and grading.
            </p>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold block mb-1.5 dark:text-zinc-200">School/Institution Name:</label>
                <input 
                  type="text"
                  value={schoolName}
                  onChange={e => setSchoolName(e.target.value)}
                  className="w-full text-xs border border-neutral-200 dark:border-neutral-800 rounded px-2.5 py-1.5 bg-transparent dark:text-white outline-none focus:border-mark"
                  placeholder="Saint Thomas High School"
                />
              </div>

              <div>
                <label className="text-xs font-bold block mb-1.5 dark:text-zinc-200">Branded Logo Image URL:</label>
                <input 
                  type="text"
                  value={schoolLogoUrl}
                  onChange={e => setSchoolLogoUrl(e.target.value)}
                  className="w-full text-xs border border-neutral-200 dark:border-neutral-800 rounded px-2.5 py-1.5 bg-transparent dark:text-white outline-none focus:border-mark"
                  placeholder="https://my-school.academy/logo.png"
                />
              </div>

              <div>
                <label className="text-xs font-bold block mb-1.5 dark:text-zinc-200">Gemini Secret API Key:</label>
                <div className="border border-neutral-250 dark:border-neutral-800 bg-neutral-50 dark:bg-slate-950 p-2.5 rounded flex items-center justify-between">
                  <span className="text-[10px] text-zinc-400 flex items-center gap-1">
                    <Lock className="w-3 h-3 text-mark" />
                    Keys are processed server-side. Never exposed online.
                  </span>
                </div>
                <input 
                  type="password"
                  value={apiKey}
                  onChange={e => setApiKey(e.target.value)}
                  className="w-full mt-2 text-xs border border-neutral-200 dark:border-neutral-800 rounded px-2.5 py-1.5 bg-transparent dark:text-white outline-none focus:border-mark"
                  placeholder="Paste your key: e.g. AIzaSy..."
                />
              </div>
            </div>

            <div className="mt-6 border-t border-neutral-100 dark:border-neutral-850 pt-4 flex justify-end">
              <button 
                onClick={handleSaveSettings}
                className="bg-correct text-white px-5 py-2 rounded-lg text-xs font-bold shadow-sm select-none"
              >
                Save configurations
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Floating Insights layer chat grounded in session outcomes */}
      {(activeTab === 'subjective' && subjectiveSession.results?.length > 0) || 
       (activeTab === 'objective' && objectiveSession.results?.length > 0) ? (
        <InsightsChat
          sessionType={activeTab as 'subjective' | 'objective'}
          subjectiveResults={subjectiveSession.results}
          objectiveResults={objectiveSession.results}
          className={activeTab === 'subjective' ? subjectiveSession.className : objectiveSession.className}
        />
      ) : null}

      <footer className="mt-auto border-t border-neutral-200 dark:border-neutral-850 bg-neutral-50 dark:bg-slate-950 text-center py-4 text-[10px] text-zinc-400 flex justify-center items-center gap-1.5 select-none">
        <span>Designed with</span>
        <Heart className="w-3 h-3 text-red-500 fill-red-500 animate-pulse" />
        <span>for Educators of {schoolName}. All Rights Reserved.</span>
      </footer>
    </div>
  );
}
