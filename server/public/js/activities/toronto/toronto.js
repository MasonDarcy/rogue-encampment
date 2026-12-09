var Cp = { exports: {} }, Oo = {}, Ep = { exports: {} }, ye = {};
/**
 * @license React
 * react.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var Pi = Symbol.for("react.element"), Cg = Symbol.for("react.portal"), Eg = Symbol.for("react.fragment"), Lg = Symbol.for("react.strict_mode"), Ng = Symbol.for("react.profiler"), Tg = Symbol.for("react.provider"), Ag = Symbol.for("react.context"), Fg = Symbol.for("react.forward_ref"), Ig = Symbol.for("react.suspense"), zg = Symbol.for("react.memo"), Rg = Symbol.for("react.lazy"), Pd = Symbol.iterator;
function _g(e) {
  return e === null || typeof e != "object" ? null : (e = Pd && e[Pd] || e["@@iterator"], typeof e == "function" ? e : null);
}
var Lp = { isMounted: function() {
  return !1;
}, enqueueForceUpdate: function() {
}, enqueueReplaceState: function() {
}, enqueueSetState: function() {
} }, Np = Object.assign, Tp = {};
function $s(e, t, n) {
  this.props = e, this.context = t, this.refs = Tp, this.updater = n || Lp;
}
$s.prototype.isReactComponent = {};
$s.prototype.setState = function(e, t) {
  if (typeof e != "object" && typeof e != "function" && e != null) throw Error("setState(...): takes an object of state variables to update or a function which returns an object of state variables.");
  this.updater.enqueueSetState(this, e, t, "setState");
};
$s.prototype.forceUpdate = function(e) {
  this.updater.enqueueForceUpdate(this, e, "forceUpdate");
};
function Ap() {
}
Ap.prototype = $s.prototype;
function fu(e, t, n) {
  this.props = e, this.context = t, this.refs = Tp, this.updater = n || Lp;
}
var hu = fu.prototype = new Ap();
hu.constructor = fu;
Np(hu, $s.prototype);
hu.isPureReactComponent = !0;
var Od = Array.isArray, Fp = Object.prototype.hasOwnProperty, pu = { current: null }, Ip = { key: !0, ref: !0, __self: !0, __source: !0 };
function zp(e, t, n) {
  var r, s = {}, i = null, o = null;
  if (t != null) for (r in t.ref !== void 0 && (o = t.ref), t.key !== void 0 && (i = "" + t.key), t) Fp.call(t, r) && !Ip.hasOwnProperty(r) && (s[r] = t[r]);
  var l = arguments.length - 2;
  if (l === 1) s.children = n;
  else if (1 < l) {
    for (var c = Array(l), u = 0; u < l; u++) c[u] = arguments[u + 2];
    s.children = c;
  }
  if (e && e.defaultProps) for (r in l = e.defaultProps, l) s[r] === void 0 && (s[r] = l[r]);
  return { $$typeof: Pi, type: e, key: i, ref: o, props: s, _owner: pu.current };
}
function Dg(e, t) {
  return { $$typeof: Pi, type: e.type, key: t, ref: e.ref, props: e.props, _owner: e._owner };
}
function mu(e) {
  return typeof e == "object" && e !== null && e.$$typeof === Pi;
}
function Pg(e) {
  var t = { "=": "=0", ":": "=2" };
  return "$" + e.replace(/[=:]/g, function(n) {
    return t[n];
  });
}
var Bd = /\/+/g;
function hl(e, t) {
  return typeof e == "object" && e !== null && e.key != null ? Pg("" + e.key) : t.toString(36);
}
function $a(e, t, n, r, s) {
  var i = typeof e;
  (i === "undefined" || i === "boolean") && (e = null);
  var o = !1;
  if (e === null) o = !0;
  else switch (i) {
    case "string":
    case "number":
      o = !0;
      break;
    case "object":
      switch (e.$$typeof) {
        case Pi:
        case Cg:
          o = !0;
      }
  }
  if (o) return o = e, s = s(o), e = r === "" ? "." + hl(o, 0) : r, Od(s) ? (n = "", e != null && (n = e.replace(Bd, "$&/") + "/"), $a(s, t, n, "", function(u) {
    return u;
  })) : s != null && (mu(s) && (s = Dg(s, n + (!s.key || o && o.key === s.key ? "" : ("" + s.key).replace(Bd, "$&/") + "/") + e)), t.push(s)), 1;
  if (o = 0, r = r === "" ? "." : r + ":", Od(e)) for (var l = 0; l < e.length; l++) {
    i = e[l];
    var c = r + hl(i, l);
    o += $a(i, t, n, c, s);
  }
  else if (c = _g(e), typeof c == "function") for (e = c.call(e), l = 0; !(i = e.next()).done; ) i = i.value, c = r + hl(i, l++), o += $a(i, t, n, c, s);
  else if (i === "object") throw t = String(e), Error("Objects are not valid as a React child (found: " + (t === "[object Object]" ? "object with keys {" + Object.keys(e).join(", ") + "}" : t) + "). If you meant to render a collection of children, use an array instead.");
  return o;
}
function Zi(e, t, n) {
  if (e == null) return e;
  var r = [], s = 0;
  return $a(e, r, "", "", function(i) {
    return t.call(n, i, s++);
  }), r;
}
function Og(e) {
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
var ht = { current: null }, Sa = { transition: null }, Bg = { ReactCurrentDispatcher: ht, ReactCurrentBatchConfig: Sa, ReactCurrentOwner: pu };
function Rp() {
  throw Error("act(...) is not supported in production builds of React.");
}
ye.Children = { map: Zi, forEach: function(e, t, n) {
  Zi(e, function() {
    t.apply(this, arguments);
  }, n);
}, count: function(e) {
  var t = 0;
  return Zi(e, function() {
    t++;
  }), t;
}, toArray: function(e) {
  return Zi(e, function(t) {
    return t;
  }) || [];
}, only: function(e) {
  if (!mu(e)) throw Error("React.Children.only expected to receive a single React element child.");
  return e;
} };
ye.Component = $s;
ye.Fragment = Eg;
ye.Profiler = Ng;
ye.PureComponent = fu;
ye.StrictMode = Lg;
ye.Suspense = Ig;
ye.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED = Bg;
ye.act = Rp;
ye.cloneElement = function(e, t, n) {
  if (e == null) throw Error("React.cloneElement(...): The argument must be a React element, but you passed " + e + ".");
  var r = Np({}, e.props), s = e.key, i = e.ref, o = e._owner;
  if (t != null) {
    if (t.ref !== void 0 && (i = t.ref, o = pu.current), t.key !== void 0 && (s = "" + t.key), e.type && e.type.defaultProps) var l = e.type.defaultProps;
    for (c in t) Fp.call(t, c) && !Ip.hasOwnProperty(c) && (r[c] = t[c] === void 0 && l !== void 0 ? l[c] : t[c]);
  }
  var c = arguments.length - 2;
  if (c === 1) r.children = n;
  else if (1 < c) {
    l = Array(c);
    for (var u = 0; u < c; u++) l[u] = arguments[u + 2];
    r.children = l;
  }
  return { $$typeof: Pi, type: e.type, key: s, ref: i, props: r, _owner: o };
};
ye.createContext = function(e) {
  return e = { $$typeof: Ag, _currentValue: e, _currentValue2: e, _threadCount: 0, Provider: null, Consumer: null, _defaultValue: null, _globalName: null }, e.Provider = { $$typeof: Tg, _context: e }, e.Consumer = e;
};
ye.createElement = zp;
ye.createFactory = function(e) {
  var t = zp.bind(null, e);
  return t.type = e, t;
};
ye.createRef = function() {
  return { current: null };
};
ye.forwardRef = function(e) {
  return { $$typeof: Fg, render: e };
};
ye.isValidElement = mu;
ye.lazy = function(e) {
  return { $$typeof: Rg, _payload: { _status: -1, _result: e }, _init: Og };
};
ye.memo = function(e, t) {
  return { $$typeof: zg, type: e, compare: t === void 0 ? null : t };
};
ye.startTransition = function(e) {
  var t = Sa.transition;
  Sa.transition = {};
  try {
    e();
  } finally {
    Sa.transition = t;
  }
};
ye.unstable_act = Rp;
ye.useCallback = function(e, t) {
  return ht.current.useCallback(e, t);
};
ye.useContext = function(e) {
  return ht.current.useContext(e);
};
ye.useDebugValue = function() {
};
ye.useDeferredValue = function(e) {
  return ht.current.useDeferredValue(e);
};
ye.useEffect = function(e, t) {
  return ht.current.useEffect(e, t);
};
ye.useId = function() {
  return ht.current.useId();
};
ye.useImperativeHandle = function(e, t, n) {
  return ht.current.useImperativeHandle(e, t, n);
};
ye.useInsertionEffect = function(e, t) {
  return ht.current.useInsertionEffect(e, t);
};
ye.useLayoutEffect = function(e, t) {
  return ht.current.useLayoutEffect(e, t);
};
ye.useMemo = function(e, t) {
  return ht.current.useMemo(e, t);
};
ye.useReducer = function(e, t, n) {
  return ht.current.useReducer(e, t, n);
};
ye.useRef = function(e) {
  return ht.current.useRef(e);
};
ye.useState = function(e) {
  return ht.current.useState(e);
};
ye.useSyncExternalStore = function(e, t, n) {
  return ht.current.useSyncExternalStore(e, t, n);
};
ye.useTransition = function() {
  return ht.current.useTransition();
};
ye.version = "18.3.1";
Ep.exports = ye;
var R = Ep.exports;
/**
 * @license React
 * react-jsx-runtime.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var Wg = R, Kg = Symbol.for("react.element"), Hg = Symbol.for("react.fragment"), Ug = Object.prototype.hasOwnProperty, Gg = Wg.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner, Zg = { key: !0, ref: !0, __self: !0, __source: !0 };
function _p(e, t, n) {
  var r, s = {}, i = null, o = null;
  n !== void 0 && (i = "" + n), t.key !== void 0 && (i = "" + t.key), t.ref !== void 0 && (o = t.ref);
  for (r in t) Ug.call(t, r) && !Zg.hasOwnProperty(r) && (s[r] = t[r]);
  if (e && e.defaultProps) for (r in t = e.defaultProps, t) s[r] === void 0 && (s[r] = t[r]);
  return { $$typeof: Kg, type: e, key: i, ref: o, props: s, _owner: Gg.current };
}
Oo.Fragment = Hg;
Oo.jsx = _p;
Oo.jsxs = _p;
Cp.exports = Oo;
var a = Cp.exports, Dp = { exports: {} }, Ot = {}, Pp = { exports: {} }, Op = {};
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
  function t($, A) {
    var E = $.length;
    $.push(A);
    e: for (; 0 < E; ) {
      var H = E - 1 >>> 1, G = $[H];
      if (0 < s(G, A)) $[H] = A, $[E] = G, E = H;
      else break e;
    }
  }
  function n($) {
    return $.length === 0 ? null : $[0];
  }
  function r($) {
    if ($.length === 0) return null;
    var A = $[0], E = $.pop();
    if (E !== A) {
      $[0] = E;
      e: for (var H = 0, G = $.length, J = G >>> 1; H < J; ) {
        var X = 2 * (H + 1) - 1, ie = $[X], fe = X + 1, we = $[fe];
        if (0 > s(ie, E)) fe < G && 0 > s(we, ie) ? ($[H] = we, $[fe] = E, H = fe) : ($[H] = ie, $[X] = E, H = X);
        else if (fe < G && 0 > s(we, E)) $[H] = we, $[fe] = E, H = fe;
        else break e;
      }
    }
    return A;
  }
  function s($, A) {
    var E = $.sortIndex - A.sortIndex;
    return E !== 0 ? E : $.id - A.id;
  }
  if (typeof performance == "object" && typeof performance.now == "function") {
    var i = performance;
    e.unstable_now = function() {
      return i.now();
    };
  } else {
    var o = Date, l = o.now();
    e.unstable_now = function() {
      return o.now() - l;
    };
  }
  var c = [], u = [], f = 1, h = null, d = 3, g = !1, y = !1, p = !1, w = typeof setTimeout == "function" ? setTimeout : null, m = typeof clearTimeout == "function" ? clearTimeout : null, x = typeof setImmediate < "u" ? setImmediate : null;
  typeof navigator < "u" && navigator.scheduling !== void 0 && navigator.scheduling.isInputPending !== void 0 && navigator.scheduling.isInputPending.bind(navigator.scheduling);
  function k($) {
    for (var A = n(u); A !== null; ) {
      if (A.callback === null) r(u);
      else if (A.startTime <= $) r(u), A.sortIndex = A.expirationTime, t(c, A);
      else break;
      A = n(u);
    }
  }
  function M($) {
    if (p = !1, k($), !y) if (n(c) !== null) y = !0, F(S);
    else {
      var A = n(u);
      A !== null && P(M, A.startTime - $);
    }
  }
  function S($, A) {
    y = !1, p && (p = !1, m(N), N = -1), g = !0;
    var E = d;
    try {
      for (k(A), h = n(c); h !== null && (!(h.expirationTime > A) || $ && !O()); ) {
        var H = h.callback;
        if (typeof H == "function") {
          h.callback = null, d = h.priorityLevel;
          var G = H(h.expirationTime <= A);
          A = e.unstable_now(), typeof G == "function" ? h.callback = G : h === n(c) && r(c), k(A);
        } else r(c);
        h = n(c);
      }
      if (h !== null) var J = !0;
      else {
        var X = n(u);
        X !== null && P(M, X.startTime - A), J = !1;
      }
      return J;
    } finally {
      h = null, d = E, g = !1;
    }
  }
  var L = !1, z = null, N = -1, Q = 5, K = -1;
  function O() {
    return !(e.unstable_now() - K < Q);
  }
  function se() {
    if (z !== null) {
      var $ = e.unstable_now();
      K = $;
      var A = !0;
      try {
        A = z(!0, $);
      } finally {
        A ? ae() : (L = !1, z = null);
      }
    } else L = !1;
  }
  var ae;
  if (typeof x == "function") ae = function() {
    x(se);
  };
  else if (typeof MessageChannel < "u") {
    var q = new MessageChannel(), C = q.port2;
    q.port1.onmessage = se, ae = function() {
      C.postMessage(null);
    };
  } else ae = function() {
    w(se, 0);
  };
  function F($) {
    z = $, L || (L = !0, ae());
  }
  function P($, A) {
    N = w(function() {
      $(e.unstable_now());
    }, A);
  }
  e.unstable_IdlePriority = 5, e.unstable_ImmediatePriority = 1, e.unstable_LowPriority = 4, e.unstable_NormalPriority = 3, e.unstable_Profiling = null, e.unstable_UserBlockingPriority = 2, e.unstable_cancelCallback = function($) {
    $.callback = null;
  }, e.unstable_continueExecution = function() {
    y || g || (y = !0, F(S));
  }, e.unstable_forceFrameRate = function($) {
    0 > $ || 125 < $ ? console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported") : Q = 0 < $ ? Math.floor(1e3 / $) : 5;
  }, e.unstable_getCurrentPriorityLevel = function() {
    return d;
  }, e.unstable_getFirstCallbackNode = function() {
    return n(c);
  }, e.unstable_next = function($) {
    switch (d) {
      case 1:
      case 2:
      case 3:
        var A = 3;
        break;
      default:
        A = d;
    }
    var E = d;
    d = A;
    try {
      return $();
    } finally {
      d = E;
    }
  }, e.unstable_pauseExecution = function() {
  }, e.unstable_requestPaint = function() {
  }, e.unstable_runWithPriority = function($, A) {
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
    var E = d;
    d = $;
    try {
      return A();
    } finally {
      d = E;
    }
  }, e.unstable_scheduleCallback = function($, A, E) {
    var H = e.unstable_now();
    switch (typeof E == "object" && E !== null ? (E = E.delay, E = typeof E == "number" && 0 < E ? H + E : H) : E = H, $) {
      case 1:
        var G = -1;
        break;
      case 2:
        G = 250;
        break;
      case 5:
        G = 1073741823;
        break;
      case 4:
        G = 1e4;
        break;
      default:
        G = 5e3;
    }
    return G = E + G, $ = { id: f++, callback: A, priorityLevel: $, startTime: E, expirationTime: G, sortIndex: -1 }, E > H ? ($.sortIndex = E, t(u, $), n(c) === null && $ === n(u) && (p ? (m(N), N = -1) : p = !0, P(M, E - H))) : ($.sortIndex = G, t(c, $), y || g || (y = !0, F(S))), $;
  }, e.unstable_shouldYield = O, e.unstable_wrapCallback = function($) {
    var A = d;
    return function() {
      var E = d;
      d = A;
      try {
        return $.apply(this, arguments);
      } finally {
        d = E;
      }
    };
  };
})(Op);
Pp.exports = Op;
var Vg = Pp.exports;
/**
 * @license React
 * react-dom.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var Qg = R, Pt = Vg;
function W(e) {
  for (var t = "https://reactjs.org/docs/error-decoder.html?invariant=" + e, n = 1; n < arguments.length; n++) t += "&args[]=" + encodeURIComponent(arguments[n]);
  return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
}
var Bp = /* @__PURE__ */ new Set(), gi = {};
function Br(e, t) {
  ys(e, t), ys(e + "Capture", t);
}
function ys(e, t) {
  for (gi[e] = t, e = 0; e < t.length; e++) Bp.add(t[e]);
}
var En = !(typeof window > "u" || typeof window.document > "u" || typeof window.document.createElement > "u"), rc = Object.prototype.hasOwnProperty, Yg = /^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/, Wd = {}, Kd = {};
function Jg(e) {
  return rc.call(Kd, e) ? !0 : rc.call(Wd, e) ? !1 : Yg.test(e) ? Kd[e] = !0 : (Wd[e] = !0, !1);
}
function qg(e, t, n, r) {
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
function Xg(e, t, n, r) {
  if (t === null || typeof t > "u" || qg(e, t, n, r)) return !0;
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
function pt(e, t, n, r, s, i, o) {
  this.acceptsBooleans = t === 2 || t === 3 || t === 4, this.attributeName = r, this.attributeNamespace = s, this.mustUseProperty = n, this.propertyName = e, this.type = t, this.sanitizeURL = i, this.removeEmptyString = o;
}
var qe = {};
"children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(e) {
  qe[e] = new pt(e, 0, !1, e, null, !1, !1);
});
[["acceptCharset", "accept-charset"], ["className", "class"], ["htmlFor", "for"], ["httpEquiv", "http-equiv"]].forEach(function(e) {
  var t = e[0];
  qe[t] = new pt(t, 1, !1, e[1], null, !1, !1);
});
["contentEditable", "draggable", "spellCheck", "value"].forEach(function(e) {
  qe[e] = new pt(e, 2, !1, e.toLowerCase(), null, !1, !1);
});
["autoReverse", "externalResourcesRequired", "focusable", "preserveAlpha"].forEach(function(e) {
  qe[e] = new pt(e, 2, !1, e, null, !1, !1);
});
"allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(e) {
  qe[e] = new pt(e, 3, !1, e.toLowerCase(), null, !1, !1);
});
["checked", "multiple", "muted", "selected"].forEach(function(e) {
  qe[e] = new pt(e, 3, !0, e, null, !1, !1);
});
["capture", "download"].forEach(function(e) {
  qe[e] = new pt(e, 4, !1, e, null, !1, !1);
});
["cols", "rows", "size", "span"].forEach(function(e) {
  qe[e] = new pt(e, 6, !1, e, null, !1, !1);
});
["rowSpan", "start"].forEach(function(e) {
  qe[e] = new pt(e, 5, !1, e.toLowerCase(), null, !1, !1);
});
var gu = /[\-:]([a-z])/g;
function yu(e) {
  return e[1].toUpperCase();
}
"accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(e) {
  var t = e.replace(
    gu,
    yu
  );
  qe[t] = new pt(t, 1, !1, e, null, !1, !1);
});
"xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(e) {
  var t = e.replace(gu, yu);
  qe[t] = new pt(t, 1, !1, e, "http://www.w3.org/1999/xlink", !1, !1);
});
["xml:base", "xml:lang", "xml:space"].forEach(function(e) {
  var t = e.replace(gu, yu);
  qe[t] = new pt(t, 1, !1, e, "http://www.w3.org/XML/1998/namespace", !1, !1);
});
["tabIndex", "crossOrigin"].forEach(function(e) {
  qe[e] = new pt(e, 1, !1, e.toLowerCase(), null, !1, !1);
});
qe.xlinkHref = new pt("xlinkHref", 1, !1, "xlink:href", "http://www.w3.org/1999/xlink", !0, !1);
["src", "href", "action", "formAction"].forEach(function(e) {
  qe[e] = new pt(e, 1, !1, e.toLowerCase(), null, !0, !0);
});
function xu(e, t, n, r) {
  var s = qe.hasOwnProperty(t) ? qe[t] : null;
  (s !== null ? s.type !== 0 : r || !(2 < t.length) || t[0] !== "o" && t[0] !== "O" || t[1] !== "n" && t[1] !== "N") && (Xg(t, n, s, r) && (n = null), r || s === null ? Jg(t) && (n === null ? e.removeAttribute(t) : e.setAttribute(t, "" + n)) : s.mustUseProperty ? e[s.propertyName] = n === null ? s.type === 3 ? !1 : "" : n : (t = s.attributeName, r = s.attributeNamespace, n === null ? e.removeAttribute(t) : (s = s.type, n = s === 3 || s === 4 && n === !0 ? "" : "" + n, r ? e.setAttributeNS(r, t, n) : e.setAttribute(t, n))));
}
var zn = Qg.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED, Vi = Symbol.for("react.element"), Jr = Symbol.for("react.portal"), qr = Symbol.for("react.fragment"), ku = Symbol.for("react.strict_mode"), sc = Symbol.for("react.profiler"), Wp = Symbol.for("react.provider"), Kp = Symbol.for("react.context"), wu = Symbol.for("react.forward_ref"), ic = Symbol.for("react.suspense"), ac = Symbol.for("react.suspense_list"), vu = Symbol.for("react.memo"), Hn = Symbol.for("react.lazy"), Hp = Symbol.for("react.offscreen"), Hd = Symbol.iterator;
function Is(e) {
  return e === null || typeof e != "object" ? null : (e = Hd && e[Hd] || e["@@iterator"], typeof e == "function" ? e : null);
}
var ze = Object.assign, pl;
function Vs(e) {
  if (pl === void 0) try {
    throw Error();
  } catch (n) {
    var t = n.stack.trim().match(/\n( *(at )?)/);
    pl = t && t[1] || "";
  }
  return `
` + pl + e;
}
var ml = !1;
function gl(e, t) {
  if (!e || ml) return "";
  ml = !0;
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
`), i = r.stack.split(`
`), o = s.length - 1, l = i.length - 1; 1 <= o && 0 <= l && s[o] !== i[l]; ) l--;
      for (; 1 <= o && 0 <= l; o--, l--) if (s[o] !== i[l]) {
        if (o !== 1 || l !== 1)
          do
            if (o--, l--, 0 > l || s[o] !== i[l]) {
              var c = `
` + s[o].replace(" at new ", " at ");
              return e.displayName && c.includes("<anonymous>") && (c = c.replace("<anonymous>", e.displayName)), c;
            }
          while (1 <= o && 0 <= l);
        break;
      }
    }
  } finally {
    ml = !1, Error.prepareStackTrace = n;
  }
  return (e = e ? e.displayName || e.name : "") ? Vs(e) : "";
}
function ey(e) {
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
      return e = gl(e.type, !1), e;
    case 11:
      return e = gl(e.type.render, !1), e;
    case 1:
      return e = gl(e.type, !0), e;
    default:
      return "";
  }
}
function oc(e) {
  if (e == null) return null;
  if (typeof e == "function") return e.displayName || e.name || null;
  if (typeof e == "string") return e;
  switch (e) {
    case qr:
      return "Fragment";
    case Jr:
      return "Portal";
    case sc:
      return "Profiler";
    case ku:
      return "StrictMode";
    case ic:
      return "Suspense";
    case ac:
      return "SuspenseList";
  }
  if (typeof e == "object") switch (e.$$typeof) {
    case Kp:
      return (e.displayName || "Context") + ".Consumer";
    case Wp:
      return (e._context.displayName || "Context") + ".Provider";
    case wu:
      var t = e.render;
      return e = e.displayName, e || (e = t.displayName || t.name || "", e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef"), e;
    case vu:
      return t = e.displayName || null, t !== null ? t : oc(e.type) || "Memo";
    case Hn:
      t = e._payload, e = e._init;
      try {
        return oc(e(t));
      } catch {
      }
  }
  return null;
}
function ty(e) {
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
      return oc(t);
    case 8:
      return t === ku ? "StrictMode" : "Mode";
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
function or(e) {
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
function Up(e) {
  var t = e.type;
  return (e = e.nodeName) && e.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
}
function ny(e) {
  var t = Up(e) ? "checked" : "value", n = Object.getOwnPropertyDescriptor(e.constructor.prototype, t), r = "" + e[t];
  if (!e.hasOwnProperty(t) && typeof n < "u" && typeof n.get == "function" && typeof n.set == "function") {
    var s = n.get, i = n.set;
    return Object.defineProperty(e, t, { configurable: !0, get: function() {
      return s.call(this);
    }, set: function(o) {
      r = "" + o, i.call(this, o);
    } }), Object.defineProperty(e, t, { enumerable: n.enumerable }), { getValue: function() {
      return r;
    }, setValue: function(o) {
      r = "" + o;
    }, stopTracking: function() {
      e._valueTracker = null, delete e[t];
    } };
  }
}
function Qi(e) {
  e._valueTracker || (e._valueTracker = ny(e));
}
function Gp(e) {
  if (!e) return !1;
  var t = e._valueTracker;
  if (!t) return !0;
  var n = t.getValue(), r = "";
  return e && (r = Up(e) ? e.checked ? "true" : "false" : e.value), e = r, e !== n ? (t.setValue(e), !0) : !1;
}
function Ja(e) {
  if (e = e || (typeof document < "u" ? document : void 0), typeof e > "u") return null;
  try {
    return e.activeElement || e.body;
  } catch {
    return e.body;
  }
}
function lc(e, t) {
  var n = t.checked;
  return ze({}, t, { defaultChecked: void 0, defaultValue: void 0, value: void 0, checked: n ?? e._wrapperState.initialChecked });
}
function Ud(e, t) {
  var n = t.defaultValue == null ? "" : t.defaultValue, r = t.checked != null ? t.checked : t.defaultChecked;
  n = or(t.value != null ? t.value : n), e._wrapperState = { initialChecked: r, initialValue: n, controlled: t.type === "checkbox" || t.type === "radio" ? t.checked != null : t.value != null };
}
function Zp(e, t) {
  t = t.checked, t != null && xu(e, "checked", t, !1);
}
function cc(e, t) {
  Zp(e, t);
  var n = or(t.value), r = t.type;
  if (n != null) r === "number" ? (n === 0 && e.value === "" || e.value != n) && (e.value = "" + n) : e.value !== "" + n && (e.value = "" + n);
  else if (r === "submit" || r === "reset") {
    e.removeAttribute("value");
    return;
  }
  t.hasOwnProperty("value") ? uc(e, t.type, n) : t.hasOwnProperty("defaultValue") && uc(e, t.type, or(t.defaultValue)), t.checked == null && t.defaultChecked != null && (e.defaultChecked = !!t.defaultChecked);
}
function Gd(e, t, n) {
  if (t.hasOwnProperty("value") || t.hasOwnProperty("defaultValue")) {
    var r = t.type;
    if (!(r !== "submit" && r !== "reset" || t.value !== void 0 && t.value !== null)) return;
    t = "" + e._wrapperState.initialValue, n || t === e.value || (e.value = t), e.defaultValue = t;
  }
  n = e.name, n !== "" && (e.name = ""), e.defaultChecked = !!e._wrapperState.initialChecked, n !== "" && (e.name = n);
}
function uc(e, t, n) {
  (t !== "number" || Ja(e.ownerDocument) !== e) && (n == null ? e.defaultValue = "" + e._wrapperState.initialValue : e.defaultValue !== "" + n && (e.defaultValue = "" + n));
}
var Qs = Array.isArray;
function ds(e, t, n, r) {
  if (e = e.options, t) {
    t = {};
    for (var s = 0; s < n.length; s++) t["$" + n[s]] = !0;
    for (n = 0; n < e.length; n++) s = t.hasOwnProperty("$" + e[n].value), e[n].selected !== s && (e[n].selected = s), s && r && (e[n].defaultSelected = !0);
  } else {
    for (n = "" + or(n), t = null, s = 0; s < e.length; s++) {
      if (e[s].value === n) {
        e[s].selected = !0, r && (e[s].defaultSelected = !0);
        return;
      }
      t !== null || e[s].disabled || (t = e[s]);
    }
    t !== null && (t.selected = !0);
  }
}
function dc(e, t) {
  if (t.dangerouslySetInnerHTML != null) throw Error(W(91));
  return ze({}, t, { value: void 0, defaultValue: void 0, children: "" + e._wrapperState.initialValue });
}
function Zd(e, t) {
  var n = t.value;
  if (n == null) {
    if (n = t.children, t = t.defaultValue, n != null) {
      if (t != null) throw Error(W(92));
      if (Qs(n)) {
        if (1 < n.length) throw Error(W(93));
        n = n[0];
      }
      t = n;
    }
    t == null && (t = ""), n = t;
  }
  e._wrapperState = { initialValue: or(n) };
}
function Vp(e, t) {
  var n = or(t.value), r = or(t.defaultValue);
  n != null && (n = "" + n, n !== e.value && (e.value = n), t.defaultValue == null && e.defaultValue !== n && (e.defaultValue = n)), r != null && (e.defaultValue = "" + r);
}
function Vd(e) {
  var t = e.textContent;
  t === e._wrapperState.initialValue && t !== "" && t !== null && (e.value = t);
}
function Qp(e) {
  switch (e) {
    case "svg":
      return "http://www.w3.org/2000/svg";
    case "math":
      return "http://www.w3.org/1998/Math/MathML";
    default:
      return "http://www.w3.org/1999/xhtml";
  }
}
function fc(e, t) {
  return e == null || e === "http://www.w3.org/1999/xhtml" ? Qp(t) : e === "http://www.w3.org/2000/svg" && t === "foreignObject" ? "http://www.w3.org/1999/xhtml" : e;
}
var Yi, Yp = function(e) {
  return typeof MSApp < "u" && MSApp.execUnsafeLocalFunction ? function(t, n, r, s) {
    MSApp.execUnsafeLocalFunction(function() {
      return e(t, n, r, s);
    });
  } : e;
}(function(e, t) {
  if (e.namespaceURI !== "http://www.w3.org/2000/svg" || "innerHTML" in e) e.innerHTML = t;
  else {
    for (Yi = Yi || document.createElement("div"), Yi.innerHTML = "<svg>" + t.valueOf().toString() + "</svg>", t = Yi.firstChild; e.firstChild; ) e.removeChild(e.firstChild);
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
}, ry = ["Webkit", "ms", "Moz", "O"];
Object.keys(ri).forEach(function(e) {
  ry.forEach(function(t) {
    t = t + e.charAt(0).toUpperCase() + e.substring(1), ri[t] = ri[e];
  });
});
function Jp(e, t, n) {
  return t == null || typeof t == "boolean" || t === "" ? "" : n || typeof t != "number" || t === 0 || ri.hasOwnProperty(e) && ri[e] ? ("" + t).trim() : t + "px";
}
function qp(e, t) {
  e = e.style;
  for (var n in t) if (t.hasOwnProperty(n)) {
    var r = n.indexOf("--") === 0, s = Jp(n, t[n], r);
    n === "float" && (n = "cssFloat"), r ? e.setProperty(n, s) : e[n] = s;
  }
}
var sy = ze({ menuitem: !0 }, { area: !0, base: !0, br: !0, col: !0, embed: !0, hr: !0, img: !0, input: !0, keygen: !0, link: !0, meta: !0, param: !0, source: !0, track: !0, wbr: !0 });
function hc(e, t) {
  if (t) {
    if (sy[e] && (t.children != null || t.dangerouslySetInnerHTML != null)) throw Error(W(137, e));
    if (t.dangerouslySetInnerHTML != null) {
      if (t.children != null) throw Error(W(60));
      if (typeof t.dangerouslySetInnerHTML != "object" || !("__html" in t.dangerouslySetInnerHTML)) throw Error(W(61));
    }
    if (t.style != null && typeof t.style != "object") throw Error(W(62));
  }
}
function pc(e, t) {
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
var mc = null;
function bu(e) {
  return e = e.target || e.srcElement || window, e.correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
}
var gc = null, fs = null, hs = null;
function Qd(e) {
  if (e = Wi(e)) {
    if (typeof gc != "function") throw Error(W(280));
    var t = e.stateNode;
    t && (t = Uo(t), gc(e.stateNode, e.type, t));
  }
}
function Xp(e) {
  fs ? hs ? hs.push(e) : hs = [e] : fs = e;
}
function em() {
  if (fs) {
    var e = fs, t = hs;
    if (hs = fs = null, Qd(e), t) for (e = 0; e < t.length; e++) Qd(t[e]);
  }
}
function tm(e, t) {
  return e(t);
}
function nm() {
}
var yl = !1;
function rm(e, t, n) {
  if (yl) return e(t, n);
  yl = !0;
  try {
    return tm(e, t, n);
  } finally {
    yl = !1, (fs !== null || hs !== null) && (nm(), em());
  }
}
function xi(e, t) {
  var n = e.stateNode;
  if (n === null) return null;
  var r = Uo(n);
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
  if (n && typeof n != "function") throw Error(W(231, t, typeof n));
  return n;
}
var yc = !1;
if (En) try {
  var zs = {};
  Object.defineProperty(zs, "passive", { get: function() {
    yc = !0;
  } }), window.addEventListener("test", zs, zs), window.removeEventListener("test", zs, zs);
} catch {
  yc = !1;
}
function iy(e, t, n, r, s, i, o, l, c) {
  var u = Array.prototype.slice.call(arguments, 3);
  try {
    t.apply(n, u);
  } catch (f) {
    this.onError(f);
  }
}
var si = !1, qa = null, Xa = !1, xc = null, ay = { onError: function(e) {
  si = !0, qa = e;
} };
function oy(e, t, n, r, s, i, o, l, c) {
  si = !1, qa = null, iy.apply(ay, arguments);
}
function ly(e, t, n, r, s, i, o, l, c) {
  if (oy.apply(this, arguments), si) {
    if (si) {
      var u = qa;
      si = !1, qa = null;
    } else throw Error(W(198));
    Xa || (Xa = !0, xc = u);
  }
}
function Wr(e) {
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
function sm(e) {
  if (e.tag === 13) {
    var t = e.memoizedState;
    if (t === null && (e = e.alternate, e !== null && (t = e.memoizedState)), t !== null) return t.dehydrated;
  }
  return null;
}
function Yd(e) {
  if (Wr(e) !== e) throw Error(W(188));
}
function cy(e) {
  var t = e.alternate;
  if (!t) {
    if (t = Wr(e), t === null) throw Error(W(188));
    return t !== e ? null : e;
  }
  for (var n = e, r = t; ; ) {
    var s = n.return;
    if (s === null) break;
    var i = s.alternate;
    if (i === null) {
      if (r = s.return, r !== null) {
        n = r;
        continue;
      }
      break;
    }
    if (s.child === i.child) {
      for (i = s.child; i; ) {
        if (i === n) return Yd(s), e;
        if (i === r) return Yd(s), t;
        i = i.sibling;
      }
      throw Error(W(188));
    }
    if (n.return !== r.return) n = s, r = i;
    else {
      for (var o = !1, l = s.child; l; ) {
        if (l === n) {
          o = !0, n = s, r = i;
          break;
        }
        if (l === r) {
          o = !0, r = s, n = i;
          break;
        }
        l = l.sibling;
      }
      if (!o) {
        for (l = i.child; l; ) {
          if (l === n) {
            o = !0, n = i, r = s;
            break;
          }
          if (l === r) {
            o = !0, r = i, n = s;
            break;
          }
          l = l.sibling;
        }
        if (!o) throw Error(W(189));
      }
    }
    if (n.alternate !== r) throw Error(W(190));
  }
  if (n.tag !== 3) throw Error(W(188));
  return n.stateNode.current === n ? e : t;
}
function im(e) {
  return e = cy(e), e !== null ? am(e) : null;
}
function am(e) {
  if (e.tag === 5 || e.tag === 6) return e;
  for (e = e.child; e !== null; ) {
    var t = am(e);
    if (t !== null) return t;
    e = e.sibling;
  }
  return null;
}
var om = Pt.unstable_scheduleCallback, Jd = Pt.unstable_cancelCallback, uy = Pt.unstable_shouldYield, dy = Pt.unstable_requestPaint, _e = Pt.unstable_now, fy = Pt.unstable_getCurrentPriorityLevel, ju = Pt.unstable_ImmediatePriority, lm = Pt.unstable_UserBlockingPriority, eo = Pt.unstable_NormalPriority, hy = Pt.unstable_LowPriority, cm = Pt.unstable_IdlePriority, Bo = null, yn = null;
function py(e) {
  if (yn && typeof yn.onCommitFiberRoot == "function") try {
    yn.onCommitFiberRoot(Bo, e, void 0, (e.current.flags & 128) === 128);
  } catch {
  }
}
var nn = Math.clz32 ? Math.clz32 : yy, my = Math.log, gy = Math.LN2;
function yy(e) {
  return e >>>= 0, e === 0 ? 32 : 31 - (my(e) / gy | 0) | 0;
}
var Ji = 64, qi = 4194304;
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
function to(e, t) {
  var n = e.pendingLanes;
  if (n === 0) return 0;
  var r = 0, s = e.suspendedLanes, i = e.pingedLanes, o = n & 268435455;
  if (o !== 0) {
    var l = o & ~s;
    l !== 0 ? r = Ys(l) : (i &= o, i !== 0 && (r = Ys(i)));
  } else o = n & ~s, o !== 0 ? r = Ys(o) : i !== 0 && (r = Ys(i));
  if (r === 0) return 0;
  if (t !== 0 && t !== r && !(t & s) && (s = r & -r, i = t & -t, s >= i || s === 16 && (i & 4194240) !== 0)) return t;
  if (r & 4 && (r |= n & 16), t = e.entangledLanes, t !== 0) for (e = e.entanglements, t &= r; 0 < t; ) n = 31 - nn(t), s = 1 << n, r |= e[n], t &= ~s;
  return r;
}
function xy(e, t) {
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
function ky(e, t) {
  for (var n = e.suspendedLanes, r = e.pingedLanes, s = e.expirationTimes, i = e.pendingLanes; 0 < i; ) {
    var o = 31 - nn(i), l = 1 << o, c = s[o];
    c === -1 ? (!(l & n) || l & r) && (s[o] = xy(l, t)) : c <= t && (e.expiredLanes |= l), i &= ~l;
  }
}
function kc(e) {
  return e = e.pendingLanes & -1073741825, e !== 0 ? e : e & 1073741824 ? 1073741824 : 0;
}
function um() {
  var e = Ji;
  return Ji <<= 1, !(Ji & 4194240) && (Ji = 64), e;
}
function xl(e) {
  for (var t = [], n = 0; 31 > n; n++) t.push(e);
  return t;
}
function Oi(e, t, n) {
  e.pendingLanes |= t, t !== 536870912 && (e.suspendedLanes = 0, e.pingedLanes = 0), e = e.eventTimes, t = 31 - nn(t), e[t] = n;
}
function wy(e, t) {
  var n = e.pendingLanes & ~t;
  e.pendingLanes = t, e.suspendedLanes = 0, e.pingedLanes = 0, e.expiredLanes &= t, e.mutableReadLanes &= t, e.entangledLanes &= t, t = e.entanglements;
  var r = e.eventTimes;
  for (e = e.expirationTimes; 0 < n; ) {
    var s = 31 - nn(n), i = 1 << s;
    t[s] = 0, r[s] = -1, e[s] = -1, n &= ~i;
  }
}
function $u(e, t) {
  var n = e.entangledLanes |= t;
  for (e = e.entanglements; n; ) {
    var r = 31 - nn(n), s = 1 << r;
    s & t | e[r] & t && (e[r] |= t), n &= ~s;
  }
}
var je = 0;
function dm(e) {
  return e &= -e, 1 < e ? 4 < e ? e & 268435455 ? 16 : 536870912 : 4 : 1;
}
var fm, Su, hm, pm, mm, wc = !1, Xi = [], qn = null, Xn = null, er = null, ki = /* @__PURE__ */ new Map(), wi = /* @__PURE__ */ new Map(), Gn = [], vy = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset submit".split(" ");
function qd(e, t) {
  switch (e) {
    case "focusin":
    case "focusout":
      qn = null;
      break;
    case "dragenter":
    case "dragleave":
      Xn = null;
      break;
    case "mouseover":
    case "mouseout":
      er = null;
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
function Rs(e, t, n, r, s, i) {
  return e === null || e.nativeEvent !== i ? (e = { blockedOn: t, domEventName: n, eventSystemFlags: r, nativeEvent: i, targetContainers: [s] }, t !== null && (t = Wi(t), t !== null && Su(t)), e) : (e.eventSystemFlags |= r, t = e.targetContainers, s !== null && t.indexOf(s) === -1 && t.push(s), e);
}
function by(e, t, n, r, s) {
  switch (t) {
    case "focusin":
      return qn = Rs(qn, e, t, n, r, s), !0;
    case "dragenter":
      return Xn = Rs(Xn, e, t, n, r, s), !0;
    case "mouseover":
      return er = Rs(er, e, t, n, r, s), !0;
    case "pointerover":
      var i = s.pointerId;
      return ki.set(i, Rs(ki.get(i) || null, e, t, n, r, s)), !0;
    case "gotpointercapture":
      return i = s.pointerId, wi.set(i, Rs(wi.get(i) || null, e, t, n, r, s)), !0;
  }
  return !1;
}
function gm(e) {
  var t = jr(e.target);
  if (t !== null) {
    var n = Wr(t);
    if (n !== null) {
      if (t = n.tag, t === 13) {
        if (t = sm(n), t !== null) {
          e.blockedOn = t, mm(e.priority, function() {
            hm(n);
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
function Ma(e) {
  if (e.blockedOn !== null) return !1;
  for (var t = e.targetContainers; 0 < t.length; ) {
    var n = vc(e.domEventName, e.eventSystemFlags, t[0], e.nativeEvent);
    if (n === null) {
      n = e.nativeEvent;
      var r = new n.constructor(n.type, n);
      mc = r, n.target.dispatchEvent(r), mc = null;
    } else return t = Wi(n), t !== null && Su(t), e.blockedOn = n, !1;
    t.shift();
  }
  return !0;
}
function Xd(e, t, n) {
  Ma(e) && n.delete(t);
}
function jy() {
  wc = !1, qn !== null && Ma(qn) && (qn = null), Xn !== null && Ma(Xn) && (Xn = null), er !== null && Ma(er) && (er = null), ki.forEach(Xd), wi.forEach(Xd);
}
function _s(e, t) {
  e.blockedOn === t && (e.blockedOn = null, wc || (wc = !0, Pt.unstable_scheduleCallback(Pt.unstable_NormalPriority, jy)));
}
function vi(e) {
  function t(s) {
    return _s(s, e);
  }
  if (0 < Xi.length) {
    _s(Xi[0], e);
    for (var n = 1; n < Xi.length; n++) {
      var r = Xi[n];
      r.blockedOn === e && (r.blockedOn = null);
    }
  }
  for (qn !== null && _s(qn, e), Xn !== null && _s(Xn, e), er !== null && _s(er, e), ki.forEach(t), wi.forEach(t), n = 0; n < Gn.length; n++) r = Gn[n], r.blockedOn === e && (r.blockedOn = null);
  for (; 0 < Gn.length && (n = Gn[0], n.blockedOn === null); ) gm(n), n.blockedOn === null && Gn.shift();
}
var ps = zn.ReactCurrentBatchConfig, no = !0;
function $y(e, t, n, r) {
  var s = je, i = ps.transition;
  ps.transition = null;
  try {
    je = 1, Mu(e, t, n, r);
  } finally {
    je = s, ps.transition = i;
  }
}
function Sy(e, t, n, r) {
  var s = je, i = ps.transition;
  ps.transition = null;
  try {
    je = 4, Mu(e, t, n, r);
  } finally {
    je = s, ps.transition = i;
  }
}
function Mu(e, t, n, r) {
  if (no) {
    var s = vc(e, t, n, r);
    if (s === null) El(e, t, r, ro, n), qd(e, r);
    else if (by(s, e, t, n, r)) r.stopPropagation();
    else if (qd(e, r), t & 4 && -1 < vy.indexOf(e)) {
      for (; s !== null; ) {
        var i = Wi(s);
        if (i !== null && fm(i), i = vc(e, t, n, r), i === null && El(e, t, r, ro, n), i === s) break;
        s = i;
      }
      s !== null && r.stopPropagation();
    } else El(e, t, r, null, n);
  }
}
var ro = null;
function vc(e, t, n, r) {
  if (ro = null, e = bu(r), e = jr(e), e !== null) if (t = Wr(e), t === null) e = null;
  else if (n = t.tag, n === 13) {
    if (e = sm(t), e !== null) return e;
    e = null;
  } else if (n === 3) {
    if (t.stateNode.current.memoizedState.isDehydrated) return t.tag === 3 ? t.stateNode.containerInfo : null;
    e = null;
  } else t !== e && (e = null);
  return ro = e, null;
}
function ym(e) {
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
      switch (fy()) {
        case ju:
          return 1;
        case lm:
          return 4;
        case eo:
        case hy:
          return 16;
        case cm:
          return 536870912;
        default:
          return 16;
      }
    default:
      return 16;
  }
}
var Vn = null, Cu = null, Ca = null;
function xm() {
  if (Ca) return Ca;
  var e, t = Cu, n = t.length, r, s = "value" in Vn ? Vn.value : Vn.textContent, i = s.length;
  for (e = 0; e < n && t[e] === s[e]; e++) ;
  var o = n - e;
  for (r = 1; r <= o && t[n - r] === s[i - r]; r++) ;
  return Ca = s.slice(e, 1 < r ? 1 - r : void 0);
}
function Ea(e) {
  var t = e.keyCode;
  return "charCode" in e ? (e = e.charCode, e === 0 && t === 13 && (e = 13)) : e = t, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
}
function ea() {
  return !0;
}
function ef() {
  return !1;
}
function Bt(e) {
  function t(n, r, s, i, o) {
    this._reactName = n, this._targetInst = s, this.type = r, this.nativeEvent = i, this.target = o, this.currentTarget = null;
    for (var l in e) e.hasOwnProperty(l) && (n = e[l], this[l] = n ? n(i) : i[l]);
    return this.isDefaultPrevented = (i.defaultPrevented != null ? i.defaultPrevented : i.returnValue === !1) ? ea : ef, this.isPropagationStopped = ef, this;
  }
  return ze(t.prototype, { preventDefault: function() {
    this.defaultPrevented = !0;
    var n = this.nativeEvent;
    n && (n.preventDefault ? n.preventDefault() : typeof n.returnValue != "unknown" && (n.returnValue = !1), this.isDefaultPrevented = ea);
  }, stopPropagation: function() {
    var n = this.nativeEvent;
    n && (n.stopPropagation ? n.stopPropagation() : typeof n.cancelBubble != "unknown" && (n.cancelBubble = !0), this.isPropagationStopped = ea);
  }, persist: function() {
  }, isPersistent: ea }), t;
}
var Ss = { eventPhase: 0, bubbles: 0, cancelable: 0, timeStamp: function(e) {
  return e.timeStamp || Date.now();
}, defaultPrevented: 0, isTrusted: 0 }, Eu = Bt(Ss), Bi = ze({}, Ss, { view: 0, detail: 0 }), My = Bt(Bi), kl, wl, Ds, Wo = ze({}, Bi, { screenX: 0, screenY: 0, clientX: 0, clientY: 0, pageX: 0, pageY: 0, ctrlKey: 0, shiftKey: 0, altKey: 0, metaKey: 0, getModifierState: Lu, button: 0, buttons: 0, relatedTarget: function(e) {
  return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget;
}, movementX: function(e) {
  return "movementX" in e ? e.movementX : (e !== Ds && (Ds && e.type === "mousemove" ? (kl = e.screenX - Ds.screenX, wl = e.screenY - Ds.screenY) : wl = kl = 0, Ds = e), kl);
}, movementY: function(e) {
  return "movementY" in e ? e.movementY : wl;
} }), tf = Bt(Wo), Cy = ze({}, Wo, { dataTransfer: 0 }), Ey = Bt(Cy), Ly = ze({}, Bi, { relatedTarget: 0 }), vl = Bt(Ly), Ny = ze({}, Ss, { animationName: 0, elapsedTime: 0, pseudoElement: 0 }), Ty = Bt(Ny), Ay = ze({}, Ss, { clipboardData: function(e) {
  return "clipboardData" in e ? e.clipboardData : window.clipboardData;
} }), Fy = Bt(Ay), Iy = ze({}, Ss, { data: 0 }), nf = Bt(Iy), zy = {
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
}, Ry = {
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
}, _y = { Alt: "altKey", Control: "ctrlKey", Meta: "metaKey", Shift: "shiftKey" };
function Dy(e) {
  var t = this.nativeEvent;
  return t.getModifierState ? t.getModifierState(e) : (e = _y[e]) ? !!t[e] : !1;
}
function Lu() {
  return Dy;
}
var Py = ze({}, Bi, { key: function(e) {
  if (e.key) {
    var t = zy[e.key] || e.key;
    if (t !== "Unidentified") return t;
  }
  return e.type === "keypress" ? (e = Ea(e), e === 13 ? "Enter" : String.fromCharCode(e)) : e.type === "keydown" || e.type === "keyup" ? Ry[e.keyCode] || "Unidentified" : "";
}, code: 0, location: 0, ctrlKey: 0, shiftKey: 0, altKey: 0, metaKey: 0, repeat: 0, locale: 0, getModifierState: Lu, charCode: function(e) {
  return e.type === "keypress" ? Ea(e) : 0;
}, keyCode: function(e) {
  return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
}, which: function(e) {
  return e.type === "keypress" ? Ea(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
} }), Oy = Bt(Py), By = ze({}, Wo, { pointerId: 0, width: 0, height: 0, pressure: 0, tangentialPressure: 0, tiltX: 0, tiltY: 0, twist: 0, pointerType: 0, isPrimary: 0 }), rf = Bt(By), Wy = ze({}, Bi, { touches: 0, targetTouches: 0, changedTouches: 0, altKey: 0, metaKey: 0, ctrlKey: 0, shiftKey: 0, getModifierState: Lu }), Ky = Bt(Wy), Hy = ze({}, Ss, { propertyName: 0, elapsedTime: 0, pseudoElement: 0 }), Uy = Bt(Hy), Gy = ze({}, Wo, {
  deltaX: function(e) {
    return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
  },
  deltaY: function(e) {
    return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
  },
  deltaZ: 0,
  deltaMode: 0
}), Zy = Bt(Gy), Vy = [9, 13, 27, 32], Nu = En && "CompositionEvent" in window, ii = null;
En && "documentMode" in document && (ii = document.documentMode);
var Qy = En && "TextEvent" in window && !ii, km = En && (!Nu || ii && 8 < ii && 11 >= ii), sf = " ", af = !1;
function wm(e, t) {
  switch (e) {
    case "keyup":
      return Vy.indexOf(t.keyCode) !== -1;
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
function vm(e) {
  return e = e.detail, typeof e == "object" && "data" in e ? e.data : null;
}
var Xr = !1;
function Yy(e, t) {
  switch (e) {
    case "compositionend":
      return vm(t);
    case "keypress":
      return t.which !== 32 ? null : (af = !0, sf);
    case "textInput":
      return e = t.data, e === sf && af ? null : e;
    default:
      return null;
  }
}
function Jy(e, t) {
  if (Xr) return e === "compositionend" || !Nu && wm(e, t) ? (e = xm(), Ca = Cu = Vn = null, Xr = !1, e) : null;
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
      return km && t.locale !== "ko" ? null : t.data;
    default:
      return null;
  }
}
var qy = { color: !0, date: !0, datetime: !0, "datetime-local": !0, email: !0, month: !0, number: !0, password: !0, range: !0, search: !0, tel: !0, text: !0, time: !0, url: !0, week: !0 };
function of(e) {
  var t = e && e.nodeName && e.nodeName.toLowerCase();
  return t === "input" ? !!qy[e.type] : t === "textarea";
}
function bm(e, t, n, r) {
  Xp(r), t = so(t, "onChange"), 0 < t.length && (n = new Eu("onChange", "change", null, n, r), e.push({ event: n, listeners: t }));
}
var ai = null, bi = null;
function Xy(e) {
  Fm(e, 0);
}
function Ko(e) {
  var t = ns(e);
  if (Gp(t)) return e;
}
function e2(e, t) {
  if (e === "change") return t;
}
var jm = !1;
if (En) {
  var bl;
  if (En) {
    var jl = "oninput" in document;
    if (!jl) {
      var lf = document.createElement("div");
      lf.setAttribute("oninput", "return;"), jl = typeof lf.oninput == "function";
    }
    bl = jl;
  } else bl = !1;
  jm = bl && (!document.documentMode || 9 < document.documentMode);
}
function cf() {
  ai && (ai.detachEvent("onpropertychange", $m), bi = ai = null);
}
function $m(e) {
  if (e.propertyName === "value" && Ko(bi)) {
    var t = [];
    bm(t, bi, e, bu(e)), rm(Xy, t);
  }
}
function t2(e, t, n) {
  e === "focusin" ? (cf(), ai = t, bi = n, ai.attachEvent("onpropertychange", $m)) : e === "focusout" && cf();
}
function n2(e) {
  if (e === "selectionchange" || e === "keyup" || e === "keydown") return Ko(bi);
}
function r2(e, t) {
  if (e === "click") return Ko(t);
}
function s2(e, t) {
  if (e === "input" || e === "change") return Ko(t);
}
function i2(e, t) {
  return e === t && (e !== 0 || 1 / e === 1 / t) || e !== e && t !== t;
}
var sn = typeof Object.is == "function" ? Object.is : i2;
function ji(e, t) {
  if (sn(e, t)) return !0;
  if (typeof e != "object" || e === null || typeof t != "object" || t === null) return !1;
  var n = Object.keys(e), r = Object.keys(t);
  if (n.length !== r.length) return !1;
  for (r = 0; r < n.length; r++) {
    var s = n[r];
    if (!rc.call(t, s) || !sn(e[s], t[s])) return !1;
  }
  return !0;
}
function uf(e) {
  for (; e && e.firstChild; ) e = e.firstChild;
  return e;
}
function df(e, t) {
  var n = uf(e);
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
    n = uf(n);
  }
}
function Sm(e, t) {
  return e && t ? e === t ? !0 : e && e.nodeType === 3 ? !1 : t && t.nodeType === 3 ? Sm(e, t.parentNode) : "contains" in e ? e.contains(t) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(t) & 16) : !1 : !1;
}
function Mm() {
  for (var e = window, t = Ja(); t instanceof e.HTMLIFrameElement; ) {
    try {
      var n = typeof t.contentWindow.location.href == "string";
    } catch {
      n = !1;
    }
    if (n) e = t.contentWindow;
    else break;
    t = Ja(e.document);
  }
  return t;
}
function Tu(e) {
  var t = e && e.nodeName && e.nodeName.toLowerCase();
  return t && (t === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || t === "textarea" || e.contentEditable === "true");
}
function a2(e) {
  var t = Mm(), n = e.focusedElem, r = e.selectionRange;
  if (t !== n && n && n.ownerDocument && Sm(n.ownerDocument.documentElement, n)) {
    if (r !== null && Tu(n)) {
      if (t = r.start, e = r.end, e === void 0 && (e = t), "selectionStart" in n) n.selectionStart = t, n.selectionEnd = Math.min(e, n.value.length);
      else if (e = (t = n.ownerDocument || document) && t.defaultView || window, e.getSelection) {
        e = e.getSelection();
        var s = n.textContent.length, i = Math.min(r.start, s);
        r = r.end === void 0 ? i : Math.min(r.end, s), !e.extend && i > r && (s = r, r = i, i = s), s = df(n, i);
        var o = df(
          n,
          r
        );
        s && o && (e.rangeCount !== 1 || e.anchorNode !== s.node || e.anchorOffset !== s.offset || e.focusNode !== o.node || e.focusOffset !== o.offset) && (t = t.createRange(), t.setStart(s.node, s.offset), e.removeAllRanges(), i > r ? (e.addRange(t), e.extend(o.node, o.offset)) : (t.setEnd(o.node, o.offset), e.addRange(t)));
      }
    }
    for (t = [], e = n; e = e.parentNode; ) e.nodeType === 1 && t.push({ element: e, left: e.scrollLeft, top: e.scrollTop });
    for (typeof n.focus == "function" && n.focus(), n = 0; n < t.length; n++) e = t[n], e.element.scrollLeft = e.left, e.element.scrollTop = e.top;
  }
}
var o2 = En && "documentMode" in document && 11 >= document.documentMode, es = null, bc = null, oi = null, jc = !1;
function ff(e, t, n) {
  var r = n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
  jc || es == null || es !== Ja(r) || (r = es, "selectionStart" in r && Tu(r) ? r = { start: r.selectionStart, end: r.selectionEnd } : (r = (r.ownerDocument && r.ownerDocument.defaultView || window).getSelection(), r = { anchorNode: r.anchorNode, anchorOffset: r.anchorOffset, focusNode: r.focusNode, focusOffset: r.focusOffset }), oi && ji(oi, r) || (oi = r, r = so(bc, "onSelect"), 0 < r.length && (t = new Eu("onSelect", "select", null, t, n), e.push({ event: t, listeners: r }), t.target = es)));
}
function ta(e, t) {
  var n = {};
  return n[e.toLowerCase()] = t.toLowerCase(), n["Webkit" + e] = "webkit" + t, n["Moz" + e] = "moz" + t, n;
}
var ts = { animationend: ta("Animation", "AnimationEnd"), animationiteration: ta("Animation", "AnimationIteration"), animationstart: ta("Animation", "AnimationStart"), transitionend: ta("Transition", "TransitionEnd") }, $l = {}, Cm = {};
En && (Cm = document.createElement("div").style, "AnimationEvent" in window || (delete ts.animationend.animation, delete ts.animationiteration.animation, delete ts.animationstart.animation), "TransitionEvent" in window || delete ts.transitionend.transition);
function Ho(e) {
  if ($l[e]) return $l[e];
  if (!ts[e]) return e;
  var t = ts[e], n;
  for (n in t) if (t.hasOwnProperty(n) && n in Cm) return $l[e] = t[n];
  return e;
}
var Em = Ho("animationend"), Lm = Ho("animationiteration"), Nm = Ho("animationstart"), Tm = Ho("transitionend"), Am = /* @__PURE__ */ new Map(), hf = "abort auxClick cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");
function cr(e, t) {
  Am.set(e, t), Br(t, [e]);
}
for (var Sl = 0; Sl < hf.length; Sl++) {
  var Ml = hf[Sl], l2 = Ml.toLowerCase(), c2 = Ml[0].toUpperCase() + Ml.slice(1);
  cr(l2, "on" + c2);
}
cr(Em, "onAnimationEnd");
cr(Lm, "onAnimationIteration");
cr(Nm, "onAnimationStart");
cr("dblclick", "onDoubleClick");
cr("focusin", "onFocus");
cr("focusout", "onBlur");
cr(Tm, "onTransitionEnd");
ys("onMouseEnter", ["mouseout", "mouseover"]);
ys("onMouseLeave", ["mouseout", "mouseover"]);
ys("onPointerEnter", ["pointerout", "pointerover"]);
ys("onPointerLeave", ["pointerout", "pointerover"]);
Br("onChange", "change click focusin focusout input keydown keyup selectionchange".split(" "));
Br("onSelect", "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" "));
Br("onBeforeInput", ["compositionend", "keypress", "textInput", "paste"]);
Br("onCompositionEnd", "compositionend focusout keydown keypress keyup mousedown".split(" "));
Br("onCompositionStart", "compositionstart focusout keydown keypress keyup mousedown".split(" "));
Br("onCompositionUpdate", "compositionupdate focusout keydown keypress keyup mousedown".split(" "));
var Js = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "), u2 = new Set("cancel close invalid load scroll toggle".split(" ").concat(Js));
function pf(e, t, n) {
  var r = e.type || "unknown-event";
  e.currentTarget = n, ly(r, t, void 0, e), e.currentTarget = null;
}
function Fm(e, t) {
  t = (t & 4) !== 0;
  for (var n = 0; n < e.length; n++) {
    var r = e[n], s = r.event;
    r = r.listeners;
    e: {
      var i = void 0;
      if (t) for (var o = r.length - 1; 0 <= o; o--) {
        var l = r[o], c = l.instance, u = l.currentTarget;
        if (l = l.listener, c !== i && s.isPropagationStopped()) break e;
        pf(s, l, u), i = c;
      }
      else for (o = 0; o < r.length; o++) {
        if (l = r[o], c = l.instance, u = l.currentTarget, l = l.listener, c !== i && s.isPropagationStopped()) break e;
        pf(s, l, u), i = c;
      }
    }
  }
  if (Xa) throw e = xc, Xa = !1, xc = null, e;
}
function Ee(e, t) {
  var n = t[Ec];
  n === void 0 && (n = t[Ec] = /* @__PURE__ */ new Set());
  var r = e + "__bubble";
  n.has(r) || (Im(t, e, 2, !1), n.add(r));
}
function Cl(e, t, n) {
  var r = 0;
  t && (r |= 4), Im(n, e, r, t);
}
var na = "_reactListening" + Math.random().toString(36).slice(2);
function $i(e) {
  if (!e[na]) {
    e[na] = !0, Bp.forEach(function(n) {
      n !== "selectionchange" && (u2.has(n) || Cl(n, !1, e), Cl(n, !0, e));
    });
    var t = e.nodeType === 9 ? e : e.ownerDocument;
    t === null || t[na] || (t[na] = !0, Cl("selectionchange", !1, t));
  }
}
function Im(e, t, n, r) {
  switch (ym(t)) {
    case 1:
      var s = $y;
      break;
    case 4:
      s = Sy;
      break;
    default:
      s = Mu;
  }
  n = s.bind(null, t, n, e), s = void 0, !yc || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (s = !0), r ? s !== void 0 ? e.addEventListener(t, n, { capture: !0, passive: s }) : e.addEventListener(t, n, !0) : s !== void 0 ? e.addEventListener(t, n, { passive: s }) : e.addEventListener(t, n, !1);
}
function El(e, t, n, r, s) {
  var i = r;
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
        if (o = jr(l), o === null) return;
        if (c = o.tag, c === 5 || c === 6) {
          r = i = o;
          continue e;
        }
        l = l.parentNode;
      }
    }
    r = r.return;
  }
  rm(function() {
    var u = i, f = bu(n), h = [];
    e: {
      var d = Am.get(e);
      if (d !== void 0) {
        var g = Eu, y = e;
        switch (e) {
          case "keypress":
            if (Ea(n) === 0) break e;
          case "keydown":
          case "keyup":
            g = Oy;
            break;
          case "focusin":
            y = "focus", g = vl;
            break;
          case "focusout":
            y = "blur", g = vl;
            break;
          case "beforeblur":
          case "afterblur":
            g = vl;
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
            g = tf;
            break;
          case "drag":
          case "dragend":
          case "dragenter":
          case "dragexit":
          case "dragleave":
          case "dragover":
          case "dragstart":
          case "drop":
            g = Ey;
            break;
          case "touchcancel":
          case "touchend":
          case "touchmove":
          case "touchstart":
            g = Ky;
            break;
          case Em:
          case Lm:
          case Nm:
            g = Ty;
            break;
          case Tm:
            g = Uy;
            break;
          case "scroll":
            g = My;
            break;
          case "wheel":
            g = Zy;
            break;
          case "copy":
          case "cut":
          case "paste":
            g = Fy;
            break;
          case "gotpointercapture":
          case "lostpointercapture":
          case "pointercancel":
          case "pointerdown":
          case "pointermove":
          case "pointerout":
          case "pointerover":
          case "pointerup":
            g = rf;
        }
        var p = (t & 4) !== 0, w = !p && e === "scroll", m = p ? d !== null ? d + "Capture" : null : d;
        p = [];
        for (var x = u, k; x !== null; ) {
          k = x;
          var M = k.stateNode;
          if (k.tag === 5 && M !== null && (k = M, m !== null && (M = xi(x, m), M != null && p.push(Si(x, M, k)))), w) break;
          x = x.return;
        }
        0 < p.length && (d = new g(d, y, null, n, f), h.push({ event: d, listeners: p }));
      }
    }
    if (!(t & 7)) {
      e: {
        if (d = e === "mouseover" || e === "pointerover", g = e === "mouseout" || e === "pointerout", d && n !== mc && (y = n.relatedTarget || n.fromElement) && (jr(y) || y[Ln])) break e;
        if ((g || d) && (d = f.window === f ? f : (d = f.ownerDocument) ? d.defaultView || d.parentWindow : window, g ? (y = n.relatedTarget || n.toElement, g = u, y = y ? jr(y) : null, y !== null && (w = Wr(y), y !== w || y.tag !== 5 && y.tag !== 6) && (y = null)) : (g = null, y = u), g !== y)) {
          if (p = tf, M = "onMouseLeave", m = "onMouseEnter", x = "mouse", (e === "pointerout" || e === "pointerover") && (p = rf, M = "onPointerLeave", m = "onPointerEnter", x = "pointer"), w = g == null ? d : ns(g), k = y == null ? d : ns(y), d = new p(M, x + "leave", g, n, f), d.target = w, d.relatedTarget = k, M = null, jr(f) === u && (p = new p(m, x + "enter", y, n, f), p.target = k, p.relatedTarget = w, M = p), w = M, g && y) t: {
            for (p = g, m = y, x = 0, k = p; k; k = Ur(k)) x++;
            for (k = 0, M = m; M; M = Ur(M)) k++;
            for (; 0 < x - k; ) p = Ur(p), x--;
            for (; 0 < k - x; ) m = Ur(m), k--;
            for (; x--; ) {
              if (p === m || m !== null && p === m.alternate) break t;
              p = Ur(p), m = Ur(m);
            }
            p = null;
          }
          else p = null;
          g !== null && mf(h, d, g, p, !1), y !== null && w !== null && mf(h, w, y, p, !0);
        }
      }
      e: {
        if (d = u ? ns(u) : window, g = d.nodeName && d.nodeName.toLowerCase(), g === "select" || g === "input" && d.type === "file") var S = e2;
        else if (of(d)) if (jm) S = s2;
        else {
          S = n2;
          var L = t2;
        }
        else (g = d.nodeName) && g.toLowerCase() === "input" && (d.type === "checkbox" || d.type === "radio") && (S = r2);
        if (S && (S = S(e, u))) {
          bm(h, S, n, f);
          break e;
        }
        L && L(e, d, u), e === "focusout" && (L = d._wrapperState) && L.controlled && d.type === "number" && uc(d, "number", d.value);
      }
      switch (L = u ? ns(u) : window, e) {
        case "focusin":
          (of(L) || L.contentEditable === "true") && (es = L, bc = u, oi = null);
          break;
        case "focusout":
          oi = bc = es = null;
          break;
        case "mousedown":
          jc = !0;
          break;
        case "contextmenu":
        case "mouseup":
        case "dragend":
          jc = !1, ff(h, n, f);
          break;
        case "selectionchange":
          if (o2) break;
        case "keydown":
        case "keyup":
          ff(h, n, f);
      }
      var z;
      if (Nu) e: {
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
      else Xr ? wm(e, n) && (N = "onCompositionEnd") : e === "keydown" && n.keyCode === 229 && (N = "onCompositionStart");
      N && (km && n.locale !== "ko" && (Xr || N !== "onCompositionStart" ? N === "onCompositionEnd" && Xr && (z = xm()) : (Vn = f, Cu = "value" in Vn ? Vn.value : Vn.textContent, Xr = !0)), L = so(u, N), 0 < L.length && (N = new nf(N, e, null, n, f), h.push({ event: N, listeners: L }), z ? N.data = z : (z = vm(n), z !== null && (N.data = z)))), (z = Qy ? Yy(e, n) : Jy(e, n)) && (u = so(u, "onBeforeInput"), 0 < u.length && (f = new nf("onBeforeInput", "beforeinput", null, n, f), h.push({ event: f, listeners: u }), f.data = z));
    }
    Fm(h, t);
  });
}
function Si(e, t, n) {
  return { instance: e, listener: t, currentTarget: n };
}
function so(e, t) {
  for (var n = t + "Capture", r = []; e !== null; ) {
    var s = e, i = s.stateNode;
    s.tag === 5 && i !== null && (s = i, i = xi(e, n), i != null && r.unshift(Si(e, i, s)), i = xi(e, t), i != null && r.push(Si(e, i, s))), e = e.return;
  }
  return r;
}
function Ur(e) {
  if (e === null) return null;
  do
    e = e.return;
  while (e && e.tag !== 5);
  return e || null;
}
function mf(e, t, n, r, s) {
  for (var i = t._reactName, o = []; n !== null && n !== r; ) {
    var l = n, c = l.alternate, u = l.stateNode;
    if (c !== null && c === r) break;
    l.tag === 5 && u !== null && (l = u, s ? (c = xi(n, i), c != null && o.unshift(Si(n, c, l))) : s || (c = xi(n, i), c != null && o.push(Si(n, c, l)))), n = n.return;
  }
  o.length !== 0 && e.push({ event: t, listeners: o });
}
var d2 = /\r\n?/g, f2 = /\u0000|\uFFFD/g;
function gf(e) {
  return (typeof e == "string" ? e : "" + e).replace(d2, `
`).replace(f2, "");
}
function ra(e, t, n) {
  if (t = gf(t), gf(e) !== t && n) throw Error(W(425));
}
function io() {
}
var $c = null, Sc = null;
function Mc(e, t) {
  return e === "textarea" || e === "noscript" || typeof t.children == "string" || typeof t.children == "number" || typeof t.dangerouslySetInnerHTML == "object" && t.dangerouslySetInnerHTML !== null && t.dangerouslySetInnerHTML.__html != null;
}
var Cc = typeof setTimeout == "function" ? setTimeout : void 0, h2 = typeof clearTimeout == "function" ? clearTimeout : void 0, yf = typeof Promise == "function" ? Promise : void 0, p2 = typeof queueMicrotask == "function" ? queueMicrotask : typeof yf < "u" ? function(e) {
  return yf.resolve(null).then(e).catch(m2);
} : Cc;
function m2(e) {
  setTimeout(function() {
    throw e;
  });
}
function Ll(e, t) {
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
function tr(e) {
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
function xf(e) {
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
var Ms = Math.random().toString(36).slice(2), pn = "__reactFiber$" + Ms, Mi = "__reactProps$" + Ms, Ln = "__reactContainer$" + Ms, Ec = "__reactEvents$" + Ms, g2 = "__reactListeners$" + Ms, y2 = "__reactHandles$" + Ms;
function jr(e) {
  var t = e[pn];
  if (t) return t;
  for (var n = e.parentNode; n; ) {
    if (t = n[Ln] || n[pn]) {
      if (n = t.alternate, t.child !== null || n !== null && n.child !== null) for (e = xf(e); e !== null; ) {
        if (n = e[pn]) return n;
        e = xf(e);
      }
      return t;
    }
    e = n, n = e.parentNode;
  }
  return null;
}
function Wi(e) {
  return e = e[pn] || e[Ln], !e || e.tag !== 5 && e.tag !== 6 && e.tag !== 13 && e.tag !== 3 ? null : e;
}
function ns(e) {
  if (e.tag === 5 || e.tag === 6) return e.stateNode;
  throw Error(W(33));
}
function Uo(e) {
  return e[Mi] || null;
}
var Lc = [], rs = -1;
function ur(e) {
  return { current: e };
}
function Ne(e) {
  0 > rs || (e.current = Lc[rs], Lc[rs] = null, rs--);
}
function Ce(e, t) {
  rs++, Lc[rs] = e.current, e.current = t;
}
var lr = {}, ot = ur(lr), jt = ur(!1), Ir = lr;
function xs(e, t) {
  var n = e.type.contextTypes;
  if (!n) return lr;
  var r = e.stateNode;
  if (r && r.__reactInternalMemoizedUnmaskedChildContext === t) return r.__reactInternalMemoizedMaskedChildContext;
  var s = {}, i;
  for (i in n) s[i] = t[i];
  return r && (e = e.stateNode, e.__reactInternalMemoizedUnmaskedChildContext = t, e.__reactInternalMemoizedMaskedChildContext = s), s;
}
function $t(e) {
  return e = e.childContextTypes, e != null;
}
function ao() {
  Ne(jt), Ne(ot);
}
function kf(e, t, n) {
  if (ot.current !== lr) throw Error(W(168));
  Ce(ot, t), Ce(jt, n);
}
function zm(e, t, n) {
  var r = e.stateNode;
  if (t = t.childContextTypes, typeof r.getChildContext != "function") return n;
  r = r.getChildContext();
  for (var s in r) if (!(s in t)) throw Error(W(108, ty(e) || "Unknown", s));
  return ze({}, n, r);
}
function oo(e) {
  return e = (e = e.stateNode) && e.__reactInternalMemoizedMergedChildContext || lr, Ir = ot.current, Ce(ot, e), Ce(jt, jt.current), !0;
}
function wf(e, t, n) {
  var r = e.stateNode;
  if (!r) throw Error(W(169));
  n ? (e = zm(e, t, Ir), r.__reactInternalMemoizedMergedChildContext = e, Ne(jt), Ne(ot), Ce(ot, e)) : Ne(jt), Ce(jt, n);
}
var jn = null, Go = !1, Nl = !1;
function Rm(e) {
  jn === null ? jn = [e] : jn.push(e);
}
function x2(e) {
  Go = !0, Rm(e);
}
function dr() {
  if (!Nl && jn !== null) {
    Nl = !0;
    var e = 0, t = je;
    try {
      var n = jn;
      for (je = 1; e < n.length; e++) {
        var r = n[e];
        do
          r = r(!0);
        while (r !== null);
      }
      jn = null, Go = !1;
    } catch (s) {
      throw jn !== null && (jn = jn.slice(e + 1)), om(ju, dr), s;
    } finally {
      je = t, Nl = !1;
    }
  }
  return null;
}
var ss = [], is = 0, lo = null, co = 0, Ut = [], Gt = 0, zr = null, Sn = 1, Mn = "";
function pr(e, t) {
  ss[is++] = co, ss[is++] = lo, lo = e, co = t;
}
function _m(e, t, n) {
  Ut[Gt++] = Sn, Ut[Gt++] = Mn, Ut[Gt++] = zr, zr = e;
  var r = Sn;
  e = Mn;
  var s = 32 - nn(r) - 1;
  r &= ~(1 << s), n += 1;
  var i = 32 - nn(t) + s;
  if (30 < i) {
    var o = s - s % 5;
    i = (r & (1 << o) - 1).toString(32), r >>= o, s -= o, Sn = 1 << 32 - nn(t) + s | n << s | r, Mn = i + e;
  } else Sn = 1 << i | n << s | r, Mn = e;
}
function Au(e) {
  e.return !== null && (pr(e, 1), _m(e, 1, 0));
}
function Fu(e) {
  for (; e === lo; ) lo = ss[--is], ss[is] = null, co = ss[--is], ss[is] = null;
  for (; e === zr; ) zr = Ut[--Gt], Ut[Gt] = null, Mn = Ut[--Gt], Ut[Gt] = null, Sn = Ut[--Gt], Ut[Gt] = null;
}
var Dt = null, _t = null, Te = !1, en = null;
function Dm(e, t) {
  var n = Zt(5, null, null, 0);
  n.elementType = "DELETED", n.stateNode = t, n.return = e, t = e.deletions, t === null ? (e.deletions = [n], e.flags |= 16) : t.push(n);
}
function vf(e, t) {
  switch (e.tag) {
    case 5:
      var n = e.type;
      return t = t.nodeType !== 1 || n.toLowerCase() !== t.nodeName.toLowerCase() ? null : t, t !== null ? (e.stateNode = t, Dt = e, _t = tr(t.firstChild), !0) : !1;
    case 6:
      return t = e.pendingProps === "" || t.nodeType !== 3 ? null : t, t !== null ? (e.stateNode = t, Dt = e, _t = null, !0) : !1;
    case 13:
      return t = t.nodeType !== 8 ? null : t, t !== null ? (n = zr !== null ? { id: Sn, overflow: Mn } : null, e.memoizedState = { dehydrated: t, treeContext: n, retryLane: 1073741824 }, n = Zt(18, null, null, 0), n.stateNode = t, n.return = e, e.child = n, Dt = e, _t = null, !0) : !1;
    default:
      return !1;
  }
}
function Nc(e) {
  return (e.mode & 1) !== 0 && (e.flags & 128) === 0;
}
function Tc(e) {
  if (Te) {
    var t = _t;
    if (t) {
      var n = t;
      if (!vf(e, t)) {
        if (Nc(e)) throw Error(W(418));
        t = tr(n.nextSibling);
        var r = Dt;
        t && vf(e, t) ? Dm(r, n) : (e.flags = e.flags & -4097 | 2, Te = !1, Dt = e);
      }
    } else {
      if (Nc(e)) throw Error(W(418));
      e.flags = e.flags & -4097 | 2, Te = !1, Dt = e;
    }
  }
}
function bf(e) {
  for (e = e.return; e !== null && e.tag !== 5 && e.tag !== 3 && e.tag !== 13; ) e = e.return;
  Dt = e;
}
function sa(e) {
  if (e !== Dt) return !1;
  if (!Te) return bf(e), Te = !0, !1;
  var t;
  if ((t = e.tag !== 3) && !(t = e.tag !== 5) && (t = e.type, t = t !== "head" && t !== "body" && !Mc(e.type, e.memoizedProps)), t && (t = _t)) {
    if (Nc(e)) throw Pm(), Error(W(418));
    for (; t; ) Dm(e, t), t = tr(t.nextSibling);
  }
  if (bf(e), e.tag === 13) {
    if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(W(317));
    e: {
      for (e = e.nextSibling, t = 0; e; ) {
        if (e.nodeType === 8) {
          var n = e.data;
          if (n === "/$") {
            if (t === 0) {
              _t = tr(e.nextSibling);
              break e;
            }
            t--;
          } else n !== "$" && n !== "$!" && n !== "$?" || t++;
        }
        e = e.nextSibling;
      }
      _t = null;
    }
  } else _t = Dt ? tr(e.stateNode.nextSibling) : null;
  return !0;
}
function Pm() {
  for (var e = _t; e; ) e = tr(e.nextSibling);
}
function ks() {
  _t = Dt = null, Te = !1;
}
function Iu(e) {
  en === null ? en = [e] : en.push(e);
}
var k2 = zn.ReactCurrentBatchConfig;
function Ps(e, t, n) {
  if (e = n.ref, e !== null && typeof e != "function" && typeof e != "object") {
    if (n._owner) {
      if (n = n._owner, n) {
        if (n.tag !== 1) throw Error(W(309));
        var r = n.stateNode;
      }
      if (!r) throw Error(W(147, e));
      var s = r, i = "" + e;
      return t !== null && t.ref !== null && typeof t.ref == "function" && t.ref._stringRef === i ? t.ref : (t = function(o) {
        var l = s.refs;
        o === null ? delete l[i] : l[i] = o;
      }, t._stringRef = i, t);
    }
    if (typeof e != "string") throw Error(W(284));
    if (!n._owner) throw Error(W(290, e));
  }
  return e;
}
function ia(e, t) {
  throw e = Object.prototype.toString.call(t), Error(W(31, e === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : e));
}
function jf(e) {
  var t = e._init;
  return t(e._payload);
}
function Om(e) {
  function t(m, x) {
    if (e) {
      var k = m.deletions;
      k === null ? (m.deletions = [x], m.flags |= 16) : k.push(x);
    }
  }
  function n(m, x) {
    if (!e) return null;
    for (; x !== null; ) t(m, x), x = x.sibling;
    return null;
  }
  function r(m, x) {
    for (m = /* @__PURE__ */ new Map(); x !== null; ) x.key !== null ? m.set(x.key, x) : m.set(x.index, x), x = x.sibling;
    return m;
  }
  function s(m, x) {
    return m = ir(m, x), m.index = 0, m.sibling = null, m;
  }
  function i(m, x, k) {
    return m.index = k, e ? (k = m.alternate, k !== null ? (k = k.index, k < x ? (m.flags |= 2, x) : k) : (m.flags |= 2, x)) : (m.flags |= 1048576, x);
  }
  function o(m) {
    return e && m.alternate === null && (m.flags |= 2), m;
  }
  function l(m, x, k, M) {
    return x === null || x.tag !== 6 ? (x = _l(k, m.mode, M), x.return = m, x) : (x = s(x, k), x.return = m, x);
  }
  function c(m, x, k, M) {
    var S = k.type;
    return S === qr ? f(m, x, k.props.children, M, k.key) : x !== null && (x.elementType === S || typeof S == "object" && S !== null && S.$$typeof === Hn && jf(S) === x.type) ? (M = s(x, k.props), M.ref = Ps(m, x, k), M.return = m, M) : (M = za(k.type, k.key, k.props, null, m.mode, M), M.ref = Ps(m, x, k), M.return = m, M);
  }
  function u(m, x, k, M) {
    return x === null || x.tag !== 4 || x.stateNode.containerInfo !== k.containerInfo || x.stateNode.implementation !== k.implementation ? (x = Dl(k, m.mode, M), x.return = m, x) : (x = s(x, k.children || []), x.return = m, x);
  }
  function f(m, x, k, M, S) {
    return x === null || x.tag !== 7 ? (x = Fr(k, m.mode, M, S), x.return = m, x) : (x = s(x, k), x.return = m, x);
  }
  function h(m, x, k) {
    if (typeof x == "string" && x !== "" || typeof x == "number") return x = _l("" + x, m.mode, k), x.return = m, x;
    if (typeof x == "object" && x !== null) {
      switch (x.$$typeof) {
        case Vi:
          return k = za(x.type, x.key, x.props, null, m.mode, k), k.ref = Ps(m, null, x), k.return = m, k;
        case Jr:
          return x = Dl(x, m.mode, k), x.return = m, x;
        case Hn:
          var M = x._init;
          return h(m, M(x._payload), k);
      }
      if (Qs(x) || Is(x)) return x = Fr(x, m.mode, k, null), x.return = m, x;
      ia(m, x);
    }
    return null;
  }
  function d(m, x, k, M) {
    var S = x !== null ? x.key : null;
    if (typeof k == "string" && k !== "" || typeof k == "number") return S !== null ? null : l(m, x, "" + k, M);
    if (typeof k == "object" && k !== null) {
      switch (k.$$typeof) {
        case Vi:
          return k.key === S ? c(m, x, k, M) : null;
        case Jr:
          return k.key === S ? u(m, x, k, M) : null;
        case Hn:
          return S = k._init, d(
            m,
            x,
            S(k._payload),
            M
          );
      }
      if (Qs(k) || Is(k)) return S !== null ? null : f(m, x, k, M, null);
      ia(m, k);
    }
    return null;
  }
  function g(m, x, k, M, S) {
    if (typeof M == "string" && M !== "" || typeof M == "number") return m = m.get(k) || null, l(x, m, "" + M, S);
    if (typeof M == "object" && M !== null) {
      switch (M.$$typeof) {
        case Vi:
          return m = m.get(M.key === null ? k : M.key) || null, c(x, m, M, S);
        case Jr:
          return m = m.get(M.key === null ? k : M.key) || null, u(x, m, M, S);
        case Hn:
          var L = M._init;
          return g(m, x, k, L(M._payload), S);
      }
      if (Qs(M) || Is(M)) return m = m.get(k) || null, f(x, m, M, S, null);
      ia(x, M);
    }
    return null;
  }
  function y(m, x, k, M) {
    for (var S = null, L = null, z = x, N = x = 0, Q = null; z !== null && N < k.length; N++) {
      z.index > N ? (Q = z, z = null) : Q = z.sibling;
      var K = d(m, z, k[N], M);
      if (K === null) {
        z === null && (z = Q);
        break;
      }
      e && z && K.alternate === null && t(m, z), x = i(K, x, N), L === null ? S = K : L.sibling = K, L = K, z = Q;
    }
    if (N === k.length) return n(m, z), Te && pr(m, N), S;
    if (z === null) {
      for (; N < k.length; N++) z = h(m, k[N], M), z !== null && (x = i(z, x, N), L === null ? S = z : L.sibling = z, L = z);
      return Te && pr(m, N), S;
    }
    for (z = r(m, z); N < k.length; N++) Q = g(z, m, N, k[N], M), Q !== null && (e && Q.alternate !== null && z.delete(Q.key === null ? N : Q.key), x = i(Q, x, N), L === null ? S = Q : L.sibling = Q, L = Q);
    return e && z.forEach(function(O) {
      return t(m, O);
    }), Te && pr(m, N), S;
  }
  function p(m, x, k, M) {
    var S = Is(k);
    if (typeof S != "function") throw Error(W(150));
    if (k = S.call(k), k == null) throw Error(W(151));
    for (var L = S = null, z = x, N = x = 0, Q = null, K = k.next(); z !== null && !K.done; N++, K = k.next()) {
      z.index > N ? (Q = z, z = null) : Q = z.sibling;
      var O = d(m, z, K.value, M);
      if (O === null) {
        z === null && (z = Q);
        break;
      }
      e && z && O.alternate === null && t(m, z), x = i(O, x, N), L === null ? S = O : L.sibling = O, L = O, z = Q;
    }
    if (K.done) return n(
      m,
      z
    ), Te && pr(m, N), S;
    if (z === null) {
      for (; !K.done; N++, K = k.next()) K = h(m, K.value, M), K !== null && (x = i(K, x, N), L === null ? S = K : L.sibling = K, L = K);
      return Te && pr(m, N), S;
    }
    for (z = r(m, z); !K.done; N++, K = k.next()) K = g(z, m, N, K.value, M), K !== null && (e && K.alternate !== null && z.delete(K.key === null ? N : K.key), x = i(K, x, N), L === null ? S = K : L.sibling = K, L = K);
    return e && z.forEach(function(se) {
      return t(m, se);
    }), Te && pr(m, N), S;
  }
  function w(m, x, k, M) {
    if (typeof k == "object" && k !== null && k.type === qr && k.key === null && (k = k.props.children), typeof k == "object" && k !== null) {
      switch (k.$$typeof) {
        case Vi:
          e: {
            for (var S = k.key, L = x; L !== null; ) {
              if (L.key === S) {
                if (S = k.type, S === qr) {
                  if (L.tag === 7) {
                    n(m, L.sibling), x = s(L, k.props.children), x.return = m, m = x;
                    break e;
                  }
                } else if (L.elementType === S || typeof S == "object" && S !== null && S.$$typeof === Hn && jf(S) === L.type) {
                  n(m, L.sibling), x = s(L, k.props), x.ref = Ps(m, L, k), x.return = m, m = x;
                  break e;
                }
                n(m, L);
                break;
              } else t(m, L);
              L = L.sibling;
            }
            k.type === qr ? (x = Fr(k.props.children, m.mode, M, k.key), x.return = m, m = x) : (M = za(k.type, k.key, k.props, null, m.mode, M), M.ref = Ps(m, x, k), M.return = m, m = M);
          }
          return o(m);
        case Jr:
          e: {
            for (L = k.key; x !== null; ) {
              if (x.key === L) if (x.tag === 4 && x.stateNode.containerInfo === k.containerInfo && x.stateNode.implementation === k.implementation) {
                n(m, x.sibling), x = s(x, k.children || []), x.return = m, m = x;
                break e;
              } else {
                n(m, x);
                break;
              }
              else t(m, x);
              x = x.sibling;
            }
            x = Dl(k, m.mode, M), x.return = m, m = x;
          }
          return o(m);
        case Hn:
          return L = k._init, w(m, x, L(k._payload), M);
      }
      if (Qs(k)) return y(m, x, k, M);
      if (Is(k)) return p(m, x, k, M);
      ia(m, k);
    }
    return typeof k == "string" && k !== "" || typeof k == "number" ? (k = "" + k, x !== null && x.tag === 6 ? (n(m, x.sibling), x = s(x, k), x.return = m, m = x) : (n(m, x), x = _l(k, m.mode, M), x.return = m, m = x), o(m)) : n(m, x);
  }
  return w;
}
var ws = Om(!0), Bm = Om(!1), uo = ur(null), fo = null, as = null, zu = null;
function Ru() {
  zu = as = fo = null;
}
function _u(e) {
  var t = uo.current;
  Ne(uo), e._currentValue = t;
}
function Ac(e, t, n) {
  for (; e !== null; ) {
    var r = e.alternate;
    if ((e.childLanes & t) !== t ? (e.childLanes |= t, r !== null && (r.childLanes |= t)) : r !== null && (r.childLanes & t) !== t && (r.childLanes |= t), e === n) break;
    e = e.return;
  }
}
function ms(e, t) {
  fo = e, zu = as = null, e = e.dependencies, e !== null && e.firstContext !== null && (e.lanes & t && (bt = !0), e.firstContext = null);
}
function Qt(e) {
  var t = e._currentValue;
  if (zu !== e) if (e = { context: e, memoizedValue: t, next: null }, as === null) {
    if (fo === null) throw Error(W(308));
    as = e, fo.dependencies = { lanes: 0, firstContext: e };
  } else as = as.next = e;
  return t;
}
var $r = null;
function Du(e) {
  $r === null ? $r = [e] : $r.push(e);
}
function Wm(e, t, n, r) {
  var s = t.interleaved;
  return s === null ? (n.next = n, Du(t)) : (n.next = s.next, s.next = n), t.interleaved = n, Nn(e, r);
}
function Nn(e, t) {
  e.lanes |= t;
  var n = e.alternate;
  for (n !== null && (n.lanes |= t), n = e, e = e.return; e !== null; ) e.childLanes |= t, n = e.alternate, n !== null && (n.childLanes |= t), n = e, e = e.return;
  return n.tag === 3 ? n.stateNode : null;
}
var Un = !1;
function Pu(e) {
  e.updateQueue = { baseState: e.memoizedState, firstBaseUpdate: null, lastBaseUpdate: null, shared: { pending: null, interleaved: null, lanes: 0 }, effects: null };
}
function Km(e, t) {
  e = e.updateQueue, t.updateQueue === e && (t.updateQueue = { baseState: e.baseState, firstBaseUpdate: e.firstBaseUpdate, lastBaseUpdate: e.lastBaseUpdate, shared: e.shared, effects: e.effects });
}
function Cn(e, t) {
  return { eventTime: e, lane: t, tag: 0, payload: null, callback: null, next: null };
}
function nr(e, t, n) {
  var r = e.updateQueue;
  if (r === null) return null;
  if (r = r.shared, ke & 2) {
    var s = r.pending;
    return s === null ? t.next = t : (t.next = s.next, s.next = t), r.pending = t, Nn(e, n);
  }
  return s = r.interleaved, s === null ? (t.next = t, Du(r)) : (t.next = s.next, s.next = t), r.interleaved = t, Nn(e, n);
}
function La(e, t, n) {
  if (t = t.updateQueue, t !== null && (t = t.shared, (n & 4194240) !== 0)) {
    var r = t.lanes;
    r &= e.pendingLanes, n |= r, t.lanes = n, $u(e, n);
  }
}
function $f(e, t) {
  var n = e.updateQueue, r = e.alternate;
  if (r !== null && (r = r.updateQueue, n === r)) {
    var s = null, i = null;
    if (n = n.firstBaseUpdate, n !== null) {
      do {
        var o = { eventTime: n.eventTime, lane: n.lane, tag: n.tag, payload: n.payload, callback: n.callback, next: null };
        i === null ? s = i = o : i = i.next = o, n = n.next;
      } while (n !== null);
      i === null ? s = i = t : i = i.next = t;
    } else s = i = t;
    n = { baseState: r.baseState, firstBaseUpdate: s, lastBaseUpdate: i, shared: r.shared, effects: r.effects }, e.updateQueue = n;
    return;
  }
  e = n.lastBaseUpdate, e === null ? n.firstBaseUpdate = t : e.next = t, n.lastBaseUpdate = t;
}
function ho(e, t, n, r) {
  var s = e.updateQueue;
  Un = !1;
  var i = s.firstBaseUpdate, o = s.lastBaseUpdate, l = s.shared.pending;
  if (l !== null) {
    s.shared.pending = null;
    var c = l, u = c.next;
    c.next = null, o === null ? i = u : o.next = u, o = c;
    var f = e.alternate;
    f !== null && (f = f.updateQueue, l = f.lastBaseUpdate, l !== o && (l === null ? f.firstBaseUpdate = u : l.next = u, f.lastBaseUpdate = c));
  }
  if (i !== null) {
    var h = s.baseState;
    o = 0, f = u = c = null, l = i;
    do {
      var d = l.lane, g = l.eventTime;
      if ((r & d) === d) {
        f !== null && (f = f.next = {
          eventTime: g,
          lane: 0,
          tag: l.tag,
          payload: l.payload,
          callback: l.callback,
          next: null
        });
        e: {
          var y = e, p = l;
          switch (d = t, g = n, p.tag) {
            case 1:
              if (y = p.payload, typeof y == "function") {
                h = y.call(g, h, d);
                break e;
              }
              h = y;
              break e;
            case 3:
              y.flags = y.flags & -65537 | 128;
            case 0:
              if (y = p.payload, d = typeof y == "function" ? y.call(g, h, d) : y, d == null) break e;
              h = ze({}, h, d);
              break e;
            case 2:
              Un = !0;
          }
        }
        l.callback !== null && l.lane !== 0 && (e.flags |= 64, d = s.effects, d === null ? s.effects = [l] : d.push(l));
      } else g = { eventTime: g, lane: d, tag: l.tag, payload: l.payload, callback: l.callback, next: null }, f === null ? (u = f = g, c = h) : f = f.next = g, o |= d;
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
    } else i === null && (s.shared.lanes = 0);
    _r |= o, e.lanes = o, e.memoizedState = h;
  }
}
function Sf(e, t, n) {
  if (e = t.effects, t.effects = null, e !== null) for (t = 0; t < e.length; t++) {
    var r = e[t], s = r.callback;
    if (s !== null) {
      if (r.callback = null, r = n, typeof s != "function") throw Error(W(191, s));
      s.call(r);
    }
  }
}
var Ki = {}, xn = ur(Ki), Ci = ur(Ki), Ei = ur(Ki);
function Sr(e) {
  if (e === Ki) throw Error(W(174));
  return e;
}
function Ou(e, t) {
  switch (Ce(Ei, t), Ce(Ci, e), Ce(xn, Ki), e = t.nodeType, e) {
    case 9:
    case 11:
      t = (t = t.documentElement) ? t.namespaceURI : fc(null, "");
      break;
    default:
      e = e === 8 ? t.parentNode : t, t = e.namespaceURI || null, e = e.tagName, t = fc(t, e);
  }
  Ne(xn), Ce(xn, t);
}
function vs() {
  Ne(xn), Ne(Ci), Ne(Ei);
}
function Hm(e) {
  Sr(Ei.current);
  var t = Sr(xn.current), n = fc(t, e.type);
  t !== n && (Ce(Ci, e), Ce(xn, n));
}
function Bu(e) {
  Ci.current === e && (Ne(xn), Ne(Ci));
}
var Fe = ur(0);
function po(e) {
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
var Tl = [];
function Wu() {
  for (var e = 0; e < Tl.length; e++) Tl[e]._workInProgressVersionPrimary = null;
  Tl.length = 0;
}
var Na = zn.ReactCurrentDispatcher, Al = zn.ReactCurrentBatchConfig, Rr = 0, Ie = null, Be = null, Ke = null, mo = !1, li = !1, Li = 0, w2 = 0;
function nt() {
  throw Error(W(321));
}
function Ku(e, t) {
  if (t === null) return !1;
  for (var n = 0; n < t.length && n < e.length; n++) if (!sn(e[n], t[n])) return !1;
  return !0;
}
function Hu(e, t, n, r, s, i) {
  if (Rr = i, Ie = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, Na.current = e === null || e.memoizedState === null ? $2 : S2, e = n(r, s), li) {
    i = 0;
    do {
      if (li = !1, Li = 0, 25 <= i) throw Error(W(301));
      i += 1, Ke = Be = null, t.updateQueue = null, Na.current = M2, e = n(r, s);
    } while (li);
  }
  if (Na.current = go, t = Be !== null && Be.next !== null, Rr = 0, Ke = Be = Ie = null, mo = !1, t) throw Error(W(300));
  return e;
}
function Uu() {
  var e = Li !== 0;
  return Li = 0, e;
}
function fn() {
  var e = { memoizedState: null, baseState: null, baseQueue: null, queue: null, next: null };
  return Ke === null ? Ie.memoizedState = Ke = e : Ke = Ke.next = e, Ke;
}
function Yt() {
  if (Be === null) {
    var e = Ie.alternate;
    e = e !== null ? e.memoizedState : null;
  } else e = Be.next;
  var t = Ke === null ? Ie.memoizedState : Ke.next;
  if (t !== null) Ke = t, Be = e;
  else {
    if (e === null) throw Error(W(310));
    Be = e, e = { memoizedState: Be.memoizedState, baseState: Be.baseState, baseQueue: Be.baseQueue, queue: Be.queue, next: null }, Ke === null ? Ie.memoizedState = Ke = e : Ke = Ke.next = e;
  }
  return Ke;
}
function Ni(e, t) {
  return typeof t == "function" ? t(e) : t;
}
function Fl(e) {
  var t = Yt(), n = t.queue;
  if (n === null) throw Error(W(311));
  n.lastRenderedReducer = e;
  var r = Be, s = r.baseQueue, i = n.pending;
  if (i !== null) {
    if (s !== null) {
      var o = s.next;
      s.next = i.next, i.next = o;
    }
    r.baseQueue = s = i, n.pending = null;
  }
  if (s !== null) {
    i = s.next, r = r.baseState;
    var l = o = null, c = null, u = i;
    do {
      var f = u.lane;
      if ((Rr & f) === f) c !== null && (c = c.next = { lane: 0, action: u.action, hasEagerState: u.hasEagerState, eagerState: u.eagerState, next: null }), r = u.hasEagerState ? u.eagerState : e(r, u.action);
      else {
        var h = {
          lane: f,
          action: u.action,
          hasEagerState: u.hasEagerState,
          eagerState: u.eagerState,
          next: null
        };
        c === null ? (l = c = h, o = r) : c = c.next = h, Ie.lanes |= f, _r |= f;
      }
      u = u.next;
    } while (u !== null && u !== i);
    c === null ? o = r : c.next = l, sn(r, t.memoizedState) || (bt = !0), t.memoizedState = r, t.baseState = o, t.baseQueue = c, n.lastRenderedState = r;
  }
  if (e = n.interleaved, e !== null) {
    s = e;
    do
      i = s.lane, Ie.lanes |= i, _r |= i, s = s.next;
    while (s !== e);
  } else s === null && (n.lanes = 0);
  return [t.memoizedState, n.dispatch];
}
function Il(e) {
  var t = Yt(), n = t.queue;
  if (n === null) throw Error(W(311));
  n.lastRenderedReducer = e;
  var r = n.dispatch, s = n.pending, i = t.memoizedState;
  if (s !== null) {
    n.pending = null;
    var o = s = s.next;
    do
      i = e(i, o.action), o = o.next;
    while (o !== s);
    sn(i, t.memoizedState) || (bt = !0), t.memoizedState = i, t.baseQueue === null && (t.baseState = i), n.lastRenderedState = i;
  }
  return [i, r];
}
function Um() {
}
function Gm(e, t) {
  var n = Ie, r = Yt(), s = t(), i = !sn(r.memoizedState, s);
  if (i && (r.memoizedState = s, bt = !0), r = r.queue, Gu(Qm.bind(null, n, r, e), [e]), r.getSnapshot !== t || i || Ke !== null && Ke.memoizedState.tag & 1) {
    if (n.flags |= 2048, Ti(9, Vm.bind(null, n, r, s, t), void 0, null), Ge === null) throw Error(W(349));
    Rr & 30 || Zm(n, t, s);
  }
  return s;
}
function Zm(e, t, n) {
  e.flags |= 16384, e = { getSnapshot: t, value: n }, t = Ie.updateQueue, t === null ? (t = { lastEffect: null, stores: null }, Ie.updateQueue = t, t.stores = [e]) : (n = t.stores, n === null ? t.stores = [e] : n.push(e));
}
function Vm(e, t, n, r) {
  t.value = n, t.getSnapshot = r, Ym(t) && Jm(e);
}
function Qm(e, t, n) {
  return n(function() {
    Ym(t) && Jm(e);
  });
}
function Ym(e) {
  var t = e.getSnapshot;
  e = e.value;
  try {
    var n = t();
    return !sn(e, n);
  } catch {
    return !0;
  }
}
function Jm(e) {
  var t = Nn(e, 1);
  t !== null && rn(t, e, 1, -1);
}
function Mf(e) {
  var t = fn();
  return typeof e == "function" && (e = e()), t.memoizedState = t.baseState = e, e = { pending: null, interleaved: null, lanes: 0, dispatch: null, lastRenderedReducer: Ni, lastRenderedState: e }, t.queue = e, e = e.dispatch = j2.bind(null, Ie, e), [t.memoizedState, e];
}
function Ti(e, t, n, r) {
  return e = { tag: e, create: t, destroy: n, deps: r, next: null }, t = Ie.updateQueue, t === null ? (t = { lastEffect: null, stores: null }, Ie.updateQueue = t, t.lastEffect = e.next = e) : (n = t.lastEffect, n === null ? t.lastEffect = e.next = e : (r = n.next, n.next = e, e.next = r, t.lastEffect = e)), e;
}
function qm() {
  return Yt().memoizedState;
}
function Ta(e, t, n, r) {
  var s = fn();
  Ie.flags |= e, s.memoizedState = Ti(1 | t, n, void 0, r === void 0 ? null : r);
}
function Zo(e, t, n, r) {
  var s = Yt();
  r = r === void 0 ? null : r;
  var i = void 0;
  if (Be !== null) {
    var o = Be.memoizedState;
    if (i = o.destroy, r !== null && Ku(r, o.deps)) {
      s.memoizedState = Ti(t, n, i, r);
      return;
    }
  }
  Ie.flags |= e, s.memoizedState = Ti(1 | t, n, i, r);
}
function Cf(e, t) {
  return Ta(8390656, 8, e, t);
}
function Gu(e, t) {
  return Zo(2048, 8, e, t);
}
function Xm(e, t) {
  return Zo(4, 2, e, t);
}
function e0(e, t) {
  return Zo(4, 4, e, t);
}
function t0(e, t) {
  if (typeof t == "function") return e = e(), t(e), function() {
    t(null);
  };
  if (t != null) return e = e(), t.current = e, function() {
    t.current = null;
  };
}
function n0(e, t, n) {
  return n = n != null ? n.concat([e]) : null, Zo(4, 4, t0.bind(null, t, e), n);
}
function Zu() {
}
function r0(e, t) {
  var n = Yt();
  t = t === void 0 ? null : t;
  var r = n.memoizedState;
  return r !== null && t !== null && Ku(t, r[1]) ? r[0] : (n.memoizedState = [e, t], e);
}
function s0(e, t) {
  var n = Yt();
  t = t === void 0 ? null : t;
  var r = n.memoizedState;
  return r !== null && t !== null && Ku(t, r[1]) ? r[0] : (e = e(), n.memoizedState = [e, t], e);
}
function i0(e, t, n) {
  return Rr & 21 ? (sn(n, t) || (n = um(), Ie.lanes |= n, _r |= n, e.baseState = !0), t) : (e.baseState && (e.baseState = !1, bt = !0), e.memoizedState = n);
}
function v2(e, t) {
  var n = je;
  je = n !== 0 && 4 > n ? n : 4, e(!0);
  var r = Al.transition;
  Al.transition = {};
  try {
    e(!1), t();
  } finally {
    je = n, Al.transition = r;
  }
}
function a0() {
  return Yt().memoizedState;
}
function b2(e, t, n) {
  var r = sr(e);
  if (n = { lane: r, action: n, hasEagerState: !1, eagerState: null, next: null }, o0(e)) l0(t, n);
  else if (n = Wm(e, t, n, r), n !== null) {
    var s = ft();
    rn(n, e, r, s), c0(n, t, r);
  }
}
function j2(e, t, n) {
  var r = sr(e), s = { lane: r, action: n, hasEagerState: !1, eagerState: null, next: null };
  if (o0(e)) l0(t, s);
  else {
    var i = e.alternate;
    if (e.lanes === 0 && (i === null || i.lanes === 0) && (i = t.lastRenderedReducer, i !== null)) try {
      var o = t.lastRenderedState, l = i(o, n);
      if (s.hasEagerState = !0, s.eagerState = l, sn(l, o)) {
        var c = t.interleaved;
        c === null ? (s.next = s, Du(t)) : (s.next = c.next, c.next = s), t.interleaved = s;
        return;
      }
    } catch {
    } finally {
    }
    n = Wm(e, t, s, r), n !== null && (s = ft(), rn(n, e, r, s), c0(n, t, r));
  }
}
function o0(e) {
  var t = e.alternate;
  return e === Ie || t !== null && t === Ie;
}
function l0(e, t) {
  li = mo = !0;
  var n = e.pending;
  n === null ? t.next = t : (t.next = n.next, n.next = t), e.pending = t;
}
function c0(e, t, n) {
  if (n & 4194240) {
    var r = t.lanes;
    r &= e.pendingLanes, n |= r, t.lanes = n, $u(e, n);
  }
}
var go = { readContext: Qt, useCallback: nt, useContext: nt, useEffect: nt, useImperativeHandle: nt, useInsertionEffect: nt, useLayoutEffect: nt, useMemo: nt, useReducer: nt, useRef: nt, useState: nt, useDebugValue: nt, useDeferredValue: nt, useTransition: nt, useMutableSource: nt, useSyncExternalStore: nt, useId: nt, unstable_isNewReconciler: !1 }, $2 = { readContext: Qt, useCallback: function(e, t) {
  return fn().memoizedState = [e, t === void 0 ? null : t], e;
}, useContext: Qt, useEffect: Cf, useImperativeHandle: function(e, t, n) {
  return n = n != null ? n.concat([e]) : null, Ta(
    4194308,
    4,
    t0.bind(null, t, e),
    n
  );
}, useLayoutEffect: function(e, t) {
  return Ta(4194308, 4, e, t);
}, useInsertionEffect: function(e, t) {
  return Ta(4, 2, e, t);
}, useMemo: function(e, t) {
  var n = fn();
  return t = t === void 0 ? null : t, e = e(), n.memoizedState = [e, t], e;
}, useReducer: function(e, t, n) {
  var r = fn();
  return t = n !== void 0 ? n(t) : t, r.memoizedState = r.baseState = t, e = { pending: null, interleaved: null, lanes: 0, dispatch: null, lastRenderedReducer: e, lastRenderedState: t }, r.queue = e, e = e.dispatch = b2.bind(null, Ie, e), [r.memoizedState, e];
}, useRef: function(e) {
  var t = fn();
  return e = { current: e }, t.memoizedState = e;
}, useState: Mf, useDebugValue: Zu, useDeferredValue: function(e) {
  return fn().memoizedState = e;
}, useTransition: function() {
  var e = Mf(!1), t = e[0];
  return e = v2.bind(null, e[1]), fn().memoizedState = e, [t, e];
}, useMutableSource: function() {
}, useSyncExternalStore: function(e, t, n) {
  var r = Ie, s = fn();
  if (Te) {
    if (n === void 0) throw Error(W(407));
    n = n();
  } else {
    if (n = t(), Ge === null) throw Error(W(349));
    Rr & 30 || Zm(r, t, n);
  }
  s.memoizedState = n;
  var i = { value: n, getSnapshot: t };
  return s.queue = i, Cf(Qm.bind(
    null,
    r,
    i,
    e
  ), [e]), r.flags |= 2048, Ti(9, Vm.bind(null, r, i, n, t), void 0, null), n;
}, useId: function() {
  var e = fn(), t = Ge.identifierPrefix;
  if (Te) {
    var n = Mn, r = Sn;
    n = (r & ~(1 << 32 - nn(r) - 1)).toString(32) + n, t = ":" + t + "R" + n, n = Li++, 0 < n && (t += "H" + n.toString(32)), t += ":";
  } else n = w2++, t = ":" + t + "r" + n.toString(32) + ":";
  return e.memoizedState = t;
}, unstable_isNewReconciler: !1 }, S2 = {
  readContext: Qt,
  useCallback: r0,
  useContext: Qt,
  useEffect: Gu,
  useImperativeHandle: n0,
  useInsertionEffect: Xm,
  useLayoutEffect: e0,
  useMemo: s0,
  useReducer: Fl,
  useRef: qm,
  useState: function() {
    return Fl(Ni);
  },
  useDebugValue: Zu,
  useDeferredValue: function(e) {
    var t = Yt();
    return i0(t, Be.memoizedState, e);
  },
  useTransition: function() {
    var e = Fl(Ni)[0], t = Yt().memoizedState;
    return [e, t];
  },
  useMutableSource: Um,
  useSyncExternalStore: Gm,
  useId: a0,
  unstable_isNewReconciler: !1
}, M2 = { readContext: Qt, useCallback: r0, useContext: Qt, useEffect: Gu, useImperativeHandle: n0, useInsertionEffect: Xm, useLayoutEffect: e0, useMemo: s0, useReducer: Il, useRef: qm, useState: function() {
  return Il(Ni);
}, useDebugValue: Zu, useDeferredValue: function(e) {
  var t = Yt();
  return Be === null ? t.memoizedState = e : i0(t, Be.memoizedState, e);
}, useTransition: function() {
  var e = Il(Ni)[0], t = Yt().memoizedState;
  return [e, t];
}, useMutableSource: Um, useSyncExternalStore: Gm, useId: a0, unstable_isNewReconciler: !1 };
function qt(e, t) {
  if (e && e.defaultProps) {
    t = ze({}, t), e = e.defaultProps;
    for (var n in e) t[n] === void 0 && (t[n] = e[n]);
    return t;
  }
  return t;
}
function Fc(e, t, n, r) {
  t = e.memoizedState, n = n(r, t), n = n == null ? t : ze({}, t, n), e.memoizedState = n, e.lanes === 0 && (e.updateQueue.baseState = n);
}
var Vo = { isMounted: function(e) {
  return (e = e._reactInternals) ? Wr(e) === e : !1;
}, enqueueSetState: function(e, t, n) {
  e = e._reactInternals;
  var r = ft(), s = sr(e), i = Cn(r, s);
  i.payload = t, n != null && (i.callback = n), t = nr(e, i, s), t !== null && (rn(t, e, s, r), La(t, e, s));
}, enqueueReplaceState: function(e, t, n) {
  e = e._reactInternals;
  var r = ft(), s = sr(e), i = Cn(r, s);
  i.tag = 1, i.payload = t, n != null && (i.callback = n), t = nr(e, i, s), t !== null && (rn(t, e, s, r), La(t, e, s));
}, enqueueForceUpdate: function(e, t) {
  e = e._reactInternals;
  var n = ft(), r = sr(e), s = Cn(n, r);
  s.tag = 2, t != null && (s.callback = t), t = nr(e, s, r), t !== null && (rn(t, e, r, n), La(t, e, r));
} };
function Ef(e, t, n, r, s, i, o) {
  return e = e.stateNode, typeof e.shouldComponentUpdate == "function" ? e.shouldComponentUpdate(r, i, o) : t.prototype && t.prototype.isPureReactComponent ? !ji(n, r) || !ji(s, i) : !0;
}
function u0(e, t, n) {
  var r = !1, s = lr, i = t.contextType;
  return typeof i == "object" && i !== null ? i = Qt(i) : (s = $t(t) ? Ir : ot.current, r = t.contextTypes, i = (r = r != null) ? xs(e, s) : lr), t = new t(n, i), e.memoizedState = t.state !== null && t.state !== void 0 ? t.state : null, t.updater = Vo, e.stateNode = t, t._reactInternals = e, r && (e = e.stateNode, e.__reactInternalMemoizedUnmaskedChildContext = s, e.__reactInternalMemoizedMaskedChildContext = i), t;
}
function Lf(e, t, n, r) {
  e = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(n, r), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(n, r), t.state !== e && Vo.enqueueReplaceState(t, t.state, null);
}
function Ic(e, t, n, r) {
  var s = e.stateNode;
  s.props = n, s.state = e.memoizedState, s.refs = {}, Pu(e);
  var i = t.contextType;
  typeof i == "object" && i !== null ? s.context = Qt(i) : (i = $t(t) ? Ir : ot.current, s.context = xs(e, i)), s.state = e.memoizedState, i = t.getDerivedStateFromProps, typeof i == "function" && (Fc(e, t, i, n), s.state = e.memoizedState), typeof t.getDerivedStateFromProps == "function" || typeof s.getSnapshotBeforeUpdate == "function" || typeof s.UNSAFE_componentWillMount != "function" && typeof s.componentWillMount != "function" || (t = s.state, typeof s.componentWillMount == "function" && s.componentWillMount(), typeof s.UNSAFE_componentWillMount == "function" && s.UNSAFE_componentWillMount(), t !== s.state && Vo.enqueueReplaceState(s, s.state, null), ho(e, n, s, r), s.state = e.memoizedState), typeof s.componentDidMount == "function" && (e.flags |= 4194308);
}
function bs(e, t) {
  try {
    var n = "", r = t;
    do
      n += ey(r), r = r.return;
    while (r);
    var s = n;
  } catch (i) {
    s = `
Error generating stack: ` + i.message + `
` + i.stack;
  }
  return { value: e, source: t, stack: s, digest: null };
}
function zl(e, t, n) {
  return { value: e, source: null, stack: n ?? null, digest: t ?? null };
}
function zc(e, t) {
  try {
    console.error(t.value);
  } catch (n) {
    setTimeout(function() {
      throw n;
    });
  }
}
var C2 = typeof WeakMap == "function" ? WeakMap : Map;
function d0(e, t, n) {
  n = Cn(-1, n), n.tag = 3, n.payload = { element: null };
  var r = t.value;
  return n.callback = function() {
    xo || (xo = !0, Uc = r), zc(e, t);
  }, n;
}
function f0(e, t, n) {
  n = Cn(-1, n), n.tag = 3;
  var r = e.type.getDerivedStateFromError;
  if (typeof r == "function") {
    var s = t.value;
    n.payload = function() {
      return r(s);
    }, n.callback = function() {
      zc(e, t);
    };
  }
  var i = e.stateNode;
  return i !== null && typeof i.componentDidCatch == "function" && (n.callback = function() {
    zc(e, t), typeof r != "function" && (rr === null ? rr = /* @__PURE__ */ new Set([this]) : rr.add(this));
    var o = t.stack;
    this.componentDidCatch(t.value, { componentStack: o !== null ? o : "" });
  }), n;
}
function Nf(e, t, n) {
  var r = e.pingCache;
  if (r === null) {
    r = e.pingCache = new C2();
    var s = /* @__PURE__ */ new Set();
    r.set(t, s);
  } else s = r.get(t), s === void 0 && (s = /* @__PURE__ */ new Set(), r.set(t, s));
  s.has(n) || (s.add(n), e = B2.bind(null, e, t, n), t.then(e, e));
}
function Tf(e) {
  do {
    var t;
    if ((t = e.tag === 13) && (t = e.memoizedState, t = t !== null ? t.dehydrated !== null : !0), t) return e;
    e = e.return;
  } while (e !== null);
  return null;
}
function Af(e, t, n, r, s) {
  return e.mode & 1 ? (e.flags |= 65536, e.lanes = s, e) : (e === t ? e.flags |= 65536 : (e.flags |= 128, n.flags |= 131072, n.flags &= -52805, n.tag === 1 && (n.alternate === null ? n.tag = 17 : (t = Cn(-1, 1), t.tag = 2, nr(n, t, 1))), n.lanes |= 1), e);
}
var E2 = zn.ReactCurrentOwner, bt = !1;
function ut(e, t, n, r) {
  t.child = e === null ? Bm(t, null, n, r) : ws(t, e.child, n, r);
}
function Ff(e, t, n, r, s) {
  n = n.render;
  var i = t.ref;
  return ms(t, s), r = Hu(e, t, n, r, i, s), n = Uu(), e !== null && !bt ? (t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~s, Tn(e, t, s)) : (Te && n && Au(t), t.flags |= 1, ut(e, t, r, s), t.child);
}
function If(e, t, n, r, s) {
  if (e === null) {
    var i = n.type;
    return typeof i == "function" && !td(i) && i.defaultProps === void 0 && n.compare === null && n.defaultProps === void 0 ? (t.tag = 15, t.type = i, h0(e, t, i, r, s)) : (e = za(n.type, null, r, t, t.mode, s), e.ref = t.ref, e.return = t, t.child = e);
  }
  if (i = e.child, !(e.lanes & s)) {
    var o = i.memoizedProps;
    if (n = n.compare, n = n !== null ? n : ji, n(o, r) && e.ref === t.ref) return Tn(e, t, s);
  }
  return t.flags |= 1, e = ir(i, r), e.ref = t.ref, e.return = t, t.child = e;
}
function h0(e, t, n, r, s) {
  if (e !== null) {
    var i = e.memoizedProps;
    if (ji(i, r) && e.ref === t.ref) if (bt = !1, t.pendingProps = r = i, (e.lanes & s) !== 0) e.flags & 131072 && (bt = !0);
    else return t.lanes = e.lanes, Tn(e, t, s);
  }
  return Rc(e, t, n, r, s);
}
function p0(e, t, n) {
  var r = t.pendingProps, s = r.children, i = e !== null ? e.memoizedState : null;
  if (r.mode === "hidden") if (!(t.mode & 1)) t.memoizedState = { baseLanes: 0, cachePool: null, transitions: null }, Ce(ls, At), At |= n;
  else {
    if (!(n & 1073741824)) return e = i !== null ? i.baseLanes | n : n, t.lanes = t.childLanes = 1073741824, t.memoizedState = { baseLanes: e, cachePool: null, transitions: null }, t.updateQueue = null, Ce(ls, At), At |= e, null;
    t.memoizedState = { baseLanes: 0, cachePool: null, transitions: null }, r = i !== null ? i.baseLanes : n, Ce(ls, At), At |= r;
  }
  else i !== null ? (r = i.baseLanes | n, t.memoizedState = null) : r = n, Ce(ls, At), At |= r;
  return ut(e, t, s, n), t.child;
}
function m0(e, t) {
  var n = t.ref;
  (e === null && n !== null || e !== null && e.ref !== n) && (t.flags |= 512, t.flags |= 2097152);
}
function Rc(e, t, n, r, s) {
  var i = $t(n) ? Ir : ot.current;
  return i = xs(t, i), ms(t, s), n = Hu(e, t, n, r, i, s), r = Uu(), e !== null && !bt ? (t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~s, Tn(e, t, s)) : (Te && r && Au(t), t.flags |= 1, ut(e, t, n, s), t.child);
}
function zf(e, t, n, r, s) {
  if ($t(n)) {
    var i = !0;
    oo(t);
  } else i = !1;
  if (ms(t, s), t.stateNode === null) Aa(e, t), u0(t, n, r), Ic(t, n, r, s), r = !0;
  else if (e === null) {
    var o = t.stateNode, l = t.memoizedProps;
    o.props = l;
    var c = o.context, u = n.contextType;
    typeof u == "object" && u !== null ? u = Qt(u) : (u = $t(n) ? Ir : ot.current, u = xs(t, u));
    var f = n.getDerivedStateFromProps, h = typeof f == "function" || typeof o.getSnapshotBeforeUpdate == "function";
    h || typeof o.UNSAFE_componentWillReceiveProps != "function" && typeof o.componentWillReceiveProps != "function" || (l !== r || c !== u) && Lf(t, o, r, u), Un = !1;
    var d = t.memoizedState;
    o.state = d, ho(t, r, o, s), c = t.memoizedState, l !== r || d !== c || jt.current || Un ? (typeof f == "function" && (Fc(t, n, f, r), c = t.memoizedState), (l = Un || Ef(t, n, l, r, d, c, u)) ? (h || typeof o.UNSAFE_componentWillMount != "function" && typeof o.componentWillMount != "function" || (typeof o.componentWillMount == "function" && o.componentWillMount(), typeof o.UNSAFE_componentWillMount == "function" && o.UNSAFE_componentWillMount()), typeof o.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof o.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = r, t.memoizedState = c), o.props = r, o.state = c, o.context = u, r = l) : (typeof o.componentDidMount == "function" && (t.flags |= 4194308), r = !1);
  } else {
    o = t.stateNode, Km(e, t), l = t.memoizedProps, u = t.type === t.elementType ? l : qt(t.type, l), o.props = u, h = t.pendingProps, d = o.context, c = n.contextType, typeof c == "object" && c !== null ? c = Qt(c) : (c = $t(n) ? Ir : ot.current, c = xs(t, c));
    var g = n.getDerivedStateFromProps;
    (f = typeof g == "function" || typeof o.getSnapshotBeforeUpdate == "function") || typeof o.UNSAFE_componentWillReceiveProps != "function" && typeof o.componentWillReceiveProps != "function" || (l !== h || d !== c) && Lf(t, o, r, c), Un = !1, d = t.memoizedState, o.state = d, ho(t, r, o, s);
    var y = t.memoizedState;
    l !== h || d !== y || jt.current || Un ? (typeof g == "function" && (Fc(t, n, g, r), y = t.memoizedState), (u = Un || Ef(t, n, u, r, d, y, c) || !1) ? (f || typeof o.UNSAFE_componentWillUpdate != "function" && typeof o.componentWillUpdate != "function" || (typeof o.componentWillUpdate == "function" && o.componentWillUpdate(r, y, c), typeof o.UNSAFE_componentWillUpdate == "function" && o.UNSAFE_componentWillUpdate(r, y, c)), typeof o.componentDidUpdate == "function" && (t.flags |= 4), typeof o.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof o.componentDidUpdate != "function" || l === e.memoizedProps && d === e.memoizedState || (t.flags |= 4), typeof o.getSnapshotBeforeUpdate != "function" || l === e.memoizedProps && d === e.memoizedState || (t.flags |= 1024), t.memoizedProps = r, t.memoizedState = y), o.props = r, o.state = y, o.context = c, r = u) : (typeof o.componentDidUpdate != "function" || l === e.memoizedProps && d === e.memoizedState || (t.flags |= 4), typeof o.getSnapshotBeforeUpdate != "function" || l === e.memoizedProps && d === e.memoizedState || (t.flags |= 1024), r = !1);
  }
  return _c(e, t, n, r, i, s);
}
function _c(e, t, n, r, s, i) {
  m0(e, t);
  var o = (t.flags & 128) !== 0;
  if (!r && !o) return s && wf(t, n, !1), Tn(e, t, i);
  r = t.stateNode, E2.current = t;
  var l = o && typeof n.getDerivedStateFromError != "function" ? null : r.render();
  return t.flags |= 1, e !== null && o ? (t.child = ws(t, e.child, null, i), t.child = ws(t, null, l, i)) : ut(e, t, l, i), t.memoizedState = r.state, s && wf(t, n, !0), t.child;
}
function g0(e) {
  var t = e.stateNode;
  t.pendingContext ? kf(e, t.pendingContext, t.pendingContext !== t.context) : t.context && kf(e, t.context, !1), Ou(e, t.containerInfo);
}
function Rf(e, t, n, r, s) {
  return ks(), Iu(s), t.flags |= 256, ut(e, t, n, r), t.child;
}
var Dc = { dehydrated: null, treeContext: null, retryLane: 0 };
function Pc(e) {
  return { baseLanes: e, cachePool: null, transitions: null };
}
function y0(e, t, n) {
  var r = t.pendingProps, s = Fe.current, i = !1, o = (t.flags & 128) !== 0, l;
  if ((l = o) || (l = e !== null && e.memoizedState === null ? !1 : (s & 2) !== 0), l ? (i = !0, t.flags &= -129) : (e === null || e.memoizedState !== null) && (s |= 1), Ce(Fe, s & 1), e === null)
    return Tc(t), e = t.memoizedState, e !== null && (e = e.dehydrated, e !== null) ? (t.mode & 1 ? e.data === "$!" ? t.lanes = 8 : t.lanes = 1073741824 : t.lanes = 1, null) : (o = r.children, e = r.fallback, i ? (r = t.mode, i = t.child, o = { mode: "hidden", children: o }, !(r & 1) && i !== null ? (i.childLanes = 0, i.pendingProps = o) : i = Jo(o, r, 0, null), e = Fr(e, r, n, null), i.return = t, e.return = t, i.sibling = e, t.child = i, t.child.memoizedState = Pc(n), t.memoizedState = Dc, e) : Vu(t, o));
  if (s = e.memoizedState, s !== null && (l = s.dehydrated, l !== null)) return L2(e, t, o, r, l, s, n);
  if (i) {
    i = r.fallback, o = t.mode, s = e.child, l = s.sibling;
    var c = { mode: "hidden", children: r.children };
    return !(o & 1) && t.child !== s ? (r = t.child, r.childLanes = 0, r.pendingProps = c, t.deletions = null) : (r = ir(s, c), r.subtreeFlags = s.subtreeFlags & 14680064), l !== null ? i = ir(l, i) : (i = Fr(i, o, n, null), i.flags |= 2), i.return = t, r.return = t, r.sibling = i, t.child = r, r = i, i = t.child, o = e.child.memoizedState, o = o === null ? Pc(n) : { baseLanes: o.baseLanes | n, cachePool: null, transitions: o.transitions }, i.memoizedState = o, i.childLanes = e.childLanes & ~n, t.memoizedState = Dc, r;
  }
  return i = e.child, e = i.sibling, r = ir(i, { mode: "visible", children: r.children }), !(t.mode & 1) && (r.lanes = n), r.return = t, r.sibling = null, e !== null && (n = t.deletions, n === null ? (t.deletions = [e], t.flags |= 16) : n.push(e)), t.child = r, t.memoizedState = null, r;
}
function Vu(e, t) {
  return t = Jo({ mode: "visible", children: t }, e.mode, 0, null), t.return = e, e.child = t;
}
function aa(e, t, n, r) {
  return r !== null && Iu(r), ws(t, e.child, null, n), e = Vu(t, t.pendingProps.children), e.flags |= 2, t.memoizedState = null, e;
}
function L2(e, t, n, r, s, i, o) {
  if (n)
    return t.flags & 256 ? (t.flags &= -257, r = zl(Error(W(422))), aa(e, t, o, r)) : t.memoizedState !== null ? (t.child = e.child, t.flags |= 128, null) : (i = r.fallback, s = t.mode, r = Jo({ mode: "visible", children: r.children }, s, 0, null), i = Fr(i, s, o, null), i.flags |= 2, r.return = t, i.return = t, r.sibling = i, t.child = r, t.mode & 1 && ws(t, e.child, null, o), t.child.memoizedState = Pc(o), t.memoizedState = Dc, i);
  if (!(t.mode & 1)) return aa(e, t, o, null);
  if (s.data === "$!") {
    if (r = s.nextSibling && s.nextSibling.dataset, r) var l = r.dgst;
    return r = l, i = Error(W(419)), r = zl(i, r, void 0), aa(e, t, o, r);
  }
  if (l = (o & e.childLanes) !== 0, bt || l) {
    if (r = Ge, r !== null) {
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
      s = s & (r.suspendedLanes | o) ? 0 : s, s !== 0 && s !== i.retryLane && (i.retryLane = s, Nn(e, s), rn(r, e, s, -1));
    }
    return ed(), r = zl(Error(W(421))), aa(e, t, o, r);
  }
  return s.data === "$?" ? (t.flags |= 128, t.child = e.child, t = W2.bind(null, e), s._reactRetry = t, null) : (e = i.treeContext, _t = tr(s.nextSibling), Dt = t, Te = !0, en = null, e !== null && (Ut[Gt++] = Sn, Ut[Gt++] = Mn, Ut[Gt++] = zr, Sn = e.id, Mn = e.overflow, zr = t), t = Vu(t, r.children), t.flags |= 4096, t);
}
function _f(e, t, n) {
  e.lanes |= t;
  var r = e.alternate;
  r !== null && (r.lanes |= t), Ac(e.return, t, n);
}
function Rl(e, t, n, r, s) {
  var i = e.memoizedState;
  i === null ? e.memoizedState = { isBackwards: t, rendering: null, renderingStartTime: 0, last: r, tail: n, tailMode: s } : (i.isBackwards = t, i.rendering = null, i.renderingStartTime = 0, i.last = r, i.tail = n, i.tailMode = s);
}
function x0(e, t, n) {
  var r = t.pendingProps, s = r.revealOrder, i = r.tail;
  if (ut(e, t, r.children, n), r = Fe.current, r & 2) r = r & 1 | 2, t.flags |= 128;
  else {
    if (e !== null && e.flags & 128) e: for (e = t.child; e !== null; ) {
      if (e.tag === 13) e.memoizedState !== null && _f(e, n, t);
      else if (e.tag === 19) _f(e, n, t);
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
  if (Ce(Fe, r), !(t.mode & 1)) t.memoizedState = null;
  else switch (s) {
    case "forwards":
      for (n = t.child, s = null; n !== null; ) e = n.alternate, e !== null && po(e) === null && (s = n), n = n.sibling;
      n = s, n === null ? (s = t.child, t.child = null) : (s = n.sibling, n.sibling = null), Rl(t, !1, s, n, i);
      break;
    case "backwards":
      for (n = null, s = t.child, t.child = null; s !== null; ) {
        if (e = s.alternate, e !== null && po(e) === null) {
          t.child = s;
          break;
        }
        e = s.sibling, s.sibling = n, n = s, s = e;
      }
      Rl(t, !0, n, null, i);
      break;
    case "together":
      Rl(t, !1, null, null, void 0);
      break;
    default:
      t.memoizedState = null;
  }
  return t.child;
}
function Aa(e, t) {
  !(t.mode & 1) && e !== null && (e.alternate = null, t.alternate = null, t.flags |= 2);
}
function Tn(e, t, n) {
  if (e !== null && (t.dependencies = e.dependencies), _r |= t.lanes, !(n & t.childLanes)) return null;
  if (e !== null && t.child !== e.child) throw Error(W(153));
  if (t.child !== null) {
    for (e = t.child, n = ir(e, e.pendingProps), t.child = n, n.return = t; e.sibling !== null; ) e = e.sibling, n = n.sibling = ir(e, e.pendingProps), n.return = t;
    n.sibling = null;
  }
  return t.child;
}
function N2(e, t, n) {
  switch (t.tag) {
    case 3:
      g0(t), ks();
      break;
    case 5:
      Hm(t);
      break;
    case 1:
      $t(t.type) && oo(t);
      break;
    case 4:
      Ou(t, t.stateNode.containerInfo);
      break;
    case 10:
      var r = t.type._context, s = t.memoizedProps.value;
      Ce(uo, r._currentValue), r._currentValue = s;
      break;
    case 13:
      if (r = t.memoizedState, r !== null)
        return r.dehydrated !== null ? (Ce(Fe, Fe.current & 1), t.flags |= 128, null) : n & t.child.childLanes ? y0(e, t, n) : (Ce(Fe, Fe.current & 1), e = Tn(e, t, n), e !== null ? e.sibling : null);
      Ce(Fe, Fe.current & 1);
      break;
    case 19:
      if (r = (n & t.childLanes) !== 0, e.flags & 128) {
        if (r) return x0(e, t, n);
        t.flags |= 128;
      }
      if (s = t.memoizedState, s !== null && (s.rendering = null, s.tail = null, s.lastEffect = null), Ce(Fe, Fe.current), r) break;
      return null;
    case 22:
    case 23:
      return t.lanes = 0, p0(e, t, n);
  }
  return Tn(e, t, n);
}
var k0, Oc, w0, v0;
k0 = function(e, t) {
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
Oc = function() {
};
w0 = function(e, t, n, r) {
  var s = e.memoizedProps;
  if (s !== r) {
    e = t.stateNode, Sr(xn.current);
    var i = null;
    switch (n) {
      case "input":
        s = lc(e, s), r = lc(e, r), i = [];
        break;
      case "select":
        s = ze({}, s, { value: void 0 }), r = ze({}, r, { value: void 0 }), i = [];
        break;
      case "textarea":
        s = dc(e, s), r = dc(e, r), i = [];
        break;
      default:
        typeof s.onClick != "function" && typeof r.onClick == "function" && (e.onclick = io);
    }
    hc(n, r);
    var o;
    n = null;
    for (u in s) if (!r.hasOwnProperty(u) && s.hasOwnProperty(u) && s[u] != null) if (u === "style") {
      var l = s[u];
      for (o in l) l.hasOwnProperty(o) && (n || (n = {}), n[o] = "");
    } else u !== "dangerouslySetInnerHTML" && u !== "children" && u !== "suppressContentEditableWarning" && u !== "suppressHydrationWarning" && u !== "autoFocus" && (gi.hasOwnProperty(u) ? i || (i = []) : (i = i || []).push(u, null));
    for (u in r) {
      var c = r[u];
      if (l = s != null ? s[u] : void 0, r.hasOwnProperty(u) && c !== l && (c != null || l != null)) if (u === "style") if (l) {
        for (o in l) !l.hasOwnProperty(o) || c && c.hasOwnProperty(o) || (n || (n = {}), n[o] = "");
        for (o in c) c.hasOwnProperty(o) && l[o] !== c[o] && (n || (n = {}), n[o] = c[o]);
      } else n || (i || (i = []), i.push(
        u,
        n
      )), n = c;
      else u === "dangerouslySetInnerHTML" ? (c = c ? c.__html : void 0, l = l ? l.__html : void 0, c != null && l !== c && (i = i || []).push(u, c)) : u === "children" ? typeof c != "string" && typeof c != "number" || (i = i || []).push(u, "" + c) : u !== "suppressContentEditableWarning" && u !== "suppressHydrationWarning" && (gi.hasOwnProperty(u) ? (c != null && u === "onScroll" && Ee("scroll", e), i || l === c || (i = [])) : (i = i || []).push(u, c));
    }
    n && (i = i || []).push("style", n);
    var u = i;
    (t.updateQueue = u) && (t.flags |= 4);
  }
};
v0 = function(e, t, n, r) {
  n !== r && (t.flags |= 4);
};
function Os(e, t) {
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
function rt(e) {
  var t = e.alternate !== null && e.alternate.child === e.child, n = 0, r = 0;
  if (t) for (var s = e.child; s !== null; ) n |= s.lanes | s.childLanes, r |= s.subtreeFlags & 14680064, r |= s.flags & 14680064, s.return = e, s = s.sibling;
  else for (s = e.child; s !== null; ) n |= s.lanes | s.childLanes, r |= s.subtreeFlags, r |= s.flags, s.return = e, s = s.sibling;
  return e.subtreeFlags |= r, e.childLanes = n, t;
}
function T2(e, t, n) {
  var r = t.pendingProps;
  switch (Fu(t), t.tag) {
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
      return rt(t), null;
    case 1:
      return $t(t.type) && ao(), rt(t), null;
    case 3:
      return r = t.stateNode, vs(), Ne(jt), Ne(ot), Wu(), r.pendingContext && (r.context = r.pendingContext, r.pendingContext = null), (e === null || e.child === null) && (sa(t) ? t.flags |= 4 : e === null || e.memoizedState.isDehydrated && !(t.flags & 256) || (t.flags |= 1024, en !== null && (Vc(en), en = null))), Oc(e, t), rt(t), null;
    case 5:
      Bu(t);
      var s = Sr(Ei.current);
      if (n = t.type, e !== null && t.stateNode != null) w0(e, t, n, r, s), e.ref !== t.ref && (t.flags |= 512, t.flags |= 2097152);
      else {
        if (!r) {
          if (t.stateNode === null) throw Error(W(166));
          return rt(t), null;
        }
        if (e = Sr(xn.current), sa(t)) {
          r = t.stateNode, n = t.type;
          var i = t.memoizedProps;
          switch (r[pn] = t, r[Mi] = i, e = (t.mode & 1) !== 0, n) {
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
              Ud(r, i), Ee("invalid", r);
              break;
            case "select":
              r._wrapperState = { wasMultiple: !!i.multiple }, Ee("invalid", r);
              break;
            case "textarea":
              Zd(r, i), Ee("invalid", r);
          }
          hc(n, i), s = null;
          for (var o in i) if (i.hasOwnProperty(o)) {
            var l = i[o];
            o === "children" ? typeof l == "string" ? r.textContent !== l && (i.suppressHydrationWarning !== !0 && ra(r.textContent, l, e), s = ["children", l]) : typeof l == "number" && r.textContent !== "" + l && (i.suppressHydrationWarning !== !0 && ra(
              r.textContent,
              l,
              e
            ), s = ["children", "" + l]) : gi.hasOwnProperty(o) && l != null && o === "onScroll" && Ee("scroll", r);
          }
          switch (n) {
            case "input":
              Qi(r), Gd(r, i, !0);
              break;
            case "textarea":
              Qi(r), Vd(r);
              break;
            case "select":
            case "option":
              break;
            default:
              typeof i.onClick == "function" && (r.onclick = io);
          }
          r = s, t.updateQueue = r, r !== null && (t.flags |= 4);
        } else {
          o = s.nodeType === 9 ? s : s.ownerDocument, e === "http://www.w3.org/1999/xhtml" && (e = Qp(n)), e === "http://www.w3.org/1999/xhtml" ? n === "script" ? (e = o.createElement("div"), e.innerHTML = "<script><\/script>", e = e.removeChild(e.firstChild)) : typeof r.is == "string" ? e = o.createElement(n, { is: r.is }) : (e = o.createElement(n), n === "select" && (o = e, r.multiple ? o.multiple = !0 : r.size && (o.size = r.size))) : e = o.createElementNS(e, n), e[pn] = t, e[Mi] = r, k0(e, t, !1, !1), t.stateNode = e;
          e: {
            switch (o = pc(n, r), n) {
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
                Ud(e, r), s = lc(e, r), Ee("invalid", e);
                break;
              case "option":
                s = r;
                break;
              case "select":
                e._wrapperState = { wasMultiple: !!r.multiple }, s = ze({}, r, { value: void 0 }), Ee("invalid", e);
                break;
              case "textarea":
                Zd(e, r), s = dc(e, r), Ee("invalid", e);
                break;
              default:
                s = r;
            }
            hc(n, s), l = s;
            for (i in l) if (l.hasOwnProperty(i)) {
              var c = l[i];
              i === "style" ? qp(e, c) : i === "dangerouslySetInnerHTML" ? (c = c ? c.__html : void 0, c != null && Yp(e, c)) : i === "children" ? typeof c == "string" ? (n !== "textarea" || c !== "") && yi(e, c) : typeof c == "number" && yi(e, "" + c) : i !== "suppressContentEditableWarning" && i !== "suppressHydrationWarning" && i !== "autoFocus" && (gi.hasOwnProperty(i) ? c != null && i === "onScroll" && Ee("scroll", e) : c != null && xu(e, i, c, o));
            }
            switch (n) {
              case "input":
                Qi(e), Gd(e, r, !1);
                break;
              case "textarea":
                Qi(e), Vd(e);
                break;
              case "option":
                r.value != null && e.setAttribute("value", "" + or(r.value));
                break;
              case "select":
                e.multiple = !!r.multiple, i = r.value, i != null ? ds(e, !!r.multiple, i, !1) : r.defaultValue != null && ds(
                  e,
                  !!r.multiple,
                  r.defaultValue,
                  !0
                );
                break;
              default:
                typeof s.onClick == "function" && (e.onclick = io);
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
      return rt(t), null;
    case 6:
      if (e && t.stateNode != null) v0(e, t, e.memoizedProps, r);
      else {
        if (typeof r != "string" && t.stateNode === null) throw Error(W(166));
        if (n = Sr(Ei.current), Sr(xn.current), sa(t)) {
          if (r = t.stateNode, n = t.memoizedProps, r[pn] = t, (i = r.nodeValue !== n) && (e = Dt, e !== null)) switch (e.tag) {
            case 3:
              ra(r.nodeValue, n, (e.mode & 1) !== 0);
              break;
            case 5:
              e.memoizedProps.suppressHydrationWarning !== !0 && ra(r.nodeValue, n, (e.mode & 1) !== 0);
          }
          i && (t.flags |= 4);
        } else r = (n.nodeType === 9 ? n : n.ownerDocument).createTextNode(r), r[pn] = t, t.stateNode = r;
      }
      return rt(t), null;
    case 13:
      if (Ne(Fe), r = t.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
        if (Te && _t !== null && t.mode & 1 && !(t.flags & 128)) Pm(), ks(), t.flags |= 98560, i = !1;
        else if (i = sa(t), r !== null && r.dehydrated !== null) {
          if (e === null) {
            if (!i) throw Error(W(318));
            if (i = t.memoizedState, i = i !== null ? i.dehydrated : null, !i) throw Error(W(317));
            i[pn] = t;
          } else ks(), !(t.flags & 128) && (t.memoizedState = null), t.flags |= 4;
          rt(t), i = !1;
        } else en !== null && (Vc(en), en = null), i = !0;
        if (!i) return t.flags & 65536 ? t : null;
      }
      return t.flags & 128 ? (t.lanes = n, t) : (r = r !== null, r !== (e !== null && e.memoizedState !== null) && r && (t.child.flags |= 8192, t.mode & 1 && (e === null || Fe.current & 1 ? We === 0 && (We = 3) : ed())), t.updateQueue !== null && (t.flags |= 4), rt(t), null);
    case 4:
      return vs(), Oc(e, t), e === null && $i(t.stateNode.containerInfo), rt(t), null;
    case 10:
      return _u(t.type._context), rt(t), null;
    case 17:
      return $t(t.type) && ao(), rt(t), null;
    case 19:
      if (Ne(Fe), i = t.memoizedState, i === null) return rt(t), null;
      if (r = (t.flags & 128) !== 0, o = i.rendering, o === null) if (r) Os(i, !1);
      else {
        if (We !== 0 || e !== null && e.flags & 128) for (e = t.child; e !== null; ) {
          if (o = po(e), o !== null) {
            for (t.flags |= 128, Os(i, !1), r = o.updateQueue, r !== null && (t.updateQueue = r, t.flags |= 4), t.subtreeFlags = 0, r = n, n = t.child; n !== null; ) i = n, e = r, i.flags &= 14680066, o = i.alternate, o === null ? (i.childLanes = 0, i.lanes = e, i.child = null, i.subtreeFlags = 0, i.memoizedProps = null, i.memoizedState = null, i.updateQueue = null, i.dependencies = null, i.stateNode = null) : (i.childLanes = o.childLanes, i.lanes = o.lanes, i.child = o.child, i.subtreeFlags = 0, i.deletions = null, i.memoizedProps = o.memoizedProps, i.memoizedState = o.memoizedState, i.updateQueue = o.updateQueue, i.type = o.type, e = o.dependencies, i.dependencies = e === null ? null : { lanes: e.lanes, firstContext: e.firstContext }), n = n.sibling;
            return Ce(Fe, Fe.current & 1 | 2), t.child;
          }
          e = e.sibling;
        }
        i.tail !== null && _e() > js && (t.flags |= 128, r = !0, Os(i, !1), t.lanes = 4194304);
      }
      else {
        if (!r) if (e = po(o), e !== null) {
          if (t.flags |= 128, r = !0, n = e.updateQueue, n !== null && (t.updateQueue = n, t.flags |= 4), Os(i, !0), i.tail === null && i.tailMode === "hidden" && !o.alternate && !Te) return rt(t), null;
        } else 2 * _e() - i.renderingStartTime > js && n !== 1073741824 && (t.flags |= 128, r = !0, Os(i, !1), t.lanes = 4194304);
        i.isBackwards ? (o.sibling = t.child, t.child = o) : (n = i.last, n !== null ? n.sibling = o : t.child = o, i.last = o);
      }
      return i.tail !== null ? (t = i.tail, i.rendering = t, i.tail = t.sibling, i.renderingStartTime = _e(), t.sibling = null, n = Fe.current, Ce(Fe, r ? n & 1 | 2 : n & 1), t) : (rt(t), null);
    case 22:
    case 23:
      return Xu(), r = t.memoizedState !== null, e !== null && e.memoizedState !== null !== r && (t.flags |= 8192), r && t.mode & 1 ? At & 1073741824 && (rt(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : rt(t), null;
    case 24:
      return null;
    case 25:
      return null;
  }
  throw Error(W(156, t.tag));
}
function A2(e, t) {
  switch (Fu(t), t.tag) {
    case 1:
      return $t(t.type) && ao(), e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
    case 3:
      return vs(), Ne(jt), Ne(ot), Wu(), e = t.flags, e & 65536 && !(e & 128) ? (t.flags = e & -65537 | 128, t) : null;
    case 5:
      return Bu(t), null;
    case 13:
      if (Ne(Fe), e = t.memoizedState, e !== null && e.dehydrated !== null) {
        if (t.alternate === null) throw Error(W(340));
        ks();
      }
      return e = t.flags, e & 65536 ? (t.flags = e & -65537 | 128, t) : null;
    case 19:
      return Ne(Fe), null;
    case 4:
      return vs(), null;
    case 10:
      return _u(t.type._context), null;
    case 22:
    case 23:
      return Xu(), null;
    case 24:
      return null;
    default:
      return null;
  }
}
var oa = !1, at = !1, F2 = typeof WeakSet == "function" ? WeakSet : Set, Y = null;
function os(e, t) {
  var n = e.ref;
  if (n !== null) if (typeof n == "function") try {
    n(null);
  } catch (r) {
    Re(e, t, r);
  }
  else n.current = null;
}
function Bc(e, t, n) {
  try {
    n();
  } catch (r) {
    Re(e, t, r);
  }
}
var Df = !1;
function I2(e, t) {
  if ($c = no, e = Mm(), Tu(e)) {
    if ("selectionStart" in e) var n = { start: e.selectionStart, end: e.selectionEnd };
    else e: {
      n = (n = e.ownerDocument) && n.defaultView || window;
      var r = n.getSelection && n.getSelection();
      if (r && r.rangeCount !== 0) {
        n = r.anchorNode;
        var s = r.anchorOffset, i = r.focusNode;
        r = r.focusOffset;
        try {
          n.nodeType, i.nodeType;
        } catch {
          n = null;
          break e;
        }
        var o = 0, l = -1, c = -1, u = 0, f = 0, h = e, d = null;
        t: for (; ; ) {
          for (var g; h !== n || s !== 0 && h.nodeType !== 3 || (l = o + s), h !== i || r !== 0 && h.nodeType !== 3 || (c = o + r), h.nodeType === 3 && (o += h.nodeValue.length), (g = h.firstChild) !== null; )
            d = h, h = g;
          for (; ; ) {
            if (h === e) break t;
            if (d === n && ++u === s && (l = o), d === i && ++f === r && (c = o), (g = h.nextSibling) !== null) break;
            h = d, d = h.parentNode;
          }
          h = g;
        }
        n = l === -1 || c === -1 ? null : { start: l, end: c };
      } else n = null;
    }
    n = n || { start: 0, end: 0 };
  } else n = null;
  for (Sc = { focusedElem: e, selectionRange: n }, no = !1, Y = t; Y !== null; ) if (t = Y, e = t.child, (t.subtreeFlags & 1028) !== 0 && e !== null) e.return = t, Y = e;
  else for (; Y !== null; ) {
    t = Y;
    try {
      var y = t.alternate;
      if (t.flags & 1024) switch (t.tag) {
        case 0:
        case 11:
        case 15:
          break;
        case 1:
          if (y !== null) {
            var p = y.memoizedProps, w = y.memoizedState, m = t.stateNode, x = m.getSnapshotBeforeUpdate(t.elementType === t.type ? p : qt(t.type, p), w);
            m.__reactInternalSnapshotBeforeUpdate = x;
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
          throw Error(W(163));
      }
    } catch (M) {
      Re(t, t.return, M);
    }
    if (e = t.sibling, e !== null) {
      e.return = t.return, Y = e;
      break;
    }
    Y = t.return;
  }
  return y = Df, Df = !1, y;
}
function ci(e, t, n) {
  var r = t.updateQueue;
  if (r = r !== null ? r.lastEffect : null, r !== null) {
    var s = r = r.next;
    do {
      if ((s.tag & e) === e) {
        var i = s.destroy;
        s.destroy = void 0, i !== void 0 && Bc(t, n, i);
      }
      s = s.next;
    } while (s !== r);
  }
}
function Qo(e, t) {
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
function Wc(e) {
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
function b0(e) {
  var t = e.alternate;
  t !== null && (e.alternate = null, b0(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode, t !== null && (delete t[pn], delete t[Mi], delete t[Ec], delete t[g2], delete t[y2])), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
}
function j0(e) {
  return e.tag === 5 || e.tag === 3 || e.tag === 4;
}
function Pf(e) {
  e: for (; ; ) {
    for (; e.sibling === null; ) {
      if (e.return === null || j0(e.return)) return null;
      e = e.return;
    }
    for (e.sibling.return = e.return, e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18; ) {
      if (e.flags & 2 || e.child === null || e.tag === 4) continue e;
      e.child.return = e, e = e.child;
    }
    if (!(e.flags & 2)) return e.stateNode;
  }
}
function Kc(e, t, n) {
  var r = e.tag;
  if (r === 5 || r === 6) e = e.stateNode, t ? n.nodeType === 8 ? n.parentNode.insertBefore(e, t) : n.insertBefore(e, t) : (n.nodeType === 8 ? (t = n.parentNode, t.insertBefore(e, n)) : (t = n, t.appendChild(e)), n = n._reactRootContainer, n != null || t.onclick !== null || (t.onclick = io));
  else if (r !== 4 && (e = e.child, e !== null)) for (Kc(e, t, n), e = e.sibling; e !== null; ) Kc(e, t, n), e = e.sibling;
}
function Hc(e, t, n) {
  var r = e.tag;
  if (r === 5 || r === 6) e = e.stateNode, t ? n.insertBefore(e, t) : n.appendChild(e);
  else if (r !== 4 && (e = e.child, e !== null)) for (Hc(e, t, n), e = e.sibling; e !== null; ) Hc(e, t, n), e = e.sibling;
}
var Qe = null, Xt = !1;
function _n(e, t, n) {
  for (n = n.child; n !== null; ) $0(e, t, n), n = n.sibling;
}
function $0(e, t, n) {
  if (yn && typeof yn.onCommitFiberUnmount == "function") try {
    yn.onCommitFiberUnmount(Bo, n);
  } catch {
  }
  switch (n.tag) {
    case 5:
      at || os(n, t);
    case 6:
      var r = Qe, s = Xt;
      Qe = null, _n(e, t, n), Qe = r, Xt = s, Qe !== null && (Xt ? (e = Qe, n = n.stateNode, e.nodeType === 8 ? e.parentNode.removeChild(n) : e.removeChild(n)) : Qe.removeChild(n.stateNode));
      break;
    case 18:
      Qe !== null && (Xt ? (e = Qe, n = n.stateNode, e.nodeType === 8 ? Ll(e.parentNode, n) : e.nodeType === 1 && Ll(e, n), vi(e)) : Ll(Qe, n.stateNode));
      break;
    case 4:
      r = Qe, s = Xt, Qe = n.stateNode.containerInfo, Xt = !0, _n(e, t, n), Qe = r, Xt = s;
      break;
    case 0:
    case 11:
    case 14:
    case 15:
      if (!at && (r = n.updateQueue, r !== null && (r = r.lastEffect, r !== null))) {
        s = r = r.next;
        do {
          var i = s, o = i.destroy;
          i = i.tag, o !== void 0 && (i & 2 || i & 4) && Bc(n, t, o), s = s.next;
        } while (s !== r);
      }
      _n(e, t, n);
      break;
    case 1:
      if (!at && (os(n, t), r = n.stateNode, typeof r.componentWillUnmount == "function")) try {
        r.props = n.memoizedProps, r.state = n.memoizedState, r.componentWillUnmount();
      } catch (l) {
        Re(n, t, l);
      }
      _n(e, t, n);
      break;
    case 21:
      _n(e, t, n);
      break;
    case 22:
      n.mode & 1 ? (at = (r = at) || n.memoizedState !== null, _n(e, t, n), at = r) : _n(e, t, n);
      break;
    default:
      _n(e, t, n);
  }
}
function Of(e) {
  var t = e.updateQueue;
  if (t !== null) {
    e.updateQueue = null;
    var n = e.stateNode;
    n === null && (n = e.stateNode = new F2()), t.forEach(function(r) {
      var s = K2.bind(null, e, r);
      n.has(r) || (n.add(r), r.then(s, s));
    });
  }
}
function Jt(e, t) {
  var n = t.deletions;
  if (n !== null) for (var r = 0; r < n.length; r++) {
    var s = n[r];
    try {
      var i = e, o = t, l = o;
      e: for (; l !== null; ) {
        switch (l.tag) {
          case 5:
            Qe = l.stateNode, Xt = !1;
            break e;
          case 3:
            Qe = l.stateNode.containerInfo, Xt = !0;
            break e;
          case 4:
            Qe = l.stateNode.containerInfo, Xt = !0;
            break e;
        }
        l = l.return;
      }
      if (Qe === null) throw Error(W(160));
      $0(i, o, s), Qe = null, Xt = !1;
      var c = s.alternate;
      c !== null && (c.return = null), s.return = null;
    } catch (u) {
      Re(s, t, u);
    }
  }
  if (t.subtreeFlags & 12854) for (t = t.child; t !== null; ) S0(t, e), t = t.sibling;
}
function S0(e, t) {
  var n = e.alternate, r = e.flags;
  switch (e.tag) {
    case 0:
    case 11:
    case 14:
    case 15:
      if (Jt(t, e), on(e), r & 4) {
        try {
          ci(3, e, e.return), Qo(3, e);
        } catch (p) {
          Re(e, e.return, p);
        }
        try {
          ci(5, e, e.return);
        } catch (p) {
          Re(e, e.return, p);
        }
      }
      break;
    case 1:
      Jt(t, e), on(e), r & 512 && n !== null && os(n, n.return);
      break;
    case 5:
      if (Jt(t, e), on(e), r & 512 && n !== null && os(n, n.return), e.flags & 32) {
        var s = e.stateNode;
        try {
          yi(s, "");
        } catch (p) {
          Re(e, e.return, p);
        }
      }
      if (r & 4 && (s = e.stateNode, s != null)) {
        var i = e.memoizedProps, o = n !== null ? n.memoizedProps : i, l = e.type, c = e.updateQueue;
        if (e.updateQueue = null, c !== null) try {
          l === "input" && i.type === "radio" && i.name != null && Zp(s, i), pc(l, o);
          var u = pc(l, i);
          for (o = 0; o < c.length; o += 2) {
            var f = c[o], h = c[o + 1];
            f === "style" ? qp(s, h) : f === "dangerouslySetInnerHTML" ? Yp(s, h) : f === "children" ? yi(s, h) : xu(s, f, h, u);
          }
          switch (l) {
            case "input":
              cc(s, i);
              break;
            case "textarea":
              Vp(s, i);
              break;
            case "select":
              var d = s._wrapperState.wasMultiple;
              s._wrapperState.wasMultiple = !!i.multiple;
              var g = i.value;
              g != null ? ds(s, !!i.multiple, g, !1) : d !== !!i.multiple && (i.defaultValue != null ? ds(
                s,
                !!i.multiple,
                i.defaultValue,
                !0
              ) : ds(s, !!i.multiple, i.multiple ? [] : "", !1));
          }
          s[Mi] = i;
        } catch (p) {
          Re(e, e.return, p);
        }
      }
      break;
    case 6:
      if (Jt(t, e), on(e), r & 4) {
        if (e.stateNode === null) throw Error(W(162));
        s = e.stateNode, i = e.memoizedProps;
        try {
          s.nodeValue = i;
        } catch (p) {
          Re(e, e.return, p);
        }
      }
      break;
    case 3:
      if (Jt(t, e), on(e), r & 4 && n !== null && n.memoizedState.isDehydrated) try {
        vi(t.containerInfo);
      } catch (p) {
        Re(e, e.return, p);
      }
      break;
    case 4:
      Jt(t, e), on(e);
      break;
    case 13:
      Jt(t, e), on(e), s = e.child, s.flags & 8192 && (i = s.memoizedState !== null, s.stateNode.isHidden = i, !i || s.alternate !== null && s.alternate.memoizedState !== null || (Ju = _e())), r & 4 && Of(e);
      break;
    case 22:
      if (f = n !== null && n.memoizedState !== null, e.mode & 1 ? (at = (u = at) || f, Jt(t, e), at = u) : Jt(t, e), on(e), r & 8192) {
        if (u = e.memoizedState !== null, (e.stateNode.isHidden = u) && !f && e.mode & 1) for (Y = e, f = e.child; f !== null; ) {
          for (h = Y = f; Y !== null; ) {
            switch (d = Y, g = d.child, d.tag) {
              case 0:
              case 11:
              case 14:
              case 15:
                ci(4, d, d.return);
                break;
              case 1:
                os(d, d.return);
                var y = d.stateNode;
                if (typeof y.componentWillUnmount == "function") {
                  r = d, n = d.return;
                  try {
                    t = r, y.props = t.memoizedProps, y.state = t.memoizedState, y.componentWillUnmount();
                  } catch (p) {
                    Re(r, n, p);
                  }
                }
                break;
              case 5:
                os(d, d.return);
                break;
              case 22:
                if (d.memoizedState !== null) {
                  Wf(h);
                  continue;
                }
            }
            g !== null ? (g.return = d, Y = g) : Wf(h);
          }
          f = f.sibling;
        }
        e: for (f = null, h = e; ; ) {
          if (h.tag === 5) {
            if (f === null) {
              f = h;
              try {
                s = h.stateNode, u ? (i = s.style, typeof i.setProperty == "function" ? i.setProperty("display", "none", "important") : i.display = "none") : (l = h.stateNode, c = h.memoizedProps.style, o = c != null && c.hasOwnProperty("display") ? c.display : null, l.style.display = Jp("display", o));
              } catch (p) {
                Re(e, e.return, p);
              }
            }
          } else if (h.tag === 6) {
            if (f === null) try {
              h.stateNode.nodeValue = u ? "" : h.memoizedProps;
            } catch (p) {
              Re(e, e.return, p);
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
      Jt(t, e), on(e), r & 4 && Of(e);
      break;
    case 21:
      break;
    default:
      Jt(
        t,
        e
      ), on(e);
  }
}
function on(e) {
  var t = e.flags;
  if (t & 2) {
    try {
      e: {
        for (var n = e.return; n !== null; ) {
          if (j0(n)) {
            var r = n;
            break e;
          }
          n = n.return;
        }
        throw Error(W(160));
      }
      switch (r.tag) {
        case 5:
          var s = r.stateNode;
          r.flags & 32 && (yi(s, ""), r.flags &= -33);
          var i = Pf(e);
          Hc(e, i, s);
          break;
        case 3:
        case 4:
          var o = r.stateNode.containerInfo, l = Pf(e);
          Kc(e, l, o);
          break;
        default:
          throw Error(W(161));
      }
    } catch (c) {
      Re(e, e.return, c);
    }
    e.flags &= -3;
  }
  t & 4096 && (e.flags &= -4097);
}
function z2(e, t, n) {
  Y = e, M0(e);
}
function M0(e, t, n) {
  for (var r = (e.mode & 1) !== 0; Y !== null; ) {
    var s = Y, i = s.child;
    if (s.tag === 22 && r) {
      var o = s.memoizedState !== null || oa;
      if (!o) {
        var l = s.alternate, c = l !== null && l.memoizedState !== null || at;
        l = oa;
        var u = at;
        if (oa = o, (at = c) && !u) for (Y = s; Y !== null; ) o = Y, c = o.child, o.tag === 22 && o.memoizedState !== null ? Kf(s) : c !== null ? (c.return = o, Y = c) : Kf(s);
        for (; i !== null; ) Y = i, M0(i), i = i.sibling;
        Y = s, oa = l, at = u;
      }
      Bf(e);
    } else s.subtreeFlags & 8772 && i !== null ? (i.return = s, Y = i) : Bf(e);
  }
}
function Bf(e) {
  for (; Y !== null; ) {
    var t = Y;
    if (t.flags & 8772) {
      var n = t.alternate;
      try {
        if (t.flags & 8772) switch (t.tag) {
          case 0:
          case 11:
          case 15:
            at || Qo(5, t);
            break;
          case 1:
            var r = t.stateNode;
            if (t.flags & 4 && !at) if (n === null) r.componentDidMount();
            else {
              var s = t.elementType === t.type ? n.memoizedProps : qt(t.type, n.memoizedProps);
              r.componentDidUpdate(s, n.memoizedState, r.__reactInternalSnapshotBeforeUpdate);
            }
            var i = t.updateQueue;
            i !== null && Sf(t, i, r);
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
              Sf(t, o, n);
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
            throw Error(W(163));
        }
        at || t.flags & 512 && Wc(t);
      } catch (d) {
        Re(t, t.return, d);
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
function Wf(e) {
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
function Kf(e) {
  for (; Y !== null; ) {
    var t = Y;
    try {
      switch (t.tag) {
        case 0:
        case 11:
        case 15:
          var n = t.return;
          try {
            Qo(4, t);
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
          var i = t.return;
          try {
            Wc(t);
          } catch (c) {
            Re(t, i, c);
          }
          break;
        case 5:
          var o = t.return;
          try {
            Wc(t);
          } catch (c) {
            Re(t, o, c);
          }
      }
    } catch (c) {
      Re(t, t.return, c);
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
var R2 = Math.ceil, yo = zn.ReactCurrentDispatcher, Qu = zn.ReactCurrentOwner, Vt = zn.ReactCurrentBatchConfig, ke = 0, Ge = null, Oe = null, Je = 0, At = 0, ls = ur(0), We = 0, Ai = null, _r = 0, Yo = 0, Yu = 0, ui = null, vt = null, Ju = 0, js = 1 / 0, bn = null, xo = !1, Uc = null, rr = null, la = !1, Qn = null, ko = 0, di = 0, Gc = null, Fa = -1, Ia = 0;
function ft() {
  return ke & 6 ? _e() : Fa !== -1 ? Fa : Fa = _e();
}
function sr(e) {
  return e.mode & 1 ? ke & 2 && Je !== 0 ? Je & -Je : k2.transition !== null ? (Ia === 0 && (Ia = um()), Ia) : (e = je, e !== 0 || (e = window.event, e = e === void 0 ? 16 : ym(e.type)), e) : 1;
}
function rn(e, t, n, r) {
  if (50 < di) throw di = 0, Gc = null, Error(W(185));
  Oi(e, n, r), (!(ke & 2) || e !== Ge) && (e === Ge && (!(ke & 2) && (Yo |= n), We === 4 && Zn(e, Je)), St(e, r), n === 1 && ke === 0 && !(t.mode & 1) && (js = _e() + 500, Go && dr()));
}
function St(e, t) {
  var n = e.callbackNode;
  ky(e, t);
  var r = to(e, e === Ge ? Je : 0);
  if (r === 0) n !== null && Jd(n), e.callbackNode = null, e.callbackPriority = 0;
  else if (t = r & -r, e.callbackPriority !== t) {
    if (n != null && Jd(n), t === 1) e.tag === 0 ? x2(Hf.bind(null, e)) : Rm(Hf.bind(null, e)), p2(function() {
      !(ke & 6) && dr();
    }), n = null;
    else {
      switch (dm(r)) {
        case 1:
          n = ju;
          break;
        case 4:
          n = lm;
          break;
        case 16:
          n = eo;
          break;
        case 536870912:
          n = cm;
          break;
        default:
          n = eo;
      }
      n = I0(n, C0.bind(null, e));
    }
    e.callbackPriority = t, e.callbackNode = n;
  }
}
function C0(e, t) {
  if (Fa = -1, Ia = 0, ke & 6) throw Error(W(327));
  var n = e.callbackNode;
  if (gs() && e.callbackNode !== n) return null;
  var r = to(e, e === Ge ? Je : 0);
  if (r === 0) return null;
  if (r & 30 || r & e.expiredLanes || t) t = wo(e, r);
  else {
    t = r;
    var s = ke;
    ke |= 2;
    var i = L0();
    (Ge !== e || Je !== t) && (bn = null, js = _e() + 500, Ar(e, t));
    do
      try {
        P2();
        break;
      } catch (l) {
        E0(e, l);
      }
    while (!0);
    Ru(), yo.current = i, ke = s, Oe !== null ? t = 0 : (Ge = null, Je = 0, t = We);
  }
  if (t !== 0) {
    if (t === 2 && (s = kc(e), s !== 0 && (r = s, t = Zc(e, s))), t === 1) throw n = Ai, Ar(e, 0), Zn(e, r), St(e, _e()), n;
    if (t === 6) Zn(e, r);
    else {
      if (s = e.current.alternate, !(r & 30) && !_2(s) && (t = wo(e, r), t === 2 && (i = kc(e), i !== 0 && (r = i, t = Zc(e, i))), t === 1)) throw n = Ai, Ar(e, 0), Zn(e, r), St(e, _e()), n;
      switch (e.finishedWork = s, e.finishedLanes = r, t) {
        case 0:
        case 1:
          throw Error(W(345));
        case 2:
          mr(e, vt, bn);
          break;
        case 3:
          if (Zn(e, r), (r & 130023424) === r && (t = Ju + 500 - _e(), 10 < t)) {
            if (to(e, 0) !== 0) break;
            if (s = e.suspendedLanes, (s & r) !== r) {
              ft(), e.pingedLanes |= e.suspendedLanes & s;
              break;
            }
            e.timeoutHandle = Cc(mr.bind(null, e, vt, bn), t);
            break;
          }
          mr(e, vt, bn);
          break;
        case 4:
          if (Zn(e, r), (r & 4194240) === r) break;
          for (t = e.eventTimes, s = -1; 0 < r; ) {
            var o = 31 - nn(r);
            i = 1 << o, o = t[o], o > s && (s = o), r &= ~i;
          }
          if (r = s, r = _e() - r, r = (120 > r ? 120 : 480 > r ? 480 : 1080 > r ? 1080 : 1920 > r ? 1920 : 3e3 > r ? 3e3 : 4320 > r ? 4320 : 1960 * R2(r / 1960)) - r, 10 < r) {
            e.timeoutHandle = Cc(mr.bind(null, e, vt, bn), r);
            break;
          }
          mr(e, vt, bn);
          break;
        case 5:
          mr(e, vt, bn);
          break;
        default:
          throw Error(W(329));
      }
    }
  }
  return St(e, _e()), e.callbackNode === n ? C0.bind(null, e) : null;
}
function Zc(e, t) {
  var n = ui;
  return e.current.memoizedState.isDehydrated && (Ar(e, t).flags |= 256), e = wo(e, t), e !== 2 && (t = vt, vt = n, t !== null && Vc(t)), e;
}
function Vc(e) {
  vt === null ? vt = e : vt.push.apply(vt, e);
}
function _2(e) {
  for (var t = e; ; ) {
    if (t.flags & 16384) {
      var n = t.updateQueue;
      if (n !== null && (n = n.stores, n !== null)) for (var r = 0; r < n.length; r++) {
        var s = n[r], i = s.getSnapshot;
        s = s.value;
        try {
          if (!sn(i(), s)) return !1;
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
function Zn(e, t) {
  for (t &= ~Yu, t &= ~Yo, e.suspendedLanes |= t, e.pingedLanes &= ~t, e = e.expirationTimes; 0 < t; ) {
    var n = 31 - nn(t), r = 1 << n;
    e[n] = -1, t &= ~r;
  }
}
function Hf(e) {
  if (ke & 6) throw Error(W(327));
  gs();
  var t = to(e, 0);
  if (!(t & 1)) return St(e, _e()), null;
  var n = wo(e, t);
  if (e.tag !== 0 && n === 2) {
    var r = kc(e);
    r !== 0 && (t = r, n = Zc(e, r));
  }
  if (n === 1) throw n = Ai, Ar(e, 0), Zn(e, t), St(e, _e()), n;
  if (n === 6) throw Error(W(345));
  return e.finishedWork = e.current.alternate, e.finishedLanes = t, mr(e, vt, bn), St(e, _e()), null;
}
function qu(e, t) {
  var n = ke;
  ke |= 1;
  try {
    return e(t);
  } finally {
    ke = n, ke === 0 && (js = _e() + 500, Go && dr());
  }
}
function Dr(e) {
  Qn !== null && Qn.tag === 0 && !(ke & 6) && gs();
  var t = ke;
  ke |= 1;
  var n = Vt.transition, r = je;
  try {
    if (Vt.transition = null, je = 1, e) return e();
  } finally {
    je = r, Vt.transition = n, ke = t, !(ke & 6) && dr();
  }
}
function Xu() {
  At = ls.current, Ne(ls);
}
function Ar(e, t) {
  e.finishedWork = null, e.finishedLanes = 0;
  var n = e.timeoutHandle;
  if (n !== -1 && (e.timeoutHandle = -1, h2(n)), Oe !== null) for (n = Oe.return; n !== null; ) {
    var r = n;
    switch (Fu(r), r.tag) {
      case 1:
        r = r.type.childContextTypes, r != null && ao();
        break;
      case 3:
        vs(), Ne(jt), Ne(ot), Wu();
        break;
      case 5:
        Bu(r);
        break;
      case 4:
        vs();
        break;
      case 13:
        Ne(Fe);
        break;
      case 19:
        Ne(Fe);
        break;
      case 10:
        _u(r.type._context);
        break;
      case 22:
      case 23:
        Xu();
    }
    n = n.return;
  }
  if (Ge = e, Oe = e = ir(e.current, null), Je = At = t, We = 0, Ai = null, Yu = Yo = _r = 0, vt = ui = null, $r !== null) {
    for (t = 0; t < $r.length; t++) if (n = $r[t], r = n.interleaved, r !== null) {
      n.interleaved = null;
      var s = r.next, i = n.pending;
      if (i !== null) {
        var o = i.next;
        i.next = s, r.next = o;
      }
      n.pending = r;
    }
    $r = null;
  }
  return e;
}
function E0(e, t) {
  do {
    var n = Oe;
    try {
      if (Ru(), Na.current = go, mo) {
        for (var r = Ie.memoizedState; r !== null; ) {
          var s = r.queue;
          s !== null && (s.pending = null), r = r.next;
        }
        mo = !1;
      }
      if (Rr = 0, Ke = Be = Ie = null, li = !1, Li = 0, Qu.current = null, n === null || n.return === null) {
        We = 1, Ai = t, Oe = null;
        break;
      }
      e: {
        var i = e, o = n.return, l = n, c = t;
        if (t = Je, l.flags |= 32768, c !== null && typeof c == "object" && typeof c.then == "function") {
          var u = c, f = l, h = f.tag;
          if (!(f.mode & 1) && (h === 0 || h === 11 || h === 15)) {
            var d = f.alternate;
            d ? (f.updateQueue = d.updateQueue, f.memoizedState = d.memoizedState, f.lanes = d.lanes) : (f.updateQueue = null, f.memoizedState = null);
          }
          var g = Tf(o);
          if (g !== null) {
            g.flags &= -257, Af(g, o, l, i, t), g.mode & 1 && Nf(i, u, t), t = g, c = u;
            var y = t.updateQueue;
            if (y === null) {
              var p = /* @__PURE__ */ new Set();
              p.add(c), t.updateQueue = p;
            } else y.add(c);
            break e;
          } else {
            if (!(t & 1)) {
              Nf(i, u, t), ed();
              break e;
            }
            c = Error(W(426));
          }
        } else if (Te && l.mode & 1) {
          var w = Tf(o);
          if (w !== null) {
            !(w.flags & 65536) && (w.flags |= 256), Af(w, o, l, i, t), Iu(bs(c, l));
            break e;
          }
        }
        i = c = bs(c, l), We !== 4 && (We = 2), ui === null ? ui = [i] : ui.push(i), i = o;
        do {
          switch (i.tag) {
            case 3:
              i.flags |= 65536, t &= -t, i.lanes |= t;
              var m = d0(i, c, t);
              $f(i, m);
              break e;
            case 1:
              l = c;
              var x = i.type, k = i.stateNode;
              if (!(i.flags & 128) && (typeof x.getDerivedStateFromError == "function" || k !== null && typeof k.componentDidCatch == "function" && (rr === null || !rr.has(k)))) {
                i.flags |= 65536, t &= -t, i.lanes |= t;
                var M = f0(i, l, t);
                $f(i, M);
                break e;
              }
          }
          i = i.return;
        } while (i !== null);
      }
      T0(n);
    } catch (S) {
      t = S, Oe === n && n !== null && (Oe = n = n.return);
      continue;
    }
    break;
  } while (!0);
}
function L0() {
  var e = yo.current;
  return yo.current = go, e === null ? go : e;
}
function ed() {
  (We === 0 || We === 3 || We === 2) && (We = 4), Ge === null || !(_r & 268435455) && !(Yo & 268435455) || Zn(Ge, Je);
}
function wo(e, t) {
  var n = ke;
  ke |= 2;
  var r = L0();
  (Ge !== e || Je !== t) && (bn = null, Ar(e, t));
  do
    try {
      D2();
      break;
    } catch (s) {
      E0(e, s);
    }
  while (!0);
  if (Ru(), ke = n, yo.current = r, Oe !== null) throw Error(W(261));
  return Ge = null, Je = 0, We;
}
function D2() {
  for (; Oe !== null; ) N0(Oe);
}
function P2() {
  for (; Oe !== null && !uy(); ) N0(Oe);
}
function N0(e) {
  var t = F0(e.alternate, e, At);
  e.memoizedProps = e.pendingProps, t === null ? T0(e) : Oe = t, Qu.current = null;
}
function T0(e) {
  var t = e;
  do {
    var n = t.alternate;
    if (e = t.return, t.flags & 32768) {
      if (n = A2(n, t), n !== null) {
        n.flags &= 32767, Oe = n;
        return;
      }
      if (e !== null) e.flags |= 32768, e.subtreeFlags = 0, e.deletions = null;
      else {
        We = 6, Oe = null;
        return;
      }
    } else if (n = T2(n, t, At), n !== null) {
      Oe = n;
      return;
    }
    if (t = t.sibling, t !== null) {
      Oe = t;
      return;
    }
    Oe = t = e;
  } while (t !== null);
  We === 0 && (We = 5);
}
function mr(e, t, n) {
  var r = je, s = Vt.transition;
  try {
    Vt.transition = null, je = 1, O2(e, t, n, r);
  } finally {
    Vt.transition = s, je = r;
  }
  return null;
}
function O2(e, t, n, r) {
  do
    gs();
  while (Qn !== null);
  if (ke & 6) throw Error(W(327));
  n = e.finishedWork;
  var s = e.finishedLanes;
  if (n === null) return null;
  if (e.finishedWork = null, e.finishedLanes = 0, n === e.current) throw Error(W(177));
  e.callbackNode = null, e.callbackPriority = 0;
  var i = n.lanes | n.childLanes;
  if (wy(e, i), e === Ge && (Oe = Ge = null, Je = 0), !(n.subtreeFlags & 2064) && !(n.flags & 2064) || la || (la = !0, I0(eo, function() {
    return gs(), null;
  })), i = (n.flags & 15990) !== 0, n.subtreeFlags & 15990 || i) {
    i = Vt.transition, Vt.transition = null;
    var o = je;
    je = 1;
    var l = ke;
    ke |= 4, Qu.current = null, I2(e, n), S0(n, e), a2(Sc), no = !!$c, Sc = $c = null, e.current = n, z2(n), dy(), ke = l, je = o, Vt.transition = i;
  } else e.current = n;
  if (la && (la = !1, Qn = e, ko = s), i = e.pendingLanes, i === 0 && (rr = null), py(n.stateNode), St(e, _e()), t !== null) for (r = e.onRecoverableError, n = 0; n < t.length; n++) s = t[n], r(s.value, { componentStack: s.stack, digest: s.digest });
  if (xo) throw xo = !1, e = Uc, Uc = null, e;
  return ko & 1 && e.tag !== 0 && gs(), i = e.pendingLanes, i & 1 ? e === Gc ? di++ : (di = 0, Gc = e) : di = 0, dr(), null;
}
function gs() {
  if (Qn !== null) {
    var e = dm(ko), t = Vt.transition, n = je;
    try {
      if (Vt.transition = null, je = 16 > e ? 16 : e, Qn === null) var r = !1;
      else {
        if (e = Qn, Qn = null, ko = 0, ke & 6) throw Error(W(331));
        var s = ke;
        for (ke |= 4, Y = e.current; Y !== null; ) {
          var i = Y, o = i.child;
          if (Y.flags & 16) {
            var l = i.deletions;
            if (l !== null) {
              for (var c = 0; c < l.length; c++) {
                var u = l[c];
                for (Y = u; Y !== null; ) {
                  var f = Y;
                  switch (f.tag) {
                    case 0:
                    case 11:
                    case 15:
                      ci(8, f, i);
                  }
                  var h = f.child;
                  if (h !== null) h.return = f, Y = h;
                  else for (; Y !== null; ) {
                    f = Y;
                    var d = f.sibling, g = f.return;
                    if (b0(f), f === u) {
                      Y = null;
                      break;
                    }
                    if (d !== null) {
                      d.return = g, Y = d;
                      break;
                    }
                    Y = g;
                  }
                }
              }
              var y = i.alternate;
              if (y !== null) {
                var p = y.child;
                if (p !== null) {
                  y.child = null;
                  do {
                    var w = p.sibling;
                    p.sibling = null, p = w;
                  } while (p !== null);
                }
              }
              Y = i;
            }
          }
          if (i.subtreeFlags & 2064 && o !== null) o.return = i, Y = o;
          else e: for (; Y !== null; ) {
            if (i = Y, i.flags & 2048) switch (i.tag) {
              case 0:
              case 11:
              case 15:
                ci(9, i, i.return);
            }
            var m = i.sibling;
            if (m !== null) {
              m.return = i.return, Y = m;
              break e;
            }
            Y = i.return;
          }
        }
        var x = e.current;
        for (Y = x; Y !== null; ) {
          o = Y;
          var k = o.child;
          if (o.subtreeFlags & 2064 && k !== null) k.return = o, Y = k;
          else e: for (o = x; Y !== null; ) {
            if (l = Y, l.flags & 2048) try {
              switch (l.tag) {
                case 0:
                case 11:
                case 15:
                  Qo(9, l);
              }
            } catch (S) {
              Re(l, l.return, S);
            }
            if (l === o) {
              Y = null;
              break e;
            }
            var M = l.sibling;
            if (M !== null) {
              M.return = l.return, Y = M;
              break e;
            }
            Y = l.return;
          }
        }
        if (ke = s, dr(), yn && typeof yn.onPostCommitFiberRoot == "function") try {
          yn.onPostCommitFiberRoot(Bo, e);
        } catch {
        }
        r = !0;
      }
      return r;
    } finally {
      je = n, Vt.transition = t;
    }
  }
  return !1;
}
function Uf(e, t, n) {
  t = bs(n, t), t = d0(e, t, 1), e = nr(e, t, 1), t = ft(), e !== null && (Oi(e, 1, t), St(e, t));
}
function Re(e, t, n) {
  if (e.tag === 3) Uf(e, e, n);
  else for (; t !== null; ) {
    if (t.tag === 3) {
      Uf(t, e, n);
      break;
    } else if (t.tag === 1) {
      var r = t.stateNode;
      if (typeof t.type.getDerivedStateFromError == "function" || typeof r.componentDidCatch == "function" && (rr === null || !rr.has(r))) {
        e = bs(n, e), e = f0(t, e, 1), t = nr(t, e, 1), e = ft(), t !== null && (Oi(t, 1, e), St(t, e));
        break;
      }
    }
    t = t.return;
  }
}
function B2(e, t, n) {
  var r = e.pingCache;
  r !== null && r.delete(t), t = ft(), e.pingedLanes |= e.suspendedLanes & n, Ge === e && (Je & n) === n && (We === 4 || We === 3 && (Je & 130023424) === Je && 500 > _e() - Ju ? Ar(e, 0) : Yu |= n), St(e, t);
}
function A0(e, t) {
  t === 0 && (e.mode & 1 ? (t = qi, qi <<= 1, !(qi & 130023424) && (qi = 4194304)) : t = 1);
  var n = ft();
  e = Nn(e, t), e !== null && (Oi(e, t, n), St(e, n));
}
function W2(e) {
  var t = e.memoizedState, n = 0;
  t !== null && (n = t.retryLane), A0(e, n);
}
function K2(e, t) {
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
      throw Error(W(314));
  }
  r !== null && r.delete(t), A0(e, n);
}
var F0;
F0 = function(e, t, n) {
  if (e !== null) if (e.memoizedProps !== t.pendingProps || jt.current) bt = !0;
  else {
    if (!(e.lanes & n) && !(t.flags & 128)) return bt = !1, N2(e, t, n);
    bt = !!(e.flags & 131072);
  }
  else bt = !1, Te && t.flags & 1048576 && _m(t, co, t.index);
  switch (t.lanes = 0, t.tag) {
    case 2:
      var r = t.type;
      Aa(e, t), e = t.pendingProps;
      var s = xs(t, ot.current);
      ms(t, n), s = Hu(null, t, r, e, s, n);
      var i = Uu();
      return t.flags |= 1, typeof s == "object" && s !== null && typeof s.render == "function" && s.$$typeof === void 0 ? (t.tag = 1, t.memoizedState = null, t.updateQueue = null, $t(r) ? (i = !0, oo(t)) : i = !1, t.memoizedState = s.state !== null && s.state !== void 0 ? s.state : null, Pu(t), s.updater = Vo, t.stateNode = s, s._reactInternals = t, Ic(t, r, e, n), t = _c(null, t, r, !0, i, n)) : (t.tag = 0, Te && i && Au(t), ut(null, t, s, n), t = t.child), t;
    case 16:
      r = t.elementType;
      e: {
        switch (Aa(e, t), e = t.pendingProps, s = r._init, r = s(r._payload), t.type = r, s = t.tag = U2(r), e = qt(r, e), s) {
          case 0:
            t = Rc(null, t, r, e, n);
            break e;
          case 1:
            t = zf(null, t, r, e, n);
            break e;
          case 11:
            t = Ff(null, t, r, e, n);
            break e;
          case 14:
            t = If(null, t, r, qt(r.type, e), n);
            break e;
        }
        throw Error(W(
          306,
          r,
          ""
        ));
      }
      return t;
    case 0:
      return r = t.type, s = t.pendingProps, s = t.elementType === r ? s : qt(r, s), Rc(e, t, r, s, n);
    case 1:
      return r = t.type, s = t.pendingProps, s = t.elementType === r ? s : qt(r, s), zf(e, t, r, s, n);
    case 3:
      e: {
        if (g0(t), e === null) throw Error(W(387));
        r = t.pendingProps, i = t.memoizedState, s = i.element, Km(e, t), ho(t, r, null, n);
        var o = t.memoizedState;
        if (r = o.element, i.isDehydrated) if (i = { element: r, isDehydrated: !1, cache: o.cache, pendingSuspenseBoundaries: o.pendingSuspenseBoundaries, transitions: o.transitions }, t.updateQueue.baseState = i, t.memoizedState = i, t.flags & 256) {
          s = bs(Error(W(423)), t), t = Rf(e, t, r, n, s);
          break e;
        } else if (r !== s) {
          s = bs(Error(W(424)), t), t = Rf(e, t, r, n, s);
          break e;
        } else for (_t = tr(t.stateNode.containerInfo.firstChild), Dt = t, Te = !0, en = null, n = Bm(t, null, r, n), t.child = n; n; ) n.flags = n.flags & -3 | 4096, n = n.sibling;
        else {
          if (ks(), r === s) {
            t = Tn(e, t, n);
            break e;
          }
          ut(e, t, r, n);
        }
        t = t.child;
      }
      return t;
    case 5:
      return Hm(t), e === null && Tc(t), r = t.type, s = t.pendingProps, i = e !== null ? e.memoizedProps : null, o = s.children, Mc(r, s) ? o = null : i !== null && Mc(r, i) && (t.flags |= 32), m0(e, t), ut(e, t, o, n), t.child;
    case 6:
      return e === null && Tc(t), null;
    case 13:
      return y0(e, t, n);
    case 4:
      return Ou(t, t.stateNode.containerInfo), r = t.pendingProps, e === null ? t.child = ws(t, null, r, n) : ut(e, t, r, n), t.child;
    case 11:
      return r = t.type, s = t.pendingProps, s = t.elementType === r ? s : qt(r, s), Ff(e, t, r, s, n);
    case 7:
      return ut(e, t, t.pendingProps, n), t.child;
    case 8:
      return ut(e, t, t.pendingProps.children, n), t.child;
    case 12:
      return ut(e, t, t.pendingProps.children, n), t.child;
    case 10:
      e: {
        if (r = t.type._context, s = t.pendingProps, i = t.memoizedProps, o = s.value, Ce(uo, r._currentValue), r._currentValue = o, i !== null) if (sn(i.value, o)) {
          if (i.children === s.children && !jt.current) {
            t = Tn(e, t, n);
            break e;
          }
        } else for (i = t.child, i !== null && (i.return = t); i !== null; ) {
          var l = i.dependencies;
          if (l !== null) {
            o = i.child;
            for (var c = l.firstContext; c !== null; ) {
              if (c.context === r) {
                if (i.tag === 1) {
                  c = Cn(-1, n & -n), c.tag = 2;
                  var u = i.updateQueue;
                  if (u !== null) {
                    u = u.shared;
                    var f = u.pending;
                    f === null ? c.next = c : (c.next = f.next, f.next = c), u.pending = c;
                  }
                }
                i.lanes |= n, c = i.alternate, c !== null && (c.lanes |= n), Ac(
                  i.return,
                  n,
                  t
                ), l.lanes |= n;
                break;
              }
              c = c.next;
            }
          } else if (i.tag === 10) o = i.type === t.type ? null : i.child;
          else if (i.tag === 18) {
            if (o = i.return, o === null) throw Error(W(341));
            o.lanes |= n, l = o.alternate, l !== null && (l.lanes |= n), Ac(o, n, t), o = i.sibling;
          } else o = i.child;
          if (o !== null) o.return = i;
          else for (o = i; o !== null; ) {
            if (o === t) {
              o = null;
              break;
            }
            if (i = o.sibling, i !== null) {
              i.return = o.return, o = i;
              break;
            }
            o = o.return;
          }
          i = o;
        }
        ut(e, t, s.children, n), t = t.child;
      }
      return t;
    case 9:
      return s = t.type, r = t.pendingProps.children, ms(t, n), s = Qt(s), r = r(s), t.flags |= 1, ut(e, t, r, n), t.child;
    case 14:
      return r = t.type, s = qt(r, t.pendingProps), s = qt(r.type, s), If(e, t, r, s, n);
    case 15:
      return h0(e, t, t.type, t.pendingProps, n);
    case 17:
      return r = t.type, s = t.pendingProps, s = t.elementType === r ? s : qt(r, s), Aa(e, t), t.tag = 1, $t(r) ? (e = !0, oo(t)) : e = !1, ms(t, n), u0(t, r, s), Ic(t, r, s, n), _c(null, t, r, !0, e, n);
    case 19:
      return x0(e, t, n);
    case 22:
      return p0(e, t, n);
  }
  throw Error(W(156, t.tag));
};
function I0(e, t) {
  return om(e, t);
}
function H2(e, t, n, r) {
  this.tag = e, this.key = n, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = r, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
}
function Zt(e, t, n, r) {
  return new H2(e, t, n, r);
}
function td(e) {
  return e = e.prototype, !(!e || !e.isReactComponent);
}
function U2(e) {
  if (typeof e == "function") return td(e) ? 1 : 0;
  if (e != null) {
    if (e = e.$$typeof, e === wu) return 11;
    if (e === vu) return 14;
  }
  return 2;
}
function ir(e, t) {
  var n = e.alternate;
  return n === null ? (n = Zt(e.tag, t, e.key, e.mode), n.elementType = e.elementType, n.type = e.type, n.stateNode = e.stateNode, n.alternate = e, e.alternate = n) : (n.pendingProps = t, n.type = e.type, n.flags = 0, n.subtreeFlags = 0, n.deletions = null), n.flags = e.flags & 14680064, n.childLanes = e.childLanes, n.lanes = e.lanes, n.child = e.child, n.memoizedProps = e.memoizedProps, n.memoizedState = e.memoizedState, n.updateQueue = e.updateQueue, t = e.dependencies, n.dependencies = t === null ? null : { lanes: t.lanes, firstContext: t.firstContext }, n.sibling = e.sibling, n.index = e.index, n.ref = e.ref, n;
}
function za(e, t, n, r, s, i) {
  var o = 2;
  if (r = e, typeof e == "function") td(e) && (o = 1);
  else if (typeof e == "string") o = 5;
  else e: switch (e) {
    case qr:
      return Fr(n.children, s, i, t);
    case ku:
      o = 8, s |= 8;
      break;
    case sc:
      return e = Zt(12, n, t, s | 2), e.elementType = sc, e.lanes = i, e;
    case ic:
      return e = Zt(13, n, t, s), e.elementType = ic, e.lanes = i, e;
    case ac:
      return e = Zt(19, n, t, s), e.elementType = ac, e.lanes = i, e;
    case Hp:
      return Jo(n, s, i, t);
    default:
      if (typeof e == "object" && e !== null) switch (e.$$typeof) {
        case Wp:
          o = 10;
          break e;
        case Kp:
          o = 9;
          break e;
        case wu:
          o = 11;
          break e;
        case vu:
          o = 14;
          break e;
        case Hn:
          o = 16, r = null;
          break e;
      }
      throw Error(W(130, e == null ? e : typeof e, ""));
  }
  return t = Zt(o, n, t, s), t.elementType = e, t.type = r, t.lanes = i, t;
}
function Fr(e, t, n, r) {
  return e = Zt(7, e, r, t), e.lanes = n, e;
}
function Jo(e, t, n, r) {
  return e = Zt(22, e, r, t), e.elementType = Hp, e.lanes = n, e.stateNode = { isHidden: !1 }, e;
}
function _l(e, t, n) {
  return e = Zt(6, e, null, t), e.lanes = n, e;
}
function Dl(e, t, n) {
  return t = Zt(4, e.children !== null ? e.children : [], e.key, t), t.lanes = n, t.stateNode = { containerInfo: e.containerInfo, pendingChildren: null, implementation: e.implementation }, t;
}
function G2(e, t, n, r, s) {
  this.tag = t, this.containerInfo = e, this.finishedWork = this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.pendingContext = this.context = null, this.callbackPriority = 0, this.eventTimes = xl(0), this.expirationTimes = xl(-1), this.entangledLanes = this.finishedLanes = this.mutableReadLanes = this.expiredLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = xl(0), this.identifierPrefix = r, this.onRecoverableError = s, this.mutableSourceEagerHydrationData = null;
}
function nd(e, t, n, r, s, i, o, l, c) {
  return e = new G2(e, t, n, l, c), t === 1 ? (t = 1, i === !0 && (t |= 8)) : t = 0, i = Zt(3, null, null, t), e.current = i, i.stateNode = e, i.memoizedState = { element: r, isDehydrated: n, cache: null, transitions: null, pendingSuspenseBoundaries: null }, Pu(i), e;
}
function Z2(e, t, n) {
  var r = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
  return { $$typeof: Jr, key: r == null ? null : "" + r, children: e, containerInfo: t, implementation: n };
}
function z0(e) {
  if (!e) return lr;
  e = e._reactInternals;
  e: {
    if (Wr(e) !== e || e.tag !== 1) throw Error(W(170));
    var t = e;
    do {
      switch (t.tag) {
        case 3:
          t = t.stateNode.context;
          break e;
        case 1:
          if ($t(t.type)) {
            t = t.stateNode.__reactInternalMemoizedMergedChildContext;
            break e;
          }
      }
      t = t.return;
    } while (t !== null);
    throw Error(W(171));
  }
  if (e.tag === 1) {
    var n = e.type;
    if ($t(n)) return zm(e, n, t);
  }
  return t;
}
function R0(e, t, n, r, s, i, o, l, c) {
  return e = nd(n, r, !0, e, s, i, o, l, c), e.context = z0(null), n = e.current, r = ft(), s = sr(n), i = Cn(r, s), i.callback = t ?? null, nr(n, i, s), e.current.lanes = s, Oi(e, s, r), St(e, r), e;
}
function qo(e, t, n, r) {
  var s = t.current, i = ft(), o = sr(s);
  return n = z0(n), t.context === null ? t.context = n : t.pendingContext = n, t = Cn(i, o), t.payload = { element: e }, r = r === void 0 ? null : r, r !== null && (t.callback = r), e = nr(s, t, o), e !== null && (rn(e, s, o, i), La(e, s, o)), o;
}
function vo(e) {
  if (e = e.current, !e.child) return null;
  switch (e.child.tag) {
    case 5:
      return e.child.stateNode;
    default:
      return e.child.stateNode;
  }
}
function Gf(e, t) {
  if (e = e.memoizedState, e !== null && e.dehydrated !== null) {
    var n = e.retryLane;
    e.retryLane = n !== 0 && n < t ? n : t;
  }
}
function rd(e, t) {
  Gf(e, t), (e = e.alternate) && Gf(e, t);
}
function V2() {
  return null;
}
var _0 = typeof reportError == "function" ? reportError : function(e) {
  console.error(e);
};
function sd(e) {
  this._internalRoot = e;
}
Xo.prototype.render = sd.prototype.render = function(e) {
  var t = this._internalRoot;
  if (t === null) throw Error(W(409));
  qo(e, t, null, null);
};
Xo.prototype.unmount = sd.prototype.unmount = function() {
  var e = this._internalRoot;
  if (e !== null) {
    this._internalRoot = null;
    var t = e.containerInfo;
    Dr(function() {
      qo(null, e, null, null);
    }), t[Ln] = null;
  }
};
function Xo(e) {
  this._internalRoot = e;
}
Xo.prototype.unstable_scheduleHydration = function(e) {
  if (e) {
    var t = pm();
    e = { blockedOn: null, target: e, priority: t };
    for (var n = 0; n < Gn.length && t !== 0 && t < Gn[n].priority; n++) ;
    Gn.splice(n, 0, e), n === 0 && gm(e);
  }
};
function id(e) {
  return !(!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11);
}
function el(e) {
  return !(!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11 && (e.nodeType !== 8 || e.nodeValue !== " react-mount-point-unstable "));
}
function Zf() {
}
function Q2(e, t, n, r, s) {
  if (s) {
    if (typeof r == "function") {
      var i = r;
      r = function() {
        var u = vo(o);
        i.call(u);
      };
    }
    var o = R0(t, r, e, 0, null, !1, !1, "", Zf);
    return e._reactRootContainer = o, e[Ln] = o.current, $i(e.nodeType === 8 ? e.parentNode : e), Dr(), o;
  }
  for (; s = e.lastChild; ) e.removeChild(s);
  if (typeof r == "function") {
    var l = r;
    r = function() {
      var u = vo(c);
      l.call(u);
    };
  }
  var c = nd(e, 0, !1, null, null, !1, !1, "", Zf);
  return e._reactRootContainer = c, e[Ln] = c.current, $i(e.nodeType === 8 ? e.parentNode : e), Dr(function() {
    qo(t, c, n, r);
  }), c;
}
function tl(e, t, n, r, s) {
  var i = n._reactRootContainer;
  if (i) {
    var o = i;
    if (typeof s == "function") {
      var l = s;
      s = function() {
        var c = vo(o);
        l.call(c);
      };
    }
    qo(t, o, e, s);
  } else o = Q2(n, t, e, s, r);
  return vo(o);
}
fm = function(e) {
  switch (e.tag) {
    case 3:
      var t = e.stateNode;
      if (t.current.memoizedState.isDehydrated) {
        var n = Ys(t.pendingLanes);
        n !== 0 && ($u(t, n | 1), St(t, _e()), !(ke & 6) && (js = _e() + 500, dr()));
      }
      break;
    case 13:
      Dr(function() {
        var r = Nn(e, 1);
        if (r !== null) {
          var s = ft();
          rn(r, e, 1, s);
        }
      }), rd(e, 1);
  }
};
Su = function(e) {
  if (e.tag === 13) {
    var t = Nn(e, 134217728);
    if (t !== null) {
      var n = ft();
      rn(t, e, 134217728, n);
    }
    rd(e, 134217728);
  }
};
hm = function(e) {
  if (e.tag === 13) {
    var t = sr(e), n = Nn(e, t);
    if (n !== null) {
      var r = ft();
      rn(n, e, t, r);
    }
    rd(e, t);
  }
};
pm = function() {
  return je;
};
mm = function(e, t) {
  var n = je;
  try {
    return je = e, t();
  } finally {
    je = n;
  }
};
gc = function(e, t, n) {
  switch (t) {
    case "input":
      if (cc(e, n), t = n.name, n.type === "radio" && t != null) {
        for (n = e; n.parentNode; ) n = n.parentNode;
        for (n = n.querySelectorAll("input[name=" + JSON.stringify("" + t) + '][type="radio"]'), t = 0; t < n.length; t++) {
          var r = n[t];
          if (r !== e && r.form === e.form) {
            var s = Uo(r);
            if (!s) throw Error(W(90));
            Gp(r), cc(r, s);
          }
        }
      }
      break;
    case "textarea":
      Vp(e, n);
      break;
    case "select":
      t = n.value, t != null && ds(e, !!n.multiple, t, !1);
  }
};
tm = qu;
nm = Dr;
var Y2 = { usingClientEntryPoint: !1, Events: [Wi, ns, Uo, Xp, em, qu] }, Bs = { findFiberByHostInstance: jr, bundleType: 0, version: "18.3.1", rendererPackageName: "react-dom" }, J2 = { bundleType: Bs.bundleType, version: Bs.version, rendererPackageName: Bs.rendererPackageName, rendererConfig: Bs.rendererConfig, overrideHookState: null, overrideHookStateDeletePath: null, overrideHookStateRenamePath: null, overrideProps: null, overridePropsDeletePath: null, overridePropsRenamePath: null, setErrorHandler: null, setSuspenseHandler: null, scheduleUpdate: null, currentDispatcherRef: zn.ReactCurrentDispatcher, findHostInstanceByFiber: function(e) {
  return e = im(e), e === null ? null : e.stateNode;
}, findFiberByHostInstance: Bs.findFiberByHostInstance || V2, findHostInstancesForRefresh: null, scheduleRefresh: null, scheduleRoot: null, setRefreshHandler: null, getCurrentFiber: null, reconcilerVersion: "18.3.1-next-f1338f8080-20240426" };
if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
  var ca = __REACT_DEVTOOLS_GLOBAL_HOOK__;
  if (!ca.isDisabled && ca.supportsFiber) try {
    Bo = ca.inject(J2), yn = ca;
  } catch {
  }
}
Ot.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED = Y2;
Ot.createPortal = function(e, t) {
  var n = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
  if (!id(t)) throw Error(W(200));
  return Z2(e, t, null, n);
};
Ot.createRoot = function(e, t) {
  if (!id(e)) throw Error(W(299));
  var n = !1, r = "", s = _0;
  return t != null && (t.unstable_strictMode === !0 && (n = !0), t.identifierPrefix !== void 0 && (r = t.identifierPrefix), t.onRecoverableError !== void 0 && (s = t.onRecoverableError)), t = nd(e, 1, !1, null, null, n, !1, r, s), e[Ln] = t.current, $i(e.nodeType === 8 ? e.parentNode : e), new sd(t);
};
Ot.findDOMNode = function(e) {
  if (e == null) return null;
  if (e.nodeType === 1) return e;
  var t = e._reactInternals;
  if (t === void 0)
    throw typeof e.render == "function" ? Error(W(188)) : (e = Object.keys(e).join(","), Error(W(268, e)));
  return e = im(t), e = e === null ? null : e.stateNode, e;
};
Ot.flushSync = function(e) {
  return Dr(e);
};
Ot.hydrate = function(e, t, n) {
  if (!el(t)) throw Error(W(200));
  return tl(null, e, t, !0, n);
};
Ot.hydrateRoot = function(e, t, n) {
  if (!id(e)) throw Error(W(405));
  var r = n != null && n.hydratedSources || null, s = !1, i = "", o = _0;
  if (n != null && (n.unstable_strictMode === !0 && (s = !0), n.identifierPrefix !== void 0 && (i = n.identifierPrefix), n.onRecoverableError !== void 0 && (o = n.onRecoverableError)), t = R0(t, null, e, 1, n ?? null, s, !1, i, o), e[Ln] = t.current, $i(e), r) for (e = 0; e < r.length; e++) n = r[e], s = n._getVersion, s = s(n._source), t.mutableSourceEagerHydrationData == null ? t.mutableSourceEagerHydrationData = [n, s] : t.mutableSourceEagerHydrationData.push(
    n,
    s
  );
  return new Xo(t);
};
Ot.render = function(e, t, n) {
  if (!el(t)) throw Error(W(200));
  return tl(null, e, t, !1, n);
};
Ot.unmountComponentAtNode = function(e) {
  if (!el(e)) throw Error(W(40));
  return e._reactRootContainer ? (Dr(function() {
    tl(null, null, e, !1, function() {
      e._reactRootContainer = null, e[Ln] = null;
    });
  }), !0) : !1;
};
Ot.unstable_batchedUpdates = qu;
Ot.unstable_renderSubtreeIntoContainer = function(e, t, n, r) {
  if (!el(n)) throw Error(W(200));
  if (e == null || e._reactInternals === void 0) throw Error(W(38));
  return tl(e, t, n, !1, r);
};
Ot.version = "18.3.1-next-f1338f8080-20240426";
function D0() {
  if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
    try {
      __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(D0);
    } catch (e) {
      console.error(e);
    }
}
D0(), Dp.exports = Ot;
var q2 = Dp.exports, P0, Vf = q2;
P0 = Vf.createRoot, Vf.hydrateRoot;
function v(e, t) {
  const n = [];
  let r = e;
  for (; n.push(r - 1), r !== t; )
    r = r % 12 + 1;
  return n;
}
const ua = v(1, 12), ne = "Ontario", ar = [
  // ───────────────────────── Ontario, by season ─────────────────────────
  {
    id: "maple",
    name: "Maple syrup",
    kind: "other",
    origin: "local",
    art: "drop",
    colors: { main: "#b5641c", accent: "#f0b257" },
    sources: [{ region: ne, months: v(3, 4), peak: v(3, 4), storage: v(5, 2), note: "Sugar-bush season. Fresh syrup and maple festivals north of the city." }],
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
    sources: [{ region: ne, months: v(4, 5), peak: v(5, 5), note: "Foraged from Ontario woodlands for a few weeks only." }],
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
    sources: [{ region: ne, months: v(4, 6), peak: v(5, 5), note: "Forced rhubarb comes earlier, from March." }],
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
    sources: [{ region: ne, months: v(5, 5), peak: v(5, 5), note: "Ostrich-fern shoots, foraged for about three weeks." }],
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
    sources: [{ region: ne, months: v(5, 6), peak: v(5, 6), note: "Ontario asparagus is cut daily for about 6–8 weeks." }],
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
    sources: [{ region: ne, months: v(6, 10), peak: v(6, 6), note: "June-bearers peak in June. Day-neutral varieties carry on into October." }],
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
    sources: [{ region: ne, months: v(6, 10), peak: v(6, 7) }],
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
    sources: [{ region: ne, months: v(6, 10), peak: v(6, 7) }],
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
    sources: [{ region: ne, months: v(7, 8), peak: v(7, 7), note: "Niagara sweet and sour cherries. Sour cherries are the pie cherry." }],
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
    sources: [{ region: ne, months: v(7, 10), peak: v(7, 7), note: "Summer crop in July; fall-bearing raspberries carry on into October." }],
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
    sources: [{ region: ne, months: v(7, 9), peak: v(8, 8), note: "Cultivated highbush plus tiny wild blueberries from the north." }],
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
    sources: [{ region: ne, months: v(7, 10), peak: v(8, 8) }],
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
    sources: [{ region: ne, months: v(7, 10), peak: v(7, 8) }],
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
    sources: [{ region: ne, months: v(7, 10), peak: v(8, 9), note: "Field and heirloom tomatoes. Roma bushels in September are sauce season." }],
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
    sources: [{ region: ne, months: v(7, 9), peak: v(8, 8), note: "Niagara peaches. Redhaven early, then freestones." }],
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
    sources: [{ region: ne, months: v(7, 10), peak: v(8, 9), note: "Including Italian prune plums, great for baking." }],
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
    sources: [{ region: ne, months: v(8, 10), peak: v(9, 9), storage: v(11, 2), note: "Bartlett first, then Bosc." }],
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
    sources: [{ region: ne, months: v(8, 11), peak: v(9, 10), storage: v(12, 7), note: "Honeycrisp, McIntosh, Ambrosia, Northern Spy for pie." }],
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
    sources: [{ region: ne, months: v(9, 10), peak: v(9, 9), note: "Niagara Concord and Coronation grapes ripen from September; other Ontario grapes start in August." }],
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
    sources: [{ region: ne, months: v(7, 10), peak: v(7, 8), storage: v(11, 3), note: "Scapes in June, fresh bulbs from July." }],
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
    sources: [{ region: ne, months: v(6, 10), peak: v(8, 9) }],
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
    sources: [{ region: ne, months: v(6, 11), peak: v(9, 10), note: "Look for purple, orange and romanesco at markets." }],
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
    sources: [{ region: ne, months: v(6, 11), peak: v(10, 11), note: "Sweeter after the first frost." }],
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
    sources: [{ region: ne, months: v(7, 11), peak: v(9, 10), storage: v(12, 6), note: "Holland Marsh carrots are stored right through spring." }],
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
    sources: [{ region: ne, months: v(7, 11), peak: v(9, 10), storage: v(12, 4) }],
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
    sources: [{ region: ne, months: v(7, 10), peak: v(9, 10), storage: v(11, 6), note: "Tiny new potatoes in July. Main harvest in fall." }],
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
    sources: [{ region: ne, months: v(8, 9), peak: v(8, 9), storage: v(10, 7), note: "Holland Marsh onions are cured and stored nearly year-round." }],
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
    sources: [{ region: ne, months: v(8, 11), peak: v(10, 11), storage: v(12, 2) }],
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
    sources: [{ region: ne, months: v(9, 10), peak: v(10, 10), storage: v(11, 8), note: "Grown in Norfolk County and cured for winter." }],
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
    sources: [{ region: ne, months: v(9, 10), peak: v(10, 10), note: "Small sugar or pie pumpkins are the ones to cook with." }],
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
    sources: [{ region: ne, months: v(8, 11), peak: v(9, 10), storage: v(12, 1), note: "Butternut, acorn, delicata, kabocha, spaghetti." }],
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
    sources: [{ region: ne, months: v(9, 11), peak: v(10, 11), note: "Often sold on the stalk in fall. Sweeter after frost." }],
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
    sources: [{ region: ne, months: v(8, 10), peak: v(10, 10), note: "Harvested in Muskoka bogs, peaking around Thanksgiving." }],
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
    sources: [{ region: ne, months: v(6, 11), peak: v(9, 10), storage: v(12, 4), note: "Green, red, savoy, and napa for kimchi season." }],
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
    sources: [{ region: ne, months: [...v(8, 11), ...v(4, 4)], peak: [...v(10, 11), ...v(4, 4)], storage: v(12, 3), note: "Overwintered, spring-dug parsnips in April are the sweetest of all." }],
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
    sources: [{ region: ne, months: v(6, 10), peak: v(7, 8), note: "Green beans and yellow wax beans." }],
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
    sources: [{ region: ne, months: v(5, 11), peak: v(5, 6) }],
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
    sources: [{ region: ne, months: v(5, 10), peak: v(5, 6), note: "A cool-weather crop: best in spring, with a second crop in fall." }],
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
    sources: [{ region: ne, months: v(8, 10), peak: v(8, 9), note: "Look for slim Asian and small Italian types at the market too." }],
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
    sources: [{ region: ne, months: v(7, 10), peak: v(8, 9), note: "Much of it from the Holland Marsh, north of the city." }],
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
    sources: [{ region: ne, months: v(7, 9), peak: v(8, 8) }],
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
    sources: [{ region: ne, months: v(8, 9), peak: v(8, 8) }],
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
    sources: [{ region: ne, months: v(8, 9), peak: v(8, 8), note: "Niagara orchards, alongside the peaches." }],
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
    sources: [{ region: ne, months: v(6, 7), peak: v(6, 6), note: "Ripens around the same time as the first strawberries." }],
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
    sources: [{ region: ne, months: v(7, 8), peak: v(7, 7) }],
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
    sources: [{ region: ne, months: v(7, 8), peak: v(7, 7) }],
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
    sources: [{ region: ne, months: v(6, 7), peak: v(6, 6), note: "Snapped off the garlic plants in June so the bulbs fatten." }],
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
    sources: [{ region: ne, months: v(9, 11), peak: v(10, 11), storage: v(12, 8), note: 'Often sold waxed, and often labelled "turnip".' }],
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
    sources: [{ region: ne, months: v(6, 11), peak: v(9, 10) }],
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
    sources: [{ region: ne, months: v(7, 10), peak: v(9, 10) }],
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
    sources: [{ region: ne, months: v(6, 11), peak: v(10, 11) }],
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
    sources: [{ region: ne, months: v(8, 10), peak: v(8, 9), note: "Late summer until frost." }],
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
    sources: [{ region: ne, months: v(4, 5), peak: v(5, 5), note: "Wild-foraged in spring woods. Supply is never certain." }],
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
    sources: [{ region: ne, months: v(7, 8), peak: v(7, 7), note: "Foraged from mid-July into early August." }],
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
    sources: [{ region: ne, months: ua, note: "Ontario mushroom farms grow year-round. Wild chanterelles and morels appear seasonally." }],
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
    sources: [{ region: "Ontario (Leamington)", months: ua, peak: v(3, 10), note: "Leamington greenhouses. Best spring through fall." }],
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
    sources: [{ region: "Ontario (Leamington)", months: ua, peak: v(3, 11), note: "Field peppers join from July to October." }],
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
    sources: [{ region: "Ontario (Leamington)", months: ua, peak: v(3, 10) }],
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
], O0 = [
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
], X2 = [
  { area: "Annex", postal: "M5R" },
  { area: "Yonge & Eglinton", postal: "M4P" },
  { area: "North York", postal: "M2N" }
];
function ex(e) {
  const t = e.near.replace(/^near /, "");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${e.name} ${t} Toronto`)}`;
}
function Qf(e, t) {
  return `https://flipp.com/en-ca/search/${encodeURIComponent(e)}?postal_code=${t}`;
}
const ad = O0.filter((e) => e.favorite);
function tx(e) {
  return O0.filter((t) => !t.favorite && t.tags.some((n) => e.includes(n)));
}
const nx = /\b(juices?|juicy drink|smoothies?|frozen|dried|canned|chips|crisps|cereal|granola|bars?|cookies?|muffins?|breads?|loaf|yogh?o?urts?|ice cream|jams?|jelly|preserves?|sauces?|soups?|salsa|ketchup|capsules?|tablets?|softgels?|vitamins?|supplements?|probiotics?|chewables?|powders?|extracts?|oils?|teas?|cleaners?|soaps?|shampoo|lotion|candles?|popcorn|seeds?|pie mix|purees?|pouch(es)?|cand(y|ies)|gumm(y|ies)|kombucha|drinks?|beverages?|wine|cider|vinegar|kefir|cheese|crackers?|pies?(?! pumpkin)|tarts?|cakes?|spread|dressing|dips?|hummus|baby food|flavou?r(ed)?|scented|urinary|bladder|d-mannose|trays?|platters?|ready to cook|glazed|eggnog|toast)\b|\d+\s*ml\b/i, B0 = {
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
}, rx = /chile|chilean/i;
function sx(e, t) {
  var r;
  const n = B0[e];
  return !(!n || !n.re.test(t) || nx.test(t) || (r = n.not) != null && r.test(t) || e === "chileancherries" && !rx.test(t));
}
const ix = [...new Set(Object.values(B0).flatMap((e) => e.find))], W0 = "/api/toronto", Yf = { lb: 1, g: 1 / 453.592, kg: 2.20462, oz: 1 / 16 };
function $n(e) {
  if (e.price_unit === "lb") return { cents: e.price_cents, per: "lb" };
  if (e.size_value && e.size_unit && Yf[e.size_unit]) {
    const t = e.size_value * Yf[e.size_unit];
    return { cents: Math.round(e.price_cents / t), per: "lb" };
  }
  return e.price_unit === "ea" ? { cents: e.price_cents, per: "ea" } : null;
}
const fi = (e) => `$${(e / 100).toFixed(2)}`;
function K0(e) {
  const t = fi(e.price_cents);
  return e.price_unit === "lb" ? `${t}/lb` : e.size_value && e.size_unit ? `${t} · ${e.size_value} ${e.size_unit}` : e.price_unit === "ea" ? `${t}/ea` : t;
}
const ax = () => {
  const e = /* @__PURE__ */ new Date();
  return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
}, od = (e, t = ax()) => !!e.valid_to && e.valid_to >= t;
async function ox(e) {
  const t = new Date(Date.now() - 3456e7).toISOString().slice(0, 10), n = ad.map((l) => l.tracker).filter((l) => !!l), r = `${W0}/api/flyer-prices?stores=${encodeURIComponent(n.join(","))}&match=${encodeURIComponent(ix.join(","))}&since=${t}`, s = await fetch(r, { signal: e });
  if (!s.ok) throw new Error(`tracker answered ${s.status}`);
  const { rows: i } = await s.json(), o = /* @__PURE__ */ new Map();
  for (const l of ar) {
    const c = i.filter((u) => sx(l.id, `${u.brand ?? ""} ${u.name}`));
    c.length && o.set(l.id, c);
  }
  return o;
}
async function H0(e) {
  const t = await fetch(`${W0}/api/ttc-alerts`, { signal: e });
  if (!t.ok) throw new Error(`tracker answered ${t.status}`);
  return await t.json();
}
const Dn = (e) => e.header.replace(/^[^:]{1,40}:\s*/, ""), D = (e, t, n) => ({ name: e, x: t, y: n }), kn = [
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
], lx = {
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
function bo(e) {
  const t = e.toLowerCase().replace(/[.'’]/g, "").replace(/ stations?$/, "").replace(/\s+/g, " ").trim();
  return lx[t] ?? t;
}
function Jf(e, t) {
  if (!t) return -1;
  const n = bo(t);
  return e.stations.findIndex((r) => bo(r.name) === n);
}
function cx() {
  const e = /* @__PURE__ */ new Map();
  for (const t of kn)
    for (const n of t.stations) {
      const r = e.get(n.name);
      r ? r.lines.push(t.id) : e.set(n.name, { ...n, lines: [t.id] });
    }
  return [...e.values()];
}
const ux = /move slower than usual/i, dx = /* @__PURE__ */ new Set(["Subway", "LRT", "Light Rail"]), fx = (e, t) => (!e.start || Date.parse(e.start) <= t + 6e4) && (!e.end || Date.parse(e.end) > t), hx = /\bno (?:subway |train |lrt )?service\b/i, px = /\bnightly\b|\bevery night\b|\beach night\b/i, mx = /\bthis weekend\b|\bSaturday and Sunday\b|\ball weekend\b/i, gx = /\b(?:starting|beginning|from)\s+(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*([ap])\.?\s?m\b/i;
function yx(e) {
  if (e.effect === "NO_SERVICE" || !hx.test(e.header)) return null;
  if (px.test(e.header)) {
    const t = gx.exec(e.header);
    if (!t) return null;
    const n = Number(t[1]) % 12 + (t[3].toLowerCase() === "p" ? 12 : 0), r = Number(t[2] ?? 0);
    return { nightly: { from: n * 60 + r, text: `${t[1]}:${t[2] ?? "00"} ${t[3].toLowerCase()}.m.` } };
  }
  return mx.test(e.header) ? { weekend: !0 } : null;
}
function xx(e) {
  const t = new Intl.DateTimeFormat("en-CA", { hour: "numeric", minute: "numeric", weekday: "short", hourCycle: "h23", timeZone: "America/Toronto" }).formatToParts(new Date(e)), n = (s) => {
    var i;
    return ((i = t.find((o) => o.type === s)) == null ? void 0 : i.value) ?? "";
  }, r = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(n("weekday").slice(0, 3));
  return { min: Number(n("hour")) * 60 + Number(n("minute")), dow: r };
}
function kx(e, t) {
  const { min: n, dow: r } = xx(t);
  if ("weekend" in e)
    return { closed: r === 6 || r === 0 || r === 1 && n < 120, soon: "Closed this weekend" };
  const s = (r === 0 ? 8 : 6) * 60, { from: i, text: o } = e.nightly;
  return { closed: i > s ? n >= i || n < s : n >= i && n < s, soon: `Closes ${o} tonight` };
}
function wx(e) {
  return e.effect === "NO_EFFECT" ? "clear" : ux.test(e.header) ? "slow" : e.effect === "NO_SERVICE" ? "closed" : e.effect === "REDUCED_SERVICE" || e.effect === "MODIFIED_SERVICE" ? "notice" : "delay";
}
const vx = (e) => dx.has(e.type ?? "") || /^Line [1-6]\b/i.test(e.header);
function U0(e, t = Date.now()) {
  const n = e.alerts.filter((c) => fx(c, t)), r = [], s = {};
  for (const c of n) {
    if (c.kind !== "route" || !vx(c)) continue;
    const u = yx(c), f = u ? kx(u, t) : null;
    for (const h of kn) {
      if (!c.routes.includes(h.id)) continue;
      const d = h.stations.length - 1;
      let g = Jf(h, c.stopStart ?? c.stopEnd), y = Jf(h, c.stopEnd ?? c.stopStart);
      !c.stopStart && !c.stopEnd && (g = 0, y = d), (g < 0 || y < 0) && (g = 0, y = d);
      const p = f != null && f.closed ? "closed" : wx(c);
      f && !f.closed && (s[h.id] = f.soon), r.push({ line: h.id, from: Math.min(g, y), to: Math.max(g, y), kind: p, alert: c });
    }
  }
  const i = new Map(kn.flatMap((c) => c.stations).map((c) => [bo(c.name), c.name])), o = [];
  for (const c of n) {
    if (c.kind !== "access") continue;
    const u = i.get(bo(c.header.split(":")[0]));
    u && o.push({ station: u, what: c.type ?? "", alert: c });
  }
  const l = {};
  for (const c of kn) {
    const u = r.filter((h) => h.line === c.id), f = (h) => h.from === 0 && h.to === c.stations.length - 1;
    l[c.id] = u.some((h) => h.kind === "closed" && f(h)) ? "closed" : u.some((h) => h.kind === "closed") ? "part" : u.some((h) => h.kind === "delay") ? "delay" : u.some((h) => h.kind === "slow") ? "slow" : "normal";
  }
  return { stretches: r, outages: o, state: l, soon: s };
}
var Cs = {};
/**
 * @license React
 * react-dom-server-legacy.browser.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var G0 = R;
function de(e) {
  for (var t = "https://reactjs.org/docs/error-decoder.html?invariant=" + e, n = 1; n < arguments.length; n++) t += "&args[]=" + encodeURIComponent(arguments[n]);
  return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
}
var kt = Object.prototype.hasOwnProperty, bx = /^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/, qf = {}, Xf = {};
function Z0(e) {
  return kt.call(Xf, e) ? !0 : kt.call(qf, e) ? !1 : bx.test(e) ? Xf[e] = !0 : (qf[e] = !0, !1);
}
function mt(e, t, n, r, s, i, o) {
  this.acceptsBooleans = t === 2 || t === 3 || t === 4, this.attributeName = r, this.attributeNamespace = s, this.mustUseProperty = n, this.propertyName = e, this.type = t, this.sanitizeURL = i, this.removeEmptyString = o;
}
var Xe = {};
"children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(e) {
  Xe[e] = new mt(e, 0, !1, e, null, !1, !1);
});
[["acceptCharset", "accept-charset"], ["className", "class"], ["htmlFor", "for"], ["httpEquiv", "http-equiv"]].forEach(function(e) {
  var t = e[0];
  Xe[t] = new mt(t, 1, !1, e[1], null, !1, !1);
});
["contentEditable", "draggable", "spellCheck", "value"].forEach(function(e) {
  Xe[e] = new mt(e, 2, !1, e.toLowerCase(), null, !1, !1);
});
["autoReverse", "externalResourcesRequired", "focusable", "preserveAlpha"].forEach(function(e) {
  Xe[e] = new mt(e, 2, !1, e, null, !1, !1);
});
"allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(e) {
  Xe[e] = new mt(e, 3, !1, e.toLowerCase(), null, !1, !1);
});
["checked", "multiple", "muted", "selected"].forEach(function(e) {
  Xe[e] = new mt(e, 3, !0, e, null, !1, !1);
});
["capture", "download"].forEach(function(e) {
  Xe[e] = new mt(e, 4, !1, e, null, !1, !1);
});
["cols", "rows", "size", "span"].forEach(function(e) {
  Xe[e] = new mt(e, 6, !1, e, null, !1, !1);
});
["rowSpan", "start"].forEach(function(e) {
  Xe[e] = new mt(e, 5, !1, e.toLowerCase(), null, !1, !1);
});
var ld = /[\-:]([a-z])/g;
function cd(e) {
  return e[1].toUpperCase();
}
"accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(e) {
  var t = e.replace(
    ld,
    cd
  );
  Xe[t] = new mt(t, 1, !1, e, null, !1, !1);
});
"xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(e) {
  var t = e.replace(ld, cd);
  Xe[t] = new mt(t, 1, !1, e, "http://www.w3.org/1999/xlink", !1, !1);
});
["xml:base", "xml:lang", "xml:space"].forEach(function(e) {
  var t = e.replace(ld, cd);
  Xe[t] = new mt(t, 1, !1, e, "http://www.w3.org/XML/1998/namespace", !1, !1);
});
["tabIndex", "crossOrigin"].forEach(function(e) {
  Xe[e] = new mt(e, 1, !1, e.toLowerCase(), null, !1, !1);
});
Xe.xlinkHref = new mt("xlinkHref", 1, !1, "xlink:href", "http://www.w3.org/1999/xlink", !0, !1);
["src", "href", "action", "formAction"].forEach(function(e) {
  Xe[e] = new mt(e, 1, !1, e.toLowerCase(), null, !0, !0);
});
var Ra = {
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
}, jx = ["Webkit", "ms", "Moz", "O"];
Object.keys(Ra).forEach(function(e) {
  jx.forEach(function(t) {
    t = t + e.charAt(0).toUpperCase() + e.substring(1), Ra[t] = Ra[e];
  });
});
var $x = /["'&<>]/;
function dt(e) {
  if (typeof e == "boolean" || typeof e == "number") return "" + e;
  e = "" + e;
  var t = $x.exec(e);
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
var Sx = /([A-Z])/g, Mx = /^ms-/, Qc = Array.isArray;
function vn(e, t) {
  return { insertionMode: e, selectedValue: t };
}
function Cx(e, t, n) {
  switch (t) {
    case "select":
      return vn(1, n.value != null ? n.value : n.defaultValue);
    case "svg":
      return vn(2, null);
    case "math":
      return vn(3, null);
    case "foreignObject":
      return vn(1, null);
    case "table":
      return vn(4, null);
    case "thead":
    case "tbody":
    case "tfoot":
      return vn(5, null);
    case "colgroup":
      return vn(7, null);
    case "tr":
      return vn(6, null);
  }
  return 4 <= e.insertionMode || e.insertionMode === 0 ? vn(1, null) : e;
}
var eh = /* @__PURE__ */ new Map();
function V0(e, t, n) {
  if (typeof n != "object") throw Error(de(62));
  t = !0;
  for (var r in n) if (kt.call(n, r)) {
    var s = n[r];
    if (s != null && typeof s != "boolean" && s !== "") {
      if (r.indexOf("--") === 0) {
        var i = dt(r);
        s = dt(("" + s).trim());
      } else {
        i = r;
        var o = eh.get(i);
        o !== void 0 || (o = dt(i.replace(Sx, "-$1").toLowerCase().replace(Mx, "-ms-")), eh.set(i, o)), i = o, s = typeof s == "number" ? s === 0 || kt.call(Ra, r) ? "" + s : s + "px" : dt(("" + s).trim());
      }
      t ? (t = !1, e.push(' style="', i, ":", s)) : e.push(";", i, ":", s);
    }
  }
  t || e.push('"');
}
function Lt(e, t, n, r) {
  switch (n) {
    case "style":
      V0(e, t, r);
      return;
    case "defaultValue":
    case "defaultChecked":
    case "innerHTML":
    case "suppressContentEditableWarning":
    case "suppressHydrationWarning":
      return;
  }
  if (!(2 < n.length) || n[0] !== "o" && n[0] !== "O" || n[1] !== "n" && n[1] !== "N") {
    if (t = Xe.hasOwnProperty(n) ? Xe[n] : null, t !== null) {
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
          r === !0 ? e.push(" ", n, '=""') : r !== !1 && e.push(" ", n, '="', dt(r), '"');
          break;
        case 5:
          isNaN(r) || e.push(" ", n, '="', dt(r), '"');
          break;
        case 6:
          !isNaN(r) && 1 <= r && e.push(" ", n, '="', dt(r), '"');
          break;
        default:
          t.sanitizeURL && (r = "" + r), e.push(" ", n, '="', dt(r), '"');
      }
    } else if (Z0(n)) {
      switch (typeof r) {
        case "function":
        case "symbol":
          return;
        case "boolean":
          if (t = n.toLowerCase().slice(0, 5), t !== "data-" && t !== "aria-") return;
      }
      e.push(" ", n, '="', dt(r), '"');
    }
  }
}
function _a(e, t, n) {
  if (t != null) {
    if (n != null) throw Error(de(60));
    if (typeof t != "object" || !("__html" in t)) throw Error(de(61));
    t = t.__html, t != null && e.push("" + t);
  }
}
function Ex(e) {
  var t = "";
  return G0.Children.forEach(e, function(n) {
    n != null && (t += n);
  }), t;
}
function Pl(e, t, n, r) {
  e.push(cn(n));
  var s = n = null, i;
  for (i in t) if (kt.call(t, i)) {
    var o = t[i];
    if (o != null) switch (i) {
      case "children":
        n = o;
        break;
      case "dangerouslySetInnerHTML":
        s = o;
        break;
      default:
        Lt(e, r, i, o);
    }
  }
  return e.push(">"), _a(e, s, n), typeof n == "string" ? (e.push(dt(n)), null) : n;
}
var Lx = /^[a-zA-Z][a-zA-Z:_\.\-\d]*$/, th = /* @__PURE__ */ new Map();
function cn(e) {
  var t = th.get(e);
  if (t === void 0) {
    if (!Lx.test(e)) throw Error(de(65, e));
    t = "<" + e, th.set(e, t);
  }
  return t;
}
function Nx(e, t, n, r, s) {
  switch (t) {
    case "select":
      e.push(cn("select"));
      var i = null, o = null;
      for (f in n) if (kt.call(n, f)) {
        var l = n[f];
        if (l != null) switch (f) {
          case "children":
            i = l;
            break;
          case "dangerouslySetInnerHTML":
            o = l;
            break;
          case "defaultValue":
          case "value":
            break;
          default:
            Lt(e, r, f, l);
        }
      }
      return e.push(">"), _a(e, o, i), i;
    case "option":
      o = s.selectedValue, e.push(cn("option"));
      var c = l = null, u = null, f = null;
      for (i in n) if (kt.call(n, i)) {
        var h = n[i];
        if (h != null) switch (i) {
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
            Lt(e, r, i, h);
        }
      }
      if (o != null) if (n = c !== null ? "" + c : Ex(l), Qc(o)) {
        for (r = 0; r < o.length; r++)
          if ("" + o[r] === n) {
            e.push(' selected=""');
            break;
          }
      } else "" + o === n && e.push(' selected=""');
      else u && e.push(' selected=""');
      return e.push(">"), _a(e, f, l), l;
    case "textarea":
      e.push(cn("textarea")), f = o = i = null;
      for (l in n) if (kt.call(n, l) && (c = n[l], c != null)) switch (l) {
        case "children":
          f = c;
          break;
        case "value":
          i = c;
          break;
        case "defaultValue":
          o = c;
          break;
        case "dangerouslySetInnerHTML":
          throw Error(de(91));
        default:
          Lt(
            e,
            r,
            l,
            c
          );
      }
      if (i === null && o !== null && (i = o), e.push(">"), f != null) {
        if (i != null) throw Error(de(92));
        if (Qc(f) && 1 < f.length) throw Error(de(93));
        i = "" + f;
      }
      return typeof i == "string" && i[0] === `
` && e.push(`
`), i !== null && e.push(dt("" + i)), null;
    case "input":
      e.push(cn("input")), c = f = l = i = null;
      for (o in n) if (kt.call(n, o) && (u = n[o], u != null)) switch (o) {
        case "children":
        case "dangerouslySetInnerHTML":
          throw Error(de(399, "input"));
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
          i = u;
          break;
        default:
          Lt(e, r, o, u);
      }
      return f !== null ? Lt(e, r, "checked", f) : c !== null && Lt(e, r, "checked", c), i !== null ? Lt(e, r, "value", i) : l !== null && Lt(e, r, "value", l), e.push("/>"), null;
    case "menuitem":
      e.push(cn("menuitem"));
      for (var d in n) if (kt.call(n, d) && (i = n[d], i != null)) switch (d) {
        case "children":
        case "dangerouslySetInnerHTML":
          throw Error(de(400));
        default:
          Lt(e, r, d, i);
      }
      return e.push(">"), null;
    case "title":
      e.push(cn("title")), i = null;
      for (h in n) if (kt.call(n, h) && (o = n[h], o != null)) switch (h) {
        case "children":
          i = o;
          break;
        case "dangerouslySetInnerHTML":
          throw Error(de(434));
        default:
          Lt(e, r, h, o);
      }
      return e.push(">"), i;
    case "listing":
    case "pre":
      e.push(cn(t)), o = i = null;
      for (c in n) if (kt.call(n, c) && (l = n[c], l != null)) switch (c) {
        case "children":
          i = l;
          break;
        case "dangerouslySetInnerHTML":
          o = l;
          break;
        default:
          Lt(e, r, c, l);
      }
      if (e.push(">"), o != null) {
        if (i != null) throw Error(de(60));
        if (typeof o != "object" || !("__html" in o)) throw Error(de(61));
        n = o.__html, n != null && (typeof n == "string" && 0 < n.length && n[0] === `
` ? e.push(`
`, n) : e.push("" + n));
      }
      return typeof i == "string" && i[0] === `
` && e.push(`
`), i;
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
      e.push(cn(t));
      for (var g in n) if (kt.call(n, g) && (i = n[g], i != null)) switch (g) {
        case "children":
        case "dangerouslySetInnerHTML":
          throw Error(de(399, t));
        default:
          Lt(e, r, g, i);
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
      return Pl(
        e,
        n,
        t,
        r
      );
    case "html":
      return s.insertionMode === 0 && e.push("<!DOCTYPE html>"), Pl(e, n, t, r);
    default:
      if (t.indexOf("-") === -1 && typeof n.is != "string") return Pl(e, n, t, r);
      e.push(cn(t)), o = i = null;
      for (u in n) if (kt.call(n, u) && (l = n[u], l != null)) switch (u) {
        case "children":
          i = l;
          break;
        case "dangerouslySetInnerHTML":
          o = l;
          break;
        case "style":
          V0(e, r, l);
          break;
        case "suppressContentEditableWarning":
        case "suppressHydrationWarning":
          break;
        default:
          Z0(u) && typeof l != "function" && typeof l != "symbol" && e.push(" ", u, '="', dt(l), '"');
      }
      return e.push(">"), _a(e, o, i), i;
  }
}
function nh(e, t, n) {
  if (e.push('<!--$?--><template id="'), n === null) throw Error(de(395));
  return e.push(n), e.push('"></template>');
}
function Tx(e, t, n, r) {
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
      throw Error(de(397));
  }
}
function Ax(e, t) {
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
      throw Error(de(397));
  }
}
var Fx = /[<\u2028\u2029]/g;
function Ol(e) {
  return JSON.stringify(e).replace(Fx, function(t) {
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
function Ix(e, t) {
  return t = t === void 0 ? "" : t, { bootstrapChunks: [], startInlineScript: "<script>", placeholderPrefix: t + "P:", segmentPrefix: t + "S:", boundaryPrefix: t + "B:", idPrefix: t, nextSuspenseID: 0, sentCompleteSegmentFunction: !1, sentCompleteBoundaryFunction: !1, sentClientRenderFunction: !1, generateStaticMarkup: e };
}
function rh(e, t, n, r) {
  return n.generateStaticMarkup ? (e.push(dt(t)), !1) : (t === "" ? e = r : (r && e.push("<!-- -->"), e.push(dt(t)), e = !0), e);
}
var hi = Object.assign, zx = Symbol.for("react.element"), Q0 = Symbol.for("react.portal"), Y0 = Symbol.for("react.fragment"), J0 = Symbol.for("react.strict_mode"), q0 = Symbol.for("react.profiler"), X0 = Symbol.for("react.provider"), e1 = Symbol.for("react.context"), t1 = Symbol.for("react.forward_ref"), n1 = Symbol.for("react.suspense"), r1 = Symbol.for("react.suspense_list"), s1 = Symbol.for("react.memo"), ud = Symbol.for("react.lazy"), Rx = Symbol.for("react.scope"), _x = Symbol.for("react.debug_trace_mode"), Dx = Symbol.for("react.legacy_hidden"), Px = Symbol.for("react.default_value"), sh = Symbol.iterator;
function Yc(e) {
  if (e == null) return null;
  if (typeof e == "function") return e.displayName || e.name || null;
  if (typeof e == "string") return e;
  switch (e) {
    case Y0:
      return "Fragment";
    case Q0:
      return "Portal";
    case q0:
      return "Profiler";
    case J0:
      return "StrictMode";
    case n1:
      return "Suspense";
    case r1:
      return "SuspenseList";
  }
  if (typeof e == "object") switch (e.$$typeof) {
    case e1:
      return (e.displayName || "Context") + ".Consumer";
    case X0:
      return (e._context.displayName || "Context") + ".Provider";
    case t1:
      var t = e.render;
      return e = e.displayName, e || (e = t.displayName || t.name || "", e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef"), e;
    case s1:
      return t = e.displayName || null, t !== null ? t : Yc(e.type) || "Memo";
    case ud:
      t = e._payload, e = e._init;
      try {
        return Yc(e(t));
      } catch {
      }
  }
  return null;
}
var i1 = {};
function ih(e, t) {
  if (e = e.contextTypes, !e) return i1;
  var n = {}, r;
  for (r in e) n[r] = t[r];
  return n;
}
var Mr = null;
function nl(e, t) {
  if (e !== t) {
    e.context._currentValue2 = e.parentValue, e = e.parent;
    var n = t.parent;
    if (e === null) {
      if (n !== null) throw Error(de(401));
    } else {
      if (n === null) throw Error(de(401));
      nl(e, n);
    }
    t.context._currentValue2 = t.value;
  }
}
function a1(e) {
  e.context._currentValue2 = e.parentValue, e = e.parent, e !== null && a1(e);
}
function o1(e) {
  var t = e.parent;
  t !== null && o1(t), e.context._currentValue2 = e.value;
}
function l1(e, t) {
  if (e.context._currentValue2 = e.parentValue, e = e.parent, e === null) throw Error(de(402));
  e.depth === t.depth ? nl(e, t) : l1(e, t);
}
function c1(e, t) {
  var n = t.parent;
  if (n === null) throw Error(de(402));
  e.depth === n.depth ? nl(e, n) : c1(e, n), t.context._currentValue2 = t.value;
}
function jo(e) {
  var t = Mr;
  t !== e && (t === null ? o1(e) : e === null ? a1(t) : t.depth === e.depth ? nl(t, e) : t.depth > e.depth ? l1(t, e) : c1(t, e), Mr = e);
}
var ah = { isMounted: function() {
  return !1;
}, enqueueSetState: function(e, t) {
  e = e._reactInternals, e.queue !== null && e.queue.push(t);
}, enqueueReplaceState: function(e, t) {
  e = e._reactInternals, e.replace = !0, e.queue = [t];
}, enqueueForceUpdate: function() {
} };
function oh(e, t, n, r) {
  var s = e.state !== void 0 ? e.state : null;
  e.updater = ah, e.props = n, e.state = s;
  var i = { queue: [], replace: !1 };
  e._reactInternals = i;
  var o = t.contextType;
  if (e.context = typeof o == "object" && o !== null ? o._currentValue2 : r, o = t.getDerivedStateFromProps, typeof o == "function" && (o = o(n, s), s = o == null ? s : hi({}, s, o), e.state = s), typeof t.getDerivedStateFromProps != "function" && typeof e.getSnapshotBeforeUpdate != "function" && (typeof e.UNSAFE_componentWillMount == "function" || typeof e.componentWillMount == "function")) if (t = e.state, typeof e.componentWillMount == "function" && e.componentWillMount(), typeof e.UNSAFE_componentWillMount == "function" && e.UNSAFE_componentWillMount(), t !== e.state && ah.enqueueReplaceState(e, e.state, null), i.queue !== null && 0 < i.queue.length) if (t = i.queue, o = i.replace, i.queue = null, i.replace = !1, o && t.length === 1) e.state = t[0];
  else {
    for (i = o ? t[0] : e.state, s = !0, o = o ? 1 : 0; o < t.length; o++) {
      var l = t[o];
      l = typeof l == "function" ? l.call(e, i, n, r) : l, l != null && (s ? (s = !1, i = hi({}, i, l)) : hi(i, l));
    }
    e.state = i;
  }
  else i.queue = null;
}
var Ox = { id: 1, overflow: "" };
function Jc(e, t, n) {
  var r = e.id;
  e = e.overflow;
  var s = 32 - Da(r) - 1;
  r &= ~(1 << s), n += 1;
  var i = 32 - Da(t) + s;
  if (30 < i) {
    var o = s - s % 5;
    return i = (r & (1 << o) - 1).toString(32), r >>= o, s -= o, { id: 1 << 32 - Da(t) + s | n << s | r, overflow: i + e };
  }
  return { id: 1 << i | n << s | r, overflow: e };
}
var Da = Math.clz32 ? Math.clz32 : Kx, Bx = Math.log, Wx = Math.LN2;
function Kx(e) {
  return e >>>= 0, e === 0 ? 32 : 31 - (Bx(e) / Wx | 0) | 0;
}
function Hx(e, t) {
  return e === t && (e !== 0 || 1 / e === 1 / t) || e !== e && t !== t;
}
var Ux = typeof Object.is == "function" ? Object.is : Hx, An = null, dd = null, Pa = null, Se = null, qs = !1, $o = !1, Fi = 0, Yn = null, rl = 0;
function yr() {
  if (An === null) throw Error(de(321));
  return An;
}
function lh() {
  if (0 < rl) throw Error(de(312));
  return { memoizedState: null, queue: null, next: null };
}
function fd() {
  return Se === null ? Pa === null ? (qs = !1, Pa = Se = lh()) : (qs = !0, Se = Pa) : Se.next === null ? (qs = !1, Se = Se.next = lh()) : (qs = !0, Se = Se.next), Se;
}
function hd() {
  dd = An = null, $o = !1, Pa = null, rl = 0, Se = Yn = null;
}
function u1(e, t) {
  return typeof t == "function" ? t(e) : t;
}
function ch(e, t, n) {
  if (An = yr(), Se = fd(), qs) {
    var r = Se.queue;
    if (t = r.dispatch, Yn !== null && (n = Yn.get(r), n !== void 0)) {
      Yn.delete(r), r = Se.memoizedState;
      do
        r = e(r, n.action), n = n.next;
      while (n !== null);
      return Se.memoizedState = r, [r, t];
    }
    return [Se.memoizedState, t];
  }
  return e = e === u1 ? typeof t == "function" ? t() : t : n !== void 0 ? n(t) : t, Se.memoizedState = e, e = Se.queue = { last: null, dispatch: null }, e = e.dispatch = Gx.bind(null, An, e), [Se.memoizedState, e];
}
function uh(e, t) {
  if (An = yr(), Se = fd(), t = t === void 0 ? null : t, Se !== null) {
    var n = Se.memoizedState;
    if (n !== null && t !== null) {
      var r = n[1];
      e: if (r === null) r = !1;
      else {
        for (var s = 0; s < r.length && s < t.length; s++) if (!Ux(t[s], r[s])) {
          r = !1;
          break e;
        }
        r = !0;
      }
      if (r) return n[0];
    }
  }
  return e = e(), Se.memoizedState = [e, t], e;
}
function Gx(e, t, n) {
  if (25 <= rl) throw Error(de(301));
  if (e === An) if ($o = !0, e = { action: n, next: null }, Yn === null && (Yn = /* @__PURE__ */ new Map()), n = Yn.get(t), n === void 0) Yn.set(t, e);
  else {
    for (t = n; t.next !== null; ) t = t.next;
    t.next = e;
  }
}
function Zx() {
  throw Error(de(394));
}
function da() {
}
var dh = { readContext: function(e) {
  return e._currentValue2;
}, useContext: function(e) {
  return yr(), e._currentValue2;
}, useMemo: uh, useReducer: ch, useRef: function(e) {
  An = yr(), Se = fd();
  var t = Se.memoizedState;
  return t === null ? (e = { current: e }, Se.memoizedState = e) : t;
}, useState: function(e) {
  return ch(u1, e);
}, useInsertionEffect: da, useLayoutEffect: function() {
}, useCallback: function(e, t) {
  return uh(function() {
    return e;
  }, t);
}, useImperativeHandle: da, useEffect: da, useDebugValue: da, useDeferredValue: function(e) {
  return yr(), e;
}, useTransition: function() {
  return yr(), [
    !1,
    Zx
  ];
}, useId: function() {
  var e = dd.treeContext, t = e.overflow;
  e = e.id, e = (e & ~(1 << 32 - Da(e) - 1)).toString(32) + t;
  var n = Oa;
  if (n === null) throw Error(de(404));
  return t = Fi++, e = ":" + n.idPrefix + "R" + e, 0 < t && (e += "H" + t.toString(32)), e + ":";
}, useMutableSource: function(e, t) {
  return yr(), t(e._source);
}, useSyncExternalStore: function(e, t, n) {
  if (n === void 0) throw Error(de(407));
  return n();
} }, Oa = null, Bl = G0.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentDispatcher;
function Vx(e) {
  return console.error(e), null;
}
function Xs() {
}
function Qx(e, t, n, r, s, i, o, l, c) {
  var u = [], f = /* @__PURE__ */ new Set();
  return t = { destination: null, responseState: t, progressiveChunkSize: r === void 0 ? 12800 : r, status: 0, fatalError: null, nextSegmentId: 0, allPendingTasks: 0, pendingRootTasks: 0, completedRootSegment: null, abortableTasks: f, pingedTasks: u, clientRenderedBoundaries: [], completedBoundaries: [], partialBoundaries: [], onError: s === void 0 ? Vx : s, onAllReady: Xs, onShellReady: o === void 0 ? Xs : o, onShellError: Xs, onFatalError: Xs }, n = So(t, 0, null, n, !1, !1), n.parentFlushed = !0, e = pd(t, e, null, n, f, i1, null, Ox), u.push(e), t;
}
function pd(e, t, n, r, s, i, o, l) {
  e.allPendingTasks++, n === null ? e.pendingRootTasks++ : n.pendingTasks++;
  var c = { node: t, ping: function() {
    var u = e.pingedTasks;
    u.push(c), u.length === 1 && h1(e);
  }, blockedBoundary: n, blockedSegment: r, abortSet: s, legacyContext: i, context: o, treeContext: l };
  return s.add(c), c;
}
function So(e, t, n, r, s, i) {
  return { status: 0, id: -1, index: t, parentFlushed: !1, chunks: [], children: [], formatContext: r, boundary: n, lastPushedText: s, textEmbedded: i };
}
function Ii(e, t) {
  if (e = e.onError(t), e != null && typeof e != "string") throw Error('onError returned something with a type other than "string". onError should return a string and may return null or undefined but must not return anything else. It received something of type "' + typeof e + '" instead');
  return e;
}
function Mo(e, t) {
  var n = e.onShellError;
  n(t), n = e.onFatalError, n(t), e.destination !== null ? (e.status = 2, e.destination.destroy(t)) : (e.status = 1, e.fatalError = t);
}
function fh(e, t, n, r, s) {
  for (An = {}, dd = t, Fi = 0, e = n(r, s); $o; ) $o = !1, Fi = 0, rl += 1, Se = null, e = n(r, s);
  return hd(), e;
}
function hh(e, t, n, r) {
  var s = n.render(), i = r.childContextTypes;
  if (i != null) {
    var o = t.legacyContext;
    if (typeof n.getChildContext != "function") r = o;
    else {
      n = n.getChildContext();
      for (var l in n) if (!(l in i)) throw Error(de(108, Yc(r) || "Unknown", l));
      r = hi({}, o, n);
    }
    t.legacyContext = r, Ft(e, t, s), t.legacyContext = o;
  } else Ft(e, t, s);
}
function ph(e, t) {
  if (e && e.defaultProps) {
    t = hi({}, t), e = e.defaultProps;
    for (var n in e) t[n] === void 0 && (t[n] = e[n]);
    return t;
  }
  return t;
}
function qc(e, t, n, r, s) {
  if (typeof n == "function") if (n.prototype && n.prototype.isReactComponent) {
    s = ih(n, t.legacyContext);
    var i = n.contextType;
    i = new n(r, typeof i == "object" && i !== null ? i._currentValue2 : s), oh(i, n, r, s), hh(e, t, i, n);
  } else {
    i = ih(n, t.legacyContext), s = fh(e, t, n, r, i);
    var o = Fi !== 0;
    if (typeof s == "object" && s !== null && typeof s.render == "function" && s.$$typeof === void 0) oh(s, n, r, i), hh(e, t, s, n);
    else if (o) {
      r = t.treeContext, t.treeContext = Jc(r, 1, 0);
      try {
        Ft(e, t, s);
      } finally {
        t.treeContext = r;
      }
    } else Ft(e, t, s);
  }
  else if (typeof n == "string") {
    switch (s = t.blockedSegment, i = Nx(s.chunks, n, r, e.responseState, s.formatContext), s.lastPushedText = !1, o = s.formatContext, s.formatContext = Cx(o, n, r), Xc(e, t, i), s.formatContext = o, n) {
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
      case Dx:
      case _x:
      case J0:
      case q0:
      case Y0:
        Ft(e, t, r.children);
        return;
      case r1:
        Ft(e, t, r.children);
        return;
      case Rx:
        throw Error(de(343));
      case n1:
        e: {
          n = t.blockedBoundary, s = t.blockedSegment, i = r.fallback, r = r.children, o = /* @__PURE__ */ new Set();
          var l = { id: null, rootSegmentID: -1, parentFlushed: !1, pendingTasks: 0, forceClientRender: !1, completedSegments: [], byteSize: 0, fallbackAbortableTasks: o, errorDigest: null }, c = So(e, s.chunks.length, l, s.formatContext, !1, !1);
          s.children.push(c), s.lastPushedText = !1;
          var u = So(e, 0, null, s.formatContext, !1, !1);
          u.parentFlushed = !0, t.blockedBoundary = l, t.blockedSegment = u;
          try {
            if (Xc(
              e,
              t,
              r
            ), e.responseState.generateStaticMarkup || u.lastPushedText && u.textEmbedded && u.chunks.push("<!-- -->"), u.status = 1, Co(l, u), l.pendingTasks === 0) break e;
          } catch (f) {
            u.status = 4, l.forceClientRender = !0, l.errorDigest = Ii(e, f);
          } finally {
            t.blockedBoundary = n, t.blockedSegment = s;
          }
          t = pd(e, i, n, c, o, t.legacyContext, t.context, t.treeContext), e.pingedTasks.push(t);
        }
        return;
    }
    if (typeof n == "object" && n !== null) switch (n.$$typeof) {
      case t1:
        if (r = fh(e, t, n.render, r, s), Fi !== 0) {
          n = t.treeContext, t.treeContext = Jc(n, 1, 0);
          try {
            Ft(e, t, r);
          } finally {
            t.treeContext = n;
          }
        } else Ft(e, t, r);
        return;
      case s1:
        n = n.type, r = ph(n, r), qc(e, t, n, r, s);
        return;
      case X0:
        if (s = r.children, n = n._context, r = r.value, i = n._currentValue2, n._currentValue2 = r, o = Mr, Mr = r = { parent: o, depth: o === null ? 0 : o.depth + 1, context: n, parentValue: i, value: r }, t.context = r, Ft(e, t, s), e = Mr, e === null) throw Error(de(403));
        r = e.parentValue, e.context._currentValue2 = r === Px ? e.context._defaultValue : r, e = Mr = e.parent, t.context = e;
        return;
      case e1:
        r = r.children, r = r(n._currentValue2), Ft(e, t, r);
        return;
      case ud:
        s = n._init, n = s(n._payload), r = ph(n, r), qc(
          e,
          t,
          n,
          r,
          void 0
        );
        return;
    }
    throw Error(de(130, n == null ? n : typeof n, ""));
  }
}
function Ft(e, t, n) {
  if (t.node = n, typeof n == "object" && n !== null) {
    switch (n.$$typeof) {
      case zx:
        qc(e, t, n.type, n.props, n.ref);
        return;
      case Q0:
        throw Error(de(257));
      case ud:
        var r = n._init;
        n = r(n._payload), Ft(e, t, n);
        return;
    }
    if (Qc(n)) {
      mh(e, t, n);
      return;
    }
    if (n === null || typeof n != "object" ? r = null : (r = sh && n[sh] || n["@@iterator"], r = typeof r == "function" ? r : null), r && (r = r.call(n))) {
      if (n = r.next(), !n.done) {
        var s = [];
        do
          s.push(n.value), n = r.next();
        while (!n.done);
        mh(e, t, s);
      }
      return;
    }
    throw e = Object.prototype.toString.call(n), Error(de(31, e === "[object Object]" ? "object with keys {" + Object.keys(n).join(", ") + "}" : e));
  }
  typeof n == "string" ? (r = t.blockedSegment, r.lastPushedText = rh(t.blockedSegment.chunks, n, e.responseState, r.lastPushedText)) : typeof n == "number" && (r = t.blockedSegment, r.lastPushedText = rh(t.blockedSegment.chunks, "" + n, e.responseState, r.lastPushedText));
}
function mh(e, t, n) {
  for (var r = n.length, s = 0; s < r; s++) {
    var i = t.treeContext;
    t.treeContext = Jc(i, r, s);
    try {
      Xc(e, t, n[s]);
    } finally {
      t.treeContext = i;
    }
  }
}
function Xc(e, t, n) {
  var r = t.blockedSegment.formatContext, s = t.legacyContext, i = t.context;
  try {
    return Ft(e, t, n);
  } catch (c) {
    if (hd(), typeof c == "object" && c !== null && typeof c.then == "function") {
      n = c;
      var o = t.blockedSegment, l = So(e, o.chunks.length, null, o.formatContext, o.lastPushedText, !0);
      o.children.push(l), o.lastPushedText = !1, e = pd(e, t.node, t.blockedBoundary, l, t.abortSet, t.legacyContext, t.context, t.treeContext).ping, n.then(e, e), t.blockedSegment.formatContext = r, t.legacyContext = s, t.context = i, jo(i);
    } else throw t.blockedSegment.formatContext = r, t.legacyContext = s, t.context = i, jo(i), c;
  }
}
function Yx(e) {
  var t = e.blockedBoundary;
  e = e.blockedSegment, e.status = 3, f1(this, t, e);
}
function d1(e, t, n) {
  var r = e.blockedBoundary;
  e.blockedSegment.status = 3, r === null ? (t.allPendingTasks--, t.status !== 2 && (t.status = 2, t.destination !== null && t.destination.push(null))) : (r.pendingTasks--, r.forceClientRender || (r.forceClientRender = !0, e = n === void 0 ? Error(de(432)) : n, r.errorDigest = t.onError(e), r.parentFlushed && t.clientRenderedBoundaries.push(r)), r.fallbackAbortableTasks.forEach(function(s) {
    return d1(s, t, n);
  }), r.fallbackAbortableTasks.clear(), t.allPendingTasks--, t.allPendingTasks === 0 && (r = t.onAllReady, r()));
}
function Co(e, t) {
  if (t.chunks.length === 0 && t.children.length === 1 && t.children[0].boundary === null) {
    var n = t.children[0];
    n.id = t.id, n.parentFlushed = !0, n.status === 1 && Co(e, n);
  } else e.completedSegments.push(t);
}
function f1(e, t, n) {
  if (t === null) {
    if (n.parentFlushed) {
      if (e.completedRootSegment !== null) throw Error(de(389));
      e.completedRootSegment = n;
    }
    e.pendingRootTasks--, e.pendingRootTasks === 0 && (e.onShellError = Xs, t = e.onShellReady, t());
  } else t.pendingTasks--, t.forceClientRender || (t.pendingTasks === 0 ? (n.parentFlushed && n.status === 1 && Co(t, n), t.parentFlushed && e.completedBoundaries.push(t), t.fallbackAbortableTasks.forEach(Yx, e), t.fallbackAbortableTasks.clear()) : n.parentFlushed && n.status === 1 && (Co(t, n), t.completedSegments.length === 1 && t.parentFlushed && e.partialBoundaries.push(t)));
  e.allPendingTasks--, e.allPendingTasks === 0 && (e = e.onAllReady, e());
}
function h1(e) {
  if (e.status !== 2) {
    var t = Mr, n = Bl.current;
    Bl.current = dh;
    var r = Oa;
    Oa = e.responseState;
    try {
      var s = e.pingedTasks, i;
      for (i = 0; i < s.length; i++) {
        var o = s[i], l = e, c = o.blockedSegment;
        if (c.status === 0) {
          jo(o.context);
          try {
            Ft(l, o, o.node), l.responseState.generateStaticMarkup || c.lastPushedText && c.textEmbedded && c.chunks.push("<!-- -->"), o.abortSet.delete(o), c.status = 1, f1(l, o.blockedBoundary, c);
          } catch (y) {
            if (hd(), typeof y == "object" && y !== null && typeof y.then == "function") {
              var u = o.ping;
              y.then(u, u);
            } else {
              o.abortSet.delete(o), c.status = 4;
              var f = o.blockedBoundary, h = y, d = Ii(l, h);
              if (f === null ? Mo(l, h) : (f.pendingTasks--, f.forceClientRender || (f.forceClientRender = !0, f.errorDigest = d, f.parentFlushed && l.clientRenderedBoundaries.push(f))), l.allPendingTasks--, l.allPendingTasks === 0) {
                var g = l.onAllReady;
                g();
              }
            }
          } finally {
          }
        }
      }
      s.splice(0, i), e.destination !== null && md(e, e.destination);
    } catch (y) {
      Ii(e, y), Mo(e, y);
    } finally {
      Oa = r, Bl.current = n, n === dh && jo(t);
    }
  }
}
function fa(e, t, n) {
  switch (n.parentFlushed = !0, n.status) {
    case 0:
      var r = n.id = e.nextSegmentId++;
      return n.lastPushedText = !1, n.textEmbedded = !1, e = e.responseState, t.push('<template id="'), t.push(e.placeholderPrefix), e = r.toString(16), t.push(e), t.push('"></template>');
    case 1:
      n.status = 2;
      var s = !0;
      r = n.chunks;
      var i = 0;
      n = n.children;
      for (var o = 0; o < n.length; o++) {
        for (s = n[o]; i < s.index; i++) t.push(r[i]);
        s = sl(e, t, s);
      }
      for (; i < r.length - 1; i++) t.push(r[i]);
      return i < r.length && (s = t.push(r[i])), s;
    default:
      throw Error(de(390));
  }
}
function sl(e, t, n) {
  var r = n.boundary;
  if (r === null) return fa(e, t, n);
  if (r.parentFlushed = !0, r.forceClientRender) return e.responseState.generateStaticMarkup || (r = r.errorDigest, t.push("<!--$!-->"), t.push("<template"), r && (t.push(' data-dgst="'), r = dt(r), t.push(r), t.push('"')), t.push("></template>")), fa(e, t, n), e = e.responseState.generateStaticMarkup ? !0 : t.push("<!--/$-->"), e;
  if (0 < r.pendingTasks) {
    r.rootSegmentID = e.nextSegmentId++, 0 < r.completedSegments.length && e.partialBoundaries.push(r);
    var s = e.responseState, i = s.nextSuspenseID++;
    return s = s.boundaryPrefix + i.toString(16), r = r.id = s, nh(t, e.responseState, r), fa(e, t, n), t.push("<!--/$-->");
  }
  if (r.byteSize > e.progressiveChunkSize) return r.rootSegmentID = e.nextSegmentId++, e.completedBoundaries.push(r), nh(t, e.responseState, r.id), fa(e, t, n), t.push("<!--/$-->");
  if (e.responseState.generateStaticMarkup || t.push("<!--$-->"), n = r.completedSegments, n.length !== 1) throw Error(de(391));
  return sl(e, t, n[0]), e = e.responseState.generateStaticMarkup ? !0 : t.push("<!--/$-->"), e;
}
function gh(e, t, n) {
  return Tx(t, e.responseState, n.formatContext, n.id), sl(e, t, n), Ax(t, n.formatContext);
}
function yh(e, t, n) {
  for (var r = n.completedSegments, s = 0; s < r.length; s++) p1(e, t, n, r[s]);
  if (r.length = 0, e = e.responseState, r = n.id, n = n.rootSegmentID, t.push(e.startInlineScript), e.sentCompleteBoundaryFunction ? t.push('$RC("') : (e.sentCompleteBoundaryFunction = !0, t.push('function $RC(a,b){a=document.getElementById(a);b=document.getElementById(b);b.parentNode.removeChild(b);if(a){a=a.previousSibling;var f=a.parentNode,c=a.nextSibling,e=0;do{if(c&&8===c.nodeType){var d=c.data;if("/$"===d)if(0===e)break;else e--;else"$"!==d&&"$?"!==d&&"$!"!==d||e++}d=c.nextSibling;f.removeChild(c);c=d}while(c);for(;b.firstChild;)f.insertBefore(b.firstChild,c);a.data="$";a._reactRetry&&a._reactRetry()}};$RC("')), r === null) throw Error(de(395));
  return n = n.toString(16), t.push(r), t.push('","'), t.push(e.segmentPrefix), t.push(n), t.push('")<\/script>');
}
function p1(e, t, n, r) {
  if (r.status === 2) return !0;
  var s = r.id;
  if (s === -1) {
    if ((r.id = n.rootSegmentID) === -1) throw Error(de(392));
    return gh(e, t, r);
  }
  return gh(e, t, r), e = e.responseState, t.push(e.startInlineScript), e.sentCompleteSegmentFunction ? t.push('$RS("') : (e.sentCompleteSegmentFunction = !0, t.push('function $RS(a,b){a=document.getElementById(a);b=document.getElementById(b);for(a.parentNode.removeChild(a);a.firstChild;)b.parentNode.insertBefore(a.firstChild,b);b.parentNode.removeChild(b)};$RS("')), t.push(e.segmentPrefix), s = s.toString(16), t.push(s), t.push('","'), t.push(e.placeholderPrefix), t.push(s), t.push('")<\/script>');
}
function md(e, t) {
  try {
    var n = e.completedRootSegment;
    if (n !== null && e.pendingRootTasks === 0) {
      sl(e, t, n), e.completedRootSegment = null;
      var r = e.responseState.bootstrapChunks;
      for (n = 0; n < r.length - 1; n++) t.push(r[n]);
      n < r.length && t.push(r[n]);
    }
    var s = e.clientRenderedBoundaries, i;
    for (i = 0; i < s.length; i++) {
      var o = s[i];
      r = t;
      var l = e.responseState, c = o.id, u = o.errorDigest, f = o.errorMessage, h = o.errorComponentStack;
      if (r.push(l.startInlineScript), l.sentClientRenderFunction ? r.push('$RX("') : (l.sentClientRenderFunction = !0, r.push('function $RX(b,c,d,e){var a=document.getElementById(b);a&&(b=a.previousSibling,b.data="$!",a=a.dataset,c&&(a.dgst=c),d&&(a.msg=d),e&&(a.stck=e),b._reactRetry&&b._reactRetry())};$RX("')), c === null) throw Error(de(395));
      if (r.push(c), r.push('"'), u || f || h) {
        r.push(",");
        var d = Ol(u || "");
        r.push(d);
      }
      if (f || h) {
        r.push(",");
        var g = Ol(f || "");
        r.push(g);
      }
      if (h) {
        r.push(",");
        var y = Ol(h);
        r.push(y);
      }
      if (!r.push(")<\/script>")) {
        e.destination = null, i++, s.splice(0, i);
        return;
      }
    }
    s.splice(0, i);
    var p = e.completedBoundaries;
    for (i = 0; i < p.length; i++) if (!yh(e, t, p[i])) {
      e.destination = null, i++, p.splice(0, i);
      return;
    }
    p.splice(0, i);
    var w = e.partialBoundaries;
    for (i = 0; i < w.length; i++) {
      var m = w[i];
      e: {
        s = e, o = t;
        var x = m.completedSegments;
        for (l = 0; l < x.length; l++) if (!p1(s, o, m, x[l])) {
          l++, x.splice(0, l);
          var k = !1;
          break e;
        }
        x.splice(0, l), k = !0;
      }
      if (!k) {
        e.destination = null, i++, w.splice(0, i);
        return;
      }
    }
    w.splice(0, i);
    var M = e.completedBoundaries;
    for (i = 0; i < M.length; i++) if (!yh(e, t, M[i])) {
      e.destination = null, i++, M.splice(0, i);
      return;
    }
    M.splice(0, i);
  } finally {
    e.allPendingTasks === 0 && e.pingedTasks.length === 0 && e.clientRenderedBoundaries.length === 0 && e.completedBoundaries.length === 0 && t.push(null);
  }
}
function Jx(e, t) {
  try {
    var n = e.abortableTasks;
    n.forEach(function(r) {
      return d1(r, e, t);
    }), n.clear(), e.destination !== null && md(e, e.destination);
  } catch (r) {
    Ii(e, r), Mo(e, r);
  }
}
function qx() {
}
function m1(e, t, n, r) {
  var s = !1, i = null, o = "", l = { push: function(u) {
    return u !== null && (o += u), !0;
  }, destroy: function(u) {
    s = !0, i = u;
  } }, c = !1;
  if (e = Qx(e, Ix(n, t ? t.identifierPrefix : void 0), { insertionMode: 1, selectedValue: null }, 1 / 0, qx, void 0, function() {
    c = !0;
  }), h1(e), Jx(e, r), e.status === 1) e.status = 2, l.destroy(e.fatalError);
  else if (e.status !== 2 && e.destination === null) {
    e.destination = l;
    try {
      md(e, l);
    } catch (u) {
      Ii(e, u), Mo(e, u);
    }
  }
  if (s) throw i;
  if (!c) throw Error(de(426));
  return o;
}
Cs.renderToNodeStream = function() {
  throw Error(de(207));
};
Cs.renderToStaticMarkup = function(e, t) {
  return m1(e, t, !0, 'The server used "renderToStaticMarkup" which does not support Suspense. If you intended to have the server wait for the suspended component please switch to "renderToReadableStream" which supports Suspense on the server');
};
Cs.renderToStaticNodeStream = function() {
  throw Error(de(208));
};
Cs.renderToString = function(e, t) {
  return m1(e, t, !1, 'The server used "renderToString" which does not support Suspense. If you intended for this Suspense boundary to render the fallback content on the server consider throwing an Error somewhere within the Suspense boundary. If you intended to have the server wait for the suspended component please switch to "renderToReadableStream" which supports Suspense on the server');
};
Cs.version = "18.3.1";
var gd = {};
/**
 * @license React
 * react-dom-server.browser.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var g1 = R;
function me(e) {
  for (var t = "https://reactjs.org/docs/error-decoder.html?invariant=" + e, n = 1; n < arguments.length; n++) t += "&args[]=" + encodeURIComponent(arguments[n]);
  return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
}
var It = null, zt = 0;
function ee(e, t) {
  if (t.length !== 0) if (512 < t.length) 0 < zt && (e.enqueue(new Uint8Array(It.buffer, 0, zt)), It = new Uint8Array(512), zt = 0), e.enqueue(t);
  else {
    var n = It.length - zt;
    n < t.length && (n === 0 ? e.enqueue(It) : (It.set(t.subarray(0, n), zt), e.enqueue(It), t = t.subarray(n)), It = new Uint8Array(512), zt = 0), It.set(t, zt), zt += t.length;
  }
}
function Le(e, t) {
  return ee(e, t), !0;
}
function xh(e) {
  It && 0 < zt && (e.enqueue(new Uint8Array(It.buffer, 0, zt)), It = null, zt = 0);
}
var y1 = new TextEncoder();
function ge(e) {
  return y1.encode(e);
}
function V(e) {
  return y1.encode(e);
}
function x1(e, t) {
  typeof e.error == "function" ? e.error(t) : e.close();
}
var wt = Object.prototype.hasOwnProperty, Xx = /^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/, kh = {}, wh = {};
function k1(e) {
  return wt.call(wh, e) ? !0 : wt.call(kh, e) ? !1 : Xx.test(e) ? wh[e] = !0 : (kh[e] = !0, !1);
}
function gt(e, t, n, r, s, i, o) {
  this.acceptsBooleans = t === 2 || t === 3 || t === 4, this.attributeName = r, this.attributeNamespace = s, this.mustUseProperty = n, this.propertyName = e, this.type = t, this.sanitizeURL = i, this.removeEmptyString = o;
}
var et = {};
"children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(e) {
  et[e] = new gt(e, 0, !1, e, null, !1, !1);
});
[["acceptCharset", "accept-charset"], ["className", "class"], ["htmlFor", "for"], ["httpEquiv", "http-equiv"]].forEach(function(e) {
  var t = e[0];
  et[t] = new gt(t, 1, !1, e[1], null, !1, !1);
});
["contentEditable", "draggable", "spellCheck", "value"].forEach(function(e) {
  et[e] = new gt(e, 2, !1, e.toLowerCase(), null, !1, !1);
});
["autoReverse", "externalResourcesRequired", "focusable", "preserveAlpha"].forEach(function(e) {
  et[e] = new gt(e, 2, !1, e, null, !1, !1);
});
"allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(e) {
  et[e] = new gt(e, 3, !1, e.toLowerCase(), null, !1, !1);
});
["checked", "multiple", "muted", "selected"].forEach(function(e) {
  et[e] = new gt(e, 3, !0, e, null, !1, !1);
});
["capture", "download"].forEach(function(e) {
  et[e] = new gt(e, 4, !1, e, null, !1, !1);
});
["cols", "rows", "size", "span"].forEach(function(e) {
  et[e] = new gt(e, 6, !1, e, null, !1, !1);
});
["rowSpan", "start"].forEach(function(e) {
  et[e] = new gt(e, 5, !1, e.toLowerCase(), null, !1, !1);
});
var yd = /[\-:]([a-z])/g;
function xd(e) {
  return e[1].toUpperCase();
}
"accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(e) {
  var t = e.replace(
    yd,
    xd
  );
  et[t] = new gt(t, 1, !1, e, null, !1, !1);
});
"xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(e) {
  var t = e.replace(yd, xd);
  et[t] = new gt(t, 1, !1, e, "http://www.w3.org/1999/xlink", !1, !1);
});
["xml:base", "xml:lang", "xml:space"].forEach(function(e) {
  var t = e.replace(yd, xd);
  et[t] = new gt(t, 1, !1, e, "http://www.w3.org/XML/1998/namespace", !1, !1);
});
["tabIndex", "crossOrigin"].forEach(function(e) {
  et[e] = new gt(e, 1, !1, e.toLowerCase(), null, !1, !1);
});
et.xlinkHref = new gt("xlinkHref", 1, !1, "xlink:href", "http://www.w3.org/1999/xlink", !0, !1);
["src", "href", "action", "formAction"].forEach(function(e) {
  et[e] = new gt(e, 1, !1, e.toLowerCase(), null, !0, !0);
});
var Ba = {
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
}, ek = ["Webkit", "ms", "Moz", "O"];
Object.keys(Ba).forEach(function(e) {
  ek.forEach(function(t) {
    t = t + e.charAt(0).toUpperCase() + e.substring(1), Ba[t] = Ba[e];
  });
});
var tk = /["'&<>]/;
function Ye(e) {
  if (typeof e == "boolean" || typeof e == "number") return "" + e;
  e = "" + e;
  var t = tk.exec(e);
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
var nk = /([A-Z])/g, rk = /^ms-/, eu = Array.isArray, sk = V("<script>"), ik = V("<\/script>"), ak = V('<script src="'), ok = V('<script type="module" src="'), vh = V('" async=""><\/script>'), lk = /(<\/|<)(s)(cript)/gi;
function ck(e, t, n, r) {
  return "" + t + (n === "s" ? "\\u0073" : "\\u0053") + r;
}
function uk(e, t, n, r, s) {
  e = e === void 0 ? "" : e, t = t === void 0 ? sk : V('<script nonce="' + Ye(t) + '">');
  var i = [];
  if (n !== void 0 && i.push(t, ge(("" + n).replace(lk, ck)), ik), r !== void 0) for (n = 0; n < r.length; n++) i.push(ak, ge(Ye(r[n])), vh);
  if (s !== void 0) for (r = 0; r < s.length; r++) i.push(ok, ge(Ye(s[r])), vh);
  return { bootstrapChunks: i, startInlineScript: t, placeholderPrefix: V(e + "P:"), segmentPrefix: V(e + "S:"), boundaryPrefix: e + "B:", idPrefix: e, nextSuspenseID: 0, sentCompleteSegmentFunction: !1, sentCompleteBoundaryFunction: !1, sentClientRenderFunction: !1 };
}
function un(e, t) {
  return { insertionMode: e, selectedValue: t };
}
function dk(e) {
  return un(e === "http://www.w3.org/2000/svg" ? 2 : e === "http://www.w3.org/1998/Math/MathML" ? 3 : 0, null);
}
function fk(e, t, n) {
  switch (t) {
    case "select":
      return un(1, n.value != null ? n.value : n.defaultValue);
    case "svg":
      return un(2, null);
    case "math":
      return un(3, null);
    case "foreignObject":
      return un(1, null);
    case "table":
      return un(4, null);
    case "thead":
    case "tbody":
    case "tfoot":
      return un(5, null);
    case "colgroup":
      return un(7, null);
    case "tr":
      return un(6, null);
  }
  return 4 <= e.insertionMode || e.insertionMode === 0 ? un(1, null) : e;
}
var kd = V("<!-- -->");
function bh(e, t, n, r) {
  return t === "" ? r : (r && e.push(kd), e.push(ge(Ye(t))), !0);
}
var jh = /* @__PURE__ */ new Map(), hk = V(' style="'), $h = V(":"), pk = V(";");
function w1(e, t, n) {
  if (typeof n != "object") throw Error(me(62));
  t = !0;
  for (var r in n) if (wt.call(n, r)) {
    var s = n[r];
    if (s != null && typeof s != "boolean" && s !== "") {
      if (r.indexOf("--") === 0) {
        var i = ge(Ye(r));
        s = ge(Ye(("" + s).trim()));
      } else {
        i = r;
        var o = jh.get(i);
        o !== void 0 || (o = V(Ye(i.replace(nk, "-$1").toLowerCase().replace(rk, "-ms-"))), jh.set(i, o)), i = o, s = typeof s == "number" ? s === 0 || wt.call(Ba, r) ? ge("" + s) : ge(s + "px") : ge(Ye(("" + s).trim()));
      }
      t ? (t = !1, e.push(hk, i, $h, s)) : e.push(pk, i, $h, s);
    }
  }
  t || e.push(xr);
}
var Wn = V(" "), Yr = V('="'), xr = V('"'), Sh = V('=""');
function Nt(e, t, n, r) {
  switch (n) {
    case "style":
      w1(e, t, r);
      return;
    case "defaultValue":
    case "defaultChecked":
    case "innerHTML":
    case "suppressContentEditableWarning":
    case "suppressHydrationWarning":
      return;
  }
  if (!(2 < n.length) || n[0] !== "o" && n[0] !== "O" || n[1] !== "n" && n[1] !== "N") {
    if (t = et.hasOwnProperty(n) ? et[n] : null, t !== null) {
      switch (typeof r) {
        case "function":
        case "symbol":
          return;
        case "boolean":
          if (!t.acceptsBooleans) return;
      }
      switch (n = ge(t.attributeName), t.type) {
        case 3:
          r && e.push(Wn, n, Sh);
          break;
        case 4:
          r === !0 ? e.push(Wn, n, Sh) : r !== !1 && e.push(Wn, n, Yr, ge(Ye(r)), xr);
          break;
        case 5:
          isNaN(r) || e.push(Wn, n, Yr, ge(Ye(r)), xr);
          break;
        case 6:
          !isNaN(r) && 1 <= r && e.push(Wn, n, Yr, ge(Ye(r)), xr);
          break;
        default:
          t.sanitizeURL && (r = "" + r), e.push(Wn, n, Yr, ge(Ye(r)), xr);
      }
    } else if (k1(n)) {
      switch (typeof r) {
        case "function":
        case "symbol":
          return;
        case "boolean":
          if (t = n.toLowerCase().slice(0, 5), t !== "data-" && t !== "aria-") return;
      }
      e.push(Wn, ge(n), Yr, ge(Ye(r)), xr);
    }
  }
}
var Kn = V(">"), Mh = V("/>");
function Wa(e, t, n) {
  if (t != null) {
    if (n != null) throw Error(me(60));
    if (typeof t != "object" || !("__html" in t)) throw Error(me(61));
    t = t.__html, t != null && e.push(ge("" + t));
  }
}
function mk(e) {
  var t = "";
  return g1.Children.forEach(e, function(n) {
    n != null && (t += n);
  }), t;
}
var Wl = V(' selected=""');
function Kl(e, t, n, r) {
  e.push(dn(n));
  var s = n = null, i;
  for (i in t) if (wt.call(t, i)) {
    var o = t[i];
    if (o != null) switch (i) {
      case "children":
        n = o;
        break;
      case "dangerouslySetInnerHTML":
        s = o;
        break;
      default:
        Nt(e, r, i, o);
    }
  }
  return e.push(Kn), Wa(e, s, n), typeof n == "string" ? (e.push(ge(Ye(n))), null) : n;
}
var Hl = V(`
`), gk = /^[a-zA-Z][a-zA-Z:_\.\-\d]*$/, Ch = /* @__PURE__ */ new Map();
function dn(e) {
  var t = Ch.get(e);
  if (t === void 0) {
    if (!gk.test(e)) throw Error(me(65, e));
    t = V("<" + e), Ch.set(e, t);
  }
  return t;
}
var yk = V("<!DOCTYPE html>");
function xk(e, t, n, r, s) {
  switch (t) {
    case "select":
      e.push(dn("select"));
      var i = null, o = null;
      for (f in n) if (wt.call(n, f)) {
        var l = n[f];
        if (l != null) switch (f) {
          case "children":
            i = l;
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
      return e.push(Kn), Wa(e, o, i), i;
    case "option":
      o = s.selectedValue, e.push(dn("option"));
      var c = l = null, u = null, f = null;
      for (i in n) if (wt.call(n, i)) {
        var h = n[i];
        if (h != null) switch (i) {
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
            Nt(e, r, i, h);
        }
      }
      if (o != null) if (n = c !== null ? "" + c : mk(l), eu(o)) {
        for (r = 0; r < o.length; r++)
          if ("" + o[r] === n) {
            e.push(Wl);
            break;
          }
      } else "" + o === n && e.push(Wl);
      else u && e.push(Wl);
      return e.push(Kn), Wa(e, f, l), l;
    case "textarea":
      e.push(dn("textarea")), f = o = i = null;
      for (l in n) if (wt.call(n, l) && (c = n[l], c != null)) switch (l) {
        case "children":
          f = c;
          break;
        case "value":
          i = c;
          break;
        case "defaultValue":
          o = c;
          break;
        case "dangerouslySetInnerHTML":
          throw Error(me(91));
        default:
          Nt(e, r, l, c);
      }
      if (i === null && o !== null && (i = o), e.push(Kn), f != null) {
        if (i != null) throw Error(me(92));
        if (eu(f) && 1 < f.length) throw Error(me(93));
        i = "" + f;
      }
      return typeof i == "string" && i[0] === `
` && e.push(Hl), i !== null && e.push(ge(Ye("" + i))), null;
    case "input":
      e.push(dn("input")), c = f = l = i = null;
      for (o in n) if (wt.call(n, o) && (u = n[o], u != null)) switch (o) {
        case "children":
        case "dangerouslySetInnerHTML":
          throw Error(me(399, "input"));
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
          i = u;
          break;
        default:
          Nt(e, r, o, u);
      }
      return f !== null ? Nt(
        e,
        r,
        "checked",
        f
      ) : c !== null && Nt(e, r, "checked", c), i !== null ? Nt(e, r, "value", i) : l !== null && Nt(e, r, "value", l), e.push(Mh), null;
    case "menuitem":
      e.push(dn("menuitem"));
      for (var d in n) if (wt.call(n, d) && (i = n[d], i != null)) switch (d) {
        case "children":
        case "dangerouslySetInnerHTML":
          throw Error(me(400));
        default:
          Nt(e, r, d, i);
      }
      return e.push(Kn), null;
    case "title":
      e.push(dn("title")), i = null;
      for (h in n) if (wt.call(n, h) && (o = n[h], o != null)) switch (h) {
        case "children":
          i = o;
          break;
        case "dangerouslySetInnerHTML":
          throw Error(me(434));
        default:
          Nt(e, r, h, o);
      }
      return e.push(Kn), i;
    case "listing":
    case "pre":
      e.push(dn(t)), o = i = null;
      for (c in n) if (wt.call(n, c) && (l = n[c], l != null)) switch (c) {
        case "children":
          i = l;
          break;
        case "dangerouslySetInnerHTML":
          o = l;
          break;
        default:
          Nt(e, r, c, l);
      }
      if (e.push(Kn), o != null) {
        if (i != null) throw Error(me(60));
        if (typeof o != "object" || !("__html" in o)) throw Error(me(61));
        n = o.__html, n != null && (typeof n == "string" && 0 < n.length && n[0] === `
` ? e.push(Hl, ge(n)) : e.push(ge("" + n)));
      }
      return typeof i == "string" && i[0] === `
` && e.push(Hl), i;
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
      e.push(dn(t));
      for (var g in n) if (wt.call(n, g) && (i = n[g], i != null)) switch (g) {
        case "children":
        case "dangerouslySetInnerHTML":
          throw Error(me(399, t));
        default:
          Nt(e, r, g, i);
      }
      return e.push(Mh), null;
    case "annotation-xml":
    case "color-profile":
    case "font-face":
    case "font-face-src":
    case "font-face-uri":
    case "font-face-format":
    case "font-face-name":
    case "missing-glyph":
      return Kl(e, n, t, r);
    case "html":
      return s.insertionMode === 0 && e.push(yk), Kl(e, n, t, r);
    default:
      if (t.indexOf("-") === -1 && typeof n.is != "string") return Kl(e, n, t, r);
      e.push(dn(t)), o = i = null;
      for (u in n) if (wt.call(n, u) && (l = n[u], l != null)) switch (u) {
        case "children":
          i = l;
          break;
        case "dangerouslySetInnerHTML":
          o = l;
          break;
        case "style":
          w1(e, r, l);
          break;
        case "suppressContentEditableWarning":
        case "suppressHydrationWarning":
          break;
        default:
          k1(u) && typeof l != "function" && typeof l != "symbol" && e.push(Wn, ge(u), Yr, ge(Ye(l)), xr);
      }
      return e.push(Kn), Wa(e, o, i), i;
  }
}
var kk = V("</"), wk = V(">"), vk = V('<template id="'), bk = V('"></template>'), jk = V("<!--$-->"), $k = V('<!--$?--><template id="'), Sk = V('"></template>'), Mk = V("<!--$!-->"), Ck = V("<!--/$-->"), Ek = V("<template"), Lk = V('"'), Nk = V(' data-dgst="');
V(' data-msg="');
V(' data-stck="');
var Tk = V("></template>");
function Eh(e, t, n) {
  if (ee(e, $k), n === null) throw Error(me(395));
  return ee(e, n), Le(e, Sk);
}
var Ak = V('<div hidden id="'), Fk = V('">'), Ik = V("</div>"), zk = V('<svg aria-hidden="true" style="display:none" id="'), Rk = V('">'), _k = V("</svg>"), Dk = V('<math aria-hidden="true" style="display:none" id="'), Pk = V('">'), Ok = V("</math>"), Bk = V('<table hidden id="'), Wk = V('">'), Kk = V("</table>"), Hk = V('<table hidden><tbody id="'), Uk = V('">'), Gk = V("</tbody></table>"), Zk = V('<table hidden><tr id="'), Vk = V('">'), Qk = V("</tr></table>"), Yk = V('<table hidden><colgroup id="'), Jk = V('">'), qk = V("</colgroup></table>");
function Xk(e, t, n, r) {
  switch (n.insertionMode) {
    case 0:
    case 1:
      return ee(e, Ak), ee(e, t.segmentPrefix), ee(e, ge(r.toString(16))), Le(e, Fk);
    case 2:
      return ee(e, zk), ee(e, t.segmentPrefix), ee(e, ge(r.toString(16))), Le(e, Rk);
    case 3:
      return ee(e, Dk), ee(e, t.segmentPrefix), ee(e, ge(r.toString(16))), Le(e, Pk);
    case 4:
      return ee(e, Bk), ee(e, t.segmentPrefix), ee(e, ge(r.toString(16))), Le(e, Wk);
    case 5:
      return ee(e, Hk), ee(e, t.segmentPrefix), ee(e, ge(r.toString(16))), Le(e, Uk);
    case 6:
      return ee(e, Zk), ee(e, t.segmentPrefix), ee(e, ge(r.toString(16))), Le(e, Vk);
    case 7:
      return ee(
        e,
        Yk
      ), ee(e, t.segmentPrefix), ee(e, ge(r.toString(16))), Le(e, Jk);
    default:
      throw Error(me(397));
  }
}
function ew(e, t) {
  switch (t.insertionMode) {
    case 0:
    case 1:
      return Le(e, Ik);
    case 2:
      return Le(e, _k);
    case 3:
      return Le(e, Ok);
    case 4:
      return Le(e, Kk);
    case 5:
      return Le(e, Gk);
    case 6:
      return Le(e, Qk);
    case 7:
      return Le(e, qk);
    default:
      throw Error(me(397));
  }
}
var tw = V('function $RS(a,b){a=document.getElementById(a);b=document.getElementById(b);for(a.parentNode.removeChild(a);a.firstChild;)b.parentNode.insertBefore(a.firstChild,b);b.parentNode.removeChild(b)};$RS("'), nw = V('$RS("'), rw = V('","'), sw = V('")<\/script>'), iw = V('function $RC(a,b){a=document.getElementById(a);b=document.getElementById(b);b.parentNode.removeChild(b);if(a){a=a.previousSibling;var f=a.parentNode,c=a.nextSibling,e=0;do{if(c&&8===c.nodeType){var d=c.data;if("/$"===d)if(0===e)break;else e--;else"$"!==d&&"$?"!==d&&"$!"!==d||e++}d=c.nextSibling;f.removeChild(c);c=d}while(c);for(;b.firstChild;)f.insertBefore(b.firstChild,c);a.data="$";a._reactRetry&&a._reactRetry()}};$RC("'), aw = V('$RC("'), ow = V('","'), lw = V('")<\/script>'), cw = V('function $RX(b,c,d,e){var a=document.getElementById(b);a&&(b=a.previousSibling,b.data="$!",a=a.dataset,c&&(a.dgst=c),d&&(a.msg=d),e&&(a.stck=e),b._reactRetry&&b._reactRetry())};$RX("'), uw = V('$RX("'), dw = V('"'), fw = V(")<\/script>"), Ul = V(","), hw = /[<\u2028\u2029]/g;
function Gl(e) {
  return JSON.stringify(e).replace(hw, function(t) {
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
var pi = Object.assign, pw = Symbol.for("react.element"), v1 = Symbol.for("react.portal"), b1 = Symbol.for("react.fragment"), j1 = Symbol.for("react.strict_mode"), $1 = Symbol.for("react.profiler"), S1 = Symbol.for("react.provider"), M1 = Symbol.for("react.context"), C1 = Symbol.for("react.forward_ref"), E1 = Symbol.for("react.suspense"), L1 = Symbol.for("react.suspense_list"), N1 = Symbol.for("react.memo"), wd = Symbol.for("react.lazy"), mw = Symbol.for("react.scope"), gw = Symbol.for("react.debug_trace_mode"), yw = Symbol.for("react.legacy_hidden"), xw = Symbol.for("react.default_value"), Lh = Symbol.iterator;
function tu(e) {
  if (e == null) return null;
  if (typeof e == "function") return e.displayName || e.name || null;
  if (typeof e == "string") return e;
  switch (e) {
    case b1:
      return "Fragment";
    case v1:
      return "Portal";
    case $1:
      return "Profiler";
    case j1:
      return "StrictMode";
    case E1:
      return "Suspense";
    case L1:
      return "SuspenseList";
  }
  if (typeof e == "object") switch (e.$$typeof) {
    case M1:
      return (e.displayName || "Context") + ".Consumer";
    case S1:
      return (e._context.displayName || "Context") + ".Provider";
    case C1:
      var t = e.render;
      return e = e.displayName, e || (e = t.displayName || t.name || "", e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef"), e;
    case N1:
      return t = e.displayName || null, t !== null ? t : tu(e.type) || "Memo";
    case wd:
      t = e._payload, e = e._init;
      try {
        return tu(e(t));
      } catch {
      }
  }
  return null;
}
var T1 = {};
function Nh(e, t) {
  if (e = e.contextTypes, !e) return T1;
  var n = {}, r;
  for (r in e) n[r] = t[r];
  return n;
}
var Cr = null;
function il(e, t) {
  if (e !== t) {
    e.context._currentValue = e.parentValue, e = e.parent;
    var n = t.parent;
    if (e === null) {
      if (n !== null) throw Error(me(401));
    } else {
      if (n === null) throw Error(me(401));
      il(e, n);
    }
    t.context._currentValue = t.value;
  }
}
function A1(e) {
  e.context._currentValue = e.parentValue, e = e.parent, e !== null && A1(e);
}
function F1(e) {
  var t = e.parent;
  t !== null && F1(t), e.context._currentValue = e.value;
}
function I1(e, t) {
  if (e.context._currentValue = e.parentValue, e = e.parent, e === null) throw Error(me(402));
  e.depth === t.depth ? il(e, t) : I1(e, t);
}
function z1(e, t) {
  var n = t.parent;
  if (n === null) throw Error(me(402));
  e.depth === n.depth ? il(e, n) : z1(e, n), t.context._currentValue = t.value;
}
function Eo(e) {
  var t = Cr;
  t !== e && (t === null ? F1(e) : e === null ? A1(t) : t.depth === e.depth ? il(t, e) : t.depth > e.depth ? I1(t, e) : z1(t, e), Cr = e);
}
var Th = { isMounted: function() {
  return !1;
}, enqueueSetState: function(e, t) {
  e = e._reactInternals, e.queue !== null && e.queue.push(t);
}, enqueueReplaceState: function(e, t) {
  e = e._reactInternals, e.replace = !0, e.queue = [t];
}, enqueueForceUpdate: function() {
} };
function Ah(e, t, n, r) {
  var s = e.state !== void 0 ? e.state : null;
  e.updater = Th, e.props = n, e.state = s;
  var i = { queue: [], replace: !1 };
  e._reactInternals = i;
  var o = t.contextType;
  if (e.context = typeof o == "object" && o !== null ? o._currentValue : r, o = t.getDerivedStateFromProps, typeof o == "function" && (o = o(n, s), s = o == null ? s : pi({}, s, o), e.state = s), typeof t.getDerivedStateFromProps != "function" && typeof e.getSnapshotBeforeUpdate != "function" && (typeof e.UNSAFE_componentWillMount == "function" || typeof e.componentWillMount == "function")) if (t = e.state, typeof e.componentWillMount == "function" && e.componentWillMount(), typeof e.UNSAFE_componentWillMount == "function" && e.UNSAFE_componentWillMount(), t !== e.state && Th.enqueueReplaceState(e, e.state, null), i.queue !== null && 0 < i.queue.length) if (t = i.queue, o = i.replace, i.queue = null, i.replace = !1, o && t.length === 1) e.state = t[0];
  else {
    for (i = o ? t[0] : e.state, s = !0, o = o ? 1 : 0; o < t.length; o++) {
      var l = t[o];
      l = typeof l == "function" ? l.call(e, i, n, r) : l, l != null && (s ? (s = !1, i = pi({}, i, l)) : pi(i, l));
    }
    e.state = i;
  }
  else i.queue = null;
}
var kw = { id: 1, overflow: "" };
function nu(e, t, n) {
  var r = e.id;
  e = e.overflow;
  var s = 32 - Ka(r) - 1;
  r &= ~(1 << s), n += 1;
  var i = 32 - Ka(t) + s;
  if (30 < i) {
    var o = s - s % 5;
    return i = (r & (1 << o) - 1).toString(32), r >>= o, s -= o, { id: 1 << 32 - Ka(t) + s | n << s | r, overflow: i + e };
  }
  return { id: 1 << i | n << s | r, overflow: e };
}
var Ka = Math.clz32 ? Math.clz32 : bw, ww = Math.log, vw = Math.LN2;
function bw(e) {
  return e >>>= 0, e === 0 ? 32 : 31 - (ww(e) / vw | 0) | 0;
}
function jw(e, t) {
  return e === t && (e !== 0 || 1 / e === 1 / t) || e !== e && t !== t;
}
var $w = typeof Object.is == "function" ? Object.is : jw, Fn = null, vd = null, Ha = null, Me = null, ei = !1, Lo = !1, zi = 0, Jn = null, al = 0;
function kr() {
  if (Fn === null) throw Error(me(321));
  return Fn;
}
function Fh() {
  if (0 < al) throw Error(me(312));
  return { memoizedState: null, queue: null, next: null };
}
function bd() {
  return Me === null ? Ha === null ? (ei = !1, Ha = Me = Fh()) : (ei = !0, Me = Ha) : Me.next === null ? (ei = !1, Me = Me.next = Fh()) : (ei = !0, Me = Me.next), Me;
}
function jd() {
  vd = Fn = null, Lo = !1, Ha = null, al = 0, Me = Jn = null;
}
function R1(e, t) {
  return typeof t == "function" ? t(e) : t;
}
function Ih(e, t, n) {
  if (Fn = kr(), Me = bd(), ei) {
    var r = Me.queue;
    if (t = r.dispatch, Jn !== null && (n = Jn.get(r), n !== void 0)) {
      Jn.delete(r), r = Me.memoizedState;
      do
        r = e(r, n.action), n = n.next;
      while (n !== null);
      return Me.memoizedState = r, [r, t];
    }
    return [Me.memoizedState, t];
  }
  return e = e === R1 ? typeof t == "function" ? t() : t : n !== void 0 ? n(t) : t, Me.memoizedState = e, e = Me.queue = { last: null, dispatch: null }, e = e.dispatch = Sw.bind(null, Fn, e), [Me.memoizedState, e];
}
function zh(e, t) {
  if (Fn = kr(), Me = bd(), t = t === void 0 ? null : t, Me !== null) {
    var n = Me.memoizedState;
    if (n !== null && t !== null) {
      var r = n[1];
      e: if (r === null) r = !1;
      else {
        for (var s = 0; s < r.length && s < t.length; s++) if (!$w(t[s], r[s])) {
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
function Sw(e, t, n) {
  if (25 <= al) throw Error(me(301));
  if (e === Fn) if (Lo = !0, e = { action: n, next: null }, Jn === null && (Jn = /* @__PURE__ */ new Map()), n = Jn.get(t), n === void 0) Jn.set(t, e);
  else {
    for (t = n; t.next !== null; ) t = t.next;
    t.next = e;
  }
}
function Mw() {
  throw Error(me(394));
}
function ha() {
}
var Rh = { readContext: function(e) {
  return e._currentValue;
}, useContext: function(e) {
  return kr(), e._currentValue;
}, useMemo: zh, useReducer: Ih, useRef: function(e) {
  Fn = kr(), Me = bd();
  var t = Me.memoizedState;
  return t === null ? (e = { current: e }, Me.memoizedState = e) : t;
}, useState: function(e) {
  return Ih(R1, e);
}, useInsertionEffect: ha, useLayoutEffect: function() {
}, useCallback: function(e, t) {
  return zh(function() {
    return e;
  }, t);
}, useImperativeHandle: ha, useEffect: ha, useDebugValue: ha, useDeferredValue: function(e) {
  return kr(), e;
}, useTransition: function() {
  return kr(), [!1, Mw];
}, useId: function() {
  var e = vd.treeContext, t = e.overflow;
  e = e.id, e = (e & ~(1 << 32 - Ka(e) - 1)).toString(32) + t;
  var n = Ua;
  if (n === null) throw Error(me(404));
  return t = zi++, e = ":" + n.idPrefix + "R" + e, 0 < t && (e += "H" + t.toString(32)), e + ":";
}, useMutableSource: function(e, t) {
  return kr(), t(e._source);
}, useSyncExternalStore: function(e, t, n) {
  if (n === void 0) throw Error(me(407));
  return n();
} }, Ua = null, Zl = g1.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentDispatcher;
function Cw(e) {
  return console.error(e), null;
}
function ti() {
}
function Ew(e, t, n, r, s, i, o, l, c) {
  var u = [], f = /* @__PURE__ */ new Set();
  return t = { destination: null, responseState: t, progressiveChunkSize: r === void 0 ? 12800 : r, status: 0, fatalError: null, nextSegmentId: 0, allPendingTasks: 0, pendingRootTasks: 0, completedRootSegment: null, abortableTasks: f, pingedTasks: u, clientRenderedBoundaries: [], completedBoundaries: [], partialBoundaries: [], onError: s === void 0 ? Cw : s, onAllReady: i === void 0 ? ti : i, onShellReady: o === void 0 ? ti : o, onShellError: l === void 0 ? ti : l, onFatalError: c === void 0 ? ti : c }, n = No(t, 0, null, n, !1, !1), n.parentFlushed = !0, e = $d(t, e, null, n, f, T1, null, kw), u.push(e), t;
}
function $d(e, t, n, r, s, i, o, l) {
  e.allPendingTasks++, n === null ? e.pendingRootTasks++ : n.pendingTasks++;
  var c = { node: t, ping: function() {
    var u = e.pingedTasks;
    u.push(c), u.length === 1 && P1(e);
  }, blockedBoundary: n, blockedSegment: r, abortSet: s, legacyContext: i, context: o, treeContext: l };
  return s.add(c), c;
}
function No(e, t, n, r, s, i) {
  return { status: 0, id: -1, index: t, parentFlushed: !1, chunks: [], children: [], formatContext: r, boundary: n, lastPushedText: s, textEmbedded: i };
}
function Ri(e, t) {
  if (e = e.onError(t), e != null && typeof e != "string") throw Error('onError returned something with a type other than "string". onError should return a string and may return null or undefined but must not return anything else. It received something of type "' + typeof e + '" instead');
  return e;
}
function To(e, t) {
  var n = e.onShellError;
  n(t), n = e.onFatalError, n(t), e.destination !== null ? (e.status = 2, x1(e.destination, t)) : (e.status = 1, e.fatalError = t);
}
function _h(e, t, n, r, s) {
  for (Fn = {}, vd = t, zi = 0, e = n(r, s); Lo; ) Lo = !1, zi = 0, al += 1, Me = null, e = n(r, s);
  return jd(), e;
}
function Dh(e, t, n, r) {
  var s = n.render(), i = r.childContextTypes;
  if (i != null) {
    var o = t.legacyContext;
    if (typeof n.getChildContext != "function") r = o;
    else {
      n = n.getChildContext();
      for (var l in n) if (!(l in i)) throw Error(me(108, tu(r) || "Unknown", l));
      r = pi({}, o, n);
    }
    t.legacyContext = r, Rt(e, t, s), t.legacyContext = o;
  } else Rt(e, t, s);
}
function Ph(e, t) {
  if (e && e.defaultProps) {
    t = pi({}, t), e = e.defaultProps;
    for (var n in e) t[n] === void 0 && (t[n] = e[n]);
    return t;
  }
  return t;
}
function ru(e, t, n, r, s) {
  if (typeof n == "function") if (n.prototype && n.prototype.isReactComponent) {
    s = Nh(n, t.legacyContext);
    var i = n.contextType;
    i = new n(r, typeof i == "object" && i !== null ? i._currentValue : s), Ah(i, n, r, s), Dh(e, t, i, n);
  } else {
    i = Nh(n, t.legacyContext), s = _h(e, t, n, r, i);
    var o = zi !== 0;
    if (typeof s == "object" && s !== null && typeof s.render == "function" && s.$$typeof === void 0) Ah(s, n, r, i), Dh(e, t, s, n);
    else if (o) {
      r = t.treeContext, t.treeContext = nu(r, 1, 0);
      try {
        Rt(e, t, s);
      } finally {
        t.treeContext = r;
      }
    } else Rt(e, t, s);
  }
  else if (typeof n == "string") {
    switch (s = t.blockedSegment, i = xk(s.chunks, n, r, e.responseState, s.formatContext), s.lastPushedText = !1, o = s.formatContext, s.formatContext = fk(o, n, r), su(e, t, i), s.formatContext = o, n) {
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
        s.chunks.push(kk, ge(n), wk);
    }
    s.lastPushedText = !1;
  } else {
    switch (n) {
      case yw:
      case gw:
      case j1:
      case $1:
      case b1:
        Rt(e, t, r.children);
        return;
      case L1:
        Rt(e, t, r.children);
        return;
      case mw:
        throw Error(me(343));
      case E1:
        e: {
          n = t.blockedBoundary, s = t.blockedSegment, i = r.fallback, r = r.children, o = /* @__PURE__ */ new Set();
          var l = { id: null, rootSegmentID: -1, parentFlushed: !1, pendingTasks: 0, forceClientRender: !1, completedSegments: [], byteSize: 0, fallbackAbortableTasks: o, errorDigest: null }, c = No(e, s.chunks.length, l, s.formatContext, !1, !1);
          s.children.push(c), s.lastPushedText = !1;
          var u = No(e, 0, null, s.formatContext, !1, !1);
          u.parentFlushed = !0, t.blockedBoundary = l, t.blockedSegment = u;
          try {
            if (su(
              e,
              t,
              r
            ), u.lastPushedText && u.textEmbedded && u.chunks.push(kd), u.status = 1, Ao(l, u), l.pendingTasks === 0) break e;
          } catch (f) {
            u.status = 4, l.forceClientRender = !0, l.errorDigest = Ri(e, f);
          } finally {
            t.blockedBoundary = n, t.blockedSegment = s;
          }
          t = $d(e, i, n, c, o, t.legacyContext, t.context, t.treeContext), e.pingedTasks.push(t);
        }
        return;
    }
    if (typeof n == "object" && n !== null) switch (n.$$typeof) {
      case C1:
        if (r = _h(e, t, n.render, r, s), zi !== 0) {
          n = t.treeContext, t.treeContext = nu(n, 1, 0);
          try {
            Rt(e, t, r);
          } finally {
            t.treeContext = n;
          }
        } else Rt(e, t, r);
        return;
      case N1:
        n = n.type, r = Ph(n, r), ru(e, t, n, r, s);
        return;
      case S1:
        if (s = r.children, n = n._context, r = r.value, i = n._currentValue, n._currentValue = r, o = Cr, Cr = r = { parent: o, depth: o === null ? 0 : o.depth + 1, context: n, parentValue: i, value: r }, t.context = r, Rt(e, t, s), e = Cr, e === null) throw Error(me(403));
        r = e.parentValue, e.context._currentValue = r === xw ? e.context._defaultValue : r, e = Cr = e.parent, t.context = e;
        return;
      case M1:
        r = r.children, r = r(n._currentValue), Rt(e, t, r);
        return;
      case wd:
        s = n._init, n = s(n._payload), r = Ph(n, r), ru(e, t, n, r, void 0);
        return;
    }
    throw Error(me(
      130,
      n == null ? n : typeof n,
      ""
    ));
  }
}
function Rt(e, t, n) {
  if (t.node = n, typeof n == "object" && n !== null) {
    switch (n.$$typeof) {
      case pw:
        ru(e, t, n.type, n.props, n.ref);
        return;
      case v1:
        throw Error(me(257));
      case wd:
        var r = n._init;
        n = r(n._payload), Rt(e, t, n);
        return;
    }
    if (eu(n)) {
      Oh(e, t, n);
      return;
    }
    if (n === null || typeof n != "object" ? r = null : (r = Lh && n[Lh] || n["@@iterator"], r = typeof r == "function" ? r : null), r && (r = r.call(n))) {
      if (n = r.next(), !n.done) {
        var s = [];
        do
          s.push(n.value), n = r.next();
        while (!n.done);
        Oh(e, t, s);
      }
      return;
    }
    throw e = Object.prototype.toString.call(n), Error(me(31, e === "[object Object]" ? "object with keys {" + Object.keys(n).join(", ") + "}" : e));
  }
  typeof n == "string" ? (r = t.blockedSegment, r.lastPushedText = bh(t.blockedSegment.chunks, n, e.responseState, r.lastPushedText)) : typeof n == "number" && (r = t.blockedSegment, r.lastPushedText = bh(t.blockedSegment.chunks, "" + n, e.responseState, r.lastPushedText));
}
function Oh(e, t, n) {
  for (var r = n.length, s = 0; s < r; s++) {
    var i = t.treeContext;
    t.treeContext = nu(i, r, s);
    try {
      su(e, t, n[s]);
    } finally {
      t.treeContext = i;
    }
  }
}
function su(e, t, n) {
  var r = t.blockedSegment.formatContext, s = t.legacyContext, i = t.context;
  try {
    return Rt(e, t, n);
  } catch (c) {
    if (jd(), typeof c == "object" && c !== null && typeof c.then == "function") {
      n = c;
      var o = t.blockedSegment, l = No(e, o.chunks.length, null, o.formatContext, o.lastPushedText, !0);
      o.children.push(l), o.lastPushedText = !1, e = $d(e, t.node, t.blockedBoundary, l, t.abortSet, t.legacyContext, t.context, t.treeContext).ping, n.then(e, e), t.blockedSegment.formatContext = r, t.legacyContext = s, t.context = i, Eo(i);
    } else throw t.blockedSegment.formatContext = r, t.legacyContext = s, t.context = i, Eo(i), c;
  }
}
function Lw(e) {
  var t = e.blockedBoundary;
  e = e.blockedSegment, e.status = 3, D1(this, t, e);
}
function _1(e, t, n) {
  var r = e.blockedBoundary;
  e.blockedSegment.status = 3, r === null ? (t.allPendingTasks--, t.status !== 2 && (t.status = 2, t.destination !== null && t.destination.close())) : (r.pendingTasks--, r.forceClientRender || (r.forceClientRender = !0, e = n === void 0 ? Error(me(432)) : n, r.errorDigest = t.onError(e), r.parentFlushed && t.clientRenderedBoundaries.push(r)), r.fallbackAbortableTasks.forEach(function(s) {
    return _1(s, t, n);
  }), r.fallbackAbortableTasks.clear(), t.allPendingTasks--, t.allPendingTasks === 0 && (r = t.onAllReady, r()));
}
function Ao(e, t) {
  if (t.chunks.length === 0 && t.children.length === 1 && t.children[0].boundary === null) {
    var n = t.children[0];
    n.id = t.id, n.parentFlushed = !0, n.status === 1 && Ao(e, n);
  } else e.completedSegments.push(t);
}
function D1(e, t, n) {
  if (t === null) {
    if (n.parentFlushed) {
      if (e.completedRootSegment !== null) throw Error(me(389));
      e.completedRootSegment = n;
    }
    e.pendingRootTasks--, e.pendingRootTasks === 0 && (e.onShellError = ti, t = e.onShellReady, t());
  } else t.pendingTasks--, t.forceClientRender || (t.pendingTasks === 0 ? (n.parentFlushed && n.status === 1 && Ao(t, n), t.parentFlushed && e.completedBoundaries.push(t), t.fallbackAbortableTasks.forEach(Lw, e), t.fallbackAbortableTasks.clear()) : n.parentFlushed && n.status === 1 && (Ao(t, n), t.completedSegments.length === 1 && t.parentFlushed && e.partialBoundaries.push(t)));
  e.allPendingTasks--, e.allPendingTasks === 0 && (e = e.onAllReady, e());
}
function P1(e) {
  if (e.status !== 2) {
    var t = Cr, n = Zl.current;
    Zl.current = Rh;
    var r = Ua;
    Ua = e.responseState;
    try {
      var s = e.pingedTasks, i;
      for (i = 0; i < s.length; i++) {
        var o = s[i], l = e, c = o.blockedSegment;
        if (c.status === 0) {
          Eo(o.context);
          try {
            Rt(l, o, o.node), c.lastPushedText && c.textEmbedded && c.chunks.push(kd), o.abortSet.delete(o), c.status = 1, D1(l, o.blockedBoundary, c);
          } catch (y) {
            if (jd(), typeof y == "object" && y !== null && typeof y.then == "function") {
              var u = o.ping;
              y.then(u, u);
            } else {
              o.abortSet.delete(o), c.status = 4;
              var f = o.blockedBoundary, h = y, d = Ri(l, h);
              if (f === null ? To(l, h) : (f.pendingTasks--, f.forceClientRender || (f.forceClientRender = !0, f.errorDigest = d, f.parentFlushed && l.clientRenderedBoundaries.push(f))), l.allPendingTasks--, l.allPendingTasks === 0) {
                var g = l.onAllReady;
                g();
              }
            }
          } finally {
          }
        }
      }
      s.splice(0, i), e.destination !== null && Sd(e, e.destination);
    } catch (y) {
      Ri(e, y), To(e, y);
    } finally {
      Ua = r, Zl.current = n, n === Rh && Eo(t);
    }
  }
}
function pa(e, t, n) {
  switch (n.parentFlushed = !0, n.status) {
    case 0:
      var r = n.id = e.nextSegmentId++;
      return n.lastPushedText = !1, n.textEmbedded = !1, e = e.responseState, ee(t, vk), ee(t, e.placeholderPrefix), e = ge(r.toString(16)), ee(t, e), Le(t, bk);
    case 1:
      n.status = 2;
      var s = !0;
      r = n.chunks;
      var i = 0;
      n = n.children;
      for (var o = 0; o < n.length; o++) {
        for (s = n[o]; i < s.index; i++) ee(t, r[i]);
        s = ol(e, t, s);
      }
      for (; i < r.length - 1; i++) ee(t, r[i]);
      return i < r.length && (s = Le(t, r[i])), s;
    default:
      throw Error(me(390));
  }
}
function ol(e, t, n) {
  var r = n.boundary;
  if (r === null) return pa(e, t, n);
  if (r.parentFlushed = !0, r.forceClientRender) r = r.errorDigest, Le(t, Mk), ee(t, Ek), r && (ee(t, Nk), ee(t, ge(Ye(r))), ee(t, Lk)), Le(t, Tk), pa(e, t, n);
  else if (0 < r.pendingTasks) {
    r.rootSegmentID = e.nextSegmentId++, 0 < r.completedSegments.length && e.partialBoundaries.push(r);
    var s = e.responseState, i = s.nextSuspenseID++;
    s = V(s.boundaryPrefix + i.toString(16)), r = r.id = s, Eh(t, e.responseState, r), pa(e, t, n);
  } else if (r.byteSize > e.progressiveChunkSize) r.rootSegmentID = e.nextSegmentId++, e.completedBoundaries.push(r), Eh(t, e.responseState, r.id), pa(e, t, n);
  else {
    if (Le(t, jk), n = r.completedSegments, n.length !== 1) throw Error(me(391));
    ol(e, t, n[0]);
  }
  return Le(t, Ck);
}
function Bh(e, t, n) {
  return Xk(t, e.responseState, n.formatContext, n.id), ol(e, t, n), ew(t, n.formatContext);
}
function Wh(e, t, n) {
  for (var r = n.completedSegments, s = 0; s < r.length; s++) O1(e, t, n, r[s]);
  if (r.length = 0, e = e.responseState, r = n.id, n = n.rootSegmentID, ee(t, e.startInlineScript), e.sentCompleteBoundaryFunction ? ee(t, aw) : (e.sentCompleteBoundaryFunction = !0, ee(t, iw)), r === null) throw Error(me(395));
  return n = ge(n.toString(16)), ee(t, r), ee(t, ow), ee(t, e.segmentPrefix), ee(t, n), Le(t, lw);
}
function O1(e, t, n, r) {
  if (r.status === 2) return !0;
  var s = r.id;
  if (s === -1) {
    if ((r.id = n.rootSegmentID) === -1) throw Error(me(392));
    return Bh(e, t, r);
  }
  return Bh(e, t, r), e = e.responseState, ee(t, e.startInlineScript), e.sentCompleteSegmentFunction ? ee(t, nw) : (e.sentCompleteSegmentFunction = !0, ee(t, tw)), ee(t, e.segmentPrefix), s = ge(s.toString(16)), ee(t, s), ee(t, rw), ee(t, e.placeholderPrefix), ee(t, s), Le(t, sw);
}
function Sd(e, t) {
  It = new Uint8Array(512), zt = 0;
  try {
    var n = e.completedRootSegment;
    if (n !== null && e.pendingRootTasks === 0) {
      ol(e, t, n), e.completedRootSegment = null;
      var r = e.responseState.bootstrapChunks;
      for (n = 0; n < r.length - 1; n++) ee(t, r[n]);
      n < r.length && Le(t, r[n]);
    }
    var s = e.clientRenderedBoundaries, i;
    for (i = 0; i < s.length; i++) {
      var o = s[i];
      r = t;
      var l = e.responseState, c = o.id, u = o.errorDigest, f = o.errorMessage, h = o.errorComponentStack;
      if (ee(r, l.startInlineScript), l.sentClientRenderFunction ? ee(r, uw) : (l.sentClientRenderFunction = !0, ee(
        r,
        cw
      )), c === null) throw Error(me(395));
      ee(r, c), ee(r, dw), (u || f || h) && (ee(r, Ul), ee(r, ge(Gl(u || "")))), (f || h) && (ee(r, Ul), ee(r, ge(Gl(f || "")))), h && (ee(r, Ul), ee(r, ge(Gl(h)))), Le(r, fw);
    }
    s.splice(0, i);
    var d = e.completedBoundaries;
    for (i = 0; i < d.length; i++) Wh(e, t, d[i]);
    d.splice(0, i), xh(t), It = new Uint8Array(512), zt = 0;
    var g = e.partialBoundaries;
    for (i = 0; i < g.length; i++) {
      var y = g[i];
      e: {
        s = e, o = t;
        var p = y.completedSegments;
        for (l = 0; l < p.length; l++) if (!O1(
          s,
          o,
          y,
          p[l]
        )) {
          l++, p.splice(0, l);
          var w = !1;
          break e;
        }
        p.splice(0, l), w = !0;
      }
      if (!w) {
        e.destination = null, i++, g.splice(0, i);
        return;
      }
    }
    g.splice(0, i);
    var m = e.completedBoundaries;
    for (i = 0; i < m.length; i++) Wh(e, t, m[i]);
    m.splice(0, i);
  } finally {
    xh(t), e.allPendingTasks === 0 && e.pingedTasks.length === 0 && e.clientRenderedBoundaries.length === 0 && e.completedBoundaries.length === 0 && t.close();
  }
}
function Kh(e, t) {
  try {
    var n = e.abortableTasks;
    n.forEach(function(r) {
      return _1(r, e, t);
    }), n.clear(), e.destination !== null && Sd(e, e.destination);
  } catch (r) {
    Ri(e, r), To(e, r);
  }
}
gd.renderToReadableStream = function(e, t) {
  return new Promise(function(n, r) {
    var s, i, o = new Promise(function(f, h) {
      i = f, s = h;
    }), l = Ew(e, uk(t ? t.identifierPrefix : void 0, t ? t.nonce : void 0, t ? t.bootstrapScriptContent : void 0, t ? t.bootstrapScripts : void 0, t ? t.bootstrapModules : void 0), dk(t ? t.namespaceURI : void 0), t ? t.progressiveChunkSize : void 0, t ? t.onError : void 0, i, function() {
      var f = new ReadableStream({ type: "bytes", pull: function(h) {
        if (l.status === 1) l.status = 2, x1(h, l.fatalError);
        else if (l.status !== 2 && l.destination === null) {
          l.destination = h;
          try {
            Sd(l, h);
          } catch (d) {
            Ri(l, d), To(l, d);
          }
        }
      }, cancel: function() {
        Kh(l);
      } }, { highWaterMark: 0 });
      f.allReady = o, n(f);
    }, function(f) {
      o.catch(function() {
      }), r(f);
    }, s);
    if (t && t.signal) {
      var c = t.signal, u = function() {
        Kh(l, c.reason), c.removeEventListener("abort", u);
      };
      c.addEventListener("abort", u);
    }
    P1(l);
  });
};
gd.version = "18.3.1";
var Es, B1;
Es = Cs, B1 = gd;
Es.version;
Es.renderToString;
var Nw = Es.renderToStaticMarkup;
Es.renderToNodeStream;
Es.renderToStaticNodeStream;
B1.renderToReadableStream;
const Tw = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], Hh = 255 / 31;
async function cs(e, { size: t = 0, width: n = t, height: r = t, alpha: s }) {
  const i = Nw(e).replace("<svg ", `<svg width="${n}" height="${r}" `), o = new Image();
  o.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(i)}`, await o.decode();
  const l = document.createElement("canvas");
  l.width = n, l.height = r;
  const c = l.getContext("2d", { willReadFrequently: !0 });
  if (!c) return o.src;
  c.drawImage(o, 0, 0, n, r);
  const u = c.getImageData(0, 0, n, r), f = u.data;
  for (let h = 0; h < r; h++)
    for (let d = 0; d < n; d++) {
      const g = (h * n + d) * 4, y = Tw[(h & 3) * 4 + (d & 3)] / 16 - 0.47, p = f[g + 3];
      {
        if (p < 128) {
          f[g + 3] = 0;
          continue;
        }
        f[g + 3] = 255;
        for (let w = 0; w < 3; w++) f[g + w] = Math.min(255, Math.round(Math.round(f[g + w] / Hh + y) * Hh));
      }
    }
  return c.putImageData(u, 0, 0), l.toDataURL("image/png");
}
const Uh = "(max-width: 640px), (max-height: 500px) and (pointer: coarse)";
function W1() {
  const [e, t] = R.useState(() => typeof window < "u" && window.matchMedia(Uh).matches);
  return R.useEffect(() => {
    const n = window.matchMedia(Uh), r = () => t(n.matches);
    return n.addEventListener("change", r), () => n.removeEventListener("change", r);
  }, []), e;
}
function lt(e) {
  let t = e >>> 0;
  return () => {
    t = t + 1831565813 >>> 0;
    let n = t;
    return n = Math.imul(n ^ n >>> 15, n | 1), n ^= n + Math.imul(n ^ n >>> 7, n | 61), ((n ^ n >>> 14) >>> 0) / 4294967296;
  };
}
const _i = 56, Fo = 28, wn = 3, yt = (wn / 2) ** 2, Aw = 2 / wn, He = { x0: -21, x1: 16, y0: -8.5, y1: 18.5 }, K1 = 34, Md = (He.x1 - He.x0) * wn, ll = (He.y1 - He.y0) * wn, H1 = 300, Cd = 40, Fw = ll * (_i / 2) + Cd, In = (Md + ll) * (_i / 2) + Cd * 2, Pr = (Md + ll) * (Fo / 2) + K1 + H1 + Cd;
function mi(e, t) {
  return { x: Fw + (e - t) * _i / 2, y: H1 + (e + t) * Fo / 2 };
}
const U1 = (e, t) => ({ u: (e - He.x0) * wn, v: (He.y1 - t) * wn }), re = (e, t) => {
  const n = U1(e, t);
  return mi(n.u, n.v);
}, Gh = (e) => -6.75 + 0.18 * Math.sin(e * 0.9) + (e > 6 ? (e - 6) * 0.14 : 0), Vl = (e) => -12.6 + 0.4 * Math.sin(e / 1.7), Ql = (e) => 3.6 + 0.45 * Math.sin(e / 2), ma = 0.42;
function Kt(e, t) {
  return t < Gh(e) || Math.abs(e - Vl(t)) < ma || t < 12.5 && Math.abs(e - Ql(t)) < ma ? "water" : t < Gh(e) + 0.35 || Math.abs(e - Vl(t)) < ma + 0.35 || t < 12.5 && Math.abs(e - Ql(t)) < ma + 0.35 ? "shore" : e > -1.6 && e < 0.8 && t > -7.8 && t < -7.15 || Math.abs(e - Vl(t)) < 1.6 || t < 12.5 && Math.abs(e - Ql(t)) < 1.5 || e > -10.8 && e < -9.1 && t > -2.8 && t < -0.4 ? "park" : e > -1.8 && e < 1.8 && t > -6.2 && t < -2.6 ? "paved" : "grass";
}
const Zh = (e, t) => Kt(e, t) === "water", Vh = 0.2;
function Iw() {
  const e = (n, r) => [n, r].sort().join("|"), t = /* @__PURE__ */ new Map();
  for (const n of kn)
    for (let r = 1; r < n.stations.length; r++) {
      const s = e(n.stations[r - 1].name, n.stations[r].name);
      t.set(s, [...t.get(s) ?? [], n.id]);
    }
  return kn.map((n) => {
    const r = n.stations.map((i, o) => {
      let l = 0, c = 0;
      for (const u of [o - 1, o + 1]) {
        if (u < 0 || u >= n.stations.length) continue;
        const f = n.stations[u], h = t.get(e(i.name, f.name)) ?? [];
        if (h.length < 2) continue;
        const d = f.x - i.x, g = f.y - i.y, y = Math.hypot(d, g) || 1, p = h.indexOf(n.id) === 0 ? 1 : -1;
        l = -g / y * Vh * p, c = d / y * Vh * p;
      }
      return { x: i.x + l, y: i.y + c };
    }), s = [0];
    for (let i = 1; i < r.length; i++) s.push(s[i - 1] + Math.hypot(r[i].x - r[i - 1].x, r[i].y - r[i - 1].y));
    return { line: n, pts: r, cum: s };
  });
}
function mn(e, t) {
  const n = Math.max(0, Math.min(e.cum[e.cum.length - 1], t));
  let r = 0;
  for (; r < e.cum.length - 2 && e.cum[r + 1] < n; ) r++;
  const s = e.pts[r], i = e.pts[r + 1], o = e.cum[r + 1] - e.cum[r] || 1, l = (n - e.cum[r]) / o;
  return { x: s.x + (i.x - s.x) * l, y: s.y + (i.y - s.y) * l, hx: (i.x - s.x) / o, hy: (i.y - s.y) / o };
}
const Ht = 0.1, ga = (e, t, n, r, s) => {
  const i = 1 - s;
  return {
    x: i * i * i * e.x + 3 * i * i * s * t.x + 3 * i * s * s * n.x + s * s * s * r.x,
    y: i * i * i * e.y + 3 * i * i * s * t.y + 3 * i * s * s * n.y + s * s * s * r.y
  };
};
function Io(e, t, n, r) {
  const s = mn(e, t), i = { x: s.hx * n, y: s.hy * n }, o = { x: -i.y, y: i.x }, l = { x: s.x + o.x * Ht, y: s.y + o.y * Ht }, c = { x: s.x - o.x * Ht, y: s.y - o.y * Ht }, u = [];
  if (!r) {
    const w = { x: s.x + i.x * 0.28, y: s.y + i.y * 0.28 };
    for (let m = 1; m <= 10; m++) u.push(ga(l, { x: l.x + i.x * 0.14, y: l.y + i.y * 0.14 }, { x: w.x + o.x * Ht, y: w.y + o.y * Ht }, w, m / 10));
    for (let m = 1; m < 10; m++) u.push(ga(w, { x: w.x - o.x * Ht, y: w.y - o.y * Ht }, { x: c.x + i.x * 0.14, y: c.y + i.y * 0.14 }, c, m / 10));
    return u;
  }
  const f = 0.5, h = 0.7, d = { x: s.x + i.x * h, y: s.y + i.y * h }, g = { x: d.x + o.x * f, y: d.y + o.y * f }, y = { x: d.x - o.x * f, y: d.y - o.y * f }, p = h / 2;
  for (let w = 1; w <= 12; w++) u.push(ga(l, { x: l.x + i.x * p, y: l.y + i.y * p }, { x: g.x - i.x * p, y: g.y - i.y * p }, g, w / 12));
  for (let w = 1; w < 24; w++) {
    const m = Math.PI / 2 - Math.PI * w / 24;
    u.push({ x: d.x + (i.x * Math.cos(m) + o.x * Math.sin(m)) * f, y: d.y + (i.y * Math.cos(m) + o.y * Math.sin(m)) * f });
  }
  for (let w = 0; w < 12; w++) u.push(ga(y, { x: y.x - i.x * p, y: y.y - i.y * p }, { x: c.x + i.x * p, y: c.y + i.y * p }, c, w / 12));
  return u;
}
function Qh(e, t) {
  const n = e.cum[t[0]], r = e.cum[t[1]], s = e.cum.length - 1, i = [], o = 0.04;
  for (let f = n; f <= r + 1e-6; f += o) {
    const h = mn(e, Math.min(f, r));
    i.push({ x: h.x - h.hy * Ht, y: h.y + h.hx * Ht, d: Math.min(f, r), dir: 1 });
  }
  const [l, c] = G1(e);
  for (const f of Io(e, r, 1, t[1] === s && c)) i.push({ ...f, d: r, dir: 0 });
  for (let f = r; f >= n - 1e-6; f -= o) {
    const h = mn(e, Math.max(f, n));
    i.push({ x: h.x + h.hy * Ht, y: h.y - h.hx * Ht, d: Math.max(f, n), dir: -1 });
  }
  for (const f of Io(e, n, -1, t[0] === 0 && l)) i.push({ ...f, d: n, dir: 0 });
  const u = [0];
  for (let f = 1; f < i.length; f++) u.push(u[f - 1] + Math.hypot(i[f].x - i[f - 1].x, i[f].y - i[f - 1].y));
  return u.push(u[u.length - 1] + Math.hypot(i[0].x - i[i.length - 1].x, i[0].y - i[i.length - 1].y)), { pts: i, cum: u };
}
function G1(e) {
  const t = (r) => kn.some((s) => s.id !== e.line.id && s.stations.some((i) => i.name === r)), n = e.line.stations;
  return [!t(n[0].name), !t(n[n.length - 1].name)];
}
const Ga = (e) => {
  const [t, n] = G1(e);
  return [t ? Io(e, 0, -1, !0) : null, n ? Io(e, e.cum[e.cum.length - 1], 1, !0) : null].filter((r) => r !== null);
};
function zw(e, t) {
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
const Rw = (e, t) => e === "landmark" || e === "barn" ? 90 : e === "home" ? t * 0.45 : e === "broad" ? t * 0.5 : e === "cedar" ? t * 0.22 : e === "building" ? 46 : e === "tower" ? 26 : 28 * t, _w = /* @__PURE__ */ new Set(["Bloor-Yonge"]);
function Dw() {
  const e = lt(51015), t = Iw(), n = [];
  for (let C = 0; C < Md; C++)
    for (let F = 0; F < ll; F++) {
      const P = He.x0 + (C + 0.5) / wn, $ = He.y1 - (F + 0.5) / wn;
      n.push({ x: P, y: $, kind: Kt(P, $), shade: e() });
    }
  const r = (C, F, P, $, A, E = 60) => {
    for (let H = 0, G = 0; G < F && H < F * E; H++) {
      const J = He.x0 + 0.4 + e() * (He.x1 - He.x0 - 0.8), X = He.y0 + 0.4 + e() * (He.y1 - He.y0 - 0.8), ie = Kt(J, X);
      if (ie === "water" || ie === "shore" || !A(J, X) || !h(J, X, $ * Aw) || c(J, X, 0.45) || g(J, X, 0.6)) continue;
      const fe = P();
      u(C, J, X, fe) || (f.push({ kind: C, x: J, y: X, size: fe, seed: Math.floor(e() * 1e9) }), G++);
    }
  }, s = [];
  for (const C of t) {
    const F = C.cum[C.cum.length - 1];
    for (let P = 0; P <= F; P += 0.2) {
      const $ = mn(C, P), A = re($.x, $.y);
      s.push({ x: A.x, y: A.y, gx: $.x, gy: $.y });
    }
    for (const P of Ga(C))
      for (let $ = 0; $ < P.length; $ += 3) {
        const A = re(P[$].x, P[$].y);
        s.push({ x: A.x, y: A.y, gx: P[$].x, gy: P[$].y });
      }
  }
  const i = (C, F, P, $) => {
    const A = $.x - P.x, E = $.y - P.y, H = Math.max(0, Math.min(1, ((C - P.x) * A + (F - P.y) * E) / (A * A + E * E || 1)));
    return Math.hypot(P.x + A * H - C, P.y + E * H - F);
  }, o = t.flatMap((C) => [{ id: C.line.id, main: !0, ps: C.pts }, ...Ga(C).map((F) => ({ id: C.line.id, main: !1, ps: F }))]), l = (C, F, P) => Math.min(
    ...o.filter(($) => !($.main && $.id === P)).map(({ ps: $ }) => $.slice(1).reduce((A, E, H) => Math.min(A, i(C, F, $[H], E)), 1 / 0))
  ), c = (C, F, P) => s.some(($) => Math.abs($.gx - C) < P && Math.abs($.gy - F) < P && Math.hypot($.gx - C, $.gy - F) < P), u = (C, F, P, $) => {
    const A = re(F, P), E = zw(C, $), H = Rw(C, $);
    return s.some((G) => G.y < A.y + 4 && G.y > A.y - E - 10 && Math.abs(G.x - A.x) < H / 2 + 14);
  }, f = [], h = (C, F, P) => f.every(($) => Math.hypot($.x - C, $.y - F) > P), d = cx(), g = (C, F, P) => d.some(($) => Math.hypot($.x - C, $.y - F) < P);
  f.push({ kind: "tower", x: -1.55, y: -6.25, size: 300, seed: 1 });
  const y = [], p = (C, F, P, $, A, E) => {
    for (const [H, G] of [[0, 0], ...E]) {
      const J = P + H, X = $ + G, ie = Kt(J, X);
      if (ie === "water" || ie === "shore" || c(J, X, 0.45) || g(J, X, 0.55)) continue;
      f.push({ kind: "home", x: J, y: X, size: A, seed: C === "mason" ? 7 : 11, who: C });
      const fe = re(J, X);
      y.push({ who: C, label: F, x: fe.x, y: fe.y - A - 18 });
      return;
    }
  }, w = (C, F) => Array.from({ length: 14 }, (P, $) => [C * ($ + 1) * 0.15, F * ($ + 1) * 0.15]);
  p("mason", "", -2.9, 1, 72, w(-0.4, 1)), p("jane", "", 2.6, 6.9, 112, w(0.6, 1));
  const m = (C, F, P, $, A, E) => {
    for (const [H, G] of [[0, 0], ...E]) {
      const J = P + H, X = $ + G, ie = Kt(J, X);
      if (!(ie === "water" || ie === "shore" || c(J, X, 0.45) || g(J, X, 0.55) || !h(J, X, 0.6))) {
        f.push({ kind: "landmark", x: J, y: X, size: A, seed: 3, which: C });
        return;
      }
    }
  };
  m("tsp", "Trinity-St. Paul's · Tafelmusik", -2.55, -0.6, 78, w(-0.2, -0.6)), m("dome", "SkyDome", -2.55, -6.05, 40, w(-0.3, 0.2)), r("building", Math.round(26 * yt), () => 40 + e() * 120, 0.42, (C, F) => Kt(C, F) === "paved", 200);
  const x = (C, F) => Kt(C, F) === "park";
  r("broad", Math.round(150 * yt), () => 90 + e() * 70, 0.5, x), r("cedar", Math.round(40 * yt), () => 120 + e() * 70, 0.5, x), r("broad", Math.round(80 * yt), () => 80 + e() * 60, 0.8, (C, F) => Kt(C, F) === "grass"), r("cedar", Math.round(15 * yt), () => 110 + e() * 60, 0.9, (C, F) => Kt(C, F) === "grass");
  const k = (C, F) => Kt(C, F) === "grass";
  r("barn", Math.round(5 * yt), () => 30 + e() * 8, 1.4, k, 300), r("fence", Math.round(22 * yt), () => 0.9 + e() * 0.5, 0.7, k), r("flock", Math.round(10 * yt), () => 0.85 + e() * 0.3, 1, k), r("hay", Math.round(22 * yt), () => 0.8 + e() * 0.3, 0.5, k), r("flowers", Math.round(110 * yt), () => 0.7 + e() * 0.6, 0.35, (C, F) => Kt(C, F) !== "paved"), r("boulder", Math.round(70 * yt), () => 0.6 + e() * 0.7, 0.5, () => !0), r("stack", Math.round(14 * yt), () => 0.7 + e() * 0.4, 0.6, x), r("fern", Math.round(160 * yt), () => 0.7 + e() * 0.6, 0.3, () => !0);
  const M = [], S = /* @__PURE__ */ new Set();
  for (const C of t)
    C.line.stations.forEach((F, P) => {
      var U;
      if (S.has(F.name)) return;
      S.add(F.name);
      const $ = mn(C, C.cum[P]), A = ((U = d.find((Z) => Z.name === F.name)) == null ? void 0 : U.lines) ?? [C.line.id], E = { x: -$.hy, y: $.hx }, H = re($.x + E.x * 0.5, $.y + E.y * 0.5), G = re($.x - E.x * 0.5, $.y - E.y * 0.5), J = H.y < G.y ? 1 : -1, X = P === 0 || P === C.line.stations.length - 1, ie = A.length > 1 || X, fe = ie ? 0.46 : 0.3, we = (Z, te, pe) => {
        const tt = $.x + $.hx * pe - $.hy * Z * (0.52 + te), De = $.y + $.hy * pe + $.hx * Z * (0.52 + te);
        if (Zh(tt, De)) return !1;
        for (const Ns of [-fe, -fe / 2, 0, fe / 2, fe])
          for (const Kr of [0.38, 0.52, 0.66]) {
            const Hr = Kr + te, Ts = $.x + $.hx * (Ns + pe) - $.hy * Z * Hr, As = $.y + $.hy * (Ns + pe) + $.hx * Z * Hr;
            if (l(Ts, As, C.line.id) < 0.35 || l(Ts, As) < 0.27) return !1;
          }
        return !0;
      }, be = -J, Ae = [0, fe + 0.4, -(fe + 0.4)].flatMap(
        (Z) => [0, 0.2, 0.35, 0.5, 0.7].flatMap((te) => [
          [J, te, Z],
          [be, te, Z]
        ])
      ), b = _w.has(F.name) ? void 0 : Ae.find(([Z, te, pe]) => we(Z, te, pe)), [_, j, I] = b ?? [J, 0, 0];
      M.push({ name: F.name, lines: A, x: $.x, y: $.y, hx: $.hx, hy: $.hy, side: _, shift: j, slide: I, major: ie, bare: !b, label: { dx: 0, dy: -42 } });
    });
  const L = 1 / (0.72 * 0.62), z = (C) => (C.name.length * 7.4 + C.lines.length * 10 + 12) * L, N = 16 * L, Q = y.filter((C) => C.label).map((C) => ({ x0: C.x - 30 * L, y0: C.y - 18 * L, x1: C.x + 30 * L, y1: C.y })), K = M.filter((C) => !C.bare).flatMap(
    (C) => [-0.3, 0, 0.3].map((F) => {
      const P = 0.52 + C.shift;
      return re(C.x + C.hx * (F + C.slide) - C.hy * C.side * P, C.y + C.hy * (F + C.slide) + C.hx * C.side * P);
    })
  ), O = t.flatMap((C) => {
    const F = C.cum[C.cum.length - 1], P = [];
    for (let $ = 0; $ <= F; $ += 0.04) {
      const A = mn(C, $);
      for (const E of [-0.18, 0, 0.18]) P.push(re(A.x - A.hy * E, A.y + A.hx * E));
    }
    for (const $ of Ga(C)) for (const A of $) P.push(re(A.x, A.y));
    return P;
  }), se = [...M].sort((C, F) => Number(F.major) - Number(C.major));
  for (const C of se) {
    const F = re(C.x, C.y), P = z(C), $ = N, A = [];
    for (const G of [1, 1.7])
      A.push(
        [0, -(30 * G + $ / 2)],
        [P / 2 + 14 * G, -(18 * G + $ / 2)],
        [-(P / 2 + 14 * G), -(18 * G + $ / 2)],
        [P / 2 + 22 * G, 0],
        [-(P / 2 + 22 * G), 0],
        [P / 2 + 14 * G, 18 * G + $ / 2],
        [-(P / 2 + 14 * G), 18 * G + $ / 2],
        [0, 30 * G + $ / 2]
      );
    let E = A[0], H = 1 / 0;
    A.forEach(([G, J], X) => {
      const ie = { x0: F.x + G - P / 2 - 4, y0: F.y + J - $ / 2 - 4, x1: F.x + G + P / 2 + 4, y1: F.y + J + $ / 2 + 4 }, fe = (be) => be.x > ie.x0 && be.x < ie.x1 && be.y > ie.y0 && be.y < ie.y1;
      let we = X * 2;
      for (const be of O) fe(be) && (we += 1);
      for (const be of K) fe(be) && (we += 10);
      for (const be of Q) ie.x0 < be.x1 && ie.x1 > be.x0 && ie.y0 < be.y1 && ie.y1 > be.y0 && (we += 60);
      we < H && (H = we, E = [G, J]);
    }), C.label = { dx: E[0], dy: E[1] }, Q.push({ x0: F.x + E[0] - P / 2, y0: F.y + E[1] - $ / 2, x1: F.x + E[0] + P / 2, y1: F.y + E[1] + $ / 2 });
  }
  for (const C of M) {
    if (e() > 0.35 || C.bare) continue;
    const F = { x: -C.hy * C.side, y: C.hx * C.side }, P = C.x + F.x * (0.62 + C.shift) + C.hx * (0.75 + C.slide), $ = C.y + F.y * (0.62 + C.shift) + C.hy * (0.75 + C.slide);
    !Zh(P, $) && !u("lantern", P, $, 0.8) && f.push({ kind: "lantern", x: P, y: $, size: 0.8, seed: 0 });
  }
  r("lantern", Math.round(30 * yt), () => 0.8 + e() * 0.25, 0.8, x), f.sort((C, F) => re(C.x, C.y).y - re(F.x, F.y).y);
  const ae = f.filter((C) => C.kind === "lantern").map((C) => {
    const F = re(C.x, C.y);
    return { x: F.x, y: F.y - 39 * C.size };
  }), q = f.flatMap((C) => {
    const F = re(C.x, C.y);
    return C.kind === "building" ? [{ x: F.x, y: F.y - C.size - 11 }] : C.kind === "tower" ? [{ x: F.x + 9, y: F.y - C.size * 0.7 }] : C.kind === "home" && C.who === "mason" ? [{ x: F.x, y: F.y - C.size - 13 }] : C.kind === "landmark" && C.which === "dome" ? [{ x: F.x, y: F.y - 66 }] : C.kind === "landmark" && C.which === "tsp" ? [{ x: F.x + 8, y: F.y - 44 }] : C.kind === "barn" ? [{ x: F.x, y: F.y - C.size - 22 }] : [];
  });
  return { tiles: n, tracks: t, stations: M, things: f, lights: ae, homes: y, perches: q };
}
const Z1 = "http://www.w3.org/2000/svg", Yh = {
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
}, Jh = {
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
}, Pe = (e) => e.map((t) => `${t.x.toFixed(1)},${t.y.toFixed(1)}`).join(" "), Pw = (e, t) => `M${e},${t - Fo / 2 - 0.6} L${e + _i / 2 + 1},${t} L${e},${t + Fo / 2 + 0.6} L${e - _i / 2 - 1},${t} Z`;
function Ow(e, t) {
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
function Bw({ world: e, P: t }) {
  const n = (He.x1 - He.x0) * wn, r = (He.y1 - He.y0) * wn, s = mi(0, r), i = mi(n, r), o = mi(n, 0), l = (u) => ({ x: u.x, y: u.y + K1 }), c = lt(91);
  return /* @__PURE__ */ a.jsxs("g", { children: [
    /* @__PURE__ */ a.jsx("polygon", { points: Pe([s, i, l(i), l(s)]), fill: t.side }),
    /* @__PURE__ */ a.jsx("polygon", { points: Pe([i, o, l(o), l(i)]), fill: t.sideDark }),
    e.tiles.map((u, f) => {
      const h = re(u.x, u.y);
      return /* @__PURE__ */ a.jsx("path", { d: Pw(h.x, h.y), fill: Ow(u, t) }, f);
    }),
    e.tiles.filter((u) => u.kind === "water" && c() < 0.35).map((u, f) => {
      const h = re(u.x, u.y);
      return /* @__PURE__ */ a.jsx("line", { x1: h.x - 8, y1: h.y + (c() - 0.5) * 6, x2: h.x + 6, y2: h.y + (c() - 0.5) * 6, stroke: t.glint, strokeWidth: 2, opacity: 0.25 + c() * 0.3 }, `g${f}`);
    })
  ] });
}
function Ww({ world: e, P: t }) {
  const n = [];
  return e.tracks.forEach((r) => {
    const s = r.cum[r.cum.length - 1], i = 0.12, o = (u) => {
      const f = [];
      for (let h = 0; h <= s + 1e-6; h += i) {
        const d = mn(r, h);
        f.push(re(d.x - d.hy * u, d.y + d.hx * u));
      }
      return f;
    };
    for (let u = 0; u < s; u += i) {
      const f = mn(r, u);
      if (Kt(f.x, f.y) !== "water") continue;
      const h = mn(r, Math.min(s, u + i)), d = re(f.x - f.hy * 0.42, f.y + f.hx * 0.42), g = re(h.x - h.hy * 0.42, h.y + h.hx * 0.42), y = re(f.x + f.hy * 0.42, f.y - f.hx * 0.42), p = re(h.x + h.hy * 0.42, h.y - h.hx * 0.42), w = d.y > y.y ? [d, g] : [y, p];
      n.push(
        /* @__PURE__ */ a.jsxs("g", { children: [
          /* @__PURE__ */ a.jsx("polygon", { points: Pe([w[0], w[1], { x: w[1].x, y: w[1].y + 8 }, { x: w[0].x, y: w[0].y + 8 }]), fill: t.woodDark }),
          /* @__PURE__ */ a.jsx("polygon", { points: Pe([d, g, p, y]), fill: t.wood }),
          Math.round(u / i) % 4 === 0 && /* @__PURE__ */ a.jsx("rect", { x: w[0].x - 1.5, y: w[0].y + 7, width: 3, height: 14, fill: t.woodDark })
        ] }, `br${r.line.id}${u.toFixed(2)}`)
      );
    }
    const l = o(0.34), c = o(-0.34);
    n.push(/* @__PURE__ */ a.jsx("polygon", { points: Pe([...l, ...c.reverse()]), fill: t.gravel }, `bed${r.line.id}`)), n.push(/* @__PURE__ */ a.jsx("polyline", { points: Pe(o(0.34)), fill: "none", stroke: r.line.colour, strokeWidth: 2.5 }, `el${r.line.id}`)), n.push(/* @__PURE__ */ a.jsx("polyline", { points: Pe(o(-0.34)), fill: "none", stroke: r.line.colour, strokeWidth: 2.5 }, `er${r.line.id}`));
    for (let u = 0; u <= s; u += 0.16) {
      const f = mn(r, u), h = re(f.x - f.hy * 0.24, f.y + f.hx * 0.24), d = re(f.x + f.hy * 0.24, f.y - f.hx * 0.24);
      n.push(/* @__PURE__ */ a.jsx("line", { x1: h.x, y1: h.y, x2: d.x, y2: d.y, stroke: t.sleeper, strokeWidth: 3.5 }, `sl${r.line.id}${u.toFixed(2)}`));
    }
    n.push(/* @__PURE__ */ a.jsx("polyline", { points: Pe(o(0.12)), fill: "none", stroke: t.rail, strokeWidth: 1.6 }, `r1${r.line.id}`)), n.push(/* @__PURE__ */ a.jsx("polyline", { points: Pe(o(-0.12)), fill: "none", stroke: t.rail, strokeWidth: 1.6 }, `r2${r.line.id}`));
  }), e.tracks.forEach((r) => {
    Ga(r).forEach((s, i) => {
      const o = (u) => s.map((f, h) => {
        const d = s[Math.max(0, h - 1)], g = s[Math.min(s.length - 1, h + 1)], y = Math.hypot(g.x - d.x, g.y - d.y) || 1;
        return re(f.x - (g.y - d.y) / y * u, f.y + (g.x - d.x) / y * u);
      }), l = `lp${r.line.id}${i}`, c = o(-0.24).slice(6, -6);
      n.push(/* @__PURE__ */ a.jsx("polygon", { points: Pe(o(0.24)), fill: t.gravel }, `${l}b`)), n.push(/* @__PURE__ */ a.jsx("polyline", { points: Pe(o(0.24)), fill: "none", stroke: r.line.colour, strokeWidth: 2.5 }, `${l}e`)), c.length > 2 && n.push(/* @__PURE__ */ a.jsx("polygon", { points: Pe(c), fill: t.grass[0] }, `${l}g`)), c.length > 2 && n.push(/* @__PURE__ */ a.jsx("polyline", { points: Pe(c), fill: "none", stroke: r.line.colour, strokeWidth: 2 }, `${l}ie`)), s.forEach((u, f) => {
        if (f % 3) return;
        const h = s[Math.max(0, f - 1)], d = s[Math.min(s.length - 1, f + 1)], g = Math.hypot(d.x - h.x, d.y - h.y) || 1, y = -(d.y - h.y) / g, p = (d.x - h.x) / g, w = re(u.x + y * 0.13, u.y + p * 0.13), m = re(u.x - y * 0.13, u.y - p * 0.13);
        n.push(/* @__PURE__ */ a.jsx("line", { x1: w.x, y1: w.y, x2: m.x, y2: m.y, stroke: t.sleeper, strokeWidth: 3.5 }, `${l}s${f}`));
      }), n.push(/* @__PURE__ */ a.jsx("polyline", { points: Pe(o(0.06)), fill: "none", stroke: t.rail, strokeWidth: 1.6 }, `${l}r1`)), n.push(/* @__PURE__ */ a.jsx("polyline", { points: Pe(o(-0.06)), fill: "none", stroke: t.rail, strokeWidth: 1.6 }, `${l}r2`));
    });
  }), /* @__PURE__ */ a.jsx("g", { children: n });
}
const qh = { 1: "#f8c300", 2: "#00923f", 4: "#a21a68", 5: "#f37021", 6: "#969594" };
function Kw({ world: e, P: t }) {
  return /* @__PURE__ */ a.jsx("g", { children: e.stations.filter((n) => !n.bare).map((n) => {
    const r = { x: -n.hy * n.side, y: n.hx * n.side }, s = (g, y) => re(n.x + n.hx * (g + n.slide) + r.x * (y + n.shift), n.y + n.hy * (g + n.slide) + r.y * (y + n.shift)), i = (g, y) => ({ x: g.x, y: g.y - y }), o = n.major ? 0.46 : 0.3, l = n.major ? 6 : 4, c = [s(-o, 0.38), s(o, 0.38), s(o, 0.66), s(-o, 0.66)], u = /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
      /* @__PURE__ */ a.jsx("polygon", { points: Pe([c[0], c[1], i(c[1], l), i(c[0], l)]), fill: t.platform }),
      /* @__PURE__ */ a.jsx("polygon", { points: Pe(c.map((g) => i(g, l))), fill: t.platformTop }),
      /* @__PURE__ */ a.jsx("polyline", { points: Pe([i(c[0], l), i(c[1], l)]), fill: "none", stroke: "#f2c200", strokeWidth: 2 })
    ] });
    if (!n.major) {
      const g = s(o * 0.7, 0.55);
      return /* @__PURE__ */ a.jsxs("g", { children: [
        u,
        /* @__PURE__ */ a.jsx("line", { x1: g.x, y1: g.y - l, x2: g.x, y2: g.y - l - 9, stroke: "#2a2a2a", strokeWidth: 1.5 }),
        /* @__PURE__ */ a.jsx("rect", { x: g.x - 2.5, y: g.y - l - 13, width: 5, height: 5, fill: qh[n.lines[0]], stroke: "#202327", strokeWidth: 1 })
      ] }, n.name);
    }
    const f = [s(-o * 0.55, 0.47), s(o * 0.55, 0.47), s(o * 0.55, 0.64), s(-o * 0.55, 0.64)], h = 13, d = s(-o * 0.85, 0.55);
    return /* @__PURE__ */ a.jsxs("g", { children: [
      u,
      f.map((g, y) => /* @__PURE__ */ a.jsx("line", { x1: g.x, y1: g.y - l, x2: g.x, y2: g.y - l - h, stroke: "#3a3f45", strokeWidth: 1.5 }, y)),
      /* @__PURE__ */ a.jsx("polygon", { points: Pe(f.map((g) => i(g, l + h))), fill: t.roof }),
      /* @__PURE__ */ a.jsx("polyline", { points: Pe([i(f[0], l + h), i(f[1], l + h)]), fill: "none", stroke: "#da251d", strokeWidth: 1.5 }),
      /* @__PURE__ */ a.jsx("line", { x1: d.x, y1: d.y - l, x2: d.x, y2: d.y - l - 18, stroke: "#2a2a2a", strokeWidth: 1.5 }),
      /* @__PURE__ */ a.jsx("rect", { x: d.x - 2 - n.lines.length * 2.5, y: d.y - l - 24, width: n.lines.length * 5 + 4, height: 7, fill: "#202327" }),
      n.lines.map((g, y) => /* @__PURE__ */ a.jsx("rect", { x: d.x - n.lines.length * 2.5 + y * 5, y: d.y - l - 22.5, width: 4, height: 4, fill: qh[g] }, g))
    ] }, n.name);
  }) });
}
function Hw(e, t, n, r, s, i) {
  return Array.from({ length: s }, (o, l) => {
    const c = t + (e() - 0.5) * r, u = 8 + e() * 20;
    return /* @__PURE__ */ a.jsx("path", { d: `M${c},${n} q${(e() - 0.5) * 6},${u * 0.5} ${(e() - 0.5) * 4},${u}`, stroke: i.hang[l % 2], strokeWidth: 1.6 + e(), fill: "none", strokeLinecap: "round" }, `h${l}`);
  });
}
function Uw({ o: e, P: t }) {
  const n = lt(e.seed), { x: r, y: s } = re(e.x, e.y), i = e.size, o = i * 0.06, l = (n() - 0.5) * i * 0.14, c = r + l, u = s - i * 0.5, f = `M${r - o * 1.1},${s} C${r - o * 0.9},${s - i * 0.18} ${c - o * 1.1 + l * 0.2},${s - i * 0.3} ${c - o * 0.6},${u} L${c + o * 0.6},${u} C${c + o * 0.9 + l * 0.2},${s - i * 0.3} ${r + o * 1},${s - i * 0.18} ${r + o * 1.1},${s} Z`, h = Array.from({ length: 4 }, (m, x) => {
    const k = x % 2 ? 1 : -1, M = r + k * o * (1.8 + n() * 1.4);
    return /* @__PURE__ */ a.jsx("path", { d: `M${r + k * o * 0.3},${s - o * 1.2} Q${r + k * o * 1.2},${s - o * 0.4} ${M},${s + (n() - 0.3) * 5} L${r + k * o * 0.5},${s + 2} Z`, fill: t.bark }, x);
  }), d = c, g = s - i * 0.72, y = i * (0.34 + n() * 0.1), p = i * 0.24, w = Array.from({ length: 9 }, () => {
    const m = n() * Math.PI * 2, x = Math.sqrt(n());
    return { x: d + Math.cos(m) * y * x * 0.8, y: g + Math.sin(m) * p * x * 0.8, r: i * (0.11 + n() * 0.08) };
  }).sort((m, x) => m.y - x.y);
  return /* @__PURE__ */ a.jsxs("g", { children: [
    /* @__PURE__ */ a.jsx("ellipse", { cx: d + 6, cy: s + 4, rx: y * 0.85, ry: y * 0.28, fill: "#000", opacity: 0.2 }),
    h,
    /* @__PURE__ */ a.jsx("path", { d: f, fill: t.bark }),
    /* @__PURE__ */ a.jsx("path", { d: `M${r - o * 0.3},${s - 6} C${r - o * 0.2},${s - i * 0.2} ${c - o * 0.3},${s - i * 0.32} ${c - o * 0.15},${u + 6}`, stroke: t.barkLight, strokeWidth: o * 0.4, fill: "none" }),
    /* @__PURE__ */ a.jsx("ellipse", { cx: r - o * 0.4, cy: s - o * 0.9, rx: o * 1.6, ry: o * 0.6, fill: t.moss }),
    w.map((m, x) => /* @__PURE__ */ a.jsx("ellipse", { cx: m.x + 2, cy: m.y + m.r * 0.3, rx: m.r, ry: m.r * 0.8, fill: t.leafUnder }, `u${x}`)),
    w.map((m, x) => /* @__PURE__ */ a.jsx("ellipse", { cx: m.x, cy: m.y, rx: m.r, ry: m.r * 0.78, fill: x % 3 ? t.leaf : t.leafMid }, `m${x}`)),
    w.map((m, x) => /* @__PURE__ */ a.jsx("ellipse", { cx: m.x - m.r * 0.25, cy: m.y - m.r * 0.3, rx: m.r * 0.55, ry: m.r * 0.38, fill: t.leafLight }, `t${x}`)),
    w.map((m, x) => /* @__PURE__ */ a.jsx("circle", { cx: m.x - m.r * 0.35, cy: m.y - m.r * 0.45, r: m.r * 0.12, fill: t.leafDot }, `d${x}`)),
    Hw(n, d, g + p * 0.75, y * 1.3, 6, t)
  ] });
}
function Gw({ o: e, P: t }) {
  const n = lt(e.seed), { x: r, y: s } = re(e.x, e.y), i = e.size, o = i * 0.06, l = `M${r - o},${s} Q${r - o * 2},${s + 2} ${r - o * 2.6},${s + 5} L${r + o * 2.6},${s + 5} Q${r + o * 2},${s + 2} ${r + o},${s} L${r + o * 0.55},${s - i * 0.86} L${r - o * 0.55},${s - i * 0.86} Z`, c = [];
  for (let u = 0; u < 7; u++) {
    const f = u / 6, h = u % 2 ? 1 : -1, d = s - i * (0.38 + f * 0.58), g = i * (0.15 - f * 0.08) * (0.85 + n() * 0.35), y = r + h * g * (0.35 + n() * 0.3);
    c.push(
      /* @__PURE__ */ a.jsxs("g", { children: [
        /* @__PURE__ */ a.jsx("path", { d: `M${y - g},${d} Q${y},${d - g * 0.55} ${y + g},${d} Q${y + g * 0.6},${d + g * 0.45} ${y},${d + g * 0.35} Q${y - g * 0.6},${d + g * 0.45} ${y - g},${d} Z`, fill: t.cedarUnder }),
        /* @__PURE__ */ a.jsx("ellipse", { cx: y, cy: d - g * 0.08, rx: g * 0.92, ry: g * 0.36, fill: t.cedar }),
        /* @__PURE__ */ a.jsx("ellipse", { cx: y - g * 0.25, cy: d - g * 0.18, rx: g * 0.5, ry: g * 0.18, fill: t.cedarLight })
      ] }, u)
    );
  }
  return /* @__PURE__ */ a.jsxs("g", { children: [
    /* @__PURE__ */ a.jsx("ellipse", { cx: r, cy: s + 4, rx: o * 5, ry: o * 1.6, fill: "#000", opacity: 0.2 }),
    /* @__PURE__ */ a.jsx("path", { d: l, fill: t.bark }),
    /* @__PURE__ */ a.jsx("ellipse", { cx: r - o * 0.8, cy: s - 2, rx: o * 2, ry: o * 0.8, fill: t.moss }),
    c
  ] });
}
function Or(e, t, n, r, s, i, o, l) {
  const c = n / 2;
  return /* @__PURE__ */ a.jsxs("g", { children: [
    /* @__PURE__ */ a.jsx("path", { d: `M${e - n},${t - c} L${e},${t} L${e},${t - r} L${e - n},${t - c - r} Z`, fill: i }),
    /* @__PURE__ */ a.jsx("path", { d: `M${e + n},${t - c} L${e},${t} L${e},${t - r} L${e + n},${t - c - r} Z`, fill: o }),
    /* @__PURE__ */ a.jsx("path", { d: `M${e},${t - r} L${e + n},${t - c - r} L${e},${t - n - r} L${e - n},${t - c - r} Z`, fill: s })
  ] }, l);
}
function Zw({ o: e, P: t }) {
  const n = e.size, { x: r, y: s } = re(e.x, e.y), i = t.stone, o = t.stoneDark;
  return /* @__PURE__ */ a.jsxs("g", { children: [
    /* @__PURE__ */ a.jsx("ellipse", { cx: r, cy: s + 2, rx: 16 * n, ry: 6 * n, fill: "#000", opacity: 0.2 }),
    Or(r, s, 13 * n, 6 * n, i, o, t.rockDark),
    /* @__PURE__ */ a.jsx("rect", { x: r - 4 * n, y: s - 30 * n, width: 8 * n, height: 24 * n, fill: o }),
    /* @__PURE__ */ a.jsx("rect", { x: r - 4 * n, y: s - 30 * n, width: 4 * n, height: 24 * n, fill: i }),
    Or(r, s - 30 * n, 10 * n, 3 * n, i, o, t.rockDark),
    /* @__PURE__ */ a.jsx("rect", { x: r - 8 * n, y: s - 46 * n, width: 16 * n, height: 13 * n, fill: o }),
    /* @__PURE__ */ a.jsx("rect", { x: r - 5 * n, y: s - 43 * n, width: 10 * n, height: 8 * n, fill: t.night ? "#ffcf7a" : "#e8e1cc" }),
    t.night && /* @__PURE__ */ a.jsx("circle", { cx: r, cy: s - 39 * n, r: 26 * n, fill: "url(#lantern-glow)" }),
    /* @__PURE__ */ a.jsx("path", { d: `M${r - 17 * n},${s - 46 * n} Q${r},${s - 52 * n} ${r + 17 * n},${s - 46 * n} L${r + 8 * n},${s - 56 * n} L${r - 8 * n},${s - 56 * n} Z`, fill: i }),
    /* @__PURE__ */ a.jsx("ellipse", { cx: r - 2 * n, cy: s - 55 * n, rx: 9 * n, ry: 3 * n, fill: t.moss }),
    /* @__PURE__ */ a.jsx("circle", { cx: r, cy: s - 59 * n, r: 3.5 * n, fill: i })
  ] });
}
function Vw({ o: e, P: t }) {
  const n = e.size, { x: r, y: s } = re(e.x, e.y);
  return /* @__PURE__ */ a.jsxs("g", { children: [
    Or(r, s, 12 * n, 14 * n, t.rock, t.rockDark, t.stoneDark),
    /* @__PURE__ */ a.jsx("ellipse", { cx: r - 3 * n, cy: s - 19 * n, rx: 8 * n, ry: 3 * n, fill: t.moss }),
    /* @__PURE__ */ a.jsx("circle", { cx: r, cy: s - 27 * n, r: 10 * n, fill: t.rock }),
    /* @__PURE__ */ a.jsx("ellipse", { cx: r + 1 * n, cy: s - 34 * n, rx: 7 * n, ry: 3 * n, fill: t.moss }),
    /* @__PURE__ */ a.jsx("path", { d: `M${r - 13 * n},${s - 38 * n} L${r + 13 * n},${s - 38 * n} L${r + 5 * n},${s - 45 * n} L${r - 5 * n},${s - 45 * n} Z`, fill: t.rockDark }),
    /* @__PURE__ */ a.jsx("circle", { cx: r, cy: s - 50 * n, r: 5 * n, fill: t.rock })
  ] });
}
function Qw({ o: e, P: t }) {
  const n = e.size, { x: r, y: s } = re(e.x, e.y);
  return /* @__PURE__ */ a.jsxs("g", { children: [
    /* @__PURE__ */ a.jsx("path", { d: `M${r - 24 * n},${s} Q${r - 26 * n},${s - 18 * n} ${r - 6 * n},${s - 24 * n} Q${r + 16 * n},${s - 26 * n} ${r + 24 * n},${s - 8 * n} Q${r + 22 * n},${s + 3 * n} ${r},${s + 3 * n} Z`, fill: t.rockDark }),
    /* @__PURE__ */ a.jsx("path", { d: `M${r - 22 * n},${s - 8 * n} Q${r - 20 * n},${s - 22 * n} ${r - 4 * n},${s - 24 * n} Q${r + 14 * n},${s - 25 * n} ${r + 20 * n},${s - 12 * n} Q${r},${s - 6 * n} ${r - 22 * n},${s - 8 * n} Z`, fill: t.moss })
  ] });
}
function Yw({ o: e, P: t }) {
  const n = lt(e.seed), r = e.size, { x: s, y: i } = re(e.x, e.y);
  return /* @__PURE__ */ a.jsx("g", { children: Array.from({ length: 6 }, (o, l) => {
    const c = -Math.PI / 2 + (l / 5 - 0.5) * 2.4, u = (13 + n() * 8) * r, f = s + Math.cos(c) * u, h = i + Math.sin(c) * u * 0.8;
    return /* @__PURE__ */ a.jsx("path", { d: `M${s},${i} Q${(s + f) / 2},${h - 6 * r} ${f},${h}`, stroke: l % 2 ? t.fern : t.fernLight, strokeWidth: 4 * r, fill: "none", strokeLinecap: "round" }, l);
  }) });
}
function Jw({ o: e, P: t }) {
  const n = lt(e.seed), r = e.size, { x: s, y: i } = re(e.x, e.y), o = ["#ffffff", "#f6d33c", "#e889b5", "#9b8de0", "#ffffff", "#f2a03d"], l = ["#c9ccd6", "#b9a24a", "#a46a88", "#7468a8", "#c9ccd6", "#b07a3a"], c = t.night ? l : o, u = c[Math.floor(n() * c.length)];
  return /* @__PURE__ */ a.jsx("g", { children: Array.from({ length: 7 + Math.floor(n() * 5) }, (f, h) => {
    const d = s + (n() - 0.5) * 30 * r, g = i + (n() - 0.5) * 12 * r, y = (4 + n() * 5) * r, p = n() < 0.7 ? u : c[Math.floor(n() * c.length)];
    return /* @__PURE__ */ a.jsxs("g", { children: [
      /* @__PURE__ */ a.jsx("line", { x1: d, y1: g, x2: d, y2: g - y, stroke: t.fern, strokeWidth: 1.2 }),
      /* @__PURE__ */ a.jsx("circle", { cx: d, cy: g - y, r: 1.9 * r, fill: p }),
      /* @__PURE__ */ a.jsx("circle", { cx: d, cy: g - y, r: 0.7 * r, fill: t.night ? "#8a7a3a" : "#e3b02a" })
    ] }, h);
  }) });
}
function qw({ o: e, P: t }) {
  const n = e.size, { x: r, y: s } = re(e.x, e.y), i = t.night ? "#8a7440" : "#d8b65e", o = t.night ? "#a08850" : "#e9cd7c", l = t.night ? "#6a5830" : "#b8944a", c = 10 * n, u = 12 * n;
  return /* @__PURE__ */ a.jsxs("g", { children: [
    /* @__PURE__ */ a.jsx("ellipse", { cx: r + u * 0.4, cy: s + 2, rx: c + u * 0.6, ry: c * 0.45, fill: "#000", opacity: 0.18 }),
    /* @__PURE__ */ a.jsx("path", { d: `M${r},${s - 2 * c} L${r + u},${s - 2 * c - u * 0.5} A${c * 0.55},${c} 0 0 1 ${r + u},${s - u * 0.5} L${r},${s} Z`, fill: i }),
    /* @__PURE__ */ a.jsx("path", { d: `M${r + 2},${s - c * 1.4} L${r + u},${s - c * 1.4 - u * 0.5} M${r + 2},${s - c * 0.7} L${r + u},${s - c * 0.7 - u * 0.5}`, stroke: l, strokeWidth: 1 }),
    /* @__PURE__ */ a.jsx("ellipse", { cx: r, cy: s - c, rx: c * 0.55, ry: c, fill: o }),
    /* @__PURE__ */ a.jsx("path", { d: `M${r},${s - c} m-1,0 a1.5,2.5 0 1 1 2,0 a3,5 0 1 1 -4,-1 a4.5,7.5 0 1 1 6,1`, fill: "none", stroke: l, strokeWidth: 0.9 })
  ] });
}
function Xw({ o: e, P: t }) {
  const n = lt(e.seed), r = e.size, { x: s, y: i } = re(e.x, e.y), o = t.night ? "#4a3a2c" : "#8a6a48", l = t.night ? "#3a2d22" : "#6e5238", c = n() < 0.5 ? 1 : -1, u = 3 + Math.floor(n() * 3), f = 13 * r, h = (y) => ({ x: s + (y - u / 2) * f, y: i + (y - u / 2) * f * 0.5 * c }), d = h(0), g = h(u);
  return /* @__PURE__ */ a.jsxs("g", { children: [
    [7, 12].map((y) => /* @__PURE__ */ a.jsx("line", { x1: d.x, y1: d.y - y * r, x2: g.x, y2: g.y - y * r, stroke: o, strokeWidth: 1.8 * r }, y)),
    Array.from({ length: u + 1 }, (y, p) => {
      const w = h(p);
      return /* @__PURE__ */ a.jsx("rect", { x: w.x - 1.2 * r, y: w.y - 15 * r, width: 2.4 * r, height: 15 * r, fill: l }, p);
    })
  ] });
}
function ev({ o: e, P: t }) {
  const n = lt(e.seed), r = e.size, { x: s, y: i } = re(e.x, e.y), o = t.night ? "#b8b8b0" : "#f4f1e6", l = t.night ? "#909088" : "#d9d4c4", c = "#2b2725", u = 2 + Math.floor(n() * 3), f = Array.from({ length: u }, () => ({ dx: (n() - 0.5) * 46 * r, dy: (n() - 0.5) * 18 * r, f: n() < 0.5 ? 1 : -1, down: n() < 0.6 }));
  return f.sort((h, d) => h.dy - d.dy), /* @__PURE__ */ a.jsx("g", { children: f.map((h, d) => {
    const g = s + h.dx, y = i + h.dy, p = h.f;
    return /* @__PURE__ */ a.jsxs("g", { children: [
      /* @__PURE__ */ a.jsx("ellipse", { cx: g, cy: y + 1, rx: 9 * r, ry: 2.5 * r, fill: "#000", opacity: 0.18 }),
      [-4, 3].map((w) => /* @__PURE__ */ a.jsx("rect", { x: g + w * r * p - 0.8, y: y - 4 * r, width: 1.6 * r, height: 4.5 * r, fill: c }, w)),
      /* @__PURE__ */ a.jsx("ellipse", { cx: g, cy: y - 7 * r, rx: 8 * r, ry: 5 * r, fill: l }),
      /* @__PURE__ */ a.jsx("circle", { cx: g - 4 * r, cy: y - 9 * r, r: 3.6 * r, fill: o }),
      /* @__PURE__ */ a.jsx("circle", { cx: g + 1 * r, cy: y - 10.5 * r, r: 3.8 * r, fill: o }),
      /* @__PURE__ */ a.jsx("circle", { cx: g + 4.5 * r, cy: y - 8.5 * r, r: 3.2 * r, fill: o }),
      /* @__PURE__ */ a.jsx(
        "ellipse",
        {
          cx: g + 8.5 * r * p,
          cy: h.down ? y - 3.5 * r : y - 9.5 * r,
          rx: 2.6 * r,
          ry: 3.3 * r,
          transform: `rotate(${(h.down ? 35 : -15) * p} ${g + 8.5 * r * p} ${h.down ? y - 3.5 * r : y - 9.5 * r})`,
          fill: c
        }
      )
    ] }, d);
  }) });
}
function tv({ o: e, P: t }) {
  const { x: n, y: r } = re(e.x, e.y), s = e.size, i = 22, o = t.night ? "#5e2620" : "#a83a2c", l = t.night ? "#4a1d18" : "#862c22", c = t.night ? "#3a3a3e" : "#5d5f66", u = t.night ? "#2c2c30" : "#47494f", f = t.night ? "#b8b8b0" : "#f2efe6", h = 18;
  return /* @__PURE__ */ a.jsxs("g", { children: [
    /* @__PURE__ */ a.jsx("ellipse", { cx: n + 4, cy: r + 3, rx: i * 1.4, ry: i * 0.55, fill: "#000", opacity: 0.2 }),
    /* @__PURE__ */ a.jsx("path", { d: `M${n - i},${r - i / 2} L${n},${r} L${n},${r - s} L${n - i / 2},${r - s - i / 4 - h} L${n - i},${r - i / 2 - s} Z`, fill: o }),
    /* @__PURE__ */ a.jsx("path", { d: `M${n},${r} L${n + i},${r - i / 2} L${n + i},${r - i / 2 - s} L${n},${r - s} Z`, fill: l }),
    /* @__PURE__ */ a.jsx("path", { d: `M${n},${r - s} L${n + i},${r - i / 2 - s} L${n + i / 2},${r - s - i * 0.75 - h} L${n - i / 2},${r - s - i / 4 - h} Z`, fill: c }),
    /* @__PURE__ */ a.jsx("path", { d: `M${n - i / 2},${r - s - i / 4 - h} L${n + i / 2},${r - s - i * 0.75 - h}`, stroke: u, strokeWidth: 2 }),
    /* @__PURE__ */ a.jsx("path", { d: `M${n - i},${r - i / 2 - s} L${n - i / 2},${r - s - i / 4 - h} L${n},${r - s}`, fill: "none", stroke: f, strokeWidth: 1.5 }),
    /* @__PURE__ */ a.jsx("path", { d: `M${n - i * 0.72},${r - i * 0.36} L${n - i * 0.28},${r - i * 0.14} L${n - i * 0.28},${r - i * 0.14 - s * 0.6} L${n - i * 0.72},${r - i * 0.36 - s * 0.6} Z`, fill: l, stroke: f, strokeWidth: 1.2 }),
    /* @__PURE__ */ a.jsx("path", { d: `M${n - i * 0.72},${r - i * 0.36} L${n - i * 0.28},${r - i * 0.14 - s * 0.6} M${n - i * 0.28},${r - i * 0.14} L${n - i * 0.72},${r - i * 0.36 - s * 0.6}`, stroke: f, strokeWidth: 1 }),
    /* @__PURE__ */ a.jsx("rect", { x: n - i / 2 - 2.5, y: r - s - i / 4 - 4, width: 5, height: 5, fill: t.night ? "#ffd88a" : "#3e3430", stroke: f, strokeWidth: 0.8 })
  ] });
}
function nv({ o: e, P: t }) {
  const n = lt(e.seed), { x: r, y: s } = re(e.x, e.y), i = e.size, o = 18 + n() * 8, l = t.building[Math.floor(n() * t.building.length)], c = [];
  for (let u = 10; u < i - 8; u += 11)
    for (let f = 0; f < 3; f++) {
      const h = t.night && n() < 0.45, d = r - o + 4 + f * (o / 3), g = s - o / 2 + f * (o / 3) / 2 - u + 2;
      c.push(/* @__PURE__ */ a.jsx("rect", { x: d, y: g - 5, width: 3.5, height: 5, fill: h ? t.windowLit : t.window }, `l${u}${f}`));
      const y = r + 4 + f * (o / 3), p = s - f * (o / 3) / 2 - u - 2;
      c.push(/* @__PURE__ */ a.jsx("rect", { x: y, y: p - 5, width: 3.5, height: 5, fill: t.night && n() < 0.45 ? t.windowLit : t.window, opacity: 0.85 }, `r${u}${f}`));
    }
  return /* @__PURE__ */ a.jsxs("g", { children: [
    Or(r, s, o, i, l, l, l),
    /* @__PURE__ */ a.jsx("path", { d: `M${r + o},${s - o / 2} L${r},${s} L${r},${s - i} L${r + o},${s - o / 2 - i} Z`, fill: "#000", opacity: 0.18 }),
    /* @__PURE__ */ a.jsx("path", { d: `M${r},${s - i} L${r + o},${s - o / 2 - i} L${r},${s - o - i} L${r - o},${s - o / 2 - i} Z`, fill: "#fff", opacity: 0.15 }),
    c
  ] });
}
function rv({ o: e, P: t }) {
  const { x: n, y: r } = re(e.x, e.y), s = e.size, i = t.night ? "#8d9196" : "#d9dbdc", o = t.night ? "#6d7176" : "#b9bcbf";
  return /* @__PURE__ */ a.jsxs("g", { children: [
    /* @__PURE__ */ a.jsx("ellipse", { cx: n, cy: r + 2, rx: 22, ry: 8, fill: "#000", opacity: 0.2 }),
    /* @__PURE__ */ a.jsx("path", { d: `M${n - 14},${r} L${n - 3},${r - s * 0.68} L${n + 3},${r - s * 0.68} L${n + 14},${r} Z`, fill: i }),
    /* @__PURE__ */ a.jsx("path", { d: `M${n},${r} L${n + 14},${r} L${n + 3},${r - s * 0.68} L${n},${r - s * 0.68} Z`, fill: o }),
    /* @__PURE__ */ a.jsx("ellipse", { cx: n, cy: r - s * 0.66, rx: 15, ry: 6, fill: o }),
    /* @__PURE__ */ a.jsx("rect", { x: n - 14, y: r - s * 0.7, width: 28, height: 9, rx: 4, fill: i }),
    /* @__PURE__ */ a.jsx("rect", { x: n - 14, y: r - s * 0.68, width: 28, height: 2, fill: t.night ? "#ffd88a" : "#5a6a78" }),
    /* @__PURE__ */ a.jsx("rect", { x: n - 2.5, y: r - s * 0.86, width: 5, height: s * 0.16, fill: i }),
    /* @__PURE__ */ a.jsx("rect", { x: n - 5, y: r - s * 0.86, width: 10, height: 5, rx: 2, fill: o }),
    /* @__PURE__ */ a.jsx("line", { x1: n, y1: r - s * 0.86, x2: n, y2: r - s, stroke: o, strokeWidth: 2 }),
    t.night && /* @__PURE__ */ a.jsx("circle", { cx: n, cy: r - s, r: 2.5, fill: "#ff4a3a" })
  ] });
}
function sv({ o: e, P: t }) {
  const n = lt(e.seed), { x: r, y: s } = re(e.x, e.y), i = e.size, o = e.who === "jane", l = o ? 30 : 22, c = o ? t.night ? "#8d8574" : "#e8dcc2" : t.night ? "#5a3428" : "#a5543c", u = o ? "#3f7a5a" : t.night ? "#3a2018" : "#7a3826", f = t.night ? "#ffd88a" : "#5a6a78", h = Math.floor((i - 12) / 12), d = [];
  for (let g = 0; g < h; g++) {
    const y = 10 + g * 12;
    for (let p = 0; p < 3; p++) {
      const w = !t.night || n() < 0.7, m = r - l + 5 + p * (l / 3), x = s - l / 2 + p * (l / 3) / 2 - y;
      d.push(/* @__PURE__ */ a.jsx("rect", { x: m, y: x - 6, width: 4, height: 6, fill: w ? f : t.window }, `l${g}${p}`));
      const k = r + 5 + p * (l / 3), M = s - p * (l / 3) / 2 - y - 3;
      d.push(/* @__PURE__ */ a.jsx("rect", { x: k, y: M - 6, width: 4, height: 6, fill: !t.night || n() < 0.7 ? f : t.window, opacity: 0.9 }, `r${g}${p}`)), o || d.push(/* @__PURE__ */ a.jsx("line", { x1: k - 1, y1: M + 1, x2: k + 5, y2: M - 2, stroke: u, strokeWidth: 1.5 }, `b${g}${p}`));
    }
  }
  return /* @__PURE__ */ a.jsxs("g", { children: [
    /* @__PURE__ */ a.jsx("ellipse", { cx: r + 4, cy: s + 3, rx: l * 1.3, ry: l * 0.5, fill: "#000", opacity: 0.2 }),
    Or(r, s, l, i, c, c, c),
    /* @__PURE__ */ a.jsx("path", { d: `M${r + l},${s - l / 2} L${r},${s} L${r},${s - i} L${r + l},${s - l / 2 - i} Z`, fill: "#000", opacity: 0.16 }),
    /* @__PURE__ */ a.jsx("path", { d: `M${r},${s - i} L${r + l},${s - l / 2 - i} L${r},${s - l - i} L${r - l},${s - l / 2 - i} Z`, fill: "#fff", opacity: 0.14 }),
    /* @__PURE__ */ a.jsx("path", { d: `M${r - l},${s - l / 2 - i + 5} L${r},${s - i + 5} L${r + l},${s - l / 2 - i + 5}`, fill: "none", stroke: u, strokeWidth: 3 }),
    d,
    /* @__PURE__ */ a.jsx("rect", { x: r - l / 2 - 3, y: s - l / 4 - 10, width: 6, height: 9, fill: u }),
    o ? (
      // a water tower on the roof
      /* @__PURE__ */ a.jsxs("g", { children: [
        /* @__PURE__ */ a.jsx("line", { x1: r - 4, y1: s - l / 2 - i, x2: r - 4, y2: s - l / 2 - i - 12, stroke: "#4a3a2a", strokeWidth: 1.5 }),
        /* @__PURE__ */ a.jsx("line", { x1: r + 4, y1: s - l / 2 - i, x2: r + 4, y2: s - l / 2 - i - 12, stroke: "#4a3a2a", strokeWidth: 1.5 }),
        /* @__PURE__ */ a.jsx("rect", { x: r - 6, y: s - l / 2 - i - 24, width: 12, height: 13, rx: 2, fill: "#8a6a44" }),
        /* @__PURE__ */ a.jsx("path", { d: `M${r - 7},${s - l / 2 - i - 24} L${r},${s - l / 2 - i - 30} L${r + 7},${s - l / 2 - i - 24} Z`, fill: "#5a4a36" })
      ] })
    ) : (
      // a rooftop garden: a few small green clumps
      /* @__PURE__ */ a.jsxs("g", { children: [
        /* @__PURE__ */ a.jsx("ellipse", { cx: r - 6, cy: s - l / 2 - i - 2, rx: 6, ry: 3, fill: t.leafLight }),
        /* @__PURE__ */ a.jsx("ellipse", { cx: r + 5, cy: s - l / 2 - i + 1, rx: 5, ry: 2.5, fill: t.leaf }),
        /* @__PURE__ */ a.jsx("ellipse", { cx: r, cy: s - l - i + 3, rx: 4, ry: 2, fill: t.leafMid })
      ] })
    )
  ] });
}
function iv({ x: e, y: t, P: n }) {
  const r = n.night ? "#6a4a3a" : "#a8705a", s = n.night ? "#553a2e" : "#8a5a48", i = n.night ? "#3a3a3e" : "#5d5f66", o = n.night ? "#ffcf7a" : "#3e4652";
  return /* @__PURE__ */ a.jsxs("g", { children: [
    /* @__PURE__ */ a.jsx("ellipse", { cx: e + 4, cy: t + 3, rx: 44, ry: 14, fill: "#000", opacity: 0.2 }),
    Or(e + 8, t, 26, 26, r, r, s),
    /* @__PURE__ */ a.jsx("path", { d: `M${e + 8 - 26},${t - 13 - 26} L${e + 8},${t - 26} L${e + 8},${t - 26 - 16} L${e + 8 - 26},${t - 13 - 26 - 16} Z`, fill: i }),
    /* @__PURE__ */ a.jsx("path", { d: `M${e + 8},${t - 26} L${e + 8 + 26},${t - 13 - 26} L${e + 8 + 26},${t - 13 - 26 - 16} L${e + 8},${t - 26 - 16} Z`, fill: s, opacity: 0.9 }),
    Array.from({ length: 3 }, (l, c) => /* @__PURE__ */ a.jsx("path", { d: `M${e - 12 + c * 7},${t - 8 + c * 3.5} l0,-9 a2,2 0 0 1 4,0 l0,9 Z`, fill: o }, c)),
    Or(e - 18, t - 2, 10, 64, r, r, s),
    /* @__PURE__ */ a.jsx("path", { d: `M${e - 28},${t - 2 - 5 - 64} L${e - 18},${t - 2 - 64 - 26} L${e - 8},${t - 2 - 5 - 64} L${e - 18},${t - 2 - 64} Z`, fill: i }),
    /* @__PURE__ */ a.jsx("path", { d: `M${e - 20.5},${t - 2 - 40} l0,-10 a2.5,2.5 0 0 1 5,0 l0,10 Z`, fill: o })
  ] });
}
function av({ x: e, y: t, P: n }) {
  const r = n.night ? "#7d8288" : "#cfd3d6", s = n.night ? "#62676d" : "#aeb3b7", i = n.night ? "#b8bec4" : "#f2f3f4", o = 58, l = 26, c = 18;
  return /* @__PURE__ */ a.jsxs("g", { children: [
    /* @__PURE__ */ a.jsx("ellipse", { cx: e + 4, cy: t + 4, rx: o + 6, ry: l + 4, fill: "#000", opacity: 0.2 }),
    /* @__PURE__ */ a.jsx("path", { d: `M${e - o},${t} A${o},${l} 0 0 0 ${e + o},${t} L${e + o},${t - c} A${o},${l} 0 0 1 ${e - o},${t - c} Z`, fill: r }),
    /* @__PURE__ */ a.jsx("path", { d: `M${e},${t + l} A${o},${l} 0 0 0 ${e + o},${t} L${e + o},${t - c} A${o},${l} 0 0 1 ${e},${t - c + l} Z`, fill: s }),
    Array.from({ length: 10 }, (u, f) => {
      const h = Math.PI * (0.06 + f / 9 * 0.88), d = e - Math.cos(h) * o, g = t + Math.sin(h) * l;
      return /* @__PURE__ */ a.jsx("rect", { x: d - 2, y: g - c + 4, width: 4, height: 6, fill: n.night ? "#ffd88a" : "#7c8790", opacity: 0.8 }, f);
    }),
    /* @__PURE__ */ a.jsx("path", { d: `M${e - o},${t - c} A${o},${l * 1.9} 0 0 1 ${e + o},${t - c} A${o},${l} 0 0 1 ${e - o},${t - c} Z`, fill: i }),
    [-0.55, -0.15, 0.25, 0.6].map((u, f) => /* @__PURE__ */ a.jsx(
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
function ov({ o: e, P: t }) {
  const { x: n, y: r } = re(e.x, e.y);
  return e.which === "dome" ? /* @__PURE__ */ a.jsx(av, { x: n, y: r, P: t }) : /* @__PURE__ */ a.jsx(iv, { x: n, y: r, P: t });
}
function V1({ o: e, P: t }) {
  switch (e.kind) {
    case "broad":
      return /* @__PURE__ */ a.jsx(Uw, { o: e, P: t });
    case "cedar":
      return /* @__PURE__ */ a.jsx(Gw, { o: e, P: t });
    case "lantern":
      return /* @__PURE__ */ a.jsx(Zw, { o: e, P: t });
    case "stack":
      return /* @__PURE__ */ a.jsx(Vw, { o: e, P: t });
    case "boulder":
      return /* @__PURE__ */ a.jsx(Qw, { o: e, P: t });
    case "fern":
      return /* @__PURE__ */ a.jsx(Yw, { o: e, P: t });
    case "building":
      return /* @__PURE__ */ a.jsx(nv, { o: e, P: t });
    case "tower":
      return /* @__PURE__ */ a.jsx(rv, { o: e, P: t });
    case "home":
      return /* @__PURE__ */ a.jsx(sv, { o: e, P: t });
    case "landmark":
      return /* @__PURE__ */ a.jsx(ov, { o: e, P: t });
    case "flowers":
      return /* @__PURE__ */ a.jsx(Jw, { o: e, P: t });
    case "hay":
      return /* @__PURE__ */ a.jsx(qw, { o: e, P: t });
    case "fence":
      return /* @__PURE__ */ a.jsx(Xw, { o: e, P: t });
    case "flock":
      return /* @__PURE__ */ a.jsx(ev, { o: e, P: t });
    case "barn":
      return /* @__PURE__ */ a.jsx(tv, { o: e, P: t });
  }
}
function lv({ world: e, P: t }) {
  return /* @__PURE__ */ a.jsxs("svg", { xmlns: Z1, viewBox: `0 0 ${In} ${Pr}`, preserveAspectRatio: "none", children: [
    /* @__PURE__ */ a.jsx("defs", { children: /* @__PURE__ */ a.jsxs("radialGradient", { id: "lantern-glow", children: [
      /* @__PURE__ */ a.jsx("stop", { offset: "0", stopColor: "#ffcf7a", stopOpacity: 0.45 }),
      /* @__PURE__ */ a.jsx("stop", { offset: "1", stopColor: "#ffcf7a", stopOpacity: 0 })
    ] }) }),
    /* @__PURE__ */ a.jsx(Bw, { world: e, P: t }),
    /* @__PURE__ */ a.jsx(Ww, { world: e, P: t }),
    /* @__PURE__ */ a.jsx(Kw, { world: e, P: t }),
    e.things.filter((n) => n.kind !== "home" && n.kind !== "landmark").map((n, r) => /* @__PURE__ */ a.jsx(V1, { o: n, P: t }, r))
  ] });
}
function cv({ world: e, P: t }) {
  return /* @__PURE__ */ a.jsx("svg", { xmlns: Z1, viewBox: `0 0 ${In} ${Pr}`, preserveAspectRatio: "none", children: e.things.filter((n) => n.kind === "home" || n.kind === "landmark").map((n, r) => /* @__PURE__ */ a.jsx(V1, { o: n, P: t }, r)) });
}
const uv = 34, dv = 0.16;
function Xh({
  perches: e,
  species: t
}) {
  const n = R.useRef(null);
  return R.useEffect(() => {
    const r = n.current;
    if (!r || e.length < 2) return;
    const s = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let i = e[Math.floor(Math.random() * e.length)], o = i, l = i, c = "sit", u = performance.now(), f = 3e3 + Math.random() * 5e3, h = 1, d = u + 800 + Math.random() * 1500, g = 0, y = 0;
    const p = (x, k) => {
      r.style.left = `${x / In * 100}%`, r.style.top = `${k / Pr * 100}%`, r.dataset.mode = c, r.style.setProperty("--face", String(h));
    }, w = () => {
      const x = e.filter(
        (M) => M !== i && Math.hypot(M.x - i.x, M.y - i.y) < 900
      ), k = x.length ? x : e.filter((M) => M !== i);
      return k[Math.floor(Math.random() * k.length)];
    }, m = (x) => {
      if (c === "sit") {
        let k = 0;
        x > d && (g = x, d = x + 900 + Math.random() * 2200, Math.random() < 0.5 && (h = -h));
        const M = (x - g) / 220;
        M < 1 && (k = Math.sin(M * Math.PI) * 4), p(i.x, i.y - k), x - u > f && !s && (o = i, l = w(), h = l.x >= o.x ? 1 : -1, c = "fly", u = x, f = Math.max(900, Math.hypot(l.x - o.x, l.y - o.y) / dv));
      } else {
        const k = Math.min(1, (x - u) / f), M = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2, S = Math.hypot(l.x - o.x, l.y - o.y), L = Math.sin(M * Math.PI) * Math.min(120, 30 + S * 0.25), z = Math.sin(x / 70) * 1.5;
        p(
          o.x + (l.x - o.x) * M,
          o.y + (l.y - o.y) * M - L + z
        ), k >= 1 && (i = l, c = "sit", u = x, f = 4e3 + Math.random() * 9e3, d = x + 600 + Math.random() * 1200);
      }
      y = requestAnimationFrame(m);
    };
    return y = requestAnimationFrame(m), () => cancelAnimationFrame(y);
  }, [e]), /* @__PURE__ */ a.jsx(
    "div",
    {
      ref: n,
      className: "dio-jay",
      style: { width: `${uv / In * 100}%` },
      "aria-hidden": "true",
      children: t === "cardinal" ? /* @__PURE__ */ a.jsx(fv, {}) : /* @__PURE__ */ a.jsx(hv, {})
    }
  );
}
function fv() {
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
function hv() {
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
const ya = 0.55 / 1e3, Yl = 0.36, ep = 0.04, pv = 0.17, xa = 11, tp = 0.9, iu = (e, t, n) => Math.min(t, n) >= e.from && Math.max(t, n) <= e.to;
function np(e, t) {
  const { pts: n, cum: r } = e, s = r[r.length - 1] || 1, i = (t % s + s) % s;
  let o = 0, l = r.length - 1;
  for (; l - o > 1; ) {
    const d = o + l >> 1;
    r[d] <= i ? o = d : l = d;
  }
  const c = n[o], u = n[(o + 1) % n.length], f = r[o + 1] - r[o] || 1, h = (i - r[o]) / f;
  return { x: c.x + (u.x - c.x) * h, y: c.y + (u.y - c.y) * h, hx: (u.x - c.x) / f, hy: (u.y - c.y) / f, d: h < 0.5 ? c.d : u.d, dir: h < 0.5 ? c.dir : u.dir };
}
function mv(e, t) {
  const n = e.cum.length, r = t.filter((l) => l.kind === "closed");
  let s = [0, n - 1], i = -1, o = 0;
  for (let l = 1; l <= n; l++)
    (l === n || r.some((u) => iu(u, l - 1, l))) && (l - 1 - o > i && (i = l - 1 - o, s = [o, l - 1]), o = l);
  return s;
}
function gv({ tracks: e, px: t, view: n }) {
  const r = R.useRef(null), s = R.useRef(n);
  return s.current = n, R.useEffect(() => {
    var M;
    const i = r.current, o = i == null ? void 0 : i.getContext("2d");
    if (!i || !o) return;
    i.width = t.w, i.height = t.h;
    const l = t.w / In, c = ((M = window.matchMedia) == null ? void 0 : M.call(window, "(prefers-reduced-motion: reduce)").matches) ?? !1;
    let u = 1234567;
    const f = () => (u = u * 1103515245 + 12345 & 2147483647, u / 2147483647), h = e.map((S) => {
      const L = S.line.id === "5" || S.line.id === "6" ? 3 : 6, z = S.line.trains, N = S.cum[S.cum.length - 1], Q = Array.from({ length: z }, (ae, q) => ({
        track: S,
        cars: L,
        s: q * 2 * N / z,
        v: ya,
        stopAt: null,
        waitUntil: 0,
        lastStation: -1
      })), K = [0, S.cum.length - 1], O = Qh(S, K), se = O.cum[O.cum.length - 1];
      return Q.forEach((ae, q) => ae.s = q * se / z), { track: S, sims: Q, range: K, path: O };
    }), d = (S, L, z = 0) => {
      const N = U1(S, L), Q = mi(N.u, N.v);
      return { x: Math.round(Q.x * l), y: Math.round((Q.y - z) * l) };
    }, g = (S, L) => {
      o.fillStyle = L, o.beginPath(), o.moveTo(S[0].x, S[0].y);
      for (let z = 1; z < S.length; z++) o.lineTo(S[z].x, S[z].y);
      o.closePath(), o.fill();
    }, y = (S, L, z) => ({ x: S.x + (L.x - S.x) * z, y: S.y + (L.y - S.y) * z }), p = (S, L, z, N, Q, K, O) => g([y(S, z, Q), y(L, N, Q), y(L, N, K), y(S, z, K)], O), w = (S, L, z, N) => {
      const { hx: Q, hy: K } = L, O = -K, se = Q, ae = Yl / 2, q = pv / 2, C = (E, H, G = 0) => d(L.x + Q * E + O * H, L.y + K * E + se * H, G), F = [C(-ae, -q), C(ae, -q), C(ae, q), C(-ae, q)], P = [C(-ae, -q, xa), C(ae, -q, xa), C(ae, q, xa), C(-ae, q, xa)], $ = (F[0].y + F[2].y) / 2, A = S.line.id === "5" || S.line.id === "6";
      g(F.map((E) => ({ x: E.x + 1, y: E.y + 1 })), "rgba(0,0,0,0.3)");
      for (let E = 0; E < 4; E++) {
        const H = F[E], G = F[(E + 1) % 4];
        if ((H.y + G.y) / 2 < $) continue;
        const J = P[E], X = P[(E + 1) % 4];
        if (E % 2 === 0) {
          g([H, G, X, J], A ? "#eef0f1" : "#b9bec4"), A ? p(H, G, J, X, 0.2, 0.34, S.line.colour) : p(H, G, J, X, 0.28, 0.38, "#da251d"), p(H, G, J, X, 0.48, 0.82, "#262b31");
          for (let ie = 0; ie < 3; ie++) {
            const fe = 0.12 + ie * 0.28;
            p(y(H, G, fe), y(H, G, fe + 0.16), y(J, X, fe), y(J, X, fe + 0.16), 0.53, 0.77, "#e9f0f4");
          }
        } else {
          g([H, G, X, J], A ? "#d5d8da" : "#9aa0a7");
          const ie = E === 1;
          if (ie && z || !ie && N) {
            p(H, G, J, X, 0.15, 0.88, "#1d2126");
            const fe = y(y(H, G, 0.25), y(J, X, 0.25), 0.28), we = y(y(H, G, 0.75), y(J, X, 0.75), 0.28);
            if (o.fillStyle = ie ? "#fff2b0" : "#ff4030", o.fillRect(fe.x - 1, fe.y - 1, 2, 2), o.fillRect(we.x - 1, we.y - 1, 2, 2), ie) {
              const be = y(y(H, G, 0.5), y(J, X, 0.5), 0.72);
              o.fillStyle = S.line.colour, o.fillRect(be.x - 2, be.y - 1, 4, 3);
            }
          }
        }
      }
      g(P, A ? "#f4f5f6" : "#d6dade");
    };
    let m = 0, x = performance.now();
    const k = (S) => {
      var Q;
      m = requestAnimationFrame(k);
      const L = Math.min(100, S - x);
      if (L < 1e3 / 30) return;
      x = S;
      const z = s.current;
      o.clearRect(0, 0, i.width, i.height);
      const N = [];
      for (const K of h) {
        const { track: O } = K, se = (z == null ? void 0 : z.stretches.filter(($) => $.line === O.line.id)) ?? [], ae = O.cum.length;
        if (se.some(($) => $.kind === "closed" && $.from === 0 && $.to === ae - 1)) continue;
        const q = mv(O, se);
        if (q[0] !== K.range[0] || q[1] !== K.range[1]) {
          const $ = K.path.cum[K.path.cum.length - 1] || 1;
          K.path = Qh(O, q);
          const A = K.path.cum[K.path.cum.length - 1] || 1;
          for (const E of K.sims)
            E.s = E.s / $ * A, E.stopAt = null;
          K.range = q;
        }
        const C = K.path, F = C.cum[C.cum.length - 1] || 1, P = (((Q = K.sims[0]) == null ? void 0 : Q.cars) ?? 1) * (Yl + ep);
        if (!c) {
          const $ = [...K.sims].sort((A, E) => A.s - E.s);
          $.forEach((A, E) => {
            const H = $[(E + 1) % $.length], G = $.length > 1 ? ((H.s - A.s) % F + F) % F : 1 / 0, J = np(C, A.s), X = J.d;
            let ie = 0;
            for (; ie < ae - 2 && O.cum[ie + 1] < X; ) ie++;
            const fe = se.some((I) => (I.kind === "slow" || I.kind === "delay") && iu(I, ie, ie + 1)), we = se.some((I) => I.kind === "delay" && iu(I, ie, ie + 1)), be = J.dir === 0 ? 0 : Math.min(X - O.cum[q[0]], O.cum[q[1]] - X);
            let Ae = ya * (fe ? 0.45 : 1) * (be < 0.6 ? 0.55 + be * 0.75 : 1);
            const b = O.cum.findIndex((I) => Math.abs(I - X) < 0.05);
            if (b >= 0 && b !== A.lastStation && J.dir !== 0 && (A.lastStation = b, A.stopAt === null && f() < (we ? 0.3 : 0.07))) {
              const I = b + J.dir;
              if (I >= q[0] && I <= q[1]) {
                const U = Math.abs(O.cum[I] - O.cum[b]);
                A.stopAt = A.s + U;
              }
            }
            if (S < A.waitUntil) Ae = 0;
            else if (A.stopAt !== null) {
              const I = A.stopAt - A.s;
              I <= 0.01 ? (A.waitUntil = S + 1800 + f() * 2200, A.stopAt = null, Ae = 0) : Ae = Math.min(Ae, ya * Math.max(0.08, I / 1.2));
            }
            const _ = G - P - tp;
            _ < 0.8 && (Ae = Math.min(Ae, ya * Math.max(0, _ / 0.8))), A.v += (Ae - A.v) * Math.min(1, L / 350);
            const j = Math.max(0, Math.min(A.v * L, Math.max(0, G - P - tp * 0.5)));
            A.s = (A.s + j) % F, A.stopAt !== null && A.stopAt >= F && (A.stopAt -= F);
          });
        }
        for (const $ of K.sims)
          for (let A = 0; A < $.cars; A++) {
            const E = np(C, $.s - A * (Yl + ep)), H = d(E.x, E.y).y;
            N.push({ y: H, draw: () => w(O, E, A === 0, A === $.cars - 1) });
          }
      }
      N.sort((K, O) => K.y - O.y).forEach((K) => K.draw());
    };
    return m = requestAnimationFrame(k), () => cancelAnimationFrame(m);
  }, [e, t.w, t.h]), /* @__PURE__ */ a.jsx("canvas", { ref: r, className: "dio-trains", "aria-hidden": !0, style: { aspectRatio: `${In} / ${Pr}` } });
}
const Q1 = 6e4, Pn = 0.72, rp = 2.2, Jl = 0.3, ql = 1.8, sp = { x: 0.2, y: 3 }, Y1 = {
  normal: "Running normally",
  slow: "Slow zones",
  delay: "Delays",
  part: "Part closed",
  closed: "No service"
}, ip = {
  closed: "No service",
  delay: "Delays",
  slow: "Slow zone",
  notice: "Planned or reduced service",
  clear: "All clear"
}, Za = (e) => e ? new Intl.DateTimeFormat("en-CA", { hour: "numeric", minute: "2-digit", timeZone: "America/Toronto" }).format(new Date(e)).replace(/\./g, "") : "", ap = (e) => e ? new Intl.DateTimeFormat("en-CA", { weekday: "short", month: "short", day: "numeric", timeZone: "America/Toronto" }).format(
  new Date(e)
) : "", Gr = (e, t) => ({ left: `${e / In * 100}%`, top: `${t / Pr * 100}%` });
function yv({ dark: e }) {
  return W1() ? /* @__PURE__ */ a.jsx(xv, {}) : /* @__PURE__ */ a.jsx(kv, { dark: e });
}
function xv() {
  const [e, t] = R.useState(null), [n, r] = R.useState(Date.now());
  R.useEffect(() => {
    let i = new AbortController();
    const o = () => {
      i.abort(), i = new AbortController(), H0(i.signal).then((c) => {
        t(c), r(Date.now());
      }).catch(() => {
      });
    };
    o();
    const l = window.setInterval(o, Q1);
    return () => {
      i.abort(), window.clearInterval(l);
    };
  }, []);
  const s = R.useMemo(() => e ? U0(e, n) : null, [e, n]);
  return /* @__PURE__ */ a.jsxs("section", { className: "model dio dio-lines", "aria-labelledby": "dio-title", children: [
    /* @__PURE__ */ a.jsxs("div", { className: "news-head", children: [
      /* @__PURE__ */ a.jsx("h2", { id: "dio-title", children: "The TTC" }),
      /* @__PURE__ */ a.jsxs("span", { className: "model-sub", children: [
        "How each line is running",
        (e == null ? void 0 : e.fetchedAt) && /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
          " · as of ",
          Za(e.fetchedAt)
        ] })
      ] })
    ] }),
    /* @__PURE__ */ a.jsx("div", { className: "model-lines", role: "list", "aria-label": "Lines", children: kn.map((i) => /* @__PURE__ */ a.jsxs("div", { className: "model-line", role: "listitem", children: [
      /* @__PURE__ */ a.jsx("span", { className: "model-bullet", style: { background: i.colour, color: i.ink }, children: i.id }),
      /* @__PURE__ */ a.jsx("span", { className: "model-line-name", children: i.name }),
      s && s.soon[i.id] && (s.state[i.id] === "normal" || s.state[i.id] === "slow") ? /* @__PURE__ */ a.jsx("span", { className: "model-state soon", children: s.soon[i.id] }) : /* @__PURE__ */ a.jsx("span", { className: `model-state ${(s == null ? void 0 : s.state[i.id]) ?? "normal"}`, children: s ? Y1[s.state[i.id]] : "…" })
    ] }, i.id)) }),
    /* @__PURE__ */ a.jsxs("p", { className: "news-note", children: [
      "The details are under “TTC now”.",
      " ",
      /* @__PURE__ */ a.jsx("a", { href: "https://www.ttc.ca/service-alerts", target: "_blank", rel: "noopener noreferrer", children: "All TTC alerts" })
    ] })
  ] });
}
function kv({ dark: e }) {
  const t = R.useMemo(() => Dw(), []), [n, r] = R.useState(""), [s, i] = R.useState(""), [o, l] = R.useState(null), [c, u] = R.useState(!1), [f, h] = R.useState(Date.now()), [d, g] = R.useState(null), [y, p] = R.useState(!1), [w, m] = R.useState(null), [x, k] = R.useState(() => {
    try {
      const b = localStorage.getItem("season-ttc-legend");
      return b ? b !== "closed" : window.innerWidth > 640;
    } catch {
      return window.innerWidth > 640;
    }
  }), M = () => k((b) => {
    try {
      localStorage.setItem("season-ttc-legend", b ? "closed" : "open");
    } catch {
    }
    return !b;
  }), S = R.useRef(null), L = R.useRef(null), z = R.useRef(null), N = In * Pn, Q = Pr * Pn, K = { w: Math.round(N / rp), h: Math.round(Q / rp) };
  R.useEffect(() => {
    let b = !0;
    return r(""), cs(/* @__PURE__ */ a.jsx(lv, { world: t, P: e ? Jh : Yh }), { width: K.w, height: K.h, alpha: "binary" }).then(
      (_) => b && r(_)
    ), cs(/* @__PURE__ */ a.jsx(cv, { world: t, P: e ? Jh : Yh }), { width: K.w, height: K.h, alpha: "binary" }).then(
      (_) => b && i(_)
    ), () => {
      b = !1;
    };
  }, [t, e, K.w, K.h]), R.useEffect(() => {
    let b = new AbortController();
    const _ = () => {
      b.abort(), b = new AbortController(), H0(b.signal).then((I) => {
        l(I), u(!1), h(Date.now());
      }).catch((I) => (I == null ? void 0 : I.name) !== "AbortError" && u(!0));
    };
    _();
    const j = window.setInterval(_, Q1);
    return () => {
      b.abort(), window.clearInterval(j);
    };
  }, []);
  const O = R.useMemo(() => o ? U0(o, f) : null, [o, f]), se = R.useCallback(
    (b) => {
      const _ = S.current;
      if (!_) return b;
      const j = _.clientWidth, I = _.clientHeight, U = Math.max(Jl, Math.min(ql, b.z)), Z = N * U, te = Q * U, pe = Math.max(j / 3 - Z, Math.min(j * 2 / 3, b.tx)), tt = Math.max(I / 3 - te, Math.min(I * 2 / 3, b.ty));
      return { tx: pe, ty: tt, z: U };
    },
    [N, Q]
  ), ae = R.useCallback(
    (b, _, j, I = !0) => {
      const U = S.current;
      U && (p(I), g(se({ tx: U.clientWidth / 2 - b * Pn * j, ty: U.clientHeight / 2 - _ * Pn * j, z: j })));
    },
    [se]
  ), q = R.useCallback(() => {
    const b = S.current;
    if (!b) return;
    const _ = re(sp.x, sp.y);
    ae(_.x, _.y, Math.max(Jl, Math.min(1.1, b.clientWidth / (N * 0.42))), d !== null);
  }, [ae, N, d]);
  R.useEffect(() => {
    d || q();
  }, [d, q]);
  const C = (b, _, j) => {
    const I = S.current;
    if (!I || !d) return;
    const U = _ ?? I.clientWidth / 2, Z = j ?? I.clientHeight / 2, te = Math.max(Jl, Math.min(ql, d.z * b)), pe = te / d.z;
    p(_ === void 0), g(se({ z: te, tx: U - (U - d.tx) * pe, ty: Z - (Z - d.ty) * pe }));
  }, F = (b) => {
    const _ = S.current, j = t.tracks.find((De) => De.line.id === b);
    if (!_ || !j) return;
    const I = j.pts.map((De) => re(De.x, De.y)), U = Math.min(...I.map((De) => De.x)), Z = Math.max(...I.map((De) => De.x)), te = Math.min(...I.map((De) => De.y)), pe = Math.max(...I.map((De) => De.y)), tt = Math.min(ql, _.clientWidth * 0.85 / ((Z - U + 120) * Pn), _.clientHeight * 0.8 / ((pe - te + 160) * Pn));
    ae((U + Z) / 2, (te + pe) / 2 - 20, tt), m(null);
  }, P = (b) => {
    !d || b.target.closest("button, a, .dio-pop, .dio-legend") || (z.current = { x: b.clientX, y: b.clientY, tx: d.tx, ty: d.ty, moved: !1 }, b.currentTarget.setPointerCapture(b.pointerId), p(!1));
  }, $ = (b) => {
    const _ = z.current;
    if (!_ || !d) return;
    const j = b.clientX - _.x, I = b.clientY - _.y;
    Math.abs(j) + Math.abs(I) > 3 && (_.moved = !0), g(se({ z: d.z, tx: _.tx + j, ty: _.ty + I }));
  }, A = () => {
    z.current && !z.current.moved && m(null), z.current = null;
  };
  R.useEffect(() => {
    const b = S.current;
    if (!b) return;
    const _ = (j) => {
      if (!j.ctrlKey) return;
      j.preventDefault();
      const I = b.getBoundingClientRect();
      C(Math.exp(-j.deltaY * 25e-4), j.clientX - I.left, j.clientY - I.top);
    };
    return b.addEventListener("wheel", _, { passive: !1 }), () => b.removeEventListener("wheel", _);
  }), R.useEffect(() => {
    if (!w) return;
    const b = (_) => _.key === "Escape" && m(null);
    return window.addEventListener("keydown", b), () => window.removeEventListener("keydown", b);
  }, [w]);
  const E = (b) => t.tracks.find((_) => _.line.id === b), H = (b) => E(b.line).pts.slice(b.from, b.to + 1).map((_) => re(_.x, _.y)).map((_) => `${_.x.toFixed(1)},${_.y.toFixed(1)}`).join(" "), G = (b) => {
    const _ = E(b.line).pts;
    if (b.from === b.to) return re(_[b.from].x, _[b.from].y);
    const j = Math.floor((b.from + b.to) / 2), I = _[j], U = _[Math.min(b.to, j + 1)];
    return re((I.x + U.x) / 2, (I.y + U.y) / 2);
  }, J = (b) => kn.find((_) => _.id === b), X = (b, _) => {
    var U;
    b.stopPropagation();
    const j = (U = L.current) == null ? void 0 : U.getBoundingClientRect(), I = b.currentTarget.getBoundingClientRect();
    j && m({ ..._, x: I.left + I.width / 2 - j.left, y: I.top - j.top });
  }, ie = (O == null ? void 0 : O.stretches.filter((b) => b.kind !== "slow")) ?? [], fe = ((O == null ? void 0 : O.stretches) ?? []).filter((b) => b.kind === "closed").flatMap((b) => {
    const _ = E(b.line).pts;
    return (b.from === b.to ? [[b.from, b.from]] : [
      [b.from, b.from + 1],
      [b.to, b.to - 1]
    ]).map(([I, U]) => {
      const Z = _[I], te = _[U];
      return { st: b, ...re(Z.x + (te.x - Z.x) * 0.3, Z.y + (te.y - Z.y) * 0.3) };
    });
  }), we = (O == null ? void 0 : O.stretches.filter((b) => b.kind === "slow")) ?? [], be = [
    ...we.reduce((b, _) => {
      const j = `${_.line}:${_.from}-${_.to}`;
      return b.set(j, [...b.get(j) ?? [], _]), b;
    }, /* @__PURE__ */ new Map()).values()
  ], Ae = (d == null ? void 0 : d.z) ?? 1;
  return /* @__PURE__ */ a.jsxs("section", { className: "model dio", ref: L, "aria-labelledby": "dio-title", children: [
    /* @__PURE__ */ a.jsxs("div", { className: "news-head", children: [
      /* @__PURE__ */ a.jsx("h2", { id: "dio-title", children: "The TTC" }),
      /* @__PURE__ */ a.jsxs("span", { className: "model-sub", children: [
        "Every subway and LRT stop, live",
        (o == null ? void 0 : o.fetchedAt) && /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
          " · as of ",
          Za(o.fetchedAt)
        ] })
      ] })
    ] }),
    /* @__PURE__ */ a.jsx("div", { className: "model-lines", role: "group", "aria-label": "Lines", children: kn.map((b) => /* @__PURE__ */ a.jsxs("button", { className: "model-line", onClick: () => F(b.id), title: `Go to Line ${b.id} ${b.name}`, children: [
      /* @__PURE__ */ a.jsx("span", { className: "model-bullet", style: { background: b.colour, color: b.ink }, children: b.id }),
      /* @__PURE__ */ a.jsx("span", { className: "model-line-name", children: b.name }),
      O && O.soon[b.id] && (O.state[b.id] === "normal" || O.state[b.id] === "slow") ? /* @__PURE__ */ a.jsx("span", { className: "model-state soon", children: O.soon[b.id] }) : /* @__PURE__ */ a.jsx("span", { className: `model-state ${(O == null ? void 0 : O.state[b.id]) ?? "normal"}`, children: O ? Y1[O.state[b.id]] : "…" })
    ] }, b.id)) }),
    /* @__PURE__ */ a.jsxs(
      "div",
      {
        className: "dio-view",
        ref: S,
        onPointerDown: P,
        onPointerMove: $,
        onPointerUp: A,
        onPointerCancel: A,
        role: "img",
        "aria-label": "A model railway of the TTC subway and LRT lines. Drag to move about; use the buttons to zoom.",
        children: [
          d && /* @__PURE__ */ a.jsxs(
            "div",
            {
              className: `dio-world${y ? " gliding" : ""}`,
              style: {
                width: N,
                height: Q,
                transform: `translate(${d.tx}px, ${d.ty}px) scale(${d.z})`,
                "--inv": 1 / Ae
              },
              children: [
                n && /* @__PURE__ */ a.jsx("img", { className: "dio-art", src: n, alt: "", draggable: !1 }),
                n && /* @__PURE__ */ a.jsx(gv, { tracks: t.tracks, px: K, view: O }),
                n && s && /* @__PURE__ */ a.jsx("img", { className: "dio-art", src: s, alt: "", draggable: !1 }),
                e && n && t.lights.map((b, _) => /* @__PURE__ */ a.jsx("i", { className: "dio-flame", style: { ...Gr(b.x, b.y), animationDelay: `${-_ * 0.37}s` } }, _)),
                /* @__PURE__ */ a.jsxs("svg", { className: "dio-overlay", viewBox: `0 0 ${In} ${Pr}`, preserveAspectRatio: "none", children: [
                  /* @__PURE__ */ a.jsx("defs", { children: /* @__PURE__ */ a.jsxs("pattern", { id: "dio-stripes", width: 10, height: 10, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)", children: [
                    /* @__PURE__ */ a.jsx("rect", { width: 10, height: 10, fill: "#f4f1ea" }),
                    /* @__PURE__ */ a.jsx("rect", { width: 5, height: 10, fill: "#d0281c" })
                  ] }) }),
                  O == null ? void 0 : O.stretches.map((b, _) => /* @__PURE__ */ a.jsx("polyline", { points: H(b), className: `dio-trouble ${b.kind}` }, `t${_}`)),
                  fe.map((b, _) => /* @__PURE__ */ a.jsxs(
                    "g",
                    {
                      className: "dio-barrier",
                      transform: `translate(${b.x.toFixed(1)} ${b.y.toFixed(1)})`,
                      onClick: (j) => X(j, {
                        title: `No service, Line ${b.st.line}`,
                        items: [{ line: J(b.st.line), alert: b.st.alert, text: Dn(b.st.alert) }]
                      }),
                      children: [
                        /* @__PURE__ */ a.jsx("title", { children: Dn(b.st.alert) }),
                        /* @__PURE__ */ a.jsx("ellipse", { cx: 0, cy: 2, rx: 24, ry: 6, fill: "#000", opacity: 0.25 }),
                        /* @__PURE__ */ a.jsx("rect", { x: -17, y: -16, width: 3, height: 18, fill: "#3a3a3a" }),
                        /* @__PURE__ */ a.jsx("rect", { x: 14, y: -16, width: 3, height: 18, fill: "#3a3a3a" }),
                        /* @__PURE__ */ a.jsx("rect", { x: -22, y: -24, width: 44, height: 10, rx: 1.5, fill: "url(#dio-stripes)", stroke: "#5a1410", strokeWidth: 1 })
                      ]
                    },
                    `b${_}`
                  )),
                  we.map((b, _) => /* @__PURE__ */ a.jsx(
                    "polyline",
                    {
                      points: H(b),
                      className: "dio-slow-hit",
                      onClick: (j) => X(j, {
                        title: `Slow zone, Line ${b.line}`,
                        items: [{ line: J(b.line), alert: b.alert, text: Dn(b.alert) }]
                      }),
                      children: /* @__PURE__ */ a.jsx("title", { children: Dn(b.alert) })
                    },
                    `z${_}`
                  ))
                ] }),
                t.stations.map((b) => {
                  const _ = re(b.x, b.y);
                  return /* @__PURE__ */ a.jsx("span", { className: `dio-stn${b.major ? " major" : ""}`, style: Gr(_.x, _.y - 34), children: /* @__PURE__ */ a.jsxs("span", { className: "dio-stn-name", style: { left: b.label.dx * Pn, top: (b.label.dy + 34) * Pn }, children: [
                    b.lines.map((j) => /* @__PURE__ */ a.jsx("i", { className: "dio-dot", style: { background: J(j).colour } }, j)),
                    b.name
                  ] }) }, b.name);
                }),
                n && /* @__PURE__ */ a.jsx(Xh, { perches: t.perches, species: "jay" }),
                n && /* @__PURE__ */ a.jsx(Xh, { perches: t.perches, species: "cardinal" }),
                t.homes.filter((b) => b.label).map((b) => /* @__PURE__ */ a.jsx("span", { className: `dio-home ${b.who}${b.landmark ? " landmark" : ""}`, style: Gr(b.x, b.y), children: /* @__PURE__ */ a.jsx("span", { className: "dio-home-tag", children: b.label }) }, b.who)),
                ie.map((b, _) => {
                  const j = G(b);
                  return /* @__PURE__ */ a.jsx(
                    "button",
                    {
                      className: `dio-lamp ${b.kind}`,
                      style: Gr(j.x, j.y - 46),
                      onClick: (I) => X(I, {
                        title: `${ip[b.kind]}, Line ${b.line}`,
                        items: [{ line: J(b.line), alert: b.alert, text: Dn(b.alert) }]
                      }),
                      "aria-label": `${ip[b.kind]} on Line ${b.line}: ${Dn(b.alert)}`
                    },
                    `l${_}`
                  );
                }),
                be.map((b, _) => {
                  const j = b[0], I = G(j);
                  return /* @__PURE__ */ a.jsx(
                    "button",
                    {
                      className: "dio-slow-sign",
                      style: Gr(I.x, I.y - 30),
                      onClick: (U) => X(U, {
                        title: `Slow zone${b.length > 1 ? "s" : ""}, Line ${j.line}`,
                        items: b.map((Z) => ({ line: J(Z.line), alert: Z.alert, text: Dn(Z.alert) }))
                      }),
                      "aria-label": `Slow zone on Line ${j.line}: ${Dn(j.alert)}`,
                      title: "Slow zone"
                    },
                    `s${_}`
                  );
                }),
                O == null ? void 0 : O.outages.map((b, _) => {
                  const j = t.stations.find((pe) => pe.name === b.station);
                  if (!j) return null;
                  const I = j.bare ? 0 : 0.52 + j.shift, U = (j.major ? 0.3 : 0.15) - j.slide, Z = re(j.x, j.y), te = j.bare ? { x: Z.x + j.label.dx, y: Z.y + j.label.dy + 26 } : re(j.x - j.hy * j.side * I - j.hx * U, j.y + j.hx * j.side * I - j.hy * U);
                  return /* @__PURE__ */ a.jsx(
                    "button",
                    {
                      className: "dio-outage",
                      style: Gr(te.x, te.y - 6),
                      onClick: (pe) => X(pe, {
                        title: `${b.station}: ${b.what.toLowerCase()} out of service`,
                        items: [{ alert: b.alert, text: b.alert.header }]
                      }),
                      "aria-label": `${b.what} out of service at ${b.station}`
                    },
                    `o${_}`
                  );
                })
              ]
            }
          ),
          !n && /* @__PURE__ */ a.jsx("p", { className: "dio-loading", children: "Laying the track…" }),
          /* @__PURE__ */ a.jsxs("div", { className: `dio-legend${x ? " open" : ""}`, children: [
            /* @__PURE__ */ a.jsx("button", { className: "dio-legend-toggle", onClick: M, "aria-expanded": x, children: x ? "Legend ▾" : "Legend ▸" }),
            x && /* @__PURE__ */ a.jsxs("ul", { children: [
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
            /* @__PURE__ */ a.jsx("button", { onClick: () => C(1.35), "aria-label": "Zoom in", title: "Zoom in", children: "+" }),
            /* @__PURE__ */ a.jsx("button", { onClick: () => C(1 / 1.35), "aria-label": "Zoom out", title: "Zoom out", children: "−" }),
            /* @__PURE__ */ a.jsx("button", { onClick: q, "aria-label": "Back to the start", title: "Back to the start", children: "⌂" })
          ] })
        ]
      }
    ),
    w && /* @__PURE__ */ a.jsxs(
      "div",
      {
        className: "model-pop dio-pop",
        style: { left: w.x, top: w.y },
        onClick: (b) => b.stopPropagation(),
        role: "dialog",
        "aria-label": w.title,
        children: [
          /* @__PURE__ */ a.jsx("button", { className: "model-pop-close", onClick: () => m(null), "aria-label": "Close", children: "×" }),
          /* @__PURE__ */ a.jsx("strong", { children: w.title }),
          w.items.map((b, _) => /* @__PURE__ */ a.jsxs("div", { className: "model-pop-item", children: [
            b.line && /* @__PURE__ */ a.jsx("span", { className: "model-bullet small", style: { background: b.line.colour, color: b.line.ink }, children: b.line.id }),
            /* @__PURE__ */ a.jsxs("span", { children: [
              b.text,
              b.alert.direction && /* @__PURE__ */ a.jsxs("span", { className: "model-pop-meta", children: [
                " · ",
                b.alert.direction
              ] }),
              b.alert.start && /* @__PURE__ */ a.jsxs("span", { className: "model-pop-meta", children: [
                " ",
                "· since ",
                ap(b.alert.start),
                ", ",
                Za(b.alert.start)
              ] }),
              b.alert.end && /* @__PURE__ */ a.jsxs("span", { className: "model-pop-meta", children: [
                " ",
                "· until ",
                ap(b.alert.end),
                ", ",
                Za(b.alert.end)
              ] })
            ] })
          ] }, _))
        ]
      }
    ),
    /* @__PURE__ */ a.jsxs("p", { className: "model-hint", children: [
      O ? /* @__PURE__ */ a.jsx(a.Fragment, { children: "Drag to look around and zoom with the buttons or a pinch; click a line above to go to it. The legend in the corner explains the signs." }) : c ? "The TTC alerts could not be reached; the trains run as usual. Trying again in a minute." : "Asking the TTC…",
      (o == null ? void 0 : o.stale) && " The TTC has not answered for a while, so this may be out of date.",
      " ",
      /* @__PURE__ */ a.jsx("a", { href: "https://www.ttc.ca/service-alerts", target: "_blank", rel: "noopener noreferrer", children: "All TTC alerts" })
    ] })
  ] });
}
const oe = (e) => [{ region: "Ontario", note: e }], Xl = (e) => [{ region: "Ontario (Leamington)", note: e }], wv = {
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
    sources: Xl("Gewächshäuser in Leamington. Am besten von Frühling bis Herbst.")
  },
  peppers: {
    name: "Gewächshauspaprika",
    blurb: "Süße Paprika aus Leamington. Im Spätsommer kommen Freilandpaprika zum Rösten dazu.",
    pick: "Glänzend, schwer, straffe Haut.",
    keep: "Etwa eine Woche im Gemüsefach.",
    sources: Xl("Von Juli bis Oktober kommen Freilandpaprika dazu.")
  },
  vinetomatoes: {
    name: "Rispentomaten",
    blurb: "Die verlässliche Wintertomate. Ganz ordentlich, aber von Juli bis Oktober gewinnen die Freilandtomaten.",
    pick: "Duftende Rispen, tiefe Farbe.",
    keep: "Auf der Arbeitsfläche, nie im Kühlschrank.",
    sources: Xl()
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
function vv(e) {
  const t = wv[e.id];
  return t ? {
    ...e,
    name: t.name,
    blurb: t.blurb,
    pick: t.pick,
    keep: t.keep,
    sources: e.sources.map((n, r) => {
      var s, i, o, l;
      return {
        ...n,
        region: ((i = (s = t.sources) == null ? void 0 : s[r]) == null ? void 0 : i.region) ?? n.region,
        note: ((l = (o = t.sources) == null ? void 0 : o[r]) == null ? void 0 : l.note) ?? n.note
      };
    })
  } : e;
}
const bv = Object.fromEntries(ar.map((e) => [e.id, vv(e)])), op = { peak: 3, season: 2, storage: 1, off: 0 };
function J1(e, t) {
  var n, r;
  return (n = e.peak) != null && n.includes(t) ? "peak" : e.months.includes(t) ? "season" : (r = e.storage) != null && r.includes(t) ? "storage" : "off";
}
function Ls(e, t) {
  let n = { status: "off", source: e.sources[0] };
  for (const r of e.sources) {
    const s = J1(r, t);
    op[s] > op[n.status] && (n = { status: s, source: r });
  }
  return e.origin === "yearround" && n.status === "off" && (n.status = "season"), n;
}
function jv(e, t) {
  for (let n = 1; n < 12; n++) {
    const r = Ls(e, (t + n) % 12).status;
    if (r === "peak" || r === "season") return n;
  }
  return null;
}
function Va(e) {
  return e === 11 || e <= 1 ? "winter" : e <= 4 ? "spring" : e <= 7 ? "summer" : "autumn";
}
function Ed(e) {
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
const $v = {
  de: ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
}, Sv = {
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
function Ld(e) {
  const t = $v[e], n = t.map((s) => s.slice(0, 3)), r = Sv[e];
  return {
    lang: e,
    t: r,
    months: t,
    mon: n,
    item: (s) => e === "de" ? bv[s.id] ?? s : s,
    store: (s) => e === "de" ? { ...s, near: s.nearDe ?? s.near, note: s.noteDe ?? s.note } : s,
    range: (s) => Ed(s).map(([i, o]) => o === 12 ? r.allYear : o === 1 ? n[i] : `${n[i]}–${n[(i + o - 1) % 12]}`).join(", ")
  };
}
const q1 = R.createContext(Ld("de"));
function X1({ value: e, children: t }) {
  return /* @__PURE__ */ a.jsx(q1.Provider, { value: e, children: t });
}
const Mt = () => R.useContext(q1), Ue = Math.PI / 180, Mv = 864e5, Cv = 2440588, Ev = 2451545, zo = Ue * 23.4397, eg = (e) => e.valueOf() / Mv - 0.5 + Cv - Ev, tg = (e, t) => Math.atan2(Math.sin(e) * Math.cos(zo) - Math.tan(t) * Math.sin(zo), Math.cos(e)), ng = (e, t) => Math.asin(Math.sin(t) * Math.cos(zo) + Math.cos(t) * Math.sin(zo) * Math.sin(e)), rg = (e, t, n) => Math.atan2(Math.sin(e), Math.cos(e) * Math.sin(t) - Math.tan(n) * Math.cos(t)), sg = (e, t, n) => Math.asin(Math.sin(t) * Math.sin(n) + Math.cos(t) * Math.cos(n) * Math.cos(e)), ig = (e, t) => Ue * (280.16 + 360.9856235 * e) - t;
function ag(e) {
  const t = Ue * (357.5291 + 0.98560028 * e), n = Ue * (1.9148 * Math.sin(t) + 0.02 * Math.sin(2 * t) + 3e-4 * Math.sin(3 * t)), r = t + n + Ue * 102.9372 + Math.PI;
  return { dec: ng(r, 0), ra: tg(r, 0) };
}
function Lv(e) {
  const t = Ue * (218.316 + 13.176396 * e), n = Ue * (134.963 + 13.064993 * e), r = Ue * (93.272 + 13.22935 * e), s = t + Ue * 6.289 * Math.sin(n), i = Ue * 5.128 * Math.sin(r);
  return { ra: tg(s, i), dec: ng(s, i), dist: 385001 - 20905 * Math.cos(n) };
}
function au(e, t, n) {
  const r = Ue * -n, s = Ue * t, i = eg(e), o = ag(i), l = ig(i, r) - o.ra;
  return { altitude: sg(l, s, o.dec) / Ue, azimuth: rg(l, s, o.dec) / Ue };
}
function Di(e, t, n) {
  const r = Ue * -n, s = Ue * t, i = eg(e), o = Lv(i), l = ig(i, r) - o.ra;
  let c = sg(l, s, o.dec);
  c > 0 && (c += 2967e-7 / Math.tan(c + 312536e-8 / (c + 0.08901179)));
  const u = Math.atan2(Math.sin(l), Math.tan(s) * Math.cos(o.dec) - Math.sin(o.dec) * Math.cos(l)), f = ag(i), h = 149598e3, d = Math.acos(Math.sin(f.dec) * Math.sin(o.dec) + Math.cos(f.dec) * Math.cos(o.dec) * Math.cos(f.ra - o.ra)), g = Math.atan2(h * Math.sin(d), o.dist - h * Math.cos(d)), y = Math.atan2(
    Math.cos(f.dec) * Math.sin(f.ra - o.ra),
    Math.sin(f.dec) * Math.cos(o.dec) - Math.cos(f.dec) * Math.sin(o.dec) * Math.cos(f.ra - o.ra)
  );
  return {
    altitude: c / Ue,
    azimuth: rg(l, s, o.dec) / Ue,
    fraction: (1 + Math.cos(g)) / 2,
    phase: 0.5 + 0.5 * g * (y < 0 ? -1 : 1) / Math.PI,
    // Measured from the zenith, eastward. Facing south, east is to the left,
    // so on screen that is counter-clockwise: negate for canvas rotation.
    limbAngle: -(y - u)
  };
}
function Nv(e) {
  const t = (e % 1 + 1) % 1;
  return t < 0.03 || t > 0.97 ? "new" : t < 0.22 ? "waxingCrescent" : t < 0.28 ? "firstQuarter" : t < 0.47 ? "waxingGibbous" : t < 0.53 ? "full" : t < 0.72 ? "waningGibbous" : t < 0.78 ? "lastQuarter" : "waningCrescent";
}
const Ro = 43.7069, _o = -79.3985;
function Tv(e, t, n) {
  return e >= 95 ? "storm" : e >= 71 && e <= 77 || e === 85 || e === 86 || n > 0.05 ? "snow" : e >= 61 && e <= 67 || e >= 80 && e <= 82 ? "rain" : e >= 51 && e <= 57 ? "drizzle" : e === 45 || e === 48 ? "fog" : t > 0.2 ? "rain" : e >= 2 ? "cloudy" : "clear";
}
const lp = (e, t, n) => new Date(Date.parse(`${e}T00:00:00Z`) + t * 6e4 - n * 1e3);
function Av(e, t) {
  return { alt: (s) => au(lp(e, s, t), Ro, _o).altitude, moonAt: (s) => Di(lp(e, s, t), Ro, _o) };
}
const Fv = `https://api.open-meteo.com/v1/forecast?latitude=${Ro}&longitude=${_o}&hourly=temperature_2m,apparent_temperature,precipitation,snowfall,snow_depth,weather_code,cloud_cover,wind_speed_10m,uv_index&daily=sunrise,sunset,temperature_2m_max,temperature_2m_min&forecast_days=1&timezone=America%2FToronto`, cp = (e) => Number(e.slice(11, 13)) * 60 + Number(e.slice(14, 16));
function Iv(e, t, n, r, s) {
  const { alt: i, moonAt: o } = Av(e, t), l = n.map((h, d) => ({
    ...h,
    hour: d,
    sky: Tv(h.code, h.precip, h.snowfall),
    sunAlt: i(d * 60 + 30),
    moonAlt: o(d * 60 + 30).altitude
  }));
  let c = 6 * 60, u = 18 * 60;
  for (let h = 1; h < 24 * 60; h += 2) {
    const d = i(h - 2), g = i(h);
    d < -0.833 && g >= -0.833 && (c = h), d >= -0.833 && g < -0.833 && (u = h);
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
const zv = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${Ro}&longitude=${_o}&hourly=us_aqi&forecast_days=1&timezone=America%2FToronto`;
async function Rv(e) {
  var c;
  const [t, n] = await Promise.all([
    fetch(Fv, { signal: e }),
    // the air quality is a nice-to-have: the street still shows without it
    fetch(zv, { signal: e }).then((u) => u.ok ? u.json() : null).catch(() => null)
  ]);
  if (!t.ok) throw new Error(`Open-Meteo answered ${t.status}`);
  const r = await t.json(), s = ((c = n == null ? void 0 : n.hourly) == null ? void 0 : c.us_aqi) ?? [], i = r.hourly, o = i.time[0].slice(0, 10), l = Iv(
    o,
    r.utc_offset_seconds,
    i.time.slice(0, 24).map((u, f) => ({
      temp: i.temperature_2m[f],
      feels: i.apparent_temperature[f],
      precip: i.precipitation[f] ?? 0,
      snowfall: i.snowfall[f] ?? 0,
      snowDepth: i.snow_depth[f] ?? 0,
      cloud: i.cloud_cover[f] ?? 0,
      wind: i.wind_speed_10m[f] ?? 0,
      code: i.weather_code[f] ?? 0,
      uv: i.uv_index[f] ?? 0,
      aqi: s[f] ?? null
    })),
    r.daily.temperature_2m_max[0],
    r.daily.temperature_2m_min[0]
  );
  return r.daily.sunrise[0] && (l.sunrise = cp(r.daily.sunrise[0])), r.daily.sunset[0] && (l.sunset = cp(r.daily.sunset[0])), l;
}
function fr(e, t, n) {
  const r = Math.max(0, Math.min(23, t / 60 - 0.5)), s = Math.floor(r), i = Math.min(23, s + 1), o = e.hours[s][n], l = e.hours[i][n];
  return o + (l - o) * (r - s);
}
const wr = (e, t) => e.hours[Math.max(0, Math.min(23, Math.floor(t / 60)))], Ws = (e) => e < 3 ? "low" : e < 6 ? "moderate" : e < 8 ? "high" : e < 11 ? "veryHigh" : "extreme", ka = { low: "#4caf50", moderate: "#e8c62a", high: "#f28c28", veryHigh: "#d8342c", extreme: "#8e44ad" }, Ks = (e) => e <= 50 ? "good" : e <= 100 ? "moderate" : e <= 150 ? "sensitive" : e <= 200 ? "unhealthy" : e <= 300 ? "veryUnhealthy" : "hazardous", wa = {
  good: "#4caf50",
  moderate: "#e8c62a",
  sensitive: "#f28c28",
  unhealthy: "#d8342c",
  veryUnhealthy: "#8e44ad",
  hazardous: "#7a1f2b"
};
function _v(e, t) {
  return (e.sky === "rain" || e.sky === "drizzle" || e.sky === "storm") && e.temp > 1 ? "rain" : e.sky === "snow" || e.feels < 4 ? "winter" : t && e.hour >= 8 && e.hour < 19 ? "hike" : e.feels < 18 ? "office" : "summer";
}
const Dv = (e) => [0, 6].includes((/* @__PURE__ */ new Date(`${e}T12:00:00Z`)).getUTCDay()), Pv = (e) => e.uv >= 6 && e.sky !== "rain" && e.sky !== "drizzle" && e.sky !== "storm" && e.sky !== "snow", Ov = (e) => (e.aqi ?? 0) > 150, og = 60, lg = 120, ec = 112, tn = "#eac2a0", Bv = "#1b1714", Wv = {
  // a grey raincoat, hood up, over dark trousers and rubber boots
  rain: { coat: "#8a9098", hem: 92, sleeve: "#8a9098", legs: "#2a3040", shoes: "#2e3238", boots: 20, hands: tn, pack: "#3f6b5a" },
  winter: { coat: "#2c3e66", hem: 96, sleeve: "#2c3e66", legs: "#26262c", shoes: "#5a3a26", boots: 18, hands: "#3a3a40", pack: "#3f6b5a" },
  // business casual: a navy blazer over a white blouse, grey trousers, loafers
  office: { coat: "#3a4256", hem: 76, sleeve: "#3a4256", legs: "#5a5e68", shoes: "#2a1e18", hands: tn, pack: "#3f6b5a" },
  // in the warm: a short-sleeved blouse and tailored trousers
  summer: { coat: "#f1ece2", hem: 74, sleeve: tn, legs: "#4a5262", shoes: "#2a1e18", hands: tn, pack: "#3f6b5a" },
  // hiking: a teal shell, khaki trail trousers, proper boots and a bigger pack
  hike: { coat: "#2f7d74", hem: 78, sleeve: "#2f7d74", legs: "#7a7458", shoes: "#6a4a2a", boots: 12, hands: tn, pack: "#d0642a", big: !0 }
}, Kv = [
  { leg: 24, bob: 0 },
  { leg: 2, bob: -1.6 },
  { leg: -24, bob: 0 },
  { leg: -2, bob: -1.6 }
];
function Hv({ outfit: e, frame: t, shades: n, hat: r, mask: s }) {
  const i = Wv[e], o = Kv[t % 4], l = { x: 30, y: 80 + o.bob }, c = { x: 31, y: 50 + o.bob }, u = (g, y) => /* @__PURE__ */ a.jsxs("g", { transform: `rotate(${-g} ${l.x} ${l.y})`, opacity: y ? 0.82 : 1, children: [
    /* @__PURE__ */ a.jsx("rect", { x: l.x - 3.5, y: l.y, width: 7, height: 36, rx: 3, fill: i.legs }),
    i.boots && /* @__PURE__ */ a.jsx("rect", { x: l.x - 4, y: l.y + 36 - i.boots, width: 8, height: i.boots, rx: 2, fill: i.shoes }),
    /* @__PURE__ */ a.jsx("rect", { x: l.x - 4, y: l.y + 33, width: 13, height: 6, rx: 2.5, fill: i.shoes })
  ] }), f = (g, y) => /* @__PURE__ */ a.jsxs("g", { transform: `rotate(${-g} ${c.x} ${c.y})`, opacity: y ? 0.82 : 1, children: [
    /* @__PURE__ */ a.jsx("rect", { x: c.x - 3.5, y: c.y, width: 7, height: i.sleeve === tn ? 8 : 26, rx: 3, fill: i.coat }),
    i.sleeve === tn && /* @__PURE__ */ a.jsx("rect", { x: c.x - 3, y: c.y + 7, width: 6, height: 19, rx: 3, fill: tn }),
    /* @__PURE__ */ a.jsx("circle", { cx: c.x, cy: c.y + 27, r: 3.6, fill: i.hands })
  ] }), h = 46 + o.bob, d = { x: 32, y: 30 + o.bob };
  return /* @__PURE__ */ a.jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: `0 0 ${og} ${lg}`, children: [
    u(-o.leg, !0),
    f(o.leg * 0.8, !0),
    /* @__PURE__ */ a.jsx("path", { d: `M22,${h + 4} Q23,${h - 2} 30,${h - 2} Q38,${h - 2} 39,${h + 4} L41,${i.hem + o.bob} L20,${i.hem + o.bob} Z`, fill: i.coat }),
    i.skirt && /* @__PURE__ */ a.jsx("path", { d: `M21,${68 + o.bob} L40,${68 + o.bob} L43,${86 + o.bob} L18,${86 + o.bob} Z`, fill: i.skirt }),
    e === "office" && /* @__PURE__ */ a.jsxs("g", { children: [
      /* @__PURE__ */ a.jsx("path", { d: `M33,${h - 1} L38,${h + 1} L35,${h + 14} Z`, fill: "#f4f1ea" }),
      /* @__PURE__ */ a.jsx("path", { d: `M34,${h} L36,${h + 16}`, stroke: "#2a3040", strokeWidth: 1.2 }),
      /* @__PURE__ */ a.jsx("rect", { x: 20, y: i.hem - 1 + o.bob, width: 21, height: 1.5, fill: "#2a3040" })
    ] }),
    e === "summer" && /* @__PURE__ */ a.jsx("rect", { x: 20, y: i.hem - 2 + o.bob, width: 21, height: 2, fill: "#3a4052" }),
    e === "hike" && /* @__PURE__ */ a.jsxs("g", { children: [
      /* @__PURE__ */ a.jsx("rect", { x: 35, y: h + 2, width: 1.2, height: i.hem - h - 4, fill: "#1f5a52" }),
      /* @__PURE__ */ a.jsx("rect", { x: 20, y: i.hem - 2 + o.bob, width: 21, height: 2.5, fill: "#5a5a40" })
    ] }),
    e === "winter" && [58, 68, 78, 88].map((g) => /* @__PURE__ */ a.jsx("rect", { x: 21, y: g + o.bob, width: 20, height: 1.5, fill: "#1e2b4a" }, g)),
    e === "rain" && /* @__PURE__ */ a.jsx("rect", { x: 34, y: h + 4, width: 1.5, height: i.hem - h - 6, fill: "#6a7078" }),
    i.big ? /* @__PURE__ */ a.jsxs("g", { children: [
      /* @__PURE__ */ a.jsx("rect", { x: 8, y: h - 4, width: 15, height: 34, rx: 5, fill: i.pack }),
      /* @__PURE__ */ a.jsx("rect", { x: 9, y: h + 12, width: 13, height: 2, fill: "#8a3a14" }),
      /* @__PURE__ */ a.jsx("rect", { x: 7, y: h - 6, width: 12, height: 5, rx: 2, fill: "#3a3a30" })
    ] }) : /* @__PURE__ */ a.jsxs("g", { children: [
      /* @__PURE__ */ a.jsx("rect", { x: 12, y: h + 3, width: 11, height: 24, rx: 4, fill: i.pack }),
      /* @__PURE__ */ a.jsx("rect", { x: 13, y: h + 14, width: 9, height: 2, fill: "#2c4d40" })
    ] }),
    /* @__PURE__ */ a.jsx("path", { d: `M21,${h + 2} Q27,${h + 1} 31,${h + 6}`, stroke: "#2c4d40", strokeWidth: 2, fill: "none" }),
    /* @__PURE__ */ a.jsx("rect", { x: 29, y: 39 + o.bob, width: 6, height: 7, fill: tn }),
    /* @__PURE__ */ a.jsx("circle", { cx: d.x, cy: d.y, r: 10, fill: tn }),
    /* @__PURE__ */ a.jsx("path", { d: `M${d.x + 9.4},${d.y - 1} q2.4,1.6 0.4,3.4`, fill: tn }),
    /* @__PURE__ */ a.jsx(
      "path",
      {
        d: `M${d.x - 11},${d.y + 9} Q${d.x - 13},${d.y - 9} ${d.x - 2},${d.y - 12} Q${d.x + 9},${d.y - 13} ${d.x + 10},${d.y - 4} L${d.x + 3},${d.y - 4} Q${d.x - 2},${d.y - 2} ${d.x - 3},${d.y + 4} L${d.x - 4},${d.y + 10} Z`,
        fill: Bv
      }
    ),
    /* @__PURE__ */ a.jsx("circle", { cx: d.x + 4.5, cy: d.y - 0.5, r: 1.3, fill: "#2a1e18" }),
    /* @__PURE__ */ a.jsx("path", { d: `M${d.x + 6},${d.y + 5} q1.6,0.6 3,0`, stroke: "#b0786a", strokeWidth: 1, fill: "none" }),
    /* @__PURE__ */ a.jsx("rect", { x: d.x + 2, y: d.y - 3, width: 7, height: 4.6, rx: 1.4, fill: n ? "#15171a" : "none", stroke: "#2a2420", strokeWidth: 1.1 }),
    /* @__PURE__ */ a.jsx("path", { d: `M${d.x + 2},${d.y - 1.5} L${d.x - 4},${d.y - 1}`, stroke: "#2a2420", strokeWidth: 1 }),
    s && /* @__PURE__ */ a.jsxs("g", { children: [
      /* @__PURE__ */ a.jsx("path", { d: `M${d.x + 2},${d.y + 1} L${d.x + 11},${d.y + 1.5} Q${d.x + 11.5},${d.y + 7} ${d.x + 5},${d.y + 8.5} Q${d.x + 2},${d.y + 7} ${d.x + 2},${d.y + 1} Z`, fill: "#eef1f3" }),
      /* @__PURE__ */ a.jsx("path", { d: `M${d.x + 2},${d.y + 2} Q${d.x - 3},${d.y + 1} ${d.x - 3},${d.y + 4}`, stroke: "#d0d6da", strokeWidth: 1, fill: "none" })
    ] }),
    r && e !== "rain" && e !== "winter" && /* @__PURE__ */ a.jsxs("g", { children: [
      /* @__PURE__ */ a.jsx("ellipse", { cx: d.x, cy: d.y - 7, rx: 17, ry: 3.2, fill: "#d9b86a" }),
      /* @__PURE__ */ a.jsx("path", { d: `M${d.x - 8},${d.y - 7} Q${d.x - 8},${d.y - 17} ${d.x + 1},${d.y - 17} Q${d.x + 9},${d.y - 17} ${d.x + 8},${d.y - 7} Z`, fill: "#e4c67a" }),
      /* @__PURE__ */ a.jsx("rect", { x: d.x - 8, y: d.y - 10, width: 16, height: 3, fill: "#8a5a3a" })
    ] }),
    e === "rain" && /* @__PURE__ */ a.jsx(
      "path",
      {
        d: `M${d.x - 12},${d.y + 11} Q${d.x - 15},${d.y - 13} ${d.x},${d.y - 14} Q${d.x + 12},${d.y - 14} ${d.x + 11},${d.y - 3} L${d.x + 7},${d.y - 6} Q${d.x - 2},${d.y - 8} ${d.x - 4},${d.y + 4} L${d.x - 5},${d.y + 13} Z`,
        fill: i.coat
      }
    ),
    e === "winter" && /* @__PURE__ */ a.jsxs("g", { children: [
      /* @__PURE__ */ a.jsx("path", { d: `M${d.x - 11},${d.y - 3} Q${d.x - 9},${d.y - 17} ${d.x + 1},${d.y - 16} Q${d.x + 11},${d.y - 15} ${d.x + 10},${d.y - 3} Z`, fill: "#e8dfcc" }),
      /* @__PURE__ */ a.jsx("rect", { x: d.x - 11, y: d.y - 5, width: 21, height: 4, rx: 1.5, fill: "#cbbf9f" }),
      /* @__PURE__ */ a.jsx("circle", { cx: d.x - 1, cy: d.y - 18, r: 4, fill: "#e8dfcc" }),
      /* @__PURE__ */ a.jsx("rect", { x: 25, y: 41 + o.bob, width: 14, height: 6, rx: 2, fill: "#b8352f" }),
      /* @__PURE__ */ a.jsx("rect", { x: 25, y: 45 + o.bob, width: 5, height: 14, rx: 2, fill: "#b8352f" })
    ] }),
    u(o.leg, !1),
    f(-o.leg * 0.8, !1)
  ] });
}
const cg = 40, ug = 24, Uv = 40;
function Gv({ frame: e }) {
  const t = e % 2 ? -1 : 0, n = Array.from({ length: 11 }, (r, s) => {
    const i = Math.PI * (0.95 + s / 10 * 0.9), o = 18 + Math.cos(i) * 11, l = 15 + t + Math.sin(i) * 9, c = 18 + Math.cos(i - 0.25) * 16, u = 15 + t + Math.sin(i - 0.25) * 13;
    return /* @__PURE__ */ a.jsx("path", { d: `M${o - 2},${l} L${c},${u} L${o + 2},${l + 1} Z`, fill: s % 2 ? "#8e2f20" : "#a83a26" }, s);
  });
  return /* @__PURE__ */ a.jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: `0 0 ${cg} ${ug}`, children: [
    [8, 13, 21, 26].map((r, s) => /* @__PURE__ */ a.jsx("rect", { x: r + ((s + e) % 2 ? 1.5 : -1.5), y: 19 + t, width: 3, height: 4 - t, rx: 1, fill: "#5a2a20" }, r)),
    /* @__PURE__ */ a.jsx("ellipse", { cx: 18, cy: 15 + t, rx: 13, ry: 9, fill: "#b5442c" }),
    n,
    /* @__PURE__ */ a.jsx("path", { d: `M26,${10 + t} Q33,${11 + t} 37,${16 + t} Q33,${20 + t} 26,${20 + t} Z`, fill: "#e8c9a8" }),
    /* @__PURE__ */ a.jsx("circle", { cx: 37.2, cy: 16 + t, r: 1.6, fill: "#1b1714" }),
    /* @__PURE__ */ a.jsx("circle", { cx: 30, cy: 13.5 + t, r: 1.2, fill: "#1b1714" }),
    /* @__PURE__ */ a.jsx("ellipse", { cx: 27, cy: 10 + t, rx: 2, ry: 1.6, fill: "#c88a6a" })
  ] });
}
const Do = 400, Nd = 112, Zv = 256, Hs = Do / Nd * Zv;
function Vv() {
  const e = "#ffd88a", t = Do - 12, n = [
    [40, 74],
    [78, 112],
    [158, 192],
    [196, 230],
    [234, 268],
    [272, 306]
  ];
  return /* @__PURE__ */ a.jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: `0 0 ${Do} ${Nd}`, children: [
    /* @__PURE__ */ a.jsx("rect", { x: 60, y: 8, width: 110, height: 10, rx: 4, fill: "#d8dadc" }),
    /* @__PURE__ */ a.jsx("rect", { x: 200, y: 10, width: 60, height: 8, rx: 3, fill: "#d0d2d4" }),
    /* @__PURE__ */ a.jsx("path", { d: `M12,18 L${t - 14},18 Q${t},18 ${t},34 L${t},96 L12,96 Q8,96 8,90 L8,24 Q8,18 12,18 Z`, fill: "#f2f2f0" }),
    /* @__PURE__ */ a.jsx("rect", { x: 14, y: 30, width: t - 20, height: 36, rx: 4, fill: "#1b1d22" }),
    n.map(([r, s]) => /* @__PURE__ */ a.jsx("rect", { x: r, y: 33, width: s - r, height: 30, rx: 2, fill: e, opacity: 0.9 }, r)),
    /* @__PURE__ */ a.jsx("path", { d: `M${t - 22},30 L${t - 2},30 L${t - 2},74 L${t - 22},74 Z`, fill: "#1b1d22" }),
    /* @__PURE__ */ a.jsx("path", { d: `M${t - 19},34 L${t - 5},34 L${t - 5},70 L${t - 19},70 Z`, fill: e, opacity: 0.75 }),
    /* @__PURE__ */ a.jsx("rect", { x: t - 52, y: 21, width: 46, height: 8, rx: 1.5, fill: "#111" }),
    /* @__PURE__ */ a.jsx("rect", { x: t - 50, y: 23, width: 42, height: 4, fill: "#f2a43a", opacity: 0.9 }),
    [t - 52, 118].map((r) => /* @__PURE__ */ a.jsxs("g", { children: [
      /* @__PURE__ */ a.jsx("rect", { x: r, y: 32, width: 34, height: 64, fill: "#2a2e34" }),
      /* @__PURE__ */ a.jsx("rect", { x: r + 3, y: 35, width: 13, height: 58, fill: e, opacity: 0.7 }),
      /* @__PURE__ */ a.jsx("rect", { x: r + 18, y: 35, width: 13, height: 58, fill: e, opacity: 0.7 })
    ] }, r)),
    /* @__PURE__ */ a.jsx("rect", { x: 8, y: 76, width: t - 8, height: 12, fill: "#da251d" }),
    /* @__PURE__ */ a.jsx("rect", { x: 8, y: 88, width: t - 8, height: 8, fill: "#2a2a2a" }),
    /* @__PURE__ */ a.jsx("rect", { x: t - 8, y: 80, width: 8, height: 6, rx: 2, fill: "#fff6c8" }),
    /* @__PURE__ */ a.jsx("rect", { x: 8, y: 78, width: 5, height: 8, rx: 1, fill: "#ff4030" }),
    [64, 300].map((r) => /* @__PURE__ */ a.jsxs("g", { children: [
      /* @__PURE__ */ a.jsx("path", { d: `M${r - 22},96 A22,22 0 0 1 ${r + 22},96 Z`, fill: "#2a2a2a" }),
      /* @__PURE__ */ a.jsx("circle", { cx: r, cy: 98, r: 14, fill: "#151515" }),
      /* @__PURE__ */ a.jsx("circle", { cx: r, cy: 98, r: 6, fill: "#8a8e94" })
    ] }, r))
  ] });
}
const ce = 2880, $e = 900, Qv = ce / 24, T = 700, Us = 772, Et = 806, Zr = 456, Vr = 20, vr = (e) => e / 1440 * ce, Yv = (e) => e / ce * 1440, ct = (e) => [parseInt(e.slice(1, 3), 16), parseInt(e.slice(3, 5), 16), parseInt(e.slice(5, 7), 16)], Qr = (e) => `rgb(${e.map((t) => Math.round(Math.max(0, Math.min(255, t)))).join(",")})`, Er = (e, t, n) => [e[0] + (t[0] - e[0]) * n, e[1] + (t[1] - e[1]) * n, e[2] + (t[2] - e[2]) * n], br = (e, t = 0, n = 1) => Math.max(t, Math.min(n, e)), Lr = (e) => br((e + 7) / 15);
function tc(e, t, n) {
  const r = [ct("#060a1a"), ct("#16204a")], s = [ct("#26346c"), ct("#e0845a")], i = [ct("#4a6fb0"), ct("#f3b27a")], o = [ct("#3f84d2"), ct("#a8d4f4")], l = (g, y, p) => [Er(g[0], y[0], p), Er(g[1], y[1], p)];
  let c;
  e < -10 ? c = r : e < -2 ? c = l(r, s, (e + 10) / 8) : e < 6 ? c = l(s, i, (e + 2) / 8) : e < 16 ? c = l(i, o, (e - 6) / 10) : c = o;
  const u = Lr(e), f = [Er(ct("#15181f"), ct("#8a95a2"), u), Er(ct("#20242c"), ct("#b8bfc7"), u)], h = br(t / 100 * 0.85 + Math.min(0.15, n * 0.1));
  c = l(c, f, h);
  const d = 1 - Math.min(0.35, n * 0.12);
  return [c[0].map((g) => g * d), c[1].map((g) => g * d)];
}
const up = [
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
], Jv = /* @__PURE__ */ new Set(["KINTON RAMEN", "DEATH IN VENICE", "BLACKBIRD"]), dp = ["#8e4a3a", "#a35a44", "#7a5446", "#b8a58a", "#5e6b72", "#8a6f5a", "#9a4f3f", "#c2b195", "#6d4c41"], fp = ["#1f3a5f", "#2f5d3a", "#7a1f2b", "#2b2b2b", "#5a3a7a", "#8a5a1f", "#1f5a5a"], hp = [["#2f6b4a", "#e9e2d0"], ["#8a2a2a", "#e9e2d0"], ["#1f4a7a", "#e9e2d0"], ["#c08a2a", "#3a2a1a"], ["#5a2a5a", "#e9e2d0"]];
function dg() {
  const e = lt(4417), t = [
    { x: 760, w: 120, street: "SOUDAN AVE" },
    { x: 1600, w: 150, street: "EGLINTON AVE E" },
    { x: 2380, w: 120, street: "ROEHAMPTON AVE" }
  ], n = [];
  let r = 0, s = -20;
  for (; s < ce + 20; ) {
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
      facade: dp[Math.floor(e() * dp.length)],
      shop: h ? void 0 : up[r++ % up.length],
      sign: fp[Math.floor(e() * fp.length)],
      awning: e() < 0.55 ? hp[Math.floor(e() * hp.length)] : void 0,
      station: h,
      seed: Math.floor(e() * 1e9)
    }), s += f;
  }
  const i = (c, u, f, h) => {
    const d = n.filter((g) => !g.station && !g.fav && g.w >= f).sort((g, y) => Math.abs(g.x + g.w / 2 - u) - Math.abs(y.x + y.w / 2 - u))[0];
    d && Object.assign(d, { fav: c, ...h });
  };
  i("gouter", 1060, 150, { shop: "Goûter", facade: "#ece0cf", sign: "#4a2e2a", awning: ["#e3a0b0", "#f7efe6"], h: 330 }), i("fiesta", 1380, 190, { shop: "FIESTA FARMS", facade: "#d9cdb5", sign: "#c0302a", awning: void 0, h: 300 }), i("ambrosia", 2180, 150, { shop: "AMBROSIA", facade: "#6d5a48", sign: "#2f6b3a", awning: ["#2f6b3a", "#e9e2d0"] });
  const o = t[t.length - 1], l = n.find((c) => c.x === o.x + o.w && !c.fav && !c.station);
  return l && Object.assign(l, { fav: "burgershack", shop: "THE BURGER SHACK", h: 250, awning: void 0, facade: "#b0643c" }), { buildings: n, corners: t };
}
const qv = [540, 1290, 2560], Xv = 990, Qa = 1915, e3 = 2700, Tt = 1180;
function t3() {
  const e = lt(1793), t = Array.from({ length: 34 }, (r, s) => ({ x: s * 86 + e() * 40, w: 40 + e() * 46, h: 120 + e() * 170 })), n = 96;
  return /* @__PURE__ */ a.jsxs("g", { opacity: 0.72, children: [
    t.map((r, s) => /* @__PURE__ */ a.jsx("rect", { x: r.x, y: T - 110 - r.h, width: r.w, height: r.h + 110, fill: s % 3 ? "#7c8b9a" : "#6f7e8e" }, s)),
    /* @__PURE__ */ a.jsx("path", { d: `M${Tt - 16},${T - 110} L${Tt - 5},${n + 250} L${Tt + 5},${n + 250} L${Tt + 16},${T - 110} Z`, fill: "#7a8796" }),
    /* @__PURE__ */ a.jsx("rect", { x: Tt - 4, y: n + 120, width: 8, height: 140, fill: "#7a8796" }),
    /* @__PURE__ */ a.jsx("ellipse", { cx: Tt, cy: n + 250, rx: 26, ry: 9, fill: "#6a7787" }),
    /* @__PURE__ */ a.jsx("rect", { x: Tt - 22, y: n + 234, width: 44, height: 14, rx: 6, fill: "#7a8796" }),
    /* @__PURE__ */ a.jsx("ellipse", { cx: Tt, cy: n + 132, rx: 9, ry: 5, fill: "#6a7787" }),
    /* @__PURE__ */ a.jsx("rect", { x: Tt - 1.5, y: n, width: 3, height: 130, fill: "#8794a3" })
  ] });
}
function n3({ x: e }) {
  return /* @__PURE__ */ a.jsxs("g", { children: [
    /* @__PURE__ */ a.jsx("rect", { x: e, y: T - 22, width: 24, height: 36, rx: 3, fill: "#2e7d32" }),
    /* @__PURE__ */ a.jsx("rect", { x: e - 2, y: T - 26, width: 28, height: 6, rx: 2, fill: "#245f27" }),
    /* @__PURE__ */ a.jsx("rect", { x: e + 28, y: T - 22, width: 24, height: 36, rx: 3, fill: "#1f5fa8" }),
    /* @__PURE__ */ a.jsx("rect", { x: e + 26, y: T - 26, width: 28, height: 6, rx: 2, fill: "#184a84" }),
    /* @__PURE__ */ a.jsx("circle", { cx: e + 5, cy: T + 15, r: 3, fill: "#222" }),
    /* @__PURE__ */ a.jsx("circle", { cx: e + 33, cy: T + 15, r: 3, fill: "#222" })
  ] });
}
function r3({ x: e }) {
  return /* @__PURE__ */ a.jsxs("g", { children: [
    /* @__PURE__ */ a.jsx("path", { d: `M${e + 4},${T - 26} Q${e - 10},${T - 34} ${e - 14},${T - 20}`, stroke: "#6a6a6a", strokeWidth: 7, fill: "none", strokeLinecap: "round" }),
    [-12, -7].map((t) => /* @__PURE__ */ a.jsx("circle", { cx: e + t, cy: T - 26 + (t === -12 ? 4 : 0), r: 3.4, fill: "#2a2a2a" }, t)),
    /* @__PURE__ */ a.jsx("ellipse", { cx: e + 12, cy: T - 32, rx: 13, ry: 9, fill: "#7a7a7a" }),
    /* @__PURE__ */ a.jsx("circle", { cx: e + 24, cy: T - 38, r: 8, fill: "#8a8a8a" }),
    /* @__PURE__ */ a.jsx("path", { d: `M${e + 18},${T - 46} l2,-6 l4,5 Z M${e + 26},${T - 46} l3,-6 l3,6 Z`, fill: "#6a6a6a" }),
    /* @__PURE__ */ a.jsx("rect", { x: e + 19, y: T - 41, width: 13, height: 4, rx: 2, fill: "#1b1b1b" }),
    /* @__PURE__ */ a.jsx("circle", { cx: e + 28, cy: T - 39, r: 1.3, fill: "#f4e6a0" }),
    /* @__PURE__ */ a.jsx("circle", { cx: e + 33, cy: T - 36, r: 1.6, fill: "#1b1b1b" }),
    /* @__PURE__ */ a.jsx("rect", { x: e + 22, y: T - 26, width: 4, height: 6, fill: "#5a5a5a" })
  ] });
}
function s3({ x: e }) {
  return /* @__PURE__ */ a.jsxs("g", { children: [
    /* @__PURE__ */ a.jsx("rect", { x: e, y: T - 30, width: 30, height: 46, rx: 3, fill: "#c8102e" }),
    /* @__PURE__ */ a.jsx("path", { d: `M${e},${T - 28} Q${e + 15},${T - 46} ${e + 30},${T - 28} Z`, fill: "#c8102e" }),
    /* @__PURE__ */ a.jsx("rect", { x: e + 7, y: T - 22, width: 16, height: 3, fill: "#5a0a14" }),
    /* @__PURE__ */ a.jsx("rect", { x: e + 5, y: T - 4, width: 20, height: 9, fill: "#f4f4f4", opacity: 0.9 })
  ] });
}
function i3({ x: e }) {
  return /* @__PURE__ */ a.jsxs("g", { children: [
    /* @__PURE__ */ a.jsx("rect", { x: e - 2.5, y: T - 170, width: 5, height: 186, fill: "#6a6e74" }),
    /* @__PURE__ */ a.jsx("rect", { x: e - 22, y: T - 176, width: 44, height: 56, rx: 3, fill: "#f4f4f4", stroke: "#da251d", strokeWidth: 3 }),
    /* @__PURE__ */ a.jsx("rect", { x: e - 22, y: T - 176, width: 44, height: 18, fill: "#da251d" })
  ] });
}
function a3({ x: e }) {
  return /* @__PURE__ */ a.jsxs("g", { children: [
    /* @__PURE__ */ a.jsx("rect", { x: e - 6, y: T - 40, width: 8, height: 56, fill: "#3a3f46" }),
    /* @__PURE__ */ a.jsx("rect", { x: e - 10, y: T - 52, width: 16, height: 14, rx: 2, fill: "#6aa548" }),
    [0, 1, 2].map((t) => {
      const n = e + 14 + t * 50;
      return /* @__PURE__ */ a.jsxs("g", { children: [
        /* @__PURE__ */ a.jsx("rect", { x: n - 4, y: T + 6, width: 6, height: 10, fill: "#3a3f46" }),
        /* @__PURE__ */ a.jsx("circle", { cx: n + 6, cy: T + 2, r: 12, fill: "none", stroke: "#222", strokeWidth: 3 }),
        /* @__PURE__ */ a.jsx("circle", { cx: n + 40, cy: T + 2, r: 12, fill: "none", stroke: "#222", strokeWidth: 3 }),
        /* @__PURE__ */ a.jsx("path", { d: `M${n + 6},${T + 2} L${n + 20},${T - 14} L${n + 34},${T - 14} L${n + 40},${T + 2} M${n + 20},${T - 14} L${n + 22},${T + 2} L${n + 34},${T - 14}`, stroke: "#6aa548", strokeWidth: 4, fill: "none" }),
        /* @__PURE__ */ a.jsx("rect", { x: n + 2, y: T - 22, width: 12, height: 9, rx: 2, fill: "#6aa548" }),
        /* @__PURE__ */ a.jsx("path", { d: `M${n + 32},${T - 14} l2,-8 l6,0`, stroke: "#222", strokeWidth: 3, fill: "none" })
      ] }, t);
    })
  ] });
}
function o3({ buildings: e }) {
  return /* @__PURE__ */ a.jsx("g", { children: e.map((t) => {
    if (t.fav === "gouter") {
      const n = t.x + t.w / 2 - 30;
      return /* @__PURE__ */ a.jsxs("g", { children: [
        /* @__PURE__ */ a.jsx("rect", { x: n - 4, y: T - 16, width: 6, height: 32, fill: "#3a2a22" }),
        /* @__PURE__ */ a.jsx("rect", { x: n + 54, y: T - 16, width: 6, height: 32, fill: "#3a2a22" }),
        /* @__PURE__ */ a.jsx("ellipse", { cx: n + 28, cy: T - 4, rx: 18, ry: 4, fill: "#3a2a22" }),
        /* @__PURE__ */ a.jsx("rect", { x: n + 26, y: T - 4, width: 4, height: 20, fill: "#3a2a22" }),
        /* @__PURE__ */ a.jsx("rect", { x: n + 22, y: T - 12, width: 8, height: 7, rx: 2, fill: "#f4f1ea" })
      ] }, "g");
    }
    if (t.fav === "burgershack") {
      const n = t.x + t.w * 0.55;
      return /* @__PURE__ */ a.jsxs("g", { children: [
        /* @__PURE__ */ a.jsx("rect", { x: n, y: T - 8, width: 64, height: 7, rx: 2, fill: "#8a5a32" }),
        /* @__PURE__ */ a.jsx("rect", { x: n, y: T - 22, width: 64, height: 6, rx: 2, fill: "#9a6a3a" }),
        /* @__PURE__ */ a.jsx("rect", { x: n + 4, y: T - 1, width: 4, height: 16, fill: "#3a2a22" }),
        /* @__PURE__ */ a.jsx("rect", { x: n + 56, y: T - 1, width: 4, height: 16, fill: "#3a2a22" })
      ] }, "bs");
    }
    if (t.fav === "fiesta") {
      const n = ["#c8302a", "#f0a030", "#6aa548", "#e8c62a", "#7a3a8a"];
      return /* @__PURE__ */ a.jsx("g", { children: [0, 1, 2, 3].map((r) => {
        const s = t.x + 18 + r * ((t.w - 40) / 4);
        return /* @__PURE__ */ a.jsxs("g", { children: [
          /* @__PURE__ */ a.jsx("rect", { x: s, y: T - 6, width: (t.w - 40) / 4 - 8, height: 22, fill: "#a07a4a" }),
          /* @__PURE__ */ a.jsx("rect", { x: s, y: T - 6, width: (t.w - 40) / 4 - 8, height: 3, fill: "#7a5a32" }),
          Array.from({ length: 6 }, (i, o) => /* @__PURE__ */ a.jsx("circle", { cx: s + 6 + o * (((t.w - 40) / 4 - 20) / 5), cy: T - 9, r: 5, fill: n[(r + o) % n.length] }, o))
        ] }, r);
      }) }, "f");
    }
    return null;
  }) });
}
function l3({ day: e, month: t }) {
  const { buildings: n, corners: r } = dg(), s = lt(99), i = Array.from({ length: ce / Vr }, (p, w) => {
    const m = w * Vr, x = Yv(m + Vr / 2), k = fr(e, x, "sunAlt"), M = fr(e, x, "cloud"), S = fr(e, x, "precip"), L = wr(e, x), z = [0, 1, 2].map((q) => e.hours[Math.max(0, L.hour - q)]), N = br(Math.max(...z.map((q) => q.sky === "snow" ? 0 : q.precip)) / 1.5), Q = br(fr(e, x, "snowDepth") / 0.03), K = fr(e, x, "temp"), O = Q < 0.2 && K <= 0.5 && Lr(k) < 0.7 ? br((1 - K) / 3, 0.25, 0.6) : 0, se = fr(e, x, "aqi") || 0, ae = fr(e, x, "uv");
    return { x: m, m: x, alt: k, cloud: M, precip: S, L: Lr(k), wet: N, snow: Q, frost: O, aqi: se, uv: ae, fog: [-50, -25, 0, 25, 50].filter((q) => wr(e, x + q).sky === "fog").length / 5, hour: L };
  }), o = (p) => i[Math.max(0, Math.min(i.length - 1, Math.floor(p / Vr)))], l = n.flatMap((p) => [p.x, p.x + p.w]).filter((p) => !r.some((w) => p > w.x - 40 && p < w.x + w.w + 40)), c = [
    ...new Set(
      Array.from({ length: 12 }, (p, w) => 250 + w * 240).filter((p) => !r.some((w) => p > w.x - 20 && p < w.x + w.w + 20)).map((p) => l.reduce((w, m) => Math.abs(m - p) < Math.abs(w - p) ? m : w, l[0]))
    )
  ], u = qv.map((p) => {
    const w = n.find((m) => m.fav && p > m.x - 60 && p < m.x + m.w);
    return w ? w.x + w.w + 10 : p;
  }), f = (p, w) => /* @__PURE__ */ a.jsx("linearGradient", { id: p, x1: "0", y1: "0", x2: "1", y2: "0", children: i.map((m, x) => {
    const [k, M] = w(m);
    return /* @__PURE__ */ a.jsx("stop", { offset: (m.x + Vr / 2) / ce, stopColor: k, stopOpacity: M }, x);
  }) }), h = t <= 2 || t === 11 ? null : t <= 4 ? ["#9cc76a", "#f2c6d4"] : t <= 7 ? ["#4e8a3a", "#6aa548"] : t <= 9 ? ["#d98a2a", "#c4522a"] : ["#b8742a", "#8a5a2a"], d = e.hours.reduce((p, w) => w.sunAlt > p.sunAlt ? w : p), g = e.hours.filter((p) => Lr(p.sunAlt) < 0.15 && p.moonAlt > 8), y = g.length ? g.reduce((p, w) => w.moonAlt > p.moonAlt ? w : p) : null;
  return /* @__PURE__ */ a.jsxs("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: `0 0 ${ce} ${$e}`, preserveAspectRatio: "none", children: [
    /* @__PURE__ */ a.jsxs("defs", { children: [
      f("skyTop", (p) => [Qr(tc(p.alt, p.cloud, p.precip)[0]), 1]),
      f("skyLow", (p) => [Qr(tc(p.alt, p.cloud, p.precip)[1]), 1]),
      f("night", (p) => ["#0a1030", (1 - p.L) * 0.55]),
      f("dim", (p) => ["#2a3040", p.L > 0.2 && (p.cloud > 60 || p.precip > 0.2) ? Math.min(0.28, (p.cloud - 60) / 160 + p.precip * 0.05) : 0]),
      f("wet", (p) => ["#1a2230", p.wet * 0.35]),
      f("frost", (p) => ["#dfeefa", p.frost]),
      f("snow", (p) => ["#f4f7fb", p.snow > 0.05 ? 0.5 + p.snow * 0.5 : 0]),
      f("fog", (p) => ["#d8dde2", p.fog * 0.42]),
      f("haze", (p) => ["#b89a62", br((p.aqi - 50) / 200) * 0.5]),
      f("glare", (p) => ["#fff4c4", br((p.uv - 5) / 6) * 0.35 * p.L]),
      /* @__PURE__ */ a.jsxs("linearGradient", { id: "fadeDown", x1: "0", y1: "0", x2: "0", y2: "1", children: [
        /* @__PURE__ */ a.jsx("stop", { offset: "0.15", stopColor: "#000" }),
        /* @__PURE__ */ a.jsx("stop", { offset: "1", stopColor: "#fff" })
      ] }),
      /* @__PURE__ */ a.jsxs("g", { id: "fgArt", children: [
        fg(n, r).map((p, w) => /* @__PURE__ */ a.jsx(f3, { x: p, leaves: h, seed: w }, `t${w}`)),
        c.map((p) => /* @__PURE__ */ a.jsxs("g", { children: [
          /* @__PURE__ */ a.jsx("rect", { x: p - 3, y: Zr, width: 6, height: T + 14 - Zr, fill: "#2c3036" }),
          /* @__PURE__ */ a.jsx("path", { d: `M${p},${Zr + 5} q24,-10 40,4`, stroke: "#2c3036", strokeWidth: 5, fill: "none" }),
          /* @__PURE__ */ a.jsx("rect", { x: p + 30, y: Zr + 6, width: 22, height: 9, rx: 3, fill: "#3a3f46" })
        ] }, `l${p}`)),
        r.filter(hg).map((p) => /* @__PURE__ */ a.jsx(h3, { x: p.x - 14 }, `s${p.street}`))
      ] }),
      /* @__PURE__ */ a.jsx("filter", { id: "whiten", x: "0", y: "0", width: "1", height: "1", children: /* @__PURE__ */ a.jsx("feColorMatrix", { type: "matrix", values: "0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1 0" }) }),
      /* @__PURE__ */ a.jsx("mask", { id: "fgMask", maskUnits: "userSpaceOnUse", x: 0, y: 0, width: ce, height: $e, children: /* @__PURE__ */ a.jsx("use", { href: "#fgArt", filter: "url(#whiten)" }) }),
      /* @__PURE__ */ a.jsx("mask", { id: "toHorizon", children: /* @__PURE__ */ a.jsx("rect", { x: 0, y: 0, width: ce, height: Et, fill: "url(#fadeDown)" }) }),
      /* @__PURE__ */ a.jsxs("radialGradient", { id: "glow", children: [
        /* @__PURE__ */ a.jsx("stop", { offset: "0", stopColor: "#ffd88a", stopOpacity: 0.55 }),
        /* @__PURE__ */ a.jsx("stop", { offset: "1", stopColor: "#ffd88a", stopOpacity: 0 })
      ] }),
      /* @__PURE__ */ a.jsxs("radialGradient", { id: "sunglow", children: [
        /* @__PURE__ */ a.jsx("stop", { offset: "0", stopColor: "#fff6c8", stopOpacity: 0.7 }),
        /* @__PURE__ */ a.jsx("stop", { offset: "1", stopColor: "#fff6c8", stopOpacity: 0 })
      ] })
    ] }),
    /* @__PURE__ */ a.jsx("rect", { x: 0, y: 0, width: ce, height: Et, fill: "url(#skyTop)" }),
    /* @__PURE__ */ a.jsx("rect", { x: 0, y: 0, width: ce, height: Et, fill: "url(#skyLow)", mask: "url(#toHorizon)" }),
    Array.from({ length: 260 }, (p, w) => {
      const m = s() * ce, x = s() * 420, k = o(m), M = (1 - k.L * 3) * (1 - k.cloud / 100);
      return M > 0.08 ? /* @__PURE__ */ a.jsx("rect", { x: m, y: x, width: 2.5, height: 2.5, fill: "#fff", opacity: Math.min(0.9, M * (0.4 + s() * 0.6)) }, w) : null;
    }),
    d.sunAlt > 2 && /* @__PURE__ */ a.jsxs("g", { opacity: 1 - d.cloud / 100 * 0.92, children: [
      /* @__PURE__ */ a.jsx("circle", { cx: vr(d.hour * 60 + 30), cy: 560 - d.sunAlt * 8, r: 90, fill: "url(#sunglow)" }),
      /* @__PURE__ */ a.jsx("circle", { cx: vr(d.hour * 60 + 30), cy: 560 - d.sunAlt * 8, r: 34, fill: "#fff1b0" })
    ] }),
    y && e.moonLit > 0.04 && /* @__PURE__ */ a.jsxs("g", { opacity: 1 - y.cloud / 100 * 0.9, children: [
      /* @__PURE__ */ a.jsx("circle", { cx: vr(y.hour * 60 + 30), cy: 480 - y.moonAlt * 5, r: 24, fill: "#e8e6dc" }),
      e.moonLit < 0.97 && /* @__PURE__ */ a.jsx(
        "circle",
        {
          cx: vr(y.hour * 60 + 30) + (e.waxing ? -1 : 1) * 48 * e.moonLit,
          cy: 480 - y.moonAlt * 5,
          r: 24,
          fill: Qr(tc(y.sunAlt, 0, 0)[0]),
          opacity: 0.92
        }
      )
    ] }),
    e.hours.map((p) => {
      const w = Math.round(p.cloud / 100 * 4), m = Lr(p.sunAlt), x = p.sky === "rain" || p.sky === "storm" || p.sky === "snow" ? 0.35 : p.sky === "drizzle" ? 0.2 : 0, k = Er(Er(ct("#2a2f3a"), ct("#f4f6f8"), m), ct("#5a606a"), x * Math.max(0.4, m));
      return Array.from({ length: w }, (M, S) => {
        const L = vr(p.hour * 60) + s() * Qv, z = 90 + s() * 260, N = 0.7 + s() * 0.7;
        return /* @__PURE__ */ a.jsxs("g", { opacity: 0.55 + p.cloud / 100 * 0.4, children: [
          /* @__PURE__ */ a.jsx("ellipse", { cx: L, cy: z, rx: 70 * N, ry: 24 * N, fill: Qr(k) }),
          /* @__PURE__ */ a.jsx("ellipse", { cx: L - 30 * N, cy: z - 14 * N, rx: 36 * N, ry: 24 * N, fill: Qr(k) }),
          /* @__PURE__ */ a.jsx("ellipse", { cx: L + 22 * N, cy: z - 20 * N, rx: 42 * N, ry: 30 * N, fill: Qr(Er(k, [255, 255, 255], 0.12 * m)) })
        ] }, `c${p.hour}-${S}`);
      });
    }),
    /* @__PURE__ */ a.jsx(t3, {}),
    r.map((p) => /* @__PURE__ */ a.jsx("rect", { x: p.x, y: T - 120, width: p.w, height: 120, fill: "#56606a", opacity: 0.6 }, p.street)),
    n.map((p) => /* @__PURE__ */ a.jsx(u3, { b: p }, p.x)),
    /* @__PURE__ */ a.jsx("rect", { x: 0, y: T, width: ce, height: Et - T, fill: "#a9a59c" }),
    Array.from({ length: ce / 64 }, (p, w) => /* @__PURE__ */ a.jsx("rect", { x: w * 64, y: T, width: 2, height: Et - T, fill: "#8e8a82" }, `j${w}`)),
    r.map((p) => /* @__PURE__ */ a.jsxs("g", { children: [
      /* @__PURE__ */ a.jsx("rect", { x: p.x, y: T, width: p.w, height: Et - T, fill: "#4a4c50" }),
      Array.from({ length: Math.floor(p.w / 22) }, (w, m) => /* @__PURE__ */ a.jsx("rect", { x: p.x + 6 + m * 22, y: T + 8, width: 11, height: Et - T - 16, fill: "#e8e6de", opacity: 0.85 }, m))
    ] }, `x${p.street}`)),
    /* @__PURE__ */ a.jsx("rect", { x: 0, y: Et, width: ce, height: 12, fill: "#c4c0b6" }),
    /* @__PURE__ */ a.jsx("rect", { x: 0, y: Et + 12, width: ce, height: $e - Et - 12, fill: "#3a3c40" }),
    Array.from({ length: ce / 120 }, (p, w) => /* @__PURE__ */ a.jsx("rect", { x: w * 120 + 20, y: 866, width: 60, height: 6, fill: "#e8d36a", opacity: 0.8 }, `d${w}`)),
    /* @__PURE__ */ a.jsx(o3, { buildings: n }),
    u.map((p) => /* @__PURE__ */ a.jsx(n3, { x: p }, `b${p}`)),
    /* @__PURE__ */ a.jsx(s3, { x: Xv }),
    /* @__PURE__ */ a.jsx(i3, { x: Qa }),
    /* @__PURE__ */ a.jsx(a3, { x: e3 }),
    /* @__PURE__ */ a.jsx("rect", { x: 0, y: 0, width: ce, height: T, fill: "url(#glare)" }),
    /* @__PURE__ */ a.jsx("rect", { x: 0, y: 0, width: ce, height: $e, fill: "url(#night)" }),
    /* @__PURE__ */ a.jsx("rect", { x: 0, y: 0, width: ce, height: $e, fill: "url(#dim)" }),
    (() => {
      const p = o(Tt);
      return p.L > 0.5 ? null : /* @__PURE__ */ a.jsxs("g", { opacity: 1 - p.L * 2, children: [
        /* @__PURE__ */ a.jsx("circle", { cx: Tt, cy: 98, r: 4, fill: "#ff4030" }),
        /* @__PURE__ */ a.jsx("circle", { cx: Tt, cy: 98, r: 14, fill: "#ff4030", opacity: 0.25 }),
        /* @__PURE__ */ a.jsx("rect", { x: Tt - 20, y: 336, width: 40, height: 4, fill: "#d8a8ff", opacity: 0.7 })
      ] });
    })(),
    (() => {
      const p = u.find((w) => o(w).L < 0.25);
      return p === void 0 ? null : /* @__PURE__ */ a.jsx(r3, { x: p });
    })(),
    n.map((p) => /* @__PURE__ */ a.jsx(d3, { b: p, at: o }, `w${p.x}`)),
    /* @__PURE__ */ a.jsx("use", { href: "#fgArt" }),
    /* @__PURE__ */ a.jsx("rect", { x: 0, y: 0, width: ce, height: $e, fill: "url(#night)", mask: "url(#fgMask)" }),
    /* @__PURE__ */ a.jsx("rect", { x: 0, y: 0, width: ce, height: $e, fill: "url(#dim)", mask: "url(#fgMask)" }),
    c.map((p) => {
      const w = o(p + 40);
      return w.L > 0.45 ? null : /* @__PURE__ */ a.jsxs("g", { opacity: 1 - w.L * 2, children: [
        /* @__PURE__ */ a.jsx("ellipse", { cx: p + 41, cy: T + 40, rx: 110, ry: 34, fill: "url(#glow)" }),
        /* @__PURE__ */ a.jsx("circle", { cx: p + 41, cy: Zr + 20, r: 46, fill: "url(#glow)" }),
        /* @__PURE__ */ a.jsx("rect", { x: p + 32, y: Zr + 14, width: 18, height: 4, fill: "#ffe7a8" })
      ] }, `g${p}`);
    }),
    /* @__PURE__ */ a.jsx("rect", { x: 0, y: T, width: ce, height: $e - T, fill: "url(#wet)" }),
    /* @__PURE__ */ a.jsx("rect", { x: 0, y: T, width: ce, height: Et + 12 - T, fill: "url(#frost)" }),
    /* @__PURE__ */ a.jsx("rect", { x: 0, y: T - 2, width: ce, height: Et + 12 - T, fill: "url(#snow)" }),
    i.map((p, w) => p.snow > 0.3 ? /* @__PURE__ */ a.jsx("rect", { x: p.x, y: Et + 4, width: Vr, height: 14 * p.snow, rx: 4, fill: "#eef2f8" }, `sb${w}`) : null),
    Array.from({ length: 30 }, (p, w) => {
      const m = 40 + w * 97 + w % 3 * 13, x = o(m);
      return x.wet < 0.3 ? null : /* @__PURE__ */ a.jsx("ellipse", { cx: m, cy: T + 60 + w % 4 * 9, rx: 34, ry: 5, fill: x.L > 0.4 ? "#cfe0ef" : "#ffd88a", opacity: 0.35 * x.wet }, `pd${w}`);
    }),
    n.map((p) => {
      const w = o(p.x + p.w / 2);
      return w.snow < 0.1 ? null : /* @__PURE__ */ a.jsxs("g", { opacity: 0.6 + w.snow * 0.4, children: [
        /* @__PURE__ */ a.jsx("rect", { x: p.x - 4, y: T - p.h - 8, width: p.w + 8, height: 10, rx: 4, fill: "#f4f7fb" }),
        p.awning && /* @__PURE__ */ a.jsx("rect", { x: p.x + 6, y: T - 157, width: p.w - 12, height: 6, rx: 3, fill: "#f4f7fb" })
      ] }, `sr${p.x}`);
    }),
    /* @__PURE__ */ a.jsx("rect", { x: 0, y: 0, width: ce, height: $e, fill: "url(#fog)" }),
    /* @__PURE__ */ a.jsx("rect", { x: 0, y: 0, width: ce, height: $e, fill: "url(#haze)" })
  ] });
}
function c3({ b: e }) {
  const t = T - e.h, n = T - 150, r = Math.max(3, Math.round((e.w - 16) / 34)), s = (e.w - 16) / r;
  return /* @__PURE__ */ a.jsxs("g", { children: [
    /* @__PURE__ */ a.jsx("rect", { x: e.x, y: t, width: e.w, height: e.h, fill: "#b0643c" }),
    Array.from({ length: Math.floor((n - t) / 9) }, (i, o) => /* @__PURE__ */ a.jsx("rect", { x: e.x, y: t + 8 + o * 9, width: e.w, height: 1.5, fill: "#8a4a2a", opacity: 0.55 }, o)),
    /* @__PURE__ */ a.jsx("rect", { x: e.x - 3, y: t - 6, width: e.w + 6, height: 10, fill: "#2e2e30" }),
    /* @__PURE__ */ a.jsx("rect", { x: e.x + 8, y: n, width: e.w - 16, height: 124, fill: "#2a3440" }),
    /* @__PURE__ */ a.jsx("rect", { x: e.x + 8, y: n, width: e.w - 16, height: 124, fill: "#a9c4d4", opacity: 0.3 }),
    Array.from({ length: r }, (i, o) => {
      const l = e.x + 8 + s * (o + 0.5);
      return /* @__PURE__ */ a.jsxs("g", { children: [
        /* @__PURE__ */ a.jsx("rect", { x: l - 12, y: T - 64, width: 24, height: 8, fill: "#5a5a60" }),
        /* @__PURE__ */ a.jsx("rect", { x: l - 16, y: T - 78, width: 6, height: 52, fill: "#3a3a40" }),
        /* @__PURE__ */ a.jsx("line", { x1: l, y1: n, x2: l, y2: n + 22, stroke: "#2a2a2a", strokeWidth: 1.5 }),
        /* @__PURE__ */ a.jsx("path", { d: `M${l - 9},${n + 32} Q${l},${n + 18} ${l + 9},${n + 32} Z`, fill: "#c8302a" }),
        /* @__PURE__ */ a.jsx("rect", { x: l - 9, y: n + 30, width: 18, height: 3, fill: "#f4efe2" })
      ] }, o);
    }),
    Array.from({ length: r + 1 }, (i, o) => /* @__PURE__ */ a.jsx("rect", { x: e.x + 6 + s * o, y: n, width: 4, height: 124, fill: "#1e1e22" }, `m${o}`)),
    /* @__PURE__ */ a.jsx("rect", { x: e.x + 6, y: n - 3, width: e.w - 12, height: 5, fill: "#1e1e22" }),
    /* @__PURE__ */ a.jsx("path", { d: `M${e.x + 20},${T - 30} L${e.x + 56},${n + 6} L${e.x + 66},${n + 6} L${e.x + 30},${T - 30} Z`, fill: "#fff", opacity: 0.16 }),
    /* @__PURE__ */ a.jsx("rect", { x: e.x, y: T - 26, width: e.w, height: 26, fill: "#8a3a2a" }),
    Array.from(
      { length: 3 },
      (i, o) => Array.from({ length: Math.ceil(e.w / 22) }, (l, c) => /* @__PURE__ */ a.jsx("rect", { x: e.x + c * 22 + o % 2 * 11, y: T - 26 + o * 9, width: 20, height: 1.2, fill: "#c2a08a", opacity: 0.5 }, `${o}-${c}`))
    ),
    /* @__PURE__ */ a.jsx("rect", { x: e.x + 18, y: t + 30, width: e.w - 36, height: 52, fill: "#f7f6f2", stroke: "#151515", strokeWidth: 4 })
  ] });
}
function u3({ b: e }) {
  const t = lt(e.seed), n = T - e.h;
  if (e.fav === "burgershack") return /* @__PURE__ */ a.jsx(c3, { b: e });
  if (e.station)
    return /* @__PURE__ */ a.jsxs("g", { children: [
      /* @__PURE__ */ a.jsx("rect", { x: e.x, y: n, width: e.w, height: e.h, fill: "#8fa3ad" }),
      /* @__PURE__ */ a.jsx("rect", { x: e.x, y: n, width: e.w, height: 18, fill: "#2b2f36" }),
      /* @__PURE__ */ a.jsx("rect", { x: e.x + 10, y: n + 30, width: e.w - 20, height: e.h - 30, fill: "#5d7380" }),
      Array.from({ length: Math.floor((e.w - 20) / 30) }, (o, l) => /* @__PURE__ */ a.jsx("rect", { x: e.x + 10 + l * 30, y: n + 30, width: 3, height: e.h - 30, fill: "#2b2f36" }, l)),
      /* @__PURE__ */ a.jsx("rect", { x: e.x + 14, y: n - 34, width: e.w - 28, height: 26, fill: "#1e2125" }),
      /* @__PURE__ */ a.jsx("rect", { x: e.x + 14, y: n - 8, width: e.w - 28, height: 4, fill: "#da251d" })
    ] });
  const r = Math.max(1, Math.floor((e.h - 195) / 74)), s = Math.max(2, Math.floor((e.w - 24) / 44)), i = (e.w - 24) / s;
  return /* @__PURE__ */ a.jsxs("g", { children: [
    /* @__PURE__ */ a.jsx("rect", { x: e.x, y: n, width: e.w, height: e.h, fill: e.facade }),
    /* @__PURE__ */ a.jsx("rect", { x: e.x - 3, y: n, width: e.w + 6, height: 12, fill: "#3a2e28", opacity: 0.55 }),
    /* @__PURE__ */ a.jsx("rect", { x: e.x, y: n + 12, width: e.w, height: 4, fill: "#000", opacity: 0.15 }),
    Array.from(
      { length: r },
      (o, l) => Array.from({ length: s }, (c, u) => {
        const f = e.x + 12 + u * i + (i - 24) / 2, h = n + 34 + l * 74;
        return /* @__PURE__ */ a.jsxs("g", { children: [
          /* @__PURE__ */ a.jsx("rect", { x: f - 3, y: h - 3, width: 30, height: 50, fill: "#000", opacity: 0.18 }),
          /* @__PURE__ */ a.jsx("rect", { x: f, y: h, width: 24, height: 44, fill: "#3a4654" }),
          /* @__PURE__ */ a.jsx("rect", { x: f, y: h, width: 24, height: 44, fill: "#9fb6c6", opacity: 0.25 + t() * 0.2 }),
          /* @__PURE__ */ a.jsx("rect", { x: f + 11, y: h, width: 2, height: 44, fill: e.facade, opacity: 0.8 })
        ] }, `${l}-${u}`);
      })
    ),
    /* @__PURE__ */ a.jsx("rect", { x: e.x + 6, y: T - 192, width: e.w - 12, height: 38, fill: e.sign }),
    /* @__PURE__ */ a.jsx("rect", { x: e.x + 6, y: T - 192, width: e.w - 12, height: 3, fill: "#000", opacity: 0.2 }),
    e.awning && /* @__PURE__ */ a.jsxs("g", { children: [
      Array.from({ length: Math.floor((e.w - 12) / 16) }, (o, l) => /* @__PURE__ */ a.jsx("rect", { x: e.x + 6 + l * 16, y: T - 154, width: 16, height: 22, fill: l % 2 ? e.awning[1] : e.awning[0] }, l)),
      /* @__PURE__ */ a.jsx("rect", { x: e.x + 6, y: T - 132, width: e.w - 12, height: 4, fill: "#000", opacity: 0.25 })
    ] }),
    /* @__PURE__ */ a.jsx("rect", { x: e.x + 12, y: T - 126, width: e.w - 58, height: 112, fill: "#2a3440" }),
    /* @__PURE__ */ a.jsx("rect", { x: e.x + 12, y: T - 126, width: e.w - 58, height: 112, fill: "#a9c4d4", opacity: 0.35 }),
    /* @__PURE__ */ a.jsx("path", { d: `M${e.x + 22},${T - 20} L${e.x + 60},${T - 120} L${e.x + 70},${T - 120} L${e.x + 32},${T - 20} Z`, fill: "#fff", opacity: 0.18 }),
    e.fav === "gouter" ? [0, 1].map(
      (o) => Array.from({ length: Math.floor((e.w - 70) / 18) }, (l, c) => /* @__PURE__ */ a.jsx("ellipse", { cx: e.x + 24 + c * 18, cy: T - 70 + o * 30, rx: 7, ry: 4.5, fill: ["#d9a05a", "#b8743a", "#f2d7a0", "#e3a0b0"][(c + o) % 4] }, `${o}-${c}`))
    ) : e.fav ? Array.from({ length: Math.floor((e.w - 70) / 14) }, (o, l) => /* @__PURE__ */ a.jsx("circle", { cx: e.x + 22 + l * 14, cy: T - 40 - l % 2 * 8, r: 6, fill: e.fav === "ambrosia" ? ["#4e8a3a", "#6aa548", "#8a5a2a"][l % 3] : ["#c8302a", "#f0a030", "#6aa548", "#e8c62a"][l % 4] }, l)) : Array.from({ length: 4 }, (o, l) => /* @__PURE__ */ a.jsx("rect", { x: e.x + 20 + l * ((e.w - 74) / 4), y: T - 48 - t() * 26, width: (e.w - 74) / 4 - 8, height: 34, fill: ["#c4522a", "#e2b84a", "#5a8a6a", "#7a5aa8"][(e.seed + l) % 4], opacity: 0.5 }, l)),
    /* @__PURE__ */ a.jsx("rect", { x: e.x + e.w - 40, y: T - 136, width: 30, height: 136, fill: "#3a2a22" }),
    /* @__PURE__ */ a.jsx("rect", { x: e.x + e.w - 36, y: T - 128, width: 22, height: 64, fill: "#a9c4d4", opacity: 0.35 }),
    /* @__PURE__ */ a.jsx("rect", { x: e.x + 12, y: T - 14, width: e.w - 58, height: 14, fill: e.facade })
  ] });
}
function d3({ b: e, at: t }) {
  const n = lt(e.seed + 1), r = t(e.x + e.w / 2), s = 1 - r.L, i = r.m / 60, o = i >= 7 && i < 22, l = T - e.h, c = [];
  if (e.station)
    return s > 0.25 && c.push(/* @__PURE__ */ a.jsx("rect", { x: e.x + 10, y: l + 30, width: e.w - 20, height: e.h - 30, fill: "#ffe7a8", opacity: 0.55 * s }, "st")), /* @__PURE__ */ a.jsx("g", { children: c });
  if (e.fav === "burgershack")
    return s > 0.25 && (i >= 10 || i < 1) && (c.push(/* @__PURE__ */ a.jsx("rect", { x: e.x + 8, y: T - 150, width: e.w - 16, height: 124, fill: "#ffd28a", opacity: 0.6 * s }, "bg")), c.push(/* @__PURE__ */ a.jsx("rect", { x: e.x + 18, y: l + 30, width: e.w - 36, height: 52, fill: "#fffbe8", opacity: 0.35 * s }, "bs"))), /* @__PURE__ */ a.jsx("g", { children: c });
  s > 0.25 && o && (c.push(/* @__PURE__ */ a.jsx("rect", { x: e.x + 12, y: T - 126, width: e.w - 58, height: 112, fill: "#ffd88a", opacity: 0.75 * s }, "sf")), c.push(/* @__PURE__ */ a.jsx("rect", { x: e.x + 6, y: T - 192, width: e.w - 12, height: 38, fill: "#ffe7a8", opacity: 0.2 * s }, "sg")));
  const u = Math.max(1, Math.floor((e.h - 195) / 74)), f = Math.max(2, Math.floor((e.w - 24) / 44)), h = (e.w - 24) / f;
  for (let d = 0; d < u; d++)
    for (let g = 0; g < f; g++) {
      const y = e.x + 12 + g * h + (h - 24) / 2, p = l + 34 + d * 74, w = n() < (i >= 1 && i < 6 ? 0.12 : 0.55);
      s > 0.3 && w && c.push(/* @__PURE__ */ a.jsx("rect", { x: y, y: p, width: 24, height: 44, fill: "#ffcf7a", opacity: 0.85 * s }, `${d}-${g}`)), r.frost > 0 && c.push(/* @__PURE__ */ a.jsx("path", { d: `M${y},${p + 44} l0,-14 q6,8 14,14 Z M${y + 24},${p} l0,12 q-6,-6 -12,-12 Z`, fill: "#f2f8ff", opacity: r.frost }, `f${d}-${g}`));
    }
  return /* @__PURE__ */ a.jsx("g", { children: c });
}
function f3({ x: e, leaves: t, seed: n }) {
  const r = lt(n + 50);
  return /* @__PURE__ */ a.jsxs("g", { children: [
    /* @__PURE__ */ a.jsx("rect", { x: e - 16, y: T + 4, width: 32, height: 10, fill: "#5a4a3a" }),
    /* @__PURE__ */ a.jsx("path", { d: `M${e - 4},${T + 6} L${e - 3},${T - 150} L${e + 3},${T - 150} L${e + 4},${T + 6} Z`, fill: "#4a3628" }),
    /* @__PURE__ */ a.jsx("path", { d: `M${e},${T - 120} L${e - 40},${T - 190} M${e},${T - 140} L${e + 36},${T - 200} M${e},${T - 150} L${e - 6},${T - 230}`, stroke: "#4a3628", strokeWidth: 5 }),
    t && Array.from({ length: 9 }, (s, i) => /* @__PURE__ */ a.jsx("circle", { cx: e + (r() - 0.5) * 120, cy: T - 200 + (r() - 0.5) * 80, r: 26 + r() * 18, fill: t[i % 2], opacity: 0.92 }, i))
  ] });
}
function h3({ x: e }) {
  return /* @__PURE__ */ a.jsxs("g", { children: [
    /* @__PURE__ */ a.jsx("rect", { x: e - 3, y: T - 300, width: 6, height: 310, fill: "#55595f" }),
    pg.map((t) => /* @__PURE__ */ a.jsx("rect", { x: e - t.w / 2, y: t.y, width: t.w, height: 32, rx: 3, fill: "#1d4f91", stroke: "#f4f4f4", strokeWidth: 2 }, t.text))
  ] });
}
function fg(e, t) {
  return Array.from({ length: 12 }, (n, r) => 130 + r * 240).filter(
    (n) => !t.some((r) => n > r.x - 30 && n < r.x + r.w + 30) && !e.some((r) => (r.fav || r.station || Jv.has(r.shop ?? "")) && n > r.x - 50 && n < r.x + r.w + 50)
  );
}
const p3 = (e) => !(e <= 2 || e === 11), hg = (e) => e.street === "EGLINTON AVE E", pg = [{ text: "EGLINTON AVE", y: T - 300, w: 172 }];
function m3({ month: e }) {
  const { buildings: t, corners: n } = dg(), r = p3(e) ? fg(t, n) : [], s = "Arial, Helvetica, sans-serif", i = (o, l, c, u = 0.62) => o.length * l * u > c ? { textLength: c, lengthAdjust: "spacingAndGlyphs" } : {};
  return /* @__PURE__ */ a.jsxs("svg", { className: "street-labels", viewBox: `0 0 ${ce} ${$e}`, preserveAspectRatio: "none", "aria-hidden": !0, children: [
    t.map((o) => {
      if (o.fav === "burgershack") {
        const f = T - o.h, h = f + 58, d = o.x + o.w / 2, g = (o.w - 36) / 2 - 30, y = (p, w, m) => /* @__PURE__ */ a.jsx("text", { x: w, y: h + 11, textAnchor: m, fill: "#151515", fontFamily: "Impact, 'Arial Black', sans-serif", fontSize: 30, letterSpacing: 0.5, ...i(p, 30, g, 0.5), children: p });
        return /* @__PURE__ */ a.jsxs("g", { children: [
          /* @__PURE__ */ a.jsx("text", { x: o.x + 24, y: f + 41, fill: "#151515", fontFamily: s, fontWeight: 700, fontSize: 9, children: "THE" }),
          y("BURGER", d - 22, "end"),
          y("SHACK", d + 22, "start"),
          /* @__PURE__ */ a.jsx("path", { d: `M${d - 18},${h + 2} A18,18 0 0 1 ${d + 18},${h + 2} Z`, fill: "#f2d23a" }),
          Array.from({ length: 7 }, (p, w) => {
            const m = Math.PI * (1 + (w + 0.5) / 7);
            return /* @__PURE__ */ a.jsx("line", { x1: d + Math.cos(m) * 10, y1: h + 2 + Math.sin(m) * 10, x2: d + Math.cos(m) * 20, y2: h + 2 + Math.sin(m) * 20, stroke: "#e8a82a", strokeWidth: 2 }, w);
          }),
          /* @__PURE__ */ a.jsx("ellipse", { cx: d, cy: h - 2, rx: 14, ry: 7, fill: "#f08a9a" }),
          /* @__PURE__ */ a.jsx("path", { d: `M${d - 13},${h + 4} Q${d},${h - 6} ${d + 13},${h + 4} Z`, fill: "#d8963a" }),
          /* @__PURE__ */ a.jsx("rect", { x: d - 13, y: h + 4, width: 26, height: 3, fill: "#5aa040" }),
          /* @__PURE__ */ a.jsx("rect", { x: d - 13, y: h + 7, width: 26, height: 5, rx: 2, fill: "#4a2a1a" }),
          /* @__PURE__ */ a.jsx("rect", { x: d - 13, y: h + 12, width: 26, height: 5, rx: 2, fill: "#d8963a" }),
          /* @__PURE__ */ a.jsx("rect", { x: o.x + 24, y: T - 120, width: 38, height: 16, rx: 4, fill: "#1a0a0a", stroke: "#ff3a2a", strokeWidth: 1.5 }),
          /* @__PURE__ */ a.jsx("text", { x: o.x + 43, y: T - 108, textAnchor: "middle", fill: "#ff5a3a", fontFamily: s, fontWeight: 700, fontSize: 11, children: "OPEN" })
        ] }, o.x);
      }
      if (o.station)
        return /* @__PURE__ */ a.jsx("text", { x: o.x + o.w / 2, y: T - o.h - 13, textAnchor: "middle", fill: "#fff", fontFamily: s, fontWeight: 700, fontSize: 19, ...i("EGLINTON STATION", 19, o.w - 36), children: "EGLINTON STATION" }, o.x);
      const l = o.fav === "gouter", c = l ? 30 : 25, u = Math.min(o.w - 30, (o.shop ?? "").length * c * 0.68) / 2;
      return r.some((f) => Math.abs(f - (o.x + o.w / 2)) < u + 40) ? null : /* @__PURE__ */ a.jsxs("g", { children: [
        /* @__PURE__ */ a.jsx(
          "text",
          {
            x: o.x + o.w / 2,
            y: T - 163,
            textAnchor: "middle",
            fill: l ? "#f8e6dc" : "#f6f1e4",
            fontFamily: l ? "Georgia, serif" : o.fav ? s : "Georgia, serif",
            fontStyle: l ? "italic" : void 0,
            fontWeight: 700,
            fontSize: c,
            letterSpacing: l ? 0 : 1,
            ...i(o.shop ?? "", c, o.w - 30, l ? 0.55 : 0.68),
            children: o.shop
          }
        ),
        o.fav === "ambrosia" && /* @__PURE__ */ a.jsx("text", { x: o.x + 12 + (o.w - 58) / 2, y: T - 108, textAnchor: "middle", fill: "#f4efe2", fontFamily: s, fontWeight: 700, fontSize: 14, letterSpacing: 2, opacity: 0.92, children: "NATURAL FOODS" })
      ] }, o.x);
    }),
    n.filter(hg).map(
      (o) => pg.map((l) => /* @__PURE__ */ a.jsx("text", { x: o.x - 14, y: l.y + 23, textAnchor: "middle", fill: "#fff", fontFamily: s, fontWeight: 700, fontSize: 19, ...i(l.text, 19, l.w - 12, 0.66), children: l.text }, o.street + l.text))
    ),
    /* @__PURE__ */ a.jsx("text", { x: Qa, y: T - 161, textAnchor: "middle", fill: "#fff", fontFamily: s, fontWeight: 700, fontSize: 13, children: "TTC" }),
    /* @__PURE__ */ a.jsx("text", { x: Qa, y: T - 136, textAnchor: "middle", fill: "#da251d", fontFamily: s, fontWeight: 700, fontSize: 19, children: "32" }),
    /* @__PURE__ */ a.jsx("text", { x: Qa, y: T - 123, textAnchor: "middle", fill: "#222", fontFamily: s, fontWeight: 700, fontSize: 7.5, children: "EGLINTON" })
  ] });
}
const g3 = 15e4, pp = 42e3, y3 = 9e3, On = 3, va = 2, x3 = 30 * 6e4, k3 = 250, ba = () => {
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
function w3({ nobody: e = !1 } = {}) {
  const t = Mt(), n = t.t.street, r = t.lang === "de" ? "de-DE" : "en-CA", s = W1(), [i, o] = R.useState(null), [l, c] = R.useState(!1), [u, f] = R.useState(null), [h, d] = R.useState({}), [g, y] = R.useState(ba), [p, w] = R.useState(null), [m, x] = R.useState({
    min: ba(),
    outfit: "office",
    shades: !1,
    hat: !1,
    mask: !1
  }), [k, M] = R.useState([]), [S, L] = R.useState(null), z = R.useRef(null), N = R.useRef(null), Q = R.useRef(null), K = R.useRef(null), O = R.useRef(null), se = R.useRef(null), ae = R.useRef(null), q = R.useRef(null);
  R.useEffect(() => {
    let j = new AbortController();
    const I = () => {
      j.abort(), j = new AbortController(), Rv(j.signal).then((te) => {
        o(te), c(!1);
      }).catch((te) => (te == null ? void 0 : te.name) !== "AbortError" && c(!0));
    };
    I();
    const U = window.setInterval(I, x3), Z = window.setInterval(() => y(ba()), 6e4);
    return () => {
      j.abort(), window.clearInterval(U), window.clearInterval(Z);
    };
  }, []);
  const C = R.useRef(!1);
  R.useEffect(() => {
    const j = N.current;
    !j || !u || C.current || j.scrollWidth <= j.clientWidth || (C.current = !0, j.scrollLeft = g / 1440 * j.scrollWidth - j.clientWidth / 2);
  }, [u, g]), R.useEffect(() => {
    if (!i || s) return;
    let j = !0;
    const I = Number(i.date.slice(5, 7)) - 1;
    return cs(/* @__PURE__ */ a.jsx(l3, { day: i, month: I }), {
      width: ce / On,
      height: $e / On,
      alpha: "binary"
    }).then((U) => j && f(U)), () => {
      j = !1;
    };
  }, [i, s]);
  const F = (j, I) => `${j.outfit}-${j.shades}-${j.hat}-${j.mask}-${I}`;
  R.useEffect(() => {
    if (![0, 1, 2, 3].map((Z) => F(m, Z)).filter((Z) => !h[Z]).length || s || e) return;
    let I = !0;
    const U = m;
    return Promise.all(
      [0, 1, 2, 3].map(
        (Z) => cs(/* @__PURE__ */ a.jsx(Hv, { outfit: U.outfit, frame: Z, shades: U.shades, hat: U.hat, mask: U.mask }), {
          width: og / va,
          height: lg / va,
          alpha: "binary"
        })
      )
    ).then((Z) => {
      I && d((te) => ({
        ...te,
        ...Object.fromEntries(Z.map((pe, tt) => [F(U, tt), pe]))
      }));
    }), () => {
      I = !1;
    };
  }, [m.outfit, m.shades, m.hat, m.mask, h, s, e]), R.useEffect(() => {
    if (s) return;
    let j = !0;
    const I = {
      width: Math.round(Hs / On),
      height: Math.round(Hs / On * (Nd / Do)),
      alpha: "binary"
    };
    return cs(/* @__PURE__ */ a.jsx(Vv, {}), I).then((U) => j && L(U)), () => {
      j = !1;
    };
  }, [s]), R.useEffect(() => {
    if (s || e) return;
    let j = !0;
    return Promise.all(
      [0, 1].map(
        (I) => cs(/* @__PURE__ */ a.jsx(Gv, { frame: I }), {
          width: cg / va,
          height: ug / va,
          alpha: "binary"
        })
      )
    ).then((I) => j && M(I)), () => {
      j = !1;
    };
  }, [s, e]);
  const P = R.useMemo(() => {
    if (!i) return null;
    const j = ce / On;
    return Array.from({ length: j }, (I, U) => {
      const Z = wr(i, U / j * 1440), te = Z.sky === "rain" || Z.sky === "storm" ? Math.min(1, 0.25 + Z.precip / 3) : Z.sky === "drizzle" ? 0.15 : 0, pe = Z.sky === "snow" ? Math.min(1, 0.3 + Z.snowfall / 1.5) : 0;
      return {
        rain: te,
        snow: pe,
        wind: Z.wind,
        storm: Z.sky === "storm",
        hour: Z.hour
      };
    });
  }, [i]), $ = R.useRef(h);
  $.current = h;
  const A = R.useRef(k);
  A.current = k;
  const E = R.useRef(S);
  E.current = S;
  const H = R.useRef(m);
  H.current = m, R.useEffect(() => {
    var Rd;
    if (!i || !P || s) return;
    const j = Q.current, I = j == null ? void 0 : j.getContext("2d");
    if (!j || !I) return;
    const U = ce / On, Z = $e / On;
    j.width = U, j.height = Z;
    const te = ((Rd = window.matchMedia) == null ? void 0 : Rd.call(window, "(prefers-reduced-motion: reduce)").matches) ?? !1, pe = Us / On + 4, tt = Array.from({ length: 900 }, () => ({
      x: Math.random() * U,
      y: Math.random() * pe,
      k: Math.random(),
      v: 0.6 + Math.random() * 0.6
    })), De = performance.now(), Ns = ba();
    let Kr = { until: 0, hour: -1 }, Hr = 0, Ts = -1, As = -1, Id = De + 600;
    const zd = (an) => {
      Hr = requestAnimationFrame(zd);
      const ul = te ? Ns : (Ns + (an - De) / g3 * 1440) % 1440, Hi = vr(ul), Fs = K.current;
      Fs && (Fs.style.left = `${Hi / ce * 100}%`), O.current && (O.current.style.left = `${Hi / ce * 100}%`);
      const dl = te ? 0 : Math.floor((an - De) / 150) % 4, Rn = wr(i, ul);
      if (Rn.hour !== As) {
        As = Rn.hour;
        const he = _v(Rn, Dv(i.date)), Ct = Rn.sky === "clear" && Lr(Rn.sunAlt) > 0.8 && Rn.cloud < 30;
        x({ min: ul, outfit: he, shades: Ct, hat: Pv(Rn), mask: Ov(Rn) });
      }
      const Mg = H.current, fl = $.current[F(Mg, dl)], Ui = se.current;
      if (Ui) {
        const he = (Hi - 78 + ce) % ce;
        Ui.style.left = `${he / ce * 100}%`;
        const Ct = A.current[te ? 0 : Math.floor((an - De) / 110) % 2];
        Ct && Ui.getAttribute("src") !== Ct && Ui.setAttribute("src", Ct);
      }
      const Gi = q.current;
      if (Gi && E.current) {
        const he = (an - De + pp - 6e3) % pp / y3;
        if (te || he > 1) Gi.style.opacity = "0";
        else {
          const Ct = -Hs + he * (ce + Hs);
          Gi.style.opacity = "1", Gi.style.left = `${Ct / ce * 100}%`;
        }
      }
      const _d = ae.current;
      if (_d && !te && an > Id) {
        Id = an + 900 + Math.random() * 900;
        const he = document.createElement("span");
        he.className = "street-note", he.textContent = Math.random() < 0.5 ? "♪" : "♫", he.style.left = `${(Hi + 6) / ce * 100}%`, he.style.bottom = `${($e - Us + ec * 0.82) / $e * 100}%`, he.style.setProperty("--dx", `${(Math.random() * 16 + 4).toFixed(1)}px`), he.addEventListener("animationend", () => he.remove()), _d.appendChild(he);
      }
      if (Fs && fl && (dl !== Ts || Fs.getAttribute("src") !== fl) && (Fs.setAttribute("src", fl), Ts = dl), I.clearRect(0, 0, U, Z), !te) {
        for (const he of tt) {
          const Ct = P[Math.floor(he.x) % U];
          Ct.snow > 0 ? (he.y += he.v * 0.5, he.x += Math.sin(an / 600 * he.v + he.k * 10) * 0.25 + Ct.wind / 400) : (he.y += he.v * 4.5, he.x += Ct.wind / 120), (he.y > pe || he.x < 0 || he.x >= U) && (he.y = Math.random() * -20, he.x = Math.random() * U);
          const Dd = P[Math.floor(he.x) % U];
          Dd.snow > he.k ? (I.fillStyle = "rgba(250,252,255,0.9)", I.fillRect(Math.round(he.x), Math.round(he.y), 1, 1)) : Dd.rain > he.k && (I.fillStyle = "rgba(190,210,235,0.55)", I.fillRect(Math.round(he.x), Math.round(he.y), 1, 3));
        }
        if (an > Kr.until && Math.random() < 4e-3) {
          const he = P.filter((Ct) => Ct.storm);
          he.length && (Kr = {
            until: an + 90,
            hour: he[Math.floor(Math.random() * he.length)].hour
          });
        }
        an < Kr.until && (I.fillStyle = "rgba(255,255,240,0.45)", I.fillRect(Kr.hour / 24 * U, 0, U / 24, pe));
      }
    };
    return Hr = requestAnimationFrame(zd), () => cancelAnimationFrame(Hr);
  }, [i, P, s]);
  const G = (j) => {
    const I = new Date(Date.UTC(2e3, 0, 1, Math.floor(j / 60) % 24, Math.floor(j % 60)));
    return new Intl.DateTimeFormat(r, {
      hour: "numeric",
      minute: j % 60 ? "2-digit" : void 0,
      timeZone: "UTC"
    }).format(I).replace(":00", "");
  }, J = (j) => {
    const I = Lr(j.sunAlt) > 0.5;
    return j.sky === "clear" ? I ? n.sky.sunny : n.sky.clear : j.sky === "cloudy" ? j.cloud < 70 ? n.sky.partly : n.sky.cloudy : j.sky === "rain" && j.precip >= 4 ? n.sky.heavyRain : n.sky[j.sky];
  }, X = (j) => [j.uv >= 1 ? `${n.uv} ${Math.round(j.uv)}` : "", j.aqi !== null ? `${n.aqi} ${Math.round(j.aqi)}` : ""].filter(Boolean).join(" · "), ie = (j) => [`${Math.round(j.temp)}°`, J(j), X(j)].filter(Boolean).join(" · "), fe = i ? Math.max(...i.hours.map((j) => j.uv)) : 0, we = (j) => i ? `linear-gradient(to right, ${i.hours.map((I) => `${j(I)} ${(I.hour + 0.5) / 24 * 100}%`).join(", ")})` : "none", be = (j) => {
    var U;
    const I = (U = z.current) == null ? void 0 : U.getBoundingClientRect();
    I && w(Math.max(0, Math.min(1439, (j.clientX - I.left) / I.width * 1440)));
  }, Ae = (j) => `${vr(j) / ce * 100}%`, b = i ? wr(i, g) : null, _ = i && p !== null ? wr(i, p) : null;
  return /* @__PURE__ */ a.jsxs("section", { className: "news street", "aria-labelledby": "street-title", children: [
    /* @__PURE__ */ a.jsxs("div", { className: "news-head", children: [
      /* @__PURE__ */ a.jsx("h2", { id: "street-title", children: n.title }),
      /* @__PURE__ */ a.jsx("span", { className: "model-sub", children: n.sub })
    ] }),
    i && b && /* @__PURE__ */ a.jsxs("div", { className: "street-facts", children: [
      /* @__PURE__ */ a.jsxs("span", { className: "street-now-big", children: [
        Math.round(b.temp),
        "°"
      ] }),
      /* @__PURE__ */ a.jsxs("span", { children: [
        J(b),
        " · ",
        n.feels,
        " ",
        Math.round(b.feels),
        "°"
      ] }),
      /* @__PURE__ */ a.jsxs("span", { children: [
        n.high,
        " ",
        Math.round(i.hi),
        "° · ",
        n.low,
        " ",
        Math.round(i.lo),
        "°"
      ] }),
      /* @__PURE__ */ a.jsxs("span", { children: [
        n.sunrise,
        " ",
        G(i.sunrise),
        " · ",
        n.sunset,
        " ",
        G(i.sunset)
      ] }),
      /* @__PURE__ */ a.jsxs("span", { children: [
        /* @__PURE__ */ a.jsx("i", { className: "street-dot", style: { background: ka[Ws(fe)] } }),
        n.uvToday,
        " ",
        Math.round(fe),
        " (",
        n.uvBands[Ws(fe)],
        ")"
      ] }),
      b.aqi !== null && /* @__PURE__ */ a.jsxs("span", { children: [
        /* @__PURE__ */ a.jsx("i", { className: "street-dot", style: { background: wa[Ks(b.aqi)] } }),
        n.airNow,
        ": ",
        n.aqi,
        " ",
        Math.round(b.aqi),
        " (",
        n.aqiBands[Ks(b.aqi)],
        ")"
      ] })
    ] }),
    s ? /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
      i && /* @__PURE__ */ a.jsx("div", { className: "wx-hours", role: "list", children: i.hours.filter((j) => j.hour >= Math.floor(g / 60)).map((j) => /* @__PURE__ */ a.jsxs("div", { className: "wx-hour", role: "listitem", children: [
        /* @__PURE__ */ a.jsx("span", { className: "wx-hour-time", children: G(j.hour * 60) }),
        /* @__PURE__ */ a.jsxs("span", { className: "wx-hour-temp", children: [
          Math.round(j.temp),
          "°"
        ] }),
        /* @__PURE__ */ a.jsx("span", { className: "wx-hour-sky", children: J(j) }),
        /* @__PURE__ */ a.jsxs("span", { className: "wx-hour-dots", children: [
          /* @__PURE__ */ a.jsx("i", { title: `${n.uv} ${Math.round(j.uv)}`, style: { background: ka[Ws(j.uv)] } }),
          j.aqi !== null && /* @__PURE__ */ a.jsx("i", { title: `${n.aqi} ${Math.round(j.aqi)}`, style: { background: wa[Ks(j.aqi)] } })
        ] })
      ] }, j.hour)) }),
      i && /* @__PURE__ */ a.jsxs("div", { className: "street-bands", children: [
        /* @__PURE__ */ a.jsx("span", { className: "street-band-name", children: n.uv }),
        /* @__PURE__ */ a.jsx("span", { className: "street-band", style: { background: we((j) => ka[Ws(j.uv)]) } }),
        /* @__PURE__ */ a.jsx("span", { className: "street-band-name", children: n.air }),
        /* @__PURE__ */ a.jsx("span", { className: "street-band", style: { background: we((j) => j.aqi === null ? "#777" : wa[Ks(j.aqi)]) } })
      ] }),
      /* @__PURE__ */ a.jsx("div", { className: "street-hours", "aria-hidden": !0, children: [0, 6, 12, 18].map((j) => /* @__PURE__ */ a.jsx("span", { style: { left: Ae(j * 60) }, children: G(j * 60) }, j)) }),
      !i && /* @__PURE__ */ a.jsx("p", { className: "news-note", children: l ? n.unavailable : n.loading })
    ] }) : /* @__PURE__ */ a.jsx("div", { className: "street-frame", ref: N, children: /* @__PURE__ */ a.jsxs("div", { className: "street-strip", children: [
      /* @__PURE__ */ a.jsxs(
        "div",
        {
          className: "street-scene",
          ref: z,
          style: { aspectRatio: `${ce} / ${$e}` },
          onMouseMove: be,
          onMouseLeave: () => w(null),
          role: "img",
          "aria-label": i && b ? `${n.title}: ${ie(b)}` : n.title,
          children: [
            u && /* @__PURE__ */ a.jsx("img", { className: "street-art", src: u, alt: "", draggable: !1 }),
            u && i && /* @__PURE__ */ a.jsx(m3, { month: Number(i.date.slice(5, 7)) - 1 }),
            /* @__PURE__ */ a.jsx("canvas", { className: "street-fall", ref: Q, "aria-hidden": !0 }),
            i && /* @__PURE__ */ a.jsxs(
              "div",
              {
                className: "street-clock",
                style: {
                  left: Ae(g),
                  bottom: `${($e - T - 10) / $e * 100}%`,
                  height: `${k3 / $e * 100}%`
                },
                children: [
                  /* @__PURE__ */ a.jsx("span", { className: "street-clock-face", children: G(g) }),
                  /* @__PURE__ */ a.jsx("span", { className: "street-clock-pole" })
                ]
              }
            ),
            u && /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
              !e && /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
                /* @__PURE__ */ a.jsx(
                  "img",
                  {
                    ref: se,
                    className: "street-hog",
                    alt: "",
                    src: k[0],
                    style: {
                      width: `${Uv / ce * 100}%`,
                      bottom: `${($e - Us - 1) / $e * 100}%`
                    }
                  }
                ),
                /* @__PURE__ */ a.jsx("div", { ref: ae, className: "street-notes", "aria-hidden": !0 }),
                /* @__PURE__ */ a.jsx(
                  "img",
                  {
                    ref: K,
                    className: "street-jane",
                    src: h[F(m, 0)],
                    alt: "",
                    style: {
                      left: Ae(m.min),
                      height: `${ec / $e * 100}%`,
                      bottom: `${($e - Us) / $e * 100}%`
                    }
                  }
                ),
                /* @__PURE__ */ a.jsxs(
                  "span",
                  {
                    ref: O,
                    className: "street-tag",
                    style: {
                      left: Ae(m.min),
                      bottom: `${($e - Us + ec - 14) / $e * 100}%`
                    },
                    children: [
                      G(m.min - m.min % 60),
                      " · ",
                      ie(wr(i, m.min))
                    ]
                  }
                )
              ] }),
              S && /* @__PURE__ */ a.jsx(
                "img",
                {
                  ref: q,
                  className: "street-bus",
                  alt: "",
                  src: S,
                  style: {
                    width: `${Hs / ce * 100}%`,
                    bottom: `${2 / $e * 100}%`,
                    opacity: 0
                  }
                }
              )
            ] }),
            p !== null && _ && /* @__PURE__ */ a.jsx("div", { className: "street-hover", style: { left: Ae(p) }, children: /* @__PURE__ */ a.jsxs("span", { children: [
              G(p - p % 60),
              " · ",
              ie(_)
            ] }) }),
            !u && /* @__PURE__ */ a.jsx("p", { className: "dio-loading", children: l ? n.unavailable : n.loading })
          ]
        }
      ),
      i && /* @__PURE__ */ a.jsxs("div", { className: "street-bands", children: [
        /* @__PURE__ */ a.jsx("span", { className: "street-band-name", children: n.uv }),
        /* @__PURE__ */ a.jsx("span", { className: "street-band", style: { background: we((j) => ka[Ws(j.uv)]) } }),
        /* @__PURE__ */ a.jsx("span", { className: "street-band-name", children: n.air }),
        /* @__PURE__ */ a.jsx(
          "span",
          {
            className: "street-band",
            style: {
              background: we((j) => j.aqi === null ? "#777" : wa[Ks(j.aqi)])
            }
          }
        )
      ] }),
      /* @__PURE__ */ a.jsx("div", { className: "street-hours", "aria-hidden": !0, children: [0, 3, 6, 9, 12, 15, 18, 21].map((j) => /* @__PURE__ */ a.jsx("span", { style: { left: Ae(j * 60) }, children: G(j * 60) }, j)) })
    ] }) }),
    !s && /* @__PURE__ */ a.jsx("p", { className: "news-note small", children: n.note })
  ] });
}
function gn(e, t) {
  const n = t * Math.PI / 180;
  return [e * Math.sin(n), -e * Math.cos(n)];
}
const ou = (e) => e * 30 + 15;
function gr(e, t, n, r) {
  const s = r - n > 180 ? 1 : 0, [i, o] = gn(t, n), [l, c] = gn(t, r), [u, f] = gn(e, r), [h, d] = gn(e, n);
  return `M${i},${o} A${t},${t} 0 ${s} 1 ${l},${c} L${u},${f} A${e},${e} 0 ${s} 0 ${h},${d} Z`;
}
function v3(e) {
  let t = 0, n = 0;
  for (const s of e) {
    const i = ou(s) * Math.PI / 180;
    t += Math.sin(i), n += Math.cos(i);
  }
  return (Math.atan2(t, n) * 180 / Math.PI + 360) % 360;
}
function mg(e) {
  var r;
  const t = e.sources[0], n = (r = t.peak) != null && r.length ? t.peak : t.months;
  return Ed(n).sort((s, i) => i[1] - s[1]).map(([s, i]) => Array.from({ length: i }, (o, l) => (s + l) % 12));
}
function mp(e, t, n) {
  const r = [], i = e.flatMap(
    (l) => mg(l).map((c, u) => ({ item: l, anchor: v3(c), run: c, main: u === 0 }))
  ).sort((l, c) => l.anchor - c.anchor), o = [0];
  for (let l = 3; l <= 45; l += 3) o.push(l, -l);
  for (const { item: l, anchor: c, run: u, main: f } of i) {
    const h = c;
    let d = !1;
    for (const g of o) {
      for (const y of t) {
        const p = h + g, [w, m] = gn(y, p);
        if (r.every((x) => Math.hypot(x.x - w, x.y - m) > x.r + n + 4)) {
          r.push({ item: l, anchor: c, run: u, main: f, x: w, y: m, r: n, angle: p }), d = !0;
          break;
        }
      }
      if (d) break;
    }
    if (!d) {
      const [g, y] = gn(t[0], h);
      r.push({ item: l, anchor: c, run: u, main: f, x: g, y, r: n, angle: h });
    }
  }
  return r;
}
function gp(e) {
  let t = e >>> 0;
  return () => {
    t = t + 1831565813 >>> 0;
    let n = t;
    return n = Math.imul(n ^ n >>> 15, n | 1), n ^= n + Math.imul(n ^ n >>> 7, n | 61), ((n ^ n >>> 14) >>> 0) / 4294967296;
  };
}
const gg = "#a8843c", B = { stroke: gg, strokeWidth: 0.9, strokeLinejoin: "round" }, Ya = "#6b4423", lu = "#3f8a3a", ln = ({ d: e = "M0,-8 Q0.5,-11 2.5,-13.5" }) => /* @__PURE__ */ a.jsx("path", { d: e, stroke: Ya, strokeWidth: 1.6, fill: "none", strokeLinecap: "round" }), Wt = ({ c: e, d: t = "M2,-11 Q7,-16 12,-12 Q7,-7.5 2,-11Z" }) => /* @__PURE__ */ a.jsx("path", { d: t, fill: e ?? lu, ...B }), Ze = ({ cx: e = -4, cy: t = -4, rx: n = 2.6, ry: r = 1.6, rot: s = -35 }) => /* @__PURE__ */ a.jsx("ellipse", { cx: e, cy: t, rx: n, ry: r, fill: "#fff", opacity: 0.55, transform: `rotate(${s} ${e} ${t})` });
function b3(e, t) {
  const n = t.main, r = t.accent ?? n, s = t.leaf ?? lu, i = t.dark ?? "#00000055";
  switch (e) {
    case "apple":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsx("path", { d: "M0,-6 C5,-11 12,-7 11,1 C10,9 5,12 0,10 C-5,12 -11,9 -11,1 C-12,-7 -5,-11 0,-6Z", fill: n, ...B }),
        /* @__PURE__ */ a.jsx("path", { d: "M6,-3 C8,1 7,5 4,8", fill: "none", stroke: r, strokeWidth: 2, strokeLinecap: "round", opacity: 0.75 }),
        /* @__PURE__ */ a.jsx(ln, { d: "M0,-6 Q0.5,-10 2.5,-13" }),
        /* @__PURE__ */ a.jsx(Wt, { c: s, d: "M2,-10 Q7,-15 11,-11 Q7,-7 2,-10Z" }),
        /* @__PURE__ */ a.jsx(Ze, { cx: -5, cy: -3 })
      ] });
    case "peach":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsx("circle", { cy: 1, r: 11, fill: n, ...B }),
        /* @__PURE__ */ a.jsx("ellipse", { cx: 4, cy: 2, rx: 6.5, ry: 8, fill: r, opacity: 0.6 }),
        /* @__PURE__ */ a.jsx("path", { d: "M0,-9 Q-5,1 -1,12", fill: "none", stroke: i, strokeWidth: 1, opacity: 0.5 }),
        /* @__PURE__ */ a.jsx(ln, { d: "M0,-9 L0.5,-12" }),
        /* @__PURE__ */ a.jsx(Wt, { c: s, d: "M0.5,-11 Q6,-16 10,-12 Q5,-8 0.5,-11Z" }),
        /* @__PURE__ */ a.jsx(Ze, { cx: -5, cy: -3 })
      ] });
    case "plum":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsx("ellipse", { cy: 1, rx: 10, ry: 11.5, fill: n, ...B }),
        /* @__PURE__ */ a.jsx("path", { d: "M1,-9 Q-4,1 0,12", fill: "none", stroke: "#00000044", strokeWidth: 1 }),
        /* @__PURE__ */ a.jsx("ellipse", { cx: 4, cy: -2, rx: 3.5, ry: 6, fill: r, opacity: 0.45 }),
        /* @__PURE__ */ a.jsx(ln, { d: "M1,-10 Q1,-13 3,-14" }),
        /* @__PURE__ */ a.jsx(Wt, { c: s, d: "M2,-12 Q7,-16 11,-12 Q6,-9 2,-12Z" })
      ] });
    case "tomato":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsx("ellipse", { cy: 1.5, rx: 12.5, ry: 10.5, fill: n, ...B }),
        /* @__PURE__ */ a.jsx("ellipse", { cx: 5, cy: 4, rx: 4, ry: 5, fill: r, opacity: 0.5 }),
        /* @__PURE__ */ a.jsx("path", { d: "M0,-9 L2,-12 L2.5,-8.5 L6.5,-9 L3,-6.5 L4.5,-4 L0,-6 L-4.5,-4 L-3,-6.5 L-6.5,-9 L-2.5,-8.5 L-2,-12Z", fill: s, ...B }),
        /* @__PURE__ */ a.jsx(Ze, { cx: -6, cy: -2 })
      ] });
    case "orange":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsx("circle", { cy: 1.5, r: 11, fill: n, ...B }),
        [[-4, 3], [3, 6], [5, -2], [-1, -3], [-5, 8], [7, 4]].map(([o, l], c) => /* @__PURE__ */ a.jsx("circle", { cx: o, cy: l, r: 0.7, fill: r }, c)),
        /* @__PURE__ */ a.jsx(ln, { d: "M0,-9 L0.5,-11" }),
        /* @__PURE__ */ a.jsx(Wt, { c: s, d: "M0.5,-10 Q6,-16 11,-12 Q6,-7.5 0.5,-10Z" }),
        /* @__PURE__ */ a.jsx(Ze, { cx: -5, cy: -2 })
      ] });
    case "persimmon":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsx("ellipse", { cy: 2, rx: 12.5, ry: 10, fill: n, ...B }),
        /* @__PURE__ */ a.jsx("ellipse", { cx: 4, cy: 4, rx: 5, ry: 5, fill: r, opacity: 0.5 }),
        /* @__PURE__ */ a.jsx("path", { d: "M0,-7 C-6,-11 -9,-6 -4,-5 C-6,-2 -1,-2 0,-4 C1,-2 6,-2 4,-5 C9,-6 6,-11 0,-7Z", fill: s, ...B }),
        /* @__PURE__ */ a.jsx(ln, { d: "M0,-7 L0,-10" }),
        /* @__PURE__ */ a.jsx(Ze, { cx: -6, cy: 1 })
      ] });
    case "onion":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsx("path", { d: "M0,-13 C2,-8 12,-4 11,3 C10,10 5,12 0,12 C-5,12 -10,10 -11,3 C-12,-4 -2,-8 0,-13Z", fill: n, ...B }),
        /* @__PURE__ */ a.jsx("path", { d: "M-4,-6 Q-8,3 -4,11 M4,-6 Q8,3 4,11 M0,-9 L0,12", fill: "none", stroke: r, strokeWidth: 0.8, opacity: 0.6 }),
        /* @__PURE__ */ a.jsx("path", { d: "M-2,12 l-1,2 M0,12 l0,2.5 M2,12 l1,2", stroke: r, strokeWidth: 0.8 }),
        /* @__PURE__ */ a.jsx(Ze, { cx: -5, cy: 0 })
      ] });
    case "pomegranate":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsx("circle", { cy: 2, r: 11, fill: n, ...B }),
        /* @__PURE__ */ a.jsx("path", { d: "M-4,-7 L-3.5,-13 L-1.5,-10 L0,-14 L1.5,-10 L3.5,-13 L4,-7Z", fill: n, ...B }),
        /* @__PURE__ */ a.jsx("ellipse", { cx: 4, cy: 4, rx: 5, ry: 5.5, fill: r, opacity: 0.45 }),
        /* @__PURE__ */ a.jsx(Ze, { cx: -5, cy: -1 })
      ] });
    case "lychee":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsx("circle", { cy: 1, r: 10.5, fill: n, ...B }),
        [-6, -2, 2, 6].flatMap((o) => [-5, -1, 3, 7].map((l) => Math.hypot(o, l - 1) < 9.5 ? /* @__PURE__ */ a.jsx("circle", { cx: o + (l % 2 ? 1 : 0), cy: l, r: 1.1, fill: r, opacity: 0.55 }, `${o}${l}`) : null)),
        /* @__PURE__ */ a.jsx(ln, { d: "M0,-9 Q-1,-12 -3,-14" }),
        /* @__PURE__ */ a.jsx(Wt, { c: s, d: "M-2,-12 Q-8,-16 -12,-11 Q-7,-9 -2,-12Z" })
      ] });
    case "lemon":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsx("path", { d: "M-13,0 C-13,-2 -11,-2 -10,-3 C-8,-9 8,-9 10,-3 C11,-2 13,-2 13,0 C13,2 11,2 10,3 C8,9 -8,9 -10,3 C-11,2 -13,2 -13,0Z", fill: n, ...B }),
        /* @__PURE__ */ a.jsx("ellipse", { cx: 3, cy: 3, rx: 6, ry: 3, fill: r, opacity: 0.6 }),
        /* @__PURE__ */ a.jsx(Wt, { c: s, d: "M-2,-6 Q2,-14 9,-12 Q5,-6 -2,-6Z" }),
        /* @__PURE__ */ a.jsx(Ze, { cx: -4, cy: -3, rx: 3.5, ry: 1.4, rot: -10 })
      ] });
    case "pear":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsx("path", { d: "M0,-11 C3,-11 4,-6 5,-3 C10,1 10,12 0,12 C-10,12 -10,1 -5,-3 C-4,-6 -3,-11 0,-11Z", fill: n, ...B }),
        /* @__PURE__ */ a.jsx("ellipse", { cx: 4, cy: 5, rx: 4, ry: 5, fill: r, opacity: 0.45 }),
        /* @__PURE__ */ a.jsx(ln, { d: "M0,-11 Q0,-13 2,-14.5" }),
        /* @__PURE__ */ a.jsx(Wt, { c: s, d: "M1,-13 Q6,-17 10,-13 Q5,-10 1,-13Z" }),
        /* @__PURE__ */ a.jsx(Ze, { cx: -4, cy: 2 })
      ] });
    case "asianpear":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsx("circle", { cy: 1.5, r: 11.5, fill: n, ...B }),
        [[-5, 0], [2, -4], [5, 3], [-2, 6], [-6, -5], [7, -2], [0, 2], [3, 8], [-8, 5]].map(([o, l], c) => /* @__PURE__ */ a.jsx("circle", { cx: o, cy: l, r: 0.6, fill: r }, c)),
        /* @__PURE__ */ a.jsx(ln, { d: "M0,-10 L0.5,-13" }),
        /* @__PURE__ */ a.jsx(Ze, { cx: -5, cy: -3 })
      ] });
    case "fig":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsx("path", { d: "M0,-12 C2,-8 11,-3 10,5 C9,11 4,13 0,13 C-4,13 -9,11 -10,5 C-11,-3 -2,-8 0,-12Z", fill: n, ...B }),
        /* @__PURE__ */ a.jsx("path", { d: "M3,-5 C8,0 8,7 4,11", fill: "none", stroke: r, strokeWidth: 2.2, strokeLinecap: "round", opacity: 0.7 }),
        /* @__PURE__ */ a.jsx("path", { d: "M0,-12 L0,-14.5", stroke: s, strokeWidth: 2, strokeLinecap: "round" }),
        /* @__PURE__ */ a.jsx(Ze, { cx: -5, cy: 3 })
      ] });
    case "strawberry":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsx("path", { d: "M0,13 C-6,10 -12,2 -11,-3 C-10,-8 -4,-8 0,-7 C4,-8 10,-8 11,-3 C12,2 6,10 0,13Z", fill: n, ...B }),
        [[-6, -2], [-2, -3], [3, -3], [7, -2], [-7, 3], [-3, 2], [1, 2], [5, 3], [-4, 7], [0, 7], [3, 8], [0, 11]].map(([o, l], c) => /* @__PURE__ */ a.jsx("ellipse", { cx: o, cy: l, rx: 0.6, ry: 0.9, fill: r }, c)),
        /* @__PURE__ */ a.jsx("path", { d: "M0,-7 L-3,-11 L-1,-8.5 L0,-13 L1,-8.5 L3,-11 L1.5,-7.5 L6,-8 L2,-6 Z M0,-7 L-6,-8 L-2,-6Z", fill: s, ...B })
      ] });
    case "cherry":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsx("path", { d: "M-5,0 Q-3,-8 2,-13 M6,-1 Q5,-8 2,-13", fill: "none", stroke: Ya, strokeWidth: 1.3, strokeLinecap: "round" }),
        /* @__PURE__ */ a.jsx(Wt, { c: s, d: "M2,-13 Q8,-16 12,-11 Q7,-9 2,-13Z" }),
        /* @__PURE__ */ a.jsx("circle", { cx: -5, cy: 5, r: 6.5, fill: n, ...B }),
        /* @__PURE__ */ a.jsx("circle", { cx: 6, cy: 4.5, r: 6.2, fill: n, ...B }),
        /* @__PURE__ */ a.jsx("circle", { cx: -7, cy: 3, r: 1.6, fill: r, opacity: 0.8 }),
        /* @__PURE__ */ a.jsx("circle", { cx: 4, cy: 2.5, r: 1.5, fill: r, opacity: 0.8 })
      ] });
    case "berries":
    case "sprouts":
    case "blueberries": {
      const o = [[-6, 5, 6], [6, 5, 6], [0, -4, 6.2], [-1, 9, 4.5]];
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        e === "sprouts" && /* @__PURE__ */ a.jsx(Wt, { c: lu, d: "M-12,-4 Q-10,-13 0,-12 Q-8,-7 -12,-4Z" }),
        o.map(([l, c, u], f) => /* @__PURE__ */ a.jsxs("g", { children: [
          /* @__PURE__ */ a.jsx("circle", { cx: l, cy: c, r: u, fill: n, ...B }),
          e === "blueberries" && /* @__PURE__ */ a.jsx("path", { d: `M${l - 1.5},${c - u + 2.3} l1.5,1.2 l1.5,-1.2`, stroke: t.dark ?? "#222", strokeWidth: 0.9, fill: "none" }),
          e === "sprouts" && /* @__PURE__ */ a.jsx("path", { d: `M${l - u * 0.6},${c} Q${l},${c - u * 0.6} ${l + u * 0.6},${c}`, stroke: r, fill: "none", strokeWidth: 0.8 }),
          /* @__PURE__ */ a.jsx("circle", { cx: l - u * 0.35, cy: c - u * 0.35, r: u * 0.22, fill: e === "blueberries" ? r : "#fff", opacity: 0.55 })
        ] }, f))
      ] });
    }
    case "raspberry": {
      const o = [[-5, [-6, -2, 2, 6]], [0, [-7, -3.5, 0, 3.5, 7]], [5, [-5, -1.7, 1.7, 5]], [9.5, [-2.5, 2.5]]];
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        o.flatMap(([l, c]) => c.map((u) => /* @__PURE__ */ a.jsxs("g", { children: [
          /* @__PURE__ */ a.jsx("circle", { cx: u, cy: l, r: 2.9, fill: n, ...B, strokeWidth: 0.6 }),
          /* @__PURE__ */ a.jsx("circle", { cx: u - 0.8, cy: l - 0.8, r: 0.8, fill: r })
        ] }, `${u},${l}`))),
        /* @__PURE__ */ a.jsx("path", { d: "M0,-8 L-5,-11 L-1.5,-10 L0,-14 L1.5,-10 L5,-11Z", fill: s, ...B })
      ] });
    }
    case "grapes": {
      const o = [[-6, -4], [0, -4], [6, -4], [-3, 2], [3, 2], [0, 8]];
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsx(ln, { d: "M0,-8 Q1,-12 4,-14" }),
        /* @__PURE__ */ a.jsx(Wt, { c: s, d: "M1,-9 Q-6,-17 -12,-10 Q-6,-6 1,-9Z" }),
        o.map(([l, c], u) => /* @__PURE__ */ a.jsxs("g", { children: [
          /* @__PURE__ */ a.jsx("circle", { cx: l, cy: c, r: 3.6, fill: n, ...B }),
          /* @__PURE__ */ a.jsx("circle", { cx: l - 1.1, cy: c - 1.1, r: 0.9, fill: r })
        ] }, u))
      ] });
    }
    case "corn":
      return /* @__PURE__ */ a.jsxs("g", { transform: "rotate(-30)", children: [
        /* @__PURE__ */ a.jsx("ellipse", { rx: 5.5, ry: 12.5, fill: n, ...B }),
        [-8, -4, 0, 4, 8].map((o) => /* @__PURE__ */ a.jsx("path", { d: `M-5,${o} Q0,${o + 1.2} 5,${o}`, stroke: r, strokeWidth: 0.7, fill: "none" }, o)),
        /* @__PURE__ */ a.jsx("path", { d: "M0,-12 L0,12", stroke: r, strokeWidth: 0.6 }),
        /* @__PURE__ */ a.jsx("path", { d: "M-1,13 C-10,6 -10,-4 -6,-11 C-6,-2 -4,6 1,12Z", fill: s, ...B }),
        /* @__PURE__ */ a.jsx("path", { d: "M1,13 C10,6 10,-2 7,-8 C6,0 4,6 -1,12Z", fill: s, ...B })
      ] });
    case "zucchini":
    case "cucumber":
      return /* @__PURE__ */ a.jsxs("g", { transform: "rotate(-40)", children: [
        /* @__PURE__ */ a.jsx("rect", { x: -5, y: -12, width: 10, height: 25, rx: 5, fill: n, ...B }),
        e === "zucchini" ? /* @__PURE__ */ a.jsx("path", { d: "M-2,-10 L-2,11 M2,-10 L2,11", stroke: r, strokeWidth: 0.9, opacity: 0.7 }) : [[-2, -6], [2, -2], [-2, 3], [2, 7]].map(([o, l], c) => /* @__PURE__ */ a.jsx("circle", { cx: o, cy: l, r: 0.8, fill: r }, c)),
        /* @__PURE__ */ a.jsx("rect", { x: -2, y: -15, width: 4, height: 4, rx: 1, fill: "#6a8a3a", ...B }),
        /* @__PURE__ */ a.jsx("ellipse", { cx: -2.5, cy: -2, rx: 1, ry: 6, fill: "#fff", opacity: 0.35 })
      ] });
    case "carrot":
      return /* @__PURE__ */ a.jsxs("g", { transform: "rotate(-25)", children: [
        /* @__PURE__ */ a.jsx("path", { d: "M0,-6 Q-4,-12 -6,-15 M0,-6 Q0,-12 1,-16 M0,-6 Q4,-11 7,-13", stroke: s, strokeWidth: 2.2, fill: "none", strokeLinecap: "round" }),
        /* @__PURE__ */ a.jsx("path", { d: "M-5,-6 Q0,-8 5,-6 Q3,4 0,14 Q-3,4 -5,-6Z", fill: n, ...B }),
        /* @__PURE__ */ a.jsx("path", { d: "M-3,-1 l2.5,0.5 M1,3 l2,0.3 M-2,7 l2,0.3", stroke: r, strokeWidth: 0.8, strokeLinecap: "round" })
      ] });
    case "asparagus":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        [-5, 0, 5].map((o, l) => /* @__PURE__ */ a.jsxs("g", { transform: `rotate(${(l - 1) * 8} ${o} 12)`, children: [
          /* @__PURE__ */ a.jsx("path", { d: `M${o - 2},13 L${o - 2},-7 Q${o},-14 ${o + 2},-7 L${o + 2},13Z`, fill: n, ...B }),
          /* @__PURE__ */ a.jsx("path", { d: `M${o - 2},-6 Q${o},-14 ${o + 2},-6 Q${o},-8 ${o - 2},-6Z`, fill: r }),
          /* @__PURE__ */ a.jsx("path", { d: `M${o - 2},0 l2,-1.5 M${o + 2},5 l-2,-1.5`, stroke: r, strokeWidth: 0.8 })
        ] }, o)),
        /* @__PURE__ */ a.jsx("rect", { x: -8, y: 6, width: 16, height: 3, fill: "#c43a3a", ...B })
      ] });
    case "rhubarb":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsx("path", { d: "M-9,-6 C-15,-13 -3,-18 1,-12 C7,-17 16,-8 7,-5 C10,0 -12,0 -9,-6Z", fill: s, ...B }),
        [-4, 0, 4].map((o, l) => /* @__PURE__ */ a.jsx("path", { d: `M${o - 1.8},-3 L${o - 1.5 + l},14 L${o + 1.5 + l},14 L${o + 1.8},-3Z`, fill: n, ...B }, o)),
        /* @__PURE__ */ a.jsx("path", { d: "M-4,-1 L-4,4 M0,-1 L0.5,4", stroke: r, strokeWidth: 1.2, opacity: 0.8 })
      ] });
    case "leek":
      return /* @__PURE__ */ a.jsxs("g", { transform: "rotate(-20)", children: [
        /* @__PURE__ */ a.jsx("path", { d: "M-3,-2 C-8,-10 -9,-13 -10,-15 L-6,-15 L-1,-6 L1,-14 L4,-15 L3,-4 C6,-9 9,-13 11,-14 L9,-9 L3,-2Z", fill: s, ...B }),
        /* @__PURE__ */ a.jsx("rect", { x: -3.5, y: -4, width: 7, height: 17, rx: 2, fill: n, ...B }),
        /* @__PURE__ */ a.jsx("rect", { x: -3.5, y: -4, width: 7, height: 5, fill: r, opacity: 0.7 }),
        /* @__PURE__ */ a.jsx("path", { d: "M-2,13 l-1,2 M0,13 l0,2.5 M2,13 l1,2", stroke: "#a89878", strokeWidth: 0.8 })
      ] });
    case "ramp":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsx("path", { d: "M-2,4 C-12,-2 -12,-12 -7,-15 C-4,-9 -3,-3 -2,4Z", fill: s, ...B }),
        /* @__PURE__ */ a.jsx("path", { d: "M2,4 C12,-2 12,-11 8,-15 C5,-9 3,-3 2,4Z", fill: s, ...B }),
        /* @__PURE__ */ a.jsx("path", { d: "M-1.5,3 L-1.5,9 M1.5,3 L1.5,9", stroke: r, strokeWidth: 2.4 }),
        /* @__PURE__ */ a.jsx("ellipse", { cy: 11, rx: 3.5, ry: 3, fill: n, ...B })
      ] });
    case "fiddlehead":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsx("path", { d: "M5,13 C5,5 -9,4 -9,-3 C-9,-11 5,-13 7,-5 C8,0 2,2 0,-2 C-1,-4 1,-6 2.5,-4.5", fill: "none", stroke: gg, strokeWidth: 4.4, strokeLinecap: "round" }),
        /* @__PURE__ */ a.jsx("path", { d: "M5,13 C5,5 -9,4 -9,-3 C-9,-11 5,-13 7,-5 C8,0 2,2 0,-2 C-1,-4 1,-6 2.5,-4.5", fill: "none", stroke: n, strokeWidth: 3, strokeLinecap: "round" }),
        /* @__PURE__ */ a.jsx("path", { d: "M-7,-8 l-2,-1.5 M-4,4 l-2,1", stroke: r, strokeWidth: 1.2, strokeLinecap: "round" })
      ] });
    case "pod":
      return /* @__PURE__ */ a.jsxs("g", { transform: "rotate(-30)", children: [
        /* @__PURE__ */ a.jsx("path", { d: "M-13,2 C-6,-7 6,-7 13,-2 C6,5 -6,7 -13,2Z", fill: n, ...B }),
        [-7, -2.5, 2, 6.5].map((o) => /* @__PURE__ */ a.jsx("circle", { cx: o, cy: 0, r: 2.4, fill: r, ...B, strokeWidth: 0.5 }, o)),
        /* @__PURE__ */ a.jsx("path", { d: "M13,-2 q2,-2 1,-4", stroke: n, strokeWidth: 1.4, fill: "none" })
      ] });
    case "lettuce":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsx("path", { d: "M0,12 C-10,12 -14,4 -12,-2 C-14,-8 -8,-12 -4,-10 C-2,-14 4,-14 5,-10 C10,-12 14,-6 12,-1 C14,5 9,12 0,12Z", fill: n, ...B }),
        /* @__PURE__ */ a.jsx("path", { d: "M0,10 C-6,10 -8,4 -7,0 C-8,-5 -3,-7 0,-5 C3,-7 8,-5 7,0 C8,4 6,10 0,10Z", fill: r, ...B }),
        /* @__PURE__ */ a.jsx("path", { d: "M0,10 L0,-4 M0,4 L-4,0 M0,6 L4,2", stroke: s, strokeWidth: 0.8, fill: "none" })
      ] });
    case "kale":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsx("path", { d: "M0,14 C-1,6 -2,0 -1,-6 C-6,-6 -10,-10 -8,-13 C-5,-12 -4,-14 -1,-14 C1,-15 3,-13 5,-13 C8,-14 10,-11 8,-9 C11,-7 10,-3 6,-3 C9,0 7,4 2,3 C2,7 1,10 0,14Z", fill: n, ...B }),
        /* @__PURE__ */ a.jsx("path", { d: "M-8,-1 C-12,-1 -13,4 -9,5 C-11,9 -5,10 -2,6Z", fill: n, ...B }),
        /* @__PURE__ */ a.jsx("path", { d: "M0,14 Q0,0 2,-12 M1,-3 L6,-7 M0,3 L-6,2", stroke: r, strokeWidth: 1, fill: "none" })
      ] });
    case "radicchio":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsx("circle", { cy: 1, r: 11.5, fill: n, ...B }),
        /* @__PURE__ */ a.jsx("path", { d: "M-7,8 Q-2,0 -6,-8 M0,11 Q2,1 0,-10 M7,8 Q3,0 7,-7", stroke: r, strokeWidth: 1.4, fill: "none" }),
        /* @__PURE__ */ a.jsx("path", { d: "M-11,1 Q-6,-2 -3,4", stroke: r, strokeWidth: 0.8, fill: "none" }),
        /* @__PURE__ */ a.jsx(Ze, { cx: -5, cy: -5 })
      ] });
    case "cabbage":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsx("circle", { cy: 1, r: 11.5, fill: n, ...B }),
        /* @__PURE__ */ a.jsx("path", { d: "M-11,2 C-9,-8 -2,-10 2,-10 C-4,-6 -6,2 -4,11", fill: "none", stroke: r, strokeWidth: 1 }),
        /* @__PURE__ */ a.jsx("path", { d: "M11,1 C9,-7 4,-10 0,-10 C5,-6 7,2 5,11", fill: "none", stroke: r, strokeWidth: 1 }),
        /* @__PURE__ */ a.jsx("path", { d: "M0,-10 L0,11 M0,-2 L-3,-5 M0,3 L3,0", stroke: r, strokeWidth: 0.8, opacity: 0.8 })
      ] });
    case "broccoli":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsx("path", { d: "M-3,2 L-4,14 L4,14 L3,2Z", fill: r, ...B }),
        [[-7, -2, 5], [0, -6, 6], [7, -2, 5], [-3, -10, 4], [4, -10, 4], [0, 1, 4.5]].map(([o, l, c], u) => /* @__PURE__ */ a.jsx("circle", { cx: o, cy: l, r: c, fill: n, ...B }, u)),
        [[-7, -3], [0, -7], [7, -3], [3, -10]].map(([o, l], c) => /* @__PURE__ */ a.jsx("circle", { cx: o, cy: l, r: 1, fill: r }, c))
      ] });
    case "cauliflower":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsx("path", { d: "M-13,6 C-12,-2 -8,2 -6,6 Z M13,6 C12,-2 8,2 6,6Z", fill: r, ...B }),
        /* @__PURE__ */ a.jsx("path", { d: "M-12,6 C-6,14 6,14 12,6 L0,9Z", fill: r, ...B }),
        [[-6, 0, 5], [0, -4, 6], [6, 0, 5], [-2, 4, 4], [3, 4, 4], [0, -9, 3.5]].map(([o, l, c], u) => /* @__PURE__ */ a.jsx("circle", { cx: o, cy: l, r: c, fill: n, ...B }, u))
      ] });
    case "pumpkin":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsx("ellipse", { cx: -5.5, cy: 2, rx: 7, ry: 10, fill: n, ...B }),
        /* @__PURE__ */ a.jsx("ellipse", { cx: 5.5, cy: 2, rx: 7, ry: 10, fill: n, ...B }),
        /* @__PURE__ */ a.jsx("ellipse", { cx: 0, cy: 2, rx: 5.5, ry: 10.5, fill: n, ...B }),
        /* @__PURE__ */ a.jsx("path", { d: "M0,-8 Q0,-12 3,-14", stroke: Ya, strokeWidth: 2.4, fill: "none", strokeLinecap: "round" }),
        /* @__PURE__ */ a.jsx("path", { d: "M3,-10 q5,-3 7,1", stroke: s, strokeWidth: 1, fill: "none" }),
        /* @__PURE__ */ a.jsx("ellipse", { cx: -1.5, cy: -2, rx: 1.2, ry: 5, fill: "#fff", opacity: 0.3 })
      ] });
    case "butternut":
      return /* @__PURE__ */ a.jsxs("g", { transform: "rotate(-20)", children: [
        /* @__PURE__ */ a.jsx("path", { d: "M-3.5,-11 Q0,-13 3.5,-11 L4,-3 C10,0 10,13 0,13 C-10,13 -10,0 -4,-3Z", fill: n, ...B }),
        /* @__PURE__ */ a.jsx("path", { d: "M-5,3 Q0,1 5,3", stroke: r, strokeWidth: 0.8, fill: "none" }),
        /* @__PURE__ */ a.jsx("path", { d: "M0,-12 L0,-15", stroke: Ya, strokeWidth: 2.2, strokeLinecap: "round" }),
        /* @__PURE__ */ a.jsx("ellipse", { cx: -3, cy: 4, rx: 1.4, ry: 4, fill: "#fff", opacity: 0.35 })
      ] });
    case "garlic":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsx("path", { d: "M0,-13 C1,-8 11,-4 10,4 C9,10 5,12 0,12 C-5,12 -9,10 -10,4 C-11,-4 -1,-8 0,-13Z", fill: n, ...B }),
        /* @__PURE__ */ a.jsx("path", { d: "M0,-8 Q-6,2 -2,12 M0,-8 Q6,2 2,12 M-4,-4 Q-10,4 -6,11 M4,-4 Q10,4 6,11", fill: "none", stroke: r, strokeWidth: 0.8, opacity: 0.75 }),
        /* @__PURE__ */ a.jsx("path", { d: "M-2,12 l-1,2 M0,12 l0,2.5 M2,12 l1,2", stroke: "#a89878", strokeWidth: 0.8 })
      ] });
    case "beet":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsx("path", { d: "M-1,-4 L-6,-13 M1,-4 L5,-14", stroke: r, strokeWidth: 1.4 }),
        /* @__PURE__ */ a.jsx("path", { d: "M-6,-13 C-12,-12 -11,-5 -6,-6 Z M5,-14 C11,-14 12,-7 6,-7Z", fill: s, ...B }),
        /* @__PURE__ */ a.jsx("path", { d: "M0,-5 C7,-5 10,0 9,4 C8,8 4,9 1,10 L0,15 L-1,10 C-4,9 -8,8 -9,4 C-10,0 -7,-5 0,-5Z", fill: n, ...B }),
        /* @__PURE__ */ a.jsx(Ze, { cx: -4, cy: 0 })
      ] });
    case "potato":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsx("path", { d: "M-12,0 C-13,-7 -3,-10 3,-9 C10,-8 13,-2 11,4 C9,10 -2,11 -7,8 C-10,6 -12,4 -12,0Z", fill: n, ...B }),
        [[-5, -3], [3, -4], [6, 3], [-2, 4]].map(([o, l], c) => /* @__PURE__ */ a.jsx("path", { d: `M${o - 1},${l} q1,-1 2,0`, stroke: r, strokeWidth: 0.9, fill: "none" }, c)),
        /* @__PURE__ */ a.jsx(Ze, { cx: -5, cy: -5 })
      ] });
    case "sweetpotato":
      return /* @__PURE__ */ a.jsxs("g", { transform: "rotate(-25)", children: [
        /* @__PURE__ */ a.jsx("path", { d: "M-14,0 C-8,-7 6,-8 14,-1 C6,6 -8,7 -14,0Z", fill: n, ...B }),
        /* @__PURE__ */ a.jsx("path", { d: "M-6,-2 l3,0.5 M2,1 l3,0.4 M-2,3 l2,0", stroke: r, strokeWidth: 0.9, strokeLinecap: "round" }),
        /* @__PURE__ */ a.jsx("ellipse", { cx: -2, cy: -3, rx: 5, ry: 1.2, fill: "#fff", opacity: 0.3 })
      ] });
    case "chestnut":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsx("path", { d: "M-11,4 C-11,-6 -3,-12 0,-13 C3,-12 11,-6 11,4 C11,9 -11,9 -11,4Z", fill: n, ...B }),
        /* @__PURE__ */ a.jsx("path", { d: "M-11,4 C-11,10 11,10 11,4 C6,6 -6,6 -11,4Z", fill: r, ...B }),
        /* @__PURE__ */ a.jsx("path", { d: "M0,-13 l0,-1.5", stroke: r, strokeWidth: 2, strokeLinecap: "round" }),
        /* @__PURE__ */ a.jsx(Ze, { cx: -4, cy: -4, rx: 3.5, ry: 1.6 })
      ] });
    case "artichoke":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsx("path", { d: "M-1.5,10 L-2,15 L2,15 L1.5,10Z", fill: n, ...B }),
        /* @__PURE__ */ a.jsx("ellipse", { cy: 0, rx: 10, ry: 11, fill: n, ...B }),
        [[-6, 6], [0, 7], [6, 6], [-7, 0], [-2, 1], [3, 1], [8, 0], [-5, -5], [0, -5], [5, -5], [-2, -10], [2, -10]].map(([o, l], c) => /* @__PURE__ */ a.jsx("path", { d: `M${o - 3},${l + 1} Q${o},${l - 4} ${o + 3},${l + 1}`, fill: "none", stroke: r, strokeWidth: 1.1 }, c))
      ] });
    case "kiwi":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsx("circle", { r: 12.5, fill: t.dark ?? "#6a4a2a", ...B }),
        /* @__PURE__ */ a.jsx("circle", { r: 10.5, fill: n }),
        Array.from({ length: 12 }, (o, l) => {
          const c = l * 30 * Math.PI / 180;
          return /* @__PURE__ */ a.jsx("ellipse", { cx: Math.sin(c) * 5.5, cy: -Math.cos(c) * 5.5, rx: 0.6, ry: 1.3, transform: `rotate(${l * 30} ${Math.sin(c) * 5.5} ${-Math.cos(c) * 5.5})`, fill: "#1a1a1a" }, l);
        }),
        /* @__PURE__ */ a.jsx("ellipse", { rx: 3.5, ry: 2.5, fill: r })
      ] });
    case "citrushalf":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsx("circle", { r: 12.5, fill: n, ...B }),
        /* @__PURE__ */ a.jsx("circle", { r: 11, fill: "#f8eedc" }),
        /* @__PURE__ */ a.jsx("circle", { r: 9.8, fill: r }),
        Array.from({ length: 8 }, (o, l) => {
          const c = l * 45 * Math.PI / 180;
          return /* @__PURE__ */ a.jsx("line", { x1: 0, y1: 0, x2: Math.sin(c) * 10, y2: -Math.cos(c) * 10, stroke: "#f8eedc", strokeWidth: 1.1 }, l);
        }),
        /* @__PURE__ */ a.jsx("circle", { r: 1.6, fill: "#f8eedc" }),
        /* @__PURE__ */ a.jsx("circle", { r: 12.5, fill: "none", ...B })
      ] });
    case "mango":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsx("path", { d: "M-11,4 C-13,-6 -3,-13 5,-11 C13,-8 13,4 7,9 C1,13 -8,12 -11,4Z", fill: n, ...B }),
        /* @__PURE__ */ a.jsx("path", { d: "M-9,3 C-11,-4 -4,-9 1,-9 C-3,-5 -5,1 -9,3Z", fill: r, opacity: 0.75 }),
        /* @__PURE__ */ a.jsx(ln, { d: "M5,-11 L6,-13.5" }),
        /* @__PURE__ */ a.jsx(Wt, { c: s, d: "M6,-13 Q12,-16 14,-11 Q9,-10 6,-13Z" })
      ] });
    case "pomelo":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsx("path", { d: "M0,-12 C7,-12 13,-6 13,2 C13,9 7,13 0,13 C-7,13 -13,9 -13,2 C-13,-6 -7,-12 0,-12Z", fill: n, ...B }),
        /* @__PURE__ */ a.jsx("ellipse", { cx: 4, cy: 5, rx: 6, ry: 5, fill: r, opacity: 0.35 }),
        /* @__PURE__ */ a.jsx(Wt, { c: s, d: "M0,-11 Q5,-17 11,-13 Q6,-9 0,-11Z" }),
        /* @__PURE__ */ a.jsx(Ze, { cx: -6, cy: -3 })
      ] });
    case "fennel":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsx("path", { d: "M-3,-3 L-6,-12 M0,-3 L0,-13 M3,-3 L6,-12", stroke: r, strokeWidth: 2 }),
        [[-6, -12], [0, -13], [6, -12]].map(([o, l], c) => /* @__PURE__ */ a.jsx("path", { d: `M${o},${l} l-3,-2 M${o},${l} l3,-2 M${o},${l + 2} l-3,-1 M${o},${l + 2} l3,-1`, stroke: s, strokeWidth: 1 }, c)),
        /* @__PURE__ */ a.jsx("path", { d: "M-4,-4 C-12,-2 -12,10 -4,12 C-1,13 1,13 4,12 C12,10 12,-2 4,-4Z", fill: n, ...B }),
        /* @__PURE__ */ a.jsx("path", { d: "M0,-3 Q-3,4 -1,12 M0,-3 Q3,4 1,12", stroke: r, strokeWidth: 0.8, fill: "none", opacity: 0.6 })
      ] });
    case "drop":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsx("path", { d: "M0,-13 C4,-6 10,-1 10,4 C10,10 5,13 0,13 C-5,13 -10,10 -10,4 C-10,-1 -4,-6 0,-13Z", fill: n, ...B }),
        /* @__PURE__ */ a.jsx("path", { d: "M-5,2 C-5,-1 -3,-4 -1,-6", stroke: r, strokeWidth: 2.2, fill: "none", strokeLinecap: "round" }),
        /* @__PURE__ */ a.jsx("path", { d: "M3,6 l1,-3 l1,2 l2,-1 l-1,3 l2,1 l-3,0 l0,2 l-2,-2 l-2,1 l1,-2 l-2,-1Z", fill: "#c43a2a", opacity: 0.85 })
      ] });
    case "pepper":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsx("path", { d: "M-9,-5 C-12,4 -8,12 -3,11 C-1,13 1,13 3,11 C8,12 12,4 9,-5 C6,-8 -6,-8 -9,-5Z", fill: n, ...B }),
        /* @__PURE__ */ a.jsx("path", { d: "M0,-6 Q-1,4 0,11", stroke: "#00000033", strokeWidth: 1, fill: "none" }),
        /* @__PURE__ */ a.jsx("path", { d: "M-4,-7 Q0,-9 4,-7 L2,-5 L-2,-5Z", fill: r, ...B }),
        /* @__PURE__ */ a.jsx("path", { d: "M0,-8 Q0,-12 3,-14", stroke: r, strokeWidth: 2, fill: "none", strokeLinecap: "round" }),
        /* @__PURE__ */ a.jsx(Ze, { cx: -5, cy: -1, rx: 1.5, ry: 3.5, rot: 10 })
      ] });
    case "mushroom":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsx("path", { d: "M-4,1 L-5,12 Q0,14 5,12 L4,1Z", fill: r, ...B }),
        /* @__PURE__ */ a.jsx("path", { d: "M-13,2 C-13,-10 13,-10 13,2 Q0,4.5 -13,2Z", fill: n, ...B }),
        /* @__PURE__ */ a.jsx("ellipse", { cx: -5, cy: -4, rx: 3, ry: 1.4, fill: "#fff", opacity: 0.35 })
      ] });
    case "vinetomato":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsx("path", { d: "M-12,-10 Q0,-14 12,-9 M-6,-11 L-6,-6 M3,-12 L4,-4", stroke: r, strokeWidth: 1.5, fill: "none", strokeLinecap: "round" }),
        [[-6, 0, 6], [5, 2, 6.5], [-1, 9, 5]].map(([o, l, c], u) => /* @__PURE__ */ a.jsxs("g", { children: [
          /* @__PURE__ */ a.jsx("circle", { cx: o, cy: l, r: c, fill: n, ...B }),
          /* @__PURE__ */ a.jsx("circle", { cx: o - c * 0.4, cy: l - c * 0.4, r: c * 0.22, fill: "#fff", opacity: 0.5 })
        ] }, u))
      ] });
    case "eggplant":
      return /* @__PURE__ */ a.jsxs("g", { transform: "rotate(-30)", children: [
        /* @__PURE__ */ a.jsx("path", { d: "M0,-8 C6,-8 8,-2 8,4 C8,11 4,14 0,14 C-4,14 -8,11 -8,4 C-8,-2 -6,-8 0,-8Z", fill: n, ...B }),
        /* @__PURE__ */ a.jsx("path", { d: "M-5,-8 Q0,-12 5,-8 L3,-5 L0,-7 L-3,-5Z", fill: s, ...B }),
        /* @__PURE__ */ a.jsx("path", { d: "M0,-11 L0,-15", stroke: s, strokeWidth: 2.2, strokeLinecap: "round" }),
        /* @__PURE__ */ a.jsx("ellipse", { cx: -3.5, cy: 2, rx: 1.4, ry: 5, fill: "#fff", opacity: 0.35 })
      ] });
    case "watermelon":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsx("path", { d: "M-13,-2 A13,13 0 0 0 13,-2Z", fill: n, ...B }),
        /* @__PURE__ */ a.jsx("path", { d: "M-11,-2 A11,11 0 0 0 11,-2Z", fill: "#f4f0d8" }),
        /* @__PURE__ */ a.jsx("path", { d: "M-10,-2 A10,10 0 0 0 10,-2Z", fill: r }),
        [[-5, 1], [0, 3], [5, 1], [-2, 6], [3, 6]].map(([o, l], c) => /* @__PURE__ */ a.jsx("ellipse", { cx: o, cy: l, rx: 0.8, ry: 1.3, fill: t.dark ?? "#1a1a1a" }, c)),
        /* @__PURE__ */ a.jsx("path", { d: "M-13,-2 L13,-2", ...B })
      ] });
    case "melon":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsx("circle", { cy: 1, r: 12, fill: n, ...B }),
        /* @__PURE__ */ a.jsx("path", { d: "M-9,-6 Q0,-2 9,-6 M-11,1 Q0,5 11,1 M-9,8 Q0,11 9,8 M-4,-10 Q-1,1 -5,12 M4,-10 Q1,1 5,12", stroke: r, strokeWidth: 0.9, fill: "none", opacity: 0.8 }),
        /* @__PURE__ */ a.jsx("path", { d: "M0,-11 L1,-14", stroke: s, strokeWidth: 2, strokeLinecap: "round" })
      ] });
    case "husk":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsx("path", { d: "M0,-13 C7,-9 12,-1 9,6 C7,11 3,13 0,13 C-3,13 -7,11 -9,6 C-12,-1 -7,-9 0,-13Z", fill: r, ...B }),
        /* @__PURE__ */ a.jsx("path", { d: "M0,-13 L0,13 M0,-13 C-5,-5 -6,5 -3,12 M0,-13 C5,-5 6,5 3,12", stroke: "#c9b07a", strokeWidth: 0.8, fill: "none" }),
        /* @__PURE__ */ a.jsx("circle", { cy: 4, r: 5, fill: n, ...B }),
        /* @__PURE__ */ a.jsx("circle", { cx: -1.6, cy: 2.4, r: 1.2, fill: "#fff", opacity: 0.6 })
      ] });
    case "morel":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsx("path", { d: "M-3,5 L-4,13 Q0,14.5 4,13 L3,5Z", fill: "#efe4d2", ...B }),
        /* @__PURE__ */ a.jsx("path", { d: "M0,-14 C7,-12 9,-2 7,6 Q0,8 -7,6 C-9,-2 -7,-12 0,-14Z", fill: n, ...B }),
        [[-3, -8], [2, -9], [-4, -2], [1, -3], [5, -2], [-2, 3], [3, 3]].map(([o, l], c) => /* @__PURE__ */ a.jsx("ellipse", { cx: o, cy: l, rx: 1.6, ry: 2.2, fill: r }, c))
      ] });
    case "durian":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsx("ellipse", { cy: 1, rx: 11, ry: 12, fill: n, ...B }),
        Array.from({ length: 14 }, (o, l) => {
          const c = l * 360 / 14;
          return /* @__PURE__ */ a.jsx("path", { d: "M-1.6,-11.5 L0,-15 L1.6,-11.5Z", fill: n, ...B, transform: `rotate(${c} 0 1)` }, l);
        }),
        [[-4, -3], [3, -5], [5, 3], [-3, 5], [0, 0]].map(([o, l], c) => /* @__PURE__ */ a.jsx("path", { d: `M${o - 1.5},${l + 1} L${o},${l - 1.5} L${o + 1.5},${l + 1}Z`, fill: r }, c)),
        /* @__PURE__ */ a.jsx("path", { d: "M0,-11 L0,-15", stroke: "#6b4423", strokeWidth: 2, strokeLinecap: "round" })
      ] });
    case "mangosteen":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsx("circle", { cy: 2, r: 11, fill: n, ...B }),
        /* @__PURE__ */ a.jsx("path", { d: "M0,-7 C-6,-11 -9,-6 -4,-5 C-6,-2 -1,-2 0,-4 C1,-2 6,-2 4,-5 C9,-6 6,-11 0,-7Z", fill: s, ...B }),
        /* @__PURE__ */ a.jsx("path", { d: "M0,-8 L0,-12", stroke: s, strokeWidth: 2, strokeLinecap: "round" }),
        /* @__PURE__ */ a.jsx("circle", { cx: -4, cy: -1, r: 1.8, fill: "#fff", opacity: 0.35 })
      ] });
    case "rambutan":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        Array.from({ length: 18 }, (o, l) => {
          const c = l * 360 / 18;
          return /* @__PURE__ */ a.jsx("path", { d: "M0,-9.5 Q2,-13 0.5,-15", stroke: r, strokeWidth: 1.2, fill: "none", strokeLinecap: "round", transform: `rotate(${c} 0 1)` }, l);
        }),
        /* @__PURE__ */ a.jsx("circle", { cy: 1, r: 10, fill: n, ...B }),
        [[-4, -3], [3, -4], [5, 4], [-3, 5], [0, 0]].map(([o, l], c) => /* @__PURE__ */ a.jsx("path", { d: `M${o},${l} q1.5,-2 0.5,-3.5`, stroke: r, strokeWidth: 1, fill: "none" }, c))
      ] });
    case "pricklypear":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsx("path", { d: "M0,-12 C7,-12 10,-4 9,4 C8,10 4,13 0,13 C-4,13 -8,10 -9,4 C-10,-4 -7,-12 0,-12Z", fill: n, ...B }),
        /* @__PURE__ */ a.jsx("ellipse", { cx: 4, cy: 4, rx: 4.5, ry: 6, fill: r, opacity: 0.5 }),
        [[-4, -6], [2, -8], [5, -2], [-6, 1], [-1, 0], [3, 5], [-4, 7], [1, 10]].map(([o, l], c) => /* @__PURE__ */ a.jsxs("g", { children: [
          /* @__PURE__ */ a.jsx("circle", { cx: o, cy: l, r: 0.9, fill: "#f4e8b0" }),
          /* @__PURE__ */ a.jsx("path", { d: `M${o},${l} l1.2,-1.2 M${o},${l} l-1.2,-1.2`, stroke: "#f4e8b0", strokeWidth: 0.5 })
        ] }, c))
      ] });
    case "koreanmelon":
      return /* @__PURE__ */ a.jsxs("g", { transform: "rotate(-20)", children: [
        /* @__PURE__ */ a.jsx("ellipse", { rx: 9.5, ry: 13, fill: n, ...B }),
        [-5, 0, 5].map((o) => /* @__PURE__ */ a.jsx("path", { d: `M${o},-12.5 Q${o * 1.3},0 ${o},12.5`, stroke: r, strokeWidth: 1.4, fill: "none" }, o)),
        /* @__PURE__ */ a.jsx("path", { d: "M0,-13 L0,-15.5", stroke: "#5a7a3a", strokeWidth: 1.8, strokeLinecap: "round" })
      ] });
    case "dates":
      return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsx("path", { d: "M-11,-12 Q0,-8 11,-13", stroke: "#8a6a3a", strokeWidth: 1.4, fill: "none" }),
        [[-7, -9], [-1, -8], [6, -10], [-4, -1], [3, -2], [0, 6]].map(([o, l], c) => /* @__PURE__ */ a.jsxs("g", { children: [
          /* @__PURE__ */ a.jsx("ellipse", { cx: o, cy: l + 4, rx: 3.6, ry: 5.2, fill: c > 3 ? r : n, ...B }),
          /* @__PURE__ */ a.jsx("ellipse", { cx: o - 1.2, cy: l + 2, rx: 0.9, ry: 1.8, fill: "#fff", opacity: 0.4 })
        ] }, c))
      ] });
  }
}
function j3({ art: e, colors: t }) {
  return b3(e, t);
}
const $3 = { local: "rim-gold", import: "rim-copper", yearround: "rim-silver" }, S3 = { local: "field-local", import: "field-import", yearround: "field-year" };
function M3() {
  return /* @__PURE__ */ a.jsx("svg", { width: "0", height: "0", style: { position: "absolute" }, "aria-hidden": !0, children: /* @__PURE__ */ a.jsxs("defs", { children: [
    /* @__PURE__ */ a.jsxs("linearGradient", { id: "rim-gold", x1: "0", y1: "0", x2: "1", y2: "1", children: [
      /* @__PURE__ */ a.jsx("stop", { offset: "0", stopColor: "#f6e2a2" }),
      /* @__PURE__ */ a.jsx("stop", { offset: "0.45", stopColor: "#c99a3e" }),
      /* @__PURE__ */ a.jsx("stop", { offset: "0.7", stopColor: "#8a6424" }),
      /* @__PURE__ */ a.jsx("stop", { offset: "1", stopColor: "#e2c27a" })
    ] }),
    /* @__PURE__ */ a.jsxs("linearGradient", { id: "rim-copper", x1: "0", y1: "0", x2: "1", y2: "1", children: [
      /* @__PURE__ */ a.jsx("stop", { offset: "0", stopColor: "#f4c4a0" }),
      /* @__PURE__ */ a.jsx("stop", { offset: "0.45", stopColor: "#c0703e" }),
      /* @__PURE__ */ a.jsx("stop", { offset: "0.7", stopColor: "#7e3e1e" }),
      /* @__PURE__ */ a.jsx("stop", { offset: "1", stopColor: "#dc9c72" })
    ] }),
    /* @__PURE__ */ a.jsxs("linearGradient", { id: "rim-silver", x1: "0", y1: "0", x2: "1", y2: "1", children: [
      /* @__PURE__ */ a.jsx("stop", { offset: "0", stopColor: "#ffffff" }),
      /* @__PURE__ */ a.jsx("stop", { offset: "0.45", stopColor: "#b4b8bc" }),
      /* @__PURE__ */ a.jsx("stop", { offset: "0.7", stopColor: "#70767c" }),
      /* @__PURE__ */ a.jsx("stop", { offset: "1", stopColor: "#d8dcdf" })
    ] }),
    /* @__PURE__ */ a.jsxs("radialGradient", { id: "field-local", cx: "0.35", cy: "0.3", r: "0.8", children: [
      /* @__PURE__ */ a.jsx("stop", { offset: "0", stopColor: "#fffaf0" }),
      /* @__PURE__ */ a.jsx("stop", { offset: "1", stopColor: "#efe2c4" })
    ] }),
    /* @__PURE__ */ a.jsxs("radialGradient", { id: "field-import", cx: "0.35", cy: "0.3", r: "0.8", children: [
      /* @__PURE__ */ a.jsx("stop", { offset: "0", stopColor: "#f7fbfb" }),
      /* @__PURE__ */ a.jsx("stop", { offset: "1", stopColor: "#d6e4e6" })
    ] }),
    /* @__PURE__ */ a.jsxs("radialGradient", { id: "field-year", cx: "0.35", cy: "0.3", r: "0.8", children: [
      /* @__PURE__ */ a.jsx("stop", { offset: "0", stopColor: "#f6faef" }),
      /* @__PURE__ */ a.jsx("stop", { offset: "1", stopColor: "#d9e4c8" })
    ] }),
    /* @__PURE__ */ a.jsxs("radialGradient", { id: "center-disk", cx: "0.4", cy: "0.35", r: "0.75", children: [
      /* @__PURE__ */ a.jsx("stop", { offset: "0", stopColor: "#fffaf0" }),
      /* @__PURE__ */ a.jsx("stop", { offset: "1", stopColor: "#efe4cc" })
    ] }),
    /* @__PURE__ */ a.jsxs("radialGradient", { id: "center-disk-dark", cx: "0.4", cy: "0.35", r: "0.75", children: [
      /* @__PURE__ */ a.jsx("stop", { offset: "0", stopColor: "#2e281f" }),
      /* @__PURE__ */ a.jsx("stop", { offset: "1", stopColor: "#1a1611" })
    ] }),
    /* @__PURE__ */ a.jsx("filter", { id: "pin-shadow", x: "-50%", y: "-50%", width: "200%", height: "200%", children: /* @__PURE__ */ a.jsx("feDropShadow", { dx: "0", dy: "1.6", stdDeviation: "1.6", floodColor: "#3a2a10", floodOpacity: "0.35" }) }),
    /* @__PURE__ */ a.jsx("filter", { id: "soft-shadow", x: "-20%", y: "-20%", width: "140%", height: "140%", children: /* @__PURE__ */ a.jsx("feDropShadow", { dx: "0", dy: "6", stdDeviation: "10", floodColor: "#3a2a10", floodOpacity: "0.18" }) })
  ] }) });
}
const cu = R.memo(function({ item: t, r: n, status: r = "season" }) {
  const s = (n - 3.2) / 14.5;
  return /* @__PURE__ */ a.jsxs("g", { className: `badge s-${r}`, children: [
    r === "peak" && /* @__PURE__ */ a.jsx("circle", { className: "peak-halo", r: n + 5, fill: "none", stroke: t.colors.main, strokeWidth: 2 }),
    /* @__PURE__ */ a.jsx("circle", { r: n + 2.2, fill: `url(#${$3[t.origin]})`, filter: "url(#pin-shadow)" }),
    /* @__PURE__ */ a.jsx("circle", { r: n - 0.3, fill: `url(#${S3[t.origin]})`, stroke: "#00000026", strokeWidth: 0.6 }),
    /* @__PURE__ */ a.jsx("g", { transform: `scale(${s})`, children: /* @__PURE__ */ a.jsx(j3, { art: t.art, colors: t.colors }) }),
    /* @__PURE__ */ a.jsx(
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
function cl({ item: e, size: t = 32, status: n }) {
  return /* @__PURE__ */ a.jsx("svg", { width: t, height: t, viewBox: "-22 -22 44 44", "aria-hidden": !0, className: "mini-badge", children: /* @__PURE__ */ a.jsx(cu, { item: e, r: 18, status: n === "peak" ? "season" : n }) });
}
const yg = R.createContext({ status: "loading" }), C3 = 3 * 60 * 60 * 1e3;
function E3({ children: e }) {
  const [t, n] = R.useState({ status: "loading" });
  return R.useEffect(() => {
    let r = !0;
    const s = new AbortController(), i = () => ox(s.signal).then((l) => r && n({ status: "ready", byItem: l })).catch(() => r && n((l) => l.status === "ready" ? l : { status: "error" }));
    i();
    const o = setInterval(i, C3);
    return () => {
      r = !1, s.abort(), clearInterval(o);
    };
  }, []), /* @__PURE__ */ a.jsx(yg.Provider, { value: t, children: e });
}
const Td = () => R.useContext(yg), L3 = { winter: "#e9eff2", spring: "#6a4a30", summer: "#77583a", autumn: "#6e4a2e" }, yp = {
  winter: ["#8a7a5a", "#9a8a6a", "#7a6a4e"],
  spring: ["#8fcf5a", "#a8dc6a", "#7abf4a", "#b6e27a"],
  summer: ["#4f9a3a", "#3f8a32", "#5fae44", "#6ab84a"],
  autumn: ["#c9a24a", "#b8903a", "#d9b45a", "#a88a3a"]
}, N3 = { winter: 12, spring: 30, summer: 44, autumn: 34 }, T3 = { winter: [4, 9], spring: [10, 22], summer: [20, 40], autumn: [14, 28] }, A3 = {
  winter: [],
  spring: ["#b48ad8", "#f2d24a", "#fbf6fb", "#e86a9a", "#8a9ae8"],
  summer: ["#f2c42a", "#e8503a", "#7a8ae0", "#ffffff", "#f08a3a", "#e85a9a"],
  autumn: ["#d9a42a", "#8a6ac8", "#e8c44a"]
}, xp = ["#d9542a", "#e8962a", "#b8362a", "#c9a22a", "#a8462a"], hr = (e, t) => `rotate(${e.toFixed(2)}) translate(0 ${-t})`, F3 = R.memo(function({ soil0: t, soil1: n, plants: r, dark: s = !1 }) {
  const i = gp(7), o = [], l = [];
  for (let f = 0; f < 12; f++) {
    const h = Va(f), d = f * 30;
    o.push(/* @__PURE__ */ a.jsx("path", { d: gr(t, n, d, d + 30), fill: s && h === "winter" ? "#a9bac4" : L3[h] }, `soil${f}`));
    for (let p = 0; p < N3[h]; p++) {
      const w = d + i() * 30, [m, x] = T3[h], k = m + i() * (x - m), M = (i() - 0.5) * k * 0.5, S = 0.9 + i() * 0.9, L = yp[h][Math.floor(i() * yp[h].length)];
      o.push(
        /* @__PURE__ */ a.jsx("g", { transform: hr(w, n - 1), children: /* @__PURE__ */ a.jsx(
          "path",
          {
            className: "sway",
            style: { animationDelay: `${(-i() * 4).toFixed(2)}s`, animationDuration: `${(3 + i() * 2.5).toFixed(2)}s` },
            d: `M${-S},0 Q${M * 0.3 - S * 0.4},${-k * 0.55} ${M},${-k} Q${M * 0.3 + S * 0.4},${-k * 0.55} ${S},0Z`,
            fill: L
          }
        ) }, `g${f}-${p}`)
      );
    }
    const g = A3[h], y = h === "summer" ? 7 : h === "spring" ? 6 : h === "autumn" ? 4 : 0;
    for (let p = 0; p < y; p++) {
      const w = d + 2 + i() * 26, m = (h === "summer" ? 24 : 14) + i() * 16, x = g[Math.floor(i() * g.length)], k = h === "summer" && i() < 0.18, M = k ? 4.4 : 2.4 + i() * 1.2;
      l.push(
        /* @__PURE__ */ a.jsx("g", { transform: hr(w, n - 1), children: /* @__PURE__ */ a.jsxs("g", { className: "sway", style: { animationDelay: `${(-i() * 4).toFixed(2)}s` }, children: [
          /* @__PURE__ */ a.jsx("path", { d: `M0,0 Q${(i() - 0.5) * 6},${-m / 2} 0,${-m}`, stroke: "#4a8a3a", strokeWidth: 1, fill: "none" }),
          /* @__PURE__ */ a.jsx("ellipse", { cx: 2.5, cy: -m * 0.45, rx: 2.6, ry: 1.1, fill: "#5a9a3a", transform: `rotate(-30 2.5 ${-m * 0.45})` }),
          [0, 72, 144, 216, 288].map((S) => /* @__PURE__ */ a.jsx("ellipse", { cx: 0, cy: -m - M * 0.75, rx: M * 0.55, ry: M * 0.85, fill: k ? "#f2c42a" : x, transform: `rotate(${S} 0 ${-m})` }, S)),
          /* @__PURE__ */ a.jsx("circle", { cy: -m, r: M * 0.45, fill: k ? "#6a3a1a" : "#f6d24a" })
        ] }) }, `f${f}-${p}`)
      );
    }
    if (s && (h === "summer" || f === 8))
      for (let p = 0; p < 7; p++) {
        const w = d + i() * 30, m = n + 10 + i() * 50;
        l.push(
          /* @__PURE__ */ a.jsx("g", { transform: hr(w, m), children: /* @__PURE__ */ a.jsx("circle", { className: "firefly", style: { animationDelay: `${(-i() * 4).toFixed(2)}s`, animationDuration: `${(2.5 + i() * 2.5).toFixed(2)}s` }, r: 1.6, fill: "#f6e27a" }) }, `ff${f}-${p}`)
        );
      }
    if (h === "autumn")
      for (let p = 0; p < 9; p++) {
        const w = d + i() * 30, m = i() * 360, x = xp[Math.floor(i() * xp.length)];
        l.push(
          /* @__PURE__ */ a.jsxs("g", { transform: `${hr(w, n - 2 + i() * 6)} rotate(${m.toFixed(0)})`, children: [
            /* @__PURE__ */ a.jsx("path", { d: "M0,-3.5 C2.5,-2 2.5,2 0,3.5 C-2.5,2 -2.5,-2 0,-3.5Z", fill: x }),
            /* @__PURE__ */ a.jsx("path", { d: "M0,-3.5 L0,3.5", stroke: "#00000033", strokeWidth: 0.4 })
          ] }, `l${f}-${p}`)
        );
      }
    if (h === "winter") {
      for (let p = 0; p < 2; p++) {
        const w = d + 6 + p * 14 + i() * 6, m = 18 + i() * 12;
        l.push(
          /* @__PURE__ */ a.jsxs("g", { transform: hr(w, n - 1), children: [
            /* @__PURE__ */ a.jsx("rect", { x: -1, y: -3, width: 2, height: 3, fill: "#5a3a22" }),
            [0, 1, 2].map((x) => {
              const k = -3 - x * (m / 3.4), M = (3 - x) * 3 + 1;
              return /* @__PURE__ */ a.jsxs("g", { children: [
                /* @__PURE__ */ a.jsx("path", { d: `M${-M},${k} L0,${k - m / 2.4} L${M},${k}Z`, fill: "#2f5a42" }),
                /* @__PURE__ */ a.jsx("path", { d: `M${-M * 0.6},${k - m / 6} L0,${k - m / 2.4} L${M * 0.6},${k - m / 6}`, fill: "#f6fafc", opacity: 0.9 })
              ] }, x);
            })
          ] }, `p${f}-${p}`)
        );
      }
      for (let p = 0; p < 10; p++) {
        const w = d + i() * 30, m = n + 8 + i() * 50;
        l.push(
          /* @__PURE__ */ a.jsx("g", { transform: hr(w, m), children: /* @__PURE__ */ a.jsx("circle", { className: "snow", style: { animationDelay: `${(-i() * 6).toFixed(2)}s` }, r: 0.9 + i() * 1.3, fill: "#ffffff", stroke: "#c9d6dd", strokeWidth: 0.3 }) }, `s${f}-${p}`)
        );
      }
    }
  }
  const c = gp(42), u = r.map((f) => {
    const h = f.angle + (c() - 0.5) * 8, d = 30 + c() * 18, g = (c() - 0.5) * 8;
    return /* @__PURE__ */ a.jsx("g", { transform: hr(h, n - 1), children: /* @__PURE__ */ a.jsxs("g", { className: "sway slow", style: { animationDelay: `${(-c() * 5).toFixed(2)}s` }, children: [
      /* @__PURE__ */ a.jsx("path", { d: `M0,0 Q${g},${-d / 2} ${g * 0.6},${-d}`, stroke: f.leaf, strokeWidth: 1.6, fill: "none" }),
      /* @__PURE__ */ a.jsx("path", { d: `M0,${-d * 0.35} C5,${-d * 0.42} 9,${-d * 0.55} 10,${-d * 0.62} C5,${-d * 0.6} 2,${-d * 0.5} 0,${-d * 0.35}Z`, fill: f.leaf }),
      /* @__PURE__ */ a.jsx("path", { d: `M0,${-d * 0.55} C-5,${-d * 0.62} -9,${-d * 0.75} -10,${-d * 0.82} C-5,${-d * 0.8} -2,${-d * 0.7} 0,${-d * 0.55}Z`, fill: f.leaf }),
      /* @__PURE__ */ a.jsx("circle", { cx: g * 0.6, cy: -d - 3, r: 4.6, fill: f.fruit, stroke: "#a8843c", strokeWidth: 0.7 }),
      /* @__PURE__ */ a.jsx("circle", { cx: g * 0.6 - 1.4, cy: -d - 4.4, r: 1.2, fill: "#fff", opacity: 0.6 })
    ] }) }, `plant-${f.id}`);
  });
  return /* @__PURE__ */ a.jsxs("g", { className: "flora", pointerEvents: "none", children: [
    o,
    u,
    l
  ] });
}), ve = {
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
}, I3 = {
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
function z3() {
  const e = ar.filter((s) => s.origin === "local"), t = ar.filter((s) => s.origin === "import"), n = ar.filter((s) => s.origin === "yearround"), r = n.map((s, i) => {
    const o = i * 360 / n.length + 45, [l, c] = gn((ve.yrIn + ve.yrOut) / 2, o);
    return { item: s, anchor: o, run: [], main: !0, x: l, y: c, r: 13, angle: o };
  });
  return [
    ...mp(e, [288, 327, 366], 17),
    ...mp(t, [174, 210, 245], 16),
    ...r
  ];
}
function kp(e, t, n, r) {
  const { status: s } = Ls(e, t);
  return !n.length || n.includes(t) ? s : mg(e).some((o) => o !== n && o.includes(t)) ? "off" : r ? s : "off";
}
function wp({ r: e }) {
  const t = e * 0.78, n = -e * 0.78;
  return /* @__PURE__ */ a.jsxs("g", { className: "sale-tag", transform: `translate(${t} ${n})`, children: [
    /* @__PURE__ */ a.jsx("circle", { r: 5.2, fill: "#c8384a", stroke: "url(#rim-gold)", strokeWidth: 1.4 }),
    /* @__PURE__ */ a.jsx("text", { y: 2.4, textAnchor: "middle", fontSize: 6.5, fontWeight: 700, fill: "#fff", children: "%" })
  ] });
}
function R3({ month: e, rot: t, visible: n, focusId: r, onHover: s, onMove: i, onLeave: o, onPick: l, onMonth: c, dark: u }) {
  var M;
  const f = R.useMemo(z3, []), h = I3[u ? "dark" : "light"], d = Mt(), g = Td(), y = R.useMemo(() => {
    const S = /* @__PURE__ */ new Set();
    if (g.status === "ready")
      for (const [L, z] of g.byItem) z.some((N) => od(N)) && S.add(L);
    return S;
  }, [g]), p = R.useMemo(
    () => f.filter((S) => S.item.origin === "local").map((S, L) => ({ id: `${S.item.id}-${L}`, angle: S.anchor, fruit: S.item.colors.main, leaf: S.item.colors.leaf ?? "#4a8a3a" })),
    [f]
  ), w = ((M = f.find((S) => S.item.id === r)) == null ? void 0 : M.item) ?? null, m = R.useMemo(() => {
    let S = 0, L = 0;
    for (const z of ar) {
      const N = Ls(z, e).status;
      N !== "peak" && N !== "season" || (z.origin === "import" ? L++ : z.origin === "local" && S++);
    }
    return { local: S, imp: L };
  }, [e]), x = R.useMemo(() => {
    const S = [];
    for (let L = 0; L < 12; L++) {
      const z = Va(L), N = L * 30, Q = N + 30;
      S.push(
        /* @__PURE__ */ a.jsx("path", { d: gr(ve.locIn, ve.locOut, N, Q), fill: h.band[z][0] }, `loc${L}`),
        /* @__PURE__ */ a.jsx("path", { d: gr(ve.impIn, ve.impOut, N, Q), fill: h.band[z][1] }, `imp${L}`),
        /* @__PURE__ */ a.jsx("path", { d: gr(ve.yrIn, ve.yrOut, N, Q), fill: h.year }, `yr${L}`)
      );
      const [K, O] = gn(ve.yrIn, N), [se, ae] = gn(ve.monthOut, N);
      S.push(/* @__PURE__ */ a.jsx("line", { x1: K, y1: O, x2: se, y2: ae, stroke: h.divider, strokeOpacity: u ? 0.08 : 0.14, strokeWidth: 1 }, `div${L}`));
    }
    return S;
  }, [h, u]), k = (S) => Va(S) === "winter";
  return /* @__PURE__ */ a.jsxs("svg", { className: "wheel", viewBox: "-540 -540 1080 1080", role: "img", "aria-label": d.t.wheelLabel(d.months[e]), children: [
    /* @__PURE__ */ a.jsxs("g", { transform: `rotate(${t})`, children: [
      /* @__PURE__ */ a.jsx("circle", { r: ve.monthOut, fill: h.base, filter: "url(#soft-shadow)" }),
      x,
      /* @__PURE__ */ a.jsx("circle", { r: ve.locIn - 1, fill: "none", stroke: "#a8843c", strokeOpacity: 0.35, strokeWidth: 1.2 }),
      /* @__PURE__ */ a.jsx("circle", { r: ve.impIn - 1, fill: "none", stroke: "#a8843c", strokeOpacity: 0.35, strokeWidth: 1.2 }),
      /* @__PURE__ */ a.jsx("circle", { r: ve.locOut + 1, fill: "none", stroke: "#a8843c", strokeOpacity: 0.5, strokeWidth: 1.5 }),
      Array.from({ length: 12 }, (S, L) => {
        const [z, N] = gn((ve.monthIn + ve.monthOut) / 2, L * 30 + 15);
        return /* @__PURE__ */ a.jsxs("g", { className: "month-seg", onClick: () => c(L), children: [
          /* @__PURE__ */ a.jsx(
            "path",
            {
              d: gr(ve.monthIn, ve.monthOut, L * 30 + 0.4, L * 30 + 29.6),
              fill: h.month[Va(L)],
              opacity: L === e ? 1 : 0.7
            }
          ),
          /* @__PURE__ */ a.jsx(
            "text",
            {
              x: z,
              y: N,
              transform: `rotate(${-t} ${z} ${N})`,
              className: `month-label${L === e ? " current" : ""}${k(L) ? " cool" : ""}`,
              textAnchor: "middle",
              dominantBaseline: "central",
              children: d.mon[L].toUpperCase()
            }
          )
        ] }, `m${L}`);
      }),
      /* @__PURE__ */ a.jsx(F3, { soil0: ve.soil0, soil1: ve.soil1, plants: p, dark: u }),
      w && w.sources.map((S, L) => {
        const [z, N] = w.origin === "local" ? [ve.locIn, ve.locOut] : w.origin === "import" ? [ve.impIn, ve.impOut] : [ve.yrIn, ve.yrOut];
        return [
          [S.storage ?? [], 0.12],
          [S.months, 0.22],
          [S.peak ?? [], 0.3]
        ].flatMap(
          ([K, O], se) => Ed(K).map(([ae, q]) => /* @__PURE__ */ a.jsx(
            "path",
            {
              d: gr(z + 2, N - 2, ae * 30 + 1, ae * 30 + q * 30 - 1),
              fill: w.colors.main,
              opacity: O,
              pointerEvents: "none"
            },
            `arc${L}-${se}-${ae}`
          ))
        );
      })
    ] }),
    /* @__PURE__ */ a.jsx("path", { d: gr(ve.yrIn, ve.monthOut, -15, 15), fill: h.wedge, opacity: h.wedgeOpacity, stroke: "#a8843c", strokeOpacity: 0.55, strokeWidth: 1.2, pointerEvents: "none" }),
    /* @__PURE__ */ a.jsx("path", { d: "M0,-394 l-7,-11 l14,0Z", fill: "#a8843c", pointerEvents: "none" }),
    /* @__PURE__ */ a.jsxs("g", { transform: `rotate(${t})`, children: [
      f.map(({ item: S, x: L, y: z, r: N, run: Q, main: K }, O) => {
        if (!n.has(S.id)) return null;
        const se = kp(S, e, Q, K), ae = S.id === r;
        return /* @__PURE__ */ a.jsxs(
          "g",
          {
            transform: `translate(${L.toFixed(2)} ${z.toFixed(2)}) rotate(${-t})`,
            className: `pin${ae ? " active" : ""}`,
            tabIndex: 0,
            role: "button",
            "aria-label": `${d.item(S).name}: ${d.t.status[se]}`,
            onMouseEnter: (q) => s(S, q),
            onMouseMove: i,
            onMouseLeave: o,
            onFocus: () => s(S, null),
            onBlur: o,
            onClick: () => l(S),
            onKeyDown: (q) => {
              (q.key === "Enter" || q.key === " ") && (q.preventDefault(), l(S));
            },
            children: [
              /* @__PURE__ */ a.jsx("circle", { className: "pin-hit", r: N + 2, fill: "none", pointerEvents: "all" }),
              /* @__PURE__ */ a.jsxs("g", { className: "pin-inner", pointerEvents: "none", children: [
                /* @__PURE__ */ a.jsx(cu, { item: S, r: N, status: se }),
                y.has(S.id) && /* @__PURE__ */ a.jsx(wp, { r: N })
              ] })
            ]
          },
          `${S.id}-${O}`
        );
      }),
      f.filter((S) => S.item.id === r && n.has(S.item.id)).map((S, L) => /* @__PURE__ */ a.jsx("g", { transform: `translate(${S.x.toFixed(2)} ${S.y.toFixed(2)}) rotate(${-t})`, className: "pin-overlay", pointerEvents: "none", children: /* @__PURE__ */ a.jsxs("g", { className: "pin-inner", children: [
        /* @__PURE__ */ a.jsx(cu, { item: S.item, r: S.r, status: kp(S.item, e, S.run, S.main) }),
        y.has(S.item.id) && /* @__PURE__ */ a.jsx(wp, { r: S.r })
      ] }) }, `focus-${L}`))
    ] }),
    /* @__PURE__ */ a.jsxs("g", { pointerEvents: "none", children: [
      /* @__PURE__ */ a.jsx("circle", { r: ve.center, fill: `url(#${h.disk})`, stroke: "url(#rim-gold)", strokeWidth: 5, filter: "url(#pin-shadow)" }),
      /* @__PURE__ */ a.jsx("circle", { r: ve.center - 9, fill: "none", stroke: "#a8843c", strokeOpacity: 0.4, strokeWidth: 0.8 }),
      /* @__PURE__ */ a.jsx("text", { y: -22, className: "center-kicker", textAnchor: "middle", children: d.t.kicker }),
      /* @__PURE__ */ a.jsx("text", { y: 12, className: "center-month", textAnchor: "middle", children: d.months[e] }),
      /* @__PURE__ */ a.jsx("text", { y: 38, className: "center-counts", textAnchor: "middle", children: d.t.counts(m.local, m.imp) })
    ] })
  ] });
}
const xg = Object.fromEntries(
  ad.filter((e) => e.tracker).map((e) => [e.tracker, { name: e.name, color: e.color ?? "#a8843c" }])
), Po = (e) => {
  var t;
  return ((t = xg[e]) == null ? void 0 : t.name) ?? e;
}, uu = (e) => {
  var t;
  return ((t = xg[e]) == null ? void 0 : t.color) ?? "#a8843c";
};
function kg() {
  const { lang: e } = Mt(), t = new Intl.DateTimeFormat(e === "de" ? "de-DE" : "en-CA", { day: "numeric", month: "short" });
  return (n) => t.format(/* @__PURE__ */ new Date(`${n}T12:00:00`));
}
function _3({ rows: e, per: t }) {
  const n = kg(), r = e.map((p) => ({ r: p, c: $n(p) })).filter((p) => p.c && p.c.per === t).map((p) => ({ store: p.r.store, t: Date.parse(p.r.observed_on), cents: p.c.cents, day: p.r.observed_on })).sort((p, w) => p.t - w.t);
  if (r.length < 2) return null;
  const s = 320, i = 120, o = { l: 40, r: 10, t: 10, b: 22 }, l = r[0].t, c = Math.max(r[r.length - 1].t, l + 7 * 864e5), u = Math.min(...r.map((p) => p.cents)), f = Math.max(...r.map((p) => p.cents)), h = Math.max(f - u, 20), d = (p) => o.l + (p - l) / (c - l) * (s - o.l - o.r), g = (p) => o.t + (1 - (p - u + h * 0.1) / (h * 1.2)) * (i - o.t - o.b), y = [...new Set(r.map((p) => p.store))];
  return /* @__PURE__ */ a.jsxs("svg", { className: "deal-chart", viewBox: `0 0 ${s} ${i}`, role: "img", "aria-label": "price history", children: [
    /* @__PURE__ */ a.jsx("line", { x1: o.l, x2: s - o.r, y1: i - o.b, y2: i - o.b, className: "axis" }),
    /* @__PURE__ */ a.jsx("text", { x: o.l - 6, y: g(f) + 4, className: "tick", textAnchor: "end", children: fi(f) }),
    f !== u && /* @__PURE__ */ a.jsx("text", { x: o.l - 6, y: g(u) + 4, className: "tick", textAnchor: "end", children: fi(u) }),
    /* @__PURE__ */ a.jsx("text", { x: o.l, y: i - 6, className: "tick", children: n(r[0].day) }),
    /* @__PURE__ */ a.jsx("text", { x: s - o.r, y: i - 6, className: "tick", textAnchor: "end", children: n(r[r.length - 1].day) }),
    y.map((p) => {
      const w = r.filter((m) => m.store === p);
      return /* @__PURE__ */ a.jsxs("g", { children: [
        w.length > 1 && /* @__PURE__ */ a.jsx(
          "polyline",
          {
            points: w.map((m) => `${d(m.t)},${g(m.cents)}`).join(" "),
            fill: "none",
            stroke: uu(p),
            strokeWidth: 1.5,
            strokeOpacity: 0.7
          }
        ),
        w.map((m, x) => /* @__PURE__ */ a.jsx("circle", { cx: d(m.t), cy: g(m.cents), r: 3.2, fill: uu(p), stroke: "var(--paper-2)", strokeWidth: 1, children: /* @__PURE__ */ a.jsx("title", { children: `${Po(p)} · ${n(m.day)} · ${fi(m.cents)}/${t}` }) }, x))
      ] }, p);
    })
  ] });
}
function D3({ item: e }) {
  var g;
  const t = Td(), { t: n } = Mt(), r = kg();
  if (t.status === "loading") return /* @__PURE__ */ a.jsx("p", { className: "fine", children: n.deals.loading });
  if (t.status === "error") return /* @__PURE__ */ a.jsx("p", { className: "fine", children: n.deals.error });
  const s = t.byItem.get(e.id) ?? [], i = s.filter((y) => od(y)), o = /* @__PURE__ */ new Set(), l = i.filter((y) => {
    const p = `${y.store}|${y.name}|${y.price_cents}`;
    return o.has(p) ? !1 : (o.add(p), !0);
  }), c = s.map((y) => {
    var p;
    return (p = $n(y)) == null ? void 0 : p.per;
  }).filter(Boolean), u = c.filter((y) => y === "lb").length >= c.filter((y) => y === "ea").length ? "lb" : "ea", f = s.filter((y) => {
    var p;
    return ((p = $n(y)) == null ? void 0 : p.per) === u;
  }), h = f.reduce(
    (y, p) => !y || $n(p).cents < $n(y).cents ? p : y,
    null
  ), d = s.reduce((y, p) => p.observed_on < y ? p.observed_on : y, ((g = s[0]) == null ? void 0 : g.observed_on) ?? "");
  return /* @__PURE__ */ a.jsxs("div", { className: "deals", children: [
    l.length === 0 ? /* @__PURE__ */ a.jsx("p", { className: "fine", children: n.deals.none }) : /* @__PURE__ */ a.jsx("ul", { className: "deal-list", children: l.map((y) => /* @__PURE__ */ a.jsxs("li", { children: [
      /* @__PURE__ */ a.jsxs("span", { className: "deal-store", children: [
        /* @__PURE__ */ a.jsx("i", { style: { background: uu(y.store) } }),
        Po(y.store)
      ] }),
      /* @__PURE__ */ a.jsx("span", { className: "deal-price", children: K0(y) }),
      /* @__PURE__ */ a.jsxs("span", { className: "deal-line", children: [
        y.name,
        y.valid_to && ` · ${n.deals.until(r(y.valid_to))}`
      ] })
    ] }, `${y.store}|${y.name}|${y.price_cents}`)) }),
    l.some((y) => !$n(y)) && /* @__PURE__ */ a.jsx("p", { className: "fine", children: n.deals.unitNote }),
    s.length > 0 && /* @__PURE__ */ a.jsxs("div", { className: "deal-history", children: [
      /* @__PURE__ */ a.jsx("h4", { children: n.deals.history }),
      /* @__PURE__ */ a.jsx(_3, { rows: s, per: u }),
      /* @__PURE__ */ a.jsxs("p", { className: "fine", children: [
        n.deals.since(s.length, r(d)),
        h && /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
          " · ",
          n.deals.lowest(`${fi($n(h).cents)}/${u}`, Po(h.store), r(h.observed_on))
        ] })
      ] }),
      f.length < 2 && /* @__PURE__ */ a.jsx("p", { className: "fine", children: n.deals.building })
    ] })
  ] });
}
function P3({ onPick: e, items: t }) {
  const n = Td(), r = Mt();
  if (n.status !== "ready") return /* @__PURE__ */ a.jsx("p", { className: "fine", children: n.status === "loading" ? r.t.deals.loading : r.t.deals.error });
  const s = t.map((i) => {
    const o = (n.byItem.get(i.id) ?? []).filter((c) => od(c));
    if (!o.length) return null;
    const l = [...o].sort((c, u) => {
      var f, h;
      return (((f = $n(c)) == null ? void 0 : f.cents) ?? 1e9) - (((h = $n(u)) == null ? void 0 : h.cents) ?? 1e9);
    })[0];
    return { p: i, best: l };
  }).filter(Boolean);
  return s.length ? /* @__PURE__ */ a.jsx("div", { className: "chips", children: s.map(({ p: i, best: o }) => /* @__PURE__ */ a.jsxs("button", { className: "chip deal-chip", onClick: () => e(i), children: [
    /* @__PURE__ */ a.jsx(cl, { item: i, size: 26 }),
    r.item(i).name,
    /* @__PURE__ */ a.jsxs("span", { className: "chip-price", children: [
      K0(o),
      " · ",
      Po(o.store)
    ] })
  ] }, i.id)) }) : /* @__PURE__ */ a.jsx("p", { className: "fine", children: r.t.deals.noneThisWeek });
}
const wg = {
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
}, vp = {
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
}, O3 = {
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
}, B3 = ["vitC", "vitA", "vitK", "folate", "vitB6", "potassium", "magnesium", "iron", "calcium"], vg = (e, t) => t == null || !vp[e] ? null : t / vp[e] * 100;
function ni(e, t) {
  const n = e >= 100 ? 0 : e >= 10 || e >= 1 ? 1 : 2;
  return e.toLocaleString(t === "de" ? "de-DE" : "en-CA", { maximumFractionDigits: n });
}
function W3({ item: e }) {
  const { t, lang: n } = Mt(), r = wg[e.id];
  if (!r) return /* @__PURE__ */ a.jsx("p", { className: "fine", children: t.nutrition.none });
  const s = r.per100g, i = ["carbs", "sugars", "fibre", "protein", "fat"], o = B3.map((l) => ({ k: l, pct: vg(l, s[l]) })).filter((l) => l.pct != null && l.pct >= 1).sort((l, c) => c.pct - l.pct).slice(0, 5);
  return /* @__PURE__ */ a.jsxs("div", { className: "nutrition", children: [
    /* @__PURE__ */ a.jsxs("div", { className: "nut-head", children: [
      /* @__PURE__ */ a.jsx("span", { className: "nut-kcal", children: s.kcal != null ? ni(s.kcal, n) : "–" }),
      /* @__PURE__ */ a.jsx("span", { className: "nut-kcal-unit", children: "kcal" }),
      /* @__PURE__ */ a.jsx("span", { className: "nut-per", children: t.nutrition.per100 })
    ] }),
    /* @__PURE__ */ a.jsx("dl", { className: "nut-macros", children: i.map((l) => /* @__PURE__ */ a.jsxs("div", { className: l === "sugars" ? "sub" : "", children: [
      /* @__PURE__ */ a.jsx("dt", { children: t.nutrition.names[l] }),
      /* @__PURE__ */ a.jsx("dd", { children: s[l] != null ? `${ni(s[l], n)} g` : "–" })
    ] }, l)) }),
    o.length > 0 && /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
      /* @__PURE__ */ a.jsx("h4", { children: t.nutrition.micros }),
      /* @__PURE__ */ a.jsx("ul", { className: "nut-micros", children: o.map(({ k: l, pct: c }) => /* @__PURE__ */ a.jsxs("li", { children: [
        /* @__PURE__ */ a.jsx("span", { className: "nut-name", children: t.nutrition.names[l] }),
        /* @__PURE__ */ a.jsx("span", { className: "nut-bar", "aria-hidden": !0, children: /* @__PURE__ */ a.jsx("i", { style: { width: `${Math.min(100, c)}%` } }) }),
        /* @__PURE__ */ a.jsxs("span", { className: "nut-pct", children: [
          ni(c, n),
          " %",
          /* @__PURE__ */ a.jsxs("small", { children: [
            " · ",
            ni(s[l], n),
            " ",
            O3[l]
          ] })
        ] })
      ] }, l)) })
    ] }),
    r.standIn && /* @__PURE__ */ a.jsx("p", { className: "note", children: t.nutrition.standIn(r.usda) }),
    /* @__PURE__ */ a.jsx("p", { className: "fine", children: t.nutrition.source(r.usda, r.fdcId) })
  ] });
}
function K3({ items: e, onPick: t }) {
  const n = Mt(), s = ["vitC", "fibre", "potassium"].map((i) => {
    const o = e.map((l) => {
      var c;
      return { p: l, pct: vg(i, (c = wg[l.id]) == null ? void 0 : c.per100g[i]) };
    }).filter((l) => l.pct != null && l.pct > 0).sort((l, c) => c.pct - l.pct).slice(0, 3);
    return { k: i, top: o };
  }).filter((i) => i.top.length);
  return s.length ? /* @__PURE__ */ a.jsxs("div", { className: "nut-stars", children: [
    s.map(({ k: i, top: o }) => /* @__PURE__ */ a.jsxs("div", { className: "nut-star-row", children: [
      /* @__PURE__ */ a.jsx("span", { className: "nut-star-label", children: n.t.nutrition.names[i] }),
      /* @__PURE__ */ a.jsx("div", { className: "chips", children: o.map(({ p: l, pct: c }) => /* @__PURE__ */ a.jsxs("button", { className: "chip", onClick: () => t(l), children: [
        /* @__PURE__ */ a.jsx(cl, { item: l, size: 22 }),
        n.item(l).name,
        /* @__PURE__ */ a.jsxs("span", { className: "chip-price", children: [
          ni(c, n.lang),
          " %"
        ] })
      ] }, l.id)) })
    ] }, i)),
    /* @__PURE__ */ a.jsx("p", { className: "fine", children: n.t.nutrition.starsNote })
  ] }) : null;
}
const H3 = {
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
}, Ve = (e, t, n, r) => ({
  rating: e >= 150 ? "low" : "limited",
  upTo: e,
  types: t,
  src: n,
  note: r
}), st = (e, t) => ({ rating: "high", types: e, src: "monash-list", note: t }), Gs = { rating: "low", src: "monash-list" }, nc = (e, t) => ({ rating: "limited", at: e, src: "monash-fibre", note: t }), ue = (e, t) => ({ rating: "untested", note: e, src: t }), U3 = {
  // ── Ontario ──
  maple: Gs,
  ramps: ue({ en: "Not tested. Ramps are alliums, like garlic and onion, which are high in fructans.", de: "Nicht getestet. Bärlauch-Verwandte sind Lauchgewächse wie Knoblauch und Zwiebel, und die sind reich an Fruktanen." }),
  rhubarb: Ve(500, void 0, "ge-fruit"),
  fiddleheads: ue(),
  asparagus: st(void 0),
  strawberries: Ve(74, ["fructose"], "ge-fruit"),
  peas: st(void 0, { en: "Monash lists green peas as high.", de: "Monash führt grüne Erbsen als FODMAP-reich." }),
  lettuce: Gs,
  cherries: st(["fructose", "sorbitol"]),
  raspberries: Ve(74, ["fructose"], "ge-fruit"),
  blueberries: Ve(500, void 0, "ge-fruit"),
  corn: nc(38, { en: "Half a cob (38 g, fresh) tested low.", de: "Ein halber Kolben (38 g, frisch) wurde als arm getestet." }),
  zucchini: { rating: "limited", upTo: 65, src: "ge-apples" },
  tomatoes: ue({ en: "Published figures disagree, so none is shown here.", de: "Die veröffentlichten Werte widersprechen sich, daher steht hier keiner." }),
  peaches: st(["sorbitol"]),
  plums: st(["sorbitol"]),
  pears: st(["fructose"]),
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
  grapes: ue({
    en: "Concord grapes have not been tested. Seedless table grapes are low FODMAP only up to about 14 g (fructose).",
    de: "Concord-Trauben wurden nicht getestet. Kernlose Tafeltrauben sind nur bis etwa 14 g FODMAP-arm (Fruktose)."
  }, "ge-fruit"),
  garlic: st(["fructans"]),
  broccoli: {
    rating: "low",
    upTo: 207,
    types: ["fructose"],
    src: "ge-broccoli",
    note: { en: "Florets. The stalks are low only up to 42 g.", de: "Röschen. Die Stiele sind nur bis 42 g FODMAP-arm." }
  },
  cauliflower: ue(),
  kale: Ve(221, ["gos"], "ge-kale", { en: "Monash has tested Tuscan kale (cavolo nero) only.", de: "Monash hat nur Schwarzkohl (Cavolo nero) getestet." }),
  carrots: Ve(500, void 0, "ge-carrots"),
  beets: ue(),
  potatoes: Ve(500, void 0, "ge-potatoes", { en: "White and purple, unpeeled.", de: "Weiße und violette, ungeschält." }),
  onions: st(["fructans"]),
  leeks: st(["fructans"]),
  sweetpotato: Ve(149, ["fructans"], "ge-potatoes", { en: "Orange and purple sweet potatoes; white ones up to 139 g.", de: "Orange und violette Süßkartoffeln; weiße bis 139 g." }),
  pumpkin: ue(),
  squash: ue(),
  brussels: ue(),
  cranberries: ue(),
  cabbage: Ve(193, ["fructans"], "ge-cabbage", { en: "Common cabbage; 75 g is a typical low FODMAP serve.", de: "Weißkohl; 75 g sind eine übliche FODMAP-arme Portion." }),
  parsnips: nc(75, { en: "One medium parsnip (75 g) tested low.", de: "Eine mittlere Pastinake (75 g) wurde als arm getestet." }),
  mushrooms: st(["mannitol"], { en: "Common mushrooms.", de: "Gewöhnliche Champignons." }),
  cucumbers: Gs,
  peppers: st(void 0, { en: "Monash lists red bell peppers as high and green ones as low.", de: "Monash führt rote Paprika als FODMAP-reich, grüne als arm." }),
  vinetomatoes: ue({ en: "Published figures disagree, so none is shown here.", de: "Die veröffentlichten Werte widersprechen sich, daher steht hier keiner." }),
  beans: Ve(119, ["sorbitol"], "ge-greenbeans"),
  radishes: ue(),
  spinach: nc(75, { en: "Baby spinach, 1½ cups (75 g), tested low.", de: "Babyspinat, 1½ Tassen (75 g), wurde als arm getestet." }),
  eggplant: Gs,
  celery: Ve(74, ["mannitol"], "ge-celery", { en: "Stalks. The leaves are low up to 243 g.", de: "Stangen. Die Blätter sind bis 243 g arm." }),
  watermelon: { rating: "high", upTo: 23, types: ["fructose"], src: "ge-fruit", note: { en: "Low FODMAP only up to 23 g.", de: "Nur bis 23 g FODMAP-arm." } },
  cantaloupe: Ve(149, ["fructans"], "ge-fruit"),
  nectarines: st(void 0),
  haskap: ue(),
  currants: ue(),
  gooseberries: ue(),
  scapes: ue({ en: "Not tested. Garlic itself is high in fructans.", de: "Nicht getestet. Knoblauch selbst ist reich an Fruktanen." }),
  rutabaga: ue(),
  bokchoy: Gs,
  rapini: ue(),
  daikon: ue(),
  pawpaw: ue({ en: "Not tested. (Not the same fruit as papaya, which is low.)", de: "Nicht getestet. (Nicht dieselbe Frucht wie Papaya, die arm ist.)" }),
  groundcherries: ue(),
  morels: ue(),
  chanterelles: ue(),
  // ── imports ──
  figs: st(["fructose"]),
  persimmons: Ve(64, ["fructans"], "ge-fruit"),
  pomegranates: Ve(52, ["fructans"], "ge-fruit"),
  chestnuts: ue(),
  asianpears: st(["fructose", "sorbitol"]),
  clementines: ue({
    en: "Monash removed its clementine entry. Mandarins are low up to 96 g (fructose above).",
    de: "Monash hat den Eintrag für Clementinen entfernt. Mandarinen sind bis 96 g arm (darüber Fruktose)."
  }, "ge-fruit"),
  pomelo: ue({ en: "Not tested. Grapefruit is low up to 120 g.", de: "Nicht getestet. Grapefruit ist bis 120 g arm." }, "ge-fruit"),
  radicchio: ue(),
  fennel: ue(),
  chileancherries: st(["fructose", "sorbitol"]),
  kiwi: { rating: "low", upTo: 275, types: ["fructans"], src: "ge-fruit", note: { en: "Green kiwi up to 275 g; gold up to 178 g.", de: "Grüne Kiwi bis 275 g, gelbe bis 178 g." } },
  meyer: ue({ en: "Not tested as a fruit. Lemon juice is low up to 177 g.", de: "Als Frucht nicht getestet. Zitronensaft ist bis 177 g arm." }, "ge-fruit"),
  caracara: Ve(151, ["fructose"], "ge-fruit", { en: "Cara Cara is a navel orange; navel oranges are low up to 151 g.", de: "Cara Cara ist eine Navelorange; Navelorangen sind bis 151 g arm." }),
  bloodoranges: ue({ en: "Not tested. Navel oranges are low up to 151 g.", de: "Nicht getestet. Navelorangen sind bis 151 g arm." }, "ge-fruit"),
  sumo: ue({ en: "Not tested. Mandarins are low up to 96 g.", de: "Nicht getestet. Mandarinen sind bis 96 g arm." }, "ge-fruit"),
  artichokes: st(["fructans"]),
  ataulfo: { rating: "high", upTo: 8, types: ["fructose"], src: "ge-fruit", note: { en: "Mango is low FODMAP only up to 8 g.", de: "Mango ist nur bis 8 g FODMAP-arm." } },
  alphonso: { rating: "high", upTo: 8, types: ["fructose"], src: "ge-fruit", note: { en: "Mango is low FODMAP only up to 8 g.", de: "Mango ist nur bis 8 g FODMAP-arm." } },
  fava: ue(),
  lychee: ue(),
  apricots: ue(),
  quince: ue(),
  pricklypear: { rating: "low", at: 166, src: "ge-fruit" },
  jujube: ue(),
  cherimoya: ue(),
  koreanmelon: ue(),
  greenalmonds: ue(),
  durian: Ve(500, void 0, "ge-fruit"),
  mangosteen: Ve(102, ["fructans"], "ge-fruit"),
  rambutan: ue({ en: "Published sources disagree, so none is shown here.", de: "Die veröffentlichten Quellen widersprechen sich, daher steht hier keine." }),
  longan: ue(),
  dates: ue({ en: "Fresh dates have not been tested. Dried pitted dates are low up to 45 g.", de: "Frische Datteln wurden nicht getestet. Getrocknete, entsteinte sind bis 45 g arm." }, "ge-fruit")
};
function G3({ item: e }) {
  var c;
  const { lang: t, t: n } = Mt(), r = U3[e.id], s = n.fodmap;
  if (!r) return /* @__PURE__ */ a.jsx("p", { className: "fine", children: s.untested });
  const i = (c = r.types) == null ? void 0 : c.map((u) => s.types[u]).join(", "), o = r.src ? H3[r.src] : null, l = (u) => {
    const [f, h] = u.split("-").map(Number);
    return new Intl.DateTimeFormat(t === "de" ? "de-DE" : "en-CA", { month: "long", year: "numeric" }).format(new Date(f, h - 1, 1));
  };
  return /* @__PURE__ */ a.jsxs("div", { className: "fodmap", children: [
    /* @__PURE__ */ a.jsxs("p", { className: "fodmap-line", children: [
      /* @__PURE__ */ a.jsx("span", { className: `pill fodmap-${r.rating}`, children: s.rating[r.rating] }),
      r.upTo != null && r.rating !== "untested" && /* @__PURE__ */ a.jsxs("span", { className: "fodmap-serve", children: [
        s.upTo(r.upTo),
        i && r.rating !== "high" && /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
          " · ",
          s.above(i)
        ] })
      ] }),
      r.at != null && /* @__PURE__ */ a.jsx("span", { className: "fodmap-serve", children: s.at(r.at) }),
      r.rating === "high" && r.upTo == null && i && /* @__PURE__ */ a.jsx("span", { className: "fodmap-serve", children: i })
    ] }),
    r.note && /* @__PURE__ */ a.jsx("p", { className: "note", children: r.note[t] }),
    r.rating === "untested" && !r.note && /* @__PURE__ */ a.jsx("p", { className: "fine", children: s.untested }),
    o && /* @__PURE__ */ a.jsxs("p", { className: "fine", children: [
      s.source,
      " ",
      /* @__PURE__ */ a.jsx("a", { href: o.url, target: "_blank", rel: "noopener noreferrer", children: o.label }),
      o.date && /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        " (",
        l(o.date),
        ")"
      ] }),
      ". ",
      s.perMeal
    ] })
  ] });
}
function Z3({ source: e, month: t }) {
  const { t: n, months: r } = Mt();
  return /* @__PURE__ */ a.jsx("div", { className: "strip", "aria-hidden": !0, children: r.map((s, i) => {
    const o = J1(e, i);
    return /* @__PURE__ */ a.jsx("div", { className: `cell ${o}${i === t ? " now" : ""}`, title: `${s}: ${n.status[o]}`, children: s[0] }, s);
  }) });
}
const V3 = /* @__PURE__ */ new Set(["maple", "ramps", "fiddleheads", "pawpaw", "groundcherries", "morels", "chanterelles"]);
function Q3(e) {
  return e.origin === "import" ? "import" : V3.has(e.id) ? "local" : "foodland";
}
function bp(e) {
  return e.name.replace(/\s*\(.*\)/, "").toLowerCase();
}
function Y3({ base: e, month: t, pinned: n, onClose: r }) {
  const s = Mt(), { t: i, mon: o, months: l } = s, c = s.item(e), { status: u, source: f } = Ls(c, t), h = u === "off" || u === "storage" ? jv(c, t) : null, d = tx(c.where);
  return /* @__PURE__ */ a.jsxs("div", { className: "detail", children: [
    /* @__PURE__ */ a.jsxs("div", { className: "detail-head", children: [
      /* @__PURE__ */ a.jsx(cl, { item: c, size: 76 }),
      /* @__PURE__ */ a.jsxs("div", { children: [
        /* @__PURE__ */ a.jsx("div", { className: "eyebrow", children: i.origin[c.origin] }),
        /* @__PURE__ */ a.jsx("h2", { children: c.name }),
        /* @__PURE__ */ a.jsxs("span", { className: `pill ${u}`, children: [
          i.statusIn(i.status[u], o[t]),
          u !== "off" && c.origin !== "local" ? ` · ${f.region}` : ""
        ] }),
        h !== null && /* @__PURE__ */ a.jsx("span", { className: "next", children: i.freshAgain(l[(t + h) % 12]) })
      ] }),
      n && /* @__PURE__ */ a.jsx("button", { className: "close", onClick: r, "aria-label": i.closeDetails, children: "×" })
    ] }),
    /* @__PURE__ */ a.jsx("p", { className: "blurb", children: c.blurb }),
    /* @__PURE__ */ a.jsxs("section", { children: [
      /* @__PURE__ */ a.jsx("h3", { children: i.season }),
      c.sources.map((g) => {
        var y;
        return /* @__PURE__ */ a.jsxs("div", { className: "source", children: [
          /* @__PURE__ */ a.jsxs("div", { className: "source-head", children: [
            /* @__PURE__ */ a.jsx("strong", { children: g.region }),
            /* @__PURE__ */ a.jsxs("span", { children: [
              s.range(g.months),
              (y = g.peak) != null && y.length ? ` · ${i.peakWord} ${s.range(g.peak)}` : ""
            ] })
          ] }),
          /* @__PURE__ */ a.jsx(Z3, { source: g, month: t }),
          g.note && /* @__PURE__ */ a.jsx("p", { className: "note", children: g.note })
        ] }, g.region);
      }),
      /* @__PURE__ */ a.jsxs("div", { className: "strip-key", children: [
        /* @__PURE__ */ a.jsx("span", { className: "k peak" }),
        " ",
        i.key.peak,
        " ",
        /* @__PURE__ */ a.jsx("span", { className: "k season" }),
        " ",
        i.key.season,
        " ",
        /* @__PURE__ */ a.jsx("span", { className: "k storage" }),
        " ",
        i.key.storage
      ] }),
      /* @__PURE__ */ a.jsx("p", { className: "fine", children: i.seasonSource[Q3(c)] })
    ] }),
    /* @__PURE__ */ a.jsxs("section", { className: "two", children: [
      /* @__PURE__ */ a.jsxs("div", { children: [
        /* @__PURE__ */ a.jsx("h3", { children: i.picking }),
        /* @__PURE__ */ a.jsx("p", { children: c.pick })
      ] }),
      /* @__PURE__ */ a.jsxs("div", { children: [
        /* @__PURE__ */ a.jsx("h3", { children: i.keeping }),
        /* @__PURE__ */ a.jsx("p", { children: c.keep })
      ] })
    ] }),
    /* @__PURE__ */ a.jsxs("section", { children: [
      /* @__PURE__ */ a.jsx("h3", { children: i.nutrition.title }),
      /* @__PURE__ */ a.jsx(W3, { item: e })
    ] }),
    /* @__PURE__ */ a.jsxs("section", { children: [
      /* @__PURE__ */ a.jsx("h3", { children: i.fodmap.title }),
      /* @__PURE__ */ a.jsx(G3, { item: e })
    ] }),
    /* @__PURE__ */ a.jsxs("section", { children: [
      /* @__PURE__ */ a.jsx("h3", { children: i.deals.title }),
      /* @__PURE__ */ a.jsx(D3, { item: e })
    ] }),
    /* @__PURE__ */ a.jsxs("section", { children: [
      /* @__PURE__ */ a.jsx("h3", { children: i.whereToLook }),
      c.where.includes("southasian") && /* @__PURE__ */ a.jsx("p", { className: "note", children: i.southAsianNote }),
      /* @__PURE__ */ a.jsxs("div", { className: "area favorites", children: [
        /* @__PURE__ */ a.jsxs("div", { className: "area-head", children: [
          /* @__PURE__ */ a.jsx("strong", { children: i.yourStores }),
          /* @__PURE__ */ a.jsx("a", { href: Qf(bp(e), "M4P"), target: "_blank", rel: "noreferrer", children: i.flyerDeals })
        ] }),
        /* @__PURE__ */ a.jsx("ul", { className: "stores", children: ad.map((g) => /* @__PURE__ */ a.jsx(jp, { raw: g }, g.id)) })
      ] }),
      /* @__PURE__ */ a.jsxs("details", { className: "more-stores", children: [
        /* @__PURE__ */ a.jsx("summary", { children: i.moreStores }),
        X2.map(({ area: g, postal: y }) => {
          const p = d.filter((w) => w.area === g);
          return p.length === 0 ? null : /* @__PURE__ */ a.jsxs("div", { className: "area", children: [
            /* @__PURE__ */ a.jsxs("div", { className: "area-head", children: [
              /* @__PURE__ */ a.jsx("strong", { children: g }),
              /* @__PURE__ */ a.jsx("a", { href: Qf(bp(e), y), target: "_blank", rel: "noreferrer", children: i.flyerDeals })
            ] }),
            /* @__PURE__ */ a.jsx("ul", { className: "stores", children: p.map((w) => /* @__PURE__ */ a.jsx(jp, { raw: w }, w.id)) })
          ] }, g);
        })
      ] })
    ] })
  ] });
}
function jp({ raw: e }) {
  const t = Mt(), { t: n } = t, r = t.store(e);
  return /* @__PURE__ */ a.jsxs("li", { children: [
    /* @__PURE__ */ a.jsxs("div", { children: [
      /* @__PURE__ */ a.jsxs("span", { className: "store-name", children: [
        r.favorite && /* @__PURE__ */ a.jsx("span", { className: "fav", "aria-hidden": !0, children: "♥ " }),
        r.name
      ] }),
      /* @__PURE__ */ a.jsx("span", { className: "store-near", children: r.near }),
      r.note && /* @__PURE__ */ a.jsx("span", { className: "store-note", children: r.note })
    ] }),
    /* @__PURE__ */ a.jsxs("div", { className: "store-links", children: [
      /* @__PURE__ */ a.jsx("a", { href: ex(e), target: "_blank", rel: "noreferrer", children: n.map }),
      r.url && /* @__PURE__ */ a.jsx("a", { href: r.url, target: "_blank", rel: "noreferrer", children: r.urlKind === "site" ? n.website : n.flyer })
    ] })
  ] });
}
function Zs({ items: e, onPick: t }) {
  const n = Mt();
  return e.length ? /* @__PURE__ */ a.jsx("div", { className: "chips", children: e.map((r) => /* @__PURE__ */ a.jsxs("button", { className: "chip", onClick: () => t(r), children: [
    /* @__PURE__ */ a.jsx(cl, { item: r, size: 26 }),
    n.item(r).name
  ] }, r.id)) }) : /* @__PURE__ */ a.jsx("p", { className: "fine", children: n.t.nothing });
}
function J3({ month: e, visible: t, onPick: n }) {
  const { t: r, months: s } = Mt(), i = ar.filter((y) => t.has(y.id)), o = (y) => i.filter(y), l = (y, p = e) => Ls(y, p).status, c = (e + 1) % 12, u = o((y) => y.origin === "local" && l(y) === "peak"), f = o((y) => y.origin === "local" && l(y) === "season"), h = o((y) => y.origin === "import" && (l(y) === "peak" || l(y) === "season")), d = o((y) => y.origin === "local" && l(y) === "storage"), g = o((y) => y.origin !== "yearround" && (l(y) === "off" || l(y) === "storage") && ["peak", "season"].includes(l(y, c)));
  return /* @__PURE__ */ a.jsxs("div", { className: "overview", children: [
    /* @__PURE__ */ a.jsx("div", { className: "eyebrow", children: r.whatToBuy }),
    /* @__PURE__ */ a.jsx("h2", { children: s[e] }),
    /* @__PURE__ */ a.jsx("p", { className: "blurb", children: r.intro }),
    /* @__PURE__ */ a.jsxs("section", { children: [
      /* @__PURE__ */ a.jsx("h3", { children: r.deals.overview }),
      /* @__PURE__ */ a.jsx(P3, { items: i, onPick: n })
    ] }),
    /* @__PURE__ */ a.jsxs("section", { children: [
      /* @__PURE__ */ a.jsx("h3", { children: r.peakLocal }),
      /* @__PURE__ */ a.jsx(Zs, { items: u, onPick: n })
    ] }),
    /* @__PURE__ */ a.jsxs("section", { children: [
      /* @__PURE__ */ a.jsx("h3", { children: r.alsoLocal }),
      /* @__PURE__ */ a.jsx(Zs, { items: f, onPick: n })
    ] }),
    /* @__PURE__ */ a.jsxs("section", { children: [
      /* @__PURE__ */ a.jsx("h3", { children: r.importsPrime }),
      /* @__PURE__ */ a.jsx(Zs, { items: h, onPick: n })
    ] }),
    /* @__PURE__ */ a.jsxs("section", { children: [
      /* @__PURE__ */ a.jsx("h3", { children: r.fromStorage }),
      /* @__PURE__ */ a.jsx(Zs, { items: d, onPick: n })
    ] }),
    /* @__PURE__ */ a.jsxs("section", { children: [
      /* @__PURE__ */ a.jsx("h3", { children: r.nutrition.stars }),
      /* @__PURE__ */ a.jsx(K3, { items: [...u, ...f, ...h], onPick: n })
    ] }),
    /* @__PURE__ */ a.jsxs("section", { children: [
      /* @__PURE__ */ a.jsx("h3", { children: r.arriving(s[c]) }),
      /* @__PURE__ */ a.jsx(Zs, { items: g, onPick: n })
    ] })
  ] });
}
function q3({ item: e, pinned: t, month: n, visible: r, onPick: s, onClose: i }) {
  return /* @__PURE__ */ a.jsx("aside", { className: `sidebar${e ? " has-item" : ""}${e && t ? " is-pinned" : ""}`, children: e ? /* @__PURE__ */ a.jsx(Y3, { base: e, month: n, pinned: t, onClose: i }, e.id) : /* @__PURE__ */ a.jsx(J3, { month: n, visible: r, onPick: s }) });
}
const Ad = [
  { id: "toronto", name: { de: "Toronto", en: "Toronto" }, tz: "America/Toronto", lat: 43.65, lon: -79.38 },
  { id: "seoul", name: { de: "Seoul", en: "Seoul" }, tz: "Asia/Seoul", lat: 37.57, lon: 126.98 },
  { id: "milan", name: { de: "Mailand", en: "Milan" }, tz: "Europe/Rome", lat: 45.46, lon: 9.19 }
], X3 = 15 * 60 * 1e3, bg = Ad.map((e) => e.lat).join(","), jg = Ad.map((e) => e.lon).join(","), e4 = `https://api.open-meteo.com/v1/forecast?latitude=${bg}&longitude=${jg}&current=temperature_2m,apparent_temperature,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min,uv_index_max&forecast_days=1&timezone=auto`, t4 = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${bg}&longitude=${jg}&current=us_aqi,uv_index&timezone=auto`;
async function n4() {
  const [e, t] = await Promise.all([
    fetch(e4).then((s) => s.ok ? s.json() : Promise.reject(s.status)),
    // air quality is a nice-to-have; weather still shows if it fails
    fetch(t4).then((s) => s.ok ? s.json() : null).catch(() => null)
  ]), n = Array.isArray(e) ? e : [e], r = t ? Array.isArray(t) ? t : [t] : null;
  return n.map((s, i) => {
    var o, l, c, u;
    return {
      temp: s.current.temperature_2m,
      feels: s.current.apparent_temperature,
      code: s.current.weather_code,
      isDay: s.current.is_day === 1,
      hi: s.daily.temperature_2m_max[0],
      lo: s.daily.temperature_2m_min[0],
      uvMax: s.daily.uv_index_max[0],
      uv: ((l = (o = r == null ? void 0 : r[i]) == null ? void 0 : o.current) == null ? void 0 : l.uv_index) ?? null,
      aqi: ((u = (c = r == null ? void 0 : r[i]) == null ? void 0 : c.current) == null ? void 0 : u.us_aqi) ?? null
    };
  });
}
function r4(e) {
  return e === 0 || e === 1 ? "clear" : e === 2 ? "partly" : e === 3 ? "cloudy" : e === 45 || e === 48 ? "fog" : e >= 51 && e <= 57 ? "drizzle" : e >= 61 && e <= 67 || e >= 80 && e <= 82 ? "rain" : e >= 71 && e <= 77 || e === 85 || e === 86 ? "snow" : e >= 95 ? "storm" : "cloudy";
}
const s4 = {
  de: { clear: "Klar", partly: "Teils bewölkt", cloudy: "Bewölkt", fog: "Nebel", drizzle: "Nieselregen", rain: "Regen", snow: "Schnee", storm: "Gewitter" },
  en: { clear: "Clear", partly: "Partly cloudy", cloudy: "Cloudy", fog: "Fog", drizzle: "Drizzle", rain: "Rain", snow: "Snow", storm: "Thunderstorm" }
};
function i4(e, t) {
  const n = t === "de";
  return e <= 50 ? { label: n ? "Gut" : "Good", color: "#4f9a3a" } : e <= 100 ? { label: n ? "Mäßig" : "Moderate", color: "#d9a62a" } : e <= 150 ? { label: n ? "Ungesund für Empfindliche" : "Unhealthy for sensitive groups", color: "#e0762a" } : e <= 200 ? { label: n ? "Ungesund" : "Unhealthy", color: "#c8382e" } : e <= 300 ? { label: n ? "Sehr ungesund" : "Very unhealthy", color: "#7a3a8a" } : { label: n ? "Gefährlich" : "Hazardous", color: "#6a1a2a" };
}
function a4(e, t) {
  const n = t === "de";
  return e < 3 ? { label: n ? "Niedrig" : "Low", color: "#4f9a3a" } : e < 6 ? { label: n ? "Mäßig" : "Moderate", color: "#d9a62a" } : e < 8 ? { label: n ? "Hoch" : "High", color: "#e0762a" } : e < 11 ? { label: n ? "Sehr hoch" : "Very high", color: "#c8382e" } : { label: n ? "Extrem" : "Extreme", color: "#7a3a8a" };
}
function o4({ sky: e, day: t }) {
  const n = /* @__PURE__ */ a.jsx("circle", { cx: "11", cy: "11", r: "5", fill: "#f2b632", stroke: "#a8843c", strokeWidth: "0.8" }), r = /* @__PURE__ */ a.jsx("path", { d: "M14 4.5a6.5 6.5 0 1 0 5 9.5 5.2 5.2 0 0 1-5-9.5Z", fill: "#e8dcb4", stroke: "#a8843c", strokeWidth: "0.8" }), s = (l = 0, c = "#e6e2da") => /* @__PURE__ */ a.jsx("path", { d: `M8 ${20 + l}h11a4 4 0 0 0 0-8 5.5 5.5 0 0 0-10.4-1.6A3.8 3.8 0 0 0 8 ${20 + l}Z`, fill: c, stroke: "#8a8478", strokeWidth: "0.8" }), i = (l, c) => Array.from({ length: l }, (u, f) => /* @__PURE__ */ a.jsx("line", { x1: 9 + f * 4, y1: 22, x2: 8 + f * 4, y2: 25, stroke: c, strokeWidth: "1.4", strokeLinecap: "round" }, f)), o = (() => {
    switch (e) {
      case "clear":
        return t ? /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
          n,
          [0, 45, 90, 135, 180, 225, 270, 315].map((l) => /* @__PURE__ */ a.jsx("line", { x1: "11", y1: "2.5", x2: "11", y2: "4.2", stroke: "#f2b632", strokeWidth: "1.4", strokeLinecap: "round", transform: `rotate(${l} 11 11)` }, l))
        ] }) : r;
      case "partly":
        return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
          t ? n : r,
          s(2)
        ] });
      case "cloudy":
        return s(-2);
      case "fog":
        return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
          s(-4),
          /* @__PURE__ */ a.jsx("path", { d: "M5 20h16M7 23h12", stroke: "#8a8478", strokeWidth: "1.4", strokeLinecap: "round" })
        ] });
      case "drizzle":
        return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
          s(-3),
          i(3, "#6a9ac8")
        ] });
      case "rain":
        return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
          s(-3, "#c9c4ba"),
          i(4, "#3f7ab8")
        ] });
      case "snow":
        return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
          s(-3),
          [9, 13, 17].map((l) => /* @__PURE__ */ a.jsx("circle", { cx: l, cy: 23.5, r: "1.3", fill: "#fff", stroke: "#8aa4b8", strokeWidth: "0.6" }, l))
        ] });
      case "storm":
        return /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
          s(-3, "#a8a296"),
          /* @__PURE__ */ a.jsx("path", { d: "M14 18l-3 5h3l-2 4", stroke: "#e8b62a", strokeWidth: "1.6", fill: "none", strokeLinejoin: "round" })
        ] });
    }
  })();
  return /* @__PURE__ */ a.jsx("svg", { viewBox: "0 0 28 28", width: "34", height: "34", "aria-hidden": !0, children: o });
}
function l4(e = 15e3) {
  const [t, n] = R.useState(() => /* @__PURE__ */ new Date());
  return R.useEffect(() => {
    const r = setInterval(() => n(/* @__PURE__ */ new Date()), e);
    return () => clearInterval(r);
  }, [e]), t;
}
function c4() {
  const [e, t] = R.useState(null), [n, r] = R.useState(!1);
  return R.useEffect(() => {
    let s = !0;
    const i = () => n4().then((l) => {
      s && (t(l), r(!1));
    }).catch(() => s && r(!0));
    i();
    const o = setInterval(i, X3);
    return () => {
      s = !1, clearInterval(o);
    };
  }, []), { data: e, failed: n };
}
const u4 = { toronto: "tl", seoul: "tr", milan: "br" }, d4 = 600;
function f4() {
  const { lang: e, t } = Mt(), n = l4(), { data: r, failed: s } = c4(), [i, o] = R.useState(null), [l, c] = R.useState(null);
  R.useEffect(() => {
    const d = l == null ? void 0 : l.parentElement, g = d == null ? void 0 : d.querySelector("svg.wheel");
    if (!d || !g) return;
    const y = () => {
      const w = g.getBoundingClientRect(), m = d.getBoundingClientRect(), x = Math.min(w.width, w.height);
      o({ left: w.left - m.left + (w.width - x) / 2, top: w.top - m.top + (w.height - x) / 2, size: x });
    };
    y();
    const p = new ResizeObserver(y);
    return p.observe(d), p.observe(g), () => p.disconnect();
  }, [l]);
  const u = e === "de" ? "de-DE" : "en-CA", f = !!i && i.size >= d4, h = (d, g) => {
    const y = new Intl.DateTimeFormat(u, { hour: "2-digit", minute: "2-digit", timeZone: d.tz }).format(n), p = r == null ? void 0 : r[g], w = p ? r4(p.code) : null, m = (p == null ? void 0 : p.aqi) != null ? i4(p.aqi, e) : null, x = p ? a4(Math.round(Math.max(p.uv ?? 0, p.uvMax)), e) : null, k = p ? `${d.name[e]} · ${t.world.feels} ${Math.round(p.feels)}° · ↑${Math.round(p.hi)}° ↓${Math.round(p.lo)}°` + (p.aqi != null && m ? ` · AQI ${Math.round(p.aqi)} (${m.label})` : "") + (x ? ` · UV ${p.uv != null ? Math.round(p.uv) : "–"}, ${t.world.uvMax} ${Math.round(p.uvMax)} (${x.label})` : "") : d.name[e];
    return /* @__PURE__ */ a.jsxs("div", { className: `wx-city${f ? ` wx-${u4[d.id]}` : ""}`, title: k, children: [
      /* @__PURE__ */ a.jsxs("div", { className: "wx-head", children: [
        /* @__PURE__ */ a.jsx("span", { className: "wx-name", children: d.name[e] }),
        /* @__PURE__ */ a.jsx("span", { className: "wx-time", children: y })
      ] }),
      p && w ? /* @__PURE__ */ a.jsxs(a.Fragment, { children: [
        /* @__PURE__ */ a.jsxs("div", { className: "wx-now", children: [
          /* @__PURE__ */ a.jsx(o4, { sky: w, day: p.isDay }),
          /* @__PURE__ */ a.jsxs("span", { className: "wx-temp", children: [
            Math.round(p.temp),
            "°"
          ] }),
          /* @__PURE__ */ a.jsx("span", { className: "wx-sky", children: s4[e][w] })
        ] }),
        /* @__PURE__ */ a.jsxs("div", { className: "wx-air", children: [
          m && p.aqi != null && /* @__PURE__ */ a.jsxs("span", { children: [
            /* @__PURE__ */ a.jsx("i", { style: { background: m.color } }),
            "AQI ",
            Math.round(p.aqi)
          ] }),
          x && /* @__PURE__ */ a.jsxs("span", { children: [
            /* @__PURE__ */ a.jsx("i", { style: { background: x.color } }),
            "UV ",
            p.uv != null ? Math.round(p.uv) : "–"
          ] })
        ] })
      ] }) : /* @__PURE__ */ a.jsx("div", { className: "wx-air", children: s ? t.world.unavailable : t.world.loading })
    ] }, d.id);
  };
  return /* @__PURE__ */ a.jsx(
    "div",
    {
      ref: c,
      className: f ? "wx-box" : "wx-row",
      style: f && i ? { left: i.left, top: i.top, width: i.size, height: i.size } : void 0,
      "aria-label": t.world.title,
      role: "group",
      children: Ad.map(h)
    }
  );
}
const Nr = 43.65, Tr = -79.38, h4 = 30, p4 = 15 * 60 * 1e3, m4 = `https://api.open-meteo.com/v1/forecast?latitude=${Nr}&longitude=${Tr}&current=weather_code,cloud_cover,rain,showers,snowfall,wind_speed_10m,wind_direction_10m&timezone=auto`, $p = 446, le = 540, ja = 493;
async function g4() {
  const e = await fetch(m4);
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
const xe = (e) => [parseInt(e.slice(1, 3), 16), parseInt(e.slice(3, 5), 16), parseInt(e.slice(5, 7), 16)], it = (e, t, n) => [e[0] + (t[0] - e[0]) * n, e[1] + (t[1] - e[1]) * n, e[2] + (t[2] - e[2]) * n], hn = (e, t = 1) => `rgba(${e[0] | 0},${e[1] | 0},${e[2] | 0},${t})`, xt = (e, t = 0, n = 1) => Math.max(t, Math.min(n, e)), Bn = [
  [-18, xe("#070d22"), xe("#121d3a")],
  [-10, xe("#121c40"), xe("#3a3560")],
  [-4, xe("#2c3a72"), xe("#c07068")],
  [1, xe("#48609c"), xe("#f0a46c")],
  [8, xe("#5a88c6"), xe("#f3cf9a")],
  [20, xe("#4f8ed6"), xe("#bcdaf0")],
  [60, xe("#3f84d4"), xe("#b0d4f0")]
];
function y4(e) {
  if (e <= Bn[0][0]) return [Bn[0][1], Bn[0][2]];
  for (let n = 1; n < Bn.length; n++) {
    const [r, s, i] = Bn[n], [o, l, c] = Bn[n - 1];
    if (e <= r) {
      const u = (e - o) / (r - o);
      return [it(l, s, u), it(c, i, u)];
    }
  }
  const t = Bn[Bn.length - 1];
  return [t[1], t[2]];
}
function x4(e) {
  return e <= 3 ? e <= 1 ? "clear" : "cloudy" : e === 45 || e === 48 ? "fog" : e >= 51 && e <= 57 ? "drizzle" : e >= 61 && e <= 67 || e >= 80 && e <= 82 ? "rain" : e >= 71 && e <= 77 || e === 85 || e === 86 ? "snow" : e >= 95 ? "storm" : "cloudy";
}
function du(e) {
  let t = e >>> 0;
  return () => {
    t = t + 1831565813 >>> 0;
    let n = t;
    return n = Math.imul(n ^ n >>> 15, n | 1), n ^= n + Math.imul(n ^ n >>> 7, n | 61), ((n ^ n >>> 14) >>> 0) / 4294967296;
  };
}
function Sp(e, t) {
  const n = e * Math.PI / 180, r = t * Math.PI / 180;
  return Math.atan2(Math.sin(n), Math.sin(r) * Math.cos(n));
}
const k4 = (e) => xt(0.22 + (e + 4) / 5 * 0.78, 0.22, 1);
function w4(e, t) {
  const n = du(t);
  return Array.from({ length: e }, (r, s) => {
    const i = 0.8 + n() * 0.7, o = Array.from({ length: 5 + Math.floor(n() * 4) }, (l, c) => ({
      dx: (c - 3) * 22 * i + (n() - 0.5) * 14,
      dy: -Math.abs((n() - 0.3) * 18 * i),
      r: (18 + n() * 16) * i
    }));
    return { x: -le + (s + n() * 0.7) / Math.max(1, e) * le * 2, y: -le + 40 + n() * (le * 1.4), s: i, puffs: o };
  });
}
const Fd = "#a8843c", v4 = "#e8c878";
function b4(e, t) {
  e.fillStyle = "rgba(20,12,0,0.28)", e.beginPath(), e.ellipse(3, 6, t, t * 0.96, 0, 0, Math.PI * 2), e.fill();
}
function $g(e, t) {
  e.fillStyle = "rgba(255,255,255,0.55)", e.beginPath(), e.ellipse(-t * 0.38, -t * 0.42, t * 0.32, t * 0.16, -0.6, 0, Math.PI * 2), e.fill(), e.fillStyle = "rgba(255,255,255,0.5)", e.beginPath(), e.arc(-t * 0.05, -t * 0.62, t * 0.07, 0, Math.PI * 2), e.fill();
}
function j4(e, t) {
  e.lineWidth = 3.4, e.strokeStyle = Fd, e.beginPath(), e.arc(0, 0, t, 0, Math.PI * 2), e.stroke(), e.lineWidth = 1.2, e.strokeStyle = v4, e.beginPath(), e.arc(0, 0, t - 0.6, Math.PI * 1.05, Math.PI * 1.65), e.stroke();
}
function $4(e, t, n, r, s, i, o) {
  e.save(), e.translate(t, n), e.globalAlpha = i, e.save(), e.rotate(o);
  for (let c = 0; c < 16; c++) {
    const u = c % 2 === 0, f = c / 16 * Math.PI * 2, h = r + (u ? 22 : 12), d = u ? 0.16 : 0.12;
    e.beginPath(), e.moveTo(Math.cos(f - d) * (r + 3), Math.sin(f - d) * (r + 3)), e.lineTo(Math.cos(f) * h, Math.sin(f) * h), e.lineTo(Math.cos(f + d) * (r + 3), Math.sin(f + d) * (r + 3)), e.closePath(), e.fillStyle = hn(it(xe("#f6c14a"), xe("#f08a3c"), s * 0.8)), e.fill(), e.lineWidth = 1.6, e.strokeStyle = Fd, e.stroke();
  }
  e.restore(), b4(e, r);
  const l = e.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r);
  l.addColorStop(0, hn(it(xe("#fff2b8"), xe("#ffd08a"), s))), l.addColorStop(0.6, hn(it(xe("#f8c548"), xe("#f59a40"), s))), l.addColorStop(1, hn(it(xe("#e8a020"), xe("#d8642a"), s))), e.fillStyle = l, e.beginPath(), e.arc(0, 0, r, 0, Math.PI * 2), e.fill(), $g(e, r), j4(e, r), e.restore();
}
const S4 = [
  [0.32, -0.28, 0.17],
  [-0.12, 0.34, 0.13],
  [0.42, 0.3, 0.09],
  [-0.38, -0.05, 0.1],
  [0.05, -0.02, 0.07]
];
function M4(e, t, n, r, s, i, o, l) {
  if (e.save(), e.translate(t, n), e.globalAlpha = o, l > 0) {
    const c = e.createRadialGradient(0, 0, r, 0, 0, r * 4);
    c.addColorStop(0, `rgba(240,232,205,${0.32 * l * Math.max(0.25, s)})`), c.addColorStop(1, "rgba(240,232,205,0)"), e.fillStyle = c, e.beginPath(), e.arc(0, 0, r * 4, 0, Math.PI * 2), e.fill();
  }
  if (e.fillStyle = "rgba(232,224,196,0.14)", e.beginPath(), e.arc(0, 0, r, 0, Math.PI * 2), e.fill(), e.lineWidth = 1, e.strokeStyle = "rgba(168,132,60,0.45)", e.stroke(), s > 0.02) {
    e.rotate(i);
    const c = r * (1 - 2 * s), u = () => {
      e.beginPath(), e.arc(0, 0, r, -Math.PI / 2, Math.PI / 2), e.ellipse(0, 0, Math.max(0.5, Math.abs(c)), r, 0, Math.PI / 2, -Math.PI / 2, c > 0), e.closePath();
    };
    e.save(), e.translate(2.5, 5), u(), e.fillStyle = "rgba(20,12,0,0.25)", e.fill(), e.restore(), u(), e.save(), e.clip(), e.rotate(-i);
    const f = e.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r);
    f.addColorStop(0, "#fffbea"), f.addColorStop(1, "#e8d9a6"), e.fillStyle = f, e.fillRect(-r, -r, r * 2, r * 2);
    for (const [h, d, g] of S4)
      e.fillStyle = "rgba(176,156,104,0.35)", e.beginPath(), e.arc(h * r, d * r, g * r, 0, Math.PI * 2), e.fill();
    $g(e, r), e.restore(), u(), e.lineJoin = "round", e.lineWidth = 3, e.strokeStyle = Fd, e.stroke();
  }
  e.restore();
}
const Mp = NaN, C4 = Date.now(), us = () => new Date(Number.isNaN(Mp) ? Date.now() : Mp + (Date.now() - C4));
function E4() {
  const [e, t] = R.useState(() => Di(us(), Nr, Tr));
  return R.useEffect(() => {
    const n = setInterval(() => t(Di(us(), Nr, Tr)), 6e5);
    return () => clearInterval(n);
  }, []), e;
}
function L4() {
  const e = R.useRef(null), t = R.useRef(null);
  return R.useEffect(() => {
    let n = !0;
    const r = () => g4().then((i) => n && (t.current = i)).catch(() => {
    });
    r();
    const s = setInterval(r, p4);
    return () => {
      n = !1, clearInterval(s);
    };
  }, []), R.useEffect(() => {
    var K;
    const n = e.current, r = n == null ? void 0 : n.parentElement;
    if (!n || !r) return;
    const s = n.getContext("2d");
    if (!s) return;
    const i = !!((K = window.matchMedia) != null && K.call(window, "(prefers-reduced-motion: reduce)").matches);
    let o = 600, l = 1;
    const c = () => {
      const O = r.querySelector("svg.wheel");
      if (!O) return;
      const se = O.getBoundingClientRect(), ae = r.getBoundingClientRect();
      l = Math.min(window.devicePixelRatio || 1, 2), o = Math.max(100, Math.round(Math.min(se.width, se.height))), n.style.left = `${se.left - ae.left + (se.width - o) / 2}px`, n.style.top = `${se.top - ae.top + (se.height - o) / 2}px`, n.style.width = n.style.height = `${o}px`, n.width = n.height = Math.round(o * l);
    };
    c();
    const u = new ResizeObserver(c);
    u.observe(r);
    const f = r.querySelector("svg.wheel");
    f && u.observe(f);
    const h = du(7), d = Array.from({ length: 160 }, () => {
      const O = h() * Math.PI * 2, se = $p + 8 + h() * (le - $p - 12);
      return { x: Math.cos(O) * se, y: Math.sin(O) * se, r: 0.8 + h() * 1.6, p: h() * 6.28 };
    }), g = du(11), y = Array.from({ length: 360 }, () => ({ x: g(), y: g(), v: 0.8 + g() * 0.4, p: g() * 6.28 }));
    let p = [], w = -1, m = 0, x = performance.now() + 8e3, k = null, M = performance.now() + 4e4 + Math.random() * 9e4, S = { at: -1 / 0, sun: au(us(), Nr, Tr), moon: Di(us(), Nr, Tr) }, L = 0, z = 0, N = performance.now();
    const Q = (O) => {
      if (L = requestAnimationFrame(Q), O - z < 1e3 / (i ? 0.02 : h4)) return;
      const se = Math.min(0.1, (O - N) / 1e3);
      z = O, N = O;
      const ae = i ? 0 : O / 1e3;
      O - S.at > 3e4 && (S = { at: O, sun: au(us(), Nr, Tr), moon: Di(us(), Nr, Tr) });
      const { sun: q, moon: C } = S, F = t.current, P = F ? x4(F.code) : "clear", $ = F ? xt(F.cloud / 100) : 0, A = P === "rain" || P === "drizzle" || P === "snow" || P === "storm", E = xt($ * (A ? 0.97 : P === "fog" ? 0.9 : 0.6)), H = xt((-q.altitude - 3) / 12), G = o * l / (le * 2);
      s.setTransform(G, 0, 0, G, o * l / 2, o * l / 2), s.clearRect(-le, -le, le * 2, le * 2), s.save(), s.beginPath(), s.arc(0, 0, le, 0, Math.PI * 2), s.clip();
      let [J, X] = y4(q.altitude);
      const ie = H > 0.5 ? [xe("#15171c"), xe("#272a30")] : [xe("#979ca2"), xe("#c9cbcd")];
      J = it(J, it(ie[0], J, H * 0.3), E), X = it(X, it(ie[1], X, H * 0.3), E);
      const fe = it(X, xe("#1a1712"), 0.55), we = s.createLinearGradient(0, -le, 0, le);
      we.addColorStop(0, hn(J)), we.addColorStop(0.5, hn(X)), we.addColorStop(1, hn(fe)), s.fillStyle = we, s.fillRect(-le, -le, le * 2, le * 2);
      const be = H * (1 - $) ** 1.5;
      if (be > 0.02) {
        s.fillStyle = "#fff8e8";
        for (const _ of d) {
          const j = xt(-_.y / 200 + 0.4);
          s.globalAlpha = be * j * (0.6 + 0.4 * Math.sin(ae * 0.8 + _.p * 3)), s.beginPath(), s.arc(_.x, _.y, _.r, 0, Math.PI * 2), s.fill();
        }
        if (s.globalAlpha = 1, !i && be > 0.5 && O > M && (k = { t0: O, a: -Math.PI * (0.25 + Math.random() * 0.5) }, M = O + 6e4 + Math.random() * 12e4), k) {
          const _ = (O - k.t0) / 1200;
          if (_ >= 1) k = null;
          else {
            const j = k.a + _ * 0.18, I = Math.cos(j) * 500, U = Math.sin(j) * 500, Z = Math.cos(j - 0.1) * 500, te = Math.sin(j - 0.1) * 500, pe = s.createLinearGradient(Z, te, I, U);
            pe.addColorStop(0, "rgba(255,248,232,0)"), pe.addColorStop(1, `rgba(255,248,232,${0.85 * Math.sin(Math.PI * _)})`), s.strokeStyle = pe, s.lineWidth = 2, s.beginPath(), s.moveTo(Z, te), s.lineTo(I, U), s.stroke();
          }
        }
      }
      {
        const _ = Sp(q.altitude, q.azimuth), j = Math.cos(_) * ja, I = -Math.sin(_) * ja, U = k4(q.altitude) * (q.altitude > 0 ? 1 - $ * 0.8 : 1), Z = xt(1 - q.altitude / 15), te = it(xe("#fff4d0"), xe("#ffb070"), Z);
        if (q.altitude > -4) {
          const tt = s.createRadialGradient(j, I, 20, j, I, 130);
          tt.addColorStop(0, hn(te, 0.55 * U)), tt.addColorStop(1, hn(te, 0)), s.fillStyle = tt, s.beginPath(), s.arc(j, I, 130, 0, Math.PI * 2), s.fill();
        }
        const pe = q.altitude > 0 ? 1 : xt(0.4 + (q.altitude + 4) / 4 * 0.6, 0.4, 1);
        $4(s, j, I, 26, Z, pe, i ? 0 : ae * 0.04);
      }
      {
        const _ = Sp(q.altitude, q.azimuth) + Math.PI, j = Math.cos(_) * ja, I = -Math.sin(_) * ja, U = Math.sin(_), Z = U > 0 ? 1 : xt(0.4 + (U + 0.07) * 8.5, 0.4, 1), te = Math.atan2(-I, -j);
        M4(s, j, I, 24, C.fraction, te, Z, U > 0 ? H * (1 - $) : 0);
      }
      const Ae = F ? Math.round($ * 14) + (A ? 3 : 0) : 0;
      if (Ae !== w && (p = w4(Ae, 3 + Ae), w = Ae), p.length && F) {
        const _ = Math.sin(F.windDir * Math.PI / 180) * xt(F.windSpeed, 4, 60) * 0.35, j = it(xe("#ffffff"), xe("#9aa2ac"), E), I = it(xe("#3a4256"), xe("#1c2028"), E), U = xt(1 - Math.abs(q.altitude - 2) / 8) * (1 - E), Z = it(it(j, I, H), xe("#f0a07a"), U * 0.45);
        s.fillStyle = hn(Z, 0.6 + E * 0.3);
        for (const te of p) {
          te.x += _ * se * (0.8 + te.s * 0.3), te.x > le + 150 && (te.x = -le - 150), te.x < -le - 150 && (te.x = le + 150);
          for (const pe of te.puffs)
            s.beginPath(), s.arc(te.x + pe.dx, te.y + pe.dy, pe.r, 0, Math.PI * 2), s.fill();
        }
      }
      if (P === "storm" && !i) {
        O > x && (m = O, x = O + 12e3 + Math.random() * 25e3);
        const _ = (O - m) / 1e3, j = _ < 0.6 ? Math.max(0, Math.sin(_ * 18)) * (1 - _ / 0.6) : 0;
        j > 0 && (s.fillStyle = `rgba(235,235,255,${0.2 * j})`, s.fillRect(-le, -le, le * 2, le * 2));
      }
      if (P === "fog") {
        const _ = H > 0.5 ? "120,128,140" : "226,228,230";
        for (let j = 0; j < 5; j++) {
          const I = -le + 90 + j * 200, U = ae * (6 + j * 3) % (le * 2) - le, Z = s.createLinearGradient(0, I - 60, 0, I + 60);
          Z.addColorStop(0, `rgba(${_},0)`), Z.addColorStop(0.5, `rgba(${_},0.5)`), Z.addColorStop(1, `rgba(${_},0)`), s.fillStyle = Z, s.fillRect(U - le * 2, I - 60, le * 4, 120);
        }
      }
      if (F && (P === "rain" || P === "drizzle" || P === "storm")) {
        const _ = P === "drizzle" ? 90 : Math.round(xt(80 + F.rain * 70, 100, 360)), j = Math.sin(F.windDir * Math.PI / 180) * xt(F.windSpeed, 0, 50) * 0.01, I = P === "drizzle" ? 10 : 24;
        s.strokeStyle = H > 0.5 ? "rgba(175,190,215,0.7)" : "rgba(235,242,250,0.8)", s.lineWidth = P === "drizzle" ? 1.6 : 2.4, s.beginPath();
        for (let U = 0; U < _; U++) {
          const Z = y[U];
          Z.y += se * Z.v * (P === "drizzle" ? 0.35 : 0.8), Z.y > 1 && (Z.y -= 1);
          const te = ((Z.x + Z.y * j) % 1 + 1) % 1, pe = -le + te * le * 2, tt = -le + Z.y * (le * 2 + I) - I;
          s.moveTo(pe, tt), s.lineTo(pe + j * I * 2, tt + I);
        }
        s.stroke();
      }
      if (F && P === "snow") {
        const _ = Math.round(xt(100 + F.snow * 150, 100, 360)), j = Math.sin(F.windDir * Math.PI / 180) * xt(F.windSpeed, 0, 40) * 4e-3;
        s.fillStyle = "rgba(255,255,255,0.9)";
        for (let I = 0; I < _; I++) {
          const U = y[I];
          U.y += se * U.v * 0.06, U.y > 1 && (U.y -= 1);
          const Z = ((U.x + U.y * j + Math.sin(ae * 0.6 + U.p) * 0.01) % 1 + 1) % 1;
          s.beginPath(), s.arc(-le + Z * le * 2, -le + U.y * le * 2, 2.6 + U.v * 2.4, 0, Math.PI * 2), s.fill();
        }
      }
      s.restore(), s.save(), s.globalCompositeOperation = "destination-out";
      const b = s.createRadialGradient(0, 0, le - 46, 0, 0, le);
      b.addColorStop(0, "rgba(0,0,0,0)"), b.addColorStop(1, "rgba(0,0,0,1)"), s.fillStyle = b, s.fillRect(-le, -le, le * 2, le * 2), s.restore();
    };
    return L = requestAnimationFrame(Q), () => {
      cancelAnimationFrame(L), u.disconnect();
    };
  }, []), /* @__PURE__ */ a.jsx("canvas", { ref: e, className: "sky-halo", "aria-hidden": !0 });
}
const Sg = "campfire-season-theme";
function N4() {
  try {
    const e = localStorage.getItem(Sg);
    if (e === "light" || e === "dark") return e;
  } catch {
  }
  return "dark";
}
function T4(e, t = 900) {
  const [n, r] = R.useState(e), s = R.useRef(e);
  return R.useEffect(() => {
    const i = s.current, o = e - i;
    if (Math.abs(o) < 0.01) return;
    const l = performance.now();
    let c = 0;
    const u = (f) => {
      const h = Math.min(1, (f - l) / t), d = h < 0.5 ? 4 * h * h * h : 1 - Math.pow(-2 * h + 2, 3) / 2;
      s.current = i + o * d, r(s.current), h < 1 && (c = requestAnimationFrame(u));
    };
    return c = requestAnimationFrame(u), () => cancelAnimationFrame(c);
  }, [e, t]), n;
}
function A4(e) {
  try {
    localStorage.setItem(Sg, e);
  } catch {
  }
}
function F4({ theme: e, onTheme: t }) {
  var A;
  const n = (/* @__PURE__ */ new Date()).getMonth(), [r, s] = R.useState(n), [i, o] = R.useState(-ou(n)), l = T4(i), [c, u] = R.useState(null), [f, h] = R.useState(null), [d, g] = R.useState(null), [y, p] = R.useState(!0), [w, m] = R.useState(!0), [x, k] = R.useState(!0), [M, S] = R.useState("all"), L = R.useMemo(() => Ld("en"), []), z = E4(), { t: N } = L, Q = R.useCallback((E) => {
    const H = (E % 12 + 12) % 12;
    s(H), o((G) => {
      const X = ((-ou(H) - G) % 360 + 540) % 360 - 180;
      return G + X;
    });
  }, []), K = (E) => {
    if (!(E.target instanceof HTMLElement && ["INPUT", "TEXTAREA"].includes(E.target.tagName))) {
      if (E.key === "ArrowRight") Q(r + 1);
      else if (E.key === "ArrowLeft") Q(r - 1);
      else if (E.key === "Escape") h(null);
      else return;
      E.preventDefault();
    }
  }, O = R.useMemo(
    () => new Set(
      ar.filter((E) => !(E.origin === "local" && !y || E.origin === "import" && !w || E.origin === "yearround" && !x || M === "fruit" && E.kind !== "fruit" || M === "veg" && E.kind !== "veg")).map((E) => E.id)
    ),
    [y, w, x, M]
  ), se = R.useMemo(() => {
    var E;
    return !!((E = window.matchMedia) != null && E.call(window, "(hover: hover)").matches);
  }, []), ae = R.useCallback(
    (E, H) => {
      se && (u(E), g(H ? { x: H.clientX, y: H.clientY } : null));
    },
    [se]
  ), q = R.useCallback((E) => g({ x: E.clientX, y: E.clientY }), []), C = R.useCallback(() => {
    u(null), g(null);
  }, []), F = R.useCallback((E) => h((H) => (H == null ? void 0 : H.id) === E.id ? null : E), []), P = c ?? f, $ = c ? Ls(c, r) : null;
  return /* @__PURE__ */ a.jsx(X1, { value: L, children: /* @__PURE__ */ a.jsx(E3, { children: /* @__PURE__ */ a.jsxs("div", { className: "app", tabIndex: 0, onKeyDown: K, children: [
    /* @__PURE__ */ a.jsx(M3, {}),
    /* @__PURE__ */ a.jsxs("header", { className: "top", children: [
      /* @__PURE__ */ a.jsx("div", { className: "brand", children: /* @__PURE__ */ a.jsx("h1", { children: N.title }) }),
      /* @__PURE__ */ a.jsxs("div", { className: "month-nav", children: [
        /* @__PURE__ */ a.jsx("button", { onClick: () => Q(r - 1), "aria-label": N.prevMonth, children: "‹" }),
        /* @__PURE__ */ a.jsx("span", { className: "month-name", children: L.months[r] }),
        /* @__PURE__ */ a.jsx("button", { onClick: () => Q(r + 1), "aria-label": N.nextMonth, children: "›" }),
        r !== n && /* @__PURE__ */ a.jsx("button", { className: "today", onClick: () => Q(n), children: N.today })
      ] }),
      /* @__PURE__ */ a.jsxs("div", { className: "filters", children: [
        /* @__PURE__ */ a.jsxs("button", { className: `toggle gold${y ? " on" : ""}`, onClick: () => p((E) => !E), children: [
          /* @__PURE__ */ a.jsx("span", { className: "dot" }),
          " ",
          N.ontario
        ] }),
        /* @__PURE__ */ a.jsxs("button", { className: `toggle copper${w ? " on" : ""}`, onClick: () => m((E) => !E), children: [
          /* @__PURE__ */ a.jsx("span", { className: "dot" }),
          " ",
          N.imported
        ] }),
        /* @__PURE__ */ a.jsxs("button", { className: `toggle silver${x ? " on" : ""}`, onClick: () => k((E) => !E), children: [
          /* @__PURE__ */ a.jsx("span", { className: "dot" }),
          " ",
          N.allYear
        ] }),
        /* @__PURE__ */ a.jsx(
          "button",
          {
            className: "theme-toggle",
            onClick: () => t(e === "dark" ? "light" : "dark"),
            "aria-label": e === "dark" ? N.toLight : N.toDark,
            title: e === "dark" ? N.toLight : N.toDark,
            children: e === "dark" ? /* @__PURE__ */ a.jsxs("svg", { viewBox: "0 0 24 24", width: "16", height: "16", "aria-hidden": !0, children: [
              /* @__PURE__ */ a.jsx("circle", { cx: "12", cy: "12", r: "4.5", fill: "currentColor" }),
              [0, 45, 90, 135, 180, 225, 270, 315].map((E) => /* @__PURE__ */ a.jsx("line", { x1: "12", y1: "2.5", x2: "12", y2: "5", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", transform: `rotate(${E} 12 12)` }, E))
            ] }) : /* @__PURE__ */ a.jsx("svg", { viewBox: "0 0 24 24", width: "16", height: "16", "aria-hidden": !0, children: /* @__PURE__ */ a.jsx("path", { d: "M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z", fill: "currentColor" }) })
          }
        ),
        /* @__PURE__ */ a.jsx("div", { className: "seg", children: ["all", "fruit", "veg"].map((E) => /* @__PURE__ */ a.jsx("button", { className: M === E ? "on" : "", onClick: () => S(E), children: E === "all" ? N.all : E === "fruit" ? N.fruit : N.veg }, E)) })
      ] })
    ] }),
    /* @__PURE__ */ a.jsxs("main", { className: "main cf-season-main", children: [
      /* @__PURE__ */ a.jsxs("div", { className: "wheel-wrap", children: [
        /* @__PURE__ */ a.jsx(L4, {}),
        /* @__PURE__ */ a.jsx(
          R3,
          {
            month: r,
            rot: l,
            visible: O,
            focusId: (P == null ? void 0 : P.id) ?? null,
            onHover: ae,
            onMove: q,
            onLeave: C,
            onPick: F,
            onMonth: Q,
            dark: e === "dark"
          }
        ),
        /* @__PURE__ */ a.jsx(f4, {}),
        /* @__PURE__ */ a.jsxs("div", { className: "legend", children: [
          /* @__PURE__ */ a.jsxs("span", { children: [
            /* @__PURE__ */ a.jsx("i", { className: "sw gold" }),
            " ",
            N.legend.outer
          ] }),
          /* @__PURE__ */ a.jsxs("span", { children: [
            /* @__PURE__ */ a.jsx("i", { className: "sw copper" }),
            " ",
            N.legend.middle
          ] }),
          /* @__PURE__ */ a.jsxs("span", { children: [
            /* @__PURE__ */ a.jsx("i", { className: "sw silver" }),
            " ",
            N.legend.inner
          ] }),
          /* @__PURE__ */ a.jsxs("span", { children: [
            /* @__PURE__ */ a.jsx("i", { className: "sw glow" }),
            " ",
            N.legend.glow
          ] }),
          /* @__PURE__ */ a.jsxs("span", { children: [
            /* @__PURE__ */ a.jsx("i", { className: "sw faded" }),
            " ",
            N.legend.faded
          ] }),
          /* @__PURE__ */ a.jsxs("span", { className: "legend-moon", title: N.moonHelp, children: [
            /* @__PURE__ */ a.jsx("i", { className: "sw moon" }),
            " ",
            N.moonPhase[Nv(z.phase)],
            " · ",
            Math.round(z.fraction * 100),
            " %"
          ] })
        ] })
      ] }),
      /* @__PURE__ */ a.jsx(q3, { item: P, pinned: !!f && (P == null ? void 0 : P.id) === f.id, month: r, visible: O, onPick: (E) => h(E), onClose: () => h(null) })
    ] }),
    c && d && $ && /* @__PURE__ */ a.jsxs("div", { className: "tooltip", style: { left: d.x + 16, top: d.y + 16 }, children: [
      /* @__PURE__ */ a.jsx("strong", { children: L.item(c).name }),
      /* @__PURE__ */ a.jsx("span", { className: `pill ${$.status}`, children: N.status[$.status] }),
      /* @__PURE__ */ a.jsxs("span", { className: "tip-sub", children: [
        ((A = L.item(c).sources[c.sources.indexOf($.source)]) == null ? void 0 : A.region) ?? $.source.region,
        " · ",
        L.range($.source.months)
      ] }),
      /* @__PURE__ */ a.jsx("span", { className: "tip-hint", children: (f == null ? void 0 : f.id) === c.id ? N.clickUnpin : N.clickPin })
    ] })
  ] }) }) });
}
const I4 = [
  { id: "ttc", label: "The TTC" },
  { id: "season", label: "In season" },
  { id: "weather", label: "Weather" }
];
function z4({ root: e, start: t }) {
  const [n, r] = R.useState(t), [s, i] = R.useState(N4), o = R.useMemo(() => Ld("en"), []);
  return R.useEffect(() => {
    e.dataset.theme = s, e.dataset.tab = n, A4(s);
  }, [e, s, n]), R.useEffect(() => {
    e.scrollTop = 0;
  }, [e, n]), /* @__PURE__ */ a.jsxs(X1, { value: o, children: [
    /* @__PURE__ */ a.jsx("div", { className: "centre-tabs cf-tabs", role: "tablist", "aria-label": "View", children: I4.map((l) => /* @__PURE__ */ a.jsx("button", { role: "tab", "aria-selected": n === l.id, className: n === l.id ? "on" : "", onClick: () => r(l.id), children: l.label }, l.id)) }),
    n === "ttc" && /* @__PURE__ */ a.jsx("div", { className: "model-wrap", children: /* @__PURE__ */ a.jsx(yv, { dark: s === "dark" }) }),
    n === "season" && /* @__PURE__ */ a.jsx(F4, { theme: s, onTheme: i }),
    n === "weather" && /* @__PURE__ */ a.jsx("div", { className: "model-wrap library-wrap", children: /* @__PURE__ */ a.jsx(w3, { nobody: !0 }) })
  ] });
}
function R4(e, t = "ttc") {
  const n = document.createElement("div");
  n.className = "season-root cf-toronto", e.append(n);
  const r = P0(n);
  return r.render(/* @__PURE__ */ a.jsx(z4, { root: n, start: t })), () => {
    r.unmount(), n.remove();
  };
}
export {
  R4 as mount
};
