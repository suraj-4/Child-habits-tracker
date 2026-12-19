import React from 'react';

interface IconProps {
  name: string;
  size?: number;
  filled?: boolean;
  className?: string;
}

export const Icon: React.FC<IconProps> = ({
  name,
  size = 20,
  filled = false,
  className = '',
}) => {
  return (
    <span
      className={`material-symbols-outlined select-none shrink-0 ${filled ? 'material-icon-filled' : ''} ${className}`}
      style={{ fontSize: `${size}px` }}
      aria-hidden="true"
    >
      {name}
    </span>
  );
};
