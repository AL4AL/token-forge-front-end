'use client';

import Image from 'next/image';
import { ConnectButton } from '@rainbow-me/rainbowkit';

export default function Header () {
  return (
    <>
      <div className={'flex-1'}>
        <Image
          className={'h-12 w-auto'}
          src={'/intraverse_marchio.png'}
          alt={'logo'}
          width={150}
          height={150}
        />
      </div>
      <h1 className={'flex-1 text-center font-bold hidden sm:inline-block'}>
        NFT Hub
      </h1>
      <div className={'flex-1 flex justify-end'}>
        <ConnectButton showBalance={false} accountStatus="avatar" chainStatus="none"/>
      </div>
    </>
  );
}
