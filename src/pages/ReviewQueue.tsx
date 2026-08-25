import React, { useState } from "react";
import { useAppContext } from "../context/AppContext";
import { Card, CardContent, CardHeader, CardTitle, Button, Badge } from "../components/ui";
import { formatCurrency, formatDate } from "../lib/format";
import { CheckCircle2, AlertCircle, ChevronRight, Sparkles } from "lucide-react";
import type { Category } from "../types";

const QUICK_CATEGORIES: Category[] = [
  "Food & Dining",
  "Groceries",
  "Transport",
  "Shopping",
  "Rent & Housing",
  "Personal Transfer",
  "Bills & Utilities",
  "Other"
];

export const ReviewQueue: React.FC = () => {
  const { transactions, updateTransactionCategory } = useAppContext();
  
  const reviewItems = transactions.filter(t => t.needsReview).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const [rememberRecipient, setRememberRecipient] = useState(false);

  if (reviewItems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] text-center space-y-5 animate-fade-in">
        <div className="relative">
          <div className="w-20 h-20 rounded-2xl bg-emerald-500/15 flex items-center justify-center">
            <CheckCircle2 className="w-10 h-10 text-emerald-400" />
          </div>
          <div className="absolute -inset-4 rounded-3xl bg-emerald-500/8 blur-2xl animate-pulse-glow" />
        </div>
        <h2 className="text-2xl font-bold text-foreground">Everything is categorized</h2>
        <p className="text-muted-foreground max-w-md">Great job staying on top of your spending! There are no transactions needing review right now.</p>
      </div>
    );
  }

  const currentItem = reviewItems[currentIndex];
  const progress = `${currentIndex + 1} of ${reviewItems.length}`;

  const handleCategorize = (category: string) => {
    updateTransactionCategory(currentItem.id, category, rememberRecipient);
    
    // Move to next item or stay if last
    if (currentIndex < reviewItems.length - 1) {
      // The current index doesn't need to increment if the array itself will shrink on next render
      // But actually the reviewItems is derived from transactions. 
      // So if we update it, it loses needsReview and disappears from the array.
      // So index 0 will become the next item automatically.
      setCurrentIndex(0);
      setRememberRecipient(false);
    }
  };

  const handleSkip = () => {
    if (currentIndex < reviewItems.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      setCurrentIndex(0);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 page-enter">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Review Queue</h1>
          <p className="text-muted-foreground mt-1">{reviewItems.length} transactions needing your input</p>
        </div>
        <Badge variant="outline" className="px-3 py-1.5 font-medium text-sm">
          {progress}
        </Badge>
      </div>

      {/* Progress Bar */}
      <div className="h-1.5 rounded-full bg-muted/40 overflow-hidden">
        <div 
          className="h-full gradient-primary rounded-full transition-all duration-500 ease-out shadow-lg shadow-emerald-500/20"
          style={{ width: `${((currentIndex + 1) / reviewItems.length) * 100}%` }}
        />
      </div>

      <Card className="border-amber-500/20 glow-amber overflow-hidden">
        {/* Gradient Header */}
        <div className="bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border-b border-amber-500/10 p-6">
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-2xl mb-1.5">{currentItem.description || "Unknown Recipient"}</CardTitle>
              <div className="text-sm text-muted-foreground space-x-2">
                <span>{formatDate(currentItem.date)}</span>
                <span>•</span>
                <span>{currentItem.source}</span>
              </div>
            </div>
            <div className="text-2xl font-bold text-foreground tabular-nums">
              {formatCurrency(currentItem.amount)}
            </div>
          </div>
        </div>
        
        <CardContent className="pt-6 space-y-6">
          {/* Raw Description Panel */}
          <div className="glass-surface p-4 rounded-xl">
            <h4 className="text-xs font-semibold uppercase text-muted-foreground mb-2 tracking-wider">Original Description</h4>
            <p className="font-mono text-sm break-all text-foreground/80">{currentItem.rawDescription}</p>
            
            <div className="mt-4 flex items-start gap-2 text-sm text-amber-400">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <p>
                {currentItem.categorizationSource === "personal_transfer" 
                  ? "This looks like a transfer to a person. What was it for?"
                  : "We couldn't reliably identify a merchant for this transaction."}
              </p>
            </div>
          </div>

          {/* Category Buttons */}
          <div>
            <h4 className="text-sm font-medium mb-3 text-foreground flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" />
              What was this payment for?
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {QUICK_CATEGORIES.map(cat => (
                <Button 
                  key={cat} 
                  variant="outline" 
                  className="h-auto py-3 px-2 flex-col gap-1 hover:gradient-primary hover:text-white hover:border-transparent hover:shadow-lg hover:shadow-emerald-500/15 transition-all duration-200"
                  onClick={() => handleCategorize(cat)}
                >
                  <span className="text-xs text-center leading-tight">{cat}</span>
                </Button>
              ))}
            </div>
          </div>

          {/* Remember Checkbox */}
          {(currentItem.recipientIdentifier || currentItem.recipientName) && (
            <div className="flex items-center space-x-2.5 pt-2">
              <input 
                type="checkbox" 
                id="remember" 
                checked={rememberRecipient}
                onChange={(e) => setRememberRecipient(e.target.checked)}
                className="rounded border-border bg-muted/30 text-primary focus:ring-primary w-4 h-4 accent-emerald-500"
              />
              <label htmlFor="remember" className="text-sm font-medium leading-none cursor-pointer text-muted-foreground hover:text-foreground transition-colors">
                Remember this for future transactions to {currentItem.recipientName || currentItem.recipientIdentifier}
              </label>
            </div>
          )}

          {/* Footer Actions */}
          <div className="pt-4 border-t border-border/30 flex justify-end">
            <Button variant="ghost" onClick={handleSkip} className="gap-1">
              Skip for now <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
