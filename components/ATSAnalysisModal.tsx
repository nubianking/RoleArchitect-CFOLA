import React, { useState } from 'react';
import { TargetRole, ResumeData } from '../types';
import { analyzeATSKeywords } from '../services/geminiService';
import { Loader2, X, CheckCircle, AlertTriangle, XCircle, TrendingUp, Target, BarChart, FileText, Zap } from 'lucide-react';

interface ATSAnalysisModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetRole: TargetRole;
  baseResume: ResumeData;
  jobDescription: string;
  jobLink?: string;
}

export const ATSAnalysisModal: React.FC<ATSAnalysisModalProps> = ({
  isOpen,
  onClose,
  targetRole,
  baseResume,
  jobDescription,
  jobLink
}) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [analysis, setAnalysis] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!jobDescription.trim() && !jobLink?.trim()) {
      setError("Please provide a job description or link to analyze.");
      return;
    }
    
    setIsGenerating(true);
    setError(null);
    
    try {
      const result = await analyzeATSKeywords(jobDescription, targetRole, baseResume, jobLink);
      setAnalysis(result);
    } catch (err) {
      console.error(err);
      setError("Failed to generate ATS analysis. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  if (!isOpen) return null;

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-400';
    if (score >= 60) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getScoreBg = (score: number) => {
    if (score >= 80) return 'bg-emerald-400/10 border-emerald-400/20';
    if (score >= 60) return 'bg-yellow-400/10 border-yellow-400/20';
    return 'bg-red-400/10 border-red-400/20';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl w-full max-w-5xl max-h-[90vh] flex flex-col shadow-2xl">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-neutral-800">
          <div>
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Target className="w-5 h-5 text-indigo-400" />
              ATS Keyword Analysis
            </h2>
            <p className="text-sm text-neutral-400 mt-1">
              Data-driven optimization for {targetRole}
            </p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {!analysis && !isGenerating && (
            <div className="text-center py-12">
              <BarChart className="w-16 h-16 text-neutral-700 mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">Ready to Analyze</h3>
              <p className="text-neutral-400 max-w-md mx-auto mb-6">
                We'll scan your resume against the provided job description using modern ATS filtering logic to identify missing keywords, weak usage, and optimization opportunities.
              </p>
              <button
                onClick={handleGenerate}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-medium transition-colors inline-flex items-center gap-2"
              >
                <Zap className="w-4 h-4" />
                Run ATS Analysis
              </button>
              {error && <p className="text-red-400 mt-4 text-sm">{error}</p>}
            </div>
          )}

          {isGenerating && (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader2 className="w-12 h-12 text-indigo-500 animate-spin mb-4" />
              <p className="text-lg font-medium animate-pulse">Analyzing ATS Compatibility...</p>
              <p className="text-neutral-500 text-sm mt-2">Scanning keywords, metrics, and leadership signals</p>
            </div>
          )}

          {analysis && !isGenerating && (
            <div className="space-y-8">
              
              {/* Match Scores */}
              <div>
                <h3 className="text-lg font-medium mb-4 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-neutral-400" />
                  ATS Match Scores
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { label: 'Overall Match', score: analysis.matchScore.overall },
                    { label: 'Strategy Depth', score: analysis.matchScore.strategyDepth },
                    { label: 'Agile & Scrum', score: analysis.matchScore.agileScrum },
                    { label: 'PO Readiness', score: analysis.matchScore.poReadiness },
                    { label: 'Scrum Leadership', score: analysis.matchScore.scrumLeadership },
                    { label: 'Metrics & Impact', score: analysis.matchScore.metricsImpact },
                    { label: 'Tools & Tech', score: analysis.matchScore.toolTechnical },
                    { label: 'Exec Presence', score: analysis.matchScore.executivePresence }
                  ].map((item, i) => (
                    <div key={i} className={`p-4 rounded-xl border ${getScoreBg(item.score)} flex flex-col items-center justify-center text-center`}>
                      <span className={`text-3xl font-bold ${getScoreColor(item.score)} mb-1`}>{item.score}%</span>
                      <span className="text-xs text-neutral-300 font-medium uppercase tracking-wider">{item.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recruiter Scan Simulation */}
              <div>
                <h3 className="text-lg font-medium mb-4 flex items-center gap-2">
                  <Target className="w-5 h-5 text-neutral-400" />
                  6-Second Recruiter Scan Simulation
                </h3>
                <div className="bg-neutral-800/30 border border-neutral-800 rounded-xl p-5 grid md:grid-cols-2 gap-6">
                  <div>
                    <div className="mb-4">
                      <span className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-1 block">Passes 6-Second Scan?</span>
                      <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium ${analysis.recruiterScan.passScan ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                        {analysis.recruiterScan.passScan ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                        {analysis.recruiterScan.passScan ? 'Yes, Strong Match' : 'No, Needs Optimization'}
                      </div>
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-1 block">Role Identity</span>
                      <p className="text-sm text-neutral-200">{analysis.recruiterScan.roleIdentity}</p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <span className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-1 block">Recruiter Perception</span>
                      <p className="text-sm text-neutral-200">{analysis.recruiterScan.perception}</p>
                    </div>
                    {analysis.recruiterScan.rejectionRisk && (
                      <div>
                        <span className="text-xs font-semibold text-red-400 uppercase tracking-wider mb-1 block">Rejection Risk</span>
                        <p className="text-sm text-red-300">{analysis.recruiterScan.rejectionRisk}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Hybrid Role Balancing */}
              {targetRole.includes('Hybrid') || targetRole.includes('GENERIC') ? (
                <div>
                  <h3 className="text-lg font-medium mb-4 flex items-center gap-2">
                    <Activity className="w-5 h-5 text-neutral-400" />
                    Hybrid Role Balancing Analysis
                  </h3>
                  <div className="bg-neutral-800/30 border border-neutral-800 rounded-xl p-5">
                    <div className="mb-4 pb-4 border-b border-neutral-800">
                      <span className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-1 block">Role Lean</span>
                      <p className="text-sm text-neutral-200">{analysis.hybridRoleBalancing.leansTooHeavily}</p>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {[
                        { label: 'Backlog Visible', checked: analysis.hybridRoleBalancing.backlogVisible },
                        { label: 'Facilitation Evident', checked: analysis.hybridRoleBalancing.facilitationEvident },
                        { label: 'Roadmap Demonstrated', checked: analysis.hybridRoleBalancing.roadmapDemonstrated },
                        { label: 'Metrics Tied to Strategy', checked: analysis.hybridRoleBalancing.metricsTied }
                      ].map((item, i) => (
                        <div key={i} className={`flex items-center gap-2 p-3 rounded-lg border ${item.checked ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}>
                          {item.checked ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                          <span className="text-xs font-medium">{item.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : null}

              {/* Keyword Gap Analysis */}
              <div>
                <h3 className="text-lg font-medium mb-4 flex items-center gap-2">
                  <BarChart className="w-5 h-5 text-neutral-400" />
                  Keyword Gap Analysis
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-neutral-400 uppercase bg-neutral-800/50">
                      <tr>
                        <th className="px-4 py-3 rounded-tl-lg">Category</th>
                        <th className="px-4 py-3 text-red-400">Missing</th>
                        <th className="px-4 py-3 text-yellow-400">Weak Usage</th>
                        <th className="px-4 py-3 text-emerald-400">Strong Usage</th>
                        <th className="px-4 py-3 rounded-tr-lg">Fix Priority</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-800">
                      {analysis.keywordGapAnalysis.map((gap: any, i: number) => (
                        <tr key={i} className="bg-neutral-900/50">
                          <td className="px-4 py-3 font-medium text-white">{gap.category}</td>
                          <td className="px-4 py-3">
                            <div className="flex flex-wrap gap-1">
                              {gap.missing.map((k: string, j: number) => (
                                <span key={j} className="px-2 py-1 bg-red-500/10 text-red-400 rounded text-xs">{k}</span>
                              ))}
                              {gap.missing.length === 0 && <span className="text-neutral-500">-</span>}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex flex-wrap gap-1">
                              {gap.weak.map((k: string, j: number) => (
                                <span key={j} className="px-2 py-1 bg-yellow-500/10 text-yellow-400 rounded text-xs">{k}</span>
                              ))}
                              {gap.weak.length === 0 && <span className="text-neutral-500">-</span>}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex flex-wrap gap-1">
                              {gap.strong.map((k: string, j: number) => (
                                <span key={j} className="px-2 py-1 bg-emerald-500/10 text-emerald-400 rounded text-xs">{k}</span>
                              ))}
                              {gap.strong.length === 0 && <span className="text-neutral-500">-</span>}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${gap.priorityFixLevel.toLowerCase() === 'high' ? 'bg-red-500/20 text-red-400' : gap.priorityFixLevel.toLowerCase() === 'medium' ? 'bg-yellow-500/20 text-yellow-400' : 'bg-neutral-800 text-neutral-400'}`}>
                              {gap.priorityFixLevel}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Bullet Rewrites */}
              <div>
                <h3 className="text-lg font-medium mb-4 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-neutral-400" />
                  High-Impact Bullet Rewrites
                </h3>
                <div className="space-y-4">
                  {analysis.bulletRewrites.map((rewrite: any, i: number) => (
                    <div key={i} className="bg-neutral-800/30 border border-neutral-800 rounded-xl p-4">
                      <div className="mb-3">
                        <span className="text-xs font-semibold text-red-400 uppercase tracking-wider mb-1 block">Original (Weak)</span>
                        <p className="text-sm text-neutral-300 line-through opacity-70">{rewrite.original}</p>
                      </div>
                      <div className="mb-3">
                        <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-1 block">Optimized (ATS Ready)</span>
                        <p className="text-sm text-white font-medium">{rewrite.rewritten}</p>
                      </div>
                      <div className="bg-neutral-900 p-3 rounded-lg border border-neutral-800">
                        <span className="text-xs font-semibold text-indigo-400 uppercase tracking-wider mb-1 block">Why this works</span>
                        <p className="text-xs text-neutral-400">{rewrite.explanation}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* JD Mirror Optimization & Skills */}
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-medium mb-4">JD Mirror Optimization</h3>
                  <div className="bg-neutral-800/30 border border-neutral-800 rounded-xl p-4 space-y-3">
                    {analysis.jdMirrorOptimization.map((mirror: any, i: number) => (
                      <div key={i} className="flex flex-col gap-1 pb-3 border-b border-neutral-800 last:border-0 last:pb-0">
                        <span className="text-xs text-neutral-500">JD Phrase: <span className="text-neutral-300">"{mirror.jdPhrase}"</span></span>
                        <span className="text-sm text-emerald-400">→ Use: <span className="font-medium">"{mirror.recommendedReplacement}"</span></span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-medium mb-4">Recommended Skills Section</h3>
                  <div className="bg-neutral-800/30 border border-neutral-800 rounded-xl p-4 space-y-4">
                    {analysis.skillsSectionRebuild.map((section: any, i: number) => (
                      <div key={i}>
                        <h4 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">{section.category}</h4>
                        <div className="flex flex-wrap gap-1.5">
                          {section.skills.map((skill: string, j: number) => (
                            <span key={j} className="px-2 py-1 bg-neutral-800 text-neutral-200 rounded text-xs border border-neutral-700">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Final Checklist */}
              <div>
                <h3 className="text-lg font-medium mb-4">Optimization Checklist</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    { label: '5+ Strategy Signals', checked: analysis.finalChecklist.strategySignals },
                    { label: '4+ Agile/Scrum Terms', checked: analysis.finalChecklist.agileTerms },
                    { label: '3+ Backlog Terms', checked: analysis.finalChecklist.backlogTerms },
                    { label: '4+ Quantified Metrics', checked: analysis.finalChecklist.quantifiedMetrics },
                    { label: '3+ Stakeholder Phrases', checked: analysis.finalChecklist.stakeholderPhrases },
                    { label: '3+ Tools Included', checked: analysis.finalChecklist.tools },
                    { label: 'Hybrid Role Clarity', checked: analysis.finalChecklist.hybridClarity },
                    { label: 'No Keyword Stuffing', checked: analysis.finalChecklist.noKeywordStuffing }
                  ].map((item, i) => (
                    <div key={i} className={`flex items-center gap-2 p-3 rounded-lg border ${item.checked ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}>
                      {item.checked ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                      <span className="text-xs font-medium">{item.label}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-neutral-800 flex justify-end gap-3 bg-neutral-900 rounded-b-2xl">
          {analysis && (
            <button 
              onClick={handleGenerate}
              className="px-4 py-2 text-sm font-medium text-neutral-300 hover:text-white transition-colors"
            >
              Re-Analyze
            </button>
          )}
          <button 
            onClick={onClose}
            className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-white text-sm font-medium rounded-lg transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
