import { useEffect } from 'react';

export function useParallax() {
  useEffect(() => {
    // Only run on desktop
    if (window.innerWidth <= 768) return;

    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const scrolled = window.scrollY;
          const parallaxElement = document.documentElement;
          
          if (parallaxElement) {
            // Move background slower than scroll (0.5 = half speed)
            const yPos = scrolled * 0.5;
            parallaxElement.style.setProperty('--parallax-y', `${yPos}px`);
            
            // Apply transform to ::before pseudo-element via custom property
            const beforeStyle = document.createElement('style');
            beforeStyle.innerHTML = `html::before { transform: translate3d(0, ${yPos}px, 0); }`;
            
            // Remove old style if exists
            const oldStyle = document.getElementById('parallax-style');
            if (oldStyle) oldStyle.remove();
            
            beforeStyle.id = 'parallax-style';
            document.head.appendChild(beforeStyle);
          }
          
          ticking = false;
        });
        
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      const oldStyle = document.getElementById('parallax-style');
      if (oldStyle) oldStyle.remove();
    };
  }, []);
}
