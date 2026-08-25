export type TransactionType = "debit" | "credit";
export type TransactionSource = "UPI" | "Card" | "Bank" | "Wallet" | string;
export type CategorizationSource = "merchant_rule" | "user_history" | "pattern" | "personal_transfer" | "unknown" | "manual";

export interface Transaction {
  id: string;
  date: string;
  description: string;
  rawDescription: string;
  amount: number;
  type: TransactionType;
  source: TransactionSource;
  recipientName: string | null;
  recipientIdentifier: string | null;
  category: string;
  confidence: number;
  categorizationSource: CategorizationSource;
  needsReview: boolean;
  userConfirmed: boolean;
  isRecurring: boolean;
}

export type Category = 
  | "Food & Dining"
  | "Groceries"
  | "Transport"
  | "Shopping"
  | "Subscriptions"
  | "Bills & Utilities"
  | "Rent & Housing"
  | "Health"
  | "Education"
  | "Entertainment"
  | "Personal Transfer"
  | "Loan Repayment"
  | "Gift"
  | "Income"
  | "Other"
  | "Unclassified";

export interface UserLabel {
  recipientIdentifier: string;
  category: string;
  customLabel?: string;
}

export interface Insight {
  id: string;
  title: string;
  description: string;
  value?: string;
  type: "positive" | "negative" | "neutral" | "warning";
  actionType?: "review" | "transactions";
}
