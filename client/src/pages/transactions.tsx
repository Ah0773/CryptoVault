import { useState } from "react";
import WalletConnector from "@/components/wallet-connector";
import { useTransactions } from "@/hooks/use-transactions";
import { Skeleton } from "@/components/ui/skeleton";

export default function Transactions() {
  const { 
    groupedTransactions, 
    isLoading, 
    formatTransactionTime,
    getTransactionTypeInfo
  } = useTransactions();
  
  return (
    <main className="flex-1 p-6 pb-20 md:pb-6">
      {/* Header */}
      <header className="mb-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Transaction History</h2>
            <p className="text-gray-600 mt-1">View your NFT transaction activity</p>
          </div>
          
          <WalletConnector />
        </div>
      </header>
      
      {/* Transaction List */}
      {isLoading ? (
        <div className="space-y-6">
          {[...Array(3)].map((_, groupIndex) => (
            <div key={groupIndex}>
              <Skeleton className="h-5 w-24 mb-3" />
              <div className="space-y-3">
                {[...Array(3)].map((_, itemIndex) => (
                  <div key={itemIndex} className="flex items-start">
                    <Skeleton className="h-10 w-10 rounded-full mr-3" />
                    <div className="flex-1">
                      <div className="flex justify-between">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-4 w-16" />
                      </div>
                      <Skeleton className="h-3 w-48 mt-2" />
                      <Skeleton className="h-3 w-32 mt-1" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : groupedTransactions.length > 0 ? (
        <div className="space-y-6">
          {groupedTransactions.map((group) => (
            <div key={group.label}>
              <h3 className="text-sm font-medium text-gray-500 mb-3">{group.label}</h3>
              <div className="space-y-3">
                {group.transactions.map((tx) => {
                  const { icon, bgColor } = getTransactionTypeInfo(tx.type);
                  
                  // Format transaction label based on type
                  const getTransactionLabel = (): string => {
                    switch (tx.type) {
                      case 'purchase':
                        return 'Purchase';
                      case 'transfer':
                        return tx.fromAddress === '0x7a235de1' ? 'Sent NFT' : 'Received NFT';
                      case 'mint':
                        return 'Minted';
                      default:
                        return tx.type.charAt(0).toUpperCase() + tx.type.slice(1);
                    }
                  };
                  
                  return (
                    <div key={tx.id} className="flex items-start bg-white p-3 rounded-lg border border-gray-100">
                      <div className={`${bgColor} p-2 rounded-full mr-3`}>
                        <i className={`fas fa-${icon} ${tx.type === 'send' ? 'text-red-600' : tx.type === 'receive' ? 'text-green-600' : 'text-primary'}`}></i>
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between">
                          <p className="font-medium">{getTransactionLabel()}</p>
                          <span className="text-sm text-gray-500">{formatTransactionTime(tx.timestamp)}</span>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">
                          {/* This should be replaced with actual NFT name from a lookup */}
                          NFT #{tx.nftId}
                        </p>
                        {tx.fromAddress && (
                          <div className="flex justify-between mt-1">
                            <p className="text-xs font-mono text-gray-500">
                              {tx.fromAddress.slice(0, 6)}...{tx.fromAddress.slice(-4)}
                            </p>
                            {tx.price && (
                              <p className="text-sm font-medium">{tx.price} ETH</p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="mx-auto w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <i className="fas fa-exchange-alt text-3xl text-gray-400"></i>
          </div>
          <h3 className="text-lg font-medium text-gray-900">No Transactions Yet</h3>
          <p className="mt-1 text-gray-500">
            Your transaction history will appear here once you start trading NFTs.
          </p>
        </div>
      )}
    </main>
  );
}
