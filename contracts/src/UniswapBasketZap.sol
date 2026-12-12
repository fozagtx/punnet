// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {BasketZap, BasketToken, IERC20} from "./BasketZap.sol";

interface ISwapRouter02 {
    struct ExactInputSingleParams {
        address tokenIn;
        address tokenOut;
        uint24 fee;
        address recipient;
        uint256 amountIn;
        uint256 amountOutMinimum;
        uint160 sqrtPriceLimitX96;
    }

    struct ExactOutputSingleParams {
        address tokenIn;
        address tokenOut;
        uint24 fee;
        address recipient;
        uint256 amountOut;
        uint256 amountInMaximum;
        uint160 sqrtPriceLimitX96;
    }

    function exactInputSingle(ExactInputSingleParams calldata params) external payable returns (uint256 amountOut);
    function exactOutputSingle(ExactOutputSingleParams calldata params) external payable returns (uint256 amountIn);
}

/// @notice Zap for Uniswap V3 pools with a 0.05% fee. Used on Base Sepolia, where Aerodrome does not exist.
contract UniswapBasketZap is BasketZap {
    uint24 public constant FEE = 500;

    constructor(BasketToken basket_, IERC20 usdc_, address router_) BasketZap(basket_, usdc_, router_) {}

    function _buy(address stock, uint256 amountOut, uint256 maxIn) internal override returns (uint256) {
        return ISwapRouter02(router)
            .exactOutputSingle(
                ISwapRouter02.ExactOutputSingleParams(address(usdc), stock, FEE, address(this), amountOut, maxIn, 0)
            );
    }
}
