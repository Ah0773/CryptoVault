const hre = require("hardhat");

async function main() {
  console.log("Verifying contract on BSC Mainnet...");
  
  try {
    await hre.run("verify:verify", {
      network: "bsc",
      address: "0x66fc29Ab9A3A1ce4A7bFb9c1364Dac92E97fe554",
      constructorArguments: [
        "MoonVault Collection", 
        "MOONV", 
        "A premium collection of unique digital assets created in the MoonVault ecosystem.",
        "ipfs://",
        "10000000000000000" // 0.01 BNB in wei
      ],
    });
    
    console.log("Contract verified successfully!");
  } catch (error) {
    console.error("Verification failed:", error);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
