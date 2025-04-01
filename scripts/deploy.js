// We require the Hardhat Runtime Environment explicitly here. This is optional
// but useful for running the script in a standalone fashion through `node <script>`.
//
// When running the script with `npx hardhat run <script>` you'll find the Hardhat
// Runtime Environment's members available in the global scope.
const hre = require("hardhat");

async function main() {
  // Hardhat always runs the compile task when running scripts with its command
  // line interface.
  //
  // If this script is run directly using `node` you may want to call compile
  // manually to make sure everything is compiled
  // await hre.run('compile');

  // Collection details
  const name = "MoonVault Collection";
  const symbol = "MOONV";
  const description = "A collection of unique digital assets created in the MoonVault ecosystem.";
  const baseTokenURI = "ipfs://";  // Will be appended with the CID of metadata

  // We get the contract to deploy
  const MoonVaultNFT = await hre.ethers.getContractFactory("MoonVaultNFT");
  const nft = await MoonVaultNFT.deploy(name, symbol, description, baseTokenURI);

  await nft.deployed();

  console.log("MoonVaultNFT deployed to:", nft.address);
  console.log("Collection Name:", name);
  console.log("Collection Symbol:", symbol);
  console.log("Owner:", (await nft.owner()));

  // Optional: Update the contract with a specific baseTokenURI if needed
  // await nft.setBaseURI("https://api.moonvault.com/metadata/");

  // Optional: Set a mint fee (example: 0.01 ETH or MATIC)
  // const mintFee = ethers.utils.parseEther("0.01");
  // await nft.setMintFee(mintFee);
  
  // Verify the contract on Etherscan/Polygonscan (optional, only if API keys are set)
  if (process.env.POLYGONSCAN_API_KEY) {
    console.log("Waiting for block confirmations...");
    // Wait for 6 block confirmations to ensure the contract is deployed
    await nft.deployTransaction.wait(6);
    
    console.log("Verifying contract on scanner...");
    // Verify the contract
    await hre.run("verify:verify", {
      address: nft.address,
      constructorArguments: [
        name,
        symbol,
        description,
        baseTokenURI
      ],
    });
    console.log("Contract verified");
  }
}

// We recommend this pattern to be able to use async/await everywhere
// and properly handle errors.
main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });