'use client';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { Building2, Truck } from 'lucide-react';
import { addUser, saveSession, User } from '@/lib/storage';
import { toast } from 'sonner';

interface CreateAccountStepProps {
  phone: string;
}

interface FormValues {
  name: string;
  email: string;
  company: string;
  role: 'customer' | 'driver';
  truckType?: string;
  licenseNumber?: string;
}

export default function CreateAccountStep({ phone }: CreateAccountStepProps) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormValues>({ defaultValues: { role: 'customer' } });

  const role = watch('role');

  const onSubmit = (data: FormValues) => {
    setLoading(true);
    // Backend integration point: POST /api/users/register
    setTimeout(() => {
      const newUser: User = {
        id: `user-${Date.now()}`,
        name: data.name,
        email: data.email,
        phone,
        role: data.role,
        company: data.company,
        truckType: data.truckType,
        licenseNumber: data.licenseNumber,
        createdAt: new Date().toLocaleDateString('en-IN'),
      };
      addUser(newUser);
      saveSession(newUser);
      toast.success(`Account created! Welcome, ${data.name}!`);
      if (data.role === 'customer') {
        router.push('/customer-dashboard');
      } else {
        router.push('/driver-dashboard');
      }
    }, 1000);
  };

  return (
    <div className="animate-slide-up">
      <p className="text-sm text-[hsl(var(--muted-foreground))] mb-4">
        Phone verified! Fill in your details to complete registration.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Role selection */}
        <div>
          <label className="block text-sm font-semibold text-[hsl(var(--foreground))] mb-2">
            I am a
          </label>
          <div className="grid grid-cols-2 gap-2">
            {(['customer', 'driver'] as const).map((r) => (
              <label
                key={`role-opt-${r}`}
                className={`
                  flex items-center gap-2 p-3 rounded-lg border-2 cursor-pointer
                  transition-all duration-150
                  ${role === r
                    ? r === 'customer' ?'border-[#0f4c81] bg-[hsl(var(--info-bg))]' :'border-[#f97316] bg-orange-50' :'border-[hsl(var(--border))] hover:bg-[hsl(var(--muted))]'
                  }
                `}
              >
                <input
                  {...register('role')}
                  type="radio"
                  value={r}
                  className="sr-only"
                />
                {r === 'customer' ? <Building2 size={16} className={role === r ? 'text-[#0f4c81]' : 'text-[hsl(var(--muted-foreground))]'} /> : <Truck size={16} className={role === r ? 'text-[#f97316]' : 'text-[hsl(var(--muted-foreground))]'} />}
                <span className={`text-sm font-semibold capitalize ${role === r ? (r === 'customer' ? 'text-[#0f4c81]' : 'text-[#f97316]') : 'text-[hsl(var(--foreground))]'}`}>
                  {r === 'customer' ? 'Customer' : 'Driver'}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Name */}
        <div>
          <label className="block text-sm font-semibold text-[hsl(var(--foreground))] mb-1">Full Name</label>
          <input
            {...register('name', { required: 'Full name is required' })}
            type="text"
            placeholder="e.g. Vikram Mehta"
            className={`w-full px-3 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))] transition-all ${errors.name ? 'border-red-400 bg-red-50' : 'border-[hsl(var(--border))]'}`}
          />
          {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
        </div>

        {/* Email */}
        <div>
          <label className="block text-sm font-semibold text-[hsl(var(--foreground))] mb-1">Email Address</label>
          <input
            {...register('email', {
              required: 'Email is required',
              pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email' },
            })}
            type="email"
            placeholder="e.g. vikram@company.in"
            className={`w-full px-3 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))] transition-all ${errors.email ? 'border-red-400 bg-red-50' : 'border-[hsl(var(--border))]'}`}
          />
          {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
        </div>

        {/* Company */}
        <div>
          <label className="block text-sm font-semibold text-[hsl(var(--foreground))] mb-1">
            {role === 'customer' ? 'Company / Business Name' : 'Transport Company'}
          </label>
          <input
            {...register('company', { required: 'Company name is required' })}
            type="text"
            placeholder={role === 'customer' ? 'e.g. Sai Logistics' : 'e.g. Bharat Transport'}
            className={`w-full px-3 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))] transition-all ${errors.company ? 'border-red-400 bg-red-50' : 'border-[hsl(var(--border))]'}`}
          />
          {errors.company && <p className="text-red-500 text-xs mt-1">{errors.company.message}</p>}
        </div>

        {/* Driver-specific fields */}
        {role === 'driver' && (
          <>
            <div>
              <label className="block text-sm font-semibold text-[hsl(var(--foreground))] mb-1">Truck Type</label>
              <select
                {...register('truckType', { required: role === 'driver' ? 'Truck type is required' : false })}
                className="w-full px-3 py-2.5 border border-[hsl(var(--border))] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))] transition-all bg-white"
              >
                <option value="">Select truck type</option>
                <option value="Mini Truck">Mini Truck</option>
                <option value="Lorry">Lorry</option>
                <option value="Container Truck">Container Truck</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-[hsl(var(--foreground))] mb-1">License Number</label>
              <input
                {...register('licenseNumber')}
                type="text"
                placeholder="e.g. AP09AB1234"
                className="w-full px-3 py-2.5 border border-[hsl(var(--border))] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[hsl(var(--primary))] transition-all font-mono uppercase"
              />
            </div>
          </>
        )}

        {/* Phone display */}
        <div>
          <label className="block text-sm font-semibold text-[hsl(var(--foreground))] mb-1">Mobile Number</label>
          <div className="flex items-center gap-2 px-3 py-2.5 border border-[hsl(var(--border))] rounded-lg bg-[hsl(var(--muted))]">
            <span className="text-sm font-mono text-[hsl(var(--foreground))]">+91 {phone}</span>
            <span className="ml-auto text-xs text-green-600 font-semibold bg-green-100 px-2 py-0.5 rounded-full">✓ Verified</span>
          </div>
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
              Creating Account...
            </>
          ) : (
            'Create Account & Enter'
          )}
        </button>
      </form>
    </div>
  );
}