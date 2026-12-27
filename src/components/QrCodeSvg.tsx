import React, {useEffect, useState} from 'react';
import QRCode from 'qrcode';

interface QrCodeSvgProps {
  value: string;
  size?: number;
  darkColor?: string;
  lightColor?: string;
  className?: string;
  alt?: string;
}

/**
 * Generates real, scannable ISO/IEC 18004 QR codes locally in-browser
 * using the `qrcode` library (zero external image requests).
 */
export const QrCodeSvg: React.FC<QrCodeSvgProps> = ({
  value,
  size = 160,
  darkColor = '#17365D',
  lightColor = '#FFFFFF',
  className = '',
  alt = 'QR code',
}) => {
  const [dataUrl, setDataUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (!value) {
      setDataUrl(null);
      return;
    }
    QRCode.toDataURL(value, {
      width: size * 2,
      margin: 1,
      errorCorrectionLevel: 'M',
      color: {
        dark: darkColor,
        light: lightColor,
      },
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {
        if (active) setDataUrl(null);
      });
    return () => {
      active = false;
    };
  }, [value, size, darkColor, lightColor]);

  if (!dataUrl) {
    return (
      <div
        className={`flex items-center justify-center bg-[#F3F5F8] border border-[#E2E8F0] rounded-xl text-[10px] text-[#64748B] ${className}`}
        style={{width: size, height: size}}
      >
        QR
      </div>
    );
  }

  return (
    <img
      src={dataUrl}
      width={size}
      height={size}
      alt={alt}
      className={`block rounded-lg border border-[#E2E8F0] bg-white ${className}`}
    />
  );
};
