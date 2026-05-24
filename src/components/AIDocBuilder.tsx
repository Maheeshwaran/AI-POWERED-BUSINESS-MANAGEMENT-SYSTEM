import React, { useState } from "react";
import { FileText, Sparkles, Copy, Check, Info, FileDown, DownloadCloud, Presentation } from "lucide-react";
import { jsPDF } from "jspdf";
import pptxgen from "pptxgenjs";

interface AIDocBuilderProps {
  initialCompanyName: string;
  initialIndustry: string;
  initialStage: string;
}

const DOC_TYPES = [
  { id: "Executive Summary", label: "Executive Summary", desc: "A brief, persuasive overview of business objectives, problems solved, and market positioning." },
  { id: "Pitch Deck Outline", label: "Pitch Deck Storyboard", desc: "An 10-slide structural roadmap covering Problem, Solution, Traction, Market Size, and Financial targets." },
  { id: "Marketing Plan", label: "Growth & Marketing Roadmap", desc: "Strategic channel overview including acquisition, conversion steps, and initial organic campaign ideas." },
  { id: "Operational SOP", label: "Standard Operating Procedure (SOP)", desc: "A structured operations guide outlining core team workflows, safety nets, and delivery metrics." },
];

export default function AIDocBuilder({ initialCompanyName, initialIndustry, initialStage }: AIDocBuilderProps) {
  const [companyName, setCompanyName] = useState(initialCompanyName || "Apex Corp");
  const [industry, setIndustry] = useState(initialIndustry || "Technology");
  const [stage, setStage] = useState(initialStage || "Early Seed");
  const [selectedType, setSelectedType] = useState("Executive Summary");
  const [customDetails, setCustomDetails] = useState("");
  
  const [isCompiling, setIsCompiling] = useState(false);
  const [compiledDoc, setCompiledDoc] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [errorWord, setErrorWord] = useState<string | null>(null);

  const handleCompileDocument = async () => {
    if (!companyName.trim() || !industry.trim()) {
      alert("Please provide the company name and industry sector before compiling.");
      return;
    }

    setIsCompiling(true);
    setCompiledDoc(null);
    setErrorWord(null);

    try {
      const res = await fetch("/api/gemini/generate-doc", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyName,
          industry,
          stage,
          docType: selectedType,
          customDetails
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Error compilation failed: ${res.status}`);
      }

      const data = await res.json();
      setCompiledDoc(data.document);
    } catch (err: any) {
      console.error(err);
      setErrorWord(err.message || "An error occurred while compiling your enterprise manuscript.");
    } finally {
      setIsCompiling(false);
    }
  };

  const handleCopy = () => {
    if (!compiledDoc) return;
    navigator.clipboard.writeText(compiledDoc);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportAsTxt = () => {
    if (!compiledDoc) return;
    const element = document.createElement("a");
    const file = new Blob([compiledDoc], { type: "text/plain" });
    element.href = URL.createObjectURL(file);
    element.download = `${companyName.replace(/\s+/g, "_")}_${selectedType.replace(/\s+/g, "_")}.md`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleExportAsPdf = () => {
    if (!compiledDoc) return;

    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;
    const contentWidth = pageWidth - (margin * 2);

    let currentY = 25;

    const checkNewPage = (neededHeight: number) => {
      if (currentY + neededHeight > pageHeight - margin) {
        doc.addPage();
        currentY = 25;
      }
    };

    // Style Title Cover Banner Block on page 1
    doc.setFillColor(79, 70, 229); // Indigo 600
    doc.rect(margin, currentY, contentWidth, 32, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(14);
    doc.text(selectedType.toUpperCase(), margin + 8, currentY + 12);

    doc.setFont("Helvetica", "normal");
    doc.setFontSize(9);
    doc.text(`Enterprise: ${companyName} (${industry} • ${stage})`, margin + 8, currentY + 20);
    doc.text(`Compiled via Acumen AI on ${new Date().toLocaleDateString()}`, margin + 8, currentY + 25);

    currentY += 42;

    const lines = compiledDoc.split("\n");
    lines.forEach((line) => {
      const trimmed = line.trim();
      if (!trimmed) {
        currentY += 4;
        return;
      }

      if (trimmed.startsWith("# ")) {
        const text = trimmed.replace(/^#\s+/, "");
        checkNewPage(15);
        currentY += 4;
        doc.setFont("Helvetica", "bold");
        doc.setFontSize(13);
        doc.setTextColor(30, 27, 75);
        doc.text(text, margin, currentY);
        currentY += 7;
      } else if (trimmed.startsWith("## ")) {
        const text = trimmed.replace(/^##\s+/, "");
        checkNewPage(12);
        currentY += 3;
        doc.setFont("Helvetica", "bold");
        doc.setFontSize(11);
        doc.setTextColor(79, 70, 229);
        doc.text(text, margin, currentY);
        currentY += 6;
      } else if (trimmed.startsWith("### ")) {
        const text = trimmed.replace(/^###\s+/, "");
        checkNewPage(10);
        currentY += 2;
        doc.setFont("Helvetica", "bold");
        doc.setFontSize(10);
        doc.setTextColor(63, 63, 70);
        doc.text(text, margin, currentY);
        currentY += 5;
      } else if (trimmed.startsWith("- ") || trimmed.startsWith("* ") || trimmed.startsWith("• ")) {
        const text = trimmed.replace(/^([-*•])\s+/, "");
        doc.setFont("Helvetica", "normal");
        doc.setFontSize(9.5);
        doc.setTextColor(63, 63, 70);
        
        // Draw standard list bullet
        doc.text("•", margin + 3, currentY);
        
        const splitText = doc.splitTextToSize(text, contentWidth - 8);
        splitText.forEach((tLine: string) => {
          checkNewPage(6);
          doc.text(tLine, margin + 7, currentY);
          currentY += 5.5;
        });
        currentY += 1.5;
      } else {
        // Plain text content line wrapping
        doc.setFont("Helvetica", "normal");
        doc.setFontSize(9.5);
        doc.setTextColor(63, 63, 70);

        const cleanText = trimmed.replace(/\*\*/g, ""); // Strip out bold markers
        const splitText = doc.splitTextToSize(cleanText, contentWidth);
        splitText.forEach((tLine: string) => {
          checkNewPage(6);
          doc.text(tLine, margin, currentY);
          currentY += 5.5;
        });
        currentY += 2;
      }
    });

    // Post-render pages header/footer injection step
    const pagesCount = doc.internal.pages.length - 1;
    for (let i = 1; i <= pagesCount; i++) {
      doc.setPage(i);
      
      doc.setDrawColor(228, 228, 231);
      doc.setLineWidth(0.2);
      doc.line(margin, pageHeight - 15, pageWidth - margin, pageHeight - 15);

      doc.setFont("Helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(113, 113, 122);
      doc.text("Acumen AI - Confidential Corporate Document", margin, pageHeight - 10);
      doc.text(`Page ${i} of ${pagesCount}`, pageWidth - margin, pageHeight - 10, { align: "right" });

      if (i > 1) {
        doc.line(margin, 15, pageWidth - margin, 15);
        doc.text(`${companyName.toUpperCase()} | ${selectedType.toUpperCase()}`, margin, 11);
      }
    }

    doc.save(`${companyName.replace(/\s+/g, "_")}_${selectedType.replace(/\s+/g, "_")}.pdf`);
  };

  const handleExportAsPpt = () => {
    if (!compiledDoc) return;

    const pptx = new pptxgen() as any;
    pptx.layout = "LAYOUT_16x9";

    // Title Slide (Cover)
    const titleSlide = pptx.addSlide();
    
    // Indigo background color rectangle across the cover slide
    titleSlide.addShape(pptx.shapes.RECTANGLE, {
      x: 0,
      y: 0,
      w: "100%",
      h: "100%",
      fill: { color: "4F46E5" }
    });

    // Subtitle background panel accent
    titleSlide.addShape(pptx.shapes.RECTANGLE, {
      x: 0,
      y: 4.8,
      w: "100%",
      h: 2.7,
      fill: { color: "3730A3" }
    });

    titleSlide.addText(selectedType.toUpperCase(), {
      x: 1.0,
      y: 1.5,
      w: "80%",
      h: 1.2,
      fontSize: 34,
      bold: true,
      color: "FFFFFF",
      fontFace: "Helvetica"
    });

    titleSlide.addText(`Enterprise Strategy: ${companyName}\nSector: ${industry} | Stage: ${stage}`, {
      x: 1.0,
      y: 2.8,
      w: "80%",
      h: 1.0,
      fontSize: 18,
      color: "E0E7FF",
      fontFace: "Helvetica"
    });

    titleSlide.addText(`CONFIDENTIAL BLUEPRINT • GENERATED VIA ACUMEN AI ON ${new Date().toLocaleDateString()}`, {
      x: 1.0,
      y: 5.8,
      w: "80%",
      h: 0.5,
      fontSize: 11,
      color: "C7D2FE",
      fontFace: "Helvetica",
      bold: true
    });

    // Now let's parse other sections/headings into individual slides
    const lines = compiledDoc.split("\n");
    let currentSlideTitle = "";
    let currentSlideBullets: string[] = [];
    const slidesList: { title: string; bullets: string[] }[] = [];

    lines.forEach((line) => {
      const trimmed = line.trim();
      if (!trimmed) return;

      if (trimmed.startsWith("# ") || trimmed.startsWith("## ") || trimmed.startsWith("### ")) {
        if (currentSlideTitle || currentSlideBullets.length > 0) {
          slidesList.push({
            title: currentSlideTitle || "Strategic Pillar",
            bullets: [...currentSlideBullets]
          });
          currentSlideBullets = [];
        }
        currentSlideTitle = trimmed.replace(/^#+\s+/, "");
      } else {
        const cleanBullet = trimmed.replace(/^([-*•])\s+/, "").replace(/\*\*/g, "");
        if (cleanBullet) {
          currentSlideBullets.push(cleanBullet);
        }
      }
    });

    if (currentSlideTitle || currentSlideBullets.length > 0) {
      slidesList.push({
        title: currentSlideTitle || "Operational Roadmap",
        bullets: [...currentSlideBullets]
      });
    }

    // Add content slides
    slidesList.forEach((slideData) => {
      const maxBulletsPerSlide = 6;
      const bulletChunks: string[][] = [];
      
      for (let i = 0; i < slideData.bullets.length; i += maxBulletsPerSlide) {
        bulletChunks.push(slideData.bullets.slice(i, i + maxBulletsPerSlide));
      }

      // If no bullets, just create one empty bullet slide to represent the section
      if (bulletChunks.length === 0) {
        bulletChunks.push([]);
      }

      bulletChunks.forEach((chunk, index) => {
        const slide = pptx.addSlide();
        
        // Header Text
        const displayTitle = bulletChunks.length > 1 
          ? `${slideData.title} (Part ${index + 1})`
          : slideData.title;

        slide.addText(displayTitle, {
          x: 0.8,
          y: 0.6,
          w: "85%",
          h: 0.8,
          fontSize: 24,
          bold: true,
          color: "1E1B4B",
          fontFace: "Helvetica"
        });

        // Thin Indigo Line separating head
        slide.addShape(pptx.shapes.RECTANGLE, {
          x: 0.8,
          y: 1.4,
          w: 11.7,
          h: 0.03,
          fill: { color: "6366F1" }
        });

        // Left accent block container
        slide.addShape(pptx.shapes.RECTANGLE, {
          x: 0.8,
          y: 1.8,
          w: 0.05,
          h: 4.2,
          fill: { color: "4F46E5" }
        });

        if (chunk.length > 0) {
          // Bullets formatting in pptxgenjs
          const textRuns = chunk.map((bullet) => ({
            text: bullet,
            options: {
              bullet: true,
              fontSize: 13,
              color: "4B5563",
              fontFace: "Helvetica",
              lineSpacing: 22,
              breakLine: true
            }
          }));

          slide.addText(textRuns, {
            x: 1.1,
            y: 1.8,
            w: 11.2,
            h: 4.2
          });
        } else {
          slide.addText("Conceptual breakdown being initialized. Access operational reports for secondary metrics.", {
            x: 1.1,
            y: 1.8,
            w: 11.2,
            h: 4.2,
            fontSize: 13,
            italic: true,
            color: "9CA3AF",
            fontFace: "Helvetica"
          });
        }

        // Slide footers
        slide.addText("CONFIDENTIAL ENTERPRISE DOCUMENT", {
          x: 0.8,
          y: 6.8,
          w: 5.0,
          h: 0.3,
          fontSize: 8.5,
          color: "94A3B8",
          fontFace: "Helvetica"
        });

        slide.addText(`Acumen AI • ${companyName}`, {
          x: 8.0,
          y: 6.8,
          w: 4.5,
          h: 0.3,
          fontSize: 8.5,
          align: "right",
          color: "94A3B8",
          fontFace: "Helvetica"
        });
      });
    });

    pptx.writeFile({ fileName: `${companyName.replace(/\s+/g, "_")}_Presentation.pptx` });
  };

  return (
    <div id="ai-document-builder" className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Parameter Form - Left (or top) col */}
      <div className="lg:col-span-5 bg-white border border-zinc-200 rounded-2xl p-6 shadow-xs flex flex-col justify-between h-fit gap-6">
        <div className="space-y-5">
          <div className="flex items-center gap-2 pb-3 border-b border-zinc-100">
            <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-md">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-semibold text-zinc-900 text-base">Corporate Blueprint Compiler</h3>
              <p className="text-xs text-zinc-500">Draft customized operational guidelines and summaries</p>
            </div>
          </div>

          {/* Form groups */}
          <div className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-zinc-600 mb-1">Company / Project Name</label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2 px-3 text-sm focus:bg-white focus:border-indigo-500 outline-none transition-all text-zinc-800"
                placeholder="e.g. Apex Biotech"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-600 mb-1">Industry / Sector</label>
                <input
                  type="text"
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2 px-3 text-sm focus:bg-white focus:border-indigo-500 outline-none transition-all text-zinc-800"
                  placeholder="e.g. CleanTech AI"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-600 mb-1">Operational Stage</label>
                <select
                  value={stage}
                  onChange={(e) => setStage(e.target.value)}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-2 text-sm focus:bg-white focus:border-indigo-500 outline-none transition-all text-zinc-800"
                >
                  <option value="Ideation">Ideation</option>
                  <option value="Early Seed">Early Seed</option>
                  <option value="Scaling / Series-A">Scaling / Growth</option>
                  <option value="Established">Established</option>
                </select>
              </div>
            </div>

            {/* Document select cards */}
            <div>
              <label className="block text-xs font-semibold text-zinc-600 mb-2">Select Target Document Blueprint</label>
              <div className="space-y-2">
                {DOC_TYPES.map((doc) => (
                  <button
                    key={doc.id}
                    onClick={() => setSelectedType(doc.id)}
                    className={`w-full text-left p-3 rounded-lg border text-sm transition-all focus:outline-none flex flex-col justify-start gap-1 cursor-pointer select-none ${
                      selectedType === doc.id
                        ? "border-indigo-600 bg-indigo-50/40 text-indigo-900"
                        : "border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700"
                    }`}
                  >
                    <span className="font-semibold">{doc.label}</span>
                    <span className="text-[11px] text-zinc-500 leading-normal">{doc.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Custom specification box */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-xs font-semibold text-zinc-600">Company Context & Focus Area (Optional)</label>
                <span className="text-[10px] text-zinc-400 font-mono">Highly customizable</span>
              </div>
              <textarea
                value={customDetails}
                onChange={(e) => setCustomDetails(e.target.value)}
                rows={3}
                className="w-full bg-zinc-50 border border-zinc-200 rounded-lg p-3 text-xs focus:bg-white focus:border-indigo-500 outline-none transition-all text-zinc-800 placeholder:text-zinc-400"
                placeholder="Mention primary competitors, unique core technological advantages, product pricing, or specific layout target..."
              />
            </div>
          </div>
        </div>

        {/* Generate Trigger */}
        <button
          onClick={handleCompileDocument}
          disabled={isCompiling}
          className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium text-sm flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-indigo-600/10 active:scale-98 transition-all disabled:opacity-50 disabled:pointer-events-none mt-4"
        >
          <Sparkles className="w-4.5 h-4.5" />
          {isCompiling ? "Compiling Corporate Manuscript..." : "Compile AI Document Blueprint"}
        </button>
      </div>

      {/* Compiler Output Console - Right col */}
      <div className="lg:col-span-7 bg-zinc-50 border border-zinc-200 rounded-2xl p-6 min-h-[460px] flex flex-col relative overflow-hidden shadow-xs">
        {/* Dynamic status indicators during load */}
        {isCompiling && (
          <div className="absolute inset-0 bg-white/95 backdrop-blur-xs flex flex-col items-center justify-center p-8 z-10">
            <div className="flex flex-col items-center max-w-sm space-y-4">
              <div className="p-3 bg-indigo-50 text-indigo-600 rounded-full animate-spin">
                <Sparkles className="w-8 h-8" />
              </div>
              <div className="text-center">
                <h4 className="font-display font-semibold text-zinc-900 text-base">Synthesizing Business Intelligence</h4>
                <p className="text-xs text-zinc-500 mt-1 font-mono animate-pulse">
                  Deploying Gemini-3.5-Flash to draft realistic, data-centric layouts...
                </p>
              </div>

              {/* Step indicator sequence mockup */}
              <div className="w-full bg-zinc-100 rounded-full h-1.5 overflow-hidden">
                <div className="bg-indigo-600 h-full animate-[shimmer_1.5s_infinite] w-2/3 rounded-full" />
              </div>

              <div className="text-left text-[11px] text-zinc-400 space-y-1 w-full border-t border-zinc-100 pt-4 font-mono">
                <p className="flex items-center gap-2 text-indigo-600">
                  <span className="w-1 px-1 bg-indigo-600 rounded-full h-1" /> Initializing model pipeline
                </p>
                <p className="flex items-center gap-2 text-indigo-600">
                  <span className="w-1 px-1 bg-indigo-600 rounded-full h-1 animate-ping" /> Analyzing operational stage ({stage})
                </p>
                <p className="flex items-center gap-2">
                  <span className="w-1 px-1 bg-zinc-300 rounded-full h-1" /> Generating structural headings & risk matrix
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Display completed manuscript */}
        {compiledDoc ? (
          <div className="flex flex-col h-full justify-between">
            {/* Header control strip */}
            <div className="flex items-center justify-between border-b border-zinc-200 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-zinc-500" />
                <span className="text-xs font-semibold text-zinc-700 font-mono">COMPILED MANUSCRIPT</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={handleCopy}
                  className="p-1 px-2.5 bg-white hover:bg-zinc-100 text-zinc-600 rounded-md border border-zinc-200 text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-700">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy MD</span>
                    </>
                  )}
                </button>

                <button
                  onClick={handleExportAsTxt}
                  className="p-1 px-2.5 bg-white hover:bg-zinc-100 text-zinc-600 rounded-md border border-zinc-200 text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <DownloadCloud className="w-3.5 h-3.5" />
                  <span>Download .md</span>
                </button>

                <button
                  onClick={handleExportAsPdf}
                  className="p-1 px-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors shadow-xs"
                >
                  <FileDown className="w-3.5 h-3.5" />
                  <span>Download PDF</span>
                </button>

                <button
                  onClick={handleExportAsPpt}
                  className="p-1 px-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-md text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors shadow-xs"
                >
                  <Presentation className="w-3.5 h-3.5" />
                  <span>Download PPT</span>
                </button>
              </div>
            </div>

            {/* Document contents block */}
            <div className="flex-1 overflow-y-auto pr-2 bg-white rounded-xl border border-zinc-200 p-6 shadow-inner text-sm text-zinc-800 leading-relaxed max-h-[500px]">
              <div className="space-y-4">
                {compiledDoc.split("\n\n").map((para, pi) => {
                  return (
                    <div key={pi}>
                      {para.split("\n").map((line, li) => {
                        const isMainHeader = line.trim().startsWith("# ");
                        const isSubHeader = line.trim().startsWith("## ");
                        const isSubSubHeader = line.trim().startsWith("### ");
                        const isBullet = line.trim().startsWith("- ") || line.trim().startsWith("* ") || line.trim().startsWith("• ");
                        
                        let lineStyle = "";
                        let textStr = line;
                        
                        if (isMainHeader) {
                          lineStyle = "text-2xl font-display font-bold text-zinc-900 border-b border-zinc-100 pb-2 mt-4 mb-2 block";
                          textStr = line.slice(2);
                        } else if (isSubHeader) {
                          lineStyle = "text-lg font-display font-semibold text-zinc-900 mt-4 mb-2 block";
                          textStr = line.slice(3);
                        } else if (isSubSubHeader) {
                          lineStyle = "text-sm font-display font-semibold text-zinc-800 mt-3 mb-1 block";
                          textStr = line.slice(4);
                        } else if (isBullet) {
                          lineStyle = "pl-5 list-disc relative before:content-['•'] before:absolute before:left-1.5 before:text-indigo-500 before:font-bold py-0.5";
                          textStr = line.replace(/^[-*•]\s+/, "");
                        }

                        // Regex check inline markdown elements (e.g. **bold**)
                        const textParts = textStr.split(/(\*\*.*?\*\*)/g);
                        const parsedStr = textParts.map((t, index) => {
                          if (t.startsWith("**") && t.endsWith("**")) {
                            return <strong key={index} className="font-semibold text-zinc-950">{t.slice(2, -2)}</strong>;
                          }
                          return t;
                        });

                        return (
                          <span key={li} className={`block ${lineStyle}`}>
                            {parsedStr}
                          </span>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-zinc-400">
            <div className="p-4 bg-zinc-100 rounded-full text-zinc-400 mb-3.5">
              <FileText className="w-10 h-10" />
            </div>
            <h4 className="font-display font-semibold text-zinc-700 text-sm mb-1">Preview Pane Idle</h4>
            <p className="text-xs text-zinc-500 max-w-sm leading-relaxed">
              Configure parameters on the left and select "Compile AI Document Blueprint" to synthesize full enterprise manuscripts instantly.
            </p>
            {errorWord && (
              <div className="mt-4 p-3 bg-red-50 border border-red-100 text-red-800 text-xs rounded-xl max-w-md text-left flex items-start gap-2">
                <Info className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold">Workflow exception:</span> {errorWord}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
