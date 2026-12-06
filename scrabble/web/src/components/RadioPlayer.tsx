/**
 * Radio player.
 *
 * Two things had to be true before a station list was actually usable, and
 * neither was obvious from the directory listing:
 *
 * 1. **Not every stream is playable by an `<audio>` element.** Progressive
 *    streams — one long response of MP3 or AAC frames — play natively. HLS is a
 *    playlist of segments and needs a library everywhere except Safari.
 *    Directories list both identically, which is why picking a station from a
 *    list would silently hang.
 * 2. **Radio CDNs send no CORS headers.** Measured across the flagship list,
 *    zero of the HLS streams do. A media element does not care, but hls.js
 *    fetches its playlist and segments, and fetch does. So everything is routed
 *    through this server's proxy, which makes it all same-origin.
 *
 * Streams are probed server-side, so the list is ranked by what actually works
 * rather than by what the directory claims.
 */

import { useEffect, useMemo, useRef, useState } from 'react';

export type StreamKind = 'progressive' | 'hls' | 'playlist' | 'unknown';

export interface StreamProbe {
  ok: boolean;
  kind: StreamKind;
  contentType: string | null;
  latencyMs: number | null;
  bytes: number;
  error: string | null;
  checkedAt: string;
}

export interface Station {
  id: string;
  name: string;
  url: string;
  codec: string | null;
  bitrate: number | null;
  homepage: string | null;
  team: string | null;
  callSign: string | null;
  probe: StreamProbe | null;
  score: number;
}

type Status = 'idle' | 'loading' | 'playing' | 'error';

/** Everything is proxied; see the note above on CORS. */
const proxied = (url: string) => `/api/radio/proxy?url=${encodeURIComponent(url)}`;

/** How long to wait for sound before giving up rather than hanging forever. */
const CONNECT_TIMEOUT_MS = 15_000;

interface Props {
  suggestFor?: string | null;
}

