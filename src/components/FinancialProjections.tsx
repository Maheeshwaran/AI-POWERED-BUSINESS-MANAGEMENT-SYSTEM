import React, { useState, useMemo, useEffect } from "react";
import { ProjectionStep } from "../types";
import { TrendingUp, RefreshCw, AlertTriangle, ShieldCheck, Sparkles, Sliders, DollarSign, HelpCircle, Activity, Info } from "lucide-react";

interface FinancialProjectionsProps {
  companyName: string;
}

export default function FinancialProjections({ companyName }: FinancialProjectionsProps) {
  // Forecaster state variables
  const [initialCash, setInitialCash] = useState(50000);
  const [monthlyRevenue, setMonthlyRevenue] = useState(15000);
  const [monthlyExpenses, setMonthlyExpenses] = useState(18000);
  const [growthRate, setGrowthRate] = useState(12); // compounded growth rate in %
  const [timelineMonths, setTimelineMonths] = useState(12);

  const [isAuditing, setIsAuditing] = useState(false);
  const [auditReport, setAuditReport] = useState<string | null>(null);
  const [auditError, setAuditError] = useState<string | null>(null);

  // Clear audit report when core assumptions change
  useEffect(() => {
    setAuditReport(null);
  }, [initialCash, monthlyRevenue, monthlyExpenses, growthRate, timelineMonths]);

  // Perform financial calculations
  const projections = useMemo<ProjectionStep[]>(() => {
    const steps: ProjectionStep[] = [];
    let currentCash = initialCash;
    
    // Month abbreviations
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const currentMonthIdx = new Date().getMonth();

    for (let m = 1; m <= timelineMonths; m++) {
      const forecastMonthIdx = (currentMonthIdx + m) % 12;
      const mName = `${monthNames[forecastMonthIdx]} '26`;

      // Apply compounded growth to revenue
      const estimatedRev = Math.round(monthlyRevenue * Math.pow(1 + growthRate / 100, m - 1));
      const estimatedExp = monthlyExpenses;
      const rawBurn = estimatedExp - estimatedRev;
      
      currentCash += (estimatedRev - estimatedExp);
      const finalCash = Math.max(0, Math.round(currentCash));

      steps.push({
        month: m,
        monthName: mName,
        revenue: estimatedRev,
        expenses: estimatedExp,
        burnRate: rawBurn,
        cashEnding: finalCash,
      });
    }

    return steps;
  }, [initialCash, monthlyRevenue, monthlyExpenses, growthRate, timelineMonths]);

  // Calculated metrics
  const summaryMetrics = useMemo(() => {
    const totalExpenses = projections.reduce((s, x) => s + x.expenses, 0);
    const totalRevenue = projections.reduce((s, x) => s + x.revenue, 0);
    const endingCash = projections[projections.length - 1]?.cashEnding || 0;
    
    // Net profit or net loss across entire timeline
    const netPosition = totalRevenue - totalExpenses;
    
    // Current burn rate at startup
    const startingBurn = monthlyExpenses - monthlyRevenue;
    const isBurning = startingBurn > 0;
    
    // Max run-way calculations based on starting criteria
    let runwayText = "No Burn Risk";
    let alertType: "safe" | "warning" | "danger" = "safe";

    if (isBurning) {
      const monthsOfReserve = initialCash / startingBurn;
      if (monthsOfReserve < 3) {
        runwayText = `${monthsOfReserve.toFixed(1)} Months (Critical)`;
        alertType = "danger";
      } else if (monthsOfReserve < 6) {
        runwayText = `${monthsOfReserve.toFixed(1)} Months (Moderate Risk)`;
        alertType = "warning";
      } else {
        runwayText = `${monthsOfReserve.toFixed(1)} Months (Healthy)`;
        alertType = "safe";
      }
    }

    return {
      totalRevenue,
      totalExpenses,
      endingCash,
      netPosition,
      startingBurn,
      isBurning,
      runwayText,
      alertType,
    };
  }, [projections, initialCash, monthlyRevenue, monthlyExpenses]);

  // Native dynamic SVG Chart calculations
  const chartCoordinates = useMemo(() => {
    if (projections.length === 0) return { lines: "", cashArea: "", revPoints: "", expPoints: "" };

    const padding = 45;
    const chartW = 600;
    const chartH = 260;

    const maxVal = Math.max(
      ...projections.map(p => Math.max(p.cashEnding, p.revenue, p.expenses)),
      initialCash,
      10000
    ) * 1.1; // Add 10% safety margin at top

    const getXCoords = (index: number) => {
      const stepSize = (chartW - padding * 2) / (projections.length - 1);
      return padding + index * stepSize;
    };

    const getYCoords = (val: number) => {
      return chartH - padding - (val / maxVal) * (chartH - padding * 2);
    };

    // Calculate Cash line path & area path
    let cashLinePoints = `M ${padding} ${getYCoords(initialCash)}`;
    let cashAreaPoints = `M ${padding} ${chartH - padding} L ${padding} ${getYCoords(initialCash)}`;
    
    let revLinePoints = `M ${padding} ${getYCoords(monthlyRevenue)}`;
    let expLinePoints = `M ${padding} ${getYCoords(monthlyExpenses)}`;

    projections.forEach((p, idx) => {
      const cx = getXCoords(idx);
      const cyCash = getYCoords(p.cashEnding);
      const cyRev = getYCoords(p.revenue);
      const cyExp = getYCoords(p.expenses);

      cashLinePoints += ` L ${cx} ${cyCash}`;
      cashAreaPoints += ` L ${cx} ${cyCash}`;
      
      revLinePoints += ` L ${cx} ${cyRev}`;
      expLinePoints += ` L ${cx} ${cyExp}`;
    });

    // Close area points
    cashAreaPoints += ` L ${getXCoords(projections.length - 1)} ${chartH - padding} Z`;

    return {
      width: chartW,
      height: chartH,
      padding,
      maxVal,
      getXCoords,
      getYCoords,
      cashLinePath: cashLinePoints,
      cashAreaPath: cashAreaPoints,
      revLinePath: revLinePoints,
      expLinePath: expLinePoints,
    };
  }, [projections, initialCash, monthlyRevenue, monthlyExpenses]);

  const handleRunAiAudit = async () => {
    setIsAuditing(true);
    setAuditError(null);
    setAuditReport(null);

    try {
      const res = await fetch("/api/gemini/analyze-financials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          initialCash,
          monthlyRevenue,
          monthlyExpenses,
          growthRate,
          runwayMonths: timelineMonths,
          projections,
        }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || `Error status: ${res.status}`);
      }

      const data = await res.json();
      setAuditReport(data.analysis);
    } catch (err: any) {
      console.error(err);
      setAuditError(err.message || "An exception occurred during financial risk intelligence projection modeling.");
    } finally {
      setIsAuditing(false);
    }
  };

  return (
    <div id="ai-financial-forecast" className="space-y-8">
      {/* KPI stats layout */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-5 bg-white border border-zinc-200 rounded-xl flex items-center justify-between shadow-xs">
          <div>
            <span className="text-xs text-zinc-500 font-medium">Projected Revenue (Total)</span>
            <p className="text-xl font-display font-bold text-emerald-600 mt-1">
              ${summaryMetrics.totalRevenue.toLocaleString()}
            </p>
          </div>
          <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 bg-white border border-zinc-200 rounded-xl flex items-center justify-between shadow-xs">
          <div>
            <span className="text-xs text-zinc-500 font-medium">Core Expense Pool</span>
            <p className="text-xl font-display font-bold text-zinc-800 mt-1">
              ${summaryMetrics.totalExpenses.toLocaleString()}
            </p>
          </div>
          <div className="p-2 bg-zinc-50 text-zinc-500 rounded-lg">
            <Activity className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 bg-white border border-zinc-200 rounded-xl flex items-center justify-between shadow-xs">
          <div>
            <span className="text-xs text-zinc-500 font-medium">Projected Ending Cash</span>
            <p className={`text-xl font-display font-bold mt-1 ${summaryMetrics.endingCash < 10000 ? 'text-red-600' : 'text-indigo-600'}`}>
              ${summaryMetrics.endingCash.toLocaleString()}
            </p>
          </div>
          <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>

        {/* Dynamic Runway Risk Banner */}
        <div className={`p-5 border rounded-xl flex items-center justify-between shadow-sm ${
          summaryMetrics.alertType === "danger" 
            ? "bg-red-50/50 border-red-200 text-red-900" 
            : summaryMetrics.alertType === "warning"
              ? "bg-amber-50/50 border-amber-200 text-amber-900"
              : "bg-emerald-50/50 border-emerald-200 text-emerald-900"
        }`}>
          <div>
            <span className="text-xs opacity-75 font-medium">Estimated Launch Runway</span>
            <p className="text-lg font-display font-bold mt-1 flex items-center gap-1.5">
              {summaryMetrics.alertType === "danger" || summaryMetrics.alertType === "warning" ? (
                <AlertTriangle className="w-4 h-4 shrink-0" />
              ) : (
                <ShieldCheck className="w-4 h-4 shrink-0" />
              )}
              {summaryMetrics.runwayText}
            </p>
          </div>
          <div className={`p-2 rounded-lg ${
            summaryMetrics.alertType === "danger"
              ? "bg-red-100 text-red-700"
              : summaryMetrics.alertType === "warning"
                ? "bg-amber-100 text-amber-700"
                : "bg-emerald-100 text-emerald-700"
          }`}>
            <Info className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Sliders vs Dynamic SVG Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sliders panel - Left */}
        <div className="lg:col-span-5 bg-white border border-zinc-200 rounded-2xl p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-zinc-100">
            <Sliders className="w-5 h-5 text-indigo-600" />
            <h3 className="font-display font-semibold text-zinc-900 text-base">Assumptions Workbench</h3>
          </div>

          <div className="space-y-4">
            {/* Initial Cash Slider */}
            <div>
              <div className="flex justify-between items-center text-xs text-zinc-600 font-semibold mb-1">
                <span>Working Reserves Capital</span>
                <span className="font-mono text-zinc-900 bg-zinc-100 p-1 px-2 rounded">${initialCash.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min="5000"
                max="500000"
                step="5000"
                value={initialCash}
                onChange={(e) => setInitialCash(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </div>

            {/* Monthly Baseline Revenue Slider */}
            <div>
              <div className="flex justify-between items-center text-xs text-zinc-600 font-semibold mb-1">
                <span>Baseline Recurring Revenue (Monthly)</span>
                <span className="font-mono text-zinc-900 bg-zinc-100 p-1 px-2 rounded">${monthlyRevenue.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min="0"
                max="100000"
                step="2500"
                value={monthlyRevenue}
                onChange={(e) => setMonthlyRevenue(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </div>

            {/* Baseline Expenses Slider */}
            <div>
              <div className="flex justify-between items-center text-xs text-zinc-600 font-semibold mb-1">
                <span>Operational Expenses Pool (Monthly)</span>
                <span className="font-mono text-zinc-900 bg-zinc-100 p-1 px-2 rounded">${monthlyExpenses.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min="1000"
                max="120000"
                step="2000"
                value={monthlyExpenses}
                onChange={(e) => setMonthlyExpenses(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </div>

            {/* Compounded Monthly Revenue Growth Rate */}
            <div>
              <div className="flex justify-between items-center text-xs text-zinc-600 font-semibold mb-1">
                <span>Compounded Growth Target (Monthly)</span>
                <span className="font-mono text-zinc-900 bg-zinc-100 p-1 px-2 rounded">+{growthRate}%</span>
              </div>
              <input
                type="range"
                min="-5"
                max="50"
                step="1"
                value={growthRate}
                onChange={(e) => setGrowthRate(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </div>

            {/* Timeline Selection buttons */}
            <div>
              <label className="block text-xs font-semibold text-zinc-600 mb-2">Modeling Timeframe Horizon</label>
              <div className="grid grid-cols-3 gap-2">
                {[6, 12, 18].map((m) => (
                  <button
                    key={m}
                    onClick={() => setTimelineMonths(m)}
                    className={`p-2 rounded-lg text-xs font-semibold transition-all border shrink-0 cursor-pointer ${
                      timelineMonths === m
                        ? "bg-zinc-900 border-zinc-950 text-white"
                        : "bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-50"
                    }`}
                  >
                    {m} Months
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Chart Panel - Right */}
        <div className="lg:col-span-7 bg-white border border-zinc-200 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <h3 className="font-display font-semibold text-zinc-900 text-base">Compound Projections Visualizer</h3>
              
              <div className="flex items-center gap-3 text-[10px] font-semibold text-zinc-500 font-mono">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-indigo-600 inline-block opacity-20" /> Cash
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-0.5 bg-emerald-500 inline-block" /> Rev
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-0.5 bg-rose-500 inline-block" /> Exp
                </span>
              </div>
            </div>

            {/* Native Canvas Mockup SVG chart */}
            <div className="relative mt-4 w-full h-[260px] select-none">
              <svg 
                viewBox={`0 0 ${chartCoordinates.width} ${chartCoordinates.height}`} 
                className="w-full h-full overflow-visible"
              >
                {/* Horizontal reference ceiling gridlines */}
                {[0, 0.25, 0.5, 0.75, 1].map((ratio, gridIdx) => {
                  const yVal = chartCoordinates.getYCoords(chartCoordinates.maxVal * ratio * 0.9);
                  return (
                    <g key={gridIdx}>
                      <line
                        x1={chartCoordinates.padding}
                        y1={yVal}
                        x2={chartCoordinates.width - chartCoordinates.padding}
                        y2={yVal}
                        stroke="#f1f5f9"
                        strokeWidth="1.5"
                        strokeDasharray="4 4"
                      />
                      <text
                        x={chartCoordinates.padding - 6}
                        y={yVal + 3}
                        textAnchor="end"
                        className="text-[9px] font-mono fill-zinc-400 font-semibold"
                      >
                        ${Math.round((chartCoordinates.maxVal * ratio * 0.9) / 1000)}k
                      </text>
                    </g>
                  );
                })}

                {/* Shaded Area coordinates overlay for ending cash */}
                <path
                  d={chartCoordinates.cashAreaPath}
                  fill="url(#indigoGrad)"
                  opacity="0.12"
                />

                {/* Line Path plots */}
                <path
                  d={chartCoordinates.cashLinePath}
                  fill="none"
                  stroke="#4f46e5"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />

                <path
                  d={chartCoordinates.revLinePath}
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="2"
                  strokeLinecap="round"
                />

                <path
                  d={chartCoordinates.expLinePath}
                  fill="none"
                  stroke="#f43f5e"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />

                {/* Monthly labeling anchors at graph base */}
                {projections.map((step, sIdx) => {
                  const cx = chartCoordinates.getXCoords(sIdx);
                  const isLabelPrinted = timelineMonths <= 12 || sIdx % 2 === 0;
                  
                  return (
                    <g key={sIdx}>
                      {/* Interactive hover circle nodes */}
                      <circle
                        cx={cx}
                        cy={chartCoordinates.getYCoords(step.cashEnding)}
                        r="3.5"
                        fill="#4f46e5"
                        stroke="#ffffff"
                        strokeWidth="1.5"
                      />
                      
                      {isLabelPrinted && (
                        <text
                          x={cx}
                          y={chartCoordinates.height - 18}
                          className="text-[9px] font-mono fill-zinc-400 text-center font-bold"
                          textAnchor="middle"
                        >
                          {step.monthName}
                        </text>
                      )}
                    </g>
                  );
                })}

                {/* SVG linear Gradients */}
                <defs>
                  <linearGradient id="indigoGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4f46e5" />
                    <stop offset="100%" stopColor="#818cf8" stopOpacity="0" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </div>

          <div className="border-t border-zinc-100 pt-4 mt-2 flex justify-between items-center text-xs text-zinc-500">
            <span className="flex items-center gap-1">
              <Info className="w-3.5 h-3.5 text-indigo-500" />
              Hover points display compounded revenue scaling over {timelineMonths} forecasting steps.
            </span>
          </div>
        </div>
      </div>

      {/* Grid month list */}
      <div className="bg-white border border-zinc-200 rounded-2xl overflow-hidden shadow-xs">
        <div className="px-6 py-4 border-b border-zinc-100 flex justify-between items-center bg-zinc-50/50">
          <h4 className="font-display font-semibold text-zinc-900 text-sm">Forecasting Ledger Table</h4>
          <span className="text-xs text-zinc-500 font-mono">Monthly compounded calculations</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-zinc-100 text-zinc-500 uppercase tracking-wider font-mono text-[10px] bg-zinc-50/20">
                <th className="py-3 px-6 font-semibold">Month Rank</th>
                <th className="py-3 px-6 font-semibold">Timeline Step</th>
                <th className="py-3 px-6 font-semibold">Monthly Revenue</th>
                <th className="py-3 px-6 font-semibold">Cost Expenses</th>
                <th className="py-3 px-6 font-semibold">Net Income / Burn</th>
                <th className="py-3 px-6 font-semibold">Ending Reserves Position</th>
              </tr>
            </thead>
            <tbody>
              {projections.map((step) => {
                const isNetSurplus = step.revenue >= step.expenses;
                return (
                  <tr key={step.month} className="border-b border-zinc-100 hover:bg-zinc-50/50 transition-colors">
                    <td className="py-3 px-6 font-mono font-medium text-zinc-400">#0{step.month}</td>
                    <td className="py-3 px-6 font-semibold text-zinc-800">{step.monthName}</td>
                    <td className="py-3 px-6 font-mono text-emerald-600 font-semibold">+${step.revenue.toLocaleString()}</td>
                    <td className="py-3 px-6 font-mono text-zinc-600">${step.expenses.toLocaleString()}</td>
                    <td className={`py-3 px-6 font-mono font-semibold ${isNetSurplus ? 'text-emerald-700 bg-emerald-50/20' : 'text-rose-700 bg-rose-50/20'}`}>
                      {isNetSurplus ? "+" : "-"}${Math.abs(step.revenue - step.expenses).toLocaleString()}
                    </td>
                    <td className="py-3 px-6 font-mono font-bold text-zinc-900">${step.cashEnding.toLocaleString()}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* AI Financial Strategy Audit section */}
      <div id="ai-risk-audit" className="bg-gradient-to-r from-indigo-50 to-violet-50 rounded-2xl p-6 border border-indigo-100 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-indigo-100/65">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-600 text-white rounded-xl shadow-md shadow-indigo-600/10">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-display font-semibold text-zinc-900 text-base">CFO Strategy Intelligence Review</h4>
              <p className="text-xs text-zinc-600">Request a full, professional enterprise auditing analysis on these parameters via Gemini</p>
            </div>
          </div>

          <button
            onClick={handleRunAiAudit}
            disabled={isAuditing}
            className="px-5 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl font-medium text-xs shadow-md transition-all active:scale-98 cursor-pointer shrink-0 disabled:opacity-50 select-none flex items-center gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${isAuditing ? 'animate-spin' : ''}`} />
            {isAuditing ? "Analyzing risk formulas..." : "Execute AI Strategy Audit"}
          </button>
        </div>

        {/* Display compiled AI Risk report */}
        {auditReport ? (
          <div className="bg-white rounded-xl p-6 border border-zinc-200/80 text-sm leading-relaxed text-zinc-800 shadow-inner max-h-[440px] overflow-y-auto space-y-4">
            {auditReport.split("\n\n").map((para, pi) => {
              return (
                <div key={pi}>
                  {para.split("\n").map((line, li) => {
                    const isSecHeader = line.trim().startsWith("### ") || line.trim().startsWith("## ");
                    const isBullet = line.trim().startsWith("- ") || line.trim().startsWith("* ") || line.trim().startsWith("• ") || /^\d+\.\s+/.test(line.trim());
                    
                    let lineStyle = "";
                    let contentText = line;

                    if (isSecHeader) {
                      lineStyle = "font-display font-semibold text-zinc-900 text-sm mt-3 mb-1.5 block";
                      contentText = line.replace(/^#{2,3}\s+/, "");
                    } else if (isBullet) {
                      lineStyle = "pl-5 list-disc relative before:content-['•'] before:absolute before:left-1 border-emerald-500 before:text-indigo-600 before:font-bold py-0.5";
                      contentText = line.replace(/^([-*•]|(\d+\.))\s+/, "");
                    }

                    // Bold parse
                    const textParts = contentText.split(/(\*\*.*?\*\*)/g);
                    const parsedLine = textParts.map((part, pIdx) => {
                      if (part.startsWith("**") && part.endsWith("**")) {
                        return <strong key={pIdx} className="font-semibold text-zinc-950">{part.slice(2, -2)}</strong>;
                      }
                      return part;
                    });

                    return (
                      <span key={li} className={`block ${lineStyle}`}>
                        {parsedLine}
                      </span>
                    );
                  })}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-6 text-zinc-500 text-xs">
            {auditError ? (
              <div className="p-3 bg-red-50 text-red-800 rounded-lg flex items-center gap-2 max-w-lg mx-auto border border-red-100">
                <AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
                <span className="text-left"><strong>Audit Exception:</strong> {auditError}</span>
              </div>
            ) : (
              <p className="max-w-md mx-auto italic">
                CFO Intelligence Suite waiting. Click the button to launch Gemini auditing engine and download a comprehensive risk, optimization, and funding assessment report.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
