import React from "react";
import { useAppContext } from "../context/AppContext";
import { Card, CardContent, CardHeader, CardTitle, Button, Badge } from "../components/ui";
import { Shield, Trash2, Download, RefreshCw, Lock } from "lucide-react";
import Papa from "papaparse";

export const Settings: React.FC = () => {
  const { userLabels, transactions, deleteUserLabel, clearData, loadDemoData } = useAppContext();

  const exportData = () => {
    if (transactions.length === 0) return;
    
    // Map transactions back to expected CSV format
    const exportTxs = transactions.map(t => ({
      date: t.date.split("T")[0],
      description: t.rawDescription,
      amount: t.amount,
      type: t.type,
      source: t.source
    }));

    const csv = Papa.unparse(exportTxs);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "spendsense_export.csv");
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleClearData = () => {
    if (window.confirm("Are you sure you want to clear all data? This cannot be undone.")) {
      clearData();
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 page-enter">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Settings & Data</h1>
        <p className="text-muted-foreground mt-1">Manage your preferences and local data</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Privacy Banner */}
        <Card className="md:col-span-2 overflow-hidden border-emerald-500/20 glow-emerald">
          <div className="h-0.5 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-500" />
          <CardContent className="p-6 flex items-start gap-4">
            <div className="p-3 rounded-xl icon-bg-green shrink-0">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-semibold text-lg text-foreground mb-1 flex items-center gap-2">
                Privacy First
                <Lock className="w-4 h-4 text-emerald-400" />
              </h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                SpendSense is a local-first application. Your transaction data never leaves your browser. 
                We do not collect bank credentials, UPI PINs, or OTPs. All categorization happens locally on your device.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Data Controls */}
        <Card>
          <CardHeader>
            <CardTitle>Data Controls</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="flex flex-col space-y-2">
              <span className="text-sm font-medium text-foreground">Export Data</span>
              <p className="text-xs text-muted-foreground mb-2">Download your transactions as a CSV file.</p>
              <Button variant="outline" onClick={exportData} disabled={transactions.length === 0} className="w-full sm:w-auto">
                <Download className="w-4 h-4 mr-2" /> Export CSV
              </Button>
            </div>

            <div className="border-t border-border/30" />

            <div className="flex flex-col space-y-2">
              <span className="text-sm font-medium text-foreground">Demo Data</span>
              <p className="text-xs text-muted-foreground mb-2">Replace current data with generated demo data.</p>
              <Button variant="secondary" onClick={loadDemoData} className="w-full sm:w-auto">
                <RefreshCw className="w-4 h-4 mr-2" /> Load Demo Data
              </Button>
            </div>

            <div className="border-t border-border/30" />

            <div className="flex flex-col space-y-2">
              <span className="text-sm font-medium text-red-400">Danger Zone</span>
              <p className="text-xs text-muted-foreground mb-2">Permanently delete all transactions and saved rules.</p>
              <Button variant="destructive" onClick={handleClearData} disabled={transactions.length === 0 && userLabels.length === 0} className="w-full sm:w-auto">
                <Trash2 className="w-4 h-4 mr-2" /> Clear All Data
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Saved Recipients */}
        <Card>
          <CardHeader>
            <CardTitle className="flex justify-between items-center">
              <span>Saved Recipients</span>
              <Badge variant="secondary">{userLabels.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {userLabels.length > 0 ? (
              <div className="space-y-3 max-h-[350px] overflow-y-auto pr-2">
                {userLabels.map(label => (
                  <div key={label.recipientIdentifier} className="flex items-center justify-between p-3 glass-surface rounded-xl group">
                    <div>
                      <p className="font-medium text-sm truncate max-w-[150px] sm:max-w-[200px] text-foreground" title={label.recipientIdentifier}>
                        {label.recipientIdentifier}
                      </p>
                      <Badge variant="outline" className="mt-1.5">{label.category}</Badge>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => deleteUserLabel(label.recipientIdentifier)} className="text-red-400 hover:text-red-300 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-10 text-muted-foreground text-sm">
                <Lock className="w-8 h-8 mx-auto mb-3 opacity-20" />
                No saved recipients yet. When reviewing transactions, check "Remember this" to save rules.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
