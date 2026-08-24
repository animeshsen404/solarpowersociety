import React, { useState, useRef, useEffect } from 'react';
import {
  Bot,
  Send,
  Sparkles,
  Sun,
  User,
  Zap,
  TrendingUp,
  Landmark,
  ShieldCheck,
  Coins,
} from 'lucide-react';

interface Message {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
}

const PRESET_QUESTIONS = [
  'How does 5% Daily ROI compound to 64× in 100 days?',
  'What is the difference between FD 150 Days and 240 Days?',
  'How do 12-Level referral commissions work?',
  'What are the withdrawal limits and daily timings?',
  'How can I deposit using USDT BEP-20 or UPI?',
];

export const SolarAiAdvisor: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome-1',
      sender: 'bot',
      text: 'Namaste! Welcome to SolarPower Society Advisor. I am here to help you understand our 5% Daily Clean Energy ROI, Fixed Deposit plans (up to 600% returns), 12-Level team bonuses, and payment methods in INR & USDT (BEP-20). How may I assist you today?',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputVal, setInputVal] = useState('');
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (userText: string) => {
    if (!userText.trim() || loading) return;

    const userMsg: Message = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputVal('');
    setLoading(true);

    try {
      const res = await fetch('/api/advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userText }),
      });

      if (!res.ok) throw new Error('Network error');
      const data = await res.json();

      const botMsg: Message = {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: data.reply || getLocalFallback(userText),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (e) {
      const fallbackReply = getLocalFallback(userText);
      const botMsg: Message = {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: fallbackReply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, botMsg]);
    } finally {
      setLoading(false);
    }
  };

  const getLocalFallback = (query: string): string => {
    const q = query.toLowerCase();
    if (q.includes('compound') || q.includes('5%') || q.includes('daily')) {
      return 'Our 5% Daily ROI plan generates consistent daily cashflow backed by solar micro-grid installations. With the Power of Compounding:\n• 25 Days: ~2× Growth (e.g. ₹5,000 becomes ₹16,875)\n• 50 Days: ~8× Growth (₹5,000 becomes ₹40,000)\n• 100 Days: 64× Growth (₹5,000 becomes ₹3,20,000). You can claim or reinvest daily!';
    }
    if (q.includes('fd') || q.includes('fixed deposit')) {
      return 'SolarPower Society provides 8 Fixed Deposit (FD) tiers starting from ₹1,000 up to ₹1,00,000:\n• 150 Days: Gives ₹20–₹2,000/day for a 300% Total Return.\n• 240 Days: Gives ₹25–₹2,500/day for a 600% Total Return.\nPrincipal and maturity yield are 100% secured by grid revenue.';
    }
    if (q.includes('referral') || q.includes('level') || q.includes('commission')) {
      return 'Our 12-Level Referral Structure offers:\n• Level 1 (Direct Sponsor): 5% Instant Commission on every deposit.\n• Levels 2 to 12: 1% each on team deposits.\nThere is no limit on direct referrals, and you can share your unique link directly via WhatsApp or Telegram.';
    }
    if (q.includes('withdraw') || q.includes('timing') || q.includes('limit')) {
      return 'Key Withdrawal Terms:\n• Minimum Withdrawal: ₹300 or 3 USDT (BEP-20)\n• Maximum Limit: ₹5 Lakh ($5,000)\n• Daily Processing Window: 11:00 AM to 2:00 PM IST\n• 0% Admin Charge & 0% TDS Deductions (You receive 100% of your requested amount!). No direct referral condition required.';
    }
    if (q.includes('deposit') || q.includes('usdt') || q.includes('upi') || q.includes('bep-20')) {
      return 'Deposits are available via:\n1. UPI (Instant QR / VPA transfer for all Indian UPI apps like GPay, PhonePe, Paytm).\n2. USDT BEP-20 (Binance Smart Chain) with ultra-low gas fees and fast blockchain confirmations. Min deposit is ₹200 or 2 USDT.';
    }
    return 'SolarPower Society is India’s premier clean energy investment platform. You can participate in 5% Daily ROI, 150/240-day Fixed Deposits, or build a 12-level network. All payouts feature zero TDS and zero admin deductions!';
  };

  return (
    <section id="advisor-section" className="py-16 sm:py-24 bg-[#0a0a0a] text-white relative border-b border-white/10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center space-y-3 mb-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#161616] border border-[#c5a059]/40 text-[#c5a059] text-xs font-black uppercase tracking-wider">
            <Bot className="w-3.5 h-3.5 text-[#c5a059]" />
            <span>AI Solar & Wealth Assistant</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-black font-heading text-white tracking-tight">
            SOLAR <span className="text-[#c5a059] font-serif-luxury italic">AI ADVISOR</span>
          </h2>

          <p className="text-sm text-[#a3a3a3] font-normal max-w-xl mx-auto">
            Get instant guidance on solar compounding mathematics, FD return timelines, crypto BEP-20 deposit steps, and 12-level team structures.
          </p>
        </div>

        {/* Chat Box */}
        <div className="rounded-3xl bg-[#121212] border border-white/10 shadow-xl overflow-hidden flex flex-col h-[560px]">
          
          {/* Top Bar */}
          <div className="bg-[#171717] border-b border-white/10 text-white p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#c5a059] text-black flex items-center justify-center font-bold">
                <Sun className="w-5 h-5 animate-sun-spin-slow text-black" />
              </div>
              <div>
                <div className="text-sm font-bold font-heading text-white">SolarPower Intelligence Bot</div>
                <div className="text-[11px] text-[#c5a059] flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#c5a059] animate-pulse" />
                  <span>Online &bull; Instant Knowledge Base</span>
                </div>
              </div>
            </div>

            <span className="text-[11px] text-[#737373] hidden sm:inline">
              Powered by Gemini 2.5
            </span>
          </div>

          {/* Messages Area */}
          <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4 bg-[#0d0d0d]">
            {messages.map((msg) => {
              const isBot = msg.sender === 'bot';
              return (
                <div
                  key={msg.id}
                  className={`flex items-start gap-2.5 ${isBot ? 'justify-start' : 'justify-end'}`}
                >
                  {isBot && (
                    <div className="w-8 h-8 rounded-full bg-[#1c1c1c] border border-[#c5a059]/40 text-[#c5a059] flex items-center justify-center text-xs shrink-0 mt-0.5">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed whitespace-pre-line shadow-xs ${
                      isBot
                        ? 'bg-[#161616] text-[#e5e5e5] border border-white/10 rounded-tl-xs'
                        : 'bg-[#c5a059] text-black font-medium rounded-tr-xs'
                    }`}
                  >
                    {msg.text}
                    <div
                      className={`text-[10px] mt-1.5 text-right ${
                        isBot ? 'text-[#737373]' : 'text-black/60'
                      }`}
                    >
                      {msg.timestamp}
                    </div>
                  </div>

                  {!isBot && (
                    <div className="w-8 h-8 rounded-full bg-[#2a2a2a] text-[#c5a059] border border-[#c5a059]/40 flex items-center justify-center text-xs shrink-0 mt-0.5 font-bold">
                      <User className="w-4 h-4" />
                    </div>
                  )}
                </div>
              );
            })}

            {loading && (
              <div className="flex items-center gap-2 text-xs text-[#a3a3a3] italic p-2">
                <div className="w-2 h-2 rounded-full bg-[#c5a059] animate-ping" />
                <span>Solar AI is analyzing clean energy metrics...</span>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Quick Preset Prompts */}
          <div className="p-2.5 bg-[#141414] border-t border-white/10 flex items-center gap-1.5 overflow-x-auto text-[11px] scrollbar-none">
            <span className="text-[#737373] font-bold px-1 shrink-0">Quick:</span>
            {PRESET_QUESTIONS.map((q, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(q)}
                className="px-2.5 py-1 rounded-lg bg-[#1a1a1a] hover:bg-[#252525] hover:text-[#c5a059] text-[#a3a3a3] border border-white/10 whitespace-nowrap transition-colors cursor-pointer shrink-0 font-medium"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(inputVal);
            }}
            className="p-3 sm:p-4 bg-[#121212] border-t border-white/10 flex items-center gap-2"
          >
            <input
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder="Ask about 5% daily ROI, FD plans, withdrawal rules, or USDT BEP-20..."
              className="flex-1 px-4 py-2.5 rounded-xl border border-white/10 bg-[#0a0a0a] text-xs sm:text-sm text-white focus:outline-hidden focus:border-[#c5a059]"
            />
            <button
              type="submit"
              disabled={loading || !inputVal.trim()}
              className="p-2.5 sm:px-4 sm:py-2.5 rounded-xl bg-[#c5a059] hover:bg-[#d6b26d] text-black font-bold text-xs flex items-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer shrink-0"
            >
              <span className="hidden sm:inline">Send</span>
              <Send className="w-4 h-4" />
            </button>
          </form>

        </div>

      </div>
    </section>
  );
};
