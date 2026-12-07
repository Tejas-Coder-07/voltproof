import fs from "fs";
import path from "path";
import { artifacts, ethers } from "hardhat";

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log(`Deploying contracts with account: ${deployer.address}`);

  // 1. Deploy FlexCredit
  const FlexCredit = await ethers.getContractFactory("FlexCredit");
  const flexCredit = await FlexCredit.deploy(deployer.address);
  await flexCredit.waitForDeployment();
  const creditAddress = await flexCredit.getAddress();
  console.log(`FlexCredit deployed to: ${creditAddress}`);

  // 2. Deploy VoltProofRegistry
  const VoltProofRegistry = await ethers.getContractFactory("VoltProofRegistry");
  const registry = await VoltProofRegistry.deploy(creditAddress);
  await registry.waitForDeployment();
  const registryAddress = await registry.getAddress();
  console.log(`VoltProofRegistry deployed to: ${registryAddress}`);

  // 3. Link FlexCredit minter exclusively to VoltProofRegistry
  const setRegistryTx = await flexCredit.setRegistry(registryAddress);
  await setRegistryTx.wait();
  console.log(`FlexCredit registry set to: ${registryAddress}`);

  // 4. Grant SUBMITTER_ROLE to deployer
  const submitterRole = await registry.SUBMITTER_ROLE();
  const grantTx = await registry.grantRole(submitterRole, deployer.address);
  await grantTx.wait();
  console.log(`Granted SUBMITTER_ROLE to deployer: ${deployer.address}`);

  // 5. Export ABIs to chain_client/abi/
  const abiDir = path.resolve(__dirname, "../../chain_client/abi");
  fs.mkdirSync(abiDir, { recursive: true });

  const registryArtifact = await artifacts.readArtifact("VoltProofRegistry");
  fs.writeFileSync(
    path.join(abiDir, "VoltProofRegistry.json"),
    JSON.stringify(registryArtifact.abi, null, 2)
  );

  const creditArtifact = await artifacts.readArtifact("FlexCredit");
  fs.writeFileSync(
    path.join(abiDir, "FlexCredit.json"),
    JSON.stringify(creditArtifact.abi, null, 2)
  );

  console.log(`Exported ABIs to: ${abiDir}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
