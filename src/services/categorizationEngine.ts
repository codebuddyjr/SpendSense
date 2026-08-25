import type { Transaction, Category, UserLabel, CategorizationSource } from "../types";

const MERCHANT_KEYWORDS: Record<Category, string[]> = {
  "Food & Dining": ["swiggy", "zomato", "restaurant", "cafe", "coffee", "dominos", "pizza", "kfc", "mcdonalds", "burger", "bakery"],
  "Groceries": ["blinkit", "zepto", "instamart", "bigbasket", "dmart", "reliance fresh", "grocery", "supermarket"],
  "Transport": ["uber", "ola", "rapido", "metro", "irctc", "fuel", "petrol", "diesel", "indian oil", "hpcl", "bpcl"],
  "Shopping": ["amazon", "flipkart", "myntra", "ajio", "meesho", "tata cliq", "nykaa"],
  "Subscriptions": ["netflix", "spotify", "hotstar", "prime", "youtube premium", "apple", "google one", "jiohotstar"],
  "Bills & Utilities": ["airtel", "jio", "vodafone", "vi", "electricity", "bescom", "water bill", "gas bill", "broadband", "wifi"],
  "Rent & Housing": ["rent", "landlord", "house rent", "housing", "apartment"],
  "Health": ["pharmacy", "apollo", "practo", "hospital", "clinic", "medplus", "1mg"],
  "Education": ["udemy", "coursera", "college", "school", "fee", "tuition"],
  "Entertainment": ["bookmyshow", "pvr", "inox", "gaming", "steam"],
  "Income": ["salary", "payroll", "stipend", "refund", "cashback"],
  "Personal Transfer": [],
  "Loan Repayment": [],
  "Gift": [],
  "Other": [],
  "Unclassified": [],
};

const UPI_VPA_REGEX = /@[a-zA-Z0-9]+/;
const PHONE_NUMBER_REGEX = /\b[6-9]\d{9}\b/;

export function extractRecipientInfo(rawDescription: string): { name: string | null, identifier: string | null } {
  let name: string | null = null;
  let identifier: string | null = null;

  const desc = rawDescription.toUpperCase();

  // Try extracting from standard UPI format: UPI/NAME/ID
  if (desc.startsWith("UPI/")) {
    const parts = desc.split("/");
    if (parts.length >= 3) {
      name = parts[1]; // the name part
      if (name.includes("@")) {
        identifier = name.toLowerCase();
      }
    }
  }

  // Look for VPA
  const vpaMatch = rawDescription.match(/[a-zA-Z0-9.\-_]+@[a-zA-Z]+/);
  if (vpaMatch) {
    identifier = vpaMatch[0].toLowerCase();
    if (!name) name = identifier.split("@")[0];
  }

  return { 
    name: name ? name.replace(/[^a-zA-Z0-9 ]/g, " ").trim() : null, 
    identifier 
  };
}

export function categorizeTransaction(
  desc: string,
  type: string,
  amount: number,
  userLabels: UserLabel[],
  rawDescription: string
): { category: Category; confidence: number; source: CategorizationSource; needsReview: boolean } {
  const lowerDesc = desc.toLowerCase();
  const lowerRaw = rawDescription.toLowerCase();

  // 1. Income
  if (type === "credit") {
    const isIncome = MERCHANT_KEYWORDS["Income"].some(k => lowerDesc.includes(k) || lowerRaw.includes(k));
    if (isIncome) {
      return { category: "Income", confidence: 0.98, source: "merchant_rule", needsReview: false };
    }
  }

  // Extract recipient info for matching
  const { name, identifier } = extractRecipientInfo(rawDescription);
  
  // 2. User history
  if (identifier || name) {
    const matchedLabel = userLabels.find(
      l => (identifier && l.recipientIdentifier === identifier) || 
           (name && l.recipientIdentifier.toLowerCase() === name.toLowerCase())
    );
    if (matchedLabel) {
      return { category: matchedLabel.category as Category, confidence: 0.95, source: "user_history", needsReview: false };
    }
  }

  // 3. Merchant keywords
  for (const [category, keywords] of Object.entries(MERCHANT_KEYWORDS)) {
    if (category === "Income" || category === "Rent & Housing") continue; // Handled separately
    
    if (keywords.some(k => lowerDesc.includes(k) || lowerRaw.includes(k) || (name && name.toLowerCase().includes(k)))) {
      return { category: category as Category, confidence: 0.95, source: "merchant_rule", needsReview: false };
    }
  }

  // 4. Rent & Housing
  if (MERCHANT_KEYWORDS["Rent & Housing"].some(k => lowerDesc.includes(k) || lowerRaw.includes(k))) {
    return { category: "Rent & Housing", confidence: 0.90, source: "merchant_rule", needsReview: false };
  }

  // 5. Personal Transfer / Ambiguous
  const isPersonalUpi = lowerDesc.includes("upi") && 
    (UPI_VPA_REGEX.test(lowerRaw) || PHONE_NUMBER_REGEX.test(lowerRaw) || (name && name.length > 0));

  if (isPersonalUpi) {
    return { category: "Personal Transfer", confidence: 0.65, source: "personal_transfer", needsReview: true };
  }

  // 6. Unknown
  return { category: "Unclassified", confidence: 0.20, source: "unknown", needsReview: true };
}
