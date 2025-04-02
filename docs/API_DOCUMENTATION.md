# MoonVault API Documentation

This document provides detailed information about MoonVault's API endpoints for developers who want to integrate with our platform.

## API Overview

MoonVault offers a RESTful API that allows developers to:
- Retrieve NFT collections and individual NFTs
- Read transaction history
- Create and mint new NFTs
- Interact with smart contracts
- Query blockchain data

## Base URL

All API requests should be made to:

```
https://[your-deployment-url]/api
```

For local development:

```
http://localhost:3000/api
```

## Authentication

Authentication is required for all write operations and most read operations. The API uses JSON Web Tokens (JWT) for authentication.

### Obtaining an Access Token

To authenticate API requests, you need to obtain a token by connecting a wallet:

```http
POST /api/wallet/connect
Content-Type: application/json

{
  "walletAddress": "0x1234567890abcdef1234567890abcdef12345678",
  "signature": "0x123456789abcdef...",
  "message": "Sign this message to authenticate with MoonVault: [nonce]"
}
```

The server will respond with a token:

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresIn": 86400
}
```

### Using the Access Token

Include the token in the Authorization header for subsequent requests:

```http
GET /api/nfts
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## Rate Limiting

To ensure fair usage of the API, rate limits are enforced:
- 100 requests per minute for authenticated requests
- 20 requests per minute for unauthenticated requests

When the rate limit is exceeded, the API will respond with HTTP status code 429.

## API Endpoints

### Users

#### Get User Profile

```http
GET /api/users
Authorization: Bearer [token]
```

Response:
```json
{
  "id": 1,
  "username": "user1",
  "walletAddress": "0x1234567890abcdef1234567890abcdef12345678",
  "createdAt": "2023-04-01T12:00:00Z"
}
```

### NFTs

#### Get All NFTs for User

```http
GET /api/nfts
Authorization: Bearer [token]
```

Response:
```json
{
  "nfts": [
    {
      "id": 1,
      "tokenId": "1",
      "name": "Cosmic Explorer #1",
      "description": "A unique space explorer NFT",
      "imageUrl": "https://ipfs.io/ipfs/Qm...",
      "metadataUrl": "https://ipfs.io/ipfs/Qm...",
      "collectionId": 1,
      "collection": {
        "id": 1,
        "name": "Cosmic Explorers",
        "symbol": "CSMC",
        "contractAddress": "0xabcdef...",
        "chainId": 1
      },
      "ownerId": 1,
      "createdAt": "2023-04-01T12:00:00Z"
    }
  ],
  "total": 1
}
```

#### Get NFT by ID

```http
GET /api/nfts/:id
Authorization: Bearer [token]
```

Response:
```json
{
  "id": 1,
  "tokenId": "1",
  "name": "Cosmic Explorer #1",
  "description": "A unique space explorer NFT",
  "imageUrl": "https://ipfs.io/ipfs/Qm...",
  "metadataUrl": "https://ipfs.io/ipfs/Qm...",
  "collectionId": 1,
  "collection": {
    "id": 1,
    "name": "Cosmic Explorers",
    "symbol": "CSMC",
    "contractAddress": "0xabcdef...",
    "chainId": 1
  },
  "ownerId": 1,
  "createdAt": "2023-04-01T12:00:00Z"
}
```

#### Create NFT

```http
POST /api/nfts
Authorization: Bearer [token]
Content-Type: application/json

{
  "name": "New NFT",
  "description": "Description of the new NFT",
  "imageUrl": "https://ipfs.io/ipfs/Qm...",
  "metadataUrl": "https://ipfs.io/ipfs/Qm...",
  "collectionId": 1
}
```

Response:
```json
{
  "id": 2,
  "tokenId": "2",
  "name": "New NFT",
  "description": "Description of the new NFT",
  "imageUrl": "https://ipfs.io/ipfs/Qm...",
  "metadataUrl": "https://ipfs.io/ipfs/Qm...",
  "collectionId": 1,
  "ownerId": 1,
  "createdAt": "2023-04-01T13:00:00Z"
}
```

### Collections

#### Get All Collections

```http
GET /api/collections
```

Response:
```json
{
  "collections": [
    {
      "id": 1,
      "name": "Cosmic Explorers",
      "symbol": "CSMC",
      "contractAddress": "0xabcdef...",
      "chainId": 1,
      "createdAt": "2023-04-01T12:00:00Z"
    }
  ],
  "total": 1
}
```

#### Get Collection by ID

```http
GET /api/collections/:id
```

Response:
```json
{
  "id": 1,
  "name": "Cosmic Explorers",
  "symbol": "CSMC",
  "contractAddress": "0xabcdef...",
  "chainId": 1,
  "createdAt": "2023-04-01T12:00:00Z"
}
```

#### Create Collection

```http
POST /api/collections
Authorization: Bearer [token]
Content-Type: application/json

{
  "name": "New Collection",
  "symbol": "NEWC",
  "contractAddress": "0x1234...",
  "chainId": 1
}
```

Response:
```json
{
  "id": 2,
  "name": "New Collection",
  "symbol": "NEWC",
  "contractAddress": "0x1234...",
  "chainId": 1,
  "createdAt": "2023-04-01T13:30:00Z"
}
```

### Transactions

#### Get All Transactions for User

```http
GET /api/transactions
Authorization: Bearer [token]
```

Response:
```json
{
  "transactions": [
    {
      "id": 1,
      "txHash": "0xabcdef...",
      "fromAddress": "0x0000...",
      "toAddress": "0x1234...",
      "nftId": 1,
      "type": "MINT",
      "status": "CONFIRMED",
      "blockNumber": 12345678,
      "timestamp": "2023-04-01T12:00:00Z",
      "gasUsed": "21000",
      "gasPrice": "20000000000",
      "nft": {
        "id": 1,
        "name": "Cosmic Explorer #1"
      },
      "collection": {
        "id": 1,
        "name": "Cosmic Explorers",
        "symbol": "CSMC"
      }
    }
  ],
  "total": 1
}
```

#### Get Transaction by ID

```http
GET /api/transactions/:id
Authorization: Bearer [token]
```

Response:
```json
{
  "id": 1,
  "txHash": "0xabcdef...",
  "fromAddress": "0x0000...",
  "toAddress": "0x1234...",
  "nftId": 1,
  "type": "MINT",
  "status": "CONFIRMED",
  "blockNumber": 12345678,
  "timestamp": "2023-04-01T12:00:00Z",
  "gasUsed": "21000",
  "gasPrice": "20000000000",
  "nft": {
    "id": 1,
    "name": "Cosmic Explorer #1"
  },
  "collection": {
    "id": 1,
    "name": "Cosmic Explorers",
    "symbol": "CSMC"
  }
}
```

#### Create Transaction

```http
POST /api/transactions
Authorization: Bearer [token]
Content-Type: application/json

{
  "txHash": "0x5678...",
  "fromAddress": "0x1234...",
  "toAddress": "0x5678...",
  "nftId": 1,
  "type": "TRANSFER",
  "blockNumber": 12345679
}
```

Response:
```json
{
  "id": 2,
  "txHash": "0x5678...",
  "fromAddress": "0x1234...",
  "toAddress": "0x5678...",
  "nftId": 1,
  "type": "TRANSFER",
  "status": "PENDING",
  "blockNumber": 12345679,
  "timestamp": "2023-04-01T14:00:00Z"
}
```

### IPFS Integration

#### Upload File to IPFS

```http
POST /api/ipfs/upload
Authorization: Bearer [token]
Content-Type: multipart/form-data

file: [binary data]
```

Response:
```json
{
  "ipfsUrl": "https://ipfs.io/ipfs/Qm...",
  "ipfsHash": "Qm...",
  "size": 123456
}
```

#### Upload Metadata to IPFS

```http
POST /api/ipfs/metadata
Authorization: Bearer [token]
Content-Type: application/json

{
  "name": "NFT Name",
  "description": "NFT Description",
  "image": "https://ipfs.io/ipfs/Qm...",
  "attributes": [
    {
      "trait_type": "Color",
      "value": "Blue"
    },
    {
      "trait_type": "Size",
      "value": "Medium"
    }
  ]
}
```

Response:
```json
{
  "ipfsUrl": "https://ipfs.io/ipfs/Qm...",
  "ipfsHash": "Qm..."
}
```

### Blockchain Interaction

#### Get Gas Price

```http
GET /api/blockchain/gas-price
```

Response:
```json
{
  "slow": "20000000000",
  "standard": "25000000000",
  "fast": "30000000000",
  "timestamp": "2023-04-01T15:00:00Z"
}
```

#### Get Network Status

```http
GET /api/blockchain/network-status/:networkId
```

Response:
```json
{
  "networkId": 1,
  "name": "Ethereum Mainnet",
  "isConnected": true,
  "blockHeight": 12345680,
  "gasPrice": "25000000000",
  "timestamp": "2023-04-01T15:05:00Z"
}
```

## Error Handling

The API uses standard HTTP status codes to indicate the success or failure of requests:

- **200 OK**: The request was successful
- **201 Created**: A resource was successfully created
- **400 Bad Request**: The request was invalid
- **401 Unauthorized**: Authentication failed
- **403 Forbidden**: The authenticated user doesn't have permission
- **404 Not Found**: The requested resource doesn't exist
- **429 Too Many Requests**: Rate limit exceeded
- **500 Internal Server Error**: An error occurred on the server

All error responses include a JSON body with details:

```json
{
  "error": {
    "code": "INVALID_INPUT",
    "message": "Invalid input provided",
    "details": {
      "field": "name",
      "issue": "Cannot be empty"
    }
  }
}
```

## Pagination

For endpoints that return lists of items, pagination is supported using the following query parameters:

- **page**: Page number (starting from 1)
- **limit**: Number of items per page (default: 20, max: 100)

Example:

```http
GET /api/nfts?page=2&limit=10
```

Response includes pagination metadata:

```json
{
  "nfts": [...],
  "pagination": {
    "total": 35,
    "page": 2,
    "limit": 10,
    "pages": 4
  }
}
```

## Webhooks

MoonVault provides webhooks for real-time notifications of events. To register a webhook:

```http
POST /api/webhooks
Authorization: Bearer [token]
Content-Type: application/json

{
  "url": "https://your-server.com/webhook",
  "events": ["nft.created", "nft.transferred", "transaction.confirmed"],
  "secret": "your-secret-for-signature-verification"
}
```

Webhook payloads are signed using HMAC with your secret. Verify the signature in the `X-MoonVault-Signature` header.

## SDKs

We offer official SDKs to simplify integration:

- [JavaScript/TypeScript SDK](https://github.com/moonvault/js-sdk)
- [Python SDK](https://github.com/moonvault/python-sdk)

## Changelog

### v1.0.0 (2023-04-01)
- Initial API release

## Support

For API support, contact api-support@moonvault.com or join our developer Discord channel.