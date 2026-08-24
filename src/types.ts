export type Currency = 'INR' | 'USDT';

export interface DailyRoiTier {
  id: string;
  amountInr: number;
  amountUsdt: number;
  dailyRoiInr: number;
  dailyRoiUsdt: number;
  compounding25DaysInr: number;
  compounding50DaysInr: number;
  compounding100DaysInr: number;
  popular?: boolean;
}

export interface FdPlan {
  id: string;
  planNumber: number;
  priceInr: number;
  priceUsdt: number;
  term150: {
    days: 150;
    dailyInr: number;
    dailyUsdt: number;
    totalInr: number;
    totalUsdt: number;
    roiPercentage: number;
  };
  term240: {
    days: 240;
    dailyInr: number;
    dailyUsdt: number;
    totalInr: number;
    totalUsdt: number;
    roiPercentage: number;
  };
}

export interface ReferralLevel {
  level: number;
  percentage: number;
  description: string;
}

export interface IncomeType {
  id: number;
  title: string;
  subtitle: string;
  badge: string;
  icon: string;
  color: string;
  details: string[];
}

export interface ActiveInvestment {
  id: string;
  type: 'DAILY_5_PERCENT' | 'FIXED_DEPOSIT';
  title: string;
  amountInr: number;
  amountUsdt: number;
  startDate: string;
  daysActive: number;
  totalDays: number;
  dailyEarningsInr: number;
  dailyEarningsUsdt: number;
  earnedSoFarInr: number;
  lastClaimDate?: string;
  status: 'ACTIVE' | 'MATURED';
}

export interface Transaction {
  id: string;
  type: 'DEPOSIT' | 'WITHDRAWAL' | 'DAILY_ROI' | 'REFERRAL_BONUS' | 'SIGNUP_BONUS' | 'P2P_SENT' | 'P2P_RECEIVED' | 'INVESTMENT_LOCKED';
  amountInr: number;
  amountUsdt: number;
  date: string;
  status: 'Completed' | 'Pending' | 'Failed' | 'COMPLETED' | 'PENDING' | 'FAILED' | 'PROCESSING';
  description: string;
  txHash?: string;
  method?: string;
  category?: 'DEPOSIT' | 'WITHDRAWAL' | 'TRANSFER' | 'INCOME' | 'INVESTMENT';
}

export interface TeamMember {
  id: string;
  name: string;
  memberId: string;
  level: number;
  investmentInr: number;
  joinDate: string;
  commissionEarnedInr: number;
}
