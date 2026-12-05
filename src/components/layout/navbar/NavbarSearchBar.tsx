'use client';

import type { FormEvent, ReactNode } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';

interface NavbarSearchBarProps {
  variant: 'desktop' | 'mobile';
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onSubmitSearch: (e: FormEvent) => void;
  isFilterOpen: boolean;
  hasActiveFilters: boolean;
  onToggleFilter: () => void;
  filterPopover?: ReactNode;
}

export function NavbarSearchBar({
  variant,
  searchQuery,
  onSearchChange,
  onSubmitSearch,
  isFilterOpen,
  hasActiveFilters,
  onToggleFilter,
  filterPopover,
}: NavbarSearchBarProps) {
  const isHighlighted = isFilterOpen || hasActiveFilters;

  if (variant === 'desktop') {
    return (
      <div className="flex-1 max-w-xl hidden md:block relative">
        <form onSubmit={onSubmitSearch}>
          <div className="relative flex items-center">
            <Search className="w-4 h-4 absolute left-4 text-[#A1A1AA] pointer-events-none" />
            <input
              id="header-desktop-search-input"
              type="text"
              placeholder="Cari furnitur hemat ruang, lemari lipat, meja multifungsi..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-11 pr-36 py-2.5 sm:py-3 text-xs sm:text-sm bg-[#F4F4F5] text-[#222222] rounded-2xl border border-transparent focus:border-[#7A907C] focus:bg-white focus:outline-none transition-all placeholder:text-[#A1A1AA] shadow-2xs"
            />
            <button
              type="button"
              id="header-desktop-filter-btn"
              data-dimension-filter-trigger="true"
              aria-expanded={isFilterOpen}
              aria-controls="navbar-dimension-popover"
              onClick={onToggleFilter}
              className={`absolute right-2 px-3 py-1.5 text-xs rounded-xl flex items-center gap-1.5 transition-all cursor-pointer ${
                isHighlighted
                  ? 'bg-[#7A907C] text-white font-semibold shadow-xs'
                  : 'bg-white text-[#222222] hover:bg-[#EAEAEA] border border-[#E4E4E7]'
              }`}
              title="Filter Dimensi Ruangan"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span className="text-[11px] font-medium whitespace-nowrap">
                Filter Dimensi
              </span>
              {hasActiveFilters && (
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
              )}
            </button>
          </div>
        </form>
        {filterPopover}
      </div>
    );
  }

  return (
    <div className="mt-3 md:hidden relative">
      <form onSubmit={onSubmitSearch}>
        <div className="relative flex items-center">
          <Search className="w-4 h-4 absolute left-3.5 text-[#A1A1AA] pointer-events-none" />
          <input
            id="header-mobile-search-input"
            type="text"
            placeholder="Cari furnitur hemat ruang..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-24 py-2.5 text-xs bg-[#F4F4F5] text-[#222222] rounded-2xl border border-transparent focus:border-[#7A907C] focus:bg-white focus:outline-none transition-all placeholder:text-[#A1A1AA]"
          />
          <button
            type="button"
            id="header-mobile-filter-btn"
            data-dimension-filter-trigger="true"
            aria-expanded={isFilterOpen}
            aria-controls="navbar-dimension-popover"
            onClick={onToggleFilter}
            className={`absolute right-1.5 px-2.5 py-1.5 text-xs rounded-xl flex items-center gap-1 transition-all cursor-pointer ${
              isHighlighted
                ? 'bg-[#7A907C] text-white font-medium shadow-xs'
                : 'bg-white text-[#52525B] hover:bg-[#EAEAEA] border border-[#E4E4E7]'
            }`}
            title="Filter Dimensi Ruangan"
          >
            <SlidersHorizontal className="w-3 h-3 text-inherit" />
            <span className="text-[10px] font-semibold whitespace-nowrap">
              Dimensi
            </span>
          </button>
        </div>
      </form>
      {filterPopover}
    </div>
  );
}
