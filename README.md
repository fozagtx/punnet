# Punnet

Punnet is a small index fund you hold in your crypto wallet.

You put in $10. It is split across four companies:

| Company | Your share of the $10 |
|---|---|
| NVIDIA | about $2.50 |
| Apple | about $2.50 |
| Alphabet (Google) | about $2.50 |
| Meta (Facebook) | about $2.50 |

You get one token for it, called PUNNET. If NVIDIA goes up 10% and the others don't move, your $10 becomes $10.25.

To get out, you have two choices: sell the token for dollars, or trade it in and receive the four stocks themselves.

**Try it:** https://getpunnet.vercel.app

## How is it different from a normal index fund?

| | Normal index fund | Punnet |
|---|---|---|
| Who runs it | A company | Nobody. The code is fixed and can't be changed |
| Yearly fee | Yes | None |
| When you can trade | When the stock market is open | Any time, including weekends |
| Can you take out the stocks inside? | Usually not | Yes |

## Is this real money?

Not yet. Punnet runs on Base Sepolia, a test network where the money is free and worth nothing.

The stocks are tokenized stocks. These are crypto tokens that follow the price of a real share. Holding one does not make you a shareholder.

## What one token holds

| Stock | Amount inside |
|---|---|
| NVIDIA (NVDAc) | 0.01950 |
| Apple (AAPLc) | 0.00736 |
| Alphabet (GOOGLc) | 0.00927 |
| Meta (METAc) | 0.00363 |

These amounts are fixed forever. You can pay with USDC (digital dollars) or put in the four stocks yourself. Because the amounts are fixed, the $2.50 split changes as prices move.

## Contracts on Base Sepolia

| Contract | Address |
|---|---|
| Punnet token | [0x7c02Df00ef43a9E66a1B48E011638e39D39F3122](https://sepolia.basescan.org/address/0x7c02Df00ef43a9E66a1B48E011638e39D39F3122) |
| Buy with USDC | [0xfBf715745fAC2588478fBbFdEdB5fceD5d50d6D8](https://sepolia.basescan.org/address/0xfBf715745fAC2588478fBbFdEdB5fceD5d50d6D8) |

Real transactions: [buying 2 tokens](https://sepolia.basescan.org/tx/0xc49ac222a3dd09f7f21928cb8ccc0f698c606894f0158b16f2765415d9b89763) and [swapping 1 back for the stocks](https://sepolia.basescan.org/tx/0x64c566f9b1fc379d70fef0e73fee90c114e089831a5a17aaa2077c0d79abe509). The rest of the addresses are in [deployments/84532.json](deployments/84532.json).

Built for the Programmable Stock Markets track of Base's Stocks Maxxing contest.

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

The landing page grids and cards are adapted from [VengeanceUI](https://github.com/Ashutoshx7/VengeanceUI) (MIT).
