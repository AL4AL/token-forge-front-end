import { readContract, writeContract } from '@wagmi/core';
import { ABI, CONTRACT_ADDRESS } from '@/lib/wagmiConfig';
import config from '@/lib/wagmiConfig';

export type ContractClient = {
  getMintCount: (address: string) => Promise<bigint>;
  getBurnCount: (address: string) => Promise<bigint>;
  getRarityBalances: (address: string) => Promise<bigint[]>;
  mint: (to: string) => Promise<string>; // returns tx hash
  upgradeTo: (tokenId: number) => Promise<string>;
};

export const contractClient: ContractClient = {
  async getMintCount(address) {
    return (await readContract(config, {
      abi: ABI,
      address: CONTRACT_ADDRESS,
      functionName: 'mintCount',
      args: [address],
    })) as bigint;
  },

  async getBurnCount(address) {
    return (await readContract(config, {
      abi: ABI,
      address: CONTRACT_ADDRESS,
      functionName: 'burnCount',
      args: [address],
    })) as bigint;
  },

  async getRarityBalances(address) {
    return (await readContract(config, {
      abi: ABI,
      address: CONTRACT_ADDRESS,
      functionName: 'rarityBalances',
      args: [address],
    })) as bigint[];
  },

  async mint(to) {
    const tx = await writeContract(config, {
      abi: ABI,
      address: CONTRACT_ADDRESS,
      functionName: 'mint',
      args: [to, '0x0'],
    });
    return tx as string;
  },

  async upgradeTo(tokenId) {
    const tx = await writeContract(config, {
      abi: ABI,
      address: CONTRACT_ADDRESS,
      functionName: 'upgradeTokenTo',
      args: [tokenId],
    });
    return tx as string;
  },
};
