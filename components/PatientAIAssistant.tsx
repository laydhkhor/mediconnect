'use client';

import { useState } from 'react';
import { getAIResponse } from '@/lib/gemini';
import { Bot, Send, Loader2, Sparkles, Pill, HeartPulse, Stethoscope, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';

export default function PatientAIAssistant() {
  const [prompt, setPrompt] = useState('');
  const [response, setResponse] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [history, setHistory] = useState<{ role: 'user' | 'assistant', text: string }[]>([]);

  const handleAsk = async () => {
    if (!prompt.trim()) return;
    
    const userMsg = prompt;
    setPrompt('');
    setHistory(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsLoading(true);
    
    try {
      const result = await getAIResponse(userMsg, "User is a patient asking for health tips or medicine information.");
      setHistory(prev => [...prev, { role: 'assistant', text: result || 'I am sorry, I could not process that.' }]);
      setResponse(result || '');
    } catch (error) {
      console.error(error);
      setHistory(prev => [...prev, { role: 'assistant', text: 'An error occurred. Please try again later.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  const quickTips = [
    { icon: Pill, label: 'Medicine Info', prompt: 'Tell me about common side effects of Ibuprofen.' },
    { icon: HeartPulse, label: 'Healthy Habits', prompt: 'What are 5 daily habits for a healthy heart?' },
    { icon: Stethoscope, label: 'Symptom Guide', prompt: 'What should I do for a mild seasonal allergy?' },
  ];

  return (
    <div className="min-h-full bg-muted/30 p-4 md:p-8 lg:p-12">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-bold tracking-wide uppercase">
            <Bot size={18} />
            AI Health Companion
          </div>
          <h1 className="text-4xl font-black text-foreground tracking-tight">How can I help you today?</h1>
          <p className="text-muted-foreground max-w-lg mx-auto">
            Ask about medications, general health tips, or wellness advice. Our AI is here to provide administrative and general health guidance.
          </p>
        </div>

        {/* Chat Interface */}
        <div className="bg-card rounded-[3rem] border border-border shadow-2xl shadow-foreground/5 overflow-hidden flex flex-col h-[600px]">
          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6 scrollbar-hide">
            {history.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-8">
                <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center text-muted-foreground/50">
                  <Sparkles size={40} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full">
                  {quickTips.map((tip, i) => (
                    <button 
                      key={i}
                      onClick={() => setPrompt(tip.prompt)}
                      className="p-6 bg-muted border border-border rounded-3xl hover:border-primary/20 hover:bg-primary/5 transition-all text-left group"
                    >
                      <tip.icon className="text-muted-foreground group-hover:text-primary mb-3 transition-colors" size={24} />
                      <p className="text-sm font-bold text-foreground">{tip.label}</p>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{tip.prompt}</p>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              history.map((msg, i) => (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={i} 
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[85%] p-5 rounded-3xl ${
                    msg.role === 'user' 
                      ? 'bg-primary text-primary-foreground rounded-tr-none shadow-lg shadow-primary/10' 
                      : 'bg-muted text-foreground rounded-tl-none border border-border'
                  }`}>
                    <div className="markdown-body prose prose-sm max-w-none prose-slate">
                      <ReactMarkdown>
                        {msg.text}
                      </ReactMarkdown>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-muted p-5 rounded-3xl rounded-tl-none border border-border flex items-center gap-3">
                  <Loader2 className="animate-spin text-primary" size={18} />
                  <span className="text-sm font-bold text-muted-foreground">Thinking...</span>
                </div>
              </div>
            )}
          </div>

          {/* Input Area */}
          <div className="p-6 bg-muted border-t border-border">
            <div className="relative flex items-center gap-3">
              <input 
                type="text" 
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAsk()}
                placeholder="Ask about medicine, health tips..."
                className="flex-1 p-5 bg-card border border-border rounded-2xl focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none text-foreground shadow-sm transition-all placeholder:text-muted-foreground"
              />
              <button 
                onClick={handleAsk}
                disabled={isLoading || !prompt.trim()}
                className="w-14 h-14 bg-primary text-primary-foreground rounded-2xl flex items-center justify-center hover:bg-primary/90 transition-all shadow-lg shadow-primary/10 disabled:opacity-50"
              >
                <Send size={24} />
              </button>
            </div>
            <div className="mt-4 flex items-center gap-2 text-[10px] text-muted-foreground font-bold uppercase tracking-widest justify-center">
              <Info size={12} />
              AI responses are for information only. Consult a doctor for medical advice.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
