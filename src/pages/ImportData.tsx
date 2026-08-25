import React, { useState, useRef } from "react";
import { useAppContext } from "../context/AppContext";
import { Card, CardContent, CardHeader, CardTitle, Button } from "../components/ui";
import { UploadCloud, FileType, CheckCircle, AlertCircle, RefreshCw, Download, Sparkles } from "lucide-react";
import { parseCSV } from "../services/csvParser";
import type { Tab } from "../components/layout/AppLayout";

export const ImportData: React.FC<{ navigate: (tab: Tab) => void }> = ({ navigate }) => {
  const { transactions, userLabels, addTransactions, loadDemoData } = useAppContext();
  const [isDragging, setIsDragging] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [result, setResult] = useState<{ imported: number, duplicates: number, errors: string[] } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const processFile = async (file: File) => {
    if (!file.name.endsWith('.csv')) {
      setResult({ imported: 0, duplicates: 0, errors: ["Please upload a valid CSV file."] });
      return;
    }

    setIsParsing(true);
    try {
      const { transactions: newTxs, duplicates, errors } = await parseCSV(file, transactions, userLabels);
      if (newTxs.length > 0) {
        addTransactions(newTxs);
      }
      setResult({ imported: newTxs.length, duplicates, errors });
    } catch (err) {
      setResult({ imported: 0, duplicates: 0, errors: ["Failed to parse CSV file."] });
    } finally {
      setIsParsing(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDemoData = () => {
    loadDemoData();
    navigate("dashboard");
  };

  const downloadSample = () => {
    const csvContent = "data:text/csv;charset=utf-8,date,description,amount,type,source\n2026-08-01,SALARY CREDIT,75000,credit,Bank\n2026-08-02,UPI/SWIGGY/420,debit,UPI\n2026-08-05,NETFLIX,649,debit,Card";
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "spendsense_sample.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 page-enter">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Import Data</h1>
        <p className="text-muted-foreground mt-1">Upload your bank statements to get started</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Upload Zone */}
        <Card className="md:col-span-2 overflow-hidden">
          <CardContent className="p-0">
            <div 
              className={`drag-zone border-2 border-dashed rounded-xl p-12 text-center ${
                isDragging ? "active border-primary/60" : "border-border/40 hover:border-primary/30"
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <div className="flex justify-center mb-5">
                <div className="relative">
                  <div className="bg-primary/10 p-5 rounded-2xl text-primary animate-float">
                    <UploadCloud className="w-10 h-10" />
                  </div>
                  <div className="absolute -inset-3 rounded-3xl bg-primary/5 blur-xl animate-pulse-glow" />
                </div>
              </div>
              <h3 className="text-xl font-semibold mb-2 text-foreground">Drag and drop your CSV here</h3>
              <p className="text-muted-foreground mb-6 text-sm">Your data stays in the browser. No data is sent to any server.</p>
              
              <div className="flex justify-center gap-3">
                <input 
                  type="file" 
                  accept=".csv" 
                  className="hidden" 
                  ref={fileInputRef} 
                  onChange={handleFileChange}
                />
                <Button onClick={() => fileInputRef.current?.click()} disabled={isParsing}>
                  {isParsing ? <><RefreshCw className="mr-2 h-4 w-4 animate-spin" /> Parsing...</> : "Browse Files"}
                </Button>
                <Button variant="outline" onClick={downloadSample}>
                  <Download className="w-4 h-4 mr-2" />
                  Sample CSV
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* CSV Requirements */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileType className="w-5 h-5 text-primary" />
              CSV Format
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm space-y-3">
            <p className="text-muted-foreground">Your CSV must contain the following headers:</p>
            <ul className="list-none space-y-2 font-mono text-xs glass-surface p-4 rounded-xl">
              <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-primary" />date <span className="text-muted-foreground">(YYYY-MM-DD)</span></li>
              <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-primary" />description <span className="text-muted-foreground">(Text)</span></li>
              <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-primary" />amount <span className="text-muted-foreground">(Number)</span></li>
              <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-primary" />type <span className="text-muted-foreground">(credit or debit)</span></li>
              <li className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-primary" />source <span className="text-muted-foreground">(UPI, Card, Bank, Wallet)</span></li>
            </ul>
          </CardContent>
        </Card>

        {/* Demo Data */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400" />
              Demo Data
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col h-[calc(100%-4rem)] justify-between">
            <p className="text-sm text-muted-foreground mb-4">
              Explore SpendSense using our generated realistic demo dataset. This will replace any existing data you have loaded.
            </p>
            <Button onClick={handleDemoData} variant="secondary" className="w-full">
              Load Demo Data
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Import Result */}
      {result && (
        <Card className={result.errors.length > 0 && result.imported === 0 ? "border-red-500/30 glow-red" : "border-emerald-500/30 glow-emerald"}>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold flex items-center gap-2 mb-4">
              {result.imported > 0 ? (
                <><CheckCircle className="text-emerald-400 w-5 h-5" /> Import Summary</>
              ) : (
                <><AlertCircle className="text-red-400 w-5 h-5" /> Import Failed</>
              )}
            </h3>
            
            <div className="space-y-2 text-sm">
              <p className="text-foreground"><strong>{result.imported}</strong> transactions successfully imported.</p>
              {result.duplicates > 0 && <p className="text-amber-400"><strong>{result.duplicates}</strong> duplicate transactions were skipped.</p>}
              
              {result.errors.length > 0 && (
                <div className="mt-4 p-3 bg-red-500/10 text-red-400 rounded-xl border border-red-500/20">
                  <p className="font-semibold mb-1">Errors ({result.errors.length}):</p>
                  <ul className="list-disc list-inside max-h-32 overflow-y-auto">
                    {result.errors.map((err, i) => <li key={i}>{err}</li>)}
                  </ul>
                </div>
              )}
            </div>

            {result.imported > 0 && (
              <Button className="mt-6 w-full" onClick={() => navigate("dashboard")}>
                Go to Dashboard
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};
