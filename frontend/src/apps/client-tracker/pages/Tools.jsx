import React, { useState } from "react";
import {
  Calculator,
  Megaphone,
  ShieldCheck,
  FileCheck2,
  Compass,
} from "lucide-react";

import Navbar from "../components/Shared/Navbar";
import WorkspaceShell from "../../../shared/components/WorkspaceShell";
import Calculators from "../components/Tools/Calculators";
import MarketingHub from "../components/Tools/MarketingHub";
import RiskProfiler from "../components/Tools/RiskProfiler";
import KycChecklists from "../components/Tools/KycChecklists";

const Tools = () => {
  const [activeTab, setActiveTab] = useState("calculators");

  const tabs = [
    {
      id: "calculators",
      name: "Calculators",
      mobileName: "Calculators",
      subtitle: "SIP, SWP, Lumpsum & Tax",
      icon: Calculator,
    },
    {
      id: "risk-profiler",
      name: "Risk Profiler",
      mobileName: "Risk Profile",
      subtitle: "SEBI Suitability & Audit",
      icon: ShieldCheck,
    },
    {
      id: "marketing",
      name: "Marketing & Pitch",
      mobileName: "Marketing",
      subtitle: "WhatsApp Pitches & Playbook",
      icon: Megaphone,
    },
    {
      id: "kyc-checklists",
      name: "KYC & Checklists",
      mobileName: "KYC Docs",
      subtitle: "EN/HI/GU Onboarding Lists",
      icon: FileCheck2,
    },
  ];

  return (
    <WorkspaceShell
      navbar={<Navbar />}
      badge="Advisory Workspace"
      badgeIcon={Compass}
      title="Advisory"
      accent="Tools"
      description="Run client wealth calculators, assess investor risk profiles, build pitches, and share multilingual KYC document checklists."
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {activeTab === "calculators" && <Calculators />}
      {activeTab === "risk-profiler" && <RiskProfiler />}
      {activeTab === "marketing" && <MarketingHub />}
      {activeTab === "kyc-checklists" && <KycChecklists />}
    </WorkspaceShell>
  );
};

export default Tools;