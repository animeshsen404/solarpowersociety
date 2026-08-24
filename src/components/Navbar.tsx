import React, { useState } from 'react';
import { SolarLogo } from './SolarLogo';
import { useWallet } from '../context/WalletContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  Wallet,
  Clock,
  Menu,
  X,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Landmark,
  Users,
  ShieldCheck,
  Bot,
  LayoutDashboard,
  Building2,
  LogIn,
  LogOut,
  UserCheck,
  Sun,
  Moon,
} from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenDeposit: () => void;
  onOpenWithdraw: () => void;
  onOpenAuth: (mode?: 'login' | 'register') => void;
  onOpenBanking: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onOpenDeposit,
  onOpenWithdraw,
  onOpenAuth,
  onOpenBanking,
}) => {
  const {
    currency,
    setCurrency,
    user,
    formatCurrency,
    isTimeWindowOpen,
    timeWindowOverride,
    setTimeWindowOverride,
  } = useWallet();

  const { firebaseUser, sqlUser, bankingDetails, logout } = useAuth();
  const { theme, isDark, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const totalAvailable = user.mainBalance + user.roiBalance + user.referralBalance;

  const navLinks = [
    { id: 'overview', label: 'Overview' },
    { id: 'daily-roi', label: '5% Daily ROI', icon: TrendingUp },
    { id: 'fixed-deposit', label: 'FD Plans', icon: Landmark },
    { id: 'referral', label: '12-Level Network', icon: Users },
    { id: 'income-streams', label: '8 Incomes' },
    { id: 'terms', label: 'Rules & Terms', icon: ShieldCheck },
    { id: 'admin', label: 'Admin Desk', icon: ShieldCheck },
    { id: 'advisor', label: 'Solar AI', icon: Bot },
  ];

  return (
    <header className={`sticky top-0 z-40 backdrop-blur-md border-b transition-colors duration-200 shadow-md ${
      isDark 
        ? 'bg-[#090a0f]/95 border-white/[0.08]' 
        : 'bg-white/95 border-slate-200'
    }`}>
      {/* Top Notification / Time Window Ribbon */}
      <div className={`border-b text-xs py-1.5 px-4 transition-colors ${
        isDark ? 'bg-[#07080b] border-white/[0.06]' : 'bg-slate-100 border-slate-200'
      }`}>
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-black bg-[#c5a059] text-slate-950 uppercase tracking-wider">
              Official Platform
            </span>
            <span className={`hidden sm:inline ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              Clean Energy For A Brighter Society &bull; PostgreSQL Enterprise Ledger &bull; 5% Daily ROI in INR & USDT
            </span>
            <span className={`sm:hidden ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              5% Daily Returns &bull; 0% TDS
            </span>
          </div>

          <div className="flex items-center gap-3 text-[11px]">
            {/* Withdrawal Window Status */}
            <div className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border ${
              isDark ? 'bg-[#11141c] border-white/[0.08]' : 'bg-white border-slate-300'
            }`}>
              <Clock className="w-3.5 h-3.5 text-[#c5a059]" />
              <span className={isDark ? 'text-slate-400' : 'text-slate-600'}>Withdrawals: 11 AM - 2 PM</span>
              <span className={`w-2 h-2 rounded-full ${isTimeWindowOpen ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
              <span className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                {isTimeWindowOpen ? 'WINDOW OPEN' : 'OPENS AT 11 AM'}
              </span>
            </div>

            {/* Quick IST toggle for demo verification */}
            <button
              onClick={() => setTimeWindowOverride(!timeWindowOverride)}
              className={`text-[10px] underline cursor-pointer ${isDark ? 'text-slate-400 hover:text-[#c5a059]' : 'text-slate-600 hover:text-[#b45309]'}`}
              title="Toggle withdrawal window verification test"
            >
              [{timeWindowOverride ? 'Window Forced: OPEN' : 'Live IST Schedule'}]
            </button>
          </div>
        </div>
      </div>

      {/* Main Nav Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18">
          {/* Brand Logo */}
          <div
            onClick={() => setActiveTab('overview')}
            className="cursor-pointer"
          >
            <SolarLogo size="md" />
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map(link => {
              const isActive = activeTab === link.id;
              const Icon = link.icon;
              return (
                <button
                  key={link.id}
                  onClick={() => setActiveTab(link.id)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    isActive
                      ? isDark 
                        ? 'bg-[#161b26] text-[#c5a059] font-bold border border-[#c5a059]/40 shadow-xs'
                        : 'bg-amber-50 text-amber-900 font-bold border border-amber-300 shadow-xs'
                      : isDark
                        ? 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
                        : 'text-slate-600 hover:text-slate-950 hover:bg-slate-100'
                  }`}
                >
                  {Icon && <Icon className={`w-4 h-4 ${isActive ? 'text-[#c5a059]' : isDark ? 'text-slate-400' : 'text-slate-500'}`} />}
                  {link.label}
                </button>
              );
            })}
          </nav>

          {/* Right Controls: Theme Toggle & Currency Switcher & Auth / Banking / Wallet */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Theme Toggle (Dark vs Light/White) */}
            <button
              id="theme-toggle-btn"
              onClick={toggleTheme}
              className={`p-2 rounded-xl border transition-all cursor-pointer flex items-center justify-center ${
                isDark 
                  ? 'bg-[#11141c] hover:bg-[#161b26] border-white/[0.08] text-amber-400' 
                  : 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-800'
              }`}
              title={isDark ? 'Switch to White (Light) Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle theme mode"
            >
              {isDark ? (
                <Sun className="w-4 h-4 text-amber-400 animate-spin-slow" />
              ) : (
                <Moon className="w-4 h-4 text-slate-700" />
              )}
            </button>

            {/* Currency Selector (INR vs USDT) */}
            <div className={`hidden sm:flex items-center p-0.5 rounded-xl border text-xs font-semibold ${
              isDark ? 'bg-[#11141c] border-white/[0.08]' : 'bg-slate-100 border-slate-300'
            }`}>
              <button
                onClick={() => setCurrency('INR')}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  currency === 'INR'
                    ? 'bg-[#c5a059] text-slate-950 font-bold shadow-xs'
                    : isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                ₹ INR
              </button>
              <button
                onClick={() => setCurrency('USDT')}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  currency === 'USDT'
                    ? 'bg-[#c5a059] text-slate-950 font-bold shadow-xs'
                    : isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                ₮ USDT
              </button>
            </div>

            {/* Banking Details Button */}
            <button
              onClick={onOpenBanking}
              title="View & Update Bank Account / UPI Details"
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer shadow-xs ${
                isDark
                  ? 'bg-[#11141c] hover:bg-[#161b26] text-[#c5a059] border-[#c5a059]/30'
                  : 'bg-white hover:bg-slate-50 text-amber-800 border-amber-300'
              }`}
            >
              <Building2 className="w-4 h-4 text-[#c5a059]" />
              <span className="hidden md:inline">Bank Details</span>
              {bankingDetails?.accountNumber ? (
                <span className="w-2 h-2 rounded-full bg-emerald-500" title="Bank account connected" />
              ) : (
                <span className="w-2 h-2 rounded-full bg-amber-500" title="Bank account setup pending" />
              )}
            </button>

            {/* User Auth Action (Login / Register / Profile) */}
            {firebaseUser ? (
              <div className={`flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-xl border ${
                isDark ? 'bg-[#11141c] border-white/[0.08]' : 'bg-white border-slate-300'
              }`}>
                <div className="flex flex-col text-left text-xs leading-tight">
                  <span className="text-[10px] text-[#c5a059] font-mono font-bold">
                    {sqlUser?.memberId || 'SPS-USER'}
                  </span>
                  <span className={`font-bold truncate max-w-[90px] ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    {sqlUser?.fullName?.split(' ')[0] || firebaseUser.displayName?.split(' ')[0] || 'Member'}
                  </span>
                </div>
                <button
                  onClick={logout}
                  title="Log Out"
                  className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                    isDark ? 'hover:bg-white/10 text-slate-400 hover:text-white' : 'hover:bg-slate-100 text-slate-600 hover:text-slate-950'
                  }`}
                >
                  <LogOut className="w-3.5 h-3.5 text-rose-500" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => onOpenAuth('login')}
                  className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                    isDark 
                      ? 'text-white bg-[#161b26] hover:bg-[#1f2636] border-white/[0.08]' 
                      : 'text-slate-800 bg-white hover:bg-slate-100 border-slate-300'
                  }`}
                >
                  <LogIn className="w-3.5 h-3.5 text-[#c5a059]" />
                  <span>Login</span>
                </button>
                <button
                  onClick={() => onOpenAuth('register')}
                  className="hidden sm:flex px-3.5 py-2 rounded-xl text-xs font-black bg-[#c5a059] hover:bg-[#dfc082] text-slate-950 transition-all cursor-pointer shadow-md items-center gap-1"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>Register (+₹50)</span>
                </button>
              </div>
            )}

            {/* Dashboard / Wallet Quick Trigger */}
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all border cursor-pointer ${
                activeTab === 'dashboard'
                  ? 'bg-[#c5a059] text-slate-950 border-[#c5a059] shadow-md shadow-[#c5a059]/20'
                  : isDark
                    ? 'bg-[#11141c] text-white border-white/[0.08] hover:border-[#c5a059]/50 hover:bg-[#161b26]'
                    : 'bg-white text-slate-900 border-slate-300 hover:border-amber-400 hover:bg-amber-50/50'
              }`}
            >
              <Wallet className={`w-4 h-4 shrink-0 ${activeTab === 'dashboard' ? 'text-slate-950' : 'text-[#c5a059]'}`} />
              <div className="hidden sm:flex flex-col text-left leading-none">
                <span className={`text-[10px] font-medium ${activeTab === 'dashboard' ? 'text-slate-950 font-bold' : isDark ? 'text-[#c5a059]' : 'text-amber-800'}`}>My Balance</span>
                <span className="text-xs font-black">{formatCurrency(totalAvailable)}</span>
              </div>
              <LayoutDashboard className="w-3.5 h-3.5 ml-0.5 opacity-70" />
            </button>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`lg:hidden p-2 rounded-xl cursor-pointer ${
                isDark ? 'text-slate-400 hover:text-white hover:bg-white/5' : 'text-slate-600 hover:text-slate-950 hover:bg-slate-100'
              }`}
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className={`lg:hidden border-b px-4 pt-2 pb-6 space-y-3 shadow-2xl ${
          isDark ? 'bg-[#0c0e14] border-white/[0.08]' : 'bg-white border-slate-200'
        }`}>
          <div className={`grid grid-cols-2 gap-2 pb-3 border-b ${
            isDark ? 'border-white/[0.08]' : 'border-slate-200'
          }`}>
            <button
              onClick={() => {
                onOpenDeposit();
                setMobileMenuOpen(false);
              }}
              className="py-2.5 px-3 rounded-xl bg-[#c5a059] hover:bg-[#d6b26d] text-slate-950 font-bold text-xs text-center cursor-pointer"
            >
              + Deposit Funds
            </button>
            <button
              onClick={() => {
                onOpenWithdraw();
                setMobileMenuOpen(false);
              }}
              className={`py-2.5 px-3 rounded-xl font-bold text-xs text-center border cursor-pointer ${
                isDark 
                  ? 'bg-[#161b26] text-[#c5a059] border-[#c5a059]/30' 
                  : 'bg-amber-50 text-amber-900 border-amber-300'
              }`}
            >
              Withdraw (0% TDS)
            </button>
          </div>

          {/* Mobile Theme & Currency switchers */}
          <div className="flex items-center justify-between py-1">
            <button
              onClick={toggleTheme}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold ${
                isDark ? 'bg-[#11141c] border-white/10 text-amber-400' : 'bg-slate-100 border-slate-300 text-slate-800'
              }`}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              <span>{isDark ? 'Light Theme (White Mode)' : 'Dark Theme'}</span>
            </button>

            <div className={`flex items-center p-0.5 rounded-xl border text-xs font-semibold ${
              isDark ? 'bg-[#11141c] border-white/10' : 'bg-slate-100 border-slate-300'
            }`}>
              <button
                onClick={() => setCurrency('INR')}
                className={`px-2 py-0.5 rounded-lg ${currency === 'INR' ? 'bg-[#c5a059] text-slate-950 font-bold' : isDark ? 'text-slate-400' : 'text-slate-600'}`}
              >
                ₹ INR
              </button>
              <button
                onClick={() => setCurrency('USDT')}
                className={`px-2 py-0.5 rounded-lg ${currency === 'USDT' ? 'bg-[#c5a059] text-slate-950 font-bold' : isDark ? 'text-slate-400' : 'text-slate-600'}`}
              >
                ₮ USDT
              </button>
            </div>
          </div>

          <div className="flex gap-2 pb-2">
            <button
              onClick={() => {
                onOpenBanking();
                setMobileMenuOpen(false);
              }}
              className={`flex-1 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                isDark 
                  ? 'bg-[#11141c] border-[#c5a059]/40 text-[#c5a059]' 
                  : 'bg-amber-50 border-amber-300 text-amber-900'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>Bank Account Details</span>
            </button>
            {!firebaseUser ? (
              <button
                onClick={() => {
                  onOpenAuth('login');
                  setMobileMenuOpen(false);
                }}
                className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 text-xs font-black cursor-pointer"
              >
                Login / Sign Up
              </button>
            ) : (
              <button
                onClick={() => {
                  logout();
                  setMobileMenuOpen(false);
                }}
                className="px-4 py-2 rounded-xl bg-rose-950/60 text-rose-300 border border-rose-800/40 text-xs font-bold cursor-pointer"
              >
                Sign Out
              </button>
            )}
          </div>

          <div className="space-y-1 pt-1">
            {navLinks.map(link => {
              const Icon = link.icon;
              const isActive = activeTab === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => {
                    setActiveTab(link.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium cursor-pointer ${
                    isActive
                      ? isDark
                        ? 'bg-[#161b26] text-[#c5a059] font-bold border border-[#c5a059]/30'
                        : 'bg-amber-50 text-amber-900 font-bold border border-amber-300'
                      : isDark
                        ? 'text-slate-200 hover:bg-white/5'
                        : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {Icon && <Icon className="w-4 h-4 text-[#c5a059]" />}
                  <span>{link.label}</span>
                </button>
              );
            })}

            <button
              onClick={() => {
                setActiveTab('dashboard');
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl border text-sm font-bold mt-2 cursor-pointer ${
                isDark 
                  ? 'bg-[#11141c] border-[#c5a059]/40 text-[#c5a059]' 
                  : 'bg-amber-50 border-amber-400 text-amber-950'
              }`}
            >
              <div className="flex items-center gap-2">
                <Wallet className="w-4 h-4 text-[#c5a059]" />
                <span>Investor Portal & Ledger</span>
              </div>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

