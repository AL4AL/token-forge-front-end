'use client';

import { useAccount } from 'wagmi';
import { taikoHekla } from 'viem/chains';
import { burnCountConfig, mintCountConfig } from '@/lib/contractReads';
import { computeMintMetrics } from '@/lib/mintUtils';
import { contractClient } from '@/lib/contractClient';
import { useQuery } from 'wagmi/query';
import { readContractQueryKey } from '@wagmi/core/query';

const MINT_LIMIT = 6; // TODO: Read from config function of contract

export function useMintStatus() {
  const { address, chainId, status } = useAccount();

  const { data: mintCountData, refetch: refetchMintCount, isRefetchError: isRefetchMintCountError } = useQuery({
    queryKey: readContractQueryKey(mintCountConfig(address!)),
    queryFn: () => contractClient.getMintCount(address!),
  });
  const { data: burnCountData, refetch: refetchBurnCount, isRefetchError: isRefetchBurnCountError } = useQuery({
    queryKey: readContractQueryKey(burnCountConfig(address!)),
    queryFn: () => contractClient.getBurnCount(address!),
  });

  const {
    mintCount,
    burnCount,
    currentMints,
    remainingMints,
    canMint,
    isAtLimit,
  } =  computeMintMetrics(
    mintCountData,
    burnCountData,
    MINT_LIMIT
  );

  const isWalletReadyToGo = () => {
    return (status === 'connected' && !!address && chainId === taikoHekla.id);
  };

  return {
    mintCount,
    burnCount,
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