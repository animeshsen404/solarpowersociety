import React, { useState } from 'react';
import { useWallet } from '../context/WalletContext';
import { USDT_EXCHANGE_RATE } from '../data/solarData';
import confetti from 'canvas-confetti';
import {
  X,
  Clock,
  ShieldCheck,
  Check,
  AlertCircle,
  ArrowRight,
  Landmark,
  QrCode,
  Coins,
  Percent,
} from 'lucide-react';

interface WithdrawModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const WithdrawModal: React.FC<WithdrawModalProps> = ({ isOpen, onClose }) => {
  const {
    currency,
    user,
    formatCurrency,
    withdrawFunds,
    isTimeWindowOpen,
    timeWindowOverride,
    setTimeWindowOverride,
  } = useWallet();

  const [withdrawMethod, setWithdrawMethod] = useState<'UPI' | 'BANK' | 'USDT_BEP20'>('UPI');
  const [amountInput, setAmountInput] = useState<string>('1000');
  const [detailsInput, setDetailsInput] = useState<string>('animesh@okhdfcbank');
  const [loading, setLoading] = useState(false);
  const [resultMsg, setResultMsg] = useState<{ success: boolean; text: string } | null>(null);

  if (!isOpen) return null;

  const totalAvailable = user.mainBalance + user.roiBalance + user.referralBalance;
  const numAmount = parseFloat(amountInput) || 0;
  const inrAmount = withdrawMethod === 'USDT_BEP20' ? numAmount * USDT_EXCHANGE_RATE : numAmount;

