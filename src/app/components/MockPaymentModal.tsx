import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, CreditCard, Lock, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "./ui/button";

interface MockPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (response: any) => void;
  amount?: number;
}

export function MockPaymentModal({
  isOpen,
  onClose,
  onSuccess,
  amount = 29,
}: MockPaymentModalProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    // Simulate network delay for realistic feel
    await new Promise((resolve) => setTimeout(resolve, 2000));

    setIsProcessing(false);
    setIsSuccess(true);

    // After showing success animation briefly, call onSuccess
    setTimeout(() => {
      onSuccess({
        razorpay_order_id: `mock_order_${Math.floor(Math.random() * 1000000)}`,
        razorpay_payment_id: `mock_pay_${Math.floor(Math.random() * 1000000)}`,
        razorpay_signature: "mock_signature_valid",
      });
      // Reset state for next time
      setTimeout(() => {
        setIsSuccess(false);
        setCardNumber("");
        setExpiry("");
        setCvv("");
        onClose();
      }, 500);
    }, 1500);
  };

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Format as 0000 0000 0000 0000
    let value = e.target.value.replace(/\s+/g, "").replace(/[^0-9]/gi, "");
    if (value.length > 16) value = value.substring(0, 16);
    const parts = [];
    for (let i = 0; i < value.length; i += 4) {
      parts.push(value.substring(i, i + 4));
    }
    setCardNumber(parts.length > 1 ? parts.join(" ") : value);
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\s+/g, "").replace(/[^0-9]/gi, "");
    if (value.length > 4) value = value.substring(0, 4);
    if (value.length >= 2) {
      setExpiry(`${value.substring(0, 2)}/${value.substring(2, 4)}`);
    } else {
      setExpiry(value);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={!isProcessing && !isSuccess ? onClose : undefined}
            className="fixed inset-0 z-[100] bg-slate-950/60 backdrop-blur-sm"
          />

          {/* Modal Container */}
          <div className="fixed inset-0 z-[101] flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              transition={{ type: "spring", duration: 0.5, bounce: 0.3 }}
              className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl shadow-sky-900/20 overflow-hidden pointer-events-auto"
            >
              {isSuccess ? (
                <div className="p-8 flex flex-col items-center justify-center min-h-[350px]">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", damping: 12 }}
                  >
                    <CheckCircle2 className="w-20 h-20 text-emerald-400 mb-4" />
                  </motion.div>
                  <h3 className="text-xl font-bold text-white mb-2">Payment Successful!</h3>
                  <p className="text-slate-400 text-center">Your account has been upgraded.</p>
                </div>
              ) : (
                <>
                  {/* Header */}
                  <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-900/50">
                    <div className="flex items-center gap-2 text-white font-semibold">
                      <Lock className="w-4 h-4 text-sky-400" />
                      Secure Checkout
                    </div>
                    {!isProcessing && (
                      <button
                        onClick={onClose}
                        className="text-slate-400 hover:text-white transition-colors"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    )}
                  </div>

                  {/* Body */}
                  <div className="p-6">
                    <div className="flex justify-between items-end mb-6">
                      <div>
                        <p className="text-sm text-slate-400 mb-1">Total to pay</p>
                        <h2 className="text-3xl font-bold text-white font-heading">
                          ₹{amount}
                          <span className="text-sm font-normal text-slate-400">/mo</span>
                        </h2>
                      </div>
                      <div className="px-3 py-1 bg-sky-500/10 text-sky-400 text-xs font-medium rounded-full border border-sky-500/20">
                        Test Mode
                      </div>
                    </div>

                    <form onSubmit={handlePay} className="space-y-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-medium text-slate-300">
                          Card Details
                        </label>
                        <div className="relative">
                          <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                          <input
                            type="text"
                            required
                            placeholder="0000 0000 0000 0000"
                            value={cardNumber}
                            onChange={handleCardNumberChange}
                            className="w-full pl-9 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500 transition-all text-sm"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-xs font-medium text-slate-300">Expiry Date</label>
                          <input
                            type="text"
                            required
                            placeholder="MM/YY"
                            value={expiry}
                            onChange={handleExpiryChange}
                            className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500 transition-all text-sm text-center"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-medium text-slate-300">CVV</label>
                          <input
                            type="text"
                            required
                            placeholder="123"
                            maxLength={4}
                            value={cvv}
                            onChange={(e) => setCvv(e.target.value.replace(/\D/g, ""))}
                            className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500 transition-all text-sm text-center"
                          />
                        </div>
                      </div>

                      <div className="pt-4">
                        <Button
                          type="submit"
                          disabled={isProcessing || cardNumber.length < 16 || expiry.length < 5 || cvv.length < 3}
                          className="w-full py-3 shimmer-btn text-white font-semibold rounded-xl"
                        >
                          {isProcessing ? (
                            <span className="flex items-center gap-2">
                              <Loader2 className="w-4 h-4 animate-spin" />
                              Processing...
                            </span>
                          ) : (
                            `Pay ₹${amount}`
                          )}
                        </Button>
                      </div>
                      
                      <p className="text-center text-[10px] text-slate-500 mt-4">
                        This is a mock checkout. No real money will be deducted. <br/> You can enter any dummy details.
                      </p>
                    </form>
                  </div>
                </>
              )}
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