export function RadioPlayer({ suggestFor = null }: Props) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  /** hls.js instance, when one is needed. Torn down on every stop. */
  const hlsRef = useRef<{ destroy: () => void } | null>(null);
  const timerRef = useRef<number | null>(null);

  const [stations, setStations] = useState<Station[]>([]);
  const [selected, setSelected] = useState<string>('');
  const [custom, setCustom] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [volume, setVolume] = useState(0.7);
  const [error, setError] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/radio')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: { stations: Station[] }) => {
        if (!cancelled) setStations(d.stations);
      })
      .catch(() => {
        if (!cancelled) setStations([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const working = useMemo(() => stations.filter((s) => s.probe?.ok), [stations]);
  const broken = stations.length - working.length;

  /** The club being watched floats to the top; the rest keep their ranking. */
  const ordered = useMemo(() => {
    const list = showAll ? stations : working;
    if (!suggestFor) return list;
    const key = suggestFor.toUpperCase();
    return [...list].sort((a, b) => (a.team === key ? -1 : b.team === key ? 1 : 0));
  }, [stations, working, showAll, suggestFor]);

  const current = useMemo(
    () => stations.find((s) => s.id === selected) ?? null,
    [stations, selected],
  );

  const url = custom.trim() || current?.url || '';
  const kind: StreamKind = custom.trim()
    ? custom.trim().toLowerCase().includes('.m3u8')
      ? 'hls'
      : 'progressive'
    : (current?.probe?.kind ?? 'unknown');

  useEffect(() => {
    const el = audioRef.current;
    if (el) el.volume = volume;
  }, [volume]);

  const teardown = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = null;
    hlsRef.current?.destroy();
    hlsRef.current = null;
  };

  const stop = () => {
    teardown();
    const el = audioRef.current;
    if (!el) return;
    el.pause();
    el.removeAttribute('src');
    el.load();
    setStatus('idle');
  };

  const play = async () => {
    const el = audioRef.current;
    if (!el || !url) return;

    teardown();
    setError(null);
    setStatus('loading');

    // A stalled stream never fires an error, it simply never plays, so the only
    // way out is a clock.
    timerRef.current = window.setTimeout(() => {
      setStatus((s) => {
        if (s !== 'loading') return s;
        setError('Timed out waiting for audio. The station may be offline.');
        return 'error';
      });
    }, CONNECT_TIMEOUT_MS);

    const src = proxied(url);

    try {
      if (kind === 'hls' && !el.canPlayType('application/vnd.apple.mpegurl')) {
        // Only pulled in when actually needed, so the base bundle is untouched.
        const { default: Hls } = await import('hls.js');
        if (!Hls.isSupported()) throw new Error('HLS is not supported here');

        const hls = new Hls({ enableWorker: true, lowLatencyMode: false });
        hlsRef.current = hls;
        hls.on(Hls.Events.ERROR, (_e, data) => {
          if (!data.fatal) return;
          teardown();
          setStatus('error');
          setError(`Stream error: ${data.details}`);
        });
        hls.loadSource(src);
        hls.attachMedia(el);
        await el.play();
      } else {
        // Reassign every time: a stalled live stream will not resume from a
        // paused element, it has to be reconnected.
        el.src = src;
        el.load();
        await el.play();
      }
    } catch (err) {
      teardown();
      setStatus('error');
      setError(
        err instanceof Error ? `Could not play that stream (${err.message})` : 'Could not play that stream',
      );
    }
  };

  useEffect(() => teardown, []);

  const badge = (s: Station) => {
    if (!s.probe) return '';
    if (!s.probe.ok) return ' — offline';
    if (s.probe.kind === 'hls') return ' — HLS';
    if ((s.probe.latencyMs ?? 0) > 1500) return ' — slow';
    return '';
  };

  return (
    <section className="radio">
      <h3>Radio</h3>
      <p className="muted">
        Club flagship streams usually black out the live game itself — they carry
        pre-game, post-game and studio talk. Paste a stream URL below if you have
        one that carries the play-by-play.
      </p>
      <p className="muted">
        MLB+ carries live audio for all 30 clubs with no blackouts, but it plays
        only through MLB&rsquo;s own authenticated player — there is no stable URL
        to paste here. Run it in a second tab alongside this page; the sounds on
        this page stay off until you turn them on.
      </p>

      <div className="radio-controls">
        <label className="radio-field">
          <span>
            Station
            {stations.length > 0 && (
              <span className="muted">
                {' '}
                — {working.length} of {stations.length} responding
              </span>
            )}
          </span>
          <select
            value={selected}
            onChange={(e) => {
              setSelected(e.target.value);
              setCustom('');
              setError(null);
              if (status === 'playing' || status === 'loading') stop();
            }}
          >
            <option value="">
              {stations.length === 0 ? 'Checking stations…' : 'Choose a station'}
            </option>
            {ordered.map((s) => (
              <option key={s.id} value={s.id}>
                {s.team ? `${s.team} — ` : ''}
                {s.name}
                {badge(s)}
              </option>
            ))}
          </select>
        </label>

        <label className="radio-field">
          <span>Or a stream URL</span>
          <input
            type="url"
            placeholder="https://…"
            value={custom}
            onChange={(e) => {
              setCustom(e.target.value);
              setError(null);
            }}
          />
        </label>
      </div>

      <div className="radio-actions">
        {status === 'playing' ? (
          <button type="button" className="ghost-btn" onClick={stop}>
            ■ Stop
          </button>
        ) : (
          <button
            type="button"
            className="ghost-btn"
            onClick={() => void play()}
            disabled={!url || status === 'loading'}
          >
            {status === 'loading' ? 'Connecting…' : '▶ Listen'}
          </button>
        )}

        <label className="radio-volume">
          <span>Volume</span>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(volume * 100)}
            onChange={(e) => setVolume(Number(e.target.value) / 100)}
          />
        </label>

        {status === 'playing' && (
          <span className="radio-now">
            <span className="live-dot" aria-hidden="true" />
            {current?.name ?? 'Custom stream'}
            {kind === 'hls' && <span className="muted"> · HLS</span>}
          </span>
        )}

        {broken > 0 && (
          <button
            type="button"
            className="ghost-btn shuttle-btn"
            onClick={() => setShowAll((v) => !v)}
          >
            {showAll ? 'Hide' : `Show ${broken} offline`}
          </button>
        )}
      </div>

      {error && <p className="radio-error">{error}</p>}

      <audio
        ref={audioRef}
        preload="none"
        onPlaying={() => {
          if (timerRef.current) window.clearTimeout(timerRef.current);
          timerRef.current = null;
          setStatus('playing');
          setError(null);
        }}
        onStalled={() => setError('The stream stalled — it may recover.')}
        onError={() => {
          if (!audioRef.current?.getAttribute('src')) return;
          teardown();
          setStatus('error');
          setError('The stream stopped or refused the connection.');
        }}
      />
    </section>
  );
}
