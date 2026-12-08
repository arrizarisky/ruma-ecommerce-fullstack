'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  CheckIcon,
  LockPrivacyIcon,
  MapPinIcon,
  PlusIcon,
} from '@/components/ui/RumaIcons';
import type { UserAddressDTO } from '@/types/account';
import { CheckoutAddressQuickForm } from './CheckoutAddressQuickForm';

interface CheckoutAddressSectionProps {
  addresses: UserAddressDTO[];
  selectedAddressId: string | null;
  onSelectAddress: (addressId: string) => void;
  onAddressCreated: (address: UserAddressDTO) => void;
}

export function CheckoutAddressSection({
  addresses,
  selectedAddressId,
  onSelectAddress,
  onAddressCreated,
}: CheckoutAddressSectionProps) {
  const [showQuickForm, setShowQuickForm] = useState(addresses.length === 0);

  const handleCreated = (address: UserAddressDTO) => {
    onAddressCreated(address);
    setShowQuickForm(false);
  };

  return (
    <section className="bg-white p-6 sm:p-8 rounded-2xl border border-[#F3F4F6] shadow-2xs space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#F3F4F6]">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-[#1A241E] tracking-tight flex items-center gap-2">
            <MapPinIcon className="w-5 h-5 text-[#DB9558]" />
            <span>1. Alamat Pengiriman Kargo</span>
          </h2>
          <p className="text-xs text-[#6B7280] mt-0.5 flex items-center gap-1.5">
            <LockPrivacyIcon className="w-3.5 h-3.5 text-[#97A87A]" />
            <span>
              Detail alamat pengiriman Anda dijaga kerahasiaannya untuk
              keperluan pengantaran pesanan ini.
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {!showQuickForm && (
            <button
              type="button"
              id="checkout-add-address-btn"
              onClick={() => setShowQuickForm(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#1A241E] text-[#1A241E] hover:bg-[#1A241E]/5 text-xs font-semibold transition-colors cursor-pointer"
            >
              <PlusIcon className="w-3.5 h-3.5" />
              <span>Alamat Baru</span>
            </button>
          )}
          <Link
            href="/account?tab=addresses"
            className="text-xs font-semibold text-[#6B7280] hover:text-[#1A241E] underline"
          >
            Buku Alamat
          </Link>
        </div>
      </div>

      {addresses.length > 0 && (
        <div className="grid grid-cols-1 gap-3">
          {addresses.map((addr) => {
            const isSelected = addr.id === selectedAddressId;
            return (
              <button
                key={addr.id}
                type="button"
                id={`checkout-address-option-${addr.id}`}
                onClick={() => onSelectAddress(addr.id)}
                className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'border-[#1A241E] bg-[#FCFBF8] ring-1 ring-[#1A241E]'
                    : 'border-[#E5E7EB] bg-white hover:border-[#D1D5DB]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-[#1A241E]">
                        {addr.recipientName}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-[#F3F4F6] text-[#4B5563] text-[11px] font-semibold">
                        {addr.label}
                      </span>
                      {addr.isDefault && (
                        <span className="px-2 py-0.5 rounded-full bg-[#FCF9EA] border border-[#FDE68A] text-[#92400E] text-[11px] font-bold">
                          Utama
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-[#4B5563] font-medium">
                      {addr.phone}
                    </p>
                    <p className="text-xs text-[#4B5563] leading-relaxed">
                      {addr.address}, {addr.cityName}, {addr.provinceName}{' '}
                      {addr.postalCode}
                    </p>
                  </div>

                  <div
                    className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                      isSelected
                        ? 'bg-[#1A241E] border-[#1A241E] text-white'
                        : 'border-[#D1D5DB] bg-white'
                    }`}
                  >
                    {isSelected && <CheckIcon className="w-3 h-3" />}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {showQuickForm && (
        <CheckoutAddressQuickForm
          isFirstAddress={addresses.length === 0}
          onCancel={
            addresses.length > 0 ? () => setShowQuickForm(false) : undefined
          }
          onCreated={handleCreated}
        />
      )}
    </section>
  );
}
