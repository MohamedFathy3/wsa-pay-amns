/* Wallet service barrel: stable domain API composed from one-endpoint modules. */
import { walletApproveEndpoint } from "./wallets/wallet-approve-endpoint";
import { walletCreateEndpoint } from "./wallets/wallet-create-endpoint";
import { walletHistoryEndpoint } from "./wallets/wallet-history-endpoint";
import { walletHistoryPdfEndpoint } from "./wallets/wallet-history-pdf-endpoint";
import { walletListEndpoint } from "./wallets/wallet-list-endpoint";
import { walletTransactionEndpoint } from "./wallets/wallet-transaction-endpoint";
export const walletService = { list: walletListEndpoint, create: walletCreateEndpoint, transact: walletTransactionEndpoint, history: walletHistoryEndpoint, exportHistory: walletHistoryPdfEndpoint, approve: walletApproveEndpoint };
