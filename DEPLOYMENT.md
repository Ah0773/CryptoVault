# MoonVault NFT - Smart Contract Deployment Guide

This guide provides step-by-step instructions for deploying the MoonVault NFT contracts to various blockchain networks.

## Prerequisites

Before you begin, make sure you have:

1. **Node.js** v16 or later installed
2. **Wallet with funds** on the target network (ETH/MATIC/BNB)
3. **API keys** for Alchemy and/or block explorers

## Environment Setup

1. Create a `.env` file in the project root with the following variables:

```
# Alchemy API Key (Required)
ALCHEMY_API_KEY=your_alchemy_api_key

# Deployer wallet private key (Required)
PRIVATE_KEY=your_wallet_private_key_without_0x_prefix

# Block Explorer API Keys (Optional - for contract verification)
ETHERSCAN_API_KEY=your_etherscan_api_key
POLYGONSCAN_API_KEY=your_polygonscan_api_key
BSCSCAN_API_KEY=your_bscscan_api_key
```

> **Important:** Never commit your `.env` file to source control!

## Prepare for Deployment

1. Before deployment, you may customize the contract parameters in `scripts/deploy.js`. Look for the `NFT_COLLECTIONS` object to modify:

```js
const NFT_COLLECTIONS = {
  mainnet: {
    name: "MoonVault Collection",
    symbol: "MOONV",
    description: "A premium collection of unique digital assets created in the MoonVault ecosystem.",
    baseTokenURI: "ipfs://",
    mintFee: "0.01"
  },
  testnet: {
    name: "MoonVault Testnet Collection",
    symbol: "tMOONV",
    description: "A testnet collection of unique digital assets created in the MoonVault ecosystem.",
    baseTokenURI: "ipfs://",
    mintFee: "0.001"
  }
};
```

## Deployment Steps

### Quick Deployment Using Helper Script

The easiest way to deploy is using our interactive deployment script:

```bash
node scripts/deploy-network.cjs --network <NETWORK_NAME>
```

Replace `<NETWORK_NAME>` with one of: `sepolia`, `mumbai`, `bscTestnet`, `ethereum`, `polygon`, or `bsc`.

This script will:
- Deploy the contract to the specified network
- Set the initial mint fee
- Update frontend configuration with the contract address
- Verify the contract on the block explorer (if API key is available)
- Prepare the contract artifacts for frontend usage

### Manual Deployment Using Hardhat

If you prefer manual deployment, you can use Hardhat directly:

```bash
# Compile contracts
npx hardhat compile

# Deploy to testnet
npx hardhat run --network sepolia scripts/deploy.cjs

# Deploy to mainnet (be careful!)
npx hardhat run --network ethereum scripts/deploy.cjs
```

## After Deployment

After successful deployment:

1. The deployment script automatically updates the contract addresses in `client/src/lib/contract-service.ts`.

2. For mainnet deployments, verify that the `CONTRACT_ADDRESSES` object has been updated.

3. For testnet deployments, verify that the `TESTNET_CONTRACT_ADDRESSES` object has been updated.

## Verification

If contract verification fails during deployment, you can manually verify later:

```bash
npx hardhat verify --network <NETWORK_NAME> <CONTRACT_ADDRESS> "<NAME>" "<SYMBOL>" "<DESCRIPTION>" "<BASE_URI>"
```

Replace the placeholders with your actual values.

## Frontend Updates

After deployment, run the compile artifacts script to ensure the frontend has access to the latest contract ABI:

```bash
node scripts/compile-artifacts.cjs
```

## Supported Networks

| Network ID | Description | Chain ID |
|------------|-------------|----------|
| `sepolia`  | Ethereum Testnet | 11155111 |
| `mumbai`   | Polygon Testnet | 80001 |
| `bscTestnet` | BSC Testnet | 97 |
| `ethereum` | Ethereum Mainnet | 1 |
| `polygon`  | Polygon Mainnet | 137 |
| `bsc`      | Binance Smart Chain | 56 |

## Troubleshooting

### Insufficient Funds
- Ensure your wallet has enough native tokens (ETH/MATIC/BNB) for gas fees
- For testnets, get free tokens from faucets:
  - [Sepolia Faucet](https://sepoliafaucet.com/)
  - [Mumbai Faucet](https://faucet.polygon.technology/)
  - [BSC Testnet Faucet](https://testnet.binance.org/faucet-smart)

### Transaction Failures
- Check gas settings in `hardhat.config.cjs`
- Adjust gas price if network is congested
- Verify RPC endpoints are functioning

### Contract Verification Failures
- Ensure you have the correct block explorer API key
- Verify you're using the same compiler version as in `hardhat.config.cjs`
- Wait a few minutes after deployment before trying verification

## Security Considerations

- The contract owner has special privileges (can withdraw funds, set fees, etc.)
- Use a secure wallet for deployment, preferably a hardware wallet
- Consider a multisig wallet for production deployments
- For high-value collections, consider a professional security audit