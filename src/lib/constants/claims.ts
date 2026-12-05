import type { ClaimStatus, ClaimType } from '@/types/database';

export const CLAIM_TYPE_OPTIONS: {
  value: ClaimType;
  label: string;
  description: string;
}[] = [
  {
    value: 'sparepart_replacement',
    label: 'Penggantian Suku Cadang / Komponen Kurang',
    description:
      'Baut, engsel, kaki kayu, atau komponen perakitan hilang maupun rusak saat dibuka.',
  },
  {
    value: 'partial_refund',
    label: 'Kompensasi Sebagian / Kerusakan Minor Saat Tiba',
    description:
      'Lecet minor atau kerusakan permukaan akibat kargo namun produk masih layak pakai.',
  },
  {
    value: 'full_return',
    label: 'Retur Penuh / Cacat Struktural',
    description:
      'Rangka patah, mekanisme lipat gagal total, atau cacat produksi struktural.',
  },
];

export const CLAIM_STATUS_OPTIONS: {
  value: ClaimStatus;
  label: string;
}[] = [
  { value: 'submitted', label: 'Diajukan' },
  { value: 'under_review', label: 'Sedang Ditinjau' },
  { value: 'approved', label: 'Disetujui' },
  { value: 'resolved', label: 'Selesai' },
  { value: 'rejected', label: 'Ditolak' },
];

export function getClaimTypeLabel(type: ClaimType): string {
  switch (type) {
    case 'partial_refund':
      return 'Kompensasi Sebagian / Kerusakan Minor';
    case 'sparepart_replacement':
      return 'Penggantian Suku Cadang / Komponen';
    case 'full_return':
      return 'Retur Penuh / Cacat Struktural';
  }
}

export function getClaimStatusMeta(status: ClaimStatus): {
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
