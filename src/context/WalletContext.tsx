import React, { createContext, useContext, useState, useEffect } from 'react';
import { Currency, ActiveInvestment, Transaction, TeamMember } from '../types';
import { USDT_EXCHANGE_RATE, FD_PLANS } from '../data/solarData';

interface UserProfile {
  name: string;
  memberId: string;
  email: string;
  phone: string;
  hasClaimedSignupBonus: boolean;
  mainBalance: number; // in INR
  roiBalance: number; // in INR
  referralBalance: number; // in INR
  lockedFdBalance: number; // in INR
  totalDeposited: number;
  totalWithdrawn: number;
  totalEarned: number;
  isRegistered: boolean;
}

interface WalletContextType {
  currency: Currency;
  setCurrency: (c: Currency) => void;
  user: UserProfile;
  activeInvestments: ActiveInvestment[];
  transactions: Transaction[];
  teamMembers: TeamMember[];
  isTimeWindowOpen: boolean;
  timeWindowOverride: boolean;
  setTimeWindowOverride: (val: boolean) => void;
  formatCurrency: (inrAmount: number) => string;
  convertInrToCurrency: (inrAmount: number) => number;
  claimSignupBonus: () => boolean;
  depositFunds: (amount: number, currency: Currency, method: string, reference: string) => Promise<boolean>;
  investInDailyRoi: (amountInr: number) => boolean;
  investInFd: (fdPlanId: string, term: 150 | 240) => boolean;
  claimDailyRoi: (contractId: string) => boolean;
  claimAllDailyRoi: () => number;
  withdrawFunds: (amount: number, currency: Currency, method: string, details: string) => { success: boolean; message: string };
  transferP2P: (recipientMemberId: string, amount: number, note: string) => { success: boolean; message: string };
  registerUser: (name: string, email: string, phone: string) => void;
  resetDemoData: () => void;
}

const STORAGE_KEY = 'solarpower_society_state_v1';

const INITIAL_INVESTMENTS: ActiveInvestment[] = [
  {
    id: 'inv-solar-1',
    type: 'DAILY_5_PERCENT',
    title: 'Solar Farm Micro-Grid Alpha (5% Daily)',
    amountInr: 2000,
    amountUsdt: 22.22,
    startDate: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    daysActive: 4,
    totalDays: 100,
    dailyEarningsInr: 100,
    dailyEarningsUsdt: 1.11,
    earnedSoFarInr: 400,
    status: 'ACTIVE',
  },
  {
    id: 'inv-fd-1',
    type: 'FIXED_DEPOSIT',
    title: 'Solar Rooftop FD Plan 2 (150 Days)',
    amountInr: 3000,
    amountUsdt: 33.33,
    startDate: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
    daysActive: 12,
    totalDays: 150,
    dailyEarningsInr: 60,
    dailyEarningsUsdt: 0.67,
    earnedSoFarInr: 720,
    status: 'ACTIVE',
  },
];

