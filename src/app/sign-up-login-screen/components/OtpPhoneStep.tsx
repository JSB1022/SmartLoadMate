'use client';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Phone, ArrowRight, Mail } from 'lucide-react';
import { getUserByPhone } from '@/lib/storage';

interface OtpPhoneStepProps {
  onSubmit: (phone: string, isNewUser: boolean) => void;
  onToggleMode: () => void;
}

interface FormValues {
  phone: string;
}

export default function OtpPhoneStep({ onSubmit, onToggleMode }: OtpPhoneStepProps) {
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<FormValues>();

  const phoneValue = watch('phone', '');

  const onFormSubmit = (data: FormValues) => {
    const cleaned = data.phone.replace(/\D/g, '');
    setLoading(true);
    // Backend integration point: Send OTP via SMS API (e.g., MSG91, Fast2SMS)
    setTimeout(() => {
      const existingUser = getUserByPhone(cleaned);
      setLoading(false);
      onSubmit(cleaned, !existingUser);
    }, 800);
  };

  return (
    <div className="animate-slide-up">
      <p className="text-sm text-[hsl(var(--muted-foreground))] mb-6">
        Enter your 10-digit Indian mobile number to receive an OTP.
      </p>

      <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-[hsl(var(--foreground))] mb-1.5">
            Mobile Number
          </label>
          <div className="flex">
            <div className="flex items-center px-3 bg-[hsl(var(--muted))] border border-r-0 border-[hsl(var(--border))] rounded-l-lg text-sm font-semibold text-[hsl(var(--foreground))]">
              🇮🇳 +91
            </div>
            <input
              {...register('phone', {
                required: 'Mobile number is required',
                pattern: {
                  value: /^[6-9]\d{9}$/,
                  message: 'Enter a valid 10-digit Indian mobile number',
                },
              })}
              type="tel"
              maxLength={10}
              placeholder="98765 43210"
              className={`
                flex-1 px-4 py-3 border rounded-r-lg text-sm font-mono
                focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))] focus:border-[hsl(var(--primary))]
                transition-all duration-150
                ${errors.phone ? 'border-red-400 bg-red-50' : 'border-[hsl(var(--border))]'}
              `}
            />
          </div>
          {errors.phone && (
            <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1">
              <span>⚠</span> {errors.phone.message}
            </p>
          )}
          <p className="text-xs text-[hsl(var(--muted-foreground))] mt-1.5 flex items-center gap-1">
            <Phone size={11} />
            A 6-digit OTP will be sent to this number
          </p>
        </div>

        <button
          type="submit"
          disabled={loading || phoneValue.replace(/\D/g, '').length !== 10}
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
              Sending OTP...
            </>
          ) : (
            <>
              Send OTP <ArrowRight size={16} />
            </>
          )}
        </button>
      </form>

      {/* Demo credentials info */}
      <div className="mt-5 p-3.5 bg-amber-50 border border-amber-200 rounded-lg">
        <p className="text-xs font-semibold text-amber-800 mb-2 flex items-center gap-1">
          🧪 Demo Accounts
        </p>
        <div className="space-y-1.5 text-xs text-amber-700">
          <div className="flex justify-between">
            <span className="font-medium">Customer (Rahul):</span>
            <span className="font-mono">9876543210</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Driver (Arjun):</span>
            <span className="font-mono">9845012345</span>
          </div>
          <p className="text-amber-600 mt-1.5 border-t border-amber-200 pt-1.5">
            OTP: <span className="font-mono font-bold">123456</span>
          </p>
        </div>
      </div>

      {/* Toggle to email login */}
      <div className="mt-5 text-center">
        <button
          onClick={onToggleMode}
          className="text-sm text-[hsl(var(--primary))] hover:underline flex items-center gap-1.5 mx-auto font-medium"
        >
          <Mail size={14} />
          Login with Email instead
        </button>
      </div>
    </div>
  );
}