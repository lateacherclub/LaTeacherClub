import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Pause, Play, RotateCcw, Timer, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { formatTime, remainingSeconds, TIMER_PRESETS } from "@/lib/classroom-timer";
import { cn } from "@/lib/utils";

function useTimerState() {
  const [duration, setDuration] = useState(120);
  const [remaining, setRemaining] = useState(120);
  const [deadline, setDeadline] = useState<number | null>(null);
  const [sound, setSound] = useState(false);
  const audio = useRef<AudioContext | null>(null);
  const running = deadline !== null;
  useEffect(() => {
    if (deadline === null) return;
    const tick = () => {
      const next = remainingSeconds(deadline, Date.now());
      setRemaining(next);
      if (next === 0) {
        setDeadline(null);
        const context = audio.current;
        if (sound && context) {
          const oscillator = context.createOscillator();
          const gain = context.createGain();
          oscillator.connect(gain);
          gain.connect(context.destination);
          oscillator.frequency.value = 660;
          gain.gain.setValueAtTime(0.15, context.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.7);
          oscillator.start();
          oscillator.stop(context.currentTime + 0.7);
        }
      }
    };
    tick();
    const interval = window.setInterval(tick, 200);
    return () => window.clearInterval(interval);
  }, [deadline, sound]);
  useEffect(() => () => { void audio.current?.close(); }, []);
  function choose(seconds: number) {
    setDeadline(null);
    setDuration(seconds);
    setRemaining(seconds);
  }
  function toggle() {
    if (running && deadline !== null) {
      setRemaining(remainingSeconds(deadline, Date.now()));
      setDeadline(null);
    } else {
      if (sound) {
        try {
          audio.current ??= new AudioContext();
          void audio.current.resume().catch(() => undefined);
        } catch { /* The visual completion state works without audio support. */ }
      }
      const seconds = remaining === 0 ? duration : remaining;
      setRemaining(seconds);
      setDeadline(Date.now() + seconds * 1000);
    }
  }
  return { remaining, duration, running, sound, setSound, choose, toggle, reset: () => choose(duration) };
}

const TimerContext = createContext<ReturnType<typeof useTimerState> | null>(null);
export function ClassroomTimerProvider({ children }: { children: ReactNode }) {
  const timer = useTimerState();
  return <TimerContext.Provider value={timer}>{children}</TimerContext.Provider>;
}
function useClassroomTimer() {
  const timer = useContext(TimerContext);
  if (!timer) throw new Error("Classroom timer requires its provider");
  return timer;
}

export function TimerControls({ compact = false }: { compact?: boolean }) {
  const timer = useClassroomTimer();
  const [minutes, setMinutes] = useState("2");
  const [seconds, setSeconds] = useState("0");
  const customSeconds = Number(minutes) * 60 + Number(seconds);
  const valid = minutes !== "" && seconds !== "" && Number.isInteger(Number(minutes)) && Number.isInteger(Number(seconds)) && Number(minutes) >= 0 && Number(minutes) <= 99 && Number(seconds) >= 0 && Number(seconds) <= 59 && customSeconds > 0;
  return <section aria-label="Classroom timer" className="flex min-w-0 flex-col items-center gap-4">
    <div role="timer" aria-label="Time remaining" className={cn("w-full text-center font-bold tabular-nums leading-none", compact ? "text-6xl" : "text-7xl sm:text-8xl", timer.remaining === 0 ? "text-destructive" : "text-navy")}>{formatTime(timer.remaining)}</div>
    <p role="status" className="h-5 text-sm font-bold text-primary">{timer.remaining === 0 ? "Time’s up!" : timer.running ? "Running" : "Ready"}</p>
    <div className="flex flex-wrap justify-center gap-2">
      <Button size="icon" onClick={timer.toggle} aria-label={timer.running ? "Pause timer" : "Start timer"} title={timer.running ? "Pause" : "Start"}>{timer.running ? <Pause /> : <Play />}</Button>
      <Button size="icon" variant="outline" onClick={timer.reset} aria-label="Reset timer" title="Reset"><RotateCcw /></Button>
      <Button size="icon" variant="ghost" aria-label="Timer sound" title={timer.sound ? "Mute timer" : "Enable timer sound"} aria-pressed={timer.sound} onClick={() => timer.setSound(!timer.sound)}>{timer.sound ? <Volume2 /> : <VolumeX />}</Button>
    </div>
    <div className="flex flex-wrap justify-center gap-2">{TIMER_PRESETS.map(value => <Button key={value} variant={timer.duration === value ? "secondary" : "outline"} size="sm" onClick={() => timer.choose(value)} aria-pressed={timer.duration === value}>{value / 60} min</Button>)}</div>
    <form className="flex flex-wrap items-end justify-center gap-2" onSubmit={event => { event.preventDefault(); if (valid) timer.choose(customSeconds); }}>
      <label className="text-xs text-muted-foreground">Minutes<Input className="mt-1 w-20" type="number" min="0" max="99" value={minutes} onChange={event => setMinutes(event.target.value)} /></label>
      <label className="text-xs text-muted-foreground">Seconds<Input className="mt-1 w-20" type="number" min="0" max="59" value={seconds} onChange={event => setSeconds(event.target.value)} /></label>
      <Button type="submit" variant="outline" disabled={!valid}>Set</Button>
    </form>
  </section>;
}

export function ClassroomTimerButton() {
  const [open, setOpen] = useState(false);
  const timer = useClassroomTimer();
  return <Dialog open={open} onOpenChange={setOpen}>
    <Button size="sm" variant="outline" aria-label="Open classroom timer" title="Classroom timer" onClick={() => setOpen(true)}><Timer />{timer.running ? formatTime(timer.remaining) : "Timer"}</Button>
    <DialogContent className="max-h-[90dvh] overflow-y-auto">
      <DialogTitle className="font-serif text-xl">Classroom timer</DialogTitle>
      <DialogDescription className="sr-only">Set a countdown for your class.</DialogDescription>
      <TimerControls />
    </DialogContent>
  </Dialog>;
}