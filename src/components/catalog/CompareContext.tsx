'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { CloseIcon, ScaleCompareIcon } from '@/components/ui/RumaIcons';
import type { CatalogProduct } from '@/types/catalog';
import { CompareDrawer } from './CompareDrawer';

interface CompareContextValue {
  comparedProducts: CatalogProduct[];
  compareIds: string[];
  isCompared: (productId: string) => boolean;
  toggleCompare: (product: CatalogProduct) => void;
  removeCompare: (productId: string) => void;
  clearCompare: () => void;
  openCompareDrawer: () => void;
}

const CompareContext = createContext<CompareContextValue | null>(null);

export function CompareProvider({ children }: { children: ReactNode }) {
  const [comparedProducts, setComparedProducts] = useState<CatalogProduct[]>(
    []
  );
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const toggleCompare = useCallback((product: CatalogProduct) => {
    setComparedProducts((prev) => {
      if (prev.some((item) => item.id === product.id)) {
        return prev.filter((item) => item.id !== product.id);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), product];
      }
      return [...prev, product];
    });
  }, []);

  const removeCompare = useCallback((productId: string) => {
    setComparedProducts((prev) => prev.filter((item) => item.id !== productId));
  }, []);

  const clearCompare = useCallback(() => {
    setComparedProducts([]);
  }, []);

  const openCompareDrawer = useCallback(() => {
    setIsDrawerOpen(true);
  }, []);

  const compareIds = useMemo(
    () => comparedProducts.map((item) => item.id),
    [comparedProducts]
  );

  const isCompared = useCallback(
    (productId: string) => compareIds.includes(productId),
    [compareIds]
  );

  const value = useMemo<CompareContextValue>(
    () => ({
      comparedProducts,
      compareIds,
      isCompared,
      toggleCompare,
      removeCompare,
      clearCompare,
      openCompareDrawer,
    }),
    [
      comparedProducts,
      compareIds,
      isCompared,
      toggleCompare,
      removeCompare,
      clearCompare,
      openCompareDrawer,
    ]
  );

  return (
    <CompareContext.Provider value={value}>
      {children}

      {/* Floating Comparison Indicator Bar */}
      {comparedProducts.length > 0 && (
        <div
          id="floating-compare-bar"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-30 bg-[#1A241E] text-white px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-2xl shadow-xl flex items-center justify-between gap-3 border border-[#1F2937] animate-in slide-in-from-bottom-4 max-w-[92vw] sm:max-w-md"
        >
          <div className="flex items-center gap-2 text-xs truncate">
            <ScaleCompareIcon className="w-4 h-4 text-[#DB9558] shrink-0" />
            <span className="truncate">
              <strong>{comparedProducts.length}</strong>/3 produk komparasi
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              id="open-compare-drawer-btn"
              onClick={() => setIsDrawerOpen(true)}
              className="px-2.5 sm:px-3 py-1 bg-[#97A87A] hover:bg-[#7A8B5E] text-white rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              Buka
            </button>
            <button
              type="button"
              onClick={clearCompare}
              className="p-1 text-[#9CA3AF] hover:text-white cursor-pointer"
              title="Hapus daftar komparasi"
              aria-label="Hapus daftar komparasi"
            >
              <CloseIcon className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      <CompareDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        comparedProducts={comparedProducts}
        onRemoveProduct={removeCompare}
        onClearAll={clearCompare}
      />
    </CompareContext.Provider>
  );
}

export function useCompare(): CompareContextValue {
  const ctx = useContext(CompareContext);
  if (!ctx) {
    throw new Error('useCompare must be used within CompareProvider');
  }
  return ctx;
}
