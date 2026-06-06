import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2, Cpu, Wrench } from 'lucide-react';
import { useStore } from '../store/useStore';
import { AgentProgress } from '../components/copilot/AgentProgress';
import ReactMarkdown from 'react-markdown';
import type { ChatMessage, GraphStreamEvent } from '../types/api';

export const Copilot: React.FC = () => {
  const { currentEquipmentId } = useStore();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentPhase, setCurrentPhase] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };
  useEffect(() => scrollToBottom(), [messages]);

  const handleSend = async () => {
    if (!input.trim() || !currentEquipmentId) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input
    };
    
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsProcessing(true);
    setCurrentPhase('initializing');

    // Create a placeholder assistant message that will be updated via SSE
    const assistantMsgId = (Date.now() + 1).toString();
    setMessages(prev => [...prev, {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      isStreaming: true
    }]);

    try {
      // Initiate SSE connection to FastAPI Chat router
      const response = await fetch('http://localhost:8000/api/v1/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: userMsg.content,
          equipment_id: currentEquipmentId 
        }),
      });

      if (!response.body) throw new Error("No response body");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.substring(6)) as GraphStreamEvent;
              
              if (data.error) {
                console.error("Agent error:", data.error);
                setCurrentPhase('error');
                break;
              }

              // Update the progress bar phase
              if (data.phase) setCurrentPhase(data.phase);

              // If the final decision agent yielded the recommendation, update the chat bubble
              if (data.final_recommendation) {
                setMessages(prev => prev.map(msg => 
                  msg.id === assistantMsgId 
                    ? { ...msg, content: data.final_recommendation!, isStreaming: false }
                    : msg
                ));
              }
            } catch (e) {
              console.warn("Failed to parse SSE JSON:", e);
            }
          }
        }
      }
    } catch (error) {
      console.error("Chat Error:", error);
      setMessages(prev => prev.map(msg => 
        msg.id === assistantMsgId 
          ? { ...msg, content: "⚠️ Connection to SteelGuardian AI failed.", isStreaming: false }
          : msg
      ));
    } finally {
      setIsProcessing(false);
      setTimeout(() => setCurrentPhase(null), 2000);
    }
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col bg-slate-900 rounded-xl border border-slate-700/50 shadow-xl overflow-hidden">
      
      {/* Header */}
      <div className="bg-slate-800 border-b border-slate-700/50 p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-blue-500/20 p-2 rounded-lg border border-blue-500/30">
            <Bot className="h-6 w-6 text-blue-400" />
          </div>
          <div>
            <h2 className="font-bold text-slate-100">SteelGuardian Copilot</h2>
            <p className="text-xs text-slate-400 flex items-center gap-1">
              <Cpu className="h-3 w-3" />
              Target: {currentEquipmentId || 'Select equipment first'}
            </p>
          </div>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-slate-800/40 via-slate-900 to-slate-900">
        
        {/* Welcome Message */}
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center space-y-4 text-slate-400">
            <div className="bg-slate-800 p-4 rounded-full border border-slate-700">
              <Wrench className="h-10 w-10 text-slate-500" />
            </div>
            <div>
              <p className="font-medium text-slate-300">How can I assist with your maintenance operations today?</p>
              <p className="text-sm">I can analyze sensor anomalies, query SOPs, and generate repair plans.</p>
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div key={msg.id} className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'assistant' && (
              <div className="flex-shrink-0 mt-1">
                <div className="bg-blue-500/20 p-2 rounded-full border border-blue-500/30">
                  <Bot className="h-5 w-5 text-blue-400" />
                </div>
              </div>
            )}
            
            <div className={`max-w-[80%] rounded-2xl p-4 ${
              msg.role === 'user' 
                ? 'bg-blue-600 text-white rounded-tr-none' 
                : 'bg-slate-800 border border-slate-700/50 text-slate-200 rounded-tl-none prose prose-invert max-w-none'
            }`}>
              {msg.isStreaming ? (
                <div className="flex items-center gap-2 text-slate-400">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="text-sm italic">Synthesizing recommendation...</span>
                </div>
              ) : msg.role === 'assistant' ? (
                <ReactMarkdown>{msg.content}</ReactMarkdown>
              ) : (
                msg.content
              )}
            </div>

            {msg.role === 'user' && (
              <div className="flex-shrink-0 mt-1">
                <div className="bg-slate-700 p-2 rounded-full">
                  <User className="h-5 w-5 text-slate-300" />
                </div>
              </div>
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Agent Progress Overlay */}
      {isProcessing && currentPhase && (
        <div className="px-4 py-2 bg-slate-800 border-t border-slate-700/50">
          <AgentProgress currentPhase={currentPhase} />
        </div>
      )}

      {/* Input Area */}
      <div className="p-4 bg-slate-800 border-t border-slate-700/50">
        <form 
          onSubmit={(e) => { e.preventDefault(); handleSend(); }}
          className="relative flex items-center"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isProcessing || !currentEquipmentId}
            placeholder={currentEquipmentId ? "Ask Copilot to analyze an anomaly or schedule maintenance..." : "Please select an equipment target first..."}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-4 pr-12 py-4 text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={isProcessing || !input.trim() || !currentEquipmentId}
            className="absolute right-2 p-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg disabled:opacity-50 disabled:hover:bg-blue-600 transition-colors"
          >
            <Send className="h-5 w-5" />
          </button>
        </form>
      </div>
    </div>
  );
};
