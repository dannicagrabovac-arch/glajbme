import { useEffect, useRef } from 'react';

/** Poziva `fn` odmah, pa na svakih `ms` milisekundi dok je `aktivno`. Greske se ignorisu (sledeci krug pokusava ponovo). */
export function usePoll(fn: () => Promise<unknown> | void, ms: number, aktivno = true) {
  const ref = useRef(fn);
  useEffect(() => {
    ref.current = fn;
  });

  useEffect(() => {
    if (!aktivno) return;
    let stop = false;
    const tick = async () => {
      try {
        await ref.current();
      } catch {
        /* privremena greska mreze */
      }
    };
    void tick();
    const t = setInterval(() => {
      if (!stop) void tick();
    }, ms);
    return () => {
      stop = true;
      clearInterval(t);
    };
  }, [ms, aktivno]);
}
