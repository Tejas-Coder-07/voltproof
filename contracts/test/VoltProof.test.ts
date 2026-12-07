import { expect } from "chai";
import { ethers } from "hardhat";

describe("VoltProof Contracts", function () {
  it("submits a proof, mints FlexCredit (decimals=3), and rejects duplicates", async function () {
    const [deployer, other] = await ethers.getSigners();

    const FlexCredit = await ethers.getContractFactory("FlexCredit");
    const flexCredit = await FlexCredit.deploy(deployer.address);
    await flexCredit.waitForDeployment();

    const VoltProofRegistry = await ethers.getContractFactory("VoltProofRegistry");
    const registry = await VoltProofRegistry.deploy(await flexCredit.getAddress());
    await registry.waitForDeployment();

    await flexCredit.setRegistry(await registry.getAddress());
    const submitterRole = await registry.SUBMITTER_ROLE();
    await registry.grantRole(submitterRole, deployer.address);

    expect(await flexCredit.decimals()).to.equal(3);

    const eventId = ethers.keccak256(ethers.toUtf8Bytes("event-001"));
    const deviceHash = ethers.keccak256(ethers.toUtf8Bytes("device-alpha"));
    const proofHash = ethers.keccak256(ethers.toUtf8Bytes("proof-payload-001"));
    const readingsRoot = ethers.keccak256(ethers.toUtf8Bytes("readings-001"));
    const flexWh = 2500n; // 2.5 kWh

    await expect(
      registry.submitProof(eventId, deviceHash, proofHash, flexWh, readingsRoot)
    ).to.emit(registry, "ProofSubmitted");

    expect(await flexCredit.balanceOf(deployer.address)).to.equal(2500n);

    // Duplicate (eventId, deviceHash) must revert
    await expect(
      registry.submitProof(eventId, deviceHash, proofHash, flexWh, readingsRoot)
    ).to.be.revertedWith("VoltProofRegistry: duplicate proof");

    // Non-submitter cannot call submitProof
    const eventId2 = ethers.keccak256(ethers.toUtf8Bytes("event-002"));
    await expect(
      registry
        .connect(other)
        .submitProof(eventId2, deviceHash, proofHash, flexWh, readingsRoot)
    ).to.be.reverted;

    // Direct mint on FlexCredit must revert for non-registry accounts
    await expect(
      flexCredit.mint(deployer.address, 1000n)
    ).to.be.revertedWithCustomError(flexCredit, "OnlyRegistry");
  });
});
