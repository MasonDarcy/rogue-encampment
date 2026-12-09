var l0 = { exports: {} }, tl = {}, c0 = { exports: {} }, ye = {};
/**
 * @license React
 * react.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var Gi = Symbol.for("react.element"), v2 = Symbol.for("react.portal"), j2 = Symbol.for("react.fragment"), $2 = Symbol.for("react.strict_mode"), b2 = Symbol.for("react.profiler"), S2 = Symbol.for("react.provider"), M2 = Symbol.for("react.context"), C2 = Symbol.for("react.forward_ref"), L2 = Symbol.for("react.suspense"), E2 = Symbol.for("react.memo"), N2 = Symbol.for("react.lazy"), uf = Symbol.iterator;
function A2(e) {
  return e === null || typeof e != "object" ? null : (e = uf && e[uf] || e["@@iterator"], typeof e == "function" ? e : null);
}
var u0 = { isMounted: function() {
  return !1;
}, enqueueForceUpdate: function() {
}, enqueueReplaceState: function() {
}, enqueueSetState: function() {
} }, d0 = Object.assign, f0 = {};
function Ts(e, t, n) {
  this.props = e, this.context = t, this.refs = f0, this.updater = n || u0;
}
Ts.prototype.isReactComponent = {};
Ts.prototype.setState = function(e, t) {
  if (typeof e != "object" && typeof e != "function" && e != null) throw Error("setState(...): takes an object of state variables to update or a function which returns an object of state variables.");
  this.updater.enqueueSetState(this, e, t, "setState");
};
Ts.prototype.forceUpdate = function(e) {
  this.updater.enqueueForceUpdate(this, e, "forceUpdate");
};
function h0() {
}
h0.prototype = Ts.prototype;
function Fu(e, t, n) {
  this.props = e, this.context = t, this.refs = f0, this.updater = n || u0;
}
var Iu = Fu.prototype = new h0();
Iu.constructor = Fu;
d0(Iu, Ts.prototype);
Iu.isPureReactComponent = !0;
var df = Array.isArray, p0 = Object.prototype.hasOwnProperty, Ru = { current: null }, m0 = { key: !0, ref: !0, __self: !0, __source: !0 };
function g0(e, t, n) {
  var r, s = {}, a = null, o = null;
  if (t != null) for (r in t.ref !== void 0 && (o = t.ref), t.key !== void 0 && (a = "" + t.key), t) p0.call(t, r) && !m0.hasOwnProperty(r) && (s[r] = t[r]);
  var l = arguments.length - 2;
  if (l === 1) s.children = n;
  else if (1 < l) {
    for (var c = Array(l), u = 0; u < l; u++) c[u] = arguments[u + 2];
    s.children = c;
  }
  if (e && e.defaultProps) for (r in l = e.defaultProps, l) s[r] === void 0 && (s[r] = l[r]);
  return { $$typeof: Gi, type: e, key: a, ref: o, props: s, _owner: Ru.current };
}
function T2(e, t) {
  return { $$typeof: Gi, type: e.type, key: t, ref: e.ref, props: e.props, _owner: e._owner };
}
function zu(e) {
  return typeof e == "object" && e !== null && e.$$typeof === Gi;
}
function F2(e) {
  var t = { "=": "=0", ":": "=2" };
  return "$" + e.replace(/[=:]/g, function(n) {
    return t[n];
  });
}
var ff = /\/+/g;
function El(e, t) {
  return typeof e == "object" && e !== null && e.key != null ? F2("" + e.key) : t.toString(36);
}
function _a(e, t, n, r, s) {
  var a = typeof e;
  (a === "undefined" || a === "boolean") && (e = null);
  var o = !1;
  if (e === null) o = !0;
  else switch (a) {
    case "string":
    case "number":
      o = !0;
      break;
    case "object":
      switch (e.$$typeof) {
        case Gi:
        case v2:
          o = !0;
      }
  }
  if (o) return o = e, s = s(o), e = r === "" ? "." + El(o, 0) : r, df(s) ? (n = "", e != null && (n = e.replace(ff, "$&/") + "/"), _a(s, t, n, "", function(u) {
    return u;
  })) : s != null && (zu(s) && (s = T2(s, n + (!s.key || o && o.key === s.key ? "" : ("" + s.key).replace(ff, "$&/") + "/") + e)), t.push(s)), 1;
  if (o = 0, r = r === "" ? "." : r + ":", df(e)) for (var l = 0; l < e.length; l++) {
    a = e[l];
    var c = r + El(a, l);
    o += _a(a, t, n, c, s);
  }
  else if (c = A2(e), typeof c == "function") for (e = c.call(e), l = 0; !(a = e.next()).done; ) a = a.value, c = r + El(a, l++), o += _a(a, t, n, c, s);
  else if (a === "object") throw t = String(e), Error("Objects are not valid as a React child (found: " + (t === "[object Object]" ? "object with keys {" + Object.keys(e).join(", ") + "}" : t) + "). If you meant to render a collection of children, use an array instead.");
  return o;
}
function na(e, t, n) {
  if (e == null) return e;
  var r = [], s = 0;
  return _a(e, r, "", "", function(a) {
    return t.call(n, a, s++);
  }), r;
}
function I2(e) {
  if (e._status === -1) {
    var t = e._result;
    t = t(), t.then(function(n) {
      (e._status === 0 || e._status === -1) && (e._status = 1, e._result = n);
    }, function(n) {
      (e._status === 0 || e._status === -1) && (e._status = 2, e._result = n);
    }), e._status === -1 && (e._status = 0, e._result = t);
  }
  if (e._status === 1) return e._result.default;
  throw e._result;
}
var yt = { current: null }, Da = { transition: null }, R2 = { ReactCurrentDispatcher: yt, ReactCurrentBatchConfig: Da, ReactCurrentOwner: Ru };
function y0() {
  throw Error("act(...) is not supported in production builds of React.");
}
ye.Children = { map: na, forEach: function(e, t, n) {
  na(e, function() {
    t.apply(this, arguments);
  }, n);
}, count: function(e) {
  var t = 0;
  return na(e, function() {
    t++;
  }), t;
}, toArray: function(e) {
  return na(e, function(t) {
    return t;
  }) || [];
}, only: function(e) {
  if (!zu(e)) throw Error("React.Children.only expected to receive a single React element child.");
  return e;
} };
ye.Component = Ts;
ye.Fragment = j2;
ye.Profiler = b2;
ye.PureComponent = Fu;
ye.StrictMode = $2;
ye.Suspense = L2;
ye.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED = R2;
ye.act = y0;
ye.cloneElement = function(e, t, n) {
  if (e == null) throw Error("React.cloneElement(...): The argument must be a React element, but you passed " + e + ".");
  var r = d0({}, e.props), s = e.key, a = e.ref, o = e._owner;
  if (t != null) {
    if (t.ref !== void 0 && (a = t.ref, o = Ru.current), t.key !== void 0 && (s = "" + t.key), e.type && e.type.defaultProps) var l = e.type.defaultProps;
    for (c in t) p0.call(t, c) && !m0.hasOwnProperty(c) && (r[c] = t[c] === void 0 && l !== void 0 ? l[c] : t[c]);
  }
  var c = arguments.length - 2;
  if (c === 1) r.children = n;
  else if (1 < c) {
    l = Array(c);
    for (var u = 0; u < c; u++) l[u] = arguments[u + 2];
    r.children = l;
  }
  return { $$typeof: Gi, type: e.type, key: s, ref: a, props: r, _owner: o };
};
ye.createContext = function(e) {
  return e = { $$typeof: M2, _currentValue: e, _currentValue2: e, _threadCount: 0, Provider: null, Consumer: null, _defaultValue: null, _globalName: null }, e.Provider = { $$typeof: S2, _context: e }, e.Consumer = e;
};
ye.createElement = g0;
ye.createFactory = function(e) {
  var t = g0.bind(null, e);
  return t.type = e, t;
};
ye.createRef = function() {
  return { current: null };
};
ye.forwardRef = function(e) {
  return { $$typeof: C2, render: e };
};
ye.isValidElement = zu;
ye.lazy = function(e) {
  return { $$typeof: N2, _payload: { _status: -1, _result: e }, _init: I2 };
};
ye.memo = function(e, t) {
  return { $$typeof: E2, type: e, compare: t === void 0 ? null : t };
};
ye.startTransition = function(e) {
  var t = Da.transition;
  Da.transition = {};
  try {
    e();
  } finally {
    Da.transition = t;
  }
};
ye.unstable_act = y0;
ye.useCallback = function(e, t) {
  return yt.current.useCallback(e, t);
};
ye.useContext = function(e) {
  return yt.current.useContext(e);
};
ye.useDebugValue = function() {
};
ye.useDeferredValue = function(e) {
  return yt.current.useDeferredValue(e);
};
ye.useEffect = function(e, t) {
  return yt.current.useEffect(e, t);
};
ye.useId = function() {
  return yt.current.useId();
};
ye.useImperativeHandle = function(e, t, n) {
  return yt.current.useImperativeHandle(e, t, n);
};
ye.useInsertionEffect = function(e, t) {
  return yt.current.useInsertionEffect(e, t);
};
ye.useLayoutEffect = function(e, t) {
  return yt.current.useLayoutEffect(e, t);
};
ye.useMemo = function(e, t) {
  return yt.current.useMemo(e, t);
};
ye.useReducer = function(e, t, n) {
  return yt.current.useReducer(e, t, n);
};
ye.useRef = function(e) {
  return yt.current.useRef(e);
};
ye.useState = function(e) {
  return yt.current.useState(e);
};
ye.useSyncExternalStore = function(e, t, n) {
  return yt.current.useSyncExternalStore(e, t, n);
};
ye.useTransition = function() {
  return yt.current.useTransition();
};
ye.version = "18.3.1";
c0.exports = ye;
var E = c0.exports;
/**
 * @license React
 * react-jsx-runtime.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var z2 = E, _2 = Symbol.for("react.element"), D2 = Symbol.for("react.fragment"), P2 = Object.prototype.hasOwnProperty, O2 = z2.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner, B2 = { key: !0, ref: !0, __self: !0, __source: !0 };
function x0(e, t, n) {
  var r, s = {}, a = null, o = null;
  n !== void 0 && (a = "" + n), t.key !== void 0 && (a = "" + t.key), t.ref !== void 0 && (o = t.ref);
  for (r in t) P2.call(t, r) && !B2.hasOwnProperty(r) && (s[r] = t[r]);
  if (e && e.defaultProps) for (r in t = e.defaultProps, t) s[r] === void 0 && (s[r] = t[r]);
  return { $$typeof: _2, type: e, key: a, ref: o, props: s, _owner: O2.current };
}
tl.Fragment = D2;
tl.jsx = x0;
tl.jsxs = x0;
l0.exports = tl;
var i = l0.exports, k0 = { exports: {} }, Ht = {}, w0 = { exports: {} }, v0 = {};
/**
 * @license React
 * scheduler.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
(function(e) {
  function t($, T) {
    var P = $.length;
    $.push(T);
    e: for (; 0 < P; ) {
      var G = P - 1 >>> 1, R = $[G];
      if (0 < s(R, T)) $[G] = T, $[P] = R, P = G;
      else break e;
    }
  }
  function n($) {
    return $.length === 0 ? null : $[0];
  }
  function r($) {
    if ($.length === 0) return null;
    var T = $[0], P = $.pop();
    if (P !== T) {
      $[0] = P;
      e: for (var G = 0, R = $.length, Z = R >>> 1; G < Z; ) {
        var J = 2 * (G + 1) - 1, ie = $[J], ce = J + 1, ve = $[ce];
        if (0 > s(ie, P)) ce < R && 0 > s(ve, ie) ? ($[G] = ve, $[ce] = P, G = ce) : ($[G] = ie, $[J] = P, G = J);
        else if (ce < R && 0 > s(ve, P)) $[G] = ve, $[ce] = P, G = ce;
        else break e;
      }
    }
    return T;
  }
  function s($, T) {
    var P = $.sortIndex - T.sortIndex;
    return P !== 0 ? P : $.id - T.id;
  }
  if (typeof performance == "object" && typeof performance.now == "function") {
    var a = performance;
    e.unstable_now = function() {
      return a.now();
    };
  } else {
    var o = Date, l = o.now();
    e.unstable_now = function() {
      return o.now() - l;
    };
  }
  var c = [], u = [], f = 1, h = null, d = 3, y = !1, g = !1, k = !1, b = typeof setTimeout == "function" ? setTimeout : null, p = typeof clearTimeout == "function" ? clearTimeout : null, m = typeof setImmediate < "u" ? setImmediate : null;
  typeof navigator < "u" && navigator.scheduling !== void 0 && navigator.scheduling.isInputPending !== void 0 && navigator.scheduling.isInputPending.bind(navigator.scheduling);
  function w($) {
    for (var T = n(u); T !== null; ) {
      if (T.callback === null) r(u);
      else if (T.startTime <= $) r(u), T.sortIndex = T.expirationTime, t(c, T);
      else break;
      T = n(u);
    }
  }
  function S($) {
    if (k = !1, w($), !g) if (n(c) !== null) g = !0, N(j);
    else {
      var T = n(u);
      T !== null && W(S, T.startTime - $);
    }
  }
  function j($, T) {
    g = !1, k && (k = !1, p(_), _ = -1), y = !0;
    var P = d;
    try {
      for (w(T), h = n(c); h !== null && (!(h.expirationTime > T) || $ && !B()); ) {
        var G = h.callback;
        if (typeof G == "function") {
          h.callback = null, d = h.priorityLevel;
          var R = G(h.expirationTime <= T);
          T = e.unstable_now(), typeof R == "function" ? h.callback = R : h === n(c) && r(c), w(T);
        } else r(c);
        h = n(c);
      }
      if (h !== null) var Z = !0;
      else {
        var J = n(u);
        J !== null && W(S, J.startTime - T), Z = !1;
      }
      return Z;
    } finally {
      h = null, d = P, y = !1;
    }
  }
  var C = !1, F = null, _ = -1, V = 5, z = -1;
  function B() {
    return !(e.unstable_now() - z < V);
  }
  function ne() {
    if (F !== null) {
      var $ = e.unstable_now();
      z = $;
      var T = !0;
      try {
        T = F(!0, $);
      } finally {
        T ? re() : (C = !1, F = null);
      }
    } else C = !1;
  }
  var re;
  if (typeof m == "function") re = function() {
    m(ne);
  };
  else if (typeof MessageChannel < "u") {
    var X = new MessageChannel(), M = X.port2;
    X.port1.onmessage = ne, re = function() {
      M.postMessage(null);
    };
  } else re = function() {
    b(ne, 0);
  };
  function N($) {
    F = $, C || (C = !0, re());
  }
  function W($, T) {
    _ = b(function() {
      $(e.unstable_now());
    }, T);
  }
  e.unstable_IdlePriority = 5, e.unstable_ImmediatePriority = 1, e.unstable_LowPriority = 4, e.unstable_NormalPriority = 3, e.unstable_Profiling = null, e.unstable_UserBlockingPriority = 2, e.unstable_cancelCallback = function($) {
    $.callback = null;
  }, e.unstable_continueExecution = function() {
    g || y || (g = !0, N(j));
  }, e.unstable_forceFrameRate = function($) {
    0 > $ || 125 < $ ? console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported") : V = 0 < $ ? Math.floor(1e3 / $) : 5;
  }, e.unstable_getCurrentPriorityLevel = function() {
    return d;
  }, e.unstable_getFirstCallbackNode = function() {
    return n(c);
  }, e.unstable_next = function($) {
    switch (d) {
      case 1:
      case 2:
      case 3:
        var T = 3;
        break;
      default:
        T = d;
    }
    var P = d;
    d = T;
    try {
      return $();
    } finally {
      d = P;
    }
  }, e.unstable_pauseExecution = function() {
  }, e.unstable_requestPaint = function() {
  }, e.unstable_runWithPriority = function($, T) {
    switch ($) {
      case 1:
      case 2:
      case 3:
      case 4:
      case 5:
        break;
      default:
        $ = 3;
    }
    var P = d;
    d = $;
    try {
      return T();
    } finally {
      d = P;
    }
  }, e.unstable_scheduleCallback = function($, T, P) {
    var G = e.unstable_now();
    switch (typeof P == "object" && P !== null ? (P = P.delay, P = typeof P == "number" && 0 < P ? G + P : G) : P = G, $) {
      case 1:
        var R = -1;
        break;
      case 2:
        R = 250;
        break;
      case 5:
        R = 1073741823;
        break;
      case 4:
        R = 1e4;
        break;
      default:
        R = 5e3;
    }
    return R = P + R, $ = { id: f++, callback: T, priorityLevel: $, startTime: P, expirationTime: R, sortIndex: -1 }, P > G ? ($.sortIndex = P, t(u, $), n(c) === null && $ === n(u) && (k ? (p(_), _ = -1) : k = !0, W(S, P - G))) : ($.sortIndex = R, t(c, $), g || y || (g = !0, N(j))), $;
  }, e.unstable_shouldYield = B, e.unstable_wrapCallback = function($) {
    var T = d;
    return function() {
      var P = d;
      d = T;
      try {
        return $.apply(this, arguments);
      } finally {
        d = P;
      }
    };
  };
})(v0);
w0.exports = v0;
var W2 = w0.exports;
/**
 * @license React
 * react-dom.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var K2 = E, Kt = W2;
function U(e) {
  for (var t = "https://reactjs.org/docs/error-decoder.html?invariant=" + e, n = 1; n < arguments.length; n++) t += "&args[]=" + encodeURIComponent(arguments[n]);
  return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
}
var j0 = /* @__PURE__ */ new Set(), $i = {};
function Jr(e, t) {
  Ss(e, t), Ss(e + "Capture", t);
}
function Ss(e, t) {
  for ($i[e] = t, e = 0; e < t.length; e++) j0.add(t[e]);
}
var Rn = !(typeof window > "u" || typeof window.document > "u" || typeof window.document.createElement > "u"), jc = Object.prototype.hasOwnProperty, H2 = /^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/, hf = {}, pf = {};
function U2(e) {
  return jc.call(pf, e) ? !0 : jc.call(hf, e) ? !1 : H2.test(e) ? pf[e] = !0 : (hf[e] = !0, !1);
}
function G2(e, t, n, r) {
  if (n !== null && n.type === 0) return !1;
  switch (typeof t) {
    case "function":
    case "symbol":
      return !0;
    case "boolean":
      return r ? !1 : n !== null ? !n.acceptsBooleans : (e = e.toLowerCase().slice(0, 5), e !== "data-" && e !== "aria-");
    default:
      return !1;
  }
}
function Z2(e, t, n, r) {
  if (t === null || typeof t > "u" || G2(e, t, n, r)) return !0;
  if (r) return !1;
  if (n !== null) switch (n.type) {
    case 3:
      return !t;
    case 4:
      return t === !1;
    case 5:
      return isNaN(t);
    case 6:
      return isNaN(t) || 1 > t;
  }
  return !1;
}
function xt(e, t, n, r, s, a, o) {
  this.acceptsBooleans = t === 2 || t === 3 || t === 4, this.attributeName = r, this.attributeNamespace = s, this.mustUseProperty = n, this.propertyName = e, this.type = t, this.sanitizeURL = a, this.removeEmptyString = o;
}
var st = {};
"children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(e) {
  st[e] = new xt(e, 0, !1, e, null, !1, !1);
});
[["acceptCharset", "accept-charset"], ["className", "class"], ["htmlFor", "for"], ["httpEquiv", "http-equiv"]].forEach(function(e) {
  var t = e[0];
  st[t] = new xt(t, 1, !1, e[1], null, !1, !1);
});
["contentEditable", "draggable", "spellCheck", "value"].forEach(function(e) {
  st[e] = new xt(e, 2, !1, e.toLowerCase(), null, !1, !1);
});
["autoReverse", "externalResourcesRequired", "focusable", "preserveAlpha"].forEach(function(e) {
  st[e] = new xt(e, 2, !1, e, null, !1, !1);
});
"allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(e) {
  st[e] = new xt(e, 3, !1, e.toLowerCase(), null, !1, !1);
});
["checked", "multiple", "muted", "selected"].forEach(function(e) {
  st[e] = new xt(e, 3, !0, e, null, !1, !1);
});
["capture", "download"].forEach(function(e) {
  st[e] = new xt(e, 4, !1, e, null, !1, !1);
});
["cols", "rows", "size", "span"].forEach(function(e) {
  st[e] = new xt(e, 6, !1, e, null, !1, !1);
});
["rowSpan", "start"].forEach(function(e) {
  st[e] = new xt(e, 5, !1, e.toLowerCase(), null, !1, !1);
});
var _u = /[\-:]([a-z])/g;
function Du(e) {
  return e[1].toUpperCase();
}
"accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(e) {
  var t = e.replace(
    _u,
    Du
  );
  st[t] = new xt(t, 1, !1, e, null, !1, !1);
});
"xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(e) {
  var t = e.replace(_u, Du);
  st[t] = new xt(t, 1, !1, e, "http://www.w3.org/1999/xlink", !1, !1);
});
["xml:base", "xml:lang", "xml:space"].forEach(function(e) {
  var t = e.replace(_u, Du);
  st[t] = new xt(t, 1, !1, e, "http://www.w3.org/XML/1998/namespace", !1, !1);
});
["tabIndex", "crossOrigin"].forEach(function(e) {
  st[e] = new xt(e, 1, !1, e.toLowerCase(), null, !1, !1);
});
st.xlinkHref = new xt("xlinkHref", 1, !1, "xlink:href", "http://www.w3.org/1999/xlink", !0, !1);
["src", "href", "action", "formAction"].forEach(function(e) {
  st[e] = new xt(e, 1, !1, e.toLowerCase(), null, !0, !0);
});
function Pu(e, t, n, r) {
  var s = st.hasOwnProperty(t) ? st[t] : null;
  (s !== null ? s.type !== 0 : r || !(2 < t.length) || t[0] !== "o" && t[0] !== "O" || t[1] !== "n" && t[1] !== "N") && (Z2(t, n, s, r) && (n = null), r || s === null ? U2(t) && (n === null ? e.removeAttribute(t) : e.setAttribute(t, "" + n)) : s.mustUseProperty ? e[s.propertyName] = n === null ? s.type === 3 ? !1 : "" : n : (t = s.attributeName, r = s.attributeNamespace, n === null ? e.removeAttribute(t) : (s = s.type, n = s === 3 || s === 4 && n === !0 ? "" : "" + n, r ? e.setAttributeNS(r, t, n) : e.setAttribute(t, n))));
}
var Wn = K2.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED, ra = Symbol.for("react.element"), as = Symbol.for("react.portal"), os = Symbol.for("react.fragment"), Ou = Symbol.for("react.strict_mode"), $c = Symbol.for("react.profiler"), $0 = Symbol.for("react.provider"), b0 = Symbol.for("react.context"), Bu = Symbol.for("react.forward_ref"), bc = Symbol.for("react.suspense"), Sc = Symbol.for("react.suspense_list"), Wu = Symbol.for("react.memo"), qn = Symbol.for("react.lazy"), S0 = Symbol.for("react.offscreen"), mf = Symbol.iterator;
function Os(e) {
  return e === null || typeof e != "object" ? null : (e = mf && e[mf] || e["@@iterator"], typeof e == "function" ? e : null);
}
var ze = Object.assign, Nl;
function ei(e) {
  if (Nl === void 0) try {
    throw Error();
  } catch (n) {
    var t = n.stack.trim().match(/\n( *(at )?)/);
    Nl = t && t[1] || "";
  }
  return `
` + Nl + e;
}
var Al = !1;
function Tl(e, t) {
  if (!e || Al) return "";
  Al = !0;
  var n = Error.prepareStackTrace;
  Error.prepareStackTrace = void 0;
  try {
    if (t) if (t = function() {
      throw Error();
    }, Object.defineProperty(t.prototype, "props", { set: function() {
      throw Error();
    } }), typeof Reflect == "object" && Reflect.construct) {
      try {
        Reflect.construct(t, []);
      } catch (u) {
        var r = u;
      }
      Reflect.construct(e, [], t);
    } else {
      try {
        t.call();
      } catch (u) {
        r = u;
      }
      e.call(t.prototype);
    }
    else {
      try {
        throw Error();
      } catch (u) {
        r = u;
      }
      e();
    }
  } catch (u) {
    if (u && r && typeof u.stack == "string") {
      for (var s = u.stack.split(`
`), a = r.stack.split(`
`), o = s.length - 1, l = a.length - 1; 1 <= o && 0 <= l && s[o] !== a[l]; ) l--;
      for (; 1 <= o && 0 <= l; o--, l--) if (s[o] !== a[l]) {
        if (o !== 1 || l !== 1)
          do
            if (o--, l--, 0 > l || s[o] !== a[l]) {
              var c = `
` + s[o].replace(" at new ", " at ");
              return e.displayName && c.includes("<anonymous>") && (c = c.replace("<anonymous>", e.displayName)), c;
            }
          while (1 <= o && 0 <= l);
        break;
      }
    }
  } finally {
    Al = !1, Error.prepareStackTrace = n;
  }
  return (e = e ? e.displayName || e.name : "") ? ei(e) : "";
}
function Q2(e) {
  switch (e.tag) {
    case 5:
      return ei(e.type);
    case 16:
      return ei("Lazy");
    case 13:
      return ei("Suspense");
    case 19:
      return ei("SuspenseList");
    case 0:
    case 2:
    case 15:
      return e = Tl(e.type, !1), e;
    case 11:
      return e = Tl(e.type.render, !1), e;
    case 1:
      return e = Tl(e.type, !0), e;
    default:
      return "";
  }
}
function Mc(e) {
  if (e == null) return null;
  if (typeof e == "function") return e.displayName || e.name || null;
  if (typeof e == "string") return e;
  switch (e) {
    case os:
      return "Fragment";
    case as:
      return "Portal";
    case $c:
      return "Profiler";
    case Ou:
      return "StrictMode";
    case bc:
      return "Suspense";
    case Sc:
      return "SuspenseList";
  }
  if (typeof e == "object") switch (e.$$typeof) {
    case b0:
      return (e.displayName || "Context") + ".Consumer";
    case $0:
      return (e._context.displayName || "Context") + ".Provider";
    case Bu:
      var t = e.render;
      return e = e.displayName, e || (e = t.displayName || t.name || "", e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef"), e;
    case Wu:
      return t = e.displayName || null, t !== null ? t : Mc(e.type) || "Memo";
    case qn:
      t = e._payload, e = e._init;
      try {
        return Mc(e(t));
      } catch {
      }
  }
  return null;
}
function V2(e) {
  var t = e.type;
  switch (e.tag) {
    case 24:
      return "Cache";
    case 9:
      return (t.displayName || "Context") + ".Consumer";
    case 10:
      return (t._context.displayName || "Context") + ".Provider";
    case 18:
      return "DehydratedFragment";
    case 11:
      return e = t.render, e = e.displayName || e.name || "", t.displayName || (e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef");
    case 7:
      return "Fragment";
    case 5:
      return t;
    case 4:
      return "Portal";
    case 3:
      return "Root";
    case 6:
      return "Text";
    case 16:
      return Mc(t);
    case 8:
      return t === Ou ? "StrictMode" : "Mode";
    case 22:
      return "Offscreen";
    case 12:
      return "Profiler";
    case 21:
      return "Scope";
    case 13:
      return "Suspense";
    case 19:
      return "SuspenseList";
    case 25:
      return "TracingMarker";
    case 1:
    case 0:
    case 17:
    case 2:
    case 14:
    case 15:
      if (typeof t == "function") return t.displayName || t.name || null;
      if (typeof t == "string") return t;
  }
  return null;
}
function gr(e) {
  switch (typeof e) {
    case "boolean":
    case "number":
    case "string":
    case "undefined":
      return e;
    case "object":
      return e;
    default:
      return "";
  }
}
function M0(e) {
  var t = e.type;
  return (e = e.nodeName) && e.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
}
function Y2(e) {
  var t = M0(e) ? "checked" : "value", n = Object.getOwnPropertyDescriptor(e.constructor.prototype, t), r = "" + e[t];
  if (!e.hasOwnProperty(t) && typeof n < "u" && typeof n.get == "function" && typeof n.set == "function") {
    var s = n.get, a = n.set;
    return Object.defineProperty(e, t, { configurable: !0, get: function() {
      return s.call(this);
    }, set: function(o) {
      r = "" + o, a.call(this, o);
    } }), Object.defineProperty(e, t, { enumerable: n.enumerable }), { getValue: function() {
      return r;
    }, setValue: function(o) {
      r = "" + o;
    }, stopTracking: function() {
      e._valueTracker = null, delete e[t];
    } };
  }
}
function sa(e) {
  e._valueTracker || (e._valueTracker = Y2(e));
}
function C0(e) {
  if (!e) return !1;
  var t = e._valueTracker;
  if (!t) return !0;
  var n = t.getValue(), r = "";
  return e && (r = M0(e) ? e.checked ? "true" : "false" : e.value), e = r, e !== n ? (t.setValue(e), !0) : !1;
}
function fo(e) {
  if (e = e || (typeof document < "u" ? document : void 0), typeof e > "u") return null;
  try {
    return e.activeElement || e.body;
  } catch {
    return e.body;
  }
}
function Cc(e, t) {
  var n = t.checked;
  return ze({}, t, { defaultChecked: void 0, defaultValue: void 0, value: void 0, checked: n ?? e._wrapperState.initialChecked });
}
function gf(e, t) {
  var n = t.defaultValue == null ? "" : t.defaultValue, r = t.checked != null ? t.checked : t.defaultChecked;
  n = gr(t.value != null ? t.value : n), e._wrapperState = { initialChecked: r, initialValue: n, controlled: t.type === "checkbox" || t.type === "radio" ? t.checked != null : t.value != null };
}
function L0(e, t) {
  t = t.checked, t != null && Pu(e, "checked", t, !1);
}
function Lc(e, t) {
  L0(e, t);
  var n = gr(t.value), r = t.type;
  if (n != null) r === "number" ? (n === 0 && e.value === "" || e.value != n) && (e.value = "" + n) : e.value !== "" + n && (e.value = "" + n);
  else if (r === "submit" || r === "reset") {
    e.removeAttribute("value");
    return;
  }
  t.hasOwnProperty("value") ? Ec(e, t.type, n) : t.hasOwnProperty("defaultValue") && Ec(e, t.type, gr(t.defaultValue)), t.checked == null && t.defaultChecked != null && (e.defaultChecked = !!t.defaultChecked);
}
function yf(e, t, n) {
  if (t.hasOwnProperty("value") || t.hasOwnProperty("defaultValue")) {
    var r = t.type;
    if (!(r !== "submit" && r !== "reset" || t.value !== void 0 && t.value !== null)) return;
    t = "" + e._wrapperState.initialValue, n || t === e.value || (e.value = t), e.defaultValue = t;
  }
  n = e.name, n !== "" && (e.name = ""), e.defaultChecked = !!e._wrapperState.initialChecked, n !== "" && (e.name = n);
}
function Ec(e, t, n) {
  (t !== "number" || fo(e.ownerDocument) !== e) && (n == null ? e.defaultValue = "" + e._wrapperState.initialValue : e.defaultValue !== "" + n && (e.defaultValue = "" + n));
}
var ti = Array.isArray;
function ks(e, t, n, r) {
  if (e = e.options, t) {
    t = {};
    for (var s = 0; s < n.length; s++) t["$" + n[s]] = !0;
    for (n = 0; n < e.length; n++) s = t.hasOwnProperty("$" + e[n].value), e[n].selected !== s && (e[n].selected = s), s && r && (e[n].defaultSelected = !0);
  } else {
    for (n = "" + gr(n), t = null, s = 0; s < e.length; s++) {
      if (e[s].value === n) {
        e[s].selected = !0, r && (e[s].defaultSelected = !0);
        return;
      }
      t !== null || e[s].disabled || (t = e[s]);
    }
    t !== null && (t.selected = !0);
  }
}
function Nc(e, t) {
  if (t.dangerouslySetInnerHTML != null) throw Error(U(91));
  return ze({}, t, { value: void 0, defaultValue: void 0, children: "" + e._wrapperState.initialValue });
}
function xf(e, t) {
  var n = t.value;
  if (n == null) {
    if (n = t.children, t = t.defaultValue, n != null) {
      if (t != null) throw Error(U(92));
      if (ti(n)) {
        if (1 < n.length) throw Error(U(93));
        n = n[0];
      }
      t = n;
    }
    t == null && (t = ""), n = t;
  }
  e._wrapperState = { initialValue: gr(n) };
}
function E0(e, t) {
  var n = gr(t.value), r = gr(t.defaultValue);
  n != null && (n = "" + n, n !== e.value && (e.value = n), t.defaultValue == null && e.defaultValue !== n && (e.defaultValue = n)), r != null && (e.defaultValue = "" + r);
}
function kf(e) {
  var t = e.textContent;
  t === e._wrapperState.initialValue && t !== "" && t !== null && (e.value = t);
}
function N0(e) {
  switch (e) {
    case "svg":
      return "http://www.w3.org/2000/svg";
    case "math":
      return "http://www.w3.org/1998/Math/MathML";
    default:
      return "http://www.w3.org/1999/xhtml";
  }
}
function Ac(e, t) {
  return e == null || e === "http://www.w3.org/1999/xhtml" ? N0(t) : e === "http://www.w3.org/2000/svg" && t === "foreignObject" ? "http://www.w3.org/1999/xhtml" : e;
}
var ia, A0 = function(e) {
  return typeof MSApp < "u" && MSApp.execUnsafeLocalFunction ? function(t, n, r, s) {
    MSApp.execUnsafeLocalFunction(function() {
      return e(t, n, r, s);
    });
  } : e;
}(function(e, t) {
  if (e.namespaceURI !== "http://www.w3.org/2000/svg" || "innerHTML" in e) e.innerHTML = t;
  else {
    for (ia = ia || document.createElement("div"), ia.innerHTML = "<svg>" + t.valueOf().toString() + "</svg>", t = ia.firstChild; e.firstChild; ) e.removeChild(e.firstChild);
    for (; t.firstChild; ) e.appendChild(t.firstChild);
  }
});
function bi(e, t) {
  if (t) {
    var n = e.firstChild;
    if (n && n === e.lastChild && n.nodeType === 3) {
      n.nodeValue = t;
      return;
    }
  }
  e.textContent = t;
}
var ci = {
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
}, J2 = ["Webkit", "ms", "Moz", "O"];
Object.keys(ci).forEach(function(e) {
  J2.forEach(function(t) {
    t = t + e.charAt(0).toUpperCase() + e.substring(1), ci[t] = ci[e];
  });
});
function T0(e, t, n) {
  return t == null || typeof t == "boolean" || t === "" ? "" : n || typeof t != "number" || t === 0 || ci.hasOwnProperty(e) && ci[e] ? ("" + t).trim() : t + "px";
}
function F0(e, t) {
  e = e.style;
  for (var n in t) if (t.hasOwnProperty(n)) {
    var r = n.indexOf("--") === 0, s = T0(n, t[n], r);
    n === "float" && (n = "cssFloat"), r ? e.setProperty(n, s) : e[n] = s;
  }
}
var q2 = ze({ menuitem: !0 }, { area: !0, base: !0, br: !0, col: !0, embed: !0, hr: !0, img: !0, input: !0, keygen: !0, link: !0, meta: !0, param: !0, source: !0, track: !0, wbr: !0 });
function Tc(e, t) {
  if (t) {
    if (q2[e] && (t.children != null || t.dangerouslySetInnerHTML != null)) throw Error(U(137, e));
    if (t.dangerouslySetInnerHTML != null) {
      if (t.children != null) throw Error(U(60));
      if (typeof t.dangerouslySetInnerHTML != "object" || !("__html" in t.dangerouslySetInnerHTML)) throw Error(U(61));
    }
    if (t.style != null && typeof t.style != "object") throw Error(U(62));
  }
}
function Fc(e, t) {
  if (e.indexOf("-") === -1) return typeof t.is == "string";
  switch (e) {
    case "annotation-xml":
    case "color-profile":
    case "font-face":
    case "font-face-src":
    case "font-face-uri":
    case "font-face-format":
    case "font-face-name":
    case "missing-glyph":
      return !1;
    default:
      return !0;
  }
}
var Ic = null;
function Ku(e) {
  return e = e.target || e.srcElement || window, e.correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
}
var Rc = null, ws = null, vs = null;
function wf(e) {
  if (e = Vi(e)) {
    if (typeof Rc != "function") throw Error(U(280));
    var t = e.stateNode;
    t && (t = al(t), Rc(e.stateNode, e.type, t));
  }
}
function I0(e) {
  ws ? vs ? vs.push(e) : vs = [e] : ws = e;
}
function R0() {
  if (ws) {
    var e = ws, t = vs;
    if (vs = ws = null, wf(e), t) for (e = 0; e < t.length; e++) wf(t[e]);
  }
}
function z0(e, t) {
  return e(t);
}
function _0() {
}
var Fl = !1;
function D0(e, t, n) {
  if (Fl) return e(t, n);
  Fl = !0;
  try {
    return z0(e, t, n);
  } finally {
    Fl = !1, (ws !== null || vs !== null) && (_0(), R0());
  }
}
function Si(e, t) {
  var n = e.stateNode;
  if (n === null) return null;
  var r = al(n);
  if (r === null) return null;
  n = r[t];
  e: switch (t) {
    case "onClick":
    case "onClickCapture":
    case "onDoubleClick":
    case "onDoubleClickCapture":
    case "onMouseDown":
    case "onMouseDownCapture":
    case "onMouseMove":
    case "onMouseMoveCapture":
    case "onMouseUp":
    case "onMouseUpCapture":
    case "onMouseEnter":
      (r = !r.disabled) || (e = e.type, r = !(e === "button" || e === "input" || e === "select" || e === "textarea")), e = !r;
      break e;
    default:
      e = !1;
  }
  if (e) return null;
  if (n && typeof n != "function") throw Error(U(231, t, typeof n));
  return n;
}
var zc = !1;
if (Rn) try {
  var Bs = {};
  Object.defineProperty(Bs, "passive", { get: function() {
    zc = !0;
  } }), window.addEventListener("test", Bs, Bs), window.removeEventListener("test", Bs, Bs);
} catch {
  zc = !1;
}
function X2(e, t, n, r, s, a, o, l, c) {
  var u = Array.prototype.slice.call(arguments, 3);
  try {
    t.apply(n, u);
  } catch (f) {
    this.onError(f);
  }
}
var ui = !1, ho = null, po = !1, _c = null, ey = { onError: function(e) {
  ui = !0, ho = e;
} };
function ty(e, t, n, r, s, a, o, l, c) {
  ui = !1, ho = null, X2.apply(ey, arguments);
}
function ny(e, t, n, r, s, a, o, l, c) {
  if (ty.apply(this, arguments), ui) {
    if (ui) {
      var u = ho;
      ui = !1, ho = null;
    } else throw Error(U(198));
    po || (po = !0, _c = u);
  }
}
function qr(e) {
  var t = e, n = e;
  if (e.alternate) for (; t.return; ) t = t.return;
  else {
    e = t;
    do
      t = e, t.flags & 4098 && (n = t.return), e = t.return;
    while (e);
  }
  return t.tag === 3 ? n : null;
}
function P0(e) {
  if (e.tag === 13) {
    var t = e.memoizedState;
    if (t === null && (e = e.alternate, e !== null && (t = e.memoizedState)), t !== null) return t.dehydrated;
  }
  return null;
}
function vf(e) {
  if (qr(e) !== e) throw Error(U(188));
}
function ry(e) {
  var t = e.alternate;
  if (!t) {
    if (t = qr(e), t === null) throw Error(U(188));
    return t !== e ? null : e;
  }
  for (var n = e, r = t; ; ) {
    var s = n.return;
    if (s === null) break;
    var a = s.alternate;
    if (a === null) {
      if (r = s.return, r !== null) {
        n = r;
        continue;
      }
      break;
    }
    if (s.child === a.child) {
      for (a = s.child; a; ) {
        if (a === n) return vf(s), e;
        if (a === r) return vf(s), t;
        a = a.sibling;
      }
      throw Error(U(188));
    }
    if (n.return !== r.return) n = s, r = a;
    else {
      for (var o = !1, l = s.child; l; ) {
        if (l === n) {
          o = !0, n = s, r = a;
          break;
        }
        if (l === r) {
          o = !0, r = s, n = a;
          break;
        }
        l = l.sibling;
      }
      if (!o) {
        for (l = a.child; l; ) {
          if (l === n) {
            o = !0, n = a, r = s;
            break;
          }
          if (l === r) {
            o = !0, r = a, n = s;
            break;
          }
          l = l.sibling;
        }
        if (!o) throw Error(U(189));
      }
    }
    if (n.alternate !== r) throw Error(U(190));
  }
  if (n.tag !== 3) throw Error(U(188));
  return n.stateNode.current === n ? e : t;
}
function O0(e) {
  return e = ry(e), e !== null ? B0(e) : null;
}
function B0(e) {
  if (e.tag === 5 || e.tag === 6) return e;
  for (e = e.child; e !== null; ) {
    var t = B0(e);
    if (t !== null) return t;
    e = e.sibling;
  }
  return null;
}
var W0 = Kt.unstable_scheduleCallback, jf = Kt.unstable_cancelCallback, sy = Kt.unstable_shouldYield, iy = Kt.unstable_requestPaint, Pe = Kt.unstable_now, ay = Kt.unstable_getCurrentPriorityLevel, Hu = Kt.unstable_ImmediatePriority, K0 = Kt.unstable_UserBlockingPriority, mo = Kt.unstable_NormalPriority, oy = Kt.unstable_LowPriority, H0 = Kt.unstable_IdlePriority, nl = null, $n = null;
function ly(e) {
  if ($n && typeof $n.onCommitFiberRoot == "function") try {
    $n.onCommitFiberRoot(nl, e, void 0, (e.current.flags & 128) === 128);
  } catch {
  }
}
var on = Math.clz32 ? Math.clz32 : dy, cy = Math.log, uy = Math.LN2;
function dy(e) {
  return e >>>= 0, e === 0 ? 32 : 31 - (cy(e) / uy | 0) | 0;
}
var aa = 64, oa = 4194304;
function ni(e) {
  switch (e & -e) {
    case 1:
      return 1;
    case 2:
      return 2;
    case 4:
      return 4;
    case 8:
      return 8;
    case 16:
      return 16;
    case 32:
      return 32;
    case 64:
    case 128:
    case 256:
    case 512:
    case 1024:
    case 2048:
    case 4096:
    case 8192:
    case 16384:
    case 32768:
    case 65536:
    case 131072:
    case 262144:
    case 524288:
    case 1048576:
    case 2097152:
      return e & 4194240;
    case 4194304:
    case 8388608:
    case 16777216:
    case 33554432:
    case 67108864:
      return e & 130023424;
    case 134217728:
      return 134217728;
    case 268435456:
      return 268435456;
    case 536870912:
      return 536870912;
    case 1073741824:
      return 1073741824;
    default:
      return e;
  }
}
function go(e, t) {
  var n = e.pendingLanes;
  if (n === 0) return 0;
  var r = 0, s = e.suspendedLanes, a = e.pingedLanes, o = n & 268435455;
  if (o !== 0) {
    var l = o & ~s;
    l !== 0 ? r = ni(l) : (a &= o, a !== 0 && (r = ni(a)));
  } else o = n & ~s, o !== 0 ? r = ni(o) : a !== 0 && (r = ni(a));
  if (r === 0) return 0;
  if (t !== 0 && t !== r && !(t & s) && (s = r & -r, a = t & -t, s >= a || s === 16 && (a & 4194240) !== 0)) return t;
  if (r & 4 && (r |= n & 16), t = e.entangledLanes, t !== 0) for (e = e.entanglements, t &= r; 0 < t; ) n = 31 - on(t), s = 1 << n, r |= e[n], t &= ~s;
  return r;
}
function fy(e, t) {
  switch (e) {
    case 1:
    case 2:
    case 4:
      return t + 250;
    case 8:
    case 16:
    case 32:
    case 64:
    case 128:
    case 256:
    case 512:
    case 1024:
    case 2048:
    case 4096:
    case 8192:
    case 16384:
    case 32768:
    case 65536:
    case 131072:
    case 262144:
    case 524288:
    case 1048576:
    case 2097152:
      return t + 5e3;
    case 4194304:
    case 8388608:
    case 16777216:
    case 33554432:
    case 67108864:
      return -1;
    case 134217728:
    case 268435456:
    case 536870912:
    case 1073741824:
      return -1;
    default:
      return -1;
  }
}
function hy(e, t) {
  for (var n = e.suspendedLanes, r = e.pingedLanes, s = e.expirationTimes, a = e.pendingLanes; 0 < a; ) {
    var o = 31 - on(a), l = 1 << o, c = s[o];
    c === -1 ? (!(l & n) || l & r) && (s[o] = fy(l, t)) : c <= t && (e.expiredLanes |= l), a &= ~l;
  }
}
function Dc(e) {
  return e = e.pendingLanes & -1073741825, e !== 0 ? e : e & 1073741824 ? 1073741824 : 0;
}
function U0() {
  var e = aa;
  return aa <<= 1, !(aa & 4194240) && (aa = 64), e;
}
function Il(e) {
  for (var t = [], n = 0; 31 > n; n++) t.push(e);
  return t;
}
function Zi(e, t, n) {
  e.pendingLanes |= t, t !== 536870912 && (e.suspendedLanes = 0, e.pingedLanes = 0), e = e.eventTimes, t = 31 - on(t), e[t] = n;
}
function py(e, t) {
  var n = e.pendingLanes & ~t;
  e.pendingLanes = t, e.suspendedLanes = 0, e.pingedLanes = 0, e.expiredLanes &= t, e.mutableReadLanes &= t, e.entangledLanes &= t, t = e.entanglements;
  var r = e.eventTimes;
  for (e = e.expirationTimes; 0 < n; ) {
    var s = 31 - on(n), a = 1 << s;
    t[s] = 0, r[s] = -1, e[s] = -1, n &= ~a;
  }
}
function Uu(e, t) {
  var n = e.entangledLanes |= t;
  for (e = e.entanglements; n; ) {
    var r = 31 - on(n), s = 1 << r;
    s & t | e[r] & t && (e[r] |= t), n &= ~s;
  }
}
var Se = 0;
function G0(e) {
  return e &= -e, 1 < e ? 4 < e ? e & 268435455 ? 16 : 536870912 : 4 : 1;
}
var Z0, Gu, Q0, V0, Y0, Pc = !1, la = [], lr = null, cr = null, ur = null, Mi = /* @__PURE__ */ new Map(), Ci = /* @__PURE__ */ new Map(), tr = [], my = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset submit".split(" ");
function $f(e, t) {
  switch (e) {
    case "focusin":
    case "focusout":
      lr = null;
      break;
    case "dragenter":
    case "dragleave":
      cr = null;
      break;
    case "mouseover":
    case "mouseout":
      ur = null;
      break;
    case "pointerover":
    case "pointerout":
      Mi.delete(t.pointerId);
      break;
    case "gotpointercapture":
    case "lostpointercapture":
      Ci.delete(t.pointerId);
  }
}
function Ws(e, t, n, r, s, a) {
  return e === null || e.nativeEvent !== a ? (e = { blockedOn: t, domEventName: n, eventSystemFlags: r, nativeEvent: a, targetContainers: [s] }, t !== null && (t = Vi(t), t !== null && Gu(t)), e) : (e.eventSystemFlags |= r, t = e.targetContainers, s !== null && t.indexOf(s) === -1 && t.push(s), e);
}
function gy(e, t, n, r, s) {
  switch (t) {
    case "focusin":
      return lr = Ws(lr, e, t, n, r, s), !0;
    case "dragenter":
      return cr = Ws(cr, e, t, n, r, s), !0;
    case "mouseover":
      return ur = Ws(ur, e, t, n, r, s), !0;
    case "pointerover":
      var a = s.pointerId;
      return Mi.set(a, Ws(Mi.get(a) || null, e, t, n, r, s)), !0;
    case "gotpointercapture":
      return a = s.pointerId, Ci.set(a, Ws(Ci.get(a) || null, e, t, n, r, s)), !0;
  }
  return !1;
}
function J0(e) {
  var t = Tr(e.target);
  if (t !== null) {
    var n = qr(t);
    if (n !== null) {
      if (t = n.tag, t === 13) {
        if (t = P0(n), t !== null) {
          e.blockedOn = t, Y0(e.priority, function() {
            Q0(n);
          });
          return;
        }
      } else if (t === 3 && n.stateNode.current.memoizedState.isDehydrated) {
        e.blockedOn = n.tag === 3 ? n.stateNode.containerInfo : null;
        return;
      }
    }
  }
  e.blockedOn = null;
}
function Pa(e) {
  if (e.blockedOn !== null) return !1;
  for (var t = e.targetContainers; 0 < t.length; ) {
    var n = Oc(e.domEventName, e.eventSystemFlags, t[0], e.nativeEvent);
    if (n === null) {
      n = e.nativeEvent;
      var r = new n.constructor(n.type, n);
      Ic = r, n.target.dispatchEvent(r), Ic = null;
    } else return t = Vi(n), t !== null && Gu(t), e.blockedOn = n, !1;
    t.shift();
  }
  return !0;
}
function bf(e, t, n) {
  Pa(e) && n.delete(t);
}
function yy() {
  Pc = !1, lr !== null && Pa(lr) && (lr = null), cr !== null && Pa(cr) && (cr = null), ur !== null && Pa(ur) && (ur = null), Mi.forEach(bf), Ci.forEach(bf);
}
function Ks(e, t) {
  e.blockedOn === t && (e.blockedOn = null, Pc || (Pc = !0, Kt.unstable_scheduleCallback(Kt.unstable_NormalPriority, yy)));
}
function Li(e) {
  function t(s) {
    return Ks(s, e);
  }
  if (0 < la.length) {
    Ks(la[0], e);
    for (var n = 1; n < la.length; n++) {
      var r = la[n];
      r.blockedOn === e && (r.blockedOn = null);
    }
  }
  for (lr !== null && Ks(lr, e), cr !== null && Ks(cr, e), ur !== null && Ks(ur, e), Mi.forEach(t), Ci.forEach(t), n = 0; n < tr.length; n++) r = tr[n], r.blockedOn === e && (r.blockedOn = null);
  for (; 0 < tr.length && (n = tr[0], n.blockedOn === null); ) J0(n), n.blockedOn === null && tr.shift();
}
var js = Wn.ReactCurrentBatchConfig, yo = !0;
function xy(e, t, n, r) {
  var s = Se, a = js.transition;
  js.transition = null;
  try {
    Se = 1, Zu(e, t, n, r);
  } finally {
    Se = s, js.transition = a;
  }
}
function ky(e, t, n, r) {
  var s = Se, a = js.transition;
  js.transition = null;
  try {
    Se = 4, Zu(e, t, n, r);
  } finally {
    Se = s, js.transition = a;
  }
}
function Zu(e, t, n, r) {
  if (yo) {
    var s = Oc(e, t, n, r);
    if (s === null) Hl(e, t, r, xo, n), $f(e, r);
    else if (gy(s, e, t, n, r)) r.stopPropagation();
    else if ($f(e, r), t & 4 && -1 < my.indexOf(e)) {
      for (; s !== null; ) {
        var a = Vi(s);
        if (a !== null && Z0(a), a = Oc(e, t, n, r), a === null && Hl(e, t, r, xo, n), a === s) break;
        s = a;
      }
      s !== null && r.stopPropagation();
    } else Hl(e, t, r, null, n);
  }
}
var xo = null;
function Oc(e, t, n, r) {
  if (xo = null, e = Ku(r), e = Tr(e), e !== null) if (t = qr(e), t === null) e = null;
  else if (n = t.tag, n === 13) {
    if (e = P0(t), e !== null) return e;
    e = null;
  } else if (n === 3) {
    if (t.stateNode.current.memoizedState.isDehydrated) return t.tag === 3 ? t.stateNode.containerInfo : null;
    e = null;
  } else t !== e && (e = null);
  return xo = e, null;
}
function q0(e) {
  switch (e) {
    case "cancel":
    case "click":
    case "close":
    case "contextmenu":
    case "copy":
    case "cut":
    case "auxclick":
    case "dblclick":
    case "dragend":
    case "dragstart":
    case "drop":
    case "focusin":
    case "focusout":
    case "input":
    case "invalid":
    case "keydown":
    case "keypress":
    case "keyup":
    case "mousedown":
    case "mouseup":
    case "paste":
    case "pause":
    case "play":
    case "pointercancel":
    case "pointerdown":
    case "pointerup":
    case "ratechange":
    case "reset":
    case "resize":
    case "seeked":
    case "submit":
    case "touchcancel":
    case "touchend":
    case "touchstart":
    case "volumechange":
    case "change":
    case "selectionchange":
    case "textInput":
    case "compositionstart":
    case "compositionend":
    case "compositionupdate":
    case "beforeblur":
    case "afterblur":
    case "beforeinput":
    case "blur":
    case "fullscreenchange":
    case "focus":
    case "hashchange":
    case "popstate":
    case "select":
    case "selectstart":
      return 1;
    case "drag":
    case "dragenter":
    case "dragexit":
    case "dragleave":
    case "dragover":
    case "mousemove":
    case "mouseout":
    case "mouseover":
    case "pointermove":
    case "pointerout":
    case "pointerover":
    case "scroll":
    case "toggle":
    case "touchmove":
    case "wheel":
    case "mouseenter":
    case "mouseleave":
    case "pointerenter":
    case "pointerleave":
      return 4;
    case "message":
      switch (ay()) {
        case Hu:
          return 1;
        case K0:
          return 4;
        case mo:
        case oy:
          return 16;
        case H0:
          return 536870912;
        default:
          return 16;
      }
    default:
      return 16;
  }
}
var sr = null, Qu = null, Oa = null;
function X0() {
  if (Oa) return Oa;
  var e, t = Qu, n = t.length, r, s = "value" in sr ? sr.value : sr.textContent, a = s.length;
  for (e = 0; e < n && t[e] === s[e]; e++) ;
  var o = n - e;
  for (r = 1; r <= o && t[n - r] === s[a - r]; r++) ;
  return Oa = s.slice(e, 1 < r ? 1 - r : void 0);
}
function Ba(e) {
  var t = e.keyCode;
  return "charCode" in e ? (e = e.charCode, e === 0 && t === 13 && (e = 13)) : e = t, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
}
function ca() {
  return !0;
}
function Sf() {
  return !1;
}
function Ut(e) {
  function t(n, r, s, a, o) {
    this._reactName = n, this._targetInst = s, this.type = r, this.nativeEvent = a, this.target = o, this.currentTarget = null;
    for (var l in e) e.hasOwnProperty(l) && (n = e[l], this[l] = n ? n(a) : a[l]);
    return this.isDefaultPrevented = (a.defaultPrevented != null ? a.defaultPrevented : a.returnValue === !1) ? ca : Sf, this.isPropagationStopped = Sf, this;
  }
  return ze(t.prototype, { preventDefault: function() {
    this.defaultPrevented = !0;
    var n = this.nativeEvent;
    n && (n.preventDefault ? n.preventDefault() : typeof n.returnValue != "unknown" && (n.returnValue = !1), this.isDefaultPrevented = ca);
  }, stopPropagation: function() {
    var n = this.nativeEvent;
    n && (n.stopPropagation ? n.stopPropagation() : typeof n.cancelBubble != "unknown" && (n.cancelBubble = !0), this.isPropagationStopped = ca);
  }, persist: function() {
  }, isPersistent: ca }), t;
}
var Fs = { eventPhase: 0, bubbles: 0, cancelable: 0, timeStamp: function(e) {
  return e.timeStamp || Date.now();
}, defaultPrevented: 0, isTrusted: 0 }, Vu = Ut(Fs), Qi = ze({}, Fs, { view: 0, detail: 0 }), wy = Ut(Qi), Rl, zl, Hs, rl = ze({}, Qi, { screenX: 0, screenY: 0, clientX: 0, clientY: 0, pageX: 0, pageY: 0, ctrlKey: 0, shiftKey: 0, altKey: 0, metaKey: 0, getModifierState: Yu, button: 0, buttons: 0, relatedTarget: function(e) {
  return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget;
}, movementX: function(e) {
  return "movementX" in e ? e.movementX : (e !== Hs && (Hs && e.type === "mousemove" ? (Rl = e.screenX - Hs.screenX, zl = e.screenY - Hs.screenY) : zl = Rl = 0, Hs = e), Rl);
}, movementY: function(e) {
  return "movementY" in e ? e.movementY : zl;
} }), Mf = Ut(rl), vy = ze({}, rl, { dataTransfer: 0 }), jy = Ut(vy), $y = ze({}, Qi, { relatedTarget: 0 }), _l = Ut($y), by = ze({}, Fs, { animationName: 0, elapsedTime: 0, pseudoElement: 0 }), Sy = Ut(by), My = ze({}, Fs, { clipboardData: function(e) {
  return "clipboardData" in e ? e.clipboardData : window.clipboardData;
} }), Cy = Ut(My), Ly = ze({}, Fs, { data: 0 }), Cf = Ut(Ly), Ey = {
  Esc: "Escape",
  Spacebar: " ",
  Left: "ArrowLeft",
  Up: "ArrowUp",
  Right: "ArrowRight",
  Down: "ArrowDown",
  Del: "Delete",
  Win: "OS",
  Menu: "ContextMenu",
  Apps: "ContextMenu",
  Scroll: "ScrollLock",
  MozPrintableKey: "Unidentified"
}, Ny = {
  8: "Backspace",
  9: "Tab",
  12: "Clear",
  13: "Enter",
  16: "Shift",
  17: "Control",
  18: "Alt",
  19: "Pause",
  20: "CapsLock",
  27: "Escape",
  32: " ",
  33: "PageUp",
  34: "PageDown",
  35: "End",
  36: "Home",
  37: "ArrowLeft",
  38: "ArrowUp",
  39: "ArrowRight",
  40: "ArrowDown",
  45: "Insert",
  46: "Delete",
  112: "F1",
  113: "F2",
  114: "F3",
  115: "F4",
  116: "F5",
  117: "F6",
  118: "F7",
  119: "F8",
  120: "F9",
  121: "F10",
  122: "F11",
  123: "F12",
  144: "NumLock",
  145: "ScrollLock",
  224: "Meta"
}, Ay = { Alt: "altKey", Control: "ctrlKey", Meta: "metaKey", Shift: "shiftKey" };
function Ty(e) {
  var t = this.nativeEvent;
  return t.getModifierState ? t.getModifierState(e) : (e = Ay[e]) ? !!t[e] : !1;
}
function Yu() {
  return Ty;
}
var Fy = ze({}, Qi, { key: function(e) {
  if (e.key) {
    var t = Ey[e.key] || e.key;
    if (t !== "Unidentified") return t;
  }
  return e.type === "keypress" ? (e = Ba(e), e === 13 ? "Enter" : String.fromCharCode(e)) : e.type === "keydown" || e.type === "keyup" ? Ny[e.keyCode] || "Unidentified" : "";
}, code: 0, location: 0, ctrlKey: 0, shiftKey: 0, altKey: 0, metaKey: 0, repeat: 0, locale: 0, getModifierState: Yu, charCode: function(e) {
  return e.type === "keypress" ? Ba(e) : 0;
}, keyCode: function(e) {
  return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
}, which: function(e) {
  return e.type === "keypress" ? Ba(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
} }), Iy = Ut(Fy), Ry = ze({}, rl, { pointerId: 0, width: 0, height: 0, pressure: 0, tangentialPressure: 0, tiltX: 0, tiltY: 0, twist: 0, pointerType: 0, isPrimary: 0 }), Lf = Ut(Ry), zy = ze({}, Qi, { touches: 0, targetTouches: 0, changedTouches: 0, altKey: 0, metaKey: 0, ctrlKey: 0, shiftKey: 0, getModifierState: Yu }), _y = Ut(zy), Dy = ze({}, Fs, { propertyName: 0, elapsedTime: 0, pseudoElement: 0 }), Py = Ut(Dy), Oy = ze({}, rl, {
  deltaX: function(e) {
    return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
  },
  deltaY: function(e) {
    return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
  },
  deltaZ: 0,
  deltaMode: 0
}), By = Ut(Oy), Wy = [9, 13, 27, 32], Ju = Rn && "CompositionEvent" in window, di = null;
Rn && "documentMode" in document && (di = document.documentMode);
var Ky = Rn && "TextEvent" in window && !di, em = Rn && (!Ju || di && 8 < di && 11 >= di), Ef = " ", Nf = !1;
function tm(e, t) {
  switch (e) {
    case "keyup":
      return Wy.indexOf(t.keyCode) !== -1;
    case "keydown":
      return t.keyCode !== 229;
    case "keypress":
    case "mousedown":
    case "focusout":
      return !0;
    default:
      return !1;
  }
}
function nm(e) {
  return e = e.detail, typeof e == "object" && "data" in e ? e.data : null;
}
var ls = !1;
function Hy(e, t) {
  switch (e) {
    case "compositionend":
      return nm(t);
    case "keypress":
      return t.which !== 32 ? null : (Nf = !0, Ef);
    case "textInput":
      return e = t.data, e === Ef && Nf ? null : e;
    default:
      return null;
  }
}
function Uy(e, t) {
  if (ls) return e === "compositionend" || !Ju && tm(e, t) ? (e = X0(), Oa = Qu = sr = null, ls = !1, e) : null;
  switch (e) {
    case "paste":
      return null;
    case "keypress":
      if (!(t.ctrlKey || t.altKey || t.metaKey) || t.ctrlKey && t.altKey) {
        if (t.char && 1 < t.char.length) return t.char;
        if (t.which) return String.fromCharCode(t.which);
      }
      return null;
    case "compositionend":
      return em && t.locale !== "ko" ? null : t.data;
    default:
      return null;
  }
}
var Gy = { color: !0, date: !0, datetime: !0, "datetime-local": !0, email: !0, month: !0, number: !0, password: !0, range: !0, search: !0, tel: !0, text: !0, time: !0, url: !0, week: !0 };
function Af(e) {
  var t = e && e.nodeName && e.nodeName.toLowerCase();
  return t === "input" ? !!Gy[e.type] : t === "textarea";
}
function rm(e, t, n, r) {
  I0(r), t = ko(t, "onChange"), 0 < t.length && (n = new Vu("onChange", "change", null, n, r), e.push({ event: n, listeners: t }));
}
var fi = null, Ei = null;
function Zy(e) {
  pm(e, 0);
}
function sl(e) {
  var t = ds(e);
  if (C0(t)) return e;
}
function Qy(e, t) {
  if (e === "change") return t;
}
var sm = !1;
if (Rn) {
  var Dl;
  if (Rn) {
    var Pl = "oninput" in document;
    if (!Pl) {
      var Tf = document.createElement("div");
      Tf.setAttribute("oninput", "return;"), Pl = typeof Tf.oninput == "function";
    }
    Dl = Pl;
  } else Dl = !1;
  sm = Dl && (!document.documentMode || 9 < document.documentMode);
}
function Ff() {
  fi && (fi.detachEvent("onpropertychange", im), Ei = fi = null);
}
function im(e) {
  if (e.propertyName === "value" && sl(Ei)) {
    var t = [];
    rm(t, Ei, e, Ku(e)), D0(Zy, t);
  }
}
function Vy(e, t, n) {
  e === "focusin" ? (Ff(), fi = t, Ei = n, fi.attachEvent("onpropertychange", im)) : e === "focusout" && Ff();
}
function Yy(e) {
  if (e === "selectionchange" || e === "keyup" || e === "keydown") return sl(Ei);
}
function Jy(e, t) {
  if (e === "click") return sl(t);
}
function qy(e, t) {
  if (e === "input" || e === "change") return sl(t);
}
function Xy(e, t) {
  return e === t && (e !== 0 || 1 / e === 1 / t) || e !== e && t !== t;
}
var cn = typeof Object.is == "function" ? Object.is : Xy;
function Ni(e, t) {
  if (cn(e, t)) return !0;
  if (typeof e != "object" || e === null || typeof t != "object" || t === null) return !1;
  var n = Object.keys(e), r = Object.keys(t);
  if (n.length !== r.length) return !1;
  for (r = 0; r < n.length; r++) {
    var s = n[r];
    if (!jc.call(t, s) || !cn(e[s], t[s])) return !1;
  }
  return !0;
}
function If(e) {
  for (; e && e.firstChild; ) e = e.firstChild;
  return e;
}
function Rf(e, t) {
  var n = If(e);
  e = 0;
  for (var r; n; ) {
    if (n.nodeType === 3) {
      if (r = e + n.textContent.length, e <= t && r >= t) return { node: n, offset: t - e };
      e = r;
    }
    e: {
      for (; n; ) {
        if (n.nextSibling) {
          n = n.nextSibling;
          break e;
        }
        n = n.parentNode;
      }
      n = void 0;
    }
    n = If(n);
  }
}
function am(e, t) {
  return e && t ? e === t ? !0 : e && e.nodeType === 3 ? !1 : t && t.nodeType === 3 ? am(e, t.parentNode) : "contains" in e ? e.contains(t) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(t) & 16) : !1 : !1;
}
function om() {
  for (var e = window, t = fo(); t instanceof e.HTMLIFrameElement; ) {
    try {
      var n = typeof t.contentWindow.location.href == "string";
    } catch {
      n = !1;
    }
    if (n) e = t.contentWindow;
    else break;
    t = fo(e.document);
  }
  return t;
}
function qu(e) {
  var t = e && e.nodeName && e.nodeName.toLowerCase();
  return t && (t === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || t === "textarea" || e.contentEditable === "true");
}
function ex(e) {
  var t = om(), n = e.focusedElem, r = e.selectionRange;
  if (t !== n && n && n.ownerDocument && am(n.ownerDocument.documentElement, n)) {
    if (r !== null && qu(n)) {
      if (t = r.start, e = r.end, e === void 0 && (e = t), "selectionStart" in n) n.selectionStart = t, n.selectionEnd = Math.min(e, n.value.length);
      else if (e = (t = n.ownerDocument || document) && t.defaultView || window, e.getSelection) {
        e = e.getSelection();
        var s = n.textContent.length, a = Math.min(r.start, s);
        r = r.end === void 0 ? a : Math.min(r.end, s), !e.extend && a > r && (s = r, r = a, a = s), s = Rf(n, a);
        var o = Rf(
          n,
          r
        );
        s && o && (e.rangeCount !== 1 || e.anchorNode !== s.node || e.anchorOffset !== s.offset || e.focusNode !== o.node || e.focusOffset !== o.offset) && (t = t.createRange(), t.setStart(s.node, s.offset), e.removeAllRanges(), a > r ? (e.addRange(t), e.extend(o.node, o.offset)) : (t.setEnd(o.node, o.offset), e.addRange(t)));
      }
    }
    for (t = [], e = n; e = e.parentNode; ) e.nodeType === 1 && t.push({ element: e, left: e.scrollLeft, top: e.scrollTop });
    for (typeof n.focus == "function" && n.focus(), n = 0; n < t.length; n++) e = t[n], e.element.scrollLeft = e.left, e.element.scrollTop = e.top;
  }
}
var tx = Rn && "documentMode" in document && 11 >= document.documentMode, cs = null, Bc = null, hi = null, Wc = !1;
function zf(e, t, n) {
  var r = n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
  Wc || cs == null || cs !== fo(r) || (r = cs, "selectionStart" in r && qu(r) ? r = { start: r.selectionStart, end: r.selectionEnd } : (r = (r.ownerDocument && r.ownerDocument.defaultView || window).getSelection(), r = { anchorNode: r.anchorNode, anchorOffset: r.anchorOffset, focusNode: r.focusNode, focusOffset: r.focusOffset }), hi && Ni(hi, r) || (hi = r, r = ko(Bc, "onSelect"), 0 < r.length && (t = new Vu("onSelect", "select", null, t, n), e.push({ event: t, listeners: r }), t.target = cs)));
}
function ua(e, t) {
  var n = {};
  return n[e.toLowerCase()] = t.toLowerCase(), n["Webkit" + e] = "webkit" + t, n["Moz" + e] = "moz" + t, n;
}
var us = { animationend: ua("Animation", "AnimationEnd"), animationiteration: ua("Animation", "AnimationIteration"), animationstart: ua("Animation", "AnimationStart"), transitionend: ua("Transition", "TransitionEnd") }, Ol = {}, lm = {};
Rn && (lm = document.createElement("div").style, "AnimationEvent" in window || (delete us.animationend.animation, delete us.animationiteration.animation, delete us.animationstart.animation), "TransitionEvent" in window || delete us.transitionend.transition);
function il(e) {
  if (Ol[e]) return Ol[e];
  if (!us[e]) return e;
  var t = us[e], n;
  for (n in t) if (t.hasOwnProperty(n) && n in lm) return Ol[e] = t[n];
  return e;
}
var cm = il("animationend"), um = il("animationiteration"), dm = il("animationstart"), fm = il("transitionend"), hm = /* @__PURE__ */ new Map(), _f = "abort auxClick cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");
function xr(e, t) {
  hm.set(e, t), Jr(t, [e]);
}
for (var Bl = 0; Bl < _f.length; Bl++) {
  var Wl = _f[Bl], nx = Wl.toLowerCase(), rx = Wl[0].toUpperCase() + Wl.slice(1);
  xr(nx, "on" + rx);
}
xr(cm, "onAnimationEnd");
xr(um, "onAnimationIteration");
xr(dm, "onAnimationStart");
xr("dblclick", "onDoubleClick");
xr("focusin", "onFocus");
xr("focusout", "onBlur");
xr(fm, "onTransitionEnd");
Ss("onMouseEnter", ["mouseout", "mouseover"]);
Ss("onMouseLeave", ["mouseout", "mouseover"]);
Ss("onPointerEnter", ["pointerout", "pointerover"]);
Ss("onPointerLeave", ["pointerout", "pointerover"]);
Jr("onChange", "change click focusin focusout input keydown keyup selectionchange".split(" "));
Jr("onSelect", "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" "));
Jr("onBeforeInput", ["compositionend", "keypress", "textInput", "paste"]);
Jr("onCompositionEnd", "compositionend focusout keydown keypress keyup mousedown".split(" "));
Jr("onCompositionStart", "compositionstart focusout keydown keypress keyup mousedown".split(" "));
Jr("onCompositionUpdate", "compositionupdate focusout keydown keypress keyup mousedown".split(" "));
var ri = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "), sx = new Set("cancel close invalid load scroll toggle".split(" ").concat(ri));
function Df(e, t, n) {
  var r = e.type || "unknown-event";
  e.currentTarget = n, ny(r, t, void 0, e), e.currentTarget = null;
}
function pm(e, t) {
  t = (t & 4) !== 0;
  for (var n = 0; n < e.length; n++) {
    var r = e[n], s = r.event;
    r = r.listeners;
    e: {
      var a = void 0;
      if (t) for (var o = r.length - 1; 0 <= o; o--) {
        var l = r[o], c = l.instance, u = l.currentTarget;
        if (l = l.listener, c !== a && s.isPropagationStopped()) break e;
        Df(s, l, u), a = c;
      }
      else for (o = 0; o < r.length; o++) {
        if (l = r[o], c = l.instance, u = l.currentTarget, l = l.listener, c !== a && s.isPropagationStopped()) break e;
        Df(s, l, u), a = c;
      }
    }
  }
  if (po) throw e = _c, po = !1, _c = null, e;
}
function Ee(e, t) {
  var n = t[Zc];
  n === void 0 && (n = t[Zc] = /* @__PURE__ */ new Set());
  var r = e + "__bubble";
  n.has(r) || (mm(t, e, 2, !1), n.add(r));
}
function Kl(e, t, n) {
  var r = 0;
  t && (r |= 4), mm(n, e, r, t);
}
var da = "_reactListening" + Math.random().toString(36).slice(2);
function Ai(e) {
  if (!e[da]) {
    e[da] = !0, j0.forEach(function(n) {
      n !== "selectionchange" && (sx.has(n) || Kl(n, !1, e), Kl(n, !0, e));
    });
    var t = e.nodeType === 9 ? e : e.ownerDocument;
    t === null || t[da] || (t[da] = !0, Kl("selectionchange", !1, t));
  }
}
function mm(e, t, n, r) {
  switch (q0(t)) {
    case 1:
      var s = xy;
      break;
    case 4:
      s = ky;
      break;
    default:
      s = Zu;
  }
  n = s.bind(null, t, n, e), s = void 0, !zc || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (s = !0), r ? s !== void 0 ? e.addEventListener(t, n, { capture: !0, passive: s }) : e.addEventListener(t, n, !0) : s !== void 0 ? e.addEventListener(t, n, { passive: s }) : e.addEventListener(t, n, !1);
}
function Hl(e, t, n, r, s) {
  var a = r;
  if (!(t & 1) && !(t & 2) && r !== null) e: for (; ; ) {
    if (r === null) return;
    var o = r.tag;
    if (o === 3 || o === 4) {
      var l = r.stateNode.containerInfo;
      if (l === s || l.nodeType === 8 && l.parentNode === s) break;
      if (o === 4) for (o = r.return; o !== null; ) {
        var c = o.tag;
        if ((c === 3 || c === 4) && (c = o.stateNode.containerInfo, c === s || c.nodeType === 8 && c.parentNode === s)) return;
        o = o.return;
      }
      for (; l !== null; ) {
        if (o = Tr(l), o === null) return;
        if (c = o.tag, c === 5 || c === 6) {
          r = a = o;
          continue e;
        }
        l = l.parentNode;
      }
    }
    r = r.return;
  }
  D0(function() {
    var u = a, f = Ku(n), h = [];
    e: {
      var d = hm.get(e);
      if (d !== void 0) {
        var y = Vu, g = e;
        switch (e) {
          case "keypress":
            if (Ba(n) === 0) break e;
          case "keydown":
          case "keyup":
            y = Iy;
            break;
          case "focusin":
            g = "focus", y = _l;
            break;
          case "focusout":
            g = "blur", y = _l;
            break;
          case "beforeblur":
          case "afterblur":
            y = _l;
            break;
          case "click":
            if (n.button === 2) break e;
          case "auxclick":
          case "dblclick":
          case "mousedown":
          case "mousemove":
          case "mouseup":
          case "mouseout":
          case "mouseover":
          case "contextmenu":
            y = Mf;
            break;
          case "drag":
          case "dragend":
          case "dragenter":
          case "dragexit":
          case "dragleave":
          case "dragover":
          case "dragstart":
          case "drop":
            y = jy;
            break;
          case "touchcancel":
          case "touchend":
          case "touchmove":
          case "touchstart":
            y = _y;
            break;
          case cm:
          case um:
          case dm:
            y = Sy;
            break;
          case fm:
            y = Py;
            break;
          case "scroll":
            y = wy;
            break;
          case "wheel":
            y = By;
            break;
          case "copy":
          case "cut":
          case "paste":
            y = Cy;
            break;
          case "gotpointercapture":
          case "lostpointercapture":
          case "pointercancel":
          case "pointerdown":
          case "pointermove":
          case "pointerout":
          case "pointerover":
          case "pointerup":
            y = Lf;
        }
        var k = (t & 4) !== 0, b = !k && e === "scroll", p = k ? d !== null ? d + "Capture" : null : d;
        k = [];
        for (var m = u, w; m !== null; ) {
          w = m;
          var S = w.stateNode;
          if (w.tag === 5 && S !== null && (w = S, p !== null && (S = Si(m, p), S != null && k.push(Ti(m, S, w)))), b) break;
          m = m.return;
        }
        0 < k.length && (d = new y(d, g, null, n, f), h.push({ event: d, listeners: k }));
      }
    }
    if (!(t & 7)) {
      e: {
        if (d = e === "mouseover" || e === "pointerover", y = e === "mouseout" || e === "pointerout", d && n !== Ic && (g = n.relatedTarget || n.fromElement) && (Tr(g) || g[zn])) break e;
        if ((y || d) && (d = f.window === f ? f : (d = f.ownerDocument) ? d.defaultView || d.parentWindow : window, y ? (g = n.relatedTarget || n.toElement, y = u, g = g ? Tr(g) : null, g !== null && (b = qr(g), g !== b || g.tag !== 5 && g.tag !== 6) && (g = null)) : (y = null, g = u), y !== g)) {
          if (k = Mf, S = "onMouseLeave", p = "onMouseEnter", m = "mouse", (e === "pointerout" || e === "pointerover") && (k = Lf, S = "onPointerLeave", p = "onPointerEnter", m = "pointer"), b = y == null ? d : ds(y), w = g == null ? d : ds(g), d = new k(S, m + "leave", y, n, f), d.target = b, d.relatedTarget = w, S = null, Tr(f) === u && (k = new k(p, m + "enter", g, n, f), k.target = w, k.relatedTarget = b, S = k), b = S, y && g) t: {
            for (k = y, p = g, m = 0, w = k; w; w = es(w)) m++;
            for (w = 0, S = p; S; S = es(S)) w++;
            for (; 0 < m - w; ) k = es(k), m--;
            for (; 0 < w - m; ) p = es(p), w--;
            for (; m--; ) {
              if (k === p || p !== null && k === p.alternate) break t;
              k = es(k), p = es(p);
            }
            k = null;
          }
          else k = null;
          y !== null && Pf(h, d, y, k, !1), g !== null && b !== null && Pf(h, b, g, k, !0);
        }
      }
      e: {
        if (d = u ? ds(u) : window, y = d.nodeName && d.nodeName.toLowerCase(), y === "select" || y === "input" && d.type === "file") var j = Qy;
        else if (Af(d)) if (sm) j = qy;
        else {
          j = Yy;
          var C = Vy;
        }
        else (y = d.nodeName) && y.toLowerCase() === "input" && (d.type === "checkbox" || d.type === "radio") && (j = Jy);
        if (j && (j = j(e, u))) {
          rm(h, j, n, f);
          break e;
        }
        C && C(e, d, u), e === "focusout" && (C = d._wrapperState) && C.controlled && d.type === "number" && Ec(d, "number", d.value);
      }
      switch (C = u ? ds(u) : window, e) {
        case "focusin":
          (Af(C) || C.contentEditable === "true") && (cs = C, Bc = u, hi = null);
          break;
        case "focusout":
          hi = Bc = cs = null;
          break;
        case "mousedown":
          Wc = !0;
          break;
        case "contextmenu":
        case "mouseup":
        case "dragend":
          Wc = !1, zf(h, n, f);
          break;
        case "selectionchange":
          if (tx) break;
        case "keydown":
        case "keyup":
          zf(h, n, f);
      }
      var F;
      if (Ju) e: {
        switch (e) {
          case "compositionstart":
            var _ = "onCompositionStart";
            break e;
          case "compositionend":
            _ = "onCompositionEnd";
            break e;
          case "compositionupdate":
            _ = "onCompositionUpdate";
            break e;
        }
        _ = void 0;
      }
      else ls ? tm(e, n) && (_ = "onCompositionEnd") : e === "keydown" && n.keyCode === 229 && (_ = "onCompositionStart");
      _ && (em && n.locale !== "ko" && (ls || _ !== "onCompositionStart" ? _ === "onCompositionEnd" && ls && (F = X0()) : (sr = f, Qu = "value" in sr ? sr.value : sr.textContent, ls = !0)), C = ko(u, _), 0 < C.length && (_ = new Cf(_, e, null, n, f), h.push({ event: _, listeners: C }), F ? _.data = F : (F = nm(n), F !== null && (_.data = F)))), (F = Ky ? Hy(e, n) : Uy(e, n)) && (u = ko(u, "onBeforeInput"), 0 < u.length && (f = new Cf("onBeforeInput", "beforeinput", null, n, f), h.push({ event: f, listeners: u }), f.data = F));
    }
    pm(h, t);
  });
}
function Ti(e, t, n) {
  return { instance: e, listener: t, currentTarget: n };
}
function ko(e, t) {
  for (var n = t + "Capture", r = []; e !== null; ) {
    var s = e, a = s.stateNode;
    s.tag === 5 && a !== null && (s = a, a = Si(e, n), a != null && r.unshift(Ti(e, a, s)), a = Si(e, t), a != null && r.push(Ti(e, a, s))), e = e.return;
  }
  return r;
}
function es(e) {
  if (e === null) return null;
  do
    e = e.return;
  while (e && e.tag !== 5);
  return e || null;
}
function Pf(e, t, n, r, s) {
  for (var a = t._reactName, o = []; n !== null && n !== r; ) {
    var l = n, c = l.alternate, u = l.stateNode;
    if (c !== null && c === r) break;
    l.tag === 5 && u !== null && (l = u, s ? (c = Si(n, a), c != null && o.unshift(Ti(n, c, l))) : s || (c = Si(n, a), c != null && o.push(Ti(n, c, l)))), n = n.return;
  }
  o.length !== 0 && e.push({ event: t, listeners: o });
}
var ix = /\r\n?/g, ax = /\u0000|\uFFFD/g;
function Of(e) {
  return (typeof e == "string" ? e : "" + e).replace(ix, `
`).replace(ax, "");
}
function fa(e, t, n) {
  if (t = Of(t), Of(e) !== t && n) throw Error(U(425));
}
function wo() {
}
var Kc = null, Hc = null;
function Uc(e, t) {
  return e === "textarea" || e === "noscript" || typeof t.children == "string" || typeof t.children == "number" || typeof t.dangerouslySetInnerHTML == "object" && t.dangerouslySetInnerHTML !== null && t.dangerouslySetInnerHTML.__html != null;
}
var Gc = typeof setTimeout == "function" ? setTimeout : void 0, ox = typeof clearTimeout == "function" ? clearTimeout : void 0, Bf = typeof Promise == "function" ? Promise : void 0, lx = typeof queueMicrotask == "function" ? queueMicrotask : typeof Bf < "u" ? function(e) {
  return Bf.resolve(null).then(e).catch(cx);
} : Gc;
function cx(e) {
  setTimeout(function() {
    throw e;
  });
}
function Ul(e, t) {
  var n = t, r = 0;
  do {
    var s = n.nextSibling;
    if (e.removeChild(n), s && s.nodeType === 8) if (n = s.data, n === "/$") {
      if (r === 0) {
        e.removeChild(s), Li(t);
        return;
      }
      r--;
    } else n !== "$" && n !== "$?" && n !== "$!" || r++;
    n = s;
  } while (n);
  Li(t);
}
function dr(e) {
  for (; e != null; e = e.nextSibling) {
    var t = e.nodeType;
    if (t === 1 || t === 3) break;
    if (t === 8) {
      if (t = e.data, t === "$" || t === "$!" || t === "$?") break;
      if (t === "/$") return null;
    }
  }
  return e;
}
function Wf(e) {
  e = e.previousSibling;
  for (var t = 0; e; ) {
    if (e.nodeType === 8) {
      var n = e.data;
      if (n === "$" || n === "$!" || n === "$?") {
        if (t === 0) return e;
        t--;
      } else n === "/$" && t++;
    }
    e = e.previousSibling;
  }
  return null;
}
var Is = Math.random().toString(36).slice(2), wn = "__reactFiber$" + Is, Fi = "__reactProps$" + Is, zn = "__reactContainer$" + Is, Zc = "__reactEvents$" + Is, ux = "__reactListeners$" + Is, dx = "__reactHandles$" + Is;
function Tr(e) {
  var t = e[wn];
  if (t) return t;
  for (var n = e.parentNode; n; ) {
    if (t = n[zn] || n[wn]) {
      if (n = t.alternate, t.child !== null || n !== null && n.child !== null) for (e = Wf(e); e !== null; ) {
        if (n = e[wn]) return n;
        e = Wf(e);
      }
      return t;
    }
    e = n, n = e.parentNode;
  }
  return null;
}
function Vi(e) {
  return e = e[wn] || e[zn], !e || e.tag !== 5 && e.tag !== 6 && e.tag !== 13 && e.tag !== 3 ? null : e;
}
function ds(e) {
  if (e.tag === 5 || e.tag === 6) return e.stateNode;
  throw Error(U(33));
}
function al(e) {
  return e[Fi] || null;
}
var Qc = [], fs = -1;
function kr(e) {
  return { current: e };
}
function Ae(e) {
  0 > fs || (e.current = Qc[fs], Qc[fs] = null, fs--);
}
function Le(e, t) {
  fs++, Qc[fs] = e.current, e.current = t;
}
var yr = {}, ft = kr(yr), Ct = kr(!1), Hr = yr;
function Ms(e, t) {
  var n = e.type.contextTypes;
  if (!n) return yr;
  var r = e.stateNode;
  if (r && r.__reactInternalMemoizedUnmaskedChildContext === t) return r.__reactInternalMemoizedMaskedChildContext;
  var s = {}, a;
  for (a in n) s[a] = t[a];
  return r && (e = e.stateNode, e.__reactInternalMemoizedUnmaskedChildContext = t, e.__reactInternalMemoizedMaskedChildContext = s), s;
}
function Lt(e) {
  return e = e.childContextTypes, e != null;
}
function vo() {
  Ae(Ct), Ae(ft);
}
function Kf(e, t, n) {
  if (ft.current !== yr) throw Error(U(168));
  Le(ft, t), Le(Ct, n);
}
function gm(e, t, n) {
  var r = e.stateNode;
  if (t = t.childContextTypes, typeof r.getChildContext != "function") return n;
  r = r.getChildContext();
  for (var s in r) if (!(s in t)) throw Error(U(108, V2(e) || "Unknown", s));
  return ze({}, n, r);
}
function jo(e) {
  return e = (e = e.stateNode) && e.__reactInternalMemoizedMergedChildContext || yr, Hr = ft.current, Le(ft, e), Le(Ct, Ct.current), !0;
}
function Hf(e, t, n) {
  var r = e.stateNode;
  if (!r) throw Error(U(169));
  n ? (e = gm(e, t, Hr), r.__reactInternalMemoizedMergedChildContext = e, Ae(Ct), Ae(ft), Le(ft, e)) : Ae(Ct), Le(Ct, n);
}
var En = null, ol = !1, Gl = !1;
function ym(e) {
  En === null ? En = [e] : En.push(e);
}
function fx(e) {
  ol = !0, ym(e);
}
function wr() {
  if (!Gl && En !== null) {
    Gl = !0;
    var e = 0, t = Se;
    try {
      var n = En;
      for (Se = 1; e < n.length; e++) {
        var r = n[e];
        do
          r = r(!0);
        while (r !== null);
      }
      En = null, ol = !1;
    } catch (s) {
      throw En !== null && (En = En.slice(e + 1)), W0(Hu, wr), s;
    } finally {
      Se = t, Gl = !1;
    }
  }
  return null;
}
var hs = [], ps = 0, $o = null, bo = 0, Vt = [], Yt = 0, Ur = null, An = 1, Tn = "";
function $r(e, t) {
  hs[ps++] = bo, hs[ps++] = $o, $o = e, bo = t;
}
function xm(e, t, n) {
  Vt[Yt++] = An, Vt[Yt++] = Tn, Vt[Yt++] = Ur, Ur = e;
  var r = An;
  e = Tn;
  var s = 32 - on(r) - 1;
  r &= ~(1 << s), n += 1;
  var a = 32 - on(t) + s;
  if (30 < a) {
    var o = s - s % 5;
    a = (r & (1 << o) - 1).toString(32), r >>= o, s -= o, An = 1 << 32 - on(t) + s | n << s | r, Tn = a + e;
  } else An = 1 << a | n << s | r, Tn = e;
}
function Xu(e) {
  e.return !== null && ($r(e, 1), xm(e, 1, 0));
}
function ed(e) {
  for (; e === $o; ) $o = hs[--ps], hs[ps] = null, bo = hs[--ps], hs[ps] = null;
  for (; e === Ur; ) Ur = Vt[--Yt], Vt[Yt] = null, Tn = Vt[--Yt], Vt[Yt] = null, An = Vt[--Yt], Vt[Yt] = null;
}
var Wt = null, Bt = null, Te = !1, sn = null;
function km(e, t) {
  var n = Jt(5, null, null, 0);
  n.elementType = "DELETED", n.stateNode = t, n.return = e, t = e.deletions, t === null ? (e.deletions = [n], e.flags |= 16) : t.push(n);
}
function Uf(e, t) {
  switch (e.tag) {
    case 5:
      var n = e.type;
      return t = t.nodeType !== 1 || n.toLowerCase() !== t.nodeName.toLowerCase() ? null : t, t !== null ? (e.stateNode = t, Wt = e, Bt = dr(t.firstChild), !0) : !1;
    case 6:
      return t = e.pendingProps === "" || t.nodeType !== 3 ? null : t, t !== null ? (e.stateNode = t, Wt = e, Bt = null, !0) : !1;
    case 13:
      return t = t.nodeType !== 8 ? null : t, t !== null ? (n = Ur !== null ? { id: An, overflow: Tn } : null, e.memoizedState = { dehydrated: t, treeContext: n, retryLane: 1073741824 }, n = Jt(18, null, null, 0), n.stateNode = t, n.return = e, e.child = n, Wt = e, Bt = null, !0) : !1;
    default:
      return !1;
  }
}
function Vc(e) {
  return (e.mode & 1) !== 0 && (e.flags & 128) === 0;
}
function Yc(e) {
  if (Te) {
    var t = Bt;
    if (t) {
      var n = t;
      if (!Uf(e, t)) {
        if (Vc(e)) throw Error(U(418));
        t = dr(n.nextSibling);
        var r = Wt;
        t && Uf(e, t) ? km(r, n) : (e.flags = e.flags & -4097 | 2, Te = !1, Wt = e);
      }
    } else {
      if (Vc(e)) throw Error(U(418));
      e.flags = e.flags & -4097 | 2, Te = !1, Wt = e;
    }
  }
}
function Gf(e) {
  for (e = e.return; e !== null && e.tag !== 5 && e.tag !== 3 && e.tag !== 13; ) e = e.return;
  Wt = e;
}
function ha(e) {
  if (e !== Wt) return !1;
  if (!Te) return Gf(e), Te = !0, !1;
  var t;
  if ((t = e.tag !== 3) && !(t = e.tag !== 5) && (t = e.type, t = t !== "head" && t !== "body" && !Uc(e.type, e.memoizedProps)), t && (t = Bt)) {
    if (Vc(e)) throw wm(), Error(U(418));
    for (; t; ) km(e, t), t = dr(t.nextSibling);
  }
  if (Gf(e), e.tag === 13) {
    if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(U(317));
    e: {
      for (e = e.nextSibling, t = 0; e; ) {
        if (e.nodeType === 8) {
          var n = e.data;
          if (n === "/$") {
            if (t === 0) {
              Bt = dr(e.nextSibling);
              break e;
            }
            t--;
          } else n !== "$" && n !== "$!" && n !== "$?" || t++;
        }
        e = e.nextSibling;
      }
      Bt = null;
    }
  } else Bt = Wt ? dr(e.stateNode.nextSibling) : null;
  return !0;
}
function wm() {
  for (var e = Bt; e; ) e = dr(e.nextSibling);
}
function Cs() {
  Bt = Wt = null, Te = !1;
}
function td(e) {
  sn === null ? sn = [e] : sn.push(e);
}
var hx = Wn.ReactCurrentBatchConfig;
function Us(e, t, n) {
  if (e = n.ref, e !== null && typeof e != "function" && typeof e != "object") {
    if (n._owner) {
      if (n = n._owner, n) {
        if (n.tag !== 1) throw Error(U(309));
        var r = n.stateNode;
      }
      if (!r) throw Error(U(147, e));
      var s = r, a = "" + e;
      return t !== null && t.ref !== null && typeof t.ref == "function" && t.ref._stringRef === a ? t.ref : (t = function(o) {
        var l = s.refs;
        o === null ? delete l[a] : l[a] = o;
      }, t._stringRef = a, t);
    }
    if (typeof e != "string") throw Error(U(284));
    if (!n._owner) throw Error(U(290, e));
  }
  return e;
}
function pa(e, t) {
  throw e = Object.prototype.toString.call(t), Error(U(31, e === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : e));
}
function Zf(e) {
  var t = e._init;
  return t(e._payload);
}
function vm(e) {
  function t(p, m) {
    if (e) {
      var w = p.deletions;
      w === null ? (p.deletions = [m], p.flags |= 16) : w.push(m);
    }
  }
  function n(p, m) {
    if (!e) return null;
    for (; m !== null; ) t(p, m), m = m.sibling;
    return null;
  }
  function r(p, m) {
    for (p = /* @__PURE__ */ new Map(); m !== null; ) m.key !== null ? p.set(m.key, m) : p.set(m.index, m), m = m.sibling;
    return p;
  }
  function s(p, m) {
    return p = mr(p, m), p.index = 0, p.sibling = null, p;
  }
  function a(p, m, w) {
    return p.index = w, e ? (w = p.alternate, w !== null ? (w = w.index, w < m ? (p.flags |= 2, m) : w) : (p.flags |= 2, m)) : (p.flags |= 1048576, m);
  }
  function o(p) {
    return e && p.alternate === null && (p.flags |= 2), p;
  }
  function l(p, m, w, S) {
    return m === null || m.tag !== 6 ? (m = Xl(w, p.mode, S), m.return = p, m) : (m = s(m, w), m.return = p, m);
  }
  function c(p, m, w, S) {
    var j = w.type;
    return j === os ? f(p, m, w.props.children, S, w.key) : m !== null && (m.elementType === j || typeof j == "object" && j !== null && j.$$typeof === qn && Zf(j) === m.type) ? (S = s(m, w.props), S.ref = Us(p, m, w), S.return = p, S) : (S = Qa(w.type, w.key, w.props, null, p.mode, S), S.ref = Us(p, m, w), S.return = p, S);
  }
  function u(p, m, w, S) {
    return m === null || m.tag !== 4 || m.stateNode.containerInfo !== w.containerInfo || m.stateNode.implementation !== w.implementation ? (m = ec(w, p.mode, S), m.return = p, m) : (m = s(m, w.children || []), m.return = p, m);
  }
  function f(p, m, w, S, j) {
    return m === null || m.tag !== 7 ? (m = Kr(w, p.mode, S, j), m.return = p, m) : (m = s(m, w), m.return = p, m);
  }
  function h(p, m, w) {
    if (typeof m == "string" && m !== "" || typeof m == "number") return m = Xl("" + m, p.mode, w), m.return = p, m;
    if (typeof m == "object" && m !== null) {
      switch (m.$$typeof) {
        case ra:
          return w = Qa(m.type, m.key, m.props, null, p.mode, w), w.ref = Us(p, null, m), w.return = p, w;
        case as:
          return m = ec(m, p.mode, w), m.return = p, m;
        case qn:
          var S = m._init;
          return h(p, S(m._payload), w);
      }
      if (ti(m) || Os(m)) return m = Kr(m, p.mode, w, null), m.return = p, m;
      pa(p, m);
    }
    return null;
  }
  function d(p, m, w, S) {
    var j = m !== null ? m.key : null;
    if (typeof w == "string" && w !== "" || typeof w == "number") return j !== null ? null : l(p, m, "" + w, S);
    if (typeof w == "object" && w !== null) {
      switch (w.$$typeof) {
        case ra:
          return w.key === j ? c(p, m, w, S) : null;
        case as:
          return w.key === j ? u(p, m, w, S) : null;
        case qn:
          return j = w._init, d(
            p,
            m,
            j(w._payload),
            S
          );
      }
      if (ti(w) || Os(w)) return j !== null ? null : f(p, m, w, S, null);
      pa(p, w);
    }
    return null;
  }
  function y(p, m, w, S, j) {
    if (typeof S == "string" && S !== "" || typeof S == "number") return p = p.get(w) || null, l(m, p, "" + S, j);
    if (typeof S == "object" && S !== null) {
      switch (S.$$typeof) {
        case ra:
          return p = p.get(S.key === null ? w : S.key) || null, c(m, p, S, j);
        case as:
          return p = p.get(S.key === null ? w : S.key) || null, u(m, p, S, j);
        case qn:
          var C = S._init;
          return y(p, m, w, C(S._payload), j);
      }
      if (ti(S) || Os(S)) return p = p.get(w) || null, f(m, p, S, j, null);
      pa(m, S);
    }
    return null;
  }
  function g(p, m, w, S) {
    for (var j = null, C = null, F = m, _ = m = 0, V = null; F !== null && _ < w.length; _++) {
      F.index > _ ? (V = F, F = null) : V = F.sibling;
      var z = d(p, F, w[_], S);
      if (z === null) {
        F === null && (F = V);
        break;
      }
      e && F && z.alternate === null && t(p, F), m = a(z, m, _), C === null ? j = z : C.sibling = z, C = z, F = V;
    }
    if (_ === w.length) return n(p, F), Te && $r(p, _), j;
    if (F === null) {
      for (; _ < w.length; _++) F = h(p, w[_], S), F !== null && (m = a(F, m, _), C === null ? j = F : C.sibling = F, C = F);
      return Te && $r(p, _), j;
    }
    for (F = r(p, F); _ < w.length; _++) V = y(F, p, _, w[_], S), V !== null && (e && V.alternate !== null && F.delete(V.key === null ? _ : V.key), m = a(V, m, _), C === null ? j = V : C.sibling = V, C = V);
    return e && F.forEach(function(B) {
      return t(p, B);
    }), Te && $r(p, _), j;
  }
  function k(p, m, w, S) {
    var j = Os(w);
    if (typeof j != "function") throw Error(U(150));
    if (w = j.call(w), w == null) throw Error(U(151));
    for (var C = j = null, F = m, _ = m = 0, V = null, z = w.next(); F !== null && !z.done; _++, z = w.next()) {
      F.index > _ ? (V = F, F = null) : V = F.sibling;
      var B = d(p, F, z.value, S);
      if (B === null) {
        F === null && (F = V);
        break;
      }
      e && F && B.alternate === null && t(p, F), m = a(B, m, _), C === null ? j = B : C.sibling = B, C = B, F = V;
    }
    if (z.done) return n(
      p,
      F
    ), Te && $r(p, _), j;
    if (F === null) {
      for (; !z.done; _++, z = w.next()) z = h(p, z.value, S), z !== null && (m = a(z, m, _), C === null ? j = z : C.sibling = z, C = z);
      return Te && $r(p, _), j;
    }
    for (F = r(p, F); !z.done; _++, z = w.next()) z = y(F, p, _, z.value, S), z !== null && (e && z.alternate !== null && F.delete(z.key === null ? _ : z.key), m = a(z, m, _), C === null ? j = z : C.sibling = z, C = z);
    return e && F.forEach(function(ne) {
      return t(p, ne);
    }), Te && $r(p, _), j;
  }
  function b(p, m, w, S) {
    if (typeof w == "object" && w !== null && w.type === os && w.key === null && (w = w.props.children), typeof w == "object" && w !== null) {
      switch (w.$$typeof) {
        case ra:
          e: {
            for (var j = w.key, C = m; C !== null; ) {
              if (C.key === j) {
                if (j = w.type, j === os) {
                  if (C.tag === 7) {
                    n(p, C.sibling), m = s(C, w.props.children), m.return = p, p = m;
                    break e;
                  }
                } else if (C.elementType === j || typeof j == "object" && j !== null && j.$$typeof === qn && Zf(j) === C.type) {
                  n(p, C.sibling), m = s(C, w.props), m.ref = Us(p, C, w), m.return = p, p = m;
                  break e;
                }
                n(p, C);
                break;
              } else t(p, C);
              C = C.sibling;
            }
            w.type === os ? (m = Kr(w.props.children, p.mode, S, w.key), m.return = p, p = m) : (S = Qa(w.type, w.key, w.props, null, p.mode, S), S.ref = Us(p, m, w), S.return = p, p = S);
          }
          return o(p);
        case as:
          e: {
            for (C = w.key; m !== null; ) {
              if (m.key === C) if (m.tag === 4 && m.stateNode.containerInfo === w.containerInfo && m.stateNode.implementation === w.implementation) {
                n(p, m.sibling), m = s(m, w.children || []), m.return = p, p = m;
                break e;
              } else {
                n(p, m);
                break;
              }
              else t(p, m);
              m = m.sibling;
            }
            m = ec(w, p.mode, S), m.return = p, p = m;
          }
          return o(p);
        case qn:
          return C = w._init, b(p, m, C(w._payload), S);
      }
      if (ti(w)) return g(p, m, w, S);
      if (Os(w)) return k(p, m, w, S);
      pa(p, w);
    }
    return typeof w == "string" && w !== "" || typeof w == "number" ? (w = "" + w, m !== null && m.tag === 6 ? (n(p, m.sibling), m = s(m, w), m.return = p, p = m) : (n(p, m), m = Xl(w, p.mode, S), m.return = p, p = m), o(p)) : n(p, m);
  }
  return b;
}
var Ls = vm(!0), jm = vm(!1), So = kr(null), Mo = null, ms = null, nd = null;
function rd() {
  nd = ms = Mo = null;
}
function sd(e) {
  var t = So.current;
  Ae(So), e._currentValue = t;
}
function Jc(e, t, n) {
  for (; e !== null; ) {
    var r = e.alternate;
    if ((e.childLanes & t) !== t ? (e.childLanes |= t, r !== null && (r.childLanes |= t)) : r !== null && (r.childLanes & t) !== t && (r.childLanes |= t), e === n) break;
    e = e.return;
  }
}
function $s(e, t) {
  Mo = e, nd = ms = null, e = e.dependencies, e !== null && e.firstContext !== null && (e.lanes & t && (Mt = !0), e.firstContext = null);
}
function Xt(e) {
  var t = e._currentValue;
  if (nd !== e) if (e = { context: e, memoizedValue: t, next: null }, ms === null) {
    if (Mo === null) throw Error(U(308));
    ms = e, Mo.dependencies = { lanes: 0, firstContext: e };
  } else ms = ms.next = e;
  return t;
}
var Fr = null;
function id(e) {
  Fr === null ? Fr = [e] : Fr.push(e);
}
function $m(e, t, n, r) {
  var s = t.interleaved;
  return s === null ? (n.next = n, id(t)) : (n.next = s.next, s.next = n), t.interleaved = n, _n(e, r);
}
function _n(e, t) {
  e.lanes |= t;
  var n = e.alternate;
  for (n !== null && (n.lanes |= t), n = e, e = e.return; e !== null; ) e.childLanes |= t, n = e.alternate, n !== null && (n.childLanes |= t), n = e, e = e.return;
  return n.tag === 3 ? n.stateNode : null;
}
var Xn = !1;
function ad(e) {
  e.updateQueue = { baseState: e.memoizedState, firstBaseUpdate: null, lastBaseUpdate: null, shared: { pending: null, interleaved: null, lanes: 0 }, effects: null };
}
function bm(e, t) {
  e = e.updateQueue, t.updateQueue === e && (t.updateQueue = { baseState: e.baseState, firstBaseUpdate: e.firstBaseUpdate, lastBaseUpdate: e.lastBaseUpdate, shared: e.shared, effects: e.effects });
}
function Fn(e, t) {
  return { eventTime: e, lane: t, tag: 0, payload: null, callback: null, next: null };
}
function fr(e, t, n) {
  var r = e.updateQueue;
  if (r === null) return null;
  if (r = r.shared, we & 2) {
    var s = r.pending;
    return s === null ? t.next = t : (t.next = s.next, s.next = t), r.pending = t, _n(e, n);
  }
  return s = r.interleaved, s === null ? (t.next = t, id(r)) : (t.next = s.next, s.next = t), r.interleaved = t, _n(e, n);
}
function Wa(e, t, n) {
  if (t = t.updateQueue, t !== null && (t = t.shared, (n & 4194240) !== 0)) {
    var r = t.lanes;
    r &= e.pendingLanes, n |= r, t.lanes = n, Uu(e, n);
  }
}
function Qf(e, t) {
  var n = e.updateQueue, r = e.alternate;
  if (r !== null && (r = r.updateQueue, n === r)) {
    var s = null, a = null;
    if (n = n.firstBaseUpdate, n !== null) {
      do {
        var o = { eventTime: n.eventTime, lane: n.lane, tag: n.tag, payload: n.payload, callback: n.callback, next: null };
        a === null ? s = a = o : a = a.next = o, n = n.next;
      } while (n !== null);
      a === null ? s = a = t : a = a.next = t;
    } else s = a = t;
    n = { baseState: r.baseState, firstBaseUpdate: s, lastBaseUpdate: a, shared: r.shared, effects: r.effects }, e.updateQueue = n;
    return;
  }
  e = n.lastBaseUpdate, e === null ? n.firstBaseUpdate = t : e.next = t, n.lastBaseUpdate = t;
}
function Co(e, t, n, r) {
  var s = e.updateQueue;
  Xn = !1;
  var a = s.firstBaseUpdate, o = s.lastBaseUpdate, l = s.shared.pending;
  if (l !== null) {
    s.shared.pending = null;
    var c = l, u = c.next;
    c.next = null, o === null ? a = u : o.next = u, o = c;
    var f = e.alternate;
    f !== null && (f = f.updateQueue, l = f.lastBaseUpdate, l !== o && (l === null ? f.firstBaseUpdate = u : l.next = u, f.lastBaseUpdate = c));
  }
  if (a !== null) {
    var h = s.baseState;
    o = 0, f = u = c = null, l = a;
    do {
      var d = l.lane, y = l.eventTime;
      if ((r & d) === d) {
        f !== null && (f = f.next = {
          eventTime: y,
          lane: 0,
          tag: l.tag,
          payload: l.payload,
          callback: l.callback,
          next: null
        });
        e: {
          var g = e, k = l;
          switch (d = t, y = n, k.tag) {
            case 1:
              if (g = k.payload, typeof g == "function") {
                h = g.call(y, h, d);
                break e;
              }
              h = g;
              break e;
            case 3:
              g.flags = g.flags & -65537 | 128;
            case 0:
              if (g = k.payload, d = typeof g == "function" ? g.call(y, h, d) : g, d == null) break e;
              h = ze({}, h, d);
              break e;
            case 2:
              Xn = !0;
          }
        }
        l.callback !== null && l.lane !== 0 && (e.flags |= 64, d = s.effects, d === null ? s.effects = [l] : d.push(l));
      } else y = { eventTime: y, lane: d, tag: l.tag, payload: l.payload, callback: l.callback, next: null }, f === null ? (u = f = y, c = h) : f = f.next = y, o |= d;
      if (l = l.next, l === null) {
        if (l = s.shared.pending, l === null) break;
        d = l, l = d.next, d.next = null, s.lastBaseUpdate = d, s.shared.pending = null;
      }
    } while (!0);
    if (f === null && (c = h), s.baseState = c, s.firstBaseUpdate = u, s.lastBaseUpdate = f, t = s.shared.interleaved, t !== null) {
      s = t;
      do
        o |= s.lane, s = s.next;
      while (s !== t);
    } else a === null && (s.shared.lanes = 0);
    Zr |= o, e.lanes = o, e.memoizedState = h;
  }
}
function Vf(e, t, n) {
  if (e = t.effects, t.effects = null, e !== null) for (t = 0; t < e.length; t++) {
    var r = e[t], s = r.callback;
    if (s !== null) {
      if (r.callback = null, r = n, typeof s != "function") throw Error(U(191, s));
      s.call(r);
    }
  }
}
var Yi = {}, bn = kr(Yi), Ii = kr(Yi), Ri = kr(Yi);
function Ir(e) {
  if (e === Yi) throw Error(U(174));
  return e;
}
function od(e, t) {
  switch (Le(Ri, t), Le(Ii, e), Le(bn, Yi), e = t.nodeType, e) {
    case 9:
    case 11:
      t = (t = t.documentElement) ? t.namespaceURI : Ac(null, "");
      break;
    default:
      e = e === 8 ? t.parentNode : t, t = e.namespaceURI || null, e = e.tagName, t = Ac(t, e);
  }
  Ae(bn), Le(bn, t);
}
function Es() {
  Ae(bn), Ae(Ii), Ae(Ri);
}
function Sm(e) {
  Ir(Ri.current);
  var t = Ir(bn.current), n = Ac(t, e.type);
  t !== n && (Le(Ii, e), Le(bn, n));
}
function ld(e) {
  Ii.current === e && (Ae(bn), Ae(Ii));
}
var Ie = kr(0);
function Lo(e) {
  for (var t = e; t !== null; ) {
    if (t.tag === 13) {
      var n = t.memoizedState;
      if (n !== null && (n = n.dehydrated, n === null || n.data === "$?" || n.data === "$!")) return t;
    } else if (t.tag === 19 && t.memoizedProps.revealOrder !== void 0) {
      if (t.flags & 128) return t;
    } else if (t.child !== null) {
      t.child.return = t, t = t.child;
      continue;
    }
    if (t === e) break;
    for (; t.sibling === null; ) {
      if (t.return === null || t.return === e) return null;
      t = t.return;
    }
    t.sibling.return = t.return, t = t.sibling;
  }
  return null;
}
var Zl = [];
function cd() {
  for (var e = 0; e < Zl.length; e++) Zl[e]._workInProgressVersionPrimary = null;
  Zl.length = 0;
}
var Ka = Wn.ReactCurrentDispatcher, Ql = Wn.ReactCurrentBatchConfig, Gr = 0, Re = null, Ge = null, Ve = null, Eo = !1, pi = !1, zi = 0, px = 0;
function ot() {
  throw Error(U(321));
}
function ud(e, t) {
  if (t === null) return !1;
  for (var n = 0; n < t.length && n < e.length; n++) if (!cn(e[n], t[n])) return !1;
  return !0;
}
function dd(e, t, n, r, s, a) {
  if (Gr = a, Re = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, Ka.current = e === null || e.memoizedState === null ? xx : kx, e = n(r, s), pi) {
    a = 0;
    do {
      if (pi = !1, zi = 0, 25 <= a) throw Error(U(301));
      a += 1, Ve = Ge = null, t.updateQueue = null, Ka.current = wx, e = n(r, s);
    } while (pi);
  }
  if (Ka.current = No, t = Ge !== null && Ge.next !== null, Gr = 0, Ve = Ge = Re = null, Eo = !1, t) throw Error(U(300));
  return e;
}
function fd() {
  var e = zi !== 0;
  return zi = 0, e;
}
function xn() {
  var e = { memoizedState: null, baseState: null, baseQueue: null, queue: null, next: null };
  return Ve === null ? Re.memoizedState = Ve = e : Ve = Ve.next = e, Ve;
}
function en() {
  if (Ge === null) {
    var e = Re.alternate;
    e = e !== null ? e.memoizedState : null;
  } else e = Ge.next;
  var t = Ve === null ? Re.memoizedState : Ve.next;
  if (t !== null) Ve = t, Ge = e;
  else {
    if (e === null) throw Error(U(310));
    Ge = e, e = { memoizedState: Ge.memoizedState, baseState: Ge.baseState, baseQueue: Ge.baseQueue, queue: Ge.queue, next: null }, Ve === null ? Re.memoizedState = Ve = e : Ve = Ve.next = e;
  }
  return Ve;
}
function _i(e, t) {
  return typeof t == "function" ? t(e) : t;
}
function Vl(e) {
  var t = en(), n = t.queue;
  if (n === null) throw Error(U(311));
  n.lastRenderedReducer = e;
  var r = Ge, s = r.baseQueue, a = n.pending;
  if (a !== null) {
    if (s !== null) {
      var o = s.next;
      s.next = a.next, a.next = o;
    }
    r.baseQueue = s = a, n.pending = null;
  }
  if (s !== null) {
    a = s.next, r = r.baseState;
    var l = o = null, c = null, u = a;
    do {
      var f = u.lane;
      if ((Gr & f) === f) c !== null && (c = c.next = { lane: 0, action: u.action, hasEagerState: u.hasEagerState, eagerState: u.eagerState, next: null }), r = u.hasEagerState ? u.eagerState : e(r, u.action);
      else {
        var h = {
          lane: f,
          action: u.action,
          hasEagerState: u.hasEagerState,
          eagerState: u.eagerState,
          next: null
        };
        c === null ? (l = c = h, o = r) : c = c.next = h, Re.lanes |= f, Zr |= f;
      }
      u = u.next;
    } while (u !== null && u !== a);
    c === null ? o = r : c.next = l, cn(r, t.memoizedState) || (Mt = !0), t.memoizedState = r, t.baseState = o, t.baseQueue = c, n.lastRenderedState = r;
  }
  if (e = n.interleaved, e !== null) {
    s = e;
    do
      a = s.lane, Re.lanes |= a, Zr |= a, s = s.next;
    while (s !== e);
  } else s === null && (n.lanes = 0);
  return [t.memoizedState, n.dispatch];
}
function Yl(e) {
  var t = en(), n = t.queue;
  if (n === null) throw Error(U(311));
  n.lastRenderedReducer = e;
  var r = n.dispatch, s = n.pending, a = t.memoizedState;
  if (s !== null) {
    n.pending = null;
    var o = s = s.next;
    do
      a = e(a, o.action), o = o.next;
    while (o !== s);
    cn(a, t.memoizedState) || (Mt = !0), t.memoizedState = a, t.baseQueue === null && (t.baseState = a), n.lastRenderedState = a;
  }
  return [a, r];
}
function Mm() {
}
function Cm(e, t) {
  var n = Re, r = en(), s = t(), a = !cn(r.memoizedState, s);
  if (a && (r.memoizedState = s, Mt = !0), r = r.queue, hd(Nm.bind(null, n, r, e), [e]), r.getSnapshot !== t || a || Ve !== null && Ve.memoizedState.tag & 1) {
    if (n.flags |= 2048, Di(9, Em.bind(null, n, r, s, t), void 0, null), qe === null) throw Error(U(349));
    Gr & 30 || Lm(n, t, s);
  }
  return s;
}
function Lm(e, t, n) {
  e.flags |= 16384, e = { getSnapshot: t, value: n }, t = Re.updateQueue, t === null ? (t = { lastEffect: null, stores: null }, Re.updateQueue = t, t.stores = [e]) : (n = t.stores, n === null ? t.stores = [e] : n.push(e));
}
function Em(e, t, n, r) {
  t.value = n, t.getSnapshot = r, Am(t) && Tm(e);
}
function Nm(e, t, n) {
  return n(function() {
    Am(t) && Tm(e);
  });
}
function Am(e) {
  var t = e.getSnapshot;
  e = e.value;
  try {
    var n = t();
    return !cn(e, n);
  } catch {
    return !0;
  }
}
function Tm(e) {
  var t = _n(e, 1);
  t !== null && ln(t, e, 1, -1);
}
function Yf(e) {
  var t = xn();
  return typeof e == "function" && (e = e()), t.memoizedState = t.baseState = e, e = { pending: null, interleaved: null, lanes: 0, dispatch: null, lastRenderedReducer: _i, lastRenderedState: e }, t.queue = e, e = e.dispatch = yx.bind(null, Re, e), [t.memoizedState, e];
}
function Di(e, t, n, r) {
  return e = { tag: e, create: t, destroy: n, deps: r, next: null }, t = Re.updateQueue, t === null ? (t = { lastEffect: null, stores: null }, Re.updateQueue = t, t.lastEffect = e.next = e) : (n = t.lastEffect, n === null ? t.lastEffect = e.next = e : (r = n.next, n.next = e, e.next = r, t.lastEffect = e)), e;
}
function Fm() {
  return en().memoizedState;
}
function Ha(e, t, n, r) {
  var s = xn();
  Re.flags |= e, s.memoizedState = Di(1 | t, n, void 0, r === void 0 ? null : r);
}
function ll(e, t, n, r) {
  var s = en();
  r = r === void 0 ? null : r;
  var a = void 0;
  if (Ge !== null) {
    var o = Ge.memoizedState;
    if (a = o.destroy, r !== null && ud(r, o.deps)) {
      s.memoizedState = Di(t, n, a, r);
      return;
    }
  }
  Re.flags |= e, s.memoizedState = Di(1 | t, n, a, r);
}
function Jf(e, t) {
  return Ha(8390656, 8, e, t);
}
function hd(e, t) {
  return ll(2048, 8, e, t);
}
function Im(e, t) {
  return ll(4, 2, e, t);
}
function Rm(e, t) {
  return ll(4, 4, e, t);
}
function zm(e, t) {
  if (typeof t == "function") return e = e(), t(e), function() {
    t(null);
  };
  if (t != null) return e = e(), t.current = e, function() {
    t.current = null;
  };
}
function _m(e, t, n) {
  return n = n != null ? n.concat([e]) : null, ll(4, 4, zm.bind(null, t, e), n);
}
function pd() {
}
function Dm(e, t) {
  var n = en();
  t = t === void 0 ? null : t;
  var r = n.memoizedState;
  return r !== null && t !== null && ud(t, r[1]) ? r[0] : (n.memoizedState = [e, t], e);
}
function Pm(e, t) {
  var n = en();
  t = t === void 0 ? null : t;
  var r = n.memoizedState;
  return r !== null && t !== null && ud(t, r[1]) ? r[0] : (e = e(), n.memoizedState = [e, t], e);
}
function Om(e, t, n) {
  return Gr & 21 ? (cn(n, t) || (n = U0(), Re.lanes |= n, Zr |= n, e.baseState = !0), t) : (e.baseState && (e.baseState = !1, Mt = !0), e.memoizedState = n);
}
function mx(e, t) {
  var n = Se;
  Se = n !== 0 && 4 > n ? n : 4, e(!0);
  var r = Ql.transition;
  Ql.transition = {};
  try {
    e(!1), t();
  } finally {
    Se = n, Ql.transition = r;
  }
}
function Bm() {
  return en().memoizedState;
}
function gx(e, t, n) {
  var r = pr(e);
  if (n = { lane: r, action: n, hasEagerState: !1, eagerState: null, next: null }, Wm(e)) Km(t, n);
  else if (n = $m(e, t, n, r), n !== null) {
    var s = gt();
    ln(n, e, r, s), Hm(n, t, r);
  }
}
function yx(e, t, n) {
  var r = pr(e), s = { lane: r, action: n, hasEagerState: !1, eagerState: null, next: null };
  if (Wm(e)) Km(t, s);
  else {
    var a = e.alternate;
    if (e.lanes === 0 && (a === null || a.lanes === 0) && (a = t.lastRenderedReducer, a !== null)) try {
      var o = t.lastRenderedState, l = a(o, n);
      if (s.hasEagerState = !0, s.eagerState = l, cn(l, o)) {
        var c = t.interleaved;
        c === null ? (s.next = s, id(t)) : (s.next = c.next, c.next = s), t.interleaved = s;
        return;
      }
    } catch {
    } finally {
    }
    n = $m(e, t, s, r), n !== null && (s = gt(), ln(n, e, r, s), Hm(n, t, r));
  }
}
function Wm(e) {
  var t = e.alternate;
  return e === Re || t !== null && t === Re;
}
function Km(e, t) {
  pi = Eo = !0;
  var n = e.pending;
  n === null ? t.next = t : (t.next = n.next, n.next = t), e.pending = t;
}
function Hm(e, t, n) {
  if (n & 4194240) {
    var r = t.lanes;
    r &= e.pendingLanes, n |= r, t.lanes = n, Uu(e, n);
  }
}
var No = { readContext: Xt, useCallback: ot, useContext: ot, useEffect: ot, useImperativeHandle: ot, useInsertionEffect: ot, useLayoutEffect: ot, useMemo: ot, useReducer: ot, useRef: ot, useState: ot, useDebugValue: ot, useDeferredValue: ot, useTransition: ot, useMutableSource: ot, useSyncExternalStore: ot, useId: ot, unstable_isNewReconciler: !1 }, xx = { readContext: Xt, useCallback: function(e, t) {
  return xn().memoizedState = [e, t === void 0 ? null : t], e;
}, useContext: Xt, useEffect: Jf, useImperativeHandle: function(e, t, n) {
  return n = n != null ? n.concat([e]) : null, Ha(
    4194308,
    4,
    zm.bind(null, t, e),
    n
  );
}, useLayoutEffect: function(e, t) {
  return Ha(4194308, 4, e, t);
}, useInsertionEffect: function(e, t) {
  return Ha(4, 2, e, t);
}, useMemo: function(e, t) {
  var n = xn();
  return t = t === void 0 ? null : t, e = e(), n.memoizedState = [e, t], e;
}, useReducer: function(e, t, n) {
  var r = xn();
  return t = n !== void 0 ? n(t) : t, r.memoizedState = r.baseState = t, e = { pending: null, interleaved: null, lanes: 0, dispatch: null, lastRenderedReducer: e, lastRenderedState: t }, r.queue = e, e = e.dispatch = gx.bind(null, Re, e), [r.memoizedState, e];
}, useRef: function(e) {
  var t = xn();
  return e = { current: e }, t.memoizedState = e;
}, useState: Yf, useDebugValue: pd, useDeferredValue: function(e) {
  return xn().memoizedState = e;
}, useTransition: function() {
  var e = Yf(!1), t = e[0];
  return e = mx.bind(null, e[1]), xn().memoizedState = e, [t, e];
}, useMutableSource: function() {
}, useSyncExternalStore: function(e, t, n) {
  var r = Re, s = xn();
  if (Te) {
    if (n === void 0) throw Error(U(407));
    n = n();
  } else {
    if (n = t(), qe === null) throw Error(U(349));
    Gr & 30 || Lm(r, t, n);
  }
  s.memoizedState = n;
  var a = { value: n, getSnapshot: t };
  return s.queue = a, Jf(Nm.bind(
    null,
    r,
    a,
    e
  ), [e]), r.flags |= 2048, Di(9, Em.bind(null, r, a, n, t), void 0, null), n;
}, useId: function() {
  var e = xn(), t = qe.identifierPrefix;
  if (Te) {
    var n = Tn, r = An;
    n = (r & ~(1 << 32 - on(r) - 1)).toString(32) + n, t = ":" + t + "R" + n, n = zi++, 0 < n && (t += "H" + n.toString(32)), t += ":";
  } else n = px++, t = ":" + t + "r" + n.toString(32) + ":";
  return e.memoizedState = t;
}, unstable_isNewReconciler: !1 }, kx = {
  readContext: Xt,
  useCallback: Dm,
  useContext: Xt,
  useEffect: hd,
  useImperativeHandle: _m,
  useInsertionEffect: Im,
  useLayoutEffect: Rm,
  useMemo: Pm,
  useReducer: Vl,
  useRef: Fm,
  useState: function() {
    return Vl(_i);
  },
  useDebugValue: pd,
  useDeferredValue: function(e) {
    var t = en();
    return Om(t, Ge.memoizedState, e);
  },
  useTransition: function() {
    var e = Vl(_i)[0], t = en().memoizedState;
    return [e, t];
  },
  useMutableSource: Mm,
  useSyncExternalStore: Cm,
  useId: Bm,
  unstable_isNewReconciler: !1
}, wx = { readContext: Xt, useCallback: Dm, useContext: Xt, useEffect: hd, useImperativeHandle: _m, useInsertionEffect: Im, useLayoutEffect: Rm, useMemo: Pm, useReducer: Yl, useRef: Fm, useState: function() {
  return Yl(_i);
}, useDebugValue: pd, useDeferredValue: function(e) {
  var t = en();
  return Ge === null ? t.memoizedState = e : Om(t, Ge.memoizedState, e);
}, useTransition: function() {
  var e = Yl(_i)[0], t = en().memoizedState;
  return [e, t];
}, useMutableSource: Mm, useSyncExternalStore: Cm, useId: Bm, unstable_isNewReconciler: !1 };
function nn(e, t) {
  if (e && e.defaultProps) {
    t = ze({}, t), e = e.defaultProps;
    for (var n in e) t[n] === void 0 && (t[n] = e[n]);
    return t;
  }
  return t;
}
function qc(e, t, n, r) {
  t = e.memoizedState, n = n(r, t), n = n == null ? t : ze({}, t, n), e.memoizedState = n, e.lanes === 0 && (e.updateQueue.baseState = n);
}
var cl = { isMounted: function(e) {
  return (e = e._reactInternals) ? qr(e) === e : !1;
}, enqueueSetState: function(e, t, n) {
  e = e._reactInternals;
  var r = gt(), s = pr(e), a = Fn(r, s);
  a.payload = t, n != null && (a.callback = n), t = fr(e, a, s), t !== null && (ln(t, e, s, r), Wa(t, e, s));
}, enqueueReplaceState: function(e, t, n) {
  e = e._reactInternals;
  var r = gt(), s = pr(e), a = Fn(r, s);
  a.tag = 1, a.payload = t, n != null && (a.callback = n), t = fr(e, a, s), t !== null && (ln(t, e, s, r), Wa(t, e, s));
}, enqueueForceUpdate: function(e, t) {
  e = e._reactInternals;
  var n = gt(), r = pr(e), s = Fn(n, r);
  s.tag = 2, t != null && (s.callback = t), t = fr(e, s, r), t !== null && (ln(t, e, r, n), Wa(t, e, r));
} };
function qf(e, t, n, r, s, a, o) {
  return e = e.stateNode, typeof e.shouldComponentUpdate == "function" ? e.shouldComponentUpdate(r, a, o) : t.prototype && t.prototype.isPureReactComponent ? !Ni(n, r) || !Ni(s, a) : !0;
}
function Um(e, t, n) {
  var r = !1, s = yr, a = t.contextType;
  return typeof a == "object" && a !== null ? a = Xt(a) : (s = Lt(t) ? Hr : ft.current, r = t.contextTypes, a = (r = r != null) ? Ms(e, s) : yr), t = new t(n, a), e.memoizedState = t.state !== null && t.state !== void 0 ? t.state : null, t.updater = cl, e.stateNode = t, t._reactInternals = e, r && (e = e.stateNode, e.__reactInternalMemoizedUnmaskedChildContext = s, e.__reactInternalMemoizedMaskedChildContext = a), t;
}
function Xf(e, t, n, r) {
  e = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(n, r), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(n, r), t.state !== e && cl.enqueueReplaceState(t, t.state, null);
}
function Xc(e, t, n, r) {
  var s = e.stateNode;
  s.props = n, s.state = e.memoizedState, s.refs = {}, ad(e);
  var a = t.contextType;
  typeof a == "object" && a !== null ? s.context = Xt(a) : (a = Lt(t) ? Hr : ft.current, s.context = Ms(e, a)), s.state = e.memoizedState, a = t.getDerivedStateFromProps, typeof a == "function" && (qc(e, t, a, n), s.state = e.memoizedState), typeof t.getDerivedStateFromProps == "function" || typeof s.getSnapshotBeforeUpdate == "function" || typeof s.UNSAFE_componentWillMount != "function" && typeof s.componentWillMount != "function" || (t = s.state, typeof s.componentWillMount == "function" && s.componentWillMount(), typeof s.UNSAFE_componentWillMount == "function" && s.UNSAFE_componentWillMount(), t !== s.state && cl.enqueueReplaceState(s, s.state, null), Co(e, n, s, r), s.state = e.memoizedState), typeof s.componentDidMount == "function" && (e.flags |= 4194308);
}
function Ns(e, t) {
  try {
    var n = "", r = t;
    do
      n += Q2(r), r = r.return;
    while (r);
    var s = n;
  } catch (a) {
    s = `
Error generating stack: ` + a.message + `
` + a.stack;
  }
  return { value: e, source: t, stack: s, digest: null };
}
function Jl(e, t, n) {
  return { value: e, source: null, stack: n ?? null, digest: t ?? null };
}
function eu(e, t) {
  try {
    console.error(t.value);
  } catch (n) {
    setTimeout(function() {
      throw n;
    });
  }
}
var vx = typeof WeakMap == "function" ? WeakMap : Map;
function Gm(e, t, n) {
  n = Fn(-1, n), n.tag = 3, n.payload = { element: null };
  var r = t.value;
  return n.callback = function() {
    To || (To = !0, uu = r), eu(e, t);
  }, n;
}
function Zm(e, t, n) {
  n = Fn(-1, n), n.tag = 3;
  var r = e.type.getDerivedStateFromError;
  if (typeof r == "function") {
    var s = t.value;
    n.payload = function() {
      return r(s);
    }, n.callback = function() {
      eu(e, t);
    };
  }
  var a = e.stateNode;
  return a !== null && typeof a.componentDidCatch == "function" && (n.callback = function() {
    eu(e, t), typeof r != "function" && (hr === null ? hr = /* @__PURE__ */ new Set([this]) : hr.add(this));
    var o = t.stack;
    this.componentDidCatch(t.value, { componentStack: o !== null ? o : "" });
  }), n;
}
function eh(e, t, n) {
  var r = e.pingCache;
  if (r === null) {
    r = e.pingCache = new vx();
    var s = /* @__PURE__ */ new Set();
    r.set(t, s);
  } else s = r.get(t), s === void 0 && (s = /* @__PURE__ */ new Set(), r.set(t, s));
  s.has(n) || (s.add(n), e = Rx.bind(null, e, t, n), t.then(e, e));
}
function th(e) {
  do {
    var t;
    if ((t = e.tag === 13) && (t = e.memoizedState, t = t !== null ? t.dehydrated !== null : !0), t) return e;
    e = e.return;
  } while (e !== null);
  return null;
}
function nh(e, t, n, r, s) {
  return e.mode & 1 ? (e.flags |= 65536, e.lanes = s, e) : (e === t ? e.flags |= 65536 : (e.flags |= 128, n.flags |= 131072, n.flags &= -52805, n.tag === 1 && (n.alternate === null ? n.tag = 17 : (t = Fn(-1, 1), t.tag = 2, fr(n, t, 1))), n.lanes |= 1), e);
}
var jx = Wn.ReactCurrentOwner, Mt = !1;
function pt(e, t, n, r) {
  t.child = e === null ? jm(t, null, n, r) : Ls(t, e.child, n, r);
}
function rh(e, t, n, r, s) {
  n = n.render;
  var a = t.ref;
  return $s(t, s), r = dd(e, t, n, r, a, s), n = fd(), e !== null && !Mt ? (t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~s, Dn(e, t, s)) : (Te && n && Xu(t), t.flags |= 1, pt(e, t, r, s), t.child);
}
function sh(e, t, n, r, s) {
  if (e === null) {
    var a = n.type;
    return typeof a == "function" && !jd(a) && a.defaultProps === void 0 && n.compare === null && n.defaultProps === void 0 ? (t.tag = 15, t.type = a, Qm(e, t, a, r, s)) : (e = Qa(n.type, null, r, t, t.mode, s), e.ref = t.ref, e.return = t, t.child = e);
  }
  if (a = e.child, !(e.lanes & s)) {
    var o = a.memoizedProps;
    if (n = n.compare, n = n !== null ? n : Ni, n(o, r) && e.ref === t.ref) return Dn(e, t, s);
  }
  return t.flags |= 1, e = mr(a, r), e.ref = t.ref, e.return = t, t.child = e;
}
function Qm(e, t, n, r, s) {
  if (e !== null) {
    var a = e.memoizedProps;
    if (Ni(a, r) && e.ref === t.ref) if (Mt = !1, t.pendingProps = r = a, (e.lanes & s) !== 0) e.flags & 131072 && (Mt = !0);
    else return t.lanes = e.lanes, Dn(e, t, s);
  }
  return tu(e, t, n, r, s);
}
function Vm(e, t, n) {
  var r = t.pendingProps, s = r.children, a = e !== null ? e.memoizedState : null;
  if (r.mode === "hidden") if (!(t.mode & 1)) t.memoizedState = { baseLanes: 0, cachePool: null, transitions: null }, Le(ys, zt), zt |= n;
  else {
    if (!(n & 1073741824)) return e = a !== null ? a.baseLanes | n : n, t.lanes = t.childLanes = 1073741824, t.memoizedState = { baseLanes: e, cachePool: null, transitions: null }, t.updateQueue = null, Le(ys, zt), zt |= e, null;
    t.memoizedState = { baseLanes: 0, cachePool: null, transitions: null }, r = a !== null ? a.baseLanes : n, Le(ys, zt), zt |= r;
  }
  else a !== null ? (r = a.baseLanes | n, t.memoizedState = null) : r = n, Le(ys, zt), zt |= r;
  return pt(e, t, s, n), t.child;
}
function Ym(e, t) {
  var n = t.ref;
  (e === null && n !== null || e !== null && e.ref !== n) && (t.flags |= 512, t.flags |= 2097152);
}
function tu(e, t, n, r, s) {
  var a = Lt(n) ? Hr : ft.current;
  return a = Ms(t, a), $s(t, s), n = dd(e, t, n, r, a, s), r = fd(), e !== null && !Mt ? (t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~s, Dn(e, t, s)) : (Te && r && Xu(t), t.flags |= 1, pt(e, t, n, s), t.child);
}
function ih(e, t, n, r, s) {
  if (Lt(n)) {
    var a = !0;
    jo(t);
  } else a = !1;
  if ($s(t, s), t.stateNode === null) Ua(e, t), Um(t, n, r), Xc(t, n, r, s), r = !0;
  else if (e === null) {
    var o = t.stateNode, l = t.memoizedProps;
    o.props = l;
    var c = o.context, u = n.contextType;
    typeof u == "object" && u !== null ? u = Xt(u) : (u = Lt(n) ? Hr : ft.current, u = Ms(t, u));
    var f = n.getDerivedStateFromProps, h = typeof f == "function" || typeof o.getSnapshotBeforeUpdate == "function";
    h || typeof o.UNSAFE_componentWillReceiveProps != "function" && typeof o.componentWillReceiveProps != "function" || (l !== r || c !== u) && Xf(t, o, r, u), Xn = !1;
    var d = t.memoizedState;
    o.state = d, Co(t, r, o, s), c = t.memoizedState, l !== r || d !== c || Ct.current || Xn ? (typeof f == "function" && (qc(t, n, f, r), c = t.memoizedState), (l = Xn || qf(t, n, l, r, d, c, u)) ? (h || typeof o.UNSAFE_componentWillMount != "function" && typeof o.componentWillMount != "function" || (typeof o.componentWillMount == "function" && o.componentWillMount(), typeof o.UNSAFE_componentWillMount == "function" && o.UNSAFE_componentWillMount()), typeof o.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof o.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = r, t.memoizedState = c), o.props = r, o.state = c, o.context = u, r = l) : (typeof o.componentDidMount == "function" && (t.flags |= 4194308), r = !1);
  } else {
    o = t.stateNode, bm(e, t), l = t.memoizedProps, u = t.type === t.elementType ? l : nn(t.type, l), o.props = u, h = t.pendingProps, d = o.context, c = n.contextType, typeof c == "object" && c !== null ? c = Xt(c) : (c = Lt(n) ? Hr : ft.current, c = Ms(t, c));
    var y = n.getDerivedStateFromProps;
    (f = typeof y == "function" || typeof o.getSnapshotBeforeUpdate == "function") || typeof o.UNSAFE_componentWillReceiveProps != "function" && typeof o.componentWillReceiveProps != "function" || (l !== h || d !== c) && Xf(t, o, r, c), Xn = !1, d = t.memoizedState, o.state = d, Co(t, r, o, s);
    var g = t.memoizedState;
    l !== h || d !== g || Ct.current || Xn ? (typeof y == "function" && (qc(t, n, y, r), g = t.memoizedState), (u = Xn || qf(t, n, u, r, d, g, c) || !1) ? (f || typeof o.UNSAFE_componentWillUpdate != "function" && typeof o.componentWillUpdate != "function" || (typeof o.componentWillUpdate == "function" && o.componentWillUpdate(r, g, c), typeof o.UNSAFE_componentWillUpdate == "function" && o.UNSAFE_componentWillUpdate(r, g, c)), typeof o.componentDidUpdate == "function" && (t.flags |= 4), typeof o.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof o.componentDidUpdate != "function" || l === e.memoizedProps && d === e.memoizedState || (t.flags |= 4), typeof o.getSnapshotBeforeUpdate != "function" || l === e.memoizedProps && d === e.memoizedState || (t.flags |= 1024), t.memoizedProps = r, t.memoizedState = g), o.props = r, o.state = g, o.context = c, r = u) : (typeof o.componentDidUpdate != "function" || l === e.memoizedProps && d === e.memoizedState || (t.flags |= 4), typeof o.getSnapshotBeforeUpdate != "function" || l === e.memoizedProps && d === e.memoizedState || (t.flags |= 1024), r = !1);
  }
  return nu(e, t, n, r, a, s);
}
function nu(e, t, n, r, s, a) {
  Ym(e, t);
  var o = (t.flags & 128) !== 0;
  if (!r && !o) return s && Hf(t, n, !1), Dn(e, t, a);
  r = t.stateNode, jx.current = t;
  var l = o && typeof n.getDerivedStateFromError != "function" ? null : r.render();
  return t.flags |= 1, e !== null && o ? (t.child = Ls(t, e.child, null, a), t.child = Ls(t, null, l, a)) : pt(e, t, l, a), t.memoizedState = r.state, s && Hf(t, n, !0), t.child;
}
function Jm(e) {
  var t = e.stateNode;
  t.pendingContext ? Kf(e, t.pendingContext, t.pendingContext !== t.context) : t.context && Kf(e, t.context, !1), od(e, t.containerInfo);
}
function ah(e, t, n, r, s) {
  return Cs(), td(s), t.flags |= 256, pt(e, t, n, r), t.child;
}
var ru = { dehydrated: null, treeContext: null, retryLane: 0 };
function su(e) {
  return { baseLanes: e, cachePool: null, transitions: null };
}
function qm(e, t, n) {
  var r = t.pendingProps, s = Ie.current, a = !1, o = (t.flags & 128) !== 0, l;
  if ((l = o) || (l = e !== null && e.memoizedState === null ? !1 : (s & 2) !== 0), l ? (a = !0, t.flags &= -129) : (e === null || e.memoizedState !== null) && (s |= 1), Le(Ie, s & 1), e === null)
    return Yc(t), e = t.memoizedState, e !== null && (e = e.dehydrated, e !== null) ? (t.mode & 1 ? e.data === "$!" ? t.lanes = 8 : t.lanes = 1073741824 : t.lanes = 1, null) : (o = r.children, e = r.fallback, a ? (r = t.mode, a = t.child, o = { mode: "hidden", children: o }, !(r & 1) && a !== null ? (a.childLanes = 0, a.pendingProps = o) : a = fl(o, r, 0, null), e = Kr(e, r, n, null), a.return = t, e.return = t, a.sibling = e, t.child = a, t.child.memoizedState = su(n), t.memoizedState = ru, e) : md(t, o));
  if (s = e.memoizedState, s !== null && (l = s.dehydrated, l !== null)) return $x(e, t, o, r, l, s, n);
  if (a) {
    a = r.fallback, o = t.mode, s = e.child, l = s.sibling;
    var c = { mode: "hidden", children: r.children };
    return !(o & 1) && t.child !== s ? (r = t.child, r.childLanes = 0, r.pendingProps = c, t.deletions = null) : (r = mr(s, c), r.subtreeFlags = s.subtreeFlags & 14680064), l !== null ? a = mr(l, a) : (a = Kr(a, o, n, null), a.flags |= 2), a.return = t, r.return = t, r.sibling = a, t.child = r, r = a, a = t.child, o = e.child.memoizedState, o = o === null ? su(n) : { baseLanes: o.baseLanes | n, cachePool: null, transitions: o.transitions }, a.memoizedState = o, a.childLanes = e.childLanes & ~n, t.memoizedState = ru, r;
  }
  return a = e.child, e = a.sibling, r = mr(a, { mode: "visible", children: r.children }), !(t.mode & 1) && (r.lanes = n), r.return = t, r.sibling = null, e !== null && (n = t.deletions, n === null ? (t.deletions = [e], t.flags |= 16) : n.push(e)), t.child = r, t.memoizedState = null, r;
}
function md(e, t) {
  return t = fl({ mode: "visible", children: t }, e.mode, 0, null), t.return = e, e.child = t;
}
function ma(e, t, n, r) {
  return r !== null && td(r), Ls(t, e.child, null, n), e = md(t, t.pendingProps.children), e.flags |= 2, t.memoizedState = null, e;
}
function $x(e, t, n, r, s, a, o) {
  if (n)
    return t.flags & 256 ? (t.flags &= -257, r = Jl(Error(U(422))), ma(e, t, o, r)) : t.memoizedState !== null ? (t.child = e.child, t.flags |= 128, null) : (a = r.fallback, s = t.mode, r = fl({ mode: "visible", children: r.children }, s, 0, null), a = Kr(a, s, o, null), a.flags |= 2, r.return = t, a.return = t, r.sibling = a, t.child = r, t.mode & 1 && Ls(t, e.child, null, o), t.child.memoizedState = su(o), t.memoizedState = ru, a);
  if (!(t.mode & 1)) return ma(e, t, o, null);
  if (s.data === "$!") {
    if (r = s.nextSibling && s.nextSibling.dataset, r) var l = r.dgst;
    return r = l, a = Error(U(419)), r = Jl(a, r, void 0), ma(e, t, o, r);
  }
  if (l = (o & e.childLanes) !== 0, Mt || l) {
    if (r = qe, r !== null) {
      switch (o & -o) {
        case 4:
          s = 2;
          break;
        case 16:
          s = 8;
          break;
        case 64:
        case 128:
        case 256:
        case 512:
        case 1024:
        case 2048:
        case 4096:
        case 8192:
        case 16384:
        case 32768:
        case 65536:
        case 131072:
        case 262144:
        case 524288:
        case 1048576:
        case 2097152:
        case 4194304:
        case 8388608:
        case 16777216:
        case 33554432:
        case 67108864:
          s = 32;
          break;
        case 536870912:
          s = 268435456;
          break;
        default:
          s = 0;
      }
      s = s & (r.suspendedLanes | o) ? 0 : s, s !== 0 && s !== a.retryLane && (a.retryLane = s, _n(e, s), ln(r, e, s, -1));
    }
    return vd(), r = Jl(Error(U(421))), ma(e, t, o, r);
  }
  return s.data === "$?" ? (t.flags |= 128, t.child = e.child, t = zx.bind(null, e), s._reactRetry = t, null) : (e = a.treeContext, Bt = dr(s.nextSibling), Wt = t, Te = !0, sn = null, e !== null && (Vt[Yt++] = An, Vt[Yt++] = Tn, Vt[Yt++] = Ur, An = e.id, Tn = e.overflow, Ur = t), t = md(t, r.children), t.flags |= 4096, t);
}
function oh(e, t, n) {
  e.lanes |= t;
  var r = e.alternate;
  r !== null && (r.lanes |= t), Jc(e.return, t, n);
}
function ql(e, t, n, r, s) {
  var a = e.memoizedState;
  a === null ? e.memoizedState = { isBackwards: t, rendering: null, renderingStartTime: 0, last: r, tail: n, tailMode: s } : (a.isBackwards = t, a.rendering = null, a.renderingStartTime = 0, a.last = r, a.tail = n, a.tailMode = s);
}
function Xm(e, t, n) {
  var r = t.pendingProps, s = r.revealOrder, a = r.tail;
  if (pt(e, t, r.children, n), r = Ie.current, r & 2) r = r & 1 | 2, t.flags |= 128;
  else {
    if (e !== null && e.flags & 128) e: for (e = t.child; e !== null; ) {
      if (e.tag === 13) e.memoizedState !== null && oh(e, n, t);
      else if (e.tag === 19) oh(e, n, t);
      else if (e.child !== null) {
        e.child.return = e, e = e.child;
        continue;
      }
      if (e === t) break e;
      for (; e.sibling === null; ) {
        if (e.return === null || e.return === t) break e;
        e = e.return;
      }
      e.sibling.return = e.return, e = e.sibling;
    }
    r &= 1;
  }
  if (Le(Ie, r), !(t.mode & 1)) t.memoizedState = null;
  else switch (s) {
    case "forwards":
      for (n = t.child, s = null; n !== null; ) e = n.alternate, e !== null && Lo(e) === null && (s = n), n = n.sibling;
      n = s, n === null ? (s = t.child, t.child = null) : (s = n.sibling, n.sibling = null), ql(t, !1, s, n, a);
      break;
    case "backwards":
      for (n = null, s = t.child, t.child = null; s !== null; ) {
        if (e = s.alternate, e !== null && Lo(e) === null) {
          t.child = s;
          break;
        }
        e = s.sibling, s.sibling = n, n = s, s = e;
      }
      ql(t, !0, n, null, a);
      break;
    case "together":
      ql(t, !1, null, null, void 0);
      break;
    default:
      t.memoizedState = null;
  }
  return t.child;
}
function Ua(e, t) {
  !(t.mode & 1) && e !== null && (e.alternate = null, t.alternate = null, t.flags |= 2);
}
function Dn(e, t, n) {
  if (e !== null && (t.dependencies = e.dependencies), Zr |= t.lanes, !(n & t.childLanes)) return null;
  if (e !== null && t.child !== e.child) throw Error(U(153));
  if (t.child !== null) {
    for (e = t.child, n = mr(e, e.pendingProps), t.child = n, n.return = t; e.sibling !== null; ) e = e.sibling, n = n.sibling = mr(e, e.pendingProps), n.return = t;
    n.sibling = null;
  }
  return t.child;
}
function bx(e, t, n) {
  switch (t.tag) {
    case 3:
      Jm(t), Cs();
      break;
    case 5:
      Sm(t);
      break;
    case 1:
      Lt(t.type) && jo(t);
      break;
    case 4:
      od(t, t.stateNode.containerInfo);
      break;
    case 10:
      var r = t.type._context, s = t.memoizedProps.value;
      Le(So, r._currentValue), r._currentValue = s;
      break;
    case 13:
      if (r = t.memoizedState, r !== null)
        return r.dehydrated !== null ? (Le(Ie, Ie.current & 1), t.flags |= 128, null) : n & t.child.childLanes ? qm(e, t, n) : (Le(Ie, Ie.current & 1), e = Dn(e, t, n), e !== null ? e.sibling : null);
      Le(Ie, Ie.current & 1);
      break;
    case 19:
      if (r = (n & t.childLanes) !== 0, e.flags & 128) {
        if (r) return Xm(e, t, n);
        t.flags |= 128;
      }
      if (s = t.memoizedState, s !== null && (s.rendering = null, s.tail = null, s.lastEffect = null), Le(Ie, Ie.current), r) break;
      return null;
    case 22:
    case 23:
      return t.lanes = 0, Vm(e, t, n);
  }
  return Dn(e, t, n);
}
var e1, iu, t1, n1;
e1 = function(e, t) {
  for (var n = t.child; n !== null; ) {
    if (n.tag === 5 || n.tag === 6) e.appendChild(n.stateNode);
    else if (n.tag !== 4 && n.child !== null) {
      n.child.return = n, n = n.child;
      continue;
    }
    if (n === t) break;
    for (; n.sibling === null; ) {
      if (n.return === null || n.return === t) return;
      n = n.return;
    }
    n.sibling.return = n.return, n = n.sibling;
  }
};
iu = function() {
};
t1 = function(e, t, n, r) {
  var s = e.memoizedProps;
  if (s !== r) {
    e = t.stateNode, Ir(bn.current);
    var a = null;
    switch (n) {
      case "input":
        s = Cc(e, s), r = Cc(e, r), a = [];
        break;
      case "select":
        s = ze({}, s, { value: void 0 }), r = ze({}, r, { value: void 0 }), a = [];
        break;
      case "textarea":
        s = Nc(e, s), r = Nc(e, r), a = [];
        break;
      default:
        typeof s.onClick != "function" && typeof r.onClick == "function" && (e.onclick = wo);
    }
    Tc(n, r);
    var o;
    n = null;
    for (u in s) if (!r.hasOwnProperty(u) && s.hasOwnProperty(u) && s[u] != null) if (u === "style") {
      var l = s[u];
      for (o in l) l.hasOwnProperty(o) && (n || (n = {}), n[o] = "");
    } else u !== "dangerouslySetInnerHTML" && u !== "children" && u !== "suppressContentEditableWarning" && u !== "suppressHydrationWarning" && u !== "autoFocus" && ($i.hasOwnProperty(u) ? a || (a = []) : (a = a || []).push(u, null));
    for (u in r) {
      var c = r[u];
      if (l = s != null ? s[u] : void 0, r.hasOwnProperty(u) && c !== l && (c != null || l != null)) if (u === "style") if (l) {
        for (o in l) !l.hasOwnProperty(o) || c && c.hasOwnProperty(o) || (n || (n = {}), n[o] = "");
        for (o in c) c.hasOwnProperty(o) && l[o] !== c[o] && (n || (n = {}), n[o] = c[o]);
      } else n || (a || (a = []), a.push(
        u,
        n
      )), n = c;
      else u === "dangerouslySetInnerHTML" ? (c = c ? c.__html : void 0, l = l ? l.__html : void 0, c != null && l !== c && (a = a || []).push(u, c)) : u === "children" ? typeof c != "string" && typeof c != "number" || (a = a || []).push(u, "" + c) : u !== "suppressContentEditableWarning" && u !== "suppressHydrationWarning" && ($i.hasOwnProperty(u) ? (c != null && u === "onScroll" && Ee("scroll", e), a || l === c || (a = [])) : (a = a || []).push(u, c));
    }
    n && (a = a || []).push("style", n);
    var u = a;
    (t.updateQueue = u) && (t.flags |= 4);
  }
};
n1 = function(e, t, n, r) {
  n !== r && (t.flags |= 4);
};
function Gs(e, t) {
  if (!Te) switch (e.tailMode) {
    case "hidden":
      t = e.tail;
      for (var n = null; t !== null; ) t.alternate !== null && (n = t), t = t.sibling;
      n === null ? e.tail = null : n.sibling = null;
      break;
    case "collapsed":
      n = e.tail;
      for (var r = null; n !== null; ) n.alternate !== null && (r = n), n = n.sibling;
      r === null ? t || e.tail === null ? e.tail = null : e.tail.sibling = null : r.sibling = null;
  }
}
function lt(e) {
  var t = e.alternate !== null && e.alternate.child === e.child, n = 0, r = 0;
  if (t) for (var s = e.child; s !== null; ) n |= s.lanes | s.childLanes, r |= s.subtreeFlags & 14680064, r |= s.flags & 14680064, s.return = e, s = s.sibling;
  else for (s = e.child; s !== null; ) n |= s.lanes | s.childLanes, r |= s.subtreeFlags, r |= s.flags, s.return = e, s = s.sibling;
  return e.subtreeFlags |= r, e.childLanes = n, t;
}
function Sx(e, t, n) {
  var r = t.pendingProps;
  switch (ed(t), t.tag) {
    case 2:
    case 16:
    case 15:
    case 0:
    case 11:
    case 7:
    case 8:
    case 12:
    case 9:
    case 14:
      return lt(t), null;
    case 1:
      return Lt(t.type) && vo(), lt(t), null;
    case 3:
      return r = t.stateNode, Es(), Ae(Ct), Ae(ft), cd(), r.pendingContext && (r.context = r.pendingContext, r.pendingContext = null), (e === null || e.child === null) && (ha(t) ? t.flags |= 4 : e === null || e.memoizedState.isDehydrated && !(t.flags & 256) || (t.flags |= 1024, sn !== null && (hu(sn), sn = null))), iu(e, t), lt(t), null;
    case 5:
      ld(t);
      var s = Ir(Ri.current);
      if (n = t.type, e !== null && t.stateNode != null) t1(e, t, n, r, s), e.ref !== t.ref && (t.flags |= 512, t.flags |= 2097152);
      else {
        if (!r) {
          if (t.stateNode === null) throw Error(U(166));
          return lt(t), null;
        }
        if (e = Ir(bn.current), ha(t)) {
          r = t.stateNode, n = t.type;
          var a = t.memoizedProps;
          switch (r[wn] = t, r[Fi] = a, e = (t.mode & 1) !== 0, n) {
            case "dialog":
              Ee("cancel", r), Ee("close", r);
              break;
            case "iframe":
            case "object":
            case "embed":
              Ee("load", r);
              break;
            case "video":
            case "audio":
              for (s = 0; s < ri.length; s++) Ee(ri[s], r);
              break;
            case "source":
              Ee("error", r);
              break;
            case "img":
            case "image":
            case "link":
              Ee(
                "error",
                r
              ), Ee("load", r);
              break;
            case "details":
              Ee("toggle", r);
              break;
            case "input":
              gf(r, a), Ee("invalid", r);
              break;
            case "select":
              r._wrapperState = { wasMultiple: !!a.multiple }, Ee("invalid", r);
              break;
            case "textarea":
              xf(r, a), Ee("invalid", r);
          }
          Tc(n, a), s = null;
          for (var o in a) if (a.hasOwnProperty(o)) {
            var l = a[o];
            o === "children" ? typeof l == "string" ? r.textContent !== l && (a.suppressHydrationWarning !== !0 && fa(r.textContent, l, e), s = ["children", l]) : typeof l == "number" && r.textContent !== "" + l && (a.suppressHydrationWarning !== !0 && fa(
              r.textContent,
              l,
              e
            ), s = ["children", "" + l]) : $i.hasOwnProperty(o) && l != null && o === "onScroll" && Ee("scroll", r);
          }
          switch (n) {
            case "input":
              sa(r), yf(r, a, !0);
              break;
            case "textarea":
              sa(r), kf(r);
              break;
            case "select":
            case "option":
              break;
            default:
              typeof a.onClick == "function" && (r.onclick = wo);
          }
          r = s, t.updateQueue = r, r !== null && (t.flags |= 4);
        } else {
          o = s.nodeType === 9 ? s : s.ownerDocument, e === "http://www.w3.org/1999/xhtml" && (e = N0(n)), e === "http://www.w3.org/1999/xhtml" ? n === "script" ? (e = o.createElement("div"), e.innerHTML = "<script><\/script>", e = e.removeChild(e.firstChild)) : typeof r.is == "string" ? e = o.createElement(n, { is: r.is }) : (e = o.createElement(n), n === "select" && (o = e, r.multiple ? o.multiple = !0 : r.size && (o.size = r.size))) : e = o.createElementNS(e, n), e[wn] = t, e[Fi] = r, e1(e, t, !1, !1), t.stateNode = e;
          e: {
            switch (o = Fc(n, r), n) {
              case "dialog":
                Ee("cancel", e), Ee("close", e), s = r;
                break;
              case "iframe":
              case "object":
              case "embed":
                Ee("load", e), s = r;
                break;
              case "video":
              case "audio":
                for (s = 0; s < ri.length; s++) Ee(ri[s], e);
                s = r;
                break;
              case "source":
                Ee("error", e), s = r;
                break;
              case "img":
              case "image":
              case "link":
                Ee(
                  "error",
                  e
                ), Ee("load", e), s = r;
                break;
              case "details":
                Ee("toggle", e), s = r;
                break;
              case "input":
                gf(e, r), s = Cc(e, r), Ee("invalid", e);
                break;
              case "option":
                s = r;
                break;
              case "select":
                e._wrapperState = { wasMultiple: !!r.multiple }, s = ze({}, r, { value: void 0 }), Ee("invalid", e);
                break;
              case "textarea":
                xf(e, r), s = Nc(e, r), Ee("invalid", e);
                break;
              default:
                s = r;
            }
            Tc(n, s), l = s;
            for (a in l) if (l.hasOwnProperty(a)) {
              var c = l[a];
              a === "style" ? F0(e, c) : a === "dangerouslySetInnerHTML" ? (c = c ? c.__html : void 0, c != null && A0(e, c)) : a === "children" ? typeof c == "string" ? (n !== "textarea" || c !== "") && bi(e, c) : typeof c == "number" && bi(e, "" + c) : a !== "suppressContentEditableWarning" && a !== "suppressHydrationWarning" && a !== "autoFocus" && ($i.hasOwnProperty(a) ? c != null && a === "onScroll" && Ee("scroll", e) : c != null && Pu(e, a, c, o));
            }
            switch (n) {
              case "input":
                sa(e), yf(e, r, !1);
                break;
              case "textarea":
                sa(e), kf(e);
                break;
              case "option":
                r.value != null && e.setAttribute("value", "" + gr(r.value));
                break;
              case "select":
                e.multiple = !!r.multiple, a = r.value, a != null ? ks(e, !!r.multiple, a, !1) : r.defaultValue != null && ks(
                  e,
                  !!r.multiple,
                  r.defaultValue,
                  !0
                );
                break;
              default:
                typeof s.onClick == "function" && (e.onclick = wo);
            }
            switch (n) {
              case "button":
              case "input":
              case "select":
              case "textarea":
                r = !!r.autoFocus;
                break e;
              case "img":
                r = !0;
                break e;
              default:
                r = !1;
            }
          }
          r && (t.flags |= 4);
        }
        t.ref !== null && (t.flags |= 512, t.flags |= 2097152);
      }
      return lt(t), null;
    case 6:
      if (e && t.stateNode != null) n1(e, t, e.memoizedProps, r);
      else {
        if (typeof r != "string" && t.stateNode === null) throw Error(U(166));
        if (n = Ir(Ri.current), Ir(bn.current), ha(t)) {
          if (r = t.stateNode, n = t.memoizedProps, r[wn] = t, (a = r.nodeValue !== n) && (e = Wt, e !== null)) switch (e.tag) {
            case 3:
              fa(r.nodeValue, n, (e.mode & 1) !== 0);
              break;
            case 5:
              e.memoizedProps.suppressHydrationWarning !== !0 && fa(r.nodeValue, n, (e.mode & 1) !== 0);
          }
          a && (t.flags |= 4);
        } else r = (n.nodeType === 9 ? n : n.ownerDocument).createTextNode(r), r[wn] = t, t.stateNode = r;
      }
      return lt(t), null;
    case 13:
      if (Ae(Ie), r = t.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
        if (Te && Bt !== null && t.mode & 1 && !(t.flags & 128)) wm(), Cs(), t.flags |= 98560, a = !1;
        else if (a = ha(t), r !== null && r.dehydrated !== null) {
          if (e === null) {
            if (!a) throw Error(U(318));
            if (a = t.memoizedState, a = a !== null ? a.dehydrated : null, !a) throw Error(U(317));
            a[wn] = t;
          } else Cs(), !(t.flags & 128) && (t.memoizedState = null), t.flags |= 4;
          lt(t), a = !1;
        } else sn !== null && (hu(sn), sn = null), a = !0;
        if (!a) return t.flags & 65536 ? t : null;
      }
      return t.flags & 128 ? (t.lanes = n, t) : (r = r !== null, r !== (e !== null && e.memoizedState !== null) && r && (t.child.flags |= 8192, t.mode & 1 && (e === null || Ie.current & 1 ? Ze === 0 && (Ze = 3) : vd())), t.updateQueue !== null && (t.flags |= 4), lt(t), null);
    case 4:
      return Es(), iu(e, t), e === null && Ai(t.stateNode.containerInfo), lt(t), null;
    case 10:
      return sd(t.type._context), lt(t), null;
    case 17:
      return Lt(t.type) && vo(), lt(t), null;
    case 19:
      if (Ae(Ie), a = t.memoizedState, a === null) return lt(t), null;
      if (r = (t.flags & 128) !== 0, o = a.rendering, o === null) if (r) Gs(a, !1);
      else {
        if (Ze !== 0 || e !== null && e.flags & 128) for (e = t.child; e !== null; ) {
          if (o = Lo(e), o !== null) {
            for (t.flags |= 128, Gs(a, !1), r = o.updateQueue, r !== null && (t.updateQueue = r, t.flags |= 4), t.subtreeFlags = 0, r = n, n = t.child; n !== null; ) a = n, e = r, a.flags &= 14680066, o = a.alternate, o === null ? (a.childLanes = 0, a.lanes = e, a.child = null, a.subtreeFlags = 0, a.memoizedProps = null, a.memoizedState = null, a.updateQueue = null, a.dependencies = null, a.stateNode = null) : (a.childLanes = o.childLanes, a.lanes = o.lanes, a.child = o.child, a.subtreeFlags = 0, a.deletions = null, a.memoizedProps = o.memoizedProps, a.memoizedState = o.memoizedState, a.updateQueue = o.updateQueue, a.type = o.type, e = o.dependencies, a.dependencies = e === null ? null : { lanes: e.lanes, firstContext: e.firstContext }), n = n.sibling;
            return Le(Ie, Ie.current & 1 | 2), t.child;
          }
          e = e.sibling;
        }
        a.tail !== null && Pe() > As && (t.flags |= 128, r = !0, Gs(a, !1), t.lanes = 4194304);
      }
      else {
        if (!r) if (e = Lo(o), e !== null) {
          if (t.flags |= 128, r = !0, n = e.updateQueue, n !== null && (t.updateQueue = n, t.flags |= 4), Gs(a, !0), a.tail === null && a.tailMode === "hidden" && !o.alternate && !Te) return lt(t), null;
        } else 2 * Pe() - a.renderingStartTime > As && n !== 1073741824 && (t.flags |= 128, r = !0, Gs(a, !1), t.lanes = 4194304);
        a.isBackwards ? (o.sibling = t.child, t.child = o) : (n = a.last, n !== null ? n.sibling = o : t.child = o, a.last = o);
      }
      return a.tail !== null ? (t = a.tail, a.rendering = t, a.tail = t.sibling, a.renderingStartTime = Pe(), t.sibling = null, n = Ie.current, Le(Ie, r ? n & 1 | 2 : n & 1), t) : (lt(t), null);
    case 22:
    case 23:
      return wd(), r = t.memoizedState !== null, e !== null && e.memoizedState !== null !== r && (t.flags |= 8192), r && t.mode & 1 ? zt & 1073741824 && (lt(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : lt(t), null;
    case 24:
      return null;
    case 25:
      return null;
  }
  throw Error(U(156, t.tag));
}
function Mx(e, t) {
  switch (ed(t), t.tag) {
    case 1:
      return Lt(t.type) && vo(), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
    case 3:
      return Es(), Ae(Ct), Ae(ft), cd(), e = t.flags, e & 65536 && !(e & 128) ? (t.flags = e & -65537 | 128, t) : null;
    case 5:
      return ld(t), null;
    case 13:
      if (Ae(Ie), e = t.memoizedState, e !== null && e.dehydrated !== null) {
        if (t.alternate === null) throw Error(U(340));
        Cs();
      }
      return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
    case 19:
      return Ae(Ie), null;
    case 4:
      return Es(), null;
    case 10:
      return sd(t.type._context), null;
    case 22:
    case 23:
      return wd(), null;
    case 24:
      return null;
    default:
      return null;
  }
}
var ga = !1, dt = !1, Cx = typeof WeakSet == "function" ? WeakSet : Set, Y = null;
function gs(e, t) {
  var n = e.ref;
  if (n !== null) if (typeof n == "function") try {
    n(null);
  } catch (r) {
    _e(e, t, r);
  }
  else n.current = null;
}
function au(e, t, n) {
  try {
    n();
  } catch (r) {
    _e(e, t, r);
  }
}
var lh = !1;
function Lx(e, t) {
  if (Kc = yo, e = om(), qu(e)) {
    if ("selectionStart" in e) var n = { start: e.selectionStart, end: e.selectionEnd };
    else e: {
      n = (n = e.ownerDocument) && n.defaultView || window;
      var r = n.getSelection && n.getSelection();
      if (r && r.rangeCount !== 0) {
        n = r.anchorNode;
        var s = r.anchorOffset, a = r.focusNode;
        r = r.focusOffset;
        try {
          n.nodeType, a.nodeType;
        } catch {
          n = null;
          break e;
        }
        var o = 0, l = -1, c = -1, u = 0, f = 0, h = e, d = null;
        t: for (; ; ) {
          for (var y; h !== n || s !== 0 && h.nodeType !== 3 || (l = o + s), h !== a || r !== 0 && h.nodeType !== 3 || (c = o + r), h.nodeType === 3 && (o += h.nodeValue.length), (y = h.firstChild) !== null; )
            d = h, h = y;
          for (; ; ) {
            if (h === e) break t;
            if (d === n && ++u === s && (l = o), d === a && ++f === r && (c = o), (y = h.nextSibling) !== null) break;
            h = d, d = h.parentNode;
          }
          h = y;
        }
        n = l === -1 || c === -1 ? null : { start: l, end: c };
      } else n = null;
    }
    n = n || { start: 0, end: 0 };
  } else n = null;
  for (Hc = { focusedElem: e, selectionRange: n }, yo = !1, Y = t; Y !== null; ) if (t = Y, e = t.child, (t.subtreeFlags & 1028) !== 0 && e !== null) e.return = t, Y = e;
  else for (; Y !== null; ) {
    t = Y;
    try {
      var g = t.alternate;
      if (t.flags & 1024) switch (t.tag) {
        case 0:
        case 11:
        case 15:
          break;
        case 1:
          if (g !== null) {
            var k = g.memoizedProps, b = g.memoizedState, p = t.stateNode, m = p.getSnapshotBeforeUpdate(t.elementType === t.type ? k : nn(t.type, k), b);
            p.__reactInternalSnapshotBeforeUpdate = m;
          }
          break;
        case 3:
          var w = t.stateNode.containerInfo;
          w.nodeType === 1 ? w.textContent = "" : w.nodeType === 9 && w.documentElement && w.removeChild(w.documentElement);
          break;
        case 5:
        case 6:
        case 4:
        case 17:
          break;
        default:
          throw Error(U(163));
      }
    } catch (S) {
      _e(t, t.return, S);
    }
    if (e = t.sibling, e !== null) {
      e.return = t.return, Y = e;
      break;
    }
    Y = t.return;
  }
  return g = lh, lh = !1, g;
}
function mi(e, t, n) {
  var r = t.updateQueue;
  if (r = r !== null ? r.lastEffect : null, r !== null) {
    var s = r = r.next;
    do {
      if ((s.tag & e) === e) {
        var a = s.destroy;
        s.destroy = void 0, a !== void 0 && au(t, n, a);
      }
      s = s.next;
    } while (s !== r);
  }
}
function ul(e, t) {
  if (t = t.updateQueue, t = t !== null ? t.lastEffect : null, t !== null) {
    var n = t = t.next;
    do {
      if ((n.tag & e) === e) {
        var r = n.create;
        n.destroy = r();
      }
      n = n.next;
    } while (n !== t);
  }
}
function ou(e) {
  var t = e.ref;
  if (t !== null) {
    var n = e.stateNode;
    switch (e.tag) {
      case 5:
        e = n;
        break;
      default:
        e = n;
    }
    typeof t == "function" ? t(e) : t.current = e;
  }
}
function r1(e) {
  var t = e.alternate;
  t !== null && (e.alternate = null, r1(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode, t !== null && (delete t[wn], delete t[Fi], delete t[Zc], delete t[ux], delete t[dx])), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
}
function s1(e) {
  return e.tag === 5 || e.tag === 3 || e.tag === 4;
}
function ch(e) {
  e: for (; ; ) {
    for (; e.sibling === null; ) {
      if (e.return === null || s1(e.return)) return null;
      e = e.return;
    }
    for (e.sibling.return = e.return, e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18; ) {
      if (e.flags & 2 || e.child === null || e.tag === 4) continue e;
      e.child.return = e, e = e.child;
    }
    if (!(e.flags & 2)) return e.stateNode;
  }
}
function lu(e, t, n) {
  var r = e.tag;
  if (r === 5 || r === 6) e = e.stateNode, t ? n.nodeType === 8 ? n.parentNode.insertBefore(e, t) : n.insertBefore(e, t) : (n.nodeType === 8 ? (t = n.parentNode, t.insertBefore(e, n)) : (t = n, t.appendChild(e)), n = n._reactRootContainer, n != null || t.onclick !== null || (t.onclick = wo));
  else if (r !== 4 && (e = e.child, e !== null)) for (lu(e, t, n), e = e.sibling; e !== null; ) lu(e, t, n), e = e.sibling;
}
function cu(e, t, n) {
  var r = e.tag;
  if (r === 5 || r === 6) e = e.stateNode, t ? n.insertBefore(e, t) : n.appendChild(e);
  else if (r !== 4 && (e = e.child, e !== null)) for (cu(e, t, n), e = e.sibling; e !== null; ) cu(e, t, n), e = e.sibling;
}
var tt = null, rn = !1;
function Un(e, t, n) {
  for (n = n.child; n !== null; ) i1(e, t, n), n = n.sibling;
}
function i1(e, t, n) {
  if ($n && typeof $n.onCommitFiberUnmount == "function") try {
    $n.onCommitFiberUnmount(nl, n);
  } catch {
  }
  switch (n.tag) {
    case 5:
      dt || gs(n, t);
    case 6:
      var r = tt, s = rn;
      tt = null, Un(e, t, n), tt = r, rn = s, tt !== null && (rn ? (e = tt, n = n.stateNode, e.nodeType === 8 ? e.parentNode.removeChild(n) : e.removeChild(n)) : tt.removeChild(n.stateNode));
      break;
    case 18:
      tt !== null && (rn ? (e = tt, n = n.stateNode, e.nodeType === 8 ? Ul(e.parentNode, n) : e.nodeType === 1 && Ul(e, n), Li(e)) : Ul(tt, n.stateNode));
      break;
    case 4:
      r = tt, s = rn, tt = n.stateNode.containerInfo, rn = !0, Un(e, t, n), tt = r, rn = s;
      break;
    case 0:
    case 11:
    case 14:
    case 15:
      if (!dt && (r = n.updateQueue, r !== null && (r = r.lastEffect, r !== null))) {
        s = r = r.next;
        do {
          var a = s, o = a.destroy;
          a = a.tag, o !== void 0 && (a & 2 || a & 4) && au(n, t, o), s = s.next;
        } while (s !== r);
      }
      Un(e, t, n);
      break;
    case 1:
      if (!dt && (gs(n, t), r = n.stateNode, typeof r.componentWillUnmount == "function")) try {
        r.props = n.memoizedProps, r.state = n.memoizedState, r.componentWillUnmount();
      } catch (l) {
        _e(n, t, l);
      }
      Un(e, t, n);
      break;
    case 21:
      Un(e, t, n);
      break;
    case 22:
      n.mode & 1 ? (dt = (r = dt) || n.memoizedState !== null, Un(e, t, n), dt = r) : Un(e, t, n);
      break;
    default:
      Un(e, t, n);
  }
}
function uh(e) {
  var t = e.updateQueue;
  if (t !== null) {
    e.updateQueue = null;
    var n = e.stateNode;
    n === null && (n = e.stateNode = new Cx()), t.forEach(function(r) {
      var s = _x.bind(null, e, r);
      n.has(r) || (n.add(r), r.then(s, s));
    });
  }
}
function tn(e, t) {
  var n = t.deletions;
  if (n !== null) for (var r = 0; r < n.length; r++) {
    var s = n[r];
    try {
      var a = e, o = t, l = o;
      e: for (; l !== null; ) {
        switch (l.tag) {
          case 5:
            tt = l.stateNode, rn = !1;
            break e;
          case 3:
            tt = l.stateNode.containerInfo, rn = !0;
            break e;
          case 4:
            tt = l.stateNode.containerInfo, rn = !0;
            break e;
        }
        l = l.return;
      }
      if (tt === null) throw Error(U(160));
      i1(a, o, s), tt = null, rn = !1;
      var c = s.alternate;
      c !== null && (c.return = null), s.return = null;
    } catch (u) {
      _e(s, t, u);
    }
  }
  if (t.subtreeFlags & 12854) for (t = t.child; t !== null; ) a1(t, e), t = t.sibling;
}
function a1(e, t) {
  var n = e.alternate, r = e.flags;
  switch (e.tag) {
    case 0:
    case 11:
    case 14:
    case 15:
      if (tn(t, e), dn(e), r & 4) {
        try {
          mi(3, e, e.return), ul(3, e);
        } catch (k) {
          _e(e, e.return, k);
        }
        try {
          mi(5, e, e.return);
        } catch (k) {
          _e(e, e.return, k);
        }
      }
      break;
    case 1:
      tn(t, e), dn(e), r & 512 && n !== null && gs(n, n.return);
      break;
    case 5:
      if (tn(t, e), dn(e), r & 512 && n !== null && gs(n, n.return), e.flags & 32) {
        var s = e.stateNode;
        try {
          bi(s, "");
        } catch (k) {
          _e(e, e.return, k);
        }
      }
      if (r & 4 && (s = e.stateNode, s != null)) {
        var a = e.memoizedProps, o = n !== null ? n.memoizedProps : a, l = e.type, c = e.updateQueue;
        if (e.updateQueue = null, c !== null) try {
          l === "input" && a.type === "radio" && a.name != null && L0(s, a), Fc(l, o);
          var u = Fc(l, a);
          for (o = 0; o < c.length; o += 2) {
            var f = c[o], h = c[o + 1];
            f === "style" ? F0(s, h) : f === "dangerouslySetInnerHTML" ? A0(s, h) : f === "children" ? bi(s, h) : Pu(s, f, h, u);
          }
          switch (l) {
            case "input":
              Lc(s, a);
              break;
            case "textarea":
              E0(s, a);
              break;
            case "select":
              var d = s._wrapperState.wasMultiple;
              s._wrapperState.wasMultiple = !!a.multiple;
              var y = a.value;
              y != null ? ks(s, !!a.multiple, y, !1) : d !== !!a.multiple && (a.defaultValue != null ? ks(
                s,
                !!a.multiple,
                a.defaultValue,
                !0
              ) : ks(s, !!a.multiple, a.multiple ? [] : "", !1));
          }
          s[Fi] = a;
        } catch (k) {
          _e(e, e.return, k);
        }
      }
      break;
    case 6:
      if (tn(t, e), dn(e), r & 4) {
        if (e.stateNode === null) throw Error(U(162));
        s = e.stateNode, a = e.memoizedProps;
        try {
          s.nodeValue = a;
        } catch (k) {
          _e(e, e.return, k);
        }
      }
      break;
    case 3:
      if (tn(t, e), dn(e), r & 4 && n !== null && n.memoizedState.isDehydrated) try {
        Li(t.containerInfo);
      } catch (k) {
        _e(e, e.return, k);
      }
      break;
    case 4:
      tn(t, e), dn(e);
      break;
    case 13:
      tn(t, e), dn(e), s = e.child, s.flags & 8192 && (a = s.memoizedState !== null, s.stateNode.isHidden = a, !a || s.alternate !== null && s.alternate.memoizedState !== null || (xd = Pe())), r & 4 && uh(e);
      break;
    case 22:
      if (f = n !== null && n.memoizedState !== null, e.mode & 1 ? (dt = (u = dt) || f, tn(t, e), dt = u) : tn(t, e), dn(e), r & 8192) {
        if (u = e.memoizedState !== null, (e.stateNode.isHidden = u) && !f && e.mode & 1) for (Y = e, f = e.child; f !== null; ) {
          for (h = Y = f; Y !== null; ) {
            switch (d = Y, y = d.child, d.tag) {
              case 0:
              case 11:
              case 14:
              case 15:
                mi(4, d, d.return);
                break;
              case 1:
                gs(d, d.return);
                var g = d.stateNode;
                if (typeof g.componentWillUnmount == "function") {
                  r = d, n = d.return;
                  try {
                    t = r, g.props = t.memoizedProps, g.state = t.memoizedState, g.componentWillUnmount();
                  } catch (k) {
                    _e(r, n, k);
                  }
                }
                break;
              case 5:
                gs(d, d.return);
                break;
              case 22:
                if (d.memoizedState !== null) {
                  fh(h);
                  continue;
                }
            }
            y !== null ? (y.return = d, Y = y) : fh(h);
          }
          f = f.sibling;
        }
        e: for (f = null, h = e; ; ) {
          if (h.tag === 5) {
            if (f === null) {
              f = h;
              try {
                s = h.stateNode, u ? (a = s.style, typeof a.setProperty == "function" ? a.setProperty("display", "none", "important") : a.display = "none") : (l = h.stateNode, c = h.memoizedProps.style, o = c != null && c.hasOwnProperty("display") ? c.display : null, l.style.display = T0("display", o));
              } catch (k) {
                _e(e, e.return, k);
              }
            }
          } else if (h.tag === 6) {
            if (f === null) try {
              h.stateNode.nodeValue = u ? "" : h.memoizedProps;
            } catch (k) {
              _e(e, e.return, k);
            }
          } else if ((h.tag !== 22 && h.tag !== 23 || h.memoizedState === null || h === e) && h.child !== null) {
            h.child.return = h, h = h.child;
            continue;
          }
          if (h === e) break e;
          for (; h.sibling === null; ) {
            if (h.return === null || h.return === e) break e;
            f === h && (f = null), h = h.return;
          }
          f === h && (f = null), h.sibling.return = h.return, h = h.sibling;
        }
      }
      break;
    case 19:
      tn(t, e), dn(e), r & 4 && uh(e);
      break;
    case 21:
      break;
    default:
      tn(
        t,
        e
      ), dn(e);
  }
}
function dn(e) {
  var t = e.flags;
  if (t & 2) {
    try {
      e: {
        for (var n = e.return; n !== null; ) {
          if (s1(n)) {
            var r = n;
            break e;
          }
          n = n.return;
        }
        throw Error(U(160));
      }
      switch (r.tag) {
        case 5:
          var s = r.stateNode;
          r.flags & 32 && (bi(s, ""), r.flags &= -33);
          var a = ch(e);
          cu(e, a, s);
          break;
        case 3:
        case 4:
          var o = r.stateNode.containerInfo, l = ch(e);
          lu(e, l, o);
          break;
        default:
          throw Error(U(161));
      }
    } catch (c) {
      _e(e, e.return, c);
    }
    e.flags &= -3;
  }
  t & 4096 && (e.flags &= -4097);
}
function Ex(e, t, n) {
  Y = e, o1(e);
}
function o1(e, t, n) {
  for (var r = (e.mode & 1) !== 0; Y !== null; ) {
    var s = Y, a = s.child;
    if (s.tag === 22 && r) {
      var o = s.memoizedState !== null || ga;
      if (!o) {
        var l = s.alternate, c = l !== null && l.memoizedState !== null || dt;
        l = ga;
        var u = dt;
        if (ga = o, (dt = c) && !u) for (Y = s; Y !== null; ) o = Y, c = o.child, o.tag === 22 && o.memoizedState !== null ? hh(s) : c !== null ? (c.return = o, Y = c) : hh(s);
        for (; a !== null; ) Y = a, o1(a), a = a.sibling;
        Y = s, ga = l, dt = u;
      }
      dh(e);
    } else s.subtreeFlags & 8772 && a !== null ? (a.return = s, Y = a) : dh(e);
  }
}
function dh(e) {
  for (; Y !== null; ) {
    var t = Y;
    if (t.flags & 8772) {
      var n = t.alternate;
      try {
        if (t.flags & 8772) switch (t.tag) {
          case 0:
          case 11:
          case 15:
            dt || ul(5, t);
            break;
          case 1:
            var r = t.stateNode;
            if (t.flags & 4 && !dt) if (n === null) r.componentDidMount();
            else {
              var s = t.elementType === t.type ? n.memoizedProps : nn(t.type, n.memoizedProps);
              r.componentDidUpdate(s, n.memoizedState, r.__reactInternalSnapshotBeforeUpdate);
            }
            var a = t.updateQueue;
            a !== null && Vf(t, a, r);
            break;
          case 3:
            var o = t.updateQueue;
            if (o !== null) {
              if (n = null, t.child !== null) switch (t.child.tag) {
                case 5:
                  n = t.child.stateNode;
                  break;
                case 1:
                  n = t.child.stateNode;
              }
              Vf(t, o, n);
            }
            break;
          case 5:
            var l = t.stateNode;
            if (n === null && t.flags & 4) {
              n = l;
              var c = t.memoizedProps;
              switch (t.type) {
                case "button":
                case "input":
                case "select":
                case "textarea":
                  c.autoFocus && n.focus();
                  break;
                case "img":
                  c.src && (n.src = c.src);
              }
            }
            break;
          case 6:
            break;
          case 4:
            break;
          case 12:
            break;
          case 13:
            if (t.memoizedState === null) {
              var u = t.alternate;
              if (u !== null) {
                var f = u.memoizedState;
                if (f !== null) {
                  var h = f.dehydrated;
                  h !== null && Li(h);
                }
              }
            }
            break;
          case 19:
          case 17:
          case 21:
          case 22:
          case 23:
          case 25:
            break;
          default:
            throw Error(U(163));
        }
        dt || t.flags & 512 && ou(t);
      } catch (d) {
        _e(t, t.return, d);
      }
    }
    if (t === e) {
      Y = null;
      break;
    }
    if (n = t.sibling, n !== null) {
      n.return = t.return, Y = n;
      break;
    }
    Y = t.return;
  }
}
function fh(e) {
  for (; Y !== null; ) {
    var t = Y;
    if (t === e) {
      Y = null;
      break;
    }
    var n = t.sibling;
    if (n !== null) {
      n.return = t.return, Y = n;
      break;
    }
    Y = t.return;
  }
}
function hh(e) {
  for (; Y !== null; ) {
    var t = Y;
    try {
      switch (t.tag) {
        case 0:
        case 11:
        case 15:
          var n = t.return;
          try {
            ul(4, t);
          } catch (c) {
            _e(t, n, c);
          }
          break;
        case 1:
          var r = t.stateNode;
          if (typeof r.componentDidMount == "function") {
            var s = t.return;
            try {
              r.componentDidMount();
            } catch (c) {
              _e(t, s, c);
            }
          }
          var a = t.return;
          try {
            ou(t);
          } catch (c) {
            _e(t, a, c);
          }
          break;
        case 5:
          var o = t.return;
          try {
            ou(t);
          } catch (c) {
            _e(t, o, c);
          }
      }
    } catch (c) {
      _e(t, t.return, c);
    }
    if (t === e) {
      Y = null;
      break;
    }
    var l = t.sibling;
    if (l !== null) {
      l.return = t.return, Y = l;
      break;
    }
    Y = t.return;
  }
}
var Nx = Math.ceil, Ao = Wn.ReactCurrentDispatcher, gd = Wn.ReactCurrentOwner, qt = Wn.ReactCurrentBatchConfig, we = 0, qe = null, He = null, rt = 0, zt = 0, ys = kr(0), Ze = 0, Pi = null, Zr = 0, dl = 0, yd = 0, gi = null, St = null, xd = 0, As = 1 / 0, Ln = null, To = !1, uu = null, hr = null, ya = !1, ir = null, Fo = 0, yi = 0, du = null, Ga = -1, Za = 0;
function gt() {
  return we & 6 ? Pe() : Ga !== -1 ? Ga : Ga = Pe();
}
function pr(e) {
  return e.mode & 1 ? we & 2 && rt !== 0 ? rt & -rt : hx.transition !== null ? (Za === 0 && (Za = U0()), Za) : (e = Se, e !== 0 || (e = window.event, e = e === void 0 ? 16 : q0(e.type)), e) : 1;
}
function ln(e, t, n, r) {
  if (50 < yi) throw yi = 0, du = null, Error(U(185));
  Zi(e, n, r), (!(we & 2) || e !== qe) && (e === qe && (!(we & 2) && (dl |= n), Ze === 4 && nr(e, rt)), Et(e, r), n === 1 && we === 0 && !(t.mode & 1) && (As = Pe() + 500, ol && wr()));
}
function Et(e, t) {
  var n = e.callbackNode;
  hy(e, t);
  var r = go(e, e === qe ? rt : 0);
  if (r === 0) n !== null && jf(n), e.callbackNode = null, e.callbackPriority = 0;
  else if (t = r & -r, e.callbackPriority !== t) {
    if (n != null && jf(n), t === 1) e.tag === 0 ? fx(ph.bind(null, e)) : ym(ph.bind(null, e)), lx(function() {
      !(we & 6) && wr();
    }), n = null;
    else {
      switch (G0(r)) {
        case 1:
          n = Hu;
          break;
        case 4:
          n = K0;
          break;
        case 16:
          n = mo;
          break;
        case 536870912:
          n = H0;
          break;
        default:
          n = mo;
      }
      n = m1(n, l1.bind(null, e));
    }
    e.callbackPriority = t, e.callbackNode = n;
  }
}
function l1(e, t) {
  if (Ga = -1, Za = 0, we & 6) throw Error(U(327));
  var n = e.callbackNode;
  if (bs() && e.callbackNode !== n) return null;
  var r = go(e, e === qe ? rt : 0);
  if (r === 0) return null;
  if (r & 30 || r & e.expiredLanes || t) t = Io(e, r);
  else {
    t = r;
    var s = we;
    we |= 2;
    var a = u1();
    (qe !== e || rt !== t) && (Ln = null, As = Pe() + 500, Wr(e, t));
    do
      try {
        Fx();
        break;
      } catch (l) {
        c1(e, l);
      }
    while (!0);
    rd(), Ao.current = a, we = s, He !== null ? t = 0 : (qe = null, rt = 0, t = Ze);
  }
  if (t !== 0) {
    if (t === 2 && (s = Dc(e), s !== 0 && (r = s, t = fu(e, s))), t === 1) throw n = Pi, Wr(e, 0), nr(e, r), Et(e, Pe()), n;
    if (t === 6) nr(e, r);
    else {
      if (s = e.current.alternate, !(r & 30) && !Ax(s) && (t = Io(e, r), t === 2 && (a = Dc(e), a !== 0 && (r = a, t = fu(e, a))), t === 1)) throw n = Pi, Wr(e, 0), nr(e, r), Et(e, Pe()), n;
      switch (e.finishedWork = s, e.finishedLanes = r, t) {
        case 0:
        case 1:
          throw Error(U(345));
        case 2:
          br(e, St, Ln);
          break;
        case 3:
          if (nr(e, r), (r & 130023424) === r && (t = xd + 500 - Pe(), 10 < t)) {
            if (go(e, 0) !== 0) break;
            if (s = e.suspendedLanes, (s & r) !== r) {
              gt(), e.pingedLanes |= e.suspendedLanes & s;
              break;
            }
            e.timeoutHandle = Gc(br.bind(null, e, St, Ln), t);
            break;
          }
          br(e, St, Ln);
          break;
        case 4:
          if (nr(e, r), (r & 4194240) === r) break;
          for (t = e.eventTimes, s = -1; 0 < r; ) {
            var o = 31 - on(r);
            a = 1 << o, o = t[o], o > s && (s = o), r &= ~a;
          }
          if (r = s, r = Pe() - r, r = (120 > r ? 120 : 480 > r ? 480 : 1080 > r ? 1080 : 1920 > r ? 1920 : 3e3 > r ? 3e3 : 4320 > r ? 4320 : 1960 * Nx(r / 1960)) - r, 10 < r) {
            e.timeoutHandle = Gc(br.bind(null, e, St, Ln), r);
            break;
          }
          br(e, St, Ln);
          break;
        case 5:
          br(e, St, Ln);
          break;
        default:
          throw Error(U(329));
      }
    }
  }
  return Et(e, Pe()), e.callbackNode === n ? l1.bind(null, e) : null;
}
function fu(e, t) {
  var n = gi;
  return e.current.memoizedState.isDehydrated && (Wr(e, t).flags |= 256), e = Io(e, t), e !== 2 && (t = St, St = n, t !== null && hu(t)), e;
}
function hu(e) {
  St === null ? St = e : St.push.apply(St, e);
}
function Ax(e) {
  for (var t = e; ; ) {
    if (t.flags & 16384) {
      var n = t.updateQueue;
      if (n !== null && (n = n.stores, n !== null)) for (var r = 0; r < n.length; r++) {
        var s = n[r], a = s.getSnapshot;
        s = s.value;
        try {
          if (!cn(a(), s)) return !1;
        } catch {
          return !1;
        }
      }
    }
    if (n = t.child, t.subtreeFlags & 16384 && n !== null) n.return = t, t = n;
    else {
      if (t === e) break;
      for (; t.sibling === null; ) {
        if (t.return === null || t.return === e) return !0;
        t = t.return;
      }
      t.sibling.return = t.return, t = t.sibling;
    }
  }
  return !0;
}
function nr(e, t) {
  for (t &= ~yd, t &= ~dl, e.suspendedLanes |= t, e.pingedLanes &= ~t, e = e.expirationTimes; 0 < t; ) {
    var n = 31 - on(t), r = 1 << n;
    e[n] = -1, t &= ~r;
  }
}
function ph(e) {
  if (we & 6) throw Error(U(327));
  bs();
  var t = go(e, 0);
  if (!(t & 1)) return Et(e, Pe()), null;
  var n = Io(e, t);
  if (e.tag !== 0 && n === 2) {
    var r = Dc(e);
    r !== 0 && (t = r, n = fu(e, r));
  }
  if (n === 1) throw n = Pi, Wr(e, 0), nr(e, t), Et(e, Pe()), n;
  if (n === 6) throw Error(U(345));
  return e.finishedWork = e.current.alternate, e.finishedLanes = t, br(e, St, Ln), Et(e, Pe()), null;
}
function kd(e, t) {
  var n = we;
  we |= 1;
  try {
    return e(t);
  } finally {
    we = n, we === 0 && (As = Pe() + 500, ol && wr());
  }
}
function Qr(e) {
  ir !== null && ir.tag === 0 && !(we & 6) && bs();
  var t = we;
  we |= 1;
  var n = qt.transition, r = Se;
  try {
    if (qt.transition = null, Se = 1, e) return e();
  } finally {
    Se = r, qt.transition = n, we = t, !(we & 6) && wr();
  }
}
function wd() {
  zt = ys.current, Ae(ys);
}
function Wr(e, t) {
  e.finishedWork = null, e.finishedLanes = 0;
  var n = e.timeoutHandle;
  if (n !== -1 && (e.timeoutHandle = -1, ox(n)), He !== null) for (n = He.return; n !== null; ) {
    var r = n;
    switch (ed(r), r.tag) {
      case 1:
        r = r.type.childContextTypes, r != null && vo();
        break;
      case 3:
        Es(), Ae(Ct), Ae(ft), cd();
        break;
      case 5:
        ld(r);
        break;
      case 4:
        Es();
        break;
      case 13:
        Ae(Ie);
        break;
      case 19:
        Ae(Ie);
        break;
      case 10:
        sd(r.type._context);
        break;
      case 22:
      case 23:
        wd();
    }
    n = n.return;
  }
  if (qe = e, He = e = mr(e.current, null), rt = zt = t, Ze = 0, Pi = null, yd = dl = Zr = 0, St = gi = null, Fr !== null) {
    for (t = 0; t < Fr.length; t++) if (n = Fr[t], r = n.interleaved, r !== null) {
      n.interleaved = null;
      var s = r.next, a = n.pending;
      if (a !== null) {
        var o = a.next;
        a.next = s, r.next = o;
      }
      n.pending = r;
    }
    Fr = null;
  }
  return e;
}
function c1(e, t) {
  do {
    var n = He;
    try {
      if (rd(), Ka.current = No, Eo) {
        for (var r = Re.memoizedState; r !== null; ) {
          var s = r.queue;
          s !== null && (s.pending = null), r = r.next;
        }
        Eo = !1;
      }
      if (Gr = 0, Ve = Ge = Re = null, pi = !1, zi = 0, gd.current = null, n === null || n.return === null) {
        Ze = 1, Pi = t, He = null;
        break;
      }
      e: {
        var a = e, o = n.return, l = n, c = t;
        if (t = rt, l.flags |= 32768, c !== null && typeof c == "object" && typeof c.then == "function") {
          var u = c, f = l, h = f.tag;
          if (!(f.mode & 1) && (h === 0 || h === 11 || h === 15)) {
            var d = f.alternate;
            d ? (f.updateQueue = d.updateQueue, f.memoizedState = d.memoizedState, f.lanes = d.lanes) : (f.updateQueue = null, f.memoizedState = null);
          }
          var y = th(o);
          if (y !== null) {
            y.flags &= -257, nh(y, o, l, a, t), y.mode & 1 && eh(a, u, t), t = y, c = u;
            var g = t.updateQueue;
            if (g === null) {
              var k = /* @__PURE__ */ new Set();
              k.add(c), t.updateQueue = k;
            } else g.add(c);
            break e;
          } else {
            if (!(t & 1)) {
              eh(a, u, t), vd();
              break e;
            }
            c = Error(U(426));
          }
        } else if (Te && l.mode & 1) {
          var b = th(o);
          if (b !== null) {
            !(b.flags & 65536) && (b.flags |= 256), nh(b, o, l, a, t), td(Ns(c, l));
            break e;
          }
        }
        a = c = Ns(c, l), Ze !== 4 && (Ze = 2), gi === null ? gi = [a] : gi.push(a), a = o;
        do {
          switch (a.tag) {
            case 3:
              a.flags |= 65536, t &= -t, a.lanes |= t;
              var p = Gm(a, c, t);
              Qf(a, p);
              break e;
            case 1:
              l = c;
              var m = a.type, w = a.stateNode;
              if (!(a.flags & 128) && (typeof m.getDerivedStateFromError == "function" || w !== null && typeof w.componentDidCatch == "function" && (hr === null || !hr.has(w)))) {
                a.flags |= 65536, t &= -t, a.lanes |= t;
                var S = Zm(a, l, t);
                Qf(a, S);
                break e;
              }
          }
          a = a.return;
        } while (a !== null);
      }
      f1(n);
    } catch (j) {
      t = j, He === n && n !== null && (He = n = n.return);
      continue;
    }
    break;
  } while (!0);
}
function u1() {
  var e = Ao.current;
  return Ao.current = No, e === null ? No : e;
}
function vd() {
  (Ze === 0 || Ze === 3 || Ze === 2) && (Ze = 4), qe === null || !(Zr & 268435455) && !(dl & 268435455) || nr(qe, rt);
}
function Io(e, t) {
  var n = we;
  we |= 2;
  var r = u1();
  (qe !== e || rt !== t) && (Ln = null, Wr(e, t));
  do
    try {
      Tx();
      break;
    } catch (s) {
      c1(e, s);
    }
  while (!0);
  if (rd(), we = n, Ao.current = r, He !== null) throw Error(U(261));
  return qe = null, rt = 0, Ze;
}
function Tx() {
  for (; He !== null; ) d1(He);
}
function Fx() {
  for (; He !== null && !sy(); ) d1(He);
}
function d1(e) {
  var t = p1(e.alternate, e, zt);
  e.memoizedProps = e.pendingProps, t === null ? f1(e) : He = t, gd.current = null;
}
function f1(e) {
  var t = e;
  do {
    var n = t.alternate;
    if (e = t.return, t.flags & 32768) {
      if (n = Mx(n, t), n !== null) {
        n.flags &= 32767, He = n;
        return;
      }
      if (e !== null) e.flags |= 32768, e.subtreeFlags = 0, e.deletions = null;
      else {
        Ze = 6, He = null;
        return;
      }
    } else if (n = Sx(n, t, zt), n !== null) {
      He = n;
      return;
    }
    if (t = t.sibling, t !== null) {
      He = t;
      return;
    }
    He = t = e;
  } while (t !== null);
  Ze === 0 && (Ze = 5);
}
function br(e, t, n) {
  var r = Se, s = qt.transition;
  try {
    qt.transition = null, Se = 1, Ix(e, t, n, r);
  } finally {
    qt.transition = s, Se = r;
  }
  return null;
}
function Ix(e, t, n, r) {
  do
    bs();
  while (ir !== null);
  if (we & 6) throw Error(U(327));
  n = e.finishedWork;
  var s = e.finishedLanes;
  if (n === null) return null;
  if (e.finishedWork = null, e.finishedLanes = 0, n === e.current) throw Error(U(177));
  e.callbackNode = null, e.callbackPriority = 0;
  var a = n.lanes | n.childLanes;
  if (py(e, a), e === qe && (He = qe = null, rt = 0), !(n.subtreeFlags & 2064) && !(n.flags & 2064) || ya || (ya = !0, m1(mo, function() {
    return bs(), null;
  })), a = (n.flags & 15990) !== 0, n.subtreeFlags & 15990 || a) {
    a = qt.transition, qt.transition = null;
    var o = Se;
    Se = 1;
    var l = we;
    we |= 4, gd.current = null, Lx(e, n), a1(n, e), ex(Hc), yo = !!Kc, Hc = Kc = null, e.current = n, Ex(n), iy(), we = l, Se = o, qt.transition = a;
  } else e.current = n;
  if (ya && (ya = !1, ir = e, Fo = s), a = e.pendingLanes, a === 0 && (hr = null), ly(n.stateNode), Et(e, Pe()), t !== null) for (r = e.onRecoverableError, n = 0; n < t.length; n++) s = t[n], r(s.value, { componentStack: s.stack, digest: s.digest });
  if (To) throw To = !1, e = uu, uu = null, e;
  return Fo & 1 && e.tag !== 0 && bs(), a = e.pendingLanes, a & 1 ? e === du ? yi++ : (yi = 0, du = e) : yi = 0, wr(), null;
}
function bs() {
  if (ir !== null) {
    var e = G0(Fo), t = qt.transition, n = Se;
    try {
      if (qt.transition = null, Se = 16 > e ? 16 : e, ir === null) var r = !1;
      else {
        if (e = ir, ir = null, Fo = 0, we & 6) throw Error(U(331));
        var s = we;
        for (we |= 4, Y = e.current; Y !== null; ) {
          var a = Y, o = a.child;
          if (Y.flags & 16) {
            var l = a.deletions;
            if (l !== null) {
              for (var c = 0; c < l.length; c++) {
                var u = l[c];
                for (Y = u; Y !== null; ) {
                  var f = Y;
                  switch (f.tag) {
                    case 0:
                    case 11:
                    case 15:
                      mi(8, f, a);
                  }
                  var h = f.child;
                  if (h !== null) h.return = f, Y = h;
                  else for (; Y !== null; ) {
                    f = Y;
                    var d = f.sibling, y = f.return;
                    if (r1(f), f === u) {
                      Y = null;
                      break;
                    }
                    if (d !== null) {
                      d.return = y, Y = d;
                      break;
                    }
                    Y = y;
                  }
                }
              }
              var g = a.alternate;
              if (g !== null) {
                var k = g.child;
                if (k !== null) {
                  g.child = null;
                  do {
                    var b = k.sibling;
                    k.sibling = null, k = b;
                  } while (k !== null);
                }
              }
              Y = a;
            }
          }
          if (a.subtreeFlags & 2064 && o !== null) o.return = a, Y = o;
          else e: for (; Y !== null; ) {
            if (a = Y, a.flags & 2048) switch (a.tag) {
              case 0:
              case 11:
              case 15:
                mi(9, a, a.return);
            }
            var p = a.sibling;
            if (p !== null) {
              p.return = a.return, Y = p;
              break e;
            }
            Y = a.return;
          }
        }
        var m = e.current;
        for (Y = m; Y !== null; ) {
          o = Y;
          var w = o.child;
          if (o.subtreeFlags & 2064 && w !== null) w.return = o, Y = w;
          else e: for (o = m; Y !== null; ) {
            if (l = Y, l.flags & 2048) try {
              switch (l.tag) {
                case 0:
                case 11:
                case 15:
                  ul(9, l);
              }
            } catch (j) {
              _e(l, l.return, j);
            }
            if (l === o) {
              Y = null;
              break e;
            }
            var S = l.sibling;
            if (S !== null) {
              S.return = l.return, Y = S;
              break e;
            }
            Y = l.return;
          }
        }
        if (we = s, wr(), $n && typeof $n.onPostCommitFiberRoot == "function") try {
          $n.onPostCommitFiberRoot(nl, e);
        } catch {
        }
        r = !0;
      }
      return r;
    } finally {
      Se = n, qt.transition = t;
    }
  }
  return !1;
}
function mh(e, t, n) {
  t = Ns(n, t), t = Gm(e, t, 1), e = fr(e, t, 1), t = gt(), e !== null && (Zi(e, 1, t), Et(e, t));
}
function _e(e, t, n) {
  if (e.tag === 3) mh(e, e, n);
  else for (; t !== null; ) {
    if (t.tag === 3) {
      mh(t, e, n);
      break;
    } else if (t.tag === 1) {
      var r = t.stateNode;
      if (typeof t.type.getDerivedStateFromError == "function" || typeof r.componentDidCatch == "function" && (hr === null || !hr.has(r))) {
        e = Ns(n, e), e = Zm(t, e, 1), t = fr(t, e, 1), e = gt(), t !== null && (Zi(t, 1, e), Et(t, e));
        break;
      }
    }
    t = t.return;
  }
}
function Rx(e, t, n) {
  var r = e.pingCache;
  r !== null && r.delete(t), t = gt(), e.pingedLanes |= e.suspendedLanes & n, qe === e && (rt & n) === n && (Ze === 4 || Ze === 3 && (rt & 130023424) === rt && 500 > Pe() - xd ? Wr(e, 0) : yd |= n), Et(e, t);
}
function h1(e, t) {
  t === 0 && (e.mode & 1 ? (t = oa, oa <<= 1, !(oa & 130023424) && (oa = 4194304)) : t = 1);
  var n = gt();
  e = _n(e, t), e !== null && (Zi(e, t, n), Et(e, n));
}
function zx(e) {
  var t = e.memoizedState, n = 0;
  t !== null && (n = t.retryLane), h1(e, n);
}
function _x(e, t) {
  var n = 0;
  switch (e.tag) {
    case 13:
      var r = e.stateNode, s = e.memoizedState;
      s !== null && (n = s.retryLane);
      break;
    case 19:
      r = e.stateNode;
      break;
    default:
      throw Error(U(314));
  }
  r !== null && r.delete(t), h1(e, n);
}
var p1;
p1 = function(e, t, n) {
  if (e !== null) if (e.memoizedProps !== t.pendingProps || Ct.current) Mt = !0;
  else {
    if (!(e.lanes & n) && !(t.flags & 128)) return Mt = !1, bx(e, t, n);
    Mt = !!(e.flags & 131072);
  }
  else Mt = !1, Te && t.flags & 1048576 && xm(t, bo, t.index);
  switch (t.lanes = 0, t.tag) {
    case 2:
      var r = t.type;
      Ua(e, t), e = t.pendingProps;
      var s = Ms(t, ft.current);
      $s(t, n), s = dd(null, t, r, e, s, n);
      var a = fd();
      return t.flags |= 1, typeof s == "object" && s !== null && typeof s.render == "function" && s.$$typeof === void 0 ? (t.tag = 1, t.memoizedState = null, t.updateQueue = null, Lt(r) ? (a = !0, jo(t)) : a = !1, t.memoizedState = s.state !== null && s.state !== void 0 ? s.state : null, ad(t), s.updater = cl, t.stateNode = s, s._reactInternals = t, Xc(t, r, e, n), t = nu(null, t, r, !0, a, n)) : (t.tag = 0, Te && a && Xu(t), pt(null, t, s, n), t = t.child), t;
    case 16:
      r = t.elementType;
      e: {
        switch (Ua(e, t), e = t.pendingProps, s = r._init, r = s(r._payload), t.type = r, s = t.tag = Px(r), e = nn(r, e), s) {
          case 0:
            t = tu(null, t, r, e, n);
            break e;
          case 1:
            t = ih(null, t, r, e, n);
            break e;
          case 11:
            t = rh(null, t, r, e, n);
            break e;
          case 14:
            t = sh(null, t, r, nn(r.type, e), n);
            break e;
        }
        throw Error(U(
          306,
          r,
          ""
        ));
      }
      return t;
    case 0:
      return r = t.type, s = t.pendingProps, s = t.elementType === r ? s : nn(r, s), tu(e, t, r, s, n);
    case 1:
      return r = t.type, s = t.pendingProps, s = t.elementType === r ? s : nn(r, s), ih(e, t, r, s, n);
    case 3:
      e: {
        if (Jm(t), e === null) throw Error(U(387));
        r = t.pendingProps, a = t.memoizedState, s = a.element, bm(e, t), Co(t, r, null, n);
        var o = t.memoizedState;
        if (r = o.element, a.isDehydrated) if (a = { element: r, isDehydrated: !1, cache: o.cache, pendingSuspenseBoundaries: o.pendingSuspenseBoundaries, transitions: o.transitions }, t.updateQueue.baseState = a, t.memoizedState = a, t.flags & 256) {
          s = Ns(Error(U(423)), t), t = ah(e, t, r, n, s);
          break e;
        } else if (r !== s) {
          s = Ns(Error(U(424)), t), t = ah(e, t, r, n, s);
          break e;
        } else for (Bt = dr(t.stateNode.containerInfo.firstChild), Wt = t, Te = !0, sn = null, n = jm(t, null, r, n), t.child = n; n; ) n.flags = n.flags & -3 | 4096, n = n.sibling;
        else {
          if (Cs(), r === s) {
            t = Dn(e, t, n);
            break e;
          }
          pt(e, t, r, n);
        }
        t = t.child;
      }
      return t;
    case 5:
      return Sm(t), e === null && Yc(t), r = t.type, s = t.pendingProps, a = e !== null ? e.memoizedProps : null, o = s.children, Uc(r, s) ? o = null : a !== null && Uc(r, a) && (t.flags |= 32), Ym(e, t), pt(e, t, o, n), t.child;
    case 6:
      return e === null && Yc(t), null;
    case 13:
      return qm(e, t, n);
    case 4:
      return od(t, t.stateNode.containerInfo), r = t.pendingProps, e === null ? t.child = Ls(t, null, r, n) : pt(e, t, r, n), t.child;
    case 11:
      return r = t.type, s = t.pendingProps, s = t.elementType === r ? s : nn(r, s), rh(e, t, r, s, n);
    case 7:
      return pt(e, t, t.pendingProps, n), t.child;
    case 8:
      return pt(e, t, t.pendingProps.children, n), t.child;
    case 12:
      return pt(e, t, t.pendingProps.children, n), t.child;
    case 10:
      e: {
        if (r = t.type._context, s = t.pendingProps, a = t.memoizedProps, o = s.value, Le(So, r._currentValue), r._currentValue = o, a !== null) if (cn(a.value, o)) {
          if (a.children === s.children && !Ct.current) {
            t = Dn(e, t, n);
            break e;
          }
        } else for (a = t.child, a !== null && (a.return = t); a !== null; ) {
          var l = a.dependencies;
          if (l !== null) {
            o = a.child;
            for (var c = l.firstContext; c !== null; ) {
              if (c.context === r) {
                if (a.tag === 1) {
                  c = Fn(-1, n & -n), c.tag = 2;
                  var u = a.updateQueue;
                  if (u !== null) {
                    u = u.shared;
                    var f = u.pending;
                    f === null ? c.next = c : (c.next = f.next, f.next = c), u.pending = c;
                  }
                }
                a.lanes |= n, c = a.alternate, c !== null && (c.lanes |= n), Jc(
                  a.return,
                  n,
                  t
                ), l.lanes |= n;
                break;
              }
              c = c.next;
            }
          } else if (a.tag === 10) o = a.type === t.type ? null : a.child;
          else if (a.tag === 18) {
            if (o = a.return, o === null) throw Error(U(341));
            o.lanes |= n, l = o.alternate, l !== null && (l.lanes |= n), Jc(o, n, t), o = a.sibling;
          } else o = a.child;
          if (o !== null) o.return = a;
          else for (o = a; o !== null; ) {
            if (o === t) {
              o = null;
              break;
            }
            if (a = o.sibling, a !== null) {
              a.return = o.return, o = a;
              break;
            }
            o = o.return;
          }
          a = o;
        }
        pt(e, t, s.children, n), t = t.child;
      }
      return t;
    case 9:
      return s = t.type, r = t.pendingProps.children, $s(t, n), s = Xt(s), r = r(s), t.flags |= 1, pt(e, t, r, n), t.child;
    case 14:
      return r = t.type, s = nn(r, t.pendingProps), s = nn(r.type, s), sh(e, t, r, s, n);
    case 15:
      return Qm(e, t, t.type, t.pendingProps, n);
    case 17:
      return r = t.type, s = t.pendingProps, s = t.elementType === r ? s : nn(r, s), Ua(e, t), t.tag = 1, Lt(r) ? (e = !0, jo(t)) : e = !1, $s(t, n), Um(t, r, s), Xc(t, r, s, n), nu(null, t, r, !0, e, n);
    case 19:
      return Xm(e, t, n);
    case 22:
      return Vm(e, t, n);
  }
  throw Error(U(156, t.tag));
};
function m1(e, t) {
  return W0(e, t);
}
function Dx(e, t, n, r) {
  this.tag = e, this.key = n, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = r, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
}
function Jt(e, t, n, r) {
  return new Dx(e, t, n, r);
}
function jd(e) {
  return e = e.prototype, !(!e || !e.isReactComponent);
}
function Px(e) {
  if (typeof e == "function") return jd(e) ? 1 : 0;
  if (e != null) {
    if (e = e.$$typeof, e === Bu) return 11;
    if (e === Wu) return 14;
  }
  return 2;
}
function mr(e, t) {
  var n = e.alternate;
  return n === null ? (n = Jt(e.tag, t, e.key, e.mode), n.elementType = e.elementType, n.type = e.type, n.stateNode = e.stateNode, n.alternate = e, e.alternate = n) : (n.pendingProps = t, n.type = e.type, n.flags = 0, n.subtreeFlags = 0, n.deletions = null), n.flags = e.flags & 14680064, n.childLanes = e.childLanes, n.lanes = e.lanes, n.child = e.child, n.memoizedProps = e.memoizedProps, n.memoizedState = e.memoizedState, n.updateQueue = e.updateQueue, t = e.dependencies, n.dependencies = t === null ? null : { lanes: t.lanes, firstContext: t.firstContext }, n.sibling = e.sibling, n.index = e.index, n.ref = e.ref, n;
}
function Qa(e, t, n, r, s, a) {
  var o = 2;
  if (r = e, typeof e == "function") jd(e) && (o = 1);
  else if (typeof e == "string") o = 5;
  else e: switch (e) {
    case os:
      return Kr(n.children, s, a, t);
    case Ou:
      o = 8, s |= 8;
      break;
    case $c:
      return e = Jt(12, n, t, s | 2), e.elementType = $c, e.lanes = a, e;
    case bc:
      return e = Jt(13, n, t, s), e.elementType = bc, e.lanes = a, e;
    case Sc:
      return e = Jt(19, n, t, s), e.elementType = Sc, e.lanes = a, e;
    case S0:
      return fl(n, s, a, t);
    default:
      if (typeof e == "object" && e !== null) switch (e.$$typeof) {
        case $0:
          o = 10;
          break e;
        case b0:
          o = 9;
          break e;
        case Bu:
          o = 11;
          break e;
        case Wu:
          o = 14;
          break e;
        case qn:
          o = 16, r = null;
          break e;
      }
      throw Error(U(130, e == null ? e : typeof e, ""));
  }
  return t = Jt(o, n, t, s), t.elementType = e, t.type = r, t.lanes = a, t;
}
function Kr(e, t, n, r) {
  return e = Jt(7, e, r, t), e.lanes = n, e;
}
function fl(e, t, n, r) {
  return e = Jt(22, e, r, t), e.elementType = S0, e.lanes = n, e.stateNode = { isHidden: !1 }, e;
}
function Xl(e, t, n) {
  return e = Jt(6, e, null, t), e.lanes = n, e;
}
function ec(e, t, n) {
  return t = Jt(4, e.children !== null ? e.children : [], e.key, t), t.lanes = n, t.stateNode = { containerInfo: e.containerInfo, pendingChildren: null, implementation: e.implementation }, t;
}
function Ox(e, t, n, r, s) {
  this.tag = t, this.containerInfo = e, this.finishedWork = this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.pendingContext = this.context = null, this.callbackPriority = 0, this.eventTimes = Il(0), this.expirationTimes = Il(-1), this.entangledLanes = this.finishedLanes = this.mutableReadLanes = this.expiredLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = Il(0), this.identifierPrefix = r, this.onRecoverableError = s, this.mutableSourceEagerHydrationData = null;
}
function $d(e, t, n, r, s, a, o, l, c) {
  return e = new Ox(e, t, n, l, c), t === 1 ? (t = 1, a === !0 && (t |= 8)) : t = 0, a = Jt(3, null, null, t), e.current = a, a.stateNode = e, a.memoizedState = { element: r, isDehydrated: n, cache: null, transitions: null, pendingSuspenseBoundaries: null }, ad(a), e;
}
function Bx(e, t, n) {
  var r = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
  return { $$typeof: as, key: r == null ? null : "" + r, children: e, containerInfo: t, implementation: n };
}
function g1(e) {
  if (!e) return yr;
  e = e._reactInternals;
  e: {
    if (qr(e) !== e || e.tag !== 1) throw Error(U(170));
    var t = e;
    do {
      switch (t.tag) {
        case 3:
          t = t.stateNode.context;
          break e;
        case 1:
          if (Lt(t.type)) {
            t = t.stateNode.__reactInternalMemoizedMergedChildContext;
            break e;
          }
      }
      t = t.return;
    } while (t !== null);
    throw Error(U(171));
  }
  if (e.tag === 1) {
    var n = e.type;
    if (Lt(n)) return gm(e, n, t);
  }
  return t;
}
function y1(e, t, n, r, s, a, o, l, c) {
  return e = $d(n, r, !0, e, s, a, o, l, c), e.context = g1(null), n = e.current, r = gt(), s = pr(n), a = Fn(r, s), a.callback = t ?? null, fr(n, a, s), e.current.lanes = s, Zi(e, s, r), Et(e, r), e;
}
function hl(e, t, n, r) {
  var s = t.current, a = gt(), o = pr(s);
  return n = g1(n), t.context === null ? t.context = n : t.pendingContext = n, t = Fn(a, o), t.payload = { element: e }, r = r === void 0 ? null : r, r !== null && (t.callback = r), e = fr(s, t, o), e !== null && (ln(e, s, o, a), Wa(e, s, o)), o;
}
function Ro(e) {
  if (e = e.current, !e.child) return null;
  switch (e.child.tag) {
    case 5:
      return e.child.stateNode;
    default:
      return e.child.stateNode;
  }
}
function gh(e, t) {
  if (e = e.memoizedState, e !== null && e.dehydrated !== null) {
    var n = e.retryLane;
    e.retryLane = n !== 0 && n < t ? n : t;
  }
}
function bd(e, t) {
  gh(e, t), (e = e.alternate) && gh(e, t);
}
function Wx() {
  return null;
}
var x1 = typeof reportError == "function" ? reportError : function(e) {
  console.error(e);
};
function Sd(e) {
  this._internalRoot = e;
}
pl.prototype.render = Sd.prototype.render = function(e) {
  var t = this._internalRoot;
  if (t === null) throw Error(U(409));
  hl(e, t, null, null);
};
pl.prototype.unmount = Sd.prototype.unmount = function() {
  var e = this._internalRoot;
  if (e !== null) {
    this._internalRoot = null;
    var t = e.containerInfo;
    Qr(function() {
      hl(null, e, null, null);
    }), t[zn] = null;
  }
};
function pl(e) {
  this._internalRoot = e;
}
pl.prototype.unstable_scheduleHydration = function(e) {
  if (e) {
    var t = V0();
    e = { blockedOn: null, target: e, priority: t };
    for (var n = 0; n < tr.length && t !== 0 && t < tr[n].priority; n++) ;
    tr.splice(n, 0, e), n === 0 && J0(e);
  }
};
function Md(e) {
  return !(!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11);
}
function ml(e) {
  return !(!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11 && (e.nodeType !== 8 || e.nodeValue !== " react-mount-point-unstable "));
}
function yh() {
}
function Kx(e, t, n, r, s) {
  if (s) {
    if (typeof r == "function") {
      var a = r;
      r = function() {
        var u = Ro(o);
        a.call(u);
      };
    }
    var o = y1(t, r, e, 0, null, !1, !1, "", yh);
    return e._reactRootContainer = o, e[zn] = o.current, Ai(e.nodeType === 8 ? e.parentNode : e), Qr(), o;
  }
  for (; s = e.lastChild; ) e.removeChild(s);
  if (typeof r == "function") {
    var l = r;
    r = function() {
      var u = Ro(c);
      l.call(u);
    };
  }
  var c = $d(e, 0, !1, null, null, !1, !1, "", yh);
  return e._reactRootContainer = c, e[zn] = c.current, Ai(e.nodeType === 8 ? e.parentNode : e), Qr(function() {
    hl(t, c, n, r);
  }), c;
}
function gl(e, t, n, r, s) {
  var a = n._reactRootContainer;
  if (a) {
    var o = a;
    if (typeof s == "function") {
      var l = s;
      s = function() {
        var c = Ro(o);
        l.call(c);
      };
    }
    hl(t, o, e, s);
  } else o = Kx(n, t, e, s, r);
  return Ro(o);
}
Z0 = function(e) {
  switch (e.tag) {
    case 3:
      var t = e.stateNode;
      if (t.current.memoizedState.isDehydrated) {
        var n = ni(t.pendingLanes);
        n !== 0 && (Uu(t, n | 1), Et(t, Pe()), !(we & 6) && (As = Pe() + 500, wr()));
      }
      break;
    case 13:
      Qr(function() {
        var r = _n(e, 1);
        if (r !== null) {
          var s = gt();
          ln(r, e, 1, s);
        }
      }), bd(e, 1);
  }
};
Gu = function(e) {
  if (e.tag === 13) {
    var t = _n(e, 134217728);
    if (t !== null) {
      var n = gt();
      ln(t, e, 134217728, n);
    }
    bd(e, 134217728);
  }
};
Q0 = function(e) {
  if (e.tag === 13) {
    var t = pr(e), n = _n(e, t);
    if (n !== null) {
      var r = gt();
      ln(n, e, t, r);
    }
    bd(e, t);
  }
};
V0 = function() {
  return Se;
};
Y0 = function(e, t) {
  var n = Se;
  try {
    return Se = e, t();
  } finally {
    Se = n;
  }
};
Rc = function(e, t, n) {
  switch (t) {
    case "input":
      if (Lc(e, n), t = n.name, n.type === "radio" && t != null) {
        for (n = e; n.parentNode; ) n = n.parentNode;
        for (n = n.querySelectorAll("input[name=" + JSON.stringify("" + t) + '][type="radio"]'), t = 0; t < n.length; t++) {
          var r = n[t];
          if (r !== e && r.form === e.form) {
            var s = al(r);
            if (!s) throw Error(U(90));
            C0(r), Lc(r, s);
          }
        }
      }
      break;
    case "textarea":
      E0(e, n);
      break;
    case "select":
      t = n.value, t != null && ks(e, !!n.multiple, t, !1);
  }
};
z0 = kd;
_0 = Qr;
var Hx = { usingClientEntryPoint: !1, Events: [Vi, ds, al, I0, R0, kd] }, Zs = { findFiberByHostInstance: Tr, bundleType: 0, version: "18.3.1", rendererPackageName: "react-dom" }, Ux = { bundleType: Zs.bundleType, version: Zs.version, rendererPackageName: Zs.rendererPackageName, rendererConfig: Zs.rendererConfig, overrideHookState: null, overrideHookStateDeletePath: null, overrideHookStateRenamePath: null, overrideProps: null, overridePropsDeletePath: null, overridePropsRenamePath: null, setErrorHandler: null, setSuspenseHandler: null, scheduleUpdate: null, currentDispatcherRef: Wn.ReactCurrentDispatcher, findHostInstanceByFiber: function(e) {
  return e = O0(e), e === null ? null : e.stateNode;
}, findFiberByHostInstance: Zs.findFiberByHostInstance || Wx, findHostInstancesForRefresh: null, scheduleRefresh: null, scheduleRoot: null, setRefreshHandler: null, getCurrentFiber: null, reconcilerVersion: "18.3.1-next-f1338f8080-20240426" };
if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
  var xa = __REACT_DEVTOOLS_GLOBAL_HOOK__;
  if (!xa.isDisabled && xa.supportsFiber) try {
    nl = xa.inject(Ux), $n = xa;
  } catch {
  }
}
Ht.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED = Hx;
Ht.createPortal = function(e, t) {
  var n = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
  if (!Md(t)) throw Error(U(200));
  return Bx(e, t, null, n);
};
Ht.createRoot = function(e, t) {
  if (!Md(e)) throw Error(U(299));
  var n = !1, r = "", s = x1;
  return t != null && (t.unstable_strictMode === !0 && (n = !0), t.identifierPrefix !== void 0 && (r = t.identifierPrefix), t.onRecoverableError !== void 0 && (s = t.onRecoverableError)), t = $d(e, 1, !1, null, null, n, !1, r, s), e[zn] = t.current, Ai(e.nodeType === 8 ? e.parentNode : e), new Sd(t);
};
Ht.findDOMNode = function(e) {
  if (e == null) return null;
  if (e.nodeType === 1) return e;
  var t = e._reactInternals;
  if (t === void 0)
    throw typeof e.render == "function" ? Error(U(188)) : (e = Object.keys(e).join(","), Error(U(268, e)));
  return e = O0(t), e = e === null ? null : e.stateNode, e;
};
Ht.flushSync = function(e) {
  return Qr(e);
};
Ht.hydrate = function(e, t, n) {
  if (!ml(t)) throw Error(U(200));
  return gl(null, e, t, !0, n);
};
Ht.hydrateRoot = function(e, t, n) {
  if (!Md(e)) throw Error(U(405));
  var r = n != null && n.hydratedSources || null, s = !1, a = "", o = x1;
  if (n != null && (n.unstable_strictMode === !0 && (s = !0), n.identifierPrefix !== void 0 && (a = n.identifierPrefix), n.onRecoverableError !== void 0 && (o = n.onRecoverableError)), t = y1(t, null, e, 1, n ?? null, s, !1, a, o), e[zn] = t.current, Ai(e), r) for (e = 0; e < r.length; e++) n = r[e], s = n._getVersion, s = s(n._source), t.mutableSourceEagerHydrationData == null ? t.mutableSourceEagerHydrationData = [n, s] : t.mutableSourceEagerHydrationData.push(
    n,
    s
  );
  return new pl(t);
};
Ht.render = function(e, t, n) {
  if (!ml(t)) throw Error(U(200));
  return gl(null, e, t, !1, n);
};
Ht.unmountComponentAtNode = function(e) {
  if (!ml(e)) throw Error(U(40));
  return e._reactRootContainer ? (Qr(function() {
    gl(null, null, e, !1, function() {
      e._reactRootContainer = null, e[zn] = null;
    });
  }), !0) : !1;
};
Ht.unstable_batchedUpdates = kd;
Ht.unstable_renderSubtreeIntoContainer = function(e, t, n, r) {
  if (!ml(n)) throw Error(U(200));
  if (e == null || e._reactInternals === void 0) throw Error(U(38));
  return gl(e, t, n, !1, r);
};
Ht.version = "18.3.1-next-f1338f8080-20240426";
function k1() {
  if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
    try {
      __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(k1);
    } catch (e) {
      console.error(e);
    }
}
k1(), k0.exports = Ht;
var Gx = k0.exports, w1, xh = Gx;
w1 = xh.createRoot, xh.hydrateRoot;
function v(e, t) {
  const n = [];
  let r = e;
  for (; n.push(r - 1), r !== t; )
    r = r % 12 + 1;
  return n;
}
const ka = v(1, 12), te = "Ontario", In = [
  // ───────────────────────── Ontario, by season ─────────────────────────
  {
    id: "maple",
    name: "Maple syrup",
    kind: "other",
    origin: "local",
    art: "drop",
    colors: { main: "#b5641c", accent: "#f0b257" },
    sources: [{ region: te, months: v(3, 4), peak: v(3, 4), storage: v(5, 2), note: "Sugar-bush season. Fresh syrup and maple festivals north of the city." }],
    blurb: "The very first Ontario harvest of the year, tapped while nights are still freezing.",
    pick: "Golden/Delicate for drizzling, Amber for everything, Dark/Robust for baking.",
    keep: "Refrigerate once opened. Unopened keeps for years.",
    where: ["all", "local"]
  },
  {
    id: "ramps",
    name: "Ramps (wild leeks)",
    kind: "veg",
    origin: "local",
    art: "ramp",
    colors: { main: "#f4efe6", accent: "#a8325a", leaf: "#4a9a3e" },
    sources: [{ region: te, months: v(4, 5), peak: v(5, 5), note: "Foraged from Ontario woodlands for a few weeks only." }],
    blurb: "Garlicky, oniony spring green. Blink and the season is gone.",
    pick: "Perky leaves, firm white bulbs, no slime.",
    keep: "Wrap in a damp towel in the fridge. Use within 3 days.",
    where: ["local", "specialty", "italian"]
  },
  {
    id: "rhubarb",
    name: "Rhubarb",
    kind: "veg",
    origin: "local",
    art: "rhubarb",
    colors: { main: "#c8384a", accent: "#8bb04a", leaf: "#3f8a3a" },
    sources: [{ region: te, months: v(4, 6), peak: v(5, 5), note: "Forced rhubarb comes earlier, from March." }],
    blurb: "Tart pink stalks that mean pie season is starting.",
    pick: "Crisp, glossy stalks. Redder is prettier, not necessarily sweeter.",
    keep: "Fridge, wrapped, up to a week. Chops and freezes perfectly.",
    where: ["all", "local"]
  },
  {
    id: "fiddleheads",
    name: "Fiddleheads",
    kind: "veg",
    origin: "local",
    art: "fiddlehead",
    colors: { main: "#5f9a35", accent: "#9a7a4a" },
    sources: [{ region: te, months: v(5, 5), peak: v(5, 5), note: "Ostrich-fern shoots, foraged for about three weeks." }],
    blurb: "Tightly curled fern shoots with a grassy, asparagus-like flavour.",
    pick: "Tight bright-green coils with a little brown papery scale.",
    keep: "Health Canada: boil 15 minutes or steam 10–12, and throw the cooking water away. Never eat them raw.",
    where: ["local", "specialty", "all"]
  },
  {
    id: "asparagus",
    name: "Asparagus",
    kind: "veg",
    origin: "local",
    art: "asparagus",
    colors: { main: "#5c9a3c", accent: "#7a4a8a" },
    sources: [{ region: te, months: v(5, 6), peak: v(5, 6), note: "Ontario asparagus is cut daily for about 6–8 weeks." }],
    blurb: "The headline vegetable of an Ontario spring. Local is sweeter and snappier than imports.",
    pick: "Tight tips, moist cut ends, stalks that snap cleanly.",
    keep: "Stand upright in a jar with an inch of water in the fridge.",
    where: ["all", "local"]
  },
  {
    id: "strawberries",
    name: "Strawberries",
    kind: "fruit",
    origin: "local",
    art: "strawberry",
    colors: { main: "#d8343c", accent: "#f3d36b", leaf: "#3f8a3a" },
    sources: [{ region: te, months: v(6, 10), peak: v(6, 6), note: "June-bearers peak in June. Day-neutral varieties carry on into October." }],
    blurb: "Small, red all the way through, and nothing like the winter clamshells.",
    pick: "Deep red to the shoulders, fragrant, no white tops.",
    keep: "Don't wash until eating. Eat within 2 days.",
    where: ["all", "local"]
  },
  {
    id: "peas",
    name: "Peas",
    kind: "veg",
    origin: "local",
    art: "pod",
    colors: { main: "#6aa83e", accent: "#a9d36a" },
    sources: [{ region: te, months: v(6, 10), peak: v(6, 7) }],
    blurb: "Shelling peas, snap peas and snow peas: sweet only when very fresh.",
    pick: "Glossy, firm pods that squeak. Avoid yellowing.",
    keep: "Fridge, unshelled, 2–3 days. Sugar turns to starch fast.",
    where: ["all", "local"]
  },
  {
    id: "lettuce",
    name: "Lettuce & greens",
    kind: "veg",
    origin: "local",
    art: "lettuce",
    colors: { main: "#8cc152", accent: "#c9e59a", leaf: "#5a8f2e" },
    sources: [{ region: te, months: v(6, 10), peak: v(6, 7) }],
    blurb: "Field lettuces, arugula and mesclun from Holland Marsh and beyond.",
    pick: "Crisp leaves, no browning at the cut base.",
    keep: "Wash, spin dry, store in a bag with a paper towel.",
    where: ["all", "local"]
  },
  {
    id: "cherries",
    name: "Cherries",
    kind: "fruit",
    origin: "local",
    art: "cherry",
    colors: { main: "#a81c2c", accent: "#e8626b", leaf: "#3f8a3a" },
    sources: [{ region: te, months: v(7, 8), peak: v(7, 7), note: "Niagara sweet and sour cherries. Sour cherries are the pie cherry." }],
    blurb: "A short July and August window. Sour cherries are an Ontario secret worth hunting.",
    pick: "Shiny, firm, green stems still attached.",
    keep: "Fridge, unwashed, up to 5 days. Pit and freeze extras.",
    where: ["all", "local"]
  },
  {
    id: "raspberries",
    name: "Raspberries",
    kind: "fruit",
    origin: "local",
    art: "raspberry",
    colors: { main: "#d33a5a", accent: "#f28aa0", leaf: "#3f8a3a" },
    sources: [{ region: te, months: v(7, 10), peak: v(7, 7), note: "Summer crop in July; fall-bearing raspberries carry on into October." }],
    blurb: "Fragile and fleeting. Local ones actually taste of raspberry.",
    pick: "Dry, plump, no juice stains at the bottom of the box.",
    keep: "Single layer on a towel, eat same or next day.",
    where: ["all", "local"]
  },
  {
    id: "blueberries",
    name: "Blueberries",
    kind: "fruit",
    origin: "local",
    art: "blueberries",
    colors: { main: "#3d4f9a", accent: "#7f93cf", dark: "#26305e" },
    sources: [{ region: te, months: v(7, 9), peak: v(8, 8), note: "Cultivated highbush plus tiny wild blueberries from the north." }],
    blurb: "Wild Ontario blueberries are tiny and intense. Grab them for baking.",
    pick: "Dusty silver bloom, firm, no red-green ones.",
    keep: "Fridge, unwashed, about a week. Freeze flat on a tray.",
    where: ["all", "local"]
  },
  {
    id: "corn",
    name: "Sweet corn",
    kind: "veg",
    origin: "local",
    art: "corn",
    colors: { main: "#f2cc4a", accent: "#c99a1e", leaf: "#6aa83e" },
    sources: [{ region: te, months: v(7, 10), peak: v(8, 8) }],
    blurb: "Peaches-and-cream bicolour corn is the taste of an Ontario August.",
    pick: "Green tight husks, brown sticky silk, plump kernels at the tip.",
    keep: "Eat the same day. Sweetness fades within hours.",
    where: ["all", "local"]
  },
  {
    id: "zucchini",
    name: "Zucchini",
    kind: "veg",
    origin: "local",
    art: "zucchini",
    colors: { main: "#3f7a32", accent: "#8bbf5a" },
    sources: [{ region: te, months: v(7, 10), peak: v(7, 8) }],
    blurb: "Abundant and cheap all summer, with blossoms at farmers markets.",
    pick: "Small to medium, glossy and heavy.",
    keep: "Fridge crisper, up to a week.",
    where: ["all", "local"]
  },
  {
    id: "tomatoes",
    name: "Field tomatoes",
    kind: "veg",
    origin: "local",
    art: "tomato",
    colors: { main: "#e0402e", accent: "#f37a5a", leaf: "#3f8a3a" },
    sources: [{ region: te, months: v(7, 10), peak: v(8, 9), note: "Field and heirloom tomatoes. Roma bushels in September are sauce season." }],
    blurb: "Late-summer field tomatoes are the reason to wait. Buy seconds by the bushel for sauce.",
    pick: "Heavy, fragrant at the stem, give slightly.",
    keep: "Never refrigerate. Counter, stem-side down.",
    where: ["all", "local", "italian"]
  },
  {
    id: "peaches",
    name: "Peaches",
    kind: "fruit",
    origin: "local",
    art: "peach",
    colors: { main: "#f4a24a", accent: "#e0504a", leaf: "#3f8a3a", dark: "#a0502a" },
    sources: [{ region: te, months: v(7, 9), peak: v(8, 8), note: "Niagara peaches. Redhaven early, then freestones." }],
    blurb: "Niagara peaches in August are a top-tier reason to live here.",
    pick: "Golden background colour, fragrant, slight give at the shoulder.",
    keep: "Ripen on the counter, then fridge for a day or two.",
    where: ["all", "local"]
  },
  {
    id: "plums",
    name: "Plums",
    kind: "fruit",
    origin: "local",
    art: "plum",
    colors: { main: "#6b2d6b", accent: "#a06aa8", leaf: "#3f8a3a" },
    sources: [{ region: te, months: v(7, 10), peak: v(8, 9), note: "Including Italian prune plums, great for baking." }],
    blurb: "Blue Italian prune plums make the best late-summer cakes.",
    pick: "Dusty bloom, gentle give, heavy for size.",
    keep: "Counter to ripen, fridge to hold.",
    where: ["all", "local", "italian"]
  },
  {
    id: "pears",
    name: "Pears",
    kind: "fruit",
    origin: "local",
    art: "pear",
    colors: { main: "#c9c24a", accent: "#d9733a", leaf: "#3f8a3a" },
    sources: [{ region: te, months: v(8, 10), peak: v(9, 9), storage: v(11, 2), note: "Bartlett first, then Bosc." }],
    blurb: "Bartletts in late summer, russeted Bosc into fall.",
    pick: "Check the neck: ripe when it yields to a press.",
    keep: "Ripen on the counter. Pears ripen from the inside out.",
    where: ["all", "local"]
  },
  {
    id: "apples",
    name: "Apples",
    kind: "fruit",
    origin: "local",
    art: "apple",
    colors: { main: "#c8302e", accent: "#f2b24a", leaf: "#3f8a3a" },
    sources: [{ region: te, months: v(8, 11), peak: v(9, 10), storage: v(12, 7), note: "Honeycrisp, McIntosh, Ambrosia, Northern Spy for pie." }],
    blurb: "Fresh-picked Ontario apples in fall; good storage apples all winter.",
    pick: "Firm, no soft spots. Try a new variety each week.",
    keep: "Fridge keeps them crisp for weeks. Away from other produce.",
    where: ["all", "local"]
  },
  {
    id: "grapes",
    name: "Concord grapes",
    kind: "fruit",
    origin: "local",
    art: "grapes",
    colors: { main: "#4a3a7a", accent: "#8a7ab8", leaf: "#5a9a3a" },
    sources: [{ region: te, months: v(9, 10), peak: v(9, 9), note: "Niagara Concord and Coronation grapes ripen from September; other Ontario grapes start in August." }],
    blurb: "Slip-skin, perfumed, tastes like grape jelly should. Only around for weeks.",
    pick: "Fragrant, plump, still on the stem.",
    keep: "Fridge, unwashed, about a week.",
    where: ["all", "local", "italian"]
  },
  {
    id: "garlic",
    name: "Garlic",
    kind: "veg",
    origin: "local",
    art: "garlic",
    colors: { main: "#f5efe2", accent: "#a86a8a" },
    sources: [{ region: te, months: v(7, 10), peak: v(7, 8), storage: v(11, 3), note: "Scapes in June, fresh bulbs from July." }],
    blurb: "Ontario hardneck garlic is spicy and big-cloved. Scapes come first in June.",
    pick: "Tight, heavy bulbs with no sprouting.",
    keep: "Cool, dry and dark. Not the fridge.",
    where: ["all", "local"]
  },
  {
    id: "broccoli",
    name: "Broccoli",
    kind: "veg",
    origin: "local",
    art: "broccoli",
    colors: { main: "#3f7a3a", accent: "#8bbf5a" },
    sources: [{ region: te, months: v(6, 10), peak: v(8, 9) }],
    blurb: "Local heads are tighter and sweeter, especially after cool nights.",
    pick: "Tight dark florets, no yellow.",
    keep: "Fridge, loosely wrapped, 3–5 days.",
    where: ["all", "local"]
  },
  {
    id: "cauliflower",
    name: "Cauliflower",
    kind: "veg",
    origin: "local",
    art: "cauliflower",
    colors: { main: "#f3ead0", accent: "#5a9a3a" },
    sources: [{ region: te, months: v(6, 11), peak: v(9, 10), note: "Look for purple, orange and romanesco at markets." }],
    blurb: "Fall cauliflower is cheap and sweet. Coloured varieties appear at markets.",
    pick: "Heavy, tight, creamy-white curds with fresh leaves.",
    keep: "Fridge, stem down, about a week.",
    where: ["all", "local"]
  },
  {
    id: "kale",
    name: "Kale",
    kind: "veg",
    origin: "local",
    art: "kale",
    colors: { main: "#2f5a3a", accent: "#7aa86a" },
    sources: [{ region: te, months: v(6, 11), peak: v(10, 11), note: "Sweeter after the first frost." }],
    blurb: "Frost turns kale sweet, so the best kale is late fall kale.",
    pick: "Crisp leaves, small-to-medium.",
    keep: "Fridge in a bag, about a week.",
    where: ["all", "local"]
  },
  {
    id: "carrots",
    name: "Carrots",
    kind: "veg",
    origin: "local",
    art: "carrot",
    colors: { main: "#ec8a2a", accent: "#c46a1a", leaf: "#4a9a3e" },
    sources: [{ region: te, months: v(7, 11), peak: v(9, 10), storage: v(12, 6), note: "Holland Marsh carrots are stored right through spring." }],
    blurb: "Bunched carrots with tops in summer, sweet storage carrots all winter.",
    pick: "Firm, smooth, bright tops if attached.",
    keep: "Twist off tops, bag in the fridge. Lasts weeks.",
    where: ["all", "local"]
  },
  {
    id: "beets",
    name: "Beets",
    kind: "veg",
    origin: "local",
    art: "beet",
    colors: { main: "#8a1f45", accent: "#c13a6a", leaf: "#4a8a3a" },
    sources: [{ region: te, months: v(7, 11), peak: v(9, 10), storage: v(12, 4) }],
    blurb: "Red, golden and Chioggia. Greens are a free second vegetable.",
    pick: "Firm, smooth, small-to-medium, perky greens.",
    keep: "Cut greens off, store separately. Roots keep for weeks.",
    where: ["all", "local"]
  },
  {
    id: "potatoes",
    name: "Potatoes",
    kind: "veg",
    origin: "local",
    art: "potato",
    colors: { main: "#c99a5a", accent: "#7a5a3a" },
    sources: [{ region: te, months: v(7, 10), peak: v(9, 10), storage: v(11, 6), note: "Tiny new potatoes in July. Main harvest in fall." }],
    blurb: "Grab little thin-skinned new potatoes in July. Bags of storage spuds the rest of the year.",
    pick: "Firm, no green patches or sprouts.",
    keep: "Cool, dark, ventilated. Away from onions.",
    where: ["all", "local"]
  },
  {
    id: "onions",
    name: "Onions",
    kind: "veg",
    origin: "local",
    art: "onion",
    colors: { main: "#d9a04a", accent: "#8a5a2a" },
    sources: [{ region: te, months: v(8, 9), peak: v(8, 9), storage: v(10, 7), note: "Holland Marsh onions are cured and stored nearly year-round." }],
    blurb: "Fresh sweet onions in late summer; cured storage onions most of the year.",
    pick: "Dry papery skins, firm necks.",
    keep: "Cool, dark, airy. Away from potatoes.",
    where: ["all", "local"]
  },
  {
    id: "leeks",
    name: "Leeks",
    kind: "veg",
    origin: "local",
    art: "leek",
    colors: { main: "#f2f0e0", accent: "#4a8a4a", leaf: "#2f6a3a" },
    sources: [{ region: te, months: v(8, 11), peak: v(10, 11), storage: v(12, 2) }],
    blurb: "Soup season staple, best once nights turn cold.",
    pick: "Long white shafts, fresh dark tops.",
    keep: "Fridge, unwashed, 1–2 weeks. Grit hides between layers.",
    where: ["all", "local"]
  },
  {
    id: "sweetpotato",
    name: "Sweet potatoes",
    kind: "veg",
    origin: "local",
    art: "sweetpotato",
    colors: { main: "#b0563a", accent: "#e08a4a" },
    sources: [{ region: te, months: v(9, 10), peak: v(10, 10), storage: v(11, 8), note: "Grown in Norfolk County and cured for winter." }],
    blurb: "Yes, Ontario grows sweet potatoes, and they keep through the winter.",
    pick: "Firm, smooth, no soft ends.",
    keep: "Room temperature in the dark. Never the fridge.",
    where: ["all", "local"]
  },
  {
    id: "pumpkin",
    name: "Pumpkins",
    kind: "veg",
    origin: "local",
    art: "pumpkin",
    colors: { main: "#e8782a", accent: "#c45a1a", leaf: "#5a7a3a" },
    sources: [{ region: te, months: v(9, 10), peak: v(10, 10), note: "Small sugar or pie pumpkins are the ones to cook with." }],
    blurb: "Carving pumpkins for October; little pie pumpkins for eating.",
    pick: "Heavy, hard rind, dry intact stem.",
    keep: "Whole, cool and dry for months.",
    where: ["all", "local"]
  },
  {
    id: "squash",
    name: "Winter squash",
    kind: "veg",
    origin: "local",
    art: "butternut",
    colors: { main: "#e8b46a", accent: "#c48a3a", leaf: "#5a7a3a" },
    sources: [{ region: te, months: v(8, 11), peak: v(9, 10), storage: v(12, 1), note: "Butternut, acorn, delicata, kabocha, spaghetti." }],
    blurb: "Butternut, delicata and kabocha. Cheap, sweet, and they keep for months.",
    pick: "Matte skin, heavy, no soft spots.",
    keep: "Room temperature for 1–3 months.",
    where: ["all", "local", "korean"]
  },
  {
    id: "brussels",
    name: "Brussels sprouts",
    kind: "veg",
    origin: "local",
    art: "sprouts",
    colors: { main: "#6a9a3a", accent: "#a9cf6a" },
    sources: [{ region: te, months: v(9, 11), peak: v(10, 11), note: "Often sold on the stalk in fall. Sweeter after frost." }],
    blurb: "Buy them on the stalk in late fall. They stay fresher and look great.",
    pick: "Small, tight, bright-green heads.",
    keep: "Fridge, unwashed, up to a week (longer on the stalk).",
    where: ["all", "local"]
  },
  {
    id: "cranberries",
    name: "Cranberries",
    kind: "fruit",
    origin: "local",
    art: "berries",
    colors: { main: "#b0182a", accent: "#e05a6a" },
    sources: [{ region: te, months: v(8, 10), peak: v(10, 10), note: "Harvested in Muskoka bogs, peaking around Thanksgiving." }],
    blurb: "Muskoka cranberries arrive for Thanksgiving. Freeze a few bags for winter.",
    pick: "Bright, hard berries that bounce.",
    keep: "Fridge for a month, freezer for a year.",
    where: ["all", "local"]
  },
  {
    id: "cabbage",
    name: "Cabbage",
    kind: "veg",
    origin: "local",
    art: "cabbage",
    colors: { main: "#a9cf8a", accent: "#6a9a5a" },
    sources: [{ region: te, months: v(6, 11), peak: v(9, 10), storage: v(12, 4), note: "Green, red, savoy, and napa for kimchi season." }],
    blurb: "Fall is kimchi and sauerkraut season. Napa and green cabbages are cheapest now.",
    pick: "Heavy for size, tight leaves.",
    keep: "Fridge for weeks. Peel off outer leaves as needed.",
    where: ["all", "local", "korean"]
  },
  {
    id: "parsnips",
    name: "Parsnips",
    kind: "veg",
    origin: "local",
    art: "carrot",
    colors: { main: "#efe2bf", accent: "#c9b07a", leaf: "#5a9a3e" },
    sources: [{ region: te, months: [...v(8, 11), ...v(4, 4)], peak: [...v(10, 11), ...v(4, 4)], storage: v(12, 3), note: "Overwintered, spring-dug parsnips in April are the sweetest of all." }],
    blurb: "Frost converts starch to sugar. Roast them with honey.",
    pick: "Medium size, firm, no woody giants.",
    keep: "Fridge in a bag for weeks.",
    where: ["all", "local"]
  },
  {
    id: "beans",
    name: "Green & yellow beans",
    kind: "veg",
    origin: "local",
    art: "pod",
    colors: { main: "#4f9a3a", accent: "#e8d860" },
    sources: [{ region: te, months: v(6, 10), peak: v(7, 8), note: "Green beans and yellow wax beans." }],
    blurb: "Field beans by the basket all summer. Really fresh ones snap.",
    pick: "Bright, firm pods that snap cleanly, with small seeds inside.",
    keep: "Unwashed, in a bag in the fridge, up to 5 days.",
    where: ["all", "local"]
  },
  {
    id: "radishes",
    name: "Radishes",
    kind: "veg",
    origin: "local",
    art: "beet",
    colors: { main: "#d8344a", accent: "#f4efe6", leaf: "#4a9a3e" },
    sources: [{ region: te, months: v(5, 11), peak: v(5, 6) }],
    blurb: "Peppery spring radishes are one of the first field crops of the year.",
    pick: "Firm, smooth roots with perky tops.",
    keep: "Cut the tops off, then fridge in a bag for a week or more.",
    where: ["all", "local"]
  },
  {
    id: "spinach",
    name: "Spinach",
    kind: "veg",
    origin: "local",
    art: "lettuce",
    colors: { main: "#2f6a2a", accent: "#4f8a3a" },
    sources: [{ region: te, months: v(5, 10), peak: v(5, 6), note: "A cool-weather crop: best in spring, with a second crop in fall." }],
    blurb: "Tender local spinach, sweetest in the cool weeks of spring.",
    pick: "Deep green, crisp leaves, nothing slimy in the bag.",
    keep: "Fridge in a bag with a paper towel. Use within 4 days.",
    where: ["all", "local"]
  },
  {
    id: "eggplant",
    name: "Eggplant",
    kind: "veg",
    origin: "local",
    art: "eggplant",
    colors: { main: "#4a2a5a", accent: "#7a4a8a", leaf: "#5a7a3a" },
    sources: [{ region: te, months: v(8, 10), peak: v(8, 9), note: "Look for slim Asian and small Italian types at the market too." }],
    blurb: "Late-summer field eggplant for parmigiana, baba ghanoush and the grill.",
    pick: "Glossy and heavy, springs back when pressed, with a green cap.",
    keep: "Cool counter or the crisper. Use within a few days.",
    where: ["all", "local", "italian", "korean"]
  },
  {
    id: "celery",
    name: "Celery",
    kind: "veg",
    origin: "local",
    art: "rhubarb",
    colors: { main: "#8bbf5a", accent: "#c9e59a", leaf: "#4a8a3a" },
    sources: [{ region: te, months: v(7, 10), peak: v(8, 9), note: "Much of it from the Holland Marsh, north of the city." }],
    blurb: "Local celery is greener and far more flavourful than the pale winter kind.",
    pick: "Tight, crisp stalks with fresh leaves.",
    keep: "Wrap in foil in the fridge. Keeps about two weeks.",
    where: ["all", "local"]
  },
  {
    id: "watermelon",
    name: "Watermelon",
    kind: "fruit",
    origin: "local",
    art: "watermelon",
    colors: { main: "#3f7a3a", accent: "#e8485a", dark: "#1a1a1a" },
    sources: [{ region: te, months: v(7, 9), peak: v(8, 8) }],
    blurb: "Ontario watermelons, picked ripe, in the hottest weeks of summer.",
    pick: "Heavy, with a creamy-yellow spot where it lay in the field.",
    keep: "Whole on the counter. Once cut, wrap and refrigerate for 3–4 days.",
    where: ["all", "local"]
  },
  {
    id: "cantaloupe",
    name: "Cantaloupe (muskmelon)",
    kind: "fruit",
    origin: "local",
    art: "melon",
    colors: { main: "#d9c08a", accent: "#a88a5a", leaf: "#4a8a3a" },
    sources: [{ region: te, months: v(8, 9), peak: v(8, 8) }],
    blurb: "Local muskmelons are picked ripe, so they smell like candy.",
    pick: "A strong sweet smell at the stem end, which should be a smooth, clean scar.",
    keep: "Counter until fragrant, then the fridge.",
    where: ["all", "local"]
  },
  {
    id: "nectarines",
    name: "Nectarines",
    kind: "fruit",
    origin: "local",
    art: "peach",
    colors: { main: "#d8343c", accent: "#f6a83a", leaf: "#4a8a3a", dark: "#8a2a2a" },
    sources: [{ region: te, months: v(8, 9), peak: v(8, 8), note: "Niagara orchards, alongside the peaches." }],
    blurb: "Smooth-skinned peaches from Niagara.",
    pick: "Fragrant, with slight give at the shoulders. Red colour is not ripeness.",
    keep: "Counter to ripen, then the fridge for a few days.",
    where: ["all", "local"]
  },
  {
    id: "haskap",
    name: "Haskap berries",
    kind: "fruit",
    origin: "local",
    art: "blueberries",
    colors: { main: "#3a2a6a", accent: "#6a5a9a" },
    sources: [{ region: te, months: v(6, 7), peak: v(6, 6), note: "Ripens around the same time as the first strawberries." }],
    blurb: "Honeyberries: long, blue and tart, somewhere between a blueberry and a raspberry.",
    pick: "Dark blue-purple all the way through. Green flesh means unripe.",
    keep: "Fridge, eat within a few days. They freeze well.",
    where: ["local"]
  },
  {
    id: "currants",
    name: "Red currants",
    kind: "fruit",
    origin: "local",
    art: "grapes",
    colors: { main: "#d8243a", accent: "#f4606a" },
    sources: [{ region: te, months: v(7, 8), peak: v(7, 7) }],
    blurb: "Bright, tart strings of berries for jelly, Rote Grütze and summer pudding.",
    pick: "Glossy and translucent, still on their stems.",
    keep: "Fridge on the stems, up to a week. Strip them off with a fork.",
    where: ["local", "specialty"]
  },
  {
    id: "gooseberries",
    name: "Gooseberries",
    kind: "fruit",
    origin: "local",
    art: "berries",
    colors: { main: "#b8d38a", accent: "#e8f0c0" },
    sources: [{ region: te, months: v(7, 8), peak: v(7, 7) }],
    blurb: "Tart green gooseberries for crumble and Stachelbeerkuchen. Ripe red ones eat fresh.",
    pick: "Firm and green for cooking, soft and blushing for eating.",
    keep: "Fridge, up to a week. Top and tail before using.",
    where: ["local", "specialty"]
  },
  {
    id: "scapes",
    name: "Garlic scapes",
    kind: "veg",
    origin: "local",
    art: "fiddlehead",
    colors: { main: "#6aa83e", accent: "#c9e59a" },
    sources: [{ region: te, months: v(6, 7), peak: v(6, 6), note: "Snapped off the garlic plants in June so the bulbs fatten." }],
    blurb: "The curly flower stalk of hardneck garlic: mild green-garlic flavour for pesto and the grill.",
    pick: "Tender and curling, before the bud swells.",
    keep: "Fridge in a bag, 2–3 weeks.",
    where: ["local", "all"]
  },
  {
    id: "rutabaga",
    name: "Rutabaga",
    kind: "veg",
    origin: "local",
    art: "beet",
    colors: { main: "#e8c860", accent: "#7a4a8a", leaf: "#5a9a3e" },
    sources: [{ region: te, months: v(9, 11), peak: v(10, 11), storage: v(12, 8), note: 'Often sold waxed, and often labelled "turnip".' }],
    blurb: "Sweet, peppery root for mashing with carrots and butter.",
    pick: "Heavy and firm, with smooth skin.",
    keep: "Cool and dark, or the fridge, for weeks.",
    where: ["all", "local"]
  },
  {
    id: "bokchoy",
    name: "Bok choy",
    kind: "veg",
    origin: "local",
    art: "leek",
    colors: { main: "#efeedc", accent: "#4f8a3a", leaf: "#3a7a3a" },
    sources: [{ region: te, months: v(6, 11), peak: v(9, 10) }],
    blurb: "Ontario-grown bok choy and Shanghai choy, best in the cool of fall.",
    pick: "Crisp white stems and bright leaves. Small heads are the most tender.",
    keep: "Fridge in a bag, under a week.",
    where: ["korean", "all", "local"]
  },
  {
    id: "rapini",
    name: "Rapini",
    kind: "veg",
    origin: "local",
    art: "broccoli",
    colors: { main: "#3f7a3a", accent: "#5a9a3e" },
    sources: [{ region: te, months: v(7, 10), peak: v(9, 10) }],
    blurb: "Bitter broccoli raab: blanch it, then sauté with garlic, chilli and olive oil.",
    pick: "Small buds still closed, freshly cut stems.",
    keep: "Fridge wrapped in a damp towel, about 3 days.",
    where: ["italian", "all", "local"]
  },
  {
    id: "daikon",
    name: "Daikon",
    kind: "veg",
    origin: "local",
    art: "carrot",
    colors: { main: "#f4f2e8", accent: "#d8e0c0", leaf: "#5a9a3e" },
    sources: [{ region: te, months: v(6, 11), peak: v(10, 11) }],
    blurb: "Big, mild radish for kkakdugi, pickles and soups. Fall daikon is the crispest.",
    pick: "Heavy and firm, with glossy skin.",
    keep: "Fridge, wrapped, 1–2 weeks.",
    where: ["korean", "all", "local"]
  },
  // ─────────────── Ontario rarities (not in the Foodland guide) ───────────────
  {
    id: "pawpaw",
    name: "Pawpaws",
    kind: "fruit",
    origin: "local",
    art: "mango",
    colors: { main: "#8ab04a", accent: "#d8c860", leaf: "#4a7a3a" },
    sources: [{ region: "Ontario (Carolinian zone)", months: v(9, 10), peak: v(9, 10), note: "Late September to mid-October, from a handful of growers in southwestern Ontario." }],
    blurb: "The largest fruit native to North America, tasting of banana, mango and custard. Too fragile to ship, so look at farmers' markets.",
    pick: "Gives like a ripe peach and smells fruity. Some dark spots are fine.",
    keep: "Ripe ones last 2–3 days in the fridge. Don't eat the skin or seeds.",
    where: ["local"]
  },
  {
    id: "groundcherries",
    name: "Ground cherries",
    kind: "fruit",
    origin: "local",
    art: "husk",
    colors: { main: "#f0b030", accent: "#e8dcb0" },
    sources: [{ region: te, months: v(8, 10), peak: v(8, 9), note: "Late summer until frost." }],
    blurb: "Little golden berries in paper husks, tasting of pineapple and tomato.",
    pick: "Papery tan husks, deep golden fruit. Don't eat green, unripe ones.",
    keep: "In their husks, cool and dry, for weeks.",
    where: ["local"]
  },
  {
    id: "morels",
    name: "Morels",
    kind: "veg",
    origin: "local",
    art: "morel",
    colors: { main: "#c8a878", accent: "#6a4a2a" },
    sources: [{ region: te, months: v(4, 5), peak: v(5, 5), note: "Wild-foraged in spring woods. Supply is never certain." }],
    blurb: "Honeycombed wild mushrooms, the prize of spring foraging.",
    pick: "Hollow all the way through when halved, dry and springy.",
    keep: "Paper bag in the fridge, 2–3 days. Always cook them: raw morels make people sick.",
    where: ["local", "specialty"]
  },
  {
    id: "chanterelles",
    name: "Chanterelles",
    kind: "veg",
    origin: "local",
    art: "mushroom",
    colors: { main: "#e8a830", accent: "#f4d890" },
    sources: [{ region: te, months: v(7, 8), peak: v(7, 7), note: "Foraged from mid-July into early August." }],
    blurb: "Golden, apricot-scented wild mushrooms from Ontario forests.",
    pick: "Firm and dry, with blunt ridges (not true gills) running down the stem.",
    keep: "Paper bag in the fridge, a few days. Brush clean rather than washing.",
    where: ["local", "specialty"]
  },
  // ─────────────────── Ontario year-round (greenhouse / farms) ───────────────────
  {
    id: "mushrooms",
    name: "Mushrooms",
    kind: "veg",
    origin: "yearround",
    art: "mushroom",
    colors: { main: "#b08a64", accent: "#efe4d2" },
    sources: [{ region: te, months: ka, note: "Ontario mushroom farms grow year-round. Wild chanterelles and morels appear seasonally." }],
    blurb: "Grown locally every month. Look for king oysters and shiitake too.",
    pick: "Dry and firm, closed caps for white/cremini.",
    keep: "Paper bag in the fridge, never plastic.",
    where: ["all", "korean"]
  },
  {
    id: "cucumbers",
    name: "Greenhouse cucumbers",
    kind: "veg",
    origin: "yearround",
    art: "cucumber",
    colors: { main: "#3f7a3a", accent: "#8bbf5a" },
    sources: [{ region: "Ontario (Leamington)", months: ka, peak: v(3, 10), note: "Leamington greenhouses. Best spring through fall." }],
    blurb: "Leamington has the largest concentration of greenhouses in North America.",
    pick: "Firm end to end, no soft tips.",
    keep: "Wrapped, warmest part of the fridge.",
    where: ["all"]
  },
  {
    id: "peppers",
    name: "Greenhouse peppers",
    kind: "veg",
    origin: "yearround",
    art: "pepper",
    colors: { main: "#e8a628", accent: "#3f8a3a" },
    sources: [{ region: "Ontario (Leamington)", months: ka, peak: v(3, 11), note: "Field peppers join from July to October." }],
    blurb: "Sweet bells from Leamington, with field peppers for roasting in late summer.",
    pick: "Glossy, heavy, taut skin.",
    keep: "Fridge crisper, about a week.",
    where: ["all"]
  },
  {
    id: "vinetomatoes",
    name: "Tomatoes on the vine",
    kind: "veg",
    origin: "yearround",
    art: "vinetomato",
    colors: { main: "#d93a2a", accent: "#3f8a3a" },
    sources: [{ region: "Ontario (Leamington)", months: ka, peak: v(3, 10) }],
    blurb: "The reliable winter tomato. Fine, but field tomatoes win from July to October.",
    pick: "Fragrant vines, deep colour.",
    keep: "Counter, never fridge.",
    where: ["all"]
  },
  // ───────────────────────────── Imports worth it ─────────────────────────────
  {
    id: "figs",
    name: "Fresh figs",
    kind: "fruit",
    origin: "import",
    art: "fig",
    colors: { main: "#5a2a5a", accent: "#c46a8a", leaf: "#4a7a3a" },
    sources: [
      { region: "Italy (Puglia, Calabria)", months: v(8, 10), peak: v(9, 9), note: "Black Mission-type and green Dottato." },
      { region: "Turkey", months: v(8, 10), peak: v(9, 9), note: "Bursa black figs." }
    ],
    blurb: "Late-summer Mediterranean figs land in Toronto by the flat. Brazil and Peru supply thinner winter figs.",
    pick: "Soft, heavy, drooping necks, a little split skin is fine.",
    keep: "Single layer in the fridge, eat within 2 days.",
    where: ["italian", "specialty", "all"]
  },
  {
    id: "persimmons",
    name: "Persimmons",
    kind: "fruit",
    origin: "import",
    art: "persimmon",
    colors: { main: "#ec7a22", accent: "#f6a44a", leaf: "#5a6a2a" },
    sources: [
      { region: "Spain (Persimon)", months: v(10, 1), peak: v(11, 12) },
      { region: "Italy (kaki)", months: v(10, 12), peak: v(11, 11) },
      { region: "Korea", months: v(10, 12), peak: v(11, 11) }
    ],
    blurb: "Crisp Fuyu eat like apples; Hachiya must be jelly-soft before eating.",
    pick: "Fuyu: firm and deep orange. Hachiya: wait until it feels like a water balloon.",
    keep: "Counter until ripe, then fridge.",
    where: ["all", "italian", "korean"]
  },
  {
    id: "pomegranates",
    name: "Pomegranates",
    kind: "fruit",
    origin: "import",
    art: "pomegranate",
    colors: { main: "#b8202e", accent: "#e8606a" },
    sources: [
      { region: "California", months: v(10, 1), peak: v(10, 11) },
      { region: "Turkey", months: v(9, 12), peak: v(10, 11) }
    ],
    blurb: "Fall to New Year. Heavy fruit means juicy arils.",
    pick: "Heavy, slightly angular, skin taut.",
    keep: "Weeks in the fridge. Arils freeze well.",
    where: ["all"]
  },
  {
    id: "chestnuts",
    name: "Chestnuts",
    kind: "other",
    origin: "import",
    art: "chestnut",
    colors: { main: "#7a4422", accent: "#c4a074" },
    sources: [{ region: "Italy / Portugal", months: v(10, 12), peak: v(10, 11), note: "Look for Italian marroni." }],
    blurb: "Roasting season. Score an X and roast hot.",
    pick: "Glossy, heavy, no rattle or pinholes.",
    keep: "Fridge in a paper bag; they dry out fast.",
    where: ["italian", "specialty", "korean"]
  },
  {
    id: "asianpears",
    name: "Asian pears",
    kind: "fruit",
    origin: "import",
    art: "asianpear",
    colors: { main: "#d9a85a", accent: "#a8783a", leaf: "#4a7a3a" },
    sources: [{ region: "Korea", months: v(9, 12), peak: v(10, 11), note: "Big Korean singo pears around Chuseok." }],
    blurb: "Huge, crisp and juicy Korean pears, often in gift boxes in fall.",
    pick: "Heavy, fragrant, unblemished skin.",
    keep: "Fridge for weeks.",
    where: ["korean"]
  },
  {
    id: "clementines",
    name: "Clementines",
    kind: "fruit",
    origin: "import",
    art: "orange",
    colors: { main: "#f08a1e", accent: "#f8b24a", leaf: "#3f7a3a" },
    sources: [{ region: "Spain / Morocco", months: v(11, 2), peak: v(12, 1) }],
    blurb: "The wooden-box holiday classic.",
    pick: "Heavy, glossy, leaves attached if possible.",
    keep: "Fridge keeps them two weeks.",
    where: ["all"]
  },
  {
    id: "pomelo",
    name: "Pomelo",
    kind: "fruit",
    origin: "import",
    art: "pomelo",
    colors: { main: "#cfd65a", accent: "#f2c4c0", leaf: "#3f7a3a" },
    sources: [{ region: "China / Taiwan", months: v(11, 2), peak: v(12, 2), note: "Peaks around Lunar New Year." }],
    blurb: "Huge, mild, floral citrus. A Lunar New Year staple.",
    pick: "Heavy, fragrant, slightly soft rind.",
    keep: "Counter for a week, fridge longer.",
    where: ["korean", "all"]
  },
  {
    id: "radicchio",
    name: "Radicchio Tardivo",
    kind: "veg",
    origin: "import",
    art: "radicchio",
    colors: { main: "#8a1a3a", accent: "#f4eee6" },
    sources: [{ region: "Italy (Veneto)", months: v(11, 3), peak: v(12, 2), note: "Treviso Tardivo and Castelfranco are winter-only." }],
    blurb: "Bitter, beautiful winter chicories from the Veneto. Grill or braise.",
    pick: "Crisp, bright white ribs.",
    keep: "Fridge in a bag, about a week.",
    where: ["italian", "specialty"]
  },
  {
    id: "fennel",
    name: "Fennel",
    kind: "veg",
    origin: "import",
    art: "fennel",
    colors: { main: "#e8efd0", accent: "#6aa83e", leaf: "#8bc05a" },
    sources: [{ region: "Italy", months: v(10, 4), peak: v(12, 2), note: "Ontario fennel is around in late summer." }],
    blurb: "Sweet anise crunch for winter salads, best paired with citrus.",
    pick: "Tight, white, heavy bulbs; fresh fronds.",
    keep: "Fridge, about a week.",
    where: ["italian", "all"]
  },
  {
    id: "chileancherries",
    name: "Chilean cherries",
    kind: "fruit",
    origin: "import",
    art: "cherry",
    colors: { main: "#7a1428", accent: "#c4405a", leaf: "#3f8a3a" },
    sources: [{ region: "Chile", months: v(12, 2), peak: v(12, 1), note: "Counter-season cherries, mostly December to February." }],
    blurb: "Big dark southern-hemisphere cherries arrive for the holidays.",
    pick: "Firm, dark, green stems.",
    keep: "Fridge, unwashed.",
    where: ["all", "korean"]
  },
  {
    id: "kiwi",
    name: "Kiwi",
    kind: "fruit",
    origin: "import",
    art: "kiwi",
    colors: { main: "#7ab03a", accent: "#f2ecc0", dark: "#6a4a2a" },
    sources: [{ region: "Italy", months: v(11, 4), peak: v(12, 2), note: "Italy is a top kiwi grower. New Zealand covers summer." }],
    blurb: "Italian kiwis fill the winter gap; gold kiwis are a treat.",
    pick: "Slight give, no wrinkles.",
    keep: "Ripen on the counter, then fridge.",
    where: ["all", "italian"]
  },
  {
    id: "meyer",
    name: "Meyer lemons",
    kind: "fruit",
    origin: "import",
    art: "lemon",
    colors: { main: "#f5c63a", accent: "#f8dc6a", leaf: "#3f7a3a" },
    sources: [{ region: "California", months: v(12, 3), peak: v(1, 2) }],
    blurb: "Thin-skinned, floral, sweeter lemons for curd and preserving.",
    pick: "Deep egg-yolk yellow, smooth and fragrant.",
    keep: "Fridge, 2 weeks.",
    where: ["specialty", "all"]
  },
  {
    id: "caracara",
    name: "Cara Cara oranges",
    kind: "fruit",
    origin: "import",
    art: "citrushalf",
    colors: { main: "#f08a1e", accent: "#f27a6a" },
    sources: [{ region: "California", months: v(12, 4), peak: v(1, 3) }],
    blurb: "Pink-fleshed navels, low acid, berry-sweet.",
    pick: "Heavy, firm, bright skin.",
    keep: "Fridge, 2–3 weeks.",
    where: ["all"]
  },
  {
    id: "bloodoranges",
    name: "Blood oranges",
    kind: "fruit",
    origin: "import",
    art: "citrushalf",
    colors: { main: "#d8602a", accent: "#9a1a2a" },
    sources: [
      { region: "Italy (Sicily: Tarocco, Moro)", months: v(1, 4), peak: v(2, 3), note: "Sicilian Tarocco are the prize." },
      { region: "California", months: v(12, 4), peak: v(2, 3) }
    ],
    blurb: "Raspberry-tinged winter citrus. Sicilian Tarocco are worth seeking.",
    pick: "Heavy, with a red blush on the skin.",
    keep: "Fridge, 2 weeks.",
    where: ["italian", "all", "specialty"]
  },
  {
    id: "sumo",
    name: "Sumo citrus",
    kind: "fruit",
    origin: "import",
    art: "orange",
    colors: { main: "#f0861a", accent: "#f6b04a", leaf: "#3f7a3a" },
    sources: [{ region: "California", months: v(1, 4), peak: v(2, 3), note: "Dekopon mandarin with a topknot." }],
    blurb: "Big, easy-peel, very sweet mandarin with a knobby top.",
    pick: "Heavy and fragrant. Bumpy skin is normal.",
    keep: "Counter for days, fridge longer.",
    where: ["all", "korean", "specialty"]
  },
  {
    id: "artichokes",
    name: "Artichokes",
    kind: "veg",
    origin: "import",
    art: "artichoke",
    colors: { main: "#6a8a4a", accent: "#8a5a7a" },
    sources: [
      { region: "Italy", months: v(2, 5), peak: v(3, 4), note: "Look for small purple Italian ones." },
      { region: "California", months: v(3, 5), peak: v(4, 4) }
    ],
    blurb: "Spring artichokes, including small purple Italian varieties.",
    pick: "Tight, squeaky leaves, heavy.",
    keep: "Fridge, sprinkled with water, in a bag.",
    where: ["italian", "all"]
  },
  {
    id: "ataulfo",
    name: "Ataulfo mangoes",
    kind: "fruit",
    origin: "import",
    art: "mango",
    colors: { main: "#f2c02a", accent: "#f6d65a", leaf: "#4a7a3a" },
    sources: [{ region: "Mexico", months: v(2, 8), peak: v(4, 6), note: "Also sold as honey or Champagne mangoes." }],
    blurb: "Buttery, fibre-free honey mangoes by the case in spring.",
    pick: "Deep yellow and slightly wrinkled means ready.",
    keep: "Counter to ripen.",
    where: ["all", "korean"]
  },
  {
    id: "alphonso",
    name: "Alphonso mangoes",
    kind: "fruit",
    origin: "import",
    art: "mango",
    colors: { main: "#f2a42a", accent: "#e8682a", leaf: "#4a7a3a" },
    sources: [{ region: "India", months: v(4, 6), peak: v(5, 5), note: "Usually sold by the box at South Asian grocers." }],
    blurb: "The king of mangoes, saffron-fleshed and intensely fragrant. Short season.",
    pick: "Strong aroma at the stem, slight give.",
    keep: "Ripen in the box at room temperature.",
    where: ["southasian", "specialty"]
  },
  {
    id: "fava",
    name: "Fava beans",
    kind: "veg",
    origin: "import",
    art: "pod",
    colors: { main: "#7ab04a", accent: "#c9e59a" },
    sources: [{ region: "Italy / Mexico", months: v(4, 6), peak: v(5, 5), note: "Ontario favas show up at markets in July." }],
    blurb: "Spring favas with pecorino is the classic Roman snack.",
    pick: "Firm, plump, bright pods.",
    keep: "Fridge in pods, a few days.",
    where: ["italian"]
  },
  {
    id: "lychee",
    name: "Lychees",
    kind: "fruit",
    origin: "import",
    art: "lychee",
    colors: { main: "#d8434a", accent: "#8a1a2a", leaf: "#4a7a3a" },
    sources: [{ region: "China / Vietnam / Mexico", months: v(5, 7), peak: v(6, 6) }],
    blurb: "Floral, juicy and sold by the branch in early summer.",
    pick: "Red-pink skin, still on stems, no browning.",
    keep: "Fridge in a bag, under a week.",
    where: ["korean", "all"]
  },
  {
    id: "apricots",
    name: "Apricots",
    kind: "fruit",
    origin: "import",
    art: "peach",
    colors: { main: "#f6a83a", accent: "#e8703a", leaf: "#4a8a3a", dark: "#a0602a" },
    sources: [
      { region: "British Columbia", months: v(7, 8), peak: v(7, 7) },
      { region: "California", months: v(5, 7), peak: v(6, 6) }
    ],
    blurb: "Okanagan apricots in July are the best you can get here.",
    pick: "Deep orange, fragrant, slight give.",
    keep: "Counter to ripen, then eat.",
    where: ["all"]
  },
  // ───────────────────────────── Further afield ─────────────────────────────
  {
    id: "quince",
    name: "Quinces",
    kind: "fruit",
    origin: "import",
    art: "pear",
    colors: { main: "#e8c840", accent: "#c8a830", leaf: "#4a7a3a" },
    sources: [{ region: "Turkey", months: v(10, 12), peak: v(10, 11) }],
    blurb: "Rock-hard and perfumed: poach, bake or cook into membrillo. Too hard and astringent to eat raw.",
    pick: "Yellow, with a heady scent. Some grey fuzz is normal.",
    keep: "Cool room for weeks. It will scent the whole kitchen.",
    where: ["italian", "specialty", "all"]
  },
  {
    id: "pricklypear",
    name: "Prickly pears",
    kind: "fruit",
    origin: "import",
    art: "pricklypear",
    colors: { main: "#d8503a", accent: "#f0a040" },
    sources: [{ region: "Italy (Sicily)", months: v(8, 11), peak: v(9, 10), note: 'The early "agostani" come in August. The prized late "bastardoni" follow in autumn.' }],
    blurb: "Sicilian fichi d'India: sweet, melon-like and full of crunchy seeds.",
    pick: "Bright colour, slight give. Handle with gloves: the tiny spines get everywhere.",
    keep: "Fridge, a few days. Peel with a knife and fork.",
    where: ["italian", "specialty"]
  },
  {
    id: "jujube",
    name: "Jujubes",
    kind: "fruit",
    origin: "import",
    art: "plum",
    colors: { main: "#9a4a2a", accent: "#c8a050", leaf: "#4a7a3a", dark: "#5a2a1a" },
    sources: [{ region: "California", months: v(9, 10), peak: v(9, 10) }],
    blurb: "Crisp as a little apple when fresh, then wrinkling sweet like a date as they dry.",
    pick: "Crunchy and half-brown for eating fresh.",
    keep: "Fridge to keep the crunch, or leave out to wrinkle.",
    where: ["korean", "specialty"]
  },
  {
    id: "cherimoya",
    name: "Cherimoya",
    kind: "fruit",
    origin: "import",
    art: "artichoke",
    colors: { main: "#8ab04a", accent: "#c8d890" },
    sources: [{ region: "Spain (Granada coast)", months: v(9, 12), peak: v(11, 12) }],
    blurb: "Custard apple: creamy, with notes of banana, pineapple and vanilla. Eat it chilled with a spoon.",
    pick: "Gives like a ripe avocado. Skin turning olive-brown is fine.",
    keep: "Counter to ripen, then a day or two in the fridge. Spit out the seeds: they are not edible.",
    where: ["specialty", "all"]
  },
  {
    id: "koreanmelon",
    name: "Korean melons (chamoe)",
    kind: "fruit",
    origin: "import",
    art: "koreanmelon",
    colors: { main: "#f0c830", accent: "#f4f0d8" },
    sources: [{ region: "Korea", months: v(6, 8), peak: v(6, 7), note: "Shops here also stock chamoe grown in California or Mexico." }],
    blurb: "Yellow, white-striped melons, crisp like a cucumber with a honeyed middle.",
    pick: "Deep yellow, firm and sweet-smelling.",
    keep: "Fridge, up to a week.",
    where: ["korean"]
  },
  {
    id: "greenalmonds",
    name: "Green almonds",
    kind: "other",
    origin: "import",
    art: "plum",
    colors: { main: "#9ac85a", accent: "#c9e59a", leaf: "#4a7a3a", dark: "#5a7a3a" },
    sources: [{ region: "California / Mediterranean", months: v(4, 6), peak: v(4, 5) }],
    blurb: "Fuzzy unripe almonds, eaten whole with salt, or for the jelly-soft nut inside before the shell hardens.",
    pick: "Early in the season the whole thing is tender. Later, only the nut inside.",
    keep: "Fridge in a bag, about a week.",
    where: ["specialty"]
  },
  {
    id: "durian",
    name: "Durian",
    kind: "fruit",
    origin: "import",
    art: "durian",
    colors: { main: "#a8a040", accent: "#6a6a2a" },
    sources: [{ region: "Thailand", months: v(4, 7), peak: v(5, 6), note: "Monthong is the main export variety. Frozen durian is sold the rest of the year." }],
    blurb: "The king of fruits: custardy, sweet and famously pungent.",
    pick: "Strong smell at the stem, seams just starting to open, heavy for its size.",
    keep: "Eat within a day or two of opening. Wrap tightly.",
    where: ["korean"]
  },
  {
    id: "mangosteen",
    name: "Mangosteen",
    kind: "fruit",
    origin: "import",
    art: "mangosteen",
    colors: { main: "#5a1a3a", accent: "#8a3a5a", leaf: "#5a7a3a" },
    sources: [{ region: "Thailand", months: v(4, 9), peak: v(5, 7) }],
    blurb: "The queen of fruits: snowy, tangy-sweet segments inside a purple shell.",
    pick: "The shell gives slightly when pressed. Rock-hard ones have dried out.",
    keep: "Counter, and eat within a few days.",
    where: ["korean"]
  },
  {
    id: "rambutan",
    name: "Rambutan",
    kind: "fruit",
    origin: "import",
    art: "rambutan",
    colors: { main: "#d8343c", accent: "#8ab04a" },
    sources: [{ region: "Thailand", months: v(5, 9), peak: v(6, 7) }],
    blurb: "The hairy cousin of the lychee, with translucent, juicy flesh.",
    pick: "Bright red with fresh green hairs. Black, dry hairs mean old fruit.",
    keep: "Fridge in a bag, 2–3 days.",
    where: ["korean"]
  },
  {
    id: "longan",
    name: "Longans",
    kind: "fruit",
    origin: "import",
    art: "berries",
    colors: { main: "#c8a060", accent: "#e8d0a0" },
    sources: [{ region: "Thailand (north)", months: v(6, 9), peak: v(7, 8) }],
    blurb: '"Dragon eye": smaller and muskier than lychee, sold by the branch.',
    pick: "Tan and firm, still on the branch, no mould at the stems.",
    keep: "Fridge in a bag, under a week.",
    where: ["korean"]
  },
  {
    id: "dates",
    name: "Fresh Barhi dates",
    kind: "fruit",
    origin: "import",
    art: "dates",
    colors: { main: "#e8c030", accent: "#a86a2a" },
    sources: [{ region: "California (Coachella Valley)", months: v(8, 9), peak: v(8, 8), note: "A four-to-six-week season, sold on the branch." }],
    blurb: "Fresh yellow dates: crunchy, sweet with a little astringency, ripening to soft amber.",
    pick: "Fully yellow and crunchy, or with a few turning brown for softer sweetness.",
    keep: "Fridge on the branch, or leave out to ripen soft.",
    where: ["specialty"]
  }
], v1 = [
  // Her regular stores, listed first for every item.
  { id: "healthy-planet-yonge", name: "Healthy Planet", area: "Yonge & Eglinton", near: "2529 Yonge St, north of Eglinton", nearDe: "Yonge St 2529, nördlich der Eglinton", tags: ["all", "specialty"], url: "https://www.healthyplanetcanada.com/", urlKind: "site", favorite: !0, tracker: "Healthy Planet", color: "#5f9a3a" },
  { id: "ambrosia-avenue", name: "Ambrosia", area: "North York", near: "1725 Avenue Rd, north of Lawrence", nearDe: "Avenue Rd 1725, nördlich der Lawrence", tags: ["all", "specialty"], favorite: !0, tracker: "Ambrosia", color: "#8e6bbf" },
  { id: "nofrills-yeg", name: "No Frills", area: "Yonge & Eglinton", near: "near Yonge & Eglinton", nearDe: "bei Yonge & Eglinton", tags: ["all"], url: "https://www.nofrills.ca/print-flyer", favorite: !0, tracker: "No Frills (Yonge & Eglinton)", color: "#e0a72a" },
  // Annex
  { id: "fiesta", name: "Fiesta Farms", area: "Annex", near: "Christie St, south of Dupont", tags: ["all", "italian", "local"], url: "https://fiestafarms.ca/", urlKind: "site", note: "Independent. Strong on Ontario and Italian produce.", nearDe: "Christie St, südlich der Dupont", noteDe: "Unabhängiger Laden. Stark bei Ware aus Ontario und Italien." },
  { id: "loblaws-dupont", name: "Loblaws", area: "Annex", near: "Dupont & Christie", tags: ["all"], url: "https://www.loblaws.ca/print-flyer" },
  { id: "metro-bloor", name: "Metro", area: "Annex", near: "Bloor & Spadina", tags: ["all"], url: "https://www.metro.ca/en/flyer" },
  { id: "wf-yorkville", name: "Whole Foods", area: "Annex", near: "Yorkville, Avenue Rd & Bloor", tags: ["all", "specialty"], url: "https://www.wholefoodsmarket.com/sales-flyer" },
  { id: "wychwood", name: "The Stop's Farmers' Market", area: "Annex", near: "Wychwood Barns, 601 Christie St", tags: ["local"], note: "Every Saturday, all year, 8 am to 1 pm.", nearDe: "Wychwood Barns, Christie St 601", noteDe: "Jeden Samstag, das ganze Jahr, 8 bis 13 Uhr." },
  // Yonge & Eglinton
  { id: "metro-yeg", name: "Metro", area: "Yonge & Eglinton", near: "Yonge Eglinton Centre", tags: ["all"], url: "https://www.metro.ca/en/flyer" },
  { id: "loblaws-stclair", name: "Loblaws", area: "Yonge & Eglinton", near: "Yonge & St Clair", tags: ["all"], url: "https://www.loblaws.ca/print-flyer" },
  { id: "pusateris", name: "Pusateri's", area: "Yonge & Eglinton", near: "Avenue Rd, north of Lawrence", tags: ["italian", "specialty"], url: "https://www.pusateris.com/", urlKind: "site", note: "Pricey, but reliably carries Italian imports.", nearDe: "Avenue Rd, nördlich der Lawrence", noteDe: "Teuer, aber zuverlässig mit italienischen Importen." },
  // North York
  { id: "hmart", name: "H Mart", area: "North York", near: "5545 Yonge St, at Finch", nearDe: "Yonge St 5545, an der Finch", tags: ["all", "korean"], note: "Korean pears, persimmons, napa cabbage, citrus gift boxes. A second store opened at 5803 Yonge (Cummer) in September 2026.", noteDe: "Koreanische Birnen, Kakis, Chinakohl, Zitrus-Geschenkboxen. Eine zweite Filiale gibt es seit September 2026 an der Yonge St 5803 (Cummer)." },
  { id: "nofrills-sheppard", name: "Nick's No Frills", area: "North York", near: "4771 Yonge St, at Sheppard", nearDe: "Yonge St 4771, an der Sheppard", tags: ["all"], url: "https://www.nofrills.ca/print-flyer", note: "Opened September 2026 in the former Whole Foods.", noteDe: "Seit September 2026 in der ehemaligen Whole-Foods-Filiale." },
  { id: "loblaws-bayview", name: "Loblaws", area: "North York", near: "Bayview Village", tags: ["all"], url: "https://www.loblaws.ca/print-flyer" }
], Zx = [
  { area: "Annex", postal: "M5R" },
  { area: "Yonge & Eglinton", postal: "M4P" },
  { area: "North York", postal: "M2N" }
];
function Qx(e) {
  const t = e.near.replace(/^near /, "");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${e.name} ${t} Toronto`)}`;
}
function kh(e, t) {
  return `https://flipp.com/en-ca/search/${encodeURIComponent(e)}?postal_code=${t}`;
}
const Cd = v1.filter((e) => e.favorite);
function Vx(e) {
  return v1.filter((t) => !t.favorite && t.tags.some((n) => e.includes(n)));
}
const Yx = /\b(juices?|juicy drink|smoothies?|frozen|dried|canned|chips|crisps|cereal|granola|bars?|cookies?|muffins?|breads?|loaf|yogh?o?urts?|ice cream|jams?|jelly|preserves?|sauces?|soups?|salsa|ketchup|capsules?|tablets?|softgels?|vitamins?|supplements?|probiotics?|chewables?|powders?|extracts?|oils?|teas?|cleaners?|soaps?|shampoo|lotion|candles?|popcorn|seeds?|pie mix|purees?|pouch(es)?|cand(y|ies)|gumm(y|ies)|kombucha|drinks?|beverages?|wine|cider|vinegar|kefir|cheese|crackers?|pies?(?! pumpkin)|tarts?|cakes?|spread|dressing|dips?|hummus|baby food|flavou?r(ed)?|scented|urinary|bladder|d-mannose|trays?|platters?|ready to cook|glazed|eggnog|toast)\b|\d+\s*ml\b/i, j1 = {
  maple: { find: ["maple"], re: /maple syrup/i, not: /table syrup|pancake syrup/i },
  ramps: { find: ["ramp", "wild leek"], re: /\bramps\b|wild leeks?/i },
  rhubarb: { find: ["rhubarb"], re: /rhubarb/i },
  fiddleheads: { find: ["fiddlehead"], re: /fiddlehead/i },
  asparagus: { find: ["asparagus"], re: /asparagus/i },
  strawberries: { find: ["strawberr"], re: /strawberr/i, not: /tomato/i },
  peas: { find: ["snap pea", "snow pea", "green pea", "sugar snap"], re: /(snap|snow|green|shelling) peas?\b|sugar snaps?/i },
  lettuce: { find: ["lettuce", "romaine", "mesclun", "spring mix", "arugula"], re: /lettuce|romaine|mesclun|spring mix|arugula/i, not: /kit/i },
  cherries: { find: ["cherr"], re: /\bcherr(y|ies)\b/i, not: /tomato|chile|maraschino|ground/i },
  raspberries: { find: ["raspberr"], re: /raspberr/i },
  blueberries: { find: ["blueberr"], re: /blueberr/i },
  corn: { find: ["corn"], re: /\bcorn\b/i, not: /flakes?|starch|tortilla|corned|syrup|meal|kernels?|dogs?|nuts?/i },
  zucchini: { find: ["zucchini"], re: /zucchini/i, not: /noodles?/i },
  tomatoes: {
    find: ["tomato"],
    re: /\btomato(es)?\b/i,
    not: /vine|grape|cherry|paste|diced|crushed|strained|stewed|sun.?dried|whole peeled/i
  },
  peaches: { find: ["peach"], re: /\bpeach(es)?\b/i, not: /mango|nectar|cups?/i },
  plums: { find: ["plum"], re: /\bplums?\b/i, not: /tomato/i },
  pears: { find: ["pear"], re: /\bpears?\b/i, not: /asian|nashi|korean|cups?|prickly|cactus/i },
  apples: { find: ["apple"], re: /\bapples?\b/i, not: /applewood|apple ?sauce|crisp|custard/i },
  // Our item is Concord grapes; ordinary seedless table grapes are something else.
  grapes: { find: ["concord", "niagara grape", "coronation"], re: /concord|niagara grapes?|coronation grapes?/i },
  garlic: { find: ["garlic"], re: /\bgarlic\b/i, not: /salt|butter|aioli|minced|chopped|naan|breadsticks?|bouillon/i },
  broccoli: { find: ["broccoli"], re: /broccoli/i, not: /slaw|raab|rabe/i },
  cauliflower: { find: ["cauliflower"], re: /cauliflower/i, not: /rice|pizza|crust|bites|wings/i },
  kale: { find: ["kale"], re: /\bkale\b/i },
  carrots: { find: ["carrot"], re: /\bcarrots?\b/i },
  // "Beet root" in the natural-food flyers is usually a powder or juice.
  beets: { find: ["beet"], re: /\bbeets\b/i },
  potatoes: { find: ["potato"], re: /\bpotato(es)?\b/i, not: /sweet|fries|tots|hash|mashed|salad|wedges|skins|gnocchi|perogies|pierogi|betty crocker|scalloped|au gratin|instant/i },
  onions: { find: ["onion"], re: /\bonions?\b/i, not: /rings?|green onion|soup/i },
  leeks: { find: ["leek"], re: /\bleeks?\b/i, not: /wild/i },
  sweetpotato: { find: ["sweet potato", "sweet-potato"], re: /sweet[- ]potato/i, not: /fries|tots/i },
  pumpkin: { find: ["pumpkin"], re: /pumpkin/i, not: /spice|latte|loaf/i },
  squash: {
    find: ["squash", "butternut", "acorn", "delicata", "kabocha"],
    re: /squash|butternut|delicata|kabocha|\bacorn\b/i,
    not: /ravioli|pasta|pumpkin/i
  },
  brussels: { find: ["brussels"], re: /brussels/i },
  cranberries: { find: ["cranberr"], re: /cranberr/i, not: /cocktail|blend/i },
  cabbage: { find: ["cabbage", "napa", "savoy"], re: /cabbage|\bnapa\b|savoy/i, not: /rolls?|slaw|kimchi/i },
  parsnips: { find: ["parsnip"], re: /parsnip/i },
  mushrooms: {
    find: ["mushroom"],
    re: /mushroom/i,
    not: /gravy|lion'?s mane|reishi|chaga|cordyceps|turkey tail|coffee|cream of/i
  },
  cucumbers: { find: ["cucumber"], re: /cucumber/i, not: /pickles?|dill|tzatziki/i },
  peppers: {
    find: ["pepper"],
    re: /\b(bell|sweet|red|yellow|orange|green|mini|field|greenhouse)\b[^,]*\bpeppers?\b|\bpeppers\b/i,
    not: /black pepper|peppercorns?|jalape|chil[ei]|hot pepper|stuffed|roasted red|jack|ground|flakes?/i
  },
  vinetomatoes: { find: ["vine"], re: /tomato[^,]*\bon (the )?vine\b|\bvine\b[^,]*tomato|\bTOV\b/i },
  figs: { find: ["fig"], re: /\bfigs?\b/i, not: /newton/i },
  persimmons: { find: ["persimmon", "kaki", "sharon"], re: /persimmon|\bkaki\b|sharon fruit/i },
  pomegranates: { find: ["pomegranate"], re: /pomegranate/i, not: /molasses/i },
  chestnuts: { find: ["chestnut"], re: /chestnut/i, not: /water chestnut/i },
  asianpears: { find: ["asian pear", "nashi", "korean pear", "singo"], re: /asian pears?|nashi|korean pears?|singo/i },
  clementines: { find: ["clementine", "mandarin", "tangerine"], re: /clementines?|mandarins?|tangerines?/i, not: /syrup|cups?|segments/i },
  pomelo: { find: ["pomelo"], re: /pomelo/i },
  radicchio: { find: ["radicchio", "treviso"], re: /radicchio|treviso/i },
  fennel: { find: ["fennel"], re: /fennel/i },
  chileancherries: { find: ["cherr"], re: /\bcherr(y|ies)\b/i, not: /tomato|maraschino|ground/i },
  kiwi: { find: ["kiwi"], re: /\bkiwis?\b|kiwifruit/i },
  meyer: { find: ["meyer"], re: /meyer lemons?/i },
  caracara: { find: ["cara cara"], re: /cara ?cara/i },
  bloodoranges: { find: ["blood orange"], re: /blood oranges?/i },
  sumo: { find: ["sumo"], re: /\bsumo\b/i },
  artichokes: { find: ["artichoke"], re: /artichokes?/i, not: /hearts|marinated|jar/i },
  ataulfo: { find: ["ataulfo", "honey mango", "champagne mango"], re: /ataulfo|honey mangoe?s?|champagne mangoe?s?/i },
  alphonso: { find: ["alphonso"], re: /alphonso/i },
  fava: { find: ["fava", "broad bean"], re: /\bfava\b|broad beans?/i },
  lychee: { find: ["lychee", "litchi"], re: /lychees?|litchis?/i },
  apricots: { find: ["apricot"], re: /apricots?/i },
  beans: {
    find: ["green bean", "yellow bean", "wax bean", "string bean", "french bean", "runner bean"],
    re: /\b(green|yellow|wax|snap|string|french|runner) beans?\b/i,
    not: /baked|kidney|black|chick|refried|edamame|lima/i
  },
  radishes: { find: ["radish"], re: /\bradish(es)?\b/i, not: /daikon|korean|oriental|lo bok|kimchi/i },
  spinach: { find: ["spinach"], re: /spinach/i, not: /pasta|wraps?|spanakopita|artichoke|ravioli|tortellini/i },
  eggplant: { find: ["eggplant", "aubergine"], re: /eggplants?|aubergines?/i, not: /parm|baba/i },
  celery: { find: ["celery"], re: /\bcelery\b/i, not: /salt|root|celeriac/i },
  watermelon: { find: ["watermelon"], re: /watermelon/i },
  cantaloupe: { find: ["cantaloupe", "muskmelon"], re: /cantaloupes?|muskmelons?/i },
  nectarines: { find: ["nectarine"], re: /nectarines?/i },
  haskap: { find: ["haskap", "honeyberr"], re: /haskap|honeyberr/i },
  // Plain "currants" on a flyer are usually the dried Zante kind.
  currants: { find: ["currant"], re: /\b(red|white|fresh) currants?\b/i },
  gooseberries: { find: ["gooseberr"], re: /gooseberr/i, not: /cape|golden/i },
  scapes: { find: ["scape"], re: /garlic scapes?/i },
  rutabaga: { find: ["rutabaga", "turnip"], re: /rutabagas?|waxed turnips?/i },
  bokchoy: { find: ["bok choy", "pak choi", "shanghai"], re: /bok ?choy|pak ?choi|shanghai (bok )?choy/i },
  rapini: { find: ["rapini", "raab", "rabe"], re: /rapini|broccoli ra(ab|be)/i },
  daikon: { find: ["daikon", "korean radish", "lo bok"], re: /daikon|korean radish|lo bok/i, not: /kimchi|pickled/i },
  pawpaw: { find: ["pawpaw", "paw paw"], re: /\bpaw ?paws?\b/i },
  groundcherries: { find: ["ground cherr", "groundcherr", "physalis"], re: /ground ?cherr|physalis/i },
  morels: { find: ["morel"], re: /\bmorels?\b/i },
  chanterelles: { find: ["chanterelle"], re: /chanterelles?/i },
  quince: { find: ["quince"], re: /\bquinces?\b/i, not: /paste|membrillo/i },
  pricklypear: { find: ["prickly pear", "cactus pear"], re: /prickly pears?|cactus pears?/i },
  // "Jujubes" in a supermarket flyer are almost always the candy.
  jujube: { find: ["jujube"], re: /(fresh|chinese|korean) jujubes?/i },
  cherimoya: { find: ["cherimoya", "custard apple"], re: /cherimoyas?|custard apples?/i },
  koreanmelon: { find: ["korean melon", "chamoe"], re: /korean melons?|chamoe/i },
  greenalmonds: { find: ["green almond"], re: /green almonds?/i },
  durian: { find: ["durian"], re: /durians?/i },
  mangosteen: { find: ["mangosteen"], re: /mangosteens?/i },
  rambutan: { find: ["rambutan"], re: /rambutans?/i },
  longan: { find: ["longan"], re: /longans?/i },
  dates: { find: ["barhi", "barhee", "fresh date"], re: /barh(i|ee)|fresh dates?|dates on the (branch|vine)/i }
}, Jx = /chile|chilean/i;
function qx(e, t) {
  var r;
  const n = j1[e];
  return !(!n || !n.re.test(t) || Yx.test(t) || (r = n.not) != null && r.test(t) || e === "chileancherries" && !Jx.test(t));
}
const Xx = [...new Set(Object.values(j1).flatMap((e) => e.find))], $1 = "/api/toronto", wh = { lb: 1, g: 1 / 453.592, kg: 2.20462, oz: 1 / 16 };
function Nn(e) {
  if (e.price_unit === "lb") return { cents: e.price_cents, per: "lb" };
  if (e.size_value && e.size_unit && wh[e.size_unit]) {
    const t = e.size_value * wh[e.size_unit];
    return { cents: Math.round(e.price_cents / t), per: "lb" };
  }
  return e.price_unit === "ea" ? { cents: e.price_cents, per: "ea" } : null;
}
const xi = (e) => `$${(e / 100).toFixed(2)}`;
function b1(e) {
  const t = xi(e.price_cents);
  return e.price_unit === "lb" ? `${t}/lb` : e.size_value && e.size_unit ? `${t} · ${e.size_value} ${e.size_unit}` : e.price_unit === "ea" ? `${t}/ea` : t;
}
const ek = () => {
  const e = /* @__PURE__ */ new Date();
  return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
}, Ld = (e, t = ek()) => !!e.valid_to && e.valid_to >= t;
async function tk(e) {
  const t = new Date(Date.now() - 3456e7).toISOString().slice(0, 10), n = Cd.map((l) => l.tracker).filter((l) => !!l), r = `${$1}/api/flyer-prices?stores=${encodeURIComponent(n.join(","))}&match=${encodeURIComponent(Xx.join(","))}&since=${t}`, s = await fetch(r, { signal: e });
  if (!s.ok) throw new Error(`tracker answered ${s.status}`);
  const { rows: a } = await s.json(), o = /* @__PURE__ */ new Map();
  for (const l of In) {
    const c = a.filter((u) => qx(l.id, `${u.brand ?? ""} ${u.name}`));
    c.length && o.set(l.id, c);
  }
  return o;
}
async function S1(e) {
  const t = await fetch(`${$1}/api/ttc-alerts`, { signal: e });
  if (!t.ok) throw new Error(`tracker answered ${t.status}`);
  return await t.json();
}
const Gn = (e) => e.header.replace(/^[^:]{1,40}:\s*/, ""), D = (e, t, n) => ({ name: e, x: t, y: n }), Sn = [
  {
    id: "1",
    name: "Yonge-University",
    colour: "#f8c300",
    ink: "#2e2618",
    trains: 1,
    stations: [
      D("Vaughan Metropolitan Centre", -7.6, 17.2),
      D("Highway 407", -7.2, 16.2),
      D("Pioneer Village", -6.8, 15.2),
      D("York University", -6.4, 14.2),
      D("Finch West", -6, 13),
      D("Downsview Park", -5.4, 12),
      D("Sheppard West", -5, 11),
      D("Wilson", -4.6, 10),
      D("Yorkdale", -4.2, 9),
      D("Lawrence West", -3.8, 8),
      D("Glencairn", -3.4, 7),
      D("Cedarvale", -3, 6),
      D("St Clair West", -2.6, 4),
      D("Dupont", -2.3, 2),
      D("Spadina", -2, 0),
      D("St George", -1, 0),
      D("Museum", -1, -1),
      D("Queen's Park", -1, -2),
      D("St Patrick", -1, -3),
      D("Osgoode", -1, -4),
      D("St Andrew", -1, -5),
      D("Union", 0, -6),
      D("King", 1, -5),
      D("Queen", 1, -4),
      D("TMU", 1, -3),
      D("College", 1, -2),
      D("Wellesley", 1, -1),
      D("Bloor-Yonge", 1, 0),
      D("Rosedale", 1, 1.5),
      D("Summerhill", 1, 2.8),
      D("St Clair", 1, 4),
      D("Davisville", 1, 5),
      D("Eglinton", 1, 6),
      D("Lawrence", 1, 7.6),
      D("York Mills", 1, 8.8),
      D("Sheppard-Yonge", 1, 10),
      D("North York Centre", 1, 11),
      D("Finch", 1, 12)
    ]
  },
  {
    id: "2",
    name: "Bloor-Danforth",
    colour: "#00923f",
    ink: "#ffffff",
    trains: 1,
    stations: [
      D("Kipling", -16, 0),
      D("Islington", -15, 0),
      D("Royal York", -14, 0),
      D("Old Mill", -13, 0),
      D("Jane", -12, 0),
      D("Runnymede", -11, 0),
      D("High Park", -10, 0),
      D("Keele", -9, 0),
      D("Dundas West", -8, 0),
      D("Lansdowne", -7, 0),
      D("Dufferin", -6, 0),
      D("Ossington", -5, 0),
      D("Christie", -4, 0),
      D("Bathurst", -3, 0),
      D("Spadina", -2, 0),
      D("St George", -1, 0),
      D("Bay", 0, 0),
      D("Bloor-Yonge", 1, 0),
      D("Sherbourne", 2, 0),
      D("Castle Frank", 3, 0),
      D("Broadview", 4.2, 0),
      D("Chester", 5.2, 0),
      D("Pape", 6.2, 0),
      D("Donlands", 7.2, 0),
      D("Greenwood", 8.2, 0),
      D("Coxwell", 9.2, 0),
      D("Woodbine", 10.2, 0),
      D("Main Street", 11.2, 0),
      D("Victoria Park", 12.2, 0.3),
      D("Warden", 13.2, 0.8),
      D("Kennedy", 14, 1.6)
    ]
  },
  {
    id: "4",
    name: "Sheppard",
    colour: "#a21a68",
    ink: "#ffffff",
    trains: 1,
    stations: [D("Sheppard-Yonge", 1, 10), D("Bayview", 2.5, 10), D("Bessarion", 3.6, 10), D("Leslie", 4.6, 10), D("Don Mills", 6, 10)]
  },
  {
    id: "5",
    name: "Eglinton",
    colour: "#f37021",
    ink: "#ffffff",
    trains: 1,
    stations: [
      D("Mount Dennis", -9, 6.6),
      D("Keelesdale", -8, 6.4),
      D("Caledonia", -7, 6.2),
      D("Fairbank", -5.7, 6),
      D("Oakwood", -4.4, 6),
      D("Cedarvale", -3, 6),
      D("Forest Hill", -2, 6),
      D("Chaplin", -1, 6),
      D("Avenue", 0, 6),
      D("Eglinton", 1, 6),
      D("Mount Pleasant", 2, 6),
      D("Leaside", 3, 6),
      D("Laird", 4, 6),
      D("Sunnybrook Park", 5, 6),
      D("Don Valley", 6, 6),
      D("Aga Khan Park & Museum", 7, 6),
      D("Wynford", 8, 6),
      D("Sloane", 9, 5.6),
      D("O'Connor", 10, 5.2),
      D("Pharmacy", 11, 4.8),
      D("Hakimi Lebovic", 12, 4.4),
      D("Golden Mile", 12.8, 4),
      D("Birchmount", 13.4, 3.3),
      D("Ionview", 13.8, 2.4),
      D("Kennedy", 14, 1.6)
    ]
  },
  {
    id: "6",
    name: "Finch West",
    colour: "#969594",
    ink: "#ffffff",
    trains: 1,
    stations: [
      D("Humber College", -19.6, 14),
      D("Westmore", -18.8, 13.4),
      D("Martin Grove", -18, 13),
      D("Albion", -17.2, 13),
      D("Stevenson", -16.4, 13),
      D("Mount Olive", -15.6, 13),
      D("Rowntree Mills", -14.8, 13),
      D("Pearldale", -14, 13),
      D("Duncanwoods", -13.2, 13),
      D("Milvan-Rumike", -12.4, 13),
      D("Emery", -11.6, 13),
      D("Signet-Arrow", -10.8, 13),
      D("Norfinch-Oakdale", -10, 13),
      D("Jane and Finch", -9.2, 13),
      D("Driftwood", -8.4, 13),
      D("Tobermory", -7.6, 13),
      D("Sentinel", -6.8, 13),
      D("Finch West", -6, 13)
    ]
  }
], nk = {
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
function zo(e) {
  const t = e.toLowerCase().replace(/[.'’]/g, "").replace(/ stations?$/, "").replace(/\s+/g, " ").trim();
  return nk[t] ?? t;
}
function vh(e, t) {
  if (!t) return -1;
  const n = zo(t);
  return e.stations.findIndex((r) => zo(r.name) === n);
}
function rk() {
  const e = /* @__PURE__ */ new Map();
  for (const t of Sn)
    for (const n of t.stations) {
      const r = e.get(n.name);
      r ? r.lines.push(t.id) : e.set(n.name, { ...n, lines: [t.id] });
    }
  return [...e.values()];
}
const sk = /move slower than usual/i, ik = /* @__PURE__ */ new Set(["Subway", "LRT", "Light Rail"]), ak = (e, t) => (!e.start || Date.parse(e.start) <= t + 6e4) && (!e.end || Date.parse(e.end) > t), ok = /\bno (?:subway |train |lrt )?service\b/i, lk = /\bnightly\b|\bevery night\b|\beach night\b/i, ck = /\bthis weekend\b|\bSaturday and Sunday\b|\ball weekend\b/i, uk = /\b(?:starting|beginning|from)\s+(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*([ap])\.?\s?m\b/i;
function dk(e) {
  if (e.effect === "NO_SERVICE" || !ok.test(e.header)) return null;
  if (lk.test(e.header)) {
    const t = uk.exec(e.header);
    if (!t) return null;
    const n = Number(t[1]) % 12 + (t[3].toLowerCase() === "p" ? 12 : 0), r = Number(t[2] ?? 0);
    return { nightly: { from: n * 60 + r, text: `${t[1]}:${t[2] ?? "00"} ${t[3].toLowerCase()}.m.` } };
  }
  return ck.test(e.header) ? { weekend: !0 } : null;
}
function fk(e) {
  const t = new Intl.DateTimeFormat("en-CA", { hour: "numeric", minute: "numeric", weekday: "short", hourCycle: "h23", timeZone: "America/Toronto" }).formatToParts(new Date(e)), n = (s) => {
    var a;
    return ((a = t.find((o) => o.type === s)) == null ? void 0 : a.value) ?? "";
  }, r = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(n("weekday").slice(0, 3));
  return { min: Number(n("hour")) * 60 + Number(n("minute")), dow: r };
}
function hk(e, t) {
  const { min: n, dow: r } = fk(t);
  if ("weekend" in e)
    return { closed: r === 6 || r === 0 || r === 1 && n < 120, soon: "Closed this weekend" };
  const s = (r === 0 ? 8 : 6) * 60, { from: a, text: o } = e.nightly;
  return { closed: a > s ? n >= a || n < s : n >= a && n < s, soon: `Closes ${o} tonight` };
}
function pk(e) {
  return e.effect === "NO_EFFECT" ? "clear" : sk.test(e.header) ? "slow" : e.effect === "NO_SERVICE" ? "closed" : e.effect === "REDUCED_SERVICE" || e.effect === "MODIFIED_SERVICE" ? "notice" : "delay";
}
const mk = (e) => ik.has(e.type ?? "") || /^Line [1-6]\b/i.test(e.header);
function M1(e, t = Date.now()) {
  const n = e.alerts.filter((c) => ak(c, t)), r = [], s = {};
  for (const c of n) {
    if (c.kind !== "route" || !mk(c)) continue;
    const u = dk(c), f = u ? hk(u, t) : null;
    for (const h of Sn) {
      if (!c.routes.includes(h.id)) continue;
      const d = h.stations.length - 1;
      let y = vh(h, c.stopStart ?? c.stopEnd), g = vh(h, c.stopEnd ?? c.stopStart);
      !c.stopStart && !c.stopEnd && (y = 0, g = d), (y < 0 || g < 0) && (y = 0, g = d);
      const k = f != null && f.closed ? "closed" : pk(c);
      f && !f.closed && (s[h.id] = f.soon), r.push({ line: h.id, from: Math.min(y, g), to: Math.max(y, g), kind: k, alert: c });
    }
  }
  const a = new Map(Sn.flatMap((c) => c.stations).map((c) => [zo(c.name), c.name])), o = [];
  for (const c of n) {
    if (c.kind !== "access") continue;
    const u = a.get(zo(c.header.split(":")[0]));
    u && o.push({ station: u, what: c.type ?? "", alert: c });
  }
  const l = {};
  for (const c of Sn) {
    const u = r.filter((h) => h.line === c.id), f = (h) => h.from === 0 && h.to === c.stations.length - 1;
    l[c.id] = u.some((h) => h.kind === "closed" && f(h)) ? "closed" : u.some((h) => h.kind === "closed") ? "part" : u.some((h) => h.kind === "delay") ? "delay" : u.some((h) => h.kind === "slow") ? "slow" : "normal";
  }
  return { stretches: r, outages: o, state: l, soon: s };
}
var Rs = {};
/**
 * @license React
 * react-dom-server-legacy.browser.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var C1 = E;
function fe(e) {
  for (var t = "https://reactjs.org/docs/error-decoder.html?invariant=" + e, n = 1; n < arguments.length; n++) t += "&args[]=" + encodeURIComponent(arguments[n]);
  return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
}
var $t = Object.prototype.hasOwnProperty, gk = /^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/, jh = {}, $h = {};
function L1(e) {
  return $t.call($h, e) ? !0 : $t.call(jh, e) ? !1 : gk.test(e) ? $h[e] = !0 : (jh[e] = !0, !1);
}
function kt(e, t, n, r, s, a, o) {
  this.acceptsBooleans = t === 2 || t === 3 || t === 4, this.attributeName = r, this.attributeNamespace = s, this.mustUseProperty = n, this.propertyName = e, this.type = t, this.sanitizeURL = a, this.removeEmptyString = o;
}
var it = {};
"children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(e) {
  it[e] = new kt(e, 0, !1, e, null, !1, !1);
});
[["acceptCharset", "accept-charset"], ["className", "class"], ["htmlFor", "for"], ["httpEquiv", "http-equiv"]].forEach(function(e) {
  var t = e[0];
  it[t] = new kt(t, 1, !1, e[1], null, !1, !1);
});
["contentEditable", "draggable", "spellCheck", "value"].forEach(function(e) {
  it[e] = new kt(e, 2, !1, e.toLowerCase(), null, !1, !1);
});
["autoReverse", "externalResourcesRequired", "focusable", "preserveAlpha"].forEach(function(e) {
  it[e] = new kt(e, 2, !1, e, null, !1, !1);
});
"allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(e) {
  it[e] = new kt(e, 3, !1, e.toLowerCase(), null, !1, !1);
});
["checked", "multiple", "muted", "selected"].forEach(function(e) {
  it[e] = new kt(e, 3, !0, e, null, !1, !1);
});
["capture", "download"].forEach(function(e) {
  it[e] = new kt(e, 4, !1, e, null, !1, !1);
});
["cols", "rows", "size", "span"].forEach(function(e) {
  it[e] = new kt(e, 6, !1, e, null, !1, !1);
});
["rowSpan", "start"].forEach(function(e) {
  it[e] = new kt(e, 5, !1, e.toLowerCase(), null, !1, !1);
});
var Ed = /[\-:]([a-z])/g;
function Nd(e) {
  return e[1].toUpperCase();
}
"accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(e) {
  var t = e.replace(
    Ed,
    Nd
  );
  it[t] = new kt(t, 1, !1, e, null, !1, !1);
});
"xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(e) {
  var t = e.replace(Ed, Nd);
  it[t] = new kt(t, 1, !1, e, "http://www.w3.org/1999/xlink", !1, !1);
});
["xml:base", "xml:lang", "xml:space"].forEach(function(e) {
  var t = e.replace(Ed, Nd);
  it[t] = new kt(t, 1, !1, e, "http://www.w3.org/XML/1998/namespace", !1, !1);
});
["tabIndex", "crossOrigin"].forEach(function(e) {
  it[e] = new kt(e, 1, !1, e.toLowerCase(), null, !1, !1);
});
it.xlinkHref = new kt("xlinkHref", 1, !1, "xlink:href", "http://www.w3.org/1999/xlink", !0, !1);
["src", "href", "action", "formAction"].forEach(function(e) {
  it[e] = new kt(e, 1, !1, e.toLowerCase(), null, !0, !0);
});
var Va = {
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
}, yk = ["Webkit", "ms", "Moz", "O"];
Object.keys(Va).forEach(function(e) {
  yk.forEach(function(t) {
    t = t + e.charAt(0).toUpperCase() + e.substring(1), Va[t] = Va[e];
  });
});
var xk = /["'&<>]/;
function mt(e) {
  if (typeof e == "boolean" || typeof e == "number") return "" + e;
  e = "" + e;
  var t = xk.exec(e);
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
var kk = /([A-Z])/g, wk = /^ms-/, pu = Array.isArray;
function Cn(e, t) {
  return { insertionMode: e, selectedValue: t };
}
function vk(e, t, n) {
  switch (t) {
    case "select":
      return Cn(1, n.value != null ? n.value : n.defaultValue);
    case "svg":
      return Cn(2, null);
    case "math":
      return Cn(3, null);
    case "foreignObject":
      return Cn(1, null);
    case "table":
      return Cn(4, null);
    case "thead":
    case "tbody":
    case "tfoot":
      return Cn(5, null);
    case "colgroup":
      return Cn(7, null);
    case "tr":
      return Cn(6, null);
  }
  return 4 <= e.insertionMode || e.insertionMode === 0 ? Cn(1, null) : e;
}
var bh = /* @__PURE__ */ new Map();
function E1(e, t, n) {
  if (typeof n != "object") throw Error(fe(62));
  t = !0;
  for (var r in n) if ($t.call(n, r)) {
    var s = n[r];
    if (s != null && typeof s != "boolean" && s !== "") {
      if (r.indexOf("--") === 0) {
        var a = mt(r);
        s = mt(("" + s).trim());
      } else {
        a = r;
        var o = bh.get(a);
        o !== void 0 || (o = mt(a.replace(kk, "-$1").toLowerCase().replace(wk, "-ms-")), bh.set(a, o)), a = o, s = typeof s == "number" ? s === 0 || $t.call(Va, r) ? "" + s : s + "px" : mt(("" + s).trim());
      }
      t ? (t = !1, e.push(' style="', a, ":", s)) : e.push(";", a, ":", s);
    }
  }
  t || e.push('"');
}
function Ft(e, t, n, r) {
  switch (n) {
    case "style":
      E1(e, t, r);
      return;
    case "defaultValue":
    case "defaultChecked":
    case "innerHTML":
    case "suppressContentEditableWarning":
    case "suppressHydrationWarning":
      return;
  }
  if (!(2 < n.length) || n[0] !== "o" && n[0] !== "O" || n[1] !== "n" && n[1] !== "N") {
    if (t = it.hasOwnProperty(n) ? it[n] : null, t !== null) {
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
          r === !0 ? e.push(" ", n, '=""') : r !== !1 && e.push(" ", n, '="', mt(r), '"');
          break;
        case 5:
          isNaN(r) || e.push(" ", n, '="', mt(r), '"');
          break;
        case 6:
          !isNaN(r) && 1 <= r && e.push(" ", n, '="', mt(r), '"');
          break;
        default:
          t.sanitizeURL && (r = "" + r), e.push(" ", n, '="', mt(r), '"');
      }
    } else if (L1(n)) {
      switch (typeof r) {
        case "function":
        case "symbol":
          return;
        case "boolean":
          if (t = n.toLowerCase().slice(0, 5), t !== "data-" && t !== "aria-") return;
      }
      e.push(" ", n, '="', mt(r), '"');
    }
  }
}
function Ya(e, t, n) {
  if (t != null) {
    if (n != null) throw Error(fe(60));
    if (typeof t != "object" || !("__html" in t)) throw Error(fe(61));
    t = t.__html, t != null && e.push("" + t);
  }
}
function jk(e) {
  var t = "";
  return C1.Children.forEach(e, function(n) {
    n != null && (t += n);
  }), t;
}
function tc(e, t, n, r) {
  e.push(mn(n));
  var s = n = null, a;
  for (a in t) if ($t.call(t, a)) {
    var o = t[a];
    if (o != null) switch (a) {
      case "children":
        n = o;
        break;
      case "dangerouslySetInnerHTML":
        s = o;
        break;
      default:
        Ft(e, r, a, o);
    }
  }
  return e.push(">"), Ya(e, s, n), typeof n == "string" ? (e.push(mt(n)), null) : n;
}
var $k = /^[a-zA-Z][a-zA-Z:_\.\-\d]*$/, Sh = /* @__PURE__ */ new Map();
function mn(e) {
  var t = Sh.get(e);
  if (t === void 0) {
    if (!$k.test(e)) throw Error(fe(65, e));
    t = "<" + e, Sh.set(e, t);
  }
  return t;
}
function bk(e, t, n, r, s) {
  switch (t) {
    case "select":
      e.push(mn("select"));
      var a = null, o = null;
      for (f in n) if ($t.call(n, f)) {
        var l = n[f];
        if (l != null) switch (f) {
          case "children":
            a = l;
            break;
          case "dangerouslySetInnerHTML":
            o = l;
            break;
          case "defaultValue":
          case "value":
            break;
          default:
            Ft(e, r, f, l);
        }
      }
      return e.push(">"), Ya(e, o, a), a;
    case "option":
      o = s.selectedValue, e.push(mn("option"));
      var c = l = null, u = null, f = null;
      for (a in n) if ($t.call(n, a)) {
        var h = n[a];
        if (h != null) switch (a) {
          case "children":
            l = h;
            break;
          case "selected":
            u = h;
            break;
          case "dangerouslySetInnerHTML":
            f = h;
            break;
          case "value":
            c = h;
          default:
            Ft(e, r, a, h);
        }
      }
      if (o != null) if (n = c !== null ? "" + c : jk(l), pu(o)) {
        for (r = 0; r < o.length; r++)
          if ("" + o[r] === n) {
            e.push(' selected=""');
            break;
          }
      } else "" + o === n && e.push(' selected=""');
      else u && e.push(' selected=""');
      return e.push(">"), Ya(e, f, l), l;
    case "textarea":
      e.push(mn("textarea")), f = o = a = null;
      for (l in n) if ($t.call(n, l) && (c = n[l], c != null)) switch (l) {
        case "children":
          f = c;
          break;
        case "value":
          a = c;
          break;
        case "defaultValue":
          o = c;
          break;
        case "dangerouslySetInnerHTML":
          throw Error(fe(91));
        default:
          Ft(
            e,
            r,
            l,
            c
          );
      }
      if (a === null && o !== null && (a = o), e.push(">"), f != null) {
        if (a != null) throw Error(fe(92));
        if (pu(f) && 1 < f.length) throw Error(fe(93));
        a = "" + f;
      }
      return typeof a == "string" && a[0] === `
` && e.push(`
`), a !== null && e.push(mt("" + a)), null;
    case "input":
      e.push(mn("input")), c = f = l = a = null;
      for (o in n) if ($t.call(n, o) && (u = n[o], u != null)) switch (o) {
        case "children":
        case "dangerouslySetInnerHTML":
          throw Error(fe(399, "input"));
        case "defaultChecked":
          c = u;
          break;
        case "defaultValue":
          l = u;
          break;
        case "checked":
          f = u;
          break;
        case "value":
          a = u;
          break;
        default:
          Ft(e, r, o, u);
      }
      return f !== null ? Ft(e, r, "checked", f) : c !== null && Ft(e, r, "checked", c), a !== null ? Ft(e, r, "value", a) : l !== null && Ft(e, r, "value", l), e.push("/>"), null;
    case "menuitem":
      e.push(mn("menuitem"));
      for (var d in n) if ($t.call(n, d) && (a = n[d], a != null)) switch (d) {
        case "children":
        case "dangerouslySetInnerHTML":
          throw Error(fe(400));
        default:
          Ft(e, r, d, a);
      }
      return e.push(">"), null;
    case "title":
      e.push(mn("title")), a = null;
      for (h in n) if ($t.call(n, h) && (o = n[h], o != null)) switch (h) {
        case "children":
          a = o;
          break;
        case "dangerouslySetInnerHTML":
          throw Error(fe(434));
        default:
          Ft(e, r, h, o);
      }
      return e.push(">"), a;
    case "listing":
    case "pre":
      e.push(mn(t)), o = a = null;
      for (c in n) if ($t.call(n, c) && (l = n[c], l != null)) switch (c) {
        case "children":
          a = l;
          break;
        case "dangerouslySetInnerHTML":
          o = l;
          break;
        default:
          Ft(e, r, c, l);
      }
      if (e.push(">"), o != null) {
        if (a != null) throw Error(fe(60));
        if (typeof o != "object" || !("__html" in o)) throw Error(fe(61));
        n = o.__html, n != null && (typeof n == "string" && 0 < n.length && n[0] === `
` ? e.push(`
`, n) : e.push("" + n));
      }
      return typeof a == "string" && a[0] === `
` && e.push(`
`), a;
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
      e.push(mn(t));
      for (var y in n) if ($t.call(n, y) && (a = n[y], a != null)) switch (y) {
        case "children":
        case "dangerouslySetInnerHTML":
          throw Error(fe(399, t));
        default:
          Ft(e, r, y, a);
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
      return tc(
        e,
        n,
        t,
        r
      );
    case "html":
      return s.insertionMode === 0 && e.push("<!DOCTYPE html>"), tc(e, n, t, r);
    default:
      if (t.indexOf("-") === -1 && typeof n.is != "string") return tc(e, n, t, r);
      e.push(mn(t)), o = a = null;
      for (u in n) if ($t.call(n, u) && (l = n[u], l != null)) switch (u) {
        case "children":
          a = l;
          break;
        case "dangerouslySetInnerHTML":
          o = l;
          break;
        case "style":
          E1(e, r, l);
          break;
        case "suppressContentEditableWarning":
        case "suppressHydrationWarning":
          break;
        default:
          L1(u) && typeof l != "function" && typeof l != "symbol" && e.push(" ", u, '="', mt(l), '"');
      }
      return e.push(">"), Ya(e, o, a), a;
  }
}
function Mh(e, t, n) {
  if (e.push('<!--$?--><template id="'), n === null) throw Error(fe(395));
  return e.push(n), e.push('"></template>');
}
function Sk(e, t, n, r) {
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
      throw Error(fe(397));
  }
}
function Mk(e, t) {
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
      throw Error(fe(397));
  }
}
var Ck = /[<\u2028\u2029]/g;
function nc(e) {
  return JSON.stringify(e).replace(Ck, function(t) {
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
function Lk(e, t) {
  return t = t === void 0 ? "" : t, { bootstrapChunks: [], startInlineScript: "<script>", placeholderPrefix: t + "P:", segmentPrefix: t + "S:", boundaryPrefix: t + "B:", idPrefix: t, nextSuspenseID: 0, sentCompleteSegmentFunction: !1, sentCompleteBoundaryFunction: !1, sentClientRenderFunction: !1, generateStaticMarkup: e };
}
function Ch(e, t, n, r) {
  return n.generateStaticMarkup ? (e.push(mt(t)), !1) : (t === "" ? e = r : (r && e.push("<!-- -->"), e.push(mt(t)), e = !0), e);
}
var ki = Object.assign, Ek = Symbol.for("react.element"), N1 = Symbol.for("react.portal"), A1 = Symbol.for("react.fragment"), T1 = Symbol.for("react.strict_mode"), F1 = Symbol.for("react.profiler"), I1 = Symbol.for("react.provider"), R1 = Symbol.for("react.context"), z1 = Symbol.for("react.forward_ref"), _1 = Symbol.for("react.suspense"), D1 = Symbol.for("react.suspense_list"), P1 = Symbol.for("react.memo"), Ad = Symbol.for("react.lazy"), Nk = Symbol.for("react.scope"), Ak = Symbol.for("react.debug_trace_mode"), Tk = Symbol.for("react.legacy_hidden"), Fk = Symbol.for("react.default_value"), Lh = Symbol.iterator;
function mu(e) {
  if (e == null) return null;
  if (typeof e == "function") return e.displayName || e.name || null;
  if (typeof e == "string") return e;
  switch (e) {
    case A1:
      return "Fragment";
    case N1:
      return "Portal";
    case F1:
      return "Profiler";
    case T1:
      return "StrictMode";
    case _1:
      return "Suspense";
    case D1:
      return "SuspenseList";
  }
  if (typeof e == "object") switch (e.$$typeof) {
    case R1:
      return (e.displayName || "Context") + ".Consumer";
    case I1:
      return (e._context.displayName || "Context") + ".Provider";
    case z1:
      var t = e.render;
      return e = e.displayName, e || (e = t.displayName || t.name || "", e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef"), e;
    case P1:
      return t = e.displayName || null, t !== null ? t : mu(e.type) || "Memo";
    case Ad:
      t = e._payload, e = e._init;
      try {
        return mu(e(t));
      } catch {
      }
  }
  return null;
}
var O1 = {};
function Eh(e, t) {
  if (e = e.contextTypes, !e) return O1;
  var n = {}, r;
  for (r in e) n[r] = t[r];
  return n;
}
var Rr = null;
function yl(e, t) {
  if (e !== t) {
    e.context._currentValue2 = e.parentValue, e = e.parent;
    var n = t.parent;
    if (e === null) {
      if (n !== null) throw Error(fe(401));
    } else {
      if (n === null) throw Error(fe(401));
      yl(e, n);
    }
    t.context._currentValue2 = t.value;
  }
}
function B1(e) {
  e.context._currentValue2 = e.parentValue, e = e.parent, e !== null && B1(e);
}
function W1(e) {
  var t = e.parent;
  t !== null && W1(t), e.context._currentValue2 = e.value;
}
function K1(e, t) {
  if (e.context._currentValue2 = e.parentValue, e = e.parent, e === null) throw Error(fe(402));
  e.depth === t.depth ? yl(e, t) : K1(e, t);
}
function H1(e, t) {
  var n = t.parent;
  if (n === null) throw Error(fe(402));
  e.depth === n.depth ? yl(e, n) : H1(e, n), t.context._currentValue2 = t.value;
}
function _o(e) {
  var t = Rr;
  t !== e && (t === null ? W1(e) : e === null ? B1(t) : t.depth === e.depth ? yl(t, e) : t.depth > e.depth ? K1(t, e) : H1(t, e), Rr = e);
}
var Nh = { isMounted: function() {
  return !1;
}, enqueueSetState: function(e, t) {
  e = e._reactInternals, e.queue !== null && e.queue.push(t);
}, enqueueReplaceState: function(e, t) {
  e = e._reactInternals, e.replace = !0, e.queue = [t];
}, enqueueForceUpdate: function() {
} };
function Ah(e, t, n, r) {
  var s = e.state !== void 0 ? e.state : null;
  e.updater = Nh, e.props = n, e.state = s;
  var a = { queue: [], replace: !1 };
  e._reactInternals = a;
  var o = t.contextType;
  if (e.context = typeof o == "object" && o !== null ? o._currentValue2 : r, o = t.getDerivedStateFromProps, typeof o == "function" && (o = o(n, s), s = o == null ? s : ki({}, s, o), e.state = s), typeof t.getDerivedStateFromProps != "function" && typeof e.getSnapshotBeforeUpdate != "function" && (typeof e.UNSAFE_componentWillMount == "function" || typeof e.componentWillMount == "function")) if (t = e.state, typeof e.componentWillMount == "function" && e.componentWillMount(), typeof e.UNSAFE_componentWillMount == "function" && e.UNSAFE_componentWillMount(), t !== e.state && Nh.enqueueReplaceState(e, e.state, null), a.queue !== null && 0 < a.queue.length) if (t = a.queue, o = a.replace, a.queue = null, a.replace = !1, o && t.length === 1) e.state = t[0];
  else {
    for (a = o ? t[0] : e.state, s = !0, o = o ? 1 : 0; o < t.length; o++) {
      var l = t[o];
      l = typeof l == "function" ? l.call(e, a, n, r) : l, l != null && (s ? (s = !1, a = ki({}, a, l)) : ki(a, l));
    }
    e.state = a;
  }
  else a.queue = null;
}
var Ik = { id: 1, overflow: "" };
function gu(e, t, n) {
  var r = e.id;
  e = e.overflow;
  var s = 32 - Ja(r) - 1;
  r &= ~(1 << s), n += 1;
  var a = 32 - Ja(t) + s;
  if (30 < a) {
    var o = s - s % 5;
    return a = (r & (1 << o) - 1).toString(32), r >>= o, s -= o, { id: 1 << 32 - Ja(t) + s | n << s | r, overflow: a + e };
  }
  return { id: 1 << a | n << s | r, overflow: e };
}
var Ja = Math.clz32 ? Math.clz32 : _k, Rk = Math.log, zk = Math.LN2;
function _k(e) {
  return e >>>= 0, e === 0 ? 32 : 31 - (Rk(e) / zk | 0) | 0;
}
function Dk(e, t) {
  return e === t && (e !== 0 || 1 / e === 1 / t) || e !== e && t !== t;
}
var Pk = typeof Object.is == "function" ? Object.is : Dk, Pn = null, Td = null, qa = null, Me = null, si = !1, Do = !1, Oi = 0, ar = null, xl = 0;
function Mr() {
  if (Pn === null) throw Error(fe(321));
  return Pn;
}
function Th() {
  if (0 < xl) throw Error(fe(312));
  return { memoizedState: null, queue: null, next: null };
}
function Fd() {
  return Me === null ? qa === null ? (si = !1, qa = Me = Th()) : (si = !0, Me = qa) : Me.next === null ? (si = !1, Me = Me.next = Th()) : (si = !0, Me = Me.next), Me;
}
function Id() {
  Td = Pn = null, Do = !1, qa = null, xl = 0, Me = ar = null;
}
function U1(e, t) {
  return typeof t == "function" ? t(e) : t;
}
function Fh(e, t, n) {
  if (Pn = Mr(), Me = Fd(), si) {
    var r = Me.queue;
    if (t = r.dispatch, ar !== null && (n = ar.get(r), n !== void 0)) {
      ar.delete(r), r = Me.memoizedState;
      do
        r = e(r, n.action), n = n.next;
      while (n !== null);
      return Me.memoizedState = r, [r, t];
    }
    return [Me.memoizedState, t];
  }
  return e = e === U1 ? typeof t == "function" ? t() : t : n !== void 0 ? n(t) : t, Me.memoizedState = e, e = Me.queue = { last: null, dispatch: null }, e = e.dispatch = Ok.bind(null, Pn, e), [Me.memoizedState, e];
}
function Ih(e, t) {
  if (Pn = Mr(), Me = Fd(), t = t === void 0 ? null : t, Me !== null) {
    var n = Me.memoizedState;
    if (n !== null && t !== null) {
      var r = n[1];
      e: if (r === null) r = !1;
      else {
        for (var s = 0; s < r.length && s < t.length; s++) if (!Pk(t[s], r[s])) {
          r = !1;
          break e;
        }
        r = !0;
      }
      if (r) return n[0];
    }
  }
  return e = e(), Me.memoizedState = [e, t], e;
}
function Ok(e, t, n) {
  if (25 <= xl) throw Error(fe(301));
  if (e === Pn) if (Do = !0, e = { action: n, next: null }, ar === null && (ar = /* @__PURE__ */ new Map()), n = ar.get(t), n === void 0) ar.set(t, e);
  else {
    for (t = n; t.next !== null; ) t = t.next;
    t.next = e;
  }
}
function Bk() {
  throw Error(fe(394));
}
function wa() {
}
var Rh = { readContext: function(e) {
  return e._currentValue2;
}, useContext: function(e) {
  return Mr(), e._currentValue2;
}, useMemo: Ih, useReducer: Fh, useRef: function(e) {
  Pn = Mr(), Me = Fd();
  var t = Me.memoizedState;
  return t === null ? (e = { current: e }, Me.memoizedState = e) : t;
}, useState: function(e) {
  return Fh(U1, e);
}, useInsertionEffect: wa, useLayoutEffect: function() {
}, useCallback: function(e, t) {
  return Ih(function() {
    return e;
  }, t);
}, useImperativeHandle: wa, useEffect: wa, useDebugValue: wa, useDeferredValue: function(e) {
  return Mr(), e;
}, useTransition: function() {
  return Mr(), [
    !1,
    Bk
  ];
}, useId: function() {
  var e = Td.treeContext, t = e.overflow;
  e = e.id, e = (e & ~(1 << 32 - Ja(e) - 1)).toString(32) + t;
  var n = Xa;
  if (n === null) throw Error(fe(404));
  return t = Oi++, e = ":" + n.idPrefix + "R" + e, 0 < t && (e += "H" + t.toString(32)), e + ":";
}, useMutableSource: function(e, t) {
  return Mr(), t(e._source);
}, useSyncExternalStore: function(e, t, n) {
  if (n === void 0) throw Error(fe(407));
  return n();
} }, Xa = null, rc = C1.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentDispatcher;
function Wk(e) {
  return console.error(e), null;
}
function ii() {
}
function Kk(e, t, n, r, s, a, o, l, c) {
  var u = [], f = /* @__PURE__ */ new Set();
  return t = { destination: null, responseState: t, progressiveChunkSize: r === void 0 ? 12800 : r, status: 0, fatalError: null, nextSegmentId: 0, allPendingTasks: 0, pendingRootTasks: 0, completedRootSegment: null, abortableTasks: f, pingedTasks: u, clientRenderedBoundaries: [], completedBoundaries: [], partialBoundaries: [], onError: s === void 0 ? Wk : s, onAllReady: ii, onShellReady: o === void 0 ? ii : o, onShellError: ii, onFatalError: ii }, n = Po(t, 0, null, n, !1, !1), n.parentFlushed = !0, e = Rd(t, e, null, n, f, O1, null, Ik), u.push(e), t;
}
function Rd(e, t, n, r, s, a, o, l) {
  e.allPendingTasks++, n === null ? e.pendingRootTasks++ : n.pendingTasks++;
  var c = { node: t, ping: function() {
    var u = e.pingedTasks;
    u.push(c), u.length === 1 && Q1(e);
  }, blockedBoundary: n, blockedSegment: r, abortSet: s, legacyContext: a, context: o, treeContext: l };
  return s.add(c), c;
}
function Po(e, t, n, r, s, a) {
  return { status: 0, id: -1, index: t, parentFlushed: !1, chunks: [], children: [], formatContext: r, boundary: n, lastPushedText: s, textEmbedded: a };
}
function Bi(e, t) {
  if (e = e.onError(t), e != null && typeof e != "string") throw Error('onError returned something with a type other than "string". onError should return a string and may return null or undefined but must not return anything else. It received something of type "' + typeof e + '" instead');
  return e;
}
function Oo(e, t) {
  var n = e.onShellError;
  n(t), n = e.onFatalError, n(t), e.destination !== null ? (e.status = 2, e.destination.destroy(t)) : (e.status = 1, e.fatalError = t);
}
function zh(e, t, n, r, s) {
  for (Pn = {}, Td = t, Oi = 0, e = n(r, s); Do; ) Do = !1, Oi = 0, xl += 1, Me = null, e = n(r, s);
  return Id(), e;
}
function _h(e, t, n, r) {
  var s = n.render(), a = r.childContextTypes;
  if (a != null) {
    var o = t.legacyContext;
    if (typeof n.getChildContext != "function") r = o;
    else {
      n = n.getChildContext();
      for (var l in n) if (!(l in a)) throw Error(fe(108, mu(r) || "Unknown", l));
      r = ki({}, o, n);
    }
    t.legacyContext = r, _t(e, t, s), t.legacyContext = o;
  } else _t(e, t, s);
}
function Dh(e, t) {
  if (e && e.defaultProps) {
    t = ki({}, t), e = e.defaultProps;
    for (var n in e) t[n] === void 0 && (t[n] = e[n]);
    return t;
  }
  return t;
}
function yu(e, t, n, r, s) {
  if (typeof n == "function") if (n.prototype && n.prototype.isReactComponent) {
    s = Eh(n, t.legacyContext);
    var a = n.contextType;
    a = new n(r, typeof a == "object" && a !== null ? a._currentValue2 : s), Ah(a, n, r, s), _h(e, t, a, n);
  } else {
    a = Eh(n, t.legacyContext), s = zh(e, t, n, r, a);
    var o = Oi !== 0;
    if (typeof s == "object" && s !== null && typeof s.render == "function" && s.$$typeof === void 0) Ah(s, n, r, a), _h(e, t, s, n);
    else if (o) {
      r = t.treeContext, t.treeContext = gu(r, 1, 0);
      try {
        _t(e, t, s);
      } finally {
        t.treeContext = r;
      }
    } else _t(e, t, s);
  }
  else if (typeof n == "string") {
    switch (s = t.blockedSegment, a = bk(s.chunks, n, r, e.responseState, s.formatContext), s.lastPushedText = !1, o = s.formatContext, s.formatContext = vk(o, n, r), xu(e, t, a), s.formatContext = o, n) {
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
      case Tk:
      case Ak:
      case T1:
      case F1:
      case A1:
        _t(e, t, r.children);
        return;
      case D1:
        _t(e, t, r.children);
        return;
      case Nk:
        throw Error(fe(343));
      case _1:
        e: {
          n = t.blockedBoundary, s = t.blockedSegment, a = r.fallback, r = r.children, o = /* @__PURE__ */ new Set();
          var l = { id: null, rootSegmentID: -1, parentFlushed: !1, pendingTasks: 0, forceClientRender: !1, completedSegments: [], byteSize: 0, fallbackAbortableTasks: o, errorDigest: null }, c = Po(e, s.chunks.length, l, s.formatContext, !1, !1);
          s.children.push(c), s.lastPushedText = !1;
          var u = Po(e, 0, null, s.formatContext, !1, !1);
          u.parentFlushed = !0, t.blockedBoundary = l, t.blockedSegment = u;
          try {
            if (xu(
              e,
              t,
              r
            ), e.responseState.generateStaticMarkup || u.lastPushedText && u.textEmbedded && u.chunks.push("<!-- -->"), u.status = 1, Bo(l, u), l.pendingTasks === 0) break e;
          } catch (f) {
            u.status = 4, l.forceClientRender = !0, l.errorDigest = Bi(e, f);
          } finally {
            t.blockedBoundary = n, t.blockedSegment = s;
          }
          t = Rd(e, a, n, c, o, t.legacyContext, t.context, t.treeContext), e.pingedTasks.push(t);
        }
        return;
    }
    if (typeof n == "object" && n !== null) switch (n.$$typeof) {
      case z1:
        if (r = zh(e, t, n.render, r, s), Oi !== 0) {
          n = t.treeContext, t.treeContext = gu(n, 1, 0);
          try {
            _t(e, t, r);
          } finally {
            t.treeContext = n;
          }
        } else _t(e, t, r);
        return;
      case P1:
        n = n.type, r = Dh(n, r), yu(e, t, n, r, s);
        return;
      case I1:
        if (s = r.children, n = n._context, r = r.value, a = n._currentValue2, n._currentValue2 = r, o = Rr, Rr = r = { parent: o, depth: o === null ? 0 : o.depth + 1, context: n, parentValue: a, value: r }, t.context = r, _t(e, t, s), e = Rr, e === null) throw Error(fe(403));
        r = e.parentValue, e.context._currentValue2 = r === Fk ? e.context._defaultValue : r, e = Rr = e.parent, t.context = e;
        return;
      case R1:
        r = r.children, r = r(n._currentValue2), _t(e, t, r);
        return;
      case Ad:
        s = n._init, n = s(n._payload), r = Dh(n, r), yu(
          e,
          t,
          n,
          r,
          void 0
        );
        return;
    }
    throw Error(fe(130, n == null ? n : typeof n, ""));
  }
}
function _t(e, t, n) {
  if (t.node = n, typeof n == "object" && n !== null) {
    switch (n.$$typeof) {
      case Ek:
        yu(e, t, n.type, n.props, n.ref);
        return;
      case N1:
        throw Error(fe(257));
      case Ad:
        var r = n._init;
        n = r(n._payload), _t(e, t, n);
        return;
    }
    if (pu(n)) {
      Ph(e, t, n);
      return;
    }
    if (n === null || typeof n != "object" ? r = null : (r = Lh && n[Lh] || n["@@iterator"], r = typeof r == "function" ? r : null), r && (r = r.call(n))) {
      if (n = r.next(), !n.done) {
        var s = [];
        do
          s.push(n.value), n = r.next();
        while (!n.done);
        Ph(e, t, s);
      }
      return;
    }
    throw e = Object.prototype.toString.call(n), Error(fe(31, e === "[object Object]" ? "object with keys {" + Object.keys(n).join(", ") + "}" : e));
  }
  typeof n == "string" ? (r = t.blockedSegment, r.lastPushedText = Ch(t.blockedSegment.chunks, n, e.responseState, r.lastPushedText)) : typeof n == "number" && (r = t.blockedSegment, r.lastPushedText = Ch(t.blockedSegment.chunks, "" + n, e.responseState, r.lastPushedText));
}
function Ph(e, t, n) {
  for (var r = n.length, s = 0; s < r; s++) {
    var a = t.treeContext;
    t.treeContext = gu(a, r, s);
    try {
      xu(e, t, n[s]);
    } finally {
      t.treeContext = a;
    }
  }
}
function xu(e, t, n) {
  var r = t.blockedSegment.formatContext, s = t.legacyContext, a = t.context;
  try {
    return _t(e, t, n);
  } catch (c) {
    if (Id(), typeof c == "object" && c !== null && typeof c.then == "function") {
      n = c;
      var o = t.blockedSegment, l = Po(e, o.chunks.length, null, o.formatContext, o.lastPushedText, !0);
      o.children.push(l), o.lastPushedText = !1, e = Rd(e, t.node, t.blockedBoundary, l, t.abortSet, t.legacyContext, t.context, t.treeContext).ping, n.then(e, e), t.blockedSegment.formatContext = r, t.legacyContext = s, t.context = a, _o(a);
    } else throw t.blockedSegment.formatContext = r, t.legacyContext = s, t.context = a, _o(a), c;
  }
}
function Hk(e) {
  var t = e.blockedBoundary;
  e = e.blockedSegment, e.status = 3, Z1(this, t, e);
}
function G1(e, t, n) {
  var r = e.blockedBoundary;
  e.blockedSegment.status = 3, r === null ? (t.allPendingTasks--, t.status !== 2 && (t.status = 2, t.destination !== null && t.destination.push(null))) : (r.pendingTasks--, r.forceClientRender || (r.forceClientRender = !0, e = n === void 0 ? Error(fe(432)) : n, r.errorDigest = t.onError(e), r.parentFlushed && t.clientRenderedBoundaries.push(r)), r.fallbackAbortableTasks.forEach(function(s) {
    return G1(s, t, n);
  }), r.fallbackAbortableTasks.clear(), t.allPendingTasks--, t.allPendingTasks === 0 && (r = t.onAllReady, r()));
}
function Bo(e, t) {
  if (t.chunks.length === 0 && t.children.length === 1 && t.children[0].boundary === null) {
    var n = t.children[0];
    n.id = t.id, n.parentFlushed = !0, n.status === 1 && Bo(e, n);
  } else e.completedSegments.push(t);
}
function Z1(e, t, n) {
  if (t === null) {
    if (n.parentFlushed) {
      if (e.completedRootSegment !== null) throw Error(fe(389));
      e.completedRootSegment = n;
    }
    e.pendingRootTasks--, e.pendingRootTasks === 0 && (e.onShellError = ii, t = e.onShellReady, t());
  } else t.pendingTasks--, t.forceClientRender || (t.pendingTasks === 0 ? (n.parentFlushed && n.status === 1 && Bo(t, n), t.parentFlushed && e.completedBoundaries.push(t), t.fallbackAbortableTasks.forEach(Hk, e), t.fallbackAbortableTasks.clear()) : n.parentFlushed && n.status === 1 && (Bo(t, n), t.completedSegments.length === 1 && t.parentFlushed && e.partialBoundaries.push(t)));
  e.allPendingTasks--, e.allPendingTasks === 0 && (e = e.onAllReady, e());
}
function Q1(e) {
  if (e.status !== 2) {
    var t = Rr, n = rc.current;
    rc.current = Rh;
    var r = Xa;
    Xa = e.responseState;
    try {
      var s = e.pingedTasks, a;
      for (a = 0; a < s.length; a++) {
        var o = s[a], l = e, c = o.blockedSegment;
        if (c.status === 0) {
          _o(o.context);
          try {
            _t(l, o, o.node), l.responseState.generateStaticMarkup || c.lastPushedText && c.textEmbedded && c.chunks.push("<!-- -->"), o.abortSet.delete(o), c.status = 1, Z1(l, o.blockedBoundary, c);
          } catch (g) {
            if (Id(), typeof g == "object" && g !== null && typeof g.then == "function") {
              var u = o.ping;
              g.then(u, u);
            } else {
              o.abortSet.delete(o), c.status = 4;
              var f = o.blockedBoundary, h = g, d = Bi(l, h);
              if (f === null ? Oo(l, h) : (f.pendingTasks--, f.forceClientRender || (f.forceClientRender = !0, f.errorDigest = d, f.parentFlushed && l.clientRenderedBoundaries.push(f))), l.allPendingTasks--, l.allPendingTasks === 0) {
                var y = l.onAllReady;
                y();
              }
            }
          } finally {
          }
        }
      }
      s.splice(0, a), e.destination !== null && zd(e, e.destination);
    } catch (g) {
      Bi(e, g), Oo(e, g);
    } finally {
      Xa = r, rc.current = n, n === Rh && _o(t);
    }
  }
}
function va(e, t, n) {
  switch (n.parentFlushed = !0, n.status) {
    case 0:
      var r = n.id = e.nextSegmentId++;
      return n.lastPushedText = !1, n.textEmbedded = !1, e = e.responseState, t.push('<template id="'), t.push(e.placeholderPrefix), e = r.toString(16), t.push(e), t.push('"></template>');
    case 1:
      n.status = 2;
      var s = !0;
      r = n.chunks;
      var a = 0;
      n = n.children;
      for (var o = 0; o < n.length; o++) {
        for (s = n[o]; a < s.index; a++) t.push(r[a]);
        s = kl(e, t, s);
      }
      for (; a < r.length - 1; a++) t.push(r[a]);
      return a < r.length && (s = t.push(r[a])), s;
    default:
      throw Error(fe(390));
  }
}
function kl(e, t, n) {
  var r = n.boundary;
  if (r === null) return va(e, t, n);
  if (r.parentFlushed = !0, r.forceClientRender) return e.responseState.generateStaticMarkup || (r = r.errorDigest, t.push("<!--$!-->"), t.push("<template"), r && (t.push(' data-dgst="'), r = mt(r), t.push(r), t.push('"')), t.push("></template>")), va(e, t, n), e = e.responseState.generateStaticMarkup ? !0 : t.push("<!--/$-->"), e;
  if (0 < r.pendingTasks) {
    r.rootSegmentID = e.nextSegmentId++, 0 < r.completedSegments.length && e.partialBoundaries.push(r);
    var s = e.responseState, a = s.nextSuspenseID++;
    return s = s.boundaryPrefix + a.toString(16), r = r.id = s, Mh(t, e.responseState, r), va(e, t, n), t.push("<!--/$-->");
  }
  if (r.byteSize > e.progressiveChunkSize) return r.rootSegmentID = e.nextSegmentId++, e.completedBoundaries.push(r), Mh(t, e.responseState, r.id), va(e, t, n), t.push("<!--/$-->");
  if (e.responseState.generateStaticMarkup || t.push("<!--$-->"), n = r.completedSegments, n.length !== 1) throw Error(fe(391));
  return kl(e, t, n[0]), e = e.responseState.generateStaticMarkup ? !0 : t.push("<!--/$-->"), e;
}
function Oh(e, t, n) {
  return Sk(t, e.responseState, n.formatContext, n.id), kl(e, t, n), Mk(t, n.formatContext);
}
function Bh(e, t, n) {
  for (var r = n.completedSegments, s = 0; s < r.length; s++) V1(e, t, n, r[s]);
  if (r.length = 0, e = e.responseState, r = n.id, n = n.rootSegmentID, t.push(e.startInlineScript), e.sentCompleteBoundaryFunction ? t.push('$RC("') : (e.sentCompleteBoundaryFunction = !0, t.push('function $RC(a,b){a=document.getElementById(a);b=document.getElementById(b);b.parentNode.removeChild(b);if(a){a=a.previousSibling;var f=a.parentNode,c=a.nextSibling,e=0;do{if(c&&8===c.nodeType){var d=c.data;if("/$"===d)if(0===e)break;else e--;else"$"!==d&&"$?"!==d&&"$!"!==d||e++}d=c.nextSibling;f.removeChild(c);c=d}while(c);for(;b.firstChild;)f.insertBefore(b.firstChild,c);a.data="$";a._reactRetry&&a._reactRetry()}};$RC("')), r === null) throw Error(fe(395));
  return n = n.toString(16), t.push(r), t.push('","'), t.push(e.segmentPrefix), t.push(n), t.push('")<\/script>');
}
function V1(e, t, n, r) {
  if (r.status === 2) return !0;
  var s = r.id;
  if (s === -1) {
    if ((r.id = n.rootSegmentID) === -1) throw Error(fe(392));
    return Oh(e, t, r);
  }
  return Oh(e, t, r), e = e.responseState, t.push(e.startInlineScript), e.sentCompleteSegmentFunction ? t.push('$RS("') : (e.sentCompleteSegmentFunction = !0, t.push('function $RS(a,b){a=document.getElementById(a);b=document.getElementById(b);for(a.parentNode.removeChild(a);a.firstChild;)b.parentNode.insertBefore(a.firstChild,b);b.parentNode.removeChild(b)};$RS("')), t.push(e.segmentPrefix), s = s.toString(16), t.push(s), t.push('","'), t.push(e.placeholderPrefix), t.push(s), t.push('")<\/script>');
}
function zd(e, t) {
  try {
    var n = e.completedRootSegment;
    if (n !== null && e.pendingRootTasks === 0) {
      kl(e, t, n), e.completedRootSegment = null;
      var r = e.responseState.bootstrapChunks;
      for (n = 0; n < r.length - 1; n++) t.push(r[n]);
      n < r.length && t.push(r[n]);
    }
    var s = e.clientRenderedBoundaries, a;
    for (a = 0; a < s.length; a++) {
      var o = s[a];
      r = t;
      var l = e.responseState, c = o.id, u = o.errorDigest, f = o.errorMessage, h = o.errorComponentStack;
      if (r.push(l.startInlineScript), l.sentClientRenderFunction ? r.push('$RX("') : (l.sentClientRenderFunction = !0, r.push('function $RX(b,c,d,e){var a=document.getElementById(b);a&&(b=a.previousSibling,b.data="$!",a=a.dataset,c&&(a.dgst=c),d&&(a.msg=d),e&&(a.stck=e),b._reactRetry&&b._reactRetry())};$RX("')), c === null) throw Error(fe(395));
      if (r.push(c), r.push('"'), u || f || h) {
        r.push(",");
        var d = nc(u || "");
        r.push(d);
      }
      if (f || h) {
        r.push(",");
        var y = nc(f || "");
        r.push(y);
      }
      if (h) {
        r.push(",");
        var g = nc(h);
        r.push(g);
      }
      if (!r.push(")<\/script>")) {
        e.destination = null, a++, s.splice(0, a);
        return;
      }
    }
    s.splice(0, a);
    var k = e.completedBoundaries;
    for (a = 0; a < k.length; a++) if (!Bh(e, t, k[a])) {
      e.destination = null, a++, k.splice(0, a);
      return;
    }
    k.splice(0, a);
    var b = e.partialBoundaries;
    for (a = 0; a < b.length; a++) {
      var p = b[a];
      e: {
        s = e, o = t;
        var m = p.completedSegments;
        for (l = 0; l < m.length; l++) if (!V1(s, o, p, m[l])) {
          l++, m.splice(0, l);
          var w = !1;
          break e;
        }
        m.splice(0, l), w = !0;
      }
      if (!w) {
        e.destination = null, a++, b.splice(0, a);
        return;
      }
    }
    b.splice(0, a);
    var S = e.completedBoundaries;
    for (a = 0; a < S.length; a++) if (!Bh(e, t, S[a])) {
      e.destination = null, a++, S.splice(0, a);
      return;
    }
    S.splice(0, a);
  } finally {
    e.allPendingTasks === 0 && e.pingedTasks.length === 0 && e.clientRenderedBoundaries.length === 0 && e.completedBoundaries.length === 0 && t.push(null);
  }
}
function Uk(e, t) {
  try {
    var n = e.abortableTasks;
    n.forEach(function(r) {
      return G1(r, e, t);
    }), n.clear(), e.destination !== null && zd(e, e.destination);
  } catch (r) {
    Bi(e, r), Oo(e, r);
  }
}
function Gk() {
}
function Y1(e, t, n, r) {
  var s = !1, a = null, o = "", l = { push: function(u) {
    return u !== null && (o += u), !0;
  }, destroy: function(u) {
    s = !0, a = u;
  } }, c = !1;
  if (e = Kk(e, Lk(n, t ? t.identifierPrefix : void 0), { insertionMode: 1, selectedValue: null }, 1 / 0, Gk, void 0, function() {
    c = !0;
  }), Q1(e), Uk(e, r), e.status === 1) e.status = 2, l.destroy(e.fatalError);
  else if (e.status !== 2 && e.destination === null) {
    e.destination = l;
    try {
      zd(e, l);
    } catch (u) {
      Bi(e, u), Oo(e, u);
    }
  }
  if (s) throw a;
  if (!c) throw Error(fe(426));
  return o;
}
Rs.renderToNodeStream = function() {
  throw Error(fe(207));
};
Rs.renderToStaticMarkup = function(e, t) {
  return Y1(e, t, !0, 'The server used "renderToStaticMarkup" which does not support Suspense. If you intended to have the server wait for the suspended component please switch to "renderToReadableStream" which supports Suspense on the server');
};
Rs.renderToStaticNodeStream = function() {
  throw Error(fe(208));
};
Rs.renderToString = function(e, t) {
  return Y1(e, t, !1, 'The server used "renderToString" which does not support Suspense. If you intended for this Suspense boundary to render the fallback content on the server consider throwing an Error somewhere within the Suspense boundary. If you intended to have the server wait for the suspended component please switch to "renderToReadableStream" which supports Suspense on the server');
};
Rs.version = "18.3.1";
var _d = {};
/**
 * @license React
 * react-dom-server.browser.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var J1 = E;
function pe(e) {
  for (var t = "https://reactjs.org/docs/error-decoder.html?invariant=" + e, n = 1; n < arguments.length; n++) t += "&args[]=" + encodeURIComponent(arguments[n]);
  return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
}
var Dt = null, Pt = 0;
function ee(e, t) {
  if (t.length !== 0) if (512 < t.length) 0 < Pt && (e.enqueue(new Uint8Array(Dt.buffer, 0, Pt)), Dt = new Uint8Array(512), Pt = 0), e.enqueue(t);
  else {
    var n = Dt.length - Pt;
    n < t.length && (n === 0 ? e.enqueue(Dt) : (Dt.set(t.subarray(0, n), Pt), e.enqueue(Dt), t = t.subarray(n)), Dt = new Uint8Array(512), Pt = 0), Dt.set(t, Pt), Pt += t.length;
  }
}
function Ne(e, t) {
  return ee(e, t), !0;
}
function Wh(e) {
  Dt && 0 < Pt && (e.enqueue(new Uint8Array(Dt.buffer, 0, Pt)), Dt = null, Pt = 0);
}
var q1 = new TextEncoder();
function ge(e) {
  return q1.encode(e);
}
function Q(e) {
  return q1.encode(e);
}
function X1(e, t) {
  typeof e.error == "function" ? e.error(t) : e.close();
}
var bt = Object.prototype.hasOwnProperty, Zk = /^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/, Kh = {}, Hh = {};
function eg(e) {
  return bt.call(Hh, e) ? !0 : bt.call(Kh, e) ? !1 : Zk.test(e) ? Hh[e] = !0 : (Kh[e] = !0, !1);
}
function wt(e, t, n, r, s, a, o) {
  this.acceptsBooleans = t === 2 || t === 3 || t === 4, this.attributeName = r, this.attributeNamespace = s, this.mustUseProperty = n, this.propertyName = e, this.type = t, this.sanitizeURL = a, this.removeEmptyString = o;
}
var at = {};
"children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(e) {
  at[e] = new wt(e, 0, !1, e, null, !1, !1);
});
[["acceptCharset", "accept-charset"], ["className", "class"], ["htmlFor", "for"], ["httpEquiv", "http-equiv"]].forEach(function(e) {
  var t = e[0];
  at[t] = new wt(t, 1, !1, e[1], null, !1, !1);
});
["contentEditable", "draggable", "spellCheck", "value"].forEach(function(e) {
  at[e] = new wt(e, 2, !1, e.toLowerCase(), null, !1, !1);
});
["autoReverse", "externalResourcesRequired", "focusable", "preserveAlpha"].forEach(function(e) {
  at[e] = new wt(e, 2, !1, e, null, !1, !1);
});
"allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(e) {
  at[e] = new wt(e, 3, !1, e.toLowerCase(), null, !1, !1);
});
["checked", "multiple", "muted", "selected"].forEach(function(e) {
  at[e] = new wt(e, 3, !0, e, null, !1, !1);
});
["capture", "download"].forEach(function(e) {
  at[e] = new wt(e, 4, !1, e, null, !1, !1);
});
["cols", "rows", "size", "span"].forEach(function(e) {
  at[e] = new wt(e, 6, !1, e, null, !1, !1);
});
["rowSpan", "start"].forEach(function(e) {
  at[e] = new wt(e, 5, !1, e.toLowerCase(), null, !1, !1);
});
var Dd = /[\-:]([a-z])/g;
function Pd(e) {
  return e[1].toUpperCase();
}
"accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(e) {
  var t = e.replace(
    Dd,
    Pd
  );
  at[t] = new wt(t, 1, !1, e, null, !1, !1);
});
"xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(e) {
  var t = e.replace(Dd, Pd);
  at[t] = new wt(t, 1, !1, e, "http://www.w3.org/1999/xlink", !1, !1);
});
["xml:base", "xml:lang", "xml:space"].forEach(function(e) {
  var t = e.replace(Dd, Pd);
  at[t] = new wt(t, 1, !1, e, "http://www.w3.org/XML/1998/namespace", !1, !1);
});
["tabIndex", "crossOrigin"].forEach(function(e) {
  at[e] = new wt(e, 1, !1, e.toLowerCase(), null, !1, !1);
});
at.xlinkHref = new wt("xlinkHref", 1, !1, "xlink:href", "http://www.w3.org/1999/xlink", !0, !1);
["src", "href", "action", "formAction"].forEach(function(e) {
  at[e] = new wt(e, 1, !1, e.toLowerCase(), null, !0, !0);
});
var eo = {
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
}, Qk = ["Webkit", "ms", "Moz", "O"];
Object.keys(eo).forEach(function(e) {
  Qk.forEach(function(t) {
    t = t + e.charAt(0).toUpperCase() + e.substring(1), eo[t] = eo[e];
  });
});
var Vk = /["'&<>]/;
function nt(e) {
  if (typeof e == "boolean" || typeof e == "number") return "" + e;
  e = "" + e;
  var t = Vk.exec(e);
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
var Yk = /([A-Z])/g, Jk = /^ms-/, ku = Array.isArray, qk = Q("<script>"), Xk = Q("<\/script>"), ew = Q('<script src="'), tw = Q('<script type="module" src="'), Uh = Q('" async=""><\/script>'), nw = /(<\/|<)(s)(cript)/gi;
function rw(e, t, n, r) {
  return "" + t + (n === "s" ? "\\u0073" : "\\u0053") + r;
}
function sw(e, t, n, r, s) {
  e = e === void 0 ? "" : e, t = t === void 0 ? qk : Q('<script nonce="' + nt(t) + '">');
  var a = [];
  if (n !== void 0 && a.push(t, ge(("" + n).replace(nw, rw)), Xk), r !== void 0) for (n = 0; n < r.length; n++) a.push(ew, ge(nt(r[n])), Uh);
  if (s !== void 0) for (r = 0; r < s.length; r++) a.push(tw, ge(nt(s[r])), Uh);
  return { bootstrapChunks: a, startInlineScript: t, placeholderPrefix: Q(e + "P:"), segmentPrefix: Q(e + "S:"), boundaryPrefix: e + "B:", idPrefix: e, nextSuspenseID: 0, sentCompleteSegmentFunction: !1, sentCompleteBoundaryFunction: !1, sentClientRenderFunction: !1 };
}
function gn(e, t) {
  return { insertionMode: e, selectedValue: t };
}
function iw(e) {
  return gn(e === "http://www.w3.org/2000/svg" ? 2 : e === "http://www.w3.org/1998/Math/MathML" ? 3 : 0, null);
}
function aw(e, t, n) {
  switch (t) {
    case "select":
      return gn(1, n.value != null ? n.value : n.defaultValue);
    case "svg":
      return gn(2, null);
    case "math":
      return gn(3, null);
    case "foreignObject":
      return gn(1, null);
    case "table":
      return gn(4, null);
    case "thead":
    case "tbody":
    case "tfoot":
      return gn(5, null);
    case "colgroup":
      return gn(7, null);
    case "tr":
      return gn(6, null);
  }
  return 4 <= e.insertionMode || e.insertionMode === 0 ? gn(1, null) : e;
}
var Od = Q("<!-- -->");
function Gh(e, t, n, r) {
  return t === "" ? r : (r && e.push(Od), e.push(ge(nt(t))), !0);
}
var Zh = /* @__PURE__ */ new Map(), ow = Q(' style="'), Qh = Q(":"), lw = Q(";");
function tg(e, t, n) {
  if (typeof n != "object") throw Error(pe(62));
  t = !0;
  for (var r in n) if (bt.call(n, r)) {
    var s = n[r];
    if (s != null && typeof s != "boolean" && s !== "") {
      if (r.indexOf("--") === 0) {
        var a = ge(nt(r));
        s = ge(nt(("" + s).trim()));
      } else {
        a = r;
        var o = Zh.get(a);
        o !== void 0 || (o = Q(nt(a.replace(Yk, "-$1").toLowerCase().replace(Jk, "-ms-"))), Zh.set(a, o)), a = o, s = typeof s == "number" ? s === 0 || bt.call(eo, r) ? ge("" + s) : ge(s + "px") : ge(nt(("" + s).trim()));
      }
      t ? (t = !1, e.push(ow, a, Qh, s)) : e.push(lw, a, Qh, s);
    }
  }
  t || e.push(Cr);
}
var Vn = Q(" "), is = Q('="'), Cr = Q('"'), Vh = Q('=""');
function It(e, t, n, r) {
  switch (n) {
    case "style":
      tg(e, t, r);
      return;
    case "defaultValue":
    case "defaultChecked":
    case "innerHTML":
    case "suppressContentEditableWarning":
    case "suppressHydrationWarning":
      return;
  }
  if (!(2 < n.length) || n[0] !== "o" && n[0] !== "O" || n[1] !== "n" && n[1] !== "N") {
    if (t = at.hasOwnProperty(n) ? at[n] : null, t !== null) {
      switch (typeof r) {
        case "function":
        case "symbol":
          return;
        case "boolean":
          if (!t.acceptsBooleans) return;
      }
      switch (n = ge(t.attributeName), t.type) {
        case 3:
          r && e.push(Vn, n, Vh);
          break;
        case 4:
          r === !0 ? e.push(Vn, n, Vh) : r !== !1 && e.push(Vn, n, is, ge(nt(r)), Cr);
          break;
        case 5:
          isNaN(r) || e.push(Vn, n, is, ge(nt(r)), Cr);
          break;
        case 6:
          !isNaN(r) && 1 <= r && e.push(Vn, n, is, ge(nt(r)), Cr);
          break;
        default:
          t.sanitizeURL && (r = "" + r), e.push(Vn, n, is, ge(nt(r)), Cr);
      }
    } else if (eg(n)) {
      switch (typeof r) {
        case "function":
        case "symbol":
          return;
        case "boolean":
          if (t = n.toLowerCase().slice(0, 5), t !== "data-" && t !== "aria-") return;
      }
      e.push(Vn, ge(n), is, ge(nt(r)), Cr);
    }
  }
}
var Yn = Q(">"), Yh = Q("/>");
function to(e, t, n) {
  if (t != null) {
    if (n != null) throw Error(pe(60));
    if (typeof t != "object" || !("__html" in t)) throw Error(pe(61));
    t = t.__html, t != null && e.push(ge("" + t));
  }
}
function cw(e) {
  var t = "";
  return J1.Children.forEach(e, function(n) {
    n != null && (t += n);
  }), t;
}
var sc = Q(' selected=""');
function ic(e, t, n, r) {
  e.push(yn(n));
  var s = n = null, a;
  for (a in t) if (bt.call(t, a)) {
    var o = t[a];
    if (o != null) switch (a) {
      case "children":
        n = o;
        break;
      case "dangerouslySetInnerHTML":
        s = o;
        break;
      default:
        It(e, r, a, o);
    }
  }
  return e.push(Yn), to(e, s, n), typeof n == "string" ? (e.push(ge(nt(n))), null) : n;
}
var ac = Q(`
`), uw = /^[a-zA-Z][a-zA-Z:_\.\-\d]*$/, Jh = /* @__PURE__ */ new Map();
function yn(e) {
  var t = Jh.get(e);
  if (t === void 0) {
    if (!uw.test(e)) throw Error(pe(65, e));
    t = Q("<" + e), Jh.set(e, t);
  }
  return t;
}
var dw = Q("<!DOCTYPE html>");
function fw(e, t, n, r, s) {
  switch (t) {
    case "select":
      e.push(yn("select"));
      var a = null, o = null;
      for (f in n) if (bt.call(n, f)) {
        var l = n[f];
        if (l != null) switch (f) {
          case "children":
            a = l;
            break;
          case "dangerouslySetInnerHTML":
            o = l;
            break;
          case "defaultValue":
          case "value":
            break;
          default:
            It(e, r, f, l);
        }
      }
      return e.push(Yn), to(e, o, a), a;
    case "option":
      o = s.selectedValue, e.push(yn("option"));
      var c = l = null, u = null, f = null;
      for (a in n) if (bt.call(n, a)) {
        var h = n[a];
        if (h != null) switch (a) {
          case "children":
            l = h;
            break;
          case "selected":
            u = h;
            break;
          case "dangerouslySetInnerHTML":
            f = h;
            break;
          case "value":
            c = h;
          default:
            It(e, r, a, h);
        }
      }
      if (o != null) if (n = c !== null ? "" + c : cw(l), ku(o)) {
        for (r = 0; r < o.length; r++)
          if ("" + o[r] === n) {
            e.push(sc);
            break;
          }
      } else "" + o === n && e.push(sc);
      else u && e.push(sc);
      return e.push(Yn), to(e, f, l), l;
    case "textarea":
      e.push(yn("textarea")), f = o = a = null;
      for (l in n) if (bt.call(n, l) && (c = n[l], c != null)) switch (l) {
        case "children":
          f = c;
          break;
        case "value":
          a = c;
          break;
        case "defaultValue":
          o = c;
          break;
        case "dangerouslySetInnerHTML":
          throw Error(pe(91));
        default:
          It(e, r, l, c);
      }
      if (a === null && o !== null && (a = o), e.push(Yn), f != null) {
        if (a != null) throw Error(pe(92));
        if (ku(f) && 1 < f.length) throw Error(pe(93));
        a = "" + f;
      }
      return typeof a == "string" && a[0] === `
` && e.push(ac), a !== null && e.push(ge(nt("" + a))), null;
    case "input":
      e.push(yn("input")), c = f = l = a = null;
      for (o in n) if (bt.call(n, o) && (u = n[o], u != null)) switch (o) {
        case "children":
        case "dangerouslySetInnerHTML":
          throw Error(pe(399, "input"));
        case "defaultChecked":
          c = u;
          break;
        case "defaultValue":
          l = u;
          break;
        case "checked":
          f = u;
          break;
        case "value":
          a = u;
          break;
        default:
          It(e, r, o, u);
      }
      return f !== null ? It(
        e,
        r,
        "checked",
        f
      ) : c !== null && It(e, r, "checked", c), a !== null ? It(e, r, "value", a) : l !== null && It(e, r, "value", l), e.push(Yh), null;
    case "menuitem":
      e.push(yn("menuitem"));
      for (var d in n) if (bt.call(n, d) && (a = n[d], a != null)) switch (d) {
        case "children":
        case "dangerouslySetInnerHTML":
          throw Error(pe(400));
        default:
          It(e, r, d, a);
      }
      return e.push(Yn), null;
    case "title":
      e.push(yn("title")), a = null;
      for (h in n) if (bt.call(n, h) && (o = n[h], o != null)) switch (h) {
        case "children":
          a = o;
          break;
        case "dangerouslySetInnerHTML":
          throw Error(pe(434));
        default:
          It(e, r, h, o);
      }
      return e.push(Yn), a;
    case "listing":
    case "pre":
      e.push(yn(t)), o = a = null;
      for (c in n) if (bt.call(n, c) && (l = n[c], l != null)) switch (c) {
        case "children":
          a = l;
          break;
        case "dangerouslySetInnerHTML":
          o = l;
          break;
        default:
          It(e, r, c, l);
      }
      if (e.push(Yn), o != null) {
        if (a != null) throw Error(pe(60));
        if (typeof o != "object" || !("__html" in o)) throw Error(pe(61));
        n = o.__html, n != null && (typeof n == "string" && 0 < n.length && n[0] === `
` ? e.push(ac, ge(n)) : e.push(ge("" + n)));
      }
      return typeof a == "string" && a[0] === `
` && e.push(ac), a;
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
      e.push(yn(t));
      for (var y in n) if (bt.call(n, y) && (a = n[y], a != null)) switch (y) {
        case "children":
        case "dangerouslySetInnerHTML":
          throw Error(pe(399, t));
        default:
          It(e, r, y, a);
      }
      return e.push(Yh), null;
    case "annotation-xml":
    case "color-profile":
    case "font-face":
    case "font-face-src":
    case "font-face-uri":
    case "font-face-format":
    case "font-face-name":
    case "missing-glyph":
      return ic(e, n, t, r);
    case "html":
      return s.insertionMode === 0 && e.push(dw), ic(e, n, t, r);
    default:
      if (t.indexOf("-") === -1 && typeof n.is != "string") return ic(e, n, t, r);
      e.push(yn(t)), o = a = null;
      for (u in n) if (bt.call(n, u) && (l = n[u], l != null)) switch (u) {
        case "children":
          a = l;
          break;
        case "dangerouslySetInnerHTML":
          o = l;
          break;
        case "style":
          tg(e, r, l);
          break;
        case "suppressContentEditableWarning":
        case "suppressHydrationWarning":
          break;
        default:
          eg(u) && typeof l != "function" && typeof l != "symbol" && e.push(Vn, ge(u), is, ge(nt(l)), Cr);
      }
      return e.push(Yn), to(e, o, a), a;
  }
}
var hw = Q("</"), pw = Q(">"), mw = Q('<template id="'), gw = Q('"></template>'), yw = Q("<!--$-->"), xw = Q('<!--$?--><template id="'), kw = Q('"></template>'), ww = Q("<!--$!-->"), vw = Q("<!--/$-->"), jw = Q("<template"), $w = Q('"'), bw = Q(' data-dgst="');
Q(' data-msg="');
Q(' data-stck="');
var Sw = Q("></template>");
function qh(e, t, n) {
  if (ee(e, xw), n === null) throw Error(pe(395));
  return ee(e, n), Ne(e, kw);
}
var Mw = Q('<div hidden id="'), Cw = Q('">'), Lw = Q("</div>"), Ew = Q('<svg aria-hidden="true" style="display:none" id="'), Nw = Q('">'), Aw = Q("</svg>"), Tw = Q('<math aria-hidden="true" style="display:none" id="'), Fw = Q('">'), Iw = Q("</math>"), Rw = Q('<table hidden id="'), zw = Q('">'), _w = Q("</table>"), Dw = Q('<table hidden><tbody id="'), Pw = Q('">'), Ow = Q("</tbody></table>"), Bw = Q('<table hidden><tr id="'), Ww = Q('">'), Kw = Q("</tr></table>"), Hw = Q('<table hidden><colgroup id="'), Uw = Q('">'), Gw = Q("</colgroup></table>");
function Zw(e, t, n, r) {
  switch (n.insertionMode) {
    case 0:
    case 1:
      return ee(e, Mw), ee(e, t.segmentPrefix), ee(e, ge(r.toString(16))), Ne(e, Cw);
    case 2:
      return ee(e, Ew), ee(e, t.segmentPrefix), ee(e, ge(r.toString(16))), Ne(e, Nw);
    case 3:
      return ee(e, Tw), ee(e, t.segmentPrefix), ee(e, ge(r.toString(16))), Ne(e, Fw);
    case 4:
      return ee(e, Rw), ee(e, t.segmentPrefix), ee(e, ge(r.toString(16))), Ne(e, zw);
    case 5:
      return ee(e, Dw), ee(e, t.segmentPrefix), ee(e, ge(r.toString(16))), Ne(e, Pw);
    case 6:
      return ee(e, Bw), ee(e, t.segmentPrefix), ee(e, ge(r.toString(16))), Ne(e, Ww);
    case 7:
      return ee(
        e,
        Hw
      ), ee(e, t.segmentPrefix), ee(e, ge(r.toString(16))), Ne(e, Uw);
    default:
      throw Error(pe(397));
  }
}
function Qw(e, t) {
  switch (t.insertionMode) {
    case 0:
    case 1:
      return Ne(e, Lw);
    case 2:
      return Ne(e, Aw);
    case 3:
      return Ne(e, Iw);
    case 4:
      return Ne(e, _w);
    case 5:
      return Ne(e, Ow);
    case 6:
      return Ne(e, Kw);
    case 7:
      return Ne(e, Gw);
    default:
      throw Error(pe(397));
  }
}
var Vw = Q('function $RS(a,b){a=document.getElementById(a);b=document.getElementById(b);for(a.parentNode.removeChild(a);a.firstChild;)b.parentNode.insertBefore(a.firstChild,b);b.parentNode.removeChild(b)};$RS("'), Yw = Q('$RS("'), Jw = Q('","'), qw = Q('")<\/script>'), Xw = Q('function $RC(a,b){a=document.getElementById(a);b=document.getElementById(b);b.parentNode.removeChild(b);if(a){a=a.previousSibling;var f=a.parentNode,c=a.nextSibling,e=0;do{if(c&&8===c.nodeType){var d=c.data;if("/$"===d)if(0===e)break;else e--;else"$"!==d&&"$?"!==d&&"$!"!==d||e++}d=c.nextSibling;f.removeChild(c);c=d}while(c);for(;b.firstChild;)f.insertBefore(b.firstChild,c);a.data="$";a._reactRetry&&a._reactRetry()}};$RC("'), ev = Q('$RC("'), tv = Q('","'), nv = Q('")<\/script>'), rv = Q('function $RX(b,c,d,e){var a=document.getElementById(b);a&&(b=a.previousSibling,b.data="$!",a=a.dataset,c&&(a.dgst=c),d&&(a.msg=d),e&&(a.stck=e),b._reactRetry&&b._reactRetry())};$RX("'), sv = Q('$RX("'), iv = Q('"'), av = Q(")<\/script>"), oc = Q(","), ov = /[<\u2028\u2029]/g;
function lc(e) {
  return JSON.stringify(e).replace(ov, function(t) {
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
var wi = Object.assign, lv = Symbol.for("react.element"), ng = Symbol.for("react.portal"), rg = Symbol.for("react.fragment"), sg = Symbol.for("react.strict_mode"), ig = Symbol.for("react.profiler"), ag = Symbol.for("react.provider"), og = Symbol.for("react.context"), lg = Symbol.for("react.forward_ref"), cg = Symbol.for("react.suspense"), ug = Symbol.for("react.suspense_list"), dg = Symbol.for("react.memo"), Bd = Symbol.for("react.lazy"), cv = Symbol.for("react.scope"), uv = Symbol.for("react.debug_trace_mode"), dv = Symbol.for("react.legacy_hidden"), fv = Symbol.for("react.default_value"), Xh = Symbol.iterator;
function wu(e) {
  if (e == null) return null;
  if (typeof e == "function") return e.displayName || e.name || null;
  if (typeof e == "string") return e;
  switch (e) {
    case rg:
      return "Fragment";
    case ng:
      return "Portal";
    case ig:
      return "Profiler";
    case sg:
      return "StrictMode";
    case cg:
      return "Suspense";
    case ug:
      return "SuspenseList";
  }
  if (typeof e == "object") switch (e.$$typeof) {
    case og:
      return (e.displayName || "Context") + ".Consumer";
    case ag:
      return (e._context.displayName || "Context") + ".Provider";
    case lg:
      var t = e.render;
      return e = e.displayName, e || (e = t.displayName || t.name || "", e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef"), e;
    case dg:
      return t = e.displayName || null, t !== null ? t : wu(e.type) || "Memo";
    case Bd:
      t = e._payload, e = e._init;
      try {
        return wu(e(t));
      } catch {
      }
  }
  return null;
}
var fg = {};
function ep(e, t) {
  if (e = e.contextTypes, !e) return fg;
  var n = {}, r;
  for (r in e) n[r] = t[r];
  return n;
}
var zr = null;
function wl(e, t) {
  if (e !== t) {
    e.context._currentValue = e.parentValue, e = e.parent;
    var n = t.parent;
    if (e === null) {
      if (n !== null) throw Error(pe(401));
    } else {
      if (n === null) throw Error(pe(401));
      wl(e, n);
    }
    t.context._currentValue = t.value;
  }
}
function hg(e) {
  e.context._currentValue = e.parentValue, e = e.parent, e !== null && hg(e);
}
function pg(e) {
  var t = e.parent;
  t !== null && pg(t), e.context._currentValue = e.value;
}
function mg(e, t) {
  if (e.context._currentValue = e.parentValue, e = e.parent, e === null) throw Error(pe(402));
  e.depth === t.depth ? wl(e, t) : mg(e, t);
}
function gg(e, t) {
  var n = t.parent;
  if (n === null) throw Error(pe(402));
  e.depth === n.depth ? wl(e, n) : gg(e, n), t.context._currentValue = t.value;
}
function Wo(e) {
  var t = zr;
  t !== e && (t === null ? pg(e) : e === null ? hg(t) : t.depth === e.depth ? wl(t, e) : t.depth > e.depth ? mg(t, e) : gg(t, e), zr = e);
}
var tp = { isMounted: function() {
  return !1;
}, enqueueSetState: function(e, t) {
  e = e._reactInternals, e.queue !== null && e.queue.push(t);
}, enqueueReplaceState: function(e, t) {
  e = e._reactInternals, e.replace = !0, e.queue = [t];
}, enqueueForceUpdate: function() {
} };
function np(e, t, n, r) {
  var s = e.state !== void 0 ? e.state : null;
  e.updater = tp, e.props = n, e.state = s;
  var a = { queue: [], replace: !1 };
  e._reactInternals = a;
  var o = t.contextType;
  if (e.context = typeof o == "object" && o !== null ? o._currentValue : r, o = t.getDerivedStateFromProps, typeof o == "function" && (o = o(n, s), s = o == null ? s : wi({}, s, o), e.state = s), typeof t.getDerivedStateFromProps != "function" && typeof e.getSnapshotBeforeUpdate != "function" && (typeof e.UNSAFE_componentWillMount == "function" || typeof e.componentWillMount == "function")) if (t = e.state, typeof e.componentWillMount == "function" && e.componentWillMount(), typeof e.UNSAFE_componentWillMount == "function" && e.UNSAFE_componentWillMount(), t !== e.state && tp.enqueueReplaceState(e, e.state, null), a.queue !== null && 0 < a.queue.length) if (t = a.queue, o = a.replace, a.queue = null, a.replace = !1, o && t.length === 1) e.state = t[0];
  else {
    for (a = o ? t[0] : e.state, s = !0, o = o ? 1 : 0; o < t.length; o++) {
      var l = t[o];
      l = typeof l == "function" ? l.call(e, a, n, r) : l, l != null && (s ? (s = !1, a = wi({}, a, l)) : wi(a, l));
    }
    e.state = a;
  }
  else a.queue = null;
}
var hv = { id: 1, overflow: "" };
function vu(e, t, n) {
  var r = e.id;
  e = e.overflow;
  var s = 32 - no(r) - 1;
  r &= ~(1 << s), n += 1;
  var a = 32 - no(t) + s;
  if (30 < a) {
    var o = s - s % 5;
    return a = (r & (1 << o) - 1).toString(32), r >>= o, s -= o, { id: 1 << 32 - no(t) + s | n << s | r, overflow: a + e };
  }
  return { id: 1 << a | n << s | r, overflow: e };
}
var no = Math.clz32 ? Math.clz32 : gv, pv = Math.log, mv = Math.LN2;
function gv(e) {
  return e >>>= 0, e === 0 ? 32 : 31 - (pv(e) / mv | 0) | 0;
}
function yv(e, t) {
  return e === t && (e !== 0 || 1 / e === 1 / t) || e !== e && t !== t;
}
var xv = typeof Object.is == "function" ? Object.is : yv, On = null, Wd = null, ro = null, Ce = null, ai = !1, Ko = !1, Wi = 0, or = null, vl = 0;
function Lr() {
  if (On === null) throw Error(pe(321));
  return On;
}
function rp() {
  if (0 < vl) throw Error(pe(312));
  return { memoizedState: null, queue: null, next: null };
}
function Kd() {
  return Ce === null ? ro === null ? (ai = !1, ro = Ce = rp()) : (ai = !0, Ce = ro) : Ce.next === null ? (ai = !1, Ce = Ce.next = rp()) : (ai = !0, Ce = Ce.next), Ce;
}
function Hd() {
  Wd = On = null, Ko = !1, ro = null, vl = 0, Ce = or = null;
}
function yg(e, t) {
  return typeof t == "function" ? t(e) : t;
}
function sp(e, t, n) {
  if (On = Lr(), Ce = Kd(), ai) {
    var r = Ce.queue;
    if (t = r.dispatch, or !== null && (n = or.get(r), n !== void 0)) {
      or.delete(r), r = Ce.memoizedState;
      do
        r = e(r, n.action), n = n.next;
      while (n !== null);
      return Ce.memoizedState = r, [r, t];
    }
    return [Ce.memoizedState, t];
  }
  return e = e === yg ? typeof t == "function" ? t() : t : n !== void 0 ? n(t) : t, Ce.memoizedState = e, e = Ce.queue = { last: null, dispatch: null }, e = e.dispatch = kv.bind(null, On, e), [Ce.memoizedState, e];
}
function ip(e, t) {
  if (On = Lr(), Ce = Kd(), t = t === void 0 ? null : t, Ce !== null) {
    var n = Ce.memoizedState;
    if (n !== null && t !== null) {
      var r = n[1];
      e: if (r === null) r = !1;
      else {
        for (var s = 0; s < r.length && s < t.length; s++) if (!xv(t[s], r[s])) {
          r = !1;
          break e;
        }
        r = !0;
      }
      if (r) return n[0];
    }
  }
  return e = e(), Ce.memoizedState = [e, t], e;
}
function kv(e, t, n) {
  if (25 <= vl) throw Error(pe(301));
  if (e === On) if (Ko = !0, e = { action: n, next: null }, or === null && (or = /* @__PURE__ */ new Map()), n = or.get(t), n === void 0) or.set(t, e);
  else {
    for (t = n; t.next !== null; ) t = t.next;
    t.next = e;
  }
}
function wv() {
  throw Error(pe(394));
}
function ja() {
}
var ap = { readContext: function(e) {
  return e._currentValue;
}, useContext: function(e) {
  return Lr(), e._currentValue;
}, useMemo: ip, useReducer: sp, useRef: function(e) {
  On = Lr(), Ce = Kd();
  var t = Ce.memoizedState;
  return t === null ? (e = { current: e }, Ce.memoizedState = e) : t;
}, useState: function(e) {
  return sp(yg, e);
}, useInsertionEffect: ja, useLayoutEffect: function() {
}, useCallback: function(e, t) {
  return ip(function() {
    return e;
  }, t);
}, useImperativeHandle: ja, useEffect: ja, useDebugValue: ja, useDeferredValue: function(e) {
  return Lr(), e;
}, useTransition: function() {
  return Lr(), [!1, wv];
}, useId: function() {
  var e = Wd.treeContext, t = e.overflow;
  e = e.id, e = (e & ~(1 << 32 - no(e) - 1)).toString(32) + t;
  var n = so;
  if (n === null) throw Error(pe(404));
  return t = Wi++, e = ":" + n.idPrefix + "R" + e, 0 < t && (e += "H" + t.toString(32)), e + ":";
}, useMutableSource: function(e, t) {
  return Lr(), t(e._source);
}, useSyncExternalStore: function(e, t, n) {
  if (n === void 0) throw Error(pe(407));
  return n();
} }, so = null, cc = J1.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentDispatcher;
function vv(e) {
  return console.error(e), null;
}
function oi() {
}
function jv(e, t, n, r, s, a, o, l, c) {
  var u = [], f = /* @__PURE__ */ new Set();
  return t = { destination: null, responseState: t, progressiveChunkSize: r === void 0 ? 12800 : r, status: 0, fatalError: null, nextSegmentId: 0, allPendingTasks: 0, pendingRootTasks: 0, completedRootSegment: null, abortableTasks: f, pingedTasks: u, clientRenderedBoundaries: [], completedBoundaries: [], partialBoundaries: [], onError: s === void 0 ? vv : s, onAllReady: a === void 0 ? oi : a, onShellReady: o === void 0 ? oi : o, onShellError: l === void 0 ? oi : l, onFatalError: c === void 0 ? oi : c }, n = Ho(t, 0, null, n, !1, !1), n.parentFlushed = !0, e = Ud(t, e, null, n, f, fg, null, hv), u.push(e), t;
}
function Ud(e, t, n, r, s, a, o, l) {
  e.allPendingTasks++, n === null ? e.pendingRootTasks++ : n.pendingTasks++;
  var c = { node: t, ping: function() {
    var u = e.pingedTasks;
    u.push(c), u.length === 1 && wg(e);
  }, blockedBoundary: n, blockedSegment: r, abortSet: s, legacyContext: a, context: o, treeContext: l };
  return s.add(c), c;
}
function Ho(e, t, n, r, s, a) {
  return { status: 0, id: -1, index: t, parentFlushed: !1, chunks: [], children: [], formatContext: r, boundary: n, lastPushedText: s, textEmbedded: a };
}
function Ki(e, t) {
  if (e = e.onError(t), e != null && typeof e != "string") throw Error('onError returned something with a type other than "string". onError should return a string and may return null or undefined but must not return anything else. It received something of type "' + typeof e + '" instead');
  return e;
}
function Uo(e, t) {
  var n = e.onShellError;
  n(t), n = e.onFatalError, n(t), e.destination !== null ? (e.status = 2, X1(e.destination, t)) : (e.status = 1, e.fatalError = t);
}
function op(e, t, n, r, s) {
  for (On = {}, Wd = t, Wi = 0, e = n(r, s); Ko; ) Ko = !1, Wi = 0, vl += 1, Ce = null, e = n(r, s);
  return Hd(), e;
}
function lp(e, t, n, r) {
  var s = n.render(), a = r.childContextTypes;
  if (a != null) {
    var o = t.legacyContext;
    if (typeof n.getChildContext != "function") r = o;
    else {
      n = n.getChildContext();
      for (var l in n) if (!(l in a)) throw Error(pe(108, wu(r) || "Unknown", l));
      r = wi({}, o, n);
    }
    t.legacyContext = r, Ot(e, t, s), t.legacyContext = o;
  } else Ot(e, t, s);
}
function cp(e, t) {
  if (e && e.defaultProps) {
    t = wi({}, t), e = e.defaultProps;
    for (var n in e) t[n] === void 0 && (t[n] = e[n]);
    return t;
  }
  return t;
}
function ju(e, t, n, r, s) {
  if (typeof n == "function") if (n.prototype && n.prototype.isReactComponent) {
    s = ep(n, t.legacyContext);
    var a = n.contextType;
    a = new n(r, typeof a == "object" && a !== null ? a._currentValue : s), np(a, n, r, s), lp(e, t, a, n);
  } else {
    a = ep(n, t.legacyContext), s = op(e, t, n, r, a);
    var o = Wi !== 0;
    if (typeof s == "object" && s !== null && typeof s.render == "function" && s.$$typeof === void 0) np(s, n, r, a), lp(e, t, s, n);
    else if (o) {
      r = t.treeContext, t.treeContext = vu(r, 1, 0);
      try {
        Ot(e, t, s);
      } finally {
        t.treeContext = r;
      }
    } else Ot(e, t, s);
  }
  else if (typeof n == "string") {
    switch (s = t.blockedSegment, a = fw(s.chunks, n, r, e.responseState, s.formatContext), s.lastPushedText = !1, o = s.formatContext, s.formatContext = aw(o, n, r), $u(e, t, a), s.formatContext = o, n) {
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
        s.chunks.push(hw, ge(n), pw);
    }
    s.lastPushedText = !1;
  } else {
    switch (n) {
      case dv:
      case uv:
      case sg:
      case ig:
      case rg:
        Ot(e, t, r.children);
        return;
      case ug:
        Ot(e, t, r.children);
        return;
      case cv:
        throw Error(pe(343));
      case cg:
        e: {
          n = t.blockedBoundary, s = t.blockedSegment, a = r.fallback, r = r.children, o = /* @__PURE__ */ new Set();
          var l = { id: null, rootSegmentID: -1, parentFlushed: !1, pendingTasks: 0, forceClientRender: !1, completedSegments: [], byteSize: 0, fallbackAbortableTasks: o, errorDigest: null }, c = Ho(e, s.chunks.length, l, s.formatContext, !1, !1);
          s.children.push(c), s.lastPushedText = !1;
          var u = Ho(e, 0, null, s.formatContext, !1, !1);
          u.parentFlushed = !0, t.blockedBoundary = l, t.blockedSegment = u;
          try {
            if ($u(
              e,
              t,
              r
            ), u.lastPushedText && u.textEmbedded && u.chunks.push(Od), u.status = 1, Go(l, u), l.pendingTasks === 0) break e;
          } catch (f) {
            u.status = 4, l.forceClientRender = !0, l.errorDigest = Ki(e, f);
          } finally {
            t.blockedBoundary = n, t.blockedSegment = s;
          }
          t = Ud(e, a, n, c, o, t.legacyContext, t.context, t.treeContext), e.pingedTasks.push(t);
        }
        return;
    }
    if (typeof n == "object" && n !== null) switch (n.$$typeof) {
      case lg:
        if (r = op(e, t, n.render, r, s), Wi !== 0) {
          n = t.treeContext, t.treeContext = vu(n, 1, 0);
          try {
            Ot(e, t, r);
          } finally {
            t.treeContext = n;
          }
        } else Ot(e, t, r);
        return;
      case dg:
        n = n.type, r = cp(n, r), ju(e, t, n, r, s);
        return;
      case ag:
        if (s = r.children, n = n._context, r = r.value, a = n._currentValue, n._currentValue = r, o = zr, zr = r = { parent: o, depth: o === null ? 0 : o.depth + 1, context: n, parentValue: a, value: r }, t.context = r, Ot(e, t, s), e = zr, e === null) throw Error(pe(403));
        r = e.parentValue, e.context._currentValue = r === fv ? e.context._defaultValue : r, e = zr = e.parent, t.context = e;
        return;
      case og:
        r = r.children, r = r(n._currentValue), Ot(e, t, r);
        return;
      case Bd:
        s = n._init, n = s(n._payload), r = cp(n, r), ju(e, t, n, r, void 0);
        return;
    }
    throw Error(pe(
      130,
      n == null ? n : typeof n,
      ""
    ));
  }
}
function Ot(e, t, n) {
  if (t.node = n, typeof n == "object" && n !== null) {
    switch (n.$$typeof) {
      case lv:
        ju(e, t, n.type, n.props, n.ref);
        return;
      case ng:
        throw Error(pe(257));
      case Bd:
        var r = n._init;
        n = r(n._payload), Ot(e, t, n);
        return;
    }
    if (ku(n)) {
      up(e, t, n);
      return;
    }
    if (n === null || typeof n != "object" ? r = null : (r = Xh && n[Xh] || n["@@iterator"], r = typeof r == "function" ? r : null), r && (r = r.call(n))) {
      if (n = r.next(), !n.done) {
        var s = [];
        do
          s.push(n.value), n = r.next();
        while (!n.done);
        up(e, t, s);
      }
      return;
    }
    throw e = Object.prototype.toString.call(n), Error(pe(31, e === "[object Object]" ? "object with keys {" + Object.keys(n).join(", ") + "}" : e));
  }
  typeof n == "string" ? (r = t.blockedSegment, r.lastPushedText = Gh(t.blockedSegment.chunks, n, e.responseState, r.lastPushedText)) : typeof n == "number" && (r = t.blockedSegment, r.lastPushedText = Gh(t.blockedSegment.chunks, "" + n, e.responseState, r.lastPushedText));
}
function up(e, t, n) {
  for (var r = n.length, s = 0; s < r; s++) {
    var a = t.treeContext;
    t.treeContext = vu(a, r, s);
    try {
      $u(e, t, n[s]);
    } finally {
      t.treeContext = a;
    }
  }
}
function $u(e, t, n) {
  var r = t.blockedSegment.formatContext, s = t.legacyContext, a = t.context;
  try {
    return Ot(e, t, n);
  } catch (c) {
    if (Hd(), typeof c == "object" && c !== null && typeof c.then == "function") {
      n = c;
      var o = t.blockedSegment, l = Ho(e, o.chunks.length, null, o.formatContext, o.lastPushedText, !0);
      o.children.push(l), o.lastPushedText = !1, e = Ud(e, t.node, t.blockedBoundary, l, t.abortSet, t.legacyContext, t.context, t.treeContext).ping, n.then(e, e), t.blockedSegment.formatContext = r, t.legacyContext = s, t.context = a, Wo(a);
    } else throw t.blockedSegment.formatContext = r, t.legacyContext = s, t.context = a, Wo(a), c;
  }
}
function $v(e) {
  var t = e.blockedBoundary;
  e = e.blockedSegment, e.status = 3, kg(this, t, e);
}
function xg(e, t, n) {
  var r = e.blockedBoundary;
  e.blockedSegment.status = 3, r === null ? (t.allPendingTasks--, t.status !== 2 && (t.status = 2, t.destination !== null && t.destination.close())) : (r.pendingTasks--, r.forceClientRender || (r.forceClientRender = !0, e = n === void 0 ? Error(pe(432)) : n, r.errorDigest = t.onError(e), r.parentFlushed && t.clientRenderedBoundaries.push(r)), r.fallbackAbortableTasks.forEach(function(s) {
    return xg(s, t, n);
  }), r.fallbackAbortableTasks.clear(), t.allPendingTasks--, t.allPendingTasks === 0 && (r = t.onAllReady, r()));
}
function Go(e, t) {
  if (t.chunks.length === 0 && t.children.length === 1 && t.children[0].boundary === null) {
    var n = t.children[0];
    n.id = t.id, n.parentFlushed = !0, n.status === 1 && Go(e, n);
  } else e.completedSegments.push(t);
}
function kg(e, t, n) {
  if (t === null) {
    if (n.parentFlushed) {
      if (e.completedRootSegment !== null) throw Error(pe(389));
      e.completedRootSegment = n;
    }
    e.pendingRootTasks--, e.pendingRootTasks === 0 && (e.onShellError = oi, t = e.onShellReady, t());
  } else t.pendingTasks--, t.forceClientRender || (t.pendingTasks === 0 ? (n.parentFlushed && n.status === 1 && Go(t, n), t.parentFlushed && e.completedBoundaries.push(t), t.fallbackAbortableTasks.forEach($v, e), t.fallbackAbortableTasks.clear()) : n.parentFlushed && n.status === 1 && (Go(t, n), t.completedSegments.length === 1 && t.parentFlushed && e.partialBoundaries.push(t)));
  e.allPendingTasks--, e.allPendingTasks === 0 && (e = e.onAllReady, e());
}
function wg(e) {
  if (e.status !== 2) {
    var t = zr, n = cc.current;
    cc.current = ap;
    var r = so;
    so = e.responseState;
    try {
      var s = e.pingedTasks, a;
      for (a = 0; a < s.length; a++) {
        var o = s[a], l = e, c = o.blockedSegment;
        if (c.status === 0) {
          Wo(o.context);
          try {
            Ot(l, o, o.node), c.lastPushedText && c.textEmbedded && c.chunks.push(Od), o.abortSet.delete(o), c.status = 1, kg(l, o.blockedBoundary, c);
          } catch (g) {
            if (Hd(), typeof g == "object" && g !== null && typeof g.then == "function") {
              var u = o.ping;
              g.then(u, u);
            } else {
              o.abortSet.delete(o), c.status = 4;
              var f = o.blockedBoundary, h = g, d = Ki(l, h);
              if (f === null ? Uo(l, h) : (f.pendingTasks--, f.forceClientRender || (f.forceClientRender = !0, f.errorDigest = d, f.parentFlushed && l.clientRenderedBoundaries.push(f))), l.allPendingTasks--, l.allPendingTasks === 0) {
                var y = l.onAllReady;
                y();
              }
            }
          } finally {
          }
        }
      }
      s.splice(0, a), e.destination !== null && Gd(e, e.destination);
    } catch (g) {
      Ki(e, g), Uo(e, g);
    } finally {
      so = r, cc.current = n, n === ap && Wo(t);
    }
  }
}
function $a(e, t, n) {
  switch (n.parentFlushed = !0, n.status) {
    case 0:
      var r = n.id = e.nextSegmentId++;
      return n.lastPushedText = !1, n.textEmbedded = !1, e = e.responseState, ee(t, mw), ee(t, e.placeholderPrefix), e = ge(r.toString(16)), ee(t, e), Ne(t, gw);
    case 1:
      n.status = 2;
      var s = !0;
      r = n.chunks;
      var a = 0;
      n = n.children;
      for (var o = 0; o < n.length; o++) {
        for (s = n[o]; a < s.index; a++) ee(t, r[a]);
        s = jl(e, t, s);
      }
      for (; a < r.length - 1; a++) ee(t, r[a]);
      return a < r.length && (s = Ne(t, r[a])), s;
    default:
      throw Error(pe(390));
  }
}
function jl(e, t, n) {
  var r = n.boundary;
  if (r === null) return $a(e, t, n);
  if (r.parentFlushed = !0, r.forceClientRender) r = r.errorDigest, Ne(t, ww), ee(t, jw), r && (ee(t, bw), ee(t, ge(nt(r))), ee(t, $w)), Ne(t, Sw), $a(e, t, n);
  else if (0 < r.pendingTasks) {
    r.rootSegmentID = e.nextSegmentId++, 0 < r.completedSegments.length && e.partialBoundaries.push(r);
    var s = e.responseState, a = s.nextSuspenseID++;
    s = Q(s.boundaryPrefix + a.toString(16)), r = r.id = s, qh(t, e.responseState, r), $a(e, t, n);
  } else if (r.byteSize > e.progressiveChunkSize) r.rootSegmentID = e.nextSegmentId++, e.completedBoundaries.push(r), qh(t, e.responseState, r.id), $a(e, t, n);
  else {
    if (Ne(t, yw), n = r.completedSegments, n.length !== 1) throw Error(pe(391));
    jl(e, t, n[0]);
  }
  return Ne(t, vw);
}
function dp(e, t, n) {
  return Zw(t, e.responseState, n.formatContext, n.id), jl(e, t, n), Qw(t, n.formatContext);
}
function fp(e, t, n) {
  for (var r = n.completedSegments, s = 0; s < r.length; s++) vg(e, t, n, r[s]);
  if (r.length = 0, e = e.responseState, r = n.id, n = n.rootSegmentID, ee(t, e.startInlineScript), e.sentCompleteBoundaryFunction ? ee(t, ev) : (e.sentCompleteBoundaryFunction = !0, ee(t, Xw)), r === null) throw Error(pe(395));
  return n = ge(n.toString(16)), ee(t, r), ee(t, tv), ee(t, e.segmentPrefix), ee(t, n), Ne(t, nv);
}
function vg(e, t, n, r) {
  if (r.status === 2) return !0;
  var s = r.id;
  if (s === -1) {
    if ((r.id = n.rootSegmentID) === -1) throw Error(pe(392));
    return dp(e, t, r);
  }
  return dp(e, t, r), e = e.responseState, ee(t, e.startInlineScript), e.sentCompleteSegmentFunction ? ee(t, Yw) : (e.sentCompleteSegmentFunction = !0, ee(t, Vw)), ee(t, e.segmentPrefix), s = ge(s.toString(16)), ee(t, s), ee(t, Jw), ee(t, e.placeholderPrefix), ee(t, s), Ne(t, qw);
}
function Gd(e, t) {
  Dt = new Uint8Array(512), Pt = 0;
  try {
    var n = e.completedRootSegment;
    if (n !== null && e.pendingRootTasks === 0) {
      jl(e, t, n), e.completedRootSegment = null;
      var r = e.responseState.bootstrapChunks;
      for (n = 0; n < r.length - 1; n++) ee(t, r[n]);
      n < r.length && Ne(t, r[n]);
    }
    var s = e.clientRenderedBoundaries, a;
    for (a = 0; a < s.length; a++) {
      var o = s[a];
      r = t;
      var l = e.responseState, c = o.id, u = o.errorDigest, f = o.errorMessage, h = o.errorComponentStack;
      if (ee(r, l.startInlineScript), l.sentClientRenderFunction ? ee(r, sv) : (l.sentClientRenderFunction = !0, ee(
        r,
        rv
      )), c === null) throw Error(pe(395));
      ee(r, c), ee(r, iv), (u || f || h) && (ee(r, oc), ee(r, ge(lc(u || "")))), (f || h) && (ee(r, oc), ee(r, ge(lc(f || "")))), h && (ee(r, oc), ee(r, ge(lc(h)))), Ne(r, av);
    }
    s.splice(0, a);
    var d = e.completedBoundaries;
    for (a = 0; a < d.length; a++) fp(e, t, d[a]);
    d.splice(0, a), Wh(t), Dt = new Uint8Array(512), Pt = 0;
    var y = e.partialBoundaries;
    for (a = 0; a < y.length; a++) {
      var g = y[a];
      e: {
        s = e, o = t;
        var k = g.completedSegments;
        for (l = 0; l < k.length; l++) if (!vg(
          s,
          o,
          g,
          k[l]
        )) {
          l++, k.splice(0, l);
          var b = !1;
          break e;
        }
        k.splice(0, l), b = !0;
      }
      if (!b) {
        e.destination = null, a++, y.splice(0, a);
        return;
      }
    }
    y.splice(0, a);
    var p = e.completedBoundaries;
    for (a = 0; a < p.length; a++) fp(e, t, p[a]);
    p.splice(0, a);
  } finally {
    Wh(t), e.allPendingTasks === 0 && e.pingedTasks.length === 0 && e.clientRenderedBoundaries.length === 0 && e.completedBoundaries.length === 0 && t.close();
  }
}
function hp(e, t) {
  try {
    var n = e.abortableTasks;
    n.forEach(function(r) {
      return xg(r, e, t);
    }), n.clear(), e.destination !== null && Gd(e, e.destination);
  } catch (r) {
    Ki(e, r), Uo(e, r);
  }
}
_d.renderToReadableStream = function(e, t) {
  return new Promise(function(n, r) {
    var s, a, o = new Promise(function(f, h) {
      a = f, s = h;
    }), l = jv(e, sw(t ? t.identifierPrefix : void 0, t ? t.nonce : void 0, t ? t.bootstrapScriptContent : void 0, t ? t.bootstrapScripts : void 0, t ? t.bootstrapModules : void 0), iw(t ? t.namespaceURI : void 0), t ? t.progressiveChunkSize : void 0, t ? t.onError : void 0, a, function() {
      var f = new ReadableStream({ type: "bytes", pull: function(h) {
        if (l.status === 1) l.status = 2, X1(h, l.fatalError);
        else if (l.status !== 2 && l.destination === null) {
          l.destination = h;
          try {
            Gd(l, h);
          } catch (d) {
            Ki(l, d), Uo(l, d);
          }
        }
      }, cancel: function() {
        hp(l);
      } }, { highWaterMark: 0 });
      f.allReady = o, n(f);
    }, function(f) {
      o.catch(function() {
      }), r(f);
    }, s);
    if (t && t.signal) {
      var c = t.signal, u = function() {
        hp(l, c.reason), c.removeEventListener("abort", u);
      };
      c.addEventListener("abort", u);
    }
    wg(l);
  });
};
_d.version = "18.3.1";
var zs, jg;
zs = Rs, jg = _d;
zs.version;
zs.renderToString;
var bv = zs.renderToStaticMarkup;
zs.renderToNodeStream;
zs.renderToStaticNodeStream;
jg.renderToReadableStream;
const Sv = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], pp = 255 / 31;
async function _r(e, { size: t = 0, width: n = t, height: r = t, alpha: s }) {
  const a = bv(e).replace("<svg ", `<svg width="${n}" height="${r}" `), o = new Image();
  o.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(a)}`, await o.decode();
  const l = document.createElement("canvas");
  l.width = n, l.height = r;
  const c = l.getContext("2d", { willReadFrequently: !0 });
  if (!c) return o.src;
  c.drawImage(o, 0, 0, n, r);
  const u = c.getImageData(0, 0, n, r), f = u.data;
  for (let h = 0; h < r; h++)
    for (let d = 0; d < n; d++) {
      const y = (h * n + d) * 4, g = Sv[(h & 3) * 4 + (d & 3)] / 16 - 0.47, k = f[y + 3];
      {
        if (k < 128) {
          f[y + 3] = 0;
          continue;
        }
        f[y + 3] = 255;
        for (let b = 0; b < 3; b++) f[y + b] = Math.min(255, Math.round(Math.round(f[y + b] / pp + g) * pp));
      }
    }
  return c.putImageData(u, 0, 0), l.toDataURL("image/png");
}
const mp = 100, Mv = 15e3, gp = 45e3;
class $g {
  constructor(t) {
    var n, r;
    this.ctx = t, this.local = {}, this.follow = !0, this.peers = /* @__PURE__ */ new Map(), this.mine = {}, this.listeners = /* @__PURE__ */ new Set(), this.remote = /* @__PURE__ */ new Map(), this.pending = /* @__PURE__ */ new Map(), this.beat = 0, this.announcing = 0, this.version = 0, this.subscribe = (s) => (this.listeners.add(s), () => this.listeners.delete(s)), this.view = { ...((n = t == null ? void 0 : t.snapshot) == null ? void 0 : n.view) ?? {} }, this.by = ((r = t == null ? void 0 : t.snapshot) == null ? void 0 : r.by) ?? null, t && (t.onOp((s) => {
      (s == null ? void 0 : s.t) === "set" && (this.view[s.key] = s.value, this.by = s.by ?? null, this.follow && this.fire(s.key), this.bump());
    }), t.onEphemeral((s, a) => {
      if (a !== t.me.id) {
        if ((s == null ? void 0 : s.t) === "bye") this.peers.delete(a);
        else if ((s == null ? void 0 : s.t) === "me")
          this.peers.has(a) || window.setTimeout(() => this.announce(), 200), this.peers.set(a, { id: a, tab: s.tab, free: !!s.free, hover: typeof s.hover == "number" ? s.hover : null, at: Date.now() });
        else return;
        this.bump();
      }
    }), this.beat = window.setInterval(() => {
      this.announce();
      for (const [s, a] of this.peers) Date.now() - a.at > gp && this.peers.delete(s);
      this.bump();
    }, Mv));
  }
  destroy() {
    window.clearInterval(this.beat), window.clearTimeout(this.announcing);
    for (const t of this.pending.values()) t.timer && window.clearTimeout(t.timer);
  }
  bump() {
    this.version++;
    for (const t of this.listeners) t();
  }
  get(t) {
    return !this.follow && t in this.local ? this.local[t] : this.view[t];
  }
  set(t, n) {
    var a;
    if (!this.follow) {
      this.local[t] = n, this.bump();
      return;
    }
    if (this.view[t] = n, this.by = ((a = this.ctx) == null ? void 0 : a.me.id) ?? null, this.bump(), !this.ctx) return;
    const r = this.pending.get(t) ?? { value: n, timer: null, last: 0 };
    r.value = n, this.pending.set(t, r);
    const s = () => {
      r.timer = null, r.last = performance.now(), this.ctx.send({ t: "set", key: t, value: r.value }).catch(() => {
      });
    };
    performance.now() - r.last > mp ? s() : r.timer || (r.timer = window.setTimeout(s, mp));
  }
  /** Called when the group's value for key changes under us (and we're following). */
  onRemote(t, n) {
    let r = this.remote.get(t);
    return r || this.remote.set(t, r = /* @__PURE__ */ new Set()), r.add(n), () => {
      r.delete(n);
    };
  }
  fire(t) {
    for (const n of this.remote.get(t) ?? []) n(this.view[t]);
  }
  setFollow(t) {
    if (t !== this.follow) {
      if (t || (this.local = { ...this.view }), this.follow = t, t) {
        const n = Object.keys(this.view).filter((r) => JSON.stringify(this.local[r]) !== JSON.stringify(this.view[r]));
        this.local = {};
        for (const r of n) this.fire(r);
      }
      this.me({ free: !t }), this.bump();
    }
  }
  /** What I'm doing, for everyone else's presence (merged, then sent). */
  me(t) {
    const n = { ...this.mine, ...t };
    JSON.stringify(n) !== JSON.stringify(this.mine) && (this.mine = n, this.announce());
  }
  // Ephemeral messages are "volatile": one sent while the last is still going out is dropped. So
  // changes made together (going free and changing tab) are gathered into one message.
  announce() {
    !this.ctx || this.announcing || (this.announcing = window.setTimeout(() => {
      var t;
      this.announcing = 0, (t = this.ctx) == null || t.ephemeral({ t: "me", ...this.mine, free: !this.follow });
    }, 40));
  }
  livePeers() {
    return [...this.peers.values()].filter((t) => Date.now() - t.at < gp);
  }
  name(t) {
    var r;
    if (t == null) return "";
    const n = (r = this.ctx) == null ? void 0 : r.user(t);
    return (n == null ? void 0 : n.displayName) || (n == null ? void 0 : n.username) || "someone";
  }
}
const $l = E.createContext(null), Zd = new $g(null);
function Cv({ store: e, children: t }) {
  return /* @__PURE__ */ i.jsx($l.Provider, { value: e, children: t });
}
function Ji() {
  const e = E.useContext($l) ?? Zd;
  return E.useSyncExternalStore(e.subscribe, () => e.version), e;
}
function bg() {
  return E.useContext($l) ?? Zd;
}
function er(e, t) {
  const n = Ji(), r = n.get(e), s = r === void 0 ? t : r, a = E.useRef(s);
  a.current = s;
  const o = E.useCallback(
    (l) => n.set(e, typeof l == "function" ? l(a.current) : l),
    [n, e]
  );
  return [s, o];
}
function Lv(e, t) {
  const n = E.useContext($l) ?? Zd, r = E.useRef(t);
  r.current = t, E.useEffect(() => n.onRemote(e, (s) => r.current(s)), [n, e]);
}
function Sg({ id: e, size: t = 20, title: n }) {
  var o, l;
  const r = Ji(), s = (o = r.ctx) == null ? void 0 : o.user(e), a = r.name(e);
  return /* @__PURE__ */ i.jsx("span", { className: "cf-face", style: { width: t, height: t, background: (s == null ? void 0 : s.color) || "#5865f2", fontSize: Math.round(t * 0.5) }, title: n ?? a, children: s != null && s.avatarId ? /* @__PURE__ */ i.jsx("img", { src: `/files/${s.avatarId}/avatar`, alt: "", draggable: !1 }) : (l = [...a][0]) == null ? void 0 : l.toUpperCase() });
}
function Ev() {
  const e = Ji();
  return e.ctx ? /* @__PURE__ */ i.jsxs(
    "button",
    {
      className: `cf-follow${e.follow ? "" : " is-free"}`,
      onClick: () => e.setFollow(!e.follow),
      title: e.follow ? "You see what the group sees, and what you do moves everyone. Click to look around on your own." : "You're looking on your own. Click to rejoin the group.",
      children: [
        /* @__PURE__ */ i.jsx("span", { className: "cf-follow-dot", "aria-hidden": !0 }),
        e.follow ? "Following the group" : "Free look"
      ]
    }
  ) : null;
}
const yp = "(max-width: 640px), (max-height: 500px) and (pointer: coarse)";
function Mg() {
  const [e, t] = E.useState(() => typeof window < "u" && window.matchMedia(yp).matches);
  return E.useEffect(() => {
    const n = window.matchMedia(yp), r = () => t(n.matches);
    return n.addEventListener("change", r), () => n.removeEventListener("change", r);
  }, []), e;
}
function De(e) {
  let t = e >>> 0;
  return () => {
    t = t + 1831565813 >>> 0;
    let n = t;
    return n = Math.imul(n ^ n >>> 15, n | 1), n ^= n + Math.imul(n ^ n >>> 7, n | 61), ((n ^ n >>> 14) >>> 0) / 4294967296;
  };
}
const Hi = 56, Zo = 28, Mn = 3, vt = (Mn / 2) ** 2, Nv = 2 / Mn, Ye = { x0: -21, x1: 16, y0: -8.5, y1: 18.5 }, Cg = 34, Qd = (Ye.x1 - Ye.x0) * Mn, bl = (Ye.y1 - Ye.y0) * Mn, Lg = 300, Vd = 40, Av = bl * (Hi / 2) + Vd, Bn = (Qd + bl) * (Hi / 2) + Vd * 2, Vr = (Qd + bl) * (Zo / 2) + Cg + Lg + Vd;
function vi(e, t) {
  return { x: Av + (e - t) * Hi / 2, y: Lg + (e + t) * Zo / 2 };
}
const Eg = (e, t) => ({ u: (e - Ye.x0) * Mn, v: (Ye.y1 - t) * Mn }), se = (e, t) => {
  const n = Eg(e, t);
  return vi(n.u, n.v);
}, xp = (e) => -6.75 + 0.18 * Math.sin(e * 0.9) + (e > 6 ? (e - 6) * 0.14 : 0), uc = (e) => -12.6 + 0.4 * Math.sin(e / 1.7), dc = (e) => 3.6 + 0.45 * Math.sin(e / 2), ba = 0.42;
function Zt(e, t) {
  return t < xp(e) || Math.abs(e - uc(t)) < ba || t < 12.5 && Math.abs(e - dc(t)) < ba ? "water" : t < xp(e) + 0.35 || Math.abs(e - uc(t)) < ba + 0.35 || t < 12.5 && Math.abs(e - dc(t)) < ba + 0.35 ? "shore" : e > -1.6 && e < 0.8 && t > -7.8 && t < -7.15 || Math.abs(e - uc(t)) < 1.6 || t < 12.5 && Math.abs(e - dc(t)) < 1.5 || e > -10.8 && e < -9.1 && t > -2.8 && t < -0.4 ? "park" : e > -1.8 && e < 1.8 && t > -6.2 && t < -2.6 ? "paved" : "grass";
}
const kp = (e, t) => Zt(e, t) === "water", wp = 0.2;
function Tv() {
  const e = (n, r) => [n, r].sort().join("|"), t = /* @__PURE__ */ new Map();
  for (const n of Sn)
    for (let r = 1; r < n.stations.length; r++) {
      const s = e(n.stations[r - 1].name, n.stations[r].name);
      t.set(s, [...t.get(s) ?? [], n.id]);
    }
  return Sn.map((n) => {
    const r = n.stations.map((a, o) => {
      let l = 0, c = 0;
      for (const u of [o - 1, o + 1]) {
        if (u < 0 || u >= n.stations.length) continue;
        const f = n.stations[u], h = t.get(e(a.name, f.name)) ?? [];
        if (h.length < 2) continue;
        const d = f.x - a.x, y = f.y - a.y, g = Math.hypot(d, y) || 1, k = h.indexOf(n.id) === 0 ? 1 : -1;
        l = -y / g * wp * k, c = d / g * wp * k;
      }
      return { x: a.x + l, y: a.y + c };
    }), s = [0];
    for (let a = 1; a < r.length; a++) s.push(s[a - 1] + Math.hypot(r[a].x - r[a - 1].x, r[a].y - r[a - 1].y));
    return { line: n, pts: r, cum: s };
  });
}
function vn(e, t) {
  const n = Math.max(0, Math.min(e.cum[e.cum.length - 1], t));
  let r = 0;
  for (; r < e.cum.length - 2 && e.cum[r + 1] < n; ) r++;
  const s = e.pts[r], a = e.pts[r + 1], o = e.cum[r + 1] - e.cum[r] || 1, l = (n - e.cum[r]) / o;
  return { x: s.x + (a.x - s.x) * l, y: s.y + (a.y - s.y) * l, hx: (a.x - s.x) / o, hy: (a.y - s.y) / o };
}
const Qt = 0.1, Sa = (e, t, n, r, s) => {
  const a = 1 - s;
  return {
    x: a * a * a * e.x + 3 * a * a * s * t.x + 3 * a * s * s * n.x + s * s * s * r.x,
    y: a * a * a * e.y + 3 * a * a * s * t.y + 3 * a * s * s * n.y + s * s * s * r.y
  };
};
function Qo(e, t, n, r) {
  const s = vn(e, t), a = { x: s.hx * n, y: s.hy * n }, o = { x: -a.y, y: a.x }, l = { x: s.x + o.x * Qt, y: s.y + o.y * Qt }, c = { x: s.x - o.x * Qt, y: s.y - o.y * Qt }, u = [];
  if (!r) {
    const b = { x: s.x + a.x * 0.28, y: s.y + a.y * 0.28 };
    for (let p = 1; p <= 10; p++) u.push(Sa(l, { x: l.x + a.x * 0.14, y: l.y + a.y * 0.14 }, { x: b.x + o.x * Qt, y: b.y + o.y * Qt }, b, p / 10));
    for (let p = 1; p < 10; p++) u.push(Sa(b, { x: b.x - o.x * Qt, y: b.y - o.y * Qt }, { x: c.x + a.x * 0.14, y: c.y + a.y * 0.14 }, c, p / 10));
    return u;
  }
  const f = 0.5, h = 0.7, d = { x: s.x + a.x * h, y: s.y + a.y * h }, y = { x: d.x + o.x * f, y: d.y + o.y * f }, g = { x: d.x - o.x * f, y: d.y - o.y * f }, k = h / 2;
  for (let b = 1; b <= 12; b++) u.push(Sa(l, { x: l.x + a.x * k, y: l.y + a.y * k }, { x: y.x - a.x * k, y: y.y - a.y * k }, y, b / 12));
  for (let b = 1; b < 24; b++) {
    const p = Math.PI / 2 - Math.PI * b / 24;
    u.push({ x: d.x + (a.x * Math.cos(p) + o.x * Math.sin(p)) * f, y: d.y + (a.y * Math.cos(p) + o.y * Math.sin(p)) * f });
  }
  for (let b = 0; b < 12; b++) u.push(Sa(g, { x: g.x - a.x * k, y: g.y - a.y * k }, { x: c.x + a.x * k, y: c.y + a.y * k }, c, b / 12));
  return u;
}
function vp(e, t) {
  const n = e.cum[t[0]], r = e.cum[t[1]], s = e.cum.length - 1, a = [], o = 0.04;
  for (let f = n; f <= r + 1e-6; f += o) {
    const h = vn(e, Math.min(f, r));
    a.push({ x: h.x - h.hy * Qt, y: h.y + h.hx * Qt, d: Math.min(f, r), dir: 1 });
  }
  const [l, c] = Ng(e);
  for (const f of Qo(e, r, 1, t[1] === s && c)) a.push({ ...f, d: r, dir: 0 });
  for (let f = r; f >= n - 1e-6; f -= o) {
    const h = vn(e, Math.max(f, n));
    a.push({ x: h.x + h.hy * Qt, y: h.y - h.hx * Qt, d: Math.max(f, n), dir: -1 });
  }
  for (const f of Qo(e, n, -1, t[0] === 0 && l)) a.push({ ...f, d: n, dir: 0 });
  const u = [0];
  for (let f = 1; f < a.length; f++) u.push(u[f - 1] + Math.hypot(a[f].x - a[f - 1].x, a[f].y - a[f - 1].y));
  return u.push(u[u.length - 1] + Math.hypot(a[0].x - a[a.length - 1].x, a[0].y - a[a.length - 1].y)), { pts: a, cum: u };
}
function Ng(e) {
  const t = (r) => Sn.some((s) => s.id !== e.line.id && s.stations.some((a) => a.name === r)), n = e.line.stations;
  return [!t(n[0].name), !t(n[n.length - 1].name)];
}
const io = (e) => {
  const [t, n] = Ng(e);
  return [t ? Qo(e, 0, -1, !0) : null, n ? Qo(e, e.cum[e.cum.length - 1], 1, !0) : null].filter((r) => r !== null);
};
function Fv(e, t) {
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
const Iv = (e, t) => e === "landmark" || e === "barn" ? 90 : e === "home" ? t * 0.45 : e === "broad" ? t * 0.5 : e === "cedar" ? t * 0.22 : e === "building" ? 46 : e === "tower" ? 26 : 28 * t, Rv = /* @__PURE__ */ new Set(["Bloor-Yonge"]);
function zv() {
  const e = De(51015), t = Tv(), n = [];
  for (let M = 0; M < Qd; M++)
    for (let N = 0; N < bl; N++) {
      const W = Ye.x0 + (M + 0.5) / Mn, $ = Ye.y1 - (N + 0.5) / Mn;
      n.push({ x: W, y: $, kind: Zt(W, $), shade: e() });
    }
  const r = (M, N, W, $, T, P = 60) => {
    for (let G = 0, R = 0; R < N && G < N * P; G++) {
      const Z = Ye.x0 + 0.4 + e() * (Ye.x1 - Ye.x0 - 0.8), J = Ye.y0 + 0.4 + e() * (Ye.y1 - Ye.y0 - 0.8), ie = Zt(Z, J);
      if (ie === "water" || ie === "shore" || !T(Z, J) || !h(Z, J, $ * Nv) || c(Z, J, 0.45) || y(Z, J, 0.6)) continue;
      const ce = W();
      u(M, Z, J, ce) || (f.push({ kind: M, x: Z, y: J, size: ce, seed: Math.floor(e() * 1e9) }), R++);
    }
  }, s = [];
  for (const M of t) {
    const N = M.cum[M.cum.length - 1];
    for (let W = 0; W <= N; W += 0.2) {
      const $ = vn(M, W), T = se($.x, $.y);
      s.push({ x: T.x, y: T.y, gx: $.x, gy: $.y });
    }
    for (const W of io(M))
      for (let $ = 0; $ < W.length; $ += 3) {
        const T = se(W[$].x, W[$].y);
        s.push({ x: T.x, y: T.y, gx: W[$].x, gy: W[$].y });
      }
  }
  const a = (M, N, W, $) => {
    const T = $.x - W.x, P = $.y - W.y, G = Math.max(0, Math.min(1, ((M - W.x) * T + (N - W.y) * P) / (T * T + P * P || 1)));
    return Math.hypot(W.x + T * G - M, W.y + P * G - N);
  }, o = t.flatMap((M) => [{ id: M.line.id, main: !0, ps: M.pts }, ...io(M).map((N) => ({ id: M.line.id, main: !1, ps: N }))]), l = (M, N, W) => Math.min(
    ...o.filter(($) => !($.main && $.id === W)).map(({ ps: $ }) => $.slice(1).reduce((T, P, G) => Math.min(T, a(M, N, $[G], P)), 1 / 0))
  ), c = (M, N, W) => s.some(($) => Math.abs($.gx - M) < W && Math.abs($.gy - N) < W && Math.hypot($.gx - M, $.gy - N) < W), u = (M, N, W, $) => {
    const T = se(N, W), P = Fv(M, $), G = Iv(M, $);
    return s.some((R) => R.y < T.y + 4 && R.y > T.y - P - 10 && Math.abs(R.x - T.x) < G / 2 + 14);
  }, f = [], h = (M, N, W) => f.every(($) => Math.hypot($.x - M, $.y - N) > W), d = rk(), y = (M, N, W) => d.some(($) => Math.hypot($.x - M, $.y - N) < W);
  f.push({ kind: "tower", x: -1.55, y: -6.25, size: 300, seed: 1 });
  const g = [], k = (M, N, W, $, T, P) => {
    for (const [G, R] of [[0, 0], ...P]) {
      const Z = W + G, J = $ + R, ie = Zt(Z, J);
      if (ie === "water" || ie === "shore" || c(Z, J, 0.45) || y(Z, J, 0.55)) continue;
      f.push({ kind: "home", x: Z, y: J, size: T, seed: M === "mason" ? 7 : 11, who: M });
      const ce = se(Z, J);
      g.push({ who: M, label: N, x: ce.x, y: ce.y - T - 18 });
      return;
    }
  }, b = (M, N) => Array.from({ length: 14 }, (W, $) => [M * ($ + 1) * 0.15, N * ($ + 1) * 0.15]);
  k("mason", "", -2.9, 1, 72, b(-0.4, 1)), k("jane", "", 2.6, 6.9, 112, b(0.6, 1));
  const p = (M, N, W, $, T, P) => {
    for (const [G, R] of [[0, 0], ...P]) {
      const Z = W + G, J = $ + R, ie = Zt(Z, J);
      if (!(ie === "water" || ie === "shore" || c(Z, J, 0.45) || y(Z, J, 0.55) || !h(Z, J, 0.6))) {
        f.push({ kind: "landmark", x: Z, y: J, size: T, seed: 3, which: M });
        return;
      }
    }
  };
  p("tsp", "Trinity-St. Paul's · Tafelmusik", -2.55, -0.6, 78, b(-0.2, -0.6)), p("dome", "SkyDome", -2.55, -6.05, 40, b(-0.3, 0.2)), r("building", Math.round(26 * vt), () => 40 + e() * 120, 0.42, (M, N) => Zt(M, N) === "paved", 200);
  const m = (M, N) => Zt(M, N) === "park";
  r("broad", Math.round(150 * vt), () => 90 + e() * 70, 0.5, m), r("cedar", Math.round(40 * vt), () => 120 + e() * 70, 0.5, m), r("broad", Math.round(80 * vt), () => 80 + e() * 60, 0.8, (M, N) => Zt(M, N) === "grass"), r("cedar", Math.round(15 * vt), () => 110 + e() * 60, 0.9, (M, N) => Zt(M, N) === "grass");
  const w = (M, N) => Zt(M, N) === "grass";
  r("barn", Math.round(5 * vt), () => 30 + e() * 8, 1.4, w, 300), r("fence", Math.round(22 * vt), () => 0.9 + e() * 0.5, 0.7, w), r("flock", Math.round(10 * vt), () => 0.85 + e() * 0.3, 1, w), r("hay", Math.round(22 * vt), () => 0.8 + e() * 0.3, 0.5, w), r("flowers", Math.round(110 * vt), () => 0.7 + e() * 0.6, 0.35, (M, N) => Zt(M, N) !== "paved"), r("boulder", Math.round(70 * vt), () => 0.6 + e() * 0.7, 0.5, () => !0), r("stack", Math.round(14 * vt), () => 0.7 + e() * 0.4, 0.6, m), r("fern", Math.round(160 * vt), () => 0.7 + e() * 0.6, 0.3, () => !0);
  const S = [], j = /* @__PURE__ */ new Set();
  for (const M of t)
    M.line.stations.forEach((N, W) => {
      var L;
      if (j.has(N.name)) return;
      j.add(N.name);
      const $ = vn(M, M.cum[W]), T = ((L = d.find((A) => A.name === N.name)) == null ? void 0 : L.lines) ?? [M.line.id], P = { x: -$.hy, y: $.hx }, G = se($.x + P.x * 0.5, $.y + P.y * 0.5), R = se($.x - P.x * 0.5, $.y - P.y * 0.5), Z = G.y < R.y ? 1 : -1, J = W === 0 || W === M.line.stations.length - 1, ie = T.length > 1 || J, ce = ie ? 0.46 : 0.3, ve = (A, K, q) => {
        const xe = $.x + $.hx * q - $.hy * A * (0.52 + K), Ue = $.y + $.hy * q + $.hx * A * (0.52 + K);
        if (kp(xe, Ue)) return !1;
        for (const Be of [-ce, -ce / 2, 0, ce / 2, ce])
          for (const Kn of [0.38, 0.52, 0.66]) {
            const We = Kn + K, Xr = $.x + $.hx * (Be + q) - $.hy * A * We, Ds = $.y + $.hy * (Be + q) + $.hx * A * We;
            if (l(Xr, Ds, M.line.id) < 0.35 || l(Xr, Ds) < 0.27) return !1;
          }
        return !0;
      }, je = -Z, Qe = [0, ce + 0.4, -(ce + 0.4)].flatMap(
        (A) => [0, 0.2, 0.35, 0.5, 0.7].flatMap((K) => [
          [Z, K, A],
          [je, K, A]
        ])
      ), Fe = Rv.has(N.name) ? void 0 : Qe.find(([A, K, q]) => ve(A, K, q)), [ae, me, x] = Fe ?? [Z, 0, 0];
      S.push({ name: N.name, lines: T, x: $.x, y: $.y, hx: $.hx, hy: $.hy, side: ae, shift: me, slide: x, major: ie, bare: !Fe, label: { dx: 0, dy: -42 } });
    });
  const C = 1 / (0.72 * 0.62), F = (M) => (M.name.length * 7.4 + M.lines.length * 10 + 12) * C, _ = 16 * C, V = g.filter((M) => M.label).map((M) => ({ x0: M.x - 30 * C, y0: M.y - 18 * C, x1: M.x + 30 * C, y1: M.y })), z = S.filter((M) => !M.bare).flatMap(
    (M) => [-0.3, 0, 0.3].map((N) => {
      const W = 0.52 + M.shift;
      return se(M.x + M.hx * (N + M.slide) - M.hy * M.side * W, M.y + M.hy * (N + M.slide) + M.hx * M.side * W);
    })
  ), B = t.flatMap((M) => {
    const N = M.cum[M.cum.length - 1], W = [];
    for (let $ = 0; $ <= N; $ += 0.04) {
      const T = vn(M, $);
      for (const P of [-0.18, 0, 0.18]) W.push(se(T.x - T.hy * P, T.y + T.hx * P));
    }
    for (const $ of io(M)) for (const T of $) W.push(se(T.x, T.y));
    return W;
  }), ne = [...S].sort((M, N) => Number(N.major) - Number(M.major));
  for (const M of ne) {
    const N = se(M.x, M.y), W = F(M), $ = _, T = [];
    for (const R of [1, 1.7])
      T.push(
        [0, -(30 * R + $ / 2)],
        [W / 2 + 14 * R, -(18 * R + $ / 2)],
        [-(W / 2 + 14 * R), -(18 * R + $ / 2)],
        [W / 2 + 22 * R, 0],
        [-(W / 2 + 22 * R), 0],
        [W / 2 + 14 * R, 18 * R + $ / 2],
        [-(W / 2 + 14 * R), 18 * R + $ / 2],
        [0, 30 * R + $ / 2]
      );
    let P = T[0], G = 1 / 0;
    T.forEach(([R, Z], J) => {
      const ie = { x0: N.x + R - W / 2 - 4, y0: N.y + Z - $ / 2 - 4, x1: N.x + R + W / 2 + 4, y1: N.y + Z + $ / 2 + 4 }, ce = (je) => je.x > ie.x0 && je.x < ie.x1 && je.y > ie.y0 && je.y < ie.y1;
      let ve = J * 2;
      for (const je of B) ce(je) && (ve += 1);
      for (const je of z) ce(je) && (ve += 10);
      for (const je of V) ie.x0 < je.x1 && ie.x1 > je.x0 && ie.y0 < je.y1 && ie.y1 > je.y0 && (ve += 60);
      ve < G && (G = ve, P = [R, Z]);
    }), M.label = { dx: P[0], dy: P[1] }, V.push({ x0: N.x + P[0] - W / 2, y0: N.y + P[1] - $ / 2, x1: N.x + P[0] + W / 2, y1: N.y + P[1] + $ / 2 });
  }
  for (const M of S) {
    if (e() > 0.35 || M.bare) continue;
    const N = { x: -M.hy * M.side, y: M.hx * M.side }, W = M.x + N.x * (0.62 + M.shift) + M.hx * (0.75 + M.slide), $ = M.y + N.y * (0.62 + M.shift) + M.hy * (0.75 + M.slide);
    !kp(W, $) && !u("lantern", W, $, 0.8) && f.push({ kind: "lantern", x: W, y: $, size: 0.8, seed: 0 });
  }
  r("lantern", Math.round(30 * vt), () => 0.8 + e() * 0.25, 0.8, m), f.sort((M, N) => se(M.x, M.y).y - se(N.x, N.y).y);
  const re = f.filter((M) => M.kind === "lantern").map((M) => {
    const N = se(M.x, M.y);
    return { x: N.x, y: N.y - 39 * M.size };
  }), X = f.flatMap((M) => {
    const N = se(M.x, M.y);
    return M.kind === "building" ? [{ x: N.x, y: N.y - M.size - 11 }] : M.kind === "tower" ? [{ x: N.x + 9, y: N.y - M.size * 0.7 }] : M.kind === "home" && M.who === "mason" ? [{ x: N.x, y: N.y - M.size - 13 }] : M.kind === "landmark" && M.which === "dome" ? [{ x: N.x, y: N.y - 66 }] : M.kind === "landmark" && M.which === "tsp" ? [{ x: N.x + 8, y: N.y - 44 }] : M.kind === "barn" ? [{ x: N.x, y: N.y - M.size - 22 }] : [];
  });
  return { tiles: n, tracks: t, stations: S, things: f, lights: re, homes: g, perches: X };
}
const Ag = "http://www.w3.org/2000/svg", jp = {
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
}, $p = {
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
}, Ke = (e) => e.map((t) => `${t.x.toFixed(1)},${t.y.toFixed(1)}`).join(" "), _v = (e, t) => `M${e},${t - Zo / 2 - 0.6} L${e + Hi / 2 + 1},${t} L${e},${t + Zo / 2 + 0.6} L${e - Hi / 2 - 1},${t} Z`;
function Dv(e, t) {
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
function Pv({ world: e, P: t }) {
  const n = (Ye.x1 - Ye.x0) * Mn, r = (Ye.y1 - Ye.y0) * Mn, s = vi(0, r), a = vi(n, r), o = vi(n, 0), l = (u) => ({ x: u.x, y: u.y + Cg }), c = De(91);
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsx("polygon", { points: Ke([s, a, l(a), l(s)]), fill: t.side }),
    /* @__PURE__ */ i.jsx("polygon", { points: Ke([a, o, l(o), l(a)]), fill: t.sideDark }),
    e.tiles.map((u, f) => {
      const h = se(u.x, u.y);
      return /* @__PURE__ */ i.jsx("path", { d: _v(h.x, h.y), fill: Dv(u, t) }, f);
    }),
    e.tiles.filter((u) => u.kind === "water" && c() < 0.35).map((u, f) => {
      const h = se(u.x, u.y);
      return /* @__PURE__ */ i.jsx("line", { x1: h.x - 8, y1: h.y + (c() - 0.5) * 6, x2: h.x + 6, y2: h.y + (c() - 0.5) * 6, stroke: t.glint, strokeWidth: 2, opacity: 0.25 + c() * 0.3 }, `g${f}`);
    })
  ] });
}
function Ov({ world: e, P: t }) {
  const n = [];
  return e.tracks.forEach((r) => {
    const s = r.cum[r.cum.length - 1], a = 0.12, o = (u) => {
      const f = [];
      for (let h = 0; h <= s + 1e-6; h += a) {
        const d = vn(r, h);
        f.push(se(d.x - d.hy * u, d.y + d.hx * u));
      }
      return f;
    };
    for (let u = 0; u < s; u += a) {
      const f = vn(r, u);
      if (Zt(f.x, f.y) !== "water") continue;
      const h = vn(r, Math.min(s, u + a)), d = se(f.x - f.hy * 0.42, f.y + f.hx * 0.42), y = se(h.x - h.hy * 0.42, h.y + h.hx * 0.42), g = se(f.x + f.hy * 0.42, f.y - f.hx * 0.42), k = se(h.x + h.hy * 0.42, h.y - h.hx * 0.42), b = d.y > g.y ? [d, y] : [g, k];
      n.push(
        /* @__PURE__ */ i.jsxs("g", { children: [
          /* @__PURE__ */ i.jsx("polygon", { points: Ke([b[0], b[1], { x: b[1].x, y: b[1].y + 8 }, { x: b[0].x, y: b[0].y + 8 }]), fill: t.woodDark }),
          /* @__PURE__ */ i.jsx("polygon", { points: Ke([d, y, k, g]), fill: t.wood }),
          Math.round(u / a) % 4 === 0 && /* @__PURE__ */ i.jsx("rect", { x: b[0].x - 1.5, y: b[0].y + 7, width: 3, height: 14, fill: t.woodDark })
        ] }, `br${r.line.id}${u.toFixed(2)}`)
      );
    }
    const l = o(0.34), c = o(-0.34);
    n.push(/* @__PURE__ */ i.jsx("polygon", { points: Ke([...l, ...c.reverse()]), fill: t.gravel }, `bed${r.line.id}`)), n.push(/* @__PURE__ */ i.jsx("polyline", { points: Ke(o(0.34)), fill: "none", stroke: r.line.colour, strokeWidth: 2.5 }, `el${r.line.id}`)), n.push(/* @__PURE__ */ i.jsx("polyline", { points: Ke(o(-0.34)), fill: "none", stroke: r.line.colour, strokeWidth: 2.5 }, `er${r.line.id}`));
    for (let u = 0; u <= s; u += 0.16) {
      const f = vn(r, u), h = se(f.x - f.hy * 0.24, f.y + f.hx * 0.24), d = se(f.x + f.hy * 0.24, f.y - f.hx * 0.24);
      n.push(/* @__PURE__ */ i.jsx("line", { x1: h.x, y1: h.y, x2: d.x, y2: d.y, stroke: t.sleeper, strokeWidth: 3.5 }, `sl${r.line.id}${u.toFixed(2)}`));
    }
    n.push(/* @__PURE__ */ i.jsx("polyline", { points: Ke(o(0.12)), fill: "none", stroke: t.rail, strokeWidth: 1.6 }, `r1${r.line.id}`)), n.push(/* @__PURE__ */ i.jsx("polyline", { points: Ke(o(-0.12)), fill: "none", stroke: t.rail, strokeWidth: 1.6 }, `r2${r.line.id}`));
  }), e.tracks.forEach((r) => {
    io(r).forEach((s, a) => {
      const o = (u) => s.map((f, h) => {
        const d = s[Math.max(0, h - 1)], y = s[Math.min(s.length - 1, h + 1)], g = Math.hypot(y.x - d.x, y.y - d.y) || 1;
        return se(f.x - (y.y - d.y) / g * u, f.y + (y.x - d.x) / g * u);
      }), l = `lp${r.line.id}${a}`, c = o(-0.24).slice(6, -6);
      n.push(/* @__PURE__ */ i.jsx("polygon", { points: Ke(o(0.24)), fill: t.gravel }, `${l}b`)), n.push(/* @__PURE__ */ i.jsx("polyline", { points: Ke(o(0.24)), fill: "none", stroke: r.line.colour, strokeWidth: 2.5 }, `${l}e`)), c.length > 2 && n.push(/* @__PURE__ */ i.jsx("polygon", { points: Ke(c), fill: t.grass[0] }, `${l}g`)), c.length > 2 && n.push(/* @__PURE__ */ i.jsx("polyline", { points: Ke(c), fill: "none", stroke: r.line.colour, strokeWidth: 2 }, `${l}ie`)), s.forEach((u, f) => {
        if (f % 3) return;
        const h = s[Math.max(0, f - 1)], d = s[Math.min(s.length - 1, f + 1)], y = Math.hypot(d.x - h.x, d.y - h.y) || 1, g = -(d.y - h.y) / y, k = (d.x - h.x) / y, b = se(u.x + g * 0.13, u.y + k * 0.13), p = se(u.x - g * 0.13, u.y - k * 0.13);
        n.push(/* @__PURE__ */ i.jsx("line", { x1: b.x, y1: b.y, x2: p.x, y2: p.y, stroke: t.sleeper, strokeWidth: 3.5 }, `${l}s${f}`));
      }), n.push(/* @__PURE__ */ i.jsx("polyline", { points: Ke(o(0.06)), fill: "none", stroke: t.rail, strokeWidth: 1.6 }, `${l}r1`)), n.push(/* @__PURE__ */ i.jsx("polyline", { points: Ke(o(-0.06)), fill: "none", stroke: t.rail, strokeWidth: 1.6 }, `${l}r2`));
    });
  }), /* @__PURE__ */ i.jsx("g", { children: n });
}
const bp = { 1: "#f8c300", 2: "#00923f", 4: "#a21a68", 5: "#f37021", 6: "#969594" };
function Bv({ world: e, P: t }) {
  return /* @__PURE__ */ i.jsx("g", { children: e.stations.filter((n) => !n.bare).map((n) => {
    const r = { x: -n.hy * n.side, y: n.hx * n.side }, s = (y, g) => se(n.x + n.hx * (y + n.slide) + r.x * (g + n.shift), n.y + n.hy * (y + n.slide) + r.y * (g + n.shift)), a = (y, g) => ({ x: y.x, y: y.y - g }), o = n.major ? 0.46 : 0.3, l = n.major ? 6 : 4, c = [s(-o, 0.38), s(o, 0.38), s(o, 0.66), s(-o, 0.66)], u = /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
      /* @__PURE__ */ i.jsx("polygon", { points: Ke([c[0], c[1], a(c[1], l), a(c[0], l)]), fill: t.platform }),
      /* @__PURE__ */ i.jsx("polygon", { points: Ke(c.map((y) => a(y, l))), fill: t.platformTop }),
      /* @__PURE__ */ i.jsx("polyline", { points: Ke([a(c[0], l), a(c[1], l)]), fill: "none", stroke: "#f2c200", strokeWidth: 2 })
    ] });
    if (!n.major) {
      const y = s(o * 0.7, 0.55);
      return /* @__PURE__ */ i.jsxs("g", { children: [
        u,
        /* @__PURE__ */ i.jsx("line", { x1: y.x, y1: y.y - l, x2: y.x, y2: y.y - l - 9, stroke: "#2a2a2a", strokeWidth: 1.5 }),
        /* @__PURE__ */ i.jsx("rect", { x: y.x - 2.5, y: y.y - l - 13, width: 5, height: 5, fill: bp[n.lines[0]], stroke: "#202327", strokeWidth: 1 })
      ] }, n.name);
    }
    const f = [s(-o * 0.55, 0.47), s(o * 0.55, 0.47), s(o * 0.55, 0.64), s(-o * 0.55, 0.64)], h = 13, d = s(-o * 0.85, 0.55);
    return /* @__PURE__ */ i.jsxs("g", { children: [
      u,
      f.map((y, g) => /* @__PURE__ */ i.jsx("line", { x1: y.x, y1: y.y - l, x2: y.x, y2: y.y - l - h, stroke: "#3a3f45", strokeWidth: 1.5 }, g)),
      /* @__PURE__ */ i.jsx("polygon", { points: Ke(f.map((y) => a(y, l + h))), fill: t.roof }),
      /* @__PURE__ */ i.jsx("polyline", { points: Ke([a(f[0], l + h), a(f[1], l + h)]), fill: "none", stroke: "#da251d", strokeWidth: 1.5 }),
      /* @__PURE__ */ i.jsx("line", { x1: d.x, y1: d.y - l, x2: d.x, y2: d.y - l - 18, stroke: "#2a2a2a", strokeWidth: 1.5 }),
      /* @__PURE__ */ i.jsx("rect", { x: d.x - 2 - n.lines.length * 2.5, y: d.y - l - 24, width: n.lines.length * 5 + 4, height: 7, fill: "#202327" }),
      n.lines.map((y, g) => /* @__PURE__ */ i.jsx("rect", { x: d.x - n.lines.length * 2.5 + g * 5, y: d.y - l - 22.5, width: 4, height: 4, fill: bp[y] }, y))
    ] }, n.name);
  }) });
}
function Wv(e, t, n, r, s, a) {
  return Array.from({ length: s }, (o, l) => {
    const c = t + (e() - 0.5) * r, u = 8 + e() * 20;
    return /* @__PURE__ */ i.jsx("path", { d: `M${c},${n} q${(e() - 0.5) * 6},${u * 0.5} ${(e() - 0.5) * 4},${u}`, stroke: a.hang[l % 2], strokeWidth: 1.6 + e(), fill: "none", strokeLinecap: "round" }, `h${l}`);
  });
}
function Kv({ o: e, P: t }) {
  const n = De(e.seed), { x: r, y: s } = se(e.x, e.y), a = e.size, o = a * 0.06, l = (n() - 0.5) * a * 0.14, c = r + l, u = s - a * 0.5, f = `M${r - o * 1.1},${s} C${r - o * 0.9},${s - a * 0.18} ${c - o * 1.1 + l * 0.2},${s - a * 0.3} ${c - o * 0.6},${u} L${c + o * 0.6},${u} C${c + o * 0.9 + l * 0.2},${s - a * 0.3} ${r + o * 1},${s - a * 0.18} ${r + o * 1.1},${s} Z`, h = Array.from({ length: 4 }, (p, m) => {
    const w = m % 2 ? 1 : -1, S = r + w * o * (1.8 + n() * 1.4);
    return /* @__PURE__ */ i.jsx("path", { d: `M${r + w * o * 0.3},${s - o * 1.2} Q${r + w * o * 1.2},${s - o * 0.4} ${S},${s + (n() - 0.3) * 5} L${r + w * o * 0.5},${s + 2} Z`, fill: t.bark }, m);
  }), d = c, y = s - a * 0.72, g = a * (0.34 + n() * 0.1), k = a * 0.24, b = Array.from({ length: 9 }, () => {
    const p = n() * Math.PI * 2, m = Math.sqrt(n());
    return { x: d + Math.cos(p) * g * m * 0.8, y: y + Math.sin(p) * k * m * 0.8, r: a * (0.11 + n() * 0.08) };
  }).sort((p, m) => p.y - m.y);
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsx("ellipse", { cx: d + 6, cy: s + 4, rx: g * 0.85, ry: g * 0.28, fill: "#000", opacity: 0.2 }),
    h,
    /* @__PURE__ */ i.jsx("path", { d: f, fill: t.bark }),
    /* @__PURE__ */ i.jsx("path", { d: `M${r - o * 0.3},${s - 6} C${r - o * 0.2},${s - a * 0.2} ${c - o * 0.3},${s - a * 0.32} ${c - o * 0.15},${u + 6}`, stroke: t.barkLight, strokeWidth: o * 0.4, fill: "none" }),
    /* @__PURE__ */ i.jsx("ellipse", { cx: r - o * 0.4, cy: s - o * 0.9, rx: o * 1.6, ry: o * 0.6, fill: t.moss }),
    b.map((p, m) => /* @__PURE__ */ i.jsx("ellipse", { cx: p.x + 2, cy: p.y + p.r * 0.3, rx: p.r, ry: p.r * 0.8, fill: t.leafUnder }, `u${m}`)),
    b.map((p, m) => /* @__PURE__ */ i.jsx("ellipse", { cx: p.x, cy: p.y, rx: p.r, ry: p.r * 0.78, fill: m % 3 ? t.leaf : t.leafMid }, `m${m}`)),
    b.map((p, m) => /* @__PURE__ */ i.jsx("ellipse", { cx: p.x - p.r * 0.25, cy: p.y - p.r * 0.3, rx: p.r * 0.55, ry: p.r * 0.38, fill: t.leafLight }, `t${m}`)),
    b.map((p, m) => /* @__PURE__ */ i.jsx("circle", { cx: p.x - p.r * 0.35, cy: p.y - p.r * 0.45, r: p.r * 0.12, fill: t.leafDot }, `d${m}`)),
    Wv(n, d, y + k * 0.75, g * 1.3, 6, t)
  ] });
}
function Hv({ o: e, P: t }) {
  const n = De(e.seed), { x: r, y: s } = se(e.x, e.y), a = e.size, o = a * 0.06, l = `M${r - o},${s} Q${r - o * 2},${s + 2} ${r - o * 2.6},${s + 5} L${r + o * 2.6},${s + 5} Q${r + o * 2},${s + 2} ${r + o},${s} L${r + o * 0.55},${s - a * 0.86} L${r - o * 0.55},${s - a * 0.86} Z`, c = [];
  for (let u = 0; u < 7; u++) {
    const f = u / 6, h = u % 2 ? 1 : -1, d = s - a * (0.38 + f * 0.58), y = a * (0.15 - f * 0.08) * (0.85 + n() * 0.35), g = r + h * y * (0.35 + n() * 0.3);
    c.push(
      /* @__PURE__ */ i.jsxs("g", { children: [
        /* @__PURE__ */ i.jsx("path", { d: `M${g - y},${d} Q${g},${d - y * 0.55} ${g + y},${d} Q${g + y * 0.6},${d + y * 0.45} ${g},${d + y * 0.35} Q${g - y * 0.6},${d + y * 0.45} ${g - y},${d} Z`, fill: t.cedarUnder }),
        /* @__PURE__ */ i.jsx("ellipse", { cx: g, cy: d - y * 0.08, rx: y * 0.92, ry: y * 0.36, fill: t.cedar }),
        /* @__PURE__ */ i.jsx("ellipse", { cx: g - y * 0.25, cy: d - y * 0.18, rx: y * 0.5, ry: y * 0.18, fill: t.cedarLight })
      ] }, u)
    );
  }
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsx("ellipse", { cx: r, cy: s + 4, rx: o * 5, ry: o * 1.6, fill: "#000", opacity: 0.2 }),
    /* @__PURE__ */ i.jsx("path", { d: l, fill: t.bark }),
    /* @__PURE__ */ i.jsx("ellipse", { cx: r - o * 0.8, cy: s - 2, rx: o * 2, ry: o * 0.8, fill: t.moss }),
    c
  ] });
}
function Yr(e, t, n, r, s, a, o, l) {
  const c = n / 2;
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsx("path", { d: `M${e - n},${t - c} L${e},${t} L${e},${t - r} L${e - n},${t - c - r} Z`, fill: a }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e + n},${t - c} L${e},${t} L${e},${t - r} L${e + n},${t - c - r} Z`, fill: o }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e},${t - r} L${e + n},${t - c - r} L${e},${t - n - r} L${e - n},${t - c - r} Z`, fill: s })
  ] }, l);
}
function Uv({ o: e, P: t }) {
  const n = e.size, { x: r, y: s } = se(e.x, e.y), a = t.stone, o = t.stoneDark;
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsx("ellipse", { cx: r, cy: s + 2, rx: 16 * n, ry: 6 * n, fill: "#000", opacity: 0.2 }),
    Yr(r, s, 13 * n, 6 * n, a, o, t.rockDark),
    /* @__PURE__ */ i.jsx("rect", { x: r - 4 * n, y: s - 30 * n, width: 8 * n, height: 24 * n, fill: o }),
    /* @__PURE__ */ i.jsx("rect", { x: r - 4 * n, y: s - 30 * n, width: 4 * n, height: 24 * n, fill: a }),
    Yr(r, s - 30 * n, 10 * n, 3 * n, a, o, t.rockDark),
    /* @__PURE__ */ i.jsx("rect", { x: r - 8 * n, y: s - 46 * n, width: 16 * n, height: 13 * n, fill: o }),
    /* @__PURE__ */ i.jsx("rect", { x: r - 5 * n, y: s - 43 * n, width: 10 * n, height: 8 * n, fill: t.night ? "#ffcf7a" : "#e8e1cc" }),
    t.night && /* @__PURE__ */ i.jsx("circle", { cx: r, cy: s - 39 * n, r: 26 * n, fill: "url(#lantern-glow)" }),
    /* @__PURE__ */ i.jsx("path", { d: `M${r - 17 * n},${s - 46 * n} Q${r},${s - 52 * n} ${r + 17 * n},${s - 46 * n} L${r + 8 * n},${s - 56 * n} L${r - 8 * n},${s - 56 * n} Z`, fill: a }),
    /* @__PURE__ */ i.jsx("ellipse", { cx: r - 2 * n, cy: s - 55 * n, rx: 9 * n, ry: 3 * n, fill: t.moss }),
    /* @__PURE__ */ i.jsx("circle", { cx: r, cy: s - 59 * n, r: 3.5 * n, fill: a })
  ] });
}
function Gv({ o: e, P: t }) {
  const n = e.size, { x: r, y: s } = se(e.x, e.y);
  return /* @__PURE__ */ i.jsxs("g", { children: [
    Yr(r, s, 12 * n, 14 * n, t.rock, t.rockDark, t.stoneDark),
    /* @__PURE__ */ i.jsx("ellipse", { cx: r - 3 * n, cy: s - 19 * n, rx: 8 * n, ry: 3 * n, fill: t.moss }),
    /* @__PURE__ */ i.jsx("circle", { cx: r, cy: s - 27 * n, r: 10 * n, fill: t.rock }),
    /* @__PURE__ */ i.jsx("ellipse", { cx: r + 1 * n, cy: s - 34 * n, rx: 7 * n, ry: 3 * n, fill: t.moss }),
    /* @__PURE__ */ i.jsx("path", { d: `M${r - 13 * n},${s - 38 * n} L${r + 13 * n},${s - 38 * n} L${r + 5 * n},${s - 45 * n} L${r - 5 * n},${s - 45 * n} Z`, fill: t.rockDark }),
    /* @__PURE__ */ i.jsx("circle", { cx: r, cy: s - 50 * n, r: 5 * n, fill: t.rock })
  ] });
}
function Zv({ o: e, P: t }) {
  const n = e.size, { x: r, y: s } = se(e.x, e.y);
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsx("path", { d: `M${r - 24 * n},${s} Q${r - 26 * n},${s - 18 * n} ${r - 6 * n},${s - 24 * n} Q${r + 16 * n},${s - 26 * n} ${r + 24 * n},${s - 8 * n} Q${r + 22 * n},${s + 3 * n} ${r},${s + 3 * n} Z`, fill: t.rockDark }),
    /* @__PURE__ */ i.jsx("path", { d: `M${r - 22 * n},${s - 8 * n} Q${r - 20 * n},${s - 22 * n} ${r - 4 * n},${s - 24 * n} Q${r + 14 * n},${s - 25 * n} ${r + 20 * n},${s - 12 * n} Q${r},${s - 6 * n} ${r - 22 * n},${s - 8 * n} Z`, fill: t.moss })
  ] });
}
function Qv({ o: e, P: t }) {
  const n = De(e.seed), r = e.size, { x: s, y: a } = se(e.x, e.y);
  return /* @__PURE__ */ i.jsx("g", { children: Array.from({ length: 6 }, (o, l) => {
    const c = -Math.PI / 2 + (l / 5 - 0.5) * 2.4, u = (13 + n() * 8) * r, f = s + Math.cos(c) * u, h = a + Math.sin(c) * u * 0.8;
    return /* @__PURE__ */ i.jsx("path", { d: `M${s},${a} Q${(s + f) / 2},${h - 6 * r} ${f},${h}`, stroke: l % 2 ? t.fern : t.fernLight, strokeWidth: 4 * r, fill: "none", strokeLinecap: "round" }, l);
  }) });
}
function Vv({ o: e, P: t }) {
  const n = De(e.seed), r = e.size, { x: s, y: a } = se(e.x, e.y), o = ["#ffffff", "#f6d33c", "#e889b5", "#9b8de0", "#ffffff", "#f2a03d"], l = ["#c9ccd6", "#b9a24a", "#a46a88", "#7468a8", "#c9ccd6", "#b07a3a"], c = t.night ? l : o, u = c[Math.floor(n() * c.length)];
  return /* @__PURE__ */ i.jsx("g", { children: Array.from({ length: 7 + Math.floor(n() * 5) }, (f, h) => {
    const d = s + (n() - 0.5) * 30 * r, y = a + (n() - 0.5) * 12 * r, g = (4 + n() * 5) * r, k = n() < 0.7 ? u : c[Math.floor(n() * c.length)];
    return /* @__PURE__ */ i.jsxs("g", { children: [
      /* @__PURE__ */ i.jsx("line", { x1: d, y1: y, x2: d, y2: y - g, stroke: t.fern, strokeWidth: 1.2 }),
      /* @__PURE__ */ i.jsx("circle", { cx: d, cy: y - g, r: 1.9 * r, fill: k }),
      /* @__PURE__ */ i.jsx("circle", { cx: d, cy: y - g, r: 0.7 * r, fill: t.night ? "#8a7a3a" : "#e3b02a" })
    ] }, h);
  }) });
}
function Yv({ o: e, P: t }) {
  const n = e.size, { x: r, y: s } = se(e.x, e.y), a = t.night ? "#8a7440" : "#d8b65e", o = t.night ? "#a08850" : "#e9cd7c", l = t.night ? "#6a5830" : "#b8944a", c = 10 * n, u = 12 * n;
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsx("ellipse", { cx: r + u * 0.4, cy: s + 2, rx: c + u * 0.6, ry: c * 0.45, fill: "#000", opacity: 0.18 }),
    /* @__PURE__ */ i.jsx("path", { d: `M${r},${s - 2 * c} L${r + u},${s - 2 * c - u * 0.5} A${c * 0.55},${c} 0 0 1 ${r + u},${s - u * 0.5} L${r},${s} Z`, fill: a }),
    /* @__PURE__ */ i.jsx("path", { d: `M${r + 2},${s - c * 1.4} L${r + u},${s - c * 1.4 - u * 0.5} M${r + 2},${s - c * 0.7} L${r + u},${s - c * 0.7 - u * 0.5}`, stroke: l, strokeWidth: 1 }),
    /* @__PURE__ */ i.jsx("ellipse", { cx: r, cy: s - c, rx: c * 0.55, ry: c, fill: o }),
    /* @__PURE__ */ i.jsx("path", { d: `M${r},${s - c} m-1,0 a1.5,2.5 0 1 1 2,0 a3,5 0 1 1 -4,-1 a4.5,7.5 0 1 1 6,1`, fill: "none", stroke: l, strokeWidth: 0.9 })
  ] });
}
function Jv({ o: e, P: t }) {
  const n = De(e.seed), r = e.size, { x: s, y: a } = se(e.x, e.y), o = t.night ? "#4a3a2c" : "#8a6a48", l = t.night ? "#3a2d22" : "#6e5238", c = n() < 0.5 ? 1 : -1, u = 3 + Math.floor(n() * 3), f = 13 * r, h = (g) => ({ x: s + (g - u / 2) * f, y: a + (g - u / 2) * f * 0.5 * c }), d = h(0), y = h(u);
  return /* @__PURE__ */ i.jsxs("g", { children: [
    [7, 12].map((g) => /* @__PURE__ */ i.jsx("line", { x1: d.x, y1: d.y - g * r, x2: y.x, y2: y.y - g * r, stroke: o, strokeWidth: 1.8 * r }, g)),
    Array.from({ length: u + 1 }, (g, k) => {
      const b = h(k);
      return /* @__PURE__ */ i.jsx("rect", { x: b.x - 1.2 * r, y: b.y - 15 * r, width: 2.4 * r, height: 15 * r, fill: l }, k);
    })
  ] });
}
function qv({ o: e, P: t }) {
  const n = De(e.seed), r = e.size, { x: s, y: a } = se(e.x, e.y), o = t.night ? "#b8b8b0" : "#f4f1e6", l = t.night ? "#909088" : "#d9d4c4", c = "#2b2725", u = 2 + Math.floor(n() * 3), f = Array.from({ length: u }, () => ({ dx: (n() - 0.5) * 46 * r, dy: (n() - 0.5) * 18 * r, f: n() < 0.5 ? 1 : -1, down: n() < 0.6 }));
  return f.sort((h, d) => h.dy - d.dy), /* @__PURE__ */ i.jsx("g", { children: f.map((h, d) => {
    const y = s + h.dx, g = a + h.dy, k = h.f;
    return /* @__PURE__ */ i.jsxs("g", { children: [
      /* @__PURE__ */ i.jsx("ellipse", { cx: y, cy: g + 1, rx: 9 * r, ry: 2.5 * r, fill: "#000", opacity: 0.18 }),
      [-4, 3].map((b) => /* @__PURE__ */ i.jsx("rect", { x: y + b * r * k - 0.8, y: g - 4 * r, width: 1.6 * r, height: 4.5 * r, fill: c }, b)),
      /* @__PURE__ */ i.jsx("ellipse", { cx: y, cy: g - 7 * r, rx: 8 * r, ry: 5 * r, fill: l }),
      /* @__PURE__ */ i.jsx("circle", { cx: y - 4 * r, cy: g - 9 * r, r: 3.6 * r, fill: o }),
      /* @__PURE__ */ i.jsx("circle", { cx: y + 1 * r, cy: g - 10.5 * r, r: 3.8 * r, fill: o }),
      /* @__PURE__ */ i.jsx("circle", { cx: y + 4.5 * r, cy: g - 8.5 * r, r: 3.2 * r, fill: o }),
      /* @__PURE__ */ i.jsx(
        "ellipse",
        {
          cx: y + 8.5 * r * k,
          cy: h.down ? g - 3.5 * r : g - 9.5 * r,
          rx: 2.6 * r,
          ry: 3.3 * r,
          transform: `rotate(${(h.down ? 35 : -15) * k} ${y + 8.5 * r * k} ${h.down ? g - 3.5 * r : g - 9.5 * r})`,
          fill: c
        }
      )
    ] }, d);
  }) });
}
function Xv({ o: e, P: t }) {
  const { x: n, y: r } = se(e.x, e.y), s = e.size, a = 22, o = t.night ? "#5e2620" : "#a83a2c", l = t.night ? "#4a1d18" : "#862c22", c = t.night ? "#3a3a3e" : "#5d5f66", u = t.night ? "#2c2c30" : "#47494f", f = t.night ? "#b8b8b0" : "#f2efe6", h = 18;
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsx("ellipse", { cx: n + 4, cy: r + 3, rx: a * 1.4, ry: a * 0.55, fill: "#000", opacity: 0.2 }),
    /* @__PURE__ */ i.jsx("path", { d: `M${n - a},${r - a / 2} L${n},${r} L${n},${r - s} L${n - a / 2},${r - s - a / 4 - h} L${n - a},${r - a / 2 - s} Z`, fill: o }),
    /* @__PURE__ */ i.jsx("path", { d: `M${n},${r} L${n + a},${r - a / 2} L${n + a},${r - a / 2 - s} L${n},${r - s} Z`, fill: l }),
    /* @__PURE__ */ i.jsx("path", { d: `M${n},${r - s} L${n + a},${r - a / 2 - s} L${n + a / 2},${r - s - a * 0.75 - h} L${n - a / 2},${r - s - a / 4 - h} Z`, fill: c }),
    /* @__PURE__ */ i.jsx("path", { d: `M${n - a / 2},${r - s - a / 4 - h} L${n + a / 2},${r - s - a * 0.75 - h}`, stroke: u, strokeWidth: 2 }),
    /* @__PURE__ */ i.jsx("path", { d: `M${n - a},${r - a / 2 - s} L${n - a / 2},${r - s - a / 4 - h} L${n},${r - s}`, fill: "none", stroke: f, strokeWidth: 1.5 }),
    /* @__PURE__ */ i.jsx("path", { d: `M${n - a * 0.72},${r - a * 0.36} L${n - a * 0.28},${r - a * 0.14} L${n - a * 0.28},${r - a * 0.14 - s * 0.6} L${n - a * 0.72},${r - a * 0.36 - s * 0.6} Z`, fill: l, stroke: f, strokeWidth: 1.2 }),
    /* @__PURE__ */ i.jsx("path", { d: `M${n - a * 0.72},${r - a * 0.36} L${n - a * 0.28},${r - a * 0.14 - s * 0.6} M${n - a * 0.28},${r - a * 0.14} L${n - a * 0.72},${r - a * 0.36 - s * 0.6}`, stroke: f, strokeWidth: 1 }),
    /* @__PURE__ */ i.jsx("rect", { x: n - a / 2 - 2.5, y: r - s - a / 4 - 4, width: 5, height: 5, fill: t.night ? "#ffd88a" : "#3e3430", stroke: f, strokeWidth: 0.8 })
  ] });
}
function e3({ o: e, P: t }) {
  const n = De(e.seed), { x: r, y: s } = se(e.x, e.y), a = e.size, o = 18 + n() * 8, l = t.building[Math.floor(n() * t.building.length)], c = [];
  for (let u = 10; u < a - 8; u += 11)
    for (let f = 0; f < 3; f++) {
      const h = t.night && n() < 0.45, d = r - o + 4 + f * (o / 3), y = s - o / 2 + f * (o / 3) / 2 - u + 2;
      c.push(/* @__PURE__ */ i.jsx("rect", { x: d, y: y - 5, width: 3.5, height: 5, fill: h ? t.windowLit : t.window }, `l${u}${f}`));
      const g = r + 4 + f * (o / 3), k = s - f * (o / 3) / 2 - u - 2;
      c.push(/* @__PURE__ */ i.jsx("rect", { x: g, y: k - 5, width: 3.5, height: 5, fill: t.night && n() < 0.45 ? t.windowLit : t.window, opacity: 0.85 }, `r${u}${f}`));
    }
  return /* @__PURE__ */ i.jsxs("g", { children: [
    Yr(r, s, o, a, l, l, l),
    /* @__PURE__ */ i.jsx("path", { d: `M${r + o},${s - o / 2} L${r},${s} L${r},${s - a} L${r + o},${s - o / 2 - a} Z`, fill: "#000", opacity: 0.18 }),
    /* @__PURE__ */ i.jsx("path", { d: `M${r},${s - a} L${r + o},${s - o / 2 - a} L${r},${s - o - a} L${r - o},${s - o / 2 - a} Z`, fill: "#fff", opacity: 0.15 }),
    c
  ] });
}
function t3({ o: e, P: t }) {
  const { x: n, y: r } = se(e.x, e.y), s = e.size, a = t.night ? "#8d9196" : "#d9dbdc", o = t.night ? "#6d7176" : "#b9bcbf";
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsx("ellipse", { cx: n, cy: r + 2, rx: 22, ry: 8, fill: "#000", opacity: 0.2 }),
    /* @__PURE__ */ i.jsx("path", { d: `M${n - 14},${r} L${n - 3},${r - s * 0.68} L${n + 3},${r - s * 0.68} L${n + 14},${r} Z`, fill: a }),
    /* @__PURE__ */ i.jsx("path", { d: `M${n},${r} L${n + 14},${r} L${n + 3},${r - s * 0.68} L${n},${r - s * 0.68} Z`, fill: o }),
    /* @__PURE__ */ i.jsx("ellipse", { cx: n, cy: r - s * 0.66, rx: 15, ry: 6, fill: o }),
    /* @__PURE__ */ i.jsx("rect", { x: n - 14, y: r - s * 0.7, width: 28, height: 9, rx: 4, fill: a }),
    /* @__PURE__ */ i.jsx("rect", { x: n - 14, y: r - s * 0.68, width: 28, height: 2, fill: t.night ? "#ffd88a" : "#5a6a78" }),
    /* @__PURE__ */ i.jsx("rect", { x: n - 2.5, y: r - s * 0.86, width: 5, height: s * 0.16, fill: a }),
    /* @__PURE__ */ i.jsx("rect", { x: n - 5, y: r - s * 0.86, width: 10, height: 5, rx: 2, fill: o }),
    /* @__PURE__ */ i.jsx("line", { x1: n, y1: r - s * 0.86, x2: n, y2: r - s, stroke: o, strokeWidth: 2 }),
    t.night && /* @__PURE__ */ i.jsx("circle", { cx: n, cy: r - s, r: 2.5, fill: "#ff4a3a" })
  ] });
}
function n3({ o: e, P: t }) {
  const n = De(e.seed), { x: r, y: s } = se(e.x, e.y), a = e.size, o = e.who === "jane", l = o ? 30 : 22, c = o ? t.night ? "#8d8574" : "#e8dcc2" : t.night ? "#5a3428" : "#a5543c", u = o ? "#3f7a5a" : t.night ? "#3a2018" : "#7a3826", f = t.night ? "#ffd88a" : "#5a6a78", h = Math.floor((a - 12) / 12), d = [];
  for (let y = 0; y < h; y++) {
    const g = 10 + y * 12;
    for (let k = 0; k < 3; k++) {
      const b = !t.night || n() < 0.7, p = r - l + 5 + k * (l / 3), m = s - l / 2 + k * (l / 3) / 2 - g;
      d.push(/* @__PURE__ */ i.jsx("rect", { x: p, y: m - 6, width: 4, height: 6, fill: b ? f : t.window }, `l${y}${k}`));
      const w = r + 5 + k * (l / 3), S = s - k * (l / 3) / 2 - g - 3;
      d.push(/* @__PURE__ */ i.jsx("rect", { x: w, y: S - 6, width: 4, height: 6, fill: !t.night || n() < 0.7 ? f : t.window, opacity: 0.9 }, `r${y}${k}`)), o || d.push(/* @__PURE__ */ i.jsx("line", { x1: w - 1, y1: S + 1, x2: w + 5, y2: S - 2, stroke: u, strokeWidth: 1.5 }, `b${y}${k}`));
    }
  }
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsx("ellipse", { cx: r + 4, cy: s + 3, rx: l * 1.3, ry: l * 0.5, fill: "#000", opacity: 0.2 }),
    Yr(r, s, l, a, c, c, c),
    /* @__PURE__ */ i.jsx("path", { d: `M${r + l},${s - l / 2} L${r},${s} L${r},${s - a} L${r + l},${s - l / 2 - a} Z`, fill: "#000", opacity: 0.16 }),
    /* @__PURE__ */ i.jsx("path", { d: `M${r},${s - a} L${r + l},${s - l / 2 - a} L${r},${s - l - a} L${r - l},${s - l / 2 - a} Z`, fill: "#fff", opacity: 0.14 }),
    /* @__PURE__ */ i.jsx("path", { d: `M${r - l},${s - l / 2 - a + 5} L${r},${s - a + 5} L${r + l},${s - l / 2 - a + 5}`, fill: "none", stroke: u, strokeWidth: 3 }),
    d,
    /* @__PURE__ */ i.jsx("rect", { x: r - l / 2 - 3, y: s - l / 4 - 10, width: 6, height: 9, fill: u }),
    o ? (
      // a water tower on the roof
      /* @__PURE__ */ i.jsxs("g", { children: [
        /* @__PURE__ */ i.jsx("line", { x1: r - 4, y1: s - l / 2 - a, x2: r - 4, y2: s - l / 2 - a - 12, stroke: "#4a3a2a", strokeWidth: 1.5 }),
        /* @__PURE__ */ i.jsx("line", { x1: r + 4, y1: s - l / 2 - a, x2: r + 4, y2: s - l / 2 - a - 12, stroke: "#4a3a2a", strokeWidth: 1.5 }),
        /* @__PURE__ */ i.jsx("rect", { x: r - 6, y: s - l / 2 - a - 24, width: 12, height: 13, rx: 2, fill: "#8a6a44" }),
        /* @__PURE__ */ i.jsx("path", { d: `M${r - 7},${s - l / 2 - a - 24} L${r},${s - l / 2 - a - 30} L${r + 7},${s - l / 2 - a - 24} Z`, fill: "#5a4a36" })
      ] })
    ) : (
      // a rooftop garden: a few small green clumps
      /* @__PURE__ */ i.jsxs("g", { children: [
        /* @__PURE__ */ i.jsx("ellipse", { cx: r - 6, cy: s - l / 2 - a - 2, rx: 6, ry: 3, fill: t.leafLight }),
        /* @__PURE__ */ i.jsx("ellipse", { cx: r + 5, cy: s - l / 2 - a + 1, rx: 5, ry: 2.5, fill: t.leaf }),
        /* @__PURE__ */ i.jsx("ellipse", { cx: r, cy: s - l - a + 3, rx: 4, ry: 2, fill: t.leafMid })
      ] })
    )
  ] });
}
function r3({ x: e, y: t, P: n }) {
  const r = n.night ? "#6a4a3a" : "#a8705a", s = n.night ? "#553a2e" : "#8a5a48", a = n.night ? "#3a3a3e" : "#5d5f66", o = n.night ? "#ffcf7a" : "#3e4652";
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsx("ellipse", { cx: e + 4, cy: t + 3, rx: 44, ry: 14, fill: "#000", opacity: 0.2 }),
    Yr(e + 8, t, 26, 26, r, r, s),
    /* @__PURE__ */ i.jsx("path", { d: `M${e + 8 - 26},${t - 13 - 26} L${e + 8},${t - 26} L${e + 8},${t - 26 - 16} L${e + 8 - 26},${t - 13 - 26 - 16} Z`, fill: a }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e + 8},${t - 26} L${e + 8 + 26},${t - 13 - 26} L${e + 8 + 26},${t - 13 - 26 - 16} L${e + 8},${t - 26 - 16} Z`, fill: s, opacity: 0.9 }),
    Array.from({ length: 3 }, (l, c) => /* @__PURE__ */ i.jsx("path", { d: `M${e - 12 + c * 7},${t - 8 + c * 3.5} l0,-9 a2,2 0 0 1 4,0 l0,9 Z`, fill: o }, c)),
    Yr(e - 18, t - 2, 10, 64, r, r, s),
    /* @__PURE__ */ i.jsx("path", { d: `M${e - 28},${t - 2 - 5 - 64} L${e - 18},${t - 2 - 64 - 26} L${e - 8},${t - 2 - 5 - 64} L${e - 18},${t - 2 - 64} Z`, fill: a }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e - 20.5},${t - 2 - 40} l0,-10 a2.5,2.5 0 0 1 5,0 l0,10 Z`, fill: o })
  ] });
}
function s3({ x: e, y: t, P: n }) {
  const r = n.night ? "#7d8288" : "#cfd3d6", s = n.night ? "#62676d" : "#aeb3b7", a = n.night ? "#b8bec4" : "#f2f3f4", o = 58, l = 26, c = 18;
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsx("ellipse", { cx: e + 4, cy: t + 4, rx: o + 6, ry: l + 4, fill: "#000", opacity: 0.2 }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e - o},${t} A${o},${l} 0 0 0 ${e + o},${t} L${e + o},${t - c} A${o},${l} 0 0 1 ${e - o},${t - c} Z`, fill: r }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e},${t + l} A${o},${l} 0 0 0 ${e + o},${t} L${e + o},${t - c} A${o},${l} 0 0 1 ${e},${t - c + l} Z`, fill: s }),
    Array.from({ length: 10 }, (u, f) => {
      const h = Math.PI * (0.06 + f / 9 * 0.88), d = e - Math.cos(h) * o, y = t + Math.sin(h) * l;
      return /* @__PURE__ */ i.jsx("rect", { x: d - 2, y: y - c + 4, width: 4, height: 6, fill: n.night ? "#ffd88a" : "#7c8790", opacity: 0.8 }, f);
    }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e - o},${t - c} A${o},${l * 1.9} 0 0 1 ${e + o},${t - c} A${o},${l} 0 0 1 ${e - o},${t - c} Z`, fill: a }),
    [-0.55, -0.15, 0.25, 0.6].map((u, f) => /* @__PURE__ */ i.jsx(
      "path",
      {
        d: `M${e + u * o},${t - c + Math.sqrt(1 - u * u) * l} Q${e + u * o * 0.7},${t - c - l * 1.5} ${e + u * o * 0.2},${t - c - l * 1.85}`,
        fill: "none",
        stroke: n.night ? "#8d949a" : "#c6ccd1",
        strokeWidth: 1.5
      },
      f
    ))
  ] });
}
function i3({ o: e, P: t }) {
  const { x: n, y: r } = se(e.x, e.y);
  return e.which === "dome" ? /* @__PURE__ */ i.jsx(s3, { x: n, y: r, P: t }) : /* @__PURE__ */ i.jsx(r3, { x: n, y: r, P: t });
}
function Tg({ o: e, P: t }) {
  switch (e.kind) {
    case "broad":
      return /* @__PURE__ */ i.jsx(Kv, { o: e, P: t });
    case "cedar":
      return /* @__PURE__ */ i.jsx(Hv, { o: e, P: t });
    case "lantern":
      return /* @__PURE__ */ i.jsx(Uv, { o: e, P: t });
    case "stack":
      return /* @__PURE__ */ i.jsx(Gv, { o: e, P: t });
    case "boulder":
      return /* @__PURE__ */ i.jsx(Zv, { o: e, P: t });
    case "fern":
      return /* @__PURE__ */ i.jsx(Qv, { o: e, P: t });
    case "building":
      return /* @__PURE__ */ i.jsx(e3, { o: e, P: t });
    case "tower":
      return /* @__PURE__ */ i.jsx(t3, { o: e, P: t });
    case "home":
      return /* @__PURE__ */ i.jsx(n3, { o: e, P: t });
    case "landmark":
      return /* @__PURE__ */ i.jsx(i3, { o: e, P: t });
    case "flowers":
      return /* @__PURE__ */ i.jsx(Vv, { o: e, P: t });
    case "hay":
      return /* @__PURE__ */ i.jsx(Yv, { o: e, P: t });
    case "fence":
      return /* @__PURE__ */ i.jsx(Jv, { o: e, P: t });
    case "flock":
      return /* @__PURE__ */ i.jsx(qv, { o: e, P: t });
    case "barn":
      return /* @__PURE__ */ i.jsx(Xv, { o: e, P: t });
  }
}
function a3({ world: e, P: t }) {
  return /* @__PURE__ */ i.jsxs("svg", { xmlns: Ag, viewBox: `0 0 ${Bn} ${Vr}`, preserveAspectRatio: "none", children: [
    /* @__PURE__ */ i.jsx("defs", { children: /* @__PURE__ */ i.jsxs("radialGradient", { id: "lantern-glow", children: [
      /* @__PURE__ */ i.jsx("stop", { offset: "0", stopColor: "#ffcf7a", stopOpacity: 0.45 }),
      /* @__PURE__ */ i.jsx("stop", { offset: "1", stopColor: "#ffcf7a", stopOpacity: 0 })
    ] }) }),
    /* @__PURE__ */ i.jsx(Pv, { world: e, P: t }),
    /* @__PURE__ */ i.jsx(Ov, { world: e, P: t }),
    /* @__PURE__ */ i.jsx(Bv, { world: e, P: t }),
    e.things.filter((n) => n.kind !== "home" && n.kind !== "landmark").map((n, r) => /* @__PURE__ */ i.jsx(Tg, { o: n, P: t }, r))
  ] });
}
function o3({ world: e, P: t }) {
  return /* @__PURE__ */ i.jsx("svg", { xmlns: Ag, viewBox: `0 0 ${Bn} ${Vr}`, preserveAspectRatio: "none", children: e.things.filter((n) => n.kind === "home" || n.kind === "landmark").map((n, r) => /* @__PURE__ */ i.jsx(Tg, { o: n, P: t }, r)) });
}
const l3 = 34, c3 = 0.16;
function Sp({
  perches: e,
  species: t
}) {
  const n = E.useRef(null);
  return E.useEffect(() => {
    const r = n.current;
    if (!r || e.length < 2) return;
    const s = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let a = e[Math.floor(Math.random() * e.length)], o = a, l = a, c = "sit", u = performance.now(), f = 3e3 + Math.random() * 5e3, h = 1, d = u + 800 + Math.random() * 1500, y = 0, g = 0;
    const k = (m, w) => {
      r.style.left = `${m / Bn * 100}%`, r.style.top = `${w / Vr * 100}%`, r.dataset.mode = c, r.style.setProperty("--face", String(h));
    }, b = () => {
      const m = e.filter(
        (S) => S !== a && Math.hypot(S.x - a.x, S.y - a.y) < 900
      ), w = m.length ? m : e.filter((S) => S !== a);
      return w[Math.floor(Math.random() * w.length)];
    }, p = (m) => {
      if (c === "sit") {
        let w = 0;
        m > d && (y = m, d = m + 900 + Math.random() * 2200, Math.random() < 0.5 && (h = -h));
        const S = (m - y) / 220;
        S < 1 && (w = Math.sin(S * Math.PI) * 4), k(a.x, a.y - w), m - u > f && !s && (o = a, l = b(), h = l.x >= o.x ? 1 : -1, c = "fly", u = m, f = Math.max(900, Math.hypot(l.x - o.x, l.y - o.y) / c3));
      } else {
        const w = Math.min(1, (m - u) / f), S = w < 0.5 ? 2 * w * w : 1 - (-2 * w + 2) ** 2 / 2, j = Math.hypot(l.x - o.x, l.y - o.y), C = Math.sin(S * Math.PI) * Math.min(120, 30 + j * 0.25), F = Math.sin(m / 70) * 1.5;
        k(
          o.x + (l.x - o.x) * S,
          o.y + (l.y - o.y) * S - C + F
        ), w >= 1 && (a = l, c = "sit", u = m, f = 4e3 + Math.random() * 9e3, d = m + 600 + Math.random() * 1200);
      }
      g = requestAnimationFrame(p);
    };
    return g = requestAnimationFrame(p), () => cancelAnimationFrame(g);
  }, [e]), /* @__PURE__ */ i.jsx(
    "div",
    {
      ref: n,
      className: "dio-jay",
      style: { width: `${l3 / Bn * 100}%` },
      "aria-hidden": "true",
      children: t === "cardinal" ? /* @__PURE__ */ i.jsx(u3, {}) : /* @__PURE__ */ i.jsx(d3, {})
    }
  );
}
function u3() {
  return /* @__PURE__ */ i.jsxs("svg", { viewBox: "-12 -12 24 20", children: [
    /* @__PURE__ */ i.jsx("path", { d: "M-5,0 L-11.5,-2.5 L-11,2 Z", fill: "#9e1a17" }),
    /* @__PURE__ */ i.jsx("ellipse", { cx: 0, cy: 0, rx: 6, ry: 4, fill: "#c8231e" }),
    /* @__PURE__ */ i.jsx("path", { d: "M-3,1.8 Q2,5 6,1 Q2,2.8 -3,1.8 Z", fill: "#e0372c" }),
    /* @__PURE__ */ i.jsx(
      "path",
      {
        className: "jay-wing-rest",
        d: "M-4.5,-1 Q0,-3 4,-0.5 Q0,1.5 -4.5,-1 Z",
        fill: "#9e1a17"
      }
    ),
    /* @__PURE__ */ i.jsx(
      "path",
      {
        className: "jay-wing-up",
        d: "M-2,-1 L2,-10 L5,-9 L3,-1 Z",
        fill: "#b01f1a"
      }
    ),
    /* @__PURE__ */ i.jsx("circle", { cx: 6, cy: -3, r: 3, fill: "#d22a22" }),
    /* @__PURE__ */ i.jsx("path", { d: "M3.6,-4.5 L3.2,-11 L7.4,-5.2 Z", fill: "#c8231e" }),
    /* @__PURE__ */ i.jsx(
      "path",
      {
        d: "M6.2,-4.6 Q9.4,-4.4 9.6,-2 Q9,0.2 6.6,0 Q5.6,-2.2 6.2,-4.6 Z",
        fill: "#141414"
      }
    ),
    /* @__PURE__ */ i.jsx("circle", { cx: 7.1, cy: -3.4, r: 0.6, fill: "#3a3a3a" }),
    /* @__PURE__ */ i.jsx("path", { d: "M8.8,-4 L11.6,-2.6 L8.8,-1.2 Z", fill: "#f07a3a" }),
    /* @__PURE__ */ i.jsx(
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
function d3() {
  return /* @__PURE__ */ i.jsxs("svg", { viewBox: "-12 -12 24 20", children: [
    /* @__PURE__ */ i.jsx("path", { d: "M-5,0 L-11,-2 L-11,2 Z", fill: "#2f5fa8" }),
    /* @__PURE__ */ i.jsx("path", { d: "M-10,-1.6 L-10,1.6", stroke: "#fff", strokeWidth: 0.8 }),
    /* @__PURE__ */ i.jsx("ellipse", { cx: 0, cy: 0, rx: 6, ry: 4, fill: "#3f78c8" }),
    /* @__PURE__ */ i.jsx("path", { d: "M-4,1.5 Q1,5.5 6,1 Q2,2.5 -4,1.5 Z", fill: "#eef2f4" }),
    /* @__PURE__ */ i.jsx(
      "path",
      {
        className: "jay-wing-rest",
        d: "M-4,-1 Q0,-3 4,-0.5 Q0,1.5 -4,-1 Z",
        fill: "#2f5fa8"
      }
    ),
    /* @__PURE__ */ i.jsx(
      "path",
      {
        className: "jay-wing-rest",
        d: "M-3,0 L-1,-1 M-1,0 L1,-1 M1,0 L3,-1",
        stroke: "#1b2430",
        strokeWidth: 0.6
      }
    ),
    /* @__PURE__ */ i.jsx(
      "path",
      {
        className: "jay-wing-up",
        d: "M-2,-1 L2,-10 L5,-9 L3,-1 Z",
        fill: "#3f78c8"
      }
    ),
    /* @__PURE__ */ i.jsx(
      "path",
      {
        className: "jay-wing-up",
        d: "M2,-10 L5,-9",
        stroke: "#fff",
        strokeWidth: 0.8
      }
    ),
    /* @__PURE__ */ i.jsx("circle", { cx: 6, cy: -3, r: 3, fill: "#4b86d4" }),
    /* @__PURE__ */ i.jsx("path", { d: "M4,-5 L4.5,-9.5 L7.5,-5.5 Z", fill: "#3f78c8" }),
    /* @__PURE__ */ i.jsx(
      "path",
      {
        d: "M3.4,-1.2 Q6,1.8 8.6,-1.4",
        fill: "none",
        stroke: "#141a22",
        strokeWidth: 0.9
      }
    ),
    /* @__PURE__ */ i.jsx(
      "path",
      {
        d: "M6.6,-1.6 Q7.8,-1.9 8.8,-2.4",
        fill: "none",
        stroke: "#f4f6f7",
        strokeWidth: 0.9
      }
    ),
    /* @__PURE__ */ i.jsx("circle", { cx: 7.1, cy: -3.4, r: 0.7, fill: "#0d1116" }),
    /* @__PURE__ */ i.jsx("path", { d: "M8.6,-3.4 L11,-2.8 L8.6,-2.2 Z", fill: "#1b2430" }),
    /* @__PURE__ */ i.jsx(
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
const Ma = 0.55 / 1e3, fc = 0.36, Mp = 0.04, f3 = 0.17, Ca = 11, Cp = 0.9, bu = (e, t, n) => Math.min(t, n) >= e.from && Math.max(t, n) <= e.to;
function Lp(e, t) {
  const { pts: n, cum: r } = e, s = r[r.length - 1] || 1, a = (t % s + s) % s;
  let o = 0, l = r.length - 1;
  for (; l - o > 1; ) {
    const d = o + l >> 1;
    r[d] <= a ? o = d : l = d;
  }
  const c = n[o], u = n[(o + 1) % n.length], f = r[o + 1] - r[o] || 1, h = (a - r[o]) / f;
  return { x: c.x + (u.x - c.x) * h, y: c.y + (u.y - c.y) * h, hx: (u.x - c.x) / f, hy: (u.y - c.y) / f, d: h < 0.5 ? c.d : u.d, dir: h < 0.5 ? c.dir : u.dir };
}
function h3(e, t) {
  const n = e.cum.length, r = t.filter((l) => l.kind === "closed");
  let s = [0, n - 1], a = -1, o = 0;
  for (let l = 1; l <= n; l++)
    (l === n || r.some((u) => bu(u, l - 1, l))) && (l - 1 - o > a && (a = l - 1 - o, s = [o, l - 1]), o = l);
  return s;
}
function p3({ tracks: e, px: t, view: n }) {
  const r = E.useRef(null), s = E.useRef(n);
  return s.current = n, E.useEffect(() => {
    var S;
    const a = r.current, o = a == null ? void 0 : a.getContext("2d");
    if (!a || !o) return;
    a.width = t.w, a.height = t.h;
    const l = t.w / Bn, c = ((S = window.matchMedia) == null ? void 0 : S.call(window, "(prefers-reduced-motion: reduce)").matches) ?? !1;
    let u = 1234567;
    const f = () => (u = u * 1103515245 + 12345 & 2147483647, u / 2147483647), h = e.map((j) => {
      const C = j.line.id === "5" || j.line.id === "6" ? 3 : 6, F = j.line.trains, _ = j.cum[j.cum.length - 1], V = Array.from({ length: F }, (re, X) => ({
        track: j,
        cars: C,
        s: X * 2 * _ / F,
        v: Ma,
        stopAt: null,
        waitUntil: 0,
        lastStation: -1
      })), z = [0, j.cum.length - 1], B = vp(j, z), ne = B.cum[B.cum.length - 1];
      return V.forEach((re, X) => re.s = X * ne / F), { track: j, sims: V, range: z, path: B };
    }), d = (j, C, F = 0) => {
      const _ = Eg(j, C), V = vi(_.u, _.v);
      return { x: Math.round(V.x * l), y: Math.round((V.y - F) * l) };
    }, y = (j, C) => {
      o.fillStyle = C, o.beginPath(), o.moveTo(j[0].x, j[0].y);
      for (let F = 1; F < j.length; F++) o.lineTo(j[F].x, j[F].y);
      o.closePath(), o.fill();
    }, g = (j, C, F) => ({ x: j.x + (C.x - j.x) * F, y: j.y + (C.y - j.y) * F }), k = (j, C, F, _, V, z, B) => y([g(j, F, V), g(C, _, V), g(C, _, z), g(j, F, z)], B), b = (j, C, F, _) => {
      const { hx: V, hy: z } = C, B = -z, ne = V, re = fc / 2, X = f3 / 2, M = (P, G, R = 0) => d(C.x + V * P + B * G, C.y + z * P + ne * G, R), N = [M(-re, -X), M(re, -X), M(re, X), M(-re, X)], W = [M(-re, -X, Ca), M(re, -X, Ca), M(re, X, Ca), M(-re, X, Ca)], $ = (N[0].y + N[2].y) / 2, T = j.line.id === "5" || j.line.id === "6";
      y(N.map((P) => ({ x: P.x + 1, y: P.y + 1 })), "rgba(0,0,0,0.3)");
      for (let P = 0; P < 4; P++) {
        const G = N[P], R = N[(P + 1) % 4];
        if ((G.y + R.y) / 2 < $) continue;
        const Z = W[P], J = W[(P + 1) % 4];
        if (P % 2 === 0) {
          y([G, R, J, Z], T ? "#eef0f1" : "#b9bec4"), T ? k(G, R, Z, J, 0.2, 0.34, j.line.colour) : k(G, R, Z, J, 0.28, 0.38, "#da251d"), k(G, R, Z, J, 0.48, 0.82, "#262b31");
          for (let ie = 0; ie < 3; ie++) {
            const ce = 0.12 + ie * 0.28;
            k(g(G, R, ce), g(G, R, ce + 0.16), g(Z, J, ce), g(Z, J, ce + 0.16), 0.53, 0.77, "#e9f0f4");
          }
        } else {
          y([G, R, J, Z], T ? "#d5d8da" : "#9aa0a7");
          const ie = P === 1;
          if (ie && F || !ie && _) {
            k(G, R, Z, J, 0.15, 0.88, "#1d2126");
            const ce = g(g(G, R, 0.25), g(Z, J, 0.25), 0.28), ve = g(g(G, R, 0.75), g(Z, J, 0.75), 0.28);
            if (o.fillStyle = ie ? "#fff2b0" : "#ff4030", o.fillRect(ce.x - 1, ce.y - 1, 2, 2), o.fillRect(ve.x - 1, ve.y - 1, 2, 2), ie) {
              const je = g(g(G, R, 0.5), g(Z, J, 0.5), 0.72);
              o.fillStyle = j.line.colour, o.fillRect(je.x - 2, je.y - 1, 4, 3);
            }
          }
        }
      }
      y(W, T ? "#f4f5f6" : "#d6dade");
    };
    let p = 0, m = performance.now();
    const w = (j) => {
      var V;
      p = requestAnimationFrame(w);
      const C = Math.min(100, j - m);
      if (C < 1e3 / 30) return;
      m = j;
      const F = s.current;
      o.clearRect(0, 0, a.width, a.height);
      const _ = [];
      for (const z of h) {
        const { track: B } = z, ne = (F == null ? void 0 : F.stretches.filter(($) => $.line === B.line.id)) ?? [], re = B.cum.length;
        if (ne.some(($) => $.kind === "closed" && $.from === 0 && $.to === re - 1)) continue;
        const X = h3(B, ne);
        if (X[0] !== z.range[0] || X[1] !== z.range[1]) {
          const $ = z.path.cum[z.path.cum.length - 1] || 1;
          z.path = vp(B, X);
          const T = z.path.cum[z.path.cum.length - 1] || 1;
          for (const P of z.sims)
            P.s = P.s / $ * T, P.stopAt = null;
          z.range = X;
        }
        const M = z.path, N = M.cum[M.cum.length - 1] || 1, W = (((V = z.sims[0]) == null ? void 0 : V.cars) ?? 1) * (fc + Mp);
        if (!c) {
          const $ = [...z.sims].sort((T, P) => T.s - P.s);
          $.forEach((T, P) => {
            const G = $[(P + 1) % $.length], R = $.length > 1 ? ((G.s - T.s) % N + N) % N : 1 / 0, Z = Lp(M, T.s), J = Z.d;
            let ie = 0;
            for (; ie < re - 2 && B.cum[ie + 1] < J; ) ie++;
            const ce = ne.some((x) => (x.kind === "slow" || x.kind === "delay") && bu(x, ie, ie + 1)), ve = ne.some((x) => x.kind === "delay" && bu(x, ie, ie + 1)), je = Z.dir === 0 ? 0 : Math.min(J - B.cum[X[0]], B.cum[X[1]] - J);
            let Qe = Ma * (ce ? 0.45 : 1) * (je < 0.6 ? 0.55 + je * 0.75 : 1);
            const Fe = B.cum.findIndex((x) => Math.abs(x - J) < 0.05);
            if (Fe >= 0 && Fe !== T.lastStation && Z.dir !== 0 && (T.lastStation = Fe, T.stopAt === null && f() < (ve ? 0.3 : 0.07))) {
              const x = Fe + Z.dir;
              if (x >= X[0] && x <= X[1]) {
                const L = Math.abs(B.cum[x] - B.cum[Fe]);
                T.stopAt = T.s + L;
              }
            }
            if (j < T.waitUntil) Qe = 0;
            else if (T.stopAt !== null) {
              const x = T.stopAt - T.s;
              x <= 0.01 ? (T.waitUntil = j + 1800 + f() * 2200, T.stopAt = null, Qe = 0) : Qe = Math.min(Qe, Ma * Math.max(0.08, x / 1.2));
            }
            const ae = R - W - Cp;
            ae < 0.8 && (Qe = Math.min(Qe, Ma * Math.max(0, ae / 0.8))), T.v += (Qe - T.v) * Math.min(1, C / 350);
            const me = Math.max(0, Math.min(T.v * C, Math.max(0, R - W - Cp * 0.5)));
            T.s = (T.s + me) % N, T.stopAt !== null && T.stopAt >= N && (T.stopAt -= N);
          });
        }
        for (const $ of z.sims)
          for (let T = 0; T < $.cars; T++) {
            const P = Lp(M, $.s - T * (fc + Mp)), G = d(P.x, P.y).y;
            _.push({ y: G, draw: () => b(B, P, T === 0, T === $.cars - 1) });
          }
      }
      _.sort((z, B) => z.y - B.y).forEach((z) => z.draw());
    };
    return p = requestAnimationFrame(w), () => cancelAnimationFrame(p);
  }, [e, t.w, t.h]), /* @__PURE__ */ i.jsx("canvas", { ref: r, className: "dio-trains", "aria-hidden": !0, style: { aspectRatio: `${Bn} / ${Vr}` } });
}
const Fg = 6e4, fn = 0.72, Ep = 2.2, hc = 0.3, pc = 1.8, Np = { x: 0.2, y: 3 }, Ig = {
  normal: "Running normally",
  slow: "Slow zones",
  delay: "Delays",
  part: "Part closed",
  closed: "No service"
}, Ap = {
  closed: "No service",
  delay: "Delays",
  slow: "Slow zone",
  notice: "Planned or reduced service",
  clear: "All clear"
}, ao = (e) => e ? new Intl.DateTimeFormat("en-CA", { hour: "numeric", minute: "2-digit", timeZone: "America/Toronto" }).format(new Date(e)).replace(/\./g, "") : "", Tp = (e) => e ? new Intl.DateTimeFormat("en-CA", { weekday: "short", month: "short", day: "numeric", timeZone: "America/Toronto" }).format(
  new Date(e)
) : "", Fp = (e) => !!e && typeof e == "object" && ["x", "y", "z"].every((t) => Number.isFinite(e[t])), ts = (e, t) => ({ left: `${e / Bn * 100}%`, top: `${t / Vr * 100}%` });
function m3({ dark: e }) {
  return Mg() ? /* @__PURE__ */ i.jsx(g3, {}) : /* @__PURE__ */ i.jsx(y3, { dark: e });
}
function g3() {
  const [e, t] = E.useState(null), [n, r] = E.useState(Date.now());
  E.useEffect(() => {
    let a = new AbortController();
    const o = () => {
      a.abort(), a = new AbortController(), S1(a.signal).then((c) => {
        t(c), r(Date.now());
      }).catch(() => {
      });
    };
    o();
    const l = window.setInterval(o, Fg);
    return () => {
      a.abort(), window.clearInterval(l);
    };
  }, []);
  const s = E.useMemo(() => e ? M1(e, n) : null, [e, n]);
  return /* @__PURE__ */ i.jsxs("section", { className: "model dio dio-lines", "aria-labelledby": "dio-title", children: [
    /* @__PURE__ */ i.jsxs("div", { className: "news-head", children: [
      /* @__PURE__ */ i.jsx("h2", { id: "dio-title", children: "The TTC" }),
      /* @__PURE__ */ i.jsxs("span", { className: "model-sub", children: [
        "How each line is running",
        (e == null ? void 0 : e.fetchedAt) && /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
          " · as of ",
          ao(e.fetchedAt)
        ] })
      ] })
    ] }),
    /* @__PURE__ */ i.jsx("div", { className: "model-lines", role: "list", "aria-label": "Lines", children: Sn.map((a) => /* @__PURE__ */ i.jsxs("div", { className: "model-line", role: "listitem", children: [
      /* @__PURE__ */ i.jsx("span", { className: "model-bullet", style: { background: a.colour, color: a.ink }, children: a.id }),
      /* @__PURE__ */ i.jsx("span", { className: "model-line-name", children: a.name }),
      s && s.soon[a.id] && (s.state[a.id] === "normal" || s.state[a.id] === "slow") ? /* @__PURE__ */ i.jsx("span", { className: "model-state soon", children: s.soon[a.id] }) : /* @__PURE__ */ i.jsx("span", { className: `model-state ${(s == null ? void 0 : s.state[a.id]) ?? "normal"}`, children: s ? Ig[s.state[a.id]] : "…" })
    ] }, a.id)) }),
    /* @__PURE__ */ i.jsxs("p", { className: "news-note", children: [
      "The details are under “TTC now”.",
      " ",
      /* @__PURE__ */ i.jsx("a", { href: "https://www.ttc.ca/service-alerts", target: "_blank", rel: "noopener noreferrer", children: "All TTC alerts" })
    ] })
  ] });
}
function y3({ dark: e }) {
  const t = E.useMemo(() => zv(), []), [n, r] = E.useState(""), [s, a] = E.useState(""), [o, l] = E.useState(null), [c, u] = E.useState(!1), [f, h] = E.useState(Date.now()), [d, y] = E.useState(null), [g, k] = E.useState(!1), [b, p] = E.useState(null), [m, w] = E.useState(() => {
    try {
      const x = localStorage.getItem("season-ttc-legend");
      return x ? x !== "closed" : window.innerWidth > 640;
    } catch {
      return window.innerWidth > 640;
    }
  }), S = () => w((x) => {
    try {
      localStorage.setItem("season-ttc-legend", x ? "closed" : "open");
    } catch {
    }
    return !x;
  }), j = E.useRef(null), C = E.useRef(null), F = E.useRef(null), _ = Bn * fn, V = Vr * fn, z = { w: Math.round(_ / Ep), h: Math.round(V / Ep) };
  E.useEffect(() => {
    let x = !0;
    return r(""), _r(/* @__PURE__ */ i.jsx(a3, { world: t, P: e ? $p : jp }), { width: z.w, height: z.h, alpha: "binary" }).then(
      (L) => x && r(L)
    ), _r(/* @__PURE__ */ i.jsx(o3, { world: t, P: e ? $p : jp }), { width: z.w, height: z.h, alpha: "binary" }).then(
      (L) => x && a(L)
    ), () => {
      x = !1;
    };
  }, [t, e, z.w, z.h]), E.useEffect(() => {
    let x = new AbortController();
    const L = () => {
      x.abort(), x = new AbortController(), S1(x.signal).then((K) => {
        l(K), u(!1), h(Date.now());
      }).catch((K) => (K == null ? void 0 : K.name) !== "AbortError" && u(!0));
    };
    L();
    const A = window.setInterval(L, Fg);
    return () => {
      x.abort(), window.clearInterval(A);
    };
  }, []);
  const B = E.useMemo(() => o ? M1(o, f) : null, [o, f]), ne = E.useCallback(
    (x) => {
      const L = j.current;
      if (!L) return x;
      const A = L.clientWidth, K = L.clientHeight, q = Math.max(hc, Math.min(pc, x.z)), xe = _ * q, Ue = V * q, Be = Math.max(A / 3 - xe, Math.min(A * 2 / 3, x.tx)), Kn = Math.max(K / 3 - Ue, Math.min(K * 2 / 3, x.ty));
      return { tx: Be, ty: Kn, z: q };
    },
    [_, V]
  ), re = E.useCallback(
    (x, L, A, K = !0) => {
      const q = j.current;
      q && (k(K), y(ne({ tx: q.clientWidth / 2 - x * fn * A, ty: q.clientHeight / 2 - L * fn * A, z: A })));
    },
    [ne]
  ), X = E.useCallback(() => {
    const x = j.current;
    if (!x) return;
    const L = se(Np.x, Np.y);
    re(L.x, L.y, Math.max(hc, Math.min(1.1, x.clientWidth / (_ * 0.42))), d !== null);
  }, [re, _, d]), M = bg(), N = E.useRef(!1), W = E.useCallback(
    (x) => {
      const L = j.current;
      if (!L) return null;
      const A = (K) => Math.round(K * 100) / 100;
      return { x: A((L.clientWidth / 2 - x.tx) / (fn * x.z)), y: A((L.clientHeight / 2 - x.ty) / (fn * x.z)), z: A(x.z) };
    },
    []
  );
  Lv("ttc.cam", (x) => {
    Fp(x) && (N.current = !0, re(x.x, x.y, x.z, !0));
  }), E.useEffect(() => {
    if (!d) return;
    if (N.current) {
      N.current = !1;
      return;
    }
    const x = W(d);
    x && M.set("ttc.cam", x);
  }, [d, W, M]), E.useEffect(() => {
    if (d) return;
    const x = M.get("ttc.cam");
    N.current = !0, Fp(x) ? re(x.x, x.y, x.z, !1) : X();
  }, [d, X, re, M]);
  const $ = (x, L, A) => {
    const K = j.current;
    if (!K || !d) return;
    const q = L ?? K.clientWidth / 2, xe = A ?? K.clientHeight / 2, Ue = Math.max(hc, Math.min(pc, d.z * x)), Be = Ue / d.z;
    k(L === void 0), y(ne({ z: Ue, tx: q - (q - d.tx) * Be, ty: xe - (xe - d.ty) * Be }));
  }, T = (x) => {
    const L = j.current, A = t.tracks.find((We) => We.line.id === x);
    if (!L || !A) return;
    const K = A.pts.map((We) => se(We.x, We.y)), q = Math.min(...K.map((We) => We.x)), xe = Math.max(...K.map((We) => We.x)), Ue = Math.min(...K.map((We) => We.y)), Be = Math.max(...K.map((We) => We.y)), Kn = Math.min(pc, L.clientWidth * 0.85 / ((xe - q + 120) * fn), L.clientHeight * 0.8 / ((Be - Ue + 160) * fn));
    re((q + xe) / 2, (Ue + Be) / 2 - 20, Kn), p(null);
  }, P = (x) => {
    !d || x.target.closest("button, a, .dio-pop, .dio-legend") || (F.current = { x: x.clientX, y: x.clientY, tx: d.tx, ty: d.ty, moved: !1 }, x.currentTarget.setPointerCapture(x.pointerId), k(!1));
  }, G = (x) => {
    const L = F.current;
    if (!L || !d) return;
    const A = x.clientX - L.x, K = x.clientY - L.y;
    Math.abs(A) + Math.abs(K) > 3 && (L.moved = !0), y(ne({ z: d.z, tx: L.tx + A, ty: L.ty + K }));
  }, R = () => {
    F.current && !F.current.moved && p(null), F.current = null;
  };
  E.useEffect(() => {
    const x = j.current;
    if (!x) return;
    const L = (A) => {
      if (!A.ctrlKey) return;
      A.preventDefault();
      const K = x.getBoundingClientRect();
      $(Math.exp(-A.deltaY * 25e-4), A.clientX - K.left, A.clientY - K.top);
    };
    return x.addEventListener("wheel", L, { passive: !1 }), () => x.removeEventListener("wheel", L);
  }), E.useEffect(() => {
    if (!b) return;
    const x = (L) => L.key === "Escape" && p(null);
    return window.addEventListener("keydown", x), () => window.removeEventListener("keydown", x);
  }, [b]);
  const Z = (x) => t.tracks.find((L) => L.line.id === x), J = (x) => Z(x.line).pts.slice(x.from, x.to + 1).map((L) => se(L.x, L.y)).map((L) => `${L.x.toFixed(1)},${L.y.toFixed(1)}`).join(" "), ie = (x) => {
    const L = Z(x.line).pts;
    if (x.from === x.to) return se(L[x.from].x, L[x.from].y);
    const A = Math.floor((x.from + x.to) / 2), K = L[A], q = L[Math.min(x.to, A + 1)];
    return se((K.x + q.x) / 2, (K.y + q.y) / 2);
  }, ce = (x) => Sn.find((L) => L.id === x), ve = (x, L) => {
    var q;
    x.stopPropagation();
    const A = (q = C.current) == null ? void 0 : q.getBoundingClientRect(), K = x.currentTarget.getBoundingClientRect();
    A && p({ ...L, x: K.left + K.width / 2 - A.left, y: K.top - A.top });
  }, je = (B == null ? void 0 : B.stretches.filter((x) => x.kind !== "slow")) ?? [], Qe = ((B == null ? void 0 : B.stretches) ?? []).filter((x) => x.kind === "closed").flatMap((x) => {
    const L = Z(x.line).pts;
    return (x.from === x.to ? [[x.from, x.from]] : [
      [x.from, x.from + 1],
      [x.to, x.to - 1]
    ]).map(([K, q]) => {
      const xe = L[K], Ue = L[q];
      return { st: x, ...se(xe.x + (Ue.x - xe.x) * 0.3, xe.y + (Ue.y - xe.y) * 0.3) };
    });
  }), Fe = (B == null ? void 0 : B.stretches.filter((x) => x.kind === "slow")) ?? [], ae = [
    ...Fe.reduce((x, L) => {
      const A = `${L.line}:${L.from}-${L.to}`;
      return x.set(A, [...x.get(A) ?? [], L]), x;
    }, /* @__PURE__ */ new Map()).values()
  ], me = (d == null ? void 0 : d.z) ?? 1;
  return /* @__PURE__ */ i.jsxs("section", { className: "model dio", ref: C, "aria-labelledby": "dio-title", children: [
    /* @__PURE__ */ i.jsxs("div", { className: "news-head", children: [
      /* @__PURE__ */ i.jsx("h2", { id: "dio-title", children: "The TTC" }),
      /* @__PURE__ */ i.jsxs("span", { className: "model-sub", children: [
        "Every subway and LRT stop, live",
        (o == null ? void 0 : o.fetchedAt) && /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
          " · as of ",
          ao(o.fetchedAt)
        ] })
      ] })
    ] }),
    /* @__PURE__ */ i.jsx("div", { className: "model-lines", role: "group", "aria-label": "Lines", children: Sn.map((x) => /* @__PURE__ */ i.jsxs("button", { className: "model-line", onClick: () => T(x.id), title: `Go to Line ${x.id} ${x.name}`, children: [
      /* @__PURE__ */ i.jsx("span", { className: "model-bullet", style: { background: x.colour, color: x.ink }, children: x.id }),
      /* @__PURE__ */ i.jsx("span", { className: "model-line-name", children: x.name }),
      B && B.soon[x.id] && (B.state[x.id] === "normal" || B.state[x.id] === "slow") ? /* @__PURE__ */ i.jsx("span", { className: "model-state soon", children: B.soon[x.id] }) : /* @__PURE__ */ i.jsx("span", { className: `model-state ${(B == null ? void 0 : B.state[x.id]) ?? "normal"}`, children: B ? Ig[B.state[x.id]] : "…" })
    ] }, x.id)) }),
    /* @__PURE__ */ i.jsxs(
      "div",
      {
        className: "dio-view",
        ref: j,
        onPointerDown: P,
        onPointerMove: G,
        onPointerUp: R,
        onPointerCancel: R,
        role: "img",
        "aria-label": "A model railway of the TTC subway and LRT lines. Drag to move about; use the buttons to zoom.",
        children: [
          d && /* @__PURE__ */ i.jsxs(
            "div",
            {
              className: `dio-world${g ? " gliding" : ""}`,
              style: {
                width: _,
                height: V,
                transform: `translate(${d.tx}px, ${d.ty}px) scale(${d.z})`,
                "--inv": 1 / me
              },
              children: [
                n && /* @__PURE__ */ i.jsx("img", { className: "dio-art", src: n, alt: "", draggable: !1 }),
                n && /* @__PURE__ */ i.jsx(p3, { tracks: t.tracks, px: z, view: B }),
                n && s && /* @__PURE__ */ i.jsx("img", { className: "dio-art", src: s, alt: "", draggable: !1 }),
                e && n && t.lights.map((x, L) => /* @__PURE__ */ i.jsx("i", { className: "dio-flame", style: { ...ts(x.x, x.y), animationDelay: `${-L * 0.37}s` } }, L)),
                /* @__PURE__ */ i.jsxs("svg", { className: "dio-overlay", viewBox: `0 0 ${Bn} ${Vr}`, preserveAspectRatio: "none", children: [
                  /* @__PURE__ */ i.jsx("defs", { children: /* @__PURE__ */ i.jsxs("pattern", { id: "dio-stripes", width: 10, height: 10, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)", children: [
                    /* @__PURE__ */ i.jsx("rect", { width: 10, height: 10, fill: "#f4f1ea" }),
                    /* @__PURE__ */ i.jsx("rect", { width: 5, height: 10, fill: "#d0281c" })
                  ] }) }),
                  B == null ? void 0 : B.stretches.map((x, L) => /* @__PURE__ */ i.jsx("polyline", { points: J(x), className: `dio-trouble ${x.kind}` }, `t${L}`)),
                  Qe.map((x, L) => /* @__PURE__ */ i.jsxs(
                    "g",
                    {
                      className: "dio-barrier",
                      transform: `translate(${x.x.toFixed(1)} ${x.y.toFixed(1)})`,
                      onClick: (A) => ve(A, {
                        title: `No service, Line ${x.st.line}`,
                        items: [{ line: ce(x.st.line), alert: x.st.alert, text: Gn(x.st.alert) }]
                      }),
                      children: [
                        /* @__PURE__ */ i.jsx("title", { children: Gn(x.st.alert) }),
                        /* @__PURE__ */ i.jsx("ellipse", { cx: 0, cy: 2, rx: 24, ry: 6, fill: "#000", opacity: 0.25 }),
                        /* @__PURE__ */ i.jsx("rect", { x: -17, y: -16, width: 3, height: 18, fill: "#3a3a3a" }),
                        /* @__PURE__ */ i.jsx("rect", { x: 14, y: -16, width: 3, height: 18, fill: "#3a3a3a" }),
                        /* @__PURE__ */ i.jsx("rect", { x: -22, y: -24, width: 44, height: 10, rx: 1.5, fill: "url(#dio-stripes)", stroke: "#5a1410", strokeWidth: 1 })
                      ]
                    },
                    `b${L}`
                  )),
                  Fe.map((x, L) => /* @__PURE__ */ i.jsx(
                    "polyline",
                    {
                      points: J(x),
                      className: "dio-slow-hit",
                      onClick: (A) => ve(A, {
                        title: `Slow zone, Line ${x.line}`,
                        items: [{ line: ce(x.line), alert: x.alert, text: Gn(x.alert) }]
                      }),
                      children: /* @__PURE__ */ i.jsx("title", { children: Gn(x.alert) })
                    },
                    `z${L}`
                  ))
                ] }),
                t.stations.map((x) => {
                  const L = se(x.x, x.y);
                  return /* @__PURE__ */ i.jsx("span", { className: `dio-stn${x.major ? " major" : ""}`, style: ts(L.x, L.y - 34), children: /* @__PURE__ */ i.jsxs("span", { className: "dio-stn-name", style: { left: x.label.dx * fn, top: (x.label.dy + 34) * fn }, children: [
                    x.lines.map((A) => /* @__PURE__ */ i.jsx("i", { className: "dio-dot", style: { background: ce(A).colour } }, A)),
                    x.name
                  ] }) }, x.name);
                }),
                n && /* @__PURE__ */ i.jsx(Sp, { perches: t.perches, species: "jay" }),
                n && /* @__PURE__ */ i.jsx(Sp, { perches: t.perches, species: "cardinal" }),
                t.homes.filter((x) => x.label).map((x) => /* @__PURE__ */ i.jsx("span", { className: `dio-home ${x.who}${x.landmark ? " landmark" : ""}`, style: ts(x.x, x.y), children: /* @__PURE__ */ i.jsx("span", { className: "dio-home-tag", children: x.label }) }, x.who)),
                je.map((x, L) => {
                  const A = ie(x);
                  return /* @__PURE__ */ i.jsx(
                    "button",
                    {
                      className: `dio-lamp ${x.kind}`,
                      style: ts(A.x, A.y - 46),
                      onClick: (K) => ve(K, {
                        title: `${Ap[x.kind]}, Line ${x.line}`,
                        items: [{ line: ce(x.line), alert: x.alert, text: Gn(x.alert) }]
                      }),
                      "aria-label": `${Ap[x.kind]} on Line ${x.line}: ${Gn(x.alert)}`
                    },
                    `l${L}`
                  );
                }),
                ae.map((x, L) => {
                  const A = x[0], K = ie(A);
                  return /* @__PURE__ */ i.jsx(
                    "button",
                    {
                      className: "dio-slow-sign",
                      style: ts(K.x, K.y - 30),
                      onClick: (q) => ve(q, {
                        title: `Slow zone${x.length > 1 ? "s" : ""}, Line ${A.line}`,
                        items: x.map((xe) => ({ line: ce(xe.line), alert: xe.alert, text: Gn(xe.alert) }))
                      }),
                      "aria-label": `Slow zone on Line ${A.line}: ${Gn(A.alert)}`,
                      title: "Slow zone"
                    },
                    `s${L}`
                  );
                }),
                B == null ? void 0 : B.outages.map((x, L) => {
                  const A = t.stations.find((Be) => Be.name === x.station);
                  if (!A) return null;
                  const K = A.bare ? 0 : 0.52 + A.shift, q = (A.major ? 0.3 : 0.15) - A.slide, xe = se(A.x, A.y), Ue = A.bare ? { x: xe.x + A.label.dx, y: xe.y + A.label.dy + 26 } : se(A.x - A.hy * A.side * K - A.hx * q, A.y + A.hx * A.side * K - A.hy * q);
                  return /* @__PURE__ */ i.jsx(
                    "button",
                    {
                      className: "dio-outage",
                      style: ts(Ue.x, Ue.y - 6),
                      onClick: (Be) => ve(Be, {
                        title: `${x.station}: ${x.what.toLowerCase()} out of service`,
                        items: [{ alert: x.alert, text: x.alert.header }]
                      }),
                      "aria-label": `${x.what} out of service at ${x.station}`
                    },
                    `o${L}`
                  );
                })
              ]
            }
          ),
          !n && /* @__PURE__ */ i.jsx("p", { className: "dio-loading", children: "Laying the track…" }),
          /* @__PURE__ */ i.jsxs("div", { className: `dio-legend${m ? " open" : ""}`, children: [
            /* @__PURE__ */ i.jsx("button", { className: "dio-legend-toggle", onClick: S, "aria-expanded": m, children: m ? "Legend ▾" : "Legend ▸" }),
            m && /* @__PURE__ */ i.jsxs("ul", { children: [
              /* @__PURE__ */ i.jsxs("li", { children: [
                /* @__PURE__ */ i.jsx("i", { className: "sym lamp red" }),
                " Delays or no service"
              ] }),
              /* @__PURE__ */ i.jsxs("li", { children: [
                /* @__PURE__ */ i.jsx("i", { className: "sym barrier" }),
                " Closed: no trains past here"
              ] }),
              /* @__PURE__ */ i.jsxs("li", { children: [
                /* @__PURE__ */ i.jsx("i", { className: "sym lamp blue" }),
                " Planned or reduced service"
              ] }),
              /* @__PURE__ */ i.jsxs("li", { children: [
                /* @__PURE__ */ i.jsx("i", { className: "sym lamp green" }),
                " All clear"
              ] }),
              /* @__PURE__ */ i.jsxs("li", { children: [
                /* @__PURE__ */ i.jsx("i", { className: "sym diamond" }),
                " Slow zone: trains run slower"
              ] }),
              /* @__PURE__ */ i.jsxs("li", { children: [
                /* @__PURE__ */ i.jsx("i", { className: "sym square" }),
                " Elevator or escalator out"
              ] }),
              /* @__PURE__ */ i.jsx("li", { className: "dio-legend-note", children: "Click any sign for the details." })
            ] })
          ] }),
          /* @__PURE__ */ i.jsxs("div", { className: "dio-controls", children: [
            /* @__PURE__ */ i.jsx("button", { onClick: () => $(1.35), "aria-label": "Zoom in", title: "Zoom in", children: "+" }),
            /* @__PURE__ */ i.jsx("button", { onClick: () => $(1 / 1.35), "aria-label": "Zoom out", title: "Zoom out", children: "−" }),
            /* @__PURE__ */ i.jsx("button", { onClick: X, "aria-label": "Back to the start", title: "Back to the start", children: "⌂" })
          ] })
        ]
      }
    ),
    b && /* @__PURE__ */ i.jsxs(
      "div",
      {
        className: "model-pop dio-pop",
        style: { left: b.x, top: b.y },
        onClick: (x) => x.stopPropagation(),
        role: "dialog",
        "aria-label": b.title,
        children: [
          /* @__PURE__ */ i.jsx("button", { className: "model-pop-close", onClick: () => p(null), "aria-label": "Close", children: "×" }),
          /* @__PURE__ */ i.jsx("strong", { children: b.title }),
          b.items.map((x, L) => /* @__PURE__ */ i.jsxs("div", { className: "model-pop-item", children: [
            x.line && /* @__PURE__ */ i.jsx("span", { className: "model-bullet small", style: { background: x.line.colour, color: x.line.ink }, children: x.line.id }),
            /* @__PURE__ */ i.jsxs("span", { children: [
              x.text,
              x.alert.direction && /* @__PURE__ */ i.jsxs("span", { className: "model-pop-meta", children: [
                " · ",
                x.alert.direction
              ] }),
              x.alert.start && /* @__PURE__ */ i.jsxs("span", { className: "model-pop-meta", children: [
                " ",
                "· since ",
                Tp(x.alert.start),
                ", ",
                ao(x.alert.start)
              ] }),
              x.alert.end && /* @__PURE__ */ i.jsxs("span", { className: "model-pop-meta", children: [
                " ",
                "· until ",
                Tp(x.alert.end),
                ", ",
                ao(x.alert.end)
              ] })
            ] })
          ] }, L))
        ]
      }
    ),
    /* @__PURE__ */ i.jsxs("p", { className: "model-hint", children: [
      B ? /* @__PURE__ */ i.jsx(i.Fragment, { children: "Drag to look around and zoom with the buttons or a pinch; click a line above to go to it. The legend in the corner explains the signs." }) : c ? "The TTC alerts could not be reached; the trains run as usual. Trying again in a minute." : "Asking the TTC…",
      (o == null ? void 0 : o.stale) && " The TTC has not answered for a while, so this may be out of date.",
      " ",
      /* @__PURE__ */ i.jsx("a", { href: "https://www.ttc.ca/service-alerts", target: "_blank", rel: "noopener noreferrer", children: "All TTC alerts" })
    ] })
  ] });
}
const oe = (e) => [{ region: "Ontario", note: e }], mc = (e) => [{ region: "Ontario (Leamington)", note: e }], x3 = {
  maple: {
    name: "Ahornsirup",
    blurb: "Die allererste Ernte des Jahres in Ontario, gezapft, solange die Nächte noch frieren.",
    pick: "Golden/Delicate zum Beträufeln, Amber für alles, Dark/Robust zum Backen.",
    keep: "Nach dem Öffnen kühl lagern. Ungeöffnet jahrelang haltbar.",
    sources: oe("Zuckerbusch-Saison: frischer Sirup und Ahornfeste nördlich der Stadt.")
  },
  ramps: {
    name: "Wilder Lauch (Ramps)",
    blurb: "Würziges, knoblauchiges Frühlingsgrün. Kaum da, schon wieder vorbei.",
    pick: "Frische Blätter, feste weiße Zwiebelchen, nichts Schleimiges.",
    keep: "In ein feuchtes Tuch gewickelt in den Kühlschrank. Innerhalb von 3 Tagen verbrauchen.",
    sources: oe("In den Wäldern Ontarios gesammelt, nur wenige Wochen lang.")
  },
  rhubarb: {
    name: "Rhabarber",
    blurb: "Säuerliche rosa Stangen: Die Kuchensaison beginnt.",
    pick: "Knackige, glänzende Stangen. Röter ist hübscher, aber nicht unbedingt süßer.",
    keep: "Eingewickelt bis zu einer Woche im Kühlschrank. Klein geschnitten lässt er sich perfekt einfrieren.",
    sources: oe("Getriebener Rhabarber kommt früher, ab März.")
  },
  fiddleheads: {
    name: "Farnspitzen (Fiddleheads)",
    blurb: "Fest eingerollte Farntriebe, grasig im Geschmack, ein wenig wie Spargel.",
    pick: "Fest eingerollte, leuchtend grüne Spiralen mit etwas brauner, papierartiger Hülle.",
    keep: "Laut Health Canada 15 Minuten kochen oder 10–12 Minuten dämpfen und das Kochwasser wegschütten. Niemals roh essen.",
    sources: oe("Triebe des Straußenfarns, etwa drei Wochen lang gesammelt.")
  },
  asparagus: {
    name: "Spargel",
    blurb: "Das Aushängeschild des Frühlings in Ontario. Lokaler Spargel ist süßer und knackiger als Importware.",
    pick: "Geschlossene Spitzen, feuchte Schnittenden, Stangen, die sauber brechen.",
    keep: "Aufrecht in ein Glas mit etwas Wasser in den Kühlschrank stellen.",
    sources: oe("Spargel aus Ontario wird etwa 6–8 Wochen lang täglich geerntet.")
  },
  strawberries: {
    name: "Erdbeeren",
    blurb: "Klein, durch und durch rot und kein Vergleich zu den Winterschalen.",
    pick: "Tiefrot bis zum Kelch, duftend, keine weißen Spitzen.",
    keep: "Erst kurz vor dem Essen waschen. Innerhalb von 2 Tagen essen.",
    sources: oe("Einmaltragende Sorten haben im Juni Hochsaison. Immertragende Sorten liefern bis in den Oktober.")
  },
  peas: {
    name: "Erbsen",
    blurb: "Palerbsen, Zuckererbsen und Zuckerschoten: nur ganz frisch richtig süß.",
    pick: "Glänzende, feste Schoten, die quietschen. Keine gelben.",
    keep: "Ungepalt 2–3 Tage im Kühlschrank. Der Zucker wird schnell zu Stärke."
  },
  lettuce: {
    name: "Salat & Blattgrün",
    blurb: "Freilandsalate, Rucola und Mesclun aus dem Holland Marsh und Umgebung.",
    pick: "Knackige Blätter, keine Bräunung am Strunk.",
    keep: "Waschen, trocken schleudern und mit einem Küchenpapier in einem Beutel lagern."
  },
  cherries: {
    name: "Kirschen",
    blurb: "Ein kurzes Fenster im Juli und August. Sauerkirschen sind ein Geheimtipp aus Ontario.",
    pick: "Glänzend, fest, mit grünen Stielen.",
    keep: "Ungewaschen bis zu 5 Tage im Kühlschrank. Überschuss entsteinen und einfrieren.",
    sources: oe("Süß- und Sauerkirschen aus Niagara. Sauerkirschen sind die Kuchenkirschen.")
  },
  raspberries: {
    name: "Himbeeren",
    blurb: "Zart und flüchtig. Die lokalen schmecken wirklich nach Himbeere.",
    pick: "Trocken, prall, keine Saftflecken am Schalenboden.",
    keep: "In einer Lage auf einem Tuch, am selben oder nächsten Tag essen.",
    sources: oe("Sommerernte im Juli, Herbsthimbeeren bis in den Oktober.")
  },
  blueberries: {
    name: "Heidelbeeren",
    blurb: "Wilde Heidelbeeren aus Ontario sind winzig und intensiv. Ideal zum Backen.",
    pick: "Silbrig bereift, fest, keine rot-grünen dabei.",
    keep: "Ungewaschen etwa eine Woche im Kühlschrank. Flach auf einem Blech einfrieren.",
    sources: oe("Kulturheidelbeeren und winzige wilde Heidelbeeren aus dem Norden.")
  },
  corn: {
    name: "Zuckermais",
    blurb: "Zweifarbiger „Peaches and Cream“-Mais ist der Geschmack des Augusts in Ontario.",
    pick: "Grüne, eng anliegende Hüllblätter, braune klebrige Fäden, pralle Körner an der Spitze.",
    keep: "Am selben Tag essen. Die Süße verfliegt innerhalb von Stunden."
  },
  zucchini: {
    name: "Zucchini",
    blurb: "Den ganzen Sommer reichlich und günstig. Blüten gibt es auf Bauernmärkten.",
    pick: "Klein bis mittelgroß, glänzend und schwer.",
    keep: "Im Gemüsefach bis zu einer Woche."
  },
  tomatoes: {
    name: "Freilandtomaten",
    blurb: "Für die Freilandtomaten im Spätsommer lohnt sich das Warten. Für Soße zweite Wahl im Scheffel kaufen.",
    pick: "Schwer, duftend am Stielansatz, leicht nachgebend.",
    keep: "Nie in den Kühlschrank. Auf der Arbeitsfläche lagern, Stielansatz nach unten.",
    sources: oe("Freiland- und alte Sorten. Roma-Tomaten im September: Zeit zum Soße-Einkochen.")
  },
  peaches: {
    name: "Pfirsiche",
    blurb: "Pfirsiche aus Niagara im August sind ein erstklassiger Grund, hier zu leben.",
    pick: "Goldene Grundfarbe, duftend, an der Schulter leicht nachgebend.",
    keep: "Bei Zimmertemperatur nachreifen lassen, dann ein bis zwei Tage in den Kühlschrank.",
    sources: oe("Pfirsiche aus Niagara. Zuerst Redhaven, dann steinlösende Sorten.")
  },
  plums: {
    name: "Pflaumen",
    blurb: "Blaue Zwetschgen ergeben die besten Kuchen im Spätsommer.",
    pick: "Bereift, leicht nachgebend, schwer für ihre Größe.",
    keep: "Bei Zimmertemperatur nachreifen, im Kühlschrank halten.",
    sources: oe("Darunter italienische Zwetschgen, ideal zum Backen.")
  },
  pears: {
    name: "Birnen",
    blurb: "Bartlett im Spätsommer, berostete Bosc bis in den Herbst.",
    pick: "Am Hals prüfen: reif, wenn er auf Druck nachgibt.",
    keep: "Bei Zimmertemperatur nachreifen. Birnen reifen von innen nach außen.",
    sources: oe("Zuerst Bartlett (Williams Christ), dann Bosc.")
  },
  apples: {
    name: "Äpfel",
    blurb: "Im Herbst frisch gepflückte Äpfel aus Ontario, den ganzen Winter gute Lageräpfel.",
    pick: "Fest, keine weichen Stellen. Jede Woche eine neue Sorte probieren.",
    keep: "Im Kühlschrank wochenlang knackig. Getrennt von anderem Obst und Gemüse lagern.",
    sources: oe("Honeycrisp, McIntosh, Ambrosia und Northern Spy für Kuchen.")
  },
  grapes: {
    name: "Concord-Trauben",
    blurb: "Lose Haut, parfümiert, schmeckt wie Traubengelee schmecken sollte. Nur wenige Wochen lang.",
    pick: "Duftend, prall, noch an der Rispe.",
    keep: "Ungewaschen etwa eine Woche im Kühlschrank.",
    sources: oe("Concord- und Coronation-Trauben aus Niagara reifen ab September; andere Trauben aus Ontario gibt es schon ab August.")
  },
  garlic: {
    name: "Knoblauch",
    blurb: "Hardneck-Knoblauch aus Ontario ist scharf und großzehig. Im Juni kommen zuerst die Blütenstängel.",
    pick: "Feste, schwere Knollen ohne Austrieb.",
    keep: "Kühl, trocken und dunkel. Nicht im Kühlschrank.",
    sources: oe("Blütenstängel im Juni, frische Knollen ab Juli.")
  },
  broccoli: {
    name: "Brokkoli",
    blurb: "Lokale Köpfe sind fester und süßer, besonders nach kühlen Nächten.",
    pick: "Geschlossene dunkle Röschen, nichts Gelbes.",
    keep: "Locker eingewickelt 3–5 Tage im Kühlschrank."
  },
  cauliflower: {
    name: "Blumenkohl",
    blurb: "Herbstblumenkohl ist günstig und süß. Auf Märkten gibt es auch farbige Sorten.",
    pick: "Schwer, fest, cremeweiße Röschen mit frischen Blättern.",
    keep: "Strunk nach unten, etwa eine Woche im Kühlschrank.",
    sources: oe("Auf Märkten nach violettem und orangem Blumenkohl und Romanesco suchen.")
  },
  kale: {
    name: "Grünkohl",
    blurb: "Frost macht Grünkohl süß, der beste kommt also im Spätherbst.",
    pick: "Knackige Blätter, klein bis mittelgroß.",
    keep: "In einem Beutel etwa eine Woche im Kühlschrank.",
    sources: oe("Nach dem ersten Frost süßer.")
  },
  carrots: {
    name: "Karotten",
    blurb: "Im Sommer Bundkarotten mit Grün, den ganzen Winter süße Lagerkarotten.",
    pick: "Fest, glatt, frisches Grün, falls noch dran.",
    keep: "Grün abdrehen, im Beutel in den Kühlschrank. Hält wochenlang.",
    sources: oe("Karotten aus dem Holland Marsh werden bis ins Frühjahr eingelagert.")
  },
  beets: {
    name: "Rote Bete",
    blurb: "Rot, golden und Chioggia. Das Grün ist ein zweites Gemüse gratis.",
    pick: "Fest, glatt, klein bis mittelgroß, frisches Grün.",
    keep: "Grün abschneiden und getrennt lagern. Die Knollen halten wochenlang."
  },
  potatoes: {
    name: "Kartoffeln",
    blurb: "Im Juli kleine dünnschalige Frühkartoffeln, den Rest des Jahres Lagerkartoffeln im Sack.",
    pick: "Fest, keine grünen Stellen oder Keime.",
    keep: "Kühl, dunkel, luftig. Getrennt von Zwiebeln.",
    sources: oe("Winzige Frühkartoffeln im Juli. Haupternte im Herbst.")
  },
  onions: {
    name: "Zwiebeln",
    blurb: "Im Spätsommer frische süße Zwiebeln, den Großteil des Jahres getrocknete Lagerzwiebeln.",
    pick: "Trockene, papierartige Schale, fester Hals.",
    keep: "Kühl, dunkel, luftig. Getrennt von Kartoffeln.",
    sources: oe("Zwiebeln aus dem Holland Marsh werden getrocknet und fast das ganze Jahr gelagert.")
  },
  leeks: {
    name: "Lauch",
    blurb: "Grundzutat der Suppensaison, am besten, sobald die Nächte kalt werden.",
    pick: "Langer weißer Schaft, frisches dunkles Grün.",
    keep: "Ungewaschen 1–2 Wochen im Kühlschrank. Zwischen den Schichten versteckt sich Erde."
  },
  sweetpotato: {
    name: "Süßkartoffeln",
    blurb: "Ja, in Ontario wachsen Süßkartoffeln, und sie halten den ganzen Winter.",
    pick: "Fest, glatt, keine weichen Enden.",
    keep: "Bei Zimmertemperatur im Dunkeln. Nie in den Kühlschrank.",
    sources: oe("Angebaut im Norfolk County und für den Winter nachgereift.")
  },
  pumpkin: {
    name: "Kürbisse",
    blurb: "Schnitzkürbisse für Oktober, kleine Kuchenkürbisse zum Essen.",
    pick: "Schwer, harte Schale, trockener intakter Stiel.",
    keep: "Ganz, kühl und trocken monatelang haltbar.",
    sources: oe("Zum Kochen die kleinen Zucker- oder Kuchenkürbisse nehmen.")
  },
  squash: {
    name: "Winterkürbis",
    blurb: "Butternut, Delicata und Kabocha. Günstig, süß und monatelang haltbar.",
    pick: "Matte Schale, schwer, keine weichen Stellen.",
    keep: "1–3 Monate bei Zimmertemperatur.",
    sources: oe("Butternut, Eichel-, Delicata-, Kabocha- und Spaghettikürbis.")
  },
  brussels: {
    name: "Rosenkohl",
    blurb: "Im Spätherbst am Stängel kaufen. So bleibt er frischer und sieht toll aus.",
    pick: "Kleine, feste, leuchtend grüne Röschen.",
    keep: "Ungewaschen bis zu einer Woche im Kühlschrank, am Stängel länger.",
    sources: oe("Im Herbst oft am Stängel verkauft. Nach Frost süßer.")
  },
  cranberries: {
    name: "Cranberrys",
    blurb: "Cranberrys aus Muskoka kommen zu Thanksgiving. Ein paar Beutel für den Winter einfrieren.",
    pick: "Leuchtende, harte Beeren, die springen.",
    keep: "Einen Monat im Kühlschrank, ein Jahr im Gefrierfach.",
    sources: oe("In den Mooren von Muskoka geerntet, mit dem Höhepunkt um Thanksgiving.")
  },
  cabbage: {
    name: "Kohl",
    blurb: "Der Herbst ist Kimchi- und Sauerkrautzeit. Chinakohl und Weißkohl sind jetzt am günstigsten.",
    pick: "Schwer für seine Größe, feste Blätter.",
    keep: "Wochenlang im Kühlschrank. Äußere Blätter nach Bedarf abziehen.",
    sources: oe("Weiß-, Rot-, Wirsing- und Chinakohl für die Kimchi-Saison.")
  },
  parsnips: {
    name: "Pastinaken",
    blurb: "Frost verwandelt Stärke in Zucker. Mit Honig rösten.",
    pick: "Mittelgroß, fest, keine holzigen Riesen.",
    keep: "Im Beutel wochenlang im Kühlschrank.",
    sources: oe("Überwinterte, im April gegrabene Pastinaken sind die süßesten.")
  },
  mushrooms: {
    name: "Pilze",
    blurb: "Jeden Monat lokal gezüchtet. Auch nach Kräuterseitlingen und Shiitake Ausschau halten.",
    pick: "Trocken und fest, bei Champignons geschlossene Hüte.",
    keep: "In einer Papiertüte im Kühlschrank, nie in Plastik.",
    sources: oe("Pilzfarmen in Ontario produzieren ganzjährig. Wilde Pfifferlinge und Morcheln gibt es saisonal.")
  },
  cucumbers: {
    name: "Gewächshausgurken",
    blurb: "Leamington hat die größte Ansammlung von Gewächshäusern in Nordamerika.",
    pick: "Von Ende zu Ende fest, keine weichen Spitzen.",
    keep: "Eingewickelt im wärmsten Teil des Kühlschranks.",
    sources: mc("Gewächshäuser in Leamington. Am besten von Frühling bis Herbst.")
  },
  peppers: {
    name: "Gewächshauspaprika",
    blurb: "Süße Paprika aus Leamington. Im Spätsommer kommen Freilandpaprika zum Rösten dazu.",
    pick: "Glänzend, schwer, straffe Haut.",
    keep: "Etwa eine Woche im Gemüsefach.",
    sources: mc("Von Juli bis Oktober kommen Freilandpaprika dazu.")
  },
  vinetomatoes: {
    name: "Rispentomaten",
    blurb: "Die verlässliche Wintertomate. Ganz ordentlich, aber von Juli bis Oktober gewinnen die Freilandtomaten.",
    pick: "Duftende Rispen, tiefe Farbe.",
    keep: "Auf der Arbeitsfläche, nie im Kühlschrank.",
    sources: mc()
  },
  figs: {
    name: "Frische Feigen",
    blurb: "Mediterrane Spätsommerfeigen kommen steigenweise nach Toronto. Brasilien und Peru liefern dünnere Winterfeigen.",
    pick: "Weich, schwer, hängender Hals. Etwas aufgeplatzte Haut ist in Ordnung.",
    keep: "In einer Lage im Kühlschrank, innerhalb von 2 Tagen essen.",
    sources: [
      { region: "Italien (Apulien, Kalabrien)", note: "Schwarze Feigen vom Mission-Typ und grüne Dottato." },
      { region: "Türkei", note: "Schwarze Bursa-Feigen." }
    ]
  },
  persimmons: {
    name: "Kakis",
    blurb: "Feste Fuyu isst man wie Äpfel, Hachiya erst, wenn sie geleeweich ist.",
    pick: "Fuyu: fest und tieforange. Hachiya: warten, bis sie sich wie ein Wasserballon anfühlt.",
    keep: "Bis zur Reife bei Zimmertemperatur, dann in den Kühlschrank.",
    sources: [{ region: "Spanien (Persimon)" }, { region: "Italien (Kaki)" }, { region: "Korea" }]
  },
  pomegranates: {
    name: "Granatäpfel",
    blurb: "Vom Herbst bis Neujahr. Schwere Früchte haben saftige Kerne.",
    pick: "Schwer, leicht kantig, straffe Schale.",
    keep: "Wochenlang im Kühlschrank. Die Kerne lassen sich gut einfrieren.",
    sources: [{ region: "Kalifornien" }, { region: "Türkei" }]
  },
  chestnuts: {
    name: "Maronen",
    blurb: "Röstsaison. Ein Kreuz einritzen und heiß rösten.",
    pick: "Glänzend, schwer, kein Klappern, keine Löcher.",
    keep: "In einer Papiertüte im Kühlschrank. Sie trocknen schnell aus.",
    sources: [{ region: "Italien / Portugal", note: "Nach italienischen Marroni suchen." }]
  },
  asianpears: {
    name: "Nashi-Birnen",
    blurb: "Riesige, knackige und saftige koreanische Birnen, im Herbst oft in Geschenkboxen.",
    pick: "Schwer, duftend, makellose Schale.",
    keep: "Wochenlang im Kühlschrank.",
    sources: [{ region: "Korea", note: "Große koreanische Singo-Birnen rund um Chuseok." }]
  },
  clementines: {
    name: "Clementinen",
    blurb: "Der Klassiker in der Holzkiste zur Weihnachtszeit.",
    pick: "Schwer, glänzend, am besten mit Blättern.",
    keep: "Im Kühlschrank zwei Wochen haltbar.",
    sources: [{ region: "Spanien / Marokko" }]
  },
  pomelo: {
    name: "Pomelo",
    blurb: "Riesige, milde, blumige Zitrusfrucht. Ein Muss zum Mondneujahr.",
    pick: "Schwer, duftend, leicht weiche Schale.",
    keep: "Eine Woche bei Zimmertemperatur, im Kühlschrank länger.",
    sources: [{ region: "China / Taiwan", note: "Hochsaison rund um das Mondneujahr." }]
  },
  radicchio: {
    name: "Radicchio Tardivo",
    blurb: "Bittere, wunderschöne Winterzichorien aus Venetien. Grillen oder schmoren.",
    pick: "Knackig, leuchtend weiße Rippen.",
    keep: "Im Beutel etwa eine Woche im Kühlschrank.",
    sources: [{ region: "Italien (Venetien)", note: "Treviso Tardivo und Castelfranco gibt es nur im Winter." }]
  },
  fennel: {
    name: "Fenchel",
    blurb: "Süßer Anis-Biss für Wintersalate, am besten mit Zitrusfrüchten.",
    pick: "Feste, weiße, schwere Knollen, frisches Grün.",
    keep: "Etwa eine Woche im Kühlschrank.",
    sources: [{ region: "Italien", note: "Fenchel aus Ontario gibt es im Spätsommer." }]
  },
  chileancherries: {
    name: "Chilenische Kirschen",
    blurb: "Große dunkle Kirschen von der Südhalbkugel kommen zu den Feiertagen.",
    pick: "Fest, dunkel, grüne Stiele.",
    keep: "Ungewaschen im Kühlschrank.",
    sources: [{ region: "Chile", note: "Kirschen aus der Gegensaison, vor allem Dezember bis Februar." }]
  },
  kiwi: {
    name: "Kiwis",
    blurb: "Italienische Kiwis füllen die Winterlücke. Gelbe Kiwis sind ein besonderer Genuss.",
    pick: "Leicht nachgebend, keine Falten.",
    keep: "Bei Zimmertemperatur nachreifen, dann in den Kühlschrank.",
    sources: [{ region: "Italien", note: "Italien ist ein großer Kiwi-Produzent. Neuseeland deckt den Sommer ab." }]
  },
  meyer: {
    name: "Meyer-Zitronen",
    blurb: "Dünnschalige, blumige, süßere Zitronen für Curd und zum Einlegen.",
    pick: "Tief eigelbgelb, glatt und duftend.",
    keep: "2 Wochen im Kühlschrank.",
    sources: [{ region: "Kalifornien" }]
  },
  caracara: {
    name: "Cara-Cara-Orangen",
    blurb: "Navelorangen mit rosa Fruchtfleisch, säurearm und beerig süß.",
    pick: "Schwer, fest, leuchtende Schale.",
    keep: "2–3 Wochen im Kühlschrank.",
    sources: [{ region: "Kalifornien" }]
  },
  bloodoranges: {
    name: "Blutorangen",
    blurb: "Winterzitrus mit Himbeernote. Sizilianische Tarocco lohnen die Suche.",
    pick: "Schwer, mit rotem Hauch auf der Schale.",
    keep: "2 Wochen im Kühlschrank.",
    sources: [{ region: "Italien (Sizilien: Tarocco, Moro)", note: "Sizilianische Tarocco sind die Krönung." }, { region: "Kalifornien" }]
  },
  sumo: {
    name: "Sumo-Mandarinen",
    blurb: "Große, leicht zu schälende, sehr süße Mandarine mit knubbeliger Spitze.",
    pick: "Schwer und duftend. Holprige Schale ist normal.",
    keep: "Ein paar Tage bei Zimmertemperatur, im Kühlschrank länger.",
    sources: [{ region: "Kalifornien", note: "Dekopon-Mandarine mit Haarknoten." }]
  },
  artichokes: {
    name: "Artischocken",
    blurb: "Frühlingsartischocken, auch kleine violette italienische Sorten.",
    pick: "Geschlossene, quietschende Blätter, schwer.",
    keep: "Mit Wasser besprenkelt im Beutel im Kühlschrank.",
    sources: [{ region: "Italien", note: "Nach kleinen violetten italienischen Artischocken suchen." }, { region: "Kalifornien" }]
  },
  ataulfo: {
    name: "Ataulfo-Mangos",
    blurb: "Buttrige, faserfreie Honigmangos, im Frühling kartonweise.",
    pick: "Tiefgelb und leicht schrumpelig heißt reif.",
    keep: "Bei Zimmertemperatur nachreifen.",
    sources: [{ region: "Mexiko", note: "Auch als Honig- oder Champagner-Mango verkauft." }]
  },
  alphonso: {
    name: "Alphonso-Mangos",
    blurb: "Die Königin der Mangos, mit safranfarbenem Fruchtfleisch und intensivem Duft. Kurze Saison.",
    pick: "Starker Duft am Stielansatz, leicht nachgebend.",
    keep: "In der Kiste bei Zimmertemperatur nachreifen.",
    sources: [{ region: "Indien", note: "Meist kistenweise in südasiatischen Lebensmittelgeschäften." }]
  },
  fava: {
    name: "Dicke Bohnen",
    blurb: "Frische Favabohnen mit Pecorino sind der klassische römische Frühlingssnack.",
    pick: "Feste, pralle, leuchtende Schoten.",
    keep: "In den Schoten ein paar Tage im Kühlschrank.",
    sources: [{ region: "Italien / Mexiko", note: "Favabohnen aus Ontario gibt es im Juli auf Märkten." }]
  },
  lychee: {
    name: "Litschis",
    blurb: "Blumig, saftig, im Frühsommer am Zweig verkauft.",
    pick: "Rot-rosa Schale, noch an den Stielen, nicht braun.",
    keep: "Im Beutel weniger als eine Woche im Kühlschrank.",
    sources: [{ region: "China / Vietnam / Mexiko" }]
  },
  apricots: {
    name: "Aprikosen",
    blurb: "Aprikosen aus dem Okanagan im Juli sind die besten, die man hier bekommt.",
    pick: "Tieforange, duftend, leicht nachgebend.",
    keep: "Bei Zimmertemperatur nachreifen, dann essen.",
    sources: [{ region: "British Columbia" }, { region: "Kalifornien" }]
  },
  beans: {
    name: "Grüne & gelbe Bohnen",
    blurb: "Den ganzen Sommer Bohnen vom Feld, körbeweise. Wirklich frische knacken.",
    pick: "Leuchtende, feste Hülsen, die sauber brechen, mit kleinen Kernen.",
    keep: "Ungewaschen in einer Tüte im Kühlschrank, bis zu 5 Tage.",
    sources: oe("Grüne Bohnen und gelbe Wachsbohnen.")
  },
  radishes: {
    name: "Radieschen",
    blurb: "Scharfe Frühlingsradieschen gehören zu den ersten Feldfrüchten des Jahres.",
    pick: "Feste, glatte Knollen mit frischem Grün.",
    keep: "Grün abschneiden, dann in einer Tüte im Kühlschrank, eine Woche und länger.",
    sources: oe()
  },
  spinach: {
    name: "Spinat",
    blurb: "Zarter Spinat aus der Region, am süßesten in den kühlen Frühlingswochen.",
    pick: "Dunkelgrüne, knackige Blätter, nichts Schmieriges in der Tüte.",
    keep: "Mit Küchenpapier in einer Tüte im Kühlschrank. Innerhalb von 4 Tagen verbrauchen.",
    sources: oe("Eine Kühlwetterkultur: am besten im Frühling, mit einer zweiten Ernte im Herbst.")
  },
  eggplant: {
    name: "Auberginen",
    blurb: "Auberginen vom Feld im Spätsommer, für Parmigiana, Baba Ghanoush und den Grill.",
    pick: "Glänzend und schwer, federt beim Drücken zurück, mit grünem Kelch.",
    keep: "Kühl auf der Arbeitsfläche oder im Gemüsefach. Innerhalb weniger Tage verbrauchen.",
    sources: oe("Auf dem Markt auch nach schlanken asiatischen und kleinen italienischen Sorten schauen.")
  },
  celery: {
    name: "Staudensellerie",
    blurb: "Sellerie aus der Region ist grüner und viel aromatischer als die blasse Winterware.",
    pick: "Geschlossene, knackige Stangen mit frischem Laub.",
    keep: "In Alufolie gewickelt im Kühlschrank. Hält etwa zwei Wochen.",
    sources: oe("Vieles davon aus dem Holland Marsh, nördlich der Stadt.")
  },
  watermelon: {
    name: "Wassermelone",
    blurb: "Wassermelonen aus Ontario, reif geerntet, in den heißesten Sommerwochen.",
    pick: "Schwer, mit einem cremegelben Fleck, wo sie auf dem Feld lag.",
    keep: "Ganz auf der Arbeitsfläche. Angeschnitten abgedeckt im Kühlschrank, 3–4 Tage.",
    sources: oe()
  },
  cantaloupe: {
    name: "Cantaloupe-Melone",
    blurb: "Melonen aus der Region werden reif geerntet und duften nach Bonbons.",
    pick: "Kräftiger, süßer Duft am Stielende, das eine glatte, saubere Narbe sein sollte.",
    keep: "Auf der Arbeitsfläche, bis sie duftet, dann in den Kühlschrank.",
    sources: oe()
  },
  nectarines: {
    name: "Nektarinen",
    blurb: "Glatthäutige Pfirsiche aus Niagara.",
    pick: "Duftend, an den Schultern leicht nachgebend. Rote Farbe heißt nicht reif.",
    keep: "Auf der Arbeitsfläche nachreifen, dann einige Tage im Kühlschrank.",
    sources: oe("Aus den Obstgärten in Niagara, neben den Pfirsichen.")
  },
  haskap: {
    name: "Haskap-Beeren (Maibeeren)",
    blurb: "Länglich, blau und herb, irgendwo zwischen Heidelbeere und Himbeere.",
    pick: "Durch und durch dunkel blauviolett. Grünes Fruchtfleisch heißt unreif.",
    keep: "Kühlschrank, innerhalb weniger Tage essen. Lassen sich gut einfrieren.",
    sources: oe("Reif etwa zur selben Zeit wie die ersten Erdbeeren.")
  },
  currants: {
    name: "Rote Johannisbeeren",
    blurb: "Leuchtende, säuerliche Rispen für Gelee, Rote Grütze und Summer Pudding.",
    pick: "Glänzend und durchscheinend, noch an den Rispen.",
    keep: "An den Rispen im Kühlschrank, bis zu einer Woche. Mit einer Gabel abstreifen.",
    sources: oe()
  },
  gooseberries: {
    name: "Stachelbeeren",
    blurb: "Herbe grüne Stachelbeeren für Crumble und Stachelbeerkuchen. Reife rote isst man frisch.",
    pick: "Fest und grün zum Kochen, weich und rötlich zum Naschen.",
    keep: "Kühlschrank, bis zu einer Woche. Vor dem Verwenden Stiel und Blüte abzupfen.",
    sources: oe()
  },
  scapes: {
    name: "Knoblauchtriebe",
    blurb: "Der geschwungene Blütenstängel des Hartknoblauchs: mildes, grünes Knoblaucharoma für Pesto und den Grill.",
    pick: "Zart und geringelt, bevor die Knospe anschwillt.",
    keep: "In einer Tüte im Kühlschrank, 2–3 Wochen.",
    sources: oe("Im Juni von den Knoblauchpflanzen abgebrochen, damit die Knollen dicker werden.")
  },
  rutabaga: {
    name: "Steckrüben",
    blurb: "Süßlich-pfeffrige Rübe zum Stampfen mit Karotten und Butter.",
    pick: "Schwer und fest, mit glatter Schale.",
    keep: "Kühl und dunkel oder im Kühlschrank, wochenlang.",
    sources: oe("Oft gewachst verkauft und oft als „turnip“ beschriftet.")
  },
  bokchoy: {
    name: "Pak Choi",
    blurb: "Pak Choi und Shanghai-Choy aus Ontario, am besten im kühlen Herbst.",
    pick: "Knackige weiße Stiele und frische Blätter. Kleine Köpfe sind am zartesten.",
    keep: "In einer Tüte im Kühlschrank, knapp eine Woche.",
    sources: oe()
  },
  rapini: {
    name: "Cima di Rapa (Rapini)",
    blurb: "Bitterer Stängelkohl: kurz blanchieren, dann mit Knoblauch, Chili und Olivenöl braten.",
    pick: "Kleine, noch geschlossene Knospen, frisch geschnittene Stiele.",
    keep: "In ein feuchtes Tuch gewickelt im Kühlschrank, etwa 3 Tage.",
    sources: oe()
  },
  daikon: {
    name: "Daikon-Rettich",
    blurb: "Großer, milder Rettich für Kkakdugi, Pickles und Suppen. Herbst-Daikon ist am knackigsten.",
    pick: "Schwer und fest, mit glänzender Schale.",
    keep: "Eingewickelt im Kühlschrank, 1–2 Wochen.",
    sources: oe()
  },
  pawpaw: {
    name: "Indianerbananen (Pawpaw)",
    blurb: "Die größte in Nordamerika heimische Frucht, mit Aromen von Banane, Mango und Pudding. Zu empfindlich für den Versand – also auf Bauernmärkten suchen.",
    pick: "Gibt nach wie ein reifer Pfirsich und duftet fruchtig. Ein paar dunkle Flecken sind in Ordnung.",
    keep: "Reife Früchte halten 2–3 Tage im Kühlschrank. Schale und Kerne nicht essen.",
    sources: [{ region: "Ontario (karolinische Zone)", note: "Ende September bis Mitte Oktober, von einer Handvoll Anbauer im Südwesten Ontarios." }]
  },
  groundcherries: {
    name: "Erdkirschen",
    blurb: "Kleine goldene Beeren in Papierhüllen, mit einem Geschmack nach Ananas und Tomate.",
    pick: "Papierige, hellbraune Hüllen, tiefgoldene Früchte. Grüne, unreife nicht essen.",
    keep: "In ihren Hüllen, kühl und trocken, wochenlang.",
    sources: oe("Vom Spätsommer bis zum ersten Frost.")
  },
  morels: {
    name: "Morcheln",
    blurb: "Wabenförmige Wildpilze, die Krönung des Sammelns im Frühling.",
    pick: "Halbiert durchgehend hohl, trocken und elastisch.",
    keep: "In einer Papiertüte im Kühlschrank, 2–3 Tage. Immer durchgaren: Roh machen Morcheln krank.",
    sources: oe("Im Frühlingswald gesammelt. Das Angebot ist nie sicher.")
  },
  chanterelles: {
    name: "Pfifferlinge",
    blurb: "Goldene, nach Aprikose duftende Wildpilze aus den Wäldern Ontarios.",
    pick: "Fest und trocken, mit stumpfen Leisten (keinen echten Lamellen), die am Stiel herablaufen.",
    keep: "In einer Papiertüte im Kühlschrank, einige Tage. Abbürsten statt waschen.",
    sources: oe("Gesammelt von Mitte Juli bis Anfang August.")
  },
  quince: {
    name: "Quitten",
    blurb: "Steinhart und duftend: pochieren, backen oder zu Quittenbrot kochen. Roh zu hart und herb.",
    pick: "Gelb, mit betörendem Duft. Etwas grauer Flaum ist normal.",
    keep: "Kühler Raum, wochenlang. Sie parfümiert die ganze Küche.",
    sources: [{ region: "Türkei" }]
  },
  pricklypear: {
    name: "Kaktusfeigen",
    blurb: "Sizilianische Fichi d’India: süß, melonenartig und voller knuspriger Kerne.",
    pick: "Kräftige Farbe, leicht nachgebend. Mit Handschuhen anfassen: Die winzigen Stacheln sind überall.",
    keep: "Kühlschrank, einige Tage. Mit Messer und Gabel schälen.",
    sources: [{ region: "Italien (Sizilien)", note: "Die frühen „Agostani“ kommen im August, die begehrten späten „Bastardoni“ folgen im Herbst." }]
  },
  jujube: {
    name: "Jujuben (Chinesische Datteln)",
    blurb: "Frisch knackig wie ein kleiner Apfel, beim Trocknen runzlig und süß wie eine Dattel.",
    pick: "Knackig und halb braun, wenn man sie frisch essen will.",
    keep: "Im Kühlschrank bleiben sie knackig, draußen werden sie runzlig.",
    sources: [{ region: "Kalifornien" }]
  },
  cherimoya: {
    name: "Cherimoya",
    blurb: "Zimtapfel: cremig, mit Noten von Banane, Ananas und Vanille. Gekühlt mit dem Löffel essen.",
    pick: "Gibt nach wie eine reife Avocado. Olivbraun werdende Schale ist in Ordnung.",
    keep: "Auf der Arbeitsfläche nachreifen, dann ein, zwei Tage im Kühlschrank. Die Kerne ausspucken: Sie sind nicht essbar.",
    sources: [{ region: "Spanien (Küste von Granada)" }]
  },
  koreanmelon: {
    name: "Koreanische Melonen (Chamoe)",
    blurb: "Gelbe, weiß gestreifte Melonen, knackig wie eine Gurke, mit honigsüßer Mitte.",
    pick: "Tiefgelb, fest und süß duftend.",
    keep: "Kühlschrank, bis zu einer Woche.",
    sources: [{ region: "Korea", note: "Hier gibt es auch Chamoe aus Kalifornien oder Mexiko." }]
  },
  greenalmonds: {
    name: "Grüne Mandeln",
    blurb: "Pelzige, unreife Mandeln, ganz mit Salz gegessen, oder wegen des geleeweichen Kerns, bevor die Schale hart wird.",
    pick: "Früh in der Saison ist die ganze Frucht zart, später nur noch der Kern.",
    keep: "In einer Tüte im Kühlschrank, etwa eine Woche.",
    sources: [{ region: "Kalifornien / Mittelmeer" }]
  },
  durian: {
    name: "Durian",
    blurb: "Der König der Früchte: puddingartig, süß und berüchtigt für seinen Geruch.",
    pick: "Kräftiger Geruch am Stiel, Nähte, die sich gerade öffnen, schwer für ihre Größe.",
    keep: "Nach dem Öffnen innerhalb von ein, zwei Tagen essen. Fest einwickeln.",
    sources: [{ region: "Thailand", note: "Monthong ist die wichtigste Exportsorte. Den Rest des Jahres gibt es tiefgekühlte Durian." }]
  },
  mangosteen: {
    name: "Mangostan",
    blurb: "Die Königin der Früchte: schneeweiße, säuerlich-süße Segmente in einer violetten Schale.",
    pick: "Die Schale gibt beim Drücken leicht nach. Steinharte sind ausgetrocknet.",
    keep: "Auf der Arbeitsfläche, innerhalb weniger Tage essen.",
    sources: [{ region: "Thailand" }]
  },
  rambutan: {
    name: "Rambutan",
    blurb: "Der haarige Cousin der Litschi, mit durchscheinendem, saftigem Fruchtfleisch.",
    pick: "Leuchtend rot mit frischen grünen Härchen. Schwarze, trockene Härchen heißen alt.",
    keep: "In einer Tüte im Kühlschrank, 2–3 Tage.",
    sources: [{ region: "Thailand" }]
  },
  longan: {
    name: "Longans",
    blurb: "„Drachenauge“: kleiner und moschusartiger als die Litschi, am Zweig verkauft.",
    pick: "Hellbraun und fest, noch am Zweig, kein Schimmel an den Stielen.",
    keep: "In einer Tüte im Kühlschrank, knapp eine Woche.",
    sources: [{ region: "Thailand (Norden)" }]
  },
  dates: {
    name: "Frische Barhi-Datteln",
    blurb: "Frische gelbe Datteln: knackig, süß mit leicht herber Note, reifen zu weichem Bernstein.",
    pick: "Ganz gelb und knackig, oder mit ein paar braun werdenden für weichere Süße.",
    keep: "Am Zweig im Kühlschrank, oder draußen weich nachreifen lassen.",
    sources: [{ region: "Kalifornien (Coachella Valley)", note: "Eine Saison von vier bis sechs Wochen, am Zweig verkauft." }]
  }
};
function k3(e) {
  const t = x3[e.id];
  return t ? {
    ...e,
    name: t.name,
    blurb: t.blurb,
    pick: t.pick,
    keep: t.keep,
    sources: e.sources.map((n, r) => {
      var s, a, o, l;
      return {
        ...n,
        region: ((a = (s = t.sources) == null ? void 0 : s[r]) == null ? void 0 : a.region) ?? n.region,
        note: ((l = (o = t.sources) == null ? void 0 : o[r]) == null ? void 0 : l.note) ?? n.note
      };
    })
  } : e;
}
const w3 = Object.fromEntries(In.map((e) => [e.id, k3(e)])), Ip = { peak: 3, season: 2, storage: 1, off: 0 };
function Rg(e, t) {
  var n, r;
  return (n = e.peak) != null && n.includes(t) ? "peak" : e.months.includes(t) ? "season" : (r = e.storage) != null && r.includes(t) ? "storage" : "off";
}
function _s(e, t) {
  let n = { status: "off", source: e.sources[0] };
  for (const r of e.sources) {
    const s = Rg(r, t);
    Ip[s] > Ip[n.status] && (n = { status: s, source: r });
  }
  return e.origin === "yearround" && n.status === "off" && (n.status = "season"), n;
}
function v3(e, t) {
  for (let n = 1; n < 12; n++) {
    const r = _s(e, (t + n) % 12).status;
    if (r === "peak" || r === "season") return n;
  }
  return null;
}
function oo(e) {
  return e === 11 || e <= 1 ? "winter" : e <= 4 ? "spring" : e <= 7 ? "summer" : "autumn";
}
function Yd(e) {
  const t = new Set(e);
  if (t.size === 12) return [[0, 12]];
  const n = [];
  for (const r of t) {
    if (t.has((r + 11) % 12)) continue;
    let s = 1;
    for (; t.has((r + s) % 12); ) s++;
    n.push([r, s]);
  }
  return n;
}
const j3 = {
  de: ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
}, $3 = {
  de: {
    title: "Saison",
    prevMonth: "Vorheriger Monat",
    nextMonth: "Nächster Monat",
    today: "Heute",
    ontario: "Ontario",
    imported: "Importiert",
    allYear: "Ganzjährig",
    all: "Alle",
    fruit: "Obst",
    veg: "Gemüse",
    toDark: "Zum dunklen Modus wechseln",
    toLight: "Zum hellen Modus wechseln",
    language: "Sprache",
    legend: {
      outer: "Außenring: aus Ontario",
      middle: "Mittelring: importiert",
      inner: "Innenring: ganzjährig",
      glow: "leuchtend: Hochsaison",
      faded: "blass: keine Saison"
    },
    moonPhase: {
      new: "Neumond",
      waxingCrescent: "Zunehmende Sichel",
      firstQuarter: "Erstes Viertel",
      waxingGibbous: "Zunehmender Mond",
      full: "Vollmond",
      waningGibbous: "Abnehmender Mond",
      lastQuarter: "Letztes Viertel",
      waningCrescent: "Abnehmende Sichel"
    },
    tabLosung: "Die Losungen",
    tabQuote: "Zitat",
    losungMissing: (e) => `Die Losungen für ${e} sind noch nicht eingetragen.`,
    ttc: {
      title: "TTC jetzt",
      asOf: (e) => `Stand ${e}`,
      since: (e) => `seit ${e}`,
      allNormal: "Auf deinen Linien läuft alles normal.",
      slow: "Langsamfahrstellen:",
      line: (e) => `Linie ${e}`,
      access: "Außer Betrieb:",
      elevator: "Aufzug",
      escalator: "Rolltreppe",
      elsewhere: "Anderswo in der U-Bahn",
      status: {
        normal: "✓ Dein Weg läuft normal.",
        slow: "Läuft, mit Langsamfahrstellen.",
        delay: "Verspätungen auf deinem Weg.",
        stopped: "Auf deinem Weg ist der Betrieb unterbrochen."
      },
      way: { out: "hin", back: "zurück" },
      slowOnTrip: "Langsamer:",
      more: "Weitere Meldungen",
      trainLabel: (e) => `Ein kleiner Zug fährt Eglinton, Bloor-Yonge und Bay an. ${e}`,
      loading: "TTC-Meldungen werden geladen …",
      unavailable: "Die TTC-Meldungen sind gerade nicht erreichbar.",
      stale: "Diese Meldungen sind älter als fünf Minuten; die TTC antwortet gerade nicht.",
      all: "Alle Meldungen auf ttc.ca ↗"
    },
    fodmap: {
      title: "FODMAP",
      rating: { low: "FODMAP-arm", limited: "In kleinen Mengen arm", high: "FODMAP-reich", untested: "Keine Testdaten" },
      upTo: (e) => `arm bis ${e} g pro Mahlzeit`,
      at: (e) => `${e} g als arm getestet, Obergrenze unbekannt`,
      above: (e) => `darüber: ${e}`,
      types: { fructose: "Fruktose", fructans: "Fruktane", sorbitol: "Sorbit", mannitol: "Mannit", gos: "GOS" },
      untested: "Monash hat dazu kein Ergebnis veröffentlicht.",
      source: "Quelle:",
      perMeal: "Laborwerte der Monash University; Mengen gelten pro Mahlzeit. Die Monash-App hat die vollständigen, aktuellen Daten."
    },
    moonHelp: "Die Sonne kreist hinter dem Rad, so wie sie gerade über Toronto steht: links geht sie auf, rechts unter, unter dem Rad ist Nacht. Der Mond steht vereinfacht immer gegenüber, in seiner echten Phase. Das Wetter dahinter ist das aktuelle Wetter in Toronto.",
    status: { peak: "Hochsaison", season: "Saison", storage: "Aus dem Lager", off: "Keine Saison" },
    statusIn: (e, t) => `${e} im ${t}`,
    clickPin: "Klicken zum Anheften",
    clickUnpin: "Klicken zum Lösen",
    origin: { local: "Aus Ontario", import: "Importiert", yearround: "Ontario, ganzjährig" },
    freshAgain: (e) => `Wieder frisch ab ${e}`,
    season: "Saison",
    peakWord: "Höhepunkt",
    key: { peak: "Hochsaison", season: "Saison", storage: "Lager" },
    picking: "Worauf achten",
    keeping: "Aufbewahrung",
    whereToLook: "Wo kaufen",
    southAsianNote: "Am besten in einem südasiatischen Lebensmittelgeschäft. Davon steht noch keines in der Liste.",
    flyerDeals: "Prospekt-Angebote ↗",
    noStore: "Hier ist noch kein Fachgeschäft eingetragen.",
    yourStores: "Deine Läden",
    moreStores: "Weitere Läden",
    map: "Karte",
    flyer: "Prospekt",
    website: "Webseite",
    seasonSource: {
      foodland: "Monate laut Verfügbarkeitsliste von Foodland Ontario; die Hochsaison ist unsere Einschätzung.",
      local: "Nicht in der Foodland-Ontario-Liste; die Monate sind ein Richtwert.",
      import: "Import-Saisons sind Richtwerte und verschieben sich von Jahr zu Jahr."
    },
    closeDetails: "Details schließen",
    whatToBuy: "Was kaufen",
    intro: "Fahr mit der Maus über einen Pin, um Details zu sehen, oder klick ihn an, damit sie offen bleiben. Ein Klick auf einen Monat im Ring springt dorthin.",
    peakLocal: "Ontario in Hochsaison",
    alsoLocal: "Ebenfalls frisch aus Ontario",
    importsPrime: "Importe auf ihrem Höhepunkt",
    fromStorage: "Aus Ontario, vom Lager",
    arriving: (e) => `Neu ab ${e}`,
    nothing: "Diesen Monat nichts.",
    kicker: "TORONTO · SAISON",
    counts: (e, t) => `${e} lokal · ${t} importiert`,
    wheelLabel: (e) => `Saisonrad für Obst und Gemüse, ${e}`,
    quoteAnother: "Anderes Zitat zeigen",
    quoteNote: {
      noDe: "Keine veröffentlichte deutsche Übersetzung gefunden – daher im Original.",
      noDeEnglish: "Keine veröffentlichte deutsche Übersetzung gefunden – daher in der englischen Übersetzung.",
      noDeLatin: "Keine veröffentlichte deutsche Übersetzung gefunden – Latein mit englischer Übersetzung.",
      noEn: "No published English translation found – shown in the original.",
      noOriginal: "Den deutschen Originalwortlaut konnten wir nicht prüfen – daher in der veröffentlichten englischen Übersetzung."
    },
    nutrition: {
      title: "Nährwerte",
      per100: "pro 100 g, roh",
      micros: "Vitamine & Mineralstoffe (% des Tageswerts)",
      none: "Frisch und roh hat dieses Lebensmittel keinen Eintrag in der USDA-Datenbank.",
      standIn: (e) => `Für diese Sorte gibt es keinen eigenen Eintrag; die Werte gelten für „${e}“.`,
      source: (e, t) => `Quelle: USDA FoodData Central (SR Legacy), Nr. ${t}, „${e}“. Tageswerte nach Health Canada.`,
      stars: "Nährstoff-Stars der Saison",
      starsNote: "Anteil am Tageswert pro 100 g, roh; nur was diesen Monat Saison hat.",
      names: {
        kcal: "Energie",
        carbs: "Kohlenhydrate",
        sugars: "davon Zucker",
        fibre: "Ballaststoffe",
        protein: "Eiweiß",
        fat: "Fett",
        vitC: "Vitamin C",
        vitA: "Vitamin A",
        vitK: "Vitamin K",
        folate: "Folat",
        vitB6: "Vitamin B6",
        potassium: "Kalium",
        iron: "Eisen",
        calcium: "Calcium",
        magnesium: "Magnesium"
      }
    },
    deals: {
      title: "Angebote bei deinen Läden",
      overview: "Diese Woche im Angebot",
      loading: "Prospekte werden geladen …",
      error: "Die Prospektdaten sind gerade nicht erreichbar.",
      none: "Diese Woche in keinem Prospekt deiner Läden.",
      noneThisWeek: "Diese Woche ist nichts davon im Angebot.",
      until: (e) => `bis ${e}`,
      history: "Preisverlauf",
      since: (e, t) => `${e} ${e === 1 ? "Angebot" : "Angebote"} seit ${t}`,
      lowest: (e, t, n) => `Tiefstpreis ${e} (${t}, ${n})`,
      building: "Der Verlauf wächst mit jeder Prospektwoche.",
      unitNote: "Preise ohne Einheit stehen so im Prospekt; ob pro Stück oder pro Pfund, steht dort nicht."
    },
    world: {
      title: "Zeit & Wetter",
      feels: "gefühlt",
      uvMax: "max.",
      aqiHelp: "Luftqualitätsindex (US-Skala), aktuell",
      uvHelp: "UV-Index jetzt und Tageshöchstwert",
      loading: "Wetter wird geladen …",
      unavailable: "Wetter gerade nicht verfügbar."
    },
    news: {
      title: "Bibliothek",
      library: "Bibliothek (TPL)",
      areas: { annex: "Annex", "yonge-eglinton": "Yonge & Eglinton", "north-york": "North York" },
      branches: "Filialen",
      allBranches: "Alle Filialen",
      mapAll: "Karte von Midtown Toronto mit allen Filialen",
      mapOne: (e) => `Karte von Midtown Toronto, gezoomt auf ${e}`,
      topics: { all: "Alles", talks: "Lesungen & Vorträge", books: "Bücher & Schreiben", music: "Musik", culture: "Kultur" },
      loading: "Veranstaltungen werden geladen …",
      unavailable: "Die Veranstaltungen der Bibliothek sind gerade nicht erreichbar.",
      empty: "Nichts gefunden – vielleicht einen Filter lockern?",
      today: "Heute",
      tomorrow: "Morgen",
      full: "war ausgebucht",
      fullAsOf: (e) => `Laut Liste vom ${e} ausgebucht. Inzwischen kann wieder etwas frei sein, und Restplätze gibt es oft vor Ort.`,
      weekly: "regelmäßig",
      more: "Weitere Tage zeigen",
      list: "Liste",
      calendar: "Kalender",
      weekdays: ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"],
      moreThatDay: (e) => `+${e} weitere`,
      nothingThatDay: "An diesem Tag nichts.",
      less: "Weniger zeigen",
      asOf: (e) => `Veranstaltungsliste der Toronto Public Library, Stand ${e}. Einzelheiten und Anmeldung auf der TPL-Seite.`,
      types: {
        "Crafts & Hobbies": "Basteln & Hobbys",
        "Culture, Arts & Entertainment": "Kultur & Unterhaltung",
        "Reading Programs & Storytimes": "Lesen & Vorlesen",
        "Science & Engineering": "Wissenschaft & Technik",
        "Coding & Robotics": "Programmieren & Robotik",
        "Games & Sports": "Spiele & Sport",
        "Personal Development": "Persönliche Entwicklung",
        "Book Clubs & Writers Groups": "Buchclub",
        "Computer Basics & Office Software": "Computerkurs",
        "Civic & Community Engagement": "Gesellschaft & Engagement",
        "Conversation Circles": "Gesprächsrunde",
        "Health & Wellness": "Gesundheit",
        "Personal Finance": "Finanzen",
        "Writing Groups": "Schreibgruppe",
        "Small Business & Entrepreneurship": "Gründen & Kleinunternehmen",
        "Artificial Intelligence": "Künstliche Intelligenz",
        "Author Talks & Lectures": "Lesung & Vortrag",
        "Audio & Visual": "Audio & Video",
        "Nature & the Environment": "Natur & Umwelt",
        "3D Printing": "3D-Druck",
        "Career & Job Search": "Beruf & Jobsuche",
        "Language Learning": "Sprachen lernen",
        Exhibits: "Ausstellung",
        "History & Genealogy": "Geschichte & Ahnenforschung",
        "Digital Safety": "Sicherheit im Netz",
        "Library Visits & Tours": "Führung",
        "Fabrication Studio": "Werkstatt"
      }
    },
    headlines: {
      title: "Toronto heute",
      another: "Andere Schlagzeilen",
      loading: "Schlagzeilen werden geladen …",
      unavailable: "Die Schlagzeilen sind gerade nicht zu bekommen.",
      minutesAgo: (e) => `vor ${e} Min.`,
      hoursAgo: (e) => `vor ${e} Std.`,
      daysAgo: (e) => e === 1 ? "gestern" : `vor ${e} Tagen`
    },
    street: {
      title: "Wetter",
      sub: "Yonge & Eglinton, heute Stunde für Stunde",
      feels: "gefühlt",
      high: "Höchst",
      low: "Tiefst",
      sunrise: "Sonnenaufgang",
      sunset: "Sonnenuntergang",
      loading: "Das Wetter wird geladen …",
      unavailable: "Das Wetter ist gerade nicht zu bekommen.",
      note: "Die Straße zeigt den ganzen Tag, von Mitternacht links bis Mitternacht rechts: Jede Stelle hat das Wetter und das Licht ihrer Stunde. Die Uhr steht bei jetzt; mit der Maus über die Straße fahren zeigt jede Stunde. Vorhersage von Open-Meteo.",
      sky: { clear: "Klar", sunny: "Sonnig", partly: "Teils bewölkt", cloudy: "Bewölkt", fog: "Nebel", drizzle: "Nieselregen", rain: "Regen", heavyRain: "Starker Regen", snow: "Schnee", storm: "Gewitter" },
      uv: "UV",
      aqi: "AQI",
      air: "Luft",
      uvToday: "UV heute bis",
      airNow: "Luft jetzt",
      uvBands: { low: "niedrig", moderate: "mäßig", high: "hoch", veryHigh: "sehr hoch", extreme: "extrem" },
      aqiBands: { good: "gut", moderate: "mäßig", sensitive: "ungesund für Empfindliche", unhealthy: "ungesund", veryUnhealthy: "sehr ungesund", hazardous: "gefährlich" }
    },
    concerts: {
      title: "Konzerte",
      all: "Alle zeigen",
      presenters: "Veranstalter",
      free: "Eintritt frei",
      tickets: "Zeiten & Karten",
      nothing: "An diesem Tag kein Konzert.",
      next: "Als Nächstes",
      note: "Klassische Konzerte in Toronto, Saison 2026/27. Bei Konzertreihen wird der ganze Zeitraum gezeigt; genaue Tage und Uhrzeiten stehen auf der Seite des Veranstalters."
    }
  },
  en: {
    title: "Season",
    prevMonth: "Previous month",
    nextMonth: "Next month",
    today: "Today",
    ontario: "Ontario",
    imported: "Imported",
    allYear: "All year",
    all: "All",
    fruit: "Fruit",
    veg: "Veg",
    toDark: "Switch to dark mode",
    toLight: "Switch to light mode",
    language: "Language",
    legend: {
      outer: "outer ring: Ontario-grown",
      middle: "middle ring: imported",
      inner: "inner ring: all year",
      glow: "glowing: at its peak",
      faded: "faded: out of season"
    },
    moonPhase: {
      new: "New moon",
      waxingCrescent: "Waxing crescent",
      firstQuarter: "First quarter",
      waxingGibbous: "Waxing gibbous",
      full: "Full moon",
      waningGibbous: "Waning gibbous",
      lastQuarter: "Last quarter",
      waningCrescent: "Waning crescent"
    },
    tabLosung: "Die Losungen",
    tabQuote: "Quotes",
    losungMissing: (e) => `The Losungen for ${e} haven’t been added yet.`,
    ttc: {
      title: "TTC now",
      asOf: (e) => `as of ${e}`,
      since: (e) => `since ${e}`,
      allNormal: "All normal on your lines.",
      slow: "Slow zones:",
      line: (e) => `Line ${e}`,
      access: "Out of service:",
      elevator: "elevator",
      escalator: "escalator",
      elsewhere: "Elsewhere on the subway",
      status: {
        normal: "✓ Your trip is running normally.",
        slow: "Running, with slow zones.",
        delay: "Delays on your trip.",
        stopped: "Service is suspended on your trip."
      },
      way: { out: "there", back: "back" },
      slowOnTrip: "Slower:",
      more: "Other alerts",
      trainLabel: (e) => `A little train calling at Eglinton, Bloor-Yonge and Bay. ${e}`,
      loading: "Loading TTC alerts…",
      unavailable: "TTC alerts can’t be reached right now.",
      stale: "These alerts are over five minutes old; the TTC isn’t answering right now.",
      all: "All alerts on ttc.ca ↗"
    },
    fodmap: {
      title: "FODMAP",
      rating: { low: "Low FODMAP", limited: "Low in small serves", high: "High FODMAP", untested: "Not tested" },
      upTo: (e) => `low up to ${e} g per meal`,
      at: (e) => `${e} g tested low; no upper limit published`,
      above: (e) => `above that: ${e}`,
      types: { fructose: "fructose", fructans: "fructans", sorbitol: "sorbitol", mannitol: "mannitol", gos: "GOS" },
      untested: "Monash has not published a result for this.",
      source: "Source:",
      perMeal: "Monash University lab results; amounts are per meal. The Monash app has the full, current data."
    },
    moonHelp: "The sun circles behind the wheel as it stands over Toronto right now: rising on the left, setting on the right, beneath the wheel at night. The moon, simplified, always rides opposite it, in its real phase. The weather behind it is Toronto’s current weather.",
    status: { peak: "Peak now", season: "In season", storage: "From storage", off: "Out of season" },
    statusIn: (e, t) => `${e} in ${t}`,
    clickPin: "Click to pin",
    clickUnpin: "Click to unpin",
    origin: { local: "Ontario-grown", import: "Imported", yearround: "Ontario, all year" },
    freshAgain: (e) => `Fresh again in ${e}`,
    season: "Season",
    peakWord: "peak",
    key: { peak: "peak", season: "in season", storage: "storage" },
    picking: "Picking",
    keeping: "Keeping",
    whereToLook: "Where to look",
    southAsianNote: "Best bet is a South Asian grocer. None are in the starter store list yet.",
    flyerDeals: "Flyer deals ↗",
    noStore: "No specialist store listed here yet.",
    yourStores: "Your stores",
    moreStores: "More stores",
    map: "Map",
    flyer: "Flyer",
    website: "Website",
    seasonSource: {
      foodland: "Months from Foodland Ontario’s availability guide; the peak is our own judgement.",
      local: "Not in Foodland Ontario’s guide; the months are a guide only.",
      import: "Import seasons are approximate and shift from year to year."
    },
    closeDetails: "Close details",
    whatToBuy: "What to buy",
    intro: "Hover a pin on the wheel for details, or click it to keep it open. Click a month on the ring to jump there.",
    peakLocal: "Peak Ontario right now",
    alsoLocal: "Also local and fresh",
    importsPrime: "Imports in their prime",
    fromStorage: "Local, from storage",
    arriving: (e) => `Arriving in ${e}`,
    nothing: "Nothing here this month.",
    kicker: "TORONTO · IN SEASON",
    counts: (e, t) => `${e} local · ${t} imported`,
    wheelLabel: (e) => `Seasonal produce wheel, showing ${e}`,
    quoteAnother: "Show another quote",
    quoteNote: {
      noDe: "No published German translation found – shown in the original.",
      noDeEnglish: "No published German translation found – shown in English.",
      noDeLatin: "No published German translation found – Latin with English translation.",
      noEn: "No published English translation found – shown in the original German.",
      noOriginal: "The German original could not be checked, so the published English translation is shown."
    },
    nutrition: {
      title: "Nutrition",
      per100: "per 100 g, raw",
      micros: "Vitamins & minerals (% Daily Value)",
      none: "The USDA database has no entry for this food fresh and raw.",
      standIn: (e) => `This variety has no entry of its own; the values are for “${e}”.`,
      source: (e, t) => `Source: USDA FoodData Central (SR Legacy) #${t}, “${e}”. Daily Values from Health Canada.`,
      stars: "Nutrient stars of the season",
      starsNote: "Share of the Daily Value per 100 g, raw; only what is in season this month.",
      names: {
        kcal: "Energy",
        carbs: "Carbohydrate",
        sugars: "of which sugars",
        fibre: "Fibre",
        protein: "Protein",
        fat: "Fat",
        vitC: "Vitamin C",
        vitA: "Vitamin A",
        vitK: "Vitamin K",
        folate: "Folate",
        vitB6: "Vitamin B6",
        potassium: "Potassium",
        iron: "Iron",
        calcium: "Calcium",
        magnesium: "Magnesium"
      }
    },
    deals: {
      title: "Deals at your stores",
      overview: "On sale this week",
      loading: "Loading flyers…",
      error: "Flyer data is unavailable right now.",
      none: "Not in any of your stores’ flyers this week.",
      noneThisWeek: "None of it is on sale this week.",
      until: (e) => `until ${e}`,
      history: "Price history",
      since: (e, t) => `${e} ${e === 1 ? "deal" : "deals"} since ${t}`,
      lowest: (e, t, n) => `lowest ${e} (${t}, ${n})`,
      building: "The history grows with every flyer week.",
      unitNote: "A price without a unit is as printed; the flyer does not say whether it is each or per pound."
    },
    world: {
      title: "Time & weather",
      feels: "feels",
      uvMax: "max",
      aqiHelp: "Air quality index (US scale), current",
      uvHelp: "UV index now and today’s peak",
      loading: "Loading weather…",
      unavailable: "Weather unavailable right now."
    },
    news: {
      title: "Library events",
      library: "Library (TPL)",
      areas: { annex: "Annex", "yonge-eglinton": "Yonge & Eglinton", "north-york": "North York" },
      branches: "Branches",
      allBranches: "All branches",
      mapAll: "Map of midtown Toronto showing every branch",
      mapOne: (e) => `Map of midtown Toronto, zoomed to ${e}`,
      topics: { all: "Everything", talks: "Talks & lectures", books: "Books & writing", music: "Music", culture: "Culture" },
      loading: "Loading events…",
      unavailable: "The library’s events can’t be reached right now.",
      empty: "Nothing found. Try loosening a filter?",
      today: "Today",
      tomorrow: "Tomorrow",
      full: "was full",
      fullAsOf: (e) => `Full as of the ${e} list. Spots may have opened since, and leftover seats are often given out at the door.`,
      weekly: "regular",
      more: "Show more days",
      list: "List",
      calendar: "Calendar",
      weekdays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      moreThatDay: (e) => `+${e} more`,
      nothingThatDay: "Nothing that day.",
      less: "Show fewer",
      asOf: (e) => `Toronto Public Library events list as of ${e}. Details and registration on the TPL page.`,
      types: {
        "Book Clubs & Writers Groups": "Book club",
        "Culture, Arts & Entertainment": "Arts & culture"
      }
    },
    headlines: {
      title: "Toronto today",
      another: "Other headlines",
      loading: "Fetching the headlines…",
      unavailable: "The headlines can’t be reached just now.",
      minutesAgo: (e) => `${e} min ago`,
      hoursAgo: (e) => `${e} h ago`,
      daysAgo: (e) => e === 1 ? "yesterday" : `${e} days ago`
    },
    street: {
      title: "Weather",
      sub: "Yonge & Eglinton, today hour by hour",
      feels: "feels like",
      high: "High",
      low: "Low",
      sunrise: "Sunrise",
      sunset: "Sunset",
      loading: "Fetching the weather…",
      unavailable: "The weather can’t be reached just now.",
      note: "The street runs through the whole day, from midnight at the left to midnight at the right, each part of it with the weather and light of its hour. The clock stands at now; point anywhere along the street to see that hour. Forecast from Open-Meteo.",
      sky: { clear: "Clear", sunny: "Sunny", partly: "Partly cloudy", cloudy: "Cloudy", fog: "Fog", drizzle: "Drizzle", rain: "Rain", heavyRain: "Heavy rain", snow: "Snow", storm: "Thunderstorm" },
      uv: "UV",
      aqi: "AQI",
      air: "Air",
      uvToday: "UV today up to",
      airNow: "Air now",
      uvBands: { low: "low", moderate: "moderate", high: "high", veryHigh: "very high", extreme: "extreme" },
      aqiBands: { good: "good", moderate: "moderate", sensitive: "unhealthy for sensitive groups", unhealthy: "unhealthy", veryUnhealthy: "very unhealthy", hazardous: "hazardous" }
    },
    concerts: {
      title: "Concerts",
      all: "Show all",
      presenters: "Presenters",
      free: "Free",
      tickets: "Times & tickets",
      nothing: "No concert that day.",
      next: "Coming up",
      note: "Toronto’s classical concerts, 2026/27 season. A concert with several performances shows across its run of dates; the exact days and times are on the presenter’s page."
    }
  }
};
function Jd(e) {
  const t = j3[e], n = t.map((s) => s.slice(0, 3)), r = $3[e];
  return {
    lang: e,
    t: r,
    months: t,
    mon: n,
    item: (s) => e === "de" ? w3[s.id] ?? s : s,
    store: (s) => e === "de" ? { ...s, near: s.nearDe ?? s.near, note: s.noteDe ?? s.note } : s,
    range: (s) => Yd(s).map(([a, o]) => o === 12 ? r.allYear : o === 1 ? n[a] : `${n[a]}–${n[(a + o - 1) % 12]}`).join(", ")
  };
}
const zg = E.createContext(Jd("de"));
function _g({ value: e, children: t }) {
  return /* @__PURE__ */ i.jsx(zg.Provider, { value: e, children: t });
}
const Nt = () => E.useContext(zg), O = 700, Rp = 806, b3 = /* @__PURE__ */ new Set(["KINTON RAMEN", "DEATH IN VENICE", "BLACKBIRD"]), Dg = 250, Pg = 650, Og = 1470, Su = [2010, 2120], Bg = 2225, S3 = 2270, Mu = [380, 520], M3 = [24, 960, 1560, 2340], Wg = 150, Kg = 880, lo = [
  { x: Bg + 17, top: O - 36, size: 1 },
  { x: Kg + 16, top: O - 30, size: 0.9 },
  { x: Wg + 34, top: O - 22, size: 1.3 }
];
function Hg(e) {
  const t = De(6113), n = /* @__PURE__ */ new Set(), r = [Dg, Pg, Og, ...Su, Mu[0] + 60];
  for (const s of e)
    s.fav || s.station || b3.has(s.shop ?? "") || (r.some((a) => a > s.x && a < s.x + s.w) || t() < 0.45) && n.add(s.x);
  return n;
}
const La = ["#e0409a", "#3fc6e0", "#f0e040", "#f4f4f4", "#e8602a", "#7ae05a", "#b05ae0"];
function Ug({ x: e, y: t, w: n, h: r, seed: s }) {
  const a = De(s), o = La[Math.floor(a() * La.length)], l = La[Math.floor(a() * La.length)];
  let c = `M${e},${t + r * (0.4 + a() * 0.4)}`;
  const u = 4 + Math.floor(a() * 4);
  for (let f = 1; f <= u; f++) {
    const h = e + n * f / u;
    c += ` Q${h - n / u / 2},${t + a() * r * 0.2} ${h},${t + r * (0.3 + a() * 0.7)}`;
  }
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsx("path", { d: c, stroke: l, strokeWidth: 11, fill: "none", strokeLinecap: "round", strokeLinejoin: "round", opacity: 0.55 }),
    /* @__PURE__ */ i.jsx("path", { d: c, stroke: o, strokeWidth: 6, fill: "none", strokeLinecap: "round", strokeLinejoin: "round" }),
    a() < 0.5 && /* @__PURE__ */ i.jsx("circle", { cx: e + n + 6, cy: t + r * 0.3, r: 4, fill: o })
  ] });
}
function gc({ x: e, y: t, w: n, h: r, seed: s }) {
  const a = De(s), o = Math.max(1, Math.round(n / 34));
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsx("rect", { x: e, y: t, width: n, height: r, fill: "#a8875a" }),
    Array.from({ length: o }, (l, c) => /* @__PURE__ */ i.jsxs("g", { children: [
      /* @__PURE__ */ i.jsx("rect", { x: e + c * n / o, y: t, width: 2, height: r, fill: "#6e5636" }),
      /* @__PURE__ */ i.jsx("rect", { x: e + c * n / o + 4, y: t + 6, width: n / o * 0.6, height: 3, fill: "#c2a172", opacity: 0.6 })
    ] }, c)),
    /* @__PURE__ */ i.jsx("rect", { x: e, y: t + r * 0.45, width: n, height: 4, fill: "#000", opacity: 0.12 }),
    r > 60 && a() < 0.8 && /* @__PURE__ */ i.jsx(Ug, { x: e + 8, y: t + r * 0.25, w: Math.min(90, n - 24), h: Math.min(40, r * 0.4), seed: s + 3 })
  ] });
}
function C3({ buildings: e, closed: t }) {
  return /* @__PURE__ */ i.jsx("g", { children: e.map((n) => {
    if (n.fav === "burgershack" || n.station) return null;
    const r = De(n.seed + 77), s = O - n.h, a = t.has(n.x), o = Math.max(1, Math.floor((n.h - 195) / 74)), l = Math.max(2, Math.floor((n.w - 24) / 44)), c = (n.w - 24) / l;
    return /* @__PURE__ */ i.jsxs("g", { children: [
      /* @__PURE__ */ i.jsx("rect", { x: n.x, y: s, width: n.w, height: n.h, fill: "#2a2418", opacity: 0.3 }),
      Array.from({ length: 3 + Math.floor(r() * 4) }, (u, f) => /* @__PURE__ */ i.jsx("rect", { x: n.x + r() * (n.w - 10), y: s + 14, width: 3 + r() * 8, height: 40 + r() * (n.h - 230), fill: "#1a1612", opacity: 0.14 + r() * 0.12 }, f)),
      /* @__PURE__ */ i.jsx("rect", { x: n.x, y: O - 40, width: n.w, height: 40, fill: "#1a1612", opacity: 0.22 }),
      Array.from(
        { length: o },
        (u, f) => Array.from({ length: l }, (h, d) => {
          const y = n.x + 12 + d * c + (c - 24) / 2, g = s + 34 + f * 74, k = r();
          return k < (a ? 0.45 : 0.08) ? /* @__PURE__ */ i.jsx(gc, { x: y, y: g, w: 24, h: 44, seed: n.seed + f * 10 + d }, `${f}-${d}`) : k < (a ? 0.75 : 0.2) ? /* @__PURE__ */ i.jsxs("g", { children: [
            /* @__PURE__ */ i.jsx("rect", { x: y, y: g, width: 24, height: 44, fill: "#10141a" }),
            /* @__PURE__ */ i.jsx("path", { d: `M${y + 4},${g} L${y + 12},${g + 18} L${y + 7},${g + 26} L${y + 16},${g + 44} M${y + 12},${g + 18} L${y + 22},${g + 14}`, stroke: "#c8d6e0", strokeWidth: 1.5, fill: "none", opacity: 0.6 })
          ] }, `${f}-${d}`) : null;
        })
      ),
      a && /* @__PURE__ */ i.jsxs("g", { children: [
        /* @__PURE__ */ i.jsx("rect", { x: n.x + 6, y: O - 192, width: n.w - 12, height: 38, fill: "#2c2a26" }),
        n.awning && Array.from({ length: Math.floor((n.w - 12) / 16) }, (u, f) => r() < 0.5 ? /* @__PURE__ */ i.jsx("rect", { x: n.x + 6 + f * 16, y: O - 140, width: 16, height: 10 + r() * 14, fill: "#000", opacity: 0.55 }, f) : null),
        /* @__PURE__ */ i.jsx(gc, { x: n.x + 12, y: O - 126, w: n.w - 58, h: 112, seed: n.seed + 5 }),
        /* @__PURE__ */ i.jsx(gc, { x: n.x + n.w - 40, y: O - 136, w: 30, h: 136, seed: n.seed + 6 })
      ] }),
      Array.from({ length: 1 + Math.floor(r() * 3) }, (u, f) => {
        const h = 40 + r() * 70, y = r() < 0.4 ? O - 60 - r() * 50 : s + 40 + r() * Math.max(10, n.h - 300);
        return /* @__PURE__ */ i.jsx(Ug, { x: n.x + 10 + r() * Math.max(1, n.w - h - 20), y, w: h, h: 16 + r() * 26, seed: n.seed + 9 + f }, f);
      })
    ] }, n.x);
  }) });
}
const Vo = ["#c89a7a", "#8a5a3a", "#e0b896", "#6a4028"], qi = (e, t = 1.4) => `translate(${e},${O}) scale(${t}) translate(${-e},${-O})`;
function L3({ x: e }) {
  return /* @__PURE__ */ i.jsxs("g", { transform: qi(e + 60), children: [
    /* @__PURE__ */ i.jsx("rect", { x: e - 8, y: O + 6, width: 136, height: 8, fill: "#b08a5a" }),
    /* @__PURE__ */ i.jsx("rect", { x: e + 96, y: O - 12, width: 30, height: 20, rx: 6, fill: "#2a2a30" }),
    /* @__PURE__ */ i.jsx("rect", { x: e, y: O - 16, width: 104, height: 26, rx: 12, fill: "#a8452a" }),
    [22, 44, 66, 88].map((t) => /* @__PURE__ */ i.jsx("rect", { x: e + t, y: O - 14, width: 2.5, height: 22, fill: "#7a2e1a" }, t)),
    /* @__PURE__ */ i.jsx("ellipse", { cx: e + 50, cy: O - 15, rx: 34, ry: 6, fill: "#c05a3a" }),
    /* @__PURE__ */ i.jsx("circle", { cx: e + 108, cy: O - 16, r: 11, fill: Vo[0] }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e + 97},${O - 17} a11,11 0 0 1 22,0 Z`, fill: "#3a5a8a" }),
    /* @__PURE__ */ i.jsx("rect", { x: e + 103, y: O - 13, width: 8, height: 2, fill: "#2a1a12", opacity: 0.6 }),
    /* @__PURE__ */ i.jsx("rect", { x: e - 6, y: O - 4, width: 10, height: 14, rx: 3, fill: "#2a2018" })
  ] });
}
function E3({ x: e }) {
  return /* @__PURE__ */ i.jsxs("g", { transform: qi(e + 30, 1.25), children: [
    /* @__PURE__ */ i.jsx("rect", { x: e - 10, y: O + 6, width: 84, height: 8, fill: "#b08a5a" }),
    /* @__PURE__ */ i.jsx("rect", { x: e, y: O - 64, width: 28, height: 60, rx: 8, fill: "#5a6040" }),
    /* @__PURE__ */ i.jsx("circle", { cx: e + 14, cy: O - 74, r: 11, fill: Vo[1] }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e + 3},${O - 76} a11,11 0 0 1 22,0 Z`, fill: "#2a3a5a" }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e + 22},${O - 10} L${e + 46},${O - 34} L${e + 56},${O + 4}`, stroke: "#3a3a48", strokeWidth: 13, fill: "none", strokeLinejoin: "round" }),
    /* @__PURE__ */ i.jsx("rect", { x: e + 50, y: O + 0, width: 16, height: 8, rx: 3, fill: "#2a2018" }),
    /* @__PURE__ */ i.jsx("rect", { x: e + 26, y: O - 60, width: 38, height: 26, fill: "#c8a06a", transform: `rotate(-8 ${e + 45} ${O - 47})` }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e + 31},${O - 52} h26 M${e + 31},${O - 45} h20`, stroke: "#2a2018", strokeWidth: 2.5, transform: `rotate(-8 ${e + 45} ${O - 47})` }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e + 70},${O - 6} l12,0 l-2,14 l-8,0 Z`, fill: "#ece4d4" }),
    /* @__PURE__ */ i.jsx("rect", { x: e + 70, y: O - 6, width: 12, height: 3, fill: "#c0302a" })
  ] });
}
function N3({ x: e }) {
  return /* @__PURE__ */ i.jsxs("g", { transform: qi(e + 30), children: [
    /* @__PURE__ */ i.jsx("path", { d: `M${e - 30},${O + 10} q-2,-24 12,-26 q14,2 12,26 Z`, fill: "#3a6aa8" }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e + 10},${O + 2} L${e + 66},${O + 4}`, stroke: "#3a4660", strokeWidth: 13, strokeLinecap: "round" }),
    /* @__PURE__ */ i.jsx("rect", { x: e + 64, y: O - 6, width: 14, height: 14, rx: 4, fill: "#e8e4dc" }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e},${O + 4} L${e},${O - 46} Q${e + 4},${O - 66} ${e + 26},${O - 60} L${e + 40},${O - 30}`, stroke: "#1e2a44", strokeWidth: 24, fill: "none", strokeLinejoin: "round", strokeLinecap: "round" }),
    /* @__PURE__ */ i.jsx("circle", { cx: e + 34, cy: O - 44, r: 13, fill: "#182238" }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e + 36},${O - 38} a7,6 0 0 0 10,4`, fill: Vo[3] }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e + 22},${O - 40} L${e + 34},${O - 6}`, stroke: "#1e2a44", strokeWidth: 9, strokeLinecap: "round" }),
    /* @__PURE__ */ i.jsx("circle", { cx: e + 36, cy: O - 2, r: 4.5, fill: Vo[3] })
  ] });
}
function zp({ x: e, cloth: t, tarp: n }) {
  return /* @__PURE__ */ i.jsxs("g", { transform: qi(e + 48, 1.2), children: [
    /* @__PURE__ */ i.jsx("path", { d: `M${e},${O + 14} Q${e + 46},${O - 92} ${e + 96},${O + 14} Z`, fill: t }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e + 30},${O + 14} Q${e + 48},${O - 34} ${e + 66},${O + 14} Z`, fill: "#000", opacity: 0.35 }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e - 10},${O - 26} L${e + 50},${O - 60} L${e + 108},${O - 20} L${e + 96},${O - 12} L${e + 50},${O - 44} L${e + 2},${O - 16} Z`, fill: n, opacity: 0.9 }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e - 10},${O - 26} L${e - 18},${O + 12} M${e + 108},${O - 20} L${e + 118},${O + 12}`, stroke: "#d8d0b8", strokeWidth: 2 }),
    /* @__PURE__ */ i.jsx("rect", { x: e - 22, y: O + 6, width: 10, height: 8, fill: "#6a6a6a" }),
    /* @__PURE__ */ i.jsx("rect", { x: e + 114, y: O + 6, width: 12, height: 8, fill: "#8a3a2a" })
  ] });
}
function A3({ x: e }) {
  return /* @__PURE__ */ i.jsxs("g", { transform: qi(e + 35, 1.2), children: [
    /* @__PURE__ */ i.jsx("path", { d: `M${e},${O - 40} L${e + 70},${O - 40} L${e + 62},${O - 2} L${e + 8},${O - 2} Z`, fill: "none", stroke: "#9aa0a8", strokeWidth: 3 }),
    [14, 28, 42, 56].map((t) => /* @__PURE__ */ i.jsx("path", { d: `M${e + t},${O - 40} L${e + t - 2},${O - 2}`, stroke: "#9aa0a8", strokeWidth: 1.5 }, t)),
    /* @__PURE__ */ i.jsx("path", { d: `M${e + 70},${O - 40} L${e + 82},${O - 56}`, stroke: "#9aa0a8", strokeWidth: 4 }),
    /* @__PURE__ */ i.jsx("circle", { cx: e + 12, cy: O + 8, r: 5, fill: "#222" }),
    /* @__PURE__ */ i.jsx("circle", { cx: e + 58, cy: O + 8, r: 5, fill: "#222" }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e + 8},${O - 2} L${e + 12},${O + 4} M${e + 62},${O - 2} L${e + 58},${O + 4}`, stroke: "#9aa0a8", strokeWidth: 3 }),
    /* @__PURE__ */ i.jsx("ellipse", { cx: e + 22, cy: O - 46, rx: 18, ry: 14, fill: "#1a1a1a" }),
    /* @__PURE__ */ i.jsx("ellipse", { cx: e + 48, cy: O - 50, rx: 20, ry: 16, fill: "#3a6aa8" }),
    /* @__PURE__ */ i.jsx("ellipse", { cx: e + 36, cy: O - 66, rx: 22, ry: 9, fill: "#8a3a3a" }),
    /* @__PURE__ */ i.jsx("rect", { x: e + 54, y: O - 72, width: 16, height: 22, fill: "#e0d8c0" })
  ] });
}
function T3({ x: e }) {
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsx("rect", { x: e, y: O - 36, width: 34, height: 50, rx: 3, fill: "#8a4a2a" }),
    /* @__PURE__ */ i.jsx("ellipse", { cx: e + 17, cy: O - 36, rx: 17, ry: 4, fill: "#ffb040" }),
    /* @__PURE__ */ i.jsx("rect", { x: e + 22, y: O - 34, width: 8, height: 40, fill: "#e07030", opacity: 0.45 }),
    [O - 26, O - 6].map((t) => /* @__PURE__ */ i.jsx("rect", { x: e - 1, y: t, width: 36, height: 4, fill: "#4a2414" }, t)),
    /* @__PURE__ */ i.jsx("rect", { x: e + 4, y: O - 30, width: 6, height: 36, fill: "#8a5a32", opacity: 0.6 })
  ] });
}
function F3({ x: e }) {
  return /* @__PURE__ */ i.jsxs("g", { children: [
    [[0, 0], [26, 0], [52, 0], [13, -16], [39, -16], [26, -30]].map(([t, n], r) => /* @__PURE__ */ i.jsxs("g", { children: [
      /* @__PURE__ */ i.jsx("ellipse", { cx: e + 12 + t, cy: O + 6 + n, rx: 16, ry: 9, fill: "#151515" }),
      /* @__PURE__ */ i.jsx("ellipse", { cx: e + 12 + t, cy: O + 4 + n, rx: 7, ry: 3.5, fill: "#2e2a26" })
    ] }, r)),
    /* @__PURE__ */ i.jsx("ellipse", { cx: e + 38, cy: O + 12, rx: 46, ry: 5, fill: "#000", opacity: 0.3 })
  ] });
}
function I3({ x: e }) {
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsx("path", { d: `M${e},${O - 30} L${e + 32},${O - 30} L${e + 29},${O + 14} L${e + 3},${O + 14} Z`, fill: "#8e9296" }),
    [O - 18, O - 2].map((t) => /* @__PURE__ */ i.jsx("rect", { x: e + 1, y: t, width: 30, height: 3, fill: "#4e5256" }, t)),
    /* @__PURE__ */ i.jsx("rect", { x: e - 2, y: O - 33, width: 36, height: 4, fill: "#3a3c40" }),
    /* @__PURE__ */ i.jsx("ellipse", { cx: e + 16, cy: O - 33, rx: 16, ry: 3.5, fill: "#ffb040" }),
    /* @__PURE__ */ i.jsx("rect", { x: e + 20, y: O - 29, width: 8, height: 42, fill: "#e07030", opacity: 0.4 }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e + 8},${O - 10} l6,4 l-3,6`, stroke: "#3a3c40", strokeWidth: 2, fill: "none" })
  ] });
}
function R3({ x: e, seed: t }) {
  const n = De(t);
  return /* @__PURE__ */ i.jsx("g", { children: Array.from({ length: 3 + Math.floor(n() * 3) }, (r, s) => {
    const a = e + s * 18 + n() * 6, o = 12 + n() * 6;
    return /* @__PURE__ */ i.jsxs("g", { children: [
      /* @__PURE__ */ i.jsx("ellipse", { cx: a, cy: O + 4 - o + 6, rx: 14 + n() * 4, ry: o, fill: "#15161a" }),
      /* @__PURE__ */ i.jsx("ellipse", { cx: a - 4, cy: O - o + 4, rx: 4, ry: 3, fill: "#5a5e68", opacity: 0.6 }),
      /* @__PURE__ */ i.jsx("path", { d: `M${a - 3},${O - 2 * o + 8} l3,-6 l3,6`, stroke: "#15161a", strokeWidth: 3, fill: "none" })
    ] }, s);
  }) });
}
function z3({ from: e, to: t }) {
  const n = O - 90;
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsx("rect", { x: e, y: n, width: t - e, height: 104, fill: "url(#chain)" }),
    [e, (e + t) / 2, t].map((r) => /* @__PURE__ */ i.jsx("rect", { x: r - 3, y: n - 4, width: 6, height: 108, fill: "#7a7e84" }, r)),
    /* @__PURE__ */ i.jsx("rect", { x: e, y: n - 4, width: t - e, height: 4, fill: "#7a7e84" }),
    /* @__PURE__ */ i.jsx("rect", { x: e + 30, y: n + 22, width: 46, height: 26, fill: "#e8e4d8" }),
    /* @__PURE__ */ i.jsx("rect", { x: e + 30, y: n + 22, width: 46, height: 7, fill: "#c0302a" })
  ] });
}
function _3({ corners: e }) {
  const t = De(3301), n = (r) => e.some((s) => r > s.x - 6 && r < s.x + s.w + 6);
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsx("defs", { children: /* @__PURE__ */ i.jsx("pattern", { id: "chain", width: 12, height: 12, patternUnits: "userSpaceOnUse", children: /* @__PURE__ */ i.jsx("path", { d: "M0,0 L12,12 M12,0 L0,12", stroke: "#9aa0a6", strokeWidth: 1.6 }) }) }),
    /* @__PURE__ */ i.jsx("rect", { x: 0, y: O, width: 2880, height: Rp - O, fill: "#3a3428", opacity: 0.22 }),
    Array.from({ length: 34 }, (r, s) => {
      const a = t() * 2860;
      if (n(a)) return null;
      const o = O + 20 + t() * 70;
      return /* @__PURE__ */ i.jsx("path", { d: `M${a},${o} l${10 + t() * 14},${-4 + t() * 8} l${8 + t() * 12},${-6 + t() * 12} l${10 + t() * 10},${-3 + t() * 6}`, stroke: "#5e5a52", strokeWidth: 2.5, fill: "none" }, `k${s}`);
    }),
    Array.from({ length: 22 }, (r, s) => {
      const a = t() * 2860;
      return n(a) ? null : /* @__PURE__ */ i.jsx("ellipse", { cx: a, cy: O + 30 + t() * 60, rx: 12 + t() * 26, ry: 4 + t() * 6, fill: "#3a362e", opacity: 0.25 }, `st${s}`);
    }),
    Array.from({ length: 14 }, (r, s) => /* @__PURE__ */ i.jsx("rect", { x: t() * 2860, y: Rp - 2, width: 18 + t() * 30, height: 6, fill: "#7a766c" }, `cb${s}`)),
    /* @__PURE__ */ i.jsx(z3, { from: Mu[0], to: Mu[1] }),
    M3.map((r, s) => /* @__PURE__ */ i.jsx(R3, { x: r, seed: s + 40 }, r)),
    /* @__PURE__ */ i.jsx(L3, { x: Dg }),
    /* @__PURE__ */ i.jsx(E3, { x: Pg }),
    /* @__PURE__ */ i.jsx(N3, { x: Og }),
    /* @__PURE__ */ i.jsx(zp, { x: Su[0], cloth: "#3a6a8a", tarp: "#2f5fa8" }),
    /* @__PURE__ */ i.jsx(zp, { x: Su[1], cloth: "#8a7a3a", tarp: "#5a6a4a" }),
    /* @__PURE__ */ i.jsx(F3, { x: Wg }),
    /* @__PURE__ */ i.jsx(A3, { x: S3 }),
    Array.from({ length: 70 }, (r, s) => {
      const a = t() * 2870, o = O + 10 + t() * 92, l = t(), c = ["#ece6d8", "#c8c2b4", "#c0302a", "#3a6aa8", "#e0c040", "#6a8a3a"][Math.floor(t() * 6)];
      return l < 0.4 ? /* @__PURE__ */ i.jsx("rect", { x: a, y: o, width: 6 + t() * 6, height: 4 + t() * 3, fill: c, transform: `rotate(${t() * 60 - 30} ${a} ${o})` }, `l${s}`) : l < 0.7 ? /* @__PURE__ */ i.jsx("path", { d: `M${a},${o} l7,-2 l3,5 l-8,3 Z`, fill: c }, `l${s}`) : l < 0.85 ? /* @__PURE__ */ i.jsx("rect", { x: a, y: o, width: 12, height: 4, rx: 2, fill: "#3a6a3a", opacity: 0.85 }, `l${s}`) : /* @__PURE__ */ i.jsx("rect", { x: a, y: o - 6, width: 6, height: 9, fill: "#ece6d8" }, `l${s}`);
    })
  ] });
}
function D3({ darkAt: e }) {
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsx(T3, { x: Bg }),
    /* @__PURE__ */ i.jsx(I3, { x: Kg }),
    lo.map((t) => {
      const n = e(t.x);
      return n < 0.2 ? null : /* @__PURE__ */ i.jsx("ellipse", { cx: t.x, cy: t.top + 10, rx: 130 * t.size, ry: 70 * t.size, fill: "url(#fire)", opacity: Math.min(1, n * 1.4) }, t.x);
    })
  ] });
}
function P3() {
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsxs("defs", { children: [
      /* @__PURE__ */ i.jsxs("linearGradient", { id: "smog", x1: "0", y1: "0", x2: "0", y2: "1", children: [
        /* @__PURE__ */ i.jsx("stop", { offset: "0", stopColor: "#6a5a3a", stopOpacity: 0.28 }),
        /* @__PURE__ */ i.jsx("stop", { offset: "1", stopColor: "#8a7448", stopOpacity: 0.55 })
      ] }),
      /* @__PURE__ */ i.jsxs("radialGradient", { id: "fire", children: [
        /* @__PURE__ */ i.jsx("stop", { offset: "0", stopColor: "#ff9a3a", stopOpacity: 0.5 }),
        /* @__PURE__ */ i.jsx("stop", { offset: "1", stopColor: "#ff9a3a", stopOpacity: 0 })
      ] })
    ] }),
    /* @__PURE__ */ i.jsx("rect", { x: 0, y: 0, width: 2880, height: O, fill: "url(#smog)" })
  ] });
}
const Je = Math.PI / 180, O3 = 864e5, B3 = 2440588, W3 = 2451545, Yo = Je * 23.4397, Gg = (e) => e.valueOf() / O3 - 0.5 + B3 - W3, Zg = (e, t) => Math.atan2(Math.sin(e) * Math.cos(Yo) - Math.tan(t) * Math.sin(Yo), Math.cos(e)), Qg = (e, t) => Math.asin(Math.sin(t) * Math.cos(Yo) + Math.cos(t) * Math.sin(Yo) * Math.sin(e)), Vg = (e, t, n) => Math.atan2(Math.sin(e), Math.cos(e) * Math.sin(t) - Math.tan(n) * Math.cos(t)), Yg = (e, t, n) => Math.asin(Math.sin(t) * Math.sin(n) + Math.cos(t) * Math.cos(n) * Math.cos(e)), Jg = (e, t) => Je * (280.16 + 360.9856235 * e) - t;
function qg(e) {
  const t = Je * (357.5291 + 0.98560028 * e), n = Je * (1.9148 * Math.sin(t) + 0.02 * Math.sin(2 * t) + 3e-4 * Math.sin(3 * t)), r = t + n + Je * 102.9372 + Math.PI;
  return { dec: Qg(r, 0), ra: Zg(r, 0) };
}
function K3(e) {
  const t = Je * (218.316 + 13.176396 * e), n = Je * (134.963 + 13.064993 * e), r = Je * (93.272 + 13.22935 * e), s = t + Je * 6.289 * Math.sin(n), a = Je * 5.128 * Math.sin(r);
  return { ra: Zg(s, a), dec: Qg(s, a), dist: 385001 - 20905 * Math.cos(n) };
}
function Cu(e, t, n) {
  const r = Je * -n, s = Je * t, a = Gg(e), o = qg(a), l = Jg(a, r) - o.ra;
  return { altitude: Yg(l, s, o.dec) / Je, azimuth: Vg(l, s, o.dec) / Je };
}
function Ui(e, t, n) {
  const r = Je * -n, s = Je * t, a = Gg(e), o = K3(a), l = Jg(a, r) - o.ra;
  let c = Yg(l, s, o.dec);
  c > 0 && (c += 2967e-7 / Math.tan(c + 312536e-8 / (c + 0.08901179)));
  const u = Math.atan2(Math.sin(l), Math.tan(s) * Math.cos(o.dec) - Math.sin(o.dec) * Math.cos(l)), f = qg(a), h = 149598e3, d = Math.acos(Math.sin(f.dec) * Math.sin(o.dec) + Math.cos(f.dec) * Math.cos(o.dec) * Math.cos(f.ra - o.ra)), y = Math.atan2(h * Math.sin(d), o.dist - h * Math.cos(d)), g = Math.atan2(
    Math.cos(f.dec) * Math.sin(f.ra - o.ra),
    Math.sin(f.dec) * Math.cos(o.dec) - Math.cos(f.dec) * Math.sin(o.dec) * Math.cos(f.ra - o.ra)
  );
  return {
    altitude: c / Je,
    azimuth: Vg(l, s, o.dec) / Je,
    fraction: (1 + Math.cos(y)) / 2,
    phase: 0.5 + 0.5 * y * (g < 0 ? -1 : 1) / Math.PI,
    // Measured from the zenith, eastward. Facing south, east is to the left,
    // so on screen that is counter-clockwise: negate for canvas rotation.
    limbAngle: -(g - u)
  };
}
function H3(e) {
  const t = (e % 1 + 1) % 1;
  return t < 0.03 || t > 0.97 ? "new" : t < 0.22 ? "waxingCrescent" : t < 0.28 ? "firstQuarter" : t < 0.47 ? "waxingGibbous" : t < 0.53 ? "full" : t < 0.72 ? "waningGibbous" : t < 0.78 ? "lastQuarter" : "waningCrescent";
}
const Jo = 43.7069, qo = -79.3985;
function U3(e, t, n) {
  return e >= 95 ? "storm" : e >= 71 && e <= 77 || e === 85 || e === 86 || n > 0.05 ? "snow" : e >= 61 && e <= 67 || e >= 80 && e <= 82 ? "rain" : e >= 51 && e <= 57 ? "drizzle" : e === 45 || e === 48 ? "fog" : t > 0.2 ? "rain" : e >= 2 ? "cloudy" : "clear";
}
const _p = (e, t, n) => new Date(Date.parse(`${e}T00:00:00Z`) + t * 6e4 - n * 1e3);
function G3(e, t) {
  return { alt: (s) => Cu(_p(e, s, t), Jo, qo).altitude, moonAt: (s) => Ui(_p(e, s, t), Jo, qo) };
}
const Z3 = `https://api.open-meteo.com/v1/forecast?latitude=${Jo}&longitude=${qo}&hourly=temperature_2m,apparent_temperature,precipitation,snowfall,snow_depth,weather_code,cloud_cover,wind_speed_10m,uv_index&daily=sunrise,sunset,temperature_2m_max,temperature_2m_min&forecast_days=1&timezone=America%2FToronto`, Dp = (e) => Number(e.slice(11, 13)) * 60 + Number(e.slice(14, 16));
function Q3(e, t, n, r, s) {
  const { alt: a, moonAt: o } = G3(e, t), l = n.map((h, d) => ({
    ...h,
    hour: d,
    sky: U3(h.code, h.precip, h.snowfall),
    sunAlt: a(d * 60 + 30),
    moonAlt: o(d * 60 + 30).altitude
  }));
  let c = 6 * 60, u = 18 * 60;
  for (let h = 1; h < 24 * 60; h += 2) {
    const d = a(h - 2), y = a(h);
    d < -0.833 && y >= -0.833 && (c = h), d >= -0.833 && y < -0.833 && (u = h);
  }
  const f = o(12 * 60);
  return {
    date: e,
    hours: l,
    sunrise: c,
    sunset: u,
    hi: r ?? Math.max(...l.map((h) => h.temp)),
    lo: s ?? Math.min(...l.map((h) => h.temp)),
    moonLit: f.fraction,
    waxing: f.phase < 0.5
  };
}
const V3 = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${Jo}&longitude=${qo}&hourly=us_aqi&forecast_days=1&timezone=America%2FToronto`;
async function Y3(e) {
  var c;
  const [t, n] = await Promise.all([
    fetch(Z3, { signal: e }),
    // the air quality is a nice-to-have: the street still shows without it
    fetch(V3, { signal: e }).then((u) => u.ok ? u.json() : null).catch(() => null)
  ]);
  if (!t.ok) throw new Error(`Open-Meteo answered ${t.status}`);
  const r = await t.json(), s = ((c = n == null ? void 0 : n.hourly) == null ? void 0 : c.us_aqi) ?? [], a = r.hourly, o = a.time[0].slice(0, 10), l = Q3(
    o,
    r.utc_offset_seconds,
    a.time.slice(0, 24).map((u, f) => ({
      temp: a.temperature_2m[f],
      feels: a.apparent_temperature[f],
      precip: a.precipitation[f] ?? 0,
      snowfall: a.snowfall[f] ?? 0,
      snowDepth: a.snow_depth[f] ?? 0,
      cloud: a.cloud_cover[f] ?? 0,
      wind: a.wind_speed_10m[f] ?? 0,
      code: a.weather_code[f] ?? 0,
      uv: a.uv_index[f] ?? 0,
      aqi: s[f] ?? null
    })),
    r.daily.temperature_2m_max[0],
    r.daily.temperature_2m_min[0]
  );
  return r.daily.sunrise[0] && (l.sunrise = Dp(r.daily.sunrise[0])), r.daily.sunset[0] && (l.sunset = Dp(r.daily.sunset[0])), l;
}
function vr(e, t, n) {
  const r = Math.max(0, Math.min(23, t / 60 - 0.5)), s = Math.floor(r), a = Math.min(23, s + 1), o = e.hours[s][n], l = e.hours[a][n];
  return o + (l - o) * (r - s);
}
const Er = (e, t) => e.hours[Math.max(0, Math.min(23, Math.floor(t / 60)))], Qs = (e) => e < 3 ? "low" : e < 6 ? "moderate" : e < 8 ? "high" : e < 11 ? "veryHigh" : "extreme", Ea = { low: "#4caf50", moderate: "#e8c62a", high: "#f28c28", veryHigh: "#d8342c", extreme: "#8e44ad" }, Vs = (e) => e <= 50 ? "good" : e <= 100 ? "moderate" : e <= 150 ? "sensitive" : e <= 200 ? "unhealthy" : e <= 300 ? "veryUnhealthy" : "hazardous", Na = {
  good: "#4caf50",
  moderate: "#e8c62a",
  sensitive: "#f28c28",
  unhealthy: "#d8342c",
  veryUnhealthy: "#8e44ad",
  hazardous: "#7a1f2b"
};
function J3(e, t) {
  return (e.sky === "rain" || e.sky === "drizzle" || e.sky === "storm") && e.temp > 1 ? "rain" : e.sky === "snow" || e.feels < 4 ? "winter" : t && e.hour >= 8 && e.hour < 19 ? "hike" : e.feels < 18 ? "office" : "summer";
}
const q3 = (e) => [0, 6].includes((/* @__PURE__ */ new Date(`${e}T12:00:00Z`)).getUTCDay()), X3 = (e) => e.uv >= 6 && e.sky !== "rain" && e.sky !== "drizzle" && e.sky !== "storm" && e.sky !== "snow", e4 = (e) => (e.aqi ?? 0) > 150, le = 2880, be = 900, t4 = le / 24, I = 700, rr = 772, Tt = 806, ns = 456, rs = 20, Nr = (e) => e / 1440 * le, n4 = (e) => e / le * 1440, ht = (e) => [parseInt(e.slice(1, 3), 16), parseInt(e.slice(3, 5), 16), parseInt(e.slice(5, 7), 16)], ss = (e) => `rgb(${e.map((t) => Math.round(Math.max(0, Math.min(255, t)))).join(",")})`, Dr = (e, t, n) => [e[0] + (t[0] - e[0]) * n, e[1] + (t[1] - e[1]) * n, e[2] + (t[2] - e[2]) * n], Ar = (e, t = 0, n = 1) => Math.max(t, Math.min(n, e)), Pr = (e) => Ar((e + 7) / 15);
function yc(e, t, n) {
  const r = [ht("#060a1a"), ht("#16204a")], s = [ht("#26346c"), ht("#e0845a")], a = [ht("#4a6fb0"), ht("#f3b27a")], o = [ht("#3f84d2"), ht("#a8d4f4")], l = (y, g, k) => [Dr(y[0], g[0], k), Dr(y[1], g[1], k)];
  let c;
  e < -10 ? c = r : e < -2 ? c = l(r, s, (e + 10) / 8) : e < 6 ? c = l(s, a, (e + 2) / 8) : e < 16 ? c = l(a, o, (e - 6) / 10) : c = o;
  const u = Pr(e), f = [Dr(ht("#15181f"), ht("#8a95a2"), u), Dr(ht("#20242c"), ht("#b8bfc7"), u)], h = Ar(t / 100 * 0.85 + Math.min(0.15, n * 0.1));
  c = l(c, f, h);
  const d = 1 - Math.min(0.35, n * 0.12);
  return [c[0].map((y) => y * d), c[1].map((y) => y * d)];
}
const Pp = [
  "CAFÉ",
  "BOOKS",
  "BLACKBIRD",
  "FLOWERS",
  "KINTON RAMEN",
  "PHARMACY",
  "RECORDS",
  "BUBBLE TEA",
  "TAILOR",
  "DELI",
  "DEATH IN VENICE",
  "OPTICAL",
  "SUSHI",
  "PIZZA",
  "CHEESE",
  "TEA HOUSE",
  "YARN",
  "BIKES",
  "NOODLES",
  "FRAMING",
  "DIM SUM",
  "HARDWARE"
], r4 = /* @__PURE__ */ new Set(["KINTON RAMEN", "DEATH IN VENICE", "BLACKBIRD"]), Op = ["#8e4a3a", "#a35a44", "#7a5446", "#b8a58a", "#5e6b72", "#8a6f5a", "#9a4f3f", "#c2b195", "#6d4c41"], Bp = ["#1f3a5f", "#2f5d3a", "#7a1f2b", "#2b2b2b", "#5a3a7a", "#8a5a1f", "#1f5a5a"], Wp = [["#2f6b4a", "#e9e2d0"], ["#8a2a2a", "#e9e2d0"], ["#1f4a7a", "#e9e2d0"], ["#c08a2a", "#3a2a1a"], ["#5a2a5a", "#e9e2d0"]];
function Xg() {
  const e = De(4417), t = [
    { x: 760, w: 120, street: "SOUDAN AVE" },
    { x: 1600, w: 150, street: "EGLINTON AVE E" },
    { x: 2380, w: 120, street: "ROEHAMPTON AVE" }
  ], n = [];
  let r = 0, s = -20;
  for (; s < le + 20; ) {
    const c = t.find((d) => s >= d.x - 30 && s < d.x + d.w);
    if (c) {
      s = c.x + c.w;
      continue;
    }
    const u = t.find((d) => d.x > s);
    let f = 150 + Math.floor(e() * 110);
    if (u && s + f > u.x && (f = u.x - s), f < 70) {
      s += f;
      continue;
    }
    const h = s >= 1750 && s < 1900 && !n.some((d) => d.station);
    n.push({
      x: s,
      w: f,
      h: h ? 170 : 300 + Math.floor(e() * 200),
      facade: Op[Math.floor(e() * Op.length)],
      shop: h ? void 0 : Pp[r++ % Pp.length],
      sign: Bp[Math.floor(e() * Bp.length)],
      awning: e() < 0.55 ? Wp[Math.floor(e() * Wp.length)] : void 0,
      station: h,
      seed: Math.floor(e() * 1e9)
    }), s += f;
  }
  const a = (c, u, f, h) => {
    const d = n.filter((y) => !y.station && !y.fav && y.w >= f).sort((y, g) => Math.abs(y.x + y.w / 2 - u) - Math.abs(g.x + g.w / 2 - u))[0];
    d && Object.assign(d, { fav: c, ...h });
  };
  a("gouter", 1060, 150, { shop: "Goûter", facade: "#ece0cf", sign: "#4a2e2a", awning: ["#e3a0b0", "#f7efe6"], h: 330 }), a("fiesta", 1380, 190, { shop: "FIESTA FARMS", facade: "#d9cdb5", sign: "#c0302a", awning: void 0, h: 300 }), a("ambrosia", 2180, 150, { shop: "AMBROSIA", facade: "#6d5a48", sign: "#2f6b3a", awning: ["#2f6b3a", "#e9e2d0"] });
  const o = t[t.length - 1], l = n.find((c) => c.x === o.x + o.w && !c.fav && !c.station);
  return l && Object.assign(l, { fav: "burgershack", shop: "THE BURGER SHACK", h: 250, awning: void 0, facade: "#b0643c" }), { buildings: n, corners: t };
}
const s4 = [540, 1290, 2560], i4 = 990, co = 1915, a4 = 2700, Rt = 1180;
function o4() {
  const e = De(1793), t = Array.from({ length: 34 }, (r, s) => ({ x: s * 86 + e() * 40, w: 40 + e() * 46, h: 120 + e() * 170 })), n = 96;
  return /* @__PURE__ */ i.jsxs("g", { opacity: 0.72, children: [
    t.map((r, s) => /* @__PURE__ */ i.jsx("rect", { x: r.x, y: I - 110 - r.h, width: r.w, height: r.h + 110, fill: s % 3 ? "#7c8b9a" : "#6f7e8e" }, s)),
    /* @__PURE__ */ i.jsx("path", { d: `M${Rt - 16},${I - 110} L${Rt - 5},${n + 250} L${Rt + 5},${n + 250} L${Rt + 16},${I - 110} Z`, fill: "#7a8796" }),
    /* @__PURE__ */ i.jsx("rect", { x: Rt - 4, y: n + 120, width: 8, height: 140, fill: "#7a8796" }),
    /* @__PURE__ */ i.jsx("ellipse", { cx: Rt, cy: n + 250, rx: 26, ry: 9, fill: "#6a7787" }),
    /* @__PURE__ */ i.jsx("rect", { x: Rt - 22, y: n + 234, width: 44, height: 14, rx: 6, fill: "#7a8796" }),
    /* @__PURE__ */ i.jsx("ellipse", { cx: Rt, cy: n + 132, rx: 9, ry: 5, fill: "#6a7787" }),
    /* @__PURE__ */ i.jsx("rect", { x: Rt - 1.5, y: n, width: 3, height: 130, fill: "#8794a3" })
  ] });
}
function l4({ x: e }) {
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsx("rect", { x: e, y: I - 22, width: 24, height: 36, rx: 3, fill: "#2e7d32" }),
    /* @__PURE__ */ i.jsx("rect", { x: e - 2, y: I - 26, width: 28, height: 6, rx: 2, fill: "#245f27" }),
    /* @__PURE__ */ i.jsx("rect", { x: e + 28, y: I - 22, width: 24, height: 36, rx: 3, fill: "#1f5fa8" }),
    /* @__PURE__ */ i.jsx("rect", { x: e + 26, y: I - 26, width: 28, height: 6, rx: 2, fill: "#184a84" }),
    /* @__PURE__ */ i.jsx("circle", { cx: e + 5, cy: I + 15, r: 3, fill: "#222" }),
    /* @__PURE__ */ i.jsx("circle", { cx: e + 33, cy: I + 15, r: 3, fill: "#222" })
  ] });
}
function c4({ x: e }) {
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsx("path", { d: `M${e + 4},${I - 26} Q${e - 10},${I - 34} ${e - 14},${I - 20}`, stroke: "#6a6a6a", strokeWidth: 7, fill: "none", strokeLinecap: "round" }),
    [-12, -7].map((t) => /* @__PURE__ */ i.jsx("circle", { cx: e + t, cy: I - 26 + (t === -12 ? 4 : 0), r: 3.4, fill: "#2a2a2a" }, t)),
    /* @__PURE__ */ i.jsx("ellipse", { cx: e + 12, cy: I - 32, rx: 13, ry: 9, fill: "#7a7a7a" }),
    /* @__PURE__ */ i.jsx("circle", { cx: e + 24, cy: I - 38, r: 8, fill: "#8a8a8a" }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e + 18},${I - 46} l2,-6 l4,5 Z M${e + 26},${I - 46} l3,-6 l3,6 Z`, fill: "#6a6a6a" }),
    /* @__PURE__ */ i.jsx("rect", { x: e + 19, y: I - 41, width: 13, height: 4, rx: 2, fill: "#1b1b1b" }),
    /* @__PURE__ */ i.jsx("circle", { cx: e + 28, cy: I - 39, r: 1.3, fill: "#f4e6a0" }),
    /* @__PURE__ */ i.jsx("circle", { cx: e + 33, cy: I - 36, r: 1.6, fill: "#1b1b1b" }),
    /* @__PURE__ */ i.jsx("rect", { x: e + 22, y: I - 26, width: 4, height: 6, fill: "#5a5a5a" })
  ] });
}
function u4({ x: e }) {
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsx("rect", { x: e, y: I - 30, width: 30, height: 46, rx: 3, fill: "#c8102e" }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e},${I - 28} Q${e + 15},${I - 46} ${e + 30},${I - 28} Z`, fill: "#c8102e" }),
    /* @__PURE__ */ i.jsx("rect", { x: e + 7, y: I - 22, width: 16, height: 3, fill: "#5a0a14" }),
    /* @__PURE__ */ i.jsx("rect", { x: e + 5, y: I - 4, width: 20, height: 9, fill: "#f4f4f4", opacity: 0.9 })
  ] });
}
function d4({ x: e }) {
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsx("rect", { x: e - 2.5, y: I - 170, width: 5, height: 186, fill: "#6a6e74" }),
    /* @__PURE__ */ i.jsx("rect", { x: e - 22, y: I - 176, width: 44, height: 56, rx: 3, fill: "#f4f4f4", stroke: "#da251d", strokeWidth: 3 }),
    /* @__PURE__ */ i.jsx("rect", { x: e - 22, y: I - 176, width: 44, height: 18, fill: "#da251d" })
  ] });
}
function f4({ x: e }) {
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsx("rect", { x: e - 6, y: I - 40, width: 8, height: 56, fill: "#3a3f46" }),
    /* @__PURE__ */ i.jsx("rect", { x: e - 10, y: I - 52, width: 16, height: 14, rx: 2, fill: "#6aa548" }),
    [0, 1, 2].map((t) => {
      const n = e + 14 + t * 50;
      return /* @__PURE__ */ i.jsxs("g", { children: [
        /* @__PURE__ */ i.jsx("rect", { x: n - 4, y: I + 6, width: 6, height: 10, fill: "#3a3f46" }),
        /* @__PURE__ */ i.jsx("circle", { cx: n + 6, cy: I + 2, r: 12, fill: "none", stroke: "#222", strokeWidth: 3 }),
        /* @__PURE__ */ i.jsx("circle", { cx: n + 40, cy: I + 2, r: 12, fill: "none", stroke: "#222", strokeWidth: 3 }),
        /* @__PURE__ */ i.jsx("path", { d: `M${n + 6},${I + 2} L${n + 20},${I - 14} L${n + 34},${I - 14} L${n + 40},${I + 2} M${n + 20},${I - 14} L${n + 22},${I + 2} L${n + 34},${I - 14}`, stroke: "#6aa548", strokeWidth: 4, fill: "none" }),
        /* @__PURE__ */ i.jsx("rect", { x: n + 2, y: I - 22, width: 12, height: 9, rx: 2, fill: "#6aa548" }),
        /* @__PURE__ */ i.jsx("path", { d: `M${n + 32},${I - 14} l2,-8 l6,0`, stroke: "#222", strokeWidth: 3, fill: "none" })
      ] }, t);
    })
  ] });
}
function h4({ buildings: e }) {
  return /* @__PURE__ */ i.jsx("g", { children: e.map((t) => {
    if (t.fav === "gouter") {
      const n = t.x + t.w / 2 - 30;
      return /* @__PURE__ */ i.jsxs("g", { children: [
        /* @__PURE__ */ i.jsx("rect", { x: n - 4, y: I - 16, width: 6, height: 32, fill: "#3a2a22" }),
        /* @__PURE__ */ i.jsx("rect", { x: n + 54, y: I - 16, width: 6, height: 32, fill: "#3a2a22" }),
        /* @__PURE__ */ i.jsx("ellipse", { cx: n + 28, cy: I - 4, rx: 18, ry: 4, fill: "#3a2a22" }),
        /* @__PURE__ */ i.jsx("rect", { x: n + 26, y: I - 4, width: 4, height: 20, fill: "#3a2a22" }),
        /* @__PURE__ */ i.jsx("rect", { x: n + 22, y: I - 12, width: 8, height: 7, rx: 2, fill: "#f4f1ea" })
      ] }, "g");
    }
    if (t.fav === "burgershack") {
      const n = t.x + t.w * 0.55;
      return /* @__PURE__ */ i.jsxs("g", { children: [
        /* @__PURE__ */ i.jsx("rect", { x: n, y: I - 8, width: 64, height: 7, rx: 2, fill: "#8a5a32" }),
        /* @__PURE__ */ i.jsx("rect", { x: n, y: I - 22, width: 64, height: 6, rx: 2, fill: "#9a6a3a" }),
        /* @__PURE__ */ i.jsx("rect", { x: n + 4, y: I - 1, width: 4, height: 16, fill: "#3a2a22" }),
        /* @__PURE__ */ i.jsx("rect", { x: n + 56, y: I - 1, width: 4, height: 16, fill: "#3a2a22" })
      ] }, "bs");
    }
    if (t.fav === "fiesta") {
      const n = ["#c8302a", "#f0a030", "#6aa548", "#e8c62a", "#7a3a8a"];
      return /* @__PURE__ */ i.jsx("g", { children: [0, 1, 2, 3].map((r) => {
        const s = t.x + 18 + r * ((t.w - 40) / 4);
        return /* @__PURE__ */ i.jsxs("g", { children: [
          /* @__PURE__ */ i.jsx("rect", { x: s, y: I - 6, width: (t.w - 40) / 4 - 8, height: 22, fill: "#a07a4a" }),
          /* @__PURE__ */ i.jsx("rect", { x: s, y: I - 6, width: (t.w - 40) / 4 - 8, height: 3, fill: "#7a5a32" }),
          Array.from({ length: 6 }, (a, o) => /* @__PURE__ */ i.jsx("circle", { cx: s + 6 + o * (((t.w - 40) / 4 - 20) / 5), cy: I - 9, r: 5, fill: n[(r + o) % n.length] }, o))
        ] }, r);
      }) }, "f");
    }
    return null;
  }) });
}
function p4({ day: e, month: t, rundown: n = !1 }) {
  const { buildings: r, corners: s } = Xg(), a = n ? Hg(r) : /* @__PURE__ */ new Set(), o = De(99), l = Array.from({ length: le / rs }, (p, m) => {
    const w = m * rs, S = n4(w + rs / 2), j = vr(e, S, "sunAlt"), C = vr(e, S, "cloud"), F = vr(e, S, "precip"), _ = Er(e, S), V = [0, 1, 2].map((N) => e.hours[Math.max(0, _.hour - N)]), z = Ar(Math.max(...V.map((N) => N.sky === "snow" ? 0 : N.precip)) / 1.5), B = Ar(vr(e, S, "snowDepth") / 0.03), ne = vr(e, S, "temp"), re = B < 0.2 && ne <= 0.5 && Pr(j) < 0.7 ? Ar((1 - ne) / 3, 0.25, 0.6) : 0, X = vr(e, S, "aqi") || 0, M = vr(e, S, "uv");
    return { x: w, m: S, alt: j, cloud: C, precip: F, L: Pr(j), wet: z, snow: B, frost: re, aqi: X, uv: M, fog: [-50, -25, 0, 25, 50].filter((N) => Er(e, S + N).sky === "fog").length / 5, hour: _ };
  }), c = (p) => l[Math.max(0, Math.min(l.length - 1, Math.floor(p / rs)))], u = r.flatMap((p) => [p.x, p.x + p.w]).filter((p) => !s.some((m) => p > m.x - 40 && p < m.x + m.w + 40)), f = [
    ...new Set(
      Array.from({ length: 12 }, (p, m) => 250 + m * 240).filter((p) => !s.some((m) => p > m.x - 20 && p < m.x + m.w + 20)).map((p) => u.reduce((m, w) => Math.abs(w - p) < Math.abs(m - p) ? w : m, u[0]))
    )
  ], h = s4.map((p) => {
    const m = r.find((w) => w.fav && p > w.x - 60 && p < w.x + w.w);
    return m ? m.x + m.w + 10 : p;
  }), d = (p, m) => /* @__PURE__ */ i.jsx("linearGradient", { id: p, x1: "0", y1: "0", x2: "1", y2: "0", children: l.map((w, S) => {
    const [j, C] = m(w);
    return /* @__PURE__ */ i.jsx("stop", { offset: (w.x + rs / 2) / le, stopColor: j, stopOpacity: C }, S);
  }) }), y = t <= 2 || t === 11 ? null : t <= 4 ? ["#9cc76a", "#f2c6d4"] : t <= 7 ? ["#4e8a3a", "#6aa548"] : t <= 9 ? ["#d98a2a", "#c4522a"] : ["#b8742a", "#8a5a2a"], g = e.hours.reduce((p, m) => m.sunAlt > p.sunAlt ? m : p), k = e.hours.filter((p) => Pr(p.sunAlt) < 0.15 && p.moonAlt > 8), b = k.length ? k.reduce((p, m) => m.moonAlt > p.moonAlt ? m : p) : null;
  return /* @__PURE__ */ i.jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: `0 0 ${le} ${be}`, preserveAspectRatio: "none", children: [
    /* @__PURE__ */ i.jsxs("defs", { children: [
      d("skyTop", (p) => [ss(yc(p.alt, p.cloud, p.precip)[0]), 1]),
      d("skyLow", (p) => [ss(yc(p.alt, p.cloud, p.precip)[1]), 1]),
      d("night", (p) => ["#0a1030", (1 - p.L) * 0.55]),
      d("dim", (p) => ["#2a3040", p.L > 0.2 && (p.cloud > 60 || p.precip > 0.2) ? Math.min(0.28, (p.cloud - 60) / 160 + p.precip * 0.05) : 0]),
      d("wet", (p) => ["#1a2230", p.wet * 0.35]),
      d("frost", (p) => ["#dfeefa", p.frost]),
      d("snow", (p) => ["#f4f7fb", p.snow > 0.05 ? 0.5 + p.snow * 0.5 : 0]),
      d("fog", (p) => ["#d8dde2", p.fog * 0.42]),
      d("haze", (p) => ["#b89a62", Ar((p.aqi - 50) / 200) * 0.5]),
      d("glare", (p) => ["#fff4c4", Ar((p.uv - 5) / 6) * 0.35 * p.L]),
      /* @__PURE__ */ i.jsxs("linearGradient", { id: "fadeDown", x1: "0", y1: "0", x2: "0", y2: "1", children: [
        /* @__PURE__ */ i.jsx("stop", { offset: "0.15", stopColor: "#000" }),
        /* @__PURE__ */ i.jsx("stop", { offset: "1", stopColor: "#fff" })
      ] }),
      /* @__PURE__ */ i.jsxs("g", { id: "fgArt", children: [
        e2(r, s).map((p, m) => /* @__PURE__ */ i.jsx(x4, { x: p, leaves: y, seed: m }, `t${m}`)),
        f.map((p) => /* @__PURE__ */ i.jsxs("g", { children: [
          /* @__PURE__ */ i.jsx("rect", { x: p - 3, y: ns, width: 6, height: I + 14 - ns, fill: "#2c3036" }),
          /* @__PURE__ */ i.jsx("path", { d: `M${p},${ns + 5} q24,-10 40,4`, stroke: "#2c3036", strokeWidth: 5, fill: "none" }),
          /* @__PURE__ */ i.jsx("rect", { x: p + 30, y: ns + 6, width: 22, height: 9, rx: 3, fill: "#3a3f46" })
        ] }, `l${p}`)),
        s.filter(t2).map((p) => /* @__PURE__ */ i.jsx(k4, { x: p.x - 14 }, `s${p.street}`))
      ] }),
      /* @__PURE__ */ i.jsx("filter", { id: "whiten", x: "0", y: "0", width: "1", height: "1", children: /* @__PURE__ */ i.jsx("feColorMatrix", { type: "matrix", values: "0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0" }) }),
      /* @__PURE__ */ i.jsx("mask", { id: "fgMask", maskUnits: "userSpaceOnUse", x: 0, y: 0, width: le, height: be, children: /* @__PURE__ */ i.jsx("use", { href: "#fgArt", filter: "url(#whiten)" }) }),
      /* @__PURE__ */ i.jsx("mask", { id: "toHorizon", children: /* @__PURE__ */ i.jsx("rect", { x: 0, y: 0, width: le, height: Tt, fill: "url(#fadeDown)" }) }),
      /* @__PURE__ */ i.jsxs("radialGradient", { id: "glow", children: [
        /* @__PURE__ */ i.jsx("stop", { offset: "0", stopColor: "#ffd88a", stopOpacity: 0.55 }),
        /* @__PURE__ */ i.jsx("stop", { offset: "1", stopColor: "#ffd88a", stopOpacity: 0 })
      ] }),
      /* @__PURE__ */ i.jsxs("radialGradient", { id: "sunglow", children: [
        /* @__PURE__ */ i.jsx("stop", { offset: "0", stopColor: "#fff6c8", stopOpacity: 0.7 }),
        /* @__PURE__ */ i.jsx("stop", { offset: "1", stopColor: "#fff6c8", stopOpacity: 0 })
      ] })
    ] }),
    /* @__PURE__ */ i.jsx("rect", { x: 0, y: 0, width: le, height: Tt, fill: "url(#skyTop)" }),
    /* @__PURE__ */ i.jsx("rect", { x: 0, y: 0, width: le, height: Tt, fill: "url(#skyLow)", mask: "url(#toHorizon)" }),
    Array.from({ length: 260 }, (p, m) => {
      const w = o() * le, S = o() * 420, j = c(w), C = (1 - j.L * 3) * (1 - j.cloud / 100);
      return C > 0.08 ? /* @__PURE__ */ i.jsx("rect", { x: w, y: S, width: 2.5, height: 2.5, fill: "#fff", opacity: Math.min(0.9, C * (0.4 + o() * 0.6)) }, m) : null;
    }),
    g.sunAlt > 2 && /* @__PURE__ */ i.jsxs("g", { opacity: 1 - g.cloud / 100 * 0.92, children: [
      /* @__PURE__ */ i.jsx("circle", { cx: Nr(g.hour * 60 + 30), cy: 560 - g.sunAlt * 8, r: 90, fill: "url(#sunglow)" }),
      /* @__PURE__ */ i.jsx("circle", { cx: Nr(g.hour * 60 + 30), cy: 560 - g.sunAlt * 8, r: 34, fill: "#fff1b0" })
    ] }),
    b && e.moonLit > 0.04 && /* @__PURE__ */ i.jsxs("g", { opacity: 1 - b.cloud / 100 * 0.9, children: [
      /* @__PURE__ */ i.jsx("circle", { cx: Nr(b.hour * 60 + 30), cy: 480 - b.moonAlt * 5, r: 24, fill: "#e8e6dc" }),
      e.moonLit < 0.97 && /* @__PURE__ */ i.jsx(
        "circle",
        {
          cx: Nr(b.hour * 60 + 30) + (e.waxing ? -1 : 1) * 48 * e.moonLit,
          cy: 480 - b.moonAlt * 5,
          r: 24,
          fill: ss(yc(b.sunAlt, 0, 0)[0]),
          opacity: 0.92
        }
      )
    ] }),
    e.hours.map((p) => {
      const m = Math.round(p.cloud / 100 * 4), w = Pr(p.sunAlt), S = p.sky === "rain" || p.sky === "storm" || p.sky === "snow" ? 0.35 : p.sky === "drizzle" ? 0.2 : 0, j = Dr(Dr(ht("#2a2f3a"), ht("#f4f6f8"), w), ht("#5a606a"), S * Math.max(0.4, w));
      return Array.from({ length: m }, (C, F) => {
        const _ = Nr(p.hour * 60) + o() * t4, V = 90 + o() * 260, z = 0.7 + o() * 0.7;
        return /* @__PURE__ */ i.jsxs("g", { opacity: 0.55 + p.cloud / 100 * 0.4, children: [
          /* @__PURE__ */ i.jsx("ellipse", { cx: _, cy: V, rx: 70 * z, ry: 24 * z, fill: ss(j) }),
          /* @__PURE__ */ i.jsx("ellipse", { cx: _ - 30 * z, cy: V - 14 * z, rx: 36 * z, ry: 24 * z, fill: ss(j) }),
          /* @__PURE__ */ i.jsx("ellipse", { cx: _ + 22 * z, cy: V - 20 * z, rx: 42 * z, ry: 30 * z, fill: ss(Dr(j, [255, 255, 255], 0.12 * w)) })
        ] }, `c${p.hour}-${F}`);
      });
    }),
    /* @__PURE__ */ i.jsx(o4, {}),
    s.map((p) => /* @__PURE__ */ i.jsx("rect", { x: p.x, y: I - 120, width: p.w, height: 120, fill: "#56606a", opacity: 0.6 }, p.street)),
    n && /* @__PURE__ */ i.jsx(P3, {}),
    r.map((p) => /* @__PURE__ */ i.jsx(g4, { b: p }, p.x)),
    n && /* @__PURE__ */ i.jsx(C3, { buildings: r, closed: a }),
    /* @__PURE__ */ i.jsx("rect", { x: 0, y: I, width: le, height: Tt - I, fill: "#a9a59c" }),
    Array.from({ length: le / 64 }, (p, m) => /* @__PURE__ */ i.jsx("rect", { x: m * 64, y: I, width: 2, height: Tt - I, fill: "#8e8a82" }, `j${m}`)),
    s.map((p) => /* @__PURE__ */ i.jsxs("g", { children: [
      /* @__PURE__ */ i.jsx("rect", { x: p.x, y: I, width: p.w, height: Tt - I, fill: "#4a4c50" }),
      Array.from({ length: Math.floor(p.w / 22) }, (m, w) => /* @__PURE__ */ i.jsx("rect", { x: p.x + 6 + w * 22, y: I + 8, width: 11, height: Tt - I - 16, fill: "#e8e6de", opacity: 0.85 }, w))
    ] }, `x${p.street}`)),
    /* @__PURE__ */ i.jsx("rect", { x: 0, y: Tt, width: le, height: 12, fill: "#c4c0b6" }),
    /* @__PURE__ */ i.jsx("rect", { x: 0, y: Tt + 12, width: le, height: be - Tt - 12, fill: "#3a3c40" }),
    Array.from({ length: le / 120 }, (p, m) => /* @__PURE__ */ i.jsx("rect", { x: m * 120 + 20, y: 866, width: 60, height: 6, fill: "#e8d36a", opacity: 0.8 }, `d${m}`)),
    /* @__PURE__ */ i.jsx(h4, { buildings: r }),
    h.map((p) => /* @__PURE__ */ i.jsx(l4, { x: p }, `b${p}`)),
    /* @__PURE__ */ i.jsx(u4, { x: i4 }),
    /* @__PURE__ */ i.jsx(d4, { x: co }),
    /* @__PURE__ */ i.jsx(f4, { x: a4 }),
    n && /* @__PURE__ */ i.jsx(_3, { corners: s }),
    /* @__PURE__ */ i.jsx("rect", { x: 0, y: 0, width: le, height: I, fill: "url(#glare)" }),
    /* @__PURE__ */ i.jsx("rect", { x: 0, y: 0, width: le, height: be, fill: "url(#night)" }),
    /* @__PURE__ */ i.jsx("rect", { x: 0, y: 0, width: le, height: be, fill: "url(#dim)" }),
    (() => {
      const p = c(Rt);
      return p.L > 0.5 ? null : /* @__PURE__ */ i.jsxs("g", { opacity: 1 - p.L * 2, children: [
        /* @__PURE__ */ i.jsx("circle", { cx: Rt, cy: 98, r: 4, fill: "#ff4030" }),
        /* @__PURE__ */ i.jsx("circle", { cx: Rt, cy: 98, r: 14, fill: "#ff4030", opacity: 0.25 }),
        /* @__PURE__ */ i.jsx("rect", { x: Rt - 20, y: 336, width: 40, height: 4, fill: "#d8a8ff", opacity: 0.7 })
      ] });
    })(),
    (() => {
      const p = h.find((m) => c(m).L < 0.25);
      return p === void 0 ? null : /* @__PURE__ */ i.jsx(c4, { x: p });
    })(),
    r.map((p) => /* @__PURE__ */ i.jsx(y4, { b: p, at: c, closed: a.has(p.x) }, `w${p.x}`)),
    /* @__PURE__ */ i.jsx("use", { href: "#fgArt" }),
    /* @__PURE__ */ i.jsx("rect", { x: 0, y: 0, width: le, height: be, fill: "url(#night)", mask: "url(#fgMask)" }),
    /* @__PURE__ */ i.jsx("rect", { x: 0, y: 0, width: le, height: be, fill: "url(#dim)", mask: "url(#fgMask)" }),
    f.map((p, m) => {
      const w = c(p + 40);
      return w.L > 0.45 || n && m % 3 !== 0 ? null : /* @__PURE__ */ i.jsxs("g", { opacity: 1 - w.L * 2, children: [
        /* @__PURE__ */ i.jsx("ellipse", { cx: p + 41, cy: I + 40, rx: 110, ry: 34, fill: "url(#glow)" }),
        /* @__PURE__ */ i.jsx("circle", { cx: p + 41, cy: ns + 20, r: 46, fill: "url(#glow)" }),
        /* @__PURE__ */ i.jsx("rect", { x: p + 32, y: ns + 14, width: 18, height: 4, fill: "#ffe7a8" })
      ] }, `g${p}`);
    }),
    n && /* @__PURE__ */ i.jsx(D3, { darkAt: (p) => 1 - c(p).L }),
    /* @__PURE__ */ i.jsx("rect", { x: 0, y: I, width: le, height: be - I, fill: "url(#wet)" }),
    /* @__PURE__ */ i.jsx("rect", { x: 0, y: I, width: le, height: Tt + 12 - I, fill: "url(#frost)" }),
    /* @__PURE__ */ i.jsx("rect", { x: 0, y: I - 2, width: le, height: Tt + 12 - I, fill: "url(#snow)" }),
    l.map((p, m) => p.snow > 0.3 ? /* @__PURE__ */ i.jsx("rect", { x: p.x, y: Tt + 4, width: rs, height: 14 * p.snow, rx: 4, fill: "#eef2f8" }, `sb${m}`) : null),
    Array.from({ length: 30 }, (p, m) => {
      const w = 40 + m * 97 + m % 3 * 13, S = c(w);
      return S.wet < 0.3 ? null : /* @__PURE__ */ i.jsx("ellipse", { cx: w, cy: I + 60 + m % 4 * 9, rx: 34, ry: 5, fill: S.L > 0.4 ? "#cfe0ef" : "#ffd88a", opacity: 0.35 * S.wet }, `pd${m}`);
    }),
    r.map((p) => {
      const m = c(p.x + p.w / 2);
      return m.snow < 0.1 ? null : /* @__PURE__ */ i.jsxs("g", { opacity: 0.6 + m.snow * 0.4, children: [
        /* @__PURE__ */ i.jsx("rect", { x: p.x - 4, y: I - p.h - 8, width: p.w + 8, height: 10, rx: 4, fill: "#f4f7fb" }),
        p.awning && /* @__PURE__ */ i.jsx("rect", { x: p.x + 6, y: I - 157, width: p.w - 12, height: 6, rx: 3, fill: "#f4f7fb" })
      ] }, `sr${p.x}`);
    }),
    /* @__PURE__ */ i.jsx("rect", { x: 0, y: 0, width: le, height: be, fill: "url(#fog)" }),
    /* @__PURE__ */ i.jsx("rect", { x: 0, y: 0, width: le, height: be, fill: "url(#haze)" })
  ] });
}
function m4({ b: e }) {
  const t = I - e.h, n = I - 150, r = Math.max(3, Math.round((e.w - 16) / 34)), s = (e.w - 16) / r;
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsx("rect", { x: e.x, y: t, width: e.w, height: e.h, fill: "#b0643c" }),
    Array.from({ length: Math.floor((n - t) / 9) }, (a, o) => /* @__PURE__ */ i.jsx("rect", { x: e.x, y: t + 8 + o * 9, width: e.w, height: 1.5, fill: "#8a4a2a", opacity: 0.55 }, o)),
    /* @__PURE__ */ i.jsx("rect", { x: e.x - 3, y: t - 6, width: e.w + 6, height: 10, fill: "#2e2e30" }),
    /* @__PURE__ */ i.jsx("rect", { x: e.x + 8, y: n, width: e.w - 16, height: 124, fill: "#2a3440" }),
    /* @__PURE__ */ i.jsx("rect", { x: e.x + 8, y: n, width: e.w - 16, height: 124, fill: "#a9c4d4", opacity: 0.3 }),
    Array.from({ length: r }, (a, o) => {
      const l = e.x + 8 + s * (o + 0.5);
      return /* @__PURE__ */ i.jsxs("g", { children: [
        /* @__PURE__ */ i.jsx("rect", { x: l - 12, y: I - 64, width: 24, height: 8, fill: "#5a5a60" }),
        /* @__PURE__ */ i.jsx("rect", { x: l - 16, y: I - 78, width: 6, height: 52, fill: "#3a3a40" }),
        /* @__PURE__ */ i.jsx("line", { x1: l, y1: n, x2: l, y2: n + 22, stroke: "#2a2a2a", strokeWidth: 1.5 }),
        /* @__PURE__ */ i.jsx("path", { d: `M${l - 9},${n + 32} Q${l},${n + 18} ${l + 9},${n + 32} Z`, fill: "#c8302a" }),
        /* @__PURE__ */ i.jsx("rect", { x: l - 9, y: n + 30, width: 18, height: 3, fill: "#f4efe2" })
      ] }, o);
    }),
    Array.from({ length: r + 1 }, (a, o) => /* @__PURE__ */ i.jsx("rect", { x: e.x + 6 + s * o, y: n, width: 4, height: 124, fill: "#1e1e22" }, `m${o}`)),
    /* @__PURE__ */ i.jsx("rect", { x: e.x + 6, y: n - 3, width: e.w - 12, height: 5, fill: "#1e1e22" }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e.x + 20},${I - 30} L${e.x + 56},${n + 6} L${e.x + 66},${n + 6} L${e.x + 30},${I - 30} Z`, fill: "#fff", opacity: 0.16 }),
    /* @__PURE__ */ i.jsx("rect", { x: e.x, y: I - 26, width: e.w, height: 26, fill: "#8a3a2a" }),
    Array.from(
      { length: 3 },
      (a, o) => Array.from({ length: Math.ceil(e.w / 22) }, (l, c) => /* @__PURE__ */ i.jsx("rect", { x: e.x + c * 22 + o % 2 * 11, y: I - 26 + o * 9, width: 20, height: 1.2, fill: "#c2a08a", opacity: 0.5 }, `${o}-${c}`))
    ),
    /* @__PURE__ */ i.jsx("rect", { x: e.x + 18, y: t + 30, width: e.w - 36, height: 52, fill: "#f7f6f2", stroke: "#151515", strokeWidth: 4 })
  ] });
}
function g4({ b: e }) {
  const t = De(e.seed), n = I - e.h;
  if (e.fav === "burgershack") return /* @__PURE__ */ i.jsx(m4, { b: e });
  if (e.station)
    return /* @__PURE__ */ i.jsxs("g", { children: [
      /* @__PURE__ */ i.jsx("rect", { x: e.x, y: n, width: e.w, height: e.h, fill: "#8fa3ad" }),
      /* @__PURE__ */ i.jsx("rect", { x: e.x, y: n, width: e.w, height: 18, fill: "#2b2f36" }),
      /* @__PURE__ */ i.jsx("rect", { x: e.x + 10, y: n + 30, width: e.w - 20, height: e.h - 30, fill: "#5d7380" }),
      Array.from({ length: Math.floor((e.w - 20) / 30) }, (o, l) => /* @__PURE__ */ i.jsx("rect", { x: e.x + 10 + l * 30, y: n + 30, width: 3, height: e.h - 30, fill: "#2b2f36" }, l)),
      /* @__PURE__ */ i.jsx("rect", { x: e.x + 14, y: n - 34, width: e.w - 28, height: 26, fill: "#1e2125" }),
      /* @__PURE__ */ i.jsx("rect", { x: e.x + 14, y: n - 8, width: e.w - 28, height: 4, fill: "#da251d" })
    ] });
  const r = Math.max(1, Math.floor((e.h - 195) / 74)), s = Math.max(2, Math.floor((e.w - 24) / 44)), a = (e.w - 24) / s;
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsx("rect", { x: e.x, y: n, width: e.w, height: e.h, fill: e.facade }),
    /* @__PURE__ */ i.jsx("rect", { x: e.x - 3, y: n, width: e.w + 6, height: 12, fill: "#3a2e28", opacity: 0.55 }),
    /* @__PURE__ */ i.jsx("rect", { x: e.x, y: n + 12, width: e.w, height: 4, fill: "#000", opacity: 0.15 }),
    Array.from(
      { length: r },
      (o, l) => Array.from({ length: s }, (c, u) => {
        const f = e.x + 12 + u * a + (a - 24) / 2, h = n + 34 + l * 74;
        return /* @__PURE__ */ i.jsxs("g", { children: [
          /* @__PURE__ */ i.jsx("rect", { x: f - 3, y: h - 3, width: 30, height: 50, fill: "#000", opacity: 0.18 }),
          /* @__PURE__ */ i.jsx("rect", { x: f, y: h, width: 24, height: 44, fill: "#3a4654" }),
          /* @__PURE__ */ i.jsx("rect", { x: f, y: h, width: 24, height: 44, fill: "#9fb6c6", opacity: 0.25 + t() * 0.2 }),
          /* @__PURE__ */ i.jsx("rect", { x: f + 11, y: h, width: 2, height: 44, fill: e.facade, opacity: 0.8 })
        ] }, `${l}-${u}`);
      })
    ),
    /* @__PURE__ */ i.jsx("rect", { x: e.x + 6, y: I - 192, width: e.w - 12, height: 38, fill: e.sign }),
    /* @__PURE__ */ i.jsx("rect", { x: e.x + 6, y: I - 192, width: e.w - 12, height: 3, fill: "#000", opacity: 0.2 }),
    e.awning && /* @__PURE__ */ i.jsxs("g", { children: [
      Array.from({ length: Math.floor((e.w - 12) / 16) }, (o, l) => /* @__PURE__ */ i.jsx("rect", { x: e.x + 6 + l * 16, y: I - 154, width: 16, height: 22, fill: l % 2 ? e.awning[1] : e.awning[0] }, l)),
      /* @__PURE__ */ i.jsx("rect", { x: e.x + 6, y: I - 132, width: e.w - 12, height: 4, fill: "#000", opacity: 0.25 })
    ] }),
    /* @__PURE__ */ i.jsx("rect", { x: e.x + 12, y: I - 126, width: e.w - 58, height: 112, fill: "#2a3440" }),
    /* @__PURE__ */ i.jsx("rect", { x: e.x + 12, y: I - 126, width: e.w - 58, height: 112, fill: "#a9c4d4", opacity: 0.35 }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e.x + 22},${I - 20} L${e.x + 60},${I - 120} L${e.x + 70},${I - 120} L${e.x + 32},${I - 20} Z`, fill: "#fff", opacity: 0.18 }),
    e.fav === "gouter" ? [0, 1].map(
      (o) => Array.from({ length: Math.floor((e.w - 70) / 18) }, (l, c) => /* @__PURE__ */ i.jsx("ellipse", { cx: e.x + 24 + c * 18, cy: I - 70 + o * 30, rx: 7, ry: 4.5, fill: ["#d9a05a", "#b8743a", "#f2d7a0", "#e3a0b0"][(c + o) % 4] }, `${o}-${c}`))
    ) : e.fav ? Array.from({ length: Math.floor((e.w - 70) / 14) }, (o, l) => /* @__PURE__ */ i.jsx("circle", { cx: e.x + 22 + l * 14, cy: I - 40 - l % 2 * 8, r: 6, fill: e.fav === "ambrosia" ? ["#4e8a3a", "#6aa548", "#8a5a2a"][l % 3] : ["#c8302a", "#f0a030", "#6aa548", "#e8c62a"][l % 4] }, l)) : Array.from({ length: 4 }, (o, l) => /* @__PURE__ */ i.jsx("rect", { x: e.x + 20 + l * ((e.w - 74) / 4), y: I - 48 - t() * 26, width: (e.w - 74) / 4 - 8, height: 34, fill: ["#c4522a", "#e2b84a", "#5a8a6a", "#7a5aa8"][(e.seed + l) % 4], opacity: 0.5 }, l)),
    /* @__PURE__ */ i.jsx("rect", { x: e.x + e.w - 40, y: I - 136, width: 30, height: 136, fill: "#3a2a22" }),
    /* @__PURE__ */ i.jsx("rect", { x: e.x + e.w - 36, y: I - 128, width: 22, height: 64, fill: "#a9c4d4", opacity: 0.35 }),
    /* @__PURE__ */ i.jsx("rect", { x: e.x + 12, y: I - 14, width: e.w - 58, height: 14, fill: e.facade })
  ] });
}
function y4({ b: e, at: t, closed: n = !1 }) {
  const r = De(e.seed + 1), s = t(e.x + e.w / 2), a = 1 - s.L, o = s.m / 60, l = o >= 7 && o < 22, c = I - e.h, u = [];
  if (e.station)
    return a > 0.25 && u.push(/* @__PURE__ */ i.jsx("rect", { x: e.x + 10, y: c + 30, width: e.w - 20, height: e.h - 30, fill: "#ffe7a8", opacity: 0.55 * a }, "st")), /* @__PURE__ */ i.jsx("g", { children: u });
  if (e.fav === "burgershack")
    return a > 0.25 && (o >= 10 || o < 1) && (u.push(/* @__PURE__ */ i.jsx("rect", { x: e.x + 8, y: I - 150, width: e.w - 16, height: 124, fill: "#ffd28a", opacity: 0.6 * a }, "bg")), u.push(/* @__PURE__ */ i.jsx("rect", { x: e.x + 18, y: c + 30, width: e.w - 36, height: 52, fill: "#fffbe8", opacity: 0.35 * a }, "bs"))), /* @__PURE__ */ i.jsx("g", { children: u });
  a > 0.25 && l && !n && (u.push(/* @__PURE__ */ i.jsx("rect", { x: e.x + 12, y: I - 126, width: e.w - 58, height: 112, fill: "#ffd88a", opacity: 0.75 * a }, "sf")), u.push(/* @__PURE__ */ i.jsx("rect", { x: e.x + 6, y: I - 192, width: e.w - 12, height: 38, fill: "#ffe7a8", opacity: 0.2 * a }, "sg")));
  const f = Math.max(1, Math.floor((e.h - 195) / 74)), h = Math.max(2, Math.floor((e.w - 24) / 44)), d = (e.w - 24) / h;
  for (let y = 0; y < f; y++)
    for (let g = 0; g < h; g++) {
      const k = e.x + 12 + g * d + (d - 24) / 2, b = c + 34 + y * 74, p = r() < (o >= 1 && o < 6 ? 0.12 : 0.55) * (n ? 0.15 : 1);
      a > 0.3 && p && u.push(/* @__PURE__ */ i.jsx("rect", { x: k, y: b, width: 24, height: 44, fill: "#ffcf7a", opacity: 0.85 * a }, `${y}-${g}`)), s.frost > 0 && u.push(/* @__PURE__ */ i.jsx("path", { d: `M${k},${b + 44} l0,-14 q6,8 14,14 Z M${k + 24},${b} l0,12 q-6,-6 -12,-12 Z`, fill: "#f2f8ff", opacity: s.frost }, `f${y}-${g}`));
    }
  return /* @__PURE__ */ i.jsx("g", { children: u });
}
function x4({ x: e, leaves: t, seed: n }) {
  const r = De(n + 50);
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsx("rect", { x: e - 16, y: I + 4, width: 32, height: 10, fill: "#5a4a3a" }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e - 4},${I + 6} L${e - 3},${I - 150} L${e + 3},${I - 150} L${e + 4},${I + 6} Z`, fill: "#4a3628" }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e},${I - 120} L${e - 40},${I - 190} M${e},${I - 140} L${e + 36},${I - 200} M${e},${I - 150} L${e - 6},${I - 230}`, stroke: "#4a3628", strokeWidth: 5 }),
    t && Array.from({ length: 9 }, (s, a) => /* @__PURE__ */ i.jsx("circle", { cx: e + (r() - 0.5) * 120, cy: I - 200 + (r() - 0.5) * 80, r: 26 + r() * 18, fill: t[a % 2], opacity: 0.92 }, a))
  ] });
}
function k4({ x: e }) {
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsx("rect", { x: e - 3, y: I - 300, width: 6, height: 310, fill: "#55595f" }),
    n2.map((t) => /* @__PURE__ */ i.jsx("rect", { x: e - t.w / 2, y: t.y, width: t.w, height: 32, rx: 3, fill: "#1d4f91", stroke: "#f4f4f4", strokeWidth: 2 }, t.text))
  ] });
}
function e2(e, t) {
  return Array.from({ length: 12 }, (n, r) => 130 + r * 240).filter(
    (n) => !t.some((r) => n > r.x - 30 && n < r.x + r.w + 30) && !e.some((r) => (r.fav || r.station || r4.has(r.shop ?? "")) && n > r.x - 50 && n < r.x + r.w + 50)
  );
}
const w4 = (e) => !(e <= 2 || e === 11), t2 = (e) => e.street === "EGLINTON AVE E", n2 = [{ text: "EGLINTON AVE", y: I - 300, w: 172 }];
function v4({ month: e, rundown: t = !1 }) {
  const { buildings: n, corners: r } = Xg(), s = t ? Hg(n) : /* @__PURE__ */ new Set(), a = w4(e) ? e2(n, r) : [], o = "Arial, Helvetica, sans-serif", l = (c, u, f, h = 0.62) => c.length * u * h > f ? { textLength: f, lengthAdjust: "spacingAndGlyphs" } : {};
  return /* @__PURE__ */ i.jsxs("svg", { className: "street-labels", viewBox: `0 0 ${le} ${be}`, preserveAspectRatio: "none", "aria-hidden": !0, children: [
    n.map((c) => {
      if (c.fav === "burgershack") {
        const d = I - c.h, y = d + 58, g = c.x + c.w / 2, k = (c.w - 36) / 2 - 30, b = (p, m, w) => /* @__PURE__ */ i.jsx("text", { x: m, y: y + 11, textAnchor: w, fill: "#151515", fontFamily: "Impact, 'Arial Black', sans-serif", fontSize: 30, letterSpacing: 0.5, ...l(p, 30, k, 0.5), children: p });
        return /* @__PURE__ */ i.jsxs("g", { children: [
          /* @__PURE__ */ i.jsx("text", { x: c.x + 24, y: d + 41, fill: "#151515", fontFamily: o, fontWeight: 700, fontSize: 9, children: "THE" }),
          b("BURGER", g - 22, "end"),
          b("SHACK", g + 22, "start"),
          /* @__PURE__ */ i.jsx("path", { d: `M${g - 18},${y + 2} A18,18 0 0 1 ${g + 18},${y + 2} Z`, fill: "#f2d23a" }),
          Array.from({ length: 7 }, (p, m) => {
            const w = Math.PI * (1 + (m + 0.5) / 7);
            return /* @__PURE__ */ i.jsx("line", { x1: g + Math.cos(w) * 10, y1: y + 2 + Math.sin(w) * 10, x2: g + Math.cos(w) * 20, y2: y + 2 + Math.sin(w) * 20, stroke: "#e8a82a", strokeWidth: 2 }, m);
          }),
          /* @__PURE__ */ i.jsx("ellipse", { cx: g, cy: y - 2, rx: 14, ry: 7, fill: "#f08a9a" }),
          /* @__PURE__ */ i.jsx("path", { d: `M${g - 13},${y + 4} Q${g},${y - 6} ${g + 13},${y + 4} Z`, fill: "#d8963a" }),
          /* @__PURE__ */ i.jsx("rect", { x: g - 13, y: y + 4, width: 26, height: 3, fill: "#5aa040" }),
          /* @__PURE__ */ i.jsx("rect", { x: g - 13, y: y + 7, width: 26, height: 5, rx: 2, fill: "#4a2a1a" }),
          /* @__PURE__ */ i.jsx("rect", { x: g - 13, y: y + 12, width: 26, height: 5, rx: 2, fill: "#d8963a" }),
          /* @__PURE__ */ i.jsx("rect", { x: c.x + 24, y: I - 120, width: 38, height: 16, rx: 4, fill: "#1a0a0a", stroke: "#ff3a2a", strokeWidth: 1.5 }),
          /* @__PURE__ */ i.jsx("text", { x: c.x + 43, y: I - 108, textAnchor: "middle", fill: "#ff5a3a", fontFamily: o, fontWeight: 700, fontSize: 11, children: "OPEN" })
        ] }, c.x);
      }
      if (c.station)
        return /* @__PURE__ */ i.jsx("text", { x: c.x + c.w / 2, y: I - c.h - 13, textAnchor: "middle", fill: "#fff", fontFamily: o, fontWeight: 700, fontSize: 19, ...l("EGLINTON STATION", 19, c.w - 36), children: "EGLINTON STATION" }, c.x);
      if (s.has(c.x))
        return /* @__PURE__ */ i.jsxs("g", { children: [
          /* @__PURE__ */ i.jsx("rect", { x: c.x + c.w / 2 - 54, y: I - 186, width: 108, height: 26, fill: "#f2efe6" }),
          /* @__PURE__ */ i.jsx("text", { x: c.x + c.w / 2, y: I - 167, textAnchor: "middle", fill: "#c0302a", fontFamily: o, fontWeight: 700, fontSize: 15, letterSpacing: 1, children: "FOR LEASE" })
        ] }, c.x);
      const u = c.fav === "gouter", f = u ? 30 : 25, h = Math.min(c.w - 30, (c.shop ?? "").length * f * 0.68) / 2;
      return a.some((d) => Math.abs(d - (c.x + c.w / 2)) < h + 40) ? null : /* @__PURE__ */ i.jsxs("g", { children: [
        /* @__PURE__ */ i.jsx(
          "text",
          {
            x: c.x + c.w / 2,
            y: I - 163,
            textAnchor: "middle",
            fill: u ? "#f8e6dc" : "#f6f1e4",
            fontFamily: u ? "Georgia, serif" : c.fav ? o : "Georgia, serif",
            fontStyle: u ? "italic" : void 0,
            fontWeight: 700,
            fontSize: f,
            letterSpacing: u ? 0 : 1,
            ...l(c.shop ?? "", f, c.w - 30, u ? 0.55 : 0.68),
            children: c.shop
          }
        ),
        c.fav === "ambrosia" && /* @__PURE__ */ i.jsx("text", { x: c.x + 12 + (c.w - 58) / 2, y: I - 108, textAnchor: "middle", fill: "#f4efe2", fontFamily: o, fontWeight: 700, fontSize: 14, letterSpacing: 2, opacity: 0.92, children: "NATURAL FOODS" })
      ] }, c.x);
    }),
    r.filter(t2).map(
      (c) => n2.map((u) => /* @__PURE__ */ i.jsx("text", { x: c.x - 14, y: u.y + 23, textAnchor: "middle", fill: "#fff", fontFamily: o, fontWeight: 700, fontSize: 19, ...l(u.text, 19, u.w - 12, 0.66), children: u.text }, c.street + u.text))
    ),
    /* @__PURE__ */ i.jsx("text", { x: co, y: I - 161, textAnchor: "middle", fill: "#fff", fontFamily: o, fontWeight: 700, fontSize: 13, children: "TTC" }),
    /* @__PURE__ */ i.jsx("text", { x: co, y: I - 136, textAnchor: "middle", fill: "#da251d", fontFamily: o, fontWeight: 700, fontSize: 19, children: "32" }),
    /* @__PURE__ */ i.jsx("text", { x: co, y: I - 123, textAnchor: "middle", fill: "#222", fontFamily: o, fontWeight: 700, fontSize: 7.5, children: "EGLINTON" })
  ] });
}
const Kp = 2, ji = 64, Oe = 124;
function Hp({ frame: e, coat: t, legs: n, skin: r }) {
  const s = [-5, 2, 6, -1][e], a = [0, 1, 0, -1][e], o = e % 2 ? 2 : 0;
  return /* @__PURE__ */ i.jsx("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: `0 0 ${ji} ${Oe}`, children: /* @__PURE__ */ i.jsxs("g", { transform: `rotate(${s} 30 ${Oe})`, children: [
    /* @__PURE__ */ i.jsx("path", { d: `M28,${78 + o} L${22 - a * 8},${Oe - 4}`, stroke: n, strokeWidth: 10, strokeLinecap: "round" }),
    /* @__PURE__ */ i.jsx("path", { d: `M32,${78 + o} L${38 + a * 8},${Oe - 4}`, stroke: n, strokeWidth: 10, strokeLinecap: "round" }),
    /* @__PURE__ */ i.jsx("rect", { x: 16 - a * 8, y: Oe - 8, width: 14, height: 7, rx: 3, fill: "#1a1612" }),
    /* @__PURE__ */ i.jsx("rect", { x: 34 + a * 8, y: Oe - 8, width: 14, height: 7, rx: 3, fill: "#1a1612" }),
    /* @__PURE__ */ i.jsx("path", { d: `M30,${80 + o} Q26,${54 + o} 40,${40 + o}`, stroke: t, strokeWidth: 24, fill: "none", strokeLinecap: "round" }),
    /* @__PURE__ */ i.jsx("path", { d: `M40,${46 + o} L${44 + a * 3},${82 + o}`, stroke: t, strokeWidth: 8, strokeLinecap: "round" }),
    /* @__PURE__ */ i.jsx("circle", { cx: 44 + a * 3, cy: 84 + o, r: 4, fill: r }),
    /* @__PURE__ */ i.jsx("circle", { cx: 46, cy: 34 + o, r: 11, fill: t }),
    /* @__PURE__ */ i.jsx("path", { d: `M48,${38 + o} a7,6 0 0 0 9,2`, fill: r })
  ] }) });
}
const r2 = 150;
function j4({ frame: e }) {
  const t = e ? 1 : -1;
  return /* @__PURE__ */ i.jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: `0 0 ${r2} ${Oe}`, children: [
    /* @__PURE__ */ i.jsx("path", { d: `M26,78 L${20 - t * 7},${Oe - 4}`, stroke: "#3a3a2e", strokeWidth: 10, strokeLinecap: "round" }),
    /* @__PURE__ */ i.jsx("path", { d: `M30,78 L${36 + t * 7},${Oe - 4}`, stroke: "#3a3a2e", strokeWidth: 10, strokeLinecap: "round" }),
    /* @__PURE__ */ i.jsx("path", { d: "M28,80 L42,40", stroke: "#6a4a2a", strokeWidth: 22, strokeLinecap: "round" }),
    /* @__PURE__ */ i.jsx("path", { d: "M44,46 L64,62", stroke: "#6a4a2a", strokeWidth: 7, strokeLinecap: "round" }),
    /* @__PURE__ */ i.jsx("circle", { cx: 46, cy: 28, r: 11, fill: "#c89a7a" }),
    /* @__PURE__ */ i.jsx("path", { d: "M35,26 a11,11 0 0 1 22,0 Z", fill: "#2a2a30" }),
    /* @__PURE__ */ i.jsx("path", { d: "M44,34 q6,8 12,0", fill: "#8a8478" }),
    /* @__PURE__ */ i.jsx("path", { d: "M66,62 L72,58 L142,58 L134,98 L80,98 Z", fill: "none", stroke: "#9aa0a8", strokeWidth: 3 }),
    [90, 104, 118].map((n) => /* @__PURE__ */ i.jsx("path", { d: `M${n},58 L${n - 2},98`, stroke: "#9aa0a8", strokeWidth: 1.5 }, n)),
    /* @__PURE__ */ i.jsx("circle", { cx: 86, cy: Oe - 10, r: 6, fill: "#222" }),
    /* @__PURE__ */ i.jsx("circle", { cx: 128, cy: Oe - 10, r: 6, fill: "#222" }),
    /* @__PURE__ */ i.jsx("path", { d: "M80,98 L86,110 M134,98 L128,110", stroke: "#9aa0a8", strokeWidth: 3 }),
    /* @__PURE__ */ i.jsx("ellipse", { cx: 94, cy: 48, rx: 18, ry: 14, fill: "#1a1a1a" }),
    /* @__PURE__ */ i.jsx("ellipse", { cx: 120, cy: 46, rx: 20, ry: 16, fill: "#3a6aa8" }),
    /* @__PURE__ */ i.jsx("ellipse", { cx: 106, cy: 30, rx: 24, ry: 10, fill: "#8a3a3a" }),
    /* @__PURE__ */ i.jsx("rect", { x: 124, y: 20, width: 14, height: 22, fill: "#e0d8c0" })
  ] });
}
function $4({ frame: e }) {
  const t = e ? 1 : -1;
  return /* @__PURE__ */ i.jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: `0 0 ${ji} ${Oe}`, children: [
    /* @__PURE__ */ i.jsx("path", { d: `M26,74 L${22 - t * 9},${Oe - 4}`, stroke: "#15171c", strokeWidth: 11, strokeLinecap: "round" }),
    /* @__PURE__ */ i.jsx("path", { d: `M34,74 L${38 + t * 9},${Oe - 4}`, stroke: "#15171c", strokeWidth: 11, strokeLinecap: "round" }),
    /* @__PURE__ */ i.jsx("rect", { x: 14 - t * 9, y: Oe - 9, width: 16, height: 8, rx: 3, fill: "#050505" }),
    /* @__PURE__ */ i.jsx("rect", { x: 30 + t * 9, y: Oe - 9, width: 16, height: 8, rx: 3, fill: "#050505" }),
    /* @__PURE__ */ i.jsx("rect", { x: 18, y: 34, width: 26, height: 44, rx: 6, fill: "#1e2128" }),
    /* @__PURE__ */ i.jsx("rect", { x: 18, y: 56, width: 26, height: 5, fill: "#3a3e48" }),
    /* @__PURE__ */ i.jsx("path", { d: "M22,40 L12,22", stroke: "#1e2128", strokeWidth: 8, strokeLinecap: "round" }),
    /* @__PURE__ */ i.jsx("path", { d: "M12,22 L4,6", stroke: "#0a0a0a", strokeWidth: 4, strokeLinecap: "round" }),
    /* @__PURE__ */ i.jsx("circle", { cx: 32, cy: 24, r: 12, fill: "#22252c" }),
    /* @__PURE__ */ i.jsx("rect", { x: 30, y: 20, width: 15, height: 11, rx: 3, fill: "#8aa0b8", opacity: 0.7 }),
    /* @__PURE__ */ i.jsx("rect", { x: 36, y: 30, width: 22, height: 62, rx: 3, fill: "#c8d8e8", opacity: 0.45, stroke: "#e8f0f8", strokeWidth: 2 }),
    /* @__PURE__ */ i.jsx("rect", { x: 37, y: 44, width: 20, height: 9, fill: "#f4f4f4", opacity: 0.9 }),
    /* @__PURE__ */ i.jsx("path", { d: "M40,47 h14 M40,50 h10", stroke: "#1a2a5a", strokeWidth: 2 })
  ] });
}
const qd = 48, Jn = 64;
function b4({ frame: e }) {
  const t = [
    [0, 0, 0],
    [4, -6, 3],
    [-3, 5, -4]
  ][e];
  return /* @__PURE__ */ i.jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: `0 0 ${qd} ${Jn}`, children: [
    /* @__PURE__ */ i.jsx("path", { d: `M6,${Jn} Q2,${40 + t[0]} 12,${30 + t[1]} Q14,44 18,36 Q20,${10 + t[2]} 26,${4 + t[1]} Q30,${24 + t[0]} 34,30 Q40,${18 + t[2]} 40,${36 + t[1]} Q46,48 42,${Jn} Z`, fill: "#e8501a" }),
    /* @__PURE__ */ i.jsx("path", { d: `M12,${Jn} Q10,${48 + t[1]} 18,42 Q20,${30 + t[0]} 25,${22 + t[2]} Q30,36 32,${40 + t[0]} Q38,46 36,${Jn} Z`, fill: "#ffa030" }),
    /* @__PURE__ */ i.jsx("path", { d: `M18,${Jn} Q18,54 24,${46 + t[2]} Q28,52 30,${Jn} Z`, fill: "#ffe680" })
  ] });
}
const Aa = {
  shufflerA: { n: 4, w: ji, h: Oe, art: (e) => /* @__PURE__ */ i.jsx(Hp, { frame: e, coat: "#4a3a3a", legs: "#2e3240", skin: "#c89a7a" }) },
  shufflerB: { n: 4, w: ji, h: Oe, art: (e) => /* @__PURE__ */ i.jsx(Hp, { frame: e, coat: "#3a4a3a", legs: "#3a3428", skin: "#8a5a3a" }) },
  cart: { n: 2, w: r2, h: Oe, art: (e) => /* @__PURE__ */ i.jsx(j4, { frame: e }) },
  cop: { n: 2, w: ji, h: Oe, art: (e) => /* @__PURE__ */ i.jsx($4, { frame: e }) },
  fire: { n: 3, w: qd, h: Jn, art: (e) => /* @__PURE__ */ i.jsx(b4, { frame: e }) }
}, s2 = 108, Up = (e) => s2 / Oe * e, Gp = [
  { kind: "shufflerA", dir: 1, cross: 95, phase: 0.15, stepMs: 300, depth: 0 },
  { kind: "shufflerB", dir: -1, cross: 120, phase: 0.6, stepMs: 340, depth: 6 },
  { kind: "cart", dir: 1, cross: 75, phase: 0.45, stepMs: 260, depth: 10 }
], Ta = 4, Zp = 7e4, S4 = 16e3, Fa = 58, hn = (e) => `${e / le * 100}%`, Ys = (e) => `${(be - e) / be * 100}%`;
function M4() {
  const [e, t] = E.useState({}), n = E.useRef([]), r = E.useRef([]), s = E.useRef(null), a = E.useRef([]), o = E.useRef(null);
  if (E.useEffect(() => {
    let c = !0;
    return Promise.all(
      Object.keys(Aa).map(async (u) => {
        const f = Aa[u], h = await Promise.all(Array.from({ length: f.n }, (d, y) => _r(f.art(y), { width: Math.round(f.w / Kp), height: Math.round(f.h / Kp), alpha: "binary" })));
        return [u, h];
      })
    ).then((u) => c && t(Object.fromEntries(u))), () => {
      c = !1;
    };
  }, []), E.useEffect(() => {
    var g;
    if (!e.fire) return;
    const c = ((g = window.matchMedia) == null ? void 0 : g.call(window, "(prefers-reduced-motion: reduce)").matches) ?? !1, u = performance.now();
    let f = 0, h = u;
    const d = (k, b) => {
      k && b && k.getAttribute("src") !== b && k.setAttribute("src", b);
    }, y = (k) => {
      f = requestAnimationFrame(y);
      const b = c ? 0 : k - u;
      Gp.forEach((C, F) => {
        const _ = n.current[F], V = e[C.kind];
        if (!_ || !V) return;
        const z = le + 300, B = (C.phase + b / 1e3 / C.cross) % 1, ne = C.dir > 0 ? -150 + B * z : le + 150 - B * z;
        _.style.left = hn(ne), d(_, V[Math.floor(b / C.stepMs) % V.length]);
      });
      const p = e.cop, m = (b + Zp - 2e4) % Zp / S4, w = !c && m <= 1, S = -Ta * Fa - 60 + m * (le + Ta * Fa + 200);
      r.current.forEach((C, F) => {
        !C || !p || (C.style.opacity = w ? "1" : "0", C.style.left = hn(S - F * Fa), d(C, p[(Math.floor(b / 220) + F) % 2]));
      }), s.current && (s.current.style.opacity = w ? "1" : "0", s.current.style.left = hn(S - (Ta - 1) * Fa / 2)), a.current.forEach((C, F) => d(C, e.fire[(Math.floor(b / 130) + F) % 3]));
      const j = o.current;
      if (j && !c && k > h) {
        h = k + 500 + Math.random() * 500;
        const C = lo[Math.floor(Math.random() * lo.length)], F = document.createElement("span");
        F.className = "dys-smoke", F.style.left = hn(C.x + (Math.random() - 0.5) * 16), F.style.bottom = Ys(C.top - 40 * C.size), F.style.setProperty("--dx", `${(Math.random() * 14 - 4).toFixed(1)}px`), F.addEventListener("animationend", () => F.remove()), j.appendChild(F);
      }
    };
    return f = requestAnimationFrame(y), () => cancelAnimationFrame(f);
  }, [e]), !e.fire) return null;
  const l = Aa.cop;
  return /* @__PURE__ */ i.jsxs("div", { className: "dys", "aria-hidden": !0, children: [
    /* @__PURE__ */ i.jsx("div", { className: "dys-smokes", ref: o }),
    lo.map((c, u) => /* @__PURE__ */ i.jsx(
      "img",
      {
        ref: (f) => a.current[u] = f,
        className: "dys-sprite",
        alt: "",
        src: e.fire[0],
        style: { left: hn(c.x), bottom: Ys(c.top + 6), width: hn(qd * 1.1 * c.size) }
      },
      c.x
    )),
    Gp.map((c, u) => {
      var f;
      return /* @__PURE__ */ i.jsx(
        "img",
        {
          ref: (h) => n.current[u] = h,
          className: `dys-sprite${c.dir < 0 ? " dys-flip" : ""}`,
          alt: "",
          src: (f = e[c.kind]) == null ? void 0 : f[0],
          style: { left: hn(-200), bottom: Ys(rr + c.depth), width: hn(Up(Aa[c.kind].w)) }
        },
        u
      );
    }),
    /* @__PURE__ */ i.jsx("div", { className: "dys-siren", ref: s, style: { bottom: Ys(rr - s2 * 0.6), opacity: 0 } }),
    Array.from({ length: Ta }, (c, u) => {
      var f;
      return /* @__PURE__ */ i.jsx(
        "img",
        {
          ref: (h) => r.current[u] = h,
          className: "dys-sprite",
          alt: "",
          src: (f = e.cop) == null ? void 0 : f[0],
          style: { left: hn(-400), bottom: Ys(rr + 14), width: hn(Up(l.w)), opacity: 0 }
        },
        `c${u}`
      );
    })
  ] });
}
const Qp = 80;
function C4(e) {
  const t = bg(), n = E.useRef(0), r = E.useRef(null), s = E.useRef(e);
  s.current = e, E.useEffect(() => {
    const a = () => {
      r.current = null, n.current = performance.now(), t.me({ hover: s.current === null ? null : Math.round(s.current) });
    };
    e === null || performance.now() - n.current > Qp ? a() : r.current || (r.current = window.setTimeout(a, Qp));
  }, [e, t]), E.useEffect(
    () => () => {
      r.current && window.clearTimeout(r.current), t.me({ hover: null });
    },
    [t]
  );
}
function L4({ left: e }) {
  const t = Ji(), n = t.livePeers().filter((r) => r.tab === "weather" && typeof r.hover == "number");
  return /* @__PURE__ */ i.jsx(i.Fragment, { children: n.map((r) => {
    var s, a;
    return /* @__PURE__ */ i.jsx("div", { className: "cf-peer-hover", style: { left: e(r.hover), borderColor: ((a = (s = t.ctx) == null ? void 0 : s.user(r.id)) == null ? void 0 : a.color) || "#fff" }, "aria-hidden": !0, children: /* @__PURE__ */ i.jsx(Sg, { id: r.id, size: 20 }) }, r.id);
  }) });
}
const i2 = 60, a2 = 120, xc = 112, an = "#eac2a0", E4 = "#1b1714", N4 = {
  // a grey raincoat, hood up, over dark trousers and rubber boots
  rain: { coat: "#8a9098", hem: 92, sleeve: "#8a9098", legs: "#2a3040", shoes: "#2e3238", boots: 20, hands: an, pack: "#3f6b5a" },
  winter: { coat: "#2c3e66", hem: 96, sleeve: "#2c3e66", legs: "#26262c", shoes: "#5a3a26", boots: 18, hands: "#3a3a40", pack: "#3f6b5a" },
  // business casual: a navy blazer over a white blouse, grey trousers, loafers
  office: { coat: "#3a4256", hem: 76, sleeve: "#3a4256", legs: "#5a5e68", shoes: "#2a1e18", hands: an, pack: "#3f6b5a" },
  // in the warm: a short-sleeved blouse and tailored trousers
  summer: { coat: "#f1ece2", hem: 74, sleeve: an, legs: "#4a5262", shoes: "#2a1e18", hands: an, pack: "#3f6b5a" },
  // hiking: a teal shell, khaki trail trousers, proper boots and a bigger pack
  hike: { coat: "#2f7d74", hem: 78, sleeve: "#2f7d74", legs: "#7a7458", shoes: "#6a4a2a", boots: 12, hands: an, pack: "#d0642a", big: !0 }
}, A4 = [
  { leg: 24, bob: 0 },
  { leg: 2, bob: -1.6 },
  { leg: -24, bob: 0 },
  { leg: -2, bob: -1.6 }
];
function T4({ outfit: e, frame: t, shades: n, hat: r, mask: s }) {
  const a = N4[e], o = A4[t % 4], l = { x: 30, y: 80 + o.bob }, c = { x: 31, y: 50 + o.bob }, u = (y, g) => /* @__PURE__ */ i.jsxs("g", { transform: `rotate(${-y} ${l.x} ${l.y})`, opacity: g ? 0.82 : 1, children: [
    /* @__PURE__ */ i.jsx("rect", { x: l.x - 3.5, y: l.y, width: 7, height: 36, rx: 3, fill: a.legs }),
    a.boots && /* @__PURE__ */ i.jsx("rect", { x: l.x - 4, y: l.y + 36 - a.boots, width: 8, height: a.boots, rx: 2, fill: a.shoes }),
    /* @__PURE__ */ i.jsx("rect", { x: l.x - 4, y: l.y + 33, width: 13, height: 6, rx: 2.5, fill: a.shoes })
  ] }), f = (y, g) => /* @__PURE__ */ i.jsxs("g", { transform: `rotate(${-y} ${c.x} ${c.y})`, opacity: g ? 0.82 : 1, children: [
    /* @__PURE__ */ i.jsx("rect", { x: c.x - 3.5, y: c.y, width: 7, height: a.sleeve === an ? 8 : 26, rx: 3, fill: a.coat }),
    a.sleeve === an && /* @__PURE__ */ i.jsx("rect", { x: c.x - 3, y: c.y + 7, width: 6, height: 19, rx: 3, fill: an }),
    /* @__PURE__ */ i.jsx("circle", { cx: c.x, cy: c.y + 27, r: 3.6, fill: a.hands })
  ] }), h = 46 + o.bob, d = { x: 32, y: 30 + o.bob };
  return /* @__PURE__ */ i.jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: `0 0 ${i2} ${a2}`, children: [
    u(-o.leg, !0),
    f(o.leg * 0.8, !0),
    /* @__PURE__ */ i.jsx("path", { d: `M22,${h + 4} Q23,${h - 2} 30,${h - 2} Q38,${h - 2} 39,${h + 4} L41,${a.hem + o.bob} L20,${a.hem + o.bob} Z`, fill: a.coat }),
    a.skirt && /* @__PURE__ */ i.jsx("path", { d: `M21,${68 + o.bob} L40,${68 + o.bob} L43,${86 + o.bob} L18,${86 + o.bob} Z`, fill: a.skirt }),
    e === "office" && /* @__PURE__ */ i.jsxs("g", { children: [
      /* @__PURE__ */ i.jsx("path", { d: `M33,${h - 1} L38,${h + 1} L35,${h + 14} Z`, fill: "#f4f1ea" }),
      /* @__PURE__ */ i.jsx("path", { d: `M34,${h} L36,${h + 16}`, stroke: "#2a3040", strokeWidth: 1.2 }),
      /* @__PURE__ */ i.jsx("rect", { x: 20, y: a.hem - 1 + o.bob, width: 21, height: 1.5, fill: "#2a3040" })
    ] }),
    e === "summer" && /* @__PURE__ */ i.jsx("rect", { x: 20, y: a.hem - 2 + o.bob, width: 21, height: 2, fill: "#3a4052" }),
    e === "hike" && /* @__PURE__ */ i.jsxs("g", { children: [
      /* @__PURE__ */ i.jsx("rect", { x: 35, y: h + 2, width: 1.2, height: a.hem - h - 4, fill: "#1f5a52" }),
      /* @__PURE__ */ i.jsx("rect", { x: 20, y: a.hem - 2 + o.bob, width: 21, height: 2.5, fill: "#5a5a40" })
    ] }),
    e === "winter" && [58, 68, 78, 88].map((y) => /* @__PURE__ */ i.jsx("rect", { x: 21, y: y + o.bob, width: 20, height: 1.5, fill: "#1e2b4a" }, y)),
    e === "rain" && /* @__PURE__ */ i.jsx("rect", { x: 34, y: h + 4, width: 1.5, height: a.hem - h - 6, fill: "#6a7078" }),
    a.big ? /* @__PURE__ */ i.jsxs("g", { children: [
      /* @__PURE__ */ i.jsx("rect", { x: 8, y: h - 4, width: 15, height: 34, rx: 5, fill: a.pack }),
      /* @__PURE__ */ i.jsx("rect", { x: 9, y: h + 12, width: 13, height: 2, fill: "#8a3a14" }),
      /* @__PURE__ */ i.jsx("rect", { x: 7, y: h - 6, width: 12, height: 5, rx: 2, fill: "#3a3a30" })
    ] }) : /* @__PURE__ */ i.jsxs("g", { children: [
      /* @__PURE__ */ i.jsx("rect", { x: 12, y: h + 3, width: 11, height: 24, rx: 4, fill: a.pack }),
      /* @__PURE__ */ i.jsx("rect", { x: 13, y: h + 14, width: 9, height: 2, fill: "#2c4d40" })
    ] }),
    /* @__PURE__ */ i.jsx("path", { d: `M21,${h + 2} Q27,${h + 1} 31,${h + 6}`, stroke: "#2c4d40", strokeWidth: 2, fill: "none" }),
    /* @__PURE__ */ i.jsx("rect", { x: 29, y: 39 + o.bob, width: 6, height: 7, fill: an }),
    /* @__PURE__ */ i.jsx("circle", { cx: d.x, cy: d.y, r: 10, fill: an }),
    /* @__PURE__ */ i.jsx("path", { d: `M${d.x + 9.4},${d.y - 1} q2.4,1.6 0.4,3.4`, fill: an }),
    /* @__PURE__ */ i.jsx(
      "path",
      {
        d: `M${d.x - 11},${d.y + 9} Q${d.x - 13},${d.y - 9} ${d.x - 2},${d.y - 12} Q${d.x + 9},${d.y - 13} ${d.x + 10},${d.y - 4} L${d.x + 3},${d.y - 4} Q${d.x - 2},${d.y - 2} ${d.x - 3},${d.y + 4} L${d.x - 4},${d.y + 10} Z`,
        fill: E4
      }
    ),
    /* @__PURE__ */ i.jsx("circle", { cx: d.x + 4.5, cy: d.y - 0.5, r: 1.3, fill: "#2a1e18" }),
    /* @__PURE__ */ i.jsx("path", { d: `M${d.x + 6},${d.y + 5} q1.6,0.6 3,0`, stroke: "#b0786a", strokeWidth: 1, fill: "none" }),
    /* @__PURE__ */ i.jsx("rect", { x: d.x + 2, y: d.y - 3, width: 7, height: 4.6, rx: 1.4, fill: n ? "#15171a" : "none", stroke: "#2a2420", strokeWidth: 1.1 }),
    /* @__PURE__ */ i.jsx("path", { d: `M${d.x + 2},${d.y - 1.5} L${d.x - 4},${d.y - 1}`, stroke: "#2a2420", strokeWidth: 1 }),
    s && /* @__PURE__ */ i.jsxs("g", { children: [
      /* @__PURE__ */ i.jsx("path", { d: `M${d.x + 2},${d.y + 1} L${d.x + 11},${d.y + 1.5} Q${d.x + 11.5},${d.y + 7} ${d.x + 5},${d.y + 8.5} Q${d.x + 2},${d.y + 7} ${d.x + 2},${d.y + 1} Z`, fill: "#eef1f3" }),
      /* @__PURE__ */ i.jsx("path", { d: `M${d.x + 2},${d.y + 2} Q${d.x - 3},${d.y + 1} ${d.x - 3},${d.y + 4}`, stroke: "#d0d6da", strokeWidth: 1, fill: "none" })
    ] }),
    r && e !== "rain" && e !== "winter" && /* @__PURE__ */ i.jsxs("g", { children: [
      /* @__PURE__ */ i.jsx("ellipse", { cx: d.x, cy: d.y - 7, rx: 17, ry: 3.2, fill: "#d9b86a" }),
      /* @__PURE__ */ i.jsx("path", { d: `M${d.x - 8},${d.y - 7} Q${d.x - 8},${d.y - 17} ${d.x + 1},${d.y - 17} Q${d.x + 9},${d.y - 17} ${d.x + 8},${d.y - 7} Z`, fill: "#e4c67a" }),
      /* @__PURE__ */ i.jsx("rect", { x: d.x - 8, y: d.y - 10, width: 16, height: 3, fill: "#8a5a3a" })
    ] }),
    e === "rain" && /* @__PURE__ */ i.jsx(
      "path",
      {
        d: `M${d.x - 12},${d.y + 11} Q${d.x - 15},${d.y - 13} ${d.x},${d.y - 14} Q${d.x + 12},${d.y - 14} ${d.x + 11},${d.y - 3} L${d.x + 7},${d.y - 6} Q${d.x - 2},${d.y - 8} ${d.x - 4},${d.y + 4} L${d.x - 5},${d.y + 13} Z`,
        fill: a.coat
      }
    ),
    e === "winter" && /* @__PURE__ */ i.jsxs("g", { children: [
      /* @__PURE__ */ i.jsx("path", { d: `M${d.x - 11},${d.y - 3} Q${d.x - 9},${d.y - 17} ${d.x + 1},${d.y - 16} Q${d.x + 11},${d.y - 15} ${d.x + 10},${d.y - 3} Z`, fill: "#e8dfcc" }),
      /* @__PURE__ */ i.jsx("rect", { x: d.x - 11, y: d.y - 5, width: 21, height: 4, rx: 1.5, fill: "#cbbf9f" }),
      /* @__PURE__ */ i.jsx("circle", { cx: d.x - 1, cy: d.y - 18, r: 4, fill: "#e8dfcc" }),
      /* @__PURE__ */ i.jsx("rect", { x: 25, y: 41 + o.bob, width: 14, height: 6, rx: 2, fill: "#b8352f" }),
      /* @__PURE__ */ i.jsx("rect", { x: 25, y: 45 + o.bob, width: 5, height: 14, rx: 2, fill: "#b8352f" })
    ] }),
    u(o.leg, !1),
    f(-o.leg * 0.8, !1)
  ] });
}
const o2 = 40, l2 = 24, F4 = 40;
function I4({ frame: e }) {
  const t = e % 2 ? -1 : 0, n = Array.from({ length: 11 }, (r, s) => {
    const a = Math.PI * (0.95 + s / 10 * 0.9), o = 18 + Math.cos(a) * 11, l = 15 + t + Math.sin(a) * 9, c = 18 + Math.cos(a - 0.25) * 16, u = 15 + t + Math.sin(a - 0.25) * 13;
    return /* @__PURE__ */ i.jsx("path", { d: `M${o - 2},${l} L${c},${u} L${o + 2},${l + 1} Z`, fill: s % 2 ? "#8e2f20" : "#a83a26" }, s);
  });
  return /* @__PURE__ */ i.jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: `0 0 ${o2} ${l2}`, children: [
    [8, 13, 21, 26].map((r, s) => /* @__PURE__ */ i.jsx("rect", { x: r + ((s + e) % 2 ? 1.5 : -1.5), y: 19 + t, width: 3, height: 4 - t, rx: 1, fill: "#5a2a20" }, r)),
    /* @__PURE__ */ i.jsx("ellipse", { cx: 18, cy: 15 + t, rx: 13, ry: 9, fill: "#b5442c" }),
    n,
    /* @__PURE__ */ i.jsx("path", { d: `M26,${10 + t} Q33,${11 + t} 37,${16 + t} Q33,${20 + t} 26,${20 + t} Z`, fill: "#e8c9a8" }),
    /* @__PURE__ */ i.jsx("circle", { cx: 37.2, cy: 16 + t, r: 1.6, fill: "#1b1714" }),
    /* @__PURE__ */ i.jsx("circle", { cx: 30, cy: 13.5 + t, r: 1.2, fill: "#1b1714" }),
    /* @__PURE__ */ i.jsx("ellipse", { cx: 27, cy: 10 + t, rx: 2, ry: 1.6, fill: "#c88a6a" })
  ] });
}
const Xo = 400, Xd = 112, R4 = 256, Js = Xo / Xd * R4;
function z4() {
  const e = "#ffd88a", t = Xo - 12, n = [
    [40, 74],
    [78, 112],
    [158, 192],
    [196, 230],
    [234, 268],
    [272, 306]
  ];
  return /* @__PURE__ */ i.jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: `0 0 ${Xo} ${Xd}`, children: [
    /* @__PURE__ */ i.jsx("rect", { x: 60, y: 8, width: 110, height: 10, rx: 4, fill: "#d8dadc" }),
    /* @__PURE__ */ i.jsx("rect", { x: 200, y: 10, width: 60, height: 8, rx: 3, fill: "#d0d2d4" }),
    /* @__PURE__ */ i.jsx("path", { d: `M12,18 L${t - 14},18 Q${t},18 ${t},34 L${t},96 L12,96 Q8,96 8,90 L8,24 Q8,18 12,18 Z`, fill: "#f2f2f0" }),
    /* @__PURE__ */ i.jsx("rect", { x: 14, y: 30, width: t - 20, height: 36, rx: 4, fill: "#1b1d22" }),
    n.map(([r, s]) => /* @__PURE__ */ i.jsx("rect", { x: r, y: 33, width: s - r, height: 30, rx: 2, fill: e, opacity: 0.9 }, r)),
    /* @__PURE__ */ i.jsx("path", { d: `M${t - 22},30 L${t - 2},30 L${t - 2},74 L${t - 22},74 Z`, fill: "#1b1d22" }),
    /* @__PURE__ */ i.jsx("path", { d: `M${t - 19},34 L${t - 5},34 L${t - 5},70 L${t - 19},70 Z`, fill: e, opacity: 0.75 }),
    /* @__PURE__ */ i.jsx("rect", { x: t - 52, y: 21, width: 46, height: 8, rx: 1.5, fill: "#111" }),
    /* @__PURE__ */ i.jsx("rect", { x: t - 50, y: 23, width: 42, height: 4, fill: "#f2a43a", opacity: 0.9 }),
    [t - 52, 118].map((r) => /* @__PURE__ */ i.jsxs("g", { children: [
      /* @__PURE__ */ i.jsx("rect", { x: r, y: 32, width: 34, height: 64, fill: "#2a2e34" }),
      /* @__PURE__ */ i.jsx("rect", { x: r + 3, y: 35, width: 13, height: 58, fill: e, opacity: 0.7 }),
      /* @__PURE__ */ i.jsx("rect", { x: r + 18, y: 35, width: 13, height: 58, fill: e, opacity: 0.7 })
    ] }, r)),
    /* @__PURE__ */ i.jsx("rect", { x: 8, y: 76, width: t - 8, height: 12, fill: "#da251d" }),
    /* @__PURE__ */ i.jsx("rect", { x: 8, y: 88, width: t - 8, height: 8, fill: "#2a2a2a" }),
    /* @__PURE__ */ i.jsx("rect", { x: t - 8, y: 80, width: 8, height: 6, rx: 2, fill: "#fff6c8" }),
    /* @__PURE__ */ i.jsx("rect", { x: 8, y: 78, width: 5, height: 8, rx: 1, fill: "#ff4030" }),
    [64, 300].map((r) => /* @__PURE__ */ i.jsxs("g", { children: [
      /* @__PURE__ */ i.jsx("path", { d: `M${r - 22},96 A22,22 0 0 1 ${r + 22},96 Z`, fill: "#2a2a2a" }),
      /* @__PURE__ */ i.jsx("circle", { cx: r, cy: 98, r: 14, fill: "#151515" }),
      /* @__PURE__ */ i.jsx("circle", { cx: r, cy: 98, r: 6, fill: "#8a8e94" })
    ] }, r))
  ] });
}
const _4 = 15e4, Vp = 42e3, D4 = 9e3, Zn = 3, Ia = 2, P4 = 30 * 6e4, O4 = 250, Ra = () => {
  const e = new Intl.DateTimeFormat("en-CA", {
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23",
    timeZone: "America/Toronto"
  }).formatToParts(/* @__PURE__ */ new Date()), t = (n) => {
    var r;
    return Number(((r = e.find((s) => s.type === n)) == null ? void 0 : r.value) ?? 0);
  };
  return t("hour") * 60 + t("minute");
};
function B4({ nobody: e = !1, rundown: t = !1 } = {}) {
  const n = Nt(), r = n.t.street, s = n.lang === "de" ? "de-DE" : "en-CA", a = Mg(), [o, l] = E.useState(null), [c, u] = E.useState(!1), [f, h] = E.useState(null), [d, y] = E.useState({}), [g, k] = E.useState(Ra), [b, p] = E.useState(null), [m, w] = E.useState({
    min: Ra(),
    outfit: "office",
    shades: !1,
    hat: !1,
    mask: !1
  }), [S, j] = E.useState([]), [C, F] = E.useState(null), _ = E.useRef(null), V = E.useRef(null), z = E.useRef(null), B = E.useRef(null), ne = E.useRef(null), re = E.useRef(null), X = E.useRef(null), M = E.useRef(null);
  E.useEffect(() => {
    let x = new AbortController();
    const L = () => {
      x.abort(), x = new AbortController(), Y3(x.signal).then((q) => {
        l(q), u(!1);
      }).catch((q) => (q == null ? void 0 : q.name) !== "AbortError" && u(!0));
    };
    L();
    const A = window.setInterval(L, P4), K = window.setInterval(() => k(Ra()), 6e4);
    return () => {
      x.abort(), window.clearInterval(A), window.clearInterval(K);
    };
  }, []);
  const N = E.useRef(!1);
  E.useEffect(() => {
    const x = V.current;
    !x || !f || N.current || x.scrollWidth <= x.clientWidth || (N.current = !0, x.scrollLeft = g / 1440 * x.scrollWidth - x.clientWidth / 2);
  }, [f, g]), E.useEffect(() => {
    if (!o || a) return;
    let x = !0;
    const L = Number(o.date.slice(5, 7)) - 1;
    return _r(/* @__PURE__ */ i.jsx(p4, { day: o, month: L, rundown: t }), {
      width: le / Zn,
      height: be / Zn,
      alpha: "binary"
    }).then((A) => x && h(A)), () => {
      x = !1;
    };
  }, [o, a, t]);
  const W = (x, L) => `${x.outfit}-${x.shades}-${x.hat}-${x.mask}-${L}`;
  E.useEffect(() => {
    if (![0, 1, 2, 3].map((K) => W(m, K)).filter((K) => !d[K]).length || a || e) return;
    let L = !0;
    const A = m;
    return Promise.all(
      [0, 1, 2, 3].map(
        (K) => _r(/* @__PURE__ */ i.jsx(T4, { outfit: A.outfit, frame: K, shades: A.shades, hat: A.hat, mask: A.mask }), {
          width: i2 / Ia,
          height: a2 / Ia,
          alpha: "binary"
        })
      )
    ).then((K) => {
      L && y((q) => ({
        ...q,
        ...Object.fromEntries(K.map((xe, Ue) => [W(A, Ue), xe]))
      }));
    }), () => {
      L = !1;
    };
  }, [m.outfit, m.shades, m.hat, m.mask, d, a, e]), E.useEffect(() => {
    if (a) return;
    let x = !0;
    const L = {
      width: Math.round(Js / Zn),
      height: Math.round(Js / Zn * (Xd / Xo)),
      alpha: "binary"
    };
    return _r(/* @__PURE__ */ i.jsx(z4, {}), L).then((A) => x && F(A)), () => {
      x = !1;
    };
  }, [a]), E.useEffect(() => {
    if (a || e) return;
    let x = !0;
    return Promise.all(
      [0, 1].map(
        (L) => _r(/* @__PURE__ */ i.jsx(I4, { frame: L }), {
          width: o2 / Ia,
          height: l2 / Ia,
          alpha: "binary"
        })
      )
    ).then((L) => x && j(L)), () => {
      x = !1;
    };
  }, [a, e]);
  const $ = E.useMemo(() => {
    if (!o) return null;
    const x = le / Zn;
    return Array.from({ length: x }, (L, A) => {
      const K = Er(o, A / x * 1440), q = K.sky === "rain" || K.sky === "storm" ? Math.min(1, 0.25 + K.precip / 3) : K.sky === "drizzle" ? 0.15 : 0, xe = K.sky === "snow" ? Math.min(1, 0.3 + K.snowfall / 1.5) : 0;
      return {
        rain: q,
        snow: xe,
        wind: K.wind,
        storm: K.sky === "storm",
        hour: K.hour
      };
    });
  }, [o]), T = E.useRef(d);
  T.current = d;
  const P = E.useRef(S);
  P.current = S;
  const G = E.useRef(C);
  G.current = C;
  const R = E.useRef(m);
  R.current = m, E.useEffect(() => {
    var of;
    if (!o || !$ || a) return;
    const x = z.current, L = x == null ? void 0 : x.getContext("2d");
    if (!x || !L) return;
    const A = le / Zn, K = be / Zn;
    x.width = A, x.height = K;
    const q = ((of = window.matchMedia) == null ? void 0 : of.call(window, "(prefers-reduced-motion: reduce)").matches) ?? !1, xe = rr / Zn + 4, Ue = Array.from({ length: 900 }, () => ({
      x: Math.random() * A,
      y: Math.random() * xe,
      k: Math.random(),
      v: 0.6 + Math.random() * 0.6
    })), Be = performance.now(), Kn = Ra();
    let We = { until: 0, hour: -1 }, Xr = 0, Ds = -1, rf = -1, sf = Be + 600;
    const af = (un) => {
      Xr = requestAnimationFrame(af);
      const Ml = q ? Kn : (Kn + (un - Be) / _4 * 1440) % 1440, Xi = Nr(Ml), Ps = B.current;
      Ps && (Ps.style.left = `${Xi / le * 100}%`), ne.current && (ne.current.style.left = `${Xi / le * 100}%`);
      const Cl = q ? 0 : Math.floor((un - Be) / 150) % 4, Hn = Er(o, Ml);
      if (Hn.hour !== rf) {
        rf = Hn.hour;
        const he = J3(Hn, q3(o.date)), At = Hn.sky === "clear" && Pr(Hn.sunAlt) > 0.8 && Hn.cloud < 30;
        w({ min: Ml, outfit: he, shades: At, hat: X3(Hn), mask: e4(Hn) });
      }
      const w2 = R.current, Ll = T.current[W(w2, Cl)], ea = re.current;
      if (ea) {
        const he = (Xi - 78 + le) % le;
        ea.style.left = `${he / le * 100}%`;
        const At = P.current[q ? 0 : Math.floor((un - Be) / 110) % 2];
        At && ea.getAttribute("src") !== At && ea.setAttribute("src", At);
      }
      const ta = M.current;
      if (ta && G.current) {
        const he = (un - Be + Vp - 6e3) % Vp / D4;
        if (q || he > 1) ta.style.opacity = "0";
        else {
          const At = -Js + he * (le + Js);
          ta.style.opacity = "1", ta.style.left = `${At / le * 100}%`;
        }
      }
      const lf = X.current;
      if (lf && !q && un > sf) {
        sf = un + 900 + Math.random() * 900;
        const he = document.createElement("span");
        he.className = "street-note", he.textContent = Math.random() < 0.5 ? "♪" : "♫", he.style.left = `${(Xi + 6) / le * 100}%`, he.style.bottom = `${(be - rr + xc * 0.82) / be * 100}%`, he.style.setProperty("--dx", `${(Math.random() * 16 + 4).toFixed(1)}px`), he.addEventListener("animationend", () => he.remove()), lf.appendChild(he);
      }
      if (Ps && Ll && (Cl !== Ds || Ps.getAttribute("src") !== Ll) && (Ps.setAttribute("src", Ll), Ds = Cl), L.clearRect(0, 0, A, K), !q) {
        for (const he of Ue) {
          const At = $[Math.floor(he.x) % A];
          At.snow > 0 ? (he.y += he.v * 0.5, he.x += Math.sin(un / 600 * he.v + he.k * 10) * 0.25 + At.wind / 400) : (he.y += he.v * 4.5, he.x += At.wind / 120), (he.y > xe || he.x < 0 || he.x >= A) && (he.y = Math.random() * -20, he.x = Math.random() * A);
          const cf = $[Math.floor(he.x) % A];
          cf.snow > he.k ? (L.fillStyle = "rgba(250,252,255,0.9)", L.fillRect(Math.round(he.x), Math.round(he.y), 1, 1)) : cf.rain > he.k && (L.fillStyle = "rgba(190,210,235,0.55)", L.fillRect(Math.round(he.x), Math.round(he.y), 1, 3));
        }
        if (un > We.until && Math.random() < 4e-3) {
          const he = $.filter((At) => At.storm);
          he.length && (We = {
            until: un + 90,
            hour: he[Math.floor(Math.random() * he.length)].hour
          });
        }
        un < We.until && (L.fillStyle = "rgba(255,255,240,0.45)", L.fillRect(We.hour / 24 * A, 0, A / 24, xe));
      }
    };
    return Xr = requestAnimationFrame(af), () => cancelAnimationFrame(Xr);
  }, [o, $, a]);
  const Z = (x) => {
    const L = new Date(Date.UTC(2e3, 0, 1, Math.floor(x / 60) % 24, Math.floor(x % 60)));
    return new Intl.DateTimeFormat(s, {
      hour: "numeric",
      minute: x % 60 ? "2-digit" : void 0,
      timeZone: "UTC"
    }).format(L).replace(":00", "");
  }, J = (x) => {
    const L = Pr(x.sunAlt) > 0.5;
    return x.sky === "clear" ? L ? r.sky.sunny : r.sky.clear : x.sky === "cloudy" ? x.cloud < 70 ? r.sky.partly : r.sky.cloudy : x.sky === "rain" && x.precip >= 4 ? r.sky.heavyRain : r.sky[x.sky];
  }, ie = (x) => [x.uv >= 1 ? `${r.uv} ${Math.round(x.uv)}` : "", x.aqi !== null ? `${r.aqi} ${Math.round(x.aqi)}` : ""].filter(Boolean).join(" · "), ce = (x) => [`${Math.round(x.temp)}°`, J(x), ie(x)].filter(Boolean).join(" · "), ve = o ? Math.max(...o.hours.map((x) => x.uv)) : 0, je = (x) => o ? `linear-gradient(to right, ${o.hours.map((L) => `${x(L)} ${(L.hour + 0.5) / 24 * 100}%`).join(", ")})` : "none";
  C4(b);
  const Qe = (x) => {
    var A;
    const L = (A = _.current) == null ? void 0 : A.getBoundingClientRect();
    L && p(Math.max(0, Math.min(1439, (x.clientX - L.left) / L.width * 1440)));
  }, Fe = (x) => `${Nr(x) / le * 100}%`, ae = o ? Er(o, g) : null, me = o && b !== null ? Er(o, b) : null;
  return /* @__PURE__ */ i.jsxs("section", { className: "news street", "aria-labelledby": "street-title", children: [
    /* @__PURE__ */ i.jsxs("div", { className: "news-head", children: [
      /* @__PURE__ */ i.jsx("h2", { id: "street-title", children: r.title }),
      /* @__PURE__ */ i.jsx("span", { className: "model-sub", children: r.sub })
    ] }),
    o && ae && /* @__PURE__ */ i.jsxs("div", { className: "street-facts", children: [
      /* @__PURE__ */ i.jsxs("span", { className: "street-now-big", children: [
        Math.round(ae.temp),
        "°"
      ] }),
      /* @__PURE__ */ i.jsxs("span", { children: [
        J(ae),
        " · ",
        r.feels,
        " ",
        Math.round(ae.feels),
        "°"
      ] }),
      /* @__PURE__ */ i.jsxs("span", { children: [
        r.high,
        " ",
        Math.round(o.hi),
        "° · ",
        r.low,
        " ",
        Math.round(o.lo),
        "°"
      ] }),
      /* @__PURE__ */ i.jsxs("span", { children: [
        r.sunrise,
        " ",
        Z(o.sunrise),
        " · ",
        r.sunset,
        " ",
        Z(o.sunset)
      ] }),
      /* @__PURE__ */ i.jsxs("span", { children: [
        /* @__PURE__ */ i.jsx("i", { className: "street-dot", style: { background: Ea[Qs(ve)] } }),
        r.uvToday,
        " ",
        Math.round(ve),
        " (",
        r.uvBands[Qs(ve)],
        ")"
      ] }),
      ae.aqi !== null && /* @__PURE__ */ i.jsxs("span", { children: [
        /* @__PURE__ */ i.jsx("i", { className: "street-dot", style: { background: Na[Vs(ae.aqi)] } }),
        r.airNow,
        ": ",
        r.aqi,
        " ",
        Math.round(ae.aqi),
        " (",
        r.aqiBands[Vs(ae.aqi)],
        ")"
      ] })
    ] }),
    a ? /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
      o && /* @__PURE__ */ i.jsx("div", { className: "wx-hours", role: "list", children: o.hours.filter((x) => x.hour >= Math.floor(g / 60)).map((x) => /* @__PURE__ */ i.jsxs("div", { className: "wx-hour", role: "listitem", children: [
        /* @__PURE__ */ i.jsx("span", { className: "wx-hour-time", children: Z(x.hour * 60) }),
        /* @__PURE__ */ i.jsxs("span", { className: "wx-hour-temp", children: [
          Math.round(x.temp),
          "°"
        ] }),
        /* @__PURE__ */ i.jsx("span", { className: "wx-hour-sky", children: J(x) }),
        /* @__PURE__ */ i.jsxs("span", { className: "wx-hour-dots", children: [
          /* @__PURE__ */ i.jsx("i", { title: `${r.uv} ${Math.round(x.uv)}`, style: { background: Ea[Qs(x.uv)] } }),
          x.aqi !== null && /* @__PURE__ */ i.jsx("i", { title: `${r.aqi} ${Math.round(x.aqi)}`, style: { background: Na[Vs(x.aqi)] } })
        ] })
      ] }, x.hour)) }),
      o && /* @__PURE__ */ i.jsxs("div", { className: "street-bands", children: [
        /* @__PURE__ */ i.jsx("span", { className: "street-band-name", children: r.uv }),
        /* @__PURE__ */ i.jsx("span", { className: "street-band", style: { background: je((x) => Ea[Qs(x.uv)]) } }),
        /* @__PURE__ */ i.jsx("span", { className: "street-band-name", children: r.air }),
        /* @__PURE__ */ i.jsx("span", { className: "street-band", style: { background: je((x) => x.aqi === null ? "#777" : Na[Vs(x.aqi)]) } })
      ] }),
      /* @__PURE__ */ i.jsx("div", { className: "street-hours", "aria-hidden": !0, children: [0, 6, 12, 18].map((x) => /* @__PURE__ */ i.jsx("span", { style: { left: Fe(x * 60) }, children: Z(x * 60) }, x)) }),
      !o && /* @__PURE__ */ i.jsx("p", { className: "news-note", children: c ? r.unavailable : r.loading })
    ] }) : /* @__PURE__ */ i.jsx("div", { className: "street-frame", ref: V, children: /* @__PURE__ */ i.jsxs("div", { className: "street-strip", children: [
      /* @__PURE__ */ i.jsxs(
        "div",
        {
          className: `street-scene${t ? " is-rundown" : ""}`,
          ref: _,
          style: { aspectRatio: `${le} / ${be}` },
          onMouseMove: Qe,
          onMouseLeave: () => p(null),
          role: "img",
          "aria-label": o && ae ? `${r.title}: ${ce(ae)}` : r.title,
          children: [
            f && /* @__PURE__ */ i.jsx("img", { className: "street-art", src: f, alt: "", draggable: !1 }),
            f && o && /* @__PURE__ */ i.jsx(v4, { month: Number(o.date.slice(5, 7)) - 1, rundown: t }),
            /* @__PURE__ */ i.jsx("canvas", { className: "street-fall", ref: z, "aria-hidden": !0 }),
            o && /* @__PURE__ */ i.jsxs(
              "div",
              {
                className: "street-clock",
                style: {
                  left: Fe(g),
                  bottom: `${(be - I - 10) / be * 100}%`,
                  height: `${O4 / be * 100}%`
                },
                children: [
                  /* @__PURE__ */ i.jsx("span", { className: "street-clock-face", children: Z(g) }),
                  /* @__PURE__ */ i.jsx("span", { className: "street-clock-pole" })
                ]
              }
            ),
            f && /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
              !e && /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
                /* @__PURE__ */ i.jsx(
                  "img",
                  {
                    ref: re,
                    className: "street-hog",
                    alt: "",
                    src: S[0],
                    style: {
                      width: `${F4 / le * 100}%`,
                      bottom: `${(be - rr - 1) / be * 100}%`
                    }
                  }
                ),
                /* @__PURE__ */ i.jsx("div", { ref: X, className: "street-notes", "aria-hidden": !0 }),
                /* @__PURE__ */ i.jsx(
                  "img",
                  {
                    ref: B,
                    className: "street-jane",
                    src: d[W(m, 0)],
                    alt: "",
                    style: {
                      left: Fe(m.min),
                      height: `${xc / be * 100}%`,
                      bottom: `${(be - rr) / be * 100}%`
                    }
                  }
                ),
                /* @__PURE__ */ i.jsxs(
                  "span",
                  {
                    ref: ne,
                    className: "street-tag",
                    style: {
                      left: Fe(m.min),
                      bottom: `${(be - rr + xc - 14) / be * 100}%`
                    },
                    children: [
                      Z(m.min - m.min % 60),
                      " · ",
                      ce(Er(o, m.min))
                    ]
                  }
                )
              ] }),
              t && /* @__PURE__ */ i.jsx(M4, {}),
              C && /* @__PURE__ */ i.jsx(
                "img",
                {
                  ref: M,
                  className: "street-bus",
                  alt: "",
                  src: C,
                  style: {
                    width: `${Js / le * 100}%`,
                    bottom: `${2 / be * 100}%`,
                    opacity: 0
                  }
                }
              )
            ] }),
            f && /* @__PURE__ */ i.jsx(L4, { left: Fe }),
            b !== null && me && /* @__PURE__ */ i.jsx("div", { className: "street-hover", style: { left: Fe(b) }, children: /* @__PURE__ */ i.jsxs("span", { children: [
              Z(b - b % 60),
              " · ",
              ce(me)
            ] }) }),
            !f && /* @__PURE__ */ i.jsx("p", { className: "dio-loading", children: c ? r.unavailable : r.loading })
          ]
        }
      ),
      o && /* @__PURE__ */ i.jsxs("div", { className: "street-bands", children: [
        /* @__PURE__ */ i.jsx("span", { className: "street-band-name", children: r.uv }),
        /* @__PURE__ */ i.jsx("span", { className: "street-band", style: { background: je((x) => Ea[Qs(x.uv)]) } }),
        /* @__PURE__ */ i.jsx("span", { className: "street-band-name", children: r.air }),
        /* @__PURE__ */ i.jsx(
          "span",
          {
            className: "street-band",
            style: {
              background: je((x) => x.aqi === null ? "#777" : Na[Vs(x.aqi)])
            }
          }
        )
      ] }),
      /* @__PURE__ */ i.jsx("div", { className: "street-hours", "aria-hidden": !0, children: [0, 3, 6, 9, 12, 15, 18, 21].map((x) => /* @__PURE__ */ i.jsx("span", { style: { left: Fe(x * 60) }, children: Z(x * 60) }, x)) })
    ] }) }),
    !a && /* @__PURE__ */ i.jsx("p", { className: "news-note small", children: r.note })
  ] });
}
const kc = 8, W4 = 10 * 6e4, wc = "All";
function K4(e, t) {
  if (!e) return "";
  const n = Math.round((t - e) / 6e4);
  if (n < 60) return `${Math.max(1, n)} min ago`;
  const r = Math.round(n / 60);
  if (r < 24) return `${r} h ago`;
  const s = Math.round(r / 24);
  return s === 1 ? "yesterday" : `${s} days ago`;
}
function H4() {
  const [e, t] = E.useState(null), [n, r] = E.useState(!1), [s, a] = E.useState(kc), [o, l] = er("news.source", wc), [c, u] = E.useState(Date.now());
  E.useEffect(() => {
    let d = new AbortController();
    const y = () => {
      d.abort(), d = new AbortController(), fetch("/api/toronto/news", { signal: d.signal }).then((k) => k.ok ? k.json() : Promise.reject(k.status)).then((k) => {
        t(k.items ?? []), r(!1), u(Date.now());
      }).catch((k) => (k == null ? void 0 : k.name) !== "AbortError" && r(!0));
    };
    y();
    const g = window.setInterval(y, W4);
    return () => {
      d.abort(), window.clearInterval(g);
    };
  }, []);
  const f = [wc, ...new Set((e ?? []).map((d) => d.source))], h = (e ?? []).filter((d) => o === wc || d.source === o);
  return /* @__PURE__ */ i.jsxs("section", { className: "news headlines cf-feed", "aria-labelledby": "cf-feed-title", children: [
    /* @__PURE__ */ i.jsxs("div", { className: "news-head", children: [
      /* @__PURE__ */ i.jsx("h2", { id: "cf-feed-title", children: "Toronto today" }),
      f.length > 2 && /* @__PURE__ */ i.jsx("div", { className: "cf-feed-sources", role: "group", "aria-label": "Source", children: f.map((d) => /* @__PURE__ */ i.jsx(
        "button",
        {
          className: `headlines-more${d === o ? " is-on" : ""}`,
          "aria-pressed": d === o,
          onClick: () => {
            l(d), a(kc);
          },
          children: d
        },
        d
      )) })
    ] }),
    !e && !n && /* @__PURE__ */ i.jsx("p", { className: "news-note", children: "Loading the headlines…" }),
    n && !(e != null && e.length) || e && !e.length ? /* @__PURE__ */ i.jsx("p", { className: "news-note", children: "The headlines can't be reached right now." }) : null,
    !!h.length && /* @__PURE__ */ i.jsx("ul", { className: "headlines-list", children: h.slice(0, s).map((d) => /* @__PURE__ */ i.jsxs("li", { children: [
      /* @__PURE__ */ i.jsx("a", { href: d.link, target: "_blank", rel: "noopener noreferrer", children: d.title }),
      d.summary && /* @__PURE__ */ i.jsx("span", { className: "cf-feed-summary", children: d.summary }),
      /* @__PURE__ */ i.jsxs("span", { className: "headlines-meta", children: [
        d.source,
        d.at ? /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
          " · ",
          K4(d.at, c)
        ] }) : null
      ] })
    ] }, d.link)) }),
    h.length > s && /* @__PURE__ */ i.jsx("button", { className: "headlines-more cf-feed-more", onClick: () => a((d) => d + kc), children: "More headlines" })
  ] });
}
function jn(e, t) {
  const n = t * Math.PI / 180;
  return [e * Math.sin(n), -e * Math.cos(n)];
}
const Lu = (e) => e * 30 + 15;
function Sr(e, t, n, r) {
  const s = r - n > 180 ? 1 : 0, [a, o] = jn(t, n), [l, c] = jn(t, r), [u, f] = jn(e, r), [h, d] = jn(e, n);
  return `M${a},${o} A${t},${t} 0 ${s} 1 ${l},${c} L${u},${f} A${e},${e} 0 ${s} 0 ${h},${d} Z`;
}
function U4(e) {
  let t = 0, n = 0;
  for (const s of e) {
    const a = Lu(s) * Math.PI / 180;
    t += Math.sin(a), n += Math.cos(a);
  }
  return (Math.atan2(t, n) * 180 / Math.PI + 360) % 360;
}
function c2(e) {
  var r;
  const t = e.sources[0], n = (r = t.peak) != null && r.length ? t.peak : t.months;
  return Yd(n).sort((s, a) => a[1] - s[1]).map(([s, a]) => Array.from({ length: a }, (o, l) => (s + l) % 12));
}
function Yp(e, t, n) {
  const r = [], a = e.flatMap(
    (l) => c2(l).map((c, u) => ({ item: l, anchor: U4(c), run: c, main: u === 0 }))
  ).sort((l, c) => l.anchor - c.anchor), o = [0];
  for (let l = 3; l <= 45; l += 3) o.push(l, -l);
  for (const { item: l, anchor: c, run: u, main: f } of a) {
    const h = c;
    let d = !1;
    for (const y of o) {
      for (const g of t) {
        const k = h + y, [b, p] = jn(g, k);
        if (r.every((m) => Math.hypot(m.x - b, m.y - p) > m.r + n + 4)) {
          r.push({ item: l, anchor: c, run: u, main: f, x: b, y: p, r: n, angle: k }), d = !0;
          break;
        }
      }
      if (d) break;
    }
    if (!d) {
      const [y, g] = jn(t[0], h);
      r.push({ item: l, anchor: c, run: u, main: f, x: y, y: g, r: n, angle: h });
    }
  }
  return r;
}
function Jp(e) {
  let t = e >>> 0;
  return () => {
    t = t + 1831565813 >>> 0;
    let n = t;
    return n = Math.imul(n ^ n >>> 15, n | 1), n ^= n + Math.imul(n ^ n >>> 7, n | 61), ((n ^ n >>> 14) >>> 0) / 4294967296;
  };
}
const u2 = "#a8843c", H = { stroke: u2, strokeWidth: 0.9, strokeLinejoin: "round" }, uo = "#6b4423", Eu = "#3f8a3a", pn = ({ d: e = "M0,-8 Q0.5,-11 2.5,-13.5" }) => /* @__PURE__ */ i.jsx("path", { d: e, stroke: uo, strokeWidth: 1.6, fill: "none", strokeLinecap: "round" }), Gt = ({ c: e, d: t = "M2,-11 Q7,-16 12,-12 Q7,-7.5 2,-11Z" }) => /* @__PURE__ */ i.jsx("path", { d: t, fill: e ?? Eu, ...H }), Xe = ({ cx: e = -4, cy: t = -4, rx: n = 2.6, ry: r = 1.6, rot: s = -35 }) => /* @__PURE__ */ i.jsx("ellipse", { cx: e, cy: t, rx: n, ry: r, fill: "#fff", opacity: 0.55, transform: `rotate(${s} ${e} ${t})` });
function G4(e, t) {
  const n = t.main, r = t.accent ?? n, s = t.leaf ?? Eu, a = t.dark ?? "#00000055";
  switch (e) {
    case "apple":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("path", { d: "M0,-6 C5,-11 12,-7 11,1 C10,9 5,12 0,10 C-5,12 -11,9 -11,1 C-12,-7 -5,-11 0,-6Z", fill: n, ...H }),
        /* @__PURE__ */ i.jsx("path", { d: "M6,-3 C8,1 7,5 4,8", fill: "none", stroke: r, strokeWidth: 2, strokeLinecap: "round", opacity: 0.75 }),
        /* @__PURE__ */ i.jsx(pn, { d: "M0,-6 Q0.5,-10 2.5,-13" }),
        /* @__PURE__ */ i.jsx(Gt, { c: s, d: "M2,-10 Q7,-15 11,-11 Q7,-7 2,-10Z" }),
        /* @__PURE__ */ i.jsx(Xe, { cx: -5, cy: -3 })
      ] });
    case "peach":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("circle", { cy: 1, r: 11, fill: n, ...H }),
        /* @__PURE__ */ i.jsx("ellipse", { cx: 4, cy: 2, rx: 6.5, ry: 8, fill: r, opacity: 0.6 }),
        /* @__PURE__ */ i.jsx("path", { d: "M0,-9 Q-5,1 -1,12", fill: "none", stroke: a, strokeWidth: 1, opacity: 0.5 }),
        /* @__PURE__ */ i.jsx(pn, { d: "M0,-9 L0.5,-12" }),
        /* @__PURE__ */ i.jsx(Gt, { c: s, d: "M0.5,-11 Q6,-16 10,-12 Q5,-8 0.5,-11Z" }),
        /* @__PURE__ */ i.jsx(Xe, { cx: -5, cy: -3 })
      ] });
    case "plum":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("ellipse", { cy: 1, rx: 10, ry: 11.5, fill: n, ...H }),
        /* @__PURE__ */ i.jsx("path", { d: "M1,-9 Q-4,1 0,12", fill: "none", stroke: "#00000044", strokeWidth: 1 }),
        /* @__PURE__ */ i.jsx("ellipse", { cx: 4, cy: -2, rx: 3.5, ry: 6, fill: r, opacity: 0.45 }),
        /* @__PURE__ */ i.jsx(pn, { d: "M1,-10 Q1,-13 3,-14" }),
        /* @__PURE__ */ i.jsx(Gt, { c: s, d: "M2,-12 Q7,-16 11,-12 Q6,-9 2,-12Z" })
      ] });
    case "tomato":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("ellipse", { cy: 1.5, rx: 12.5, ry: 10.5, fill: n, ...H }),
        /* @__PURE__ */ i.jsx("ellipse", { cx: 5, cy: 4, rx: 4, ry: 5, fill: r, opacity: 0.5 }),
        /* @__PURE__ */ i.jsx("path", { d: "M0,-9 L2,-12 L2.5,-8.5 L6.5,-9 L3,-6.5 L4.5,-4 L0,-6 L-4.5,-4 L-3,-6.5 L-6.5,-9 L-2.5,-8.5 L-2,-12Z", fill: s, ...H }),
        /* @__PURE__ */ i.jsx(Xe, { cx: -6, cy: -2 })
      ] });
    case "orange":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("circle", { cy: 1.5, r: 11, fill: n, ...H }),
        [[-4, 3], [3, 6], [5, -2], [-1, -3], [-5, 8], [7, 4]].map(([o, l], c) => /* @__PURE__ */ i.jsx("circle", { cx: o, cy: l, r: 0.7, fill: r }, c)),
        /* @__PURE__ */ i.jsx(pn, { d: "M0,-9 L0.5,-11" }),
        /* @__PURE__ */ i.jsx(Gt, { c: s, d: "M0.5,-10 Q6,-16 11,-12 Q6,-7.5 0.5,-10Z" }),
        /* @__PURE__ */ i.jsx(Xe, { cx: -5, cy: -2 })
      ] });
    case "persimmon":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("ellipse", { cy: 2, rx: 12.5, ry: 10, fill: n, ...H }),
        /* @__PURE__ */ i.jsx("ellipse", { cx: 4, cy: 4, rx: 5, ry: 5, fill: r, opacity: 0.5 }),
        /* @__PURE__ */ i.jsx("path", { d: "M0,-7 C-6,-11 -9,-6 -4,-5 C-6,-2 -1,-2 0,-4 C1,-2 6,-2 4,-5 C9,-6 6,-11 0,-7Z", fill: s, ...H }),
        /* @__PURE__ */ i.jsx(pn, { d: "M0,-7 L0,-10" }),
        /* @__PURE__ */ i.jsx(Xe, { cx: -6, cy: 1 })
      ] });
    case "onion":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("path", { d: "M0,-13 C2,-8 12,-4 11,3 C10,10 5,12 0,12 C-5,12 -10,10 -11,3 C-12,-4 -2,-8 0,-13Z", fill: n, ...H }),
        /* @__PURE__ */ i.jsx("path", { d: "M-4,-6 Q-8,3 -4,11 M4,-6 Q8,3 4,11 M0,-9 L0,12", fill: "none", stroke: r, strokeWidth: 0.8, opacity: 0.6 }),
        /* @__PURE__ */ i.jsx("path", { d: "M-2,12 l-1,2 M0,12 l0,2.5 M2,12 l1,2", stroke: r, strokeWidth: 0.8 }),
        /* @__PURE__ */ i.jsx(Xe, { cx: -5, cy: 0 })
      ] });
    case "pomegranate":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("circle", { cy: 2, r: 11, fill: n, ...H }),
        /* @__PURE__ */ i.jsx("path", { d: "M-4,-7 L-3.5,-13 L-1.5,-10 L0,-14 L1.5,-10 L3.5,-13 L4,-7Z", fill: n, ...H }),
        /* @__PURE__ */ i.jsx("ellipse", { cx: 4, cy: 4, rx: 5, ry: 5.5, fill: r, opacity: 0.45 }),
        /* @__PURE__ */ i.jsx(Xe, { cx: -5, cy: -1 })
      ] });
    case "lychee":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("circle", { cy: 1, r: 10.5, fill: n, ...H }),
        [-6, -2, 2, 6].flatMap((o) => [-5, -1, 3, 7].map((l) => Math.hypot(o, l - 1) < 9.5 ? /* @__PURE__ */ i.jsx("circle", { cx: o + (l % 2 ? 1 : 0), cy: l, r: 1.1, fill: r, opacity: 0.55 }, `${o}${l}`) : null)),
        /* @__PURE__ */ i.jsx(pn, { d: "M0,-9 Q-1,-12 -3,-14" }),
        /* @__PURE__ */ i.jsx(Gt, { c: s, d: "M-2,-12 Q-8,-16 -12,-11 Q-7,-9 -2,-12Z" })
      ] });
    case "lemon":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("path", { d: "M-13,0 C-13,-2 -11,-2 -10,-3 C-8,-9 8,-9 10,-3 C11,-2 13,-2 13,0 C13,2 11,2 10,3 C8,9 -8,9 -10,3 C-11,2 -13,2 -13,0Z", fill: n, ...H }),
        /* @__PURE__ */ i.jsx("ellipse", { cx: 3, cy: 3, rx: 6, ry: 3, fill: r, opacity: 0.6 }),
        /* @__PURE__ */ i.jsx(Gt, { c: s, d: "M-2,-6 Q2,-14 9,-12 Q5,-6 -2,-6Z" }),
        /* @__PURE__ */ i.jsx(Xe, { cx: -4, cy: -3, rx: 3.5, ry: 1.4, rot: -10 })
      ] });
    case "pear":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("path", { d: "M0,-11 C3,-11 4,-6 5,-3 C10,1 10,12 0,12 C-10,12 -10,1 -5,-3 C-4,-6 -3,-11 0,-11Z", fill: n, ...H }),
        /* @__PURE__ */ i.jsx("ellipse", { cx: 4, cy: 5, rx: 4, ry: 5, fill: r, opacity: 0.45 }),
        /* @__PURE__ */ i.jsx(pn, { d: "M0,-11 Q0,-13 2,-14.5" }),
        /* @__PURE__ */ i.jsx(Gt, { c: s, d: "M1,-13 Q6,-17 10,-13 Q5,-10 1,-13Z" }),
        /* @__PURE__ */ i.jsx(Xe, { cx: -4, cy: 2 })
      ] });
    case "asianpear":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("circle", { cy: 1.5, r: 11.5, fill: n, ...H }),
        [[-5, 0], [2, -4], [5, 3], [-2, 6], [-6, -5], [7, -2], [0, 2], [3, 8], [-8, 5]].map(([o, l], c) => /* @__PURE__ */ i.jsx("circle", { cx: o, cy: l, r: 0.6, fill: r }, c)),
        /* @__PURE__ */ i.jsx(pn, { d: "M0,-10 L0.5,-13" }),
        /* @__PURE__ */ i.jsx(Xe, { cx: -5, cy: -3 })
      ] });
    case "fig":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("path", { d: "M0,-12 C2,-8 11,-3 10,5 C9,11 4,13 0,13 C-4,13 -9,11 -10,5 C-11,-3 -2,-8 0,-12Z", fill: n, ...H }),
        /* @__PURE__ */ i.jsx("path", { d: "M3,-5 C8,0 8,7 4,11", fill: "none", stroke: r, strokeWidth: 2.2, strokeLinecap: "round", opacity: 0.7 }),
        /* @__PURE__ */ i.jsx("path", { d: "M0,-12 L0,-14.5", stroke: s, strokeWidth: 2, strokeLinecap: "round" }),
        /* @__PURE__ */ i.jsx(Xe, { cx: -5, cy: 3 })
      ] });
    case "strawberry":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("path", { d: "M0,13 C-6,10 -12,2 -11,-3 C-10,-8 -4,-8 0,-7 C4,-8 10,-8 11,-3 C12,2 6,10 0,13Z", fill: n, ...H }),
        [[-6, -2], [-2, -3], [3, -3], [7, -2], [-7, 3], [-3, 2], [1, 2], [5, 3], [-4, 7], [0, 7], [3, 8], [0, 11]].map(([o, l], c) => /* @__PURE__ */ i.jsx("ellipse", { cx: o, cy: l, rx: 0.6, ry: 0.9, fill: r }, c)),
        /* @__PURE__ */ i.jsx("path", { d: "M0,-7 L-3,-11 L-1,-8.5 L0,-13 L1,-8.5 L3,-11 L1.5,-7.5 L6,-8 L2,-6 Z M0,-7 L-6,-8 L-2,-6Z", fill: s, ...H })
      ] });
    case "cherry":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("path", { d: "M-5,0 Q-3,-8 2,-13 M6,-1 Q5,-8 2,-13", fill: "none", stroke: uo, strokeWidth: 1.3, strokeLinecap: "round" }),
        /* @__PURE__ */ i.jsx(Gt, { c: s, d: "M2,-13 Q8,-16 12,-11 Q7,-9 2,-13Z" }),
        /* @__PURE__ */ i.jsx("circle", { cx: -5, cy: 5, r: 6.5, fill: n, ...H }),
        /* @__PURE__ */ i.jsx("circle", { cx: 6, cy: 4.5, r: 6.2, fill: n, ...H }),
        /* @__PURE__ */ i.jsx("circle", { cx: -7, cy: 3, r: 1.6, fill: r, opacity: 0.8 }),
        /* @__PURE__ */ i.jsx("circle", { cx: 4, cy: 2.5, r: 1.5, fill: r, opacity: 0.8 })
      ] });
    case "berries":
    case "sprouts":
    case "blueberries": {
      const o = [[-6, 5, 6], [6, 5, 6], [0, -4, 6.2], [-1, 9, 4.5]];
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        e === "sprouts" && /* @__PURE__ */ i.jsx(Gt, { c: Eu, d: "M-12,-4 Q-10,-13 0,-12 Q-8,-7 -12,-4Z" }),
        o.map(([l, c, u], f) => /* @__PURE__ */ i.jsxs("g", { children: [
          /* @__PURE__ */ i.jsx("circle", { cx: l, cy: c, r: u, fill: n, ...H }),
          e === "blueberries" && /* @__PURE__ */ i.jsx("path", { d: `M${l - 1.5},${c - u + 2.3} l1.5,1.2 l1.5,-1.2`, stroke: t.dark ?? "#222", strokeWidth: 0.9, fill: "none" }),
          e === "sprouts" && /* @__PURE__ */ i.jsx("path", { d: `M${l - u * 0.6},${c} Q${l},${c - u * 0.6} ${l + u * 0.6},${c}`, stroke: r, fill: "none", strokeWidth: 0.8 }),
          /* @__PURE__ */ i.jsx("circle", { cx: l - u * 0.35, cy: c - u * 0.35, r: u * 0.22, fill: e === "blueberries" ? r : "#fff", opacity: 0.55 })
        ] }, f))
      ] });
    }
    case "raspberry": {
      const o = [[-5, [-6, -2, 2, 6]], [0, [-7, -3.5, 0, 3.5, 7]], [5, [-5, -1.7, 1.7, 5]], [9.5, [-2.5, 2.5]]];
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        o.flatMap(([l, c]) => c.map((u) => /* @__PURE__ */ i.jsxs("g", { children: [
          /* @__PURE__ */ i.jsx("circle", { cx: u, cy: l, r: 2.9, fill: n, ...H, strokeWidth: 0.6 }),
          /* @__PURE__ */ i.jsx("circle", { cx: u - 0.8, cy: l - 0.8, r: 0.8, fill: r })
        ] }, `${u},${l}`))),
        /* @__PURE__ */ i.jsx("path", { d: "M0,-8 L-5,-11 L-1.5,-10 L0,-14 L1.5,-10 L5,-11Z", fill: s, ...H })
      ] });
    }
    case "grapes": {
      const o = [[-6, -4], [0, -4], [6, -4], [-3, 2], [3, 2], [0, 8]];
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx(pn, { d: "M0,-8 Q1,-12 4,-14" }),
        /* @__PURE__ */ i.jsx(Gt, { c: s, d: "M1,-9 Q-6,-17 -12,-10 Q-6,-6 1,-9Z" }),
        o.map(([l, c], u) => /* @__PURE__ */ i.jsxs("g", { children: [
          /* @__PURE__ */ i.jsx("circle", { cx: l, cy: c, r: 3.6, fill: n, ...H }),
          /* @__PURE__ */ i.jsx("circle", { cx: l - 1.1, cy: c - 1.1, r: 0.9, fill: r })
        ] }, u))
      ] });
    }
    case "corn":
      return /* @__PURE__ */ i.jsxs("g", { transform: "rotate(-30)", children: [
        /* @__PURE__ */ i.jsx("ellipse", { rx: 5.5, ry: 12.5, fill: n, ...H }),
        [-8, -4, 0, 4, 8].map((o) => /* @__PURE__ */ i.jsx("path", { d: `M-5,${o} Q0,${o + 1.2} 5,${o}`, stroke: r, strokeWidth: 0.7, fill: "none" }, o)),
        /* @__PURE__ */ i.jsx("path", { d: "M0,-12 L0,12", stroke: r, strokeWidth: 0.6 }),
        /* @__PURE__ */ i.jsx("path", { d: "M-1,13 C-10,6 -10,-4 -6,-11 C-6,-2 -4,6 1,12Z", fill: s, ...H }),
        /* @__PURE__ */ i.jsx("path", { d: "M1,13 C10,6 10,-2 7,-8 C6,0 4,6 -1,12Z", fill: s, ...H })
      ] });
    case "zucchini":
    case "cucumber":
      return /* @__PURE__ */ i.jsxs("g", { transform: "rotate(-40)", children: [
        /* @__PURE__ */ i.jsx("rect", { x: -5, y: -12, width: 10, height: 25, rx: 5, fill: n, ...H }),
        e === "zucchini" ? /* @__PURE__ */ i.jsx("path", { d: "M-2,-10 L-2,11 M2,-10 L2,11", stroke: r, strokeWidth: 0.9, opacity: 0.7 }) : [[-2, -6], [2, -2], [-2, 3], [2, 7]].map(([o, l], c) => /* @__PURE__ */ i.jsx("circle", { cx: o, cy: l, r: 0.8, fill: r }, c)),
        /* @__PURE__ */ i.jsx("rect", { x: -2, y: -15, width: 4, height: 4, rx: 1, fill: "#6a8a3a", ...H }),
        /* @__PURE__ */ i.jsx("ellipse", { cx: -2.5, cy: -2, rx: 1, ry: 6, fill: "#fff", opacity: 0.35 })
      ] });
    case "carrot":
      return /* @__PURE__ */ i.jsxs("g", { transform: "rotate(-25)", children: [
        /* @__PURE__ */ i.jsx("path", { d: "M0,-6 Q-4,-12 -6,-15 M0,-6 Q0,-12 1,-16 M0,-6 Q4,-11 7,-13", stroke: s, strokeWidth: 2.2, fill: "none", strokeLinecap: "round" }),
        /* @__PURE__ */ i.jsx("path", { d: "M-5,-6 Q0,-8 5,-6 Q3,4 0,14 Q-3,4 -5,-6Z", fill: n, ...H }),
        /* @__PURE__ */ i.jsx("path", { d: "M-3,-1 l2.5,0.5 M1,3 l2,0.3 M-2,7 l2,0.3", stroke: r, strokeWidth: 0.8, strokeLinecap: "round" })
      ] });
    case "asparagus":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        [-5, 0, 5].map((o, l) => /* @__PURE__ */ i.jsxs("g", { transform: `rotate(${(l - 1) * 8} ${o} 12)`, children: [
          /* @__PURE__ */ i.jsx("path", { d: `M${o - 2},13 L${o - 2},-7 Q${o},-14 ${o + 2},-7 L${o + 2},13Z`, fill: n, ...H }),
          /* @__PURE__ */ i.jsx("path", { d: `M${o - 2},-6 Q${o},-14 ${o + 2},-6 Q${o},-8 ${o - 2},-6Z`, fill: r }),
          /* @__PURE__ */ i.jsx("path", { d: `M${o - 2},0 l2,-1.5 M${o + 2},5 l-2,-1.5`, stroke: r, strokeWidth: 0.8 })
        ] }, o)),
        /* @__PURE__ */ i.jsx("rect", { x: -8, y: 6, width: 16, height: 3, fill: "#c43a3a", ...H })
      ] });
    case "rhubarb":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("path", { d: "M-9,-6 C-15,-13 -3,-18 1,-12 C7,-17 16,-8 7,-5 C10,0 -12,0 -9,-6Z", fill: s, ...H }),
        [-4, 0, 4].map((o, l) => /* @__PURE__ */ i.jsx("path", { d: `M${o - 1.8},-3 L${o - 1.5 + l},14 L${o + 1.5 + l},14 L${o + 1.8},-3Z`, fill: n, ...H }, o)),
        /* @__PURE__ */ i.jsx("path", { d: "M-4,-1 L-4,4 M0,-1 L0.5,4", stroke: r, strokeWidth: 1.2, opacity: 0.8 })
      ] });
    case "leek":
      return /* @__PURE__ */ i.jsxs("g", { transform: "rotate(-20)", children: [
        /* @__PURE__ */ i.jsx("path", { d: "M-3,-2 C-8,-10 -9,-13 -10,-15 L-6,-15 L-1,-6 L1,-14 L4,-15 L3,-4 C6,-9 9,-13 11,-14 L9,-9 L3,-2Z", fill: s, ...H }),
        /* @__PURE__ */ i.jsx("rect", { x: -3.5, y: -4, width: 7, height: 17, rx: 2, fill: n, ...H }),
        /* @__PURE__ */ i.jsx("rect", { x: -3.5, y: -4, width: 7, height: 5, fill: r, opacity: 0.7 }),
        /* @__PURE__ */ i.jsx("path", { d: "M-2,13 l-1,2 M0,13 l0,2.5 M2,13 l1,2", stroke: "#a89878", strokeWidth: 0.8 })
      ] });
    case "ramp":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("path", { d: "M-2,4 C-12,-2 -12,-12 -7,-15 C-4,-9 -3,-3 -2,4Z", fill: s, ...H }),
        /* @__PURE__ */ i.jsx("path", { d: "M2,4 C12,-2 12,-11 8,-15 C5,-9 3,-3 2,4Z", fill: s, ...H }),
        /* @__PURE__ */ i.jsx("path", { d: "M-1.5,3 L-1.5,9 M1.5,3 L1.5,9", stroke: r, strokeWidth: 2.4 }),
        /* @__PURE__ */ i.jsx("ellipse", { cy: 11, rx: 3.5, ry: 3, fill: n, ...H })
      ] });
    case "fiddlehead":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("path", { d: "M5,13 C5,5 -9,4 -9,-3 C-9,-11 5,-13 7,-5 C8,0 2,2 0,-2 C-1,-4 1,-6 2.5,-4.5", fill: "none", stroke: u2, strokeWidth: 4.4, strokeLinecap: "round" }),
        /* @__PURE__ */ i.jsx("path", { d: "M5,13 C5,5 -9,4 -9,-3 C-9,-11 5,-13 7,-5 C8,0 2,2 0,-2 C-1,-4 1,-6 2.5,-4.5", fill: "none", stroke: n, strokeWidth: 3, strokeLinecap: "round" }),
        /* @__PURE__ */ i.jsx("path", { d: "M-7,-8 l-2,-1.5 M-4,4 l-2,1", stroke: r, strokeWidth: 1.2, strokeLinecap: "round" })
      ] });
    case "pod":
      return /* @__PURE__ */ i.jsxs("g", { transform: "rotate(-30)", children: [
        /* @__PURE__ */ i.jsx("path", { d: "M-13,2 C-6,-7 6,-7 13,-2 C6,5 -6,7 -13,2Z", fill: n, ...H }),
        [-7, -2.5, 2, 6.5].map((o) => /* @__PURE__ */ i.jsx("circle", { cx: o, cy: 0, r: 2.4, fill: r, ...H, strokeWidth: 0.5 }, o)),
        /* @__PURE__ */ i.jsx("path", { d: "M13,-2 q2,-2 1,-4", stroke: n, strokeWidth: 1.4, fill: "none" })
      ] });
    case "lettuce":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("path", { d: "M0,12 C-10,12 -14,4 -12,-2 C-14,-8 -8,-12 -4,-10 C-2,-14 4,-14 5,-10 C10,-12 14,-6 12,-1 C14,5 9,12 0,12Z", fill: n, ...H }),
        /* @__PURE__ */ i.jsx("path", { d: "M0,10 C-6,10 -8,4 -7,0 C-8,-5 -3,-7 0,-5 C3,-7 8,-5 7,0 C8,4 6,10 0,10Z", fill: r, ...H }),
        /* @__PURE__ */ i.jsx("path", { d: "M0,10 L0,-4 M0,4 L-4,0 M0,6 L4,2", stroke: s, strokeWidth: 0.8, fill: "none" })
      ] });
    case "kale":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("path", { d: "M0,14 C-1,6 -2,0 -1,-6 C-6,-6 -10,-10 -8,-13 C-5,-12 -4,-14 -1,-14 C1,-15 3,-13 5,-13 C8,-14 10,-11 8,-9 C11,-7 10,-3 6,-3 C9,0 7,4 2,3 C2,7 1,10 0,14Z", fill: n, ...H }),
        /* @__PURE__ */ i.jsx("path", { d: "M-8,-1 C-12,-1 -13,4 -9,5 C-11,9 -5,10 -2,6Z", fill: n, ...H }),
        /* @__PURE__ */ i.jsx("path", { d: "M0,14 Q0,0 2,-12 M1,-3 L6,-7 M0,3 L-6,2", stroke: r, strokeWidth: 1, fill: "none" })
      ] });
    case "radicchio":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("circle", { cy: 1, r: 11.5, fill: n, ...H }),
        /* @__PURE__ */ i.jsx("path", { d: "M-7,8 Q-2,0 -6,-8 M0,11 Q2,1 0,-10 M7,8 Q3,0 7,-7", stroke: r, strokeWidth: 1.4, fill: "none" }),
        /* @__PURE__ */ i.jsx("path", { d: "M-11,1 Q-6,-2 -3,4", stroke: r, strokeWidth: 0.8, fill: "none" }),
        /* @__PURE__ */ i.jsx(Xe, { cx: -5, cy: -5 })
      ] });
    case "cabbage":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("circle", { cy: 1, r: 11.5, fill: n, ...H }),
        /* @__PURE__ */ i.jsx("path", { d: "M-11,2 C-9,-8 -2,-10 2,-10 C-4,-6 -6,2 -4,11", fill: "none", stroke: r, strokeWidth: 1 }),
        /* @__PURE__ */ i.jsx("path", { d: "M11,1 C9,-7 4,-10 0,-10 C5,-6 7,2 5,11", fill: "none", stroke: r, strokeWidth: 1 }),
        /* @__PURE__ */ i.jsx("path", { d: "M0,-10 L0,11 M0,-2 L-3,-5 M0,3 L3,0", stroke: r, strokeWidth: 0.8, opacity: 0.8 })
      ] });
    case "broccoli":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("path", { d: "M-3,2 L-4,14 L4,14 L3,2Z", fill: r, ...H }),
        [[-7, -2, 5], [0, -6, 6], [7, -2, 5], [-3, -10, 4], [4, -10, 4], [0, 1, 4.5]].map(([o, l, c], u) => /* @__PURE__ */ i.jsx("circle", { cx: o, cy: l, r: c, fill: n, ...H }, u)),
        [[-7, -3], [0, -7], [7, -3], [3, -10]].map(([o, l], c) => /* @__PURE__ */ i.jsx("circle", { cx: o, cy: l, r: 1, fill: r }, c))
      ] });
    case "cauliflower":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("path", { d: "M-13,6 C-12,-2 -8,2 -6,6 Z M13,6 C12,-2 8,2 6,6Z", fill: r, ...H }),
        /* @__PURE__ */ i.jsx("path", { d: "M-12,6 C-6,14 6,14 12,6 L0,9Z", fill: r, ...H }),
        [[-6, 0, 5], [0, -4, 6], [6, 0, 5], [-2, 4, 4], [3, 4, 4], [0, -9, 3.5]].map(([o, l, c], u) => /* @__PURE__ */ i.jsx("circle", { cx: o, cy: l, r: c, fill: n, ...H }, u))
      ] });
    case "pumpkin":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("ellipse", { cx: -5.5, cy: 2, rx: 7, ry: 10, fill: n, ...H }),
        /* @__PURE__ */ i.jsx("ellipse", { cx: 5.5, cy: 2, rx: 7, ry: 10, fill: n, ...H }),
        /* @__PURE__ */ i.jsx("ellipse", { cx: 0, cy: 2, rx: 5.5, ry: 10.5, fill: n, ...H }),
        /* @__PURE__ */ i.jsx("path", { d: "M0,-8 Q0,-12 3,-14", stroke: uo, strokeWidth: 2.4, fill: "none", strokeLinecap: "round" }),
        /* @__PURE__ */ i.jsx("path", { d: "M3,-10 q5,-3 7,1", stroke: s, strokeWidth: 1, fill: "none" }),
        /* @__PURE__ */ i.jsx("ellipse", { cx: -1.5, cy: -2, rx: 1.2, ry: 5, fill: "#fff", opacity: 0.3 })
      ] });
    case "butternut":
      return /* @__PURE__ */ i.jsxs("g", { transform: "rotate(-20)", children: [
        /* @__PURE__ */ i.jsx("path", { d: "M-3.5,-11 Q0,-13 3.5,-11 L4,-3 C10,0 10,13 0,13 C-10,13 -10,0 -4,-3Z", fill: n, ...H }),
        /* @__PURE__ */ i.jsx("path", { d: "M-5,3 Q0,1 5,3", stroke: r, strokeWidth: 0.8, fill: "none" }),
        /* @__PURE__ */ i.jsx("path", { d: "M0,-12 L0,-15", stroke: uo, strokeWidth: 2.2, strokeLinecap: "round" }),
        /* @__PURE__ */ i.jsx("ellipse", { cx: -3, cy: 4, rx: 1.4, ry: 4, fill: "#fff", opacity: 0.35 })
      ] });
    case "garlic":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("path", { d: "M0,-13 C1,-8 11,-4 10,4 C9,10 5,12 0,12 C-5,12 -9,10 -10,4 C-11,-4 -1,-8 0,-13Z", fill: n, ...H }),
        /* @__PURE__ */ i.jsx("path", { d: "M0,-8 Q-6,2 -2,12 M0,-8 Q6,2 2,12 M-4,-4 Q-10,4 -6,11 M4,-4 Q10,4 6,11", fill: "none", stroke: r, strokeWidth: 0.8, opacity: 0.75 }),
        /* @__PURE__ */ i.jsx("path", { d: "M-2,12 l-1,2 M0,12 l0,2.5 M2,12 l1,2", stroke: "#a89878", strokeWidth: 0.8 })
      ] });
    case "beet":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("path", { d: "M-1,-4 L-6,-13 M1,-4 L5,-14", stroke: r, strokeWidth: 1.4 }),
        /* @__PURE__ */ i.jsx("path", { d: "M-6,-13 C-12,-12 -11,-5 -6,-6 Z M5,-14 C11,-14 12,-7 6,-7Z", fill: s, ...H }),
        /* @__PURE__ */ i.jsx("path", { d: "M0,-5 C7,-5 10,0 9,4 C8,8 4,9 1,10 L0,15 L-1,10 C-4,9 -8,8 -9,4 C-10,0 -7,-5 0,-5Z", fill: n, ...H }),
        /* @__PURE__ */ i.jsx(Xe, { cx: -4, cy: 0 })
      ] });
    case "potato":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("path", { d: "M-12,0 C-13,-7 -3,-10 3,-9 C10,-8 13,-2 11,4 C9,10 -2,11 -7,8 C-10,6 -12,4 -12,0Z", fill: n, ...H }),
        [[-5, -3], [3, -4], [6, 3], [-2, 4]].map(([o, l], c) => /* @__PURE__ */ i.jsx("path", { d: `M${o - 1},${l} q1,-1 2,0`, stroke: r, strokeWidth: 0.9, fill: "none" }, c)),
        /* @__PURE__ */ i.jsx(Xe, { cx: -5, cy: -5 })
      ] });
    case "sweetpotato":
      return /* @__PURE__ */ i.jsxs("g", { transform: "rotate(-25)", children: [
        /* @__PURE__ */ i.jsx("path", { d: "M-14,0 C-8,-7 6,-8 14,-1 C6,6 -8,7 -14,0Z", fill: n, ...H }),
        /* @__PURE__ */ i.jsx("path", { d: "M-6,-2 l3,0.5 M2,1 l3,0.4 M-2,3 l2,0", stroke: r, strokeWidth: 0.9, strokeLinecap: "round" }),
        /* @__PURE__ */ i.jsx("ellipse", { cx: -2, cy: -3, rx: 5, ry: 1.2, fill: "#fff", opacity: 0.3 })
      ] });
    case "chestnut":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("path", { d: "M-11,4 C-11,-6 -3,-12 0,-13 C3,-12 11,-6 11,4 C11,9 -11,9 -11,4Z", fill: n, ...H }),
        /* @__PURE__ */ i.jsx("path", { d: "M-11,4 C-11,10 11,10 11,4 C6,6 -6,6 -11,4Z", fill: r, ...H }),
        /* @__PURE__ */ i.jsx("path", { d: "M0,-13 l0,-1.5", stroke: r, strokeWidth: 2, strokeLinecap: "round" }),
        /* @__PURE__ */ i.jsx(Xe, { cx: -4, cy: -4, rx: 3.5, ry: 1.6 })
      ] });
    case "artichoke":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("path", { d: "M-1.5,10 L-2,15 L2,15 L1.5,10Z", fill: n, ...H }),
        /* @__PURE__ */ i.jsx("ellipse", { cy: 0, rx: 10, ry: 11, fill: n, ...H }),
        [[-6, 6], [0, 7], [6, 6], [-7, 0], [-2, 1], [3, 1], [8, 0], [-5, -5], [0, -5], [5, -5], [-2, -10], [2, -10]].map(([o, l], c) => /* @__PURE__ */ i.jsx("path", { d: `M${o - 3},${l + 1} Q${o},${l - 4} ${o + 3},${l + 1}`, fill: "none", stroke: r, strokeWidth: 1.1 }, c))
      ] });
    case "kiwi":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("circle", { r: 12.5, fill: t.dark ?? "#6a4a2a", ...H }),
        /* @__PURE__ */ i.jsx("circle", { r: 10.5, fill: n }),
        Array.from({ length: 12 }, (o, l) => {
          const c = l * 30 * Math.PI / 180;
          return /* @__PURE__ */ i.jsx("ellipse", { cx: Math.sin(c) * 5.5, cy: -Math.cos(c) * 5.5, rx: 0.6, ry: 1.3, transform: `rotate(${l * 30} ${Math.sin(c) * 5.5} ${-Math.cos(c) * 5.5})`, fill: "#1a1a1a" }, l);
        }),
        /* @__PURE__ */ i.jsx("ellipse", { rx: 3.5, ry: 2.5, fill: r })
      ] });
    case "citrushalf":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("circle", { r: 12.5, fill: n, ...H }),
        /* @__PURE__ */ i.jsx("circle", { r: 11, fill: "#f8eedc" }),
        /* @__PURE__ */ i.jsx("circle", { r: 9.8, fill: r }),
        Array.from({ length: 8 }, (o, l) => {
          const c = l * 45 * Math.PI / 180;
          return /* @__PURE__ */ i.jsx("line", { x1: 0, y1: 0, x2: Math.sin(c) * 10, y2: -Math.cos(c) * 10, stroke: "#f8eedc", strokeWidth: 1.1 }, l);
        }),
        /* @__PURE__ */ i.jsx("circle", { r: 1.6, fill: "#f8eedc" }),
        /* @__PURE__ */ i.jsx("circle", { r: 12.5, fill: "none", ...H })
      ] });
    case "mango":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("path", { d: "M-11,4 C-13,-6 -3,-13 5,-11 C13,-8 13,4 7,9 C1,13 -8,12 -11,4Z", fill: n, ...H }),
        /* @__PURE__ */ i.jsx("path", { d: "M-9,3 C-11,-4 -4,-9 1,-9 C-3,-5 -5,1 -9,3Z", fill: r, opacity: 0.75 }),
        /* @__PURE__ */ i.jsx(pn, { d: "M5,-11 L6,-13.5" }),
        /* @__PURE__ */ i.jsx(Gt, { c: s, d: "M6,-13 Q12,-16 14,-11 Q9,-10 6,-13Z" })
      ] });
    case "pomelo":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("path", { d: "M0,-12 C7,-12 13,-6 13,2 C13,9 7,13 0,13 C-7,13 -13,9 -13,2 C-13,-6 -7,-12 0,-12Z", fill: n, ...H }),
        /* @__PURE__ */ i.jsx("ellipse", { cx: 4, cy: 5, rx: 6, ry: 5, fill: r, opacity: 0.35 }),
        /* @__PURE__ */ i.jsx(Gt, { c: s, d: "M0,-11 Q5,-17 11,-13 Q6,-9 0,-11Z" }),
        /* @__PURE__ */ i.jsx(Xe, { cx: -6, cy: -3 })
      ] });
    case "fennel":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("path", { d: "M-3,-3 L-6,-12 M0,-3 L0,-13 M3,-3 L6,-12", stroke: r, strokeWidth: 2 }),
        [[-6, -12], [0, -13], [6, -12]].map(([o, l], c) => /* @__PURE__ */ i.jsx("path", { d: `M${o},${l} l-3,-2 M${o},${l} l3,-2 M${o},${l + 2} l-3,-1 M${o},${l + 2} l3,-1`, stroke: s, strokeWidth: 1 }, c)),
        /* @__PURE__ */ i.jsx("path", { d: "M-4,-4 C-12,-2 -12,10 -4,12 C-1,13 1,13 4,12 C12,10 12,-2 4,-4Z", fill: n, ...H }),
        /* @__PURE__ */ i.jsx("path", { d: "M0,-3 Q-3,4 -1,12 M0,-3 Q3,4 1,12", stroke: r, strokeWidth: 0.8, fill: "none", opacity: 0.6 })
      ] });
    case "drop":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("path", { d: "M0,-13 C4,-6 10,-1 10,4 C10,10 5,13 0,13 C-5,13 -10,10 -10,4 C-10,-1 -4,-6 0,-13Z", fill: n, ...H }),
        /* @__PURE__ */ i.jsx("path", { d: "M-5,2 C-5,-1 -3,-4 -1,-6", stroke: r, strokeWidth: 2.2, fill: "none", strokeLinecap: "round" }),
        /* @__PURE__ */ i.jsx("path", { d: "M3,6 l1,-3 l1,2 l2,-1 l-1,3 l2,1 l-3,0 l0,2 l-2,-2 l-2,1 l1,-2 l-2,-1Z", fill: "#c43a2a", opacity: 0.85 })
      ] });
    case "pepper":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("path", { d: "M-9,-5 C-12,4 -8,12 -3,11 C-1,13 1,13 3,11 C8,12 12,4 9,-5 C6,-8 -6,-8 -9,-5Z", fill: n, ...H }),
        /* @__PURE__ */ i.jsx("path", { d: "M0,-6 Q-1,4 0,11", stroke: "#00000033", strokeWidth: 1, fill: "none" }),
        /* @__PURE__ */ i.jsx("path", { d: "M-4,-7 Q0,-9 4,-7 L2,-5 L-2,-5Z", fill: r, ...H }),
        /* @__PURE__ */ i.jsx("path", { d: "M0,-8 Q0,-12 3,-14", stroke: r, strokeWidth: 2, fill: "none", strokeLinecap: "round" }),
        /* @__PURE__ */ i.jsx(Xe, { cx: -5, cy: -1, rx: 1.5, ry: 3.5, rot: 10 })
      ] });
    case "mushroom":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("path", { d: "M-4,1 L-5,12 Q0,14 5,12 L4,1Z", fill: r, ...H }),
        /* @__PURE__ */ i.jsx("path", { d: "M-13,2 C-13,-10 13,-10 13,2 Q0,4.5 -13,2Z", fill: n, ...H }),
        /* @__PURE__ */ i.jsx("ellipse", { cx: -5, cy: -4, rx: 3, ry: 1.4, fill: "#fff", opacity: 0.35 })
      ] });
    case "vinetomato":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("path", { d: "M-12,-10 Q0,-14 12,-9 M-6,-11 L-6,-6 M3,-12 L4,-4", stroke: r, strokeWidth: 1.5, fill: "none", strokeLinecap: "round" }),
        [[-6, 0, 6], [5, 2, 6.5], [-1, 9, 5]].map(([o, l, c], u) => /* @__PURE__ */ i.jsxs("g", { children: [
          /* @__PURE__ */ i.jsx("circle", { cx: o, cy: l, r: c, fill: n, ...H }),
          /* @__PURE__ */ i.jsx("circle", { cx: o - c * 0.4, cy: l - c * 0.4, r: c * 0.22, fill: "#fff", opacity: 0.5 })
        ] }, u))
      ] });
    case "eggplant":
      return /* @__PURE__ */ i.jsxs("g", { transform: "rotate(-30)", children: [
        /* @__PURE__ */ i.jsx("path", { d: "M0,-8 C6,-8 8,-2 8,4 C8,11 4,14 0,14 C-4,14 -8,11 -8,4 C-8,-2 -6,-8 0,-8Z", fill: n, ...H }),
        /* @__PURE__ */ i.jsx("path", { d: "M-5,-8 Q0,-12 5,-8 L3,-5 L0,-7 L-3,-5Z", fill: s, ...H }),
        /* @__PURE__ */ i.jsx("path", { d: "M0,-11 L0,-15", stroke: s, strokeWidth: 2.2, strokeLinecap: "round" }),
        /* @__PURE__ */ i.jsx("ellipse", { cx: -3.5, cy: 2, rx: 1.4, ry: 5, fill: "#fff", opacity: 0.35 })
      ] });
    case "watermelon":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("path", { d: "M-13,-2 A13,13 0 0 0 13,-2Z", fill: n, ...H }),
        /* @__PURE__ */ i.jsx("path", { d: "M-11,-2 A11,11 0 0 0 11,-2Z", fill: "#f4f0d8" }),
        /* @__PURE__ */ i.jsx("path", { d: "M-10,-2 A10,10 0 0 0 10,-2Z", fill: r }),
        [[-5, 1], [0, 3], [5, 1], [-2, 6], [3, 6]].map(([o, l], c) => /* @__PURE__ */ i.jsx("ellipse", { cx: o, cy: l, rx: 0.8, ry: 1.3, fill: t.dark ?? "#1a1a1a" }, c)),
        /* @__PURE__ */ i.jsx("path", { d: "M-13,-2 L13,-2", ...H })
      ] });
    case "melon":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("circle", { cy: 1, r: 12, fill: n, ...H }),
        /* @__PURE__ */ i.jsx("path", { d: "M-9,-6 Q0,-2 9,-6 M-11,1 Q0,5 11,1 M-9,8 Q0,11 9,8 M-4,-10 Q-1,1 -5,12 M4,-10 Q1,1 5,12", stroke: r, strokeWidth: 0.9, fill: "none", opacity: 0.8 }),
        /* @__PURE__ */ i.jsx("path", { d: "M0,-11 L1,-14", stroke: s, strokeWidth: 2, strokeLinecap: "round" })
      ] });
    case "husk":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("path", { d: "M0,-13 C7,-9 12,-1 9,6 C7,11 3,13 0,13 C-3,13 -7,11 -9,6 C-12,-1 -7,-9 0,-13Z", fill: r, ...H }),
        /* @__PURE__ */ i.jsx("path", { d: "M0,-13 L0,13 M0,-13 C-5,-5 -6,5 -3,12 M0,-13 C5,-5 6,5 3,12", stroke: "#c9b07a", strokeWidth: 0.8, fill: "none" }),
        /* @__PURE__ */ i.jsx("circle", { cy: 4, r: 5, fill: n, ...H }),
        /* @__PURE__ */ i.jsx("circle", { cx: -1.6, cy: 2.4, r: 1.2, fill: "#fff", opacity: 0.6 })
      ] });
    case "morel":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("path", { d: "M-3,5 L-4,13 Q0,14.5 4,13 L3,5Z", fill: "#efe4d2", ...H }),
        /* @__PURE__ */ i.jsx("path", { d: "M0,-14 C7,-12 9,-2 7,6 Q0,8 -7,6 C-9,-2 -7,-12 0,-14Z", fill: n, ...H }),
        [[-3, -8], [2, -9], [-4, -2], [1, -3], [5, -2], [-2, 3], [3, 3]].map(([o, l], c) => /* @__PURE__ */ i.jsx("ellipse", { cx: o, cy: l, rx: 1.6, ry: 2.2, fill: r }, c))
      ] });
    case "durian":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("ellipse", { cy: 1, rx: 11, ry: 12, fill: n, ...H }),
        Array.from({ length: 14 }, (o, l) => {
          const c = l * 360 / 14;
          return /* @__PURE__ */ i.jsx("path", { d: "M-1.6,-11.5 L0,-15 L1.6,-11.5Z", fill: n, ...H, transform: `rotate(${c} 0 1)` }, l);
        }),
        [[-4, -3], [3, -5], [5, 3], [-3, 5], [0, 0]].map(([o, l], c) => /* @__PURE__ */ i.jsx("path", { d: `M${o - 1.5},${l + 1} L${o},${l - 1.5} L${o + 1.5},${l + 1}Z`, fill: r }, c)),
        /* @__PURE__ */ i.jsx("path", { d: "M0,-11 L0,-15", stroke: "#6b4423", strokeWidth: 2, strokeLinecap: "round" })
      ] });
    case "mangosteen":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("circle", { cy: 2, r: 11, fill: n, ...H }),
        /* @__PURE__ */ i.jsx("path", { d: "M0,-7 C-6,-11 -9,-6 -4,-5 C-6,-2 -1,-2 0,-4 C1,-2 6,-2 4,-5 C9,-6 6,-11 0,-7Z", fill: s, ...H }),
        /* @__PURE__ */ i.jsx("path", { d: "M0,-8 L0,-12", stroke: s, strokeWidth: 2, strokeLinecap: "round" }),
        /* @__PURE__ */ i.jsx("circle", { cx: -4, cy: -1, r: 1.8, fill: "#fff", opacity: 0.35 })
      ] });
    case "rambutan":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        Array.from({ length: 18 }, (o, l) => {
          const c = l * 360 / 18;
          return /* @__PURE__ */ i.jsx("path", { d: "M0,-9.5 Q2,-13 0.5,-15", stroke: r, strokeWidth: 1.2, fill: "none", strokeLinecap: "round", transform: `rotate(${c} 0 1)` }, l);
        }),
        /* @__PURE__ */ i.jsx("circle", { cy: 1, r: 10, fill: n, ...H }),
        [[-4, -3], [3, -4], [5, 4], [-3, 5], [0, 0]].map(([o, l], c) => /* @__PURE__ */ i.jsx("path", { d: `M${o},${l} q1.5,-2 0.5,-3.5`, stroke: r, strokeWidth: 1, fill: "none" }, c))
      ] });
    case "pricklypear":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("path", { d: "M0,-12 C7,-12 10,-4 9,4 C8,10 4,13 0,13 C-4,13 -8,10 -9,4 C-10,-4 -7,-12 0,-12Z", fill: n, ...H }),
        /* @__PURE__ */ i.jsx("ellipse", { cx: 4, cy: 4, rx: 4.5, ry: 6, fill: r, opacity: 0.5 }),
        [[-4, -6], [2, -8], [5, -2], [-6, 1], [-1, 0], [3, 5], [-4, 7], [1, 10]].map(([o, l], c) => /* @__PURE__ */ i.jsxs("g", { children: [
          /* @__PURE__ */ i.jsx("circle", { cx: o, cy: l, r: 0.9, fill: "#f4e8b0" }),
          /* @__PURE__ */ i.jsx("path", { d: `M${o},${l} l1.2,-1.2 M${o},${l} l-1.2,-1.2`, stroke: "#f4e8b0", strokeWidth: 0.5 })
        ] }, c))
      ] });
    case "koreanmelon":
      return /* @__PURE__ */ i.jsxs("g", { transform: "rotate(-20)", children: [
        /* @__PURE__ */ i.jsx("ellipse", { rx: 9.5, ry: 13, fill: n, ...H }),
        [-5, 0, 5].map((o) => /* @__PURE__ */ i.jsx("path", { d: `M${o},-12.5 Q${o * 1.3},0 ${o},12.5`, stroke: r, strokeWidth: 1.4, fill: "none" }, o)),
        /* @__PURE__ */ i.jsx("path", { d: "M0,-13 L0,-15.5", stroke: "#5a7a3a", strokeWidth: 1.8, strokeLinecap: "round" })
      ] });
    case "dates":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("path", { d: "M-11,-12 Q0,-8 11,-13", stroke: "#8a6a3a", strokeWidth: 1.4, fill: "none" }),
        [[-7, -9], [-1, -8], [6, -10], [-4, -1], [3, -2], [0, 6]].map(([o, l], c) => /* @__PURE__ */ i.jsxs("g", { children: [
          /* @__PURE__ */ i.jsx("ellipse", { cx: o, cy: l + 4, rx: 3.6, ry: 5.2, fill: c > 3 ? r : n, ...H }),
          /* @__PURE__ */ i.jsx("ellipse", { cx: o - 1.2, cy: l + 2, rx: 0.9, ry: 1.8, fill: "#fff", opacity: 0.4 })
        ] }, c))
      ] });
  }
}
function Z4({ art: e, colors: t }) {
  return G4(e, t);
}
const Q4 = { local: "rim-gold", import: "rim-copper", yearround: "rim-silver" }, V4 = { local: "field-local", import: "field-import", yearround: "field-year" };
function Y4() {
  return /* @__PURE__ */ i.jsx("svg", { width: "0", height: "0", style: { position: "absolute" }, "aria-hidden": !0, children: /* @__PURE__ */ i.jsxs("defs", { children: [
    /* @__PURE__ */ i.jsxs("linearGradient", { id: "rim-gold", x1: "0", y1: "0", x2: "1", y2: "1", children: [
      /* @__PURE__ */ i.jsx("stop", { offset: "0", stopColor: "#f6e2a2" }),
      /* @__PURE__ */ i.jsx("stop", { offset: "0.45", stopColor: "#c99a3e" }),
      /* @__PURE__ */ i.jsx("stop", { offset: "0.7", stopColor: "#8a6424" }),
      /* @__PURE__ */ i.jsx("stop", { offset: "1", stopColor: "#e2c27a" })
    ] }),
    /* @__PURE__ */ i.jsxs("linearGradient", { id: "rim-copper", x1: "0", y1: "0", x2: "1", y2: "1", children: [
      /* @__PURE__ */ i.jsx("stop", { offset: "0", stopColor: "#f4c4a0" }),
      /* @__PURE__ */ i.jsx("stop", { offset: "0.45", stopColor: "#c0703e" }),
      /* @__PURE__ */ i.jsx("stop", { offset: "0.7", stopColor: "#7e3e1e" }),
      /* @__PURE__ */ i.jsx("stop", { offset: "1", stopColor: "#dc9c72" })
    ] }),
    /* @__PURE__ */ i.jsxs("linearGradient", { id: "rim-silver", x1: "0", y1: "0", x2: "1", y2: "1", children: [
      /* @__PURE__ */ i.jsx("stop", { offset: "0", stopColor: "#ffffff" }),
      /* @__PURE__ */ i.jsx("stop", { offset: "0.45", stopColor: "#b4b8bc" }),
      /* @__PURE__ */ i.jsx("stop", { offset: "0.7", stopColor: "#70767c" }),
      /* @__PURE__ */ i.jsx("stop", { offset: "1", stopColor: "#d8dcdf" })
    ] }),
    /* @__PURE__ */ i.jsxs("radialGradient", { id: "field-local", cx: "0.35", cy: "0.3", r: "0.8", children: [
      /* @__PURE__ */ i.jsx("stop", { offset: "0", stopColor: "#fffaf0" }),
      /* @__PURE__ */ i.jsx("stop", { offset: "1", stopColor: "#efe2c4" })
    ] }),
    /* @__PURE__ */ i.jsxs("radialGradient", { id: "field-import", cx: "0.35", cy: "0.3", r: "0.8", children: [
      /* @__PURE__ */ i.jsx("stop", { offset: "0", stopColor: "#f7fbfb" }),
      /* @__PURE__ */ i.jsx("stop", { offset: "1", stopColor: "#d6e4e6" })
    ] }),
    /* @__PURE__ */ i.jsxs("radialGradient", { id: "field-year", cx: "0.35", cy: "0.3", r: "0.8", children: [
      /* @__PURE__ */ i.jsx("stop", { offset: "0", stopColor: "#f6faef" }),
      /* @__PURE__ */ i.jsx("stop", { offset: "1", stopColor: "#d9e4c8" })
    ] }),
    /* @__PURE__ */ i.jsxs("radialGradient", { id: "center-disk", cx: "0.4", cy: "0.35", r: "0.75", children: [
      /* @__PURE__ */ i.jsx("stop", { offset: "0", stopColor: "#fffaf0" }),
      /* @__PURE__ */ i.jsx("stop", { offset: "1", stopColor: "#efe4cc" })
    ] }),
    /* @__PURE__ */ i.jsxs("radialGradient", { id: "center-disk-dark", cx: "0.4", cy: "0.35", r: "0.75", children: [
      /* @__PURE__ */ i.jsx("stop", { offset: "0", stopColor: "#2e281f" }),
      /* @__PURE__ */ i.jsx("stop", { offset: "1", stopColor: "#1a1611" })
    ] }),
    /* @__PURE__ */ i.jsx("filter", { id: "pin-shadow", x: "-50%", y: "-50%", width: "200%", height: "200%", children: /* @__PURE__ */ i.jsx("feDropShadow", { dx: "0", dy: "1.6", stdDeviation: "1.6", floodColor: "#3a2a10", floodOpacity: "0.35" }) }),
    /* @__PURE__ */ i.jsx("filter", { id: "soft-shadow", x: "-20%", y: "-20%", width: "140%", height: "140%", children: /* @__PURE__ */ i.jsx("feDropShadow", { dx: "0", dy: "6", stdDeviation: "10", floodColor: "#3a2a10", floodOpacity: "0.18" }) })
  ] }) });
}
const Nu = E.memo(function({ item: t, r: n, status: r = "season" }) {
  const s = (n - 3.2) / 14.5;
  return /* @__PURE__ */ i.jsxs("g", { className: `badge s-${r}`, children: [
    r === "peak" && /* @__PURE__ */ i.jsx("circle", { className: "peak-halo", r: n + 5, fill: "none", stroke: t.colors.main, strokeWidth: 2 }),
    /* @__PURE__ */ i.jsx("circle", { r: n + 2.2, fill: `url(#${Q4[t.origin]})`, filter: "url(#pin-shadow)" }),
    /* @__PURE__ */ i.jsx("circle", { r: n - 0.3, fill: `url(#${V4[t.origin]})`, stroke: "#00000026", strokeWidth: 0.6 }),
    /* @__PURE__ */ i.jsx("g", { transform: `scale(${s})`, children: /* @__PURE__ */ i.jsx(Z4, { art: t.art, colors: t.colors }) }),
    /* @__PURE__ */ i.jsx(
      "path",
      {
        d: `M${-n * 0.72},${-n * 0.18} A${n * 0.74},${n * 0.74} 0 0 1 ${-n * 0.1},${-n * 0.73}`,
        stroke: "#fff",
        strokeWidth: n * 0.1,
        strokeLinecap: "round",
        fill: "none",
        opacity: 0.6
      }
    )
  ] });
});
function Sl({ item: e, size: t = 32, status: n }) {
  return /* @__PURE__ */ i.jsx("svg", { width: t, height: t, viewBox: "-22 -22 44 44", "aria-hidden": !0, className: "mini-badge", children: /* @__PURE__ */ i.jsx(Nu, { item: e, r: 18, status: n === "peak" ? "season" : n }) });
}
const d2 = E.createContext({ status: "loading" }), J4 = 3 * 60 * 60 * 1e3;
function q4({ children: e }) {
  const [t, n] = E.useState({ status: "loading" });
  return E.useEffect(() => {
    let r = !0;
    const s = new AbortController(), a = () => tk(s.signal).then((l) => r && n({ status: "ready", byItem: l })).catch(() => r && n((l) => l.status === "ready" ? l : { status: "error" }));
    a();
    const o = setInterval(a, J4);
    return () => {
      r = !1, s.abort(), clearInterval(o);
    };
  }, []), /* @__PURE__ */ i.jsx(d2.Provider, { value: t, children: e });
}
const ef = () => E.useContext(d2), X4 = { winter: "#e9eff2", spring: "#6a4a30", summer: "#77583a", autumn: "#6e4a2e" }, qp = {
  winter: ["#8a7a5a", "#9a8a6a", "#7a6a4e"],
  spring: ["#8fcf5a", "#a8dc6a", "#7abf4a", "#b6e27a"],
  summer: ["#4f9a3a", "#3f8a32", "#5fae44", "#6ab84a"],
  autumn: ["#c9a24a", "#b8903a", "#d9b45a", "#a88a3a"]
}, e6 = { winter: 12, spring: 30, summer: 44, autumn: 34 }, t6 = { winter: [4, 9], spring: [10, 22], summer: [20, 40], autumn: [14, 28] }, n6 = {
  winter: [],
  spring: ["#b48ad8", "#f2d24a", "#fbf6fb", "#e86a9a", "#8a9ae8"],
  summer: ["#f2c42a", "#e8503a", "#7a8ae0", "#ffffff", "#f08a3a", "#e85a9a"],
  autumn: ["#d9a42a", "#8a6ac8", "#e8c44a"]
}, Xp = ["#d9542a", "#e8962a", "#b8362a", "#c9a22a", "#a8462a"], jr = (e, t) => `rotate(${e.toFixed(2)}) translate(0 ${-t})`, r6 = E.memo(function({ soil0: t, soil1: n, plants: r, dark: s = !1 }) {
  const a = Jp(7), o = [], l = [];
  for (let f = 0; f < 12; f++) {
    const h = oo(f), d = f * 30;
    o.push(/* @__PURE__ */ i.jsx("path", { d: Sr(t, n, d, d + 30), fill: s && h === "winter" ? "#a9bac4" : X4[h] }, `soil${f}`));
    for (let k = 0; k < e6[h]; k++) {
      const b = d + a() * 30, [p, m] = t6[h], w = p + a() * (m - p), S = (a() - 0.5) * w * 0.5, j = 0.9 + a() * 0.9, C = qp[h][Math.floor(a() * qp[h].length)];
      o.push(
        /* @__PURE__ */ i.jsx("g", { transform: jr(b, n - 1), children: /* @__PURE__ */ i.jsx(
          "path",
          {
            className: "sway",
            style: { animationDelay: `${(-a() * 4).toFixed(2)}s`, animationDuration: `${(3 + a() * 2.5).toFixed(2)}s` },
            d: `M${-j},0 Q${S * 0.3 - j * 0.4},${-w * 0.55} ${S},${-w} Q${S * 0.3 + j * 0.4},${-w * 0.55} ${j},0Z`,
            fill: C
          }
        ) }, `g${f}-${k}`)
      );
    }
    const y = n6[h], g = h === "summer" ? 7 : h === "spring" ? 6 : h === "autumn" ? 4 : 0;
    for (let k = 0; k < g; k++) {
      const b = d + 2 + a() * 26, p = (h === "summer" ? 24 : 14) + a() * 16, m = y[Math.floor(a() * y.length)], w = h === "summer" && a() < 0.18, S = w ? 4.4 : 2.4 + a() * 1.2;
      l.push(
        /* @__PURE__ */ i.jsx("g", { transform: jr(b, n - 1), children: /* @__PURE__ */ i.jsxs("g", { className: "sway", style: { animationDelay: `${(-a() * 4).toFixed(2)}s` }, children: [
          /* @__PURE__ */ i.jsx("path", { d: `M0,0 Q${(a() - 0.5) * 6},${-p / 2} 0,${-p}`, stroke: "#4a8a3a", strokeWidth: 1, fill: "none" }),
          /* @__PURE__ */ i.jsx("ellipse", { cx: 2.5, cy: -p * 0.45, rx: 2.6, ry: 1.1, fill: "#5a9a3a", transform: `rotate(-30 2.5 ${-p * 0.45})` }),
          [0, 72, 144, 216, 288].map((j) => /* @__PURE__ */ i.jsx("ellipse", { cx: 0, cy: -p - S * 0.75, rx: S * 0.55, ry: S * 0.85, fill: w ? "#f2c42a" : m, transform: `rotate(${j} 0 ${-p})` }, j)),
          /* @__PURE__ */ i.jsx("circle", { cy: -p, r: S * 0.45, fill: w ? "#6a3a1a" : "#f6d24a" })
        ] }) }, `f${f}-${k}`)
      );
    }
    if (s && (h === "summer" || f === 8))
      for (let k = 0; k < 7; k++) {
        const b = d + a() * 30, p = n + 10 + a() * 50;
        l.push(
          /* @__PURE__ */ i.jsx("g", { transform: jr(b, p), children: /* @__PURE__ */ i.jsx("circle", { className: "firefly", style: { animationDelay: `${(-a() * 4).toFixed(2)}s`, animationDuration: `${(2.5 + a() * 2.5).toFixed(2)}s` }, r: 1.6, fill: "#f6e27a" }) }, `ff${f}-${k}`)
        );
      }
    if (h === "autumn")
      for (let k = 0; k < 9; k++) {
        const b = d + a() * 30, p = a() * 360, m = Xp[Math.floor(a() * Xp.length)];
        l.push(
          /* @__PURE__ */ i.jsxs("g", { transform: `${jr(b, n - 2 + a() * 6)} rotate(${p.toFixed(0)})`, children: [
            /* @__PURE__ */ i.jsx("path", { d: "M0,-3.5 C2.5,-2 2.5,2 0,3.5 C-2.5,2 -2.5,-2 0,-3.5Z", fill: m }),
            /* @__PURE__ */ i.jsx("path", { d: "M0,-3.5 L0,3.5", stroke: "#00000033", strokeWidth: 0.4 })
          ] }, `l${f}-${k}`)
        );
      }
    if (h === "winter") {
      for (let k = 0; k < 2; k++) {
        const b = d + 6 + k * 14 + a() * 6, p = 18 + a() * 12;
        l.push(
          /* @__PURE__ */ i.jsxs("g", { transform: jr(b, n - 1), children: [
            /* @__PURE__ */ i.jsx("rect", { x: -1, y: -3, width: 2, height: 3, fill: "#5a3a22" }),
            [0, 1, 2].map((m) => {
              const w = -3 - m * (p / 3.4), S = (3 - m) * 3 + 1;
              return /* @__PURE__ */ i.jsxs("g", { children: [
                /* @__PURE__ */ i.jsx("path", { d: `M${-S},${w} L0,${w - p / 2.4} L${S},${w}Z`, fill: "#2f5a42" }),
                /* @__PURE__ */ i.jsx("path", { d: `M${-S * 0.6},${w - p / 6} L0,${w - p / 2.4} L${S * 0.6},${w - p / 6}`, fill: "#f6fafc", opacity: 0.9 })
              ] }, m);
            })
          ] }, `p${f}-${k}`)
        );
      }
      for (let k = 0; k < 10; k++) {
        const b = d + a() * 30, p = n + 8 + a() * 50;
        l.push(
          /* @__PURE__ */ i.jsx("g", { transform: jr(b, p), children: /* @__PURE__ */ i.jsx("circle", { className: "snow", style: { animationDelay: `${(-a() * 6).toFixed(2)}s` }, r: 0.9 + a() * 1.3, fill: "#ffffff", stroke: "#c9d6dd", strokeWidth: 0.3 }) }, `s${f}-${k}`)
        );
      }
    }
  }
  const c = Jp(42), u = r.map((f) => {
    const h = f.angle + (c() - 0.5) * 8, d = 30 + c() * 18, y = (c() - 0.5) * 8;
    return /* @__PURE__ */ i.jsx("g", { transform: jr(h, n - 1), children: /* @__PURE__ */ i.jsxs("g", { className: "sway slow", style: { animationDelay: `${(-c() * 5).toFixed(2)}s` }, children: [
      /* @__PURE__ */ i.jsx("path", { d: `M0,0 Q${y},${-d / 2} ${y * 0.6},${-d}`, stroke: f.leaf, strokeWidth: 1.6, fill: "none" }),
      /* @__PURE__ */ i.jsx("path", { d: `M0,${-d * 0.35} C5,${-d * 0.42} 9,${-d * 0.55} 10,${-d * 0.62} C5,${-d * 0.6} 2,${-d * 0.5} 0,${-d * 0.35}Z`, fill: f.leaf }),
      /* @__PURE__ */ i.jsx("path", { d: `M0,${-d * 0.55} C-5,${-d * 0.62} -9,${-d * 0.75} -10,${-d * 0.82} C-5,${-d * 0.8} -2,${-d * 0.7} 0,${-d * 0.55}Z`, fill: f.leaf }),
      /* @__PURE__ */ i.jsx("circle", { cx: y * 0.6, cy: -d - 3, r: 4.6, fill: f.fruit, stroke: "#a8843c", strokeWidth: 0.7 }),
      /* @__PURE__ */ i.jsx("circle", { cx: y * 0.6 - 1.4, cy: -d - 4.4, r: 1.2, fill: "#fff", opacity: 0.6 })
    ] }) }, `plant-${f.id}`);
  });
  return /* @__PURE__ */ i.jsxs("g", { className: "flora", pointerEvents: "none", children: [
    o,
    u,
    l
  ] });
}), $e = {
  center: 92,
  yrIn: 98,
  yrOut: 148,
  impIn: 150,
  impOut: 262,
  locIn: 264,
  locOut: 398,
  monthIn: 400,
  monthOut: 430,
  soil0: 430,
  soil1: 446
}, s6 = {
  light: {
    band: {
      winter: ["#e3ebef", "#edf2f4"],
      spring: ["#e2eed3", "#eef4e4"],
      summer: ["#f5e6b8", "#f8efd2"],
      autumn: ["#f1d6b8", "#f6e5d2"]
    },
    month: { winter: "#b9ccd6", spring: "#b5d29a", summer: "#ecc96a", autumn: "#e0a46e" },
    year: "#f1ede2",
    base: "#fbf6ea",
    divider: "#7a5a2a",
    wedge: "#fffdf6",
    wedgeOpacity: 0.35,
    disk: "center-disk"
  },
  dark: {
    band: {
      winter: ["#1d272e", "#222c32"],
      spring: ["#1e2a1b", "#243021"],
      summer: ["#30281a", "#372f20"],
      autumn: ["#33231b", "#3a2a21"]
    },
    month: { winter: "#46606e", spring: "#4c6b38", summer: "#8a6a26", autumn: "#8a4e2c" },
    year: "#211e19",
    base: "#1c1914",
    divider: "#e8d4a8",
    wedge: "#fff4d6",
    wedgeOpacity: 0.07,
    disk: "center-disk-dark"
  }
};
function i6() {
  const e = In.filter((s) => s.origin === "local"), t = In.filter((s) => s.origin === "import"), n = In.filter((s) => s.origin === "yearround"), r = n.map((s, a) => {
    const o = a * 360 / n.length + 45, [l, c] = jn(($e.yrIn + $e.yrOut) / 2, o);
    return { item: s, anchor: o, run: [], main: !0, x: l, y: c, r: 13, angle: o };
  });
  return [
    ...Yp(e, [288, 327, 366], 17),
    ...Yp(t, [174, 210, 245], 16),
    ...r
  ];
}
function e0(e, t, n, r) {
  const { status: s } = _s(e, t);
  return !n.length || n.includes(t) ? s : c2(e).some((o) => o !== n && o.includes(t)) ? "off" : r ? s : "off";
}
function t0({ r: e }) {
  const t = e * 0.78, n = -e * 0.78;
  return /* @__PURE__ */ i.jsxs("g", { className: "sale-tag", transform: `translate(${t} ${n})`, children: [
    /* @__PURE__ */ i.jsx("circle", { r: 5.2, fill: "#c8384a", stroke: "url(#rim-gold)", strokeWidth: 1.4 }),
    /* @__PURE__ */ i.jsx("text", { y: 2.4, textAnchor: "middle", fontSize: 6.5, fontWeight: 700, fill: "#fff", children: "%" })
  ] });
}
function a6({ month: e, rot: t, visible: n, focusId: r, onHover: s, onMove: a, onLeave: o, onPick: l, onMonth: c, dark: u }) {
  var S;
  const f = E.useMemo(i6, []), h = s6[u ? "dark" : "light"], d = Nt(), y = ef(), g = E.useMemo(() => {
    const j = /* @__PURE__ */ new Set();
    if (y.status === "ready")
      for (const [C, F] of y.byItem) F.some((_) => Ld(_)) && j.add(C);
    return j;
  }, [y]), k = E.useMemo(
    () => f.filter((j) => j.item.origin === "local").map((j, C) => ({ id: `${j.item.id}-${C}`, angle: j.anchor, fruit: j.item.colors.main, leaf: j.item.colors.leaf ?? "#4a8a3a" })),
    [f]
  ), b = ((S = f.find((j) => j.item.id === r)) == null ? void 0 : S.item) ?? null, p = E.useMemo(() => {
    let j = 0, C = 0;
    for (const F of In) {
      const _ = _s(F, e).status;
      _ !== "peak" && _ !== "season" || (F.origin === "import" ? C++ : F.origin === "local" && j++);
    }
    return { local: j, imp: C };
  }, [e]), m = E.useMemo(() => {
    const j = [];
    for (let C = 0; C < 12; C++) {
      const F = oo(C), _ = C * 30, V = _ + 30;
      j.push(
        /* @__PURE__ */ i.jsx("path", { d: Sr($e.locIn, $e.locOut, _, V), fill: h.band[F][0] }, `loc${C}`),
        /* @__PURE__ */ i.jsx("path", { d: Sr($e.impIn, $e.impOut, _, V), fill: h.band[F][1] }, `imp${C}`),
        /* @__PURE__ */ i.jsx("path", { d: Sr($e.yrIn, $e.yrOut, _, V), fill: h.year }, `yr${C}`)
      );
      const [z, B] = jn($e.yrIn, _), [ne, re] = jn($e.monthOut, _);
      j.push(/* @__PURE__ */ i.jsx("line", { x1: z, y1: B, x2: ne, y2: re, stroke: h.divider, strokeOpacity: u ? 0.08 : 0.14, strokeWidth: 1 }, `div${C}`));
    }
    return j;
  }, [h, u]), w = (j) => oo(j) === "winter";
  return /* @__PURE__ */ i.jsxs("svg", { className: "wheel", viewBox: "-540 -540 1080 1080", role: "img", "aria-label": d.t.wheelLabel(d.months[e]), children: [
    /* @__PURE__ */ i.jsxs("g", { transform: `rotate(${t})`, children: [
      /* @__PURE__ */ i.jsx("circle", { r: $e.monthOut, fill: h.base, filter: "url(#soft-shadow)" }),
      m,
      /* @__PURE__ */ i.jsx("circle", { r: $e.locIn - 1, fill: "none", stroke: "#a8843c", strokeOpacity: 0.35, strokeWidth: 1.2 }),
      /* @__PURE__ */ i.jsx("circle", { r: $e.impIn - 1, fill: "none", stroke: "#a8843c", strokeOpacity: 0.35, strokeWidth: 1.2 }),
      /* @__PURE__ */ i.jsx("circle", { r: $e.locOut + 1, fill: "none", stroke: "#a8843c", strokeOpacity: 0.5, strokeWidth: 1.5 }),
      Array.from({ length: 12 }, (j, C) => {
        const [F, _] = jn(($e.monthIn + $e.monthOut) / 2, C * 30 + 15);
        return /* @__PURE__ */ i.jsxs("g", { className: "month-seg", onClick: () => c(C), children: [
          /* @__PURE__ */ i.jsx(
            "path",
            {
              d: Sr($e.monthIn, $e.monthOut, C * 30 + 0.4, C * 30 + 29.6),
              fill: h.month[oo(C)],
              opacity: C === e ? 1 : 0.7
            }
          ),
          /* @__PURE__ */ i.jsx(
            "text",
            {
              x: F,
              y: _,
              transform: `rotate(${-t} ${F} ${_})`,
              className: `month-label${C === e ? " current" : ""}${w(C) ? " cool" : ""}`,
              textAnchor: "middle",
              dominantBaseline: "central",
              children: d.mon[C].toUpperCase()
            }
          )
        ] }, `m${C}`);
      }),
      /* @__PURE__ */ i.jsx(r6, { soil0: $e.soil0, soil1: $e.soil1, plants: k, dark: u }),
      b && b.sources.map((j, C) => {
        const [F, _] = b.origin === "local" ? [$e.locIn, $e.locOut] : b.origin === "import" ? [$e.impIn, $e.impOut] : [$e.yrIn, $e.yrOut];
        return [
          [j.storage ?? [], 0.12],
          [j.months, 0.22],
          [j.peak ?? [], 0.3]
        ].flatMap(
          ([z, B], ne) => Yd(z).map(([re, X]) => /* @__PURE__ */ i.jsx(
            "path",
            {
              d: Sr(F + 2, _ - 2, re * 30 + 1, re * 30 + X * 30 - 1),
              fill: b.colors.main,
              opacity: B,
              pointerEvents: "none"
            },
            `arc${C}-${ne}-${re}`
          ))
        );
      })
    ] }),
    /* @__PURE__ */ i.jsx("path", { d: Sr($e.yrIn, $e.monthOut, -15, 15), fill: h.wedge, opacity: h.wedgeOpacity, stroke: "#a8843c", strokeOpacity: 0.55, strokeWidth: 1.2, pointerEvents: "none" }),
    /* @__PURE__ */ i.jsx("path", { d: "M0,-394 l-7,-11 l14,0Z", fill: "#a8843c", pointerEvents: "none" }),
    /* @__PURE__ */ i.jsxs("g", { transform: `rotate(${t})`, children: [
      f.map(({ item: j, x: C, y: F, r: _, run: V, main: z }, B) => {
        if (!n.has(j.id)) return null;
        const ne = e0(j, e, V, z), re = j.id === r;
        return /* @__PURE__ */ i.jsxs(
          "g",
          {
            transform: `translate(${C.toFixed(2)} ${F.toFixed(2)}) rotate(${-t})`,
            className: `pin${re ? " active" : ""}`,
            tabIndex: 0,
            role: "button",
            "aria-label": `${d.item(j).name}: ${d.t.status[ne]}`,
            onMouseEnter: (X) => s(j, X),
            onMouseMove: a,
            onMouseLeave: o,
            onFocus: () => s(j, null),
            onBlur: o,
            onClick: () => l(j),
            onKeyDown: (X) => {
              (X.key === "Enter" || X.key === " ") && (X.preventDefault(), l(j));
            },
            children: [
              /* @__PURE__ */ i.jsx("circle", { className: "pin-hit", r: _ + 2, fill: "none", pointerEvents: "all" }),
              /* @__PURE__ */ i.jsxs("g", { className: "pin-inner", pointerEvents: "none", children: [
                /* @__PURE__ */ i.jsx(Nu, { item: j, r: _, status: ne }),
                g.has(j.id) && /* @__PURE__ */ i.jsx(t0, { r: _ })
              ] })
            ]
          },
          `${j.id}-${B}`
        );
      }),
      f.filter((j) => j.item.id === r && n.has(j.item.id)).map((j, C) => /* @__PURE__ */ i.jsx("g", { transform: `translate(${j.x.toFixed(2)} ${j.y.toFixed(2)}) rotate(${-t})`, className: "pin-overlay", pointerEvents: "none", children: /* @__PURE__ */ i.jsxs("g", { className: "pin-inner", children: [
        /* @__PURE__ */ i.jsx(Nu, { item: j.item, r: j.r, status: e0(j.item, e, j.run, j.main) }),
        g.has(j.item.id) && /* @__PURE__ */ i.jsx(t0, { r: j.r })
      ] }) }, `focus-${C}`))
    ] }),
    /* @__PURE__ */ i.jsxs("g", { pointerEvents: "none", children: [
      /* @__PURE__ */ i.jsx("circle", { r: $e.center, fill: `url(#${h.disk})`, stroke: "url(#rim-gold)", strokeWidth: 5, filter: "url(#pin-shadow)" }),
      /* @__PURE__ */ i.jsx("circle", { r: $e.center - 9, fill: "none", stroke: "#a8843c", strokeOpacity: 0.4, strokeWidth: 0.8 }),
      /* @__PURE__ */ i.jsx("text", { y: -22, className: "center-kicker", textAnchor: "middle", children: d.t.kicker }),
      /* @__PURE__ */ i.jsx("text", { y: 12, className: "center-month", textAnchor: "middle", children: d.months[e] }),
      /* @__PURE__ */ i.jsx("text", { y: 38, className: "center-counts", textAnchor: "middle", children: d.t.counts(p.local, p.imp) })
    ] })
  ] });
}
const f2 = Object.fromEntries(
  Cd.filter((e) => e.tracker).map((e) => [e.tracker, { name: e.name, color: e.color ?? "#a8843c" }])
), el = (e) => {
  var t;
  return ((t = f2[e]) == null ? void 0 : t.name) ?? e;
}, Au = (e) => {
  var t;
  return ((t = f2[e]) == null ? void 0 : t.color) ?? "#a8843c";
};
function h2() {
  const { lang: e } = Nt(), t = new Intl.DateTimeFormat(e === "de" ? "de-DE" : "en-CA", { day: "numeric", month: "short" });
  return (n) => t.format(/* @__PURE__ */ new Date(`${n}T12:00:00`));
}
function o6({ rows: e, per: t }) {
  const n = h2(), r = e.map((k) => ({ r: k, c: Nn(k) })).filter((k) => k.c && k.c.per === t).map((k) => ({ store: k.r.store, t: Date.parse(k.r.observed_on), cents: k.c.cents, day: k.r.observed_on })).sort((k, b) => k.t - b.t);
  if (r.length < 2) return null;
  const s = 320, a = 120, o = { l: 40, r: 10, t: 10, b: 22 }, l = r[0].t, c = Math.max(r[r.length - 1].t, l + 7 * 864e5), u = Math.min(...r.map((k) => k.cents)), f = Math.max(...r.map((k) => k.cents)), h = Math.max(f - u, 20), d = (k) => o.l + (k - l) / (c - l) * (s - o.l - o.r), y = (k) => o.t + (1 - (k - u + h * 0.1) / (h * 1.2)) * (a - o.t - o.b), g = [...new Set(r.map((k) => k.store))];
  return /* @__PURE__ */ i.jsxs("svg", { className: "deal-chart", viewBox: `0 0 ${s} ${a}`, role: "img", "aria-label": "price history", children: [
    /* @__PURE__ */ i.jsx("line", { x1: o.l, x2: s - o.r, y1: a - o.b, y2: a - o.b, className: "axis" }),
    /* @__PURE__ */ i.jsx("text", { x: o.l - 6, y: y(f) + 4, className: "tick", textAnchor: "end", children: xi(f) }),
    f !== u && /* @__PURE__ */ i.jsx("text", { x: o.l - 6, y: y(u) + 4, className: "tick", textAnchor: "end", children: xi(u) }),
    /* @__PURE__ */ i.jsx("text", { x: o.l, y: a - 6, className: "tick", children: n(r[0].day) }),
    /* @__PURE__ */ i.jsx("text", { x: s - o.r, y: a - 6, className: "tick", textAnchor: "end", children: n(r[r.length - 1].day) }),
    g.map((k) => {
      const b = r.filter((p) => p.store === k);
      return /* @__PURE__ */ i.jsxs("g", { children: [
        b.length > 1 && /* @__PURE__ */ i.jsx(
          "polyline",
          {
            points: b.map((p) => `${d(p.t)},${y(p.cents)}`).join(" "),
            fill: "none",
            stroke: Au(k),
            strokeWidth: 1.5,
            strokeOpacity: 0.7
          }
        ),
        b.map((p, m) => /* @__PURE__ */ i.jsx("circle", { cx: d(p.t), cy: y(p.cents), r: 3.2, fill: Au(k), stroke: "var(--paper-2)", strokeWidth: 1, children: /* @__PURE__ */ i.jsx("title", { children: `${el(k)} · ${n(p.day)} · ${xi(p.cents)}/${t}` }) }, m))
      ] }, k);
    })
  ] });
}
function l6({ item: e }) {
  var y;
  const t = ef(), { t: n } = Nt(), r = h2();
  if (t.status === "loading") return /* @__PURE__ */ i.jsx("p", { className: "fine", children: n.deals.loading });
  if (t.status === "error") return /* @__PURE__ */ i.jsx("p", { className: "fine", children: n.deals.error });
  const s = t.byItem.get(e.id) ?? [], a = s.filter((g) => Ld(g)), o = /* @__PURE__ */ new Set(), l = a.filter((g) => {
    const k = `${g.store}|${g.name}|${g.price_cents}`;
    return o.has(k) ? !1 : (o.add(k), !0);
  }), c = s.map((g) => {
    var k;
    return (k = Nn(g)) == null ? void 0 : k.per;
  }).filter(Boolean), u = c.filter((g) => g === "lb").length >= c.filter((g) => g === "ea").length ? "lb" : "ea", f = s.filter((g) => {
    var k;
    return ((k = Nn(g)) == null ? void 0 : k.per) === u;
  }), h = f.reduce(
    (g, k) => !g || Nn(k).cents < Nn(g).cents ? k : g,
    null
  ), d = s.reduce((g, k) => k.observed_on < g ? k.observed_on : g, ((y = s[0]) == null ? void 0 : y.observed_on) ?? "");
  return /* @__PURE__ */ i.jsxs("div", { className: "deals", children: [
    l.length === 0 ? /* @__PURE__ */ i.jsx("p", { className: "fine", children: n.deals.none }) : /* @__PURE__ */ i.jsx("ul", { className: "deal-list", children: l.map((g) => /* @__PURE__ */ i.jsxs("li", { children: [
      /* @__PURE__ */ i.jsxs("span", { className: "deal-store", children: [
        /* @__PURE__ */ i.jsx("i", { style: { background: Au(g.store) } }),
        el(g.store)
      ] }),
      /* @__PURE__ */ i.jsx("span", { className: "deal-price", children: b1(g) }),
      /* @__PURE__ */ i.jsxs("span", { className: "deal-line", children: [
        g.name,
        g.valid_to && ` · ${n.deals.until(r(g.valid_to))}`
      ] })
    ] }, `${g.store}|${g.name}|${g.price_cents}`)) }),
    l.some((g) => !Nn(g)) && /* @__PURE__ */ i.jsx("p", { className: "fine", children: n.deals.unitNote }),
    s.length > 0 && /* @__PURE__ */ i.jsxs("div", { className: "deal-history", children: [
      /* @__PURE__ */ i.jsx("h4", { children: n.deals.history }),
      /* @__PURE__ */ i.jsx(o6, { rows: s, per: u }),
      /* @__PURE__ */ i.jsxs("p", { className: "fine", children: [
        n.deals.since(s.length, r(d)),
        h && /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
          " · ",
          n.deals.lowest(`${xi(Nn(h).cents)}/${u}`, el(h.store), r(h.observed_on))
        ] })
      ] }),
      f.length < 2 && /* @__PURE__ */ i.jsx("p", { className: "fine", children: n.deals.building })
    ] })
  ] });
}
function c6({ onPick: e, items: t }) {
  const n = ef(), r = Nt();
  if (n.status !== "ready") return /* @__PURE__ */ i.jsx("p", { className: "fine", children: n.status === "loading" ? r.t.deals.loading : r.t.deals.error });
  const s = t.map((a) => {
    const o = (n.byItem.get(a.id) ?? []).filter((c) => Ld(c));
    if (!o.length) return null;
    const l = [...o].sort((c, u) => {
      var f, h;
      return (((f = Nn(c)) == null ? void 0 : f.cents) ?? 1e9) - (((h = Nn(u)) == null ? void 0 : h.cents) ?? 1e9);
    })[0];
    return { p: a, best: l };
  }).filter(Boolean);
  return s.length ? /* @__PURE__ */ i.jsx("div", { className: "chips", children: s.map(({ p: a, best: o }) => /* @__PURE__ */ i.jsxs("button", { className: "chip deal-chip", onClick: () => e(a), children: [
    /* @__PURE__ */ i.jsx(Sl, { item: a, size: 26 }),
    r.item(a).name,
    /* @__PURE__ */ i.jsxs("span", { className: "chip-price", children: [
      b1(o),
      " · ",
      el(o.store)
    ] })
  ] }, a.id)) }) : /* @__PURE__ */ i.jsx("p", { className: "fine", children: r.t.deals.noneThisWeek });
}
const p2 = {
  maple: { fdcId: 169661, usda: "Syrups, maple", standIn: !1, per100g: { kcal: 260, carbs: 67.04, sugars: 60.46, fibre: 0, protein: 0.04, fat: 0.06, vitC: 0, vitA: 0, vitK: 0, folate: 0, vitB6: 2e-3, potassium: 212, iron: 0.11, calcium: 102, magnesium: 21 } },
  rhubarb: { fdcId: 167758, usda: "Rhubarb, raw", standIn: !1, per100g: { kcal: 21, carbs: 4.54, sugars: 1.1, fibre: 1.8, protein: 0.9, fat: 0.2, vitC: 8, vitA: 5, vitK: 29.3, folate: 7, vitB6: 0.024, potassium: 288, iron: 0.22, calcium: 86, magnesium: 12 } },
  fiddleheads: { fdcId: 169405, usda: "Fiddlehead ferns, raw", standIn: !1, per100g: { kcal: 34, carbs: 5.54, protein: 4.55, fat: 0.4, vitC: 26.6, vitA: 181, potassium: 370, iron: 1.31, calcium: 32, magnesium: 34 } },
  asparagus: { fdcId: 168389, usda: "Asparagus, raw", standIn: !1, per100g: { kcal: 20, carbs: 3.88, sugars: 1.88, fibre: 2.1, protein: 2.2, fat: 0.12, vitC: 5.6, vitA: 38, vitK: 41.6, folate: 52, vitB6: 0.091, potassium: 202, iron: 2.14, calcium: 24, magnesium: 14 } },
  strawberries: { fdcId: 167762, usda: "Strawberries, raw", standIn: !1, per100g: { kcal: 32, carbs: 7.68, sugars: 4.89, fibre: 2, protein: 0.67, fat: 0.3, vitC: 58.8, vitA: 1, vitK: 2.2, folate: 24, vitB6: 0.047, potassium: 153, iron: 0.41, calcium: 16, magnesium: 13 } },
  peas: { fdcId: 170419, usda: "Peas, green, raw", standIn: !1, per100g: { kcal: 81, carbs: 14.45, sugars: 5.67, fibre: 5.7, protein: 5.42, fat: 0.4, vitC: 40, vitA: 38, vitK: 24.8, folate: 65, vitB6: 0.169, potassium: 244, iron: 1.47, calcium: 25, magnesium: 33 } },
  lettuce: { fdcId: 169249, usda: "Lettuce, green leaf, raw", standIn: !1, per100g: { kcal: 15, carbs: 2.87, sugars: 0.78, fibre: 1.3, protein: 1.36, fat: 0.15, vitC: 9.2, vitA: 370, vitK: 126.3, folate: 38, vitB6: 0.09, potassium: 194, iron: 0.86, calcium: 36, magnesium: 13 } },
  cherries: { fdcId: 171719, usda: "Cherries, sweet, raw", standIn: !1, per100g: { kcal: 63, carbs: 16.01, sugars: 12.82, fibre: 2.1, protein: 1.06, fat: 0.2, vitC: 7, vitA: 3, vitK: 2.1, folate: 4, vitB6: 0.049, potassium: 222, iron: 0.36, calcium: 13, magnesium: 11 } },
  raspberries: { fdcId: 167755, usda: "Raspberries, raw", standIn: !1, per100g: { kcal: 52, carbs: 11.94, sugars: 4.42, fibre: 6.5, protein: 1.2, fat: 0.65, vitC: 26.2, vitA: 2, vitK: 7.8, folate: 21, vitB6: 0.055, potassium: 151, iron: 0.69, calcium: 25, magnesium: 22 } },
  blueberries: { fdcId: 171711, usda: "Blueberries, raw", standIn: !1, per100g: { kcal: 57, carbs: 14.49, sugars: 9.96, fibre: 2.4, protein: 0.74, fat: 0.33, vitC: 9.7, vitA: 3, vitK: 19.3, folate: 6, vitB6: 0.052, potassium: 77, iron: 0.28, calcium: 6, magnesium: 6 } },
  corn: { fdcId: 169998, usda: "Corn, sweet, yellow, raw", standIn: !1, per100g: { kcal: 86, carbs: 18.7, sugars: 6.26, fibre: 2, protein: 3.27, fat: 1.35, vitC: 6.8, vitA: 9, vitK: 0.3, folate: 42, vitB6: 0.093, potassium: 270, iron: 0.52, calcium: 2, magnesium: 37 } },
  zucchini: { fdcId: 169291, usda: "Squash, summer, zucchini, includes skin, raw", standIn: !1, per100g: { kcal: 17, carbs: 3.11, sugars: 2.5, fibre: 1, protein: 1.21, fat: 0.32, vitC: 17.9, vitA: 10, vitK: 4.3, folate: 24, vitB6: 0.163, potassium: 261, iron: 0.37, calcium: 16, magnesium: 18 } },
  tomatoes: { fdcId: 170457, usda: "Tomatoes, red, ripe, raw, year round average", standIn: !1, per100g: { kcal: 18, carbs: 3.89, sugars: 2.63, fibre: 1.2, protein: 0.88, fat: 0.2, vitC: 13.7, vitA: 42, vitK: 7.9, folate: 15, vitB6: 0.08, potassium: 237, iron: 0.27, calcium: 10, magnesium: 11 } },
  peaches: { fdcId: 169928, usda: "Peaches, yellow, raw", standIn: !1, per100g: { kcal: 39, carbs: 9.54, sugars: 8.39, fibre: 1.5, protein: 0.91, fat: 0.25, vitC: 6.6, vitA: 16, vitK: 2.6, folate: 4, vitB6: 0.025, potassium: 190, iron: 0.25, calcium: 6, magnesium: 9 } },
  plums: { fdcId: 169949, usda: "Plums, raw", standIn: !1, per100g: { kcal: 46, carbs: 11.42, sugars: 9.92, fibre: 1.4, protein: 0.7, fat: 0.28, vitC: 9.5, vitA: 17, vitK: 6.4, folate: 5, vitB6: 0.029, potassium: 157, iron: 0.17, calcium: 6, magnesium: 7 } },
  pears: { fdcId: 169118, usda: "Pears, raw", standIn: !1, per100g: { kcal: 57, carbs: 15.23, sugars: 9.75, fibre: 3.1, protein: 0.36, fat: 0.14, vitC: 4.3, vitA: 1, vitK: 4.4, folate: 7, vitB6: 0.029, potassium: 116, iron: 0.18, calcium: 9, magnesium: 7 } },
  apples: { fdcId: 171688, usda: "Apples, raw, with skin", standIn: !1, per100g: { kcal: 52, carbs: 13.81, sugars: 10.39, fibre: 2.4, protein: 0.26, fat: 0.17, vitC: 4.6, vitA: 3, vitK: 2.2, folate: 3, vitB6: 0.041, potassium: 107, iron: 0.12, calcium: 6, magnesium: 5 } },
  grapes: { fdcId: 174682, usda: "Grapes, american type (slip skin), raw", standIn: !1, per100g: { kcal: 67, carbs: 17.15, sugars: 16.25, fibre: 0.9, protein: 0.63, fat: 0.35, vitC: 4, vitA: 5, vitK: 14.6, folate: 4, vitB6: 0.11, potassium: 191, iron: 0.29, calcium: 14, magnesium: 5 } },
  garlic: { fdcId: 169230, usda: "Garlic, raw", standIn: !1, per100g: { kcal: 149, carbs: 33.06, sugars: 1, fibre: 2.1, protein: 6.36, fat: 0.5, vitC: 31.2, vitA: 0, vitK: 1.7, folate: 3, vitB6: 1.235, potassium: 401, iron: 1.7, calcium: 181, magnesium: 25 } },
  broccoli: { fdcId: 170379, usda: "Broccoli, raw", standIn: !1, per100g: { kcal: 34, carbs: 6.64, sugars: 1.7, fibre: 2.6, protein: 2.82, fat: 0.37, vitC: 89.2, vitA: 31, vitK: 101.6, folate: 63, vitB6: 0.175, potassium: 316, iron: 0.73, calcium: 47, magnesium: 21 } },
  cauliflower: { fdcId: 169986, usda: "Cauliflower, raw", standIn: !1, per100g: { kcal: 25, carbs: 4.97, sugars: 1.91, fibre: 2, protein: 1.92, fat: 0.28, vitC: 48.2, vitA: 0, vitK: 15.5, folate: 57, vitB6: 0.184, potassium: 299, iron: 0.42, calcium: 22, magnesium: 15 } },
  kale: { fdcId: 168421, usda: "Kale, raw", standIn: !1, per100g: { kcal: 35, carbs: 4.42, sugars: 0.99, fibre: 4.1, protein: 2.92, fat: 1.49, vitC: 93.4, vitA: 241, vitK: 389.6, folate: 62, vitB6: 0.147, potassium: 348, iron: 1.6, calcium: 254, magnesium: 33 } },
  carrots: { fdcId: 170393, usda: "Carrots, raw", standIn: !1, per100g: { kcal: 41, carbs: 9.58, sugars: 4.74, fibre: 2.8, protein: 0.93, fat: 0.24, vitC: 5.9, vitA: 835, vitK: 13.2, folate: 19, vitB6: 0.138, potassium: 320, iron: 0.3, calcium: 33, magnesium: 12 } },
  beets: { fdcId: 169145, usda: "Beets, raw", standIn: !1, per100g: { kcal: 43, carbs: 9.56, sugars: 6.76, fibre: 2.8, protein: 1.61, fat: 0.17, vitC: 4.9, vitA: 2, vitK: 0.2, folate: 109, vitB6: 0.067, potassium: 325, iron: 0.8, calcium: 16, magnesium: 23 } },
  potatoes: { fdcId: 170026, usda: "Potatoes, flesh and skin, raw", standIn: !1, per100g: { kcal: 77, carbs: 17.49, sugars: 0.82, fibre: 2.1, protein: 2.05, fat: 0.09, vitC: 19.7, vitA: 0, vitK: 2, folate: 15, vitB6: 0.298, potassium: 425, iron: 0.81, calcium: 12, magnesium: 23 } },
  onions: { fdcId: 17e4, usda: "Onions, raw", standIn: !1, per100g: { kcal: 40, carbs: 9.34, sugars: 4.24, fibre: 1.7, protein: 1.1, fat: 0.1, vitC: 7.4, vitA: 0, vitK: 0.4, folate: 19, vitB6: 0.12, potassium: 146, iron: 0.21, calcium: 23, magnesium: 10 } },
  leeks: { fdcId: 169246, usda: "Leeks, (bulb and lower leaf-portion), raw", standIn: !1, per100g: { kcal: 61, carbs: 14.15, sugars: 3.9, fibre: 1.8, protein: 1.5, fat: 0.3, vitC: 12, vitA: 83, vitK: 47, folate: 64, vitB6: 0.233, potassium: 180, iron: 2.1, calcium: 59, magnesium: 28 } },
  sweetpotato: { fdcId: 168482, usda: "Sweet potato, raw, unprepared", standIn: !1, per100g: { kcal: 86, carbs: 20.12, sugars: 4.18, fibre: 3, protein: 1.57, fat: 0.05, vitC: 2.4, vitA: 709, vitK: 1.8, folate: 11, vitB6: 0.209, potassium: 337, iron: 0.61, calcium: 30, magnesium: 25 } },
  pumpkin: { fdcId: 168448, usda: "Pumpkin, raw", standIn: !1, per100g: { kcal: 26, carbs: 6.5, sugars: 2.76, fibre: 0.5, protein: 1, fat: 0.1, vitC: 9, vitA: 426, vitK: 1.1, folate: 16, vitB6: 0.061, potassium: 340, iron: 0.8, calcium: 21, magnesium: 12 } },
  squash: { fdcId: 169295, usda: "Squash, winter, butternut, raw", standIn: !1, per100g: { kcal: 45, carbs: 11.69, sugars: 2.2, fibre: 2, protein: 1, fat: 0.1, vitC: 21, vitA: 532, vitK: 1.1, folate: 27, vitB6: 0.154, potassium: 352, iron: 0.7, calcium: 48, magnesium: 34 } },
  brussels: { fdcId: 170383, usda: "Brussels sprouts, raw", standIn: !1, per100g: { kcal: 43, carbs: 8.95, sugars: 2.2, fibre: 3.8, protein: 3.38, fat: 0.3, vitC: 85, vitA: 38, vitK: 177, folate: 61, vitB6: 0.219, potassium: 389, iron: 1.4, calcium: 42, magnesium: 23 } },
  cranberries: { fdcId: 171722, usda: "Cranberries, raw", standIn: !1, per100g: { kcal: 46, carbs: 11.97, sugars: 4.27, fibre: 3.6, protein: 0.46, fat: 0.13, vitC: 14, vitA: 3, vitK: 5, folate: 1, vitB6: 0.057, potassium: 80, iron: 0.23, calcium: 8, magnesium: 6 } },
  cabbage: { fdcId: 169975, usda: "Cabbage, raw", standIn: !1, per100g: { kcal: 25, carbs: 5.8, sugars: 3.2, fibre: 2.5, protein: 1.28, fat: 0.1, vitC: 36.6, vitA: 5, vitK: 76, folate: 43, vitB6: 0.124, potassium: 170, iron: 0.47, calcium: 40, magnesium: 12 } },
  parsnips: { fdcId: 170417, usda: "Parsnips, raw", standIn: !1, per100g: { kcal: 75, carbs: 17.99, sugars: 4.8, fibre: 4.9, protein: 1.2, fat: 0.3, vitC: 17, vitA: 0, vitK: 22.5, folate: 67, vitB6: 0.09, potassium: 375, iron: 0.59, calcium: 36, magnesium: 29 } },
  mushrooms: { fdcId: 168434, usda: "Mushrooms, brown, italian, or crimini, raw", standIn: !1, per100g: { kcal: 22, carbs: 4.3, sugars: 1.72, fibre: 0.6, protein: 2.5, fat: 0.1, vitC: 0, vitA: 0, vitK: 0, folate: 25, vitB6: 0.11, potassium: 448, iron: 0.4, calcium: 18, magnesium: 9 } },
  cucumbers: { fdcId: 168409, usda: "Cucumber, with peel, raw", standIn: !1, per100g: { kcal: 15, carbs: 3.63, sugars: 1.67, fibre: 0.5, protein: 0.65, fat: 0.11, vitC: 2.8, vitA: 5, vitK: 16.4, folate: 7, vitB6: 0.04, potassium: 147, iron: 0.28, calcium: 16, magnesium: 13 } },
  peppers: { fdcId: 169383, usda: "Peppers, sweet, yellow, raw", standIn: !1, per100g: { kcal: 27, carbs: 6.32, fibre: 0.9, protein: 1, fat: 0.21, vitC: 183.5, vitA: 10, folate: 26, vitB6: 0.168, potassium: 212, iron: 0.46, calcium: 11, magnesium: 12 } },
  vinetomatoes: { fdcId: 170457, usda: "Tomatoes, red, ripe, raw, year round average", standIn: !1, per100g: { kcal: 18, carbs: 3.89, sugars: 2.63, fibre: 1.2, protein: 0.88, fat: 0.2, vitC: 13.7, vitA: 42, vitK: 7.9, folate: 15, vitB6: 0.08, potassium: 237, iron: 0.27, calcium: 10, magnesium: 11 } },
  figs: { fdcId: 173021, usda: "Figs, raw", standIn: !1, per100g: { kcal: 74, carbs: 19.18, sugars: 16.26, fibre: 2.9, protein: 0.75, fat: 0.3, vitC: 2, vitA: 7, vitK: 4.7, folate: 6, vitB6: 0.113, potassium: 232, iron: 0.37, calcium: 35, magnesium: 17 } },
  persimmons: { fdcId: 169941, usda: "Persimmons, japanese, raw", standIn: !1, per100g: { kcal: 70, carbs: 18.59, sugars: 12.53, fibre: 3.6, protein: 0.58, fat: 0.19, vitC: 7.5, vitA: 81, vitK: 2.6, folate: 8, vitB6: 0.1, potassium: 161, iron: 0.15, calcium: 8, magnesium: 9 } },
  pomegranates: { fdcId: 169134, usda: "Pomegranates, raw", standIn: !1, per100g: { kcal: 83, carbs: 18.7, sugars: 13.67, fibre: 4, protein: 1.67, fat: 1.17, vitC: 10.2, vitA: 0, vitK: 16.4, folate: 38, vitB6: 0.075, potassium: 236, iron: 0.3, calcium: 10, magnesium: 12 } },
  chestnuts: { fdcId: 170575, usda: "Nuts, chestnuts, european, raw, peeled", standIn: !1, per100g: { kcal: 196, carbs: 44.17, protein: 1.63, fat: 1.25, vitC: 40.2, vitA: 1, folate: 58, vitB6: 0.352, potassium: 484, iron: 0.94, calcium: 19, magnesium: 30 } },
  asianpears: { fdcId: 168177, usda: "Pears, asian, raw", standIn: !1, per100g: { kcal: 42, carbs: 10.65, sugars: 7.05, fibre: 3.6, protein: 0.5, fat: 0.23, vitC: 3.8, vitA: 0, vitK: 4.5, folate: 8, vitB6: 0.022, potassium: 121, iron: 0, calcium: 4, magnesium: 8 } },
  clementines: { fdcId: 169105, usda: "Tangerines, (mandarin oranges), raw", standIn: !1, per100g: { kcal: 53, carbs: 13.34, sugars: 10.58, fibre: 1.8, protein: 0.81, fat: 0.31, vitC: 26.7, vitA: 34, vitK: 0, folate: 16, vitB6: 0.078, potassium: 166, iron: 0.15, calcium: 37, magnesium: 12 } },
  pomelo: { fdcId: 167754, usda: "Pummelo, raw", standIn: !1, per100g: { kcal: 38, carbs: 9.62, fibre: 1, protein: 0.76, fat: 0.04, vitC: 61, vitA: 0, vitB6: 0.036, potassium: 216, iron: 0.11, calcium: 4, magnesium: 6 } },
  radicchio: { fdcId: 168564, usda: "Radicchio, raw", standIn: !1, per100g: { kcal: 23, carbs: 4.48, sugars: 0.6, fibre: 0.9, protein: 1.43, fat: 0.25, vitC: 8, vitA: 1, vitK: 255.2, folate: 60, vitB6: 0.057, potassium: 302, iron: 0.57, calcium: 19, magnesium: 13 } },
  fennel: { fdcId: 169385, usda: "Fennel, bulb, raw", standIn: !1, per100g: { kcal: 31, carbs: 7.3, sugars: 3.93, fibre: 3.1, protein: 1.24, fat: 0.2, vitC: 12, vitA: 48, vitK: 62.8, folate: 27, vitB6: 0.047, potassium: 414, iron: 0.73, calcium: 49, magnesium: 17 } },
  chileancherries: { fdcId: 171719, usda: "Cherries, sweet, raw", standIn: !1, per100g: { kcal: 63, carbs: 16.01, sugars: 12.82, fibre: 2.1, protein: 1.06, fat: 0.2, vitC: 7, vitA: 3, vitK: 2.1, folate: 4, vitB6: 0.049, potassium: 222, iron: 0.36, calcium: 13, magnesium: 11 } },
  kiwi: { fdcId: 168153, usda: "Kiwifruit, green, raw", standIn: !1, per100g: { kcal: 61, carbs: 14.66, sugars: 8.99, fibre: 3, protein: 1.14, fat: 0.52, vitC: 92.7, vitA: 4, vitK: 40.3, folate: 25, vitB6: 0.063, potassium: 312, iron: 0.31, calcium: 34, magnesium: 17 } },
  meyer: { fdcId: 167746, usda: "Lemons, raw, without peel", standIn: !0, per100g: { kcal: 29, carbs: 9.32, sugars: 2.5, fibre: 2.8, protein: 1.1, fat: 0.3, vitC: 53, vitA: 1, vitK: 0, folate: 11, vitB6: 0.08, potassium: 138, iron: 0.6, calcium: 26, magnesium: 8 } },
  caracara: { fdcId: 169917, usda: "Oranges, raw, navels", standIn: !0, per100g: { kcal: 49, carbs: 12.54, sugars: 8.5, fibre: 2.2, protein: 0.91, fat: 0.15, vitC: 59.1, vitA: 12, vitK: 0, folate: 34, vitB6: 0.079, potassium: 166, iron: 0.13, calcium: 43, magnesium: 11 } },
  bloodoranges: { fdcId: 169097, usda: "Oranges, raw, all commercial varieties", standIn: !0, per100g: { kcal: 47, carbs: 11.75, sugars: 9.35, fibre: 2.4, protein: 0.94, fat: 0.12, vitC: 53.2, vitA: 11, vitK: 0, folate: 30, vitB6: 0.06, potassium: 181, iron: 0.1, calcium: 40, magnesium: 10 } },
  sumo: { fdcId: 169105, usda: "Tangerines, (mandarin oranges), raw", standIn: !0, per100g: { kcal: 53, carbs: 13.34, sugars: 10.58, fibre: 1.8, protein: 0.81, fat: 0.31, vitC: 26.7, vitA: 34, vitK: 0, folate: 16, vitB6: 0.078, potassium: 166, iron: 0.15, calcium: 37, magnesium: 12 } },
  artichokes: { fdcId: 169205, usda: "Artichokes, (globe or french), raw", standIn: !1, per100g: { kcal: 47, carbs: 10.51, sugars: 0.99, fibre: 5.4, protein: 3.27, fat: 0.15, vitC: 11.7, vitA: 1, vitK: 14.8, folate: 68, vitB6: 0.116, potassium: 370, iron: 1.28, calcium: 44, magnesium: 60 } },
  ataulfo: { fdcId: 169910, usda: "Mangos, raw", standIn: !0, per100g: { kcal: 60, carbs: 14.98, sugars: 13.66, fibre: 1.6, protein: 0.82, fat: 0.38, vitC: 36.4, vitA: 54, vitK: 4.2, folate: 43, vitB6: 0.119, potassium: 168, iron: 0.16, calcium: 11, magnesium: 10 } },
  alphonso: { fdcId: 169910, usda: "Mangos, raw", standIn: !0, per100g: { kcal: 60, carbs: 14.98, sugars: 13.66, fibre: 1.6, protein: 0.82, fat: 0.38, vitC: 36.4, vitA: 54, vitK: 4.2, folate: 43, vitB6: 0.119, potassium: 168, iron: 0.16, calcium: 11, magnesium: 10 } },
  fava: { fdcId: 170377, usda: "Broadbeans, immature seeds, raw", standIn: !1, per100g: { kcal: 72, carbs: 11.7, fibre: 4.2, protein: 5.6, fat: 0.6, vitC: 33, vitA: 18, folate: 96, vitB6: 0.038, potassium: 250, iron: 1.9, calcium: 22, magnesium: 38 } },
  lychee: { fdcId: 169086, usda: "Litchis, raw", standIn: !1, per100g: { kcal: 66, carbs: 16.53, sugars: 15.23, fibre: 1.3, protein: 0.83, fat: 0.44, vitC: 71.5, vitA: 0, vitK: 0.4, folate: 14, vitB6: 0.1, potassium: 171, iron: 0.31, calcium: 5, magnesium: 10 } },
  apricots: { fdcId: 171697, usda: "Apricots, raw", standIn: !1, per100g: { kcal: 48, carbs: 11.12, sugars: 9.24, fibre: 2, protein: 1.4, fat: 0.39, vitC: 10, vitA: 96, vitK: 3.3, folate: 9, vitB6: 0.054, potassium: 259, iron: 0.39, calcium: 13, magnesium: 10 } },
  beans: { fdcId: 169961, usda: "Beans, snap, green, raw", standIn: !1, per100g: { kcal: 31, carbs: 6.97, sugars: 3.26, fibre: 2.7, protein: 1.83, fat: 0.22, vitC: 12.2, vitA: 35, vitK: 43, folate: 33, vitB6: 0.141, potassium: 211, iron: 1.03, calcium: 37, magnesium: 25 } },
  radishes: { fdcId: 169276, usda: "Radishes, raw", standIn: !1, per100g: { kcal: 16, carbs: 3.4, sugars: 1.86, fibre: 1.6, protein: 0.68, fat: 0.1, vitC: 14.8, vitA: 0, vitK: 1.3, folate: 25, vitB6: 0.071, potassium: 233, iron: 0.34, calcium: 25, magnesium: 10 } },
  spinach: { fdcId: 168462, usda: "Spinach, raw", standIn: !1, per100g: { kcal: 23, carbs: 3.63, sugars: 0.42, fibre: 2.2, protein: 2.86, fat: 0.39, vitC: 28.1, vitA: 469, vitK: 482.9, folate: 194, vitB6: 0.195, potassium: 558, iron: 2.71, calcium: 99, magnesium: 79 } },
  eggplant: { fdcId: 169228, usda: "Eggplant, raw", standIn: !1, per100g: { kcal: 25, carbs: 5.88, sugars: 3.53, fibre: 3, protein: 0.98, fat: 0.18, vitC: 2.2, vitA: 1, vitK: 3.5, folate: 22, vitB6: 0.084, potassium: 229, iron: 0.23, calcium: 9, magnesium: 14 } },
  celery: { fdcId: 169988, usda: "Celery, raw", standIn: !1, per100g: { kcal: 14, carbs: 2.97, sugars: 1.34, fibre: 1.6, protein: 0.69, fat: 0.17, vitC: 3.1, vitA: 22, vitK: 29.3, folate: 36, vitB6: 0.074, potassium: 260, iron: 0.2, calcium: 40, magnesium: 11 } },
  watermelon: { fdcId: 167765, usda: "Watermelon, raw", standIn: !1, per100g: { kcal: 30, carbs: 7.55, sugars: 6.2, fibre: 0.4, protein: 0.61, fat: 0.15, vitC: 8.1, vitA: 28, vitK: 0.1, folate: 3, vitB6: 0.045, potassium: 112, iron: 0.24, calcium: 7, magnesium: 10 } },
  cantaloupe: { fdcId: 169092, usda: "Melons, cantaloupe, raw", standIn: !1, per100g: { kcal: 34, carbs: 8.16, sugars: 7.86, fibre: 0.9, protein: 0.84, fat: 0.19, vitC: 36.7, vitA: 169, vitK: 2.5, folate: 21, vitB6: 0.072, potassium: 267, iron: 0.21, calcium: 9, magnesium: 12 } },
  nectarines: { fdcId: 169914, usda: "Nectarines, raw", standIn: !1, per100g: { kcal: 44, carbs: 10.55, sugars: 7.89, fibre: 1.7, protein: 1.06, fat: 0.32, vitC: 5.4, vitA: 17, vitK: 2.2, folate: 5, vitB6: 0.025, potassium: 201, iron: 0.28, calcium: 6, magnesium: 9 } },
  currants: { fdcId: 173964, usda: "Currants, red and white, raw", standIn: !1, per100g: { kcal: 56, carbs: 13.8, sugars: 7.37, fibre: 4.3, protein: 1.4, fat: 0.2, vitC: 41, vitA: 2, vitK: 11, folate: 8, vitB6: 0.07, potassium: 275, iron: 1, calcium: 33, magnesium: 13 } },
  gooseberries: { fdcId: 173030, usda: "Gooseberries, raw", standIn: !1, per100g: { kcal: 44, carbs: 10.18, fibre: 4.3, protein: 0.88, fat: 0.58, vitC: 27.7, vitA: 15, folate: 6, vitB6: 0.08, potassium: 198, iron: 0.31, calcium: 25, magnesium: 10 } },
  rutabaga: { fdcId: 168454, usda: "Rutabagas, raw", standIn: !1, per100g: { kcal: 37, carbs: 8.62, sugars: 4.46, fibre: 2.3, protein: 1.08, fat: 0.16, vitC: 25, vitA: 0, vitK: 0.3, folate: 21, vitB6: 0.1, potassium: 305, iron: 0.44, calcium: 43, magnesium: 20 } },
  bokchoy: { fdcId: 170390, usda: "Cabbage, chinese (pak-choi), raw", standIn: !1, per100g: { kcal: 13, carbs: 2.18, sugars: 1.18, fibre: 1, protein: 1.5, fat: 0.2, vitC: 45, vitA: 223, vitK: 45.5, folate: 66, vitB6: 0.194, potassium: 252, iron: 0.8, calcium: 105, magnesium: 19 } },
  rapini: { fdcId: 170381, usda: "Broccoli raab, raw", standIn: !1, per100g: { kcal: 22, carbs: 2.85, sugars: 0.38, fibre: 2.7, protein: 3.17, fat: 0.49, vitC: 20.2, vitA: 131, vitK: 224, folate: 83, vitB6: 0.171, potassium: 196, iron: 2.14, calcium: 108, magnesium: 22 } },
  daikon: { fdcId: 168451, usda: "Radishes, oriental, raw", standIn: !1, per100g: { kcal: 18, carbs: 4.1, sugars: 2.5, fibre: 1.6, protein: 0.6, fat: 0.1, vitC: 22, vitA: 0, vitK: 0.3, folate: 28, vitB6: 0.046, potassium: 227, iron: 0.4, calcium: 27, magnesium: 16 } },
  morels: { fdcId: 168423, usda: "Mushrooms, morel, raw", standIn: !1, per100g: { kcal: 31, carbs: 5.1, sugars: 0.6, fibre: 2.8, protein: 3.12, fat: 0.57, vitA: 0, folate: 9, vitB6: 0.136, potassium: 411, iron: 12.18, calcium: 43, magnesium: 19 } },
  chanterelles: { fdcId: 168422, usda: "Mushrooms, Chanterelle, raw", standIn: !1, per100g: { kcal: 32, carbs: 6.86, sugars: 1.16, fibre: 3.8, protein: 1.49, fat: 0.53, folate: 2, vitB6: 0.044, potassium: 506, iron: 3.47, calcium: 15, magnesium: 13 } },
  quince: { fdcId: 168163, usda: "Quinces, raw", standIn: !1, per100g: { kcal: 57, carbs: 15.3, fibre: 1.9, protein: 0.4, fat: 0.1, vitC: 15, vitA: 2, folate: 3, vitB6: 0.04, potassium: 197, iron: 0.7, calcium: 11, magnesium: 8 } },
  jujube: { fdcId: 168151, usda: "Jujube, raw", standIn: !1, per100g: { kcal: 79, carbs: 20.23, protein: 1.2, fat: 0.2, vitC: 69, vitA: 2, vitB6: 0.081, potassium: 250, iron: 0.48, calcium: 21, magnesium: 10 } },
  cherimoya: { fdcId: 173953, usda: "Cherimoya, raw", standIn: !1, per100g: { kcal: 75, carbs: 17.71, sugars: 12.87, fibre: 3, protein: 1.57, fat: 0.68, vitC: 12.6, vitA: 0, folate: 23, vitB6: 0.257, potassium: 287, iron: 0.27, calcium: 10, magnesium: 17 } },
  durian: { fdcId: 168192, usda: "Durian, raw or frozen", standIn: !1, per100g: { kcal: 147, carbs: 27.09, fibre: 3.8, protein: 1.47, fat: 5.33, vitC: 19.7, vitA: 2, vitB6: 0.316, potassium: 436, iron: 0.43, calcium: 6, magnesium: 30 } },
  longan: { fdcId: 169089, usda: "Longans, raw", standIn: !1, per100g: { kcal: 60, carbs: 15.14, fibre: 1.1, protein: 1.31, fat: 0.1, vitC: 84, potassium: 266, iron: 0.13, calcium: 1, magnesium: 10 } },
  pricklypear: { fdcId: 167750, usda: "Prickly pears, raw", standIn: !1, per100g: { kcal: 41, carbs: 9.57, fibre: 3.6, protein: 0.73, fat: 0.51, vitC: 14, vitA: 2, folate: 6, vitB6: 0.06, potassium: 220, iron: 0.3, calcium: 56, magnesium: 85 } },
  groundcherries: { fdcId: 173043, usda: "Groundcherries, (cape-gooseberries or poha), raw", standIn: !0, per100g: { kcal: 53, carbs: 11.2, protein: 1.9, fat: 0.7, vitC: 11, vitA: 36, iron: 1, calcium: 9 } },
  koreanmelon: { fdcId: 169911, usda: "Melons, honeydew, raw", standIn: !0, per100g: { kcal: 36, carbs: 9.09, sugars: 8.12, fibre: 0.8, protein: 0.54, fat: 0.14, vitC: 18, vitA: 3, vitK: 2.9, folate: 19, vitB6: 0.088, potassium: 228, iron: 0.17, calcium: 6, magnesium: 10 } }
}, n0 = {
  fat: 75,
  fibre: 28,
  sugars: 100,
  vitC: 90,
  vitA: 900,
  vitK: 120,
  folate: 400,
  vitB6: 1.7,
  potassium: 3400,
  iron: 18,
  calcium: 1300,
  magnesium: 420
}, u6 = {
  kcal: "kcal",
  carbs: "g",
  sugars: "g",
  fibre: "g",
  protein: "g",
  fat: "g",
  vitC: "mg",
  vitA: "µg",
  vitK: "µg",
  folate: "µg",
  vitB6: "mg",
  potassium: "mg",
  iron: "mg",
  calcium: "mg",
  magnesium: "mg"
}, d6 = ["vitC", "vitA", "vitK", "folate", "vitB6", "potassium", "magnesium", "iron", "calcium"], m2 = (e, t) => t == null || !n0[e] ? null : t / n0[e] * 100;
function li(e, t) {
  const n = e >= 100 ? 0 : e >= 10 || e >= 1 ? 1 : 2;
  return e.toLocaleString(t === "de" ? "de-DE" : "en-CA", { maximumFractionDigits: n });
}
function f6({ item: e }) {
  const { t, lang: n } = Nt(), r = p2[e.id];
  if (!r) return /* @__PURE__ */ i.jsx("p", { className: "fine", children: t.nutrition.none });
  const s = r.per100g, a = ["carbs", "sugars", "fibre", "protein", "fat"], o = d6.map((l) => ({ k: l, pct: m2(l, s[l]) })).filter((l) => l.pct != null && l.pct >= 1).sort((l, c) => c.pct - l.pct).slice(0, 5);
  return /* @__PURE__ */ i.jsxs("div", { className: "nutrition", children: [
    /* @__PURE__ */ i.jsxs("div", { className: "nut-head", children: [
      /* @__PURE__ */ i.jsx("span", { className: "nut-kcal", children: s.kcal != null ? li(s.kcal, n) : "–" }),
      /* @__PURE__ */ i.jsx("span", { className: "nut-kcal-unit", children: "kcal" }),
      /* @__PURE__ */ i.jsx("span", { className: "nut-per", children: t.nutrition.per100 })
    ] }),
    /* @__PURE__ */ i.jsx("dl", { className: "nut-macros", children: a.map((l) => /* @__PURE__ */ i.jsxs("div", { className: l === "sugars" ? "sub" : "", children: [
      /* @__PURE__ */ i.jsx("dt", { children: t.nutrition.names[l] }),
      /* @__PURE__ */ i.jsx("dd", { children: s[l] != null ? `${li(s[l], n)} g` : "–" })
    ] }, l)) }),
    o.length > 0 && /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
      /* @__PURE__ */ i.jsx("h4", { children: t.nutrition.micros }),
      /* @__PURE__ */ i.jsx("ul", { className: "nut-micros", children: o.map(({ k: l, pct: c }) => /* @__PURE__ */ i.jsxs("li", { children: [
        /* @__PURE__ */ i.jsx("span", { className: "nut-name", children: t.nutrition.names[l] }),
        /* @__PURE__ */ i.jsx("span", { className: "nut-bar", "aria-hidden": !0, children: /* @__PURE__ */ i.jsx("i", { style: { width: `${Math.min(100, c)}%` } }) }),
        /* @__PURE__ */ i.jsxs("span", { className: "nut-pct", children: [
          li(c, n),
          " %",
          /* @__PURE__ */ i.jsxs("small", { children: [
            " · ",
            li(s[l], n),
            " ",
            u6[l]
          ] })
        ] })
      ] }, l)) })
    ] }),
    r.standIn && /* @__PURE__ */ i.jsx("p", { className: "note", children: t.nutrition.standIn(r.usda) }),
    /* @__PURE__ */ i.jsx("p", { className: "fine", children: t.nutrition.source(r.usda, r.fdcId) })
  ] });
}
function h6({ items: e, onPick: t }) {
  const n = Nt(), s = ["vitC", "fibre", "potassium"].map((a) => {
    const o = e.map((l) => {
      var c;
      return { p: l, pct: m2(a, (c = p2[l.id]) == null ? void 0 : c.per100g[a]) };
    }).filter((l) => l.pct != null && l.pct > 0).sort((l, c) => c.pct - l.pct).slice(0, 3);
    return { k: a, top: o };
  }).filter((a) => a.top.length);
  return s.length ? /* @__PURE__ */ i.jsxs("div", { className: "nut-stars", children: [
    s.map(({ k: a, top: o }) => /* @__PURE__ */ i.jsxs("div", { className: "nut-star-row", children: [
      /* @__PURE__ */ i.jsx("span", { className: "nut-star-label", children: n.t.nutrition.names[a] }),
      /* @__PURE__ */ i.jsx("div", { className: "chips", children: o.map(({ p: l, pct: c }) => /* @__PURE__ */ i.jsxs("button", { className: "chip", onClick: () => t(l), children: [
        /* @__PURE__ */ i.jsx(Sl, { item: l, size: 22 }),
        n.item(l).name,
        /* @__PURE__ */ i.jsxs("span", { className: "chip-price", children: [
          li(c, n.lang),
          " %"
        ] })
      ] }, l.id)) })
    ] }, a)),
    /* @__PURE__ */ i.jsx("p", { className: "fine", children: n.t.nutrition.starsNote })
  ] }) : null;
}
const p6 = {
  "monash-list": { label: "Monash University: High and low FODMAP foods", url: "https://www.monashfodmap.com/about-fodmap-and-ibs/high-and-low-fodmap-foods/", date: "" },
  "monash-fibre": { label: "Monash University blog: Getting enough fibre", url: "https://www.monashfodmap.com/blog/getting-enough-fibre/", date: "2021-01" },
  "ge-fruit": { label: "George Eats: Low FODMAP fruits (Monash app data)", url: "https://georgeats.com/posts/resources/low-fodmap-fruits-recipes-that-use-them/", date: "2026-08" },
  "ge-apples": { label: "George Eats: Are apples low FODMAP? (Monash app data)", url: "https://georgeats.com/posts/resources/are-apples-low-fodmap/", date: "2026-08" },
  "ge-celery": { label: "George Eats: Is celery low FODMAP? (Monash app data)", url: "https://georgeats.com/posts/resources/is-celery-low-fodmap/", date: "2026-08" },
  "ge-potatoes": { label: "George Eats: Are potatoes low FODMAP? (Monash app data)", url: "https://georgeats.com/posts/resources/are-potatoes-low-fodmap/", date: "2026-08" },
  "ge-kale": { label: "George Eats: Is kale low FODMAP? (Monash app data)", url: "https://georgeats.com/posts/resources/is-kale-low-fodmap/", date: "2026-08" },
  "ge-greenbeans": { label: "George Eats: Low FODMAP green beans (Monash app data)", url: "https://georgeats.com/recipes/low-fodmap-green-beans/", date: "2026-08" },
  "ge-carrots": { label: "George Eats: Are carrots low FODMAP? (Monash app data)", url: "https://georgeats.com/posts/resources/are-carrots-low-fodmap/", date: "2026-08" },
  "ge-cabbage": { label: "George Eats: Low FODMAP spring roll filling (Monash app data)", url: "https://georgeats.com/recipes/low-fodmap-spring-roll-filling-vegan/", date: "2026-08" },
  "ge-broccoli": { label: "George Eats: Low FODMAP broccoli cheddar soup (Monash app data)", url: "https://georgeats.com/recipes/low-fodmap-broccoli-cheddar-soup/", date: "2026-08" }
}, et = (e, t, n, r) => ({
  rating: e >= 150 ? "low" : "limited",
  upTo: e,
  types: t,
  src: n,
  note: r
}), ct = (e, t) => ({ rating: "high", types: e, src: "monash-list", note: t }), qs = { rating: "low", src: "monash-list" }, vc = (e, t) => ({ rating: "limited", at: e, src: "monash-fibre", note: t }), de = (e, t) => ({ rating: "untested", note: e, src: t }), m6 = {
  // ── Ontario ──
  maple: qs,
  ramps: de({ en: "Not tested. Ramps are alliums, like garlic and onion, which are high in fructans.", de: "Nicht getestet. Bärlauch-Verwandte sind Lauchgewächse wie Knoblauch und Zwiebel, und die sind reich an Fruktanen." }),
  rhubarb: et(500, void 0, "ge-fruit"),
  fiddleheads: de(),
  asparagus: ct(void 0),
  strawberries: et(74, ["fructose"], "ge-fruit"),
  peas: ct(void 0, { en: "Monash lists green peas as high.", de: "Monash führt grüne Erbsen als FODMAP-reich." }),
  lettuce: qs,
  cherries: ct(["fructose", "sorbitol"]),
  raspberries: et(74, ["fructose"], "ge-fruit"),
  blueberries: et(500, void 0, "ge-fruit"),
  corn: vc(38, { en: "Half a cob (38 g, fresh) tested low.", de: "Ein halber Kolben (38 g, frisch) wurde als arm getestet." }),
  zucchini: { rating: "limited", upTo: 65, src: "ge-apples" },
  tomatoes: de({ en: "Published figures disagree, so none is shown here.", de: "Die veröffentlichten Werte widersprechen sich, daher steht hier keiner." }),
  peaches: ct(["sorbitol"]),
  plums: ct(["sorbitol"]),
  pears: ct(["fructose"]),
  apples: {
    rating: "limited",
    upTo: 42,
    types: ["sorbitol", "fructose"],
    src: "ge-apples",
    note: {
      en: "Depends on the variety: unpeeled Granny Smith up to 42 g, unpeeled pink apples only 20 g. A whole apple is high in sorbitol and fructose.",
      de: "Je nach Sorte: Granny Smith mit Schale bis 42 g, rosa Äpfel mit Schale nur 20 g. Ein ganzer Apfel ist reich an Sorbit und Fruktose."
    }
  },
  grapes: de({
    en: "Concord grapes have not been tested. Seedless table grapes are low FODMAP only up to about 14 g (fructose).",
    de: "Concord-Trauben wurden nicht getestet. Kernlose Tafeltrauben sind nur bis etwa 14 g FODMAP-arm (Fruktose)."
  }, "ge-fruit"),
  garlic: ct(["fructans"]),
  broccoli: {
    rating: "low",
    upTo: 207,
    types: ["fructose"],
    src: "ge-broccoli",
    note: { en: "Florets. The stalks are low only up to 42 g.", de: "Röschen. Die Stiele sind nur bis 42 g FODMAP-arm." }
  },
  cauliflower: de(),
  kale: et(221, ["gos"], "ge-kale", { en: "Monash has tested Tuscan kale (cavolo nero) only.", de: "Monash hat nur Schwarzkohl (Cavolo nero) getestet." }),
  carrots: et(500, void 0, "ge-carrots"),
  beets: de(),
  potatoes: et(500, void 0, "ge-potatoes", { en: "White and purple, unpeeled.", de: "Weiße und violette, ungeschält." }),
  onions: ct(["fructans"]),
  leeks: ct(["fructans"]),
  sweetpotato: et(149, ["fructans"], "ge-potatoes", { en: "Orange and purple sweet potatoes; white ones up to 139 g.", de: "Orange und violette Süßkartoffeln; weiße bis 139 g." }),
  pumpkin: de(),
  squash: de(),
  brussels: de(),
  cranberries: de(),
  cabbage: et(193, ["fructans"], "ge-cabbage", { en: "Common cabbage; 75 g is a typical low FODMAP serve.", de: "Weißkohl; 75 g sind eine übliche FODMAP-arme Portion." }),
  parsnips: vc(75, { en: "One medium parsnip (75 g) tested low.", de: "Eine mittlere Pastinake (75 g) wurde als arm getestet." }),
  mushrooms: ct(["mannitol"], { en: "Common mushrooms.", de: "Gewöhnliche Champignons." }),
  cucumbers: qs,
  peppers: ct(void 0, { en: "Monash lists red bell peppers as high and green ones as low.", de: "Monash führt rote Paprika als FODMAP-reich, grüne als arm." }),
  vinetomatoes: de({ en: "Published figures disagree, so none is shown here.", de: "Die veröffentlichten Werte widersprechen sich, daher steht hier keiner." }),
  beans: et(119, ["sorbitol"], "ge-greenbeans"),
  radishes: de(),
  spinach: vc(75, { en: "Baby spinach, 1½ cups (75 g), tested low.", de: "Babyspinat, 1½ Tassen (75 g), wurde als arm getestet." }),
  eggplant: qs,
  celery: et(74, ["mannitol"], "ge-celery", { en: "Stalks. The leaves are low up to 243 g.", de: "Stangen. Die Blätter sind bis 243 g arm." }),
  watermelon: { rating: "high", upTo: 23, types: ["fructose"], src: "ge-fruit", note: { en: "Low FODMAP only up to 23 g.", de: "Nur bis 23 g FODMAP-arm." } },
  cantaloupe: et(149, ["fructans"], "ge-fruit"),
  nectarines: ct(void 0),
  haskap: de(),
  currants: de(),
  gooseberries: de(),
  scapes: de({ en: "Not tested. Garlic itself is high in fructans.", de: "Nicht getestet. Knoblauch selbst ist reich an Fruktanen." }),
  rutabaga: de(),
  bokchoy: qs,
  rapini: de(),
  daikon: de(),
  pawpaw: de({ en: "Not tested. (Not the same fruit as papaya, which is low.)", de: "Nicht getestet. (Nicht dieselbe Frucht wie Papaya, die arm ist.)" }),
  groundcherries: de(),
  morels: de(),
  chanterelles: de(),
  // ── imports ──
  figs: ct(["fructose"]),
  persimmons: et(64, ["fructans"], "ge-fruit"),
  pomegranates: et(52, ["fructans"], "ge-fruit"),
  chestnuts: de(),
  asianpears: ct(["fructose", "sorbitol"]),
  clementines: de({
    en: "Monash removed its clementine entry. Mandarins are low up to 96 g (fructose above).",
    de: "Monash hat den Eintrag für Clementinen entfernt. Mandarinen sind bis 96 g arm (darüber Fruktose)."
  }, "ge-fruit"),
  pomelo: de({ en: "Not tested. Grapefruit is low up to 120 g.", de: "Nicht getestet. Grapefruit ist bis 120 g arm." }, "ge-fruit"),
  radicchio: de(),
  fennel: de(),
  chileancherries: ct(["fructose", "sorbitol"]),
  kiwi: { rating: "low", upTo: 275, types: ["fructans"], src: "ge-fruit", note: { en: "Green kiwi up to 275 g; gold up to 178 g.", de: "Grüne Kiwi bis 275 g, gelbe bis 178 g." } },
  meyer: de({ en: "Not tested as a fruit. Lemon juice is low up to 177 g.", de: "Als Frucht nicht getestet. Zitronensaft ist bis 177 g arm." }, "ge-fruit"),
  caracara: et(151, ["fructose"], "ge-fruit", { en: "Cara Cara is a navel orange; navel oranges are low up to 151 g.", de: "Cara Cara ist eine Navelorange; Navelorangen sind bis 151 g arm." }),
  bloodoranges: de({ en: "Not tested. Navel oranges are low up to 151 g.", de: "Nicht getestet. Navelorangen sind bis 151 g arm." }, "ge-fruit"),
  sumo: de({ en: "Not tested. Mandarins are low up to 96 g.", de: "Nicht getestet. Mandarinen sind bis 96 g arm." }, "ge-fruit"),
  artichokes: ct(["fructans"]),
  ataulfo: { rating: "high", upTo: 8, types: ["fructose"], src: "ge-fruit", note: { en: "Mango is low FODMAP only up to 8 g.", de: "Mango ist nur bis 8 g FODMAP-arm." } },
  alphonso: { rating: "high", upTo: 8, types: ["fructose"], src: "ge-fruit", note: { en: "Mango is low FODMAP only up to 8 g.", de: "Mango ist nur bis 8 g FODMAP-arm." } },
  fava: de(),
  lychee: de(),
  apricots: de(),
  quince: de(),
  pricklypear: { rating: "low", at: 166, src: "ge-fruit" },
  jujube: de(),
  cherimoya: de(),
  koreanmelon: de(),
  greenalmonds: de(),
  durian: et(500, void 0, "ge-fruit"),
  mangosteen: et(102, ["fructans"], "ge-fruit"),
  rambutan: de({ en: "Published sources disagree, so none is shown here.", de: "Die veröffentlichten Quellen widersprechen sich, daher steht hier keine." }),
  longan: de(),
  dates: de({ en: "Fresh dates have not been tested. Dried pitted dates are low up to 45 g.", de: "Frische Datteln wurden nicht getestet. Getrocknete, entsteinte sind bis 45 g arm." }, "ge-fruit")
};
function g6({ item: e }) {
  var c;
  const { lang: t, t: n } = Nt(), r = m6[e.id], s = n.fodmap;
  if (!r) return /* @__PURE__ */ i.jsx("p", { className: "fine", children: s.untested });
  const a = (c = r.types) == null ? void 0 : c.map((u) => s.types[u]).join(", "), o = r.src ? p6[r.src] : null, l = (u) => {
    const [f, h] = u.split("-").map(Number);
    return new Intl.DateTimeFormat(t === "de" ? "de-DE" : "en-CA", { month: "long", year: "numeric" }).format(new Date(f, h - 1, 1));
  };
  return /* @__PURE__ */ i.jsxs("div", { className: "fodmap", children: [
    /* @__PURE__ */ i.jsxs("p", { className: "fodmap-line", children: [
      /* @__PURE__ */ i.jsx("span", { className: `pill fodmap-${r.rating}`, children: s.rating[r.rating] }),
      r.upTo != null && r.rating !== "untested" && /* @__PURE__ */ i.jsxs("span", { className: "fodmap-serve", children: [
        s.upTo(r.upTo),
        a && r.rating !== "high" && /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
          " · ",
          s.above(a)
        ] })
      ] }),
      r.at != null && /* @__PURE__ */ i.jsx("span", { className: "fodmap-serve", children: s.at(r.at) }),
      r.rating === "high" && r.upTo == null && a && /* @__PURE__ */ i.jsx("span", { className: "fodmap-serve", children: a })
    ] }),
    r.note && /* @__PURE__ */ i.jsx("p", { className: "note", children: r.note[t] }),
    r.rating === "untested" && !r.note && /* @__PURE__ */ i.jsx("p", { className: "fine", children: s.untested }),
    o && /* @__PURE__ */ i.jsxs("p", { className: "fine", children: [
      s.source,
      " ",
      /* @__PURE__ */ i.jsx("a", { href: o.url, target: "_blank", rel: "noopener noreferrer", children: o.label }),
      o.date && /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        " (",
        l(o.date),
        ")"
      ] }),
      ". ",
      s.perMeal
    ] })
  ] });
}
function y6({ source: e, month: t }) {
  const { t: n, months: r } = Nt();
  return /* @__PURE__ */ i.jsx("div", { className: "strip", "aria-hidden": !0, children: r.map((s, a) => {
    const o = Rg(e, a);
    return /* @__PURE__ */ i.jsx("div", { className: `cell ${o}${a === t ? " now" : ""}`, title: `${s}: ${n.status[o]}`, children: s[0] }, s);
  }) });
}
const x6 = /* @__PURE__ */ new Set(["maple", "ramps", "fiddleheads", "pawpaw", "groundcherries", "morels", "chanterelles"]);
function k6(e) {
  return e.origin === "import" ? "import" : x6.has(e.id) ? "local" : "foodland";
}
function r0(e) {
  return e.name.replace(/\s*\(.*\)/, "").toLowerCase();
}
function w6({ base: e, month: t, pinned: n, onClose: r }) {
  const s = Nt(), { t: a, mon: o, months: l } = s, c = s.item(e), { status: u, source: f } = _s(c, t), h = u === "off" || u === "storage" ? v3(c, t) : null, d = Vx(c.where);
  return /* @__PURE__ */ i.jsxs("div", { className: "detail", children: [
    /* @__PURE__ */ i.jsxs("div", { className: "detail-head", children: [
      /* @__PURE__ */ i.jsx(Sl, { item: c, size: 76 }),
      /* @__PURE__ */ i.jsxs("div", { children: [
        /* @__PURE__ */ i.jsx("div", { className: "eyebrow", children: a.origin[c.origin] }),
        /* @__PURE__ */ i.jsx("h2", { children: c.name }),
        /* @__PURE__ */ i.jsxs("span", { className: `pill ${u}`, children: [
          a.statusIn(a.status[u], o[t]),
          u !== "off" && c.origin !== "local" ? ` · ${f.region}` : ""
        ] }),
        h !== null && /* @__PURE__ */ i.jsx("span", { className: "next", children: a.freshAgain(l[(t + h) % 12]) })
      ] }),
      n && /* @__PURE__ */ i.jsx("button", { className: "close", onClick: r, "aria-label": a.closeDetails, children: "×" })
    ] }),
    /* @__PURE__ */ i.jsx("p", { className: "blurb", children: c.blurb }),
    /* @__PURE__ */ i.jsxs("section", { children: [
      /* @__PURE__ */ i.jsx("h3", { children: a.season }),
      c.sources.map((y) => {
        var g;
        return /* @__PURE__ */ i.jsxs("div", { className: "source", children: [
          /* @__PURE__ */ i.jsxs("div", { className: "source-head", children: [
            /* @__PURE__ */ i.jsx("strong", { children: y.region }),
            /* @__PURE__ */ i.jsxs("span", { children: [
              s.range(y.months),
              (g = y.peak) != null && g.length ? ` · ${a.peakWord} ${s.range(y.peak)}` : ""
            ] })
          ] }),
          /* @__PURE__ */ i.jsx(y6, { source: y, month: t }),
          y.note && /* @__PURE__ */ i.jsx("p", { className: "note", children: y.note })
        ] }, y.region);
      }),
      /* @__PURE__ */ i.jsxs("div", { className: "strip-key", children: [
        /* @__PURE__ */ i.jsx("span", { className: "k peak" }),
        " ",
        a.key.peak,
        " ",
        /* @__PURE__ */ i.jsx("span", { className: "k season" }),
        " ",
        a.key.season,
        " ",
        /* @__PURE__ */ i.jsx("span", { className: "k storage" }),
        " ",
        a.key.storage
      ] }),
      /* @__PURE__ */ i.jsx("p", { className: "fine", children: a.seasonSource[k6(c)] })
    ] }),
    /* @__PURE__ */ i.jsxs("section", { className: "two", children: [
      /* @__PURE__ */ i.jsxs("div", { children: [
        /* @__PURE__ */ i.jsx("h3", { children: a.picking }),
        /* @__PURE__ */ i.jsx("p", { children: c.pick })
      ] }),
      /* @__PURE__ */ i.jsxs("div", { children: [
        /* @__PURE__ */ i.jsx("h3", { children: a.keeping }),
        /* @__PURE__ */ i.jsx("p", { children: c.keep })
      ] })
    ] }),
    /* @__PURE__ */ i.jsxs("section", { children: [
      /* @__PURE__ */ i.jsx("h3", { children: a.nutrition.title }),
      /* @__PURE__ */ i.jsx(f6, { item: e })
    ] }),
    /* @__PURE__ */ i.jsxs("section", { children: [
      /* @__PURE__ */ i.jsx("h3", { children: a.fodmap.title }),
      /* @__PURE__ */ i.jsx(g6, { item: e })
    ] }),
    /* @__PURE__ */ i.jsxs("section", { children: [
      /* @__PURE__ */ i.jsx("h3", { children: a.deals.title }),
      /* @__PURE__ */ i.jsx(l6, { item: e })
    ] }),
    /* @__PURE__ */ i.jsxs("section", { children: [
      /* @__PURE__ */ i.jsx("h3", { children: a.whereToLook }),
      c.where.includes("southasian") && /* @__PURE__ */ i.jsx("p", { className: "note", children: a.southAsianNote }),
      /* @__PURE__ */ i.jsxs("div", { className: "area favorites", children: [
        /* @__PURE__ */ i.jsxs("div", { className: "area-head", children: [
          /* @__PURE__ */ i.jsx("strong", { children: a.yourStores }),
          /* @__PURE__ */ i.jsx("a", { href: kh(r0(e), "M4P"), target: "_blank", rel: "noreferrer", children: a.flyerDeals })
        ] }),
        /* @__PURE__ */ i.jsx("ul", { className: "stores", children: Cd.map((y) => /* @__PURE__ */ i.jsx(s0, { raw: y }, y.id)) })
      ] }),
      /* @__PURE__ */ i.jsxs("details", { className: "more-stores", children: [
        /* @__PURE__ */ i.jsx("summary", { children: a.moreStores }),
        Zx.map(({ area: y, postal: g }) => {
          const k = d.filter((b) => b.area === y);
          return k.length === 0 ? null : /* @__PURE__ */ i.jsxs("div", { className: "area", children: [
            /* @__PURE__ */ i.jsxs("div", { className: "area-head", children: [
              /* @__PURE__ */ i.jsx("strong", { children: y }),
              /* @__PURE__ */ i.jsx("a", { href: kh(r0(e), g), target: "_blank", rel: "noreferrer", children: a.flyerDeals })
            ] }),
            /* @__PURE__ */ i.jsx("ul", { className: "stores", children: k.map((b) => /* @__PURE__ */ i.jsx(s0, { raw: b }, b.id)) })
          ] }, y);
        })
      ] })
    ] })
  ] });
}
function s0({ raw: e }) {
  const t = Nt(), { t: n } = t, r = t.store(e);
  return /* @__PURE__ */ i.jsxs("li", { children: [
    /* @__PURE__ */ i.jsxs("div", { children: [
      /* @__PURE__ */ i.jsxs("span", { className: "store-name", children: [
        r.favorite && /* @__PURE__ */ i.jsx("span", { className: "fav", "aria-hidden": !0, children: "♥ " }),
        r.name
      ] }),
      /* @__PURE__ */ i.jsx("span", { className: "store-near", children: r.near }),
      r.note && /* @__PURE__ */ i.jsx("span", { className: "store-note", children: r.note })
    ] }),
    /* @__PURE__ */ i.jsxs("div", { className: "store-links", children: [
      /* @__PURE__ */ i.jsx("a", { href: Qx(e), target: "_blank", rel: "noreferrer", children: n.map }),
      r.url && /* @__PURE__ */ i.jsx("a", { href: r.url, target: "_blank", rel: "noreferrer", children: r.urlKind === "site" ? n.website : n.flyer })
    ] })
  ] });
}
function Xs({ items: e, onPick: t }) {
  const n = Nt();
  return e.length ? /* @__PURE__ */ i.jsx("div", { className: "chips", children: e.map((r) => /* @__PURE__ */ i.jsxs("button", { className: "chip", onClick: () => t(r), children: [
    /* @__PURE__ */ i.jsx(Sl, { item: r, size: 26 }),
    n.item(r).name
  ] }, r.id)) }) : /* @__PURE__ */ i.jsx("p", { className: "fine", children: n.t.nothing });
}
function v6({ month: e, visible: t, onPick: n }) {
  const { t: r, months: s } = Nt(), a = In.filter((g) => t.has(g.id)), o = (g) => a.filter(g), l = (g, k = e) => _s(g, k).status, c = (e + 1) % 12, u = o((g) => g.origin === "local" && l(g) === "peak"), f = o((g) => g.origin === "local" && l(g) === "season"), h = o((g) => g.origin === "import" && (l(g) === "peak" || l(g) === "season")), d = o((g) => g.origin === "local" && l(g) === "storage"), y = o((g) => g.origin !== "yearround" && (l(g) === "off" || l(g) === "storage") && ["peak", "season"].includes(l(g, c)));
  return /* @__PURE__ */ i.jsxs("div", { className: "overview", children: [
    /* @__PURE__ */ i.jsx("div", { className: "eyebrow", children: r.whatToBuy }),
    /* @__PURE__ */ i.jsx("h2", { children: s[e] }),
    /* @__PURE__ */ i.jsx("p", { className: "blurb", children: r.intro }),
    /* @__PURE__ */ i.jsxs("section", { children: [
      /* @__PURE__ */ i.jsx("h3", { children: r.deals.overview }),
      /* @__PURE__ */ i.jsx(c6, { items: a, onPick: n })
    ] }),
    /* @__PURE__ */ i.jsxs("section", { children: [
      /* @__PURE__ */ i.jsx("h3", { children: r.peakLocal }),
      /* @__PURE__ */ i.jsx(Xs, { items: u, onPick: n })
    ] }),
    /* @__PURE__ */ i.jsxs("section", { children: [
      /* @__PURE__ */ i.jsx("h3", { children: r.alsoLocal }),
      /* @__PURE__ */ i.jsx(Xs, { items: f, onPick: n })
    ] }),
    /* @__PURE__ */ i.jsxs("section", { children: [
      /* @__PURE__ */ i.jsx("h3", { children: r.importsPrime }),
      /* @__PURE__ */ i.jsx(Xs, { items: h, onPick: n })
    ] }),
    /* @__PURE__ */ i.jsxs("section", { children: [
      /* @__PURE__ */ i.jsx("h3", { children: r.fromStorage }),
      /* @__PURE__ */ i.jsx(Xs, { items: d, onPick: n })
    ] }),
    /* @__PURE__ */ i.jsxs("section", { children: [
      /* @__PURE__ */ i.jsx("h3", { children: r.nutrition.stars }),
      /* @__PURE__ */ i.jsx(h6, { items: [...u, ...f, ...h], onPick: n })
    ] }),
    /* @__PURE__ */ i.jsxs("section", { children: [
      /* @__PURE__ */ i.jsx("h3", { children: r.arriving(s[c]) }),
      /* @__PURE__ */ i.jsx(Xs, { items: y, onPick: n })
    ] })
  ] });
}
function j6({ item: e, pinned: t, month: n, visible: r, onPick: s, onClose: a }) {
  return /* @__PURE__ */ i.jsx("aside", { className: `sidebar${e ? " has-item" : ""}${e && t ? " is-pinned" : ""}`, children: e ? /* @__PURE__ */ i.jsx(w6, { base: e, month: n, pinned: t, onClose: a }, e.id) : /* @__PURE__ */ i.jsx(v6, { month: n, visible: r, onPick: s }) });
}
const tf = [
  { id: "toronto", name: { de: "Toronto", en: "Toronto" }, tz: "America/Toronto", lat: 43.65, lon: -79.38 },
  { id: "seoul", name: { de: "Seoul", en: "Seoul" }, tz: "Asia/Seoul", lat: 37.57, lon: 126.98 },
  { id: "milan", name: { de: "Mailand", en: "Milan" }, tz: "Europe/Rome", lat: 45.46, lon: 9.19 }
], $6 = 15 * 60 * 1e3, g2 = tf.map((e) => e.lat).join(","), y2 = tf.map((e) => e.lon).join(","), b6 = `https://api.open-meteo.com/v1/forecast?latitude=${g2}&longitude=${y2}&current=temperature_2m,apparent_temperature,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min,uv_index_max&forecast_days=1&timezone=auto`, S6 = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${g2}&longitude=${y2}&current=us_aqi,uv_index&timezone=auto`;
async function M6() {
  const [e, t] = await Promise.all([
    fetch(b6).then((s) => s.ok ? s.json() : Promise.reject(s.status)),
    // air quality is a nice-to-have; weather still shows if it fails
    fetch(S6).then((s) => s.ok ? s.json() : null).catch(() => null)
  ]), n = Array.isArray(e) ? e : [e], r = t ? Array.isArray(t) ? t : [t] : null;
  return n.map((s, a) => {
    var o, l, c, u;
    return {
      temp: s.current.temperature_2m,
      feels: s.current.apparent_temperature,
      code: s.current.weather_code,
      isDay: s.current.is_day === 1,
      hi: s.daily.temperature_2m_max[0],
      lo: s.daily.temperature_2m_min[0],
      uvMax: s.daily.uv_index_max[0],
      uv: ((l = (o = r == null ? void 0 : r[a]) == null ? void 0 : o.current) == null ? void 0 : l.uv_index) ?? null,
      aqi: ((u = (c = r == null ? void 0 : r[a]) == null ? void 0 : c.current) == null ? void 0 : u.us_aqi) ?? null
    };
  });
}
function C6(e) {
  return e === 0 || e === 1 ? "clear" : e === 2 ? "partly" : e === 3 ? "cloudy" : e === 45 || e === 48 ? "fog" : e >= 51 && e <= 57 ? "drizzle" : e >= 61 && e <= 67 || e >= 80 && e <= 82 ? "rain" : e >= 71 && e <= 77 || e === 85 || e === 86 ? "snow" : e >= 95 ? "storm" : "cloudy";
}
const L6 = {
  de: { clear: "Klar", partly: "Teils bewölkt", cloudy: "Bewölkt", fog: "Nebel", drizzle: "Nieselregen", rain: "Regen", snow: "Schnee", storm: "Gewitter" },
  en: { clear: "Clear", partly: "Partly cloudy", cloudy: "Cloudy", fog: "Fog", drizzle: "Drizzle", rain: "Rain", snow: "Snow", storm: "Thunderstorm" }
};
function E6(e, t) {
  const n = t === "de";
  return e <= 50 ? { label: n ? "Gut" : "Good", color: "#4f9a3a" } : e <= 100 ? { label: n ? "Mäßig" : "Moderate", color: "#d9a62a" } : e <= 150 ? { label: n ? "Ungesund für Empfindliche" : "Unhealthy for sensitive groups", color: "#e0762a" } : e <= 200 ? { label: n ? "Ungesund" : "Unhealthy", color: "#c8382e" } : e <= 300 ? { label: n ? "Sehr ungesund" : "Very unhealthy", color: "#7a3a8a" } : { label: n ? "Gefährlich" : "Hazardous", color: "#6a1a2a" };
}
function N6(e, t) {
  const n = t === "de";
  return e < 3 ? { label: n ? "Niedrig" : "Low", color: "#4f9a3a" } : e < 6 ? { label: n ? "Mäßig" : "Moderate", color: "#d9a62a" } : e < 8 ? { label: n ? "Hoch" : "High", color: "#e0762a" } : e < 11 ? { label: n ? "Sehr hoch" : "Very high", color: "#c8382e" } : { label: n ? "Extrem" : "Extreme", color: "#7a3a8a" };
}
function A6({ sky: e, day: t }) {
  const n = /* @__PURE__ */ i.jsx("circle", { cx: "11", cy: "11", r: "5", fill: "#f2b632", stroke: "#a8843c", strokeWidth: "0.8" }), r = /* @__PURE__ */ i.jsx("path", { d: "M14 4.5a6.5 6.5 0 1 0 5 9.5 5.2 5.2 0 0 1-5-9.5Z", fill: "#e8dcb4", stroke: "#a8843c", strokeWidth: "0.8" }), s = (l = 0, c = "#e6e2da") => /* @__PURE__ */ i.jsx("path", { d: `M8 ${20 + l}h11a4 4 0 0 0 0-8 5.5 5.5 0 0 0-10.4-1.6A3.8 3.8 0 0 0 8 ${20 + l}Z`, fill: c, stroke: "#8a8478", strokeWidth: "0.8" }), a = (l, c) => Array.from({ length: l }, (u, f) => /* @__PURE__ */ i.jsx("line", { x1: 9 + f * 4, y1: 22, x2: 8 + f * 4, y2: 25, stroke: c, strokeWidth: "1.4", strokeLinecap: "round" }, f)), o = (() => {
    switch (e) {
      case "clear":
        return t ? /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
          n,
          [0, 45, 90, 135, 180, 225, 270, 315].map((l) => /* @__PURE__ */ i.jsx("line", { x1: "11", y1: "2.5", x2: "11", y2: "4.2", stroke: "#f2b632", strokeWidth: "1.4", strokeLinecap: "round", transform: `rotate(${l} 11 11)` }, l))
        ] }) : r;
      case "partly":
        return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
          t ? n : r,
          s(2)
        ] });
      case "cloudy":
        return s(-2);
      case "fog":
        return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
          s(-4),
          /* @__PURE__ */ i.jsx("path", { d: "M5 20h16M7 23h12", stroke: "#8a8478", strokeWidth: "1.4", strokeLinecap: "round" })
        ] });
      case "drizzle":
        return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
          s(-3),
          a(3, "#6a9ac8")
        ] });
      case "rain":
        return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
          s(-3, "#c9c4ba"),
          a(4, "#3f7ab8")
        ] });
      case "snow":
        return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
          s(-3),
          [9, 13, 17].map((l) => /* @__PURE__ */ i.jsx("circle", { cx: l, cy: 23.5, r: "1.3", fill: "#fff", stroke: "#8aa4b8", strokeWidth: "0.6" }, l))
        ] });
      case "storm":
        return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
          s(-3, "#a8a296"),
          /* @__PURE__ */ i.jsx("path", { d: "M14 18l-3 5h3l-2 4", stroke: "#e8b62a", strokeWidth: "1.6", fill: "none", strokeLinejoin: "round" })
        ] });
    }
  })();
  return /* @__PURE__ */ i.jsx("svg", { viewBox: "0 0 28 28", width: "34", height: "34", "aria-hidden": !0, children: o });
}
function T6(e = 15e3) {
  const [t, n] = E.useState(() => /* @__PURE__ */ new Date());
  return E.useEffect(() => {
    const r = setInterval(() => n(/* @__PURE__ */ new Date()), e);
    return () => clearInterval(r);
  }, [e]), t;
}
function F6() {
  const [e, t] = E.useState(null), [n, r] = E.useState(!1);
  return E.useEffect(() => {
    let s = !0;
    const a = () => M6().then((l) => {
      s && (t(l), r(!1));
    }).catch(() => s && r(!0));
    a();
    const o = setInterval(a, $6);
    return () => {
      s = !1, clearInterval(o);
    };
  }, []), { data: e, failed: n };
}
const I6 = { toronto: "tl", seoul: "tr", milan: "br" }, R6 = 600;
function z6() {
  const { lang: e, t } = Nt(), n = T6(), { data: r, failed: s } = F6(), [a, o] = E.useState(null), [l, c] = E.useState(null);
  E.useEffect(() => {
    const d = l == null ? void 0 : l.parentElement, y = d == null ? void 0 : d.querySelector("svg.wheel");
    if (!d || !y) return;
    const g = () => {
      const b = y.getBoundingClientRect(), p = d.getBoundingClientRect(), m = Math.min(b.width, b.height);
      o({ left: b.left - p.left + (b.width - m) / 2, top: b.top - p.top + (b.height - m) / 2, size: m });
    };
    g();
    const k = new ResizeObserver(g);
    return k.observe(d), k.observe(y), () => k.disconnect();
  }, [l]);
  const u = e === "de" ? "de-DE" : "en-CA", f = !!a && a.size >= R6, h = (d, y) => {
    const g = new Intl.DateTimeFormat(u, { hour: "2-digit", minute: "2-digit", timeZone: d.tz }).format(n), k = r == null ? void 0 : r[y], b = k ? C6(k.code) : null, p = (k == null ? void 0 : k.aqi) != null ? E6(k.aqi, e) : null, m = k ? N6(Math.round(Math.max(k.uv ?? 0, k.uvMax)), e) : null, w = k ? `${d.name[e]} · ${t.world.feels} ${Math.round(k.feels)}° · ↑${Math.round(k.hi)}° ↓${Math.round(k.lo)}°` + (k.aqi != null && p ? ` · AQI ${Math.round(k.aqi)} (${p.label})` : "") + (m ? ` · UV ${k.uv != null ? Math.round(k.uv) : "–"}, ${t.world.uvMax} ${Math.round(k.uvMax)} (${m.label})` : "") : d.name[e];
    return /* @__PURE__ */ i.jsxs("div", { className: `wx-city${f ? ` wx-${I6[d.id]}` : ""}`, title: w, children: [
      /* @__PURE__ */ i.jsxs("div", { className: "wx-head", children: [
        /* @__PURE__ */ i.jsx("span", { className: "wx-name", children: d.name[e] }),
        /* @__PURE__ */ i.jsx("span", { className: "wx-time", children: g })
      ] }),
      k && b ? /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsxs("div", { className: "wx-now", children: [
          /* @__PURE__ */ i.jsx(A6, { sky: b, day: k.isDay }),
          /* @__PURE__ */ i.jsxs("span", { className: "wx-temp", children: [
            Math.round(k.temp),
            "°"
          ] }),
          /* @__PURE__ */ i.jsx("span", { className: "wx-sky", children: L6[e][b] })
        ] }),
        /* @__PURE__ */ i.jsxs("div", { className: "wx-air", children: [
          p && k.aqi != null && /* @__PURE__ */ i.jsxs("span", { children: [
            /* @__PURE__ */ i.jsx("i", { style: { background: p.color } }),
            "AQI ",
            Math.round(k.aqi)
          ] }),
          m && /* @__PURE__ */ i.jsxs("span", { children: [
            /* @__PURE__ */ i.jsx("i", { style: { background: m.color } }),
            "UV ",
            k.uv != null ? Math.round(k.uv) : "–"
          ] })
        ] })
      ] }) : /* @__PURE__ */ i.jsx("div", { className: "wx-air", children: s ? t.world.unavailable : t.world.loading })
    ] }, d.id);
  };
  return /* @__PURE__ */ i.jsx(
    "div",
    {
      ref: c,
      className: f ? "wx-box" : "wx-row",
      style: f && a ? { left: a.left, top: a.top, width: a.size, height: a.size } : void 0,
      "aria-label": t.world.title,
      role: "group",
      children: tf.map(h)
    }
  );
}
const Or = 43.65, Br = -79.38, _6 = 30, D6 = 15 * 60 * 1e3, P6 = `https://api.open-meteo.com/v1/forecast?latitude=${Or}&longitude=${Br}&current=weather_code,cloud_cover,rain,showers,snowfall,wind_speed_10m,wind_direction_10m&timezone=auto`, i0 = 446, ue = 540, za = 493;
async function O6() {
  const e = await fetch(P6);
  if (!e.ok) throw new Error(String(e.status));
  const t = (await e.json()).current;
  return {
    code: t.weather_code,
    cloud: t.cloud_cover,
    rain: (t.rain ?? 0) + (t.showers ?? 0),
    snow: t.snowfall ?? 0,
    windSpeed: t.wind_speed_10m,
    windDir: t.wind_direction_10m
  };
}
const ke = (e) => [parseInt(e.slice(1, 3), 16), parseInt(e.slice(3, 5), 16), parseInt(e.slice(5, 7), 16)], ut = (e, t, n) => [e[0] + (t[0] - e[0]) * n, e[1] + (t[1] - e[1]) * n, e[2] + (t[2] - e[2]) * n], kn = (e, t = 1) => `rgba(${e[0] | 0},${e[1] | 0},${e[2] | 0},${t})`, jt = (e, t = 0, n = 1) => Math.max(t, Math.min(n, e)), Qn = [
  [-18, ke("#070d22"), ke("#121d3a")],
  [-10, ke("#121c40"), ke("#3a3560")],
  [-4, ke("#2c3a72"), ke("#c07068")],
  [1, ke("#48609c"), ke("#f0a46c")],
  [8, ke("#5a88c6"), ke("#f3cf9a")],
  [20, ke("#4f8ed6"), ke("#bcdaf0")],
  [60, ke("#3f84d4"), ke("#b0d4f0")]
];
function B6(e) {
  if (e <= Qn[0][0]) return [Qn[0][1], Qn[0][2]];
  for (let n = 1; n < Qn.length; n++) {
    const [r, s, a] = Qn[n], [o, l, c] = Qn[n - 1];
    if (e <= r) {
      const u = (e - o) / (r - o);
      return [ut(l, s, u), ut(c, a, u)];
    }
  }
  const t = Qn[Qn.length - 1];
  return [t[1], t[2]];
}
function W6(e) {
  return e <= 3 ? e <= 1 ? "clear" : "cloudy" : e === 45 || e === 48 ? "fog" : e >= 51 && e <= 57 ? "drizzle" : e >= 61 && e <= 67 || e >= 80 && e <= 82 ? "rain" : e >= 71 && e <= 77 || e === 85 || e === 86 ? "snow" : e >= 95 ? "storm" : "cloudy";
}
function Tu(e) {
  let t = e >>> 0;
  return () => {
    t = t + 1831565813 >>> 0;
    let n = t;
    return n = Math.imul(n ^ n >>> 15, n | 1), n ^= n + Math.imul(n ^ n >>> 7, n | 61), ((n ^ n >>> 14) >>> 0) / 4294967296;
  };
}
function a0(e, t) {
  const n = e * Math.PI / 180, r = t * Math.PI / 180;
  return Math.atan2(Math.sin(n), Math.sin(r) * Math.cos(n));
}
const K6 = (e) => jt(0.22 + (e + 4) / 5 * 0.78, 0.22, 1);
function H6(e, t) {
  const n = Tu(t);
  return Array.from({ length: e }, (r, s) => {
    const a = 0.8 + n() * 0.7, o = Array.from({ length: 5 + Math.floor(n() * 4) }, (l, c) => ({
      dx: (c - 3) * 22 * a + (n() - 0.5) * 14,
      dy: -Math.abs((n() - 0.3) * 18 * a),
      r: (18 + n() * 16) * a
    }));
    return { x: -ue + (s + n() * 0.7) / Math.max(1, e) * ue * 2, y: -ue + 40 + n() * (ue * 1.4), s: a, puffs: o };
  });
}
const nf = "#a8843c", U6 = "#e8c878";
function G6(e, t) {
  e.fillStyle = "rgba(20,12,0,0.28)", e.beginPath(), e.ellipse(3, 6, t, t * 0.96, 0, 0, Math.PI * 2), e.fill();
}
function x2(e, t) {
  e.fillStyle = "rgba(255,255,255,0.55)", e.beginPath(), e.ellipse(-t * 0.38, -t * 0.42, t * 0.32, t * 0.16, -0.6, 0, Math.PI * 2), e.fill(), e.fillStyle = "rgba(255,255,255,0.5)", e.beginPath(), e.arc(-t * 0.05, -t * 0.62, t * 0.07, 0, Math.PI * 2), e.fill();
}
function Z6(e, t) {
  e.lineWidth = 3.4, e.strokeStyle = nf, e.beginPath(), e.arc(0, 0, t, 0, Math.PI * 2), e.stroke(), e.lineWidth = 1.2, e.strokeStyle = U6, e.beginPath(), e.arc(0, 0, t - 0.6, Math.PI * 1.05, Math.PI * 1.65), e.stroke();
}
function Q6(e, t, n, r, s, a, o) {
  e.save(), e.translate(t, n), e.globalAlpha = a, e.save(), e.rotate(o);
  for (let c = 0; c < 16; c++) {
    const u = c % 2 === 0, f = c / 16 * Math.PI * 2, h = r + (u ? 22 : 12), d = u ? 0.16 : 0.12;
    e.beginPath(), e.moveTo(Math.cos(f - d) * (r + 3), Math.sin(f - d) * (r + 3)), e.lineTo(Math.cos(f) * h, Math.sin(f) * h), e.lineTo(Math.cos(f + d) * (r + 3), Math.sin(f + d) * (r + 3)), e.closePath(), e.fillStyle = kn(ut(ke("#f6c14a"), ke("#f08a3c"), s * 0.8)), e.fill(), e.lineWidth = 1.6, e.strokeStyle = nf, e.stroke();
  }
  e.restore(), G6(e, r);
  const l = e.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r);
  l.addColorStop(0, kn(ut(ke("#fff2b8"), ke("#ffd08a"), s))), l.addColorStop(0.6, kn(ut(ke("#f8c548"), ke("#f59a40"), s))), l.addColorStop(1, kn(ut(ke("#e8a020"), ke("#d8642a"), s))), e.fillStyle = l, e.beginPath(), e.arc(0, 0, r, 0, Math.PI * 2), e.fill(), x2(e, r), Z6(e, r), e.restore();
}
const V6 = [
  [0.32, -0.28, 0.17],
  [-0.12, 0.34, 0.13],
  [0.42, 0.3, 0.09],
  [-0.38, -0.05, 0.1],
  [0.05, -0.02, 0.07]
];
function Y6(e, t, n, r, s, a, o, l) {
  if (e.save(), e.translate(t, n), e.globalAlpha = o, l > 0) {
    const c = e.createRadialGradient(0, 0, r, 0, 0, r * 4);
    c.addColorStop(0, `rgba(240,232,205,${0.32 * l * Math.max(0.25, s)})`), c.addColorStop(1, "rgba(240,232,205,0)"), e.fillStyle = c, e.beginPath(), e.arc(0, 0, r * 4, 0, Math.PI * 2), e.fill();
  }
  if (e.fillStyle = "rgba(232,224,196,0.14)", e.beginPath(), e.arc(0, 0, r, 0, Math.PI * 2), e.fill(), e.lineWidth = 1, e.strokeStyle = "rgba(168,132,60,0.45)", e.stroke(), s > 0.02) {
    e.rotate(a);
    const c = r * (1 - 2 * s), u = () => {
      e.beginPath(), e.arc(0, 0, r, -Math.PI / 2, Math.PI / 2), e.ellipse(0, 0, Math.max(0.5, Math.abs(c)), r, 0, Math.PI / 2, -Math.PI / 2, c > 0), e.closePath();
    };
    e.save(), e.translate(2.5, 5), u(), e.fillStyle = "rgba(20,12,0,0.25)", e.fill(), e.restore(), u(), e.save(), e.clip(), e.rotate(-a);
    const f = e.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r);
    f.addColorStop(0, "#fffbea"), f.addColorStop(1, "#e8d9a6"), e.fillStyle = f, e.fillRect(-r, -r, r * 2, r * 2);
    for (const [h, d, y] of V6)
      e.fillStyle = "rgba(176,156,104,0.35)", e.beginPath(), e.arc(h * r, d * r, y * r, 0, Math.PI * 2), e.fill();
    x2(e, r), e.restore(), u(), e.lineJoin = "round", e.lineWidth = 3, e.strokeStyle = nf, e.stroke();
  }
  e.restore();
}
const o0 = NaN, J6 = Date.now(), xs = () => new Date(Number.isNaN(o0) ? Date.now() : o0 + (Date.now() - J6));
function q6() {
  const [e, t] = E.useState(() => Ui(xs(), Or, Br));
  return E.useEffect(() => {
    const n = setInterval(() => t(Ui(xs(), Or, Br)), 6e5);
    return () => clearInterval(n);
  }, []), e;
}
function X6() {
  const e = E.useRef(null), t = E.useRef(null);
  return E.useEffect(() => {
    let n = !0;
    const r = () => O6().then((a) => n && (t.current = a)).catch(() => {
    });
    r();
    const s = setInterval(r, D6);
    return () => {
      n = !1, clearInterval(s);
    };
  }, []), E.useEffect(() => {
    var z;
    const n = e.current, r = n == null ? void 0 : n.parentElement;
    if (!n || !r) return;
    const s = n.getContext("2d");
    if (!s) return;
    const a = !!((z = window.matchMedia) != null && z.call(window, "(prefers-reduced-motion: reduce)").matches);
    let o = 600, l = 1;
    const c = () => {
      const B = r.querySelector("svg.wheel");
      if (!B) return;
      const ne = B.getBoundingClientRect(), re = r.getBoundingClientRect();
      l = Math.min(window.devicePixelRatio || 1, 2), o = Math.max(100, Math.round(Math.min(ne.width, ne.height))), n.style.left = `${ne.left - re.left + (ne.width - o) / 2}px`, n.style.top = `${ne.top - re.top + (ne.height - o) / 2}px`, n.style.width = n.style.height = `${o}px`, n.width = n.height = Math.round(o * l);
    };
    c();
    const u = new ResizeObserver(c);
    u.observe(r);
    const f = r.querySelector("svg.wheel");
    f && u.observe(f);
    const h = Tu(7), d = Array.from({ length: 160 }, () => {
      const B = h() * Math.PI * 2, ne = i0 + 8 + h() * (ue - i0 - 12);
      return { x: Math.cos(B) * ne, y: Math.sin(B) * ne, r: 0.8 + h() * 1.6, p: h() * 6.28 };
    }), y = Tu(11), g = Array.from({ length: 360 }, () => ({ x: y(), y: y(), v: 0.8 + y() * 0.4, p: y() * 6.28 }));
    let k = [], b = -1, p = 0, m = performance.now() + 8e3, w = null, S = performance.now() + 4e4 + Math.random() * 9e4, j = { at: -1 / 0, sun: Cu(xs(), Or, Br), moon: Ui(xs(), Or, Br) }, C = 0, F = 0, _ = performance.now();
    const V = (B) => {
      if (C = requestAnimationFrame(V), B - F < 1e3 / (a ? 0.02 : _6)) return;
      const ne = Math.min(0.1, (B - _) / 1e3);
      F = B, _ = B;
      const re = a ? 0 : B / 1e3;
      B - j.at > 3e4 && (j = { at: B, sun: Cu(xs(), Or, Br), moon: Ui(xs(), Or, Br) });
      const { sun: X, moon: M } = j, N = t.current, W = N ? W6(N.code) : "clear", $ = N ? jt(N.cloud / 100) : 0, T = W === "rain" || W === "drizzle" || W === "snow" || W === "storm", P = jt($ * (T ? 0.97 : W === "fog" ? 0.9 : 0.6)), G = jt((-X.altitude - 3) / 12), R = o * l / (ue * 2);
      s.setTransform(R, 0, 0, R, o * l / 2, o * l / 2), s.clearRect(-ue, -ue, ue * 2, ue * 2), s.save(), s.beginPath(), s.arc(0, 0, ue, 0, Math.PI * 2), s.clip();
      let [Z, J] = B6(X.altitude);
      const ie = G > 0.5 ? [ke("#15171c"), ke("#272a30")] : [ke("#979ca2"), ke("#c9cbcd")];
      Z = ut(Z, ut(ie[0], Z, G * 0.3), P), J = ut(J, ut(ie[1], J, G * 0.3), P);
      const ce = ut(J, ke("#1a1712"), 0.55), ve = s.createLinearGradient(0, -ue, 0, ue);
      ve.addColorStop(0, kn(Z)), ve.addColorStop(0.5, kn(J)), ve.addColorStop(1, kn(ce)), s.fillStyle = ve, s.fillRect(-ue, -ue, ue * 2, ue * 2);
      const je = G * (1 - $) ** 1.5;
      if (je > 0.02) {
        s.fillStyle = "#fff8e8";
        for (const ae of d) {
          const me = jt(-ae.y / 200 + 0.4);
          s.globalAlpha = je * me * (0.6 + 0.4 * Math.sin(re * 0.8 + ae.p * 3)), s.beginPath(), s.arc(ae.x, ae.y, ae.r, 0, Math.PI * 2), s.fill();
        }
        if (s.globalAlpha = 1, !a && je > 0.5 && B > S && (w = { t0: B, a: -Math.PI * (0.25 + Math.random() * 0.5) }, S = B + 6e4 + Math.random() * 12e4), w) {
          const ae = (B - w.t0) / 1200;
          if (ae >= 1) w = null;
          else {
            const me = w.a + ae * 0.18, x = Math.cos(me) * 500, L = Math.sin(me) * 500, A = Math.cos(me - 0.1) * 500, K = Math.sin(me - 0.1) * 500, q = s.createLinearGradient(A, K, x, L);
            q.addColorStop(0, "rgba(255,248,232,0)"), q.addColorStop(1, `rgba(255,248,232,${0.85 * Math.sin(Math.PI * ae)})`), s.strokeStyle = q, s.lineWidth = 2, s.beginPath(), s.moveTo(A, K), s.lineTo(x, L), s.stroke();
          }
        }
      }
      {
        const ae = a0(X.altitude, X.azimuth), me = Math.cos(ae) * za, x = -Math.sin(ae) * za, L = K6(X.altitude) * (X.altitude > 0 ? 1 - $ * 0.8 : 1), A = jt(1 - X.altitude / 15), K = ut(ke("#fff4d0"), ke("#ffb070"), A);
        if (X.altitude > -4) {
          const xe = s.createRadialGradient(me, x, 20, me, x, 130);
          xe.addColorStop(0, kn(K, 0.55 * L)), xe.addColorStop(1, kn(K, 0)), s.fillStyle = xe, s.beginPath(), s.arc(me, x, 130, 0, Math.PI * 2), s.fill();
        }
        const q = X.altitude > 0 ? 1 : jt(0.4 + (X.altitude + 4) / 4 * 0.6, 0.4, 1);
        Q6(s, me, x, 26, A, q, a ? 0 : re * 0.04);
      }
      {
        const ae = a0(X.altitude, X.azimuth) + Math.PI, me = Math.cos(ae) * za, x = -Math.sin(ae) * za, L = Math.sin(ae), A = L > 0 ? 1 : jt(0.4 + (L + 0.07) * 8.5, 0.4, 1), K = Math.atan2(-x, -me);
        Y6(s, me, x, 24, M.fraction, K, A, L > 0 ? G * (1 - $) : 0);
      }
      const Qe = N ? Math.round($ * 14) + (T ? 3 : 0) : 0;
      if (Qe !== b && (k = H6(Qe, 3 + Qe), b = Qe), k.length && N) {
        const ae = Math.sin(N.windDir * Math.PI / 180) * jt(N.windSpeed, 4, 60) * 0.35, me = ut(ke("#ffffff"), ke("#9aa2ac"), P), x = ut(ke("#3a4256"), ke("#1c2028"), P), L = jt(1 - Math.abs(X.altitude - 2) / 8) * (1 - P), A = ut(ut(me, x, G), ke("#f0a07a"), L * 0.45);
        s.fillStyle = kn(A, 0.6 + P * 0.3);
        for (const K of k) {
          K.x += ae * ne * (0.8 + K.s * 0.3), K.x > ue + 150 && (K.x = -ue - 150), K.x < -ue - 150 && (K.x = ue + 150);
          for (const q of K.puffs)
            s.beginPath(), s.arc(K.x + q.dx, K.y + q.dy, q.r, 0, Math.PI * 2), s.fill();
        }
      }
      if (W === "storm" && !a) {
        B > m && (p = B, m = B + 12e3 + Math.random() * 25e3);
        const ae = (B - p) / 1e3, me = ae < 0.6 ? Math.max(0, Math.sin(ae * 18)) * (1 - ae / 0.6) : 0;
        me > 0 && (s.fillStyle = `rgba(235,235,255,${0.2 * me})`, s.fillRect(-ue, -ue, ue * 2, ue * 2));
      }
      if (W === "fog") {
        const ae = G > 0.5 ? "120,128,140" : "226,228,230";
        for (let me = 0; me < 5; me++) {
          const x = -ue + 90 + me * 200, L = re * (6 + me * 3) % (ue * 2) - ue, A = s.createLinearGradient(0, x - 60, 0, x + 60);
          A.addColorStop(0, `rgba(${ae},0)`), A.addColorStop(0.5, `rgba(${ae},0.5)`), A.addColorStop(1, `rgba(${ae},0)`), s.fillStyle = A, s.fillRect(L - ue * 2, x - 60, ue * 4, 120);
        }
      }
      if (N && (W === "rain" || W === "drizzle" || W === "storm")) {
        const ae = W === "drizzle" ? 90 : Math.round(jt(80 + N.rain * 70, 100, 360)), me = Math.sin(N.windDir * Math.PI / 180) * jt(N.windSpeed, 0, 50) * 0.01, x = W === "drizzle" ? 10 : 24;
        s.strokeStyle = G > 0.5 ? "rgba(175,190,215,0.7)" : "rgba(235,242,250,0.8)", s.lineWidth = W === "drizzle" ? 1.6 : 2.4, s.beginPath();
        for (let L = 0; L < ae; L++) {
          const A = g[L];
          A.y += ne * A.v * (W === "drizzle" ? 0.35 : 0.8), A.y > 1 && (A.y -= 1);
          const K = ((A.x + A.y * me) % 1 + 1) % 1, q = -ue + K * ue * 2, xe = -ue + A.y * (ue * 2 + x) - x;
          s.moveTo(q, xe), s.lineTo(q + me * x * 2, xe + x);
        }
        s.stroke();
      }
      if (N && W === "snow") {
        const ae = Math.round(jt(100 + N.snow * 150, 100, 360)), me = Math.sin(N.windDir * Math.PI / 180) * jt(N.windSpeed, 0, 40) * 4e-3;
        s.fillStyle = "rgba(255,255,255,0.9)";
        for (let x = 0; x < ae; x++) {
          const L = g[x];
          L.y += ne * L.v * 0.06, L.y > 1 && (L.y -= 1);
          const A = ((L.x + L.y * me + Math.sin(re * 0.6 + L.p) * 0.01) % 1 + 1) % 1;
          s.beginPath(), s.arc(-ue + A * ue * 2, -ue + L.y * ue * 2, 2.6 + L.v * 2.4, 0, Math.PI * 2), s.fill();
        }
      }
      s.restore(), s.save(), s.globalCompositeOperation = "destination-out";
      const Fe = s.createRadialGradient(0, 0, ue - 46, 0, 0, ue);
      Fe.addColorStop(0, "rgba(0,0,0,0)"), Fe.addColorStop(1, "rgba(0,0,0,1)"), s.fillStyle = Fe, s.fillRect(-ue, -ue, ue * 2, ue * 2), s.restore();
    };
    return C = requestAnimationFrame(V), () => {
      cancelAnimationFrame(C), u.disconnect();
    };
  }, []), /* @__PURE__ */ i.jsx("canvas", { ref: e, className: "sky-halo", "aria-hidden": !0 });
}
const k2 = "campfire-season-theme";
function e5() {
  try {
    const e = localStorage.getItem(k2);
    if (e === "light" || e === "dark") return e;
  } catch {
  }
  return "dark";
}
function t5(e, t = 900) {
  const [n, r] = E.useState(e), s = E.useRef(e);
  return E.useEffect(() => {
    const a = s.current, o = e - a;
    if (Math.abs(o) < 0.01) return;
    const l = performance.now();
    let c = 0;
    const u = (f) => {
      const h = Math.min(1, (f - l) / t), d = h < 0.5 ? 4 * h * h * h : 1 - Math.pow(-2 * h + 2, 3) / 2;
      s.current = a + o * d, r(s.current), h < 1 && (c = requestAnimationFrame(u));
    };
    return c = requestAnimationFrame(u), () => cancelAnimationFrame(c);
  }, [e, t]), n;
}
function n5(e) {
  try {
    localStorage.setItem(k2, e);
  } catch {
  }
}
function r5({ theme: e, onTheme: t }) {
  var G;
  const n = (/* @__PURE__ */ new Date()).getMonth(), [r, s] = er("season.month", n), [a, o] = E.useState(-Lu(r)), l = t5(a), [c, u] = E.useState(null), [f, h] = er("season.pinned", null), d = E.useMemo(() => In.find((R) => R.id === f) ?? null, [f]), y = E.useCallback((R) => h((R == null ? void 0 : R.id) ?? null), [h]), [g, k] = E.useState(null), [b, p] = er("season.local", !0), [m, w] = er("season.import", !0), [S, j] = er("season.year", !0), [C, F] = er("season.kind", "all"), _ = E.useMemo(() => Jd("en"), []), V = q6(), { t: z } = _, B = E.useCallback((R) => s((R % 12 + 12) % 12), [s]);
  E.useEffect(() => {
    o((R) => {
      const J = ((-Lu(r) - R) % 360 + 540) % 360 - 180;
      return R + J;
    });
  }, [r]);
  const ne = (R) => {
    if (!(R.target instanceof HTMLElement && ["INPUT", "TEXTAREA"].includes(R.target.tagName))) {
      if (R.key === "ArrowRight") B(r + 1);
      else if (R.key === "ArrowLeft") B(r - 1);
      else if (R.key === "Escape") y(null);
      else return;
      R.preventDefault();
    }
  }, re = E.useMemo(
    () => new Set(
      In.filter((R) => !(R.origin === "local" && !b || R.origin === "import" && !m || R.origin === "yearround" && !S || C === "fruit" && R.kind !== "fruit" || C === "veg" && R.kind !== "veg")).map((R) => R.id)
    ),
    [b, m, S, C]
  ), X = E.useMemo(() => {
    var R;
    return !!((R = window.matchMedia) != null && R.call(window, "(hover: hover)").matches);
  }, []), M = E.useCallback(
    (R, Z) => {
      X && (u(R), k(Z ? { x: Z.clientX, y: Z.clientY } : null));
    },
    [X]
  ), N = E.useCallback((R) => k({ x: R.clientX, y: R.clientY }), []), W = E.useCallback(() => {
    u(null), k(null);
  }, []), $ = E.useCallback((R) => h((Z) => Z === R.id ? null : R.id), [h]), T = c ?? d, P = c ? _s(c, r) : null;
  return /* @__PURE__ */ i.jsx(_g, { value: _, children: /* @__PURE__ */ i.jsx(q4, { children: /* @__PURE__ */ i.jsxs("div", { className: "app", tabIndex: 0, onKeyDown: ne, children: [
    /* @__PURE__ */ i.jsx(Y4, {}),
    /* @__PURE__ */ i.jsxs("header", { className: "top", children: [
      /* @__PURE__ */ i.jsx("div", { className: "brand", children: /* @__PURE__ */ i.jsx("h1", { children: z.title }) }),
      /* @__PURE__ */ i.jsxs("div", { className: "month-nav", children: [
        /* @__PURE__ */ i.jsx("button", { onClick: () => B(r - 1), "aria-label": z.prevMonth, children: "‹" }),
        /* @__PURE__ */ i.jsx("span", { className: "month-name", children: _.months[r] }),
        /* @__PURE__ */ i.jsx("button", { onClick: () => B(r + 1), "aria-label": z.nextMonth, children: "›" }),
        r !== n && /* @__PURE__ */ i.jsx("button", { className: "today", onClick: () => B(n), children: z.today })
      ] }),
      /* @__PURE__ */ i.jsxs("div", { className: "filters", children: [
        /* @__PURE__ */ i.jsxs("button", { className: `toggle gold${b ? " on" : ""}`, onClick: () => p((R) => !R), children: [
          /* @__PURE__ */ i.jsx("span", { className: "dot" }),
          " ",
          z.ontario
        ] }),
        /* @__PURE__ */ i.jsxs("button", { className: `toggle copper${m ? " on" : ""}`, onClick: () => w((R) => !R), children: [
          /* @__PURE__ */ i.jsx("span", { className: "dot" }),
          " ",
          z.imported
        ] }),
        /* @__PURE__ */ i.jsxs("button", { className: `toggle silver${S ? " on" : ""}`, onClick: () => j((R) => !R), children: [
          /* @__PURE__ */ i.jsx("span", { className: "dot" }),
          " ",
          z.allYear
        ] }),
        /* @__PURE__ */ i.jsx(
          "button",
          {
            className: "theme-toggle",
            onClick: () => t(e === "dark" ? "light" : "dark"),
            "aria-label": e === "dark" ? z.toLight : z.toDark,
            title: e === "dark" ? z.toLight : z.toDark,
            children: e === "dark" ? /* @__PURE__ */ i.jsxs("svg", { viewBox: "0 0 24 24", width: "16", height: "16", "aria-hidden": !0, children: [
              /* @__PURE__ */ i.jsx("circle", { cx: "12", cy: "12", r: "4.5", fill: "currentColor" }),
              [0, 45, 90, 135, 180, 225, 270, 315].map((R) => /* @__PURE__ */ i.jsx("line", { x1: "12", y1: "2.5", x2: "12", y2: "5", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", transform: `rotate(${R} 12 12)` }, R))
            ] }) : /* @__PURE__ */ i.jsx("svg", { viewBox: "0 0 24 24", width: "16", height: "16", "aria-hidden": !0, children: /* @__PURE__ */ i.jsx("path", { d: "M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z", fill: "currentColor" }) })
          }
        ),
        /* @__PURE__ */ i.jsx("div", { className: "seg", children: ["all", "fruit", "veg"].map((R) => /* @__PURE__ */ i.jsx("button", { className: C === R ? "on" : "", onClick: () => F(R), children: R === "all" ? z.all : R === "fruit" ? z.fruit : z.veg }, R)) })
      ] })
    ] }),
    /* @__PURE__ */ i.jsxs("main", { className: "main cf-season-main", children: [
      /* @__PURE__ */ i.jsxs("div", { className: "wheel-wrap", children: [
        /* @__PURE__ */ i.jsx(X6, {}),
        /* @__PURE__ */ i.jsx(
          a6,
          {
            month: r,
            rot: l,
            visible: re,
            focusId: (T == null ? void 0 : T.id) ?? null,
            onHover: M,
            onMove: N,
            onLeave: W,
            onPick: $,
            onMonth: B,
            dark: e === "dark"
          }
        ),
        /* @__PURE__ */ i.jsx(z6, {}),
        /* @__PURE__ */ i.jsxs("div", { className: "legend", children: [
          /* @__PURE__ */ i.jsxs("span", { children: [
            /* @__PURE__ */ i.jsx("i", { className: "sw gold" }),
            " ",
            z.legend.outer
          ] }),
          /* @__PURE__ */ i.jsxs("span", { children: [
            /* @__PURE__ */ i.jsx("i", { className: "sw copper" }),
            " ",
            z.legend.middle
          ] }),
          /* @__PURE__ */ i.jsxs("span", { children: [
            /* @__PURE__ */ i.jsx("i", { className: "sw silver" }),
            " ",
            z.legend.inner
          ] }),
          /* @__PURE__ */ i.jsxs("span", { children: [
            /* @__PURE__ */ i.jsx("i", { className: "sw glow" }),
            " ",
            z.legend.glow
          ] }),
          /* @__PURE__ */ i.jsxs("span", { children: [
            /* @__PURE__ */ i.jsx("i", { className: "sw faded" }),
            " ",
            z.legend.faded
          ] }),
          /* @__PURE__ */ i.jsxs("span", { className: "legend-moon", title: z.moonHelp, children: [
            /* @__PURE__ */ i.jsx("i", { className: "sw moon" }),
            " ",
            z.moonPhase[H3(V.phase)],
            " · ",
            Math.round(V.fraction * 100),
            " %"
          ] })
        ] })
      ] }),
      /* @__PURE__ */ i.jsx(j6, { item: T, pinned: !!d && (T == null ? void 0 : T.id) === d.id, month: r, visible: re, onPick: (R) => y(R), onClose: () => y(null) })
    ] }),
    c && g && P && /* @__PURE__ */ i.jsxs("div", { className: "tooltip", style: { left: g.x + 16, top: g.y + 16 }, children: [
      /* @__PURE__ */ i.jsx("strong", { children: _.item(c).name }),
      /* @__PURE__ */ i.jsx("span", { className: `pill ${P.status}`, children: z.status[P.status] }),
      /* @__PURE__ */ i.jsxs("span", { className: "tip-sub", children: [
        ((G = _.item(c).sources[c.sources.indexOf(P.source)]) == null ? void 0 : G.region) ?? P.source.region,
        " · ",
        _.range(P.source.months)
      ] }),
      /* @__PURE__ */ i.jsx("span", { className: "tip-hint", children: (d == null ? void 0 : d.id) === c.id ? z.clickUnpin : z.clickPin })
    ] })
  ] }) }) });
}
const s5 = [
  { id: "ttc", label: "The TTC" },
  { id: "season", label: "In season" },
  { id: "weather", label: "Weather" }
];
function i5({ root: e, start: t }) {
  const [n, r] = er("tab", t), s = Ji(), a = s.livePeers(), [o, l] = E.useState(e5), c = E.useMemo(() => Jd("en"), []);
  return E.useEffect(() => {
    e.dataset.theme = o, e.dataset.tab = n, n5(o);
  }, [e, o, n]), E.useEffect(() => s.me({ tab: n }), [s, n]), E.useEffect(() => {
    e.scrollTop = 0;
  }, [e, n]), /* @__PURE__ */ i.jsxs(_g, { value: c, children: [
    /* @__PURE__ */ i.jsxs("div", { className: "cf-bar", children: [
      /* @__PURE__ */ i.jsx("div", { className: "centre-tabs cf-tabs", role: "tablist", "aria-label": "View", children: s5.map((u) => {
        const f = a.filter((h) => h.tab === u.id);
        return /* @__PURE__ */ i.jsxs("button", { role: "tab", "aria-selected": n === u.id, className: n === u.id ? "on" : "", onClick: () => r(u.id), children: [
          u.label,
          !!f.length && /* @__PURE__ */ i.jsx("span", { className: "cf-faces", children: f.slice(0, 4).map((h) => /* @__PURE__ */ i.jsx(Sg, { id: h.id, size: 18, title: `${s.name(h.id)}${h.free ? " (free look)" : ""}` }, h.id)) })
        ] }, u.id);
      }) }),
      /* @__PURE__ */ i.jsx(Ev, {})
    ] }),
    n === "ttc" && /* @__PURE__ */ i.jsx("div", { className: "model-wrap", children: /* @__PURE__ */ i.jsx(m3, { dark: o === "dark" }) }),
    n === "season" && /* @__PURE__ */ i.jsx(r5, { theme: o, onTheme: l }),
    n === "weather" && /* @__PURE__ */ i.jsxs("div", { className: "model-wrap library-wrap", children: [
      /* @__PURE__ */ i.jsx(B4, { nobody: !0, rundown: !0 }),
      /* @__PURE__ */ i.jsx(H4, {})
    ] })
  ] });
}
function a5(e, t = "ttc", n = null) {
  const r = document.createElement("div");
  r.className = "season-root cf-toronto", e.append(r);
  const s = new $g(n), a = w1(r);
  return a.render(
    /* @__PURE__ */ i.jsx(Cv, { store: s, children: /* @__PURE__ */ i.jsx(i5, { root: r, start: t }) })
  ), () => {
    s.destroy(), a.unmount(), r.remove();
  };
}
export {
  a5 as mount
};
