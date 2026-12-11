// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {Script} from "forge-std/Script.sol";
import {VmSafe} from "forge-std/Vm.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {Math} from "@openzeppelin/contracts/utils/math/Math.sol";
import {BasketToken} from "../src/BasketToken.sol";
import {UniswapBasketZap} from "../src/UniswapBasketZap.sol";
import {MockB20} from "../src/mocks/MockB20.sol";
import {MockUSDC} from "../src/mocks/MockUSDC.sol";

interface INonfungiblePositionManager {
    struct MintParams {
        address token0;
        address token1;
        uint24 fee;
        int24 tickLower;
        int24 tickUpper;
        uint256 amount0Desired;
        uint256 amount1Desired;
        uint256 amount0Min;
        uint256 amount1Min;
        address recipient;
        uint256 deadline;
    }

    function createAndInitializePoolIfNecessary(address token0, address token1, uint24 fee, uint160 sqrtPriceX96)
        external
        payable
        returns (address pool);
    function mint(MintParams calldata params)
        external
        payable
        returns (uint256 tokenId, uint128 liquidity, uint256 amount0, uint256 amount1);
}

/// @notice Deploys the Base Sepolia test setup: test tokens, five Uniswap V3 pools, basket and zap.
/// Pools open at the live Base mainnet Aerodrome prices. Writes ../deployments/<DEPLOYMENT_FILE>.
contract Deploy is Script {
    INonfungiblePositionManager constant POSITIONS =
        INonfungiblePositionManager(0x27F971cb582BF9E50F397e4d29a5C7A34f11faA2);
    address constant ROUTER = 0x94cC0AaC535CCDB3C01d6787D6413C739ae12bc4;
    uint24 constant FEE = 500;
    int24 constant MAX_TICK = 887270; // full range at tick spacing 10

    uint256 constant POOL_USDC = 250_000e6; // per stock pool, matched by the same value of stock
    uint256 constant BASKET_POOL_SHARES = 10_000e18;
    uint256 constant KEEPER_USDC = 100_000e6; // the keeper also gets this value of each stock

    // Aerodrome USDC/stock pools on Base mainnet: NVDAc, AAPLc, GOOGLc, METAc. USDC is token0 in all four.
    address[4] mainnetPools = [
        0x853F5f1B92b16714Fe6CDA67CAad0856B83C7ab9,
        0xA3b1E3f9747065e2073722Ff4c9027d3eA4994F0,
        0xB1987CAD1682841b4b641d50E520777eC5Ab5542,
        0xEAF57753BC382E0324a1D43F72E7027705a2273E
    ];
    string[4] names =
        ["Punnet test NVIDIA", "Punnet test Apple", "Punnet test Alphabet", "Punnet test Meta"];

    struct Deployment {
        address usdc;
        address[] stocks;
        address[] pools;
        uint256[] units;
        address basket;
        address zap;
        address basketPool;
    }

    function run() external {
        require(block.chainid == 84532, "Base Sepolia only");
        uint256 key = vm.envUint("DEPLOYER_PRIVATE_KEY");
        uint256[4] memory prices = mainnetPrices();
        uint256 startBlock = block.number;

        vm.startBroadcast(key);
        Deployment memory d = deploy(vm.addr(key), vm.envAddress("KEEPER_ADDRESS"), prices);
        vm.stopBroadcast();

        // A dry run must not leave addresses behind that were never deployed.
        if (vm.isContext(VmSafe.ForgeContext.ScriptBroadcast)) save(d, startBlock);
    }

    /// @param prices USDC (6 decimals) per whole stock token.
    function deploy(address owner, address keeper, uint256[4] memory prices) public returns (Deployment memory d) {
        string memory config = vm.readFile("../deployments/basket.json");
        string[] memory symbols = vm.parseJsonStringArray(config, ".symbols");
        d.units = vm.parseJsonUintArray(config, ".units");
        d.stocks = new address[](4);
        d.pools = new address[](4);

        MockUSDC usdc = new MockUSDC();
        d.usdc = address(usdc);
        usdc.mint(owner, 10 * POOL_USDC);
        usdc.mint(keeper, KEEPER_USDC);
        usdc.approve(address(POSITIONS), type(uint256).max);

        uint256 basketPrice;
        for (uint256 i; i < 4; ++i) {
            MockB20 stock = new MockB20(names[i], string.concat("t", symbols[i]));
            d.stocks[i] = address(stock);
            uint256 poolStock = POOL_USDC * 1e8 / prices[i];
            stock.mint(owner, poolStock + Math.mulDiv(BASKET_POOL_SHARES, d.units[i], 1e18));
            stock.mint(keeper, KEEPER_USDC * 1e8 / prices[i]);
            d.pools[i] = openPool(address(usdc), POOL_USDC, address(stock), poolStock, owner);
            basketPrice += d.units[i] * prices[i];
        }
        basketPrice /= 1e8;

        BasketToken basket = new BasketToken(d.stocks, d.units);
        d.basket = address(basket);
        d.zap = address(new UniswapBasketZap(basket, usdc, ROUTER));
        for (uint256 i; i < 4; ++i) {
            IERC20(d.stocks[i]).approve(address(basket), type(uint256).max);
        }
        basket.mintInKind(BASKET_POOL_SHARES, owner);
        d.basketPool = openPool(
            address(usdc), BASKET_POOL_SHARES * basketPrice / 1e18, address(basket), BASKET_POOL_SHARES, owner
        );
    }

    /// @dev Opens a full-range pool priced by the two amounts. Token order depends on the deployed addresses.
    function openPool(address a, uint256 amountA, address b, uint256 amountB, address owner)
        internal
        returns (address pool)
    {
        if (a > b) (a, amountA, b, amountB) = (b, amountB, a, amountA);
        // forge-lint: disable-next-line(unsafe-typecast) -- real prices sit far inside uint160
        uint160 sqrtPrice = uint160(Math.sqrt(Math.mulDiv(amountB, 1 << 192, amountA)));
        pool = POSITIONS.createAndInitializePoolIfNecessary(a, b, FEE, sqrtPrice);
        IERC20(a).approve(address(POSITIONS), type(uint256).max);
        IERC20(b).approve(address(POSITIONS), type(uint256).max);
        POSITIONS.mint(
            INonfungiblePositionManager.MintParams(
                a, b, FEE, -MAX_TICK, MAX_TICK, amountA, amountB, 0, 0, owner, block.timestamp + 1 hours
            )
        );
    }

    /// @dev USDC (6 decimals) per whole stock, read from Base mainnet without leaving the Sepolia fork.
    function mainnetPrices() internal returns (uint256[4] memory prices) {
        for (uint256 i; i < 4; ++i) {
            string memory params =
                string.concat('[{"to":"', vm.toString(mainnetPools[i]), '","data":"0x3850c7bd"},"latest"]'); // slot0()
            bytes memory slot0 = vm.rpc(vm.rpcUrl("base"), "eth_call", params);
            uint256 sqrtPrice;
            assembly {
                sqrtPrice := mload(add(slot0, 32))
            }
            // price = 1e8 / (sqrtPrice / 2^96)^2
            prices[i] = Math.mulDiv(1e8, 1 << 192, sqrtPrice * sqrtPrice);
            require(prices[i] > 1e6 && prices[i] < 100_000e6, "Bad mainnet price");
        }
    }

    function save(Deployment memory d, uint256 startBlock) internal {
        string memory o = "deployment";
        vm.serializeBool(o, "deployed", true);
        vm.serializeUint(o, "startBlock", startBlock);
        vm.serializeAddress(o, "usdc", d.usdc);
        vm.serializeAddress(o, "stocks", d.stocks);
        vm.serializeAddress(o, "pools", d.pools);
        vm.serializeUint(o, "units", d.units);
        vm.serializeAddress(o, "basket", d.basket);
        vm.serializeAddress(o, "zap", d.zap);
        string memory json = vm.serializeAddress(o, "basketPool", d.basketPool);
        vm.writeJson(json, string.concat("../deployments/", vm.envOr("DEPLOYMENT_FILE", string("84532.json"))));
    }
}
