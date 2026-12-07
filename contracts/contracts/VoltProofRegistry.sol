// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "./FlexCredit.sol";

/**
 * @title VoltProofRegistry
 * @notice Stores verified flexibility proofs for VPP events and mints FlexCredit tokens.
 */
contract VoltProofRegistry is AccessControl, Pausable {
    bytes32 public constant SUBMITTER_ROLE = keccak256("SUBMITTER_ROLE");

    struct Proof {
        bytes32 proofHash;
        uint256 flexWh;
        bytes32 readingsRoot;
        uint256 timestamp;
        address submitter;
        bool exists;
    }

    FlexCredit public immutable flexCredit;

    // eventId => deviceHash => Proof
    mapping(bytes32 => mapping(bytes32 => Proof)) public proofs;

    event ProofSubmitted(
        bytes32 indexed eventId,
        bytes32 indexed deviceHash,
        bytes32 proofHash,
        uint256 flexWh,
        bytes32 readingsRoot,
        address indexed submitter,
        uint256 timestamp
    );

    constructor(address flexCreditAddress) {
        require(flexCreditAddress != address(0), "VoltProofRegistry: zero credit address");
        flexCredit = FlexCredit(flexCreditAddress);
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
    }

    /**
     * @notice Submit a flexibility proof for an event and device.
     * @dev Prevents duplicate (eventId, deviceHash) submissions and mints FlexCredit to msg.sender.
     */
    function submitProof(
        bytes32 eventId,
        bytes32 deviceHash,
        bytes32 proofHash,
        uint256 flexWh,
        bytes32 readingsRoot
    ) external onlyRole(SUBMITTER_ROLE) whenNotPaused {
        require(!proofs[eventId][deviceHash].exists, "VoltProofRegistry: duplicate proof");

        proofs[eventId][deviceHash] = Proof({
            proofHash: proofHash,
            flexWh: flexWh,
            readingsRoot: readingsRoot,
            timestamp: block.timestamp,
            submitter: msg.sender,
            exists: true
        });

        if (flexWh > 0) {
            flexCredit.mint(msg.sender, flexWh);
        }

        emit ProofSubmitted(
            eventId,
            deviceHash,
            proofHash,
            flexWh,
            readingsRoot,
            msg.sender,
            block.timestamp
        );
    }

    /**
     * @notice Retrieve the stored proof struct for an event and device.
     */
    function getProof(bytes32 eventId, bytes32 deviceHash) external view returns (Proof memory) {
        return proofs[eventId][deviceHash];
    }

    /**
     * @notice Pause proof submissions.
     */
    function pause() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _pause();
    }

    /**
     * @notice Unpause proof submissions.
     */
    function unpause() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _unpause();
    }
}
