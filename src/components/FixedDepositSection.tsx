import React, { useState } from 'react';
import { FD_PLANS } from '../data/solarData';
import { useWallet } from '../context/WalletContext';
import confetti from 'canvas-confetti';
import {
  Landmark,
  Calendar,
  Sparkles,
  CheckCircle2,
  Lock,
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  Award,
} from 'lucide-react';

interface FixedDepositSectionProps {
  onOpenDepositModal: () => void;
}

export const FixedDepositSection: React.FC<FixedDepositSectionProps> = ({ onOpenDepositModal }) => {
  const { currency, formatCurrency, user, investInFd } = useWallet();

  const [selectedTerm, setSelectedTerm] = useState<150 | 240>(150);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleBookFd = (planId: string, term: 150 | 240, planNumber: number, price: number) => {
    setErrorMessage(null);
    setSuccessMessage(null);

    if (user.mainBalance < price) {
      setErrorMessage(`Insufficient main wallet balance (₹${user.mainBalance.toLocaleString('en-IN')}). Please deposit ₹${(price - user.mainBalance).toLocaleString('en-IN')} to book FD Plan ${planNumber}.`);
      return;
    }

    const success = investInFd(planId, term);
    if (success) {
      confetti({
        particleCount: 90,
        spread: 70,
        origin: { y: 0.65 },
        colors: ['#c5a059', '#eab308', '#22c55e', '#059669'],
      });
      setSuccessMessage(`Solar Fixed Deposit Plan ${planNumber} (${term} Days) booked successfully! Your guaranteed ${term === 150 ? '300%' : '600%'} return schedule is now active in your dashboard.`);
      setTimeout(() => setSuccessMessage(null), 6000);
    }
  };

  return (
    <section id="fixed-deposit-section" className="py-16 sm:py-24 bg-[#0c0e14] text-slate-100 relative border-b border-white/[0.08]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#11141c] border border-[#c5a059]/40 text-[#c5a059] text-xs font-black uppercase tracking-wider">
            <Landmark className="w-3.5 h-3.5 text-[#c5a059]" />
            <span>Guaranteed Capital & Return Tenure</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black font-heading text-white tracking-tight">
            FIXED DEPOSIT <span className="text-[#c5a059] font-serif-luxury italic font-normal">(FD) PLAN</span>
          </h2>

          <div className="inline-block bg-[#11141c] border border-[#c5a059]/40 text-[#c5a059] font-extrabold text-lg sm:text-xl px-6 py-2 rounded-xl shadow-xs">
            Choose Your Plan & Grow Your Returns
          </div>

          <p className="text-sm sm:text-base text-slate-300 font-normal pt-1">
            Lock solar power equipment capital for guaranteed disbursements. Choose between <strong className="text-white">150 Days (300% Total)</strong> or <strong className="text-[#c5a059]">240 Days (600% Total)</strong>.
          </p>
        </div>

        {/* Feedback Messages */}
        {successMessage && (
          <div className="max-w-2xl mx-auto mt-6 p-4 rounded-xl bg-[#11141c] border border-[#c5a059]/50 text-white text-sm font-semibold flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#c5a059] shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div className="max-w-2xl mx-auto mt-6 p-4 rounded-xl bg-[#11141c] border border-amber-500/40 text-amber-200 text-sm font-semibold flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Lock className="w-5 h-5 text-amber-400 shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <button
              onClick={onOpenDepositModal}
              className="px-3 py-1.5 rounded-lg bg-[#c5a059] text-slate-950 text-xs font-bold shrink-0 hover:bg-[#d6b26d]"
            >
              Deposit Funds
            </button>
          </div>
        )}

        {/* Duration Tab Switcher */}
        <div className="flex justify-center mt-10">
          <div className="inline-flex bg-[#11141c] p-1.5 rounded-2xl border border-white/[0.08] shadow-inner">
            <button
              onClick={() => setSelectedTerm(150)}
              className={`px-6 sm:px-8 py-3 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-2 ${
                selectedTerm === 150
                  ? 'bg-[#c5a059] text-slate-950 font-black shadow-md shadow-[#c5a059]/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>150 Days Tenure</span>
              <span className={`text-[10px] px-2 py-0.5 rounded-full ${selectedTerm === 150 ? 'bg-slate-950/20 text-slate-950 font-black' : 'bg-[#161b26] text-[#c5a059]'}`}>
                300% Return
              </span>
            </button>

            <button
              onClick={() => setSelectedTerm(240)}
              className={`px-6 sm:px-8 py-3 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-2 ${
                selectedTerm === 240
                  ? 'bg-[#c5a059] text-slate-950 font-black shadow-md shadow-[#c5a059]/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>240 Days Tenure</span>
              <span className={`text-[10px] px-2 py-0.5 rounded-full ${selectedTerm === 240 ? 'bg-slate-950/20 text-slate-950 font-black' : 'bg-[#161b26] text-[#c5a059]'}`}>
                600% Return
              </span>
            </button>
          </div>
        </div>

        {/* 8 Plan Cards Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-10">
          {FD_PLANS.map((plan) => {
            const is150 = selectedTerm === 150;
            const termData = is150 ? plan.term150 : plan.term240;
            const totalReturn = termData.totalInr;
            const dailyReturn = termData.dailyInr;
            const multiplier = is150 ? '3× (300%)' : '6× (600%)';

            return (
              <div
                key={plan.id}
                className="group relative rounded-2xl bg-[#11141c] p-6 border border-white/[0.08] hover:border-[#c5a059]/50 transition-all flex flex-col justify-between shadow-xs hover:shadow-xl"
              >
                <div>
                  {/* Plan Number & Badge */}
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-bold text-[#c5a059] uppercase tracking-wider bg-[#161b26] px-3 py-1 rounded-full border border-[#c5a059]/30">
                      Plan {plan.planNumber}
                    </span>
                    <span className="text-xs font-bold text-white bg-[#090a0f] px-2.5 py-1 rounded-lg border border-white/[0.06]">
                      {multiplier}
                    </span>
                  </div>

                  {/* Price */}
                  <div className="mb-4">
                    <div className="text-2xl sm:text-3xl font-black font-heading text-white">
                      {formatCurrency(plan.priceInr)}
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">Fixed Capital Lock</div>
                  </div>

                  {/* Return Breakdown Box */}
                  <div className="space-y-2 py-3 border-y border-white/[0.06] text-xs">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">Daily Payout</span>
                      <span className="font-bold text-emerald-400">+{formatCurrency(dailyReturn)} / d</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">Duration</span>
                      <span className="font-bold text-white">{selectedTerm} Days</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">Total Payout</span>
                      <span className="font-black text-[#c5a059] text-sm">{formatCurrency(totalReturn)}</span>
                    </div>
                  </div>
                </div>

                {/* Book Action Button */}
                <div className="pt-5 mt-2">
                  <button
                    onClick={() => handleBookFd(plan.id, selectedTerm, plan.planNumber, plan.priceInr)}
                    className="w-full py-3 rounded-xl bg-[#161b26] hover:bg-[#c5a059] text-[#c5a059] hover:text-slate-950 font-bold text-xs uppercase tracking-wider border border-[#c5a059]/40 hover:border-[#c5a059] transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-xs"
                  >
                    <span>Book FD {plan.planNumber}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

              </div>
            );
          })}
        </div>

        {/* Bottom Safety & Assurance Ribbon */}
        <div className="mt-12 p-6 rounded-2xl bg-[#11141c] border border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#161b26] border border-[#c5a059]/30 flex items-center justify-center text-[#c5a059] shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-white">Guaranteed Solar Asset Allocation</div>
              <div className="text-xs text-slate-400">Every Fixed Deposit is backed by operational solar panel capacity and power purchase agreements.</div>
            </div>
          </div>
          <button
            onClick={onOpenDepositModal}
            className="px-5 py-2.5 rounded-xl bg-[#c5a059] hover:bg-[#d6b26d] text-slate-950 font-bold text-xs shrink-0 cursor-pointer shadow-xs"
          >
            Deposit Capital &rarr;
          </button>
        </div>

      </div>
    </section>
  );
};
