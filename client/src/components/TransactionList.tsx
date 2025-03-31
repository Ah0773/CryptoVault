import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Transaction } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";
import { Link } from "wouter";
import { EthereumLogo } from "@/components/ui/ethereum-logo";

interface TransactionListProps {
  transactions: Transaction[];
}

export default function TransactionList({ transactions }: TransactionListProps) {
  return (
    <Card className="bg-gray-800 border-gray-700 rounded-xl overflow-hidden">
      <CardContent className="p-0">
        <div className="divide-y divide-gray-700">
          {transactions.length > 0 ? (
            transactions.map((tx) => (
              <div key={tx.id} className="p-4 flex items-center justify-between hover:bg-gray-700 transition">
                <div className="flex items-center space-x-4">
                  <div className={`${getTransactionColor(tx.type)} p-2 rounded-full`}>
                    {getTransactionIcon(tx.type)}
                  </div>
                  <div>
                    <p className="font-medium">{formatTransactionTitle(tx)}</p>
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
                    <EthereumLogo className="mr-1" />
                    <p>{tx.value}</p>
                  </div>
                  <p className="text-sm text-gray-400">
                    {formatDistanceToNow(new Date(tx.transactionDate), { addSuffix: true })}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <div className="p-8 text-center">
              <p className="text-gray-400">No recent transactions</p>
            </div>
          )}
        </div>
        <div className="p-4 border-t border-gray-700 text-center">
          <Link href="/transactions">
            <Button variant="link" className="text-indigo-400 hover:text-indigo-300">
              View All Transactions
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

function formatTransactionTitle(tx: Transaction): string {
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

function getTransactionColor(type: string): string {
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

function getTransactionIcon(type: string) {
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
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm.707-10.293a1 1 0 00-1.414-1.414l-3 3a1 1 0 000 1.414l3 3a1 1 0 001.414-1.414L9.414 11H13a1 1 0 100-2H9.414l1.293-1.293z" clipRule="evenodd" />
        </svg>
      );
    case 'mint':
      return (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-purple-500" viewBox="0 0 20 20" fill="currentColor">
          <path d="M11 17a1 1 0 001.447.894l4-2A1 1 0 0017 15V9.236a1 1 0 00-1.447-.894l-4 2a1 1 0 00-.553.894V17zM15.211 6.276a1 1 0 000-1.788l-4.764-2.382a1 1 0 00-.894 0L4.789 4.488a1 1 0 000 1.788l4.764 2.382a1 1 0 00.894 0l4.764-2.382zM4.447 8.342A1 1 0 003 9.236V15a1 1 0 00.553.894l4 2A1 1 0 009 17v-5.764a1 1 0 00-.553-.894l-4-2z" />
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
