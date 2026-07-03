import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import paymentService from '../services/paymentService';
import { CreditCard, Wallet, ShieldCheck, Loader2, Landmark, CheckCircle, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Checkout() {
  const location = useLocation();
  const navigate = useNavigate();

  // Extract reservation data passed via react-router state
  const { reservationId, amount, restaurantName, date, slot, guests } = location.state || {};

  // UI state variables
  const [selectedMethod, setSelectedMethod] = useState('card');
  const [showRazorpayModal, setShowRazorpayModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [successPayload, setSuccessPayload] = useState(null);
  const [errorText, setErrorText] = useState('');

  // Prevent routing errors if direct landing occurred
  if (!reservationId) {
    return (
      <div className="max-w-md mx-auto my-20 text-center glassmorphic p-8 rounded-2xl border border-obsidian-border">
        <AlertCircle className="h-10 w-10 text-red-400 mx-auto mb-4 animate-pulse" />
        <h3 className="font-playfair text-xl text-ivory mb-2">Checkout Error</h3>
        <p className="text-xs text-ivory-muted mb-6">No active reservation found to check out. Please select a restaurant first.</p>
        <button onClick={() => navigate('/')} className="btn-gold-gradient px-6 py-2.5 rounded-lg text-xs uppercase font-bold tracking-wider">
          Go to Home
        </button>
      </div>
    );
  }

  const handlePayInitiate = (e) => {
    e.preventDefault();
    setShowRazorpayModal(true);
  };

  const handleSimulatePayment = async (status) => {
    setIsProcessing(true);
    setErrorText('');

    try {
      if (status === 'success') {
        const mockTxId = `pay_mock_${Math.random().toString(36).substr(2, 9)}`;
        
        // Trigger verification request to local backend
        const response = await paymentService.verifyPayment({
          reservationId,
          gateway: 'Sandbox',
          transactionId: mockTxId,
        });

        if (response.success) {
          setSuccessPayload({
            txId: mockTxId,
            amount,
            restaurantName,
            date,
            slot,
            guests,
          });
          setShowRazorpayModal(false);
        } else {
          setErrorText('Verification failed on the backend server.');
        }
      } else {
        // Simulate payment failure
        setErrorText('Razorpay: Payment authorization declined by simulated bank.');
        setShowRazorpayModal(false);
      }
    } catch (err) {
      setErrorText(err.response?.data?.message || 'Payment simulation failed.');
      setShowRazorpayModal(false);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      {/* Dynamic Success screen overlay */}
      {successPayload ? (
        <div className="text-center max-w-xl mx-auto py-12 px-6 glassmorphic border border-gold/30 rounded-2xl shadow-gold-glow animate-fade-in">
          <div className="bg-gold/20 h-16 w-16 rounded-full flex items-center justify-center mx-auto mb-6 text-gold border border-gold/45 shadow-lg">
            <CheckCircle className="h-9 w-9" />
          </div>
          <h2 className="font-playfair text-3xl font-bold text-ivory mb-2">Booking Confirmed!</h2>
          <p className="text-xs text-ivory-muted max-w-sm mx-auto leading-relaxed mb-8">
            Your payment was verified successfully. A digital dining slip has been logged under your profile.
          </p>

          <div className="bg-obsidian-light border border-obsidian-border rounded-xl p-6 text-left space-y-3 mb-8">
            <div className="flex justify-between text-xs">
              <span className="text-ivory-muted">Restaurant</span>
              <span className="text-ivory font-semibold">{successPayload.restaurantName}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-ivory-muted">Dining Date</span>
              <span className="text-ivory font-semibold">{successPayload.date}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-ivory-muted">Slot Time</span>
              <span className="text-gold font-semibold">{successPayload.slot}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-ivory-muted">Party Size</span>
              <span className="text-ivory font-semibold">{successPayload.guests} Guests</span>
            </div>
            <div className="h-px bg-obsidian-border my-2" />
            <div className="flex justify-between text-xs">
              <span className="text-ivory-muted">Transaction ID</span>
              <span className="font-mono text-ivory-muted select-all">{successPayload.txId}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-ivory-muted">Amount Paid</span>
              <span className="text-gold font-bold">₹{successPayload.amount}.00</span>
            </div>
          </div>

          <button
            onClick={() => navigate('/bookings')}
            className="btn-gold-gradient px-8 py-3.5 rounded-lg text-xs uppercase tracking-wider font-bold cursor-pointer"
          >
            Go to My Reservations
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          {/* Billing Form Column */}
          <div className="md:col-span-2 space-y-6">
            <div className="glassmorphic rounded-2xl p-6 border border-obsidian-border shadow-lg">
              <h2 className="font-playfair text-xl font-bold text-ivory mb-6 pb-2 border-b border-obsidian-border">
                Payment Option
              </h2>

              {errorText && (
                <div className="bg-red-500/10 border border-red-500/30 text-red-300 text-xs px-4 py-3 rounded-lg mb-6 flex items-center gap-2">
                  <AlertCircle className="h-4.5 w-4.5 flex-shrink-0 text-red-400" />
                  <span>{errorText}</span>
                </div>
              )}

              <form onSubmit={handlePayInitiate} className="space-y-4">
                <div
                  onClick={() => setSelectedMethod('card')}
                  className={`p-4 rounded-xl border flex items-center gap-4 cursor-pointer transition-all duration-300 ${
                    selectedMethod === 'card' ? 'bg-gold/10 border-gold' : 'bg-obsidian-light border-obsidian-border'
                  }`}
                >
                  <div className={`p-2 rounded-lg ${selectedMethod === 'card' ? 'text-gold' : 'text-ivory-muted'}`}>
                    <CreditCard className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="block text-xs font-semibold text-ivory">Credit or Debit Card</span>
                    <span className="text-[10px] text-ivory-muted">Visa, Mastercard, RuPay cards accepted</span>
                  </div>
                </div>

                <div
                  onClick={() => setSelectedMethod('upi')}
                  className={`p-4 rounded-xl border flex items-center gap-4 cursor-pointer transition-all duration-300 ${
                    selectedMethod === 'upi' ? 'bg-gold/10 border-gold' : 'bg-obsidian-light border-obsidian-border'
                  }`}
                >
                  <div className={`p-2 rounded-lg ${selectedMethod === 'upi' ? 'text-gold' : 'text-ivory-muted'}`}>
                    <Wallet className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="block text-xs font-semibold text-ivory">UPI Payments</span>
                    <span className="text-[10px] text-ivory-muted">Google Pay, PhonePe, Paytm, BHIM UPI</span>
                  </div>
                </div>

                <div
                  onClick={() => setSelectedMethod('netbank')}
                  className={`p-4 rounded-xl border flex items-center gap-4 cursor-pointer transition-all duration-300 ${
                    selectedMethod === 'netbank' ? 'bg-gold/10 border-gold' : 'bg-obsidian-light border-obsidian-border'
                  }`}
                >
                  <div className={`p-2 rounded-lg ${selectedMethod === 'netbank' ? 'text-gold' : 'text-ivory-muted'}`}>
                    <Landmark className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="block text-xs font-semibold text-ivory">Net Banking</span>
                    <span className="text-[10px] text-ivory-muted">Instant transfer from all major banks</span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn-gold-gradient w-full py-4 rounded-xl flex items-center justify-center gap-2 text-xs tracking-wider uppercase font-bold mt-6 cursor-pointer"
                >
                  <ShieldCheck className="h-4.5 w-4.5" />
                  <span>Proceed to secure checkout</span>
                </button>
              </form>
            </div>
          </div>

          {/* Pricing Summary Column */}
          <div className="glassmorphic rounded-2xl p-6 border border-obsidian-border shadow-lg space-y-6">
            <h3 className="font-playfair text-lg font-bold text-ivory pb-2 border-b border-obsidian-border">
              Summary
            </h3>

            <div className="space-y-3.5 text-xs text-ivory-muted">
              <div>
                <span className="block text-[10px] uppercase tracking-wider text-gold mb-0.5">Dining Hall</span>
                <span className="text-ivory font-semibold">{restaurantName}</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="block text-[10px] uppercase tracking-wider text-gold mb-0.5">Date</span>
                  <span className="text-ivory font-semibold">{date}</span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase tracking-wider text-gold mb-0.5">Slot</span>
                  <span className="text-ivory font-semibold">{slot}</span>
                </div>
              </div>
              <div>
                <span className="block text-[10px] uppercase tracking-wider text-gold mb-0.5">Party Size</span>
                <span className="text-ivory font-semibold">{guests} Guests</span>
              </div>
            </div>

            <div className="h-px bg-obsidian-border" />

            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-ivory-muted">
                <span>Cozy reservation fee</span>
                <span>₹{amount}.00</span>
              </div>
              <div className="flex justify-between text-ivory-muted">
                <span>Central GST (2.5%)</span>
                <span>₹0.00</span>
              </div>
              <div className="flex justify-between text-ivory font-semibold pt-1">
                <span>Total Charge</span>
                <span className="text-gold font-bold">₹{amount}.00</span>
              </div>
            </div>

            <div className="bg-obsidian-light/70 border border-obsidian-border rounded-lg p-3 text-[10px] text-ivory-muted flex gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-400 flex-shrink-0" />
              <span>
                Payments are protected with end-to-end sandbox SSL. Fully compatible with production keys.
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Razorpay Sandbox Checkout Modal overlay */}
      <AnimatePresence>
        {showRazorpayModal && (
          <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-indigo-950 max-w-sm w-full rounded-2xl overflow-hidden shadow-2xl border border-indigo-800"
            >
              {/* Razorpay Brand Header */}
              <div className="bg-indigo-900 px-6 py-5 text-center border-b border-indigo-800">
                <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest block mb-0.5">
                  Razorpay Sandbox
                </span>
                <h3 className="font-sans text-xl font-bold text-white tracking-wide">
                  DineEase Checkout
                </h3>
              </div>

              {/* Price Details */}
              <div className="p-6 text-center">
                <span className="text-xs text-indigo-300 block mb-1">Amount Due</span>
                <span className="text-3xl font-extrabold text-white">₹{amount}.00</span>
                <span className="text-[10px] block text-indigo-300 mt-2 font-mono">
                  Order ID: order_mock_{Math.random().toString(36).substr(2, 6)}
                </span>

                <div className="my-6 h-px bg-indigo-900" />

                <p className="text-xs text-indigo-200 leading-relaxed mb-6">
                  Simulate the payment status to check verification callbacks, refund histories, and state triggers.
                </p>

                {isProcessing ? (
                  <div className="flex flex-col items-center justify-center gap-3">
                    <Loader2 className="h-8 w-8 animate-spin text-white" />
                    <span className="text-xs text-indigo-300">Verifying transaction signature...</span>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <button
                      onClick={() => handleSimulatePayment('success')}
                      className="w-full bg-emerald-500 hover:bg-emerald-400 text-white py-3 rounded-lg font-bold text-xs tracking-wider uppercase cursor-pointer transition-colors shadow-lg shadow-emerald-500/20"
                    >
                      Simulate Success
                    </button>
                    <button
                      onClick={() => handleSimulatePayment('failure')}
                      className="w-full bg-rose-500 hover:bg-rose-400 text-white py-3 rounded-lg font-bold text-xs tracking-wider uppercase cursor-pointer transition-colors shadow-lg shadow-rose-500/20"
                    >
                      Simulate Failure
                    </button>
                    <button
                      onClick={() => setShowRazorpayModal(false)}
                      className="w-full bg-transparent hover:bg-white/5 text-indigo-300 py-2 rounded-lg text-xs font-semibold cursor-pointer"
                    >
                      Cancel Checkout
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
