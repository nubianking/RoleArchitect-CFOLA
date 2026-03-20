
import React, { useState } from 'react';
import { TargetRole, ResumeData } from '../types';
import { Button } from './Button';
import { generateCoverLetter } from '../services/geminiService';

interface CoverLetterModalProps {
  baseProfile: ResumeData;
  initialRole: TargetRole;
  jobDescriptionContext?: string;
  onClose: () => void;
}

export const CoverLetterModal: React.FC<CoverLetterModalProps> = ({ 
  baseProfile, 
  initialRole, 
  jobDescriptionContext, 
  onClose 
}) => {
  const [step, setStep] = useState<'input' | 'output'>('input');
  const [companyName, setCompanyName] = useState('');
  const [hiringManager, setHiringManager] = useState('');
  const [targetRole, setTargetRole] = useState<TargetRole>(initialRole);
  const [isGenerating, setIsGenerating] = useState(false);
  const [content, setContent] = useState('');
  const [copied, setCopied] = useState(false);
  const [showEditor, setShowEditor] = useState(false);

  const currentDate = new Intl.DateTimeFormat('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  }).format(new Date());

  const handleGenerate = async () => {
    if (!companyName.trim()) {
        alert("Please enter a company name.");
        return;
    }

    setIsGenerating(true);
    try {
      const result = await generateCoverLetter(
        companyName,
        hiringManager,
        targetRole, 
        baseProfile, 
        jobDescriptionContext
      );
      
      setContent(result.content);
      setStep('output');
    } catch (e) {
      alert("Failed to generate cover letter. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleGoogleDocs = async () => {
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
      </head>
      <body style="font-family: Calibri, Arial, sans-serif; font-size: 11pt; color: #333333; line-height: 1.15; padding: 1in;">
        <!-- Header Option B -->
        <div style="margin-bottom: 20px;">
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="font-size: 16pt; font-weight: bold; color: #1F2A44; text-transform: uppercase;">${baseProfile.name}</td>
              <td style="text-align: right; font-size: 10pt; color: #666666;">
                ${baseProfile.contact.phone} | ${baseProfile.contact.email}<br>
                ${baseProfile.contact.linkedin} | ${baseProfile.contact.location}
              </td>
            </tr>
          </table>
          <hr style="border: 0; border-top: 0.5pt solid #1F2A44; margin: 10px 0;">
        </div>

        <div style="margin-bottom: 20px;">
          ${currentDate}
        </div>

        <div style="margin-bottom: 20px;">
          <strong>${hiringManager || 'Hiring Manager'}</strong><br>
          ${companyName}
        </div>

        <div style="margin-bottom: 20px;">
          Dear ${hiringManager || 'Hiring Manager'},
        </div>

        <div style="white-space: pre-wrap; margin-bottom: 40px;">
          ${content}
        </div>

        <div>
          Sincerely,<br><br>
          <strong>${baseProfile.name}</strong>
        </div>
      </body>
      </html>
    `;

    try {
      const blob = new Blob([htmlContent], { type: "text/html" });
      const clipboardItem = new ClipboardItem({ "text/html": blob });
      await navigator.clipboard.write([clipboardItem]);
      
      const newWindow = window.open("https://docs.google.com/document/create", "_blank");
      
      if (newWindow) {
         setTimeout(() => {
             alert("Cover Letter copied with Premium Layout!\n\nPASTE (Ctrl+V) into the new Google Doc tab.");
         }, 500);
      } else {
         alert("Cover Letter copied! Please manually open Google Docs and paste.");
      }
    } catch (e) {
      console.error("Clipboard API failed", e);
      navigator.clipboard.writeText(content);
      alert("Rich formatting unavailable. Plain text copied.");
      window.open("https://docs.google.com/document/create", "_blank");
    }
  };

  const handleDownloadTxt = () => {
    const fullText = `${baseProfile.name}\n${baseProfile.contact.email} | ${baseProfile.contact.phone}\n\n${currentDate}\n\n${hiringManager || 'Hiring Manager'}\n${companyName}\n\nDear ${hiringManager || 'Hiring Manager'},\n\n${content}\n\nSincerely,\n${baseProfile.name}`;
    const element = document.createElement("a");
    const file = new Blob([fullText], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `${companyName.replace(/\s+/g, '_')}_CoverLetter.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-neutral-900 border border-neutral-800 rounded-lg shadow-2xl w-full max-w-5xl flex flex-col h-[90vh]">
        
        {/* Header */}
        <div className="p-6 border-b border-neutral-800 flex justify-between items-center bg-neutral-900 rounded-t-lg">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
              Cover Letter Architect
            </h2>
            <p className="text-sm text-neutral-400 mt-1">
              Elite Executive Standard • A4 Premium Blueprint
            </p>
          </div>
          <button onClick={onClose} className="text-neutral-500 hover:text-white">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="flex-1 flex overflow-hidden">
          
          {/* Left Panel: Form (Always visible or toggleable after generation) */}
          <div className={`${step === 'input' ? 'w-full' : 'w-1/3 border-r border-neutral-800'} p-8 overflow-y-auto bg-neutral-900 transition-all duration-300`}>
             <div className="space-y-6">
                <div className="flex justify-between items-center mb-4">
                   <h3 className="text-xs font-bold text-neutral-500 uppercase tracking-widest">Document Controls</h3>
                   {step === 'output' && (
                      <button onClick={() => setShowEditor(!showEditor)} className="text-[10px] text-blue-400 hover:underline">
                         {showEditor ? 'View Layout' : 'Edit Content'}
                      </button>
                   )}
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Strategy Vector</label>
                  <select 
                    value={targetRole} 
                    onChange={(e) => setTargetRole(e.target.value as TargetRole)}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded p-3 text-sm text-white focus:outline-none focus:border-neutral-600"
                  >
                    {Object.values(TargetRole).map(role => (
                      <option key={role} value={role}>{role}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Target Company</label>
                      <input
                        type="text"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="e.g. Amazon Web Services"
                        className="w-full bg-neutral-950 border border-neutral-800 rounded p-3 text-sm text-white focus:outline-none focus:border-neutral-600 placeholder-neutral-700"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Recipient Name</label>
                      <input
                        type="text"
                        value={hiringManager}
                        onChange={(e) => setHiringManager(e.target.value)}
                        placeholder="e.g. Recruiting Team"
                        className="w-full bg-neutral-950 border border-neutral-800 rounded p-3 text-sm text-white focus:outline-none focus:border-neutral-600 placeholder-neutral-700"
                      />
                    </div>
                </div>

                {step === 'input' && (
                  <Button 
                    onClick={handleGenerate} 
                    disabled={!companyName.trim() || isGenerating}
                    className="w-full mt-4"
                  >
                    {isGenerating ? "Executing Strategy..." : "Engineer Cover Letter"}
                  </Button>
                )}

                {step === 'output' && (
                   <div className="space-y-4 pt-6 border-t border-neutral-800">
                      <div className="flex flex-col gap-2">
                        <Button variant="outline" className="w-full !justify-start gap-3" onClick={handleDownloadTxt}>
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                          Download as .TXT
                        </Button>
                        <Button variant="outline" className="w-full !justify-start gap-3 !border-blue-700 !text-blue-300 hover:!bg-blue-900/10" onClick={handleGoogleDocs}>
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                          Export to Google Docs
                        </Button>
                        <Button className="w-full !justify-start gap-3" onClick={handleGenerate} disabled={isGenerating}>
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                          Regenerate content
                        </Button>
                      </div>
                   </div>
                )}
             </div>
          </div>

          {/* Right Panel: A4 Visual Preview */}
          {step === 'output' && (
            <div className="flex-1 bg-neutral-950 p-12 overflow-y-auto flex flex-col items-center custom-scrollbar">
              
              {showEditor ? (
                 <div className="w-full h-full max-w-[210mm]">
                    <textarea 
                       value={content}
                       onChange={(e) => setContent(e.target.value)}
                       className="w-full h-full bg-neutral-900 border border-neutral-800 rounded p-8 text-neutral-300 font-mono text-sm leading-relaxed resize-none focus:outline-none focus:border-blue-500"
                    />
                 </div>
              ) : (
                <div id="cover-letter-preview" className="bg-white text-[#333333] w-full max-w-[210mm] min-h-[297mm] p-[1in] shadow-2xl flex flex-col font-sans select-text">
                  
                  {/* Header - Option B Blueprint */}
                  <div className="mb-8">
                    <div className="flex justify-between items-start">
                       <h1 className="text-2xl font-bold text-[#1F2A44] tracking-tight uppercase">{baseProfile.name}</h1>
                       <div className="text-right text-[10.5pt] text-gray-500 leading-tight">
                          {baseProfile.contact.phone} | {baseProfile.contact.email}<br/>
                          {baseProfile.contact.linkedin} | {baseProfile.contact.location}
                       </div>
                    </div>
                    <div className="h-[0.5pt] bg-[#1F2A44] mt-3 opacity-30"></div>
                  </div>

                  {/* Info Block */}
                  <div className="mb-6 text-[11pt]">
                    <div className="mb-6">{currentDate}</div>
                    
                    <div className="font-bold">{hiringManager || 'Hiring Manager'}</div>
                    <div>{companyName}</div>
                  </div>

                  {/* Salutation */}
                  <div className="mb-6 text-[11pt]">
                    Dear {hiringManager || 'Hiring Manager'},
                  </div>

                  {/* Body Content */}
                  <div className="flex-1 text-[11pt] leading-[1.15] space-y-6 whitespace-pre-wrap">
                    {content}
                  </div>

                  {/* Signature */}
                  <div className="mt-12 text-[11pt]">
                    Sincerely,<br/><br/>
                    <div className="font-bold text-[#1F2A44] text-[13pt]">{baseProfile.name}</div>
                  </div>
                </div>
              )}

              <div className="mt-8 flex gap-4 no-print">
                 <Button onClick={handleCopy} className={copied ? "!bg-green-600 !text-white" : ""}>
                    {copied ? "Content Copied" : "Copy Plain Text"}
                 </Button>
              </div>
            </div>
          )}
          
          {step === 'input' && (
             <div className="flex-1 flex items-center justify-center bg-neutral-950 opacity-20 bg-[radial-gradient(#262626_1px,transparent_1px)] [background-size:16px_16px]">
                <div className="text-center">
                    <div className="w-16 h-16 border border-neutral-800 rounded-full flex items-center justify-center mx-auto mb-4">
                       <svg className="w-8 h-8 text-neutral-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                    </div>
                    <p className="text-neutral-500 text-xs uppercase tracking-widest">Awaiting Document Parameters</p>
                </div>
             </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-6 border-t border-neutral-800 bg-neutral-900 flex justify-end items-center rounded-b-lg gap-4">
           <Button variant="outline" onClick={onClose}>Close Architect</Button>
        </div>
      </div>
    </div>
  );
};
