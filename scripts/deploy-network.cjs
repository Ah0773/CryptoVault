// Script to deploy contracts to a specific network
// Usage: node scripts/deploy-network.js <network>
const { execSync } = require('child_process');
const yargs = require('yargs/yargs');
const { hideBin } = require('yargs/helpers');

// Define supported networks
const NETWORKS = {
  // Testnets
  sepolia: {
    name: 'Sepolia (Ethereum Testnet)',
    chainId: 11155111,
    explorer: 'https://sepolia.etherscan.io'
  },
  mumbai: {
    name: 'Mumbai (Polygon Testnet)',
    chainId: 80001,
    explorer: 'https://mumbai.polygonscan.com'
  },
  bscTestnet: {
    name: 'BSC Testnet',
    chainId: 97,
    explorer: 'https://testnet.bscscan.com'
  },
  
  // Mainnets
  ethereum: {
    name: 'Ethereum Mainnet',
    chainId: 1,
    explorer: 'https://etherscan.io'
  },
  polygon: {
    name: 'Polygon Mainnet',
    chainId: 137,
    explorer: 'https://polygonscan.com'
  },
  bsc: {
    name: 'Binance Smart Chain',
    chainId: 56,
    explorer: 'https://bscscan.com'
  }
};

// Define command line arguments
const argv = yargs(hideBin(process.argv))
  .option('network', {
    alias: 'n',
    description: 'Network to deploy to',
    type: 'string',
    choices: Object.keys(NETWORKS),
    demandOption: true
  })
  .option('verify', {
    alias: 'v',
    description: 'Verify contract on block explorer',
    type: 'boolean',
    default: true
  })
  .help()
  .alias('help', 'h').argv;

const main = async () => {
  const network = argv.network;
  
  if (!NETWORKS[network]) {
    console.error(`Network ${network} not supported. Supported networks: ${Object.keys(NETWORKS).join(', ')}`);
    process.exit(1);
  }
  
  const networkInfo = NETWORKS[network];
  
  console.log(`\n===============================================`);
  console.log(`Deploying to ${networkInfo.name}`);
  console.log(`Chain ID: ${networkInfo.chainId}`);
  console.log(`Block Explorer: ${networkInfo.explorer}`);
  console.log(`===============================================\n`);
  
  try {
    console.log('Running Hardhat deployment...');
    
    // Run the Hardhat deployment
    execSync(`npx hardhat run --network ${network} scripts/deploy.cjs`, {
      stdio: 'inherit'
    });
    
    console.log('\nContract deployed successfully!');
    console.log(`\nTo view your contract, visit: ${networkInfo.explorer}/address/<contract-address>`);
    
    // Compile artifacts for the frontend
    console.log('\nPreparing contract artifacts for frontend...');
    execSync('node scripts/compile-artifacts.cjs', {
      stdio: 'inherit'
    });
    
    console.log('\nDeployment process completed successfully!');
  } catch (error) {
    console.error('\nDeployment failed:', error.message);
    process.exit(1);
  }
};

main().catch(error => {
  console.error(error);
  process.exit(1);
});