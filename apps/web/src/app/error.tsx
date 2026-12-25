'use client';

import React, { useEffect } from 'react';
import { clearAuthSession } from '@/lib/api';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('ShasthyoArchive client error:', error);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#ECEEF3] p-4">
      <div className="liquid-glass max-w-md rounded-[28px] p-6 text-center">
        <h2 className="text-[18px] font-semibold text-[#141519]">Session Refresh Needed</h2>
        <p className="mt-2 text-[12.5px] text-[#6B7280]">
          {error.message || 'A cached asset or session state expired.'}
        </p>
        <div className="mt-4 flex justify-center gap-2">
          <button
            type="button"
            onClick={() => {
              clearAuthSession();
              window.location.reload();
            }}
            className="rounded-full bg-[#141519] px-4 py-2 text-xs font-semibold text-white"
          >
            Reset Session & Reload
          </button>
          <button
            type="button"
            onClick={() => reset()}
            className="liquid-glass-chip rounded-full px-4 py-2 text-xs font-semibold text-[#141519]"
          >
            Try Again
          </button>
        </div>
      </div>
    </div>
  );
}
