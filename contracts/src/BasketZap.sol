// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {ReentrancyGuardTransient} from "@openzeppelin/contracts/utils/ReentrancyGuardTransient.sol";
import {BasketToken} from "./BasketToken.sol";

/// @title Mint Punnet with USDC in one transaction
/// @notice Buys the exact stocks the basket needs, mints, and refunds unspent USDC. Holds nothing between calls.
/// It uses no price feed: the caller's `maxUsdcIn` is the only price limit, so it also works at weekends.
abstract contract BasketZap is ReentrancyGuardTransient {
    using SafeERC20 for IERC20;

    BasketToken public immutable basket;
    IERC20 public immutable usdc;
    address public immutable router;

    event Zapped(address indexed from, address indexed to, uint256 shares, uint256 usdcSpent);

    error Expired();

    constructor(BasketToken basket_, IERC20 usdc_, address router_) {
        basket = basket_;
        usdc = usdc_;
        router = router_;
    }

    function mintWithUSDC(uint256 shares, uint256 maxUsdcIn, uint256 deadline, address to)
        external
        nonReentrant
        returns (uint256 spent)
    {
        if (block.timestamp > deadline) revert Expired();
        (address[] memory stocks,) = basket.contents();
        uint256[] memory amounts = basket.quoteMint(shares);

        usdc.safeTransferFrom(msg.sender, address(this), maxUsdcIn);
        usdc.forceApprove(router, maxUsdcIn);
        for (uint256 i; i < stocks.length; ++i) {
            spent += _buy(stocks[i], amounts[i], maxUsdcIn - spent);
            // The basket pulls exactly this amount, which returns the approval to zero.
            IERC20(stocks[i]).forceApprove(address(basket), amounts[i]);
        }
        usdc.forceApprove(router, 0);

        basket.mintInKind(shares, to);
        if (spent < maxUsdcIn) usdc.safeTransfer(msg.sender, maxUsdcIn - spent);
        emit Zapped(msg.sender, to, shares, spent);
    }

    /// @dev Buy exactly `amountOut` of `stock`, spending at most `maxIn` USDC.
    function _buy(address stock, uint256 amountOut, uint256 maxIn) internal virtual returns (uint256 amountIn);
}
