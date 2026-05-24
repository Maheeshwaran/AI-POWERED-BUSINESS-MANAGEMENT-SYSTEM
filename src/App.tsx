import React, { useState } from "react";
import AIAscentChat from "./components/AIAscentChat";
import AIDocBuilder from "./components/AIDocBuilder";
import FinancialProjections from "./components/FinancialProjections";
import CompetitorSWOT from "./components/CompetitorSWOT";
import { BusinessProfile } from "./types";
import { 
  Building2, 
  Bot, 
  SlidersHorizontal, 
  Compass, 
  Sparkles, 
  FileText, 
  CheckCircle2, 
  HelpCircle, 
  Settings, 
  ArrowRight, 
  Briefcase, 
  Activity, 
  Rocket 
} from "lucide-react";

export default function App() {
  // Global business profile state
  const [profile, setProfile] = useState<BusinessProfile>({
    companyName: "Acme Analytics",
    industry: "Enterprise Software",
    stage: "Early Seed",
    customContext: "We build privacy-first telemetry aggregation tools for high-security container clusters.",
  });

  // Setup edit state
  const [tempProfile, setTempProfile] = useState<BusinessProfile>({ ...profile });
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  // Active workspace tab
  const [activeTab, setActiveTab] = useState<"overview" | "chat" | "financials" | "swot" | "docs">("overview");

  const saveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setProfile({ ...tempProfile });
    setIsEditingProfile(false);
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col font-sans text-zinc-800 antialiased selection:bg-indigo-100 selection:text-indigo-900">
      
      {/* Premium Header Strip */}
      <header className="sticky top-0 z-40 bg-white border-b border-zinc-200/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          
          {/* Logo Brand Block */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-600/15 shrink-0">
              <Rocket className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display font-bold text-zinc-900 text-lg leading-tight tracking-tight flex items-center gap-1.5">
                Acumen AI
                <span className="text-[10px] font-mono tracking-wider uppercase bg-indigo-50 border border-indigo-100/60 text-indigo-700 px-1.5 py-0.5 rounded-full font-bold">
                  B-Suite v1.5
                </span>
              </h1>
              <p className="text-xs text-zinc-500 font-mono">Workspace Core Operational Status: Healthy</p>
            </div>
          </div>

          {/* Active Enterprise Badge indicator */}
          <div className="hidden sm:flex items-center gap-2 bg-zinc-100 px-3.5 py-1.5 rounded-full border border-zinc-200/50">
            <Building2 className="w-3.5 h-3.5 text-zinc-500" />
            <span className="text-xs font-semibold text-zinc-700 truncate max-w-[150px]">
              {profile.companyName}
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          </div>

        </div>
      </header>

      {/* Primary Tab Navigation Row */}
      <div className="bg-white border-b border-zinc-200 shrink-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-1 sm:space-x-4 py-3 overflow-x-auto scrollbar-none" aria-label="Tabs">
            
            <button
              id="tab-btn-overview"
              onClick={() => setActiveTab("overview")}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
                activeTab === "overview"
                  ? "bg-zinc-900 border-zinc-950 text-white shadow-xs"
                  : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100"
              }`}
            >
              <Briefcase className="w-4 h-4" />
              Executive Suite
            </button>

            <button
              id="tab-btn-chat"
              onClick={() => setActiveTab("chat")}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
                activeTab === "chat"
                  ? "bg-zinc-900 border-zinc-950 text-white shadow-xs"
                  : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100"
              }`}
            >
              <Bot className="w-4 h-4" />
              AI Strategic Consultant
            </button>

            <button
              id="tab-btn-financials"
              onClick={() => setActiveTab("financials")}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
                activeTab === "financials"
                  ? "bg-zinc-900 border-zinc-950 text-white shadow-xs"
                  : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100"
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              Interactive Forecasts
            </button>

            <button
              id="tab-btn-swot"
              onClick={() => setActiveTab("swot")}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
                activeTab === "swot"
                  ? "bg-zinc-900 border-zinc-950 text-white shadow-xs"
                  : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100"
              }`}
            >
              <Compass className="w-4 h-4" />
              SWOT Strategist
            </button>

            <button
              id="tab-btn-docs"
              onClick={() => setActiveTab("docs")}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
                activeTab === "docs"
                  ? "bg-zinc-900 border-zinc-950 text-white shadow-xs"
                  : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100"
              }`}
            >
              <FileText className="w-4 h-4" />
              Blueprint Compiler
            </button>
            
          </nav>
        </div>
      </div>

      {/* Main Content Workspace viewport */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        
        {/* VIEW 1: OVERVIEW Executive Hub CARD DECK */}
        {activeTab === "overview" && (
          <div className="space-y-8 animate-fadeIn">
            
            {/* Top Grid: Company profile display vs active settings form */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Profile Readout - Left */}
              <div className="lg:col-span-7 bg-white border border-zinc-200 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
                    <div className="flex items-center gap-2">
                      <Briefcase className="w-5 h-5 text-indigo-600" />
                      <h2 className="font-display font-bold text-zinc-900 text-lg">Active Enterprise Profile</h2>
                    </div>
                    <span className="text-xs bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full font-semibold border border-indigo-100/50">
                      {profile.stage} Stage
                    </span>
                  </div>

                  <div className="mt-5 space-y-4">
                    <div>
                      <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400">Company Name</span>
                      <p className="text-xl font-display font-bold text-zinc-900 mt-0.5">{profile.companyName}</p>
                    </div>

                    <div>
                      <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400">Industry / Markets Sector</span>
                      <p className="text-sm font-semibold text-zinc-700 mt-0.5">{profile.industry}</p>
                    </div>

                    <div>
                      <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400">Core Mission & Business Context</span>
                      <p className="text-sm text-zinc-600 leading-relaxed mt-1 bg-zinc-50 p-4 rounded-xl border border-zinc-100 font-sans italic">
                        "{profile.customContext}"
                      </p>
                    </div>
                  </div>
                </div>

                <div className="border-t border-zinc-100 pt-5 mt-6 flex items-center justify-between">
                  <span className="text-xs text-zinc-500">Configure parameters for personalized AI consultation blueprints.</span>
                  {!isEditingProfile && (
                    <button
                      onClick={() => {
                        setTempProfile({ ...profile });
                        setIsEditingProfile(true);
                      }}
                      className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-white rounded-lg text-xs font-semibold cursor-pointer flex items-center gap-1.5 transition-colors"
                    >
                      <Settings className="w-3.5 h-3.5" />
                      Edit Profile Settings
                    </button>
                  )}
                </div>
              </div>

              {/* Settings Form - Right/Active */}
              <div className="lg:col-span-5">
                {isEditingProfile ? (
                  <form onSubmit={saveProfile} className="bg-white border border-zinc-200 rounded-2xl p-6 shadow-md space-y-4 h-full flex flex-col justify-between">
                    <div className="space-y-3.5">
                      <h3 className="font-display font-bold text-zinc-900 text-base pb-2 border-b border-zinc-100 flex items-center gap-1.5">
                        <Settings className="w-4 h-4 text-zinc-500" />
                        Modify Focus Settings
                      </h3>

                      <div>
                        <label className="block text-xs font-semibold text-zinc-600 mb-1">Company / Project Name</label>
                        <input
                          type="text"
                          value={tempProfile.companyName}
                          onChange={(e) => setTempProfile({ ...tempProfile, companyName: e.target.value })}
                          className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2 px-3 text-sm focus:bg-white focus:border-indigo-500 outline-none text-zinc-800 transition-colors font-medium"
                          required
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-zinc-600 mb-1">Industry Sector</label>
                          <input
                            type="text"
                            value={tempProfile.industry}
                            onChange={(e) => setTempProfile({ ...tempProfile, industry: e.target.value })}
                            className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2 px-3 text-sm focus:bg-white focus:border-indigo-500 outline-none text-zinc-800 transition-colors font-medium"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-zinc-600 mb-1 font-sans">Business Stage</label>
                          <select
                            value={tempProfile.stage}
                            onChange={(e) => setTempProfile({ ...tempProfile, stage: e.target.value })}
                            className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2 text-sm focus:bg-white focus:border-indigo-500 outline-none text-zinc-800 transition-colors font-semibold"
                          >
                            <option value="Ideation">Ideation</option>
                            <option value="Early Seed">Early Seed</option>
                            <option value="Scaling">Scaling</option>
                            <option value="Established">Established</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-zinc-600 mb-1">Operational Description</label>
                        <textarea
                          value={tempProfile.customContext}
                          onChange={(e) => setTempProfile({ ...tempProfile, customContext: e.target.value })}
                          rows={3}
                          className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2 px-3 text-xs focus:bg-white focus:border-indigo-500 outline-none text-zinc-800 transition-colors"
                          placeholder="Brief mission, target demographic, unique value props..."
                        />
                      </div>
                    </div>

                    <div className="flex gap-2.5 pt-4">
                      <button
                        type="button"
                        onClick={() => setIsEditingProfile(false)}
                        className="flex-1 py-2 border border-zinc-200 text-zinc-600 hover:text-zinc-950 font-semibold text-xs rounded-lg transition-colors cursor-pointer select-none"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-lg transition-all cursor-pointer select-none hover:shadow-sm"
                      >
                        Keep Settings
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="bg-gradient-to-tr from-indigo-900 to-slate-900 text-indigo-100 rounded-2xl p-6 shadow-md h-full flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 pb-2.5 border-b border-indigo-800/60">
                        <Sparkles className="w-4.5 h-4.5 text-indigo-400" />
                        <h3 className="font-display font-semibold text-white text-base">Strategy Center Status</h3>
                      </div>
                      <p className="text-xs text-indigo-300 mt-3 leading-relaxed">
                        Acumen AI has compiled active business models for <strong>{profile.companyName}</strong>. 
                        Your custom strategies, SWAT structures, and projected growth runway are calibrated automatically.
                      </p>

                      <div className="mt-5 space-y-2 text-xs">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4.5 h-4.5 text-emerald-400" />
                          <span>Advisory Board Chat calibers synced.</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4.5 h-4.5 text-emerald-400" />
                          <span>SOP Document generation blueprints armed.</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4.5 h-4.5 text-emerald-400" />
                          <span>Financial projections matrix available.</span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => setActiveTab("chat")}
                      className="w-full py-2.5 bg-indigo-500 hover:bg-indigo-400 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1 mt-6 shadow-md active:scale-98 transition-all cursor-pointer"
                    >
                      Consult Strategy Advisor
                      <ArrowRight className="w-3.5 h-3.5 ml-0.5" />
                    </button>
                  </div>
                )}
              </div>

            </div>

            {/* Middle Row: Strategic Quick Launch Widgets */}
            <div className="space-y-4">
              <h3 className="font-display font-semibold text-zinc-900 text-base">Key Management Verticals</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Visualizer card 1: Consulting */}
                <div className="bg-white border border-zinc-200 hover:border-zinc-300 transition-all rounded-2xl p-5 flex flex-col justify-between shadow-xs">
                  <div>
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
                      <Bot className="w-5 h-5" />
                    </div>
                    <h4 className="font-display font-semibold text-zinc-900 text-sm">Advisory & Consultancy Console</h4>
                    <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                      Consult our Principal Strategist on investment pitches, target personas, risk assessment, and hiring.
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab("chat")}
                    className="mt-4 text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    Open Terminal <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Visualizer card 2: Finances */}
                <div className="bg-white border border-zinc-200 hover:border-zinc-300 transition-all rounded-2xl p-5 flex flex-col justify-between shadow-xs">
                  <div>
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
                      <Activity className="w-5 h-5" />
                    </div>
                    <h4 className="font-display font-semibold text-zinc-900 text-sm">Projections & Financial Audit</h4>
                    <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                      Model cash runways, Compound monthly growth rates, and trigger full advisory risk audits.
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab("financials")}
                    className="mt-4 text-xs font-semibold text-emerald-600 hover:text-emerald-800 flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    Launch Simulator <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Visualizer card 3: Docs */}
                <div className="bg-white border border-zinc-200 hover:border-zinc-300 transition-all rounded-2xl p-5 flex flex-col justify-between shadow-xs">
                  <div>
                    <div className="w-10 h-10 rounded-xl bg-zinc-50 text-zinc-600 flex items-center justify-center mb-4">
                      <FileText className="w-5 h-5" />
                    </div>
                    <h4 className="font-display font-semibold text-zinc-900 text-sm">Blueprint Document Compiler</h4>
                    <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                      Automatically write executive summaries, marketing briefs, pitch models, and operations SOP outlines.
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab("docs")}
                    className="mt-4 text-xs font-semibold text-zinc-600 hover:text-zinc-800 flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    Generate Manuscript <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

              </div>
            </div>

          </div>
        )}

        {/* VIEW 2: STRATEGY CONSULTING AI CHAT */}
        {activeTab === "chat" && (
          <div className="space-y-4 animate-fadeIn">
            <div>
              <h2 className="font-display font-bold text-zinc-900 text-lg">AI Strategic Consulting Console</h2>
              <p className="text-xs text-zinc-500">Engage our Principal Strategist on growth models, raising capital, and structural risk audits.</p>
            </div>
            <AIAscentChat companyProfile={profile} />
          </div>
        )}

        {/* VIEW 3: INTERACTIVE FINANCIALS & AUDITING */}
        {activeTab === "financials" && (
          <div className="space-y-4 animate-fadeIn">
            <div>
              <h2 className="font-display font-bold text-zinc-900 text-lg">Interactive Cash Runway & Growth Modeler</h2>
              <p className="text-xs text-zinc-500">Fine-tune capital reserves, cost baselines, compounding revenue multipliers, and generate a CFO Audit.</p>
            </div>
            <FinancialProjections companyName={profile.companyName} />
          </div>
        )}

        {/* VIEW 4: COMPETITORS AND SWOT ARSENAL */}
        {activeTab === "swot" && (
          <div className="space-y-4 animate-fadeIn">
            <div>
              <h2 className="font-display font-bold text-zinc-900 text-lg">Competitive Arena & SWOT Synthesizer</h2>
              <p className="text-xs text-zinc-500">Register market peers and use Gemini model parameters to generate a 4-quadrant strategic SWOT compass.</p>
            </div>
            <CompetitorSWOT companyProfile={profile} />
          </div>
        )}

        {/* VIEW 5: BLUEPRINT WRITER / CO-AUTHOR */}
        {activeTab === "docs" && (
          <div className="space-y-4 animate-fadeIn">
            <div>
              <h2 className="font-display font-bold text-zinc-900 text-lg">Enterprise Blueprint Compiler</h2>
              <p className="text-xs text-zinc-500">Auto-draft standard-operating-procedures, growth marketing plans, pitch deck outlines, or executive summaries.</p>
            </div>
            <AIDocBuilder 
              initialCompanyName={profile.companyName} 
              initialIndustry={profile.industry} 
              initialStage={profile.stage} 
            />
          </div>
        )}

      </main>

      {/* Humble Footer */}
      <footer className="bg-white border-t border-zinc-200 py-6 shrink-0 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-xs text-zinc-400 font-mono">
          © 2026 Acumen AI B-Suite. Calibrated Operational Profile: {profile.companyName} ({profile.industry})
        </div>
      </footer>

    </div>
  );
}
