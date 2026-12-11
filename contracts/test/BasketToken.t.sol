// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {Test} from "forge-std/Test.sol";
import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {Pausable} from "@openzeppelin/contracts/utils/Pausable.sol";
import {ReentrancyGuardTransient} from "@openzeppelin/contracts/utils/ReentrancyGuardTransient.sol";
import {BasketToken} from "../src/BasketToken.sol";
import {MockB20} from "../src/mocks/MockB20.sol";

abstract contract BasketSetup is Test {
    MockB20[] stocks;
    BasketToken basket;
    uint256[] units = [uint256(1_950_000), 736_000, 927_000, 363_000];

    function setUpBasket() internal {
        address[] memory list = new address[](4);
        for (uint256 i; i < 4; ++i) {
            stocks.push(new MockB20("Test stock", "TEST"));
            list[i] = address(stocks[i]);
        }
        basket = new BasketToken(list, units);
    }

    function fund(address who, uint256 amount) internal {
        for (uint256 i; i < 4; ++i) {
            stocks[i].mint(who, amount);
            vm.prank(who);
            stocks[i].approve(address(basket), type(uint256).max);
        }
    }
}

/// A hostile stock that tries to redeem again while it is being sent out.
contract ReentrantStock is ERC20("Reentrant", "RE") {
    BasketToken public basket;
    bool public blocked;

    function arm(BasketToken basket_) external {
        basket = basket_;
    }

    function mint(address to, uint256 amount) external {
        _mint(to, amount);
    }

    function _update(address from, address to, uint256 value) internal override {
        super._update(from, to, value);
        if (address(basket) != address(0) && from == address(basket)) {
            try basket.redeemInKind(1, address(this)) {}
            catch (bytes memory reason) {
                blocked = bytes4(reason) == ReentrancyGuardTransient.ReentrancyGuardReentrantCall.selector;
            }
        }
    }
}

contract BasketTokenTest is BasketSetup {
    address alice = makeAddr("alice");
    address bob = makeAddr("bob");

    function setUp() public {
        setUpBasket();
        fund(alice, 1e30);
    }

    function test_mintTakesExactContents() public {
        vm.prank(alice);
        basket.mintInKind(1e18, bob);
        assertEq(basket.balanceOf(bob), 1e18);
        for (uint256 i; i < 4; ++i) {
            assertEq(stocks[i].balanceOf(address(basket)), units[i]);
        }
    }

    function test_redeemReturnsContents() public {
        vm.startPrank(alice);
        basket.mintInKind(3e18, alice);
        basket.redeemInKind(1e18, bob);
        assertEq(basket.totalSupply(), 2e18);
        for (uint256 i; i < 4; ++i) {
            assertEq(stocks[i].balanceOf(bob), units[i]);
        }
    }

    function test_smallestMintStillPaysEveryStock() public {
        vm.prank(alice);
        basket.mintInKind(1, alice);
        for (uint256 i; i < 4; ++i) {
            assertEq(stocks[i].balanceOf(address(basket)), 1);
        }
    }

    function test_zeroSharesRevert() public {
        vm.expectRevert(BasketToken.ZeroShares.selector);
        basket.mintInKind(0, alice);
        vm.expectRevert(BasketToken.ZeroShares.selector);
        basket.redeemInKind(0, alice);
    }

    function test_cannotRedeemMoreThanHeld() public {
        vm.startPrank(alice);
        basket.mintInKind(1e18, alice);
        vm.expectRevert();
        basket.redeemInKind(1e18 + 1, alice);
    }

    function test_pausedStockBlocksRedeemUntilUnpaused() public {
        vm.prank(alice);
        basket.mintInKind(1e18, alice);
        stocks[2].pause();
        vm.prank(alice);
        vm.expectRevert(Pausable.EnforcedPause.selector);
        basket.redeemInKind(1e18, alice);
        assertEq(basket.balanceOf(alice), 1e18);

        stocks[2].unpause();
        vm.prank(alice);
        basket.redeemInKind(1e18, alice);
        assertEq(basket.balanceOf(alice), 0);
    }

    function test_multiplierChangeDoesNotMoveContents() public {
        vm.prank(alice);
        basket.mintInKind(1e18, alice);
        stocks[0].setUIMultiplier(4e18, block.timestamp);
        vm.prank(alice);
        basket.redeemInKind(1e18, bob);
        assertEq(stocks[0].balanceOf(bob), units[0]);
    }

    function test_badContentsRevert() public {
        address[] memory list = new address[](2);
        uint256[] memory amounts = new uint256[](2);
        list[0] = address(stocks[0]);
        list[1] = address(stocks[0]);
        amounts[0] = amounts[1] = 1;
        vm.expectRevert(BasketToken.BadContents.selector);
        new BasketToken(list, amounts); // duplicate
        list[1] = address(stocks[1]);
        amounts[1] = 0;
        vm.expectRevert(BasketToken.BadContents.selector);
        new BasketToken(list, amounts); // zero units
        vm.expectRevert(BasketToken.BadContents.selector);
        new BasketToken(list, new uint256[](1)); // lengths differ
        vm.expectRevert(BasketToken.BadContents.selector);
        new BasketToken(new address[](0), new uint256[](0));
    }

    function test_reentryIsBlocked() public {
        ReentrantStock evil = new ReentrantStock();
        address[] memory list = new address[](1);
        uint256[] memory amounts = new uint256[](1);
        (list[0], amounts[0]) = (address(evil), 1e18);
        BasketToken b = new BasketToken(list, amounts);
        evil.mint(address(this), 2e18);
        evil.approve(address(b), 2e18);
        b.mintInKind(2e18, address(this));
        b.transfer(address(evil), 1e18); // so the inner redeem has shares and only the guard can stop it
        evil.arm(b);
        b.redeemInKind(1e18, address(this));
        assertTrue(evil.blocked());
        assertEq(evil.balanceOf(address(b)), 1e18);
    }

    function testFuzz_roundTripNeverProfits(uint256 shares) public {
        shares = bound(shares, 1, 1e36);
        uint256[] memory before = new uint256[](4);
        for (uint256 i; i < 4; ++i) {
            before[i] = stocks[i].balanceOf(alice);
        }
        vm.startPrank(alice);
        basket.mintInKind(shares, alice);
        basket.redeemInKind(shares, alice);
        for (uint256 i; i < 4; ++i) {
            uint256 afterBalance = stocks[i].balanceOf(alice);
            assertLe(afterBalance, before[i]);
            assertLe(before[i] - afterBalance, 1);
        }
    }

    function testFuzz_splitRedeemNeverBeatsWhole(uint256 shares, uint256 part) public view {
        shares = bound(shares, 2, 1e36);
        part = bound(part, 1, shares - 1);
        uint256[] memory whole = basket.quoteRedeem(shares);
        uint256[] memory a = basket.quoteRedeem(part);
        uint256[] memory b = basket.quoteRedeem(shares - part);
        for (uint256 i; i < 4; ++i) {
            assertLe(a[i] + b[i], whole[i]);
        }
    }
}

