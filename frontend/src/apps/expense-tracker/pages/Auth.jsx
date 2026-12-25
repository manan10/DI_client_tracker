import React from "react";
import { ReceiptIndianRupee, Wallet, PieChart, History, ShieldCheck } from "lucide-react";
import StandaloneAppAuth from "../../../shared/components/Auth/StandaloneAppAuth";

const KharchaAuth = () => {
  return (
    <StandaloneAppAuth
      authBasePath="/spending/auth"
      homePath="/expenses"
      brandTitle="Kharcha Paani"
      brandBadge="Family Ledger"
      tagline="Household & Daily Accounts"
      description="Track household wallets, daily spending, and monthly budgets."
      icon={ReceiptIndianRupee}
      inviteOnly={true}
      usernameDropdownEndpoint="/spending/auth/users"
      features={[
        {
          icon: Wallet,
          label: "Shared Wallets",
          sub: "Master pool and member cash reserves in sync.",
        },
        {
          icon: History,
          label: "Editorial Ledger",
          sub: "Full timeline of debits, top-ups, and transfers.",
        },
        {
          icon: PieChart,
          label: "Spending Analytics",
          sub: "Category breakdowns and monthly trend lines.",
        },
        {
          icon: ShieldCheck,
          label: "Invite-Only Access",
          sub: "Private family ledger with passkey sign-in.",
        },
      ]}
      theme={{
        pageBg: "bg-[#F5F4F0] text-[#1C1917]",
        heroPanel: "bg-[#143326] text-[#FAF9F6]",
        iconTile: "bg-emerald-600 text-white",
        heroTitle: "text-[#FAF9F6]",
        heroSub: "text-emerald-200/75",
        heroHeading: "text-[#FAF9F6]",
        badge: "bg-emerald-500/15 text-emerald-800 border border-emerald-700/20",
        featureCard: "bg-white/5 border-white/10",
        featureIcon: "text-emerald-300",
        card: "bg-[#FAF9F6] border-[#E2E0D8]",
        tabRail: "bg-stone-200/70",
        tabActive: "bg-white text-emerald-800 shadow-2xs",
        tabInactive: "text-stone-600 hover:text-stone-900",
        input: "bg-white border-[#D6D3C9] text-stone-900 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15",
        primaryBtn: "bg-emerald-700 hover:bg-emerald-800 text-white shadow-xs",
        link: "text-emerald-700",
      }}
    />
  );
};

export default KharchaAuth;
