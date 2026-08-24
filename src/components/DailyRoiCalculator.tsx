import React, { useState } from 'react';
import { DAILY_ROI_TIERS, USDT_EXCHANGE_RATE } from '../data/solarData';
import { useWallet } from '../context/WalletContext';
import confetti from 'canvas-confetti';
import {
  TrendingUp,
  Zap,
  Calculator,
  ShieldCheck,
  Award,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Lock,
  Layers,
  Coins,
} from 'lucide-react';

interface DailyRoiCalculatorProps {
  onOpenDepositModal: () => void;
}

export const DailyRoiCalculator: React.FC<DailyRoiCalculatorProps> = ({ onOpenDepositModal }) => {
  const { currency, formatCurrency, user, investInDailyRoi } = useWallet();

  const [selectedTierAmount, setSelectedTierAmount] = useState<number>(5000);
  const [customDays, setCustomDays] = useState<number>(50);
  const [investSuccessMsg, setInvestSuccessMsg] = useState<string | null>(null);
  const [investErrorMsg, setInvestErrorMsg] = useState<string | null>(null);

  const selectedTier = DAILY_ROI_TIERS.find(t => t.amountInr === selectedTierAmount) || DAILY_ROI_TIERS[4];

  // Dynamic daily return calculation (5% daily)
  const dailyReturn = selectedTierAmount * 0.05;

  // Compounding calculation based on slide 8 benchmarks
  const calculateCompounding = (principal: number, days: number): number => {
    const tier = DAILY_ROI_TIERS.find(t => t.amountInr === principal);
    if (tier) {
      if (days === 25) return tier.compounding25DaysInr;
      if (days === 50) return tier.compounding50DaysInr;
      if (days === 100) return tier.compounding100DaysInr;
    }

    if (days <= 25) {
      const factor = 1 + (days / 25) * 1.5;
      return Math.round(principal * factor);
    } else if (days <= 50) {
      const factor50 = 2.5 + ((days - 25) / 25) * 5.5;
      return Math.round(principal * factor50);
    } else {
      const factor100 = 8 + ((days - 50) / 50) * 56;
      return Math.round(principal * factor100);
    }
  };

  const estimatedTotal = calculateCompounding(selectedTierAmount, customDays);

  const handleInvest = (amount: number) => {
    setInvestErrorMsg(null);
    setInvestSuccessMsg(null);

    if (user.mainBalance < amount) {
      setInvestErrorMsg(`Insufficient main wallet balance (₹${user.mainBalance.toLocaleString('en-IN')}). Please deposit ₹${(amount - user.mainBalance).toLocaleString('en-IN')} to activate.`);
      return;
    }

    const success = investInDailyRoi(amount);
    if (success) {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#c5a059', '#eab308', '#22c55e', '#10b981'],
      });
      setInvestSuccessMsg(`Successfully activated 5% Daily ROI Solar Contract of ${formatCurrency(amount)}! Your daily yield of ${formatCurrency(amount * 0.05)} is now generating.`);
      setTimeout(() => setInvestSuccessMsg(null), 6000);
    }
  };

  const formatLakhs = (amountInr: number) => {
    if (currency === 'USDT') {
      const usdt = amountInr / USDT_EXCHANGE_RATE;
      return `${usdt.toLocaleString('en-US', { maximumFractionDigits: 0 })} USDT`;
    }
    if (amountInr >= 10000000) {
      return `₹${(amountInr / 10000000).toFixed(2)} Crore`;
    }
    if (amountInr >= 100000) {
      return `₹${(amountInr / 100000).toFixed(1)} Lakh`;
    }
    return `₹${amountInr.toLocaleString('en-IN')}`;
  };

  return (
    <section id="daily-roi-section" className="py-16 sm:py-24 bg-[#090a0f] text-slate-100 relative border-b border-white/[0.08]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#11141c] border border-[#c5a059]/40 text-[#c5a059] text-xs font-black uppercase tracking-wider">
            <Zap className="w-3.5 h-3.5 text-[#c5a059]" />
            <span>High-Yield Solar Micro-Grid Power Contracts</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black font-heading text-white tracking-tight">
            5% DAILY ROI & <span className="text-[#c5a059] font-serif-luxury italic font-normal">COMPOUNDING</span>
          </h2>

          <div className="inline-block bg-[#11141c] border border-[#c5a059]/40 text-[#c5a059] font-extrabold text-lg sm:text-xl px-6 py-2 rounded-xl shadow-xs">
            Start Small, Grow Big &bull; 5% Daily Cashflow
          </div>

          <p className="text-sm sm:text-base text-slate-300 font-normal pt-1">
            Choose your solar investment tier from <strong className="text-white">₹500 to ₹5,00,000</strong>. Receive 5% daily returns directly in your wallet, compounding over 25, 50, and 100 day cycles.
          </p>
        </div>

        {/* Feedback Messages */}
        {investSuccessMsg && (
          <div className="max-w-2xl mx-auto mt-6 p-4 rounded-xl bg-[#11141c] border border-[#c5a059]/50 text-white text-sm font-semibold flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#c5a059] shrink-0" />
            <span>{investSuccessMsg}</span>
          </div>
        )}

        {investErrorMsg && (
          <div className="max-w-2xl mx-auto mt-6 p-4 rounded-xl bg-[#11141c] border border-amber-500/40 text-amber-200 text-sm font-semibold flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Lock className="w-5 h-5 text-amber-400 shrink-0" />
              <span>{investErrorMsg}</span>
            </div>
            <button
              onClick={onOpenDepositModal}
              className="px-3 py-1.5 rounded-lg bg-[#c5a059] text-slate-950 text-xs font-bold shrink-0 hover:bg-[#d6b26d]"
            >
              Deposit Funds
            </button>
          </div>
        )}

        {/* Interactive Dual-Panel Calculator */}
        <div className="grid lg:grid-cols-12 gap-8 mt-12 items-start">
          
          {/* Left Panel: Tier Selector & Day Slider */}
          <div className="lg:col-span-7 bg-[#11141c] rounded-2xl p-6 sm:p-8 border border-white/[0.08] shadow-xl space-y-6">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
              <div className="flex items-center gap-2.5">
                <Calculator className="w-5 h-5 text-[#c5a059]" />
                <h3 className="text-lg sm:text-xl font-bold font-heading text-white">
                  Interactive Yield Simulator
                </h3>
              </div>
              <span className="text-xs font-bold text-[#c5a059] bg-[#161b26] px-3 py-1 rounded-full border border-[#c5a059]/30">
                5.00% Daily
              </span>
            </div>

            {/* Quick Tier Selection Buttons */}
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2.5">
                Select Investment Tier (₹ INR / USDT)
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {DAILY_ROI_TIERS.map((tier) => {
                  const isSelected = tier.amountInr === selectedTierAmount;
                  return (
                    <button
                      key={tier.amountInr}
                      onClick={() => setSelectedTierAmount(tier.amountInr)}
                      className={`p-2.5 rounded-xl text-center transition-all cursor-pointer border ${
                        isSelected
                          ? 'bg-[#c5a059] text-slate-950 font-black border-[#c5a059] shadow-md shadow-[#c5a059]/20'
                          : 'bg-[#0d0f15] text-slate-300 border-white/[0.06] hover:border-[#c5a059]/40 hover:text-white'
                      }`}
                    >
                      <div className="text-xs font-bold">{formatCurrency(tier.amountInr)}</div>
                      <div className={`text-[10px] mt-0.5 ${isSelected ? 'text-slate-950 font-medium' : 'text-slate-400'}`}>
                        +{formatCurrency(tier.dailyRoiInr)}/d
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Days Slider */}
            <div className="space-y-3 pt-2">
              <div className="flex justify-between items-center text-xs">
                <label className="font-bold text-slate-300 uppercase tracking-wider">
                  Compounding Tenure (Days)
                </label>
                <span className="text-base font-black text-[#c5a059] font-mono">
                  {customDays} Days
                </span>
              </div>

              <input
                type="range"
                min="1"
                max="100"
                value={customDays}
                onChange={(e) => setCustomDays(parseInt(e.target.value))}
                className="w-full h-2 bg-[#090a0f] rounded-lg appearance-none cursor-pointer accent-[#c5a059]"
              />

              {/* Benchmark Milestone Buttons */}
              <div className="grid grid-cols-3 gap-2 pt-1">
                {[
                  { days: 25, label: '25 Days (~2.5×)' },
                  { days: 50, label: '50 Days (~8×)' },
                  { days: 100, label: '100 Days (~64×)' },
                ].map((b) => (
                  <button
                    key={b.days}
                    onClick={() => setCustomDays(b.days)}
                    className={`py-2 px-2 rounded-lg text-xs font-bold transition-all cursor-pointer border ${
                      customDays === b.days
                        ? 'bg-[#161b26] border-[#c5a059] text-[#c5a059]'
                        : 'bg-[#0d0f15] border-white/[0.06] text-slate-400 hover:text-white'
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 1-Click Action to Activate Selected Tier */}
            <div className="pt-2">
              <button
                onClick={() => handleInvest(selectedTierAmount)}
                className="w-full py-4 rounded-xl bg-[#c5a059] hover:bg-[#d6b26d] text-slate-950 font-black text-sm uppercase tracking-wider shadow-lg shadow-[#c5a059]/20 hover:scale-[1.01] transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <span>Activate {formatCurrency(selectedTierAmount)} Solar Contract (5%/Day)</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <div className="text-center mt-2 text-[11px] text-slate-400">
                Available Main Balance: <strong className="text-white">{formatCurrency(user.mainBalance)}</strong>
              </div>
            </div>

          </div>

          {/* Right Panel: Compounding Projected Payout Card */}
          <div className="lg:col-span-5 bg-[#11141c] rounded-2xl p-6 sm:p-8 border border-white/[0.08] shadow-xl text-slate-100 space-y-6">
            <div className="border-b border-white/[0.08] pb-4">
              <span className="text-[11px] font-bold text-[#c5a059] uppercase tracking-wider">
                Official Benchmark Projections
              </span>
              <h3 className="text-xl font-black font-heading text-white mt-0.5">
                Compounding Yield Summary
              </h3>
            </div>

            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-[#090a0f] border border-white/[0.06] flex items-center justify-between">
                <div>
                  <div className="text-xs text-slate-400">Initial Principal</div>
                  <div className="text-xl font-bold text-white mt-0.5">
                    {formatCurrency(selectedTierAmount)}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-400">Daily Payout (5%)</div>
                  <div className="text-xl font-bold text-[#c5a059] mt-0.5">
                    +{formatCurrency(dailyReturn)} / day
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <div className="flex justify-between items-center text-xs p-3 rounded-lg bg-[#0d0f15] border border-white/[0.04]">
                  <span className="text-slate-400">25 Days Cycle Yield</span>
                  <span className="font-bold text-white font-mono">
                    {formatCurrency(selectedTier.compounding25DaysInr)}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs p-3 rounded-lg bg-[#0d0f15] border border-white/[0.04]">
                  <span className="text-slate-400">50 Days Cycle Yield</span>
                  <span className="font-bold text-white font-mono">
                    {formatCurrency(selectedTier.compounding50DaysInr)}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs p-3 rounded-lg bg-[#0d0f15] border border-[#c5a059]/30">
                  <span className="text-slate-300 font-semibold">100 Days Max Cycle</span>
                  <span className="font-black text-[#c5a059] font-mono text-sm">
                    {formatCurrency(selectedTier.compounding100DaysInr)} (64×)
                  </span>
                </div>
              </div>

              {/* Dynamic Day Output based on slider */}
              <div className="p-4 rounded-xl bg-[#161b26] border border-[#c5a059]/40 text-center">
                <div className="text-xs text-slate-300 font-semibold">
                  Estimated Total Return at <span className="text-[#c5a059] font-bold">{customDays} Days</span>
                </div>
                <div className="text-3xl font-black text-white mt-1">
                  {formatCurrency(estimatedTotal)}
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  Re-investment compounding curve calculated for solar installations.
                </div>
              </div>
            </div>

            <div className="pt-2 text-center">
              <button
                onClick={onOpenDepositModal}
                className="text-xs text-[#c5a059] hover:underline font-bold cursor-pointer"
              >
                + Need to add funds? Open Deposit Gateway &rarr;
              </button>
            </div>
          </div>

        </div>

        {/* Official 8-Tier Benchmark Table */}
        <div className="mt-14 bg-[#11141c] rounded-2xl border border-white/[0.08] p-6 sm:p-8 overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
            <div>
              <h3 className="text-lg sm:text-xl font-black font-heading text-white">
                Official 5% Daily ROI & Compounding Master Chart
              </h3>
              <p className="text-xs sm:text-sm text-slate-400">
                All 8 standard tiers with daily yield and benchmark compounding milestones.
              </p>
            </div>
            <span className="text-xs font-mono text-[#c5a059] bg-[#161b26] px-3 py-1 rounded-full border border-[#c5a059]/30 self-start sm:self-auto">
              1 USDT = ₹{USDT_EXCHANGE_RATE}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-white/[0.08] text-slate-400 uppercase text-[11px] tracking-wider">
                  <th className="py-3 px-3">Tier</th>
                  <th className="py-3 px-3">Deposit Amount</th>
                  <th className="py-3 px-3">5% Daily Yield</th>
                  <th className="py-3 px-3">25 Days</th>
                  <th className="py-3 px-3">50 Days</th>
                  <th className="py-3 px-3 text-[#c5a059]">100 Days</th>
                  <th className="py-3 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {DAILY_ROI_TIERS.map((t, idx) => (
                  <tr key={t.amountInr} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-3.5 px-3 font-bold text-[#c5a059]">Tier {idx + 1}</td>
                    <td className="py-3.5 px-3 font-bold text-white">{formatCurrency(t.amountInr)}</td>
                    <td className="py-3.5 px-3 text-emerald-400 font-medium">+{formatCurrency(t.dailyRoiInr)} / day</td>
                    <td className="py-3.5 px-3 text-slate-300 font-mono">{formatCurrency(t.compounding25DaysInr)}</td>
                    <td className="py-3.5 px-3 text-slate-300 font-mono">{formatCurrency(t.compounding50DaysInr)}</td>
                    <td className="py-3.5 px-3 font-black text-[#c5a059] font-mono">{formatLakhs(t.compounding100DaysInr)}</td>
                    <td className="py-3.5 px-3 text-right">
                      <button
                        onClick={() => handleInvest(t.amountInr)}
                        className="px-3 py-1 rounded-lg bg-[#c5a059] hover:bg-[#d6b26d] text-slate-950 font-bold text-xs transition-colors cursor-pointer"
                      >
                        Activate
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </section>
  );
};
