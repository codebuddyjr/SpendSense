import React, { useMemo } from "react";
import { useAppContext } from "../context/AppContext";
import { Card, CardContent, CardHeader, CardTitle, Button, Badge } from "../components/ui";
import { cn } from "../lib/utils";
import { formatCurrency, formatDate } from "../lib/format";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";
import { AlertCircle, ArrowDownRight, ArrowUpRight, TrendingUp, Wallet, DollarSign, CreditCard, Zap } from "lucide-react";
import { parseISO, isSameMonth, subMonths, format } from "date-fns";
import type { Tab } from "../components/layout/AppLayout";

const COLORS = ['#10B981', '#14B8A6', '#F59E0B', '#8B5CF6', '#EC4899', '#06B6D4', '#F97316', '#6366F1', '#84CC16'];

export const Dashboard: React.FC<{ navigate: (tab: Tab) => void }> = ({ navigate }) => {
  const { transactions } = useAppContext();

  const stats = useMemo(() => {
    const now = new Date();
    const currentMonthTxs = transactions.filter(t => isSameMonth(parseISO(t.date), now));
    const lastMonthTxs = transactions.filter(t => isSameMonth(parseISO(t.date), subMonths(now, 1)));

    const currentSpend = currentMonthTxs.filter(t => t.type === 'debit').reduce((sum, t) => sum + t.amount, 0);
    const lastSpend = lastMonthTxs.filter(t => t.type === 'debit').reduce((sum, t) => sum + t.amount, 0);
    const currentIncome = currentMonthTxs.filter(t => t.type === 'credit').reduce((sum, t) => sum + t.amount, 0);
    
    const spendChange = currentSpend - lastSpend;
    const spendChangePercent = lastSpend === 0 ? 0 : (spendChange / lastSpend) * 100;
    
    const unreviewed = transactions.filter(t => t.needsReview);
    
    const categoryTotals = currentMonthTxs
      .filter(t => t.type === 'debit' && t.category !== 'Personal Transfer' && t.category !== 'Unclassified')
      .reduce((acc, t) => {
        acc[t.category] = (acc[t.category] || 0) + t.amount;
        return acc;
      }, {} as Record<string, number>);
      
    const topCategories = Object.entries(categoryTotals)
      .sort((a, b) => b[1] - a[1])
      .map(([name, value]) => ({ name, value }));

    // For line/bar chart - last 7 days
    const dailySpend = currentMonthTxs
      .filter(t => t.type === 'debit')
      .reduce((acc, t) => {
        const day = format(parseISO(t.date), 'dd MMM');
        acc[day] = (acc[day] || 0) + t.amount;
        return acc;
      }, {} as Record<string, number>);
      
    const chartData = Object.entries(dailySpend)
      .map(([date, amount]) => ({ date, amount }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(-7);

    return {
      currentSpend,
      spendChange,
      spendChangePercent,
      currentIncome,
      remaining: currentIncome - currentSpend,
      unreviewedCount: unreviewed.length,
      unreviewedAmount: unreviewed.reduce((sum, t) => sum + t.amount, 0),
      topCategories,
      chartData,
      recentTxs: transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5)
    };
  }, [transactions]);

  if (transactions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] text-center space-y-6 animate-fade-in">
        <div className="relative">
          <div className="w-20 h-20 rounded-2xl gradient-primary flex items-center justify-center shadow-xl shadow-emerald-500/25 animate-float">
            <Zap className="w-10 h-10 text-white" />
          </div>
          <div className="absolute -inset-4 rounded-3xl bg-emerald-500/10 blur-2xl animate-pulse-glow" />
        </div>
        <div>
          <h2 className="text-3xl font-bold text-foreground mb-2">Welcome to SpendSense</h2>
          <p className="text-muted-foreground max-w-md text-base">Upload your transactions to get started, or try out the demo data to see how it works.</p>
        </div>
        <Button onClick={() => navigate("import")} size="lg" className="text-base px-8">
          Get Started
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 page-enter">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-1">Your financial overview at a glance</p>
        </div>
        {stats.unreviewedCount > 0 && (
          <Button variant="outline" className="gap-2 border-amber-500/30 bg-amber-500/10 text-amber-400 hover:bg-amber-500/15 hover:border-amber-500/40" onClick={() => navigate("review")}>
            <AlertCircle className="w-4 h-4" />
            Review {stats.unreviewedCount} items
          </Button>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Spend Card */}
        <Card className="stat-accent-red overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">This Month's Spend</CardTitle>
            <div className="w-9 h-9 rounded-xl icon-bg-red flex items-center justify-center">
              <CreditCard className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-400">{formatCurrency(stats.currentSpend)}</div>
            <p className="text-xs text-muted-foreground mt-1.5 flex items-center gap-1">
              {stats.spendChange > 0 ? <TrendingUp className="w-3 h-3 text-red-400" /> : <ArrowDownRight className="w-3 h-3 text-emerald-400" />}
              <span className={stats.spendChange > 0 ? "text-red-400" : "text-emerald-400"}>
                {stats.spendChange > 0 ? "+" : ""}{formatCurrency(stats.spendChange)} ({stats.spendChangePercent.toFixed(1)}%)
              </span>
              {" "}from last month
            </p>
          </CardContent>
        </Card>
        
        {/* Income Card */}
        <Card className="stat-accent-green overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">This Month's Income</CardTitle>
            <div className="w-9 h-9 rounded-xl icon-bg-green flex items-center justify-center">
              <DollarSign className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-400">+{formatCurrency(stats.currentIncome)}</div>
          </CardContent>
        </Card>

        {/* Remaining Card */}
        <Card className="stat-accent-emerald overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Remaining</CardTitle>
            <div className="w-9 h-9 rounded-xl icon-bg-emerald flex items-center justify-center">
              <Wallet className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className={cn("text-2xl font-bold", stats.remaining >= 0 ? "text-emerald-400" : "text-red-400")}>{formatCurrency(stats.remaining)}</div>
          </CardContent>
        </Card>

        {/* Review Card */}
        <Card className={cn("overflow-hidden", stats.unreviewedCount > 0 ? "stat-accent-amber glow-amber" : "")}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Needs Review</CardTitle>
            <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center", stats.unreviewedCount > 0 ? "icon-bg-amber" : "bg-muted/30 text-muted-foreground")}>
              <AlertCircle className="h-4 w-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{stats.unreviewedCount} items</div>
            <p className="text-xs text-muted-foreground mt-1">Totaling {formatCurrency(stats.unreviewedAmount)}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        {/* Bar Chart */}
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Recent Spending (Last 7 Days)</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(222 20% 16% / 0.6)" vertical={false} />
                <XAxis dataKey="date" fontSize={12} tickLine={false} axisLine={false} stroke="#64748B" />
                <YAxis fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `₹${value}`} stroke="#64748B" />
                <RechartsTooltip 
                  cursor={{fill: 'hsl(222 30% 14% / 0.5)'}} 
                  formatter={(value: number) => [formatCurrency(value), 'Amount']}
                  contentStyle={{
                    backgroundColor: 'hsl(222 40% 9%)',
                    border: '1px solid hsl(222 20% 18%)',
                    borderRadius: '0.75rem',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
                    color: '#e2e8f0',
                  }}
                  labelStyle={{ color: '#94a3b8' }}
                />
                <defs>
                  <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10B981" stopOpacity={0.9}/>
                    <stop offset="100%" stopColor="#14B8A6" stopOpacity={0.6}/>
                  </linearGradient>
                </defs>
                <Bar dataKey="amount" fill="url(#barGradient)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Pie Chart */}
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Top Categories</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px] flex flex-col items-center">
            {stats.topCategories.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.topCategories.slice(0, 5)}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={85}
                    paddingAngle={4}
                    dataKey="value"
                    stroke="none"
                  >
                    {stats.topCategories.slice(0, 5).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip 
                    formatter={(value: number) => formatCurrency(value)}
                    contentStyle={{
                      backgroundColor: 'hsl(222 40% 9%)',
                      border: '1px solid hsl(222 20% 18%)',
                      borderRadius: '0.75rem',
                      boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
                      color: '#e2e8f0',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex-1 flex items-center justify-center text-muted-foreground">No data for this month</div>
            )}
            <div className="w-full mt-4 space-y-2.5">
              {stats.topCategories.slice(0, 3).map((c, i) => (
                <div key={c.name} className="flex justify-between items-center text-sm">
                  <div className="flex items-center gap-2.5">
                    <div className="w-3 h-3 rounded-full shadow-sm" style={{ backgroundColor: COLORS[i % COLORS.length], boxShadow: `0 0 8px ${COLORS[i % COLORS.length]}40` }}></div>
                    <span className="text-muted-foreground">{c.name}</span>
                  </div>
                  <span className="font-semibold text-foreground">{formatCurrency(c.value)}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Transactions */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Transactions</CardTitle>
          <Button variant="ghost" size="sm" onClick={() => navigate("transactions")} className="text-primary hover:text-primary">View All</Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-1">
            {stats.recentTxs.map(tx => (
              <div key={tx.id} className="flex items-center justify-between p-3 tx-row">
                <div className="flex flex-col">
                  <span className="font-medium text-foreground">{tx.description}</span>
                  <span className="text-xs text-muted-foreground mt-0.5">{formatDate(tx.date)} • {tx.source}</span>
                </div>
                <div className="flex items-center gap-4">
                  <Badge variant={tx.needsReview ? "warning" : "secondary"} className="hidden md:inline-flex">
                    {tx.category}
                  </Badge>
                  <span className={cn("font-semibold tabular-nums", tx.type === 'credit' ? "text-emerald-400" : "text-foreground")}>
                    {tx.type === 'credit' ? '+' : ''}{formatCurrency(tx.amount)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
