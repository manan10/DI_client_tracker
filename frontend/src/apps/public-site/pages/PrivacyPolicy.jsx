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
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#09090B] text-slate-900 dark:text-zinc-100 flex flex-col overflow-x-hidden transition-colors duration-300">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Lora:ital,wght@0,500;0,600;0,700;1,400;1,500&display=swap');
        .privacy-page {
          font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif;
        }
        .privacy-page .font-serif {
          font-family: 'Lora', Georgia, serif;
        }
      `}</style>

      <Navbar lang={lang} setLang={setLang} />

      <main className="privacy-page flex-1 w-full">
        {/* Masthead */}
        <section className="border-b border-slate-200 dark:border-white/10 bg-gradient-to-b from-white via-[#FAF9F6] to-[#FAF9F6] dark:from-[#0D0F14] dark:via-[#09090B] dark:to-[#09090B]">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-6 sm:py-12 lg:py-14">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-zinc-400 hover:text-slate-950 dark:hover:text-white transition-colors mb-3.5 sm:mb-5"
            >
              <ArrowLeft size={14} />
              <span>Back to Home</span>
            </Link>

            <div className="flex items-center gap-2 sm:gap-2.5 mb-2.5 sm:mb-3">
              <span className="h-[1.5px] w-5 sm:w-6 bg-amber-600 dark:bg-amber-400 shrink-0" />
              <span className="text-[10.5px] sm:text-[11px] font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                DPDP Act 2023 • Privacy Notice
              </span>
            </div>

            <h1 className="font-serif text-[1.9rem] sm:text-5xl text-slate-950 dark:text-white leading-tight">
              Privacy Policy &amp;{" "}
              <span>Data Protection</span>
            </h1>

            <p className="mt-4 text-sm sm:text-base text-slate-600 dark:text-zinc-300 leading-relaxed max-w-2xl">
              How <strong>Dalal Investments</strong> (Proprietor: Uday Ashokbhai
              Dalal, AMFI-Registered Mutual Fund Distributor • ARN-6217)
              collects, uses, protects, and respects your personal information
              when you visit this website.
            </p>

            <p className="mt-3 text-xs font-medium text-slate-400 dark:text-zinc-500">
              Last updated: {LAST_UPDATED}
            </p>
          </div>
        </section>

        {/* Policy Body */}
        <section className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-6 sm:py-12 lg:py-14 space-y-6 sm:space-y-10">
          {/* Important Safety Callout */}
          <div className="p-4 sm:p-5 rounded-xl bg-amber-50/80 dark:bg-amber-500/10 border border-amber-200/80 dark:border-amber-500/20 flex items-start gap-3">
            <AlertCircle
              size={18}
              className="text-amber-700 dark:text-amber-400 shrink-0 mt-0.5"
            />
            <div className="text-xs sm:text-sm text-amber-950 dark:text-amber-100 leading-relaxed">
              <p className="font-semibold mb-1">
                Do not submit sensitive KYC credentials on website forms
              </p>
              <p className="text-amber-900/90 dark:text-amber-200/90">
                Dalal Investments never asks for your PAN, Aadhaar number, bank
                account details, passwords, or OTPs through any public website
                form, calculator, or risk profiler. Official KYC and mutual fund
                transactions are completed strictly through SEBI/AMFI-compliant
                RTA and AMC channels (such as CAMS, KFintech, or official AMC
                portals).
              </p>
            </div>
          </div>

          <div className="space-y-6 sm:space-y-8 text-[13px] sm:text-[15px] text-slate-700 dark:text-zinc-300 leading-relaxed">
            <article className="space-y-2.5">
              <h2 className="font-serif text-xl sm:text-2xl text-slate-950 dark:text-white">
                1. Information We Collect
              </h2>
              <p>
                When you voluntarily interact with our public website, we may
                collect only the information necessary for the feature you use:
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-slate-600 dark:text-zinc-400">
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
              <h2 className="font-serif text-xl sm:text-2xl text-slate-950 dark:text-white">
                2. How We Use Your Information
              </h2>
              <ul className="list-disc pl-5 space-y-1.5 text-slate-600 dark:text-zinc-400">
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
              <p className="pt-1 font-medium text-slate-900 dark:text-zinc-100">
                We do not sell, rent, lease, or trade your personal information
                to third-party marketers or advertisers.
              </p>
            </article>

            <article className="space-y-2.5">
              <h2 className="font-serif text-xl sm:text-2xl text-slate-950 dark:text-white">
                3. Sharing &amp; Third-Party Links
              </h2>
              <p>
                Your information may be processed only by trusted infrastructure
                providers (such as website hosting and email delivery services)
                acting on our behalf, shared with AMCs/RTAs (CAMS, KFintech) when
                required to fulfil a transaction you initiate, or disclosed to
                regulatory, judicial, or government authorities where required by
                law.
              </p>
              <p>
                Our website contains external links to official regulatory and
                industry resources (such as AMFI, SEBI SCORES, and SMART ODR).
                Once you leave our site, we do not control and are not
                responsible for the privacy practices of those third-party
                websites.
              </p>
            </article>

            <article className="space-y-2.5">
              <h2 className="font-serif text-xl sm:text-2xl text-slate-950 dark:text-white">
                4. Data Security &amp; Retention
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div className="p-4 rounded-xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10">
                  <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-400 font-semibold text-xs uppercase tracking-wider mb-1.5">
                    <Lock size={14} />
                    <span>Safeguards</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400">
                    All traffic on this website is transmitted over encrypted
                    HTTPS connections. Internal client systems are protected by
                    role-based access controls and authentication.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10">
                  <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-400 font-semibold text-xs uppercase tracking-wider mb-1.5">
                    <ShieldCheck size={14} />
                    <span>Retention</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400">
                    We retain enquiry data only for as long as needed to respond
                    to you, or as required by applicable SEBI, AMFI, or PMLA
                    record-keeping rules for active clients.
                  </p>
                </div>
              </div>
            </article>

            <article className="space-y-2.5">
              <h2 className="font-serif text-xl sm:text-2xl text-slate-950 dark:text-white">
                5. Your Rights Under the DPDP Act, 2023
              </h2>
              <p>
                You have the right to request access to the personal data you
                have shared with us, ask for corrections to inaccurate details,
                request deletion (subject to legal and regulatory retention
                obligations), or withdraw your consent for future
                communications at any time.
              </p>
            </article>

            <article className="p-4 sm:p-6 rounded-xl bg-white dark:bg-[#111318] border border-slate-200 dark:border-white/10 space-y-2.5 sm:space-y-3">
              <h2 className="font-serif text-xl text-slate-950 dark:text-white">
                6. Contact &amp; Grievance Officer
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400">
                For any privacy questions, data correction/deletion requests, or
                complaints, please reach out directly:
              </p>
              <div className="space-y-1.5 text-xs sm:text-sm text-slate-800 dark:text-zinc-200 pt-1">
                <p className="font-semibold">
                  Dalal Investments — Uday Ashokbhai Dalal (ARN-6217)
                </p>
                <p className="flex items-center gap-2 text-slate-600 dark:text-zinc-400">
                  <Mail size={14} className="text-emerald-700 dark:text-emerald-400 shrink-0" />
                  <a
                    href="mailto:udaydalal24@gmail.com"
                    className="hover:underline"
                  >
                    udaydalal24@gmail.com
                  </a>
                </p>
                <p className="flex items-center gap-2 text-slate-600 dark:text-zinc-400">
                  <MapPin size={14} className="text-amber-700 dark:text-amber-400 shrink-0" />
                  <span>Surat, Gujarat, India</span>
                </p>
              </div>
            </article>
          </div>
        </section>
      </main>

      <Footer maxWidthClass="max-w-[1440px]" />
    </div>
  );
};

export default PrivacyPolicy;