/**
 * Reports what the station list actually resolves to.
 *
 * The directory says nothing about whether a stream is alive or whether a
 * browser can play it, and both were the reason picking a station used to hang.
 * This asks the server for its probed, ranked list and prints the breakdown.
 *
 *   npx tsx packages/web/src/lib/verify-radio.ts
 */

interface Probe {
  ok: boolean;
  kind: string;
  contentType: string | null;
  latencyMs: number | null;
  error: string | null;
}
interface Station {
  name: string;
  url: string;
  team: string | null;
  callSign: string | null;
  bitrate: number | null;
  probe: Probe | null;
  score: number;
}

const failures: string[] = [];
const check = (ok: boolean, msg: string) => {
  console.log(`  ${ok ? 'ok  ' : 'FAIL'}  ${msg}`);
  if (!ok) failures.push(msg);
};

async function main(): Promise<void> {
  const res = await fetch('http://localhost:8787/api/radio');
  if (!res.ok) throw new Error(`server returned ${res.status}`);
  const { stations } = (await res.json()) as { stations: Station[] };

  console.log(`${stations.length} flagship stations resolved\n`);
  console.log(
    `${'TEAM'.padEnd(5)}${'CALL'.padEnd(7)}${'KIND'.padEnd(13)}${'OK'.padEnd(5)}${'ms'.padStart(6)}   SCORE`,
  );
  for (const s of stations) {
    const p = s.probe;
    console.log(
      `${(s.team ?? '--').padEnd(5)}${(s.callSign ?? '').padEnd(7)}` +
        `${(p?.kind ?? '-').padEnd(13)}${(p?.ok ? 'yes' : 'NO').padEnd(5)}` +
        `${String(p?.latencyMs ?? '-').padStart(6)}   ${s.score.toFixed(0).padStart(5)}` +
        (p?.error ? `   ${p.error}` : ''),
    );
  }

  const alive = stations.filter((s) => s.probe?.ok);
  const progressive = alive.filter((s) => s.probe?.kind === 'progressive');
  const hls = alive.filter((s) => s.probe?.kind === 'hls');

  console.log(
    `\n  ${alive.length}/${stations.length} serving audio — ` +
      `${progressive.length} progressive, ${hls.length} HLS\n`,
  );

  check(stations.length >= 10, `enough stations resolved (${stations.length})`);
  check(alive.length >= 8, `most are actually serving audio (${alive.length})`);
  check(progressive.length >= 5, `several play natively (${progressive.length})`);

  // Ranking must put working streams above broken ones, always.
  const scores = stations.map((s) => s.score);
  check(
    scores.every((v, i) => i === 0 || v <= scores[i - 1]!),
    'the list is sorted best-first',
  );
  const worstAlive = Math.min(...alive.map((s) => s.score));
  const bestDead = Math.max(
    ...stations.filter((s) => !s.probe?.ok).map((s) => s.score),
    -Infinity,
  );
  check(
    !Number.isFinite(bestDead) || worstAlive > bestDead,
    'every working stream outranks every broken one',
  );
  check(
    progressive.every((s) => hls.every((h) => s.score > h.score)),
    'natively-playable streams outrank HLS',
  );

  // The proxy is what makes any of them usable from the page.
  const sample = progressive[0];
  if (sample) {
    const proxy = `http://localhost:8787/api/radio/proxy?url=${encodeURIComponent(sample.url)}`;
    const r = await fetch(proxy, { headers: { range: 'bytes=0-4096' } });
    const buf = await r.arrayBuffer();
    console.log(`  proxy of ${sample.callSign}: HTTP ${r.status}, ${buf.byteLength} bytes`);
    check(r.ok && buf.byteLength > 0, 'the proxy streams audio through');
  }

  for (const blocked of ['http://127.0.0.1:22', 'file:///etc/passwd']) {
    const r = await fetch(
      `http://localhost:8787/api/radio/proxy?url=${encodeURIComponent(blocked)}`,
    );
    check(r.status === 400, `the proxy refuses ${blocked}`);
  }

  if (failures.length) {
    console.error(`\n${failures.length} CHECK(S) FAILED`);
    process.exit(1);
  }
  console.log('\nall radio checks passed');
}

void main().catch((err) => {
  console.error('verify-radio failed:', err);
  process.exit(1);
});
