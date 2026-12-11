// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {Math} from "@openzeppelin/contracts/utils/math/Math.sol";
import {ReentrancyGuardTransient} from "@openzeppelin/contracts/utils/ReentrancyGuardTransient.sol";

/// @title Punnet: a fixed basket of tokenized stocks in one ERC-20
/// @notice Every 1e18 shares is backed by a fixed raw amount of each stock. The list and amounts never change.
/// There is no owner, fee, upgrade, oracle or router. If an issuer pauses one stock, minting and redeeming wait for it.
contract BasketToken is ERC20, ReentrancyGuardTransient {
    using SafeERC20 for IERC20;

    uint256 private constant ONE = 1e18;

    // Written only in the constructor.
    address[] private _stocks;
    uint256[] private _units;

    event Minted(address indexed from, address indexed to, uint256 shares);
    event Redeemed(address indexed from, address indexed to, uint256 shares);

    error BadContents();
    error ZeroShares();

    /// @param stocks_ Stock tokens held by the basket. They must move exact amounts (no transfer fee or rebase).
    /// @param units_ Raw units of each stock behind 1e18 shares.
    constructor(address[] memory stocks_, uint256[] memory units_) ERC20("Punnet", "PUNNET") {
        if (stocks_.length == 0 || stocks_.length != units_.length) revert BadContents();
        for (uint256 i; i < stocks_.length; ++i) {
            if (stocks_[i] == address(0) || units_[i] == 0) revert BadContents();
            for (uint256 j; j < i; ++j) {
                if (stocks_[i] == stocks_[j]) revert BadContents();
            }
        }
        _stocks = stocks_;
        _units = units_;
    }

    /// @notice Deposit the stocks and receive `shares`. Amounts round up, so the basket is never short.
    function mintInKind(uint256 shares, address to) external nonReentrant {
        if (shares == 0) revert ZeroShares();
        uint256[] memory amounts = quoteMint(shares);
        for (uint256 i; i < amounts.length; ++i) {
            IERC20(_stocks[i]).safeTransferFrom(msg.sender, address(this), amounts[i]);
        }
        _mint(to, shares);
        emit Minted(msg.sender, to, shares);
    }

    /// @notice Burn `shares` and receive the stocks. Amounts round down.
    function redeemInKind(uint256 shares, address to) external nonReentrant {
        if (shares == 0) revert ZeroShares();
        uint256[] memory amounts = quoteRedeem(shares);
        _burn(msg.sender, shares);
        for (uint256 i; i < amounts.length; ++i) {
            IERC20(_stocks[i]).safeTransfer(to, amounts[i]);
        }
        emit Redeemed(msg.sender, to, shares);
    }

    function contents() external view returns (address[] memory stocks, uint256[] memory units) {
        return (_stocks, _units);
    }

    function quoteMint(uint256 shares) public view returns (uint256[] memory) {
        return _amounts(shares, Math.Rounding.Ceil);
    }

    function quoteRedeem(uint256 shares) public view returns (uint256[] memory) {
        return _amounts(shares, Math.Rounding.Floor);
    }

    function _amounts(uint256 shares, Math.Rounding rounding) private view returns (uint256[] memory amounts) {
        amounts = _units;
        for (uint256 i; i < amounts.length; ++i) {
            amounts[i] = Math.mulDiv(shares, amounts[i], ONE, rounding);
        }
    }
}
