import React, { useState } from 'react';
import { REFERRAL_LEVELS, USDT_EXCHANGE_RATE } from '../data/solarData';
import { useWallet } from '../context/WalletContext';
import {
  Users,
  UserPlus,
  Share2,
  Copy,
  Check,
  TrendingUp,
  Award,
  Crown,
  Network,
  DollarSign,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

export const ReferralNetworkSection: React.FC = () => {
  const { user, formatCurrency, teamMembers } = useWallet();

  const [copied, setCopied] = useState(false);
  const [directReferralsCount, setDirectReferralsCount] = useState<number>(5);
  const [avgDepositPerMember, setAvgDepositPerMember] = useState<number>(5000);
  const [duplicationRate, setDuplicationRate] = useState<number>(3);

  const referralUrl = `https://www.solarpowersociety.com/join?ref=${user.memberId}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(referralUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const handleShareWhatsapp = () => {
    const text = encodeURIComponent(`Join SolarPower Society with me! Clean Energy Investment with 5% Daily ROI & guaranteed Fixed Deposits. Get ₹50 Sign-up Bonus instantly: ${referralUrl}`);
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  const handleShareTelegram = () => {
    const text = encodeURIComponent(`Join SolarPower Society! Clean energy investments with 5% daily ROI & 12-level referral commissions. Register here: ${referralUrl}`);
    window.open(`https://t.me/share/url?url=${referralUrl}&text=${text}`, '_blank');
  };

  // 12-Level Network Earnings Simulator Calculation
  const calculateTierEarnings = () => {
    let totalCommission = 0;
    const levelEstimates = [];

    // Level 1: 5%
    const l1Members = directReferralsCount;
    const l1Volume = l1Members * avgDepositPerMember;
    const l1Commission = l1Volume * 0.05;
    totalCommission += l1Commission;
    levelEstimates.push({ level: 1, percent: 5, members: l1Members, volume: l1Volume, commission: l1Commission });

    // Levels 2 to 12: 1% each
    let currentMembers = l1Members;
    for (let lvl = 2; lvl <= 12; lvl++) {
      currentMembers = Math.min(Math.round(currentMembers * duplicationRate), 100000);
      const volume = currentMembers * avgDepositPerMember;
      const commission = volume * 0.01;
      totalCommission += commission;
      levelEstimates.push({ level: lvl, percent: 1, members: currentMembers, volume, commission });
    }

    return { totalCommission, levelEstimates };
  };

  const { totalCommission, levelEstimates } = calculateTierEarnings();

  return (
    <section id="referral-section" className="py-16 sm:py-24 bg-[#090a0f] text-slate-100 relative border-b border-white/[0.08]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#11141c] border border-[#c5a059]/40 text-[#c5a059] text-xs font-black uppercase tracking-wider">
            <Users className="w-3.5 h-3.5 text-[#c5a059]" />
            <span>12-Level Commission Structure</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black font-heading text-white tracking-tight">
            REFERRAL <span className="text-[#c5a059] font-serif-luxury italic font-normal">INCOME</span>
          </h2>

          <div className="inline-block bg-[#11141c] border border-[#c5a059]/40 text-[#c5a059] font-extrabold text-lg sm:text-xl px-6 py-2 rounded-xl shadow-xs">
            Build Your Network &bull; Grow Your Referral Income
          </div>

          <p className="text-sm sm:text-base text-slate-300 font-normal pt-1">
            Earn an instant <strong className="text-[#c5a059] font-bold">5% direct commission on Level 1</strong>, and a consistent <strong className="text-white font-bold">1% on all team deposits across Levels 2 to 12</strong>.
          </p>
        </div>

        {/* Share Your Unique Link Box */}
        <div className="mt-10 max-w-3xl mx-auto rounded-2xl bg-[#11141c] text-slate-100 p-6 sm:p-7 shadow-xl border border-white/[0.08]">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="space-y-1 text-center sm:text-left">
              <span className="text-xs font-bold text-[#c5a059] uppercase tracking-wider">
                Your Sponsor Invite Link
              </span>
              <div className="text-sm font-mono text-slate-300 break-all">
                {referralUrl}
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                onClick={handleCopyLink}
                className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-[#c5a059] hover:bg-[#d6b26d] text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs"
              >
                {copied ? <Check className="w-4 h-4 text-slate-950" /> : <Copy className="w-4 h-4 text-slate-950" />}
                <span>{copied ? 'Copied!' : 'Copy Link'}</span>
              </button>

              <button
                onClick={handleShareWhatsapp}
                className="p-2.5 rounded-xl bg-[#25D366] hover:bg-[#20ba5a] text-white transition-colors cursor-pointer"
                title="Share on WhatsApp"
              >
                <Share2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* 12-Level Hierarchy Breakdown Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 mt-12">
          {REFERRAL_LEVELS.map((lvl) => {
            const isL1 = lvl.level === 1;
            return (
              <div
                key={lvl.level}
                className={`p-4 rounded-xl text-center border transition-all ${
                  isL1
                    ? 'bg-[#161b26] border-[#c5a059] shadow-md shadow-[#c5a059]/10 ring-1 ring-[#c5a059]/30'
                    : 'bg-[#11141c] border-white/[0.08] hover:border-[#c5a059]/30'
                }`}
              >
                <div className={`text-xs font-bold ${isL1 ? 'text-[#c5a059]' : 'text-slate-400'}`}>
                  Level {lvl.level}
                </div>
                <div className={`text-2xl sm:text-3xl font-black font-heading mt-1 ${isL1 ? 'text-[#c5a059]' : 'text-white'}`}>
                  {lvl.percentage}%
                </div>
                <div className="text-[11px] text-slate-400 mt-1">
                  {isL1 ? 'Direct Sponsor' : 'Team Volume'}
                </div>
              </div>
            );
          })}
        </div>

        {/* Network Potential Simulator Card */}
        <div className="mt-12 bg-[#11141c] rounded-2xl border border-white/[0.08] p-6 sm:p-8 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.08] pb-6">
            <div>
              <span className="text-xs font-bold text-[#c5a059] uppercase tracking-wider">
                Interactive Network Calculator
              </span>
              <h3 className="text-xl sm:text-2xl font-black font-heading text-white mt-1">
                Projected 12-Level Team Earnings
              </h3>
            </div>
            <div className="bg-[#161b26] p-3 rounded-xl border border-[#c5a059]/30 text-center sm:text-right">
              <span className="text-[11px] text-slate-400 uppercase font-bold">Total Network Potential</span>
              <div className="text-2xl sm:text-3xl font-black text-[#c5a059]">
                {formatCurrency(totalCommission)}
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-6 my-6">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-2">
                Direct Members (Level 1): <span className="text-[#c5a059]">{directReferralsCount}</span>
              </label>
              <input
                type="range"
                min="1"
                max="20"
                value={directReferralsCount}
                onChange={(e) => setDirectReferralsCount(parseInt(e.target.value))}
                className="w-full h-2 bg-[#090a0f] rounded-lg appearance-none cursor-pointer accent-[#c5a059]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-2">
                Avg. Deposit: <span className="text-[#c5a059]">{formatCurrency(avgDepositPerMember)}</span>
              </label>
              <input
                type="range"
                min="1000"
                max="50000"
                step="1000"
                value={avgDepositPerMember}
                onChange={(e) => setAvgDepositPerMember(parseInt(e.target.value))}
                className="w-full h-2 bg-[#090a0f] rounded-lg appearance-none cursor-pointer accent-[#c5a059]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase mb-2">
                Duplication Factor: <span className="text-[#c5a059]">{duplicationRate}× / Level</span>
              </label>
              <input
                type="range"
                min="2"
                max="5"
                value={duplicationRate}
                onChange={(e) => setDuplicationRate(parseInt(e.target.value))}
                className="w-full h-2 bg-[#090a0f] rounded-lg appearance-none cursor-pointer accent-[#c5a059]"
              />
            </div>
          </div>

          {/* Quick Preview of Level 1-4 Projection */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            {levelEstimates.slice(0, 4).map((lvl) => (
              <div key={lvl.level} className="p-3 bg-[#0d0f15] rounded-xl border border-white/[0.04]">
                <div className="text-[11px] text-slate-400 font-bold">Level {lvl.level} ({lvl.percent}%)</div>
                <div className="text-base font-bold text-white mt-0.5">{formatCurrency(lvl.commission)}</div>
                <div className="text-[10px] text-slate-400">{lvl.members} members</div>
              </div>
            ))}
          </div>

        </div>

      </div>
    </section>
  );
};
