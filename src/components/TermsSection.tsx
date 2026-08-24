import React from 'react';
import { TERMS_AND_CONDITIONS } from '../data/solarData';
import {
  Banknote,
  Clock,
  Percent,
  CheckCircle2,
  UserCheck,
  ArrowLeftRight,
  Calendar,
  Network,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

export const TermsSection: React.FC = () => {
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Banknote': return Banknote;
      case 'Clock': return Clock;
      case 'ShieldCheck': return Percent;
      case 'CheckCircle2': return CheckCircle2;
      case 'UserCheck': return UserCheck;
      case 'ArrowLeftRight': return ArrowLeftRight;
      case 'Calendar': return Calendar;
      case 'Network': return Network;
      default: return ShieldCheck;
    }
  };

  return (
    <section id="terms-section" className="py-16 sm:py-24 bg-[#090a0f] text-slate-100 relative border-b border-white/[0.08]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#11141c] border border-[#c5a059]/40 text-[#c5a059] text-xs font-black uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5 text-[#c5a059]" />
            <span>Transparency & Member Guidelines</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black font-heading text-white tracking-tight">
            TERMS & <span className="text-[#c5a059] font-serif-luxury italic font-normal">CONDITIONS</span>
          </h2>

          <p className="text-sm sm:text-base text-slate-300 font-normal">
            Clear, honest policies designed to protect our members and ensure frictionless daily payouts across India.
          </p>
        </div>

        {/* 8 Numbered Rules Grid */}
        <div className="grid sm:grid-cols-2 gap-5 mt-12">
          {TERMS_AND_CONDITIONS.map((rule) => {
            const Icon = getIcon(rule.icon);
            return (
              <div
                key={rule.num}
                className="flex items-start gap-4 p-5 sm:p-6 rounded-2xl bg-[#11141c] border border-white/[0.08] shadow-xs hover:border-[#c5a059]/40 transition-all group"
              >
                {/* Number Badge */}
                <div className="w-11 h-11 rounded-xl bg-[#161b26] border border-[#c5a059]/30 text-[#c5a059] font-black font-heading text-lg flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
                  0{rule.num}
                </div>

                <div className="space-y-1 flex-1">
                  <div className="flex items-center gap-2">
                    <Icon className="w-4 h-4 text-[#c5a059] shrink-0" />
                    <h3 className="text-base font-bold font-heading text-white">
                      {rule.title}
                    </h3>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-normal">
                    {rule.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Slogan Banner */}
        <div className="mt-12 rounded-2xl bg-[#11141c] border border-white/[0.08] text-slate-100 p-6 sm:p-7 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg">
          <div className="flex items-center gap-3">
            <Sparkles className="w-6 h-6 text-[#c5a059] shrink-0" />
            <div>
              <div className="text-sm sm:text-base font-bold text-[#c5a059] uppercase tracking-wide">
                Build Your Network &bull; Grow Your Referral Income
              </div>
              <div className="text-xs text-slate-400">
                100% Zero Deduction &bull; Direct Withdrawals &bull; P2P Friendly
              </div>
            </div>
          </div>

          <div className="text-xs text-[#c5a059] font-mono bg-[#090a0f] px-3.5 py-1.5 rounded-lg border border-white/[0.08]">
            www.solarpowersociety.com
          </div>
        </div>

      </div>
    </section>
  );
};
