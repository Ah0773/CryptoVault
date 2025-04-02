# MoonVault Developer Guide

This guide is intended for developers who want to contribute to the MoonVault codebase or understand its architecture.

## Table of Contents

1. [Project Overview](#project-overview)
2. [Technology Stack](#technology-stack)
3. [Project Structure](#project-structure)
4. [Development Workflow](#development-workflow)
5. [Coding Standards](#coding-standards)
6. [Testing](#testing)
7. [Frontend Architecture](#frontend-architecture)
8. [Backend Architecture](#backend-architecture)
9. [Smart Contract Development](#smart-contract-development)
10. [Performance Optimization](#performance-optimization)
11. [Debugging Tips](#debugging-tips)
12. [Contributing Guidelines](#contributing-guidelines)

## Project Overview

MoonVault is a comprehensive multi-chain NFT management platform that empowers users to create, trade, and explore digital collectibles through a blockchain-powered ecosystem with optimized performance and user experience.

### Key Features

- Multi-chain wallet with secure key management
- NFT creation and minting interface
- NFT display and management (gallery)
- Transaction history and tracking
- Network settings and diagnostics
- Gas optimization tools
- Security enhancements

## Technology Stack

### Frontend
- React 18 with TypeScript
- Vite for fast development and optimized builds
- TanStack Query (React Query) for data fetching
- Tailwind CSS for styling with shadcn/ui components
- Ethers.js v6 for blockchain interactions
- Web3Modal for wallet connectivity

### Backend
- Node.js with Express
- TypeScript for type safety
- In-memory storage with optional PostgreSQL database
- Zod for schema validation
- RESTful API design

### Blockchain
- Hardhat for smart contract development
- OpenZeppelin contract libraries
- Ethers.js for contract interactions
- Multi-chain support (Ethereum, Polygon, BSC)

### Storage
- IPFS integration via NFT.Storage
- Local caching for performance

### DevOps
- GitHub Actions for CI/CD
- Docker for containerization
- PM2 for process management

## Project Structure

The project follows a modular structure:

```
moonvault/
├── client/               # Frontend React application
│   ├── src/
│   │   ├── components/   # Reusable UI components
│   │   ├── hooks/        # Custom React hooks
│   │   ├── lib/          # Utility functions and services
│   │   ├── pages/        # Application pages
│   │   ├── types/        # TypeScript type definitions
│   │   ├── App.tsx       # Main application component
│   │   └── main.tsx      # Application entry point
│   └── index.html        # HTML template
├── contracts/            # Smart contract source code
│   └── MoonVaultNFT.sol  # Main NFT contract
├── scripts/              # Deployment and utility scripts
├── server/               # Backend Express application
│   ├── public/           # Static files
│   ├── index.ts          # Server entry point
│   ├── routes.ts         # API route definitions
│   ├── storage.ts        # Data storage implementation
│   ├── vite.ts           # Vite integration
│   └── validators.ts     # Request validation schemas
├── shared/               # Shared code between frontend and backend
│   └── schema.ts         # Database schema and types
├── docs/                 # Documentation
├── .env.example          # Example environment variables
├── hardhat.config.cjs    # Hardhat configuration
├── package.json          # Project dependencies
├── tsconfig.json         # TypeScript configuration
└── vite.config.ts        # Vite configuration
```

## Development Workflow

### Setting Up the Development Environment

1. Clone the repository:
   ```bash
   git clone https://github.com/your-org/moonvault.git
   cd moonvault
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables:
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

### Making Changes

1. Create a new branch for your feature or fix:
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. Make your changes, following the project's coding standards

3. Test your changes locally:
   ```bash
   npm run test
   npm run lint
   ```

4. Commit your changes with a descriptive message:
   ```bash
   git commit -m "feat: add new feature X"
   ```

5. Push your branch and create a pull request

## Coding Standards

MoonVault follows these coding standards:

### TypeScript

- Use TypeScript for all new code
- Define interfaces for all data structures
- Use proper typing for function parameters and return values
- Avoid using `any` type when possible

### React

- Use functional components with hooks
- Keep components small and focused
- Use React Query for data fetching
- Follow the container/presentational component pattern where appropriate

### File Structure

- One component per file
- Use index.ts files for clean exports
- Group related functionality in directories

### Naming Conventions

- PascalCase for React components and TypeScript interfaces
- camelCase for variables, functions, and instances
- ALL_CAPS for constants
- kebab-case for CSS classes and file names

## Testing

### Frontend Testing

- Unit tests for components using React Testing Library
- Integration tests for page workflows
- Snapshot tests for UI components

### Backend Testing

- Unit tests for API endpoints
- Integration tests for database operations
- Mocked blockchain interactions for testing

### Smart Contract Testing

- Unit tests for contract functions
- Scenario tests for complex interactions
- Gas optimization tests

### Running Tests

```bash
# Run all tests
npm run test

# Run frontend tests
npm run test:client

# Run backend tests
npm run test:server

# Run contract tests
npm run test:contracts
```

## Frontend Architecture

### Component Hierarchy

The frontend follows a structured component hierarchy:

- **Layout Components**: Define the overall structure (e.g., `Sidebar`, `Header`)
- **Page Components**: Represent full pages (e.g., `NFTGallery`, `CreateNFT`)
- **Feature Components**: Implement specific features (e.g., `WalletConnector`, `NFTCard`)
- **UI Components**: Reusable UI elements (e.g., `Button`, `Modal`)

### State Management

- **Local State**: Use React's `useState` for component-specific state
- **Global State**: Use React Context for shared state
- **Server State**: Use TanStack Query for API data

### Routing

- Use Wouter for routing
- Routes are defined in `App.tsx`
- Lazy load routes for performance optimization

### Styling

- Use Tailwind CSS for styling
- Follow the shadcn/ui component patterns
- Use CSS variables for theming defined in `theme.json`

## Backend Architecture

### API Design

- RESTful API endpoints
- JSON response format
- Structured error responses
- Rate limiting for security

### Data Storage

- Interface-based design for storage abstraction
- In-memory implementation for development
- PostgreSQL integration for production

### Middleware

- Authentication and authorization
- Request validation with Zod
- Error handling
- Logging

### API Routes

The main API routes are:

- `/api/users` - User management
- `/api/nfts` - NFT CRUD operations
- `/api/collections` - Collection management
- `/api/transactions` - Transaction history
- `/api/blockchain` - Blockchain utilities
- `/api/ipfs` - IPFS file operations

## Smart Contract Development

### Contract Structure

The MoonVaultNFT contract inherits from OpenZeppelin's ERC721:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.9;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

contract MoonVaultNFT is ERC721, ERC721URIStorage, Ownable {
    // Contract implementation...
}
```

### Development Process

1. Define contract requirements
2. Implement contract functions
3. Write comprehensive tests
4. Deploy to testnet
5. Audit and optimize
6. Deploy to mainnet

### Gas Optimization

- Use proper data types
- Minimize storage operations
- Batch operations where possible
- Use view functions for read-only operations

## Performance Optimization

### Frontend Optimization

- Code splitting and lazy loading
- Memoization for expensive calculations
- Virtualized lists for large data sets
- Image optimization

### Backend Optimization

- Response caching
- Database query optimization
- Connection pooling
- Rate limiting

### Blockchain Optimization

- Gas price optimization
- Batch transactions
- Use view functions for reading state
- Minimize contract storage

## Debugging Tips

### Frontend Debugging

- Use React DevTools for component inspection
- Log state changes with custom hooks
- Use the browser's network tab to inspect API calls
- Set up debugging in your IDE

### Backend Debugging

- Use proper logging with levels
- Set up API request/response logging
- Use middleware for tracking request flow

### Blockchain Debugging

- Use Hardhat's console.log for Solidity debugging
- Trace transactions with block explorers
- Use gas reporters for optimization

## Contributing Guidelines

### Pull Request Process

1. Ensure all tests pass
2. Update documentation as needed
3. Follow the coding standards
4. Get a code review from at least one team member

### Documentation

- Update README.md with any new features
- Document all public API endpoints
- Add JSDoc comments to functions
- Update the developer guide as needed

### Version Control

- Use semantic versioning
- Create meaningful commit messages
- Reference issue numbers in commits
- Keep pull requests focused on a single feature or fix

---

This developer guide should help you understand and contribute to MoonVault. For any questions not covered here, please reach out to the development team.