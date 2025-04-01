// We require the Hardhat Runtime Environment explicitly here. This is optional
// but useful for running the script in a standalone fashion through `node <script>`.
//
// When running the script with `npx hardhat run <script>` you'll find the Hardhat
// Runtime Environment's members available in the global scope.
const hre = require("hardhat");
const { ethers } = require("hardhat");
const fs = require("fs");
const path = require("path");

// Collection details - these can be customized
const NFT_COLLECTIONS = {
  mainnet: {
    name: "MoonVault Collection",
    symbol: "MOONV",
    description: "A premium collection of unique digital assets created in the MoonVault ecosystem.",
    baseTokenURI: "ipfs://",
    mintFee: "0.01" // in ETH/MATIC/BNB
  },
  testnet: {
    name: "MoonVault Testnet Collection",
    symbol: "tMOONV",
    description: "A testnet collection of unique digital assets created in the MoonVault ecosystem.",
    baseTokenURI: "ipfs://",
    mintFee: "0.001" // in ETH/MATIC/BNB
  }
};

// Get network configurations
const getNetworkType = (networkName) => {
  return networkName === "hardhat" || networkName === "localhost" ? 
    "development" : 
    (networkName === "sepolia" || networkName === "mumbai" || networkName === "bscTestnet" ? 
      "testnet" : "mainnet");
};

// Get appropriate scanner name for verification
const getScannerName = (networkName) => {
  if (networkName === "ethereum" || networkName === "sepolia") return "Etherscan";
  if (networkName === "polygon" || networkName === "mumbai") return "Polygonscan";
  if (networkName === "bsc" || networkName === "bscTestnet") return "BscScan";
  return "block explorer";
};

// Get the appropriate API key for verification
const getVerificationApiKey = (networkName) => {
  if (networkName === "ethereum" || networkName === "sepolia") return process.env.ETHERSCAN_API_KEY;
  if (networkName === "polygon" || networkName === "mumbai") return process.env.POLYGONSCAN_API_KEY;
  if (networkName === "bsc" || networkName === "bscTestnet") return process.env.BSCSCAN_API_KEY;
  return null;
};

// Update the contract addresses in the frontend configuration
const updateContractAddresses = (networkName, contractAddress) => {
  try {
    // Define the file path
    const configFilePath = path.join(__dirname, "../client/src/lib/contract-service.ts");
    
    // Read the current content
    let content = fs.readFileSync(configFilePath, 'utf8');
    
    // Define the network type
    const isTestnet = getNetworkType(networkName) === "testnet";
    
    // Define the pattern based on whether we're updating testnet or mainnet addresses
    const addressesVar = isTestnet ? "TESTNET_CONTRACT_ADDRESSES" : "CONTRACT_ADDRESSES";
    
    // Map the hardhat network names to our frontend network names
    let frontendNetworkName;
    if (networkName === "sepolia") frontendNetworkName = "ethereum";
    else if (networkName === "mumbai") frontendNetworkName = "polygon";
    else if (networkName === "bscTestnet") frontendNetworkName = "bsc";
    else frontendNetworkName = networkName;
    
    // Define the regex pattern to match the line
    const pattern = new RegExp(`(${addressesVar}.*?['"]${frontendNetworkName}['"]:\\s*['"])([^'"]*?)(['"])`, "s");
    
    // Replace the address
    content = content.replace(pattern, `$1${contractAddress}$3`);
    
    // Write back the updated content
    fs.writeFileSync(configFilePath, content, 'utf8');
    
    console.log(`\nUpdated ${addressesVar} in contract-service.ts for network ${frontendNetworkName} to ${contractAddress}`);
  } catch (error) {
    console.error("\nFailed to update contract addresses in frontend config:", error);
  }
};

