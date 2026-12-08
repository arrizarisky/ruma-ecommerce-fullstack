'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { AppliedPromoState } from '@/types/promo';

interface UsePromoCodeOptions {
  subtotal: number;
  initialCode?: string | null;
  disabled?: boolean;
}

interface ValidateApiResponse {
  valid?: boolean;
  code?: string;
  title?: string;
  discountType?: 'percentage' | 'fixed';
  discountValue?: number;
  discountAmount?: number;
  error?: string;
}

export function usePromoCode({
  subtotal,
  initialCode = null,
  disabled = false,
}: UsePromoCodeOptions) {
  const normalizedInitial = initialCode?.trim().toUpperCase() || null;

  const [targetCode, setTargetCode] = useState<string | null>(
    normalizedInitial
  );
  const [appliedPromo, setAppliedPromo] = useState<AppliedPromoState | null>(
    null
  );
  const [isValidating, setIsValidating] = useState<boolean>(
    Boolean(normalizedInitial && subtotal > 0 && !disabled)
  );
  const [promoError, setPromoError] = useState<string | null>(null);

  const lastValidatedRef = useRef<{ code: string; subtotal: number } | null>(
    null
  );
  const activeControllerRef = useRef<AbortController | null>(null);

  const runValidation = useCallback(
    async (
      rawCode: string,
      currentSubtotal: number,
      signal?: AbortSignal
    ): Promise<boolean> => {
      const code = rawCode.trim().toUpperCase();
      if (!code) {
        setPromoError('Masukkan kode promo terlebih dahulu.');
        return false;
      }

      setIsValidating(true);
      setPromoError(null);

      try {
        const res = await fetch('/api/promo/validate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal,
          body: JSON.stringify({
            code,
            subtotal: currentSubtotal,
          }),
        });

        if (signal?.aborted) return false;

        const json = (await res
          .json()
          .catch(() => ({}))) as ValidateApiResponse;

        if (!res.ok || !json.valid || !json.code || !json.discountType) {
          lastValidatedRef.current = null;
          setAppliedPromo(null);
          setTargetCode(null);
          setPromoError(
            json.error ?? 'Kode promo tidak valid atau tidak memenuhi syarat.'
          );
          return false;
        }

        const nextState: AppliedPromoState = {
          code: json.code,
          title: json.title ?? `Promo ${json.code}`,
          discountType: json.discountType,
          discountValue: json.discountValue ?? 0,
          discountAmount: json.discountAmount ?? 0,
        };

        lastValidatedRef.current = {
          code: nextState.code,
          subtotal: currentSubtotal,
        };
        setTargetCode(nextState.code);
        setAppliedPromo(nextState);
        setPromoError(null);
        return true;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return false;
        }
        setPromoError('Koneksi terganggu saat memvalidasi kode promo.');
        return false;
      } finally {
        if (!signal?.aborted) {
          setIsValidating(false);
        }
      }
    },
    []
  );

  const applyCode = useCallback(
    async (rawCode: string): Promise<boolean> => {
      if (disabled) return false;
      activeControllerRef.current?.abort();
      const controller = new AbortController();
      activeControllerRef.current = controller;
      return runValidation(rawCode, subtotal, controller.signal);
    },
    [disabled, runValidation, subtotal]
  );

  const removePromo = useCallback(() => {
    activeControllerRef.current?.abort();
    lastValidatedRef.current = null;
    setTargetCode(null);
    setAppliedPromo(null);
    setPromoError(null);
    setIsValidating(false);
  }, []);

  useEffect(() => {
    if (disabled || !targetCode || subtotal <= 0) {
      return;
    }

    const last = lastValidatedRef.current;
    if (last && last.code === targetCode && last.subtotal === subtotal) {
      return;
    }

    activeControllerRef.current?.abort();
    const controller = new AbortController();
    activeControllerRef.current = controller;

    void runValidation(targetCode, subtotal, controller.signal);

    return () => {
      controller.abort();
    };
  }, [disabled, runValidation, subtotal, targetCode]);

  return {
    appliedPromo,
    isValidating,
    promoError,
    applyCode,
    removePromo,
  };
}
