import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import type { Transaction, UserLabel } from "../types";
import { generateDemoData } from "../services/demoData";
// Removed unused import of categorizeTransaction

interface AppContextType {
  transactions: Transaction[];
  userLabels: UserLabel[];
  addTransactions: (newTransactions: Transaction[]) => void;
  updateTransactionCategory: (id: string, category: string, savePreference: boolean) => void;
  loadDemoData: () => void;
  clearData: () => void;
  deleteUserLabel: (identifier: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [userLabels, setUserLabels] = useState<UserLabel[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    const storedTransactions = localStorage.getItem("spendsense_transactions");
    const storedLabels = localStorage.getItem("spendsense_user_labels");

    if (storedTransactions) setTransactions(JSON.parse(storedTransactions));
    if (storedLabels) setUserLabels(JSON.parse(storedLabels));
    
    setIsInitialized(true);
  }, []);

  // Save to localStorage when state changes
  useEffect(() => {
    if (!isInitialized) return;
    localStorage.setItem("spendsense_transactions", JSON.stringify(transactions));
  }, [transactions, isInitialized]);

  useEffect(() => {
    if (!isInitialized) return;
    localStorage.setItem("spendsense_user_labels", JSON.stringify(userLabels));
  }, [userLabels, isInitialized]);

  const addTransactions = (newTransactions: Transaction[]) => {
    setTransactions(prev => [...prev, ...newTransactions]);
  };

  const updateTransactionCategory = (id: string, category: string, savePreference: boolean) => {
    setTransactions(prev => {
      const txIndex = prev.findIndex(t => t.id === id);
      if (txIndex === -1) return prev;
      
      const tx = prev[txIndex];
      const newTx = { ...tx, category, needsReview: false, userConfirmed: true, categorizationSource: "manual" as any, confidence: 1 };
      
      const newTransactions = [...prev];
      newTransactions[txIndex] = newTx;

      if (savePreference && (tx.recipientIdentifier || tx.recipientName)) {
        const identifier = tx.recipientIdentifier || tx.recipientName;
        if (identifier) {
          setUserLabels(prevLabels => {
            const existing = prevLabels.find(l => l.recipientIdentifier === identifier);
            if (existing) {
              return prevLabels.map(l => l.recipientIdentifier === identifier ? { ...l, category } : l);
            }
            return [...prevLabels, { recipientIdentifier: identifier, category }];
          });

          // Re-evaluate other transactions with the same recipient that haven't been manually confirmed
          return newTransactions.map(t => {
            if (t.id !== id && !t.userConfirmed && 
                (t.recipientIdentifier === identifier || t.recipientName === identifier)) {
              return { ...t, category, needsReview: false, categorizationSource: "user_history", confidence: 0.95 };
            }
            return t;
          });
        }
      }

      return newTransactions;
    });
  };

  const loadDemoData = () => {
    const demo = generateDemoData();
    setTransactions(demo);
  };

  const clearData = () => {
    setTransactions([]);
    setUserLabels([]);
    localStorage.removeItem("spendsense_transactions");
    localStorage.removeItem("spendsense_user_labels");
  };

  const deleteUserLabel = (identifier: string) => {
    setUserLabels(prev => prev.filter(l => l.recipientIdentifier !== identifier));
  };

  return (
    <AppContext.Provider value={{
      transactions,
      userLabels,
      addTransactions,
      updateTransactionCategory,
      loadDemoData,
      clearData,
      deleteUserLabel
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useAppContext must be used within an AppProvider");
  }
  return context;
};