  const handleWithdraw = (e: React.FormEvent) => {
    e.preventDefault();
    setResultMsg(null);

    setLoading(true);
    setTimeout(() => {
      const res = withdrawFunds(
        numAmount,
        withdrawMethod === 'USDT_BEP20' ? 'USDT' : 'INR',
        withdrawMethod === 'USDT_BEP20' ? 'USDT (BEP-20)' : withdrawMethod === 'UPI' ? 'UPI' : 'Bank Transfer',
        detailsInput
      );

      setLoading(false);
      if (res.success) {
        setResultMsg({ success: true, text: res.message });
        confetti({
          particleCount: 60,
          spread: 60,
          origin: { y: 0.6 },
          colors: ['#22c55e', '#84cc16'],
        });
        setTimeout(() => {
          setResultMsg(null);
          onClose();
        }, 3000);
      } else {
        setResultMsg({ success: false, text: res.message });
      }
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-lg rounded-3xl bg-[#121212] p-6 sm:p-8 shadow-2xl border border-white/10 text-white animate-in fade-in zoom-in-95 duration-200">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-[#737373] hover:text-white hover:bg-[#1c1c1c] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="mb-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#c5a059]">
            <ShieldCheck className="w-4 h-4" />
            <span>Zero TDS &bull; Zero Admin Fee</span>
          </div>
          <h3 className="text-2xl font-black font-heading text-white mt-1">
            Request <span className="text-[#c5a059] font-serif-luxury italic">Payout</span>
          </h3>
          <div className="flex items-center justify-between mt-2 p-2.5 rounded-xl bg-[#171717] text-xs font-semibold text-[#e5e5e5] border border-white/10">
            <span>Available Balance for Payout:</span>
            <span className="font-extrabold text-sm text-[#c5a059]">{formatCurrency(totalAvailable)}</span>
          </div>
        </div>

        {/* 11 AM - 2 PM Time Window Banner */}
        <div className="mb-4 p-3 rounded-xl bg-[#181818] border border-white/10 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#c5a059]" />
            <div>
              <span className="font-bold text-white">Withdrawal Window: 11:00 AM – 2:00 PM IST</span>
              <div className="text-[11px] text-[#a3a3a3]">Daily automated batch disbursement</div>
            </div>
          </div>
          <span className={`px-2 py-0.5 rounded-md font-bold text-[10px] uppercase ${
            isTimeWindowOpen ? 'bg-[#c5a059] text-black font-black' : 'bg-[#262626] text-[#a3a3a3] border border-white/10'
          }`}>
            {isTimeWindowOpen ? 'Window Active' : 'Closed'}
          </span>
        </div>

        {resultMsg?.success ? (
          <div className="py-8 text-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-[#1c1c1c] border border-[#c5a059]/40 text-[#c5a059] flex items-center justify-center mx-auto animate-bounce">
              <Check className="w-8 h-8" />
            </div>
            <h4 className="text-xl font-bold font-heading text-white">
              Payout Submitted!
            </h4>
            <p className="text-sm text-[#c5a059] font-semibold max-w-sm mx-auto">
              {resultMsg.text}
            </p>
          </div>
        ) : (
          <form onSubmit={handleWithdraw} className="space-y-4">
            
            {/* Method Tabs */}
            <div className="grid grid-cols-3 gap-2 p-1 bg-[#181818] border border-white/10 rounded-xl text-xs font-bold text-[#a3a3a3]">
              <button
                type="button"
                onClick={() => {
                  setWithdrawMethod('UPI');
                  setDetailsInput('animesh@okhdfcbank');
                }}
                className={`py-2 rounded-lg transition-all cursor-pointer ${
                  withdrawMethod === 'UPI' ? 'bg-[#c5a059] text-black font-black shadow-xs' : 'hover:bg-[#222] hover:text-white'
                }`}
              >
                UPI ID
              </button>
              <button
                type="button"
                onClick={() => {
                  setWithdrawMethod('BANK');
                  setDetailsInput('ICICI A/C: 409201994, IFSC: ICIC000102');
                }}
                className={`py-2 rounded-lg transition-all cursor-pointer ${
                  withdrawMethod === 'BANK' ? 'bg-[#c5a059] text-black font-black shadow-xs' : 'hover:bg-[#222] hover:text-white'
                }`}
              >
                Bank A/C
              </button>
              <button
                type="button"
                onClick={() => {
                  setWithdrawMethod('USDT_BEP20');
                  setDetailsInput('0x4b721837851941F48001740...BEP20');
                }}
                className={`py-2 rounded-lg transition-all cursor-pointer ${
                  withdrawMethod === 'USDT_BEP20' ? 'bg-[#c5a059] text-black font-black shadow-xs' : 'hover:bg-[#222] hover:text-white'
                }`}
              >
                USDT (BEP-20)
              </button>
            </div>

            {/* Amount */}
            <div>
              <div className="flex justify-between items-center text-xs font-bold text-[#e5e5e5] mb-1">
                <span>Withdrawal Amount</span>
                <button
                  type="button"
                  onClick={() => setAmountInput(withdrawMethod === 'USDT_BEP20' ? (totalAvailable / USDT_EXCHANGE_RATE).toFixed(2) : totalAvailable.toString())}
                  className="text-[#c5a059] text-[11px] underline hover:text-[#d6b26d] cursor-pointer"
                >
                  Withdraw All ({formatCurrency(totalAvailable)})
                </button>
              </div>

              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#737373] font-bold text-sm">
                  {withdrawMethod === 'USDT_BEP20' ? '₮' : '₹'}
                </span>
                <input
                  type="number"
                  min={withdrawMethod === 'USDT_BEP20' ? '3' : '300'}
                  max={withdrawMethod === 'USDT_BEP20' ? '5000' : '500000'}
                  step="any"
                  required
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-white/10 bg-[#0a0a0a] font-bold text-white focus:outline-hidden focus:border-[#c5a059] text-sm"
                  placeholder="0.00"
                />
              </div>

              <div className="flex justify-between items-center text-[11px] text-[#a3a3a3] mt-1">
                <span>Min: {withdrawMethod === 'USDT_BEP20' ? '3 USDT' : '₹300'} &bull; Max: {withdrawMethod === 'USDT_BEP20' ? '$5,000 USDT' : '₹5 Lakh'}</span>
                <span className="text-[#c5a059] font-bold">0% TDS Deductions</span>
              </div>
            </div>

            {/* Recipient Details */}
            <div>
              <label className="block text-xs font-bold text-[#e5e5e5] mb-1">
                {withdrawMethod === 'UPI' && 'Your UPI ID (VPA)'}
                {withdrawMethod === 'BANK' && 'Bank Account Number & IFSC'}
                {withdrawMethod === 'USDT_BEP20' && 'Your USDT (BEP-20) BSC Wallet Address'}
              </label>
              <input
                type="text"
                required
                value={detailsInput}
                onChange={(e) => setDetailsInput(e.target.value)}
                placeholder={
                  withdrawMethod === 'UPI'
                    ? 'e.g. mobile@upi or name@okaxis'
                    : withdrawMethod === 'BANK'
                    ? 'A/C No: 1234567890, IFSC: HDFC0001234'
                    : '0x...'
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-white/10 bg-[#0a0a0a] text-xs font-mono text-white focus:outline-hidden focus:border-[#c5a059]"
              />
            </div>

            {/* Terms reminder tags from Slide 11 */}
            <div className="grid grid-cols-2 gap-2 text-[11px] text-[#a3a3a3] bg-[#171717] p-2.5 rounded-xl border border-white/10">
              <div className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-[#c5a059]" />
                <span>Zero Admin Charge</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-[#c5a059]" />
                <span>Zero TDS Deduction</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-[#c5a059]" />
                <span>No Direct Referral Required</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-[#c5a059]" />
                <span>Direct Bank / USDT</span>
              </div>
            </div>

            {resultMsg && !resultMsg.success && (
              <div className="p-2.5 rounded-xl bg-amber-950/60 text-amber-200 text-xs flex items-center gap-2 border border-amber-800">
                <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
                <span>{resultMsg.text}</span>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || (!isTimeWindowOpen && !timeWindowOverride)}
              className="w-full py-3.5 rounded-xl bg-[#c5a059] hover:bg-[#d6b26d] text-black font-black text-sm uppercase tracking-wider transition-all shadow-md shadow-[#c5a059]/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <span>Submitting Payout Request...</span>
              ) : (
                <>
                  <span>Request Instant Payout ({formatCurrency(inrAmount)})</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

          </form>
        )}

      </div>
    </div>
  );
};
