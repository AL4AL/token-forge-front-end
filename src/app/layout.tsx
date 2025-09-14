import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { Toaster } from 'react-hot-toast';
import Providers from '@/app/Providers';
import '@rainbow-me/rainbowkit/styles.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'NFT Hub',
  description: 'Mint and burn NFTs with ease. It\'s that simple.',
};

export default function RootLayout ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
    <body
      className={`${geistSans.variable} ${geistMono.variable} antialiased`}
    >
    <Providers>
      {children}
    </Providers>
    <Toaster
      toastOptions={{
        success: {
          iconTheme: {
            primary: 'green',
            secondary: 'white',
          },
          style: {
            backgroundColor: 'var(--color-success)',
            color: 'var(--color-success-content)',
          },
        },
        error: {
          iconTheme: {
            primary: 'red',
            secondary: 'white',
          },
          style: {
            backgroundColor: 'var(--color-error)',
            color: 'var(--color-error-content)',
          },
        },
        loading: {
          style: {
            backgroundColor: 'var(--color-base-200)',
            color: 'var(--color-neutral-content)',
          },
        },
      }}
    />
    </body>
    </html>
  );
}
