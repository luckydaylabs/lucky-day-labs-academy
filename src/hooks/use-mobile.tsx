import * as React from "react";

const MOBILE_BREAKPOINT = 640; // Matches Tailwind 'sm'

export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(undefined);

  React.useEffect(() => {
    let mql: MediaQueryList | null = null;
    let onChange: (() => void) | null = null;

    // Safari workaround - needs setTimeout for reliable detection
    const safariTimeout = setTimeout(() => {
      mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`);
      onChange = () => {
        setIsMobile(mql!.matches);
      };
      mql.addEventListener("change", onChange);
      setIsMobile(mql.matches);
    }, 100);

    return () => {
      clearTimeout(safariTimeout);
      if (mql && onChange) {
        mql.removeEventListener("change", onChange);
      }
    };
  }, []);

  return !!isMobile;
}
