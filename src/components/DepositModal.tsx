import React, { useState, useEffect } from 'react';
import { useWallet } from '../context/WalletContext';
import { useAuth } from '../context/AuthContext';
import { USDT_EXCHANGE_RATE } from '../data/solarData';
import confetti from 'canvas-confetti';
import {
  X,
  QrCode,
  Copy,
  Check,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  AlertCircle,
  Coins,
  Building2,
  Clock,
  ExternalLink,
  Info,
} from 'lucide-react';

interface DepositModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenAdmin?: () => void;
}

export const DepositModal: React.FC<DepositModalProps> = ({ isOpen, onClose, onOpenAdmin }) => {
  const { currency, formatCurrency, refreshWalletData } = useWallet();
  const { firebaseUser, sqlUser } = useAuth();

  const [depositMethod, setDepositMethod] = useState<'UPI' | 'USDT_BEP20' | 'BANK'>('UPI');
  const [amountInput, setAmountInput] = useState<string>('5000');
  const [utrNumber, setUtrNumber] = useState<string>('');
  const [senderName, setSenderName] = useState<string>('');
  const [senderUpi, setSenderUpi] = useState<string>('');
  const [proofNote, setProofNote] = useState<string>('');

  const [copiedUpi, setCopiedUpi] = useState(false);
  const [copiedBankAcc, setCopiedBankAcc] = useState(false);
  const [copiedIfsc, setCopiedIfsc] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState(false);

  const [loading, setLoading] = useState(false);
  const [submittedTx, setSubmittedTx] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Dynamic Admin Gateway Settings
  const [gateways, setGateways] = useState({
    upiId: 'solarpowersociety@icici',
    upiHolderName: 'SolarPower Society Clean Energy Escrow',
    bankName: 'ICICI Bank (Clean Energy Division)',
    accountHolderName: 'SolarPower Society Escrow Trust',
    accountNumber: '490201009841',
    ifscCode: 'ICIC0004902',
    branchName: 'Connaught Place, New Delhi',
    accountType: 'Current Account',
    usdtBep20Address: '0x71C2836248bF2d5f3099951f28bAa41235F8E24D',
    minDepositInr: '200.00',
    minDepositUsdt: '2.00',
    depositNotice: 'Please transfer amount to the official company bank/UPI/USDT details above and submit your 12-digit UTR for instant verification.',
  });

  // Pre-fill sender name from user if available
  useEffect(() => {
    if (sqlUser?.fullName && !senderName) {
      setSenderName(sqlUser.fullName);
    }
  }, [sqlUser]);

  // Fetch real-time admin payment settings
  useEffect(() => {
    if (isOpen) {
      fetch('/api/payment/gateways')
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.gateways) {
            setGateways(data.gateways);
          }
        })
        .catch((err) => console.error('Failed to load gateways:', err));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const numAmount = parseFloat(amountInput) || 0;
  const inrEquivalent = depositMethod === 'USDT_BEP20' ? numAmount * USDT_EXCHANGE_RATE : numAmount;
  const usdtEquivalent = depositMethod === 'USDT_BEP20' ? numAmount : numAmount / USDT_EXCHANGE_RATE;

  const quickAmounts = depositMethod === 'USDT_BEP20'
    ? [10, 25, 50, 100, 500, 1000]
    : [500, 1000, 2000, 5000, 10000, 50000];

  const handleCopy = (text: string, type: 'upi' | 'bank' | 'ifsc' | 'crypto') => {
    navigator.clipboard.writeText(text);
    if (type === 'upi') {
      setCopiedUpi(true);
      setTimeout(() => setCopiedUpi(false), 2500);
    } else if (type === 'bank') {
      setCopiedBankAcc(true);
      setTimeout(() => setCopiedBankAcc(false), 2500);
    } else if (type === 'ifsc') {
      setCopiedIfsc(true);
      setTimeout(() => setCopiedIfsc(false), 2500);
    } else if (type === 'crypto') {
      setCopiedAddress(true);
      setTimeout(() => setCopiedAddress(false), 2500);
    }
  };

  const handleSubmitDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const minInr = parseFloat(gateways.minDepositInr || '200');
    const minUsdt = parseFloat(gateways.minDepositUsdt || '2');

    // Validation
    if (depositMethod === 'USDT_BEP20' && numAmount < minUsdt) {
      setError(`Minimum deposit is ${minUsdt} USDT (BEP-20).`);
      return;
    }
    if (depositMethod !== 'USDT_BEP20' && numAmount < minInr) {
      setError(`Minimum deposit is ₹${minInr.toLocaleString('en-IN')}.`);
      return;
    }

    if (!utrNumber.trim()) {
      setError('Please provide the 12-digit UTR / Reference ID or Transaction Hash.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/deposit/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amountInr: inrEquivalent,
          amountUsdt: usdtEquivalent,
          method: depositMethod === 'USDT_BEP20' ? 'USDT (BEP-20)' : depositMethod === 'UPI' ? 'UPI' : 'Bank Transfer',
          utrNumber: utrNumber.trim(),
          senderName: senderName || sqlUser?.fullName,
          senderUpi: senderUpi,
          proofNote: proofNote,
          userEmail: firebaseUser?.email || sqlUser?.email,
          userId: sqlUser?.id,
        }),
      });

      const data = await res.json();
      setLoading(false);

      if (res.ok && data.success) {
        setSubmittedTx(data.transaction);
        confetti({
          particleCount: 60,
          spread: 60,
          origin: { y: 0.6 },
          colors: ['#c5a059', '#eab308', '#22c55e'],
        });
        refreshWalletData();
      } else {
        setError(data.error || 'Failed to submit deposit request.');
      }
    } catch (err: any) {
      setLoading(false);
      setError(err.message || 'Deposit submission failed.');
    }
  };

  // Dynamic UPI Intent URI for QR
  const upiQrData = `upi://pay?pa=${encodeURIComponent(gateways.upiId)}&pn=${encodeURIComponent(
    gateways.upiHolderName
  )}&am=${inrEquivalent.toFixed(2)}&cu=INR&tn=SolarPowerSociety%20Deposit`;

  const upiQrImgSrc = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(
    upiQrData
  )}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-xl rounded-3xl bg-[#121212] p-6 sm:p-8 shadow-2xl border border-white/15 text-white my-8 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-[#737373] hover:text-white hover:bg-[#1c1c1c] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#c5a059]">
              <Coins className="w-4 h-4" />
              <span>Official Admin Gateway</span>
            </div>
            {onOpenAdmin && (
              <button
                onClick={() => {
                  onClose();
                  onOpenAdmin();
                }}
                className="text-[10px] font-bold text-[#a3a3a3] hover:text-[#c5a059] flex items-center gap-1 cursor-pointer bg-[#1c1c1c] px-2 py-0.5 rounded border border-white/10"
              >
                <span>Admin Desk</span>
                <ExternalLink className="w-3 h-3" />
              </button>
            )}
          </div>
          <h3 className="text-2xl font-black font-heading text-white mt-1">
            Deposit <span className="text-[#c5a059] font-serif-luxury italic">Capital</span>
          </h3>
          <p className="text-xs text-[#a3a3a3] mt-0.5">
            Transfer funds directly to company accounts &amp; submit UTR for authentication.
          </p>
        </div>

        {/* SUCCESS CONFIRMATION VIEW */}
        {submittedTx ? (
          <div className="py-6 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-[#1c1c1c] border border-amber-500/50 text-amber-400 flex items-center justify-center mx-auto shadow-inner">
              <Clock className="w-8 h-8 text-amber-400" />
            </div>

            <div className="space-y-1">
              <span className="bg-amber-950/80 text-amber-300 border border-amber-500/40 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full">
                Pending Admin Authentication
              </span>
              <h4 className="text-xl font-bold font-heading text-white mt-2">
                Deposit Request Submitted!
              </h4>
              <p className="text-xs text-[#a3a3a3] max-w-md mx-auto">
                Your deposit of <strong className="text-white">₹{parseFloat(submittedTx.amountInr).toLocaleString('en-IN')}</strong> ({submittedTx.amountUsdt} USDT) has been recorded with reference <strong className="text-[#c5a059] font-mono">{submittedTx.txHash}</strong>.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#0f0f0f] border border-white/10 text-left text-xs space-y-2 max-w-md mx-auto">
              <div className="flex justify-between text-[#a3a3a3]">
                <span>Transaction ID:</span>
                <span className="font-mono text-white">{submittedTx.txId}</span>
              </div>
              <div className="flex justify-between text-[#a3a3a3]">
                <span>Payment Method:</span>
                <span className="text-white">{submittedTx.method}</span>
              </div>
              <div className="flex justify-between text-[#a3a3a3]">
                <span>Status:</span>
                <span className="text-amber-400 font-bold">Pending Ledger Verification</span>
              </div>
            </div>

            <div className="p-3 bg-[#181818] border border-white/10 rounded-xl text-[11px] text-[#a3a3a3] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#c5a059] shrink-0" />
              <span>
                Our admin team reconciles bank &amp; blockchain ledger continuously. Once authenticated, your wallet will automatically reflect the funds.
              </span>
            </div>

            <div className="flex gap-2">
              {onOpenAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAdmin();
                  }}
                  className="flex-1 py-3 rounded-xl bg-[#1c1c1c] hover:bg-[#252525] text-[#c5a059] font-bold text-xs border border-[#c5a059]/40 cursor-pointer"
                >
                  View in Admin Desk
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setSubmittedTx(null);
                  onClose();
                }}
                className="flex-1 py-3 rounded-xl bg-[#c5a059] hover:bg-[#dfc082] text-black font-black text-xs uppercase tracking-wider cursor-pointer shadow-md"
              >
                Close Window
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmitDeposit} className="space-y-4">
            
            {/* Method Tabs */}
            <div className="grid grid-cols-3 gap-2 p-1 bg-[#181818] border border-white/10 rounded-xl text-xs font-bold text-[#a3a3a3]">
              <button
                type="button"
                onClick={() => {
                  setDepositMethod('UPI');
                  setAmountInput('5000');
                }}
                className={`py-2 rounded-lg transition-all cursor-pointer ${
                  depositMethod === 'UPI' ? 'bg-[#c5a059] text-black font-black shadow-xs' : 'hover:bg-[#222] hover:text-white'
                }`}
              >
                UPI / QR (Instant)
              </button>
              <button
                type="button"
                onClick={() => {
                  setDepositMethod('BANK');
                  setAmountInput('10000');
                }}
                className={`py-2 rounded-lg transition-all cursor-pointer ${
                  depositMethod === 'BANK' ? 'bg-[#c5a059] text-black font-black shadow-xs' : 'hover:bg-[#222] hover:text-white'
                }`}
              >
                Bank Transfer
              </button>
              <button
                type="button"
                onClick={() => {
                  setDepositMethod('USDT_BEP20');
                  setAmountInput('100');
                }}
                className={`py-2 rounded-lg transition-all cursor-pointer ${
                  depositMethod === 'USDT_BEP20' ? 'bg-[#c5a059] text-black font-black shadow-xs' : 'hover:bg-[#222] hover:text-white'
                }`}
              >
                USDT (BEP-20)
              </button>
            </div>

            {/* Amount Input */}
            <div>
              <label className="block text-xs font-bold text-[#e5e5e5] mb-1">
                Enter Amount ({depositMethod === 'USDT_BEP20' ? 'USDT' : 'INR ₹'})
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#737373] font-bold text-sm">
                  {depositMethod === 'USDT_BEP20' ? '₮' : '₹'}
                </span>
                <input
                  type="number"
                  min={depositMethod === 'USDT_BEP20' ? gateways.minDepositUsdt : gateways.minDepositInr}
                  step="any"
                  required
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-white/15 bg-[#0a0a0a] font-bold text-white focus:outline-hidden focus:border-[#c5a059] text-sm"
                  placeholder="0.00"
                />
              </div>

              {/* Conversion pill */}
              <div className="flex justify-between items-center text-[11px] text-[#a3a3a3] mt-1">
                <span>
                  {depositMethod === 'USDT_BEP20'
                    ? `≈ ₹${inrEquivalent.toLocaleString('en-IN')} (Rate: ₹90/USDT)`
                    : `≈ ${usdtEquivalent.toFixed(2)} USDT (BEP-20)`}
                </span>
                <span className="text-[#c5a059] font-semibold">
                  Min: {depositMethod === 'USDT_BEP20' ? `${gateways.minDepositUsdt} USDT` : `₹${gateways.minDepositInr}`}
                </span>
              </div>
            </div>

            {/* Quick Amount Chips */}
            <div className="flex flex-wrap gap-1.5">
              {quickAmounts.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setAmountInput(amt.toString())}
                  className="px-2.5 py-1 rounded-lg bg-[#1a1a1a] hover:bg-[#252525] hover:text-[#c5a059] text-xs font-bold text-[#a3a3a3] border border-white/10 transition-colors cursor-pointer"
                >
                  +{depositMethod === 'USDT_BEP20' ? `${amt} USDT` : `₹${amt.toLocaleString('en-IN')}`}
                </button>
              ))}
            </div>

            {/* ADMIN RECEIVING GATEWAY DETAILS */}
            {depositMethod === 'UPI' && (
              <div className="p-4 rounded-2xl bg-[#171717] border border-white/10 space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-white">
                  <span>Scan QR or Copy Admin UPI ID</span>
                  <span className="bg-[#c5a059] text-black px-1.5 py-0.5 rounded text-[10px] font-bold">
                    Official Escrow
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-4 bg-[#0e0e0e] p-3 rounded-xl border border-white/10">
                  <div className="bg-white p-2 rounded-xl shrink-0 shadow-md">
                    <img src={upiQrImgSrc} alt="UPI QR Code" className="w-28 h-28" />
                  </div>
                  <div className="space-y-2 text-xs w-full">
                    <div>
                      <span className="text-[11px] text-[#737373]">Payee Business:</span>
                      <div className="text-white font-bold">{gateways.upiHolderName}</div>
                    </div>
                    <div>
                      <span className="text-[11px] text-[#737373]">Admin UPI ID:</span>
                      <div className="flex items-center justify-between bg-[#181818] p-1.5 rounded-lg border border-white/10 mt-0.5">
                        <span className="font-mono text-[#c5a059] font-bold text-xs">{gateways.upiId}</span>
                        <button
                          type="button"
                          onClick={() => handleCopy(gateways.upiId, 'upi')}
                          className="px-2 py-0.5 rounded bg-[#c5a059] text-black font-bold text-[10px] flex items-center gap-1 cursor-pointer"
                        >
                          {copiedUpi ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                          <span>{copiedUpi ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {depositMethod === 'BANK' && (
              <div className="p-4 rounded-2xl bg-[#171717] border border-white/10 text-xs space-y-2.5 text-[#a3a3a3]">
                <div className="font-bold text-white flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-[#c5a059]" />
                    <span>{gateways.accountHolderName}</span>
                  </div>
                  <span className="text-[10px] bg-[#1c1c1c] text-[#c5a059] border border-[#c5a059]/40 px-2 py-0.5 rounded">
                    {gateways.accountType}
                  </span>
                </div>

                <div className="bg-[#0e0e0e] p-3 rounded-xl border border-white/10 space-y-2">
                  <div className="flex items-center justify-between">
                    <span>Bank Name:</span>
                    <span className="text-white font-semibold">{gateways.bankName}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Account Number:</span>
                    <div className="flex items-center gap-2">
                      <span className="text-white font-mono font-bold">{gateways.accountNumber}</span>
                      <button
                        type="button"
                        onClick={() => handleCopy(gateways.accountNumber, 'bank')}
                        className="text-[#c5a059] hover:text-white cursor-pointer"
                      >
                        {copiedBankAcc ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>IFSC Code:</span>
                    <div className="flex items-center gap-2">
                      <span className="text-[#c5a059] font-mono font-bold">{gateways.ifscCode}</span>
                      <button
                        type="button"
                        onClick={() => handleCopy(gateways.ifscCode, 'ifsc')}
                        className="text-[#c5a059] hover:text-white cursor-pointer"
                      >
                        {copiedIfsc ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                  {gateways.branchName && (
                    <div className="flex items-center justify-between text-[11px]">
                      <span>Branch:</span>
                      <span className="text-[#a3a3a3]">{gateways.branchName}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {depositMethod === 'USDT_BEP20' && (
              <div className="p-4 rounded-2xl bg-[#171717] border border-white/10 space-y-2.5">
                <div className="flex items-center justify-between text-xs font-bold text-white">
                  <span>Binance Smart Chain (BSC BEP-20)</span>
                  <span className="bg-[#c5a059] text-black px-1.5 py-0.5 rounded text-[10px] font-bold">
                    Official Wallet
                  </span>
                </div>

                <div className="bg-[#0e0e0e] p-3 rounded-xl border border-white/10 text-xs space-y-2">
                  <span className="text-[11px] text-[#737373]">Admin BEP-20 Receiving Address:</span>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[#c5a059] text-[11px] break-all">
                      {gateways.usdtBep20Address}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(gateways.usdtBep20Address, 'crypto')}
                      className="px-2.5 py-1 rounded bg-[#c5a059] text-black font-bold text-[10px] shrink-0 flex items-center gap-1 cursor-pointer"
                    >
                      {copiedAddress ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedAddress ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* PROOF OF PAYMENT INPUTS */}
            <div className="p-4 rounded-2xl bg-[#0a0a0a] border border-white/15 space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                <ShieldCheck className="w-4 h-4 text-[#c5a059]" />
                <span>Submit Proof for Admin Authentication</span>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#e5e5e5] mb-1">
                  12-Digit UTR / Bank Reference Number / Tx Hash *
                </label>
                <input
                  type="text"
                  required
                  value={utrNumber}
                  onChange={(e) => setUtrNumber(e.target.value)}
                  placeholder="e.g. 439019284102 or 0x8f2a..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-white/15 bg-[#141414] text-xs font-mono text-white focus:outline-hidden focus:border-[#c5a059]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-[#a3a3a3] mb-1">
                    Sender Full Name (Optional)
                  </label>
                  <input
                    type="text"
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="Account holder name"
                    className="w-full px-3 py-2 rounded-xl border border-white/15 bg-[#141414] text-xs text-white focus:outline-hidden focus:border-[#c5a059]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#a3a3a3] mb-1">
                    Sender UPI ID (Optional)
                  </label>
                  <input
                    type="text"
                    value={senderUpi}
                    onChange={(e) => setSenderUpi(e.target.value)}
                    placeholder="yourname@okhdfcbank"
                    className="w-full px-3 py-2 rounded-xl border border-white/15 bg-[#141414] text-xs text-white focus:outline-hidden focus:border-[#c5a059]"
                  />
                </div>
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-[#c5a059] hover:bg-[#dfc082] text-black font-black text-xs uppercase tracking-wider transition-all shadow-lg shadow-[#c5a059]/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                  <span>Submitting to Admin Desk...</span>
                </>
              ) : (
                <>
                  <span>Submit Deposit of {formatCurrency(inrEquivalent)}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <div className="text-center">
              <span className="text-[11px] text-[#737373] flex items-center justify-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#c5a059]" />
                <span>Direct Admin Bank Verification &bull; 0% TDS &amp; 0% Fee</span>
              </span>
            </div>

          </form>
        )}

      </div>
    </div>
  );
};
