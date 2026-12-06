/**
 * The field: a 3D view of the ball in flight, inside a ballpark whose sky and
 * weather are tied to a real place.
 *
 * Pitches and batted balls share one coordinate frame (see shared/field.ts), so
 * the pitch and the ball it becomes are drawn as one continuous play rather than
 * two unrelated pictures.
 *
 * Height is the thing a single 2D image loses, so it is encoded three times
 * over: the ball rises in the frame, a shadow tracks it along the ground, and a
 * hairline tether joins the two. That redundancy is what makes a fly ball read
 * as *up* rather than merely *far away*.
 *
 * Canvas rather than SVG because the ball animates every frame; theme colors are
 * read from CSS custom properties so the two themes stay in one place.
 */

import type { ReactNode } from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import type {
  Conditions,
  GameSnapshot,
  Pitch,
  Point3,
  Situation,
} from '@baseball/shared';
import {
  BASES,
  MOUND_CENTER_FT,
  MOUND_RADIUS_FT,
  battedBallPath,
  compassPoint,
  fenceArc,
  hangTime,
  infieldArc,
  isPrecipitating,
  samplePath,
  boardInk,
  shortWeather,
  uvBand,
} from '@baseball/shared';

import { DEFAULT_CAMERA, focalFor, isVisible, makeProjector } from '../lib/projection.js';
import type { Projector } from '../lib/projection.js';
import { audio } from '../lib/sound.js';
import {
  drawLand,
  drawSkyDome,
  drawStars,
  drawSun,
  drawTreeline,
  horizonY,
  skyState,
} from '../lib/scenery.js';
import {
  drawBirds,
  drawBlimp,
  drawClouds,
  drawRiver,
} from '../lib/sky-life.js';
import {
  AWAY_COLOURS,
  HOME_COLOURS,
  drawNameplates,
  drawPlayers,
  fieldedBy,
} from '../lib/players.js';
import type { Nameplate } from '../lib/players.js';
import { OUTCOME_LABEL, outcomeOf } from '../lib/outcome.js';
import { CallFlash } from './CallFlash.js';
import { PitchFlight } from './PitchFlight.js';
import { ZonePanel } from './ZonePanel.js';
import { drawPrecipitation, drawVideoBoard, drawWall } from '../lib/stadium.js';
import type { StadiumPalette } from '../lib/stadium.js';

/*
 * Wide, so the park sits in its surroundings.
 *
 * The focal length comes from the height, so widening the canvas shows more of
 * the field and the country around it without changing the scale of anything —
 * which is exactly what a narrower frame was cropping off at the foul poles.
 */
const ASPECT = 16 / 9;

/**
 * A real pitch reaches the plate in about 0.4s and a fly ball hangs for 4-5s.
 * Played at true speed the pitch is a blink and the fly ball drags, so both are
 * retimed: the pitch is stretched to be followable, the hit compressed to stay
 * responsive. Relative differences within each are preserved.
 */
const PITCH_MS = 850;
const HIT_MS_PER_SECOND = 340;
const HIT_MS_MAX = 1900;

type Phase = 'pitch' | 'hit' | 'done';

interface PlayState {
  pitchId: string;
  phase: Phase;
  startedAt: number;
  pitchPath: Point3[];
  hitPath: Point3[];
  hitMs: number;
  /** Guards against re-triggering a sound if the loop redraws the same frame. */
  soundedContact: boolean;
  soundedLanding: boolean;
  /** Chooses the landing sound: a glove pop rather than a thud on the ground. */
  caughtInAir: boolean;
  /** Drives how hard the contact sounds. */
  exitVelocity: number | null;
}

interface Palette extends StadiumPalette {
  dirt: string;
  line: string;
  fence: string;
  pitchPath: string;
  hitPath: string;
  spray: string;
  ball: string;
  shadow: string;
  darkTheme: boolean;
}

/** Perceived lightness, used only to decide which sky family to draw. */
function isDark(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length < 6) return false;
  const n = Number.parseInt(clean.slice(0, 6), 16);
  if (!Number.isFinite(n)) return false;
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 < 0.4;
}

