import type { SVGProps } from 'react';

export interface RumaIconProps
  extends Omit<SVGProps<SVGSVGElement>, 'children'> {
  size?: number | string;
  className?: string;
  filled?: boolean;
  active?: boolean;
}

function resolveAriaHidden(props: Record<string, unknown>) {
  return props['aria-label'] || props['aria-labelledby'] ? undefined : true;
}

/**
 * Centralized Borderless Rounded Bold Duotone SVG icon library (24x24 viewBox)
 * matching RUMA's Mobile Bottom Bar (Solar Icons Rounded Bold Duotone style).
 */

/* ============================================================================
 * 1. Navigation & Core Actions
 * ============================================================================ */

export function HomeIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M4.5 9.6C4.5 8.85 4.86 8.15 5.45 7.68L10.45 3.92C11.37 3.23 12.63 3.23 13.55 3.92L18.55 7.68C19.14 8.15 19.5 8.85 19.5 9.6V17.4C19.5 19.58 17.78 21.25 15.6 21.25H8.4C6.22 21.25 4.5 19.58 4.5 17.4V9.6Z"
        fill="currentColor"
        className="opacity-25"
      />
      <path
        d="M2.85 10.35L9.85 4.45C11.08 3.41 12.92 3.41 14.15 4.45L21.15 10.35"
        stroke="currentColor"
        strokeWidth={2.65}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 21.25V16A2.5 2.5 0 0 1 14.5 16V21.25H9.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function CatalogGridIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <rect x="3" y="3" width="8" height="8" rx="2.5" fill="currentColor" />
      <rect
        x="13"
        y="3"
        width="8"
        height="8"
        rx="2.5"
        fill="currentColor"
        className="opacity-25"
      />
      <rect
        x="3"
        y="13"
        width="8"
        height="8"
        rx="2.5"
        fill="currentColor"
        className="opacity-25"
      />
      <rect x="13" y="13" width="8" height="8" rx="2.5" fill="currentColor" />
    </svg>
  );
}

export function ArmchairRoomIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M5.4 14.2V8.3C5.4 5.35 7.75 3.6 12 3.6C16.25 3.6 18.6 5.35 18.6 8.3V14.2H5.4Z"
        fill="currentColor"
        className="opacity-25"
      />
      <path
        d="M2.5 11.35A1.65 1.65 0 0 1 5.8 11.35V13.75Q12 13.05 18.2 13.75V11.35A1.65 1.65 0 0 1 21.5 11.35V14.8C21.5 16.65 20 17.9 18.1 17.9H5.9C4 17.9 2.5 16.65 2.5 14.8V11.35Z"
        fill="currentColor"
      />
      <path
        d="M5.35 17.4H7.65L7.12 19.8C6.98 20.42 6.43 20.85 5.8 20.85C5.08 20.85 4.56 20.18 4.72 19.48L5.35 17.4Z"
        fill="currentColor"
      />
      <path
        d="M16.35 17.4H18.65L19.28 19.48C19.44 20.18 18.92 20.85 18.2 20.85C17.57 20.85 17.02 20.42 16.88 19.8L16.35 17.4Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function SofaIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M4.2 13.8V8.5C4.2 5.9 6.2 4.3 9.2 4.3H14.8C17.8 4.3 19.8 5.9 19.8 8.5V13.8H4.2Z"
        fill="currentColor"
        className="opacity-25"
      />
      <path
        d="M2 11.4A1.55 1.55 0 0 1 5.1 11.4V13.6Q12 12.9 18.9 13.6V11.4A1.55 1.55 0 0 1 22 11.4V14.9C22 16.65 20.65 17.9 18.9 17.9H5.1C3.35 17.9 2 16.65 2 14.9V11.4Z"
        fill="currentColor"
      />
      <rect x="5" y="17.2" width="2.5" height="3.2" rx="1.25" fill="currentColor" />
      <rect x="16.5" y="17.2" width="2.5" height="3.2" rx="1.25" fill="currentColor" />
    </svg>
  );
}

export function MoodboardIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <rect
        x="2.5"
        y="2.5"
        width="19"
        height="19"
        rx="4.5"
        fill="currentColor"
        className="opacity-25"
      />
      <rect x="5" y="5" width="6.5" height="14" rx="2.25" fill="currentColor" />
      <rect x="13" y="5" width="6" height="7" rx="2.25" fill="currentColor" />
      <rect
        x="13"
        y="13.5"
        width="6"
        height="5.5"
        rx="2.75"
        fill="currentColor"
      />
    </svg>
  );
}

export function LayersIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M3.5 14.9C2.9 14.55 2.9 13.7 3.5 13.35L11.2 9.05C11.7 8.77 12.3 8.77 12.8 9.05L20.5 13.35C21.1 13.7 21.1 14.55 20.5 14.9L12.8 19.2C12.3 19.48 11.7 19.48 11.2 19.2L3.5 14.9Z"
        fill="currentColor"
        className="opacity-25"
      />
      <path
        d="M3.5 10.6C2.9 10.25 2.9 9.4 3.5 9.05L11.2 4.75C11.7 4.47 12.3 4.47 12.8 4.75L20.5 9.05C21.1 9.4 21.1 10.25 20.5 10.6L12.8 14.9C12.3 15.18 11.7 15.18 11.2 14.9L3.5 10.6Z"
        fill="currentColor"
      />
      <path
        d="M5.1 16.9L11.2 20.3C11.7 20.58 12.3 20.58 12.8 20.3L18.9 16.9"
        stroke="currentColor"
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="opacity-50"
      />
    </svg>
  );
}

export function TruckDeliveryIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M5 5.25H11.35C12.73 5.25 13.85 6.37 13.85 7.75V15C13.85 15.83 13.18 16.5 12.35 16.5H9.78A2.96 2.96 0 0 0 4.22 16.5H3.75C2.92 16.5 2.25 15.83 2.25 15V8C2.25 6.48 3.48 5.25 5 5.25Z"
        fill="currentColor"
        className="opacity-25"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M14.65 9.5C14.65 8.67 15.32 8 16.15 8H17.5C19.85 8 21.75 9.9 21.75 12.25V15.25C21.75 15.94 21.19 16.5 20.58 16.5A2.96 2.96 0 0 0 15.02 16.5H14.95C14.78 16.5 14.65 16.37 14.65 16.2V9.5ZM16.65 9.65C16.29 9.65 16 9.94 16 10.3V11.85C16 12.21 16.29 12.5 16.65 12.5H19.35C19.75 12.5 20.08 12.15 20.04 11.75C19.93 10.52 19.01 9.65 17.85 9.65H16.65Z"
        fill="currentColor"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M7 15.4A2.1 2.1 0 1 0 7 19.6A2.1 2.1 0 1 0 7 15.4ZM7 16.7A0.8 0.8 0 1 1 7 18.3A0.8 0.8 0 1 1 7 16.7Z"
        fill="currentColor"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M17.8 15.4A2.1 2.1 0 1 0 17.8 19.6A2.1 2.1 0 1 0 17.8 15.4ZM17.8 16.7A0.8 0.8 0 1 1 17.8 18.3A0.8 0.8 0 1 1 17.8 16.7Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function HeartIcon({
  size = 24,
  className,
  filled,
  active,
  ...props
}: RumaIconProps) {
  const isSolid = Boolean(filled || active);
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      {isSolid ? (
        <path
          d="M12 20.85C11.65 20.85 11.3 20.73 10.95 20.47C7.65 18.02 2.4 13.72 2.4 8.68C2.4 5.38 4.98 2.95 8.18 2.95C9.88 2.95 11.2 3.74 12 4.78C12.8 3.74 14.12 2.95 15.82 2.95C19.02 2.95 21.6 5.38 21.6 8.68C21.6 13.72 16.35 18.02 13.05 20.47C12.7 20.73 12.35 20.85 12 20.85Z"
          fill="currentColor"
        />
      ) : (
        <>
          <path
            d="M12 18.1C15.05 15.72 19.15 12.1 19.15 8.68C19.15 6.72 17.68 5.35 15.82 5.35C14.32 5.35 13.18 6.22 12.66 7.12C12.37 7.62 11.63 7.62 11.34 7.12C10.82 6.22 9.68 5.35 8.18 5.35C6.32 5.35 4.85 6.72 4.85 8.68C4.85 12.1 8.95 15.72 12 18.1Z"
            fill="currentColor"
            className="opacity-25"
          />
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M12 20.85C11.65 20.85 11.3 20.73 10.95 20.47C7.65 18.02 2.4 13.72 2.4 8.68C2.4 5.38 4.98 2.95 8.18 2.95C9.88 2.95 11.2 3.74 12 4.78C12.8 3.74 14.12 2.95 15.82 2.95C19.02 2.95 21.6 5.38 21.6 8.68C21.6 13.72 16.35 18.02 13.05 20.47C12.7 20.73 12.35 20.85 12 20.85ZM15.82 5.35C17.68 5.35 19.15 6.72 19.15 8.68C19.15 12.1 15.05 15.72 12 18.1C8.95 15.72 4.85 12.1 4.85 8.68C4.85 6.72 6.32 5.35 8.18 5.35C9.68 5.35 10.82 6.22 11.34 7.12C11.63 7.62 12.37 7.62 12.66 7.12C13.18 6.22 14.32 5.35 15.82 5.35Z"
            fill="currentColor"
          />
        </>
      )}
    </svg>
  );
}

export function CartBagIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M8.5 8V6.3C8.5 4.2 10.05 2.75 12 2.75C13.95 2.75 15.5 4.2 15.5 6.3V8"
        stroke="currentColor"
        strokeWidth={2.45}
        strokeLinecap="round"
        className="opacity-35"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M6.4 7.5H17.6C19.45 7.5 20.85 8.95 20.68 10.8L19.95 18.05C19.78 19.85 18.28 21.25 16.45 21.25H7.55C5.72 21.25 4.22 19.85 4.05 18.05L3.32 10.8C3.15 8.95 4.55 7.5 6.4 7.5ZM9.25 11.25A1.1 1.1 0 1 0 9.25 13.45A1.1 1.1 0 1 0 9.25 11.25ZM14.75 11.25A1.1 1.1 0 1 0 14.75 13.45A1.1 1.1 0 1 0 14.75 11.25Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function ShoppingCartIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M6.35 7H18.9C20.28 7 21.25 8.28 20.9 9.62L19.65 14.42C19.35 15.58 18.3 16.4 17.1 16.4H9.15C7.85 16.4 6.72 15.48 6.48 14.2L5.35 8.2L6.35 7Z"
        fill="currentColor"
        className="opacity-30"
      />
      <path
        d="M3 4.5H4.9C5.7 4.5 6.38 5.06 6.53 5.84L7.75 12.35C8.03 13.84 9.33 14.92 10.84 14.92H17.35C18.65 14.92 19.78 14.04 20.1 12.78L20.95 9.45"
        stroke="currentColor"
        strokeWidth={2.45}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="9.8" cy="19.2" r="2" fill="currentColor" />
      <circle cx="17.6" cy="19.2" r="2" fill="currentColor" />
    </svg>
  );
}

export function UserProfileIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <circle cx="12" cy="7.5" r="4.25" fill="currentColor" />
      <path
        d="M4.5 18.2C4.5 15.1 7.85 13.5 12 13.5C16.15 13.5 19.5 15.1 19.5 18.2C19.5 19.85 18.15 21 16.5 21H7.5C5.85 21 4.5 19.85 4.5 18.2Z"
        fill="currentColor"
        className="opacity-30"
      />
    </svg>
  );
}

export function SearchIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <circle
        cx="10.75"
        cy="10.75"
        r="6.25"
        fill="currentColor"
        className="opacity-25"
      />
      <circle
        cx="10.75"
        cy="10.75"
        r="6.75"
        stroke="currentColor"
        strokeWidth={2.45}
      />
      <path
        d="M16 16L20.35 20.35"
        stroke="currentColor"
        strokeWidth={2.75}
        strokeLinecap="round"
      />
    </svg>
  );
}

