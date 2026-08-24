import React from 'react';
import { WHY_CHOOSE_US } from '../data/solarData';
import {
  UserPlus,
  Wallet,
  ShoppingBag,
  Share2,
  ShieldCheck,
  CheckCircle2,
  Headphones,
  Sparkles,
  TrendingUp,
  Users,
  Coins,
  ArrowRight,
  Shield,
  Clock,
  Ban,
  Percent,
} from 'lucide-react';

interface HowItWorksProps {
  onStartEarning: () => void;
}

export const HowItWorks: React.FC<HowItWorksProps> = ({ onStartEarning }) => {
  const steps = [
    {
      num: '1',
      title: 'Create your account',
      desc: 'Register with basic details and get ₹50 sign-up bonus instantly credited to your wallet.',
      icon: UserPlus,
      highlight: '₹50 Signup Bonus',
    },
    {
      num: '2',
      title: 'Deposit funds',
      desc: 'Add money to your wallet in INR (UPI / NetBanking) or USDT (BEP-20) from ₹200 / 2 USDT.',
      icon: Wallet,
      highlight: 'Min ₹200 / 2 USDT',
    },
    {
      num: '3',
      title: 'Invest in products or FD',
      desc: 'Choose an investment product (5% daily ROI) or Fixed Deposit (150 / 240 days) to earn guaranteed returns.',
      icon: ShoppingBag,
      highlight: '5% Daily or 600% FD',
    },
    {
      num: '4',
      title: 'Refer & earn',
      desc: 'Share your unique sponsor link and earn handsome commissions across 12 referral levels.',
      icon: Share2,
      highlight: '12-Level Network',
    },
  ];

  const safeHandsPromises = [
    { text: '100% secure & transparent system', icon: ShieldCheck },
    { text: 'Daily payouts with fixed practicality', icon: Clock },
    { text: '24/7 support for every member', icon: Headphones },
    { text: 'Zero hidden charges, zero TDS deductions', icon: Percent },
    { text: 'No goal or target, no monthly login block', icon: Ban },
    { text: 'Minimum withdrawal ₹300 / 3 USDT (BEP-20)', icon: CheckCircle2 },
  ];

  return (
    <section className="py-16 sm:py-24 bg-[#090a0f] text-slate-100 relative border-b border-white/[0.08]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section 1: How it Works */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-xs font-black tracking-widest text-[#c5a059] uppercase bg-[#11141c] px-3.5 py-1 rounded-full border border-[#c5a059]/40">
            Simple 4-Step Process
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black font-heading text-white tracking-tight">
            HOW <span className="text-[#c5a059] font-serif-luxury italic font-normal">SOLARPOWERSOCIETY</span> WORKS
          </h2>
          <p className="text-base sm:text-lg text-slate-300 font-normal">
            Four simple steps to start earning daily returns in INR & USDT — no jargon, no hidden fees.
          </p>
        </div>

        {/* 4 Steps Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div
                key={idx}
                className="relative rounded-2xl bg-[#11141c] p-6 border border-white/[0.08] hover:border-[#c5a059]/40 transition-all flex flex-col justify-between group shadow-xs"
              >
                {/* Step Number Tag */}
                <div className="flex items-center justify-between mb-4">
                  <div className="w-11 h-11 rounded-xl bg-[#161b26] text-[#c5a059] border border-[#c5a059]/30 flex items-center justify-center group-hover:bg-[#c5a059] group-hover:text-slate-950 transition-colors">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xl font-black font-heading text-slate-400 group-hover:text-[#c5a059]">
                    0{step.num}
                  </span>
                </div>

                <div className="space-y-2 mb-4">
                  <h3 className="text-lg font-bold font-heading text-white">
                    {step.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-normal">
                    {step.desc}
                  </p>
                </div>

                <div className="pt-3 border-t border-white/[0.06]">
                  <span className="text-[11px] font-bold text-[#c5a059] bg-[#161b26] px-2.5 py-1 rounded-full border border-[#c5a059]/30">
                    {step.highlight}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Section 2: Why Choose Us */}
        <div className="mt-20 pt-16 border-t border-white/[0.08]">
          <div className="text-center max-w-3xl mx-auto space-y-3 mb-12">
            <span className="text-xs font-black tracking-widest text-[#c5a059] uppercase bg-[#11141c] px-3.5 py-1 rounded-full border border-[#c5a059]/40">
              Our Core Strengths
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black font-heading text-white tracking-tight">
              WHY CHOOSE <span className="text-[#c5a059] font-serif-luxury italic font-normal">US</span>
            </h2>
            <p className="text-base sm:text-lg text-slate-300 font-normal">
              Built on trust, speed, and real solar energy generation.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {WHY_CHOOSE_US.map((item, idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-[#11141c] p-6 border border-white/[0.08] hover:border-[#c5a059]/40 transition-all flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-[#161b26] border border-[#c5a059]/30 flex items-center justify-center text-[#c5a059]">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold font-heading text-white">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-normal">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section 3: Safe Hands Promises */}
        <div className="mt-14 rounded-2xl bg-[#11141c] p-7 sm:p-9 border border-white/[0.08]">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <h3 className="text-2xl font-black font-heading text-white">
              You Are In <span className="text-[#c5a059] font-serif-luxury italic font-normal">Safe Hands</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 font-normal">
              Our solemn commitments to all investors across India.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {safeHandsPromises.map((p, i) => {
              const Icon = p.icon;
              return (
                <div
                  key={i}
                  className="flex items-center gap-3 p-3.5 rounded-xl bg-[#090a0f] border border-white/[0.06]"
                >
                  <div className="w-8 h-8 rounded-lg bg-[#161b26] flex items-center justify-center text-[#c5a059] shrink-0 border border-[#c5a059]/20">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-xs sm:text-sm font-semibold text-slate-200">{p.text}</span>
                </div>
              );
            })}
          </div>

          <div className="mt-8 text-center">
            <button
              onClick={onStartEarning}
              className="px-8 py-3.5 rounded-xl bg-[#c5a059] hover:bg-[#d6b26d] text-slate-950 font-black text-sm uppercase tracking-wider shadow-lg shadow-[#c5a059]/20 transition-all cursor-pointer inline-flex items-center gap-2"
            >
              <span>Get Started Now</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>
    </section>
  );
};
