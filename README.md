# Punnet

Four tokenized stocks in one token: NVIDIA, Apple, Alphabet and Meta. Hand the token back and you get the stocks inside.

Built for the Programmable Stock Markets track of Base's Stocks Maxxing season.

> **Status:** the contracts are written and tested, but not deployed to Base Sepolia yet. The app says so wherever it matters. Addresses will be listed here after deployment.

## How it works

Each Punnet token is backed by a fixed amount of four stocks. The amounts are set once, when the contract is deployed.

| Stock | Amount behind one token |
|---|---|
| NVDAc | 0.01950 |
| AAPLc | 0.00736 |
| GOOGLc | 0.00927 |
| METAc | 0.00363 |

- **Mint with USDC.** A helper contract buys the exact stocks, mints the token and refunds what it didn't spend, in one transaction.
- **Mint with stocks.** Deposit the four stocks yourself.
- **Trade.** It is an ordinary ERC-20, so it can trade in a pool at any hour.
- **Redeem.** Burn the token and receive the stocks.

## What makes it different

- **No owner.** Nobody can change the contents, charge a fee, upgrade the contract or pause it.
- **No price feed.** Minting and redeeming count stocks, not dollars, so they keep working when feeds freeze at weekends. With USDC, the most you agree to pay is the limit.
- **Rounding favours the basket.** Deposits round up and redemptions round down, so every token stays fully backed.

## Limits to know

- If a stock's issuer pauses it, minting and redeeming wait until it can move again.
- The contents never rebalance, so the weights drift as prices move.
- The contracts have not had an outside audit.
- Holding the token gives no shareholder rights. It is not available to people in the United States.

## What is real and what is a test

| Part | Source |
|---|---|
| Prices in the app | Live from Chainlink feeds and Aerodrome pools on Base mainnet |
| Stocks and USDC you mint with | Free test tokens on Base Sepolia |
| Trading pools in the demo | Uniswap V3 on Base Sepolia, because Aerodrome isn't there |
| Aerodrome support | Tested with the real stocks and pools on a fork of Base mainnet |

`scripts/keeper.ts` moves the test pools to the mainnet prices each time it runs.

## Run it

You need [Bun](https://bun.sh) 1.3 and [Foundry](https://getfoundry.sh) 1.9 or newer.

```sh
git clone --recurse-submodules https://github.com/fozagtx/punnet.git
cd punnet
bun install
cp .env.example .env
bun run dev
```

Open http://localhost:3001. The app runs without any keys.

```sh
bun run test                                   # app and keeper maths
set -a; . ./.env; set +a; bun run contracts:test   # contracts, including fork tests
```

## Code

| Path | Contents |
|---|---|
| `contracts/src/BasketToken.sol` | The token: mint and redeem for stocks |
| `contracts/src/BasketZap.sol` | Mint with USDC, with Uniswap and Aerodrome versions |
| `contracts/test` | Unit, fuzz, invariant and fork tests |
| `app`, `components`, `lib` | Next.js app |
| `scripts/keeper.ts` | Matches test pool prices to mainnet |

The interface components are adapted from [ChogQuest](https://github.com/fozagtx/ChogQuest), an earlier project of mine.
