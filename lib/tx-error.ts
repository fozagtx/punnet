import { BaseError, ContractFunctionRevertedError, UserRejectedRequestError } from "viem"

/** One plain sentence for anything that can go wrong while sending a transaction. */
export function txErrorMessage(error: unknown): string {
  // Privy throws plain errors, for example when its window is closed.
  if (!(error instanceof BaseError) && /reject|exited|cancel|denied/i.test(String((error as Error)?.message))) return "You cancelled the request."
  if (!(error instanceof BaseError)) return "Something went wrong. Nothing more was sent."
  if (error.walk((e) => e instanceof UserRejectedRequestError || (e as { code?: number }).code === 4001)) return "You rejected the request in your wallet."

  const revert = error.walk((e) => e instanceof ContractFunctionRevertedError)
  if (revert instanceof ContractFunctionRevertedError) {
    const name = revert.data?.errorName
    const reason = revert.reason ?? ""
    if (name === "EnforcedPause") return "One of the stocks is paused by its issuer. Try again once it is moving."
    if (name === "FaucetCooldown") return "You already claimed this in the last 24 hours."
    if (name === "Expired") return "The request waited too long. Try again."
    if (name === "ERC20InsufficientBalance") return "You don't have enough tokens for this."
    if (name === "ERC20InsufficientAllowance") return "The approval hasn't gone through yet. Try again."
    if (/Too much requested|Too little received/.test(reason)) return "The price moved more than 1%. Try again."
    if (/STF|insufficient/i.test(reason)) return "You don't have enough tokens for this."
  }
  if (/insufficient funds|exceeds the balance of the account/i.test(error.message)) return "You need a little more test ETH to pay for the transaction."
  return "The transaction failed. Your tokens were not moved by this step."
}