const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx-101',
    type: 'DEPOSIT',
    amountInr: 10000,
    amountUsdt: 111.11,
    date: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    status: 'Completed',
    description: 'Instant UPI Deposit (Ref: UPI/83920194)',
    method: 'UPI',
    category: 'DEPOSIT',
    txHash: 'UPI83920194X9',
  },
  {
    id: 'tx-102',
    type: 'WITHDRAWAL',
    amountInr: 2500,
    amountUsdt: 27.78,
    date: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    status: 'Pending',
    description: 'Daily Payout Request via UPI to animesh@okhdfcbank',
    method: 'UPI',
    category: 'WITHDRAWAL',
    txHash: 'WD-20260824-912',
  },
  {
    id: 'tx-103',
    type: 'P2P_SENT',
    amountInr: 1500,
    amountUsdt: 16.67,
    date: new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString(),
    status: 'Completed',
    description: 'Internal Transfer to Downline Member SPS-91024 (Rajesh Kumar)',
    method: 'P2P Transfer',
    category: 'TRANSFER',
    txHash: 'P2P-784291-91024',
  },
  {
    id: 'tx-104',
    type: 'DEPOSIT',
    amountInr: 4500,
    amountUsdt: 50.00,
    date: new Date(Date.now() - 26 * 60 * 60 * 1000).toISOString(),
    status: 'Completed',
    description: 'USDT (BEP-20) BSC Wallet Deposit (50 USDT)',
    method: 'USDT_BEP20',
    category: 'DEPOSIT',
    txHash: '0x8f2a4192b0c1e847192a...',
  },
  {
    id: 'tx-105',
    type: 'WITHDRAWAL',
    amountInr: 4500,
    amountUsdt: 50.00,
    date: new Date(Date.now() - 32 * 60 * 60 * 1000).toISOString(),
    status: 'Completed',
    description: 'Bank NEFT Payout to ICICI A/C (Zero TDS & Zero Fee)',
    method: 'Bank Transfer',
    category: 'WITHDRAWAL',
    txHash: 'NEFTICIC84920199',
  },
  {
    id: 'tx-106',
    type: 'P2P_RECEIVED',
    amountInr: 800,
    amountUsdt: 8.89,
    date: new Date(Date.now() - 40 * 60 * 60 * 1000).toISOString(),
    status: 'Completed',
    description: 'Internal Transfer Received from SPS-40192 (Vikram Singh)',
    method: 'P2P Transfer',
    category: 'TRANSFER',
    txHash: 'P2P-40192-784291',
  },
  {
    id: 'tx-107',
    type: 'WITHDRAWAL',
    amountInr: 1200,
    amountUsdt: 13.33,
    date: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
    status: 'Failed',
    description: 'Withdrawal rejected: Invalid recipient IFSC code (HDFC009999)',
    method: 'Bank Transfer',
    category: 'WITHDRAWAL',
    txHash: 'WD-FAIL-904',
  },
  {
    id: 'tx-108',
    type: 'DEPOSIT',
    amountInr: 5000,
    amountUsdt: 55.56,
    date: new Date(Date.now() - 60 * 60 * 60 * 1000).toISOString(),
    status: 'Failed',
    description: 'Gateway Deposit Timeout / Cancelled by Banking Partner',
    method: 'UPI',
    category: 'DEPOSIT',
    txHash: 'UPI-FAIL-4019',
  },
  {
    id: 'tx-109',
    type: 'P2P_SENT',
    amountInr: 600,
    amountUsdt: 6.67,
    date: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(),
    status: 'Pending',
    description: 'Internal Transfer to Member SPS-31849 (Node Verification)',
    method: 'P2P Transfer',
    category: 'TRANSFER',
    txHash: 'P2P-784291-31849',
  },
  {
    id: 'tx-110',
    type: 'DAILY_ROI',
    amountInr: 160,
    amountUsdt: 1.78,
    date: new Date(Date.now() - 80 * 60 * 60 * 1000).toISOString(),
    status: 'Completed',
    description: 'Daily 5% Clean Energy Yield & FD Payout Credited',
    method: 'System Yield',
    category: 'INCOME',
  },
  {
    id: 'tx-111',
    type: 'REFERRAL_BONUS',
    amountInr: 250,
    amountUsdt: 2.78,
    date: new Date(Date.now() - 96 * 60 * 60 * 1000).toISOString(),
    status: 'Completed',
    description: 'Level 1 Direct Sponsor Commission from SPS-91024',
    method: 'Referral Pool',
    category: 'INCOME',
  },
  {
    id: 'tx-112',
    type: 'SIGNUP_BONUS',
    amountInr: 50,
    amountUsdt: 0.56,
    date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'Completed',
    description: 'Welcome Sign-up Bonus Credited',
    method: 'Reward',
    category: 'INCOME',
  },
];

