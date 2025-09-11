import { useState, useEffect } from 'react';
import { useWaitForTransactionReceipt } from 'wagmi';
import toast from 'react-hot-toast';
import { QueryClient } from '@tanstack/react-query';
import { invalidateAccountQueries } from '@/lib/queryInvalidations';

export function useTransactionManager (
  queryClient: QueryClient,
  address: `0x${string}` | undefined,
  messages: {
    loading: string | undefined,
    success: string | undefined,
    error: string | undefined
  } | undefined = undefined,
) {
  const [pendingHash, setPendingHash] = useState<string | undefined>(undefined);
  const { isSuccess, isError } = useWaitForTransactionReceipt({ hash: pendingHash as `0x${string}` });

  useEffect(() => {
    if (!pendingHash) return;
    if (isSuccess) {
      toast.success(messages?.success ? messages.success : 'Transaction confirmed', { id: pendingHash });
      if (address) {
        invalidateAccountQueries(queryClient, address);
      }
    }
    if (isError) {
      toast.error(messages?.error ? messages.error : 'Transaction failed', { id: pendingHash });
    }
    if (isSuccess || isError) {
      setPendingHash(undefined);
    }
  }, [pendingHash, isSuccess, isError, queryClient, address, messages]);

  return {
    pendingHash,
    setPendingHash,
    isPending: !!pendingHash && !isSuccess && !isError,
    async handleTx (promise: Promise<string>) {
      const toastId = toast.loading('Submitting transaction...');
      try {
        const hash = await promise;
        toast.dismiss(toastId);
        toast.loading(messages?.loading ? messages.loading : 'Waiting for confirmation...', { id: hash });
        setPendingHash(hash);
        return hash;
      } catch (_) {
        toast.error('Transaction failed', { id: toastId });
      }
    },
  };
}
