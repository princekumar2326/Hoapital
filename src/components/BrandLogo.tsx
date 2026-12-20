interface BrandLogoProps {
  inverted?: boolean;
  size?: number;
}

export function BrandLogo({ inverted = false, size = 34 }: BrandLogoProps) {
  const shieldFill = inverted ? '#0E6BA8' : '#0A2540';
  const shieldStroke = inverted ? '#6EC1E4' : '#0E6BA8';
  const crossFill = '#FFFFFF';
  const accentFill = '#0F8B8D';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M20 2.5L35 7.5V19.5C35 28.5 28.5 34.8 20 37.5C11.5 34.8 5 28.5 5 19.5V7.5L20 2.5Z"
        fill={shieldFill}
        stroke={shieldStroke}
        strokeWidth="1.6"
      />
      <rect x="17.2" y="10.5" width="5.6" height="15" rx="1.2" fill={crossFill} />
      <rect x="12.5" y="15.2" width="15" height="5.6" rx="1.2" fill={crossFill} />
      <path
        d="M13 28.2L20 31.8L27 28.2"
        stroke="#6EC1E4"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="20" cy="18" r="2.2" fill={accentFill} />
    </svg>
  );
}
