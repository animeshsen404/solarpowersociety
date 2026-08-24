import React from 'react';
import { SolarLogo } from './SolarLogo';
import {
  ShieldCheck,
  Zap,
  Mail,
  Phone,
  MapPin,
  Clock,
  ArrowRight,
  Sparkles,
  Award,
  Leaf,
  Globe2,
} from 'lucide-react';

interface FooterProps {
  onNavigate: (tabId: string) => void;
  onOpenDeposit: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onOpenDeposit }) => {
  return (
    <footer className="bg-[#07080b] text-slate-300 border-t border-white/[0.08]">
      {/* Top Value Banner */}
      <div className="border-b border-white/[0.08] bg-[#0c0e14] py-10 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          <div className="space-y-1">
            <div className="text-xs font-bold text-[#c5a059] uppercase tracking-wider flex items-center justify-center md:justify-start gap-1.5">
              <Leaf className="w-4 h-4 text-[#c5a059]" />
              <span>Clean Energy Ecosystem</span>
            </div>
            <h3 className="text-2xl font-black font-heading text-white">
              Start Earning 5% Daily Solar Yields Today
            </h3>
            <p className="text-xs sm:text-sm text-slate-400">
              Join over 28,450+ investors generating regular cashflow across India.
            </p>
          </div>

          <button
            onClick={onOpenDeposit}
            className="px-7 py-3.5 rounded-xl bg-[#c5a059] hover:bg-[#d6b26d] text-slate-950 font-black text-sm uppercase tracking-wider shadow-lg shadow-[#c5a059]/20 transition-all cursor-pointer shrink-0 flex items-center gap-2"
          >
            <span>Deposit & Start Earning</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-10">
          
          {/* Column 1: Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="cursor-pointer" onClick={() => onNavigate('overview')}>
              <SolarLogo size="md" />
            </div>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-normal">
              SolarPowerSociety empowers Indian families, farms, and businesses through decentralized clean energy investments. Daily 5% ROI, guaranteed Fixed Deposits, and a 12-level referral structure.
            </p>
            <div className="flex items-center gap-4 text-xs text-slate-400 pt-1">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#c5a059]" />
                <span>Zero TDS</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Award className="w-4 h-4 text-[#c5a059]" />
                <span>0% Admin Fee</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#c5a059]" />
                <span>11 AM - 2 PM Payouts</span>
              </div>
            </div>
          </div>

          {/* Column 2: Investment Plans */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold font-heading text-white uppercase tracking-wider">
              Investment Plans
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <button onClick={() => onNavigate('daily-roi')} className="hover:text-[#c5a059] transition-colors cursor-pointer">
                  5% Daily ROI Yields
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('daily-roi')} className="hover:text-[#c5a059] transition-colors cursor-pointer">
                  Compounding Simulator
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('fixed-deposit')} className="hover:text-[#c5a059] transition-colors cursor-pointer">
                  150-Day FD (300% Total)
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('fixed-deposit')} className="hover:text-[#c5a059] transition-colors cursor-pointer">
                  240-Day FD (600% Total)
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('income-streams')} className="hover:text-[#c5a059] transition-colors cursor-pointer">
                  8 Types of Income
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Member Portal */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold font-heading text-white uppercase tracking-wider">
              Member Portal
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <button onClick={() => onNavigate('dashboard')} className="hover:text-[#c5a059] transition-colors cursor-pointer">
                  My Wallet & Ledger
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('referral')} className="hover:text-[#c5a059] transition-colors cursor-pointer">
                  12-Level Team Network
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('advisor')} className="hover:text-[#c5a059] transition-colors cursor-pointer">
                  Solar AI Advisor
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('terms')} className="hover:text-[#c5a059] transition-colors cursor-pointer">
                  Rules & Withdrawal Terms
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('admin')} className="hover:text-[#c5a059] transition-colors cursor-pointer">
                  Admin Payment Desk
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Official Contact */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold font-heading text-white uppercase tracking-wider">
              Official Contact
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li className="flex items-center gap-2">
                <Globe2 className="w-4 h-4 text-[#c5a059] shrink-0" />
                <span className="text-white font-mono">www.solarpowersociety.com</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#c5a059] shrink-0" />
                <span>support@solarpowersociety.com</span>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#c5a059] shrink-0" />
                <span>Connaught Place, New Delhi, India</span>
              </li>
              <li className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#c5a059] shrink-0" />
                <span>24/7 Member Helpdesk</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Legal & Copyright */}
        <div className="mt-12 pt-8 border-t border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div>
            &copy; {new Date().getFullYear()} SolarPower Society. All rights reserved. Registered Clean Energy Enterprise.
          </div>
          <div className="flex items-center gap-4 text-[11px]">
            <span>100% Zero TDS</span>
            <span>&bull;</span>
            <span>0% Admin Deduction</span>
            <span>&bull;</span>
            <span className="text-[#c5a059]">Verified Production System</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