async function main() {
  try {
    // Get arguments for deployment
    const networkName = hre.network.name;
    console.log(`\nDeploying to network: ${networkName}`);
    
    // Determine if we're on testnet, mainnet, or local dev
    const networkType = getNetworkType(networkName);
    console.log(`Network type: ${networkType}`);
    
    // Get appropriate collection details
    const collectionConfig = networkType === "mainnet" ? 
      NFT_COLLECTIONS.mainnet : NFT_COLLECTIONS.testnet;
    
    const { name, symbol, description, baseTokenURI, mintFee } = collectionConfig;
    
    // Log deployment information
    console.log("\nDeployment Configuration:");
    console.log("------------------------");
    console.log(`Collection Name: ${name}`);
    console.log(`Collection Symbol: ${symbol}`);
    console.log(`Description: ${description}`);
    console.log(`Base Token URI: ${baseTokenURI}`);
    console.log(`Initial Mint Fee: ${mintFee} ${networkName === "polygon" || networkName === "mumbai" ? "MATIC" : networkName === "bsc" || networkName === "bscTestnet" ? "BNB" : "ETH"}`);
    
    // Get deployer account
    const [deployer] = await ethers.getSigners();
    console.log(`\nDeploying from account: ${deployer.address}`);
    
    // Check account balance
    const balance = await deployer.getBalance();
    console.log(`Account balance: ${ethers.utils.formatEther(balance)} ETH/MATIC/BNB`);
    
    if (balance.eq(0)) {
      throw new Error("Deployer account has no funds. Please add funds to continue.");
    }
    
    // Compile if needed
    if (networkType !== "development") {
      console.log("\nCompiling contracts...");
      await hre.run("compile");
    }
    
    // Deploy the contract
    console.log("\nDeploying MoonVaultNFT...");
    const MoonVaultNFT = await hre.ethers.getContractFactory("MoonVaultNFT");
    const nft = await MoonVaultNFT.deploy(name, symbol, description, baseTokenURI);
    
    console.log(`MoonVaultNFT deploying to ${networkName}...`);
    console.log(`Transaction hash: ${nft.deployTransaction.hash}`);
    
    await nft.deployed();
    
    console.log(`\nMoonVaultNFT successfully deployed to: ${nft.address}`);
    console.log(`Collection Name: ${name}`);
    console.log(`Collection Symbol: ${symbol}`);
    console.log(`Owner: ${await nft.owner()}`);
    
    // Set mint fee if specified
    if (mintFee) {
      console.log(`\nSetting mint fee to ${mintFee} ETH/MATIC/BNB...`);
      const mintFeeWei = ethers.utils.parseEther(mintFee);
      const tx = await nft.setMintFee(mintFeeWei);
      await tx.wait();
      console.log(`Mint fee set successfully. Transaction: ${tx.hash}`);
    }
    
    // Update the contract addresses in the frontend
    updateContractAddresses(networkName, nft.address);
    
    // Verify the contract if on a public network
    if (networkType !== "development") {
      const verificationApiKey = getVerificationApiKey(networkName);
      
      if (verificationApiKey) {
        console.log(`\nWaiting for block confirmations before verification on ${getScannerName(networkName)}...`);
        // Wait for 6 block confirmations to ensure the contract is deployed
        await nft.deployTransaction.wait(6);
        
        console.log("Verifying contract...");
        try {
          await hre.run("verify:verify", {
            address: nft.address,
            constructorArguments: [
              name,
              symbol,
              description,
              baseTokenURI
            ],
          });
          console.log(`\nContract verified successfully on ${getScannerName(networkName)}`);
        } catch (error) {
          if (error.message.includes("already verified")) {
            console.log("Contract is already verified");
          } else {
            console.error("Error during verification:", error);
          }
        }
      } else {
        console.log(`\nSkipping verification as no ${getScannerName(networkName)} API key is set.`);
        console.log(`To verify later, set the appropriate API key and run:`);
        console.log(`npx hardhat verify --network ${networkName} ${nft.address} "${name}" "${symbol}" "${description}" "${baseTokenURI}"`);
      }
    }
    
    console.log("\n==============================================");
    console.log("           DEPLOYMENT SUCCESSFUL              ");
    console.log("==============================================");
    console.log(`Network: ${networkName}`);
    console.log(`Contract Address: ${nft.address}`);
    console.log("==============================================");
    
  } catch (error) {
    console.error("\nDeployment failed with error:");
    console.error(error);
    process.exit(1);
  }
}

// We recommend this pattern to be able to use async/await everywhere
// and properly handle errors.
main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });