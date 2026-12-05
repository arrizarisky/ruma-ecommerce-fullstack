export const formatRupiah = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
};

/**
 * Hanya untuk tampilan UI. Kalkulasi tarif kargo resmi memakai
 * `Math.ceil(Math.max(actualWeightKg, volumetricWeightKg)) * quantity`
 * di `src/lib/shipping.ts`.
 */
export const calculateVolumetricWeight = (
  length: number,
  width: number,
  height: number
): number => {
  // Standar Kargo Domestik Indonesia: (P x L x T dalam cm) / 4000
  const volumetric = (length * width * height) / 4000;
  return Math.round(volumetric * 10) / 10;
};

export const formatDimensions = (dimensions: {
  length: number;
  width: number;
  height: number;
}): string => {
  return `${dimensions.length} × ${dimensions.width} × ${dimensions.height} cm`;
};

export const calculateMonthlyInstallment = (
  price: number,
  months: number = 6
): number => {
  return Math.round(price / months);
};

export const formatDate = (date: string | Date): string => {
  const parsed = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(parsed);
};

export const formatDateTime = (date: string | Date): string => {
  const parsed = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Jakarta',
  }).format(parsed);
};
