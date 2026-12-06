/**
 * Checks that no component calls a hook after it might already have returned.
 *
 * This exists because that bug shipped. Scrabble.tsx grew a `useRef`/`useEffect`
 * block placed next to the code it served, which happened to sit below an
 * `if (!state) { return … }`. The first render took the early exit and ran fewer
 * hooks than the second, so React refused to render anything — as minified error
 * #310, which tells you nothing about where to look.
 *
 * Nothing else in this project would have caught it. It typechecks, it builds,
 * and it only fails on the second render, so even a smoke test of the first one
 * passes. The usual answer is ESLint's react-hooks/rules-of-hooks, which is not
 * configured here; this is that rule narrowed to the single shape that has
 * actually bitten, which keeps it small enough to be obviously right.
 *
 * It looks for exactly that shape: a guard clause at the top level of a
 * component, and a hook call after it. Not a general analysis — a `return` inside
 * a callback, a `catch`, or an effect cleanup is none of its business, and two
 * earlier attempts at something cleverer produced nothing but false positives on
 * effect cleanups and try/catch blocks.
 *
 *   npx tsx packages/web/src/lib/verify-hooks.ts
 */

import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const COMPONENT_DIR = new URL('../components/', import.meta.url).pathname.replace(
  /^\/([A-Za-z]:)/,
  '$1',
);

/** `useState(`, `useRef(`, `useMyOwnThing(` — anything hook-shaped being called. */
const HOOK_CALL = /\buse[A-Z]\w*\s*\(/;

export interface Finding {
  file: string;
  component: string;
  hookLine: number;
  hook: string;
  guardLine: number;
}

/** Net brace movement across a line. */
function delta(line: string): number {
  let n = 0;
  for (const ch of line) {
    if (ch === '{') n += 1;
    else if (ch === '}') n -= 1;
  }
  return n;
}

export function scan(file: string, source: string): Finding[] {
  const lines = source.split('\n');
  const findings: Finding[] = [];

  for (let start = 0; start < lines.length; start++) {
    const header = /^export function ([A-Z]\w*)\s*\(/.exec(lines[start]!);
    if (!header) continue;
    const component = header[1]!;

    let depth = 0;
    let entered = false;
    /** Line of the guard clause that can exit the component, once seen. */
    let guard = -1;

    for (let i = start; i < lines.length; i++) {
      const line = lines[i]!;
      const text = line.trim();
      if (text.startsWith('*') || text.startsWith('//') || text.startsWith('/*')) continue;

      const depthHere = depth;
      depth += delta(line);
      if (!entered && depth > 0) entered = true;
      if (entered && depth <= 0) break;

      // Only the component's own top level is of interest.
      if (depthHere !== 1) continue;

      /*
       * A guard clause: `if (…) {` written directly in the component body, whose
       * block contains a `return`. Also covers the one-liner `if (…) return null;`.
       */
      if (guard === -1 && /^if\s*\(/.test(text)) {
        if (/\breturn\b/.test(text)) {
          guard = i;
        } else if (text.endsWith('{')) {
          // Scan the block for a return, stopping when it closes.
          let inner = depth;
          for (let j = i + 1; j < lines.length && inner > 1; j++) {
            const body = lines[j]!;
            if (/^\s*return\b/.test(body) && inner === 2) {
              guard = i;
              break;
            }
            inner += delta(body);
          }
        }
        continue;
      }

      // A bare top-level `return` ends the component too.
      if (guard === -1 && /^return\b/.test(text)) {
        const after = lines.slice(i + 1);
        const close = after.findIndex((l) => l === '}');
        const tail = close === -1 ? after : after.slice(0, close);
        if (tail.some((l) => l.trim() && !l.trim().startsWith('*'))) guard = i;
        continue;
      }

      if (guard !== -1) {
        const hook = HOOK_CALL.exec(line);
        if (hook) {
          findings.push({
            file,
            component,
            hookLine: i + 1,
            hook: hook[0].replace(/\s*\($/, ''),
            guardLine: guard + 1,
          });
        }
      }
    }
  }

  return findings;
}

// --- self-check, first: a rule that cannot fail is decoration ---------------

let selfFailures = 0;
const selfCheck = (label: string, ok: boolean, detail = ''): void => {
  if (!ok) selfFailures += 1;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail ? ` — ${detail}` : ''}`);
};

/** The exact shape of the bug that shipped. */
const shipped = scan(
  'bad.tsx',
  [
    'export function Bad(props: { x: number | null }) {',
    '  const [a, setA] = useState(0);',
    '  if (!props.x) {',
    '    return null;',
    '  }',
    '  const ref = useRef(a);',
    '  return ref.current;',
    '}',
    '',
  ].join('\n'),
);
selfCheck(
  'catches a hook after a guard clause',
  shipped.length === 1 && shipped[0]!.hook === 'useRef',
  `${shipped.length} found`,
);

/** A one-line guard is the same bug. */
const oneLine = scan(
  'oneline.tsx',
  [
    'export function Terse(props: { x: number | null }) {',
    '  const [a] = useState(0);',
    '  if (!props.x) return null;',
    '  const ref = useRef(a);',
    '  return ref.current;',
    '}',
    '',
  ].join('\n'),
);
selfCheck('catches a one-line guard', oneLine.length === 1, `${oneLine.length} found`);

/** Returns inside callbacks, catches and effect cleanups are not guards. */
const nested = scan(
  'fine.tsx',
  [
    'export function Fine() {',
    '  const label = useMemo(() => {',
    '    try {',
    '      return format();',
    '    } catch {',
    "      return '';",
    '    }',
    '  }, []);',
    '  const ref = useRef(label);',
    '  useEffect(() => {',
    '    const t = setInterval(tick, 1000);',
    '    return () => clearInterval(t);',
    '  }, []);',
    '  return label;',
    '}',
    '',
  ].join('\n'),
);
selfCheck('ignores returns nested in callbacks', nested.length === 0, `${nested.length} found`);

/** A guard is fine once every hook has already run. */
const ordered = scan(
  'guard.tsx',
  [
    'export function Guard(props: { x: number | null }) {',
    '  const [a] = useState(0);',
    '  useEffect(() => {}, []);',
    '  if (!props.x) {',
    '    return null;',
    '  }',
    '  return a;',
    '}',
    '',
  ].join('\n'),
);
selfCheck('allows a guard after the hooks', ordered.length === 0, `${ordered.length} found`);

// --- the real components ----------------------------------------------------

console.log('');
const files = readdirSync(COMPONENT_DIR).filter((f) => f.endsWith('.tsx'));
let hookCalls = 0;
const findings: Finding[] = [];

for (const file of files) {
  const source = readFileSync(join(COMPONENT_DIR, file), 'utf8');
  hookCalls += (source.match(new RegExp(HOOK_CALL.source, 'g')) ?? []).length;
  findings.push(...scan(file, source));
}

for (const f of findings) {
  console.log(
    `FAIL ${f.file}:${f.hookLine} — ${f.component} calls ${f.hook}() after the ` +
      `guard on line ${f.guardLine}`,
  );
}
if (findings.length === 0) {
  console.log(
    `ok   ${files.length} components, ${hookCalls} hook calls, none after a guard`,
  );
}

const failed = findings.length > 0 || selfFailures > 0;
console.log(failed ? '\nhook order is wrong' : '\nhook order is fine');
process.exit(failed ? 1 : 0);
