// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {Pausable} from "@openzeppelin/contracts/utils/Pausable.sol";
import {IERC165} from "@openzeppelin/contracts/utils/introspection/IERC165.sol";
import {TestToken} from "./TestToken.sol";

/// @notice TEST TOKEN WITH NO VALUE. Stands in for a tokenized stock on Base Sepolia.
/// Copies the two behaviours the basket has to live with: a display multiplier (ERC-8056) that never changes raw
/// balances, and an issuer pause that stops every transfer.
contract MockB20 is TestToken, Pausable, IERC165 {
    uint256 private _oldMultiplier = 1e18;
    uint256 public newUIMultiplier = 1e18;
    uint256 public effectiveAt;

    event UIMultiplierUpdated(uint256 oldMultiplier, uint256 newMultiplier, uint256 effectiveAtTimestamp);

    error BadMultiplier();

    constructor(string memory name_, string memory symbol_) TestToken(name_, symbol_, 8, 1e8) {}

    /// @notice Display multiplier, 1e18 = 1.0.
    function uiMultiplier() public view returns (uint256) {
        return block.timestamp >= effectiveAt ? newUIMultiplier : _oldMultiplier;
    }

    function setUIMultiplier(uint256 multiplier, uint256 at) external onlyOwner {
        if (multiplier == 0 || at < block.timestamp) revert BadMultiplier();
        _oldMultiplier = uiMultiplier();
        newUIMultiplier = multiplier;
        effectiveAt = at;
        emit UIMultiplierUpdated(_oldMultiplier, multiplier, at);
    }

    function pause() external onlyOwner {
        _pause();
    }

    function unpause() external onlyOwner {
        _unpause();
    }

    function supportsInterface(bytes4 id) external pure returns (bool) {
        // ERC-165, and ERC-8056's IScaledUIAmount and IScaledUIAmountNewUIMultiplier.
        return id == type(IERC165).interfaceId || id == 0xa60bf13d || id == 0x4bd27648;
    }

    function _update(address from, address to, uint256 value) internal override whenNotPaused {
        super._update(from, to, value);
    }
}
