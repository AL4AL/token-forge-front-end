import { http } from 'wagmi';
import { mainnet, taikoHekla } from 'viem/chains';
import { connectorsForWallets } from '@rainbow-me/rainbowkit';
import { metaMaskWallet } from '@rainbow-me/rainbowkit/wallets';
import { createConfig } from 'wagmi';
import ABI_JSON from '../../public/ABI.json';

export const CONTRACT_ADDRESS = '0x0D99E3e638844020056C7659Dbe657C4C67276af' as `0x${string}`;
export const ABI = ABI_JSON;

const connectors = connectorsForWallets(
  [
    {
      groupName: 'Supported wallets:',
      wallets: [metaMaskWallet],
    },
  ],
  {
    appName: 'Intraverse NFT Hub',
    projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_ID!,
  }
);

export default createConfig({
  connectors,
  chains: [mainnet, taikoHekla],
  transports: {
    [taikoHekla.id]: http(),
    [mainnet.id]: http(),
  },
});