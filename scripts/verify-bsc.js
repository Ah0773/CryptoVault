// scripts/verify-bsc.js
// Run with: npx hardhat run scripts/verify-bsc.js --network bsc

async function main() {
  console.log("Verifying contract on BSC Mainnet...");
  
  const contractAddress = "0x66fc29Ab9A3A1ce4A7bFb9c1364Dac92E97fe554";
  const args = [
    "MoonVault Collection", 
    "MOONV", 
    "A premium collection of unique digital assets created in the MoonVault ecosystem.", 
    "ipfs://", 
    "10000000000000000" // 0.01 BNB in wei
  ];
  
  try {
    console.log(`Verifying contract at ${contractAddress}`);
    await hre.run("verify:verify", {
      address: contractAddress,
      constructorArguments: args,
    });
    console.log("Contract verification successful!");
  } catch (error) {
    console.log("Contract verification failed:", error);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
