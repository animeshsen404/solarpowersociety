import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Building2,
  QrCode,
  Coins,
  CheckCircle2,
  XCircle,
  Clock,
  RefreshCw,
  Search,
  Check,
  Copy,
  Lock,
  ArrowRight,
  AlertCircle,
  Save,
  Users,
  Eye,
  CreditCard,
  Hash,
  Sparkles,
  Download,
  UserPlus,
  ArrowDownUp,
  DollarSign,
  TrendingUp,
  Landmark,
  FileSpreadsheet,
  CheckCircle,
  Ban,
  BadgeCheck,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useAuth } from '../context/AuthContext';
import { useWallet } from '../context/WalletContext';
import { useTheme } from '../context/ThemeContext';

export interface AdminGateways {
  id?: number;
  upiId: string;
  upiHolderName: string;
  upiQrUrl?: string;
  bankName: string;
  accountHolderName: string;
  accountNumber: string;
  ifscCode: string;
  branchName: string;
  accountType: string;
  usdtBep20Address: string;
  usdtTrc20Address?: string;
  minDepositInr: string;
  minDepositUsdt: string;
  depositNotice: string;
}

export interface DepositRequestItem {
  id: number;
  txId: string;
  userId: number;
  type: string;
  category: string;
  amountInr: string;
  amountUsdt: string;
  status: 'Pending' | 'Completed' | 'Rejected';
  description: string;
  method: string;
  txHash: string; // UTR
  senderName?: string;
  senderUpi?: string;
  proofNote?: string;
  adminRemark?: string;
  approvedAt?: string;
  createdAt: string;
  userMemberId: string;
  userName: string;
  userEmail: string;
  userPhone: string;
}

export interface ClientRecord {
  user: {
    id: number;
    uid: string;
    memberId: string;
    fullName: string;
    email: string;
    phone: string;
    avatarUrl: string;
    sponsorId: string;
    rank: string;
    role: string;
    isActive: number;
    createdAt: string;
    updatedAt: string;
  };
  banking: {
    id: number;
    userId: number;
    accountHolderName: string;
    bankName: string;
    accountNumber: string;
    ifscCode: string;
    accountType: string;
    branchName: string;
    upiId: string;
    usdtBep20Address: string;
    panNumber: string;
    isVerified: number;
  } | null;
  account: {
    id: number;
    userId: number;
    mainBalanceInr: string;
    roiBalanceInr: string;
    referralBalanceInr: string;
    lockedFdBalanceInr: string;
    totalDepositedInr: string;
    totalWithdrawnInr: string;
    totalEarnedInr: string;
  } | null;
  stats: {
    count: number;
    totalDeposit: number;
    totalWithdraw: number;
  };
}

