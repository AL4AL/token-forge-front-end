'use client';

import { useAccount, useWriteContract } from 'wagmi';
import { CONTRACT_ADDRESS, ABI } from '@/lib/wagmiConfig';
import toast from 'react-hot-toast';
import { useMintStatus } from '@/lib/hooks/useMintStatus';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useTransactionManager } from '@/lib/hooks/useTransactionManager';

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
    isRefetchBurnCountError,
  } = useMintStatus();
  const queryClient = useQueryClient();
  const [isTransactionPending, setIsTransactionPending] = useState<boolean>(false);

  const txManager = useTransactionManager(
    queryClient,
    address,
    {
      loading: undefined,
      success: '#1 Rarity token minted!',
      error: undefined,
    },
  );

  useEffect(() => {
    if (isRefetchMintCountError || isRefetchBurnCountError) {
      toast.error('Getting latest mint and balance information failed', { id: 'refetch-counts-error' });
    }
  }, [isRefetchMintCountError, isRefetchBurnCountError]);

  const doMint = async () => {
    setIsTransactionPending(true);
    if (!isWalletReadyToGo()) {
      toast.error('Please connect your wallet using \'Connect Wallet\' button and switch to Takio Hekla network.', {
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

    await txManager.handleTx(writeContractAsync({
      abi: ABI,
      address: CONTRACT_ADDRESS,
      functionName: 'mint',
      args: [address, '0x0'],
    }));

    setIsTransactionPending(false);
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