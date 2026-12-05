import React, { useState } from 'react';
import { HeartPulse } from 'lucide-react';

interface MediaFrameProps {
  src: string;
  alt: string;
  className?: string;
  aspectClass?: string;
  caption?: string;
}

export const MediaFrame: React.FC<MediaFrameProps> = ({
  src,
  alt,
  className = '',
  aspectClass = 'aspect-[4/3]',
  caption,
}) => {
  const [failed, setFailed] = useState(false);

  return (
    <div className={`relative overflow-hidden bg-slate-100 ${aspectClass} ${className}`}>
      {!failed ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 ease-out"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-100 via-teal-50/60 to-slate-200 p-6 text-center">
          <HeartPulse className="mb-3 h-9 w-9 text-teal-700" aria-hidden="true" />
          <p className="text-sm font-medium text-slate-700">{alt}</p>
          {caption && <p className="mt-1 text-xs text-slate-500">{caption}</p>}
        </div>
      )}
    </div>
  );
};