export function FilterSlidersIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M4 7.5H20M4 16.5H20"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        className="opacity-30"
      />
      <circle cx="9.25" cy="7.5" r="3" fill="currentColor" />
      <circle cx="14.75" cy="16.5" r="3" fill="currentColor" />
    </svg>
  );
}

export function CameraARIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M6.8 6.5C7.4 5.1 8.5 4.2 10 4.2H14C15.5 4.2 16.6 5.1 17.2 6.5H18.5C20.43 6.5 22 8.07 22 10V16.8C22 18.73 20.43 20.3 18.5 20.3H5.5C3.57 20.3 2 18.73 2 16.8V10C2 8.07 3.57 6.5 5.5 6.5H6.8Z"
        fill="currentColor"
        className="opacity-25"
      />
      <circle cx="12" cy="13.2" r="3.6" fill="currentColor" />
      <circle cx="17.8" cy="10" r="1.15" fill="currentColor" />
    </svg>
  );
}

export function EyeQuickViewIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M2.6 12C4.55 7.75 7.95 5.4 12 5.4C16.05 5.4 19.45 7.75 21.4 12C19.45 16.25 16.05 18.6 12 18.6C7.95 18.6 4.55 16.25 2.6 12Z"
        fill="currentColor"
        className="opacity-25"
      />
      <circle cx="12" cy="12" r="3.5" fill="currentColor" />
    </svg>
  );
}

export function EyeOffIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M2.6 12C4.55 7.75 7.95 5.4 12 5.4C16.05 5.4 19.45 7.75 21.4 12C19.45 16.25 16.05 18.6 12 18.6C7.95 18.6 4.55 16.25 2.6 12Z"
        fill="currentColor"
        className="opacity-25"
      />
      <path
        d="M4 20L20 4"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
      />
    </svg>
  );
}

/* ============================================================================
 * 2. Catalog, Product & Transaction Icons
 * ============================================================================ */

export function StarRatingIcon({
  size = 24,
  className,
  filled,
  active,
  ...props
}: RumaIconProps) {
  const isSolid = Boolean(filled || active);
  const starPath =
    'M12 2.9C12.55 2.9 13.05 3.22 13.28 3.72L15.12 7.55C15.27 7.86 15.56 8.08 15.9 8.13L20.08 8.75C21.22 8.92 21.68 10.32 20.85 11.13L17.83 14.08C17.58 14.32 17.47 14.67 17.53 15.01L18.24 19.18C18.44 20.32 17.24 21.19 16.22 20.65L12.49 18.68C12.18 18.52 11.82 18.52 11.51 18.68L7.78 20.65C6.76 21.19 5.56 20.32 5.76 19.18L6.47 15.01C6.53 14.67 6.42 14.32 6.17 14.08L3.15 11.13C2.32 10.32 2.78 8.92 3.92 8.75L8.1 8.13C8.44 8.08 8.73 7.86 8.88 7.55L10.72 3.72C10.95 3.22 11.45 2.9 12 2.9Z';
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d={starPath}
        fill="currentColor"
        className={isSolid ? undefined : 'opacity-30'}
      />
      {!isSolid && (
        <circle cx="12" cy="12.5" r="2.6" fill="currentColor" className="opacity-50" />
      )}
    </svg>
  );
}

export function RulerDimensionIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <rect
        x="2.5"
        y="6.5"
        width="19"
        height="11"
        rx="3.2"
        fill="currentColor"
        className="opacity-25"
      />
      <path
        d="M7 6.5V10.7M10.5 6.5V9.5M14 6.5V10.7M17.5 6.5V9.5"
        stroke="currentColor"
        strokeWidth={2.35}
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ScaleCompareIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M12 4.5V19.5M7.5 19.5H16.5M5.5 7.5H18.5"
        stroke="currentColor"
        strokeWidth={2.45}
        strokeLinecap="round"
        className="opacity-35"
      />
      <path
        d="M3.2 13.5C3.2 15.2 4.5 16.5 6.2 16.5C7.9 16.5 9.2 15.2 9.2 13.5L6.2 8.5L3.2 13.5Z"
        fill="currentColor"
      />
      <path
        d="M14.8 13.5C14.8 15.2 16.1 16.5 17.8 16.5C19.5 16.5 20.8 15.2 20.8 13.5L17.8 8.5L14.8 13.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function WrenchAssemblyIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M11.8 12.2L5.5 18.5"
        stroke="currentColor"
        strokeWidth={3.8}
        strokeLinecap="round"
        className="opacity-35"
      />
      <path
        d="M19.95 5.45C20.5 6.85 20.25 8.5 19.15 9.65C17.8 11.05 15.75 11.35 14.1 10.55L12.1 12.55C11.4 13.25 10.25 13.25 9.55 12.55C8.85 11.85 8.85 10.7 9.55 10L11.55 8C10.75 6.35 11.05 4.3 12.45 2.95C13.6 1.85 15.25 1.6 16.65 2.15C17.15 2.35 17.3 2.98 16.92 3.36L14.7 5.58L16.52 7.4L18.74 5.18C19.12 4.8 19.75 4.95 19.95 5.45Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function ShieldWarrantyIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M12 2.8C12.35 2.8 12.7 2.88 13.02 3.04L18.42 5.64C19.55 6.18 20.25 7.33 20.25 8.58V12.2C20.25 16.65 16.92 19.82 12.72 21.12C12.25 21.26 11.75 21.26 11.28 21.12C7.08 19.82 3.75 16.65 3.75 12.2V8.58C3.75 7.33 4.45 6.18 5.58 5.64L10.98 3.04C11.3 2.88 11.65 2.8 12 2.8Z"
        fill="currentColor"
        className="opacity-25"
      />
      <path
        d="M9.15 12.25L11.15 14.25L15.15 9.95"
        stroke="currentColor"
        strokeWidth={2.55}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ShieldPlainIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M12 2.8C12.35 2.8 12.7 2.88 13.02 3.04L18.42 5.64C19.55 6.18 20.25 7.33 20.25 8.58V12.2C20.25 16.65 16.92 19.82 12.72 21.12C12.25 21.26 11.75 21.26 11.28 21.12C7.08 19.82 3.75 16.65 3.75 12.2V8.58C3.75 7.33 4.45 6.18 5.58 5.64L10.98 3.04C11.3 2.88 11.65 2.8 12 2.8Z"
        fill="currentColor"
        className="opacity-25"
      />
      <path
        d="M12 2.8V21.22C12.24 21.22 12.49 21.19 12.72 21.12C16.92 19.82 20.25 16.65 20.25 12.2V8.58C20.25 7.33 19.55 6.18 18.42 5.64L13.02 3.04C12.7 2.88 12.35 2.8 12 2.8Z"
        fill="currentColor"
        className="opacity-70"
      />
    </svg>
  );
}

export function ShieldAlertIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M12 2.8C12.35 2.8 12.7 2.88 13.02 3.04L18.42 5.64C19.55 6.18 20.25 7.33 20.25 8.58V12.2C20.25 16.65 16.92 19.82 12.72 21.12C12.25 21.26 11.75 21.26 11.28 21.12C7.08 19.82 3.75 16.65 3.75 12.2V8.58C3.75 7.33 4.45 6.18 5.58 5.64L10.98 3.04C11.3 2.88 11.65 2.8 12 2.8Z"
        fill="currentColor"
        className="opacity-25"
      />
      <rect x="10.8" y="7.5" width="2.4" height="5.5" rx="1.2" fill="currentColor" />
      <circle cx="12" cy="15.7" r="1.35" fill="currentColor" />
    </svg>
  );
}

export function LockPrivacyIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M8 9.5V7.2C8 4.88 9.79 3 12 3C14.21 3 16 4.88 16 7.2V9.5"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        className="opacity-35"
      />
      <rect
        x="4"
        y="9.2"
        width="16"
        height="11.8"
        rx="4"
        fill="currentColor"
        className="opacity-25"
      />
      <path
        d="M12 12.6A1.65 1.65 0 0 1 13.65 14.25C13.65 14.88 13.3 15.42 12.8 15.7V17A0.8 0.8 0 0 1 11.2 17V15.7C10.7 15.42 10.35 14.88 10.35 14.25A1.65 1.65 0 0 1 12 12.6Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function KeyIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <circle
        cx="8.5"
        cy="12"
        r="5"
        fill="currentColor"
        className="opacity-25"
      />
      <circle cx="8.5" cy="12" r="2.2" fill="currentColor" />
      <path
        d="M13 12H20.5M17.5 12V15M20.5 12V14.5"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
      />
    </svg>
  );
}

export function TagDiscountIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M3.5 7.4C3.5 5.25 5.25 3.5 7.4 3.5H11.45C12.48 3.5 13.47 3.91 14.2 4.64L19.86 10.3C21.38 11.82 21.38 14.28 19.86 15.8L15.8 19.86C14.28 21.38 11.82 21.38 10.3 19.86L4.64 14.2C3.91 13.47 3.5 12.48 3.5 11.45V7.4Z"
        fill="currentColor"
        className="opacity-25"
      />
      <circle cx="8.5" cy="8.5" r="1.8" fill="currentColor" />
      <path
        d="M11 16L16 11"
        stroke="currentColor"
        strokeWidth={2.3}
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ClockTimerIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <circle cx="12" cy="12" r="9.5" fill="currentColor" className="opacity-25" />
      <path
        d="M12 7.2V12L15.2 14.2"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CheckCircleIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <circle cx="12" cy="12" r="9.5" fill="currentColor" className="opacity-25" />
      <path
        d="M8.5 12.4L10.95 14.85L15.75 9.65"
        stroke="currentColor"
        strokeWidth={2.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CheckIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M5.5 12.6L10.1 17.2L18.8 7.5"
        stroke="currentColor"
        strokeWidth={2.9}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function AlertInfoIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <circle cx="12" cy="12" r="9.5" fill="currentColor" className="opacity-25" />
      <rect x="10.75" y="6.8" width="2.5" height="6.2" rx="1.25" fill="currentColor" />
      <circle cx="12" cy="16.2" r="1.4" fill="currentColor" />
    </svg>
  );
}

export function InfoCircleIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <circle cx="12" cy="12" r="9.5" fill="currentColor" className="opacity-25" />
      <circle cx="12" cy="7.8" r="1.4" fill="currentColor" />
      <rect x="10.75" y="10.8" width="2.5" height="6.4" rx="1.25" fill="currentColor" />
    </svg>
  );
}

export function AlertTriangleIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M9.7 4.4C10.72 2.65 13.28 2.65 14.3 4.4L21.15 16.2C22.17 17.95 20.9 20.15 18.85 20.15H5.15C3.1 20.15 1.83 17.95 2.85 16.2L9.7 4.4Z"
        fill="currentColor"
        className="opacity-25"
      />
      <rect x="10.8" y="8.2" width="2.4" height="5.5" rx="1.2" fill="currentColor" />
      <circle cx="12" cy="16.4" r="1.35" fill="currentColor" />
    </svg>
  );
}

export function XCircleIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <circle cx="12" cy="12" r="9.5" fill="currentColor" className="opacity-25" />
      <path
        d="M9.2 9.2L14.8 14.8M14.8 9.2L9.2 14.8"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SparkleBadgeIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M10.5 3.2C11.15 3.2 11.65 3.7 11.82 4.32L12.7 7.65C12.95 8.58 13.67 9.3 14.6 9.55L17.93 10.43C18.55 10.6 19.05 11.1 19.05 11.75C19.05 12.4 18.55 12.9 17.93 13.07L14.6 13.95C13.67 14.2 12.95 14.92 12.7 15.85L11.82 19.18C11.65 19.8 11.15 20.3 10.5 20.3C9.85 20.3 9.35 19.8 9.18 19.18L8.3 15.85C8.05 14.92 7.33 14.2 6.4 13.95L3.07 13.07C2.45 12.9 1.95 12.4 1.95 11.75C1.95 11.1 2.45 10.6 3.07 10.43L6.4 9.55C7.33 9.3 8.05 8.58 8.3 7.65L9.18 4.32C9.35 3.7 9.85 3.2 10.5 3.2Z"
        fill="currentColor"
      />
      <circle
        cx="18.6"
        cy="6.1"
        r="2.6"
        fill="currentColor"
        className="opacity-35"
      />
      <circle cx="17.8" cy="18.6" r="1.65" fill="currentColor" className="opacity-35" />
    </svg>
  );
}

/* ============================================================================
 * 3. UI Controls, Navigation Arrows & Contact Icons
 * ============================================================================ */

export function PlusIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M12 5.2V18.8"
        stroke="currentColor"
        strokeWidth={2.75}
        strokeLinecap="round"
        className="opacity-45"
      />
      <path
        d="M5.2 12H18.8"
        stroke="currentColor"
        strokeWidth={2.75}
        strokeLinecap="round"
      />
    </svg>
  );
}

export function MinusIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M5.2 12H18.8"
        stroke="currentColor"
        strokeWidth={2.75}
        strokeLinecap="round"
      />
    </svg>
  );
}

export function CloseIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M6.8 6.8L17.2 17.2"
        stroke="currentColor"
        strokeWidth={2.65}
        strokeLinecap="round"
        className="opacity-45"
      />
      <path
        d="M17.2 6.8L6.8 17.2"
        stroke="currentColor"
        strokeWidth={2.65}
        strokeLinecap="round"
      />
    </svg>
  );
}

export function TrashDeleteIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M5.5 7.5H18.5L17.65 18.2C17.5 19.95 16.05 21.25 14.3 21.25H9.7C7.95 21.25 6.5 19.95 6.35 18.2L5.5 7.5Z"
        fill="currentColor"
        className="opacity-25"
      />
      <path
        d="M4 6.2H20M9.2 6.2V4.7C9.2 3.85 9.85 3.2 10.7 3.2H13.3C14.15 3.2 14.8 3.85 14.8 4.7V6.2"
        stroke="currentColor"
        strokeWidth={2.4}
        strokeLinecap="round"
      />
      <path
        d="M10.2 11.2V16.5M13.8 11.2V16.5"
        stroke="currentColor"
        strokeWidth={2.35}
        strokeLinecap="round"
      />
    </svg>
  );
}

export function EditPenIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M14.3 4.55C15.5 3.35 17.45 3.35 18.65 4.55L19.45 5.35C20.65 6.55 20.65 8.5 19.45 9.7L10.1 19.05C9.62 19.53 9.01 19.86 8.35 20L4.8 20.7C3.92 20.88 3.12 20.08 3.3 19.2L4 15.65C4.14 14.99 4.47 14.38 4.95 13.9L14.3 4.55Z"
        fill="currentColor"
        className="opacity-25"
      />
      <path
        d="M13.3 5.55L18.45 10.7"
        stroke="currentColor"
        strokeWidth={2.4}
        strokeLinecap="round"
      />
      <path
        d="M4.2 19.8L7.8 19.1L4.9 16.2L4.2 19.8Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function ChevronDownIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M6.2 9.2L12 15L17.8 9.2"
        stroke="currentColor"
        strokeWidth={2.65}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ChevronLeftIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M14.8 6.2L9 12L14.8 17.8"
        stroke="currentColor"
        strokeWidth={2.65}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ChevronRightIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M9.2 6.2L15 12L9.2 17.8"
        stroke="currentColor"
        strokeWidth={2.65}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ArrowRightIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M4.5 12H18.5"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        className="opacity-35"
      />
      <path
        d="M13.5 6.8L19 12L13.5 17.2"
        stroke="currentColor"
        strokeWidth={2.65}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ArrowLeftIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M19.5 12H5.5"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        className="opacity-35"
      />
      <path
        d="M10.5 6.8L5 12L10.5 17.2"
        stroke="currentColor"
        strokeWidth={2.65}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ArrowUpIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M12 19.5V5.5"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        className="opacity-35"
      />
      <path
        d="M6.8 10.5L12 5L17.2 10.5"
        stroke="currentColor"
        strokeWidth={2.65}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ArrowDownIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M12 4.5V18.5"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        className="opacity-35"
      />
      <path
        d="M6.8 13.5L12 19L17.2 13.5"
        stroke="currentColor"
        strokeWidth={2.65}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ArrowUpRightIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M6.5 17.5L17 7"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        className="opacity-35"
      />
      <path
        d="M9.5 6.5H17.5V14.5"
        stroke="currentColor"
        strokeWidth={2.65}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ArrowLeftRightIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M5.5 8.5H18.5M14.8 5.2L18.5 8.5L14.8 11.8"
        stroke="currentColor"
        strokeWidth={2.45}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M18.5 15.5H5.5M9.2 12.2L5.5 15.5L9.2 18.8"
        stroke="currentColor"
        strokeWidth={2.45}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="opacity-45"
      />
    </svg>
  );
}

export function ExternalLinkIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <rect
        x="3.5"
        y="6.5"
        width="14"
        height="14"
        rx="4"
        fill="currentColor"
        className="opacity-25"
      />
      <path
        d="M11.5 12.5L19.5 4.5M14.5 4.5H19.5V9.5"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ShareIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M8.5 10.8L15.5 7.2M8.5 13.2L15.5 16.8"
        stroke="currentColor"
        strokeWidth={2.45}
        strokeLinecap="round"
        className="opacity-35"
      />
      <circle cx="6.2" cy="12" r="2.8" fill="currentColor" />
      <circle cx="17.8" cy="6.2" r="2.8" fill="currentColor" />
      <circle cx="17.8" cy="17.8" r="2.8" fill="currentColor" />
    </svg>
  );
}

export function PhoneIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M15 4.5C17.5 5 19 6.5 19.5 9"
        stroke="currentColor"
        strokeWidth={2.3}
        strokeLinecap="round"
        className="opacity-30"
      />
      <path
        d="M6.8 3.6C7.65 3.6 8.42 4.1 8.76 4.88L9.9 7.5C10.22 8.22 10.02 9.06 9.42 9.56L8.2 10.58C9.05 12.68 11.32 14.95 13.42 15.8L14.44 14.58C14.94 13.98 15.78 13.78 16.5 14.1L19.12 15.24C19.9 15.58 20.4 16.35 20.4 17.2V18.5C20.4 19.72 19.42 20.7 18.2 20.7C10.45 20.7 3.3 13.55 3.3 5.8C3.3 4.58 4.28 3.6 5.5 3.6H6.8Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function MailIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <rect
        x="2.5"
        y="4.5"
        width="19"
        height="15"
        rx="4"
        fill="currentColor"
        className="opacity-25"
      />
      <path
        d="M5.8 8.8L10.7 12.45C11.48 13.03 12.52 13.03 13.3 12.45L18.2 8.8"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function MapPinIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <ellipse
        cx="12"
        cy="20.4"
        rx="5.2"
        ry="1.7"
        fill="currentColor"
        className="opacity-25"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2.5C7.9 2.5 4.75 5.65 4.75 9.7C4.75 13.95 9.15 17.85 11.1 19.38C11.63 19.8 12.37 19.8 12.9 19.38C14.85 17.85 19.25 13.95 19.25 9.7C19.25 5.65 16.1 2.5 12 2.5ZM12 7.2A2.5 2.5 0 1 0 12 12.2A2.5 2.5 0 1 0 12 7.2Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function CalendarIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <rect
        x="3"
        y="4.5"
        width="18"
        height="16.5"
        rx="4"
        fill="currentColor"
        className="opacity-25"
      />
      <path
        d="M3 8.5C3 6.29 4.79 4.5 7 4.5H17C19.21 4.5 21 6.29 21 8.5V10.2H3V8.5Z"
        fill="currentColor"
      />
      <path
        d="M8.2 3V6M15.8 3V6"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
      />
      <circle cx="8.5" cy="14.5" r="1.35" fill="currentColor" />
      <circle cx="12" cy="14.5" r="1.35" fill="currentColor" />
      <circle cx="15.5" cy="14.5" r="1.35" fill="currentColor" />
    </svg>
  );
}

export function MenuHamburgerIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <rect x="3.5" y="5.2" width="17" height="2.8" rx="1.4" fill="currentColor" />
      <rect
        x="3.5"
        y="10.6"
        width="17"
        height="2.8"
        rx="1.4"
        fill="currentColor"
        className="opacity-35"
      />
      <rect x="3.5" y="16" width="17" height="2.8" rx="1.4" fill="currentColor" />
    </svg>
  );
}

export function MaximizeIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M14.5 4.5H19.5V9.5M9.5 19.5H4.5V14.5"
        stroke="currentColor"
        strokeWidth={2.55}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 4.5H4.5V9.5M14.5 19.5H19.5V14.5"
        stroke="currentColor"
        strokeWidth={2.55}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="opacity-35"
      />
    </svg>
  );
}

export function MinimizeIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M19.5 9.5H14.5V4.5M4.5 14.5H9.5V19.5"
        stroke="currentColor"
        strokeWidth={2.55}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.5 9.5H9.5V4.5M19.5 14.5H14.5V19.5"
        stroke="currentColor"
        strokeWidth={2.55}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="opacity-35"
      />
    </svg>
  );
}

export function PackageBoxIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M10.4 3.1C11.4 2.55 12.6 2.55 13.6 3.1L19.4 6.3C20.38 6.84 21 7.87 21 9V15C21 16.13 20.38 17.16 19.4 17.7L13.6 20.9C12.6 21.45 11.4 21.45 10.4 20.9L4.6 17.7C3.62 17.16 3 16.13 3 15V9C3 7.87 3.62 6.84 4.6 6.3L10.4 3.1Z"
        fill="currentColor"
        className="opacity-25"
      />
      <path
        d="M4.2 7.8L12 12L19.8 7.8M12 12V20.8M8.2 5.2L15.8 9.4"
        stroke="currentColor"
        strokeWidth={2.35}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PackageCheckIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <rect
        x="3"
        y="3.5"
        width="18"
        height="17"
        rx="4.2"
        fill="currentColor"
        className="opacity-25"
      />
      <path d="M9.5 3.5H14.5V8.5L12 7.1L9.5 8.5V3.5Z" fill="currentColor" />
      <path
        d="M8.8 14.2L11 16.4L15.4 11.8"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function PackageSearchIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <rect
        x="3"
        y="3.5"
        width="15.5"
        height="16.5"
        rx="4"
        fill="currentColor"
        className="opacity-25"
      />
      <path d="M8.5 3.5H13V8L10.75 6.8L8.5 8V3.5Z" fill="currentColor" />
      <circle
        cx="16.2"
        cy="15.8"
        r="3.8"
        fill="currentColor"
        className="opacity-30"
      />
      <circle cx="16.2" cy="15.8" r="3.8" stroke="currentColor" strokeWidth={2.2} />
      <path
        d="M19 18.6L21.2 20.8"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
      />
    </svg>
  );
}

/* ============================================================================
 * 4. Extended Storefront, Moodboard, Map & Admin Icons
 * ============================================================================ */

export function SpinnerIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <circle
        cx="12"
        cy="12"
        r="8.5"
        stroke="currentColor"
        strokeWidth={2.8}
        className="opacity-25"
      />
      <path
        d="M12 3.5A8.5 8.5 0 0 1 20.5 12"
        stroke="currentColor"
        strokeWidth={2.8}
        strokeLinecap="round"
      />
    </svg>
  );
}

export function RotateCcwIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M4.5 12A7.5 7.5 0 1 0 7.2 6.2L4.8 8.2"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        className="opacity-35"
      />
      <path
        d="M4.5 4.2V8.8H9.1"
        stroke="currentColor"
        strokeWidth={2.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function RotateCwIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M19.5 12A7.5 7.5 0 1 1 16.8 6.2L19.2 8.2"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        className="opacity-35"
      />
      <path
        d="M19.5 4.2V8.8H14.9"
        stroke="currentColor"
        strokeWidth={2.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function RefreshIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M4.5 11.5A7.5 7.5 0 0 1 17.5 6.8M19.5 12.5A7.5 7.5 0 0 1 6.5 17.2"
        stroke="currentColor"
        strokeWidth={2.45}
        strokeLinecap="round"
        className="opacity-35"
      />
      <path
        d="M18.2 3.8V7.8H14.2M5.8 20.2V16.2H9.8"
        stroke="currentColor"
        strokeWidth={2.55}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CreditCardIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <rect
        x="2.5"
        y="4.8"
        width="19"
        height="14.4"
        rx="4"
        fill="currentColor"
        className="opacity-25"
      />
      <rect x="2.5" y="8.2" width="19" height="2.8" fill="currentColor" />
      <rect x="5.5" y="13.8" width="4.5" height="2.4" rx="1.2" fill="currentColor" />
    </svg>
  );
}

export function CalculatorIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <rect
        x="4"
        y="2.5"
        width="16"
        height="19"
        rx="4"
        fill="currentColor"
        className="opacity-25"
      />
      <rect x="6.5" y="5" width="11" height="4" rx="1.5" fill="currentColor" />
      <circle cx="8" cy="12.5" r="1.25" fill="currentColor" />
      <circle cx="12" cy="12.5" r="1.25" fill="currentColor" />
      <circle cx="16" cy="12.5" r="1.25" fill="currentColor" />
      <circle cx="8" cy="16.8" r="1.25" fill="currentColor" />
      <rect x="10.75" y="15.55" width="6.5" height="2.5" rx="1.25" fill="currentColor" />
    </svg>
  );
}

export function BookOpenIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M3 6.2C3 4.8 4.1 3.8 5.5 4.05L12 5.2L18.5 4.05C19.9 3.8 21 4.8 21 6.2V16.8C21 18.2 19.9 19.2 18.5 18.95L12 17.8L5.5 18.95C4.1 19.2 3 18.2 3 16.8V6.2Z"
        fill="currentColor"
        className="opacity-25"
      />
      <path
        d="M12 5.2V17.8"
        stroke="currentColor"
        strokeWidth={2.4}
        strokeLinecap="round"
      />
      <path
        d="M6.2 8.5L9.5 9.1M17.8 8.5L14.5 9.1M6.2 12.2L9.5 12.8M17.8 12.2L14.5 12.8"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
      />
    </svg>
  );
}

export function FileTextIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <rect
        x="4.2"
        y="2.6"
        width="15.6"
        height="18.8"
        rx="4"
        fill="currentColor"
        className="opacity-25"
      />
      <rect x="7.5" y="7.5" width="9" height="2.3" rx="1.15" fill="currentColor" />
      <rect x="7.5" y="11.8" width="9" height="2.3" rx="1.15" fill="currentColor" />
      <rect x="7.5" y="16.1" width="5.5" height="2.3" rx="1.15" fill="currentColor" />
    </svg>
  );
}

export function UploadIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M4.5 15.5V17.2C4.5 18.86 5.84 20.2 7.5 20.2H16.5C18.16 20.2 19.5 18.86 19.5 17.2V15.5"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        className="opacity-35"
      />
      <path
        d="M12 15.2V4.8M8.2 8.2L12 4.4L15.8 8.2"
        stroke="currentColor"
        strokeWidth={2.55}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function DownloadIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M4.5 15.5V17.2C4.5 18.86 5.84 20.2 7.5 20.2H16.5C18.16 20.2 19.5 18.86 19.5 17.2V15.5"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        className="opacity-35"
      />
      <path
        d="M12 4.4V14.8M8.2 11.4L12 15.2L15.8 11.4"
        stroke="currentColor"
        strokeWidth={2.55}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ImageIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <rect
        x="2.8"
        y="3.5"
        width="18.4"
        height="17"
        rx="4.2"
        fill="currentColor"
        className="opacity-25"
      />
      <circle cx="8.5" cy="9" r="2" fill="currentColor" />
      <path
        d="M5.5 18L10.8 12.7C11.45 12.05 12.5 12.05 13.15 12.7L18.5 18C18.2 19.2 17.1 20 15.8 20H8.2C6.9 20 5.8 19.2 5.5 18Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function MoveIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M12 4.5V19.5M4.5 12H19.5"
        stroke="currentColor"
        strokeWidth={2.4}
        strokeLinecap="round"
        className="opacity-35"
      />
      <path
        d="M9.5 6.8L12 4.2L14.5 6.8M9.5 17.2L12 19.8L14.5 17.2M6.8 9.5L4.2 12L6.8 14.5M17.2 9.5L19.8 12L17.2 14.5"
        stroke="currentColor"
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CopyIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <rect
        x="7.5"
        y="3"
        width="13"
        height="13.5"
        rx="3.5"
        fill="currentColor"
        className="opacity-25"
      />
      <rect
        x="3.5"
        y="7.5"
        width="13"
        height="13.5"
        rx="3.5"
        fill="currentColor"
      />
    </svg>
  );
}

export function PlayIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <circle cx="12" cy="12" r="9.5" fill="currentColor" className="opacity-25" />
      <path
        d="M9.8 8.3C9.8 7.52 10.65 7.04 11.32 7.44L16.82 10.74C17.46 11.12 17.46 12.04 16.82 12.42L11.32 15.72C10.65 16.12 9.8 15.64 9.8 14.86V8.3Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function VideoIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <rect
        x="2.5"
        y="5.5"
        width="13.5"
        height="13"
        rx="4"
        fill="currentColor"
        className="opacity-25"
      />
      <path
        d="M17.2 10.2L20.1 8.3C20.95 7.74 22 8.36 22 9.38V14.62C22 15.64 20.95 16.26 20.1 15.7L17.2 13.8V10.2Z"
        fill="currentColor"
      />
      <circle cx="7.5" cy="10.2" r="1.4" fill="currentColor" />
    </svg>
  );
}

export function PrinterIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <rect
        x="3"
        y="7.8"
        width="18"
        height="9.8"
        rx="3.5"
        fill="currentColor"
        className="opacity-25"
      />
      <path
        d="M7.5 4.8C7.5 3.8 8.3 3 9.3 3H14.7C15.7 3 16.5 3.8 16.5 4.8V7.8H7.5V4.8Z"
        fill="currentColor"
      />
      <rect x="7" y="13.5" width="10" height="7.5" rx="2.2" fill="currentColor" />
    </svg>
  );
}

