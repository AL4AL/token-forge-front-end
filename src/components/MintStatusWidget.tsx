'use client';

import { useMintStatus } from '@/lib/hooks/useMintStatus';

interface MintStatusWidgetProps {
  className?: string;
}

export default function MintStatusWidget({ className }: MintStatusWidgetProps) {
  const { currentMints, remainingMints, isAtLimit, isWalletReadyToGo } = useMintStatus();

  return (
    <div className={`flex items-center gap-3 text-xs text-base-content/70 ${className || ''}`}>
      <div className={!isWalletReadyToGo() ? 'hidden' : ''}>
        Total owned: <span className="font-semibold ml-1">{currentMints}</span>
      </div>
      <div className={!isWalletReadyToGo() ? 'hidden' : ''}>
        Mints left:
        <span className={`font-semibold ml-1 ${isAtLimit ? 'text-warning' : ''}`}>
          {remainingMints}
        </span>
      </div>
      {isAtLimit && (
        <div className="text-warning text-xs">
          <span className="mr-1">⚠️</span>
          <span className="hidden md:inline">Upgrade to mint more</span>
          <span className="md:hidden">Upgrade needed</span>
        </div>
      )}
    </div>
  );
}