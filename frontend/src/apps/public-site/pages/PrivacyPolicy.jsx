import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  ShieldCheck,
  Lock,
  Mail,
  MapPin,
  ArrowLeft,
  AlertCircle
} from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { usePublicLang } from "../hooks/usePublicLang";

const LAST_UPDATED = "December 17, 2026";

const PrivacyPolicy = () => {
  const [lang, setLang] = usePublicLang();

  return (
    <div className="min-h-screen bg-[var(--pub-bg)] text-[var(--pub-ink)] flex flex-col overflow-x-hidden transition-colors duration-300">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,500;0,6..72,600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');
        .privacy-page {
          font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
        }
        .privacy-page .font-display,
        .privacy-page .font-serif {
          font-family: 'Newsreader', Georgia, serif;
        }
      `}</style>

      <Navbar lang={lang} setLang={setLang} />

      <main className="privacy-page flex-1 w-full">
        {/* Masthead */}
        <section className="border-b border-[var(--pub-border)]">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-8 lg:px-12 py-6 sm:py-12 lg:py-14">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--pub-ink-muted)] hover:text-[var(--pub-accent-text)] transition-colors mb-3.5 sm:mb-5"
            >
              <ArrowLeft size={14} />
              <span>Back to Home</span>
            </Link>

            <p className="text-xs font-medium text-[var(--pub-accent-text)] mb-2.5 sm:mb-3">
              DPDP Act 2023 • Privacy Notice
            </p>

            <h1 className="font-display text-[2rem] sm:text-5xl text-[var(--pub-ink)] leading-tight">
              Privacy Policy &amp; Data Protection
            </h1>

            <p className="mt-4 text-sm sm:text-base text-[var(--pub-ink-muted)] leading-relaxed max-w-2xl">
              How <strong>Dalal Investments</strong> (Proprietor: Uday Ashokbhai
              Dalal, AMFI-Registered Mutual Fund Distributor • ARN-6217)
              collects, uses, protects, and respects your personal information
              when you visit this website.
            </p>

            <p className="mt-3 text-xs font-medium text-[var(--pub-ink-muted)]">
              Last updated: {LAST_UPDATED}
            </p>
          </div>
        </section>

        {/* Policy Body */}
        <section className="max-w-[1320px] mx-auto px-4 sm:px-8 lg:px-12 py-6 sm:py-12 lg:py-14 space-y-6 sm:space-y-10">
          {/* Important Safety Callout */}
          <div className="p-4 sm:p-5 rounded-xl bg-[var(--pub-surface)] border border-[var(--pub-border)] border-l-4 border-l-[var(--pub-accent-text)] flex items-start gap-3">
            <AlertCircle
              size={18}
              className="text-[var(--pub-accent-text)] shrink-0 mt-0.5"
            />
            <div className="text-xs sm:text-sm text-[var(--pub-ink)] leading-relaxed">
              <p className="font-semibold mb-1">
                Do not submit sensitive KYC credentials on website forms
              </p>
              <p className="text-[var(--pub-ink-muted)]">
                Dalal Investments never asks for your PAN, Aadhaar number, bank
                account details, passwords, or OTPs through any public website
                form, calculator, or risk profiler. Official KYC and mutual fund
                transactions are completed strictly through SEBI/AMFI-compliant
                RTA and AMC channels (such as CAMS, KFintech, or official AMC
                portals).
              </p>
            </div>
          </div>

          <div className="space-y-6 sm:space-y-8 text-[13px] sm:text-[15px] text-[var(--pub-ink)] leading-relaxed">
            <article className="space-y-2.5">
              <h2 className="font-display text-xl sm:text-2xl text-[var(--pub-ink)]">
                1. Information We Collect
              </h2>
              <p>
                When you voluntarily interact with our public website, we may
                collect only the information necessary for the feature you use:
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-[var(--pub-ink-muted)]">
                <li>
                  <strong>Contact &amp; Enquiry Details:</strong> Name, phone or
                  WhatsApp number, email address, city, and message submitted via
                  the <em>Contact Us</em> page.
                </li>
                <li>
                  <strong>Investor Tools &amp; Risk Profiler:</strong> Quiz
                  selections and calculator inputs used solely to generate an
                  educational illustration for you. Certain preferences (such as
                  theme, language, or in-progress quiz state) may be stored
                  locally in your browser&apos;s <code>localStorage</code> on
                  your own device.
                </li>
                <li>
                  <strong>Basic Technical Data:</strong> Standard browser and
                  server logs (such as IP address, device type, and page URL)
                  processed automatically by our hosting provider for security
                  and reliability.
                </li>
              </ul>
            </article>

            <article className="space-y-2.5">
              <h2 className="font-display text-xl sm:text-2xl text-[var(--pub-ink)]">
                2. How We Use Your Information
              </h2>
              <ul className="list-disc pl-5 space-y-1.5 text-[var(--pub-ink-muted)]">
                <li>
                  To respond to your enquiry, schedule a portfolio review call,
                  or communicate with you via phone, email, or WhatsApp at your
                  request.
                </li>
                <li>
                  To maintain internal service records and suitability notes
                  consistent with applicable AMFI/SEBI mutual fund distribution
                  obligations.
                </li>
                <li>
                  To improve website usability, multilingual content (English,
                  Hindi, and Gujarati), and investor education tools.
                </li>
              </ul>
              <p className="pt-1 font-medium text-[var(--pub-ink)]">
                We do not sell, rent, lease, or trade your personal information
                to third-party marketers or advertisers.
              </p>
            </article>

            <article className="space-y-2.5">
              <h2 className="font-display text-xl sm:text-2xl text-[var(--pub-ink)]">
                3. Sharing &amp; Third-Party Links
              </h2>
              <p className="text-[var(--pub-ink-muted)]">
                Your information may be processed only by trusted infrastructure
                providers (such as website hosting and email delivery services)
                acting on our behalf, shared with AMCs/RTAs (CAMS, KFintech) when
                required to fulfil a transaction you initiate, or disclosed to
                regulatory, judicial, or government authorities where required by
                law.
              </p>
              <p className="text-[var(--pub-ink-muted)]">
                Our website contains external links to official regulatory and
                industry resources (such as AMFI, SEBI SCORES, and SMART ODR).
                Once you leave our site, we do not control and are not
                responsible for the privacy practices of those third-party
                websites.
              </p>
            </article>

            <article className="space-y-2.5">
              <h2 className="font-display text-xl sm:text-2xl text-[var(--pub-ink)]">
                4. Data Security &amp; Retention
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div className="p-4 rounded-xl bg-[var(--pub-surface)] border border-[var(--pub-border)]">
                  <div className="flex items-center gap-2 text-[var(--pub-accent-text)] font-semibold text-xs uppercase tracking-wider mb-1.5">
                    <Lock size={14} />
                    <span>Safeguards</span>
                  </div>
                  <p className="text-xs sm:text-sm text-[var(--pub-ink-muted)]">
                    All traffic on this website is transmitted over encrypted
                    HTTPS connections. Internal client systems are protected by
                    role-based access controls and authentication.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[var(--pub-surface)] border border-[var(--pub-border)]">
                  <div className="flex items-center gap-2 text-[var(--pub-accent-text)] font-semibold text-xs uppercase tracking-wider mb-1.5">
                    <ShieldCheck size={14} />
                    <span>Retention</span>
                  </div>
                  <p className="text-xs sm:text-sm text-[var(--pub-ink-muted)]">
                    We retain enquiry data only for as long as needed to respond
                    to you, or as required by applicable SEBI, AMFI, or PMLA
                    record-keeping rules for active clients.
                  </p>
                </div>
              </div>
            </article>

            <article className="space-y-2.5">
              <h2 className="font-display text-xl sm:text-2xl text-[var(--pub-ink)]">
                5. Your Rights Under the DPDP Act, 2023
              </h2>
              <p className="text-[var(--pub-ink-muted)]">
                You have the right to request access to the personal data you
                have shared with us, ask for corrections to inaccurate details,
                request deletion (subject to legal and regulatory retention
                obligations), or withdraw your consent for future
                communications at any time.
              </p>
            </article>

            <article className="p-4 sm:p-6 rounded-xl bg-[var(--pub-surface)] border border-[var(--pub-border)] space-y-2.5 sm:space-y-3">
              <h2 className="font-display text-xl text-[var(--pub-ink)]">
                6. Contact &amp; Grievance Officer
              </h2>
              <p className="text-xs sm:text-sm text-[var(--pub-ink-muted)]">
                For any privacy questions, data correction/deletion requests, or
                complaints, please reach out directly:
              </p>
              <div className="space-y-1.5 text-xs sm:text-sm text-[var(--pub-ink)] pt-1">
                <p className="font-semibold">
                  Dalal Investments — Uday Ashokbhai Dalal (ARN-6217)
                </p>
                <p className="flex items-center gap-2 text-[var(--pub-ink-muted)]">
                  <Mail size={14} className="text-[var(--pub-accent-text)] shrink-0" />
                  <a
                    href="mailto:udaydalal24@gmail.com"
                    className="hover:underline"
                  >
                    udaydalal24@gmail.com
                  </a>
                </p>
                <p className="flex items-center gap-2 text-[var(--pub-ink-muted)]">
                  <MapPin size={14} className="text-[var(--pub-accent-text)] shrink-0" />
                  <span>Surat, Gujarat, India</span>
                </p>
              </div>
            </article>
          </div>
        </section>
      </main>

      <Footer maxWidthClass="w-full" />
    </div>
  );
};

export default PrivacyPolicy;