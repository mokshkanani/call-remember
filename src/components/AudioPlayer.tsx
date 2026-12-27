import { useEffect, useRef, useState } from 'react';
import { Download, Mic, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { formatClock } from '../utils/format';
import { playSoftBlip } from '../utils/audioSynth';

interface AudioPlayerProps {
  durationSec: number;
  audioUrl?: string;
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
  audioUrl,
  jumpToSec = null,
  jumpToken = 0,
  onTimeUpdate,
}: AudioPlayerProps) {
  const safeDuration = Math.max(5, Math.floor(durationSec || 60));
  const [playing, setPlaying] = useState(false);
  const [currentSec, setCurrentSec] = useState(0);
  const [actualDuration, setActualDuration] = useState(safeDuration);
  const [speed, setSpeed] = useState<1 | 1.5 | 2>(1);
  const [muted, setMuted] = useState(false);
  const tickRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Sync speed & mute on real HTML5 audio recordings
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
      audioRef.current.muted = muted;
    }
  }, [speed, muted]);

  useEffect(() => {
    if (jumpToSec !== null && jumpToSec >= 0) {
      const clamped = Math.min(actualDuration, jumpToSec);
      setCurrentSec(clamped);
      onTimeUpdate?.(clamped);
      if (audioUrl && audioRef.current) {
        audioRef.current.currentTime = clamped;
        audioRef.current.play().catch(() => {});
      }
      setPlaying(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jumpToken]);

  // Synthesized cadence preview timer only when NO real audioUrl exists
  useEffect(() => {
    if (audioUrl) return;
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
          playSoftBlip(320 + ((cadenceCounter * 37) % 180), 40);
        }
        if (next >= actualDuration) {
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
  }, [audioUrl, playing, speed, muted, actualDuration, onTimeUpdate]);

  const togglePlay = () => {
    if (audioUrl && audioRef.current) {
      if (playing) {
        audioRef.current.pause();
        setPlaying(false);
      } else {
        audioRef.current.play().catch(() => {});
        setPlaying(true);
      }
      return;
    }
    setPlaying((p) => !p);
  };

  const handleSeek = (val: number) => {
    setCurrentSec(val);
    onTimeUpdate?.(val);
    if (audioUrl && audioRef.current) {
      audioRef.current.currentTime = val;
    }
  };

  const cycleSpeed = () => {
    setSpeed((prev) => (prev === 1 ? 1.5 : prev === 1.5 ? 2 : 1));
  };

  const progress = Math.min(100, (currentSec / Math.max(1, actualDuration)) * 100);

  return (
    <div className="rounded-xl border border-slate-700/60 bg-[#070b15] px-3 py-2.5">
      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          preload="metadata"
          onLoadedMetadata={(e) => {
            const d = e.currentTarget.duration;
            if (Number.isFinite(d) && d > 0) setActualDuration(Math.ceil(d));
          }}
          onTimeUpdate={(e) => {
            const t = e.currentTarget.currentTime;
            setCurrentSec(t);
            onTimeUpdate?.(t);
          }}
          onEnded={() => {
            setPlaying(false);
            setCurrentSec(0);
          }}
        />
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={togglePlay}
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white transition cursor-pointer ${
            audioUrl ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-blue-600 hover:bg-blue-500'
          }`}
          aria-label={playing ? 'Pause call audio' : 'Play call audio'}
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
                    isActive
                      ? audioUrl
                        ? 'bg-emerald-400'
                        : 'bg-sky-400'
                      : 'bg-slate-800'
                  }`}
                  style={{ height: `${Math.max(20, heightPct)}%` }}
                />
              );
            })}
          </div>
          <input
            type="range"
            min={0}
            max={actualDuration}
            step={1}
            value={Math.floor(currentSec)}
            onChange={(e) => handleSeek(Number(e.target.value))}
            aria-label="Call recording scrubber"
            className="h-1 w-full cursor-pointer appearance-none rounded-lg bg-slate-800 accent-sky-500"
          />
        </div>

        <div className="flex items-center gap-1.5 shrink-0 text-xs text-slate-400 tabular-nums">
          <span>
            {formatClock(currentSec)} / {formatClock(actualDuration)}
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
          {audioUrl && (
            <a
              href={audioUrl}
              download={`call-recording-${Date.now()}.webm`}
              className="rounded-md p-1 text-emerald-400 hover:bg-emerald-500/15"
              title="Download real recording (.webm)"
              aria-label="Download real recording"
            >
              <Download className="h-4 w-4" />
            </a>
          )}
        </div>
      </div>

      <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-slate-500">
        {audioUrl ? (
          <>
            <Mic className="h-3 w-3 text-emerald-400" />
            <span className="text-emerald-300">Real microphone recording captured in this session.</span>
          </>
        ) : (
          <span>Demo cadence preview synced to transcript timestamps. Record via Call Now → Record Mic or connect telephony in Connect Calls.</span>
        )}
      </p>
    </div>
  );
}
