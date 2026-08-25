import React, { useState, useMemo } from "react";
import { cn } from "../lib/utils";
import { useAppContext } from "../context/AppContext";
import { Card, Button, Badge } from "../components/ui";
import { formatCurrency, formatDate } from "../lib/format";
import { Search, Filter, AlertCircle, ArrowDown, ArrowUp } from "lucide-react";
import type { Transaction } from "../types";

export const Transactions: React.FC = () => {
  const { transactions } = useAppContext();
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<"all" | "debit" | "credit">("all");
  const [filterReview, setFilterReview] = useState<"all" | "needs_review" | "reviewed">("all");
  const [sortBy, setSortBy] = useState<"date_desc" | "date_asc" | "amount_desc" | "amount_asc">("date_desc");

  const filteredAndSorted = useMemo(() => {
    let result = [...transactions];

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(t => 
        t.description.toLowerCase().includes(q) || 
        t.rawDescription.toLowerCase().includes(q) ||
        (t.recipientName && t.recipientName.toLowerCase().includes(q))
      );
    }

    if (filterType !== "all") {
      result = result.filter(t => t.type === filterType);
    }

    if (filterReview === "needs_review") {
      result = result.filter(t => t.needsReview);
    } else if (filterReview === "reviewed") {
      result = result.filter(t => !t.needsReview);
    }

    result.sort((a, b) => {
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();
      
      switch (sortBy) {
        case "date_desc": return dateB - dateA;
        case "date_asc": return dateA - dateB;
        case "amount_desc": return b.amount - a.amount;
        case "amount_asc": return a.amount - b.amount;
        default: return 0;
      }
    });

    return result;
  }, [transactions, search, filterType, filterReview, sortBy]);

  return (
    <div className="space-y-6 max-w-5xl mx-auto page-enter">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Transactions</h1>
          <p className="text-muted-foreground text-sm mt-1">{transactions.length} total transactions</p>
        </div>
        
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input 
            type="text" 
            placeholder="Search transactions..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 glass-input rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary/40 transition-all"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-3 items-center glass-surface p-4 rounded-xl">
        <Filter className="w-4 h-4 text-muted-foreground ml-1" />
        <span className="text-sm text-muted-foreground mr-2">Filters:</span>
        
        <select 
          className="text-sm rounded-lg px-3 py-1.5 glass-input focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
          value={filterType}
          onChange={(e) => setFilterType(e.target.value as any)}
        >
          <option value="all">All Types</option>
          <option value="debit">Expenses</option>
          <option value="credit">Income</option>
        </select>

        <select 
          className="text-sm rounded-lg px-3 py-1.5 glass-input focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
          value={filterReview}
          onChange={(e) => setFilterReview(e.target.value as any)}
        >
          <option value="all">All Statuses</option>
          <option value="needs_review">Needs Review</option>
          <option value="reviewed">Categorized</option>
        </select>

        <div className="flex-1"></div>

        <select 
          className="text-sm rounded-lg px-3 py-1.5 glass-input focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as any)}
        >
          <option value="date_desc">Newest First</option>
          <option value="date_asc">Oldest First</option>
          <option value="amount_desc">Highest Amount</option>
          <option value="amount_asc">Lowest Amount</option>
        </select>
      </div>

      <div className="space-y-3">
        {filteredAndSorted.length > 0 ? (
          filteredAndSorted.map(tx => (
            <Card key={tx.id} className="p-4 flex items-center justify-between">
              <div className="flex items-start gap-3 min-w-0">
                <div className={cn(
                  "mt-1 w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                  tx.type === 'credit' ? "icon-bg-green" : "icon-bg-red"
                )}>
                  {tx.type === 'credit' ? <ArrowDown className="w-5 h-5" /> : <ArrowUp className="w-5 h-5" />}
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-foreground">{tx.description}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{formatDate(tx.date)} • {tx.source}</p>
                  {tx.needsReview && (
                    <p className="text-xs text-amber-400 flex items-center mt-2">
                      <AlertCircle className="w-3 h-3 mr-1 inline" />
                      Needs review
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-4">
                <Badge variant={tx.needsReview ? "warning" : "outline"} className="truncate max-w-[140px]">
                  {tx.category}
                </Badge>
                <div className={cn(
                  "font-bold whitespace-nowrap tabular-nums",
                  tx.type === 'credit' ? "text-emerald-400" : "text-foreground"
                )}>
                  {tx.type === 'credit' ? '+' : ''}{formatCurrency(tx.amount)}
                </div>
              </div>
            </Card>
          ))
        ) : (
          <Card className="p-12 text-center text-muted-foreground">
            <Search className="w-10 h-10 mx-auto mb-3 opacity-20" />
            <p>No transactions match your current filters.</p>
          </Card>
        )}
      </div>
    </div>
  );
};
