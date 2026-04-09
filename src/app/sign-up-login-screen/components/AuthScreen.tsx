'use client';
import React, { useState, useEffect } from 'react';

import OtpPhoneStep from './OtpPhoneStep';
import OtpVerifyStep from './OtpVerifyStep';
import RoleSelectStep from './RoleSelectStep';
import CreateAccountStep from './CreateAccountStep';
import EmailLoginStep from './EmailLoginStep';
import AppLogo from '@/components/ui/AppLogo';
import { initializeStorage } from '@/lib/storage';

export type AuthStep =
  | 'phone' |'otp' |'role-select' |'create-account' |'email-login';

export default function AuthScreen() {
  const [step, setStep] = useState<AuthStep>('phone');
  const [phone, setPhone] = useState('');
  const [loginMode, setLoginMode] = useState<'otp' | 'email'>('otp');
  const [isNewUser, setIsNewUser] = useState(false);

  useEffect(() => {
    initializeStorage();
  }, []);

  const handlePhoneSubmit = (phoneNumber: string, newUser: boolean) => {
    setPhone(phoneNumber);
    setIsNewUser(newUser);
    setStep('otp');
  };

  const handleOtpVerified = () => {
    if (isNewUser) {
      setStep('create-account');
    } else {
      setStep('role-select');
    }
  };

  const handleBackToPhone = () => {
    setStep('phone');
    setPhone('');
  };

  const toggleLoginMode = () => {
    if (loginMode === 'otp') {
      setLoginMode('email');
      setStep('email-login');
    } else {
      setLoginMode('otp');
      setStep('phone');
    }
  };

  const stepLabels: Record<AuthStep, string> = {
    phone: 'Enter Mobile Number',
    otp: 'Verify OTP',
    'role-select': 'Select Your Role',
    'create-account': 'Create Account',
    'email-login': 'Login with Email',
  };

  const otpSteps = ['phone', 'otp', 'role-select'];
  const currentOtpIndex = otpSteps.indexOf(step);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f4c81] via-[#1a6ab5] to-[#0f4c81] flex items-center justify-center p-4">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-10 pointer-events-none overflow-hidden">
        <div className="absolute top-20 left-20 w-64 h-64 rounded-full bg-white blur-3xl" />
        <div className="absolute bottom-20 right-20 w-96 h-96 rounded-full bg-[#f97316] blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full bg-white blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        {/* Card */}
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden animate-fade-in">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#0f4c81] to-[#1a6ab5] px-8 pt-8 pb-6">
            <div className="flex items-center gap-3 mb-4">
              <AppLogo size={40} />
              <div>
                <h1 className="text-xl font-bold text-white">SmartLoadMate</h1>
                <p className="text-white/70 text-xs">India&apos;s Freight Network 🇮🇳</p>
              </div>
            </div>

            {/* Step indicator for OTP flow */}
            {loginMode === 'otp' && step !== 'create-account' && (
              <div className="flex items-center gap-2 mt-4">
                {otpSteps.map((s, idx) => (
                  <React.Fragment key={`step-indicator-${s}`}>
                    <div
                      className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold transition-all duration-300 ${
                        idx <= currentOtpIndex
                          ? 'bg-[#f97316] text-white'
                          : 'bg-white/20 text-white/50'
                      }`}
                    >
                      {idx + 1}
                    </div>
                    {idx < otpSteps.length - 1 && (
                      <div
                        className={`flex-1 h-0.5 rounded transition-all duration-300 ${
                          idx < currentOtpIndex ? 'bg-[#f97316]' : 'bg-white/20'
                        }`}
                      />
                    )}
                  </React.Fragment>
                ))}
              </div>
            )}

            <p className="text-white/80 text-sm mt-3 font-medium">
              {stepLabels[step]}
            </p>
          </div>

          {/* Body */}
          <div className="px-8 py-6">
            {step === 'phone' && (
              <OtpPhoneStep
                onSubmit={handlePhoneSubmit}
                onToggleMode={toggleLoginMode}
              />
            )}
            {step === 'otp' && (
              <OtpVerifyStep
                phone={phone}
                onVerified={handleOtpVerified}
                onBack={handleBackToPhone}
              />
            )}
            {step === 'role-select' && (
              <RoleSelectStep phone={phone} />
            )}
            {step === 'create-account' && (
              <CreateAccountStep phone={phone} />
            )}
            {step === 'email-login' && (
              <EmailLoginStep onToggleMode={toggleLoginMode} />
            )}
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-white/50 text-xs mt-6">
          Made for India 🇮🇳 · SmartLoadMate © 2026
        </p>
      </div>
    </div>
  );
}