contract BasketHandler is BasketSetup {
    address[3] users = [address(0xA1), address(0xB2), address(0xC3)];
    uint256 public mints;
    uint256 public redeems;

    constructor() {
        setUpBasket();
        for (uint256 i; i < 3; ++i) {
            fund(users[i], 1e40);
        }
    }

    function token() external view returns (BasketToken) {
        return basket;
    }

    function mint(uint256 seed, uint256 shares, uint256 toSeed) external {
        vm.prank(users[seed % 3]);
        // Odd sizes around the rounding edge as well as large ones.
        basket.mintInKind(bound(shares, 1, seed % 2 == 0 ? 1e13 : 1e30), users[toSeed % 3]);
        ++mints;
    }

    function redeem(uint256 seed, uint256 shares) external {
        address user = users[seed % 3];
        uint256 held = basket.balanceOf(user);
        if (held == 0) return;
        vm.prank(user);
        basket.redeemInKind(bound(shares, 1, held), user);
        ++redeems;
    }

    function transfer(uint256 seed, uint256 toSeed, uint256 shares) external {
        address user = users[seed % 3];
        shares = bound(shares, 0, basket.balanceOf(user));
        vm.prank(user);
        basket.transfer(users[toSeed % 3], shares);
    }

    function setMultiplier(uint256 i, uint256 multiplier) external {
        stocks[i % 4].setUIMultiplier(bound(multiplier, 1e15, 1e21), block.timestamp);
    }
}

contract BasketInvariantTest is Test {
    BasketHandler handler;
    BasketToken basket;

    function setUp() public {
        handler = new BasketHandler();
        basket = handler.token();
        targetContract(address(handler));
        bytes4[] memory selectors = new bytes4[](4);
        selectors[0] = BasketHandler.mint.selector;
        selectors[1] = BasketHandler.redeem.selector;
        selectors[2] = BasketHandler.transfer.selector;
        selectors[3] = BasketHandler.setMultiplier.selector;
        targetSelector(FuzzSelector(address(handler), selectors));
    }

    function invariant_basketCoversFullSupply() public view {
        (address[] memory list,) = basket.contents();
        uint256[] memory needed = basket.quoteMint(basket.totalSupply()); // rounded up, the stricter bound
        for (uint256 i; i < list.length; ++i) {
            assertGe(ERC20(list[i]).balanceOf(address(basket)), needed[i]);
        }
    }
}
