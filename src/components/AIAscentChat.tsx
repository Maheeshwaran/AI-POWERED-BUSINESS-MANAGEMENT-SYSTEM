import React, { useState, useRef, useEffect } from "react";
import { ChatMessage } from "../types";
import { Send, Bot, User, Trash2, Copy, Sparkles, AlertCircle, Check } from "lucide-react";

interface AIAscentChatProps {
  companyProfile: {
    companyName: string;
    industry: string;
    stage: string;
  };
}

const PRESET_CHIPS = [
  { label: "Analyze target market", prompt: "Conduct a high-level target market analysis and user persona profile for our company." },
  { label: "Growth-hacking ideas", prompt: "Give me 5 creative, low-budget growth hacking ideas to acquire our first 1,000 customers." },
  { label: "Fundraising suggestions", prompt: "What is the best fundraising strategy (VC, Angel, bootstrap, grant) for our current seed profile?" },
  { label: "Operations risk assessment", prompt: "Identify the top 3 potential operational risks in our sector and how to build redundances." },
];

export default function AIAscentChat({ companyProfile }: AIAscentChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMsg, setInputMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messageEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll when messages update
  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // Insert welcome message on load
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          id: "welcome-id",
          role: "model",
          content: `Welcome to the Executive Suite. I'm your AI Business Consultant configured for **${companyProfile.companyName || "your enterprise"}** (${companyProfile.industry || "General Industry"}, ${companyProfile.stage} stage).\n\nAsk me specialized corporate guidance, pitch preparation advice, market penetration suggestions, or choose one of the rapid strategy blueprints below.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        }
      ]);
    }
  }, [companyProfile]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    setErrorText(null);
    const userMsgId = Date.now().toString();
    const newUserMessage: ChatMessage = {
      id: userMsgId,
      role: "user",
      content: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, newUserMessage]);
    setInputMsg("");
    setIsLoading(true);

    try {
      // Build brief context from history for coherent multi-turn feel
      const historyContext = messages.slice(-6).map((m) => ({
        role: m.role,
        content: m.content
      }));

      const res = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend,
          history: historyContext
        })
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || `Server responded with status code ${res.status}`);
      }

      const data = await res.json();
      const assistantMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "model",
        content: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      console.error(err);
      setErrorText(err.message || "Unable to establish secure connection with strategy mainframe.");
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const clearChat = () => {
    if (confirm("Reset current intelligence briefing and start a new advisory board?")) {
      setMessages([
        {
          id: "welcome-id-reset",
          role: "model",
          content: "Consulting terminal reset. State your task or request a specialized operational study.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        }
      ]);
      setErrorText(null);
    }
  };

  return (
    <div id="ai-chat-console" className="flex flex-col h-[600px] bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-sm">
      {/* Header bar */}
      <div className="px-6 py-4 border-b border-zinc-100 bg-zinc-50 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-gradient-to-tr from-indigo-600 to-violet-600 text-white rounded-lg shadow-sm">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-semibold text-zinc-900 text-base">Strategy Advisory Board</h3>
            <p className="text-xs text-zinc-500 font-mono">Model state: Active • Powered by Gemini</p>
          </div>
        </div>
        
        <button
          onClick={clearChat}
          className="p-1 px-2 text-xs text-zinc-500 hover:text-red-600 hover:bg-zinc-100 rounded flex items-center gap-1.5 transition-colors font-medium border border-zinc-200"
          title="Reset consultation matrix"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Reset Chat
        </button>
      </div>

      {/* Chat History bubble block */}
      <div className="flex-1 overflow-y-auto p-6 space-y-5 bg-zinc-50/50">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-3.5 max-w-[85%] ${
              msg.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
            }`}
          >
            {/* Avatar block */}
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 shadow-sm ${
                msg.role === "user"
                  ? "bg-zinc-800 text-white"
                  : "bg-indigo-50 text-indigo-700 border border-indigo-100"
              }`}
            >
              {msg.role === "user" ? (
                <User className="w-4.5 h-4.5" />
              ) : (
                <Bot className="w-4.5 h-4.5" />
              )}
            </div>

            {/* Bubble contents */}
            <div className={`space-y-1 ${msg.role === "user" ? "text-right" : ""}`}>
              <div
                className={`p-4 rounded-2xl text-sm leading-relaxed relative group shadow-xs ${
                  msg.role === "user"
                    ? "bg-zinc-800 text-zinc-50 rounded-tr-none"
                    : "bg-white text-zinc-800 border border-zinc-200 rounded-tl-none"
                }`}
              >
                {/* Text render with paragraph parsing */}
                <div className="whitespace-pre-wrap text-left break-words">
                  {msg.content.split("\n\n").map((para, pi) => {
                    // Check for lists or lines
                    return (
                      <p key={pi} className={`${pi > 0 ? "mt-2.5" : ""}`}>
                        {para.split("\n").map((line, li) => {
                          const isBulletStr = line.trim().startsWith("- ") || line.trim().startsWith("* ") || line.trim().startsWith("• ");
                          const isBoldHeader = line.trim().startsWith("### ") || line.trim().startsWith("## ");
                          
                          let lineClass = "";
                          let cleanText = line;
                          if (isBulletStr) {
                            lineClass = "pl-4 py-0.5 list-disc relative before:content-['•'] before:absolute before:left-0 before:text-indigo-500 before:font-bold";
                            cleanText = line.replace(/^[-*•]\s+/, "");
                          } else if (isBoldHeader) {
                            lineClass = "font-display font-semibold text-zinc-900 mt-2 mb-1 block " + (line.trim().startsWith("## ") ? "text-base" : "text-sm");
                            cleanText = line.replace(/^#{2,3}\s+/, "");
                          }

                          // Regex parse markdown **bold**
                          const parts = cleanText.split(/(\*\*.*?\*\*)/g);
                          const parsedContent = parts.map((part, ptIdx) => {
                            if (part.startsWith("**") && part.endsWith("**")) {
                              return <strong key={ptIdx} className="font-semibold text-zinc-900 dark:text-zinc-50">{part.slice(2, -2)}</strong>;
                            }
                            return part;
                          });

                          return (
                            <span key={li} className={`block ${lineClass}`}>
                              {parsedContent}
                            </span>
                          );
                        })}
                      </p>
                    );
                  })}
                </div>

                {/* Floating controls for bubble */}
                <div
                  className={`absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-white/90 backdrop-blur-xs rounded-md border border-zinc-200 p-1 flex items-center gap-1 shadow-sm ${
                    msg.role === "user" ? "-left-12 right-auto" : ""
                  }`}
                >
                  <button
                    onClick={() => copyToClipboard(msg.content, msg.id)}
                    className="p-1 hover:bg-zinc-100 text-zinc-500 hover:text-zinc-800 rounded transition-colors"
                    title="Copy statement"
                  >
                    {copiedId === msg.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Timestamp layout */}
              <span className="text-[10px] text-zinc-400 font-mono block px-1">
                {msg.timestamp}
              </span>
            </div>
          </div>
        ))}

        {/* Loading / Analytical indicator */}
        {isLoading && (
          <div className="flex gap-3.5 max-w-[85%] mr-auto">
            <div className="w-9 h-9 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center animate-pulse">
              <Bot className="w-4.5 h-4.5 text-indigo-600" />
            </div>
            <div className="bg-white border border-zinc-200 p-4 rounded-2xl rounded-tl-none shadow-xs space-y-2">
              <div className="flex items-center gap-2">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
                <span className="text-xs text-zinc-500 font-mono">Synthesizing macro Strategy...</span>
              </div>
            </div>
          </div>
        )}

        {/* Floating error toast element */}
        {errorText && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2.5 text-red-800 text-sm max-w-full">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold">Consultation pipeline error</p>
              <p className="text-red-700 mt-0.5">{errorText}</p>
            </div>
          </div>
        )}

        <div ref={messageEndRef} />
      </div>

      {/* Preset Strategy chips */}
      <div className="px-6 py-3 bg-zinc-50 border-t border-zinc-100 overflow-x-auto flex items-center gap-2 scrollbar-none shrink-0">
        <span className="text-[10px] uppercase tracking-wider text-zinc-400 font-mono shrink-0 mr-1 flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-indigo-500" />
          Quick Study:
        </span>
        {PRESET_CHIPS.map((chip, i) => (
          <button
            key={i}
            onClick={() => handleSendMessage(chip.prompt)}
            disabled={isLoading}
            className="px-3 py-1 bg-white hover:bg-indigo-50 text-indigo-700 border border-zinc-200 hover:border-indigo-200 rounded-full text-xs font-medium shrink-0 transition-colors duration-150 shadow-xs cursor-pointer select-none disabled:opacity-60 disabled:pointer-events-none"
          >
            {chip.label}
          </button>
        ))}
      </div>

      {/* Input control block */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage(inputMsg);
        }}
        className="p-4 bg-white border-t border-zinc-100 flex items-center gap-3 shrink-0"
      >
        <input
          type="text"
          value={inputMsg}
          onChange={(e) => setInputMsg(e.target.value)}
          disabled={isLoading}
          placeholder="Inquire about growth levers, operational redundancies, or market plans..."
          className="flex-1 bg-zinc-50 border border-zinc-200 focus:border-indigo-500 focus:bg-white text-sm rounded-xl py-3 px-4 outline-none transition-all placeholder:text-zinc-400 text-zinc-800 disabled:opacity-65"
        />
        <button
          type="submit"
          disabled={!inputMsg.trim() || isLoading}
          className="p-3 bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl active:scale-95 transition-all shadow-md shrink-0 disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
        >
          <Send className="w-4.5 h-4.5" />
        </button>
      </form>
    </div>
  );
}
