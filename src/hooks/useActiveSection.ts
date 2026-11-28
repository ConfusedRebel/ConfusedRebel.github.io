import { useEffect, useState } from 'react';
import { sections } from '../data';

export function useActiveSection() {
  const [active, setActive] = useState('home');

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const marker = window.innerHeight * 0.32;
      const current = sections
        .filter(({ id }) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= marker)
        .at(-1);
      setActive(current?.id ?? 'home');
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return active;
}
