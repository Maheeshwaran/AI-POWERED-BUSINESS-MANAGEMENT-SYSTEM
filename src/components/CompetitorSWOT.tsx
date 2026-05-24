import React, { useState } from "react";
import { Competitor } from "../types";
import { Plus, Trash2, HelpCircle, Shield, AlertCircle, TrendingUp, Compass, Sparkles, Activity, RefreshCw } from "lucide-react";

interface CompetitorSWOTProps {
  companyProfile: {
    companyName: string;
    industry: string;
    stage: string;
    customContext: string;
  };
}

const INITIAL_COMPETITORS: Competitor[] = [
  { id: "comp-1", name: "Legacy Corp Inc.", advantage: "Extensive capital reserves, global direct sales network.", vulnerability: "Slow product development, high subscription costs, legacy monolithic code.", marketShare: "55%" },
  { id: "comp-2", name: "SprintFlow Solutions", advantage: "Modern intuitive interface, very cheap standard plans.", vulnerability: "Weak enterprise integration security, limited scaling support.", marketShare: "15%" },
];

export default function CompetitorSWOT({ companyProfile }: CompetitorSWOTProps) {
  const [competitors, setCompetitors] = useState<Competitor[]>(INITIAL_COMPETITORS);
  const [name, setName] = useState("");
  const [advantage, setAdvantage] = useState("");
  const [vulnerability, setVulnerability] = useState("");
  const [marketShare, setMarketShare] = useState("");

  const [isCompiling, setIsCompiling] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  
  // Hand-parsed SWOT structure from AI block
  const [swotData, setSwotData] = useState<{
    strengths: string[];
    weaknesses: string[];
    opportunities: string[];
    threats: string[];
  } | null>({
    strengths: [
      "Agile product pipeline with rapid iteration cycles compared to legacy structures.",
      "Lower operational overhead from lean team deployment.",
      "Modern serverless architecture allowing scalability at minimal marginal cost."
    ],
    weaknesses: [
      "Limited direct brand recognition in established enterprise sectors.",
      "Smaller marketing and direct business development pipeline.",
      "Bootstrapped or early-stage capital reserves limiting aggressive initial pricing cuts."
    ],
    opportunities: [
      "Capture the disgruntled 'Legacy Corp Inc' client base looking for modern security integrations.",
      "Leverage low-hanging organic content strategies targeting SprintFlow's lack of support.",
      "Form strategic partnerships with niche consulting firms in our sector."
    ],
    threats: [
      "Aggressive copycat launches by lower-cost foreign competitors.",
      "Potential pricing war initiated by legacy players willing to run at an operational loss.",
      "Shifting regional data privacy laws increasing baseline compliance expenses."
    ]
  });

  const handleAddCompetitor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newComp: Competitor = {
      id: Date.now().toString(),
      name,
      advantage: advantage || "Highly specialized custom features",
      vulnerability: vulnerability || "Limited scalability support",
      marketShare: marketShare || "Unknown",
    };

    setCompetitors((prev) => [...prev, newComp]);
    setName("");
    setAdvantage("");
    setVulnerability("");
    setMarketShare("");
    setErrorText(null);
  };

  const handleDeleteCompetitor = (id: string) => {
    setCompetitors((prev) => prev.filter((item) => item.id !== id));
  };

  const handleGenerateSWOT = async () => {
    setIsCompiling(true);
    setErrorText(null);

    const compSummary = competitors.map((c) => 
      `Competitor: ${c.name} (Share: ${c.marketShare}) | Edge: ${c.advantage} | Defect: ${c.vulnerability}`
    ).join("\n");

    const promptText = `Generate a modern, highly strategic SWOT analysis (Strengths, Weaknesses, Opportunities, Threats) for my company:
- Company: ${companyProfile.companyName || "Apex Corp"}
- Industry: ${companyProfile.industry}
- Stage: ${companyProfile.stage}
- Context: ${companyProfile.customContext || "Standard operations"}

We operate in a competitive landscape with these competitors:
${compSummary || "No direct competitors declared yet. Compare with typical market templates."}

Return the results ONLY as a strict structural list with these exact headers:
[STRENGTHS]
- point
[WEAKNESSES]
- point
[OPPORTUNITIES]
- point
[THREATS]
- point

Provide strictly 3-4 professional, actionable, industry-specific points per SWOT quadrant. No other text headers or explanations.`;

    try {
      const res = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: promptText }),
      });

      if (!res.ok) {
        throw new Error(`SWOT Compilation pipeline failed: code ${res.status}`);
      }

      const data = await res.json();
      const text: string = data.reply || "";

      // Parse SWOT data
      const parseSection = (tag: string): string[] => {
        const regex = new RegExp(`\\[${tag}\\]([\\s\\S]*?)(?=\\[|$)`, "i");
        const match = regex.exec(text);
        if (match && match[1]) {
          return match[1]
            .split("\n")
            .map((item) => item.replace(/^[-*•]?\s*/, "").trim())
            .filter((item) => item.length > 5);
        }
        return [];
      };

      const parsedStrengths = parseSection("STRENGTHS");
      const parsedWeaknesses = parseSection("WEAKNESSES");
      const parsedOpportunities = parseSection("OPPORTUNITIES");
      const parsedThreats = parseSection("THREATS");

      if (parsedStrengths.length || parsedWeaknesses.length || parsedOpportunities.length || parsedThreats.length) {
        setSwotData({
          strengths: parsedStrengths.length ? parsedStrengths : ["Robust agile framework"],
          weaknesses: parsedWeaknesses.length ? parsedWeaknesses : ["Limited initial brand runway"],
          opportunities: parsedOpportunities.length ? parsedOpportunities : ["Niche SaaS market capture"],
          threats: parsedThreats.length ? parsedThreats : ["Rapid copycat actions"],
        });
      } else {
        // Fallback parser if tags were modified
        throw new Error("Gemini returned unstructured output. Re-running strategy generation is recommended.");
      }
    } catch (err: any) {
      console.error(err);
      setErrorText(err.message || "An exception occurred during intelligence-guided SWOT calculations.");
    } finally {
      setIsCompiling(false);
    }
  };

  return (
    <div id="competitor-swot-board" className="space-y-8">
      {/* Competitors List Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Manage List - Left col */}
        <div className="lg:col-span-5 bg-white border border-zinc-200 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-zinc-100">
              <Plus className="w-5 h-5 text-indigo-600" />
              <h3 className="font-display font-semibold text-zinc-900 text-base">Competitor Inventory</h3>
            </div>

            <form onSubmit={handleAddCompetitor} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-zinc-600 mb-1">Competitor Brand Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2.5 px-3 text-xs focus:bg-white focus:border-indigo-500 outline-none transition-all text-zinc-800"
                  placeholder="e.g. NextGen Corp"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-zinc-600 mb-1">Core Market Share %</label>
                  <input
                    type="text"
                    value={marketShare}
                    onChange={(e) => setMarketShare(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2.5 px-3 text-xs focus:bg-white focus:border-indigo-500 outline-none transition-all text-zinc-800"
                    placeholder="e.g. 35%"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-600 mb-1">Brand Defect/Vulnerability</label>
                  <input
                    type="text"
                    value={vulnerability}
                    onChange={(e) => setVulnerability(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2.5 px-3 text-xs focus:bg-white focus:border-indigo-500 outline-none transition-all text-zinc-800"
                    placeholder="e.g. Outdated APIs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-600 mb-1">Brand Advantage / Edge</label>
                <input
                  type="text"
                  value={advantage}
                  onChange={(e) => setAdvantage(e.target.value)}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2.5 px-3 text-xs focus:bg-white focus:border-indigo-500 outline-none transition-all text-zinc-800"
                  placeholder="e.g. Huge cash reserves"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-zinc-900 hover:bg-zinc-800 text-white rounded-lg text-xs font-semibold cursor-pointer active:scale-98 transition-all flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                Add to Competitive Arena
              </button>
            </form>
          </div>

          <div className="border-t border-zinc-100 mt-6 pt-4 space-y-2">
            <h4 className="text-xs font-semibold text-zinc-700">Arena Registrants:</h4>
            {competitors.length === 0 ? (
              <p className="text-xs text-zinc-400 italic">No competitors identified yet. Matrix is currently empty.</p>
            ) : (
              <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1">
                {competitors.map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-2.5 bg-zinc-50 rounded-lg border border-zinc-100 text-xs text-zinc-800">
                    <div className="truncate pr-4">
                      <span className="font-semibold text-zinc-900">{item.name}</span>
                      <span className="text-zinc-500 ml-1.5 bg-zinc-200/60 p-0.5 px-1.5 rounded font-mono text-[10px]">{item.marketShare} share</span>
                    </div>
                    <button
                      onClick={() => handleDeleteCompetitor(item.id)}
                      className="text-zinc-400 hover:text-red-600 p-1 rounded hover:bg-zinc-100 cursor-pointer text-xs"
                      title="Eradicate profile"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Competitor Ledger - Right col */}
        <div className="lg:col-span-7 bg-white border border-zinc-200 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <h3 className="font-display font-semibold text-zinc-900 text-base">Comparison Intelligence Ledger</h3>
              <p className="text-xs text-zinc-400 font-mono">{competitors.length} listed</p>
            </div>

            <div className="space-y-3.5 overflow-y-auto max-h-[300px] pr-2">
              {competitors.map((comp) => (
                <div key={comp.id} className="p-4 bg-zinc-50 border border-zinc-100 rounded-xl space-y-2 hover:border-zinc-200 transition-colors">
                  <div className="flex justify-between items-center">
                    <span className="font-display font-bold text-zinc-900 text-sm">{comp.name}</span>
                    <span className="text-[10px] bg-indigo-50 border border-indigo-100 text-indigo-700 p-1 px-2.5 rounded-full font-mono font-semibold">
                      Share: {comp.marketShare}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div className="p-2.5 bg-emerald-50/40 rounded-lg border border-emerald-100/50">
                      <span className="block font-semibold text-emerald-800 mb-0.5 uppercase tracking-wider text-[9px] font-mono">Advantage Edge</span>
                      <p className="text-zinc-700 leading-normal">{comp.advantage}</p>
                    </div>

                    <div className="p-2.5 bg-rose-50/40 rounded-lg border border-rose-100/50">
                      <span className="block font-semibold text-rose-800 mb-0.5 uppercase tracking-wider text-[9px] font-mono">Structural Defect</span>
                      <p className="text-zinc-700 leading-normal">{comp.vulnerability}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-zinc-100 pt-4 mt-4 flex items-center justify-between">
            <span className="text-xs text-zinc-500">Provide direct feedback vector to the SWOT engine</span>
            <button
              onClick={handleGenerateSWOT}
              disabled={isCompiling}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50 select-none shadow-xs shadow-indigo-600/10 active:scale-98 transition-all"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isCompiling ? 'animate-spin' : ''}`} />
              {isCompiling ? "Compiling SWOT..." : "Synthesize AI SWOT Matrix"}
            </button>
          </div>
        </div>
      </div>

      {/* SWOT Quadrant Matrix Block */}
      {swotData && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-600" />
            <h4 className="font-display font-semibold text-zinc-900 text-base">SWOT Strategic Compass</h4>
          </div>

          {errorText && (
            <div className="p-3 bg-red-50 border border-red-100 text-red-800 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
              <span><strong>Intelligence pipeline error:</strong> {errorText}</span>
            </div>
          )}

          {/* SWOT 2x2 Grid with corresponding lights */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative">
            
            {/* Strengths - Green */}
            <div className="p-6 bg-emerald-50/30 border border-emerald-100/60 rounded-2xl flex flex-col justify-start shadow-xs relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl" />
              <div className="flex items-center gap-2.5 pb-3 border-b border-emerald-100 mb-4 shrink-0">
                <div className="p-1.5 bg-emerald-100 text-emerald-800 rounded-lg">
                  <Shield className="w-4.5 h-4.5" />
                </div>
                <h5 className="font-display font-bold text-emerald-950 text-base">Strengths (Internal S-factors)</h5>
              </div>

              <ul className="space-y-2.5 text-xs text-zinc-800 leading-relaxed list-disc pl-4">
                {swotData.strengths.map((pt, index) => (
                  <li key={index} className="pl-1 italic">{pt}</li>
                ))}
              </ul>
            </div>

            {/* Weaknesses - Orange/Red */}
            <div className="p-6 bg-rose-50/20 border border-rose-100/50 rounded-2xl flex flex-col justify-start shadow-xs relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/5 rounded-full blur-2xl" />
              <div className="flex items-center gap-2.5 pb-3 border-b border-rose-100 mb-4 shrink-0">
                <div className="p-1.5 bg-rose-100 text-rose-800 rounded-lg">
                  <AlertCircle className="w-4.5 h-4.5" />
                </div>
                <h5 className="font-display font-bold text-rose-950 text-base">Weaknesses (Internal W-factors)</h5>
              </div>

              <ul className="space-y-2.5 text-xs text-zinc-800 leading-relaxed list-disc pl-4">
                {swotData.weaknesses.map((pt, index) => (
                  <li key={index} className="pl-1 italic">{pt}</li>
                ))}
              </ul>
            </div>

            {/* Opportunities - Blue */}
            <div className="p-6 bg-indigo-50/20 border border-indigo-100/50 rounded-2xl flex flex-col justify-start shadow-xs relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl" />
              <div className="flex items-center gap-2.5 pb-3 border-b border-indigo-100 mb-4 shrink-0">
                <div className="p-1.5 bg-indigo-100 text-indigo-800 rounded-lg">
                  <TrendingUp className="w-4.5 h-4.5" />
                </div>
                <h5 className="font-display font-bold text-indigo-950 text-base">Opportunities (External O-factors)</h5>
              </div>

              <ul className="space-y-2.5 text-xs text-zinc-800 leading-relaxed list-disc pl-4">
                {swotData.opportunities.map((pt, index) => (
                  <li key={index} className="pl-1 italic">{pt}</li>
                ))}
              </ul>
            </div>

            {/* Threats - Purple */}
            <div className="p-6 bg-violet-50/20 border border-violet-100/50 rounded-2xl flex flex-col justify-start shadow-xs relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-violet-500/5 rounded-full blur-2xl" />
              <div className="flex items-center gap-2.5 pb-3 border-b border-violet-100 mb-4 shrink-0">
                <div className="p-1.5 bg-violet-100 text-violet-800 rounded-lg">
                  <Compass className="w-4.5 h-4.5" />
                </div>
                <h5 className="font-display font-bold text-violet-950 text-base">Threats (External T-factors)</h5>
              </div>

              <ul className="space-y-2.5 text-xs text-zinc-800 leading-relaxed list-disc pl-4">
                {swotData.threats.map((pt, index) => (
                  <li key={index} className="pl-1 italic">{pt}</li>
                ))}
              </ul>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
