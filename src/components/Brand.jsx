import React from 'react';
import { Link } from 'react-router-dom';

export default function Brand({ compact = false, light = false, to = '/' }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2.5 group transition-transform hover:scale-[1.01]" aria-label="ESTAVO Home">
      <div className="relative flex items-center justify-center">
        <img src="/brand-logo.jpg" alt="ESTAVO" className="h-10 w-10 rounded-xl object-contain" />
      </div>
      <div className="flex flex-col">
        <span className={`font-['Manrope'] font-extrabold text-xl tracking-tight leading-none ${light ? 'text-white' : 'text-[#0b2e33]'}`}>
          ESTAVO
        </span>
        {!compact && (
          <span className={`text-[9px] font-semibold tracking-wider uppercase leading-none mt-1 ${light ? 'text-[#87b6bb]' : 'text-[#5f8488]'}`}>
            by SOFOTONIC
          </span>
        )}
      </div>
    </Link>
  );
}
