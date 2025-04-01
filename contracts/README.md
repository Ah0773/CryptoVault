# MoonVault NFT Smart Contract

This directory contains the MoonVaultNFT smart contract, which is an ERC-721 token implementation with additional functionality for NFT minting, royalties, and collection management.

## Features

- **ERC-721 Standard**: Implements the standard ERC-721 interface for non-fungible tokens
- **Metadata Management**: Uses ERC721URIStorage for storing token URIs
- **Enumerable NFTs**: Implements the ERC721Enumerable extension for token enumeration
- **Creator Royalties**: Supports creator royalties for secondary sales
- **Collection Management**: Allows for updating collection details
- **Minting**: Public minting function with optional royalty settings
- **Ownership**: Uses the OpenZeppelin Ownable contract for administrative functions

## Contract Structure

- **MoonVaultNFT.sol**: The main NFT contract

## Contract Deployment

The contract can be deployed to various networks:

```
npx hardhat run scripts/deploy.js --network <network-name>
```

Available networks:
- `sepolia` - Ethereum Sepolia testnet
- `mumbai` - Polygon Mumbai testnet
- `bscTestnet` - BSC testnet
- `ethereum` - Ethereum mainnet
- `polygon` - Polygon mainnet
- `bsc` - Binance Smart Chain mainnet

## Verification

After deployment, the contract can be verified on the block explorer:

```
npx hardhat verify --network <network-name> <contract-address> "<collection-name>" "<symbol>" "<description>" "<base-uri>"
```

Example:
```
npx hardhat verify --network mumbai 0x123abc... "MoonVault Collection" "MOONV" "A collection of digital assets" "ipfs://"
```

## Interacting with the Contract

The contract exposes the following main functions:

- **mintNFT**: Mint a new NFT with specified URI and royalty percentage
- **tokenURI**: Get the URI for a specific tokenId
- **royaltyInfo**: Get royalty information for a token
- **setMintFee**: Set the minting fee (owner only)
- **setDefaultRoyaltyBps**: Set the default royalty percentage (owner only)
- **updateCollection**: Update collection details (owner only)