function readPalette(el: HTMLElement): Palette {
  const s = getComputedStyle(el);
  const v = (name: string, fallback: string) =>
    s.getPropertyValue(name).trim() || fallback;

  const grass = v('--field-grass', '#d7e2d2');
  return {
    sky: v('--field-sky', '#ecefe8'),
    grass,
    dirt: v('--field-dirt', '#e3d3bd'),
    line: v('--field-line', '#ffffff'),
    fence: v('--field-fence', '#b9c4b4'),
    wall: v('--field-wall', '#2f3a34'),
    wallTrim: v('--field-wall-trim', '#4a5a51'),
    board: v('--field-board', '#0d1210'),
    led: v('--field-led', '#ffb02e'),
    ledDim: v('--field-led-dim', '#6b4a12'),
    ledCool: v('--field-led-cool', '#4ec3e0'),
    ledGood: v('--field-led-good', '#5fd07a'),
    ledAlert: v('--field-led-alert', '#ff6b5a'),
    ledBright: v('--field-led-bright', '#fff4de'),
    ink: v('--text-primary', '#0b0b0b'),
    pitchPath: v('--path-pitch', '#2a78d6'),
    hitPath: v('--path-hit', '#eb6834'),
    spray: v('--spray', '#1baf7a'),
    ball: v('--field-ball', '#ffffff'),
    shadow: v('--field-shadow', 'rgba(0,0,0,0.22)'),
    darkTheme: isDark(grass),
  };
}

/** Position along a sampled path at 0..1, linearly interpolated between points. */
function pointAt(path: Point3[], t: number): Point3 | null {
  if (path.length === 0) return null;
  const clamped = Math.min(1, Math.max(0, t));
  const pos = clamped * (path.length - 1);
  const i = Math.floor(pos);
  const a = path[i];
  const b = path[Math.min(path.length - 1, i + 1)];
  if (!a || !b) return null;
  const f = pos - i;
  return {
    x: a.x + (b.x - a.x) * f,
    y: a.y + (b.y - a.y) * f,
    z: a.z + (b.z - a.z) * f,
  };
}

export interface FieldTitle {
  away: string;
  home: string;
  awayScore: number;
  homeScore: number;
}

interface Props {
  pitch: Pitch | null;
  /** Live game state, for placing the players on the field. */
  situation?: Situation | null;
  /** Runs by inning, for the board's line score. */
  linescore?: GameSnapshot['linescore'] | null;
  /** All pitches of the game, for the accumulated spray overlay. */
  pitches: Pitch[];
  soundOn: boolean;
  /**
   * Playback multiplier. Scrubbing fast shortens each animation to match, so
   * the ball keeps up with the shuttle instead of falling behind it.
   */
  speed?: number;
  title?: FieldTitle | null;
  /** Real-world weather and headlines, for the sky and the ribbon board. */
  conditions?: Conditions | null;
  /** Transport controls, rendered under the canvas. */
  children?: ReactNode;
}