const INITIAL_TEAM: TeamMember[] = [
  { id: 'tm-1', name: 'Rajesh Kumar', memberId: 'SPS-91024', level: 1, investmentInr: 5000, joinDate: '2026-08-18', commissionEarnedInr: 250 },
  { id: 'tm-2', name: 'Priya Sharma', memberId: 'SPS-84012', level: 1, investmentInr: 10000, joinDate: '2026-08-19', commissionEarnedInr: 500 },
  { id: 'tm-3', name: 'Amit Verma', memberId: 'SPS-63910', level: 2, investmentInr: 20000, joinDate: '2026-08-20', commissionEarnedInr: 200 },
  { id: 'tm-4', name: 'Sunita Patel', memberId: 'SPS-51928', level: 3, investmentInr: 50000, joinDate: '2026-08-21', commissionEarnedInr: 500 },
  { id: 'tm-5', name: 'Vikram Singh', memberId: 'SPS-40192', level: 4, investmentInr: 10000, joinDate: '2026-08-22', commissionEarnedInr: 100 },
  { id: 'tm-6', name: 'Deepak Roy', memberId: 'SPS-31849', level: 5, investmentInr: 5000, joinDate: '2026-08-23', commissionEarnedInr: 50 },
];

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const WalletProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currency, setCurrency] = useState<Currency>('INR');
  const [timeWindowOverride, setTimeWindowOverride] = useState<boolean>(true); // Default enabled so demo testing is smooth

  const [user, setUser] = useState<UserProfile>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_user`);
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return {
      name: 'Animesh Sharma',
      memberId: 'SPS-784291',
      email: 'sharspireanimesh@gmail.com',
      phone: '+91 98765 43210',
      hasClaimedSignupBonus: true,
      mainBalance: 1250, // Starting active wallet
      roiBalance: 400,
      referralBalance: 750,
      lockedFdBalance: 3000,
      totalDeposited: 5000,
      totalWithdrawn: 0,
      totalEarned: 1150,
      isRegistered: true,
    };
  });

  const [activeInvestments, setActiveInvestments] = useState<ActiveInvestment[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_investments`);
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return INITIAL_INVESTMENTS;
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_txs`);
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return INITIAL_TRANSACTIONS;
  });

  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_team`);
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return INITIAL_TEAM;
  });

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_user`, JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_investments`, JSON.stringify(activeInvestments));
  }, [activeInvestments]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_txs`, JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_team`, JSON.stringify(teamMembers));
  }, [teamMembers]);

  // Check Indian Standard Time (IST) 11:00 AM - 2:00 PM
  const isTimeWindowOpen = (() => {
    if (timeWindowOverride) return true;
    const now = new Date();
    // Convert to IST (UTC + 5.5 hours)
    const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
    const ist = new Date(utc + (3600000 * 5.5));
    const hours = ist.getHours();
    return hours >= 11 && hours < 14;
  })();

  const formatCurrency = (inrAmount: number) => {
    if (currency === 'INR') {
      return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: inrAmount % 1 === 0 ? 0 : 2,
      }).format(inrAmount);
    } else {
      const usdt = inrAmount / USDT_EXCHANGE_RATE;
      return `${usdt.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDT`;
    }
  };

  const convertInrToCurrency = (inrAmount: number) => {
    if (currency === 'INR') return inrAmount;
    return Number((inrAmount / USDT_EXCHANGE_RATE).toFixed(2));
  };

  const claimSignupBonus = () => {
    if (user.hasClaimedSignupBonus) return false;
    setUser(prev => ({
      ...prev,
      hasClaimedSignupBonus: true,
      mainBalance: prev.mainBalance + 50,
      totalEarned: prev.totalEarned + 50,
    }));
    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      type: 'SIGNUP_BONUS',
      amountInr: 50,
      amountUsdt: 50 / USDT_EXCHANGE_RATE,
      date: new Date().toISOString(),
      status: 'Completed',
      description: 'Welcome Sign-up Bonus Claimed (₹50)',
      category: 'INCOME',
      method: 'Reward',
    };
    setTransactions(prev => [newTx, ...prev]);
    return true;
  };

  const depositFunds = async (amount: number, inputCurrency: Currency, method: string, reference: string): Promise<boolean> => {
    const inrVal = inputCurrency === 'INR' ? amount : amount * USDT_EXCHANGE_RATE;
    const usdtVal = inputCurrency === 'USDT' ? amount : amount / USDT_EXCHANGE_RATE;

    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      type: 'DEPOSIT',
      amountInr: inrVal,
      amountUsdt: usdtVal,
      date: new Date().toISOString(),
      status: 'Completed',
      description: `Deposit via ${method} (Ref: ${reference || 'Auto-Verified'})`,
      txHash: reference || `DEP-${Date.now()}`,
      method: method,
      category: 'DEPOSIT',
    };

    setUser(prev => ({
      ...prev,
      mainBalance: prev.mainBalance + inrVal,
      totalDeposited: prev.totalDeposited + inrVal,
    }));
    setTransactions(prev => [newTx, ...prev]);
    return true;
  };

  const investInDailyRoi = (amountInr: number): boolean => {
    if (user.mainBalance < amountInr) return false;

    const dailyEarnings = amountInr * 0.05; // 5% daily
    const newInvestment: ActiveInvestment = {
      id: `inv-${Date.now()}`,
      type: 'DAILY_5_PERCENT',
      title: `Solar Power Unit (${formatCurrency(amountInr)} Tier)`,
      amountInr,
      amountUsdt: amountInr / USDT_EXCHANGE_RATE,
      startDate: new Date().toISOString(),
      daysActive: 0,
      totalDays: 100,
      dailyEarningsInr: dailyEarnings,
      dailyEarningsUsdt: dailyEarnings / USDT_EXCHANGE_RATE,
      earnedSoFarInr: 0,
      status: 'ACTIVE',
    };

    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      type: 'INVESTMENT_LOCKED',
      amountInr,
      amountUsdt: amountInr / USDT_EXCHANGE_RATE,
      date: new Date().toISOString(),
      status: 'Completed',
      description: `Activated 5% Daily ROI Solar Investment (${formatCurrency(amountInr)})`,
      category: 'INVESTMENT',
    };

    setUser(prev => ({
      ...prev,
      mainBalance: prev.mainBalance - amountInr,
    }));
    setActiveInvestments(prev => [newInvestment, ...prev]);
    setTransactions(prev => [newTx, ...prev]);
    return true;
  };

  const investInFd = (fdPlanId: string, term: 150 | 240): boolean => {
    const plan = FD_PLANS.find(p => p.id === fdPlanId);
    if (!plan || user.mainBalance < plan.priceInr) return false;

    const termData = term === 150 ? plan.term150 : plan.term240;

    const newFd: ActiveInvestment = {
      id: `fd-${Date.now()}`,
      type: 'FIXED_DEPOSIT',
      title: `Solar FD Plan ${plan.planNumber} (${term} Days @ ₹${termData.dailyInr}/day)`,
      amountInr: plan.priceInr,
      amountUsdt: plan.priceUsdt,
      startDate: new Date().toISOString(),
      daysActive: 0,
      totalDays: term,
      dailyEarningsInr: termData.dailyInr,
      dailyEarningsUsdt: termData.dailyUsdt,
      earnedSoFarInr: 0,
      status: 'ACTIVE',
    };

    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      type: 'INVESTMENT_LOCKED',
      amountInr: plan.priceInr,
      amountUsdt: plan.priceUsdt,
      date: new Date().toISOString(),
      status: 'Completed',
      description: `Booked Solar Fixed Deposit Plan ${plan.planNumber} (${term} Days)`,
      category: 'INVESTMENT',
      method: 'Fixed Deposit',
    };

    setUser(prev => ({
      ...prev,
      mainBalance: prev.mainBalance - plan.priceInr,
      lockedFdBalance: prev.lockedFdBalance + plan.priceInr,
    }));
    setActiveInvestments(prev => [newFd, ...prev]);
    setTransactions(prev => [newTx, ...prev]);
    return true;
  };

  const claimDailyRoi = (contractId: string): boolean => {
    const investment = activeInvestments.find(inv => inv.id === contractId);
    if (!investment || investment.status !== 'ACTIVE') return false;

    const dailyAmount = investment.dailyEarningsInr;

    setActiveInvestments(prev =>
      prev.map(inv =>
        inv.id === contractId
          ? {
              ...inv,
              daysActive: inv.daysActive + 1,
              earnedSoFarInr: inv.earnedSoFarInr + dailyAmount,
              lastClaimDate: new Date().toISOString(),
              status: inv.daysActive + 1 >= inv.totalDays ? 'MATURED' : 'ACTIVE',
            }
          : inv
      )
    );

    setUser(prev => ({
      ...prev,
      roiBalance: prev.roiBalance + dailyAmount,
      totalEarned: prev.totalEarned + dailyAmount,
    }));

    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      type: 'DAILY_ROI',
      amountInr: dailyAmount,
      amountUsdt: dailyAmount / USDT_EXCHANGE_RATE,
      date: new Date().toISOString(),
      status: 'Completed',
      description: `Daily Clean Energy ROI Claimed: ${investment.title}`,
      category: 'INCOME',
      method: 'Solar Yield',
    };
    setTransactions(prev => [newTx, ...prev]);
    return true;
  };

  const claimAllDailyRoi = (): number => {
    let totalClaimed = 0;
    activeInvestments.forEach(inv => {
      if (inv.status === 'ACTIVE') {
        totalClaimed += inv.dailyEarningsInr;
      }
    });

    if (totalClaimed === 0) return 0;

    setActiveInvestments(prev =>
      prev.map(inv => {
        if (inv.status === 'ACTIVE') {
          const nextDays = inv.daysActive + 1;
          return {
            ...inv,
            daysActive: nextDays,
            earnedSoFarInr: inv.earnedSoFarInr + inv.dailyEarningsInr,
            lastClaimDate: new Date().toISOString(),
            status: nextDays >= inv.totalDays ? 'MATURED' : 'ACTIVE',
          };
        }
        return inv;
      })
    );

    setUser(prev => ({
      ...prev,
      roiBalance: prev.roiBalance + totalClaimed,
      totalEarned: prev.totalEarned + totalClaimed,
    }));

    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      type: 'DAILY_ROI',
      amountInr: totalClaimed,
      amountUsdt: totalClaimed / USDT_EXCHANGE_RATE,
      date: new Date().toISOString(),
      status: 'Completed',
      description: `Bulk Claimed Daily Solar Yield for ${activeInvestments.length} Active Contracts`,
      category: 'INCOME',
      method: 'Solar Yield',
    };
    setTransactions(prev => [newTx, ...prev]);
    return totalClaimed;
  };

  const withdrawFunds = (amount: number, inputCurrency: Currency, method: string, details: string): { success: boolean; message: string } => {
    const inrVal = inputCurrency === 'INR' ? amount : amount * USDT_EXCHANGE_RATE;
    const usdtVal = inputCurrency === 'USDT' ? amount : amount / USDT_EXCHANGE_RATE;

    // Term 1: Min withdrawal ₹300 / 3 USDT
    if (inrVal < 300) {
      return { success: false, message: 'Minimum withdrawal amount is ₹300 or 3 USDT (BEP-20).' };
    }

    // Term 1: Max withdrawal ₹5 Lakh
    if (inrVal > 500000) {
      return { success: false, message: 'Maximum single withdrawal limit is ₹5,00,000 ($5,000 USD).' };
    }

    // Term 2: Time window 11:00 AM - 2:00 PM
    if (!isTimeWindowOpen) {
      return { success: false, message: 'Withdrawals are strictly processed between 11:00 AM and 2:00 PM IST.' };
    }

    // Check available balance (ROI Balance + Referral Balance + Main Balance)
    const availableBalance = user.roiBalance + user.referralBalance + user.mainBalance;
    if (inrVal > availableBalance) {
      return { success: false, message: `Insufficient total available balance. You have ₹${availableBalance.toLocaleString('en-IN')}.` };
    }

    // Deduct from balances hierarchically (ROI first, then Referral, then Main)
    let remainingToDeduct = inrVal;
    let newRoi = user.roiBalance;
    let newRef = user.referralBalance;
    let newMain = user.mainBalance;

    if (newRoi >= remainingToDeduct) {
      newRoi -= remainingToDeduct;
      remainingToDeduct = 0;
    } else {
      remainingToDeduct -= newRoi;
      newRoi = 0;
      if (newRef >= remainingToDeduct) {
        newRef -= remainingToDeduct;
        remainingToDeduct = 0;
      } else {
        remainingToDeduct -= newRef;
        newRef = 0;
        newMain -= remainingToDeduct;
      }
    }

    setUser(prev => ({
      ...prev,
      roiBalance: newRoi,
      referralBalance: newRef,
      mainBalance: newMain,
      totalWithdrawn: prev.totalWithdrawn + inrVal,
    }));

    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      type: 'WITHDRAWAL',
      amountInr: inrVal,
      amountUsdt: usdtVal,
      date: new Date().toISOString(),
      status: 'Pending',
      description: `Withdrawal via ${method} to ${details} (Zero Admin & Zero TDS)`,
      category: 'WITHDRAWAL',
      method: method,
      txHash: `WD-${Date.now()}`,
    };
    setTransactions(prev => [newTx, ...prev]);

    return { success: true, message: `Withdrawal of ${formatCurrency(inrVal)} submitted successfully with Zero Admin Fee & Zero TDS.` };
  };

  const transferP2P = (recipientMemberId: string, amount: number, note: string): { success: boolean; message: string } => {
    const totalAvailable = user.mainBalance + user.roiBalance;
    if (amount <= 0) return { success: false, message: 'Please enter a valid transfer amount.' };
    if (amount > totalAvailable) {
      return { success: false, message: `Insufficient balance for P2P transfer. Available: ₹${totalAvailable.toLocaleString('en-IN')}` };
    }
    if (!recipientMemberId.trim()) {
      return { success: false, message: 'Please provide a valid Member ID.' };
    }

    let remaining = amount;
    let newMain = user.mainBalance;
    let newRoi = user.roiBalance;

    if (newMain >= remaining) {
      newMain -= remaining;
      remaining = 0;
    } else {
      remaining -= newMain;
      newMain = 0;
      newRoi -= remaining;
    }

    setUser(prev => ({
      ...prev,
      mainBalance: newMain,
      roiBalance: newRoi,
    }));

    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      type: 'P2P_SENT',
      amountInr: amount,
      amountUsdt: amount / USDT_EXCHANGE_RATE,
      date: new Date().toISOString(),
      status: 'Completed',
      description: `P2P Transfer to Member ${recipientMemberId.toUpperCase()} (${note || 'ID Activation / Funds'})`,
      category: 'TRANSFER',
      method: 'P2P Transfer',
      txHash: `P2P-${Date.now()}`,
    };
    setTransactions(prev => [newTx, ...prev]);

    return { success: true, message: `Transferred ${formatCurrency(amount)} instantly to ${recipientMemberId.toUpperCase()} with 0% deduction.` };
  };

  const registerUser = (name: string, email: string, phone: string) => {
    setUser(prev => ({
      ...prev,
      name,
      email,
      phone,
      isRegistered: true,
      hasClaimedSignupBonus: true,
      mainBalance: prev.mainBalance + 50,
      totalEarned: prev.totalEarned + 50,
    }));

    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      type: 'SIGNUP_BONUS',
      amountInr: 50,
      amountUsdt: 50 / USDT_EXCHANGE_RATE,
      date: new Date().toISOString(),
      status: 'Completed',
      description: 'Sign-up Bonus ₹50 Credited on Registration',
      category: 'INCOME',
      method: 'Reward',
    };
    setTransactions(prev => [newTx, ...prev]);
  };

  const resetDemoData = () => {
    localStorage.removeItem(`${STORAGE_KEY}_user`);
    localStorage.removeItem(`${STORAGE_KEY}_investments`);
    localStorage.removeItem(`${STORAGE_KEY}_txs`);
    localStorage.removeItem(`${STORAGE_KEY}_team`);
    window.location.reload();
  };

  return (
    <WalletContext.Provider
      value={{
        currency,
        setCurrency,
        user,
        activeInvestments,
        transactions,
        teamMembers,
        isTimeWindowOpen,
        timeWindowOverride,
        setTimeWindowOverride,
        formatCurrency,
        convertInrToCurrency,
        claimSignupBonus,
        depositFunds,
        investInDailyRoi,
        investInFd,
        claimDailyRoi,
        claimAllDailyRoi,
        withdrawFunds,
        transferP2P,
        registerUser,
        resetDemoData,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
};

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
};
