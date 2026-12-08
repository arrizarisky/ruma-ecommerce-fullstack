export interface BottomNavIconProps {
  className?: string;
}

/**
 * Custom 24x24 SVG icon set styled after Solar Icons (Rounded Bold Duotone)
 * with soft organic curves, plump proportions, and a 25% duotone layer.
 */

export function HomeDuotoneIcon({ className }: BottomNavIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={24}
      height={24}
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Duotone cozy house body tucked under the arched roof */}
      <path
        d="M4.5 9.6C4.5 8.85 4.86 8.15 5.45 7.68L10.45 3.92C11.37 3.23 12.63 3.23 13.55 3.92L18.55 7.68C19.14 8.15 19.5 8.85 19.5 9.6V17.4C19.5 19.58 17.78 21.25 15.6 21.25H8.4C6.22 21.25 4.5 19.58 4.5 17.4V9.6Z"
        fill="currentColor"
        className="opacity-25"
      />
      {/* Gently curved overhang roof */}
      <path
        d="M2.85 10.35L9.85 4.45C11.08 3.41 12.92 3.41 14.15 4.45L21.15 10.35"
        stroke="currentColor"
        strokeWidth={2.65}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Soft rounded arch front door */}
      <path
        d="M9.5 21.25V16A2.5 2.5 0 0 1 14.5 16V21.25H9.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function CatalogDuotoneIcon({ className }: BottomNavIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={24}
      height={24}
      fill="none"
      aria-hidden="true"
      className={className}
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

export function RoomArmchairDuotoneIcon({ className }: BottomNavIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={24}
      height={24}
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Duotone plump arched Japandi backrest */}
      <path
        d="M5.4 14.2V8.3C5.4 5.35 7.75 3.6 12 3.6C16.25 3.6 18.6 5.35 18.6 8.3V14.2H5.4Z"
        fill="currentColor"
        className="opacity-25"
      />
      {/* Rounded armrests and softly contoured seat cradle */}
      <path
        d="M2.5 11.35A1.65 1.65 0 0 1 5.8 11.35V13.75Q12 13.05 18.2 13.75V11.35A1.65 1.65 0 0 1 21.5 11.35V14.8C21.5 16.65 20 17.9 18.1 17.9H5.9C4 17.9 2.5 16.65 2.5 14.8V11.35Z"
        fill="currentColor"
      />
      {/* Rounded tapered wooden Japandi legs */}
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

export function MoodboardDuotoneIcon({ className }: BottomNavIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={24}
      height={24}
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Duotone rounded moodboard canvas backing */}
      <rect
        x="2.5"
        y="2.5"
        width="19"
        height="19"
        rx="4.5"
        fill="currentColor"
        className="opacity-25"
      />
      {/* Rounded collage cards & color/material swatch */}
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

export function OrdersTruckDuotoneIcon({ className }: BottomNavIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={24}
      height={24}
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Duotone rounded cargo container with wheel-well clearance */}
      <path
        d="M5 5.25H11.35C12.73 5.25 13.85 6.37 13.85 7.75V15C13.85 15.83 13.18 16.5 12.35 16.5H9.78A2.96 2.96 0 0 0 4.22 16.5H3.75C2.92 16.5 2.25 15.83 2.25 15V8C2.25 6.48 3.48 5.25 5 5.25Z"
        fill="currentColor"
        className="opacity-25"
      />
      {/* Rounded delivery cab with transparent window cutout */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M14.65 9.5C14.65 8.67 15.32 8 16.15 8H17.5C19.85 8 21.75 9.9 21.75 12.25V15.25C21.75 15.94 21.19 16.5 20.58 16.5A2.96 2.96 0 0 0 15.02 16.5H14.95C14.78 16.5 14.65 16.37 14.65 16.2V9.5ZM16.65 9.65C16.29 9.65 16 9.94 16 10.3V11.85C16 12.21 16.29 12.5 16.65 12.5H19.35C19.75 12.5 20.08 12.15 20.04 11.75C19.93 10.52 19.01 9.65 17.85 9.65H16.65Z"
        fill="currentColor"
      />
      {/* Plump rounded wheels with hollow hubs */}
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
