'use client';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AppLayout from '@/components/AppLayout';
import { getSession, addLoad, initializeStorage, Load } from '@/lib/storage';
import { MapPin, Package, Truck, Weight, IndianRupee, CheckCircle, AlertCircle, ChevronDown } from 'lucide-react';

const CARGO_TYPES = ['Cement', 'Rice Bags', 'Steel', 'Electronics', 'Furniture'];
const TRUCK_TYPES = ['Mini Truck', 'Lorry', 'Container Truck'];

const INDIAN_CITIES = [
  'Hyderabad', 'Bangalore', 'Mumbai', 'Pune', 'Delhi', 'Jaipur',
  'Chennai', 'Coimbatore', 'Kolkata', 'Ahmedabad', 'Nagpur',
  'Visakhapatnam', 'Chandigarh', 'Bhubaneswar', 'Surat', 'Lucknow',
];

interface FormData {
  pickupLocation: string;
  dropLocation: string;
  cargoType: string;
  truckType: string;
  weightKg: string;
  estimatedValueINR: string;
}

interface FormErrors {
  pickupLocation?: string;
  dropLocation?: string;
  cargoType?: string;
  truckType?: string;
  weightKg?: string;
  estimatedValueINR?: string;
}

export default function PostLoadContent() {
  const router = useRouter();
  const [formData, setFormData] = useState<FormData>({
    pickupLocation: '',
    dropLocation: '',
    cargoType: '',
    truckType: '',
    weightKg: '',
    estimatedValueINR: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [newBookingId, setNewBookingId] = useState('');

  useEffect(() => {
    initializeStorage();
    const session = getSession();
    if (!session || session.role !== 'customer') {
      router.replace('/sign-up-login-screen');
    }
  }, [router]);

  const validate = (): boolean => {
    const newErrors: FormErrors = {};
    if (!formData.pickupLocation.trim()) newErrors.pickupLocation = 'Pickup location is required';
    if (!formData.dropLocation.trim()) newErrors.dropLocation = 'Drop location is required';
    if (formData.pickupLocation && formData.dropLocation && formData.pickupLocation === formData.dropLocation) {
      newErrors.dropLocation = 'Drop location must differ from pickup location';
    }
    if (!formData.cargoType) newErrors.cargoType = 'Please select a cargo type';
    if (!formData.truckType) newErrors.truckType = 'Please select a truck type';
    if (!formData.weightKg || isNaN(Number(formData.weightKg)) || Number(formData.weightKg) <= 0) {
      newErrors.weightKg = 'Enter a valid weight in kg';
    }
    if (!formData.estimatedValueINR || isNaN(Number(formData.estimatedValueINR)) || Number(formData.estimatedValueINR) <= 0) {
      newErrors.estimatedValueINR = 'Enter a valid estimated value';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const estimatePrice = (): number => {
    const weight = Number(formData.weightKg) || 0;
    const baseRate = formData.truckType === 'Mini Truck' ? 8 : formData.truckType === 'Lorry' ? 5 : 3.5;
    return Math.round(weight * baseRate);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);

    const session = getSession();
    if (!session) return;

    const now = new Date();
    const dateStr = now.toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const loadId = `load-${Date.now()}`;
    const bookingId = `BK-${now.getFullYear()}-${String(Math.floor(Math.random() * 900) + 100)}`;

    const newLoad: Load = {
      id: loadId,
      bookingId,
      customerId: session.id,
      pickupLocation: formData.pickupLocation.trim(),
      dropLocation: formData.dropLocation.trim(),
      cargoType: formData.cargoType,
      truckType: formData.truckType,
      weightKg: Number(formData.weightKg),
      estimatedValueINR: Number(formData.estimatedValueINR),
      priceINR: estimatePrice(),
      status: 'Posted',
      postedDate: dateStr,
    };

    setTimeout(() => {
      addLoad(newLoad);
      setNewBookingId(bookingId);
      setSubmitting(false);
      setSubmitted(true);
    }, 800);
  };

  const handlePostAnother = () => {
    setFormData({ pickupLocation: '', dropLocation: '', cargoType: '', truckType: '', weightKg: '', estimatedValueINR: '' });
    setErrors({});
    setSubmitted(false);
    setNewBookingId('');
  };

  if (submitted) {
    return (
      <AppLayout role="customer">
        <div className="max-w-lg mx-auto mt-10">
          <div className="bg-white rounded-2xl border border-[hsl(var(--border))] shadow-sm p-10 text-center">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
                <CheckCircle size={36} className="text-green-600" />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-[hsl(var(--foreground))] mb-2">Load Posted!</h2>
            <p className="text-[hsl(var(--muted-foreground))] mb-1">Your load has been posted successfully.</p>
            <p className="text-sm font-semibold text-[#0f4c81] mb-6">Booking ID: {newBookingId}</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={() => router.push('/my-bookings')}
                className="px-6 py-2.5 bg-[#0f4c81] hover:bg-[#1a6ab5] text-white text-sm font-semibold rounded-lg transition-colors duration-150"
              >
                View My Bookings
              </button>
              <button
                onClick={handlePostAnother}
                className="px-6 py-2.5 border border-[hsl(var(--border))] text-sm font-semibold rounded-lg hover:bg-[hsl(var(--muted))] transition-colors duration-150"
              >
                Post Another Load
              </button>
            </div>
          </div>
        </div>
      </AppLayout>
    );
  }

  const priceEstimate = formData.weightKg && formData.truckType ? estimatePrice() : null;

  return (
    <AppLayout role="customer">
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[hsl(var(--foreground))]">Post New Load</h1>
        <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1">
          Fill in the details below to post your consignment for drivers to accept.
        </p>
      </div>

      <div className="max-w-2xl">
        <form onSubmit={handleSubmit} noValidate>
          {/* Route Details Section */}
          <div className="bg-white rounded-2xl border border-[hsl(var(--border))] shadow-sm p-6 mb-5">
            <div className="flex items-center gap-2 mb-5">
              <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center">
                <MapPin size={16} className="text-[#0f4c81]" />
              </div>
              <h2 className="text-base font-semibold text-[hsl(var(--foreground))]">Route Details</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Pickup Location */}
              <div>
                <label className="block text-sm font-medium text-[hsl(var(--foreground))] mb-1.5">
                  Pickup Location <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    list="pickup-cities"
                    value={formData.pickupLocation}
                    onChange={(e) => handleChange('pickupLocation', e.target.value)}
                    placeholder="e.g. Hyderabad"
                    className={`w-full px-3 py-2.5 rounded-lg border text-sm bg-white transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#0f4c81]/30 ${
                      errors.pickupLocation
                        ? 'border-red-400 focus:border-red-400' :'border-[hsl(var(--border))] focus:border-[#0f4c81]'
                    }`}
                  />
                  <datalist id="pickup-cities">
                    {INDIAN_CITIES.map((city) => (
                      <option key={`pickup-${city}`} value={city} />
                    ))}
                  </datalist>
                </div>
                {errors.pickupLocation && (
                  <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                    <AlertCircle size={11} /> {errors.pickupLocation}
                  </p>
                )}
              </div>

              {/* Drop Location */}
              <div>
                <label className="block text-sm font-medium text-[hsl(var(--foreground))] mb-1.5">
                  Drop Location <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    list="drop-cities"
                    value={formData.dropLocation}
                    onChange={(e) => handleChange('dropLocation', e.target.value)}
                    placeholder="e.g. Bangalore"
                    className={`w-full px-3 py-2.5 rounded-lg border text-sm bg-white transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#0f4c81]/30 ${
                      errors.dropLocation
                        ? 'border-red-400 focus:border-red-400' :'border-[hsl(var(--border))] focus:border-[#0f4c81]'
                    }`}
                  />
                  <datalist id="drop-cities">
                    {INDIAN_CITIES.map((city) => (
                      <option key={`drop-${city}`} value={city} />
                    ))}
                  </datalist>
                </div>
                {errors.dropLocation && (
                  <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                    <AlertCircle size={11} /> {errors.dropLocation}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Cargo Details Section */}
          <div className="bg-white rounded-2xl border border-[hsl(var(--border))] shadow-sm p-6 mb-5">
            <div className="flex items-center gap-2 mb-5">
              <div className="w-8 h-8 rounded-lg bg-orange-50 flex items-center justify-center">
                <Package size={16} className="text-[#f97316]" />
              </div>
              <h2 className="text-base font-semibold text-[hsl(var(--foreground))]">Cargo Details</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Cargo Type */}
              <div>
                <label className="block text-sm font-medium text-[hsl(var(--foreground))] mb-1.5">
                  Cargo Type <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <select
                    value={formData.cargoType}
                    onChange={(e) => handleChange('cargoType', e.target.value)}
                    className={`w-full px-3 py-2.5 rounded-lg border text-sm bg-white appearance-none transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#0f4c81]/30 ${
                      errors.cargoType
                        ? 'border-red-400 focus:border-red-400' :'border-[hsl(var(--border))] focus:border-[#0f4c81]'
                    } ${!formData.cargoType ? 'text-gray-400' : 'text-[hsl(var(--foreground))]'}`}
                  >
                    <option value="" disabled>Select cargo type</option>
                    {CARGO_TYPES.map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                  <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                </div>
                {errors.cargoType && (
                  <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                    <AlertCircle size={11} /> {errors.cargoType}
                  </p>
                )}
              </div>

              {/* Truck Type */}
              <div>
                <label className="block text-sm font-medium text-[hsl(var(--foreground))] mb-1.5">
                  Truck Type <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <select
                    value={formData.truckType}
                    onChange={(e) => handleChange('truckType', e.target.value)}
                    className={`w-full px-3 py-2.5 rounded-lg border text-sm bg-white appearance-none transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#0f4c81]/30 ${
                      errors.truckType
                        ? 'border-red-400 focus:border-red-400' :'border-[hsl(var(--border))] focus:border-[#0f4c81]'
                    } ${!formData.truckType ? 'text-gray-400' : 'text-[hsl(var(--foreground))]'}`}
                  >
                    <option value="" disabled>Select truck type</option>
                    {TRUCK_TYPES.map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                  <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                </div>
                {errors.truckType && (
                  <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                    <AlertCircle size={11} /> {errors.truckType}
                  </p>
                )}
              </div>

              {/* Weight */}
              <div>
                <label className="block text-sm font-medium text-[hsl(var(--foreground))] mb-1.5">
                  Weight (kg) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                    <Weight size={14} className="text-gray-400" />
                  </div>
                  <input
                    type="number"
                    min="1"
                    value={formData.weightKg}
                    onChange={(e) => handleChange('weightKg', e.target.value)}
                    placeholder="e.g. 5000"
                    className={`w-full pl-8 pr-3 py-2.5 rounded-lg border text-sm bg-white transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#0f4c81]/30 ${
                      errors.weightKg
                        ? 'border-red-400 focus:border-red-400' :'border-[hsl(var(--border))] focus:border-[#0f4c81]'
                    }`}
                  />
                </div>
                {errors.weightKg && (
                  <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                    <AlertCircle size={11} /> {errors.weightKg}
                  </p>
                )}
              </div>

              {/* Estimated Value */}
              <div>
                <label className="block text-sm font-medium text-[hsl(var(--foreground))] mb-1.5">
                  Estimated Value (₹) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                    <IndianRupee size={14} className="text-gray-400" />
                  </div>
                  <input
                    type="number"
                    min="1"
                    value={formData.estimatedValueINR}
                    onChange={(e) => handleChange('estimatedValueINR', e.target.value)}
                    placeholder="e.g. 500000"
                    className={`w-full pl-8 pr-3 py-2.5 rounded-lg border text-sm bg-white transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#0f4c81]/30 ${
                      errors.estimatedValueINR
                        ? 'border-red-400 focus:border-red-400' :'border-[hsl(var(--border))] focus:border-[#0f4c81]'
                    }`}
                  />
                </div>
                {errors.estimatedValueINR && (
                  <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                    <AlertCircle size={11} /> {errors.estimatedValueINR}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Price Estimate Banner */}
          {priceEstimate !== null && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl px-5 py-4 mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Truck size={16} className="text-[#0f4c81]" />
                <span className="text-sm text-[#0f4c81] font-medium">Estimated Freight Charge</span>
              </div>
              <span className="text-lg font-bold text-[#0f4c81]">
                ₹{priceEstimate.toLocaleString('en-IN')}
              </span>
            </div>
          )}

          {/* Submit */}
          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-2 px-6 py-2.5 bg-[#0f4c81] hover:bg-[#1a6ab5] disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-lg transition-all duration-150 active:scale-95"
            >
              {submitting ? (
                <>
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                  </svg>
                  Posting...
                </>
              ) : (
                'Post Load'
              )}
            </button>
            <button
              type="button"
              onClick={() => router.push('/customer-dashboard')}
              className="px-5 py-2.5 border border-[hsl(var(--border))] text-sm font-medium rounded-lg hover:bg-[hsl(var(--muted))] transition-colors duration-150"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
