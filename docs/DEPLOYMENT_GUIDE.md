# MoonVault Deployment and Maintenance Guide

This guide provides detailed instructions for deploying and maintaining the MoonVault NFT platform.

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Environment Setup](#environment-setup)
3. [Deployment Options](#deployment-options)
4. [Configuration](#configuration)
5. [Database Setup](#database-setup)
6. [Smart Contract Deployment](#smart-contract-deployment)
7. [Monitoring and Logging](#monitoring-and-logging)
8. [Maintenance](#maintenance)
9. [Backup and Recovery](#backup-and-recovery)
10. [Scaling](#scaling)
11. [Security Best Practices](#security-best-practices)
12. [Troubleshooting](#troubleshooting)

## Prerequisites

Before deploying MoonVault, ensure you have:

- Node.js v16+ and npm v8+
- Access to an Ethereum-compatible RPC provider (Infura, Alchemy, or your own node)
- IPFS storage service access (NFT.Storage, Pinata, or self-hosted IPFS node)
- Domain name (optional, but recommended for production)
- SSL certificate (for production environments)
- Git for version control
- Access to a PostgreSQL database (optional, can use in-memory storage for testing)

## Environment Setup

### Development Environment

1. Clone the repository:
   ```bash
   git clone https://github.com/your-org/moonvault.git
   cd moonvault
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables by copying the example file:
   ```bash
   cp .env.example .env
   ```

4. Edit the `.env` file with your configuration values:
   ```
   # Server Configuration
   PORT=3000
   NODE_ENV=development
   
   # Blockchain Configuration
   PRIVATE_KEY=your_private_key_for_contract_deployments
   ALCHEMY_API_KEY=your_alchemy_api_key
   VITE_WALLET_CONNECT_PROJECT_ID=your_walletconnect_project_id
   BSCSCAN_API_KEY=your_bscscan_api_key
   
   # IPFS Configuration
   NFT_STORAGE_API_KEY=your_nft_storage_api_key
   
   # Authentication (for production)
   JWT_SECRET=a_strong_random_string
   
   # Rate Limiting
   RATE_LIMIT_WINDOW_MS=60000
   RATE_LIMIT_MAX=100
   
   # Caching
   CACHE_TTL=3600
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```

### Production Environment

In addition to the development setup, configure the following for production:

1. Update the `.env` file with production values:
   ```
   NODE_ENV=production
   JWT_SECRET=a_very_strong_random_string
   
   # Configure production RPC endpoints
   ETH_MAINNET_RPC=https://your-reliable-mainnet-rpc
   POLYGON_MAINNET_RPC=https://your-reliable-polygon-rpc
   BSC_MAINNET_RPC=https://your-reliable-bsc-rpc
   
   # Enable production features
   ENABLE_RATE_LIMITING=true
   ENABLE_CACHING=true
   ENABLE_COMPRESSION=true
   ```

2. Build the application:
   ```bash
   npm run build
   ```

## Deployment Options

### Replit Deployment

MoonVault can be easily deployed on Replit:

1. From your Replit dashboard, click the "Deploy" button in the top right corner
2. Configure your deployment settings:
   - Choose a subdomain or connect your custom domain
   - Set environment secrets from your .env file
3. Click "Deploy"

### Docker Deployment

1. Build the Docker image:
   ```bash
   docker build -t moonvault:latest .
   ```

2. Run the container:
   ```bash
   docker run -d -p 3000:3000 --name moonvault --env-file .env moonvault:latest
   ```

### Traditional Server Deployment

1. Set up a VPS or dedicated server with Node.js installed
2. Clone the repository and install dependencies
3. Set up environment variables
4. Build the application
5. Use a process manager like PM2:
   ```bash
   npm install -g pm2
   pm2 start npm --name "moonvault" -- start
   ```

6. Configure Nginx as a reverse proxy:
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;
       
       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

7. Set up SSL with Let's Encrypt:
   ```bash
   sudo certbot --nginx -d your-domain.com
   ```

## Configuration

### Core Configuration

The main configuration is done through environment variables, but additional configuration can be found in:

- `client/src/lib/production-config.ts`: Frontend feature flags and settings
- `server/security.ts`: Security settings and middleware
- `server/vite.ts`: Server and Vite integration configuration
- `hardhat.config.cjs`: Blockchain network configuration for contract deployment

### Feature Flags

MoonVault uses feature flags to control functionality. Configure them in `client/src/lib/production-config.ts`:

```typescript
export const FEATURE_FLAGS = {
  enableWallet: true,
  enableMinting: true,
  enableBrowsing: true,
  enableTransactions: true,
  enableENS: true,
  enableGasOptimization: true,
  enableAdvancedSecurity: true
};
```

## Database Setup

MoonVault can work with both in-memory storage and PostgreSQL:

### Using PostgreSQL (Recommended for Production)

1. Install PostgreSQL if not already available
2. Create a database for MoonVault:
   ```sql
   CREATE DATABASE moonvault;
   CREATE USER moonvault_user WITH ENCRYPTED PASSWORD 'your_secure_password';
   GRANT ALL PRIVILEGES ON DATABASE moonvault TO moonvault_user;
   ```

3. Update your `.env` file with database credentials:
   ```
   DATABASE_URL=postgresql://moonvault_user:your_secure_password@localhost:5432/moonvault
   ```

4. Run database migrations:
   ```bash
   npm run db:migrate
   ```

## Smart Contract Deployment

MoonVault includes pre-built smart contracts for NFT functionality. To deploy:

1. Configure your deployment networks in `hardhat.config.cjs`
2. Ensure your `.env` file has the necessary keys:
   ```
   PRIVATE_KEY=your_private_key
   ALCHEMY_API_KEY=your_alchemy_api_key
   BSCSCAN_API_KEY=your_bscscan_api_key
   ```

3. Deploy the contracts:
   ```bash
   npx hardhat run scripts/deploy.js --network [network_name]
   ```

4. Verify the contracts on-chain:
   ```bash
   npx hardhat verify --network [network_name] [contract_address]
   ```

5. Update the deployed contract addresses in your environment:
   ```
   NFT_CONTRACT_ADDRESS=0x...
   ```

## Monitoring and Logging

### Application Monitoring

MoonVault includes built-in performance monitoring:

1. Configure monitoring in `client/src/lib/production-config.ts`:
   ```typescript
   export const MONITORING_CONFIG = {
     enableErrorTracking: true,
     enablePerformanceMonitoring: true,
     sampleRate: 0.1,  // 10% of transactions
     errorThreshold: 'medium'
   };
   ```

2. To integrate with external monitoring services (optional), update the `monitoring.ts` file

### Server Logs

Server logs are output to the console by default. For production:

1. Configure a logging service like Winston:
   ```bash
   npm install winston
   ```

2. Implement logging in `server/index.ts`

3. For containerized deployments, ensure logs are captured from stdout/stderr

## Maintenance

### Regular Updates

1. Pull the latest changes:
   ```bash
   git pull origin main
   ```

2. Install any new dependencies:
   ```bash
   npm install
   ```

3. Run database migrations if applicable:
   ```bash
   npm run db:migrate
   ```

4. Rebuild and restart the application:
   ```bash
   npm run build
   # If using PM2
   pm2 restart moonvault
   ```

### Database Maintenance

For PostgreSQL:

1. Regular backups:
   ```bash
   pg_dump -U moonvault_user moonvault > moonvault_backup_$(date +%Y%m%d).sql
   ```

2. Periodic vacuum:
   ```sql
   VACUUM ANALYZE;
   ```

### Contract Upgrades

If smart contract upgrades are needed:

1. Deploy the new contract version
2. Verify the new contract
3. Update references in the application
4. Migrate data if necessary (NFT ownership, etc.)

## Backup and Recovery

### Application Backup

1. Regularly back up the following:
   - Environment configuration
   - Database data
   - User uploads (if stored locally)
   - Contract deployment information

2. Store backups securely in multiple locations

### Recovery Procedure

In case of application failure:

1. Restore the application code from Git
2. Restore the database from the latest backup
3. Verify environment configuration
4. Rebuild and restart the application
5. Verify application functionality, especially blockchain interactions

## Scaling

### Horizontal Scaling

For higher traffic applications:

1. Use a load balancer to distribute traffic across multiple application instances
2. Ensure sessions are stored in a shared service (Redis, etc.)
3. Use a CDN for static assets

### Database Scaling

1. Implement database read replicas
2. Consider sharding for high-traffic installations
3. Optimize queries and add indexes for performance

## Security Best Practices

### API Security

1. Always use HTTPS in production
2. Implement rate limiting for all API endpoints
3. Validate all request inputs using schemas
4. Sanitize inputs to prevent injection attacks

### Wallet Security

1. Never store private keys on the server (except for deployment accounts if necessary)
2. Use hardware wallets for contract deployment when possible
3. Implement multi-signature for administrative operations
4. Regularly rotate deployment keys

### Server Security

1. Keep all dependencies updated
2. Implement firewall rules to restrict access
3. Use security headers (already configured in `server/security.ts`)
4. Run security audits regularly

## Troubleshooting

### Common Issues

**Smart Contract Interaction Failures**
- Verify RPC endpoint health
- Check gas price settings
- Verify contract ABI matches deployed contract

**Performance Issues**
- Check database query performance
- Monitor API endpoint response times
- Verify IPFS service availability

**Integration Issues**
- Validate API keys for external services
- Check network connectivity
- Review rate limits for external APIs

### Diagnostics

Run the built-in diagnostics tool:

```bash
npm run diagnostics
```

This will check:
- Database connectivity
- Blockchain RPC endpoint health
- IPFS connectivity
- System resources

### Getting Help

- Refer to project documentation in the `/docs` directory
- Check GitHub issues for known problems
- Join the MoonVault developer community
- Contact support for critical issues

---

This deployment and maintenance guide is designed to help you successfully deploy, configure, and maintain the MoonVault NFT platform. For specific questions not covered in this guide, please contact the MoonVault team.