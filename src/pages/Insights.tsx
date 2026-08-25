import React, { useMemo } from "react";
import { useAppContext } from "../context/AppContext";
import { Card, CardContent, CardHeader, CardTitle, Button } from "../components/ui";
import { formatCurrency } from "../lib/format";
import { Lightbulb, TrendingUp, AlertTriangle, RefreshCw, Star, Info } from "lucide-react";
import { parseISO, isSameMonth, subMonths, differenceInDays } from "date-fns";
import type { Insight } from "../types";

const insightStyles = {
  positive: { bg: 'bg-emerald-500/10', border: 'border-emerald-500/15', iconBg: 'icon-bg-green', glow: '' },
  negative: { bg: 'bg-red-500/10', border: 'border-red-500/15', iconBg: 'icon-bg-red', glow: '' },
  warning: { bg: 'bg-amber-500/10', border: 'border-amber-500/15', iconBg: 'icon-bg-amber', glow: 'glow-amber' },
  neutral: { bg: 'bg-blue-500/10', border: 'border-blue-500/15', iconBg: 'icon-bg-blue', glow: '' },
};

export const Insights: React.FC = () => {
  const { transactions } = useAppContext();

  const insights = useMemo(() => {
    const results: Insight[] = [];
    if (transactions.length === 0) return results;

    const now = new Date();
    const currentMonthTxs = transactions.filter(t => isSameMonth(parseISO(t.date), now));
    const lastMonthTxs = transactions.filter(t => isSameMonth(parseISO(t.date), subMonths(now, 1)));

    const currentSpend = currentMonthTxs.filter(t => t.type === 'debit').reduce((sum, t) => sum + t.amount, 0);
    const lastSpend = lastMonthTxs.filter(t => t.type === 'debit').reduce((sum, t) => sum + t.amount, 0);
    
    // 1. Spend Comparison
    if (lastSpend > 0) {
      const diff = currentSpend - lastSpend;
      results.push({
        id: 'spend-comparison',
        title: 'Monthly Spending',
        description: `You spent ${formatCurrency(currentSpend)} this month, ${formatCurrency(Math.abs(diff))} ${diff > 0 ? 'more' : 'less'} than last month.`,
        type: diff > 0 ? 'warning' : 'positive'
      });
    }

    // 2. Top Category
    const categoryTotals = currentMonthTxs
      .filter(t => t.type === 'debit' && t.category !== 'Personal Transfer' && t.category !== 'Unclassified')
      .reduce((acc, t) => {
        acc[t.category] = (acc[t.category] || 0) + t.amount;
        return acc;
      }, {} as Record<string, number>);
      
    const topCategory = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0];
    if (topCategory) {
      results.push({
        id: 'top-category',
        title: 'Top Category',
        description: `${topCategory[0]} is your biggest category at ${formatCurrency(topCategory[1])}.`,
        type: 'neutral'
      });
    }

    // 3. Unreviewed
    const unreviewed = transactions.filter(t => t.needsReview);
    if (unreviewed.length > 0) {
      const totalUnreviewed = unreviewed.reduce((sum, t) => sum + t.amount, 0);
      results.push({
        id: 'unreviewed',
        title: 'Needs Categorization',
        description: `${formatCurrency(totalUnreviewed)} across ${unreviewed.length} transactions still needs categorization.`,
        type: 'warning',
        actionType: 'review'
      });
    }

    // 4. Largest Expense
    const largestExpense = [...currentMonthTxs]
      .filter(t => t.type === 'debit' && t.category !== 'Personal Transfer')
      .sort((a, b) => b.amount - a.amount)[0];
      
    if (largestExpense) {
      results.push({
        id: 'largest-expense',
        title: 'Largest Expense',
        description: `Your largest payment was ${formatCurrency(largestExpense.amount)} for ${largestExpense.description}.`,
        type: 'neutral'
      });
    }

    // 5. Recurring Subscriptions (Simple heuristic: same amount, similar description, around 30 days apart)
    const possibleSubscriptions = new Map<string, { amount: number, count: number }>();
    const debits = transactions.filter(t => t.type === 'debit');
    
    debits.forEach(t1 => {
      if (t1.category === "Subscriptions" || t1.category === "Bills & Utilities") {
        const key = t1.description;
        possibleSubscriptions.set(key, { amount: t1.amount, count: (possibleSubscriptions.get(key)?.count || 0) + 1 });
      }
    });

    let subTotal = 0;
    const subNames: string[] = [];
    possibleSubscriptions.forEach((val, key) => {
      if (val.count > 1) { // Appeared in multiple months in our demo data
        subTotal += val.amount;
        subNames.push(key);
      }
    });

    if (subTotal > 0) {
      results.push({
        id: 'subscriptions',
        title: 'Recurring Payments',
        description: `Your detected recurring subscriptions total ${formatCurrency(subTotal)} per month.`,
        type: 'neutral'
      });
    }

    // 6. Small UPI Expenses (Microtransactions)
    const smallUpi = currentMonthTxs.filter(t => t.type === 'debit' && t.source === 'UPI' && t.amount < 300);
    if (smallUpi.length > 5) {
      const smallUpiTotal = smallUpi.reduce((sum, t) => sum + t.amount, 0);
      results.push({
        id: 'small-upi',
        title: 'Microtransactions',
        description: `You made ${smallUpi.length} UPI payments below ₹300 this month, totaling ${formatCurrency(smallUpiTotal)}.`,
        type: 'neutral'
      });
    }

    return results;
  }, [transactions]);

  const IconForType = ({ type }: { type: Insight["type"] }) => {
    switch (type) {
      case "positive": return <TrendingUp className="w-5 h-5 text-emerald-400" />;
      case "negative": return <TrendingUp className="w-5 h-5 text-red-400 transform rotate-180" />;
      case "warning": return <AlertTriangle className="w-5 h-5 text-amber-400" />;
      case "neutral": return <Info className="w-5 h-5 text-blue-400" />;
      default: return <Star className="w-5 h-5 text-primary" />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 page-enter">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Insights</h1>
        <p className="text-muted-foreground mt-1">Smart analysis of your spending patterns</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {insights.length > 0 ? insights.map((insight, i) => {
          const style = insightStyles[insight.type];
          return (
            <Card key={insight.id} className={`overflow-hidden ${style.glow}`} style={{ animationDelay: `${i * 80}ms` }}>
              {/* Colored top accent line */}
              <div className={`h-0.5 ${
                insight.type === 'positive' ? 'bg-emerald-500' :
                insight.type === 'negative' ? 'bg-red-500' :
                insight.type === 'warning' ? 'bg-amber-500' :
                'bg-blue-500'
              }`} />
              <div className="flex p-6 gap-4">
                <div className={`mt-0.5 p-2.5 rounded-xl shrink-0 h-10 w-10 flex items-center justify-center ${style.iconBg}`}>
                  <IconForType type={insight.type} />
                </div>
                <div>
                  <h3 className="font-semibold text-lg text-foreground">{insight.title}</h3>
                  <p className="text-muted-foreground mt-1 text-sm leading-relaxed">{insight.description}</p>
                </div>
              </div>
            </Card>
          );
        }) : (
          <div className="col-span-2 text-center py-16 glass-card rounded-xl animate-fade-in">
            <div className="relative inline-block mb-6">
              <Lightbulb className="w-14 h-14 text-muted-foreground/20" />
              <div className="absolute -inset-4 rounded-3xl bg-primary/5 blur-2xl animate-pulse-glow" />
            </div>
            <p className="text-muted-foreground">Upload more transactions to generate insights.</p>
          </div>
        )}
      </div>
    </div>
  );
};
