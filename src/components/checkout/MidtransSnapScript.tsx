'use client';

import { useEffect } from 'react';
import Script from 'next/script';

const MIDTRANS_SNAP_SANDBOX_URL =
  'https://app.sandbox.midtrans.com/snap/snap.js';

interface MidtransSnapScriptProps {
  onReadyChange: (ready: boolean) => void;
}

export function MidtransSnapScript({
  onReadyChange,
}: MidtransSnapScriptProps) {
  const clientKey = process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY ?? '';

  useEffect(() => {
    if (typeof window !== 'undefined' && window.snap) {
      onReadyChange(true);
    }
  }, [onReadyChange]);

  if (!clientKey) {
    return null;
  }

  return (
    <Script
      id="midtrans-snap-js"
      src={MIDTRANS_SNAP_SANDBOX_URL}
      data-client-key={clientKey}
      strategy="afterInteractive"
      onReady={() => onReadyChange(true)}
      onError={() => onReadyChange(false)}
    />
  );
}
