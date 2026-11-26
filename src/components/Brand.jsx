import React from 'react';
import { Link } from 'react-router-dom';
import { Building2 } from 'lucide-react';

export default function Brand({ compact = false, light = false, to = '/' }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2.5 group transition-transform hover:scale-[1.01]" aria-label="ESTAVO Home">
      <div className="relative flex items-center justify-center size-9 rounded-xl bg-gradient-to-tr from-[#0b2e33] to-[#1d5b62] text-white shadow-sm ring-1 ring-white/20">
        <Building2 size={20} className="text-[#a5e3ea]" />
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
