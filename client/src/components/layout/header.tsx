import { Link } from "wouter";
import WalletConnector from "@/components/wallet-connector";
import { ThemeToggle } from "@/components/theme-toggle";

export default function Header() {
  return (
    <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 sticky top-0 z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Link href="/">
              <div className="flex items-center">
                <div className="h-8 w-8 bg-gradient-to-r from-primary to-secondary rounded-lg flex items-center justify-center">
                  <i className='bx bx-moon text-white text-xl'></i>
                </div>
                <h1 className="ml-3 font-display font-bold text-xl text-gray-900 dark:text-white">MoonVault</h1>
              </div>
            </Link>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="bg-gray-100 dark:bg-gray-800 px-3 py-1.5 rounded-full flex items-center shadow-md 
                           transition-all duration-300 hover:shadow-lg dark:shadow-gray-900/30
                           border border-transparent hover:border-gray-200 dark:hover:border-gray-700">
              <ThemeToggle />
            </div>
            <WalletConnector />
          </div>
        </div>
      </div>
    </header>
  );
}
