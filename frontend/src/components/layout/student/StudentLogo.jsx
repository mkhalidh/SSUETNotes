import { useState, useEffect } from 'react';

const LOGO_CANDIDATES = ['/images/logo.png', '/images/logo.svg'];

const StudentLogo = () => {
  const [srcIndex, setSrcIndex] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setSrcIndex(0);
    setFailed(false);
  }, []);

  const handleError = () => {
    if (srcIndex < LOGO_CANDIDATES.length - 1) {
      setSrcIndex((i) => i + 1);
    } else {
      setFailed(true);
    }
  };

  if (failed) {
    return (
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-2xl bg-[var(--sd-accent)] flex items-center justify-center text-white font-extrabold text-sm flex-shrink-0">
          SN
        </div>
        <div>
          <p className="text-[17px] font-extrabold text-[var(--sd-text-primary)] leading-tight tracking-tight">
            SSUET Notes
          </p>
          <p className="text-[12px] text-[var(--sd-text-secondary)]">Student Portal</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <img
        key={LOGO_CANDIDATES[srcIndex]}
        src={LOGO_CANDIDATES[srcIndex]}
        alt="SSUET Notes"
        className="w-full max-h-[80px] h-auto object-contain object-left"
        onError={handleError}
      />
      <p className="mt-1 text-[11px] text-[var(--sd-text-secondary)] tracking-wide uppercase">
        Student Portal
      </p>
    </div>
  );
};

export default StudentLogo;
