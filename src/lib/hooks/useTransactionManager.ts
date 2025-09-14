import { useState } from 'react';
import toast from 'react-hot-toast';
import { invalidateAccountQueries } from '@/lib/queryInvalidations';
import { QueryClient } from '@tanstack/react-query';
import { usePublicClient } from 'wagmi';

type TxStatus = 'pending' | 'success' | 'error';

type PendingTx = {
  hash: `0x${string}`;
  status: TxStatus;
};

export function useTransactionManager(
  queryClient: QueryClient,
  address: `0x${string}` | undefined,
  messages: {
    loading?: string,
    success?: string,
    error?: string
  } = {},
) {
  const wagmiPublicClient = usePublicClient();
  const [pendingTxs, setPendingTxs] = useState<PendingTx[]>([]);

  async function handleTx(promise: Promise<`0x${string}`>) {
    const toastId = toast.loading('Submitting transaction...');
    try {
      const hash = await promise;
      toast.dismiss(toastId);

      // Add to pending txs array
      setPendingTxs(prev => [...prev, { hash, status: 'pending' }]);

      toast.loading(messages.loading ?? 'Waiting for confirmation...', { id: hash });

      // Wait for receipt in background, update state and toasts
      // No need for async/await here, fire and forget
      wagmiPublicClient!.waitForTransactionReceipt({ hash }).then(
        (_) => {
          toast.success(messages.success ?? 'Transaction confirmed', { id: hash });
          setPendingTxs((txs) =>
            txs.map(tx =>
              tx.hash === hash ? { ...tx, status: 'success' } : tx,
            ),
          );
          if (address) {
            invalidateAccountQueries(queryClient, address);
          }
        },
        (_) => {
          toast.error(messages.error ?? 'Transaction failed', { id: hash });
          setPendingTxs((txs) =>
            txs.map(tx =>
              tx.hash === hash ? { ...tx, status: 'error' } : tx,
            ),
          );
        }
      );
      return hash;
    } catch (_) {
      toast.error('Transaction failed', { id: toastId });
    }
  }

  return {
    pendingTxs,
    isPending: pendingTxs.some(tx => tx.status === 'pending'),
    pendingHash: pendingTxs.find(tx => tx.status === 'pending')?.hash,
    handleTx,
  };
}