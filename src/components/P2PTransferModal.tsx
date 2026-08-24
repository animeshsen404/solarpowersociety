import React, { useState } from 'react';
import { useWallet } from '../context/WalletContext';
import confetti from 'canvas-confetti';
import {
  X,
  Repeat,
  Check,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  User,
} from 'lucide-react';

interface P2PTransferModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const P2PTransferModal: React.FC<P2PTransferModalProps> = ({ isOpen, onClose }) => {
  const { user, formatCurrency, transferP2P } = useWallet();

  const [memberIdInput, setMemberIdInput] = useState<string>('SPS-91024');
  const [amountInput, setAmountInput] = useState<string>('1000');
  const [noteInput, setNoteInput] = useState<string>('ID Activation Assistance');
  const [loading, setLoading] = useState(false);
  const [resultMsg, setResultMsg] = useState<{ success: boolean; text: string } | null>(null);

  if (!isOpen) return null;

  const totalAvailable = user.mainBalance + user.roiBalance;
  const numAmount = parseFloat(amountInput) || 0;

  const handleTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    setResultMsg(null);

    setLoading(true);
    setTimeout(() => {
      const res = transferP2P(memberIdInput, numAmount, noteInput);
      setLoading(false);
      if (res.success) {
        setResultMsg({ success: true, text: res.message });
        confetti({
          particleCount: 50,
          spread: 50,
          origin: { y: 0.6 },
          colors: ['#22c55e', '#10b981'],
        });
        setTimeout(() => {
          setResultMsg(null);
          onClose();
        }, 2500);
      } else {
        setResultMsg({ success: false, text: res.message });
      }
    }, 500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-md rounded-3xl bg-[#121212] p-6 sm:p-8 shadow-2xl border border-white/10 text-white animate-in fade-in zoom-in-95 duration-200">
        
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-[#737373] hover:text-white hover:bg-[#1c1c1c] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mb-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#c5a059]">
            <Repeat className="w-4 h-4" />
            <span>0% Fee P2P Internal Transfer</span>
          </div>
          <h3 className="text-2xl font-black font-heading text-white mt-1">
            P2P <span className="text-[#c5a059] font-serif-luxury italic">Transfer</span>
          </h3>
          <p className="text-xs text-[#a3a3a3] mt-0.5">
            Transfer funds directly to activate downline member IDs without fees.
          </p>
        </div>

        {resultMsg?.success ? (
          <div className="py-6 text-center space-y-3">
            <div className="w-14 h-14 rounded-full bg-[#1c1c1c] border border-[#c5a059]/40 text-[#c5a059] flex items-center justify-center mx-auto">
              <Check className="w-7 h-7" />
            </div>
            <h4 className="text-lg font-bold font-heading text-white">Transfer Completed!</h4>
            <p className="text-xs text-[#c5a059] font-medium">{resultMsg.text}</p>
          </div>
        ) : (
          <form onSubmit={handleTransfer} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#e5e5e5] mb-1">
                Recipient Member ID
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#737373] font-bold text-xs">
                  <User className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  required
                  value={memberIdInput}
                  onChange={(e) => setMemberIdInput(e.target.value.toUpperCase())}
                  placeholder="e.g. SPS-91024"
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-white/10 bg-[#0a0a0a] font-mono text-xs font-bold text-white focus:outline-hidden focus:border-[#c5a059] uppercase"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center text-xs font-bold text-[#e5e5e5] mb-1">
                <span>Transfer Amount</span>
                <span className="text-[#c5a059] text-[11px]">Available: {formatCurrency(totalAvailable)}</span>
              </div>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#737373] font-bold text-sm">
                  ₹
                </span>
                <input
                  type="number"
                  min="100"
                  max={totalAvailable}
                  required
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-white/10 bg-[#0a0a0a] font-bold text-white focus:outline-hidden focus:border-[#c5a059] text-sm"
                  placeholder="0"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#e5e5e5] mb-1">
                Transfer Note / Reason
              </label>
              <input
                type="text"
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder="e.g. New ID Activation"
                className="w-full px-3.5 py-2 rounded-xl border border-white/10 bg-[#0a0a0a] text-xs text-white focus:outline-hidden focus:border-[#c5a059]"
              />
            </div>

            {resultMsg && !resultMsg.success && (
              <div className="p-2.5 rounded-xl bg-amber-950/60 text-amber-200 text-xs flex items-center gap-2 border border-amber-800">
                <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
                <span>{resultMsg.text}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-[#c5a059] hover:bg-[#d6b26d] text-black font-black text-sm uppercase tracking-wider transition-all shadow-md shadow-[#c5a059]/20 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Transfer Funds (0% Deduction)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

      </div>
    </div>
  );
};
