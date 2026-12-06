/**
 * The visitor log's shapes, shared by the server that keeps it and the /logs page.
 */

/** Where an address is, as the location service described it. Approximate: a city at best. */
export interface VisitorLocation {
  city?: string;
  /** A part of the city, when the service names one. */
  district?: string;
  region?: string;
  country?: string;
  /**
   * The postal area: in Canada the first half of a postal code, like M6G. Often the
   * provider's local hub rather than the house.
   */
  postal?: string;
  /** The centre of the area the address is placed in. Approximate: never a home. */
  lat?: number;
  lon?: number;
  /** The internet provider, and the organisation it names, which can differ. */
  isp?: string;
  org?: string;
  /** Flags the service sets: a phone network, a VPN or proxy, a data centre. */
  mobile?: boolean;
  proxy?: boolean;
  hosting?: boolean;
}

/** Everything seen from one address. */
export interface Visitor {
  ip: string;
  /** On the home network rather than the internet. */
  local: boolean;
  firstSeen: string;
  lastSeen: string;
  /** Every request, polls included. */
  hits: number;
  /** Pages opened (not API calls or files), with how many times. */
  pages: Record<string, number>;
  /** Browser and system, as "Chrome on Windows", or "bot (curl)". */
  devices: string[];
  /** The raw user agents behind those, for anything the summary missed. */
  agents: string[];
  /** Pieces played from here, as "Fox at First table". */
  characters: string[];
  /** The reverse DNS name, null when there is none, absent until looked up. */
  hostname?: string | null;
  /** Null for the home network or a lookup that found nothing; absent until looked up. */
  location?: VisitorLocation | null;
}

export type AccessEventKind =
  | 'first-visit'
  | 'page'
  | 'join'
  | 'leave'
  | 'start'
  | 'reset'
  | 'play'
  | 'pass'
  | 'swap'
  | 'chat'
  | 'skip';

export interface AccessEvent {
  at: string;
  ip: string;
  kind: AccessEventKind;
  detail: string;
}

export interface AccessLogView {
  now: string;
  /** The address the page was opened from, so it can mark "you". */
  you: string;
  /** Most recently seen first. */
  visitors: Visitor[];
  /** Newest first. */
  events: AccessEvent[];
  /** Whether locations are being looked up at all. */
  geo: boolean;
}
