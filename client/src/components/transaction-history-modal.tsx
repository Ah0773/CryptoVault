import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useTransactions, GroupedTransactions } from "@/hooks/use-transactions";
import { Transaction } from "@shared/schema";

interface TransactionHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function TransactionHistoryModal({ isOpen, onClose }: TransactionHistoryModalProps) {
  const { 
    groupedTransactions, 
    isLoading, 
    formatTransactionTime,
    getTransactionTypeInfo
  } = useTransactions();
  
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl p-0 max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <DialogTitle className="text-2xl font-bold mb-6">Transaction History</DialogTitle>
          
          {isLoading ? (
            <div className="flex justify-center items-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : (
            <div className="space-y-6">
              {groupedTransactions.length > 0 ? (
                groupedTransactions.map((group) => (
                  <div key={group.label}>
                    <h3 className="text-sm font-medium text-gray-500 mb-3">{group.label}</h3>
                    
                    <div className="space-y-3">
                      {group.transactions.map((tx) => (
                        <TransactionItem key={tx.id} transaction={tx} />
                      ))}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-500">No transactions yet</p>
                </div>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

interface TransactionItemProps {
  transaction: Transaction;
}

function TransactionItem({ transaction }: TransactionItemProps) {
  const { formatTransactionTime, getTransactionTypeInfo } = useTransactions();
  const { icon, bgColor } = getTransactionTypeInfo(transaction.type);
  
  // Format transaction label based on type
  const getTransactionLabel = (tx: Transaction): string => {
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
    <div className="flex items-start bg-white p-3 rounded-lg border border-gray-100">
      <div className={`${bgColor} p-2 rounded-full mr-3`}>
        <i className={`fas fa-${icon} ${transaction.type === 'send' ? 'text-red-600' : transaction.type === 'receive' ? 'text-green-600' : 'text-primary'}`}></i>
      </div>
      <div className="flex-1">
        <div className="flex justify-between">
          <p className="font-medium">{getTransactionLabel(transaction)}</p>
          <span className="text-sm text-gray-500">{formatTransactionTime(transaction.timestamp)}</span>
        </div>
        <p className="text-sm text-gray-600 mt-1">
          {/* This should be replaced with actual NFT name from a lookup */}
          NFT #{transaction.nftId}
        </p>
        {transaction.fromAddress && (
          <div className="flex justify-between mt-1">
            <p className="text-xs font-mono text-gray-500">
              {transaction.fromAddress.slice(0, 6)}...{transaction.fromAddress.slice(-4)}
            </p>
            {transaction.price && (
              <p className="text-sm font-medium">{transaction.price} ETH</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
