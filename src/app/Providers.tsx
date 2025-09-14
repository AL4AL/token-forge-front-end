'use client';

import { WagmiProvider } from 'wagmi';
import { QueryClientProvider, QueryClient } from '@tanstack/react-query';
import { darkTheme, DisclaimerComponent, RainbowKitProvider } from '@rainbow-me/rainbowkit';
import wagmiConfig from '@/lib/wagmiConfig';
import { useState } from 'react';


const Disclaimer: DisclaimerComponent = ({ Text, Link }) => (
  <Text>
    You should already have <Link href={'https://metamask.io/download'}>MetaMask extension</Link> installed on your browser.
  </Text>
);

export default function Providers ({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());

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
          {children}
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
