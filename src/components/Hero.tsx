import React from 'react';
import confetti from 'canvas-confetti';
import { useWallet } from '../context/WalletContext';
import {
  Sun,
  Leaf,
  Zap,
  Users2,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  TrendingUp,
  Landmark,
  Award,
  Lock,
} from 'lucide-react';

interface HeroProps {
  onJoinClick: () => void;
  onExploreRoi: () => void;
  onExploreFd: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  onJoinClick,
  onExploreRoi,
  onExploreFd,
}) => {
  const { user, claimSignupBonus, formatCurrency } = useWallet();

  const handleClaimBonus = () => {
    if (!user.hasClaimedSignupBonus) {
      claimSignupBonus();
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#c5a059', '#eab308', '#22c55e', '#10b981'],
      });
    }
  };

  const pillars = [
    {
      icon: Sun,
      title: 'Clean Energy',
      desc: '100% solar micro-grid yield',
    },
    {
      icon: Leaf,
      title: 'Sustainable Solutions',
      desc: 'Homes, farms & businesses',
    },
    {
      icon: Zap,
      title: 'Clean Power',
      desc: '5% Daily ROI compounding',
    },
    {
      icon: Users2,
      title: 'Stronger Together',
      desc: '12-Level team commission',
    },
  ];

  return (
    <section className="relative overflow-hidden bg-[#090a0f] text-slate-100 pt-10 pb-16 lg:pt-16 lg:pb-24 border-b border-white/[0.08]">
      {/* Subtle ambient lighting */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-[#c5a059]/10 rounded-full blur-3xl pointer-events-none animate-pulse-glow" />
      <div className="absolute top-24 right-10 w-80 h-80 bg-emerald-950/20 rounded-full blur-3xl pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          
          {/* Left Column: Heading, Subtitle & CTAs */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            
            {/* Top Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#11141c] border border-[#c5a059]/40 text-[#c5a059] text-xs font-semibold shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-[#c5a059]" />
              <span>India's Leading Clean Energy Investment Network</span>
            </div>

            {/* Main Headline */}
            <div className="space-y-3">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black font-heading tracking-tight text-white leading-tight">
                CLEAN ENERGY <br />
                <span className="text-[#c5a059] font-serif-luxury italic font-normal">
                  FOR A BRIGHTER SOCIETY
                </span>
              </h1>
              <p className="text-base sm:text-lg text-slate-300 max-w-2xl font-normal leading-relaxed">
                Sustainable solar power solutions for homes, farms, and businesses across India.
                Earn <span className="text-white font-semibold">5% daily ROI</span> with compounding or lock guaranteed{' '}
                <span className="text-[#c5a059] font-semibold">300%–600% Fixed Deposit returns</span>.
              </p>
            </div>

            {/* 4 Pillars Mini-Badges */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
              {pillars.map((p, idx) => {
                const Icon = p.icon;
                return (
                  <div
                    key={idx}
                    className="flex flex-col items-center lg:items-start p-3 rounded-xl bg-[#11141c] border border-white/[0.08] hover:border-[#c5a059]/30 transition-colors"
                  >
                    <div className="flex items-center gap-1.5 text-[#c5a059] font-bold text-xs">
                      <Icon className="w-4 h-4 shrink-0 text-[#c5a059]" />
                      <span>{p.title}</span>
                    </div>
                    <span className="text-[11px] text-slate-400 mt-0.5 text-center lg:text-left">{p.desc}</span>
                  </div>
                );
              })}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3.5 pt-2">
              <button
                id="hero-join-today-btn"
                onClick={onJoinClick}
                className="group px-7 py-3.5 rounded-xl bg-[#c5a059] hover:bg-[#d6b26d] text-slate-950 font-black text-sm uppercase tracking-wider shadow-lg shadow-[#c5a059]/20 hover:scale-[1.02] transition-all cursor-pointer flex items-center gap-2.5"
              >
                <span>JOIN TODAY</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              {/* Instant ₹50 Sign-up Bonus Claim Card */}
              {!user.hasClaimedSignupBonus ? (
                <button
                  onClick={handleClaimBonus}
                  className="px-5 py-3.5 rounded-xl bg-[#161b26] text-[#c5a059] border border-[#c5a059]/50 font-bold text-sm shadow-md hover:bg-[#1f2636] transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-[#c5a059]" />
                  <span>Claim ₹50 Sign-Up Bonus</span>
                </button>
              ) : (
                <div className="px-4 py-3 rounded-xl bg-[#11141c] border border-[#c5a059]/40 text-[#c5a059] text-xs font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#c5a059] shrink-0" />
                  <span>Welcome Bonus ₹50 Active in Wallet</span>
                </div>
              )}
            </div>

            {/* Quick Guarantees Ribbon */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-5 text-xs text-slate-400 pt-2">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#c5a059]" />
                <span>Zero TDS & 0% Admin Fee</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Award className="w-4 h-4 text-[#c5a059]" />
                <span>Min. Withdrawal ₹300 / 3 USDT</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Leaf className="w-4 h-4 text-[#c5a059]" />
                <span>100% Green Energy Backed</span>
              </div>
            </div>

          </div>

          {/* Right Column: Visual Solar Card & Live Return Calculator Preview */}
          <div className="lg:col-span-5">
            <div className="relative rounded-2xl bg-[#11141c] p-6 sm:p-7 shadow-2xl text-slate-100 border border-white/[0.08]">
              
              {/* Card Header */}
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
                <div>
                  <div className="text-[11px] font-bold tracking-wider text-[#c5a059] uppercase">
                    Clean Energy Yield Engine
                  </div>
                  <h2 className="text-xl font-black font-heading text-white">
                    5% Daily ROI & Fixed Deposits
                  </h2>
                </div>
                <div className="w-10 h-10 rounded-full bg-[#161b26] border border-[#c5a059]/30 flex items-center justify-center text-[#c5a059] font-bold">
                  <Sun className="w-5 h-5 animate-sun-spin-slow text-[#c5a059]" />
                </div>
              </div>

              {/* Highlights Comparison Grid */}
              <div className="grid grid-cols-2 gap-3 my-4">
                <div className="p-3.5 rounded-xl bg-[#0d0f15] border border-white/[0.06]">
                  <div className="text-xs text-slate-400 font-semibold flex items-center gap-1">
                    <TrendingUp className="w-3.5 h-3.5 text-[#c5a059]" />
                    <span>Daily ROI Plan</span>
                  </div>
                  <div className="text-2xl font-black text-white mt-1">5% / Day</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Compounding in 25, 50, 100 days</div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#0d0f15] border border-white/[0.06]">
                  <div className="text-xs text-slate-400 font-semibold flex items-center gap-1">
                    <Landmark className="w-3.5 h-3.5 text-[#c5a059]" />
                    <span>Fixed Deposit (FD)</span>
                  </div>
                  <div className="text-2xl font-black text-[#c5a059] mt-1">300% - 600%</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Guaranteed 150 & 240 day plans</div>
                </div>
              </div>

              {/* Sample calculation preview */}
              <div className="bg-[#090a0f] text-slate-200 rounded-xl p-4 space-y-2.5 border border-white/[0.06]">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Sample Investment</span>
                  <span className="font-bold text-white">₹10,000 (≈ 111.11 USDT)</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Daily Payout (5%)</span>
                  <span className="font-bold text-[#c5a059]">₹500 / Day</span>
                </div>
                <div className="flex justify-between items-center text-xs border-t border-white/[0.08] pt-2">
                  <span className="text-slate-400">50 Days Compounding</span>
                  <span className="font-extrabold text-white">₹80,000</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">100 Days Compounding</span>
                  <span className="font-black text-[#c5a059] text-sm">₹6,40,000 (64×)</span>
                </div>
              </div>

              {/* Card Action Buttons */}
              <div className="grid grid-cols-2 gap-2.5 mt-4">
                <button
                  onClick={onExploreRoi}
                  className="py-2.5 px-3 rounded-xl bg-[#c5a059] hover:bg-[#d6b26d] text-slate-950 font-bold text-xs text-center transition-colors cursor-pointer"
                >
                  Explore 5% ROI
                </button>
                <button
                  onClick={onExploreFd}
                  className="py-2.5 px-3 rounded-xl bg-[#161b26] hover:bg-[#1f2636] text-slate-200 font-bold text-xs text-center transition-colors border border-white/[0.08] cursor-pointer"
                >
                  Explore FD Plans
                </button>
              </div>

              <div className="mt-3 text-center">
                <span className="text-[11px] text-slate-400">
                  Official Portal: <strong className="text-[#c5a059]">www.solarpowersociety.com</strong>
                </span>
              </div>

            </div>
          </div>

        </div>

        {/* Live Ecosystem Statistics Strip */}
        <div className="mt-12 pt-8 border-t border-white/[0.08] grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 text-center">
          <div className="p-4 bg-[#11141c] rounded-xl border border-white/[0.06]">
            <div className="text-2xl sm:text-3xl font-black font-heading text-white">₹42.5 Lakh+</div>
            <div className="text-xs sm:text-sm text-[#c5a059] mt-1 font-medium">Daily Returns Paid</div>
          </div>
          <div className="p-4 bg-[#11141c] rounded-xl border border-white/[0.06]">
            <div className="text-2xl sm:text-3xl font-black font-heading text-white">28,450+</div>
            <div className="text-xs sm:text-sm text-[#c5a059] mt-1 font-medium">Active Community Investors</div>
          </div>
          <div className="p-4 bg-[#11141c] rounded-xl border border-white/[0.06]">
            <div className="text-2xl sm:text-3xl font-black font-heading text-white">14.8 MW</div>
            <div className="text-xs sm:text-sm text-[#c5a059] mt-1 font-medium">Solar Plant Capacity</div>
          </div>
          <div className="p-4 bg-[#11141c] rounded-xl border border-white/[0.06]">
            <div className="text-2xl sm:text-3xl font-black font-heading text-white">35,000+ Tons</div>
            <div className="text-xs sm:text-sm text-[#c5a059] mt-1 font-medium">CO₂ Offset Across India</div>
          </div>
        </div>

      </div>
    </section>
  );
};
