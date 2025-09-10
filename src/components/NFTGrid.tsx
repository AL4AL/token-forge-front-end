'use client';

import { useAccount, useReadContract, useWaitForTransactionReceipt, useWriteContract } from 'wagmi';
import ABI from '@/../public/ABI.json';
import { CONTRACT_ADDRESS } from '@/lib/wagmiConfig';
import { burnCountConfig, mintCountConfig, rarityBalancesConfig } from '@/lib/contractReads';
import toast from 'react-hot-toast';
import { readContractQueryKey } from '@wagmi/core/query';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';

const TOTAL_RARITY_COUNT = 12;

function normalizeBalancesBatch (balancesData: unknown): number[] {
  return Array.isArray(balancesData) && balancesData.length === TOTAL_RARITY_COUNT
    ? Array.from({ length: TOTAL_RARITY_COUNT }, (_, index) => {
      if (typeof balancesData[index] === 'bigint') {
        return Number(balancesData[index]);
      }
      return 0;
    })
    : new Array(TOTAL_RARITY_COUNT).fill(0);
}

export default function NFTGrid ({ className }: { className?: string }) {
  const { address } = useAccount();
  const { writeContractAsync } = useWriteContract();
  const queryClient = useQueryClient();
  const [pendingTxHash, setPendingTxHash] = useState<`0x${string}` | undefined>();
  const { isSuccess: isUpgradeConfirmed } = useWaitForTransactionReceipt({
    hash: pendingTxHash,
  });

  // TODO: Handle read failure retry
  const { data: balancesData, isLoading: balancesLoading } = useReadContract(
    address ? rarityBalancesConfig(address) : undefined,
  );
  useEffect(() => {
    if (isUpgradeConfirmed && pendingTxHash) {
      toast.success(`Congratulations, Your upgrade was successful! 🎊`, { id: pendingTxHash });

      // Invalidate queries after confirmation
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
  }, [isUpgradeConfirmed, pendingTxHash, queryClient, address]);

  const balances: number[] = normalizeBalancesBatch(balancesData);

  const upgradeTo = async (tokenId: number) => {
    // TODO handle invalid cases
    if (!address) return;
    const toastId = toast.loading('Submitting mint transaction...');

    try {
      const hash = await writeContractAsync({
        abi: ABI,
        address: CONTRACT_ADDRESS,
        functionName: 'upgradeTokenTo',
        args: [tokenId],
      });
      setPendingTxHash(hash);
      toast.dismiss(toastId);
      toast.loading('Waiting for confirmation...', { id: hash });
      await queryClient.invalidateQueries({
        queryKey: readContractQueryKey(rarityBalancesConfig(address)),
      });
    } catch (_) {
      toast.error('Transaction failed', { id: toastId });
    }
  };
  return (
    <div className={`flex flex-wrap justify-center gap-4 px-2 ${className}`}>
      {Array.from({ length: TOTAL_RARITY_COUNT }, (_, index) => {
        const rarityId = index + 1;
        const balance = balances[index] ?? 0;
        const isUltimate = rarityId === TOTAL_RARITY_COUNT;

        const canUpgrade = !!address && !balancesLoading && balance >= 2;

        return (
          <div
            key={rarityId}
            className="card w-64 bg-base-100 shadow-sm shadow-gray-700"
          >
            <div className="px-4 pt-4">
              <div
                className="w-full h-48 bg-gradient-to-br from-primary to-secondary rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-lg">NFT #{rarityId}</span>
              </div>
            </div>

            <div className="card-body p-4">
              <h3 className="card-title">NFT, Rarity level: {rarityId}</h3>

              <p className="text-sm text-base-content/70">
                {isUltimate ? (
                  <>Ultimate level of rarity 🔥</>
                ) : (
                  <>This is a level {rarityId} rarity — you need 2 of them to upgrade to the next level.</>
                )}
              </p>

              <div className="flex justify-between items-center mt-2">
                <div className="text-sm">
                  <span className="text-base-content/60">Balance:</span>
                  <span className="font-bold ml-1">
                    {balancesLoading ? '...' : balance}
                  </span>
                </div>
              </div>
              {!isUltimate ? (
                <button
                  className={`btn rounded-sm ${canUpgrade ? 'btn-primary' : 'btn-disabled'}`}
                  onClick={() => upgradeTo(rarityId + 1)}
                  disabled={!canUpgrade}
                >
                  {!address ? 'Connect Wallet' : 'Upgrade'}
                </button>
              ) : ''}
            </div>
          </div>
        );
      })}
    </div>
  );
}