export function ZoomInIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <circle
        cx="10.75"
        cy="10.75"
        r="6.5"
        fill="currentColor"
        className="opacity-25"
      />
      <path
        d="M16 16L20.35 20.35"
        stroke="currentColor"
        strokeWidth={2.75}
        strokeLinecap="round"
      />
      <path
        d="M8.2 10.75H13.3M10.75 8.2V13.3"
        stroke="currentColor"
        strokeWidth={2.3}
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ZoomOutIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <circle
        cx="10.75"
        cy="10.75"
        r="6.5"
        fill="currentColor"
        className="opacity-25"
      />
      <path
        d="M16 16L20.35 20.35"
        stroke="currentColor"
        strokeWidth={2.75}
        strokeLinecap="round"
      />
      <path
        d="M8.2 10.75H13.3"
        stroke="currentColor"
        strokeWidth={2.3}
        strokeLinecap="round"
      />
    </svg>
  );
}

export function CompassIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <circle cx="12" cy="12" r="9.5" fill="currentColor" className="opacity-25" />
      <path
        d="M15.6 8.4L13.7 13.7L8.4 15.6L10.3 10.3L15.6 8.4Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function LocateFixedIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <circle cx="12" cy="12" r="7" fill="currentColor" className="opacity-25" />
      <path
        d="M12 2.5V5.5M12 18.5V21.5M2.5 12H5.5M18.5 12H21.5"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
      />
      <circle cx="12" cy="12" r="3" fill="currentColor" />
    </svg>
  );
}

export function NavigationIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <circle cx="12" cy="12" r="9.5" fill="currentColor" className="opacity-25" />
      <path
        d="M17.2 6.8L12.7 17.6C12.35 18.42 11.18 18.4 10.86 17.56L9.75 14.25L6.44 13.14C5.6 12.82 5.58 11.65 6.4 11.3L17.2 6.8Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function QuoteIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M4 11.2C4 8.2 6.2 6 9 6H9.8C10.46 6 11 6.54 11 7.2V12.5C11 14.95 9.2 17.2 6.5 18.1C5.9 18.3 5.25 17.88 5.25 17.25V15.4C4.48 14.3 4 12.85 4 11.2Z"
        fill="currentColor"
      />
      <path
        d="M13 11.2C13 8.2 15.2 6 18 6H18.8C19.46 6 20 6.54 20 7.2V12.5C20 14.95 18.2 17.2 15.5 18.1C14.9 18.3 14.25 17.88 14.25 17.25V15.4C13.48 14.3 13 12.85 13 11.2Z"
        fill="currentColor"
        className="opacity-35"
      />
    </svg>
  );
}

export function FolderPlusIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M3 7.5C3 5.57 4.57 4 6.5 4H9.4C10.4 4 11.35 4.46 11.98 5.24L13.15 6.7H17.5C19.43 6.7 21 8.27 21 10.2V16.5C21 18.43 19.43 20 17.5 20H6.5C4.57 20 3 18.43 3 16.5V7.5Z"
        fill="currentColor"
        className="opacity-25"
      />
      <path
        d="M9.5 13.5H14.5M12 11V16"
        stroke="currentColor"
        strokeWidth={2.45}
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SaveIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M3.5 7C3.5 5.07 5.07 3.5 7 3.5H15.8C16.73 3.5 17.62 3.87 18.28 4.53L19.47 5.72C20.13 6.38 20.5 7.27 20.5 8.2V17C20.5 18.93 18.93 20.5 17 20.5H7C5.07 20.5 3.5 18.93 3.5 17V7Z"
        fill="currentColor"
        className="opacity-25"
      />
      <rect x="7.5" y="3.5" width="7.5" height="5" rx="1.6" fill="currentColor" />
      <rect x="7" y="13.5" width="10" height="7" rx="2" fill="currentColor" />
    </svg>
  );
}

export function MagnetIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M5.5 7.8V13.2C5.5 16.8 8.4 19.7 12 19.7C15.6 19.7 18.5 16.8 18.5 13.2V7.8"
        stroke="currentColor"
        strokeWidth={4.2}
        strokeLinecap="round"
        className="opacity-30"
      />
      <rect x="3.4" y="4" width="4.2" height="4.4" rx="1.6" fill="currentColor" />
      <rect x="16.4" y="4" width="4.2" height="4.4" rx="1.6" fill="currentColor" />
    </svg>
  );
}

export function SquareRoomIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <rect
        x="3.5"
        y="3.5"
        width="17"
        height="17"
        rx="4"
        fill="currentColor"
        className="opacity-25"
      />
      <rect
        x="4"
        y="4"
        width="16"
        height="16"
        rx="3.8"
        stroke="currentColor"
        strokeWidth={2.4}
      />
    </svg>
  );
}

export function MessageIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <path
        d="M3 8.2C3 5.55 5.15 3.4 7.8 3.4H16.2C18.85 3.4 21 5.55 21 8.2V13.8C21 16.45 18.85 18.6 16.2 18.6H9.8L6.1 21.05C5.22 21.63 4.05 21 4.05 19.95V17.4C3.38 16.4 3 15.15 3 13.8V8.2Z"
        fill="currentColor"
        className="opacity-25"
      />
      <circle cx="8.5" cy="11" r="1.4" fill="currentColor" />
      <circle cx="12" cy="11" r="1.4" fill="currentColor" />
      <circle cx="15.5" cy="11" r="1.4" fill="currentColor" />
    </svg>
  );
}

export function LogInIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <rect
        x="11"
        y="3"
        width="9.5"
        height="18"
        rx="3.8"
        fill="currentColor"
        className="opacity-25"
      />
      <path
        d="M4 12H14.5M11.2 8.4L15 12L11.2 15.6"
        stroke="currentColor"
        strokeWidth={2.55}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function LogOutIcon({
  size = 24,
  className,
  filled: _filled,
  active: _active,
  ...props
}: RumaIconProps) {
  void _filled;
  void _active;
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden={resolveAriaHidden(props)}
      className={className}
      {...props}
    >
      <rect
        x="3.5"
        y="3"
        width="9.5"
        height="18"
        rx="3.8"
        fill="currentColor"
        className="opacity-25"
      />
      <path
        d="M9.5 12H20M16.7 8.4L20.5 12L16.7 15.6"
        stroke="currentColor"
        strokeWidth={2.55}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
