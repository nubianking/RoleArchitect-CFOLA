import React, { useState, useRef, useEffect } from 'react';
import { TailoredResume, TargetRole } from '../types';
import { Button } from './Button';
import { optimizeCVWithChat } from '../services/geminiService';

interface OptimizeCVModalProps {
  currentResume: TailoredResume;
  targetRole: TargetRole;
  jobDescriptionContext?: string;
  onClose: () => void;
  onUpdate: (newResume: TailoredResume) => void;
}

export const OptimizeCVModal: React.FC<OptimizeCVModalProps> = ({
  currentResume,
  targetRole,
  jobDescriptionContext,
  onClose,
  onUpdate
}) => {
  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'model', text: string }[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory, isProcessing]);

  const handleSend = async () => {
    if (!inputValue.trim() || isProcessing) return;

    const userMessage = inputValue.trim();
    setInputValue('');
    setChatHistory(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsProcessing(true);

    try {
      const result = await optimizeCVWithChat(
        currentResume,
        chatHistory,
        userMessage,
        targetRole,
        jobDescriptionContext
      );

      setChatHistory(prev => [...prev, { role: 'model', text: result.aiMessage }]);
      onUpdate(result.updatedResume);
    } catch (error) {
      console.error(error);
      setChatHistory(prev => [...prev, { role: 'model', text: "Sorry, I encountered an error while trying to update the resume. Please try again." }]);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-neutral-900 border border-neutral-800 rounded-lg shadow-2xl w-full max-w-lg flex flex-col max-h-[80vh]">
        
        {/* Header */}
        <div className="p-4 border-b border-neutral-800 flex justify-between items-center bg-neutral-900 rounded-t-lg">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
              Optimize with AI
            </h2>
            <p className="text-xs text-neutral-400 mt-1">
              Ask Gemini to tweak bullets, adjust tone, or add missing skills.
            </p>
          </div>
          <button onClick={onClose} className="text-neutral-500 hover:text-white">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        {/* Chat Area */}
        <div className="flex-1 p-4 overflow-y-auto bg-neutral-950 space-y-4">
          {chatHistory.length === 0 && (
            <div className="text-center text-neutral-500 text-sm mt-10">
              <p>How would you like to improve this resume?</p>
              <p className="text-xs mt-2">Try: "Make the summary more aggressive" or "Add AWS to my skills"</p>
            </div>
          )}
          
          {chatHistory.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] rounded-lg p-3 text-sm ${msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-neutral-800 text-neutral-200 border border-neutral-700'}`}>
                {msg.text}
              </div>
            </div>
          ))}
          
          {isProcessing && (
            <div className="flex justify-start">
              <div className="max-w-[85%] rounded-lg p-3 text-sm bg-neutral-800 text-neutral-200 border border-neutral-700 flex items-center gap-2">
                <svg className="animate-spin h-4 w-4 text-blue-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Optimizing resume...
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 border-t border-neutral-800 bg-neutral-900 rounded-b-lg">
          <div className="flex gap-2">
            <textarea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type your request here..."
              className="flex-1 bg-neutral-950 border border-neutral-800 rounded p-3 text-sm text-white focus:outline-none focus:border-neutral-600 resize-none h-[52px]"
              disabled={isProcessing}
            />
            <Button 
              onClick={handleSend} 
              disabled={!inputValue.trim() || isProcessing}
              className="!px-4"
            >
              Send
            </Button>
          </div>
          <div className="text-[10px] text-neutral-500 mt-2 text-center">
            The resume will update automatically behind this window when changes are applied.
          </div>
        </div>
      </div>
    </div>
  );
};
