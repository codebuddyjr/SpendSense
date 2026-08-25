import React, { useState } from "react";
import { AppProvider, useAppContext } from "./context/AppContext";
import { AppLayout } from "./components/layout/AppLayout";
import type { Tab } from "./components/layout/AppLayout";
import { Dashboard } from "./pages/Dashboard";
import { Transactions } from "./pages/Transactions";
import { ReviewQueue } from "./pages/ReviewQueue";
import { Insights } from "./pages/Insights";
import { ImportData } from "./pages/ImportData";
import { Settings } from "./pages/Settings";

const AppContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>("dashboard");
  const { transactions } = useAppContext();
  
  const reviewCount = transactions.filter(t => t.needsReview).length;

  return (
    <AppLayout activeTab={activeTab} setActiveTab={setActiveTab} reviewCount={reviewCount}>
      {activeTab === "dashboard" && <Dashboard navigate={setActiveTab} />}
      {activeTab === "transactions" && <Transactions />}
      {activeTab === "review" && <ReviewQueue />}
      {activeTab === "insights" && <Insights />}
      {activeTab === "import" && <ImportData navigate={setActiveTab} />}
      {activeTab === "settings" && <Settings />}
    </AppLayout>
  );
};

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
