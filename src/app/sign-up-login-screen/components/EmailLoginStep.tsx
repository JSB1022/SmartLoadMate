'use client';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Phone, ArrowRight } from 'lucide-react';
import { getUserByEmail, saveSession } from '@/lib/storage';
import { toast } from 'sonner';

const DEMO_PASSWORD = 'demo1234';

interface EmailLoginStepProps {
  onToggleMode: () => void;
}

interface FormValues {
  email: string;
  password: string;
  remember: boolean;
}

export default function EmailLoginStep({ onToggleMode }: EmailLoginStepProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<FormValues>();

  const onSubmit = (data: FormValues) => {
    setLoading(true);
    // Backend integration point: POST /api/auth/login with email + password
    setTimeout(() => {
      const user = getUserByEmail(data.email);
      if (!user || data.password !== DEMO_PASSWORD) {
        toast.error('Invalid credentials — use the demo accounts below to sign in');
        setLoading(false);
        return;
      }
      saveSession(user);
      toast.success(`Welcome back, ${user.name}!`);
      if (user.role === 'customer') {
        router.push('/customer-dashboard');
      } else {
        router.push('/driver-dashboard');
      }
    }, 900);
  };

  const fillDemo = (email: string) => {
    setValue('email', email);
    setValue('password', DEMO_PASSWORD);
  };

  return (
    <div className="animate-slide-up">
      <p className="text-sm text-[hsl(var(--muted-foreground))] mb-5">
        Sign in with your registered email address and password.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-[hsl(var(--foreground))] mb-1.5">
            Email Address
          </label>
          <input
            {...register('email', {
              required: 'Email is required',
              pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email' },
            })}
            type="email"
            placeholder="rahul@sailogistics.in"
            className={`
              w-full px-3 py-2.5 border rounded-lg text-sm
              focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))]
              transition-all duration-150
              ${errors.email ? 'border-red-400 bg-red-50' : 'border-[hsl(var(--border))]'}
            `}
          />
          {errors.email && (
            <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-semibold text-[hsl(var(--foreground))] mb-1.5">
            Password
          </label>
          <div className="relative">
            <input
              {...register('password', { required: 'Password is required' })}
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              className={`
                w-full px-3 py-2.5 pr-10 border rounded-lg text-sm
                focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))]
                transition-all duration-150
                ${errors.password ? 'border-red-400 bg-red-50' : 'border-[hsl(var(--border))]'}
              `}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))] transition-colors"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {errors.password && (
            <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <input
            {...register('remember')}
            id="remember"
            type="checkbox"
            className="w-4 h-4 rounded border-[hsl(var(--border))] accent-[#0f4c81]"
          />
          <label htmlFor="remember" className="text-sm text-[hsl(var(--muted-foreground))]">
            Remember me
          </label>
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`
            w-full flex items-center justify-center gap-2 py-3 px-4
            bg-[#0f4c81] hover:bg-[#1a6ab5] text-white font-semibold rounded-lg text-sm
            transition-all duration-150 active:scale-95
            disabled:opacity-50 disabled:cursor-not-allowed
          `}
        >
          {loading ? (
            <>
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Signing In...
            </>
          ) : (
            <>Sign In <ArrowRight size={16} /></>
          )}
        </button>
      </form>

      {/* Demo credentials table */}
      <div className="mt-5 p-3.5 bg-amber-50 border border-amber-200 rounded-lg">
        <p className="text-xs font-semibold text-amber-800 mb-2">🧪 Demo Accounts — click to autofill</p>
        <div className="space-y-1.5">
          {[
            { role: 'Customer', email: 'rahul@sailogistics.in', name: 'Rahul Sharma' },
            { role: 'Driver', email: 'arjun@truckpro.in', name: 'Arjun Reddy' },
          ].map((cred) => (
            <button
              key={`cred-${cred.role}`}
              onClick={() => fillDemo(cred.email)}
              className="w-full flex items-center justify-between p-2 rounded bg-white border border-amber-200 hover:bg-amber-100 transition-colors duration-150 text-left"
            >
              <div>
                <span className="text-xs font-bold text-amber-800">{cred.role}</span>
                <span className="text-xs text-amber-600 ml-2">{cred.name}</span>
              </div>
              <span className="text-xs font-mono text-amber-700 truncate max-w-[140px]">{cred.email}</span>
            </button>
          ))}
          <p className="text-xs text-amber-600 mt-1">Password for all: <span className="font-mono font-bold">demo1234</span></p>
        </div>
      </div>

      {/* Toggle to OTP */}
      <div className="mt-4 text-center">
        <button
          onClick={onToggleMode}
          className="text-sm text-[hsl(var(--primary))] hover:underline flex items-center gap-1.5 mx-auto font-medium"
        >
          <Phone size={14} />
          Login with OTP instead
        </button>
      </div>
    </div>
  );
}