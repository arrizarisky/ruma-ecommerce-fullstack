'use client';

import Link from 'next/link';
import { ShieldCheck, Video } from 'lucide-react';
import { formatDate } from '@/lib/formatters';
import type { AccountWarrantyClaimSummary } from '@/types/account';
import type { ClaimStatus, ClaimType } from '@/types/database';

interface ClaimsTabProps {
  claims: AccountWarrantyClaimSummary[];
}

function getClaimTypeLabel(type: ClaimType): string {
  switch (type) {
    case 'partial_refund':
      return 'Pengembalian Sebagian Dana';
    case 'sparepart_replacement':
      return 'Penggantian Suku Cadang';
    case 'full_return':
      return 'Retur Penuh Barang';
  }
}

function getClaimStatusStyle(status: ClaimStatus): {
  label: string;
  className: string;
} {
  switch (status) {
    case 'submitted':
      return {
        label: 'Diajukan',
        className: 'border-[#F5A623] text-[#B45309] bg-[#FFFBF0]',
      };
    case 'under_review':
      return {
        label: 'Sedang Ditinjau',
        className: 'border-[#3B82F6] text-[#2563EB] bg-[#EFF6FF]',
      };
    case 'approved':
      return {
        label: 'Disetujui',
        className: 'border-[#10B981] text-[#059669] bg-[#ECFDF5]',
      };
    case 'resolved':
      return {
        label: 'Selesai',
        className: 'border-[#1E3A2B] text-[#1E3A2B] bg-[#1E3A2B]/10',
      };
    case 'rejected':
      return {
        label: 'Ditolak',
        className: 'border-[#EF4444] text-[#DC2626] bg-[#FEF2F2]',
      };
  }
}

export function ClaimsTab({ claims }: ClaimsTabProps) {
  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">
          Klaim Garansi &amp; Purna Jual ({claims.length})
        </h2>
        <p className="text-xs sm:text-sm text-gray-500 mt-1">
          Pantau status pengajuan garansi kerusakan kargo atau suku cadang
          furnitur Anda.
        </p>
      </div>

      {/* Phase 4 Information Banner */}
      <div className="rounded-3xl border border-[#1E3A2B]/15 bg-[#F7F8FA] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-2xl bg-[#1E3A2B] text-white flex items-center justify-center shrink-0">
            <Video className="w-5 h-5 text-[#FAB836]" />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-gray-900">
              Pusat Pengajuan Klaim Berbasis Video Unboxing
            </h3>
            <p className="text-xs text-gray-600 leading-relaxed max-w-xl">
              Formulir pengajuan klaim garansi baru beserta unggah bukti video{' '}
              <em>unboxing</em> ke penyimpanan privat{' '}
              <code className="text-[11px] bg-white px-1.5 py-0.5 rounded border border-gray-200">
                warranty-evidence
              </code>{' '}
              akan dibuka di <strong>Fase 4</strong> langsung pada pesanan
              berstatus <strong>Tiba di Tujuan (Delivered)</strong>.
            </p>
          </div>
        </div>

        <Link
          href="/track"
          className="px-5 py-2.5 rounded-full bg-white hover:bg-gray-100 border border-gray-200 text-xs font-bold text-gray-800 whitespace-nowrap self-start sm:self-auto"
        >
          Lacak Pesanan
        </Link>
      </div>

      {claims.length === 0 ? (
        <div className="py-14 px-6 text-center rounded-3xl border border-dashed border-gray-200 bg-white space-y-3">
          <ShieldCheck className="w-10 h-10 text-[#7A907C] mx-auto stroke-[1.5]" />
          <div className="text-sm sm:text-base font-bold text-gray-900">
            Belum Ada Pengajuan Klaim Garansi
          </div>
          <p className="text-xs sm:text-sm text-gray-500 max-w-md mx-auto leading-relaxed">
            Seluruh furnitur RUMA dilindungi garansi konstruksi 2 tahun. Jika
            paket tiba dengan kendala, ajukan klaim setelah pesanan berstatus{' '}
            <em>delivered</em>.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {claims.map((claim) => {
            const statusStyle = getClaimStatusStyle(claim.status);
            return (
              <div
                key={claim.id}
                className="rounded-2xl sm:rounded-3xl border border-gray-200/90 bg-white p-5 sm:p-6 space-y-3 shadow-2xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-gray-100">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-xs sm:text-sm font-bold text-gray-900">
                      #{claim.orderCode}
                    </span>
                    <span className="text-xs text-gray-400">•</span>
                    <span className="text-xs font-semibold text-[#1E3A2B]">
                      {getClaimTypeLabel(claim.claimType)}
                    </span>
                  </div>

                  <span
                    className={`inline-flex items-center px-3 py-0.5 rounded-full text-xs font-semibold border ${statusStyle.className}`}
                  >
                    {statusStyle.label}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">
                  {claim.reason}
                </p>

                {claim.adminNotes && (
                  <div className="p-3 rounded-2xl bg-[#F7F8FA] border border-gray-100 text-xs text-gray-700">
                    <strong className="text-gray-900">Catatan Tim RUMA:</strong>{' '}
                    {claim.adminNotes}
                  </div>
                )}

                <div className="text-[11px] text-gray-400 flex items-center justify-between pt-1">
                  <span>Diajukan: {formatDate(claim.createdAt)}</span>
                  <span>Diperbarui: {formatDate(claim.updatedAt)}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
