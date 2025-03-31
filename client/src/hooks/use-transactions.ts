import { useQuery } from "@tanstack/react-query";
import { Transaction } from "@shared/schema";
import { format, isToday, isYesterday, isThisWeek } from "date-fns";

// Default user ID for our demo
const DEFAULT_USER_ID = 1;

export interface GroupedTransactions {
  label: string;
  transactions: Transaction[];
}

export function useTransactions() {
  // Get all transactions for the current user
  const { 
    data: transactions = [], 
    isLoading,
    isError
  } = useQuery({
    queryKey: [`/api/transactions/user/${DEFAULT_USER_ID}`],
  });
  
  // Get transactions for a specific NFT
  const getTransactionsForNft = (nftId: number) => {
    return useQuery({
      queryKey: [`/api/transactions/nft/${nftId}`],
    });
  };
  
  // Group transactions by date
  const groupTransactionsByDate = (txs: Transaction[]): GroupedTransactions[] => {
    // Create groups
    const today: Transaction[] = [];
    const yesterday: Transaction[] = [];
    const thisWeek: Transaction[] = [];
    const older: Transaction[] = [];
    
    // Sort transactions into appropriate groups
    txs.forEach(tx => {
      const date = new Date(tx.timestamp);
      
      if (isToday(date)) {
        today.push(tx);
      } else if (isYesterday(date)) {
        yesterday.push(tx);
      } else if (isThisWeek(date)) {
        thisWeek.push(tx);
      } else {
        older.push(tx);
      }
    });
    
    // Build the grouped structure
    const groups: GroupedTransactions[] = [];
    
    if (today.length > 0) {
      groups.push({ label: "Today", transactions: today });
    }
    
    if (yesterday.length > 0) {
      groups.push({ label: "Yesterday", transactions: yesterday });
    }
    
    if (thisWeek.length > 0) {
      groups.push({ label: "This Week", transactions: thisWeek });
    }
    
    if (older.length > 0) {
      groups.push({ label: "Older", transactions: older });
    }
    
    return groups;
  };
  
  // Format the transaction time
  const formatTransactionTime = (timestamp: Date | string): string => {
    const date = typeof timestamp === 'string' ? new Date(timestamp) : timestamp;
    
    if (isToday(date)) {
      return format(date, 'h:mm a');
    } else if (isYesterday(date)) {
      return format(date, 'h:mm a');
    } else if (isThisWeek(date)) {
      return format(date, 'EEE, h:mm a');
    } else {
      return format(date, 'MMM d, yyyy');
    }
  };
  
  // Get the icon and background color for a transaction type
  const getTransactionTypeInfo = (type: string): { icon: string; bgColor: string; } => {
    switch (type) {
      case 'purchase':
        return { icon: 'tag', bgColor: 'bg-primary bg-opacity-10' };
      case 'transfer':
        return { icon: 'exchange-alt', bgColor: 'bg-gray-100' };
      case 'mint':
        return { icon: 'hammer', bgColor: 'bg-gray-100' };
      case 'receive':
        return { icon: 'arrow-down', bgColor: 'bg-green-100' };
      case 'send':
        return { icon: 'arrow-up', bgColor: 'bg-red-100' };
      default:
        return { icon: 'circle', bgColor: 'bg-gray-100' };
    }
  };
  
  return {
    transactions,
    isLoading,
    isError,
    getTransactionsForNft,
    groupTransactionsByDate,
    formatTransactionTime,
    getTransactionTypeInfo,
    groupedTransactions: groupTransactionsByDate(transactions)
  };
}
