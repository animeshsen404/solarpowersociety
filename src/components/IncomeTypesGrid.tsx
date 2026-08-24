import React, { useState } from 'react';
import { INCOME_TYPES } from '../data/solarData';
import {
  Gift,
  TrendingUp,
  Landmark,
  UserPlus,
  Users,
  Crown,
  Repeat,
  Wallet,
  CheckCircle2,
  Sparkles,
  ArrowRight,
} from 'lucide-react';

interface IncomeTypesGridProps {
  onNavigateToRoi: () => void;
  onNavigateToFd: () => void;
  onNavigateToReferral: () => void;
}

export const IncomeTypesGrid: React.FC<IncomeTypesGridProps> = ({
  onNavigateToRoi,
  onNavigateToFd,
  onNavigateToReferral,
}) => {
  const [selectedIncome, setSelectedIncome] = useState<number | null>(null);

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Gift': return Gift;
      case 'TrendingUp': return TrendingUp;
      case 'Landmark': return Landmark;
      case 'UserPlus': return UserPlus;
      case 'Users': return Users;
      case 'Crown': return Crown;
      case 'Repeat': return Repeat;
      case 'Wallet': return Wallet;
      default: return Sparkles;
    }
  };

  return (
    <section className="py-16 sm:py-24 bg-[#0c0e14] text-slate-100 relative border-b border-white/[0.08]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#11141c] border border-[#c5a059]/40 text-[#c5a059] text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-[#c5a059]" />
            <span>Diversified Earning Ecosystem</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black font-heading text-white tracking-tight">
            TYPES OF <span className="text-[#c5a059] font-serif-luxury italic font-normal">INCOME</span>
          </h2>

          <p className="text-base sm:text-lg text-slate-300 font-normal">
            SolarPower Society offers <span className="text-white font-semibold">8 distinct income channels</span> designed to maximize daily yields, referral compounding, and long-term wealth.
          </p>
        </div>

        {/* 8 Income Streams Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-12">
          {INCOME_TYPES.map((item) => {
            const Icon = getIcon(item.icon);
            const isSelected = selectedIncome === item.id;

            return (
              <div
                key={item.id}
                onClick={() => setSelectedIncome(isSelected ? null : item.id)}
                className={`relative rounded-2xl bg-[#11141c] p-6 border transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'border-[#c5a059] ring-2 ring-[#c5a059]/30 shadow-xl bg-[#161b26]'
                    : 'border-white/[0.08] hover:border-[#c5a059]/40 shadow-xs hover:shadow-md'
                }`}
              >
                <div>
                  {/* Top stream number & badge */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-[#161b26] border border-[#c5a059]/40 text-[#c5a059] font-black font-heading text-base flex items-center justify-center shadow-xs">
                      0{item.id}
                    </div>
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#0d0f15] text-[#c5a059] border border-[#c5a059]/30">
                      {item.badge}
                    </span>
                  </div>

                  {/* Icon & Title */}
                  <div className="flex items-center gap-2.5 mb-2">
                    <div className="p-1.5 rounded-lg bg-[#161b26] text-[#c5a059] border border-white/[0.04]">
                      <Icon className="w-4 h-4 text-[#c5a059]" />
                    </div>
                    <h3 className="text-base font-bold font-heading text-white leading-snug">
                      {item.title}
                    </h3>
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed mb-3">
                    {item.subtitle}
                  </p>
                </div>

                {/* Details Accordion / Key Feature */}
                <div className="pt-3 border-t border-white/[0.06] text-xs">
                  {item.details && item.details[0] && (
                    <div className="flex items-center gap-1.5 text-emerald-400 font-semibold mb-2">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{item.details[0]}</span>
                    </div>
                  )}

                  {item.id === 2 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onNavigateToRoi();
                      }}
                      className="w-full py-2 rounded-lg bg-[#c5a059]/15 hover:bg-[#c5a059] text-[#c5a059] hover:text-slate-950 font-bold text-xs transition-colors flex items-center justify-center gap-1"
                    >
                      <span>Explore 5% ROI</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  )}

                  {item.id === 3 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onNavigateToFd();
                      }}
                      className="w-full py-2 rounded-lg bg-[#c5a059]/15 hover:bg-[#c5a059] text-[#c5a059] hover:text-slate-950 font-bold text-xs transition-colors flex items-center justify-center gap-1"
                    >
                      <span>Explore FD Plans</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  )}

                  {(item.id === 4 || item.id === 5) && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onNavigateToReferral();
                      }}
                      className="w-full py-2 rounded-lg bg-[#c5a059]/15 hover:bg-[#c5a059] text-[#c5a059] hover:text-slate-950 font-bold text-xs transition-colors flex items-center justify-center gap-1"
                    >
                      <span>12-Level Network</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
