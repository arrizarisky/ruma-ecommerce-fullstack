'use client';

import type { FormEvent, ReactNode } from 'react';
import { FilterSlidersIcon, SearchIcon } from '@/components/ui/RumaIcons';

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
            <SearchIcon className="w-4 h-4 absolute left-4 text-[#9CA3AF] pointer-events-none" />
            <input
              id="header-desktop-search-input"
              type="text"
              placeholder="Cari furnitur hemat ruang, lemari lipat, meja multifungsi..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-11 pr-36 py-2.5 sm:py-3 text-xs sm:text-sm bg-[#F9FAFB] text-[#1A241E] rounded-2xl border border-[#E5E7EB] focus:border-[#DB9558] focus:bg-white focus:outline-none transition-all placeholder:text-[#9CA3AF] shadow-2xs"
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
                  ? 'bg-[#1A241E] text-white font-semibold shadow-xs'
                  : 'bg-[#FCF9EA] text-[#1A241E] hover:bg-[#FEF3C7] border border-[#FDE68A]'
              }`}
              title="Filter Dimensi Ruangan"
            >
              <FilterSlidersIcon
                className={`w-3.5 h-3.5 ${
                  isHighlighted ? 'text-white' : 'text-[#DB9558]'
                }`}
              />
              <span className="text-[11px] font-medium whitespace-nowrap">
                Filter Dimensi
              </span>
              {hasActiveFilters && (
                <span
                  className={`w-1.5 h-1.5 rounded-full animate-pulse ${
                    isHighlighted ? 'bg-white' : 'bg-[#DB9558]'
                  }`}
                />
              )}
            </button>
          </div>
        </form>
        {filterPopover}
      </div>
    );
  }

  return (
    <div className="flex-1 min-w-0 md:hidden">
      <form onSubmit={onSubmitSearch}>
        <div className="relative flex items-center">
          <SearchIcon className="w-3.5 h-3.5 absolute left-2.5 text-[#9CA3AF] pointer-events-none" />
          <input
            id="header-mobile-search-input"
            type="text"
            placeholder="Cari furnitur..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full h-9 pl-8 pr-9 min-[360px]:pr-20 text-xs bg-[#F9FAFB] text-[#1A241E] rounded-full border border-[#E5E7EB] focus:border-[#DB9558] focus:bg-white focus:outline-none transition-all placeholder:text-[#9CA3AF]"
          />
          <button
            type="button"
            id="header-mobile-filter-btn"
            data-dimension-filter-trigger="true"
            aria-expanded={isFilterOpen}
            aria-controls="navbar-dimension-popover"
            onClick={onToggleFilter}
            className={`absolute right-1 h-7 px-2 text-xs rounded-full flex items-center gap-1 transition-all cursor-pointer ${
              isHighlighted
                ? 'bg-[#1A241E] text-white font-medium shadow-xs'
                : 'bg-[#FCF9EA] text-[#1A241E] hover:bg-[#FEF3C7] border border-[#FDE68A]'
            }`}
            title="Filter Dimensi Ruangan"
            aria-label="Filter Dimensi"
          >
            <FilterSlidersIcon
              className={`w-3 h-3 shrink-0 ${
                isHighlighted ? 'text-white' : 'text-[#DB9558]'
              }`}
            />
            <span className="hidden min-[360px]:inline text-[10px] font-semibold whitespace-nowrap">
              Dimensi
            </span>
          </button>
        </div>
      </form>
      {filterPopover}
    </div>
  );
}
