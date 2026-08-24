import React from 'react';
import {
  ShieldCheck,
  Zap,
  Users,
  Lightbulb,
  Mountain,
  Target,
  Sparkles,
  ArrowRight,
  Sun,
  Leaf,
  Globe2,
} from 'lucide-react';

interface AboutSectionProps {
  onStartEarning: () => void;
}

export const AboutSection: React.FC<AboutSectionProps> = ({ onStartEarning }) => {
  const values = [
    {
      title: 'Trust',
      desc: 'Every transaction is transparent, verifiable in SQL ledger, and accountable.',
      icon: ShieldCheck,
    },
    {
      title: 'Simplicity',
      desc: 'No jargon. No hidden fees. Just clear plans and 5% daily payouts.',
      icon: Zap,
    },
    {
      title: 'Community',
      desc: 'A thriving network of clean energy investors growing together across 12 levels.',
      icon: Users,
    },
    {
      title: 'Innovation',
      desc: 'Modern fintech infrastructure supporting instant INR UPI and USDT BEP-20.',
      icon: Lightbulb,
    },
  ];

  return (
    <section id="about-section" className="py-16 sm:py-20 bg-[#0c0e14] text-slate-100 relative border-b border-white/[0.08]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#11141c] border border-[#c5a059]/40 text-[#c5a059] text-xs font-bold uppercase tracking-wider">
            <Sun className="w-3.5 h-3.5 text-[#c5a059]" />
            <span>Clean Energy For A Brighter Future</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black font-heading text-white tracking-tight">
            ABOUT <span className="text-[#c5a059] font-serif-luxury italic font-normal">SOLAR POWER SOCIETY</span>
          </h2>

          <div className="inline-block bg-[#11141c] border border-[#c5a059]/40 text-[#c5a059] font-bold text-sm sm:text-base px-6 py-2 rounded-full shadow-xs">
            Your trust, our priority.
          </div>

          <p className="text-base sm:text-lg text-slate-300 font-normal leading-relaxed pt-2">
            SolarPower Society is on a mission to make clean energy micro-grid investing <span className="text-white font-semibold">simple, transparent, and rewarding</span> for every Indian. From <span className="text-[#c5a059] font-semibold">₹500 to ₹5,00,000</span>, everyone deserves financial growth backed by green power generation.
          </p>
        </div>

        {/* 4 Values Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-12">
          {values.map((v, i) => {
            const Icon = v.icon;
            return (
              <div
                key={i}
                className="group relative rounded-2xl bg-[#11141c] p-6 sm:p-7 border border-white/[0.08] hover:border-[#c5a059]/40 transition-all text-center flex flex-col items-center shadow-xs"
              >
                <div className="w-13 h-13 rounded-2xl bg-[#161b26] border border-[#c5a059]/30 flex items-center justify-center mb-4 transition-transform group-hover:scale-105">
                  <Icon className="w-6 h-6 text-[#c5a059]" />
                </div>
                <h3 className="text-lg font-bold font-heading text-white mb-2">
                  {v.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                  {v.desc}
                </p>
              </div>
            );
          })}
        </div>

        {/* Vision & Mission Cards */}
        <div className="grid md:grid-cols-2 gap-6 mt-10">
          {/* Mission Card */}
          <div className="rounded-2xl bg-[#11141c] p-7 sm:p-8 border border-white/[0.08] relative overflow-hidden flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#161b26] border border-[#c5a059]/30 flex items-center justify-center text-[#c5a059]">
                  <Target className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-bold text-[#c5a059] uppercase tracking-wider">Strategic Mission</span>
                  <h3 className="text-2xl font-black font-heading text-white">Our Mission</h3>
                </div>
              </div>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
                To democratize solar power generation by establishing decentralized micro-grids funded by community investors. We transform solar kilowatt yields into regular daily cashflows, giving every participant access to steady wealth.
              </p>
            </div>
            <div className="pt-6 mt-4 border-t border-white/[0.08] flex items-center justify-between text-xs text-slate-400">
              <span>Goal: 100 MW Clean Grid by 2028</span>
              <span className="text-[#c5a059] font-bold">100% Green Energy</span>
            </div>
          </div>

          {/* Vision Card */}
          <div className="rounded-2xl bg-[#11141c] p-7 sm:p-8 border border-white/[0.08] relative overflow-hidden flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#161b26] border border-[#c5a059]/30 flex items-center justify-center text-[#c5a059]">
                  <Mountain className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-bold text-[#c5a059] uppercase tracking-wider">Future Horizon</span>
                  <h3 className="text-2xl font-black font-heading text-white">Our Vision</h3>
                </div>
              </div>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
                To become India's most trusted decentralized renewable power investment ecosystem. We bridge clean climate action with reliable financial security, empowering over 5,00,000 families across the nation.
              </p>
            </div>
            <div className="pt-6 mt-4 border-t border-white/[0.08] flex items-center justify-between text-xs text-slate-400">
              <span>Empowering 5,00,000+ Members</span>
              <span className="text-[#c5a059] font-bold">Zero Carbon Footprint</span>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};
