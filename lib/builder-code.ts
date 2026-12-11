import { Attribution } from "ox/erc8021"

const code = process.env.NEXT_PUBLIC_BUILDER_CODE

/** ERC-8021 suffix crediting this app on Base. Undefined, and so left off, when no Builder Code is set. */
export const dataSuffix = code ? Attribution.toDataSuffix({ codes: [code] }) : undefined
