'use client';
import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

const DEMO_OTP = '123456';
const RESEND_SECONDS = 30;

interface OtpVerifyStepProps {
  phone: string;
  onVerified: () => void;
  onBack: () => void;
}

export default function OtpVerifyStep({ phone, onVerified, onBack }: OtpVerifyStepProps) {
  const [otp, setOtp] = useState<string[]>(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(RESEND_SECONDS);
  const [canResend, setCanResend] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const maskedPhone = `+91 ******${phone.slice(-4)}`;

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  useEffect(() => {
    if (timer <= 0) {
      setCanResend(true);
      return;
    }
    const interval = setInterval(() => {
      setTimer((t) => t - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [timer]);

  const handleChange = (idx: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[idx] = value.slice(-1);
    setOtp(newOtp);
    setError('');
    if (value && idx < 5) {
      inputRefs.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[idx] && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    }
    if (e.key === 'ArrowLeft' && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    }
    if (e.key === 'ArrowRight' && idx < 5) {
      inputRefs.current[idx + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted.length === 6) {
      setOtp(pasted.split(''));
      inputRefs.current[5]?.focus();
    }
  };

  const handleVerify = () => {
    const enteredOtp = otp.join('');
    if (enteredOtp.length < 6) {
      setError('Please enter all 6 digits of the OTP');
      return;
    }
    setLoading(true);
    // Backend integration point: Verify OTP via SMS API
    setTimeout(() => {
      if (enteredOtp === DEMO_OTP) {
        toast.success('OTP verified successfully!');
        onVerified();
      } else {
        setError('Invalid OTP — use demo OTP: 123456');
        setOtp(['', '', '', '', '', '']);
        inputRefs.current[0]?.focus();
      }
      setLoading(false);
    }, 900);
  };

  const handleResend = () => {
    if (!canResend) return;
    setOtp(['', '', '', '', '', '']);
    setError('');
    setTimer(RESEND_SECONDS);
    setCanResend(false);
    inputRefs.current[0]?.focus();
    toast.info('OTP resent! Use 123456 for demo.');
  };

  const isComplete = otp.every((d) => d !== '');

  return (
    <div className="animate-slide-up">
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-sm text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] mb-4 transition-colors duration-150"
      >
        <ArrowLeft size={14} /> Back
      </button>

      <p className="text-sm text-[hsl(var(--muted-foreground))] mb-2">
        We&apos;ve sent a 6-digit OTP to
      </p>
      <p className="text-base font-bold text-[hsl(var(--foreground))] mb-6 font-mono">
        {maskedPhone}
      </p>

      {/* OTP input boxes */}
      <div className="flex gap-2.5 justify-center mb-4" onPaste={handlePaste}>
        {otp.map((digit, idx) => (
          <input
            key={`otp-box-${idx}`}
            ref={(el) => { inputRefs.current[idx] = el; }}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={digit}
            onChange={(e) => handleChange(idx, e.target.value)}
            onKeyDown={(e) => handleKeyDown(idx, e)}
            className={`
              w-11 h-13 text-center text-xl font-bold rounded-lg border-2
              focus:outline-none transition-all duration-150
              font-mono
              ${digit ? 'border-[#0f4c81] bg-[hsl(var(--info-bg))] text-[#0f4c81]' : 'border-[hsl(var(--border))] bg-white text-[hsl(var(--foreground))]'}
              ${error ? 'border-red-400 bg-red-50' : ''}
              focus:border-[#f97316] focus:bg-orange-50
            `}
            style={{ height: '52px' }}
          />
        ))}
      </div>

      {error && (
        <p className="text-red-500 text-xs text-center mb-3 flex items-center justify-center gap-1">
          <span>⚠</span> {error}
        </p>
      )}

      {/* Timer / Resend */}
      <div className="text-center mb-5">
        {canResend ? (
          <button
            onClick={handleResend}
            className="text-sm text-[hsl(var(--primary))] hover:underline flex items-center gap-1.5 mx-auto font-medium"
          >
            <RefreshCw size={13} /> Resend OTP
          </button>
        ) : (
          <p className="text-sm text-[hsl(var(--muted-foreground))]">
            Resend OTP in{' '}
            <span className="font-bold text-[hsl(var(--foreground))] font-mono">{timer}s</span>
          </p>
        )}
      </div>

      <button
        onClick={handleVerify}
        disabled={loading || !isComplete}
        className={`
          w-full flex items-center justify-center gap-2 py-3 px-4
          bg-[#0f4c81] hover:bg-[#1a6ab5] text-white font-semibold rounded-lg text-sm
          transition-all duration-150 active:scale-95
          disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100
        `}
      >
        {loading ? (
          <>
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Verifying...
          </>
        ) : (
          'Verify OTP'
        )}
      </button>

      {/* Demo hint */}
      <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg text-center">
        <p className="text-xs text-amber-700">
          Demo OTP: <span className="font-mono font-bold text-amber-800">1 2 3 4 5 6</span>
        </p>
      </div>
    </div>
  );
}