export function FieldView({
  pitch,
  situation = null,
  linescore = null,
  pitches,
  soundOn,
  speed = 1,
  title = null,
  conditions = null,
  children,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const playRef = useRef<PlayState | null>(null);
  const rafRef = useRef<number | null>(null);
  const paletteRef = useRef<Palette | null>(null);
  // Matches ASPECT, so a frame drawn before the first resize is already right.
  const sizeRef = useRef({ w: 1173, h: 660 });
  const speedRef = useRef(speed);
  speedRef.current = Math.max(0.2, speed);

  /*
   * The backdrop — sky, sun, stars, land and 260 trees — is expensive to draw
   * and changes only as the sun moves. Rendering it once to an offscreen canvas
   * and blitting that each frame turns a few hundred path fills per frame into
   * a single drawImage. Rebuilt on resize, on theme change, and every 20s, which
   * at a quarter-degree of solar motion per minute is imperceptibly smooth.
   */
  const backdropRef = useRef<HTMLCanvasElement | null>(null);
  const backdropKeyRef = useRef('');

  const [boardOn, setBoardOn] = useState(true);

  /** Landing spots of every batted ball so far — an accumulating spray chart. */
  const sprayPoints = useMemo(
    () =>
      pitches
        .map((p) => p.hit?.landing)
        .filter((l): l is { x: number; y: number } => !!l),
    [pitches],
  );

  /**
   * Board copy. Kept short deliberately: the board is 33 characters wide at this
   * size, and a line that overflows is worse than a line that says less.
   */
  // Just the runs. The team names are lettered at the board's outside edges in
  // each club's own colour, which is both bigger and easier to pick out.
  const score = title ? `${title.awayScore} - ${title.homeScore}` : '';

  const gameLines = useMemo(() => {
    if (!pitch) return [] as string[];
    // Two lines only now that the line score has the middle of the board.
    return [
      `${pitch.half === 'top' ? 'T' : 'B'}${pitch.inning} ${pitch.outs}OUT ${pitch.balls}-${pitch.strikes}`,
      pitch.velocity.start != null
        ? `${(pitch.pitchType?.code ?? '').toUpperCase()} ${pitch.velocity.start.toFixed(1)} MPH`.trim()
        : (pitch.pitchType?.name ?? '').toUpperCase().slice(0, 12),
    ];
  }, [pitch]);

  /*
   * A ticking clock, once a second.
   *
   * At real pace a pitch lands every twenty seconds or so, and a still frame for
   * twenty seconds is indistinguishable from a frozen one. A scoreboard clock is
   * both what a ballpark actually has and unambiguous proof the feed is alive.
   */
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const localTime = useMemo(() => {
    try {
      return new Intl.DateTimeFormat('en-GB', {
        timeZone: conditions?.timezone || 'America/Toronto',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      }).format(new Date(now));
    } catch {
      return '';
    }
  }, [now, conditions]);

  /** When the shown pitch arrived, so the wait between pitches is visible. */
  const arrivedRef = useRef(Date.now());
  useEffect(() => {
    arrivedRef.current = Date.now();
  }, [pitch]);
  const sincePitch = Math.max(0, Math.round((now - arrivedRef.current) / 1000));

  const weatherLines = useMemo(() => {
    const w = conditions?.weather;
    const air = conditions?.air;
    if (!w) return localTime ? [localTime] : ([] as string[]);
    return [
      `${localTime} ${Math.round(w.temperatureC)}C`,
      air?.uvIndex != null
        ? `${shortWeather(w.description)} UV${air.uvIndex.toFixed(0)}`.slice(0, 13)
        : `${shortWeather(w.description)} ${Math.round(w.humidityPct)}%`,
    ];
  }, [conditions, localTime]);

  /** Turns the conditions panel red when something is genuinely worth noticing. */
  const weatherAlert = useMemo(() => {
    const air = conditions?.air;
    const w = conditions?.weather;
    return (
      (air?.usAqi != null && air.usAqi > 100) ||
      (air?.uvIndex != null && air.uvIndex >= 8) ||
      w?.category === 'thunder'
    );
  }, [conditions]);

  /** Team names, inked in a colour that carries on a dark board. */
  const teams = useMemo(() => {
    if (!title) return { away: null, home: null };
    return {
      away: { abbreviation: title.away, ink: boardInk(title.away) },
      home: { abbreviation: title.home, ink: boardInk(title.home) },
    };
  }, [title]);

  /**
   * The inning-by-inning line score — the thing a scoreboard is actually for.
   *
   * Laid out in fixed-width columns so the three rows align under each other.
   * Only the last nine innings are shown: extras would run past the board's
   * thirty-three characters, and the recent innings are the ones being watched.
   */
  const lineScore = useMemo(() => {
    const innings = linescore?.innings ?? [];
    if (innings.length === 0) return null;

    const shown = innings.slice(-9);
    const cell = (v: number | null) =>
      v == null ? '-' : v >= 10 ? '+' : String(v);

    /*
     * Fixed columns, shared by all three rows.
     *
     * Building the header and the team rows with different prefixes is what put
     * the inning digits one character out of line: the header led with three
     * spaces while a row led with a three-character club plus a space.
     */
    const pad2 = (v: string | number) => String(v).padStart(2);
    const inningCells = (values: string[]) => values.map(pad2).join('');
    const totals = (r: number, h: number, e: number) =>
      '  ' + pad2(Math.min(99, r)) + pad2(Math.min(99, h)) + pad2(Math.min(9, e));

    const header =
      '    ' +
      inningCells(shown.map((i) => String(i.num % 10))) +
      '  ' +
      pad2('R') +
      pad2('H') +
      pad2('E');

    const row = (
      abbr: string,
      side: 'home' | 'away',
      t: { runs: number; hits: number; errors: number },
    ) =>
      abbr.padEnd(3).slice(0, 3) +
      ' ' +
      inningCells(shown.map((i) => cell(i[side].runs))) +
      totals(t.runs, t.hits, t.errors);

    return {
      header,
      away: row(title?.away ?? 'AWY', 'away', linescore!.away),
      home: row(title?.home ?? 'HOM', 'home', linescore!.home),
    };
  }, [linescore, title]);

  // Refs so the animation loop reads current values without being rebuilt.
  const scoreRef = useRef('');
  scoreRef.current = boardOn ? score : '';
  const gameRef = useRef<string[]>([]);
  gameRef.current = boardOn ? gameLines : [];
  const weatherRef = useRef<string[]>([]);
  weatherRef.current = boardOn ? weatherLines : [];
  const alertRef = useRef(false);
  alertRef.current = weatherAlert;
  const teamsRef = useRef(teams);
  teamsRef.current = boardOn ? teams : { away: null, home: null };
  const lineScoreRef = useRef(lineScore);
  lineScoreRef.current = boardOn ? lineScore : null;
  const conditionsRef = useRef<Conditions | null>(null);
  conditionsRef.current = conditions;
  const recentRef = useRef<Pitch[]>([]);
  recentRef.current = pitches;
  const pitchRef = useRef<Pitch | null>(null);
  pitchRef.current = pitch;
  const boardRef = useRef(true);
  boardRef.current = boardOn;
  const situationRef = useRef<Situation | null>(null);
  situationRef.current = situation;

  const draw = useCallback(
    (now: number) => {
      const canvas = canvasRef.current;
      const palette = paletteRef.current;
      if (!canvas || !palette) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const { w, h } = sizeRef.current;
      const project = makeProjector(DEFAULT_CAMERA, w, h);
      const focal = focalFor(DEFAULT_CAMERA, h);
      const weather = conditionsRef.current?.weather ?? null;

      // Painted far to near: backdrop, the board, the wall, then the field.
      ctx.clearRect(0, 0, w, h);

      const place = conditionsRef.current;
      const sun = skyState(
        place?.latitude ?? 44.55,
        place?.longitude ?? -77.4,
        new Date(),
      );
      const horizon = horizonY(project);

      const key = [
        w,
        h,
        palette.darkTheme,
        palette.grass,
        Math.round(now / 20_000),
        weather?.category ?? '-',
        Math.round(weather?.cloudCoverPct ?? -1),
      ].join('|');

      if (backdropKeyRef.current !== key || !backdropRef.current) {
        const off = backdropRef.current ?? document.createElement('canvas');
        off.width = w;
        off.height = h;
        const octx = off.getContext('2d');
        if (octx) {
          octx.clearRect(0, 0, w, h);
          const sky = drawSkyDome(octx, w, h, horizon, sun, weather, palette.darkTheme);
          drawStars(octx, w, horizon, sun.stars, now);
          drawSun(octx, project, sun, weather);
          const land = drawLand(octx, w, h, horizon, palette.grass, sun.daylight);
          drawRiver(octx, project, sky.horizon, sun.daylight);
          drawTreeline(octx, project, palette.grass, sun.daylight);
          void land;
          backdropRef.current = off;
          backdropKeyRef.current = key;
        }
      }

      if (backdropRef.current) ctx.drawImage(backdropRef.current, 0, 0, w, h);

      // Live layers: these move every frame, so they sit outside the cache.
      drawClouds(ctx, w, horizon, weather, sun.daylight, now, palette.darkTheme);
      drawBirds(ctx, w, horizon, weather, sun.daylight, now, palette.ink);

      if (boardRef.current) {
        drawVideoBoard(
          ctx,
          project,
          {
            pitch: pitchRef.current,
            recent: recentRef.current,
            score: scoreRef.current,
            gameLines: gameRef.current,
            weatherLines: weatherRef.current,
            weatherAlert: alertRef.current,
            away: teamsRef.current.away,
            home: teamsRef.current.home,
            lineScore: lineScoreRef.current,
          },
          palette,
          focal,
        );
      }
      // In front of the scoreboard rather than behind it — the board fills most
      // of the sky, and an airship that vanishes behind it for the middle of
      // every crossing is barely an airship.
      drawBlimp(
        ctx,
        project,
        focal,
        conditionsRef.current?.air ?? null,
        weather,
        now,
        palette.wallTrim,
        palette.ledBright,
      );

      drawWall(ctx, project, palette);

      drawField(ctx, project, palette);
      drawSpray(ctx, project, sprayPoints, palette);

      const live = situationRef.current;
      let plates: Nameplate[] = [];
      if (live) {
        plates = drawPlayers(ctx, project, focal, {
          situation: live,
          fieldedBy: fieldedBy(pitchRef.current?.hit?.location),
          homeColours: HOME_COLOURS,
          awayColours: AWAY_COLOURS,
        });
      }

      const play = playRef.current;
      if (play) {
        const elapsed = now - play.startedAt;

        const pitchProgress =
          play.phase === 'pitch'
            ? Math.min(1, elapsed / (PITCH_MS / speedRef.current))
            : 1;

        if (play.pitchPath.length > 0) {
          drawTrail(ctx, project, play.pitchPath, pitchProgress, palette.pitchPath, 2.5);
        }

        let hitProgress = 0;
        if (play.phase === 'hit') {
          hitProgress = Math.min(1, elapsed / (play.hitMs / speedRef.current));
        } else if (play.phase === 'done') hitProgress = 1;

        if (play.hitPath.length > 0 && play.phase !== 'pitch') {
          drawTrail(ctx, project, play.hitPath, hitProgress, palette.hitPath, 3);
        }

        let ball: Point3 | null = null;
        if (play.phase === 'pitch') ball = pointAt(play.pitchPath, pitchProgress);
        else if (play.phase === 'hit') ball = pointAt(play.hitPath, hitProgress);
        else if (play.hitPath.length > 0) ball = play.hitPath.at(-1) ?? null;
        else ball = play.pitchPath.at(-1) ?? null;

        if (ball) drawBall(ctx, project, ball, palette);
      }

      // Names last, over the ball and its trail — drawn with the sprites they
      // ended up underneath the flight path, which crossed out whichever name it
      // happened to pass over.
      drawNameplates(ctx, plates, palette.board, palette.ledBright);

      // Precipitation sits between the camera and everything else.
      if (weather && isPrecipitating(weather.category)) {
        drawPrecipitation(
          ctx,
          w,
          h,
          weather.category,
          weather,
          now,
          weather.category === 'snow'
            ? '#ffffff'
            : palette.darkTheme
              ? '#9fb6c9'
              : '#6f8496',
        );
      }
    },
    [sprayPoints],
  );

  /**
   * One persistent loop.
   *
   * The ribbon scrolls and the weather falls whether or not a pitch is in
   * flight, so this does not stop when a play finishes. It does stop when the
   * tab is hidden — there is nobody to animate for, and browsers throttle it
   * anyway.
   */
  const tick = useCallback(
    (now: number) => {
      const play = playRef.current;

      if (play) {
        const elapsed = now - play.startedAt;

        if (play.phase === 'pitch' && elapsed >= PITCH_MS / speedRef.current) {
          if (!play.soundedContact) {
            play.soundedContact = true;
            if (play.hitPath.length > 0) audio.play('crack', contactIntensity(play));
            else audio.play('mitt', 0.55);
          }
          if (play.hitPath.length > 0) {
            play.phase = 'hit';
            play.startedAt = now;
          } else {
            play.phase = 'done';
          }
        } else if (play.phase === 'hit' && elapsed >= play.hitMs / speedRef.current) {
          if (!play.soundedLanding) {
            play.soundedLanding = true;
            // Caught in the air versus reaching the ground sound different.
            audio.play(play.caughtInAir ? 'glove' : 'bounce', 0.5);
          }
          play.phase = 'done';
        }
      }

      draw(now);
      rafRef.current = requestAnimationFrame((t) => tickRef.current(t));
    },
    [draw],
  );

  const tickRef = useRef<(now: number) => void>(() => {});
  tickRef.current = tick;

  // Start a new play whenever the selected pitch changes.
  useEffect(() => {
    if (!pitch) {
      playRef.current = null;
      return;
    }

    const pitchPath = pitch.trajectory
      ? samplePath(pitch.trajectory, {
          steps: 48,
          extensionFt: pitch.velocity.extension,
        })
      : [];

    const landing = pitch.hit?.landing ?? null;
    const hitPath =
      pitch.isInPlay && landing
        ? battedBallPath(
            pitch.hit?.launchAngle ?? null,
            landing,
            pitch.hit?.distance ?? null,
            56,
          )
        : [];

    playRef.current = {
      pitchId: pitch.id,
      phase: 'pitch',
      startedAt: performance.now(),
      pitchPath,
      hitPath,
      hitMs: Math.min(
        HIT_MS_MAX,
        hangTime(pitch.hit?.exitVelocity ?? null, pitch.hit?.launchAngle ?? null) *
          HIT_MS_PER_SECOND,
      ),
      soundedContact: false,
      soundedLanding: false,
      caughtInAir: pitch.hit?.isOut === true && (pitch.hit?.launchAngle ?? 0) > 12,
      exitVelocity: pitch.hit?.exitVelocity ?? null,
    };
  }, [pitch]);

  // The animation loop, paused while the tab is hidden.
  useEffect(() => {
    const start = () => {
      if (rafRef.current === null) {
        rafRef.current = requestAnimationFrame((t) => tickRef.current(t));
      }
    };
    const stop = () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };
    const onVisibility = () =>
      document.visibilityState === 'visible' ? start() : stop();

    start();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      stop();
    };
  }, []);

  // Size, DPI and theme.
  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const resize = () => {
      const available = wrap.clientWidth;
      if (available <= 0) return;

      /*
       * Fit the window, not just the column.
       *
       * Sizing purely from the container's width means a wide or zoomed-out
       * viewport produces a canvas taller than the screen, pushing the rest of
       * the page out of reach — which is exactly the state that is then hard to
       * get back from. Capping against the viewport height keeps the whole view
       * on screen at any zoom level.
       */
      const cap = Math.max(320, Math.min(window.innerHeight * 0.82, 1120));
      let width = available;
      let height = width / ASPECT;
      if (height > cap) {
        height = cap;
        width = height * ASPECT;
      }
      width = Math.round(width);
      height = Math.round(height);

      const dpr = Math.min(2, window.devicePixelRatio || 1);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      // Centre it when the height cap has made it narrower than its column.
      canvas.style.marginInline = 'auto';

      const ctx = canvas.getContext('2d');
      // Draw in CSS pixels; the transform handles the device ratio.
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      sizeRef.current = { w: width, h: height };
      paletteRef.current = readPalette(canvas);
    };

    resize();

    const observer = new ResizeObserver(resize);
    observer.observe(wrap);
    // Zooming changes the viewport without necessarily resizing the container.
    window.addEventListener('resize', resize);

    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onTheme = () => {
      paletteRef.current = readPalette(canvas);
    };
    media.addEventListener('change', onTheme);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', resize);
      media.removeEventListener('change', onTheme);
    };
  }, []);

  useEffect(() => {
    void audio.setEnabled(soundOn);
  }, [soundOn]);

  /*
   * Rain ambience, at a level set by what is actually falling at the ballpark.
   * Drizzle is a whisper; a thunderstorm is the full bed.
   */
  useEffect(() => {
    const w = conditions?.weather;
    // Under a dome you would hear the crowd, not the weather. Retractable roofs
    // are shut when it rains, so they count as closed for this purpose too.
    const openAir = (conditions?.venue?.roof ?? 'open') === 'open';
    if (!soundOn || !w || !openAir || !isPrecipitating(w.category)) {
      audio.setRain(0);
      return;
    }
    const base =
      w.category === 'drizzle' ? 0.3 : w.category === 'thunder' ? 1 : 0.62;
    audio.setRain(Math.min(1, base + w.precipitationMm / 8));
  }, [soundOn, conditions]);

  const replay = () => {
    const play = playRef.current;
    if (!play) return;
    play.phase = 'pitch';
    play.startedAt = performance.now();
    play.soundedContact = false;
    play.soundedLanding = false;
  };

  const weather = conditions?.weather ?? null;

  /**
   * Pitches in the at-bat being shown.
   *
   * A plate appearance is the unit a viewer actually follows — how the pitcher
   * has been working this hitter — and it is short enough to sit in a corner of
   * the field without crowding it.
   */
  const atBat = useMemo(() => {
    if (!pitch) return [];
    return pitches.filter((p) => p.atBatIndex === pitch.atBatIndex);
  }, [pitches, pitch]);

  return (
    <figure className="viz-root chart field-figure">
      <figcaption className="field-caption">
        <div>
          <h3>Field</h3>
          <p className="muted">
            {/* Counts up between pitches, so a twenty-second wait reads as a
                wait rather than as a freeze. */}
            <span className="live-dot" aria-hidden="true" />
            {pitch ? `last pitch ${sincePitch}s ago` : 'waiting for first pitch'}
            {' · '}
            {sprayPoints.length} balls in play
            {weather &&
              ` · ${conditions?.place} ${Math.round(weather.temperatureC)}°C, ${weather.description.toLowerCase()}`}
          </p>
        </div>
        <div className="field-actions">
          <button
            type="button"
            className="ghost-btn"
            aria-pressed={boardOn}
            onClick={() => setBoardOn((on) => !on)}
          >
            Boards
          </button>
          <button type="button" className="ghost-btn" onClick={replay}>
            Replay
          </button>
        </div>
      </figcaption>

      <div className="field-wrap" ref={wrapRef}>
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={
            pitch
              ? `Field view of ${pitch.pitchType?.name ?? 'a pitch'} from ${
                  pitch.pitcher?.name ?? 'the pitcher'
                }`
              : 'Field view'
          }
        />

        {/*
          The instruments sit on the field, not under it. Either side of the
          diamond is empty ground in every camera position we use, and putting
          the zone and the flight there keeps all three in one glance instead of
          making the eye travel down to a rail and back. Below the breakpoint in
          the stylesheet they drop into that rail after all, because at that
          width they would cover the infield.
        */}
        <div className="field-hud hud-left">
          <ZonePanel pitch={pitch} recent={pitches} />
        </div>
        <div className="field-hud hud-right">
          {pitch && <PitchFlight pitch={pitch} compact />}
        </div>

        <CallFlash pitch={pitch} />
      </div>

      {/*
        What is left of the telemetry rail: how this at-bat has gone. The zone
        and the flight moved onto the field above.
      */}
      <div className="telemetry">
        {atBat.length > 0 && (
          <div className="instrument atbat-panel">
            <div className="instrument-head">
              <span className="instrument-title">This at-bat</span>
              <span className="instrument-sub">{pitch?.batter?.name ?? ''}</span>
            </div>
            <ol className="atbat-list">
              {atBat.map((p) => (
                <li key={p.id} className={p.id === pitch?.id ? 'is-current' : undefined}>
                  <span className="ab-num">{p.pitchNumber}</span>
                  <span className={`dot mark-${outcomeOf(p)}`} aria-hidden="true" />
                  <span className="ab-type">{p.pitchType?.code ?? '—'}</span>
                  <span className="ab-velo">
                    {p.velocity.start != null ? p.velocity.start.toFixed(0) : '—'}
                  </span>
                  <span className="ab-call">
                    {p.call?.description ?? OUTCOME_LABEL[outcomeOf(p)]}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>

      {children}

      <ul className="legend">
        <li>
          <span className="swatch swatch-pitch" aria-hidden="true" />
          Pitch
        </li>
        <li>
          <span className="swatch swatch-hit" aria-hidden="true" />
          Batted ball
        </li>
        <li>
          <span className="swatch swatch-spray" aria-hidden="true" />
          Landing spots
        </li>
      </ul>
    </figure>
  );
}

function contactIntensity(play: PlayState): number {
  const ev = play.exitVelocity;
  if (ev == null) return 0.6;
  // Map a realistic exit-velocity range onto the full intensity range.
  return Math.min(1, Math.max(0.15, (ev - 55) / 60));
}

// ---------------------------------------------------------------------------
// Drawing
// ---------------------------------------------------------------------------

/** Trace a ground-level polygon, skipping anything behind the camera. */
function groundPath(
  ctx: CanvasRenderingContext2D,
  project: Projector,
  pts: Array<{ x: number; y: number }>,
): boolean {
  let started = false;
  for (const p of pts) {
    const q = project({ x: p.x, y: p.y, z: 0 });
    if (!isVisible(q)) continue;
    if (started) ctx.lineTo(q.x, q.y);
    else {
      ctx.moveTo(q.x, q.y);
      started = true;
    }
  }
  return started;
}

function drawField(
  ctx: CanvasRenderingContext2D,
  project: Projector,
  palette: Palette,
): void {
  const fence = fenceArc(56);
  const home = { x: 0, y: 0 };

  ctx.beginPath();
  if (groundPath(ctx, project, [home, ...fence, home])) {
    ctx.closePath();
    ctx.fillStyle = palette.grass;
    ctx.fill();
  }

  ctx.beginPath();
  if (groundPath(ctx, project, [home, ...infieldArc(40), home])) {
    ctx.closePath();
    ctx.fillStyle = palette.dirt;
    ctx.fill();
  }

  ctx.strokeStyle = palette.line;
  ctx.lineWidth = 2;
  for (const sign of [-1, 1]) {
    const end = fence[sign < 0 ? 0 : fence.length - 1];
    if (!end) continue;
    ctx.beginPath();
    if (groundPath(ctx, project, [home, end])) ctx.stroke();
  }

  ctx.beginPath();
  if (
    groundPath(ctx, project, [
      BASES.home,
      BASES.first,
      BASES.second,
      BASES.third,
      BASES.home,
    ])
  ) {
    ctx.closePath();
    ctx.strokeStyle = palette.line;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  const moundPts: Array<{ x: number; y: number }> = [];
  for (let i = 0; i <= 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    moundPts.push({
      x: MOUND_RADIUS_FT * Math.cos(a),
      y: MOUND_CENTER_FT + MOUND_RADIUS_FT * Math.sin(a),
    });
  }
  ctx.beginPath();
  if (groundPath(ctx, project, moundPts)) {
    ctx.closePath();
    ctx.fillStyle = palette.dirt;
    ctx.fill();
    ctx.strokeStyle = palette.line;
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  for (const base of [BASES.first, BASES.second, BASES.third, BASES.home]) {
    const q = project({ x: base.x, y: base.y, z: 0 });
    if (!isVisible(q)) continue;
    const size = Math.max(3, (1.25 / q.depth) * 620);
    ctx.fillStyle = palette.line;
    ctx.fillRect(q.x - size / 2, q.y - size / 2, size, size);
  }
}

function drawSpray(
  ctx: CanvasRenderingContext2D,
  project: Projector,
  points: Array<{ x: number; y: number }>,
  palette: Palette,
): void {
  ctx.fillStyle = palette.spray;
  ctx.globalAlpha = 0.6;
  for (const p of points) {
    const q = project({ x: p.x, y: p.y, z: 0 });
    if (!isVisible(q)) continue;
    ctx.beginPath();
    ctx.arc(q.x, q.y, Math.max(2.2, (1.6 / q.depth) * 300), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawTrail(
  ctx: CanvasRenderingContext2D,
  project: Projector,
  path: Point3[],
  progress: number,
  color: string,
  width: number,
): void {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = color;

  ctx.globalAlpha = 0.22;
  ctx.lineWidth = width;
  ctx.beginPath();
  let started = false;
  for (const p of path) {
    const q = project(p);
    if (!isVisible(q)) continue;
    if (started) ctx.lineTo(q.x, q.y);
    else {
      ctx.moveTo(q.x, q.y);
      started = true;
    }
  }
  if (started) ctx.stroke();

  const travelled = Math.max(1, Math.round(progress * (path.length - 1)));
  ctx.globalAlpha = 0.95;
  ctx.beginPath();
  started = false;
  for (let i = 0; i <= travelled; i++) {
    const p = path[i];
    if (!p) continue;
    const q = project(p);
    if (!isVisible(q)) continue;
    if (started) ctx.lineTo(q.x, q.y);
    else {
      ctx.moveTo(q.x, q.y);
      started = true;
    }
  }
  if (started) ctx.stroke();
  ctx.globalAlpha = 1;
}

function drawBall(
  ctx: CanvasRenderingContext2D,
  project: Projector,
  ball: Point3,
  palette: Palette,
): void {
  const air = project(ball);
  const ground = project({ x: ball.x, y: ball.y, z: 0 });
  if (!isVisible(air)) return;

  if (isVisible(ground) && ball.z > 0.5) {
    const spread = Math.min(2.4, 1 + ball.z / 90);
    const radius = Math.max(1.5, (1.1 / ground.depth) * 300);
    ctx.save();
    ctx.globalAlpha = Math.max(0.1, 0.3 - ball.z / 500);
    ctx.fillStyle = palette.shadow;
    ctx.beginPath();
    ctx.ellipse(ground.x, ground.y, radius * spread, radius * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = 0.3;
    ctx.strokeStyle = palette.shadow;
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 3]);
    ctx.beginPath();
    ctx.moveTo(ground.x, ground.y);
    ctx.lineTo(air.x, air.y);
    ctx.stroke();
    ctx.restore();
  }

  const r = Math.max(3.5, (1.5 / air.depth) * 360);
  ctx.beginPath();
  ctx.arc(air.x, air.y, r, 0, Math.PI * 2);
  ctx.fillStyle = palette.ball;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = palette.shadow;
  ctx.stroke();
}
