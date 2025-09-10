'use client';

import { useAccount, useSwitchChain } from 'wagmi';
import { taikoHekla } from 'viem/chains';

export default function NetworkBanner () {
  const { isConnected, chainId } = useAccount();
  const { switchChain } = useSwitchChain();

  if (!isConnected) return null;
  if (chainId === taikoHekla.id) return null;

  return (
    <div className={'card shadow-sm bg-error-content mx-1'}>
      <div className="card-body p-3 text-center">
        <p>
          You are connected to the wrong network. Please switch to Taiko Hekla.
        </p>
        <button
          className="mt-2 btn bg-red-700 text-white px-4 py-2 rounded-lg mx-auto"
          onClick={() => switchChain({ chainId: taikoHekla.id })}
        >
          Switch Network
        </button>
      </div>
    </div>
  );
}
