import React, { useState } from 'react';
import { BrandEmblem } from './BrandMark';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'eager' | 'lazy';
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  loading = 'lazy',
}) => {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full bg-gradient-to-br from-[#F4EFE4] via-[#EFE7D6] to-[#E5D9C2] flex flex-col items-center justify-center p-6 text-center"
      >
        <BrandEmblem className="w-10 h-10 text-[#143326] mb-2" />
        <span className="font-display text-lg font-semibold text-[#143326]">
          Mewati Buffalo Ghee
        </span>
        <span className="text-xs text-[#55625B] mt-1 max-w-[22ch]">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
};

interface ProductVisualProps {
  primaryImage: string;
  secondaryImage?: string;
  isPackDiptych?: boolean;
  alt: string;
  packCaption?: string;
}

/**
 * Uniform 4:3 visual presentation for single jars and curated multi-jar value packs.
 */
export const ProductVisual: React.FC<ProductVisualProps> = ({
  primaryImage,
  secondaryImage,
  isPackDiptych = false,
  alt,
  packCaption,
}) => {
  if (isPackDiptych && secondaryImage) {
    return (
      <div className="relative w-full h-full bg-[#EFEAE0] p-3 grid grid-cols-2 gap-2.5">
        <div className="relative overflow-hidden bg-[#F4EFE4] h-full">
          <ResilientImage
            src={primaryImage}
            alt={`${alt} — Jar 1`}
            className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
          />
        </div>
        <div className="relative overflow-hidden bg-[#F4EFE4] h-full">
          <ResilientImage
            src={secondaryImage}
            alt={`${alt} — Jar 2`}
            className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
          />
        </div>
        {packCaption && (
          <div className="absolute bottom-3 left-3 bg-[#FAF8F3]/95 border border-[#D8CCB6] px-2.5 py-1 text-[11px] font-medium text-[#143326] tabular-nums">
            {packCaption}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="relative w-full h-full bg-[#EFEAE0] overflow-hidden">
      <ResilientImage
        src={primaryImage}
        alt={alt}
        className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
      />
    </div>
  );
};
