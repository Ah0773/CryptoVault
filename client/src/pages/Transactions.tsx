import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Transaction } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";

export default function Transactions() {
  const [typeFilter, setTypeFilter] = useState("all");
  const [sortBy, setSortBy] = useState("recent");
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch transactions
  const { data: transactions, isLoading } = useQuery<Transaction[]>({
    queryKey: ['/api/transactions'],
  });

  // Process transactions with filters and sorting
  const filteredTransactions = transactions?.filter(tx => {
    const matchesType = typeFilter === "all" || tx.type === typeFilter;
    const matchesSearch = searchQuery === "" || 
      (tx.fromAddress?.toLowerCase().includes(searchQuery.toLowerCase()) || false) ||
      (tx.toAddress?.toLowerCase().includes(searchQuery.toLowerCase()) || false) ||
      tx.value.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesType && matchesSearch;
  }).sort((a, b) => {
    switch(sortBy) {
      case 'recent':
        return new Date(b.transactionDate).getTime() - new Date(a.transactionDate).getTime();
      case 'oldest':
        return new Date(a.transactionDate).getTime() - new Date(b.transactionDate).getTime();
      case 'value-high':
        return parseFloat(b.value.replace('ETH', '').trim()) - 
               parseFloat(a.value.replace('ETH', '').trim());
      case 'value-low':
        return parseFloat(a.value.replace('ETH', '').trim()) - 
               parseFloat(b.value.replace('ETH', '').trim());
      default:
        return 0;
    }
  });

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold mb-1">Transactions</h1>
        <p className="text-gray-400">View your transaction history</p>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-8">
        <div className="md:col-span-5 relative">
          <Input
            type="text"
            placeholder="Search addresses or values..."
            className="pl-10 bg-gray-800 border-gray-700"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            className="h-5 w-5 text-gray-400 absolute left-3 top-2.5" 
            viewBox="0 0 20 20" 
            fill="currentColor"
          >
            <path 
              fillRule="evenodd" 
              d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" 
              clipRule="evenodd" 
            />
          </svg>
        </div>
        <div className="md:col-span-3">
          <Select 
            value={typeFilter} 
            onValueChange={setTypeFilter}
          >
            <SelectTrigger className="w-full bg-gray-800 border-gray-700">
              <SelectValue placeholder="All Types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="purchase">Purchases</SelectItem>
              <SelectItem value="sale">Sales</SelectItem>
              <SelectItem value="mint">Mints</SelectItem>
              <SelectItem value="list">Listings</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="md:col-span-4">
          <Select 
            value={sortBy} 
            onValueChange={setSortBy}
          >
            <SelectTrigger className="w-full bg-gray-800 border-gray-700">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="recent">Most recent</SelectItem>
              <SelectItem value="oldest">Oldest first</SelectItem>
              <SelectItem value="value-high">Highest value</SelectItem>
              <SelectItem value="value-low">Lowest value</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Transactions List */}
      {isLoading ? (
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-20 w-full rounded-xl" />
          ))}
        </div>
      ) : (
        <Card className="bg-gray-800 border-gray-700 rounded-xl overflow-hidden">
          <CardContent className="p-0">
            <div className="divide-y divide-gray-700">
              {filteredTransactions?.map((tx) => (
                <div key={tx.id} className="p-4 flex items-center justify-between hover:bg-gray-700 transition">
                  <div className="flex items-center space-x-4">
                    <div className={`${getTxIconBgColor(tx.type)} p-2 rounded-full`}>
                      {getTxIcon(tx.type)}
                    </div>
                    <div>
                      <p className="font-medium">{formatTxTitle(tx)}</p>
                      <p className="text-sm text-gray-400">
                        {tx.type === 'purchase' && `From: ${tx.fromAddress}`}
                        {tx.type === 'sale' && `To: ${tx.toAddress}`}
                        {tx.type === 'mint' && 'Minted'}
                        {tx.type === 'list' && 'Listed for sale'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center">
                      <EthereumIcon className="mr-1" />
                      <p>{tx.value}</p>
                    </div>
                    <p className="text-sm text-gray-400">
                      {formatDistanceToNow(new Date(tx.transactionDate), { addSuffix: true })}
                    </p>
                  </div>
                </div>
              ))}

              {filteredTransactions?.length === 0 && (
                <div className="p-8 text-center">
                  <p className="text-gray-400">No transactions found</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// Helper functions for transaction display
function formatTxTitle(tx: Transaction): string {
  switch(tx.type) {
    case 'purchase':
      return `Purchased NFT`;
    case 'sale':
      return `Sold NFT`;
    case 'mint':
      return `Minted NFT`;
    case 'list':
      return `Listed NFT`;
    default:
      return `${tx.type.charAt(0).toUpperCase() + tx.type.slice(1)} NFT`;
  }
}

function getTxIconBgColor(type: string): string {
  switch(type) {
    case 'purchase':
      return 'bg-green-500 bg-opacity-20';
    case 'sale':
      return 'bg-red-500 bg-opacity-20';
    case 'mint':
      return 'bg-purple-500 bg-opacity-20';
    case 'list':
      return 'bg-blue-500 bg-opacity-20';
    default:
      return 'bg-gray-500 bg-opacity-20';
  }
}

function getTxIcon(type: string) {
  switch(type) {
    case 'purchase':
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-500" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm.707-10.293a1 1 0 00-1.414-1.414l-3 3a1 1 0 000 1.414l3 3a1 1 0 001.414-1.414L9.414 11H13a1 1 0 100-2H9.414l1.293-1.293z" clipRule="evenodd" />
        </svg>
      );
    case 'sale':
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-500" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-8.707l-3-3a1 1 0 00-1.414 1.414L10.586 9H7a1 1 0 100 2h3.586l-1.293 1.293a1 1 0 101.414 1.414l3-3a1 1 0 000-1.414z" clipRule="evenodd" />
        </svg>
      );
    case 'mint':
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-purple-500" viewBox="0 0 20 20" fill="currentColor">
          <path d="M11 17a1 1 0 001.447.894l4-2A1 1 0 0017 15V9.236a1 1 0 00-1.447-.894l-4 2a1 1 0 00-.553.894V17zM15.211 6.276a1 1 0 000-1.788l-4.764-2.382a1 1 0 00-.894 0L4.789 4.488a1 1 0 000 1.788l4.764 2.382a1 1 0 00.894 0l4.764-2.382zM4.447 8.342A1 1 0 003 9.236V15a1 1 0 00.553.894l4 2A1 1 0 009 17v-5.764a1 1 0 00-.553-.894l-4-2z" />
        </svg>
      );
    case 'list':
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-500" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
        </svg>
      );
    default:
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
        </svg>
      );
  }
}

function EthereumIcon({ className = "" }) {
  return (
    <svg width="10" height="16" viewBox="0 0 10 16" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
      <path d="M9.99671 8.15574L5 11.0236L0 8.15574L5 0L9.99671 8.15574ZM5 11.9583L0 9.09479L5 16.0001L10 9.09479L5 11.9583Z" fill="#F3F4F6"/>
    </svg>
  );
}
