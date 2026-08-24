import React, { useState } from 'react';
import {
  Building2,
  Lock,
  CheckCircle2,
  AlertCircle,
  QrCode,
  ShieldCheck,
  CreditCard,
  Hash,
  Sparkles,
  ArrowRight,
  Info,
  Wallet,
} from 'lucide-react';
import { useAuth, SqlBankingDetails } from '../context/AuthContext.tsx';

interface BankingDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BankingDetailsModal: React.FC<BankingDetailsModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { bankingDetails, saveBankingDetails, sqlUser } = useAuth();

  const [holderName, setHolderName] = useState(
    bankingDetails?.accountHolderName || sqlUser?.fullName || ''
  );
  const [bankName, setBankName] = useState(bankingDetails?.bankName || '');
  const [accountNumber, setAccountNumber] = useState(
    bankingDetails?.accountNumber || ''
  );
  const [confirmAccountNumber, setConfirmAccountNumber] = useState(
    bankingDetails?.accountNumber || ''
  );
  const [ifscCode, setIfscCode] = useState(bankingDetails?.ifscCode || '');
  const [accountType, setAccountType] = useState(
    bankingDetails?.accountType || 'Savings'
  );
  const [branchName, setBranchName] = useState(
    bankingDetails?.branchName || ''
  );
  const [upiId, setUpiId] = useState(bankingDetails?.upiId || '');
  const [usdtBep20Address, setUsdtBep20Address] = useState(
    bankingDetails?.usdtBep20Address || ''
  );
  const [panNumber, setPanNumber] = useState(
    bankingDetails?.panNumber || ''
  );

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    // Validation
    if (!holderName.trim()) {
      setFeedback({ type: 'error', message: 'Account holder name is required.' });
      return;
    }
    if (!bankName.trim()) {
      setFeedback({ type: 'error', message: 'Bank name is required.' });
      return;
    }
    if (!accountNumber.trim() || accountNumber.length < 8) {
      setFeedback({ type: 'error', message: 'Please enter a valid bank account number (min 8 digits).' });
      return;
    }
    if (accountNumber !== confirmAccountNumber) {
      setFeedback({ type: 'error', message: 'Account numbers do not match.' });
      return;
    }
    if (!ifscCode.trim() || ifscCode.length !== 11) {
      setFeedback({ type: 'error', message: 'Please enter a valid 11-character Indian IFSC code (e.g. SBIN0001234, HDFC0000123).' });
      return;
    }

    setSaving(true);
    const result = await saveBankingDetails({
      accountHolderName: holderName.trim(),
      bankName: bankName.trim(),
      accountNumber: accountNumber.trim(),
      ifscCode: ifscCode.trim().toUpperCase(),
      accountType,
      branchName: branchName.trim(),
      upiId: upiId.trim(),
      usdtBep20Address: usdtBep20Address.trim(),
      panNumber: panNumber.trim().toUpperCase(),
    });

    setSaving(false);
    if (result.success) {
      setFeedback({ type: 'success', message: result.message });
      setTimeout(() => {
        onClose();
      }, 1500);
    } else {
      setFeedback({ type: 'error', message: result.message });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-[#121212] border border-white/15 rounded-3xl p-6 sm:p-8 text-white shadow-2xl max-h-[90vh] overflow-y-auto">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-[#a3a3a3] hover:text-white transition-colors cursor-pointer"
        >
          ✕
        </button>

        {/* Header */}
        <div className="flex items-start gap-4 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-[#1c1c1c] text-[#c5a059] border border-[#c5a059]/30 flex items-center justify-center shrink-0">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#c5a059]">
              <ShieldCheck className="w-4 h-4" />
              <span>Verified Client Banking Details</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-black font-heading text-white mt-1">
              Payout &amp; <span className="text-[#c5a059] font-serif-luxury italic">Bank Account</span> Details
            </h3>
            <p className="text-xs text-[#a3a3a3] mt-1">
              Stored securely in Cloud SQL database for instant 100% daily withdrawals with 0% TDS &amp; 0% Admin fees.
            </p>
          </div>
        </div>

        {feedback && (
          <div
            className={`p-4 rounded-2xl mb-6 text-xs flex items-center gap-3 ${
              feedback.type === 'success'
                ? 'bg-emerald-950/80 border border-emerald-500/40 text-emerald-300'
                : 'bg-rose-950/80 border border-rose-500/40 text-rose-300'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-400" />
            ) : (
              <AlertCircle className="w-5 h-5 shrink-0 text-rose-400" />
            )}
            <span className="font-semibold">{feedback.message}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Section 1: Primary Bank Details */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#c5a059] flex items-center gap-2">
              <CreditCard className="w-4 h-4" />
              <span>Primary Indian Bank Account</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#a3a3a3] mb-1.5">
                  Account Holder Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={holderName}
                  onChange={(e) => setHolderName(e.target.value)}
                  placeholder="e.g. Rahul Sharma"
                  className="w-full px-4 py-2.5 bg-[#0a0a0a] border border-white/15 rounded-xl text-xs sm:text-sm text-white focus:outline-hidden focus:border-[#c5a059]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#a3a3a3] mb-1.5">
                  Bank Name *
                </label>
                <input
                  type="text"
                  required
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  placeholder="e.g. State Bank of India, HDFC, ICICI"
                  className="w-full px-4 py-2.5 bg-[#0a0a0a] border border-white/15 rounded-xl text-xs sm:text-sm text-white focus:outline-hidden focus:border-[#c5a059]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#a3a3a3] mb-1.5">
                  Account Number *
                </label>
                <input
                  type="password"
                  required
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  placeholder="Enter Bank Account Number"
                  className="w-full px-4 py-2.5 bg-[#0a0a0a] border border-white/15 rounded-xl text-xs sm:text-sm text-white focus:outline-hidden focus:border-[#c5a059] font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#a3a3a3] mb-1.5">
                  Confirm Account Number *
                </label>
                <input
                  type="text"
                  required
                  value={confirmAccountNumber}
                  onChange={(e) => setConfirmAccountNumber(e.target.value)}
                  placeholder="Re-enter Account Number"
                  className="w-full px-4 py-2.5 bg-[#0a0a0a] border border-white/15 rounded-xl text-xs sm:text-sm text-white focus:outline-hidden focus:border-[#c5a059] font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#a3a3a3] mb-1.5">
                  IFSC Code (11 Digits) *
                </label>
                <input
                  type="text"
                  required
                  maxLength={11}
                  value={ifscCode}
                  onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
                  placeholder="SBIN0001234"
                  className="w-full px-4 py-2.5 bg-[#0a0a0a] border border-white/15 rounded-xl text-xs sm:text-sm text-white focus:outline-hidden focus:border-[#c5a059] font-mono uppercase"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#a3a3a3] mb-1.5">
                  Account Type
                </label>
                <select
                  value={accountType}
                  onChange={(e) => setAccountType(e.target.value)}
                  className="w-full px-4 py-2.5 bg-[#0a0a0a] border border-white/15 rounded-xl text-xs sm:text-sm text-white focus:outline-hidden focus:border-[#c5a059] cursor-pointer"
                >
                  <option value="Savings">Savings Account</option>
                  <option value="Current">Current Account</option>
                  <option value="Salary">Salary Account</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#a3a3a3] mb-1.5">
                  Branch Name
                </label>
                <input
                  type="text"
                  value={branchName}
                  onChange={(e) => setBranchName(e.target.value)}
                  placeholder="e.g. Connaught Place"
                  className="w-full px-4 py-2.5 bg-[#0a0a0a] border border-white/15 rounded-xl text-xs sm:text-sm text-white focus:outline-hidden focus:border-[#c5a059]"
                />
              </div>
            </div>
          </div>

          {/* Section 2: UPI & Digital Identifiers */}
          <div className="space-y-4 pt-4 border-t border-white/10">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#c5a059] flex items-center gap-2">
              <QrCode className="w-4 h-4" />
              <span>UPI &amp; Crypto Payout Identifiers</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#a3a3a3] mb-1.5">
                  UPI ID (VPA) for Instant IMPS
                </label>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="username@okhdfcbank / mobile@paytm"
                  className="w-full px-4 py-2.5 bg-[#0a0a0a] border border-white/15 rounded-xl text-xs sm:text-sm text-white focus:outline-hidden focus:border-[#c5a059]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#a3a3a3] mb-1.5">
                  USDT (BEP-20) Payout Wallet Address
                </label>
                <input
                  type="text"
                  value={usdtBep20Address}
                  onChange={(e) => setUsdtBep20Address(e.target.value)}
                  placeholder="0x... (BNB Smart Chain)"
                  className="w-full px-4 py-2.5 bg-[#0a0a0a] border border-white/15 rounded-xl text-xs sm:text-sm text-white focus:outline-hidden focus:border-[#c5a059] font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#a3a3a3] mb-1.5">
                PAN Card Number (For Regulatory Compliance)
              </label>
              <input
                type="text"
                maxLength={10}
                value={panNumber}
                onChange={(e) => setPanNumber(e.target.value.toUpperCase())}
                placeholder="ABCDE1234F"
                className="w-full sm:w-1/2 px-4 py-2.5 bg-[#0a0a0a] border border-white/15 rounded-xl text-xs sm:text-sm text-white focus:outline-hidden focus:border-[#c5a059] font-mono uppercase"
              />
            </div>
          </div>

          {/* Security Guarantee Note */}
          <div className="p-3.5 rounded-2xl bg-[#171717] border border-white/10 flex items-start gap-3 text-xs text-[#a3a3a3]">
            <Lock className="w-4 h-4 text-[#c5a059] shrink-0 mt-0.5" />
            <span>
              Banking records are encrypted in the SQL database. Bank details are strictly used for routing your daily 5% ROI and FD maturity earnings directly to your bank account with zero deductions.
            </span>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-[#1c1c1c] hover:bg-[#252525] text-white text-xs font-bold border border-white/10 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-xl bg-[#c5a059] hover:bg-[#dfc082] text-black text-xs font-black transition-all flex items-center gap-2 shadow-md cursor-pointer disabled:opacity-50"
            >
              {saving ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                  <span>Saving to SQL...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Save Banking Details</span>
                </>
              )}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
