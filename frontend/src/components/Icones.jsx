const svg = (size, children) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);

export const IconeBusca = ({ size = 22 }) => svg(size, <><circle cx="11" cy="11" r="6.5" /><path d="M16 16L21 21" /></>);

export const IconeEscudo = ({ size = 18 }) => svg(size, <path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6l7-3z" />);

export const IconeCapsula = ({ size = 24 }) => svg(size, <>
  <rect x="3.5" y="8.5" width="17" height="7" rx="3.5" transform="rotate(-45 12 12)" />
  <path d="M9.5 9.5l5 5" />
</>);

export const IconeCalculadora = ({ size = 20 }) => svg(size, <>
  <rect x="5" y="3" width="14" height="18" rx="2" /><path d="M8 7h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 18.5h8" />
</>);

export const IconeVoltar = ({ size = 20 }) => svg(size, <path d="M15 18l-6-6 6-6" />);

export const IconeAlerta = ({ size = 20 }) => svg(size, <><path d="M12 3l9.5 17h-19L12 3z" /><path d="M12 10v4M12 17h.01" /></>);

export const IconeInfo = ({ size = 18 }) => svg(size, <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></>);

export const IconeCadeado = ({ size = 22 }) => svg(size, <><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 018 0v3" /></>);
