// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title FlexCredit
 * @notice ERC20 reward token for verified VPP flexibility events.
 * @dev Uses 3 decimals so 1 token (1000 base units) = 1 kWh (1000 Wh).
 *      Only the VoltProofRegistry contract is permitted to mint tokens.
 */
contract FlexCredit is ERC20, Ownable {
    address public registry;

    event RegistryUpdated(address indexed previousRegistry, address indexed newRegistry);

    error OnlyRegistry();
    error ZeroAddress();

    modifier onlyRegistry() {
        if (msg.sender != registry) {
            revert OnlyRegistry();
        }
        _;
    }

    constructor(address initialOwner) ERC20("FlexCredit", "FLEX") Ownable(initialOwner) {}

    /**
     * @notice Sets the VoltProofRegistry contract authorized to mint tokens.
     * @param _registry Address of the deployed VoltProofRegistry contract.
     */
    function setRegistry(address _registry) external onlyOwner {
        if (_registry == address(0)) {
            revert ZeroAddress();
        }
        emit RegistryUpdated(registry, _registry);
        registry = _registry;
    }

    /**
     * @notice Returns 3 decimals so 1 FLEX = 1 kWh (1000 Wh).
     */
    function decimals() public pure override returns (uint8) {
        return 3;
    }

    /**
     * @notice Mints FlexCredit tokens (in Wh base units). Callable only by VoltProofRegistry.
     * @param to Recipient address.
     * @param amount Amount in base units (Wh).
     */
    function mint(address to, uint256 amount) external onlyRegistry {
        _mint(to, amount);
    }
}
