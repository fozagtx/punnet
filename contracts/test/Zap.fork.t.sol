// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {Test} from "forge-std/Test.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {BasketToken} from "../src/BasketToken.sol";
import {BasketZap} from "../src/BasketZap.sol";
import {AerodromeBasketZap} from "../src/AerodromeBasketZap.sol";
import {ISwapRouter02} from "../src/UniswapBasketZap.sol";
import {MockB20} from "../src/mocks/MockB20.sol";
import {Deploy} from "../script/Deploy.s.sol";

abstract contract ZapChecks is Test {
    address alice = makeAddr("alice");
    BasketToken basket;
    BasketZap zap;
    IERC20 usdc;

    function assertZapIsEmpty() internal view {
        (address[] memory stocks,) = basket.contents();
        assertEq(usdc.balanceOf(address(zap)), 0);
        assertEq(usdc.allowance(address(zap), zap.router()), 0);
        for (uint256 i; i < stocks.length; ++i) {
            assertEq(IERC20(stocks[i]).balanceOf(address(zap)), 0);
            assertEq(IERC20(stocks[i]).allowance(address(zap), address(basket)), 0);
        }
    }

    function checkMintAndRedeem() internal {
        (address[] memory stocks, uint256[] memory units) = basket.contents();
        deal(address(usdc), alice, 100e6);
        vm.startPrank(alice);
        usdc.approve(address(zap), 60e6);
        uint256 spent = zap.mintWithUSDC(5e18, 60e6, block.timestamp, alice);

        assertEq(basket.balanceOf(alice), 5e18);
        assertEq(usdc.balanceOf(alice), 100e6 - spent);
        assertGt(spent, 30e6);
        assertLt(spent, 60e6);
        assertZapIsEmpty();

        basket.redeemInKind(5e18, alice);
        vm.stopPrank();
        for (uint256 i; i < stocks.length; ++i) {
            assertEq(IERC20(stocks[i]).balanceOf(alice), 5 * units[i]);
        }
    }

    function checkLimits() internal {
        deal(address(usdc), alice, 100e6);
        vm.startPrank(alice);
        usdc.approve(address(zap), 100e6);
        vm.expectRevert(BasketZap.Expired.selector);
        zap.mintWithUSDC(1e18, 20e6, block.timestamp - 1, alice);
        vm.expectRevert(); // $5 cannot buy a roughly $10 basket
        zap.mintWithUSDC(1e18, 5e6, block.timestamp, alice);
        vm.stopPrank();
        assertEq(usdc.balanceOf(alice), 100e6);
    }
}

/// Real Aerodrome pools and real stock tokens on a Base mainnet fork.
contract AerodromeZapForkTest is ZapChecks {
    function setUp() public {
        vm.createSelectFork(vm.envOr("BASE_RPC_URL", string("https://mainnet.base.org")));
        address[] memory stocks = new address[](4);
        stocks[0] = 0xb20000000000000000000078ee7ce2fE4908108C;
        stocks[1] = 0xb200000000000000000000C2e324d24d7eEcd1fb;
        stocks[2] = 0xb2000000000000000000002D0BA3164cc74f58B7;
        stocks[3] = 0xb2000000000000000000008bC8786B856E61707C;
        uint256[] memory units = vm.parseJsonUintArray(vm.readFile("../deployments/basket.json"), ".units");
        basket = new BasketToken(stocks, units);
        usdc = IERC20(0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913);
        zap = new AerodromeBasketZap(basket, usdc, 0x698Cb2b6dd822994581fEa6eA4Fc755d1363A92F);
    }

    function test_mintWithUsdcThenRedeemRealStocks() public {
        checkMintAndRedeem();
    }

    function test_limits() public {
        checkLimits();
    }
}

/// The deploy script and the Uniswap zap on a Base Sepolia fork.
contract UniswapZapForkTest is ZapChecks, Deploy {
    Deployment d;

    function setUp() public {
        vm.createSelectFork(vm.envOr("BASE_SEPOLIA_RPC_URL", string("https://sepolia.base.org")));
        d = deploy(address(this), makeAddr("keeper"), [uint256(128e6), 340e6, 270e6, 690e6]);
        basket = BasketToken(d.basket);
        zap = BasketZap(d.zap);
        usdc = IERC20(d.usdc);
    }

    function test_mintWithUsdcThenRedeem() public {
        checkMintAndRedeem();
    }

    function test_limits() public {
        checkLimits();
    }

    function test_pausedStockStopsMintAndReturnsEverything() public {
        MockB20(d.stocks[3]).pause();
        deal(address(usdc), alice, 100e6);
        vm.startPrank(alice);
        usdc.approve(address(zap), 60e6);
        vm.expectRevert();
        zap.mintWithUSDC(5e18, 60e6, block.timestamp, alice);
        assertEq(usdc.balanceOf(alice), 100e6);
    }

    function test_basketPoolOpensAtContentsPriceAndTrades() public {
        // 0.0195 * 128 + 0.00736 * 340 + 0.00927 * 270 + 0.00363 * 690 = 10.0060 USDC
        deal(address(usdc), alice, 10_006_000);
        vm.startPrank(alice);
        usdc.approve(ROUTER, 10_006_000);
        uint256 out = ISwapRouter02(ROUTER)
            .exactInputSingle(
                ISwapRouter02.ExactInputSingleParams(address(usdc), d.basket, FEE, alice, 10_006_000, 0, 0)
            );
        assertApproxEqRel(out, 1e18, 0.001e18); // 0.05% fee plus a tiny price move
    }
}
