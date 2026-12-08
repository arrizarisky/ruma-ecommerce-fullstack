import type {
  ClaimStatus,
  ClaimType,
  OrderStatus,
  ShipmentStatus,
  UserRole,
} from '@/types/database';

export interface UserProfileDTO {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  phone: string | null;
  avatarUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UserAddressDTO {
  id: string;
  label: string;
  recipientName: string;
  phone: string;
  address: string;
  cityId: string;
  cityName: string;
  provinceName: string;
  postalCode: string;
  isDefault: boolean;
  createdAt: string;
}

export interface ShippingAddressSnapshot {
  label?: string;
  recipientName: string;
  phone: string;
  address: string;
  cityId?: string;
  cityName: string;
  provinceName: string;
  postalCode: string;
}

export interface AccountOrderItemSummary {
  id: string;
  productId: string;
  variantId: string;
  productName: string;
  productSlug: string | null;
  variantLabel: string;
  imageUrl: string | null;
  unitPrice: number;
  quantity: number;
  includeAssembly: boolean;
  assemblyFee: number;
}

export interface AccountOrderSummary {
  id: string;
  orderCode: string;
  status: OrderStatus;
  subtotal: number;
  assemblyTotal: number;
  shippingCost: number;
  promoCode: string | null;
  discountAmount: number;
  grandTotal: number;
  shippingCityName: string;
  shippingAddressSnapshot: ShippingAddressSnapshot | null;
  courierService: string;
  paymentType: string | null;
  paymentStatus: string | null;
  installmentTerm?: string | null;
  snapRedirectUrl: string | null;
  shipmentCount: number;
  latestTrackingNumber: string | null;
  latestShipmentStatus: ShipmentStatus | null;
  estimatedDelivery: string | null;
  createdAt: string;
  items: AccountOrderItemSummary[];
}

export interface AccountWarrantyClaimSummary {
  id: string;
  orderId: string;
  orderCode: string;
  claimType: ClaimType;
  reason: string;
  status: ClaimStatus;
  adminNotes: string | null;
  hasEvidenceVideo: boolean;
  createdAt: string;
  updatedAt: string;
}
