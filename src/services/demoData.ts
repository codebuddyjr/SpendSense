import type { Transaction, TransactionSource } from "../types";
import { categorizeTransaction, extractRecipientInfo } from "./categorizationEngine";

const generateId = () => Math.random().toString(36).substr(2, 9);

export function generateDemoData(): Transaction[] {
  const transactions: Transaction[] = [];
  const now = new Date();
  
  // Helper to get a date n days ago
  const daysAgo = (n: number) => {
    const d = new Date(now);
    d.setDate(d.getDate() - n);
    return d.toISOString();
  };

  const templates = [
    // Salary
    { desc: "NEFT/SALARY CREDIT/CORP", amount: 75000, type: "credit", source: "Bank", daysAgo: 2 },
    { desc: "NEFT/SALARY CREDIT/CORP", amount: 75000, type: "credit", source: "Bank", daysAgo: 32 },
    
    // Rent
    { desc: "UPI/LANDLORD/9876543210", amount: 18000, type: "debit", source: "UPI", daysAgo: 3 },
    { desc: "UPI/LANDLORD/9876543210", amount: 18000, type: "debit", source: "UPI", daysAgo: 33 },

    // Subscriptions
    { desc: "Netflix Subscription", amount: 649, type: "debit", source: "Card", daysAgo: 5 },
    { desc: "Netflix Subscription", amount: 649, type: "debit", source: "Card", daysAgo: 35 },
    { desc: "Spotify Premium", amount: 119, type: "debit", source: "Card", daysAgo: 10 },
    { desc: "Spotify Premium", amount: 119, type: "debit", source: "Card", daysAgo: 40 },
    { desc: "Google One", amount: 130, type: "debit", source: "Card", daysAgo: 15 },
    { desc: "Google One", amount: 130, type: "debit", source: "Card", daysAgo: 45 },

    // Utilities
    { desc: "Airtel Prepaid", amount: 499, type: "debit", source: "UPI", daysAgo: 8 },
    { desc: "Airtel Prepaid", amount: 499, type: "debit", source: "UPI", daysAgo: 38 },
    { desc: "BESCOM Electricity", amount: 1250, type: "debit", source: "UPI", daysAgo: 12 },
    { desc: "BESCOM Electricity", amount: 1100, type: "debit", source: "UPI", daysAgo: 42 },

    // Groceries
    { desc: "Blinkit", amount: 450, type: "debit", source: "UPI", daysAgo: 1 },
    { desc: "Blinkit", amount: 320, type: "debit", source: "UPI", daysAgo: 4 },
    { desc: "Zepto", amount: 560, type: "debit", source: "UPI", daysAgo: 7 },
    { desc: "Instamart", amount: 890, type: "debit", source: "UPI", daysAgo: 11 },
    { desc: "BigBasket", amount: 1400, type: "debit", source: "Card", daysAgo: 18 },
    { desc: "BigBasket", amount: 1200, type: "debit", source: "Card", daysAgo: 39 },

    // Food (High in current month to show 25% increase)
    { desc: "UPI/SWIGGY/123", amount: 420, type: "debit", source: "UPI", daysAgo: 2 },
    { desc: "UPI/ZOMATO/456", amount: 610, type: "debit", source: "UPI", daysAgo: 5 },
    { desc: "UPI/SWIGGY/789", amount: 350, type: "debit", source: "UPI", daysAgo: 9 },
    { desc: "Dominos Pizza", amount: 850, type: "debit", source: "Card", daysAgo: 14 },
    { desc: "Starbucks Coffee", amount: 450, type: "debit", source: "Card", daysAgo: 16 },
    // Previous month food (Lower)
    { desc: "UPI/SWIGGY/123", amount: 300, type: "debit", source: "UPI", daysAgo: 34 },
    { desc: "UPI/ZOMATO/456", amount: 400, type: "debit", source: "UPI", daysAgo: 41 },
    { desc: "Dominos Pizza", amount: 600, type: "debit", source: "Card", daysAgo: 48 },

    // Transport
    { desc: "Uber Trip", amount: 320, type: "debit", source: "UPI", daysAgo: 3 },
    { desc: "Ola Cabs", amount: 250, type: "debit", source: "UPI", daysAgo: 8 },
    { desc: "Metro Recharge", amount: 500, type: "debit", source: "Card", daysAgo: 13 },
    { desc: "Indian Oil", amount: 2000, type: "debit", source: "Card", daysAgo: 20 },
    { desc: "Indian Oil", amount: 1500, type: "debit", source: "Card", daysAgo: 50 },

    // Shopping (Including large transaction)
    { desc: "Amazon India", amount: 1899, type: "debit", source: "Card", daysAgo: 6 },
    { desc: "Flipkart", amount: 4500, type: "debit", source: "Card", daysAgo: 17 },
    { desc: "Apple Store - Large Purchase", amount: 65000, type: "debit", source: "Card", daysAgo: 25 }, // Large transaction

    // Ambiguous/Personal Transfers
    { desc: "UPI/RAHUL123/9876543210", amount: 2000, type: "debit", source: "UPI", daysAgo: 4 },
    { desc: "UPI/PRIYA@OKAXIS/REF", amount: 1500, type: "debit", source: "UPI", daysAgo: 7 },
    { desc: "UPI/ANKIT/123", amount: 500, type: "debit", source: "UPI", daysAgo: 10 },
    { desc: "UPI/9876543210@YBL/XYZ", amount: 1200, type: "debit", source: "UPI", daysAgo: 14 },
    { desc: "UPI/UNKNOWN/REF999", amount: 800, type: "debit", source: "UPI", daysAgo: 22 },

    // Refunds / Cashback
    { desc: "Amazon Refund", amount: 499, type: "credit", source: "Bank", daysAgo: 9 },
    { desc: "UPI/CRED CASHBACK", amount: 50, type: "credit", source: "UPI", daysAgo: 12 },

    // Small UPI Expenses
    { desc: "UPI/CHAI WALA", amount: 20, type: "debit", source: "UPI", daysAgo: 1 },
    { desc: "UPI/SNACKS", amount: 50, type: "debit", source: "UPI", daysAgo: 2 },
    { desc: "UPI/LOCAL STORE", amount: 150, type: "debit", source: "UPI", daysAgo: 3 },
    { desc: "UPI/CHAI WALA", amount: 30, type: "debit", source: "UPI", daysAgo: 4 },
  ];

  templates.forEach(t => {
    const { name, identifier } = extractRecipientInfo(t.desc);
    const { category, confidence, source, needsReview } = categorizeTransaction(t.desc, t.type, t.amount, [], t.desc);
    
    transactions.push({
      id: generateId(),
      date: daysAgo(t.daysAgo),
      description: name || t.desc,
      rawDescription: t.desc,
      amount: t.amount,
      type: t.type as any,
      source: t.source as TransactionSource,
      recipientName: name,
      recipientIdentifier: identifier,
      category: category,
      confidence: confidence,
      categorizationSource: source,
      needsReview: needsReview,
      userConfirmed: false,
      isRecurring: false
    });
  });

  return transactions;
}
