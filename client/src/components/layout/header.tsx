import { Link } from "wouter";
import WalletConnector from "@/components/wallet-connector";

export default function Header() {
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Link href="/">
              <div className="flex items-center">
                <div className="h-8 w-8 bg-gradient-to-r from-primary to-secondary rounded-lg flex items-center justify-center">
                  <i className='bx bx-wallet text-white text-xl'></i>
                </div>
                <h1 className="ml-3 font-display font-bold text-xl text-gray-900">NFT Vault</h1>
              </div>
            </Link>
          </div>
          
          <WalletConnector />
        </div>
      </div>
    </header>
  );
}
