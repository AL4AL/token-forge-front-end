'use client';

import { useAccount, useReadContract } from 'wagmi';
import { taikoHekla } from 'viem/chains';
import { burnCountConfig, mintCountConfig } from '@/lib/contractReads';

const MINT_LIMIT = 6; // TODO: Read from config function of contract

export function useMintStatus() {
  const { address, chainId, status } = useAccount();

  const { data: mintCount, refetch: refetchMintCount, isRefetchError: isRefetchMintCountError } = useReadContract(
    address ? mintCountConfig(address): undefined
  );

  const { data: burnCount, refetch: refetchBurnCount, isRefetchError: isRefetchBurnCountError } = useReadContract(
    address ? burnCountConfig(address): undefined
  );

  const isWalletReadyToGo = () => {
    return (status === 'connected' && !!address && chainId === taikoHekla.id);
  };

  let remainingMints = 0;
  let currentMints = 0;
  if ( typeof mintCount === 'bigint' && typeof burnCount === 'bigint' ) {
    remainingMints = (MINT_LIMIT) - Number(mintCount) + (Math.floor(Number(burnCount) / 3) * MINT_LIMIT);
    currentMints = Number(mintCount - burnCount);
  }

  const canMint = remainingMints > 0;
  const isAtLimit = isWalletReadyToGo() && remainingMints === 0;

  return {
    mintCount: Number(mintCount || 0),
    burnCount: Number(burnCount || 0),
    currentMints,
    remainingMints,
    canMint,
    isAtLimit,
    refetchMintCount,
    refetchBurnCount,
    isRefetchMintCountError,
    isRefetchBurnCountError,
    isWalletReadyToGo
  };
}