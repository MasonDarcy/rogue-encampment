import { T as ks, r as U, j as a, d as ws } from "./campfire-BOKAYPht.js";
async function ho(e) {
  const t = await fetch(`${ks}/api/ttc-alerts`, { signal: e });
  if (!t.ok) throw new Error(`tracker answered ${t.status}`);
  return await t.json();
}
const He = (e) => e.header.replace(/^[^:]{1,40}:\s*/, ""), g = (e, t, n) => ({ name: e, x: t, y: n }), _e = [
  {
    id: "1",
    name: "Yonge-University",
    colour: "#f8c300",
    ink: "#2e2618",
    trains: 1,
    stations: [
      g("Vaughan Metropolitan Centre", -7.6, 17.2),
      g("Highway 407", -7.2, 16.2),
      g("Pioneer Village", -6.8, 15.2),
      g("York University", -6.4, 14.2),
      g("Finch West", -6, 13),
      g("Downsview Park", -5.4, 12),
      g("Sheppard West", -5, 11),
      g("Wilson", -4.6, 10),
      g("Yorkdale", -4.2, 9),
      g("Lawrence West", -3.8, 8),
      g("Glencairn", -3.4, 7),
      g("Cedarvale", -3, 6),
      g("St Clair West", -2.6, 4),
      g("Dupont", -2.3, 2),
      g("Spadina", -2, 0),
      g("St George", -1, 0),
      g("Museum", -1, -1),
      g("Queen's Park", -1, -2),
      g("St Patrick", -1, -3),
      g("Osgoode", -1, -4),
      g("St Andrew", -1, -5),
      g("Union", 0, -6),
      g("King", 1, -5),
      g("Queen", 1, -4),
      g("TMU", 1, -3),
      g("College", 1, -2),
      g("Wellesley", 1, -1),
      g("Bloor-Yonge", 1, 0),
      g("Rosedale", 1, 1.5),
      g("Summerhill", 1, 2.8),
      g("St Clair", 1, 4),
      g("Davisville", 1, 5),
      g("Eglinton", 1, 6),
      g("Lawrence", 1, 7.6),
      g("York Mills", 1, 8.8),
      g("Sheppard-Yonge", 1, 10),
      g("North York Centre", 1, 11),
      g("Finch", 1, 12)
    ]
  },
  {
    id: "2",
    name: "Bloor-Danforth",
    colour: "#00923f",
    ink: "#ffffff",
    trains: 1,
    stations: [
      g("Kipling", -16, 0),
      g("Islington", -15, 0),
      g("Royal York", -14, 0),
      g("Old Mill", -13, 0),
      g("Jane", -12, 0),
      g("Runnymede", -11, 0),
      g("High Park", -10, 0),
      g("Keele", -9, 0),
      g("Dundas West", -8, 0),
      g("Lansdowne", -7, 0),
      g("Dufferin", -6, 0),
      g("Ossington", -5, 0),
      g("Christie", -4, 0),
      g("Bathurst", -3, 0),
      g("Spadina", -2, 0),
      g("St George", -1, 0),
      g("Bay", 0, 0),
      g("Bloor-Yonge", 1, 0),
      g("Sherbourne", 2, 0),
      g("Castle Frank", 3, 0),
      g("Broadview", 4.2, 0),
      g("Chester", 5.2, 0),
      g("Pape", 6.2, 0),
      g("Donlands", 7.2, 0),
      g("Greenwood", 8.2, 0),
      g("Coxwell", 9.2, 0),
      g("Woodbine", 10.2, 0),
      g("Main Street", 11.2, 0),
      g("Victoria Park", 12.2, 0.3),
      g("Warden", 13.2, 0.8),
      g("Kennedy", 14, 1.6)
    ]
  },
  {
    id: "4",
    name: "Sheppard",
    colour: "#a21a68",
    ink: "#ffffff",
    trains: 1,
    stations: [g("Sheppard-Yonge", 1, 10), g("Bayview", 2.5, 10), g("Bessarion", 3.6, 10), g("Leslie", 4.6, 10), g("Don Mills", 6, 10)]
  },
  {
    id: "5",
    name: "Eglinton",
    colour: "#f37021",
    ink: "#ffffff",
    trains: 1,
    stations: [
      g("Mount Dennis", -9, 6.6),
      g("Keelesdale", -8, 6.4),
      g("Caledonia", -7, 6.2),
      g("Fairbank", -5.7, 6),
      g("Oakwood", -4.4, 6),
      g("Cedarvale", -3, 6),
      g("Forest Hill", -2, 6),
      g("Chaplin", -1, 6),
      g("Avenue", 0, 6),
      g("Eglinton", 1, 6),
      g("Mount Pleasant", 2, 6),
      g("Leaside", 3, 6),
      g("Laird", 4, 6),
      g("Sunnybrook Park", 5, 6),
      g("Don Valley", 6, 6),
      g("Aga Khan Park & Museum", 7, 6),
      g("Wynford", 8, 6),
      g("Sloane", 9, 5.6),
      g("O'Connor", 10, 5.2),
      g("Pharmacy", 11, 4.8),
      g("Hakimi Lebovic", 12, 4.4),
      g("Golden Mile", 12.8, 4),
      g("Birchmount", 13.4, 3.3),
      g("Ionview", 13.8, 2.4),
      g("Kennedy", 14, 1.6)
    ]
  },
  {
    id: "6",
    name: "Finch West",
    colour: "#969594",
    ink: "#ffffff",
    trains: 1,
    stations: [
      g("Humber College", -19.6, 14),
      g("Westmore", -18.8, 13.4),
      g("Martin Grove", -18, 13),
      g("Albion", -17.2, 13),
      g("Stevenson", -16.4, 13),
      g("Mount Olive", -15.6, 13),
      g("Rowntree Mills", -14.8, 13),
      g("Pearldale", -14, 13),
      g("Duncanwoods", -13.2, 13),
      g("Milvan-Rumike", -12.4, 13),
      g("Emery", -11.6, 13),
      g("Signet-Arrow", -10.8, 13),
      g("Norfinch-Oakdale", -10, 13),
      g("Jane and Finch", -9.2, 13),
      g("Driftwood", -8.4, 13),
      g("Tobermory", -7.6, 13),
      g("Sentinel", -6.8, 13),
      g("Finch West", -6, 13)
    ]
  }
], vs = {
  vaughan: "vaughan metropolitan centre",
  vmc: "vaughan metropolitan centre",
  "eglinton west": "cedarvale",
  "toronto metropolitan university": "tmu",
  dundas: "tmu",
  sheppard: "sheppard-yonge",
  "sheppard yonge": "sheppard-yonge",
  "bloor yonge": "bloor-yonge",
  "science centre": "don valley",
  "aga khan park and museum": "aga khan park & museum",
  "jane & finch": "jane and finch",
  "milvan rumike": "milvan-rumike",
  "signet arrow": "signet-arrow",
  "norfinch oakdale": "norfinch-oakdale",
  "mount olive (kipling)": "mount olive",
  "rowntree mills (islington)": "rowntree mills",
  "emery (weston)": "emery"
};
function Wt(e) {
  const t = e.toLowerCase().replace(/[.'’]/g, "").replace(/ stations?$/, "").replace(/\s+/g, " ").trim();
  return vs[t] ?? t;
}
function tr(e, t) {
  if (!t) return -1;
  const n = Wt(t);
  return e.stations.findIndex((r) => Wt(r.name) === n);
}
function Ss() {
  const e = /* @__PURE__ */ new Map();
  for (const t of _e)
    for (const n of t.stations) {
      const r = e.get(n.name);
      r ? r.lines.push(t.id) : e.set(n.name, { ...n, lines: [t.id] });
    }
  return [...e.values()];
}
const js = /move slower than usual/i, Ms = /* @__PURE__ */ new Set(["Subway", "LRT", "Light Rail"]), Cs = (e, t) => (!e.start || Date.parse(e.start) <= t + 6e4) && (!e.end || Date.parse(e.end) > t), Es = /\bno (?:subway |train |lrt )?service\b/i, bs = /\bnightly\b|\bevery night\b|\beach night\b/i, Ls = /\bthis weekend\b|\bSaturday and Sunday\b|\ball weekend\b/i, Ts = /\b(?:starting|beginning|from)\s+(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*([ap])\.?\s?m\b/i;
function Rs(e) {
  if (e.effect === "NO_SERVICE" || !Es.test(e.header)) return null;
  if (bs.test(e.header)) {
    const t = Ts.exec(e.header);
    if (!t) return null;
    const n = Number(t[1]) % 12 + (t[3].toLowerCase() === "p" ? 12 : 0), r = Number(t[2] ?? 0);
    return { nightly: { from: n * 60 + r, text: `${t[1]}:${t[2] ?? "00"} ${t[3].toLowerCase()}.m.` } };
  }
  return Ls.test(e.header) ? { weekend: !0 } : null;
}
function Fs(e) {
  const t = new Intl.DateTimeFormat("en-CA", { hour: "numeric", minute: "numeric", weekday: "short", hourCycle: "h23", timeZone: "America/Toronto" }).formatToParts(new Date(e)), n = (s) => {
    var o;
    return ((o = t.find((l) => l.type === s)) == null ? void 0 : o.value) ?? "";
  }, r = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(n("weekday").slice(0, 3));
  return { min: Number(n("hour")) * 60 + Number(n("minute")), dow: r };
}
function Ns(e, t) {
  const { min: n, dow: r } = Fs(t);
  if ("weekend" in e)
    return { closed: r === 6 || r === 0 || r === 1 && n < 120, soon: "Closed this weekend" };
  const s = (r === 0 ? 8 : 6) * 60, { from: o, text: l } = e.nightly;
  return { closed: o > s ? n >= o || n < s : n >= o && n < s, soon: `Closes ${l} tonight` };
}
function Ds(e) {
  return e.effect === "NO_EFFECT" ? "clear" : js.test(e.header) ? "slow" : e.effect === "NO_SERVICE" ? "closed" : e.effect === "REDUCED_SERVICE" || e.effect === "MODIFIED_SERVICE" ? "notice" : "delay";
}
const Is = (e) => Ms.has(e.type ?? "") || /^Line [1-6]\b/i.test(e.header);
function po(e, t = Date.now()) {
  const n = e.alerts.filter((u) => Cs(u, t)), r = [], s = {};
  for (const u of n) {
    if (u.kind !== "route" || !Is(u)) continue;
    const c = Rs(u), f = c ? Ns(c, t) : null;
    for (const h of _e) {
      if (!u.routes.includes(h.id)) continue;
      const x = h.stations.length - 1;
      let y = tr(h, u.stopStart ?? u.stopEnd), m = tr(h, u.stopEnd ?? u.stopStart);
      !u.stopStart && !u.stopEnd && (y = 0, m = x), (y < 0 || m < 0) && (y = 0, m = x);
      const C = f != null && f.closed ? "closed" : Ds(u);
      f && !f.closed && (s[h.id] = f.soon), r.push({ line: h.id, from: Math.min(y, m), to: Math.max(y, m), kind: C, alert: u });
    }
  }
  const o = new Map(_e.flatMap((u) => u.stations).map((u) => [Wt(u.name), u.name])), l = [];
  for (const u of n) {
    if (u.kind !== "access") continue;
    const c = o.get(Wt(u.header.split(":")[0]));
    c && l.push({ station: c, what: u.type ?? "", alert: u });
  }
  const i = {};
  for (const u of _e) {
    const c = r.filter((h) => h.line === u.id), f = (h) => h.from === 0 && h.to === u.stations.length - 1;
    i[u.id] = c.some((h) => h.kind === "closed" && f(h)) ? "closed" : c.some((h) => h.kind === "closed") ? "part" : c.some((h) => h.kind === "delay") ? "delay" : c.some((h) => h.kind === "slow") ? "slow" : "normal";
  }
  return { stretches: r, outages: l, state: i, soon: s };
}
var ot = {};
/**
 * @license React
 * react-dom-server-legacy.browser.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var xo = U;
function W(e) {
  for (var t = "https://reactjs.org/docs/error-decoder.html?invariant=" + e, n = 1; n < arguments.length; n++) t += "&args[]=" + encodeURIComponent(arguments[n]);
  return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
}
var we = Object.prototype.hasOwnProperty, _s = /^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/, nr = {}, rr = {};
function yo(e) {
  return we.call(rr, e) ? !0 : we.call(nr, e) ? !1 : _s.test(e) ? rr[e] = !0 : (nr[e] = !0, !1);
}
function me(e, t, n, r, s, o, l) {
  this.acceptsBooleans = t === 2 || t === 3 || t === 4, this.attributeName = r, this.attributeNamespace = s, this.mustUseProperty = n, this.propertyName = e, this.type = t, this.sanitizeURL = o, this.removeEmptyString = l;
}
var de = {};
"children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(e) {
  de[e] = new me(e, 0, !1, e, null, !1, !1);
});
[["acceptCharset", "accept-charset"], ["className", "class"], ["htmlFor", "for"], ["httpEquiv", "http-equiv"]].forEach(function(e) {
  var t = e[0];
  de[t] = new me(t, 1, !1, e[1], null, !1, !1);
});
["contentEditable", "draggable", "spellCheck", "value"].forEach(function(e) {
  de[e] = new me(e, 2, !1, e.toLowerCase(), null, !1, !1);
});
["autoReverse", "externalResourcesRequired", "focusable", "preserveAlpha"].forEach(function(e) {
  de[e] = new me(e, 2, !1, e, null, !1, !1);
});
"allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(e) {
  de[e] = new me(e, 3, !1, e.toLowerCase(), null, !1, !1);
});
["checked", "multiple", "muted", "selected"].forEach(function(e) {
  de[e] = new me(e, 3, !0, e, null, !1, !1);
});
["capture", "download"].forEach(function(e) {
  de[e] = new me(e, 4, !1, e, null, !1, !1);
});
["cols", "rows", "size", "span"].forEach(function(e) {
  de[e] = new me(e, 6, !1, e, null, !1, !1);
});
["rowSpan", "start"].forEach(function(e) {
  de[e] = new me(e, 5, !1, e.toLowerCase(), null, !1, !1);
});
var Rn = /[\-:]([a-z])/g;
function Fn(e) {
  return e[1].toUpperCase();
}
"accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(e) {
  var t = e.replace(
    Rn,
    Fn
  );
  de[t] = new me(t, 1, !1, e, null, !1, !1);
});
"xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(e) {
  var t = e.replace(Rn, Fn);
  de[t] = new me(t, 1, !1, e, "http://www.w3.org/1999/xlink", !1, !1);
});
["xml:base", "xml:lang", "xml:space"].forEach(function(e) {
  var t = e.replace(Rn, Fn);
  de[t] = new me(t, 1, !1, e, "http://www.w3.org/XML/1998/namespace", !1, !1);
});
["tabIndex", "crossOrigin"].forEach(function(e) {
  de[e] = new me(e, 1, !1, e.toLowerCase(), null, !1, !1);
});
de.xlinkHref = new me("xlinkHref", 1, !1, "xlink:href", "http://www.w3.org/1999/xlink", !0, !1);
["src", "href", "action", "formAction"].forEach(function(e) {
  de[e] = new me(e, 1, !1, e.toLowerCase(), null, !0, !0);
});
var Et = {
  animationIterationCount: !0,
  aspectRatio: !0,
  borderImageOutset: !0,
  borderImageSlice: !0,
  borderImageWidth: !0,
  boxFlex: !0,
  boxFlexGroup: !0,
  boxOrdinalGroup: !0,
  columnCount: !0,
  columns: !0,
  flex: !0,
  flexGrow: !0,
  flexPositive: !0,
  flexShrink: !0,
  flexNegative: !0,
  flexOrder: !0,
  gridArea: !0,
  gridRow: !0,
  gridRowEnd: !0,
  gridRowSpan: !0,
  gridRowStart: !0,
  gridColumn: !0,
  gridColumnEnd: !0,
  gridColumnSpan: !0,
  gridColumnStart: !0,
  fontWeight: !0,
  lineClamp: !0,
  lineHeight: !0,
  opacity: !0,
  order: !0,
  orphans: !0,
  tabSize: !0,
  widows: !0,
  zIndex: !0,
  zoom: !0,
  fillOpacity: !0,
  floodOpacity: !0,
  stopOpacity: !0,
  strokeDasharray: !0,
  strokeDashoffset: !0,
  strokeMiterlimit: !0,
  strokeOpacity: !0,
  strokeWidth: !0
}, As = ["Webkit", "ms", "Moz", "O"];
Object.keys(Et).forEach(function(e) {
  As.forEach(function(t) {
    t = t + e.charAt(0).toUpperCase() + e.substring(1), Et[t] = Et[e];
  });
});
var Bs = /["'&<>]/;
function ye(e) {
  if (typeof e == "boolean" || typeof e == "number") return "" + e;
  e = "" + e;
  var t = Bs.exec(e);
  if (t) {
    var n = "", r, s = 0;
    for (r = t.index; r < e.length; r++) {
      switch (e.charCodeAt(r)) {
        case 34:
          t = "&quot;";
          break;
        case 38:
          t = "&amp;";
          break;
        case 39:
          t = "&#x27;";
          break;
        case 60:
          t = "&lt;";
          break;
        case 62:
          t = "&gt;";
          break;
        default:
          continue;
      }
      s !== r && (n += e.substring(s, r)), s = r + 1, n += t;
    }
    e = s !== r ? n + e.substring(s, r) : n;
  }
  return e;
}
var Ws = /([A-Z])/g, zs = /^ms-/, kn = Array.isArray;
function We(e, t) {
  return { insertionMode: e, selectedValue: t };
}
function Os(e, t, n) {
  switch (t) {
    case "select":
      return We(1, n.value != null ? n.value : n.defaultValue);
    case "svg":
      return We(2, null);
    case "math":
      return We(3, null);
    case "foreignObject":
      return We(1, null);
    case "table":
      return We(4, null);
    case "thead":
    case "tbody":
    case "tfoot":
      return We(5, null);
    case "colgroup":
      return We(7, null);
    case "tr":
      return We(6, null);
  }
  return 4 <= e.insertionMode || e.insertionMode === 0 ? We(1, null) : e;
}
var or = /* @__PURE__ */ new Map();
function mo(e, t, n) {
  if (typeof n != "object") throw Error(W(62));
  t = !0;
  for (var r in n) if (we.call(n, r)) {
    var s = n[r];
    if (s != null && typeof s != "boolean" && s !== "") {
      if (r.indexOf("--") === 0) {
        var o = ye(r);
        s = ye(("" + s).trim());
      } else {
        o = r;
        var l = or.get(o);
        l !== void 0 || (l = ye(o.replace(Ws, "-$1").toLowerCase().replace(zs, "-ms-")), or.set(o, l)), o = l, s = typeof s == "number" ? s === 0 || we.call(Et, r) ? "" + s : s + "px" : ye(("" + s).trim());
      }
      t ? (t = !1, e.push(' style="', o, ":", s)) : e.push(";", o, ":", s);
    }
  }
  t || e.push('"');
}
function Se(e, t, n, r) {
  switch (n) {
    case "style":
      mo(e, t, r);
      return;
    case "defaultValue":
    case "defaultChecked":
    case "innerHTML":
    case "suppressContentEditableWarning":
    case "suppressHydrationWarning":
      return;
  }
  if (!(2 < n.length) || n[0] !== "o" && n[0] !== "O" || n[1] !== "n" && n[1] !== "N") {
    if (t = de.hasOwnProperty(n) ? de[n] : null, t !== null) {
      switch (typeof r) {
        case "function":
        case "symbol":
          return;
        case "boolean":
          if (!t.acceptsBooleans) return;
      }
      switch (n = t.attributeName, t.type) {
        case 3:
          r && e.push(" ", n, '=""');
          break;
        case 4:
          r === !0 ? e.push(" ", n, '=""') : r !== !1 && e.push(" ", n, '="', ye(r), '"');
          break;
        case 5:
          isNaN(r) || e.push(" ", n, '="', ye(r), '"');
          break;
        case 6:
          !isNaN(r) && 1 <= r && e.push(" ", n, '="', ye(r), '"');
          break;
        default:
          t.sanitizeURL && (r = "" + r), e.push(" ", n, '="', ye(r), '"');
      }
    } else if (yo(n)) {
      switch (typeof r) {
        case "function":
        case "symbol":
          return;
        case "boolean":
          if (t = n.toLowerCase().slice(0, 5), t !== "data-" && t !== "aria-") return;
      }
      e.push(" ", n, '="', ye(r), '"');
    }
  }
}
function bt(e, t, n) {
  if (t != null) {
    if (n != null) throw Error(W(60));
    if (typeof t != "object" || !("__html" in t)) throw Error(W(61));
    t = t.__html, t != null && e.push("" + t);
  }
}
function Vs(e) {
  var t = "";
  return xo.Children.forEach(e, function(n) {
    n != null && (t += n);
  }), t;
}
function sn(e, t, n, r) {
  e.push(Fe(n));
  var s = n = null, o;
  for (o in t) if (we.call(t, o)) {
    var l = t[o];
    if (l != null) switch (o) {
      case "children":
        n = l;
        break;
      case "dangerouslySetInnerHTML":
        s = l;
        break;
      default:
        Se(e, r, o, l);
    }
  }
  return e.push(">"), bt(e, s, n), typeof n == "string" ? (e.push(ye(n)), null) : n;
}
var Hs = /^[a-zA-Z][a-zA-Z:_\.\-\d]*$/, sr = /* @__PURE__ */ new Map();
function Fe(e) {
  var t = sr.get(e);
  if (t === void 0) {
    if (!Hs.test(e)) throw Error(W(65, e));
    t = "<" + e, sr.set(e, t);
  }
  return t;
}
function Ps(e, t, n, r, s) {
  switch (t) {
    case "select":
      e.push(Fe("select"));
      var o = null, l = null;
      for (f in n) if (we.call(n, f)) {
        var i = n[f];
        if (i != null) switch (f) {
          case "children":
            o = i;
            break;
          case "dangerouslySetInnerHTML":
            l = i;
            break;
          case "defaultValue":
          case "value":
            break;
          default:
            Se(e, r, f, i);
        }
      }
      return e.push(">"), bt(e, l, o), o;
    case "option":
      l = s.selectedValue, e.push(Fe("option"));
      var u = i = null, c = null, f = null;
      for (o in n) if (we.call(n, o)) {
        var h = n[o];
        if (h != null) switch (o) {
          case "children":
            i = h;
            break;
          case "selected":
            c = h;
            break;
          case "dangerouslySetInnerHTML":
            f = h;
            break;
          case "value":
            u = h;
          default:
            Se(e, r, o, h);
        }
      }
      if (l != null) if (n = u !== null ? "" + u : Vs(i), kn(l)) {
        for (r = 0; r < l.length; r++)
          if ("" + l[r] === n) {
            e.push(' selected=""');
            break;
          }
      } else "" + l === n && e.push(' selected=""');
      else c && e.push(' selected=""');
      return e.push(">"), bt(e, f, i), i;
    case "textarea":
      e.push(Fe("textarea")), f = l = o = null;
      for (i in n) if (we.call(n, i) && (u = n[i], u != null)) switch (i) {
        case "children":
          f = u;
          break;
        case "value":
          o = u;
          break;
        case "defaultValue":
          l = u;
          break;
        case "dangerouslySetInnerHTML":
          throw Error(W(91));
        default:
          Se(
            e,
            r,
            i,
            u
          );
      }
      if (o === null && l !== null && (o = l), e.push(">"), f != null) {
        if (o != null) throw Error(W(92));
        if (kn(f) && 1 < f.length) throw Error(W(93));
        o = "" + f;
      }
      return typeof o == "string" && o[0] === `
` && e.push(`
`), o !== null && e.push(ye("" + o)), null;
    case "input":
      e.push(Fe("input")), u = f = i = o = null;
      for (l in n) if (we.call(n, l) && (c = n[l], c != null)) switch (l) {
        case "children":
        case "dangerouslySetInnerHTML":
          throw Error(W(399, "input"));
        case "defaultChecked":
          u = c;
          break;
        case "defaultValue":
          i = c;
          break;
        case "checked":
          f = c;
          break;
        case "value":
          o = c;
          break;
        default:
          Se(e, r, l, c);
      }
      return f !== null ? Se(e, r, "checked", f) : u !== null && Se(e, r, "checked", u), o !== null ? Se(e, r, "value", o) : i !== null && Se(e, r, "value", i), e.push("/>"), null;
    case "menuitem":
      e.push(Fe("menuitem"));
      for (var x in n) if (we.call(n, x) && (o = n[x], o != null)) switch (x) {
        case "children":
        case "dangerouslySetInnerHTML":
          throw Error(W(400));
        default:
          Se(e, r, x, o);
      }
      return e.push(">"), null;
    case "title":
      e.push(Fe("title")), o = null;
      for (h in n) if (we.call(n, h) && (l = n[h], l != null)) switch (h) {
        case "children":
          o = l;
          break;
        case "dangerouslySetInnerHTML":
          throw Error(W(434));
        default:
          Se(e, r, h, l);
      }
      return e.push(">"), o;
    case "listing":
    case "pre":
      e.push(Fe(t)), l = o = null;
      for (u in n) if (we.call(n, u) && (i = n[u], i != null)) switch (u) {
        case "children":
          o = i;
          break;
        case "dangerouslySetInnerHTML":
          l = i;
          break;
        default:
          Se(e, r, u, i);
      }
      if (e.push(">"), l != null) {
        if (o != null) throw Error(W(60));
        if (typeof l != "object" || !("__html" in l)) throw Error(W(61));
        n = l.__html, n != null && (typeof n == "string" && 0 < n.length && n[0] === `
` ? e.push(`
`, n) : e.push("" + n));
      }
      return typeof o == "string" && o[0] === `
` && e.push(`
`), o;
    case "area":
    case "base":
    case "br":
    case "col":
    case "embed":
    case "hr":
    case "img":
    case "keygen":
    case "link":
    case "meta":
    case "param":
    case "source":
    case "track":
    case "wbr":
      e.push(Fe(t));
      for (var y in n) if (we.call(n, y) && (o = n[y], o != null)) switch (y) {
        case "children":
        case "dangerouslySetInnerHTML":
          throw Error(W(399, t));
        default:
          Se(e, r, y, o);
      }
      return e.push("/>"), null;
    case "annotation-xml":
    case "color-profile":
    case "font-face":
    case "font-face-src":
    case "font-face-uri":
    case "font-face-format":
    case "font-face-name":
    case "missing-glyph":
      return sn(
        e,
        n,
        t,
        r
      );
    case "html":
      return s.insertionMode === 0 && e.push("<!DOCTYPE html>"), sn(e, n, t, r);
    default:
      if (t.indexOf("-") === -1 && typeof n.is != "string") return sn(e, n, t, r);
      e.push(Fe(t)), l = o = null;
      for (c in n) if (we.call(n, c) && (i = n[c], i != null)) switch (c) {
        case "children":
          o = i;
          break;
        case "dangerouslySetInnerHTML":
          l = i;
          break;
        case "style":
          mo(e, r, i);
          break;
        case "suppressContentEditableWarning":
        case "suppressHydrationWarning":
          break;
        default:
          yo(c) && typeof i != "function" && typeof i != "symbol" && e.push(" ", c, '="', ye(i), '"');
      }
      return e.push(">"), bt(e, l, o), o;
  }
}
function lr(e, t, n) {
  if (e.push('<!--$?--><template id="'), n === null) throw Error(W(395));
  return e.push(n), e.push('"></template>');
}
function Zs(e, t, n, r) {
  switch (n.insertionMode) {
    case 0:
    case 1:
      return e.push('<div hidden id="'), e.push(t.segmentPrefix), t = r.toString(16), e.push(t), e.push('">');
    case 2:
      return e.push('<svg aria-hidden="true" style="display:none" id="'), e.push(t.segmentPrefix), t = r.toString(16), e.push(t), e.push('">');
    case 3:
      return e.push('<math aria-hidden="true" style="display:none" id="'), e.push(t.segmentPrefix), t = r.toString(16), e.push(t), e.push('">');
    case 4:
      return e.push('<table hidden id="'), e.push(t.segmentPrefix), t = r.toString(16), e.push(t), e.push('">');
    case 5:
      return e.push('<table hidden><tbody id="'), e.push(t.segmentPrefix), t = r.toString(16), e.push(t), e.push('">');
    case 6:
      return e.push('<table hidden><tr id="'), e.push(t.segmentPrefix), t = r.toString(16), e.push(t), e.push('">');
    case 7:
      return e.push('<table hidden><colgroup id="'), e.push(t.segmentPrefix), t = r.toString(16), e.push(t), e.push('">');
    default:
      throw Error(W(397));
  }
}
function Us(e, t) {
  switch (t.insertionMode) {
    case 0:
    case 1:
      return e.push("</div>");
    case 2:
      return e.push("</svg>");
    case 3:
      return e.push("</math>");
    case 4:
      return e.push("</table>");
    case 5:
      return e.push("</tbody></table>");
    case 6:
      return e.push("</tr></table>");
    case 7:
      return e.push("</colgroup></table>");
    default:
      throw Error(W(397));
  }
}
var Qs = /[<\u2028\u2029]/g;
function ln(e) {
  return JSON.stringify(e).replace(Qs, function(t) {
    switch (t) {
      case "<":
        return "\\u003c";
      case "\u2028":
        return "\\u2028";
      case "\u2029":
        return "\\u2029";
      default:
        throw Error("escapeJSStringsForInstructionScripts encountered a match it does not know how to replace. this means the match regex and the replacement characters are no longer in sync. This is a bug in React");
    }
  });
}
function Ys(e, t) {
  return t = t === void 0 ? "" : t, { bootstrapChunks: [], startInlineScript: "<script>", placeholderPrefix: t + "P:", segmentPrefix: t + "S:", boundaryPrefix: t + "B:", idPrefix: t, nextSuspenseID: 0, sentCompleteSegmentFunction: !1, sentCompleteBoundaryFunction: !1, sentClientRenderFunction: !1, generateStaticMarkup: e };
}
function ir(e, t, n, r) {
  return n.generateStaticMarkup ? (e.push(ye(t)), !1) : (t === "" ? e = r : (r && e.push("<!-- -->"), e.push(ye(t)), e = !0), e);
}
var ft = Object.assign, Gs = Symbol.for("react.element"), go = Symbol.for("react.portal"), $o = Symbol.for("react.fragment"), ko = Symbol.for("react.strict_mode"), wo = Symbol.for("react.profiler"), vo = Symbol.for("react.provider"), So = Symbol.for("react.context"), jo = Symbol.for("react.forward_ref"), Mo = Symbol.for("react.suspense"), Co = Symbol.for("react.suspense_list"), Eo = Symbol.for("react.memo"), Nn = Symbol.for("react.lazy"), Xs = Symbol.for("react.scope"), Ks = Symbol.for("react.debug_trace_mode"), qs = Symbol.for("react.legacy_hidden"), Js = Symbol.for("react.default_value"), ar = Symbol.iterator;
function wn(e) {
  if (e == null) return null;
  if (typeof e == "function") return e.displayName || e.name || null;
  if (typeof e == "string") return e;
  switch (e) {
    case $o:
      return "Fragment";
    case go:
      return "Portal";
    case wo:
      return "Profiler";
    case ko:
      return "StrictMode";
    case Mo:
      return "Suspense";
    case Co:
      return "SuspenseList";
  }
  if (typeof e == "object") switch (e.$$typeof) {
    case So:
      return (e.displayName || "Context") + ".Consumer";
    case vo:
      return (e._context.displayName || "Context") + ".Provider";
    case jo:
      var t = e.render;
      return e = e.displayName, e || (e = t.displayName || t.name || "", e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef"), e;
    case Eo:
      return t = e.displayName || null, t !== null ? t : wn(e.type) || "Memo";
    case Nn:
      t = e._payload, e = e._init;
      try {
        return wn(e(t));
      } catch {
      }
  }
  return null;
}
var bo = {};
function ur(e, t) {
  if (e = e.contextTypes, !e) return bo;
  var n = {}, r;
  for (r in e) n[r] = t[r];
  return n;
}
var qe = null;
function qt(e, t) {
  if (e !== t) {
    e.context._currentValue2 = e.parentValue, e = e.parent;
    var n = t.parent;
    if (e === null) {
      if (n !== null) throw Error(W(401));
    } else {
      if (n === null) throw Error(W(401));
      qt(e, n);
    }
    t.context._currentValue2 = t.value;
  }
}
function Lo(e) {
  e.context._currentValue2 = e.parentValue, e = e.parent, e !== null && Lo(e);
}
function To(e) {
  var t = e.parent;
  t !== null && To(t), e.context._currentValue2 = e.value;
}
function Ro(e, t) {
  if (e.context._currentValue2 = e.parentValue, e = e.parent, e === null) throw Error(W(402));
  e.depth === t.depth ? qt(e, t) : Ro(e, t);
}
function Fo(e, t) {
  var n = t.parent;
  if (n === null) throw Error(W(402));
  e.depth === n.depth ? qt(e, n) : Fo(e, n), t.context._currentValue2 = t.value;
}
function zt(e) {
  var t = qe;
  t !== e && (t === null ? To(e) : e === null ? Lo(t) : t.depth === e.depth ? qt(t, e) : t.depth > e.depth ? Ro(t, e) : Fo(t, e), qe = e);
}
var cr = { isMounted: function() {
  return !1;
}, enqueueSetState: function(e, t) {
  e = e._reactInternals, e.queue !== null && e.queue.push(t);
}, enqueueReplaceState: function(e, t) {
  e = e._reactInternals, e.replace = !0, e.queue = [t];
}, enqueueForceUpdate: function() {
} };
function fr(e, t, n, r) {
  var s = e.state !== void 0 ? e.state : null;
  e.updater = cr, e.props = n, e.state = s;
  var o = { queue: [], replace: !1 };
  e._reactInternals = o;
  var l = t.contextType;
  if (e.context = typeof l == "object" && l !== null ? l._currentValue2 : r, l = t.getDerivedStateFromProps, typeof l == "function" && (l = l(n, s), s = l == null ? s : ft({}, s, l), e.state = s), typeof t.getDerivedStateFromProps != "function" && typeof e.getSnapshotBeforeUpdate != "function" && (typeof e.UNSAFE_componentWillMount == "function" || typeof e.componentWillMount == "function")) if (t = e.state, typeof e.componentWillMount == "function" && e.componentWillMount(), typeof e.UNSAFE_componentWillMount == "function" && e.UNSAFE_componentWillMount(), t !== e.state && cr.enqueueReplaceState(e, e.state, null), o.queue !== null && 0 < o.queue.length) if (t = o.queue, l = o.replace, o.queue = null, o.replace = !1, l && t.length === 1) e.state = t[0];
  else {
    for (o = l ? t[0] : e.state, s = !0, l = l ? 1 : 0; l < t.length; l++) {
      var i = t[l];
      i = typeof i == "function" ? i.call(e, o, n, r) : i, i != null && (s ? (s = !1, o = ft({}, o, i)) : ft(o, i));
    }
    e.state = o;
  }
  else o.queue = null;
}
var el = { id: 1, overflow: "" };
function vn(e, t, n) {
  var r = e.id;
  e = e.overflow;
  var s = 32 - Lt(r) - 1;
  r &= ~(1 << s), n += 1;
  var o = 32 - Lt(t) + s;
  if (30 < o) {
    var l = s - s % 5;
    return o = (r & (1 << l) - 1).toString(32), r >>= l, s -= l, { id: 1 << 32 - Lt(t) + s | n << s | r, overflow: o + e };
  }
  return { id: 1 << o | n << s | r, overflow: e };
}
var Lt = Math.clz32 ? Math.clz32 : rl, tl = Math.log, nl = Math.LN2;
function rl(e) {
  return e >>>= 0, e === 0 ? 32 : 31 - (tl(e) / nl | 0) | 0;
}
function ol(e, t) {
  return e === t && (e !== 0 || 1 / e === 1 / t) || e !== e && t !== t;
}
var sl = typeof Object.is == "function" ? Object.is : ol, ze = null, Dn = null, Tt = null, ee = null, it = !1, Ot = !1, pt = 0, Qe = null, Jt = 0;
function Ge() {
  if (ze === null) throw Error(W(321));
  return ze;
}
function dr() {
  if (0 < Jt) throw Error(W(312));
  return { memoizedState: null, queue: null, next: null };
}
function In() {
  return ee === null ? Tt === null ? (it = !1, Tt = ee = dr()) : (it = !0, ee = Tt) : ee.next === null ? (it = !1, ee = ee.next = dr()) : (it = !0, ee = ee.next), ee;
}
function _n() {
  Dn = ze = null, Ot = !1, Tt = null, Jt = 0, ee = Qe = null;
}
function No(e, t) {
  return typeof t == "function" ? t(e) : t;
}
function hr(e, t, n) {
  if (ze = Ge(), ee = In(), it) {
    var r = ee.queue;
    if (t = r.dispatch, Qe !== null && (n = Qe.get(r), n !== void 0)) {
      Qe.delete(r), r = ee.memoizedState;
      do
        r = e(r, n.action), n = n.next;
      while (n !== null);
      return ee.memoizedState = r, [r, t];
    }
    return [ee.memoizedState, t];
  }
  return e = e === No ? typeof t == "function" ? t() : t : n !== void 0 ? n(t) : t, ee.memoizedState = e, e = ee.queue = { last: null, dispatch: null }, e = e.dispatch = ll.bind(null, ze, e), [ee.memoizedState, e];
}
function pr(e, t) {
  if (ze = Ge(), ee = In(), t = t === void 0 ? null : t, ee !== null) {
    var n = ee.memoizedState;
    if (n !== null && t !== null) {
      var r = n[1];
      e: if (r === null) r = !1;
      else {
        for (var s = 0; s < r.length && s < t.length; s++) if (!sl(t[s], r[s])) {
          r = !1;
          break e;
        }
        r = !0;
      }
      if (r) return n[0];
    }
  }
  return e = e(), ee.memoizedState = [e, t], e;
}
function ll(e, t, n) {
  if (25 <= Jt) throw Error(W(301));
  if (e === ze) if (Ot = !0, e = { action: n, next: null }, Qe === null && (Qe = /* @__PURE__ */ new Map()), n = Qe.get(t), n === void 0) Qe.set(t, e);
  else {
    for (t = n; t.next !== null; ) t = t.next;
    t.next = e;
  }
}
function il() {
  throw Error(W(394));
}
function $t() {
}
var xr = { readContext: function(e) {
  return e._currentValue2;
}, useContext: function(e) {
  return Ge(), e._currentValue2;
}, useMemo: pr, useReducer: hr, useRef: function(e) {
  ze = Ge(), ee = In();
  var t = ee.memoizedState;
  return t === null ? (e = { current: e }, ee.memoizedState = e) : t;
}, useState: function(e) {
  return hr(No, e);
}, useInsertionEffect: $t, useLayoutEffect: function() {
}, useCallback: function(e, t) {
  return pr(function() {
    return e;
  }, t);
}, useImperativeHandle: $t, useEffect: $t, useDebugValue: $t, useDeferredValue: function(e) {
  return Ge(), e;
}, useTransition: function() {
  return Ge(), [
    !1,
    il
  ];
}, useId: function() {
  var e = Dn.treeContext, t = e.overflow;
  e = e.id, e = (e & ~(1 << 32 - Lt(e) - 1)).toString(32) + t;
  var n = Rt;
  if (n === null) throw Error(W(404));
  return t = pt++, e = ":" + n.idPrefix + "R" + e, 0 < t && (e += "H" + t.toString(32)), e + ":";
}, useMutableSource: function(e, t) {
  return Ge(), t(e._source);
}, useSyncExternalStore: function(e, t, n) {
  if (n === void 0) throw Error(W(407));
  return n();
} }, Rt = null, an = xo.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentDispatcher;
function al(e) {
  return console.error(e), null;
}
function at() {
}
function ul(e, t, n, r, s, o, l, i, u) {
  var c = [], f = /* @__PURE__ */ new Set();
  return t = { destination: null, responseState: t, progressiveChunkSize: r === void 0 ? 12800 : r, status: 0, fatalError: null, nextSegmentId: 0, allPendingTasks: 0, pendingRootTasks: 0, completedRootSegment: null, abortableTasks: f, pingedTasks: c, clientRenderedBoundaries: [], completedBoundaries: [], partialBoundaries: [], onError: s === void 0 ? al : s, onAllReady: at, onShellReady: l === void 0 ? at : l, onShellError: at, onFatalError: at }, n = Vt(t, 0, null, n, !1, !1), n.parentFlushed = !0, e = An(t, e, null, n, f, bo, null, el), c.push(e), t;
}
function An(e, t, n, r, s, o, l, i) {
  e.allPendingTasks++, n === null ? e.pendingRootTasks++ : n.pendingTasks++;
  var u = { node: t, ping: function() {
    var c = e.pingedTasks;
    c.push(u), c.length === 1 && _o(e);
  }, blockedBoundary: n, blockedSegment: r, abortSet: s, legacyContext: o, context: l, treeContext: i };
  return s.add(u), u;
}
function Vt(e, t, n, r, s, o) {
  return { status: 0, id: -1, index: t, parentFlushed: !1, chunks: [], children: [], formatContext: r, boundary: n, lastPushedText: s, textEmbedded: o };
}
function xt(e, t) {
  if (e = e.onError(t), e != null && typeof e != "string") throw Error('onError returned something with a type other than "string". onError should return a string and may return null or undefined but must not return anything else. It received something of type "' + typeof e + '" instead');
  return e;
}
function Ht(e, t) {
  var n = e.onShellError;
  n(t), n = e.onFatalError, n(t), e.destination !== null ? (e.status = 2, e.destination.destroy(t)) : (e.status = 1, e.fatalError = t);
}
function yr(e, t, n, r, s) {
  for (ze = {}, Dn = t, pt = 0, e = n(r, s); Ot; ) Ot = !1, pt = 0, Jt += 1, ee = null, e = n(r, s);
  return _n(), e;
}
function mr(e, t, n, r) {
  var s = n.render(), o = r.childContextTypes;
  if (o != null) {
    var l = t.legacyContext;
    if (typeof n.getChildContext != "function") r = l;
    else {
      n = n.getChildContext();
      for (var i in n) if (!(i in o)) throw Error(W(108, wn(r) || "Unknown", i));
      r = ft({}, l, n);
    }
    t.legacyContext = r, Me(e, t, s), t.legacyContext = l;
  } else Me(e, t, s);
}
function gr(e, t) {
  if (e && e.defaultProps) {
    t = ft({}, t), e = e.defaultProps;
    for (var n in e) t[n] === void 0 && (t[n] = e[n]);
    return t;
  }
  return t;
}
function Sn(e, t, n, r, s) {
  if (typeof n == "function") if (n.prototype && n.prototype.isReactComponent) {
    s = ur(n, t.legacyContext);
    var o = n.contextType;
    o = new n(r, typeof o == "object" && o !== null ? o._currentValue2 : s), fr(o, n, r, s), mr(e, t, o, n);
  } else {
    o = ur(n, t.legacyContext), s = yr(e, t, n, r, o);
    var l = pt !== 0;
    if (typeof s == "object" && s !== null && typeof s.render == "function" && s.$$typeof === void 0) fr(s, n, r, o), mr(e, t, s, n);
    else if (l) {
      r = t.treeContext, t.treeContext = vn(r, 1, 0);
      try {
        Me(e, t, s);
      } finally {
        t.treeContext = r;
      }
    } else Me(e, t, s);
  }
  else if (typeof n == "string") {
    switch (s = t.blockedSegment, o = Ps(s.chunks, n, r, e.responseState, s.formatContext), s.lastPushedText = !1, l = s.formatContext, s.formatContext = Os(l, n, r), jn(e, t, o), s.formatContext = l, n) {
      case "area":
      case "base":
      case "br":
      case "col":
      case "embed":
      case "hr":
      case "img":
      case "input":
      case "keygen":
      case "link":
      case "meta":
      case "param":
      case "source":
      case "track":
      case "wbr":
        break;
      default:
        s.chunks.push("</", n, ">");
    }
    s.lastPushedText = !1;
  } else {
    switch (n) {
      case qs:
      case Ks:
      case ko:
      case wo:
      case $o:
        Me(e, t, r.children);
        return;
      case Co:
        Me(e, t, r.children);
        return;
      case Xs:
        throw Error(W(343));
      case Mo:
        e: {
          n = t.blockedBoundary, s = t.blockedSegment, o = r.fallback, r = r.children, l = /* @__PURE__ */ new Set();
          var i = { id: null, rootSegmentID: -1, parentFlushed: !1, pendingTasks: 0, forceClientRender: !1, completedSegments: [], byteSize: 0, fallbackAbortableTasks: l, errorDigest: null }, u = Vt(e, s.chunks.length, i, s.formatContext, !1, !1);
          s.children.push(u), s.lastPushedText = !1;
          var c = Vt(e, 0, null, s.formatContext, !1, !1);
          c.parentFlushed = !0, t.blockedBoundary = i, t.blockedSegment = c;
          try {
            if (jn(
              e,
              t,
              r
            ), e.responseState.generateStaticMarkup || c.lastPushedText && c.textEmbedded && c.chunks.push("<!-- -->"), c.status = 1, Pt(i, c), i.pendingTasks === 0) break e;
          } catch (f) {
            c.status = 4, i.forceClientRender = !0, i.errorDigest = xt(e, f);
          } finally {
            t.blockedBoundary = n, t.blockedSegment = s;
          }
          t = An(e, o, n, u, l, t.legacyContext, t.context, t.treeContext), e.pingedTasks.push(t);
        }
        return;
    }
    if (typeof n == "object" && n !== null) switch (n.$$typeof) {
      case jo:
        if (r = yr(e, t, n.render, r, s), pt !== 0) {
          n = t.treeContext, t.treeContext = vn(n, 1, 0);
          try {
            Me(e, t, r);
          } finally {
            t.treeContext = n;
          }
        } else Me(e, t, r);
        return;
      case Eo:
        n = n.type, r = gr(n, r), Sn(e, t, n, r, s);
        return;
      case vo:
        if (s = r.children, n = n._context, r = r.value, o = n._currentValue2, n._currentValue2 = r, l = qe, qe = r = { parent: l, depth: l === null ? 0 : l.depth + 1, context: n, parentValue: o, value: r }, t.context = r, Me(e, t, s), e = qe, e === null) throw Error(W(403));
        r = e.parentValue, e.context._currentValue2 = r === Js ? e.context._defaultValue : r, e = qe = e.parent, t.context = e;
        return;
      case So:
        r = r.children, r = r(n._currentValue2), Me(e, t, r);
        return;
      case Nn:
        s = n._init, n = s(n._payload), r = gr(n, r), Sn(
          e,
          t,
          n,
          r,
          void 0
        );
        return;
    }
    throw Error(W(130, n == null ? n : typeof n, ""));
  }
}
function Me(e, t, n) {
  if (t.node = n, typeof n == "object" && n !== null) {
    switch (n.$$typeof) {
      case Gs:
        Sn(e, t, n.type, n.props, n.ref);
        return;
      case go:
        throw Error(W(257));
      case Nn:
        var r = n._init;
        n = r(n._payload), Me(e, t, n);
        return;
    }
    if (kn(n)) {
      $r(e, t, n);
      return;
    }
    if (n === null || typeof n != "object" ? r = null : (r = ar && n[ar] || n["@@iterator"], r = typeof r == "function" ? r : null), r && (r = r.call(n))) {
      if (n = r.next(), !n.done) {
        var s = [];
        do
          s.push(n.value), n = r.next();
        while (!n.done);
        $r(e, t, s);
      }
      return;
    }
    throw e = Object.prototype.toString.call(n), Error(W(31, e === "[object Object]" ? "object with keys {" + Object.keys(n).join(", ") + "}" : e));
  }
  typeof n == "string" ? (r = t.blockedSegment, r.lastPushedText = ir(t.blockedSegment.chunks, n, e.responseState, r.lastPushedText)) : typeof n == "number" && (r = t.blockedSegment, r.lastPushedText = ir(t.blockedSegment.chunks, "" + n, e.responseState, r.lastPushedText));
}
function $r(e, t, n) {
  for (var r = n.length, s = 0; s < r; s++) {
    var o = t.treeContext;
    t.treeContext = vn(o, r, s);
    try {
      jn(e, t, n[s]);
    } finally {
      t.treeContext = o;
    }
  }
}
function jn(e, t, n) {
  var r = t.blockedSegment.formatContext, s = t.legacyContext, o = t.context;
  try {
    return Me(e, t, n);
  } catch (u) {
    if (_n(), typeof u == "object" && u !== null && typeof u.then == "function") {
      n = u;
      var l = t.blockedSegment, i = Vt(e, l.chunks.length, null, l.formatContext, l.lastPushedText, !0);
      l.children.push(i), l.lastPushedText = !1, e = An(e, t.node, t.blockedBoundary, i, t.abortSet, t.legacyContext, t.context, t.treeContext).ping, n.then(e, e), t.blockedSegment.formatContext = r, t.legacyContext = s, t.context = o, zt(o);
    } else throw t.blockedSegment.formatContext = r, t.legacyContext = s, t.context = o, zt(o), u;
  }
}
function cl(e) {
  var t = e.blockedBoundary;
  e = e.blockedSegment, e.status = 3, Io(this, t, e);
}
function Do(e, t, n) {
  var r = e.blockedBoundary;
  e.blockedSegment.status = 3, r === null ? (t.allPendingTasks--, t.status !== 2 && (t.status = 2, t.destination !== null && t.destination.push(null))) : (r.pendingTasks--, r.forceClientRender || (r.forceClientRender = !0, e = n === void 0 ? Error(W(432)) : n, r.errorDigest = t.onError(e), r.parentFlushed && t.clientRenderedBoundaries.push(r)), r.fallbackAbortableTasks.forEach(function(s) {
    return Do(s, t, n);
  }), r.fallbackAbortableTasks.clear(), t.allPendingTasks--, t.allPendingTasks === 0 && (r = t.onAllReady, r()));
}
function Pt(e, t) {
  if (t.chunks.length === 0 && t.children.length === 1 && t.children[0].boundary === null) {
    var n = t.children[0];
    n.id = t.id, n.parentFlushed = !0, n.status === 1 && Pt(e, n);
  } else e.completedSegments.push(t);
}
function Io(e, t, n) {
  if (t === null) {
    if (n.parentFlushed) {
      if (e.completedRootSegment !== null) throw Error(W(389));
      e.completedRootSegment = n;
    }
    e.pendingRootTasks--, e.pendingRootTasks === 0 && (e.onShellError = at, t = e.onShellReady, t());
  } else t.pendingTasks--, t.forceClientRender || (t.pendingTasks === 0 ? (n.parentFlushed && n.status === 1 && Pt(t, n), t.parentFlushed && e.completedBoundaries.push(t), t.fallbackAbortableTasks.forEach(cl, e), t.fallbackAbortableTasks.clear()) : n.parentFlushed && n.status === 1 && (Pt(t, n), t.completedSegments.length === 1 && t.parentFlushed && e.partialBoundaries.push(t)));
  e.allPendingTasks--, e.allPendingTasks === 0 && (e = e.onAllReady, e());
}
function _o(e) {
  if (e.status !== 2) {
    var t = qe, n = an.current;
    an.current = xr;
    var r = Rt;
    Rt = e.responseState;
    try {
      var s = e.pingedTasks, o;
      for (o = 0; o < s.length; o++) {
        var l = s[o], i = e, u = l.blockedSegment;
        if (u.status === 0) {
          zt(l.context);
          try {
            Me(i, l, l.node), i.responseState.generateStaticMarkup || u.lastPushedText && u.textEmbedded && u.chunks.push("<!-- -->"), l.abortSet.delete(l), u.status = 1, Io(i, l.blockedBoundary, u);
          } catch (m) {
            if (_n(), typeof m == "object" && m !== null && typeof m.then == "function") {
              var c = l.ping;
              m.then(c, c);
            } else {
              l.abortSet.delete(l), u.status = 4;
              var f = l.blockedBoundary, h = m, x = xt(i, h);
              if (f === null ? Ht(i, h) : (f.pendingTasks--, f.forceClientRender || (f.forceClientRender = !0, f.errorDigest = x, f.parentFlushed && i.clientRenderedBoundaries.push(f))), i.allPendingTasks--, i.allPendingTasks === 0) {
                var y = i.onAllReady;
                y();
              }
            }
          } finally {
          }
        }
      }
      s.splice(0, o), e.destination !== null && Bn(e, e.destination);
    } catch (m) {
      xt(e, m), Ht(e, m);
    } finally {
      Rt = r, an.current = n, n === xr && zt(t);
    }
  }
}
function kt(e, t, n) {
  switch (n.parentFlushed = !0, n.status) {
    case 0:
      var r = n.id = e.nextSegmentId++;
      return n.lastPushedText = !1, n.textEmbedded = !1, e = e.responseState, t.push('<template id="'), t.push(e.placeholderPrefix), e = r.toString(16), t.push(e), t.push('"></template>');
    case 1:
      n.status = 2;
      var s = !0;
      r = n.chunks;
      var o = 0;
      n = n.children;
      for (var l = 0; l < n.length; l++) {
        for (s = n[l]; o < s.index; o++) t.push(r[o]);
        s = en(e, t, s);
      }
      for (; o < r.length - 1; o++) t.push(r[o]);
      return o < r.length && (s = t.push(r[o])), s;
    default:
      throw Error(W(390));
  }
}
function en(e, t, n) {
  var r = n.boundary;
  if (r === null) return kt(e, t, n);
  if (r.parentFlushed = !0, r.forceClientRender) return e.responseState.generateStaticMarkup || (r = r.errorDigest, t.push("<!--$!-->"), t.push("<template"), r && (t.push(' data-dgst="'), r = ye(r), t.push(r), t.push('"')), t.push("></template>")), kt(e, t, n), e = e.responseState.generateStaticMarkup ? !0 : t.push("<!--/$-->"), e;
  if (0 < r.pendingTasks) {
    r.rootSegmentID = e.nextSegmentId++, 0 < r.completedSegments.length && e.partialBoundaries.push(r);
    var s = e.responseState, o = s.nextSuspenseID++;
    return s = s.boundaryPrefix + o.toString(16), r = r.id = s, lr(t, e.responseState, r), kt(e, t, n), t.push("<!--/$-->");
  }
  if (r.byteSize > e.progressiveChunkSize) return r.rootSegmentID = e.nextSegmentId++, e.completedBoundaries.push(r), lr(t, e.responseState, r.id), kt(e, t, n), t.push("<!--/$-->");
  if (e.responseState.generateStaticMarkup || t.push("<!--$-->"), n = r.completedSegments, n.length !== 1) throw Error(W(391));
  return en(e, t, n[0]), e = e.responseState.generateStaticMarkup ? !0 : t.push("<!--/$-->"), e;
}
function kr(e, t, n) {
  return Zs(t, e.responseState, n.formatContext, n.id), en(e, t, n), Us(t, n.formatContext);
}
function wr(e, t, n) {
  for (var r = n.completedSegments, s = 0; s < r.length; s++) Ao(e, t, n, r[s]);
  if (r.length = 0, e = e.responseState, r = n.id, n = n.rootSegmentID, t.push(e.startInlineScript), e.sentCompleteBoundaryFunction ? t.push('$RC("') : (e.sentCompleteBoundaryFunction = !0, t.push('function $RC(a,b){a=document.getElementById(a);b=document.getElementById(b);b.parentNode.removeChild(b);if(a){a=a.previousSibling;var f=a.parentNode,c=a.nextSibling,e=0;do{if(c&&8===c.nodeType){var d=c.data;if("/$"===d)if(0===e)break;else e--;else"$"!==d&&"$?"!==d&&"$!"!==d||e++}d=c.nextSibling;f.removeChild(c);c=d}while(c);for(;b.firstChild;)f.insertBefore(b.firstChild,c);a.data="$";a._reactRetry&&a._reactRetry()}};$RC("')), r === null) throw Error(W(395));
  return n = n.toString(16), t.push(r), t.push('","'), t.push(e.segmentPrefix), t.push(n), t.push('")<\/script>');
}
function Ao(e, t, n, r) {
  if (r.status === 2) return !0;
  var s = r.id;
  if (s === -1) {
    if ((r.id = n.rootSegmentID) === -1) throw Error(W(392));
    return kr(e, t, r);
  }
  return kr(e, t, r), e = e.responseState, t.push(e.startInlineScript), e.sentCompleteSegmentFunction ? t.push('$RS("') : (e.sentCompleteSegmentFunction = !0, t.push('function $RS(a,b){a=document.getElementById(a);b=document.getElementById(b);for(a.parentNode.removeChild(a);a.firstChild;)b.parentNode.insertBefore(a.firstChild,b);b.parentNode.removeChild(b)};$RS("')), t.push(e.segmentPrefix), s = s.toString(16), t.push(s), t.push('","'), t.push(e.placeholderPrefix), t.push(s), t.push('")<\/script>');
}
function Bn(e, t) {
  try {
    var n = e.completedRootSegment;
    if (n !== null && e.pendingRootTasks === 0) {
      en(e, t, n), e.completedRootSegment = null;
      var r = e.responseState.bootstrapChunks;
      for (n = 0; n < r.length - 1; n++) t.push(r[n]);
      n < r.length && t.push(r[n]);
    }
    var s = e.clientRenderedBoundaries, o;
    for (o = 0; o < s.length; o++) {
      var l = s[o];
      r = t;
      var i = e.responseState, u = l.id, c = l.errorDigest, f = l.errorMessage, h = l.errorComponentStack;
      if (r.push(i.startInlineScript), i.sentClientRenderFunction ? r.push('$RX("') : (i.sentClientRenderFunction = !0, r.push('function $RX(b,c,d,e){var a=document.getElementById(b);a&&(b=a.previousSibling,b.data="$!",a=a.dataset,c&&(a.dgst=c),d&&(a.msg=d),e&&(a.stck=e),b._reactRetry&&b._reactRetry())};$RX("')), u === null) throw Error(W(395));
      if (r.push(u), r.push('"'), c || f || h) {
        r.push(",");
        var x = ln(c || "");
        r.push(x);
      }
      if (f || h) {
        r.push(",");
        var y = ln(f || "");
        r.push(y);
      }
      if (h) {
        r.push(",");
        var m = ln(h);
        r.push(m);
      }
      if (!r.push(")<\/script>")) {
        e.destination = null, o++, s.splice(0, o);
        return;
      }
    }
    s.splice(0, o);
    var C = e.completedBoundaries;
    for (o = 0; o < C.length; o++) if (!wr(e, t, C[o])) {
      e.destination = null, o++, C.splice(0, o);
      return;
    }
    C.splice(0, o);
    var S = e.partialBoundaries;
    for (o = 0; o < S.length; o++) {
      var b = S[o];
      e: {
        s = e, l = t;
        var F = b.completedSegments;
        for (i = 0; i < F.length; i++) if (!Ao(s, l, b, F[i])) {
          i++, F.splice(0, i);
          var Z = !1;
          break e;
        }
        F.splice(0, i), Z = !0;
      }
      if (!Z) {
        e.destination = null, o++, S.splice(0, o);
        return;
      }
    }
    S.splice(0, o);
    var Q = e.completedBoundaries;
    for (o = 0; o < Q.length; o++) if (!wr(e, t, Q[o])) {
      e.destination = null, o++, Q.splice(0, o);
      return;
    }
    Q.splice(0, o);
  } finally {
    e.allPendingTasks === 0 && e.pingedTasks.length === 0 && e.clientRenderedBoundaries.length === 0 && e.completedBoundaries.length === 0 && t.push(null);
  }
}
function fl(e, t) {
  try {
    var n = e.abortableTasks;
    n.forEach(function(r) {
      return Do(r, e, t);
    }), n.clear(), e.destination !== null && Bn(e, e.destination);
  } catch (r) {
    xt(e, r), Ht(e, r);
  }
}
function dl() {
}
function Bo(e, t, n, r) {
  var s = !1, o = null, l = "", i = { push: function(c) {
    return c !== null && (l += c), !0;
  }, destroy: function(c) {
    s = !0, o = c;
  } }, u = !1;
  if (e = ul(e, Ys(n, t ? t.identifierPrefix : void 0), { insertionMode: 1, selectedValue: null }, 1 / 0, dl, void 0, function() {
    u = !0;
  }), _o(e), fl(e, r), e.status === 1) e.status = 2, i.destroy(e.fatalError);
  else if (e.status !== 2 && e.destination === null) {
    e.destination = i;
    try {
      Bn(e, i);
    } catch (c) {
      xt(e, c), Ht(e, c);
    }
  }
  if (s) throw o;
  if (!u) throw Error(W(426));
  return l;
}
ot.renderToNodeStream = function() {
  throw Error(W(207));
};
ot.renderToStaticMarkup = function(e, t) {
  return Bo(e, t, !0, 'The server used "renderToStaticMarkup" which does not support Suspense. If you intended to have the server wait for the suspended component please switch to "renderToReadableStream" which supports Suspense on the server');
};
ot.renderToStaticNodeStream = function() {
  throw Error(W(208));
};
ot.renderToString = function(e, t) {
  return Bo(e, t, !1, 'The server used "renderToString" which does not support Suspense. If you intended for this Suspense boundary to render the fallback content on the server consider throwing an Error somewhere within the Suspense boundary. If you intended to have the server wait for the suspended component please switch to "renderToReadableStream" which supports Suspense on the server');
};
ot.version = "18.3.1";
var Wn = {};
/**
 * @license React
 * react-dom-server.browser.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var Wo = U;
function V(e) {
  for (var t = "https://reactjs.org/docs/error-decoder.html?invariant=" + e, n = 1; n < arguments.length; n++) t += "&args[]=" + encodeURIComponent(arguments[n]);
  return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
}
var Ce = null, Ee = 0;
function R(e, t) {
  if (t.length !== 0) if (512 < t.length) 0 < Ee && (e.enqueue(new Uint8Array(Ce.buffer, 0, Ee)), Ce = new Uint8Array(512), Ee = 0), e.enqueue(t);
  else {
    var n = Ce.length - Ee;
    n < t.length && (n === 0 ? e.enqueue(Ce) : (Ce.set(t.subarray(0, n), Ee), e.enqueue(Ce), t = t.subarray(n)), Ce = new Uint8Array(512), Ee = 0), Ce.set(t, Ee), Ee += t.length;
  }
}
function ne(e, t) {
  return R(e, t), !0;
}
function vr(e) {
  Ce && 0 < Ee && (e.enqueue(new Uint8Array(Ce.buffer, 0, Ee)), Ce = null, Ee = 0);
}
var zo = new TextEncoder();
function H(e) {
  return zo.encode(e);
}
function M(e) {
  return zo.encode(e);
}
function Oo(e, t) {
  typeof e.error == "function" ? e.error(t) : e.close();
}
var ve = Object.prototype.hasOwnProperty, hl = /^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/, Sr = {}, jr = {};
function Vo(e) {
  return ve.call(jr, e) ? !0 : ve.call(Sr, e) ? !1 : hl.test(e) ? jr[e] = !0 : (Sr[e] = !0, !1);
}
function ge(e, t, n, r, s, o, l) {
  this.acceptsBooleans = t === 2 || t === 3 || t === 4, this.attributeName = r, this.attributeNamespace = s, this.mustUseProperty = n, this.propertyName = e, this.type = t, this.sanitizeURL = o, this.removeEmptyString = l;
}
var he = {};
"children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(e) {
  he[e] = new ge(e, 0, !1, e, null, !1, !1);
});
[["acceptCharset", "accept-charset"], ["className", "class"], ["htmlFor", "for"], ["httpEquiv", "http-equiv"]].forEach(function(e) {
  var t = e[0];
  he[t] = new ge(t, 1, !1, e[1], null, !1, !1);
});
["contentEditable", "draggable", "spellCheck", "value"].forEach(function(e) {
  he[e] = new ge(e, 2, !1, e.toLowerCase(), null, !1, !1);
});
["autoReverse", "externalResourcesRequired", "focusable", "preserveAlpha"].forEach(function(e) {
  he[e] = new ge(e, 2, !1, e, null, !1, !1);
});
"allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(e) {
  he[e] = new ge(e, 3, !1, e.toLowerCase(), null, !1, !1);
});
["checked", "multiple", "muted", "selected"].forEach(function(e) {
  he[e] = new ge(e, 3, !0, e, null, !1, !1);
});
["capture", "download"].forEach(function(e) {
  he[e] = new ge(e, 4, !1, e, null, !1, !1);
});
["cols", "rows", "size", "span"].forEach(function(e) {
  he[e] = new ge(e, 6, !1, e, null, !1, !1);
});
["rowSpan", "start"].forEach(function(e) {
  he[e] = new ge(e, 5, !1, e.toLowerCase(), null, !1, !1);
});
var zn = /[\-:]([a-z])/g;
function On(e) {
  return e[1].toUpperCase();
}
"accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(e) {
  var t = e.replace(
    zn,
    On
  );
  he[t] = new ge(t, 1, !1, e, null, !1, !1);
});
"xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(e) {
  var t = e.replace(zn, On);
  he[t] = new ge(t, 1, !1, e, "http://www.w3.org/1999/xlink", !1, !1);
});
["xml:base", "xml:lang", "xml:space"].forEach(function(e) {
  var t = e.replace(zn, On);
  he[t] = new ge(t, 1, !1, e, "http://www.w3.org/XML/1998/namespace", !1, !1);
});
["tabIndex", "crossOrigin"].forEach(function(e) {
  he[e] = new ge(e, 1, !1, e.toLowerCase(), null, !1, !1);
});
he.xlinkHref = new ge("xlinkHref", 1, !1, "xlink:href", "http://www.w3.org/1999/xlink", !0, !1);
["src", "href", "action", "formAction"].forEach(function(e) {
  he[e] = new ge(e, 1, !1, e.toLowerCase(), null, !0, !0);
});
var Ft = {
  animationIterationCount: !0,
  aspectRatio: !0,
  borderImageOutset: !0,
  borderImageSlice: !0,
  borderImageWidth: !0,
  boxFlex: !0,
  boxFlexGroup: !0,
  boxOrdinalGroup: !0,
  columnCount: !0,
  columns: !0,
  flex: !0,
  flexGrow: !0,
  flexPositive: !0,
  flexShrink: !0,
  flexNegative: !0,
  flexOrder: !0,
  gridArea: !0,
  gridRow: !0,
  gridRowEnd: !0,
  gridRowSpan: !0,
  gridRowStart: !0,
  gridColumn: !0,
  gridColumnEnd: !0,
  gridColumnSpan: !0,
  gridColumnStart: !0,
  fontWeight: !0,
  lineClamp: !0,
  lineHeight: !0,
  opacity: !0,
  order: !0,
  orphans: !0,
  tabSize: !0,
  widows: !0,
  zIndex: !0,
  zoom: !0,
  fillOpacity: !0,
  floodOpacity: !0,
  stopOpacity: !0,
  strokeDasharray: !0,
  strokeDashoffset: !0,
  strokeMiterlimit: !0,
  strokeOpacity: !0,
  strokeWidth: !0
}, pl = ["Webkit", "ms", "Moz", "O"];
Object.keys(Ft).forEach(function(e) {
  pl.forEach(function(t) {
    t = t + e.charAt(0).toUpperCase() + e.substring(1), Ft[t] = Ft[e];
  });
});
var xl = /["'&<>]/;
function fe(e) {
  if (typeof e == "boolean" || typeof e == "number") return "" + e;
  e = "" + e;
  var t = xl.exec(e);
  if (t) {
    var n = "", r, s = 0;
    for (r = t.index; r < e.length; r++) {
      switch (e.charCodeAt(r)) {
        case 34:
          t = "&quot;";
          break;
        case 38:
          t = "&amp;";
          break;
        case 39:
          t = "&#x27;";
          break;
        case 60:
          t = "&lt;";
          break;
        case 62:
          t = "&gt;";
          break;
        default:
          continue;
      }
      s !== r && (n += e.substring(s, r)), s = r + 1, n += t;
    }
    e = s !== r ? n + e.substring(s, r) : n;
  }
  return e;
}
var yl = /([A-Z])/g, ml = /^ms-/, Mn = Array.isArray, gl = M("<script>"), $l = M("<\/script>"), kl = M('<script src="'), wl = M('<script type="module" src="'), Mr = M('" async=""><\/script>'), vl = /(<\/|<)(s)(cript)/gi;
function Sl(e, t, n, r) {
  return "" + t + (n === "s" ? "\\u0073" : "\\u0053") + r;
}
function jl(e, t, n, r, s) {
  e = e === void 0 ? "" : e, t = t === void 0 ? gl : M('<script nonce="' + fe(t) + '">');
  var o = [];
  if (n !== void 0 && o.push(t, H(("" + n).replace(vl, Sl)), $l), r !== void 0) for (n = 0; n < r.length; n++) o.push(kl, H(fe(r[n])), Mr);
  if (s !== void 0) for (r = 0; r < s.length; r++) o.push(wl, H(fe(s[r])), Mr);
  return { bootstrapChunks: o, startInlineScript: t, placeholderPrefix: M(e + "P:"), segmentPrefix: M(e + "S:"), boundaryPrefix: e + "B:", idPrefix: e, nextSuspenseID: 0, sentCompleteSegmentFunction: !1, sentCompleteBoundaryFunction: !1, sentClientRenderFunction: !1 };
}
function Ne(e, t) {
  return { insertionMode: e, selectedValue: t };
}
function Ml(e) {
  return Ne(e === "http://www.w3.org/2000/svg" ? 2 : e === "http://www.w3.org/1998/Math/MathML" ? 3 : 0, null);
}
function Cl(e, t, n) {
  switch (t) {
    case "select":
      return Ne(1, n.value != null ? n.value : n.defaultValue);
    case "svg":
      return Ne(2, null);
    case "math":
      return Ne(3, null);
    case "foreignObject":
      return Ne(1, null);
    case "table":
      return Ne(4, null);
    case "thead":
    case "tbody":
    case "tfoot":
      return Ne(5, null);
    case "colgroup":
      return Ne(7, null);
    case "tr":
      return Ne(6, null);
  }
  return 4 <= e.insertionMode || e.insertionMode === 0 ? Ne(1, null) : e;
}
var Vn = M("<!-- -->");
function Cr(e, t, n, r) {
  return t === "" ? r : (r && e.push(Vn), e.push(H(fe(t))), !0);
}
var Er = /* @__PURE__ */ new Map(), El = M(' style="'), br = M(":"), bl = M(";");
function Ho(e, t, n) {
  if (typeof n != "object") throw Error(V(62));
  t = !0;
  for (var r in n) if (ve.call(n, r)) {
    var s = n[r];
    if (s != null && typeof s != "boolean" && s !== "") {
      if (r.indexOf("--") === 0) {
        var o = H(fe(r));
        s = H(fe(("" + s).trim()));
      } else {
        o = r;
        var l = Er.get(o);
        l !== void 0 || (l = M(fe(o.replace(yl, "-$1").toLowerCase().replace(ml, "-ms-"))), Er.set(o, l)), o = l, s = typeof s == "number" ? s === 0 || ve.call(Ft, r) ? H("" + s) : H(s + "px") : H(fe(("" + s).trim()));
      }
      t ? (t = !1, e.push(El, o, br, s)) : e.push(bl, o, br, s);
    }
  }
  t || e.push(Xe);
}
var Ze = M(" "), rt = M('="'), Xe = M('"'), Lr = M('=""');
function je(e, t, n, r) {
  switch (n) {
    case "style":
      Ho(e, t, r);
      return;
    case "defaultValue":
    case "defaultChecked":
    case "innerHTML":
    case "suppressContentEditableWarning":
    case "suppressHydrationWarning":
      return;
  }
  if (!(2 < n.length) || n[0] !== "o" && n[0] !== "O" || n[1] !== "n" && n[1] !== "N") {
    if (t = he.hasOwnProperty(n) ? he[n] : null, t !== null) {
      switch (typeof r) {
        case "function":
        case "symbol":
          return;
        case "boolean":
          if (!t.acceptsBooleans) return;
      }
      switch (n = H(t.attributeName), t.type) {
        case 3:
          r && e.push(Ze, n, Lr);
          break;
        case 4:
          r === !0 ? e.push(Ze, n, Lr) : r !== !1 && e.push(Ze, n, rt, H(fe(r)), Xe);
          break;
        case 5:
          isNaN(r) || e.push(Ze, n, rt, H(fe(r)), Xe);
          break;
        case 6:
          !isNaN(r) && 1 <= r && e.push(Ze, n, rt, H(fe(r)), Xe);
          break;
        default:
          t.sanitizeURL && (r = "" + r), e.push(Ze, n, rt, H(fe(r)), Xe);
      }
    } else if (Vo(n)) {
      switch (typeof r) {
        case "function":
        case "symbol":
          return;
        case "boolean":
          if (t = n.toLowerCase().slice(0, 5), t !== "data-" && t !== "aria-") return;
      }
      e.push(Ze, H(n), rt, H(fe(r)), Xe);
    }
  }
}
var Ue = M(">"), Tr = M("/>");
function Nt(e, t, n) {
  if (t != null) {
    if (n != null) throw Error(V(60));
    if (typeof t != "object" || !("__html" in t)) throw Error(V(61));
    t = t.__html, t != null && e.push(H("" + t));
  }
}
function Ll(e) {
  var t = "";
  return Wo.Children.forEach(e, function(n) {
    n != null && (t += n);
  }), t;
}
var un = M(' selected=""');
function cn(e, t, n, r) {
  e.push(De(n));
  var s = n = null, o;
  for (o in t) if (ve.call(t, o)) {
    var l = t[o];
    if (l != null) switch (o) {
      case "children":
        n = l;
        break;
      case "dangerouslySetInnerHTML":
        s = l;
        break;
      default:
        je(e, r, o, l);
    }
  }
  return e.push(Ue), Nt(e, s, n), typeof n == "string" ? (e.push(H(fe(n))), null) : n;
}
var fn = M(`
`), Tl = /^[a-zA-Z][a-zA-Z:_\.\-\d]*$/, Rr = /* @__PURE__ */ new Map();
function De(e) {
  var t = Rr.get(e);
  if (t === void 0) {
    if (!Tl.test(e)) throw Error(V(65, e));
    t = M("<" + e), Rr.set(e, t);
  }
  return t;
}
var Rl = M("<!DOCTYPE html>");
function Fl(e, t, n, r, s) {
  switch (t) {
    case "select":
      e.push(De("select"));
      var o = null, l = null;
      for (f in n) if (ve.call(n, f)) {
        var i = n[f];
        if (i != null) switch (f) {
          case "children":
            o = i;
            break;
          case "dangerouslySetInnerHTML":
            l = i;
            break;
          case "defaultValue":
          case "value":
            break;
          default:
            je(e, r, f, i);
        }
      }
      return e.push(Ue), Nt(e, l, o), o;
    case "option":
      l = s.selectedValue, e.push(De("option"));
      var u = i = null, c = null, f = null;
      for (o in n) if (ve.call(n, o)) {
        var h = n[o];
        if (h != null) switch (o) {
          case "children":
            i = h;
            break;
          case "selected":
            c = h;
            break;
          case "dangerouslySetInnerHTML":
            f = h;
            break;
          case "value":
            u = h;
          default:
            je(e, r, o, h);
        }
      }
      if (l != null) if (n = u !== null ? "" + u : Ll(i), Mn(l)) {
        for (r = 0; r < l.length; r++)
          if ("" + l[r] === n) {
            e.push(un);
            break;
          }
      } else "" + l === n && e.push(un);
      else c && e.push(un);
      return e.push(Ue), Nt(e, f, i), i;
    case "textarea":
      e.push(De("textarea")), f = l = o = null;
      for (i in n) if (ve.call(n, i) && (u = n[i], u != null)) switch (i) {
        case "children":
          f = u;
          break;
        case "value":
          o = u;
          break;
        case "defaultValue":
          l = u;
          break;
        case "dangerouslySetInnerHTML":
          throw Error(V(91));
        default:
          je(e, r, i, u);
      }
      if (o === null && l !== null && (o = l), e.push(Ue), f != null) {
        if (o != null) throw Error(V(92));
        if (Mn(f) && 1 < f.length) throw Error(V(93));
        o = "" + f;
      }
      return typeof o == "string" && o[0] === `
` && e.push(fn), o !== null && e.push(H(fe("" + o))), null;
    case "input":
      e.push(De("input")), u = f = i = o = null;
      for (l in n) if (ve.call(n, l) && (c = n[l], c != null)) switch (l) {
        case "children":
        case "dangerouslySetInnerHTML":
          throw Error(V(399, "input"));
        case "defaultChecked":
          u = c;
          break;
        case "defaultValue":
          i = c;
          break;
        case "checked":
          f = c;
          break;
        case "value":
          o = c;
          break;
        default:
          je(e, r, l, c);
      }
      return f !== null ? je(
        e,
        r,
        "checked",
        f
      ) : u !== null && je(e, r, "checked", u), o !== null ? je(e, r, "value", o) : i !== null && je(e, r, "value", i), e.push(Tr), null;
    case "menuitem":
      e.push(De("menuitem"));
      for (var x in n) if (ve.call(n, x) && (o = n[x], o != null)) switch (x) {
        case "children":
        case "dangerouslySetInnerHTML":
          throw Error(V(400));
        default:
          je(e, r, x, o);
      }
      return e.push(Ue), null;
    case "title":
      e.push(De("title")), o = null;
      for (h in n) if (ve.call(n, h) && (l = n[h], l != null)) switch (h) {
        case "children":
          o = l;
          break;
        case "dangerouslySetInnerHTML":
          throw Error(V(434));
        default:
          je(e, r, h, l);
      }
      return e.push(Ue), o;
    case "listing":
    case "pre":
      e.push(De(t)), l = o = null;
      for (u in n) if (ve.call(n, u) && (i = n[u], i != null)) switch (u) {
        case "children":
          o = i;
          break;
        case "dangerouslySetInnerHTML":
          l = i;
          break;
        default:
          je(e, r, u, i);
      }
      if (e.push(Ue), l != null) {
        if (o != null) throw Error(V(60));
        if (typeof l != "object" || !("__html" in l)) throw Error(V(61));
        n = l.__html, n != null && (typeof n == "string" && 0 < n.length && n[0] === `
` ? e.push(fn, H(n)) : e.push(H("" + n)));
      }
      return typeof o == "string" && o[0] === `
` && e.push(fn), o;
    case "area":
    case "base":
    case "br":
    case "col":
    case "embed":
    case "hr":
    case "img":
    case "keygen":
    case "link":
    case "meta":
    case "param":
    case "source":
    case "track":
    case "wbr":
      e.push(De(t));
      for (var y in n) if (ve.call(n, y) && (o = n[y], o != null)) switch (y) {
        case "children":
        case "dangerouslySetInnerHTML":
          throw Error(V(399, t));
        default:
          je(e, r, y, o);
      }
      return e.push(Tr), null;
    case "annotation-xml":
    case "color-profile":
    case "font-face":
    case "font-face-src":
    case "font-face-uri":
    case "font-face-format":
    case "font-face-name":
    case "missing-glyph":
      return cn(e, n, t, r);
    case "html":
      return s.insertionMode === 0 && e.push(Rl), cn(e, n, t, r);
    default:
      if (t.indexOf("-") === -1 && typeof n.is != "string") return cn(e, n, t, r);
      e.push(De(t)), l = o = null;
      for (c in n) if (ve.call(n, c) && (i = n[c], i != null)) switch (c) {
        case "children":
          o = i;
          break;
        case "dangerouslySetInnerHTML":
          l = i;
          break;
        case "style":
          Ho(e, r, i);
          break;
        case "suppressContentEditableWarning":
        case "suppressHydrationWarning":
          break;
        default:
          Vo(c) && typeof i != "function" && typeof i != "symbol" && e.push(Ze, H(c), rt, H(fe(i)), Xe);
      }
      return e.push(Ue), Nt(e, l, o), o;
  }
}
var Nl = M("</"), Dl = M(">"), Il = M('<template id="'), _l = M('"></template>'), Al = M("<!--$-->"), Bl = M('<!--$?--><template id="'), Wl = M('"></template>'), zl = M("<!--$!-->"), Ol = M("<!--/$-->"), Vl = M("<template"), Hl = M('"'), Pl = M(' data-dgst="');
M(' data-msg="');
M(' data-stck="');
var Zl = M("></template>");
function Fr(e, t, n) {
  if (R(e, Bl), n === null) throw Error(V(395));
  return R(e, n), ne(e, Wl);
}
var Ul = M('<div hidden id="'), Ql = M('">'), Yl = M("</div>"), Gl = M('<svg aria-hidden="true" style="display:none" id="'), Xl = M('">'), Kl = M("</svg>"), ql = M('<math aria-hidden="true" style="display:none" id="'), Jl = M('">'), ei = M("</math>"), ti = M('<table hidden id="'), ni = M('">'), ri = M("</table>"), oi = M('<table hidden><tbody id="'), si = M('">'), li = M("</tbody></table>"), ii = M('<table hidden><tr id="'), ai = M('">'), ui = M("</tr></table>"), ci = M('<table hidden><colgroup id="'), fi = M('">'), di = M("</colgroup></table>");
function hi(e, t, n, r) {
  switch (n.insertionMode) {
    case 0:
    case 1:
      return R(e, Ul), R(e, t.segmentPrefix), R(e, H(r.toString(16))), ne(e, Ql);
    case 2:
      return R(e, Gl), R(e, t.segmentPrefix), R(e, H(r.toString(16))), ne(e, Xl);
    case 3:
      return R(e, ql), R(e, t.segmentPrefix), R(e, H(r.toString(16))), ne(e, Jl);
    case 4:
      return R(e, ti), R(e, t.segmentPrefix), R(e, H(r.toString(16))), ne(e, ni);
    case 5:
      return R(e, oi), R(e, t.segmentPrefix), R(e, H(r.toString(16))), ne(e, si);
    case 6:
      return R(e, ii), R(e, t.segmentPrefix), R(e, H(r.toString(16))), ne(e, ai);
    case 7:
      return R(
        e,
        ci
      ), R(e, t.segmentPrefix), R(e, H(r.toString(16))), ne(e, fi);
    default:
      throw Error(V(397));
  }
}
function pi(e, t) {
  switch (t.insertionMode) {
    case 0:
    case 1:
      return ne(e, Yl);
    case 2:
      return ne(e, Kl);
    case 3:
      return ne(e, ei);
    case 4:
      return ne(e, ri);
    case 5:
      return ne(e, li);
    case 6:
      return ne(e, ui);
    case 7:
      return ne(e, di);
    default:
      throw Error(V(397));
  }
}
var xi = M('function $RS(a,b){a=document.getElementById(a);b=document.getElementById(b);for(a.parentNode.removeChild(a);a.firstChild;)b.parentNode.insertBefore(a.firstChild,b);b.parentNode.removeChild(b)};$RS("'), yi = M('$RS("'), mi = M('","'), gi = M('")<\/script>'), $i = M('function $RC(a,b){a=document.getElementById(a);b=document.getElementById(b);b.parentNode.removeChild(b);if(a){a=a.previousSibling;var f=a.parentNode,c=a.nextSibling,e=0;do{if(c&&8===c.nodeType){var d=c.data;if("/$"===d)if(0===e)break;else e--;else"$"!==d&&"$?"!==d&&"$!"!==d||e++}d=c.nextSibling;f.removeChild(c);c=d}while(c);for(;b.firstChild;)f.insertBefore(b.firstChild,c);a.data="$";a._reactRetry&&a._reactRetry()}};$RC("'), ki = M('$RC("'), wi = M('","'), vi = M('")<\/script>'), Si = M('function $RX(b,c,d,e){var a=document.getElementById(b);a&&(b=a.previousSibling,b.data="$!",a=a.dataset,c&&(a.dgst=c),d&&(a.msg=d),e&&(a.stck=e),b._reactRetry&&b._reactRetry())};$RX("'), ji = M('$RX("'), Mi = M('"'), Ci = M(")<\/script>"), dn = M(","), Ei = /[<\u2028\u2029]/g;
function hn(e) {
  return JSON.stringify(e).replace(Ei, function(t) {
    switch (t) {
      case "<":
        return "\\u003c";
      case "\u2028":
        return "\\u2028";
      case "\u2029":
        return "\\u2029";
      default:
        throw Error("escapeJSStringsForInstructionScripts encountered a match it does not know how to replace. this means the match regex and the replacement characters are no longer in sync. This is a bug in React");
    }
  });
}
var dt = Object.assign, bi = Symbol.for("react.element"), Po = Symbol.for("react.portal"), Zo = Symbol.for("react.fragment"), Uo = Symbol.for("react.strict_mode"), Qo = Symbol.for("react.profiler"), Yo = Symbol.for("react.provider"), Go = Symbol.for("react.context"), Xo = Symbol.for("react.forward_ref"), Ko = Symbol.for("react.suspense"), qo = Symbol.for("react.suspense_list"), Jo = Symbol.for("react.memo"), Hn = Symbol.for("react.lazy"), Li = Symbol.for("react.scope"), Ti = Symbol.for("react.debug_trace_mode"), Ri = Symbol.for("react.legacy_hidden"), Fi = Symbol.for("react.default_value"), Nr = Symbol.iterator;
function Cn(e) {
  if (e == null) return null;
  if (typeof e == "function") return e.displayName || e.name || null;
  if (typeof e == "string") return e;
  switch (e) {
    case Zo:
      return "Fragment";
    case Po:
      return "Portal";
    case Qo:
      return "Profiler";
    case Uo:
      return "StrictMode";
    case Ko:
      return "Suspense";
    case qo:
      return "SuspenseList";
  }
  if (typeof e == "object") switch (e.$$typeof) {
    case Go:
      return (e.displayName || "Context") + ".Consumer";
    case Yo:
      return (e._context.displayName || "Context") + ".Provider";
    case Xo:
      var t = e.render;
      return e = e.displayName, e || (e = t.displayName || t.name || "", e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef"), e;
    case Jo:
      return t = e.displayName || null, t !== null ? t : Cn(e.type) || "Memo";
    case Hn:
      t = e._payload, e = e._init;
      try {
        return Cn(e(t));
      } catch {
      }
  }
  return null;
}
var es = {};
function Dr(e, t) {
  if (e = e.contextTypes, !e) return es;
  var n = {}, r;
  for (r in e) n[r] = t[r];
  return n;
}
var Je = null;
function tn(e, t) {
  if (e !== t) {
    e.context._currentValue = e.parentValue, e = e.parent;
    var n = t.parent;
    if (e === null) {
      if (n !== null) throw Error(V(401));
    } else {
      if (n === null) throw Error(V(401));
      tn(e, n);
    }
    t.context._currentValue = t.value;
  }
}
function ts(e) {
  e.context._currentValue = e.parentValue, e = e.parent, e !== null && ts(e);
}
function ns(e) {
  var t = e.parent;
  t !== null && ns(t), e.context._currentValue = e.value;
}
function rs(e, t) {
  if (e.context._currentValue = e.parentValue, e = e.parent, e === null) throw Error(V(402));
  e.depth === t.depth ? tn(e, t) : rs(e, t);
}
function os(e, t) {
  var n = t.parent;
  if (n === null) throw Error(V(402));
  e.depth === n.depth ? tn(e, n) : os(e, n), t.context._currentValue = t.value;
}
function Zt(e) {
  var t = Je;
  t !== e && (t === null ? ns(e) : e === null ? ts(t) : t.depth === e.depth ? tn(t, e) : t.depth > e.depth ? rs(t, e) : os(t, e), Je = e);
}
var Ir = { isMounted: function() {
  return !1;
}, enqueueSetState: function(e, t) {
  e = e._reactInternals, e.queue !== null && e.queue.push(t);
}, enqueueReplaceState: function(e, t) {
  e = e._reactInternals, e.replace = !0, e.queue = [t];
}, enqueueForceUpdate: function() {
} };
function _r(e, t, n, r) {
  var s = e.state !== void 0 ? e.state : null;
  e.updater = Ir, e.props = n, e.state = s;
  var o = { queue: [], replace: !1 };
  e._reactInternals = o;
  var l = t.contextType;
  if (e.context = typeof l == "object" && l !== null ? l._currentValue : r, l = t.getDerivedStateFromProps, typeof l == "function" && (l = l(n, s), s = l == null ? s : dt({}, s, l), e.state = s), typeof t.getDerivedStateFromProps != "function" && typeof e.getSnapshotBeforeUpdate != "function" && (typeof e.UNSAFE_componentWillMount == "function" || typeof e.componentWillMount == "function")) if (t = e.state, typeof e.componentWillMount == "function" && e.componentWillMount(), typeof e.UNSAFE_componentWillMount == "function" && e.UNSAFE_componentWillMount(), t !== e.state && Ir.enqueueReplaceState(e, e.state, null), o.queue !== null && 0 < o.queue.length) if (t = o.queue, l = o.replace, o.queue = null, o.replace = !1, l && t.length === 1) e.state = t[0];
  else {
    for (o = l ? t[0] : e.state, s = !0, l = l ? 1 : 0; l < t.length; l++) {
      var i = t[l];
      i = typeof i == "function" ? i.call(e, o, n, r) : i, i != null && (s ? (s = !1, o = dt({}, o, i)) : dt(o, i));
    }
    e.state = o;
  }
  else o.queue = null;
}
var Ni = { id: 1, overflow: "" };
function En(e, t, n) {
  var r = e.id;
  e = e.overflow;
  var s = 32 - Dt(r) - 1;
  r &= ~(1 << s), n += 1;
  var o = 32 - Dt(t) + s;
  if (30 < o) {
    var l = s - s % 5;
    return o = (r & (1 << l) - 1).toString(32), r >>= l, s -= l, { id: 1 << 32 - Dt(t) + s | n << s | r, overflow: o + e };
  }
  return { id: 1 << o | n << s | r, overflow: e };
}
var Dt = Math.clz32 ? Math.clz32 : _i, Di = Math.log, Ii = Math.LN2;
function _i(e) {
  return e >>>= 0, e === 0 ? 32 : 31 - (Di(e) / Ii | 0) | 0;
}
function Ai(e, t) {
  return e === t && (e !== 0 || 1 / e === 1 / t) || e !== e && t !== t;
}
var Bi = typeof Object.is == "function" ? Object.is : Ai, Oe = null, Pn = null, It = null, te = null, ut = !1, Ut = !1, yt = 0, Ye = null, nn = 0;
function Ke() {
  if (Oe === null) throw Error(V(321));
  return Oe;
}
function Ar() {
  if (0 < nn) throw Error(V(312));
  return { memoizedState: null, queue: null, next: null };
}
function Zn() {
  return te === null ? It === null ? (ut = !1, It = te = Ar()) : (ut = !0, te = It) : te.next === null ? (ut = !1, te = te.next = Ar()) : (ut = !0, te = te.next), te;
}
function Un() {
  Pn = Oe = null, Ut = !1, It = null, nn = 0, te = Ye = null;
}
function ss(e, t) {
  return typeof t == "function" ? t(e) : t;
}
function Br(e, t, n) {
  if (Oe = Ke(), te = Zn(), ut) {
    var r = te.queue;
    if (t = r.dispatch, Ye !== null && (n = Ye.get(r), n !== void 0)) {
      Ye.delete(r), r = te.memoizedState;
      do
        r = e(r, n.action), n = n.next;
      while (n !== null);
      return te.memoizedState = r, [r, t];
    }
    return [te.memoizedState, t];
  }
  return e = e === ss ? typeof t == "function" ? t() : t : n !== void 0 ? n(t) : t, te.memoizedState = e, e = te.queue = { last: null, dispatch: null }, e = e.dispatch = Wi.bind(null, Oe, e), [te.memoizedState, e];
}
function Wr(e, t) {
  if (Oe = Ke(), te = Zn(), t = t === void 0 ? null : t, te !== null) {
    var n = te.memoizedState;
    if (n !== null && t !== null) {
      var r = n[1];
      e: if (r === null) r = !1;
      else {
        for (var s = 0; s < r.length && s < t.length; s++) if (!Bi(t[s], r[s])) {
          r = !1;
          break e;
        }
        r = !0;
      }
      if (r) return n[0];
    }
  }
  return e = e(), te.memoizedState = [e, t], e;
}
function Wi(e, t, n) {
  if (25 <= nn) throw Error(V(301));
  if (e === Oe) if (Ut = !0, e = { action: n, next: null }, Ye === null && (Ye = /* @__PURE__ */ new Map()), n = Ye.get(t), n === void 0) Ye.set(t, e);
  else {
    for (t = n; t.next !== null; ) t = t.next;
    t.next = e;
  }
}
function zi() {
  throw Error(V(394));
}
function wt() {
}
var zr = { readContext: function(e) {
  return e._currentValue;
}, useContext: function(e) {
  return Ke(), e._currentValue;
}, useMemo: Wr, useReducer: Br, useRef: function(e) {
  Oe = Ke(), te = Zn();
  var t = te.memoizedState;
  return t === null ? (e = { current: e }, te.memoizedState = e) : t;
}, useState: function(e) {
  return Br(ss, e);
}, useInsertionEffect: wt, useLayoutEffect: function() {
}, useCallback: function(e, t) {
  return Wr(function() {
    return e;
  }, t);
}, useImperativeHandle: wt, useEffect: wt, useDebugValue: wt, useDeferredValue: function(e) {
  return Ke(), e;
}, useTransition: function() {
  return Ke(), [!1, zi];
}, useId: function() {
  var e = Pn.treeContext, t = e.overflow;
  e = e.id, e = (e & ~(1 << 32 - Dt(e) - 1)).toString(32) + t;
  var n = _t;
  if (n === null) throw Error(V(404));
  return t = yt++, e = ":" + n.idPrefix + "R" + e, 0 < t && (e += "H" + t.toString(32)), e + ":";
}, useMutableSource: function(e, t) {
  return Ke(), t(e._source);
}, useSyncExternalStore: function(e, t, n) {
  if (n === void 0) throw Error(V(407));
  return n();
} }, _t = null, pn = Wo.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentDispatcher;
function Oi(e) {
  return console.error(e), null;
}
function ct() {
}
function Vi(e, t, n, r, s, o, l, i, u) {
  var c = [], f = /* @__PURE__ */ new Set();
  return t = { destination: null, responseState: t, progressiveChunkSize: r === void 0 ? 12800 : r, status: 0, fatalError: null, nextSegmentId: 0, allPendingTasks: 0, pendingRootTasks: 0, completedRootSegment: null, abortableTasks: f, pingedTasks: c, clientRenderedBoundaries: [], completedBoundaries: [], partialBoundaries: [], onError: s === void 0 ? Oi : s, onAllReady: o === void 0 ? ct : o, onShellReady: l === void 0 ? ct : l, onShellError: i === void 0 ? ct : i, onFatalError: u === void 0 ? ct : u }, n = Qt(t, 0, null, n, !1, !1), n.parentFlushed = !0, e = Qn(t, e, null, n, f, es, null, Ni), c.push(e), t;
}
function Qn(e, t, n, r, s, o, l, i) {
  e.allPendingTasks++, n === null ? e.pendingRootTasks++ : n.pendingTasks++;
  var u = { node: t, ping: function() {
    var c = e.pingedTasks;
    c.push(u), c.length === 1 && as(e);
  }, blockedBoundary: n, blockedSegment: r, abortSet: s, legacyContext: o, context: l, treeContext: i };
  return s.add(u), u;
}
function Qt(e, t, n, r, s, o) {
  return { status: 0, id: -1, index: t, parentFlushed: !1, chunks: [], children: [], formatContext: r, boundary: n, lastPushedText: s, textEmbedded: o };
}
function mt(e, t) {
  if (e = e.onError(t), e != null && typeof e != "string") throw Error('onError returned something with a type other than "string". onError should return a string and may return null or undefined but must not return anything else. It received something of type "' + typeof e + '" instead');
  return e;
}
function Yt(e, t) {
  var n = e.onShellError;
  n(t), n = e.onFatalError, n(t), e.destination !== null ? (e.status = 2, Oo(e.destination, t)) : (e.status = 1, e.fatalError = t);
}
function Or(e, t, n, r, s) {
  for (Oe = {}, Pn = t, yt = 0, e = n(r, s); Ut; ) Ut = !1, yt = 0, nn += 1, te = null, e = n(r, s);
  return Un(), e;
}
function Vr(e, t, n, r) {
  var s = n.render(), o = r.childContextTypes;
  if (o != null) {
    var l = t.legacyContext;
    if (typeof n.getChildContext != "function") r = l;
    else {
      n = n.getChildContext();
      for (var i in n) if (!(i in o)) throw Error(V(108, Cn(r) || "Unknown", i));
      r = dt({}, l, n);
    }
    t.legacyContext = r, be(e, t, s), t.legacyContext = l;
  } else be(e, t, s);
}
function Hr(e, t) {
  if (e && e.defaultProps) {
    t = dt({}, t), e = e.defaultProps;
    for (var n in e) t[n] === void 0 && (t[n] = e[n]);
    return t;
  }
  return t;
}
function bn(e, t, n, r, s) {
  if (typeof n == "function") if (n.prototype && n.prototype.isReactComponent) {
    s = Dr(n, t.legacyContext);
    var o = n.contextType;
    o = new n(r, typeof o == "object" && o !== null ? o._currentValue : s), _r(o, n, r, s), Vr(e, t, o, n);
  } else {
    o = Dr(n, t.legacyContext), s = Or(e, t, n, r, o);
    var l = yt !== 0;
    if (typeof s == "object" && s !== null && typeof s.render == "function" && s.$$typeof === void 0) _r(s, n, r, o), Vr(e, t, s, n);
    else if (l) {
      r = t.treeContext, t.treeContext = En(r, 1, 0);
      try {
        be(e, t, s);
      } finally {
        t.treeContext = r;
      }
    } else be(e, t, s);
  }
  else if (typeof n == "string") {
    switch (s = t.blockedSegment, o = Fl(s.chunks, n, r, e.responseState, s.formatContext), s.lastPushedText = !1, l = s.formatContext, s.formatContext = Cl(l, n, r), Ln(e, t, o), s.formatContext = l, n) {
      case "area":
      case "base":
      case "br":
      case "col":
      case "embed":
      case "hr":
      case "img":
      case "input":
      case "keygen":
      case "link":
      case "meta":
      case "param":
      case "source":
      case "track":
      case "wbr":
        break;
      default:
        s.chunks.push(Nl, H(n), Dl);
    }
    s.lastPushedText = !1;
  } else {
    switch (n) {
      case Ri:
      case Ti:
      case Uo:
      case Qo:
      case Zo:
        be(e, t, r.children);
        return;
      case qo:
        be(e, t, r.children);
        return;
      case Li:
        throw Error(V(343));
      case Ko:
        e: {
          n = t.blockedBoundary, s = t.blockedSegment, o = r.fallback, r = r.children, l = /* @__PURE__ */ new Set();
          var i = { id: null, rootSegmentID: -1, parentFlushed: !1, pendingTasks: 0, forceClientRender: !1, completedSegments: [], byteSize: 0, fallbackAbortableTasks: l, errorDigest: null }, u = Qt(e, s.chunks.length, i, s.formatContext, !1, !1);
          s.children.push(u), s.lastPushedText = !1;
          var c = Qt(e, 0, null, s.formatContext, !1, !1);
          c.parentFlushed = !0, t.blockedBoundary = i, t.blockedSegment = c;
          try {
            if (Ln(
              e,
              t,
              r
            ), c.lastPushedText && c.textEmbedded && c.chunks.push(Vn), c.status = 1, Gt(i, c), i.pendingTasks === 0) break e;
          } catch (f) {
            c.status = 4, i.forceClientRender = !0, i.errorDigest = mt(e, f);
          } finally {
            t.blockedBoundary = n, t.blockedSegment = s;
          }
          t = Qn(e, o, n, u, l, t.legacyContext, t.context, t.treeContext), e.pingedTasks.push(t);
        }
        return;
    }
    if (typeof n == "object" && n !== null) switch (n.$$typeof) {
      case Xo:
        if (r = Or(e, t, n.render, r, s), yt !== 0) {
          n = t.treeContext, t.treeContext = En(n, 1, 0);
          try {
            be(e, t, r);
          } finally {
            t.treeContext = n;
          }
        } else be(e, t, r);
        return;
      case Jo:
        n = n.type, r = Hr(n, r), bn(e, t, n, r, s);
        return;
      case Yo:
        if (s = r.children, n = n._context, r = r.value, o = n._currentValue, n._currentValue = r, l = Je, Je = r = { parent: l, depth: l === null ? 0 : l.depth + 1, context: n, parentValue: o, value: r }, t.context = r, be(e, t, s), e = Je, e === null) throw Error(V(403));
        r = e.parentValue, e.context._currentValue = r === Fi ? e.context._defaultValue : r, e = Je = e.parent, t.context = e;
        return;
      case Go:
        r = r.children, r = r(n._currentValue), be(e, t, r);
        return;
      case Hn:
        s = n._init, n = s(n._payload), r = Hr(n, r), bn(e, t, n, r, void 0);
        return;
    }
    throw Error(V(
      130,
      n == null ? n : typeof n,
      ""
    ));
  }
}
function be(e, t, n) {
  if (t.node = n, typeof n == "object" && n !== null) {
    switch (n.$$typeof) {
      case bi:
        bn(e, t, n.type, n.props, n.ref);
        return;
      case Po:
        throw Error(V(257));
      case Hn:
        var r = n._init;
        n = r(n._payload), be(e, t, n);
        return;
    }
    if (Mn(n)) {
      Pr(e, t, n);
      return;
    }
    if (n === null || typeof n != "object" ? r = null : (r = Nr && n[Nr] || n["@@iterator"], r = typeof r == "function" ? r : null), r && (r = r.call(n))) {
      if (n = r.next(), !n.done) {
        var s = [];
        do
          s.push(n.value), n = r.next();
        while (!n.done);
        Pr(e, t, s);
      }
      return;
    }
    throw e = Object.prototype.toString.call(n), Error(V(31, e === "[object Object]" ? "object with keys {" + Object.keys(n).join(", ") + "}" : e));
  }
  typeof n == "string" ? (r = t.blockedSegment, r.lastPushedText = Cr(t.blockedSegment.chunks, n, e.responseState, r.lastPushedText)) : typeof n == "number" && (r = t.blockedSegment, r.lastPushedText = Cr(t.blockedSegment.chunks, "" + n, e.responseState, r.lastPushedText));
}
function Pr(e, t, n) {
  for (var r = n.length, s = 0; s < r; s++) {
    var o = t.treeContext;
    t.treeContext = En(o, r, s);
    try {
      Ln(e, t, n[s]);
    } finally {
      t.treeContext = o;
    }
  }
}
function Ln(e, t, n) {
  var r = t.blockedSegment.formatContext, s = t.legacyContext, o = t.context;
  try {
    return be(e, t, n);
  } catch (u) {
    if (Un(), typeof u == "object" && u !== null && typeof u.then == "function") {
      n = u;
      var l = t.blockedSegment, i = Qt(e, l.chunks.length, null, l.formatContext, l.lastPushedText, !0);
      l.children.push(i), l.lastPushedText = !1, e = Qn(e, t.node, t.blockedBoundary, i, t.abortSet, t.legacyContext, t.context, t.treeContext).ping, n.then(e, e), t.blockedSegment.formatContext = r, t.legacyContext = s, t.context = o, Zt(o);
    } else throw t.blockedSegment.formatContext = r, t.legacyContext = s, t.context = o, Zt(o), u;
  }
}
function Hi(e) {
  var t = e.blockedBoundary;
  e = e.blockedSegment, e.status = 3, is(this, t, e);
}
function ls(e, t, n) {
  var r = e.blockedBoundary;
  e.blockedSegment.status = 3, r === null ? (t.allPendingTasks--, t.status !== 2 && (t.status = 2, t.destination !== null && t.destination.close())) : (r.pendingTasks--, r.forceClientRender || (r.forceClientRender = !0, e = n === void 0 ? Error(V(432)) : n, r.errorDigest = t.onError(e), r.parentFlushed && t.clientRenderedBoundaries.push(r)), r.fallbackAbortableTasks.forEach(function(s) {
    return ls(s, t, n);
  }), r.fallbackAbortableTasks.clear(), t.allPendingTasks--, t.allPendingTasks === 0 && (r = t.onAllReady, r()));
}
function Gt(e, t) {
  if (t.chunks.length === 0 && t.children.length === 1 && t.children[0].boundary === null) {
    var n = t.children[0];
    n.id = t.id, n.parentFlushed = !0, n.status === 1 && Gt(e, n);
  } else e.completedSegments.push(t);
}
function is(e, t, n) {
  if (t === null) {
    if (n.parentFlushed) {
      if (e.completedRootSegment !== null) throw Error(V(389));
      e.completedRootSegment = n;
    }
    e.pendingRootTasks--, e.pendingRootTasks === 0 && (e.onShellError = ct, t = e.onShellReady, t());
  } else t.pendingTasks--, t.forceClientRender || (t.pendingTasks === 0 ? (n.parentFlushed && n.status === 1 && Gt(t, n), t.parentFlushed && e.completedBoundaries.push(t), t.fallbackAbortableTasks.forEach(Hi, e), t.fallbackAbortableTasks.clear()) : n.parentFlushed && n.status === 1 && (Gt(t, n), t.completedSegments.length === 1 && t.parentFlushed && e.partialBoundaries.push(t)));
  e.allPendingTasks--, e.allPendingTasks === 0 && (e = e.onAllReady, e());
}
function as(e) {
  if (e.status !== 2) {
    var t = Je, n = pn.current;
    pn.current = zr;
    var r = _t;
    _t = e.responseState;
    try {
      var s = e.pingedTasks, o;
      for (o = 0; o < s.length; o++) {
        var l = s[o], i = e, u = l.blockedSegment;
        if (u.status === 0) {
          Zt(l.context);
          try {
            be(i, l, l.node), u.lastPushedText && u.textEmbedded && u.chunks.push(Vn), l.abortSet.delete(l), u.status = 1, is(i, l.blockedBoundary, u);
          } catch (m) {
            if (Un(), typeof m == "object" && m !== null && typeof m.then == "function") {
              var c = l.ping;
              m.then(c, c);
            } else {
              l.abortSet.delete(l), u.status = 4;
              var f = l.blockedBoundary, h = m, x = mt(i, h);
              if (f === null ? Yt(i, h) : (f.pendingTasks--, f.forceClientRender || (f.forceClientRender = !0, f.errorDigest = x, f.parentFlushed && i.clientRenderedBoundaries.push(f))), i.allPendingTasks--, i.allPendingTasks === 0) {
                var y = i.onAllReady;
                y();
              }
            }
          } finally {
          }
        }
      }
      s.splice(0, o), e.destination !== null && Yn(e, e.destination);
    } catch (m) {
      mt(e, m), Yt(e, m);
    } finally {
      _t = r, pn.current = n, n === zr && Zt(t);
    }
  }
}
function vt(e, t, n) {
  switch (n.parentFlushed = !0, n.status) {
    case 0:
      var r = n.id = e.nextSegmentId++;
      return n.lastPushedText = !1, n.textEmbedded = !1, e = e.responseState, R(t, Il), R(t, e.placeholderPrefix), e = H(r.toString(16)), R(t, e), ne(t, _l);
    case 1:
      n.status = 2;
      var s = !0;
      r = n.chunks;
      var o = 0;
      n = n.children;
      for (var l = 0; l < n.length; l++) {
        for (s = n[l]; o < s.index; o++) R(t, r[o]);
        s = rn(e, t, s);
      }
      for (; o < r.length - 1; o++) R(t, r[o]);
      return o < r.length && (s = ne(t, r[o])), s;
    default:
      throw Error(V(390));
  }
}
function rn(e, t, n) {
  var r = n.boundary;
  if (r === null) return vt(e, t, n);
  if (r.parentFlushed = !0, r.forceClientRender) r = r.errorDigest, ne(t, zl), R(t, Vl), r && (R(t, Pl), R(t, H(fe(r))), R(t, Hl)), ne(t, Zl), vt(e, t, n);
  else if (0 < r.pendingTasks) {
    r.rootSegmentID = e.nextSegmentId++, 0 < r.completedSegments.length && e.partialBoundaries.push(r);
    var s = e.responseState, o = s.nextSuspenseID++;
    s = M(s.boundaryPrefix + o.toString(16)), r = r.id = s, Fr(t, e.responseState, r), vt(e, t, n);
  } else if (r.byteSize > e.progressiveChunkSize) r.rootSegmentID = e.nextSegmentId++, e.completedBoundaries.push(r), Fr(t, e.responseState, r.id), vt(e, t, n);
  else {
    if (ne(t, Al), n = r.completedSegments, n.length !== 1) throw Error(V(391));
    rn(e, t, n[0]);
  }
  return ne(t, Ol);
}
function Zr(e, t, n) {
  return hi(t, e.responseState, n.formatContext, n.id), rn(e, t, n), pi(t, n.formatContext);
}
function Ur(e, t, n) {
  for (var r = n.completedSegments, s = 0; s < r.length; s++) us(e, t, n, r[s]);
  if (r.length = 0, e = e.responseState, r = n.id, n = n.rootSegmentID, R(t, e.startInlineScript), e.sentCompleteBoundaryFunction ? R(t, ki) : (e.sentCompleteBoundaryFunction = !0, R(t, $i)), r === null) throw Error(V(395));
  return n = H(n.toString(16)), R(t, r), R(t, wi), R(t, e.segmentPrefix), R(t, n), ne(t, vi);
}
function us(e, t, n, r) {
  if (r.status === 2) return !0;
  var s = r.id;
  if (s === -1) {
    if ((r.id = n.rootSegmentID) === -1) throw Error(V(392));
    return Zr(e, t, r);
  }
  return Zr(e, t, r), e = e.responseState, R(t, e.startInlineScript), e.sentCompleteSegmentFunction ? R(t, yi) : (e.sentCompleteSegmentFunction = !0, R(t, xi)), R(t, e.segmentPrefix), s = H(s.toString(16)), R(t, s), R(t, mi), R(t, e.placeholderPrefix), R(t, s), ne(t, gi);
}
function Yn(e, t) {
  Ce = new Uint8Array(512), Ee = 0;
  try {
    var n = e.completedRootSegment;
    if (n !== null && e.pendingRootTasks === 0) {
      rn(e, t, n), e.completedRootSegment = null;
      var r = e.responseState.bootstrapChunks;
      for (n = 0; n < r.length - 1; n++) R(t, r[n]);
      n < r.length && ne(t, r[n]);
    }
    var s = e.clientRenderedBoundaries, o;
    for (o = 0; o < s.length; o++) {
      var l = s[o];
      r = t;
      var i = e.responseState, u = l.id, c = l.errorDigest, f = l.errorMessage, h = l.errorComponentStack;
      if (R(r, i.startInlineScript), i.sentClientRenderFunction ? R(r, ji) : (i.sentClientRenderFunction = !0, R(
        r,
        Si
      )), u === null) throw Error(V(395));
      R(r, u), R(r, Mi), (c || f || h) && (R(r, dn), R(r, H(hn(c || "")))), (f || h) && (R(r, dn), R(r, H(hn(f || "")))), h && (R(r, dn), R(r, H(hn(h)))), ne(r, Ci);
    }
    s.splice(0, o);
    var x = e.completedBoundaries;
    for (o = 0; o < x.length; o++) Ur(e, t, x[o]);
    x.splice(0, o), vr(t), Ce = new Uint8Array(512), Ee = 0;
    var y = e.partialBoundaries;
    for (o = 0; o < y.length; o++) {
      var m = y[o];
      e: {
        s = e, l = t;
        var C = m.completedSegments;
        for (i = 0; i < C.length; i++) if (!us(
          s,
          l,
          m,
          C[i]
        )) {
          i++, C.splice(0, i);
          var S = !1;
          break e;
        }
        C.splice(0, i), S = !0;
      }
      if (!S) {
        e.destination = null, o++, y.splice(0, o);
        return;
      }
    }
    y.splice(0, o);
    var b = e.completedBoundaries;
    for (o = 0; o < b.length; o++) Ur(e, t, b[o]);
    b.splice(0, o);
  } finally {
    vr(t), e.allPendingTasks === 0 && e.pingedTasks.length === 0 && e.clientRenderedBoundaries.length === 0 && e.completedBoundaries.length === 0 && t.close();
  }
}
function Qr(e, t) {
  try {
    var n = e.abortableTasks;
    n.forEach(function(r) {
      return ls(r, e, t);
    }), n.clear(), e.destination !== null && Yn(e, e.destination);
  } catch (r) {
    mt(e, r), Yt(e, r);
  }
}
Wn.renderToReadableStream = function(e, t) {
  return new Promise(function(n, r) {
    var s, o, l = new Promise(function(f, h) {
      o = f, s = h;
    }), i = Vi(e, jl(t ? t.identifierPrefix : void 0, t ? t.nonce : void 0, t ? t.bootstrapScriptContent : void 0, t ? t.bootstrapScripts : void 0, t ? t.bootstrapModules : void 0), Ml(t ? t.namespaceURI : void 0), t ? t.progressiveChunkSize : void 0, t ? t.onError : void 0, o, function() {
      var f = new ReadableStream({ type: "bytes", pull: function(h) {
        if (i.status === 1) i.status = 2, Oo(h, i.fatalError);
        else if (i.status !== 2 && i.destination === null) {
          i.destination = h;
          try {
            Yn(i, h);
          } catch (x) {
            mt(i, x), Yt(i, x);
          }
        }
      }, cancel: function() {
        Qr(i);
      } }, { highWaterMark: 0 });
      f.allReady = l, n(f);
    }, function(f) {
      l.catch(function() {
      }), r(f);
    }, s);
    if (t && t.signal) {
      var u = t.signal, c = function() {
        Qr(i, u.reason), u.removeEventListener("abort", c);
      };
      u.addEventListener("abort", c);
    }
    as(i);
  });
};
Wn.version = "18.3.1";
var st, cs;
st = ot, cs = Wn;
st.version;
st.renderToString;
var Pi = st.renderToStaticMarkup;
st.renderToNodeStream;
st.renderToStaticNodeStream;
cs.renderToReadableStream;
const Zi = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], Yr = 255 / 31;
async function Gr(e, { size: t = 0, width: n = t, height: r = t, alpha: s }) {
  const o = Pi(e).replace("<svg ", `<svg width="${n}" height="${r}" `), l = new Image();
  l.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(o)}`, await l.decode();
  const i = document.createElement("canvas");
  i.width = n, i.height = r;
  const u = i.getContext("2d", { willReadFrequently: !0 });
  if (!u) return l.src;
  u.drawImage(l, 0, 0, n, r);
  const c = u.getImageData(0, 0, n, r), f = c.data;
  for (let h = 0; h < r; h++)
    for (let x = 0; x < n; x++) {
      const y = (h * n + x) * 4, m = Zi[(h & 3) * 4 + (x & 3)] / 16 - 0.47, C = f[y + 3];
      {
        if (C < 128) {
          f[y + 3] = 0;
          continue;
        }
        f[y + 3] = 255;
        for (let S = 0; S < 3; S++) f[y + S] = Math.min(255, Math.round(Math.round(f[y + S] / Yr + m) * Yr));
      }
    }
  return u.putImageData(c, 0, 0), i.toDataURL("image/png");
}
const Xr = "(max-width: 640px), (max-height: 500px) and (pointer: coarse)";
function Ui() {
  const [e, t] = U.useState(() => typeof window < "u" && window.matchMedia(Xr).matches);
  return U.useEffect(() => {
    const n = window.matchMedia(Xr), r = () => t(n.matches);
    return n.addEventListener("change", r), () => n.removeEventListener("change", r);
  }, []), e;
}
function Be(e) {
  let t = e >>> 0;
  return () => {
    t = t + 1831565813 >>> 0;
    let n = t;
    return n = Math.imul(n ^ n >>> 15, n | 1), n ^= n + Math.imul(n ^ n >>> 7, n | 61), ((n ^ n >>> 14) >>> 0) / 4294967296;
  };
}
const gt = 56, Xt = 28, Ae = 3, ke = (Ae / 2) ** 2, Qi = 2 / Ae, ce = { x0: -21, x1: 16, y0: -8.5, y1: 18.5 }, fs = 34, Gn = (ce.x1 - ce.x0) * Ae, on = (ce.y1 - ce.y0) * Ae, ds = 300, Xn = 40, Yi = on * (gt / 2) + Xn, Ve = (Gn + on) * (gt / 2) + Xn * 2, et = (Gn + on) * (Xt / 2) + fs + ds + Xn;
function ht(e, t) {
  return { x: Yi + (e - t) * gt / 2, y: ds + (e + t) * Xt / 2 };
}
const hs = (e, t) => ({ u: (e - ce.x0) * Ae, v: (ce.y1 - t) * Ae }), D = (e, t) => {
  const n = hs(e, t);
  return ht(n.u, n.v);
}, Kr = (e) => -6.75 + 0.18 * Math.sin(e * 0.9) + (e > 6 ? (e - 6) * 0.14 : 0), xn = (e) => -12.6 + 0.4 * Math.sin(e / 1.7), yn = (e) => 3.6 + 0.45 * Math.sin(e / 2), St = 0.42;
function Le(e, t) {
  return t < Kr(e) || Math.abs(e - xn(t)) < St || t < 12.5 && Math.abs(e - yn(t)) < St ? "water" : t < Kr(e) + 0.35 || Math.abs(e - xn(t)) < St + 0.35 || t < 12.5 && Math.abs(e - yn(t)) < St + 0.35 ? "shore" : e > -1.6 && e < 0.8 && t > -7.8 && t < -7.15 || Math.abs(e - xn(t)) < 1.6 || t < 12.5 && Math.abs(e - yn(t)) < 1.5 || e > -10.8 && e < -9.1 && t > -2.8 && t < -0.4 ? "park" : e > -1.8 && e < 1.8 && t > -6.2 && t < -2.6 ? "paved" : "grass";
}
const qr = (e, t) => Le(e, t) === "water", Jr = 0.2;
function Gi() {
  const e = (n, r) => [n, r].sort().join("|"), t = /* @__PURE__ */ new Map();
  for (const n of _e)
    for (let r = 1; r < n.stations.length; r++) {
      const s = e(n.stations[r - 1].name, n.stations[r].name);
      t.set(s, [...t.get(s) ?? [], n.id]);
    }
  return _e.map((n) => {
    const r = n.stations.map((o, l) => {
      let i = 0, u = 0;
      for (const c of [l - 1, l + 1]) {
        if (c < 0 || c >= n.stations.length) continue;
        const f = n.stations[c], h = t.get(e(o.name, f.name)) ?? [];
        if (h.length < 2) continue;
        const x = f.x - o.x, y = f.y - o.y, m = Math.hypot(x, y) || 1, C = h.indexOf(n.id) === 0 ? 1 : -1;
        i = -y / m * Jr * C, u = x / m * Jr * C;
      }
      return { x: o.x + i, y: o.y + u };
    }), s = [0];
    for (let o = 1; o < r.length; o++) s.push(s[o - 1] + Math.hypot(r[o].x - r[o - 1].x, r[o].y - r[o - 1].y));
    return { line: n, pts: r, cum: s };
  });
}
function Ie(e, t) {
  const n = Math.max(0, Math.min(e.cum[e.cum.length - 1], t));
  let r = 0;
  for (; r < e.cum.length - 2 && e.cum[r + 1] < n; ) r++;
  const s = e.pts[r], o = e.pts[r + 1], l = e.cum[r + 1] - e.cum[r] || 1, i = (n - e.cum[r]) / l;
  return { x: s.x + (o.x - s.x) * i, y: s.y + (o.y - s.y) * i, hx: (o.x - s.x) / l, hy: (o.y - s.y) / l };
}
const Te = 0.1, jt = (e, t, n, r, s) => {
  const o = 1 - s;
  return {
    x: o * o * o * e.x + 3 * o * o * s * t.x + 3 * o * s * s * n.x + s * s * s * r.x,
    y: o * o * o * e.y + 3 * o * o * s * t.y + 3 * o * s * s * n.y + s * s * s * r.y
  };
};
function Kt(e, t, n, r) {
  const s = Ie(e, t), o = { x: s.hx * n, y: s.hy * n }, l = { x: -o.y, y: o.x }, i = { x: s.x + l.x * Te, y: s.y + l.y * Te }, u = { x: s.x - l.x * Te, y: s.y - l.y * Te }, c = [];
  if (!r) {
    const S = { x: s.x + o.x * 0.28, y: s.y + o.y * 0.28 };
    for (let b = 1; b <= 10; b++) c.push(jt(i, { x: i.x + o.x * 0.14, y: i.y + o.y * 0.14 }, { x: S.x + l.x * Te, y: S.y + l.y * Te }, S, b / 10));
    for (let b = 1; b < 10; b++) c.push(jt(S, { x: S.x - l.x * Te, y: S.y - l.y * Te }, { x: u.x + o.x * 0.14, y: u.y + o.y * 0.14 }, u, b / 10));
    return c;
  }
  const f = 0.5, h = 0.7, x = { x: s.x + o.x * h, y: s.y + o.y * h }, y = { x: x.x + l.x * f, y: x.y + l.y * f }, m = { x: x.x - l.x * f, y: x.y - l.y * f }, C = h / 2;
  for (let S = 1; S <= 12; S++) c.push(jt(i, { x: i.x + o.x * C, y: i.y + o.y * C }, { x: y.x - o.x * C, y: y.y - o.y * C }, y, S / 12));
  for (let S = 1; S < 24; S++) {
    const b = Math.PI / 2 - Math.PI * S / 24;
    c.push({ x: x.x + (o.x * Math.cos(b) + l.x * Math.sin(b)) * f, y: x.y + (o.y * Math.cos(b) + l.y * Math.sin(b)) * f });
  }
  for (let S = 0; S < 12; S++) c.push(jt(m, { x: m.x - o.x * C, y: m.y - o.y * C }, { x: u.x + o.x * C, y: u.y + o.y * C }, u, S / 12));
  return c;
}
function eo(e, t) {
  const n = e.cum[t[0]], r = e.cum[t[1]], s = e.cum.length - 1, o = [], l = 0.04;
  for (let f = n; f <= r + 1e-6; f += l) {
    const h = Ie(e, Math.min(f, r));
    o.push({ x: h.x - h.hy * Te, y: h.y + h.hx * Te, d: Math.min(f, r), dir: 1 });
  }
  const [i, u] = ps(e);
  for (const f of Kt(e, r, 1, t[1] === s && u)) o.push({ ...f, d: r, dir: 0 });
  for (let f = r; f >= n - 1e-6; f -= l) {
    const h = Ie(e, Math.max(f, n));
    o.push({ x: h.x + h.hy * Te, y: h.y - h.hx * Te, d: Math.max(f, n), dir: -1 });
  }
  for (const f of Kt(e, n, -1, t[0] === 0 && i)) o.push({ ...f, d: n, dir: 0 });
  const c = [0];
  for (let f = 1; f < o.length; f++) c.push(c[f - 1] + Math.hypot(o[f].x - o[f - 1].x, o[f].y - o[f - 1].y));
  return c.push(c[c.length - 1] + Math.hypot(o[0].x - o[o.length - 1].x, o[0].y - o[o.length - 1].y)), { pts: o, cum: c };
}
function ps(e) {
  const t = (r) => _e.some((s) => s.id !== e.line.id && s.stations.some((o) => o.name === r)), n = e.line.stations;
  return [!t(n[0].name), !t(n[n.length - 1].name)];
}
const At = (e) => {
  const [t, n] = ps(e);
  return [t ? Kt(e, 0, -1, !0) : null, n ? Kt(e, e.cum[e.cum.length - 1], 1, !0) : null].filter((r) => r !== null);
};
function Xi(e, t) {
  switch (e) {
    case "broad":
    case "cedar":
    case "building":
    case "tower":
    case "home":
    case "landmark":
    case "barn":
      return t;
    case "lantern":
      return 62 * t;
    case "stack":
      return 58 * t;
    case "boulder":
      return 26 * t;
    default:
      return 18 * t;
  }
}
const Ki = (e, t) => e === "landmark" || e === "barn" ? 90 : e === "home" ? t * 0.45 : e === "broad" ? t * 0.5 : e === "cedar" ? t * 0.22 : e === "building" ? 46 : e === "tower" ? 26 : 28 * t, qi = /* @__PURE__ */ new Set(["Bloor-Yonge"]);
function Ji() {
  const e = Be(51015), t = Gi(), n = [];
  for (let p = 0; p < Gn; p++)
    for (let k = 0; k < on; k++) {
      const j = ce.x0 + (p + 0.5) / Ae, $ = ce.y1 - (k + 0.5) / Ae;
      n.push({ x: j, y: $, kind: Le(j, $), shade: e() });
    }
  const r = (p, k, j, $, v, L = 60) => {
    for (let z = 0, I = 0; I < k && z < k * L; z++) {
      const _ = ce.x0 + 0.4 + e() * (ce.x1 - ce.x0 - 0.8), B = ce.y0 + 0.4 + e() * (ce.y1 - ce.y0 - 0.8), O = Le(_, B);
      if (O === "water" || O === "shore" || !v(_, B) || !h(_, B, $ * Qi) || u(_, B, 0.45) || y(_, B, 0.6)) continue;
      const J = j();
      c(p, _, B, J) || (f.push({ kind: p, x: _, y: B, size: J, seed: Math.floor(e() * 1e9) }), I++);
    }
  }, s = [];
  for (const p of t) {
    const k = p.cum[p.cum.length - 1];
    for (let j = 0; j <= k; j += 0.2) {
      const $ = Ie(p, j), v = D($.x, $.y);
      s.push({ x: v.x, y: v.y, gx: $.x, gy: $.y });
    }
    for (const j of At(p))
      for (let $ = 0; $ < j.length; $ += 3) {
        const v = D(j[$].x, j[$].y);
        s.push({ x: v.x, y: v.y, gx: j[$].x, gy: j[$].y });
      }
  }
  const o = (p, k, j, $) => {
    const v = $.x - j.x, L = $.y - j.y, z = Math.max(0, Math.min(1, ((p - j.x) * v + (k - j.y) * L) / (v * v + L * L || 1)));
    return Math.hypot(j.x + v * z - p, j.y + L * z - k);
  }, l = t.flatMap((p) => [{ id: p.line.id, main: !0, ps: p.pts }, ...At(p).map((k) => ({ id: p.line.id, main: !1, ps: k }))]), i = (p, k, j) => Math.min(
    ...l.filter(($) => !($.main && $.id === j)).map(({ ps: $ }) => $.slice(1).reduce((v, L, z) => Math.min(v, o(p, k, $[z], L)), 1 / 0))
  ), u = (p, k, j) => s.some(($) => Math.abs($.gx - p) < j && Math.abs($.gy - k) < j && Math.hypot($.gx - p, $.gy - k) < j), c = (p, k, j, $) => {
    const v = D(k, j), L = Xi(p, $), z = Ki(p, $);
    return s.some((I) => I.y < v.y + 4 && I.y > v.y - L - 10 && Math.abs(I.x - v.x) < z / 2 + 14);
  }, f = [], h = (p, k, j) => f.every(($) => Math.hypot($.x - p, $.y - k) > j), x = Ss(), y = (p, k, j) => x.some(($) => Math.hypot($.x - p, $.y - k) < j);
  f.push({ kind: "tower", x: -1.55, y: -6.25, size: 300, seed: 1 });
  const m = [], C = (p, k, j, $, v, L) => {
    for (const [z, I] of [[0, 0], ...L]) {
      const _ = j + z, B = $ + I, O = Le(_, B);
      if (O === "water" || O === "shore" || u(_, B, 0.45) || y(_, B, 0.55)) continue;
      f.push({ kind: "home", x: _, y: B, size: v, seed: p === "mason" ? 7 : 11, who: p });
      const J = D(_, B);
      m.push({ who: p, label: k, x: J.x, y: J.y - v - 18 });
      return;
    }
  }, S = (p, k) => Array.from({ length: 14 }, (j, $) => [p * ($ + 1) * 0.15, k * ($ + 1) * 0.15]);
  C("mason", "", -2.9, 1, 72, S(-0.4, 1)), C("jane", "", 2.6, 6.9, 112, S(0.6, 1));
  const b = (p, k, j, $, v, L) => {
    for (const [z, I] of [[0, 0], ...L]) {
      const _ = j + z, B = $ + I, O = Le(_, B);
      if (!(O === "water" || O === "shore" || u(_, B, 0.45) || y(_, B, 0.55) || !h(_, B, 0.6))) {
        f.push({ kind: "landmark", x: _, y: B, size: v, seed: 3, which: p });
        return;
      }
    }
  };
  b("tsp", "Trinity-St. Paul's · Tafelmusik", -2.55, -0.6, 78, S(-0.2, -0.6)), b("dome", "SkyDome", -2.55, -6.05, 40, S(-0.3, 0.2)), r("building", Math.round(26 * ke), () => 40 + e() * 120, 0.42, (p, k) => Le(p, k) === "paved", 200);
  const F = (p, k) => Le(p, k) === "park";
  r("broad", Math.round(150 * ke), () => 90 + e() * 70, 0.5, F), r("cedar", Math.round(40 * ke), () => 120 + e() * 70, 0.5, F), r("broad", Math.round(80 * ke), () => 80 + e() * 60, 0.8, (p, k) => Le(p, k) === "grass"), r("cedar", Math.round(15 * ke), () => 110 + e() * 60, 0.9, (p, k) => Le(p, k) === "grass");
  const Z = (p, k) => Le(p, k) === "grass";
  r("barn", Math.round(5 * ke), () => 30 + e() * 8, 1.4, Z, 300), r("fence", Math.round(22 * ke), () => 0.9 + e() * 0.5, 0.7, Z), r("flock", Math.round(10 * ke), () => 0.85 + e() * 0.3, 1, Z), r("hay", Math.round(22 * ke), () => 0.8 + e() * 0.3, 0.5, Z), r("flowers", Math.round(110 * ke), () => 0.7 + e() * 0.6, 0.35, (p, k) => Le(p, k) !== "paved"), r("boulder", Math.round(70 * ke), () => 0.6 + e() * 0.7, 0.5, () => !0), r("stack", Math.round(14 * ke), () => 0.7 + e() * 0.4, 0.6, F), r("fern", Math.round(160 * ke), () => 0.7 + e() * 0.6, 0.3, () => !0);
  const Q = [], A = /* @__PURE__ */ new Set();
  for (const p of t)
    p.line.stations.forEach((k, j) => {
      var G;
      if (A.has(k.name)) return;
      A.add(k.name);
      const $ = Ie(p, p.cum[j]), v = ((G = x.find((X) => X.name === k.name)) == null ? void 0 : G.lines) ?? [p.line.id], L = { x: -$.hy, y: $.hx }, z = D($.x + L.x * 0.5, $.y + L.y * 0.5), I = D($.x - L.x * 0.5, $.y - L.y * 0.5), _ = z.y < I.y ? 1 : -1, B = j === 0 || j === p.line.stations.length - 1, O = v.length > 1 || B, J = O ? 0.46 : 0.3, xe = (X, se, ue) => {
        const lt = $.x + $.hx * ue - $.hy * X * (0.52 + se), $e = $.y + $.hy * ue + $.hx * X * (0.52 + se);
        if (qr(lt, $e)) return !1;
        for (const Kn of [-J, -J / 2, 0, J / 2, J])
          for (const $s of [0.38, 0.52, 0.66]) {
            const qn = $s + se, Jn = $.x + $.hx * (Kn + ue) - $.hy * X * qn, er = $.y + $.hy * (Kn + ue) + $.hx * X * qn;
            if (i(Jn, er, p.line.id) < 0.35 || i(Jn, er) < 0.27) return !1;
          }
        return !0;
      }, re = -_, Re = [0, J + 0.4, -(J + 0.4)].flatMap(
        (X) => [0, 0.2, 0.35, 0.5, 0.7].flatMap((se) => [
          [_, se, X],
          [re, se, X]
        ])
      ), d = qi.has(k.name) ? void 0 : Re.find(([X, se, ue]) => xe(X, se, ue)), [w, E, T] = d ?? [_, 0, 0];
      Q.push({ name: k.name, lines: v, x: $.x, y: $.y, hx: $.hx, hy: $.hy, side: w, shift: E, slide: T, major: O, bare: !d, label: { dx: 0, dy: -42 } });
    });
  const K = 1 / (0.72 * 0.62), Y = (p) => (p.name.length * 7.4 + p.lines.length * 10 + 12) * K, le = 16 * K, oe = m.filter((p) => p.label).map((p) => ({ x0: p.x - 30 * K, y0: p.y - 18 * K, x1: p.x + 30 * K, y1: p.y })), P = Q.filter((p) => !p.bare).flatMap(
    (p) => [-0.3, 0, 0.3].map((k) => {
      const j = 0.52 + p.shift;
      return D(p.x + p.hx * (k + p.slide) - p.hy * p.side * j, p.y + p.hy * (k + p.slide) + p.hx * p.side * j);
    })
  ), N = t.flatMap((p) => {
    const k = p.cum[p.cum.length - 1], j = [];
    for (let $ = 0; $ <= k; $ += 0.04) {
      const v = Ie(p, $);
      for (const L of [-0.18, 0, 0.18]) j.push(D(v.x - v.hy * L, v.y + v.hx * L));
    }
    for (const $ of At(p)) for (const v of $) j.push(D(v.x, v.y));
    return j;
  }), pe = [...Q].sort((p, k) => Number(k.major) - Number(p.major));
  for (const p of pe) {
    const k = D(p.x, p.y), j = Y(p), $ = le, v = [];
    for (const I of [1, 1.7])
      v.push(
        [0, -(30 * I + $ / 2)],
        [j / 2 + 14 * I, -(18 * I + $ / 2)],
        [-(j / 2 + 14 * I), -(18 * I + $ / 2)],
        [j / 2 + 22 * I, 0],
        [-(j / 2 + 22 * I), 0],
        [j / 2 + 14 * I, 18 * I + $ / 2],
        [-(j / 2 + 14 * I), 18 * I + $ / 2],
        [0, 30 * I + $ / 2]
      );
    let L = v[0], z = 1 / 0;
    v.forEach(([I, _], B) => {
      const O = { x0: k.x + I - j / 2 - 4, y0: k.y + _ - $ / 2 - 4, x1: k.x + I + j / 2 + 4, y1: k.y + _ + $ / 2 + 4 }, J = (re) => re.x > O.x0 && re.x < O.x1 && re.y > O.y0 && re.y < O.y1;
      let xe = B * 2;
      for (const re of N) J(re) && (xe += 1);
      for (const re of P) J(re) && (xe += 10);
      for (const re of oe) O.x0 < re.x1 && O.x1 > re.x0 && O.y0 < re.y1 && O.y1 > re.y0 && (xe += 60);
      xe < z && (z = xe, L = [I, _]);
    }), p.label = { dx: L[0], dy: L[1] }, oe.push({ x0: k.x + L[0] - j / 2, y0: k.y + L[1] - $ / 2, x1: k.x + L[0] + j / 2, y1: k.y + L[1] + $ / 2 });
  }
  for (const p of Q) {
    if (e() > 0.35 || p.bare) continue;
    const k = { x: -p.hy * p.side, y: p.hx * p.side }, j = p.x + k.x * (0.62 + p.shift) + p.hx * (0.75 + p.slide), $ = p.y + k.y * (0.62 + p.shift) + p.hy * (0.75 + p.slide);
    !qr(j, $) && !c("lantern", j, $, 0.8) && f.push({ kind: "lantern", x: j, y: $, size: 0.8, seed: 0 });
  }
  r("lantern", Math.round(30 * ke), () => 0.8 + e() * 0.25, 0.8, F), f.sort((p, k) => D(p.x, p.y).y - D(k.x, k.y).y);
  const ie = f.filter((p) => p.kind === "lantern").map((p) => {
    const k = D(p.x, p.y);
    return { x: k.x, y: k.y - 39 * p.size };
  }), q = f.flatMap((p) => {
    const k = D(p.x, p.y);
    return p.kind === "building" ? [{ x: k.x, y: k.y - p.size - 11 }] : p.kind === "tower" ? [{ x: k.x + 9, y: k.y - p.size * 0.7 }] : p.kind === "home" && p.who === "mason" ? [{ x: k.x, y: k.y - p.size - 13 }] : p.kind === "landmark" && p.which === "dome" ? [{ x: k.x, y: k.y - 66 }] : p.kind === "landmark" && p.which === "tsp" ? [{ x: k.x + 8, y: k.y - 44 }] : p.kind === "barn" ? [{ x: k.x, y: k.y - p.size - 22 }] : [];
  });
  return { tiles: n, tracks: t, stations: Q, things: f, lights: ie, homes: m, perches: q };
}
const xs = "http://www.w3.org/2000/svg", to = {
  side: "#b59a6a",
  sideDark: "#9b8258",
  grass: ["#9fbf6a", "#a6c56f", "#98b864", "#adc977"],
  park: ["#7fa955", "#86b05b", "#78a24f"],
  paved: ["#d8cfbd", "#d1c7b4", "#ddd5c4"],
  shore: "#d9c99a",
  water: ["#6fa6c8", "#77adcd"],
  glint: "#e6f3fb",
  gravel: "#8f8576",
  sleeper: "#6b4a2c",
  rail: "#e1ddd4",
  bark: "#5c4430",
  barkLight: "#77593d",
  leaf: "#3f7a35",
  leafMid: "#4a8a3c",
  leafLight: "#6aa64e",
  leafDot: "#8cc062",
  leafUnder: "#2c5a26",
  cedar: "#2e6331",
  cedarLight: "#3f7d3e",
  cedarUnder: "#214a24",
  moss: "#7bb054",
  hang: ["#8ab868", "#76a056"],
  rock: "#9a9c92",
  rockDark: "#7b7e74",
  stone: "#b4b2a6",
  stoneDark: "#8d8b80",
  fern: "#4d8a3a",
  fernLight: "#68a34a",
  platform: "#9c9a90",
  platformTop: "#c4c1b6",
  roof: "#d6dade",
  wood: "#8a6a44",
  woodDark: "#614a2f",
  building: ["#c9b9a2", "#b7c2c8", "#a8a29a", "#c2a18a", "#9fb1ba"],
  window: "#5a6a78",
  windowLit: "#5a6a78",
  night: !1
}, no = {
  side: "#1e2418",
  sideDark: "#151a11",
  grass: ["#284f27", "#2d5829", "#22451f", "#33612d"],
  park: ["#1d4122", "#214a25", "#1a3b1e"],
  paved: ["#3a3a36", "#34342f", "#403f3a"],
  shore: "#38472f",
  water: ["#1b3850", "#1f4058"],
  glint: "#8fb5d2",
  gravel: "#4b443a",
  sleeper: "#5a3d24",
  rail: "#c4c0b6",
  bark: "#2a2219",
  barkLight: "#3b3024",
  leaf: "#1a4224",
  leafMid: "#1d4a27",
  leafLight: "#24532c",
  leafDot: "#3a7240",
  leafUnder: "#102818",
  cedar: "#16371f",
  cedarLight: "#1e4627",
  cedarUnder: "#11291a",
  moss: "#42723a",
  hang: ["#5a8048", "#46693a"],
  rock: "#4a514a",
  rockDark: "#363c37",
  stone: "#6b7067",
  stoneDark: "#4b5049",
  fern: "#1e4524",
  fernLight: "#2a5a2e",
  platform: "#55554e",
  platformTop: "#8d8b80",
  roof: "#9aa0a6",
  wood: "#5a4128",
  woodDark: "#3e2c1b",
  building: ["#3a3631", "#33393d", "#2f2c29", "#3b302a", "#2c3438"],
  window: "#1d2228",
  windowLit: "#ffd88a",
  night: !0
}, ae = (e) => e.map((t) => `${t.x.toFixed(1)},${t.y.toFixed(1)}`).join(" "), ea = (e, t) => `M${e},${t - Xt / 2 - 0.6} L${e + gt / 2 + 1},${t} L${e},${t + Xt / 2 + 0.6} L${e - gt / 2 - 1},${t} Z`;
function ta(e, t) {
  const n = (r) => r[Math.floor(e.shade * r.length)];
  switch (e.kind) {
    case "water":
      return n(t.water);
    case "shore":
      return t.shore;
    case "park":
      return n(t.park);
    case "paved":
      return n(t.paved);
    default:
      return n(t.grass);
  }
}
function na({ world: e, P: t }) {
  const n = (ce.x1 - ce.x0) * Ae, r = (ce.y1 - ce.y0) * Ae, s = ht(0, r), o = ht(n, r), l = ht(n, 0), i = (c) => ({ x: c.x, y: c.y + fs }), u = Be(91);
  return /* @__PURE__ */ a.jsxs("g", { children: [
    /* @__PURE__ */ a.jsx("polygon", { points: ae([s, o, i(o), i(s)]), fill: t.side }),
    /* @__PURE__ */ a.jsx("polygon", { points: ae([o, l, i(l), i(o)]), fill: t.sideDark }),
    e.tiles.map((c, f) => {
      const h = D(c.x, c.y);
      return /* @__PURE__ */ a.jsx("path", { d: ea(h.x, h.y), fill: ta(c, t) }, f);
    }),
    e.tiles.filter((c) => c.kind === "water" && u() < 0.35).map((c, f) => {
      const h = D(c.x, c.y);
      return /* @__PURE__ */ a.jsx("line", { x1: h.x - 8, y1: h.y + (u() - 0.5) * 6, x2: h.x + 6, y2: h.y + (u() - 0.5) * 6, stroke: t.glint, strokeWidth: 2, opacity: 0.25 + u() * 0.3 }, `g${f}`);
    })
  ] });
}
function ra({ world: e, P: t }) {
  const n = [];
  return e.tracks.forEach((r) => {
    const s = r.cum[r.cum.length - 1], o = 0.12, l = (c) => {
      const f = [];
      for (let h = 0; h <= s + 1e-6; h += o) {
        const x = Ie(r, h);
        f.push(D(x.x - x.hy * c, x.y + x.hx * c));
      }
      return f;
    };
    for (let c = 0; c < s; c += o) {
      const f = Ie(r, c);
      if (Le(f.x, f.y) !== "water") continue;
      const h = Ie(r, Math.min(s, c + o)), x = D(f.x - f.hy * 0.42, f.y + f.hx * 0.42), y = D(h.x - h.hy * 0.42, h.y + h.hx * 0.42), m = D(f.x + f.hy * 0.42, f.y - f.hx * 0.42), C = D(h.x + h.hy * 0.42, h.y - h.hx * 0.42), S = x.y > m.y ? [x, y] : [m, C];
      n.push(
        /* @__PURE__ */ a.jsxs("g", { children: [
          /* @__PURE__ */ a.jsx("polygon", { points: ae([S[0], S[1], { x: S[1].x, y: S[1].y + 8 }, { x: S[0].x, y: S[0].y + 8 }]), fill: t.woodDark }),
          /* @__PURE__ */ a.jsx("polygon", { points: ae([x, y, C, m]), fill: t.wood }),
          Math.round(c / o) % 4 === 0 && /* @__PURE__ */ a.jsx("rect", { x: S[0].x - 1.5, y: S[0].y + 7, width: 3, height: 14, fill: t.woodDark })
        ] }, `br${r.line.id}${c.toFixed(2)}`)
      );
    }
    const i = l(0.34), u = l(-0.34);
    n.push(/* @__PURE__ */ a.jsx("polygon", { points: ae([...i, ...u.reverse()]), fill: t.gravel }, `bed${r.line.id}`)), n.push(/* @__PURE__ */ a.jsx("polyline", { points: ae(l(0.34)), fill: "none", stroke: r.line.colour, strokeWidth: 2.5 }, `el${r.line.id}`)), n.push(/* @__PURE__ */ a.jsx("polyline", { points: ae(l(-0.34)), fill: "none", stroke: r.line.colour, strokeWidth: 2.5 }, `er${r.line.id}`));
    for (let c = 0; c <= s; c += 0.16) {
      const f = Ie(r, c), h = D(f.x - f.hy * 0.24, f.y + f.hx * 0.24), x = D(f.x + f.hy * 0.24, f.y - f.hx * 0.24);
      n.push(/* @__PURE__ */ a.jsx("line", { x1: h.x, y1: h.y, x2: x.x, y2: x.y, stroke: t.sleeper, strokeWidth: 3.5 }, `sl${r.line.id}${c.toFixed(2)}`));
    }
    n.push(/* @__PURE__ */ a.jsx("polyline", { points: ae(l(0.12)), fill: "none", stroke: t.rail, strokeWidth: 1.6 }, `r1${r.line.id}`)), n.push(/* @__PURE__ */ a.jsx("polyline", { points: ae(l(-0.12)), fill: "none", stroke: t.rail, strokeWidth: 1.6 }, `r2${r.line.id}`));
  }), e.tracks.forEach((r) => {
    At(r).forEach((s, o) => {
      const l = (c) => s.map((f, h) => {
        const x = s[Math.max(0, h - 1)], y = s[Math.min(s.length - 1, h + 1)], m = Math.hypot(y.x - x.x, y.y - x.y) || 1;
        return D(f.x - (y.y - x.y) / m * c, f.y + (y.x - x.x) / m * c);
      }), i = `lp${r.line.id}${o}`, u = l(-0.24).slice(6, -6);
      n.push(/* @__PURE__ */ a.jsx("polygon", { points: ae(l(0.24)), fill: t.gravel }, `${i}b`)), n.push(/* @__PURE__ */ a.jsx("polyline", { points: ae(l(0.24)), fill: "none", stroke: r.line.colour, strokeWidth: 2.5 }, `${i}e`)), u.length > 2 && n.push(/* @__PURE__ */ a.jsx("polygon", { points: ae(u), fill: t.grass[0] }, `${i}g`)), u.length > 2 && n.push(/* @__PURE__ */ a.jsx("polyline", { points: ae(u), fill: "none", stroke: r.line.colour, strokeWidth: 2 }, `${i}ie`)), s.forEach((c, f) => {
        if (f % 3) return;
        const h = s[Math.max(0, f - 1)], x = s[Math.min(s.length - 1, f + 1)], y = Math.hypot(x.x - h.x, x.y - h.y) || 1, m = -(x.y - h.y) / y, C = (x.x - h.x) / y, S = D(c.x + m * 0.13, c.y + C * 0.13), b = D(c.x - m * 0.13, c.y - C * 0.13);
        n.push(/* @__PURE__ */ a.jsx("line", { x1: S.x, y1: S.y, x2: b.x, y2: b.y, stroke: t.sleeper, strokeWidth: 3.5 }, `${i}s${f}`));
      }), n.push(/* @__PURE__ */ a.jsx("polyline", { points: ae(l(0.06)), fill: "none", stroke: t.rail, strokeWidth: 1.6 }, `${i}r1`)), n.push(/* @__PURE__ */ a.jsx("polyline", { points: ae(l(-0.06)), fill: "none", stroke: t.rail, strokeWidth: 1.6 }, `${i}r2`));
    });
  }), /* @__PURE__ */ a.jsx("g", { children: n });
}
const ro = { 1: "#f8c300", 2: "#00923f", 4: "#a21a68", 5: "#f37021", 6: "#969594" };
function oa({ world: e, P: t }) {
  return /* @__PURE__ */ a.jsx("g", { children: e.stations.filter((n) => !n.bare).map((n) => {
    const r = { x: -n.hy * n.side, y: n.hx * n.side }, s = (y, m) => D(n.x + n.hx * (y + n.slide) + r.x * (m + n.shift), n.y + n.hy * (y + n.slide) + r.y * (m + n.shift)), o = (y, m) => ({ x: y.x, y: y.y - m }), l = n.major ? 0.46 : 0.3, i = n.major ? 6 : 4, u = [s(-l, 0.38), s(l, 0.38), s(l, 0.66), s(-l, 0.66)], c = /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
      /* @__PURE__ */ a.jsx("polygon", { points: ae([u[0], u[1], o(u[1], i), o(u[0], i)]), fill: t.platform }),
      /* @__PURE__ */ a.jsx("polygon", { points: ae(u.map((y) => o(y, i))), fill: t.platformTop }),
      /* @__PURE__ */ a.jsx("polyline", { points: ae([o(u[0], i), o(u[1], i)]), fill: "none", stroke: "#f2c200", strokeWidth: 2 })
    ] });
    if (!n.major) {
      const y = s(l * 0.7, 0.55);
      return /* @__PURE__ */ a.jsxs("g", { children: [
        c,
        /* @__PURE__ */ a.jsx("line", { x1: y.x, y1: y.y - i, x2: y.x, y2: y.y - i - 9, stroke: "#2a2a2a", strokeWidth: 1.5 }),
        /* @__PURE__ */ a.jsx("rect", { x: y.x - 2.5, y: y.y - i - 13, width: 5, height: 5, fill: ro[n.lines[0]], stroke: "#202327", strokeWidth: 1 })
      ] }, n.name);
    }
    const f = [s(-l * 0.55, 0.47), s(l * 0.55, 0.47), s(l * 0.55, 0.64), s(-l * 0.55, 0.64)], h = 13, x = s(-l * 0.85, 0.55);
    return /* @__PURE__ */ a.jsxs("g", { children: [
      c,
      f.map((y, m) => /* @__PURE__ */ a.jsx("line", { x1: y.x, y1: y.y - i, x2: y.x, y2: y.y - i - h, stroke: "#3a3f45", strokeWidth: 1.5 }, m)),
      /* @__PURE__ */ a.jsx("polygon", { points: ae(f.map((y) => o(y, i + h))), fill: t.roof }),
      /* @__PURE__ */ a.jsx("polyline", { points: ae([o(f[0], i + h), o(f[1], i + h)]), fill: "none", stroke: "#da251d", strokeWidth: 1.5 }),
      /* @__PURE__ */ a.jsx("line", { x1: x.x, y1: x.y - i, x2: x.x, y2: x.y - i - 18, stroke: "#2a2a2a", strokeWidth: 1.5 }),
      /* @__PURE__ */ a.jsx("rect", { x: x.x - 2 - n.lines.length * 2.5, y: x.y - i - 24, width: n.lines.length * 5 + 4, height: 7, fill: "#202327" }),
      n.lines.map((y, m) => /* @__PURE__ */ a.jsx("rect", { x: x.x - n.lines.length * 2.5 + m * 5, y: x.y - i - 22.5, width: 4, height: 4, fill: ro[y] }, y))
    ] }, n.name);
  }) });
}
function sa(e, t, n, r, s, o) {
  return Array.from({ length: s }, (l, i) => {
    const u = t + (e() - 0.5) * r, c = 8 + e() * 20;
    return /* @__PURE__ */ a.jsx("path", { d: `M${u},${n} q${(e() - 0.5) * 6},${c * 0.5} ${(e() - 0.5) * 4},${c}`, stroke: o.hang[i % 2], strokeWidth: 1.6 + e(), fill: "none", strokeLinecap: "round" }, `h${i}`);
  });
}
function la({ o: e, P: t }) {
  const n = Be(e.seed), { x: r, y: s } = D(e.x, e.y), o = e.size, l = o * 0.06, i = (n() - 0.5) * o * 0.14, u = r + i, c = s - o * 0.5, f = `M${r - l * 1.1},${s} C${r - l * 0.9},${s - o * 0.18} ${u - l * 1.1 + i * 0.2},${s - o * 0.3} ${u - l * 0.6},${c} L${u + l * 0.6},${c} C${u + l * 0.9 + i * 0.2},${s - o * 0.3} ${r + l * 1},${s - o * 0.18} ${r + l * 1.1},${s} Z`, h = Array.from({ length: 4 }, (b, F) => {
    const Z = F % 2 ? 1 : -1, Q = r + Z * l * (1.8 + n() * 1.4);
    return /* @__PURE__ */ a.jsx("path", { d: `M${r + Z * l * 0.3},${s - l * 1.2} Q${r + Z * l * 1.2},${s - l * 0.4} ${Q},${s + (n() - 0.3) * 5} L${r + Z * l * 0.5},${s + 2} Z`, fill: t.bark }, F);
  }), x = u, y = s - o * 0.72, m = o * (0.34 + n() * 0.1), C = o * 0.24, S = Array.from({ length: 9 }, () => {
    const b = n() * Math.PI * 2, F = Math.sqrt(n());
    return { x: x + Math.cos(b) * m * F * 0.8, y: y + Math.sin(b) * C * F * 0.8, r: o * (0.11 + n() * 0.08) };
  }).sort((b, F) => b.y - F.y);
  return /* @__PURE__ */ a.jsxs("g", { children: [
    /* @__PURE__ */ a.jsx("ellipse", { cx: x + 6, cy: s + 4, rx: m * 0.85, ry: m * 0.28, fill: "#000", opacity: 0.2 }),
    h,
    /* @__PURE__ */ a.jsx("path", { d: f, fill: t.bark }),
    /* @__PURE__ */ a.jsx("path", { d: `M${r - l * 0.3},${s - 6} C${r - l * 0.2},${s - o * 0.2} ${u - l * 0.3},${s - o * 0.32} ${u - l * 0.15},${c + 6}`, stroke: t.barkLight, strokeWidth: l * 0.4, fill: "none" }),
    /* @__PURE__ */ a.jsx("ellipse", { cx: r - l * 0.4, cy: s - l * 0.9, rx: l * 1.6, ry: l * 0.6, fill: t.moss }),
    S.map((b, F) => /* @__PURE__ */ a.jsx("ellipse", { cx: b.x + 2, cy: b.y + b.r * 0.3, rx: b.r, ry: b.r * 0.8, fill: t.leafUnder }, `u${F}`)),
    S.map((b, F) => /* @__PURE__ */ a.jsx("ellipse", { cx: b.x, cy: b.y, rx: b.r, ry: b.r * 0.78, fill: F % 3 ? t.leaf : t.leafMid }, `m${F}`)),
    S.map((b, F) => /* @__PURE__ */ a.jsx("ellipse", { cx: b.x - b.r * 0.25, cy: b.y - b.r * 0.3, rx: b.r * 0.55, ry: b.r * 0.38, fill: t.leafLight }, `t${F}`)),
    S.map((b, F) => /* @__PURE__ */ a.jsx("circle", { cx: b.x - b.r * 0.35, cy: b.y - b.r * 0.45, r: b.r * 0.12, fill: t.leafDot }, `d${F}`)),
    sa(n, x, y + C * 0.75, m * 1.3, 6, t)
  ] });
}
function ia({ o: e, P: t }) {
  const n = Be(e.seed), { x: r, y: s } = D(e.x, e.y), o = e.size, l = o * 0.06, i = `M${r - l},${s} Q${r - l * 2},${s + 2} ${r - l * 2.6},${s + 5} L${r + l * 2.6},${s + 5} Q${r + l * 2},${s + 2} ${r + l},${s} L${r + l * 0.55},${s - o * 0.86} L${r - l * 0.55},${s - o * 0.86} Z`, u = [];
  for (let c = 0; c < 7; c++) {
    const f = c / 6, h = c % 2 ? 1 : -1, x = s - o * (0.38 + f * 0.58), y = o * (0.15 - f * 0.08) * (0.85 + n() * 0.35), m = r + h * y * (0.35 + n() * 0.3);
    u.push(
      /* @__PURE__ */ a.jsxs("g", { children: [
        /* @__PURE__ */ a.jsx("path", { d: `M${m - y},${x} Q${m},${x - y * 0.55} ${m + y},${x} Q${m + y * 0.6},${x + y * 0.45} ${m},${x + y * 0.35} Q${m - y * 0.6},${x + y * 0.45} ${m - y},${x} Z`, fill: t.cedarUnder }),
        /* @__PURE__ */ a.jsx("ellipse", { cx: m, cy: x - y * 0.08, rx: y * 0.92, ry: y * 0.36, fill: t.cedar }),
        /* @__PURE__ */ a.jsx("ellipse", { cx: m - y * 0.25, cy: x - y * 0.18, rx: y * 0.5, ry: y * 0.18, fill: t.cedarLight })
      ] }, c)
    );
  }
  return /* @__PURE__ */ a.jsxs("g", { children: [
    /* @__PURE__ */ a.jsx("ellipse", { cx: r, cy: s + 4, rx: l * 5, ry: l * 1.6, fill: "#000", opacity: 0.2 }),
    /* @__PURE__ */ a.jsx("path", { d: i, fill: t.bark }),
    /* @__PURE__ */ a.jsx("ellipse", { cx: r - l * 0.8, cy: s - 2, rx: l * 2, ry: l * 0.8, fill: t.moss }),
    u
  ] });
}
function tt(e, t, n, r, s, o, l, i) {
  const u = n / 2;
  return /* @__PURE__ */ a.jsxs("g", { children: [
    /* @__PURE__ */ a.jsx("path", { d: `M${e - n},${t - u} L${e},${t} L${e},${t - r} L${e - n},${t - u - r} Z`, fill: o }),
    /* @__PURE__ */ a.jsx("path", { d: `M${e + n},${t - u} L${e},${t} L${e},${t - r} L${e + n},${t - u - r} Z`, fill: l }),
    /* @__PURE__ */ a.jsx("path", { d: `M${e},${t - r} L${e + n},${t - u - r} L${e},${t - n - r} L${e - n},${t - u - r} Z`, fill: s })
  ] }, i);
}
function aa({ o: e, P: t }) {
  const n = e.size, { x: r, y: s } = D(e.x, e.y), o = t.stone, l = t.stoneDark;
  return /* @__PURE__ */ a.jsxs("g", { children: [
    /* @__PURE__ */ a.jsx("ellipse", { cx: r, cy: s + 2, rx: 16 * n, ry: 6 * n, fill: "#000", opacity: 0.2 }),
    tt(r, s, 13 * n, 6 * n, o, l, t.rockDark),
    /* @__PURE__ */ a.jsx("rect", { x: r - 4 * n, y: s - 30 * n, width: 8 * n, height: 24 * n, fill: l }),
    /* @__PURE__ */ a.jsx("rect", { x: r - 4 * n, y: s - 30 * n, width: 4 * n, height: 24 * n, fill: o }),
    tt(r, s - 30 * n, 10 * n, 3 * n, o, l, t.rockDark),
    /* @__PURE__ */ a.jsx("rect", { x: r - 8 * n, y: s - 46 * n, width: 16 * n, height: 13 * n, fill: l }),
    /* @__PURE__ */ a.jsx("rect", { x: r - 5 * n, y: s - 43 * n, width: 10 * n, height: 8 * n, fill: t.night ? "#ffcf7a" : "#e8e1cc" }),
    t.night && /* @__PURE__ */ a.jsx("circle", { cx: r, cy: s - 39 * n, r: 26 * n, fill: "url(#lantern-glow)" }),
    /* @__PURE__ */ a.jsx("path", { d: `M${r - 17 * n},${s - 46 * n} Q${r},${s - 52 * n} ${r + 17 * n},${s - 46 * n} L${r + 8 * n},${s - 56 * n} L${r - 8 * n},${s - 56 * n} Z`, fill: o }),
    /* @__PURE__ */ a.jsx("ellipse", { cx: r - 2 * n, cy: s - 55 * n, rx: 9 * n, ry: 3 * n, fill: t.moss }),
    /* @__PURE__ */ a.jsx("circle", { cx: r, cy: s - 59 * n, r: 3.5 * n, fill: o })
  ] });
}
function ua({ o: e, P: t }) {
  const n = e.size, { x: r, y: s } = D(e.x, e.y);
  return /* @__PURE__ */ a.jsxs("g", { children: [
    tt(r, s, 12 * n, 14 * n, t.rock, t.rockDark, t.stoneDark),
    /* @__PURE__ */ a.jsx("ellipse", { cx: r - 3 * n, cy: s - 19 * n, rx: 8 * n, ry: 3 * n, fill: t.moss }),
    /* @__PURE__ */ a.jsx("circle", { cx: r, cy: s - 27 * n, r: 10 * n, fill: t.rock }),
    /* @__PURE__ */ a.jsx("ellipse", { cx: r + 1 * n, cy: s - 34 * n, rx: 7 * n, ry: 3 * n, fill: t.moss }),
    /* @__PURE__ */ a.jsx("path", { d: `M${r - 13 * n},${s - 38 * n} L${r + 13 * n},${s - 38 * n} L${r + 5 * n},${s - 45 * n} L${r - 5 * n},${s - 45 * n} Z`, fill: t.rockDark }),
    /* @__PURE__ */ a.jsx("circle", { cx: r, cy: s - 50 * n, r: 5 * n, fill: t.rock })
  ] });
}
function ca({ o: e, P: t }) {
  const n = e.size, { x: r, y: s } = D(e.x, e.y);
  return /* @__PURE__ */ a.jsxs("g", { children: [
    /* @__PURE__ */ a.jsx("path", { d: `M${r - 24 * n},${s} Q${r - 26 * n},${s - 18 * n} ${r - 6 * n},${s - 24 * n} Q${r + 16 * n},${s - 26 * n} ${r + 24 * n},${s - 8 * n} Q${r + 22 * n},${s + 3 * n} ${r},${s + 3 * n} Z`, fill: t.rockDark }),
    /* @__PURE__ */ a.jsx("path", { d: `M${r - 22 * n},${s - 8 * n} Q${r - 20 * n},${s - 22 * n} ${r - 4 * n},${s - 24 * n} Q${r + 14 * n},${s - 25 * n} ${r + 20 * n},${s - 12 * n} Q${r},${s - 6 * n} ${r - 22 * n},${s - 8 * n} Z`, fill: t.moss })
  ] });
}
function fa({ o: e, P: t }) {
  const n = Be(e.seed), r = e.size, { x: s, y: o } = D(e.x, e.y);
  return /* @__PURE__ */ a.jsx("g", { children: Array.from({ length: 6 }, (l, i) => {
    const u = -Math.PI / 2 + (i / 5 - 0.5) * 2.4, c = (13 + n() * 8) * r, f = s + Math.cos(u) * c, h = o + Math.sin(u) * c * 0.8;
    return /* @__PURE__ */ a.jsx("path", { d: `M${s},${o} Q${(s + f) / 2},${h - 6 * r} ${f},${h}`, stroke: i % 2 ? t.fern : t.fernLight, strokeWidth: 4 * r, fill: "none", strokeLinecap: "round" }, i);
  }) });
}
function da({ o: e, P: t }) {
  const n = Be(e.seed), r = e.size, { x: s, y: o } = D(e.x, e.y), l = ["#ffffff", "#f6d33c", "#e889b5", "#9b8de0", "#ffffff", "#f2a03d"], i = ["#c9ccd6", "#b9a24a", "#a46a88", "#7468a8", "#c9ccd6", "#b07a3a"], u = t.night ? i : l, c = u[Math.floor(n() * u.length)];
  return /* @__PURE__ */ a.jsx("g", { children: Array.from({ length: 7 + Math.floor(n() * 5) }, (f, h) => {
    const x = s + (n() - 0.5) * 30 * r, y = o + (n() - 0.5) * 12 * r, m = (4 + n() * 5) * r, C = n() < 0.7 ? c : u[Math.floor(n() * u.length)];
    return /* @__PURE__ */ a.jsxs("g", { children: [
      /* @__PURE__ */ a.jsx("line", { x1: x, y1: y, x2: x, y2: y - m, stroke: t.fern, strokeWidth: 1.2 }),
      /* @__PURE__ */ a.jsx("circle", { cx: x, cy: y - m, r: 1.9 * r, fill: C }),
      /* @__PURE__ */ a.jsx("circle", { cx: x, cy: y - m, r: 0.7 * r, fill: t.night ? "#8a7a3a" : "#e3b02a" })
    ] }, h);
  }) });
}
function ha({ o: e, P: t }) {
  const n = e.size, { x: r, y: s } = D(e.x, e.y), o = t.night ? "#8a7440" : "#d8b65e", l = t.night ? "#a08850" : "#e9cd7c", i = t.night ? "#6a5830" : "#b8944a", u = 10 * n, c = 12 * n;
  return /* @__PURE__ */ a.jsxs("g", { children: [
    /* @__PURE__ */ a.jsx("ellipse", { cx: r + c * 0.4, cy: s + 2, rx: u + c * 0.6, ry: u * 0.45, fill: "#000", opacity: 0.18 }),
    /* @__PURE__ */ a.jsx("path", { d: `M${r},${s - 2 * u} L${r + c},${s - 2 * u - c * 0.5} A${u * 0.55},${u} 0 0 1 ${r + c},${s - c * 0.5} L${r},${s} Z`, fill: o }),
    /* @__PURE__ */ a.jsx("path", { d: `M${r + 2},${s - u * 1.4} L${r + c},${s - u * 1.4 - c * 0.5} M${r + 2},${s - u * 0.7} L${r + c},${s - u * 0.7 - c * 0.5}`, stroke: i, strokeWidth: 1 }),
    /* @__PURE__ */ a.jsx("ellipse", { cx: r, cy: s - u, rx: u * 0.55, ry: u, fill: l }),
    /* @__PURE__ */ a.jsx("path", { d: `M${r},${s - u} m-1,0 a1.5,2.5 0 1 1 2,0 a3,5 0 1 1 -4,-1 a4.5,7.5 0 1 1 6,1`, fill: "none", stroke: i, strokeWidth: 0.9 })
  ] });
}
function pa({ o: e, P: t }) {
  const n = Be(e.seed), r = e.size, { x: s, y: o } = D(e.x, e.y), l = t.night ? "#4a3a2c" : "#8a6a48", i = t.night ? "#3a2d22" : "#6e5238", u = n() < 0.5 ? 1 : -1, c = 3 + Math.floor(n() * 3), f = 13 * r, h = (m) => ({ x: s + (m - c / 2) * f, y: o + (m - c / 2) * f * 0.5 * u }), x = h(0), y = h(c);
  return /* @__PURE__ */ a.jsxs("g", { children: [
    [7, 12].map((m) => /* @__PURE__ */ a.jsx("line", { x1: x.x, y1: x.y - m * r, x2: y.x, y2: y.y - m * r, stroke: l, strokeWidth: 1.8 * r }, m)),
    Array.from({ length: c + 1 }, (m, C) => {
      const S = h(C);
      return /* @__PURE__ */ a.jsx("rect", { x: S.x - 1.2 * r, y: S.y - 15 * r, width: 2.4 * r, height: 15 * r, fill: i }, C);
    })
  ] });
}
function xa({ o: e, P: t }) {
  const n = Be(e.seed), r = e.size, { x: s, y: o } = D(e.x, e.y), l = t.night ? "#b8b8b0" : "#f4f1e6", i = t.night ? "#909088" : "#d9d4c4", u = "#2b2725", c = 2 + Math.floor(n() * 3), f = Array.from({ length: c }, () => ({ dx: (n() - 0.5) * 46 * r, dy: (n() - 0.5) * 18 * r, f: n() < 0.5 ? 1 : -1, down: n() < 0.6 }));
  return f.sort((h, x) => h.dy - x.dy), /* @__PURE__ */ a.jsx("g", { children: f.map((h, x) => {
    const y = s + h.dx, m = o + h.dy, C = h.f;
    return /* @__PURE__ */ a.jsxs("g", { children: [
      /* @__PURE__ */ a.jsx("ellipse", { cx: y, cy: m + 1, rx: 9 * r, ry: 2.5 * r, fill: "#000", opacity: 0.18 }),
      [-4, 3].map((S) => /* @__PURE__ */ a.jsx("rect", { x: y + S * r * C - 0.8, y: m - 4 * r, width: 1.6 * r, height: 4.5 * r, fill: u }, S)),
      /* @__PURE__ */ a.jsx("ellipse", { cx: y, cy: m - 7 * r, rx: 8 * r, ry: 5 * r, fill: i }),
      /* @__PURE__ */ a.jsx("circle", { cx: y - 4 * r, cy: m - 9 * r, r: 3.6 * r, fill: l }),
      /* @__PURE__ */ a.jsx("circle", { cx: y + 1 * r, cy: m - 10.5 * r, r: 3.8 * r, fill: l }),
      /* @__PURE__ */ a.jsx("circle", { cx: y + 4.5 * r, cy: m - 8.5 * r, r: 3.2 * r, fill: l }),
      /* @__PURE__ */ a.jsx(
        "ellipse",
        {
          cx: y + 8.5 * r * C,
          cy: h.down ? m - 3.5 * r : m - 9.5 * r,
          rx: 2.6 * r,
          ry: 3.3 * r,
          transform: `rotate(${(h.down ? 35 : -15) * C} ${y + 8.5 * r * C} ${h.down ? m - 3.5 * r : m - 9.5 * r})`,
          fill: u
        }
      )
    ] }, x);
  }) });
}
function ya({ o: e, P: t }) {
  const { x: n, y: r } = D(e.x, e.y), s = e.size, o = 22, l = t.night ? "#5e2620" : "#a83a2c", i = t.night ? "#4a1d18" : "#862c22", u = t.night ? "#3a3a3e" : "#5d5f66", c = t.night ? "#2c2c30" : "#47494f", f = t.night ? "#b8b8b0" : "#f2efe6", h = 18;
  return /* @__PURE__ */ a.jsxs("g", { children: [
    /* @__PURE__ */ a.jsx("ellipse", { cx: n + 4, cy: r + 3, rx: o * 1.4, ry: o * 0.55, fill: "#000", opacity: 0.2 }),
    /* @__PURE__ */ a.jsx("path", { d: `M${n - o},${r - o / 2} L${n},${r} L${n},${r - s} L${n - o / 2},${r - s - o / 4 - h} L${n - o},${r - o / 2 - s} Z`, fill: l }),
    /* @__PURE__ */ a.jsx("path", { d: `M${n},${r} L${n + o},${r - o / 2} L${n + o},${r - o / 2 - s} L${n},${r - s} Z`, fill: i }),
    /* @__PURE__ */ a.jsx("path", { d: `M${n},${r - s} L${n + o},${r - o / 2 - s} L${n + o / 2},${r - s - o * 0.75 - h} L${n - o / 2},${r - s - o / 4 - h} Z`, fill: u }),
    /* @__PURE__ */ a.jsx("path", { d: `M${n - o / 2},${r - s - o / 4 - h} L${n + o / 2},${r - s - o * 0.75 - h}`, stroke: c, strokeWidth: 2 }),
    /* @__PURE__ */ a.jsx("path", { d: `M${n - o},${r - o / 2 - s} L${n - o / 2},${r - s - o / 4 - h} L${n},${r - s}`, fill: "none", stroke: f, strokeWidth: 1.5 }),
    /* @__PURE__ */ a.jsx("path", { d: `M${n - o * 0.72},${r - o * 0.36} L${n - o * 0.28},${r - o * 0.14} L${n - o * 0.28},${r - o * 0.14 - s * 0.6} L${n - o * 0.72},${r - o * 0.36 - s * 0.6} Z`, fill: i, stroke: f, strokeWidth: 1.2 }),
    /* @__PURE__ */ a.jsx("path", { d: `M${n - o * 0.72},${r - o * 0.36} L${n - o * 0.28},${r - o * 0.14 - s * 0.6} M${n - o * 0.28},${r - o * 0.14} L${n - o * 0.72},${r - o * 0.36 - s * 0.6}`, stroke: f, strokeWidth: 1 }),
    /* @__PURE__ */ a.jsx("rect", { x: n - o / 2 - 2.5, y: r - s - o / 4 - 4, width: 5, height: 5, fill: t.night ? "#ffd88a" : "#3e3430", stroke: f, strokeWidth: 0.8 })
  ] });
}
function ma({ o: e, P: t }) {
  const n = Be(e.seed), { x: r, y: s } = D(e.x, e.y), o = e.size, l = 18 + n() * 8, i = t.building[Math.floor(n() * t.building.length)], u = [];
  for (let c = 10; c < o - 8; c += 11)
    for (let f = 0; f < 3; f++) {
      const h = t.night && n() < 0.45, x = r - l + 4 + f * (l / 3), y = s - l / 2 + f * (l / 3) / 2 - c + 2;
      u.push(/* @__PURE__ */ a.jsx("rect", { x, y: y - 5, width: 3.5, height: 5, fill: h ? t.windowLit : t.window }, `l${c}${f}`));
      const m = r + 4 + f * (l / 3), C = s - f * (l / 3) / 2 - c - 2;
      u.push(/* @__PURE__ */ a.jsx("rect", { x: m, y: C - 5, width: 3.5, height: 5, fill: t.night && n() < 0.45 ? t.windowLit : t.window, opacity: 0.85 }, `r${c}${f}`));
    }
  return /* @__PURE__ */ a.jsxs("g", { children: [
    tt(r, s, l, o, i, i, i),
    /* @__PURE__ */ a.jsx("path", { d: `M${r + l},${s - l / 2} L${r},${s} L${r},${s - o} L${r + l},${s - l / 2 - o} Z`, fill: "#000", opacity: 0.18 }),
    /* @__PURE__ */ a.jsx("path", { d: `M${r},${s - o} L${r + l},${s - l / 2 - o} L${r},${s - l - o} L${r - l},${s - l / 2 - o} Z`, fill: "#fff", opacity: 0.15 }),
    u
  ] });
}
function ga({ o: e, P: t }) {
  const { x: n, y: r } = D(e.x, e.y), s = e.size, o = t.night ? "#8d9196" : "#d9dbdc", l = t.night ? "#6d7176" : "#b9bcbf";
  return /* @__PURE__ */ a.jsxs("g", { children: [
    /* @__PURE__ */ a.jsx("ellipse", { cx: n, cy: r + 2, rx: 22, ry: 8, fill: "#000", opacity: 0.2 }),
    /* @__PURE__ */ a.jsx("path", { d: `M${n - 14},${r} L${n - 3},${r - s * 0.68} L${n + 3},${r - s * 0.68} L${n + 14},${r} Z`, fill: o }),
    /* @__PURE__ */ a.jsx("path", { d: `M${n},${r} L${n + 14},${r} L${n + 3},${r - s * 0.68} L${n},${r - s * 0.68} Z`, fill: l }),
    /* @__PURE__ */ a.jsx("ellipse", { cx: n, cy: r - s * 0.66, rx: 15, ry: 6, fill: l }),
    /* @__PURE__ */ a.jsx("rect", { x: n - 14, y: r - s * 0.7, width: 28, height: 9, rx: 4, fill: o }),
    /* @__PURE__ */ a.jsx("rect", { x: n - 14, y: r - s * 0.68, width: 28, height: 2, fill: t.night ? "#ffd88a" : "#5a6a78" }),
    /* @__PURE__ */ a.jsx("rect", { x: n - 2.5, y: r - s * 0.86, width: 5, height: s * 0.16, fill: o }),
    /* @__PURE__ */ a.jsx("rect", { x: n - 5, y: r - s * 0.86, width: 10, height: 5, rx: 2, fill: l }),
    /* @__PURE__ */ a.jsx("line", { x1: n, y1: r - s * 0.86, x2: n, y2: r - s, stroke: l, strokeWidth: 2 }),
    t.night && /* @__PURE__ */ a.jsx("circle", { cx: n, cy: r - s, r: 2.5, fill: "#ff4a3a" })
  ] });
}
function $a({ o: e, P: t }) {
  const n = Be(e.seed), { x: r, y: s } = D(e.x, e.y), o = e.size, l = e.who === "jane", i = l ? 30 : 22, u = l ? t.night ? "#8d8574" : "#e8dcc2" : t.night ? "#5a3428" : "#a5543c", c = l ? "#3f7a5a" : t.night ? "#3a2018" : "#7a3826", f = t.night ? "#ffd88a" : "#5a6a78", h = Math.floor((o - 12) / 12), x = [];
  for (let y = 0; y < h; y++) {
    const m = 10 + y * 12;
    for (let C = 0; C < 3; C++) {
      const S = !t.night || n() < 0.7, b = r - i + 5 + C * (i / 3), F = s - i / 2 + C * (i / 3) / 2 - m;
      x.push(/* @__PURE__ */ a.jsx("rect", { x: b, y: F - 6, width: 4, height: 6, fill: S ? f : t.window }, `l${y}${C}`));
      const Z = r + 5 + C * (i / 3), Q = s - C * (i / 3) / 2 - m - 3;
      x.push(/* @__PURE__ */ a.jsx("rect", { x: Z, y: Q - 6, width: 4, height: 6, fill: !t.night || n() < 0.7 ? f : t.window, opacity: 0.9 }, `r${y}${C}`)), l || x.push(/* @__PURE__ */ a.jsx("line", { x1: Z - 1, y1: Q + 1, x2: Z + 5, y2: Q - 2, stroke: c, strokeWidth: 1.5 }, `b${y}${C}`));
    }
  }
  return /* @__PURE__ */ a.jsxs("g", { children: [
    /* @__PURE__ */ a.jsx("ellipse", { cx: r + 4, cy: s + 3, rx: i * 1.3, ry: i * 0.5, fill: "#000", opacity: 0.2 }),
    tt(r, s, i, o, u, u, u),
    /* @__PURE__ */ a.jsx("path", { d: `M${r + i},${s - i / 2} L${r},${s} L${r},${s - o} L${r + i},${s - i / 2 - o} Z`, fill: "#000", opacity: 0.16 }),
    /* @__PURE__ */ a.jsx("path", { d: `M${r},${s - o} L${r + i},${s - i / 2 - o} L${r},${s - i - o} L${r - i},${s - i / 2 - o} Z`, fill: "#fff", opacity: 0.14 }),
    /* @__PURE__ */ a.jsx("path", { d: `M${r - i},${s - i / 2 - o + 5} L${r},${s - o + 5} L${r + i},${s - i / 2 - o + 5}`, fill: "none", stroke: c, strokeWidth: 3 }),
    x,
    /* @__PURE__ */ a.jsx("rect", { x: r - i / 2 - 3, y: s - i / 4 - 10, width: 6, height: 9, fill: c }),
    l ? (
      // a water tower on the roof
      /* @__PURE__ */ a.jsxs("g", { children: [
        /* @__PURE__ */ a.jsx("line", { x1: r - 4, y1: s - i / 2 - o, x2: r - 4, y2: s - i / 2 - o - 12, stroke: "#4a3a2a", strokeWidth: 1.5 }),
        /* @__PURE__ */ a.jsx("line", { x1: r + 4, y1: s - i / 2 - o, x2: r + 4, y2: s - i / 2 - o - 12, stroke: "#4a3a2a", strokeWidth: 1.5 }),
        /* @__PURE__ */ a.jsx("rect", { x: r - 6, y: s - i / 2 - o - 24, width: 12, height: 13, rx: 2, fill: "#8a6a44" }),
        /* @__PURE__ */ a.jsx("path", { d: `M${r - 7},${s - i / 2 - o - 24} L${r},${s - i / 2 - o - 30} L${r + 7},${s - i / 2 - o - 24} Z`, fill: "#5a4a36" })
      ] })
    ) : (
      // a rooftop garden: a few small green clumps
      /* @__PURE__ */ a.jsxs("g", { children: [
        /* @__PURE__ */ a.jsx("ellipse", { cx: r - 6, cy: s - i / 2 - o - 2, rx: 6, ry: 3, fill: t.leafLight }),
        /* @__PURE__ */ a.jsx("ellipse", { cx: r + 5, cy: s - i / 2 - o + 1, rx: 5, ry: 2.5, fill: t.leaf }),
        /* @__PURE__ */ a.jsx("ellipse", { cx: r, cy: s - i - o + 3, rx: 4, ry: 2, fill: t.leafMid })
      ] })
    )
  ] });
}
function ka({ x: e, y: t, P: n }) {
  const r = n.night ? "#6a4a3a" : "#a8705a", s = n.night ? "#553a2e" : "#8a5a48", o = n.night ? "#3a3a3e" : "#5d5f66", l = n.night ? "#ffcf7a" : "#3e4652";
  return /* @__PURE__ */ a.jsxs("g", { children: [
    /* @__PURE__ */ a.jsx("ellipse", { cx: e + 4, cy: t + 3, rx: 44, ry: 14, fill: "#000", opacity: 0.2 }),
    tt(e + 8, t, 26, 26, r, r, s),
    /* @__PURE__ */ a.jsx("path", { d: `M${e + 8 - 26},${t - 13 - 26} L${e + 8},${t - 26} L${e + 8},${t - 26 - 16} L${e + 8 - 26},${t - 13 - 26 - 16} Z`, fill: o }),
    /* @__PURE__ */ a.jsx("path", { d: `M${e + 8},${t - 26} L${e + 8 + 26},${t - 13 - 26} L${e + 8 + 26},${t - 13 - 26 - 16} L${e + 8},${t - 26 - 16} Z`, fill: s, opacity: 0.9 }),
    Array.from({ length: 3 }, (i, u) => /* @__PURE__ */ a.jsx("path", { d: `M${e - 12 + u * 7},${t - 8 + u * 3.5} l0,-9 a2,2 0 0 1 4,0 l0,9 Z`, fill: l }, u)),
    tt(e - 18, t - 2, 10, 64, r, r, s),
    /* @__PURE__ */ a.jsx("path", { d: `M${e - 28},${t - 2 - 5 - 64} L${e - 18},${t - 2 - 64 - 26} L${e - 8},${t - 2 - 5 - 64} L${e - 18},${t - 2 - 64} Z`, fill: o }),
    /* @__PURE__ */ a.jsx("path", { d: `M${e - 20.5},${t - 2 - 40} l0,-10 a2.5,2.5 0 0 1 5,0 l0,10 Z`, fill: l })
  ] });
}
function wa({ x: e, y: t, P: n }) {
  const r = n.night ? "#7d8288" : "#cfd3d6", s = n.night ? "#62676d" : "#aeb3b7", o = n.night ? "#b8bec4" : "#f2f3f4", l = 58, i = 26, u = 18;
  return /* @__PURE__ */ a.jsxs("g", { children: [
    /* @__PURE__ */ a.jsx("ellipse", { cx: e + 4, cy: t + 4, rx: l + 6, ry: i + 4, fill: "#000", opacity: 0.2 }),
    /* @__PURE__ */ a.jsx("path", { d: `M${e - l},${t} A${l},${i} 0 0 0 ${e + l},${t} L${e + l},${t - u} A${l},${i} 0 0 1 ${e - l},${t - u} Z`, fill: r }),
    /* @__PURE__ */ a.jsx("path", { d: `M${e},${t + i} A${l},${i} 0 0 0 ${e + l},${t} L${e + l},${t - u} A${l},${i} 0 0 1 ${e},${t - u + i} Z`, fill: s }),
    Array.from({ length: 10 }, (c, f) => {
      const h = Math.PI * (0.06 + f / 9 * 0.88), x = e - Math.cos(h) * l, y = t + Math.sin(h) * i;
      return /* @__PURE__ */ a.jsx("rect", { x: x - 2, y: y - u + 4, width: 4, height: 6, fill: n.night ? "#ffd88a" : "#7c8790", opacity: 0.8 }, f);
    }),
    /* @__PURE__ */ a.jsx("path", { d: `M${e - l},${t - u} A${l},${i * 1.9} 0 0 1 ${e + l},${t - u} A${l},${i} 0 0 1 ${e - l},${t - u} Z`, fill: o }),
    [-0.55, -0.15, 0.25, 0.6].map((c, f) => /* @__PURE__ */ a.jsx(
      "path",
      {
        d: `M${e + c * l},${t - u + Math.sqrt(1 - c * c) * i} Q${e + c * l * 0.7},${t - u - i * 1.5} ${e + c * l * 0.2},${t - u - i * 1.85}`,
        fill: "none",
        stroke: n.night ? "#8d949a" : "#c6ccd1",
        strokeWidth: 1.5
      },
      f
    ))
  ] });
}
function va({ o: e, P: t }) {
  const { x: n, y: r } = D(e.x, e.y);
  return e.which === "dome" ? /* @__PURE__ */ a.jsx(wa, { x: n, y: r, P: t }) : /* @__PURE__ */ a.jsx(ka, { x: n, y: r, P: t });
}
function ys({ o: e, P: t }) {
  switch (e.kind) {
    case "broad":
      return /* @__PURE__ */ a.jsx(la, { o: e, P: t });
    case "cedar":
      return /* @__PURE__ */ a.jsx(ia, { o: e, P: t });
    case "lantern":
      return /* @__PURE__ */ a.jsx(aa, { o: e, P: t });
    case "stack":
      return /* @__PURE__ */ a.jsx(ua, { o: e, P: t });
    case "boulder":
      return /* @__PURE__ */ a.jsx(ca, { o: e, P: t });
    case "fern":
      return /* @__PURE__ */ a.jsx(fa, { o: e, P: t });
    case "building":
      return /* @__PURE__ */ a.jsx(ma, { o: e, P: t });
    case "tower":
      return /* @__PURE__ */ a.jsx(ga, { o: e, P: t });
    case "home":
      return /* @__PURE__ */ a.jsx($a, { o: e, P: t });
    case "landmark":
      return /* @__PURE__ */ a.jsx(va, { o: e, P: t });
    case "flowers":
      return /* @__PURE__ */ a.jsx(da, { o: e, P: t });
    case "hay":
      return /* @__PURE__ */ a.jsx(ha, { o: e, P: t });
    case "fence":
      return /* @__PURE__ */ a.jsx(pa, { o: e, P: t });
    case "flock":
      return /* @__PURE__ */ a.jsx(xa, { o: e, P: t });
    case "barn":
      return /* @__PURE__ */ a.jsx(ya, { o: e, P: t });
  }
}
function Sa({ world: e, P: t }) {
  return /* @__PURE__ */ a.jsxs("svg", { xmlns: xs, viewBox: `0 0 ${Ve} ${et}`, preserveAspectRatio: "none", children: [
    /* @__PURE__ */ a.jsx("defs", { children: /* @__PURE__ */ a.jsxs("radialGradient", { id: "lantern-glow", children: [
      /* @__PURE__ */ a.jsx("stop", { offset: "0", stopColor: "#ffcf7a", stopOpacity: 0.45 }),
      /* @__PURE__ */ a.jsx("stop", { offset: "1", stopColor: "#ffcf7a", stopOpacity: 0 })
    ] }) }),
    /* @__PURE__ */ a.jsx(na, { world: e, P: t }),
    /* @__PURE__ */ a.jsx(ra, { world: e, P: t }),
    /* @__PURE__ */ a.jsx(oa, { world: e, P: t }),
    e.things.filter((n) => n.kind !== "home" && n.kind !== "landmark").map((n, r) => /* @__PURE__ */ a.jsx(ys, { o: n, P: t }, r))
  ] });
}
function ja({ world: e, P: t }) {
  return /* @__PURE__ */ a.jsx("svg", { xmlns: xs, viewBox: `0 0 ${Ve} ${et}`, preserveAspectRatio: "none", children: e.things.filter((n) => n.kind === "home" || n.kind === "landmark").map((n, r) => /* @__PURE__ */ a.jsx(ys, { o: n, P: t }, r)) });
}
const Ma = 34, Ca = 0.16;
function oo({
  perches: e,
  species: t
}) {
  const n = U.useRef(null);
  return U.useEffect(() => {
    const r = n.current;
    if (!r || e.length < 2) return;
    const s = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let o = e[Math.floor(Math.random() * e.length)], l = o, i = o, u = "sit", c = performance.now(), f = 3e3 + Math.random() * 5e3, h = 1, x = c + 800 + Math.random() * 1500, y = 0, m = 0;
    const C = (F, Z) => {
      r.style.left = `${F / Ve * 100}%`, r.style.top = `${Z / et * 100}%`, r.dataset.mode = u, r.style.setProperty("--face", String(h));
    }, S = () => {
      const F = e.filter(
        (Q) => Q !== o && Math.hypot(Q.x - o.x, Q.y - o.y) < 900
      ), Z = F.length ? F : e.filter((Q) => Q !== o);
      return Z[Math.floor(Math.random() * Z.length)];
    }, b = (F) => {
      if (u === "sit") {
        let Z = 0;
        F > x && (y = F, x = F + 900 + Math.random() * 2200, Math.random() < 0.5 && (h = -h));
        const Q = (F - y) / 220;
        Q < 1 && (Z = Math.sin(Q * Math.PI) * 4), C(o.x, o.y - Z), F - c > f && !s && (l = o, i = S(), h = i.x >= l.x ? 1 : -1, u = "fly", c = F, f = Math.max(900, Math.hypot(i.x - l.x, i.y - l.y) / Ca));
      } else {
        const Z = Math.min(1, (F - c) / f), Q = Z < 0.5 ? 2 * Z * Z : 1 - (-2 * Z + 2) ** 2 / 2, A = Math.hypot(i.x - l.x, i.y - l.y), K = Math.sin(Q * Math.PI) * Math.min(120, 30 + A * 0.25), Y = Math.sin(F / 70) * 1.5;
        C(
          l.x + (i.x - l.x) * Q,
          l.y + (i.y - l.y) * Q - K + Y
        ), Z >= 1 && (o = i, u = "sit", c = F, f = 4e3 + Math.random() * 9e3, x = F + 600 + Math.random() * 1200);
      }
      m = requestAnimationFrame(b);
    };
    return m = requestAnimationFrame(b), () => cancelAnimationFrame(m);
  }, [e]), /* @__PURE__ */ a.jsx(
    "div",
    {
      ref: n,
      className: "dio-jay",
      style: { width: `${Ma / Ve * 100}%` },
      "aria-hidden": "true",
      children: t === "cardinal" ? /* @__PURE__ */ a.jsx(Ea, {}) : /* @__PURE__ */ a.jsx(ba, {})
    }
  );
}
function Ea() {
  return /* @__PURE__ */ a.jsxs("svg", { viewBox: "-12 -12 24 20", children: [
    /* @__PURE__ */ a.jsx("path", { d: "M-5,0 L-11.5,-2.5 L-11,2 Z", fill: "#9e1a17" }),
    /* @__PURE__ */ a.jsx("ellipse", { cx: 0, cy: 0, rx: 6, ry: 4, fill: "#c8231e" }),
    /* @__PURE__ */ a.jsx("path", { d: "M-3,1.8 Q2,5 6,1 Q2,2.8 -3,1.8 Z", fill: "#e0372c" }),
    /* @__PURE__ */ a.jsx(
      "path",
      {
        className: "jay-wing-rest",
        d: "M-4.5,-1 Q0,-3 4,-0.5 Q0,1.5 -4.5,-1 Z",
        fill: "#9e1a17"
      }
    ),
    /* @__PURE__ */ a.jsx(
      "path",
      {
        className: "jay-wing-up",
        d: "M-2,-1 L2,-10 L5,-9 L3,-1 Z",
        fill: "#b01f1a"
      }
    ),
    /* @__PURE__ */ a.jsx("circle", { cx: 6, cy: -3, r: 3, fill: "#d22a22" }),
    /* @__PURE__ */ a.jsx("path", { d: "M3.6,-4.5 L3.2,-11 L7.4,-5.2 Z", fill: "#c8231e" }),
    /* @__PURE__ */ a.jsx(
      "path",
      {
        d: "M6.2,-4.6 Q9.4,-4.4 9.6,-2 Q9,0.2 6.6,0 Q5.6,-2.2 6.2,-4.6 Z",
        fill: "#141414"
      }
    ),
    /* @__PURE__ */ a.jsx("circle", { cx: 7.1, cy: -3.4, r: 0.6, fill: "#3a3a3a" }),
    /* @__PURE__ */ a.jsx("path", { d: "M8.8,-4 L11.6,-2.6 L8.8,-1.2 Z", fill: "#f07a3a" }),
    /* @__PURE__ */ a.jsx(
      "path",
      {
        className: "jay-legs",
        d: "M-1,3.5 L-1.5,6 M2,3.5 L2,6",
        stroke: "#6a4a3a",
        strokeWidth: 0.7
      }
    )
  ] });
}
function ba() {
  return /* @__PURE__ */ a.jsxs("svg", { viewBox: "-12 -12 24 20", children: [
    /* @__PURE__ */ a.jsx("path", { d: "M-5,0 L-11,-2 L-11,2 Z", fill: "#2f5fa8" }),
    /* @__PURE__ */ a.jsx("path", { d: "M-10,-1.6 L-10,1.6", stroke: "#fff", strokeWidth: 0.8 }),
    /* @__PURE__ */ a.jsx("ellipse", { cx: 0, cy: 0, rx: 6, ry: 4, fill: "#3f78c8" }),
    /* @__PURE__ */ a.jsx("path", { d: "M-4,1.5 Q1,5.5 6,1 Q2,2.5 -4,1.5 Z", fill: "#eef2f4" }),
    /* @__PURE__ */ a.jsx(
      "path",
      {
        className: "jay-wing-rest",
        d: "M-4,-1 Q0,-3 4,-0.5 Q0,1.5 -4,-1 Z",
        fill: "#2f5fa8"
      }
    ),
    /* @__PURE__ */ a.jsx(
      "path",
      {
        className: "jay-wing-rest",
        d: "M-3,0 L-1,-1 M-1,0 L1,-1 M1,0 L3,-1",
        stroke: "#1b2430",
        strokeWidth: 0.6
      }
    ),
    /* @__PURE__ */ a.jsx(
      "path",
      {
        className: "jay-wing-up",
        d: "M-2,-1 L2,-10 L5,-9 L3,-1 Z",
        fill: "#3f78c8"
      }
    ),
    /* @__PURE__ */ a.jsx(
      "path",
      {
        className: "jay-wing-up",
        d: "M2,-10 L5,-9",
        stroke: "#fff",
        strokeWidth: 0.8
      }
    ),
    /* @__PURE__ */ a.jsx("circle", { cx: 6, cy: -3, r: 3, fill: "#4b86d4" }),
    /* @__PURE__ */ a.jsx("path", { d: "M4,-5 L4.5,-9.5 L7.5,-5.5 Z", fill: "#3f78c8" }),
    /* @__PURE__ */ a.jsx(
      "path",
      {
        d: "M3.4,-1.2 Q6,1.8 8.6,-1.4",
        fill: "none",
        stroke: "#141a22",
        strokeWidth: 0.9
      }
    ),
    /* @__PURE__ */ a.jsx(
      "path",
      {
        d: "M6.6,-1.6 Q7.8,-1.9 8.8,-2.4",
        fill: "none",
        stroke: "#f4f6f7",
        strokeWidth: 0.9
      }
    ),
    /* @__PURE__ */ a.jsx("circle", { cx: 7.1, cy: -3.4, r: 0.7, fill: "#0d1116" }),
    /* @__PURE__ */ a.jsx("path", { d: "M8.6,-3.4 L11,-2.8 L8.6,-2.2 Z", fill: "#1b2430" }),
    /* @__PURE__ */ a.jsx(
      "path",
      {
        className: "jay-legs",
        d: "M-1,3.5 L-1.5,6 M2,3.5 L2,6",
        stroke: "#2a2a2a",
        strokeWidth: 0.7
      }
    )
  ] });
}
const Mt = 0.55 / 1e3, mn = 0.36, so = 0.04, La = 0.17, Ct = 11, lo = 0.9, Tn = (e, t, n) => Math.min(t, n) >= e.from && Math.max(t, n) <= e.to;
function io(e, t) {
  const { pts: n, cum: r } = e, s = r[r.length - 1] || 1, o = (t % s + s) % s;
  let l = 0, i = r.length - 1;
  for (; i - l > 1; ) {
    const x = l + i >> 1;
    r[x] <= o ? l = x : i = x;
  }
  const u = n[l], c = n[(l + 1) % n.length], f = r[l + 1] - r[l] || 1, h = (o - r[l]) / f;
  return { x: u.x + (c.x - u.x) * h, y: u.y + (c.y - u.y) * h, hx: (c.x - u.x) / f, hy: (c.y - u.y) / f, d: h < 0.5 ? u.d : c.d, dir: h < 0.5 ? u.dir : c.dir };
}
function Ta(e, t) {
  const n = e.cum.length, r = t.filter((i) => i.kind === "closed");
  let s = [0, n - 1], o = -1, l = 0;
  for (let i = 1; i <= n; i++)
    (i === n || r.some((c) => Tn(c, i - 1, i))) && (i - 1 - l > o && (o = i - 1 - l, s = [l, i - 1]), l = i);
  return s;
}
function Ra({ tracks: e, px: t, view: n }) {
  const r = U.useRef(null), s = U.useRef(n);
  return s.current = n, U.useEffect(() => {
    var Q;
    const o = r.current, l = o == null ? void 0 : o.getContext("2d");
    if (!o || !l) return;
    o.width = t.w, o.height = t.h;
    const i = t.w / Ve, u = ((Q = window.matchMedia) == null ? void 0 : Q.call(window, "(prefers-reduced-motion: reduce)").matches) ?? !1;
    let c = 1234567;
    const f = () => (c = c * 1103515245 + 12345 & 2147483647, c / 2147483647), h = e.map((A) => {
      const K = A.line.id === "5" || A.line.id === "6" ? 3 : 6, Y = A.line.trains, le = A.cum[A.cum.length - 1], oe = Array.from({ length: Y }, (ie, q) => ({
        track: A,
        cars: K,
        s: q * 2 * le / Y,
        v: Mt,
        stopAt: null,
        waitUntil: 0,
        lastStation: -1
      })), P = [0, A.cum.length - 1], N = eo(A, P), pe = N.cum[N.cum.length - 1];
      return oe.forEach((ie, q) => ie.s = q * pe / Y), { track: A, sims: oe, range: P, path: N };
    }), x = (A, K, Y = 0) => {
      const le = hs(A, K), oe = ht(le.u, le.v);
      return { x: Math.round(oe.x * i), y: Math.round((oe.y - Y) * i) };
    }, y = (A, K) => {
      l.fillStyle = K, l.beginPath(), l.moveTo(A[0].x, A[0].y);
      for (let Y = 1; Y < A.length; Y++) l.lineTo(A[Y].x, A[Y].y);
      l.closePath(), l.fill();
    }, m = (A, K, Y) => ({ x: A.x + (K.x - A.x) * Y, y: A.y + (K.y - A.y) * Y }), C = (A, K, Y, le, oe, P, N) => y([m(A, Y, oe), m(K, le, oe), m(K, le, P), m(A, Y, P)], N), S = (A, K, Y, le) => {
      const { hx: oe, hy: P } = K, N = -P, pe = oe, ie = mn / 2, q = La / 2, p = (L, z, I = 0) => x(K.x + oe * L + N * z, K.y + P * L + pe * z, I), k = [p(-ie, -q), p(ie, -q), p(ie, q), p(-ie, q)], j = [p(-ie, -q, Ct), p(ie, -q, Ct), p(ie, q, Ct), p(-ie, q, Ct)], $ = (k[0].y + k[2].y) / 2, v = A.line.id === "5" || A.line.id === "6";
      y(k.map((L) => ({ x: L.x + 1, y: L.y + 1 })), "rgba(0,0,0,0.3)");
      for (let L = 0; L < 4; L++) {
        const z = k[L], I = k[(L + 1) % 4];
        if ((z.y + I.y) / 2 < $) continue;
        const _ = j[L], B = j[(L + 1) % 4];
        if (L % 2 === 0) {
          y([z, I, B, _], v ? "#eef0f1" : "#b9bec4"), v ? C(z, I, _, B, 0.2, 0.34, A.line.colour) : C(z, I, _, B, 0.28, 0.38, "#da251d"), C(z, I, _, B, 0.48, 0.82, "#262b31");
          for (let O = 0; O < 3; O++) {
            const J = 0.12 + O * 0.28;
            C(m(z, I, J), m(z, I, J + 0.16), m(_, B, J), m(_, B, J + 0.16), 0.53, 0.77, "#e9f0f4");
          }
        } else {
          y([z, I, B, _], v ? "#d5d8da" : "#9aa0a7");
          const O = L === 1;
          if (O && Y || !O && le) {
            C(z, I, _, B, 0.15, 0.88, "#1d2126");
            const J = m(m(z, I, 0.25), m(_, B, 0.25), 0.28), xe = m(m(z, I, 0.75), m(_, B, 0.75), 0.28);
            if (l.fillStyle = O ? "#fff2b0" : "#ff4030", l.fillRect(J.x - 1, J.y - 1, 2, 2), l.fillRect(xe.x - 1, xe.y - 1, 2, 2), O) {
              const re = m(m(z, I, 0.5), m(_, B, 0.5), 0.72);
              l.fillStyle = A.line.colour, l.fillRect(re.x - 2, re.y - 1, 4, 3);
            }
          }
        }
      }
      y(j, v ? "#f4f5f6" : "#d6dade");
    };
    let b = 0, F = performance.now();
    const Z = (A) => {
      var oe;
      b = requestAnimationFrame(Z);
      const K = Math.min(100, A - F);
      if (K < 1e3 / 30) return;
      F = A;
      const Y = s.current;
      l.clearRect(0, 0, o.width, o.height);
      const le = [];
      for (const P of h) {
        const { track: N } = P, pe = (Y == null ? void 0 : Y.stretches.filter(($) => $.line === N.line.id)) ?? [], ie = N.cum.length;
        if (pe.some(($) => $.kind === "closed" && $.from === 0 && $.to === ie - 1)) continue;
        const q = Ta(N, pe);
        if (q[0] !== P.range[0] || q[1] !== P.range[1]) {
          const $ = P.path.cum[P.path.cum.length - 1] || 1;
          P.path = eo(N, q);
          const v = P.path.cum[P.path.cum.length - 1] || 1;
          for (const L of P.sims)
            L.s = L.s / $ * v, L.stopAt = null;
          P.range = q;
        }
        const p = P.path, k = p.cum[p.cum.length - 1] || 1, j = (((oe = P.sims[0]) == null ? void 0 : oe.cars) ?? 1) * (mn + so);
        if (!u) {
          const $ = [...P.sims].sort((v, L) => v.s - L.s);
          $.forEach((v, L) => {
            const z = $[(L + 1) % $.length], I = $.length > 1 ? ((z.s - v.s) % k + k) % k : 1 / 0, _ = io(p, v.s), B = _.d;
            let O = 0;
            for (; O < ie - 2 && N.cum[O + 1] < B; ) O++;
            const J = pe.some((T) => (T.kind === "slow" || T.kind === "delay") && Tn(T, O, O + 1)), xe = pe.some((T) => T.kind === "delay" && Tn(T, O, O + 1)), re = _.dir === 0 ? 0 : Math.min(B - N.cum[q[0]], N.cum[q[1]] - B);
            let Re = Mt * (J ? 0.45 : 1) * (re < 0.6 ? 0.55 + re * 0.75 : 1);
            const d = N.cum.findIndex((T) => Math.abs(T - B) < 0.05);
            if (d >= 0 && d !== v.lastStation && _.dir !== 0 && (v.lastStation = d, v.stopAt === null && f() < (xe ? 0.3 : 0.07))) {
              const T = d + _.dir;
              if (T >= q[0] && T <= q[1]) {
                const G = Math.abs(N.cum[T] - N.cum[d]);
                v.stopAt = v.s + G;
              }
            }
            if (A < v.waitUntil) Re = 0;
            else if (v.stopAt !== null) {
              const T = v.stopAt - v.s;
              T <= 0.01 ? (v.waitUntil = A + 1800 + f() * 2200, v.stopAt = null, Re = 0) : Re = Math.min(Re, Mt * Math.max(0.08, T / 1.2));
            }
            const w = I - j - lo;
            w < 0.8 && (Re = Math.min(Re, Mt * Math.max(0, w / 0.8))), v.v += (Re - v.v) * Math.min(1, K / 350);
            const E = Math.max(0, Math.min(v.v * K, Math.max(0, I - j - lo * 0.5)));
            v.s = (v.s + E) % k, v.stopAt !== null && v.stopAt >= k && (v.stopAt -= k);
          });
        }
        for (const $ of P.sims)
          for (let v = 0; v < $.cars; v++) {
            const L = io(p, $.s - v * (mn + so)), z = x(L.x, L.y).y;
            le.push({ y: z, draw: () => S(N, L, v === 0, v === $.cars - 1) });
          }
      }
      le.sort((P, N) => P.y - N.y).forEach((P) => P.draw());
    };
    return b = requestAnimationFrame(Z), () => cancelAnimationFrame(b);
  }, [e, t.w, t.h]), /* @__PURE__ */ a.jsx("canvas", { ref: r, className: "dio-trains", "aria-hidden": !0, style: { aspectRatio: `${Ve} / ${et}` } });
}
const ms = 6e4, Pe = 0.72, ao = 2.2, gn = 0.3, $n = 1.8, uo = { x: 0.2, y: 3 }, gs = {
  normal: "Running normally",
  slow: "Slow zones",
  delay: "Delays",
  part: "Part closed",
  closed: "No service"
}, co = {
  closed: "No service",
  delay: "Delays",
  slow: "Slow zone",
  notice: "Planned or reduced service",
  clear: "All clear"
}, Bt = (e) => e ? new Intl.DateTimeFormat("en-CA", { hour: "numeric", minute: "2-digit", timeZone: "America/Toronto" }).format(new Date(e)).replace(/\./g, "") : "", fo = (e) => e ? new Intl.DateTimeFormat("en-CA", { weekday: "short", month: "short", day: "numeric", timeZone: "America/Toronto" }).format(
  new Date(e)
) : "", nt = (e, t) => ({ left: `${e / Ve * 100}%`, top: `${t / et * 100}%` });
function Fa({ dark: e }) {
  return Ui() ? /* @__PURE__ */ a.jsx(Na, {}) : /* @__PURE__ */ a.jsx(Da, { dark: e });
}
function Na() {
  const [e, t] = U.useState(null), [n, r] = U.useState(Date.now());
  U.useEffect(() => {
    let o = new AbortController();
    const l = () => {
      o.abort(), o = new AbortController(), ho(o.signal).then((u) => {
        t(u), r(Date.now());
      }).catch(() => {
      });
    };
    l();
    const i = window.setInterval(l, ms);
    return () => {
      o.abort(), window.clearInterval(i);
    };
  }, []);
  const s = U.useMemo(() => e ? po(e, n) : null, [e, n]);
  return /* @__PURE__ */ a.jsxs("section", { className: "model dio dio-lines", "aria-labelledby": "dio-title", children: [
    /* @__PURE__ */ a.jsxs("div", { className: "news-head", children: [
      /* @__PURE__ */ a.jsx("h2", { id: "dio-title", children: "The TTC" }),
      /* @__PURE__ */ a.jsxs("span", { className: "model-sub", children: [
        "How each line is running",
        (e == null ? void 0 : e.fetchedAt) && /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
          " · as of ",
          Bt(e.fetchedAt)
        ] })
      ] })
    ] }),
    /* @__PURE__ */ a.jsx("div", { className: "model-lines", role: "list", "aria-label": "Lines", children: _e.map((o) => /* @__PURE__ */ a.jsxs("div", { className: "model-line", role: "listitem", children: [
      /* @__PURE__ */ a.jsx("span", { className: "model-bullet", style: { background: o.colour, color: o.ink }, children: o.id }),
      /* @__PURE__ */ a.jsx("span", { className: "model-line-name", children: o.name }),
      s && s.soon[o.id] && (s.state[o.id] === "normal" || s.state[o.id] === "slow") ? /* @__PURE__ */ a.jsx("span", { className: "model-state soon", children: s.soon[o.id] }) : /* @__PURE__ */ a.jsx("span", { className: `model-state ${(s == null ? void 0 : s.state[o.id]) ?? "normal"}`, children: s ? gs[s.state[o.id]] : "…" })
    ] }, o.id)) }),
    /* @__PURE__ */ a.jsxs("p", { className: "news-note", children: [
      "The details are under “TTC now”.",
      " ",
      /* @__PURE__ */ a.jsx("a", { href: "https://www.ttc.ca/service-alerts", target: "_blank", rel: "noopener noreferrer", children: "All TTC alerts" })
    ] })
  ] });
}
function Da({ dark: e }) {
  const t = U.useMemo(() => Ji(), []), [n, r] = U.useState(""), [s, o] = U.useState(""), [l, i] = U.useState(null), [u, c] = U.useState(!1), [f, h] = U.useState(Date.now()), [x, y] = U.useState(null), [m, C] = U.useState(!1), [S, b] = U.useState(null), [F, Z] = U.useState(() => {
    try {
      const d = localStorage.getItem("season-ttc-legend");
      return d ? d !== "closed" : window.innerWidth > 640;
    } catch {
      return window.innerWidth > 640;
    }
  }), Q = () => Z((d) => {
    try {
      localStorage.setItem("season-ttc-legend", d ? "closed" : "open");
    } catch {
    }
    return !d;
  }), A = U.useRef(null), K = U.useRef(null), Y = U.useRef(null), le = Ve * Pe, oe = et * Pe, P = { w: Math.round(le / ao), h: Math.round(oe / ao) };
  U.useEffect(() => {
    let d = !0;
    return r(""), Gr(/* @__PURE__ */ a.jsx(Sa, { world: t, P: e ? no : to }), { width: P.w, height: P.h, alpha: "binary" }).then(
      (w) => d && r(w)
    ), Gr(/* @__PURE__ */ a.jsx(ja, { world: t, P: e ? no : to }), { width: P.w, height: P.h, alpha: "binary" }).then(
      (w) => d && o(w)
    ), () => {
      d = !1;
    };
  }, [t, e, P.w, P.h]), U.useEffect(() => {
    let d = new AbortController();
    const w = () => {
      d.abort(), d = new AbortController(), ho(d.signal).then((T) => {
        i(T), c(!1), h(Date.now());
      }).catch((T) => (T == null ? void 0 : T.name) !== "AbortError" && c(!0));
    };
    w();
    const E = window.setInterval(w, ms);
    return () => {
      d.abort(), window.clearInterval(E);
    };
  }, []);
  const N = U.useMemo(() => l ? po(l, f) : null, [l, f]), pe = U.useCallback(
    (d) => {
      const w = A.current;
      if (!w) return d;
      const E = w.clientWidth, T = w.clientHeight, G = Math.max(gn, Math.min($n, d.z)), X = le * G, se = oe * G, ue = Math.max(E / 3 - X, Math.min(E * 2 / 3, d.tx)), lt = Math.max(T / 3 - se, Math.min(T * 2 / 3, d.ty));
      return { tx: ue, ty: lt, z: G };
    },
    [le, oe]
  ), ie = U.useCallback(
    (d, w, E, T = !0) => {
      const G = A.current;
      G && (C(T), y(pe({ tx: G.clientWidth / 2 - d * Pe * E, ty: G.clientHeight / 2 - w * Pe * E, z: E })));
    },
    [pe]
  ), q = U.useCallback(() => {
    const d = A.current;
    if (!d) return;
    const w = D(uo.x, uo.y);
    ie(w.x, w.y, Math.max(gn, Math.min(1.1, d.clientWidth / (le * 0.42))), x !== null);
  }, [ie, le, x]);
  U.useEffect(() => {
    x || q();
  }, [x, q]);
  const p = (d, w, E) => {
    const T = A.current;
    if (!T || !x) return;
    const G = w ?? T.clientWidth / 2, X = E ?? T.clientHeight / 2, se = Math.max(gn, Math.min($n, x.z * d)), ue = se / x.z;
    C(w === void 0), y(pe({ z: se, tx: G - (G - x.tx) * ue, ty: X - (X - x.ty) * ue }));
  }, k = (d) => {
    const w = A.current, E = t.tracks.find(($e) => $e.line.id === d);
    if (!w || !E) return;
    const T = E.pts.map(($e) => D($e.x, $e.y)), G = Math.min(...T.map(($e) => $e.x)), X = Math.max(...T.map(($e) => $e.x)), se = Math.min(...T.map(($e) => $e.y)), ue = Math.max(...T.map(($e) => $e.y)), lt = Math.min($n, w.clientWidth * 0.85 / ((X - G + 120) * Pe), w.clientHeight * 0.8 / ((ue - se + 160) * Pe));
    ie((G + X) / 2, (se + ue) / 2 - 20, lt), b(null);
  }, j = (d) => {
    !x || d.target.closest("button, a, .dio-pop, .dio-legend") || (Y.current = { x: d.clientX, y: d.clientY, tx: x.tx, ty: x.ty, moved: !1 }, d.currentTarget.setPointerCapture(d.pointerId), C(!1));
  }, $ = (d) => {
    const w = Y.current;
    if (!w || !x) return;
    const E = d.clientX - w.x, T = d.clientY - w.y;
    Math.abs(E) + Math.abs(T) > 3 && (w.moved = !0), y(pe({ z: x.z, tx: w.tx + E, ty: w.ty + T }));
  }, v = () => {
    Y.current && !Y.current.moved && b(null), Y.current = null;
  };
  U.useEffect(() => {
    const d = A.current;
    if (!d) return;
    const w = (E) => {
      if (!E.ctrlKey) return;
      E.preventDefault();
      const T = d.getBoundingClientRect();
      p(Math.exp(-E.deltaY * 25e-4), E.clientX - T.left, E.clientY - T.top);
    };
    return d.addEventListener("wheel", w, { passive: !1 }), () => d.removeEventListener("wheel", w);
  }), U.useEffect(() => {
    if (!S) return;
    const d = (w) => w.key === "Escape" && b(null);
    return window.addEventListener("keydown", d), () => window.removeEventListener("keydown", d);
  }, [S]);
  const L = (d) => t.tracks.find((w) => w.line.id === d), z = (d) => L(d.line).pts.slice(d.from, d.to + 1).map((w) => D(w.x, w.y)).map((w) => `${w.x.toFixed(1)},${w.y.toFixed(1)}`).join(" "), I = (d) => {
    const w = L(d.line).pts;
    if (d.from === d.to) return D(w[d.from].x, w[d.from].y);
    const E = Math.floor((d.from + d.to) / 2), T = w[E], G = w[Math.min(d.to, E + 1)];
    return D((T.x + G.x) / 2, (T.y + G.y) / 2);
  }, _ = (d) => _e.find((w) => w.id === d), B = (d, w) => {
    var G;
    d.stopPropagation();
    const E = (G = K.current) == null ? void 0 : G.getBoundingClientRect(), T = d.currentTarget.getBoundingClientRect();
    E && b({ ...w, x: T.left + T.width / 2 - E.left, y: T.top - E.top });
  }, O = (N == null ? void 0 : N.stretches.filter((d) => d.kind !== "slow")) ?? [], J = ((N == null ? void 0 : N.stretches) ?? []).filter((d) => d.kind === "closed").flatMap((d) => {
    const w = L(d.line).pts;
    return (d.from === d.to ? [[d.from, d.from]] : [
      [d.from, d.from + 1],
      [d.to, d.to - 1]
    ]).map(([T, G]) => {
      const X = w[T], se = w[G];
      return { st: d, ...D(X.x + (se.x - X.x) * 0.3, X.y + (se.y - X.y) * 0.3) };
    });
  }), xe = (N == null ? void 0 : N.stretches.filter((d) => d.kind === "slow")) ?? [], re = [
    ...xe.reduce((d, w) => {
      const E = `${w.line}:${w.from}-${w.to}`;
      return d.set(E, [...d.get(E) ?? [], w]), d;
    }, /* @__PURE__ */ new Map()).values()
  ], Re = (x == null ? void 0 : x.z) ?? 1;
  return /* @__PURE__ */ a.jsxs("section", { className: "model dio", ref: K, "aria-labelledby": "dio-title", children: [
    /* @__PURE__ */ a.jsxs("div", { className: "news-head", children: [
      /* @__PURE__ */ a.jsx("h2", { id: "dio-title", children: "The TTC" }),
      /* @__PURE__ */ a.jsxs("span", { className: "model-sub", children: [
        "Every subway and LRT stop, live",
        (l == null ? void 0 : l.fetchedAt) && /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
          " · as of ",
          Bt(l.fetchedAt)
        ] })
      ] })
    ] }),
    /* @__PURE__ */ a.jsx("div", { className: "model-lines", role: "group", "aria-label": "Lines", children: _e.map((d) => /* @__PURE__ */ a.jsxs("button", { className: "model-line", onClick: () => k(d.id), title: `Go to Line ${d.id} ${d.name}`, children: [
      /* @__PURE__ */ a.jsx("span", { className: "model-bullet", style: { background: d.colour, color: d.ink }, children: d.id }),
      /* @__PURE__ */ a.jsx("span", { className: "model-line-name", children: d.name }),
      N && N.soon[d.id] && (N.state[d.id] === "normal" || N.state[d.id] === "slow") ? /* @__PURE__ */ a.jsx("span", { className: "model-state soon", children: N.soon[d.id] }) : /* @__PURE__ */ a.jsx("span", { className: `model-state ${(N == null ? void 0 : N.state[d.id]) ?? "normal"}`, children: N ? gs[N.state[d.id]] : "…" })
    ] }, d.id)) }),
    /* @__PURE__ */ a.jsxs(
      "div",
      {
        className: "dio-view",
        ref: A,
        onPointerDown: j,
        onPointerMove: $,
        onPointerUp: v,
        onPointerCancel: v,
        role: "img",
        "aria-label": "A model railway of the TTC subway and LRT lines. Drag to move about; use the buttons to zoom.",
        children: [
          x && /* @__PURE__ */ a.jsxs(
            "div",
            {
              className: `dio-world${m ? " gliding" : ""}`,
              style: {
                width: le,
                height: oe,
                transform: `translate(${x.tx}px, ${x.ty}px) scale(${x.z})`,
                "--inv": 1 / Re
              },
              children: [
                n && /* @__PURE__ */ a.jsx("img", { className: "dio-art", src: n, alt: "", draggable: !1 }),
                n && /* @__PURE__ */ a.jsx(Ra, { tracks: t.tracks, px: P, view: N }),
                n && s && /* @__PURE__ */ a.jsx("img", { className: "dio-art", src: s, alt: "", draggable: !1 }),
                e && n && t.lights.map((d, w) => /* @__PURE__ */ a.jsx("i", { className: "dio-flame", style: { ...nt(d.x, d.y), animationDelay: `${-w * 0.37}s` } }, w)),
                /* @__PURE__ */ a.jsxs("svg", { className: "dio-overlay", viewBox: `0 0 ${Ve} ${et}`, preserveAspectRatio: "none", children: [
                  /* @__PURE__ */ a.jsx("defs", { children: /* @__PURE__ */ a.jsxs("pattern", { id: "dio-stripes", width: 10, height: 10, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)", children: [
                    /* @__PURE__ */ a.jsx("rect", { width: 10, height: 10, fill: "#f4f1ea" }),
                    /* @__PURE__ */ a.jsx("rect", { width: 5, height: 10, fill: "#d0281c" })
                  ] }) }),
                  N == null ? void 0 : N.stretches.map((d, w) => /* @__PURE__ */ a.jsx("polyline", { points: z(d), className: `dio-trouble ${d.kind}` }, `t${w}`)),
                  J.map((d, w) => /* @__PURE__ */ a.jsxs(
                    "g",
                    {
                      className: "dio-barrier",
                      transform: `translate(${d.x.toFixed(1)} ${d.y.toFixed(1)})`,
                      onClick: (E) => B(E, {
                        title: `No service, Line ${d.st.line}`,
                        items: [{ line: _(d.st.line), alert: d.st.alert, text: He(d.st.alert) }]
                      }),
                      children: [
                        /* @__PURE__ */ a.jsx("title", { children: He(d.st.alert) }),
                        /* @__PURE__ */ a.jsx("ellipse", { cx: 0, cy: 2, rx: 24, ry: 6, fill: "#000", opacity: 0.25 }),
                        /* @__PURE__ */ a.jsx("rect", { x: -17, y: -16, width: 3, height: 18, fill: "#3a3a3a" }),
                        /* @__PURE__ */ a.jsx("rect", { x: 14, y: -16, width: 3, height: 18, fill: "#3a3a3a" }),
                        /* @__PURE__ */ a.jsx("rect", { x: -22, y: -24, width: 44, height: 10, rx: 1.5, fill: "url(#dio-stripes)", stroke: "#5a1410", strokeWidth: 1 })
                      ]
                    },
                    `b${w}`
                  )),
                  xe.map((d, w) => /* @__PURE__ */ a.jsx(
                    "polyline",
                    {
                      points: z(d),
                      className: "dio-slow-hit",
                      onClick: (E) => B(E, {
                        title: `Slow zone, Line ${d.line}`,
                        items: [{ line: _(d.line), alert: d.alert, text: He(d.alert) }]
                      }),
                      children: /* @__PURE__ */ a.jsx("title", { children: He(d.alert) })
                    },
                    `z${w}`
                  ))
                ] }),
                t.stations.map((d) => {
                  const w = D(d.x, d.y);
                  return /* @__PURE__ */ a.jsx("span", { className: `dio-stn${d.major ? " major" : ""}`, style: nt(w.x, w.y - 34), children: /* @__PURE__ */ a.jsxs("span", { className: "dio-stn-name", style: { left: d.label.dx * Pe, top: (d.label.dy + 34) * Pe }, children: [
                    d.lines.map((E) => /* @__PURE__ */ a.jsx("i", { className: "dio-dot", style: { background: _(E).colour } }, E)),
                    d.name
                  ] }) }, d.name);
                }),
                n && /* @__PURE__ */ a.jsx(oo, { perches: t.perches, species: "jay" }),
                n && /* @__PURE__ */ a.jsx(oo, { perches: t.perches, species: "cardinal" }),
                t.homes.filter((d) => d.label).map((d) => /* @__PURE__ */ a.jsx("span", { className: `dio-home ${d.who}${d.landmark ? " landmark" : ""}`, style: nt(d.x, d.y), children: /* @__PURE__ */ a.jsx("span", { className: "dio-home-tag", children: d.label }) }, d.who)),
                O.map((d, w) => {
                  const E = I(d);
                  return /* @__PURE__ */ a.jsx(
                    "button",
                    {
                      className: `dio-lamp ${d.kind}`,
                      style: nt(E.x, E.y - 46),
                      onClick: (T) => B(T, {
                        title: `${co[d.kind]}, Line ${d.line}`,
                        items: [{ line: _(d.line), alert: d.alert, text: He(d.alert) }]
                      }),
                      "aria-label": `${co[d.kind]} on Line ${d.line}: ${He(d.alert)}`
                    },
                    `l${w}`
                  );
                }),
                re.map((d, w) => {
                  const E = d[0], T = I(E);
                  return /* @__PURE__ */ a.jsx(
                    "button",
                    {
                      className: "dio-slow-sign",
                      style: nt(T.x, T.y - 30),
                      onClick: (G) => B(G, {
                        title: `Slow zone${d.length > 1 ? "s" : ""}, Line ${E.line}`,
                        items: d.map((X) => ({ line: _(X.line), alert: X.alert, text: He(X.alert) }))
                      }),
                      "aria-label": `Slow zone on Line ${E.line}: ${He(E.alert)}`,
                      title: "Slow zone"
                    },
                    `s${w}`
                  );
                }),
                N == null ? void 0 : N.outages.map((d, w) => {
                  const E = t.stations.find((ue) => ue.name === d.station);
                  if (!E) return null;
                  const T = E.bare ? 0 : 0.52 + E.shift, G = (E.major ? 0.3 : 0.15) - E.slide, X = D(E.x, E.y), se = E.bare ? { x: X.x + E.label.dx, y: X.y + E.label.dy + 26 } : D(E.x - E.hy * E.side * T - E.hx * G, E.y + E.hx * E.side * T - E.hy * G);
                  return /* @__PURE__ */ a.jsx(
                    "button",
                    {
                      className: "dio-outage",
                      style: nt(se.x, se.y - 6),
                      onClick: (ue) => B(ue, {
                        title: `${d.station}: ${d.what.toLowerCase()} out of service`,
                        items: [{ alert: d.alert, text: d.alert.header }]
                      }),
                      "aria-label": `${d.what} out of service at ${d.station}`
                    },
                    `o${w}`
                  );
                })
              ]
            }
          ),
          !n && /* @__PURE__ */ a.jsx("p", { className: "dio-loading", children: "Laying the track…" }),
          /* @__PURE__ */ a.jsxs("div", { className: `dio-legend${F ? " open" : ""}`, children: [
            /* @__PURE__ */ a.jsx("button", { className: "dio-legend-toggle", onClick: Q, "aria-expanded": F, children: F ? "Legend ▾" : "Legend ▸" }),
            F && /* @__PURE__ */ a.jsxs("ul", { children: [
              /* @__PURE__ */ a.jsxs("li", { children: [
                /* @__PURE__ */ a.jsx("i", { className: "sym lamp red" }),
                " Delays or no service"
              ] }),
              /* @__PURE__ */ a.jsxs("li", { children: [
                /* @__PURE__ */ a.jsx("i", { className: "sym barrier" }),
                " Closed: no trains past here"
              ] }),
              /* @__PURE__ */ a.jsxs("li", { children: [
                /* @__PURE__ */ a.jsx("i", { className: "sym lamp blue" }),
                " Planned or reduced service"
              ] }),
              /* @__PURE__ */ a.jsxs("li", { children: [
                /* @__PURE__ */ a.jsx("i", { className: "sym lamp green" }),
                " All clear"
              ] }),
              /* @__PURE__ */ a.jsxs("li", { children: [
                /* @__PURE__ */ a.jsx("i", { className: "sym diamond" }),
                " Slow zone: trains run slower"
              ] }),
              /* @__PURE__ */ a.jsxs("li", { children: [
                /* @__PURE__ */ a.jsx("i", { className: "sym square" }),
                " Elevator or escalator out"
              ] }),
              /* @__PURE__ */ a.jsx("li", { className: "dio-legend-note", children: "Click any sign for the details." })
            ] })
          ] }),
          /* @__PURE__ */ a.jsxs("div", { className: "dio-controls", children: [
            /* @__PURE__ */ a.jsx("button", { onClick: () => p(1.35), "aria-label": "Zoom in", title: "Zoom in", children: "+" }),
            /* @__PURE__ */ a.jsx("button", { onClick: () => p(1 / 1.35), "aria-label": "Zoom out", title: "Zoom out", children: "−" }),
            /* @__PURE__ */ a.jsx("button", { onClick: q, "aria-label": "Back to the start", title: "Back to the start", children: "⌂" })
          ] })
        ]
      }
    ),
    S && /* @__PURE__ */ a.jsxs(
      "div",
      {
        className: "model-pop dio-pop",
        style: { left: S.x, top: S.y },
        onClick: (d) => d.stopPropagation(),
        role: "dialog",
        "aria-label": S.title,
        children: [
          /* @__PURE__ */ a.jsx("button", { className: "model-pop-close", onClick: () => b(null), "aria-label": "Close", children: "×" }),
          /* @__PURE__ */ a.jsx("strong", { children: S.title }),
          S.items.map((d, w) => /* @__PURE__ */ a.jsxs("div", { className: "model-pop-item", children: [
            d.line && /* @__PURE__ */ a.jsx("span", { className: "model-bullet small", style: { background: d.line.colour, color: d.line.ink }, children: d.line.id }),
            /* @__PURE__ */ a.jsxs("span", { children: [
              d.text,
              d.alert.direction && /* @__PURE__ */ a.jsxs("span", { className: "model-pop-meta", children: [
                " · ",
                d.alert.direction
              ] }),
              d.alert.start && /* @__PURE__ */ a.jsxs("span", { className: "model-pop-meta", children: [
                " ",
                "· since ",
                fo(d.alert.start),
                ", ",
                Bt(d.alert.start)
              ] }),
              d.alert.end && /* @__PURE__ */ a.jsxs("span", { className: "model-pop-meta", children: [
                " ",
                "· until ",
                fo(d.alert.end),
                ", ",
                Bt(d.alert.end)
              ] })
            ] })
          ] }, w))
        ]
      }
    ),
    /* @__PURE__ */ a.jsxs("p", { className: "model-hint", children: [
      N ? /* @__PURE__ */ a.jsx(a.Fragment, { children: "Drag to look around and zoom with the buttons or a pinch; click a line above to go to it. The legend in the corner explains the signs." }) : u ? "The TTC alerts could not be reached; the trains run as usual. Trying again in a minute." : "Asking the TTC…",
      (l == null ? void 0 : l.stale) && " The TTC has not answered for a while, so this may be out of date.",
      " ",
      /* @__PURE__ */ a.jsx("a", { href: "https://www.ttc.ca/service-alerts", target: "_blank", rel: "noopener noreferrer", children: "All TTC alerts" })
    ] })
  ] });
}
function _a(e) {
  const t = document.createElement("div");
  t.className = "season-root cf-toronto cf-ttc", t.dataset.theme = "dark", e.append(t);
  const n = ws(t);
  return n.render(
    /* @__PURE__ */ a.jsx("div", { className: "model-wrap", children: /* @__PURE__ */ a.jsx(Fa, { dark: !0 }) })
  ), () => {
    n.unmount(), t.remove();
  };
}
export {
  _a as mount
};
