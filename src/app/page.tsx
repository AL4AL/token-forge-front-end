'use client';

import '@rainbow-me/rainbowkit/styles.css';
import { WagmiProvider } from 'wagmi';
import wagmiConfig from '@/lib/wagmiConfig';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { darkTheme, DisclaimerComponent, RainbowKitProvider } from '@rainbow-me/rainbowkit';
import Header from '@/components/Header';
import NetworkBanner from '@/components/NetworkBanner';
import MintButton from '@/components/MintButton';
import NFTGrid from '@/components/NFTGrid';
import Link from 'next/link';
import MintStatusWidget from '@/components/MintStatusWidget';

// Putting it outside component so gets instantiated once, only on module level
const queryClient = new QueryClient();

const Disclaimer: DisclaimerComponent = ({ Text, Link }) => (
  <Text>
    You should already have <Link href={'https://metamask.io/download'}>MetaMask extension</Link> installed on your browser.
  </Text>
);

export default function Home() {
  return (
    <WagmiProvider config={wagmiConfig}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider
          modalSize="compact"
          theme={darkTheme({
            accentColor: 'var(--color-primary)',
            accentColorForeground: 'white',
            borderRadius: 'small',
          })}
          appInfo={{ disclaimer: Disclaimer }}>

          <div className={'text-sm md:text-base p-2'}>
            <header className={'flex flex-row justify-between items-center h-16'}>
              <Header />
            </header>

            <NetworkBanner />

            <hr className={'text-gray-600 my-5 mx-3'}/>
            <main className={'mt-2'}>
              <div className="flex flex-row flex-nowrap justify-between mt-4 mx-2 items-center">
                <div className="me-1">
                  <h2 className="text-lg font-bold">Top Collection</h2>
                  <div className="text-xs text-base-content/60">Mint & manage tokens, Start by clicking Mint button</div>
                </div>

                <div className="flex items-center gap-3">
                  <MintStatusWidget className="hidden sm:flex mr-4" />
                  <MintButton />
                </div>

              </div>
              <MintStatusWidget className="sm:hidden text-xs mx-2 mt-4" />
              <NFTGrid className={'mt-6'} />
            </main>
            <hr className={'text-gray-600 my-5 mx-3'}/>
            <footer className="mt-8 py-4 border-t border-gray-600 text-center text-xs text-gray-500">
              <Link
                href="/analytics"
                className="link link-primary hover:underline font-medium"
              >
                View Analytics →
              </Link>
              <p className="mt-2">© {new Date().getFullYear()} Intraverse NFT Hub</p>
            </footer>
          </div>
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
