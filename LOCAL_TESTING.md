# Local Testing Guide for MoonVault NFT Contracts

This guide provides instructions for testing the MoonVault NFT contracts locally before deploying to testnets or mainnets.

## Prerequisites

- Node.js v16 or later
- NPM or Yarn
- Hardhat

## Step 1: Set Up a Local Node

```bash
# Start a local Hardhat node in a separate terminal
npx hardhat node
```

This will start a local Ethereum node with several pre-funded accounts for testing.

## Step 2: Deploy the Contract Locally

In a separate terminal, deploy the contract to the local node:

```bash
# Deploy to local node
npx hardhat run --network localhost scripts/deploy.cjs
```

The script will:
1. Deploy the MoonVaultNFT contract
2. Set the initial configuration
3. Update the contract address in the frontend configuration

## Step 3: Interacting with the Contract

You can interact with the contract in several ways:

### Using the Frontend

After deploying locally, restart the application:

```bash
npm run dev
```

The frontend will now be able to interact with your locally deployed contract.

### Using Hardhat Console

For direct interaction with the contract, use the Hardhat console:

```bash
npx hardhat console --network localhost
```

Once in the console, you can run JavaScript commands to interact with the contract:

```javascript
// Get the contract
const MoonVaultNFT = await ethers.getContractFactory("MoonVaultNFT");
const [deployer] = await ethers.getSigners();
const contractAddress = "YOUR_DEPLOYED_CONTRACT_ADDRESS";
const nft = await MoonVaultNFT.attach(contractAddress);

// Get contract info
const name = await nft.collectionName();
const symbol = await nft.collectionSymbol();
console.log(`Collection: ${name} (${symbol})`);

// Mint a new NFT
const mintFee = await nft.mintFee();
const tx = await nft.mintNFT(
  deployer.address, 
  "ipfs://QmExample", 
  250, // 2.5% royalty
  { value: mintFee }
);
const receipt = await tx.wait();
console.log("Minted NFT:", receipt.events[0].args.tokenId.toString());
```

## Step 4: Testing Contract Functions

You can test the main contract functions:

1. **Minting NFTs**: Test the minting process from different accounts
2. **Royalty Management**: Test setting and retrieving royalty information
3. **Ownership Transfer**: Test transferring NFTs between accounts
4. **Fee Management**: Test updating and collecting mint fees

## Step 5: Troubleshooting

### Common Issues:

1. **Nonce too high error**: 
   ```bash
   # Reset your local node
   npx hardhat clean
   npx hardhat node
   ```

2. **Contract not found error**:
   Ensure you're using the correct contract address from your deployment.

3. **Frontend not connecting**:
   Verify that the contract address in `client/src/lib/contract-service.ts` is correctly updated.

4. **Missing artifacts**:
   If you get errors about missing contract artifacts in the frontend, run:
   ```bash
   node scripts/compile-artifacts.cjs
   ```

## Step 6: Preparing for Testnet Deployment

After successful local testing, you're ready to deploy to a testnet:

1. Ensure you have test ETH/MATIC/BNB in your wallet
2. Set up your environment variables (see DEPLOYMENT.md)
3. Follow the testnet deployment instructions in DEPLOYMENT.md

Remember that the gas costs and transaction times will be different on testnets compared to your local environment.