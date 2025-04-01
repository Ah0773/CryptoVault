// This script compiles the contracts and prepares artifacts for the frontend
const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  try {
    console.log("Compiling contracts...");
    await hre.run("compile");
    
    const artifactsDir = path.join(__dirname, "../artifacts/contracts");
    const clientContractsDir = path.join(__dirname, "../client/src/contracts");
    
    // Create the client contracts directory if it doesn't exist
    if (!fs.existsSync(clientContractsDir)) {
      fs.mkdirSync(clientContractsDir, { recursive: true });
    }
    
    // Copy and reformat the MoonVaultNFT artifact
    const contractArtifactPath = path.join(artifactsDir, "MoonVaultNFT.sol/MoonVaultNFT.json");
    
    if (fs.existsSync(contractArtifactPath)) {
      const artifact = require(contractArtifactPath);
      
      // Create a simplified artifact for the frontend
      const clientArtifact = {
        abi: artifact.abi,
        contractName: artifact.contractName,
        bytecode: artifact.bytecode
      };
      
      // Write the simplified artifact to the client directory
      fs.writeFileSync(
        path.join(clientContractsDir, "MoonVaultNFT.json"),
        JSON.stringify(clientArtifact, null, 2)
      );
      
      console.log(`✅ MoonVaultNFT artifact successfully prepared for frontend`);
    } else {
      console.error("❌ MoonVaultNFT artifact not found. Make sure the contract has been compiled.");
      process.exit(1);
    }
    
    // Create an index.js file that exports all contracts
    const indexContent = `// Auto-generated index file for contract artifacts
export { default as MoonVaultNFT } from './MoonVaultNFT.json';
`;
    
    fs.writeFileSync(
      path.join(clientContractsDir, "index.js"),
      indexContent
    );
    
    console.log("✅ Contract artifacts ready for frontend usage");
    
  } catch (error) {
    console.error("Error preparing artifacts:", error);
    process.exit(1);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });