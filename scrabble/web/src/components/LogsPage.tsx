/**
 * The visitor log, at /logs: who is connecting, from where, on what, doing what.
 *
 * Private, and the server enforces it (see access-log.ts): it opens from the home
 * network, and from the internet only with the password set on the server. The
 * password is kept for this tab only, in session storage, and sent in a header.
 *
 * Much of what is shown here comes from strangers: the paths scanners try and the
 * browser names they send are whatever they chose to send. So every value is rendered
 * as text and never as markup, the same rule as the chat.
 */

import { useCallback, useEffect, useState } from 'react';

import type { AccessEvent, AccessLogView, Visitor } from '@baseball/shared';

const PASSWORD_KEY = 'logs-password';

const ago = (iso: string, now: number): string => {
  const s = Math.max(0, Math.round((now - Date.parse(iso)) / 1000));
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
};

const stamp = (iso: string): string =>
  new Date(iso).toLocaleString('en-CA', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

const whereFrom = (v: Visitor): string => {
  if (v.local) return 'Home network';
  if (v.location === undefined) return 'Looking up…';
  if (v.location === null) return 'Unknown';
  const place = [v.location.district, v.location.city, v.location.region, v.location.country].filter(Boolean).join(', ');
  return [place || 'Unknown', v.location.postal ? `postal area ${v.location.postal}` : ''].filter(Boolean).join(' · ');
};

/**
 * A map link to the approximate pin, built only from numbers, so nothing a lookup
 * returned can put anything else into the link. Opens OpenStreetMap at a zoom that
 * shows the whole area rather than a single street, which is as much as the pin means.
 */
function MapPin({ v }: { v: Visitor }) {
  const lat = v.location?.lat;
  const lon = v.location?.lon;
  if (v.local || typeof lat !== 'number' || typeof lon !== 'number' || !Number.isFinite(lat) || !Number.isFinite(lon)) {
    return null;
  }
  const la = lat.toFixed(3);
  const lo = lon.toFixed(3);
  return (
    <a
      className="logs-pin"
      href={`https://www.openstreetmap.org/?mlat=${la}&mlon=${lo}#map=13/${la}/${lo}`}
      target="_blank"
      rel="noreferrer noopener"
      title="The centre of the area this address is placed in, not a home"
    >
      approximate pin
    </a>
  );
}

const networkOf = (v: Visitor): string => {
  if (v.local) return v.hostname ?? '';
  const flags = [v.location?.mobile ? 'mobile' : '', v.location?.proxy ? 'VPN or proxy' : '', v.location?.hosting ? 'data centre' : '']
    .filter(Boolean)
    .join(', ');
  const name = v.location?.isp ?? v.location?.org ?? '';
  return [name, flags ? `(${flags})` : '', v.hostname ?? ''].filter(Boolean).join(' ');
};

const isBot = (v: Visitor): boolean => v.devices.length > 0 && v.devices.every((d) => d.startsWith('bot'));

const LABEL: Record<AccessEvent['kind'], string> = {
  'first-visit': 'New visitor',
  page: 'Opened',
  join: 'Sat down',
  leave: 'Left',
  start: 'Started',
  reset: 'Reset',
  play: 'Played',
  pass: 'Passed',
  swap: 'Swapped',
  chat: 'Chat',
  skip: 'Skipped',
};

export function LogsPage() {
  const [data, setData] = useState<AccessLogView | null>(null);
  const [problem, setProblem] = useState<{ status: number; error: string } | null>(null);
  const [password, setPassword] = useState<string>(() => {
    try {
      return sessionStorage.getItem(PASSWORD_KEY) ?? '';
    } catch {
      return '';
    }
  });
  const [typed, setTyped] = useState('');
  const [hideBots, setHideBots] = useState(true);
  const [now, setNow] = useState(() => Date.now());

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/logs', {
        headers: password ? { 'x-logs-password': password } : {},
        cache: 'no-store',
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        setProblem({ status: res.status, error: body.error ?? 'The logs could not be loaded.' });
        setData(null);
        return;
      }
      setProblem(null);
      setData((await res.json()) as AccessLogView);
      setNow(Date.now());
    } catch {
      setProblem({ status: 0, error: 'Could not reach the server.' });
    }
  }, [password]);

  useEffect(() => {
    document.title = 'Visitor logs';
    void load();
    const timer = window.setInterval(() => void load(), 10_000);
    return () => window.clearInterval(timer);
  }, [load]);

  const unlock = (event: React.FormEvent): void => {
    event.preventDefault();
    try {
      sessionStorage.setItem(PASSWORD_KEY, typed);
    } catch {
      // Without storage it still works for as long as the page is open.
    }
    setPassword(typed);
  };

  const visitors = data ? data.visitors.filter((v) => !(hideBots && isBot(v))) : [];
  const bots = data ? data.visitors.filter(isBot).length : 0;
  const active = data ? data.visitors.filter((v) => now - Date.parse(v.lastSeen) < 60_000).length : 0;
  const today = data ? data.visitors.filter((v) => now - Date.parse(v.lastSeen) < 86_400_000).length : 0;

  return (
    <main className="records logs">
      <header className="records-head">
        <div>
          <h1>Visitor logs</h1>
          <p>
            {data
              ? `${data.visitors.length} addresses on record · ${today} in the last day · ${active} active right now · you are ${data.you}`
              : problem
                ? problem.error
                : 'Loading…'}
          </p>
        </div>
        <a className="records-back" href="/">
          Back to the table
        </a>
      </header>

      {problem?.status === 401 && (
        <form className="logs-form" onSubmit={unlock}>
          <label htmlFor="logs-password">Password</label>
          <input id="logs-password" type="password" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="current-password" />
          <button type="submit">Open</button>
        </form>
      )}

      {data && (
        <>
          <section aria-labelledby="logs-visitors">
            <div className="logs-bar">
              <h2 id="logs-visitors">Addresses</h2>
              <label className="logs-toggle">
                <input type="checkbox" checked={hideBots} onChange={(e) => setHideBots(e.target.checked)} />
                Hide bots and scanners ({bots})
              </label>
            </div>
            <div className="records-scroll">
              <table className="records-table logs-table">
                <thead>
                  <tr>
                    <th scope="col">Last seen</th>
                    <th scope="col">Address</th>
                    <th scope="col">Where</th>
                    <th scope="col">Network</th>
                    <th scope="col">Device</th>
                    <th scope="col">Playing as</th>
                    <th scope="col">Requests</th>
                    <th scope="col">Pages</th>
                    <th scope="col">First seen</th>
                  </tr>
                </thead>
                <tbody>
                  {visitors.map((v) => {
                    const pages = Object.entries(v.pages).sort((a, b) => b[1] - a[1]).slice(0, 3);
                    return (
                      <tr key={v.ip}>
                        <td title={stamp(v.lastSeen)}>{ago(v.lastSeen, now)}</td>
                        <th scope="row">
                          <span className="logs-ip">{v.ip}</span>
                          {v.ip === data.you && <span className="records-won">you</span>}
                        </th>
                        <td className="logs-wrap">
                          {whereFrom(v)} <MapPin v={v} />
                        </td>
                        <td className="logs-wrap">{networkOf(v)}</td>
                        <td className="logs-wrap" title={v.agents.join('\n')}>
                          {v.devices.join(', ')}
                        </td>
                        <td className="logs-wrap">{v.characters.join(', ')}</td>
                        <td>{v.hits}</td>
                        <td className="logs-wrap">{pages.map(([path, n]) => `${path} ×${n}`).join(', ')}</td>
                        <td title={stamp(v.firstSeen)}>{ago(v.firstSeen, now)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {visitors.length === 0 && <p className="records-empty">Nobody yet.</p>}
          </section>

          <section aria-labelledby="logs-events">
            <h2 id="logs-events">What happened</h2>
            <ol className="logs-events">
              {data.events
                .filter((e) => !hideBots || !isBot(data.visitors.find((v) => v.ip === e.ip) ?? ({ devices: [] } as unknown as Visitor)))
                .slice(0, 200)
                .map((e, i) => (
                  <li key={`${e.at}-${i}`}>
                    <span className="logs-when" title={stamp(e.at)}>
                      {ago(e.at, now)}
                    </span>
                    <span className="logs-ip">{e.ip}</span>
                    <span className="logs-kind">{LABEL[e.kind] ?? e.kind}</span>
                    <span className="logs-detail">{e.detail}</span>
                  </li>
                ))}
            </ol>
          </section>

          <p className="records-empty logs-note">
            {data.geo
              ? 'Locations are approximate, looked up once per internet address from ip-api.com. A postal area is often the provider’s local hub, and a pin is the middle of an area, not anybody’s home. Home network addresses are never looked up.'
              : 'Location lookups are turned off on the server.'}{' '}
            Seat tokens and chat text are never recorded.
          </p>
        </>
      )}
    </main>
  );
}
