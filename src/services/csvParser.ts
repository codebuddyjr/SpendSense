import Papa from "papaparse";
import type { Transaction, TransactionType, TransactionSource } from "../types";
import { categorizeTransaction, extractRecipientInfo } from "./categorizationEngine";
import { parse, isValid } from "date-fns";

export interface ParseResult {
  transactions: Transaction[];
  duplicates: number;
  errors: string[];
}

export function parseCSV(file: File, existingTransactions: Transaction[], userLabels: any[]): Promise<ParseResult> {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const errors: string[] = [];
        const newTransactions: Transaction[] = [];
        let duplicates = 0;

        results.data.forEach((row: any, index) => {
          // Validation
          if (!row.date || !row.description || !row.amount || !row.type || !row.source) {
            errors.push(`Row ${index + 2}: Missing required columns`);
            return;
          }

          let amount = parseFloat(row.amount);
          if (isNaN(amount) || amount <= 0) {
            errors.push(`Row ${index + 2}: Invalid amount`);
            return;
          }

          let dateStr = row.date;
          let parsedDate = new Date(dateStr);
          if (!isValid(parsedDate)) {
             errors.push(`Row ${index + 2}: Invalid date format`);
             return;
          }

          const rawDesc = row.description;
          const typeLower = row.type.toLowerCase();
          const isCredit = ["credit", "income", "cr", "deposit"].includes(typeLower);
          const type: TransactionType = isCredit ? "credit" : "debit";
          
          const { name, identifier } = extractRecipientInfo(rawDesc);

          const { category, confidence, source, needsReview } = categorizeTransaction(
            rawDesc, 
            type, 
            amount, 
            userLabels, 
            rawDesc
          );

          const transaction: Transaction = {
            id: `${parsedDate.getTime()}-${Math.random().toString(36).substr(2, 9)}`,
            date: parsedDate.toISOString(),
            description: name || rawDesc,
            rawDescription: rawDesc,
            amount: amount,
            type: type,
            source: row.source as TransactionSource,
            recipientName: name,
            recipientIdentifier: identifier,
            category: category,
            confidence: confidence,
            categorizationSource: source,
            needsReview: needsReview,
            userConfirmed: false,
            isRecurring: false
          };

          // Deduplication
          const isDuplicate = existingTransactions.some(t => 
            t.date.split("T")[0] === transaction.date.split("T")[0] && 
            t.amount === transaction.amount && 
            t.rawDescription === transaction.rawDescription &&
            t.source === transaction.source
          ) || newTransactions.some(t => 
            t.date.split("T")[0] === transaction.date.split("T")[0] && 
            t.amount === transaction.amount && 
            t.rawDescription === transaction.rawDescription &&
            t.source === transaction.source
          );

          if (isDuplicate) {
            duplicates++;
          } else {
            newTransactions.push(transaction);
          }
        });

        resolve({ transactions: newTransactions, duplicates, errors });
      },
      error: (error) => {
        reject(error);
      }
    });
  });
}
