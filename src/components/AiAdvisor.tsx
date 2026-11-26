import React, { useState } from 'react';
import { SchoolProfile, RKASItem } from '../types';
import { Bot, Send, Sparkles, User, RefreshCw } from 'lucide-react';

interface AiAdvisorProps {
  profile: SchoolProfile;
  rkasItems: RKASItem[];
}

export const AiAdvisor: React.FC<AiAdvisorProps> = ({
  profile,
  rkasItems,
}) => {
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; content: string }>>([
    {
      role: 'assistant',
      content: `Halo! Saya adalah **Konsultan AI ARKAS & Dapodik** Anda. Saya dapat membantu menganalisis efisiensi anggaran BOSP, memberikan rekomendasi perankingan program prioritas berdasarkan Rapor Pendidikan, dan memastikan kepatuhan pelaporan keuangan sekolah Anda. Ada yang ingin didiskusikan hari ini?`
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setIsLoading(true);

    try {
      const rkasSummary = rkasItems.map(i => ({
        nama: i.namaKegiatan,
        standar: i.standarSNP,
        klasifikasi: i.classification,
        anggaran: i.totalAnggaran,
        skor: i.totalRating
      }));

      const res = await fetch('/api/ai-advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: userMsg,
          schoolData: profile,
          rkasSummary
        })
      });

      const data = await res.json();
      if (data.error) {
        throw new Error(data.error);
      }

      setMessages(prev => [...prev, { role: 'assistant', content: data.answer }]);
    } catch (err: any) {
      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: `Maaf, terjadi kendala saat menghubungi Konsultan AI: ${err.message || 'Error koneksi'}` }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-12 max-w-4xl mx-auto">
      
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center space-x-2">
            <Bot className="w-6 h-6 text-emerald-600" />
            <span>Konsultan AI ARKAS & Analisis Anggaran</span>
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Tanya jawab seputar optimasi pagu BOSP, korelasi Rapor Pendidikan, dan perankingan program.
          </p>
        </div>
        <span className="text-xs bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full font-semibold flex items-center space-x-1">
          <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
          <span>Gemini AI 2.5 Flash</span>
        </span>
      </div>

      {/* Chat Container */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 flex flex-col h-[550px] overflow-hidden">
        
        {/* Messages List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex items-start space-x-3 ${msg.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                msg.role === 'user' ? 'bg-slate-900 text-white' : 'bg-emerald-100 text-emerald-700'
              }`}>
                {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>
              <div className={`max-w-xl rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                msg.role === 'user' 
                  ? 'bg-slate-900 text-white rounded-tr-none' 
                  : 'bg-slate-100 text-slate-800 rounded-tl-none border border-slate-200/60'
              }`}>
                <p className="whitespace-pre-wrap">{msg.content}</p>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <Bot className="w-4 h-4 animate-spin" />
              </div>
              <div className="bg-slate-100 rounded-2xl px-4 py-3 text-sm text-slate-500">
                Konsultan AI sedang menganalisis data Dapodik & RKAS sekolah...
              </div>
            </div>
          )}
        </div>

        {/* Quick Prompts */}
        <div className="px-6 py-2 bg-slate-50 border-t border-slate-100 flex items-center space-x-2 overflow-x-auto">
          <span className="text-[11px] font-semibold text-slate-400 shrink-0">Saran Tanya:</span>
          {[
            'Bagaimana cara mengoptimalkan anggaran literasi?',
            'Apakah program prioritas saya sudah sesuai Rapor Pendidikan?',
            'Analisis efisiensi belanja BOSP sekolah saya'
          ].map((prompt, i) => (
            <button
              key={i}
              onClick={() => setInput(prompt)}
              className="text-xs bg-white border border-slate-200 hover:border-emerald-400 px-3 py-1.5 rounded-full text-slate-600 whitespace-nowrap transition shadow-sm"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Input Form */}
        <form onSubmit={handleSend} className="p-4 bg-white border-t border-slate-100 flex items-center space-x-3">
          <input 
            type="text"
            placeholder="Tanyakan analisis anggaran, regulasi BOSP, atau saran program..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white p-3 rounded-xl transition shadow-md shadow-emerald-600/30 flex items-center justify-center"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>

      </div>

    </div>
  );
};
