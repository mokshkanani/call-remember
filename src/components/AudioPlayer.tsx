import { useEffect, useRef, useState } from 'react';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { formatClock } from '../utils/format';
import { playSoftBlip } from '../utils/audioSynth';

interface AudioPlayerProps {
  durationSec: number;
  jumpToSec?: number | null;
  jumpToken?: number;
  onTimeUpdate?: (sec: number) => void;
}

const WAVE_BARS = [
  24, 48, 72, 38, 86, 62, 44, 92, 55, 32, 74, 88, 52, 28, 66, 95, 42, 60, 80, 36, 58, 90, 46, 70,
  34, 62, 82, 40, 68, 50,
];

export function AudioPlayer({
  durationSec,
  jumpToSec = null,
  jumpToken = 0,
  onTimeUpdate,
}: AudioPlayerProps) {
  const safeDuration = Math.max(10, Math.floor(durationSec || 60));
  const [playing, setPlaying] = useState(false);
  const [currentSec, setCurrentSec] = useState(0);
  const [speed, setSpeed] = useState<1 | 1.5 | 2>(1);
  const [muted, setMuted] = useState(false);
  const tickRef = useRef<number | null>(null);

  useEffect(() => {
    if (jumpToSec !== null && jumpToSec >= 0) {
      const clamped = Math.min(safeDuration, jumpToSec);
      setCurrentSec(clamped);
      onTimeUpdate?.(clamped);
      setPlaying(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jumpToken]);

  useEffect(() => {
    if (!playing) {
      if (tickRef.current !== null) {
        window.clearInterval(tickRef.current);
        tickRef.current = null;
      }
      return;
    }

    let cadenceCounter = 0;
    tickRef.current = window.setInterval(() => {
      setCurrentSec((prev) => {
        const next = prev + 0.25 * speed;
        cadenceCounter += 1;
        if (!muted && cadenceCounter % 5 === 0) {
          // Subtle speech-cadence preview blip (real call recording replaces this on backend)
          playSoftBlip(320 + ((cadenceCounter * 37) % 180), 40);
        }
        if (next >= safeDuration) {
          setPlaying(false);
          onTimeUpdate?.(0);
          return 0;
        }
        onTimeUpdate?.(next);
        return next;
      });
    }, 250);

    return () => {
      if (tickRef.current !== null) {
        window.clearInterval(tickRef.current);
        tickRef.current = null;
      }
    };
  }, [playing, speed, muted, safeDuration, onTimeUpdate]);

  const progress = Math.min(100, (currentSec / safeDuration) * 100);

  const cycleSpeed = () => {
    setSpeed((prev) => (prev === 1 ? 1.5 : prev === 1.5 ? 2 : 1));
  };

  return (
    <div className="rounded-xl border border-slate-700/60 bg-slate-950/70 px-3 py-2.5">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white transition hover:bg-blue-500 cursor-pointer"
          aria-label={playing ? 'Pause call preview' : 'Play call preview'}
        >
          {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 translate-x-[1px]" />}
        </button>

        <div className="min-w-[140px] flex-1">
          <div className="flex items-center gap-1 h-6 mb-1" aria-hidden="true">
            {WAVE_BARS.map((heightPct, idx) => {
              const barPct = ((idx + 1) / WAVE_BARS.length) * 100;
              const isActive = barPct <= progress;
              return (
                <div
                  key={idx}
                  className={`flex-1 rounded-full transition-colors duration-150 ${
                    isActive ? 'bg-blue-400' : 'bg-slate-700/80'
                  }`}
                  style={{ height: `${Math.max(20, heightPct)}%` }}
                />
              );
            })}
          </div>
          <input
            type="range"
            min={0}
            max={safeDuration}
            step={1}
            value={Math.floor(currentSec)}
            onChange={(e) => {
              const val = Number(e.target.value);
              setCurrentSec(val);
              onTimeUpdate?.(val);
            }}
            aria-label="Call recording scrubber"
            className="h-1 w-full cursor-pointer appearance-none rounded-lg bg-slate-800 accent-blue-500"
          />
        </div>

        <div className="flex items-center gap-2 shrink-0 text-xs text-slate-400 tabular-nums">
          <span>
            {formatClock(currentSec)} / {formatClock(safeDuration)}
          </span>
          <button
            type="button"
            onClick={cycleSpeed}
            className="rounded-md border border-slate-700 bg-slate-900 px-2 py-0.5 text-[11px] font-medium text-slate-200 hover:border-slate-500 cursor-pointer"
            title="Playback speed"
          >
            {speed}x
          </button>
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            className="rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100 cursor-pointer"
            aria-label={muted ? 'Unmute playback' : 'Mute playback'}
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
      </div>
      <p className="mt-1.5 text-[11px] text-slate-500">
        Audio preview uses synthesized cadence tone synced to transcript timestamps. Connect telephony storage for real call recordings.
      </p>
    </div>
  );
}
