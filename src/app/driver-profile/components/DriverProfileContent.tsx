'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { User, Mail, Phone, Building2, Edit2, Save, X, LogOut, CheckCircle } from 'lucide-react';
import AppLayout from '@/components/AppLayout';
import { getSession, updateUser, clearSession, User as UserType } from '@/lib/storage';

export default function DriverProfileContent() {
  const router = useRouter();
  const [user, setUser] = useState<UserType | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', company: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const session = getSession();
    if (!session) {
      router.push('/sign-up-login-screen');
      return;
    }
    if (session.role !== 'driver') {
      router.push('/customer-dashboard');
      return;
    }
    setUser(session);
    setForm({
      name: session.name,
      email: session.email,
      phone: session.phone,
      company: session.company || '',
    });
  }, [router]);

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      errs.email = 'Valid email is required';
    if (!form.phone.trim() || !/^\d{10}$/.test(form.phone.replace(/\s/g, '')))
      errs.phone = 'Valid 10-digit phone number is required';
    if (!form.company.trim()) errs.company = 'Company name is required';
    return errs;
  };

  const handleSave = () => {
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    if (!user) return;
    const updated: UserType = {
      ...user,
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      company: form.company.trim(),
    };
    updateUser(updated);
    setUser(updated);
    setEditMode(false);
    setErrors({});
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleCancel = () => {
    if (!user) return;
    setForm({
      name: user.name,
      email: user.email,
      phone: user.phone,
      company: user.company || '',
    });
    setErrors({});
    setEditMode(false);
  };

  const handleLogout = () => {
    clearSession();
    router.push('/sign-up-login-screen');
  };

  if (!user) return null;

  const fields = [
    { key: 'name', label: 'Full Name', icon: <User size={18} />, type: 'text', placeholder: 'Arjun Reddy' },
    { key: 'email', label: 'Email Address', icon: <Mail size={18} />, type: 'email', placeholder: 'arjun@truckpro.in' },
    { key: 'phone', label: 'Phone Number', icon: <Phone size={18} />, type: 'tel', placeholder: '9845012345' },
    { key: 'company', label: 'Transport Company', icon: <Building2 size={18} />, type: 'text', placeholder: 'Bharat Transport' },
  ] as const;

  return (
    <AppLayout role="driver">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[hsl(var(--foreground))]">My Profile</h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1">Manage your account information</p>
        </div>

        {/* Success Banner */}
        {saved && (
          <div className="mb-4 flex items-center gap-2 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
            <CheckCircle size={16} />
            Profile updated successfully!
          </div>
        )}

        {/* Profile Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-[hsl(var(--border))] overflow-hidden">
          {/* Avatar Banner */}
          <div className="bg-gradient-to-r from-[#0f4c81] to-[#1a6ab5] px-6 py-8 flex items-center gap-5">
            <div className="w-20 h-20 rounded-full bg-[#f97316] flex items-center justify-center flex-shrink-0 shadow-lg">
              <span className="text-white text-3xl font-bold">{user.name.charAt(0)}</span>
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">{user.name}</h2>
              <p className="text-white/70 text-sm mt-0.5">{user.company || 'Driver'}</p>
              <span className="inline-block mt-2 bg-white/20 text-white text-xs font-semibold px-3 py-1 rounded-full">
                Driver / Transporter
              </span>
            </div>
          </div>

          {/* Form Fields */}
          <div className="p-6 space-y-5">
            {fields.map(({ key, label, icon, type, placeholder }) => (
              <div key={key}>
                <label className="block text-sm font-medium text-[hsl(var(--foreground))] mb-1.5">
                  {label}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))]">
                    {icon}
                  </span>
                  {editMode ? (
                    <input
                      type={type}
                      value={form[key]}
                      onChange={(e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))}
                      placeholder={placeholder}
                      className={`w-full pl-10 pr-4 py-2.5 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0f4c81]/30 transition-colors ${
                        errors[key]
                          ? 'border-red-400 bg-red-50' :'border-[hsl(var(--border))] bg-white focus:border-[#0f4c81]'
                      }`}
                    />
                  ) : (
                    <div className="w-full pl-10 pr-4 py-2.5 border border-[hsl(var(--border))] rounded-lg text-sm bg-gray-50 text-[hsl(var(--foreground))]">
                      {key === 'phone' ? `+91 ${form[key]}` : form[key] || '—'}
                    </div>
                  )}
                </div>
                {errors[key] && (
                  <p className="mt-1 text-xs text-red-500">{errors[key]}</p>
                )}
              </div>
            ))}

            {/* Member Since */}
            <div>
              <label className="block text-sm font-medium text-[hsl(var(--foreground))] mb-1.5">
                Member Since
              </label>
              <div className="w-full pl-4 pr-4 py-2.5 border border-[hsl(var(--border))] rounded-lg text-sm bg-gray-50 text-[hsl(var(--muted-foreground))]">
                {user.createdAt}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="px-6 pb-6 flex flex-col sm:flex-row gap-3">
            {editMode ? (
              <>
                <button
                  onClick={handleSave}
                  className="flex-1 flex items-center justify-center gap-2 bg-[#0f4c81] hover:bg-[#1a6ab5] text-white font-semibold py-2.5 px-5 rounded-lg transition-colors text-sm"
                >
                  <Save size={16} />
                  Save Changes
                </button>
                <button
                  onClick={handleCancel}
                  className="flex-1 flex items-center justify-center gap-2 border border-[hsl(var(--border))] text-[hsl(var(--foreground))] hover:bg-gray-50 font-semibold py-2.5 px-5 rounded-lg transition-colors text-sm"
                >
                  <X size={16} />
                  Cancel
                </button>
              </>
            ) : (
              <button
                onClick={() => setEditMode(true)}
                className="flex-1 flex items-center justify-center gap-2 bg-[#0f4c81] hover:bg-[#1a6ab5] text-white font-semibold py-2.5 px-5 rounded-lg transition-colors text-sm"
              >
                <Edit2 size={16} />
                Edit Profile
              </button>
            )}
            <button
              onClick={handleLogout}
              className="flex-1 flex items-center justify-center gap-2 border border-red-200 text-red-600 hover:bg-red-50 font-semibold py-2.5 px-5 rounded-lg transition-colors text-sm"
            >
              <LogOut size={16} />
              Logout
            </button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
