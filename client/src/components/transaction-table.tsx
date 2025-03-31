import { useQuery } from "@tanstack/react-query";
import { TransactionWithDetails } from "@shared/schema";
import { getTransactionTypeColor, formatRelativeTime, formatShortAddress } from "@/lib/nft-data";
import { useWallet } from "@/lib/wallet.tsx";
import { Skeleton } from "@/components/ui/skeleton";

interface TransactionTableProps {
  userId: number;
}

export default function TransactionTable({ userId }: TransactionTableProps) {
  const { walletAddress } = useWallet();
  
  // Fetch transaction history
  const { 
    data: transactions = [], 
    isLoading,
    error 
  } = useQuery({
    queryKey: [`/api/transactions/${userId}`],
    enabled: !!userId,
  });
  
  if (isLoading) {
    return (
      <div className="mt-12">
        <h3 className="font-display text-lg font-bold mb-6">Recent Transactions</h3>
        <div className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100">
          <div className="p-8 flex justify-center">
            <div className="flex flex-col items-center">
              <Skeleton className="h-32 w-32 rounded-full mb-4" />
              <Skeleton className="h-4 w-48 mb-2" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="mt-12">
        <h3 className="font-display text-lg font-bold mb-6">Recent Transactions</h3>
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
          Failed to load transaction history. Please try again.
        </div>
      </div>
    );
  }
  
  if (transactions.length === 0) {
    return (
      <div className="mt-12">
        <h3 className="font-display text-lg font-bold mb-6">Recent Transactions</h3>
        <div className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 p-8 text-center">
          <i className='bx bx-receipt text-4xl text-gray-400 mb-2'></i>
          <h4 className="font-medium mb-2">No Transactions Found</h4>
          <p className="text-sm text-gray-500">
            Your transaction history will appear here.
          </p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="mt-12">
      <h3 className="font-display text-lg font-bold mb-6">Recent Transactions</h3>
      <div className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Asset</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">From</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">To</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {transactions.map((tx: TransactionWithDetails) => (
                <tr key={tx.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getTransactionTypeColor(tx.type)}`}>
                      {tx.type}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10">
                        <img 
                          className="h-10 w-10 rounded-md" 
                          src={tx.nft.imageUrl} 
                          alt={tx.nft.name}
                        />
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{tx.nft.name}</div>
                        <div className="text-xs text-gray-500">{tx.collection.name}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <img 
                        src="https://upload.wikimedia.org/wikipedia/commons/thumb/0/05/Ethereum_logo_2014.svg/1257px-Ethereum_logo_2014.svg.png" 
                        alt="ETH" 
                        className="h-4 w-4 mr-1"
                      />
                      <span className="text-sm text-gray-900">{tx.price} {tx.currencySymbol}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {tx.fromAddress === "0x0000000000000000000000000000000000000000" 
                        ? "Contract" 
                        : walletAddress && tx.fromAddress.toLowerCase() === walletAddress.toLowerCase()
                          ? <span className="font-medium">You</span>
                          : formatShortAddress(tx.fromAddress)
                      }
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {walletAddress && tx.toAddress.toLowerCase() === walletAddress.toLowerCase()
                        ? <span className="font-medium">You</span>
                        : formatShortAddress(tx.toAddress)
                      }
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatRelativeTime(new Date(tx.timestamp))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
