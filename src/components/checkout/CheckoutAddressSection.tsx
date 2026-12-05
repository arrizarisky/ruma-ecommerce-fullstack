'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Check, Lock, MapPin, Plus } from 'lucide-react';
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
    <section className="bg-white p-6 sm:p-8 rounded-2xl border border-gray-200/80 shadow-2xs space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-gray-100">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
            <MapPin className="w-5 h-5 text-[#1E3A2B]" />
            <span>1. Alamat Pengiriman Kargo</span>
          </h2>
          <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-[#7A907C]" />
            <span>
              Snapshot alamat pengiriman dienkripsi ulang dengan AES-256-GCM saat
              checkout.
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {!showQuickForm && (
            <button
              type="button"
              id="checkout-add-address-btn"
              onClick={() => setShowQuickForm(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#1E3A2B] text-[#1E3A2B] hover:bg-[#1E3A2B]/5 text-xs font-semibold transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Alamat Baru</span>
            </button>
          )}
          <Link
            href="/account?tab=addresses"
            className="text-xs font-semibold text-gray-500 hover:text-gray-900 underline"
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
                    ? 'border-[#1E3A2B] bg-[#1E3A2B]/4 ring-1 ring-[#1E3A2B]'
                    : 'border-gray-200 bg-white hover:border-gray-300'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-gray-900">
                        {addr.recipientName}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 text-[11px] font-semibold">
                        {addr.label}
                      </span>
                      {addr.isDefault && (
                        <span className="px-2 py-0.5 rounded-full bg-[#FAB836]/25 text-amber-950 text-[11px] font-bold">
                          Utama
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-gray-600 font-medium">
                      {addr.phone}
                    </p>
                    <p className="text-xs text-gray-600 leading-relaxed">
                      {addr.address}, {addr.cityName}, {addr.provinceName}{' '}
                      {addr.postalCode}
                    </p>
                  </div>

                  <div
                    className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                      isSelected
                        ? 'bg-[#1E3A2B] border-[#1E3A2B] text-white'
                        : 'border-gray-300 bg-white'
                    }`}
                  >
                    {isSelected && <Check className="w-3 h-3" />}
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
