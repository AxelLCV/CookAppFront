import { useEffect, useRef, useState } from 'react';

type Timer = { endsAt: number | null; left: number };

/** Three short beeps, and a vibration where the phone can. */
function ring(audio: AudioContext | null) {
  navigator.vibrate?.([400, 200, 400, 200, 400]);
  if (!audio) return;
  [0, 0.6, 1.2].forEach((delay) => {
    const sound = audio.createOscillator();
    sound.frequency.value = 880;
    sound.connect(audio.destination);
    sound.start(audio.currentTime + delay);
    sound.stop(audio.currentTime + delay + 0.35);
  });
}

/**
 * One timer per step. They keep running while the cook looks at another step,
 * and stay right when the phone sleeps, as they count from the clock.
 */
export function useTimers() {
  const [timers, setTimers] = useState<Record<number, Timer>>({});
  const [now, setNow] = useState(() => Date.now());
  const audio = useRef<AudioContext | null>(null);
  const isRunning = Object.values(timers).some((timer) => timer.endsAt !== null);

  useEffect(() => {
    if (!isRunning) return;
    const id = setInterval(() => {
      const time = Date.now();
      setNow(time);
      setTimers((current) => {
        if (!Object.values(current).some((timer) => timer.endsAt !== null && timer.endsAt <= time)) return current;
        return Object.fromEntries(
          Object.entries(current).map(([key, timer]) => [key, timer.endsAt !== null && timer.endsAt <= time ? { endsAt: null, left: 0 } : timer])
        );
      });
    }, 250);
    return () => clearInterval(id);
  }, [isRunning]);

  // Rings once for each timer that reaches zero.
  const finished = Object.values(timers).filter((timer) => timer.left === 0).length;
  const rung = useRef(0);
  useEffect(() => {
    if (finished > rung.current) ring(audio.current);
    rung.current = finished;
  }, [finished]);

  const leftOf = (step: number, seconds: number): number => {
    const timer = timers[step];
    if (!timer) return seconds;
    return timer.endsAt === null ? timer.left : Math.max(0, Math.ceil((timer.endsAt - now) / 1000));
  };

  return {
    leftOf,
    isRunning: (step: number) => timers[step]?.endsAt != null,
    running: Object.entries(timers).filter(([, timer]) => timer.endsAt !== null).map(([step]) => Number(step)),
    toggle: (step: number, seconds: number) => {
      // Sound is only allowed once the user has pressed something.
      audio.current ??= new AudioContext();
      const time = Date.now();
      const left = leftOf(step, seconds);
      setNow(time);
      const isOn = timers[step]?.endsAt != null;
      const next = isOn ? { endsAt: null, left } : { endsAt: time + (left || seconds) * 1000, left: left || seconds };
      setTimers({ ...timers, [step]: next });
    },
  };
}
