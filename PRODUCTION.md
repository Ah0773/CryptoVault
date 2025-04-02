# MoonVault Production Deployment Guide

This guide covers the steps necessary to deploy the MoonVault NFT platform to a production environment.

## Environment Variables

Configure the following environment variables before deploying the application. These can be set in your hosting platform's environment settings or in a secured `.env` file that is not committed to version control.

### Required Environment Variables

```
# Blockchain API Keys
ALCHEMY_API_KEY=your_alchemy_api_key
POLYGON_MAINNET_RPC=your_polygon_mainnet_rpc_url

# Contract Deployment Private Key
PRIVATE_KEY=your_wallet_private_key

# Block Explorer API Keys (for contract verification)
ETHERSCAN_API_KEY=your_etherscan_api_key
POLYGONSCAN_API_KEY=your_polygonscan_api_key
BSCSCAN_API_KEY=your_bscscan_api_key

# WalletConnect Project ID (Frontend)
VITE_WALLET_CONNECT_PROJECT_ID=your_wallet_connect_project_id

# Environment Configuration
NODE_ENV=production
VITE_APP_MODE=production

# API URLs and Endpoints
VITE_API_BASE_URL=your_api_base_url
VITE_IPFS_GATEWAY=https://ipfs.io/ipfs/
```

### Optional Monitoring Services

Add these for production monitoring and error tracking:

```
# Sentry for error reporting
VITE_SENTRY_DSN=your_sentry_dsn

# LogRocket for session replay
VITE_LOGROCKET_APP_ID=your_logrocket_app_id
```

## Smart Contract Deployment

The main MoonVaultNFT contract has been deployed to the following networks:

- BSC Mainnet: `0x66fc29Ab9A3A1ce4A7bFb9c1364Dac92E97fe554`
- Ethereum Mainnet: Not deployed yet
- Polygon Mainnet: Not deployed yet

To deploy to additional networks:

1. Ensure the necessary funding is available in the deployment wallet
2. Run the deployment script for the desired network:
   ```
   node scripts/deploy-network.cjs --network ethereum
   ```
   or
   ```
   node scripts/deploy-network.cjs --network polygon
   ```

3. Update the contract addresses in `client/src/lib/contract-service.ts`
4. Verify the deployed contract on the respective block explorer

## Building for Production

Build the application for production using:

```
npm run build
```

This will create optimized files in the `dist` folder.

### Build Optimizations

The production build includes several optimizations:

#### Code Splitting

The application uses code splitting to reduce the initial bundle size:

- Route-based code splitting for all pages 
- Vendor code splitting for libraries 
- Dynamic imports for non-critical components
- Lazy loading with automatic retry on network failure

#### Error Boundaries

Error boundaries are implemented at multiple levels:

- Global application error boundary
- Route-level error boundaries
- Component-level error boundaries where appropriate

These prevent individual component failures from crashing the entire application and provide graceful fallback UIs.

#### Asset Optimization

The build process optimizes assets for production:

- Minification of JavaScript and CSS
- Image optimization with appropriate formats and compression
- Font subsetting and optimization
- Aggressive caching strategies with cache busting

#### Performance Monitoring

Production builds include built-in performance monitoring:

- Core Web Vitals tracking
- Component render time measurements
- Navigation timing metrics
- Long task detection
- Layout shift tracking

This data can be sent to monitoring services for analysis.

#### Production Environment Variables

```
# Production flags for build optimization
VITE_APP_MODE=production
NODE_ENV=production

# Feature flags
VITE_ENABLE_ANALYTICS=true
VITE_ENABLE_PERFORMANCE_MONITORING=true
```

## IPFS Configuration

By default, the application uses `https://ipfs.io/ipfs/` as the IPFS gateway. For production, consider using a dedicated IPFS gateway service or running your own IPFS node for better reliability and performance.

## Security Considerations

1. Never expose private keys or API secrets in client-side code
2. Use HTTPS for all production deployments
3. Regularly audit dependencies for vulnerabilities using `npm audit`

## Performance Optimization

### API Rate Limiting

The application includes built-in rate limiting to protect against abuse and ensure fair usage. Configure these environment variables:

```
# Rate limiting settings - defaults shown below
RATE_LIMIT_WINDOW_MS=60000    # 1 minute window
RATE_LIMIT_MAX_REQUESTS=100   # 100 requests per minute allowed
```

The system uses two levels of rate limiting:
- Standard rate limiting for most API endpoints
- More strict rate limiting for resource-intensive operations like IPFS uploads and NFT minting

### API Response Caching

Response caching is implemented for read-only endpoints to improve performance and reduce server load:

```
# Caching settings
CACHE_TTL=3600  # Default cache TTL in seconds (1 hour)
```

Different endpoints use customized TTL values based on how frequently their data changes:
- NFT collections: 10 minutes
- User profiles: 5 minutes
- NFT details: 5 minutes
- Transaction history: 2 minutes
- User stats: 1 minute

The system automatically invalidates relevant caches after data-modifying operations to ensure data consistency.

## Monitoring and Maintenance

1. Set up regular backups of any persistent storage
2. Monitor smart contract events and transaction activity
3. Set up alerts for critical system errors or unusual activity
4. Plan for regular updates and maintenance windows

## Getting WalletConnect Project ID

1. Visit [WalletConnect Cloud](https://cloud.walletconnect.com/)
2. Create an account if you don't have one
3. Create a new project
4. Copy the Project ID and add it to your environment variables as `VITE_WALLET_CONNECT_PROJECT_ID`

## Setting Up Sentry (Optional)

1. Create an account at [Sentry.io](https://sentry.io/)
2. Create a new JavaScript project
3. Copy the DSN and add it to your environment variables as `VITE_SENTRY_DSN`
4. Add Sentry integration to your application code

## Setting Up LogRocket (Optional)

1. Create an account at [LogRocket](https://logrocket.com/)
2. Create a new application
3. Copy the App ID and add it to your environment variables as `VITE_LOGROCKET_APP_ID`
4. Add LogRocket integration to your application code