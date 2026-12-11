// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {TestToken} from "./TestToken.sol";

/// @notice TEST TOKEN WITH NO VALUE. Stands in for USDC on Base Sepolia.
contract MockUSDC is TestToken {
    constructor() TestToken("Punnet test USDC", "tUSDC", 6, 1_000e6) {}
}
