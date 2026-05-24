export interface ChatMessage {
  id: string;
  role: "user" | "model";
  content: string;
  timestamp: string;
}

export interface FinancialInputs {
  companyName: string;
  initialCash: number;
  monthlyRevenue: number;
  monthlyExpenses: number;
  growthRate: number; // monthly compounded growth rate in %
  timelineMonths: number; // 6, 12, 18, 24
}

export interface ProjectionStep {
  month: number;
  monthName: string;
  revenue: number;
  expenses: number;
  burnRate: number;
  cashEnding: number;
}

export interface Competitor {
  id: string;
  name: string;
  advantage: string;
  vulnerability: string;
  marketShare: string;
}

export interface SwotMatrix {
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
}

export interface BusinessProfile {
  companyName: string;
  industry: string;
  stage: string; // Ideation, Early Seed, Scaling, Established
  customContext: string;
}

export interface DocumentDraft {
  id: string;
  title: string;
  docType: string;
  content: string;
  createdAt: string;
}
