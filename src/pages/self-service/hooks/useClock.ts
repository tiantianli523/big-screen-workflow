import { useEffect, useState } from 'react';
import { formatClock } from '../../../utils/self-service';

export interface ClockValue {
  clock: string;
  date: string;
  weekday: string;
}

export function useClock(): ClockValue {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  return formatClock(now);
}
