import Image from 'next/image';
import logoImage from '../../public/logo.png';
import React from 'react';

interface DbPortalLogoProps {
  className?: string;
  size?: number;
}

export default function DbPortalLogo({ className = "w-7 h-7", size }: DbPortalLogoProps) {
  const style = size ? { width: size, height: size } : undefined;

  return (
    <Image
      src={logoImage}
      alt="dbportal logo"
      className={`rounded-lg object-contain ${className}`}
      style={style}
    />
  );
}

