import React, { useState } from "react";
import {
  Fingerprint,
  Loader2,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { startRegistration } from "@simplewebauthn/browser";
import { useApi } from "../../../../shared/hooks/useApi";
import { useAuth } from "../../../../shared/hooks/useAuth";

const WEBAUTHN_BASES = {
  bookmarkd: "/books/auth/webauthn",
  plottwist: "/shows/auth/webauthn",
  "sous-chef": "/recipes/auth/webauthn",
  kharcha: "/spending/auth/webauthn",
};

const ExpenseBiometrics = () => {
  const { request } = useApi();
  const { user } = useAuth();
  const webauthnBase = WEBAUTHN_BASES[user?.scope] || "/auth/webauthn";
  const [isRegistering, setIsRegistering] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  const handleRegisterDevice = async () => {
    setIsRegistering(true);
    setSuccess(false);
    setErrorMessage(null);

    try {
      const options = await request(`${webauthnBase}/register-options`, "POST");
      const attestationResp = await startRegistration(options);
      const verification = await request(
        `${webauthnBase}/register-verify`,
        "POST",
        attestationResp
      );

      if (verification && verification.verified) {
        setSuccess(true);
      } else {
        setErrorMessage(
          verification?.message ||
            "Could not verify your device. Please try again."
        );
      }
    } catch (err) {
      console.error("Device pairing error:", err);
      if (err.name === "NotAllowedError") {
        setErrorMessage("Setup was cancelled or timed out. Please try again.");
      } else {
        setErrorMessage(err.message || "Failed to pair this device.");
      }
    } finally {
      setIsRegistering(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-[var(--exp-surface)] border border-[var(--exp-border)] p-5 space-y-5">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-[var(--exp-accent-glow)] border border-[var(--exp-accent)]/25 text-[var(--exp-accent-text)] flex items-center justify-center shrink-0">
            <Fingerprint size={22} />
          </div>
          <div className="min-w-0">
            <h2 className="text-[15px] font-bold text-[var(--exp-ink)]">
              Passkey &amp; Biometric Sign-In
            </h2>
            <p className="text-xs text-[var(--exp-ink-muted)] mt-1 leading-relaxed">
              Connect this phone or computer to sign in with Face ID,
              fingerprint, or device screen lock instead of typing your password.
            </p>
          </div>
        </div>

        <div className="p-3.5 rounded-lg bg-[var(--exp-bg)] border border-[var(--exp-border)] flex items-start gap-3">
          <ShieldCheck
            size={17}
            className="text-[var(--exp-accent-text)] shrink-0 mt-0.5"
          />
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[var(--exp-ink)]">
              Private to your device
            </p>
            <p className="text-[11px] text-[var(--exp-ink-muted)] mt-0.5 leading-normal">
              Your biometric data stays strictly on your device and is never
              shared with or stored on the server.
            </p>
          </div>
        </div>

        {success && (
          <div className="p-3 rounded-lg bg-[var(--exp-accent-glow)] border border-[var(--exp-accent)]/25 flex items-center gap-2.5 text-xs font-semibold text-[var(--exp-accent-text)]">
            <CheckCircle2 size={16} className="shrink-0" />
            <span>This device is now paired for biometric sign-in.</span>
          </div>
        )}

        {errorMessage && (
          <div className="p-3 rounded-lg bg-rose-700/10 border border-rose-700/20 flex items-center gap-2.5 text-xs font-medium text-rose-700">
            <AlertCircle size={16} className="shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <button
          type="button"
          onClick={handleRegisterDevice}
          disabled={isRegistering}
          className="w-full sm:w-auto h-10 px-5 rounded-lg bg-[var(--exp-ink)] text-[var(--exp-ink-inverse)] text-xs font-semibold inline-flex items-center justify-center gap-2 active:scale-[0.98] transition-transform disabled:opacity-50 cursor-pointer touch-manipulation"
        >
          {isRegistering ? (
            <>
              <Loader2 size={14} className="animate-spin" />
              <span>Waiting for device...</span>
            </>
          ) : (
            <>
              <Fingerprint size={15} />
              <span>Pair This Device</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default ExpenseBiometrics;
