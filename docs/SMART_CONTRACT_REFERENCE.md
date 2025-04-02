# MoonVault Smart Contract Reference

This document provides detailed information about the smart contracts used in the MoonVault platform, including their functions, events, and security considerations.

## Table of Contents
1. [MoonVaultNFT Contract](#moonvaultnft-contract)
2. [Contract Architecture](#contract-architecture)
3. [Function Reference](#function-reference)
4. [Events](#events)
5. [Deployed Contracts](#deployed-contracts)
6. [Security Considerations](#security-considerations)
7. [Upgradeability](#upgradeability)
8. [Gas Optimization](#gas-optimization)
9. [Testing](#testing)
10. [Audits](#audits)

## MoonVaultNFT Contract

The `MoonVaultNFT` contract is the primary smart contract for the MoonVault platform. It is an ERC-721 compliant contract with additional functionality for minting, transferring, and managing NFTs.

### Base Contracts

The `MoonVaultNFT` contract inherits from the following OpenZeppelin contracts:

- `ERC721`: Implements the ERC-721 NFT standard
- `ERC721URIStorage`: Extends ERC-721 with metadata URI storage
- `Ownable`: Provides basic access control functionality

### Contract Interfaces

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.9;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

contract MoonVaultNFT is ERC721, ERC721URIStorage, Ownable {
    using Counters for Counters.Counter;

    Counters.Counter private _tokenIdCounter;
    
    string public baseURI;
    uint256 public mintFee;
    bool public mintingEnabled;
    
    mapping(address => bool) public minters;
    
    event MintFeeUpdated(uint256 newFee);
    event MintingStatusChanged(bool enabled);
    event MinterAdded(address minter);
    event MinterRemoved(address minter);
    event BaseURIUpdated(string newBaseURI);
    
    constructor(
        string memory name,
        string memory symbol,
        string memory initialBaseURI,
        uint256 initialMintFee
    ) ERC721(name, symbol) {
        baseURI = initialBaseURI;
        mintFee = initialMintFee;
        mintingEnabled = true;
    }
    
    // Contract functions...
}
```

## Contract Architecture

The `MoonVaultNFT` contract uses a modular design with the following components:

### State Variables

- `_tokenIdCounter`: Tracks the next token ID to be minted
- `baseURI`: The base URI for computing {tokenURI}
- `mintFee`: Fee required to mint a new token
- `mintingEnabled`: Global switch to enable/disable minting
- `minters`: Mapping of addresses authorized to mint tokens

### Modifiers

- `onlyMinter`: Restricts function access to authorized minters
- `mintingActive`: Ensures minting is currently enabled

## Function Reference

### Administrative Functions

#### setMintFee

```solidity
function setMintFee(uint256 newFee) external onlyOwner
```

Sets the fee required to mint a new token.

**Parameters:**
- `newFee`: The new mint fee amount in wei

**Events Emitted:**
- `MintFeeUpdated`

#### setMintingEnabled

```solidity
function setMintingEnabled(bool enabled) external onlyOwner
```

Enables or disables the minting functionality.

**Parameters:**
- `enabled`: Boolean flag to enable/disable minting

**Events Emitted:**
- `MintingStatusChanged`

#### addMinter

```solidity
function addMinter(address minter) external onlyOwner
```

Adds an address to the list of authorized minters.

**Parameters:**
- `minter`: Address to be authorized as a minter

**Events Emitted:**
- `MinterAdded`

#### removeMinter

```solidity
function removeMinter(address minter) external onlyOwner
```

Removes an address from the list of authorized minters.

**Parameters:**
- `minter`: Address to be removed from authorized minters

**Events Emitted:**
- `MinterRemoved`

#### setBaseURI

```solidity
function setBaseURI(string memory newBaseURI) external onlyOwner
```

Updates the base URI for token metadata.

**Parameters:**
- `newBaseURI`: New base URI string

**Events Emitted:**
- `BaseURIUpdated`

#### withdraw

```solidity
function withdraw() external onlyOwner
```

Allows the owner to withdraw all funds from the contract.

### Minting Functions

#### safeMint

```solidity
function safeMint(address to, string memory uri) 
    external 
    payable 
    mintingActive
    returns (uint256)
```

Mints a new token to the specified address with the given metadata URI.

**Parameters:**
- `to`: Recipient address for the new token
- `uri`: Metadata URI for the token

**Requirements:**
- Minting must be enabled
- Sender must pay the required mint fee

**Returns:**
- The ID of the newly minted token

#### safeMintBatch

```solidity
function safeMintBatch(address to, string[] memory uris) 
    external 
    payable 
    mintingActive
    returns (uint256[] memory)
```

Mints multiple tokens in a single transaction.

**Parameters:**
- `to`: Recipient address for the new tokens
- `uris`: Array of metadata URIs for each token

**Requirements:**
- Minting must be enabled
- Sender must pay the required mint fee multiplied by the number of tokens

**Returns:**
- Array of the newly minted token IDs

#### mintByMinter

```solidity
function mintByMinter(address to, string memory uri) 
    external 
    onlyMinter 
    mintingActive
    returns (uint256)
```

Allows an authorized minter to mint a token without paying a fee.

**Parameters:**
- `to`: Recipient address for the new token
- `uri`: Metadata URI for the token

**Requirements:**
- Sender must be an authorized minter
- Minting must be enabled

**Returns:**
- The ID of the newly minted token

### Token Information Functions

#### tokenURI

```solidity
function tokenURI(uint256 tokenId) 
    public 
    view 
    override(ERC721, ERC721URIStorage) 
    returns (string memory)
```

Returns the URI for a given token ID.

**Parameters:**
- `tokenId`: ID of the token to query

**Returns:**
- The metadata URI for the token

#### _baseURI

```solidity
function _baseURI() internal view override returns (string memory)
```

Base URI for computing {tokenURI}.

**Returns:**
- The base URI string

### Standard ERC-721 Overrides

#### _burn

```solidity
function _burn(uint256 tokenId) 
    internal 
    override(ERC721, ERC721URIStorage)
```

Burns a specific token.

**Parameters:**
- `tokenId`: ID of the token to burn

#### supportsInterface

```solidity
function supportsInterface(bytes4 interfaceId) 
    public 
    view 
    override(ERC721, ERC721URIStorage) 
    returns (bool)
```

See {IERC165-supportsInterface}.

**Parameters:**
- `interfaceId`: Interface identifier

**Returns:**
- `true` if the contract implements `interfaceId`

## Events

The contract emits the following events:

### MintFeeUpdated

```solidity
event MintFeeUpdated(uint256 newFee)
```

Emitted when the mint fee is changed.

### MintingStatusChanged

```solidity
event MintingStatusChanged(bool enabled)
```

Emitted when minting is enabled or disabled.

### MinterAdded

```solidity
event MinterAdded(address minter)
```

Emitted when a new minter is authorized.

### MinterRemoved

```solidity
event MinterRemoved(address minter)
```

Emitted when a minter's authorization is revoked.

### BaseURIUpdated

```solidity
event BaseURIUpdated(string newBaseURI)
```

Emitted when the base URI is updated.

### Standard ERC-721 Events

The contract also emits standard ERC-721 events:

- `Transfer`: Emitted when a token is transferred
- `Approval`: Emitted when an owner approves another address to transfer a token
- `ApprovalForAll`: Emitted when an owner enables/disables an operator to manage all tokens

## Deployed Contracts

### Mainnet Deployments

| Network | Contract Address | Block Explorer |
|---------|------------------|---------------|
| Ethereum | 0x... | [Etherscan](https://etherscan.io/address/0x...) |
| Polygon | 0x... | [PolygonScan](https://polygonscan.com/address/0x...) |
| BSC | 0x... | [BscScan](https://bscscan.com/address/0x...) |

### Testnet Deployments

| Network | Contract Address | Block Explorer |
|---------|------------------|---------------|
| Goerli | 0x... | [Etherscan](https://goerli.etherscan.io/address/0x...) |
| Mumbai | 0x... | [PolygonScan](https://mumbai.polygonscan.com/address/0x...) |
| BSC Testnet | 0x... | [BscScan](https://testnet.bscscan.com/address/0x...) |

## Security Considerations

### Access Control

The contract implements a two-level access control system:
- `onlyOwner`: For administrative functions (derived from OpenZeppelin's `Ownable`)
- `onlyMinter`: For authorized addresses that can mint tokens without paying fees

### Reentrancy Protection

The contract uses OpenZeppelin's secure transfer patterns to prevent reentrancy attacks.

### Integer Overflow/Underflow

The contract uses Solidity 0.8.x, which includes built-in overflow/underflow protection.

### ETH Handling

- The `withdraw` function follows the recommended pattern for ETH transfers
- The contract validates that correct payment amounts are provided for minting operations

## Upgradeability

The current version of `MoonVaultNFT` is not upgradeable. For future versions, consider implementing:

1. **Proxy Pattern**: Using OpenZeppelin's upgradeable contracts
2. **Diamond Pattern**: For more complex upgradeability requirements

## Gas Optimization

The contract implements several gas optimization techniques:

1. **Batch Minting**: `safeMintBatch` function for minting multiple tokens in a single transaction
2. **Storage Packing**: State variables are arranged to minimize storage slots
3. **Function Visibility**: Appropriate visibility modifiers to reduce gas costs
4. **Counters Library**: Efficient token ID tracking

## Testing

The contract includes comprehensive test coverage:

### Unit Tests

- Administrative function tests
- Minting functionality tests
- Access control tests
- Fee handling tests

### Integration Tests

- Interaction with external contracts
- Token transfers and approvals
- Metadata handling

### Gas Usage Tests

- Gas cost analysis for each function
- Optimization verification

## Audits

MoonVault smart contracts have undergone security reviews:

1. **Internal Audit**: Completed on [Date]
2. **External Audit**: [Pending/Completed] by [Audit Firm]

### Known Issues

No critical security issues have been identified in the current contract implementation.

---

This document serves as a reference for the MoonVault smart contracts. Always refer to the latest contract code for the most up-to-date implementation details.