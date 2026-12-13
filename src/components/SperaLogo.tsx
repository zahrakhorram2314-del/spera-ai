import React from 'react';
import manaGuardLogoUrl from '../../assets/mana-guard-logo.svg';

interface SperaLogoProps {
  size?: 'sm' | 'lg';
  animated?: boolean;
}

export const SperaLogo: React.FC<SperaLogoProps> = ({ size = 'sm', animated = false }) => {
  if (size === 'lg') {
    return (
      <div className="relative inline-flex items-center justify-center w-full max-w-[620px]">
        <div
          className={`absolute inset-2 rounded-3xl bg-gradient-to-tr from-[#EDE9FE] via-[#A78BFA]/20 to-[#64C8B5]/20 ${
            animated ? 'spera-halo' : ''
          }`}
          aria-hidden="true"
        />
        <div className="relative w-full overflow-hidden rounded-2xl shadow-sm border border-[#64C8B5]/35">
          <img
            src={manaGuardLogoUrl}
            alt="Mana Guard — Empathetic AI Security"
            className="block w-full h-auto select-none"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-9 h-9 rounded-xl bg-[#091A38] overflow-hidden shrink-0 border border-[#64C8B5]/35">
      <img
        src="/assets/aistudio/Screenshot_________________Chrome_28b44817.png"
        alt="Mana Guard"
        className="absolute left-1/2 top-1/2 -translate-x-[50.1%] -translate-y-[36.3%] w-[192%] max-w-none h-auto select-none pointer-events-none"
      />
    </div>
  );
};
