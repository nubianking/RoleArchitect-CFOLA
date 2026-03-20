
import React, { useState, useEffect } from 'react';
import { TargetRole, TailoredResume, HistoryItem, ResumeData } from './types';
import { generateTailoredResume } from './services/geminiService';
import { TailoredView } from './components/TailoredView';
import { HistoryPanel } from './components/HistoryPanel';
import { Button } from './components/Button';
import { ProfileEditor } from './components/ProfileEditor';
import { ApplicationQAModal } from './components/ApplicationQAModal';
import { CoverLetterModal } from './components/CoverLetterModal';
import { GuideModal } from './components/GuideModal';
import { LoginPage } from './components/LoginPage';
import { ATSAnalysisModal } from './components/ATSAnalysisModal';
import { OptimizeCVModal } from './components/OptimizeCVModal';
import { AGILE_RESUME, PRODUCT_RESUME, SERVICENOW_RESUME } from './constants';
import { Home, BookOpen, Share2, Map as MapIcon, BrainCircuit, Activity, ChevronRight, Loader2 } from 'lucide-react';

const App: React.FC = () => {
  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return localStorage.getItem('role_architect_auth') === 'true';
  });

  const [activeTab, setActiveTab] = useState<'create' | 'history'>('create');
  const [targetRole, setTargetRole] = useState<TargetRole>(TargetRole.PRODUCT_MANAGER);
  const [jobDescription, setJobDescription] = useState('');
  const [jobLink, setJobLink] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<TailoredResume | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showProfileEditor, setShowProfileEditor] = useState(false);
  const [showQAModal, setShowQAModal] = useState(false);
  const [showCoverLetterModal, setShowCoverLetterModal] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [showATSModal, setShowATSModal] = useState(false);
  const [showOptimizeModal, setShowOptimizeModal] = useState(false);
  
  // Profile Selection State
  const [activeProfileKey, setActiveProfileKey] = useState<'agile' | 'product' | 'servicenow'>(() => {
    const saved = localStorage.getItem('role_architect_active_profile_key');
    return (saved as 'agile' | 'product' | 'servicenow') || 'product';
  });

  // Base Profile State (Load from local storage or default based on key)
  const [baseProfile, setBaseProfile] = useState<ResumeData>(() => {
    try {
      const saved = localStorage.getItem(`role_architect_profile_${activeProfileKey}`);
      if (saved) return JSON.parse(saved);
      if (activeProfileKey === 'agile') return AGILE_RESUME;
      if (activeProfileKey === 'servicenow') return SERVICENOW_RESUME;
      return PRODUCT_RESUME;
    } catch {
      return PRODUCT_RESUME;
    }
  });

  // Update base profile when active key changes
  useEffect(() => {
    try {
      const saved = localStorage.getItem(`role_architect_profile_${activeProfileKey}`);
      if (saved) {
        setBaseProfile(JSON.parse(saved));
      } else {
        if (activeProfileKey === 'agile') setBaseProfile(AGILE_RESUME);
        else if (activeProfileKey === 'servicenow') setBaseProfile(SERVICENOW_RESUME);
        else setBaseProfile(PRODUCT_RESUME);
      }
      localStorage.setItem('role_architect_active_profile_key', activeProfileKey);
    } catch (e) {
      console.error("Error switching profiles", e);
    }
  }, [activeProfileKey]);

  // History State
  const [history, setHistory] = useState<HistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem('role_architect_history');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  // Save history whenever it changes
  useEffect(() => {
    localStorage.setItem('role_architect_history', JSON.stringify(history));
  }, [history]);

  // Save profile whenever it changes
  useEffect(() => {
    localStorage.setItem(`role_architect_profile_${activeProfileKey}`, JSON.stringify(baseProfile));
  }, [baseProfile, activeProfileKey]);

  const handleLogin = () => {
    setIsAuthenticated(true);
    localStorage.setItem('role_architect_auth', 'true');
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('role_architect_auth');
    setResult(null);
    setJobDescription('');
  };

  const handleGenerate = async () => {
    if (!jobDescription.trim() && !jobLink.trim()) {
      setError("Please enter a job description or a job link.");
      return;
    }
    
    setIsGenerating(true);
    setError(null);
    
    try {
      const tailoredData = await generateTailoredResume(jobDescription, targetRole, baseProfile, jobLink);
      setResult(tailoredData);
      
      const newItem: HistoryItem = {
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        targetRole,
        jobDescription,
        jobLink,
        tailoredResume: tailoredData
      };
      
      setHistory(prev => [newItem, ...prev]);
      
    } catch (err) {
      setError("Failed to generate resume. Please check your API Key and try again.");
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleBack = () => {
    setResult(null);
  };

  const loadHistoryItem = (item: HistoryItem) => {
    setTargetRole(item.targetRole);
    setJobDescription(item.jobDescription);
    setJobLink(item.jobLink || '');
    setResult(item.tailoredResume);
  };

  const handleDeleteItem = (id: string) => {
    setHistory(prev => prev.filter(item => item.id !== id));
  };

  const handleClearHistory = () => {
    if (window.confirm("Are you sure you want to clear all history logs? This action cannot be undone.")) {
      setHistory([]);
    }
  };

  if (!isAuthenticated) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-black text-white selection:bg-white selection:text-black font-sans">
      
      {/* Left Panel: Controls & History */}
      <div className={`flex flex-col border-r border-neutral-800 transition-all duration-500 ease-in-out ${result ? 'w-1/3' : 'w-full max-w-4xl mx-auto border-r-0'} print:hidden`}>
        
        {/* Logo / Header */}
        <div className="p-8 pb-4 flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold tracking-tighter mb-2">RoleArchitect</h1>
            <p className="text-neutral-400 text-sm">
              Tailoring experience for Product & Agile Delivery Leadership.
            </p>
          </div>
          <div className="flex items-center gap-1">
            <button 
              onClick={() => setShowGuide(true)}
              className="text-neutral-500 hover:text-white transition-colors p-2"
              title="How it Works"
            >
               <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            </button>
            <button 
              onClick={handleLogout}
              className="text-neutral-500 hover:text-red-400 transition-colors p-2"
              title="Logout"
            >
               <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="px-8 flex gap-6 border-b border-neutral-800 mb-6">
          <button 
            onClick={() => setActiveTab('create')}
            className={`pb-4 text-sm font-medium transition-colors relative ${activeTab === 'create' ? 'text-white' : 'text-neutral-500 hover:text-neutral-300'}`}
          >
            New Application
            {activeTab === 'create' && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-white"></span>}
          </button>
          <button 
            onClick={() => setActiveTab('history')}
            className={`pb-4 text-sm font-medium transition-colors relative ${activeTab === 'history' ? 'text-white' : 'text-neutral-500 hover:text-neutral-300'}`}
          >
            History & Logs
            {activeTab === 'history' && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-white"></span>}
          </button>
        </div>

        {activeTab === 'create' && (
          <>
            <div className="flex-1 overflow-y-auto px-8 py-4 space-y-8 scrollbar-hide">
              
              <div className="grid grid-cols-3 gap-4">
                  <div className="bg-neutral-900 border border-neutral-800 rounded p-4 flex flex-col justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-bold text-white">Application Q&A</h3>
                      <p className="text-xs text-neutral-500 mt-1">Generate portal answers.</p>
                    </div>
                    <Button variant="secondary" className="w-full !py-1.5 !px-3 !text-xs" onClick={() => setShowQAModal(true)}>
                      Open Assistant
                    </Button>
                  </div>

                  <div className="bg-neutral-900 border border-neutral-800 rounded p-4 flex flex-col justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-bold text-white">Cover Letter</h3>
                      <p className="text-xs text-neutral-500 mt-1">Tailored exec letters.</p>
                    </div>
                    <Button variant="secondary" className="w-full !py-1.5 !px-3 !text-xs" onClick={() => setShowCoverLetterModal(true)}>
                      Open Writer
                    </Button>
                  </div>

                  <div className="bg-neutral-900 border border-neutral-800 rounded p-4 flex flex-col justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-bold text-white">ATS Analysis</h3>
                      <p className="text-xs text-neutral-500 mt-1">Keyword gap report.</p>
                    </div>
                    <Button variant="secondary" className="w-full !py-1.5 !px-3 !text-xs" onClick={() => setShowATSModal(true)}>
                      Run Analysis
                    </Button>
                  </div>
              </div>

              {/* Base Profile Selector */}
              <div className="space-y-3">
                <div className="flex justify-between items-end">
                    <label className="text-xs font-bold text-neutral-500 tracking-widest uppercase">Select Base CV Profile</label>
                    <button 
                        onClick={() => setShowProfileEditor(true)} 
                        className="text-xs text-blue-400 hover:text-blue-300 hover:underline"
                    >
                        Editor
                    </button>
                </div>
                <div className="grid grid-cols-3 gap-2">
                    <button 
                        onClick={() => setActiveProfileKey('product')}
                        className={`p-2 border rounded text-left transition-all duration-200 ${activeProfileKey === 'product' ? 'bg-white text-black border-white shadow-[0_0_15px_rgba(255,255,255,0.2)]' : 'bg-neutral-900 text-neutral-400 border-neutral-800 hover:border-neutral-600'}`}
                    >
                        <div className="text-[9px] uppercase font-bold tracking-tighter opacity-70">Context A</div>
                        <div className="font-bold text-[11px] truncate">Product Str.</div>
                    </button>
                    <button 
                        onClick={() => setActiveProfileKey('agile')}
                        className={`p-2 border rounded text-left transition-all duration-200 ${activeProfileKey === 'agile' ? 'bg-white text-black border-white shadow-[0_0_15px_rgba(255,255,255,0.2)]' : 'bg-neutral-900 text-neutral-400 border-neutral-800 hover:border-neutral-600'}`}
                    >
                        <div className="text-[9px] uppercase font-bold tracking-tighter opacity-70">Context B</div>
                        <div className="font-bold text-[11px] truncate">Agile/RTE</div>
                    </button>
                    <button 
                        onClick={() => setActiveProfileKey('servicenow')}
                        className={`p-2 border rounded text-left transition-all duration-200 ${activeProfileKey === 'servicenow' ? 'bg-white text-black border-white shadow-[0_0_15px_rgba(255,255,255,0.2)]' : 'bg-neutral-900 text-neutral-400 border-neutral-800 hover:border-neutral-600'}`}
                    >
                        <div className="text-[9px] uppercase font-bold tracking-tighter opacity-70">Context C</div>
                        <div className="font-bold text-[11px] truncate">ServiceNow</div>
                    </button>
                </div>
              </div>

              {/* Current Identity Summary */}
              <div className="p-4 bg-neutral-900 border border-neutral-800 rounded flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-neutral-800 flex items-center justify-center text-xs font-bold text-neutral-300">
                      {baseProfile.name.split(' ').map((n: string) => n[0]).join('').substring(0,2)}
                  </div>
                  <div>
                    <div className="font-medium text-sm text-white">{baseProfile.name}</div>
                    <div className="text-xs text-neutral-500">{baseProfile.experience.length} Roles Identified</div>
                  </div>
                </div>
                <span className="text-xs text-green-500 flex items-center gap-1 font-mono uppercase tracking-tighter">
                  ● Source: {activeProfileKey}
                </span>
              </div>

              <div className="space-y-3">
                <label className="text-xs font-bold text-neutral-500 tracking-widest uppercase">Target Role Strategy</label>
                <div className="relative">
                  <select
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value as TargetRole)}
                    className="w-full appearance-none bg-neutral-900 border border-neutral-800 text-neutral-200 p-4 pr-10 text-sm focus:outline-none focus:border-white focus:ring-0 transition-colors cursor-pointer hover:border-neutral-600 rounded"
                  >
                    {Object.values(TargetRole).map((role) => (
                      <option key={role} value={role} className="bg-neutral-900 text-white">
                        {role}
                      </option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none text-neutral-500">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-xs font-bold text-neutral-500 tracking-widest uppercase">Job Link (Optional)</label>
                <div className="relative group">
                  <input 
                    type="url"
                    className="w-full bg-neutral-900 border border-neutral-800 p-4 text-sm text-neutral-200 focus:outline-none focus:border-white focus:ring-0 transition-colors placeholder-neutral-600 rounded"
                    placeholder="https://linkedin.com/jobs/view/..."
                    value={jobLink}
                    onChange={(e) => setJobLink(e.target.value)}
                  />
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 text-[9px] text-neutral-600 uppercase tracking-widest font-bold pointer-events-none">
                    Web Reviewer Active
                  </div>
                </div>
              </div>

              <div className="space-y-3 flex-1">
                <label className="text-xs font-bold text-neutral-500 tracking-widest uppercase">Job Description context</label>
                <div className="relative group">
                  <textarea 
                    className="w-full h-48 bg-neutral-900 border border-neutral-800 p-4 text-sm text-neutral-200 focus:outline-none focus:border-white focus:ring-0 transition-colors resize-none placeholder-neutral-600 rounded"
                    placeholder="Paste the full job advertisement here..."
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                  />
                  <div className="absolute bottom-4 right-4 text-[10px] text-neutral-600 uppercase tracking-widest font-bold">
                    Semantic Analysis Engine
                  </div>
                </div>
              </div>

              {error && (
                <div className="p-4 bg-red-900/20 border border-red-900 text-red-200 text-sm rounded">
                  {error}
                </div>
              )}
            </div>

            <div className="p-8 pt-4 border-t border-neutral-800 bg-black">
              <Button 
                className="w-full !rounded" 
                onClick={handleGenerate} 
                disabled={isGenerating || (!jobDescription && !jobLink)}
              >
                {isGenerating ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-4 w-4 text-black" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Executing Recomposition...
                  </span>
                ) : "Engineer Tailored Profile"}
              </Button>
            </div>
          </>
        )}

        {activeTab === 'history' && (
          <HistoryPanel 
            history={history}
            onLoad={loadHistoryItem}
            onDelete={handleDeleteItem}
            onClear={handleClearHistory}
          />
        )}
      </div>

      {result && (
        <div className="flex-1 h-full relative animate-in slide-in-from-right-4 duration-500">
          <TailoredView 
            data={result} 
            role={targetRole}
            candidateName={baseProfile.name}
            contactInfo={baseProfile.contact}
            onBack={handleBack} 
            onOpenQA={() => setShowQAModal(true)}
            onOpenOptimize={() => setShowOptimizeModal(true)}
          />
        </div>
      )}
      
      {!result && (
        <div className="hidden lg:flex flex-1 items-center justify-center bg-neutral-950 opacity-50 bg-[radial-gradient(#262626_1px,transparent_1px)] [background-size:16px_16px]">
          <div className="text-center p-12">
            <div className="w-24 h-24 border border-neutral-800 rounded-full flex items-center justify-center mx-auto mb-6 text-neutral-700">
               <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
            </div>
            <h3 className="text-xl font-medium text-neutral-400 mb-2 uppercase tracking-tighter">Architecture Idle</h3>
            <p className="text-neutral-600 max-w-sm mx-auto text-sm">
              Select a base profile context and provide a job advertisement or link to begin the intelligent experience tailoring process.
            </p>
          </div>
        </div>
      )}
    
      {showProfileEditor && (
        <ProfileEditor 
            currentData={baseProfile} 
            onSave={(newData) => setBaseProfile(newData)} 
            onClose={() => setShowProfileEditor(false)} 
        />
      )}

      {showQAModal && (
        <ApplicationQAModal 
          baseProfile={baseProfile}
          initialRole={targetRole}
          jobDescriptionContext={jobDescription}
          jobLinkContext={jobLink}
          onClose={() => setShowQAModal(false)}
        />
      )}

      {showCoverLetterModal && (
        <CoverLetterModal
          baseProfile={baseProfile}
          initialRole={targetRole}
          jobDescriptionContext={jobDescription}
          onClose={() => setShowCoverLetterModal(false)}
        />
      )}
      
      {showGuide && (
        <GuideModal onClose={() => setShowGuide(false)} />
      )}

      {showATSModal && (
        <ATSAnalysisModal
          isOpen={showATSModal}
          onClose={() => setShowATSModal(false)}
          targetRole={targetRole}
          baseResume={baseProfile}
          jobDescription={jobDescription}
          jobLink={jobLink}
        />
      )}

      {showOptimizeModal && result && (
        <OptimizeCVModal
          currentResume={result}
          targetRole={targetRole}
          jobDescriptionContext={jobDescription}
          onClose={() => setShowOptimizeModal(false)}
          onUpdate={(newResume) => setResult(newResume)}
        />
      )}

    </div>
  );
};

export default App;