export const AdminPanel: React.FC = () => {
  const { sqlUser, firebaseUser } = useAuth();
  const { refreshWalletData } = useWallet();
  const { isDark } = useTheme();

  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(false);
  const [adminPin] = useState<string>('7788');
  const [pinInput, setPinInput] = useState<string>('');
  const [pinError, setPinError] = useState<string | null>(null);

  const [currentTab, setCurrentTab] = useState<'verification' | 'clients' | 'gateways'>('verification');

  // Deposits State
  const [deposits, setDeposits] = useState<DepositRequestItem[]>([]);
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'Pending' | 'Completed' | 'Rejected'>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loadingDeposits, setLoadingDeposits] = useState<boolean>(false);
  const [processingTxId, setProcessingTxId] = useState<string | null>(null);

  // Clients Database State
  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [loadingClients, setLoadingClients] = useState<boolean>(false);
  const [clientSearch, setClientSearch] = useState<string>('');
  const [clientStatusFilter, setClientStatusFilter] = useState<'ALL' | 'ACTIVE' | 'SUSPENDED' | 'ADMIN'>('ALL');
  
  // Modals for Client management
  const [selectedClient, setSelectedClient] = useState<ClientRecord | null>(null);
  const [isAdjustBalanceOpen, setIsAdjustBalanceOpen] = useState<boolean>(false);
  const [adjustAmount, setAdjustAmount] = useState<string>('');
  const [adjustType, setAdjustType] = useState<'CREDIT' | 'DEBIT'>('CREDIT');
  const [adjustWallet, setAdjustWallet] = useState<'main' | 'roi' | 'referral'>('main');
  const [adjustReason, setAdjustReason] = useState<string>('Administrative reconciliation');
  const [isSubmittingAdjust, setIsSubmittingAdjust] = useState<boolean>(false);

  const [isAddClientOpen, setIsAddClientOpen] = useState<boolean>(false);
  const [newClientForm, setNewClientForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    sponsorId: 'SPS-SYSTEM',
    rank: 'Green Solar Member',
    role: 'user',
    initialBalanceInr: 100,
    bankName: '',
    accountNumber: '',
    ifscCode: '',
    upiId: '',
    panNumber: '',
  });
  const [isSubmittingNewClient, setIsSubmittingNewClient] = useState<boolean>(false);

  // Rejection modal
  const [rejectingTx, setRejectingTx] = useState<DepositRequestItem | null>(null);
  const [rejectReason, setRejectReason] = useState<string>('Payment not received in company bank statement / invalid UTR');

  // Gateway Settings State
  const [gateways, setGateways] = useState<AdminGateways>({
    upiId: 'solarpowersociety@icici',
    upiHolderName: 'SolarPower Society Clean Energy Escrow',
    bankName: 'ICICI Bank (Clean Energy Division)',
    accountHolderName: 'SolarPower Society Escrow Trust',
    accountNumber: '490201009841',
    ifscCode: 'ICIC0004902',
    branchName: 'Connaught Place, New Delhi',
    accountType: 'Current Account',
    usdtBep20Address: '0x71C2836248bF2d5f3099951f28bAa41235F8E24D',
    usdtTrc20Address: 'TXu58yJk8Bf2d5f3099951f28bAa41235F',
    minDepositInr: '200.00',
    minDepositUsdt: '2.00',
    depositNotice: 'Please transfer amount to the official company bank/UPI/USDT details above and submit your 12-digit UTR for instant verification.',
  });
  const [savingGateways, setSavingGateways] = useState(false);
  const [gatewayMessage, setGatewayMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Auto-authenticate if logged in user is admin email or has admin role
  useEffect(() => {
    if (sqlUser?.role === 'admin' || firebaseUser?.email === 'sharspireanimesh@gmail.com') {
      setIsAdminAuthenticated(true);
    }
  }, [sqlUser, firebaseUser]);

  // Fetch deposits
  const fetchDeposits = async () => {
    setLoadingDeposits(true);
    try {
      const res = await fetch('/api/admin/deposits');
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setDeposits(data.deposits);
        }
      }
    } catch (err) {
      console.error('Failed to load deposits:', err);
    } finally {
      setLoadingDeposits(false);
    }
  };

  // Fetch clients
  const fetchClients = async () => {
    setLoadingClients(true);
    try {
      const res = await fetch('/api/admin/users');
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.clients) {
          setClients(data.clients);
        }
      }
    } catch (err) {
      console.error('Failed to load client database:', err);
    } finally {
      setLoadingClients(false);
    }
  };

  // Fetch gateway settings
  const fetchGateways = async () => {
    try {
      const res = await fetch('/api/payment/gateways');
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.gateways) {
          setGateways(data.gateways);
        }
      }
    } catch (err) {
      console.error('Failed to load gateways:', err);
    }
  };

  useEffect(() => {
    fetchGateways();
    fetchDeposits();
    fetchClients();
  }, []);

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === '7788' || pinInput === 'admin123' || pinInput === adminPin) {
      setIsAdminAuthenticated(true);
      setPinError(null);
      fetchDeposits();
      fetchGateways();
      fetchClients();
    } else {
      setPinError('Invalid Admin Access Key. Default Master Key is 7788.');
    }
  };

  // Verify Deposit (Approve)
  const handleApproveDeposit = async (tx: DepositRequestItem) => {
    setProcessingTxId(tx.txId);
    try {
      const res = await fetch('/api/admin/deposits/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          txId: tx.txId,
          action: 'APPROVE',
          adminRemark: `Verified against official statement on ${new Date().toLocaleDateString('en-IN')}`,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        confetti({
          particleCount: 60,
          spread: 60,
          origin: { y: 0.5 },
          colors: ['#22c55e', '#eab308'],
        });
        await fetchDeposits();
        await fetchClients();
        refreshWalletData();
      } else {
        alert(data.error || 'Failed to authenticate deposit.');
      }
    } catch (err) {
      console.error('Verification error:', err);
    } finally {
      setProcessingTxId(null);
    }
  };

  // Reject Deposit
  const handleConfirmReject = async () => {
    if (!rejectingTx) return;
    setProcessingTxId(rejectingTx.txId);
    try {
      const res = await fetch('/api/admin/deposits/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          txId: rejectingTx.txId,
          action: 'REJECT',
          adminRemark: rejectReason,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setRejectingTx(null);
        await fetchDeposits();
      } else {
        alert(data.error || 'Failed to reject deposit.');
      }
    } catch (err) {
      console.error('Rejection error:', err);
    } finally {
      setProcessingTxId(null);
    }
  };

  // Save Gateway Settings
  const handleSaveGateways = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingGateways(true);
    setGatewayMessage(null);

    try {
      const res = await fetch('/api/admin/payment-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(gateways),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setGateways(data.gateways);
        setGatewayMessage({
          type: 'success',
          text: 'Payment gateway bank & UPI credentials updated successfully! All clients will now deposit into these accounts.',
        });
      } else {
        setGatewayMessage({
          type: 'error',
          text: data.error || 'Failed to update gateway settings.',
        });
      }
    } catch (err: any) {
      setGatewayMessage({
        type: 'error',
        text: err.message || 'Network error updating gateways.',
      });
    } finally {
      setSavingGateways(false);
    }
  };

  // Handle Client Balance Adjustment (Credit / Debit)
  const handleAdjustBalanceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClient) return;

    const amountNum = parseFloat(adjustAmount);
    if (isNaN(amountNum) || amountNum <= 0) {
      alert('Please enter a valid positive adjustment amount.');
      return;
    }

    setIsSubmittingAdjust(true);
    try {
      const res = await fetch('/api/admin/users/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: selectedClient.user.id,
          adjustBalanceInr: amountNum,
          adjustType,
          adjustWallet,
          reason: adjustReason,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        alert(`Successfully ${adjustType === 'CREDIT' ? 'credited' : 'debited'} ₹${amountNum} to ${selectedClient.user.fullName}'s ${adjustWallet} balance.`);
        setIsAdjustBalanceOpen(false);
        setAdjustAmount('');
        await fetchClients();
        refreshWalletData();
      } else {
        alert(data.error || 'Failed to adjust balance.');
      }
    } catch (err) {
      console.error('Error adjusting balance:', err);
    } finally {
      setIsSubmittingAdjust(false);
    }
  };

  // Toggle Client Active / Suspended
  const handleToggleClientStatus = async (client: ClientRecord) => {
    const newStatus = client.user.isActive ? 0 : 1;
    const confirmMsg = client.user.isActive
      ? `Are you sure you want to suspend client ${client.user.fullName} (${client.user.memberId})?`
      : `Activate client ${client.user.fullName} (${client.user.memberId})?`;

    if (!window.confirm(confirmMsg)) return;

    try {
      const res = await fetch('/api/admin/users/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: client.user.id,
          isActive: newStatus,
        }),
      });

      if (res.ok) {
        await fetchClients();
      }
    } catch (err) {
      console.error('Error toggling client status:', err);
    }
  };

  // Submit Manual Add Client
  const handleCreateNewClient = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingNewClient(true);
    try {
      const res = await fetch('/api/admin/users/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newClientForm),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        alert(`Client ${newClientForm.fullName} registered successfully in PostgreSQL with Member ID: ${data.client.user.memberId}`);
        setIsAddClientOpen(false);
        setNewClientForm({
          fullName: '',
          email: '',
          phone: '',
          sponsorId: 'SPS-SYSTEM',
          rank: 'Green Solar Member',
          role: 'user',
          initialBalanceInr: 100,
          bankName: '',
          accountNumber: '',
          ifscCode: '',
          upiId: '',
          panNumber: '',
        });
        await fetchClients();
      } else {
        alert(data.error || 'Failed to create client.');
      }
    } catch (err) {
      console.error('Error creating client:', err);
    } finally {
      setIsSubmittingNewClient(false);
    }
  };

  // Filtered deposits
  const filteredDeposits = deposits.filter((item) => {
    const matchesStatus = filterStatus === 'ALL' || item.status === filterStatus;
    const query = searchQuery.toLowerCase();
    const matchesQuery =
      !query ||
      item.txId.toLowerCase().includes(query) ||
      item.txHash?.toLowerCase().includes(query) ||
      item.userName?.toLowerCase().includes(query) ||
      item.userEmail?.toLowerCase().includes(query) ||
      item.userMemberId?.toLowerCase().includes(query) ||
      item.amountInr.includes(query);
    return matchesStatus && matchesQuery;
  });

  // Filtered clients
  const filteredClients = clients.filter((c) => {
    const q = clientSearch.toLowerCase();
    const matchesSearch =
      !q ||
      c.user.fullName.toLowerCase().includes(q) ||
      c.user.email.toLowerCase().includes(q) ||
      c.user.memberId.toLowerCase().includes(q) ||
      (c.user.phone && c.user.phone.toLowerCase().includes(q)) ||
      (c.user.sponsorId && c.user.sponsorId.toLowerCase().includes(q)) ||
      (c.banking?.bankName && c.banking.bankName.toLowerCase().includes(q)) ||
      (c.banking?.accountNumber && c.banking.accountNumber.toLowerCase().includes(q));

    const matchesStatus =
      clientStatusFilter === 'ALL' ||
      (clientStatusFilter === 'ACTIVE' && c.user.isActive === 1) ||
      (clientStatusFilter === 'SUSPENDED' && c.user.isActive === 0) ||
      (clientStatusFilter === 'ADMIN' && c.user.role === 'admin');

    return matchesSearch && matchesStatus;
  });

  const pendingCount = deposits.filter((d) => d.status === 'Pending').length;
  const approvedTotalInr = deposits
    .filter((d) => d.status === 'Completed')
    .reduce((acc, d) => acc + parseFloat(d.amountInr || '0'), 0);
  const pendingTotalInr = deposits
    .filter((d) => d.status === 'Pending')
    .reduce((acc, d) => acc + parseFloat(d.amountInr || '0'), 0);

  // Client stats
  const totalClientCount = clients.length;
  const activeClientCount = clients.filter(c => c.user.isActive === 1).length;
  const totalMainBalanceSum = clients.reduce((acc, c) => acc + parseFloat(c.account?.mainBalanceInr || '0'), 0);
  const totalEarnedSum = clients.reduce((acc, c) => acc + parseFloat(c.account?.totalEarnedInr || '0'), 0);

  // Login Gate if not authenticated
  if (!isAdminAuthenticated) {
    return (
      <div className={`max-w-md mx-auto my-12 p-8 rounded-3xl border shadow-2xl text-center space-y-6 ${
        isDark ? 'bg-[#121212] border-white/15 text-white' : 'bg-white border-slate-200 text-slate-900'
      }`}>
        <div className="w-16 h-16 rounded-2xl bg-[#c5a059]/10 text-[#c5a059] border border-[#c5a059]/40 flex items-center justify-center mx-auto shadow-inner">
          <ShieldCheck className="w-8 h-8 text-[#c5a059]" />
        </div>
        <div>
          <h2 className="text-2xl font-black font-heading">
            Admin <span className="text-[#c5a059] font-serif-luxury italic">Authentication Portal</span>
          </h2>
          <p className={`text-xs mt-1.5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            Manage client database ledgers, verify incoming payments &amp; configure official bank / UPI deposit channels.
          </p>
        </div>

        {pinError && (
          <div className="p-3 rounded-xl bg-rose-950/80 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{pinError}</span>
          </div>
        )}

        <form onSubmit={handlePinSubmit} className="space-y-4">
          <div>
            <label className={`block text-xs font-bold mb-1 text-left uppercase tracking-wider ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              Admin Access Key / PIN
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="Enter Admin Key (Default: 7788)"
                className={`w-full pl-10 pr-4 py-3 border rounded-xl text-sm font-mono focus:outline-hidden focus:border-[#c5a059] ${
                  isDark ? 'bg-[#0a0a0a] border-white/15 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                }`}
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#c5a059] hover:bg-[#dfc082] text-slate-950 font-black text-xs uppercase tracking-wider transition-all shadow-md cursor-pointer flex items-center justify-center gap-2"
          >
            <span>Unlock Admin Desk</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className={`p-3 rounded-xl border text-[11px] ${
          isDark ? 'bg-[#181818] border-white/10 text-slate-400' : 'bg-slate-100 border-slate-200 text-slate-600'
        }`}>
          Master Testing Key: <strong className="text-[#c5a059] font-mono">7788</strong> &bull; Cloud SQL PostgreSQL Connected
        </div>
      </div>
    );
  }

  return (
    <div className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 ${isDark ? 'text-white' : 'text-slate-900'}`}>
      
      {/* Top Banner / Admin Header */}
      <div className={`rounded-3xl border p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl ${
        isDark ? 'bg-[#121212] border-white/15' : 'bg-white border-slate-200'
      }`}>
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#c5a059]/10 text-[#c5a059] border border-[#c5a059]/40 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-[#c5a059] text-slate-950 text-[10px] font-black uppercase px-2 py-0.5 rounded">
                Master SuperAdmin Desk
              </span>
              <span className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                PostgreSQL Enterprise Database Live
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black font-heading mt-1">
              Client Database, <span className="text-[#c5a059] font-serif-luxury italic">Gateways &amp; Ledger Desk</span>
            </h1>
          </div>
        </div>

        {/* Tab Selection */}
        <div className={`flex p-1 rounded-2xl border w-full md:w-auto ${
          isDark ? 'bg-[#181818] border-white/10' : 'bg-slate-100 border-slate-300'
        }`}>
          <button
            onClick={() => setCurrentTab('verification')}
            className={`flex-1 md:flex-none px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 ${
              currentTab === 'verification'
                ? 'bg-[#c5a059] text-slate-950 font-black shadow-xs'
                : isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Verify Deposits</span>
            {pendingCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-rose-500 text-white text-[10px] font-black">
                {pendingCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setCurrentTab('clients')}
            className={`flex-1 md:flex-none px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 ${
              currentTab === 'clients'
                ? 'bg-[#c5a059] text-slate-950 font-black shadow-xs'
                : isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Client Database ({totalClientCount})</span>
          </button>

          <button
            onClick={() => setCurrentTab('gateways')}
            className={`flex-1 md:flex-none px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 ${
              currentTab === 'gateways'
                ? 'bg-[#c5a059] text-slate-950 font-black shadow-xs'
                : isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Set Admin Bank &amp; UPI</span>
          </button>
        </div>
      </div>

      {/* Metrics Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className={`p-5 rounded-2xl border space-y-1 ${
          isDark ? 'bg-[#141414] border-white/10' : 'bg-white border-slate-200'
        }`}>
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Pending Authentications</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black font-heading">
            {pendingCount} Requests
          </div>
          <p className="text-[11px] text-amber-500 font-semibold">
            ₹{pendingTotalInr.toLocaleString('en-IN')} awaiting statement check
          </p>
        </div>

        <div className={`p-5 rounded-2xl border space-y-1 ${
          isDark ? 'bg-[#141414] border-white/10' : 'bg-white border-slate-200'
        }`}>
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Approved Deposits</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-black font-heading">
            ₹{approvedTotalInr.toLocaleString('en-IN')}
          </div>
          <p className="text-[11px] text-emerald-500 font-semibold">
            Verified &amp; credited in PostgreSQL
          </p>
        </div>

        <div className={`p-5 rounded-2xl border space-y-1 ${
          isDark ? 'bg-[#141414] border-white/10' : 'bg-white border-slate-200'
        }`}>
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Registered Clients</span>
            <Users className="w-4 h-4 text-[#c5a059]" />
          </div>
          <div className="text-2xl font-black font-heading text-[#c5a059]">
            {totalClientCount} Accounts
          </div>
          <p className="text-[11px] text-slate-400">
            {activeClientCount} Active &bull; ₹{totalMainBalanceSum.toLocaleString('en-IN')} total client balances
          </p>
        </div>

        <div className={`p-5 rounded-2xl border space-y-1 ${
          isDark ? 'bg-[#141414] border-white/10' : 'bg-white border-slate-200'
        }`}>
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Active Admin UPI &amp; Bank</span>
            <QrCode className="w-4 h-4 text-[#c5a059]" />
          </div>
          <div className="text-xs font-mono font-bold text-[#c5a059] truncate">
            {gateways.upiId}
          </div>
          <p className="text-[11px] text-slate-400 truncate">
            {gateways.bankName} &bull; A/C {gateways.accountNumber}
          </p>
        </div>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* TAB 1: DEPOSIT AUTHENTICATION & VERIFICATION DESK */}
      {/* ------------------------------------------------------------- */}
      {currentTab === 'verification' && (
        <div className="space-y-6">
          {/* Filter Bar */}
          <div className={`flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-4 rounded-2xl border ${
            isDark ? 'bg-[#121212] border-white/10' : 'bg-white border-slate-200'
          }`}>
            <div className="flex items-center gap-2 overflow-x-auto">
              {(['ALL', 'Pending', 'Completed', 'Rejected'] as const).map((status) => (
                <button
                  key={status}
                  onClick={() => setFilterStatus(status)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    filterStatus === status
                      ? 'bg-[#c5a059] text-slate-950 font-black'
                      : isDark ? 'bg-[#1a1a1a] text-slate-400 hover:text-white' : 'bg-slate-100 text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {status === 'ALL' ? 'All Transactions' : status}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search UTR, name, email..."
                  className={`w-full pl-8 pr-3 py-1.5 border rounded-xl text-xs focus:outline-hidden focus:border-[#c5a059] ${
                    isDark ? 'bg-[#0a0a0a] border-white/15 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                  }`}
                />
              </div>

              <button
                onClick={fetchDeposits}
                disabled={loadingDeposits}
                title="Refresh from PostgreSQL"
                className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                  isDark ? 'bg-[#1a1a1a] hover:bg-[#252525] text-white border-white/10' : 'bg-slate-100 hover:bg-slate-200 text-slate-900 border-slate-300'
                }`}
              >
                <RefreshCw className={`w-4 h-4 ${loadingDeposits ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {/* Deposits List */}
          {filteredDeposits.length === 0 ? (
            <div className={`text-center py-16 rounded-3xl border p-8 space-y-3 ${
              isDark ? 'bg-[#121212] border-white/10' : 'bg-white border-slate-200'
            }`}>
              <Clock className="w-10 h-10 text-slate-400 mx-auto" />
              <h3 className="text-lg font-bold">No Deposit Requests Found</h3>
              <p className={`text-xs max-w-md mx-auto ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                When clients transfer funds via UPI, Bank Transfer, or USDT and submit their UTR / Reference ID, they will appear here instantly for your authentication.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredDeposits.map((item) => (
                <div
                  key={item.txId}
                  className={`p-5 rounded-2xl border transition-all ${
                    item.status === 'Pending'
                      ? isDark 
                        ? 'bg-[#151515] border-amber-500/40 shadow-lg shadow-amber-500/5' 
                        : 'bg-amber-50/50 border-amber-400 shadow-md'
                      : item.status === 'Completed'
                      ? isDark ? 'bg-[#111] border-emerald-500/30' : 'bg-white border-emerald-300'
                      : isDark ? 'bg-[#111] border-rose-500/30 opacity-75' : 'bg-white border-rose-300 opacity-75'
                  }`}
                >
                  <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                    
                    {/* Left: User & Amount Info */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className={`font-mono text-xs font-bold text-[#c5a059] px-2 py-0.5 rounded border border-[#c5a059]/30 ${
                          isDark ? 'bg-[#1c1c1c]' : 'bg-amber-50'
                        }`}>
                          {item.txId}
                        </span>
                        
                        <span
                          className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full flex items-center gap-1 ${
                            item.status === 'Pending'
                              ? 'bg-amber-950/80 text-amber-300 border border-amber-500/50'
                              : item.status === 'Completed'
                              ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/50'
                              : 'bg-rose-950/80 text-rose-300 border border-rose-500/50'
                          }`}
                        >
                          {item.status === 'Pending' && <Clock className="w-3 h-3" />}
                          {item.status === 'Completed' && <CheckCircle2 className="w-3 h-3" />}
                          {item.status === 'Rejected' && <XCircle className="w-3 h-3" />}
                          <span>{item.status}</span>
                        </span>

                        <span className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                          {new Date(item.createdAt).toLocaleString('en-IN')}
                        </span>
                      </div>

                      <div className="flex items-baseline gap-3">
                        <span className="text-2xl font-black font-heading">
                          ₹{parseFloat(item.amountInr).toLocaleString('en-IN')}
                        </span>
                        <span className={`text-xs font-semibold ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                          ({item.amountUsdt} USDT via {item.method})
                        </span>
                      </div>

                      <div className={`flex items-center gap-3 text-xs flex-wrap ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                        <span>
                          Investor: <strong className={isDark ? 'text-white' : 'text-slate-900'}>{item.userName}</strong> ({item.userMemberId})
                        </span>
                        <span>&bull;</span>
                        <span>{item.userEmail}</span>
                      </div>
                    </div>

                    {/* Middle: UTR & Proof Inspection */}
                    <div className={`p-3.5 rounded-xl border space-y-1.5 min-w-[280px] ${
                      isDark ? 'bg-[#0d0d0d] border-white/10' : 'bg-slate-50 border-slate-200'
                    }`}>
                      <div className="text-[11px] font-bold text-[#c5a059] uppercase tracking-wider flex items-center justify-between">
                        <span>Payment Proof Reference</span>
                        <Hash className="w-3 h-3" />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <span className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>UTR / TX Ref:</span>
                        <strong className="text-xs font-mono text-emerald-500">
                          {item.txHash || 'Not Provided'}
                        </strong>
                      </div>

                      {item.senderName && (
                        <div className="flex items-center justify-between text-xs">
                          <span className={isDark ? 'text-slate-400' : 'text-slate-500'}>Sender Name:</span>
                          <span className="font-semibold">{item.senderName}</span>
                        </div>
                      )}

                      {item.senderUpi && (
                        <div className="flex items-center justify-between text-xs">
                          <span className={isDark ? 'text-slate-400' : 'text-slate-500'}>Sender UPI:</span>
                          <span className="text-[#c5a059] font-mono">{item.senderUpi}</span>
                        </div>
                      )}

                      {item.adminRemark && (
                        <div className="pt-1 text-[11px] text-slate-400 italic border-t border-white/5">
                          Admin Note: {item.adminRemark}
                        </div>
                      )}
                    </div>

                    {/* Right: Actions */}
                    {item.status === 'Pending' ? (
                      <div className="flex items-center gap-2 w-full lg:w-auto">
                        <button
                          onClick={() => setRejectingTx(item)}
                          disabled={processingTxId === item.txId}
                          className="flex-1 lg:flex-none px-4 py-2.5 rounded-xl bg-rose-950/70 hover:bg-rose-900 text-rose-300 border border-rose-600/40 text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
                        >
                          Reject
                        </button>

                        <button
                          onClick={() => handleApproveDeposit(item)}
                          disabled={processingTxId === item.txId}
                          className="flex-1 lg:flex-none px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black transition-all cursor-pointer shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-1.5 disabled:opacity-50"
                        >
                          {processingTxId === item.txId ? (
                            <div className="w-3.5 h-3.5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <>
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Verify &amp; Credit Balance</span>
                            </>
                          )}
                        </button>
                      </div>
                    ) : (
                      <div className="text-xs text-slate-400 text-right">
                        {item.status === 'Completed' ? (
                          <span className="text-emerald-500 font-semibold flex items-center gap-1">
                            <CheckCircle2 className="w-4 h-4" /> Credited to Wallet
                          </span>
                        ) : (
                          <span className="text-rose-500 font-semibold flex items-center gap-1">
                            <XCircle className="w-4 h-4" /> Rejected
                          </span>
                        )}
                      </div>
                    )}

                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* TAB 2: CLIENT DATABASE & ENTERPRISE LEDGERS */}
      {/* ------------------------------------------------------------- */}
      {currentTab === 'clients' && (
        <div className="space-y-6">
          {/* Controls Bar: Search, Status Filter, Export CSV & Add Client */}
          <div className={`p-4 rounded-2xl border flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 ${
            isDark ? 'bg-[#121212] border-white/10' : 'bg-white border-slate-200'
          }`}>
            <div className="flex items-center gap-2 overflow-x-auto">
              {(['ALL', 'ACTIVE', 'SUSPENDED', 'ADMIN'] as const).map((status) => (
                <button
                  key={status}
                  onClick={() => setClientStatusFilter(status)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    clientStatusFilter === status
                      ? 'bg-[#c5a059] text-slate-950 font-black'
                      : isDark ? 'bg-[#1a1a1a] text-slate-400 hover:text-white' : 'bg-slate-100 text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {status === 'ALL' ? 'All Clients' : status}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={clientSearch}
                  onChange={(e) => setClientSearch(e.target.value)}
                  placeholder="Search name, ID, phone, bank..."
                  className={`w-full pl-8 pr-3 py-1.5 border rounded-xl text-xs focus:outline-hidden focus:border-[#c5a059] ${
                    isDark ? 'bg-[#0a0a0a] border-white/15 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                  }`}
                />
              </div>

              {/* Add Client Button */}
              <button
                onClick={() => setIsAddClientOpen(true)}
                className="px-3.5 py-1.5 rounded-xl bg-[#c5a059] hover:bg-[#dfc082] text-slate-950 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>+ Add Client</span>
              </button>

              {/* Export CSV Button */}
              <a
                href="/api/admin/users/export"
                download
                className={`px-3.5 py-1.5 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  isDark ? 'bg-[#1a1a1a] hover:bg-[#252525] text-slate-200 border-white/10' : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300'
                }`}
                title="Download full client records in CSV spreadsheet"
              >
                <Download className="w-3.5 h-3.5 text-emerald-500" />
                <span>Export CSV</span>
              </a>

              <button
                onClick={fetchClients}
                disabled={loadingClients}
                title="Refresh Clients"
                className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                  isDark ? 'bg-[#1a1a1a] hover:bg-[#252525] text-white border-white/10' : 'bg-slate-100 hover:bg-slate-200 text-slate-900 border-slate-300'
                }`}
              >
                <RefreshCw className={`w-4 h-4 ${loadingClients ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>

          {/* Clients Live Table */}
          <div className={`rounded-3xl border overflow-hidden shadow-xl ${
            isDark ? 'bg-[#121212] border-white/10' : 'bg-white border-slate-200'
          }`}>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className={`text-[11px] font-bold uppercase tracking-wider border-b ${
                  isDark ? 'bg-[#0f0f0f] border-white/10 text-slate-400' : 'bg-slate-100 border-slate-200 text-slate-600'
                }`}>
                  <tr>
                    <th className="py-3.5 px-4">Member ID</th>
                    <th className="py-3.5 px-4">Investor Profile</th>
                    <th className="py-3.5 px-4">Sponsor &amp; Rank</th>
                    <th className="py-3.5 px-4">Status &amp; Role</th>
                    <th className="py-3.5 px-4 text-right">Main Balance</th>
                    <th className="py-3.5 px-4 text-right">ROI / Referral Yield</th>
                    <th className="py-3.5 px-4">Bank Verification</th>
                    <th className="py-3.5 px-4 text-center">Ledger Actions</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${isDark ? 'divide-white/5' : 'divide-slate-200'}`}>
                  {filteredClients.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-12 text-center text-slate-400">
                        No clients found matching the search criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredClients.map((client) => {
                      const mainBal = parseFloat(client.account?.mainBalanceInr || '0');
                      const roiBal = parseFloat(client.account?.roiBalanceInr || '0');
                      const refBal = parseFloat(client.account?.referralBalanceInr || '0');
                      const isVerified = client.banking?.isVerified === 1 && client.banking?.accountNumber;

                      return (
                        <tr
                          key={client.user.id}
                          className={`transition-colors ${
                            isDark ? 'hover:bg-white/[0.02]' : 'hover:bg-slate-50'
                          }`}
                        >
                          {/* Member ID */}
                          <td className="py-3.5 px-4 font-mono font-bold text-[#c5a059]">
                            {client.user.memberId}
                          </td>

                          {/* Profile */}
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-2.5">
                              <img
                                src={client.user.avatarUrl}
                                alt="avatar"
                                className="w-8 h-8 rounded-full bg-slate-800"
                              />
                              <div>
                                <div className="font-bold">{client.user.fullName}</div>
                                <div className="text-[11px] text-slate-400">{client.user.email}</div>
                                {client.user.phone && (
                                  <div className="text-[10px] text-slate-500 font-mono">{client.user.phone}</div>
                                )}
                              </div>
                            </div>
                          </td>

                          {/* Sponsor & Rank */}
                          <td className="py-3.5 px-4">
                            <div className="font-semibold text-[11px]">{client.user.rank}</div>
                            <div className="text-[10px] text-slate-400 font-mono">
                              Sponsor: {client.user.sponsorId || 'SPS-SYSTEM'}
                            </div>
                          </td>

                          {/* Status & Role */}
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                                  client.user.isActive
                                    ? 'bg-emerald-500/20 text-emerald-500 border border-emerald-500/30'
                                    : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                                }`}
                              >
                                {client.user.isActive ? 'Active' : 'Suspended'}
                              </span>

                              {client.user.role === 'admin' && (
                                <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-[#c5a059] text-[10px] font-bold border border-amber-500/30">
                                  Admin
                                </span>
                              )}
                            </div>
                          </td>

                          {/* Main Balance */}
                          <td className="py-3.5 px-4 text-right">
                            <span className="font-black text-sm text-emerald-500">
                              ₹{mainBal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                            </span>
                          </td>

                          {/* ROI / Referral */}
                          <td className="py-3.5 px-4 text-right">
                            <div className="text-[11px] font-semibold text-[#c5a059]">
                              ROI: ₹{roiBal.toFixed(2)}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              Ref: ₹{refBal.toFixed(2)}
                            </div>
                          </td>

                          {/* Bank details check */}
                          <td className="py-3.5 px-4">
                            {isVerified ? (
                              <div className="space-y-0.5">
                                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-500">
                                  <BadgeCheck className="w-3.5 h-3.5" />
                                  <span>{client.banking?.bankName}</span>
                                </span>
                                <div className="text-[10px] font-mono text-slate-400">
                                  A/C: {client.banking?.accountNumber}
                                </div>
                              </div>
                            ) : (
                              <span className="text-[11px] text-amber-500 font-semibold flex items-center gap-1">
                                <Clock className="w-3 h-3" /> Pending Details
                              </span>
                            )}
                          </td>

                          {/* Ledger Action Buttons */}
                          <td className="py-3.5 px-4 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              {/* Adjust Balance */}
                              <button
                                onClick={() => {
                                  setSelectedClient(client);
                                  setIsAdjustBalanceOpen(true);
                                }}
                                title="Credit / Debit Client Balance"
                                className={`p-1.5 rounded-lg border text-emerald-500 transition-colors cursor-pointer ${
                                  isDark ? 'bg-[#1c1c1c] border-emerald-500/30 hover:bg-emerald-950/40' : 'bg-emerald-50 border-emerald-300 hover:bg-emerald-100'
                                }`}
                              >
                                <ArrowDownUp className="w-3.5 h-3.5" />
                              </button>

                              {/* View Details Drawer */}
                              <button
                                onClick={() => setSelectedClient(client)}
                                title="View Full Dossier"
                                className={`p-1.5 rounded-lg border text-[#c5a059] transition-colors cursor-pointer ${
                                  isDark ? 'bg-[#1c1c1c] border-[#c5a059]/30 hover:bg-amber-950/40' : 'bg-amber-50 border-amber-300 hover:bg-amber-100'
                                }`}
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>

                              {/* Toggle Status */}
                              <button
                                onClick={() => handleToggleClientStatus(client)}
                                title={client.user.isActive ? 'Suspend Client' : 'Activate Client'}
                                className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                                  client.user.isActive
                                    ? isDark ? 'bg-[#1c1c1c] border-rose-500/30 text-rose-400 hover:bg-rose-950/40' : 'bg-rose-50 border-rose-300 text-rose-600 hover:bg-rose-100'
                                    : isDark ? 'bg-[#1c1c1c] border-emerald-500/30 text-emerald-400 hover:bg-emerald-950/40' : 'bg-emerald-50 border-emerald-300 text-emerald-600 hover:bg-emerald-100'
                                }`}
                              >
                                {client.user.isActive ? <Ban className="w-3.5 h-3.5" /> : <CheckCircle className="w-3.5 h-3.5" />}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* TAB 3: SET ADMIN PAYMENT GATEWAYS (BANK, UPI, QR, USDT) */}
      {/* ------------------------------------------------------------- */}
      {currentTab === 'gateways' && (
        <div className="space-y-6">
          <div className={`p-6 rounded-3xl border space-y-6 ${
            isDark ? 'bg-[#121212] border-white/15' : 'bg-white border-slate-200'
          }`}>
            <div>
              <h3 className="text-xl font-bold font-heading">
                Admin Receiving <span className="text-[#c5a059] font-serif-luxury italic">Accounts Configuration</span>
              </h3>
              <p className={`text-xs mt-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                Clients will see these exact banking and UPI credentials in their Deposit Modal. All client deposits will be routed to your configured bank account and UPI ID.
              </p>
            </div>

            {gatewayMessage && (
              <div
                className={`p-4 rounded-2xl text-xs flex items-center gap-3 ${
                  gatewayMessage.type === 'success'
                    ? 'bg-emerald-950/80 border border-emerald-500/40 text-emerald-300'
                    : 'bg-rose-950/80 border border-rose-500/40 text-rose-300'
                }`}
              >
                {gatewayMessage.type === 'success' ? (
                  <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-400" />
                ) : (
                  <AlertCircle className="w-5 h-5 shrink-0 text-rose-400" />
                )}
                <span>{gatewayMessage.text}</span>
              </div>
            )}

            <form onSubmit={handleSaveGateways} className="space-y-6">
              {/* Section 1: Admin UPI Setup */}
              <div className={`p-5 rounded-2xl border space-y-4 ${
                isDark ? 'bg-[#0f0f0f] border-white/10' : 'bg-slate-50 border-slate-200'
              }`}>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#c5a059]">
                  <QrCode className="w-4 h-4" />
                  <span>Admin UPI (VPA) &amp; QR Settings</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={`block text-xs font-bold mb-1.5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                      Admin UPI ID (VPA) *
                    </label>
                    <input
                      type="text"
                      required
                      value={gateways.upiId}
                      onChange={(e) => setGateways({ ...gateways, upiId: e.target.value })}
                      placeholder="e.g. solarpowersociety@icici or 9876543210@paytm"
                      className={`w-full px-4 py-2.5 border rounded-xl text-sm font-mono focus:outline-hidden focus:border-[#c5a059] ${
                        isDark ? 'bg-[#050505] border-white/15 text-white' : 'bg-white border-slate-300 text-slate-900'
                      }`}
                    />
                  </div>

                  <div>
                    <label className={`block text-xs font-bold mb-1.5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                      Admin UPI Business / Payee Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={gateways.upiHolderName}
                      onChange={(e) => setGateways({ ...gateways, upiHolderName: e.target.value })}
                      placeholder="e.g. SolarPower Society Pvt Ltd"
                      className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-hidden focus:border-[#c5a059] ${
                        isDark ? 'bg-[#050505] border-white/15 text-white' : 'bg-white border-slate-300 text-slate-900'
                      }`}
                    />
                  </div>
                </div>

                {/* Dynamic QR Preview */}
                <div className={`p-3 rounded-xl border flex items-center gap-4 ${
                  isDark ? 'bg-[#141414] border-white/10' : 'bg-white border-slate-200'
                }`}>
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(
                      `upi://pay?pa=${gateways.upiId}&pn=${encodeURIComponent(gateways.upiHolderName)}&cu=INR`
                    )}`}
                    alt="UPI QR Preview"
                    className="w-16 h-16 rounded-lg bg-white p-1"
                  />
                  <div className="text-xs space-y-1">
                    <span className="font-bold">Live Dynamic UPI QR Generator</span>
                    <p className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                      Clients scanning this QR with PhonePe/GPay/Paytm will automatically pay directly to <strong className="text-[#c5a059]">{gateways.upiId}</strong>.
                    </p>
                  </div>
                </div>
              </div>

              {/* Section 2: Admin Bank Account Setup */}
              <div className={`p-5 rounded-2xl border space-y-4 ${
                isDark ? 'bg-[#0f0f0f] border-white/10' : 'bg-slate-50 border-slate-200'
              }`}>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#c5a059]">
                  <Building2 className="w-4 h-4" />
                  <span>Admin Receiving Bank Account (IMPS / NEFT / RTGS)</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={`block text-xs font-bold mb-1.5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                      Bank Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={gateways.bankName}
                      onChange={(e) => setGateways({ ...gateways, bankName: e.target.value })}
                      placeholder="e.g. ICICI Bank / HDFC Bank / State Bank of India"
                      className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-hidden focus:border-[#c5a059] ${
                        isDark ? 'bg-[#050505] border-white/15 text-white' : 'bg-white border-slate-300 text-slate-900'
                      }`}
                    />
                  </div>

                  <div>
                    <label className={`block text-xs font-bold mb-1.5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                      Account Holder Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={gateways.accountHolderName}
                      onChange={(e) => setGateways({ ...gateways, accountHolderName: e.target.value })}
                      placeholder="e.g. SolarPower Society Escrow Trust"
                      className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-hidden focus:border-[#c5a059] ${
                        isDark ? 'bg-[#050505] border-white/15 text-white' : 'bg-white border-slate-300 text-slate-900'
                      }`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className={`block text-xs font-bold mb-1.5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                      Bank Account Number *
                    </label>
                    <input
                      type="text"
                      required
                      value={gateways.accountNumber}
                      onChange={(e) => setGateways({ ...gateways, accountNumber: e.target.value })}
                      placeholder="490201009841"
                      className={`w-full px-4 py-2.5 border rounded-xl text-sm font-mono focus:outline-hidden focus:border-[#c5a059] ${
                        isDark ? 'bg-[#050505] border-white/15 text-white' : 'bg-white border-slate-300 text-slate-900'
                      }`}
                    />
                  </div>

                  <div>
                    <label className={`block text-xs font-bold mb-1.5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                      IFSC Code *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={11}
                      value={gateways.ifscCode}
                      onChange={(e) => setGateways({ ...gateways, ifscCode: e.target.value.toUpperCase() })}
                      placeholder="ICIC0004902"
                      className={`w-full px-4 py-2.5 border rounded-xl text-sm font-mono uppercase focus:outline-hidden focus:border-[#c5a059] ${
                        isDark ? 'bg-[#050505] border-white/15 text-white' : 'bg-white border-slate-300 text-slate-900'
                      }`}
                    />
                  </div>

                  <div>
                    <label className={`block text-xs font-bold mb-1.5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                      Account Type
                    </label>
                    <select
                      value={gateways.accountType}
                      onChange={(e) => setGateways({ ...gateways, accountType: e.target.value })}
                      className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-hidden focus:border-[#c5a059] ${
                        isDark ? 'bg-[#050505] border-white/15 text-white' : 'bg-white border-slate-300 text-slate-900'
                      }`}
                    >
                      <option value="Current Account">Current Account</option>
                      <option value="Savings Account">Savings Account</option>
                      <option value="Escrow Account">Escrow Trust Account</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className={`block text-xs font-bold mb-1.5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                    Branch Name &amp; Address
                  </label>
                  <input
                    type="text"
                    value={gateways.branchName}
                    onChange={(e) => setGateways({ ...gateways, branchName: e.target.value })}
                    placeholder="Connaught Place, New Delhi"
                    className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-hidden focus:border-[#c5a059] ${
                      isDark ? 'bg-[#050505] border-white/15 text-white' : 'bg-white border-slate-300 text-slate-900'
                    }`}
                  />
                </div>
              </div>

              {/* Section 3: Crypto Wallets (USDT BEP-20) */}
              <div className={`p-5 rounded-2xl border space-y-4 ${
                isDark ? 'bg-[#0f0f0f] border-white/10' : 'bg-slate-50 border-slate-200'
              }`}>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#c5a059]">
                  <Coins className="w-4 h-4" />
                  <span>Admin Crypto Wallet (USDT BEP-20 / TRC-20)</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={`block text-xs font-bold mb-1.5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                      USDT (BEP-20 / BSC) Address *
                    </label>
                    <input
                      type="text"
                      required
                      value={gateways.usdtBep20Address}
                      onChange={(e) => setGateways({ ...gateways, usdtBep20Address: e.target.value })}
                      placeholder="0x71C2836248bF2d5f3099951f28bAa41235F8E24D"
                      className={`w-full px-4 py-2.5 border rounded-xl text-xs font-mono focus:outline-hidden focus:border-[#c5a059] ${
                        isDark ? 'bg-[#050505] border-white/15 text-white' : 'bg-white border-slate-300 text-slate-900'
                      }`}
                    />
                  </div>

                  <div>
                    <label className={`block text-xs font-bold mb-1.5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                      USDT (TRC-20) Address (Optional)
                    </label>
                    <input
                      type="text"
                      value={gateways.usdtTrc20Address || ''}
                      onChange={(e) => setGateways({ ...gateways, usdtTrc20Address: e.target.value })}
                      placeholder="TXu58yJk8Bf2d5f3099951f28bAa41235F"
                      className={`w-full px-4 py-2.5 border rounded-xl text-xs font-mono focus:outline-hidden focus:border-[#c5a059] ${
                        isDark ? 'bg-[#050505] border-white/15 text-white' : 'bg-white border-slate-300 text-slate-900'
                      }`}
                    />
                  </div>
                </div>
              </div>

              {/* Submit Save Button */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  type="submit"
                  disabled={savingGateways}
                  className="px-8 py-3.5 rounded-xl bg-[#c5a059] hover:bg-[#dfc082] text-slate-950 font-black text-xs uppercase tracking-wider transition-all shadow-lg shadow-[#c5a059]/20 flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {savingGateways ? (
                    <>
                      <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                      <span>Saving to PostgreSQL...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>Save &amp; Activate Payment Gateway</span>
                    </>
                  )}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Adjust Balance Modal */}
      {isAdjustBalanceOpen && selectedClient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className={`w-full max-w-md border rounded-3xl p-6 space-y-4 shadow-2xl ${
            isDark ? 'bg-[#121212] border-white/15 text-white' : 'bg-white border-slate-200 text-slate-900'
          }`}>
            <div className="flex items-center justify-between border-b pb-3 border-white/10">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <ArrowDownUp className="w-5 h-5 text-[#c5a059]" />
                <span>Adjust Client Ledger Balance</span>
              </h3>
              <button onClick={() => setIsAdjustBalanceOpen(false)} className="text-slate-400 hover:text-white">
                ✕
              </button>
            </div>

            <div className={`p-3 rounded-xl text-xs space-y-1 ${isDark ? 'bg-[#181818]' : 'bg-slate-100'}`}>
              <div className="font-bold">{selectedClient.user.fullName} ({selectedClient.user.memberId})</div>
              <div className="text-slate-400">Current Main Balance: <strong className="text-emerald-500">₹{selectedClient.account?.mainBalanceInr}</strong></div>
            </div>

            <form onSubmit={handleAdjustBalanceSubmit} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setAdjustType('CREDIT')}
                  className={`py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                    adjustType === 'CREDIT'
                      ? 'bg-emerald-500 text-slate-950 border-emerald-500 font-black'
                      : isDark ? 'bg-[#181818] border-white/10 text-slate-400' : 'bg-slate-100 border-slate-300 text-slate-600'
                  }`}
                >
                  + Credit (Add Money)
                </button>
                <button
                  type="button"
                  onClick={() => setAdjustType('DEBIT')}
                  className={`py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                    adjustType === 'DEBIT'
                      ? 'bg-rose-500 text-white border-rose-500 font-black'
                      : isDark ? 'bg-[#181818] border-white/10 text-slate-400' : 'bg-slate-100 border-slate-300 text-slate-600'
                  }`}
                >
                  - Debit (Deduct Money)
                </button>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Target Wallet</label>
                <select
                  value={adjustWallet}
                  onChange={(e) => setAdjustWallet(e.target.value as any)}
                  className={`w-full p-2.5 rounded-xl border text-xs ${
                    isDark ? 'bg-[#0a0a0a] border-white/15 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                  }`}
                >
                  <option value="main">Main Wallet Balance</option>
                  <option value="roi">Daily ROI Yield Wallet</option>
                  <option value="referral">Referral Bonus Wallet</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Amount (₹ INR) *</label>
                <input
                  type="number"
                  min="1"
                  step="0.01"
                  required
                  value={adjustAmount}
                  onChange={(e) => setAdjustAmount(e.target.value)}
                  placeholder="e.g. 1000"
                  className={`w-full p-2.5 rounded-xl border text-xs font-mono ${
                    isDark ? 'bg-[#0a0a0a] border-white/15 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                  }`}
                />
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Administrative Reason Note *</label>
                <input
                  type="text"
                  required
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  placeholder="e.g. Manual bank deposit verification or ledger reconciliation"
                  className={`w-full p-2.5 rounded-xl border text-xs ${
                    isDark ? 'bg-[#0a0a0a] border-white/15 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                  }`}
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAdjustBalanceOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-700 text-white text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingAdjust}
                  className="px-5 py-2 rounded-xl bg-[#c5a059] text-slate-950 text-xs font-black"
                >
                  {isSubmittingAdjust ? 'Updating Ledger...' : 'Confirm Balance Adjustment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Manual Add Client Modal */}
      {isAddClientOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className={`w-full max-w-lg border rounded-3xl p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto ${
            isDark ? 'bg-[#121212] border-white/15 text-white' : 'bg-white border-slate-200 text-slate-900'
          }`}>
            <div className="flex items-center justify-between border-b pb-3 border-white/10">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-[#c5a059]" />
                <span>Add &amp; Register New Client (PostgreSQL)</span>
              </h3>
              <button onClick={() => setIsAddClientOpen(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleCreateNewClient} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={newClientForm.fullName}
                    onChange={(e) => setNewClientForm({ ...newClientForm, fullName: e.target.value })}
                    placeholder="e.g. Rahul Sharma"
                    className={`w-full p-2.5 rounded-xl border text-xs ${
                      isDark ? 'bg-[#0a0a0a] border-white/15 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={newClientForm.email}
                    onChange={(e) => setNewClientForm({ ...newClientForm, email: e.target.value })}
                    placeholder="rahul@example.com"
                    className={`w-full p-2.5 rounded-xl border text-xs ${
                      isDark ? 'bg-[#0a0a0a] border-white/15 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Phone Number</label>
                  <input
                    type="tel"
                    value={newClientForm.phone}
                    onChange={(e) => setNewClientForm({ ...newClientForm, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className={`w-full p-2.5 rounded-xl border text-xs ${
                      isDark ? 'bg-[#0a0a0a] border-white/15 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Sponsor Member ID</label>
                  <input
                    type="text"
                    value={newClientForm.sponsorId}
                    onChange={(e) => setNewClientForm({ ...newClientForm, sponsorId: e.target.value })}
                    placeholder="SPS-SYSTEM"
                    className={`w-full p-2.5 rounded-xl border text-xs font-mono ${
                      isDark ? 'bg-[#0a0a0a] border-white/15 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Initial Balance (₹ INR)</label>
                  <input
                    type="number"
                    min="0"
                    value={newClientForm.initialBalanceInr}
                    onChange={(e) => setNewClientForm({ ...newClientForm, initialBalanceInr: parseFloat(e.target.value) || 0 })}
                    className={`w-full p-2.5 rounded-xl border text-xs font-mono ${
                      isDark ? 'bg-[#0a0a0a] border-white/15 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Account Role</label>
                  <select
                    value={newClientForm.role}
                    onChange={(e) => setNewClientForm({ ...newClientForm, role: e.target.value })}
                    className={`w-full p-2.5 rounded-xl border text-xs ${
                      isDark ? 'bg-[#0a0a0a] border-white/15 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                  >
                    <option value="user">Regular Investor Member</option>
                    <option value="admin">Administrator Desk</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 border-t border-white/10">
                <span className="text-xs font-bold text-[#c5a059] block mb-2">Optional Bank Details</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Bank Name (e.g. HDFC Bank)"
                    value={newClientForm.bankName}
                    onChange={(e) => setNewClientForm({ ...newClientForm, bankName: e.target.value })}
                    className={`p-2.5 rounded-xl border text-xs ${
                      isDark ? 'bg-[#0a0a0a] border-white/15 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                  />
                  <input
                    type="text"
                    placeholder="Account Number"
                    value={newClientForm.accountNumber}
                    onChange={(e) => setNewClientForm({ ...newClientForm, accountNumber: e.target.value })}
                    className={`p-2.5 rounded-xl border text-xs font-mono ${
                      isDark ? 'bg-[#0a0a0a] border-white/15 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                  />
                  <input
                    type="text"
                    placeholder="IFSC Code"
                    value={newClientForm.ifscCode}
                    onChange={(e) => setNewClientForm({ ...newClientForm, ifscCode: e.target.value.toUpperCase() })}
                    className={`p-2.5 rounded-xl border text-xs font-mono uppercase ${
                      isDark ? 'bg-[#0a0a0a] border-white/15 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                  />
                  <input
                    type="text"
                    placeholder="UPI ID (VPA)"
                    value={newClientForm.upiId}
                    onChange={(e) => setNewClientForm({ ...newClientForm, upiId: e.target.value })}
                    className={`p-2.5 rounded-xl border text-xs font-mono ${
                      isDark ? 'bg-[#0a0a0a] border-white/15 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddClientOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-700 text-white text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingNewClient}
                  className="px-5 py-2 rounded-xl bg-[#c5a059] text-slate-950 text-xs font-black"
                >
                  {isSubmittingNewClient ? 'Saving to Database...' : 'Register Client'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Client Dossier View Modal */}
      {selectedClient && !isAdjustBalanceOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className={`w-full max-w-xl border rounded-3xl p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto ${
            isDark ? 'bg-[#121212] border-white/15 text-white' : 'bg-white border-slate-200 text-slate-900'
          }`}>
            <div className="flex items-center justify-between border-b pb-3 border-white/10">
              <div className="flex items-center gap-3">
                <img
                  src={selectedClient.user.avatarUrl}
                  alt="avatar"
                  className="w-10 h-10 rounded-full bg-slate-800"
                />
                <div>
                  <h3 className="text-lg font-bold">{selectedClient.user.fullName}</h3>
                  <span className="text-xs font-mono text-[#c5a059] font-bold">{selectedClient.user.memberId}</span>
                </div>
              </div>
              <button onClick={() => setSelectedClient(null)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            {/* Financial Balances Summary */}
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className={`p-3 rounded-xl border ${isDark ? 'bg-[#181818] border-white/10' : 'bg-slate-100 border-slate-200'}`}>
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Main Wallet</span>
                <span className="text-base font-black text-emerald-500">₹{selectedClient.account?.mainBalanceInr || '0.00'}</span>
              </div>
              <div className={`p-3 rounded-xl border ${isDark ? 'bg-[#181818] border-white/10' : 'bg-slate-100 border-slate-200'}`}>
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Daily ROI</span>
                <span className="text-base font-black text-[#c5a059]">₹{selectedClient.account?.roiBalanceInr || '0.00'}</span>
              </div>
              <div className={`p-3 rounded-xl border ${isDark ? 'bg-[#181818] border-white/10' : 'bg-slate-100 border-slate-200'}`}>
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Referral Bonus</span>
                <span className="text-base font-black text-cyan-400">₹{selectedClient.account?.referralBalanceInr || '0.00'}</span>
              </div>
            </div>

            {/* Banking Details Dossier */}
            <div className={`p-4 rounded-2xl border space-y-2 ${isDark ? 'bg-[#0a0a0a] border-white/10' : 'bg-slate-50 border-slate-200'}`}>
              <div className="flex items-center justify-between text-xs font-bold text-[#c5a059] uppercase tracking-wider">
                <span>Verified Banking &amp; Payout Records</span>
                <Building2 className="w-4 h-4" />
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div><span className="text-slate-400">Bank Name:</span> <strong>{selectedClient.banking?.bankName || 'Not Set'}</strong></div>
                <div><span className="text-slate-400">A/C Number:</span> <strong className="font-mono">{selectedClient.banking?.accountNumber || 'Not Set'}</strong></div>
                <div><span className="text-slate-400">IFSC Code:</span> <strong className="font-mono">{selectedClient.banking?.ifscCode || 'Not Set'}</strong></div>
                <div><span className="text-slate-400">Account Type:</span> <strong>{selectedClient.banking?.accountType || 'Savings'}</strong></div>
                <div><span className="text-slate-400">UPI ID:</span> <strong className="font-mono text-[#c5a059]">{selectedClient.banking?.upiId || 'Not Set'}</strong></div>
                <div><span className="text-slate-400">PAN Number:</span> <strong className="font-mono">{selectedClient.banking?.panNumber || 'Not Set'}</strong></div>
                <div className="col-span-2"><span className="text-slate-400">USDT (BEP-20):</span> <strong className="font-mono text-[11px] break-all">{selectedClient.banking?.usdtBep20Address || 'Not Set'}</strong></div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => {
                  setIsAdjustBalanceOpen(true);
                }}
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black cursor-pointer"
              >
                Adjust Balance
              </button>
              <button
                onClick={() => setSelectedClient(null)}
                className="px-4 py-2 rounded-xl bg-slate-700 text-white text-xs font-bold"
              >
                Close Dossier
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {rejectingTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className={`w-full max-w-md border rounded-3xl p-6 space-y-4 shadow-2xl ${
            isDark ? 'bg-[#121212] border-white/15 text-white' : 'bg-white border-slate-200 text-slate-900'
          }`}>
            <h3 className="text-lg font-bold">Reject Deposit Request</h3>
            <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              Rejecting transaction <strong className="font-mono">{rejectingTx.txId}</strong> of ₹{rejectingTx.amountInr}.
            </p>

            <div>
              <label className="block text-xs font-bold mb-1">Reason for Rejection</label>
              <textarea
                rows={3}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className={`w-full p-3 border rounded-xl text-xs focus:outline-hidden focus:border-rose-500 ${
                  isDark ? 'bg-[#0a0a0a] border-white/15 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'
                }`}
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRejectingTx(null)}
                className="px-4 py-2 rounded-xl bg-slate-700 text-white text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmReject}
                disabled={processingTxId === rejectingTx.txId}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black cursor-pointer"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
