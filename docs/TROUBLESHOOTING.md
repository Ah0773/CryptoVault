# MoonVault Troubleshooting Guide

This guide addresses common issues that users and developers may encounter when working with the MoonVault platform, along with their solutions.

## Table of Contents
1. [Wallet Connection Issues](#wallet-connection-issues)
2. [Network Connectivity Problems](#network-connectivity-problems)
3. [NFT Display Issues](#nft-display-issues)
4. [Transaction Failures](#transaction-failures)
5. [Minting Problems](#minting-problems)
6. [Performance Optimization](#performance-optimization)
7. [Development Environment Issues](#development-environment-issues)
8. [Smart Contract Interaction Errors](#smart-contract-interaction-errors)
9. [IPFS Connectivity](#ipfs-connectivity)
10. [Browser Compatibility](#browser-compatibility)

## Wallet Connection Issues

### MetaMask Not Detected

**Problem**: The application doesn't detect MetaMask even though it's installed.

**Solutions**:
- Ensure MetaMask extension is enabled in your browser
- Try refreshing the page
- Clear browser cache and restart browser
- Make sure MetaMask is updated to the latest version

### Wallet Connect QR Code Not Displaying

**Problem**: WalletConnect QR code doesn't appear when trying to connect.

**Solutions**:
- Check if your WalletConnect project ID is properly configured
- Ensure you have stable internet connection
- Try using a different browser
- Check the browser console for specific errors

### Connection Drops Frequently

**Problem**: Wallet connection disconnects unexpectedly.

**Solutions**:
- Check your internet connection stability
- Make sure your wallet application is up to date
- Extend the connection timeout in settings (if available)
- Try connecting to a different network with better RPC endpoint

## Network Connectivity Problems

### Network Switching Fails

**Problem**: Unable to switch networks in the application.

**Solutions**:
- Confirm your wallet supports the network you're trying to switch to
- Add the network manually to your wallet first
- Check if you have the latest version of your wallet
- Try using a more reliable RPC endpoint

### High Latency on Specific Networks

**Problem**: Transactions or queries are very slow on certain networks.

**Solutions**:
- Switch to an alternative RPC endpoint for that network
- Use the Network Diagnostic tool to find the best endpoint
- Try connecting during off-peak hours
- Check network status on block explorers for known issues

### RPC Endpoint Errors

**Problem**: Seeing "RPC Error" or "Provider Error" messages.

**Solutions**:
- Try an alternative RPC endpoint
- Check if the RPC provider has service outages
- Ensure you're not exceeding rate limits
- Verify that your network configuration is correct

## NFT Display Issues

### NFTs Not Showing in Gallery

**Problem**: NFTs owned by your address aren't visible in the gallery.

**Solutions**:
- Verify you're connected to the correct network
- Click "Refresh NFT Data" to re-fetch your NFTs
- Check if the NFTs are on supported networks
- Ensure the NFT contract follows ERC-721 or ERC-1155 standards
- Check the browser console for API errors

### Metadata Not Loading

**Problem**: NFT images or metadata don't load properly.

**Solutions**:
- Check if IPFS gateway is responsive
- Try refreshing metadata via the "Refresh" button
- Verify the metadata URI format is correct
- Check if the metadata is properly formatted JSON
- Ensure the image URLs within metadata are accessible

### Collection Filtering Issues

**Problem**: Collection filters don't work correctly.

**Solutions**:
- Clear browser cache and reload
- Ensure collections are properly tagged in metadata
- Check if the collection contract address is correct
- Try reloading the page or reconnecting wallet

## Transaction Failures

### Transaction Stuck Pending

**Problem**: Transaction shows as pending for a long time.

**Solutions**:
- Check if gas price was set too low
- Use "Speed up" transaction feature in your wallet
- If stuck for 24+ hours, try sending a 0 ETH transaction to your own address with same nonce
- Check network congestion status

### Out of Gas Errors

**Problem**: Transactions fail with "out of gas" errors.

**Solutions**:
- Increase gas limit by at least 30%
- Use gas estimation tools before submitting transactions
- For complex interactions, manually set a higher gas limit
- Check if contract has gas-intensive operations

### Nonce Too Low/High

**Problem**: Transaction fails with nonce errors.

**Solutions**:
- Reset transaction queue in your wallet
- Clear pending transactions first
- Use custom nonce settings in advanced transaction options
- Check transaction history for pending transactions

## Minting Problems

### Minting Transaction Fails

**Problem**: NFT minting transaction fails or reverts.

**Solutions**:
- Verify you have enough funds for gas fees plus minting fee
- Check if minting is still open for the collection
- Ensure the mint transaction has correct parameters
- Try with a higher gas limit

### IPFS Upload Fails During Minting

**Problem**: Unable to upload image or metadata to IPFS.

**Solutions**:
- Check if NFT.Storage API key is valid and has sufficient quota
- Verify the file size is under limits (typically 100MB for NFT.Storage)
- Try compressing images before uploading
- Ensure stable internet connection during uploads

### Duplicate Token IDs

**Problem**: Minting results in "token already exists" errors.

**Solutions**:
- Check if the token ID generation is working correctly
- Verify that auto-incrementing token IDs are functioning
- Wait for pending mint transactions to complete before trying again
- Contact collection admin if consistently failing

## Performance Optimization

### Slow Page Loading

**Problem**: Application pages take too long to load.

**Solutions**:
- Check your internet connection
- Clear browser cache and cookies
- Disable unnecessary browser extensions
- Enable "Performance Mode" in application settings if available
- Try using a different browser

### High CPU/Memory Usage

**Problem**: Application causes high resource usage.

**Solutions**:
- Limit the number of NFTs loaded at once using pagination
- Close other resource-intensive applications
- Reload the page to clear memory
- Use "Light Mode" if available
- Try using a more efficient browser

### Wallet Actions Take Too Long

**Problem**: Signing messages or transactions is very slow.

**Solutions**:
- Make sure your wallet software is up to date
- Try disconnecting and reconnecting your wallet
- Check for pending transactions that might be causing delays
- Restart your browser or wallet application

## Development Environment Issues

### Build Errors

**Problem**: Application doesn't build successfully.

**Solutions**:
- Check for missing dependencies with `npm install`
- Verify Node.js version compatibility
- Clear node_modules and package-lock.json, then reinstall
- Check for TypeScript errors and fix type issues
- Verify that environment variables are properly set

### Development Server Crashing

**Problem**: The development server keeps crashing.

**Solutions**:
- Check server logs for specific error messages
- Verify you have sufficient system resources
- Look for infinite loops or memory leaks in recent code changes
- Check for port conflicts with other applications
- Update dependencies to latest compatible versions

### Hot Reloading Not Working

**Problem**: Changes don't automatically appear during development.

**Solutions**:
- Check if your file watcher is functioning properly
- Restart the development server
- Verify Vite configuration
- Disable any caching mechanisms
- Make sure you're editing the correct files

## Smart Contract Interaction Errors

### ABI Mismatch Errors

**Problem**: Contract function calls fail with ABI errors.

**Solutions**:
- Ensure you're using the correct ABI for the deployed contract
- Verify the contract address is correct
- Check if the contract implementation matches the ABI
- Make sure function parameters are in the correct format

### Call Exception / Revert

**Problem**: Contract calls revert with custom error messages.

**Solutions**:
- Check contract requirements and input validation
- Verify you have sufficient permissions for the operation
- Debug with a transaction tracer on a block explorer
- Test with a smaller operation to isolate the issue

### Gas Estimation Failed

**Problem**: "Gas estimation failed" errors when calling contracts.

**Solutions**:
- Set a manual gas limit for the transaction
- Check if your inputs would cause the transaction to revert
- Verify the contract is active and functioning
- Try calling view functions first to check contract state

## IPFS Connectivity

### IPFS Content Not Loading

**Problem**: IPFS URLs don't resolve or load very slowly.

**Solutions**:
- Try alternative IPFS gateways
- Check if content is properly pinned
- Verify the IPFS hash format is correct
- Ensure the IPFS service has your content pinned

### IPFS Upload Failures

**Problem**: Unable to upload content to IPFS.

**Solutions**:
- Verify NFT.Storage API key is valid
- Check file size limitations
- Try breaking large uploads into smaller chunks
- Ensure stable internet connection during upload
- Verify you haven't exceeded API rate limits

## Browser Compatibility

### Unsupported Browser

**Problem**: Application doesn't work in certain browsers.

**Solutions**:
- Use recommended browsers: Chrome, Firefox, Brave, or Edge
- Update your browser to the latest version
- Enable JavaScript and cookies
- Disable privacy extensions that might block web3 functionality
- Try using a Chromium-based browser for best compatibility

### Mobile Compatibility Issues

**Problem**: Features don't work properly on mobile devices.

**Solutions**:
- Use mobile-friendly wallet apps like MetaMask Mobile or Trust Wallet
- Make sure you're using the in-app browser when connecting to wallet apps
- Try landscape mode for complex interfaces
- Use the "Mobile Mode" in the application if available
- Some advanced features may require desktop access

---

## Getting Additional Help

If you're still experiencing issues after trying the solutions above:

1. Check GitHub Issues for similar problems and solutions
2. Join the MoonVault Discord community for peer assistance
3. Contact support with detailed information about your issue:
   - Browser and version
   - Wallet type and version
   - Network you're connecting to
   - Specific error messages
   - Steps to reproduce the issue

## Reporting Bugs

When reporting bugs, please include:

1. A clear description of the issue
2. Steps to reproduce
3. Expected behavior
4. Actual behavior
5. Screenshots if applicable
6. Browser console logs

Submit bug reports through our GitHub repository or contact support directly.