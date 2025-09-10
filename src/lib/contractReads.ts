import ABI from '@/../public/ABI.json';
import { CONTRACT_ADDRESS } from '@/lib/wagmiConfig';

export const TOTAL_RARITY_COUNT = 12;

export function rarityBalancesConfig (address: string) {
  return {
    abi: ABI,
    address: CONTRACT_ADDRESS,
    functionName: 'balanceOfBatch' as const,
    args: [
      Array(TOTAL_RARITY_COUNT).fill(address),
      Array.from({ length: TOTAL_RARITY_COUNT }, (_, i) => i + 1)
    ],
  };
}

export function mintCountConfig(address: string) {
  return {
    abi: ABI,
    address: CONTRACT_ADDRESS,
    functionName: 'mintCount',
    args: [address],
  };
}

export function burnCountConfig(address: string) {
  return {
    abi: ABI,
    address: CONTRACT_ADDRESS,
    functionName: 'burnCount',
    args: [address],
  };
}