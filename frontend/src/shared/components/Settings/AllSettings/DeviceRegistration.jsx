import React, { useState } from 'react';
import { 
  Fingerprint, 
  Loader2, 
  Smartphone, 
  ShieldCheck, 
  CheckCircle2, 
  AlertCircle,
  Laptop
} from 'lucide-react';
import { startRegistration } from '@simplewebauthn/browser';
import { useApi } from '../../../hooks/useApi';
import { useAuth } from '../../../hooks/useAuth';
import PageHeader from '../../../components/Auth/PageHeader';

const WEBAUTHN_BASES = {
  bookmarkd: '/books/auth/webauthn',
  plottwist: '/shows/auth/webauthn',
  'sous-chef': '/recipes/auth/webauthn',
  kharcha: '/spending/auth/webauthn',
};

const DeviceRegistration = () => {
  const { request } = useApi();
  const { user } = useAuth();
  const webauthnBase = WEBAUTHN_BASES[user?.scope] || '/auth/webauthn';
  const [isRegistering, setIsRegistering] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  const handleRegisterDevice = async () => {
    setIsRegistering(true);
    setSuccess(false);
    setErrorMessage(null);

    try {
      // 1. Get setup options from backend
      const options = await request(`${webauthnBase}/register-options`, 'POST');

      // 2. Open fingerprint / Face ID prompt on this phone or laptop
      const attestationResp = await startRegistration(options);

      // 3. Save device verification key to database
      const verification = await request(`${webauthnBase}/register-verify`, 'POST', attestationResp);

      if (verification && verification.verified) {
        setSuccess(true);
      } else {
        setErrorMessage(verification?.message || "Could not verify your device. Please try again.");
      }
    } catch (err) {
      console.error("Device pairing error:", err);
      if (err.name === 'NotAllowedError') {
        setErrorMessage("Setup was cancelled or timed out. Please try again.");
      } else {
        setErrorMessage(err.message || "Failed to pair this device.");
      }
    } finally {
      setIsRegistering(false);
    }
  };

  return (
    <div className="w-full max-w-[100rem] mx-auto space-y-6 animate-in fade-in duration-300 min-w-0 pb-16">
      
      {/* Standard Header */}
      <PageHeader 
        title="Biometric"
        accent="Login"
        description="Connect your phone or computer to sign in faster with Face ID, fingerprint, or screen lock."
      />

      {/* Main Card */}
      <div className="bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] border border-slate-200 dark:border-white/[0.11] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] rounded-lg shadow-xs overflow-hidden flex flex-col md:flex-row min-w-0">
        
        {/* Left Side: Visual Overview */}
        <div className="md:w-5/12 bg-slate-50 dark:bg-white/[0.025] p-6 sm:p-8 border-b md:border-b-0 md:border-r border-slate-200 dark:border-white/[0.08] flex flex-col justify-center items-center text-center">
          <div className="relative mb-5">
            <div className="w-20 h-20 bg-sky-50 dark:bg-sky-400/[0.08] border border-sky-200 dark:border-sky-400/35 rounded-md flex items-center justify-center text-sky-600 dark:text-sky-400">
              <Laptop size={34} />
            </div>
            <div className="absolute -bottom-2 -right-2 w-9 h-9 bg-sky-600 text-white rounded-md flex items-center justify-center shadow-md">
              <Fingerprint size={18} />
            </div>
          </div>

          <h3 className="text-sm font-bold sora-font text-slate-900 dark:text-zinc-100 tracking-wide mb-2">
            One-Tap Sign In
          </h3>
          <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed max-w-xs">
            Skip typing your password every time. Use your device's built-in fingerprint reader or face scanner instead.
          </p>
        </div>

        {/* Right Side: Information & Action */}
        <div className="md:w-7/12 p-6 sm:p-8 flex flex-col justify-between min-w-0">
          <div className="space-y-4">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                Current Device Setup
              </span>
              <h4 className="text-base font-bold sora-font text-slate-900 dark:text-zinc-100 mt-0.5">
                Link This Phone or PC
              </h4>
            </div>

            {/* Explanation Points */}
            <div className="space-y-3">
              <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-[#111114] border border-slate-200 dark:border-white/[0.08] flex items-start gap-3">
                <ShieldCheck size={18} className="text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 dark:text-zinc-100">
                    Safe & Private
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5 leading-normal">
                    Your fingerprint or face scan stays strictly on your device and is never shared or stored on the server.
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-[#111114] border border-slate-200 dark:border-white/[0.08] flex items-start gap-3">
                <Smartphone size={18} className="text-slate-700 dark:text-zinc-300 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 dark:text-zinc-100">
                    Works on Multiple Devices
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5 leading-normal">
                    You can set up your phone, laptop, and work computer separately for effortless access everywhere.
                  </p>
                </div>
              </div>
            </div>

            {/* Error Message */}
            {errorMessage && (
              <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 flex items-start gap-2.5 text-rose-700 dark:text-rose-400 text-xs">
                <AlertCircle size={16} className="shrink-0 mt-0.5" />
                <span className="font-medium leading-relaxed">{errorMessage}</span>
              </div>
            )}
          </div>

          {/* Action Button */}
          <div className="pt-6 mt-6 border-t border-slate-100 dark:border-white/[0.08]">
            <button
              type="button"
              onClick={handleRegisterDevice}
              disabled={isRegistering || success}
              className={`w-full py-3.5 px-4 rounded-lg font-semibold text-xs tracking-wide transition-all flex items-center justify-center gap-2.5 shadow-xs cursor-pointer active:scale-[0.99]
                ${success 
                  ? 'bg-sky-50 dark:bg-sky-400/[0.08] text-sky-700 dark:text-sky-300 border border-sky-300 dark:border-sky-400/35 cursor-default' 
                  : 'bg-sky-600 hover:bg-sky-500 text-white disabled:opacity-50 disabled:cursor-not-allowed shadow-sm'
                }`}
            >
              {isRegistering ? (
                <>
                  <Loader2 size={16} className="animate-spin text-current" />
                  <span>Follow Device Prompts...</span>
                </>
              ) : success ? (
                <>
                  <CheckCircle2 size={17} className="text-sky-600 dark:text-sky-400" />
                  <span>Device Connected Successfully</span>
                </>
              ) : (
                <>
                  <Fingerprint size={17} className="text-current" />
                  <span>Connect This Device</span>
                </>
              )}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};

export default DeviceRegistration;