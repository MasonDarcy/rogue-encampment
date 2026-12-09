var _p = { exports: {} }, Ho = {}, Dp = { exports: {} }, xe = {};
/**
 * @license React
 * react.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var Pi = Symbol.for("react.element"), Kg = Symbol.for("react.portal"), Hg = Symbol.for("react.fragment"), Ug = Symbol.for("react.strict_mode"), Gg = Symbol.for("react.profiler"), Zg = Symbol.for("react.provider"), Vg = Symbol.for("react.context"), Qg = Symbol.for("react.forward_ref"), Yg = Symbol.for("react.suspense"), Jg = Symbol.for("react.memo"), qg = Symbol.for("react.lazy"), Zd = Symbol.iterator;
function Xg(e) {
  return e === null || typeof e != "object" ? null : (e = Zd && e[Zd] || e["@@iterator"], typeof e == "function" ? e : null);
}
var Pp = { isMounted: function() {
  return !1;
}, enqueueForceUpdate: function() {
}, enqueueReplaceState: function() {
}, enqueueSetState: function() {
} }, Op = Object.assign, Bp = {};
function Ms(e, t, n) {
  this.props = e, this.context = t, this.refs = Bp, this.updater = n || Pp;
}
Ms.prototype.isReactComponent = {};
Ms.prototype.setState = function(e, t) {
  if (typeof e != "object" && typeof e != "function" && e != null) throw Error("setState(...): takes an object of state variables to update or a function which returns an object of state variables.");
  this.updater.enqueueSetState(this, e, t, "setState");
};
Ms.prototype.forceUpdate = function(e) {
  this.updater.enqueueForceUpdate(this, e, "forceUpdate");
};
function Wp() {
}
Wp.prototype = Ms.prototype;
function ku(e, t, n) {
  this.props = e, this.context = t, this.refs = Bp, this.updater = n || Pp;
}
var wu = ku.prototype = new Wp();
wu.constructor = ku;
Op(wu, Ms.prototype);
wu.isPureReactComponent = !0;
var Vd = Array.isArray, Kp = Object.prototype.hasOwnProperty, vu = { current: null }, Hp = { key: !0, ref: !0, __self: !0, __source: !0 };
function Up(e, t, n) {
  var r, s = {}, a = null, o = null;
  if (t != null) for (r in t.ref !== void 0 && (o = t.ref), t.key !== void 0 && (a = "" + t.key), t) Kp.call(t, r) && !Hp.hasOwnProperty(r) && (s[r] = t[r]);
  var l = arguments.length - 2;
  if (l === 1) s.children = n;
  else if (1 < l) {
    for (var c = Array(l), u = 0; u < l; u++) c[u] = arguments[u + 2];
    s.children = c;
  }
  if (e && e.defaultProps) for (r in l = e.defaultProps, l) s[r] === void 0 && (s[r] = l[r]);
  return { $$typeof: Pi, type: e, key: a, ref: o, props: s, _owner: vu.current };
}
function e2(e, t) {
  return { $$typeof: Pi, type: e.type, key: t, ref: e.ref, props: e.props, _owner: e._owner };
}
function $u(e) {
  return typeof e == "object" && e !== null && e.$$typeof === Pi;
}
function t2(e) {
  var t = { "=": "=0", ":": "=2" };
  return "$" + e.replace(/[=:]/g, function(n) {
    return t[n];
  });
}
var Qd = /\/+/g;
function yl(e, t) {
  return typeof e == "object" && e !== null && e.key != null ? t2("" + e.key) : t.toString(36);
}
function Ca(e, t, n, r, s) {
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
        case Pi:
        case Kg:
          o = !0;
      }
  }
  if (o) return o = e, s = s(o), e = r === "" ? "." + yl(o, 0) : r, Vd(s) ? (n = "", e != null && (n = e.replace(Qd, "$&/") + "/"), Ca(s, t, n, "", function(u) {
    return u;
  })) : s != null && ($u(s) && (s = e2(s, n + (!s.key || o && o.key === s.key ? "" : ("" + s.key).replace(Qd, "$&/") + "/") + e)), t.push(s)), 1;
  if (o = 0, r = r === "" ? "." : r + ":", Vd(e)) for (var l = 0; l < e.length; l++) {
    a = e[l];
    var c = r + yl(a, l);
    o += Ca(a, t, n, c, s);
  }
  else if (c = Xg(e), typeof c == "function") for (e = c.call(e), l = 0; !(a = e.next()).done; ) a = a.value, c = r + yl(a, l++), o += Ca(a, t, n, c, s);
  else if (a === "object") throw t = String(e), Error("Objects are not valid as a React child (found: " + (t === "[object Object]" ? "object with keys {" + Object.keys(e).join(", ") + "}" : t) + "). If you meant to render a collection of children, use an array instead.");
  return o;
}
function Qi(e, t, n) {
  if (e == null) return e;
  var r = [], s = 0;
  return Ca(e, r, "", "", function(a) {
    return t.call(n, a, s++);
  }), r;
}
function n2(e) {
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
var pt = { current: null }, La = { transition: null }, r2 = { ReactCurrentDispatcher: pt, ReactCurrentBatchConfig: La, ReactCurrentOwner: vu };
function Gp() {
  throw Error("act(...) is not supported in production builds of React.");
}
xe.Children = { map: Qi, forEach: function(e, t, n) {
  Qi(e, function() {
    t.apply(this, arguments);
  }, n);
}, count: function(e) {
  var t = 0;
  return Qi(e, function() {
    t++;
  }), t;
}, toArray: function(e) {
  return Qi(e, function(t) {
    return t;
  }) || [];
}, only: function(e) {
  if (!$u(e)) throw Error("React.Children.only expected to receive a single React element child.");
  return e;
} };
xe.Component = Ms;
xe.Fragment = Hg;
xe.Profiler = Gg;
xe.PureComponent = ku;
xe.StrictMode = Ug;
xe.Suspense = Yg;
xe.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED = r2;
xe.act = Gp;
xe.cloneElement = function(e, t, n) {
  if (e == null) throw Error("React.cloneElement(...): The argument must be a React element, but you passed " + e + ".");
  var r = Op({}, e.props), s = e.key, a = e.ref, o = e._owner;
  if (t != null) {
    if (t.ref !== void 0 && (a = t.ref, o = vu.current), t.key !== void 0 && (s = "" + t.key), e.type && e.type.defaultProps) var l = e.type.defaultProps;
    for (c in t) Kp.call(t, c) && !Hp.hasOwnProperty(c) && (r[c] = t[c] === void 0 && l !== void 0 ? l[c] : t[c]);
  }
  var c = arguments.length - 2;
  if (c === 1) r.children = n;
  else if (1 < c) {
    l = Array(c);
    for (var u = 0; u < c; u++) l[u] = arguments[u + 2];
    r.children = l;
  }
  return { $$typeof: Pi, type: e.type, key: s, ref: a, props: r, _owner: o };
};
xe.createContext = function(e) {
  return e = { $$typeof: Vg, _currentValue: e, _currentValue2: e, _threadCount: 0, Provider: null, Consumer: null, _defaultValue: null, _globalName: null }, e.Provider = { $$typeof: Zg, _context: e }, e.Consumer = e;
};
xe.createElement = Up;
xe.createFactory = function(e) {
  var t = Up.bind(null, e);
  return t.type = e, t;
};
xe.createRef = function() {
  return { current: null };
};
xe.forwardRef = function(e) {
  return { $$typeof: Qg, render: e };
};
xe.isValidElement = $u;
xe.lazy = function(e) {
  return { $$typeof: qg, _payload: { _status: -1, _result: e }, _init: n2 };
};
xe.memo = function(e, t) {
  return { $$typeof: Jg, type: e, compare: t === void 0 ? null : t };
};
xe.startTransition = function(e) {
  var t = La.transition;
  La.transition = {};
  try {
    e();
  } finally {
    La.transition = t;
  }
};
xe.unstable_act = Gp;
xe.useCallback = function(e, t) {
  return pt.current.useCallback(e, t);
};
xe.useContext = function(e) {
  return pt.current.useContext(e);
};
xe.useDebugValue = function() {
};
xe.useDeferredValue = function(e) {
  return pt.current.useDeferredValue(e);
};
xe.useEffect = function(e, t) {
  return pt.current.useEffect(e, t);
};
xe.useId = function() {
  return pt.current.useId();
};
xe.useImperativeHandle = function(e, t, n) {
  return pt.current.useImperativeHandle(e, t, n);
};
xe.useInsertionEffect = function(e, t) {
  return pt.current.useInsertionEffect(e, t);
};
xe.useLayoutEffect = function(e, t) {
  return pt.current.useLayoutEffect(e, t);
};
xe.useMemo = function(e, t) {
  return pt.current.useMemo(e, t);
};
xe.useReducer = function(e, t, n) {
  return pt.current.useReducer(e, t, n);
};
xe.useRef = function(e) {
  return pt.current.useRef(e);
};
xe.useState = function(e) {
  return pt.current.useState(e);
};
xe.useSyncExternalStore = function(e, t, n) {
  return pt.current.useSyncExternalStore(e, t, n);
};
xe.useTransition = function() {
  return pt.current.useTransition();
};
xe.version = "18.3.1";
Dp.exports = xe;
var z = Dp.exports;
/**
 * @license React
 * react-jsx-runtime.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var s2 = z, i2 = Symbol.for("react.element"), a2 = Symbol.for("react.fragment"), o2 = Object.prototype.hasOwnProperty, l2 = s2.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner, c2 = { key: !0, ref: !0, __self: !0, __source: !0 };
function Zp(e, t, n) {
  var r, s = {}, a = null, o = null;
  n !== void 0 && (a = "" + n), t.key !== void 0 && (a = "" + t.key), t.ref !== void 0 && (o = t.ref);
  for (r in t) o2.call(t, r) && !c2.hasOwnProperty(r) && (s[r] = t[r]);
  if (e && e.defaultProps) for (r in t = e.defaultProps, t) s[r] === void 0 && (s[r] = t[r]);
  return { $$typeof: i2, type: e, key: a, ref: o, props: s, _owner: l2.current };
}
Ho.Fragment = a2;
Ho.jsx = Zp;
Ho.jsxs = Zp;
_p.exports = Ho;
var i = _p.exports, Vp = { exports: {} }, Bt = {}, Qp = { exports: {} }, Yp = {};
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
  function t($, F) {
    var L = $.length;
    $.push(F);
    e: for (; 0 < L; ) {
      var G = L - 1 >>> 1, V = $[G];
      if (0 < s(V, F)) $[G] = F, $[L] = V, L = G;
      else break e;
    }
  }
  function n($) {
    return $.length === 0 ? null : $[0];
  }
  function r($) {
    if ($.length === 0) return null;
    var F = $[0], L = $.pop();
    if (L !== F) {
      $[0] = L;
      e: for (var G = 0, V = $.length, J = V >>> 1; G < J; ) {
        var q = 2 * (G + 1) - 1, oe = $[q], pe = q + 1, je = $[pe];
        if (0 > s(oe, L)) pe < V && 0 > s(je, oe) ? ($[G] = je, $[pe] = L, G = pe) : ($[G] = oe, $[q] = L, G = q);
        else if (pe < V && 0 > s(je, L)) $[G] = je, $[pe] = L, G = pe;
        else break e;
      }
    }
    return F;
  }
  function s($, F) {
    var L = $.sortIndex - F.sortIndex;
    return L !== 0 ? L : $.id - F.id;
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
  var c = [], u = [], f = 1, h = null, d = 3, y = !1, g = !1, x = !1, M = typeof setTimeout == "function" ? setTimeout : null, p = typeof clearTimeout == "function" ? clearTimeout : null, m = typeof setImmediate < "u" ? setImmediate : null;
  typeof navigator < "u" && navigator.scheduling !== void 0 && navigator.scheduling.isInputPending !== void 0 && navigator.scheduling.isInputPending.bind(navigator.scheduling);
  function k($) {
    for (var F = n(u); F !== null; ) {
      if (F.callback === null) r(u);
      else if (F.startTime <= $) r(u), F.sortIndex = F.expirationTime, t(c, F);
      else break;
      F = n(u);
    }
  }
  function S($) {
    if (x = !1, k($), !g) if (n(c) !== null) g = !0, T(j);
    else {
      var F = n(u);
      F !== null && D(S, F.startTime - $);
    }
  }
  function j($, F) {
    g = !1, x && (x = !1, p(N), N = -1), y = !0;
    var L = d;
    try {
      for (k(F), h = n(c); h !== null && (!(h.expirationTime > F) || $ && !B()); ) {
        var G = h.callback;
        if (typeof G == "function") {
          h.callback = null, d = h.priorityLevel;
          var V = G(h.expirationTime <= F);
          F = e.unstable_now(), typeof V == "function" ? h.callback = V : h === n(c) && r(c), k(F);
        } else r(c);
        h = n(c);
      }
      if (h !== null) var J = !0;
      else {
        var q = n(u);
        q !== null && D(S, q.startTime - F), J = !1;
      }
      return J;
    } finally {
      h = null, d = L, y = !1;
    }
  }
  var E = !1, R = null, N = -1, Y = 5, O = -1;
  function B() {
    return !(e.unstable_now() - O < Y);
  }
  function se() {
    if (R !== null) {
      var $ = e.unstable_now();
      O = $;
      var F = !0;
      try {
        F = R(!0, $);
      } finally {
        F ? ae() : (E = !1, R = null);
      }
    } else E = !1;
  }
  var ae;
  if (typeof m == "function") ae = function() {
    m(se);
  };
  else if (typeof MessageChannel < "u") {
    var ne = new MessageChannel(), C = ne.port2;
    ne.port1.onmessage = se, ae = function() {
      C.postMessage(null);
    };
  } else ae = function() {
    M(se, 0);
  };
  function T($) {
    R = $, E || (E = !0, ae());
  }
  function D($, F) {
    N = M(function() {
      $(e.unstable_now());
    }, F);
  }
  e.unstable_IdlePriority = 5, e.unstable_ImmediatePriority = 1, e.unstable_LowPriority = 4, e.unstable_NormalPriority = 3, e.unstable_Profiling = null, e.unstable_UserBlockingPriority = 2, e.unstable_cancelCallback = function($) {
    $.callback = null;
  }, e.unstable_continueExecution = function() {
    g || y || (g = !0, T(j));
  }, e.unstable_forceFrameRate = function($) {
    0 > $ || 125 < $ ? console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported") : Y = 0 < $ ? Math.floor(1e3 / $) : 5;
  }, e.unstable_getCurrentPriorityLevel = function() {
    return d;
  }, e.unstable_getFirstCallbackNode = function() {
    return n(c);
  }, e.unstable_next = function($) {
    switch (d) {
      case 1:
      case 2:
      case 3:
        var F = 3;
        break;
      default:
        F = d;
    }
    var L = d;
    d = F;
    try {
      return $();
    } finally {
      d = L;
    }
  }, e.unstable_pauseExecution = function() {
  }, e.unstable_requestPaint = function() {
  }, e.unstable_runWithPriority = function($, F) {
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
    var L = d;
    d = $;
    try {
      return F();
    } finally {
      d = L;
    }
  }, e.unstable_scheduleCallback = function($, F, L) {
    var G = e.unstable_now();
    switch (typeof L == "object" && L !== null ? (L = L.delay, L = typeof L == "number" && 0 < L ? G + L : G) : L = G, $) {
      case 1:
        var V = -1;
        break;
      case 2:
        V = 250;
        break;
      case 5:
        V = 1073741823;
        break;
      case 4:
        V = 1e4;
        break;
      default:
        V = 5e3;
    }
    return V = L + V, $ = { id: f++, callback: F, priorityLevel: $, startTime: L, expirationTime: V, sortIndex: -1 }, L > G ? ($.sortIndex = L, t(u, $), n(c) === null && $ === n(u) && (x ? (p(N), N = -1) : x = !0, D(S, L - G))) : ($.sortIndex = V, t(c, $), g || y || (g = !0, T(j))), $;
  }, e.unstable_shouldYield = B, e.unstable_wrapCallback = function($) {
    var F = d;
    return function() {
      var L = d;
      d = F;
      try {
        return $.apply(this, arguments);
      } finally {
        d = L;
      }
    };
  };
})(Yp);
Qp.exports = Yp;
var u2 = Qp.exports;
/**
 * @license React
 * react-dom.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var d2 = z, Ot = u2;
function U(e) {
  for (var t = "https://reactjs.org/docs/error-decoder.html?invariant=" + e, n = 1; n < arguments.length; n++) t += "&args[]=" + encodeURIComponent(arguments[n]);
  return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
}
var Jp = /* @__PURE__ */ new Set(), gi = {};
function Hr(e, t) {
  ks(e, t), ks(e + "Capture", t);
}
function ks(e, t) {
  for (gi[e] = t, e = 0; e < t.length; e++) Jp.add(t[e]);
}
var En = !(typeof window > "u" || typeof window.document > "u" || typeof window.document.createElement > "u"), lc = Object.prototype.hasOwnProperty, f2 = /^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/, Yd = {}, Jd = {};
function h2(e) {
  return lc.call(Jd, e) ? !0 : lc.call(Yd, e) ? !1 : f2.test(e) ? Jd[e] = !0 : (Yd[e] = !0, !1);
}
function p2(e, t, n, r) {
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
function m2(e, t, n, r) {
  if (t === null || typeof t > "u" || p2(e, t, n, r)) return !0;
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
function mt(e, t, n, r, s, a, o) {
  this.acceptsBooleans = t === 2 || t === 3 || t === 4, this.attributeName = r, this.attributeNamespace = s, this.mustUseProperty = n, this.propertyName = e, this.type = t, this.sanitizeURL = a, this.removeEmptyString = o;
}
var tt = {};
"children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(e) {
  tt[e] = new mt(e, 0, !1, e, null, !1, !1);
});
[["acceptCharset", "accept-charset"], ["className", "class"], ["htmlFor", "for"], ["httpEquiv", "http-equiv"]].forEach(function(e) {
  var t = e[0];
  tt[t] = new mt(t, 1, !1, e[1], null, !1, !1);
});
["contentEditable", "draggable", "spellCheck", "value"].forEach(function(e) {
  tt[e] = new mt(e, 2, !1, e.toLowerCase(), null, !1, !1);
});
["autoReverse", "externalResourcesRequired", "focusable", "preserveAlpha"].forEach(function(e) {
  tt[e] = new mt(e, 2, !1, e, null, !1, !1);
});
"allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(e) {
  tt[e] = new mt(e, 3, !1, e.toLowerCase(), null, !1, !1);
});
["checked", "multiple", "muted", "selected"].forEach(function(e) {
  tt[e] = new mt(e, 3, !0, e, null, !1, !1);
});
["capture", "download"].forEach(function(e) {
  tt[e] = new mt(e, 4, !1, e, null, !1, !1);
});
["cols", "rows", "size", "span"].forEach(function(e) {
  tt[e] = new mt(e, 6, !1, e, null, !1, !1);
});
["rowSpan", "start"].forEach(function(e) {
  tt[e] = new mt(e, 5, !1, e.toLowerCase(), null, !1, !1);
});
var ju = /[\-:]([a-z])/g;
function bu(e) {
  return e[1].toUpperCase();
}
"accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(e) {
  var t = e.replace(
    ju,
    bu
  );
  tt[t] = new mt(t, 1, !1, e, null, !1, !1);
});
"xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(e) {
  var t = e.replace(ju, bu);
  tt[t] = new mt(t, 1, !1, e, "http://www.w3.org/1999/xlink", !1, !1);
});
["xml:base", "xml:lang", "xml:space"].forEach(function(e) {
  var t = e.replace(ju, bu);
  tt[t] = new mt(t, 1, !1, e, "http://www.w3.org/XML/1998/namespace", !1, !1);
});
["tabIndex", "crossOrigin"].forEach(function(e) {
  tt[e] = new mt(e, 1, !1, e.toLowerCase(), null, !1, !1);
});
tt.xlinkHref = new mt("xlinkHref", 1, !1, "xlink:href", "http://www.w3.org/1999/xlink", !0, !1);
["src", "href", "action", "formAction"].forEach(function(e) {
  tt[e] = new mt(e, 1, !1, e.toLowerCase(), null, !0, !0);
});
function Su(e, t, n, r) {
  var s = tt.hasOwnProperty(t) ? tt[t] : null;
  (s !== null ? s.type !== 0 : r || !(2 < t.length) || t[0] !== "o" && t[0] !== "O" || t[1] !== "n" && t[1] !== "N") && (m2(t, n, s, r) && (n = null), r || s === null ? h2(t) && (n === null ? e.removeAttribute(t) : e.setAttribute(t, "" + n)) : s.mustUseProperty ? e[s.propertyName] = n === null ? s.type === 3 ? !1 : "" : n : (t = s.attributeName, r = s.attributeNamespace, n === null ? e.removeAttribute(t) : (s = s.type, n = s === 3 || s === 4 && n === !0 ? "" : "" + n, r ? e.setAttributeNS(r, t, n) : e.setAttribute(t, n))));
}
var Rn = d2.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED, Yi = Symbol.for("react.element"), Xr = Symbol.for("react.portal"), es = Symbol.for("react.fragment"), Mu = Symbol.for("react.strict_mode"), cc = Symbol.for("react.profiler"), qp = Symbol.for("react.provider"), Xp = Symbol.for("react.context"), Cu = Symbol.for("react.forward_ref"), uc = Symbol.for("react.suspense"), dc = Symbol.for("react.suspense_list"), Lu = Symbol.for("react.memo"), Gn = Symbol.for("react.lazy"), e0 = Symbol.for("react.offscreen"), qd = Symbol.iterator;
function Is(e) {
  return e === null || typeof e != "object" ? null : (e = qd && e[qd] || e["@@iterator"], typeof e == "function" ? e : null);
}
var ze = Object.assign, xl;
function Vs(e) {
  if (xl === void 0) try {
    throw Error();
  } catch (n) {
    var t = n.stack.trim().match(/\n( *(at )?)/);
    xl = t && t[1] || "";
  }
  return `
` + xl + e;
}
var kl = !1;
function wl(e, t) {
  if (!e || kl) return "";
  kl = !0;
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
    kl = !1, Error.prepareStackTrace = n;
  }
  return (e = e ? e.displayName || e.name : "") ? Vs(e) : "";
}
function g2(e) {
  switch (e.tag) {
    case 5:
      return Vs(e.type);
    case 16:
      return Vs("Lazy");
    case 13:
      return Vs("Suspense");
    case 19:
      return Vs("SuspenseList");
    case 0:
    case 2:
    case 15:
      return e = wl(e.type, !1), e;
    case 11:
      return e = wl(e.type.render, !1), e;
    case 1:
      return e = wl(e.type, !0), e;
    default:
      return "";
  }
}
function fc(e) {
  if (e == null) return null;
  if (typeof e == "function") return e.displayName || e.name || null;
  if (typeof e == "string") return e;
  switch (e) {
    case es:
      return "Fragment";
    case Xr:
      return "Portal";
    case cc:
      return "Profiler";
    case Mu:
      return "StrictMode";
    case uc:
      return "Suspense";
    case dc:
      return "SuspenseList";
  }
  if (typeof e == "object") switch (e.$$typeof) {
    case Xp:
      return (e.displayName || "Context") + ".Consumer";
    case qp:
      return (e._context.displayName || "Context") + ".Provider";
    case Cu:
      var t = e.render;
      return e = e.displayName, e || (e = t.displayName || t.name || "", e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef"), e;
    case Lu:
      return t = e.displayName || null, t !== null ? t : fc(e.type) || "Memo";
    case Gn:
      t = e._payload, e = e._init;
      try {
        return fc(e(t));
      } catch {
      }
  }
  return null;
}
function y2(e) {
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
      return fc(t);
    case 8:
      return t === Mu ? "StrictMode" : "Mode";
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
function cr(e) {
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
function t0(e) {
  var t = e.type;
  return (e = e.nodeName) && e.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
}
function x2(e) {
  var t = t0(e) ? "checked" : "value", n = Object.getOwnPropertyDescriptor(e.constructor.prototype, t), r = "" + e[t];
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
function Ji(e) {
  e._valueTracker || (e._valueTracker = x2(e));
}
function n0(e) {
  if (!e) return !1;
  var t = e._valueTracker;
  if (!t) return !0;
  var n = t.getValue(), r = "";
  return e && (r = t0(e) ? e.checked ? "true" : "false" : e.value), e = r, e !== n ? (t.setValue(e), !0) : !1;
}
function eo(e) {
  if (e = e || (typeof document < "u" ? document : void 0), typeof e > "u") return null;
  try {
    return e.activeElement || e.body;
  } catch {
    return e.body;
  }
}
function hc(e, t) {
  var n = t.checked;
  return ze({}, t, { defaultChecked: void 0, defaultValue: void 0, value: void 0, checked: n ?? e._wrapperState.initialChecked });
}
function Xd(e, t) {
  var n = t.defaultValue == null ? "" : t.defaultValue, r = t.checked != null ? t.checked : t.defaultChecked;
  n = cr(t.value != null ? t.value : n), e._wrapperState = { initialChecked: r, initialValue: n, controlled: t.type === "checkbox" || t.type === "radio" ? t.checked != null : t.value != null };
}
function r0(e, t) {
  t = t.checked, t != null && Su(e, "checked", t, !1);
}
function pc(e, t) {
  r0(e, t);
  var n = cr(t.value), r = t.type;
  if (n != null) r === "number" ? (n === 0 && e.value === "" || e.value != n) && (e.value = "" + n) : e.value !== "" + n && (e.value = "" + n);
  else if (r === "submit" || r === "reset") {
    e.removeAttribute("value");
    return;
  }
  t.hasOwnProperty("value") ? mc(e, t.type, n) : t.hasOwnProperty("defaultValue") && mc(e, t.type, cr(t.defaultValue)), t.checked == null && t.defaultChecked != null && (e.defaultChecked = !!t.defaultChecked);
}
function ef(e, t, n) {
  if (t.hasOwnProperty("value") || t.hasOwnProperty("defaultValue")) {
    var r = t.type;
    if (!(r !== "submit" && r !== "reset" || t.value !== void 0 && t.value !== null)) return;
    t = "" + e._wrapperState.initialValue, n || t === e.value || (e.value = t), e.defaultValue = t;
  }
  n = e.name, n !== "" && (e.name = ""), e.defaultChecked = !!e._wrapperState.initialChecked, n !== "" && (e.name = n);
}
function mc(e, t, n) {
  (t !== "number" || eo(e.ownerDocument) !== e) && (n == null ? e.defaultValue = "" + e._wrapperState.initialValue : e.defaultValue !== "" + n && (e.defaultValue = "" + n));
}
var Qs = Array.isArray;
function hs(e, t, n, r) {
  if (e = e.options, t) {
    t = {};
    for (var s = 0; s < n.length; s++) t["$" + n[s]] = !0;
    for (n = 0; n < e.length; n++) s = t.hasOwnProperty("$" + e[n].value), e[n].selected !== s && (e[n].selected = s), s && r && (e[n].defaultSelected = !0);
  } else {
    for (n = "" + cr(n), t = null, s = 0; s < e.length; s++) {
      if (e[s].value === n) {
        e[s].selected = !0, r && (e[s].defaultSelected = !0);
        return;
      }
      t !== null || e[s].disabled || (t = e[s]);
    }
    t !== null && (t.selected = !0);
  }
}
function gc(e, t) {
  if (t.dangerouslySetInnerHTML != null) throw Error(U(91));
  return ze({}, t, { value: void 0, defaultValue: void 0, children: "" + e._wrapperState.initialValue });
}
function tf(e, t) {
  var n = t.value;
  if (n == null) {
    if (n = t.children, t = t.defaultValue, n != null) {
      if (t != null) throw Error(U(92));
      if (Qs(n)) {
        if (1 < n.length) throw Error(U(93));
        n = n[0];
      }
      t = n;
    }
    t == null && (t = ""), n = t;
  }
  e._wrapperState = { initialValue: cr(n) };
}
function s0(e, t) {
  var n = cr(t.value), r = cr(t.defaultValue);
  n != null && (n = "" + n, n !== e.value && (e.value = n), t.defaultValue == null && e.defaultValue !== n && (e.defaultValue = n)), r != null && (e.defaultValue = "" + r);
}
function nf(e) {
  var t = e.textContent;
  t === e._wrapperState.initialValue && t !== "" && t !== null && (e.value = t);
}
function i0(e) {
  switch (e) {
    case "svg":
      return "http://www.w3.org/2000/svg";
    case "math":
      return "http://www.w3.org/1998/Math/MathML";
    default:
      return "http://www.w3.org/1999/xhtml";
  }
}
function yc(e, t) {
  return e == null || e === "http://www.w3.org/1999/xhtml" ? i0(t) : e === "http://www.w3.org/2000/svg" && t === "foreignObject" ? "http://www.w3.org/1999/xhtml" : e;
}
var qi, a0 = function(e) {
  return typeof MSApp < "u" && MSApp.execUnsafeLocalFunction ? function(t, n, r, s) {
    MSApp.execUnsafeLocalFunction(function() {
      return e(t, n, r, s);
    });
  } : e;
}(function(e, t) {
  if (e.namespaceURI !== "http://www.w3.org/2000/svg" || "innerHTML" in e) e.innerHTML = t;
  else {
    for (qi = qi || document.createElement("div"), qi.innerHTML = "<svg>" + t.valueOf().toString() + "</svg>", t = qi.firstChild; e.firstChild; ) e.removeChild(e.firstChild);
    for (; t.firstChild; ) e.appendChild(t.firstChild);
  }
});
function yi(e, t) {
  if (t) {
    var n = e.firstChild;
    if (n && n === e.lastChild && n.nodeType === 3) {
      n.nodeValue = t;
      return;
    }
  }
  e.textContent = t;
}
var ri = {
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
}, k2 = ["Webkit", "ms", "Moz", "O"];
Object.keys(ri).forEach(function(e) {
  k2.forEach(function(t) {
    t = t + e.charAt(0).toUpperCase() + e.substring(1), ri[t] = ri[e];
  });
});
function o0(e, t, n) {
  return t == null || typeof t == "boolean" || t === "" ? "" : n || typeof t != "number" || t === 0 || ri.hasOwnProperty(e) && ri[e] ? ("" + t).trim() : t + "px";
}
function l0(e, t) {
  e = e.style;
  for (var n in t) if (t.hasOwnProperty(n)) {
    var r = n.indexOf("--") === 0, s = o0(n, t[n], r);
    n === "float" && (n = "cssFloat"), r ? e.setProperty(n, s) : e[n] = s;
  }
}
var w2 = ze({ menuitem: !0 }, { area: !0, base: !0, br: !0, col: !0, embed: !0, hr: !0, img: !0, input: !0, keygen: !0, link: !0, meta: !0, param: !0, source: !0, track: !0, wbr: !0 });
function xc(e, t) {
  if (t) {
    if (w2[e] && (t.children != null || t.dangerouslySetInnerHTML != null)) throw Error(U(137, e));
    if (t.dangerouslySetInnerHTML != null) {
      if (t.children != null) throw Error(U(60));
      if (typeof t.dangerouslySetInnerHTML != "object" || !("__html" in t.dangerouslySetInnerHTML)) throw Error(U(61));
    }
    if (t.style != null && typeof t.style != "object") throw Error(U(62));
  }
}
function kc(e, t) {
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
var wc = null;
function Eu(e) {
  return e = e.target || e.srcElement || window, e.correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
}
var vc = null, ps = null, ms = null;
function rf(e) {
  if (e = Wi(e)) {
    if (typeof vc != "function") throw Error(U(280));
    var t = e.stateNode;
    t && (t = Qo(t), vc(e.stateNode, e.type, t));
  }
}
function c0(e) {
  ps ? ms ? ms.push(e) : ms = [e] : ps = e;
}
function u0() {
  if (ps) {
    var e = ps, t = ms;
    if (ms = ps = null, rf(e), t) for (e = 0; e < t.length; e++) rf(t[e]);
  }
}
function d0(e, t) {
  return e(t);
}
function f0() {
}
var vl = !1;
function h0(e, t, n) {
  if (vl) return e(t, n);
  vl = !0;
  try {
    return d0(e, t, n);
  } finally {
    vl = !1, (ps !== null || ms !== null) && (f0(), u0());
  }
}
function xi(e, t) {
  var n = e.stateNode;
  if (n === null) return null;
  var r = Qo(n);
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
var $c = !1;
if (En) try {
  var zs = {};
  Object.defineProperty(zs, "passive", { get: function() {
    $c = !0;
  } }), window.addEventListener("test", zs, zs), window.removeEventListener("test", zs, zs);
} catch {
  $c = !1;
}
function v2(e, t, n, r, s, a, o, l, c) {
  var u = Array.prototype.slice.call(arguments, 3);
  try {
    t.apply(n, u);
  } catch (f) {
    this.onError(f);
  }
}
var si = !1, to = null, no = !1, jc = null, $2 = { onError: function(e) {
  si = !0, to = e;
} };
function j2(e, t, n, r, s, a, o, l, c) {
  si = !1, to = null, v2.apply($2, arguments);
}
function b2(e, t, n, r, s, a, o, l, c) {
  if (j2.apply(this, arguments), si) {
    if (si) {
      var u = to;
      si = !1, to = null;
    } else throw Error(U(198));
    no || (no = !0, jc = u);
  }
}
function Ur(e) {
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
function p0(e) {
  if (e.tag === 13) {
    var t = e.memoizedState;
    if (t === null && (e = e.alternate, e !== null && (t = e.memoizedState)), t !== null) return t.dehydrated;
  }
  return null;
}
function sf(e) {
  if (Ur(e) !== e) throw Error(U(188));
}
function S2(e) {
  var t = e.alternate;
  if (!t) {
    if (t = Ur(e), t === null) throw Error(U(188));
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
        if (a === n) return sf(s), e;
        if (a === r) return sf(s), t;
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
function m0(e) {
  return e = S2(e), e !== null ? g0(e) : null;
}
function g0(e) {
  if (e.tag === 5 || e.tag === 6) return e;
  for (e = e.child; e !== null; ) {
    var t = g0(e);
    if (t !== null) return t;
    e = e.sibling;
  }
  return null;
}
var y0 = Ot.unstable_scheduleCallback, af = Ot.unstable_cancelCallback, M2 = Ot.unstable_shouldYield, C2 = Ot.unstable_requestPaint, De = Ot.unstable_now, L2 = Ot.unstable_getCurrentPriorityLevel, Nu = Ot.unstable_ImmediatePriority, x0 = Ot.unstable_UserBlockingPriority, ro = Ot.unstable_NormalPriority, E2 = Ot.unstable_LowPriority, k0 = Ot.unstable_IdlePriority, Uo = null, xn = null;
function N2(e) {
  if (xn && typeof xn.onCommitFiberRoot == "function") try {
    xn.onCommitFiberRoot(Uo, e, void 0, (e.current.flags & 128) === 128);
  } catch {
  }
}
var rn = Math.clz32 ? Math.clz32 : F2, T2 = Math.log, A2 = Math.LN2;
function F2(e) {
  return e >>>= 0, e === 0 ? 32 : 31 - (T2(e) / A2 | 0) | 0;
}
var Xi = 64, ea = 4194304;
function Ys(e) {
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
function so(e, t) {
  var n = e.pendingLanes;
  if (n === 0) return 0;
  var r = 0, s = e.suspendedLanes, a = e.pingedLanes, o = n & 268435455;
  if (o !== 0) {
    var l = o & ~s;
    l !== 0 ? r = Ys(l) : (a &= o, a !== 0 && (r = Ys(a)));
  } else o = n & ~s, o !== 0 ? r = Ys(o) : a !== 0 && (r = Ys(a));
  if (r === 0) return 0;
  if (t !== 0 && t !== r && !(t & s) && (s = r & -r, a = t & -t, s >= a || s === 16 && (a & 4194240) !== 0)) return t;
  if (r & 4 && (r |= n & 16), t = e.entangledLanes, t !== 0) for (e = e.entanglements, t &= r; 0 < t; ) n = 31 - rn(t), s = 1 << n, r |= e[n], t &= ~s;
  return r;
}
function I2(e, t) {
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
function z2(e, t) {
  for (var n = e.suspendedLanes, r = e.pingedLanes, s = e.expirationTimes, a = e.pendingLanes; 0 < a; ) {
    var o = 31 - rn(a), l = 1 << o, c = s[o];
    c === -1 ? (!(l & n) || l & r) && (s[o] = I2(l, t)) : c <= t && (e.expiredLanes |= l), a &= ~l;
  }
}
function bc(e) {
  return e = e.pendingLanes & -1073741825, e !== 0 ? e : e & 1073741824 ? 1073741824 : 0;
}
function w0() {
  var e = Xi;
  return Xi <<= 1, !(Xi & 4194240) && (Xi = 64), e;
}
function $l(e) {
  for (var t = [], n = 0; 31 > n; n++) t.push(e);
  return t;
}
function Oi(e, t, n) {
  e.pendingLanes |= t, t !== 536870912 && (e.suspendedLanes = 0, e.pingedLanes = 0), e = e.eventTimes, t = 31 - rn(t), e[t] = n;
}
function R2(e, t) {
  var n = e.pendingLanes & ~t;
  e.pendingLanes = t, e.suspendedLanes = 0, e.pingedLanes = 0, e.expiredLanes &= t, e.mutableReadLanes &= t, e.entangledLanes &= t, t = e.entanglements;
  var r = e.eventTimes;
  for (e = e.expirationTimes; 0 < n; ) {
    var s = 31 - rn(n), a = 1 << s;
    t[s] = 0, r[s] = -1, e[s] = -1, n &= ~a;
  }
}
function Tu(e, t) {
  var n = e.entangledLanes |= t;
  for (e = e.entanglements; n; ) {
    var r = 31 - rn(n), s = 1 << r;
    s & t | e[r] & t && (e[r] |= t), n &= ~s;
  }
}
var be = 0;
function v0(e) {
  return e &= -e, 1 < e ? 4 < e ? e & 268435455 ? 16 : 536870912 : 4 : 1;
}
var $0, Au, j0, b0, S0, Sc = !1, ta = [], er = null, tr = null, nr = null, ki = /* @__PURE__ */ new Map(), wi = /* @__PURE__ */ new Map(), Vn = [], _2 = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset submit".split(" ");
function of(e, t) {
  switch (e) {
    case "focusin":
    case "focusout":
      er = null;
      break;
    case "dragenter":
    case "dragleave":
      tr = null;
      break;
    case "mouseover":
    case "mouseout":
      nr = null;
      break;
    case "pointerover":
    case "pointerout":
      ki.delete(t.pointerId);
      break;
    case "gotpointercapture":
    case "lostpointercapture":
      wi.delete(t.pointerId);
  }
}
function Rs(e, t, n, r, s, a) {
  return e === null || e.nativeEvent !== a ? (e = { blockedOn: t, domEventName: n, eventSystemFlags: r, nativeEvent: a, targetContainers: [s] }, t !== null && (t = Wi(t), t !== null && Au(t)), e) : (e.eventSystemFlags |= r, t = e.targetContainers, s !== null && t.indexOf(s) === -1 && t.push(s), e);
}
function D2(e, t, n, r, s) {
  switch (t) {
    case "focusin":
      return er = Rs(er, e, t, n, r, s), !0;
    case "dragenter":
      return tr = Rs(tr, e, t, n, r, s), !0;
    case "mouseover":
      return nr = Rs(nr, e, t, n, r, s), !0;
    case "pointerover":
      var a = s.pointerId;
      return ki.set(a, Rs(ki.get(a) || null, e, t, n, r, s)), !0;
    case "gotpointercapture":
      return a = s.pointerId, wi.set(a, Rs(wi.get(a) || null, e, t, n, r, s)), !0;
  }
  return !1;
}
function M0(e) {
  var t = Mr(e.target);
  if (t !== null) {
    var n = Ur(t);
    if (n !== null) {
      if (t = n.tag, t === 13) {
        if (t = p0(n), t !== null) {
          e.blockedOn = t, S0(e.priority, function() {
            j0(n);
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
function Ea(e) {
  if (e.blockedOn !== null) return !1;
  for (var t = e.targetContainers; 0 < t.length; ) {
    var n = Mc(e.domEventName, e.eventSystemFlags, t[0], e.nativeEvent);
    if (n === null) {
      n = e.nativeEvent;
      var r = new n.constructor(n.type, n);
      wc = r, n.target.dispatchEvent(r), wc = null;
    } else return t = Wi(n), t !== null && Au(t), e.blockedOn = n, !1;
    t.shift();
  }
  return !0;
}
function lf(e, t, n) {
  Ea(e) && n.delete(t);
}
function P2() {
  Sc = !1, er !== null && Ea(er) && (er = null), tr !== null && Ea(tr) && (tr = null), nr !== null && Ea(nr) && (nr = null), ki.forEach(lf), wi.forEach(lf);
}
function _s(e, t) {
  e.blockedOn === t && (e.blockedOn = null, Sc || (Sc = !0, Ot.unstable_scheduleCallback(Ot.unstable_NormalPriority, P2)));
}
function vi(e) {
  function t(s) {
    return _s(s, e);
  }
  if (0 < ta.length) {
    _s(ta[0], e);
    for (var n = 1; n < ta.length; n++) {
      var r = ta[n];
      r.blockedOn === e && (r.blockedOn = null);
    }
  }
  for (er !== null && _s(er, e), tr !== null && _s(tr, e), nr !== null && _s(nr, e), ki.forEach(t), wi.forEach(t), n = 0; n < Vn.length; n++) r = Vn[n], r.blockedOn === e && (r.blockedOn = null);
  for (; 0 < Vn.length && (n = Vn[0], n.blockedOn === null); ) M0(n), n.blockedOn === null && Vn.shift();
}
var gs = Rn.ReactCurrentBatchConfig, io = !0;
function O2(e, t, n, r) {
  var s = be, a = gs.transition;
  gs.transition = null;
  try {
    be = 1, Fu(e, t, n, r);
  } finally {
    be = s, gs.transition = a;
  }
}
function B2(e, t, n, r) {
  var s = be, a = gs.transition;
  gs.transition = null;
  try {
    be = 4, Fu(e, t, n, r);
  } finally {
    be = s, gs.transition = a;
  }
}
function Fu(e, t, n, r) {
  if (io) {
    var s = Mc(e, t, n, r);
    if (s === null) Al(e, t, r, ao, n), of(e, r);
    else if (D2(s, e, t, n, r)) r.stopPropagation();
    else if (of(e, r), t & 4 && -1 < _2.indexOf(e)) {
      for (; s !== null; ) {
        var a = Wi(s);
        if (a !== null && $0(a), a = Mc(e, t, n, r), a === null && Al(e, t, r, ao, n), a === s) break;
        s = a;
      }
      s !== null && r.stopPropagation();
    } else Al(e, t, r, null, n);
  }
}
var ao = null;
function Mc(e, t, n, r) {
  if (ao = null, e = Eu(r), e = Mr(e), e !== null) if (t = Ur(e), t === null) e = null;
  else if (n = t.tag, n === 13) {
    if (e = p0(t), e !== null) return e;
    e = null;
  } else if (n === 3) {
    if (t.stateNode.current.memoizedState.isDehydrated) return t.tag === 3 ? t.stateNode.containerInfo : null;
    e = null;
  } else t !== e && (e = null);
  return ao = e, null;
}
function C0(e) {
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
      switch (L2()) {
        case Nu:
          return 1;
        case x0:
          return 4;
        case ro:
        case E2:
          return 16;
        case k0:
          return 536870912;
        default:
          return 16;
      }
    default:
      return 16;
  }
}
var Yn = null, Iu = null, Na = null;
function L0() {
  if (Na) return Na;
  var e, t = Iu, n = t.length, r, s = "value" in Yn ? Yn.value : Yn.textContent, a = s.length;
  for (e = 0; e < n && t[e] === s[e]; e++) ;
  var o = n - e;
  for (r = 1; r <= o && t[n - r] === s[a - r]; r++) ;
  return Na = s.slice(e, 1 < r ? 1 - r : void 0);
}
function Ta(e) {
  var t = e.keyCode;
  return "charCode" in e ? (e = e.charCode, e === 0 && t === 13 && (e = 13)) : e = t, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
}
function na() {
  return !0;
}
function cf() {
  return !1;
}
function Wt(e) {
  function t(n, r, s, a, o) {
    this._reactName = n, this._targetInst = s, this.type = r, this.nativeEvent = a, this.target = o, this.currentTarget = null;
    for (var l in e) e.hasOwnProperty(l) && (n = e[l], this[l] = n ? n(a) : a[l]);
    return this.isDefaultPrevented = (a.defaultPrevented != null ? a.defaultPrevented : a.returnValue === !1) ? na : cf, this.isPropagationStopped = cf, this;
  }
  return ze(t.prototype, { preventDefault: function() {
    this.defaultPrevented = !0;
    var n = this.nativeEvent;
    n && (n.preventDefault ? n.preventDefault() : typeof n.returnValue != "unknown" && (n.returnValue = !1), this.isDefaultPrevented = na);
  }, stopPropagation: function() {
    var n = this.nativeEvent;
    n && (n.stopPropagation ? n.stopPropagation() : typeof n.cancelBubble != "unknown" && (n.cancelBubble = !0), this.isPropagationStopped = na);
  }, persist: function() {
  }, isPersistent: na }), t;
}
var Cs = { eventPhase: 0, bubbles: 0, cancelable: 0, timeStamp: function(e) {
  return e.timeStamp || Date.now();
}, defaultPrevented: 0, isTrusted: 0 }, zu = Wt(Cs), Bi = ze({}, Cs, { view: 0, detail: 0 }), W2 = Wt(Bi), jl, bl, Ds, Go = ze({}, Bi, { screenX: 0, screenY: 0, clientX: 0, clientY: 0, pageX: 0, pageY: 0, ctrlKey: 0, shiftKey: 0, altKey: 0, metaKey: 0, getModifierState: Ru, button: 0, buttons: 0, relatedTarget: function(e) {
  return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget;
}, movementX: function(e) {
  return "movementX" in e ? e.movementX : (e !== Ds && (Ds && e.type === "mousemove" ? (jl = e.screenX - Ds.screenX, bl = e.screenY - Ds.screenY) : bl = jl = 0, Ds = e), jl);
}, movementY: function(e) {
  return "movementY" in e ? e.movementY : bl;
} }), uf = Wt(Go), K2 = ze({}, Go, { dataTransfer: 0 }), H2 = Wt(K2), U2 = ze({}, Bi, { relatedTarget: 0 }), Sl = Wt(U2), G2 = ze({}, Cs, { animationName: 0, elapsedTime: 0, pseudoElement: 0 }), Z2 = Wt(G2), V2 = ze({}, Cs, { clipboardData: function(e) {
  return "clipboardData" in e ? e.clipboardData : window.clipboardData;
} }), Q2 = Wt(V2), Y2 = ze({}, Cs, { data: 0 }), df = Wt(Y2), J2 = {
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
}, q2 = {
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
}, X2 = { Alt: "altKey", Control: "ctrlKey", Meta: "metaKey", Shift: "shiftKey" };
function ey(e) {
  var t = this.nativeEvent;
  return t.getModifierState ? t.getModifierState(e) : (e = X2[e]) ? !!t[e] : !1;
}
function Ru() {
  return ey;
}
var ty = ze({}, Bi, { key: function(e) {
  if (e.key) {
    var t = J2[e.key] || e.key;
    if (t !== "Unidentified") return t;
  }
  return e.type === "keypress" ? (e = Ta(e), e === 13 ? "Enter" : String.fromCharCode(e)) : e.type === "keydown" || e.type === "keyup" ? q2[e.keyCode] || "Unidentified" : "";
}, code: 0, location: 0, ctrlKey: 0, shiftKey: 0, altKey: 0, metaKey: 0, repeat: 0, locale: 0, getModifierState: Ru, charCode: function(e) {
  return e.type === "keypress" ? Ta(e) : 0;
}, keyCode: function(e) {
  return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
}, which: function(e) {
  return e.type === "keypress" ? Ta(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
} }), ny = Wt(ty), ry = ze({}, Go, { pointerId: 0, width: 0, height: 0, pressure: 0, tangentialPressure: 0, tiltX: 0, tiltY: 0, twist: 0, pointerType: 0, isPrimary: 0 }), ff = Wt(ry), sy = ze({}, Bi, { touches: 0, targetTouches: 0, changedTouches: 0, altKey: 0, metaKey: 0, ctrlKey: 0, shiftKey: 0, getModifierState: Ru }), iy = Wt(sy), ay = ze({}, Cs, { propertyName: 0, elapsedTime: 0, pseudoElement: 0 }), oy = Wt(ay), ly = ze({}, Go, {
  deltaX: function(e) {
    return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
  },
  deltaY: function(e) {
    return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
  },
  deltaZ: 0,
  deltaMode: 0
}), cy = Wt(ly), uy = [9, 13, 27, 32], _u = En && "CompositionEvent" in window, ii = null;
En && "documentMode" in document && (ii = document.documentMode);
var dy = En && "TextEvent" in window && !ii, E0 = En && (!_u || ii && 8 < ii && 11 >= ii), hf = " ", pf = !1;
function N0(e, t) {
  switch (e) {
    case "keyup":
      return uy.indexOf(t.keyCode) !== -1;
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
function T0(e) {
  return e = e.detail, typeof e == "object" && "data" in e ? e.data : null;
}
var ts = !1;
function fy(e, t) {
  switch (e) {
    case "compositionend":
      return T0(t);
    case "keypress":
      return t.which !== 32 ? null : (pf = !0, hf);
    case "textInput":
      return e = t.data, e === hf && pf ? null : e;
    default:
      return null;
  }
}
function hy(e, t) {
  if (ts) return e === "compositionend" || !_u && N0(e, t) ? (e = L0(), Na = Iu = Yn = null, ts = !1, e) : null;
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
      return E0 && t.locale !== "ko" ? null : t.data;
    default:
      return null;
  }
}
var py = { color: !0, date: !0, datetime: !0, "datetime-local": !0, email: !0, month: !0, number: !0, password: !0, range: !0, search: !0, tel: !0, text: !0, time: !0, url: !0, week: !0 };
function mf(e) {
  var t = e && e.nodeName && e.nodeName.toLowerCase();
  return t === "input" ? !!py[e.type] : t === "textarea";
}
function A0(e, t, n, r) {
  c0(r), t = oo(t, "onChange"), 0 < t.length && (n = new zu("onChange", "change", null, n, r), e.push({ event: n, listeners: t }));
}
var ai = null, $i = null;
function my(e) {
  K0(e, 0);
}
function Zo(e) {
  var t = ss(e);
  if (n0(t)) return e;
}
function gy(e, t) {
  if (e === "change") return t;
}
var F0 = !1;
if (En) {
  var Ml;
  if (En) {
    var Cl = "oninput" in document;
    if (!Cl) {
      var gf = document.createElement("div");
      gf.setAttribute("oninput", "return;"), Cl = typeof gf.oninput == "function";
    }
    Ml = Cl;
  } else Ml = !1;
  F0 = Ml && (!document.documentMode || 9 < document.documentMode);
}
function yf() {
  ai && (ai.detachEvent("onpropertychange", I0), $i = ai = null);
}
function I0(e) {
  if (e.propertyName === "value" && Zo($i)) {
    var t = [];
    A0(t, $i, e, Eu(e)), h0(my, t);
  }
}
function yy(e, t, n) {
  e === "focusin" ? (yf(), ai = t, $i = n, ai.attachEvent("onpropertychange", I0)) : e === "focusout" && yf();
}
function xy(e) {
  if (e === "selectionchange" || e === "keyup" || e === "keydown") return Zo($i);
}
function ky(e, t) {
  if (e === "click") return Zo(t);
}
function wy(e, t) {
  if (e === "input" || e === "change") return Zo(t);
}
function vy(e, t) {
  return e === t && (e !== 0 || 1 / e === 1 / t) || e !== e && t !== t;
}
var an = typeof Object.is == "function" ? Object.is : vy;
function ji(e, t) {
  if (an(e, t)) return !0;
  if (typeof e != "object" || e === null || typeof t != "object" || t === null) return !1;
  var n = Object.keys(e), r = Object.keys(t);
  if (n.length !== r.length) return !1;
  for (r = 0; r < n.length; r++) {
    var s = n[r];
    if (!lc.call(t, s) || !an(e[s], t[s])) return !1;
  }
  return !0;
}
function xf(e) {
  for (; e && e.firstChild; ) e = e.firstChild;
  return e;
}
function kf(e, t) {
  var n = xf(e);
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
    n = xf(n);
  }
}
function z0(e, t) {
  return e && t ? e === t ? !0 : e && e.nodeType === 3 ? !1 : t && t.nodeType === 3 ? z0(e, t.parentNode) : "contains" in e ? e.contains(t) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(t) & 16) : !1 : !1;
}
function R0() {
  for (var e = window, t = eo(); t instanceof e.HTMLIFrameElement; ) {
    try {
      var n = typeof t.contentWindow.location.href == "string";
    } catch {
      n = !1;
    }
    if (n) e = t.contentWindow;
    else break;
    t = eo(e.document);
  }
  return t;
}
function Du(e) {
  var t = e && e.nodeName && e.nodeName.toLowerCase();
  return t && (t === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || t === "textarea" || e.contentEditable === "true");
}
function $y(e) {
  var t = R0(), n = e.focusedElem, r = e.selectionRange;
  if (t !== n && n && n.ownerDocument && z0(n.ownerDocument.documentElement, n)) {
    if (r !== null && Du(n)) {
      if (t = r.start, e = r.end, e === void 0 && (e = t), "selectionStart" in n) n.selectionStart = t, n.selectionEnd = Math.min(e, n.value.length);
      else if (e = (t = n.ownerDocument || document) && t.defaultView || window, e.getSelection) {
        e = e.getSelection();
        var s = n.textContent.length, a = Math.min(r.start, s);
        r = r.end === void 0 ? a : Math.min(r.end, s), !e.extend && a > r && (s = r, r = a, a = s), s = kf(n, a);
        var o = kf(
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
var jy = En && "documentMode" in document && 11 >= document.documentMode, ns = null, Cc = null, oi = null, Lc = !1;
function wf(e, t, n) {
  var r = n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
  Lc || ns == null || ns !== eo(r) || (r = ns, "selectionStart" in r && Du(r) ? r = { start: r.selectionStart, end: r.selectionEnd } : (r = (r.ownerDocument && r.ownerDocument.defaultView || window).getSelection(), r = { anchorNode: r.anchorNode, anchorOffset: r.anchorOffset, focusNode: r.focusNode, focusOffset: r.focusOffset }), oi && ji(oi, r) || (oi = r, r = oo(Cc, "onSelect"), 0 < r.length && (t = new zu("onSelect", "select", null, t, n), e.push({ event: t, listeners: r }), t.target = ns)));
}
function ra(e, t) {
  var n = {};
  return n[e.toLowerCase()] = t.toLowerCase(), n["Webkit" + e] = "webkit" + t, n["Moz" + e] = "moz" + t, n;
}
var rs = { animationend: ra("Animation", "AnimationEnd"), animationiteration: ra("Animation", "AnimationIteration"), animationstart: ra("Animation", "AnimationStart"), transitionend: ra("Transition", "TransitionEnd") }, Ll = {}, _0 = {};
En && (_0 = document.createElement("div").style, "AnimationEvent" in window || (delete rs.animationend.animation, delete rs.animationiteration.animation, delete rs.animationstart.animation), "TransitionEvent" in window || delete rs.transitionend.transition);
function Vo(e) {
  if (Ll[e]) return Ll[e];
  if (!rs[e]) return e;
  var t = rs[e], n;
  for (n in t) if (t.hasOwnProperty(n) && n in _0) return Ll[e] = t[n];
  return e;
}
var D0 = Vo("animationend"), P0 = Vo("animationiteration"), O0 = Vo("animationstart"), B0 = Vo("transitionend"), W0 = /* @__PURE__ */ new Map(), vf = "abort auxClick cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");
function dr(e, t) {
  W0.set(e, t), Hr(t, [e]);
}
for (var El = 0; El < vf.length; El++) {
  var Nl = vf[El], by = Nl.toLowerCase(), Sy = Nl[0].toUpperCase() + Nl.slice(1);
  dr(by, "on" + Sy);
}
dr(D0, "onAnimationEnd");
dr(P0, "onAnimationIteration");
dr(O0, "onAnimationStart");
dr("dblclick", "onDoubleClick");
dr("focusin", "onFocus");
dr("focusout", "onBlur");
dr(B0, "onTransitionEnd");
ks("onMouseEnter", ["mouseout", "mouseover"]);
ks("onMouseLeave", ["mouseout", "mouseover"]);
ks("onPointerEnter", ["pointerout", "pointerover"]);
ks("onPointerLeave", ["pointerout", "pointerover"]);
Hr("onChange", "change click focusin focusout input keydown keyup selectionchange".split(" "));
Hr("onSelect", "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" "));
Hr("onBeforeInput", ["compositionend", "keypress", "textInput", "paste"]);
Hr("onCompositionEnd", "compositionend focusout keydown keypress keyup mousedown".split(" "));
Hr("onCompositionStart", "compositionstart focusout keydown keypress keyup mousedown".split(" "));
Hr("onCompositionUpdate", "compositionupdate focusout keydown keypress keyup mousedown".split(" "));
var Js = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "), My = new Set("cancel close invalid load scroll toggle".split(" ").concat(Js));
function $f(e, t, n) {
  var r = e.type || "unknown-event";
  e.currentTarget = n, b2(r, t, void 0, e), e.currentTarget = null;
}
function K0(e, t) {
  t = (t & 4) !== 0;
  for (var n = 0; n < e.length; n++) {
    var r = e[n], s = r.event;
    r = r.listeners;
    e: {
      var a = void 0;
      if (t) for (var o = r.length - 1; 0 <= o; o--) {
        var l = r[o], c = l.instance, u = l.currentTarget;
        if (l = l.listener, c !== a && s.isPropagationStopped()) break e;
        $f(s, l, u), a = c;
      }
      else for (o = 0; o < r.length; o++) {
        if (l = r[o], c = l.instance, u = l.currentTarget, l = l.listener, c !== a && s.isPropagationStopped()) break e;
        $f(s, l, u), a = c;
      }
    }
  }
  if (no) throw e = jc, no = !1, jc = null, e;
}
function Ee(e, t) {
  var n = t[Fc];
  n === void 0 && (n = t[Fc] = /* @__PURE__ */ new Set());
  var r = e + "__bubble";
  n.has(r) || (H0(t, e, 2, !1), n.add(r));
}
function Tl(e, t, n) {
  var r = 0;
  t && (r |= 4), H0(n, e, r, t);
}
var sa = "_reactListening" + Math.random().toString(36).slice(2);
function bi(e) {
  if (!e[sa]) {
    e[sa] = !0, Jp.forEach(function(n) {
      n !== "selectionchange" && (My.has(n) || Tl(n, !1, e), Tl(n, !0, e));
    });
    var t = e.nodeType === 9 ? e : e.ownerDocument;
    t === null || t[sa] || (t[sa] = !0, Tl("selectionchange", !1, t));
  }
}
function H0(e, t, n, r) {
  switch (C0(t)) {
    case 1:
      var s = O2;
      break;
    case 4:
      s = B2;
      break;
    default:
      s = Fu;
  }
  n = s.bind(null, t, n, e), s = void 0, !$c || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (s = !0), r ? s !== void 0 ? e.addEventListener(t, n, { capture: !0, passive: s }) : e.addEventListener(t, n, !0) : s !== void 0 ? e.addEventListener(t, n, { passive: s }) : e.addEventListener(t, n, !1);
}
function Al(e, t, n, r, s) {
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
        if (o = Mr(l), o === null) return;
        if (c = o.tag, c === 5 || c === 6) {
          r = a = o;
          continue e;
        }
        l = l.parentNode;
      }
    }
    r = r.return;
  }
  h0(function() {
    var u = a, f = Eu(n), h = [];
    e: {
      var d = W0.get(e);
      if (d !== void 0) {
        var y = zu, g = e;
        switch (e) {
          case "keypress":
            if (Ta(n) === 0) break e;
          case "keydown":
          case "keyup":
            y = ny;
            break;
          case "focusin":
            g = "focus", y = Sl;
            break;
          case "focusout":
            g = "blur", y = Sl;
            break;
          case "beforeblur":
          case "afterblur":
            y = Sl;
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
            y = uf;
            break;
          case "drag":
          case "dragend":
          case "dragenter":
          case "dragexit":
          case "dragleave":
          case "dragover":
          case "dragstart":
          case "drop":
            y = H2;
            break;
          case "touchcancel":
          case "touchend":
          case "touchmove":
          case "touchstart":
            y = iy;
            break;
          case D0:
          case P0:
          case O0:
            y = Z2;
            break;
          case B0:
            y = oy;
            break;
          case "scroll":
            y = W2;
            break;
          case "wheel":
            y = cy;
            break;
          case "copy":
          case "cut":
          case "paste":
            y = Q2;
            break;
          case "gotpointercapture":
          case "lostpointercapture":
          case "pointercancel":
          case "pointerdown":
          case "pointermove":
          case "pointerout":
          case "pointerover":
          case "pointerup":
            y = ff;
        }
        var x = (t & 4) !== 0, M = !x && e === "scroll", p = x ? d !== null ? d + "Capture" : null : d;
        x = [];
        for (var m = u, k; m !== null; ) {
          k = m;
          var S = k.stateNode;
          if (k.tag === 5 && S !== null && (k = S, p !== null && (S = xi(m, p), S != null && x.push(Si(m, S, k)))), M) break;
          m = m.return;
        }
        0 < x.length && (d = new y(d, g, null, n, f), h.push({ event: d, listeners: x }));
      }
    }
    if (!(t & 7)) {
      e: {
        if (d = e === "mouseover" || e === "pointerover", y = e === "mouseout" || e === "pointerout", d && n !== wc && (g = n.relatedTarget || n.fromElement) && (Mr(g) || g[Nn])) break e;
        if ((y || d) && (d = f.window === f ? f : (d = f.ownerDocument) ? d.defaultView || d.parentWindow : window, y ? (g = n.relatedTarget || n.toElement, y = u, g = g ? Mr(g) : null, g !== null && (M = Ur(g), g !== M || g.tag !== 5 && g.tag !== 6) && (g = null)) : (y = null, g = u), y !== g)) {
          if (x = uf, S = "onMouseLeave", p = "onMouseEnter", m = "mouse", (e === "pointerout" || e === "pointerover") && (x = ff, S = "onPointerLeave", p = "onPointerEnter", m = "pointer"), M = y == null ? d : ss(y), k = g == null ? d : ss(g), d = new x(S, m + "leave", y, n, f), d.target = M, d.relatedTarget = k, S = null, Mr(f) === u && (x = new x(p, m + "enter", g, n, f), x.target = k, x.relatedTarget = M, S = x), M = S, y && g) t: {
            for (x = y, p = g, m = 0, k = x; k; k = Zr(k)) m++;
            for (k = 0, S = p; S; S = Zr(S)) k++;
            for (; 0 < m - k; ) x = Zr(x), m--;
            for (; 0 < k - m; ) p = Zr(p), k--;
            for (; m--; ) {
              if (x === p || p !== null && x === p.alternate) break t;
              x = Zr(x), p = Zr(p);
            }
            x = null;
          }
          else x = null;
          y !== null && jf(h, d, y, x, !1), g !== null && M !== null && jf(h, M, g, x, !0);
        }
      }
      e: {
        if (d = u ? ss(u) : window, y = d.nodeName && d.nodeName.toLowerCase(), y === "select" || y === "input" && d.type === "file") var j = gy;
        else if (mf(d)) if (F0) j = wy;
        else {
          j = xy;
          var E = yy;
        }
        else (y = d.nodeName) && y.toLowerCase() === "input" && (d.type === "checkbox" || d.type === "radio") && (j = ky);
        if (j && (j = j(e, u))) {
          A0(h, j, n, f);
          break e;
        }
        E && E(e, d, u), e === "focusout" && (E = d._wrapperState) && E.controlled && d.type === "number" && mc(d, "number", d.value);
      }
      switch (E = u ? ss(u) : window, e) {
        case "focusin":
          (mf(E) || E.contentEditable === "true") && (ns = E, Cc = u, oi = null);
          break;
        case "focusout":
          oi = Cc = ns = null;
          break;
        case "mousedown":
          Lc = !0;
          break;
        case "contextmenu":
        case "mouseup":
        case "dragend":
          Lc = !1, wf(h, n, f);
          break;
        case "selectionchange":
          if (jy) break;
        case "keydown":
        case "keyup":
          wf(h, n, f);
      }
      var R;
      if (_u) e: {
        switch (e) {
          case "compositionstart":
            var N = "onCompositionStart";
            break e;
          case "compositionend":
            N = "onCompositionEnd";
            break e;
          case "compositionupdate":
            N = "onCompositionUpdate";
            break e;
        }
        N = void 0;
      }
      else ts ? N0(e, n) && (N = "onCompositionEnd") : e === "keydown" && n.keyCode === 229 && (N = "onCompositionStart");
      N && (E0 && n.locale !== "ko" && (ts || N !== "onCompositionStart" ? N === "onCompositionEnd" && ts && (R = L0()) : (Yn = f, Iu = "value" in Yn ? Yn.value : Yn.textContent, ts = !0)), E = oo(u, N), 0 < E.length && (N = new df(N, e, null, n, f), h.push({ event: N, listeners: E }), R ? N.data = R : (R = T0(n), R !== null && (N.data = R)))), (R = dy ? fy(e, n) : hy(e, n)) && (u = oo(u, "onBeforeInput"), 0 < u.length && (f = new df("onBeforeInput", "beforeinput", null, n, f), h.push({ event: f, listeners: u }), f.data = R));
    }
    K0(h, t);
  });
}
function Si(e, t, n) {
  return { instance: e, listener: t, currentTarget: n };
}
function oo(e, t) {
  for (var n = t + "Capture", r = []; e !== null; ) {
    var s = e, a = s.stateNode;
    s.tag === 5 && a !== null && (s = a, a = xi(e, n), a != null && r.unshift(Si(e, a, s)), a = xi(e, t), a != null && r.push(Si(e, a, s))), e = e.return;
  }
  return r;
}
function Zr(e) {
  if (e === null) return null;
  do
    e = e.return;
  while (e && e.tag !== 5);
  return e || null;
}
function jf(e, t, n, r, s) {
  for (var a = t._reactName, o = []; n !== null && n !== r; ) {
    var l = n, c = l.alternate, u = l.stateNode;
    if (c !== null && c === r) break;
    l.tag === 5 && u !== null && (l = u, s ? (c = xi(n, a), c != null && o.unshift(Si(n, c, l))) : s || (c = xi(n, a), c != null && o.push(Si(n, c, l)))), n = n.return;
  }
  o.length !== 0 && e.push({ event: t, listeners: o });
}
var Cy = /\r\n?/g, Ly = /\u0000|\uFFFD/g;
function bf(e) {
  return (typeof e == "string" ? e : "" + e).replace(Cy, `
`).replace(Ly, "");
}
function ia(e, t, n) {
  if (t = bf(t), bf(e) !== t && n) throw Error(U(425));
}
function lo() {
}
var Ec = null, Nc = null;
function Tc(e, t) {
  return e === "textarea" || e === "noscript" || typeof t.children == "string" || typeof t.children == "number" || typeof t.dangerouslySetInnerHTML == "object" && t.dangerouslySetInnerHTML !== null && t.dangerouslySetInnerHTML.__html != null;
}
var Ac = typeof setTimeout == "function" ? setTimeout : void 0, Ey = typeof clearTimeout == "function" ? clearTimeout : void 0, Sf = typeof Promise == "function" ? Promise : void 0, Ny = typeof queueMicrotask == "function" ? queueMicrotask : typeof Sf < "u" ? function(e) {
  return Sf.resolve(null).then(e).catch(Ty);
} : Ac;
function Ty(e) {
  setTimeout(function() {
    throw e;
  });
}
function Fl(e, t) {
  var n = t, r = 0;
  do {
    var s = n.nextSibling;
    if (e.removeChild(n), s && s.nodeType === 8) if (n = s.data, n === "/$") {
      if (r === 0) {
        e.removeChild(s), vi(t);
        return;
      }
      r--;
    } else n !== "$" && n !== "$?" && n !== "$!" || r++;
    n = s;
  } while (n);
  vi(t);
}
function rr(e) {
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
function Mf(e) {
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
var Ls = Math.random().toString(36).slice(2), mn = "__reactFiber$" + Ls, Mi = "__reactProps$" + Ls, Nn = "__reactContainer$" + Ls, Fc = "__reactEvents$" + Ls, Ay = "__reactListeners$" + Ls, Fy = "__reactHandles$" + Ls;
function Mr(e) {
  var t = e[mn];
  if (t) return t;
  for (var n = e.parentNode; n; ) {
    if (t = n[Nn] || n[mn]) {
      if (n = t.alternate, t.child !== null || n !== null && n.child !== null) for (e = Mf(e); e !== null; ) {
        if (n = e[mn]) return n;
        e = Mf(e);
      }
      return t;
    }
    e = n, n = e.parentNode;
  }
  return null;
}
function Wi(e) {
  return e = e[mn] || e[Nn], !e || e.tag !== 5 && e.tag !== 6 && e.tag !== 13 && e.tag !== 3 ? null : e;
}
function ss(e) {
  if (e.tag === 5 || e.tag === 6) return e.stateNode;
  throw Error(U(33));
}
function Qo(e) {
  return e[Mi] || null;
}
var Ic = [], is = -1;
function fr(e) {
  return { current: e };
}
function Te(e) {
  0 > is || (e.current = Ic[is], Ic[is] = null, is--);
}
function Le(e, t) {
  is++, Ic[is] = e.current, e.current = t;
}
var ur = {}, ct = fr(ur), bt = fr(!1), _r = ur;
function ws(e, t) {
  var n = e.type.contextTypes;
  if (!n) return ur;
  var r = e.stateNode;
  if (r && r.__reactInternalMemoizedUnmaskedChildContext === t) return r.__reactInternalMemoizedMaskedChildContext;
  var s = {}, a;
  for (a in n) s[a] = t[a];
  return r && (e = e.stateNode, e.__reactInternalMemoizedUnmaskedChildContext = t, e.__reactInternalMemoizedMaskedChildContext = s), s;
}
function St(e) {
  return e = e.childContextTypes, e != null;
}
function co() {
  Te(bt), Te(ct);
}
function Cf(e, t, n) {
  if (ct.current !== ur) throw Error(U(168));
  Le(ct, t), Le(bt, n);
}
function U0(e, t, n) {
  var r = e.stateNode;
  if (t = t.childContextTypes, typeof r.getChildContext != "function") return n;
  r = r.getChildContext();
  for (var s in r) if (!(s in t)) throw Error(U(108, y2(e) || "Unknown", s));
  return ze({}, n, r);
}
function uo(e) {
  return e = (e = e.stateNode) && e.__reactInternalMemoizedMergedChildContext || ur, _r = ct.current, Le(ct, e), Le(bt, bt.current), !0;
}
function Lf(e, t, n) {
  var r = e.stateNode;
  if (!r) throw Error(U(169));
  n ? (e = U0(e, t, _r), r.__reactInternalMemoizedMergedChildContext = e, Te(bt), Te(ct), Le(ct, e)) : Te(bt), Le(bt, n);
}
var bn = null, Yo = !1, Il = !1;
function G0(e) {
  bn === null ? bn = [e] : bn.push(e);
}
function Iy(e) {
  Yo = !0, G0(e);
}
function hr() {
  if (!Il && bn !== null) {
    Il = !0;
    var e = 0, t = be;
    try {
      var n = bn;
      for (be = 1; e < n.length; e++) {
        var r = n[e];
        do
          r = r(!0);
        while (r !== null);
      }
      bn = null, Yo = !1;
    } catch (s) {
      throw bn !== null && (bn = bn.slice(e + 1)), y0(Nu, hr), s;
    } finally {
      be = t, Il = !1;
    }
  }
  return null;
}
var as = [], os = 0, fo = null, ho = 0, Gt = [], Zt = 0, Dr = null, Mn = 1, Cn = "";
function yr(e, t) {
  as[os++] = ho, as[os++] = fo, fo = e, ho = t;
}
function Z0(e, t, n) {
  Gt[Zt++] = Mn, Gt[Zt++] = Cn, Gt[Zt++] = Dr, Dr = e;
  var r = Mn;
  e = Cn;
  var s = 32 - rn(r) - 1;
  r &= ~(1 << s), n += 1;
  var a = 32 - rn(t) + s;
  if (30 < a) {
    var o = s - s % 5;
    a = (r & (1 << o) - 1).toString(32), r >>= o, s -= o, Mn = 1 << 32 - rn(t) + s | n << s | r, Cn = a + e;
  } else Mn = 1 << a | n << s | r, Cn = e;
}
function Pu(e) {
  e.return !== null && (yr(e, 1), Z0(e, 1, 0));
}
function Ou(e) {
  for (; e === fo; ) fo = as[--os], as[os] = null, ho = as[--os], as[os] = null;
  for (; e === Dr; ) Dr = Gt[--Zt], Gt[Zt] = null, Cn = Gt[--Zt], Gt[Zt] = null, Mn = Gt[--Zt], Gt[Zt] = null;
}
var Pt = null, Dt = null, Ae = !1, tn = null;
function V0(e, t) {
  var n = Vt(5, null, null, 0);
  n.elementType = "DELETED", n.stateNode = t, n.return = e, t = e.deletions, t === null ? (e.deletions = [n], e.flags |= 16) : t.push(n);
}
function Ef(e, t) {
  switch (e.tag) {
    case 5:
      var n = e.type;
      return t = t.nodeType !== 1 || n.toLowerCase() !== t.nodeName.toLowerCase() ? null : t, t !== null ? (e.stateNode = t, Pt = e, Dt = rr(t.firstChild), !0) : !1;
    case 6:
      return t = e.pendingProps === "" || t.nodeType !== 3 ? null : t, t !== null ? (e.stateNode = t, Pt = e, Dt = null, !0) : !1;
    case 13:
      return t = t.nodeType !== 8 ? null : t, t !== null ? (n = Dr !== null ? { id: Mn, overflow: Cn } : null, e.memoizedState = { dehydrated: t, treeContext: n, retryLane: 1073741824 }, n = Vt(18, null, null, 0), n.stateNode = t, n.return = e, e.child = n, Pt = e, Dt = null, !0) : !1;
    default:
      return !1;
  }
}
function zc(e) {
  return (e.mode & 1) !== 0 && (e.flags & 128) === 0;
}
function Rc(e) {
  if (Ae) {
    var t = Dt;
    if (t) {
      var n = t;
      if (!Ef(e, t)) {
        if (zc(e)) throw Error(U(418));
        t = rr(n.nextSibling);
        var r = Pt;
        t && Ef(e, t) ? V0(r, n) : (e.flags = e.flags & -4097 | 2, Ae = !1, Pt = e);
      }
    } else {
      if (zc(e)) throw Error(U(418));
      e.flags = e.flags & -4097 | 2, Ae = !1, Pt = e;
    }
  }
}
function Nf(e) {
  for (e = e.return; e !== null && e.tag !== 5 && e.tag !== 3 && e.tag !== 13; ) e = e.return;
  Pt = e;
}
function aa(e) {
  if (e !== Pt) return !1;
  if (!Ae) return Nf(e), Ae = !0, !1;
  var t;
  if ((t = e.tag !== 3) && !(t = e.tag !== 5) && (t = e.type, t = t !== "head" && t !== "body" && !Tc(e.type, e.memoizedProps)), t && (t = Dt)) {
    if (zc(e)) throw Q0(), Error(U(418));
    for (; t; ) V0(e, t), t = rr(t.nextSibling);
  }
  if (Nf(e), e.tag === 13) {
    if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(U(317));
    e: {
      for (e = e.nextSibling, t = 0; e; ) {
        if (e.nodeType === 8) {
          var n = e.data;
          if (n === "/$") {
            if (t === 0) {
              Dt = rr(e.nextSibling);
              break e;
            }
            t--;
          } else n !== "$" && n !== "$!" && n !== "$?" || t++;
        }
        e = e.nextSibling;
      }
      Dt = null;
    }
  } else Dt = Pt ? rr(e.stateNode.nextSibling) : null;
  return !0;
}
function Q0() {
  for (var e = Dt; e; ) e = rr(e.nextSibling);
}
function vs() {
  Dt = Pt = null, Ae = !1;
}
function Bu(e) {
  tn === null ? tn = [e] : tn.push(e);
}
var zy = Rn.ReactCurrentBatchConfig;
function Ps(e, t, n) {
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
function oa(e, t) {
  throw e = Object.prototype.toString.call(t), Error(U(31, e === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : e));
}
function Tf(e) {
  var t = e._init;
  return t(e._payload);
}
function Y0(e) {
  function t(p, m) {
    if (e) {
      var k = p.deletions;
      k === null ? (p.deletions = [m], p.flags |= 16) : k.push(m);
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
    return p = or(p, m), p.index = 0, p.sibling = null, p;
  }
  function a(p, m, k) {
    return p.index = k, e ? (k = p.alternate, k !== null ? (k = k.index, k < m ? (p.flags |= 2, m) : k) : (p.flags |= 2, m)) : (p.flags |= 1048576, m);
  }
  function o(p) {
    return e && p.alternate === null && (p.flags |= 2), p;
  }
  function l(p, m, k, S) {
    return m === null || m.tag !== 6 ? (m = Bl(k, p.mode, S), m.return = p, m) : (m = s(m, k), m.return = p, m);
  }
  function c(p, m, k, S) {
    var j = k.type;
    return j === es ? f(p, m, k.props.children, S, k.key) : m !== null && (m.elementType === j || typeof j == "object" && j !== null && j.$$typeof === Gn && Tf(j) === m.type) ? (S = s(m, k.props), S.ref = Ps(p, m, k), S.return = p, S) : (S = Da(k.type, k.key, k.props, null, p.mode, S), S.ref = Ps(p, m, k), S.return = p, S);
  }
  function u(p, m, k, S) {
    return m === null || m.tag !== 4 || m.stateNode.containerInfo !== k.containerInfo || m.stateNode.implementation !== k.implementation ? (m = Wl(k, p.mode, S), m.return = p, m) : (m = s(m, k.children || []), m.return = p, m);
  }
  function f(p, m, k, S, j) {
    return m === null || m.tag !== 7 ? (m = Rr(k, p.mode, S, j), m.return = p, m) : (m = s(m, k), m.return = p, m);
  }
  function h(p, m, k) {
    if (typeof m == "string" && m !== "" || typeof m == "number") return m = Bl("" + m, p.mode, k), m.return = p, m;
    if (typeof m == "object" && m !== null) {
      switch (m.$$typeof) {
        case Yi:
          return k = Da(m.type, m.key, m.props, null, p.mode, k), k.ref = Ps(p, null, m), k.return = p, k;
        case Xr:
          return m = Wl(m, p.mode, k), m.return = p, m;
        case Gn:
          var S = m._init;
          return h(p, S(m._payload), k);
      }
      if (Qs(m) || Is(m)) return m = Rr(m, p.mode, k, null), m.return = p, m;
      oa(p, m);
    }
    return null;
  }
  function d(p, m, k, S) {
    var j = m !== null ? m.key : null;
    if (typeof k == "string" && k !== "" || typeof k == "number") return j !== null ? null : l(p, m, "" + k, S);
    if (typeof k == "object" && k !== null) {
      switch (k.$$typeof) {
        case Yi:
          return k.key === j ? c(p, m, k, S) : null;
        case Xr:
          return k.key === j ? u(p, m, k, S) : null;
        case Gn:
          return j = k._init, d(
            p,
            m,
            j(k._payload),
            S
          );
      }
      if (Qs(k) || Is(k)) return j !== null ? null : f(p, m, k, S, null);
      oa(p, k);
    }
    return null;
  }
  function y(p, m, k, S, j) {
    if (typeof S == "string" && S !== "" || typeof S == "number") return p = p.get(k) || null, l(m, p, "" + S, j);
    if (typeof S == "object" && S !== null) {
      switch (S.$$typeof) {
        case Yi:
          return p = p.get(S.key === null ? k : S.key) || null, c(m, p, S, j);
        case Xr:
          return p = p.get(S.key === null ? k : S.key) || null, u(m, p, S, j);
        case Gn:
          var E = S._init;
          return y(p, m, k, E(S._payload), j);
      }
      if (Qs(S) || Is(S)) return p = p.get(k) || null, f(m, p, S, j, null);
      oa(m, S);
    }
    return null;
  }
  function g(p, m, k, S) {
    for (var j = null, E = null, R = m, N = m = 0, Y = null; R !== null && N < k.length; N++) {
      R.index > N ? (Y = R, R = null) : Y = R.sibling;
      var O = d(p, R, k[N], S);
      if (O === null) {
        R === null && (R = Y);
        break;
      }
      e && R && O.alternate === null && t(p, R), m = a(O, m, N), E === null ? j = O : E.sibling = O, E = O, R = Y;
    }
    if (N === k.length) return n(p, R), Ae && yr(p, N), j;
    if (R === null) {
      for (; N < k.length; N++) R = h(p, k[N], S), R !== null && (m = a(R, m, N), E === null ? j = R : E.sibling = R, E = R);
      return Ae && yr(p, N), j;
    }
    for (R = r(p, R); N < k.length; N++) Y = y(R, p, N, k[N], S), Y !== null && (e && Y.alternate !== null && R.delete(Y.key === null ? N : Y.key), m = a(Y, m, N), E === null ? j = Y : E.sibling = Y, E = Y);
    return e && R.forEach(function(B) {
      return t(p, B);
    }), Ae && yr(p, N), j;
  }
  function x(p, m, k, S) {
    var j = Is(k);
    if (typeof j != "function") throw Error(U(150));
    if (k = j.call(k), k == null) throw Error(U(151));
    for (var E = j = null, R = m, N = m = 0, Y = null, O = k.next(); R !== null && !O.done; N++, O = k.next()) {
      R.index > N ? (Y = R, R = null) : Y = R.sibling;
      var B = d(p, R, O.value, S);
      if (B === null) {
        R === null && (R = Y);
        break;
      }
      e && R && B.alternate === null && t(p, R), m = a(B, m, N), E === null ? j = B : E.sibling = B, E = B, R = Y;
    }
    if (O.done) return n(
      p,
      R
    ), Ae && yr(p, N), j;
    if (R === null) {
      for (; !O.done; N++, O = k.next()) O = h(p, O.value, S), O !== null && (m = a(O, m, N), E === null ? j = O : E.sibling = O, E = O);
      return Ae && yr(p, N), j;
    }
    for (R = r(p, R); !O.done; N++, O = k.next()) O = y(R, p, N, O.value, S), O !== null && (e && O.alternate !== null && R.delete(O.key === null ? N : O.key), m = a(O, m, N), E === null ? j = O : E.sibling = O, E = O);
    return e && R.forEach(function(se) {
      return t(p, se);
    }), Ae && yr(p, N), j;
  }
  function M(p, m, k, S) {
    if (typeof k == "object" && k !== null && k.type === es && k.key === null && (k = k.props.children), typeof k == "object" && k !== null) {
      switch (k.$$typeof) {
        case Yi:
          e: {
            for (var j = k.key, E = m; E !== null; ) {
              if (E.key === j) {
                if (j = k.type, j === es) {
                  if (E.tag === 7) {
                    n(p, E.sibling), m = s(E, k.props.children), m.return = p, p = m;
                    break e;
                  }
                } else if (E.elementType === j || typeof j == "object" && j !== null && j.$$typeof === Gn && Tf(j) === E.type) {
                  n(p, E.sibling), m = s(E, k.props), m.ref = Ps(p, E, k), m.return = p, p = m;
                  break e;
                }
                n(p, E);
                break;
              } else t(p, E);
              E = E.sibling;
            }
            k.type === es ? (m = Rr(k.props.children, p.mode, S, k.key), m.return = p, p = m) : (S = Da(k.type, k.key, k.props, null, p.mode, S), S.ref = Ps(p, m, k), S.return = p, p = S);
          }
          return o(p);
        case Xr:
          e: {
            for (E = k.key; m !== null; ) {
              if (m.key === E) if (m.tag === 4 && m.stateNode.containerInfo === k.containerInfo && m.stateNode.implementation === k.implementation) {
                n(p, m.sibling), m = s(m, k.children || []), m.return = p, p = m;
                break e;
              } else {
                n(p, m);
                break;
              }
              else t(p, m);
              m = m.sibling;
            }
            m = Wl(k, p.mode, S), m.return = p, p = m;
          }
          return o(p);
        case Gn:
          return E = k._init, M(p, m, E(k._payload), S);
      }
      if (Qs(k)) return g(p, m, k, S);
      if (Is(k)) return x(p, m, k, S);
      oa(p, k);
    }
    return typeof k == "string" && k !== "" || typeof k == "number" ? (k = "" + k, m !== null && m.tag === 6 ? (n(p, m.sibling), m = s(m, k), m.return = p, p = m) : (n(p, m), m = Bl(k, p.mode, S), m.return = p, p = m), o(p)) : n(p, m);
  }
  return M;
}
var $s = Y0(!0), J0 = Y0(!1), po = fr(null), mo = null, ls = null, Wu = null;
function Ku() {
  Wu = ls = mo = null;
}
function Hu(e) {
  var t = po.current;
  Te(po), e._currentValue = t;
}
function _c(e, t, n) {
  for (; e !== null; ) {
    var r = e.alternate;
    if ((e.childLanes & t) !== t ? (e.childLanes |= t, r !== null && (r.childLanes |= t)) : r !== null && (r.childLanes & t) !== t && (r.childLanes |= t), e === n) break;
    e = e.return;
  }
}
function ys(e, t) {
  mo = e, Wu = ls = null, e = e.dependencies, e !== null && e.firstContext !== null && (e.lanes & t && (jt = !0), e.firstContext = null);
}
function Yt(e) {
  var t = e._currentValue;
  if (Wu !== e) if (e = { context: e, memoizedValue: t, next: null }, ls === null) {
    if (mo === null) throw Error(U(308));
    ls = e, mo.dependencies = { lanes: 0, firstContext: e };
  } else ls = ls.next = e;
  return t;
}
var Cr = null;
function Uu(e) {
  Cr === null ? Cr = [e] : Cr.push(e);
}
function q0(e, t, n, r) {
  var s = t.interleaved;
  return s === null ? (n.next = n, Uu(t)) : (n.next = s.next, s.next = n), t.interleaved = n, Tn(e, r);
}
function Tn(e, t) {
  e.lanes |= t;
  var n = e.alternate;
  for (n !== null && (n.lanes |= t), n = e, e = e.return; e !== null; ) e.childLanes |= t, n = e.alternate, n !== null && (n.childLanes |= t), n = e, e = e.return;
  return n.tag === 3 ? n.stateNode : null;
}
var Zn = !1;
function Gu(e) {
  e.updateQueue = { baseState: e.memoizedState, firstBaseUpdate: null, lastBaseUpdate: null, shared: { pending: null, interleaved: null, lanes: 0 }, effects: null };
}
function X0(e, t) {
  e = e.updateQueue, t.updateQueue === e && (t.updateQueue = { baseState: e.baseState, firstBaseUpdate: e.firstBaseUpdate, lastBaseUpdate: e.lastBaseUpdate, shared: e.shared, effects: e.effects });
}
function Ln(e, t) {
  return { eventTime: e, lane: t, tag: 0, payload: null, callback: null, next: null };
}
function sr(e, t, n) {
  var r = e.updateQueue;
  if (r === null) return null;
  if (r = r.shared, we & 2) {
    var s = r.pending;
    return s === null ? t.next = t : (t.next = s.next, s.next = t), r.pending = t, Tn(e, n);
  }
  return s = r.interleaved, s === null ? (t.next = t, Uu(r)) : (t.next = s.next, s.next = t), r.interleaved = t, Tn(e, n);
}
function Aa(e, t, n) {
  if (t = t.updateQueue, t !== null && (t = t.shared, (n & 4194240) !== 0)) {
    var r = t.lanes;
    r &= e.pendingLanes, n |= r, t.lanes = n, Tu(e, n);
  }
}
function Af(e, t) {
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
function go(e, t, n, r) {
  var s = e.updateQueue;
  Zn = !1;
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
          var g = e, x = l;
          switch (d = t, y = n, x.tag) {
            case 1:
              if (g = x.payload, typeof g == "function") {
                h = g.call(y, h, d);
                break e;
              }
              h = g;
              break e;
            case 3:
              g.flags = g.flags & -65537 | 128;
            case 0:
              if (g = x.payload, d = typeof g == "function" ? g.call(y, h, d) : g, d == null) break e;
              h = ze({}, h, d);
              break e;
            case 2:
              Zn = !0;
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
    Or |= o, e.lanes = o, e.memoizedState = h;
  }
}
function Ff(e, t, n) {
  if (e = t.effects, t.effects = null, e !== null) for (t = 0; t < e.length; t++) {
    var r = e[t], s = r.callback;
    if (s !== null) {
      if (r.callback = null, r = n, typeof s != "function") throw Error(U(191, s));
      s.call(r);
    }
  }
}
var Ki = {}, kn = fr(Ki), Ci = fr(Ki), Li = fr(Ki);
function Lr(e) {
  if (e === Ki) throw Error(U(174));
  return e;
}
function Zu(e, t) {
  switch (Le(Li, t), Le(Ci, e), Le(kn, Ki), e = t.nodeType, e) {
    case 9:
    case 11:
      t = (t = t.documentElement) ? t.namespaceURI : yc(null, "");
      break;
    default:
      e = e === 8 ? t.parentNode : t, t = e.namespaceURI || null, e = e.tagName, t = yc(t, e);
  }
  Te(kn), Le(kn, t);
}
function js() {
  Te(kn), Te(Ci), Te(Li);
}
function em(e) {
  Lr(Li.current);
  var t = Lr(kn.current), n = yc(t, e.type);
  t !== n && (Le(Ci, e), Le(kn, n));
}
function Vu(e) {
  Ci.current === e && (Te(kn), Te(Ci));
}
var Fe = fr(0);
function yo(e) {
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
var zl = [];
function Qu() {
  for (var e = 0; e < zl.length; e++) zl[e]._workInProgressVersionPrimary = null;
  zl.length = 0;
}
var Fa = Rn.ReactCurrentDispatcher, Rl = Rn.ReactCurrentBatchConfig, Pr = 0, Ie = null, We = null, Ge = null, xo = !1, li = !1, Ei = 0, Ry = 0;
function st() {
  throw Error(U(321));
}
function Yu(e, t) {
  if (t === null) return !1;
  for (var n = 0; n < t.length && n < e.length; n++) if (!an(e[n], t[n])) return !1;
  return !0;
}
function Ju(e, t, n, r, s, a) {
  if (Pr = a, Ie = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, Fa.current = e === null || e.memoizedState === null ? Oy : By, e = n(r, s), li) {
    a = 0;
    do {
      if (li = !1, Ei = 0, 25 <= a) throw Error(U(301));
      a += 1, Ge = We = null, t.updateQueue = null, Fa.current = Wy, e = n(r, s);
    } while (li);
  }
  if (Fa.current = ko, t = We !== null && We.next !== null, Pr = 0, Ge = We = Ie = null, xo = !1, t) throw Error(U(300));
  return e;
}
function qu() {
  var e = Ei !== 0;
  return Ei = 0, e;
}
function hn() {
  var e = { memoizedState: null, baseState: null, baseQueue: null, queue: null, next: null };
  return Ge === null ? Ie.memoizedState = Ge = e : Ge = Ge.next = e, Ge;
}
function Jt() {
  if (We === null) {
    var e = Ie.alternate;
    e = e !== null ? e.memoizedState : null;
  } else e = We.next;
  var t = Ge === null ? Ie.memoizedState : Ge.next;
  if (t !== null) Ge = t, We = e;
  else {
    if (e === null) throw Error(U(310));
    We = e, e = { memoizedState: We.memoizedState, baseState: We.baseState, baseQueue: We.baseQueue, queue: We.queue, next: null }, Ge === null ? Ie.memoizedState = Ge = e : Ge = Ge.next = e;
  }
  return Ge;
}
function Ni(e, t) {
  return typeof t == "function" ? t(e) : t;
}
function _l(e) {
  var t = Jt(), n = t.queue;
  if (n === null) throw Error(U(311));
  n.lastRenderedReducer = e;
  var r = We, s = r.baseQueue, a = n.pending;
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
      if ((Pr & f) === f) c !== null && (c = c.next = { lane: 0, action: u.action, hasEagerState: u.hasEagerState, eagerState: u.eagerState, next: null }), r = u.hasEagerState ? u.eagerState : e(r, u.action);
      else {
        var h = {
          lane: f,
          action: u.action,
          hasEagerState: u.hasEagerState,
          eagerState: u.eagerState,
          next: null
        };
        c === null ? (l = c = h, o = r) : c = c.next = h, Ie.lanes |= f, Or |= f;
      }
      u = u.next;
    } while (u !== null && u !== a);
    c === null ? o = r : c.next = l, an(r, t.memoizedState) || (jt = !0), t.memoizedState = r, t.baseState = o, t.baseQueue = c, n.lastRenderedState = r;
  }
  if (e = n.interleaved, e !== null) {
    s = e;
    do
      a = s.lane, Ie.lanes |= a, Or |= a, s = s.next;
    while (s !== e);
  } else s === null && (n.lanes = 0);
  return [t.memoizedState, n.dispatch];
}
function Dl(e) {
  var t = Jt(), n = t.queue;
  if (n === null) throw Error(U(311));
  n.lastRenderedReducer = e;
  var r = n.dispatch, s = n.pending, a = t.memoizedState;
  if (s !== null) {
    n.pending = null;
    var o = s = s.next;
    do
      a = e(a, o.action), o = o.next;
    while (o !== s);
    an(a, t.memoizedState) || (jt = !0), t.memoizedState = a, t.baseQueue === null && (t.baseState = a), n.lastRenderedState = a;
  }
  return [a, r];
}
function tm() {
}
function nm(e, t) {
  var n = Ie, r = Jt(), s = t(), a = !an(r.memoizedState, s);
  if (a && (r.memoizedState = s, jt = !0), r = r.queue, Xu(im.bind(null, n, r, e), [e]), r.getSnapshot !== t || a || Ge !== null && Ge.memoizedState.tag & 1) {
    if (n.flags |= 2048, Ti(9, sm.bind(null, n, r, s, t), void 0, null), Qe === null) throw Error(U(349));
    Pr & 30 || rm(n, t, s);
  }
  return s;
}
function rm(e, t, n) {
  e.flags |= 16384, e = { getSnapshot: t, value: n }, t = Ie.updateQueue, t === null ? (t = { lastEffect: null, stores: null }, Ie.updateQueue = t, t.stores = [e]) : (n = t.stores, n === null ? t.stores = [e] : n.push(e));
}
function sm(e, t, n, r) {
  t.value = n, t.getSnapshot = r, am(t) && om(e);
}
function im(e, t, n) {
  return n(function() {
    am(t) && om(e);
  });
}
function am(e) {
  var t = e.getSnapshot;
  e = e.value;
  try {
    var n = t();
    return !an(e, n);
  } catch {
    return !0;
  }
}
function om(e) {
  var t = Tn(e, 1);
  t !== null && sn(t, e, 1, -1);
}
function If(e) {
  var t = hn();
  return typeof e == "function" && (e = e()), t.memoizedState = t.baseState = e, e = { pending: null, interleaved: null, lanes: 0, dispatch: null, lastRenderedReducer: Ni, lastRenderedState: e }, t.queue = e, e = e.dispatch = Py.bind(null, Ie, e), [t.memoizedState, e];
}
function Ti(e, t, n, r) {
  return e = { tag: e, create: t, destroy: n, deps: r, next: null }, t = Ie.updateQueue, t === null ? (t = { lastEffect: null, stores: null }, Ie.updateQueue = t, t.lastEffect = e.next = e) : (n = t.lastEffect, n === null ? t.lastEffect = e.next = e : (r = n.next, n.next = e, e.next = r, t.lastEffect = e)), e;
}
function lm() {
  return Jt().memoizedState;
}
function Ia(e, t, n, r) {
  var s = hn();
  Ie.flags |= e, s.memoizedState = Ti(1 | t, n, void 0, r === void 0 ? null : r);
}
function Jo(e, t, n, r) {
  var s = Jt();
  r = r === void 0 ? null : r;
  var a = void 0;
  if (We !== null) {
    var o = We.memoizedState;
    if (a = o.destroy, r !== null && Yu(r, o.deps)) {
      s.memoizedState = Ti(t, n, a, r);
      return;
    }
  }
  Ie.flags |= e, s.memoizedState = Ti(1 | t, n, a, r);
}
function zf(e, t) {
  return Ia(8390656, 8, e, t);
}
function Xu(e, t) {
  return Jo(2048, 8, e, t);
}
function cm(e, t) {
  return Jo(4, 2, e, t);
}
function um(e, t) {
  return Jo(4, 4, e, t);
}
function dm(e, t) {
  if (typeof t == "function") return e = e(), t(e), function() {
    t(null);
  };
  if (t != null) return e = e(), t.current = e, function() {
    t.current = null;
  };
}
function fm(e, t, n) {
  return n = n != null ? n.concat([e]) : null, Jo(4, 4, dm.bind(null, t, e), n);
}
function ed() {
}
function hm(e, t) {
  var n = Jt();
  t = t === void 0 ? null : t;
  var r = n.memoizedState;
  return r !== null && t !== null && Yu(t, r[1]) ? r[0] : (n.memoizedState = [e, t], e);
}
function pm(e, t) {
  var n = Jt();
  t = t === void 0 ? null : t;
  var r = n.memoizedState;
  return r !== null && t !== null && Yu(t, r[1]) ? r[0] : (e = e(), n.memoizedState = [e, t], e);
}
function mm(e, t, n) {
  return Pr & 21 ? (an(n, t) || (n = w0(), Ie.lanes |= n, Or |= n, e.baseState = !0), t) : (e.baseState && (e.baseState = !1, jt = !0), e.memoizedState = n);
}
function _y(e, t) {
  var n = be;
  be = n !== 0 && 4 > n ? n : 4, e(!0);
  var r = Rl.transition;
  Rl.transition = {};
  try {
    e(!1), t();
  } finally {
    be = n, Rl.transition = r;
  }
}
function gm() {
  return Jt().memoizedState;
}
function Dy(e, t, n) {
  var r = ar(e);
  if (n = { lane: r, action: n, hasEagerState: !1, eagerState: null, next: null }, ym(e)) xm(t, n);
  else if (n = q0(e, t, n, r), n !== null) {
    var s = ht();
    sn(n, e, r, s), km(n, t, r);
  }
}
function Py(e, t, n) {
  var r = ar(e), s = { lane: r, action: n, hasEagerState: !1, eagerState: null, next: null };
  if (ym(e)) xm(t, s);
  else {
    var a = e.alternate;
    if (e.lanes === 0 && (a === null || a.lanes === 0) && (a = t.lastRenderedReducer, a !== null)) try {
      var o = t.lastRenderedState, l = a(o, n);
      if (s.hasEagerState = !0, s.eagerState = l, an(l, o)) {
        var c = t.interleaved;
        c === null ? (s.next = s, Uu(t)) : (s.next = c.next, c.next = s), t.interleaved = s;
        return;
      }
    } catch {
    } finally {
    }
    n = q0(e, t, s, r), n !== null && (s = ht(), sn(n, e, r, s), km(n, t, r));
  }
}
function ym(e) {
  var t = e.alternate;
  return e === Ie || t !== null && t === Ie;
}
function xm(e, t) {
  li = xo = !0;
  var n = e.pending;
  n === null ? t.next = t : (t.next = n.next, n.next = t), e.pending = t;
}
function km(e, t, n) {
  if (n & 4194240) {
    var r = t.lanes;
    r &= e.pendingLanes, n |= r, t.lanes = n, Tu(e, n);
  }
}
var ko = { readContext: Yt, useCallback: st, useContext: st, useEffect: st, useImperativeHandle: st, useInsertionEffect: st, useLayoutEffect: st, useMemo: st, useReducer: st, useRef: st, useState: st, useDebugValue: st, useDeferredValue: st, useTransition: st, useMutableSource: st, useSyncExternalStore: st, useId: st, unstable_isNewReconciler: !1 }, Oy = { readContext: Yt, useCallback: function(e, t) {
  return hn().memoizedState = [e, t === void 0 ? null : t], e;
}, useContext: Yt, useEffect: zf, useImperativeHandle: function(e, t, n) {
  return n = n != null ? n.concat([e]) : null, Ia(
    4194308,
    4,
    dm.bind(null, t, e),
    n
  );
}, useLayoutEffect: function(e, t) {
  return Ia(4194308, 4, e, t);
}, useInsertionEffect: function(e, t) {
  return Ia(4, 2, e, t);
}, useMemo: function(e, t) {
  var n = hn();
  return t = t === void 0 ? null : t, e = e(), n.memoizedState = [e, t], e;
}, useReducer: function(e, t, n) {
  var r = hn();
  return t = n !== void 0 ? n(t) : t, r.memoizedState = r.baseState = t, e = { pending: null, interleaved: null, lanes: 0, dispatch: null, lastRenderedReducer: e, lastRenderedState: t }, r.queue = e, e = e.dispatch = Dy.bind(null, Ie, e), [r.memoizedState, e];
}, useRef: function(e) {
  var t = hn();
  return e = { current: e }, t.memoizedState = e;
}, useState: If, useDebugValue: ed, useDeferredValue: function(e) {
  return hn().memoizedState = e;
}, useTransition: function() {
  var e = If(!1), t = e[0];
  return e = _y.bind(null, e[1]), hn().memoizedState = e, [t, e];
}, useMutableSource: function() {
}, useSyncExternalStore: function(e, t, n) {
  var r = Ie, s = hn();
  if (Ae) {
    if (n === void 0) throw Error(U(407));
    n = n();
  } else {
    if (n = t(), Qe === null) throw Error(U(349));
    Pr & 30 || rm(r, t, n);
  }
  s.memoizedState = n;
  var a = { value: n, getSnapshot: t };
  return s.queue = a, zf(im.bind(
    null,
    r,
    a,
    e
  ), [e]), r.flags |= 2048, Ti(9, sm.bind(null, r, a, n, t), void 0, null), n;
}, useId: function() {
  var e = hn(), t = Qe.identifierPrefix;
  if (Ae) {
    var n = Cn, r = Mn;
    n = (r & ~(1 << 32 - rn(r) - 1)).toString(32) + n, t = ":" + t + "R" + n, n = Ei++, 0 < n && (t += "H" + n.toString(32)), t += ":";
  } else n = Ry++, t = ":" + t + "r" + n.toString(32) + ":";
  return e.memoizedState = t;
}, unstable_isNewReconciler: !1 }, By = {
  readContext: Yt,
  useCallback: hm,
  useContext: Yt,
  useEffect: Xu,
  useImperativeHandle: fm,
  useInsertionEffect: cm,
  useLayoutEffect: um,
  useMemo: pm,
  useReducer: _l,
  useRef: lm,
  useState: function() {
    return _l(Ni);
  },
  useDebugValue: ed,
  useDeferredValue: function(e) {
    var t = Jt();
    return mm(t, We.memoizedState, e);
  },
  useTransition: function() {
    var e = _l(Ni)[0], t = Jt().memoizedState;
    return [e, t];
  },
  useMutableSource: tm,
  useSyncExternalStore: nm,
  useId: gm,
  unstable_isNewReconciler: !1
}, Wy = { readContext: Yt, useCallback: hm, useContext: Yt, useEffect: Xu, useImperativeHandle: fm, useInsertionEffect: cm, useLayoutEffect: um, useMemo: pm, useReducer: Dl, useRef: lm, useState: function() {
  return Dl(Ni);
}, useDebugValue: ed, useDeferredValue: function(e) {
  var t = Jt();
  return We === null ? t.memoizedState = e : mm(t, We.memoizedState, e);
}, useTransition: function() {
  var e = Dl(Ni)[0], t = Jt().memoizedState;
  return [e, t];
}, useMutableSource: tm, useSyncExternalStore: nm, useId: gm, unstable_isNewReconciler: !1 };
function Xt(e, t) {
  if (e && e.defaultProps) {
    t = ze({}, t), e = e.defaultProps;
    for (var n in e) t[n] === void 0 && (t[n] = e[n]);
    return t;
  }
  return t;
}
function Dc(e, t, n, r) {
  t = e.memoizedState, n = n(r, t), n = n == null ? t : ze({}, t, n), e.memoizedState = n, e.lanes === 0 && (e.updateQueue.baseState = n);
}
var qo = { isMounted: function(e) {
  return (e = e._reactInternals) ? Ur(e) === e : !1;
}, enqueueSetState: function(e, t, n) {
  e = e._reactInternals;
  var r = ht(), s = ar(e), a = Ln(r, s);
  a.payload = t, n != null && (a.callback = n), t = sr(e, a, s), t !== null && (sn(t, e, s, r), Aa(t, e, s));
}, enqueueReplaceState: function(e, t, n) {
  e = e._reactInternals;
  var r = ht(), s = ar(e), a = Ln(r, s);
  a.tag = 1, a.payload = t, n != null && (a.callback = n), t = sr(e, a, s), t !== null && (sn(t, e, s, r), Aa(t, e, s));
}, enqueueForceUpdate: function(e, t) {
  e = e._reactInternals;
  var n = ht(), r = ar(e), s = Ln(n, r);
  s.tag = 2, t != null && (s.callback = t), t = sr(e, s, r), t !== null && (sn(t, e, r, n), Aa(t, e, r));
} };
function Rf(e, t, n, r, s, a, o) {
  return e = e.stateNode, typeof e.shouldComponentUpdate == "function" ? e.shouldComponentUpdate(r, a, o) : t.prototype && t.prototype.isPureReactComponent ? !ji(n, r) || !ji(s, a) : !0;
}
function wm(e, t, n) {
  var r = !1, s = ur, a = t.contextType;
  return typeof a == "object" && a !== null ? a = Yt(a) : (s = St(t) ? _r : ct.current, r = t.contextTypes, a = (r = r != null) ? ws(e, s) : ur), t = new t(n, a), e.memoizedState = t.state !== null && t.state !== void 0 ? t.state : null, t.updater = qo, e.stateNode = t, t._reactInternals = e, r && (e = e.stateNode, e.__reactInternalMemoizedUnmaskedChildContext = s, e.__reactInternalMemoizedMaskedChildContext = a), t;
}
function _f(e, t, n, r) {
  e = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(n, r), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(n, r), t.state !== e && qo.enqueueReplaceState(t, t.state, null);
}
function Pc(e, t, n, r) {
  var s = e.stateNode;
  s.props = n, s.state = e.memoizedState, s.refs = {}, Gu(e);
  var a = t.contextType;
  typeof a == "object" && a !== null ? s.context = Yt(a) : (a = St(t) ? _r : ct.current, s.context = ws(e, a)), s.state = e.memoizedState, a = t.getDerivedStateFromProps, typeof a == "function" && (Dc(e, t, a, n), s.state = e.memoizedState), typeof t.getDerivedStateFromProps == "function" || typeof s.getSnapshotBeforeUpdate == "function" || typeof s.UNSAFE_componentWillMount != "function" && typeof s.componentWillMount != "function" || (t = s.state, typeof s.componentWillMount == "function" && s.componentWillMount(), typeof s.UNSAFE_componentWillMount == "function" && s.UNSAFE_componentWillMount(), t !== s.state && qo.enqueueReplaceState(s, s.state, null), go(e, n, s, r), s.state = e.memoizedState), typeof s.componentDidMount == "function" && (e.flags |= 4194308);
}
function bs(e, t) {
  try {
    var n = "", r = t;
    do
      n += g2(r), r = r.return;
    while (r);
    var s = n;
  } catch (a) {
    s = `
Error generating stack: ` + a.message + `
` + a.stack;
  }
  return { value: e, source: t, stack: s, digest: null };
}
function Pl(e, t, n) {
  return { value: e, source: null, stack: n ?? null, digest: t ?? null };
}
function Oc(e, t) {
  try {
    console.error(t.value);
  } catch (n) {
    setTimeout(function() {
      throw n;
    });
  }
}
var Ky = typeof WeakMap == "function" ? WeakMap : Map;
function vm(e, t, n) {
  n = Ln(-1, n), n.tag = 3, n.payload = { element: null };
  var r = t.value;
  return n.callback = function() {
    vo || (vo = !0, Yc = r), Oc(e, t);
  }, n;
}
function $m(e, t, n) {
  n = Ln(-1, n), n.tag = 3;
  var r = e.type.getDerivedStateFromError;
  if (typeof r == "function") {
    var s = t.value;
    n.payload = function() {
      return r(s);
    }, n.callback = function() {
      Oc(e, t);
    };
  }
  var a = e.stateNode;
  return a !== null && typeof a.componentDidCatch == "function" && (n.callback = function() {
    Oc(e, t), typeof r != "function" && (ir === null ? ir = /* @__PURE__ */ new Set([this]) : ir.add(this));
    var o = t.stack;
    this.componentDidCatch(t.value, { componentStack: o !== null ? o : "" });
  }), n;
}
function Df(e, t, n) {
  var r = e.pingCache;
  if (r === null) {
    r = e.pingCache = new Ky();
    var s = /* @__PURE__ */ new Set();
    r.set(t, s);
  } else s = r.get(t), s === void 0 && (s = /* @__PURE__ */ new Set(), r.set(t, s));
  s.has(n) || (s.add(n), e = rx.bind(null, e, t, n), t.then(e, e));
}
function Pf(e) {
  do {
    var t;
    if ((t = e.tag === 13) && (t = e.memoizedState, t = t !== null ? t.dehydrated !== null : !0), t) return e;
    e = e.return;
  } while (e !== null);
  return null;
}
function Of(e, t, n, r, s) {
  return e.mode & 1 ? (e.flags |= 65536, e.lanes = s, e) : (e === t ? e.flags |= 65536 : (e.flags |= 128, n.flags |= 131072, n.flags &= -52805, n.tag === 1 && (n.alternate === null ? n.tag = 17 : (t = Ln(-1, 1), t.tag = 2, sr(n, t, 1))), n.lanes |= 1), e);
}
var Hy = Rn.ReactCurrentOwner, jt = !1;
function dt(e, t, n, r) {
  t.child = e === null ? J0(t, null, n, r) : $s(t, e.child, n, r);
}
function Bf(e, t, n, r, s) {
  n = n.render;
  var a = t.ref;
  return ys(t, s), r = Ju(e, t, n, r, a, s), n = qu(), e !== null && !jt ? (t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~s, An(e, t, s)) : (Ae && n && Pu(t), t.flags |= 1, dt(e, t, r, s), t.child);
}
function Wf(e, t, n, r, s) {
  if (e === null) {
    var a = n.type;
    return typeof a == "function" && !ld(a) && a.defaultProps === void 0 && n.compare === null && n.defaultProps === void 0 ? (t.tag = 15, t.type = a, jm(e, t, a, r, s)) : (e = Da(n.type, null, r, t, t.mode, s), e.ref = t.ref, e.return = t, t.child = e);
  }
  if (a = e.child, !(e.lanes & s)) {
    var o = a.memoizedProps;
    if (n = n.compare, n = n !== null ? n : ji, n(o, r) && e.ref === t.ref) return An(e, t, s);
  }
  return t.flags |= 1, e = or(a, r), e.ref = t.ref, e.return = t, t.child = e;
}
function jm(e, t, n, r, s) {
  if (e !== null) {
    var a = e.memoizedProps;
    if (ji(a, r) && e.ref === t.ref) if (jt = !1, t.pendingProps = r = a, (e.lanes & s) !== 0) e.flags & 131072 && (jt = !0);
    else return t.lanes = e.lanes, An(e, t, s);
  }
  return Bc(e, t, n, r, s);
}
function bm(e, t, n) {
  var r = t.pendingProps, s = r.children, a = e !== null ? e.memoizedState : null;
  if (r.mode === "hidden") if (!(t.mode & 1)) t.memoizedState = { baseLanes: 0, cachePool: null, transitions: null }, Le(us, Ft), Ft |= n;
  else {
    if (!(n & 1073741824)) return e = a !== null ? a.baseLanes | n : n, t.lanes = t.childLanes = 1073741824, t.memoizedState = { baseLanes: e, cachePool: null, transitions: null }, t.updateQueue = null, Le(us, Ft), Ft |= e, null;
    t.memoizedState = { baseLanes: 0, cachePool: null, transitions: null }, r = a !== null ? a.baseLanes : n, Le(us, Ft), Ft |= r;
  }
  else a !== null ? (r = a.baseLanes | n, t.memoizedState = null) : r = n, Le(us, Ft), Ft |= r;
  return dt(e, t, s, n), t.child;
}
function Sm(e, t) {
  var n = t.ref;
  (e === null && n !== null || e !== null && e.ref !== n) && (t.flags |= 512, t.flags |= 2097152);
}
function Bc(e, t, n, r, s) {
  var a = St(n) ? _r : ct.current;
  return a = ws(t, a), ys(t, s), n = Ju(e, t, n, r, a, s), r = qu(), e !== null && !jt ? (t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~s, An(e, t, s)) : (Ae && r && Pu(t), t.flags |= 1, dt(e, t, n, s), t.child);
}
function Kf(e, t, n, r, s) {
  if (St(n)) {
    var a = !0;
    uo(t);
  } else a = !1;
  if (ys(t, s), t.stateNode === null) za(e, t), wm(t, n, r), Pc(t, n, r, s), r = !0;
  else if (e === null) {
    var o = t.stateNode, l = t.memoizedProps;
    o.props = l;
    var c = o.context, u = n.contextType;
    typeof u == "object" && u !== null ? u = Yt(u) : (u = St(n) ? _r : ct.current, u = ws(t, u));
    var f = n.getDerivedStateFromProps, h = typeof f == "function" || typeof o.getSnapshotBeforeUpdate == "function";
    h || typeof o.UNSAFE_componentWillReceiveProps != "function" && typeof o.componentWillReceiveProps != "function" || (l !== r || c !== u) && _f(t, o, r, u), Zn = !1;
    var d = t.memoizedState;
    o.state = d, go(t, r, o, s), c = t.memoizedState, l !== r || d !== c || bt.current || Zn ? (typeof f == "function" && (Dc(t, n, f, r), c = t.memoizedState), (l = Zn || Rf(t, n, l, r, d, c, u)) ? (h || typeof o.UNSAFE_componentWillMount != "function" && typeof o.componentWillMount != "function" || (typeof o.componentWillMount == "function" && o.componentWillMount(), typeof o.UNSAFE_componentWillMount == "function" && o.UNSAFE_componentWillMount()), typeof o.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof o.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = r, t.memoizedState = c), o.props = r, o.state = c, o.context = u, r = l) : (typeof o.componentDidMount == "function" && (t.flags |= 4194308), r = !1);
  } else {
    o = t.stateNode, X0(e, t), l = t.memoizedProps, u = t.type === t.elementType ? l : Xt(t.type, l), o.props = u, h = t.pendingProps, d = o.context, c = n.contextType, typeof c == "object" && c !== null ? c = Yt(c) : (c = St(n) ? _r : ct.current, c = ws(t, c));
    var y = n.getDerivedStateFromProps;
    (f = typeof y == "function" || typeof o.getSnapshotBeforeUpdate == "function") || typeof o.UNSAFE_componentWillReceiveProps != "function" && typeof o.componentWillReceiveProps != "function" || (l !== h || d !== c) && _f(t, o, r, c), Zn = !1, d = t.memoizedState, o.state = d, go(t, r, o, s);
    var g = t.memoizedState;
    l !== h || d !== g || bt.current || Zn ? (typeof y == "function" && (Dc(t, n, y, r), g = t.memoizedState), (u = Zn || Rf(t, n, u, r, d, g, c) || !1) ? (f || typeof o.UNSAFE_componentWillUpdate != "function" && typeof o.componentWillUpdate != "function" || (typeof o.componentWillUpdate == "function" && o.componentWillUpdate(r, g, c), typeof o.UNSAFE_componentWillUpdate == "function" && o.UNSAFE_componentWillUpdate(r, g, c)), typeof o.componentDidUpdate == "function" && (t.flags |= 4), typeof o.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof o.componentDidUpdate != "function" || l === e.memoizedProps && d === e.memoizedState || (t.flags |= 4), typeof o.getSnapshotBeforeUpdate != "function" || l === e.memoizedProps && d === e.memoizedState || (t.flags |= 1024), t.memoizedProps = r, t.memoizedState = g), o.props = r, o.state = g, o.context = c, r = u) : (typeof o.componentDidUpdate != "function" || l === e.memoizedProps && d === e.memoizedState || (t.flags |= 4), typeof o.getSnapshotBeforeUpdate != "function" || l === e.memoizedProps && d === e.memoizedState || (t.flags |= 1024), r = !1);
  }
  return Wc(e, t, n, r, a, s);
}
function Wc(e, t, n, r, s, a) {
  Sm(e, t);
  var o = (t.flags & 128) !== 0;
  if (!r && !o) return s && Lf(t, n, !1), An(e, t, a);
  r = t.stateNode, Hy.current = t;
  var l = o && typeof n.getDerivedStateFromError != "function" ? null : r.render();
  return t.flags |= 1, e !== null && o ? (t.child = $s(t, e.child, null, a), t.child = $s(t, null, l, a)) : dt(e, t, l, a), t.memoizedState = r.state, s && Lf(t, n, !0), t.child;
}
function Mm(e) {
  var t = e.stateNode;
  t.pendingContext ? Cf(e, t.pendingContext, t.pendingContext !== t.context) : t.context && Cf(e, t.context, !1), Zu(e, t.containerInfo);
}
function Hf(e, t, n, r, s) {
  return vs(), Bu(s), t.flags |= 256, dt(e, t, n, r), t.child;
}
var Kc = { dehydrated: null, treeContext: null, retryLane: 0 };
function Hc(e) {
  return { baseLanes: e, cachePool: null, transitions: null };
}
function Cm(e, t, n) {
  var r = t.pendingProps, s = Fe.current, a = !1, o = (t.flags & 128) !== 0, l;
  if ((l = o) || (l = e !== null && e.memoizedState === null ? !1 : (s & 2) !== 0), l ? (a = !0, t.flags &= -129) : (e === null || e.memoizedState !== null) && (s |= 1), Le(Fe, s & 1), e === null)
    return Rc(t), e = t.memoizedState, e !== null && (e = e.dehydrated, e !== null) ? (t.mode & 1 ? e.data === "$!" ? t.lanes = 8 : t.lanes = 1073741824 : t.lanes = 1, null) : (o = r.children, e = r.fallback, a ? (r = t.mode, a = t.child, o = { mode: "hidden", children: o }, !(r & 1) && a !== null ? (a.childLanes = 0, a.pendingProps = o) : a = tl(o, r, 0, null), e = Rr(e, r, n, null), a.return = t, e.return = t, a.sibling = e, t.child = a, t.child.memoizedState = Hc(n), t.memoizedState = Kc, e) : td(t, o));
  if (s = e.memoizedState, s !== null && (l = s.dehydrated, l !== null)) return Uy(e, t, o, r, l, s, n);
  if (a) {
    a = r.fallback, o = t.mode, s = e.child, l = s.sibling;
    var c = { mode: "hidden", children: r.children };
    return !(o & 1) && t.child !== s ? (r = t.child, r.childLanes = 0, r.pendingProps = c, t.deletions = null) : (r = or(s, c), r.subtreeFlags = s.subtreeFlags & 14680064), l !== null ? a = or(l, a) : (a = Rr(a, o, n, null), a.flags |= 2), a.return = t, r.return = t, r.sibling = a, t.child = r, r = a, a = t.child, o = e.child.memoizedState, o = o === null ? Hc(n) : { baseLanes: o.baseLanes | n, cachePool: null, transitions: o.transitions }, a.memoizedState = o, a.childLanes = e.childLanes & ~n, t.memoizedState = Kc, r;
  }
  return a = e.child, e = a.sibling, r = or(a, { mode: "visible", children: r.children }), !(t.mode & 1) && (r.lanes = n), r.return = t, r.sibling = null, e !== null && (n = t.deletions, n === null ? (t.deletions = [e], t.flags |= 16) : n.push(e)), t.child = r, t.memoizedState = null, r;
}
function td(e, t) {
  return t = tl({ mode: "visible", children: t }, e.mode, 0, null), t.return = e, e.child = t;
}
function la(e, t, n, r) {
  return r !== null && Bu(r), $s(t, e.child, null, n), e = td(t, t.pendingProps.children), e.flags |= 2, t.memoizedState = null, e;
}
function Uy(e, t, n, r, s, a, o) {
  if (n)
    return t.flags & 256 ? (t.flags &= -257, r = Pl(Error(U(422))), la(e, t, o, r)) : t.memoizedState !== null ? (t.child = e.child, t.flags |= 128, null) : (a = r.fallback, s = t.mode, r = tl({ mode: "visible", children: r.children }, s, 0, null), a = Rr(a, s, o, null), a.flags |= 2, r.return = t, a.return = t, r.sibling = a, t.child = r, t.mode & 1 && $s(t, e.child, null, o), t.child.memoizedState = Hc(o), t.memoizedState = Kc, a);
  if (!(t.mode & 1)) return la(e, t, o, null);
  if (s.data === "$!") {
    if (r = s.nextSibling && s.nextSibling.dataset, r) var l = r.dgst;
    return r = l, a = Error(U(419)), r = Pl(a, r, void 0), la(e, t, o, r);
  }
  if (l = (o & e.childLanes) !== 0, jt || l) {
    if (r = Qe, r !== null) {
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
      s = s & (r.suspendedLanes | o) ? 0 : s, s !== 0 && s !== a.retryLane && (a.retryLane = s, Tn(e, s), sn(r, e, s, -1));
    }
    return od(), r = Pl(Error(U(421))), la(e, t, o, r);
  }
  return s.data === "$?" ? (t.flags |= 128, t.child = e.child, t = sx.bind(null, e), s._reactRetry = t, null) : (e = a.treeContext, Dt = rr(s.nextSibling), Pt = t, Ae = !0, tn = null, e !== null && (Gt[Zt++] = Mn, Gt[Zt++] = Cn, Gt[Zt++] = Dr, Mn = e.id, Cn = e.overflow, Dr = t), t = td(t, r.children), t.flags |= 4096, t);
}
function Uf(e, t, n) {
  e.lanes |= t;
  var r = e.alternate;
  r !== null && (r.lanes |= t), _c(e.return, t, n);
}
function Ol(e, t, n, r, s) {
  var a = e.memoizedState;
  a === null ? e.memoizedState = { isBackwards: t, rendering: null, renderingStartTime: 0, last: r, tail: n, tailMode: s } : (a.isBackwards = t, a.rendering = null, a.renderingStartTime = 0, a.last = r, a.tail = n, a.tailMode = s);
}
function Lm(e, t, n) {
  var r = t.pendingProps, s = r.revealOrder, a = r.tail;
  if (dt(e, t, r.children, n), r = Fe.current, r & 2) r = r & 1 | 2, t.flags |= 128;
  else {
    if (e !== null && e.flags & 128) e: for (e = t.child; e !== null; ) {
      if (e.tag === 13) e.memoizedState !== null && Uf(e, n, t);
      else if (e.tag === 19) Uf(e, n, t);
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
  if (Le(Fe, r), !(t.mode & 1)) t.memoizedState = null;
  else switch (s) {
    case "forwards":
      for (n = t.child, s = null; n !== null; ) e = n.alternate, e !== null && yo(e) === null && (s = n), n = n.sibling;
      n = s, n === null ? (s = t.child, t.child = null) : (s = n.sibling, n.sibling = null), Ol(t, !1, s, n, a);
      break;
    case "backwards":
      for (n = null, s = t.child, t.child = null; s !== null; ) {
        if (e = s.alternate, e !== null && yo(e) === null) {
          t.child = s;
          break;
        }
        e = s.sibling, s.sibling = n, n = s, s = e;
      }
      Ol(t, !0, n, null, a);
      break;
    case "together":
      Ol(t, !1, null, null, void 0);
      break;
    default:
      t.memoizedState = null;
  }
  return t.child;
}
function za(e, t) {
  !(t.mode & 1) && e !== null && (e.alternate = null, t.alternate = null, t.flags |= 2);
}
function An(e, t, n) {
  if (e !== null && (t.dependencies = e.dependencies), Or |= t.lanes, !(n & t.childLanes)) return null;
  if (e !== null && t.child !== e.child) throw Error(U(153));
  if (t.child !== null) {
    for (e = t.child, n = or(e, e.pendingProps), t.child = n, n.return = t; e.sibling !== null; ) e = e.sibling, n = n.sibling = or(e, e.pendingProps), n.return = t;
    n.sibling = null;
  }
  return t.child;
}
function Gy(e, t, n) {
  switch (t.tag) {
    case 3:
      Mm(t), vs();
      break;
    case 5:
      em(t);
      break;
    case 1:
      St(t.type) && uo(t);
      break;
    case 4:
      Zu(t, t.stateNode.containerInfo);
      break;
    case 10:
      var r = t.type._context, s = t.memoizedProps.value;
      Le(po, r._currentValue), r._currentValue = s;
      break;
    case 13:
      if (r = t.memoizedState, r !== null)
        return r.dehydrated !== null ? (Le(Fe, Fe.current & 1), t.flags |= 128, null) : n & t.child.childLanes ? Cm(e, t, n) : (Le(Fe, Fe.current & 1), e = An(e, t, n), e !== null ? e.sibling : null);
      Le(Fe, Fe.current & 1);
      break;
    case 19:
      if (r = (n & t.childLanes) !== 0, e.flags & 128) {
        if (r) return Lm(e, t, n);
        t.flags |= 128;
      }
      if (s = t.memoizedState, s !== null && (s.rendering = null, s.tail = null, s.lastEffect = null), Le(Fe, Fe.current), r) break;
      return null;
    case 22:
    case 23:
      return t.lanes = 0, bm(e, t, n);
  }
  return An(e, t, n);
}
var Em, Uc, Nm, Tm;
Em = function(e, t) {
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
Uc = function() {
};
Nm = function(e, t, n, r) {
  var s = e.memoizedProps;
  if (s !== r) {
    e = t.stateNode, Lr(kn.current);
    var a = null;
    switch (n) {
      case "input":
        s = hc(e, s), r = hc(e, r), a = [];
        break;
      case "select":
        s = ze({}, s, { value: void 0 }), r = ze({}, r, { value: void 0 }), a = [];
        break;
      case "textarea":
        s = gc(e, s), r = gc(e, r), a = [];
        break;
      default:
        typeof s.onClick != "function" && typeof r.onClick == "function" && (e.onclick = lo);
    }
    xc(n, r);
    var o;
    n = null;
    for (u in s) if (!r.hasOwnProperty(u) && s.hasOwnProperty(u) && s[u] != null) if (u === "style") {
      var l = s[u];
      for (o in l) l.hasOwnProperty(o) && (n || (n = {}), n[o] = "");
    } else u !== "dangerouslySetInnerHTML" && u !== "children" && u !== "suppressContentEditableWarning" && u !== "suppressHydrationWarning" && u !== "autoFocus" && (gi.hasOwnProperty(u) ? a || (a = []) : (a = a || []).push(u, null));
    for (u in r) {
      var c = r[u];
      if (l = s != null ? s[u] : void 0, r.hasOwnProperty(u) && c !== l && (c != null || l != null)) if (u === "style") if (l) {
        for (o in l) !l.hasOwnProperty(o) || c && c.hasOwnProperty(o) || (n || (n = {}), n[o] = "");
        for (o in c) c.hasOwnProperty(o) && l[o] !== c[o] && (n || (n = {}), n[o] = c[o]);
      } else n || (a || (a = []), a.push(
        u,
        n
      )), n = c;
      else u === "dangerouslySetInnerHTML" ? (c = c ? c.__html : void 0, l = l ? l.__html : void 0, c != null && l !== c && (a = a || []).push(u, c)) : u === "children" ? typeof c != "string" && typeof c != "number" || (a = a || []).push(u, "" + c) : u !== "suppressContentEditableWarning" && u !== "suppressHydrationWarning" && (gi.hasOwnProperty(u) ? (c != null && u === "onScroll" && Ee("scroll", e), a || l === c || (a = [])) : (a = a || []).push(u, c));
    }
    n && (a = a || []).push("style", n);
    var u = a;
    (t.updateQueue = u) && (t.flags |= 4);
  }
};
Tm = function(e, t, n, r) {
  n !== r && (t.flags |= 4);
};
function Os(e, t) {
  if (!Ae) switch (e.tailMode) {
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
function it(e) {
  var t = e.alternate !== null && e.alternate.child === e.child, n = 0, r = 0;
  if (t) for (var s = e.child; s !== null; ) n |= s.lanes | s.childLanes, r |= s.subtreeFlags & 14680064, r |= s.flags & 14680064, s.return = e, s = s.sibling;
  else for (s = e.child; s !== null; ) n |= s.lanes | s.childLanes, r |= s.subtreeFlags, r |= s.flags, s.return = e, s = s.sibling;
  return e.subtreeFlags |= r, e.childLanes = n, t;
}
function Zy(e, t, n) {
  var r = t.pendingProps;
  switch (Ou(t), t.tag) {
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
      return it(t), null;
    case 1:
      return St(t.type) && co(), it(t), null;
    case 3:
      return r = t.stateNode, js(), Te(bt), Te(ct), Qu(), r.pendingContext && (r.context = r.pendingContext, r.pendingContext = null), (e === null || e.child === null) && (aa(t) ? t.flags |= 4 : e === null || e.memoizedState.isDehydrated && !(t.flags & 256) || (t.flags |= 1024, tn !== null && (Xc(tn), tn = null))), Uc(e, t), it(t), null;
    case 5:
      Vu(t);
      var s = Lr(Li.current);
      if (n = t.type, e !== null && t.stateNode != null) Nm(e, t, n, r, s), e.ref !== t.ref && (t.flags |= 512, t.flags |= 2097152);
      else {
        if (!r) {
          if (t.stateNode === null) throw Error(U(166));
          return it(t), null;
        }
        if (e = Lr(kn.current), aa(t)) {
          r = t.stateNode, n = t.type;
          var a = t.memoizedProps;
          switch (r[mn] = t, r[Mi] = a, e = (t.mode & 1) !== 0, n) {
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
              for (s = 0; s < Js.length; s++) Ee(Js[s], r);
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
              Xd(r, a), Ee("invalid", r);
              break;
            case "select":
              r._wrapperState = { wasMultiple: !!a.multiple }, Ee("invalid", r);
              break;
            case "textarea":
              tf(r, a), Ee("invalid", r);
          }
          xc(n, a), s = null;
          for (var o in a) if (a.hasOwnProperty(o)) {
            var l = a[o];
            o === "children" ? typeof l == "string" ? r.textContent !== l && (a.suppressHydrationWarning !== !0 && ia(r.textContent, l, e), s = ["children", l]) : typeof l == "number" && r.textContent !== "" + l && (a.suppressHydrationWarning !== !0 && ia(
              r.textContent,
              l,
              e
            ), s = ["children", "" + l]) : gi.hasOwnProperty(o) && l != null && o === "onScroll" && Ee("scroll", r);
          }
          switch (n) {
            case "input":
              Ji(r), ef(r, a, !0);
              break;
            case "textarea":
              Ji(r), nf(r);
              break;
            case "select":
            case "option":
              break;
            default:
              typeof a.onClick == "function" && (r.onclick = lo);
          }
          r = s, t.updateQueue = r, r !== null && (t.flags |= 4);
        } else {
          o = s.nodeType === 9 ? s : s.ownerDocument, e === "http://www.w3.org/1999/xhtml" && (e = i0(n)), e === "http://www.w3.org/1999/xhtml" ? n === "script" ? (e = o.createElement("div"), e.innerHTML = "<script><\/script>", e = e.removeChild(e.firstChild)) : typeof r.is == "string" ? e = o.createElement(n, { is: r.is }) : (e = o.createElement(n), n === "select" && (o = e, r.multiple ? o.multiple = !0 : r.size && (o.size = r.size))) : e = o.createElementNS(e, n), e[mn] = t, e[Mi] = r, Em(e, t, !1, !1), t.stateNode = e;
          e: {
            switch (o = kc(n, r), n) {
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
                for (s = 0; s < Js.length; s++) Ee(Js[s], e);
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
                Xd(e, r), s = hc(e, r), Ee("invalid", e);
                break;
              case "option":
                s = r;
                break;
              case "select":
                e._wrapperState = { wasMultiple: !!r.multiple }, s = ze({}, r, { value: void 0 }), Ee("invalid", e);
                break;
              case "textarea":
                tf(e, r), s = gc(e, r), Ee("invalid", e);
                break;
              default:
                s = r;
            }
            xc(n, s), l = s;
            for (a in l) if (l.hasOwnProperty(a)) {
              var c = l[a];
              a === "style" ? l0(e, c) : a === "dangerouslySetInnerHTML" ? (c = c ? c.__html : void 0, c != null && a0(e, c)) : a === "children" ? typeof c == "string" ? (n !== "textarea" || c !== "") && yi(e, c) : typeof c == "number" && yi(e, "" + c) : a !== "suppressContentEditableWarning" && a !== "suppressHydrationWarning" && a !== "autoFocus" && (gi.hasOwnProperty(a) ? c != null && a === "onScroll" && Ee("scroll", e) : c != null && Su(e, a, c, o));
            }
            switch (n) {
              case "input":
                Ji(e), ef(e, r, !1);
                break;
              case "textarea":
                Ji(e), nf(e);
                break;
              case "option":
                r.value != null && e.setAttribute("value", "" + cr(r.value));
                break;
              case "select":
                e.multiple = !!r.multiple, a = r.value, a != null ? hs(e, !!r.multiple, a, !1) : r.defaultValue != null && hs(
                  e,
                  !!r.multiple,
                  r.defaultValue,
                  !0
                );
                break;
              default:
                typeof s.onClick == "function" && (e.onclick = lo);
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
      return it(t), null;
    case 6:
      if (e && t.stateNode != null) Tm(e, t, e.memoizedProps, r);
      else {
        if (typeof r != "string" && t.stateNode === null) throw Error(U(166));
        if (n = Lr(Li.current), Lr(kn.current), aa(t)) {
          if (r = t.stateNode, n = t.memoizedProps, r[mn] = t, (a = r.nodeValue !== n) && (e = Pt, e !== null)) switch (e.tag) {
            case 3:
              ia(r.nodeValue, n, (e.mode & 1) !== 0);
              break;
            case 5:
              e.memoizedProps.suppressHydrationWarning !== !0 && ia(r.nodeValue, n, (e.mode & 1) !== 0);
          }
          a && (t.flags |= 4);
        } else r = (n.nodeType === 9 ? n : n.ownerDocument).createTextNode(r), r[mn] = t, t.stateNode = r;
      }
      return it(t), null;
    case 13:
      if (Te(Fe), r = t.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
        if (Ae && Dt !== null && t.mode & 1 && !(t.flags & 128)) Q0(), vs(), t.flags |= 98560, a = !1;
        else if (a = aa(t), r !== null && r.dehydrated !== null) {
          if (e === null) {
            if (!a) throw Error(U(318));
            if (a = t.memoizedState, a = a !== null ? a.dehydrated : null, !a) throw Error(U(317));
            a[mn] = t;
          } else vs(), !(t.flags & 128) && (t.memoizedState = null), t.flags |= 4;
          it(t), a = !1;
        } else tn !== null && (Xc(tn), tn = null), a = !0;
        if (!a) return t.flags & 65536 ? t : null;
      }
      return t.flags & 128 ? (t.lanes = n, t) : (r = r !== null, r !== (e !== null && e.memoizedState !== null) && r && (t.child.flags |= 8192, t.mode & 1 && (e === null || Fe.current & 1 ? Ke === 0 && (Ke = 3) : od())), t.updateQueue !== null && (t.flags |= 4), it(t), null);
    case 4:
      return js(), Uc(e, t), e === null && bi(t.stateNode.containerInfo), it(t), null;
    case 10:
      return Hu(t.type._context), it(t), null;
    case 17:
      return St(t.type) && co(), it(t), null;
    case 19:
      if (Te(Fe), a = t.memoizedState, a === null) return it(t), null;
      if (r = (t.flags & 128) !== 0, o = a.rendering, o === null) if (r) Os(a, !1);
      else {
        if (Ke !== 0 || e !== null && e.flags & 128) for (e = t.child; e !== null; ) {
          if (o = yo(e), o !== null) {
            for (t.flags |= 128, Os(a, !1), r = o.updateQueue, r !== null && (t.updateQueue = r, t.flags |= 4), t.subtreeFlags = 0, r = n, n = t.child; n !== null; ) a = n, e = r, a.flags &= 14680066, o = a.alternate, o === null ? (a.childLanes = 0, a.lanes = e, a.child = null, a.subtreeFlags = 0, a.memoizedProps = null, a.memoizedState = null, a.updateQueue = null, a.dependencies = null, a.stateNode = null) : (a.childLanes = o.childLanes, a.lanes = o.lanes, a.child = o.child, a.subtreeFlags = 0, a.deletions = null, a.memoizedProps = o.memoizedProps, a.memoizedState = o.memoizedState, a.updateQueue = o.updateQueue, a.type = o.type, e = o.dependencies, a.dependencies = e === null ? null : { lanes: e.lanes, firstContext: e.firstContext }), n = n.sibling;
            return Le(Fe, Fe.current & 1 | 2), t.child;
          }
          e = e.sibling;
        }
        a.tail !== null && De() > Ss && (t.flags |= 128, r = !0, Os(a, !1), t.lanes = 4194304);
      }
      else {
        if (!r) if (e = yo(o), e !== null) {
          if (t.flags |= 128, r = !0, n = e.updateQueue, n !== null && (t.updateQueue = n, t.flags |= 4), Os(a, !0), a.tail === null && a.tailMode === "hidden" && !o.alternate && !Ae) return it(t), null;
        } else 2 * De() - a.renderingStartTime > Ss && n !== 1073741824 && (t.flags |= 128, r = !0, Os(a, !1), t.lanes = 4194304);
        a.isBackwards ? (o.sibling = t.child, t.child = o) : (n = a.last, n !== null ? n.sibling = o : t.child = o, a.last = o);
      }
      return a.tail !== null ? (t = a.tail, a.rendering = t, a.tail = t.sibling, a.renderingStartTime = De(), t.sibling = null, n = Fe.current, Le(Fe, r ? n & 1 | 2 : n & 1), t) : (it(t), null);
    case 22:
    case 23:
      return ad(), r = t.memoizedState !== null, e !== null && e.memoizedState !== null !== r && (t.flags |= 8192), r && t.mode & 1 ? Ft & 1073741824 && (it(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : it(t), null;
    case 24:
      return null;
    case 25:
      return null;
  }
  throw Error(U(156, t.tag));
}
function Vy(e, t) {
  switch (Ou(t), t.tag) {
    case 1:
      return St(t.type) && co(), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
    case 3:
      return js(), Te(bt), Te(ct), Qu(), e = t.flags, e & 65536 && !(e & 128) ? (t.flags = e & -65537 | 128, t) : null;
    case 5:
      return Vu(t), null;
    case 13:
      if (Te(Fe), e = t.memoizedState, e !== null && e.dehydrated !== null) {
        if (t.alternate === null) throw Error(U(340));
        vs();
      }
      return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
    case 19:
      return Te(Fe), null;
    case 4:
      return js(), null;
    case 10:
      return Hu(t.type._context), null;
    case 22:
    case 23:
      return ad(), null;
    case 24:
      return null;
    default:
      return null;
  }
}
var ca = !1, lt = !1, Qy = typeof WeakSet == "function" ? WeakSet : Set, X = null;
function cs(e, t) {
  var n = e.ref;
  if (n !== null) if (typeof n == "function") try {
    n(null);
  } catch (r) {
    Re(e, t, r);
  }
  else n.current = null;
}
function Gc(e, t, n) {
  try {
    n();
  } catch (r) {
    Re(e, t, r);
  }
}
var Gf = !1;
function Yy(e, t) {
  if (Ec = io, e = R0(), Du(e)) {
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
  for (Nc = { focusedElem: e, selectionRange: n }, io = !1, X = t; X !== null; ) if (t = X, e = t.child, (t.subtreeFlags & 1028) !== 0 && e !== null) e.return = t, X = e;
  else for (; X !== null; ) {
    t = X;
    try {
      var g = t.alternate;
      if (t.flags & 1024) switch (t.tag) {
        case 0:
        case 11:
        case 15:
          break;
        case 1:
          if (g !== null) {
            var x = g.memoizedProps, M = g.memoizedState, p = t.stateNode, m = p.getSnapshotBeforeUpdate(t.elementType === t.type ? x : Xt(t.type, x), M);
            p.__reactInternalSnapshotBeforeUpdate = m;
          }
          break;
        case 3:
          var k = t.stateNode.containerInfo;
          k.nodeType === 1 ? k.textContent = "" : k.nodeType === 9 && k.documentElement && k.removeChild(k.documentElement);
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
      Re(t, t.return, S);
    }
    if (e = t.sibling, e !== null) {
      e.return = t.return, X = e;
      break;
    }
    X = t.return;
  }
  return g = Gf, Gf = !1, g;
}
function ci(e, t, n) {
  var r = t.updateQueue;
  if (r = r !== null ? r.lastEffect : null, r !== null) {
    var s = r = r.next;
    do {
      if ((s.tag & e) === e) {
        var a = s.destroy;
        s.destroy = void 0, a !== void 0 && Gc(t, n, a);
      }
      s = s.next;
    } while (s !== r);
  }
}
function Xo(e, t) {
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
function Zc(e) {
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
function Am(e) {
  var t = e.alternate;
  t !== null && (e.alternate = null, Am(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode, t !== null && (delete t[mn], delete t[Mi], delete t[Fc], delete t[Ay], delete t[Fy])), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
}
function Fm(e) {
  return e.tag === 5 || e.tag === 3 || e.tag === 4;
}
function Zf(e) {
  e: for (; ; ) {
    for (; e.sibling === null; ) {
      if (e.return === null || Fm(e.return)) return null;
      e = e.return;
    }
    for (e.sibling.return = e.return, e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18; ) {
      if (e.flags & 2 || e.child === null || e.tag === 4) continue e;
      e.child.return = e, e = e.child;
    }
    if (!(e.flags & 2)) return e.stateNode;
  }
}
function Vc(e, t, n) {
  var r = e.tag;
  if (r === 5 || r === 6) e = e.stateNode, t ? n.nodeType === 8 ? n.parentNode.insertBefore(e, t) : n.insertBefore(e, t) : (n.nodeType === 8 ? (t = n.parentNode, t.insertBefore(e, n)) : (t = n, t.appendChild(e)), n = n._reactRootContainer, n != null || t.onclick !== null || (t.onclick = lo));
  else if (r !== 4 && (e = e.child, e !== null)) for (Vc(e, t, n), e = e.sibling; e !== null; ) Vc(e, t, n), e = e.sibling;
}
function Qc(e, t, n) {
  var r = e.tag;
  if (r === 5 || r === 6) e = e.stateNode, t ? n.insertBefore(e, t) : n.appendChild(e);
  else if (r !== 4 && (e = e.child, e !== null)) for (Qc(e, t, n), e = e.sibling; e !== null; ) Qc(e, t, n), e = e.sibling;
}
var qe = null, en = !1;
function Pn(e, t, n) {
  for (n = n.child; n !== null; ) Im(e, t, n), n = n.sibling;
}
function Im(e, t, n) {
  if (xn && typeof xn.onCommitFiberUnmount == "function") try {
    xn.onCommitFiberUnmount(Uo, n);
  } catch {
  }
  switch (n.tag) {
    case 5:
      lt || cs(n, t);
    case 6:
      var r = qe, s = en;
      qe = null, Pn(e, t, n), qe = r, en = s, qe !== null && (en ? (e = qe, n = n.stateNode, e.nodeType === 8 ? e.parentNode.removeChild(n) : e.removeChild(n)) : qe.removeChild(n.stateNode));
      break;
    case 18:
      qe !== null && (en ? (e = qe, n = n.stateNode, e.nodeType === 8 ? Fl(e.parentNode, n) : e.nodeType === 1 && Fl(e, n), vi(e)) : Fl(qe, n.stateNode));
      break;
    case 4:
      r = qe, s = en, qe = n.stateNode.containerInfo, en = !0, Pn(e, t, n), qe = r, en = s;
      break;
    case 0:
    case 11:
    case 14:
    case 15:
      if (!lt && (r = n.updateQueue, r !== null && (r = r.lastEffect, r !== null))) {
        s = r = r.next;
        do {
          var a = s, o = a.destroy;
          a = a.tag, o !== void 0 && (a & 2 || a & 4) && Gc(n, t, o), s = s.next;
        } while (s !== r);
      }
      Pn(e, t, n);
      break;
    case 1:
      if (!lt && (cs(n, t), r = n.stateNode, typeof r.componentWillUnmount == "function")) try {
        r.props = n.memoizedProps, r.state = n.memoizedState, r.componentWillUnmount();
      } catch (l) {
        Re(n, t, l);
      }
      Pn(e, t, n);
      break;
    case 21:
      Pn(e, t, n);
      break;
    case 22:
      n.mode & 1 ? (lt = (r = lt) || n.memoizedState !== null, Pn(e, t, n), lt = r) : Pn(e, t, n);
      break;
    default:
      Pn(e, t, n);
  }
}
function Vf(e) {
  var t = e.updateQueue;
  if (t !== null) {
    e.updateQueue = null;
    var n = e.stateNode;
    n === null && (n = e.stateNode = new Qy()), t.forEach(function(r) {
      var s = ix.bind(null, e, r);
      n.has(r) || (n.add(r), r.then(s, s));
    });
  }
}
function qt(e, t) {
  var n = t.deletions;
  if (n !== null) for (var r = 0; r < n.length; r++) {
    var s = n[r];
    try {
      var a = e, o = t, l = o;
      e: for (; l !== null; ) {
        switch (l.tag) {
          case 5:
            qe = l.stateNode, en = !1;
            break e;
          case 3:
            qe = l.stateNode.containerInfo, en = !0;
            break e;
          case 4:
            qe = l.stateNode.containerInfo, en = !0;
            break e;
        }
        l = l.return;
      }
      if (qe === null) throw Error(U(160));
      Im(a, o, s), qe = null, en = !1;
      var c = s.alternate;
      c !== null && (c.return = null), s.return = null;
    } catch (u) {
      Re(s, t, u);
    }
  }
  if (t.subtreeFlags & 12854) for (t = t.child; t !== null; ) zm(t, e), t = t.sibling;
}
function zm(e, t) {
  var n = e.alternate, r = e.flags;
  switch (e.tag) {
    case 0:
    case 11:
    case 14:
    case 15:
      if (qt(t, e), ln(e), r & 4) {
        try {
          ci(3, e, e.return), Xo(3, e);
        } catch (x) {
          Re(e, e.return, x);
        }
        try {
          ci(5, e, e.return);
        } catch (x) {
          Re(e, e.return, x);
        }
      }
      break;
    case 1:
      qt(t, e), ln(e), r & 512 && n !== null && cs(n, n.return);
      break;
    case 5:
      if (qt(t, e), ln(e), r & 512 && n !== null && cs(n, n.return), e.flags & 32) {
        var s = e.stateNode;
        try {
          yi(s, "");
        } catch (x) {
          Re(e, e.return, x);
        }
      }
      if (r & 4 && (s = e.stateNode, s != null)) {
        var a = e.memoizedProps, o = n !== null ? n.memoizedProps : a, l = e.type, c = e.updateQueue;
        if (e.updateQueue = null, c !== null) try {
          l === "input" && a.type === "radio" && a.name != null && r0(s, a), kc(l, o);
          var u = kc(l, a);
          for (o = 0; o < c.length; o += 2) {
            var f = c[o], h = c[o + 1];
            f === "style" ? l0(s, h) : f === "dangerouslySetInnerHTML" ? a0(s, h) : f === "children" ? yi(s, h) : Su(s, f, h, u);
          }
          switch (l) {
            case "input":
              pc(s, a);
              break;
            case "textarea":
              s0(s, a);
              break;
            case "select":
              var d = s._wrapperState.wasMultiple;
              s._wrapperState.wasMultiple = !!a.multiple;
              var y = a.value;
              y != null ? hs(s, !!a.multiple, y, !1) : d !== !!a.multiple && (a.defaultValue != null ? hs(
                s,
                !!a.multiple,
                a.defaultValue,
                !0
              ) : hs(s, !!a.multiple, a.multiple ? [] : "", !1));
          }
          s[Mi] = a;
        } catch (x) {
          Re(e, e.return, x);
        }
      }
      break;
    case 6:
      if (qt(t, e), ln(e), r & 4) {
        if (e.stateNode === null) throw Error(U(162));
        s = e.stateNode, a = e.memoizedProps;
        try {
          s.nodeValue = a;
        } catch (x) {
          Re(e, e.return, x);
        }
      }
      break;
    case 3:
      if (qt(t, e), ln(e), r & 4 && n !== null && n.memoizedState.isDehydrated) try {
        vi(t.containerInfo);
      } catch (x) {
        Re(e, e.return, x);
      }
      break;
    case 4:
      qt(t, e), ln(e);
      break;
    case 13:
      qt(t, e), ln(e), s = e.child, s.flags & 8192 && (a = s.memoizedState !== null, s.stateNode.isHidden = a, !a || s.alternate !== null && s.alternate.memoizedState !== null || (sd = De())), r & 4 && Vf(e);
      break;
    case 22:
      if (f = n !== null && n.memoizedState !== null, e.mode & 1 ? (lt = (u = lt) || f, qt(t, e), lt = u) : qt(t, e), ln(e), r & 8192) {
        if (u = e.memoizedState !== null, (e.stateNode.isHidden = u) && !f && e.mode & 1) for (X = e, f = e.child; f !== null; ) {
          for (h = X = f; X !== null; ) {
            switch (d = X, y = d.child, d.tag) {
              case 0:
              case 11:
              case 14:
              case 15:
                ci(4, d, d.return);
                break;
              case 1:
                cs(d, d.return);
                var g = d.stateNode;
                if (typeof g.componentWillUnmount == "function") {
                  r = d, n = d.return;
                  try {
                    t = r, g.props = t.memoizedProps, g.state = t.memoizedState, g.componentWillUnmount();
                  } catch (x) {
                    Re(r, n, x);
                  }
                }
                break;
              case 5:
                cs(d, d.return);
                break;
              case 22:
                if (d.memoizedState !== null) {
                  Yf(h);
                  continue;
                }
            }
            y !== null ? (y.return = d, X = y) : Yf(h);
          }
          f = f.sibling;
        }
        e: for (f = null, h = e; ; ) {
          if (h.tag === 5) {
            if (f === null) {
              f = h;
              try {
                s = h.stateNode, u ? (a = s.style, typeof a.setProperty == "function" ? a.setProperty("display", "none", "important") : a.display = "none") : (l = h.stateNode, c = h.memoizedProps.style, o = c != null && c.hasOwnProperty("display") ? c.display : null, l.style.display = o0("display", o));
              } catch (x) {
                Re(e, e.return, x);
              }
            }
          } else if (h.tag === 6) {
            if (f === null) try {
              h.stateNode.nodeValue = u ? "" : h.memoizedProps;
            } catch (x) {
              Re(e, e.return, x);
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
      qt(t, e), ln(e), r & 4 && Vf(e);
      break;
    case 21:
      break;
    default:
      qt(
        t,
        e
      ), ln(e);
  }
}
function ln(e) {
  var t = e.flags;
  if (t & 2) {
    try {
      e: {
        for (var n = e.return; n !== null; ) {
          if (Fm(n)) {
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
          r.flags & 32 && (yi(s, ""), r.flags &= -33);
          var a = Zf(e);
          Qc(e, a, s);
          break;
        case 3:
        case 4:
          var o = r.stateNode.containerInfo, l = Zf(e);
          Vc(e, l, o);
          break;
        default:
          throw Error(U(161));
      }
    } catch (c) {
      Re(e, e.return, c);
    }
    e.flags &= -3;
  }
  t & 4096 && (e.flags &= -4097);
}
function Jy(e, t, n) {
  X = e, Rm(e);
}
function Rm(e, t, n) {
  for (var r = (e.mode & 1) !== 0; X !== null; ) {
    var s = X, a = s.child;
    if (s.tag === 22 && r) {
      var o = s.memoizedState !== null || ca;
      if (!o) {
        var l = s.alternate, c = l !== null && l.memoizedState !== null || lt;
        l = ca;
        var u = lt;
        if (ca = o, (lt = c) && !u) for (X = s; X !== null; ) o = X, c = o.child, o.tag === 22 && o.memoizedState !== null ? Jf(s) : c !== null ? (c.return = o, X = c) : Jf(s);
        for (; a !== null; ) X = a, Rm(a), a = a.sibling;
        X = s, ca = l, lt = u;
      }
      Qf(e);
    } else s.subtreeFlags & 8772 && a !== null ? (a.return = s, X = a) : Qf(e);
  }
}
function Qf(e) {
  for (; X !== null; ) {
    var t = X;
    if (t.flags & 8772) {
      var n = t.alternate;
      try {
        if (t.flags & 8772) switch (t.tag) {
          case 0:
          case 11:
          case 15:
            lt || Xo(5, t);
            break;
          case 1:
            var r = t.stateNode;
            if (t.flags & 4 && !lt) if (n === null) r.componentDidMount();
            else {
              var s = t.elementType === t.type ? n.memoizedProps : Xt(t.type, n.memoizedProps);
              r.componentDidUpdate(s, n.memoizedState, r.__reactInternalSnapshotBeforeUpdate);
            }
            var a = t.updateQueue;
            a !== null && Ff(t, a, r);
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
              Ff(t, o, n);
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
                  h !== null && vi(h);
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
        lt || t.flags & 512 && Zc(t);
      } catch (d) {
        Re(t, t.return, d);
      }
    }
    if (t === e) {
      X = null;
      break;
    }
    if (n = t.sibling, n !== null) {
      n.return = t.return, X = n;
      break;
    }
    X = t.return;
  }
}
function Yf(e) {
  for (; X !== null; ) {
    var t = X;
    if (t === e) {
      X = null;
      break;
    }
    var n = t.sibling;
    if (n !== null) {
      n.return = t.return, X = n;
      break;
    }
    X = t.return;
  }
}
function Jf(e) {
  for (; X !== null; ) {
    var t = X;
    try {
      switch (t.tag) {
        case 0:
        case 11:
        case 15:
          var n = t.return;
          try {
            Xo(4, t);
          } catch (c) {
            Re(t, n, c);
          }
          break;
        case 1:
          var r = t.stateNode;
          if (typeof r.componentDidMount == "function") {
            var s = t.return;
            try {
              r.componentDidMount();
            } catch (c) {
              Re(t, s, c);
            }
          }
          var a = t.return;
          try {
            Zc(t);
          } catch (c) {
            Re(t, a, c);
          }
          break;
        case 5:
          var o = t.return;
          try {
            Zc(t);
          } catch (c) {
            Re(t, o, c);
          }
      }
    } catch (c) {
      Re(t, t.return, c);
    }
    if (t === e) {
      X = null;
      break;
    }
    var l = t.sibling;
    if (l !== null) {
      l.return = t.return, X = l;
      break;
    }
    X = t.return;
  }
}
var qy = Math.ceil, wo = Rn.ReactCurrentDispatcher, nd = Rn.ReactCurrentOwner, Qt = Rn.ReactCurrentBatchConfig, we = 0, Qe = null, Be = null, et = 0, Ft = 0, us = fr(0), Ke = 0, Ai = null, Or = 0, el = 0, rd = 0, ui = null, $t = null, sd = 0, Ss = 1 / 0, jn = null, vo = !1, Yc = null, ir = null, ua = !1, Jn = null, $o = 0, di = 0, Jc = null, Ra = -1, _a = 0;
function ht() {
  return we & 6 ? De() : Ra !== -1 ? Ra : Ra = De();
}
function ar(e) {
  return e.mode & 1 ? we & 2 && et !== 0 ? et & -et : zy.transition !== null ? (_a === 0 && (_a = w0()), _a) : (e = be, e !== 0 || (e = window.event, e = e === void 0 ? 16 : C0(e.type)), e) : 1;
}
function sn(e, t, n, r) {
  if (50 < di) throw di = 0, Jc = null, Error(U(185));
  Oi(e, n, r), (!(we & 2) || e !== Qe) && (e === Qe && (!(we & 2) && (el |= n), Ke === 4 && Qn(e, et)), Mt(e, r), n === 1 && we === 0 && !(t.mode & 1) && (Ss = De() + 500, Yo && hr()));
}
function Mt(e, t) {
  var n = e.callbackNode;
  z2(e, t);
  var r = so(e, e === Qe ? et : 0);
  if (r === 0) n !== null && af(n), e.callbackNode = null, e.callbackPriority = 0;
  else if (t = r & -r, e.callbackPriority !== t) {
    if (n != null && af(n), t === 1) e.tag === 0 ? Iy(qf.bind(null, e)) : G0(qf.bind(null, e)), Ny(function() {
      !(we & 6) && hr();
    }), n = null;
    else {
      switch (v0(r)) {
        case 1:
          n = Nu;
          break;
        case 4:
          n = x0;
          break;
        case 16:
          n = ro;
          break;
        case 536870912:
          n = k0;
          break;
        default:
          n = ro;
      }
      n = Hm(n, _m.bind(null, e));
    }
    e.callbackPriority = t, e.callbackNode = n;
  }
}
function _m(e, t) {
  if (Ra = -1, _a = 0, we & 6) throw Error(U(327));
  var n = e.callbackNode;
  if (xs() && e.callbackNode !== n) return null;
  var r = so(e, e === Qe ? et : 0);
  if (r === 0) return null;
  if (r & 30 || r & e.expiredLanes || t) t = jo(e, r);
  else {
    t = r;
    var s = we;
    we |= 2;
    var a = Pm();
    (Qe !== e || et !== t) && (jn = null, Ss = De() + 500, zr(e, t));
    do
      try {
        tx();
        break;
      } catch (l) {
        Dm(e, l);
      }
    while (!0);
    Ku(), wo.current = a, we = s, Be !== null ? t = 0 : (Qe = null, et = 0, t = Ke);
  }
  if (t !== 0) {
    if (t === 2 && (s = bc(e), s !== 0 && (r = s, t = qc(e, s))), t === 1) throw n = Ai, zr(e, 0), Qn(e, r), Mt(e, De()), n;
    if (t === 6) Qn(e, r);
    else {
      if (s = e.current.alternate, !(r & 30) && !Xy(s) && (t = jo(e, r), t === 2 && (a = bc(e), a !== 0 && (r = a, t = qc(e, a))), t === 1)) throw n = Ai, zr(e, 0), Qn(e, r), Mt(e, De()), n;
      switch (e.finishedWork = s, e.finishedLanes = r, t) {
        case 0:
        case 1:
          throw Error(U(345));
        case 2:
          xr(e, $t, jn);
          break;
        case 3:
          if (Qn(e, r), (r & 130023424) === r && (t = sd + 500 - De(), 10 < t)) {
            if (so(e, 0) !== 0) break;
            if (s = e.suspendedLanes, (s & r) !== r) {
              ht(), e.pingedLanes |= e.suspendedLanes & s;
              break;
            }
            e.timeoutHandle = Ac(xr.bind(null, e, $t, jn), t);
            break;
          }
          xr(e, $t, jn);
          break;
        case 4:
          if (Qn(e, r), (r & 4194240) === r) break;
          for (t = e.eventTimes, s = -1; 0 < r; ) {
            var o = 31 - rn(r);
            a = 1 << o, o = t[o], o > s && (s = o), r &= ~a;
          }
          if (r = s, r = De() - r, r = (120 > r ? 120 : 480 > r ? 480 : 1080 > r ? 1080 : 1920 > r ? 1920 : 3e3 > r ? 3e3 : 4320 > r ? 4320 : 1960 * qy(r / 1960)) - r, 10 < r) {
            e.timeoutHandle = Ac(xr.bind(null, e, $t, jn), r);
            break;
          }
          xr(e, $t, jn);
          break;
        case 5:
          xr(e, $t, jn);
          break;
        default:
          throw Error(U(329));
      }
    }
  }
  return Mt(e, De()), e.callbackNode === n ? _m.bind(null, e) : null;
}
function qc(e, t) {
  var n = ui;
  return e.current.memoizedState.isDehydrated && (zr(e, t).flags |= 256), e = jo(e, t), e !== 2 && (t = $t, $t = n, t !== null && Xc(t)), e;
}
function Xc(e) {
  $t === null ? $t = e : $t.push.apply($t, e);
}
function Xy(e) {
  for (var t = e; ; ) {
    if (t.flags & 16384) {
      var n = t.updateQueue;
      if (n !== null && (n = n.stores, n !== null)) for (var r = 0; r < n.length; r++) {
        var s = n[r], a = s.getSnapshot;
        s = s.value;
        try {
          if (!an(a(), s)) return !1;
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
function Qn(e, t) {
  for (t &= ~rd, t &= ~el, e.suspendedLanes |= t, e.pingedLanes &= ~t, e = e.expirationTimes; 0 < t; ) {
    var n = 31 - rn(t), r = 1 << n;
    e[n] = -1, t &= ~r;
  }
}
function qf(e) {
  if (we & 6) throw Error(U(327));
  xs();
  var t = so(e, 0);
  if (!(t & 1)) return Mt(e, De()), null;
  var n = jo(e, t);
  if (e.tag !== 0 && n === 2) {
    var r = bc(e);
    r !== 0 && (t = r, n = qc(e, r));
  }
  if (n === 1) throw n = Ai, zr(e, 0), Qn(e, t), Mt(e, De()), n;
  if (n === 6) throw Error(U(345));
  return e.finishedWork = e.current.alternate, e.finishedLanes = t, xr(e, $t, jn), Mt(e, De()), null;
}
function id(e, t) {
  var n = we;
  we |= 1;
  try {
    return e(t);
  } finally {
    we = n, we === 0 && (Ss = De() + 500, Yo && hr());
  }
}
function Br(e) {
  Jn !== null && Jn.tag === 0 && !(we & 6) && xs();
  var t = we;
  we |= 1;
  var n = Qt.transition, r = be;
  try {
    if (Qt.transition = null, be = 1, e) return e();
  } finally {
    be = r, Qt.transition = n, we = t, !(we & 6) && hr();
  }
}
function ad() {
  Ft = us.current, Te(us);
}
function zr(e, t) {
  e.finishedWork = null, e.finishedLanes = 0;
  var n = e.timeoutHandle;
  if (n !== -1 && (e.timeoutHandle = -1, Ey(n)), Be !== null) for (n = Be.return; n !== null; ) {
    var r = n;
    switch (Ou(r), r.tag) {
      case 1:
        r = r.type.childContextTypes, r != null && co();
        break;
      case 3:
        js(), Te(bt), Te(ct), Qu();
        break;
      case 5:
        Vu(r);
        break;
      case 4:
        js();
        break;
      case 13:
        Te(Fe);
        break;
      case 19:
        Te(Fe);
        break;
      case 10:
        Hu(r.type._context);
        break;
      case 22:
      case 23:
        ad();
    }
    n = n.return;
  }
  if (Qe = e, Be = e = or(e.current, null), et = Ft = t, Ke = 0, Ai = null, rd = el = Or = 0, $t = ui = null, Cr !== null) {
    for (t = 0; t < Cr.length; t++) if (n = Cr[t], r = n.interleaved, r !== null) {
      n.interleaved = null;
      var s = r.next, a = n.pending;
      if (a !== null) {
        var o = a.next;
        a.next = s, r.next = o;
      }
      n.pending = r;
    }
    Cr = null;
  }
  return e;
}
function Dm(e, t) {
  do {
    var n = Be;
    try {
      if (Ku(), Fa.current = ko, xo) {
        for (var r = Ie.memoizedState; r !== null; ) {
          var s = r.queue;
          s !== null && (s.pending = null), r = r.next;
        }
        xo = !1;
      }
      if (Pr = 0, Ge = We = Ie = null, li = !1, Ei = 0, nd.current = null, n === null || n.return === null) {
        Ke = 1, Ai = t, Be = null;
        break;
      }
      e: {
        var a = e, o = n.return, l = n, c = t;
        if (t = et, l.flags |= 32768, c !== null && typeof c == "object" && typeof c.then == "function") {
          var u = c, f = l, h = f.tag;
          if (!(f.mode & 1) && (h === 0 || h === 11 || h === 15)) {
            var d = f.alternate;
            d ? (f.updateQueue = d.updateQueue, f.memoizedState = d.memoizedState, f.lanes = d.lanes) : (f.updateQueue = null, f.memoizedState = null);
          }
          var y = Pf(o);
          if (y !== null) {
            y.flags &= -257, Of(y, o, l, a, t), y.mode & 1 && Df(a, u, t), t = y, c = u;
            var g = t.updateQueue;
            if (g === null) {
              var x = /* @__PURE__ */ new Set();
              x.add(c), t.updateQueue = x;
            } else g.add(c);
            break e;
          } else {
            if (!(t & 1)) {
              Df(a, u, t), od();
              break e;
            }
            c = Error(U(426));
          }
        } else if (Ae && l.mode & 1) {
          var M = Pf(o);
          if (M !== null) {
            !(M.flags & 65536) && (M.flags |= 256), Of(M, o, l, a, t), Bu(bs(c, l));
            break e;
          }
        }
        a = c = bs(c, l), Ke !== 4 && (Ke = 2), ui === null ? ui = [a] : ui.push(a), a = o;
        do {
          switch (a.tag) {
            case 3:
              a.flags |= 65536, t &= -t, a.lanes |= t;
              var p = vm(a, c, t);
              Af(a, p);
              break e;
            case 1:
              l = c;
              var m = a.type, k = a.stateNode;
              if (!(a.flags & 128) && (typeof m.getDerivedStateFromError == "function" || k !== null && typeof k.componentDidCatch == "function" && (ir === null || !ir.has(k)))) {
                a.flags |= 65536, t &= -t, a.lanes |= t;
                var S = $m(a, l, t);
                Af(a, S);
                break e;
              }
          }
          a = a.return;
        } while (a !== null);
      }
      Bm(n);
    } catch (j) {
      t = j, Be === n && n !== null && (Be = n = n.return);
      continue;
    }
    break;
  } while (!0);
}
function Pm() {
  var e = wo.current;
  return wo.current = ko, e === null ? ko : e;
}
function od() {
  (Ke === 0 || Ke === 3 || Ke === 2) && (Ke = 4), Qe === null || !(Or & 268435455) && !(el & 268435455) || Qn(Qe, et);
}
function jo(e, t) {
  var n = we;
  we |= 2;
  var r = Pm();
  (Qe !== e || et !== t) && (jn = null, zr(e, t));
  do
    try {
      ex();
      break;
    } catch (s) {
      Dm(e, s);
    }
  while (!0);
  if (Ku(), we = n, wo.current = r, Be !== null) throw Error(U(261));
  return Qe = null, et = 0, Ke;
}
function ex() {
  for (; Be !== null; ) Om(Be);
}
function tx() {
  for (; Be !== null && !M2(); ) Om(Be);
}
function Om(e) {
  var t = Km(e.alternate, e, Ft);
  e.memoizedProps = e.pendingProps, t === null ? Bm(e) : Be = t, nd.current = null;
}
function Bm(e) {
  var t = e;
  do {
    var n = t.alternate;
    if (e = t.return, t.flags & 32768) {
      if (n = Vy(n, t), n !== null) {
        n.flags &= 32767, Be = n;
        return;
      }
      if (e !== null) e.flags |= 32768, e.subtreeFlags = 0, e.deletions = null;
      else {
        Ke = 6, Be = null;
        return;
      }
    } else if (n = Zy(n, t, Ft), n !== null) {
      Be = n;
      return;
    }
    if (t = t.sibling, t !== null) {
      Be = t;
      return;
    }
    Be = t = e;
  } while (t !== null);
  Ke === 0 && (Ke = 5);
}
function xr(e, t, n) {
  var r = be, s = Qt.transition;
  try {
    Qt.transition = null, be = 1, nx(e, t, n, r);
  } finally {
    Qt.transition = s, be = r;
  }
  return null;
}
function nx(e, t, n, r) {
  do
    xs();
  while (Jn !== null);
  if (we & 6) throw Error(U(327));
  n = e.finishedWork;
  var s = e.finishedLanes;
  if (n === null) return null;
  if (e.finishedWork = null, e.finishedLanes = 0, n === e.current) throw Error(U(177));
  e.callbackNode = null, e.callbackPriority = 0;
  var a = n.lanes | n.childLanes;
  if (R2(e, a), e === Qe && (Be = Qe = null, et = 0), !(n.subtreeFlags & 2064) && !(n.flags & 2064) || ua || (ua = !0, Hm(ro, function() {
    return xs(), null;
  })), a = (n.flags & 15990) !== 0, n.subtreeFlags & 15990 || a) {
    a = Qt.transition, Qt.transition = null;
    var o = be;
    be = 1;
    var l = we;
    we |= 4, nd.current = null, Yy(e, n), zm(n, e), $y(Nc), io = !!Ec, Nc = Ec = null, e.current = n, Jy(n), C2(), we = l, be = o, Qt.transition = a;
  } else e.current = n;
  if (ua && (ua = !1, Jn = e, $o = s), a = e.pendingLanes, a === 0 && (ir = null), N2(n.stateNode), Mt(e, De()), t !== null) for (r = e.onRecoverableError, n = 0; n < t.length; n++) s = t[n], r(s.value, { componentStack: s.stack, digest: s.digest });
  if (vo) throw vo = !1, e = Yc, Yc = null, e;
  return $o & 1 && e.tag !== 0 && xs(), a = e.pendingLanes, a & 1 ? e === Jc ? di++ : (di = 0, Jc = e) : di = 0, hr(), null;
}
function xs() {
  if (Jn !== null) {
    var e = v0($o), t = Qt.transition, n = be;
    try {
      if (Qt.transition = null, be = 16 > e ? 16 : e, Jn === null) var r = !1;
      else {
        if (e = Jn, Jn = null, $o = 0, we & 6) throw Error(U(331));
        var s = we;
        for (we |= 4, X = e.current; X !== null; ) {
          var a = X, o = a.child;
          if (X.flags & 16) {
            var l = a.deletions;
            if (l !== null) {
              for (var c = 0; c < l.length; c++) {
                var u = l[c];
                for (X = u; X !== null; ) {
                  var f = X;
                  switch (f.tag) {
                    case 0:
                    case 11:
                    case 15:
                      ci(8, f, a);
                  }
                  var h = f.child;
                  if (h !== null) h.return = f, X = h;
                  else for (; X !== null; ) {
                    f = X;
                    var d = f.sibling, y = f.return;
                    if (Am(f), f === u) {
                      X = null;
                      break;
                    }
                    if (d !== null) {
                      d.return = y, X = d;
                      break;
                    }
                    X = y;
                  }
                }
              }
              var g = a.alternate;
              if (g !== null) {
                var x = g.child;
                if (x !== null) {
                  g.child = null;
                  do {
                    var M = x.sibling;
                    x.sibling = null, x = M;
                  } while (x !== null);
                }
              }
              X = a;
            }
          }
          if (a.subtreeFlags & 2064 && o !== null) o.return = a, X = o;
          else e: for (; X !== null; ) {
            if (a = X, a.flags & 2048) switch (a.tag) {
              case 0:
              case 11:
              case 15:
                ci(9, a, a.return);
            }
            var p = a.sibling;
            if (p !== null) {
              p.return = a.return, X = p;
              break e;
            }
            X = a.return;
          }
        }
        var m = e.current;
        for (X = m; X !== null; ) {
          o = X;
          var k = o.child;
          if (o.subtreeFlags & 2064 && k !== null) k.return = o, X = k;
          else e: for (o = m; X !== null; ) {
            if (l = X, l.flags & 2048) try {
              switch (l.tag) {
                case 0:
                case 11:
                case 15:
                  Xo(9, l);
              }
            } catch (j) {
              Re(l, l.return, j);
            }
            if (l === o) {
              X = null;
              break e;
            }
            var S = l.sibling;
            if (S !== null) {
              S.return = l.return, X = S;
              break e;
            }
            X = l.return;
          }
        }
        if (we = s, hr(), xn && typeof xn.onPostCommitFiberRoot == "function") try {
          xn.onPostCommitFiberRoot(Uo, e);
        } catch {
        }
        r = !0;
      }
      return r;
    } finally {
      be = n, Qt.transition = t;
    }
  }
  return !1;
}
function Xf(e, t, n) {
  t = bs(n, t), t = vm(e, t, 1), e = sr(e, t, 1), t = ht(), e !== null && (Oi(e, 1, t), Mt(e, t));
}
function Re(e, t, n) {
  if (e.tag === 3) Xf(e, e, n);
  else for (; t !== null; ) {
    if (t.tag === 3) {
      Xf(t, e, n);
      break;
    } else if (t.tag === 1) {
      var r = t.stateNode;
      if (typeof t.type.getDerivedStateFromError == "function" || typeof r.componentDidCatch == "function" && (ir === null || !ir.has(r))) {
        e = bs(n, e), e = $m(t, e, 1), t = sr(t, e, 1), e = ht(), t !== null && (Oi(t, 1, e), Mt(t, e));
        break;
      }
    }
    t = t.return;
  }
}
function rx(e, t, n) {
  var r = e.pingCache;
  r !== null && r.delete(t), t = ht(), e.pingedLanes |= e.suspendedLanes & n, Qe === e && (et & n) === n && (Ke === 4 || Ke === 3 && (et & 130023424) === et && 500 > De() - sd ? zr(e, 0) : rd |= n), Mt(e, t);
}
function Wm(e, t) {
  t === 0 && (e.mode & 1 ? (t = ea, ea <<= 1, !(ea & 130023424) && (ea = 4194304)) : t = 1);
  var n = ht();
  e = Tn(e, t), e !== null && (Oi(e, t, n), Mt(e, n));
}
function sx(e) {
  var t = e.memoizedState, n = 0;
  t !== null && (n = t.retryLane), Wm(e, n);
}
function ix(e, t) {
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
  r !== null && r.delete(t), Wm(e, n);
}
var Km;
Km = function(e, t, n) {
  if (e !== null) if (e.memoizedProps !== t.pendingProps || bt.current) jt = !0;
  else {
    if (!(e.lanes & n) && !(t.flags & 128)) return jt = !1, Gy(e, t, n);
    jt = !!(e.flags & 131072);
  }
  else jt = !1, Ae && t.flags & 1048576 && Z0(t, ho, t.index);
  switch (t.lanes = 0, t.tag) {
    case 2:
      var r = t.type;
      za(e, t), e = t.pendingProps;
      var s = ws(t, ct.current);
      ys(t, n), s = Ju(null, t, r, e, s, n);
      var a = qu();
      return t.flags |= 1, typeof s == "object" && s !== null && typeof s.render == "function" && s.$$typeof === void 0 ? (t.tag = 1, t.memoizedState = null, t.updateQueue = null, St(r) ? (a = !0, uo(t)) : a = !1, t.memoizedState = s.state !== null && s.state !== void 0 ? s.state : null, Gu(t), s.updater = qo, t.stateNode = s, s._reactInternals = t, Pc(t, r, e, n), t = Wc(null, t, r, !0, a, n)) : (t.tag = 0, Ae && a && Pu(t), dt(null, t, s, n), t = t.child), t;
    case 16:
      r = t.elementType;
      e: {
        switch (za(e, t), e = t.pendingProps, s = r._init, r = s(r._payload), t.type = r, s = t.tag = ox(r), e = Xt(r, e), s) {
          case 0:
            t = Bc(null, t, r, e, n);
            break e;
          case 1:
            t = Kf(null, t, r, e, n);
            break e;
          case 11:
            t = Bf(null, t, r, e, n);
            break e;
          case 14:
            t = Wf(null, t, r, Xt(r.type, e), n);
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
      return r = t.type, s = t.pendingProps, s = t.elementType === r ? s : Xt(r, s), Bc(e, t, r, s, n);
    case 1:
      return r = t.type, s = t.pendingProps, s = t.elementType === r ? s : Xt(r, s), Kf(e, t, r, s, n);
    case 3:
      e: {
        if (Mm(t), e === null) throw Error(U(387));
        r = t.pendingProps, a = t.memoizedState, s = a.element, X0(e, t), go(t, r, null, n);
        var o = t.memoizedState;
        if (r = o.element, a.isDehydrated) if (a = { element: r, isDehydrated: !1, cache: o.cache, pendingSuspenseBoundaries: o.pendingSuspenseBoundaries, transitions: o.transitions }, t.updateQueue.baseState = a, t.memoizedState = a, t.flags & 256) {
          s = bs(Error(U(423)), t), t = Hf(e, t, r, n, s);
          break e;
        } else if (r !== s) {
          s = bs(Error(U(424)), t), t = Hf(e, t, r, n, s);
          break e;
        } else for (Dt = rr(t.stateNode.containerInfo.firstChild), Pt = t, Ae = !0, tn = null, n = J0(t, null, r, n), t.child = n; n; ) n.flags = n.flags & -3 | 4096, n = n.sibling;
        else {
          if (vs(), r === s) {
            t = An(e, t, n);
            break e;
          }
          dt(e, t, r, n);
        }
        t = t.child;
      }
      return t;
    case 5:
      return em(t), e === null && Rc(t), r = t.type, s = t.pendingProps, a = e !== null ? e.memoizedProps : null, o = s.children, Tc(r, s) ? o = null : a !== null && Tc(r, a) && (t.flags |= 32), Sm(e, t), dt(e, t, o, n), t.child;
    case 6:
      return e === null && Rc(t), null;
    case 13:
      return Cm(e, t, n);
    case 4:
      return Zu(t, t.stateNode.containerInfo), r = t.pendingProps, e === null ? t.child = $s(t, null, r, n) : dt(e, t, r, n), t.child;
    case 11:
      return r = t.type, s = t.pendingProps, s = t.elementType === r ? s : Xt(r, s), Bf(e, t, r, s, n);
    case 7:
      return dt(e, t, t.pendingProps, n), t.child;
    case 8:
      return dt(e, t, t.pendingProps.children, n), t.child;
    case 12:
      return dt(e, t, t.pendingProps.children, n), t.child;
    case 10:
      e: {
        if (r = t.type._context, s = t.pendingProps, a = t.memoizedProps, o = s.value, Le(po, r._currentValue), r._currentValue = o, a !== null) if (an(a.value, o)) {
          if (a.children === s.children && !bt.current) {
            t = An(e, t, n);
            break e;
          }
        } else for (a = t.child, a !== null && (a.return = t); a !== null; ) {
          var l = a.dependencies;
          if (l !== null) {
            o = a.child;
            for (var c = l.firstContext; c !== null; ) {
              if (c.context === r) {
                if (a.tag === 1) {
                  c = Ln(-1, n & -n), c.tag = 2;
                  var u = a.updateQueue;
                  if (u !== null) {
                    u = u.shared;
                    var f = u.pending;
                    f === null ? c.next = c : (c.next = f.next, f.next = c), u.pending = c;
                  }
                }
                a.lanes |= n, c = a.alternate, c !== null && (c.lanes |= n), _c(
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
            o.lanes |= n, l = o.alternate, l !== null && (l.lanes |= n), _c(o, n, t), o = a.sibling;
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
        dt(e, t, s.children, n), t = t.child;
      }
      return t;
    case 9:
      return s = t.type, r = t.pendingProps.children, ys(t, n), s = Yt(s), r = r(s), t.flags |= 1, dt(e, t, r, n), t.child;
    case 14:
      return r = t.type, s = Xt(r, t.pendingProps), s = Xt(r.type, s), Wf(e, t, r, s, n);
    case 15:
      return jm(e, t, t.type, t.pendingProps, n);
    case 17:
      return r = t.type, s = t.pendingProps, s = t.elementType === r ? s : Xt(r, s), za(e, t), t.tag = 1, St(r) ? (e = !0, uo(t)) : e = !1, ys(t, n), wm(t, r, s), Pc(t, r, s, n), Wc(null, t, r, !0, e, n);
    case 19:
      return Lm(e, t, n);
    case 22:
      return bm(e, t, n);
  }
  throw Error(U(156, t.tag));
};
function Hm(e, t) {
  return y0(e, t);
}
function ax(e, t, n, r) {
  this.tag = e, this.key = n, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = r, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
}
function Vt(e, t, n, r) {
  return new ax(e, t, n, r);
}
function ld(e) {
  return e = e.prototype, !(!e || !e.isReactComponent);
}
function ox(e) {
  if (typeof e == "function") return ld(e) ? 1 : 0;
  if (e != null) {
    if (e = e.$$typeof, e === Cu) return 11;
    if (e === Lu) return 14;
  }
  return 2;
}
function or(e, t) {
  var n = e.alternate;
  return n === null ? (n = Vt(e.tag, t, e.key, e.mode), n.elementType = e.elementType, n.type = e.type, n.stateNode = e.stateNode, n.alternate = e, e.alternate = n) : (n.pendingProps = t, n.type = e.type, n.flags = 0, n.subtreeFlags = 0, n.deletions = null), n.flags = e.flags & 14680064, n.childLanes = e.childLanes, n.lanes = e.lanes, n.child = e.child, n.memoizedProps = e.memoizedProps, n.memoizedState = e.memoizedState, n.updateQueue = e.updateQueue, t = e.dependencies, n.dependencies = t === null ? null : { lanes: t.lanes, firstContext: t.firstContext }, n.sibling = e.sibling, n.index = e.index, n.ref = e.ref, n;
}
function Da(e, t, n, r, s, a) {
  var o = 2;
  if (r = e, typeof e == "function") ld(e) && (o = 1);
  else if (typeof e == "string") o = 5;
  else e: switch (e) {
    case es:
      return Rr(n.children, s, a, t);
    case Mu:
      o = 8, s |= 8;
      break;
    case cc:
      return e = Vt(12, n, t, s | 2), e.elementType = cc, e.lanes = a, e;
    case uc:
      return e = Vt(13, n, t, s), e.elementType = uc, e.lanes = a, e;
    case dc:
      return e = Vt(19, n, t, s), e.elementType = dc, e.lanes = a, e;
    case e0:
      return tl(n, s, a, t);
    default:
      if (typeof e == "object" && e !== null) switch (e.$$typeof) {
        case qp:
          o = 10;
          break e;
        case Xp:
          o = 9;
          break e;
        case Cu:
          o = 11;
          break e;
        case Lu:
          o = 14;
          break e;
        case Gn:
          o = 16, r = null;
          break e;
      }
      throw Error(U(130, e == null ? e : typeof e, ""));
  }
  return t = Vt(o, n, t, s), t.elementType = e, t.type = r, t.lanes = a, t;
}
function Rr(e, t, n, r) {
  return e = Vt(7, e, r, t), e.lanes = n, e;
}
function tl(e, t, n, r) {
  return e = Vt(22, e, r, t), e.elementType = e0, e.lanes = n, e.stateNode = { isHidden: !1 }, e;
}
function Bl(e, t, n) {
  return e = Vt(6, e, null, t), e.lanes = n, e;
}
function Wl(e, t, n) {
  return t = Vt(4, e.children !== null ? e.children : [], e.key, t), t.lanes = n, t.stateNode = { containerInfo: e.containerInfo, pendingChildren: null, implementation: e.implementation }, t;
}
function lx(e, t, n, r, s) {
  this.tag = t, this.containerInfo = e, this.finishedWork = this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.pendingContext = this.context = null, this.callbackPriority = 0, this.eventTimes = $l(0), this.expirationTimes = $l(-1), this.entangledLanes = this.finishedLanes = this.mutableReadLanes = this.expiredLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = $l(0), this.identifierPrefix = r, this.onRecoverableError = s, this.mutableSourceEagerHydrationData = null;
}
function cd(e, t, n, r, s, a, o, l, c) {
  return e = new lx(e, t, n, l, c), t === 1 ? (t = 1, a === !0 && (t |= 8)) : t = 0, a = Vt(3, null, null, t), e.current = a, a.stateNode = e, a.memoizedState = { element: r, isDehydrated: n, cache: null, transitions: null, pendingSuspenseBoundaries: null }, Gu(a), e;
}
function cx(e, t, n) {
  var r = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
  return { $$typeof: Xr, key: r == null ? null : "" + r, children: e, containerInfo: t, implementation: n };
}
function Um(e) {
  if (!e) return ur;
  e = e._reactInternals;
  e: {
    if (Ur(e) !== e || e.tag !== 1) throw Error(U(170));
    var t = e;
    do {
      switch (t.tag) {
        case 3:
          t = t.stateNode.context;
          break e;
        case 1:
          if (St(t.type)) {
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
    if (St(n)) return U0(e, n, t);
  }
  return t;
}
function Gm(e, t, n, r, s, a, o, l, c) {
  return e = cd(n, r, !0, e, s, a, o, l, c), e.context = Um(null), n = e.current, r = ht(), s = ar(n), a = Ln(r, s), a.callback = t ?? null, sr(n, a, s), e.current.lanes = s, Oi(e, s, r), Mt(e, r), e;
}
function nl(e, t, n, r) {
  var s = t.current, a = ht(), o = ar(s);
  return n = Um(n), t.context === null ? t.context = n : t.pendingContext = n, t = Ln(a, o), t.payload = { element: e }, r = r === void 0 ? null : r, r !== null && (t.callback = r), e = sr(s, t, o), e !== null && (sn(e, s, o, a), Aa(e, s, o)), o;
}
function bo(e) {
  if (e = e.current, !e.child) return null;
  switch (e.child.tag) {
    case 5:
      return e.child.stateNode;
    default:
      return e.child.stateNode;
  }
}
function eh(e, t) {
  if (e = e.memoizedState, e !== null && e.dehydrated !== null) {
    var n = e.retryLane;
    e.retryLane = n !== 0 && n < t ? n : t;
  }
}
function ud(e, t) {
  eh(e, t), (e = e.alternate) && eh(e, t);
}
function ux() {
  return null;
}
var Zm = typeof reportError == "function" ? reportError : function(e) {
  console.error(e);
};
function dd(e) {
  this._internalRoot = e;
}
rl.prototype.render = dd.prototype.render = function(e) {
  var t = this._internalRoot;
  if (t === null) throw Error(U(409));
  nl(e, t, null, null);
};
rl.prototype.unmount = dd.prototype.unmount = function() {
  var e = this._internalRoot;
  if (e !== null) {
    this._internalRoot = null;
    var t = e.containerInfo;
    Br(function() {
      nl(null, e, null, null);
    }), t[Nn] = null;
  }
};
function rl(e) {
  this._internalRoot = e;
}
rl.prototype.unstable_scheduleHydration = function(e) {
  if (e) {
    var t = b0();
    e = { blockedOn: null, target: e, priority: t };
    for (var n = 0; n < Vn.length && t !== 0 && t < Vn[n].priority; n++) ;
    Vn.splice(n, 0, e), n === 0 && M0(e);
  }
};
function fd(e) {
  return !(!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11);
}
function sl(e) {
  return !(!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11 && (e.nodeType !== 8 || e.nodeValue !== " react-mount-point-unstable "));
}
function th() {
}
function dx(e, t, n, r, s) {
  if (s) {
    if (typeof r == "function") {
      var a = r;
      r = function() {
        var u = bo(o);
        a.call(u);
      };
    }
    var o = Gm(t, r, e, 0, null, !1, !1, "", th);
    return e._reactRootContainer = o, e[Nn] = o.current, bi(e.nodeType === 8 ? e.parentNode : e), Br(), o;
  }
  for (; s = e.lastChild; ) e.removeChild(s);
  if (typeof r == "function") {
    var l = r;
    r = function() {
      var u = bo(c);
      l.call(u);
    };
  }
  var c = cd(e, 0, !1, null, null, !1, !1, "", th);
  return e._reactRootContainer = c, e[Nn] = c.current, bi(e.nodeType === 8 ? e.parentNode : e), Br(function() {
    nl(t, c, n, r);
  }), c;
}
function il(e, t, n, r, s) {
  var a = n._reactRootContainer;
  if (a) {
    var o = a;
    if (typeof s == "function") {
      var l = s;
      s = function() {
        var c = bo(o);
        l.call(c);
      };
    }
    nl(t, o, e, s);
  } else o = dx(n, t, e, s, r);
  return bo(o);
}
$0 = function(e) {
  switch (e.tag) {
    case 3:
      var t = e.stateNode;
      if (t.current.memoizedState.isDehydrated) {
        var n = Ys(t.pendingLanes);
        n !== 0 && (Tu(t, n | 1), Mt(t, De()), !(we & 6) && (Ss = De() + 500, hr()));
      }
      break;
    case 13:
      Br(function() {
        var r = Tn(e, 1);
        if (r !== null) {
          var s = ht();
          sn(r, e, 1, s);
        }
      }), ud(e, 1);
  }
};
Au = function(e) {
  if (e.tag === 13) {
    var t = Tn(e, 134217728);
    if (t !== null) {
      var n = ht();
      sn(t, e, 134217728, n);
    }
    ud(e, 134217728);
  }
};
j0 = function(e) {
  if (e.tag === 13) {
    var t = ar(e), n = Tn(e, t);
    if (n !== null) {
      var r = ht();
      sn(n, e, t, r);
    }
    ud(e, t);
  }
};
b0 = function() {
  return be;
};
S0 = function(e, t) {
  var n = be;
  try {
    return be = e, t();
  } finally {
    be = n;
  }
};
vc = function(e, t, n) {
  switch (t) {
    case "input":
      if (pc(e, n), t = n.name, n.type === "radio" && t != null) {
        for (n = e; n.parentNode; ) n = n.parentNode;
        for (n = n.querySelectorAll("input[name=" + JSON.stringify("" + t) + '][type="radio"]'), t = 0; t < n.length; t++) {
          var r = n[t];
          if (r !== e && r.form === e.form) {
            var s = Qo(r);
            if (!s) throw Error(U(90));
            n0(r), pc(r, s);
          }
        }
      }
      break;
    case "textarea":
      s0(e, n);
      break;
    case "select":
      t = n.value, t != null && hs(e, !!n.multiple, t, !1);
  }
};
d0 = id;
f0 = Br;
var fx = { usingClientEntryPoint: !1, Events: [Wi, ss, Qo, c0, u0, id] }, Bs = { findFiberByHostInstance: Mr, bundleType: 0, version: "18.3.1", rendererPackageName: "react-dom" }, hx = { bundleType: Bs.bundleType, version: Bs.version, rendererPackageName: Bs.rendererPackageName, rendererConfig: Bs.rendererConfig, overrideHookState: null, overrideHookStateDeletePath: null, overrideHookStateRenamePath: null, overrideProps: null, overridePropsDeletePath: null, overridePropsRenamePath: null, setErrorHandler: null, setSuspenseHandler: null, scheduleUpdate: null, currentDispatcherRef: Rn.ReactCurrentDispatcher, findHostInstanceByFiber: function(e) {
  return e = m0(e), e === null ? null : e.stateNode;
}, findFiberByHostInstance: Bs.findFiberByHostInstance || ux, findHostInstancesForRefresh: null, scheduleRefresh: null, scheduleRoot: null, setRefreshHandler: null, getCurrentFiber: null, reconcilerVersion: "18.3.1-next-f1338f8080-20240426" };
if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
  var da = __REACT_DEVTOOLS_GLOBAL_HOOK__;
  if (!da.isDisabled && da.supportsFiber) try {
    Uo = da.inject(hx), xn = da;
  } catch {
  }
}
Bt.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED = fx;
Bt.createPortal = function(e, t) {
  var n = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
  if (!fd(t)) throw Error(U(200));
  return cx(e, t, null, n);
};
Bt.createRoot = function(e, t) {
  if (!fd(e)) throw Error(U(299));
  var n = !1, r = "", s = Zm;
  return t != null && (t.unstable_strictMode === !0 && (n = !0), t.identifierPrefix !== void 0 && (r = t.identifierPrefix), t.onRecoverableError !== void 0 && (s = t.onRecoverableError)), t = cd(e, 1, !1, null, null, n, !1, r, s), e[Nn] = t.current, bi(e.nodeType === 8 ? e.parentNode : e), new dd(t);
};
Bt.findDOMNode = function(e) {
  if (e == null) return null;
  if (e.nodeType === 1) return e;
  var t = e._reactInternals;
  if (t === void 0)
    throw typeof e.render == "function" ? Error(U(188)) : (e = Object.keys(e).join(","), Error(U(268, e)));
  return e = m0(t), e = e === null ? null : e.stateNode, e;
};
Bt.flushSync = function(e) {
  return Br(e);
};
Bt.hydrate = function(e, t, n) {
  if (!sl(t)) throw Error(U(200));
  return il(null, e, t, !0, n);
};
Bt.hydrateRoot = function(e, t, n) {
  if (!fd(e)) throw Error(U(405));
  var r = n != null && n.hydratedSources || null, s = !1, a = "", o = Zm;
  if (n != null && (n.unstable_strictMode === !0 && (s = !0), n.identifierPrefix !== void 0 && (a = n.identifierPrefix), n.onRecoverableError !== void 0 && (o = n.onRecoverableError)), t = Gm(t, null, e, 1, n ?? null, s, !1, a, o), e[Nn] = t.current, bi(e), r) for (e = 0; e < r.length; e++) n = r[e], s = n._getVersion, s = s(n._source), t.mutableSourceEagerHydrationData == null ? t.mutableSourceEagerHydrationData = [n, s] : t.mutableSourceEagerHydrationData.push(
    n,
    s
  );
  return new rl(t);
};
Bt.render = function(e, t, n) {
  if (!sl(t)) throw Error(U(200));
  return il(null, e, t, !1, n);
};
Bt.unmountComponentAtNode = function(e) {
  if (!sl(e)) throw Error(U(40));
  return e._reactRootContainer ? (Br(function() {
    il(null, null, e, !1, function() {
      e._reactRootContainer = null, e[Nn] = null;
    });
  }), !0) : !1;
};
Bt.unstable_batchedUpdates = id;
Bt.unstable_renderSubtreeIntoContainer = function(e, t, n, r) {
  if (!sl(n)) throw Error(U(200));
  if (e == null || e._reactInternals === void 0) throw Error(U(38));
  return il(e, t, n, !1, r);
};
Bt.version = "18.3.1-next-f1338f8080-20240426";
function Vm() {
  if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
    try {
      __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(Vm);
    } catch (e) {
      console.error(e);
    }
}
Vm(), Vp.exports = Bt;
var px = Vp.exports, Qm, nh = px;
Qm = nh.createRoot, nh.hydrateRoot;
function w(e, t) {
  const n = [];
  let r = e;
  for (; n.push(r - 1), r !== t; )
    r = r % 12 + 1;
  return n;
}
const fa = w(1, 12), re = "Ontario", lr = [
  // ───────────────────────── Ontario, by season ─────────────────────────
  {
    id: "maple",
    name: "Maple syrup",
    kind: "other",
    origin: "local",
    art: "drop",
    colors: { main: "#b5641c", accent: "#f0b257" },
    sources: [{ region: re, months: w(3, 4), peak: w(3, 4), storage: w(5, 2), note: "Sugar-bush season. Fresh syrup and maple festivals north of the city." }],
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
    sources: [{ region: re, months: w(4, 5), peak: w(5, 5), note: "Foraged from Ontario woodlands for a few weeks only." }],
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
    sources: [{ region: re, months: w(4, 6), peak: w(5, 5), note: "Forced rhubarb comes earlier, from March." }],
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
    sources: [{ region: re, months: w(5, 5), peak: w(5, 5), note: "Ostrich-fern shoots, foraged for about three weeks." }],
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
    sources: [{ region: re, months: w(5, 6), peak: w(5, 6), note: "Ontario asparagus is cut daily for about 6–8 weeks." }],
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
    sources: [{ region: re, months: w(6, 10), peak: w(6, 6), note: "June-bearers peak in June. Day-neutral varieties carry on into October." }],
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
    sources: [{ region: re, months: w(6, 10), peak: w(6, 7) }],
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
    sources: [{ region: re, months: w(6, 10), peak: w(6, 7) }],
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
    sources: [{ region: re, months: w(7, 8), peak: w(7, 7), note: "Niagara sweet and sour cherries. Sour cherries are the pie cherry." }],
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
    sources: [{ region: re, months: w(7, 10), peak: w(7, 7), note: "Summer crop in July; fall-bearing raspberries carry on into October." }],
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
    sources: [{ region: re, months: w(7, 9), peak: w(8, 8), note: "Cultivated highbush plus tiny wild blueberries from the north." }],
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
    sources: [{ region: re, months: w(7, 10), peak: w(8, 8) }],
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
    sources: [{ region: re, months: w(7, 10), peak: w(7, 8) }],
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
    sources: [{ region: re, months: w(7, 10), peak: w(8, 9), note: "Field and heirloom tomatoes. Roma bushels in September are sauce season." }],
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
    sources: [{ region: re, months: w(7, 9), peak: w(8, 8), note: "Niagara peaches. Redhaven early, then freestones." }],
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
    sources: [{ region: re, months: w(7, 10), peak: w(8, 9), note: "Including Italian prune plums, great for baking." }],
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
    sources: [{ region: re, months: w(8, 10), peak: w(9, 9), storage: w(11, 2), note: "Bartlett first, then Bosc." }],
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
    sources: [{ region: re, months: w(8, 11), peak: w(9, 10), storage: w(12, 7), note: "Honeycrisp, McIntosh, Ambrosia, Northern Spy for pie." }],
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
    sources: [{ region: re, months: w(9, 10), peak: w(9, 9), note: "Niagara Concord and Coronation grapes ripen from September; other Ontario grapes start in August." }],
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
    sources: [{ region: re, months: w(7, 10), peak: w(7, 8), storage: w(11, 3), note: "Scapes in June, fresh bulbs from July." }],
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
    sources: [{ region: re, months: w(6, 10), peak: w(8, 9) }],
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
    sources: [{ region: re, months: w(6, 11), peak: w(9, 10), note: "Look for purple, orange and romanesco at markets." }],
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
    sources: [{ region: re, months: w(6, 11), peak: w(10, 11), note: "Sweeter after the first frost." }],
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
    sources: [{ region: re, months: w(7, 11), peak: w(9, 10), storage: w(12, 6), note: "Holland Marsh carrots are stored right through spring." }],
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
    sources: [{ region: re, months: w(7, 11), peak: w(9, 10), storage: w(12, 4) }],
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
    sources: [{ region: re, months: w(7, 10), peak: w(9, 10), storage: w(11, 6), note: "Tiny new potatoes in July. Main harvest in fall." }],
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
    sources: [{ region: re, months: w(8, 9), peak: w(8, 9), storage: w(10, 7), note: "Holland Marsh onions are cured and stored nearly year-round." }],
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
    sources: [{ region: re, months: w(8, 11), peak: w(10, 11), storage: w(12, 2) }],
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
    sources: [{ region: re, months: w(9, 10), peak: w(10, 10), storage: w(11, 8), note: "Grown in Norfolk County and cured for winter." }],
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
    sources: [{ region: re, months: w(9, 10), peak: w(10, 10), note: "Small sugar or pie pumpkins are the ones to cook with." }],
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
    sources: [{ region: re, months: w(8, 11), peak: w(9, 10), storage: w(12, 1), note: "Butternut, acorn, delicata, kabocha, spaghetti." }],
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
    sources: [{ region: re, months: w(9, 11), peak: w(10, 11), note: "Often sold on the stalk in fall. Sweeter after frost." }],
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
    sources: [{ region: re, months: w(8, 10), peak: w(10, 10), note: "Harvested in Muskoka bogs, peaking around Thanksgiving." }],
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
    sources: [{ region: re, months: w(6, 11), peak: w(9, 10), storage: w(12, 4), note: "Green, red, savoy, and napa for kimchi season." }],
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
    sources: [{ region: re, months: [...w(8, 11), ...w(4, 4)], peak: [...w(10, 11), ...w(4, 4)], storage: w(12, 3), note: "Overwintered, spring-dug parsnips in April are the sweetest of all." }],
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
    sources: [{ region: re, months: w(6, 10), peak: w(7, 8), note: "Green beans and yellow wax beans." }],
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
    sources: [{ region: re, months: w(5, 11), peak: w(5, 6) }],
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
    sources: [{ region: re, months: w(5, 10), peak: w(5, 6), note: "A cool-weather crop: best in spring, with a second crop in fall." }],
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
    sources: [{ region: re, months: w(8, 10), peak: w(8, 9), note: "Look for slim Asian and small Italian types at the market too." }],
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
    sources: [{ region: re, months: w(7, 10), peak: w(8, 9), note: "Much of it from the Holland Marsh, north of the city." }],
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
    sources: [{ region: re, months: w(7, 9), peak: w(8, 8) }],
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
    sources: [{ region: re, months: w(8, 9), peak: w(8, 8) }],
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
    sources: [{ region: re, months: w(8, 9), peak: w(8, 8), note: "Niagara orchards, alongside the peaches." }],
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
    sources: [{ region: re, months: w(6, 7), peak: w(6, 6), note: "Ripens around the same time as the first strawberries." }],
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
    sources: [{ region: re, months: w(7, 8), peak: w(7, 7) }],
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
    sources: [{ region: re, months: w(7, 8), peak: w(7, 7) }],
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
    sources: [{ region: re, months: w(6, 7), peak: w(6, 6), note: "Snapped off the garlic plants in June so the bulbs fatten." }],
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
    sources: [{ region: re, months: w(9, 11), peak: w(10, 11), storage: w(12, 8), note: 'Often sold waxed, and often labelled "turnip".' }],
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
    sources: [{ region: re, months: w(6, 11), peak: w(9, 10) }],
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
    sources: [{ region: re, months: w(7, 10), peak: w(9, 10) }],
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
    sources: [{ region: re, months: w(6, 11), peak: w(10, 11) }],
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
    sources: [{ region: "Ontario (Carolinian zone)", months: w(9, 10), peak: w(9, 10), note: "Late September to mid-October, from a handful of growers in southwestern Ontario." }],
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
    sources: [{ region: re, months: w(8, 10), peak: w(8, 9), note: "Late summer until frost." }],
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
    sources: [{ region: re, months: w(4, 5), peak: w(5, 5), note: "Wild-foraged in spring woods. Supply is never certain." }],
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
    sources: [{ region: re, months: w(7, 8), peak: w(7, 7), note: "Foraged from mid-July into early August." }],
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
    sources: [{ region: re, months: fa, note: "Ontario mushroom farms grow year-round. Wild chanterelles and morels appear seasonally." }],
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
    sources: [{ region: "Ontario (Leamington)", months: fa, peak: w(3, 10), note: "Leamington greenhouses. Best spring through fall." }],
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
    sources: [{ region: "Ontario (Leamington)", months: fa, peak: w(3, 11), note: "Field peppers join from July to October." }],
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
    sources: [{ region: "Ontario (Leamington)", months: fa, peak: w(3, 10) }],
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
      { region: "Italy (Puglia, Calabria)", months: w(8, 10), peak: w(9, 9), note: "Black Mission-type and green Dottato." },
      { region: "Turkey", months: w(8, 10), peak: w(9, 9), note: "Bursa black figs." }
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
      { region: "Spain (Persimon)", months: w(10, 1), peak: w(11, 12) },
      { region: "Italy (kaki)", months: w(10, 12), peak: w(11, 11) },
      { region: "Korea", months: w(10, 12), peak: w(11, 11) }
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
      { region: "California", months: w(10, 1), peak: w(10, 11) },
      { region: "Turkey", months: w(9, 12), peak: w(10, 11) }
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
    sources: [{ region: "Italy / Portugal", months: w(10, 12), peak: w(10, 11), note: "Look for Italian marroni." }],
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
    sources: [{ region: "Korea", months: w(9, 12), peak: w(10, 11), note: "Big Korean singo pears around Chuseok." }],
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
    sources: [{ region: "Spain / Morocco", months: w(11, 2), peak: w(12, 1) }],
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
    sources: [{ region: "China / Taiwan", months: w(11, 2), peak: w(12, 2), note: "Peaks around Lunar New Year." }],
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
    sources: [{ region: "Italy (Veneto)", months: w(11, 3), peak: w(12, 2), note: "Treviso Tardivo and Castelfranco are winter-only." }],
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
    sources: [{ region: "Italy", months: w(10, 4), peak: w(12, 2), note: "Ontario fennel is around in late summer." }],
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
    sources: [{ region: "Chile", months: w(12, 2), peak: w(12, 1), note: "Counter-season cherries, mostly December to February." }],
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
    sources: [{ region: "Italy", months: w(11, 4), peak: w(12, 2), note: "Italy is a top kiwi grower. New Zealand covers summer." }],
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
    sources: [{ region: "California", months: w(12, 3), peak: w(1, 2) }],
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
    sources: [{ region: "California", months: w(12, 4), peak: w(1, 3) }],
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
      { region: "Italy (Sicily: Tarocco, Moro)", months: w(1, 4), peak: w(2, 3), note: "Sicilian Tarocco are the prize." },
      { region: "California", months: w(12, 4), peak: w(2, 3) }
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
    sources: [{ region: "California", months: w(1, 4), peak: w(2, 3), note: "Dekopon mandarin with a topknot." }],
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
      { region: "Italy", months: w(2, 5), peak: w(3, 4), note: "Look for small purple Italian ones." },
      { region: "California", months: w(3, 5), peak: w(4, 4) }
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
    sources: [{ region: "Mexico", months: w(2, 8), peak: w(4, 6), note: "Also sold as honey or Champagne mangoes." }],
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
    sources: [{ region: "India", months: w(4, 6), peak: w(5, 5), note: "Usually sold by the box at South Asian grocers." }],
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
    sources: [{ region: "Italy / Mexico", months: w(4, 6), peak: w(5, 5), note: "Ontario favas show up at markets in July." }],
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
    sources: [{ region: "China / Vietnam / Mexico", months: w(5, 7), peak: w(6, 6) }],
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
      { region: "British Columbia", months: w(7, 8), peak: w(7, 7) },
      { region: "California", months: w(5, 7), peak: w(6, 6) }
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
    sources: [{ region: "Turkey", months: w(10, 12), peak: w(10, 11) }],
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
    sources: [{ region: "Italy (Sicily)", months: w(8, 11), peak: w(9, 10), note: 'The early "agostani" come in August. The prized late "bastardoni" follow in autumn.' }],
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
    sources: [{ region: "California", months: w(9, 10), peak: w(9, 10) }],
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
    sources: [{ region: "Spain (Granada coast)", months: w(9, 12), peak: w(11, 12) }],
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
    sources: [{ region: "Korea", months: w(6, 8), peak: w(6, 7), note: "Shops here also stock chamoe grown in California or Mexico." }],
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
    sources: [{ region: "California / Mediterranean", months: w(4, 6), peak: w(4, 5) }],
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
    sources: [{ region: "Thailand", months: w(4, 7), peak: w(5, 6), note: "Monthong is the main export variety. Frozen durian is sold the rest of the year." }],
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
    sources: [{ region: "Thailand", months: w(4, 9), peak: w(5, 7) }],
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
    sources: [{ region: "Thailand", months: w(5, 9), peak: w(6, 7) }],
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
    sources: [{ region: "Thailand (north)", months: w(6, 9), peak: w(7, 8) }],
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
    sources: [{ region: "California (Coachella Valley)", months: w(8, 9), peak: w(8, 8), note: "A four-to-six-week season, sold on the branch." }],
    blurb: "Fresh yellow dates: crunchy, sweet with a little astringency, ripening to soft amber.",
    pick: "Fully yellow and crunchy, or with a few turning brown for softer sweetness.",
    keep: "Fridge on the branch, or leave out to ripen soft.",
    where: ["specialty"]
  }
], Ym = [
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
], mx = [
  { area: "Annex", postal: "M5R" },
  { area: "Yonge & Eglinton", postal: "M4P" },
  { area: "North York", postal: "M2N" }
];
function gx(e) {
  const t = e.near.replace(/^near /, "");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${e.name} ${t} Toronto`)}`;
}
function rh(e, t) {
  return `https://flipp.com/en-ca/search/${encodeURIComponent(e)}?postal_code=${t}`;
}
const hd = Ym.filter((e) => e.favorite);
function yx(e) {
  return Ym.filter((t) => !t.favorite && t.tags.some((n) => e.includes(n)));
}
const xx = /\b(juices?|juicy drink|smoothies?|frozen|dried|canned|chips|crisps|cereal|granola|bars?|cookies?|muffins?|breads?|loaf|yogh?o?urts?|ice cream|jams?|jelly|preserves?|sauces?|soups?|salsa|ketchup|capsules?|tablets?|softgels?|vitamins?|supplements?|probiotics?|chewables?|powders?|extracts?|oils?|teas?|cleaners?|soaps?|shampoo|lotion|candles?|popcorn|seeds?|pie mix|purees?|pouch(es)?|cand(y|ies)|gumm(y|ies)|kombucha|drinks?|beverages?|wine|cider|vinegar|kefir|cheese|crackers?|pies?(?! pumpkin)|tarts?|cakes?|spread|dressing|dips?|hummus|baby food|flavou?r(ed)?|scented|urinary|bladder|d-mannose|trays?|platters?|ready to cook|glazed|eggnog|toast)\b|\d+\s*ml\b/i, Jm = {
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
}, kx = /chile|chilean/i;
function wx(e, t) {
  var r;
  const n = Jm[e];
  return !(!n || !n.re.test(t) || xx.test(t) || (r = n.not) != null && r.test(t) || e === "chileancherries" && !kx.test(t));
}
const vx = [...new Set(Object.values(Jm).flatMap((e) => e.find))], qm = "/api/toronto", sh = { lb: 1, g: 1 / 453.592, kg: 2.20462, oz: 1 / 16 };
function Sn(e) {
  if (e.price_unit === "lb") return { cents: e.price_cents, per: "lb" };
  if (e.size_value && e.size_unit && sh[e.size_unit]) {
    const t = e.size_value * sh[e.size_unit];
    return { cents: Math.round(e.price_cents / t), per: "lb" };
  }
  return e.price_unit === "ea" ? { cents: e.price_cents, per: "ea" } : null;
}
const fi = (e) => `$${(e / 100).toFixed(2)}`;
function Xm(e) {
  const t = fi(e.price_cents);
  return e.price_unit === "lb" ? `${t}/lb` : e.size_value && e.size_unit ? `${t} · ${e.size_value} ${e.size_unit}` : e.price_unit === "ea" ? `${t}/ea` : t;
}
const $x = () => {
  const e = /* @__PURE__ */ new Date();
  return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
}, pd = (e, t = $x()) => !!e.valid_to && e.valid_to >= t;
async function jx(e) {
  const t = new Date(Date.now() - 3456e7).toISOString().slice(0, 10), n = hd.map((l) => l.tracker).filter((l) => !!l), r = `${qm}/api/flyer-prices?stores=${encodeURIComponent(n.join(","))}&match=${encodeURIComponent(vx.join(","))}&since=${t}`, s = await fetch(r, { signal: e });
  if (!s.ok) throw new Error(`tracker answered ${s.status}`);
  const { rows: a } = await s.json(), o = /* @__PURE__ */ new Map();
  for (const l of lr) {
    const c = a.filter((u) => wx(l.id, `${u.brand ?? ""} ${u.name}`));
    c.length && o.set(l.id, c);
  }
  return o;
}
async function e1(e) {
  const t = await fetch(`${qm}/api/ttc-alerts`, { signal: e });
  if (!t.ok) throw new Error(`tracker answered ${t.status}`);
  return await t.json();
}
const On = (e) => e.header.replace(/^[^:]{1,40}:\s*/, ""), _ = (e, t, n) => ({ name: e, x: t, y: n }), wn = [
  {
    id: "1",
    name: "Yonge-University",
    colour: "#f8c300",
    ink: "#2e2618",
    trains: 1,
    stations: [
      _("Vaughan Metropolitan Centre", -7.6, 17.2),
      _("Highway 407", -7.2, 16.2),
      _("Pioneer Village", -6.8, 15.2),
      _("York University", -6.4, 14.2),
      _("Finch West", -6, 13),
      _("Downsview Park", -5.4, 12),
      _("Sheppard West", -5, 11),
      _("Wilson", -4.6, 10),
      _("Yorkdale", -4.2, 9),
      _("Lawrence West", -3.8, 8),
      _("Glencairn", -3.4, 7),
      _("Cedarvale", -3, 6),
      _("St Clair West", -2.6, 4),
      _("Dupont", -2.3, 2),
      _("Spadina", -2, 0),
      _("St George", -1, 0),
      _("Museum", -1, -1),
      _("Queen's Park", -1, -2),
      _("St Patrick", -1, -3),
      _("Osgoode", -1, -4),
      _("St Andrew", -1, -5),
      _("Union", 0, -6),
      _("King", 1, -5),
      _("Queen", 1, -4),
      _("TMU", 1, -3),
      _("College", 1, -2),
      _("Wellesley", 1, -1),
      _("Bloor-Yonge", 1, 0),
      _("Rosedale", 1, 1.5),
      _("Summerhill", 1, 2.8),
      _("St Clair", 1, 4),
      _("Davisville", 1, 5),
      _("Eglinton", 1, 6),
      _("Lawrence", 1, 7.6),
      _("York Mills", 1, 8.8),
      _("Sheppard-Yonge", 1, 10),
      _("North York Centre", 1, 11),
      _("Finch", 1, 12)
    ]
  },
  {
    id: "2",
    name: "Bloor-Danforth",
    colour: "#00923f",
    ink: "#ffffff",
    trains: 1,
    stations: [
      _("Kipling", -16, 0),
      _("Islington", -15, 0),
      _("Royal York", -14, 0),
      _("Old Mill", -13, 0),
      _("Jane", -12, 0),
      _("Runnymede", -11, 0),
      _("High Park", -10, 0),
      _("Keele", -9, 0),
      _("Dundas West", -8, 0),
      _("Lansdowne", -7, 0),
      _("Dufferin", -6, 0),
      _("Ossington", -5, 0),
      _("Christie", -4, 0),
      _("Bathurst", -3, 0),
      _("Spadina", -2, 0),
      _("St George", -1, 0),
      _("Bay", 0, 0),
      _("Bloor-Yonge", 1, 0),
      _("Sherbourne", 2, 0),
      _("Castle Frank", 3, 0),
      _("Broadview", 4.2, 0),
      _("Chester", 5.2, 0),
      _("Pape", 6.2, 0),
      _("Donlands", 7.2, 0),
      _("Greenwood", 8.2, 0),
      _("Coxwell", 9.2, 0),
      _("Woodbine", 10.2, 0),
      _("Main Street", 11.2, 0),
      _("Victoria Park", 12.2, 0.3),
      _("Warden", 13.2, 0.8),
      _("Kennedy", 14, 1.6)
    ]
  },
  {
    id: "4",
    name: "Sheppard",
    colour: "#a21a68",
    ink: "#ffffff",
    trains: 1,
    stations: [_("Sheppard-Yonge", 1, 10), _("Bayview", 2.5, 10), _("Bessarion", 3.6, 10), _("Leslie", 4.6, 10), _("Don Mills", 6, 10)]
  },
  {
    id: "5",
    name: "Eglinton",
    colour: "#f37021",
    ink: "#ffffff",
    trains: 1,
    stations: [
      _("Mount Dennis", -9, 6.6),
      _("Keelesdale", -8, 6.4),
      _("Caledonia", -7, 6.2),
      _("Fairbank", -5.7, 6),
      _("Oakwood", -4.4, 6),
      _("Cedarvale", -3, 6),
      _("Forest Hill", -2, 6),
      _("Chaplin", -1, 6),
      _("Avenue", 0, 6),
      _("Eglinton", 1, 6),
      _("Mount Pleasant", 2, 6),
      _("Leaside", 3, 6),
      _("Laird", 4, 6),
      _("Sunnybrook Park", 5, 6),
      _("Don Valley", 6, 6),
      _("Aga Khan Park & Museum", 7, 6),
      _("Wynford", 8, 6),
      _("Sloane", 9, 5.6),
      _("O'Connor", 10, 5.2),
      _("Pharmacy", 11, 4.8),
      _("Hakimi Lebovic", 12, 4.4),
      _("Golden Mile", 12.8, 4),
      _("Birchmount", 13.4, 3.3),
      _("Ionview", 13.8, 2.4),
      _("Kennedy", 14, 1.6)
    ]
  },
  {
    id: "6",
    name: "Finch West",
    colour: "#969594",
    ink: "#ffffff",
    trains: 1,
    stations: [
      _("Humber College", -19.6, 14),
      _("Westmore", -18.8, 13.4),
      _("Martin Grove", -18, 13),
      _("Albion", -17.2, 13),
      _("Stevenson", -16.4, 13),
      _("Mount Olive", -15.6, 13),
      _("Rowntree Mills", -14.8, 13),
      _("Pearldale", -14, 13),
      _("Duncanwoods", -13.2, 13),
      _("Milvan-Rumike", -12.4, 13),
      _("Emery", -11.6, 13),
      _("Signet-Arrow", -10.8, 13),
      _("Norfinch-Oakdale", -10, 13),
      _("Jane and Finch", -9.2, 13),
      _("Driftwood", -8.4, 13),
      _("Tobermory", -7.6, 13),
      _("Sentinel", -6.8, 13),
      _("Finch West", -6, 13)
    ]
  }
], bx = {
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
function So(e) {
  const t = e.toLowerCase().replace(/[.'’]/g, "").replace(/ stations?$/, "").replace(/\s+/g, " ").trim();
  return bx[t] ?? t;
}
function ih(e, t) {
  if (!t) return -1;
  const n = So(t);
  return e.stations.findIndex((r) => So(r.name) === n);
}
function Sx() {
  const e = /* @__PURE__ */ new Map();
  for (const t of wn)
    for (const n of t.stations) {
      const r = e.get(n.name);
      r ? r.lines.push(t.id) : e.set(n.name, { ...n, lines: [t.id] });
    }
  return [...e.values()];
}
const Mx = /move slower than usual/i, Cx = /* @__PURE__ */ new Set(["Subway", "LRT", "Light Rail"]), Lx = (e, t) => (!e.start || Date.parse(e.start) <= t + 6e4) && (!e.end || Date.parse(e.end) > t), Ex = /\bno (?:subway |train |lrt )?service\b/i, Nx = /\bnightly\b|\bevery night\b|\beach night\b/i, Tx = /\bthis weekend\b|\bSaturday and Sunday\b|\ball weekend\b/i, Ax = /\b(?:starting|beginning|from)\s+(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*([ap])\.?\s?m\b/i;
function Fx(e) {
  if (e.effect === "NO_SERVICE" || !Ex.test(e.header)) return null;
  if (Nx.test(e.header)) {
    const t = Ax.exec(e.header);
    if (!t) return null;
    const n = Number(t[1]) % 12 + (t[3].toLowerCase() === "p" ? 12 : 0), r = Number(t[2] ?? 0);
    return { nightly: { from: n * 60 + r, text: `${t[1]}:${t[2] ?? "00"} ${t[3].toLowerCase()}.m.` } };
  }
  return Tx.test(e.header) ? { weekend: !0 } : null;
}
function Ix(e) {
  const t = new Intl.DateTimeFormat("en-CA", { hour: "numeric", minute: "numeric", weekday: "short", hourCycle: "h23", timeZone: "America/Toronto" }).formatToParts(new Date(e)), n = (s) => {
    var a;
    return ((a = t.find((o) => o.type === s)) == null ? void 0 : a.value) ?? "";
  }, r = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(n("weekday").slice(0, 3));
  return { min: Number(n("hour")) * 60 + Number(n("minute")), dow: r };
}
function zx(e, t) {
  const { min: n, dow: r } = Ix(t);
  if ("weekend" in e)
    return { closed: r === 6 || r === 0 || r === 1 && n < 120, soon: "Closed this weekend" };
  const s = (r === 0 ? 8 : 6) * 60, { from: a, text: o } = e.nightly;
  return { closed: a > s ? n >= a || n < s : n >= a && n < s, soon: `Closes ${o} tonight` };
}
function Rx(e) {
  return e.effect === "NO_EFFECT" ? "clear" : Mx.test(e.header) ? "slow" : e.effect === "NO_SERVICE" ? "closed" : e.effect === "REDUCED_SERVICE" || e.effect === "MODIFIED_SERVICE" ? "notice" : "delay";
}
const _x = (e) => Cx.has(e.type ?? "") || /^Line [1-6]\b/i.test(e.header);
function t1(e, t = Date.now()) {
  const n = e.alerts.filter((c) => Lx(c, t)), r = [], s = {};
  for (const c of n) {
    if (c.kind !== "route" || !_x(c)) continue;
    const u = Fx(c), f = u ? zx(u, t) : null;
    for (const h of wn) {
      if (!c.routes.includes(h.id)) continue;
      const d = h.stations.length - 1;
      let y = ih(h, c.stopStart ?? c.stopEnd), g = ih(h, c.stopEnd ?? c.stopStart);
      !c.stopStart && !c.stopEnd && (y = 0, g = d), (y < 0 || g < 0) && (y = 0, g = d);
      const x = f != null && f.closed ? "closed" : Rx(c);
      f && !f.closed && (s[h.id] = f.soon), r.push({ line: h.id, from: Math.min(y, g), to: Math.max(y, g), kind: x, alert: c });
    }
  }
  const a = new Map(wn.flatMap((c) => c.stations).map((c) => [So(c.name), c.name])), o = [];
  for (const c of n) {
    if (c.kind !== "access") continue;
    const u = a.get(So(c.header.split(":")[0]));
    u && o.push({ station: u, what: c.type ?? "", alert: c });
  }
  const l = {};
  for (const c of wn) {
    const u = r.filter((h) => h.line === c.id), f = (h) => h.from === 0 && h.to === c.stations.length - 1;
    l[c.id] = u.some((h) => h.kind === "closed" && f(h)) ? "closed" : u.some((h) => h.kind === "closed") ? "part" : u.some((h) => h.kind === "delay") ? "delay" : u.some((h) => h.kind === "slow") ? "slow" : "normal";
  }
  return { stretches: r, outages: o, state: l, soon: s };
}
var Es = {};
/**
 * @license React
 * react-dom-server-legacy.browser.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var n1 = z;
function he(e) {
  for (var t = "https://reactjs.org/docs/error-decoder.html?invariant=" + e, n = 1; n < arguments.length; n++) t += "&args[]=" + encodeURIComponent(arguments[n]);
  return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
}
var wt = Object.prototype.hasOwnProperty, Dx = /^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/, ah = {}, oh = {};
function r1(e) {
  return wt.call(oh, e) ? !0 : wt.call(ah, e) ? !1 : Dx.test(e) ? oh[e] = !0 : (ah[e] = !0, !1);
}
function gt(e, t, n, r, s, a, o) {
  this.acceptsBooleans = t === 2 || t === 3 || t === 4, this.attributeName = r, this.attributeNamespace = s, this.mustUseProperty = n, this.propertyName = e, this.type = t, this.sanitizeURL = a, this.removeEmptyString = o;
}
var nt = {};
"children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(e) {
  nt[e] = new gt(e, 0, !1, e, null, !1, !1);
});
[["acceptCharset", "accept-charset"], ["className", "class"], ["htmlFor", "for"], ["httpEquiv", "http-equiv"]].forEach(function(e) {
  var t = e[0];
  nt[t] = new gt(t, 1, !1, e[1], null, !1, !1);
});
["contentEditable", "draggable", "spellCheck", "value"].forEach(function(e) {
  nt[e] = new gt(e, 2, !1, e.toLowerCase(), null, !1, !1);
});
["autoReverse", "externalResourcesRequired", "focusable", "preserveAlpha"].forEach(function(e) {
  nt[e] = new gt(e, 2, !1, e, null, !1, !1);
});
"allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(e) {
  nt[e] = new gt(e, 3, !1, e.toLowerCase(), null, !1, !1);
});
["checked", "multiple", "muted", "selected"].forEach(function(e) {
  nt[e] = new gt(e, 3, !0, e, null, !1, !1);
});
["capture", "download"].forEach(function(e) {
  nt[e] = new gt(e, 4, !1, e, null, !1, !1);
});
["cols", "rows", "size", "span"].forEach(function(e) {
  nt[e] = new gt(e, 6, !1, e, null, !1, !1);
});
["rowSpan", "start"].forEach(function(e) {
  nt[e] = new gt(e, 5, !1, e.toLowerCase(), null, !1, !1);
});
var md = /[\-:]([a-z])/g;
function gd(e) {
  return e[1].toUpperCase();
}
"accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(e) {
  var t = e.replace(
    md,
    gd
  );
  nt[t] = new gt(t, 1, !1, e, null, !1, !1);
});
"xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(e) {
  var t = e.replace(md, gd);
  nt[t] = new gt(t, 1, !1, e, "http://www.w3.org/1999/xlink", !1, !1);
});
["xml:base", "xml:lang", "xml:space"].forEach(function(e) {
  var t = e.replace(md, gd);
  nt[t] = new gt(t, 1, !1, e, "http://www.w3.org/XML/1998/namespace", !1, !1);
});
["tabIndex", "crossOrigin"].forEach(function(e) {
  nt[e] = new gt(e, 1, !1, e.toLowerCase(), null, !1, !1);
});
nt.xlinkHref = new gt("xlinkHref", 1, !1, "xlink:href", "http://www.w3.org/1999/xlink", !0, !1);
["src", "href", "action", "formAction"].forEach(function(e) {
  nt[e] = new gt(e, 1, !1, e.toLowerCase(), null, !0, !0);
});
var Pa = {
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
}, Px = ["Webkit", "ms", "Moz", "O"];
Object.keys(Pa).forEach(function(e) {
  Px.forEach(function(t) {
    t = t + e.charAt(0).toUpperCase() + e.substring(1), Pa[t] = Pa[e];
  });
});
var Ox = /["'&<>]/;
function ft(e) {
  if (typeof e == "boolean" || typeof e == "number") return "" + e;
  e = "" + e;
  var t = Ox.exec(e);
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
var Bx = /([A-Z])/g, Wx = /^ms-/, eu = Array.isArray;
function $n(e, t) {
  return { insertionMode: e, selectedValue: t };
}
function Kx(e, t, n) {
  switch (t) {
    case "select":
      return $n(1, n.value != null ? n.value : n.defaultValue);
    case "svg":
      return $n(2, null);
    case "math":
      return $n(3, null);
    case "foreignObject":
      return $n(1, null);
    case "table":
      return $n(4, null);
    case "thead":
    case "tbody":
    case "tfoot":
      return $n(5, null);
    case "colgroup":
      return $n(7, null);
    case "tr":
      return $n(6, null);
  }
  return 4 <= e.insertionMode || e.insertionMode === 0 ? $n(1, null) : e;
}
var lh = /* @__PURE__ */ new Map();
function s1(e, t, n) {
  if (typeof n != "object") throw Error(he(62));
  t = !0;
  for (var r in n) if (wt.call(n, r)) {
    var s = n[r];
    if (s != null && typeof s != "boolean" && s !== "") {
      if (r.indexOf("--") === 0) {
        var a = ft(r);
        s = ft(("" + s).trim());
      } else {
        a = r;
        var o = lh.get(a);
        o !== void 0 || (o = ft(a.replace(Bx, "-$1").toLowerCase().replace(Wx, "-ms-")), lh.set(a, o)), a = o, s = typeof s == "number" ? s === 0 || wt.call(Pa, r) ? "" + s : s + "px" : ft(("" + s).trim());
      }
      t ? (t = !1, e.push(' style="', a, ":", s)) : e.push(";", a, ":", s);
    }
  }
  t || e.push('"');
}
function Nt(e, t, n, r) {
  switch (n) {
    case "style":
      s1(e, t, r);
      return;
    case "defaultValue":
    case "defaultChecked":
    case "innerHTML":
    case "suppressContentEditableWarning":
    case "suppressHydrationWarning":
      return;
  }
  if (!(2 < n.length) || n[0] !== "o" && n[0] !== "O" || n[1] !== "n" && n[1] !== "N") {
    if (t = nt.hasOwnProperty(n) ? nt[n] : null, t !== null) {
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
          r === !0 ? e.push(" ", n, '=""') : r !== !1 && e.push(" ", n, '="', ft(r), '"');
          break;
        case 5:
          isNaN(r) || e.push(" ", n, '="', ft(r), '"');
          break;
        case 6:
          !isNaN(r) && 1 <= r && e.push(" ", n, '="', ft(r), '"');
          break;
        default:
          t.sanitizeURL && (r = "" + r), e.push(" ", n, '="', ft(r), '"');
      }
    } else if (r1(n)) {
      switch (typeof r) {
        case "function":
        case "symbol":
          return;
        case "boolean":
          if (t = n.toLowerCase().slice(0, 5), t !== "data-" && t !== "aria-") return;
      }
      e.push(" ", n, '="', ft(r), '"');
    }
  }
}
function Oa(e, t, n) {
  if (t != null) {
    if (n != null) throw Error(he(60));
    if (typeof t != "object" || !("__html" in t)) throw Error(he(61));
    t = t.__html, t != null && e.push("" + t);
  }
}
function Hx(e) {
  var t = "";
  return n1.Children.forEach(e, function(n) {
    n != null && (t += n);
  }), t;
}
function Kl(e, t, n, r) {
  e.push(un(n));
  var s = n = null, a;
  for (a in t) if (wt.call(t, a)) {
    var o = t[a];
    if (o != null) switch (a) {
      case "children":
        n = o;
        break;
      case "dangerouslySetInnerHTML":
        s = o;
        break;
      default:
        Nt(e, r, a, o);
    }
  }
  return e.push(">"), Oa(e, s, n), typeof n == "string" ? (e.push(ft(n)), null) : n;
}
var Ux = /^[a-zA-Z][a-zA-Z:_\.\-\d]*$/, ch = /* @__PURE__ */ new Map();
function un(e) {
  var t = ch.get(e);
  if (t === void 0) {
    if (!Ux.test(e)) throw Error(he(65, e));
    t = "<" + e, ch.set(e, t);
  }
  return t;
}
function Gx(e, t, n, r, s) {
  switch (t) {
    case "select":
      e.push(un("select"));
      var a = null, o = null;
      for (f in n) if (wt.call(n, f)) {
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
            Nt(e, r, f, l);
        }
      }
      return e.push(">"), Oa(e, o, a), a;
    case "option":
      o = s.selectedValue, e.push(un("option"));
      var c = l = null, u = null, f = null;
      for (a in n) if (wt.call(n, a)) {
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
            Nt(e, r, a, h);
        }
      }
      if (o != null) if (n = c !== null ? "" + c : Hx(l), eu(o)) {
        for (r = 0; r < o.length; r++)
          if ("" + o[r] === n) {
            e.push(' selected=""');
            break;
          }
      } else "" + o === n && e.push(' selected=""');
      else u && e.push(' selected=""');
      return e.push(">"), Oa(e, f, l), l;
    case "textarea":
      e.push(un("textarea")), f = o = a = null;
      for (l in n) if (wt.call(n, l) && (c = n[l], c != null)) switch (l) {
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
          throw Error(he(91));
        default:
          Nt(
            e,
            r,
            l,
            c
          );
      }
      if (a === null && o !== null && (a = o), e.push(">"), f != null) {
        if (a != null) throw Error(he(92));
        if (eu(f) && 1 < f.length) throw Error(he(93));
        a = "" + f;
      }
      return typeof a == "string" && a[0] === `
` && e.push(`
`), a !== null && e.push(ft("" + a)), null;
    case "input":
      e.push(un("input")), c = f = l = a = null;
      for (o in n) if (wt.call(n, o) && (u = n[o], u != null)) switch (o) {
        case "children":
        case "dangerouslySetInnerHTML":
          throw Error(he(399, "input"));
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
          Nt(e, r, o, u);
      }
      return f !== null ? Nt(e, r, "checked", f) : c !== null && Nt(e, r, "checked", c), a !== null ? Nt(e, r, "value", a) : l !== null && Nt(e, r, "value", l), e.push("/>"), null;
    case "menuitem":
      e.push(un("menuitem"));
      for (var d in n) if (wt.call(n, d) && (a = n[d], a != null)) switch (d) {
        case "children":
        case "dangerouslySetInnerHTML":
          throw Error(he(400));
        default:
          Nt(e, r, d, a);
      }
      return e.push(">"), null;
    case "title":
      e.push(un("title")), a = null;
      for (h in n) if (wt.call(n, h) && (o = n[h], o != null)) switch (h) {
        case "children":
          a = o;
          break;
        case "dangerouslySetInnerHTML":
          throw Error(he(434));
        default:
          Nt(e, r, h, o);
      }
      return e.push(">"), a;
    case "listing":
    case "pre":
      e.push(un(t)), o = a = null;
      for (c in n) if (wt.call(n, c) && (l = n[c], l != null)) switch (c) {
        case "children":
          a = l;
          break;
        case "dangerouslySetInnerHTML":
          o = l;
          break;
        default:
          Nt(e, r, c, l);
      }
      if (e.push(">"), o != null) {
        if (a != null) throw Error(he(60));
        if (typeof o != "object" || !("__html" in o)) throw Error(he(61));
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
      e.push(un(t));
      for (var y in n) if (wt.call(n, y) && (a = n[y], a != null)) switch (y) {
        case "children":
        case "dangerouslySetInnerHTML":
          throw Error(he(399, t));
        default:
          Nt(e, r, y, a);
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
      return Kl(
        e,
        n,
        t,
        r
      );
    case "html":
      return s.insertionMode === 0 && e.push("<!DOCTYPE html>"), Kl(e, n, t, r);
    default:
      if (t.indexOf("-") === -1 && typeof n.is != "string") return Kl(e, n, t, r);
      e.push(un(t)), o = a = null;
      for (u in n) if (wt.call(n, u) && (l = n[u], l != null)) switch (u) {
        case "children":
          a = l;
          break;
        case "dangerouslySetInnerHTML":
          o = l;
          break;
        case "style":
          s1(e, r, l);
          break;
        case "suppressContentEditableWarning":
        case "suppressHydrationWarning":
          break;
        default:
          r1(u) && typeof l != "function" && typeof l != "symbol" && e.push(" ", u, '="', ft(l), '"');
      }
      return e.push(">"), Oa(e, o, a), a;
  }
}
function uh(e, t, n) {
  if (e.push('<!--$?--><template id="'), n === null) throw Error(he(395));
  return e.push(n), e.push('"></template>');
}
function Zx(e, t, n, r) {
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
      throw Error(he(397));
  }
}
function Vx(e, t) {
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
      throw Error(he(397));
  }
}
var Qx = /[<\u2028\u2029]/g;
function Hl(e) {
  return JSON.stringify(e).replace(Qx, function(t) {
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
function Yx(e, t) {
  return t = t === void 0 ? "" : t, { bootstrapChunks: [], startInlineScript: "<script>", placeholderPrefix: t + "P:", segmentPrefix: t + "S:", boundaryPrefix: t + "B:", idPrefix: t, nextSuspenseID: 0, sentCompleteSegmentFunction: !1, sentCompleteBoundaryFunction: !1, sentClientRenderFunction: !1, generateStaticMarkup: e };
}
function dh(e, t, n, r) {
  return n.generateStaticMarkup ? (e.push(ft(t)), !1) : (t === "" ? e = r : (r && e.push("<!-- -->"), e.push(ft(t)), e = !0), e);
}
var hi = Object.assign, Jx = Symbol.for("react.element"), i1 = Symbol.for("react.portal"), a1 = Symbol.for("react.fragment"), o1 = Symbol.for("react.strict_mode"), l1 = Symbol.for("react.profiler"), c1 = Symbol.for("react.provider"), u1 = Symbol.for("react.context"), d1 = Symbol.for("react.forward_ref"), f1 = Symbol.for("react.suspense"), h1 = Symbol.for("react.suspense_list"), p1 = Symbol.for("react.memo"), yd = Symbol.for("react.lazy"), qx = Symbol.for("react.scope"), Xx = Symbol.for("react.debug_trace_mode"), ek = Symbol.for("react.legacy_hidden"), tk = Symbol.for("react.default_value"), fh = Symbol.iterator;
function tu(e) {
  if (e == null) return null;
  if (typeof e == "function") return e.displayName || e.name || null;
  if (typeof e == "string") return e;
  switch (e) {
    case a1:
      return "Fragment";
    case i1:
      return "Portal";
    case l1:
      return "Profiler";
    case o1:
      return "StrictMode";
    case f1:
      return "Suspense";
    case h1:
      return "SuspenseList";
  }
  if (typeof e == "object") switch (e.$$typeof) {
    case u1:
      return (e.displayName || "Context") + ".Consumer";
    case c1:
      return (e._context.displayName || "Context") + ".Provider";
    case d1:
      var t = e.render;
      return e = e.displayName, e || (e = t.displayName || t.name || "", e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef"), e;
    case p1:
      return t = e.displayName || null, t !== null ? t : tu(e.type) || "Memo";
    case yd:
      t = e._payload, e = e._init;
      try {
        return tu(e(t));
      } catch {
      }
  }
  return null;
}
var m1 = {};
function hh(e, t) {
  if (e = e.contextTypes, !e) return m1;
  var n = {}, r;
  for (r in e) n[r] = t[r];
  return n;
}
var Er = null;
function al(e, t) {
  if (e !== t) {
    e.context._currentValue2 = e.parentValue, e = e.parent;
    var n = t.parent;
    if (e === null) {
      if (n !== null) throw Error(he(401));
    } else {
      if (n === null) throw Error(he(401));
      al(e, n);
    }
    t.context._currentValue2 = t.value;
  }
}
function g1(e) {
  e.context._currentValue2 = e.parentValue, e = e.parent, e !== null && g1(e);
}
function y1(e) {
  var t = e.parent;
  t !== null && y1(t), e.context._currentValue2 = e.value;
}
function x1(e, t) {
  if (e.context._currentValue2 = e.parentValue, e = e.parent, e === null) throw Error(he(402));
  e.depth === t.depth ? al(e, t) : x1(e, t);
}
function k1(e, t) {
  var n = t.parent;
  if (n === null) throw Error(he(402));
  e.depth === n.depth ? al(e, n) : k1(e, n), t.context._currentValue2 = t.value;
}
function Mo(e) {
  var t = Er;
  t !== e && (t === null ? y1(e) : e === null ? g1(t) : t.depth === e.depth ? al(t, e) : t.depth > e.depth ? x1(t, e) : k1(t, e), Er = e);
}
var ph = { isMounted: function() {
  return !1;
}, enqueueSetState: function(e, t) {
  e = e._reactInternals, e.queue !== null && e.queue.push(t);
}, enqueueReplaceState: function(e, t) {
  e = e._reactInternals, e.replace = !0, e.queue = [t];
}, enqueueForceUpdate: function() {
} };
function mh(e, t, n, r) {
  var s = e.state !== void 0 ? e.state : null;
  e.updater = ph, e.props = n, e.state = s;
  var a = { queue: [], replace: !1 };
  e._reactInternals = a;
  var o = t.contextType;
  if (e.context = typeof o == "object" && o !== null ? o._currentValue2 : r, o = t.getDerivedStateFromProps, typeof o == "function" && (o = o(n, s), s = o == null ? s : hi({}, s, o), e.state = s), typeof t.getDerivedStateFromProps != "function" && typeof e.getSnapshotBeforeUpdate != "function" && (typeof e.UNSAFE_componentWillMount == "function" || typeof e.componentWillMount == "function")) if (t = e.state, typeof e.componentWillMount == "function" && e.componentWillMount(), typeof e.UNSAFE_componentWillMount == "function" && e.UNSAFE_componentWillMount(), t !== e.state && ph.enqueueReplaceState(e, e.state, null), a.queue !== null && 0 < a.queue.length) if (t = a.queue, o = a.replace, a.queue = null, a.replace = !1, o && t.length === 1) e.state = t[0];
  else {
    for (a = o ? t[0] : e.state, s = !0, o = o ? 1 : 0; o < t.length; o++) {
      var l = t[o];
      l = typeof l == "function" ? l.call(e, a, n, r) : l, l != null && (s ? (s = !1, a = hi({}, a, l)) : hi(a, l));
    }
    e.state = a;
  }
  else a.queue = null;
}
var nk = { id: 1, overflow: "" };
function nu(e, t, n) {
  var r = e.id;
  e = e.overflow;
  var s = 32 - Ba(r) - 1;
  r &= ~(1 << s), n += 1;
  var a = 32 - Ba(t) + s;
  if (30 < a) {
    var o = s - s % 5;
    return a = (r & (1 << o) - 1).toString(32), r >>= o, s -= o, { id: 1 << 32 - Ba(t) + s | n << s | r, overflow: a + e };
  }
  return { id: 1 << a | n << s | r, overflow: e };
}
var Ba = Math.clz32 ? Math.clz32 : ik, rk = Math.log, sk = Math.LN2;
function ik(e) {
  return e >>>= 0, e === 0 ? 32 : 31 - (rk(e) / sk | 0) | 0;
}
function ak(e, t) {
  return e === t && (e !== 0 || 1 / e === 1 / t) || e !== e && t !== t;
}
var ok = typeof Object.is == "function" ? Object.is : ak, Fn = null, xd = null, Wa = null, Me = null, qs = !1, Co = !1, Fi = 0, qn = null, ol = 0;
function wr() {
  if (Fn === null) throw Error(he(321));
  return Fn;
}
function gh() {
  if (0 < ol) throw Error(he(312));
  return { memoizedState: null, queue: null, next: null };
}
function kd() {
  return Me === null ? Wa === null ? (qs = !1, Wa = Me = gh()) : (qs = !0, Me = Wa) : Me.next === null ? (qs = !1, Me = Me.next = gh()) : (qs = !0, Me = Me.next), Me;
}
function wd() {
  xd = Fn = null, Co = !1, Wa = null, ol = 0, Me = qn = null;
}
function w1(e, t) {
  return typeof t == "function" ? t(e) : t;
}
function yh(e, t, n) {
  if (Fn = wr(), Me = kd(), qs) {
    var r = Me.queue;
    if (t = r.dispatch, qn !== null && (n = qn.get(r), n !== void 0)) {
      qn.delete(r), r = Me.memoizedState;
      do
        r = e(r, n.action), n = n.next;
      while (n !== null);
      return Me.memoizedState = r, [r, t];
    }
    return [Me.memoizedState, t];
  }
  return e = e === w1 ? typeof t == "function" ? t() : t : n !== void 0 ? n(t) : t, Me.memoizedState = e, e = Me.queue = { last: null, dispatch: null }, e = e.dispatch = lk.bind(null, Fn, e), [Me.memoizedState, e];
}
function xh(e, t) {
  if (Fn = wr(), Me = kd(), t = t === void 0 ? null : t, Me !== null) {
    var n = Me.memoizedState;
    if (n !== null && t !== null) {
      var r = n[1];
      e: if (r === null) r = !1;
      else {
        for (var s = 0; s < r.length && s < t.length; s++) if (!ok(t[s], r[s])) {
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
function lk(e, t, n) {
  if (25 <= ol) throw Error(he(301));
  if (e === Fn) if (Co = !0, e = { action: n, next: null }, qn === null && (qn = /* @__PURE__ */ new Map()), n = qn.get(t), n === void 0) qn.set(t, e);
  else {
    for (t = n; t.next !== null; ) t = t.next;
    t.next = e;
  }
}
function ck() {
  throw Error(he(394));
}
function ha() {
}
var kh = { readContext: function(e) {
  return e._currentValue2;
}, useContext: function(e) {
  return wr(), e._currentValue2;
}, useMemo: xh, useReducer: yh, useRef: function(e) {
  Fn = wr(), Me = kd();
  var t = Me.memoizedState;
  return t === null ? (e = { current: e }, Me.memoizedState = e) : t;
}, useState: function(e) {
  return yh(w1, e);
}, useInsertionEffect: ha, useLayoutEffect: function() {
}, useCallback: function(e, t) {
  return xh(function() {
    return e;
  }, t);
}, useImperativeHandle: ha, useEffect: ha, useDebugValue: ha, useDeferredValue: function(e) {
  return wr(), e;
}, useTransition: function() {
  return wr(), [
    !1,
    ck
  ];
}, useId: function() {
  var e = xd.treeContext, t = e.overflow;
  e = e.id, e = (e & ~(1 << 32 - Ba(e) - 1)).toString(32) + t;
  var n = Ka;
  if (n === null) throw Error(he(404));
  return t = Fi++, e = ":" + n.idPrefix + "R" + e, 0 < t && (e += "H" + t.toString(32)), e + ":";
}, useMutableSource: function(e, t) {
  return wr(), t(e._source);
}, useSyncExternalStore: function(e, t, n) {
  if (n === void 0) throw Error(he(407));
  return n();
} }, Ka = null, Ul = n1.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentDispatcher;
function uk(e) {
  return console.error(e), null;
}
function Xs() {
}
function dk(e, t, n, r, s, a, o, l, c) {
  var u = [], f = /* @__PURE__ */ new Set();
  return t = { destination: null, responseState: t, progressiveChunkSize: r === void 0 ? 12800 : r, status: 0, fatalError: null, nextSegmentId: 0, allPendingTasks: 0, pendingRootTasks: 0, completedRootSegment: null, abortableTasks: f, pingedTasks: u, clientRenderedBoundaries: [], completedBoundaries: [], partialBoundaries: [], onError: s === void 0 ? uk : s, onAllReady: Xs, onShellReady: o === void 0 ? Xs : o, onShellError: Xs, onFatalError: Xs }, n = Lo(t, 0, null, n, !1, !1), n.parentFlushed = !0, e = vd(t, e, null, n, f, m1, null, nk), u.push(e), t;
}
function vd(e, t, n, r, s, a, o, l) {
  e.allPendingTasks++, n === null ? e.pendingRootTasks++ : n.pendingTasks++;
  var c = { node: t, ping: function() {
    var u = e.pingedTasks;
    u.push(c), u.length === 1 && j1(e);
  }, blockedBoundary: n, blockedSegment: r, abortSet: s, legacyContext: a, context: o, treeContext: l };
  return s.add(c), c;
}
function Lo(e, t, n, r, s, a) {
  return { status: 0, id: -1, index: t, parentFlushed: !1, chunks: [], children: [], formatContext: r, boundary: n, lastPushedText: s, textEmbedded: a };
}
function Ii(e, t) {
  if (e = e.onError(t), e != null && typeof e != "string") throw Error('onError returned something with a type other than "string". onError should return a string and may return null or undefined but must not return anything else. It received something of type "' + typeof e + '" instead');
  return e;
}
function Eo(e, t) {
  var n = e.onShellError;
  n(t), n = e.onFatalError, n(t), e.destination !== null ? (e.status = 2, e.destination.destroy(t)) : (e.status = 1, e.fatalError = t);
}
function wh(e, t, n, r, s) {
  for (Fn = {}, xd = t, Fi = 0, e = n(r, s); Co; ) Co = !1, Fi = 0, ol += 1, Me = null, e = n(r, s);
  return wd(), e;
}
function vh(e, t, n, r) {
  var s = n.render(), a = r.childContextTypes;
  if (a != null) {
    var o = t.legacyContext;
    if (typeof n.getChildContext != "function") r = o;
    else {
      n = n.getChildContext();
      for (var l in n) if (!(l in a)) throw Error(he(108, tu(r) || "Unknown", l));
      r = hi({}, o, n);
    }
    t.legacyContext = r, It(e, t, s), t.legacyContext = o;
  } else It(e, t, s);
}
function $h(e, t) {
  if (e && e.defaultProps) {
    t = hi({}, t), e = e.defaultProps;
    for (var n in e) t[n] === void 0 && (t[n] = e[n]);
    return t;
  }
  return t;
}
function ru(e, t, n, r, s) {
  if (typeof n == "function") if (n.prototype && n.prototype.isReactComponent) {
    s = hh(n, t.legacyContext);
    var a = n.contextType;
    a = new n(r, typeof a == "object" && a !== null ? a._currentValue2 : s), mh(a, n, r, s), vh(e, t, a, n);
  } else {
    a = hh(n, t.legacyContext), s = wh(e, t, n, r, a);
    var o = Fi !== 0;
    if (typeof s == "object" && s !== null && typeof s.render == "function" && s.$$typeof === void 0) mh(s, n, r, a), vh(e, t, s, n);
    else if (o) {
      r = t.treeContext, t.treeContext = nu(r, 1, 0);
      try {
        It(e, t, s);
      } finally {
        t.treeContext = r;
      }
    } else It(e, t, s);
  }
  else if (typeof n == "string") {
    switch (s = t.blockedSegment, a = Gx(s.chunks, n, r, e.responseState, s.formatContext), s.lastPushedText = !1, o = s.formatContext, s.formatContext = Kx(o, n, r), su(e, t, a), s.formatContext = o, n) {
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
      case ek:
      case Xx:
      case o1:
      case l1:
      case a1:
        It(e, t, r.children);
        return;
      case h1:
        It(e, t, r.children);
        return;
      case qx:
        throw Error(he(343));
      case f1:
        e: {
          n = t.blockedBoundary, s = t.blockedSegment, a = r.fallback, r = r.children, o = /* @__PURE__ */ new Set();
          var l = { id: null, rootSegmentID: -1, parentFlushed: !1, pendingTasks: 0, forceClientRender: !1, completedSegments: [], byteSize: 0, fallbackAbortableTasks: o, errorDigest: null }, c = Lo(e, s.chunks.length, l, s.formatContext, !1, !1);
          s.children.push(c), s.lastPushedText = !1;
          var u = Lo(e, 0, null, s.formatContext, !1, !1);
          u.parentFlushed = !0, t.blockedBoundary = l, t.blockedSegment = u;
          try {
            if (su(
              e,
              t,
              r
            ), e.responseState.generateStaticMarkup || u.lastPushedText && u.textEmbedded && u.chunks.push("<!-- -->"), u.status = 1, No(l, u), l.pendingTasks === 0) break e;
          } catch (f) {
            u.status = 4, l.forceClientRender = !0, l.errorDigest = Ii(e, f);
          } finally {
            t.blockedBoundary = n, t.blockedSegment = s;
          }
          t = vd(e, a, n, c, o, t.legacyContext, t.context, t.treeContext), e.pingedTasks.push(t);
        }
        return;
    }
    if (typeof n == "object" && n !== null) switch (n.$$typeof) {
      case d1:
        if (r = wh(e, t, n.render, r, s), Fi !== 0) {
          n = t.treeContext, t.treeContext = nu(n, 1, 0);
          try {
            It(e, t, r);
          } finally {
            t.treeContext = n;
          }
        } else It(e, t, r);
        return;
      case p1:
        n = n.type, r = $h(n, r), ru(e, t, n, r, s);
        return;
      case c1:
        if (s = r.children, n = n._context, r = r.value, a = n._currentValue2, n._currentValue2 = r, o = Er, Er = r = { parent: o, depth: o === null ? 0 : o.depth + 1, context: n, parentValue: a, value: r }, t.context = r, It(e, t, s), e = Er, e === null) throw Error(he(403));
        r = e.parentValue, e.context._currentValue2 = r === tk ? e.context._defaultValue : r, e = Er = e.parent, t.context = e;
        return;
      case u1:
        r = r.children, r = r(n._currentValue2), It(e, t, r);
        return;
      case yd:
        s = n._init, n = s(n._payload), r = $h(n, r), ru(
          e,
          t,
          n,
          r,
          void 0
        );
        return;
    }
    throw Error(he(130, n == null ? n : typeof n, ""));
  }
}
function It(e, t, n) {
  if (t.node = n, typeof n == "object" && n !== null) {
    switch (n.$$typeof) {
      case Jx:
        ru(e, t, n.type, n.props, n.ref);
        return;
      case i1:
        throw Error(he(257));
      case yd:
        var r = n._init;
        n = r(n._payload), It(e, t, n);
        return;
    }
    if (eu(n)) {
      jh(e, t, n);
      return;
    }
    if (n === null || typeof n != "object" ? r = null : (r = fh && n[fh] || n["@@iterator"], r = typeof r == "function" ? r : null), r && (r = r.call(n))) {
      if (n = r.next(), !n.done) {
        var s = [];
        do
          s.push(n.value), n = r.next();
        while (!n.done);
        jh(e, t, s);
      }
      return;
    }
    throw e = Object.prototype.toString.call(n), Error(he(31, e === "[object Object]" ? "object with keys {" + Object.keys(n).join(", ") + "}" : e));
  }
  typeof n == "string" ? (r = t.blockedSegment, r.lastPushedText = dh(t.blockedSegment.chunks, n, e.responseState, r.lastPushedText)) : typeof n == "number" && (r = t.blockedSegment, r.lastPushedText = dh(t.blockedSegment.chunks, "" + n, e.responseState, r.lastPushedText));
}
function jh(e, t, n) {
  for (var r = n.length, s = 0; s < r; s++) {
    var a = t.treeContext;
    t.treeContext = nu(a, r, s);
    try {
      su(e, t, n[s]);
    } finally {
      t.treeContext = a;
    }
  }
}
function su(e, t, n) {
  var r = t.blockedSegment.formatContext, s = t.legacyContext, a = t.context;
  try {
    return It(e, t, n);
  } catch (c) {
    if (wd(), typeof c == "object" && c !== null && typeof c.then == "function") {
      n = c;
      var o = t.blockedSegment, l = Lo(e, o.chunks.length, null, o.formatContext, o.lastPushedText, !0);
      o.children.push(l), o.lastPushedText = !1, e = vd(e, t.node, t.blockedBoundary, l, t.abortSet, t.legacyContext, t.context, t.treeContext).ping, n.then(e, e), t.blockedSegment.formatContext = r, t.legacyContext = s, t.context = a, Mo(a);
    } else throw t.blockedSegment.formatContext = r, t.legacyContext = s, t.context = a, Mo(a), c;
  }
}
function fk(e) {
  var t = e.blockedBoundary;
  e = e.blockedSegment, e.status = 3, $1(this, t, e);
}
function v1(e, t, n) {
  var r = e.blockedBoundary;
  e.blockedSegment.status = 3, r === null ? (t.allPendingTasks--, t.status !== 2 && (t.status = 2, t.destination !== null && t.destination.push(null))) : (r.pendingTasks--, r.forceClientRender || (r.forceClientRender = !0, e = n === void 0 ? Error(he(432)) : n, r.errorDigest = t.onError(e), r.parentFlushed && t.clientRenderedBoundaries.push(r)), r.fallbackAbortableTasks.forEach(function(s) {
    return v1(s, t, n);
  }), r.fallbackAbortableTasks.clear(), t.allPendingTasks--, t.allPendingTasks === 0 && (r = t.onAllReady, r()));
}
function No(e, t) {
  if (t.chunks.length === 0 && t.children.length === 1 && t.children[0].boundary === null) {
    var n = t.children[0];
    n.id = t.id, n.parentFlushed = !0, n.status === 1 && No(e, n);
  } else e.completedSegments.push(t);
}
function $1(e, t, n) {
  if (t === null) {
    if (n.parentFlushed) {
      if (e.completedRootSegment !== null) throw Error(he(389));
      e.completedRootSegment = n;
    }
    e.pendingRootTasks--, e.pendingRootTasks === 0 && (e.onShellError = Xs, t = e.onShellReady, t());
  } else t.pendingTasks--, t.forceClientRender || (t.pendingTasks === 0 ? (n.parentFlushed && n.status === 1 && No(t, n), t.parentFlushed && e.completedBoundaries.push(t), t.fallbackAbortableTasks.forEach(fk, e), t.fallbackAbortableTasks.clear()) : n.parentFlushed && n.status === 1 && (No(t, n), t.completedSegments.length === 1 && t.parentFlushed && e.partialBoundaries.push(t)));
  e.allPendingTasks--, e.allPendingTasks === 0 && (e = e.onAllReady, e());
}
function j1(e) {
  if (e.status !== 2) {
    var t = Er, n = Ul.current;
    Ul.current = kh;
    var r = Ka;
    Ka = e.responseState;
    try {
      var s = e.pingedTasks, a;
      for (a = 0; a < s.length; a++) {
        var o = s[a], l = e, c = o.blockedSegment;
        if (c.status === 0) {
          Mo(o.context);
          try {
            It(l, o, o.node), l.responseState.generateStaticMarkup || c.lastPushedText && c.textEmbedded && c.chunks.push("<!-- -->"), o.abortSet.delete(o), c.status = 1, $1(l, o.blockedBoundary, c);
          } catch (g) {
            if (wd(), typeof g == "object" && g !== null && typeof g.then == "function") {
              var u = o.ping;
              g.then(u, u);
            } else {
              o.abortSet.delete(o), c.status = 4;
              var f = o.blockedBoundary, h = g, d = Ii(l, h);
              if (f === null ? Eo(l, h) : (f.pendingTasks--, f.forceClientRender || (f.forceClientRender = !0, f.errorDigest = d, f.parentFlushed && l.clientRenderedBoundaries.push(f))), l.allPendingTasks--, l.allPendingTasks === 0) {
                var y = l.onAllReady;
                y();
              }
            }
          } finally {
          }
        }
      }
      s.splice(0, a), e.destination !== null && $d(e, e.destination);
    } catch (g) {
      Ii(e, g), Eo(e, g);
    } finally {
      Ka = r, Ul.current = n, n === kh && Mo(t);
    }
  }
}
function pa(e, t, n) {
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
        s = ll(e, t, s);
      }
      for (; a < r.length - 1; a++) t.push(r[a]);
      return a < r.length && (s = t.push(r[a])), s;
    default:
      throw Error(he(390));
  }
}
function ll(e, t, n) {
  var r = n.boundary;
  if (r === null) return pa(e, t, n);
  if (r.parentFlushed = !0, r.forceClientRender) return e.responseState.generateStaticMarkup || (r = r.errorDigest, t.push("<!--$!-->"), t.push("<template"), r && (t.push(' data-dgst="'), r = ft(r), t.push(r), t.push('"')), t.push("></template>")), pa(e, t, n), e = e.responseState.generateStaticMarkup ? !0 : t.push("<!--/$-->"), e;
  if (0 < r.pendingTasks) {
    r.rootSegmentID = e.nextSegmentId++, 0 < r.completedSegments.length && e.partialBoundaries.push(r);
    var s = e.responseState, a = s.nextSuspenseID++;
    return s = s.boundaryPrefix + a.toString(16), r = r.id = s, uh(t, e.responseState, r), pa(e, t, n), t.push("<!--/$-->");
  }
  if (r.byteSize > e.progressiveChunkSize) return r.rootSegmentID = e.nextSegmentId++, e.completedBoundaries.push(r), uh(t, e.responseState, r.id), pa(e, t, n), t.push("<!--/$-->");
  if (e.responseState.generateStaticMarkup || t.push("<!--$-->"), n = r.completedSegments, n.length !== 1) throw Error(he(391));
  return ll(e, t, n[0]), e = e.responseState.generateStaticMarkup ? !0 : t.push("<!--/$-->"), e;
}
function bh(e, t, n) {
  return Zx(t, e.responseState, n.formatContext, n.id), ll(e, t, n), Vx(t, n.formatContext);
}
function Sh(e, t, n) {
  for (var r = n.completedSegments, s = 0; s < r.length; s++) b1(e, t, n, r[s]);
  if (r.length = 0, e = e.responseState, r = n.id, n = n.rootSegmentID, t.push(e.startInlineScript), e.sentCompleteBoundaryFunction ? t.push('$RC("') : (e.sentCompleteBoundaryFunction = !0, t.push('function $RC(a,b){a=document.getElementById(a);b=document.getElementById(b);b.parentNode.removeChild(b);if(a){a=a.previousSibling;var f=a.parentNode,c=a.nextSibling,e=0;do{if(c&&8===c.nodeType){var d=c.data;if("/$"===d)if(0===e)break;else e--;else"$"!==d&&"$?"!==d&&"$!"!==d||e++}d=c.nextSibling;f.removeChild(c);c=d}while(c);for(;b.firstChild;)f.insertBefore(b.firstChild,c);a.data="$";a._reactRetry&&a._reactRetry()}};$RC("')), r === null) throw Error(he(395));
  return n = n.toString(16), t.push(r), t.push('","'), t.push(e.segmentPrefix), t.push(n), t.push('")<\/script>');
}
function b1(e, t, n, r) {
  if (r.status === 2) return !0;
  var s = r.id;
  if (s === -1) {
    if ((r.id = n.rootSegmentID) === -1) throw Error(he(392));
    return bh(e, t, r);
  }
  return bh(e, t, r), e = e.responseState, t.push(e.startInlineScript), e.sentCompleteSegmentFunction ? t.push('$RS("') : (e.sentCompleteSegmentFunction = !0, t.push('function $RS(a,b){a=document.getElementById(a);b=document.getElementById(b);for(a.parentNode.removeChild(a);a.firstChild;)b.parentNode.insertBefore(a.firstChild,b);b.parentNode.removeChild(b)};$RS("')), t.push(e.segmentPrefix), s = s.toString(16), t.push(s), t.push('","'), t.push(e.placeholderPrefix), t.push(s), t.push('")<\/script>');
}
function $d(e, t) {
  try {
    var n = e.completedRootSegment;
    if (n !== null && e.pendingRootTasks === 0) {
      ll(e, t, n), e.completedRootSegment = null;
      var r = e.responseState.bootstrapChunks;
      for (n = 0; n < r.length - 1; n++) t.push(r[n]);
      n < r.length && t.push(r[n]);
    }
    var s = e.clientRenderedBoundaries, a;
    for (a = 0; a < s.length; a++) {
      var o = s[a];
      r = t;
      var l = e.responseState, c = o.id, u = o.errorDigest, f = o.errorMessage, h = o.errorComponentStack;
      if (r.push(l.startInlineScript), l.sentClientRenderFunction ? r.push('$RX("') : (l.sentClientRenderFunction = !0, r.push('function $RX(b,c,d,e){var a=document.getElementById(b);a&&(b=a.previousSibling,b.data="$!",a=a.dataset,c&&(a.dgst=c),d&&(a.msg=d),e&&(a.stck=e),b._reactRetry&&b._reactRetry())};$RX("')), c === null) throw Error(he(395));
      if (r.push(c), r.push('"'), u || f || h) {
        r.push(",");
        var d = Hl(u || "");
        r.push(d);
      }
      if (f || h) {
        r.push(",");
        var y = Hl(f || "");
        r.push(y);
      }
      if (h) {
        r.push(",");
        var g = Hl(h);
        r.push(g);
      }
      if (!r.push(")<\/script>")) {
        e.destination = null, a++, s.splice(0, a);
        return;
      }
    }
    s.splice(0, a);
    var x = e.completedBoundaries;
    for (a = 0; a < x.length; a++) if (!Sh(e, t, x[a])) {
      e.destination = null, a++, x.splice(0, a);
      return;
    }
    x.splice(0, a);
    var M = e.partialBoundaries;
    for (a = 0; a < M.length; a++) {
      var p = M[a];
      e: {
        s = e, o = t;
        var m = p.completedSegments;
        for (l = 0; l < m.length; l++) if (!b1(s, o, p, m[l])) {
          l++, m.splice(0, l);
          var k = !1;
          break e;
        }
        m.splice(0, l), k = !0;
      }
      if (!k) {
        e.destination = null, a++, M.splice(0, a);
        return;
      }
    }
    M.splice(0, a);
    var S = e.completedBoundaries;
    for (a = 0; a < S.length; a++) if (!Sh(e, t, S[a])) {
      e.destination = null, a++, S.splice(0, a);
      return;
    }
    S.splice(0, a);
  } finally {
    e.allPendingTasks === 0 && e.pingedTasks.length === 0 && e.clientRenderedBoundaries.length === 0 && e.completedBoundaries.length === 0 && t.push(null);
  }
}
function hk(e, t) {
  try {
    var n = e.abortableTasks;
    n.forEach(function(r) {
      return v1(r, e, t);
    }), n.clear(), e.destination !== null && $d(e, e.destination);
  } catch (r) {
    Ii(e, r), Eo(e, r);
  }
}
function pk() {
}
function S1(e, t, n, r) {
  var s = !1, a = null, o = "", l = { push: function(u) {
    return u !== null && (o += u), !0;
  }, destroy: function(u) {
    s = !0, a = u;
  } }, c = !1;
  if (e = dk(e, Yx(n, t ? t.identifierPrefix : void 0), { insertionMode: 1, selectedValue: null }, 1 / 0, pk, void 0, function() {
    c = !0;
  }), j1(e), hk(e, r), e.status === 1) e.status = 2, l.destroy(e.fatalError);
  else if (e.status !== 2 && e.destination === null) {
    e.destination = l;
    try {
      $d(e, l);
    } catch (u) {
      Ii(e, u), Eo(e, u);
    }
  }
  if (s) throw a;
  if (!c) throw Error(he(426));
  return o;
}
Es.renderToNodeStream = function() {
  throw Error(he(207));
};
Es.renderToStaticMarkup = function(e, t) {
  return S1(e, t, !0, 'The server used "renderToStaticMarkup" which does not support Suspense. If you intended to have the server wait for the suspended component please switch to "renderToReadableStream" which supports Suspense on the server');
};
Es.renderToStaticNodeStream = function() {
  throw Error(he(208));
};
Es.renderToString = function(e, t) {
  return S1(e, t, !1, 'The server used "renderToString" which does not support Suspense. If you intended for this Suspense boundary to render the fallback content on the server consider throwing an Error somewhere within the Suspense boundary. If you intended to have the server wait for the suspended component please switch to "renderToReadableStream" which supports Suspense on the server');
};
Es.version = "18.3.1";
var jd = {};
/**
 * @license React
 * react-dom-server.browser.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var M1 = z;
function ge(e) {
  for (var t = "https://reactjs.org/docs/error-decoder.html?invariant=" + e, n = 1; n < arguments.length; n++) t += "&args[]=" + encodeURIComponent(arguments[n]);
  return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
}
var zt = null, Rt = 0;
function te(e, t) {
  if (t.length !== 0) if (512 < t.length) 0 < Rt && (e.enqueue(new Uint8Array(zt.buffer, 0, Rt)), zt = new Uint8Array(512), Rt = 0), e.enqueue(t);
  else {
    var n = zt.length - Rt;
    n < t.length && (n === 0 ? e.enqueue(zt) : (zt.set(t.subarray(0, n), Rt), e.enqueue(zt), t = t.subarray(n)), zt = new Uint8Array(512), Rt = 0), zt.set(t, Rt), Rt += t.length;
  }
}
function Ne(e, t) {
  return te(e, t), !0;
}
function Mh(e) {
  zt && 0 < Rt && (e.enqueue(new Uint8Array(zt.buffer, 0, Rt)), zt = null, Rt = 0);
}
var C1 = new TextEncoder();
function ye(e) {
  return C1.encode(e);
}
function Q(e) {
  return C1.encode(e);
}
function L1(e, t) {
  typeof e.error == "function" ? e.error(t) : e.close();
}
var vt = Object.prototype.hasOwnProperty, mk = /^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/, Ch = {}, Lh = {};
function E1(e) {
  return vt.call(Lh, e) ? !0 : vt.call(Ch, e) ? !1 : mk.test(e) ? Lh[e] = !0 : (Ch[e] = !0, !1);
}
function yt(e, t, n, r, s, a, o) {
  this.acceptsBooleans = t === 2 || t === 3 || t === 4, this.attributeName = r, this.attributeNamespace = s, this.mustUseProperty = n, this.propertyName = e, this.type = t, this.sanitizeURL = a, this.removeEmptyString = o;
}
var rt = {};
"children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(e) {
  rt[e] = new yt(e, 0, !1, e, null, !1, !1);
});
[["acceptCharset", "accept-charset"], ["className", "class"], ["htmlFor", "for"], ["httpEquiv", "http-equiv"]].forEach(function(e) {
  var t = e[0];
  rt[t] = new yt(t, 1, !1, e[1], null, !1, !1);
});
["contentEditable", "draggable", "spellCheck", "value"].forEach(function(e) {
  rt[e] = new yt(e, 2, !1, e.toLowerCase(), null, !1, !1);
});
["autoReverse", "externalResourcesRequired", "focusable", "preserveAlpha"].forEach(function(e) {
  rt[e] = new yt(e, 2, !1, e, null, !1, !1);
});
"allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(e) {
  rt[e] = new yt(e, 3, !1, e.toLowerCase(), null, !1, !1);
});
["checked", "multiple", "muted", "selected"].forEach(function(e) {
  rt[e] = new yt(e, 3, !0, e, null, !1, !1);
});
["capture", "download"].forEach(function(e) {
  rt[e] = new yt(e, 4, !1, e, null, !1, !1);
});
["cols", "rows", "size", "span"].forEach(function(e) {
  rt[e] = new yt(e, 6, !1, e, null, !1, !1);
});
["rowSpan", "start"].forEach(function(e) {
  rt[e] = new yt(e, 5, !1, e.toLowerCase(), null, !1, !1);
});
var bd = /[\-:]([a-z])/g;
function Sd(e) {
  return e[1].toUpperCase();
}
"accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(e) {
  var t = e.replace(
    bd,
    Sd
  );
  rt[t] = new yt(t, 1, !1, e, null, !1, !1);
});
"xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(e) {
  var t = e.replace(bd, Sd);
  rt[t] = new yt(t, 1, !1, e, "http://www.w3.org/1999/xlink", !1, !1);
});
["xml:base", "xml:lang", "xml:space"].forEach(function(e) {
  var t = e.replace(bd, Sd);
  rt[t] = new yt(t, 1, !1, e, "http://www.w3.org/XML/1998/namespace", !1, !1);
});
["tabIndex", "crossOrigin"].forEach(function(e) {
  rt[e] = new yt(e, 1, !1, e.toLowerCase(), null, !1, !1);
});
rt.xlinkHref = new yt("xlinkHref", 1, !1, "xlink:href", "http://www.w3.org/1999/xlink", !0, !1);
["src", "href", "action", "formAction"].forEach(function(e) {
  rt[e] = new yt(e, 1, !1, e.toLowerCase(), null, !0, !0);
});
var Ha = {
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
}, gk = ["Webkit", "ms", "Moz", "O"];
Object.keys(Ha).forEach(function(e) {
  gk.forEach(function(t) {
    t = t + e.charAt(0).toUpperCase() + e.substring(1), Ha[t] = Ha[e];
  });
});
var yk = /["'&<>]/;
function Xe(e) {
  if (typeof e == "boolean" || typeof e == "number") return "" + e;
  e = "" + e;
  var t = yk.exec(e);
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
var xk = /([A-Z])/g, kk = /^ms-/, iu = Array.isArray, wk = Q("<script>"), vk = Q("<\/script>"), $k = Q('<script src="'), jk = Q('<script type="module" src="'), Eh = Q('" async=""><\/script>'), bk = /(<\/|<)(s)(cript)/gi;
function Sk(e, t, n, r) {
  return "" + t + (n === "s" ? "\\u0073" : "\\u0053") + r;
}
function Mk(e, t, n, r, s) {
  e = e === void 0 ? "" : e, t = t === void 0 ? wk : Q('<script nonce="' + Xe(t) + '">');
  var a = [];
  if (n !== void 0 && a.push(t, ye(("" + n).replace(bk, Sk)), vk), r !== void 0) for (n = 0; n < r.length; n++) a.push($k, ye(Xe(r[n])), Eh);
  if (s !== void 0) for (r = 0; r < s.length; r++) a.push(jk, ye(Xe(s[r])), Eh);
  return { bootstrapChunks: a, startInlineScript: t, placeholderPrefix: Q(e + "P:"), segmentPrefix: Q(e + "S:"), boundaryPrefix: e + "B:", idPrefix: e, nextSuspenseID: 0, sentCompleteSegmentFunction: !1, sentCompleteBoundaryFunction: !1, sentClientRenderFunction: !1 };
}
function dn(e, t) {
  return { insertionMode: e, selectedValue: t };
}
function Ck(e) {
  return dn(e === "http://www.w3.org/2000/svg" ? 2 : e === "http://www.w3.org/1998/Math/MathML" ? 3 : 0, null);
}
function Lk(e, t, n) {
  switch (t) {
    case "select":
      return dn(1, n.value != null ? n.value : n.defaultValue);
    case "svg":
      return dn(2, null);
    case "math":
      return dn(3, null);
    case "foreignObject":
      return dn(1, null);
    case "table":
      return dn(4, null);
    case "thead":
    case "tbody":
    case "tfoot":
      return dn(5, null);
    case "colgroup":
      return dn(7, null);
    case "tr":
      return dn(6, null);
  }
  return 4 <= e.insertionMode || e.insertionMode === 0 ? dn(1, null) : e;
}
var Md = Q("<!-- -->");
function Nh(e, t, n, r) {
  return t === "" ? r : (r && e.push(Md), e.push(ye(Xe(t))), !0);
}
var Th = /* @__PURE__ */ new Map(), Ek = Q(' style="'), Ah = Q(":"), Nk = Q(";");
function N1(e, t, n) {
  if (typeof n != "object") throw Error(ge(62));
  t = !0;
  for (var r in n) if (vt.call(n, r)) {
    var s = n[r];
    if (s != null && typeof s != "boolean" && s !== "") {
      if (r.indexOf("--") === 0) {
        var a = ye(Xe(r));
        s = ye(Xe(("" + s).trim()));
      } else {
        a = r;
        var o = Th.get(a);
        o !== void 0 || (o = Q(Xe(a.replace(xk, "-$1").toLowerCase().replace(kk, "-ms-"))), Th.set(a, o)), a = o, s = typeof s == "number" ? s === 0 || vt.call(Ha, r) ? ye("" + s) : ye(s + "px") : ye(Xe(("" + s).trim()));
      }
      t ? (t = !1, e.push(Ek, a, Ah, s)) : e.push(Nk, a, Ah, s);
    }
  }
  t || e.push(vr);
}
var Hn = Q(" "), qr = Q('="'), vr = Q('"'), Fh = Q('=""');
function Tt(e, t, n, r) {
  switch (n) {
    case "style":
      N1(e, t, r);
      return;
    case "defaultValue":
    case "defaultChecked":
    case "innerHTML":
    case "suppressContentEditableWarning":
    case "suppressHydrationWarning":
      return;
  }
  if (!(2 < n.length) || n[0] !== "o" && n[0] !== "O" || n[1] !== "n" && n[1] !== "N") {
    if (t = rt.hasOwnProperty(n) ? rt[n] : null, t !== null) {
      switch (typeof r) {
        case "function":
        case "symbol":
          return;
        case "boolean":
          if (!t.acceptsBooleans) return;
      }
      switch (n = ye(t.attributeName), t.type) {
        case 3:
          r && e.push(Hn, n, Fh);
          break;
        case 4:
          r === !0 ? e.push(Hn, n, Fh) : r !== !1 && e.push(Hn, n, qr, ye(Xe(r)), vr);
          break;
        case 5:
          isNaN(r) || e.push(Hn, n, qr, ye(Xe(r)), vr);
          break;
        case 6:
          !isNaN(r) && 1 <= r && e.push(Hn, n, qr, ye(Xe(r)), vr);
          break;
        default:
          t.sanitizeURL && (r = "" + r), e.push(Hn, n, qr, ye(Xe(r)), vr);
      }
    } else if (E1(n)) {
      switch (typeof r) {
        case "function":
        case "symbol":
          return;
        case "boolean":
          if (t = n.toLowerCase().slice(0, 5), t !== "data-" && t !== "aria-") return;
      }
      e.push(Hn, ye(n), qr, ye(Xe(r)), vr);
    }
  }
}
var Un = Q(">"), Ih = Q("/>");
function Ua(e, t, n) {
  if (t != null) {
    if (n != null) throw Error(ge(60));
    if (typeof t != "object" || !("__html" in t)) throw Error(ge(61));
    t = t.__html, t != null && e.push(ye("" + t));
  }
}
function Tk(e) {
  var t = "";
  return M1.Children.forEach(e, function(n) {
    n != null && (t += n);
  }), t;
}
var Gl = Q(' selected=""');
function Zl(e, t, n, r) {
  e.push(fn(n));
  var s = n = null, a;
  for (a in t) if (vt.call(t, a)) {
    var o = t[a];
    if (o != null) switch (a) {
      case "children":
        n = o;
        break;
      case "dangerouslySetInnerHTML":
        s = o;
        break;
      default:
        Tt(e, r, a, o);
    }
  }
  return e.push(Un), Ua(e, s, n), typeof n == "string" ? (e.push(ye(Xe(n))), null) : n;
}
var Vl = Q(`
`), Ak = /^[a-zA-Z][a-zA-Z:_\.\-\d]*$/, zh = /* @__PURE__ */ new Map();
function fn(e) {
  var t = zh.get(e);
  if (t === void 0) {
    if (!Ak.test(e)) throw Error(ge(65, e));
    t = Q("<" + e), zh.set(e, t);
  }
  return t;
}
var Fk = Q("<!DOCTYPE html>");
function Ik(e, t, n, r, s) {
  switch (t) {
    case "select":
      e.push(fn("select"));
      var a = null, o = null;
      for (f in n) if (vt.call(n, f)) {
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
            Tt(e, r, f, l);
        }
      }
      return e.push(Un), Ua(e, o, a), a;
    case "option":
      o = s.selectedValue, e.push(fn("option"));
      var c = l = null, u = null, f = null;
      for (a in n) if (vt.call(n, a)) {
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
            Tt(e, r, a, h);
        }
      }
      if (o != null) if (n = c !== null ? "" + c : Tk(l), iu(o)) {
        for (r = 0; r < o.length; r++)
          if ("" + o[r] === n) {
            e.push(Gl);
            break;
          }
      } else "" + o === n && e.push(Gl);
      else u && e.push(Gl);
      return e.push(Un), Ua(e, f, l), l;
    case "textarea":
      e.push(fn("textarea")), f = o = a = null;
      for (l in n) if (vt.call(n, l) && (c = n[l], c != null)) switch (l) {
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
          throw Error(ge(91));
        default:
          Tt(e, r, l, c);
      }
      if (a === null && o !== null && (a = o), e.push(Un), f != null) {
        if (a != null) throw Error(ge(92));
        if (iu(f) && 1 < f.length) throw Error(ge(93));
        a = "" + f;
      }
      return typeof a == "string" && a[0] === `
` && e.push(Vl), a !== null && e.push(ye(Xe("" + a))), null;
    case "input":
      e.push(fn("input")), c = f = l = a = null;
      for (o in n) if (vt.call(n, o) && (u = n[o], u != null)) switch (o) {
        case "children":
        case "dangerouslySetInnerHTML":
          throw Error(ge(399, "input"));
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
          Tt(e, r, o, u);
      }
      return f !== null ? Tt(
        e,
        r,
        "checked",
        f
      ) : c !== null && Tt(e, r, "checked", c), a !== null ? Tt(e, r, "value", a) : l !== null && Tt(e, r, "value", l), e.push(Ih), null;
    case "menuitem":
      e.push(fn("menuitem"));
      for (var d in n) if (vt.call(n, d) && (a = n[d], a != null)) switch (d) {
        case "children":
        case "dangerouslySetInnerHTML":
          throw Error(ge(400));
        default:
          Tt(e, r, d, a);
      }
      return e.push(Un), null;
    case "title":
      e.push(fn("title")), a = null;
      for (h in n) if (vt.call(n, h) && (o = n[h], o != null)) switch (h) {
        case "children":
          a = o;
          break;
        case "dangerouslySetInnerHTML":
          throw Error(ge(434));
        default:
          Tt(e, r, h, o);
      }
      return e.push(Un), a;
    case "listing":
    case "pre":
      e.push(fn(t)), o = a = null;
      for (c in n) if (vt.call(n, c) && (l = n[c], l != null)) switch (c) {
        case "children":
          a = l;
          break;
        case "dangerouslySetInnerHTML":
          o = l;
          break;
        default:
          Tt(e, r, c, l);
      }
      if (e.push(Un), o != null) {
        if (a != null) throw Error(ge(60));
        if (typeof o != "object" || !("__html" in o)) throw Error(ge(61));
        n = o.__html, n != null && (typeof n == "string" && 0 < n.length && n[0] === `
` ? e.push(Vl, ye(n)) : e.push(ye("" + n)));
      }
      return typeof a == "string" && a[0] === `
` && e.push(Vl), a;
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
      e.push(fn(t));
      for (var y in n) if (vt.call(n, y) && (a = n[y], a != null)) switch (y) {
        case "children":
        case "dangerouslySetInnerHTML":
          throw Error(ge(399, t));
        default:
          Tt(e, r, y, a);
      }
      return e.push(Ih), null;
    case "annotation-xml":
    case "color-profile":
    case "font-face":
    case "font-face-src":
    case "font-face-uri":
    case "font-face-format":
    case "font-face-name":
    case "missing-glyph":
      return Zl(e, n, t, r);
    case "html":
      return s.insertionMode === 0 && e.push(Fk), Zl(e, n, t, r);
    default:
      if (t.indexOf("-") === -1 && typeof n.is != "string") return Zl(e, n, t, r);
      e.push(fn(t)), o = a = null;
      for (u in n) if (vt.call(n, u) && (l = n[u], l != null)) switch (u) {
        case "children":
          a = l;
          break;
        case "dangerouslySetInnerHTML":
          o = l;
          break;
        case "style":
          N1(e, r, l);
          break;
        case "suppressContentEditableWarning":
        case "suppressHydrationWarning":
          break;
        default:
          E1(u) && typeof l != "function" && typeof l != "symbol" && e.push(Hn, ye(u), qr, ye(Xe(l)), vr);
      }
      return e.push(Un), Ua(e, o, a), a;
  }
}
var zk = Q("</"), Rk = Q(">"), _k = Q('<template id="'), Dk = Q('"></template>'), Pk = Q("<!--$-->"), Ok = Q('<!--$?--><template id="'), Bk = Q('"></template>'), Wk = Q("<!--$!-->"), Kk = Q("<!--/$-->"), Hk = Q("<template"), Uk = Q('"'), Gk = Q(' data-dgst="');
Q(' data-msg="');
Q(' data-stck="');
var Zk = Q("></template>");
function Rh(e, t, n) {
  if (te(e, Ok), n === null) throw Error(ge(395));
  return te(e, n), Ne(e, Bk);
}
var Vk = Q('<div hidden id="'), Qk = Q('">'), Yk = Q("</div>"), Jk = Q('<svg aria-hidden="true" style="display:none" id="'), qk = Q('">'), Xk = Q("</svg>"), ew = Q('<math aria-hidden="true" style="display:none" id="'), tw = Q('">'), nw = Q("</math>"), rw = Q('<table hidden id="'), sw = Q('">'), iw = Q("</table>"), aw = Q('<table hidden><tbody id="'), ow = Q('">'), lw = Q("</tbody></table>"), cw = Q('<table hidden><tr id="'), uw = Q('">'), dw = Q("</tr></table>"), fw = Q('<table hidden><colgroup id="'), hw = Q('">'), pw = Q("</colgroup></table>");
function mw(e, t, n, r) {
  switch (n.insertionMode) {
    case 0:
    case 1:
      return te(e, Vk), te(e, t.segmentPrefix), te(e, ye(r.toString(16))), Ne(e, Qk);
    case 2:
      return te(e, Jk), te(e, t.segmentPrefix), te(e, ye(r.toString(16))), Ne(e, qk);
    case 3:
      return te(e, ew), te(e, t.segmentPrefix), te(e, ye(r.toString(16))), Ne(e, tw);
    case 4:
      return te(e, rw), te(e, t.segmentPrefix), te(e, ye(r.toString(16))), Ne(e, sw);
    case 5:
      return te(e, aw), te(e, t.segmentPrefix), te(e, ye(r.toString(16))), Ne(e, ow);
    case 6:
      return te(e, cw), te(e, t.segmentPrefix), te(e, ye(r.toString(16))), Ne(e, uw);
    case 7:
      return te(
        e,
        fw
      ), te(e, t.segmentPrefix), te(e, ye(r.toString(16))), Ne(e, hw);
    default:
      throw Error(ge(397));
  }
}
function gw(e, t) {
  switch (t.insertionMode) {
    case 0:
    case 1:
      return Ne(e, Yk);
    case 2:
      return Ne(e, Xk);
    case 3:
      return Ne(e, nw);
    case 4:
      return Ne(e, iw);
    case 5:
      return Ne(e, lw);
    case 6:
      return Ne(e, dw);
    case 7:
      return Ne(e, pw);
    default:
      throw Error(ge(397));
  }
}
var yw = Q('function $RS(a,b){a=document.getElementById(a);b=document.getElementById(b);for(a.parentNode.removeChild(a);a.firstChild;)b.parentNode.insertBefore(a.firstChild,b);b.parentNode.removeChild(b)};$RS("'), xw = Q('$RS("'), kw = Q('","'), ww = Q('")<\/script>'), vw = Q('function $RC(a,b){a=document.getElementById(a);b=document.getElementById(b);b.parentNode.removeChild(b);if(a){a=a.previousSibling;var f=a.parentNode,c=a.nextSibling,e=0;do{if(c&&8===c.nodeType){var d=c.data;if("/$"===d)if(0===e)break;else e--;else"$"!==d&&"$?"!==d&&"$!"!==d||e++}d=c.nextSibling;f.removeChild(c);c=d}while(c);for(;b.firstChild;)f.insertBefore(b.firstChild,c);a.data="$";a._reactRetry&&a._reactRetry()}};$RC("'), $w = Q('$RC("'), jw = Q('","'), bw = Q('")<\/script>'), Sw = Q('function $RX(b,c,d,e){var a=document.getElementById(b);a&&(b=a.previousSibling,b.data="$!",a=a.dataset,c&&(a.dgst=c),d&&(a.msg=d),e&&(a.stck=e),b._reactRetry&&b._reactRetry())};$RX("'), Mw = Q('$RX("'), Cw = Q('"'), Lw = Q(")<\/script>"), Ql = Q(","), Ew = /[<\u2028\u2029]/g;
function Yl(e) {
  return JSON.stringify(e).replace(Ew, function(t) {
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
var pi = Object.assign, Nw = Symbol.for("react.element"), T1 = Symbol.for("react.portal"), A1 = Symbol.for("react.fragment"), F1 = Symbol.for("react.strict_mode"), I1 = Symbol.for("react.profiler"), z1 = Symbol.for("react.provider"), R1 = Symbol.for("react.context"), _1 = Symbol.for("react.forward_ref"), D1 = Symbol.for("react.suspense"), P1 = Symbol.for("react.suspense_list"), O1 = Symbol.for("react.memo"), Cd = Symbol.for("react.lazy"), Tw = Symbol.for("react.scope"), Aw = Symbol.for("react.debug_trace_mode"), Fw = Symbol.for("react.legacy_hidden"), Iw = Symbol.for("react.default_value"), _h = Symbol.iterator;
function au(e) {
  if (e == null) return null;
  if (typeof e == "function") return e.displayName || e.name || null;
  if (typeof e == "string") return e;
  switch (e) {
    case A1:
      return "Fragment";
    case T1:
      return "Portal";
    case I1:
      return "Profiler";
    case F1:
      return "StrictMode";
    case D1:
      return "Suspense";
    case P1:
      return "SuspenseList";
  }
  if (typeof e == "object") switch (e.$$typeof) {
    case R1:
      return (e.displayName || "Context") + ".Consumer";
    case z1:
      return (e._context.displayName || "Context") + ".Provider";
    case _1:
      var t = e.render;
      return e = e.displayName, e || (e = t.displayName || t.name || "", e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef"), e;
    case O1:
      return t = e.displayName || null, t !== null ? t : au(e.type) || "Memo";
    case Cd:
      t = e._payload, e = e._init;
      try {
        return au(e(t));
      } catch {
      }
  }
  return null;
}
var B1 = {};
function Dh(e, t) {
  if (e = e.contextTypes, !e) return B1;
  var n = {}, r;
  for (r in e) n[r] = t[r];
  return n;
}
var Nr = null;
function cl(e, t) {
  if (e !== t) {
    e.context._currentValue = e.parentValue, e = e.parent;
    var n = t.parent;
    if (e === null) {
      if (n !== null) throw Error(ge(401));
    } else {
      if (n === null) throw Error(ge(401));
      cl(e, n);
    }
    t.context._currentValue = t.value;
  }
}
function W1(e) {
  e.context._currentValue = e.parentValue, e = e.parent, e !== null && W1(e);
}
function K1(e) {
  var t = e.parent;
  t !== null && K1(t), e.context._currentValue = e.value;
}
function H1(e, t) {
  if (e.context._currentValue = e.parentValue, e = e.parent, e === null) throw Error(ge(402));
  e.depth === t.depth ? cl(e, t) : H1(e, t);
}
function U1(e, t) {
  var n = t.parent;
  if (n === null) throw Error(ge(402));
  e.depth === n.depth ? cl(e, n) : U1(e, n), t.context._currentValue = t.value;
}
function To(e) {
  var t = Nr;
  t !== e && (t === null ? K1(e) : e === null ? W1(t) : t.depth === e.depth ? cl(t, e) : t.depth > e.depth ? H1(t, e) : U1(t, e), Nr = e);
}
var Ph = { isMounted: function() {
  return !1;
}, enqueueSetState: function(e, t) {
  e = e._reactInternals, e.queue !== null && e.queue.push(t);
}, enqueueReplaceState: function(e, t) {
  e = e._reactInternals, e.replace = !0, e.queue = [t];
}, enqueueForceUpdate: function() {
} };
function Oh(e, t, n, r) {
  var s = e.state !== void 0 ? e.state : null;
  e.updater = Ph, e.props = n, e.state = s;
  var a = { queue: [], replace: !1 };
  e._reactInternals = a;
  var o = t.contextType;
  if (e.context = typeof o == "object" && o !== null ? o._currentValue : r, o = t.getDerivedStateFromProps, typeof o == "function" && (o = o(n, s), s = o == null ? s : pi({}, s, o), e.state = s), typeof t.getDerivedStateFromProps != "function" && typeof e.getSnapshotBeforeUpdate != "function" && (typeof e.UNSAFE_componentWillMount == "function" || typeof e.componentWillMount == "function")) if (t = e.state, typeof e.componentWillMount == "function" && e.componentWillMount(), typeof e.UNSAFE_componentWillMount == "function" && e.UNSAFE_componentWillMount(), t !== e.state && Ph.enqueueReplaceState(e, e.state, null), a.queue !== null && 0 < a.queue.length) if (t = a.queue, o = a.replace, a.queue = null, a.replace = !1, o && t.length === 1) e.state = t[0];
  else {
    for (a = o ? t[0] : e.state, s = !0, o = o ? 1 : 0; o < t.length; o++) {
      var l = t[o];
      l = typeof l == "function" ? l.call(e, a, n, r) : l, l != null && (s ? (s = !1, a = pi({}, a, l)) : pi(a, l));
    }
    e.state = a;
  }
  else a.queue = null;
}
var zw = { id: 1, overflow: "" };
function ou(e, t, n) {
  var r = e.id;
  e = e.overflow;
  var s = 32 - Ga(r) - 1;
  r &= ~(1 << s), n += 1;
  var a = 32 - Ga(t) + s;
  if (30 < a) {
    var o = s - s % 5;
    return a = (r & (1 << o) - 1).toString(32), r >>= o, s -= o, { id: 1 << 32 - Ga(t) + s | n << s | r, overflow: a + e };
  }
  return { id: 1 << a | n << s | r, overflow: e };
}
var Ga = Math.clz32 ? Math.clz32 : Dw, Rw = Math.log, _w = Math.LN2;
function Dw(e) {
  return e >>>= 0, e === 0 ? 32 : 31 - (Rw(e) / _w | 0) | 0;
}
function Pw(e, t) {
  return e === t && (e !== 0 || 1 / e === 1 / t) || e !== e && t !== t;
}
var Ow = typeof Object.is == "function" ? Object.is : Pw, In = null, Ld = null, Za = null, Ce = null, ei = !1, Ao = !1, zi = 0, Xn = null, ul = 0;
function $r() {
  if (In === null) throw Error(ge(321));
  return In;
}
function Bh() {
  if (0 < ul) throw Error(ge(312));
  return { memoizedState: null, queue: null, next: null };
}
function Ed() {
  return Ce === null ? Za === null ? (ei = !1, Za = Ce = Bh()) : (ei = !0, Ce = Za) : Ce.next === null ? (ei = !1, Ce = Ce.next = Bh()) : (ei = !0, Ce = Ce.next), Ce;
}
function Nd() {
  Ld = In = null, Ao = !1, Za = null, ul = 0, Ce = Xn = null;
}
function G1(e, t) {
  return typeof t == "function" ? t(e) : t;
}
function Wh(e, t, n) {
  if (In = $r(), Ce = Ed(), ei) {
    var r = Ce.queue;
    if (t = r.dispatch, Xn !== null && (n = Xn.get(r), n !== void 0)) {
      Xn.delete(r), r = Ce.memoizedState;
      do
        r = e(r, n.action), n = n.next;
      while (n !== null);
      return Ce.memoizedState = r, [r, t];
    }
    return [Ce.memoizedState, t];
  }
  return e = e === G1 ? typeof t == "function" ? t() : t : n !== void 0 ? n(t) : t, Ce.memoizedState = e, e = Ce.queue = { last: null, dispatch: null }, e = e.dispatch = Bw.bind(null, In, e), [Ce.memoizedState, e];
}
function Kh(e, t) {
  if (In = $r(), Ce = Ed(), t = t === void 0 ? null : t, Ce !== null) {
    var n = Ce.memoizedState;
    if (n !== null && t !== null) {
      var r = n[1];
      e: if (r === null) r = !1;
      else {
        for (var s = 0; s < r.length && s < t.length; s++) if (!Ow(t[s], r[s])) {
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
function Bw(e, t, n) {
  if (25 <= ul) throw Error(ge(301));
  if (e === In) if (Ao = !0, e = { action: n, next: null }, Xn === null && (Xn = /* @__PURE__ */ new Map()), n = Xn.get(t), n === void 0) Xn.set(t, e);
  else {
    for (t = n; t.next !== null; ) t = t.next;
    t.next = e;
  }
}
function Ww() {
  throw Error(ge(394));
}
function ma() {
}
var Hh = { readContext: function(e) {
  return e._currentValue;
}, useContext: function(e) {
  return $r(), e._currentValue;
}, useMemo: Kh, useReducer: Wh, useRef: function(e) {
  In = $r(), Ce = Ed();
  var t = Ce.memoizedState;
  return t === null ? (e = { current: e }, Ce.memoizedState = e) : t;
}, useState: function(e) {
  return Wh(G1, e);
}, useInsertionEffect: ma, useLayoutEffect: function() {
}, useCallback: function(e, t) {
  return Kh(function() {
    return e;
  }, t);
}, useImperativeHandle: ma, useEffect: ma, useDebugValue: ma, useDeferredValue: function(e) {
  return $r(), e;
}, useTransition: function() {
  return $r(), [!1, Ww];
}, useId: function() {
  var e = Ld.treeContext, t = e.overflow;
  e = e.id, e = (e & ~(1 << 32 - Ga(e) - 1)).toString(32) + t;
  var n = Va;
  if (n === null) throw Error(ge(404));
  return t = zi++, e = ":" + n.idPrefix + "R" + e, 0 < t && (e += "H" + t.toString(32)), e + ":";
}, useMutableSource: function(e, t) {
  return $r(), t(e._source);
}, useSyncExternalStore: function(e, t, n) {
  if (n === void 0) throw Error(ge(407));
  return n();
} }, Va = null, Jl = M1.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentDispatcher;
function Kw(e) {
  return console.error(e), null;
}
function ti() {
}
function Hw(e, t, n, r, s, a, o, l, c) {
  var u = [], f = /* @__PURE__ */ new Set();
  return t = { destination: null, responseState: t, progressiveChunkSize: r === void 0 ? 12800 : r, status: 0, fatalError: null, nextSegmentId: 0, allPendingTasks: 0, pendingRootTasks: 0, completedRootSegment: null, abortableTasks: f, pingedTasks: u, clientRenderedBoundaries: [], completedBoundaries: [], partialBoundaries: [], onError: s === void 0 ? Kw : s, onAllReady: a === void 0 ? ti : a, onShellReady: o === void 0 ? ti : o, onShellError: l === void 0 ? ti : l, onFatalError: c === void 0 ? ti : c }, n = Fo(t, 0, null, n, !1, !1), n.parentFlushed = !0, e = Td(t, e, null, n, f, B1, null, zw), u.push(e), t;
}
function Td(e, t, n, r, s, a, o, l) {
  e.allPendingTasks++, n === null ? e.pendingRootTasks++ : n.pendingTasks++;
  var c = { node: t, ping: function() {
    var u = e.pingedTasks;
    u.push(c), u.length === 1 && Q1(e);
  }, blockedBoundary: n, blockedSegment: r, abortSet: s, legacyContext: a, context: o, treeContext: l };
  return s.add(c), c;
}
function Fo(e, t, n, r, s, a) {
  return { status: 0, id: -1, index: t, parentFlushed: !1, chunks: [], children: [], formatContext: r, boundary: n, lastPushedText: s, textEmbedded: a };
}
function Ri(e, t) {
  if (e = e.onError(t), e != null && typeof e != "string") throw Error('onError returned something with a type other than "string". onError should return a string and may return null or undefined but must not return anything else. It received something of type "' + typeof e + '" instead');
  return e;
}
function Io(e, t) {
  var n = e.onShellError;
  n(t), n = e.onFatalError, n(t), e.destination !== null ? (e.status = 2, L1(e.destination, t)) : (e.status = 1, e.fatalError = t);
}
function Uh(e, t, n, r, s) {
  for (In = {}, Ld = t, zi = 0, e = n(r, s); Ao; ) Ao = !1, zi = 0, ul += 1, Ce = null, e = n(r, s);
  return Nd(), e;
}
function Gh(e, t, n, r) {
  var s = n.render(), a = r.childContextTypes;
  if (a != null) {
    var o = t.legacyContext;
    if (typeof n.getChildContext != "function") r = o;
    else {
      n = n.getChildContext();
      for (var l in n) if (!(l in a)) throw Error(ge(108, au(r) || "Unknown", l));
      r = pi({}, o, n);
    }
    t.legacyContext = r, _t(e, t, s), t.legacyContext = o;
  } else _t(e, t, s);
}
function Zh(e, t) {
  if (e && e.defaultProps) {
    t = pi({}, t), e = e.defaultProps;
    for (var n in e) t[n] === void 0 && (t[n] = e[n]);
    return t;
  }
  return t;
}
function lu(e, t, n, r, s) {
  if (typeof n == "function") if (n.prototype && n.prototype.isReactComponent) {
    s = Dh(n, t.legacyContext);
    var a = n.contextType;
    a = new n(r, typeof a == "object" && a !== null ? a._currentValue : s), Oh(a, n, r, s), Gh(e, t, a, n);
  } else {
    a = Dh(n, t.legacyContext), s = Uh(e, t, n, r, a);
    var o = zi !== 0;
    if (typeof s == "object" && s !== null && typeof s.render == "function" && s.$$typeof === void 0) Oh(s, n, r, a), Gh(e, t, s, n);
    else if (o) {
      r = t.treeContext, t.treeContext = ou(r, 1, 0);
      try {
        _t(e, t, s);
      } finally {
        t.treeContext = r;
      }
    } else _t(e, t, s);
  }
  else if (typeof n == "string") {
    switch (s = t.blockedSegment, a = Ik(s.chunks, n, r, e.responseState, s.formatContext), s.lastPushedText = !1, o = s.formatContext, s.formatContext = Lk(o, n, r), cu(e, t, a), s.formatContext = o, n) {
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
        s.chunks.push(zk, ye(n), Rk);
    }
    s.lastPushedText = !1;
  } else {
    switch (n) {
      case Fw:
      case Aw:
      case F1:
      case I1:
      case A1:
        _t(e, t, r.children);
        return;
      case P1:
        _t(e, t, r.children);
        return;
      case Tw:
        throw Error(ge(343));
      case D1:
        e: {
          n = t.blockedBoundary, s = t.blockedSegment, a = r.fallback, r = r.children, o = /* @__PURE__ */ new Set();
          var l = { id: null, rootSegmentID: -1, parentFlushed: !1, pendingTasks: 0, forceClientRender: !1, completedSegments: [], byteSize: 0, fallbackAbortableTasks: o, errorDigest: null }, c = Fo(e, s.chunks.length, l, s.formatContext, !1, !1);
          s.children.push(c), s.lastPushedText = !1;
          var u = Fo(e, 0, null, s.formatContext, !1, !1);
          u.parentFlushed = !0, t.blockedBoundary = l, t.blockedSegment = u;
          try {
            if (cu(
              e,
              t,
              r
            ), u.lastPushedText && u.textEmbedded && u.chunks.push(Md), u.status = 1, zo(l, u), l.pendingTasks === 0) break e;
          } catch (f) {
            u.status = 4, l.forceClientRender = !0, l.errorDigest = Ri(e, f);
          } finally {
            t.blockedBoundary = n, t.blockedSegment = s;
          }
          t = Td(e, a, n, c, o, t.legacyContext, t.context, t.treeContext), e.pingedTasks.push(t);
        }
        return;
    }
    if (typeof n == "object" && n !== null) switch (n.$$typeof) {
      case _1:
        if (r = Uh(e, t, n.render, r, s), zi !== 0) {
          n = t.treeContext, t.treeContext = ou(n, 1, 0);
          try {
            _t(e, t, r);
          } finally {
            t.treeContext = n;
          }
        } else _t(e, t, r);
        return;
      case O1:
        n = n.type, r = Zh(n, r), lu(e, t, n, r, s);
        return;
      case z1:
        if (s = r.children, n = n._context, r = r.value, a = n._currentValue, n._currentValue = r, o = Nr, Nr = r = { parent: o, depth: o === null ? 0 : o.depth + 1, context: n, parentValue: a, value: r }, t.context = r, _t(e, t, s), e = Nr, e === null) throw Error(ge(403));
        r = e.parentValue, e.context._currentValue = r === Iw ? e.context._defaultValue : r, e = Nr = e.parent, t.context = e;
        return;
      case R1:
        r = r.children, r = r(n._currentValue), _t(e, t, r);
        return;
      case Cd:
        s = n._init, n = s(n._payload), r = Zh(n, r), lu(e, t, n, r, void 0);
        return;
    }
    throw Error(ge(
      130,
      n == null ? n : typeof n,
      ""
    ));
  }
}
function _t(e, t, n) {
  if (t.node = n, typeof n == "object" && n !== null) {
    switch (n.$$typeof) {
      case Nw:
        lu(e, t, n.type, n.props, n.ref);
        return;
      case T1:
        throw Error(ge(257));
      case Cd:
        var r = n._init;
        n = r(n._payload), _t(e, t, n);
        return;
    }
    if (iu(n)) {
      Vh(e, t, n);
      return;
    }
    if (n === null || typeof n != "object" ? r = null : (r = _h && n[_h] || n["@@iterator"], r = typeof r == "function" ? r : null), r && (r = r.call(n))) {
      if (n = r.next(), !n.done) {
        var s = [];
        do
          s.push(n.value), n = r.next();
        while (!n.done);
        Vh(e, t, s);
      }
      return;
    }
    throw e = Object.prototype.toString.call(n), Error(ge(31, e === "[object Object]" ? "object with keys {" + Object.keys(n).join(", ") + "}" : e));
  }
  typeof n == "string" ? (r = t.blockedSegment, r.lastPushedText = Nh(t.blockedSegment.chunks, n, e.responseState, r.lastPushedText)) : typeof n == "number" && (r = t.blockedSegment, r.lastPushedText = Nh(t.blockedSegment.chunks, "" + n, e.responseState, r.lastPushedText));
}
function Vh(e, t, n) {
  for (var r = n.length, s = 0; s < r; s++) {
    var a = t.treeContext;
    t.treeContext = ou(a, r, s);
    try {
      cu(e, t, n[s]);
    } finally {
      t.treeContext = a;
    }
  }
}
function cu(e, t, n) {
  var r = t.blockedSegment.formatContext, s = t.legacyContext, a = t.context;
  try {
    return _t(e, t, n);
  } catch (c) {
    if (Nd(), typeof c == "object" && c !== null && typeof c.then == "function") {
      n = c;
      var o = t.blockedSegment, l = Fo(e, o.chunks.length, null, o.formatContext, o.lastPushedText, !0);
      o.children.push(l), o.lastPushedText = !1, e = Td(e, t.node, t.blockedBoundary, l, t.abortSet, t.legacyContext, t.context, t.treeContext).ping, n.then(e, e), t.blockedSegment.formatContext = r, t.legacyContext = s, t.context = a, To(a);
    } else throw t.blockedSegment.formatContext = r, t.legacyContext = s, t.context = a, To(a), c;
  }
}
function Uw(e) {
  var t = e.blockedBoundary;
  e = e.blockedSegment, e.status = 3, V1(this, t, e);
}
function Z1(e, t, n) {
  var r = e.blockedBoundary;
  e.blockedSegment.status = 3, r === null ? (t.allPendingTasks--, t.status !== 2 && (t.status = 2, t.destination !== null && t.destination.close())) : (r.pendingTasks--, r.forceClientRender || (r.forceClientRender = !0, e = n === void 0 ? Error(ge(432)) : n, r.errorDigest = t.onError(e), r.parentFlushed && t.clientRenderedBoundaries.push(r)), r.fallbackAbortableTasks.forEach(function(s) {
    return Z1(s, t, n);
  }), r.fallbackAbortableTasks.clear(), t.allPendingTasks--, t.allPendingTasks === 0 && (r = t.onAllReady, r()));
}
function zo(e, t) {
  if (t.chunks.length === 0 && t.children.length === 1 && t.children[0].boundary === null) {
    var n = t.children[0];
    n.id = t.id, n.parentFlushed = !0, n.status === 1 && zo(e, n);
  } else e.completedSegments.push(t);
}
function V1(e, t, n) {
  if (t === null) {
    if (n.parentFlushed) {
      if (e.completedRootSegment !== null) throw Error(ge(389));
      e.completedRootSegment = n;
    }
    e.pendingRootTasks--, e.pendingRootTasks === 0 && (e.onShellError = ti, t = e.onShellReady, t());
  } else t.pendingTasks--, t.forceClientRender || (t.pendingTasks === 0 ? (n.parentFlushed && n.status === 1 && zo(t, n), t.parentFlushed && e.completedBoundaries.push(t), t.fallbackAbortableTasks.forEach(Uw, e), t.fallbackAbortableTasks.clear()) : n.parentFlushed && n.status === 1 && (zo(t, n), t.completedSegments.length === 1 && t.parentFlushed && e.partialBoundaries.push(t)));
  e.allPendingTasks--, e.allPendingTasks === 0 && (e = e.onAllReady, e());
}
function Q1(e) {
  if (e.status !== 2) {
    var t = Nr, n = Jl.current;
    Jl.current = Hh;
    var r = Va;
    Va = e.responseState;
    try {
      var s = e.pingedTasks, a;
      for (a = 0; a < s.length; a++) {
        var o = s[a], l = e, c = o.blockedSegment;
        if (c.status === 0) {
          To(o.context);
          try {
            _t(l, o, o.node), c.lastPushedText && c.textEmbedded && c.chunks.push(Md), o.abortSet.delete(o), c.status = 1, V1(l, o.blockedBoundary, c);
          } catch (g) {
            if (Nd(), typeof g == "object" && g !== null && typeof g.then == "function") {
              var u = o.ping;
              g.then(u, u);
            } else {
              o.abortSet.delete(o), c.status = 4;
              var f = o.blockedBoundary, h = g, d = Ri(l, h);
              if (f === null ? Io(l, h) : (f.pendingTasks--, f.forceClientRender || (f.forceClientRender = !0, f.errorDigest = d, f.parentFlushed && l.clientRenderedBoundaries.push(f))), l.allPendingTasks--, l.allPendingTasks === 0) {
                var y = l.onAllReady;
                y();
              }
            }
          } finally {
          }
        }
      }
      s.splice(0, a), e.destination !== null && Ad(e, e.destination);
    } catch (g) {
      Ri(e, g), Io(e, g);
    } finally {
      Va = r, Jl.current = n, n === Hh && To(t);
    }
  }
}
function ga(e, t, n) {
  switch (n.parentFlushed = !0, n.status) {
    case 0:
      var r = n.id = e.nextSegmentId++;
      return n.lastPushedText = !1, n.textEmbedded = !1, e = e.responseState, te(t, _k), te(t, e.placeholderPrefix), e = ye(r.toString(16)), te(t, e), Ne(t, Dk);
    case 1:
      n.status = 2;
      var s = !0;
      r = n.chunks;
      var a = 0;
      n = n.children;
      for (var o = 0; o < n.length; o++) {
        for (s = n[o]; a < s.index; a++) te(t, r[a]);
        s = dl(e, t, s);
      }
      for (; a < r.length - 1; a++) te(t, r[a]);
      return a < r.length && (s = Ne(t, r[a])), s;
    default:
      throw Error(ge(390));
  }
}
function dl(e, t, n) {
  var r = n.boundary;
  if (r === null) return ga(e, t, n);
  if (r.parentFlushed = !0, r.forceClientRender) r = r.errorDigest, Ne(t, Wk), te(t, Hk), r && (te(t, Gk), te(t, ye(Xe(r))), te(t, Uk)), Ne(t, Zk), ga(e, t, n);
  else if (0 < r.pendingTasks) {
    r.rootSegmentID = e.nextSegmentId++, 0 < r.completedSegments.length && e.partialBoundaries.push(r);
    var s = e.responseState, a = s.nextSuspenseID++;
    s = Q(s.boundaryPrefix + a.toString(16)), r = r.id = s, Rh(t, e.responseState, r), ga(e, t, n);
  } else if (r.byteSize > e.progressiveChunkSize) r.rootSegmentID = e.nextSegmentId++, e.completedBoundaries.push(r), Rh(t, e.responseState, r.id), ga(e, t, n);
  else {
    if (Ne(t, Pk), n = r.completedSegments, n.length !== 1) throw Error(ge(391));
    dl(e, t, n[0]);
  }
  return Ne(t, Kk);
}
function Qh(e, t, n) {
  return mw(t, e.responseState, n.formatContext, n.id), dl(e, t, n), gw(t, n.formatContext);
}
function Yh(e, t, n) {
  for (var r = n.completedSegments, s = 0; s < r.length; s++) Y1(e, t, n, r[s]);
  if (r.length = 0, e = e.responseState, r = n.id, n = n.rootSegmentID, te(t, e.startInlineScript), e.sentCompleteBoundaryFunction ? te(t, $w) : (e.sentCompleteBoundaryFunction = !0, te(t, vw)), r === null) throw Error(ge(395));
  return n = ye(n.toString(16)), te(t, r), te(t, jw), te(t, e.segmentPrefix), te(t, n), Ne(t, bw);
}
function Y1(e, t, n, r) {
  if (r.status === 2) return !0;
  var s = r.id;
  if (s === -1) {
    if ((r.id = n.rootSegmentID) === -1) throw Error(ge(392));
    return Qh(e, t, r);
  }
  return Qh(e, t, r), e = e.responseState, te(t, e.startInlineScript), e.sentCompleteSegmentFunction ? te(t, xw) : (e.sentCompleteSegmentFunction = !0, te(t, yw)), te(t, e.segmentPrefix), s = ye(s.toString(16)), te(t, s), te(t, kw), te(t, e.placeholderPrefix), te(t, s), Ne(t, ww);
}
function Ad(e, t) {
  zt = new Uint8Array(512), Rt = 0;
  try {
    var n = e.completedRootSegment;
    if (n !== null && e.pendingRootTasks === 0) {
      dl(e, t, n), e.completedRootSegment = null;
      var r = e.responseState.bootstrapChunks;
      for (n = 0; n < r.length - 1; n++) te(t, r[n]);
      n < r.length && Ne(t, r[n]);
    }
    var s = e.clientRenderedBoundaries, a;
    for (a = 0; a < s.length; a++) {
      var o = s[a];
      r = t;
      var l = e.responseState, c = o.id, u = o.errorDigest, f = o.errorMessage, h = o.errorComponentStack;
      if (te(r, l.startInlineScript), l.sentClientRenderFunction ? te(r, Mw) : (l.sentClientRenderFunction = !0, te(
        r,
        Sw
      )), c === null) throw Error(ge(395));
      te(r, c), te(r, Cw), (u || f || h) && (te(r, Ql), te(r, ye(Yl(u || "")))), (f || h) && (te(r, Ql), te(r, ye(Yl(f || "")))), h && (te(r, Ql), te(r, ye(Yl(h)))), Ne(r, Lw);
    }
    s.splice(0, a);
    var d = e.completedBoundaries;
    for (a = 0; a < d.length; a++) Yh(e, t, d[a]);
    d.splice(0, a), Mh(t), zt = new Uint8Array(512), Rt = 0;
    var y = e.partialBoundaries;
    for (a = 0; a < y.length; a++) {
      var g = y[a];
      e: {
        s = e, o = t;
        var x = g.completedSegments;
        for (l = 0; l < x.length; l++) if (!Y1(
          s,
          o,
          g,
          x[l]
        )) {
          l++, x.splice(0, l);
          var M = !1;
          break e;
        }
        x.splice(0, l), M = !0;
      }
      if (!M) {
        e.destination = null, a++, y.splice(0, a);
        return;
      }
    }
    y.splice(0, a);
    var p = e.completedBoundaries;
    for (a = 0; a < p.length; a++) Yh(e, t, p[a]);
    p.splice(0, a);
  } finally {
    Mh(t), e.allPendingTasks === 0 && e.pingedTasks.length === 0 && e.clientRenderedBoundaries.length === 0 && e.completedBoundaries.length === 0 && t.close();
  }
}
function Jh(e, t) {
  try {
    var n = e.abortableTasks;
    n.forEach(function(r) {
      return Z1(r, e, t);
    }), n.clear(), e.destination !== null && Ad(e, e.destination);
  } catch (r) {
    Ri(e, r), Io(e, r);
  }
}
jd.renderToReadableStream = function(e, t) {
  return new Promise(function(n, r) {
    var s, a, o = new Promise(function(f, h) {
      a = f, s = h;
    }), l = Hw(e, Mk(t ? t.identifierPrefix : void 0, t ? t.nonce : void 0, t ? t.bootstrapScriptContent : void 0, t ? t.bootstrapScripts : void 0, t ? t.bootstrapModules : void 0), Ck(t ? t.namespaceURI : void 0), t ? t.progressiveChunkSize : void 0, t ? t.onError : void 0, a, function() {
      var f = new ReadableStream({ type: "bytes", pull: function(h) {
        if (l.status === 1) l.status = 2, L1(h, l.fatalError);
        else if (l.status !== 2 && l.destination === null) {
          l.destination = h;
          try {
            Ad(l, h);
          } catch (d) {
            Ri(l, d), Io(l, d);
          }
        }
      }, cancel: function() {
        Jh(l);
      } }, { highWaterMark: 0 });
      f.allReady = o, n(f);
    }, function(f) {
      o.catch(function() {
      }), r(f);
    }, s);
    if (t && t.signal) {
      var c = t.signal, u = function() {
        Jh(l, c.reason), c.removeEventListener("abort", u);
      };
      c.addEventListener("abort", u);
    }
    Q1(l);
  });
};
jd.version = "18.3.1";
var Ns, J1;
Ns = Es, J1 = jd;
Ns.version;
Ns.renderToString;
var Gw = Ns.renderToStaticMarkup;
Ns.renderToNodeStream;
Ns.renderToStaticNodeStream;
J1.renderToReadableStream;
const Zw = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], qh = 255 / 31;
async function ds(e, { size: t = 0, width: n = t, height: r = t, alpha: s }) {
  const a = Gw(e).replace("<svg ", `<svg width="${n}" height="${r}" `), o = new Image();
  o.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(a)}`, await o.decode();
  const l = document.createElement("canvas");
  l.width = n, l.height = r;
  const c = l.getContext("2d", { willReadFrequently: !0 });
  if (!c) return o.src;
  c.drawImage(o, 0, 0, n, r);
  const u = c.getImageData(0, 0, n, r), f = u.data;
  for (let h = 0; h < r; h++)
    for (let d = 0; d < n; d++) {
      const y = (h * n + d) * 4, g = Zw[(h & 3) * 4 + (d & 3)] / 16 - 0.47, x = f[y + 3];
      {
        if (x < 128) {
          f[y + 3] = 0;
          continue;
        }
        f[y + 3] = 255;
        for (let M = 0; M < 3; M++) f[y + M] = Math.min(255, Math.round(Math.round(f[y + M] / qh + g) * qh));
      }
    }
  return c.putImageData(u, 0, 0), l.toDataURL("image/png");
}
const Xh = "(max-width: 640px), (max-height: 500px) and (pointer: coarse)";
function q1() {
  const [e, t] = z.useState(() => typeof window < "u" && window.matchMedia(Xh).matches);
  return z.useEffect(() => {
    const n = window.matchMedia(Xh), r = () => t(n.matches);
    return n.addEventListener("change", r), () => n.removeEventListener("change", r);
  }, []), e;
}
function _e(e) {
  let t = e >>> 0;
  return () => {
    t = t + 1831565813 >>> 0;
    let n = t;
    return n = Math.imul(n ^ n >>> 15, n | 1), n ^= n + Math.imul(n ^ n >>> 7, n | 61), ((n ^ n >>> 14) >>> 0) / 4294967296;
  };
}
const _i = 56, Ro = 28, vn = 3, xt = (vn / 2) ** 2, Vw = 2 / vn, Ze = { x0: -21, x1: 16, y0: -8.5, y1: 18.5 }, X1 = 34, Fd = (Ze.x1 - Ze.x0) * vn, fl = (Ze.y1 - Ze.y0) * vn, eg = 300, Id = 40, Qw = fl * (_i / 2) + Id, zn = (Fd + fl) * (_i / 2) + Id * 2, Wr = (Fd + fl) * (Ro / 2) + X1 + eg + Id;
function mi(e, t) {
  return { x: Qw + (e - t) * _i / 2, y: eg + (e + t) * Ro / 2 };
}
const tg = (e, t) => ({ u: (e - Ze.x0) * vn, v: (Ze.y1 - t) * vn }), ie = (e, t) => {
  const n = tg(e, t);
  return mi(n.u, n.v);
}, ep = (e) => -6.75 + 0.18 * Math.sin(e * 0.9) + (e > 6 ? (e - 6) * 0.14 : 0), ql = (e) => -12.6 + 0.4 * Math.sin(e / 1.7), Xl = (e) => 3.6 + 0.45 * Math.sin(e / 2), ya = 0.42;
function Ht(e, t) {
  return t < ep(e) || Math.abs(e - ql(t)) < ya || t < 12.5 && Math.abs(e - Xl(t)) < ya ? "water" : t < ep(e) + 0.35 || Math.abs(e - ql(t)) < ya + 0.35 || t < 12.5 && Math.abs(e - Xl(t)) < ya + 0.35 ? "shore" : e > -1.6 && e < 0.8 && t > -7.8 && t < -7.15 || Math.abs(e - ql(t)) < 1.6 || t < 12.5 && Math.abs(e - Xl(t)) < 1.5 || e > -10.8 && e < -9.1 && t > -2.8 && t < -0.4 ? "park" : e > -1.8 && e < 1.8 && t > -6.2 && t < -2.6 ? "paved" : "grass";
}
const tp = (e, t) => Ht(e, t) === "water", np = 0.2;
function Yw() {
  const e = (n, r) => [n, r].sort().join("|"), t = /* @__PURE__ */ new Map();
  for (const n of wn)
    for (let r = 1; r < n.stations.length; r++) {
      const s = e(n.stations[r - 1].name, n.stations[r].name);
      t.set(s, [...t.get(s) ?? [], n.id]);
    }
  return wn.map((n) => {
    const r = n.stations.map((a, o) => {
      let l = 0, c = 0;
      for (const u of [o - 1, o + 1]) {
        if (u < 0 || u >= n.stations.length) continue;
        const f = n.stations[u], h = t.get(e(a.name, f.name)) ?? [];
        if (h.length < 2) continue;
        const d = f.x - a.x, y = f.y - a.y, g = Math.hypot(d, y) || 1, x = h.indexOf(n.id) === 0 ? 1 : -1;
        l = -y / g * np * x, c = d / g * np * x;
      }
      return { x: a.x + l, y: a.y + c };
    }), s = [0];
    for (let a = 1; a < r.length; a++) s.push(s[a - 1] + Math.hypot(r[a].x - r[a - 1].x, r[a].y - r[a - 1].y));
    return { line: n, pts: r, cum: s };
  });
}
function gn(e, t) {
  const n = Math.max(0, Math.min(e.cum[e.cum.length - 1], t));
  let r = 0;
  for (; r < e.cum.length - 2 && e.cum[r + 1] < n; ) r++;
  const s = e.pts[r], a = e.pts[r + 1], o = e.cum[r + 1] - e.cum[r] || 1, l = (n - e.cum[r]) / o;
  return { x: s.x + (a.x - s.x) * l, y: s.y + (a.y - s.y) * l, hx: (a.x - s.x) / o, hy: (a.y - s.y) / o };
}
const Ut = 0.1, xa = (e, t, n, r, s) => {
  const a = 1 - s;
  return {
    x: a * a * a * e.x + 3 * a * a * s * t.x + 3 * a * s * s * n.x + s * s * s * r.x,
    y: a * a * a * e.y + 3 * a * a * s * t.y + 3 * a * s * s * n.y + s * s * s * r.y
  };
};
function _o(e, t, n, r) {
  const s = gn(e, t), a = { x: s.hx * n, y: s.hy * n }, o = { x: -a.y, y: a.x }, l = { x: s.x + o.x * Ut, y: s.y + o.y * Ut }, c = { x: s.x - o.x * Ut, y: s.y - o.y * Ut }, u = [];
  if (!r) {
    const M = { x: s.x + a.x * 0.28, y: s.y + a.y * 0.28 };
    for (let p = 1; p <= 10; p++) u.push(xa(l, { x: l.x + a.x * 0.14, y: l.y + a.y * 0.14 }, { x: M.x + o.x * Ut, y: M.y + o.y * Ut }, M, p / 10));
    for (let p = 1; p < 10; p++) u.push(xa(M, { x: M.x - o.x * Ut, y: M.y - o.y * Ut }, { x: c.x + a.x * 0.14, y: c.y + a.y * 0.14 }, c, p / 10));
    return u;
  }
  const f = 0.5, h = 0.7, d = { x: s.x + a.x * h, y: s.y + a.y * h }, y = { x: d.x + o.x * f, y: d.y + o.y * f }, g = { x: d.x - o.x * f, y: d.y - o.y * f }, x = h / 2;
  for (let M = 1; M <= 12; M++) u.push(xa(l, { x: l.x + a.x * x, y: l.y + a.y * x }, { x: y.x - a.x * x, y: y.y - a.y * x }, y, M / 12));
  for (let M = 1; M < 24; M++) {
    const p = Math.PI / 2 - Math.PI * M / 24;
    u.push({ x: d.x + (a.x * Math.cos(p) + o.x * Math.sin(p)) * f, y: d.y + (a.y * Math.cos(p) + o.y * Math.sin(p)) * f });
  }
  for (let M = 0; M < 12; M++) u.push(xa(g, { x: g.x - a.x * x, y: g.y - a.y * x }, { x: c.x + a.x * x, y: c.y + a.y * x }, c, M / 12));
  return u;
}
function rp(e, t) {
  const n = e.cum[t[0]], r = e.cum[t[1]], s = e.cum.length - 1, a = [], o = 0.04;
  for (let f = n; f <= r + 1e-6; f += o) {
    const h = gn(e, Math.min(f, r));
    a.push({ x: h.x - h.hy * Ut, y: h.y + h.hx * Ut, d: Math.min(f, r), dir: 1 });
  }
  const [l, c] = ng(e);
  for (const f of _o(e, r, 1, t[1] === s && c)) a.push({ ...f, d: r, dir: 0 });
  for (let f = r; f >= n - 1e-6; f -= o) {
    const h = gn(e, Math.max(f, n));
    a.push({ x: h.x + h.hy * Ut, y: h.y - h.hx * Ut, d: Math.max(f, n), dir: -1 });
  }
  for (const f of _o(e, n, -1, t[0] === 0 && l)) a.push({ ...f, d: n, dir: 0 });
  const u = [0];
  for (let f = 1; f < a.length; f++) u.push(u[f - 1] + Math.hypot(a[f].x - a[f - 1].x, a[f].y - a[f - 1].y));
  return u.push(u[u.length - 1] + Math.hypot(a[0].x - a[a.length - 1].x, a[0].y - a[a.length - 1].y)), { pts: a, cum: u };
}
function ng(e) {
  const t = (r) => wn.some((s) => s.id !== e.line.id && s.stations.some((a) => a.name === r)), n = e.line.stations;
  return [!t(n[0].name), !t(n[n.length - 1].name)];
}
const Qa = (e) => {
  const [t, n] = ng(e);
  return [t ? _o(e, 0, -1, !0) : null, n ? _o(e, e.cum[e.cum.length - 1], 1, !0) : null].filter((r) => r !== null);
};
function Jw(e, t) {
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
const qw = (e, t) => e === "landmark" || e === "barn" ? 90 : e === "home" ? t * 0.45 : e === "broad" ? t * 0.5 : e === "cedar" ? t * 0.22 : e === "building" ? 46 : e === "tower" ? 26 : 28 * t, Xw = /* @__PURE__ */ new Set(["Bloor-Yonge"]);
function ev() {
  const e = _e(51015), t = Yw(), n = [];
  for (let C = 0; C < Fd; C++)
    for (let T = 0; T < fl; T++) {
      const D = Ze.x0 + (C + 0.5) / vn, $ = Ze.y1 - (T + 0.5) / vn;
      n.push({ x: D, y: $, kind: Ht(D, $), shade: e() });
    }
  const r = (C, T, D, $, F, L = 60) => {
    for (let G = 0, V = 0; V < T && G < T * L; G++) {
      const J = Ze.x0 + 0.4 + e() * (Ze.x1 - Ze.x0 - 0.8), q = Ze.y0 + 0.4 + e() * (Ze.y1 - Ze.y0 - 0.8), oe = Ht(J, q);
      if (oe === "water" || oe === "shore" || !F(J, q) || !h(J, q, $ * Vw) || c(J, q, 0.45) || y(J, q, 0.6)) continue;
      const pe = D();
      u(C, J, q, pe) || (f.push({ kind: C, x: J, y: q, size: pe, seed: Math.floor(e() * 1e9) }), V++);
    }
  }, s = [];
  for (const C of t) {
    const T = C.cum[C.cum.length - 1];
    for (let D = 0; D <= T; D += 0.2) {
      const $ = gn(C, D), F = ie($.x, $.y);
      s.push({ x: F.x, y: F.y, gx: $.x, gy: $.y });
    }
    for (const D of Qa(C))
      for (let $ = 0; $ < D.length; $ += 3) {
        const F = ie(D[$].x, D[$].y);
        s.push({ x: F.x, y: F.y, gx: D[$].x, gy: D[$].y });
      }
  }
  const a = (C, T, D, $) => {
    const F = $.x - D.x, L = $.y - D.y, G = Math.max(0, Math.min(1, ((C - D.x) * F + (T - D.y) * L) / (F * F + L * L || 1)));
    return Math.hypot(D.x + F * G - C, D.y + L * G - T);
  }, o = t.flatMap((C) => [{ id: C.line.id, main: !0, ps: C.pts }, ...Qa(C).map((T) => ({ id: C.line.id, main: !1, ps: T }))]), l = (C, T, D) => Math.min(
    ...o.filter(($) => !($.main && $.id === D)).map(({ ps: $ }) => $.slice(1).reduce((F, L, G) => Math.min(F, a(C, T, $[G], L)), 1 / 0))
  ), c = (C, T, D) => s.some(($) => Math.abs($.gx - C) < D && Math.abs($.gy - T) < D && Math.hypot($.gx - C, $.gy - T) < D), u = (C, T, D, $) => {
    const F = ie(T, D), L = Jw(C, $), G = qw(C, $);
    return s.some((V) => V.y < F.y + 4 && V.y > F.y - L - 10 && Math.abs(V.x - F.x) < G / 2 + 14);
  }, f = [], h = (C, T, D) => f.every(($) => Math.hypot($.x - C, $.y - T) > D), d = Sx(), y = (C, T, D) => d.some(($) => Math.hypot($.x - C, $.y - T) < D);
  f.push({ kind: "tower", x: -1.55, y: -6.25, size: 300, seed: 1 });
  const g = [], x = (C, T, D, $, F, L) => {
    for (const [G, V] of [[0, 0], ...L]) {
      const J = D + G, q = $ + V, oe = Ht(J, q);
      if (oe === "water" || oe === "shore" || c(J, q, 0.45) || y(J, q, 0.55)) continue;
      f.push({ kind: "home", x: J, y: q, size: F, seed: C === "mason" ? 7 : 11, who: C });
      const pe = ie(J, q);
      g.push({ who: C, label: T, x: pe.x, y: pe.y - F - 18 });
      return;
    }
  }, M = (C, T) => Array.from({ length: 14 }, (D, $) => [C * ($ + 1) * 0.15, T * ($ + 1) * 0.15]);
  x("mason", "", -2.9, 1, 72, M(-0.4, 1)), x("jane", "", 2.6, 6.9, 112, M(0.6, 1));
  const p = (C, T, D, $, F, L) => {
    for (const [G, V] of [[0, 0], ...L]) {
      const J = D + G, q = $ + V, oe = Ht(J, q);
      if (!(oe === "water" || oe === "shore" || c(J, q, 0.45) || y(J, q, 0.55) || !h(J, q, 0.6))) {
        f.push({ kind: "landmark", x: J, y: q, size: F, seed: 3, which: C });
        return;
      }
    }
  };
  p("tsp", "Trinity-St. Paul's · Tafelmusik", -2.55, -0.6, 78, M(-0.2, -0.6)), p("dome", "SkyDome", -2.55, -6.05, 40, M(-0.3, 0.2)), r("building", Math.round(26 * xt), () => 40 + e() * 120, 0.42, (C, T) => Ht(C, T) === "paved", 200);
  const m = (C, T) => Ht(C, T) === "park";
  r("broad", Math.round(150 * xt), () => 90 + e() * 70, 0.5, m), r("cedar", Math.round(40 * xt), () => 120 + e() * 70, 0.5, m), r("broad", Math.round(80 * xt), () => 80 + e() * 60, 0.8, (C, T) => Ht(C, T) === "grass"), r("cedar", Math.round(15 * xt), () => 110 + e() * 60, 0.9, (C, T) => Ht(C, T) === "grass");
  const k = (C, T) => Ht(C, T) === "grass";
  r("barn", Math.round(5 * xt), () => 30 + e() * 8, 1.4, k, 300), r("fence", Math.round(22 * xt), () => 0.9 + e() * 0.5, 0.7, k), r("flock", Math.round(10 * xt), () => 0.85 + e() * 0.3, 1, k), r("hay", Math.round(22 * xt), () => 0.8 + e() * 0.3, 0.5, k), r("flowers", Math.round(110 * xt), () => 0.7 + e() * 0.6, 0.35, (C, T) => Ht(C, T) !== "paved"), r("boulder", Math.round(70 * xt), () => 0.6 + e() * 0.7, 0.5, () => !0), r("stack", Math.round(14 * xt), () => 0.7 + e() * 0.4, 0.6, m), r("fern", Math.round(160 * xt), () => 0.7 + e() * 0.6, 0.3, () => !0);
  const S = [], j = /* @__PURE__ */ new Set();
  for (const C of t)
    C.line.stations.forEach((T, D) => {
      var K;
      if (j.has(T.name)) return;
      j.add(T.name);
      const $ = gn(C, C.cum[D]), F = ((K = d.find((Z) => Z.name === T.name)) == null ? void 0 : K.lines) ?? [C.line.id], L = { x: -$.hy, y: $.hx }, G = ie($.x + L.x * 0.5, $.y + L.y * 0.5), V = ie($.x - L.x * 0.5, $.y - L.y * 0.5), J = G.y < V.y ? 1 : -1, q = D === 0 || D === C.line.stations.length - 1, oe = F.length > 1 || q, pe = oe ? 0.46 : 0.3, je = (Z, ee, le) => {
        const Pe = $.x + $.hx * le - $.hy * Z * (0.52 + ee), Ue = $.y + $.hy * le + $.hx * Z * (0.52 + ee);
        if (tp(Pe, Ue)) return !1;
        for (const _n of [-pe, -pe / 2, 0, pe / 2, pe])
          for (const Ui of [0.38, 0.52, 0.66]) {
            const pr = Ui + ee, Gr = $.x + $.hx * (_n + le) - $.hy * Z * pr, As = $.y + $.hy * (_n + le) + $.hx * Z * pr;
            if (l(Gr, As, C.line.id) < 0.35 || l(Gr, As) < 0.27) return !1;
          }
        return !0;
      }, ve = -J, He = [0, pe + 0.4, -(pe + 0.4)].flatMap(
        (Z) => [0, 0.2, 0.35, 0.5, 0.7].flatMap((ee) => [
          [J, ee, Z],
          [ve, ee, Z]
        ])
      ), v = Xw.has(T.name) ? void 0 : He.find(([Z, ee, le]) => je(Z, ee, le)), [I, P, b] = v ?? [J, 0, 0];
      S.push({ name: T.name, lines: F, x: $.x, y: $.y, hx: $.hx, hy: $.hy, side: I, shift: P, slide: b, major: oe, bare: !v, label: { dx: 0, dy: -42 } });
    });
  const E = 1 / (0.72 * 0.62), R = (C) => (C.name.length * 7.4 + C.lines.length * 10 + 12) * E, N = 16 * E, Y = g.filter((C) => C.label).map((C) => ({ x0: C.x - 30 * E, y0: C.y - 18 * E, x1: C.x + 30 * E, y1: C.y })), O = S.filter((C) => !C.bare).flatMap(
    (C) => [-0.3, 0, 0.3].map((T) => {
      const D = 0.52 + C.shift;
      return ie(C.x + C.hx * (T + C.slide) - C.hy * C.side * D, C.y + C.hy * (T + C.slide) + C.hx * C.side * D);
    })
  ), B = t.flatMap((C) => {
    const T = C.cum[C.cum.length - 1], D = [];
    for (let $ = 0; $ <= T; $ += 0.04) {
      const F = gn(C, $);
      for (const L of [-0.18, 0, 0.18]) D.push(ie(F.x - F.hy * L, F.y + F.hx * L));
    }
    for (const $ of Qa(C)) for (const F of $) D.push(ie(F.x, F.y));
    return D;
  }), se = [...S].sort((C, T) => Number(T.major) - Number(C.major));
  for (const C of se) {
    const T = ie(C.x, C.y), D = R(C), $ = N, F = [];
    for (const V of [1, 1.7])
      F.push(
        [0, -(30 * V + $ / 2)],
        [D / 2 + 14 * V, -(18 * V + $ / 2)],
        [-(D / 2 + 14 * V), -(18 * V + $ / 2)],
        [D / 2 + 22 * V, 0],
        [-(D / 2 + 22 * V), 0],
        [D / 2 + 14 * V, 18 * V + $ / 2],
        [-(D / 2 + 14 * V), 18 * V + $ / 2],
        [0, 30 * V + $ / 2]
      );
    let L = F[0], G = 1 / 0;
    F.forEach(([V, J], q) => {
      const oe = { x0: T.x + V - D / 2 - 4, y0: T.y + J - $ / 2 - 4, x1: T.x + V + D / 2 + 4, y1: T.y + J + $ / 2 + 4 }, pe = (ve) => ve.x > oe.x0 && ve.x < oe.x1 && ve.y > oe.y0 && ve.y < oe.y1;
      let je = q * 2;
      for (const ve of B) pe(ve) && (je += 1);
      for (const ve of O) pe(ve) && (je += 10);
      for (const ve of Y) oe.x0 < ve.x1 && oe.x1 > ve.x0 && oe.y0 < ve.y1 && oe.y1 > ve.y0 && (je += 60);
      je < G && (G = je, L = [V, J]);
    }), C.label = { dx: L[0], dy: L[1] }, Y.push({ x0: T.x + L[0] - D / 2, y0: T.y + L[1] - $ / 2, x1: T.x + L[0] + D / 2, y1: T.y + L[1] + $ / 2 });
  }
  for (const C of S) {
    if (e() > 0.35 || C.bare) continue;
    const T = { x: -C.hy * C.side, y: C.hx * C.side }, D = C.x + T.x * (0.62 + C.shift) + C.hx * (0.75 + C.slide), $ = C.y + T.y * (0.62 + C.shift) + C.hy * (0.75 + C.slide);
    !tp(D, $) && !u("lantern", D, $, 0.8) && f.push({ kind: "lantern", x: D, y: $, size: 0.8, seed: 0 });
  }
  r("lantern", Math.round(30 * xt), () => 0.8 + e() * 0.25, 0.8, m), f.sort((C, T) => ie(C.x, C.y).y - ie(T.x, T.y).y);
  const ae = f.filter((C) => C.kind === "lantern").map((C) => {
    const T = ie(C.x, C.y);
    return { x: T.x, y: T.y - 39 * C.size };
  }), ne = f.flatMap((C) => {
    const T = ie(C.x, C.y);
    return C.kind === "building" ? [{ x: T.x, y: T.y - C.size - 11 }] : C.kind === "tower" ? [{ x: T.x + 9, y: T.y - C.size * 0.7 }] : C.kind === "home" && C.who === "mason" ? [{ x: T.x, y: T.y - C.size - 13 }] : C.kind === "landmark" && C.which === "dome" ? [{ x: T.x, y: T.y - 66 }] : C.kind === "landmark" && C.which === "tsp" ? [{ x: T.x + 8, y: T.y - 44 }] : C.kind === "barn" ? [{ x: T.x, y: T.y - C.size - 22 }] : [];
  });
  return { tiles: n, tracks: t, stations: S, things: f, lights: ae, homes: g, perches: ne };
}
const rg = "http://www.w3.org/2000/svg", sp = {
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
}, ip = {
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
}, Oe = (e) => e.map((t) => `${t.x.toFixed(1)},${t.y.toFixed(1)}`).join(" "), tv = (e, t) => `M${e},${t - Ro / 2 - 0.6} L${e + _i / 2 + 1},${t} L${e},${t + Ro / 2 + 0.6} L${e - _i / 2 - 1},${t} Z`;
function nv(e, t) {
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
function rv({ world: e, P: t }) {
  const n = (Ze.x1 - Ze.x0) * vn, r = (Ze.y1 - Ze.y0) * vn, s = mi(0, r), a = mi(n, r), o = mi(n, 0), l = (u) => ({ x: u.x, y: u.y + X1 }), c = _e(91);
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsx("polygon", { points: Oe([s, a, l(a), l(s)]), fill: t.side }),
    /* @__PURE__ */ i.jsx("polygon", { points: Oe([a, o, l(o), l(a)]), fill: t.sideDark }),
    e.tiles.map((u, f) => {
      const h = ie(u.x, u.y);
      return /* @__PURE__ */ i.jsx("path", { d: tv(h.x, h.y), fill: nv(u, t) }, f);
    }),
    e.tiles.filter((u) => u.kind === "water" && c() < 0.35).map((u, f) => {
      const h = ie(u.x, u.y);
      return /* @__PURE__ */ i.jsx("line", { x1: h.x - 8, y1: h.y + (c() - 0.5) * 6, x2: h.x + 6, y2: h.y + (c() - 0.5) * 6, stroke: t.glint, strokeWidth: 2, opacity: 0.25 + c() * 0.3 }, `g${f}`);
    })
  ] });
}
function sv({ world: e, P: t }) {
  const n = [];
  return e.tracks.forEach((r) => {
    const s = r.cum[r.cum.length - 1], a = 0.12, o = (u) => {
      const f = [];
      for (let h = 0; h <= s + 1e-6; h += a) {
        const d = gn(r, h);
        f.push(ie(d.x - d.hy * u, d.y + d.hx * u));
      }
      return f;
    };
    for (let u = 0; u < s; u += a) {
      const f = gn(r, u);
      if (Ht(f.x, f.y) !== "water") continue;
      const h = gn(r, Math.min(s, u + a)), d = ie(f.x - f.hy * 0.42, f.y + f.hx * 0.42), y = ie(h.x - h.hy * 0.42, h.y + h.hx * 0.42), g = ie(f.x + f.hy * 0.42, f.y - f.hx * 0.42), x = ie(h.x + h.hy * 0.42, h.y - h.hx * 0.42), M = d.y > g.y ? [d, y] : [g, x];
      n.push(
        /* @__PURE__ */ i.jsxs("g", { children: [
          /* @__PURE__ */ i.jsx("polygon", { points: Oe([M[0], M[1], { x: M[1].x, y: M[1].y + 8 }, { x: M[0].x, y: M[0].y + 8 }]), fill: t.woodDark }),
          /* @__PURE__ */ i.jsx("polygon", { points: Oe([d, y, x, g]), fill: t.wood }),
          Math.round(u / a) % 4 === 0 && /* @__PURE__ */ i.jsx("rect", { x: M[0].x - 1.5, y: M[0].y + 7, width: 3, height: 14, fill: t.woodDark })
        ] }, `br${r.line.id}${u.toFixed(2)}`)
      );
    }
    const l = o(0.34), c = o(-0.34);
    n.push(/* @__PURE__ */ i.jsx("polygon", { points: Oe([...l, ...c.reverse()]), fill: t.gravel }, `bed${r.line.id}`)), n.push(/* @__PURE__ */ i.jsx("polyline", { points: Oe(o(0.34)), fill: "none", stroke: r.line.colour, strokeWidth: 2.5 }, `el${r.line.id}`)), n.push(/* @__PURE__ */ i.jsx("polyline", { points: Oe(o(-0.34)), fill: "none", stroke: r.line.colour, strokeWidth: 2.5 }, `er${r.line.id}`));
    for (let u = 0; u <= s; u += 0.16) {
      const f = gn(r, u), h = ie(f.x - f.hy * 0.24, f.y + f.hx * 0.24), d = ie(f.x + f.hy * 0.24, f.y - f.hx * 0.24);
      n.push(/* @__PURE__ */ i.jsx("line", { x1: h.x, y1: h.y, x2: d.x, y2: d.y, stroke: t.sleeper, strokeWidth: 3.5 }, `sl${r.line.id}${u.toFixed(2)}`));
    }
    n.push(/* @__PURE__ */ i.jsx("polyline", { points: Oe(o(0.12)), fill: "none", stroke: t.rail, strokeWidth: 1.6 }, `r1${r.line.id}`)), n.push(/* @__PURE__ */ i.jsx("polyline", { points: Oe(o(-0.12)), fill: "none", stroke: t.rail, strokeWidth: 1.6 }, `r2${r.line.id}`));
  }), e.tracks.forEach((r) => {
    Qa(r).forEach((s, a) => {
      const o = (u) => s.map((f, h) => {
        const d = s[Math.max(0, h - 1)], y = s[Math.min(s.length - 1, h + 1)], g = Math.hypot(y.x - d.x, y.y - d.y) || 1;
        return ie(f.x - (y.y - d.y) / g * u, f.y + (y.x - d.x) / g * u);
      }), l = `lp${r.line.id}${a}`, c = o(-0.24).slice(6, -6);
      n.push(/* @__PURE__ */ i.jsx("polygon", { points: Oe(o(0.24)), fill: t.gravel }, `${l}b`)), n.push(/* @__PURE__ */ i.jsx("polyline", { points: Oe(o(0.24)), fill: "none", stroke: r.line.colour, strokeWidth: 2.5 }, `${l}e`)), c.length > 2 && n.push(/* @__PURE__ */ i.jsx("polygon", { points: Oe(c), fill: t.grass[0] }, `${l}g`)), c.length > 2 && n.push(/* @__PURE__ */ i.jsx("polyline", { points: Oe(c), fill: "none", stroke: r.line.colour, strokeWidth: 2 }, `${l}ie`)), s.forEach((u, f) => {
        if (f % 3) return;
        const h = s[Math.max(0, f - 1)], d = s[Math.min(s.length - 1, f + 1)], y = Math.hypot(d.x - h.x, d.y - h.y) || 1, g = -(d.y - h.y) / y, x = (d.x - h.x) / y, M = ie(u.x + g * 0.13, u.y + x * 0.13), p = ie(u.x - g * 0.13, u.y - x * 0.13);
        n.push(/* @__PURE__ */ i.jsx("line", { x1: M.x, y1: M.y, x2: p.x, y2: p.y, stroke: t.sleeper, strokeWidth: 3.5 }, `${l}s${f}`));
      }), n.push(/* @__PURE__ */ i.jsx("polyline", { points: Oe(o(0.06)), fill: "none", stroke: t.rail, strokeWidth: 1.6 }, `${l}r1`)), n.push(/* @__PURE__ */ i.jsx("polyline", { points: Oe(o(-0.06)), fill: "none", stroke: t.rail, strokeWidth: 1.6 }, `${l}r2`));
    });
  }), /* @__PURE__ */ i.jsx("g", { children: n });
}
const ap = { 1: "#f8c300", 2: "#00923f", 4: "#a21a68", 5: "#f37021", 6: "#969594" };
function iv({ world: e, P: t }) {
  return /* @__PURE__ */ i.jsx("g", { children: e.stations.filter((n) => !n.bare).map((n) => {
    const r = { x: -n.hy * n.side, y: n.hx * n.side }, s = (y, g) => ie(n.x + n.hx * (y + n.slide) + r.x * (g + n.shift), n.y + n.hy * (y + n.slide) + r.y * (g + n.shift)), a = (y, g) => ({ x: y.x, y: y.y - g }), o = n.major ? 0.46 : 0.3, l = n.major ? 6 : 4, c = [s(-o, 0.38), s(o, 0.38), s(o, 0.66), s(-o, 0.66)], u = /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
      /* @__PURE__ */ i.jsx("polygon", { points: Oe([c[0], c[1], a(c[1], l), a(c[0], l)]), fill: t.platform }),
      /* @__PURE__ */ i.jsx("polygon", { points: Oe(c.map((y) => a(y, l))), fill: t.platformTop }),
      /* @__PURE__ */ i.jsx("polyline", { points: Oe([a(c[0], l), a(c[1], l)]), fill: "none", stroke: "#f2c200", strokeWidth: 2 })
    ] });
    if (!n.major) {
      const y = s(o * 0.7, 0.55);
      return /* @__PURE__ */ i.jsxs("g", { children: [
        u,
        /* @__PURE__ */ i.jsx("line", { x1: y.x, y1: y.y - l, x2: y.x, y2: y.y - l - 9, stroke: "#2a2a2a", strokeWidth: 1.5 }),
        /* @__PURE__ */ i.jsx("rect", { x: y.x - 2.5, y: y.y - l - 13, width: 5, height: 5, fill: ap[n.lines[0]], stroke: "#202327", strokeWidth: 1 })
      ] }, n.name);
    }
    const f = [s(-o * 0.55, 0.47), s(o * 0.55, 0.47), s(o * 0.55, 0.64), s(-o * 0.55, 0.64)], h = 13, d = s(-o * 0.85, 0.55);
    return /* @__PURE__ */ i.jsxs("g", { children: [
      u,
      f.map((y, g) => /* @__PURE__ */ i.jsx("line", { x1: y.x, y1: y.y - l, x2: y.x, y2: y.y - l - h, stroke: "#3a3f45", strokeWidth: 1.5 }, g)),
      /* @__PURE__ */ i.jsx("polygon", { points: Oe(f.map((y) => a(y, l + h))), fill: t.roof }),
      /* @__PURE__ */ i.jsx("polyline", { points: Oe([a(f[0], l + h), a(f[1], l + h)]), fill: "none", stroke: "#da251d", strokeWidth: 1.5 }),
      /* @__PURE__ */ i.jsx("line", { x1: d.x, y1: d.y - l, x2: d.x, y2: d.y - l - 18, stroke: "#2a2a2a", strokeWidth: 1.5 }),
      /* @__PURE__ */ i.jsx("rect", { x: d.x - 2 - n.lines.length * 2.5, y: d.y - l - 24, width: n.lines.length * 5 + 4, height: 7, fill: "#202327" }),
      n.lines.map((y, g) => /* @__PURE__ */ i.jsx("rect", { x: d.x - n.lines.length * 2.5 + g * 5, y: d.y - l - 22.5, width: 4, height: 4, fill: ap[y] }, y))
    ] }, n.name);
  }) });
}
function av(e, t, n, r, s, a) {
  return Array.from({ length: s }, (o, l) => {
    const c = t + (e() - 0.5) * r, u = 8 + e() * 20;
    return /* @__PURE__ */ i.jsx("path", { d: `M${c},${n} q${(e() - 0.5) * 6},${u * 0.5} ${(e() - 0.5) * 4},${u}`, stroke: a.hang[l % 2], strokeWidth: 1.6 + e(), fill: "none", strokeLinecap: "round" }, `h${l}`);
  });
}
function ov({ o: e, P: t }) {
  const n = _e(e.seed), { x: r, y: s } = ie(e.x, e.y), a = e.size, o = a * 0.06, l = (n() - 0.5) * a * 0.14, c = r + l, u = s - a * 0.5, f = `M${r - o * 1.1},${s} C${r - o * 0.9},${s - a * 0.18} ${c - o * 1.1 + l * 0.2},${s - a * 0.3} ${c - o * 0.6},${u} L${c + o * 0.6},${u} C${c + o * 0.9 + l * 0.2},${s - a * 0.3} ${r + o * 1},${s - a * 0.18} ${r + o * 1.1},${s} Z`, h = Array.from({ length: 4 }, (p, m) => {
    const k = m % 2 ? 1 : -1, S = r + k * o * (1.8 + n() * 1.4);
    return /* @__PURE__ */ i.jsx("path", { d: `M${r + k * o * 0.3},${s - o * 1.2} Q${r + k * o * 1.2},${s - o * 0.4} ${S},${s + (n() - 0.3) * 5} L${r + k * o * 0.5},${s + 2} Z`, fill: t.bark }, m);
  }), d = c, y = s - a * 0.72, g = a * (0.34 + n() * 0.1), x = a * 0.24, M = Array.from({ length: 9 }, () => {
    const p = n() * Math.PI * 2, m = Math.sqrt(n());
    return { x: d + Math.cos(p) * g * m * 0.8, y: y + Math.sin(p) * x * m * 0.8, r: a * (0.11 + n() * 0.08) };
  }).sort((p, m) => p.y - m.y);
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsx("ellipse", { cx: d + 6, cy: s + 4, rx: g * 0.85, ry: g * 0.28, fill: "#000", opacity: 0.2 }),
    h,
    /* @__PURE__ */ i.jsx("path", { d: f, fill: t.bark }),
    /* @__PURE__ */ i.jsx("path", { d: `M${r - o * 0.3},${s - 6} C${r - o * 0.2},${s - a * 0.2} ${c - o * 0.3},${s - a * 0.32} ${c - o * 0.15},${u + 6}`, stroke: t.barkLight, strokeWidth: o * 0.4, fill: "none" }),
    /* @__PURE__ */ i.jsx("ellipse", { cx: r - o * 0.4, cy: s - o * 0.9, rx: o * 1.6, ry: o * 0.6, fill: t.moss }),
    M.map((p, m) => /* @__PURE__ */ i.jsx("ellipse", { cx: p.x + 2, cy: p.y + p.r * 0.3, rx: p.r, ry: p.r * 0.8, fill: t.leafUnder }, `u${m}`)),
    M.map((p, m) => /* @__PURE__ */ i.jsx("ellipse", { cx: p.x, cy: p.y, rx: p.r, ry: p.r * 0.78, fill: m % 3 ? t.leaf : t.leafMid }, `m${m}`)),
    M.map((p, m) => /* @__PURE__ */ i.jsx("ellipse", { cx: p.x - p.r * 0.25, cy: p.y - p.r * 0.3, rx: p.r * 0.55, ry: p.r * 0.38, fill: t.leafLight }, `t${m}`)),
    M.map((p, m) => /* @__PURE__ */ i.jsx("circle", { cx: p.x - p.r * 0.35, cy: p.y - p.r * 0.45, r: p.r * 0.12, fill: t.leafDot }, `d${m}`)),
    av(n, d, y + x * 0.75, g * 1.3, 6, t)
  ] });
}
function lv({ o: e, P: t }) {
  const n = _e(e.seed), { x: r, y: s } = ie(e.x, e.y), a = e.size, o = a * 0.06, l = `M${r - o},${s} Q${r - o * 2},${s + 2} ${r - o * 2.6},${s + 5} L${r + o * 2.6},${s + 5} Q${r + o * 2},${s + 2} ${r + o},${s} L${r + o * 0.55},${s - a * 0.86} L${r - o * 0.55},${s - a * 0.86} Z`, c = [];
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
function Kr(e, t, n, r, s, a, o, l) {
  const c = n / 2;
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsx("path", { d: `M${e - n},${t - c} L${e},${t} L${e},${t - r} L${e - n},${t - c - r} Z`, fill: a }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e + n},${t - c} L${e},${t} L${e},${t - r} L${e + n},${t - c - r} Z`, fill: o }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e},${t - r} L${e + n},${t - c - r} L${e},${t - n - r} L${e - n},${t - c - r} Z`, fill: s })
  ] }, l);
}
function cv({ o: e, P: t }) {
  const n = e.size, { x: r, y: s } = ie(e.x, e.y), a = t.stone, o = t.stoneDark;
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsx("ellipse", { cx: r, cy: s + 2, rx: 16 * n, ry: 6 * n, fill: "#000", opacity: 0.2 }),
    Kr(r, s, 13 * n, 6 * n, a, o, t.rockDark),
    /* @__PURE__ */ i.jsx("rect", { x: r - 4 * n, y: s - 30 * n, width: 8 * n, height: 24 * n, fill: o }),
    /* @__PURE__ */ i.jsx("rect", { x: r - 4 * n, y: s - 30 * n, width: 4 * n, height: 24 * n, fill: a }),
    Kr(r, s - 30 * n, 10 * n, 3 * n, a, o, t.rockDark),
    /* @__PURE__ */ i.jsx("rect", { x: r - 8 * n, y: s - 46 * n, width: 16 * n, height: 13 * n, fill: o }),
    /* @__PURE__ */ i.jsx("rect", { x: r - 5 * n, y: s - 43 * n, width: 10 * n, height: 8 * n, fill: t.night ? "#ffcf7a" : "#e8e1cc" }),
    t.night && /* @__PURE__ */ i.jsx("circle", { cx: r, cy: s - 39 * n, r: 26 * n, fill: "url(#lantern-glow)" }),
    /* @__PURE__ */ i.jsx("path", { d: `M${r - 17 * n},${s - 46 * n} Q${r},${s - 52 * n} ${r + 17 * n},${s - 46 * n} L${r + 8 * n},${s - 56 * n} L${r - 8 * n},${s - 56 * n} Z`, fill: a }),
    /* @__PURE__ */ i.jsx("ellipse", { cx: r - 2 * n, cy: s - 55 * n, rx: 9 * n, ry: 3 * n, fill: t.moss }),
    /* @__PURE__ */ i.jsx("circle", { cx: r, cy: s - 59 * n, r: 3.5 * n, fill: a })
  ] });
}
function uv({ o: e, P: t }) {
  const n = e.size, { x: r, y: s } = ie(e.x, e.y);
  return /* @__PURE__ */ i.jsxs("g", { children: [
    Kr(r, s, 12 * n, 14 * n, t.rock, t.rockDark, t.stoneDark),
    /* @__PURE__ */ i.jsx("ellipse", { cx: r - 3 * n, cy: s - 19 * n, rx: 8 * n, ry: 3 * n, fill: t.moss }),
    /* @__PURE__ */ i.jsx("circle", { cx: r, cy: s - 27 * n, r: 10 * n, fill: t.rock }),
    /* @__PURE__ */ i.jsx("ellipse", { cx: r + 1 * n, cy: s - 34 * n, rx: 7 * n, ry: 3 * n, fill: t.moss }),
    /* @__PURE__ */ i.jsx("path", { d: `M${r - 13 * n},${s - 38 * n} L${r + 13 * n},${s - 38 * n} L${r + 5 * n},${s - 45 * n} L${r - 5 * n},${s - 45 * n} Z`, fill: t.rockDark }),
    /* @__PURE__ */ i.jsx("circle", { cx: r, cy: s - 50 * n, r: 5 * n, fill: t.rock })
  ] });
}
function dv({ o: e, P: t }) {
  const n = e.size, { x: r, y: s } = ie(e.x, e.y);
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsx("path", { d: `M${r - 24 * n},${s} Q${r - 26 * n},${s - 18 * n} ${r - 6 * n},${s - 24 * n} Q${r + 16 * n},${s - 26 * n} ${r + 24 * n},${s - 8 * n} Q${r + 22 * n},${s + 3 * n} ${r},${s + 3 * n} Z`, fill: t.rockDark }),
    /* @__PURE__ */ i.jsx("path", { d: `M${r - 22 * n},${s - 8 * n} Q${r - 20 * n},${s - 22 * n} ${r - 4 * n},${s - 24 * n} Q${r + 14 * n},${s - 25 * n} ${r + 20 * n},${s - 12 * n} Q${r},${s - 6 * n} ${r - 22 * n},${s - 8 * n} Z`, fill: t.moss })
  ] });
}
function fv({ o: e, P: t }) {
  const n = _e(e.seed), r = e.size, { x: s, y: a } = ie(e.x, e.y);
  return /* @__PURE__ */ i.jsx("g", { children: Array.from({ length: 6 }, (o, l) => {
    const c = -Math.PI / 2 + (l / 5 - 0.5) * 2.4, u = (13 + n() * 8) * r, f = s + Math.cos(c) * u, h = a + Math.sin(c) * u * 0.8;
    return /* @__PURE__ */ i.jsx("path", { d: `M${s},${a} Q${(s + f) / 2},${h - 6 * r} ${f},${h}`, stroke: l % 2 ? t.fern : t.fernLight, strokeWidth: 4 * r, fill: "none", strokeLinecap: "round" }, l);
  }) });
}
function hv({ o: e, P: t }) {
  const n = _e(e.seed), r = e.size, { x: s, y: a } = ie(e.x, e.y), o = ["#ffffff", "#f6d33c", "#e889b5", "#9b8de0", "#ffffff", "#f2a03d"], l = ["#c9ccd6", "#b9a24a", "#a46a88", "#7468a8", "#c9ccd6", "#b07a3a"], c = t.night ? l : o, u = c[Math.floor(n() * c.length)];
  return /* @__PURE__ */ i.jsx("g", { children: Array.from({ length: 7 + Math.floor(n() * 5) }, (f, h) => {
    const d = s + (n() - 0.5) * 30 * r, y = a + (n() - 0.5) * 12 * r, g = (4 + n() * 5) * r, x = n() < 0.7 ? u : c[Math.floor(n() * c.length)];
    return /* @__PURE__ */ i.jsxs("g", { children: [
      /* @__PURE__ */ i.jsx("line", { x1: d, y1: y, x2: d, y2: y - g, stroke: t.fern, strokeWidth: 1.2 }),
      /* @__PURE__ */ i.jsx("circle", { cx: d, cy: y - g, r: 1.9 * r, fill: x }),
      /* @__PURE__ */ i.jsx("circle", { cx: d, cy: y - g, r: 0.7 * r, fill: t.night ? "#8a7a3a" : "#e3b02a" })
    ] }, h);
  }) });
}
function pv({ o: e, P: t }) {
  const n = e.size, { x: r, y: s } = ie(e.x, e.y), a = t.night ? "#8a7440" : "#d8b65e", o = t.night ? "#a08850" : "#e9cd7c", l = t.night ? "#6a5830" : "#b8944a", c = 10 * n, u = 12 * n;
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsx("ellipse", { cx: r + u * 0.4, cy: s + 2, rx: c + u * 0.6, ry: c * 0.45, fill: "#000", opacity: 0.18 }),
    /* @__PURE__ */ i.jsx("path", { d: `M${r},${s - 2 * c} L${r + u},${s - 2 * c - u * 0.5} A${c * 0.55},${c} 0 0 1 ${r + u},${s - u * 0.5} L${r},${s} Z`, fill: a }),
    /* @__PURE__ */ i.jsx("path", { d: `M${r + 2},${s - c * 1.4} L${r + u},${s - c * 1.4 - u * 0.5} M${r + 2},${s - c * 0.7} L${r + u},${s - c * 0.7 - u * 0.5}`, stroke: l, strokeWidth: 1 }),
    /* @__PURE__ */ i.jsx("ellipse", { cx: r, cy: s - c, rx: c * 0.55, ry: c, fill: o }),
    /* @__PURE__ */ i.jsx("path", { d: `M${r},${s - c} m-1,0 a1.5,2.5 0 1 1 2,0 a3,5 0 1 1 -4,-1 a4.5,7.5 0 1 1 6,1`, fill: "none", stroke: l, strokeWidth: 0.9 })
  ] });
}
function mv({ o: e, P: t }) {
  const n = _e(e.seed), r = e.size, { x: s, y: a } = ie(e.x, e.y), o = t.night ? "#4a3a2c" : "#8a6a48", l = t.night ? "#3a2d22" : "#6e5238", c = n() < 0.5 ? 1 : -1, u = 3 + Math.floor(n() * 3), f = 13 * r, h = (g) => ({ x: s + (g - u / 2) * f, y: a + (g - u / 2) * f * 0.5 * c }), d = h(0), y = h(u);
  return /* @__PURE__ */ i.jsxs("g", { children: [
    [7, 12].map((g) => /* @__PURE__ */ i.jsx("line", { x1: d.x, y1: d.y - g * r, x2: y.x, y2: y.y - g * r, stroke: o, strokeWidth: 1.8 * r }, g)),
    Array.from({ length: u + 1 }, (g, x) => {
      const M = h(x);
      return /* @__PURE__ */ i.jsx("rect", { x: M.x - 1.2 * r, y: M.y - 15 * r, width: 2.4 * r, height: 15 * r, fill: l }, x);
    })
  ] });
}
function gv({ o: e, P: t }) {
  const n = _e(e.seed), r = e.size, { x: s, y: a } = ie(e.x, e.y), o = t.night ? "#b8b8b0" : "#f4f1e6", l = t.night ? "#909088" : "#d9d4c4", c = "#2b2725", u = 2 + Math.floor(n() * 3), f = Array.from({ length: u }, () => ({ dx: (n() - 0.5) * 46 * r, dy: (n() - 0.5) * 18 * r, f: n() < 0.5 ? 1 : -1, down: n() < 0.6 }));
  return f.sort((h, d) => h.dy - d.dy), /* @__PURE__ */ i.jsx("g", { children: f.map((h, d) => {
    const y = s + h.dx, g = a + h.dy, x = h.f;
    return /* @__PURE__ */ i.jsxs("g", { children: [
      /* @__PURE__ */ i.jsx("ellipse", { cx: y, cy: g + 1, rx: 9 * r, ry: 2.5 * r, fill: "#000", opacity: 0.18 }),
      [-4, 3].map((M) => /* @__PURE__ */ i.jsx("rect", { x: y + M * r * x - 0.8, y: g - 4 * r, width: 1.6 * r, height: 4.5 * r, fill: c }, M)),
      /* @__PURE__ */ i.jsx("ellipse", { cx: y, cy: g - 7 * r, rx: 8 * r, ry: 5 * r, fill: l }),
      /* @__PURE__ */ i.jsx("circle", { cx: y - 4 * r, cy: g - 9 * r, r: 3.6 * r, fill: o }),
      /* @__PURE__ */ i.jsx("circle", { cx: y + 1 * r, cy: g - 10.5 * r, r: 3.8 * r, fill: o }),
      /* @__PURE__ */ i.jsx("circle", { cx: y + 4.5 * r, cy: g - 8.5 * r, r: 3.2 * r, fill: o }),
      /* @__PURE__ */ i.jsx(
        "ellipse",
        {
          cx: y + 8.5 * r * x,
          cy: h.down ? g - 3.5 * r : g - 9.5 * r,
          rx: 2.6 * r,
          ry: 3.3 * r,
          transform: `rotate(${(h.down ? 35 : -15) * x} ${y + 8.5 * r * x} ${h.down ? g - 3.5 * r : g - 9.5 * r})`,
          fill: c
        }
      )
    ] }, d);
  }) });
}
function yv({ o: e, P: t }) {
  const { x: n, y: r } = ie(e.x, e.y), s = e.size, a = 22, o = t.night ? "#5e2620" : "#a83a2c", l = t.night ? "#4a1d18" : "#862c22", c = t.night ? "#3a3a3e" : "#5d5f66", u = t.night ? "#2c2c30" : "#47494f", f = t.night ? "#b8b8b0" : "#f2efe6", h = 18;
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
function xv({ o: e, P: t }) {
  const n = _e(e.seed), { x: r, y: s } = ie(e.x, e.y), a = e.size, o = 18 + n() * 8, l = t.building[Math.floor(n() * t.building.length)], c = [];
  for (let u = 10; u < a - 8; u += 11)
    for (let f = 0; f < 3; f++) {
      const h = t.night && n() < 0.45, d = r - o + 4 + f * (o / 3), y = s - o / 2 + f * (o / 3) / 2 - u + 2;
      c.push(/* @__PURE__ */ i.jsx("rect", { x: d, y: y - 5, width: 3.5, height: 5, fill: h ? t.windowLit : t.window }, `l${u}${f}`));
      const g = r + 4 + f * (o / 3), x = s - f * (o / 3) / 2 - u - 2;
      c.push(/* @__PURE__ */ i.jsx("rect", { x: g, y: x - 5, width: 3.5, height: 5, fill: t.night && n() < 0.45 ? t.windowLit : t.window, opacity: 0.85 }, `r${u}${f}`));
    }
  return /* @__PURE__ */ i.jsxs("g", { children: [
    Kr(r, s, o, a, l, l, l),
    /* @__PURE__ */ i.jsx("path", { d: `M${r + o},${s - o / 2} L${r},${s} L${r},${s - a} L${r + o},${s - o / 2 - a} Z`, fill: "#000", opacity: 0.18 }),
    /* @__PURE__ */ i.jsx("path", { d: `M${r},${s - a} L${r + o},${s - o / 2 - a} L${r},${s - o - a} L${r - o},${s - o / 2 - a} Z`, fill: "#fff", opacity: 0.15 }),
    c
  ] });
}
function kv({ o: e, P: t }) {
  const { x: n, y: r } = ie(e.x, e.y), s = e.size, a = t.night ? "#8d9196" : "#d9dbdc", o = t.night ? "#6d7176" : "#b9bcbf";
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
function wv({ o: e, P: t }) {
  const n = _e(e.seed), { x: r, y: s } = ie(e.x, e.y), a = e.size, o = e.who === "jane", l = o ? 30 : 22, c = o ? t.night ? "#8d8574" : "#e8dcc2" : t.night ? "#5a3428" : "#a5543c", u = o ? "#3f7a5a" : t.night ? "#3a2018" : "#7a3826", f = t.night ? "#ffd88a" : "#5a6a78", h = Math.floor((a - 12) / 12), d = [];
  for (let y = 0; y < h; y++) {
    const g = 10 + y * 12;
    for (let x = 0; x < 3; x++) {
      const M = !t.night || n() < 0.7, p = r - l + 5 + x * (l / 3), m = s - l / 2 + x * (l / 3) / 2 - g;
      d.push(/* @__PURE__ */ i.jsx("rect", { x: p, y: m - 6, width: 4, height: 6, fill: M ? f : t.window }, `l${y}${x}`));
      const k = r + 5 + x * (l / 3), S = s - x * (l / 3) / 2 - g - 3;
      d.push(/* @__PURE__ */ i.jsx("rect", { x: k, y: S - 6, width: 4, height: 6, fill: !t.night || n() < 0.7 ? f : t.window, opacity: 0.9 }, `r${y}${x}`)), o || d.push(/* @__PURE__ */ i.jsx("line", { x1: k - 1, y1: S + 1, x2: k + 5, y2: S - 2, stroke: u, strokeWidth: 1.5 }, `b${y}${x}`));
    }
  }
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsx("ellipse", { cx: r + 4, cy: s + 3, rx: l * 1.3, ry: l * 0.5, fill: "#000", opacity: 0.2 }),
    Kr(r, s, l, a, c, c, c),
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
function vv({ x: e, y: t, P: n }) {
  const r = n.night ? "#6a4a3a" : "#a8705a", s = n.night ? "#553a2e" : "#8a5a48", a = n.night ? "#3a3a3e" : "#5d5f66", o = n.night ? "#ffcf7a" : "#3e4652";
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsx("ellipse", { cx: e + 4, cy: t + 3, rx: 44, ry: 14, fill: "#000", opacity: 0.2 }),
    Kr(e + 8, t, 26, 26, r, r, s),
    /* @__PURE__ */ i.jsx("path", { d: `M${e + 8 - 26},${t - 13 - 26} L${e + 8},${t - 26} L${e + 8},${t - 26 - 16} L${e + 8 - 26},${t - 13 - 26 - 16} Z`, fill: a }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e + 8},${t - 26} L${e + 8 + 26},${t - 13 - 26} L${e + 8 + 26},${t - 13 - 26 - 16} L${e + 8},${t - 26 - 16} Z`, fill: s, opacity: 0.9 }),
    Array.from({ length: 3 }, (l, c) => /* @__PURE__ */ i.jsx("path", { d: `M${e - 12 + c * 7},${t - 8 + c * 3.5} l0,-9 a2,2 0 0 1 4,0 l0,9 Z`, fill: o }, c)),
    Kr(e - 18, t - 2, 10, 64, r, r, s),
    /* @__PURE__ */ i.jsx("path", { d: `M${e - 28},${t - 2 - 5 - 64} L${e - 18},${t - 2 - 64 - 26} L${e - 8},${t - 2 - 5 - 64} L${e - 18},${t - 2 - 64} Z`, fill: a }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e - 20.5},${t - 2 - 40} l0,-10 a2.5,2.5 0 0 1 5,0 l0,10 Z`, fill: o })
  ] });
}
function $v({ x: e, y: t, P: n }) {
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
function jv({ o: e, P: t }) {
  const { x: n, y: r } = ie(e.x, e.y);
  return e.which === "dome" ? /* @__PURE__ */ i.jsx($v, { x: n, y: r, P: t }) : /* @__PURE__ */ i.jsx(vv, { x: n, y: r, P: t });
}
function sg({ o: e, P: t }) {
  switch (e.kind) {
    case "broad":
      return /* @__PURE__ */ i.jsx(ov, { o: e, P: t });
    case "cedar":
      return /* @__PURE__ */ i.jsx(lv, { o: e, P: t });
    case "lantern":
      return /* @__PURE__ */ i.jsx(cv, { o: e, P: t });
    case "stack":
      return /* @__PURE__ */ i.jsx(uv, { o: e, P: t });
    case "boulder":
      return /* @__PURE__ */ i.jsx(dv, { o: e, P: t });
    case "fern":
      return /* @__PURE__ */ i.jsx(fv, { o: e, P: t });
    case "building":
      return /* @__PURE__ */ i.jsx(xv, { o: e, P: t });
    case "tower":
      return /* @__PURE__ */ i.jsx(kv, { o: e, P: t });
    case "home":
      return /* @__PURE__ */ i.jsx(wv, { o: e, P: t });
    case "landmark":
      return /* @__PURE__ */ i.jsx(jv, { o: e, P: t });
    case "flowers":
      return /* @__PURE__ */ i.jsx(hv, { o: e, P: t });
    case "hay":
      return /* @__PURE__ */ i.jsx(pv, { o: e, P: t });
    case "fence":
      return /* @__PURE__ */ i.jsx(mv, { o: e, P: t });
    case "flock":
      return /* @__PURE__ */ i.jsx(gv, { o: e, P: t });
    case "barn":
      return /* @__PURE__ */ i.jsx(yv, { o: e, P: t });
  }
}
function bv({ world: e, P: t }) {
  return /* @__PURE__ */ i.jsxs("svg", { xmlns: rg, viewBox: `0 0 ${zn} ${Wr}`, preserveAspectRatio: "none", children: [
    /* @__PURE__ */ i.jsx("defs", { children: /* @__PURE__ */ i.jsxs("radialGradient", { id: "lantern-glow", children: [
      /* @__PURE__ */ i.jsx("stop", { offset: "0", stopColor: "#ffcf7a", stopOpacity: 0.45 }),
      /* @__PURE__ */ i.jsx("stop", { offset: "1", stopColor: "#ffcf7a", stopOpacity: 0 })
    ] }) }),
    /* @__PURE__ */ i.jsx(rv, { world: e, P: t }),
    /* @__PURE__ */ i.jsx(sv, { world: e, P: t }),
    /* @__PURE__ */ i.jsx(iv, { world: e, P: t }),
    e.things.filter((n) => n.kind !== "home" && n.kind !== "landmark").map((n, r) => /* @__PURE__ */ i.jsx(sg, { o: n, P: t }, r))
  ] });
}
function Sv({ world: e, P: t }) {
  return /* @__PURE__ */ i.jsx("svg", { xmlns: rg, viewBox: `0 0 ${zn} ${Wr}`, preserveAspectRatio: "none", children: e.things.filter((n) => n.kind === "home" || n.kind === "landmark").map((n, r) => /* @__PURE__ */ i.jsx(sg, { o: n, P: t }, r)) });
}
const Mv = 34, Cv = 0.16;
function op({
  perches: e,
  species: t
}) {
  const n = z.useRef(null);
  return z.useEffect(() => {
    const r = n.current;
    if (!r || e.length < 2) return;
    const s = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let a = e[Math.floor(Math.random() * e.length)], o = a, l = a, c = "sit", u = performance.now(), f = 3e3 + Math.random() * 5e3, h = 1, d = u + 800 + Math.random() * 1500, y = 0, g = 0;
    const x = (m, k) => {
      r.style.left = `${m / zn * 100}%`, r.style.top = `${k / Wr * 100}%`, r.dataset.mode = c, r.style.setProperty("--face", String(h));
    }, M = () => {
      const m = e.filter(
        (S) => S !== a && Math.hypot(S.x - a.x, S.y - a.y) < 900
      ), k = m.length ? m : e.filter((S) => S !== a);
      return k[Math.floor(Math.random() * k.length)];
    }, p = (m) => {
      if (c === "sit") {
        let k = 0;
        m > d && (y = m, d = m + 900 + Math.random() * 2200, Math.random() < 0.5 && (h = -h));
        const S = (m - y) / 220;
        S < 1 && (k = Math.sin(S * Math.PI) * 4), x(a.x, a.y - k), m - u > f && !s && (o = a, l = M(), h = l.x >= o.x ? 1 : -1, c = "fly", u = m, f = Math.max(900, Math.hypot(l.x - o.x, l.y - o.y) / Cv));
      } else {
        const k = Math.min(1, (m - u) / f), S = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2, j = Math.hypot(l.x - o.x, l.y - o.y), E = Math.sin(S * Math.PI) * Math.min(120, 30 + j * 0.25), R = Math.sin(m / 70) * 1.5;
        x(
          o.x + (l.x - o.x) * S,
          o.y + (l.y - o.y) * S - E + R
        ), k >= 1 && (a = l, c = "sit", u = m, f = 4e3 + Math.random() * 9e3, d = m + 600 + Math.random() * 1200);
      }
      g = requestAnimationFrame(p);
    };
    return g = requestAnimationFrame(p), () => cancelAnimationFrame(g);
  }, [e]), /* @__PURE__ */ i.jsx(
    "div",
    {
      ref: n,
      className: "dio-jay",
      style: { width: `${Mv / zn * 100}%` },
      "aria-hidden": "true",
      children: t === "cardinal" ? /* @__PURE__ */ i.jsx(Lv, {}) : /* @__PURE__ */ i.jsx(Ev, {})
    }
  );
}
function Lv() {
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
function Ev() {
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
const ka = 0.55 / 1e3, ec = 0.36, lp = 0.04, Nv = 0.17, wa = 11, cp = 0.9, uu = (e, t, n) => Math.min(t, n) >= e.from && Math.max(t, n) <= e.to;
function up(e, t) {
  const { pts: n, cum: r } = e, s = r[r.length - 1] || 1, a = (t % s + s) % s;
  let o = 0, l = r.length - 1;
  for (; l - o > 1; ) {
    const d = o + l >> 1;
    r[d] <= a ? o = d : l = d;
  }
  const c = n[o], u = n[(o + 1) % n.length], f = r[o + 1] - r[o] || 1, h = (a - r[o]) / f;
  return { x: c.x + (u.x - c.x) * h, y: c.y + (u.y - c.y) * h, hx: (u.x - c.x) / f, hy: (u.y - c.y) / f, d: h < 0.5 ? c.d : u.d, dir: h < 0.5 ? c.dir : u.dir };
}
function Tv(e, t) {
  const n = e.cum.length, r = t.filter((l) => l.kind === "closed");
  let s = [0, n - 1], a = -1, o = 0;
  for (let l = 1; l <= n; l++)
    (l === n || r.some((u) => uu(u, l - 1, l))) && (l - 1 - o > a && (a = l - 1 - o, s = [o, l - 1]), o = l);
  return s;
}
function Av({ tracks: e, px: t, view: n }) {
  const r = z.useRef(null), s = z.useRef(n);
  return s.current = n, z.useEffect(() => {
    var S;
    const a = r.current, o = a == null ? void 0 : a.getContext("2d");
    if (!a || !o) return;
    a.width = t.w, a.height = t.h;
    const l = t.w / zn, c = ((S = window.matchMedia) == null ? void 0 : S.call(window, "(prefers-reduced-motion: reduce)").matches) ?? !1;
    let u = 1234567;
    const f = () => (u = u * 1103515245 + 12345 & 2147483647, u / 2147483647), h = e.map((j) => {
      const E = j.line.id === "5" || j.line.id === "6" ? 3 : 6, R = j.line.trains, N = j.cum[j.cum.length - 1], Y = Array.from({ length: R }, (ae, ne) => ({
        track: j,
        cars: E,
        s: ne * 2 * N / R,
        v: ka,
        stopAt: null,
        waitUntil: 0,
        lastStation: -1
      })), O = [0, j.cum.length - 1], B = rp(j, O), se = B.cum[B.cum.length - 1];
      return Y.forEach((ae, ne) => ae.s = ne * se / R), { track: j, sims: Y, range: O, path: B };
    }), d = (j, E, R = 0) => {
      const N = tg(j, E), Y = mi(N.u, N.v);
      return { x: Math.round(Y.x * l), y: Math.round((Y.y - R) * l) };
    }, y = (j, E) => {
      o.fillStyle = E, o.beginPath(), o.moveTo(j[0].x, j[0].y);
      for (let R = 1; R < j.length; R++) o.lineTo(j[R].x, j[R].y);
      o.closePath(), o.fill();
    }, g = (j, E, R) => ({ x: j.x + (E.x - j.x) * R, y: j.y + (E.y - j.y) * R }), x = (j, E, R, N, Y, O, B) => y([g(j, R, Y), g(E, N, Y), g(E, N, O), g(j, R, O)], B), M = (j, E, R, N) => {
      const { hx: Y, hy: O } = E, B = -O, se = Y, ae = ec / 2, ne = Nv / 2, C = (L, G, V = 0) => d(E.x + Y * L + B * G, E.y + O * L + se * G, V), T = [C(-ae, -ne), C(ae, -ne), C(ae, ne), C(-ae, ne)], D = [C(-ae, -ne, wa), C(ae, -ne, wa), C(ae, ne, wa), C(-ae, ne, wa)], $ = (T[0].y + T[2].y) / 2, F = j.line.id === "5" || j.line.id === "6";
      y(T.map((L) => ({ x: L.x + 1, y: L.y + 1 })), "rgba(0,0,0,0.3)");
      for (let L = 0; L < 4; L++) {
        const G = T[L], V = T[(L + 1) % 4];
        if ((G.y + V.y) / 2 < $) continue;
        const J = D[L], q = D[(L + 1) % 4];
        if (L % 2 === 0) {
          y([G, V, q, J], F ? "#eef0f1" : "#b9bec4"), F ? x(G, V, J, q, 0.2, 0.34, j.line.colour) : x(G, V, J, q, 0.28, 0.38, "#da251d"), x(G, V, J, q, 0.48, 0.82, "#262b31");
          for (let oe = 0; oe < 3; oe++) {
            const pe = 0.12 + oe * 0.28;
            x(g(G, V, pe), g(G, V, pe + 0.16), g(J, q, pe), g(J, q, pe + 0.16), 0.53, 0.77, "#e9f0f4");
          }
        } else {
          y([G, V, q, J], F ? "#d5d8da" : "#9aa0a7");
          const oe = L === 1;
          if (oe && R || !oe && N) {
            x(G, V, J, q, 0.15, 0.88, "#1d2126");
            const pe = g(g(G, V, 0.25), g(J, q, 0.25), 0.28), je = g(g(G, V, 0.75), g(J, q, 0.75), 0.28);
            if (o.fillStyle = oe ? "#fff2b0" : "#ff4030", o.fillRect(pe.x - 1, pe.y - 1, 2, 2), o.fillRect(je.x - 1, je.y - 1, 2, 2), oe) {
              const ve = g(g(G, V, 0.5), g(J, q, 0.5), 0.72);
              o.fillStyle = j.line.colour, o.fillRect(ve.x - 2, ve.y - 1, 4, 3);
            }
          }
        }
      }
      y(D, F ? "#f4f5f6" : "#d6dade");
    };
    let p = 0, m = performance.now();
    const k = (j) => {
      var Y;
      p = requestAnimationFrame(k);
      const E = Math.min(100, j - m);
      if (E < 1e3 / 30) return;
      m = j;
      const R = s.current;
      o.clearRect(0, 0, a.width, a.height);
      const N = [];
      for (const O of h) {
        const { track: B } = O, se = (R == null ? void 0 : R.stretches.filter(($) => $.line === B.line.id)) ?? [], ae = B.cum.length;
        if (se.some(($) => $.kind === "closed" && $.from === 0 && $.to === ae - 1)) continue;
        const ne = Tv(B, se);
        if (ne[0] !== O.range[0] || ne[1] !== O.range[1]) {
          const $ = O.path.cum[O.path.cum.length - 1] || 1;
          O.path = rp(B, ne);
          const F = O.path.cum[O.path.cum.length - 1] || 1;
          for (const L of O.sims)
            L.s = L.s / $ * F, L.stopAt = null;
          O.range = ne;
        }
        const C = O.path, T = C.cum[C.cum.length - 1] || 1, D = (((Y = O.sims[0]) == null ? void 0 : Y.cars) ?? 1) * (ec + lp);
        if (!c) {
          const $ = [...O.sims].sort((F, L) => F.s - L.s);
          $.forEach((F, L) => {
            const G = $[(L + 1) % $.length], V = $.length > 1 ? ((G.s - F.s) % T + T) % T : 1 / 0, J = up(C, F.s), q = J.d;
            let oe = 0;
            for (; oe < ae - 2 && B.cum[oe + 1] < q; ) oe++;
            const pe = se.some((b) => (b.kind === "slow" || b.kind === "delay") && uu(b, oe, oe + 1)), je = se.some((b) => b.kind === "delay" && uu(b, oe, oe + 1)), ve = J.dir === 0 ? 0 : Math.min(q - B.cum[ne[0]], B.cum[ne[1]] - q);
            let He = ka * (pe ? 0.45 : 1) * (ve < 0.6 ? 0.55 + ve * 0.75 : 1);
            const v = B.cum.findIndex((b) => Math.abs(b - q) < 0.05);
            if (v >= 0 && v !== F.lastStation && J.dir !== 0 && (F.lastStation = v, F.stopAt === null && f() < (je ? 0.3 : 0.07))) {
              const b = v + J.dir;
              if (b >= ne[0] && b <= ne[1]) {
                const K = Math.abs(B.cum[b] - B.cum[v]);
                F.stopAt = F.s + K;
              }
            }
            if (j < F.waitUntil) He = 0;
            else if (F.stopAt !== null) {
              const b = F.stopAt - F.s;
              b <= 0.01 ? (F.waitUntil = j + 1800 + f() * 2200, F.stopAt = null, He = 0) : He = Math.min(He, ka * Math.max(0.08, b / 1.2));
            }
            const I = V - D - cp;
            I < 0.8 && (He = Math.min(He, ka * Math.max(0, I / 0.8))), F.v += (He - F.v) * Math.min(1, E / 350);
            const P = Math.max(0, Math.min(F.v * E, Math.max(0, V - D - cp * 0.5)));
            F.s = (F.s + P) % T, F.stopAt !== null && F.stopAt >= T && (F.stopAt -= T);
          });
        }
        for (const $ of O.sims)
          for (let F = 0; F < $.cars; F++) {
            const L = up(C, $.s - F * (ec + lp)), G = d(L.x, L.y).y;
            N.push({ y: G, draw: () => M(B, L, F === 0, F === $.cars - 1) });
          }
      }
      N.sort((O, B) => O.y - B.y).forEach((O) => O.draw());
    };
    return p = requestAnimationFrame(k), () => cancelAnimationFrame(p);
  }, [e, t.w, t.h]), /* @__PURE__ */ i.jsx("canvas", { ref: r, className: "dio-trains", "aria-hidden": !0, style: { aspectRatio: `${zn} / ${Wr}` } });
}
const ig = 6e4, Bn = 0.72, dp = 2.2, tc = 0.3, nc = 1.8, fp = { x: 0.2, y: 3 }, ag = {
  normal: "Running normally",
  slow: "Slow zones",
  delay: "Delays",
  part: "Part closed",
  closed: "No service"
}, hp = {
  closed: "No service",
  delay: "Delays",
  slow: "Slow zone",
  notice: "Planned or reduced service",
  clear: "All clear"
}, Ya = (e) => e ? new Intl.DateTimeFormat("en-CA", { hour: "numeric", minute: "2-digit", timeZone: "America/Toronto" }).format(new Date(e)).replace(/\./g, "") : "", pp = (e) => e ? new Intl.DateTimeFormat("en-CA", { weekday: "short", month: "short", day: "numeric", timeZone: "America/Toronto" }).format(
  new Date(e)
) : "", Vr = (e, t) => ({ left: `${e / zn * 100}%`, top: `${t / Wr * 100}%` });
function Fv({ dark: e }) {
  return q1() ? /* @__PURE__ */ i.jsx(Iv, {}) : /* @__PURE__ */ i.jsx(zv, { dark: e });
}
function Iv() {
  const [e, t] = z.useState(null), [n, r] = z.useState(Date.now());
  z.useEffect(() => {
    let a = new AbortController();
    const o = () => {
      a.abort(), a = new AbortController(), e1(a.signal).then((c) => {
        t(c), r(Date.now());
      }).catch(() => {
      });
    };
    o();
    const l = window.setInterval(o, ig);
    return () => {
      a.abort(), window.clearInterval(l);
    };
  }, []);
  const s = z.useMemo(() => e ? t1(e, n) : null, [e, n]);
  return /* @__PURE__ */ i.jsxs("section", { className: "model dio dio-lines", "aria-labelledby": "dio-title", children: [
    /* @__PURE__ */ i.jsxs("div", { className: "news-head", children: [
      /* @__PURE__ */ i.jsx("h2", { id: "dio-title", children: "The TTC" }),
      /* @__PURE__ */ i.jsxs("span", { className: "model-sub", children: [
        "How each line is running",
        (e == null ? void 0 : e.fetchedAt) && /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
          " · as of ",
          Ya(e.fetchedAt)
        ] })
      ] })
    ] }),
    /* @__PURE__ */ i.jsx("div", { className: "model-lines", role: "list", "aria-label": "Lines", children: wn.map((a) => /* @__PURE__ */ i.jsxs("div", { className: "model-line", role: "listitem", children: [
      /* @__PURE__ */ i.jsx("span", { className: "model-bullet", style: { background: a.colour, color: a.ink }, children: a.id }),
      /* @__PURE__ */ i.jsx("span", { className: "model-line-name", children: a.name }),
      s && s.soon[a.id] && (s.state[a.id] === "normal" || s.state[a.id] === "slow") ? /* @__PURE__ */ i.jsx("span", { className: "model-state soon", children: s.soon[a.id] }) : /* @__PURE__ */ i.jsx("span", { className: `model-state ${(s == null ? void 0 : s.state[a.id]) ?? "normal"}`, children: s ? ag[s.state[a.id]] : "…" })
    ] }, a.id)) }),
    /* @__PURE__ */ i.jsxs("p", { className: "news-note", children: [
      "The details are under “TTC now”.",
      " ",
      /* @__PURE__ */ i.jsx("a", { href: "https://www.ttc.ca/service-alerts", target: "_blank", rel: "noopener noreferrer", children: "All TTC alerts" })
    ] })
  ] });
}
function zv({ dark: e }) {
  const t = z.useMemo(() => ev(), []), [n, r] = z.useState(""), [s, a] = z.useState(""), [o, l] = z.useState(null), [c, u] = z.useState(!1), [f, h] = z.useState(Date.now()), [d, y] = z.useState(null), [g, x] = z.useState(!1), [M, p] = z.useState(null), [m, k] = z.useState(() => {
    try {
      const v = localStorage.getItem("season-ttc-legend");
      return v ? v !== "closed" : window.innerWidth > 640;
    } catch {
      return window.innerWidth > 640;
    }
  }), S = () => k((v) => {
    try {
      localStorage.setItem("season-ttc-legend", v ? "closed" : "open");
    } catch {
    }
    return !v;
  }), j = z.useRef(null), E = z.useRef(null), R = z.useRef(null), N = zn * Bn, Y = Wr * Bn, O = { w: Math.round(N / dp), h: Math.round(Y / dp) };
  z.useEffect(() => {
    let v = !0;
    return r(""), ds(/* @__PURE__ */ i.jsx(bv, { world: t, P: e ? ip : sp }), { width: O.w, height: O.h, alpha: "binary" }).then(
      (I) => v && r(I)
    ), ds(/* @__PURE__ */ i.jsx(Sv, { world: t, P: e ? ip : sp }), { width: O.w, height: O.h, alpha: "binary" }).then(
      (I) => v && a(I)
    ), () => {
      v = !1;
    };
  }, [t, e, O.w, O.h]), z.useEffect(() => {
    let v = new AbortController();
    const I = () => {
      v.abort(), v = new AbortController(), e1(v.signal).then((b) => {
        l(b), u(!1), h(Date.now());
      }).catch((b) => (b == null ? void 0 : b.name) !== "AbortError" && u(!0));
    };
    I();
    const P = window.setInterval(I, ig);
    return () => {
      v.abort(), window.clearInterval(P);
    };
  }, []);
  const B = z.useMemo(() => o ? t1(o, f) : null, [o, f]), se = z.useCallback(
    (v) => {
      const I = j.current;
      if (!I) return v;
      const P = I.clientWidth, b = I.clientHeight, K = Math.max(tc, Math.min(nc, v.z)), Z = N * K, ee = Y * K, le = Math.max(P / 3 - Z, Math.min(P * 2 / 3, v.tx)), Pe = Math.max(b / 3 - ee, Math.min(b * 2 / 3, v.ty));
      return { tx: le, ty: Pe, z: K };
    },
    [N, Y]
  ), ae = z.useCallback(
    (v, I, P, b = !0) => {
      const K = j.current;
      K && (x(b), y(se({ tx: K.clientWidth / 2 - v * Bn * P, ty: K.clientHeight / 2 - I * Bn * P, z: P })));
    },
    [se]
  ), ne = z.useCallback(() => {
    const v = j.current;
    if (!v) return;
    const I = ie(fp.x, fp.y);
    ae(I.x, I.y, Math.max(tc, Math.min(1.1, v.clientWidth / (N * 0.42))), d !== null);
  }, [ae, N, d]);
  z.useEffect(() => {
    d || ne();
  }, [d, ne]);
  const C = (v, I, P) => {
    const b = j.current;
    if (!b || !d) return;
    const K = I ?? b.clientWidth / 2, Z = P ?? b.clientHeight / 2, ee = Math.max(tc, Math.min(nc, d.z * v)), le = ee / d.z;
    x(I === void 0), y(se({ z: ee, tx: K - (K - d.tx) * le, ty: Z - (Z - d.ty) * le }));
  }, T = (v) => {
    const I = j.current, P = t.tracks.find((Ue) => Ue.line.id === v);
    if (!I || !P) return;
    const b = P.pts.map((Ue) => ie(Ue.x, Ue.y)), K = Math.min(...b.map((Ue) => Ue.x)), Z = Math.max(...b.map((Ue) => Ue.x)), ee = Math.min(...b.map((Ue) => Ue.y)), le = Math.max(...b.map((Ue) => Ue.y)), Pe = Math.min(nc, I.clientWidth * 0.85 / ((Z - K + 120) * Bn), I.clientHeight * 0.8 / ((le - ee + 160) * Bn));
    ae((K + Z) / 2, (ee + le) / 2 - 20, Pe), p(null);
  }, D = (v) => {
    !d || v.target.closest("button, a, .dio-pop, .dio-legend") || (R.current = { x: v.clientX, y: v.clientY, tx: d.tx, ty: d.ty, moved: !1 }, v.currentTarget.setPointerCapture(v.pointerId), x(!1));
  }, $ = (v) => {
    const I = R.current;
    if (!I || !d) return;
    const P = v.clientX - I.x, b = v.clientY - I.y;
    Math.abs(P) + Math.abs(b) > 3 && (I.moved = !0), y(se({ z: d.z, tx: I.tx + P, ty: I.ty + b }));
  }, F = () => {
    R.current && !R.current.moved && p(null), R.current = null;
  };
  z.useEffect(() => {
    const v = j.current;
    if (!v) return;
    const I = (P) => {
      if (!P.ctrlKey) return;
      P.preventDefault();
      const b = v.getBoundingClientRect();
      C(Math.exp(-P.deltaY * 25e-4), P.clientX - b.left, P.clientY - b.top);
    };
    return v.addEventListener("wheel", I, { passive: !1 }), () => v.removeEventListener("wheel", I);
  }), z.useEffect(() => {
    if (!M) return;
    const v = (I) => I.key === "Escape" && p(null);
    return window.addEventListener("keydown", v), () => window.removeEventListener("keydown", v);
  }, [M]);
  const L = (v) => t.tracks.find((I) => I.line.id === v), G = (v) => L(v.line).pts.slice(v.from, v.to + 1).map((I) => ie(I.x, I.y)).map((I) => `${I.x.toFixed(1)},${I.y.toFixed(1)}`).join(" "), V = (v) => {
    const I = L(v.line).pts;
    if (v.from === v.to) return ie(I[v.from].x, I[v.from].y);
    const P = Math.floor((v.from + v.to) / 2), b = I[P], K = I[Math.min(v.to, P + 1)];
    return ie((b.x + K.x) / 2, (b.y + K.y) / 2);
  }, J = (v) => wn.find((I) => I.id === v), q = (v, I) => {
    var K;
    v.stopPropagation();
    const P = (K = E.current) == null ? void 0 : K.getBoundingClientRect(), b = v.currentTarget.getBoundingClientRect();
    P && p({ ...I, x: b.left + b.width / 2 - P.left, y: b.top - P.top });
  }, oe = (B == null ? void 0 : B.stretches.filter((v) => v.kind !== "slow")) ?? [], pe = ((B == null ? void 0 : B.stretches) ?? []).filter((v) => v.kind === "closed").flatMap((v) => {
    const I = L(v.line).pts;
    return (v.from === v.to ? [[v.from, v.from]] : [
      [v.from, v.from + 1],
      [v.to, v.to - 1]
    ]).map(([b, K]) => {
      const Z = I[b], ee = I[K];
      return { st: v, ...ie(Z.x + (ee.x - Z.x) * 0.3, Z.y + (ee.y - Z.y) * 0.3) };
    });
  }), je = (B == null ? void 0 : B.stretches.filter((v) => v.kind === "slow")) ?? [], ve = [
    ...je.reduce((v, I) => {
      const P = `${I.line}:${I.from}-${I.to}`;
      return v.set(P, [...v.get(P) ?? [], I]), v;
    }, /* @__PURE__ */ new Map()).values()
  ], He = (d == null ? void 0 : d.z) ?? 1;
  return /* @__PURE__ */ i.jsxs("section", { className: "model dio", ref: E, "aria-labelledby": "dio-title", children: [
    /* @__PURE__ */ i.jsxs("div", { className: "news-head", children: [
      /* @__PURE__ */ i.jsx("h2", { id: "dio-title", children: "The TTC" }),
      /* @__PURE__ */ i.jsxs("span", { className: "model-sub", children: [
        "Every subway and LRT stop, live",
        (o == null ? void 0 : o.fetchedAt) && /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
          " · as of ",
          Ya(o.fetchedAt)
        ] })
      ] })
    ] }),
    /* @__PURE__ */ i.jsx("div", { className: "model-lines", role: "group", "aria-label": "Lines", children: wn.map((v) => /* @__PURE__ */ i.jsxs("button", { className: "model-line", onClick: () => T(v.id), title: `Go to Line ${v.id} ${v.name}`, children: [
      /* @__PURE__ */ i.jsx("span", { className: "model-bullet", style: { background: v.colour, color: v.ink }, children: v.id }),
      /* @__PURE__ */ i.jsx("span", { className: "model-line-name", children: v.name }),
      B && B.soon[v.id] && (B.state[v.id] === "normal" || B.state[v.id] === "slow") ? /* @__PURE__ */ i.jsx("span", { className: "model-state soon", children: B.soon[v.id] }) : /* @__PURE__ */ i.jsx("span", { className: `model-state ${(B == null ? void 0 : B.state[v.id]) ?? "normal"}`, children: B ? ag[B.state[v.id]] : "…" })
    ] }, v.id)) }),
    /* @__PURE__ */ i.jsxs(
      "div",
      {
        className: "dio-view",
        ref: j,
        onPointerDown: D,
        onPointerMove: $,
        onPointerUp: F,
        onPointerCancel: F,
        role: "img",
        "aria-label": "A model railway of the TTC subway and LRT lines. Drag to move about; use the buttons to zoom.",
        children: [
          d && /* @__PURE__ */ i.jsxs(
            "div",
            {
              className: `dio-world${g ? " gliding" : ""}`,
              style: {
                width: N,
                height: Y,
                transform: `translate(${d.tx}px, ${d.ty}px) scale(${d.z})`,
                "--inv": 1 / He
              },
              children: [
                n && /* @__PURE__ */ i.jsx("img", { className: "dio-art", src: n, alt: "", draggable: !1 }),
                n && /* @__PURE__ */ i.jsx(Av, { tracks: t.tracks, px: O, view: B }),
                n && s && /* @__PURE__ */ i.jsx("img", { className: "dio-art", src: s, alt: "", draggable: !1 }),
                e && n && t.lights.map((v, I) => /* @__PURE__ */ i.jsx("i", { className: "dio-flame", style: { ...Vr(v.x, v.y), animationDelay: `${-I * 0.37}s` } }, I)),
                /* @__PURE__ */ i.jsxs("svg", { className: "dio-overlay", viewBox: `0 0 ${zn} ${Wr}`, preserveAspectRatio: "none", children: [
                  /* @__PURE__ */ i.jsx("defs", { children: /* @__PURE__ */ i.jsxs("pattern", { id: "dio-stripes", width: 10, height: 10, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)", children: [
                    /* @__PURE__ */ i.jsx("rect", { width: 10, height: 10, fill: "#f4f1ea" }),
                    /* @__PURE__ */ i.jsx("rect", { width: 5, height: 10, fill: "#d0281c" })
                  ] }) }),
                  B == null ? void 0 : B.stretches.map((v, I) => /* @__PURE__ */ i.jsx("polyline", { points: G(v), className: `dio-trouble ${v.kind}` }, `t${I}`)),
                  pe.map((v, I) => /* @__PURE__ */ i.jsxs(
                    "g",
                    {
                      className: "dio-barrier",
                      transform: `translate(${v.x.toFixed(1)} ${v.y.toFixed(1)})`,
                      onClick: (P) => q(P, {
                        title: `No service, Line ${v.st.line}`,
                        items: [{ line: J(v.st.line), alert: v.st.alert, text: On(v.st.alert) }]
                      }),
                      children: [
                        /* @__PURE__ */ i.jsx("title", { children: On(v.st.alert) }),
                        /* @__PURE__ */ i.jsx("ellipse", { cx: 0, cy: 2, rx: 24, ry: 6, fill: "#000", opacity: 0.25 }),
                        /* @__PURE__ */ i.jsx("rect", { x: -17, y: -16, width: 3, height: 18, fill: "#3a3a3a" }),
                        /* @__PURE__ */ i.jsx("rect", { x: 14, y: -16, width: 3, height: 18, fill: "#3a3a3a" }),
                        /* @__PURE__ */ i.jsx("rect", { x: -22, y: -24, width: 44, height: 10, rx: 1.5, fill: "url(#dio-stripes)", stroke: "#5a1410", strokeWidth: 1 })
                      ]
                    },
                    `b${I}`
                  )),
                  je.map((v, I) => /* @__PURE__ */ i.jsx(
                    "polyline",
                    {
                      points: G(v),
                      className: "dio-slow-hit",
                      onClick: (P) => q(P, {
                        title: `Slow zone, Line ${v.line}`,
                        items: [{ line: J(v.line), alert: v.alert, text: On(v.alert) }]
                      }),
                      children: /* @__PURE__ */ i.jsx("title", { children: On(v.alert) })
                    },
                    `z${I}`
                  ))
                ] }),
                t.stations.map((v) => {
                  const I = ie(v.x, v.y);
                  return /* @__PURE__ */ i.jsx("span", { className: `dio-stn${v.major ? " major" : ""}`, style: Vr(I.x, I.y - 34), children: /* @__PURE__ */ i.jsxs("span", { className: "dio-stn-name", style: { left: v.label.dx * Bn, top: (v.label.dy + 34) * Bn }, children: [
                    v.lines.map((P) => /* @__PURE__ */ i.jsx("i", { className: "dio-dot", style: { background: J(P).colour } }, P)),
                    v.name
                  ] }) }, v.name);
                }),
                n && /* @__PURE__ */ i.jsx(op, { perches: t.perches, species: "jay" }),
                n && /* @__PURE__ */ i.jsx(op, { perches: t.perches, species: "cardinal" }),
                t.homes.filter((v) => v.label).map((v) => /* @__PURE__ */ i.jsx("span", { className: `dio-home ${v.who}${v.landmark ? " landmark" : ""}`, style: Vr(v.x, v.y), children: /* @__PURE__ */ i.jsx("span", { className: "dio-home-tag", children: v.label }) }, v.who)),
                oe.map((v, I) => {
                  const P = V(v);
                  return /* @__PURE__ */ i.jsx(
                    "button",
                    {
                      className: `dio-lamp ${v.kind}`,
                      style: Vr(P.x, P.y - 46),
                      onClick: (b) => q(b, {
                        title: `${hp[v.kind]}, Line ${v.line}`,
                        items: [{ line: J(v.line), alert: v.alert, text: On(v.alert) }]
                      }),
                      "aria-label": `${hp[v.kind]} on Line ${v.line}: ${On(v.alert)}`
                    },
                    `l${I}`
                  );
                }),
                ve.map((v, I) => {
                  const P = v[0], b = V(P);
                  return /* @__PURE__ */ i.jsx(
                    "button",
                    {
                      className: "dio-slow-sign",
                      style: Vr(b.x, b.y - 30),
                      onClick: (K) => q(K, {
                        title: `Slow zone${v.length > 1 ? "s" : ""}, Line ${P.line}`,
                        items: v.map((Z) => ({ line: J(Z.line), alert: Z.alert, text: On(Z.alert) }))
                      }),
                      "aria-label": `Slow zone on Line ${P.line}: ${On(P.alert)}`,
                      title: "Slow zone"
                    },
                    `s${I}`
                  );
                }),
                B == null ? void 0 : B.outages.map((v, I) => {
                  const P = t.stations.find((le) => le.name === v.station);
                  if (!P) return null;
                  const b = P.bare ? 0 : 0.52 + P.shift, K = (P.major ? 0.3 : 0.15) - P.slide, Z = ie(P.x, P.y), ee = P.bare ? { x: Z.x + P.label.dx, y: Z.y + P.label.dy + 26 } : ie(P.x - P.hy * P.side * b - P.hx * K, P.y + P.hx * P.side * b - P.hy * K);
                  return /* @__PURE__ */ i.jsx(
                    "button",
                    {
                      className: "dio-outage",
                      style: Vr(ee.x, ee.y - 6),
                      onClick: (le) => q(le, {
                        title: `${v.station}: ${v.what.toLowerCase()} out of service`,
                        items: [{ alert: v.alert, text: v.alert.header }]
                      }),
                      "aria-label": `${v.what} out of service at ${v.station}`
                    },
                    `o${I}`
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
            /* @__PURE__ */ i.jsx("button", { onClick: () => C(1.35), "aria-label": "Zoom in", title: "Zoom in", children: "+" }),
            /* @__PURE__ */ i.jsx("button", { onClick: () => C(1 / 1.35), "aria-label": "Zoom out", title: "Zoom out", children: "−" }),
            /* @__PURE__ */ i.jsx("button", { onClick: ne, "aria-label": "Back to the start", title: "Back to the start", children: "⌂" })
          ] })
        ]
      }
    ),
    M && /* @__PURE__ */ i.jsxs(
      "div",
      {
        className: "model-pop dio-pop",
        style: { left: M.x, top: M.y },
        onClick: (v) => v.stopPropagation(),
        role: "dialog",
        "aria-label": M.title,
        children: [
          /* @__PURE__ */ i.jsx("button", { className: "model-pop-close", onClick: () => p(null), "aria-label": "Close", children: "×" }),
          /* @__PURE__ */ i.jsx("strong", { children: M.title }),
          M.items.map((v, I) => /* @__PURE__ */ i.jsxs("div", { className: "model-pop-item", children: [
            v.line && /* @__PURE__ */ i.jsx("span", { className: "model-bullet small", style: { background: v.line.colour, color: v.line.ink }, children: v.line.id }),
            /* @__PURE__ */ i.jsxs("span", { children: [
              v.text,
              v.alert.direction && /* @__PURE__ */ i.jsxs("span", { className: "model-pop-meta", children: [
                " · ",
                v.alert.direction
              ] }),
              v.alert.start && /* @__PURE__ */ i.jsxs("span", { className: "model-pop-meta", children: [
                " ",
                "· since ",
                pp(v.alert.start),
                ", ",
                Ya(v.alert.start)
              ] }),
              v.alert.end && /* @__PURE__ */ i.jsxs("span", { className: "model-pop-meta", children: [
                " ",
                "· until ",
                pp(v.alert.end),
                ", ",
                Ya(v.alert.end)
              ] })
            ] })
          ] }, I))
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
const ce = (e) => [{ region: "Ontario", note: e }], rc = (e) => [{ region: "Ontario (Leamington)", note: e }], Rv = {
  maple: {
    name: "Ahornsirup",
    blurb: "Die allererste Ernte des Jahres in Ontario, gezapft, solange die Nächte noch frieren.",
    pick: "Golden/Delicate zum Beträufeln, Amber für alles, Dark/Robust zum Backen.",
    keep: "Nach dem Öffnen kühl lagern. Ungeöffnet jahrelang haltbar.",
    sources: ce("Zuckerbusch-Saison: frischer Sirup und Ahornfeste nördlich der Stadt.")
  },
  ramps: {
    name: "Wilder Lauch (Ramps)",
    blurb: "Würziges, knoblauchiges Frühlingsgrün. Kaum da, schon wieder vorbei.",
    pick: "Frische Blätter, feste weiße Zwiebelchen, nichts Schleimiges.",
    keep: "In ein feuchtes Tuch gewickelt in den Kühlschrank. Innerhalb von 3 Tagen verbrauchen.",
    sources: ce("In den Wäldern Ontarios gesammelt, nur wenige Wochen lang.")
  },
  rhubarb: {
    name: "Rhabarber",
    blurb: "Säuerliche rosa Stangen: Die Kuchensaison beginnt.",
    pick: "Knackige, glänzende Stangen. Röter ist hübscher, aber nicht unbedingt süßer.",
    keep: "Eingewickelt bis zu einer Woche im Kühlschrank. Klein geschnitten lässt er sich perfekt einfrieren.",
    sources: ce("Getriebener Rhabarber kommt früher, ab März.")
  },
  fiddleheads: {
    name: "Farnspitzen (Fiddleheads)",
    blurb: "Fest eingerollte Farntriebe, grasig im Geschmack, ein wenig wie Spargel.",
    pick: "Fest eingerollte, leuchtend grüne Spiralen mit etwas brauner, papierartiger Hülle.",
    keep: "Laut Health Canada 15 Minuten kochen oder 10–12 Minuten dämpfen und das Kochwasser wegschütten. Niemals roh essen.",
    sources: ce("Triebe des Straußenfarns, etwa drei Wochen lang gesammelt.")
  },
  asparagus: {
    name: "Spargel",
    blurb: "Das Aushängeschild des Frühlings in Ontario. Lokaler Spargel ist süßer und knackiger als Importware.",
    pick: "Geschlossene Spitzen, feuchte Schnittenden, Stangen, die sauber brechen.",
    keep: "Aufrecht in ein Glas mit etwas Wasser in den Kühlschrank stellen.",
    sources: ce("Spargel aus Ontario wird etwa 6–8 Wochen lang täglich geerntet.")
  },
  strawberries: {
    name: "Erdbeeren",
    blurb: "Klein, durch und durch rot und kein Vergleich zu den Winterschalen.",
    pick: "Tiefrot bis zum Kelch, duftend, keine weißen Spitzen.",
    keep: "Erst kurz vor dem Essen waschen. Innerhalb von 2 Tagen essen.",
    sources: ce("Einmaltragende Sorten haben im Juni Hochsaison. Immertragende Sorten liefern bis in den Oktober.")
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
    sources: ce("Süß- und Sauerkirschen aus Niagara. Sauerkirschen sind die Kuchenkirschen.")
  },
  raspberries: {
    name: "Himbeeren",
    blurb: "Zart und flüchtig. Die lokalen schmecken wirklich nach Himbeere.",
    pick: "Trocken, prall, keine Saftflecken am Schalenboden.",
    keep: "In einer Lage auf einem Tuch, am selben oder nächsten Tag essen.",
    sources: ce("Sommerernte im Juli, Herbsthimbeeren bis in den Oktober.")
  },
  blueberries: {
    name: "Heidelbeeren",
    blurb: "Wilde Heidelbeeren aus Ontario sind winzig und intensiv. Ideal zum Backen.",
    pick: "Silbrig bereift, fest, keine rot-grünen dabei.",
    keep: "Ungewaschen etwa eine Woche im Kühlschrank. Flach auf einem Blech einfrieren.",
    sources: ce("Kulturheidelbeeren und winzige wilde Heidelbeeren aus dem Norden.")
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
    sources: ce("Freiland- und alte Sorten. Roma-Tomaten im September: Zeit zum Soße-Einkochen.")
  },
  peaches: {
    name: "Pfirsiche",
    blurb: "Pfirsiche aus Niagara im August sind ein erstklassiger Grund, hier zu leben.",
    pick: "Goldene Grundfarbe, duftend, an der Schulter leicht nachgebend.",
    keep: "Bei Zimmertemperatur nachreifen lassen, dann ein bis zwei Tage in den Kühlschrank.",
    sources: ce("Pfirsiche aus Niagara. Zuerst Redhaven, dann steinlösende Sorten.")
  },
  plums: {
    name: "Pflaumen",
    blurb: "Blaue Zwetschgen ergeben die besten Kuchen im Spätsommer.",
    pick: "Bereift, leicht nachgebend, schwer für ihre Größe.",
    keep: "Bei Zimmertemperatur nachreifen, im Kühlschrank halten.",
    sources: ce("Darunter italienische Zwetschgen, ideal zum Backen.")
  },
  pears: {
    name: "Birnen",
    blurb: "Bartlett im Spätsommer, berostete Bosc bis in den Herbst.",
    pick: "Am Hals prüfen: reif, wenn er auf Druck nachgibt.",
    keep: "Bei Zimmertemperatur nachreifen. Birnen reifen von innen nach außen.",
    sources: ce("Zuerst Bartlett (Williams Christ), dann Bosc.")
  },
  apples: {
    name: "Äpfel",
    blurb: "Im Herbst frisch gepflückte Äpfel aus Ontario, den ganzen Winter gute Lageräpfel.",
    pick: "Fest, keine weichen Stellen. Jede Woche eine neue Sorte probieren.",
    keep: "Im Kühlschrank wochenlang knackig. Getrennt von anderem Obst und Gemüse lagern.",
    sources: ce("Honeycrisp, McIntosh, Ambrosia und Northern Spy für Kuchen.")
  },
  grapes: {
    name: "Concord-Trauben",
    blurb: "Lose Haut, parfümiert, schmeckt wie Traubengelee schmecken sollte. Nur wenige Wochen lang.",
    pick: "Duftend, prall, noch an der Rispe.",
    keep: "Ungewaschen etwa eine Woche im Kühlschrank.",
    sources: ce("Concord- und Coronation-Trauben aus Niagara reifen ab September; andere Trauben aus Ontario gibt es schon ab August.")
  },
  garlic: {
    name: "Knoblauch",
    blurb: "Hardneck-Knoblauch aus Ontario ist scharf und großzehig. Im Juni kommen zuerst die Blütenstängel.",
    pick: "Feste, schwere Knollen ohne Austrieb.",
    keep: "Kühl, trocken und dunkel. Nicht im Kühlschrank.",
    sources: ce("Blütenstängel im Juni, frische Knollen ab Juli.")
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
    sources: ce("Auf Märkten nach violettem und orangem Blumenkohl und Romanesco suchen.")
  },
  kale: {
    name: "Grünkohl",
    blurb: "Frost macht Grünkohl süß, der beste kommt also im Spätherbst.",
    pick: "Knackige Blätter, klein bis mittelgroß.",
    keep: "In einem Beutel etwa eine Woche im Kühlschrank.",
    sources: ce("Nach dem ersten Frost süßer.")
  },
  carrots: {
    name: "Karotten",
    blurb: "Im Sommer Bundkarotten mit Grün, den ganzen Winter süße Lagerkarotten.",
    pick: "Fest, glatt, frisches Grün, falls noch dran.",
    keep: "Grün abdrehen, im Beutel in den Kühlschrank. Hält wochenlang.",
    sources: ce("Karotten aus dem Holland Marsh werden bis ins Frühjahr eingelagert.")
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
    sources: ce("Winzige Frühkartoffeln im Juli. Haupternte im Herbst.")
  },
  onions: {
    name: "Zwiebeln",
    blurb: "Im Spätsommer frische süße Zwiebeln, den Großteil des Jahres getrocknete Lagerzwiebeln.",
    pick: "Trockene, papierartige Schale, fester Hals.",
    keep: "Kühl, dunkel, luftig. Getrennt von Kartoffeln.",
    sources: ce("Zwiebeln aus dem Holland Marsh werden getrocknet und fast das ganze Jahr gelagert.")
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
    sources: ce("Angebaut im Norfolk County und für den Winter nachgereift.")
  },
  pumpkin: {
    name: "Kürbisse",
    blurb: "Schnitzkürbisse für Oktober, kleine Kuchenkürbisse zum Essen.",
    pick: "Schwer, harte Schale, trockener intakter Stiel.",
    keep: "Ganz, kühl und trocken monatelang haltbar.",
    sources: ce("Zum Kochen die kleinen Zucker- oder Kuchenkürbisse nehmen.")
  },
  squash: {
    name: "Winterkürbis",
    blurb: "Butternut, Delicata und Kabocha. Günstig, süß und monatelang haltbar.",
    pick: "Matte Schale, schwer, keine weichen Stellen.",
    keep: "1–3 Monate bei Zimmertemperatur.",
    sources: ce("Butternut, Eichel-, Delicata-, Kabocha- und Spaghettikürbis.")
  },
  brussels: {
    name: "Rosenkohl",
    blurb: "Im Spätherbst am Stängel kaufen. So bleibt er frischer und sieht toll aus.",
    pick: "Kleine, feste, leuchtend grüne Röschen.",
    keep: "Ungewaschen bis zu einer Woche im Kühlschrank, am Stängel länger.",
    sources: ce("Im Herbst oft am Stängel verkauft. Nach Frost süßer.")
  },
  cranberries: {
    name: "Cranberrys",
    blurb: "Cranberrys aus Muskoka kommen zu Thanksgiving. Ein paar Beutel für den Winter einfrieren.",
    pick: "Leuchtende, harte Beeren, die springen.",
    keep: "Einen Monat im Kühlschrank, ein Jahr im Gefrierfach.",
    sources: ce("In den Mooren von Muskoka geerntet, mit dem Höhepunkt um Thanksgiving.")
  },
  cabbage: {
    name: "Kohl",
    blurb: "Der Herbst ist Kimchi- und Sauerkrautzeit. Chinakohl und Weißkohl sind jetzt am günstigsten.",
    pick: "Schwer für seine Größe, feste Blätter.",
    keep: "Wochenlang im Kühlschrank. Äußere Blätter nach Bedarf abziehen.",
    sources: ce("Weiß-, Rot-, Wirsing- und Chinakohl für die Kimchi-Saison.")
  },
  parsnips: {
    name: "Pastinaken",
    blurb: "Frost verwandelt Stärke in Zucker. Mit Honig rösten.",
    pick: "Mittelgroß, fest, keine holzigen Riesen.",
    keep: "Im Beutel wochenlang im Kühlschrank.",
    sources: ce("Überwinterte, im April gegrabene Pastinaken sind die süßesten.")
  },
  mushrooms: {
    name: "Pilze",
    blurb: "Jeden Monat lokal gezüchtet. Auch nach Kräuterseitlingen und Shiitake Ausschau halten.",
    pick: "Trocken und fest, bei Champignons geschlossene Hüte.",
    keep: "In einer Papiertüte im Kühlschrank, nie in Plastik.",
    sources: ce("Pilzfarmen in Ontario produzieren ganzjährig. Wilde Pfifferlinge und Morcheln gibt es saisonal.")
  },
  cucumbers: {
    name: "Gewächshausgurken",
    blurb: "Leamington hat die größte Ansammlung von Gewächshäusern in Nordamerika.",
    pick: "Von Ende zu Ende fest, keine weichen Spitzen.",
    keep: "Eingewickelt im wärmsten Teil des Kühlschranks.",
    sources: rc("Gewächshäuser in Leamington. Am besten von Frühling bis Herbst.")
  },
  peppers: {
    name: "Gewächshauspaprika",
    blurb: "Süße Paprika aus Leamington. Im Spätsommer kommen Freilandpaprika zum Rösten dazu.",
    pick: "Glänzend, schwer, straffe Haut.",
    keep: "Etwa eine Woche im Gemüsefach.",
    sources: rc("Von Juli bis Oktober kommen Freilandpaprika dazu.")
  },
  vinetomatoes: {
    name: "Rispentomaten",
    blurb: "Die verlässliche Wintertomate. Ganz ordentlich, aber von Juli bis Oktober gewinnen die Freilandtomaten.",
    pick: "Duftende Rispen, tiefe Farbe.",
    keep: "Auf der Arbeitsfläche, nie im Kühlschrank.",
    sources: rc()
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
    sources: ce("Grüne Bohnen und gelbe Wachsbohnen.")
  },
  radishes: {
    name: "Radieschen",
    blurb: "Scharfe Frühlingsradieschen gehören zu den ersten Feldfrüchten des Jahres.",
    pick: "Feste, glatte Knollen mit frischem Grün.",
    keep: "Grün abschneiden, dann in einer Tüte im Kühlschrank, eine Woche und länger.",
    sources: ce()
  },
  spinach: {
    name: "Spinat",
    blurb: "Zarter Spinat aus der Region, am süßesten in den kühlen Frühlingswochen.",
    pick: "Dunkelgrüne, knackige Blätter, nichts Schmieriges in der Tüte.",
    keep: "Mit Küchenpapier in einer Tüte im Kühlschrank. Innerhalb von 4 Tagen verbrauchen.",
    sources: ce("Eine Kühlwetterkultur: am besten im Frühling, mit einer zweiten Ernte im Herbst.")
  },
  eggplant: {
    name: "Auberginen",
    blurb: "Auberginen vom Feld im Spätsommer, für Parmigiana, Baba Ghanoush und den Grill.",
    pick: "Glänzend und schwer, federt beim Drücken zurück, mit grünem Kelch.",
    keep: "Kühl auf der Arbeitsfläche oder im Gemüsefach. Innerhalb weniger Tage verbrauchen.",
    sources: ce("Auf dem Markt auch nach schlanken asiatischen und kleinen italienischen Sorten schauen.")
  },
  celery: {
    name: "Staudensellerie",
    blurb: "Sellerie aus der Region ist grüner und viel aromatischer als die blasse Winterware.",
    pick: "Geschlossene, knackige Stangen mit frischem Laub.",
    keep: "In Alufolie gewickelt im Kühlschrank. Hält etwa zwei Wochen.",
    sources: ce("Vieles davon aus dem Holland Marsh, nördlich der Stadt.")
  },
  watermelon: {
    name: "Wassermelone",
    blurb: "Wassermelonen aus Ontario, reif geerntet, in den heißesten Sommerwochen.",
    pick: "Schwer, mit einem cremegelben Fleck, wo sie auf dem Feld lag.",
    keep: "Ganz auf der Arbeitsfläche. Angeschnitten abgedeckt im Kühlschrank, 3–4 Tage.",
    sources: ce()
  },
  cantaloupe: {
    name: "Cantaloupe-Melone",
    blurb: "Melonen aus der Region werden reif geerntet und duften nach Bonbons.",
    pick: "Kräftiger, süßer Duft am Stielende, das eine glatte, saubere Narbe sein sollte.",
    keep: "Auf der Arbeitsfläche, bis sie duftet, dann in den Kühlschrank.",
    sources: ce()
  },
  nectarines: {
    name: "Nektarinen",
    blurb: "Glatthäutige Pfirsiche aus Niagara.",
    pick: "Duftend, an den Schultern leicht nachgebend. Rote Farbe heißt nicht reif.",
    keep: "Auf der Arbeitsfläche nachreifen, dann einige Tage im Kühlschrank.",
    sources: ce("Aus den Obstgärten in Niagara, neben den Pfirsichen.")
  },
  haskap: {
    name: "Haskap-Beeren (Maibeeren)",
    blurb: "Länglich, blau und herb, irgendwo zwischen Heidelbeere und Himbeere.",
    pick: "Durch und durch dunkel blauviolett. Grünes Fruchtfleisch heißt unreif.",
    keep: "Kühlschrank, innerhalb weniger Tage essen. Lassen sich gut einfrieren.",
    sources: ce("Reif etwa zur selben Zeit wie die ersten Erdbeeren.")
  },
  currants: {
    name: "Rote Johannisbeeren",
    blurb: "Leuchtende, säuerliche Rispen für Gelee, Rote Grütze und Summer Pudding.",
    pick: "Glänzend und durchscheinend, noch an den Rispen.",
    keep: "An den Rispen im Kühlschrank, bis zu einer Woche. Mit einer Gabel abstreifen.",
    sources: ce()
  },
  gooseberries: {
    name: "Stachelbeeren",
    blurb: "Herbe grüne Stachelbeeren für Crumble und Stachelbeerkuchen. Reife rote isst man frisch.",
    pick: "Fest und grün zum Kochen, weich und rötlich zum Naschen.",
    keep: "Kühlschrank, bis zu einer Woche. Vor dem Verwenden Stiel und Blüte abzupfen.",
    sources: ce()
  },
  scapes: {
    name: "Knoblauchtriebe",
    blurb: "Der geschwungene Blütenstängel des Hartknoblauchs: mildes, grünes Knoblaucharoma für Pesto und den Grill.",
    pick: "Zart und geringelt, bevor die Knospe anschwillt.",
    keep: "In einer Tüte im Kühlschrank, 2–3 Wochen.",
    sources: ce("Im Juni von den Knoblauchpflanzen abgebrochen, damit die Knollen dicker werden.")
  },
  rutabaga: {
    name: "Steckrüben",
    blurb: "Süßlich-pfeffrige Rübe zum Stampfen mit Karotten und Butter.",
    pick: "Schwer und fest, mit glatter Schale.",
    keep: "Kühl und dunkel oder im Kühlschrank, wochenlang.",
    sources: ce("Oft gewachst verkauft und oft als „turnip“ beschriftet.")
  },
  bokchoy: {
    name: "Pak Choi",
    blurb: "Pak Choi und Shanghai-Choy aus Ontario, am besten im kühlen Herbst.",
    pick: "Knackige weiße Stiele und frische Blätter. Kleine Köpfe sind am zartesten.",
    keep: "In einer Tüte im Kühlschrank, knapp eine Woche.",
    sources: ce()
  },
  rapini: {
    name: "Cima di Rapa (Rapini)",
    blurb: "Bitterer Stängelkohl: kurz blanchieren, dann mit Knoblauch, Chili und Olivenöl braten.",
    pick: "Kleine, noch geschlossene Knospen, frisch geschnittene Stiele.",
    keep: "In ein feuchtes Tuch gewickelt im Kühlschrank, etwa 3 Tage.",
    sources: ce()
  },
  daikon: {
    name: "Daikon-Rettich",
    blurb: "Großer, milder Rettich für Kkakdugi, Pickles und Suppen. Herbst-Daikon ist am knackigsten.",
    pick: "Schwer und fest, mit glänzender Schale.",
    keep: "Eingewickelt im Kühlschrank, 1–2 Wochen.",
    sources: ce()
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
    sources: ce("Vom Spätsommer bis zum ersten Frost.")
  },
  morels: {
    name: "Morcheln",
    blurb: "Wabenförmige Wildpilze, die Krönung des Sammelns im Frühling.",
    pick: "Halbiert durchgehend hohl, trocken und elastisch.",
    keep: "In einer Papiertüte im Kühlschrank, 2–3 Tage. Immer durchgaren: Roh machen Morcheln krank.",
    sources: ce("Im Frühlingswald gesammelt. Das Angebot ist nie sicher.")
  },
  chanterelles: {
    name: "Pfifferlinge",
    blurb: "Goldene, nach Aprikose duftende Wildpilze aus den Wäldern Ontarios.",
    pick: "Fest und trocken, mit stumpfen Leisten (keinen echten Lamellen), die am Stiel herablaufen.",
    keep: "In einer Papiertüte im Kühlschrank, einige Tage. Abbürsten statt waschen.",
    sources: ce("Gesammelt von Mitte Juli bis Anfang August.")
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
function _v(e) {
  const t = Rv[e.id];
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
const Dv = Object.fromEntries(lr.map((e) => [e.id, _v(e)])), mp = { peak: 3, season: 2, storage: 1, off: 0 };
function og(e, t) {
  var n, r;
  return (n = e.peak) != null && n.includes(t) ? "peak" : e.months.includes(t) ? "season" : (r = e.storage) != null && r.includes(t) ? "storage" : "off";
}
function Ts(e, t) {
  let n = { status: "off", source: e.sources[0] };
  for (const r of e.sources) {
    const s = og(r, t);
    mp[s] > mp[n.status] && (n = { status: s, source: r });
  }
  return e.origin === "yearround" && n.status === "off" && (n.status = "season"), n;
}
function Pv(e, t) {
  for (let n = 1; n < 12; n++) {
    const r = Ts(e, (t + n) % 12).status;
    if (r === "peak" || r === "season") return n;
  }
  return null;
}
function Ja(e) {
  return e === 11 || e <= 1 ? "winter" : e <= 4 ? "spring" : e <= 7 ? "summer" : "autumn";
}
function zd(e) {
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
const Ov = {
  de: ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
}, Bv = {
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
function Rd(e) {
  const t = Ov[e], n = t.map((s) => s.slice(0, 3)), r = Bv[e];
  return {
    lang: e,
    t: r,
    months: t,
    mon: n,
    item: (s) => e === "de" ? Dv[s.id] ?? s : s,
    store: (s) => e === "de" ? { ...s, near: s.nearDe ?? s.near, note: s.noteDe ?? s.note } : s,
    range: (s) => zd(s).map(([a, o]) => o === 12 ? r.allYear : o === 1 ? n[a] : `${n[a]}–${n[(a + o - 1) % 12]}`).join(", ")
  };
}
const lg = z.createContext(Rd("de"));
function cg({ value: e, children: t }) {
  return /* @__PURE__ */ i.jsx(lg.Provider, { value: e, children: t });
}
const Ct = () => z.useContext(lg), Ve = Math.PI / 180, Wv = 864e5, Kv = 2440588, Hv = 2451545, Do = Ve * 23.4397, ug = (e) => e.valueOf() / Wv - 0.5 + Kv - Hv, dg = (e, t) => Math.atan2(Math.sin(e) * Math.cos(Do) - Math.tan(t) * Math.sin(Do), Math.cos(e)), fg = (e, t) => Math.asin(Math.sin(t) * Math.cos(Do) + Math.cos(t) * Math.sin(Do) * Math.sin(e)), hg = (e, t, n) => Math.atan2(Math.sin(e), Math.cos(e) * Math.sin(t) - Math.tan(n) * Math.cos(t)), pg = (e, t, n) => Math.asin(Math.sin(t) * Math.sin(n) + Math.cos(t) * Math.cos(n) * Math.cos(e)), mg = (e, t) => Ve * (280.16 + 360.9856235 * e) - t;
function gg(e) {
  const t = Ve * (357.5291 + 0.98560028 * e), n = Ve * (1.9148 * Math.sin(t) + 0.02 * Math.sin(2 * t) + 3e-4 * Math.sin(3 * t)), r = t + n + Ve * 102.9372 + Math.PI;
  return { dec: fg(r, 0), ra: dg(r, 0) };
}
function Uv(e) {
  const t = Ve * (218.316 + 13.176396 * e), n = Ve * (134.963 + 13.064993 * e), r = Ve * (93.272 + 13.22935 * e), s = t + Ve * 6.289 * Math.sin(n), a = Ve * 5.128 * Math.sin(r);
  return { ra: dg(s, a), dec: fg(s, a), dist: 385001 - 20905 * Math.cos(n) };
}
function du(e, t, n) {
  const r = Ve * -n, s = Ve * t, a = ug(e), o = gg(a), l = mg(a, r) - o.ra;
  return { altitude: pg(l, s, o.dec) / Ve, azimuth: hg(l, s, o.dec) / Ve };
}
function Di(e, t, n) {
  const r = Ve * -n, s = Ve * t, a = ug(e), o = Uv(a), l = mg(a, r) - o.ra;
  let c = pg(l, s, o.dec);
  c > 0 && (c += 2967e-7 / Math.tan(c + 312536e-8 / (c + 0.08901179)));
  const u = Math.atan2(Math.sin(l), Math.tan(s) * Math.cos(o.dec) - Math.sin(o.dec) * Math.cos(l)), f = gg(a), h = 149598e3, d = Math.acos(Math.sin(f.dec) * Math.sin(o.dec) + Math.cos(f.dec) * Math.cos(o.dec) * Math.cos(f.ra - o.ra)), y = Math.atan2(h * Math.sin(d), o.dist - h * Math.cos(d)), g = Math.atan2(
    Math.cos(f.dec) * Math.sin(f.ra - o.ra),
    Math.sin(f.dec) * Math.cos(o.dec) - Math.cos(f.dec) * Math.sin(o.dec) * Math.cos(f.ra - o.ra)
  );
  return {
    altitude: c / Ve,
    azimuth: hg(l, s, o.dec) / Ve,
    fraction: (1 + Math.cos(y)) / 2,
    phase: 0.5 + 0.5 * y * (g < 0 ? -1 : 1) / Math.PI,
    // Measured from the zenith, eastward. Facing south, east is to the left,
    // so on screen that is counter-clockwise: negate for canvas rotation.
    limbAngle: -(g - u)
  };
}
function Gv(e) {
  const t = (e % 1 + 1) % 1;
  return t < 0.03 || t > 0.97 ? "new" : t < 0.22 ? "waxingCrescent" : t < 0.28 ? "firstQuarter" : t < 0.47 ? "waxingGibbous" : t < 0.53 ? "full" : t < 0.72 ? "waningGibbous" : t < 0.78 ? "lastQuarter" : "waningCrescent";
}
const Po = 43.7069, Oo = -79.3985;
function Zv(e, t, n) {
  return e >= 95 ? "storm" : e >= 71 && e <= 77 || e === 85 || e === 86 || n > 0.05 ? "snow" : e >= 61 && e <= 67 || e >= 80 && e <= 82 ? "rain" : e >= 51 && e <= 57 ? "drizzle" : e === 45 || e === 48 ? "fog" : t > 0.2 ? "rain" : e >= 2 ? "cloudy" : "clear";
}
const gp = (e, t, n) => new Date(Date.parse(`${e}T00:00:00Z`) + t * 6e4 - n * 1e3);
function Vv(e, t) {
  return { alt: (s) => du(gp(e, s, t), Po, Oo).altitude, moonAt: (s) => Di(gp(e, s, t), Po, Oo) };
}
const Qv = `https://api.open-meteo.com/v1/forecast?latitude=${Po}&longitude=${Oo}&hourly=temperature_2m,apparent_temperature,precipitation,snowfall,snow_depth,weather_code,cloud_cover,wind_speed_10m,uv_index&daily=sunrise,sunset,temperature_2m_max,temperature_2m_min&forecast_days=1&timezone=America%2FToronto`, yp = (e) => Number(e.slice(11, 13)) * 60 + Number(e.slice(14, 16));
function Yv(e, t, n, r, s) {
  const { alt: a, moonAt: o } = Vv(e, t), l = n.map((h, d) => ({
    ...h,
    hour: d,
    sky: Zv(h.code, h.precip, h.snowfall),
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
const Jv = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${Po}&longitude=${Oo}&hourly=us_aqi&forecast_days=1&timezone=America%2FToronto`;
async function qv(e) {
  var c;
  const [t, n] = await Promise.all([
    fetch(Qv, { signal: e }),
    // the air quality is a nice-to-have: the street still shows without it
    fetch(Jv, { signal: e }).then((u) => u.ok ? u.json() : null).catch(() => null)
  ]);
  if (!t.ok) throw new Error(`Open-Meteo answered ${t.status}`);
  const r = await t.json(), s = ((c = n == null ? void 0 : n.hourly) == null ? void 0 : c.us_aqi) ?? [], a = r.hourly, o = a.time[0].slice(0, 10), l = Yv(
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
  return r.daily.sunrise[0] && (l.sunrise = yp(r.daily.sunrise[0])), r.daily.sunset[0] && (l.sunset = yp(r.daily.sunset[0])), l;
}
function mr(e, t, n) {
  const r = Math.max(0, Math.min(23, t / 60 - 0.5)), s = Math.floor(r), a = Math.min(23, s + 1), o = e.hours[s][n], l = e.hours[a][n];
  return o + (l - o) * (r - s);
}
const jr = (e, t) => e.hours[Math.max(0, Math.min(23, Math.floor(t / 60)))], Ws = (e) => e < 3 ? "low" : e < 6 ? "moderate" : e < 8 ? "high" : e < 11 ? "veryHigh" : "extreme", va = { low: "#4caf50", moderate: "#e8c62a", high: "#f28c28", veryHigh: "#d8342c", extreme: "#8e44ad" }, Ks = (e) => e <= 50 ? "good" : e <= 100 ? "moderate" : e <= 150 ? "sensitive" : e <= 200 ? "unhealthy" : e <= 300 ? "veryUnhealthy" : "hazardous", $a = {
  good: "#4caf50",
  moderate: "#e8c62a",
  sensitive: "#f28c28",
  unhealthy: "#d8342c",
  veryUnhealthy: "#8e44ad",
  hazardous: "#7a1f2b"
};
function Xv(e, t) {
  return (e.sky === "rain" || e.sky === "drizzle" || e.sky === "storm") && e.temp > 1 ? "rain" : e.sky === "snow" || e.feels < 4 ? "winter" : t && e.hour >= 8 && e.hour < 19 ? "hike" : e.feels < 18 ? "office" : "summer";
}
const e3 = (e) => [0, 6].includes((/* @__PURE__ */ new Date(`${e}T12:00:00Z`)).getUTCDay()), t3 = (e) => e.uv >= 6 && e.sky !== "rain" && e.sky !== "drizzle" && e.sky !== "storm" && e.sky !== "snow", n3 = (e) => (e.aqi ?? 0) > 150, yg = 60, xg = 120, sc = 112, nn = "#eac2a0", r3 = "#1b1714", s3 = {
  // a grey raincoat, hood up, over dark trousers and rubber boots
  rain: { coat: "#8a9098", hem: 92, sleeve: "#8a9098", legs: "#2a3040", shoes: "#2e3238", boots: 20, hands: nn, pack: "#3f6b5a" },
  winter: { coat: "#2c3e66", hem: 96, sleeve: "#2c3e66", legs: "#26262c", shoes: "#5a3a26", boots: 18, hands: "#3a3a40", pack: "#3f6b5a" },
  // business casual: a navy blazer over a white blouse, grey trousers, loafers
  office: { coat: "#3a4256", hem: 76, sleeve: "#3a4256", legs: "#5a5e68", shoes: "#2a1e18", hands: nn, pack: "#3f6b5a" },
  // in the warm: a short-sleeved blouse and tailored trousers
  summer: { coat: "#f1ece2", hem: 74, sleeve: nn, legs: "#4a5262", shoes: "#2a1e18", hands: nn, pack: "#3f6b5a" },
  // hiking: a teal shell, khaki trail trousers, proper boots and a bigger pack
  hike: { coat: "#2f7d74", hem: 78, sleeve: "#2f7d74", legs: "#7a7458", shoes: "#6a4a2a", boots: 12, hands: nn, pack: "#d0642a", big: !0 }
}, i3 = [
  { leg: 24, bob: 0 },
  { leg: 2, bob: -1.6 },
  { leg: -24, bob: 0 },
  { leg: -2, bob: -1.6 }
];
function a3({ outfit: e, frame: t, shades: n, hat: r, mask: s }) {
  const a = s3[e], o = i3[t % 4], l = { x: 30, y: 80 + o.bob }, c = { x: 31, y: 50 + o.bob }, u = (y, g) => /* @__PURE__ */ i.jsxs("g", { transform: `rotate(${-y} ${l.x} ${l.y})`, opacity: g ? 0.82 : 1, children: [
    /* @__PURE__ */ i.jsx("rect", { x: l.x - 3.5, y: l.y, width: 7, height: 36, rx: 3, fill: a.legs }),
    a.boots && /* @__PURE__ */ i.jsx("rect", { x: l.x - 4, y: l.y + 36 - a.boots, width: 8, height: a.boots, rx: 2, fill: a.shoes }),
    /* @__PURE__ */ i.jsx("rect", { x: l.x - 4, y: l.y + 33, width: 13, height: 6, rx: 2.5, fill: a.shoes })
  ] }), f = (y, g) => /* @__PURE__ */ i.jsxs("g", { transform: `rotate(${-y} ${c.x} ${c.y})`, opacity: g ? 0.82 : 1, children: [
    /* @__PURE__ */ i.jsx("rect", { x: c.x - 3.5, y: c.y, width: 7, height: a.sleeve === nn ? 8 : 26, rx: 3, fill: a.coat }),
    a.sleeve === nn && /* @__PURE__ */ i.jsx("rect", { x: c.x - 3, y: c.y + 7, width: 6, height: 19, rx: 3, fill: nn }),
    /* @__PURE__ */ i.jsx("circle", { cx: c.x, cy: c.y + 27, r: 3.6, fill: a.hands })
  ] }), h = 46 + o.bob, d = { x: 32, y: 30 + o.bob };
  return /* @__PURE__ */ i.jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: `0 0 ${yg} ${xg}`, children: [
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
    /* @__PURE__ */ i.jsx("rect", { x: 29, y: 39 + o.bob, width: 6, height: 7, fill: nn }),
    /* @__PURE__ */ i.jsx("circle", { cx: d.x, cy: d.y, r: 10, fill: nn }),
    /* @__PURE__ */ i.jsx("path", { d: `M${d.x + 9.4},${d.y - 1} q2.4,1.6 0.4,3.4`, fill: nn }),
    /* @__PURE__ */ i.jsx(
      "path",
      {
        d: `M${d.x - 11},${d.y + 9} Q${d.x - 13},${d.y - 9} ${d.x - 2},${d.y - 12} Q${d.x + 9},${d.y - 13} ${d.x + 10},${d.y - 4} L${d.x + 3},${d.y - 4} Q${d.x - 2},${d.y - 2} ${d.x - 3},${d.y + 4} L${d.x - 4},${d.y + 10} Z`,
        fill: r3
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
const kg = 40, wg = 24, o3 = 40;
function l3({ frame: e }) {
  const t = e % 2 ? -1 : 0, n = Array.from({ length: 11 }, (r, s) => {
    const a = Math.PI * (0.95 + s / 10 * 0.9), o = 18 + Math.cos(a) * 11, l = 15 + t + Math.sin(a) * 9, c = 18 + Math.cos(a - 0.25) * 16, u = 15 + t + Math.sin(a - 0.25) * 13;
    return /* @__PURE__ */ i.jsx("path", { d: `M${o - 2},${l} L${c},${u} L${o + 2},${l + 1} Z`, fill: s % 2 ? "#8e2f20" : "#a83a26" }, s);
  });
  return /* @__PURE__ */ i.jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: `0 0 ${kg} ${wg}`, children: [
    [8, 13, 21, 26].map((r, s) => /* @__PURE__ */ i.jsx("rect", { x: r + ((s + e) % 2 ? 1.5 : -1.5), y: 19 + t, width: 3, height: 4 - t, rx: 1, fill: "#5a2a20" }, r)),
    /* @__PURE__ */ i.jsx("ellipse", { cx: 18, cy: 15 + t, rx: 13, ry: 9, fill: "#b5442c" }),
    n,
    /* @__PURE__ */ i.jsx("path", { d: `M26,${10 + t} Q33,${11 + t} 37,${16 + t} Q33,${20 + t} 26,${20 + t} Z`, fill: "#e8c9a8" }),
    /* @__PURE__ */ i.jsx("circle", { cx: 37.2, cy: 16 + t, r: 1.6, fill: "#1b1714" }),
    /* @__PURE__ */ i.jsx("circle", { cx: 30, cy: 13.5 + t, r: 1.2, fill: "#1b1714" }),
    /* @__PURE__ */ i.jsx("ellipse", { cx: 27, cy: 10 + t, rx: 2, ry: 1.6, fill: "#c88a6a" })
  ] });
}
const Bo = 400, _d = 112, c3 = 256, Hs = Bo / _d * c3;
function u3() {
  const e = "#ffd88a", t = Bo - 12, n = [
    [40, 74],
    [78, 112],
    [158, 192],
    [196, 230],
    [234, 268],
    [272, 306]
  ];
  return /* @__PURE__ */ i.jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: `0 0 ${Bo} ${_d}`, children: [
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
const W = 700, xp = 806, d3 = /* @__PURE__ */ new Set(["KINTON RAMEN", "DEATH IN VENICE", "BLACKBIRD"]), vg = 250, $g = 650, jg = 1470, fu = [2010, 2120], bg = 2225, f3 = 2270, hu = [380, 520], h3 = [110, 940, 1560, 2340];
function Sg(e) {
  const t = _e(6113), n = /* @__PURE__ */ new Set(), r = [vg, $g, jg, ...fu, hu[0] + 60];
  for (const s of e)
    s.fav || s.station || d3.has(s.shop ?? "") || (r.some((a) => a > s.x && a < s.x + s.w) || t() < 0.45) && n.add(s.x);
  return n;
}
const ja = ["#e0409a", "#3fc6e0", "#f0e040", "#f4f4f4", "#e8602a", "#7ae05a", "#b05ae0"];
function Mg({ x: e, y: t, w: n, h: r, seed: s }) {
  const a = _e(s), o = ja[Math.floor(a() * ja.length)], l = ja[Math.floor(a() * ja.length)];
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
function ic({ x: e, y: t, w: n, h: r, seed: s }) {
  const a = _e(s), o = Math.max(1, Math.round(n / 34));
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsx("rect", { x: e, y: t, width: n, height: r, fill: "#a8875a" }),
    Array.from({ length: o }, (l, c) => /* @__PURE__ */ i.jsxs("g", { children: [
      /* @__PURE__ */ i.jsx("rect", { x: e + c * n / o, y: t, width: 2, height: r, fill: "#6e5636" }),
      /* @__PURE__ */ i.jsx("rect", { x: e + c * n / o + 4, y: t + 6, width: n / o * 0.6, height: 3, fill: "#c2a172", opacity: 0.6 })
    ] }, c)),
    /* @__PURE__ */ i.jsx("rect", { x: e, y: t + r * 0.45, width: n, height: 4, fill: "#000", opacity: 0.12 }),
    r > 60 && a() < 0.8 && /* @__PURE__ */ i.jsx(Mg, { x: e + 8, y: t + r * 0.25, w: Math.min(90, n - 24), h: Math.min(40, r * 0.4), seed: s + 3 })
  ] });
}
function p3({ buildings: e, closed: t }) {
  return /* @__PURE__ */ i.jsx("g", { children: e.map((n) => {
    if (n.fav === "burgershack" || n.station) return null;
    const r = _e(n.seed + 77), s = W - n.h, a = t.has(n.x), o = Math.max(1, Math.floor((n.h - 195) / 74)), l = Math.max(2, Math.floor((n.w - 24) / 44)), c = (n.w - 24) / l;
    return /* @__PURE__ */ i.jsxs("g", { children: [
      /* @__PURE__ */ i.jsx("rect", { x: n.x, y: s, width: n.w, height: n.h, fill: "#2a2418", opacity: 0.3 }),
      Array.from({ length: 3 + Math.floor(r() * 4) }, (u, f) => /* @__PURE__ */ i.jsx("rect", { x: n.x + r() * (n.w - 10), y: s + 14, width: 3 + r() * 8, height: 40 + r() * (n.h - 230), fill: "#1a1612", opacity: 0.14 + r() * 0.12 }, f)),
      /* @__PURE__ */ i.jsx("rect", { x: n.x, y: W - 40, width: n.w, height: 40, fill: "#1a1612", opacity: 0.22 }),
      Array.from(
        { length: o },
        (u, f) => Array.from({ length: l }, (h, d) => {
          const y = n.x + 12 + d * c + (c - 24) / 2, g = s + 34 + f * 74, x = r();
          return x < (a ? 0.45 : 0.08) ? /* @__PURE__ */ i.jsx(ic, { x: y, y: g, w: 24, h: 44, seed: n.seed + f * 10 + d }, `${f}-${d}`) : x < (a ? 0.75 : 0.2) ? /* @__PURE__ */ i.jsxs("g", { children: [
            /* @__PURE__ */ i.jsx("rect", { x: y, y: g, width: 24, height: 44, fill: "#10141a" }),
            /* @__PURE__ */ i.jsx("path", { d: `M${y + 4},${g} L${y + 12},${g + 18} L${y + 7},${g + 26} L${y + 16},${g + 44} M${y + 12},${g + 18} L${y + 22},${g + 14}`, stroke: "#c8d6e0", strokeWidth: 1.5, fill: "none", opacity: 0.6 })
          ] }, `${f}-${d}`) : null;
        })
      ),
      a && /* @__PURE__ */ i.jsxs("g", { children: [
        /* @__PURE__ */ i.jsx("rect", { x: n.x + 6, y: W - 192, width: n.w - 12, height: 38, fill: "#2c2a26" }),
        n.awning && Array.from({ length: Math.floor((n.w - 12) / 16) }, (u, f) => r() < 0.5 ? /* @__PURE__ */ i.jsx("rect", { x: n.x + 6 + f * 16, y: W - 140, width: 16, height: 10 + r() * 14, fill: "#000", opacity: 0.55 }, f) : null),
        /* @__PURE__ */ i.jsx(ic, { x: n.x + 12, y: W - 126, w: n.w - 58, h: 112, seed: n.seed + 5 }),
        /* @__PURE__ */ i.jsx(ic, { x: n.x + n.w - 40, y: W - 136, w: 30, h: 136, seed: n.seed + 6 })
      ] }),
      Array.from({ length: 1 + Math.floor(r() * 3) }, (u, f) => {
        const h = 40 + r() * 70, y = r() < 0.4 ? W - 60 - r() * 50 : s + 40 + r() * Math.max(10, n.h - 300);
        return /* @__PURE__ */ i.jsx(Mg, { x: n.x + 10 + r() * Math.max(1, n.w - h - 20), y, w: h, h: 16 + r() * 26, seed: n.seed + 9 + f }, f);
      })
    ] }, n.x);
  }) });
}
const Wo = ["#c89a7a", "#8a5a3a", "#e0b896", "#6a4028"], Hi = (e, t = 1.4) => `translate(${e},${W}) scale(${t}) translate(${-e},${-W})`;
function m3({ x: e }) {
  return /* @__PURE__ */ i.jsxs("g", { transform: Hi(e + 60), children: [
    /* @__PURE__ */ i.jsx("rect", { x: e - 8, y: W + 6, width: 136, height: 8, fill: "#b08a5a" }),
    /* @__PURE__ */ i.jsx("rect", { x: e + 96, y: W - 12, width: 30, height: 20, rx: 6, fill: "#2a2a30" }),
    /* @__PURE__ */ i.jsx("rect", { x: e, y: W - 16, width: 104, height: 26, rx: 12, fill: "#a8452a" }),
    [22, 44, 66, 88].map((t) => /* @__PURE__ */ i.jsx("rect", { x: e + t, y: W - 14, width: 2.5, height: 22, fill: "#7a2e1a" }, t)),
    /* @__PURE__ */ i.jsx("ellipse", { cx: e + 50, cy: W - 15, rx: 34, ry: 6, fill: "#c05a3a" }),
    /* @__PURE__ */ i.jsx("circle", { cx: e + 108, cy: W - 16, r: 11, fill: Wo[0] }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e + 97},${W - 17} a11,11 0 0 1 22,0 Z`, fill: "#3a5a8a" }),
    /* @__PURE__ */ i.jsx("rect", { x: e + 103, y: W - 13, width: 8, height: 2, fill: "#2a1a12", opacity: 0.6 }),
    /* @__PURE__ */ i.jsx("rect", { x: e - 6, y: W - 4, width: 10, height: 14, rx: 3, fill: "#2a2018" })
  ] });
}
function g3({ x: e }) {
  return /* @__PURE__ */ i.jsxs("g", { transform: Hi(e + 30, 1.25), children: [
    /* @__PURE__ */ i.jsx("rect", { x: e - 10, y: W + 6, width: 84, height: 8, fill: "#b08a5a" }),
    /* @__PURE__ */ i.jsx("rect", { x: e, y: W - 64, width: 28, height: 60, rx: 8, fill: "#5a6040" }),
    /* @__PURE__ */ i.jsx("circle", { cx: e + 14, cy: W - 74, r: 11, fill: Wo[1] }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e + 3},${W - 76} a11,11 0 0 1 22,0 Z`, fill: "#2a3a5a" }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e + 22},${W - 10} L${e + 46},${W - 34} L${e + 56},${W + 4}`, stroke: "#3a3a48", strokeWidth: 13, fill: "none", strokeLinejoin: "round" }),
    /* @__PURE__ */ i.jsx("rect", { x: e + 50, y: W + 0, width: 16, height: 8, rx: 3, fill: "#2a2018" }),
    /* @__PURE__ */ i.jsx("rect", { x: e + 26, y: W - 60, width: 38, height: 26, fill: "#c8a06a", transform: `rotate(-8 ${e + 45} ${W - 47})` }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e + 31},${W - 52} h26 M${e + 31},${W - 45} h20`, stroke: "#2a2018", strokeWidth: 2.5, transform: `rotate(-8 ${e + 45} ${W - 47})` }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e + 70},${W - 6} l12,0 l-2,14 l-8,0 Z`, fill: "#ece4d4" }),
    /* @__PURE__ */ i.jsx("rect", { x: e + 70, y: W - 6, width: 12, height: 3, fill: "#c0302a" })
  ] });
}
function y3({ x: e }) {
  return /* @__PURE__ */ i.jsxs("g", { transform: Hi(e + 30), children: [
    /* @__PURE__ */ i.jsx("path", { d: `M${e - 30},${W + 10} q-2,-24 12,-26 q14,2 12,26 Z`, fill: "#3a6aa8" }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e + 10},${W + 2} L${e + 66},${W + 4}`, stroke: "#3a4660", strokeWidth: 13, strokeLinecap: "round" }),
    /* @__PURE__ */ i.jsx("rect", { x: e + 64, y: W - 6, width: 14, height: 14, rx: 4, fill: "#e8e4dc" }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e},${W + 4} L${e},${W - 46} Q${e + 4},${W - 66} ${e + 26},${W - 60} L${e + 40},${W - 30}`, stroke: "#1e2a44", strokeWidth: 24, fill: "none", strokeLinejoin: "round", strokeLinecap: "round" }),
    /* @__PURE__ */ i.jsx("circle", { cx: e + 34, cy: W - 44, r: 13, fill: "#182238" }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e + 36},${W - 38} a7,6 0 0 0 10,4`, fill: Wo[3] }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e + 22},${W - 40} L${e + 34},${W - 6}`, stroke: "#1e2a44", strokeWidth: 9, strokeLinecap: "round" }),
    /* @__PURE__ */ i.jsx("circle", { cx: e + 36, cy: W - 2, r: 4.5, fill: Wo[3] })
  ] });
}
function kp({ x: e, cloth: t, tarp: n }) {
  return /* @__PURE__ */ i.jsxs("g", { transform: Hi(e + 48, 1.2), children: [
    /* @__PURE__ */ i.jsx("path", { d: `M${e},${W + 14} Q${e + 46},${W - 92} ${e + 96},${W + 14} Z`, fill: t }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e + 30},${W + 14} Q${e + 48},${W - 34} ${e + 66},${W + 14} Z`, fill: "#000", opacity: 0.35 }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e - 10},${W - 26} L${e + 50},${W - 60} L${e + 108},${W - 20} L${e + 96},${W - 12} L${e + 50},${W - 44} L${e + 2},${W - 16} Z`, fill: n, opacity: 0.9 }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e - 10},${W - 26} L${e - 18},${W + 12} M${e + 108},${W - 20} L${e + 118},${W + 12}`, stroke: "#d8d0b8", strokeWidth: 2 }),
    /* @__PURE__ */ i.jsx("rect", { x: e - 22, y: W + 6, width: 10, height: 8, fill: "#6a6a6a" }),
    /* @__PURE__ */ i.jsx("rect", { x: e + 114, y: W + 6, width: 12, height: 8, fill: "#8a3a2a" })
  ] });
}
function x3({ x: e }) {
  return /* @__PURE__ */ i.jsxs("g", { transform: Hi(e + 35, 1.2), children: [
    /* @__PURE__ */ i.jsx("path", { d: `M${e},${W - 40} L${e + 70},${W - 40} L${e + 62},${W - 2} L${e + 8},${W - 2} Z`, fill: "none", stroke: "#9aa0a8", strokeWidth: 3 }),
    [14, 28, 42, 56].map((t) => /* @__PURE__ */ i.jsx("path", { d: `M${e + t},${W - 40} L${e + t - 2},${W - 2}`, stroke: "#9aa0a8", strokeWidth: 1.5 }, t)),
    /* @__PURE__ */ i.jsx("path", { d: `M${e + 70},${W - 40} L${e + 82},${W - 56}`, stroke: "#9aa0a8", strokeWidth: 4 }),
    /* @__PURE__ */ i.jsx("circle", { cx: e + 12, cy: W + 8, r: 5, fill: "#222" }),
    /* @__PURE__ */ i.jsx("circle", { cx: e + 58, cy: W + 8, r: 5, fill: "#222" }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e + 8},${W - 2} L${e + 12},${W + 4} M${e + 62},${W - 2} L${e + 58},${W + 4}`, stroke: "#9aa0a8", strokeWidth: 3 }),
    /* @__PURE__ */ i.jsx("ellipse", { cx: e + 22, cy: W - 46, rx: 18, ry: 14, fill: "#1a1a1a" }),
    /* @__PURE__ */ i.jsx("ellipse", { cx: e + 48, cy: W - 50, rx: 20, ry: 16, fill: "#3a6aa8" }),
    /* @__PURE__ */ i.jsx("ellipse", { cx: e + 36, cy: W - 66, rx: 22, ry: 9, fill: "#8a3a3a" }),
    /* @__PURE__ */ i.jsx("rect", { x: e + 54, y: W - 72, width: 16, height: 22, fill: "#e0d8c0" })
  ] });
}
function k3({ x: e }) {
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsx("rect", { x: e, y: W - 36, width: 34, height: 50, rx: 3, fill: "#6a3a22" }),
    [W - 26, W - 6].map((t) => /* @__PURE__ */ i.jsx("rect", { x: e - 1, y: t, width: 36, height: 4, fill: "#4a2414" }, t)),
    /* @__PURE__ */ i.jsx("rect", { x: e + 4, y: W - 30, width: 6, height: 36, fill: "#8a5a32", opacity: 0.6 })
  ] });
}
function w3({ x: e, seed: t }) {
  const n = _e(t);
  return /* @__PURE__ */ i.jsx("g", { children: Array.from({ length: 3 + Math.floor(n() * 3) }, (r, s) => {
    const a = e + s * 18 + n() * 6, o = 12 + n() * 6;
    return /* @__PURE__ */ i.jsxs("g", { children: [
      /* @__PURE__ */ i.jsx("ellipse", { cx: a, cy: W + 4 - o + 6, rx: 14 + n() * 4, ry: o, fill: "#15161a" }),
      /* @__PURE__ */ i.jsx("ellipse", { cx: a - 4, cy: W - o + 4, rx: 4, ry: 3, fill: "#5a5e68", opacity: 0.6 }),
      /* @__PURE__ */ i.jsx("path", { d: `M${a - 3},${W - 2 * o + 8} l3,-6 l3,6`, stroke: "#15161a", strokeWidth: 3, fill: "none" })
    ] }, s);
  }) });
}
function v3({ from: e, to: t }) {
  const n = W - 90;
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsx("rect", { x: e, y: n, width: t - e, height: 104, fill: "url(#chain)" }),
    [e, (e + t) / 2, t].map((r) => /* @__PURE__ */ i.jsx("rect", { x: r - 3, y: n - 4, width: 6, height: 108, fill: "#7a7e84" }, r)),
    /* @__PURE__ */ i.jsx("rect", { x: e, y: n - 4, width: t - e, height: 4, fill: "#7a7e84" }),
    /* @__PURE__ */ i.jsx("rect", { x: e + 30, y: n + 22, width: 46, height: 26, fill: "#e8e4d8" }),
    /* @__PURE__ */ i.jsx("rect", { x: e + 30, y: n + 22, width: 46, height: 7, fill: "#c0302a" })
  ] });
}
function $3({ corners: e }) {
  const t = _e(3301), n = (r) => e.some((s) => r > s.x - 6 && r < s.x + s.w + 6);
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsx("defs", { children: /* @__PURE__ */ i.jsx("pattern", { id: "chain", width: 12, height: 12, patternUnits: "userSpaceOnUse", children: /* @__PURE__ */ i.jsx("path", { d: "M0,0 L12,12 M12,0 L0,12", stroke: "#9aa0a6", strokeWidth: 1.6 }) }) }),
    /* @__PURE__ */ i.jsx("rect", { x: 0, y: W, width: 2880, height: xp - W, fill: "#3a3428", opacity: 0.22 }),
    Array.from({ length: 34 }, (r, s) => {
      const a = t() * 2860;
      if (n(a)) return null;
      const o = W + 20 + t() * 70;
      return /* @__PURE__ */ i.jsx("path", { d: `M${a},${o} l${10 + t() * 14},${-4 + t() * 8} l${8 + t() * 12},${-6 + t() * 12} l${10 + t() * 10},${-3 + t() * 6}`, stroke: "#5e5a52", strokeWidth: 2.5, fill: "none" }, `k${s}`);
    }),
    Array.from({ length: 22 }, (r, s) => {
      const a = t() * 2860;
      return n(a) ? null : /* @__PURE__ */ i.jsx("ellipse", { cx: a, cy: W + 30 + t() * 60, rx: 12 + t() * 26, ry: 4 + t() * 6, fill: "#3a362e", opacity: 0.25 }, `st${s}`);
    }),
    Array.from({ length: 14 }, (r, s) => /* @__PURE__ */ i.jsx("rect", { x: t() * 2860, y: xp - 2, width: 18 + t() * 30, height: 6, fill: "#7a766c" }, `cb${s}`)),
    /* @__PURE__ */ i.jsx(v3, { from: hu[0], to: hu[1] }),
    h3.map((r, s) => /* @__PURE__ */ i.jsx(w3, { x: r, seed: s + 40 }, r)),
    /* @__PURE__ */ i.jsx(m3, { x: vg }),
    /* @__PURE__ */ i.jsx(g3, { x: $g }),
    /* @__PURE__ */ i.jsx(y3, { x: jg }),
    /* @__PURE__ */ i.jsx(kp, { x: fu[0], cloth: "#3a6a8a", tarp: "#2f5fa8" }),
    /* @__PURE__ */ i.jsx(kp, { x: fu[1], cloth: "#8a7a3a", tarp: "#5a6a4a" }),
    /* @__PURE__ */ i.jsx(k3, { x: bg }),
    /* @__PURE__ */ i.jsx(x3, { x: f3 }),
    Array.from({ length: 70 }, (r, s) => {
      const a = t() * 2870, o = W + 10 + t() * 92, l = t(), c = ["#ece6d8", "#c8c2b4", "#c0302a", "#3a6aa8", "#e0c040", "#6a8a3a"][Math.floor(t() * 6)];
      return l < 0.4 ? /* @__PURE__ */ i.jsx("rect", { x: a, y: o, width: 6 + t() * 6, height: 4 + t() * 3, fill: c, transform: `rotate(${t() * 60 - 30} ${a} ${o})` }, `l${s}`) : l < 0.7 ? /* @__PURE__ */ i.jsx("path", { d: `M${a},${o} l7,-2 l3,5 l-8,3 Z`, fill: c }, `l${s}`) : l < 0.85 ? /* @__PURE__ */ i.jsx("rect", { x: a, y: o, width: 12, height: 4, rx: 2, fill: "#3a6a3a", opacity: 0.85 }, `l${s}`) : /* @__PURE__ */ i.jsx("rect", { x: a, y: o - 6, width: 6, height: 9, fill: "#ece6d8" }, `l${s}`);
    })
  ] });
}
function j3({ dark: e }) {
  if (e < 0.2) return null;
  const t = bg + 17;
  return /* @__PURE__ */ i.jsxs("g", { opacity: Math.min(1, e * 1.4), children: [
    /* @__PURE__ */ i.jsx("ellipse", { cx: t, cy: W - 20, rx: 130, ry: 70, fill: "url(#fire)" }),
    /* @__PURE__ */ i.jsx("path", { d: `M${t - 14},${W - 36} q4,-26 10,-10 q4,-24 10,-4 q6,-18 8,14 Z`, fill: "#ff8a2a" }),
    /* @__PURE__ */ i.jsx("path", { d: `M${t - 8},${W - 36} q4,-16 8,-4 q4,-12 6,4 Z`, fill: "#ffe07a" })
  ] });
}
function b3() {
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
    /* @__PURE__ */ i.jsx("rect", { x: 0, y: 0, width: 2880, height: W, fill: "url(#smog)" })
  ] });
}
const de = 2880, Se = 900, S3 = de / 24, A = 700, Us = 772, Et = 806, Qr = 456, Yr = 20, br = (e) => e / 1440 * de, M3 = (e) => e / de * 1440, ut = (e) => [parseInt(e.slice(1, 3), 16), parseInt(e.slice(3, 5), 16), parseInt(e.slice(5, 7), 16)], Jr = (e) => `rgb(${e.map((t) => Math.round(Math.max(0, Math.min(255, t)))).join(",")})`, Tr = (e, t, n) => [e[0] + (t[0] - e[0]) * n, e[1] + (t[1] - e[1]) * n, e[2] + (t[2] - e[2]) * n], Sr = (e, t = 0, n = 1) => Math.max(t, Math.min(n, e)), Ar = (e) => Sr((e + 7) / 15);
function ac(e, t, n) {
  const r = [ut("#060a1a"), ut("#16204a")], s = [ut("#26346c"), ut("#e0845a")], a = [ut("#4a6fb0"), ut("#f3b27a")], o = [ut("#3f84d2"), ut("#a8d4f4")], l = (y, g, x) => [Tr(y[0], g[0], x), Tr(y[1], g[1], x)];
  let c;
  e < -10 ? c = r : e < -2 ? c = l(r, s, (e + 10) / 8) : e < 6 ? c = l(s, a, (e + 2) / 8) : e < 16 ? c = l(a, o, (e - 6) / 10) : c = o;
  const u = Ar(e), f = [Tr(ut("#15181f"), ut("#8a95a2"), u), Tr(ut("#20242c"), ut("#b8bfc7"), u)], h = Sr(t / 100 * 0.85 + Math.min(0.15, n * 0.1));
  c = l(c, f, h);
  const d = 1 - Math.min(0.35, n * 0.12);
  return [c[0].map((y) => y * d), c[1].map((y) => y * d)];
}
const wp = [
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
], C3 = /* @__PURE__ */ new Set(["KINTON RAMEN", "DEATH IN VENICE", "BLACKBIRD"]), vp = ["#8e4a3a", "#a35a44", "#7a5446", "#b8a58a", "#5e6b72", "#8a6f5a", "#9a4f3f", "#c2b195", "#6d4c41"], $p = ["#1f3a5f", "#2f5d3a", "#7a1f2b", "#2b2b2b", "#5a3a7a", "#8a5a1f", "#1f5a5a"], jp = [["#2f6b4a", "#e9e2d0"], ["#8a2a2a", "#e9e2d0"], ["#1f4a7a", "#e9e2d0"], ["#c08a2a", "#3a2a1a"], ["#5a2a5a", "#e9e2d0"]];
function Cg() {
  const e = _e(4417), t = [
    { x: 760, w: 120, street: "SOUDAN AVE" },
    { x: 1600, w: 150, street: "EGLINTON AVE E" },
    { x: 2380, w: 120, street: "ROEHAMPTON AVE" }
  ], n = [];
  let r = 0, s = -20;
  for (; s < de + 20; ) {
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
      facade: vp[Math.floor(e() * vp.length)],
      shop: h ? void 0 : wp[r++ % wp.length],
      sign: $p[Math.floor(e() * $p.length)],
      awning: e() < 0.55 ? jp[Math.floor(e() * jp.length)] : void 0,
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
const L3 = [540, 1290, 2560], E3 = 990, qa = 1915, N3 = 2700, At = 1180;
function T3() {
  const e = _e(1793), t = Array.from({ length: 34 }, (r, s) => ({ x: s * 86 + e() * 40, w: 40 + e() * 46, h: 120 + e() * 170 })), n = 96;
  return /* @__PURE__ */ i.jsxs("g", { opacity: 0.72, children: [
    t.map((r, s) => /* @__PURE__ */ i.jsx("rect", { x: r.x, y: A - 110 - r.h, width: r.w, height: r.h + 110, fill: s % 3 ? "#7c8b9a" : "#6f7e8e" }, s)),
    /* @__PURE__ */ i.jsx("path", { d: `M${At - 16},${A - 110} L${At - 5},${n + 250} L${At + 5},${n + 250} L${At + 16},${A - 110} Z`, fill: "#7a8796" }),
    /* @__PURE__ */ i.jsx("rect", { x: At - 4, y: n + 120, width: 8, height: 140, fill: "#7a8796" }),
    /* @__PURE__ */ i.jsx("ellipse", { cx: At, cy: n + 250, rx: 26, ry: 9, fill: "#6a7787" }),
    /* @__PURE__ */ i.jsx("rect", { x: At - 22, y: n + 234, width: 44, height: 14, rx: 6, fill: "#7a8796" }),
    /* @__PURE__ */ i.jsx("ellipse", { cx: At, cy: n + 132, rx: 9, ry: 5, fill: "#6a7787" }),
    /* @__PURE__ */ i.jsx("rect", { x: At - 1.5, y: n, width: 3, height: 130, fill: "#8794a3" })
  ] });
}
function A3({ x: e }) {
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsx("rect", { x: e, y: A - 22, width: 24, height: 36, rx: 3, fill: "#2e7d32" }),
    /* @__PURE__ */ i.jsx("rect", { x: e - 2, y: A - 26, width: 28, height: 6, rx: 2, fill: "#245f27" }),
    /* @__PURE__ */ i.jsx("rect", { x: e + 28, y: A - 22, width: 24, height: 36, rx: 3, fill: "#1f5fa8" }),
    /* @__PURE__ */ i.jsx("rect", { x: e + 26, y: A - 26, width: 28, height: 6, rx: 2, fill: "#184a84" }),
    /* @__PURE__ */ i.jsx("circle", { cx: e + 5, cy: A + 15, r: 3, fill: "#222" }),
    /* @__PURE__ */ i.jsx("circle", { cx: e + 33, cy: A + 15, r: 3, fill: "#222" })
  ] });
}
function F3({ x: e }) {
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsx("path", { d: `M${e + 4},${A - 26} Q${e - 10},${A - 34} ${e - 14},${A - 20}`, stroke: "#6a6a6a", strokeWidth: 7, fill: "none", strokeLinecap: "round" }),
    [-12, -7].map((t) => /* @__PURE__ */ i.jsx("circle", { cx: e + t, cy: A - 26 + (t === -12 ? 4 : 0), r: 3.4, fill: "#2a2a2a" }, t)),
    /* @__PURE__ */ i.jsx("ellipse", { cx: e + 12, cy: A - 32, rx: 13, ry: 9, fill: "#7a7a7a" }),
    /* @__PURE__ */ i.jsx("circle", { cx: e + 24, cy: A - 38, r: 8, fill: "#8a8a8a" }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e + 18},${A - 46} l2,-6 l4,5 Z M${e + 26},${A - 46} l3,-6 l3,6 Z`, fill: "#6a6a6a" }),
    /* @__PURE__ */ i.jsx("rect", { x: e + 19, y: A - 41, width: 13, height: 4, rx: 2, fill: "#1b1b1b" }),
    /* @__PURE__ */ i.jsx("circle", { cx: e + 28, cy: A - 39, r: 1.3, fill: "#f4e6a0" }),
    /* @__PURE__ */ i.jsx("circle", { cx: e + 33, cy: A - 36, r: 1.6, fill: "#1b1b1b" }),
    /* @__PURE__ */ i.jsx("rect", { x: e + 22, y: A - 26, width: 4, height: 6, fill: "#5a5a5a" })
  ] });
}
function I3({ x: e }) {
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsx("rect", { x: e, y: A - 30, width: 30, height: 46, rx: 3, fill: "#c8102e" }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e},${A - 28} Q${e + 15},${A - 46} ${e + 30},${A - 28} Z`, fill: "#c8102e" }),
    /* @__PURE__ */ i.jsx("rect", { x: e + 7, y: A - 22, width: 16, height: 3, fill: "#5a0a14" }),
    /* @__PURE__ */ i.jsx("rect", { x: e + 5, y: A - 4, width: 20, height: 9, fill: "#f4f4f4", opacity: 0.9 })
  ] });
}
function z3({ x: e }) {
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsx("rect", { x: e - 2.5, y: A - 170, width: 5, height: 186, fill: "#6a6e74" }),
    /* @__PURE__ */ i.jsx("rect", { x: e - 22, y: A - 176, width: 44, height: 56, rx: 3, fill: "#f4f4f4", stroke: "#da251d", strokeWidth: 3 }),
    /* @__PURE__ */ i.jsx("rect", { x: e - 22, y: A - 176, width: 44, height: 18, fill: "#da251d" })
  ] });
}
function R3({ x: e }) {
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsx("rect", { x: e - 6, y: A - 40, width: 8, height: 56, fill: "#3a3f46" }),
    /* @__PURE__ */ i.jsx("rect", { x: e - 10, y: A - 52, width: 16, height: 14, rx: 2, fill: "#6aa548" }),
    [0, 1, 2].map((t) => {
      const n = e + 14 + t * 50;
      return /* @__PURE__ */ i.jsxs("g", { children: [
        /* @__PURE__ */ i.jsx("rect", { x: n - 4, y: A + 6, width: 6, height: 10, fill: "#3a3f46" }),
        /* @__PURE__ */ i.jsx("circle", { cx: n + 6, cy: A + 2, r: 12, fill: "none", stroke: "#222", strokeWidth: 3 }),
        /* @__PURE__ */ i.jsx("circle", { cx: n + 40, cy: A + 2, r: 12, fill: "none", stroke: "#222", strokeWidth: 3 }),
        /* @__PURE__ */ i.jsx("path", { d: `M${n + 6},${A + 2} L${n + 20},${A - 14} L${n + 34},${A - 14} L${n + 40},${A + 2} M${n + 20},${A - 14} L${n + 22},${A + 2} L${n + 34},${A - 14}`, stroke: "#6aa548", strokeWidth: 4, fill: "none" }),
        /* @__PURE__ */ i.jsx("rect", { x: n + 2, y: A - 22, width: 12, height: 9, rx: 2, fill: "#6aa548" }),
        /* @__PURE__ */ i.jsx("path", { d: `M${n + 32},${A - 14} l2,-8 l6,0`, stroke: "#222", strokeWidth: 3, fill: "none" })
      ] }, t);
    })
  ] });
}
function _3({ buildings: e }) {
  return /* @__PURE__ */ i.jsx("g", { children: e.map((t) => {
    if (t.fav === "gouter") {
      const n = t.x + t.w / 2 - 30;
      return /* @__PURE__ */ i.jsxs("g", { children: [
        /* @__PURE__ */ i.jsx("rect", { x: n - 4, y: A - 16, width: 6, height: 32, fill: "#3a2a22" }),
        /* @__PURE__ */ i.jsx("rect", { x: n + 54, y: A - 16, width: 6, height: 32, fill: "#3a2a22" }),
        /* @__PURE__ */ i.jsx("ellipse", { cx: n + 28, cy: A - 4, rx: 18, ry: 4, fill: "#3a2a22" }),
        /* @__PURE__ */ i.jsx("rect", { x: n + 26, y: A - 4, width: 4, height: 20, fill: "#3a2a22" }),
        /* @__PURE__ */ i.jsx("rect", { x: n + 22, y: A - 12, width: 8, height: 7, rx: 2, fill: "#f4f1ea" })
      ] }, "g");
    }
    if (t.fav === "burgershack") {
      const n = t.x + t.w * 0.55;
      return /* @__PURE__ */ i.jsxs("g", { children: [
        /* @__PURE__ */ i.jsx("rect", { x: n, y: A - 8, width: 64, height: 7, rx: 2, fill: "#8a5a32" }),
        /* @__PURE__ */ i.jsx("rect", { x: n, y: A - 22, width: 64, height: 6, rx: 2, fill: "#9a6a3a" }),
        /* @__PURE__ */ i.jsx("rect", { x: n + 4, y: A - 1, width: 4, height: 16, fill: "#3a2a22" }),
        /* @__PURE__ */ i.jsx("rect", { x: n + 56, y: A - 1, width: 4, height: 16, fill: "#3a2a22" })
      ] }, "bs");
    }
    if (t.fav === "fiesta") {
      const n = ["#c8302a", "#f0a030", "#6aa548", "#e8c62a", "#7a3a8a"];
      return /* @__PURE__ */ i.jsx("g", { children: [0, 1, 2, 3].map((r) => {
        const s = t.x + 18 + r * ((t.w - 40) / 4);
        return /* @__PURE__ */ i.jsxs("g", { children: [
          /* @__PURE__ */ i.jsx("rect", { x: s, y: A - 6, width: (t.w - 40) / 4 - 8, height: 22, fill: "#a07a4a" }),
          /* @__PURE__ */ i.jsx("rect", { x: s, y: A - 6, width: (t.w - 40) / 4 - 8, height: 3, fill: "#7a5a32" }),
          Array.from({ length: 6 }, (a, o) => /* @__PURE__ */ i.jsx("circle", { cx: s + 6 + o * (((t.w - 40) / 4 - 20) / 5), cy: A - 9, r: 5, fill: n[(r + o) % n.length] }, o))
        ] }, r);
      }) }, "f");
    }
    return null;
  }) });
}
function D3({ day: e, month: t, rundown: n = !1 }) {
  const { buildings: r, corners: s } = Cg(), a = n ? Sg(r) : /* @__PURE__ */ new Set(), o = _e(99), l = Array.from({ length: de / Yr }, (p, m) => {
    const k = m * Yr, S = M3(k + Yr / 2), j = mr(e, S, "sunAlt"), E = mr(e, S, "cloud"), R = mr(e, S, "precip"), N = jr(e, S), Y = [0, 1, 2].map((T) => e.hours[Math.max(0, N.hour - T)]), O = Sr(Math.max(...Y.map((T) => T.sky === "snow" ? 0 : T.precip)) / 1.5), B = Sr(mr(e, S, "snowDepth") / 0.03), se = mr(e, S, "temp"), ae = B < 0.2 && se <= 0.5 && Ar(j) < 0.7 ? Sr((1 - se) / 3, 0.25, 0.6) : 0, ne = mr(e, S, "aqi") || 0, C = mr(e, S, "uv");
    return { x: k, m: S, alt: j, cloud: E, precip: R, L: Ar(j), wet: O, snow: B, frost: ae, aqi: ne, uv: C, fog: [-50, -25, 0, 25, 50].filter((T) => jr(e, S + T).sky === "fog").length / 5, hour: N };
  }), c = (p) => l[Math.max(0, Math.min(l.length - 1, Math.floor(p / Yr)))], u = r.flatMap((p) => [p.x, p.x + p.w]).filter((p) => !s.some((m) => p > m.x - 40 && p < m.x + m.w + 40)), f = [
    ...new Set(
      Array.from({ length: 12 }, (p, m) => 250 + m * 240).filter((p) => !s.some((m) => p > m.x - 20 && p < m.x + m.w + 20)).map((p) => u.reduce((m, k) => Math.abs(k - p) < Math.abs(m - p) ? k : m, u[0]))
    )
  ], h = L3.map((p) => {
    const m = r.find((k) => k.fav && p > k.x - 60 && p < k.x + k.w);
    return m ? m.x + m.w + 10 : p;
  }), d = (p, m) => /* @__PURE__ */ i.jsx("linearGradient", { id: p, x1: "0", y1: "0", x2: "1", y2: "0", children: l.map((k, S) => {
    const [j, E] = m(k);
    return /* @__PURE__ */ i.jsx("stop", { offset: (k.x + Yr / 2) / de, stopColor: j, stopOpacity: E }, S);
  }) }), y = t <= 2 || t === 11 ? null : t <= 4 ? ["#9cc76a", "#f2c6d4"] : t <= 7 ? ["#4e8a3a", "#6aa548"] : t <= 9 ? ["#d98a2a", "#c4522a"] : ["#b8742a", "#8a5a2a"], g = e.hours.reduce((p, m) => m.sunAlt > p.sunAlt ? m : p), x = e.hours.filter((p) => Ar(p.sunAlt) < 0.15 && p.moonAlt > 8), M = x.length ? x.reduce((p, m) => m.moonAlt > p.moonAlt ? m : p) : null;
  return /* @__PURE__ */ i.jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: `0 0 ${de} ${Se}`, preserveAspectRatio: "none", children: [
    /* @__PURE__ */ i.jsxs("defs", { children: [
      d("skyTop", (p) => [Jr(ac(p.alt, p.cloud, p.precip)[0]), 1]),
      d("skyLow", (p) => [Jr(ac(p.alt, p.cloud, p.precip)[1]), 1]),
      d("night", (p) => ["#0a1030", (1 - p.L) * 0.55]),
      d("dim", (p) => ["#2a3040", p.L > 0.2 && (p.cloud > 60 || p.precip > 0.2) ? Math.min(0.28, (p.cloud - 60) / 160 + p.precip * 0.05) : 0]),
      d("wet", (p) => ["#1a2230", p.wet * 0.35]),
      d("frost", (p) => ["#dfeefa", p.frost]),
      d("snow", (p) => ["#f4f7fb", p.snow > 0.05 ? 0.5 + p.snow * 0.5 : 0]),
      d("fog", (p) => ["#d8dde2", p.fog * 0.42]),
      d("haze", (p) => ["#b89a62", Sr((p.aqi - 50) / 200) * 0.5]),
      d("glare", (p) => ["#fff4c4", Sr((p.uv - 5) / 6) * 0.35 * p.L]),
      /* @__PURE__ */ i.jsxs("linearGradient", { id: "fadeDown", x1: "0", y1: "0", x2: "0", y2: "1", children: [
        /* @__PURE__ */ i.jsx("stop", { offset: "0.15", stopColor: "#000" }),
        /* @__PURE__ */ i.jsx("stop", { offset: "1", stopColor: "#fff" })
      ] }),
      /* @__PURE__ */ i.jsxs("g", { id: "fgArt", children: [
        Lg(r, s).map((p, m) => /* @__PURE__ */ i.jsx(W3, { x: p, leaves: y, seed: m }, `t${m}`)),
        f.map((p) => /* @__PURE__ */ i.jsxs("g", { children: [
          /* @__PURE__ */ i.jsx("rect", { x: p - 3, y: Qr, width: 6, height: A + 14 - Qr, fill: "#2c3036" }),
          /* @__PURE__ */ i.jsx("path", { d: `M${p},${Qr + 5} q24,-10 40,4`, stroke: "#2c3036", strokeWidth: 5, fill: "none" }),
          /* @__PURE__ */ i.jsx("rect", { x: p + 30, y: Qr + 6, width: 22, height: 9, rx: 3, fill: "#3a3f46" })
        ] }, `l${p}`)),
        s.filter(Eg).map((p) => /* @__PURE__ */ i.jsx(K3, { x: p.x - 14 }, `s${p.street}`))
      ] }),
      /* @__PURE__ */ i.jsx("filter", { id: "whiten", x: "0", y: "0", width: "1", height: "1", children: /* @__PURE__ */ i.jsx("feColorMatrix", { type: "matrix", values: "0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0" }) }),
      /* @__PURE__ */ i.jsx("mask", { id: "fgMask", maskUnits: "userSpaceOnUse", x: 0, y: 0, width: de, height: Se, children: /* @__PURE__ */ i.jsx("use", { href: "#fgArt", filter: "url(#whiten)" }) }),
      /* @__PURE__ */ i.jsx("mask", { id: "toHorizon", children: /* @__PURE__ */ i.jsx("rect", { x: 0, y: 0, width: de, height: Et, fill: "url(#fadeDown)" }) }),
      /* @__PURE__ */ i.jsxs("radialGradient", { id: "glow", children: [
        /* @__PURE__ */ i.jsx("stop", { offset: "0", stopColor: "#ffd88a", stopOpacity: 0.55 }),
        /* @__PURE__ */ i.jsx("stop", { offset: "1", stopColor: "#ffd88a", stopOpacity: 0 })
      ] }),
      /* @__PURE__ */ i.jsxs("radialGradient", { id: "sunglow", children: [
        /* @__PURE__ */ i.jsx("stop", { offset: "0", stopColor: "#fff6c8", stopOpacity: 0.7 }),
        /* @__PURE__ */ i.jsx("stop", { offset: "1", stopColor: "#fff6c8", stopOpacity: 0 })
      ] })
    ] }),
    /* @__PURE__ */ i.jsx("rect", { x: 0, y: 0, width: de, height: Et, fill: "url(#skyTop)" }),
    /* @__PURE__ */ i.jsx("rect", { x: 0, y: 0, width: de, height: Et, fill: "url(#skyLow)", mask: "url(#toHorizon)" }),
    Array.from({ length: 260 }, (p, m) => {
      const k = o() * de, S = o() * 420, j = c(k), E = (1 - j.L * 3) * (1 - j.cloud / 100);
      return E > 0.08 ? /* @__PURE__ */ i.jsx("rect", { x: k, y: S, width: 2.5, height: 2.5, fill: "#fff", opacity: Math.min(0.9, E * (0.4 + o() * 0.6)) }, m) : null;
    }),
    g.sunAlt > 2 && /* @__PURE__ */ i.jsxs("g", { opacity: 1 - g.cloud / 100 * 0.92, children: [
      /* @__PURE__ */ i.jsx("circle", { cx: br(g.hour * 60 + 30), cy: 560 - g.sunAlt * 8, r: 90, fill: "url(#sunglow)" }),
      /* @__PURE__ */ i.jsx("circle", { cx: br(g.hour * 60 + 30), cy: 560 - g.sunAlt * 8, r: 34, fill: "#fff1b0" })
    ] }),
    M && e.moonLit > 0.04 && /* @__PURE__ */ i.jsxs("g", { opacity: 1 - M.cloud / 100 * 0.9, children: [
      /* @__PURE__ */ i.jsx("circle", { cx: br(M.hour * 60 + 30), cy: 480 - M.moonAlt * 5, r: 24, fill: "#e8e6dc" }),
      e.moonLit < 0.97 && /* @__PURE__ */ i.jsx(
        "circle",
        {
          cx: br(M.hour * 60 + 30) + (e.waxing ? -1 : 1) * 48 * e.moonLit,
          cy: 480 - M.moonAlt * 5,
          r: 24,
          fill: Jr(ac(M.sunAlt, 0, 0)[0]),
          opacity: 0.92
        }
      )
    ] }),
    e.hours.map((p) => {
      const m = Math.round(p.cloud / 100 * 4), k = Ar(p.sunAlt), S = p.sky === "rain" || p.sky === "storm" || p.sky === "snow" ? 0.35 : p.sky === "drizzle" ? 0.2 : 0, j = Tr(Tr(ut("#2a2f3a"), ut("#f4f6f8"), k), ut("#5a606a"), S * Math.max(0.4, k));
      return Array.from({ length: m }, (E, R) => {
        const N = br(p.hour * 60) + o() * S3, Y = 90 + o() * 260, O = 0.7 + o() * 0.7;
        return /* @__PURE__ */ i.jsxs("g", { opacity: 0.55 + p.cloud / 100 * 0.4, children: [
          /* @__PURE__ */ i.jsx("ellipse", { cx: N, cy: Y, rx: 70 * O, ry: 24 * O, fill: Jr(j) }),
          /* @__PURE__ */ i.jsx("ellipse", { cx: N - 30 * O, cy: Y - 14 * O, rx: 36 * O, ry: 24 * O, fill: Jr(j) }),
          /* @__PURE__ */ i.jsx("ellipse", { cx: N + 22 * O, cy: Y - 20 * O, rx: 42 * O, ry: 30 * O, fill: Jr(Tr(j, [255, 255, 255], 0.12 * k)) })
        ] }, `c${p.hour}-${R}`);
      });
    }),
    /* @__PURE__ */ i.jsx(T3, {}),
    s.map((p) => /* @__PURE__ */ i.jsx("rect", { x: p.x, y: A - 120, width: p.w, height: 120, fill: "#56606a", opacity: 0.6 }, p.street)),
    n && /* @__PURE__ */ i.jsx(b3, {}),
    r.map((p) => /* @__PURE__ */ i.jsx(O3, { b: p }, p.x)),
    n && /* @__PURE__ */ i.jsx(p3, { buildings: r, closed: a }),
    /* @__PURE__ */ i.jsx("rect", { x: 0, y: A, width: de, height: Et - A, fill: "#a9a59c" }),
    Array.from({ length: de / 64 }, (p, m) => /* @__PURE__ */ i.jsx("rect", { x: m * 64, y: A, width: 2, height: Et - A, fill: "#8e8a82" }, `j${m}`)),
    s.map((p) => /* @__PURE__ */ i.jsxs("g", { children: [
      /* @__PURE__ */ i.jsx("rect", { x: p.x, y: A, width: p.w, height: Et - A, fill: "#4a4c50" }),
      Array.from({ length: Math.floor(p.w / 22) }, (m, k) => /* @__PURE__ */ i.jsx("rect", { x: p.x + 6 + k * 22, y: A + 8, width: 11, height: Et - A - 16, fill: "#e8e6de", opacity: 0.85 }, k))
    ] }, `x${p.street}`)),
    /* @__PURE__ */ i.jsx("rect", { x: 0, y: Et, width: de, height: 12, fill: "#c4c0b6" }),
    /* @__PURE__ */ i.jsx("rect", { x: 0, y: Et + 12, width: de, height: Se - Et - 12, fill: "#3a3c40" }),
    Array.from({ length: de / 120 }, (p, m) => /* @__PURE__ */ i.jsx("rect", { x: m * 120 + 20, y: 866, width: 60, height: 6, fill: "#e8d36a", opacity: 0.8 }, `d${m}`)),
    /* @__PURE__ */ i.jsx(_3, { buildings: r }),
    h.map((p) => /* @__PURE__ */ i.jsx(A3, { x: p }, `b${p}`)),
    /* @__PURE__ */ i.jsx(I3, { x: E3 }),
    /* @__PURE__ */ i.jsx(z3, { x: qa }),
    /* @__PURE__ */ i.jsx(R3, { x: N3 }),
    n && /* @__PURE__ */ i.jsx($3, { corners: s }),
    /* @__PURE__ */ i.jsx("rect", { x: 0, y: 0, width: de, height: A, fill: "url(#glare)" }),
    /* @__PURE__ */ i.jsx("rect", { x: 0, y: 0, width: de, height: Se, fill: "url(#night)" }),
    /* @__PURE__ */ i.jsx("rect", { x: 0, y: 0, width: de, height: Se, fill: "url(#dim)" }),
    (() => {
      const p = c(At);
      return p.L > 0.5 ? null : /* @__PURE__ */ i.jsxs("g", { opacity: 1 - p.L * 2, children: [
        /* @__PURE__ */ i.jsx("circle", { cx: At, cy: 98, r: 4, fill: "#ff4030" }),
        /* @__PURE__ */ i.jsx("circle", { cx: At, cy: 98, r: 14, fill: "#ff4030", opacity: 0.25 }),
        /* @__PURE__ */ i.jsx("rect", { x: At - 20, y: 336, width: 40, height: 4, fill: "#d8a8ff", opacity: 0.7 })
      ] });
    })(),
    (() => {
      const p = h.find((m) => c(m).L < 0.25);
      return p === void 0 ? null : /* @__PURE__ */ i.jsx(F3, { x: p });
    })(),
    r.map((p) => /* @__PURE__ */ i.jsx(B3, { b: p, at: c, closed: a.has(p.x) }, `w${p.x}`)),
    /* @__PURE__ */ i.jsx("use", { href: "#fgArt" }),
    /* @__PURE__ */ i.jsx("rect", { x: 0, y: 0, width: de, height: Se, fill: "url(#night)", mask: "url(#fgMask)" }),
    /* @__PURE__ */ i.jsx("rect", { x: 0, y: 0, width: de, height: Se, fill: "url(#dim)", mask: "url(#fgMask)" }),
    f.map((p, m) => {
      const k = c(p + 40);
      return k.L > 0.45 || n && m % 3 !== 0 ? null : /* @__PURE__ */ i.jsxs("g", { opacity: 1 - k.L * 2, children: [
        /* @__PURE__ */ i.jsx("ellipse", { cx: p + 41, cy: A + 40, rx: 110, ry: 34, fill: "url(#glow)" }),
        /* @__PURE__ */ i.jsx("circle", { cx: p + 41, cy: Qr + 20, r: 46, fill: "url(#glow)" }),
        /* @__PURE__ */ i.jsx("rect", { x: p + 32, y: Qr + 14, width: 18, height: 4, fill: "#ffe7a8" })
      ] }, `g${p}`);
    }),
    n && /* @__PURE__ */ i.jsx(j3, { dark: 1 - c(2242).L }),
    /* @__PURE__ */ i.jsx("rect", { x: 0, y: A, width: de, height: Se - A, fill: "url(#wet)" }),
    /* @__PURE__ */ i.jsx("rect", { x: 0, y: A, width: de, height: Et + 12 - A, fill: "url(#frost)" }),
    /* @__PURE__ */ i.jsx("rect", { x: 0, y: A - 2, width: de, height: Et + 12 - A, fill: "url(#snow)" }),
    l.map((p, m) => p.snow > 0.3 ? /* @__PURE__ */ i.jsx("rect", { x: p.x, y: Et + 4, width: Yr, height: 14 * p.snow, rx: 4, fill: "#eef2f8" }, `sb${m}`) : null),
    Array.from({ length: 30 }, (p, m) => {
      const k = 40 + m * 97 + m % 3 * 13, S = c(k);
      return S.wet < 0.3 ? null : /* @__PURE__ */ i.jsx("ellipse", { cx: k, cy: A + 60 + m % 4 * 9, rx: 34, ry: 5, fill: S.L > 0.4 ? "#cfe0ef" : "#ffd88a", opacity: 0.35 * S.wet }, `pd${m}`);
    }),
    r.map((p) => {
      const m = c(p.x + p.w / 2);
      return m.snow < 0.1 ? null : /* @__PURE__ */ i.jsxs("g", { opacity: 0.6 + m.snow * 0.4, children: [
        /* @__PURE__ */ i.jsx("rect", { x: p.x - 4, y: A - p.h - 8, width: p.w + 8, height: 10, rx: 4, fill: "#f4f7fb" }),
        p.awning && /* @__PURE__ */ i.jsx("rect", { x: p.x + 6, y: A - 157, width: p.w - 12, height: 6, rx: 3, fill: "#f4f7fb" })
      ] }, `sr${p.x}`);
    }),
    /* @__PURE__ */ i.jsx("rect", { x: 0, y: 0, width: de, height: Se, fill: "url(#fog)" }),
    /* @__PURE__ */ i.jsx("rect", { x: 0, y: 0, width: de, height: Se, fill: "url(#haze)" })
  ] });
}
function P3({ b: e }) {
  const t = A - e.h, n = A - 150, r = Math.max(3, Math.round((e.w - 16) / 34)), s = (e.w - 16) / r;
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsx("rect", { x: e.x, y: t, width: e.w, height: e.h, fill: "#b0643c" }),
    Array.from({ length: Math.floor((n - t) / 9) }, (a, o) => /* @__PURE__ */ i.jsx("rect", { x: e.x, y: t + 8 + o * 9, width: e.w, height: 1.5, fill: "#8a4a2a", opacity: 0.55 }, o)),
    /* @__PURE__ */ i.jsx("rect", { x: e.x - 3, y: t - 6, width: e.w + 6, height: 10, fill: "#2e2e30" }),
    /* @__PURE__ */ i.jsx("rect", { x: e.x + 8, y: n, width: e.w - 16, height: 124, fill: "#2a3440" }),
    /* @__PURE__ */ i.jsx("rect", { x: e.x + 8, y: n, width: e.w - 16, height: 124, fill: "#a9c4d4", opacity: 0.3 }),
    Array.from({ length: r }, (a, o) => {
      const l = e.x + 8 + s * (o + 0.5);
      return /* @__PURE__ */ i.jsxs("g", { children: [
        /* @__PURE__ */ i.jsx("rect", { x: l - 12, y: A - 64, width: 24, height: 8, fill: "#5a5a60" }),
        /* @__PURE__ */ i.jsx("rect", { x: l - 16, y: A - 78, width: 6, height: 52, fill: "#3a3a40" }),
        /* @__PURE__ */ i.jsx("line", { x1: l, y1: n, x2: l, y2: n + 22, stroke: "#2a2a2a", strokeWidth: 1.5 }),
        /* @__PURE__ */ i.jsx("path", { d: `M${l - 9},${n + 32} Q${l},${n + 18} ${l + 9},${n + 32} Z`, fill: "#c8302a" }),
        /* @__PURE__ */ i.jsx("rect", { x: l - 9, y: n + 30, width: 18, height: 3, fill: "#f4efe2" })
      ] }, o);
    }),
    Array.from({ length: r + 1 }, (a, o) => /* @__PURE__ */ i.jsx("rect", { x: e.x + 6 + s * o, y: n, width: 4, height: 124, fill: "#1e1e22" }, `m${o}`)),
    /* @__PURE__ */ i.jsx("rect", { x: e.x + 6, y: n - 3, width: e.w - 12, height: 5, fill: "#1e1e22" }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e.x + 20},${A - 30} L${e.x + 56},${n + 6} L${e.x + 66},${n + 6} L${e.x + 30},${A - 30} Z`, fill: "#fff", opacity: 0.16 }),
    /* @__PURE__ */ i.jsx("rect", { x: e.x, y: A - 26, width: e.w, height: 26, fill: "#8a3a2a" }),
    Array.from(
      { length: 3 },
      (a, o) => Array.from({ length: Math.ceil(e.w / 22) }, (l, c) => /* @__PURE__ */ i.jsx("rect", { x: e.x + c * 22 + o % 2 * 11, y: A - 26 + o * 9, width: 20, height: 1.2, fill: "#c2a08a", opacity: 0.5 }, `${o}-${c}`))
    ),
    /* @__PURE__ */ i.jsx("rect", { x: e.x + 18, y: t + 30, width: e.w - 36, height: 52, fill: "#f7f6f2", stroke: "#151515", strokeWidth: 4 })
  ] });
}
function O3({ b: e }) {
  const t = _e(e.seed), n = A - e.h;
  if (e.fav === "burgershack") return /* @__PURE__ */ i.jsx(P3, { b: e });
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
    /* @__PURE__ */ i.jsx("rect", { x: e.x + 6, y: A - 192, width: e.w - 12, height: 38, fill: e.sign }),
    /* @__PURE__ */ i.jsx("rect", { x: e.x + 6, y: A - 192, width: e.w - 12, height: 3, fill: "#000", opacity: 0.2 }),
    e.awning && /* @__PURE__ */ i.jsxs("g", { children: [
      Array.from({ length: Math.floor((e.w - 12) / 16) }, (o, l) => /* @__PURE__ */ i.jsx("rect", { x: e.x + 6 + l * 16, y: A - 154, width: 16, height: 22, fill: l % 2 ? e.awning[1] : e.awning[0] }, l)),
      /* @__PURE__ */ i.jsx("rect", { x: e.x + 6, y: A - 132, width: e.w - 12, height: 4, fill: "#000", opacity: 0.25 })
    ] }),
    /* @__PURE__ */ i.jsx("rect", { x: e.x + 12, y: A - 126, width: e.w - 58, height: 112, fill: "#2a3440" }),
    /* @__PURE__ */ i.jsx("rect", { x: e.x + 12, y: A - 126, width: e.w - 58, height: 112, fill: "#a9c4d4", opacity: 0.35 }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e.x + 22},${A - 20} L${e.x + 60},${A - 120} L${e.x + 70},${A - 120} L${e.x + 32},${A - 20} Z`, fill: "#fff", opacity: 0.18 }),
    e.fav === "gouter" ? [0, 1].map(
      (o) => Array.from({ length: Math.floor((e.w - 70) / 18) }, (l, c) => /* @__PURE__ */ i.jsx("ellipse", { cx: e.x + 24 + c * 18, cy: A - 70 + o * 30, rx: 7, ry: 4.5, fill: ["#d9a05a", "#b8743a", "#f2d7a0", "#e3a0b0"][(c + o) % 4] }, `${o}-${c}`))
    ) : e.fav ? Array.from({ length: Math.floor((e.w - 70) / 14) }, (o, l) => /* @__PURE__ */ i.jsx("circle", { cx: e.x + 22 + l * 14, cy: A - 40 - l % 2 * 8, r: 6, fill: e.fav === "ambrosia" ? ["#4e8a3a", "#6aa548", "#8a5a2a"][l % 3] : ["#c8302a", "#f0a030", "#6aa548", "#e8c62a"][l % 4] }, l)) : Array.from({ length: 4 }, (o, l) => /* @__PURE__ */ i.jsx("rect", { x: e.x + 20 + l * ((e.w - 74) / 4), y: A - 48 - t() * 26, width: (e.w - 74) / 4 - 8, height: 34, fill: ["#c4522a", "#e2b84a", "#5a8a6a", "#7a5aa8"][(e.seed + l) % 4], opacity: 0.5 }, l)),
    /* @__PURE__ */ i.jsx("rect", { x: e.x + e.w - 40, y: A - 136, width: 30, height: 136, fill: "#3a2a22" }),
    /* @__PURE__ */ i.jsx("rect", { x: e.x + e.w - 36, y: A - 128, width: 22, height: 64, fill: "#a9c4d4", opacity: 0.35 }),
    /* @__PURE__ */ i.jsx("rect", { x: e.x + 12, y: A - 14, width: e.w - 58, height: 14, fill: e.facade })
  ] });
}
function B3({ b: e, at: t, closed: n = !1 }) {
  const r = _e(e.seed + 1), s = t(e.x + e.w / 2), a = 1 - s.L, o = s.m / 60, l = o >= 7 && o < 22, c = A - e.h, u = [];
  if (e.station)
    return a > 0.25 && u.push(/* @__PURE__ */ i.jsx("rect", { x: e.x + 10, y: c + 30, width: e.w - 20, height: e.h - 30, fill: "#ffe7a8", opacity: 0.55 * a }, "st")), /* @__PURE__ */ i.jsx("g", { children: u });
  if (e.fav === "burgershack")
    return a > 0.25 && (o >= 10 || o < 1) && (u.push(/* @__PURE__ */ i.jsx("rect", { x: e.x + 8, y: A - 150, width: e.w - 16, height: 124, fill: "#ffd28a", opacity: 0.6 * a }, "bg")), u.push(/* @__PURE__ */ i.jsx("rect", { x: e.x + 18, y: c + 30, width: e.w - 36, height: 52, fill: "#fffbe8", opacity: 0.35 * a }, "bs"))), /* @__PURE__ */ i.jsx("g", { children: u });
  a > 0.25 && l && !n && (u.push(/* @__PURE__ */ i.jsx("rect", { x: e.x + 12, y: A - 126, width: e.w - 58, height: 112, fill: "#ffd88a", opacity: 0.75 * a }, "sf")), u.push(/* @__PURE__ */ i.jsx("rect", { x: e.x + 6, y: A - 192, width: e.w - 12, height: 38, fill: "#ffe7a8", opacity: 0.2 * a }, "sg")));
  const f = Math.max(1, Math.floor((e.h - 195) / 74)), h = Math.max(2, Math.floor((e.w - 24) / 44)), d = (e.w - 24) / h;
  for (let y = 0; y < f; y++)
    for (let g = 0; g < h; g++) {
      const x = e.x + 12 + g * d + (d - 24) / 2, M = c + 34 + y * 74, p = r() < (o >= 1 && o < 6 ? 0.12 : 0.55) * (n ? 0.15 : 1);
      a > 0.3 && p && u.push(/* @__PURE__ */ i.jsx("rect", { x, y: M, width: 24, height: 44, fill: "#ffcf7a", opacity: 0.85 * a }, `${y}-${g}`)), s.frost > 0 && u.push(/* @__PURE__ */ i.jsx("path", { d: `M${x},${M + 44} l0,-14 q6,8 14,14 Z M${x + 24},${M} l0,12 q-6,-6 -12,-12 Z`, fill: "#f2f8ff", opacity: s.frost }, `f${y}-${g}`));
    }
  return /* @__PURE__ */ i.jsx("g", { children: u });
}
function W3({ x: e, leaves: t, seed: n }) {
  const r = _e(n + 50);
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsx("rect", { x: e - 16, y: A + 4, width: 32, height: 10, fill: "#5a4a3a" }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e - 4},${A + 6} L${e - 3},${A - 150} L${e + 3},${A - 150} L${e + 4},${A + 6} Z`, fill: "#4a3628" }),
    /* @__PURE__ */ i.jsx("path", { d: `M${e},${A - 120} L${e - 40},${A - 190} M${e},${A - 140} L${e + 36},${A - 200} M${e},${A - 150} L${e - 6},${A - 230}`, stroke: "#4a3628", strokeWidth: 5 }),
    t && Array.from({ length: 9 }, (s, a) => /* @__PURE__ */ i.jsx("circle", { cx: e + (r() - 0.5) * 120, cy: A - 200 + (r() - 0.5) * 80, r: 26 + r() * 18, fill: t[a % 2], opacity: 0.92 }, a))
  ] });
}
function K3({ x: e }) {
  return /* @__PURE__ */ i.jsxs("g", { children: [
    /* @__PURE__ */ i.jsx("rect", { x: e - 3, y: A - 300, width: 6, height: 310, fill: "#55595f" }),
    Ng.map((t) => /* @__PURE__ */ i.jsx("rect", { x: e - t.w / 2, y: t.y, width: t.w, height: 32, rx: 3, fill: "#1d4f91", stroke: "#f4f4f4", strokeWidth: 2 }, t.text))
  ] });
}
function Lg(e, t) {
  return Array.from({ length: 12 }, (n, r) => 130 + r * 240).filter(
    (n) => !t.some((r) => n > r.x - 30 && n < r.x + r.w + 30) && !e.some((r) => (r.fav || r.station || C3.has(r.shop ?? "")) && n > r.x - 50 && n < r.x + r.w + 50)
  );
}
const H3 = (e) => !(e <= 2 || e === 11), Eg = (e) => e.street === "EGLINTON AVE E", Ng = [{ text: "EGLINTON AVE", y: A - 300, w: 172 }];
function U3({ month: e, rundown: t = !1 }) {
  const { buildings: n, corners: r } = Cg(), s = t ? Sg(n) : /* @__PURE__ */ new Set(), a = H3(e) ? Lg(n, r) : [], o = "Arial, Helvetica, sans-serif", l = (c, u, f, h = 0.62) => c.length * u * h > f ? { textLength: f, lengthAdjust: "spacingAndGlyphs" } : {};
  return /* @__PURE__ */ i.jsxs("svg", { className: "street-labels", viewBox: `0 0 ${de} ${Se}`, preserveAspectRatio: "none", "aria-hidden": !0, children: [
    n.map((c) => {
      if (c.fav === "burgershack") {
        const d = A - c.h, y = d + 58, g = c.x + c.w / 2, x = (c.w - 36) / 2 - 30, M = (p, m, k) => /* @__PURE__ */ i.jsx("text", { x: m, y: y + 11, textAnchor: k, fill: "#151515", fontFamily: "Impact, 'Arial Black', sans-serif", fontSize: 30, letterSpacing: 0.5, ...l(p, 30, x, 0.5), children: p });
        return /* @__PURE__ */ i.jsxs("g", { children: [
          /* @__PURE__ */ i.jsx("text", { x: c.x + 24, y: d + 41, fill: "#151515", fontFamily: o, fontWeight: 700, fontSize: 9, children: "THE" }),
          M("BURGER", g - 22, "end"),
          M("SHACK", g + 22, "start"),
          /* @__PURE__ */ i.jsx("path", { d: `M${g - 18},${y + 2} A18,18 0 0 1 ${g + 18},${y + 2} Z`, fill: "#f2d23a" }),
          Array.from({ length: 7 }, (p, m) => {
            const k = Math.PI * (1 + (m + 0.5) / 7);
            return /* @__PURE__ */ i.jsx("line", { x1: g + Math.cos(k) * 10, y1: y + 2 + Math.sin(k) * 10, x2: g + Math.cos(k) * 20, y2: y + 2 + Math.sin(k) * 20, stroke: "#e8a82a", strokeWidth: 2 }, m);
          }),
          /* @__PURE__ */ i.jsx("ellipse", { cx: g, cy: y - 2, rx: 14, ry: 7, fill: "#f08a9a" }),
          /* @__PURE__ */ i.jsx("path", { d: `M${g - 13},${y + 4} Q${g},${y - 6} ${g + 13},${y + 4} Z`, fill: "#d8963a" }),
          /* @__PURE__ */ i.jsx("rect", { x: g - 13, y: y + 4, width: 26, height: 3, fill: "#5aa040" }),
          /* @__PURE__ */ i.jsx("rect", { x: g - 13, y: y + 7, width: 26, height: 5, rx: 2, fill: "#4a2a1a" }),
          /* @__PURE__ */ i.jsx("rect", { x: g - 13, y: y + 12, width: 26, height: 5, rx: 2, fill: "#d8963a" }),
          /* @__PURE__ */ i.jsx("rect", { x: c.x + 24, y: A - 120, width: 38, height: 16, rx: 4, fill: "#1a0a0a", stroke: "#ff3a2a", strokeWidth: 1.5 }),
          /* @__PURE__ */ i.jsx("text", { x: c.x + 43, y: A - 108, textAnchor: "middle", fill: "#ff5a3a", fontFamily: o, fontWeight: 700, fontSize: 11, children: "OPEN" })
        ] }, c.x);
      }
      if (c.station)
        return /* @__PURE__ */ i.jsx("text", { x: c.x + c.w / 2, y: A - c.h - 13, textAnchor: "middle", fill: "#fff", fontFamily: o, fontWeight: 700, fontSize: 19, ...l("EGLINTON STATION", 19, c.w - 36), children: "EGLINTON STATION" }, c.x);
      if (s.has(c.x))
        return /* @__PURE__ */ i.jsxs("g", { children: [
          /* @__PURE__ */ i.jsx("rect", { x: c.x + c.w / 2 - 54, y: A - 186, width: 108, height: 26, fill: "#f2efe6" }),
          /* @__PURE__ */ i.jsx("text", { x: c.x + c.w / 2, y: A - 167, textAnchor: "middle", fill: "#c0302a", fontFamily: o, fontWeight: 700, fontSize: 15, letterSpacing: 1, children: "FOR LEASE" })
        ] }, c.x);
      const u = c.fav === "gouter", f = u ? 30 : 25, h = Math.min(c.w - 30, (c.shop ?? "").length * f * 0.68) / 2;
      return a.some((d) => Math.abs(d - (c.x + c.w / 2)) < h + 40) ? null : /* @__PURE__ */ i.jsxs("g", { children: [
        /* @__PURE__ */ i.jsx(
          "text",
          {
            x: c.x + c.w / 2,
            y: A - 163,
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
        c.fav === "ambrosia" && /* @__PURE__ */ i.jsx("text", { x: c.x + 12 + (c.w - 58) / 2, y: A - 108, textAnchor: "middle", fill: "#f4efe2", fontFamily: o, fontWeight: 700, fontSize: 14, letterSpacing: 2, opacity: 0.92, children: "NATURAL FOODS" })
      ] }, c.x);
    }),
    r.filter(Eg).map(
      (c) => Ng.map((u) => /* @__PURE__ */ i.jsx("text", { x: c.x - 14, y: u.y + 23, textAnchor: "middle", fill: "#fff", fontFamily: o, fontWeight: 700, fontSize: 19, ...l(u.text, 19, u.w - 12, 0.66), children: u.text }, c.street + u.text))
    ),
    /* @__PURE__ */ i.jsx("text", { x: qa, y: A - 161, textAnchor: "middle", fill: "#fff", fontFamily: o, fontWeight: 700, fontSize: 13, children: "TTC" }),
    /* @__PURE__ */ i.jsx("text", { x: qa, y: A - 136, textAnchor: "middle", fill: "#da251d", fontFamily: o, fontWeight: 700, fontSize: 19, children: "32" }),
    /* @__PURE__ */ i.jsx("text", { x: qa, y: A - 123, textAnchor: "middle", fill: "#222", fontFamily: o, fontWeight: 700, fontSize: 7.5, children: "EGLINTON" })
  ] });
}
const G3 = 15e4, bp = 42e3, Z3 = 9e3, Wn = 3, ba = 2, V3 = 30 * 6e4, Q3 = 250, Sa = () => {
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
function Y3({ nobody: e = !1, rundown: t = !1 } = {}) {
  const n = Ct(), r = n.t.street, s = n.lang === "de" ? "de-DE" : "en-CA", a = q1(), [o, l] = z.useState(null), [c, u] = z.useState(!1), [f, h] = z.useState(null), [d, y] = z.useState({}), [g, x] = z.useState(Sa), [M, p] = z.useState(null), [m, k] = z.useState({
    min: Sa(),
    outfit: "office",
    shades: !1,
    hat: !1,
    mask: !1
  }), [S, j] = z.useState([]), [E, R] = z.useState(null), N = z.useRef(null), Y = z.useRef(null), O = z.useRef(null), B = z.useRef(null), se = z.useRef(null), ae = z.useRef(null), ne = z.useRef(null), C = z.useRef(null);
  z.useEffect(() => {
    let b = new AbortController();
    const K = () => {
      b.abort(), b = new AbortController(), qv(b.signal).then((le) => {
        l(le), u(!1);
      }).catch((le) => (le == null ? void 0 : le.name) !== "AbortError" && u(!0));
    };
    K();
    const Z = window.setInterval(K, V3), ee = window.setInterval(() => x(Sa()), 6e4);
    return () => {
      b.abort(), window.clearInterval(Z), window.clearInterval(ee);
    };
  }, []);
  const T = z.useRef(!1);
  z.useEffect(() => {
    const b = Y.current;
    !b || !f || T.current || b.scrollWidth <= b.clientWidth || (T.current = !0, b.scrollLeft = g / 1440 * b.scrollWidth - b.clientWidth / 2);
  }, [f, g]), z.useEffect(() => {
    if (!o || a) return;
    let b = !0;
    const K = Number(o.date.slice(5, 7)) - 1;
    return ds(/* @__PURE__ */ i.jsx(D3, { day: o, month: K, rundown: t }), {
      width: de / Wn,
      height: Se / Wn,
      alpha: "binary"
    }).then((Z) => b && h(Z)), () => {
      b = !1;
    };
  }, [o, a, t]);
  const D = (b, K) => `${b.outfit}-${b.shades}-${b.hat}-${b.mask}-${K}`;
  z.useEffect(() => {
    if (![0, 1, 2, 3].map((ee) => D(m, ee)).filter((ee) => !d[ee]).length || a || e) return;
    let K = !0;
    const Z = m;
    return Promise.all(
      [0, 1, 2, 3].map(
        (ee) => ds(/* @__PURE__ */ i.jsx(a3, { outfit: Z.outfit, frame: ee, shades: Z.shades, hat: Z.hat, mask: Z.mask }), {
          width: yg / ba,
          height: xg / ba,
          alpha: "binary"
        })
      )
    ).then((ee) => {
      K && y((le) => ({
        ...le,
        ...Object.fromEntries(ee.map((Pe, Ue) => [D(Z, Ue), Pe]))
      }));
    }), () => {
      K = !1;
    };
  }, [m.outfit, m.shades, m.hat, m.mask, d, a, e]), z.useEffect(() => {
    if (a) return;
    let b = !0;
    const K = {
      width: Math.round(Hs / Wn),
      height: Math.round(Hs / Wn * (_d / Bo)),
      alpha: "binary"
    };
    return ds(/* @__PURE__ */ i.jsx(u3, {}), K).then((Z) => b && R(Z)), () => {
      b = !1;
    };
  }, [a]), z.useEffect(() => {
    if (a || e) return;
    let b = !0;
    return Promise.all(
      [0, 1].map(
        (K) => ds(/* @__PURE__ */ i.jsx(l3, { frame: K }), {
          width: kg / ba,
          height: wg / ba,
          alpha: "binary"
        })
      )
    ).then((K) => b && j(K)), () => {
      b = !1;
    };
  }, [a, e]);
  const $ = z.useMemo(() => {
    if (!o) return null;
    const b = de / Wn;
    return Array.from({ length: b }, (K, Z) => {
      const ee = jr(o, Z / b * 1440), le = ee.sky === "rain" || ee.sky === "storm" ? Math.min(1, 0.25 + ee.precip / 3) : ee.sky === "drizzle" ? 0.15 : 0, Pe = ee.sky === "snow" ? Math.min(1, 0.3 + ee.snowfall / 1.5) : 0;
      return {
        rain: le,
        snow: Pe,
        wind: ee.wind,
        storm: ee.sky === "storm",
        hour: ee.hour
      };
    });
  }, [o]), F = z.useRef(d);
  F.current = d;
  const L = z.useRef(S);
  L.current = S;
  const G = z.useRef(E);
  G.current = E;
  const V = z.useRef(m);
  V.current = m, z.useEffect(() => {
    var Hd;
    if (!o || !$ || a) return;
    const b = O.current, K = b == null ? void 0 : b.getContext("2d");
    if (!b || !K) return;
    const Z = de / Wn, ee = Se / Wn;
    b.width = Z, b.height = ee;
    const le = ((Hd = window.matchMedia) == null ? void 0 : Hd.call(window, "(prefers-reduced-motion: reduce)").matches) ?? !1, Pe = Us / Wn + 4, Ue = Array.from({ length: 900 }, () => ({
      x: Math.random() * Z,
      y: Math.random() * Pe,
      k: Math.random(),
      v: 0.6 + Math.random() * 0.6
    })), _n = performance.now(), Ui = Sa();
    let pr = { until: 0, hour: -1 }, Gr = 0, As = -1, Bd = -1, Wd = _n + 600;
    const Kd = (on) => {
      Gr = requestAnimationFrame(Kd);
      const pl = le ? Ui : (Ui + (on - _n) / G3 * 1440) % 1440, Gi = br(pl), Fs = B.current;
      Fs && (Fs.style.left = `${Gi / de * 100}%`), se.current && (se.current.style.left = `${Gi / de * 100}%`);
      const ml = le ? 0 : Math.floor((on - _n) / 150) % 4, Dn = jr(o, pl);
      if (Dn.hour !== Bd) {
        Bd = Dn.hour;
        const me = Xv(Dn, e3(o.date)), Lt = Dn.sky === "clear" && Ar(Dn.sunAlt) > 0.8 && Dn.cloud < 30;
        k({ min: pl, outfit: me, shades: Lt, hat: t3(Dn), mask: n3(Dn) });
      }
      const Wg = V.current, gl = F.current[D(Wg, ml)], Zi = ae.current;
      if (Zi) {
        const me = (Gi - 78 + de) % de;
        Zi.style.left = `${me / de * 100}%`;
        const Lt = L.current[le ? 0 : Math.floor((on - _n) / 110) % 2];
        Lt && Zi.getAttribute("src") !== Lt && Zi.setAttribute("src", Lt);
      }
      const Vi = C.current;
      if (Vi && G.current) {
        const me = (on - _n + bp - 6e3) % bp / Z3;
        if (le || me > 1) Vi.style.opacity = "0";
        else {
          const Lt = -Hs + me * (de + Hs);
          Vi.style.opacity = "1", Vi.style.left = `${Lt / de * 100}%`;
        }
      }
      const Ud = ne.current;
      if (Ud && !le && on > Wd) {
        Wd = on + 900 + Math.random() * 900;
        const me = document.createElement("span");
        me.className = "street-note", me.textContent = Math.random() < 0.5 ? "♪" : "♫", me.style.left = `${(Gi + 6) / de * 100}%`, me.style.bottom = `${(Se - Us + sc * 0.82) / Se * 100}%`, me.style.setProperty("--dx", `${(Math.random() * 16 + 4).toFixed(1)}px`), me.addEventListener("animationend", () => me.remove()), Ud.appendChild(me);
      }
      if (Fs && gl && (ml !== As || Fs.getAttribute("src") !== gl) && (Fs.setAttribute("src", gl), As = ml), K.clearRect(0, 0, Z, ee), !le) {
        for (const me of Ue) {
          const Lt = $[Math.floor(me.x) % Z];
          Lt.snow > 0 ? (me.y += me.v * 0.5, me.x += Math.sin(on / 600 * me.v + me.k * 10) * 0.25 + Lt.wind / 400) : (me.y += me.v * 4.5, me.x += Lt.wind / 120), (me.y > Pe || me.x < 0 || me.x >= Z) && (me.y = Math.random() * -20, me.x = Math.random() * Z);
          const Gd = $[Math.floor(me.x) % Z];
          Gd.snow > me.k ? (K.fillStyle = "rgba(250,252,255,0.9)", K.fillRect(Math.round(me.x), Math.round(me.y), 1, 1)) : Gd.rain > me.k && (K.fillStyle = "rgba(190,210,235,0.55)", K.fillRect(Math.round(me.x), Math.round(me.y), 1, 3));
        }
        if (on > pr.until && Math.random() < 4e-3) {
          const me = $.filter((Lt) => Lt.storm);
          me.length && (pr = {
            until: on + 90,
            hour: me[Math.floor(Math.random() * me.length)].hour
          });
        }
        on < pr.until && (K.fillStyle = "rgba(255,255,240,0.45)", K.fillRect(pr.hour / 24 * Z, 0, Z / 24, Pe));
      }
    };
    return Gr = requestAnimationFrame(Kd), () => cancelAnimationFrame(Gr);
  }, [o, $, a]);
  const J = (b) => {
    const K = new Date(Date.UTC(2e3, 0, 1, Math.floor(b / 60) % 24, Math.floor(b % 60)));
    return new Intl.DateTimeFormat(s, {
      hour: "numeric",
      minute: b % 60 ? "2-digit" : void 0,
      timeZone: "UTC"
    }).format(K).replace(":00", "");
  }, q = (b) => {
    const K = Ar(b.sunAlt) > 0.5;
    return b.sky === "clear" ? K ? r.sky.sunny : r.sky.clear : b.sky === "cloudy" ? b.cloud < 70 ? r.sky.partly : r.sky.cloudy : b.sky === "rain" && b.precip >= 4 ? r.sky.heavyRain : r.sky[b.sky];
  }, oe = (b) => [b.uv >= 1 ? `${r.uv} ${Math.round(b.uv)}` : "", b.aqi !== null ? `${r.aqi} ${Math.round(b.aqi)}` : ""].filter(Boolean).join(" · "), pe = (b) => [`${Math.round(b.temp)}°`, q(b), oe(b)].filter(Boolean).join(" · "), je = o ? Math.max(...o.hours.map((b) => b.uv)) : 0, ve = (b) => o ? `linear-gradient(to right, ${o.hours.map((K) => `${b(K)} ${(K.hour + 0.5) / 24 * 100}%`).join(", ")})` : "none", He = (b) => {
    var Z;
    const K = (Z = N.current) == null ? void 0 : Z.getBoundingClientRect();
    K && p(Math.max(0, Math.min(1439, (b.clientX - K.left) / K.width * 1440)));
  }, v = (b) => `${br(b) / de * 100}%`, I = o ? jr(o, g) : null, P = o && M !== null ? jr(o, M) : null;
  return /* @__PURE__ */ i.jsxs("section", { className: "news street", "aria-labelledby": "street-title", children: [
    /* @__PURE__ */ i.jsxs("div", { className: "news-head", children: [
      /* @__PURE__ */ i.jsx("h2", { id: "street-title", children: r.title }),
      /* @__PURE__ */ i.jsx("span", { className: "model-sub", children: r.sub })
    ] }),
    o && I && /* @__PURE__ */ i.jsxs("div", { className: "street-facts", children: [
      /* @__PURE__ */ i.jsxs("span", { className: "street-now-big", children: [
        Math.round(I.temp),
        "°"
      ] }),
      /* @__PURE__ */ i.jsxs("span", { children: [
        q(I),
        " · ",
        r.feels,
        " ",
        Math.round(I.feels),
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
        J(o.sunrise),
        " · ",
        r.sunset,
        " ",
        J(o.sunset)
      ] }),
      /* @__PURE__ */ i.jsxs("span", { children: [
        /* @__PURE__ */ i.jsx("i", { className: "street-dot", style: { background: va[Ws(je)] } }),
        r.uvToday,
        " ",
        Math.round(je),
        " (",
        r.uvBands[Ws(je)],
        ")"
      ] }),
      I.aqi !== null && /* @__PURE__ */ i.jsxs("span", { children: [
        /* @__PURE__ */ i.jsx("i", { className: "street-dot", style: { background: $a[Ks(I.aqi)] } }),
        r.airNow,
        ": ",
        r.aqi,
        " ",
        Math.round(I.aqi),
        " (",
        r.aqiBands[Ks(I.aqi)],
        ")"
      ] })
    ] }),
    a ? /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
      o && /* @__PURE__ */ i.jsx("div", { className: "wx-hours", role: "list", children: o.hours.filter((b) => b.hour >= Math.floor(g / 60)).map((b) => /* @__PURE__ */ i.jsxs("div", { className: "wx-hour", role: "listitem", children: [
        /* @__PURE__ */ i.jsx("span", { className: "wx-hour-time", children: J(b.hour * 60) }),
        /* @__PURE__ */ i.jsxs("span", { className: "wx-hour-temp", children: [
          Math.round(b.temp),
          "°"
        ] }),
        /* @__PURE__ */ i.jsx("span", { className: "wx-hour-sky", children: q(b) }),
        /* @__PURE__ */ i.jsxs("span", { className: "wx-hour-dots", children: [
          /* @__PURE__ */ i.jsx("i", { title: `${r.uv} ${Math.round(b.uv)}`, style: { background: va[Ws(b.uv)] } }),
          b.aqi !== null && /* @__PURE__ */ i.jsx("i", { title: `${r.aqi} ${Math.round(b.aqi)}`, style: { background: $a[Ks(b.aqi)] } })
        ] })
      ] }, b.hour)) }),
      o && /* @__PURE__ */ i.jsxs("div", { className: "street-bands", children: [
        /* @__PURE__ */ i.jsx("span", { className: "street-band-name", children: r.uv }),
        /* @__PURE__ */ i.jsx("span", { className: "street-band", style: { background: ve((b) => va[Ws(b.uv)]) } }),
        /* @__PURE__ */ i.jsx("span", { className: "street-band-name", children: r.air }),
        /* @__PURE__ */ i.jsx("span", { className: "street-band", style: { background: ve((b) => b.aqi === null ? "#777" : $a[Ks(b.aqi)]) } })
      ] }),
      /* @__PURE__ */ i.jsx("div", { className: "street-hours", "aria-hidden": !0, children: [0, 6, 12, 18].map((b) => /* @__PURE__ */ i.jsx("span", { style: { left: v(b * 60) }, children: J(b * 60) }, b)) }),
      !o && /* @__PURE__ */ i.jsx("p", { className: "news-note", children: c ? r.unavailable : r.loading })
    ] }) : /* @__PURE__ */ i.jsx("div", { className: "street-frame", ref: Y, children: /* @__PURE__ */ i.jsxs("div", { className: "street-strip", children: [
      /* @__PURE__ */ i.jsxs(
        "div",
        {
          className: `street-scene${t ? " is-rundown" : ""}`,
          ref: N,
          style: { aspectRatio: `${de} / ${Se}` },
          onMouseMove: He,
          onMouseLeave: () => p(null),
          role: "img",
          "aria-label": o && I ? `${r.title}: ${pe(I)}` : r.title,
          children: [
            f && /* @__PURE__ */ i.jsx("img", { className: "street-art", src: f, alt: "", draggable: !1 }),
            f && o && /* @__PURE__ */ i.jsx(U3, { month: Number(o.date.slice(5, 7)) - 1, rundown: t }),
            /* @__PURE__ */ i.jsx("canvas", { className: "street-fall", ref: O, "aria-hidden": !0 }),
            o && /* @__PURE__ */ i.jsxs(
              "div",
              {
                className: "street-clock",
                style: {
                  left: v(g),
                  bottom: `${(Se - A - 10) / Se * 100}%`,
                  height: `${Q3 / Se * 100}%`
                },
                children: [
                  /* @__PURE__ */ i.jsx("span", { className: "street-clock-face", children: J(g) }),
                  /* @__PURE__ */ i.jsx("span", { className: "street-clock-pole" })
                ]
              }
            ),
            f && /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
              !e && /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
                /* @__PURE__ */ i.jsx(
                  "img",
                  {
                    ref: ae,
                    className: "street-hog",
                    alt: "",
                    src: S[0],
                    style: {
                      width: `${o3 / de * 100}%`,
                      bottom: `${(Se - Us - 1) / Se * 100}%`
                    }
                  }
                ),
                /* @__PURE__ */ i.jsx("div", { ref: ne, className: "street-notes", "aria-hidden": !0 }),
                /* @__PURE__ */ i.jsx(
                  "img",
                  {
                    ref: B,
                    className: "street-jane",
                    src: d[D(m, 0)],
                    alt: "",
                    style: {
                      left: v(m.min),
                      height: `${sc / Se * 100}%`,
                      bottom: `${(Se - Us) / Se * 100}%`
                    }
                  }
                ),
                /* @__PURE__ */ i.jsxs(
                  "span",
                  {
                    ref: se,
                    className: "street-tag",
                    style: {
                      left: v(m.min),
                      bottom: `${(Se - Us + sc - 14) / Se * 100}%`
                    },
                    children: [
                      J(m.min - m.min % 60),
                      " · ",
                      pe(jr(o, m.min))
                    ]
                  }
                )
              ] }),
              E && /* @__PURE__ */ i.jsx(
                "img",
                {
                  ref: C,
                  className: "street-bus",
                  alt: "",
                  src: E,
                  style: {
                    width: `${Hs / de * 100}%`,
                    bottom: `${2 / Se * 100}%`,
                    opacity: 0
                  }
                }
              )
            ] }),
            M !== null && P && /* @__PURE__ */ i.jsx("div", { className: "street-hover", style: { left: v(M) }, children: /* @__PURE__ */ i.jsxs("span", { children: [
              J(M - M % 60),
              " · ",
              pe(P)
            ] }) }),
            !f && /* @__PURE__ */ i.jsx("p", { className: "dio-loading", children: c ? r.unavailable : r.loading })
          ]
        }
      ),
      o && /* @__PURE__ */ i.jsxs("div", { className: "street-bands", children: [
        /* @__PURE__ */ i.jsx("span", { className: "street-band-name", children: r.uv }),
        /* @__PURE__ */ i.jsx("span", { className: "street-band", style: { background: ve((b) => va[Ws(b.uv)]) } }),
        /* @__PURE__ */ i.jsx("span", { className: "street-band-name", children: r.air }),
        /* @__PURE__ */ i.jsx(
          "span",
          {
            className: "street-band",
            style: {
              background: ve((b) => b.aqi === null ? "#777" : $a[Ks(b.aqi)])
            }
          }
        )
      ] }),
      /* @__PURE__ */ i.jsx("div", { className: "street-hours", "aria-hidden": !0, children: [0, 3, 6, 9, 12, 15, 18, 21].map((b) => /* @__PURE__ */ i.jsx("span", { style: { left: v(b * 60) }, children: J(b * 60) }, b)) })
    ] }) }),
    !a && /* @__PURE__ */ i.jsx("p", { className: "news-note small", children: r.note })
  ] });
}
function yn(e, t) {
  const n = t * Math.PI / 180;
  return [e * Math.sin(n), -e * Math.cos(n)];
}
const pu = (e) => e * 30 + 15;
function kr(e, t, n, r) {
  const s = r - n > 180 ? 1 : 0, [a, o] = yn(t, n), [l, c] = yn(t, r), [u, f] = yn(e, r), [h, d] = yn(e, n);
  return `M${a},${o} A${t},${t} 0 ${s} 1 ${l},${c} L${u},${f} A${e},${e} 0 ${s} 0 ${h},${d} Z`;
}
function J3(e) {
  let t = 0, n = 0;
  for (const s of e) {
    const a = pu(s) * Math.PI / 180;
    t += Math.sin(a), n += Math.cos(a);
  }
  return (Math.atan2(t, n) * 180 / Math.PI + 360) % 360;
}
function Tg(e) {
  var r;
  const t = e.sources[0], n = (r = t.peak) != null && r.length ? t.peak : t.months;
  return zd(n).sort((s, a) => a[1] - s[1]).map(([s, a]) => Array.from({ length: a }, (o, l) => (s + l) % 12));
}
function Sp(e, t, n) {
  const r = [], a = e.flatMap(
    (l) => Tg(l).map((c, u) => ({ item: l, anchor: J3(c), run: c, main: u === 0 }))
  ).sort((l, c) => l.anchor - c.anchor), o = [0];
  for (let l = 3; l <= 45; l += 3) o.push(l, -l);
  for (const { item: l, anchor: c, run: u, main: f } of a) {
    const h = c;
    let d = !1;
    for (const y of o) {
      for (const g of t) {
        const x = h + y, [M, p] = yn(g, x);
        if (r.every((m) => Math.hypot(m.x - M, m.y - p) > m.r + n + 4)) {
          r.push({ item: l, anchor: c, run: u, main: f, x: M, y: p, r: n, angle: x }), d = !0;
          break;
        }
      }
      if (d) break;
    }
    if (!d) {
      const [y, g] = yn(t[0], h);
      r.push({ item: l, anchor: c, run: u, main: f, x: y, y: g, r: n, angle: h });
    }
  }
  return r;
}
function Mp(e) {
  let t = e >>> 0;
  return () => {
    t = t + 1831565813 >>> 0;
    let n = t;
    return n = Math.imul(n ^ n >>> 15, n | 1), n ^= n + Math.imul(n ^ n >>> 7, n | 61), ((n ^ n >>> 14) >>> 0) / 4294967296;
  };
}
const Ag = "#a8843c", H = { stroke: Ag, strokeWidth: 0.9, strokeLinejoin: "round" }, Xa = "#6b4423", mu = "#3f8a3a", cn = ({ d: e = "M0,-8 Q0.5,-11 2.5,-13.5" }) => /* @__PURE__ */ i.jsx("path", { d: e, stroke: Xa, strokeWidth: 1.6, fill: "none", strokeLinecap: "round" }), Kt = ({ c: e, d: t = "M2,-11 Q7,-16 12,-12 Q7,-7.5 2,-11Z" }) => /* @__PURE__ */ i.jsx("path", { d: t, fill: e ?? mu, ...H }), Ye = ({ cx: e = -4, cy: t = -4, rx: n = 2.6, ry: r = 1.6, rot: s = -35 }) => /* @__PURE__ */ i.jsx("ellipse", { cx: e, cy: t, rx: n, ry: r, fill: "#fff", opacity: 0.55, transform: `rotate(${s} ${e} ${t})` });
function q3(e, t) {
  const n = t.main, r = t.accent ?? n, s = t.leaf ?? mu, a = t.dark ?? "#00000055";
  switch (e) {
    case "apple":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("path", { d: "M0,-6 C5,-11 12,-7 11,1 C10,9 5,12 0,10 C-5,12 -11,9 -11,1 C-12,-7 -5,-11 0,-6Z", fill: n, ...H }),
        /* @__PURE__ */ i.jsx("path", { d: "M6,-3 C8,1 7,5 4,8", fill: "none", stroke: r, strokeWidth: 2, strokeLinecap: "round", opacity: 0.75 }),
        /* @__PURE__ */ i.jsx(cn, { d: "M0,-6 Q0.5,-10 2.5,-13" }),
        /* @__PURE__ */ i.jsx(Kt, { c: s, d: "M2,-10 Q7,-15 11,-11 Q7,-7 2,-10Z" }),
        /* @__PURE__ */ i.jsx(Ye, { cx: -5, cy: -3 })
      ] });
    case "peach":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("circle", { cy: 1, r: 11, fill: n, ...H }),
        /* @__PURE__ */ i.jsx("ellipse", { cx: 4, cy: 2, rx: 6.5, ry: 8, fill: r, opacity: 0.6 }),
        /* @__PURE__ */ i.jsx("path", { d: "M0,-9 Q-5,1 -1,12", fill: "none", stroke: a, strokeWidth: 1, opacity: 0.5 }),
        /* @__PURE__ */ i.jsx(cn, { d: "M0,-9 L0.5,-12" }),
        /* @__PURE__ */ i.jsx(Kt, { c: s, d: "M0.5,-11 Q6,-16 10,-12 Q5,-8 0.5,-11Z" }),
        /* @__PURE__ */ i.jsx(Ye, { cx: -5, cy: -3 })
      ] });
    case "plum":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("ellipse", { cy: 1, rx: 10, ry: 11.5, fill: n, ...H }),
        /* @__PURE__ */ i.jsx("path", { d: "M1,-9 Q-4,1 0,12", fill: "none", stroke: "#00000044", strokeWidth: 1 }),
        /* @__PURE__ */ i.jsx("ellipse", { cx: 4, cy: -2, rx: 3.5, ry: 6, fill: r, opacity: 0.45 }),
        /* @__PURE__ */ i.jsx(cn, { d: "M1,-10 Q1,-13 3,-14" }),
        /* @__PURE__ */ i.jsx(Kt, { c: s, d: "M2,-12 Q7,-16 11,-12 Q6,-9 2,-12Z" })
      ] });
    case "tomato":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("ellipse", { cy: 1.5, rx: 12.5, ry: 10.5, fill: n, ...H }),
        /* @__PURE__ */ i.jsx("ellipse", { cx: 5, cy: 4, rx: 4, ry: 5, fill: r, opacity: 0.5 }),
        /* @__PURE__ */ i.jsx("path", { d: "M0,-9 L2,-12 L2.5,-8.5 L6.5,-9 L3,-6.5 L4.5,-4 L0,-6 L-4.5,-4 L-3,-6.5 L-6.5,-9 L-2.5,-8.5 L-2,-12Z", fill: s, ...H }),
        /* @__PURE__ */ i.jsx(Ye, { cx: -6, cy: -2 })
      ] });
    case "orange":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("circle", { cy: 1.5, r: 11, fill: n, ...H }),
        [[-4, 3], [3, 6], [5, -2], [-1, -3], [-5, 8], [7, 4]].map(([o, l], c) => /* @__PURE__ */ i.jsx("circle", { cx: o, cy: l, r: 0.7, fill: r }, c)),
        /* @__PURE__ */ i.jsx(cn, { d: "M0,-9 L0.5,-11" }),
        /* @__PURE__ */ i.jsx(Kt, { c: s, d: "M0.5,-10 Q6,-16 11,-12 Q6,-7.5 0.5,-10Z" }),
        /* @__PURE__ */ i.jsx(Ye, { cx: -5, cy: -2 })
      ] });
    case "persimmon":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("ellipse", { cy: 2, rx: 12.5, ry: 10, fill: n, ...H }),
        /* @__PURE__ */ i.jsx("ellipse", { cx: 4, cy: 4, rx: 5, ry: 5, fill: r, opacity: 0.5 }),
        /* @__PURE__ */ i.jsx("path", { d: "M0,-7 C-6,-11 -9,-6 -4,-5 C-6,-2 -1,-2 0,-4 C1,-2 6,-2 4,-5 C9,-6 6,-11 0,-7Z", fill: s, ...H }),
        /* @__PURE__ */ i.jsx(cn, { d: "M0,-7 L0,-10" }),
        /* @__PURE__ */ i.jsx(Ye, { cx: -6, cy: 1 })
      ] });
    case "onion":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("path", { d: "M0,-13 C2,-8 12,-4 11,3 C10,10 5,12 0,12 C-5,12 -10,10 -11,3 C-12,-4 -2,-8 0,-13Z", fill: n, ...H }),
        /* @__PURE__ */ i.jsx("path", { d: "M-4,-6 Q-8,3 -4,11 M4,-6 Q8,3 4,11 M0,-9 L0,12", fill: "none", stroke: r, strokeWidth: 0.8, opacity: 0.6 }),
        /* @__PURE__ */ i.jsx("path", { d: "M-2,12 l-1,2 M0,12 l0,2.5 M2,12 l1,2", stroke: r, strokeWidth: 0.8 }),
        /* @__PURE__ */ i.jsx(Ye, { cx: -5, cy: 0 })
      ] });
    case "pomegranate":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("circle", { cy: 2, r: 11, fill: n, ...H }),
        /* @__PURE__ */ i.jsx("path", { d: "M-4,-7 L-3.5,-13 L-1.5,-10 L0,-14 L1.5,-10 L3.5,-13 L4,-7Z", fill: n, ...H }),
        /* @__PURE__ */ i.jsx("ellipse", { cx: 4, cy: 4, rx: 5, ry: 5.5, fill: r, opacity: 0.45 }),
        /* @__PURE__ */ i.jsx(Ye, { cx: -5, cy: -1 })
      ] });
    case "lychee":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("circle", { cy: 1, r: 10.5, fill: n, ...H }),
        [-6, -2, 2, 6].flatMap((o) => [-5, -1, 3, 7].map((l) => Math.hypot(o, l - 1) < 9.5 ? /* @__PURE__ */ i.jsx("circle", { cx: o + (l % 2 ? 1 : 0), cy: l, r: 1.1, fill: r, opacity: 0.55 }, `${o}${l}`) : null)),
        /* @__PURE__ */ i.jsx(cn, { d: "M0,-9 Q-1,-12 -3,-14" }),
        /* @__PURE__ */ i.jsx(Kt, { c: s, d: "M-2,-12 Q-8,-16 -12,-11 Q-7,-9 -2,-12Z" })
      ] });
    case "lemon":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("path", { d: "M-13,0 C-13,-2 -11,-2 -10,-3 C-8,-9 8,-9 10,-3 C11,-2 13,-2 13,0 C13,2 11,2 10,3 C8,9 -8,9 -10,3 C-11,2 -13,2 -13,0Z", fill: n, ...H }),
        /* @__PURE__ */ i.jsx("ellipse", { cx: 3, cy: 3, rx: 6, ry: 3, fill: r, opacity: 0.6 }),
        /* @__PURE__ */ i.jsx(Kt, { c: s, d: "M-2,-6 Q2,-14 9,-12 Q5,-6 -2,-6Z" }),
        /* @__PURE__ */ i.jsx(Ye, { cx: -4, cy: -3, rx: 3.5, ry: 1.4, rot: -10 })
      ] });
    case "pear":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("path", { d: "M0,-11 C3,-11 4,-6 5,-3 C10,1 10,12 0,12 C-10,12 -10,1 -5,-3 C-4,-6 -3,-11 0,-11Z", fill: n, ...H }),
        /* @__PURE__ */ i.jsx("ellipse", { cx: 4, cy: 5, rx: 4, ry: 5, fill: r, opacity: 0.45 }),
        /* @__PURE__ */ i.jsx(cn, { d: "M0,-11 Q0,-13 2,-14.5" }),
        /* @__PURE__ */ i.jsx(Kt, { c: s, d: "M1,-13 Q6,-17 10,-13 Q5,-10 1,-13Z" }),
        /* @__PURE__ */ i.jsx(Ye, { cx: -4, cy: 2 })
      ] });
    case "asianpear":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("circle", { cy: 1.5, r: 11.5, fill: n, ...H }),
        [[-5, 0], [2, -4], [5, 3], [-2, 6], [-6, -5], [7, -2], [0, 2], [3, 8], [-8, 5]].map(([o, l], c) => /* @__PURE__ */ i.jsx("circle", { cx: o, cy: l, r: 0.6, fill: r }, c)),
        /* @__PURE__ */ i.jsx(cn, { d: "M0,-10 L0.5,-13" }),
        /* @__PURE__ */ i.jsx(Ye, { cx: -5, cy: -3 })
      ] });
    case "fig":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("path", { d: "M0,-12 C2,-8 11,-3 10,5 C9,11 4,13 0,13 C-4,13 -9,11 -10,5 C-11,-3 -2,-8 0,-12Z", fill: n, ...H }),
        /* @__PURE__ */ i.jsx("path", { d: "M3,-5 C8,0 8,7 4,11", fill: "none", stroke: r, strokeWidth: 2.2, strokeLinecap: "round", opacity: 0.7 }),
        /* @__PURE__ */ i.jsx("path", { d: "M0,-12 L0,-14.5", stroke: s, strokeWidth: 2, strokeLinecap: "round" }),
        /* @__PURE__ */ i.jsx(Ye, { cx: -5, cy: 3 })
      ] });
    case "strawberry":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("path", { d: "M0,13 C-6,10 -12,2 -11,-3 C-10,-8 -4,-8 0,-7 C4,-8 10,-8 11,-3 C12,2 6,10 0,13Z", fill: n, ...H }),
        [[-6, -2], [-2, -3], [3, -3], [7, -2], [-7, 3], [-3, 2], [1, 2], [5, 3], [-4, 7], [0, 7], [3, 8], [0, 11]].map(([o, l], c) => /* @__PURE__ */ i.jsx("ellipse", { cx: o, cy: l, rx: 0.6, ry: 0.9, fill: r }, c)),
        /* @__PURE__ */ i.jsx("path", { d: "M0,-7 L-3,-11 L-1,-8.5 L0,-13 L1,-8.5 L3,-11 L1.5,-7.5 L6,-8 L2,-6 Z M0,-7 L-6,-8 L-2,-6Z", fill: s, ...H })
      ] });
    case "cherry":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("path", { d: "M-5,0 Q-3,-8 2,-13 M6,-1 Q5,-8 2,-13", fill: "none", stroke: Xa, strokeWidth: 1.3, strokeLinecap: "round" }),
        /* @__PURE__ */ i.jsx(Kt, { c: s, d: "M2,-13 Q8,-16 12,-11 Q7,-9 2,-13Z" }),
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
        e === "sprouts" && /* @__PURE__ */ i.jsx(Kt, { c: mu, d: "M-12,-4 Q-10,-13 0,-12 Q-8,-7 -12,-4Z" }),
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
        /* @__PURE__ */ i.jsx(cn, { d: "M0,-8 Q1,-12 4,-14" }),
        /* @__PURE__ */ i.jsx(Kt, { c: s, d: "M1,-9 Q-6,-17 -12,-10 Q-6,-6 1,-9Z" }),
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
        /* @__PURE__ */ i.jsx("path", { d: "M5,13 C5,5 -9,4 -9,-3 C-9,-11 5,-13 7,-5 C8,0 2,2 0,-2 C-1,-4 1,-6 2.5,-4.5", fill: "none", stroke: Ag, strokeWidth: 4.4, strokeLinecap: "round" }),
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
        /* @__PURE__ */ i.jsx(Ye, { cx: -5, cy: -5 })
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
        /* @__PURE__ */ i.jsx("path", { d: "M0,-8 Q0,-12 3,-14", stroke: Xa, strokeWidth: 2.4, fill: "none", strokeLinecap: "round" }),
        /* @__PURE__ */ i.jsx("path", { d: "M3,-10 q5,-3 7,1", stroke: s, strokeWidth: 1, fill: "none" }),
        /* @__PURE__ */ i.jsx("ellipse", { cx: -1.5, cy: -2, rx: 1.2, ry: 5, fill: "#fff", opacity: 0.3 })
      ] });
    case "butternut":
      return /* @__PURE__ */ i.jsxs("g", { transform: "rotate(-20)", children: [
        /* @__PURE__ */ i.jsx("path", { d: "M-3.5,-11 Q0,-13 3.5,-11 L4,-3 C10,0 10,13 0,13 C-10,13 -10,0 -4,-3Z", fill: n, ...H }),
        /* @__PURE__ */ i.jsx("path", { d: "M-5,3 Q0,1 5,3", stroke: r, strokeWidth: 0.8, fill: "none" }),
        /* @__PURE__ */ i.jsx("path", { d: "M0,-12 L0,-15", stroke: Xa, strokeWidth: 2.2, strokeLinecap: "round" }),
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
        /* @__PURE__ */ i.jsx(Ye, { cx: -4, cy: 0 })
      ] });
    case "potato":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("path", { d: "M-12,0 C-13,-7 -3,-10 3,-9 C10,-8 13,-2 11,4 C9,10 -2,11 -7,8 C-10,6 -12,4 -12,0Z", fill: n, ...H }),
        [[-5, -3], [3, -4], [6, 3], [-2, 4]].map(([o, l], c) => /* @__PURE__ */ i.jsx("path", { d: `M${o - 1},${l} q1,-1 2,0`, stroke: r, strokeWidth: 0.9, fill: "none" }, c)),
        /* @__PURE__ */ i.jsx(Ye, { cx: -5, cy: -5 })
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
        /* @__PURE__ */ i.jsx(Ye, { cx: -4, cy: -4, rx: 3.5, ry: 1.6 })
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
        /* @__PURE__ */ i.jsx(cn, { d: "M5,-11 L6,-13.5" }),
        /* @__PURE__ */ i.jsx(Kt, { c: s, d: "M6,-13 Q12,-16 14,-11 Q9,-10 6,-13Z" })
      ] });
    case "pomelo":
      return /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsx("path", { d: "M0,-12 C7,-12 13,-6 13,2 C13,9 7,13 0,13 C-7,13 -13,9 -13,2 C-13,-6 -7,-12 0,-12Z", fill: n, ...H }),
        /* @__PURE__ */ i.jsx("ellipse", { cx: 4, cy: 5, rx: 6, ry: 5, fill: r, opacity: 0.35 }),
        /* @__PURE__ */ i.jsx(Kt, { c: s, d: "M0,-11 Q5,-17 11,-13 Q6,-9 0,-11Z" }),
        /* @__PURE__ */ i.jsx(Ye, { cx: -6, cy: -3 })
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
        /* @__PURE__ */ i.jsx(Ye, { cx: -5, cy: -1, rx: 1.5, ry: 3.5, rot: 10 })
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
function X3({ art: e, colors: t }) {
  return q3(e, t);
}
const e4 = { local: "rim-gold", import: "rim-copper", yearround: "rim-silver" }, t4 = { local: "field-local", import: "field-import", yearround: "field-year" };
function n4() {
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
const gu = z.memo(function({ item: t, r: n, status: r = "season" }) {
  const s = (n - 3.2) / 14.5;
  return /* @__PURE__ */ i.jsxs("g", { className: `badge s-${r}`, children: [
    r === "peak" && /* @__PURE__ */ i.jsx("circle", { className: "peak-halo", r: n + 5, fill: "none", stroke: t.colors.main, strokeWidth: 2 }),
    /* @__PURE__ */ i.jsx("circle", { r: n + 2.2, fill: `url(#${e4[t.origin]})`, filter: "url(#pin-shadow)" }),
    /* @__PURE__ */ i.jsx("circle", { r: n - 0.3, fill: `url(#${t4[t.origin]})`, stroke: "#00000026", strokeWidth: 0.6 }),
    /* @__PURE__ */ i.jsx("g", { transform: `scale(${s})`, children: /* @__PURE__ */ i.jsx(X3, { art: t.art, colors: t.colors }) }),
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
function hl({ item: e, size: t = 32, status: n }) {
  return /* @__PURE__ */ i.jsx("svg", { width: t, height: t, viewBox: "-22 -22 44 44", "aria-hidden": !0, className: "mini-badge", children: /* @__PURE__ */ i.jsx(gu, { item: e, r: 18, status: n === "peak" ? "season" : n }) });
}
const Fg = z.createContext({ status: "loading" }), r4 = 3 * 60 * 60 * 1e3;
function s4({ children: e }) {
  const [t, n] = z.useState({ status: "loading" });
  return z.useEffect(() => {
    let r = !0;
    const s = new AbortController(), a = () => jx(s.signal).then((l) => r && n({ status: "ready", byItem: l })).catch(() => r && n((l) => l.status === "ready" ? l : { status: "error" }));
    a();
    const o = setInterval(a, r4);
    return () => {
      r = !1, s.abort(), clearInterval(o);
    };
  }, []), /* @__PURE__ */ i.jsx(Fg.Provider, { value: t, children: e });
}
const Dd = () => z.useContext(Fg), i4 = { winter: "#e9eff2", spring: "#6a4a30", summer: "#77583a", autumn: "#6e4a2e" }, Cp = {
  winter: ["#8a7a5a", "#9a8a6a", "#7a6a4e"],
  spring: ["#8fcf5a", "#a8dc6a", "#7abf4a", "#b6e27a"],
  summer: ["#4f9a3a", "#3f8a32", "#5fae44", "#6ab84a"],
  autumn: ["#c9a24a", "#b8903a", "#d9b45a", "#a88a3a"]
}, a4 = { winter: 12, spring: 30, summer: 44, autumn: 34 }, o4 = { winter: [4, 9], spring: [10, 22], summer: [20, 40], autumn: [14, 28] }, l4 = {
  winter: [],
  spring: ["#b48ad8", "#f2d24a", "#fbf6fb", "#e86a9a", "#8a9ae8"],
  summer: ["#f2c42a", "#e8503a", "#7a8ae0", "#ffffff", "#f08a3a", "#e85a9a"],
  autumn: ["#d9a42a", "#8a6ac8", "#e8c44a"]
}, Lp = ["#d9542a", "#e8962a", "#b8362a", "#c9a22a", "#a8462a"], gr = (e, t) => `rotate(${e.toFixed(2)}) translate(0 ${-t})`, c4 = z.memo(function({ soil0: t, soil1: n, plants: r, dark: s = !1 }) {
  const a = Mp(7), o = [], l = [];
  for (let f = 0; f < 12; f++) {
    const h = Ja(f), d = f * 30;
    o.push(/* @__PURE__ */ i.jsx("path", { d: kr(t, n, d, d + 30), fill: s && h === "winter" ? "#a9bac4" : i4[h] }, `soil${f}`));
    for (let x = 0; x < a4[h]; x++) {
      const M = d + a() * 30, [p, m] = o4[h], k = p + a() * (m - p), S = (a() - 0.5) * k * 0.5, j = 0.9 + a() * 0.9, E = Cp[h][Math.floor(a() * Cp[h].length)];
      o.push(
        /* @__PURE__ */ i.jsx("g", { transform: gr(M, n - 1), children: /* @__PURE__ */ i.jsx(
          "path",
          {
            className: "sway",
            style: { animationDelay: `${(-a() * 4).toFixed(2)}s`, animationDuration: `${(3 + a() * 2.5).toFixed(2)}s` },
            d: `M${-j},0 Q${S * 0.3 - j * 0.4},${-k * 0.55} ${S},${-k} Q${S * 0.3 + j * 0.4},${-k * 0.55} ${j},0Z`,
            fill: E
          }
        ) }, `g${f}-${x}`)
      );
    }
    const y = l4[h], g = h === "summer" ? 7 : h === "spring" ? 6 : h === "autumn" ? 4 : 0;
    for (let x = 0; x < g; x++) {
      const M = d + 2 + a() * 26, p = (h === "summer" ? 24 : 14) + a() * 16, m = y[Math.floor(a() * y.length)], k = h === "summer" && a() < 0.18, S = k ? 4.4 : 2.4 + a() * 1.2;
      l.push(
        /* @__PURE__ */ i.jsx("g", { transform: gr(M, n - 1), children: /* @__PURE__ */ i.jsxs("g", { className: "sway", style: { animationDelay: `${(-a() * 4).toFixed(2)}s` }, children: [
          /* @__PURE__ */ i.jsx("path", { d: `M0,0 Q${(a() - 0.5) * 6},${-p / 2} 0,${-p}`, stroke: "#4a8a3a", strokeWidth: 1, fill: "none" }),
          /* @__PURE__ */ i.jsx("ellipse", { cx: 2.5, cy: -p * 0.45, rx: 2.6, ry: 1.1, fill: "#5a9a3a", transform: `rotate(-30 2.5 ${-p * 0.45})` }),
          [0, 72, 144, 216, 288].map((j) => /* @__PURE__ */ i.jsx("ellipse", { cx: 0, cy: -p - S * 0.75, rx: S * 0.55, ry: S * 0.85, fill: k ? "#f2c42a" : m, transform: `rotate(${j} 0 ${-p})` }, j)),
          /* @__PURE__ */ i.jsx("circle", { cy: -p, r: S * 0.45, fill: k ? "#6a3a1a" : "#f6d24a" })
        ] }) }, `f${f}-${x}`)
      );
    }
    if (s && (h === "summer" || f === 8))
      for (let x = 0; x < 7; x++) {
        const M = d + a() * 30, p = n + 10 + a() * 50;
        l.push(
          /* @__PURE__ */ i.jsx("g", { transform: gr(M, p), children: /* @__PURE__ */ i.jsx("circle", { className: "firefly", style: { animationDelay: `${(-a() * 4).toFixed(2)}s`, animationDuration: `${(2.5 + a() * 2.5).toFixed(2)}s` }, r: 1.6, fill: "#f6e27a" }) }, `ff${f}-${x}`)
        );
      }
    if (h === "autumn")
      for (let x = 0; x < 9; x++) {
        const M = d + a() * 30, p = a() * 360, m = Lp[Math.floor(a() * Lp.length)];
        l.push(
          /* @__PURE__ */ i.jsxs("g", { transform: `${gr(M, n - 2 + a() * 6)} rotate(${p.toFixed(0)})`, children: [
            /* @__PURE__ */ i.jsx("path", { d: "M0,-3.5 C2.5,-2 2.5,2 0,3.5 C-2.5,2 -2.5,-2 0,-3.5Z", fill: m }),
            /* @__PURE__ */ i.jsx("path", { d: "M0,-3.5 L0,3.5", stroke: "#00000033", strokeWidth: 0.4 })
          ] }, `l${f}-${x}`)
        );
      }
    if (h === "winter") {
      for (let x = 0; x < 2; x++) {
        const M = d + 6 + x * 14 + a() * 6, p = 18 + a() * 12;
        l.push(
          /* @__PURE__ */ i.jsxs("g", { transform: gr(M, n - 1), children: [
            /* @__PURE__ */ i.jsx("rect", { x: -1, y: -3, width: 2, height: 3, fill: "#5a3a22" }),
            [0, 1, 2].map((m) => {
              const k = -3 - m * (p / 3.4), S = (3 - m) * 3 + 1;
              return /* @__PURE__ */ i.jsxs("g", { children: [
                /* @__PURE__ */ i.jsx("path", { d: `M${-S},${k} L0,${k - p / 2.4} L${S},${k}Z`, fill: "#2f5a42" }),
                /* @__PURE__ */ i.jsx("path", { d: `M${-S * 0.6},${k - p / 6} L0,${k - p / 2.4} L${S * 0.6},${k - p / 6}`, fill: "#f6fafc", opacity: 0.9 })
              ] }, m);
            })
          ] }, `p${f}-${x}`)
        );
      }
      for (let x = 0; x < 10; x++) {
        const M = d + a() * 30, p = n + 8 + a() * 50;
        l.push(
          /* @__PURE__ */ i.jsx("g", { transform: gr(M, p), children: /* @__PURE__ */ i.jsx("circle", { className: "snow", style: { animationDelay: `${(-a() * 6).toFixed(2)}s` }, r: 0.9 + a() * 1.3, fill: "#ffffff", stroke: "#c9d6dd", strokeWidth: 0.3 }) }, `s${f}-${x}`)
        );
      }
    }
  }
  const c = Mp(42), u = r.map((f) => {
    const h = f.angle + (c() - 0.5) * 8, d = 30 + c() * 18, y = (c() - 0.5) * 8;
    return /* @__PURE__ */ i.jsx("g", { transform: gr(h, n - 1), children: /* @__PURE__ */ i.jsxs("g", { className: "sway slow", style: { animationDelay: `${(-c() * 5).toFixed(2)}s` }, children: [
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
}, u4 = {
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
function d4() {
  const e = lr.filter((s) => s.origin === "local"), t = lr.filter((s) => s.origin === "import"), n = lr.filter((s) => s.origin === "yearround"), r = n.map((s, a) => {
    const o = a * 360 / n.length + 45, [l, c] = yn(($e.yrIn + $e.yrOut) / 2, o);
    return { item: s, anchor: o, run: [], main: !0, x: l, y: c, r: 13, angle: o };
  });
  return [
    ...Sp(e, [288, 327, 366], 17),
    ...Sp(t, [174, 210, 245], 16),
    ...r
  ];
}
function Ep(e, t, n, r) {
  const { status: s } = Ts(e, t);
  return !n.length || n.includes(t) ? s : Tg(e).some((o) => o !== n && o.includes(t)) ? "off" : r ? s : "off";
}
function Np({ r: e }) {
  const t = e * 0.78, n = -e * 0.78;
  return /* @__PURE__ */ i.jsxs("g", { className: "sale-tag", transform: `translate(${t} ${n})`, children: [
    /* @__PURE__ */ i.jsx("circle", { r: 5.2, fill: "#c8384a", stroke: "url(#rim-gold)", strokeWidth: 1.4 }),
    /* @__PURE__ */ i.jsx("text", { y: 2.4, textAnchor: "middle", fontSize: 6.5, fontWeight: 700, fill: "#fff", children: "%" })
  ] });
}
function f4({ month: e, rot: t, visible: n, focusId: r, onHover: s, onMove: a, onLeave: o, onPick: l, onMonth: c, dark: u }) {
  var S;
  const f = z.useMemo(d4, []), h = u4[u ? "dark" : "light"], d = Ct(), y = Dd(), g = z.useMemo(() => {
    const j = /* @__PURE__ */ new Set();
    if (y.status === "ready")
      for (const [E, R] of y.byItem) R.some((N) => pd(N)) && j.add(E);
    return j;
  }, [y]), x = z.useMemo(
    () => f.filter((j) => j.item.origin === "local").map((j, E) => ({ id: `${j.item.id}-${E}`, angle: j.anchor, fruit: j.item.colors.main, leaf: j.item.colors.leaf ?? "#4a8a3a" })),
    [f]
  ), M = ((S = f.find((j) => j.item.id === r)) == null ? void 0 : S.item) ?? null, p = z.useMemo(() => {
    let j = 0, E = 0;
    for (const R of lr) {
      const N = Ts(R, e).status;
      N !== "peak" && N !== "season" || (R.origin === "import" ? E++ : R.origin === "local" && j++);
    }
    return { local: j, imp: E };
  }, [e]), m = z.useMemo(() => {
    const j = [];
    for (let E = 0; E < 12; E++) {
      const R = Ja(E), N = E * 30, Y = N + 30;
      j.push(
        /* @__PURE__ */ i.jsx("path", { d: kr($e.locIn, $e.locOut, N, Y), fill: h.band[R][0] }, `loc${E}`),
        /* @__PURE__ */ i.jsx("path", { d: kr($e.impIn, $e.impOut, N, Y), fill: h.band[R][1] }, `imp${E}`),
        /* @__PURE__ */ i.jsx("path", { d: kr($e.yrIn, $e.yrOut, N, Y), fill: h.year }, `yr${E}`)
      );
      const [O, B] = yn($e.yrIn, N), [se, ae] = yn($e.monthOut, N);
      j.push(/* @__PURE__ */ i.jsx("line", { x1: O, y1: B, x2: se, y2: ae, stroke: h.divider, strokeOpacity: u ? 0.08 : 0.14, strokeWidth: 1 }, `div${E}`));
    }
    return j;
  }, [h, u]), k = (j) => Ja(j) === "winter";
  return /* @__PURE__ */ i.jsxs("svg", { className: "wheel", viewBox: "-540 -540 1080 1080", role: "img", "aria-label": d.t.wheelLabel(d.months[e]), children: [
    /* @__PURE__ */ i.jsxs("g", { transform: `rotate(${t})`, children: [
      /* @__PURE__ */ i.jsx("circle", { r: $e.monthOut, fill: h.base, filter: "url(#soft-shadow)" }),
      m,
      /* @__PURE__ */ i.jsx("circle", { r: $e.locIn - 1, fill: "none", stroke: "#a8843c", strokeOpacity: 0.35, strokeWidth: 1.2 }),
      /* @__PURE__ */ i.jsx("circle", { r: $e.impIn - 1, fill: "none", stroke: "#a8843c", strokeOpacity: 0.35, strokeWidth: 1.2 }),
      /* @__PURE__ */ i.jsx("circle", { r: $e.locOut + 1, fill: "none", stroke: "#a8843c", strokeOpacity: 0.5, strokeWidth: 1.5 }),
      Array.from({ length: 12 }, (j, E) => {
        const [R, N] = yn(($e.monthIn + $e.monthOut) / 2, E * 30 + 15);
        return /* @__PURE__ */ i.jsxs("g", { className: "month-seg", onClick: () => c(E), children: [
          /* @__PURE__ */ i.jsx(
            "path",
            {
              d: kr($e.monthIn, $e.monthOut, E * 30 + 0.4, E * 30 + 29.6),
              fill: h.month[Ja(E)],
              opacity: E === e ? 1 : 0.7
            }
          ),
          /* @__PURE__ */ i.jsx(
            "text",
            {
              x: R,
              y: N,
              transform: `rotate(${-t} ${R} ${N})`,
              className: `month-label${E === e ? " current" : ""}${k(E) ? " cool" : ""}`,
              textAnchor: "middle",
              dominantBaseline: "central",
              children: d.mon[E].toUpperCase()
            }
          )
        ] }, `m${E}`);
      }),
      /* @__PURE__ */ i.jsx(c4, { soil0: $e.soil0, soil1: $e.soil1, plants: x, dark: u }),
      M && M.sources.map((j, E) => {
        const [R, N] = M.origin === "local" ? [$e.locIn, $e.locOut] : M.origin === "import" ? [$e.impIn, $e.impOut] : [$e.yrIn, $e.yrOut];
        return [
          [j.storage ?? [], 0.12],
          [j.months, 0.22],
          [j.peak ?? [], 0.3]
        ].flatMap(
          ([O, B], se) => zd(O).map(([ae, ne]) => /* @__PURE__ */ i.jsx(
            "path",
            {
              d: kr(R + 2, N - 2, ae * 30 + 1, ae * 30 + ne * 30 - 1),
              fill: M.colors.main,
              opacity: B,
              pointerEvents: "none"
            },
            `arc${E}-${se}-${ae}`
          ))
        );
      })
    ] }),
    /* @__PURE__ */ i.jsx("path", { d: kr($e.yrIn, $e.monthOut, -15, 15), fill: h.wedge, opacity: h.wedgeOpacity, stroke: "#a8843c", strokeOpacity: 0.55, strokeWidth: 1.2, pointerEvents: "none" }),
    /* @__PURE__ */ i.jsx("path", { d: "M0,-394 l-7,-11 l14,0Z", fill: "#a8843c", pointerEvents: "none" }),
    /* @__PURE__ */ i.jsxs("g", { transform: `rotate(${t})`, children: [
      f.map(({ item: j, x: E, y: R, r: N, run: Y, main: O }, B) => {
        if (!n.has(j.id)) return null;
        const se = Ep(j, e, Y, O), ae = j.id === r;
        return /* @__PURE__ */ i.jsxs(
          "g",
          {
            transform: `translate(${E.toFixed(2)} ${R.toFixed(2)}) rotate(${-t})`,
            className: `pin${ae ? " active" : ""}`,
            tabIndex: 0,
            role: "button",
            "aria-label": `${d.item(j).name}: ${d.t.status[se]}`,
            onMouseEnter: (ne) => s(j, ne),
            onMouseMove: a,
            onMouseLeave: o,
            onFocus: () => s(j, null),
            onBlur: o,
            onClick: () => l(j),
            onKeyDown: (ne) => {
              (ne.key === "Enter" || ne.key === " ") && (ne.preventDefault(), l(j));
            },
            children: [
              /* @__PURE__ */ i.jsx("circle", { className: "pin-hit", r: N + 2, fill: "none", pointerEvents: "all" }),
              /* @__PURE__ */ i.jsxs("g", { className: "pin-inner", pointerEvents: "none", children: [
                /* @__PURE__ */ i.jsx(gu, { item: j, r: N, status: se }),
                g.has(j.id) && /* @__PURE__ */ i.jsx(Np, { r: N })
              ] })
            ]
          },
          `${j.id}-${B}`
        );
      }),
      f.filter((j) => j.item.id === r && n.has(j.item.id)).map((j, E) => /* @__PURE__ */ i.jsx("g", { transform: `translate(${j.x.toFixed(2)} ${j.y.toFixed(2)}) rotate(${-t})`, className: "pin-overlay", pointerEvents: "none", children: /* @__PURE__ */ i.jsxs("g", { className: "pin-inner", children: [
        /* @__PURE__ */ i.jsx(gu, { item: j.item, r: j.r, status: Ep(j.item, e, j.run, j.main) }),
        g.has(j.item.id) && /* @__PURE__ */ i.jsx(Np, { r: j.r })
      ] }) }, `focus-${E}`))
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
const Ig = Object.fromEntries(
  hd.filter((e) => e.tracker).map((e) => [e.tracker, { name: e.name, color: e.color ?? "#a8843c" }])
), Ko = (e) => {
  var t;
  return ((t = Ig[e]) == null ? void 0 : t.name) ?? e;
}, yu = (e) => {
  var t;
  return ((t = Ig[e]) == null ? void 0 : t.color) ?? "#a8843c";
};
function zg() {
  const { lang: e } = Ct(), t = new Intl.DateTimeFormat(e === "de" ? "de-DE" : "en-CA", { day: "numeric", month: "short" });
  return (n) => t.format(/* @__PURE__ */ new Date(`${n}T12:00:00`));
}
function h4({ rows: e, per: t }) {
  const n = zg(), r = e.map((x) => ({ r: x, c: Sn(x) })).filter((x) => x.c && x.c.per === t).map((x) => ({ store: x.r.store, t: Date.parse(x.r.observed_on), cents: x.c.cents, day: x.r.observed_on })).sort((x, M) => x.t - M.t);
  if (r.length < 2) return null;
  const s = 320, a = 120, o = { l: 40, r: 10, t: 10, b: 22 }, l = r[0].t, c = Math.max(r[r.length - 1].t, l + 7 * 864e5), u = Math.min(...r.map((x) => x.cents)), f = Math.max(...r.map((x) => x.cents)), h = Math.max(f - u, 20), d = (x) => o.l + (x - l) / (c - l) * (s - o.l - o.r), y = (x) => o.t + (1 - (x - u + h * 0.1) / (h * 1.2)) * (a - o.t - o.b), g = [...new Set(r.map((x) => x.store))];
  return /* @__PURE__ */ i.jsxs("svg", { className: "deal-chart", viewBox: `0 0 ${s} ${a}`, role: "img", "aria-label": "price history", children: [
    /* @__PURE__ */ i.jsx("line", { x1: o.l, x2: s - o.r, y1: a - o.b, y2: a - o.b, className: "axis" }),
    /* @__PURE__ */ i.jsx("text", { x: o.l - 6, y: y(f) + 4, className: "tick", textAnchor: "end", children: fi(f) }),
    f !== u && /* @__PURE__ */ i.jsx("text", { x: o.l - 6, y: y(u) + 4, className: "tick", textAnchor: "end", children: fi(u) }),
    /* @__PURE__ */ i.jsx("text", { x: o.l, y: a - 6, className: "tick", children: n(r[0].day) }),
    /* @__PURE__ */ i.jsx("text", { x: s - o.r, y: a - 6, className: "tick", textAnchor: "end", children: n(r[r.length - 1].day) }),
    g.map((x) => {
      const M = r.filter((p) => p.store === x);
      return /* @__PURE__ */ i.jsxs("g", { children: [
        M.length > 1 && /* @__PURE__ */ i.jsx(
          "polyline",
          {
            points: M.map((p) => `${d(p.t)},${y(p.cents)}`).join(" "),
            fill: "none",
            stroke: yu(x),
            strokeWidth: 1.5,
            strokeOpacity: 0.7
          }
        ),
        M.map((p, m) => /* @__PURE__ */ i.jsx("circle", { cx: d(p.t), cy: y(p.cents), r: 3.2, fill: yu(x), stroke: "var(--paper-2)", strokeWidth: 1, children: /* @__PURE__ */ i.jsx("title", { children: `${Ko(x)} · ${n(p.day)} · ${fi(p.cents)}/${t}` }) }, m))
      ] }, x);
    })
  ] });
}
function p4({ item: e }) {
  var y;
  const t = Dd(), { t: n } = Ct(), r = zg();
  if (t.status === "loading") return /* @__PURE__ */ i.jsx("p", { className: "fine", children: n.deals.loading });
  if (t.status === "error") return /* @__PURE__ */ i.jsx("p", { className: "fine", children: n.deals.error });
  const s = t.byItem.get(e.id) ?? [], a = s.filter((g) => pd(g)), o = /* @__PURE__ */ new Set(), l = a.filter((g) => {
    const x = `${g.store}|${g.name}|${g.price_cents}`;
    return o.has(x) ? !1 : (o.add(x), !0);
  }), c = s.map((g) => {
    var x;
    return (x = Sn(g)) == null ? void 0 : x.per;
  }).filter(Boolean), u = c.filter((g) => g === "lb").length >= c.filter((g) => g === "ea").length ? "lb" : "ea", f = s.filter((g) => {
    var x;
    return ((x = Sn(g)) == null ? void 0 : x.per) === u;
  }), h = f.reduce(
    (g, x) => !g || Sn(x).cents < Sn(g).cents ? x : g,
    null
  ), d = s.reduce((g, x) => x.observed_on < g ? x.observed_on : g, ((y = s[0]) == null ? void 0 : y.observed_on) ?? "");
  return /* @__PURE__ */ i.jsxs("div", { className: "deals", children: [
    l.length === 0 ? /* @__PURE__ */ i.jsx("p", { className: "fine", children: n.deals.none }) : /* @__PURE__ */ i.jsx("ul", { className: "deal-list", children: l.map((g) => /* @__PURE__ */ i.jsxs("li", { children: [
      /* @__PURE__ */ i.jsxs("span", { className: "deal-store", children: [
        /* @__PURE__ */ i.jsx("i", { style: { background: yu(g.store) } }),
        Ko(g.store)
      ] }),
      /* @__PURE__ */ i.jsx("span", { className: "deal-price", children: Xm(g) }),
      /* @__PURE__ */ i.jsxs("span", { className: "deal-line", children: [
        g.name,
        g.valid_to && ` · ${n.deals.until(r(g.valid_to))}`
      ] })
    ] }, `${g.store}|${g.name}|${g.price_cents}`)) }),
    l.some((g) => !Sn(g)) && /* @__PURE__ */ i.jsx("p", { className: "fine", children: n.deals.unitNote }),
    s.length > 0 && /* @__PURE__ */ i.jsxs("div", { className: "deal-history", children: [
      /* @__PURE__ */ i.jsx("h4", { children: n.deals.history }),
      /* @__PURE__ */ i.jsx(h4, { rows: s, per: u }),
      /* @__PURE__ */ i.jsxs("p", { className: "fine", children: [
        n.deals.since(s.length, r(d)),
        h && /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
          " · ",
          n.deals.lowest(`${fi(Sn(h).cents)}/${u}`, Ko(h.store), r(h.observed_on))
        ] })
      ] }),
      f.length < 2 && /* @__PURE__ */ i.jsx("p", { className: "fine", children: n.deals.building })
    ] })
  ] });
}
function m4({ onPick: e, items: t }) {
  const n = Dd(), r = Ct();
  if (n.status !== "ready") return /* @__PURE__ */ i.jsx("p", { className: "fine", children: n.status === "loading" ? r.t.deals.loading : r.t.deals.error });
  const s = t.map((a) => {
    const o = (n.byItem.get(a.id) ?? []).filter((c) => pd(c));
    if (!o.length) return null;
    const l = [...o].sort((c, u) => {
      var f, h;
      return (((f = Sn(c)) == null ? void 0 : f.cents) ?? 1e9) - (((h = Sn(u)) == null ? void 0 : h.cents) ?? 1e9);
    })[0];
    return { p: a, best: l };
  }).filter(Boolean);
  return s.length ? /* @__PURE__ */ i.jsx("div", { className: "chips", children: s.map(({ p: a, best: o }) => /* @__PURE__ */ i.jsxs("button", { className: "chip deal-chip", onClick: () => e(a), children: [
    /* @__PURE__ */ i.jsx(hl, { item: a, size: 26 }),
    r.item(a).name,
    /* @__PURE__ */ i.jsxs("span", { className: "chip-price", children: [
      Xm(o),
      " · ",
      Ko(o.store)
    ] })
  ] }, a.id)) }) : /* @__PURE__ */ i.jsx("p", { className: "fine", children: r.t.deals.noneThisWeek });
}
const Rg = {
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
}, Tp = {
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
}, g4 = {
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
}, y4 = ["vitC", "vitA", "vitK", "folate", "vitB6", "potassium", "magnesium", "iron", "calcium"], _g = (e, t) => t == null || !Tp[e] ? null : t / Tp[e] * 100;
function ni(e, t) {
  const n = e >= 100 ? 0 : e >= 10 || e >= 1 ? 1 : 2;
  return e.toLocaleString(t === "de" ? "de-DE" : "en-CA", { maximumFractionDigits: n });
}
function x4({ item: e }) {
  const { t, lang: n } = Ct(), r = Rg[e.id];
  if (!r) return /* @__PURE__ */ i.jsx("p", { className: "fine", children: t.nutrition.none });
  const s = r.per100g, a = ["carbs", "sugars", "fibre", "protein", "fat"], o = y4.map((l) => ({ k: l, pct: _g(l, s[l]) })).filter((l) => l.pct != null && l.pct >= 1).sort((l, c) => c.pct - l.pct).slice(0, 5);
  return /* @__PURE__ */ i.jsxs("div", { className: "nutrition", children: [
    /* @__PURE__ */ i.jsxs("div", { className: "nut-head", children: [
      /* @__PURE__ */ i.jsx("span", { className: "nut-kcal", children: s.kcal != null ? ni(s.kcal, n) : "–" }),
      /* @__PURE__ */ i.jsx("span", { className: "nut-kcal-unit", children: "kcal" }),
      /* @__PURE__ */ i.jsx("span", { className: "nut-per", children: t.nutrition.per100 })
    ] }),
    /* @__PURE__ */ i.jsx("dl", { className: "nut-macros", children: a.map((l) => /* @__PURE__ */ i.jsxs("div", { className: l === "sugars" ? "sub" : "", children: [
      /* @__PURE__ */ i.jsx("dt", { children: t.nutrition.names[l] }),
      /* @__PURE__ */ i.jsx("dd", { children: s[l] != null ? `${ni(s[l], n)} g` : "–" })
    ] }, l)) }),
    o.length > 0 && /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
      /* @__PURE__ */ i.jsx("h4", { children: t.nutrition.micros }),
      /* @__PURE__ */ i.jsx("ul", { className: "nut-micros", children: o.map(({ k: l, pct: c }) => /* @__PURE__ */ i.jsxs("li", { children: [
        /* @__PURE__ */ i.jsx("span", { className: "nut-name", children: t.nutrition.names[l] }),
        /* @__PURE__ */ i.jsx("span", { className: "nut-bar", "aria-hidden": !0, children: /* @__PURE__ */ i.jsx("i", { style: { width: `${Math.min(100, c)}%` } }) }),
        /* @__PURE__ */ i.jsxs("span", { className: "nut-pct", children: [
          ni(c, n),
          " %",
          /* @__PURE__ */ i.jsxs("small", { children: [
            " · ",
            ni(s[l], n),
            " ",
            g4[l]
          ] })
        ] })
      ] }, l)) })
    ] }),
    r.standIn && /* @__PURE__ */ i.jsx("p", { className: "note", children: t.nutrition.standIn(r.usda) }),
    /* @__PURE__ */ i.jsx("p", { className: "fine", children: t.nutrition.source(r.usda, r.fdcId) })
  ] });
}
function k4({ items: e, onPick: t }) {
  const n = Ct(), s = ["vitC", "fibre", "potassium"].map((a) => {
    const o = e.map((l) => {
      var c;
      return { p: l, pct: _g(a, (c = Rg[l.id]) == null ? void 0 : c.per100g[a]) };
    }).filter((l) => l.pct != null && l.pct > 0).sort((l, c) => c.pct - l.pct).slice(0, 3);
    return { k: a, top: o };
  }).filter((a) => a.top.length);
  return s.length ? /* @__PURE__ */ i.jsxs("div", { className: "nut-stars", children: [
    s.map(({ k: a, top: o }) => /* @__PURE__ */ i.jsxs("div", { className: "nut-star-row", children: [
      /* @__PURE__ */ i.jsx("span", { className: "nut-star-label", children: n.t.nutrition.names[a] }),
      /* @__PURE__ */ i.jsx("div", { className: "chips", children: o.map(({ p: l, pct: c }) => /* @__PURE__ */ i.jsxs("button", { className: "chip", onClick: () => t(l), children: [
        /* @__PURE__ */ i.jsx(hl, { item: l, size: 22 }),
        n.item(l).name,
        /* @__PURE__ */ i.jsxs("span", { className: "chip-price", children: [
          ni(c, n.lang),
          " %"
        ] })
      ] }, l.id)) })
    ] }, a)),
    /* @__PURE__ */ i.jsx("p", { className: "fine", children: n.t.nutrition.starsNote })
  ] }) : null;
}
const w4 = {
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
}, Je = (e, t, n, r) => ({
  rating: e >= 150 ? "low" : "limited",
  upTo: e,
  types: t,
  src: n,
  note: r
}), at = (e, t) => ({ rating: "high", types: e, src: "monash-list", note: t }), Gs = { rating: "low", src: "monash-list" }, oc = (e, t) => ({ rating: "limited", at: e, src: "monash-fibre", note: t }), fe = (e, t) => ({ rating: "untested", note: e, src: t }), v4 = {
  // ── Ontario ──
  maple: Gs,
  ramps: fe({ en: "Not tested. Ramps are alliums, like garlic and onion, which are high in fructans.", de: "Nicht getestet. Bärlauch-Verwandte sind Lauchgewächse wie Knoblauch und Zwiebel, und die sind reich an Fruktanen." }),
  rhubarb: Je(500, void 0, "ge-fruit"),
  fiddleheads: fe(),
  asparagus: at(void 0),
  strawberries: Je(74, ["fructose"], "ge-fruit"),
  peas: at(void 0, { en: "Monash lists green peas as high.", de: "Monash führt grüne Erbsen als FODMAP-reich." }),
  lettuce: Gs,
  cherries: at(["fructose", "sorbitol"]),
  raspberries: Je(74, ["fructose"], "ge-fruit"),
  blueberries: Je(500, void 0, "ge-fruit"),
  corn: oc(38, { en: "Half a cob (38 g, fresh) tested low.", de: "Ein halber Kolben (38 g, frisch) wurde als arm getestet." }),
  zucchini: { rating: "limited", upTo: 65, src: "ge-apples" },
  tomatoes: fe({ en: "Published figures disagree, so none is shown here.", de: "Die veröffentlichten Werte widersprechen sich, daher steht hier keiner." }),
  peaches: at(["sorbitol"]),
  plums: at(["sorbitol"]),
  pears: at(["fructose"]),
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
  grapes: fe({
    en: "Concord grapes have not been tested. Seedless table grapes are low FODMAP only up to about 14 g (fructose).",
    de: "Concord-Trauben wurden nicht getestet. Kernlose Tafeltrauben sind nur bis etwa 14 g FODMAP-arm (Fruktose)."
  }, "ge-fruit"),
  garlic: at(["fructans"]),
  broccoli: {
    rating: "low",
    upTo: 207,
    types: ["fructose"],
    src: "ge-broccoli",
    note: { en: "Florets. The stalks are low only up to 42 g.", de: "Röschen. Die Stiele sind nur bis 42 g FODMAP-arm." }
  },
  cauliflower: fe(),
  kale: Je(221, ["gos"], "ge-kale", { en: "Monash has tested Tuscan kale (cavolo nero) only.", de: "Monash hat nur Schwarzkohl (Cavolo nero) getestet." }),
  carrots: Je(500, void 0, "ge-carrots"),
  beets: fe(),
  potatoes: Je(500, void 0, "ge-potatoes", { en: "White and purple, unpeeled.", de: "Weiße und violette, ungeschält." }),
  onions: at(["fructans"]),
  leeks: at(["fructans"]),
  sweetpotato: Je(149, ["fructans"], "ge-potatoes", { en: "Orange and purple sweet potatoes; white ones up to 139 g.", de: "Orange und violette Süßkartoffeln; weiße bis 139 g." }),
  pumpkin: fe(),
  squash: fe(),
  brussels: fe(),
  cranberries: fe(),
  cabbage: Je(193, ["fructans"], "ge-cabbage", { en: "Common cabbage; 75 g is a typical low FODMAP serve.", de: "Weißkohl; 75 g sind eine übliche FODMAP-arme Portion." }),
  parsnips: oc(75, { en: "One medium parsnip (75 g) tested low.", de: "Eine mittlere Pastinake (75 g) wurde als arm getestet." }),
  mushrooms: at(["mannitol"], { en: "Common mushrooms.", de: "Gewöhnliche Champignons." }),
  cucumbers: Gs,
  peppers: at(void 0, { en: "Monash lists red bell peppers as high and green ones as low.", de: "Monash führt rote Paprika als FODMAP-reich, grüne als arm." }),
  vinetomatoes: fe({ en: "Published figures disagree, so none is shown here.", de: "Die veröffentlichten Werte widersprechen sich, daher steht hier keiner." }),
  beans: Je(119, ["sorbitol"], "ge-greenbeans"),
  radishes: fe(),
  spinach: oc(75, { en: "Baby spinach, 1½ cups (75 g), tested low.", de: "Babyspinat, 1½ Tassen (75 g), wurde als arm getestet." }),
  eggplant: Gs,
  celery: Je(74, ["mannitol"], "ge-celery", { en: "Stalks. The leaves are low up to 243 g.", de: "Stangen. Die Blätter sind bis 243 g arm." }),
  watermelon: { rating: "high", upTo: 23, types: ["fructose"], src: "ge-fruit", note: { en: "Low FODMAP only up to 23 g.", de: "Nur bis 23 g FODMAP-arm." } },
  cantaloupe: Je(149, ["fructans"], "ge-fruit"),
  nectarines: at(void 0),
  haskap: fe(),
  currants: fe(),
  gooseberries: fe(),
  scapes: fe({ en: "Not tested. Garlic itself is high in fructans.", de: "Nicht getestet. Knoblauch selbst ist reich an Fruktanen." }),
  rutabaga: fe(),
  bokchoy: Gs,
  rapini: fe(),
  daikon: fe(),
  pawpaw: fe({ en: "Not tested. (Not the same fruit as papaya, which is low.)", de: "Nicht getestet. (Nicht dieselbe Frucht wie Papaya, die arm ist.)" }),
  groundcherries: fe(),
  morels: fe(),
  chanterelles: fe(),
  // ── imports ──
  figs: at(["fructose"]),
  persimmons: Je(64, ["fructans"], "ge-fruit"),
  pomegranates: Je(52, ["fructans"], "ge-fruit"),
  chestnuts: fe(),
  asianpears: at(["fructose", "sorbitol"]),
  clementines: fe({
    en: "Monash removed its clementine entry. Mandarins are low up to 96 g (fructose above).",
    de: "Monash hat den Eintrag für Clementinen entfernt. Mandarinen sind bis 96 g arm (darüber Fruktose)."
  }, "ge-fruit"),
  pomelo: fe({ en: "Not tested. Grapefruit is low up to 120 g.", de: "Nicht getestet. Grapefruit ist bis 120 g arm." }, "ge-fruit"),
  radicchio: fe(),
  fennel: fe(),
  chileancherries: at(["fructose", "sorbitol"]),
  kiwi: { rating: "low", upTo: 275, types: ["fructans"], src: "ge-fruit", note: { en: "Green kiwi up to 275 g; gold up to 178 g.", de: "Grüne Kiwi bis 275 g, gelbe bis 178 g." } },
  meyer: fe({ en: "Not tested as a fruit. Lemon juice is low up to 177 g.", de: "Als Frucht nicht getestet. Zitronensaft ist bis 177 g arm." }, "ge-fruit"),
  caracara: Je(151, ["fructose"], "ge-fruit", { en: "Cara Cara is a navel orange; navel oranges are low up to 151 g.", de: "Cara Cara ist eine Navelorange; Navelorangen sind bis 151 g arm." }),
  bloodoranges: fe({ en: "Not tested. Navel oranges are low up to 151 g.", de: "Nicht getestet. Navelorangen sind bis 151 g arm." }, "ge-fruit"),
  sumo: fe({ en: "Not tested. Mandarins are low up to 96 g.", de: "Nicht getestet. Mandarinen sind bis 96 g arm." }, "ge-fruit"),
  artichokes: at(["fructans"]),
  ataulfo: { rating: "high", upTo: 8, types: ["fructose"], src: "ge-fruit", note: { en: "Mango is low FODMAP only up to 8 g.", de: "Mango ist nur bis 8 g FODMAP-arm." } },
  alphonso: { rating: "high", upTo: 8, types: ["fructose"], src: "ge-fruit", note: { en: "Mango is low FODMAP only up to 8 g.", de: "Mango ist nur bis 8 g FODMAP-arm." } },
  fava: fe(),
  lychee: fe(),
  apricots: fe(),
  quince: fe(),
  pricklypear: { rating: "low", at: 166, src: "ge-fruit" },
  jujube: fe(),
  cherimoya: fe(),
  koreanmelon: fe(),
  greenalmonds: fe(),
  durian: Je(500, void 0, "ge-fruit"),
  mangosteen: Je(102, ["fructans"], "ge-fruit"),
  rambutan: fe({ en: "Published sources disagree, so none is shown here.", de: "Die veröffentlichten Quellen widersprechen sich, daher steht hier keine." }),
  longan: fe(),
  dates: fe({ en: "Fresh dates have not been tested. Dried pitted dates are low up to 45 g.", de: "Frische Datteln wurden nicht getestet. Getrocknete, entsteinte sind bis 45 g arm." }, "ge-fruit")
};
function $4({ item: e }) {
  var c;
  const { lang: t, t: n } = Ct(), r = v4[e.id], s = n.fodmap;
  if (!r) return /* @__PURE__ */ i.jsx("p", { className: "fine", children: s.untested });
  const a = (c = r.types) == null ? void 0 : c.map((u) => s.types[u]).join(", "), o = r.src ? w4[r.src] : null, l = (u) => {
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
function j4({ source: e, month: t }) {
  const { t: n, months: r } = Ct();
  return /* @__PURE__ */ i.jsx("div", { className: "strip", "aria-hidden": !0, children: r.map((s, a) => {
    const o = og(e, a);
    return /* @__PURE__ */ i.jsx("div", { className: `cell ${o}${a === t ? " now" : ""}`, title: `${s}: ${n.status[o]}`, children: s[0] }, s);
  }) });
}
const b4 = /* @__PURE__ */ new Set(["maple", "ramps", "fiddleheads", "pawpaw", "groundcherries", "morels", "chanterelles"]);
function S4(e) {
  return e.origin === "import" ? "import" : b4.has(e.id) ? "local" : "foodland";
}
function Ap(e) {
  return e.name.replace(/\s*\(.*\)/, "").toLowerCase();
}
function M4({ base: e, month: t, pinned: n, onClose: r }) {
  const s = Ct(), { t: a, mon: o, months: l } = s, c = s.item(e), { status: u, source: f } = Ts(c, t), h = u === "off" || u === "storage" ? Pv(c, t) : null, d = yx(c.where);
  return /* @__PURE__ */ i.jsxs("div", { className: "detail", children: [
    /* @__PURE__ */ i.jsxs("div", { className: "detail-head", children: [
      /* @__PURE__ */ i.jsx(hl, { item: c, size: 76 }),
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
          /* @__PURE__ */ i.jsx(j4, { source: y, month: t }),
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
      /* @__PURE__ */ i.jsx("p", { className: "fine", children: a.seasonSource[S4(c)] })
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
      /* @__PURE__ */ i.jsx(x4, { item: e })
    ] }),
    /* @__PURE__ */ i.jsxs("section", { children: [
      /* @__PURE__ */ i.jsx("h3", { children: a.fodmap.title }),
      /* @__PURE__ */ i.jsx($4, { item: e })
    ] }),
    /* @__PURE__ */ i.jsxs("section", { children: [
      /* @__PURE__ */ i.jsx("h3", { children: a.deals.title }),
      /* @__PURE__ */ i.jsx(p4, { item: e })
    ] }),
    /* @__PURE__ */ i.jsxs("section", { children: [
      /* @__PURE__ */ i.jsx("h3", { children: a.whereToLook }),
      c.where.includes("southasian") && /* @__PURE__ */ i.jsx("p", { className: "note", children: a.southAsianNote }),
      /* @__PURE__ */ i.jsxs("div", { className: "area favorites", children: [
        /* @__PURE__ */ i.jsxs("div", { className: "area-head", children: [
          /* @__PURE__ */ i.jsx("strong", { children: a.yourStores }),
          /* @__PURE__ */ i.jsx("a", { href: rh(Ap(e), "M4P"), target: "_blank", rel: "noreferrer", children: a.flyerDeals })
        ] }),
        /* @__PURE__ */ i.jsx("ul", { className: "stores", children: hd.map((y) => /* @__PURE__ */ i.jsx(Fp, { raw: y }, y.id)) })
      ] }),
      /* @__PURE__ */ i.jsxs("details", { className: "more-stores", children: [
        /* @__PURE__ */ i.jsx("summary", { children: a.moreStores }),
        mx.map(({ area: y, postal: g }) => {
          const x = d.filter((M) => M.area === y);
          return x.length === 0 ? null : /* @__PURE__ */ i.jsxs("div", { className: "area", children: [
            /* @__PURE__ */ i.jsxs("div", { className: "area-head", children: [
              /* @__PURE__ */ i.jsx("strong", { children: y }),
              /* @__PURE__ */ i.jsx("a", { href: rh(Ap(e), g), target: "_blank", rel: "noreferrer", children: a.flyerDeals })
            ] }),
            /* @__PURE__ */ i.jsx("ul", { className: "stores", children: x.map((M) => /* @__PURE__ */ i.jsx(Fp, { raw: M }, M.id)) })
          ] }, y);
        })
      ] })
    ] })
  ] });
}
function Fp({ raw: e }) {
  const t = Ct(), { t: n } = t, r = t.store(e);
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
      /* @__PURE__ */ i.jsx("a", { href: gx(e), target: "_blank", rel: "noreferrer", children: n.map }),
      r.url && /* @__PURE__ */ i.jsx("a", { href: r.url, target: "_blank", rel: "noreferrer", children: r.urlKind === "site" ? n.website : n.flyer })
    ] })
  ] });
}
function Zs({ items: e, onPick: t }) {
  const n = Ct();
  return e.length ? /* @__PURE__ */ i.jsx("div", { className: "chips", children: e.map((r) => /* @__PURE__ */ i.jsxs("button", { className: "chip", onClick: () => t(r), children: [
    /* @__PURE__ */ i.jsx(hl, { item: r, size: 26 }),
    n.item(r).name
  ] }, r.id)) }) : /* @__PURE__ */ i.jsx("p", { className: "fine", children: n.t.nothing });
}
function C4({ month: e, visible: t, onPick: n }) {
  const { t: r, months: s } = Ct(), a = lr.filter((g) => t.has(g.id)), o = (g) => a.filter(g), l = (g, x = e) => Ts(g, x).status, c = (e + 1) % 12, u = o((g) => g.origin === "local" && l(g) === "peak"), f = o((g) => g.origin === "local" && l(g) === "season"), h = o((g) => g.origin === "import" && (l(g) === "peak" || l(g) === "season")), d = o((g) => g.origin === "local" && l(g) === "storage"), y = o((g) => g.origin !== "yearround" && (l(g) === "off" || l(g) === "storage") && ["peak", "season"].includes(l(g, c)));
  return /* @__PURE__ */ i.jsxs("div", { className: "overview", children: [
    /* @__PURE__ */ i.jsx("div", { className: "eyebrow", children: r.whatToBuy }),
    /* @__PURE__ */ i.jsx("h2", { children: s[e] }),
    /* @__PURE__ */ i.jsx("p", { className: "blurb", children: r.intro }),
    /* @__PURE__ */ i.jsxs("section", { children: [
      /* @__PURE__ */ i.jsx("h3", { children: r.deals.overview }),
      /* @__PURE__ */ i.jsx(m4, { items: a, onPick: n })
    ] }),
    /* @__PURE__ */ i.jsxs("section", { children: [
      /* @__PURE__ */ i.jsx("h3", { children: r.peakLocal }),
      /* @__PURE__ */ i.jsx(Zs, { items: u, onPick: n })
    ] }),
    /* @__PURE__ */ i.jsxs("section", { children: [
      /* @__PURE__ */ i.jsx("h3", { children: r.alsoLocal }),
      /* @__PURE__ */ i.jsx(Zs, { items: f, onPick: n })
    ] }),
    /* @__PURE__ */ i.jsxs("section", { children: [
      /* @__PURE__ */ i.jsx("h3", { children: r.importsPrime }),
      /* @__PURE__ */ i.jsx(Zs, { items: h, onPick: n })
    ] }),
    /* @__PURE__ */ i.jsxs("section", { children: [
      /* @__PURE__ */ i.jsx("h3", { children: r.fromStorage }),
      /* @__PURE__ */ i.jsx(Zs, { items: d, onPick: n })
    ] }),
    /* @__PURE__ */ i.jsxs("section", { children: [
      /* @__PURE__ */ i.jsx("h3", { children: r.nutrition.stars }),
      /* @__PURE__ */ i.jsx(k4, { items: [...u, ...f, ...h], onPick: n })
    ] }),
    /* @__PURE__ */ i.jsxs("section", { children: [
      /* @__PURE__ */ i.jsx("h3", { children: r.arriving(s[c]) }),
      /* @__PURE__ */ i.jsx(Zs, { items: y, onPick: n })
    ] })
  ] });
}
function L4({ item: e, pinned: t, month: n, visible: r, onPick: s, onClose: a }) {
  return /* @__PURE__ */ i.jsx("aside", { className: `sidebar${e ? " has-item" : ""}${e && t ? " is-pinned" : ""}`, children: e ? /* @__PURE__ */ i.jsx(M4, { base: e, month: n, pinned: t, onClose: a }, e.id) : /* @__PURE__ */ i.jsx(C4, { month: n, visible: r, onPick: s }) });
}
const Pd = [
  { id: "toronto", name: { de: "Toronto", en: "Toronto" }, tz: "America/Toronto", lat: 43.65, lon: -79.38 },
  { id: "seoul", name: { de: "Seoul", en: "Seoul" }, tz: "Asia/Seoul", lat: 37.57, lon: 126.98 },
  { id: "milan", name: { de: "Mailand", en: "Milan" }, tz: "Europe/Rome", lat: 45.46, lon: 9.19 }
], E4 = 15 * 60 * 1e3, Dg = Pd.map((e) => e.lat).join(","), Pg = Pd.map((e) => e.lon).join(","), N4 = `https://api.open-meteo.com/v1/forecast?latitude=${Dg}&longitude=${Pg}&current=temperature_2m,apparent_temperature,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min,uv_index_max&forecast_days=1&timezone=auto`, T4 = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${Dg}&longitude=${Pg}&current=us_aqi,uv_index&timezone=auto`;
async function A4() {
  const [e, t] = await Promise.all([
    fetch(N4).then((s) => s.ok ? s.json() : Promise.reject(s.status)),
    // air quality is a nice-to-have; weather still shows if it fails
    fetch(T4).then((s) => s.ok ? s.json() : null).catch(() => null)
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
function F4(e) {
  return e === 0 || e === 1 ? "clear" : e === 2 ? "partly" : e === 3 ? "cloudy" : e === 45 || e === 48 ? "fog" : e >= 51 && e <= 57 ? "drizzle" : e >= 61 && e <= 67 || e >= 80 && e <= 82 ? "rain" : e >= 71 && e <= 77 || e === 85 || e === 86 ? "snow" : e >= 95 ? "storm" : "cloudy";
}
const I4 = {
  de: { clear: "Klar", partly: "Teils bewölkt", cloudy: "Bewölkt", fog: "Nebel", drizzle: "Nieselregen", rain: "Regen", snow: "Schnee", storm: "Gewitter" },
  en: { clear: "Clear", partly: "Partly cloudy", cloudy: "Cloudy", fog: "Fog", drizzle: "Drizzle", rain: "Rain", snow: "Snow", storm: "Thunderstorm" }
};
function z4(e, t) {
  const n = t === "de";
  return e <= 50 ? { label: n ? "Gut" : "Good", color: "#4f9a3a" } : e <= 100 ? { label: n ? "Mäßig" : "Moderate", color: "#d9a62a" } : e <= 150 ? { label: n ? "Ungesund für Empfindliche" : "Unhealthy for sensitive groups", color: "#e0762a" } : e <= 200 ? { label: n ? "Ungesund" : "Unhealthy", color: "#c8382e" } : e <= 300 ? { label: n ? "Sehr ungesund" : "Very unhealthy", color: "#7a3a8a" } : { label: n ? "Gefährlich" : "Hazardous", color: "#6a1a2a" };
}
function R4(e, t) {
  const n = t === "de";
  return e < 3 ? { label: n ? "Niedrig" : "Low", color: "#4f9a3a" } : e < 6 ? { label: n ? "Mäßig" : "Moderate", color: "#d9a62a" } : e < 8 ? { label: n ? "Hoch" : "High", color: "#e0762a" } : e < 11 ? { label: n ? "Sehr hoch" : "Very high", color: "#c8382e" } : { label: n ? "Extrem" : "Extreme", color: "#7a3a8a" };
}
function _4({ sky: e, day: t }) {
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
function D4(e = 15e3) {
  const [t, n] = z.useState(() => /* @__PURE__ */ new Date());
  return z.useEffect(() => {
    const r = setInterval(() => n(/* @__PURE__ */ new Date()), e);
    return () => clearInterval(r);
  }, [e]), t;
}
function P4() {
  const [e, t] = z.useState(null), [n, r] = z.useState(!1);
  return z.useEffect(() => {
    let s = !0;
    const a = () => A4().then((l) => {
      s && (t(l), r(!1));
    }).catch(() => s && r(!0));
    a();
    const o = setInterval(a, E4);
    return () => {
      s = !1, clearInterval(o);
    };
  }, []), { data: e, failed: n };
}
const O4 = { toronto: "tl", seoul: "tr", milan: "br" }, B4 = 600;
function W4() {
  const { lang: e, t } = Ct(), n = D4(), { data: r, failed: s } = P4(), [a, o] = z.useState(null), [l, c] = z.useState(null);
  z.useEffect(() => {
    const d = l == null ? void 0 : l.parentElement, y = d == null ? void 0 : d.querySelector("svg.wheel");
    if (!d || !y) return;
    const g = () => {
      const M = y.getBoundingClientRect(), p = d.getBoundingClientRect(), m = Math.min(M.width, M.height);
      o({ left: M.left - p.left + (M.width - m) / 2, top: M.top - p.top + (M.height - m) / 2, size: m });
    };
    g();
    const x = new ResizeObserver(g);
    return x.observe(d), x.observe(y), () => x.disconnect();
  }, [l]);
  const u = e === "de" ? "de-DE" : "en-CA", f = !!a && a.size >= B4, h = (d, y) => {
    const g = new Intl.DateTimeFormat(u, { hour: "2-digit", minute: "2-digit", timeZone: d.tz }).format(n), x = r == null ? void 0 : r[y], M = x ? F4(x.code) : null, p = (x == null ? void 0 : x.aqi) != null ? z4(x.aqi, e) : null, m = x ? R4(Math.round(Math.max(x.uv ?? 0, x.uvMax)), e) : null, k = x ? `${d.name[e]} · ${t.world.feels} ${Math.round(x.feels)}° · ↑${Math.round(x.hi)}° ↓${Math.round(x.lo)}°` + (x.aqi != null && p ? ` · AQI ${Math.round(x.aqi)} (${p.label})` : "") + (m ? ` · UV ${x.uv != null ? Math.round(x.uv) : "–"}, ${t.world.uvMax} ${Math.round(x.uvMax)} (${m.label})` : "") : d.name[e];
    return /* @__PURE__ */ i.jsxs("div", { className: `wx-city${f ? ` wx-${O4[d.id]}` : ""}`, title: k, children: [
      /* @__PURE__ */ i.jsxs("div", { className: "wx-head", children: [
        /* @__PURE__ */ i.jsx("span", { className: "wx-name", children: d.name[e] }),
        /* @__PURE__ */ i.jsx("span", { className: "wx-time", children: g })
      ] }),
      x && M ? /* @__PURE__ */ i.jsxs(i.Fragment, { children: [
        /* @__PURE__ */ i.jsxs("div", { className: "wx-now", children: [
          /* @__PURE__ */ i.jsx(_4, { sky: M, day: x.isDay }),
          /* @__PURE__ */ i.jsxs("span", { className: "wx-temp", children: [
            Math.round(x.temp),
            "°"
          ] }),
          /* @__PURE__ */ i.jsx("span", { className: "wx-sky", children: I4[e][M] })
        ] }),
        /* @__PURE__ */ i.jsxs("div", { className: "wx-air", children: [
          p && x.aqi != null && /* @__PURE__ */ i.jsxs("span", { children: [
            /* @__PURE__ */ i.jsx("i", { style: { background: p.color } }),
            "AQI ",
            Math.round(x.aqi)
          ] }),
          m && /* @__PURE__ */ i.jsxs("span", { children: [
            /* @__PURE__ */ i.jsx("i", { style: { background: m.color } }),
            "UV ",
            x.uv != null ? Math.round(x.uv) : "–"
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
      children: Pd.map(h)
    }
  );
}
const Fr = 43.65, Ir = -79.38, K4 = 30, H4 = 15 * 60 * 1e3, U4 = `https://api.open-meteo.com/v1/forecast?latitude=${Fr}&longitude=${Ir}&current=weather_code,cloud_cover,rain,showers,snowfall,wind_speed_10m,wind_direction_10m&timezone=auto`, Ip = 446, ue = 540, Ma = 493;
async function G4() {
  const e = await fetch(U4);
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
const ke = (e) => [parseInt(e.slice(1, 3), 16), parseInt(e.slice(3, 5), 16), parseInt(e.slice(5, 7), 16)], ot = (e, t, n) => [e[0] + (t[0] - e[0]) * n, e[1] + (t[1] - e[1]) * n, e[2] + (t[2] - e[2]) * n], pn = (e, t = 1) => `rgba(${e[0] | 0},${e[1] | 0},${e[2] | 0},${t})`, kt = (e, t = 0, n = 1) => Math.max(t, Math.min(n, e)), Kn = [
  [-18, ke("#070d22"), ke("#121d3a")],
  [-10, ke("#121c40"), ke("#3a3560")],
  [-4, ke("#2c3a72"), ke("#c07068")],
  [1, ke("#48609c"), ke("#f0a46c")],
  [8, ke("#5a88c6"), ke("#f3cf9a")],
  [20, ke("#4f8ed6"), ke("#bcdaf0")],
  [60, ke("#3f84d4"), ke("#b0d4f0")]
];
function Z4(e) {
  if (e <= Kn[0][0]) return [Kn[0][1], Kn[0][2]];
  for (let n = 1; n < Kn.length; n++) {
    const [r, s, a] = Kn[n], [o, l, c] = Kn[n - 1];
    if (e <= r) {
      const u = (e - o) / (r - o);
      return [ot(l, s, u), ot(c, a, u)];
    }
  }
  const t = Kn[Kn.length - 1];
  return [t[1], t[2]];
}
function V4(e) {
  return e <= 3 ? e <= 1 ? "clear" : "cloudy" : e === 45 || e === 48 ? "fog" : e >= 51 && e <= 57 ? "drizzle" : e >= 61 && e <= 67 || e >= 80 && e <= 82 ? "rain" : e >= 71 && e <= 77 || e === 85 || e === 86 ? "snow" : e >= 95 ? "storm" : "cloudy";
}
function xu(e) {
  let t = e >>> 0;
  return () => {
    t = t + 1831565813 >>> 0;
    let n = t;
    return n = Math.imul(n ^ n >>> 15, n | 1), n ^= n + Math.imul(n ^ n >>> 7, n | 61), ((n ^ n >>> 14) >>> 0) / 4294967296;
  };
}
function zp(e, t) {
  const n = e * Math.PI / 180, r = t * Math.PI / 180;
  return Math.atan2(Math.sin(n), Math.sin(r) * Math.cos(n));
}
const Q4 = (e) => kt(0.22 + (e + 4) / 5 * 0.78, 0.22, 1);
function Y4(e, t) {
  const n = xu(t);
  return Array.from({ length: e }, (r, s) => {
    const a = 0.8 + n() * 0.7, o = Array.from({ length: 5 + Math.floor(n() * 4) }, (l, c) => ({
      dx: (c - 3) * 22 * a + (n() - 0.5) * 14,
      dy: -Math.abs((n() - 0.3) * 18 * a),
      r: (18 + n() * 16) * a
    }));
    return { x: -ue + (s + n() * 0.7) / Math.max(1, e) * ue * 2, y: -ue + 40 + n() * (ue * 1.4), s: a, puffs: o };
  });
}
const Od = "#a8843c", J4 = "#e8c878";
function q4(e, t) {
  e.fillStyle = "rgba(20,12,0,0.28)", e.beginPath(), e.ellipse(3, 6, t, t * 0.96, 0, 0, Math.PI * 2), e.fill();
}
function Og(e, t) {
  e.fillStyle = "rgba(255,255,255,0.55)", e.beginPath(), e.ellipse(-t * 0.38, -t * 0.42, t * 0.32, t * 0.16, -0.6, 0, Math.PI * 2), e.fill(), e.fillStyle = "rgba(255,255,255,0.5)", e.beginPath(), e.arc(-t * 0.05, -t * 0.62, t * 0.07, 0, Math.PI * 2), e.fill();
}
function X4(e, t) {
  e.lineWidth = 3.4, e.strokeStyle = Od, e.beginPath(), e.arc(0, 0, t, 0, Math.PI * 2), e.stroke(), e.lineWidth = 1.2, e.strokeStyle = J4, e.beginPath(), e.arc(0, 0, t - 0.6, Math.PI * 1.05, Math.PI * 1.65), e.stroke();
}
function e6(e, t, n, r, s, a, o) {
  e.save(), e.translate(t, n), e.globalAlpha = a, e.save(), e.rotate(o);
  for (let c = 0; c < 16; c++) {
    const u = c % 2 === 0, f = c / 16 * Math.PI * 2, h = r + (u ? 22 : 12), d = u ? 0.16 : 0.12;
    e.beginPath(), e.moveTo(Math.cos(f - d) * (r + 3), Math.sin(f - d) * (r + 3)), e.lineTo(Math.cos(f) * h, Math.sin(f) * h), e.lineTo(Math.cos(f + d) * (r + 3), Math.sin(f + d) * (r + 3)), e.closePath(), e.fillStyle = pn(ot(ke("#f6c14a"), ke("#f08a3c"), s * 0.8)), e.fill(), e.lineWidth = 1.6, e.strokeStyle = Od, e.stroke();
  }
  e.restore(), q4(e, r);
  const l = e.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r);
  l.addColorStop(0, pn(ot(ke("#fff2b8"), ke("#ffd08a"), s))), l.addColorStop(0.6, pn(ot(ke("#f8c548"), ke("#f59a40"), s))), l.addColorStop(1, pn(ot(ke("#e8a020"), ke("#d8642a"), s))), e.fillStyle = l, e.beginPath(), e.arc(0, 0, r, 0, Math.PI * 2), e.fill(), Og(e, r), X4(e, r), e.restore();
}
const t6 = [
  [0.32, -0.28, 0.17],
  [-0.12, 0.34, 0.13],
  [0.42, 0.3, 0.09],
  [-0.38, -0.05, 0.1],
  [0.05, -0.02, 0.07]
];
function n6(e, t, n, r, s, a, o, l) {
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
    for (const [h, d, y] of t6)
      e.fillStyle = "rgba(176,156,104,0.35)", e.beginPath(), e.arc(h * r, d * r, y * r, 0, Math.PI * 2), e.fill();
    Og(e, r), e.restore(), u(), e.lineJoin = "round", e.lineWidth = 3, e.strokeStyle = Od, e.stroke();
  }
  e.restore();
}
const Rp = NaN, r6 = Date.now(), fs = () => new Date(Number.isNaN(Rp) ? Date.now() : Rp + (Date.now() - r6));
function s6() {
  const [e, t] = z.useState(() => Di(fs(), Fr, Ir));
  return z.useEffect(() => {
    const n = setInterval(() => t(Di(fs(), Fr, Ir)), 6e5);
    return () => clearInterval(n);
  }, []), e;
}
function i6() {
  const e = z.useRef(null), t = z.useRef(null);
  return z.useEffect(() => {
    let n = !0;
    const r = () => G4().then((a) => n && (t.current = a)).catch(() => {
    });
    r();
    const s = setInterval(r, H4);
    return () => {
      n = !1, clearInterval(s);
    };
  }, []), z.useEffect(() => {
    var O;
    const n = e.current, r = n == null ? void 0 : n.parentElement;
    if (!n || !r) return;
    const s = n.getContext("2d");
    if (!s) return;
    const a = !!((O = window.matchMedia) != null && O.call(window, "(prefers-reduced-motion: reduce)").matches);
    let o = 600, l = 1;
    const c = () => {
      const B = r.querySelector("svg.wheel");
      if (!B) return;
      const se = B.getBoundingClientRect(), ae = r.getBoundingClientRect();
      l = Math.min(window.devicePixelRatio || 1, 2), o = Math.max(100, Math.round(Math.min(se.width, se.height))), n.style.left = `${se.left - ae.left + (se.width - o) / 2}px`, n.style.top = `${se.top - ae.top + (se.height - o) / 2}px`, n.style.width = n.style.height = `${o}px`, n.width = n.height = Math.round(o * l);
    };
    c();
    const u = new ResizeObserver(c);
    u.observe(r);
    const f = r.querySelector("svg.wheel");
    f && u.observe(f);
    const h = xu(7), d = Array.from({ length: 160 }, () => {
      const B = h() * Math.PI * 2, se = Ip + 8 + h() * (ue - Ip - 12);
      return { x: Math.cos(B) * se, y: Math.sin(B) * se, r: 0.8 + h() * 1.6, p: h() * 6.28 };
    }), y = xu(11), g = Array.from({ length: 360 }, () => ({ x: y(), y: y(), v: 0.8 + y() * 0.4, p: y() * 6.28 }));
    let x = [], M = -1, p = 0, m = performance.now() + 8e3, k = null, S = performance.now() + 4e4 + Math.random() * 9e4, j = { at: -1 / 0, sun: du(fs(), Fr, Ir), moon: Di(fs(), Fr, Ir) }, E = 0, R = 0, N = performance.now();
    const Y = (B) => {
      if (E = requestAnimationFrame(Y), B - R < 1e3 / (a ? 0.02 : K4)) return;
      const se = Math.min(0.1, (B - N) / 1e3);
      R = B, N = B;
      const ae = a ? 0 : B / 1e3;
      B - j.at > 3e4 && (j = { at: B, sun: du(fs(), Fr, Ir), moon: Di(fs(), Fr, Ir) });
      const { sun: ne, moon: C } = j, T = t.current, D = T ? V4(T.code) : "clear", $ = T ? kt(T.cloud / 100) : 0, F = D === "rain" || D === "drizzle" || D === "snow" || D === "storm", L = kt($ * (F ? 0.97 : D === "fog" ? 0.9 : 0.6)), G = kt((-ne.altitude - 3) / 12), V = o * l / (ue * 2);
      s.setTransform(V, 0, 0, V, o * l / 2, o * l / 2), s.clearRect(-ue, -ue, ue * 2, ue * 2), s.save(), s.beginPath(), s.arc(0, 0, ue, 0, Math.PI * 2), s.clip();
      let [J, q] = Z4(ne.altitude);
      const oe = G > 0.5 ? [ke("#15171c"), ke("#272a30")] : [ke("#979ca2"), ke("#c9cbcd")];
      J = ot(J, ot(oe[0], J, G * 0.3), L), q = ot(q, ot(oe[1], q, G * 0.3), L);
      const pe = ot(q, ke("#1a1712"), 0.55), je = s.createLinearGradient(0, -ue, 0, ue);
      je.addColorStop(0, pn(J)), je.addColorStop(0.5, pn(q)), je.addColorStop(1, pn(pe)), s.fillStyle = je, s.fillRect(-ue, -ue, ue * 2, ue * 2);
      const ve = G * (1 - $) ** 1.5;
      if (ve > 0.02) {
        s.fillStyle = "#fff8e8";
        for (const I of d) {
          const P = kt(-I.y / 200 + 0.4);
          s.globalAlpha = ve * P * (0.6 + 0.4 * Math.sin(ae * 0.8 + I.p * 3)), s.beginPath(), s.arc(I.x, I.y, I.r, 0, Math.PI * 2), s.fill();
        }
        if (s.globalAlpha = 1, !a && ve > 0.5 && B > S && (k = { t0: B, a: -Math.PI * (0.25 + Math.random() * 0.5) }, S = B + 6e4 + Math.random() * 12e4), k) {
          const I = (B - k.t0) / 1200;
          if (I >= 1) k = null;
          else {
            const P = k.a + I * 0.18, b = Math.cos(P) * 500, K = Math.sin(P) * 500, Z = Math.cos(P - 0.1) * 500, ee = Math.sin(P - 0.1) * 500, le = s.createLinearGradient(Z, ee, b, K);
            le.addColorStop(0, "rgba(255,248,232,0)"), le.addColorStop(1, `rgba(255,248,232,${0.85 * Math.sin(Math.PI * I)})`), s.strokeStyle = le, s.lineWidth = 2, s.beginPath(), s.moveTo(Z, ee), s.lineTo(b, K), s.stroke();
          }
        }
      }
      {
        const I = zp(ne.altitude, ne.azimuth), P = Math.cos(I) * Ma, b = -Math.sin(I) * Ma, K = Q4(ne.altitude) * (ne.altitude > 0 ? 1 - $ * 0.8 : 1), Z = kt(1 - ne.altitude / 15), ee = ot(ke("#fff4d0"), ke("#ffb070"), Z);
        if (ne.altitude > -4) {
          const Pe = s.createRadialGradient(P, b, 20, P, b, 130);
          Pe.addColorStop(0, pn(ee, 0.55 * K)), Pe.addColorStop(1, pn(ee, 0)), s.fillStyle = Pe, s.beginPath(), s.arc(P, b, 130, 0, Math.PI * 2), s.fill();
        }
        const le = ne.altitude > 0 ? 1 : kt(0.4 + (ne.altitude + 4) / 4 * 0.6, 0.4, 1);
        e6(s, P, b, 26, Z, le, a ? 0 : ae * 0.04);
      }
      {
        const I = zp(ne.altitude, ne.azimuth) + Math.PI, P = Math.cos(I) * Ma, b = -Math.sin(I) * Ma, K = Math.sin(I), Z = K > 0 ? 1 : kt(0.4 + (K + 0.07) * 8.5, 0.4, 1), ee = Math.atan2(-b, -P);
        n6(s, P, b, 24, C.fraction, ee, Z, K > 0 ? G * (1 - $) : 0);
      }
      const He = T ? Math.round($ * 14) + (F ? 3 : 0) : 0;
      if (He !== M && (x = Y4(He, 3 + He), M = He), x.length && T) {
        const I = Math.sin(T.windDir * Math.PI / 180) * kt(T.windSpeed, 4, 60) * 0.35, P = ot(ke("#ffffff"), ke("#9aa2ac"), L), b = ot(ke("#3a4256"), ke("#1c2028"), L), K = kt(1 - Math.abs(ne.altitude - 2) / 8) * (1 - L), Z = ot(ot(P, b, G), ke("#f0a07a"), K * 0.45);
        s.fillStyle = pn(Z, 0.6 + L * 0.3);
        for (const ee of x) {
          ee.x += I * se * (0.8 + ee.s * 0.3), ee.x > ue + 150 && (ee.x = -ue - 150), ee.x < -ue - 150 && (ee.x = ue + 150);
          for (const le of ee.puffs)
            s.beginPath(), s.arc(ee.x + le.dx, ee.y + le.dy, le.r, 0, Math.PI * 2), s.fill();
        }
      }
      if (D === "storm" && !a) {
        B > m && (p = B, m = B + 12e3 + Math.random() * 25e3);
        const I = (B - p) / 1e3, P = I < 0.6 ? Math.max(0, Math.sin(I * 18)) * (1 - I / 0.6) : 0;
        P > 0 && (s.fillStyle = `rgba(235,235,255,${0.2 * P})`, s.fillRect(-ue, -ue, ue * 2, ue * 2));
      }
      if (D === "fog") {
        const I = G > 0.5 ? "120,128,140" : "226,228,230";
        for (let P = 0; P < 5; P++) {
          const b = -ue + 90 + P * 200, K = ae * (6 + P * 3) % (ue * 2) - ue, Z = s.createLinearGradient(0, b - 60, 0, b + 60);
          Z.addColorStop(0, `rgba(${I},0)`), Z.addColorStop(0.5, `rgba(${I},0.5)`), Z.addColorStop(1, `rgba(${I},0)`), s.fillStyle = Z, s.fillRect(K - ue * 2, b - 60, ue * 4, 120);
        }
      }
      if (T && (D === "rain" || D === "drizzle" || D === "storm")) {
        const I = D === "drizzle" ? 90 : Math.round(kt(80 + T.rain * 70, 100, 360)), P = Math.sin(T.windDir * Math.PI / 180) * kt(T.windSpeed, 0, 50) * 0.01, b = D === "drizzle" ? 10 : 24;
        s.strokeStyle = G > 0.5 ? "rgba(175,190,215,0.7)" : "rgba(235,242,250,0.8)", s.lineWidth = D === "drizzle" ? 1.6 : 2.4, s.beginPath();
        for (let K = 0; K < I; K++) {
          const Z = g[K];
          Z.y += se * Z.v * (D === "drizzle" ? 0.35 : 0.8), Z.y > 1 && (Z.y -= 1);
          const ee = ((Z.x + Z.y * P) % 1 + 1) % 1, le = -ue + ee * ue * 2, Pe = -ue + Z.y * (ue * 2 + b) - b;
          s.moveTo(le, Pe), s.lineTo(le + P * b * 2, Pe + b);
        }
        s.stroke();
      }
      if (T && D === "snow") {
        const I = Math.round(kt(100 + T.snow * 150, 100, 360)), P = Math.sin(T.windDir * Math.PI / 180) * kt(T.windSpeed, 0, 40) * 4e-3;
        s.fillStyle = "rgba(255,255,255,0.9)";
        for (let b = 0; b < I; b++) {
          const K = g[b];
          K.y += se * K.v * 0.06, K.y > 1 && (K.y -= 1);
          const Z = ((K.x + K.y * P + Math.sin(ae * 0.6 + K.p) * 0.01) % 1 + 1) % 1;
          s.beginPath(), s.arc(-ue + Z * ue * 2, -ue + K.y * ue * 2, 2.6 + K.v * 2.4, 0, Math.PI * 2), s.fill();
        }
      }
      s.restore(), s.save(), s.globalCompositeOperation = "destination-out";
      const v = s.createRadialGradient(0, 0, ue - 46, 0, 0, ue);
      v.addColorStop(0, "rgba(0,0,0,0)"), v.addColorStop(1, "rgba(0,0,0,1)"), s.fillStyle = v, s.fillRect(-ue, -ue, ue * 2, ue * 2), s.restore();
    };
    return E = requestAnimationFrame(Y), () => {
      cancelAnimationFrame(E), u.disconnect();
    };
  }, []), /* @__PURE__ */ i.jsx("canvas", { ref: e, className: "sky-halo", "aria-hidden": !0 });
}
const Bg = "campfire-season-theme";
function a6() {
  try {
    const e = localStorage.getItem(Bg);
    if (e === "light" || e === "dark") return e;
  } catch {
  }
  return "dark";
}
function o6(e, t = 900) {
  const [n, r] = z.useState(e), s = z.useRef(e);
  return z.useEffect(() => {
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
function l6(e) {
  try {
    localStorage.setItem(Bg, e);
  } catch {
  }
}
function c6({ theme: e, onTheme: t }) {
  var F;
  const n = (/* @__PURE__ */ new Date()).getMonth(), [r, s] = z.useState(n), [a, o] = z.useState(-pu(n)), l = o6(a), [c, u] = z.useState(null), [f, h] = z.useState(null), [d, y] = z.useState(null), [g, x] = z.useState(!0), [M, p] = z.useState(!0), [m, k] = z.useState(!0), [S, j] = z.useState("all"), E = z.useMemo(() => Rd("en"), []), R = s6(), { t: N } = E, Y = z.useCallback((L) => {
    const G = (L % 12 + 12) % 12;
    s(G), o((V) => {
      const q = ((-pu(G) - V) % 360 + 540) % 360 - 180;
      return V + q;
    });
  }, []), O = (L) => {
    if (!(L.target instanceof HTMLElement && ["INPUT", "TEXTAREA"].includes(L.target.tagName))) {
      if (L.key === "ArrowRight") Y(r + 1);
      else if (L.key === "ArrowLeft") Y(r - 1);
      else if (L.key === "Escape") h(null);
      else return;
      L.preventDefault();
    }
  }, B = z.useMemo(
    () => new Set(
      lr.filter((L) => !(L.origin === "local" && !g || L.origin === "import" && !M || L.origin === "yearround" && !m || S === "fruit" && L.kind !== "fruit" || S === "veg" && L.kind !== "veg")).map((L) => L.id)
    ),
    [g, M, m, S]
  ), se = z.useMemo(() => {
    var L;
    return !!((L = window.matchMedia) != null && L.call(window, "(hover: hover)").matches);
  }, []), ae = z.useCallback(
    (L, G) => {
      se && (u(L), y(G ? { x: G.clientX, y: G.clientY } : null));
    },
    [se]
  ), ne = z.useCallback((L) => y({ x: L.clientX, y: L.clientY }), []), C = z.useCallback(() => {
    u(null), y(null);
  }, []), T = z.useCallback((L) => h((G) => (G == null ? void 0 : G.id) === L.id ? null : L), []), D = c ?? f, $ = c ? Ts(c, r) : null;
  return /* @__PURE__ */ i.jsx(cg, { value: E, children: /* @__PURE__ */ i.jsx(s4, { children: /* @__PURE__ */ i.jsxs("div", { className: "app", tabIndex: 0, onKeyDown: O, children: [
    /* @__PURE__ */ i.jsx(n4, {}),
    /* @__PURE__ */ i.jsxs("header", { className: "top", children: [
      /* @__PURE__ */ i.jsx("div", { className: "brand", children: /* @__PURE__ */ i.jsx("h1", { children: N.title }) }),
      /* @__PURE__ */ i.jsxs("div", { className: "month-nav", children: [
        /* @__PURE__ */ i.jsx("button", { onClick: () => Y(r - 1), "aria-label": N.prevMonth, children: "‹" }),
        /* @__PURE__ */ i.jsx("span", { className: "month-name", children: E.months[r] }),
        /* @__PURE__ */ i.jsx("button", { onClick: () => Y(r + 1), "aria-label": N.nextMonth, children: "›" }),
        r !== n && /* @__PURE__ */ i.jsx("button", { className: "today", onClick: () => Y(n), children: N.today })
      ] }),
      /* @__PURE__ */ i.jsxs("div", { className: "filters", children: [
        /* @__PURE__ */ i.jsxs("button", { className: `toggle gold${g ? " on" : ""}`, onClick: () => x((L) => !L), children: [
          /* @__PURE__ */ i.jsx("span", { className: "dot" }),
          " ",
          N.ontario
        ] }),
        /* @__PURE__ */ i.jsxs("button", { className: `toggle copper${M ? " on" : ""}`, onClick: () => p((L) => !L), children: [
          /* @__PURE__ */ i.jsx("span", { className: "dot" }),
          " ",
          N.imported
        ] }),
        /* @__PURE__ */ i.jsxs("button", { className: `toggle silver${m ? " on" : ""}`, onClick: () => k((L) => !L), children: [
          /* @__PURE__ */ i.jsx("span", { className: "dot" }),
          " ",
          N.allYear
        ] }),
        /* @__PURE__ */ i.jsx(
          "button",
          {
            className: "theme-toggle",
            onClick: () => t(e === "dark" ? "light" : "dark"),
            "aria-label": e === "dark" ? N.toLight : N.toDark,
            title: e === "dark" ? N.toLight : N.toDark,
            children: e === "dark" ? /* @__PURE__ */ i.jsxs("svg", { viewBox: "0 0 24 24", width: "16", height: "16", "aria-hidden": !0, children: [
              /* @__PURE__ */ i.jsx("circle", { cx: "12", cy: "12", r: "4.5", fill: "currentColor" }),
              [0, 45, 90, 135, 180, 225, 270, 315].map((L) => /* @__PURE__ */ i.jsx("line", { x1: "12", y1: "2.5", x2: "12", y2: "5", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", transform: `rotate(${L} 12 12)` }, L))
            ] }) : /* @__PURE__ */ i.jsx("svg", { viewBox: "0 0 24 24", width: "16", height: "16", "aria-hidden": !0, children: /* @__PURE__ */ i.jsx("path", { d: "M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z", fill: "currentColor" }) })
          }
        ),
        /* @__PURE__ */ i.jsx("div", { className: "seg", children: ["all", "fruit", "veg"].map((L) => /* @__PURE__ */ i.jsx("button", { className: S === L ? "on" : "", onClick: () => j(L), children: L === "all" ? N.all : L === "fruit" ? N.fruit : N.veg }, L)) })
      ] })
    ] }),
    /* @__PURE__ */ i.jsxs("main", { className: "main cf-season-main", children: [
      /* @__PURE__ */ i.jsxs("div", { className: "wheel-wrap", children: [
        /* @__PURE__ */ i.jsx(i6, {}),
        /* @__PURE__ */ i.jsx(
          f4,
          {
            month: r,
            rot: l,
            visible: B,
            focusId: (D == null ? void 0 : D.id) ?? null,
            onHover: ae,
            onMove: ne,
            onLeave: C,
            onPick: T,
            onMonth: Y,
            dark: e === "dark"
          }
        ),
        /* @__PURE__ */ i.jsx(W4, {}),
        /* @__PURE__ */ i.jsxs("div", { className: "legend", children: [
          /* @__PURE__ */ i.jsxs("span", { children: [
            /* @__PURE__ */ i.jsx("i", { className: "sw gold" }),
            " ",
            N.legend.outer
          ] }),
          /* @__PURE__ */ i.jsxs("span", { children: [
            /* @__PURE__ */ i.jsx("i", { className: "sw copper" }),
            " ",
            N.legend.middle
          ] }),
          /* @__PURE__ */ i.jsxs("span", { children: [
            /* @__PURE__ */ i.jsx("i", { className: "sw silver" }),
            " ",
            N.legend.inner
          ] }),
          /* @__PURE__ */ i.jsxs("span", { children: [
            /* @__PURE__ */ i.jsx("i", { className: "sw glow" }),
            " ",
            N.legend.glow
          ] }),
          /* @__PURE__ */ i.jsxs("span", { children: [
            /* @__PURE__ */ i.jsx("i", { className: "sw faded" }),
            " ",
            N.legend.faded
          ] }),
          /* @__PURE__ */ i.jsxs("span", { className: "legend-moon", title: N.moonHelp, children: [
            /* @__PURE__ */ i.jsx("i", { className: "sw moon" }),
            " ",
            N.moonPhase[Gv(R.phase)],
            " · ",
            Math.round(R.fraction * 100),
            " %"
          ] })
        ] })
      ] }),
      /* @__PURE__ */ i.jsx(L4, { item: D, pinned: !!f && (D == null ? void 0 : D.id) === f.id, month: r, visible: B, onPick: (L) => h(L), onClose: () => h(null) })
    ] }),
    c && d && $ && /* @__PURE__ */ i.jsxs("div", { className: "tooltip", style: { left: d.x + 16, top: d.y + 16 }, children: [
      /* @__PURE__ */ i.jsx("strong", { children: E.item(c).name }),
      /* @__PURE__ */ i.jsx("span", { className: `pill ${$.status}`, children: N.status[$.status] }),
      /* @__PURE__ */ i.jsxs("span", { className: "tip-sub", children: [
        ((F = E.item(c).sources[c.sources.indexOf($.source)]) == null ? void 0 : F.region) ?? $.source.region,
        " · ",
        E.range($.source.months)
      ] }),
      /* @__PURE__ */ i.jsx("span", { className: "tip-hint", children: (f == null ? void 0 : f.id) === c.id ? N.clickUnpin : N.clickPin })
    ] })
  ] }) }) });
}
const u6 = [
  { id: "ttc", label: "The TTC" },
  { id: "season", label: "In season" },
  { id: "weather", label: "Weather" }
];
function d6({ root: e, start: t }) {
  const [n, r] = z.useState(t), [s, a] = z.useState(a6), o = z.useMemo(() => Rd("en"), []);
  return z.useEffect(() => {
    e.dataset.theme = s, e.dataset.tab = n, l6(s);
  }, [e, s, n]), z.useEffect(() => {
    e.scrollTop = 0;
  }, [e, n]), /* @__PURE__ */ i.jsxs(cg, { value: o, children: [
    /* @__PURE__ */ i.jsx("div", { className: "centre-tabs cf-tabs", role: "tablist", "aria-label": "View", children: u6.map((l) => /* @__PURE__ */ i.jsx("button", { role: "tab", "aria-selected": n === l.id, className: n === l.id ? "on" : "", onClick: () => r(l.id), children: l.label }, l.id)) }),
    n === "ttc" && /* @__PURE__ */ i.jsx("div", { className: "model-wrap", children: /* @__PURE__ */ i.jsx(Fv, { dark: s === "dark" }) }),
    n === "season" && /* @__PURE__ */ i.jsx(c6, { theme: s, onTheme: a }),
    n === "weather" && /* @__PURE__ */ i.jsx("div", { className: "model-wrap library-wrap", children: /* @__PURE__ */ i.jsx(Y3, { nobody: !0, rundown: !0 }) })
  ] });
}
function f6(e, t = "ttc") {
  const n = document.createElement("div");
  n.className = "season-root cf-toronto", e.append(n);
  const r = Qm(n);
  return r.render(/* @__PURE__ */ i.jsx(d6, { root: n, start: t })), () => {
    r.unmount(), n.remove();
  };
}
export {
  f6 as mount
};
