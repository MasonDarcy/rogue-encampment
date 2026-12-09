var Va = { exports: {} }, nl = {}, Wa = { exports: {} }, L = {};
/**
 * @license React
 * react.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var Kt = Symbol.for("react.element"), oc = Symbol.for("react.portal"), ac = Symbol.for("react.fragment"), sc = Symbol.for("react.strict_mode"), uc = Symbol.for("react.profiler"), cc = Symbol.for("react.provider"), fc = Symbol.for("react.context"), dc = Symbol.for("react.forward_ref"), pc = Symbol.for("react.suspense"), hc = Symbol.for("react.memo"), mc = Symbol.for("react.lazy"), Do = Symbol.iterator;
function gc(e) {
  return e === null || typeof e != "object" ? null : (e = Do && e[Do] || e["@@iterator"], typeof e == "function" ? e : null);
}
var Qa = { isMounted: function() {
  return !1;
}, enqueueForceUpdate: function() {
}, enqueueReplaceState: function() {
}, enqueueSetState: function() {
} }, Ya = Object.assign, Ka = {};
function it(e, n, t) {
  this.props = e, this.context = n, this.refs = Ka, this.updater = t || Qa;
}
it.prototype.isReactComponent = {};
it.prototype.setState = function(e, n) {
  if (typeof e != "object" && typeof e != "function" && e != null) throw Error("setState(...): takes an object of state variables to update or a function which returns an object of state variables.");
  this.updater.enqueueSetState(this, e, n, "setState");
};
it.prototype.forceUpdate = function(e) {
  this.updater.enqueueForceUpdate(this, e, "forceUpdate");
};
function Ga() {
}
Ga.prototype = it.prototype;
function ji(e, n, t) {
  this.props = e, this.context = n, this.refs = Ka, this.updater = t || Qa;
}
var Ai = ji.prototype = new Ga();
Ai.constructor = ji;
Ya(Ai, it.prototype);
Ai.isPureReactComponent = !0;
var Mo = Array.isArray, Xa = Object.prototype.hasOwnProperty, Ui = { current: null }, Ja = { key: !0, ref: !0, __self: !0, __source: !0 };
function Za(e, n, t) {
  var r, l = {}, i = null, o = null;
  if (n != null) for (r in n.ref !== void 0 && (o = n.ref), n.key !== void 0 && (i = "" + n.key), n) Xa.call(n, r) && !Ja.hasOwnProperty(r) && (l[r] = n[r]);
  var a = arguments.length - 2;
  if (a === 1) l.children = t;
  else if (1 < a) {
    for (var s = Array(a), f = 0; f < a; f++) s[f] = arguments[f + 2];
    l.children = s;
  }
  if (e && e.defaultProps) for (r in a = e.defaultProps, a) l[r] === void 0 && (l[r] = a[r]);
  return { $$typeof: Kt, type: e, key: i, ref: o, props: l, _owner: Ui.current };
}
function yc(e, n) {
  return { $$typeof: Kt, type: e.type, key: n, ref: e.ref, props: e.props, _owner: e._owner };
}
function $i(e) {
  return typeof e == "object" && e !== null && e.$$typeof === Kt;
}
function vc(e) {
  var n = { "=": "=0", ":": "=2" };
  return "$" + e.replace(/[=:]/g, function(t) {
    return n[t];
  });
}
var Io = /\/+/g;
function wl(e, n) {
  return typeof e == "object" && e !== null && e.key != null ? vc("" + e.key) : n.toString(36);
}
function kr(e, n, t, r, l) {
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
        case Kt:
        case oc:
          o = !0;
      }
  }
  if (o) return o = e, l = l(o), e = r === "" ? "." + wl(o, 0) : r, Mo(l) ? (t = "", e != null && (t = e.replace(Io, "$&/") + "/"), kr(l, n, t, "", function(f) {
    return f;
  })) : l != null && ($i(l) && (l = yc(l, t + (!l.key || o && o.key === l.key ? "" : ("" + l.key).replace(Io, "$&/") + "/") + e)), n.push(l)), 1;
  if (o = 0, r = r === "" ? "." : r + ":", Mo(e)) for (var a = 0; a < e.length; a++) {
    i = e[a];
    var s = r + wl(i, a);
    o += kr(i, n, t, s, l);
  }
  else if (s = gc(e), typeof s == "function") for (e = s.call(e), a = 0; !(i = e.next()).done; ) i = i.value, s = r + wl(i, a++), o += kr(i, n, t, s, l);
  else if (i === "object") throw n = String(e), Error("Objects are not valid as a React child (found: " + (n === "[object Object]" ? "object with keys {" + Object.keys(e).join(", ") + "}" : n) + "). If you meant to render a collection of children, use an array instead.");
  return o;
}
function nr(e, n, t) {
  if (e == null) return e;
  var r = [], l = 0;
  return kr(e, r, "", "", function(i) {
    return n.call(t, i, l++);
  }), r;
}
function kc(e) {
  if (e._status === -1) {
    var n = e._result;
    n = n(), n.then(function(t) {
      (e._status === 0 || e._status === -1) && (e._status = 1, e._result = t);
    }, function(t) {
      (e._status === 0 || e._status === -1) && (e._status = 2, e._result = t);
    }), e._status === -1 && (e._status = 0, e._result = n);
  }
  if (e._status === 1) return e._result.default;
  throw e._result;
}
var se = { current: null }, wr = { transition: null }, wc = { ReactCurrentDispatcher: se, ReactCurrentBatchConfig: wr, ReactCurrentOwner: Ui };
function qa() {
  throw Error("act(...) is not supported in production builds of React.");
}
L.Children = { map: nr, forEach: function(e, n, t) {
  nr(e, function() {
    n.apply(this, arguments);
  }, t);
}, count: function(e) {
  var n = 0;
  return nr(e, function() {
    n++;
  }), n;
}, toArray: function(e) {
  return nr(e, function(n) {
    return n;
  }) || [];
}, only: function(e) {
  if (!$i(e)) throw Error("React.Children.only expected to receive a single React element child.");
  return e;
} };
L.Component = it;
L.Fragment = ac;
L.Profiler = uc;
L.PureComponent = ji;
L.StrictMode = sc;
L.Suspense = pc;
L.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED = wc;
L.act = qa;
L.cloneElement = function(e, n, t) {
  if (e == null) throw Error("React.cloneElement(...): The argument must be a React element, but you passed " + e + ".");
  var r = Ya({}, e.props), l = e.key, i = e.ref, o = e._owner;
  if (n != null) {
    if (n.ref !== void 0 && (i = n.ref, o = Ui.current), n.key !== void 0 && (l = "" + n.key), e.type && e.type.defaultProps) var a = e.type.defaultProps;
    for (s in n) Xa.call(n, s) && !Ja.hasOwnProperty(s) && (r[s] = n[s] === void 0 && a !== void 0 ? a[s] : n[s]);
  }
  var s = arguments.length - 2;
  if (s === 1) r.children = t;
  else if (1 < s) {
    a = Array(s);
    for (var f = 0; f < s; f++) a[f] = arguments[f + 2];
    r.children = a;
  }
  return { $$typeof: Kt, type: e.type, key: l, ref: i, props: r, _owner: o };
};
L.createContext = function(e) {
  return e = { $$typeof: fc, _currentValue: e, _currentValue2: e, _threadCount: 0, Provider: null, Consumer: null, _defaultValue: null, _globalName: null }, e.Provider = { $$typeof: cc, _context: e }, e.Consumer = e;
};
L.createElement = Za;
L.createFactory = function(e) {
  var n = Za.bind(null, e);
  return n.type = e, n;
};
L.createRef = function() {
  return { current: null };
};
L.forwardRef = function(e) {
  return { $$typeof: dc, render: e };
};
L.isValidElement = $i;
L.lazy = function(e) {
  return { $$typeof: mc, _payload: { _status: -1, _result: e }, _init: kc };
};
L.memo = function(e, n) {
  return { $$typeof: hc, type: e, compare: n === void 0 ? null : n };
};
L.startTransition = function(e) {
  var n = wr.transition;
  wr.transition = {};
  try {
    e();
  } finally {
    wr.transition = n;
  }
};
L.unstable_act = qa;
L.useCallback = function(e, n) {
  return se.current.useCallback(e, n);
};
L.useContext = function(e) {
  return se.current.useContext(e);
};
L.useDebugValue = function() {
};
L.useDeferredValue = function(e) {
  return se.current.useDeferredValue(e);
};
L.useEffect = function(e, n) {
  return se.current.useEffect(e, n);
};
L.useId = function() {
  return se.current.useId();
};
L.useImperativeHandle = function(e, n, t) {
  return se.current.useImperativeHandle(e, n, t);
};
L.useInsertionEffect = function(e, n) {
  return se.current.useInsertionEffect(e, n);
};
L.useLayoutEffect = function(e, n) {
  return se.current.useLayoutEffect(e, n);
};
L.useMemo = function(e, n) {
  return se.current.useMemo(e, n);
};
L.useReducer = function(e, n, t) {
  return se.current.useReducer(e, n, t);
};
L.useRef = function(e) {
  return se.current.useRef(e);
};
L.useState = function(e) {
  return se.current.useState(e);
};
L.useSyncExternalStore = function(e, n, t) {
  return se.current.useSyncExternalStore(e, n, t);
};
L.useTransition = function() {
  return se.current.useTransition();
};
L.version = "18.3.1";
Wa.exports = L;
var es = Wa.exports;
/**
 * @license React
 * react-jsx-runtime.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var Sc = es, Cc = Symbol.for("react.element"), Ec = Symbol.for("react.fragment"), _c = Object.prototype.hasOwnProperty, xc = Sc.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner, Pc = { key: !0, ref: !0, __self: !0, __source: !0 };
function ns(e, n, t) {
  var r, l = {}, i = null, o = null;
  t !== void 0 && (i = "" + t), n.key !== void 0 && (i = "" + n.key), n.ref !== void 0 && (o = n.ref);
  for (r in n) _c.call(n, r) && !Pc.hasOwnProperty(r) && (l[r] = n[r]);
  if (e && e.defaultProps) for (r in n = e.defaultProps, n) l[r] === void 0 && (l[r] = n[r]);
  return { $$typeof: Cc, type: e, key: i, ref: o, props: l, _owner: xc.current };
}
nl.Fragment = Ec;
nl.jsx = ns;
nl.jsxs = ns;
Va.exports = nl;
var Hd = Va.exports, ts = { exports: {} }, ke = {}, rs = { exports: {} }, ls = {};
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
  function n(_, T) {
    var F = _.length;
    _.push(T);
    e: for (; 0 < F; ) {
      var W = F - 1 >>> 1, X = _[W];
      if (0 < l(X, T)) _[W] = T, _[F] = X, F = W;
      else break e;
    }
  }
  function t(_) {
    return _.length === 0 ? null : _[0];
  }
  function r(_) {
    if (_.length === 0) return null;
    var T = _[0], F = _.pop();
    if (F !== T) {
      _[0] = F;
      e: for (var W = 0, X = _.length, qt = X >>> 1; W < qt; ) {
        var yn = 2 * (W + 1) - 1, kl = _[yn], vn = yn + 1, er = _[vn];
        if (0 > l(kl, F)) vn < X && 0 > l(er, kl) ? (_[W] = er, _[vn] = F, W = vn) : (_[W] = kl, _[yn] = F, W = yn);
        else if (vn < X && 0 > l(er, F)) _[W] = er, _[vn] = F, W = vn;
        else break e;
      }
    }
    return T;
  }
  function l(_, T) {
    var F = _.sortIndex - T.sortIndex;
    return F !== 0 ? F : _.id - T.id;
  }
  if (typeof performance == "object" && typeof performance.now == "function") {
    var i = performance;
    e.unstable_now = function() {
      return i.now();
    };
  } else {
    var o = Date, a = o.now();
    e.unstable_now = function() {
      return o.now() - a;
    };
  }
  var s = [], f = [], g = 1, m = null, h = 3, k = !1, w = !1, S = !1, j = typeof setTimeout == "function" ? setTimeout : null, d = typeof clearTimeout == "function" ? clearTimeout : null, c = typeof setImmediate < "u" ? setImmediate : null;
  typeof navigator < "u" && navigator.scheduling !== void 0 && navigator.scheduling.isInputPending !== void 0 && navigator.scheduling.isInputPending.bind(navigator.scheduling);
  function p(_) {
    for (var T = t(f); T !== null; ) {
      if (T.callback === null) r(f);
      else if (T.startTime <= _) r(f), T.sortIndex = T.expirationTime, n(s, T);
      else break;
      T = t(f);
    }
  }
  function y(_) {
    if (S = !1, p(_), !w) if (t(s) !== null) w = !0, yl(E);
    else {
      var T = t(f);
      T !== null && vl(y, T.startTime - _);
    }
  }
  function E(_, T) {
    w = !1, S && (S = !1, d(N), N = -1), k = !0;
    var F = h;
    try {
      for (p(T), m = t(s); m !== null && (!(m.expirationTime > T) || _ && !ze()); ) {
        var W = m.callback;
        if (typeof W == "function") {
          m.callback = null, h = m.priorityLevel;
          var X = W(m.expirationTime <= T);
          T = e.unstable_now(), typeof X == "function" ? m.callback = X : m === t(s) && r(s), p(T);
        } else r(s);
        m = t(s);
      }
      if (m !== null) var qt = !0;
      else {
        var yn = t(f);
        yn !== null && vl(y, yn.startTime - T), qt = !1;
      }
      return qt;
    } finally {
      m = null, h = F, k = !1;
    }
  }
  var x = !1, P = null, N = -1, V = 5, R = -1;
  function ze() {
    return !(e.unstable_now() - R < V);
  }
  function st() {
    if (P !== null) {
      var _ = e.unstable_now();
      R = _;
      var T = !0;
      try {
        T = P(!0, _);
      } finally {
        T ? ut() : (x = !1, P = null);
      }
    } else x = !1;
  }
  var ut;
  if (typeof c == "function") ut = function() {
    c(st);
  };
  else if (typeof MessageChannel < "u") {
    var Oo = new MessageChannel(), ic = Oo.port2;
    Oo.port1.onmessage = st, ut = function() {
      ic.postMessage(null);
    };
  } else ut = function() {
    j(st, 0);
  };
  function yl(_) {
    P = _, x || (x = !0, ut());
  }
  function vl(_, T) {
    N = j(function() {
      _(e.unstable_now());
    }, T);
  }
  e.unstable_IdlePriority = 5, e.unstable_ImmediatePriority = 1, e.unstable_LowPriority = 4, e.unstable_NormalPriority = 3, e.unstable_Profiling = null, e.unstable_UserBlockingPriority = 2, e.unstable_cancelCallback = function(_) {
    _.callback = null;
  }, e.unstable_continueExecution = function() {
    w || k || (w = !0, yl(E));
  }, e.unstable_forceFrameRate = function(_) {
    0 > _ || 125 < _ ? console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported") : V = 0 < _ ? Math.floor(1e3 / _) : 5;
  }, e.unstable_getCurrentPriorityLevel = function() {
    return h;
  }, e.unstable_getFirstCallbackNode = function() {
    return t(s);
  }, e.unstable_next = function(_) {
    switch (h) {
      case 1:
      case 2:
      case 3:
        var T = 3;
        break;
      default:
        T = h;
    }
    var F = h;
    h = T;
    try {
      return _();
    } finally {
      h = F;
    }
  }, e.unstable_pauseExecution = function() {
  }, e.unstable_requestPaint = function() {
  }, e.unstable_runWithPriority = function(_, T) {
    switch (_) {
      case 1:
      case 2:
      case 3:
      case 4:
      case 5:
        break;
      default:
        _ = 3;
    }
    var F = h;
    h = _;
    try {
      return T();
    } finally {
      h = F;
    }
  }, e.unstable_scheduleCallback = function(_, T, F) {
    var W = e.unstable_now();
    switch (typeof F == "object" && F !== null ? (F = F.delay, F = typeof F == "number" && 0 < F ? W + F : W) : F = W, _) {
      case 1:
        var X = -1;
        break;
      case 2:
        X = 250;
        break;
      case 5:
        X = 1073741823;
        break;
      case 4:
        X = 1e4;
        break;
      default:
        X = 5e3;
    }
    return X = F + X, _ = { id: g++, callback: T, priorityLevel: _, startTime: F, expirationTime: X, sortIndex: -1 }, F > W ? (_.sortIndex = F, n(f, _), t(s) === null && _ === t(f) && (S ? (d(N), N = -1) : S = !0, vl(y, F - W))) : (_.sortIndex = X, n(s, _), w || k || (w = !0, yl(E))), _;
  }, e.unstable_shouldYield = ze, e.unstable_wrapCallback = function(_) {
    var T = h;
    return function() {
      var F = h;
      h = T;
      try {
        return _.apply(this, arguments);
      } finally {
        h = F;
      }
    };
  };
})(ls);
rs.exports = ls;
var zc = rs.exports;
/**
 * @license React
 * react-dom.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var Nc = es, ve = zc;
function v(e) {
  for (var n = "https://reactjs.org/docs/error-decoder.html?invariant=" + e, t = 1; t < arguments.length; t++) n += "&args[]=" + encodeURIComponent(arguments[t]);
  return "Minified React error #" + e + "; visit " + n + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
}
var is = /* @__PURE__ */ new Set(), Lt = {};
function Ln(e, n) {
  Zn(e, n), Zn(e + "Capture", n);
}
function Zn(e, n) {
  for (Lt[e] = n, e = 0; e < n.length; e++) is.add(n[e]);
}
var We = !(typeof window > "u" || typeof window.document > "u" || typeof window.document.createElement > "u"), Ql = Object.prototype.hasOwnProperty, Tc = /^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/, bo = {}, jo = {};
function Fc(e) {
  return Ql.call(jo, e) ? !0 : Ql.call(bo, e) ? !1 : Tc.test(e) ? jo[e] = !0 : (bo[e] = !0, !1);
}
function Lc(e, n, t, r) {
  if (t !== null && t.type === 0) return !1;
  switch (typeof n) {
    case "function":
    case "symbol":
      return !0;
    case "boolean":
      return r ? !1 : t !== null ? !t.acceptsBooleans : (e = e.toLowerCase().slice(0, 5), e !== "data-" && e !== "aria-");
    default:
      return !1;
  }
}
function Rc(e, n, t, r) {
  if (n === null || typeof n > "u" || Lc(e, n, t, r)) return !0;
  if (r) return !1;
  if (t !== null) switch (t.type) {
    case 3:
      return !n;
    case 4:
      return n === !1;
    case 5:
      return isNaN(n);
    case 6:
      return isNaN(n) || 1 > n;
  }
  return !1;
}
function ue(e, n, t, r, l, i, o) {
  this.acceptsBooleans = n === 2 || n === 3 || n === 4, this.attributeName = r, this.attributeNamespace = l, this.mustUseProperty = t, this.propertyName = e, this.type = n, this.sanitizeURL = i, this.removeEmptyString = o;
}
var ne = {};
"children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(e) {
  ne[e] = new ue(e, 0, !1, e, null, !1, !1);
});
[["acceptCharset", "accept-charset"], ["className", "class"], ["htmlFor", "for"], ["httpEquiv", "http-equiv"]].forEach(function(e) {
  var n = e[0];
  ne[n] = new ue(n, 1, !1, e[1], null, !1, !1);
});
["contentEditable", "draggable", "spellCheck", "value"].forEach(function(e) {
  ne[e] = new ue(e, 2, !1, e.toLowerCase(), null, !1, !1);
});
["autoReverse", "externalResourcesRequired", "focusable", "preserveAlpha"].forEach(function(e) {
  ne[e] = new ue(e, 2, !1, e, null, !1, !1);
});
"allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(e) {
  ne[e] = new ue(e, 3, !1, e.toLowerCase(), null, !1, !1);
});
["checked", "multiple", "muted", "selected"].forEach(function(e) {
  ne[e] = new ue(e, 3, !0, e, null, !1, !1);
});
["capture", "download"].forEach(function(e) {
  ne[e] = new ue(e, 4, !1, e, null, !1, !1);
});
["cols", "rows", "size", "span"].forEach(function(e) {
  ne[e] = new ue(e, 6, !1, e, null, !1, !1);
});
["rowSpan", "start"].forEach(function(e) {
  ne[e] = new ue(e, 5, !1, e.toLowerCase(), null, !1, !1);
});
var Bi = /[\-:]([a-z])/g;
function Hi(e) {
  return e[1].toUpperCase();
}
"accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(e) {
  var n = e.replace(
    Bi,
    Hi
  );
  ne[n] = new ue(n, 1, !1, e, null, !1, !1);
});
"xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(e) {
  var n = e.replace(Bi, Hi);
  ne[n] = new ue(n, 1, !1, e, "http://www.w3.org/1999/xlink", !1, !1);
});
["xml:base", "xml:lang", "xml:space"].forEach(function(e) {
  var n = e.replace(Bi, Hi);
  ne[n] = new ue(n, 1, !1, e, "http://www.w3.org/XML/1998/namespace", !1, !1);
});
["tabIndex", "crossOrigin"].forEach(function(e) {
  ne[e] = new ue(e, 1, !1, e.toLowerCase(), null, !1, !1);
});
ne.xlinkHref = new ue("xlinkHref", 1, !1, "xlink:href", "http://www.w3.org/1999/xlink", !0, !1);
["src", "href", "action", "formAction"].forEach(function(e) {
  ne[e] = new ue(e, 1, !1, e.toLowerCase(), null, !0, !0);
});
function Vi(e, n, t, r) {
  var l = ne.hasOwnProperty(n) ? ne[n] : null;
  (l !== null ? l.type !== 0 : r || !(2 < n.length) || n[0] !== "o" && n[0] !== "O" || n[1] !== "n" && n[1] !== "N") && (Rc(n, t, l, r) && (t = null), r || l === null ? Fc(n) && (t === null ? e.removeAttribute(n) : e.setAttribute(n, "" + t)) : l.mustUseProperty ? e[l.propertyName] = t === null ? l.type === 3 ? !1 : "" : t : (n = l.attributeName, r = l.attributeNamespace, t === null ? e.removeAttribute(n) : (l = l.type, t = l === 3 || l === 4 && t === !0 ? "" : "" + t, r ? e.setAttributeNS(r, n, t) : e.setAttribute(n, t))));
}
var Ge = Nc.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED, tr = Symbol.for("react.element"), Dn = Symbol.for("react.portal"), Mn = Symbol.for("react.fragment"), Wi = Symbol.for("react.strict_mode"), Yl = Symbol.for("react.profiler"), os = Symbol.for("react.provider"), as = Symbol.for("react.context"), Qi = Symbol.for("react.forward_ref"), Kl = Symbol.for("react.suspense"), Gl = Symbol.for("react.suspense_list"), Yi = Symbol.for("react.memo"), Je = Symbol.for("react.lazy"), ss = Symbol.for("react.offscreen"), Ao = Symbol.iterator;
function ct(e) {
  return e === null || typeof e != "object" ? null : (e = Ao && e[Ao] || e["@@iterator"], typeof e == "function" ? e : null);
}
var B = Object.assign, Sl;
function vt(e) {
  if (Sl === void 0) try {
    throw Error();
  } catch (t) {
    var n = t.stack.trim().match(/\n( *(at )?)/);
    Sl = n && n[1] || "";
  }
  return `
` + Sl + e;
}
var Cl = !1;
function El(e, n) {
  if (!e || Cl) return "";
  Cl = !0;
  var t = Error.prepareStackTrace;
  Error.prepareStackTrace = void 0;
  try {
    if (n) if (n = function() {
      throw Error();
    }, Object.defineProperty(n.prototype, "props", { set: function() {
      throw Error();
    } }), typeof Reflect == "object" && Reflect.construct) {
      try {
        Reflect.construct(n, []);
      } catch (f) {
        var r = f;
      }
      Reflect.construct(e, [], n);
    } else {
      try {
        n.call();
      } catch (f) {
        r = f;
      }
      e.call(n.prototype);
    }
    else {
      try {
        throw Error();
      } catch (f) {
        r = f;
      }
      e();
    }
  } catch (f) {
    if (f && r && typeof f.stack == "string") {
      for (var l = f.stack.split(`
`), i = r.stack.split(`
`), o = l.length - 1, a = i.length - 1; 1 <= o && 0 <= a && l[o] !== i[a]; ) a--;
      for (; 1 <= o && 0 <= a; o--, a--) if (l[o] !== i[a]) {
        if (o !== 1 || a !== 1)
          do
            if (o--, a--, 0 > a || l[o] !== i[a]) {
              var s = `
` + l[o].replace(" at new ", " at ");
              return e.displayName && s.includes("<anonymous>") && (s = s.replace("<anonymous>", e.displayName)), s;
            }
          while (1 <= o && 0 <= a);
        break;
      }
    }
  } finally {
    Cl = !1, Error.prepareStackTrace = t;
  }
  return (e = e ? e.displayName || e.name : "") ? vt(e) : "";
}
function Oc(e) {
  switch (e.tag) {
    case 5:
      return vt(e.type);
    case 16:
      return vt("Lazy");
    case 13:
      return vt("Suspense");
    case 19:
      return vt("SuspenseList");
    case 0:
    case 2:
    case 15:
      return e = El(e.type, !1), e;
    case 11:
      return e = El(e.type.render, !1), e;
    case 1:
      return e = El(e.type, !0), e;
    default:
      return "";
  }
}
function Xl(e) {
  if (e == null) return null;
  if (typeof e == "function") return e.displayName || e.name || null;
  if (typeof e == "string") return e;
  switch (e) {
    case Mn:
      return "Fragment";
    case Dn:
      return "Portal";
    case Yl:
      return "Profiler";
    case Wi:
      return "StrictMode";
    case Kl:
      return "Suspense";
    case Gl:
      return "SuspenseList";
  }
  if (typeof e == "object") switch (e.$$typeof) {
    case as:
      return (e.displayName || "Context") + ".Consumer";
    case os:
      return (e._context.displayName || "Context") + ".Provider";
    case Qi:
      var n = e.render;
      return e = e.displayName, e || (e = n.displayName || n.name || "", e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef"), e;
    case Yi:
      return n = e.displayName || null, n !== null ? n : Xl(e.type) || "Memo";
    case Je:
      n = e._payload, e = e._init;
      try {
        return Xl(e(n));
      } catch {
      }
  }
  return null;
}
function Dc(e) {
  var n = e.type;
  switch (e.tag) {
    case 24:
      return "Cache";
    case 9:
      return (n.displayName || "Context") + ".Consumer";
    case 10:
      return (n._context.displayName || "Context") + ".Provider";
    case 18:
      return "DehydratedFragment";
    case 11:
      return e = n.render, e = e.displayName || e.name || "", n.displayName || (e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef");
    case 7:
      return "Fragment";
    case 5:
      return n;
    case 4:
      return "Portal";
    case 3:
      return "Root";
    case 6:
      return "Text";
    case 16:
      return Xl(n);
    case 8:
      return n === Wi ? "StrictMode" : "Mode";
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
      if (typeof n == "function") return n.displayName || n.name || null;
      if (typeof n == "string") return n;
  }
  return null;
}
function dn(e) {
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
function us(e) {
  var n = e.type;
  return (e = e.nodeName) && e.toLowerCase() === "input" && (n === "checkbox" || n === "radio");
}
function Mc(e) {
  var n = us(e) ? "checked" : "value", t = Object.getOwnPropertyDescriptor(e.constructor.prototype, n), r = "" + e[n];
  if (!e.hasOwnProperty(n) && typeof t < "u" && typeof t.get == "function" && typeof t.set == "function") {
    var l = t.get, i = t.set;
    return Object.defineProperty(e, n, { configurable: !0, get: function() {
      return l.call(this);
    }, set: function(o) {
      r = "" + o, i.call(this, o);
    } }), Object.defineProperty(e, n, { enumerable: t.enumerable }), { getValue: function() {
      return r;
    }, setValue: function(o) {
      r = "" + o;
    }, stopTracking: function() {
      e._valueTracker = null, delete e[n];
    } };
  }
}
function rr(e) {
  e._valueTracker || (e._valueTracker = Mc(e));
}
function cs(e) {
  if (!e) return !1;
  var n = e._valueTracker;
  if (!n) return !0;
  var t = n.getValue(), r = "";
  return e && (r = us(e) ? e.checked ? "true" : "false" : e.value), e = r, e !== t ? (n.setValue(e), !0) : !1;
}
function Lr(e) {
  if (e = e || (typeof document < "u" ? document : void 0), typeof e > "u") return null;
  try {
    return e.activeElement || e.body;
  } catch {
    return e.body;
  }
}
function Jl(e, n) {
  var t = n.checked;
  return B({}, n, { defaultChecked: void 0, defaultValue: void 0, value: void 0, checked: t ?? e._wrapperState.initialChecked });
}
function Uo(e, n) {
  var t = n.defaultValue == null ? "" : n.defaultValue, r = n.checked != null ? n.checked : n.defaultChecked;
  t = dn(n.value != null ? n.value : t), e._wrapperState = { initialChecked: r, initialValue: t, controlled: n.type === "checkbox" || n.type === "radio" ? n.checked != null : n.value != null };
}
function fs(e, n) {
  n = n.checked, n != null && Vi(e, "checked", n, !1);
}
function Zl(e, n) {
  fs(e, n);
  var t = dn(n.value), r = n.type;
  if (t != null) r === "number" ? (t === 0 && e.value === "" || e.value != t) && (e.value = "" + t) : e.value !== "" + t && (e.value = "" + t);
  else if (r === "submit" || r === "reset") {
    e.removeAttribute("value");
    return;
  }
  n.hasOwnProperty("value") ? ql(e, n.type, t) : n.hasOwnProperty("defaultValue") && ql(e, n.type, dn(n.defaultValue)), n.checked == null && n.defaultChecked != null && (e.defaultChecked = !!n.defaultChecked);
}
function $o(e, n, t) {
  if (n.hasOwnProperty("value") || n.hasOwnProperty("defaultValue")) {
    var r = n.type;
    if (!(r !== "submit" && r !== "reset" || n.value !== void 0 && n.value !== null)) return;
    n = "" + e._wrapperState.initialValue, t || n === e.value || (e.value = n), e.defaultValue = n;
  }
  t = e.name, t !== "" && (e.name = ""), e.defaultChecked = !!e._wrapperState.initialChecked, t !== "" && (e.name = t);
}
function ql(e, n, t) {
  (n !== "number" || Lr(e.ownerDocument) !== e) && (t == null ? e.defaultValue = "" + e._wrapperState.initialValue : e.defaultValue !== "" + t && (e.defaultValue = "" + t));
}
var kt = Array.isArray;
function Qn(e, n, t, r) {
  if (e = e.options, n) {
    n = {};
    for (var l = 0; l < t.length; l++) n["$" + t[l]] = !0;
    for (t = 0; t < e.length; t++) l = n.hasOwnProperty("$" + e[t].value), e[t].selected !== l && (e[t].selected = l), l && r && (e[t].defaultSelected = !0);
  } else {
    for (t = "" + dn(t), n = null, l = 0; l < e.length; l++) {
      if (e[l].value === t) {
        e[l].selected = !0, r && (e[l].defaultSelected = !0);
        return;
      }
      n !== null || e[l].disabled || (n = e[l]);
    }
    n !== null && (n.selected = !0);
  }
}
function ei(e, n) {
  if (n.dangerouslySetInnerHTML != null) throw Error(v(91));
  return B({}, n, { value: void 0, defaultValue: void 0, children: "" + e._wrapperState.initialValue });
}
function Bo(e, n) {
  var t = n.value;
  if (t == null) {
    if (t = n.children, n = n.defaultValue, t != null) {
      if (n != null) throw Error(v(92));
      if (kt(t)) {
        if (1 < t.length) throw Error(v(93));
        t = t[0];
      }
      n = t;
    }
    n == null && (n = ""), t = n;
  }
  e._wrapperState = { initialValue: dn(t) };
}
function ds(e, n) {
  var t = dn(n.value), r = dn(n.defaultValue);
  t != null && (t = "" + t, t !== e.value && (e.value = t), n.defaultValue == null && e.defaultValue !== t && (e.defaultValue = t)), r != null && (e.defaultValue = "" + r);
}
function Ho(e) {
  var n = e.textContent;
  n === e._wrapperState.initialValue && n !== "" && n !== null && (e.value = n);
}
function ps(e) {
  switch (e) {
    case "svg":
      return "http://www.w3.org/2000/svg";
    case "math":
      return "http://www.w3.org/1998/Math/MathML";
    default:
      return "http://www.w3.org/1999/xhtml";
  }
}
function ni(e, n) {
  return e == null || e === "http://www.w3.org/1999/xhtml" ? ps(n) : e === "http://www.w3.org/2000/svg" && n === "foreignObject" ? "http://www.w3.org/1999/xhtml" : e;
}
var lr, hs = function(e) {
  return typeof MSApp < "u" && MSApp.execUnsafeLocalFunction ? function(n, t, r, l) {
    MSApp.execUnsafeLocalFunction(function() {
      return e(n, t, r, l);
    });
  } : e;
}(function(e, n) {
  if (e.namespaceURI !== "http://www.w3.org/2000/svg" || "innerHTML" in e) e.innerHTML = n;
  else {
    for (lr = lr || document.createElement("div"), lr.innerHTML = "<svg>" + n.valueOf().toString() + "</svg>", n = lr.firstChild; e.firstChild; ) e.removeChild(e.firstChild);
    for (; n.firstChild; ) e.appendChild(n.firstChild);
  }
});
function Rt(e, n) {
  if (n) {
    var t = e.firstChild;
    if (t && t === e.lastChild && t.nodeType === 3) {
      t.nodeValue = n;
      return;
    }
  }
  e.textContent = n;
}
var Ct = {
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
}, Ic = ["Webkit", "ms", "Moz", "O"];
Object.keys(Ct).forEach(function(e) {
  Ic.forEach(function(n) {
    n = n + e.charAt(0).toUpperCase() + e.substring(1), Ct[n] = Ct[e];
  });
});
function ms(e, n, t) {
  return n == null || typeof n == "boolean" || n === "" ? "" : t || typeof n != "number" || n === 0 || Ct.hasOwnProperty(e) && Ct[e] ? ("" + n).trim() : n + "px";
}
function gs(e, n) {
  e = e.style;
  for (var t in n) if (n.hasOwnProperty(t)) {
    var r = t.indexOf("--") === 0, l = ms(t, n[t], r);
    t === "float" && (t = "cssFloat"), r ? e.setProperty(t, l) : e[t] = l;
  }
}
var bc = B({ menuitem: !0 }, { area: !0, base: !0, br: !0, col: !0, embed: !0, hr: !0, img: !0, input: !0, keygen: !0, link: !0, meta: !0, param: !0, source: !0, track: !0, wbr: !0 });
function ti(e, n) {
  if (n) {
    if (bc[e] && (n.children != null || n.dangerouslySetInnerHTML != null)) throw Error(v(137, e));
    if (n.dangerouslySetInnerHTML != null) {
      if (n.children != null) throw Error(v(60));
      if (typeof n.dangerouslySetInnerHTML != "object" || !("__html" in n.dangerouslySetInnerHTML)) throw Error(v(61));
    }
    if (n.style != null && typeof n.style != "object") throw Error(v(62));
  }
}
function ri(e, n) {
  if (e.indexOf("-") === -1) return typeof n.is == "string";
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
var li = null;
function Ki(e) {
  return e = e.target || e.srcElement || window, e.correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
}
var ii = null, Yn = null, Kn = null;
function Vo(e) {
  if (e = Jt(e)) {
    if (typeof ii != "function") throw Error(v(280));
    var n = e.stateNode;
    n && (n = ol(n), ii(e.stateNode, e.type, n));
  }
}
function ys(e) {
  Yn ? Kn ? Kn.push(e) : Kn = [e] : Yn = e;
}
function vs() {
  if (Yn) {
    var e = Yn, n = Kn;
    if (Kn = Yn = null, Vo(e), n) for (e = 0; e < n.length; e++) Vo(n[e]);
  }
}
function ks(e, n) {
  return e(n);
}
function ws() {
}
var _l = !1;
function Ss(e, n, t) {
  if (_l) return e(n, t);
  _l = !0;
  try {
    return ks(e, n, t);
  } finally {
    _l = !1, (Yn !== null || Kn !== null) && (ws(), vs());
  }
}
function Ot(e, n) {
  var t = e.stateNode;
  if (t === null) return null;
  var r = ol(t);
  if (r === null) return null;
  t = r[n];
  e: switch (n) {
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
  if (t && typeof t != "function") throw Error(v(231, n, typeof t));
  return t;
}
var oi = !1;
if (We) try {
  var ft = {};
  Object.defineProperty(ft, "passive", { get: function() {
    oi = !0;
  } }), window.addEventListener("test", ft, ft), window.removeEventListener("test", ft, ft);
} catch {
  oi = !1;
}
function jc(e, n, t, r, l, i, o, a, s) {
  var f = Array.prototype.slice.call(arguments, 3);
  try {
    n.apply(t, f);
  } catch (g) {
    this.onError(g);
  }
}
var Et = !1, Rr = null, Or = !1, ai = null, Ac = { onError: function(e) {
  Et = !0, Rr = e;
} };
function Uc(e, n, t, r, l, i, o, a, s) {
  Et = !1, Rr = null, jc.apply(Ac, arguments);
}
function $c(e, n, t, r, l, i, o, a, s) {
  if (Uc.apply(this, arguments), Et) {
    if (Et) {
      var f = Rr;
      Et = !1, Rr = null;
    } else throw Error(v(198));
    Or || (Or = !0, ai = f);
  }
}
function Rn(e) {
  var n = e, t = e;
  if (e.alternate) for (; n.return; ) n = n.return;
  else {
    e = n;
    do
      n = e, n.flags & 4098 && (t = n.return), e = n.return;
    while (e);
  }
  return n.tag === 3 ? t : null;
}
function Cs(e) {
  if (e.tag === 13) {
    var n = e.memoizedState;
    if (n === null && (e = e.alternate, e !== null && (n = e.memoizedState)), n !== null) return n.dehydrated;
  }
  return null;
}
function Wo(e) {
  if (Rn(e) !== e) throw Error(v(188));
}
function Bc(e) {
  var n = e.alternate;
  if (!n) {
    if (n = Rn(e), n === null) throw Error(v(188));
    return n !== e ? null : e;
  }
  for (var t = e, r = n; ; ) {
    var l = t.return;
    if (l === null) break;
    var i = l.alternate;
    if (i === null) {
      if (r = l.return, r !== null) {
        t = r;
        continue;
      }
      break;
    }
    if (l.child === i.child) {
      for (i = l.child; i; ) {
        if (i === t) return Wo(l), e;
        if (i === r) return Wo(l), n;
        i = i.sibling;
      }
      throw Error(v(188));
    }
    if (t.return !== r.return) t = l, r = i;
    else {
      for (var o = !1, a = l.child; a; ) {
        if (a === t) {
          o = !0, t = l, r = i;
          break;
        }
        if (a === r) {
          o = !0, r = l, t = i;
          break;
        }
        a = a.sibling;
      }
      if (!o) {
        for (a = i.child; a; ) {
          if (a === t) {
            o = !0, t = i, r = l;
            break;
          }
          if (a === r) {
            o = !0, r = i, t = l;
            break;
          }
          a = a.sibling;
        }
        if (!o) throw Error(v(189));
      }
    }
    if (t.alternate !== r) throw Error(v(190));
  }
  if (t.tag !== 3) throw Error(v(188));
  return t.stateNode.current === t ? e : n;
}
function Es(e) {
  return e = Bc(e), e !== null ? _s(e) : null;
}
function _s(e) {
  if (e.tag === 5 || e.tag === 6) return e;
  for (e = e.child; e !== null; ) {
    var n = _s(e);
    if (n !== null) return n;
    e = e.sibling;
  }
  return null;
}
var xs = ve.unstable_scheduleCallback, Qo = ve.unstable_cancelCallback, Hc = ve.unstable_shouldYield, Vc = ve.unstable_requestPaint, Q = ve.unstable_now, Wc = ve.unstable_getCurrentPriorityLevel, Gi = ve.unstable_ImmediatePriority, Ps = ve.unstable_UserBlockingPriority, Dr = ve.unstable_NormalPriority, Qc = ve.unstable_LowPriority, zs = ve.unstable_IdlePriority, tl = null, je = null;
function Yc(e) {
  if (je && typeof je.onCommitFiberRoot == "function") try {
    je.onCommitFiberRoot(tl, e, void 0, (e.current.flags & 128) === 128);
  } catch {
  }
}
var Re = Math.clz32 ? Math.clz32 : Xc, Kc = Math.log, Gc = Math.LN2;
function Xc(e) {
  return e >>>= 0, e === 0 ? 32 : 31 - (Kc(e) / Gc | 0) | 0;
}
var ir = 64, or = 4194304;
function wt(e) {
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
function Mr(e, n) {
  var t = e.pendingLanes;
  if (t === 0) return 0;
  var r = 0, l = e.suspendedLanes, i = e.pingedLanes, o = t & 268435455;
  if (o !== 0) {
    var a = o & ~l;
    a !== 0 ? r = wt(a) : (i &= o, i !== 0 && (r = wt(i)));
  } else o = t & ~l, o !== 0 ? r = wt(o) : i !== 0 && (r = wt(i));
  if (r === 0) return 0;
  if (n !== 0 && n !== r && !(n & l) && (l = r & -r, i = n & -n, l >= i || l === 16 && (i & 4194240) !== 0)) return n;
  if (r & 4 && (r |= t & 16), n = e.entangledLanes, n !== 0) for (e = e.entanglements, n &= r; 0 < n; ) t = 31 - Re(n), l = 1 << t, r |= e[t], n &= ~l;
  return r;
}
function Jc(e, n) {
  switch (e) {
    case 1:
    case 2:
    case 4:
      return n + 250;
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
      return n + 5e3;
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
function Zc(e, n) {
  for (var t = e.suspendedLanes, r = e.pingedLanes, l = e.expirationTimes, i = e.pendingLanes; 0 < i; ) {
    var o = 31 - Re(i), a = 1 << o, s = l[o];
    s === -1 ? (!(a & t) || a & r) && (l[o] = Jc(a, n)) : s <= n && (e.expiredLanes |= a), i &= ~a;
  }
}
function si(e) {
  return e = e.pendingLanes & -1073741825, e !== 0 ? e : e & 1073741824 ? 1073741824 : 0;
}
function Ns() {
  var e = ir;
  return ir <<= 1, !(ir & 4194240) && (ir = 64), e;
}
function xl(e) {
  for (var n = [], t = 0; 31 > t; t++) n.push(e);
  return n;
}
function Gt(e, n, t) {
  e.pendingLanes |= n, n !== 536870912 && (e.suspendedLanes = 0, e.pingedLanes = 0), e = e.eventTimes, n = 31 - Re(n), e[n] = t;
}
function qc(e, n) {
  var t = e.pendingLanes & ~n;
  e.pendingLanes = n, e.suspendedLanes = 0, e.pingedLanes = 0, e.expiredLanes &= n, e.mutableReadLanes &= n, e.entangledLanes &= n, n = e.entanglements;
  var r = e.eventTimes;
  for (e = e.expirationTimes; 0 < t; ) {
    var l = 31 - Re(t), i = 1 << l;
    n[l] = 0, r[l] = -1, e[l] = -1, t &= ~i;
  }
}
function Xi(e, n) {
  var t = e.entangledLanes |= n;
  for (e = e.entanglements; t; ) {
    var r = 31 - Re(t), l = 1 << r;
    l & n | e[r] & n && (e[r] |= n), t &= ~l;
  }
}
var D = 0;
function Ts(e) {
  return e &= -e, 1 < e ? 4 < e ? e & 268435455 ? 16 : 536870912 : 4 : 1;
}
var Fs, Ji, Ls, Rs, Os, ui = !1, ar = [], rn = null, ln = null, on = null, Dt = /* @__PURE__ */ new Map(), Mt = /* @__PURE__ */ new Map(), qe = [], ef = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset submit".split(" ");
function Yo(e, n) {
  switch (e) {
    case "focusin":
    case "focusout":
      rn = null;
      break;
    case "dragenter":
    case "dragleave":
      ln = null;
      break;
    case "mouseover":
    case "mouseout":
      on = null;
      break;
    case "pointerover":
    case "pointerout":
      Dt.delete(n.pointerId);
      break;
    case "gotpointercapture":
    case "lostpointercapture":
      Mt.delete(n.pointerId);
  }
}
function dt(e, n, t, r, l, i) {
  return e === null || e.nativeEvent !== i ? (e = { blockedOn: n, domEventName: t, eventSystemFlags: r, nativeEvent: i, targetContainers: [l] }, n !== null && (n = Jt(n), n !== null && Ji(n)), e) : (e.eventSystemFlags |= r, n = e.targetContainers, l !== null && n.indexOf(l) === -1 && n.push(l), e);
}
function nf(e, n, t, r, l) {
  switch (n) {
    case "focusin":
      return rn = dt(rn, e, n, t, r, l), !0;
    case "dragenter":
      return ln = dt(ln, e, n, t, r, l), !0;
    case "mouseover":
      return on = dt(on, e, n, t, r, l), !0;
    case "pointerover":
      var i = l.pointerId;
      return Dt.set(i, dt(Dt.get(i) || null, e, n, t, r, l)), !0;
    case "gotpointercapture":
      return i = l.pointerId, Mt.set(i, dt(Mt.get(i) || null, e, n, t, r, l)), !0;
  }
  return !1;
}
function Ds(e) {
  var n = Sn(e.target);
  if (n !== null) {
    var t = Rn(n);
    if (t !== null) {
      if (n = t.tag, n === 13) {
        if (n = Cs(t), n !== null) {
          e.blockedOn = n, Os(e.priority, function() {
            Ls(t);
          });
          return;
        }
      } else if (n === 3 && t.stateNode.current.memoizedState.isDehydrated) {
        e.blockedOn = t.tag === 3 ? t.stateNode.containerInfo : null;
        return;
      }
    }
  }
  e.blockedOn = null;
}
function Sr(e) {
  if (e.blockedOn !== null) return !1;
  for (var n = e.targetContainers; 0 < n.length; ) {
    var t = ci(e.domEventName, e.eventSystemFlags, n[0], e.nativeEvent);
    if (t === null) {
      t = e.nativeEvent;
      var r = new t.constructor(t.type, t);
      li = r, t.target.dispatchEvent(r), li = null;
    } else return n = Jt(t), n !== null && Ji(n), e.blockedOn = t, !1;
    n.shift();
  }
  return !0;
}
function Ko(e, n, t) {
  Sr(e) && t.delete(n);
}
function tf() {
  ui = !1, rn !== null && Sr(rn) && (rn = null), ln !== null && Sr(ln) && (ln = null), on !== null && Sr(on) && (on = null), Dt.forEach(Ko), Mt.forEach(Ko);
}
function pt(e, n) {
  e.blockedOn === n && (e.blockedOn = null, ui || (ui = !0, ve.unstable_scheduleCallback(ve.unstable_NormalPriority, tf)));
}
function It(e) {
  function n(l) {
    return pt(l, e);
  }
  if (0 < ar.length) {
    pt(ar[0], e);
    for (var t = 1; t < ar.length; t++) {
      var r = ar[t];
      r.blockedOn === e && (r.blockedOn = null);
    }
  }
  for (rn !== null && pt(rn, e), ln !== null && pt(ln, e), on !== null && pt(on, e), Dt.forEach(n), Mt.forEach(n), t = 0; t < qe.length; t++) r = qe[t], r.blockedOn === e && (r.blockedOn = null);
  for (; 0 < qe.length && (t = qe[0], t.blockedOn === null); ) Ds(t), t.blockedOn === null && qe.shift();
}
var Gn = Ge.ReactCurrentBatchConfig, Ir = !0;
function rf(e, n, t, r) {
  var l = D, i = Gn.transition;
  Gn.transition = null;
  try {
    D = 1, Zi(e, n, t, r);
  } finally {
    D = l, Gn.transition = i;
  }
}
function lf(e, n, t, r) {
  var l = D, i = Gn.transition;
  Gn.transition = null;
  try {
    D = 4, Zi(e, n, t, r);
  } finally {
    D = l, Gn.transition = i;
  }
}
function Zi(e, n, t, r) {
  if (Ir) {
    var l = ci(e, n, t, r);
    if (l === null) Ml(e, n, r, br, t), Yo(e, r);
    else if (nf(l, e, n, t, r)) r.stopPropagation();
    else if (Yo(e, r), n & 4 && -1 < ef.indexOf(e)) {
      for (; l !== null; ) {
        var i = Jt(l);
        if (i !== null && Fs(i), i = ci(e, n, t, r), i === null && Ml(e, n, r, br, t), i === l) break;
        l = i;
      }
      l !== null && r.stopPropagation();
    } else Ml(e, n, r, null, t);
  }
}
var br = null;
function ci(e, n, t, r) {
  if (br = null, e = Ki(r), e = Sn(e), e !== null) if (n = Rn(e), n === null) e = null;
  else if (t = n.tag, t === 13) {
    if (e = Cs(n), e !== null) return e;
    e = null;
  } else if (t === 3) {
    if (n.stateNode.current.memoizedState.isDehydrated) return n.tag === 3 ? n.stateNode.containerInfo : null;
    e = null;
  } else n !== e && (e = null);
  return br = e, null;
}
function Ms(e) {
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
      switch (Wc()) {
        case Gi:
          return 1;
        case Ps:
          return 4;
        case Dr:
        case Qc:
          return 16;
        case zs:
          return 536870912;
        default:
          return 16;
      }
    default:
      return 16;
  }
}
var nn = null, qi = null, Cr = null;
function Is() {
  if (Cr) return Cr;
  var e, n = qi, t = n.length, r, l = "value" in nn ? nn.value : nn.textContent, i = l.length;
  for (e = 0; e < t && n[e] === l[e]; e++) ;
  var o = t - e;
  for (r = 1; r <= o && n[t - r] === l[i - r]; r++) ;
  return Cr = l.slice(e, 1 < r ? 1 - r : void 0);
}
function Er(e) {
  var n = e.keyCode;
  return "charCode" in e ? (e = e.charCode, e === 0 && n === 13 && (e = 13)) : e = n, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
}
function sr() {
  return !0;
}
function Go() {
  return !1;
}
function we(e) {
  function n(t, r, l, i, o) {
    this._reactName = t, this._targetInst = l, this.type = r, this.nativeEvent = i, this.target = o, this.currentTarget = null;
    for (var a in e) e.hasOwnProperty(a) && (t = e[a], this[a] = t ? t(i) : i[a]);
    return this.isDefaultPrevented = (i.defaultPrevented != null ? i.defaultPrevented : i.returnValue === !1) ? sr : Go, this.isPropagationStopped = Go, this;
  }
  return B(n.prototype, { preventDefault: function() {
    this.defaultPrevented = !0;
    var t = this.nativeEvent;
    t && (t.preventDefault ? t.preventDefault() : typeof t.returnValue != "unknown" && (t.returnValue = !1), this.isDefaultPrevented = sr);
  }, stopPropagation: function() {
    var t = this.nativeEvent;
    t && (t.stopPropagation ? t.stopPropagation() : typeof t.cancelBubble != "unknown" && (t.cancelBubble = !0), this.isPropagationStopped = sr);
  }, persist: function() {
  }, isPersistent: sr }), n;
}
var ot = { eventPhase: 0, bubbles: 0, cancelable: 0, timeStamp: function(e) {
  return e.timeStamp || Date.now();
}, defaultPrevented: 0, isTrusted: 0 }, eo = we(ot), Xt = B({}, ot, { view: 0, detail: 0 }), of = we(Xt), Pl, zl, ht, rl = B({}, Xt, { screenX: 0, screenY: 0, clientX: 0, clientY: 0, pageX: 0, pageY: 0, ctrlKey: 0, shiftKey: 0, altKey: 0, metaKey: 0, getModifierState: no, button: 0, buttons: 0, relatedTarget: function(e) {
  return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget;
}, movementX: function(e) {
  return "movementX" in e ? e.movementX : (e !== ht && (ht && e.type === "mousemove" ? (Pl = e.screenX - ht.screenX, zl = e.screenY - ht.screenY) : zl = Pl = 0, ht = e), Pl);
}, movementY: function(e) {
  return "movementY" in e ? e.movementY : zl;
} }), Xo = we(rl), af = B({}, rl, { dataTransfer: 0 }), sf = we(af), uf = B({}, Xt, { relatedTarget: 0 }), Nl = we(uf), cf = B({}, ot, { animationName: 0, elapsedTime: 0, pseudoElement: 0 }), ff = we(cf), df = B({}, ot, { clipboardData: function(e) {
  return "clipboardData" in e ? e.clipboardData : window.clipboardData;
} }), pf = we(df), hf = B({}, ot, { data: 0 }), Jo = we(hf), mf = {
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
}, gf = {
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
}, yf = { Alt: "altKey", Control: "ctrlKey", Meta: "metaKey", Shift: "shiftKey" };
function vf(e) {
  var n = this.nativeEvent;
  return n.getModifierState ? n.getModifierState(e) : (e = yf[e]) ? !!n[e] : !1;
}
function no() {
  return vf;
}
var kf = B({}, Xt, { key: function(e) {
  if (e.key) {
    var n = mf[e.key] || e.key;
    if (n !== "Unidentified") return n;
  }
  return e.type === "keypress" ? (e = Er(e), e === 13 ? "Enter" : String.fromCharCode(e)) : e.type === "keydown" || e.type === "keyup" ? gf[e.keyCode] || "Unidentified" : "";
}, code: 0, location: 0, ctrlKey: 0, shiftKey: 0, altKey: 0, metaKey: 0, repeat: 0, locale: 0, getModifierState: no, charCode: function(e) {
  return e.type === "keypress" ? Er(e) : 0;
}, keyCode: function(e) {
  return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
}, which: function(e) {
  return e.type === "keypress" ? Er(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
} }), wf = we(kf), Sf = B({}, rl, { pointerId: 0, width: 0, height: 0, pressure: 0, tangentialPressure: 0, tiltX: 0, tiltY: 0, twist: 0, pointerType: 0, isPrimary: 0 }), Zo = we(Sf), Cf = B({}, Xt, { touches: 0, targetTouches: 0, changedTouches: 0, altKey: 0, metaKey: 0, ctrlKey: 0, shiftKey: 0, getModifierState: no }), Ef = we(Cf), _f = B({}, ot, { propertyName: 0, elapsedTime: 0, pseudoElement: 0 }), xf = we(_f), Pf = B({}, rl, {
  deltaX: function(e) {
    return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
  },
  deltaY: function(e) {
    return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
  },
  deltaZ: 0,
  deltaMode: 0
}), zf = we(Pf), Nf = [9, 13, 27, 32], to = We && "CompositionEvent" in window, _t = null;
We && "documentMode" in document && (_t = document.documentMode);
var Tf = We && "TextEvent" in window && !_t, bs = We && (!to || _t && 8 < _t && 11 >= _t), qo = " ", ea = !1;
function js(e, n) {
  switch (e) {
    case "keyup":
      return Nf.indexOf(n.keyCode) !== -1;
    case "keydown":
      return n.keyCode !== 229;
    case "keypress":
    case "mousedown":
    case "focusout":
      return !0;
    default:
      return !1;
  }
}
function As(e) {
  return e = e.detail, typeof e == "object" && "data" in e ? e.data : null;
}
var In = !1;
function Ff(e, n) {
  switch (e) {
    case "compositionend":
      return As(n);
    case "keypress":
      return n.which !== 32 ? null : (ea = !0, qo);
    case "textInput":
      return e = n.data, e === qo && ea ? null : e;
    default:
      return null;
  }
}
function Lf(e, n) {
  if (In) return e === "compositionend" || !to && js(e, n) ? (e = Is(), Cr = qi = nn = null, In = !1, e) : null;
  switch (e) {
    case "paste":
      return null;
    case "keypress":
      if (!(n.ctrlKey || n.altKey || n.metaKey) || n.ctrlKey && n.altKey) {
        if (n.char && 1 < n.char.length) return n.char;
        if (n.which) return String.fromCharCode(n.which);
      }
      return null;
    case "compositionend":
      return bs && n.locale !== "ko" ? null : n.data;
    default:
      return null;
  }
}
var Rf = { color: !0, date: !0, datetime: !0, "datetime-local": !0, email: !0, month: !0, number: !0, password: !0, range: !0, search: !0, tel: !0, text: !0, time: !0, url: !0, week: !0 };
function na(e) {
  var n = e && e.nodeName && e.nodeName.toLowerCase();
  return n === "input" ? !!Rf[e.type] : n === "textarea";
}
function Us(e, n, t, r) {
  ys(r), n = jr(n, "onChange"), 0 < n.length && (t = new eo("onChange", "change", null, t, r), e.push({ event: t, listeners: n }));
}
var xt = null, bt = null;
function Of(e) {
  Js(e, 0);
}
function ll(e) {
  var n = An(e);
  if (cs(n)) return e;
}
function Df(e, n) {
  if (e === "change") return n;
}
var $s = !1;
if (We) {
  var Tl;
  if (We) {
    var Fl = "oninput" in document;
    if (!Fl) {
      var ta = document.createElement("div");
      ta.setAttribute("oninput", "return;"), Fl = typeof ta.oninput == "function";
    }
    Tl = Fl;
  } else Tl = !1;
  $s = Tl && (!document.documentMode || 9 < document.documentMode);
}
function ra() {
  xt && (xt.detachEvent("onpropertychange", Bs), bt = xt = null);
}
function Bs(e) {
  if (e.propertyName === "value" && ll(bt)) {
    var n = [];
    Us(n, bt, e, Ki(e)), Ss(Of, n);
  }
}
function Mf(e, n, t) {
  e === "focusin" ? (ra(), xt = n, bt = t, xt.attachEvent("onpropertychange", Bs)) : e === "focusout" && ra();
}
function If(e) {
  if (e === "selectionchange" || e === "keyup" || e === "keydown") return ll(bt);
}
function bf(e, n) {
  if (e === "click") return ll(n);
}
function jf(e, n) {
  if (e === "input" || e === "change") return ll(n);
}
function Af(e, n) {
  return e === n && (e !== 0 || 1 / e === 1 / n) || e !== e && n !== n;
}
var De = typeof Object.is == "function" ? Object.is : Af;
function jt(e, n) {
  if (De(e, n)) return !0;
  if (typeof e != "object" || e === null || typeof n != "object" || n === null) return !1;
  var t = Object.keys(e), r = Object.keys(n);
  if (t.length !== r.length) return !1;
  for (r = 0; r < t.length; r++) {
    var l = t[r];
    if (!Ql.call(n, l) || !De(e[l], n[l])) return !1;
  }
  return !0;
}
function la(e) {
  for (; e && e.firstChild; ) e = e.firstChild;
  return e;
}
function ia(e, n) {
  var t = la(e);
  e = 0;
  for (var r; t; ) {
    if (t.nodeType === 3) {
      if (r = e + t.textContent.length, e <= n && r >= n) return { node: t, offset: n - e };
      e = r;
    }
    e: {
      for (; t; ) {
        if (t.nextSibling) {
          t = t.nextSibling;
          break e;
        }
        t = t.parentNode;
      }
      t = void 0;
    }
    t = la(t);
  }
}
function Hs(e, n) {
  return e && n ? e === n ? !0 : e && e.nodeType === 3 ? !1 : n && n.nodeType === 3 ? Hs(e, n.parentNode) : "contains" in e ? e.contains(n) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(n) & 16) : !1 : !1;
}
function Vs() {
  for (var e = window, n = Lr(); n instanceof e.HTMLIFrameElement; ) {
    try {
      var t = typeof n.contentWindow.location.href == "string";
    } catch {
      t = !1;
    }
    if (t) e = n.contentWindow;
    else break;
    n = Lr(e.document);
  }
  return n;
}
function ro(e) {
  var n = e && e.nodeName && e.nodeName.toLowerCase();
  return n && (n === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || n === "textarea" || e.contentEditable === "true");
}
function Uf(e) {
  var n = Vs(), t = e.focusedElem, r = e.selectionRange;
  if (n !== t && t && t.ownerDocument && Hs(t.ownerDocument.documentElement, t)) {
    if (r !== null && ro(t)) {
      if (n = r.start, e = r.end, e === void 0 && (e = n), "selectionStart" in t) t.selectionStart = n, t.selectionEnd = Math.min(e, t.value.length);
      else if (e = (n = t.ownerDocument || document) && n.defaultView || window, e.getSelection) {
        e = e.getSelection();
        var l = t.textContent.length, i = Math.min(r.start, l);
        r = r.end === void 0 ? i : Math.min(r.end, l), !e.extend && i > r && (l = r, r = i, i = l), l = ia(t, i);
        var o = ia(
          t,
          r
        );
        l && o && (e.rangeCount !== 1 || e.anchorNode !== l.node || e.anchorOffset !== l.offset || e.focusNode !== o.node || e.focusOffset !== o.offset) && (n = n.createRange(), n.setStart(l.node, l.offset), e.removeAllRanges(), i > r ? (e.addRange(n), e.extend(o.node, o.offset)) : (n.setEnd(o.node, o.offset), e.addRange(n)));
      }
    }
    for (n = [], e = t; e = e.parentNode; ) e.nodeType === 1 && n.push({ element: e, left: e.scrollLeft, top: e.scrollTop });
    for (typeof t.focus == "function" && t.focus(), t = 0; t < n.length; t++) e = n[t], e.element.scrollLeft = e.left, e.element.scrollTop = e.top;
  }
}
var $f = We && "documentMode" in document && 11 >= document.documentMode, bn = null, fi = null, Pt = null, di = !1;
function oa(e, n, t) {
  var r = t.window === t ? t.document : t.nodeType === 9 ? t : t.ownerDocument;
  di || bn == null || bn !== Lr(r) || (r = bn, "selectionStart" in r && ro(r) ? r = { start: r.selectionStart, end: r.selectionEnd } : (r = (r.ownerDocument && r.ownerDocument.defaultView || window).getSelection(), r = { anchorNode: r.anchorNode, anchorOffset: r.anchorOffset, focusNode: r.focusNode, focusOffset: r.focusOffset }), Pt && jt(Pt, r) || (Pt = r, r = jr(fi, "onSelect"), 0 < r.length && (n = new eo("onSelect", "select", null, n, t), e.push({ event: n, listeners: r }), n.target = bn)));
}
function ur(e, n) {
  var t = {};
  return t[e.toLowerCase()] = n.toLowerCase(), t["Webkit" + e] = "webkit" + n, t["Moz" + e] = "moz" + n, t;
}
var jn = { animationend: ur("Animation", "AnimationEnd"), animationiteration: ur("Animation", "AnimationIteration"), animationstart: ur("Animation", "AnimationStart"), transitionend: ur("Transition", "TransitionEnd") }, Ll = {}, Ws = {};
We && (Ws = document.createElement("div").style, "AnimationEvent" in window || (delete jn.animationend.animation, delete jn.animationiteration.animation, delete jn.animationstart.animation), "TransitionEvent" in window || delete jn.transitionend.transition);
function il(e) {
  if (Ll[e]) return Ll[e];
  if (!jn[e]) return e;
  var n = jn[e], t;
  for (t in n) if (n.hasOwnProperty(t) && t in Ws) return Ll[e] = n[t];
  return e;
}
var Qs = il("animationend"), Ys = il("animationiteration"), Ks = il("animationstart"), Gs = il("transitionend"), Xs = /* @__PURE__ */ new Map(), aa = "abort auxClick cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");
function hn(e, n) {
  Xs.set(e, n), Ln(n, [e]);
}
for (var Rl = 0; Rl < aa.length; Rl++) {
  var Ol = aa[Rl], Bf = Ol.toLowerCase(), Hf = Ol[0].toUpperCase() + Ol.slice(1);
  hn(Bf, "on" + Hf);
}
hn(Qs, "onAnimationEnd");
hn(Ys, "onAnimationIteration");
hn(Ks, "onAnimationStart");
hn("dblclick", "onDoubleClick");
hn("focusin", "onFocus");
hn("focusout", "onBlur");
hn(Gs, "onTransitionEnd");
Zn("onMouseEnter", ["mouseout", "mouseover"]);
Zn("onMouseLeave", ["mouseout", "mouseover"]);
Zn("onPointerEnter", ["pointerout", "pointerover"]);
Zn("onPointerLeave", ["pointerout", "pointerover"]);
Ln("onChange", "change click focusin focusout input keydown keyup selectionchange".split(" "));
Ln("onSelect", "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" "));
Ln("onBeforeInput", ["compositionend", "keypress", "textInput", "paste"]);
Ln("onCompositionEnd", "compositionend focusout keydown keypress keyup mousedown".split(" "));
Ln("onCompositionStart", "compositionstart focusout keydown keypress keyup mousedown".split(" "));
Ln("onCompositionUpdate", "compositionupdate focusout keydown keypress keyup mousedown".split(" "));
var St = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "), Vf = new Set("cancel close invalid load scroll toggle".split(" ").concat(St));
function sa(e, n, t) {
  var r = e.type || "unknown-event";
  e.currentTarget = t, $c(r, n, void 0, e), e.currentTarget = null;
}
function Js(e, n) {
  n = (n & 4) !== 0;
  for (var t = 0; t < e.length; t++) {
    var r = e[t], l = r.event;
    r = r.listeners;
    e: {
      var i = void 0;
      if (n) for (var o = r.length - 1; 0 <= o; o--) {
        var a = r[o], s = a.instance, f = a.currentTarget;
        if (a = a.listener, s !== i && l.isPropagationStopped()) break e;
        sa(l, a, f), i = s;
      }
      else for (o = 0; o < r.length; o++) {
        if (a = r[o], s = a.instance, f = a.currentTarget, a = a.listener, s !== i && l.isPropagationStopped()) break e;
        sa(l, a, f), i = s;
      }
    }
  }
  if (Or) throw e = ai, Or = !1, ai = null, e;
}
function I(e, n) {
  var t = n[yi];
  t === void 0 && (t = n[yi] = /* @__PURE__ */ new Set());
  var r = e + "__bubble";
  t.has(r) || (Zs(n, e, 2, !1), t.add(r));
}
function Dl(e, n, t) {
  var r = 0;
  n && (r |= 4), Zs(t, e, r, n);
}
var cr = "_reactListening" + Math.random().toString(36).slice(2);
function At(e) {
  if (!e[cr]) {
    e[cr] = !0, is.forEach(function(t) {
      t !== "selectionchange" && (Vf.has(t) || Dl(t, !1, e), Dl(t, !0, e));
    });
    var n = e.nodeType === 9 ? e : e.ownerDocument;
    n === null || n[cr] || (n[cr] = !0, Dl("selectionchange", !1, n));
  }
}
function Zs(e, n, t, r) {
  switch (Ms(n)) {
    case 1:
      var l = rf;
      break;
    case 4:
      l = lf;
      break;
    default:
      l = Zi;
  }
  t = l.bind(null, n, t, e), l = void 0, !oi || n !== "touchstart" && n !== "touchmove" && n !== "wheel" || (l = !0), r ? l !== void 0 ? e.addEventListener(n, t, { capture: !0, passive: l }) : e.addEventListener(n, t, !0) : l !== void 0 ? e.addEventListener(n, t, { passive: l }) : e.addEventListener(n, t, !1);
}
function Ml(e, n, t, r, l) {
  var i = r;
  if (!(n & 1) && !(n & 2) && r !== null) e: for (; ; ) {
    if (r === null) return;
    var o = r.tag;
    if (o === 3 || o === 4) {
      var a = r.stateNode.containerInfo;
      if (a === l || a.nodeType === 8 && a.parentNode === l) break;
      if (o === 4) for (o = r.return; o !== null; ) {
        var s = o.tag;
        if ((s === 3 || s === 4) && (s = o.stateNode.containerInfo, s === l || s.nodeType === 8 && s.parentNode === l)) return;
        o = o.return;
      }
      for (; a !== null; ) {
        if (o = Sn(a), o === null) return;
        if (s = o.tag, s === 5 || s === 6) {
          r = i = o;
          continue e;
        }
        a = a.parentNode;
      }
    }
    r = r.return;
  }
  Ss(function() {
    var f = i, g = Ki(t), m = [];
    e: {
      var h = Xs.get(e);
      if (h !== void 0) {
        var k = eo, w = e;
        switch (e) {
          case "keypress":
            if (Er(t) === 0) break e;
          case "keydown":
          case "keyup":
            k = wf;
            break;
          case "focusin":
            w = "focus", k = Nl;
            break;
          case "focusout":
            w = "blur", k = Nl;
            break;
          case "beforeblur":
          case "afterblur":
            k = Nl;
            break;
          case "click":
            if (t.button === 2) break e;
          case "auxclick":
          case "dblclick":
          case "mousedown":
          case "mousemove":
          case "mouseup":
          case "mouseout":
          case "mouseover":
          case "contextmenu":
            k = Xo;
            break;
          case "drag":
          case "dragend":
          case "dragenter":
          case "dragexit":
          case "dragleave":
          case "dragover":
          case "dragstart":
          case "drop":
            k = sf;
            break;
          case "touchcancel":
          case "touchend":
          case "touchmove":
          case "touchstart":
            k = Ef;
            break;
          case Qs:
          case Ys:
          case Ks:
            k = ff;
            break;
          case Gs:
            k = xf;
            break;
          case "scroll":
            k = of;
            break;
          case "wheel":
            k = zf;
            break;
          case "copy":
          case "cut":
          case "paste":
            k = pf;
            break;
          case "gotpointercapture":
          case "lostpointercapture":
          case "pointercancel":
          case "pointerdown":
          case "pointermove":
          case "pointerout":
          case "pointerover":
          case "pointerup":
            k = Zo;
        }
        var S = (n & 4) !== 0, j = !S && e === "scroll", d = S ? h !== null ? h + "Capture" : null : h;
        S = [];
        for (var c = f, p; c !== null; ) {
          p = c;
          var y = p.stateNode;
          if (p.tag === 5 && y !== null && (p = y, d !== null && (y = Ot(c, d), y != null && S.push(Ut(c, y, p)))), j) break;
          c = c.return;
        }
        0 < S.length && (h = new k(h, w, null, t, g), m.push({ event: h, listeners: S }));
      }
    }
    if (!(n & 7)) {
      e: {
        if (h = e === "mouseover" || e === "pointerover", k = e === "mouseout" || e === "pointerout", h && t !== li && (w = t.relatedTarget || t.fromElement) && (Sn(w) || w[Qe])) break e;
        if ((k || h) && (h = g.window === g ? g : (h = g.ownerDocument) ? h.defaultView || h.parentWindow : window, k ? (w = t.relatedTarget || t.toElement, k = f, w = w ? Sn(w) : null, w !== null && (j = Rn(w), w !== j || w.tag !== 5 && w.tag !== 6) && (w = null)) : (k = null, w = f), k !== w)) {
          if (S = Xo, y = "onMouseLeave", d = "onMouseEnter", c = "mouse", (e === "pointerout" || e === "pointerover") && (S = Zo, y = "onPointerLeave", d = "onPointerEnter", c = "pointer"), j = k == null ? h : An(k), p = w == null ? h : An(w), h = new S(y, c + "leave", k, t, g), h.target = j, h.relatedTarget = p, y = null, Sn(g) === f && (S = new S(d, c + "enter", w, t, g), S.target = p, S.relatedTarget = j, y = S), j = y, k && w) n: {
            for (S = k, d = w, c = 0, p = S; p; p = On(p)) c++;
            for (p = 0, y = d; y; y = On(y)) p++;
            for (; 0 < c - p; ) S = On(S), c--;
            for (; 0 < p - c; ) d = On(d), p--;
            for (; c--; ) {
              if (S === d || d !== null && S === d.alternate) break n;
              S = On(S), d = On(d);
            }
            S = null;
          }
          else S = null;
          k !== null && ua(m, h, k, S, !1), w !== null && j !== null && ua(m, j, w, S, !0);
        }
      }
      e: {
        if (h = f ? An(f) : window, k = h.nodeName && h.nodeName.toLowerCase(), k === "select" || k === "input" && h.type === "file") var E = Df;
        else if (na(h)) if ($s) E = jf;
        else {
          E = If;
          var x = Mf;
        }
        else (k = h.nodeName) && k.toLowerCase() === "input" && (h.type === "checkbox" || h.type === "radio") && (E = bf);
        if (E && (E = E(e, f))) {
          Us(m, E, t, g);
          break e;
        }
        x && x(e, h, f), e === "focusout" && (x = h._wrapperState) && x.controlled && h.type === "number" && ql(h, "number", h.value);
      }
      switch (x = f ? An(f) : window, e) {
        case "focusin":
          (na(x) || x.contentEditable === "true") && (bn = x, fi = f, Pt = null);
          break;
        case "focusout":
          Pt = fi = bn = null;
          break;
        case "mousedown":
          di = !0;
          break;
        case "contextmenu":
        case "mouseup":
        case "dragend":
          di = !1, oa(m, t, g);
          break;
        case "selectionchange":
          if ($f) break;
        case "keydown":
        case "keyup":
          oa(m, t, g);
      }
      var P;
      if (to) e: {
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
      else In ? js(e, t) && (N = "onCompositionEnd") : e === "keydown" && t.keyCode === 229 && (N = "onCompositionStart");
      N && (bs && t.locale !== "ko" && (In || N !== "onCompositionStart" ? N === "onCompositionEnd" && In && (P = Is()) : (nn = g, qi = "value" in nn ? nn.value : nn.textContent, In = !0)), x = jr(f, N), 0 < x.length && (N = new Jo(N, e, null, t, g), m.push({ event: N, listeners: x }), P ? N.data = P : (P = As(t), P !== null && (N.data = P)))), (P = Tf ? Ff(e, t) : Lf(e, t)) && (f = jr(f, "onBeforeInput"), 0 < f.length && (g = new Jo("onBeforeInput", "beforeinput", null, t, g), m.push({ event: g, listeners: f }), g.data = P));
    }
    Js(m, n);
  });
}
function Ut(e, n, t) {
  return { instance: e, listener: n, currentTarget: t };
}
function jr(e, n) {
  for (var t = n + "Capture", r = []; e !== null; ) {
    var l = e, i = l.stateNode;
    l.tag === 5 && i !== null && (l = i, i = Ot(e, t), i != null && r.unshift(Ut(e, i, l)), i = Ot(e, n), i != null && r.push(Ut(e, i, l))), e = e.return;
  }
  return r;
}
function On(e) {
  if (e === null) return null;
  do
    e = e.return;
  while (e && e.tag !== 5);
  return e || null;
}
function ua(e, n, t, r, l) {
  for (var i = n._reactName, o = []; t !== null && t !== r; ) {
    var a = t, s = a.alternate, f = a.stateNode;
    if (s !== null && s === r) break;
    a.tag === 5 && f !== null && (a = f, l ? (s = Ot(t, i), s != null && o.unshift(Ut(t, s, a))) : l || (s = Ot(t, i), s != null && o.push(Ut(t, s, a)))), t = t.return;
  }
  o.length !== 0 && e.push({ event: n, listeners: o });
}
var Wf = /\r\n?/g, Qf = /\u0000|\uFFFD/g;
function ca(e) {
  return (typeof e == "string" ? e : "" + e).replace(Wf, `
`).replace(Qf, "");
}
function fr(e, n, t) {
  if (n = ca(n), ca(e) !== n && t) throw Error(v(425));
}
function Ar() {
}
var pi = null, hi = null;
function mi(e, n) {
  return e === "textarea" || e === "noscript" || typeof n.children == "string" || typeof n.children == "number" || typeof n.dangerouslySetInnerHTML == "object" && n.dangerouslySetInnerHTML !== null && n.dangerouslySetInnerHTML.__html != null;
}
var gi = typeof setTimeout == "function" ? setTimeout : void 0, Yf = typeof clearTimeout == "function" ? clearTimeout : void 0, fa = typeof Promise == "function" ? Promise : void 0, Kf = typeof queueMicrotask == "function" ? queueMicrotask : typeof fa < "u" ? function(e) {
  return fa.resolve(null).then(e).catch(Gf);
} : gi;
function Gf(e) {
  setTimeout(function() {
    throw e;
  });
}
function Il(e, n) {
  var t = n, r = 0;
  do {
    var l = t.nextSibling;
    if (e.removeChild(t), l && l.nodeType === 8) if (t = l.data, t === "/$") {
      if (r === 0) {
        e.removeChild(l), It(n);
        return;
      }
      r--;
    } else t !== "$" && t !== "$?" && t !== "$!" || r++;
    t = l;
  } while (t);
  It(n);
}
function an(e) {
  for (; e != null; e = e.nextSibling) {
    var n = e.nodeType;
    if (n === 1 || n === 3) break;
    if (n === 8) {
      if (n = e.data, n === "$" || n === "$!" || n === "$?") break;
      if (n === "/$") return null;
    }
  }
  return e;
}
function da(e) {
  e = e.previousSibling;
  for (var n = 0; e; ) {
    if (e.nodeType === 8) {
      var t = e.data;
      if (t === "$" || t === "$!" || t === "$?") {
        if (n === 0) return e;
        n--;
      } else t === "/$" && n++;
    }
    e = e.previousSibling;
  }
  return null;
}
var at = Math.random().toString(36).slice(2), be = "__reactFiber$" + at, $t = "__reactProps$" + at, Qe = "__reactContainer$" + at, yi = "__reactEvents$" + at, Xf = "__reactListeners$" + at, Jf = "__reactHandles$" + at;
function Sn(e) {
  var n = e[be];
  if (n) return n;
  for (var t = e.parentNode; t; ) {
    if (n = t[Qe] || t[be]) {
      if (t = n.alternate, n.child !== null || t !== null && t.child !== null) for (e = da(e); e !== null; ) {
        if (t = e[be]) return t;
        e = da(e);
      }
      return n;
    }
    e = t, t = e.parentNode;
  }
  return null;
}
function Jt(e) {
  return e = e[be] || e[Qe], !e || e.tag !== 5 && e.tag !== 6 && e.tag !== 13 && e.tag !== 3 ? null : e;
}
function An(e) {
  if (e.tag === 5 || e.tag === 6) return e.stateNode;
  throw Error(v(33));
}
function ol(e) {
  return e[$t] || null;
}
var vi = [], Un = -1;
function mn(e) {
  return { current: e };
}
function b(e) {
  0 > Un || (e.current = vi[Un], vi[Un] = null, Un--);
}
function M(e, n) {
  Un++, vi[Un] = e.current, e.current = n;
}
var pn = {}, ie = mn(pn), de = mn(!1), Pn = pn;
function qn(e, n) {
  var t = e.type.contextTypes;
  if (!t) return pn;
  var r = e.stateNode;
  if (r && r.__reactInternalMemoizedUnmaskedChildContext === n) return r.__reactInternalMemoizedMaskedChildContext;
  var l = {}, i;
  for (i in t) l[i] = n[i];
  return r && (e = e.stateNode, e.__reactInternalMemoizedUnmaskedChildContext = n, e.__reactInternalMemoizedMaskedChildContext = l), l;
}
function pe(e) {
  return e = e.childContextTypes, e != null;
}
function Ur() {
  b(de), b(ie);
}
function pa(e, n, t) {
  if (ie.current !== pn) throw Error(v(168));
  M(ie, n), M(de, t);
}
function qs(e, n, t) {
  var r = e.stateNode;
  if (n = n.childContextTypes, typeof r.getChildContext != "function") return t;
  r = r.getChildContext();
  for (var l in r) if (!(l in n)) throw Error(v(108, Dc(e) || "Unknown", l));
  return B({}, t, r);
}
function $r(e) {
  return e = (e = e.stateNode) && e.__reactInternalMemoizedMergedChildContext || pn, Pn = ie.current, M(ie, e), M(de, de.current), !0;
}
function ha(e, n, t) {
  var r = e.stateNode;
  if (!r) throw Error(v(169));
  t ? (e = qs(e, n, Pn), r.__reactInternalMemoizedMergedChildContext = e, b(de), b(ie), M(ie, e)) : b(de), M(de, t);
}
var $e = null, al = !1, bl = !1;
function eu(e) {
  $e === null ? $e = [e] : $e.push(e);
}
function Zf(e) {
  al = !0, eu(e);
}
function gn() {
  if (!bl && $e !== null) {
    bl = !0;
    var e = 0, n = D;
    try {
      var t = $e;
      for (D = 1; e < t.length; e++) {
        var r = t[e];
        do
          r = r(!0);
        while (r !== null);
      }
      $e = null, al = !1;
    } catch (l) {
      throw $e !== null && ($e = $e.slice(e + 1)), xs(Gi, gn), l;
    } finally {
      D = n, bl = !1;
    }
  }
  return null;
}
var $n = [], Bn = 0, Br = null, Hr = 0, Se = [], Ce = 0, zn = null, Be = 1, He = "";
function kn(e, n) {
  $n[Bn++] = Hr, $n[Bn++] = Br, Br = e, Hr = n;
}
function nu(e, n, t) {
  Se[Ce++] = Be, Se[Ce++] = He, Se[Ce++] = zn, zn = e;
  var r = Be;
  e = He;
  var l = 32 - Re(r) - 1;
  r &= ~(1 << l), t += 1;
  var i = 32 - Re(n) + l;
  if (30 < i) {
    var o = l - l % 5;
    i = (r & (1 << o) - 1).toString(32), r >>= o, l -= o, Be = 1 << 32 - Re(n) + l | t << l | r, He = i + e;
  } else Be = 1 << i | t << l | r, He = e;
}
function lo(e) {
  e.return !== null && (kn(e, 1), nu(e, 1, 0));
}
function io(e) {
  for (; e === Br; ) Br = $n[--Bn], $n[Bn] = null, Hr = $n[--Bn], $n[Bn] = null;
  for (; e === zn; ) zn = Se[--Ce], Se[Ce] = null, He = Se[--Ce], Se[Ce] = null, Be = Se[--Ce], Se[Ce] = null;
}
var ye = null, ge = null, A = !1, Le = null;
function tu(e, n) {
  var t = Ee(5, null, null, 0);
  t.elementType = "DELETED", t.stateNode = n, t.return = e, n = e.deletions, n === null ? (e.deletions = [t], e.flags |= 16) : n.push(t);
}
function ma(e, n) {
  switch (e.tag) {
    case 5:
      var t = e.type;
      return n = n.nodeType !== 1 || t.toLowerCase() !== n.nodeName.toLowerCase() ? null : n, n !== null ? (e.stateNode = n, ye = e, ge = an(n.firstChild), !0) : !1;
    case 6:
      return n = e.pendingProps === "" || n.nodeType !== 3 ? null : n, n !== null ? (e.stateNode = n, ye = e, ge = null, !0) : !1;
    case 13:
      return n = n.nodeType !== 8 ? null : n, n !== null ? (t = zn !== null ? { id: Be, overflow: He } : null, e.memoizedState = { dehydrated: n, treeContext: t, retryLane: 1073741824 }, t = Ee(18, null, null, 0), t.stateNode = n, t.return = e, e.child = t, ye = e, ge = null, !0) : !1;
    default:
      return !1;
  }
}
function ki(e) {
  return (e.mode & 1) !== 0 && (e.flags & 128) === 0;
}
function wi(e) {
  if (A) {
    var n = ge;
    if (n) {
      var t = n;
      if (!ma(e, n)) {
        if (ki(e)) throw Error(v(418));
        n = an(t.nextSibling);
        var r = ye;
        n && ma(e, n) ? tu(r, t) : (e.flags = e.flags & -4097 | 2, A = !1, ye = e);
      }
    } else {
      if (ki(e)) throw Error(v(418));
      e.flags = e.flags & -4097 | 2, A = !1, ye = e;
    }
  }
}
function ga(e) {
  for (e = e.return; e !== null && e.tag !== 5 && e.tag !== 3 && e.tag !== 13; ) e = e.return;
  ye = e;
}
function dr(e) {
  if (e !== ye) return !1;
  if (!A) return ga(e), A = !0, !1;
  var n;
  if ((n = e.tag !== 3) && !(n = e.tag !== 5) && (n = e.type, n = n !== "head" && n !== "body" && !mi(e.type, e.memoizedProps)), n && (n = ge)) {
    if (ki(e)) throw ru(), Error(v(418));
    for (; n; ) tu(e, n), n = an(n.nextSibling);
  }
  if (ga(e), e.tag === 13) {
    if (e = e.memoizedState, e = e !== null ? e.dehydrated : null, !e) throw Error(v(317));
    e: {
      for (e = e.nextSibling, n = 0; e; ) {
        if (e.nodeType === 8) {
          var t = e.data;
          if (t === "/$") {
            if (n === 0) {
              ge = an(e.nextSibling);
              break e;
            }
            n--;
          } else t !== "$" && t !== "$!" && t !== "$?" || n++;
        }
        e = e.nextSibling;
      }
      ge = null;
    }
  } else ge = ye ? an(e.stateNode.nextSibling) : null;
  return !0;
}
function ru() {
  for (var e = ge; e; ) e = an(e.nextSibling);
}
function et() {
  ge = ye = null, A = !1;
}
function oo(e) {
  Le === null ? Le = [e] : Le.push(e);
}
var qf = Ge.ReactCurrentBatchConfig;
function mt(e, n, t) {
  if (e = t.ref, e !== null && typeof e != "function" && typeof e != "object") {
    if (t._owner) {
      if (t = t._owner, t) {
        if (t.tag !== 1) throw Error(v(309));
        var r = t.stateNode;
      }
      if (!r) throw Error(v(147, e));
      var l = r, i = "" + e;
      return n !== null && n.ref !== null && typeof n.ref == "function" && n.ref._stringRef === i ? n.ref : (n = function(o) {
        var a = l.refs;
        o === null ? delete a[i] : a[i] = o;
      }, n._stringRef = i, n);
    }
    if (typeof e != "string") throw Error(v(284));
    if (!t._owner) throw Error(v(290, e));
  }
  return e;
}
function pr(e, n) {
  throw e = Object.prototype.toString.call(n), Error(v(31, e === "[object Object]" ? "object with keys {" + Object.keys(n).join(", ") + "}" : e));
}
function ya(e) {
  var n = e._init;
  return n(e._payload);
}
function lu(e) {
  function n(d, c) {
    if (e) {
      var p = d.deletions;
      p === null ? (d.deletions = [c], d.flags |= 16) : p.push(c);
    }
  }
  function t(d, c) {
    if (!e) return null;
    for (; c !== null; ) n(d, c), c = c.sibling;
    return null;
  }
  function r(d, c) {
    for (d = /* @__PURE__ */ new Map(); c !== null; ) c.key !== null ? d.set(c.key, c) : d.set(c.index, c), c = c.sibling;
    return d;
  }
  function l(d, c) {
    return d = fn(d, c), d.index = 0, d.sibling = null, d;
  }
  function i(d, c, p) {
    return d.index = p, e ? (p = d.alternate, p !== null ? (p = p.index, p < c ? (d.flags |= 2, c) : p) : (d.flags |= 2, c)) : (d.flags |= 1048576, c);
  }
  function o(d) {
    return e && d.alternate === null && (d.flags |= 2), d;
  }
  function a(d, c, p, y) {
    return c === null || c.tag !== 6 ? (c = Vl(p, d.mode, y), c.return = d, c) : (c = l(c, p), c.return = d, c);
  }
  function s(d, c, p, y) {
    var E = p.type;
    return E === Mn ? g(d, c, p.props.children, y, p.key) : c !== null && (c.elementType === E || typeof E == "object" && E !== null && E.$$typeof === Je && ya(E) === c.type) ? (y = l(c, p.props), y.ref = mt(d, c, p), y.return = d, y) : (y = Fr(p.type, p.key, p.props, null, d.mode, y), y.ref = mt(d, c, p), y.return = d, y);
  }
  function f(d, c, p, y) {
    return c === null || c.tag !== 4 || c.stateNode.containerInfo !== p.containerInfo || c.stateNode.implementation !== p.implementation ? (c = Wl(p, d.mode, y), c.return = d, c) : (c = l(c, p.children || []), c.return = d, c);
  }
  function g(d, c, p, y, E) {
    return c === null || c.tag !== 7 ? (c = xn(p, d.mode, y, E), c.return = d, c) : (c = l(c, p), c.return = d, c);
  }
  function m(d, c, p) {
    if (typeof c == "string" && c !== "" || typeof c == "number") return c = Vl("" + c, d.mode, p), c.return = d, c;
    if (typeof c == "object" && c !== null) {
      switch (c.$$typeof) {
        case tr:
          return p = Fr(c.type, c.key, c.props, null, d.mode, p), p.ref = mt(d, null, c), p.return = d, p;
        case Dn:
          return c = Wl(c, d.mode, p), c.return = d, c;
        case Je:
          var y = c._init;
          return m(d, y(c._payload), p);
      }
      if (kt(c) || ct(c)) return c = xn(c, d.mode, p, null), c.return = d, c;
      pr(d, c);
    }
    return null;
  }
  function h(d, c, p, y) {
    var E = c !== null ? c.key : null;
    if (typeof p == "string" && p !== "" || typeof p == "number") return E !== null ? null : a(d, c, "" + p, y);
    if (typeof p == "object" && p !== null) {
      switch (p.$$typeof) {
        case tr:
          return p.key === E ? s(d, c, p, y) : null;
        case Dn:
          return p.key === E ? f(d, c, p, y) : null;
        case Je:
          return E = p._init, h(
            d,
            c,
            E(p._payload),
            y
          );
      }
      if (kt(p) || ct(p)) return E !== null ? null : g(d, c, p, y, null);
      pr(d, p);
    }
    return null;
  }
  function k(d, c, p, y, E) {
    if (typeof y == "string" && y !== "" || typeof y == "number") return d = d.get(p) || null, a(c, d, "" + y, E);
    if (typeof y == "object" && y !== null) {
      switch (y.$$typeof) {
        case tr:
          return d = d.get(y.key === null ? p : y.key) || null, s(c, d, y, E);
        case Dn:
          return d = d.get(y.key === null ? p : y.key) || null, f(c, d, y, E);
        case Je:
          var x = y._init;
          return k(d, c, p, x(y._payload), E);
      }
      if (kt(y) || ct(y)) return d = d.get(p) || null, g(c, d, y, E, null);
      pr(c, y);
    }
    return null;
  }
  function w(d, c, p, y) {
    for (var E = null, x = null, P = c, N = c = 0, V = null; P !== null && N < p.length; N++) {
      P.index > N ? (V = P, P = null) : V = P.sibling;
      var R = h(d, P, p[N], y);
      if (R === null) {
        P === null && (P = V);
        break;
      }
      e && P && R.alternate === null && n(d, P), c = i(R, c, N), x === null ? E = R : x.sibling = R, x = R, P = V;
    }
    if (N === p.length) return t(d, P), A && kn(d, N), E;
    if (P === null) {
      for (; N < p.length; N++) P = m(d, p[N], y), P !== null && (c = i(P, c, N), x === null ? E = P : x.sibling = P, x = P);
      return A && kn(d, N), E;
    }
    for (P = r(d, P); N < p.length; N++) V = k(P, d, N, p[N], y), V !== null && (e && V.alternate !== null && P.delete(V.key === null ? N : V.key), c = i(V, c, N), x === null ? E = V : x.sibling = V, x = V);
    return e && P.forEach(function(ze) {
      return n(d, ze);
    }), A && kn(d, N), E;
  }
  function S(d, c, p, y) {
    var E = ct(p);
    if (typeof E != "function") throw Error(v(150));
    if (p = E.call(p), p == null) throw Error(v(151));
    for (var x = E = null, P = c, N = c = 0, V = null, R = p.next(); P !== null && !R.done; N++, R = p.next()) {
      P.index > N ? (V = P, P = null) : V = P.sibling;
      var ze = h(d, P, R.value, y);
      if (ze === null) {
        P === null && (P = V);
        break;
      }
      e && P && ze.alternate === null && n(d, P), c = i(ze, c, N), x === null ? E = ze : x.sibling = ze, x = ze, P = V;
    }
    if (R.done) return t(
      d,
      P
    ), A && kn(d, N), E;
    if (P === null) {
      for (; !R.done; N++, R = p.next()) R = m(d, R.value, y), R !== null && (c = i(R, c, N), x === null ? E = R : x.sibling = R, x = R);
      return A && kn(d, N), E;
    }
    for (P = r(d, P); !R.done; N++, R = p.next()) R = k(P, d, N, R.value, y), R !== null && (e && R.alternate !== null && P.delete(R.key === null ? N : R.key), c = i(R, c, N), x === null ? E = R : x.sibling = R, x = R);
    return e && P.forEach(function(st) {
      return n(d, st);
    }), A && kn(d, N), E;
  }
  function j(d, c, p, y) {
    if (typeof p == "object" && p !== null && p.type === Mn && p.key === null && (p = p.props.children), typeof p == "object" && p !== null) {
      switch (p.$$typeof) {
        case tr:
          e: {
            for (var E = p.key, x = c; x !== null; ) {
              if (x.key === E) {
                if (E = p.type, E === Mn) {
                  if (x.tag === 7) {
                    t(d, x.sibling), c = l(x, p.props.children), c.return = d, d = c;
                    break e;
                  }
                } else if (x.elementType === E || typeof E == "object" && E !== null && E.$$typeof === Je && ya(E) === x.type) {
                  t(d, x.sibling), c = l(x, p.props), c.ref = mt(d, x, p), c.return = d, d = c;
                  break e;
                }
                t(d, x);
                break;
              } else n(d, x);
              x = x.sibling;
            }
            p.type === Mn ? (c = xn(p.props.children, d.mode, y, p.key), c.return = d, d = c) : (y = Fr(p.type, p.key, p.props, null, d.mode, y), y.ref = mt(d, c, p), y.return = d, d = y);
          }
          return o(d);
        case Dn:
          e: {
            for (x = p.key; c !== null; ) {
              if (c.key === x) if (c.tag === 4 && c.stateNode.containerInfo === p.containerInfo && c.stateNode.implementation === p.implementation) {
                t(d, c.sibling), c = l(c, p.children || []), c.return = d, d = c;
                break e;
              } else {
                t(d, c);
                break;
              }
              else n(d, c);
              c = c.sibling;
            }
            c = Wl(p, d.mode, y), c.return = d, d = c;
          }
          return o(d);
        case Je:
          return x = p._init, j(d, c, x(p._payload), y);
      }
      if (kt(p)) return w(d, c, p, y);
      if (ct(p)) return S(d, c, p, y);
      pr(d, p);
    }
    return typeof p == "string" && p !== "" || typeof p == "number" ? (p = "" + p, c !== null && c.tag === 6 ? (t(d, c.sibling), c = l(c, p), c.return = d, d = c) : (t(d, c), c = Vl(p, d.mode, y), c.return = d, d = c), o(d)) : t(d, c);
  }
  return j;
}
var nt = lu(!0), iu = lu(!1), Vr = mn(null), Wr = null, Hn = null, ao = null;
function so() {
  ao = Hn = Wr = null;
}
function uo(e) {
  var n = Vr.current;
  b(Vr), e._currentValue = n;
}
function Si(e, n, t) {
  for (; e !== null; ) {
    var r = e.alternate;
    if ((e.childLanes & n) !== n ? (e.childLanes |= n, r !== null && (r.childLanes |= n)) : r !== null && (r.childLanes & n) !== n && (r.childLanes |= n), e === t) break;
    e = e.return;
  }
}
function Xn(e, n) {
  Wr = e, ao = Hn = null, e = e.dependencies, e !== null && e.firstContext !== null && (e.lanes & n && (fe = !0), e.firstContext = null);
}
function xe(e) {
  var n = e._currentValue;
  if (ao !== e) if (e = { context: e, memoizedValue: n, next: null }, Hn === null) {
    if (Wr === null) throw Error(v(308));
    Hn = e, Wr.dependencies = { lanes: 0, firstContext: e };
  } else Hn = Hn.next = e;
  return n;
}
var Cn = null;
function co(e) {
  Cn === null ? Cn = [e] : Cn.push(e);
}
function ou(e, n, t, r) {
  var l = n.interleaved;
  return l === null ? (t.next = t, co(n)) : (t.next = l.next, l.next = t), n.interleaved = t, Ye(e, r);
}
function Ye(e, n) {
  e.lanes |= n;
  var t = e.alternate;
  for (t !== null && (t.lanes |= n), t = e, e = e.return; e !== null; ) e.childLanes |= n, t = e.alternate, t !== null && (t.childLanes |= n), t = e, e = e.return;
  return t.tag === 3 ? t.stateNode : null;
}
var Ze = !1;
function fo(e) {
  e.updateQueue = { baseState: e.memoizedState, firstBaseUpdate: null, lastBaseUpdate: null, shared: { pending: null, interleaved: null, lanes: 0 }, effects: null };
}
function au(e, n) {
  e = e.updateQueue, n.updateQueue === e && (n.updateQueue = { baseState: e.baseState, firstBaseUpdate: e.firstBaseUpdate, lastBaseUpdate: e.lastBaseUpdate, shared: e.shared, effects: e.effects });
}
function Ve(e, n) {
  return { eventTime: e, lane: n, tag: 0, payload: null, callback: null, next: null };
}
function sn(e, n, t) {
  var r = e.updateQueue;
  if (r === null) return null;
  if (r = r.shared, O & 2) {
    var l = r.pending;
    return l === null ? n.next = n : (n.next = l.next, l.next = n), r.pending = n, Ye(e, t);
  }
  return l = r.interleaved, l === null ? (n.next = n, co(r)) : (n.next = l.next, l.next = n), r.interleaved = n, Ye(e, t);
}
function _r(e, n, t) {
  if (n = n.updateQueue, n !== null && (n = n.shared, (t & 4194240) !== 0)) {
    var r = n.lanes;
    r &= e.pendingLanes, t |= r, n.lanes = t, Xi(e, t);
  }
}
function va(e, n) {
  var t = e.updateQueue, r = e.alternate;
  if (r !== null && (r = r.updateQueue, t === r)) {
    var l = null, i = null;
    if (t = t.firstBaseUpdate, t !== null) {
      do {
        var o = { eventTime: t.eventTime, lane: t.lane, tag: t.tag, payload: t.payload, callback: t.callback, next: null };
        i === null ? l = i = o : i = i.next = o, t = t.next;
      } while (t !== null);
      i === null ? l = i = n : i = i.next = n;
    } else l = i = n;
    t = { baseState: r.baseState, firstBaseUpdate: l, lastBaseUpdate: i, shared: r.shared, effects: r.effects }, e.updateQueue = t;
    return;
  }
  e = t.lastBaseUpdate, e === null ? t.firstBaseUpdate = n : e.next = n, t.lastBaseUpdate = n;
}
function Qr(e, n, t, r) {
  var l = e.updateQueue;
  Ze = !1;
  var i = l.firstBaseUpdate, o = l.lastBaseUpdate, a = l.shared.pending;
  if (a !== null) {
    l.shared.pending = null;
    var s = a, f = s.next;
    s.next = null, o === null ? i = f : o.next = f, o = s;
    var g = e.alternate;
    g !== null && (g = g.updateQueue, a = g.lastBaseUpdate, a !== o && (a === null ? g.firstBaseUpdate = f : a.next = f, g.lastBaseUpdate = s));
  }
  if (i !== null) {
    var m = l.baseState;
    o = 0, g = f = s = null, a = i;
    do {
      var h = a.lane, k = a.eventTime;
      if ((r & h) === h) {
        g !== null && (g = g.next = {
          eventTime: k,
          lane: 0,
          tag: a.tag,
          payload: a.payload,
          callback: a.callback,
          next: null
        });
        e: {
          var w = e, S = a;
          switch (h = n, k = t, S.tag) {
            case 1:
              if (w = S.payload, typeof w == "function") {
                m = w.call(k, m, h);
                break e;
              }
              m = w;
              break e;
            case 3:
              w.flags = w.flags & -65537 | 128;
            case 0:
              if (w = S.payload, h = typeof w == "function" ? w.call(k, m, h) : w, h == null) break e;
              m = B({}, m, h);
              break e;
            case 2:
              Ze = !0;
          }
        }
        a.callback !== null && a.lane !== 0 && (e.flags |= 64, h = l.effects, h === null ? l.effects = [a] : h.push(a));
      } else k = { eventTime: k, lane: h, tag: a.tag, payload: a.payload, callback: a.callback, next: null }, g === null ? (f = g = k, s = m) : g = g.next = k, o |= h;
      if (a = a.next, a === null) {
        if (a = l.shared.pending, a === null) break;
        h = a, a = h.next, h.next = null, l.lastBaseUpdate = h, l.shared.pending = null;
      }
    } while (!0);
    if (g === null && (s = m), l.baseState = s, l.firstBaseUpdate = f, l.lastBaseUpdate = g, n = l.shared.interleaved, n !== null) {
      l = n;
      do
        o |= l.lane, l = l.next;
      while (l !== n);
    } else i === null && (l.shared.lanes = 0);
    Tn |= o, e.lanes = o, e.memoizedState = m;
  }
}
function ka(e, n, t) {
  if (e = n.effects, n.effects = null, e !== null) for (n = 0; n < e.length; n++) {
    var r = e[n], l = r.callback;
    if (l !== null) {
      if (r.callback = null, r = t, typeof l != "function") throw Error(v(191, l));
      l.call(r);
    }
  }
}
var Zt = {}, Ae = mn(Zt), Bt = mn(Zt), Ht = mn(Zt);
function En(e) {
  if (e === Zt) throw Error(v(174));
  return e;
}
function po(e, n) {
  switch (M(Ht, n), M(Bt, e), M(Ae, Zt), e = n.nodeType, e) {
    case 9:
    case 11:
      n = (n = n.documentElement) ? n.namespaceURI : ni(null, "");
      break;
    default:
      e = e === 8 ? n.parentNode : n, n = e.namespaceURI || null, e = e.tagName, n = ni(n, e);
  }
  b(Ae), M(Ae, n);
}
function tt() {
  b(Ae), b(Bt), b(Ht);
}
function su(e) {
  En(Ht.current);
  var n = En(Ae.current), t = ni(n, e.type);
  n !== t && (M(Bt, e), M(Ae, t));
}
function ho(e) {
  Bt.current === e && (b(Ae), b(Bt));
}
var U = mn(0);
function Yr(e) {
  for (var n = e; n !== null; ) {
    if (n.tag === 13) {
      var t = n.memoizedState;
      if (t !== null && (t = t.dehydrated, t === null || t.data === "$?" || t.data === "$!")) return n;
    } else if (n.tag === 19 && n.memoizedProps.revealOrder !== void 0) {
      if (n.flags & 128) return n;
    } else if (n.child !== null) {
      n.child.return = n, n = n.child;
      continue;
    }
    if (n === e) break;
    for (; n.sibling === null; ) {
      if (n.return === null || n.return === e) return null;
      n = n.return;
    }
    n.sibling.return = n.return, n = n.sibling;
  }
  return null;
}
var jl = [];
function mo() {
  for (var e = 0; e < jl.length; e++) jl[e]._workInProgressVersionPrimary = null;
  jl.length = 0;
}
var xr = Ge.ReactCurrentDispatcher, Al = Ge.ReactCurrentBatchConfig, Nn = 0, $ = null, K = null, J = null, Kr = !1, zt = !1, Vt = 0, ed = 0;
function te() {
  throw Error(v(321));
}
function go(e, n) {
  if (n === null) return !1;
  for (var t = 0; t < n.length && t < e.length; t++) if (!De(e[t], n[t])) return !1;
  return !0;
}
function yo(e, n, t, r, l, i) {
  if (Nn = i, $ = n, n.memoizedState = null, n.updateQueue = null, n.lanes = 0, xr.current = e === null || e.memoizedState === null ? ld : id, e = t(r, l), zt) {
    i = 0;
    do {
      if (zt = !1, Vt = 0, 25 <= i) throw Error(v(301));
      i += 1, J = K = null, n.updateQueue = null, xr.current = od, e = t(r, l);
    } while (zt);
  }
  if (xr.current = Gr, n = K !== null && K.next !== null, Nn = 0, J = K = $ = null, Kr = !1, n) throw Error(v(300));
  return e;
}
function vo() {
  var e = Vt !== 0;
  return Vt = 0, e;
}
function Ie() {
  var e = { memoizedState: null, baseState: null, baseQueue: null, queue: null, next: null };
  return J === null ? $.memoizedState = J = e : J = J.next = e, J;
}
function Pe() {
  if (K === null) {
    var e = $.alternate;
    e = e !== null ? e.memoizedState : null;
  } else e = K.next;
  var n = J === null ? $.memoizedState : J.next;
  if (n !== null) J = n, K = e;
  else {
    if (e === null) throw Error(v(310));
    K = e, e = { memoizedState: K.memoizedState, baseState: K.baseState, baseQueue: K.baseQueue, queue: K.queue, next: null }, J === null ? $.memoizedState = J = e : J = J.next = e;
  }
  return J;
}
function Wt(e, n) {
  return typeof n == "function" ? n(e) : n;
}
function Ul(e) {
  var n = Pe(), t = n.queue;
  if (t === null) throw Error(v(311));
  t.lastRenderedReducer = e;
  var r = K, l = r.baseQueue, i = t.pending;
  if (i !== null) {
    if (l !== null) {
      var o = l.next;
      l.next = i.next, i.next = o;
    }
    r.baseQueue = l = i, t.pending = null;
  }
  if (l !== null) {
    i = l.next, r = r.baseState;
    var a = o = null, s = null, f = i;
    do {
      var g = f.lane;
      if ((Nn & g) === g) s !== null && (s = s.next = { lane: 0, action: f.action, hasEagerState: f.hasEagerState, eagerState: f.eagerState, next: null }), r = f.hasEagerState ? f.eagerState : e(r, f.action);
      else {
        var m = {
          lane: g,
          action: f.action,
          hasEagerState: f.hasEagerState,
          eagerState: f.eagerState,
          next: null
        };
        s === null ? (a = s = m, o = r) : s = s.next = m, $.lanes |= g, Tn |= g;
      }
      f = f.next;
    } while (f !== null && f !== i);
    s === null ? o = r : s.next = a, De(r, n.memoizedState) || (fe = !0), n.memoizedState = r, n.baseState = o, n.baseQueue = s, t.lastRenderedState = r;
  }
  if (e = t.interleaved, e !== null) {
    l = e;
    do
      i = l.lane, $.lanes |= i, Tn |= i, l = l.next;
    while (l !== e);
  } else l === null && (t.lanes = 0);
  return [n.memoizedState, t.dispatch];
}
function $l(e) {
  var n = Pe(), t = n.queue;
  if (t === null) throw Error(v(311));
  t.lastRenderedReducer = e;
  var r = t.dispatch, l = t.pending, i = n.memoizedState;
  if (l !== null) {
    t.pending = null;
    var o = l = l.next;
    do
      i = e(i, o.action), o = o.next;
    while (o !== l);
    De(i, n.memoizedState) || (fe = !0), n.memoizedState = i, n.baseQueue === null && (n.baseState = i), t.lastRenderedState = i;
  }
  return [i, r];
}
function uu() {
}
function cu(e, n) {
  var t = $, r = Pe(), l = n(), i = !De(r.memoizedState, l);
  if (i && (r.memoizedState = l, fe = !0), r = r.queue, ko(pu.bind(null, t, r, e), [e]), r.getSnapshot !== n || i || J !== null && J.memoizedState.tag & 1) {
    if (t.flags |= 2048, Qt(9, du.bind(null, t, r, l, n), void 0, null), Z === null) throw Error(v(349));
    Nn & 30 || fu(t, n, l);
  }
  return l;
}
function fu(e, n, t) {
  e.flags |= 16384, e = { getSnapshot: n, value: t }, n = $.updateQueue, n === null ? (n = { lastEffect: null, stores: null }, $.updateQueue = n, n.stores = [e]) : (t = n.stores, t === null ? n.stores = [e] : t.push(e));
}
function du(e, n, t, r) {
  n.value = t, n.getSnapshot = r, hu(n) && mu(e);
}
function pu(e, n, t) {
  return t(function() {
    hu(n) && mu(e);
  });
}
function hu(e) {
  var n = e.getSnapshot;
  e = e.value;
  try {
    var t = n();
    return !De(e, t);
  } catch {
    return !0;
  }
}
function mu(e) {
  var n = Ye(e, 1);
  n !== null && Oe(n, e, 1, -1);
}
function wa(e) {
  var n = Ie();
  return typeof e == "function" && (e = e()), n.memoizedState = n.baseState = e, e = { pending: null, interleaved: null, lanes: 0, dispatch: null, lastRenderedReducer: Wt, lastRenderedState: e }, n.queue = e, e = e.dispatch = rd.bind(null, $, e), [n.memoizedState, e];
}
function Qt(e, n, t, r) {
  return e = { tag: e, create: n, destroy: t, deps: r, next: null }, n = $.updateQueue, n === null ? (n = { lastEffect: null, stores: null }, $.updateQueue = n, n.lastEffect = e.next = e) : (t = n.lastEffect, t === null ? n.lastEffect = e.next = e : (r = t.next, t.next = e, e.next = r, n.lastEffect = e)), e;
}
function gu() {
  return Pe().memoizedState;
}
function Pr(e, n, t, r) {
  var l = Ie();
  $.flags |= e, l.memoizedState = Qt(1 | n, t, void 0, r === void 0 ? null : r);
}
function sl(e, n, t, r) {
  var l = Pe();
  r = r === void 0 ? null : r;
  var i = void 0;
  if (K !== null) {
    var o = K.memoizedState;
    if (i = o.destroy, r !== null && go(r, o.deps)) {
      l.memoizedState = Qt(n, t, i, r);
      return;
    }
  }
  $.flags |= e, l.memoizedState = Qt(1 | n, t, i, r);
}
function Sa(e, n) {
  return Pr(8390656, 8, e, n);
}
function ko(e, n) {
  return sl(2048, 8, e, n);
}
function yu(e, n) {
  return sl(4, 2, e, n);
}
function vu(e, n) {
  return sl(4, 4, e, n);
}
function ku(e, n) {
  if (typeof n == "function") return e = e(), n(e), function() {
    n(null);
  };
  if (n != null) return e = e(), n.current = e, function() {
    n.current = null;
  };
}
function wu(e, n, t) {
  return t = t != null ? t.concat([e]) : null, sl(4, 4, ku.bind(null, n, e), t);
}
function wo() {
}
function Su(e, n) {
  var t = Pe();
  n = n === void 0 ? null : n;
  var r = t.memoizedState;
  return r !== null && n !== null && go(n, r[1]) ? r[0] : (t.memoizedState = [e, n], e);
}
function Cu(e, n) {
  var t = Pe();
  n = n === void 0 ? null : n;
  var r = t.memoizedState;
  return r !== null && n !== null && go(n, r[1]) ? r[0] : (e = e(), t.memoizedState = [e, n], e);
}
function Eu(e, n, t) {
  return Nn & 21 ? (De(t, n) || (t = Ns(), $.lanes |= t, Tn |= t, e.baseState = !0), n) : (e.baseState && (e.baseState = !1, fe = !0), e.memoizedState = t);
}
function nd(e, n) {
  var t = D;
  D = t !== 0 && 4 > t ? t : 4, e(!0);
  var r = Al.transition;
  Al.transition = {};
  try {
    e(!1), n();
  } finally {
    D = t, Al.transition = r;
  }
}
function _u() {
  return Pe().memoizedState;
}
function td(e, n, t) {
  var r = cn(e);
  if (t = { lane: r, action: t, hasEagerState: !1, eagerState: null, next: null }, xu(e)) Pu(n, t);
  else if (t = ou(e, n, t, r), t !== null) {
    var l = ae();
    Oe(t, e, r, l), zu(t, n, r);
  }
}
function rd(e, n, t) {
  var r = cn(e), l = { lane: r, action: t, hasEagerState: !1, eagerState: null, next: null };
  if (xu(e)) Pu(n, l);
  else {
    var i = e.alternate;
    if (e.lanes === 0 && (i === null || i.lanes === 0) && (i = n.lastRenderedReducer, i !== null)) try {
      var o = n.lastRenderedState, a = i(o, t);
      if (l.hasEagerState = !0, l.eagerState = a, De(a, o)) {
        var s = n.interleaved;
        s === null ? (l.next = l, co(n)) : (l.next = s.next, s.next = l), n.interleaved = l;
        return;
      }
    } catch {
    } finally {
    }
    t = ou(e, n, l, r), t !== null && (l = ae(), Oe(t, e, r, l), zu(t, n, r));
  }
}
function xu(e) {
  var n = e.alternate;
  return e === $ || n !== null && n === $;
}
function Pu(e, n) {
  zt = Kr = !0;
  var t = e.pending;
  t === null ? n.next = n : (n.next = t.next, t.next = n), e.pending = n;
}
function zu(e, n, t) {
  if (t & 4194240) {
    var r = n.lanes;
    r &= e.pendingLanes, t |= r, n.lanes = t, Xi(e, t);
  }
}
var Gr = { readContext: xe, useCallback: te, useContext: te, useEffect: te, useImperativeHandle: te, useInsertionEffect: te, useLayoutEffect: te, useMemo: te, useReducer: te, useRef: te, useState: te, useDebugValue: te, useDeferredValue: te, useTransition: te, useMutableSource: te, useSyncExternalStore: te, useId: te, unstable_isNewReconciler: !1 }, ld = { readContext: xe, useCallback: function(e, n) {
  return Ie().memoizedState = [e, n === void 0 ? null : n], e;
}, useContext: xe, useEffect: Sa, useImperativeHandle: function(e, n, t) {
  return t = t != null ? t.concat([e]) : null, Pr(
    4194308,
    4,
    ku.bind(null, n, e),
    t
  );
}, useLayoutEffect: function(e, n) {
  return Pr(4194308, 4, e, n);
}, useInsertionEffect: function(e, n) {
  return Pr(4, 2, e, n);
}, useMemo: function(e, n) {
  var t = Ie();
  return n = n === void 0 ? null : n, e = e(), t.memoizedState = [e, n], e;
}, useReducer: function(e, n, t) {
  var r = Ie();
  return n = t !== void 0 ? t(n) : n, r.memoizedState = r.baseState = n, e = { pending: null, interleaved: null, lanes: 0, dispatch: null, lastRenderedReducer: e, lastRenderedState: n }, r.queue = e, e = e.dispatch = td.bind(null, $, e), [r.memoizedState, e];
}, useRef: function(e) {
  var n = Ie();
  return e = { current: e }, n.memoizedState = e;
}, useState: wa, useDebugValue: wo, useDeferredValue: function(e) {
  return Ie().memoizedState = e;
}, useTransition: function() {
  var e = wa(!1), n = e[0];
  return e = nd.bind(null, e[1]), Ie().memoizedState = e, [n, e];
}, useMutableSource: function() {
}, useSyncExternalStore: function(e, n, t) {
  var r = $, l = Ie();
  if (A) {
    if (t === void 0) throw Error(v(407));
    t = t();
  } else {
    if (t = n(), Z === null) throw Error(v(349));
    Nn & 30 || fu(r, n, t);
  }
  l.memoizedState = t;
  var i = { value: t, getSnapshot: n };
  return l.queue = i, Sa(pu.bind(
    null,
    r,
    i,
    e
  ), [e]), r.flags |= 2048, Qt(9, du.bind(null, r, i, t, n), void 0, null), t;
}, useId: function() {
  var e = Ie(), n = Z.identifierPrefix;
  if (A) {
    var t = He, r = Be;
    t = (r & ~(1 << 32 - Re(r) - 1)).toString(32) + t, n = ":" + n + "R" + t, t = Vt++, 0 < t && (n += "H" + t.toString(32)), n += ":";
  } else t = ed++, n = ":" + n + "r" + t.toString(32) + ":";
  return e.memoizedState = n;
}, unstable_isNewReconciler: !1 }, id = {
  readContext: xe,
  useCallback: Su,
  useContext: xe,
  useEffect: ko,
  useImperativeHandle: wu,
  useInsertionEffect: yu,
  useLayoutEffect: vu,
  useMemo: Cu,
  useReducer: Ul,
  useRef: gu,
  useState: function() {
    return Ul(Wt);
  },
  useDebugValue: wo,
  useDeferredValue: function(e) {
    var n = Pe();
    return Eu(n, K.memoizedState, e);
  },
  useTransition: function() {
    var e = Ul(Wt)[0], n = Pe().memoizedState;
    return [e, n];
  },
  useMutableSource: uu,
  useSyncExternalStore: cu,
  useId: _u,
  unstable_isNewReconciler: !1
}, od = { readContext: xe, useCallback: Su, useContext: xe, useEffect: ko, useImperativeHandle: wu, useInsertionEffect: yu, useLayoutEffect: vu, useMemo: Cu, useReducer: $l, useRef: gu, useState: function() {
  return $l(Wt);
}, useDebugValue: wo, useDeferredValue: function(e) {
  var n = Pe();
  return K === null ? n.memoizedState = e : Eu(n, K.memoizedState, e);
}, useTransition: function() {
  var e = $l(Wt)[0], n = Pe().memoizedState;
  return [e, n];
}, useMutableSource: uu, useSyncExternalStore: cu, useId: _u, unstable_isNewReconciler: !1 };
function Te(e, n) {
  if (e && e.defaultProps) {
    n = B({}, n), e = e.defaultProps;
    for (var t in e) n[t] === void 0 && (n[t] = e[t]);
    return n;
  }
  return n;
}
function Ci(e, n, t, r) {
  n = e.memoizedState, t = t(r, n), t = t == null ? n : B({}, n, t), e.memoizedState = t, e.lanes === 0 && (e.updateQueue.baseState = t);
}
var ul = { isMounted: function(e) {
  return (e = e._reactInternals) ? Rn(e) === e : !1;
}, enqueueSetState: function(e, n, t) {
  e = e._reactInternals;
  var r = ae(), l = cn(e), i = Ve(r, l);
  i.payload = n, t != null && (i.callback = t), n = sn(e, i, l), n !== null && (Oe(n, e, l, r), _r(n, e, l));
}, enqueueReplaceState: function(e, n, t) {
  e = e._reactInternals;
  var r = ae(), l = cn(e), i = Ve(r, l);
  i.tag = 1, i.payload = n, t != null && (i.callback = t), n = sn(e, i, l), n !== null && (Oe(n, e, l, r), _r(n, e, l));
}, enqueueForceUpdate: function(e, n) {
  e = e._reactInternals;
  var t = ae(), r = cn(e), l = Ve(t, r);
  l.tag = 2, n != null && (l.callback = n), n = sn(e, l, r), n !== null && (Oe(n, e, r, t), _r(n, e, r));
} };
function Ca(e, n, t, r, l, i, o) {
  return e = e.stateNode, typeof e.shouldComponentUpdate == "function" ? e.shouldComponentUpdate(r, i, o) : n.prototype && n.prototype.isPureReactComponent ? !jt(t, r) || !jt(l, i) : !0;
}
function Nu(e, n, t) {
  var r = !1, l = pn, i = n.contextType;
  return typeof i == "object" && i !== null ? i = xe(i) : (l = pe(n) ? Pn : ie.current, r = n.contextTypes, i = (r = r != null) ? qn(e, l) : pn), n = new n(t, i), e.memoizedState = n.state !== null && n.state !== void 0 ? n.state : null, n.updater = ul, e.stateNode = n, n._reactInternals = e, r && (e = e.stateNode, e.__reactInternalMemoizedUnmaskedChildContext = l, e.__reactInternalMemoizedMaskedChildContext = i), n;
}
function Ea(e, n, t, r) {
  e = n.state, typeof n.componentWillReceiveProps == "function" && n.componentWillReceiveProps(t, r), typeof n.UNSAFE_componentWillReceiveProps == "function" && n.UNSAFE_componentWillReceiveProps(t, r), n.state !== e && ul.enqueueReplaceState(n, n.state, null);
}
function Ei(e, n, t, r) {
  var l = e.stateNode;
  l.props = t, l.state = e.memoizedState, l.refs = {}, fo(e);
  var i = n.contextType;
  typeof i == "object" && i !== null ? l.context = xe(i) : (i = pe(n) ? Pn : ie.current, l.context = qn(e, i)), l.state = e.memoizedState, i = n.getDerivedStateFromProps, typeof i == "function" && (Ci(e, n, i, t), l.state = e.memoizedState), typeof n.getDerivedStateFromProps == "function" || typeof l.getSnapshotBeforeUpdate == "function" || typeof l.UNSAFE_componentWillMount != "function" && typeof l.componentWillMount != "function" || (n = l.state, typeof l.componentWillMount == "function" && l.componentWillMount(), typeof l.UNSAFE_componentWillMount == "function" && l.UNSAFE_componentWillMount(), n !== l.state && ul.enqueueReplaceState(l, l.state, null), Qr(e, t, l, r), l.state = e.memoizedState), typeof l.componentDidMount == "function" && (e.flags |= 4194308);
}
function rt(e, n) {
  try {
    var t = "", r = n;
    do
      t += Oc(r), r = r.return;
    while (r);
    var l = t;
  } catch (i) {
    l = `
Error generating stack: ` + i.message + `
` + i.stack;
  }
  return { value: e, source: n, stack: l, digest: null };
}
function Bl(e, n, t) {
  return { value: e, source: null, stack: t ?? null, digest: n ?? null };
}
function _i(e, n) {
  try {
    console.error(n.value);
  } catch (t) {
    setTimeout(function() {
      throw t;
    });
  }
}
var ad = typeof WeakMap == "function" ? WeakMap : Map;
function Tu(e, n, t) {
  t = Ve(-1, t), t.tag = 3, t.payload = { element: null };
  var r = n.value;
  return t.callback = function() {
    Jr || (Jr = !0, Di = r), _i(e, n);
  }, t;
}
function Fu(e, n, t) {
  t = Ve(-1, t), t.tag = 3;
  var r = e.type.getDerivedStateFromError;
  if (typeof r == "function") {
    var l = n.value;
    t.payload = function() {
      return r(l);
    }, t.callback = function() {
      _i(e, n);
    };
  }
  var i = e.stateNode;
  return i !== null && typeof i.componentDidCatch == "function" && (t.callback = function() {
    _i(e, n), typeof r != "function" && (un === null ? un = /* @__PURE__ */ new Set([this]) : un.add(this));
    var o = n.stack;
    this.componentDidCatch(n.value, { componentStack: o !== null ? o : "" });
  }), t;
}
function _a(e, n, t) {
  var r = e.pingCache;
  if (r === null) {
    r = e.pingCache = new ad();
    var l = /* @__PURE__ */ new Set();
    r.set(n, l);
  } else l = r.get(n), l === void 0 && (l = /* @__PURE__ */ new Set(), r.set(n, l));
  l.has(t) || (l.add(t), e = Sd.bind(null, e, n, t), n.then(e, e));
}
function xa(e) {
  do {
    var n;
    if ((n = e.tag === 13) && (n = e.memoizedState, n = n !== null ? n.dehydrated !== null : !0), n) return e;
    e = e.return;
  } while (e !== null);
  return null;
}
function Pa(e, n, t, r, l) {
  return e.mode & 1 ? (e.flags |= 65536, e.lanes = l, e) : (e === n ? e.flags |= 65536 : (e.flags |= 128, t.flags |= 131072, t.flags &= -52805, t.tag === 1 && (t.alternate === null ? t.tag = 17 : (n = Ve(-1, 1), n.tag = 2, sn(t, n, 1))), t.lanes |= 1), e);
}
var sd = Ge.ReactCurrentOwner, fe = !1;
function oe(e, n, t, r) {
  n.child = e === null ? iu(n, null, t, r) : nt(n, e.child, t, r);
}
function za(e, n, t, r, l) {
  t = t.render;
  var i = n.ref;
  return Xn(n, l), r = yo(e, n, t, r, i, l), t = vo(), e !== null && !fe ? (n.updateQueue = e.updateQueue, n.flags &= -2053, e.lanes &= ~l, Ke(e, n, l)) : (A && t && lo(n), n.flags |= 1, oe(e, n, r, l), n.child);
}
function Na(e, n, t, r, l) {
  if (e === null) {
    var i = t.type;
    return typeof i == "function" && !No(i) && i.defaultProps === void 0 && t.compare === null && t.defaultProps === void 0 ? (n.tag = 15, n.type = i, Lu(e, n, i, r, l)) : (e = Fr(t.type, null, r, n, n.mode, l), e.ref = n.ref, e.return = n, n.child = e);
  }
  if (i = e.child, !(e.lanes & l)) {
    var o = i.memoizedProps;
    if (t = t.compare, t = t !== null ? t : jt, t(o, r) && e.ref === n.ref) return Ke(e, n, l);
  }
  return n.flags |= 1, e = fn(i, r), e.ref = n.ref, e.return = n, n.child = e;
}
function Lu(e, n, t, r, l) {
  if (e !== null) {
    var i = e.memoizedProps;
    if (jt(i, r) && e.ref === n.ref) if (fe = !1, n.pendingProps = r = i, (e.lanes & l) !== 0) e.flags & 131072 && (fe = !0);
    else return n.lanes = e.lanes, Ke(e, n, l);
  }
  return xi(e, n, t, r, l);
}
function Ru(e, n, t) {
  var r = n.pendingProps, l = r.children, i = e !== null ? e.memoizedState : null;
  if (r.mode === "hidden") if (!(n.mode & 1)) n.memoizedState = { baseLanes: 0, cachePool: null, transitions: null }, M(Wn, me), me |= t;
  else {
    if (!(t & 1073741824)) return e = i !== null ? i.baseLanes | t : t, n.lanes = n.childLanes = 1073741824, n.memoizedState = { baseLanes: e, cachePool: null, transitions: null }, n.updateQueue = null, M(Wn, me), me |= e, null;
    n.memoizedState = { baseLanes: 0, cachePool: null, transitions: null }, r = i !== null ? i.baseLanes : t, M(Wn, me), me |= r;
  }
  else i !== null ? (r = i.baseLanes | t, n.memoizedState = null) : r = t, M(Wn, me), me |= r;
  return oe(e, n, l, t), n.child;
}
function Ou(e, n) {
  var t = n.ref;
  (e === null && t !== null || e !== null && e.ref !== t) && (n.flags |= 512, n.flags |= 2097152);
}
function xi(e, n, t, r, l) {
  var i = pe(t) ? Pn : ie.current;
  return i = qn(n, i), Xn(n, l), t = yo(e, n, t, r, i, l), r = vo(), e !== null && !fe ? (n.updateQueue = e.updateQueue, n.flags &= -2053, e.lanes &= ~l, Ke(e, n, l)) : (A && r && lo(n), n.flags |= 1, oe(e, n, t, l), n.child);
}
function Ta(e, n, t, r, l) {
  if (pe(t)) {
    var i = !0;
    $r(n);
  } else i = !1;
  if (Xn(n, l), n.stateNode === null) zr(e, n), Nu(n, t, r), Ei(n, t, r, l), r = !0;
  else if (e === null) {
    var o = n.stateNode, a = n.memoizedProps;
    o.props = a;
    var s = o.context, f = t.contextType;
    typeof f == "object" && f !== null ? f = xe(f) : (f = pe(t) ? Pn : ie.current, f = qn(n, f));
    var g = t.getDerivedStateFromProps, m = typeof g == "function" || typeof o.getSnapshotBeforeUpdate == "function";
    m || typeof o.UNSAFE_componentWillReceiveProps != "function" && typeof o.componentWillReceiveProps != "function" || (a !== r || s !== f) && Ea(n, o, r, f), Ze = !1;
    var h = n.memoizedState;
    o.state = h, Qr(n, r, o, l), s = n.memoizedState, a !== r || h !== s || de.current || Ze ? (typeof g == "function" && (Ci(n, t, g, r), s = n.memoizedState), (a = Ze || Ca(n, t, a, r, h, s, f)) ? (m || typeof o.UNSAFE_componentWillMount != "function" && typeof o.componentWillMount != "function" || (typeof o.componentWillMount == "function" && o.componentWillMount(), typeof o.UNSAFE_componentWillMount == "function" && o.UNSAFE_componentWillMount()), typeof o.componentDidMount == "function" && (n.flags |= 4194308)) : (typeof o.componentDidMount == "function" && (n.flags |= 4194308), n.memoizedProps = r, n.memoizedState = s), o.props = r, o.state = s, o.context = f, r = a) : (typeof o.componentDidMount == "function" && (n.flags |= 4194308), r = !1);
  } else {
    o = n.stateNode, au(e, n), a = n.memoizedProps, f = n.type === n.elementType ? a : Te(n.type, a), o.props = f, m = n.pendingProps, h = o.context, s = t.contextType, typeof s == "object" && s !== null ? s = xe(s) : (s = pe(t) ? Pn : ie.current, s = qn(n, s));
    var k = t.getDerivedStateFromProps;
    (g = typeof k == "function" || typeof o.getSnapshotBeforeUpdate == "function") || typeof o.UNSAFE_componentWillReceiveProps != "function" && typeof o.componentWillReceiveProps != "function" || (a !== m || h !== s) && Ea(n, o, r, s), Ze = !1, h = n.memoizedState, o.state = h, Qr(n, r, o, l);
    var w = n.memoizedState;
    a !== m || h !== w || de.current || Ze ? (typeof k == "function" && (Ci(n, t, k, r), w = n.memoizedState), (f = Ze || Ca(n, t, f, r, h, w, s) || !1) ? (g || typeof o.UNSAFE_componentWillUpdate != "function" && typeof o.componentWillUpdate != "function" || (typeof o.componentWillUpdate == "function" && o.componentWillUpdate(r, w, s), typeof o.UNSAFE_componentWillUpdate == "function" && o.UNSAFE_componentWillUpdate(r, w, s)), typeof o.componentDidUpdate == "function" && (n.flags |= 4), typeof o.getSnapshotBeforeUpdate == "function" && (n.flags |= 1024)) : (typeof o.componentDidUpdate != "function" || a === e.memoizedProps && h === e.memoizedState || (n.flags |= 4), typeof o.getSnapshotBeforeUpdate != "function" || a === e.memoizedProps && h === e.memoizedState || (n.flags |= 1024), n.memoizedProps = r, n.memoizedState = w), o.props = r, o.state = w, o.context = s, r = f) : (typeof o.componentDidUpdate != "function" || a === e.memoizedProps && h === e.memoizedState || (n.flags |= 4), typeof o.getSnapshotBeforeUpdate != "function" || a === e.memoizedProps && h === e.memoizedState || (n.flags |= 1024), r = !1);
  }
  return Pi(e, n, t, r, i, l);
}
function Pi(e, n, t, r, l, i) {
  Ou(e, n);
  var o = (n.flags & 128) !== 0;
  if (!r && !o) return l && ha(n, t, !1), Ke(e, n, i);
  r = n.stateNode, sd.current = n;
  var a = o && typeof t.getDerivedStateFromError != "function" ? null : r.render();
  return n.flags |= 1, e !== null && o ? (n.child = nt(n, e.child, null, i), n.child = nt(n, null, a, i)) : oe(e, n, a, i), n.memoizedState = r.state, l && ha(n, t, !0), n.child;
}
function Du(e) {
  var n = e.stateNode;
  n.pendingContext ? pa(e, n.pendingContext, n.pendingContext !== n.context) : n.context && pa(e, n.context, !1), po(e, n.containerInfo);
}
function Fa(e, n, t, r, l) {
  return et(), oo(l), n.flags |= 256, oe(e, n, t, r), n.child;
}
var zi = { dehydrated: null, treeContext: null, retryLane: 0 };
function Ni(e) {
  return { baseLanes: e, cachePool: null, transitions: null };
}
function Mu(e, n, t) {
  var r = n.pendingProps, l = U.current, i = !1, o = (n.flags & 128) !== 0, a;
  if ((a = o) || (a = e !== null && e.memoizedState === null ? !1 : (l & 2) !== 0), a ? (i = !0, n.flags &= -129) : (e === null || e.memoizedState !== null) && (l |= 1), M(U, l & 1), e === null)
    return wi(n), e = n.memoizedState, e !== null && (e = e.dehydrated, e !== null) ? (n.mode & 1 ? e.data === "$!" ? n.lanes = 8 : n.lanes = 1073741824 : n.lanes = 1, null) : (o = r.children, e = r.fallback, i ? (r = n.mode, i = n.child, o = { mode: "hidden", children: o }, !(r & 1) && i !== null ? (i.childLanes = 0, i.pendingProps = o) : i = dl(o, r, 0, null), e = xn(e, r, t, null), i.return = n, e.return = n, i.sibling = e, n.child = i, n.child.memoizedState = Ni(t), n.memoizedState = zi, e) : So(n, o));
  if (l = e.memoizedState, l !== null && (a = l.dehydrated, a !== null)) return ud(e, n, o, r, a, l, t);
  if (i) {
    i = r.fallback, o = n.mode, l = e.child, a = l.sibling;
    var s = { mode: "hidden", children: r.children };
    return !(o & 1) && n.child !== l ? (r = n.child, r.childLanes = 0, r.pendingProps = s, n.deletions = null) : (r = fn(l, s), r.subtreeFlags = l.subtreeFlags & 14680064), a !== null ? i = fn(a, i) : (i = xn(i, o, t, null), i.flags |= 2), i.return = n, r.return = n, r.sibling = i, n.child = r, r = i, i = n.child, o = e.child.memoizedState, o = o === null ? Ni(t) : { baseLanes: o.baseLanes | t, cachePool: null, transitions: o.transitions }, i.memoizedState = o, i.childLanes = e.childLanes & ~t, n.memoizedState = zi, r;
  }
  return i = e.child, e = i.sibling, r = fn(i, { mode: "visible", children: r.children }), !(n.mode & 1) && (r.lanes = t), r.return = n, r.sibling = null, e !== null && (t = n.deletions, t === null ? (n.deletions = [e], n.flags |= 16) : t.push(e)), n.child = r, n.memoizedState = null, r;
}
function So(e, n) {
  return n = dl({ mode: "visible", children: n }, e.mode, 0, null), n.return = e, e.child = n;
}
function hr(e, n, t, r) {
  return r !== null && oo(r), nt(n, e.child, null, t), e = So(n, n.pendingProps.children), e.flags |= 2, n.memoizedState = null, e;
}
function ud(e, n, t, r, l, i, o) {
  if (t)
    return n.flags & 256 ? (n.flags &= -257, r = Bl(Error(v(422))), hr(e, n, o, r)) : n.memoizedState !== null ? (n.child = e.child, n.flags |= 128, null) : (i = r.fallback, l = n.mode, r = dl({ mode: "visible", children: r.children }, l, 0, null), i = xn(i, l, o, null), i.flags |= 2, r.return = n, i.return = n, r.sibling = i, n.child = r, n.mode & 1 && nt(n, e.child, null, o), n.child.memoizedState = Ni(o), n.memoizedState = zi, i);
  if (!(n.mode & 1)) return hr(e, n, o, null);
  if (l.data === "$!") {
    if (r = l.nextSibling && l.nextSibling.dataset, r) var a = r.dgst;
    return r = a, i = Error(v(419)), r = Bl(i, r, void 0), hr(e, n, o, r);
  }
  if (a = (o & e.childLanes) !== 0, fe || a) {
    if (r = Z, r !== null) {
      switch (o & -o) {
        case 4:
          l = 2;
          break;
        case 16:
          l = 8;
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
          l = 32;
          break;
        case 536870912:
          l = 268435456;
          break;
        default:
          l = 0;
      }
      l = l & (r.suspendedLanes | o) ? 0 : l, l !== 0 && l !== i.retryLane && (i.retryLane = l, Ye(e, l), Oe(r, e, l, -1));
    }
    return zo(), r = Bl(Error(v(421))), hr(e, n, o, r);
  }
  return l.data === "$?" ? (n.flags |= 128, n.child = e.child, n = Cd.bind(null, e), l._reactRetry = n, null) : (e = i.treeContext, ge = an(l.nextSibling), ye = n, A = !0, Le = null, e !== null && (Se[Ce++] = Be, Se[Ce++] = He, Se[Ce++] = zn, Be = e.id, He = e.overflow, zn = n), n = So(n, r.children), n.flags |= 4096, n);
}
function La(e, n, t) {
  e.lanes |= n;
  var r = e.alternate;
  r !== null && (r.lanes |= n), Si(e.return, n, t);
}
function Hl(e, n, t, r, l) {
  var i = e.memoizedState;
  i === null ? e.memoizedState = { isBackwards: n, rendering: null, renderingStartTime: 0, last: r, tail: t, tailMode: l } : (i.isBackwards = n, i.rendering = null, i.renderingStartTime = 0, i.last = r, i.tail = t, i.tailMode = l);
}
function Iu(e, n, t) {
  var r = n.pendingProps, l = r.revealOrder, i = r.tail;
  if (oe(e, n, r.children, t), r = U.current, r & 2) r = r & 1 | 2, n.flags |= 128;
  else {
    if (e !== null && e.flags & 128) e: for (e = n.child; e !== null; ) {
      if (e.tag === 13) e.memoizedState !== null && La(e, t, n);
      else if (e.tag === 19) La(e, t, n);
      else if (e.child !== null) {
        e.child.return = e, e = e.child;
        continue;
      }
      if (e === n) break e;
      for (; e.sibling === null; ) {
        if (e.return === null || e.return === n) break e;
        e = e.return;
      }
      e.sibling.return = e.return, e = e.sibling;
    }
    r &= 1;
  }
  if (M(U, r), !(n.mode & 1)) n.memoizedState = null;
  else switch (l) {
    case "forwards":
      for (t = n.child, l = null; t !== null; ) e = t.alternate, e !== null && Yr(e) === null && (l = t), t = t.sibling;
      t = l, t === null ? (l = n.child, n.child = null) : (l = t.sibling, t.sibling = null), Hl(n, !1, l, t, i);
      break;
    case "backwards":
      for (t = null, l = n.child, n.child = null; l !== null; ) {
        if (e = l.alternate, e !== null && Yr(e) === null) {
          n.child = l;
          break;
        }
        e = l.sibling, l.sibling = t, t = l, l = e;
      }
      Hl(n, !0, t, null, i);
      break;
    case "together":
      Hl(n, !1, null, null, void 0);
      break;
    default:
      n.memoizedState = null;
  }
  return n.child;
}
function zr(e, n) {
  !(n.mode & 1) && e !== null && (e.alternate = null, n.alternate = null, n.flags |= 2);
}
function Ke(e, n, t) {
  if (e !== null && (n.dependencies = e.dependencies), Tn |= n.lanes, !(t & n.childLanes)) return null;
  if (e !== null && n.child !== e.child) throw Error(v(153));
  if (n.child !== null) {
    for (e = n.child, t = fn(e, e.pendingProps), n.child = t, t.return = n; e.sibling !== null; ) e = e.sibling, t = t.sibling = fn(e, e.pendingProps), t.return = n;
    t.sibling = null;
  }
  return n.child;
}
function cd(e, n, t) {
  switch (n.tag) {
    case 3:
      Du(n), et();
      break;
    case 5:
      su(n);
      break;
    case 1:
      pe(n.type) && $r(n);
      break;
    case 4:
      po(n, n.stateNode.containerInfo);
      break;
    case 10:
      var r = n.type._context, l = n.memoizedProps.value;
      M(Vr, r._currentValue), r._currentValue = l;
      break;
    case 13:
      if (r = n.memoizedState, r !== null)
        return r.dehydrated !== null ? (M(U, U.current & 1), n.flags |= 128, null) : t & n.child.childLanes ? Mu(e, n, t) : (M(U, U.current & 1), e = Ke(e, n, t), e !== null ? e.sibling : null);
      M(U, U.current & 1);
      break;
    case 19:
      if (r = (t & n.childLanes) !== 0, e.flags & 128) {
        if (r) return Iu(e, n, t);
        n.flags |= 128;
      }
      if (l = n.memoizedState, l !== null && (l.rendering = null, l.tail = null, l.lastEffect = null), M(U, U.current), r) break;
      return null;
    case 22:
    case 23:
      return n.lanes = 0, Ru(e, n, t);
  }
  return Ke(e, n, t);
}
var bu, Ti, ju, Au;
bu = function(e, n) {
  for (var t = n.child; t !== null; ) {
    if (t.tag === 5 || t.tag === 6) e.appendChild(t.stateNode);
    else if (t.tag !== 4 && t.child !== null) {
      t.child.return = t, t = t.child;
      continue;
    }
    if (t === n) break;
    for (; t.sibling === null; ) {
      if (t.return === null || t.return === n) return;
      t = t.return;
    }
    t.sibling.return = t.return, t = t.sibling;
  }
};
Ti = function() {
};
ju = function(e, n, t, r) {
  var l = e.memoizedProps;
  if (l !== r) {
    e = n.stateNode, En(Ae.current);
    var i = null;
    switch (t) {
      case "input":
        l = Jl(e, l), r = Jl(e, r), i = [];
        break;
      case "select":
        l = B({}, l, { value: void 0 }), r = B({}, r, { value: void 0 }), i = [];
        break;
      case "textarea":
        l = ei(e, l), r = ei(e, r), i = [];
        break;
      default:
        typeof l.onClick != "function" && typeof r.onClick == "function" && (e.onclick = Ar);
    }
    ti(t, r);
    var o;
    t = null;
    for (f in l) if (!r.hasOwnProperty(f) && l.hasOwnProperty(f) && l[f] != null) if (f === "style") {
      var a = l[f];
      for (o in a) a.hasOwnProperty(o) && (t || (t = {}), t[o] = "");
    } else f !== "dangerouslySetInnerHTML" && f !== "children" && f !== "suppressContentEditableWarning" && f !== "suppressHydrationWarning" && f !== "autoFocus" && (Lt.hasOwnProperty(f) ? i || (i = []) : (i = i || []).push(f, null));
    for (f in r) {
      var s = r[f];
      if (a = l != null ? l[f] : void 0, r.hasOwnProperty(f) && s !== a && (s != null || a != null)) if (f === "style") if (a) {
        for (o in a) !a.hasOwnProperty(o) || s && s.hasOwnProperty(o) || (t || (t = {}), t[o] = "");
        for (o in s) s.hasOwnProperty(o) && a[o] !== s[o] && (t || (t = {}), t[o] = s[o]);
      } else t || (i || (i = []), i.push(
        f,
        t
      )), t = s;
      else f === "dangerouslySetInnerHTML" ? (s = s ? s.__html : void 0, a = a ? a.__html : void 0, s != null && a !== s && (i = i || []).push(f, s)) : f === "children" ? typeof s != "string" && typeof s != "number" || (i = i || []).push(f, "" + s) : f !== "suppressContentEditableWarning" && f !== "suppressHydrationWarning" && (Lt.hasOwnProperty(f) ? (s != null && f === "onScroll" && I("scroll", e), i || a === s || (i = [])) : (i = i || []).push(f, s));
    }
    t && (i = i || []).push("style", t);
    var f = i;
    (n.updateQueue = f) && (n.flags |= 4);
  }
};
Au = function(e, n, t, r) {
  t !== r && (n.flags |= 4);
};
function gt(e, n) {
  if (!A) switch (e.tailMode) {
    case "hidden":
      n = e.tail;
      for (var t = null; n !== null; ) n.alternate !== null && (t = n), n = n.sibling;
      t === null ? e.tail = null : t.sibling = null;
      break;
    case "collapsed":
      t = e.tail;
      for (var r = null; t !== null; ) t.alternate !== null && (r = t), t = t.sibling;
      r === null ? n || e.tail === null ? e.tail = null : e.tail.sibling = null : r.sibling = null;
  }
}
function re(e) {
  var n = e.alternate !== null && e.alternate.child === e.child, t = 0, r = 0;
  if (n) for (var l = e.child; l !== null; ) t |= l.lanes | l.childLanes, r |= l.subtreeFlags & 14680064, r |= l.flags & 14680064, l.return = e, l = l.sibling;
  else for (l = e.child; l !== null; ) t |= l.lanes | l.childLanes, r |= l.subtreeFlags, r |= l.flags, l.return = e, l = l.sibling;
  return e.subtreeFlags |= r, e.childLanes = t, n;
}
function fd(e, n, t) {
  var r = n.pendingProps;
  switch (io(n), n.tag) {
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
      return re(n), null;
    case 1:
      return pe(n.type) && Ur(), re(n), null;
    case 3:
      return r = n.stateNode, tt(), b(de), b(ie), mo(), r.pendingContext && (r.context = r.pendingContext, r.pendingContext = null), (e === null || e.child === null) && (dr(n) ? n.flags |= 4 : e === null || e.memoizedState.isDehydrated && !(n.flags & 256) || (n.flags |= 1024, Le !== null && (bi(Le), Le = null))), Ti(e, n), re(n), null;
    case 5:
      ho(n);
      var l = En(Ht.current);
      if (t = n.type, e !== null && n.stateNode != null) ju(e, n, t, r, l), e.ref !== n.ref && (n.flags |= 512, n.flags |= 2097152);
      else {
        if (!r) {
          if (n.stateNode === null) throw Error(v(166));
          return re(n), null;
        }
        if (e = En(Ae.current), dr(n)) {
          r = n.stateNode, t = n.type;
          var i = n.memoizedProps;
          switch (r[be] = n, r[$t] = i, e = (n.mode & 1) !== 0, t) {
            case "dialog":
              I("cancel", r), I("close", r);
              break;
            case "iframe":
            case "object":
            case "embed":
              I("load", r);
              break;
            case "video":
            case "audio":
              for (l = 0; l < St.length; l++) I(St[l], r);
              break;
            case "source":
              I("error", r);
              break;
            case "img":
            case "image":
            case "link":
              I(
                "error",
                r
              ), I("load", r);
              break;
            case "details":
              I("toggle", r);
              break;
            case "input":
              Uo(r, i), I("invalid", r);
              break;
            case "select":
              r._wrapperState = { wasMultiple: !!i.multiple }, I("invalid", r);
              break;
            case "textarea":
              Bo(r, i), I("invalid", r);
          }
          ti(t, i), l = null;
          for (var o in i) if (i.hasOwnProperty(o)) {
            var a = i[o];
            o === "children" ? typeof a == "string" ? r.textContent !== a && (i.suppressHydrationWarning !== !0 && fr(r.textContent, a, e), l = ["children", a]) : typeof a == "number" && r.textContent !== "" + a && (i.suppressHydrationWarning !== !0 && fr(
              r.textContent,
              a,
              e
            ), l = ["children", "" + a]) : Lt.hasOwnProperty(o) && a != null && o === "onScroll" && I("scroll", r);
          }
          switch (t) {
            case "input":
              rr(r), $o(r, i, !0);
              break;
            case "textarea":
              rr(r), Ho(r);
              break;
            case "select":
            case "option":
              break;
            default:
              typeof i.onClick == "function" && (r.onclick = Ar);
          }
          r = l, n.updateQueue = r, r !== null && (n.flags |= 4);
        } else {
          o = l.nodeType === 9 ? l : l.ownerDocument, e === "http://www.w3.org/1999/xhtml" && (e = ps(t)), e === "http://www.w3.org/1999/xhtml" ? t === "script" ? (e = o.createElement("div"), e.innerHTML = "<script><\/script>", e = e.removeChild(e.firstChild)) : typeof r.is == "string" ? e = o.createElement(t, { is: r.is }) : (e = o.createElement(t), t === "select" && (o = e, r.multiple ? o.multiple = !0 : r.size && (o.size = r.size))) : e = o.createElementNS(e, t), e[be] = n, e[$t] = r, bu(e, n, !1, !1), n.stateNode = e;
          e: {
            switch (o = ri(t, r), t) {
              case "dialog":
                I("cancel", e), I("close", e), l = r;
                break;
              case "iframe":
              case "object":
              case "embed":
                I("load", e), l = r;
                break;
              case "video":
              case "audio":
                for (l = 0; l < St.length; l++) I(St[l], e);
                l = r;
                break;
              case "source":
                I("error", e), l = r;
                break;
              case "img":
              case "image":
              case "link":
                I(
                  "error",
                  e
                ), I("load", e), l = r;
                break;
              case "details":
                I("toggle", e), l = r;
                break;
              case "input":
                Uo(e, r), l = Jl(e, r), I("invalid", e);
                break;
              case "option":
                l = r;
                break;
              case "select":
                e._wrapperState = { wasMultiple: !!r.multiple }, l = B({}, r, { value: void 0 }), I("invalid", e);
                break;
              case "textarea":
                Bo(e, r), l = ei(e, r), I("invalid", e);
                break;
              default:
                l = r;
            }
            ti(t, l), a = l;
            for (i in a) if (a.hasOwnProperty(i)) {
              var s = a[i];
              i === "style" ? gs(e, s) : i === "dangerouslySetInnerHTML" ? (s = s ? s.__html : void 0, s != null && hs(e, s)) : i === "children" ? typeof s == "string" ? (t !== "textarea" || s !== "") && Rt(e, s) : typeof s == "number" && Rt(e, "" + s) : i !== "suppressContentEditableWarning" && i !== "suppressHydrationWarning" && i !== "autoFocus" && (Lt.hasOwnProperty(i) ? s != null && i === "onScroll" && I("scroll", e) : s != null && Vi(e, i, s, o));
            }
            switch (t) {
              case "input":
                rr(e), $o(e, r, !1);
                break;
              case "textarea":
                rr(e), Ho(e);
                break;
              case "option":
                r.value != null && e.setAttribute("value", "" + dn(r.value));
                break;
              case "select":
                e.multiple = !!r.multiple, i = r.value, i != null ? Qn(e, !!r.multiple, i, !1) : r.defaultValue != null && Qn(
                  e,
                  !!r.multiple,
                  r.defaultValue,
                  !0
                );
                break;
              default:
                typeof l.onClick == "function" && (e.onclick = Ar);
            }
            switch (t) {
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
          r && (n.flags |= 4);
        }
        n.ref !== null && (n.flags |= 512, n.flags |= 2097152);
      }
      return re(n), null;
    case 6:
      if (e && n.stateNode != null) Au(e, n, e.memoizedProps, r);
      else {
        if (typeof r != "string" && n.stateNode === null) throw Error(v(166));
        if (t = En(Ht.current), En(Ae.current), dr(n)) {
          if (r = n.stateNode, t = n.memoizedProps, r[be] = n, (i = r.nodeValue !== t) && (e = ye, e !== null)) switch (e.tag) {
            case 3:
              fr(r.nodeValue, t, (e.mode & 1) !== 0);
              break;
            case 5:
              e.memoizedProps.suppressHydrationWarning !== !0 && fr(r.nodeValue, t, (e.mode & 1) !== 0);
          }
          i && (n.flags |= 4);
        } else r = (t.nodeType === 9 ? t : t.ownerDocument).createTextNode(r), r[be] = n, n.stateNode = r;
      }
      return re(n), null;
    case 13:
      if (b(U), r = n.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
        if (A && ge !== null && n.mode & 1 && !(n.flags & 128)) ru(), et(), n.flags |= 98560, i = !1;
        else if (i = dr(n), r !== null && r.dehydrated !== null) {
          if (e === null) {
            if (!i) throw Error(v(318));
            if (i = n.memoizedState, i = i !== null ? i.dehydrated : null, !i) throw Error(v(317));
            i[be] = n;
          } else et(), !(n.flags & 128) && (n.memoizedState = null), n.flags |= 4;
          re(n), i = !1;
        } else Le !== null && (bi(Le), Le = null), i = !0;
        if (!i) return n.flags & 65536 ? n : null;
      }
      return n.flags & 128 ? (n.lanes = t, n) : (r = r !== null, r !== (e !== null && e.memoizedState !== null) && r && (n.child.flags |= 8192, n.mode & 1 && (e === null || U.current & 1 ? G === 0 && (G = 3) : zo())), n.updateQueue !== null && (n.flags |= 4), re(n), null);
    case 4:
      return tt(), Ti(e, n), e === null && At(n.stateNode.containerInfo), re(n), null;
    case 10:
      return uo(n.type._context), re(n), null;
    case 17:
      return pe(n.type) && Ur(), re(n), null;
    case 19:
      if (b(U), i = n.memoizedState, i === null) return re(n), null;
      if (r = (n.flags & 128) !== 0, o = i.rendering, o === null) if (r) gt(i, !1);
      else {
        if (G !== 0 || e !== null && e.flags & 128) for (e = n.child; e !== null; ) {
          if (o = Yr(e), o !== null) {
            for (n.flags |= 128, gt(i, !1), r = o.updateQueue, r !== null && (n.updateQueue = r, n.flags |= 4), n.subtreeFlags = 0, r = t, t = n.child; t !== null; ) i = t, e = r, i.flags &= 14680066, o = i.alternate, o === null ? (i.childLanes = 0, i.lanes = e, i.child = null, i.subtreeFlags = 0, i.memoizedProps = null, i.memoizedState = null, i.updateQueue = null, i.dependencies = null, i.stateNode = null) : (i.childLanes = o.childLanes, i.lanes = o.lanes, i.child = o.child, i.subtreeFlags = 0, i.deletions = null, i.memoizedProps = o.memoizedProps, i.memoizedState = o.memoizedState, i.updateQueue = o.updateQueue, i.type = o.type, e = o.dependencies, i.dependencies = e === null ? null : { lanes: e.lanes, firstContext: e.firstContext }), t = t.sibling;
            return M(U, U.current & 1 | 2), n.child;
          }
          e = e.sibling;
        }
        i.tail !== null && Q() > lt && (n.flags |= 128, r = !0, gt(i, !1), n.lanes = 4194304);
      }
      else {
        if (!r) if (e = Yr(o), e !== null) {
          if (n.flags |= 128, r = !0, t = e.updateQueue, t !== null && (n.updateQueue = t, n.flags |= 4), gt(i, !0), i.tail === null && i.tailMode === "hidden" && !o.alternate && !A) return re(n), null;
        } else 2 * Q() - i.renderingStartTime > lt && t !== 1073741824 && (n.flags |= 128, r = !0, gt(i, !1), n.lanes = 4194304);
        i.isBackwards ? (o.sibling = n.child, n.child = o) : (t = i.last, t !== null ? t.sibling = o : n.child = o, i.last = o);
      }
      return i.tail !== null ? (n = i.tail, i.rendering = n, i.tail = n.sibling, i.renderingStartTime = Q(), n.sibling = null, t = U.current, M(U, r ? t & 1 | 2 : t & 1), n) : (re(n), null);
    case 22:
    case 23:
      return Po(), r = n.memoizedState !== null, e !== null && e.memoizedState !== null !== r && (n.flags |= 8192), r && n.mode & 1 ? me & 1073741824 && (re(n), n.subtreeFlags & 6 && (n.flags |= 8192)) : re(n), null;
    case 24:
      return null;
    case 25:
      return null;
  }
  throw Error(v(156, n.tag));
}
function dd(e, n) {
  switch (io(n), n.tag) {
    case 1:
      return pe(n.type) && Ur(), e = n.flags, e & 65536 ? (n.flags = e & -65537 | 128, n) : null;
    case 3:
      return tt(), b(de), b(ie), mo(), e = n.flags, e & 65536 && !(e & 128) ? (n.flags = e & -65537 | 128, n) : null;
    case 5:
      return ho(n), null;
    case 13:
      if (b(U), e = n.memoizedState, e !== null && e.dehydrated !== null) {
        if (n.alternate === null) throw Error(v(340));
        et();
      }
      return e = n.flags, e & 65536 ? (n.flags = e & -65537 | 128, n) : null;
    case 19:
      return b(U), null;
    case 4:
      return tt(), null;
    case 10:
      return uo(n.type._context), null;
    case 22:
    case 23:
      return Po(), null;
    case 24:
      return null;
    default:
      return null;
  }
}
var mr = !1, le = !1, pd = typeof WeakSet == "function" ? WeakSet : Set, C = null;
function Vn(e, n) {
  var t = e.ref;
  if (t !== null) if (typeof t == "function") try {
    t(null);
  } catch (r) {
    H(e, n, r);
  }
  else t.current = null;
}
function Fi(e, n, t) {
  try {
    t();
  } catch (r) {
    H(e, n, r);
  }
}
var Ra = !1;
function hd(e, n) {
  if (pi = Ir, e = Vs(), ro(e)) {
    if ("selectionStart" in e) var t = { start: e.selectionStart, end: e.selectionEnd };
    else e: {
      t = (t = e.ownerDocument) && t.defaultView || window;
      var r = t.getSelection && t.getSelection();
      if (r && r.rangeCount !== 0) {
        t = r.anchorNode;
        var l = r.anchorOffset, i = r.focusNode;
        r = r.focusOffset;
        try {
          t.nodeType, i.nodeType;
        } catch {
          t = null;
          break e;
        }
        var o = 0, a = -1, s = -1, f = 0, g = 0, m = e, h = null;
        n: for (; ; ) {
          for (var k; m !== t || l !== 0 && m.nodeType !== 3 || (a = o + l), m !== i || r !== 0 && m.nodeType !== 3 || (s = o + r), m.nodeType === 3 && (o += m.nodeValue.length), (k = m.firstChild) !== null; )
            h = m, m = k;
          for (; ; ) {
            if (m === e) break n;
            if (h === t && ++f === l && (a = o), h === i && ++g === r && (s = o), (k = m.nextSibling) !== null) break;
            m = h, h = m.parentNode;
          }
          m = k;
        }
        t = a === -1 || s === -1 ? null : { start: a, end: s };
      } else t = null;
    }
    t = t || { start: 0, end: 0 };
  } else t = null;
  for (hi = { focusedElem: e, selectionRange: t }, Ir = !1, C = n; C !== null; ) if (n = C, e = n.child, (n.subtreeFlags & 1028) !== 0 && e !== null) e.return = n, C = e;
  else for (; C !== null; ) {
    n = C;
    try {
      var w = n.alternate;
      if (n.flags & 1024) switch (n.tag) {
        case 0:
        case 11:
        case 15:
          break;
        case 1:
          if (w !== null) {
            var S = w.memoizedProps, j = w.memoizedState, d = n.stateNode, c = d.getSnapshotBeforeUpdate(n.elementType === n.type ? S : Te(n.type, S), j);
            d.__reactInternalSnapshotBeforeUpdate = c;
          }
          break;
        case 3:
          var p = n.stateNode.containerInfo;
          p.nodeType === 1 ? p.textContent = "" : p.nodeType === 9 && p.documentElement && p.removeChild(p.documentElement);
          break;
        case 5:
        case 6:
        case 4:
        case 17:
          break;
        default:
          throw Error(v(163));
      }
    } catch (y) {
      H(n, n.return, y);
    }
    if (e = n.sibling, e !== null) {
      e.return = n.return, C = e;
      break;
    }
    C = n.return;
  }
  return w = Ra, Ra = !1, w;
}
function Nt(e, n, t) {
  var r = n.updateQueue;
  if (r = r !== null ? r.lastEffect : null, r !== null) {
    var l = r = r.next;
    do {
      if ((l.tag & e) === e) {
        var i = l.destroy;
        l.destroy = void 0, i !== void 0 && Fi(n, t, i);
      }
      l = l.next;
    } while (l !== r);
  }
}
function cl(e, n) {
  if (n = n.updateQueue, n = n !== null ? n.lastEffect : null, n !== null) {
    var t = n = n.next;
    do {
      if ((t.tag & e) === e) {
        var r = t.create;
        t.destroy = r();
      }
      t = t.next;
    } while (t !== n);
  }
}
function Li(e) {
  var n = e.ref;
  if (n !== null) {
    var t = e.stateNode;
    switch (e.tag) {
      case 5:
        e = t;
        break;
      default:
        e = t;
    }
    typeof n == "function" ? n(e) : n.current = e;
  }
}
function Uu(e) {
  var n = e.alternate;
  n !== null && (e.alternate = null, Uu(n)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (n = e.stateNode, n !== null && (delete n[be], delete n[$t], delete n[yi], delete n[Xf], delete n[Jf])), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
}
function $u(e) {
  return e.tag === 5 || e.tag === 3 || e.tag === 4;
}
function Oa(e) {
  e: for (; ; ) {
    for (; e.sibling === null; ) {
      if (e.return === null || $u(e.return)) return null;
      e = e.return;
    }
    for (e.sibling.return = e.return, e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18; ) {
      if (e.flags & 2 || e.child === null || e.tag === 4) continue e;
      e.child.return = e, e = e.child;
    }
    if (!(e.flags & 2)) return e.stateNode;
  }
}
function Ri(e, n, t) {
  var r = e.tag;
  if (r === 5 || r === 6) e = e.stateNode, n ? t.nodeType === 8 ? t.parentNode.insertBefore(e, n) : t.insertBefore(e, n) : (t.nodeType === 8 ? (n = t.parentNode, n.insertBefore(e, t)) : (n = t, n.appendChild(e)), t = t._reactRootContainer, t != null || n.onclick !== null || (n.onclick = Ar));
  else if (r !== 4 && (e = e.child, e !== null)) for (Ri(e, n, t), e = e.sibling; e !== null; ) Ri(e, n, t), e = e.sibling;
}
function Oi(e, n, t) {
  var r = e.tag;
  if (r === 5 || r === 6) e = e.stateNode, n ? t.insertBefore(e, n) : t.appendChild(e);
  else if (r !== 4 && (e = e.child, e !== null)) for (Oi(e, n, t), e = e.sibling; e !== null; ) Oi(e, n, t), e = e.sibling;
}
var q = null, Fe = !1;
function Xe(e, n, t) {
  for (t = t.child; t !== null; ) Bu(e, n, t), t = t.sibling;
}
function Bu(e, n, t) {
  if (je && typeof je.onCommitFiberUnmount == "function") try {
    je.onCommitFiberUnmount(tl, t);
  } catch {
  }
  switch (t.tag) {
    case 5:
      le || Vn(t, n);
    case 6:
      var r = q, l = Fe;
      q = null, Xe(e, n, t), q = r, Fe = l, q !== null && (Fe ? (e = q, t = t.stateNode, e.nodeType === 8 ? e.parentNode.removeChild(t) : e.removeChild(t)) : q.removeChild(t.stateNode));
      break;
    case 18:
      q !== null && (Fe ? (e = q, t = t.stateNode, e.nodeType === 8 ? Il(e.parentNode, t) : e.nodeType === 1 && Il(e, t), It(e)) : Il(q, t.stateNode));
      break;
    case 4:
      r = q, l = Fe, q = t.stateNode.containerInfo, Fe = !0, Xe(e, n, t), q = r, Fe = l;
      break;
    case 0:
    case 11:
    case 14:
    case 15:
      if (!le && (r = t.updateQueue, r !== null && (r = r.lastEffect, r !== null))) {
        l = r = r.next;
        do {
          var i = l, o = i.destroy;
          i = i.tag, o !== void 0 && (i & 2 || i & 4) && Fi(t, n, o), l = l.next;
        } while (l !== r);
      }
      Xe(e, n, t);
      break;
    case 1:
      if (!le && (Vn(t, n), r = t.stateNode, typeof r.componentWillUnmount == "function")) try {
        r.props = t.memoizedProps, r.state = t.memoizedState, r.componentWillUnmount();
      } catch (a) {
        H(t, n, a);
      }
      Xe(e, n, t);
      break;
    case 21:
      Xe(e, n, t);
      break;
    case 22:
      t.mode & 1 ? (le = (r = le) || t.memoizedState !== null, Xe(e, n, t), le = r) : Xe(e, n, t);
      break;
    default:
      Xe(e, n, t);
  }
}
function Da(e) {
  var n = e.updateQueue;
  if (n !== null) {
    e.updateQueue = null;
    var t = e.stateNode;
    t === null && (t = e.stateNode = new pd()), n.forEach(function(r) {
      var l = Ed.bind(null, e, r);
      t.has(r) || (t.add(r), r.then(l, l));
    });
  }
}
function Ne(e, n) {
  var t = n.deletions;
  if (t !== null) for (var r = 0; r < t.length; r++) {
    var l = t[r];
    try {
      var i = e, o = n, a = o;
      e: for (; a !== null; ) {
        switch (a.tag) {
          case 5:
            q = a.stateNode, Fe = !1;
            break e;
          case 3:
            q = a.stateNode.containerInfo, Fe = !0;
            break e;
          case 4:
            q = a.stateNode.containerInfo, Fe = !0;
            break e;
        }
        a = a.return;
      }
      if (q === null) throw Error(v(160));
      Bu(i, o, l), q = null, Fe = !1;
      var s = l.alternate;
      s !== null && (s.return = null), l.return = null;
    } catch (f) {
      H(l, n, f);
    }
  }
  if (n.subtreeFlags & 12854) for (n = n.child; n !== null; ) Hu(n, e), n = n.sibling;
}
function Hu(e, n) {
  var t = e.alternate, r = e.flags;
  switch (e.tag) {
    case 0:
    case 11:
    case 14:
    case 15:
      if (Ne(n, e), Me(e), r & 4) {
        try {
          Nt(3, e, e.return), cl(3, e);
        } catch (S) {
          H(e, e.return, S);
        }
        try {
          Nt(5, e, e.return);
        } catch (S) {
          H(e, e.return, S);
        }
      }
      break;
    case 1:
      Ne(n, e), Me(e), r & 512 && t !== null && Vn(t, t.return);
      break;
    case 5:
      if (Ne(n, e), Me(e), r & 512 && t !== null && Vn(t, t.return), e.flags & 32) {
        var l = e.stateNode;
        try {
          Rt(l, "");
        } catch (S) {
          H(e, e.return, S);
        }
      }
      if (r & 4 && (l = e.stateNode, l != null)) {
        var i = e.memoizedProps, o = t !== null ? t.memoizedProps : i, a = e.type, s = e.updateQueue;
        if (e.updateQueue = null, s !== null) try {
          a === "input" && i.type === "radio" && i.name != null && fs(l, i), ri(a, o);
          var f = ri(a, i);
          for (o = 0; o < s.length; o += 2) {
            var g = s[o], m = s[o + 1];
            g === "style" ? gs(l, m) : g === "dangerouslySetInnerHTML" ? hs(l, m) : g === "children" ? Rt(l, m) : Vi(l, g, m, f);
          }
          switch (a) {
            case "input":
              Zl(l, i);
              break;
            case "textarea":
              ds(l, i);
              break;
            case "select":
              var h = l._wrapperState.wasMultiple;
              l._wrapperState.wasMultiple = !!i.multiple;
              var k = i.value;
              k != null ? Qn(l, !!i.multiple, k, !1) : h !== !!i.multiple && (i.defaultValue != null ? Qn(
                l,
                !!i.multiple,
                i.defaultValue,
                !0
              ) : Qn(l, !!i.multiple, i.multiple ? [] : "", !1));
          }
          l[$t] = i;
        } catch (S) {
          H(e, e.return, S);
        }
      }
      break;
    case 6:
      if (Ne(n, e), Me(e), r & 4) {
        if (e.stateNode === null) throw Error(v(162));
        l = e.stateNode, i = e.memoizedProps;
        try {
          l.nodeValue = i;
        } catch (S) {
          H(e, e.return, S);
        }
      }
      break;
    case 3:
      if (Ne(n, e), Me(e), r & 4 && t !== null && t.memoizedState.isDehydrated) try {
        It(n.containerInfo);
      } catch (S) {
        H(e, e.return, S);
      }
      break;
    case 4:
      Ne(n, e), Me(e);
      break;
    case 13:
      Ne(n, e), Me(e), l = e.child, l.flags & 8192 && (i = l.memoizedState !== null, l.stateNode.isHidden = i, !i || l.alternate !== null && l.alternate.memoizedState !== null || (_o = Q())), r & 4 && Da(e);
      break;
    case 22:
      if (g = t !== null && t.memoizedState !== null, e.mode & 1 ? (le = (f = le) || g, Ne(n, e), le = f) : Ne(n, e), Me(e), r & 8192) {
        if (f = e.memoizedState !== null, (e.stateNode.isHidden = f) && !g && e.mode & 1) for (C = e, g = e.child; g !== null; ) {
          for (m = C = g; C !== null; ) {
            switch (h = C, k = h.child, h.tag) {
              case 0:
              case 11:
              case 14:
              case 15:
                Nt(4, h, h.return);
                break;
              case 1:
                Vn(h, h.return);
                var w = h.stateNode;
                if (typeof w.componentWillUnmount == "function") {
                  r = h, t = h.return;
                  try {
                    n = r, w.props = n.memoizedProps, w.state = n.memoizedState, w.componentWillUnmount();
                  } catch (S) {
                    H(r, t, S);
                  }
                }
                break;
              case 5:
                Vn(h, h.return);
                break;
              case 22:
                if (h.memoizedState !== null) {
                  Ia(m);
                  continue;
                }
            }
            k !== null ? (k.return = h, C = k) : Ia(m);
          }
          g = g.sibling;
        }
        e: for (g = null, m = e; ; ) {
          if (m.tag === 5) {
            if (g === null) {
              g = m;
              try {
                l = m.stateNode, f ? (i = l.style, typeof i.setProperty == "function" ? i.setProperty("display", "none", "important") : i.display = "none") : (a = m.stateNode, s = m.memoizedProps.style, o = s != null && s.hasOwnProperty("display") ? s.display : null, a.style.display = ms("display", o));
              } catch (S) {
                H(e, e.return, S);
              }
            }
          } else if (m.tag === 6) {
            if (g === null) try {
              m.stateNode.nodeValue = f ? "" : m.memoizedProps;
            } catch (S) {
              H(e, e.return, S);
            }
          } else if ((m.tag !== 22 && m.tag !== 23 || m.memoizedState === null || m === e) && m.child !== null) {
            m.child.return = m, m = m.child;
            continue;
          }
          if (m === e) break e;
          for (; m.sibling === null; ) {
            if (m.return === null || m.return === e) break e;
            g === m && (g = null), m = m.return;
          }
          g === m && (g = null), m.sibling.return = m.return, m = m.sibling;
        }
      }
      break;
    case 19:
      Ne(n, e), Me(e), r & 4 && Da(e);
      break;
    case 21:
      break;
    default:
      Ne(
        n,
        e
      ), Me(e);
  }
}
function Me(e) {
  var n = e.flags;
  if (n & 2) {
    try {
      e: {
        for (var t = e.return; t !== null; ) {
          if ($u(t)) {
            var r = t;
            break e;
          }
          t = t.return;
        }
        throw Error(v(160));
      }
      switch (r.tag) {
        case 5:
          var l = r.stateNode;
          r.flags & 32 && (Rt(l, ""), r.flags &= -33);
          var i = Oa(e);
          Oi(e, i, l);
          break;
        case 3:
        case 4:
          var o = r.stateNode.containerInfo, a = Oa(e);
          Ri(e, a, o);
          break;
        default:
          throw Error(v(161));
      }
    } catch (s) {
      H(e, e.return, s);
    }
    e.flags &= -3;
  }
  n & 4096 && (e.flags &= -4097);
}
function md(e, n, t) {
  C = e, Vu(e);
}
function Vu(e, n, t) {
  for (var r = (e.mode & 1) !== 0; C !== null; ) {
    var l = C, i = l.child;
    if (l.tag === 22 && r) {
      var o = l.memoizedState !== null || mr;
      if (!o) {
        var a = l.alternate, s = a !== null && a.memoizedState !== null || le;
        a = mr;
        var f = le;
        if (mr = o, (le = s) && !f) for (C = l; C !== null; ) o = C, s = o.child, o.tag === 22 && o.memoizedState !== null ? ba(l) : s !== null ? (s.return = o, C = s) : ba(l);
        for (; i !== null; ) C = i, Vu(i), i = i.sibling;
        C = l, mr = a, le = f;
      }
      Ma(e);
    } else l.subtreeFlags & 8772 && i !== null ? (i.return = l, C = i) : Ma(e);
  }
}
function Ma(e) {
  for (; C !== null; ) {
    var n = C;
    if (n.flags & 8772) {
      var t = n.alternate;
      try {
        if (n.flags & 8772) switch (n.tag) {
          case 0:
          case 11:
          case 15:
            le || cl(5, n);
            break;
          case 1:
            var r = n.stateNode;
            if (n.flags & 4 && !le) if (t === null) r.componentDidMount();
            else {
              var l = n.elementType === n.type ? t.memoizedProps : Te(n.type, t.memoizedProps);
              r.componentDidUpdate(l, t.memoizedState, r.__reactInternalSnapshotBeforeUpdate);
            }
            var i = n.updateQueue;
            i !== null && ka(n, i, r);
            break;
          case 3:
            var o = n.updateQueue;
            if (o !== null) {
              if (t = null, n.child !== null) switch (n.child.tag) {
                case 5:
                  t = n.child.stateNode;
                  break;
                case 1:
                  t = n.child.stateNode;
              }
              ka(n, o, t);
            }
            break;
          case 5:
            var a = n.stateNode;
            if (t === null && n.flags & 4) {
              t = a;
              var s = n.memoizedProps;
              switch (n.type) {
                case "button":
                case "input":
                case "select":
                case "textarea":
                  s.autoFocus && t.focus();
                  break;
                case "img":
                  s.src && (t.src = s.src);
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
            if (n.memoizedState === null) {
              var f = n.alternate;
              if (f !== null) {
                var g = f.memoizedState;
                if (g !== null) {
                  var m = g.dehydrated;
                  m !== null && It(m);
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
            throw Error(v(163));
        }
        le || n.flags & 512 && Li(n);
      } catch (h) {
        H(n, n.return, h);
      }
    }
    if (n === e) {
      C = null;
      break;
    }
    if (t = n.sibling, t !== null) {
      t.return = n.return, C = t;
      break;
    }
    C = n.return;
  }
}
function Ia(e) {
  for (; C !== null; ) {
    var n = C;
    if (n === e) {
      C = null;
      break;
    }
    var t = n.sibling;
    if (t !== null) {
      t.return = n.return, C = t;
      break;
    }
    C = n.return;
  }
}
function ba(e) {
  for (; C !== null; ) {
    var n = C;
    try {
      switch (n.tag) {
        case 0:
        case 11:
        case 15:
          var t = n.return;
          try {
            cl(4, n);
          } catch (s) {
            H(n, t, s);
          }
          break;
        case 1:
          var r = n.stateNode;
          if (typeof r.componentDidMount == "function") {
            var l = n.return;
            try {
              r.componentDidMount();
            } catch (s) {
              H(n, l, s);
            }
          }
          var i = n.return;
          try {
            Li(n);
          } catch (s) {
            H(n, i, s);
          }
          break;
        case 5:
          var o = n.return;
          try {
            Li(n);
          } catch (s) {
            H(n, o, s);
          }
      }
    } catch (s) {
      H(n, n.return, s);
    }
    if (n === e) {
      C = null;
      break;
    }
    var a = n.sibling;
    if (a !== null) {
      a.return = n.return, C = a;
      break;
    }
    C = n.return;
  }
}
var gd = Math.ceil, Xr = Ge.ReactCurrentDispatcher, Co = Ge.ReactCurrentOwner, _e = Ge.ReactCurrentBatchConfig, O = 0, Z = null, Y = null, ee = 0, me = 0, Wn = mn(0), G = 0, Yt = null, Tn = 0, fl = 0, Eo = 0, Tt = null, ce = null, _o = 0, lt = 1 / 0, Ue = null, Jr = !1, Di = null, un = null, gr = !1, tn = null, Zr = 0, Ft = 0, Mi = null, Nr = -1, Tr = 0;
function ae() {
  return O & 6 ? Q() : Nr !== -1 ? Nr : Nr = Q();
}
function cn(e) {
  return e.mode & 1 ? O & 2 && ee !== 0 ? ee & -ee : qf.transition !== null ? (Tr === 0 && (Tr = Ns()), Tr) : (e = D, e !== 0 || (e = window.event, e = e === void 0 ? 16 : Ms(e.type)), e) : 1;
}
function Oe(e, n, t, r) {
  if (50 < Ft) throw Ft = 0, Mi = null, Error(v(185));
  Gt(e, t, r), (!(O & 2) || e !== Z) && (e === Z && (!(O & 2) && (fl |= t), G === 4 && en(e, ee)), he(e, r), t === 1 && O === 0 && !(n.mode & 1) && (lt = Q() + 500, al && gn()));
}
function he(e, n) {
  var t = e.callbackNode;
  Zc(e, n);
  var r = Mr(e, e === Z ? ee : 0);
  if (r === 0) t !== null && Qo(t), e.callbackNode = null, e.callbackPriority = 0;
  else if (n = r & -r, e.callbackPriority !== n) {
    if (t != null && Qo(t), n === 1) e.tag === 0 ? Zf(ja.bind(null, e)) : eu(ja.bind(null, e)), Kf(function() {
      !(O & 6) && gn();
    }), t = null;
    else {
      switch (Ts(r)) {
        case 1:
          t = Gi;
          break;
        case 4:
          t = Ps;
          break;
        case 16:
          t = Dr;
          break;
        case 536870912:
          t = zs;
          break;
        default:
          t = Dr;
      }
      t = Zu(t, Wu.bind(null, e));
    }
    e.callbackPriority = n, e.callbackNode = t;
  }
}
function Wu(e, n) {
  if (Nr = -1, Tr = 0, O & 6) throw Error(v(327));
  var t = e.callbackNode;
  if (Jn() && e.callbackNode !== t) return null;
  var r = Mr(e, e === Z ? ee : 0);
  if (r === 0) return null;
  if (r & 30 || r & e.expiredLanes || n) n = qr(e, r);
  else {
    n = r;
    var l = O;
    O |= 2;
    var i = Yu();
    (Z !== e || ee !== n) && (Ue = null, lt = Q() + 500, _n(e, n));
    do
      try {
        kd();
        break;
      } catch (a) {
        Qu(e, a);
      }
    while (!0);
    so(), Xr.current = i, O = l, Y !== null ? n = 0 : (Z = null, ee = 0, n = G);
  }
  if (n !== 0) {
    if (n === 2 && (l = si(e), l !== 0 && (r = l, n = Ii(e, l))), n === 1) throw t = Yt, _n(e, 0), en(e, r), he(e, Q()), t;
    if (n === 6) en(e, r);
    else {
      if (l = e.current.alternate, !(r & 30) && !yd(l) && (n = qr(e, r), n === 2 && (i = si(e), i !== 0 && (r = i, n = Ii(e, i))), n === 1)) throw t = Yt, _n(e, 0), en(e, r), he(e, Q()), t;
      switch (e.finishedWork = l, e.finishedLanes = r, n) {
        case 0:
        case 1:
          throw Error(v(345));
        case 2:
          wn(e, ce, Ue);
          break;
        case 3:
          if (en(e, r), (r & 130023424) === r && (n = _o + 500 - Q(), 10 < n)) {
            if (Mr(e, 0) !== 0) break;
            if (l = e.suspendedLanes, (l & r) !== r) {
              ae(), e.pingedLanes |= e.suspendedLanes & l;
              break;
            }
            e.timeoutHandle = gi(wn.bind(null, e, ce, Ue), n);
            break;
          }
          wn(e, ce, Ue);
          break;
        case 4:
          if (en(e, r), (r & 4194240) === r) break;
          for (n = e.eventTimes, l = -1; 0 < r; ) {
            var o = 31 - Re(r);
            i = 1 << o, o = n[o], o > l && (l = o), r &= ~i;
          }
          if (r = l, r = Q() - r, r = (120 > r ? 120 : 480 > r ? 480 : 1080 > r ? 1080 : 1920 > r ? 1920 : 3e3 > r ? 3e3 : 4320 > r ? 4320 : 1960 * gd(r / 1960)) - r, 10 < r) {
            e.timeoutHandle = gi(wn.bind(null, e, ce, Ue), r);
            break;
          }
          wn(e, ce, Ue);
          break;
        case 5:
          wn(e, ce, Ue);
          break;
        default:
          throw Error(v(329));
      }
    }
  }
  return he(e, Q()), e.callbackNode === t ? Wu.bind(null, e) : null;
}
function Ii(e, n) {
  var t = Tt;
  return e.current.memoizedState.isDehydrated && (_n(e, n).flags |= 256), e = qr(e, n), e !== 2 && (n = ce, ce = t, n !== null && bi(n)), e;
}
function bi(e) {
  ce === null ? ce = e : ce.push.apply(ce, e);
}
function yd(e) {
  for (var n = e; ; ) {
    if (n.flags & 16384) {
      var t = n.updateQueue;
      if (t !== null && (t = t.stores, t !== null)) for (var r = 0; r < t.length; r++) {
        var l = t[r], i = l.getSnapshot;
        l = l.value;
        try {
          if (!De(i(), l)) return !1;
        } catch {
          return !1;
        }
      }
    }
    if (t = n.child, n.subtreeFlags & 16384 && t !== null) t.return = n, n = t;
    else {
      if (n === e) break;
      for (; n.sibling === null; ) {
        if (n.return === null || n.return === e) return !0;
        n = n.return;
      }
      n.sibling.return = n.return, n = n.sibling;
    }
  }
  return !0;
}
function en(e, n) {
  for (n &= ~Eo, n &= ~fl, e.suspendedLanes |= n, e.pingedLanes &= ~n, e = e.expirationTimes; 0 < n; ) {
    var t = 31 - Re(n), r = 1 << t;
    e[t] = -1, n &= ~r;
  }
}
function ja(e) {
  if (O & 6) throw Error(v(327));
  Jn();
  var n = Mr(e, 0);
  if (!(n & 1)) return he(e, Q()), null;
  var t = qr(e, n);
  if (e.tag !== 0 && t === 2) {
    var r = si(e);
    r !== 0 && (n = r, t = Ii(e, r));
  }
  if (t === 1) throw t = Yt, _n(e, 0), en(e, n), he(e, Q()), t;
  if (t === 6) throw Error(v(345));
  return e.finishedWork = e.current.alternate, e.finishedLanes = n, wn(e, ce, Ue), he(e, Q()), null;
}
function xo(e, n) {
  var t = O;
  O |= 1;
  try {
    return e(n);
  } finally {
    O = t, O === 0 && (lt = Q() + 500, al && gn());
  }
}
function Fn(e) {
  tn !== null && tn.tag === 0 && !(O & 6) && Jn();
  var n = O;
  O |= 1;
  var t = _e.transition, r = D;
  try {
    if (_e.transition = null, D = 1, e) return e();
  } finally {
    D = r, _e.transition = t, O = n, !(O & 6) && gn();
  }
}
function Po() {
  me = Wn.current, b(Wn);
}
function _n(e, n) {
  e.finishedWork = null, e.finishedLanes = 0;
  var t = e.timeoutHandle;
  if (t !== -1 && (e.timeoutHandle = -1, Yf(t)), Y !== null) for (t = Y.return; t !== null; ) {
    var r = t;
    switch (io(r), r.tag) {
      case 1:
        r = r.type.childContextTypes, r != null && Ur();
        break;
      case 3:
        tt(), b(de), b(ie), mo();
        break;
      case 5:
        ho(r);
        break;
      case 4:
        tt();
        break;
      case 13:
        b(U);
        break;
      case 19:
        b(U);
        break;
      case 10:
        uo(r.type._context);
        break;
      case 22:
      case 23:
        Po();
    }
    t = t.return;
  }
  if (Z = e, Y = e = fn(e.current, null), ee = me = n, G = 0, Yt = null, Eo = fl = Tn = 0, ce = Tt = null, Cn !== null) {
    for (n = 0; n < Cn.length; n++) if (t = Cn[n], r = t.interleaved, r !== null) {
      t.interleaved = null;
      var l = r.next, i = t.pending;
      if (i !== null) {
        var o = i.next;
        i.next = l, r.next = o;
      }
      t.pending = r;
    }
    Cn = null;
  }
  return e;
}
function Qu(e, n) {
  do {
    var t = Y;
    try {
      if (so(), xr.current = Gr, Kr) {
        for (var r = $.memoizedState; r !== null; ) {
          var l = r.queue;
          l !== null && (l.pending = null), r = r.next;
        }
        Kr = !1;
      }
      if (Nn = 0, J = K = $ = null, zt = !1, Vt = 0, Co.current = null, t === null || t.return === null) {
        G = 1, Yt = n, Y = null;
        break;
      }
      e: {
        var i = e, o = t.return, a = t, s = n;
        if (n = ee, a.flags |= 32768, s !== null && typeof s == "object" && typeof s.then == "function") {
          var f = s, g = a, m = g.tag;
          if (!(g.mode & 1) && (m === 0 || m === 11 || m === 15)) {
            var h = g.alternate;
            h ? (g.updateQueue = h.updateQueue, g.memoizedState = h.memoizedState, g.lanes = h.lanes) : (g.updateQueue = null, g.memoizedState = null);
          }
          var k = xa(o);
          if (k !== null) {
            k.flags &= -257, Pa(k, o, a, i, n), k.mode & 1 && _a(i, f, n), n = k, s = f;
            var w = n.updateQueue;
            if (w === null) {
              var S = /* @__PURE__ */ new Set();
              S.add(s), n.updateQueue = S;
            } else w.add(s);
            break e;
          } else {
            if (!(n & 1)) {
              _a(i, f, n), zo();
              break e;
            }
            s = Error(v(426));
          }
        } else if (A && a.mode & 1) {
          var j = xa(o);
          if (j !== null) {
            !(j.flags & 65536) && (j.flags |= 256), Pa(j, o, a, i, n), oo(rt(s, a));
            break e;
          }
        }
        i = s = rt(s, a), G !== 4 && (G = 2), Tt === null ? Tt = [i] : Tt.push(i), i = o;
        do {
          switch (i.tag) {
            case 3:
              i.flags |= 65536, n &= -n, i.lanes |= n;
              var d = Tu(i, s, n);
              va(i, d);
              break e;
            case 1:
              a = s;
              var c = i.type, p = i.stateNode;
              if (!(i.flags & 128) && (typeof c.getDerivedStateFromError == "function" || p !== null && typeof p.componentDidCatch == "function" && (un === null || !un.has(p)))) {
                i.flags |= 65536, n &= -n, i.lanes |= n;
                var y = Fu(i, a, n);
                va(i, y);
                break e;
              }
          }
          i = i.return;
        } while (i !== null);
      }
      Gu(t);
    } catch (E) {
      n = E, Y === t && t !== null && (Y = t = t.return);
      continue;
    }
    break;
  } while (!0);
}
function Yu() {
  var e = Xr.current;
  return Xr.current = Gr, e === null ? Gr : e;
}
function zo() {
  (G === 0 || G === 3 || G === 2) && (G = 4), Z === null || !(Tn & 268435455) && !(fl & 268435455) || en(Z, ee);
}
function qr(e, n) {
  var t = O;
  O |= 2;
  var r = Yu();
  (Z !== e || ee !== n) && (Ue = null, _n(e, n));
  do
    try {
      vd();
      break;
    } catch (l) {
      Qu(e, l);
    }
  while (!0);
  if (so(), O = t, Xr.current = r, Y !== null) throw Error(v(261));
  return Z = null, ee = 0, G;
}
function vd() {
  for (; Y !== null; ) Ku(Y);
}
function kd() {
  for (; Y !== null && !Hc(); ) Ku(Y);
}
function Ku(e) {
  var n = Ju(e.alternate, e, me);
  e.memoizedProps = e.pendingProps, n === null ? Gu(e) : Y = n, Co.current = null;
}
function Gu(e) {
  var n = e;
  do {
    var t = n.alternate;
    if (e = n.return, n.flags & 32768) {
      if (t = dd(t, n), t !== null) {
        t.flags &= 32767, Y = t;
        return;
      }
      if (e !== null) e.flags |= 32768, e.subtreeFlags = 0, e.deletions = null;
      else {
        G = 6, Y = null;
        return;
      }
    } else if (t = fd(t, n, me), t !== null) {
      Y = t;
      return;
    }
    if (n = n.sibling, n !== null) {
      Y = n;
      return;
    }
    Y = n = e;
  } while (n !== null);
  G === 0 && (G = 5);
}
function wn(e, n, t) {
  var r = D, l = _e.transition;
  try {
    _e.transition = null, D = 1, wd(e, n, t, r);
  } finally {
    _e.transition = l, D = r;
  }
  return null;
}
function wd(e, n, t, r) {
  do
    Jn();
  while (tn !== null);
  if (O & 6) throw Error(v(327));
  t = e.finishedWork;
  var l = e.finishedLanes;
  if (t === null) return null;
  if (e.finishedWork = null, e.finishedLanes = 0, t === e.current) throw Error(v(177));
  e.callbackNode = null, e.callbackPriority = 0;
  var i = t.lanes | t.childLanes;
  if (qc(e, i), e === Z && (Y = Z = null, ee = 0), !(t.subtreeFlags & 2064) && !(t.flags & 2064) || gr || (gr = !0, Zu(Dr, function() {
    return Jn(), null;
  })), i = (t.flags & 15990) !== 0, t.subtreeFlags & 15990 || i) {
    i = _e.transition, _e.transition = null;
    var o = D;
    D = 1;
    var a = O;
    O |= 4, Co.current = null, hd(e, t), Hu(t, e), Uf(hi), Ir = !!pi, hi = pi = null, e.current = t, md(t), Vc(), O = a, D = o, _e.transition = i;
  } else e.current = t;
  if (gr && (gr = !1, tn = e, Zr = l), i = e.pendingLanes, i === 0 && (un = null), Yc(t.stateNode), he(e, Q()), n !== null) for (r = e.onRecoverableError, t = 0; t < n.length; t++) l = n[t], r(l.value, { componentStack: l.stack, digest: l.digest });
  if (Jr) throw Jr = !1, e = Di, Di = null, e;
  return Zr & 1 && e.tag !== 0 && Jn(), i = e.pendingLanes, i & 1 ? e === Mi ? Ft++ : (Ft = 0, Mi = e) : Ft = 0, gn(), null;
}
function Jn() {
  if (tn !== null) {
    var e = Ts(Zr), n = _e.transition, t = D;
    try {
      if (_e.transition = null, D = 16 > e ? 16 : e, tn === null) var r = !1;
      else {
        if (e = tn, tn = null, Zr = 0, O & 6) throw Error(v(331));
        var l = O;
        for (O |= 4, C = e.current; C !== null; ) {
          var i = C, o = i.child;
          if (C.flags & 16) {
            var a = i.deletions;
            if (a !== null) {
              for (var s = 0; s < a.length; s++) {
                var f = a[s];
                for (C = f; C !== null; ) {
                  var g = C;
                  switch (g.tag) {
                    case 0:
                    case 11:
                    case 15:
                      Nt(8, g, i);
                  }
                  var m = g.child;
                  if (m !== null) m.return = g, C = m;
                  else for (; C !== null; ) {
                    g = C;
                    var h = g.sibling, k = g.return;
                    if (Uu(g), g === f) {
                      C = null;
                      break;
                    }
                    if (h !== null) {
                      h.return = k, C = h;
                      break;
                    }
                    C = k;
                  }
                }
              }
              var w = i.alternate;
              if (w !== null) {
                var S = w.child;
                if (S !== null) {
                  w.child = null;
                  do {
                    var j = S.sibling;
                    S.sibling = null, S = j;
                  } while (S !== null);
                }
              }
              C = i;
            }
          }
          if (i.subtreeFlags & 2064 && o !== null) o.return = i, C = o;
          else e: for (; C !== null; ) {
            if (i = C, i.flags & 2048) switch (i.tag) {
              case 0:
              case 11:
              case 15:
                Nt(9, i, i.return);
            }
            var d = i.sibling;
            if (d !== null) {
              d.return = i.return, C = d;
              break e;
            }
            C = i.return;
          }
        }
        var c = e.current;
        for (C = c; C !== null; ) {
          o = C;
          var p = o.child;
          if (o.subtreeFlags & 2064 && p !== null) p.return = o, C = p;
          else e: for (o = c; C !== null; ) {
            if (a = C, a.flags & 2048) try {
              switch (a.tag) {
                case 0:
                case 11:
                case 15:
                  cl(9, a);
              }
            } catch (E) {
              H(a, a.return, E);
            }
            if (a === o) {
              C = null;
              break e;
            }
            var y = a.sibling;
            if (y !== null) {
              y.return = a.return, C = y;
              break e;
            }
            C = a.return;
          }
        }
        if (O = l, gn(), je && typeof je.onPostCommitFiberRoot == "function") try {
          je.onPostCommitFiberRoot(tl, e);
        } catch {
        }
        r = !0;
      }
      return r;
    } finally {
      D = t, _e.transition = n;
    }
  }
  return !1;
}
function Aa(e, n, t) {
  n = rt(t, n), n = Tu(e, n, 1), e = sn(e, n, 1), n = ae(), e !== null && (Gt(e, 1, n), he(e, n));
}
function H(e, n, t) {
  if (e.tag === 3) Aa(e, e, t);
  else for (; n !== null; ) {
    if (n.tag === 3) {
      Aa(n, e, t);
      break;
    } else if (n.tag === 1) {
      var r = n.stateNode;
      if (typeof n.type.getDerivedStateFromError == "function" || typeof r.componentDidCatch == "function" && (un === null || !un.has(r))) {
        e = rt(t, e), e = Fu(n, e, 1), n = sn(n, e, 1), e = ae(), n !== null && (Gt(n, 1, e), he(n, e));
        break;
      }
    }
    n = n.return;
  }
}
function Sd(e, n, t) {
  var r = e.pingCache;
  r !== null && r.delete(n), n = ae(), e.pingedLanes |= e.suspendedLanes & t, Z === e && (ee & t) === t && (G === 4 || G === 3 && (ee & 130023424) === ee && 500 > Q() - _o ? _n(e, 0) : Eo |= t), he(e, n);
}
function Xu(e, n) {
  n === 0 && (e.mode & 1 ? (n = or, or <<= 1, !(or & 130023424) && (or = 4194304)) : n = 1);
  var t = ae();
  e = Ye(e, n), e !== null && (Gt(e, n, t), he(e, t));
}
function Cd(e) {
  var n = e.memoizedState, t = 0;
  n !== null && (t = n.retryLane), Xu(e, t);
}
function Ed(e, n) {
  var t = 0;
  switch (e.tag) {
    case 13:
      var r = e.stateNode, l = e.memoizedState;
      l !== null && (t = l.retryLane);
      break;
    case 19:
      r = e.stateNode;
      break;
    default:
      throw Error(v(314));
  }
  r !== null && r.delete(n), Xu(e, t);
}
var Ju;
Ju = function(e, n, t) {
  if (e !== null) if (e.memoizedProps !== n.pendingProps || de.current) fe = !0;
  else {
    if (!(e.lanes & t) && !(n.flags & 128)) return fe = !1, cd(e, n, t);
    fe = !!(e.flags & 131072);
  }
  else fe = !1, A && n.flags & 1048576 && nu(n, Hr, n.index);
  switch (n.lanes = 0, n.tag) {
    case 2:
      var r = n.type;
      zr(e, n), e = n.pendingProps;
      var l = qn(n, ie.current);
      Xn(n, t), l = yo(null, n, r, e, l, t);
      var i = vo();
      return n.flags |= 1, typeof l == "object" && l !== null && typeof l.render == "function" && l.$$typeof === void 0 ? (n.tag = 1, n.memoizedState = null, n.updateQueue = null, pe(r) ? (i = !0, $r(n)) : i = !1, n.memoizedState = l.state !== null && l.state !== void 0 ? l.state : null, fo(n), l.updater = ul, n.stateNode = l, l._reactInternals = n, Ei(n, r, e, t), n = Pi(null, n, r, !0, i, t)) : (n.tag = 0, A && i && lo(n), oe(null, n, l, t), n = n.child), n;
    case 16:
      r = n.elementType;
      e: {
        switch (zr(e, n), e = n.pendingProps, l = r._init, r = l(r._payload), n.type = r, l = n.tag = xd(r), e = Te(r, e), l) {
          case 0:
            n = xi(null, n, r, e, t);
            break e;
          case 1:
            n = Ta(null, n, r, e, t);
            break e;
          case 11:
            n = za(null, n, r, e, t);
            break e;
          case 14:
            n = Na(null, n, r, Te(r.type, e), t);
            break e;
        }
        throw Error(v(
          306,
          r,
          ""
        ));
      }
      return n;
    case 0:
      return r = n.type, l = n.pendingProps, l = n.elementType === r ? l : Te(r, l), xi(e, n, r, l, t);
    case 1:
      return r = n.type, l = n.pendingProps, l = n.elementType === r ? l : Te(r, l), Ta(e, n, r, l, t);
    case 3:
      e: {
        if (Du(n), e === null) throw Error(v(387));
        r = n.pendingProps, i = n.memoizedState, l = i.element, au(e, n), Qr(n, r, null, t);
        var o = n.memoizedState;
        if (r = o.element, i.isDehydrated) if (i = { element: r, isDehydrated: !1, cache: o.cache, pendingSuspenseBoundaries: o.pendingSuspenseBoundaries, transitions: o.transitions }, n.updateQueue.baseState = i, n.memoizedState = i, n.flags & 256) {
          l = rt(Error(v(423)), n), n = Fa(e, n, r, t, l);
          break e;
        } else if (r !== l) {
          l = rt(Error(v(424)), n), n = Fa(e, n, r, t, l);
          break e;
        } else for (ge = an(n.stateNode.containerInfo.firstChild), ye = n, A = !0, Le = null, t = iu(n, null, r, t), n.child = t; t; ) t.flags = t.flags & -3 | 4096, t = t.sibling;
        else {
          if (et(), r === l) {
            n = Ke(e, n, t);
            break e;
          }
          oe(e, n, r, t);
        }
        n = n.child;
      }
      return n;
    case 5:
      return su(n), e === null && wi(n), r = n.type, l = n.pendingProps, i = e !== null ? e.memoizedProps : null, o = l.children, mi(r, l) ? o = null : i !== null && mi(r, i) && (n.flags |= 32), Ou(e, n), oe(e, n, o, t), n.child;
    case 6:
      return e === null && wi(n), null;
    case 13:
      return Mu(e, n, t);
    case 4:
      return po(n, n.stateNode.containerInfo), r = n.pendingProps, e === null ? n.child = nt(n, null, r, t) : oe(e, n, r, t), n.child;
    case 11:
      return r = n.type, l = n.pendingProps, l = n.elementType === r ? l : Te(r, l), za(e, n, r, l, t);
    case 7:
      return oe(e, n, n.pendingProps, t), n.child;
    case 8:
      return oe(e, n, n.pendingProps.children, t), n.child;
    case 12:
      return oe(e, n, n.pendingProps.children, t), n.child;
    case 10:
      e: {
        if (r = n.type._context, l = n.pendingProps, i = n.memoizedProps, o = l.value, M(Vr, r._currentValue), r._currentValue = o, i !== null) if (De(i.value, o)) {
          if (i.children === l.children && !de.current) {
            n = Ke(e, n, t);
            break e;
          }
        } else for (i = n.child, i !== null && (i.return = n); i !== null; ) {
          var a = i.dependencies;
          if (a !== null) {
            o = i.child;
            for (var s = a.firstContext; s !== null; ) {
              if (s.context === r) {
                if (i.tag === 1) {
                  s = Ve(-1, t & -t), s.tag = 2;
                  var f = i.updateQueue;
                  if (f !== null) {
                    f = f.shared;
                    var g = f.pending;
                    g === null ? s.next = s : (s.next = g.next, g.next = s), f.pending = s;
                  }
                }
                i.lanes |= t, s = i.alternate, s !== null && (s.lanes |= t), Si(
                  i.return,
                  t,
                  n
                ), a.lanes |= t;
                break;
              }
              s = s.next;
            }
          } else if (i.tag === 10) o = i.type === n.type ? null : i.child;
          else if (i.tag === 18) {
            if (o = i.return, o === null) throw Error(v(341));
            o.lanes |= t, a = o.alternate, a !== null && (a.lanes |= t), Si(o, t, n), o = i.sibling;
          } else o = i.child;
          if (o !== null) o.return = i;
          else for (o = i; o !== null; ) {
            if (o === n) {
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
        oe(e, n, l.children, t), n = n.child;
      }
      return n;
    case 9:
      return l = n.type, r = n.pendingProps.children, Xn(n, t), l = xe(l), r = r(l), n.flags |= 1, oe(e, n, r, t), n.child;
    case 14:
      return r = n.type, l = Te(r, n.pendingProps), l = Te(r.type, l), Na(e, n, r, l, t);
    case 15:
      return Lu(e, n, n.type, n.pendingProps, t);
    case 17:
      return r = n.type, l = n.pendingProps, l = n.elementType === r ? l : Te(r, l), zr(e, n), n.tag = 1, pe(r) ? (e = !0, $r(n)) : e = !1, Xn(n, t), Nu(n, r, l), Ei(n, r, l, t), Pi(null, n, r, !0, e, t);
    case 19:
      return Iu(e, n, t);
    case 22:
      return Ru(e, n, t);
  }
  throw Error(v(156, n.tag));
};
function Zu(e, n) {
  return xs(e, n);
}
function _d(e, n, t, r) {
  this.tag = e, this.key = t, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.ref = null, this.pendingProps = n, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = r, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
}
function Ee(e, n, t, r) {
  return new _d(e, n, t, r);
}
function No(e) {
  return e = e.prototype, !(!e || !e.isReactComponent);
}
function xd(e) {
  if (typeof e == "function") return No(e) ? 1 : 0;
  if (e != null) {
    if (e = e.$$typeof, e === Qi) return 11;
    if (e === Yi) return 14;
  }
  return 2;
}
function fn(e, n) {
  var t = e.alternate;
  return t === null ? (t = Ee(e.tag, n, e.key, e.mode), t.elementType = e.elementType, t.type = e.type, t.stateNode = e.stateNode, t.alternate = e, e.alternate = t) : (t.pendingProps = n, t.type = e.type, t.flags = 0, t.subtreeFlags = 0, t.deletions = null), t.flags = e.flags & 14680064, t.childLanes = e.childLanes, t.lanes = e.lanes, t.child = e.child, t.memoizedProps = e.memoizedProps, t.memoizedState = e.memoizedState, t.updateQueue = e.updateQueue, n = e.dependencies, t.dependencies = n === null ? null : { lanes: n.lanes, firstContext: n.firstContext }, t.sibling = e.sibling, t.index = e.index, t.ref = e.ref, t;
}
function Fr(e, n, t, r, l, i) {
  var o = 2;
  if (r = e, typeof e == "function") No(e) && (o = 1);
  else if (typeof e == "string") o = 5;
  else e: switch (e) {
    case Mn:
      return xn(t.children, l, i, n);
    case Wi:
      o = 8, l |= 8;
      break;
    case Yl:
      return e = Ee(12, t, n, l | 2), e.elementType = Yl, e.lanes = i, e;
    case Kl:
      return e = Ee(13, t, n, l), e.elementType = Kl, e.lanes = i, e;
    case Gl:
      return e = Ee(19, t, n, l), e.elementType = Gl, e.lanes = i, e;
    case ss:
      return dl(t, l, i, n);
    default:
      if (typeof e == "object" && e !== null) switch (e.$$typeof) {
        case os:
          o = 10;
          break e;
        case as:
          o = 9;
          break e;
        case Qi:
          o = 11;
          break e;
        case Yi:
          o = 14;
          break e;
        case Je:
          o = 16, r = null;
          break e;
      }
      throw Error(v(130, e == null ? e : typeof e, ""));
  }
  return n = Ee(o, t, n, l), n.elementType = e, n.type = r, n.lanes = i, n;
}
function xn(e, n, t, r) {
  return e = Ee(7, e, r, n), e.lanes = t, e;
}
function dl(e, n, t, r) {
  return e = Ee(22, e, r, n), e.elementType = ss, e.lanes = t, e.stateNode = { isHidden: !1 }, e;
}
function Vl(e, n, t) {
  return e = Ee(6, e, null, n), e.lanes = t, e;
}
function Wl(e, n, t) {
  return n = Ee(4, e.children !== null ? e.children : [], e.key, n), n.lanes = t, n.stateNode = { containerInfo: e.containerInfo, pendingChildren: null, implementation: e.implementation }, n;
}
function Pd(e, n, t, r, l) {
  this.tag = n, this.containerInfo = e, this.finishedWork = this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.pendingContext = this.context = null, this.callbackPriority = 0, this.eventTimes = xl(0), this.expirationTimes = xl(-1), this.entangledLanes = this.finishedLanes = this.mutableReadLanes = this.expiredLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = xl(0), this.identifierPrefix = r, this.onRecoverableError = l, this.mutableSourceEagerHydrationData = null;
}
function To(e, n, t, r, l, i, o, a, s) {
  return e = new Pd(e, n, t, a, s), n === 1 ? (n = 1, i === !0 && (n |= 8)) : n = 0, i = Ee(3, null, null, n), e.current = i, i.stateNode = e, i.memoizedState = { element: r, isDehydrated: t, cache: null, transitions: null, pendingSuspenseBoundaries: null }, fo(i), e;
}
function zd(e, n, t) {
  var r = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
  return { $$typeof: Dn, key: r == null ? null : "" + r, children: e, containerInfo: n, implementation: t };
}
function qu(e) {
  if (!e) return pn;
  e = e._reactInternals;
  e: {
    if (Rn(e) !== e || e.tag !== 1) throw Error(v(170));
    var n = e;
    do {
      switch (n.tag) {
        case 3:
          n = n.stateNode.context;
          break e;
        case 1:
          if (pe(n.type)) {
            n = n.stateNode.__reactInternalMemoizedMergedChildContext;
            break e;
          }
      }
      n = n.return;
    } while (n !== null);
    throw Error(v(171));
  }
  if (e.tag === 1) {
    var t = e.type;
    if (pe(t)) return qs(e, t, n);
  }
  return n;
}
function ec(e, n, t, r, l, i, o, a, s) {
  return e = To(t, r, !0, e, l, i, o, a, s), e.context = qu(null), t = e.current, r = ae(), l = cn(t), i = Ve(r, l), i.callback = n ?? null, sn(t, i, l), e.current.lanes = l, Gt(e, l, r), he(e, r), e;
}
function pl(e, n, t, r) {
  var l = n.current, i = ae(), o = cn(l);
  return t = qu(t), n.context === null ? n.context = t : n.pendingContext = t, n = Ve(i, o), n.payload = { element: e }, r = r === void 0 ? null : r, r !== null && (n.callback = r), e = sn(l, n, o), e !== null && (Oe(e, l, o, i), _r(e, l, o)), o;
}
function el(e) {
  if (e = e.current, !e.child) return null;
  switch (e.child.tag) {
    case 5:
      return e.child.stateNode;
    default:
      return e.child.stateNode;
  }
}
function Ua(e, n) {
  if (e = e.memoizedState, e !== null && e.dehydrated !== null) {
    var t = e.retryLane;
    e.retryLane = t !== 0 && t < n ? t : n;
  }
}
function Fo(e, n) {
  Ua(e, n), (e = e.alternate) && Ua(e, n);
}
function Nd() {
  return null;
}
var nc = typeof reportError == "function" ? reportError : function(e) {
  console.error(e);
};
function Lo(e) {
  this._internalRoot = e;
}
hl.prototype.render = Lo.prototype.render = function(e) {
  var n = this._internalRoot;
  if (n === null) throw Error(v(409));
  pl(e, n, null, null);
};
hl.prototype.unmount = Lo.prototype.unmount = function() {
  var e = this._internalRoot;
  if (e !== null) {
    this._internalRoot = null;
    var n = e.containerInfo;
    Fn(function() {
      pl(null, e, null, null);
    }), n[Qe] = null;
  }
};
function hl(e) {
  this._internalRoot = e;
}
hl.prototype.unstable_scheduleHydration = function(e) {
  if (e) {
    var n = Rs();
    e = { blockedOn: null, target: e, priority: n };
    for (var t = 0; t < qe.length && n !== 0 && n < qe[t].priority; t++) ;
    qe.splice(t, 0, e), t === 0 && Ds(e);
  }
};
function Ro(e) {
  return !(!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11);
}
function ml(e) {
  return !(!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11 && (e.nodeType !== 8 || e.nodeValue !== " react-mount-point-unstable "));
}
function $a() {
}
function Td(e, n, t, r, l) {
  if (l) {
    if (typeof r == "function") {
      var i = r;
      r = function() {
        var f = el(o);
        i.call(f);
      };
    }
    var o = ec(n, r, e, 0, null, !1, !1, "", $a);
    return e._reactRootContainer = o, e[Qe] = o.current, At(e.nodeType === 8 ? e.parentNode : e), Fn(), o;
  }
  for (; l = e.lastChild; ) e.removeChild(l);
  if (typeof r == "function") {
    var a = r;
    r = function() {
      var f = el(s);
      a.call(f);
    };
  }
  var s = To(e, 0, !1, null, null, !1, !1, "", $a);
  return e._reactRootContainer = s, e[Qe] = s.current, At(e.nodeType === 8 ? e.parentNode : e), Fn(function() {
    pl(n, s, t, r);
  }), s;
}
function gl(e, n, t, r, l) {
  var i = t._reactRootContainer;
  if (i) {
    var o = i;
    if (typeof l == "function") {
      var a = l;
      l = function() {
        var s = el(o);
        a.call(s);
      };
    }
    pl(n, o, e, l);
  } else o = Td(t, n, e, l, r);
  return el(o);
}
Fs = function(e) {
  switch (e.tag) {
    case 3:
      var n = e.stateNode;
      if (n.current.memoizedState.isDehydrated) {
        var t = wt(n.pendingLanes);
        t !== 0 && (Xi(n, t | 1), he(n, Q()), !(O & 6) && (lt = Q() + 500, gn()));
      }
      break;
    case 13:
      Fn(function() {
        var r = Ye(e, 1);
        if (r !== null) {
          var l = ae();
          Oe(r, e, 1, l);
        }
      }), Fo(e, 1);
  }
};
Ji = function(e) {
  if (e.tag === 13) {
    var n = Ye(e, 134217728);
    if (n !== null) {
      var t = ae();
      Oe(n, e, 134217728, t);
    }
    Fo(e, 134217728);
  }
};
Ls = function(e) {
  if (e.tag === 13) {
    var n = cn(e), t = Ye(e, n);
    if (t !== null) {
      var r = ae();
      Oe(t, e, n, r);
    }
    Fo(e, n);
  }
};
Rs = function() {
  return D;
};
Os = function(e, n) {
  var t = D;
  try {
    return D = e, n();
  } finally {
    D = t;
  }
};
ii = function(e, n, t) {
  switch (n) {
    case "input":
      if (Zl(e, t), n = t.name, t.type === "radio" && n != null) {
        for (t = e; t.parentNode; ) t = t.parentNode;
        for (t = t.querySelectorAll("input[name=" + JSON.stringify("" + n) + '][type="radio"]'), n = 0; n < t.length; n++) {
          var r = t[n];
          if (r !== e && r.form === e.form) {
            var l = ol(r);
            if (!l) throw Error(v(90));
            cs(r), Zl(r, l);
          }
        }
      }
      break;
    case "textarea":
      ds(e, t);
      break;
    case "select":
      n = t.value, n != null && Qn(e, !!t.multiple, n, !1);
  }
};
ks = xo;
ws = Fn;
var Fd = { usingClientEntryPoint: !1, Events: [Jt, An, ol, ys, vs, xo] }, yt = { findFiberByHostInstance: Sn, bundleType: 0, version: "18.3.1", rendererPackageName: "react-dom" }, Ld = { bundleType: yt.bundleType, version: yt.version, rendererPackageName: yt.rendererPackageName, rendererConfig: yt.rendererConfig, overrideHookState: null, overrideHookStateDeletePath: null, overrideHookStateRenamePath: null, overrideProps: null, overridePropsDeletePath: null, overridePropsRenamePath: null, setErrorHandler: null, setSuspenseHandler: null, scheduleUpdate: null, currentDispatcherRef: Ge.ReactCurrentDispatcher, findHostInstanceByFiber: function(e) {
  return e = Es(e), e === null ? null : e.stateNode;
}, findFiberByHostInstance: yt.findFiberByHostInstance || Nd, findHostInstancesForRefresh: null, scheduleRefresh: null, scheduleRoot: null, setRefreshHandler: null, getCurrentFiber: null, reconcilerVersion: "18.3.1-next-f1338f8080-20240426" };
if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
  var yr = __REACT_DEVTOOLS_GLOBAL_HOOK__;
  if (!yr.isDisabled && yr.supportsFiber) try {
    tl = yr.inject(Ld), je = yr;
  } catch {
  }
}
ke.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED = Fd;
ke.createPortal = function(e, n) {
  var t = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
  if (!Ro(n)) throw Error(v(200));
  return zd(e, n, null, t);
};
ke.createRoot = function(e, n) {
  if (!Ro(e)) throw Error(v(299));
  var t = !1, r = "", l = nc;
  return n != null && (n.unstable_strictMode === !0 && (t = !0), n.identifierPrefix !== void 0 && (r = n.identifierPrefix), n.onRecoverableError !== void 0 && (l = n.onRecoverableError)), n = To(e, 1, !1, null, null, t, !1, r, l), e[Qe] = n.current, At(e.nodeType === 8 ? e.parentNode : e), new Lo(n);
};
ke.findDOMNode = function(e) {
  if (e == null) return null;
  if (e.nodeType === 1) return e;
  var n = e._reactInternals;
  if (n === void 0)
    throw typeof e.render == "function" ? Error(v(188)) : (e = Object.keys(e).join(","), Error(v(268, e)));
  return e = Es(n), e = e === null ? null : e.stateNode, e;
};
ke.flushSync = function(e) {
  return Fn(e);
};
ke.hydrate = function(e, n, t) {
  if (!ml(n)) throw Error(v(200));
  return gl(null, e, n, !0, t);
};
ke.hydrateRoot = function(e, n, t) {
  if (!Ro(e)) throw Error(v(405));
  var r = t != null && t.hydratedSources || null, l = !1, i = "", o = nc;
  if (t != null && (t.unstable_strictMode === !0 && (l = !0), t.identifierPrefix !== void 0 && (i = t.identifierPrefix), t.onRecoverableError !== void 0 && (o = t.onRecoverableError)), n = ec(n, null, e, 1, t ?? null, l, !1, i, o), e[Qe] = n.current, At(e), r) for (e = 0; e < r.length; e++) t = r[e], l = t._getVersion, l = l(t._source), n.mutableSourceEagerHydrationData == null ? n.mutableSourceEagerHydrationData = [t, l] : n.mutableSourceEagerHydrationData.push(
    t,
    l
  );
  return new hl(n);
};
ke.render = function(e, n, t) {
  if (!ml(n)) throw Error(v(200));
  return gl(null, e, n, !1, t);
};
ke.unmountComponentAtNode = function(e) {
  if (!ml(e)) throw Error(v(40));
  return e._reactRootContainer ? (Fn(function() {
    gl(null, null, e, !1, function() {
      e._reactRootContainer = null, e[Qe] = null;
    });
  }), !0) : !1;
};
ke.unstable_batchedUpdates = xo;
ke.unstable_renderSubtreeIntoContainer = function(e, n, t, r) {
  if (!ml(t)) throw Error(v(200));
  if (e == null || e._reactInternals === void 0) throw Error(v(38));
  return gl(e, n, t, !1, r);
};
ke.version = "18.3.1-next-f1338f8080-20240426";
function tc() {
  if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
    try {
      __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(tc);
    } catch (e) {
      console.error(e);
    }
}
tc(), ts.exports = ke;
var Rd = ts.exports, Od, Ba = Rd;
Od = Ba.createRoot, Ba.hydrateRoot;
function u(e, n) {
  const t = [];
  let r = e;
  for (; t.push(r - 1), r !== n; )
    r = r % 12 + 1;
  return t;
}
const vr = u(1, 12), z = "Ontario", Dd = [
  // ───────────────────────── Ontario, by season ─────────────────────────
  {
    id: "maple",
    name: "Maple syrup",
    kind: "other",
    origin: "local",
    art: "drop",
    colors: { main: "#b5641c", accent: "#f0b257" },
    sources: [{ region: z, months: u(3, 4), peak: u(3, 4), storage: u(5, 2), note: "Sugar-bush season. Fresh syrup and maple festivals north of the city." }],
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
    sources: [{ region: z, months: u(4, 5), peak: u(5, 5), note: "Foraged from Ontario woodlands for a few weeks only." }],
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
    sources: [{ region: z, months: u(4, 6), peak: u(5, 5), note: "Forced rhubarb comes earlier, from March." }],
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
    sources: [{ region: z, months: u(5, 5), peak: u(5, 5), note: "Ostrich-fern shoots, foraged for about three weeks." }],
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
    sources: [{ region: z, months: u(5, 6), peak: u(5, 6), note: "Ontario asparagus is cut daily for about 6–8 weeks." }],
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
    sources: [{ region: z, months: u(6, 10), peak: u(6, 6), note: "June-bearers peak in June. Day-neutral varieties carry on into October." }],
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
    sources: [{ region: z, months: u(6, 10), peak: u(6, 7) }],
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
    sources: [{ region: z, months: u(6, 10), peak: u(6, 7) }],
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
    sources: [{ region: z, months: u(7, 8), peak: u(7, 7), note: "Niagara sweet and sour cherries. Sour cherries are the pie cherry." }],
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
    sources: [{ region: z, months: u(7, 10), peak: u(7, 7), note: "Summer crop in July; fall-bearing raspberries carry on into October." }],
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
    sources: [{ region: z, months: u(7, 9), peak: u(8, 8), note: "Cultivated highbush plus tiny wild blueberries from the north." }],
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
    sources: [{ region: z, months: u(7, 10), peak: u(8, 8) }],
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
    sources: [{ region: z, months: u(7, 10), peak: u(7, 8) }],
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
    sources: [{ region: z, months: u(7, 10), peak: u(8, 9), note: "Field and heirloom tomatoes. Roma bushels in September are sauce season." }],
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
    sources: [{ region: z, months: u(7, 9), peak: u(8, 8), note: "Niagara peaches. Redhaven early, then freestones." }],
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
    sources: [{ region: z, months: u(7, 10), peak: u(8, 9), note: "Including Italian prune plums, great for baking." }],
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
    sources: [{ region: z, months: u(8, 10), peak: u(9, 9), storage: u(11, 2), note: "Bartlett first, then Bosc." }],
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
    sources: [{ region: z, months: u(8, 11), peak: u(9, 10), storage: u(12, 7), note: "Honeycrisp, McIntosh, Ambrosia, Northern Spy for pie." }],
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
    sources: [{ region: z, months: u(9, 10), peak: u(9, 9), note: "Niagara Concord and Coronation grapes ripen from September; other Ontario grapes start in August." }],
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
    sources: [{ region: z, months: u(7, 10), peak: u(7, 8), storage: u(11, 3), note: "Scapes in June, fresh bulbs from July." }],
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
    sources: [{ region: z, months: u(6, 10), peak: u(8, 9) }],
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
    sources: [{ region: z, months: u(6, 11), peak: u(9, 10), note: "Look for purple, orange and romanesco at markets." }],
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
    sources: [{ region: z, months: u(6, 11), peak: u(10, 11), note: "Sweeter after the first frost." }],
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
    sources: [{ region: z, months: u(7, 11), peak: u(9, 10), storage: u(12, 6), note: "Holland Marsh carrots are stored right through spring." }],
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
    sources: [{ region: z, months: u(7, 11), peak: u(9, 10), storage: u(12, 4) }],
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
    sources: [{ region: z, months: u(7, 10), peak: u(9, 10), storage: u(11, 6), note: "Tiny new potatoes in July. Main harvest in fall." }],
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
    sources: [{ region: z, months: u(8, 9), peak: u(8, 9), storage: u(10, 7), note: "Holland Marsh onions are cured and stored nearly year-round." }],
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
    sources: [{ region: z, months: u(8, 11), peak: u(10, 11), storage: u(12, 2) }],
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
    sources: [{ region: z, months: u(9, 10), peak: u(10, 10), storage: u(11, 8), note: "Grown in Norfolk County and cured for winter." }],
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
    sources: [{ region: z, months: u(9, 10), peak: u(10, 10), note: "Small sugar or pie pumpkins are the ones to cook with." }],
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
    sources: [{ region: z, months: u(8, 11), peak: u(9, 10), storage: u(12, 1), note: "Butternut, acorn, delicata, kabocha, spaghetti." }],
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
    sources: [{ region: z, months: u(9, 11), peak: u(10, 11), note: "Often sold on the stalk in fall. Sweeter after frost." }],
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
    sources: [{ region: z, months: u(8, 10), peak: u(10, 10), note: "Harvested in Muskoka bogs, peaking around Thanksgiving." }],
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
    sources: [{ region: z, months: u(6, 11), peak: u(9, 10), storage: u(12, 4), note: "Green, red, savoy, and napa for kimchi season." }],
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
    sources: [{ region: z, months: [...u(8, 11), ...u(4, 4)], peak: [...u(10, 11), ...u(4, 4)], storage: u(12, 3), note: "Overwintered, spring-dug parsnips in April are the sweetest of all." }],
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
    sources: [{ region: z, months: u(6, 10), peak: u(7, 8), note: "Green beans and yellow wax beans." }],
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
    sources: [{ region: z, months: u(5, 11), peak: u(5, 6) }],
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
    sources: [{ region: z, months: u(5, 10), peak: u(5, 6), note: "A cool-weather crop: best in spring, with a second crop in fall." }],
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
    sources: [{ region: z, months: u(8, 10), peak: u(8, 9), note: "Look for slim Asian and small Italian types at the market too." }],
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
    sources: [{ region: z, months: u(7, 10), peak: u(8, 9), note: "Much of it from the Holland Marsh, north of the city." }],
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
    sources: [{ region: z, months: u(7, 9), peak: u(8, 8) }],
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
    sources: [{ region: z, months: u(8, 9), peak: u(8, 8) }],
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
    sources: [{ region: z, months: u(8, 9), peak: u(8, 8), note: "Niagara orchards, alongside the peaches." }],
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
    sources: [{ region: z, months: u(6, 7), peak: u(6, 6), note: "Ripens around the same time as the first strawberries." }],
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
    sources: [{ region: z, months: u(7, 8), peak: u(7, 7) }],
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
    sources: [{ region: z, months: u(7, 8), peak: u(7, 7) }],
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
    sources: [{ region: z, months: u(6, 7), peak: u(6, 6), note: "Snapped off the garlic plants in June so the bulbs fatten." }],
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
    sources: [{ region: z, months: u(9, 11), peak: u(10, 11), storage: u(12, 8), note: 'Often sold waxed, and often labelled "turnip".' }],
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
    sources: [{ region: z, months: u(6, 11), peak: u(9, 10) }],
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
    sources: [{ region: z, months: u(7, 10), peak: u(9, 10) }],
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
    sources: [{ region: z, months: u(6, 11), peak: u(10, 11) }],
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
    sources: [{ region: "Ontario (Carolinian zone)", months: u(9, 10), peak: u(9, 10), note: "Late September to mid-October, from a handful of growers in southwestern Ontario." }],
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
    sources: [{ region: z, months: u(8, 10), peak: u(8, 9), note: "Late summer until frost." }],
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
    sources: [{ region: z, months: u(4, 5), peak: u(5, 5), note: "Wild-foraged in spring woods. Supply is never certain." }],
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
    sources: [{ region: z, months: u(7, 8), peak: u(7, 7), note: "Foraged from mid-July into early August." }],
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
    sources: [{ region: z, months: vr, note: "Ontario mushroom farms grow year-round. Wild chanterelles and morels appear seasonally." }],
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
    sources: [{ region: "Ontario (Leamington)", months: vr, peak: u(3, 10), note: "Leamington greenhouses. Best spring through fall." }],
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
    sources: [{ region: "Ontario (Leamington)", months: vr, peak: u(3, 11), note: "Field peppers join from July to October." }],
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
    sources: [{ region: "Ontario (Leamington)", months: vr, peak: u(3, 10) }],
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
      { region: "Italy (Puglia, Calabria)", months: u(8, 10), peak: u(9, 9), note: "Black Mission-type and green Dottato." },
      { region: "Turkey", months: u(8, 10), peak: u(9, 9), note: "Bursa black figs." }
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
      { region: "Spain (Persimon)", months: u(10, 1), peak: u(11, 12) },
      { region: "Italy (kaki)", months: u(10, 12), peak: u(11, 11) },
      { region: "Korea", months: u(10, 12), peak: u(11, 11) }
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
      { region: "California", months: u(10, 1), peak: u(10, 11) },
      { region: "Turkey", months: u(9, 12), peak: u(10, 11) }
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
    sources: [{ region: "Italy / Portugal", months: u(10, 12), peak: u(10, 11), note: "Look for Italian marroni." }],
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
    sources: [{ region: "Korea", months: u(9, 12), peak: u(10, 11), note: "Big Korean singo pears around Chuseok." }],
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
    sources: [{ region: "Spain / Morocco", months: u(11, 2), peak: u(12, 1) }],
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
    sources: [{ region: "China / Taiwan", months: u(11, 2), peak: u(12, 2), note: "Peaks around Lunar New Year." }],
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
    sources: [{ region: "Italy (Veneto)", months: u(11, 3), peak: u(12, 2), note: "Treviso Tardivo and Castelfranco are winter-only." }],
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
    sources: [{ region: "Italy", months: u(10, 4), peak: u(12, 2), note: "Ontario fennel is around in late summer." }],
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
    sources: [{ region: "Chile", months: u(12, 2), peak: u(12, 1), note: "Counter-season cherries, mostly December to February." }],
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
    sources: [{ region: "Italy", months: u(11, 4), peak: u(12, 2), note: "Italy is a top kiwi grower. New Zealand covers summer." }],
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
    sources: [{ region: "California", months: u(12, 3), peak: u(1, 2) }],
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
    sources: [{ region: "California", months: u(12, 4), peak: u(1, 3) }],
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
      { region: "Italy (Sicily: Tarocco, Moro)", months: u(1, 4), peak: u(2, 3), note: "Sicilian Tarocco are the prize." },
      { region: "California", months: u(12, 4), peak: u(2, 3) }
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
    sources: [{ region: "California", months: u(1, 4), peak: u(2, 3), note: "Dekopon mandarin with a topknot." }],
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
      { region: "Italy", months: u(2, 5), peak: u(3, 4), note: "Look for small purple Italian ones." },
      { region: "California", months: u(3, 5), peak: u(4, 4) }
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
    sources: [{ region: "Mexico", months: u(2, 8), peak: u(4, 6), note: "Also sold as honey or Champagne mangoes." }],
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
    sources: [{ region: "India", months: u(4, 6), peak: u(5, 5), note: "Usually sold by the box at South Asian grocers." }],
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
    sources: [{ region: "Italy / Mexico", months: u(4, 6), peak: u(5, 5), note: "Ontario favas show up at markets in July." }],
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
    sources: [{ region: "China / Vietnam / Mexico", months: u(5, 7), peak: u(6, 6) }],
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
      { region: "British Columbia", months: u(7, 8), peak: u(7, 7) },
      { region: "California", months: u(5, 7), peak: u(6, 6) }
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
    sources: [{ region: "Turkey", months: u(10, 12), peak: u(10, 11) }],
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
    sources: [{ region: "Italy (Sicily)", months: u(8, 11), peak: u(9, 10), note: 'The early "agostani" come in August. The prized late "bastardoni" follow in autumn.' }],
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
    sources: [{ region: "California", months: u(9, 10), peak: u(9, 10) }],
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
    sources: [{ region: "Spain (Granada coast)", months: u(9, 12), peak: u(11, 12) }],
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
    sources: [{ region: "Korea", months: u(6, 8), peak: u(6, 7), note: "Shops here also stock chamoe grown in California or Mexico." }],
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
    sources: [{ region: "California / Mediterranean", months: u(4, 6), peak: u(4, 5) }],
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
    sources: [{ region: "Thailand", months: u(4, 7), peak: u(5, 6), note: "Monthong is the main export variety. Frozen durian is sold the rest of the year." }],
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
    sources: [{ region: "Thailand", months: u(4, 9), peak: u(5, 7) }],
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
    sources: [{ region: "Thailand", months: u(5, 9), peak: u(6, 7) }],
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
    sources: [{ region: "Thailand (north)", months: u(6, 9), peak: u(7, 8) }],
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
    sources: [{ region: "California (Coachella Valley)", months: u(8, 9), peak: u(8, 8), note: "A four-to-six-week season, sold on the branch." }],
    blurb: "Fresh yellow dates: crunchy, sweet with a little astringency, ripening to soft amber.",
    pick: "Fully yellow and crunchy, or with a few turning brown for softer sweetness.",
    keep: "Fridge on the branch, or leave out to ripen soft.",
    where: ["specialty"]
  }
], rc = [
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
], Vd = [
  { area: "Annex", postal: "M5R" },
  { area: "Yonge & Eglinton", postal: "M4P" },
  { area: "North York", postal: "M2N" }
];
function Wd(e) {
  const n = e.near.replace(/^near /, "");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${e.name} ${n} Toronto`)}`;
}
function Qd(e, n) {
  return `https://flipp.com/en-ca/search/${encodeURIComponent(e)}?postal_code=${n}`;
}
const Md = rc.filter((e) => e.favorite);
function Yd(e) {
  return rc.filter((n) => !n.favorite && n.tags.some((t) => e.includes(t)));
}
const Id = /\b(juices?|juicy drink|smoothies?|frozen|dried|canned|chips|crisps|cereal|granola|bars?|cookies?|muffins?|breads?|loaf|yogh?o?urts?|ice cream|jams?|jelly|preserves?|sauces?|soups?|salsa|ketchup|capsules?|tablets?|softgels?|vitamins?|supplements?|probiotics?|chewables?|powders?|extracts?|oils?|teas?|cleaners?|soaps?|shampoo|lotion|candles?|popcorn|seeds?|pie mix|purees?|pouch(es)?|cand(y|ies)|gumm(y|ies)|kombucha|drinks?|beverages?|wine|cider|vinegar|kefir|cheese|crackers?|pies?(?! pumpkin)|tarts?|cakes?|spread|dressing|dips?|hummus|baby food|flavou?r(ed)?|scented|urinary|bladder|d-mannose|trays?|platters?|ready to cook|glazed|eggnog|toast)\b|\d+\s*ml\b/i, lc = {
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
}, bd = /chile|chilean/i;
function jd(e, n) {
  var r;
  const t = lc[e];
  return !(!t || !t.re.test(n) || Id.test(n) || (r = t.not) != null && r.test(n) || e === "chileancherries" && !bd.test(n));
}
const Ad = [...new Set(Object.values(lc).flatMap((e) => e.find))], Ud = "/api/toronto", Ha = { lb: 1, g: 1 / 453.592, kg: 2.20462, oz: 1 / 16 };
function Kd(e) {
  if (e.price_unit === "lb") return { cents: e.price_cents, per: "lb" };
  if (e.size_value && e.size_unit && Ha[e.size_unit]) {
    const n = e.size_value * Ha[e.size_unit];
    return { cents: Math.round(e.price_cents / n), per: "lb" };
  }
  return e.price_unit === "ea" ? { cents: e.price_cents, per: "ea" } : null;
}
const $d = (e) => `$${(e / 100).toFixed(2)}`;
function Gd(e) {
  const n = $d(e.price_cents);
  return e.price_unit === "lb" ? `${n}/lb` : e.size_value && e.size_unit ? `${n} · ${e.size_value} ${e.size_unit}` : e.price_unit === "ea" ? `${n}/ea` : n;
}
const Bd = () => {
  const e = /* @__PURE__ */ new Date();
  return `${e.getFullYear()}-${String(e.getMonth() + 1).padStart(2, "0")}-${String(e.getDate()).padStart(2, "0")}`;
}, Xd = (e, n = Bd()) => !!e.valid_to && e.valid_to >= n;
async function Jd(e) {
  const n = new Date(Date.now() - 3456e7).toISOString().slice(0, 10), t = Md.map((a) => a.tracker).filter((a) => !!a), r = `${Ud}/api/flyer-prices?stores=${encodeURIComponent(t.join(","))}&match=${encodeURIComponent(Ad.join(","))}&since=${n}`, l = await fetch(r, { signal: e });
  if (!l.ok) throw new Error(`tracker answered ${l.status}`);
  const { rows: i } = await l.json(), o = /* @__PURE__ */ new Map();
  for (const a of Dd) {
    const s = i.filter((f) => jd(a.id, `${f.brand ?? ""} ${f.name}`));
    s.length && o.set(a.id, s);
  }
  return o;
}
export {
  Vd as A,
  Md as F,
  Dd as P,
  Ud as T,
  Qd as a,
  Wd as b,
  Kd as c,
  Od as d,
  Jd as f,
  Xd as i,
  Hd as j,
  $d as m,
  Gd as p,
  es as r,
  Yd as s
};
