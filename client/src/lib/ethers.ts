// Mock implementation of ethers functionality for MVP
// In a production application, this would be a real implementation using ethers.js

export async function connectWallet(provider: string): Promise<string> {
  // Simulate delay for connection
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Generate a mock wallet address based on provider
  switch (provider) {
    case 'metamask':
      return '0xf3b217c90acd7fcb5d5a4a61a289256f7a8c4';
    case 'coinbase':
      return '0x7Fc655e4A493bc92143f5f4cB8E46eA68D765dF2';
    case 'walletconnect':
      return '0x4c899D3467447734737520aA43EA63eacF3287B3';
    default:
      return '0x' + Math.random().toString(16).substring(2, 42);
  }
}

export async function disconnectWallet(): Promise<void> {
  // Simulate delay for disconnection
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // Nothing to do here in the mock implementation
  return;
}

export async function getBalance(address: string): Promise<string> {
  // Simulate delay for fetching balance
  await new Promise(resolve => setTimeout(resolve, 800));
  
  // Return a mock balance between 0.1 and 50 ETH
  const balance = (Math.random() * 50 + 0.1).toFixed(4);
  return `${balance} ETH`;
}

export async function getTransactionCount(address: string): Promise<number> {
  // Simulate delay for fetching transaction count
  await new Promise(resolve => setTimeout(resolve, 600));
  
  // Return a mock transaction count between 1 and 100
  return Math.floor(Math.random() * 100) + 1;
}

// Other mock Ethereum functionality can be added here as needed
