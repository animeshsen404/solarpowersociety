import React, { useState } from 'react';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { WalletProvider } from './context/WalletContext';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { AboutSection } from './components/AboutSection';
import { HowItWorks } from './components/HowItWorks';
import { IncomeTypesGrid } from './components/IncomeTypesGrid';
import { DailyRoiCalculator } from './components/DailyRoiCalculator';
import { FixedDepositSection } from './components/FixedDepositSection';
import { ReferralNetworkSection } from './components/ReferralNetworkSection';
import { TermsSection } from './components/TermsSection';
import { DashboardWallet } from './components/DashboardWallet';
import { SolarAiAdvisor } from './components/SolarAiAdvisor';
import { AdminPanel } from './components/AdminPanel';
import { Footer } from './components/Footer';
import { DepositModal } from './components/DepositModal';
import { WithdrawModal } from './components/WithdrawModal';
import { P2PTransferModal } from './components/P2PTransferModal';
import { AuthModal } from './components/AuthModal';
import { BankingDetailsModal } from './components/BankingDetailsModal';

function MainApp() {
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [isDepositOpen, setIsDepositOpen] = useState(false);
  const [isWithdrawOpen, setIsWithdrawOpen] = useState(false);
  const [isP2POpen, setIsP2POpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [isBankingOpen, setIsBankingOpen] = useState(false);
  const { isDark } = useTheme();

  // Scroll to top on tab change
  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAuth = (mode: 'login' | 'register' = 'login') => {
    setAuthMode(mode);
    setIsAuthOpen(true);
  };

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-200 ${isDark ? 'bg-[#090a0f] text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      {/* Sticky Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={handleTabChange}
        onOpenDeposit={() => setIsDepositOpen(true)}
        onOpenWithdraw={() => setIsWithdrawOpen(true)}
        onOpenAuth={handleOpenAuth}
        onOpenBanking={() => setIsBankingOpen(true)}
      />

      {/* Main Content Area based on active view */}
      <main className="flex-1">
        {activeTab === 'overview' && (
          <>
            <Hero
              onJoinClick={() => handleTabChange('dashboard')}
              onExploreRoi={() => handleTabChange('daily-roi')}
              onExploreFd={() => handleTabChange('fixed-deposit')}
            />
            <AboutSection onStartEarning={() => handleTabChange('daily-roi')} />
            <DailyRoiCalculator onOpenDepositModal={() => setIsDepositOpen(true)} />
            <FixedDepositSection onOpenDepositModal={() => setIsDepositOpen(true)} />
            <HowItWorks onStartEarning={() => handleTabChange('dashboard')} />
            <IncomeTypesGrid
              onNavigateToRoi={() => handleTabChange('daily-roi')}
              onNavigateToFd={() => handleTabChange('fixed-deposit')}
              onNavigateToReferral={() => handleTabChange('referral')}
            />
            <ReferralNetworkSection />
            <TermsSection />
            <SolarAiAdvisor />
          </>
        )}

        {activeTab === 'daily-roi' && (
          <>
            <div className={`border-b py-12 px-4 text-center transition-colors ${isDark ? 'bg-[#11141c] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'}`}>
              <div className="max-w-4xl mx-auto">
                <span className="text-xs font-bold text-[#c5a059] uppercase tracking-widest">
                  Daily Power Yields
                </span>
                <h1 className="text-3xl sm:text-5xl font-black font-heading mt-1">
                  5% Daily ROI & <span className="text-[#c5a059] font-serif-luxury italic">Compounding</span>
                </h1>
                <p className={`text-sm mt-2 max-w-xl mx-auto ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  Earn stable 5% daily cashflow funded by micro-grid solar power installations with 25, 50, and 100-day compounding cycles.
                </p>
              </div>
            </div>
            <DailyRoiCalculator onOpenDepositModal={() => setIsDepositOpen(true)} />
            <TermsSection />
          </>
        )}

        {activeTab === 'fixed-deposit' && (
          <>
            <div className={`border-b py-12 px-4 text-center transition-colors ${isDark ? 'bg-[#11141c] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'}`}>
              <div className="max-w-4xl mx-auto">
                <span className="text-xs font-bold text-[#c5a059] uppercase tracking-widest">
                  Guaranteed Fixed Tenures
                </span>
                <h1 className="text-3xl sm:text-5xl font-black font-heading mt-1">
                  Fixed Deposit <span className="text-[#c5a059] font-serif-luxury italic">(FD) Plans</span>
                </h1>
                <p className={`text-sm mt-2 max-w-xl mx-auto ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  Choose from 8 FD tiers with 150-day (300% return) or 240-day (600% return) tenure schedules.
                </p>
              </div>
            </div>
            <FixedDepositSection onOpenDepositModal={() => setIsDepositOpen(true)} />
            <TermsSection />
          </>
        )}

        {activeTab === 'referral' && (
          <>
            <div className={`border-b py-12 px-4 text-center transition-colors ${isDark ? 'bg-[#11141c] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'}`}>
              <div className="max-w-4xl mx-auto">
                <span className="text-xs font-bold text-[#c5a059] uppercase tracking-widest">
                  12-Level Multi-Tier Network
                </span>
                <h1 className="text-3xl sm:text-5xl font-black font-heading mt-1">
                  Referral & <span className="text-[#c5a059] font-serif-luxury italic">Team Income</span>
                </h1>
                <p className={`text-sm mt-2 max-w-xl mx-auto ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  5% instant Direct Sponsor Bonus on Level 1, plus 1% on all deposits from Level 2 to Level 12.
                </p>
              </div>
            </div>
            <ReferralNetworkSection />
          </>
        )}

        {activeTab === 'income-streams' && (
          <>
            <div className={`border-b py-12 px-4 text-center transition-colors ${isDark ? 'bg-[#11141c] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'}`}>
              <div className="max-w-4xl mx-auto">
                <span className="text-xs font-bold text-[#c5a059] uppercase tracking-widest">
                  8 Diversified Channels
                </span>
                <h1 className="text-3xl sm:text-5xl font-black font-heading mt-1">
                  Types of <span className="text-[#c5a059] font-serif-luxury italic">Income</span>
                </h1>
                <p className={`text-sm mt-2 max-w-xl mx-auto ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  Signup Bonus, Product ROI, Fixed Deposits, Referral, Team Matrix, Monthly Royalty, P2P Transfers, and Gateway Payouts.
                </p>
              </div>
            </div>
            <IncomeTypesGrid
              onNavigateToRoi={() => handleTabChange('daily-roi')}
              onNavigateToFd={() => handleTabChange('fixed-deposit')}
              onNavigateToReferral={() => handleTabChange('referral')}
            />
          </>
        )}

        {activeTab === 'terms' && (
          <>
            <div className={`border-b py-12 px-4 text-center transition-colors ${isDark ? 'bg-[#11141c] border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'}`}>
              <div className="max-w-4xl mx-auto">
                <span className="text-xs font-bold text-[#c5a059] uppercase tracking-widest">
                  Official Guidelines
                </span>
                <h1 className="text-3xl sm:text-5xl font-black font-heading mt-1">
                  Terms & <span className="text-[#c5a059] font-serif-luxury italic">Conditions</span>
                </h1>
                <p className={`text-sm mt-2 max-w-xl mx-auto ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                  Min ₹300 / 3 USDT, 11 AM–2 PM IST payout window, zero TDS, and 0% admin charges.
                </p>
              </div>
            </div>
            <TermsSection />
          </>
        )}

        {activeTab === 'advisor' && (
          <>
            <SolarAiAdvisor />
          </>
        )}

        {activeTab === 'admin' && (
          <AdminPanel />
        )}

        {activeTab === 'dashboard' && (
          <DashboardWallet
            onOpenDeposit={() => setIsDepositOpen(true)}
            onOpenWithdraw={() => setIsWithdrawOpen(true)}
            onOpenP2P={() => setIsP2POpen(true)}
            onNavigateToRoi={() => handleTabChange('daily-roi')}
            onNavigateToFd={() => handleTabChange('fixed-deposit')}
            onOpenBanking={() => setIsBankingOpen(true)}
            onOpenAuth={handleOpenAuth}
            onOpenAdmin={() => handleTabChange('admin')}
          />
        )}
      </main>

      {/* Footer */}
      <Footer
        onNavigate={handleTabChange}
        onOpenDeposit={() => setIsDepositOpen(true)}
      />

      {/* Modals */}
      <DepositModal
        isOpen={isDepositOpen}
        onClose={() => setIsDepositOpen(false)}
        onOpenAdmin={() => handleTabChange('admin')}
      />
      <WithdrawModal
        isOpen={isWithdrawOpen}
        onClose={() => setIsWithdrawOpen(false)}
      />
      <P2PTransferModal
        isOpen={isP2POpen}
        onClose={() => setIsP2POpen(false)}
      />
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        defaultMode={authMode}
      />
      <BankingDetailsModal
        isOpen={isBankingOpen}
        onClose={() => setIsBankingOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <WalletProvider>
          <MainApp />
        </WalletProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

