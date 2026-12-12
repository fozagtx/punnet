// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {BasketZap, BasketToken, IERC20} from "./BasketZap.sol";

interface ISlipstreamRouter {
    struct ExactOutputSingleParams {
        address tokenIn;
        address tokenOut;
        int24 tickSpacing;
        address recipient;
        uint256 deadline;
        uint256 amountOut;
        uint256 amountInMaximum;
        uint160 sqrtPriceLimitX96;
    }

    function exactOutputSingle(ExactOutputSingleParams calldata params) external payable returns (uint256 amountIn);
}

/// @notice Zap for Aerodrome Slipstream pools with tick spacing 10. For Base mainnet; tested on a fork, not deployed.
contract AerodromeBasketZap is BasketZap {
    int24 public constant TICK_SPACING = 10;

    constructor(BasketToken basket_, IERC20 usdc_, address router_) BasketZap(basket_, usdc_, router_) {}

    function _buy(address stock, uint256 amountOut, uint256 maxIn) internal override returns (uint256) {
        // The zap already checked the caller's deadline.
        return ISlipstreamRouter(router)
            .exactOutputSingle(
                ISlipstreamRouter.ExactOutputSingleParams(
                    address(usdc), stock, TICK_SPACING, address(this), block.timestamp, amountOut, maxIn, 0
                )
            );
    }
}
