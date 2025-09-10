'use client';

import { useAccount, useWaitForTransactionReceipt, useWriteContract } from 'wagmi';
import { CONTRACT_ADDRESS, ABI } from '@/lib/wagmiConfig';
import toast from 'react-hot-toast';
import { useMintStatus } from '@/lib/hooks/useMintStatus';
import { useQueryClient } from '@tanstack/react-query';
import { readContractQueryKey } from '@wagmi/core/query';
import { burnCountConfig, mintCountConfig, rarityBalancesConfig } from '@/lib/contractReads';
import { useEffect, useState } from 'react';

interface MintButtonProps {
  className?: string;
}

export default function MintButton ({ className }: MintButtonProps) {
  const { address } = useAccount();
  const { writeContractAsync } = useWriteContract();
  const {
    canMint,
    isAtLimit,
    refetchMintCount,
    refetchBurnCount,
    isWalletReadyToGo,
    isRefetchMintCountError,
    isRefetchBurnCountError
  } = useMintStatus();
  const queryClient = useQueryClient();
  const [isTransactionPending, setIsTransactionPending] = useState<boolean>(false);
  const [pendingTxHash, setPendingTxHash] = useState<`0x${string}` | undefined>();
  const {
    isSuccess: isMintConfirmed,
    isError: isFetchingMintReceiptFailed,
  } = useWaitForTransactionReceipt({
    hash: pendingTxHash,
  });

  useEffect(() => {
    if (isRefetchMintCountError || isRefetchBurnCountError) {
      toast.error('Getting latest mint and balance information failed', {id: 'refetch-counts-error'});
    }
  }, [isRefetchMintCountError, isRefetchBurnCountError]);

  useEffect(() => {
    if (isWalletReadyToGo() && pendingTxHash && isMintConfirmed) {
      toast.success('#1 Rarity token minted!', { id: pendingTxHash });
      // Using ! for address, as address already validated by isWalletReadyToGo
      queryClient.invalidateQueries({
        queryKey: readContractQueryKey(rarityBalancesConfig(address!)),
      });
      queryClient.invalidateQueries({
        queryKey: readContractQueryKey(mintCountConfig(address!)),
      });
      queryClient.invalidateQueries({
        queryKey: readContractQueryKey(burnCountConfig(address!)),
      });
    }
    if (isFetchingMintReceiptFailed) {
      toast.error('Failed to fetch confirmation status', { id: pendingTxHash });
    }
    if (isMintConfirmed || isFetchingMintReceiptFailed) {
      setIsTransactionPending(false);
      setPendingTxHash(undefined);
    }
  }, [address, isFetchingMintReceiptFailed, isMintConfirmed, isWalletReadyToGo, pendingTxHash, queryClient]);

  const doMint = async () => {
    setIsTransactionPending(true);
    if (!isWalletReadyToGo()) {
      toast.error('Please connect your wallet using \'Connect Wallet\' button', {
        icon: 'ℹ️',
        style: {
          backgroundColor: 'var(--color-info-content)',
          color: 'var(--color-info)',
        },
      });
      setIsTransactionPending(false);
      return;
    }
    refetchMintCount();
    refetchBurnCount();

    if (!canMint) {
      toast.error('Mint limit reached. Upgrade your NFTs to mint more!');
      setIsTransactionPending(false);
      return;
    }

    const toastId = toast.loading('Submitting mint transaction...');

    try {
      const hash = await writeContractAsync({
        abi: ABI,
        address: CONTRACT_ADDRESS,
        functionName: 'mint',
        args: [address, '0x0'],
      });
      setPendingTxHash(hash);
      toast.loading('Waiting for confirmation...', { id: hash });
      toast.dismiss(toastId);
    } catch (error: unknown) {
      setIsTransactionPending(false);
      let message = 'Transaction failed';

      if (error instanceof Error) {
        if (error.message.includes('User rejected') || error.message.includes('rejected')) {
          message = 'Transaction cancelled by user';
        } else if (error.message.includes('insufficient funds')) {
          message = 'Insufficient funds for transaction';
        }
      }
      toast.error(message, { id: toastId });
    }
  };

  let buttonStyleClass = 'btn-primary';

  if (isAtLimit) {
    buttonStyleClass = 'btn-error';
  } else {
    if (!isWalletReadyToGo()) {
      buttonStyleClass = 'btn-primary btn-soft';
    } else if (isTransactionPending) {
      buttonStyleClass = 'btn-disabled';
    }
  }

  return (
    <button
      className={`btn ${buttonStyleClass} rounded-sm ${className || ''}`}
      onClick={doMint}>
      Mint
    </button>
  );
}