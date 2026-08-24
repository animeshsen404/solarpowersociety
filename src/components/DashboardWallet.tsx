import React, { useState } from 'react';
import { useWallet } from '../context/WalletContext';
import { useAuth } from '../context/AuthContext';
import confetti from 'canvas-confetti';
import {
  Wallet,
  TrendingUp,
  Landmark,
  Users,
  ArrowUpRight,
  ArrowDownLeft,
  Repeat,
  Sparkles,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Calendar,
  Layers,
  Award,
  DollarSign,
  Copy,
  Check,
  RotateCcw,
  AlertTriangle,
  XCircle,
  Search,
  Filter,
  ArrowUpDown,
  FileText,
  ExternalLink,
  Building2,
  LogIn,
  Database,
} from 'lucide-react';
import { Transaction } from '../types';

interface DashboardWalletProps {
  onOpenDeposit: () => void;
  onOpenWithdraw: () => void;
  onOpenP2P: () => void;
  onNavigateToRoi: () => void;
  onNavigateToFd: () => void;
  onOpenBanking?: () => void;
  onOpenAuth?: (mode?: 'login' | 'register') => void;
  onOpenAdmin?: () => void;
}

export const DashboardWallet: React.FC<DashboardWalletProps> = ({
  onOpenDeposit,
  onOpenWithdraw,
  onOpenP2P,
  onNavigateToRoi,
  onNavigateToFd,
  onOpenBanking,
  onOpenAuth,
  onOpenAdmin,
}) => {
  const {
    user,
    formatCurrency,
    activeInvestments,
    transactions,
    teamMembers,
    claimDailyRoi,
    claimAllDailyRoi,
    resetDemoData,
  } = useWallet();

  const { firebaseUser, sqlUser, bankingDetails } = useAuth();

  const [activeTab, setActiveTab] = useState<'investments' | 'ledger' | 'team'>('ledger');
  const [filterType, setFilterType] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'Completed' | 'Pending' | 'Failed'>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copiedId, setCopiedId] = useState(false);
  const [copiedTxId, setCopiedTxId] = useState<string | null>(null);
  const [claimToast, setClaimToast] = useState<string | null>(null);

  const totalPortfolio = user.mainBalance + user.roiBalance + user.referralBalance + user.lockedFdBalance;
  const availablePayout = user.mainBalance + user.roiBalance + user.referralBalance;

  const handleCopyId = () => {
    navigator.clipboard.writeText(user.memberId);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  const handleCopyTx = (txId: string) => {
    navigator.clipboard.writeText(txId);
    setCopiedTxId(txId);
    setTimeout(() => setCopiedTxId(null), 2000);
  };

  const handleClaimSingle = (id: string, title: string) => {
    const success = claimDailyRoi(id);
    if (success) {
      confetti({
        particleCount: 50,
        spread: 50,
        origin: { y: 0.6 },
        colors: ['#22c55e', '#84cc16'],
      });
      setClaimToast(`Daily yield claimed for: ${title}`);
      setTimeout(() => setClaimToast(null), 4000);
    }
  };

  const handleClaimAll = () => {
    const amount = claimAllDailyRoi();
    if (amount > 0) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.5 },
        colors: ['#84cc16', '#22c55e', '#eab308'],
      });
      setClaimToast(`Bulk claimed ${formatCurrency(amount)} daily clean energy yield!`);
      setTimeout(() => setClaimToast(null), 5000);
    }
  };

  // Status helper
  const normalizeStatus = (status: Transaction['status']): 'Completed' | 'Pending' | 'Failed' => {
    if (status === 'Completed' || status === 'COMPLETED') return 'Completed';
    if (status === 'Pending' || status === 'PENDING' || status === 'PROCESSING') return 'Pending';
    if (status === 'Failed' || status === 'FAILED') return 'Failed';
    return 'Completed';
  };

  // Transaction counts and stats
  const depositsCount = transactions.filter((tx) => tx.type === 'DEPOSIT' || tx.type === 'SIGNUP_BONUS').length;
  const withdrawalsCount = transactions.filter((tx) => tx.type === 'WITHDRAWAL').length;
  const transfersCount = transactions.filter((tx) => tx.type === 'P2P_SENT' || tx.type === 'P2P_RECEIVED').length;
  const roiCount = transactions.filter((tx) => tx.type === 'DAILY_ROI' || tx.type === 'REFERRAL_BONUS' || tx.type === 'INVESTMENT_LOCKED').length;

  const totalDepositsVolume = transactions
    .filter((tx) => (tx.type === 'DEPOSIT' || tx.type === 'SIGNUP_BONUS') && normalizeStatus(tx.status) === 'Completed')
    .reduce((acc, curr) => acc + curr.amountInr, 0);

  const totalWithdrawalsVolume = transactions
    .filter((tx) => tx.type === 'WITHDRAWAL' && normalizeStatus(tx.status) === 'Completed')
    .reduce((acc, curr) => acc + curr.amountInr, 0);

  const totalTransfersVolume = transactions
    .filter((tx) => (tx.type === 'P2P_SENT' || tx.type === 'P2P_RECEIVED') && normalizeStatus(tx.status) === 'Completed')
    .reduce((acc, curr) => acc + curr.amountInr, 0);

  const pendingTransactionsCount = transactions.filter((tx) => normalizeStatus(tx.status) === 'Pending').length;

  // Filtered transactions
  const filteredTransactions = transactions.filter((tx) => {
    const normStatus = normalizeStatus(tx.status);

    // Filter by category
    if (filterType === 'DEPOSIT' && !(tx.type === 'DEPOSIT' || tx.type === 'SIGNUP_BONUS')) return false;
    if (filterType === 'WITHDRAWAL' && tx.type !== 'WITHDRAWAL') return false;
    if (filterType === 'TRANSFERS' && !(tx.type === 'P2P_SENT' || tx.type === 'P2P_RECEIVED')) return false;
    if (filterType === 'ROI' && !(tx.type === 'DAILY_ROI' || tx.type === 'REFERRAL_BONUS' || tx.type === 'INVESTMENT_LOCKED')) return false;

    // Filter by status
    if (statusFilter !== 'ALL' && normStatus !== statusFilter) return false;

    // Filter by search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchDesc = tx.description.toLowerCase().includes(q);
      const matchId = tx.id.toLowerCase().includes(q);
      const matchHash = tx.txHash?.toLowerCase().includes(q) || false;
      const matchMethod = tx.method?.toLowerCase().includes(q) || false;
      const matchType = tx.type.toLowerCase().includes(q);
      if (!matchDesc && !matchId && !matchHash && !matchMethod && !matchType) return false;
    }

    return true;
  });

  const renderStatusBadge = (status: Transaction['status']) => {
    const norm = normalizeStatus(status);
    if (norm === 'Completed') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-emerald-950/80 text-emerald-300 border border-emerald-500/40 shadow-xs">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          <span>Completed</span>
        </span>
      );
    }
    if (norm === 'Pending') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-amber-950/80 text-amber-300 border border-amber-500/40 shadow-xs">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
          </span>
          <Clock className="w-3.5 h-3.5 text-amber-400" />
          <span>Pending</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-rose-950/80 text-rose-300 border border-rose-500/40 shadow-xs">
        <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
        <span>Failed</span>
      </span>
    );
  };

  const getTransactionIcon = (type: Transaction['type']) => {
    if (type === 'DEPOSIT' || type === 'SIGNUP_BONUS') {
      return (
        <div className="w-10 h-10 rounded-xl bg-[#1c1c1c] text-[#c5a059] border border-[#c5a059]/40 flex items-center justify-center shrink-0">
          <ArrowDownLeft className="w-5 h-5" />
        </div>
      );
    }
    if (type === 'WITHDRAWAL') {
      return (
        <div className="w-10 h-10 rounded-xl bg-rose-950/40 text-rose-400 border border-rose-800/40 flex items-center justify-center shrink-0">
          <ArrowUpRight className="w-5 h-5" />
        </div>
      );
    }
    if (type === 'P2P_SENT' || type === 'P2P_RECEIVED') {
      return (
        <div className="w-10 h-10 rounded-xl bg-[#1a1a1a] text-[#dfc082] border border-[#c5a059]/30 flex items-center justify-center shrink-0">
          <Repeat className="w-5 h-5" />
        </div>
      );
    }
    return (
      <div className="w-10 h-10 rounded-xl bg-[#171717] text-white border border-white/10 flex items-center justify-center shrink-0">
        <TrendingUp className="w-5 h-5 text-[#c5a059]" />
      </div>
    );
  };

  const getRelativeTime = (dateStr: string) => {
    const diffMs = Date.now() - new Date(dateStr).getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hr ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 30) return `${diffDays} days ago`;
    return new Date(dateStr).toLocaleDateString('en-IN');
  };

  return (
    <section className="py-10 sm:py-16 bg-[#0a0a0a] text-white min-h-screen border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Top Profile Strip */}
        <div className="rounded-3xl bg-[#121212] text-white p-6 sm:p-8 shadow-xl border border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[#c5a059] text-black font-black font-heading text-2xl flex items-center justify-center shadow-md shrink-0">
              {(sqlUser?.fullName || user.name).charAt(0)}
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl sm:text-2xl font-black font-heading text-white">
                  {sqlUser?.fullName || user.name}
                </h2>
                <span className="bg-[#1c1c1c] text-[#c5a059] border border-[#c5a059]/40 font-bold text-[10px] uppercase px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <Database className="w-3 h-3 text-[#c5a059]" />
                  {firebaseUser ? 'SQL Verified' : 'Demo Account'}
                </span>
                {bankingDetails?.accountNumber ? (
                  <span className="bg-emerald-950/80 text-emerald-300 border border-emerald-500/40 font-bold text-[10px] uppercase px-2.5 py-0.5 rounded-full flex items-center gap-1">
                    <Building2 className="w-3 h-3 text-emerald-400" />
                    Bank Linked
                  </span>
                ) : (
                  <span className="bg-amber-950/80 text-amber-300 border border-amber-500/40 font-bold text-[10px] uppercase px-2.5 py-0.5 rounded-full flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3 text-amber-400" />
                    Bank Pending
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs text-[#a3a3a3]">
                <div className="flex items-center gap-1">
                  <span>ID:</span>
                  <strong className="text-[#c5a059] font-mono">{sqlUser?.memberId || user.memberId}</strong>
                  <button onClick={handleCopyId} className="hover:text-white ml-1 cursor-pointer">
                    {copiedId ? <Check className="w-3 h-3 text-[#c5a059]" /> : <Copy className="w-3 h-3" />}
                  </button>
                </div>
                <span>&bull;</span>
                <span>{sqlUser?.email || user.email}</span>
                <span>&bull;</span>
                <span>{sqlUser?.sponsorId || user.sponsorId || 'SPS-SYSTEM'}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
            {onOpenBanking && (
              <button
                onClick={onOpenBanking}
                className="flex-1 md:flex-none px-4 py-2.5 rounded-xl bg-[#171717] hover:bg-[#222222] text-[#c5a059] font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer border border-[#c5a059]/40 shadow-xs"
              >
                <Building2 className="w-4 h-4 text-[#c5a059]" />
                <span>{bankingDetails?.accountNumber ? 'Banking Details' : 'Add Bank (+0% TDS)'}</span>
              </button>
            )}
            {!firebaseUser && onOpenAuth && (
              <button
                onClick={() => onOpenAuth('login')}
                className="flex-1 md:flex-none px-4 py-2.5 rounded-xl bg-white hover:bg-[#f0f0f0] text-black font-black text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-md"
              >
                <LogIn className="w-4 h-4 text-black" />
                <span>Login / Register</span>
              </button>
            )}
            {onOpenAdmin && (
              <button
                onClick={onOpenAdmin}
                className="flex-1 md:flex-none px-3.5 py-2.5 rounded-xl bg-[#141414] hover:bg-[#202020] text-[#a3a3a3] hover:text-[#c5a059] font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer border border-white/10"
                title="Open Admin Payment Authentication Desk"
              >
                <ShieldCheck className="w-4 h-4 text-[#c5a059]" />
                <span>Admin Desk</span>
              </button>
            )}
            <button
              onClick={onOpenDeposit}
              className="flex-1 md:flex-none px-4 py-2.5 rounded-xl bg-[#c5a059] hover:bg-[#d6b26d] text-black font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs"
            >
              <ArrowDownLeft className="w-4 h-4" />
              <span>+ Deposit</span>
            </button>
            <button
              onClick={onOpenWithdraw}
              className="flex-1 md:flex-none px-4 py-2.5 rounded-xl bg-[#1c1c1c] hover:bg-[#282828] text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer border border-white/10"
            >
              <ArrowUpRight className="w-4 h-4" />
              <span>Withdraw</span>
            </button>
            <button
              onClick={onOpenP2P}
              className="flex-1 md:flex-none px-4 py-2.5 rounded-xl bg-[#141414] hover:bg-[#1f1f1f] text-[#c5a059] font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer border border-[#c5a059]/30"
            >
              <Repeat className="w-4 h-4" />
              <span>P2P Transfer</span>
            </button>
          </div>
        </div>

        {/* Claim notification */}
        {claimToast && (
          <div className="p-4 rounded-2xl bg-[#161616] border border-[#c5a059]/40 text-white text-sm font-bold flex items-center gap-3 animate-in fade-in">
            <Sparkles className="w-5 h-5 text-[#c5a059] shrink-0" />
            <span>{claimToast}</span>
          </div>
        )}

        {/* 4 Balance Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          
          {/* Card 1: Main Balance */}
          <div className="rounded-2xl bg-[#121212] p-5 border border-white/10 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs text-[#737373] mb-1">
                <span className="font-bold uppercase tracking-wider">Main Wallet</span>
                <Wallet className="w-4 h-4 text-[#c5a059]" />
              </div>
              <div className="text-2xl font-black font-heading text-white">
                {formatCurrency(user.mainBalance)}
              </div>
              <span className="text-[11px] text-[#c5a059] font-semibold">
                Available for New Investments
              </span>
            </div>
            <div className="pt-3 mt-3 border-t border-white/10 flex justify-between items-center text-xs">
              <span className="text-[#737373]">Deposits: {formatCurrency(user.totalDeposited)}</span>
              <button onClick={onOpenDeposit} className="text-[#c5a059] font-bold hover:underline cursor-pointer">
                Add +
              </button>
            </div>
          </div>

          {/* Card 2: Daily ROI Wallet */}
          <div className="rounded-2xl bg-[#121212] p-5 border border-white/10 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs text-[#737373] mb-1">
                <span className="font-bold uppercase tracking-wider">Daily ROI Earnings</span>
                <TrendingUp className="w-4 h-4 text-[#c5a059]" />
              </div>
              <div className="text-2xl font-black font-heading text-[#c5a059]">
                {formatCurrency(user.roiBalance)}
              </div>
              <span className="text-[11px] text-[#a3a3a3] font-medium">
                Accumulated 5% & FD returns
              </span>
            </div>
            <div className="pt-3 mt-3 border-t border-white/10 flex justify-between items-center text-xs">
              <span className="text-[#737373]">Total Earned: {formatCurrency(user.totalEarned)}</span>
              <button onClick={handleClaimAll} className="text-[#c5a059] font-bold hover:underline cursor-pointer">
                Claim All
              </button>
            </div>
          </div>

          {/* Card 3: Referral Commissions */}
          <div className="rounded-2xl bg-[#121212] p-5 border border-white/10 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs text-[#737373] mb-1">
                <span className="font-bold uppercase tracking-wider">Referral & Team Pool</span>
                <Users className="w-4 h-4 text-[#c5a059]" />
              </div>
              <div className="text-2xl font-black font-heading text-white">
                {formatCurrency(user.referralBalance)}
              </div>
              <span className="text-[11px] text-[#a3a3a3] font-semibold">
                12-Level Network Earnings
              </span>
            </div>
            <div className="pt-3 mt-3 border-t border-white/10 flex justify-between items-center text-xs">
              <span className="text-[#737373]">Team Size: {teamMembers.length} Members</span>
              <button onClick={onOpenWithdraw} className="text-[#c5a059] font-bold hover:underline cursor-pointer">
                Payout
              </button>
            </div>
          </div>

          {/* Card 4: Locked FD Capital */}
          <div className="rounded-2xl bg-[#121212] p-5 border border-white/10 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs text-[#737373] mb-1">
                <span className="font-bold uppercase tracking-wider">Locked FD Solar Capital</span>
                <Landmark className="w-4 h-4 text-[#c5a059]" />
              </div>
              <div className="text-2xl font-black font-heading text-white">
                {formatCurrency(user.lockedFdBalance)}
              </div>
              <span className="text-[11px] text-[#c5a059] font-medium">
                Generating 300% - 600% Return
              </span>
            </div>
            <div className="pt-3 mt-3 border-t border-white/10 flex justify-between items-center text-xs">
              <span className="text-[#737373]">Portfolio: {formatCurrency(totalPortfolio)}</span>
              <button onClick={onNavigateToFd} className="text-[#c5a059] font-bold hover:underline cursor-pointer">
                + Book FD
              </button>
            </div>
          </div>

        </div>

        {/* Dashboard Navigation Tabs */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-2 bg-[#121212] p-1 rounded-2xl border border-white/10">
            <button
              onClick={() => setActiveTab('ledger')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'ledger'
                  ? 'bg-[#c5a059] text-black shadow-xs font-black'
                  : 'text-[#a3a3a3] hover:text-white'
              }`}
            >
              Transaction History ({transactions.length})
            </button>
            <button
              onClick={() => setActiveTab('investments')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'investments'
                  ? 'bg-[#c5a059] text-black shadow-xs font-black'
                  : 'text-[#a3a3a3] hover:text-white'
              }`}
            >
              Active Contracts ({activeInvestments.length})
            </button>
            <button
              onClick={() => setActiveTab('team')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'team'
                  ? 'bg-[#c5a059] text-black shadow-xs font-black'
                  : 'text-[#a3a3a3] hover:text-white'
              }`}
            >
              12-Level Team Downline
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleClaimAll}
              className="px-4 py-2 rounded-xl bg-[#c5a059] hover:bg-[#d6b26d] text-black font-black text-xs uppercase tracking-wider flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Claim All Daily Yields</span>
            </button>
            <button
              onClick={resetDemoData}
              title="Reset Demo Data to Initial Preset"
              className="p-2 rounded-xl bg-[#1c1c1c] border border-white/10 text-[#a3a3a3] hover:text-white hover:bg-[#252525] text-xs transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tab Content 1: TRANSACTION HISTORY SECTION */}
        {activeTab === 'ledger' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            
            {/* Header & Sub-banner */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#c5a059]">
                  <FileText className="w-4 h-4" />
                  <span>Real-time Financial Ledger</span>
                </div>
                <h3 className="text-2xl font-black font-heading text-white mt-1">
                  Transaction <span className="text-[#c5a059] font-serif-luxury italic">History</span>
                </h3>
                <p className="text-xs text-[#a3a3a3] mt-0.5">
                  Complete audit log of recent deposits, withdrawals, and internal P2P transfers with status tags.
                </p>
              </div>

              {/* Quick Action Shortcuts */}
              <div className="flex items-center gap-2">
                <button
                  onClick={onOpenDeposit}
                  className="px-3.5 py-2 rounded-xl bg-[#1a1a1a] hover:bg-[#252525] text-white font-bold text-xs border border-white/10 flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <ArrowDownLeft className="w-3.5 h-3.5 text-[#c5a059]" />
                  <span>New Deposit</span>
                </button>
                <button
                  onClick={onOpenWithdraw}
                  className="px-3.5 py-2 rounded-xl bg-[#1a1a1a] hover:bg-[#252525] text-white font-bold text-xs border border-white/10 flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <ArrowUpRight className="w-3.5 h-3.5 text-rose-400" />
                  <span>New Payout</span>
                </button>
                <button
                  onClick={onOpenP2P}
                  className="px-3.5 py-2 rounded-xl bg-[#1a1a1a] hover:bg-[#252525] text-[#c5a059] font-bold text-xs border border-[#c5a059]/30 flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Repeat className="w-3.5 h-3.5" />
                  <span>Internal Transfer</span>
                </button>
              </div>
            </div>

            {/* Metric Summary Ribbon */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 rounded-2xl bg-[#121212] border border-white/10 shadow-xs">
                <div className="flex items-center justify-between text-xs text-[#737373] mb-1">
                  <span className="font-bold uppercase tracking-wider">Total Deposits</span>
                  <ArrowDownLeft className="w-4 h-4 text-[#c5a059]" />
                </div>
                <div className="text-lg sm:text-xl font-black font-heading text-white">
                  {formatCurrency(totalDepositsVolume)}
                </div>
                <span className="text-[11px] text-[#a3a3a3]">{depositsCount} transactions</span>
              </div>

              <div className="p-4 rounded-2xl bg-[#121212] border border-white/10 shadow-xs">
                <div className="flex items-center justify-between text-xs text-[#737373] mb-1">
                  <span className="font-bold uppercase tracking-wider">Total Withdrawals</span>
                  <ArrowUpRight className="w-4 h-4 text-rose-400" />
                </div>
                <div className="text-lg sm:text-xl font-black font-heading text-white">
                  {formatCurrency(totalWithdrawalsVolume)}
                </div>
                <span className="text-[11px] text-[#a3a3a3]">{withdrawalsCount} requests</span>
              </div>

              <div className="p-4 rounded-2xl bg-[#121212] border border-white/10 shadow-xs">
                <div className="flex items-center justify-between text-xs text-[#737373] mb-1">
                  <span className="font-bold uppercase tracking-wider">Internal Transfers</span>
                  <Repeat className="w-4 h-4 text-[#dfc082]" />
                </div>
                <div className="text-lg sm:text-xl font-black font-heading text-white">
                  {formatCurrency(totalTransfersVolume)}
                </div>
                <span className="text-[11px] text-[#a3a3a3]">{transfersCount} P2P transfers</span>
              </div>

              <div className="p-4 rounded-2xl bg-[#121212] border border-white/10 shadow-xs">
                <div className="flex items-center justify-between text-xs text-[#737373] mb-1">
                  <span className="font-bold uppercase tracking-wider">Pending Operations</span>
                  <Clock className="w-4 h-4 text-amber-400" />
                </div>
                <div className="text-lg sm:text-xl font-black font-heading text-amber-300">
                  {pendingTransactionsCount} In Queue
                </div>
                <span className="text-[11px] text-amber-400/80 font-medium">Auto-verifying / Node queue</span>
              </div>
            </div>

            {/* Filter and Search Bar */}
            <div className="p-4 rounded-2xl bg-[#121212] border border-white/10 space-y-4">
              
              {/* Category Filter Pills */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-[#737373] uppercase tracking-wider mr-1 flex items-center gap-1">
                    <Filter className="w-3.5 h-3.5" /> Filter:
                  </span>
                  
                  <button
                    onClick={() => setFilterType('ALL')}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      filterType === 'ALL'
                        ? 'bg-[#c5a059] text-black font-black shadow-xs'
                        : 'bg-[#181818] text-[#a3a3a3] hover:text-white border border-white/5'
                    }`}
                  >
                    All ({transactions.length})
                  </button>

                  <button
                    onClick={() => setFilterType('DEPOSIT')}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                      filterType === 'DEPOSIT'
                        ? 'bg-[#c5a059] text-black font-black shadow-xs'
                        : 'bg-[#181818] text-[#a3a3a3] hover:text-white border border-white/5'
                    }`}
                  >
                    <ArrowDownLeft className="w-3 h-3" />
                    <span>Deposits ({depositsCount})</span>
                  </button>

                  <button
                    onClick={() => setFilterType('WITHDRAWAL')}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                      filterType === 'WITHDRAWAL'
                        ? 'bg-[#c5a059] text-black font-black shadow-xs'
                        : 'bg-[#181818] text-[#a3a3a3] hover:text-white border border-white/5'
                    }`}
                  >
                    <ArrowUpRight className="w-3 h-3" />
                    <span>Withdrawals ({withdrawalsCount})</span>
                  </button>

                  <button
                    onClick={() => setFilterType('TRANSFERS')}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                      filterType === 'TRANSFERS'
                        ? 'bg-[#c5a059] text-black font-black shadow-xs'
                        : 'bg-[#181818] text-[#a3a3a3] hover:text-white border border-white/5'
                    }`}
                  >
                    <Repeat className="w-3 h-3" />
                    <span>Internal Transfers ({transfersCount})</span>
                  </button>

                  <button
                    onClick={() => setFilterType('ROI')}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                      filterType === 'ROI'
                        ? 'bg-[#c5a059] text-black font-black shadow-xs'
                        : 'bg-[#181818] text-[#a3a3a3] hover:text-white border border-white/5'
                    }`}
                  >
                    <TrendingUp className="w-3 h-3" />
                    <span>Yield & Rewards ({roiCount})</span>
                  </button>
                </div>

                {/* Status Filter Pills */}
                <div className="flex items-center gap-1.5 bg-[#181818] p-1 rounded-xl border border-white/5 shrink-0 self-start lg:self-auto">
                  <span className="text-[11px] font-bold text-[#737373] px-2">Status:</span>
                  
                  {(['ALL', 'Completed', 'Pending', 'Failed'] as const).map((st) => (
                    <button
                      key={st}
                      onClick={() => setStatusFilter(st)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        statusFilter === st
                          ? 'bg-[#c5a059] text-black font-black'
                          : 'text-[#a3a3a3] hover:text-white'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Search Bar */}
              <div className="relative">
                <Search className="w-4 h-4 text-[#737373] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by Transaction ID, description, payment method (UPI, USDT, NEFT), or Member ID..."
                  className="w-full pl-10 pr-10 py-2.5 bg-[#0a0a0a] border border-white/10 rounded-xl text-xs text-white placeholder-[#737373] focus:outline-hidden focus:border-[#c5a059]"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#737373] hover:text-white cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>

            </div>

            {/* Transactions Table & List */}
            <div className="rounded-2xl bg-[#121212] border border-white/10 overflow-hidden shadow-xs">
              {filteredTransactions.length === 0 ? (
                <div className="py-16 px-6 text-center space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#181818] text-[#737373] flex items-center justify-center mx-auto border border-white/5">
                    <FileText className="w-6 h-6" />
                  </div>
                  <h4 className="text-base font-bold text-white font-heading">
                    No Matching Transactions Found
                  </h4>
                  <p className="text-xs text-[#a3a3a3] max-w-sm mx-auto">
                    Try adjusting your category, status filter, or search keywords to view past activity.
                  </p>
                  <button
                    onClick={() => {
                      setFilterType('ALL');
                      setStatusFilter('ALL');
                      setSearchQuery('');
                    }}
                    className="px-4 py-2 rounded-xl bg-[#1c1c1c] hover:bg-[#252525] text-[#c5a059] border border-[#c5a059]/30 text-xs font-bold cursor-pointer"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="bg-[#171717] text-[#a3a3a3] text-xs font-heading uppercase tracking-wider border-b border-white/10">
                        <th className="py-3.5 px-4 font-bold">Transaction Type</th>
                        <th className="py-3.5 px-4 font-bold">Details & Reference</th>
                        <th className="py-3.5 px-4 font-bold">Amount</th>
                        <th className="py-3.5 px-4 font-bold">Date & Time</th>
                        <th className="py-3.5 px-4 font-bold text-center">Status Tag</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {filteredTransactions.map((tx) => {
                        const isPositive =
                          tx.type === 'DEPOSIT' ||
                          tx.type === 'DAILY_ROI' ||
                          tx.type === 'REFERRAL_BONUS' ||
                          tx.type === 'SIGNUP_BONUS' ||
                          tx.type === 'P2P_RECEIVED';

                        const formattedDate = new Date(tx.date).toLocaleString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        });

                        const typeLabel =
                          tx.type === 'DEPOSIT'
                            ? 'Deposit'
                            : tx.type === 'WITHDRAWAL'
                            ? 'Withdrawal'
                            : tx.type === 'P2P_SENT'
                            ? 'Internal Transfer (Sent)'
                            : tx.type === 'P2P_RECEIVED'
                            ? 'Internal Transfer (Received)'
                            : tx.type === 'DAILY_ROI'
                            ? 'Daily 5% ROI'
                            : tx.type === 'REFERRAL_BONUS'
                            ? 'Referral Commission'
                            : tx.type === 'INVESTMENT_LOCKED'
                            ? 'Investment Locked'
                            : 'Sign-up Bonus';

                        return (
                          <tr
                            key={tx.id}
                            className="hover:bg-[#181818]/80 transition-colors text-xs sm:text-sm text-white group"
                          >
                            {/* Type Column with Icon */}
                            <td className="py-4 px-4 font-bold">
                              <div className="flex items-center gap-3">
                                {getTransactionIcon(tx.type)}
                                <div>
                                  <div className="font-bold text-white text-xs sm:text-sm">{typeLabel}</div>
                                  <div className="flex items-center gap-1.5 mt-0.5">
                                    <span className="text-[10px] font-mono text-[#c5a059] bg-[#1a1a1a] px-1.5 py-0.5 rounded border border-[#c5a059]/20">
                                      {tx.method || tx.type.replace('_', ' ')}
                                    </span>
                                    {tx.category && (
                                      <span className="text-[10px] text-[#737373] uppercase">
                                        &bull; {tx.category}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </td>

                            {/* Details & Reference */}
                            <td className="py-4 px-4 text-[#e5e5e5]">
                              <div className="font-medium text-xs leading-relaxed">
                                {tx.description}
                              </div>
                              <div className="flex items-center gap-2 mt-1 text-[11px] text-[#737373] font-mono">
                                <span>TX ID: <span className="text-[#a3a3a3]">{tx.id}</span></span>
                                {tx.txHash && (
                                  <>
                                    <span>&bull;</span>
                                    <span className="truncate max-w-[140px] text-[#a3a3a3]" title={tx.txHash}>
                                      Ref: {tx.txHash}
                                    </span>
                                  </>
                                )}
                                <button
                                  onClick={() => handleCopyTx(tx.txHash || tx.id)}
                                  title="Copy Reference"
                                  className="hover:text-white transition-colors cursor-pointer"
                                >
                                  {copiedTxId === (tx.txHash || tx.id) ? (
                                    <Check className="w-3 h-3 text-[#c5a059]" />
                                  ) : (
                                    <Copy className="w-3 h-3" />
                                  )}
                                </button>
                              </div>
                            </td>

                            {/* Amount */}
                            <td className="py-4 px-4">
                              <div
                                className={`text-sm sm:text-base font-black font-heading ${
                                  normalizeStatus(tx.status) === 'Failed'
                                    ? 'text-[#737373] line-through'
                                    : isPositive
                                    ? 'text-[#c5a059]'
                                    : 'text-white'
                                }`}
                              >
                                {isPositive ? '+' : '-'}
                                {formatCurrency(tx.amountInr)}
                              </div>
                              <div className="text-[11px] text-[#737373] font-mono">
                                ≈ ${(tx.amountUsdt || tx.amountInr / 90).toFixed(2)} USDT
                              </div>
                            </td>

                            {/* Date & Time */}
                            <td className="py-4 px-4 text-xs">
                              <div className="text-white font-medium">{formattedDate}</div>
                              <div className="text-[11px] text-[#737373] mt-0.5">
                                {getRelativeTime(tx.date)}
                              </div>
                            </td>

                            {/* Status Tag */}
                            <td className="py-4 px-4 text-center">
                              {renderStatusBadge(tx.status)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Terms / Regulatory Note for Transactions */}
            <div className="p-4 rounded-2xl bg-[#141414] border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#a3a3a3]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#c5a059] shrink-0" />
                <span>
                  All withdrawals are processed with <strong className="text-white">Zero Admin Fee (0%)</strong> &amp; <strong className="text-white">Zero TDS (0%)</strong> during the 11:00 AM – 2:00 PM IST processing window.
                </span>
              </div>
              <span className="text-[#c5a059] font-bold shrink-0">
                P2P Internal Transfers: 0% Deduction
              </span>
            </div>

          </div>
        )}

        {/* Tab Content 2: Active Investments */}
        {activeTab === 'investments' && (
          <div className="space-y-4 animate-in fade-in duration-300">
            {activeInvestments.length === 0 ? (
              <div className="p-12 text-center rounded-3xl bg-[#121212] border border-white/10 space-y-4">
                <Landmark className="w-12 h-12 text-[#737373] mx-auto" />
                <h3 className="text-lg font-bold text-white font-heading">No Active Investment Contracts Yet</h3>
                <p className="text-xs text-[#a3a3a3] max-w-md mx-auto">
                  Activate a 5% Daily ROI plan or choose a guaranteed Fixed Deposit plan to start receiving daily disbursements.
                </p>
                <div className="flex justify-center gap-3">
                  <button
                    onClick={onNavigateToRoi}
                    className="px-4 py-2 rounded-xl bg-[#c5a059] text-black font-bold text-xs cursor-pointer"
                  >
                    Explore 5% Daily ROI
                  </button>
                  <button
                    onClick={onNavigateToFd}
                    className="px-4 py-2 rounded-xl bg-[#1c1c1c] text-white font-bold text-xs border border-white/10 cursor-pointer"
                  >
                    Explore FD Plans
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-5">
                {activeInvestments.map((inv) => {
                  const progressPct = Math.min(Math.round((inv.daysActive / inv.totalDays) * 100), 100);
                  const isDailyRoi = inv.type === 'DAILY_5_PERCENT';

                  return (
                    <div
                      key={inv.id}
                      className="rounded-3xl bg-[#121212] p-6 border border-white/10 shadow-md hover:border-[#c5a059]/50 transition-all space-y-4 flex flex-col justify-between"
                    >
                      <div>
                        {/* Header */}
                        <div className="flex items-center justify-between mb-3">
                          <span className={`text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full ${
                            isDailyRoi ? 'bg-[#1a1a1a] text-[#c5a059] border border-[#c5a059]/40' : 'bg-[#181818] text-white border border-white/10'
                          }`}>
                            {isDailyRoi ? '5% Daily Micro-Grid' : 'Fixed Deposit Plan'}
                          </span>
                          <span className="text-xs font-bold text-[#c5a059] bg-[#1a1a1a] border border-[#c5a059]/30 px-2 py-0.5 rounded">
                            {inv.status}
                          </span>
                        </div>

                        <h3 className="text-lg font-bold font-heading text-white leading-tight">
                          {inv.title}
                        </h3>

                        {/* Metrics Grid */}
                        <div className="grid grid-cols-3 gap-2.5 my-3 text-center">
                          <div className="p-2.5 rounded-xl bg-[#171717] border border-white/5">
                            <span className="text-[10px] text-[#737373] uppercase font-bold">Principal</span>
                            <div className="text-sm font-extrabold text-white mt-0.5">
                              {formatCurrency(inv.amountInr)}
                            </div>
                          </div>

                          <div className="p-2.5 rounded-xl bg-[#171717] border border-[#c5a059]/20">
                            <span className="text-[10px] text-[#c5a059] uppercase font-bold">Daily Yield</span>
                            <div className="text-sm font-black text-[#c5a059] mt-0.5">
                              +{formatCurrency(inv.dailyEarningsInr)}
                            </div>
                          </div>

                          <div className="p-2.5 rounded-xl bg-[#171717] border border-white/5">
                            <span className="text-[10px] text-[#737373] uppercase font-bold">Total Earned</span>
                            <div className="text-sm font-extrabold text-white mt-0.5">
                              {formatCurrency(inv.earnedSoFarInr)}
                            </div>
                          </div>
                        </div>

                        {/* Progress Bar */}
                        <div className="space-y-1 pt-1">
                          <div className="flex justify-between text-[11px] text-[#a3a3a3] font-semibold">
                            <span>Maturity Timeline: {inv.daysActive} / {inv.totalDays} Days</span>
                            <span>{progressPct}%</span>
                          </div>
                          <div className="w-full h-2 bg-[#222] rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-[#c5a059] to-[#dfc082] rounded-full transition-all duration-500"
                              style={{ width: `${progressPct}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Claim Daily Button */}
                      <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                        <span className="text-[11px] text-[#737373]">
                          Started: {new Date(inv.startDate).toLocaleDateString('en-IN')}
                        </span>
                        <button
                          onClick={() => handleClaimSingle(inv.id, inv.title)}
                          className="px-4 py-2 rounded-xl bg-[#c5a059] hover:bg-[#d6b26d] text-black font-bold text-xs flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-black" />
                          <span>Claim Today (+{formatCurrency(inv.dailyEarningsInr)})</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab Content 3: 12-Level Team Hierarchy */}
        {activeTab === 'team' && (
          <div className="space-y-4 animate-in fade-in duration-300">
            <div className="p-5 rounded-2xl bg-[#141414] border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Users className="w-7 h-7 text-[#c5a059] shrink-0" />
                <div>
                  <h4 className="text-sm font-bold text-white font-heading">
                    12-Level Matrix Network Downline
                  </h4>
                  <p className="text-xs text-[#a3a3a3]">
                    Earn 5% on Level 1 direct sponsors and 1% on each downline deposit across Levels 2 through 12.
                  </p>
                </div>
              </div>
              <div className="text-xs font-bold text-[#c5a059] bg-[#1a1a1a] px-3 py-1.5 rounded-xl border border-[#c5a059]/30 shadow-2xs">
                Total Referral Commission: {formatCurrency(user.referralBalance)}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {teamMembers.map((member) => (
                <div
                  key={member.id}
                  className="rounded-2xl bg-[#121212] p-5 border border-white/10 shadow-xs space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-full bg-[#1c1c1c] text-[#c5a059] border border-[#c5a059]/30 font-bold flex items-center justify-center text-xs">
                        L{member.level}
                      </div>
                      <div>
                        <div className="font-bold text-white text-sm">{member.name}</div>
                        <div className="text-[11px] text-[#737373] font-mono">ID: {member.memberId}</div>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 bg-[#181818] text-[#c5a059] rounded border border-[#c5a059]/30">
                      Level {member.level}
                    </span>
                  </div>

                  <div className="pt-2 border-t border-white/10 flex justify-between text-xs">
                    <div>
                      <span className="text-[#737373] block text-[10px]">Deposit Volume</span>
                      <strong className="text-white">{formatCurrency(member.investmentInr)}</strong>
                    </div>
                    <div className="text-right">
                      <span className="text-[#737373] block text-[10px]">Your Commission</span>
                      <strong className="text-[#c5a059] font-bold">+{formatCurrency(member.commissionEarnedInr)}</strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </section>
  );
};
