'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Truck, Building2, ArrowRight } from 'lucide-react';
import { getUserByPhone, saveSession } from '@/lib/storage';
import { toast } from 'sonner';

interface RoleSelectStepProps {
  phone: string;
}

export default function RoleSelectStep({ phone }: RoleSelectStepProps) {
  const [selectedRole, setSelectedRole] = useState<'customer' | 'driver' | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleProceed = () => {
    if (!selectedRole) return;
    const user = getUserByPhone(phone);
    if (!user) {
      toast.error('User not found. Please create an account.');
      return;
    }
    setLoading(true);
    // Backend integration point: Fetch user profile and create session token
    setTimeout(() => {
      saveSession(user);
      toast.success(`Welcome back, ${user.name}!`);
      if (user.role === 'customer') {
        router.push('/customer-dashboard');
      } else {
        router.push('/driver-dashboard');
      }
    }, 600);
  };

  return (
    <div className="animate-slide-up">
      <p className="text-sm text-[hsl(var(--muted-foreground))] mb-5">
        Your account is verified. Select your role to continue.
      </p>

      <div className="grid grid-cols-2 gap-3 mb-5">
        {/* Customer card */}
        <button
          onClick={() => setSelectedRole('customer')}
          className={`
            flex flex-col items-center gap-3 p-4 rounded-xl border-2
            transition-all duration-150 active:scale-95
            ${
              selectedRole === 'customer' ?'border-[#0f4c81] bg-[hsl(var(--info-bg))]' :'border-[hsl(var(--border))] bg-white hover:border-[#0f4c81]/50 hover:bg-[hsl(var(--muted))]'
            }
          `}
        >
          <div
            className={`w-12 h-12 rounded-full flex items-center justify-center ${
              selectedRole === 'customer' ? 'bg-[#0f4c81]' : 'bg-[hsl(var(--muted))]'
            }`}
          >
            <Building2 size={22} className={selectedRole === 'customer' ? 'text-white' : 'text-[hsl(var(--muted-foreground))]'} />
          </div>
          <div className="text-center">
            <p className={`text-sm font-bold ${selectedRole === 'customer' ? 'text-[#0f4c81]' : 'text-[hsl(var(--foreground))]'}`}>
              Customer
            </p>
            <p className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5">Post loads & track</p>
          </div>
          {selectedRole === 'customer' && (
            <div className="w-5 h-5 rounded-full bg-[#0f4c81] flex items-center justify-center">
              <span className="text-white text-xs">✓</span>
            </div>
          )}
        </button>

        {/* Driver card */}
        <button
          onClick={() => setSelectedRole('driver')}
          className={`
            flex flex-col items-center gap-3 p-4 rounded-xl border-2
            transition-all duration-150 active:scale-95
            ${
              selectedRole === 'driver' ?'border-[#f97316] bg-orange-50' :'border-[hsl(var(--border))] bg-white hover:border-[#f97316]/50 hover:bg-[hsl(var(--muted))]'
            }
          `}
        >
          <div
            className={`w-12 h-12 rounded-full flex items-center justify-center ${
              selectedRole === 'driver' ? 'bg-[#f97316]' : 'bg-[hsl(var(--muted))]'
            }`}
          >
            <Truck size={22} className={selectedRole === 'driver' ? 'text-white' : 'text-[hsl(var(--muted-foreground))]'} />
          </div>
          <div className="text-center">
            <p className={`text-sm font-bold ${selectedRole === 'driver' ? 'text-[#f97316]' : 'text-[hsl(var(--foreground))]'}`}>
              Driver
            </p>
            <p className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5">Accept & deliver</p>
          </div>
          {selectedRole === 'driver' && (
            <div className="w-5 h-5 rounded-full bg-[#f97316] flex items-center justify-center">
              <span className="text-white text-xs">✓</span>
            </div>
          )}
        </button>
      </div>

      <button
        onClick={handleProceed}
        disabled={!selectedRole || loading}
        className={`
          w-full flex items-center justify-center gap-2 py-3 px-4
          font-semibold rounded-lg text-sm
          transition-all duration-150 active:scale-95
          disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100
          ${selectedRole === 'driver' ? 'bg-[#f97316] hover:bg-orange-600 text-white' : 'bg-[#0f4c81] hover:bg-[#1a6ab5] text-white'}
        `}
      >
        {loading ? (
          <>
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Entering Portal...
          </>
        ) : (
          <>
            Enter Portal <ArrowRight size={16} />
          </>
        )}
      </button>
    </div>
  );
}