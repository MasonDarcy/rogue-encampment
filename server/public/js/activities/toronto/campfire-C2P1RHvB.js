var Va = { exports: {} }, nl = {}, Wa = { exports: {} }, F = {};
/**
 * @license React
 * react.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var Yt = Symbol.for("react.element"), rc = Symbol.for("react.portal"), lc = Symbol.for("react.fragment"), oc = Symbol.for("react.strict_mode"), ic = Symbol.for("react.profiler"), ac = Symbol.for("react.provider"), uc = Symbol.for("react.context"), sc = Symbol.for("react.forward_ref"), cc = Symbol.for("react.suspense"), fc = Symbol.for("react.memo"), dc = Symbol.for("react.lazy"), Mi = Symbol.iterator;
function pc(e) {
  return e === null || typeof e != "object" ? null : (e = Mi && e[Mi] || e["@@iterator"], typeof e == "function" ? e : null);
}
var Qa = { isMounted: function() {
  return !1;
}, enqueueForceUpdate: function() {
}, enqueueReplaceState: function() {
}, enqueueSetState: function() {
} }, Ga = Object.assign, Ka = {};
function ot(e, n, t) {
  this.props = e, this.context = n, this.refs = Ka, this.updater = t || Qa;
}
ot.prototype.isReactComponent = {};
ot.prototype.setState = function(e, n) {
  if (typeof e != "object" && typeof e != "function" && e != null) throw Error("setState(...): takes an object of state variables to update or a function which returns an object of state variables.");
  this.updater.enqueueSetState(this, e, n, "setState");
};
ot.prototype.forceUpdate = function(e) {
  this.updater.enqueueForceUpdate(this, e, "forceUpdate");
};
function Ya() {
}
Ya.prototype = ot.prototype;
function Ao(e, n, t) {
  this.props = e, this.context = n, this.refs = Ka, this.updater = t || Qa;
}
var Bo = Ao.prototype = new Ya();
Bo.constructor = Ao;
Ga(Bo, ot.prototype);
Bo.isPureReactComponent = !0;
var Di = Array.isArray, Xa = Object.prototype.hasOwnProperty, Ho = { current: null }, Ja = { key: !0, ref: !0, __self: !0, __source: !0 };
function Za(e, n, t) {
  var r, l = {}, o = null, i = null;
  if (n != null) for (r in n.ref !== void 0 && (i = n.ref), n.key !== void 0 && (o = "" + n.key), n) Xa.call(n, r) && !Ja.hasOwnProperty(r) && (l[r] = n[r]);
  var a = arguments.length - 2;
  if (a === 1) l.children = t;
  else if (1 < a) {
    for (var u = Array(a), f = 0; f < a; f++) u[f] = arguments[f + 2];
    l.children = u;
  }
  if (e && e.defaultProps) for (r in a = e.defaultProps, a) l[r] === void 0 && (l[r] = a[r]);
  return { $$typeof: Yt, type: e, key: o, ref: i, props: l, _owner: Ho.current };
}
function hc(e, n) {
  return { $$typeof: Yt, type: e.type, key: n, ref: e.ref, props: e.props, _owner: e._owner };
}
function $o(e) {
  return typeof e == "object" && e !== null && e.$$typeof === Yt;
}
function mc(e) {
  var n = { "=": "=0", ":": "=2" };
  return "$" + e.replace(/[=:]/g, function(t) {
    return n[t];
  });
}
var Ii = /\/+/g;
function wl(e, n) {
  return typeof e == "object" && e !== null && e.key != null ? mc("" + e.key) : n.toString(36);
}
function kr(e, n, t, r, l) {
  var o = typeof e;
  (o === "undefined" || o === "boolean") && (e = null);
  var i = !1;
  if (e === null) i = !0;
  else switch (o) {
    case "string":
    case "number":
      i = !0;
      break;
    case "object":
      switch (e.$$typeof) {
        case Yt:
        case rc:
          i = !0;
      }
  }
  if (i) return i = e, l = l(i), e = r === "" ? "." + wl(i, 0) : r, Di(l) ? (t = "", e != null && (t = e.replace(Ii, "$&/") + "/"), kr(l, n, t, "", function(f) {
    return f;
  })) : l != null && ($o(l) && (l = hc(l, t + (!l.key || i && i.key === l.key ? "" : ("" + l.key).replace(Ii, "$&/") + "/") + e)), n.push(l)), 1;
  if (i = 0, r = r === "" ? "." : r + ":", Di(e)) for (var a = 0; a < e.length; a++) {
    o = e[a];
    var u = r + wl(o, a);
    i += kr(o, n, t, u, l);
  }
  else if (u = pc(e), typeof u == "function") for (e = u.call(e), a = 0; !(o = e.next()).done; ) o = o.value, u = r + wl(o, a++), i += kr(o, n, t, u, l);
  else if (o === "object") throw n = String(e), Error("Objects are not valid as a React child (found: " + (n === "[object Object]" ? "object with keys {" + Object.keys(e).join(", ") + "}" : n) + "). If you meant to render a collection of children, use an array instead.");
  return i;
}
function nr(e, n, t) {
  if (e == null) return e;
  var r = [], l = 0;
  return kr(e, r, "", "", function(o) {
    return n.call(t, o, l++);
  }), r;
}
function gc(e) {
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
var ue = { current: null }, wr = { transition: null }, yc = { ReactCurrentDispatcher: ue, ReactCurrentBatchConfig: wr, ReactCurrentOwner: Ho };
function qa() {
  throw Error("act(...) is not supported in production builds of React.");
}
F.Children = { map: nr, forEach: function(e, n, t) {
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
  if (!$o(e)) throw Error("React.Children.only expected to receive a single React element child.");
  return e;
} };
F.Component = ot;
F.Fragment = lc;
F.Profiler = ic;
F.PureComponent = Ao;
F.StrictMode = oc;
F.Suspense = cc;
F.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED = yc;
F.act = qa;
F.cloneElement = function(e, n, t) {
  if (e == null) throw Error("React.cloneElement(...): The argument must be a React element, but you passed " + e + ".");
  var r = Ga({}, e.props), l = e.key, o = e.ref, i = e._owner;
  if (n != null) {
    if (n.ref !== void 0 && (o = n.ref, i = Ho.current), n.key !== void 0 && (l = "" + n.key), e.type && e.type.defaultProps) var a = e.type.defaultProps;
    for (u in n) Xa.call(n, u) && !Ja.hasOwnProperty(u) && (r[u] = n[u] === void 0 && a !== void 0 ? a[u] : n[u]);
  }
  var u = arguments.length - 2;
  if (u === 1) r.children = t;
  else if (1 < u) {
    a = Array(u);
    for (var f = 0; f < u; f++) a[f] = arguments[f + 2];
    r.children = a;
  }
  return { $$typeof: Yt, type: e.type, key: l, ref: o, props: r, _owner: i };
};
F.createContext = function(e) {
  return e = { $$typeof: uc, _currentValue: e, _currentValue2: e, _threadCount: 0, Provider: null, Consumer: null, _defaultValue: null, _globalName: null }, e.Provider = { $$typeof: ac, _context: e }, e.Consumer = e;
};
F.createElement = Za;
F.createFactory = function(e) {
  var n = Za.bind(null, e);
  return n.type = e, n;
};
F.createRef = function() {
  return { current: null };
};
F.forwardRef = function(e) {
  return { $$typeof: sc, render: e };
};
F.isValidElement = $o;
F.lazy = function(e) {
  return { $$typeof: dc, _payload: { _status: -1, _result: e }, _init: gc };
};
F.memo = function(e, n) {
  return { $$typeof: fc, type: e, compare: n === void 0 ? null : n };
};
F.startTransition = function(e) {
  var n = wr.transition;
  wr.transition = {};
  try {
    e();
  } finally {
    wr.transition = n;
  }
};
F.unstable_act = qa;
F.useCallback = function(e, n) {
  return ue.current.useCallback(e, n);
};
F.useContext = function(e) {
  return ue.current.useContext(e);
};
F.useDebugValue = function() {
};
F.useDeferredValue = function(e) {
  return ue.current.useDeferredValue(e);
};
F.useEffect = function(e, n) {
  return ue.current.useEffect(e, n);
};
F.useId = function() {
  return ue.current.useId();
};
F.useImperativeHandle = function(e, n, t) {
  return ue.current.useImperativeHandle(e, n, t);
};
F.useInsertionEffect = function(e, n) {
  return ue.current.useInsertionEffect(e, n);
};
F.useLayoutEffect = function(e, n) {
  return ue.current.useLayoutEffect(e, n);
};
F.useMemo = function(e, n) {
  return ue.current.useMemo(e, n);
};
F.useReducer = function(e, n, t) {
  return ue.current.useReducer(e, n, t);
};
F.useRef = function(e) {
  return ue.current.useRef(e);
};
F.useState = function(e) {
  return ue.current.useState(e);
};
F.useSyncExternalStore = function(e, n, t) {
  return ue.current.useSyncExternalStore(e, n, t);
};
F.useTransition = function() {
  return ue.current.useTransition();
};
F.version = "18.3.1";
Wa.exports = F;
var ba = Wa.exports;
/**
 * @license React
 * react-jsx-runtime.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var vc = ba, kc = Symbol.for("react.element"), wc = Symbol.for("react.fragment"), Sc = Object.prototype.hasOwnProperty, Cc = vc.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner, Ec = { key: !0, ref: !0, __self: !0, __source: !0 };
function eu(e, n, t) {
  var r, l = {}, o = null, i = null;
  t !== void 0 && (o = "" + t), n.key !== void 0 && (o = "" + n.key), n.ref !== void 0 && (i = n.ref);
  for (r in n) Sc.call(n, r) && !Ec.hasOwnProperty(r) && (l[r] = n[r]);
  if (e && e.defaultProps) for (r in n = e.defaultProps, n) l[r] === void 0 && (l[r] = n[r]);
  return { $$typeof: kc, type: e, key: o, ref: i, props: l, _owner: Cc.current };
}
nl.Fragment = wc;
nl.jsx = eu;
nl.jsxs = eu;
Va.exports = nl;
var Fd = Va.exports, nu = { exports: {} }, ke = {}, tu = { exports: {} }, ru = {};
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
    var L = _.length;
    _.push(T);
    e: for (; 0 < L; ) {
      var Q = L - 1 >>> 1, J = _[Q];
      if (0 < l(J, T)) _[Q] = T, _[L] = J, L = Q;
      else break e;
    }
  }
  function t(_) {
    return _.length === 0 ? null : _[0];
  }
  function r(_) {
    if (_.length === 0) return null;
    var T = _[0], L = _.pop();
    if (L !== T) {
      _[0] = L;
      e: for (var Q = 0, J = _.length, bt = J >>> 1; Q < bt; ) {
        var yn = 2 * (Q + 1) - 1, kl = _[yn], vn = yn + 1, er = _[vn];
        if (0 > l(kl, L)) vn < J && 0 > l(er, kl) ? (_[Q] = er, _[vn] = L, Q = vn) : (_[Q] = kl, _[yn] = L, Q = yn);
        else if (vn < J && 0 > l(er, L)) _[Q] = er, _[vn] = L, Q = vn;
        else break e;
      }
    }
    return T;
  }
  function l(_, T) {
    var L = _.sortIndex - T.sortIndex;
    return L !== 0 ? L : _.id - T.id;
  }
  if (typeof performance == "object" && typeof performance.now == "function") {
    var o = performance;
    e.unstable_now = function() {
      return o.now();
    };
  } else {
    var i = Date, a = i.now();
    e.unstable_now = function() {
      return i.now() - a;
    };
  }
  var u = [], f = [], g = 1, m = null, h = 3, k = !1, w = !1, S = !1, U = typeof setTimeout == "function" ? setTimeout : null, d = typeof clearTimeout == "function" ? clearTimeout : null, c = typeof setImmediate < "u" ? setImmediate : null;
  typeof navigator < "u" && navigator.scheduling !== void 0 && navigator.scheduling.isInputPending !== void 0 && navigator.scheduling.isInputPending.bind(navigator.scheduling);
  function p(_) {
    for (var T = t(f); T !== null; ) {
      if (T.callback === null) r(f);
      else if (T.startTime <= _) r(f), T.sortIndex = T.expirationTime, n(u, T);
      else break;
      T = t(f);
    }
  }
  function y(_) {
    if (S = !1, p(_), !w) if (t(u) !== null) w = !0, yl(E);
    else {
      var T = t(f);
      T !== null && vl(y, T.startTime - _);
    }
  }
  function E(_, T) {
    w = !1, S && (S = !1, d(z), z = -1), k = !0;
    var L = h;
    try {
      for (p(T), m = t(u); m !== null && (!(m.expirationTime > T) || _ && !Ne()); ) {
        var Q = m.callback;
        if (typeof Q == "function") {
          m.callback = null, h = m.priorityLevel;
          var J = Q(m.expirationTime <= T);
          T = e.unstable_now(), typeof J == "function" ? m.callback = J : m === t(u) && r(u), p(T);
        } else r(u);
        m = t(u);
      }
      if (m !== null) var bt = !0;
      else {
        var yn = t(f);
        yn !== null && vl(y, yn.startTime - T), bt = !1;
      }
      return bt;
    } finally {
      m = null, h = L, k = !1;
    }
  }
  var x = !1, P = null, z = -1, W = 5, R = -1;
  function Ne() {
    return !(e.unstable_now() - R < W);
  }
  function ut() {
    if (P !== null) {
      var _ = e.unstable_now();
      R = _;
      var T = !0;
      try {
        T = P(!0, _);
      } finally {
        T ? st() : (x = !1, P = null);
      }
    } else x = !1;
  }
  var st;
  if (typeof c == "function") st = function() {
    c(ut);
  };
  else if (typeof MessageChannel < "u") {
    var Oi = new MessageChannel(), tc = Oi.port2;
    Oi.port1.onmessage = ut, st = function() {
      tc.postMessage(null);
    };
  } else st = function() {
    U(ut, 0);
  };
  function yl(_) {
    P = _, x || (x = !0, st());
  }
  function vl(_, T) {
    z = U(function() {
      _(e.unstable_now());
    }, T);
  }
  e.unstable_IdlePriority = 5, e.unstable_ImmediatePriority = 1, e.unstable_LowPriority = 4, e.unstable_NormalPriority = 3, e.unstable_Profiling = null, e.unstable_UserBlockingPriority = 2, e.unstable_cancelCallback = function(_) {
    _.callback = null;
  }, e.unstable_continueExecution = function() {
    w || k || (w = !0, yl(E));
  }, e.unstable_forceFrameRate = function(_) {
    0 > _ || 125 < _ ? console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported") : W = 0 < _ ? Math.floor(1e3 / _) : 5;
  }, e.unstable_getCurrentPriorityLevel = function() {
    return h;
  }, e.unstable_getFirstCallbackNode = function() {
    return t(u);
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
    var L = h;
    h = T;
    try {
      return _();
    } finally {
      h = L;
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
    var L = h;
    h = _;
    try {
      return T();
    } finally {
      h = L;
    }
  }, e.unstable_scheduleCallback = function(_, T, L) {
    var Q = e.unstable_now();
    switch (typeof L == "object" && L !== null ? (L = L.delay, L = typeof L == "number" && 0 < L ? Q + L : Q) : L = Q, _) {
      case 1:
        var J = -1;
        break;
      case 2:
        J = 250;
        break;
      case 5:
        J = 1073741823;
        break;
      case 4:
        J = 1e4;
        break;
      default:
        J = 5e3;
    }
    return J = L + J, _ = { id: g++, callback: T, priorityLevel: _, startTime: L, expirationTime: J, sortIndex: -1 }, L > Q ? (_.sortIndex = L, n(f, _), t(u) === null && _ === t(f) && (S ? (d(z), z = -1) : S = !0, vl(y, L - Q))) : (_.sortIndex = J, n(u, _), w || k || (w = !0, yl(E))), _;
  }, e.unstable_shouldYield = Ne, e.unstable_wrapCallback = function(_) {
    var T = h;
    return function() {
      var L = h;
      h = T;
      try {
        return _.apply(this, arguments);
      } finally {
        h = L;
      }
    };
  };
})(ru);
tu.exports = ru;
var _c = tu.exports;
/**
 * @license React
 * react-dom.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var xc = ba, ve = _c;
function v(e) {
  for (var n = "https://reactjs.org/docs/error-decoder.html?invariant=" + e, t = 1; t < arguments.length; t++) n += "&args[]=" + encodeURIComponent(arguments[t]);
  return "Minified React error #" + e + "; visit " + n + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
}
var lu = /* @__PURE__ */ new Set(), Ft = {};
function Fn(e, n) {
  qn(e, n), qn(e + "Capture", n);
}
function qn(e, n) {
  for (Ft[e] = n, e = 0; e < n.length; e++) lu.add(n[e]);
}
var Qe = !(typeof window > "u" || typeof window.document > "u" || typeof window.document.createElement > "u"), Gl = Object.prototype.hasOwnProperty, Pc = /^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/, ji = {}, Ui = {};
function Nc(e) {
  return Gl.call(Ui, e) ? !0 : Gl.call(ji, e) ? !1 : Pc.test(e) ? Ui[e] = !0 : (ji[e] = !0, !1);
}
function zc(e, n, t, r) {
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
function Tc(e, n, t, r) {
  if (n === null || typeof n > "u" || zc(e, n, t, r)) return !0;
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
function se(e, n, t, r, l, o, i) {
  this.acceptsBooleans = n === 2 || n === 3 || n === 4, this.attributeName = r, this.attributeNamespace = l, this.mustUseProperty = t, this.propertyName = e, this.type = n, this.sanitizeURL = o, this.removeEmptyString = i;
}
var ne = {};
"children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(e) {
  ne[e] = new se(e, 0, !1, e, null, !1, !1);
});
[["acceptCharset", "accept-charset"], ["className", "class"], ["htmlFor", "for"], ["httpEquiv", "http-equiv"]].forEach(function(e) {
  var n = e[0];
  ne[n] = new se(n, 1, !1, e[1], null, !1, !1);
});
["contentEditable", "draggable", "spellCheck", "value"].forEach(function(e) {
  ne[e] = new se(e, 2, !1, e.toLowerCase(), null, !1, !1);
});
["autoReverse", "externalResourcesRequired", "focusable", "preserveAlpha"].forEach(function(e) {
  ne[e] = new se(e, 2, !1, e, null, !1, !1);
});
"allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(e) {
  ne[e] = new se(e, 3, !1, e.toLowerCase(), null, !1, !1);
});
["checked", "multiple", "muted", "selected"].forEach(function(e) {
  ne[e] = new se(e, 3, !0, e, null, !1, !1);
});
["capture", "download"].forEach(function(e) {
  ne[e] = new se(e, 4, !1, e, null, !1, !1);
});
["cols", "rows", "size", "span"].forEach(function(e) {
  ne[e] = new se(e, 6, !1, e, null, !1, !1);
});
["rowSpan", "start"].forEach(function(e) {
  ne[e] = new se(e, 5, !1, e.toLowerCase(), null, !1, !1);
});
var Vo = /[\-:]([a-z])/g;
function Wo(e) {
  return e[1].toUpperCase();
}
"accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(e) {
  var n = e.replace(
    Vo,
    Wo
  );
  ne[n] = new se(n, 1, !1, e, null, !1, !1);
});
"xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(e) {
  var n = e.replace(Vo, Wo);
  ne[n] = new se(n, 1, !1, e, "http://www.w3.org/1999/xlink", !1, !1);
});
["xml:base", "xml:lang", "xml:space"].forEach(function(e) {
  var n = e.replace(Vo, Wo);
  ne[n] = new se(n, 1, !1, e, "http://www.w3.org/XML/1998/namespace", !1, !1);
});
["tabIndex", "crossOrigin"].forEach(function(e) {
  ne[e] = new se(e, 1, !1, e.toLowerCase(), null, !1, !1);
});
ne.xlinkHref = new se("xlinkHref", 1, !1, "xlink:href", "http://www.w3.org/1999/xlink", !0, !1);
["src", "href", "action", "formAction"].forEach(function(e) {
  ne[e] = new se(e, 1, !1, e.toLowerCase(), null, !0, !0);
});
function Qo(e, n, t, r) {
  var l = ne.hasOwnProperty(n) ? ne[n] : null;
  (l !== null ? l.type !== 0 : r || !(2 < n.length) || n[0] !== "o" && n[0] !== "O" || n[1] !== "n" && n[1] !== "N") && (Tc(n, t, l, r) && (t = null), r || l === null ? Nc(n) && (t === null ? e.removeAttribute(n) : e.setAttribute(n, "" + t)) : l.mustUseProperty ? e[l.propertyName] = t === null ? l.type === 3 ? !1 : "" : t : (n = l.attributeName, r = l.attributeNamespace, t === null ? e.removeAttribute(n) : (l = l.type, t = l === 3 || l === 4 && t === !0 ? "" : "" + t, r ? e.setAttributeNS(r, n, t) : e.setAttribute(n, t))));
}
var Xe = xc.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED, tr = Symbol.for("react.element"), Mn = Symbol.for("react.portal"), Dn = Symbol.for("react.fragment"), Go = Symbol.for("react.strict_mode"), Kl = Symbol.for("react.profiler"), ou = Symbol.for("react.provider"), iu = Symbol.for("react.context"), Ko = Symbol.for("react.forward_ref"), Yl = Symbol.for("react.suspense"), Xl = Symbol.for("react.suspense_list"), Yo = Symbol.for("react.memo"), Ze = Symbol.for("react.lazy"), au = Symbol.for("react.offscreen"), Ai = Symbol.iterator;
function ct(e) {
  return e === null || typeof e != "object" ? null : (e = Ai && e[Ai] || e["@@iterator"], typeof e == "function" ? e : null);
}
var $ = Object.assign, Sl;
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
`), o = r.stack.split(`
`), i = l.length - 1, a = o.length - 1; 1 <= i && 0 <= a && l[i] !== o[a]; ) a--;
      for (; 1 <= i && 0 <= a; i--, a--) if (l[i] !== o[a]) {
        if (i !== 1 || a !== 1)
          do
            if (i--, a--, 0 > a || l[i] !== o[a]) {
              var u = `
` + l[i].replace(" at new ", " at ");
              return e.displayName && u.includes("<anonymous>") && (u = u.replace("<anonymous>", e.displayName)), u;
            }
          while (1 <= i && 0 <= a);
        break;
      }
    }
  } finally {
    Cl = !1, Error.prepareStackTrace = t;
  }
  return (e = e ? e.displayName || e.name : "") ? vt(e) : "";
}
function Lc(e) {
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
function Jl(e) {
  if (e == null) return null;
  if (typeof e == "function") return e.displayName || e.name || null;
  if (typeof e == "string") return e;
  switch (e) {
    case Dn:
      return "Fragment";
    case Mn:
      return "Portal";
    case Kl:
      return "Profiler";
    case Go:
      return "StrictMode";
    case Yl:
      return "Suspense";
    case Xl:
      return "SuspenseList";
  }
  if (typeof e == "object") switch (e.$$typeof) {
    case iu:
      return (e.displayName || "Context") + ".Consumer";
    case ou:
      return (e._context.displayName || "Context") + ".Provider";
    case Ko:
      var n = e.render;
      return e = e.displayName, e || (e = n.displayName || n.name || "", e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef"), e;
    case Yo:
      return n = e.displayName || null, n !== null ? n : Jl(e.type) || "Memo";
    case Ze:
      n = e._payload, e = e._init;
      try {
        return Jl(e(n));
      } catch {
      }
  }
  return null;
}
function Fc(e) {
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
      return Jl(n);
    case 8:
      return n === Go ? "StrictMode" : "Mode";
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
function uu(e) {
  var n = e.type;
  return (e = e.nodeName) && e.toLowerCase() === "input" && (n === "checkbox" || n === "radio");
}
function Rc(e) {
  var n = uu(e) ? "checked" : "value", t = Object.getOwnPropertyDescriptor(e.constructor.prototype, n), r = "" + e[n];
  if (!e.hasOwnProperty(n) && typeof t < "u" && typeof t.get == "function" && typeof t.set == "function") {
    var l = t.get, o = t.set;
    return Object.defineProperty(e, n, { configurable: !0, get: function() {
      return l.call(this);
    }, set: function(i) {
      r = "" + i, o.call(this, i);
    } }), Object.defineProperty(e, n, { enumerable: t.enumerable }), { getValue: function() {
      return r;
    }, setValue: function(i) {
      r = "" + i;
    }, stopTracking: function() {
      e._valueTracker = null, delete e[n];
    } };
  }
}
function rr(e) {
  e._valueTracker || (e._valueTracker = Rc(e));
}
function su(e) {
  if (!e) return !1;
  var n = e._valueTracker;
  if (!n) return !0;
  var t = n.getValue(), r = "";
  return e && (r = uu(e) ? e.checked ? "true" : "false" : e.value), e = r, e !== t ? (n.setValue(e), !0) : !1;
}
function Fr(e) {
  if (e = e || (typeof document < "u" ? document : void 0), typeof e > "u") return null;
  try {
    return e.activeElement || e.body;
  } catch {
    return e.body;
  }
}
function Zl(e, n) {
  var t = n.checked;
  return $({}, n, { defaultChecked: void 0, defaultValue: void 0, value: void 0, checked: t ?? e._wrapperState.initialChecked });
}
function Bi(e, n) {
  var t = n.defaultValue == null ? "" : n.defaultValue, r = n.checked != null ? n.checked : n.defaultChecked;
  t = dn(n.value != null ? n.value : t), e._wrapperState = { initialChecked: r, initialValue: t, controlled: n.type === "checkbox" || n.type === "radio" ? n.checked != null : n.value != null };
}
function cu(e, n) {
  n = n.checked, n != null && Qo(e, "checked", n, !1);
}
function ql(e, n) {
  cu(e, n);
  var t = dn(n.value), r = n.type;
  if (t != null) r === "number" ? (t === 0 && e.value === "" || e.value != t) && (e.value = "" + t) : e.value !== "" + t && (e.value = "" + t);
  else if (r === "submit" || r === "reset") {
    e.removeAttribute("value");
    return;
  }
  n.hasOwnProperty("value") ? bl(e, n.type, t) : n.hasOwnProperty("defaultValue") && bl(e, n.type, dn(n.defaultValue)), n.checked == null && n.defaultChecked != null && (e.defaultChecked = !!n.defaultChecked);
}
function Hi(e, n, t) {
  if (n.hasOwnProperty("value") || n.hasOwnProperty("defaultValue")) {
    var r = n.type;
    if (!(r !== "submit" && r !== "reset" || n.value !== void 0 && n.value !== null)) return;
    n = "" + e._wrapperState.initialValue, t || n === e.value || (e.value = n), e.defaultValue = n;
  }
  t = e.name, t !== "" && (e.name = ""), e.defaultChecked = !!e._wrapperState.initialChecked, t !== "" && (e.name = t);
}
function bl(e, n, t) {
  (n !== "number" || Fr(e.ownerDocument) !== e) && (t == null ? e.defaultValue = "" + e._wrapperState.initialValue : e.defaultValue !== "" + t && (e.defaultValue = "" + t));
}
var kt = Array.isArray;
function Gn(e, n, t, r) {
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
function eo(e, n) {
  if (n.dangerouslySetInnerHTML != null) throw Error(v(91));
  return $({}, n, { value: void 0, defaultValue: void 0, children: "" + e._wrapperState.initialValue });
}
function $i(e, n) {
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
function fu(e, n) {
  var t = dn(n.value), r = dn(n.defaultValue);
  t != null && (t = "" + t, t !== e.value && (e.value = t), n.defaultValue == null && e.defaultValue !== t && (e.defaultValue = t)), r != null && (e.defaultValue = "" + r);
}
function Vi(e) {
  var n = e.textContent;
  n === e._wrapperState.initialValue && n !== "" && n !== null && (e.value = n);
}
function du(e) {
  switch (e) {
    case "svg":
      return "http://www.w3.org/2000/svg";
    case "math":
      return "http://www.w3.org/1998/Math/MathML";
    default:
      return "http://www.w3.org/1999/xhtml";
  }
}
function no(e, n) {
  return e == null || e === "http://www.w3.org/1999/xhtml" ? du(n) : e === "http://www.w3.org/2000/svg" && n === "foreignObject" ? "http://www.w3.org/1999/xhtml" : e;
}
var lr, pu = function(e) {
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
}, Oc = ["Webkit", "ms", "Moz", "O"];
Object.keys(Ct).forEach(function(e) {
  Oc.forEach(function(n) {
    n = n + e.charAt(0).toUpperCase() + e.substring(1), Ct[n] = Ct[e];
  });
});
function hu(e, n, t) {
  return n == null || typeof n == "boolean" || n === "" ? "" : t || typeof n != "number" || n === 0 || Ct.hasOwnProperty(e) && Ct[e] ? ("" + n).trim() : n + "px";
}
function mu(e, n) {
  e = e.style;
  for (var t in n) if (n.hasOwnProperty(t)) {
    var r = t.indexOf("--") === 0, l = hu(t, n[t], r);
    t === "float" && (t = "cssFloat"), r ? e.setProperty(t, l) : e[t] = l;
  }
}
var Mc = $({ menuitem: !0 }, { area: !0, base: !0, br: !0, col: !0, embed: !0, hr: !0, img: !0, input: !0, keygen: !0, link: !0, meta: !0, param: !0, source: !0, track: !0, wbr: !0 });
function to(e, n) {
  if (n) {
    if (Mc[e] && (n.children != null || n.dangerouslySetInnerHTML != null)) throw Error(v(137, e));
    if (n.dangerouslySetInnerHTML != null) {
      if (n.children != null) throw Error(v(60));
      if (typeof n.dangerouslySetInnerHTML != "object" || !("__html" in n.dangerouslySetInnerHTML)) throw Error(v(61));
    }
    if (n.style != null && typeof n.style != "object") throw Error(v(62));
  }
}
function ro(e, n) {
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
var lo = null;
function Xo(e) {
  return e = e.target || e.srcElement || window, e.correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
}
var oo = null, Kn = null, Yn = null;
function Wi(e) {
  if (e = Zt(e)) {
    if (typeof oo != "function") throw Error(v(280));
    var n = e.stateNode;
    n && (n = il(n), oo(e.stateNode, e.type, n));
  }
}
function gu(e) {
  Kn ? Yn ? Yn.push(e) : Yn = [e] : Kn = e;
}
function yu() {
  if (Kn) {
    var e = Kn, n = Yn;
    if (Yn = Kn = null, Wi(e), n) for (e = 0; e < n.length; e++) Wi(n[e]);
  }
}
function vu(e, n) {
  return e(n);
}
function ku() {
}
var _l = !1;
function wu(e, n, t) {
  if (_l) return e(n, t);
  _l = !0;
  try {
    return vu(e, n, t);
  } finally {
    _l = !1, (Kn !== null || Yn !== null) && (ku(), yu());
  }
}
function Ot(e, n) {
  var t = e.stateNode;
  if (t === null) return null;
  var r = il(t);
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
var io = !1;
if (Qe) try {
  var ft = {};
  Object.defineProperty(ft, "passive", { get: function() {
    io = !0;
  } }), window.addEventListener("test", ft, ft), window.removeEventListener("test", ft, ft);
} catch {
  io = !1;
}
function Dc(e, n, t, r, l, o, i, a, u) {
  var f = Array.prototype.slice.call(arguments, 3);
  try {
    n.apply(t, f);
  } catch (g) {
    this.onError(g);
  }
}
var Et = !1, Rr = null, Or = !1, ao = null, Ic = { onError: function(e) {
  Et = !0, Rr = e;
} };
function jc(e, n, t, r, l, o, i, a, u) {
  Et = !1, Rr = null, Dc.apply(Ic, arguments);
}
function Uc(e, n, t, r, l, o, i, a, u) {
  if (jc.apply(this, arguments), Et) {
    if (Et) {
      var f = Rr;
      Et = !1, Rr = null;
    } else throw Error(v(198));
    Or || (Or = !0, ao = f);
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
function Su(e) {
  if (e.tag === 13) {
    var n = e.memoizedState;
    if (n === null && (e = e.alternate, e !== null && (n = e.memoizedState)), n !== null) return n.dehydrated;
  }
  return null;
}
function Qi(e) {
  if (Rn(e) !== e) throw Error(v(188));
}
function Ac(e) {
  var n = e.alternate;
  if (!n) {
    if (n = Rn(e), n === null) throw Error(v(188));
    return n !== e ? null : e;
  }
  for (var t = e, r = n; ; ) {
    var l = t.return;
    if (l === null) break;
    var o = l.alternate;
    if (o === null) {
      if (r = l.return, r !== null) {
        t = r;
        continue;
      }
      break;
    }
    if (l.child === o.child) {
      for (o = l.child; o; ) {
        if (o === t) return Qi(l), e;
        if (o === r) return Qi(l), n;
        o = o.sibling;
      }
      throw Error(v(188));
    }
    if (t.return !== r.return) t = l, r = o;
    else {
      for (var i = !1, a = l.child; a; ) {
        if (a === t) {
          i = !0, t = l, r = o;
          break;
        }
        if (a === r) {
          i = !0, r = l, t = o;
          break;
        }
        a = a.sibling;
      }
      if (!i) {
        for (a = o.child; a; ) {
          if (a === t) {
            i = !0, t = o, r = l;
            break;
          }
          if (a === r) {
            i = !0, r = o, t = l;
            break;
          }
          a = a.sibling;
        }
        if (!i) throw Error(v(189));
      }
    }
    if (t.alternate !== r) throw Error(v(190));
  }
  if (t.tag !== 3) throw Error(v(188));
  return t.stateNode.current === t ? e : n;
}
function Cu(e) {
  return e = Ac(e), e !== null ? Eu(e) : null;
}
function Eu(e) {
  if (e.tag === 5 || e.tag === 6) return e;
  for (e = e.child; e !== null; ) {
    var n = Eu(e);
    if (n !== null) return n;
    e = e.sibling;
  }
  return null;
}
var _u = ve.unstable_scheduleCallback, Gi = ve.unstable_cancelCallback, Bc = ve.unstable_shouldYield, Hc = ve.unstable_requestPaint, G = ve.unstable_now, $c = ve.unstable_getCurrentPriorityLevel, Jo = ve.unstable_ImmediatePriority, xu = ve.unstable_UserBlockingPriority, Mr = ve.unstable_NormalPriority, Vc = ve.unstable_LowPriority, Pu = ve.unstable_IdlePriority, tl = null, Ue = null;
function Wc(e) {
  if (Ue && typeof Ue.onCommitFiberRoot == "function") try {
    Ue.onCommitFiberRoot(tl, e, void 0, (e.current.flags & 128) === 128);
  } catch {
  }
}
var Re = Math.clz32 ? Math.clz32 : Kc, Qc = Math.log, Gc = Math.LN2;
function Kc(e) {
  return e >>>= 0, e === 0 ? 32 : 31 - (Qc(e) / Gc | 0) | 0;
}
var or = 64, ir = 4194304;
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
function Dr(e, n) {
  var t = e.pendingLanes;
  if (t === 0) return 0;
  var r = 0, l = e.suspendedLanes, o = e.pingedLanes, i = t & 268435455;
  if (i !== 0) {
    var a = i & ~l;
    a !== 0 ? r = wt(a) : (o &= i, o !== 0 && (r = wt(o)));
  } else i = t & ~l, i !== 0 ? r = wt(i) : o !== 0 && (r = wt(o));
  if (r === 0) return 0;
  if (n !== 0 && n !== r && !(n & l) && (l = r & -r, o = n & -n, l >= o || l === 16 && (o & 4194240) !== 0)) return n;
  if (r & 4 && (r |= t & 16), n = e.entangledLanes, n !== 0) for (e = e.entanglements, n &= r; 0 < n; ) t = 31 - Re(n), l = 1 << t, r |= e[t], n &= ~l;
  return r;
}
function Yc(e, n) {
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
function Xc(e, n) {
  for (var t = e.suspendedLanes, r = e.pingedLanes, l = e.expirationTimes, o = e.pendingLanes; 0 < o; ) {
    var i = 31 - Re(o), a = 1 << i, u = l[i];
    u === -1 ? (!(a & t) || a & r) && (l[i] = Yc(a, n)) : u <= n && (e.expiredLanes |= a), o &= ~a;
  }
}
function uo(e) {
  return e = e.pendingLanes & -1073741825, e !== 0 ? e : e & 1073741824 ? 1073741824 : 0;
}
function Nu() {
  var e = or;
  return or <<= 1, !(or & 4194240) && (or = 64), e;
}
function xl(e) {
  for (var n = [], t = 0; 31 > t; t++) n.push(e);
  return n;
}
function Xt(e, n, t) {
  e.pendingLanes |= n, n !== 536870912 && (e.suspendedLanes = 0, e.pingedLanes = 0), e = e.eventTimes, n = 31 - Re(n), e[n] = t;
}
function Jc(e, n) {
  var t = e.pendingLanes & ~n;
  e.pendingLanes = n, e.suspendedLanes = 0, e.pingedLanes = 0, e.expiredLanes &= n, e.mutableReadLanes &= n, e.entangledLanes &= n, n = e.entanglements;
  var r = e.eventTimes;
  for (e = e.expirationTimes; 0 < t; ) {
    var l = 31 - Re(t), o = 1 << l;
    n[l] = 0, r[l] = -1, e[l] = -1, t &= ~o;
  }
}
function Zo(e, n) {
  var t = e.entangledLanes |= n;
  for (e = e.entanglements; t; ) {
    var r = 31 - Re(t), l = 1 << r;
    l & n | e[r] & n && (e[r] |= n), t &= ~l;
  }
}
var M = 0;
function zu(e) {
  return e &= -e, 1 < e ? 4 < e ? e & 268435455 ? 16 : 536870912 : 4 : 1;
}
var Tu, qo, Lu, Fu, Ru, so = !1, ar = [], rn = null, ln = null, on = null, Mt = /* @__PURE__ */ new Map(), Dt = /* @__PURE__ */ new Map(), be = [], Zc = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset submit".split(" ");
function Ki(e, n) {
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
      Mt.delete(n.pointerId);
      break;
    case "gotpointercapture":
    case "lostpointercapture":
      Dt.delete(n.pointerId);
  }
}
function dt(e, n, t, r, l, o) {
  return e === null || e.nativeEvent !== o ? (e = { blockedOn: n, domEventName: t, eventSystemFlags: r, nativeEvent: o, targetContainers: [l] }, n !== null && (n = Zt(n), n !== null && qo(n)), e) : (e.eventSystemFlags |= r, n = e.targetContainers, l !== null && n.indexOf(l) === -1 && n.push(l), e);
}
function qc(e, n, t, r, l) {
  switch (n) {
    case "focusin":
      return rn = dt(rn, e, n, t, r, l), !0;
    case "dragenter":
      return ln = dt(ln, e, n, t, r, l), !0;
    case "mouseover":
      return on = dt(on, e, n, t, r, l), !0;
    case "pointerover":
      var o = l.pointerId;
      return Mt.set(o, dt(Mt.get(o) || null, e, n, t, r, l)), !0;
    case "gotpointercapture":
      return o = l.pointerId, Dt.set(o, dt(Dt.get(o) || null, e, n, t, r, l)), !0;
  }
  return !1;
}
function Ou(e) {
  var n = Sn(e.target);
  if (n !== null) {
    var t = Rn(n);
    if (t !== null) {
      if (n = t.tag, n === 13) {
        if (n = Su(t), n !== null) {
          e.blockedOn = n, Ru(e.priority, function() {
            Lu(t);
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
    var t = co(e.domEventName, e.eventSystemFlags, n[0], e.nativeEvent);
    if (t === null) {
      t = e.nativeEvent;
      var r = new t.constructor(t.type, t);
      lo = r, t.target.dispatchEvent(r), lo = null;
    } else return n = Zt(t), n !== null && qo(n), e.blockedOn = t, !1;
    n.shift();
  }
  return !0;
}
function Yi(e, n, t) {
  Sr(e) && t.delete(n);
}
function bc() {
  so = !1, rn !== null && Sr(rn) && (rn = null), ln !== null && Sr(ln) && (ln = null), on !== null && Sr(on) && (on = null), Mt.forEach(Yi), Dt.forEach(Yi);
}
function pt(e, n) {
  e.blockedOn === n && (e.blockedOn = null, so || (so = !0, ve.unstable_scheduleCallback(ve.unstable_NormalPriority, bc)));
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
  for (rn !== null && pt(rn, e), ln !== null && pt(ln, e), on !== null && pt(on, e), Mt.forEach(n), Dt.forEach(n), t = 0; t < be.length; t++) r = be[t], r.blockedOn === e && (r.blockedOn = null);
  for (; 0 < be.length && (t = be[0], t.blockedOn === null); ) Ou(t), t.blockedOn === null && be.shift();
}
var Xn = Xe.ReactCurrentBatchConfig, Ir = !0;
function ef(e, n, t, r) {
  var l = M, o = Xn.transition;
  Xn.transition = null;
  try {
    M = 1, bo(e, n, t, r);
  } finally {
    M = l, Xn.transition = o;
  }
}
function nf(e, n, t, r) {
  var l = M, o = Xn.transition;
  Xn.transition = null;
  try {
    M = 4, bo(e, n, t, r);
  } finally {
    M = l, Xn.transition = o;
  }
}
function bo(e, n, t, r) {
  if (Ir) {
    var l = co(e, n, t, r);
    if (l === null) Dl(e, n, r, jr, t), Ki(e, r);
    else if (qc(l, e, n, t, r)) r.stopPropagation();
    else if (Ki(e, r), n & 4 && -1 < Zc.indexOf(e)) {
      for (; l !== null; ) {
        var o = Zt(l);
        if (o !== null && Tu(o), o = co(e, n, t, r), o === null && Dl(e, n, r, jr, t), o === l) break;
        l = o;
      }
      l !== null && r.stopPropagation();
    } else Dl(e, n, r, null, t);
  }
}
var jr = null;
function co(e, n, t, r) {
  if (jr = null, e = Xo(r), e = Sn(e), e !== null) if (n = Rn(e), n === null) e = null;
  else if (t = n.tag, t === 13) {
    if (e = Su(n), e !== null) return e;
    e = null;
  } else if (t === 3) {
    if (n.stateNode.current.memoizedState.isDehydrated) return n.tag === 3 ? n.stateNode.containerInfo : null;
    e = null;
  } else n !== e && (e = null);
  return jr = e, null;
}
function Mu(e) {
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
      switch ($c()) {
        case Jo:
          return 1;
        case xu:
          return 4;
        case Mr:
        case Vc:
          return 16;
        case Pu:
          return 536870912;
        default:
          return 16;
      }
    default:
      return 16;
  }
}
var nn = null, ei = null, Cr = null;
function Du() {
  if (Cr) return Cr;
  var e, n = ei, t = n.length, r, l = "value" in nn ? nn.value : nn.textContent, o = l.length;
  for (e = 0; e < t && n[e] === l[e]; e++) ;
  var i = t - e;
  for (r = 1; r <= i && n[t - r] === l[o - r]; r++) ;
  return Cr = l.slice(e, 1 < r ? 1 - r : void 0);
}
function Er(e) {
  var n = e.keyCode;
  return "charCode" in e ? (e = e.charCode, e === 0 && n === 13 && (e = 13)) : e = n, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
}
function ur() {
  return !0;
}
function Xi() {
  return !1;
}
function we(e) {
  function n(t, r, l, o, i) {
    this._reactName = t, this._targetInst = l, this.type = r, this.nativeEvent = o, this.target = i, this.currentTarget = null;
    for (var a in e) e.hasOwnProperty(a) && (t = e[a], this[a] = t ? t(o) : o[a]);
    return this.isDefaultPrevented = (o.defaultPrevented != null ? o.defaultPrevented : o.returnValue === !1) ? ur : Xi, this.isPropagationStopped = Xi, this;
  }
  return $(n.prototype, { preventDefault: function() {
    this.defaultPrevented = !0;
    var t = this.nativeEvent;
    t && (t.preventDefault ? t.preventDefault() : typeof t.returnValue != "unknown" && (t.returnValue = !1), this.isDefaultPrevented = ur);
  }, stopPropagation: function() {
    var t = this.nativeEvent;
    t && (t.stopPropagation ? t.stopPropagation() : typeof t.cancelBubble != "unknown" && (t.cancelBubble = !0), this.isPropagationStopped = ur);
  }, persist: function() {
  }, isPersistent: ur }), n;
}
var it = { eventPhase: 0, bubbles: 0, cancelable: 0, timeStamp: function(e) {
  return e.timeStamp || Date.now();
}, defaultPrevented: 0, isTrusted: 0 }, ni = we(it), Jt = $({}, it, { view: 0, detail: 0 }), tf = we(Jt), Pl, Nl, ht, rl = $({}, Jt, { screenX: 0, screenY: 0, clientX: 0, clientY: 0, pageX: 0, pageY: 0, ctrlKey: 0, shiftKey: 0, altKey: 0, metaKey: 0, getModifierState: ti, button: 0, buttons: 0, relatedTarget: function(e) {
  return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget;
}, movementX: function(e) {
  return "movementX" in e ? e.movementX : (e !== ht && (ht && e.type === "mousemove" ? (Pl = e.screenX - ht.screenX, Nl = e.screenY - ht.screenY) : Nl = Pl = 0, ht = e), Pl);
}, movementY: function(e) {
  return "movementY" in e ? e.movementY : Nl;
} }), Ji = we(rl), rf = $({}, rl, { dataTransfer: 0 }), lf = we(rf), of = $({}, Jt, { relatedTarget: 0 }), zl = we(of), af = $({}, it, { animationName: 0, elapsedTime: 0, pseudoElement: 0 }), uf = we(af), sf = $({}, it, { clipboardData: function(e) {
  return "clipboardData" in e ? e.clipboardData : window.clipboardData;
} }), cf = we(sf), ff = $({}, it, { data: 0 }), Zi = we(ff), df = {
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
}, pf = {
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
}, hf = { Alt: "altKey", Control: "ctrlKey", Meta: "metaKey", Shift: "shiftKey" };
function mf(e) {
  var n = this.nativeEvent;
  return n.getModifierState ? n.getModifierState(e) : (e = hf[e]) ? !!n[e] : !1;
}
function ti() {
  return mf;
}
var gf = $({}, Jt, { key: function(e) {
  if (e.key) {
    var n = df[e.key] || e.key;
    if (n !== "Unidentified") return n;
  }
  return e.type === "keypress" ? (e = Er(e), e === 13 ? "Enter" : String.fromCharCode(e)) : e.type === "keydown" || e.type === "keyup" ? pf[e.keyCode] || "Unidentified" : "";
}, code: 0, location: 0, ctrlKey: 0, shiftKey: 0, altKey: 0, metaKey: 0, repeat: 0, locale: 0, getModifierState: ti, charCode: function(e) {
  return e.type === "keypress" ? Er(e) : 0;
}, keyCode: function(e) {
  return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
}, which: function(e) {
  return e.type === "keypress" ? Er(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
} }), yf = we(gf), vf = $({}, rl, { pointerId: 0, width: 0, height: 0, pressure: 0, tangentialPressure: 0, tiltX: 0, tiltY: 0, twist: 0, pointerType: 0, isPrimary: 0 }), qi = we(vf), kf = $({}, Jt, { touches: 0, targetTouches: 0, changedTouches: 0, altKey: 0, metaKey: 0, ctrlKey: 0, shiftKey: 0, getModifierState: ti }), wf = we(kf), Sf = $({}, it, { propertyName: 0, elapsedTime: 0, pseudoElement: 0 }), Cf = we(Sf), Ef = $({}, rl, {
  deltaX: function(e) {
    return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
  },
  deltaY: function(e) {
    return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
  },
  deltaZ: 0,
  deltaMode: 0
}), _f = we(Ef), xf = [9, 13, 27, 32], ri = Qe && "CompositionEvent" in window, _t = null;
Qe && "documentMode" in document && (_t = document.documentMode);
var Pf = Qe && "TextEvent" in window && !_t, Iu = Qe && (!ri || _t && 8 < _t && 11 >= _t), bi = " ", ea = !1;
function ju(e, n) {
  switch (e) {
    case "keyup":
      return xf.indexOf(n.keyCode) !== -1;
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
function Uu(e) {
  return e = e.detail, typeof e == "object" && "data" in e ? e.data : null;
}
var In = !1;
function Nf(e, n) {
  switch (e) {
    case "compositionend":
      return Uu(n);
    case "keypress":
      return n.which !== 32 ? null : (ea = !0, bi);
    case "textInput":
      return e = n.data, e === bi && ea ? null : e;
    default:
      return null;
  }
}
function zf(e, n) {
  if (In) return e === "compositionend" || !ri && ju(e, n) ? (e = Du(), Cr = ei = nn = null, In = !1, e) : null;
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
      return Iu && n.locale !== "ko" ? null : n.data;
    default:
      return null;
  }
}
var Tf = { color: !0, date: !0, datetime: !0, "datetime-local": !0, email: !0, month: !0, number: !0, password: !0, range: !0, search: !0, tel: !0, text: !0, time: !0, url: !0, week: !0 };
function na(e) {
  var n = e && e.nodeName && e.nodeName.toLowerCase();
  return n === "input" ? !!Tf[e.type] : n === "textarea";
}
function Au(e, n, t, r) {
  gu(r), n = Ur(n, "onChange"), 0 < n.length && (t = new ni("onChange", "change", null, t, r), e.push({ event: t, listeners: n }));
}
var xt = null, jt = null;
function Lf(e) {
  Ju(e, 0);
}
function ll(e) {
  var n = An(e);
  if (su(n)) return e;
}
function Ff(e, n) {
  if (e === "change") return n;
}
var Bu = !1;
if (Qe) {
  var Tl;
  if (Qe) {
    var Ll = "oninput" in document;
    if (!Ll) {
      var ta = document.createElement("div");
      ta.setAttribute("oninput", "return;"), Ll = typeof ta.oninput == "function";
    }
    Tl = Ll;
  } else Tl = !1;
  Bu = Tl && (!document.documentMode || 9 < document.documentMode);
}
function ra() {
  xt && (xt.detachEvent("onpropertychange", Hu), jt = xt = null);
}
function Hu(e) {
  if (e.propertyName === "value" && ll(jt)) {
    var n = [];
    Au(n, jt, e, Xo(e)), wu(Lf, n);
  }
}
function Rf(e, n, t) {
  e === "focusin" ? (ra(), xt = n, jt = t, xt.attachEvent("onpropertychange", Hu)) : e === "focusout" && ra();
}
function Of(e) {
  if (e === "selectionchange" || e === "keyup" || e === "keydown") return ll(jt);
}
function Mf(e, n) {
  if (e === "click") return ll(n);
}
function Df(e, n) {
  if (e === "input" || e === "change") return ll(n);
}
function If(e, n) {
  return e === n && (e !== 0 || 1 / e === 1 / n) || e !== e && n !== n;
}
var Me = typeof Object.is == "function" ? Object.is : If;
function Ut(e, n) {
  if (Me(e, n)) return !0;
  if (typeof e != "object" || e === null || typeof n != "object" || n === null) return !1;
  var t = Object.keys(e), r = Object.keys(n);
  if (t.length !== r.length) return !1;
  for (r = 0; r < t.length; r++) {
    var l = t[r];
    if (!Gl.call(n, l) || !Me(e[l], n[l])) return !1;
  }
  return !0;
}
function la(e) {
  for (; e && e.firstChild; ) e = e.firstChild;
  return e;
}
function oa(e, n) {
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
function $u(e, n) {
  return e && n ? e === n ? !0 : e && e.nodeType === 3 ? !1 : n && n.nodeType === 3 ? $u(e, n.parentNode) : "contains" in e ? e.contains(n) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(n) & 16) : !1 : !1;
}
function Vu() {
  for (var e = window, n = Fr(); n instanceof e.HTMLIFrameElement; ) {
    try {
      var t = typeof n.contentWindow.location.href == "string";
    } catch {
      t = !1;
    }
    if (t) e = n.contentWindow;
    else break;
    n = Fr(e.document);
  }
  return n;
}
function li(e) {
  var n = e && e.nodeName && e.nodeName.toLowerCase();
  return n && (n === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || n === "textarea" || e.contentEditable === "true");
}
function jf(e) {
  var n = Vu(), t = e.focusedElem, r = e.selectionRange;
  if (n !== t && t && t.ownerDocument && $u(t.ownerDocument.documentElement, t)) {
    if (r !== null && li(t)) {
      if (n = r.start, e = r.end, e === void 0 && (e = n), "selectionStart" in t) t.selectionStart = n, t.selectionEnd = Math.min(e, t.value.length);
      else if (e = (n = t.ownerDocument || document) && n.defaultView || window, e.getSelection) {
        e = e.getSelection();
        var l = t.textContent.length, o = Math.min(r.start, l);
        r = r.end === void 0 ? o : Math.min(r.end, l), !e.extend && o > r && (l = r, r = o, o = l), l = oa(t, o);
        var i = oa(
          t,
          r
        );
        l && i && (e.rangeCount !== 1 || e.anchorNode !== l.node || e.anchorOffset !== l.offset || e.focusNode !== i.node || e.focusOffset !== i.offset) && (n = n.createRange(), n.setStart(l.node, l.offset), e.removeAllRanges(), o > r ? (e.addRange(n), e.extend(i.node, i.offset)) : (n.setEnd(i.node, i.offset), e.addRange(n)));
      }
    }
    for (n = [], e = t; e = e.parentNode; ) e.nodeType === 1 && n.push({ element: e, left: e.scrollLeft, top: e.scrollTop });
    for (typeof t.focus == "function" && t.focus(), t = 0; t < n.length; t++) e = n[t], e.element.scrollLeft = e.left, e.element.scrollTop = e.top;
  }
}
var Uf = Qe && "documentMode" in document && 11 >= document.documentMode, jn = null, fo = null, Pt = null, po = !1;
function ia(e, n, t) {
  var r = t.window === t ? t.document : t.nodeType === 9 ? t : t.ownerDocument;
  po || jn == null || jn !== Fr(r) || (r = jn, "selectionStart" in r && li(r) ? r = { start: r.selectionStart, end: r.selectionEnd } : (r = (r.ownerDocument && r.ownerDocument.defaultView || window).getSelection(), r = { anchorNode: r.anchorNode, anchorOffset: r.anchorOffset, focusNode: r.focusNode, focusOffset: r.focusOffset }), Pt && Ut(Pt, r) || (Pt = r, r = Ur(fo, "onSelect"), 0 < r.length && (n = new ni("onSelect", "select", null, n, t), e.push({ event: n, listeners: r }), n.target = jn)));
}
function sr(e, n) {
  var t = {};
  return t[e.toLowerCase()] = n.toLowerCase(), t["Webkit" + e] = "webkit" + n, t["Moz" + e] = "moz" + n, t;
}
var Un = { animationend: sr("Animation", "AnimationEnd"), animationiteration: sr("Animation", "AnimationIteration"), animationstart: sr("Animation", "AnimationStart"), transitionend: sr("Transition", "TransitionEnd") }, Fl = {}, Wu = {};
Qe && (Wu = document.createElement("div").style, "AnimationEvent" in window || (delete Un.animationend.animation, delete Un.animationiteration.animation, delete Un.animationstart.animation), "TransitionEvent" in window || delete Un.transitionend.transition);
function ol(e) {
  if (Fl[e]) return Fl[e];
  if (!Un[e]) return e;
  var n = Un[e], t;
  for (t in n) if (n.hasOwnProperty(t) && t in Wu) return Fl[e] = n[t];
  return e;
}
var Qu = ol("animationend"), Gu = ol("animationiteration"), Ku = ol("animationstart"), Yu = ol("transitionend"), Xu = /* @__PURE__ */ new Map(), aa = "abort auxClick cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");
function hn(e, n) {
  Xu.set(e, n), Fn(n, [e]);
}
for (var Rl = 0; Rl < aa.length; Rl++) {
  var Ol = aa[Rl], Af = Ol.toLowerCase(), Bf = Ol[0].toUpperCase() + Ol.slice(1);
  hn(Af, "on" + Bf);
}
hn(Qu, "onAnimationEnd");
hn(Gu, "onAnimationIteration");
hn(Ku, "onAnimationStart");
hn("dblclick", "onDoubleClick");
hn("focusin", "onFocus");
hn("focusout", "onBlur");
hn(Yu, "onTransitionEnd");
qn("onMouseEnter", ["mouseout", "mouseover"]);
qn("onMouseLeave", ["mouseout", "mouseover"]);
qn("onPointerEnter", ["pointerout", "pointerover"]);
qn("onPointerLeave", ["pointerout", "pointerover"]);
Fn("onChange", "change click focusin focusout input keydown keyup selectionchange".split(" "));
Fn("onSelect", "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" "));
Fn("onBeforeInput", ["compositionend", "keypress", "textInput", "paste"]);
Fn("onCompositionEnd", "compositionend focusout keydown keypress keyup mousedown".split(" "));
Fn("onCompositionStart", "compositionstart focusout keydown keypress keyup mousedown".split(" "));
Fn("onCompositionUpdate", "compositionupdate focusout keydown keypress keyup mousedown".split(" "));
var St = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "), Hf = new Set("cancel close invalid load scroll toggle".split(" ").concat(St));
function ua(e, n, t) {
  var r = e.type || "unknown-event";
  e.currentTarget = t, Uc(r, n, void 0, e), e.currentTarget = null;
}
function Ju(e, n) {
  n = (n & 4) !== 0;
  for (var t = 0; t < e.length; t++) {
    var r = e[t], l = r.event;
    r = r.listeners;
    e: {
      var o = void 0;
      if (n) for (var i = r.length - 1; 0 <= i; i--) {
        var a = r[i], u = a.instance, f = a.currentTarget;
        if (a = a.listener, u !== o && l.isPropagationStopped()) break e;
        ua(l, a, f), o = u;
      }
      else for (i = 0; i < r.length; i++) {
        if (a = r[i], u = a.instance, f = a.currentTarget, a = a.listener, u !== o && l.isPropagationStopped()) break e;
        ua(l, a, f), o = u;
      }
    }
  }
  if (Or) throw e = ao, Or = !1, ao = null, e;
}
function I(e, n) {
  var t = n[vo];
  t === void 0 && (t = n[vo] = /* @__PURE__ */ new Set());
  var r = e + "__bubble";
  t.has(r) || (Zu(n, e, 2, !1), t.add(r));
}
function Ml(e, n, t) {
  var r = 0;
  n && (r |= 4), Zu(t, e, r, n);
}
var cr = "_reactListening" + Math.random().toString(36).slice(2);
function At(e) {
  if (!e[cr]) {
    e[cr] = !0, lu.forEach(function(t) {
      t !== "selectionchange" && (Hf.has(t) || Ml(t, !1, e), Ml(t, !0, e));
    });
    var n = e.nodeType === 9 ? e : e.ownerDocument;
    n === null || n[cr] || (n[cr] = !0, Ml("selectionchange", !1, n));
  }
}
function Zu(e, n, t, r) {
  switch (Mu(n)) {
    case 1:
      var l = ef;
      break;
    case 4:
      l = nf;
      break;
    default:
      l = bo;
  }
  t = l.bind(null, n, t, e), l = void 0, !io || n !== "touchstart" && n !== "touchmove" && n !== "wheel" || (l = !0), r ? l !== void 0 ? e.addEventListener(n, t, { capture: !0, passive: l }) : e.addEventListener(n, t, !0) : l !== void 0 ? e.addEventListener(n, t, { passive: l }) : e.addEventListener(n, t, !1);
}
function Dl(e, n, t, r, l) {
  var o = r;
  if (!(n & 1) && !(n & 2) && r !== null) e: for (; ; ) {
    if (r === null) return;
    var i = r.tag;
    if (i === 3 || i === 4) {
      var a = r.stateNode.containerInfo;
      if (a === l || a.nodeType === 8 && a.parentNode === l) break;
      if (i === 4) for (i = r.return; i !== null; ) {
        var u = i.tag;
        if ((u === 3 || u === 4) && (u = i.stateNode.containerInfo, u === l || u.nodeType === 8 && u.parentNode === l)) return;
        i = i.return;
      }
      for (; a !== null; ) {
        if (i = Sn(a), i === null) return;
        if (u = i.tag, u === 5 || u === 6) {
          r = o = i;
          continue e;
        }
        a = a.parentNode;
      }
    }
    r = r.return;
  }
  wu(function() {
    var f = o, g = Xo(t), m = [];
    e: {
      var h = Xu.get(e);
      if (h !== void 0) {
        var k = ni, w = e;
        switch (e) {
          case "keypress":
            if (Er(t) === 0) break e;
          case "keydown":
          case "keyup":
            k = yf;
            break;
          case "focusin":
            w = "focus", k = zl;
            break;
          case "focusout":
            w = "blur", k = zl;
            break;
          case "beforeblur":
          case "afterblur":
            k = zl;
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
            k = Ji;
            break;
          case "drag":
          case "dragend":
          case "dragenter":
          case "dragexit":
          case "dragleave":
          case "dragover":
          case "dragstart":
          case "drop":
            k = lf;
            break;
          case "touchcancel":
          case "touchend":
          case "touchmove":
          case "touchstart":
            k = wf;
            break;
          case Qu:
          case Gu:
          case Ku:
            k = uf;
            break;
          case Yu:
            k = Cf;
            break;
          case "scroll":
            k = tf;
            break;
          case "wheel":
            k = _f;
            break;
          case "copy":
          case "cut":
          case "paste":
            k = cf;
            break;
          case "gotpointercapture":
          case "lostpointercapture":
          case "pointercancel":
          case "pointerdown":
          case "pointermove":
          case "pointerout":
          case "pointerover":
          case "pointerup":
            k = qi;
        }
        var S = (n & 4) !== 0, U = !S && e === "scroll", d = S ? h !== null ? h + "Capture" : null : h;
        S = [];
        for (var c = f, p; c !== null; ) {
          p = c;
          var y = p.stateNode;
          if (p.tag === 5 && y !== null && (p = y, d !== null && (y = Ot(c, d), y != null && S.push(Bt(c, y, p)))), U) break;
          c = c.return;
        }
        0 < S.length && (h = new k(h, w, null, t, g), m.push({ event: h, listeners: S }));
      }
    }
    if (!(n & 7)) {
      e: {
        if (h = e === "mouseover" || e === "pointerover", k = e === "mouseout" || e === "pointerout", h && t !== lo && (w = t.relatedTarget || t.fromElement) && (Sn(w) || w[Ge])) break e;
        if ((k || h) && (h = g.window === g ? g : (h = g.ownerDocument) ? h.defaultView || h.parentWindow : window, k ? (w = t.relatedTarget || t.toElement, k = f, w = w ? Sn(w) : null, w !== null && (U = Rn(w), w !== U || w.tag !== 5 && w.tag !== 6) && (w = null)) : (k = null, w = f), k !== w)) {
          if (S = Ji, y = "onMouseLeave", d = "onMouseEnter", c = "mouse", (e === "pointerout" || e === "pointerover") && (S = qi, y = "onPointerLeave", d = "onPointerEnter", c = "pointer"), U = k == null ? h : An(k), p = w == null ? h : An(w), h = new S(y, c + "leave", k, t, g), h.target = U, h.relatedTarget = p, y = null, Sn(g) === f && (S = new S(d, c + "enter", w, t, g), S.target = p, S.relatedTarget = U, y = S), U = y, k && w) n: {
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
          k !== null && sa(m, h, k, S, !1), w !== null && U !== null && sa(m, U, w, S, !0);
        }
      }
      e: {
        if (h = f ? An(f) : window, k = h.nodeName && h.nodeName.toLowerCase(), k === "select" || k === "input" && h.type === "file") var E = Ff;
        else if (na(h)) if (Bu) E = Df;
        else {
          E = Of;
          var x = Rf;
        }
        else (k = h.nodeName) && k.toLowerCase() === "input" && (h.type === "checkbox" || h.type === "radio") && (E = Mf);
        if (E && (E = E(e, f))) {
          Au(m, E, t, g);
          break e;
        }
        x && x(e, h, f), e === "focusout" && (x = h._wrapperState) && x.controlled && h.type === "number" && bl(h, "number", h.value);
      }
      switch (x = f ? An(f) : window, e) {
        case "focusin":
          (na(x) || x.contentEditable === "true") && (jn = x, fo = f, Pt = null);
          break;
        case "focusout":
          Pt = fo = jn = null;
          break;
        case "mousedown":
          po = !0;
          break;
        case "contextmenu":
        case "mouseup":
        case "dragend":
          po = !1, ia(m, t, g);
          break;
        case "selectionchange":
          if (Uf) break;
        case "keydown":
        case "keyup":
          ia(m, t, g);
      }
      var P;
      if (ri) e: {
        switch (e) {
          case "compositionstart":
            var z = "onCompositionStart";
            break e;
          case "compositionend":
            z = "onCompositionEnd";
            break e;
          case "compositionupdate":
            z = "onCompositionUpdate";
            break e;
        }
        z = void 0;
      }
      else In ? ju(e, t) && (z = "onCompositionEnd") : e === "keydown" && t.keyCode === 229 && (z = "onCompositionStart");
      z && (Iu && t.locale !== "ko" && (In || z !== "onCompositionStart" ? z === "onCompositionEnd" && In && (P = Du()) : (nn = g, ei = "value" in nn ? nn.value : nn.textContent, In = !0)), x = Ur(f, z), 0 < x.length && (z = new Zi(z, e, null, t, g), m.push({ event: z, listeners: x }), P ? z.data = P : (P = Uu(t), P !== null && (z.data = P)))), (P = Pf ? Nf(e, t) : zf(e, t)) && (f = Ur(f, "onBeforeInput"), 0 < f.length && (g = new Zi("onBeforeInput", "beforeinput", null, t, g), m.push({ event: g, listeners: f }), g.data = P));
    }
    Ju(m, n);
  });
}
function Bt(e, n, t) {
  return { instance: e, listener: n, currentTarget: t };
}
function Ur(e, n) {
  for (var t = n + "Capture", r = []; e !== null; ) {
    var l = e, o = l.stateNode;
    l.tag === 5 && o !== null && (l = o, o = Ot(e, t), o != null && r.unshift(Bt(e, o, l)), o = Ot(e, n), o != null && r.push(Bt(e, o, l))), e = e.return;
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
function sa(e, n, t, r, l) {
  for (var o = n._reactName, i = []; t !== null && t !== r; ) {
    var a = t, u = a.alternate, f = a.stateNode;
    if (u !== null && u === r) break;
    a.tag === 5 && f !== null && (a = f, l ? (u = Ot(t, o), u != null && i.unshift(Bt(t, u, a))) : l || (u = Ot(t, o), u != null && i.push(Bt(t, u, a)))), t = t.return;
  }
  i.length !== 0 && e.push({ event: n, listeners: i });
}
var $f = /\r\n?/g, Vf = /\u0000|\uFFFD/g;
function ca(e) {
  return (typeof e == "string" ? e : "" + e).replace($f, `
`).replace(Vf, "");
}
function fr(e, n, t) {
  if (n = ca(n), ca(e) !== n && t) throw Error(v(425));
}
function Ar() {
}
var ho = null, mo = null;
function go(e, n) {
  return e === "textarea" || e === "noscript" || typeof n.children == "string" || typeof n.children == "number" || typeof n.dangerouslySetInnerHTML == "object" && n.dangerouslySetInnerHTML !== null && n.dangerouslySetInnerHTML.__html != null;
}
var yo = typeof setTimeout == "function" ? setTimeout : void 0, Wf = typeof clearTimeout == "function" ? clearTimeout : void 0, fa = typeof Promise == "function" ? Promise : void 0, Qf = typeof queueMicrotask == "function" ? queueMicrotask : typeof fa < "u" ? function(e) {
  return fa.resolve(null).then(e).catch(Gf);
} : yo;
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
var at = Math.random().toString(36).slice(2), je = "__reactFiber$" + at, Ht = "__reactProps$" + at, Ge = "__reactContainer$" + at, vo = "__reactEvents$" + at, Kf = "__reactListeners$" + at, Yf = "__reactHandles$" + at;
function Sn(e) {
  var n = e[je];
  if (n) return n;
  for (var t = e.parentNode; t; ) {
    if (n = t[Ge] || t[je]) {
      if (t = n.alternate, n.child !== null || t !== null && t.child !== null) for (e = da(e); e !== null; ) {
        if (t = e[je]) return t;
        e = da(e);
      }
      return n;
    }
    e = t, t = e.parentNode;
  }
  return null;
}
function Zt(e) {
  return e = e[je] || e[Ge], !e || e.tag !== 5 && e.tag !== 6 && e.tag !== 13 && e.tag !== 3 ? null : e;
}
function An(e) {
  if (e.tag === 5 || e.tag === 6) return e.stateNode;
  throw Error(v(33));
}
function il(e) {
  return e[Ht] || null;
}
var ko = [], Bn = -1;
function mn(e) {
  return { current: e };
}
function j(e) {
  0 > Bn || (e.current = ko[Bn], ko[Bn] = null, Bn--);
}
function D(e, n) {
  Bn++, ko[Bn] = e.current, e.current = n;
}
var pn = {}, oe = mn(pn), de = mn(!1), Pn = pn;
function bn(e, n) {
  var t = e.type.contextTypes;
  if (!t) return pn;
  var r = e.stateNode;
  if (r && r.__reactInternalMemoizedUnmaskedChildContext === n) return r.__reactInternalMemoizedMaskedChildContext;
  var l = {}, o;
  for (o in t) l[o] = n[o];
  return r && (e = e.stateNode, e.__reactInternalMemoizedUnmaskedChildContext = n, e.__reactInternalMemoizedMaskedChildContext = l), l;
}
function pe(e) {
  return e = e.childContextTypes, e != null;
}
function Br() {
  j(de), j(oe);
}
function pa(e, n, t) {
  if (oe.current !== pn) throw Error(v(168));
  D(oe, n), D(de, t);
}
function qu(e, n, t) {
  var r = e.stateNode;
  if (n = n.childContextTypes, typeof r.getChildContext != "function") return t;
  r = r.getChildContext();
  for (var l in r) if (!(l in n)) throw Error(v(108, Fc(e) || "Unknown", l));
  return $({}, t, r);
}
function Hr(e) {
  return e = (e = e.stateNode) && e.__reactInternalMemoizedMergedChildContext || pn, Pn = oe.current, D(oe, e), D(de, de.current), !0;
}
function ha(e, n, t) {
  var r = e.stateNode;
  if (!r) throw Error(v(169));
  t ? (e = qu(e, n, Pn), r.__reactInternalMemoizedMergedChildContext = e, j(de), j(oe), D(oe, e)) : j(de), D(de, t);
}
var He = null, al = !1, jl = !1;
function bu(e) {
  He === null ? He = [e] : He.push(e);
}
function Xf(e) {
  al = !0, bu(e);
}
function gn() {
  if (!jl && He !== null) {
    jl = !0;
    var e = 0, n = M;
    try {
      var t = He;
      for (M = 1; e < t.length; e++) {
        var r = t[e];
        do
          r = r(!0);
        while (r !== null);
      }
      He = null, al = !1;
    } catch (l) {
      throw He !== null && (He = He.slice(e + 1)), _u(Jo, gn), l;
    } finally {
      M = n, jl = !1;
    }
  }
  return null;
}
var Hn = [], $n = 0, $r = null, Vr = 0, Se = [], Ce = 0, Nn = null, $e = 1, Ve = "";
function kn(e, n) {
  Hn[$n++] = Vr, Hn[$n++] = $r, $r = e, Vr = n;
}
function es(e, n, t) {
  Se[Ce++] = $e, Se[Ce++] = Ve, Se[Ce++] = Nn, Nn = e;
  var r = $e;
  e = Ve;
  var l = 32 - Re(r) - 1;
  r &= ~(1 << l), t += 1;
  var o = 32 - Re(n) + l;
  if (30 < o) {
    var i = l - l % 5;
    o = (r & (1 << i) - 1).toString(32), r >>= i, l -= i, $e = 1 << 32 - Re(n) + l | t << l | r, Ve = o + e;
  } else $e = 1 << o | t << l | r, Ve = e;
}
function oi(e) {
  e.return !== null && (kn(e, 1), es(e, 1, 0));
}
function ii(e) {
  for (; e === $r; ) $r = Hn[--$n], Hn[$n] = null, Vr = Hn[--$n], Hn[$n] = null;
  for (; e === Nn; ) Nn = Se[--Ce], Se[Ce] = null, Ve = Se[--Ce], Se[Ce] = null, $e = Se[--Ce], Se[Ce] = null;
}
var ye = null, ge = null, A = !1, Fe = null;
function ns(e, n) {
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
      return n = n.nodeType !== 8 ? null : n, n !== null ? (t = Nn !== null ? { id: $e, overflow: Ve } : null, e.memoizedState = { dehydrated: n, treeContext: t, retryLane: 1073741824 }, t = Ee(18, null, null, 0), t.stateNode = n, t.return = e, e.child = t, ye = e, ge = null, !0) : !1;
    default:
      return !1;
  }
}
function wo(e) {
  return (e.mode & 1) !== 0 && (e.flags & 128) === 0;
}
function So(e) {
  if (A) {
    var n = ge;
    if (n) {
      var t = n;
      if (!ma(e, n)) {
        if (wo(e)) throw Error(v(418));
        n = an(t.nextSibling);
        var r = ye;
        n && ma(e, n) ? ns(r, t) : (e.flags = e.flags & -4097 | 2, A = !1, ye = e);
      }
    } else {
      if (wo(e)) throw Error(v(418));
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
  if ((n = e.tag !== 3) && !(n = e.tag !== 5) && (n = e.type, n = n !== "head" && n !== "body" && !go(e.type, e.memoizedProps)), n && (n = ge)) {
    if (wo(e)) throw ts(), Error(v(418));
    for (; n; ) ns(e, n), n = an(n.nextSibling);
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
function ts() {
  for (var e = ge; e; ) e = an(e.nextSibling);
}
function et() {
  ge = ye = null, A = !1;
}
function ai(e) {
  Fe === null ? Fe = [e] : Fe.push(e);
}
var Jf = Xe.ReactCurrentBatchConfig;
function mt(e, n, t) {
  if (e = t.ref, e !== null && typeof e != "function" && typeof e != "object") {
    if (t._owner) {
      if (t = t._owner, t) {
        if (t.tag !== 1) throw Error(v(309));
        var r = t.stateNode;
      }
      if (!r) throw Error(v(147, e));
      var l = r, o = "" + e;
      return n !== null && n.ref !== null && typeof n.ref == "function" && n.ref._stringRef === o ? n.ref : (n = function(i) {
        var a = l.refs;
        i === null ? delete a[o] : a[o] = i;
      }, n._stringRef = o, n);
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
function rs(e) {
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
  function o(d, c, p) {
    return d.index = p, e ? (p = d.alternate, p !== null ? (p = p.index, p < c ? (d.flags |= 2, c) : p) : (d.flags |= 2, c)) : (d.flags |= 1048576, c);
  }
  function i(d) {
    return e && d.alternate === null && (d.flags |= 2), d;
  }
  function a(d, c, p, y) {
    return c === null || c.tag !== 6 ? (c = Wl(p, d.mode, y), c.return = d, c) : (c = l(c, p), c.return = d, c);
  }
  function u(d, c, p, y) {
    var E = p.type;
    return E === Dn ? g(d, c, p.props.children, y, p.key) : c !== null && (c.elementType === E || typeof E == "object" && E !== null && E.$$typeof === Ze && ya(E) === c.type) ? (y = l(c, p.props), y.ref = mt(d, c, p), y.return = d, y) : (y = Lr(p.type, p.key, p.props, null, d.mode, y), y.ref = mt(d, c, p), y.return = d, y);
  }
  function f(d, c, p, y) {
    return c === null || c.tag !== 4 || c.stateNode.containerInfo !== p.containerInfo || c.stateNode.implementation !== p.implementation ? (c = Ql(p, d.mode, y), c.return = d, c) : (c = l(c, p.children || []), c.return = d, c);
  }
  function g(d, c, p, y, E) {
    return c === null || c.tag !== 7 ? (c = xn(p, d.mode, y, E), c.return = d, c) : (c = l(c, p), c.return = d, c);
  }
  function m(d, c, p) {
    if (typeof c == "string" && c !== "" || typeof c == "number") return c = Wl("" + c, d.mode, p), c.return = d, c;
    if (typeof c == "object" && c !== null) {
      switch (c.$$typeof) {
        case tr:
          return p = Lr(c.type, c.key, c.props, null, d.mode, p), p.ref = mt(d, null, c), p.return = d, p;
        case Mn:
          return c = Ql(c, d.mode, p), c.return = d, c;
        case Ze:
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
          return p.key === E ? u(d, c, p, y) : null;
        case Mn:
          return p.key === E ? f(d, c, p, y) : null;
        case Ze:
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
          return d = d.get(y.key === null ? p : y.key) || null, u(c, d, y, E);
        case Mn:
          return d = d.get(y.key === null ? p : y.key) || null, f(c, d, y, E);
        case Ze:
          var x = y._init;
          return k(d, c, p, x(y._payload), E);
      }
      if (kt(y) || ct(y)) return d = d.get(p) || null, g(c, d, y, E, null);
      pr(c, y);
    }
    return null;
  }
  function w(d, c, p, y) {
    for (var E = null, x = null, P = c, z = c = 0, W = null; P !== null && z < p.length; z++) {
      P.index > z ? (W = P, P = null) : W = P.sibling;
      var R = h(d, P, p[z], y);
      if (R === null) {
        P === null && (P = W);
        break;
      }
      e && P && R.alternate === null && n(d, P), c = o(R, c, z), x === null ? E = R : x.sibling = R, x = R, P = W;
    }
    if (z === p.length) return t(d, P), A && kn(d, z), E;
    if (P === null) {
      for (; z < p.length; z++) P = m(d, p[z], y), P !== null && (c = o(P, c, z), x === null ? E = P : x.sibling = P, x = P);
      return A && kn(d, z), E;
    }
    for (P = r(d, P); z < p.length; z++) W = k(P, d, z, p[z], y), W !== null && (e && W.alternate !== null && P.delete(W.key === null ? z : W.key), c = o(W, c, z), x === null ? E = W : x.sibling = W, x = W);
    return e && P.forEach(function(Ne) {
      return n(d, Ne);
    }), A && kn(d, z), E;
  }
  function S(d, c, p, y) {
    var E = ct(p);
    if (typeof E != "function") throw Error(v(150));
    if (p = E.call(p), p == null) throw Error(v(151));
    for (var x = E = null, P = c, z = c = 0, W = null, R = p.next(); P !== null && !R.done; z++, R = p.next()) {
      P.index > z ? (W = P, P = null) : W = P.sibling;
      var Ne = h(d, P, R.value, y);
      if (Ne === null) {
        P === null && (P = W);
        break;
      }
      e && P && Ne.alternate === null && n(d, P), c = o(Ne, c, z), x === null ? E = Ne : x.sibling = Ne, x = Ne, P = W;
    }
    if (R.done) return t(
      d,
      P
    ), A && kn(d, z), E;
    if (P === null) {
      for (; !R.done; z++, R = p.next()) R = m(d, R.value, y), R !== null && (c = o(R, c, z), x === null ? E = R : x.sibling = R, x = R);
      return A && kn(d, z), E;
    }
    for (P = r(d, P); !R.done; z++, R = p.next()) R = k(P, d, z, R.value, y), R !== null && (e && R.alternate !== null && P.delete(R.key === null ? z : R.key), c = o(R, c, z), x === null ? E = R : x.sibling = R, x = R);
    return e && P.forEach(function(ut) {
      return n(d, ut);
    }), A && kn(d, z), E;
  }
  function U(d, c, p, y) {
    if (typeof p == "object" && p !== null && p.type === Dn && p.key === null && (p = p.props.children), typeof p == "object" && p !== null) {
      switch (p.$$typeof) {
        case tr:
          e: {
            for (var E = p.key, x = c; x !== null; ) {
              if (x.key === E) {
                if (E = p.type, E === Dn) {
                  if (x.tag === 7) {
                    t(d, x.sibling), c = l(x, p.props.children), c.return = d, d = c;
                    break e;
                  }
                } else if (x.elementType === E || typeof E == "object" && E !== null && E.$$typeof === Ze && ya(E) === x.type) {
                  t(d, x.sibling), c = l(x, p.props), c.ref = mt(d, x, p), c.return = d, d = c;
                  break e;
                }
                t(d, x);
                break;
              } else n(d, x);
              x = x.sibling;
            }
            p.type === Dn ? (c = xn(p.props.children, d.mode, y, p.key), c.return = d, d = c) : (y = Lr(p.type, p.key, p.props, null, d.mode, y), y.ref = mt(d, c, p), y.return = d, d = y);
          }
          return i(d);
        case Mn:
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
            c = Ql(p, d.mode, y), c.return = d, d = c;
          }
          return i(d);
        case Ze:
          return x = p._init, U(d, c, x(p._payload), y);
      }
      if (kt(p)) return w(d, c, p, y);
      if (ct(p)) return S(d, c, p, y);
      pr(d, p);
    }
    return typeof p == "string" && p !== "" || typeof p == "number" ? (p = "" + p, c !== null && c.tag === 6 ? (t(d, c.sibling), c = l(c, p), c.return = d, d = c) : (t(d, c), c = Wl(p, d.mode, y), c.return = d, d = c), i(d)) : t(d, c);
  }
  return U;
}
var nt = rs(!0), ls = rs(!1), Wr = mn(null), Qr = null, Vn = null, ui = null;
function si() {
  ui = Vn = Qr = null;
}
function ci(e) {
  var n = Wr.current;
  j(Wr), e._currentValue = n;
}
function Co(e, n, t) {
  for (; e !== null; ) {
    var r = e.alternate;
    if ((e.childLanes & n) !== n ? (e.childLanes |= n, r !== null && (r.childLanes |= n)) : r !== null && (r.childLanes & n) !== n && (r.childLanes |= n), e === t) break;
    e = e.return;
  }
}
function Jn(e, n) {
  Qr = e, ui = Vn = null, e = e.dependencies, e !== null && e.firstContext !== null && (e.lanes & n && (fe = !0), e.firstContext = null);
}
function xe(e) {
  var n = e._currentValue;
  if (ui !== e) if (e = { context: e, memoizedValue: n, next: null }, Vn === null) {
    if (Qr === null) throw Error(v(308));
    Vn = e, Qr.dependencies = { lanes: 0, firstContext: e };
  } else Vn = Vn.next = e;
  return n;
}
var Cn = null;
function fi(e) {
  Cn === null ? Cn = [e] : Cn.push(e);
}
function os(e, n, t, r) {
  var l = n.interleaved;
  return l === null ? (t.next = t, fi(n)) : (t.next = l.next, l.next = t), n.interleaved = t, Ke(e, r);
}
function Ke(e, n) {
  e.lanes |= n;
  var t = e.alternate;
  for (t !== null && (t.lanes |= n), t = e, e = e.return; e !== null; ) e.childLanes |= n, t = e.alternate, t !== null && (t.childLanes |= n), t = e, e = e.return;
  return t.tag === 3 ? t.stateNode : null;
}
var qe = !1;
function di(e) {
  e.updateQueue = { baseState: e.memoizedState, firstBaseUpdate: null, lastBaseUpdate: null, shared: { pending: null, interleaved: null, lanes: 0 }, effects: null };
}
function is(e, n) {
  e = e.updateQueue, n.updateQueue === e && (n.updateQueue = { baseState: e.baseState, firstBaseUpdate: e.firstBaseUpdate, lastBaseUpdate: e.lastBaseUpdate, shared: e.shared, effects: e.effects });
}
function We(e, n) {
  return { eventTime: e, lane: n, tag: 0, payload: null, callback: null, next: null };
}
function un(e, n, t) {
  var r = e.updateQueue;
  if (r === null) return null;
  if (r = r.shared, O & 2) {
    var l = r.pending;
    return l === null ? n.next = n : (n.next = l.next, l.next = n), r.pending = n, Ke(e, t);
  }
  return l = r.interleaved, l === null ? (n.next = n, fi(r)) : (n.next = l.next, l.next = n), r.interleaved = n, Ke(e, t);
}
function _r(e, n, t) {
  if (n = n.updateQueue, n !== null && (n = n.shared, (t & 4194240) !== 0)) {
    var r = n.lanes;
    r &= e.pendingLanes, t |= r, n.lanes = t, Zo(e, t);
  }
}
function va(e, n) {
  var t = e.updateQueue, r = e.alternate;
  if (r !== null && (r = r.updateQueue, t === r)) {
    var l = null, o = null;
    if (t = t.firstBaseUpdate, t !== null) {
      do {
        var i = { eventTime: t.eventTime, lane: t.lane, tag: t.tag, payload: t.payload, callback: t.callback, next: null };
        o === null ? l = o = i : o = o.next = i, t = t.next;
      } while (t !== null);
      o === null ? l = o = n : o = o.next = n;
    } else l = o = n;
    t = { baseState: r.baseState, firstBaseUpdate: l, lastBaseUpdate: o, shared: r.shared, effects: r.effects }, e.updateQueue = t;
    return;
  }
  e = t.lastBaseUpdate, e === null ? t.firstBaseUpdate = n : e.next = n, t.lastBaseUpdate = n;
}
function Gr(e, n, t, r) {
  var l = e.updateQueue;
  qe = !1;
  var o = l.firstBaseUpdate, i = l.lastBaseUpdate, a = l.shared.pending;
  if (a !== null) {
    l.shared.pending = null;
    var u = a, f = u.next;
    u.next = null, i === null ? o = f : i.next = f, i = u;
    var g = e.alternate;
    g !== null && (g = g.updateQueue, a = g.lastBaseUpdate, a !== i && (a === null ? g.firstBaseUpdate = f : a.next = f, g.lastBaseUpdate = u));
  }
  if (o !== null) {
    var m = l.baseState;
    i = 0, g = f = u = null, a = o;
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
              m = $({}, m, h);
              break e;
            case 2:
              qe = !0;
          }
        }
        a.callback !== null && a.lane !== 0 && (e.flags |= 64, h = l.effects, h === null ? l.effects = [a] : h.push(a));
      } else k = { eventTime: k, lane: h, tag: a.tag, payload: a.payload, callback: a.callback, next: null }, g === null ? (f = g = k, u = m) : g = g.next = k, i |= h;
      if (a = a.next, a === null) {
        if (a = l.shared.pending, a === null) break;
        h = a, a = h.next, h.next = null, l.lastBaseUpdate = h, l.shared.pending = null;
      }
    } while (!0);
    if (g === null && (u = m), l.baseState = u, l.firstBaseUpdate = f, l.lastBaseUpdate = g, n = l.shared.interleaved, n !== null) {
      l = n;
      do
        i |= l.lane, l = l.next;
      while (l !== n);
    } else o === null && (l.shared.lanes = 0);
    Tn |= i, e.lanes = i, e.memoizedState = m;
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
var qt = {}, Ae = mn(qt), $t = mn(qt), Vt = mn(qt);
function En(e) {
  if (e === qt) throw Error(v(174));
  return e;
}
function pi(e, n) {
  switch (D(Vt, n), D($t, e), D(Ae, qt), e = n.nodeType, e) {
    case 9:
    case 11:
      n = (n = n.documentElement) ? n.namespaceURI : no(null, "");
      break;
    default:
      e = e === 8 ? n.parentNode : n, n = e.namespaceURI || null, e = e.tagName, n = no(n, e);
  }
  j(Ae), D(Ae, n);
}
function tt() {
  j(Ae), j($t), j(Vt);
}
function as(e) {
  En(Vt.current);
  var n = En(Ae.current), t = no(n, e.type);
  n !== t && (D($t, e), D(Ae, t));
}
function hi(e) {
  $t.current === e && (j(Ae), j($t));
}
var B = mn(0);
function Kr(e) {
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
var Ul = [];
function mi() {
  for (var e = 0; e < Ul.length; e++) Ul[e]._workInProgressVersionPrimary = null;
  Ul.length = 0;
}
var xr = Xe.ReactCurrentDispatcher, Al = Xe.ReactCurrentBatchConfig, zn = 0, H = null, Y = null, Z = null, Yr = !1, Nt = !1, Wt = 0, Zf = 0;
function te() {
  throw Error(v(321));
}
function gi(e, n) {
  if (n === null) return !1;
  for (var t = 0; t < n.length && t < e.length; t++) if (!Me(e[t], n[t])) return !1;
  return !0;
}
function yi(e, n, t, r, l, o) {
  if (zn = o, H = n, n.memoizedState = null, n.updateQueue = null, n.lanes = 0, xr.current = e === null || e.memoizedState === null ? nd : td, e = t(r, l), Nt) {
    o = 0;
    do {
      if (Nt = !1, Wt = 0, 25 <= o) throw Error(v(301));
      o += 1, Z = Y = null, n.updateQueue = null, xr.current = rd, e = t(r, l);
    } while (Nt);
  }
  if (xr.current = Xr, n = Y !== null && Y.next !== null, zn = 0, Z = Y = H = null, Yr = !1, n) throw Error(v(300));
  return e;
}
function vi() {
  var e = Wt !== 0;
  return Wt = 0, e;
}
function Ie() {
  var e = { memoizedState: null, baseState: null, baseQueue: null, queue: null, next: null };
  return Z === null ? H.memoizedState = Z = e : Z = Z.next = e, Z;
}
function Pe() {
  if (Y === null) {
    var e = H.alternate;
    e = e !== null ? e.memoizedState : null;
  } else e = Y.next;
  var n = Z === null ? H.memoizedState : Z.next;
  if (n !== null) Z = n, Y = e;
  else {
    if (e === null) throw Error(v(310));
    Y = e, e = { memoizedState: Y.memoizedState, baseState: Y.baseState, baseQueue: Y.baseQueue, queue: Y.queue, next: null }, Z === null ? H.memoizedState = Z = e : Z = Z.next = e;
  }
  return Z;
}
function Qt(e, n) {
  return typeof n == "function" ? n(e) : n;
}
function Bl(e) {
  var n = Pe(), t = n.queue;
  if (t === null) throw Error(v(311));
  t.lastRenderedReducer = e;
  var r = Y, l = r.baseQueue, o = t.pending;
  if (o !== null) {
    if (l !== null) {
      var i = l.next;
      l.next = o.next, o.next = i;
    }
    r.baseQueue = l = o, t.pending = null;
  }
  if (l !== null) {
    o = l.next, r = r.baseState;
    var a = i = null, u = null, f = o;
    do {
      var g = f.lane;
      if ((zn & g) === g) u !== null && (u = u.next = { lane: 0, action: f.action, hasEagerState: f.hasEagerState, eagerState: f.eagerState, next: null }), r = f.hasEagerState ? f.eagerState : e(r, f.action);
      else {
        var m = {
          lane: g,
          action: f.action,
          hasEagerState: f.hasEagerState,
          eagerState: f.eagerState,
          next: null
        };
        u === null ? (a = u = m, i = r) : u = u.next = m, H.lanes |= g, Tn |= g;
      }
      f = f.next;
    } while (f !== null && f !== o);
    u === null ? i = r : u.next = a, Me(r, n.memoizedState) || (fe = !0), n.memoizedState = r, n.baseState = i, n.baseQueue = u, t.lastRenderedState = r;
  }
  if (e = t.interleaved, e !== null) {
    l = e;
    do
      o = l.lane, H.lanes |= o, Tn |= o, l = l.next;
    while (l !== e);
  } else l === null && (t.lanes = 0);
  return [n.memoizedState, t.dispatch];
}
function Hl(e) {
  var n = Pe(), t = n.queue;
  if (t === null) throw Error(v(311));
  t.lastRenderedReducer = e;
  var r = t.dispatch, l = t.pending, o = n.memoizedState;
  if (l !== null) {
    t.pending = null;
    var i = l = l.next;
    do
      o = e(o, i.action), i = i.next;
    while (i !== l);
    Me(o, n.memoizedState) || (fe = !0), n.memoizedState = o, n.baseQueue === null && (n.baseState = o), t.lastRenderedState = o;
  }
  return [o, r];
}
function us() {
}
function ss(e, n) {
  var t = H, r = Pe(), l = n(), o = !Me(r.memoizedState, l);
  if (o && (r.memoizedState = l, fe = !0), r = r.queue, ki(ds.bind(null, t, r, e), [e]), r.getSnapshot !== n || o || Z !== null && Z.memoizedState.tag & 1) {
    if (t.flags |= 2048, Gt(9, fs.bind(null, t, r, l, n), void 0, null), q === null) throw Error(v(349));
    zn & 30 || cs(t, n, l);
  }
  return l;
}
function cs(e, n, t) {
  e.flags |= 16384, e = { getSnapshot: n, value: t }, n = H.updateQueue, n === null ? (n = { lastEffect: null, stores: null }, H.updateQueue = n, n.stores = [e]) : (t = n.stores, t === null ? n.stores = [e] : t.push(e));
}
function fs(e, n, t, r) {
  n.value = t, n.getSnapshot = r, ps(n) && hs(e);
}
function ds(e, n, t) {
  return t(function() {
    ps(n) && hs(e);
  });
}
function ps(e) {
  var n = e.getSnapshot;
  e = e.value;
  try {
    var t = n();
    return !Me(e, t);
  } catch {
    return !0;
  }
}
function hs(e) {
  var n = Ke(e, 1);
  n !== null && Oe(n, e, 1, -1);
}
function wa(e) {
  var n = Ie();
  return typeof e == "function" && (e = e()), n.memoizedState = n.baseState = e, e = { pending: null, interleaved: null, lanes: 0, dispatch: null, lastRenderedReducer: Qt, lastRenderedState: e }, n.queue = e, e = e.dispatch = ed.bind(null, H, e), [n.memoizedState, e];
}
function Gt(e, n, t, r) {
  return e = { tag: e, create: n, destroy: t, deps: r, next: null }, n = H.updateQueue, n === null ? (n = { lastEffect: null, stores: null }, H.updateQueue = n, n.lastEffect = e.next = e) : (t = n.lastEffect, t === null ? n.lastEffect = e.next = e : (r = t.next, t.next = e, e.next = r, n.lastEffect = e)), e;
}
function ms() {
  return Pe().memoizedState;
}
function Pr(e, n, t, r) {
  var l = Ie();
  H.flags |= e, l.memoizedState = Gt(1 | n, t, void 0, r === void 0 ? null : r);
}
function ul(e, n, t, r) {
  var l = Pe();
  r = r === void 0 ? null : r;
  var o = void 0;
  if (Y !== null) {
    var i = Y.memoizedState;
    if (o = i.destroy, r !== null && gi(r, i.deps)) {
      l.memoizedState = Gt(n, t, o, r);
      return;
    }
  }
  H.flags |= e, l.memoizedState = Gt(1 | n, t, o, r);
}
function Sa(e, n) {
  return Pr(8390656, 8, e, n);
}
function ki(e, n) {
  return ul(2048, 8, e, n);
}
function gs(e, n) {
  return ul(4, 2, e, n);
}
function ys(e, n) {
  return ul(4, 4, e, n);
}
function vs(e, n) {
  if (typeof n == "function") return e = e(), n(e), function() {
    n(null);
  };
  if (n != null) return e = e(), n.current = e, function() {
    n.current = null;
  };
}
function ks(e, n, t) {
  return t = t != null ? t.concat([e]) : null, ul(4, 4, vs.bind(null, n, e), t);
}
function wi() {
}
function ws(e, n) {
  var t = Pe();
  n = n === void 0 ? null : n;
  var r = t.memoizedState;
  return r !== null && n !== null && gi(n, r[1]) ? r[0] : (t.memoizedState = [e, n], e);
}
function Ss(e, n) {
  var t = Pe();
  n = n === void 0 ? null : n;
  var r = t.memoizedState;
  return r !== null && n !== null && gi(n, r[1]) ? r[0] : (e = e(), t.memoizedState = [e, n], e);
}
function Cs(e, n, t) {
  return zn & 21 ? (Me(t, n) || (t = Nu(), H.lanes |= t, Tn |= t, e.baseState = !0), n) : (e.baseState && (e.baseState = !1, fe = !0), e.memoizedState = t);
}
function qf(e, n) {
  var t = M;
  M = t !== 0 && 4 > t ? t : 4, e(!0);
  var r = Al.transition;
  Al.transition = {};
  try {
    e(!1), n();
  } finally {
    M = t, Al.transition = r;
  }
}
function Es() {
  return Pe().memoizedState;
}
function bf(e, n, t) {
  var r = cn(e);
  if (t = { lane: r, action: t, hasEagerState: !1, eagerState: null, next: null }, _s(e)) xs(n, t);
  else if (t = os(e, n, t, r), t !== null) {
    var l = ae();
    Oe(t, e, r, l), Ps(t, n, r);
  }
}
function ed(e, n, t) {
  var r = cn(e), l = { lane: r, action: t, hasEagerState: !1, eagerState: null, next: null };
  if (_s(e)) xs(n, l);
  else {
    var o = e.alternate;
    if (e.lanes === 0 && (o === null || o.lanes === 0) && (o = n.lastRenderedReducer, o !== null)) try {
      var i = n.lastRenderedState, a = o(i, t);
      if (l.hasEagerState = !0, l.eagerState = a, Me(a, i)) {
        var u = n.interleaved;
        u === null ? (l.next = l, fi(n)) : (l.next = u.next, u.next = l), n.interleaved = l;
        return;
      }
    } catch {
    } finally {
    }
    t = os(e, n, l, r), t !== null && (l = ae(), Oe(t, e, r, l), Ps(t, n, r));
  }
}
function _s(e) {
  var n = e.alternate;
  return e === H || n !== null && n === H;
}
function xs(e, n) {
  Nt = Yr = !0;
  var t = e.pending;
  t === null ? n.next = n : (n.next = t.next, t.next = n), e.pending = n;
}
function Ps(e, n, t) {
  if (t & 4194240) {
    var r = n.lanes;
    r &= e.pendingLanes, t |= r, n.lanes = t, Zo(e, t);
  }
}
var Xr = { readContext: xe, useCallback: te, useContext: te, useEffect: te, useImperativeHandle: te, useInsertionEffect: te, useLayoutEffect: te, useMemo: te, useReducer: te, useRef: te, useState: te, useDebugValue: te, useDeferredValue: te, useTransition: te, useMutableSource: te, useSyncExternalStore: te, useId: te, unstable_isNewReconciler: !1 }, nd = { readContext: xe, useCallback: function(e, n) {
  return Ie().memoizedState = [e, n === void 0 ? null : n], e;
}, useContext: xe, useEffect: Sa, useImperativeHandle: function(e, n, t) {
  return t = t != null ? t.concat([e]) : null, Pr(
    4194308,
    4,
    vs.bind(null, n, e),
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
  return n = t !== void 0 ? t(n) : n, r.memoizedState = r.baseState = n, e = { pending: null, interleaved: null, lanes: 0, dispatch: null, lastRenderedReducer: e, lastRenderedState: n }, r.queue = e, e = e.dispatch = bf.bind(null, H, e), [r.memoizedState, e];
}, useRef: function(e) {
  var n = Ie();
  return e = { current: e }, n.memoizedState = e;
}, useState: wa, useDebugValue: wi, useDeferredValue: function(e) {
  return Ie().memoizedState = e;
}, useTransition: function() {
  var e = wa(!1), n = e[0];
  return e = qf.bind(null, e[1]), Ie().memoizedState = e, [n, e];
}, useMutableSource: function() {
}, useSyncExternalStore: function(e, n, t) {
  var r = H, l = Ie();
  if (A) {
    if (t === void 0) throw Error(v(407));
    t = t();
  } else {
    if (t = n(), q === null) throw Error(v(349));
    zn & 30 || cs(r, n, t);
  }
  l.memoizedState = t;
  var o = { value: t, getSnapshot: n };
  return l.queue = o, Sa(ds.bind(
    null,
    r,
    o,
    e
  ), [e]), r.flags |= 2048, Gt(9, fs.bind(null, r, o, t, n), void 0, null), t;
}, useId: function() {
  var e = Ie(), n = q.identifierPrefix;
  if (A) {
    var t = Ve, r = $e;
    t = (r & ~(1 << 32 - Re(r) - 1)).toString(32) + t, n = ":" + n + "R" + t, t = Wt++, 0 < t && (n += "H" + t.toString(32)), n += ":";
  } else t = Zf++, n = ":" + n + "r" + t.toString(32) + ":";
  return e.memoizedState = n;
}, unstable_isNewReconciler: !1 }, td = {
  readContext: xe,
  useCallback: ws,
  useContext: xe,
  useEffect: ki,
  useImperativeHandle: ks,
  useInsertionEffect: gs,
  useLayoutEffect: ys,
  useMemo: Ss,
  useReducer: Bl,
  useRef: ms,
  useState: function() {
    return Bl(Qt);
  },
  useDebugValue: wi,
  useDeferredValue: function(e) {
    var n = Pe();
    return Cs(n, Y.memoizedState, e);
  },
  useTransition: function() {
    var e = Bl(Qt)[0], n = Pe().memoizedState;
    return [e, n];
  },
  useMutableSource: us,
  useSyncExternalStore: ss,
  useId: Es,
  unstable_isNewReconciler: !1
}, rd = { readContext: xe, useCallback: ws, useContext: xe, useEffect: ki, useImperativeHandle: ks, useInsertionEffect: gs, useLayoutEffect: ys, useMemo: Ss, useReducer: Hl, useRef: ms, useState: function() {
  return Hl(Qt);
}, useDebugValue: wi, useDeferredValue: function(e) {
  var n = Pe();
  return Y === null ? n.memoizedState = e : Cs(n, Y.memoizedState, e);
}, useTransition: function() {
  var e = Hl(Qt)[0], n = Pe().memoizedState;
  return [e, n];
}, useMutableSource: us, useSyncExternalStore: ss, useId: Es, unstable_isNewReconciler: !1 };
function Te(e, n) {
  if (e && e.defaultProps) {
    n = $({}, n), e = e.defaultProps;
    for (var t in e) n[t] === void 0 && (n[t] = e[t]);
    return n;
  }
  return n;
}
function Eo(e, n, t, r) {
  n = e.memoizedState, t = t(r, n), t = t == null ? n : $({}, n, t), e.memoizedState = t, e.lanes === 0 && (e.updateQueue.baseState = t);
}
var sl = { isMounted: function(e) {
  return (e = e._reactInternals) ? Rn(e) === e : !1;
}, enqueueSetState: function(e, n, t) {
  e = e._reactInternals;
  var r = ae(), l = cn(e), o = We(r, l);
  o.payload = n, t != null && (o.callback = t), n = un(e, o, l), n !== null && (Oe(n, e, l, r), _r(n, e, l));
}, enqueueReplaceState: function(e, n, t) {
  e = e._reactInternals;
  var r = ae(), l = cn(e), o = We(r, l);
  o.tag = 1, o.payload = n, t != null && (o.callback = t), n = un(e, o, l), n !== null && (Oe(n, e, l, r), _r(n, e, l));
}, enqueueForceUpdate: function(e, n) {
  e = e._reactInternals;
  var t = ae(), r = cn(e), l = We(t, r);
  l.tag = 2, n != null && (l.callback = n), n = un(e, l, r), n !== null && (Oe(n, e, r, t), _r(n, e, r));
} };
function Ca(e, n, t, r, l, o, i) {
  return e = e.stateNode, typeof e.shouldComponentUpdate == "function" ? e.shouldComponentUpdate(r, o, i) : n.prototype && n.prototype.isPureReactComponent ? !Ut(t, r) || !Ut(l, o) : !0;
}
function Ns(e, n, t) {
  var r = !1, l = pn, o = n.contextType;
  return typeof o == "object" && o !== null ? o = xe(o) : (l = pe(n) ? Pn : oe.current, r = n.contextTypes, o = (r = r != null) ? bn(e, l) : pn), n = new n(t, o), e.memoizedState = n.state !== null && n.state !== void 0 ? n.state : null, n.updater = sl, e.stateNode = n, n._reactInternals = e, r && (e = e.stateNode, e.__reactInternalMemoizedUnmaskedChildContext = l, e.__reactInternalMemoizedMaskedChildContext = o), n;
}
function Ea(e, n, t, r) {
  e = n.state, typeof n.componentWillReceiveProps == "function" && n.componentWillReceiveProps(t, r), typeof n.UNSAFE_componentWillReceiveProps == "function" && n.UNSAFE_componentWillReceiveProps(t, r), n.state !== e && sl.enqueueReplaceState(n, n.state, null);
}
function _o(e, n, t, r) {
  var l = e.stateNode;
  l.props = t, l.state = e.memoizedState, l.refs = {}, di(e);
  var o = n.contextType;
  typeof o == "object" && o !== null ? l.context = xe(o) : (o = pe(n) ? Pn : oe.current, l.context = bn(e, o)), l.state = e.memoizedState, o = n.getDerivedStateFromProps, typeof o == "function" && (Eo(e, n, o, t), l.state = e.memoizedState), typeof n.getDerivedStateFromProps == "function" || typeof l.getSnapshotBeforeUpdate == "function" || typeof l.UNSAFE_componentWillMount != "function" && typeof l.componentWillMount != "function" || (n = l.state, typeof l.componentWillMount == "function" && l.componentWillMount(), typeof l.UNSAFE_componentWillMount == "function" && l.UNSAFE_componentWillMount(), n !== l.state && sl.enqueueReplaceState(l, l.state, null), Gr(e, t, l, r), l.state = e.memoizedState), typeof l.componentDidMount == "function" && (e.flags |= 4194308);
}
function rt(e, n) {
  try {
    var t = "", r = n;
    do
      t += Lc(r), r = r.return;
    while (r);
    var l = t;
  } catch (o) {
    l = `
Error generating stack: ` + o.message + `
` + o.stack;
  }
  return { value: e, source: n, stack: l, digest: null };
}
function $l(e, n, t) {
  return { value: e, source: null, stack: t ?? null, digest: n ?? null };
}
function xo(e, n) {
  try {
    console.error(n.value);
  } catch (t) {
    setTimeout(function() {
      throw t;
    });
  }
}
var ld = typeof WeakMap == "function" ? WeakMap : Map;
function zs(e, n, t) {
  t = We(-1, t), t.tag = 3, t.payload = { element: null };
  var r = n.value;
  return t.callback = function() {
    Zr || (Zr = !0, Do = r), xo(e, n);
  }, t;
}
function Ts(e, n, t) {
  t = We(-1, t), t.tag = 3;
  var r = e.type.getDerivedStateFromError;
  if (typeof r == "function") {
    var l = n.value;
    t.payload = function() {
      return r(l);
    }, t.callback = function() {
      xo(e, n);
    };
  }
  var o = e.stateNode;
  return o !== null && typeof o.componentDidCatch == "function" && (t.callback = function() {
    xo(e, n), typeof r != "function" && (sn === null ? sn = /* @__PURE__ */ new Set([this]) : sn.add(this));
    var i = n.stack;
    this.componentDidCatch(n.value, { componentStack: i !== null ? i : "" });
  }), t;
}
function _a(e, n, t) {
  var r = e.pingCache;
  if (r === null) {
    r = e.pingCache = new ld();
    var l = /* @__PURE__ */ new Set();
    r.set(n, l);
  } else l = r.get(n), l === void 0 && (l = /* @__PURE__ */ new Set(), r.set(n, l));
  l.has(t) || (l.add(t), e = vd.bind(null, e, n, t), n.then(e, e));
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
  return e.mode & 1 ? (e.flags |= 65536, e.lanes = l, e) : (e === n ? e.flags |= 65536 : (e.flags |= 128, t.flags |= 131072, t.flags &= -52805, t.tag === 1 && (t.alternate === null ? t.tag = 17 : (n = We(-1, 1), n.tag = 2, un(t, n, 1))), t.lanes |= 1), e);
}
var od = Xe.ReactCurrentOwner, fe = !1;
function ie(e, n, t, r) {
  n.child = e === null ? ls(n, null, t, r) : nt(n, e.child, t, r);
}
function Na(e, n, t, r, l) {
  t = t.render;
  var o = n.ref;
  return Jn(n, l), r = yi(e, n, t, r, o, l), t = vi(), e !== null && !fe ? (n.updateQueue = e.updateQueue, n.flags &= -2053, e.lanes &= ~l, Ye(e, n, l)) : (A && t && oi(n), n.flags |= 1, ie(e, n, r, l), n.child);
}
function za(e, n, t, r, l) {
  if (e === null) {
    var o = t.type;
    return typeof o == "function" && !zi(o) && o.defaultProps === void 0 && t.compare === null && t.defaultProps === void 0 ? (n.tag = 15, n.type = o, Ls(e, n, o, r, l)) : (e = Lr(t.type, null, r, n, n.mode, l), e.ref = n.ref, e.return = n, n.child = e);
  }
  if (o = e.child, !(e.lanes & l)) {
    var i = o.memoizedProps;
    if (t = t.compare, t = t !== null ? t : Ut, t(i, r) && e.ref === n.ref) return Ye(e, n, l);
  }
  return n.flags |= 1, e = fn(o, r), e.ref = n.ref, e.return = n, n.child = e;
}
function Ls(e, n, t, r, l) {
  if (e !== null) {
    var o = e.memoizedProps;
    if (Ut(o, r) && e.ref === n.ref) if (fe = !1, n.pendingProps = r = o, (e.lanes & l) !== 0) e.flags & 131072 && (fe = !0);
    else return n.lanes = e.lanes, Ye(e, n, l);
  }
  return Po(e, n, t, r, l);
}
function Fs(e, n, t) {
  var r = n.pendingProps, l = r.children, o = e !== null ? e.memoizedState : null;
  if (r.mode === "hidden") if (!(n.mode & 1)) n.memoizedState = { baseLanes: 0, cachePool: null, transitions: null }, D(Qn, me), me |= t;
  else {
    if (!(t & 1073741824)) return e = o !== null ? o.baseLanes | t : t, n.lanes = n.childLanes = 1073741824, n.memoizedState = { baseLanes: e, cachePool: null, transitions: null }, n.updateQueue = null, D(Qn, me), me |= e, null;
    n.memoizedState = { baseLanes: 0, cachePool: null, transitions: null }, r = o !== null ? o.baseLanes : t, D(Qn, me), me |= r;
  }
  else o !== null ? (r = o.baseLanes | t, n.memoizedState = null) : r = t, D(Qn, me), me |= r;
  return ie(e, n, l, t), n.child;
}
function Rs(e, n) {
  var t = n.ref;
  (e === null && t !== null || e !== null && e.ref !== t) && (n.flags |= 512, n.flags |= 2097152);
}
function Po(e, n, t, r, l) {
  var o = pe(t) ? Pn : oe.current;
  return o = bn(n, o), Jn(n, l), t = yi(e, n, t, r, o, l), r = vi(), e !== null && !fe ? (n.updateQueue = e.updateQueue, n.flags &= -2053, e.lanes &= ~l, Ye(e, n, l)) : (A && r && oi(n), n.flags |= 1, ie(e, n, t, l), n.child);
}
function Ta(e, n, t, r, l) {
  if (pe(t)) {
    var o = !0;
    Hr(n);
  } else o = !1;
  if (Jn(n, l), n.stateNode === null) Nr(e, n), Ns(n, t, r), _o(n, t, r, l), r = !0;
  else if (e === null) {
    var i = n.stateNode, a = n.memoizedProps;
    i.props = a;
    var u = i.context, f = t.contextType;
    typeof f == "object" && f !== null ? f = xe(f) : (f = pe(t) ? Pn : oe.current, f = bn(n, f));
    var g = t.getDerivedStateFromProps, m = typeof g == "function" || typeof i.getSnapshotBeforeUpdate == "function";
    m || typeof i.UNSAFE_componentWillReceiveProps != "function" && typeof i.componentWillReceiveProps != "function" || (a !== r || u !== f) && Ea(n, i, r, f), qe = !1;
    var h = n.memoizedState;
    i.state = h, Gr(n, r, i, l), u = n.memoizedState, a !== r || h !== u || de.current || qe ? (typeof g == "function" && (Eo(n, t, g, r), u = n.memoizedState), (a = qe || Ca(n, t, a, r, h, u, f)) ? (m || typeof i.UNSAFE_componentWillMount != "function" && typeof i.componentWillMount != "function" || (typeof i.componentWillMount == "function" && i.componentWillMount(), typeof i.UNSAFE_componentWillMount == "function" && i.UNSAFE_componentWillMount()), typeof i.componentDidMount == "function" && (n.flags |= 4194308)) : (typeof i.componentDidMount == "function" && (n.flags |= 4194308), n.memoizedProps = r, n.memoizedState = u), i.props = r, i.state = u, i.context = f, r = a) : (typeof i.componentDidMount == "function" && (n.flags |= 4194308), r = !1);
  } else {
    i = n.stateNode, is(e, n), a = n.memoizedProps, f = n.type === n.elementType ? a : Te(n.type, a), i.props = f, m = n.pendingProps, h = i.context, u = t.contextType, typeof u == "object" && u !== null ? u = xe(u) : (u = pe(t) ? Pn : oe.current, u = bn(n, u));
    var k = t.getDerivedStateFromProps;
    (g = typeof k == "function" || typeof i.getSnapshotBeforeUpdate == "function") || typeof i.UNSAFE_componentWillReceiveProps != "function" && typeof i.componentWillReceiveProps != "function" || (a !== m || h !== u) && Ea(n, i, r, u), qe = !1, h = n.memoizedState, i.state = h, Gr(n, r, i, l);
    var w = n.memoizedState;
    a !== m || h !== w || de.current || qe ? (typeof k == "function" && (Eo(n, t, k, r), w = n.memoizedState), (f = qe || Ca(n, t, f, r, h, w, u) || !1) ? (g || typeof i.UNSAFE_componentWillUpdate != "function" && typeof i.componentWillUpdate != "function" || (typeof i.componentWillUpdate == "function" && i.componentWillUpdate(r, w, u), typeof i.UNSAFE_componentWillUpdate == "function" && i.UNSAFE_componentWillUpdate(r, w, u)), typeof i.componentDidUpdate == "function" && (n.flags |= 4), typeof i.getSnapshotBeforeUpdate == "function" && (n.flags |= 1024)) : (typeof i.componentDidUpdate != "function" || a === e.memoizedProps && h === e.memoizedState || (n.flags |= 4), typeof i.getSnapshotBeforeUpdate != "function" || a === e.memoizedProps && h === e.memoizedState || (n.flags |= 1024), n.memoizedProps = r, n.memoizedState = w), i.props = r, i.state = w, i.context = u, r = f) : (typeof i.componentDidUpdate != "function" || a === e.memoizedProps && h === e.memoizedState || (n.flags |= 4), typeof i.getSnapshotBeforeUpdate != "function" || a === e.memoizedProps && h === e.memoizedState || (n.flags |= 1024), r = !1);
  }
  return No(e, n, t, r, o, l);
}
function No(e, n, t, r, l, o) {
  Rs(e, n);
  var i = (n.flags & 128) !== 0;
  if (!r && !i) return l && ha(n, t, !1), Ye(e, n, o);
  r = n.stateNode, od.current = n;
  var a = i && typeof t.getDerivedStateFromError != "function" ? null : r.render();
  return n.flags |= 1, e !== null && i ? (n.child = nt(n, e.child, null, o), n.child = nt(n, null, a, o)) : ie(e, n, a, o), n.memoizedState = r.state, l && ha(n, t, !0), n.child;
}
function Os(e) {
  var n = e.stateNode;
  n.pendingContext ? pa(e, n.pendingContext, n.pendingContext !== n.context) : n.context && pa(e, n.context, !1), pi(e, n.containerInfo);
}
function La(e, n, t, r, l) {
  return et(), ai(l), n.flags |= 256, ie(e, n, t, r), n.child;
}
var zo = { dehydrated: null, treeContext: null, retryLane: 0 };
function To(e) {
  return { baseLanes: e, cachePool: null, transitions: null };
}
function Ms(e, n, t) {
  var r = n.pendingProps, l = B.current, o = !1, i = (n.flags & 128) !== 0, a;
  if ((a = i) || (a = e !== null && e.memoizedState === null ? !1 : (l & 2) !== 0), a ? (o = !0, n.flags &= -129) : (e === null || e.memoizedState !== null) && (l |= 1), D(B, l & 1), e === null)
    return So(n), e = n.memoizedState, e !== null && (e = e.dehydrated, e !== null) ? (n.mode & 1 ? e.data === "$!" ? n.lanes = 8 : n.lanes = 1073741824 : n.lanes = 1, null) : (i = r.children, e = r.fallback, o ? (r = n.mode, o = n.child, i = { mode: "hidden", children: i }, !(r & 1) && o !== null ? (o.childLanes = 0, o.pendingProps = i) : o = dl(i, r, 0, null), e = xn(e, r, t, null), o.return = n, e.return = n, o.sibling = e, n.child = o, n.child.memoizedState = To(t), n.memoizedState = zo, e) : Si(n, i));
  if (l = e.memoizedState, l !== null && (a = l.dehydrated, a !== null)) return id(e, n, i, r, a, l, t);
  if (o) {
    o = r.fallback, i = n.mode, l = e.child, a = l.sibling;
    var u = { mode: "hidden", children: r.children };
    return !(i & 1) && n.child !== l ? (r = n.child, r.childLanes = 0, r.pendingProps = u, n.deletions = null) : (r = fn(l, u), r.subtreeFlags = l.subtreeFlags & 14680064), a !== null ? o = fn(a, o) : (o = xn(o, i, t, null), o.flags |= 2), o.return = n, r.return = n, r.sibling = o, n.child = r, r = o, o = n.child, i = e.child.memoizedState, i = i === null ? To(t) : { baseLanes: i.baseLanes | t, cachePool: null, transitions: i.transitions }, o.memoizedState = i, o.childLanes = e.childLanes & ~t, n.memoizedState = zo, r;
  }
  return o = e.child, e = o.sibling, r = fn(o, { mode: "visible", children: r.children }), !(n.mode & 1) && (r.lanes = t), r.return = n, r.sibling = null, e !== null && (t = n.deletions, t === null ? (n.deletions = [e], n.flags |= 16) : t.push(e)), n.child = r, n.memoizedState = null, r;
}
function Si(e, n) {
  return n = dl({ mode: "visible", children: n }, e.mode, 0, null), n.return = e, e.child = n;
}
function hr(e, n, t, r) {
  return r !== null && ai(r), nt(n, e.child, null, t), e = Si(n, n.pendingProps.children), e.flags |= 2, n.memoizedState = null, e;
}
function id(e, n, t, r, l, o, i) {
  if (t)
    return n.flags & 256 ? (n.flags &= -257, r = $l(Error(v(422))), hr(e, n, i, r)) : n.memoizedState !== null ? (n.child = e.child, n.flags |= 128, null) : (o = r.fallback, l = n.mode, r = dl({ mode: "visible", children: r.children }, l, 0, null), o = xn(o, l, i, null), o.flags |= 2, r.return = n, o.return = n, r.sibling = o, n.child = r, n.mode & 1 && nt(n, e.child, null, i), n.child.memoizedState = To(i), n.memoizedState = zo, o);
  if (!(n.mode & 1)) return hr(e, n, i, null);
  if (l.data === "$!") {
    if (r = l.nextSibling && l.nextSibling.dataset, r) var a = r.dgst;
    return r = a, o = Error(v(419)), r = $l(o, r, void 0), hr(e, n, i, r);
  }
  if (a = (i & e.childLanes) !== 0, fe || a) {
    if (r = q, r !== null) {
      switch (i & -i) {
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
      l = l & (r.suspendedLanes | i) ? 0 : l, l !== 0 && l !== o.retryLane && (o.retryLane = l, Ke(e, l), Oe(r, e, l, -1));
    }
    return Ni(), r = $l(Error(v(421))), hr(e, n, i, r);
  }
  return l.data === "$?" ? (n.flags |= 128, n.child = e.child, n = kd.bind(null, e), l._reactRetry = n, null) : (e = o.treeContext, ge = an(l.nextSibling), ye = n, A = !0, Fe = null, e !== null && (Se[Ce++] = $e, Se[Ce++] = Ve, Se[Ce++] = Nn, $e = e.id, Ve = e.overflow, Nn = n), n = Si(n, r.children), n.flags |= 4096, n);
}
function Fa(e, n, t) {
  e.lanes |= n;
  var r = e.alternate;
  r !== null && (r.lanes |= n), Co(e.return, n, t);
}
function Vl(e, n, t, r, l) {
  var o = e.memoizedState;
  o === null ? e.memoizedState = { isBackwards: n, rendering: null, renderingStartTime: 0, last: r, tail: t, tailMode: l } : (o.isBackwards = n, o.rendering = null, o.renderingStartTime = 0, o.last = r, o.tail = t, o.tailMode = l);
}
function Ds(e, n, t) {
  var r = n.pendingProps, l = r.revealOrder, o = r.tail;
  if (ie(e, n, r.children, t), r = B.current, r & 2) r = r & 1 | 2, n.flags |= 128;
  else {
    if (e !== null && e.flags & 128) e: for (e = n.child; e !== null; ) {
      if (e.tag === 13) e.memoizedState !== null && Fa(e, t, n);
      else if (e.tag === 19) Fa(e, t, n);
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
  if (D(B, r), !(n.mode & 1)) n.memoizedState = null;
  else switch (l) {
    case "forwards":
      for (t = n.child, l = null; t !== null; ) e = t.alternate, e !== null && Kr(e) === null && (l = t), t = t.sibling;
      t = l, t === null ? (l = n.child, n.child = null) : (l = t.sibling, t.sibling = null), Vl(n, !1, l, t, o);
      break;
    case "backwards":
      for (t = null, l = n.child, n.child = null; l !== null; ) {
        if (e = l.alternate, e !== null && Kr(e) === null) {
          n.child = l;
          break;
        }
        e = l.sibling, l.sibling = t, t = l, l = e;
      }
      Vl(n, !0, t, null, o);
      break;
    case "together":
      Vl(n, !1, null, null, void 0);
      break;
    default:
      n.memoizedState = null;
  }
  return n.child;
}
function Nr(e, n) {
  !(n.mode & 1) && e !== null && (e.alternate = null, n.alternate = null, n.flags |= 2);
}
function Ye(e, n, t) {
  if (e !== null && (n.dependencies = e.dependencies), Tn |= n.lanes, !(t & n.childLanes)) return null;
  if (e !== null && n.child !== e.child) throw Error(v(153));
  if (n.child !== null) {
    for (e = n.child, t = fn(e, e.pendingProps), n.child = t, t.return = n; e.sibling !== null; ) e = e.sibling, t = t.sibling = fn(e, e.pendingProps), t.return = n;
    t.sibling = null;
  }
  return n.child;
}
function ad(e, n, t) {
  switch (n.tag) {
    case 3:
      Os(n), et();
      break;
    case 5:
      as(n);
      break;
    case 1:
      pe(n.type) && Hr(n);
      break;
    case 4:
      pi(n, n.stateNode.containerInfo);
      break;
    case 10:
      var r = n.type._context, l = n.memoizedProps.value;
      D(Wr, r._currentValue), r._currentValue = l;
      break;
    case 13:
      if (r = n.memoizedState, r !== null)
        return r.dehydrated !== null ? (D(B, B.current & 1), n.flags |= 128, null) : t & n.child.childLanes ? Ms(e, n, t) : (D(B, B.current & 1), e = Ye(e, n, t), e !== null ? e.sibling : null);
      D(B, B.current & 1);
      break;
    case 19:
      if (r = (t & n.childLanes) !== 0, e.flags & 128) {
        if (r) return Ds(e, n, t);
        n.flags |= 128;
      }
      if (l = n.memoizedState, l !== null && (l.rendering = null, l.tail = null, l.lastEffect = null), D(B, B.current), r) break;
      return null;
    case 22:
    case 23:
      return n.lanes = 0, Fs(e, n, t);
  }
  return Ye(e, n, t);
}
var Is, Lo, js, Us;
Is = function(e, n) {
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
Lo = function() {
};
js = function(e, n, t, r) {
  var l = e.memoizedProps;
  if (l !== r) {
    e = n.stateNode, En(Ae.current);
    var o = null;
    switch (t) {
      case "input":
        l = Zl(e, l), r = Zl(e, r), o = [];
        break;
      case "select":
        l = $({}, l, { value: void 0 }), r = $({}, r, { value: void 0 }), o = [];
        break;
      case "textarea":
        l = eo(e, l), r = eo(e, r), o = [];
        break;
      default:
        typeof l.onClick != "function" && typeof r.onClick == "function" && (e.onclick = Ar);
    }
    to(t, r);
    var i;
    t = null;
    for (f in l) if (!r.hasOwnProperty(f) && l.hasOwnProperty(f) && l[f] != null) if (f === "style") {
      var a = l[f];
      for (i in a) a.hasOwnProperty(i) && (t || (t = {}), t[i] = "");
    } else f !== "dangerouslySetInnerHTML" && f !== "children" && f !== "suppressContentEditableWarning" && f !== "suppressHydrationWarning" && f !== "autoFocus" && (Ft.hasOwnProperty(f) ? o || (o = []) : (o = o || []).push(f, null));
    for (f in r) {
      var u = r[f];
      if (a = l != null ? l[f] : void 0, r.hasOwnProperty(f) && u !== a && (u != null || a != null)) if (f === "style") if (a) {
        for (i in a) !a.hasOwnProperty(i) || u && u.hasOwnProperty(i) || (t || (t = {}), t[i] = "");
        for (i in u) u.hasOwnProperty(i) && a[i] !== u[i] && (t || (t = {}), t[i] = u[i]);
      } else t || (o || (o = []), o.push(
        f,
        t
      )), t = u;
      else f === "dangerouslySetInnerHTML" ? (u = u ? u.__html : void 0, a = a ? a.__html : void 0, u != null && a !== u && (o = o || []).push(f, u)) : f === "children" ? typeof u != "string" && typeof u != "number" || (o = o || []).push(f, "" + u) : f !== "suppressContentEditableWarning" && f !== "suppressHydrationWarning" && (Ft.hasOwnProperty(f) ? (u != null && f === "onScroll" && I("scroll", e), o || a === u || (o = [])) : (o = o || []).push(f, u));
    }
    t && (o = o || []).push("style", t);
    var f = o;
    (n.updateQueue = f) && (n.flags |= 4);
  }
};
Us = function(e, n, t, r) {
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
function ud(e, n, t) {
  var r = n.pendingProps;
  switch (ii(n), n.tag) {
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
      return pe(n.type) && Br(), re(n), null;
    case 3:
      return r = n.stateNode, tt(), j(de), j(oe), mi(), r.pendingContext && (r.context = r.pendingContext, r.pendingContext = null), (e === null || e.child === null) && (dr(n) ? n.flags |= 4 : e === null || e.memoizedState.isDehydrated && !(n.flags & 256) || (n.flags |= 1024, Fe !== null && (Uo(Fe), Fe = null))), Lo(e, n), re(n), null;
    case 5:
      hi(n);
      var l = En(Vt.current);
      if (t = n.type, e !== null && n.stateNode != null) js(e, n, t, r, l), e.ref !== n.ref && (n.flags |= 512, n.flags |= 2097152);
      else {
        if (!r) {
          if (n.stateNode === null) throw Error(v(166));
          return re(n), null;
        }
        if (e = En(Ae.current), dr(n)) {
          r = n.stateNode, t = n.type;
          var o = n.memoizedProps;
          switch (r[je] = n, r[Ht] = o, e = (n.mode & 1) !== 0, t) {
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
              Bi(r, o), I("invalid", r);
              break;
            case "select":
              r._wrapperState = { wasMultiple: !!o.multiple }, I("invalid", r);
              break;
            case "textarea":
              $i(r, o), I("invalid", r);
          }
          to(t, o), l = null;
          for (var i in o) if (o.hasOwnProperty(i)) {
            var a = o[i];
            i === "children" ? typeof a == "string" ? r.textContent !== a && (o.suppressHydrationWarning !== !0 && fr(r.textContent, a, e), l = ["children", a]) : typeof a == "number" && r.textContent !== "" + a && (o.suppressHydrationWarning !== !0 && fr(
              r.textContent,
              a,
              e
            ), l = ["children", "" + a]) : Ft.hasOwnProperty(i) && a != null && i === "onScroll" && I("scroll", r);
          }
          switch (t) {
            case "input":
              rr(r), Hi(r, o, !0);
              break;
            case "textarea":
              rr(r), Vi(r);
              break;
            case "select":
            case "option":
              break;
            default:
              typeof o.onClick == "function" && (r.onclick = Ar);
          }
          r = l, n.updateQueue = r, r !== null && (n.flags |= 4);
        } else {
          i = l.nodeType === 9 ? l : l.ownerDocument, e === "http://www.w3.org/1999/xhtml" && (e = du(t)), e === "http://www.w3.org/1999/xhtml" ? t === "script" ? (e = i.createElement("div"), e.innerHTML = "<script><\/script>", e = e.removeChild(e.firstChild)) : typeof r.is == "string" ? e = i.createElement(t, { is: r.is }) : (e = i.createElement(t), t === "select" && (i = e, r.multiple ? i.multiple = !0 : r.size && (i.size = r.size))) : e = i.createElementNS(e, t), e[je] = n, e[Ht] = r, Is(e, n, !1, !1), n.stateNode = e;
          e: {
            switch (i = ro(t, r), t) {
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
                Bi(e, r), l = Zl(e, r), I("invalid", e);
                break;
              case "option":
                l = r;
                break;
              case "select":
                e._wrapperState = { wasMultiple: !!r.multiple }, l = $({}, r, { value: void 0 }), I("invalid", e);
                break;
              case "textarea":
                $i(e, r), l = eo(e, r), I("invalid", e);
                break;
              default:
                l = r;
            }
            to(t, l), a = l;
            for (o in a) if (a.hasOwnProperty(o)) {
              var u = a[o];
              o === "style" ? mu(e, u) : o === "dangerouslySetInnerHTML" ? (u = u ? u.__html : void 0, u != null && pu(e, u)) : o === "children" ? typeof u == "string" ? (t !== "textarea" || u !== "") && Rt(e, u) : typeof u == "number" && Rt(e, "" + u) : o !== "suppressContentEditableWarning" && o !== "suppressHydrationWarning" && o !== "autoFocus" && (Ft.hasOwnProperty(o) ? u != null && o === "onScroll" && I("scroll", e) : u != null && Qo(e, o, u, i));
            }
            switch (t) {
              case "input":
                rr(e), Hi(e, r, !1);
                break;
              case "textarea":
                rr(e), Vi(e);
                break;
              case "option":
                r.value != null && e.setAttribute("value", "" + dn(r.value));
                break;
              case "select":
                e.multiple = !!r.multiple, o = r.value, o != null ? Gn(e, !!r.multiple, o, !1) : r.defaultValue != null && Gn(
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
      if (e && n.stateNode != null) Us(e, n, e.memoizedProps, r);
      else {
        if (typeof r != "string" && n.stateNode === null) throw Error(v(166));
        if (t = En(Vt.current), En(Ae.current), dr(n)) {
          if (r = n.stateNode, t = n.memoizedProps, r[je] = n, (o = r.nodeValue !== t) && (e = ye, e !== null)) switch (e.tag) {
            case 3:
              fr(r.nodeValue, t, (e.mode & 1) !== 0);
              break;
            case 5:
              e.memoizedProps.suppressHydrationWarning !== !0 && fr(r.nodeValue, t, (e.mode & 1) !== 0);
          }
          o && (n.flags |= 4);
        } else r = (t.nodeType === 9 ? t : t.ownerDocument).createTextNode(r), r[je] = n, n.stateNode = r;
      }
      return re(n), null;
    case 13:
      if (j(B), r = n.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
        if (A && ge !== null && n.mode & 1 && !(n.flags & 128)) ts(), et(), n.flags |= 98560, o = !1;
        else if (o = dr(n), r !== null && r.dehydrated !== null) {
          if (e === null) {
            if (!o) throw Error(v(318));
            if (o = n.memoizedState, o = o !== null ? o.dehydrated : null, !o) throw Error(v(317));
            o[je] = n;
          } else et(), !(n.flags & 128) && (n.memoizedState = null), n.flags |= 4;
          re(n), o = !1;
        } else Fe !== null && (Uo(Fe), Fe = null), o = !0;
        if (!o) return n.flags & 65536 ? n : null;
      }
      return n.flags & 128 ? (n.lanes = t, n) : (r = r !== null, r !== (e !== null && e.memoizedState !== null) && r && (n.child.flags |= 8192, n.mode & 1 && (e === null || B.current & 1 ? X === 0 && (X = 3) : Ni())), n.updateQueue !== null && (n.flags |= 4), re(n), null);
    case 4:
      return tt(), Lo(e, n), e === null && At(n.stateNode.containerInfo), re(n), null;
    case 10:
      return ci(n.type._context), re(n), null;
    case 17:
      return pe(n.type) && Br(), re(n), null;
    case 19:
      if (j(B), o = n.memoizedState, o === null) return re(n), null;
      if (r = (n.flags & 128) !== 0, i = o.rendering, i === null) if (r) gt(o, !1);
      else {
        if (X !== 0 || e !== null && e.flags & 128) for (e = n.child; e !== null; ) {
          if (i = Kr(e), i !== null) {
            for (n.flags |= 128, gt(o, !1), r = i.updateQueue, r !== null && (n.updateQueue = r, n.flags |= 4), n.subtreeFlags = 0, r = t, t = n.child; t !== null; ) o = t, e = r, o.flags &= 14680066, i = o.alternate, i === null ? (o.childLanes = 0, o.lanes = e, o.child = null, o.subtreeFlags = 0, o.memoizedProps = null, o.memoizedState = null, o.updateQueue = null, o.dependencies = null, o.stateNode = null) : (o.childLanes = i.childLanes, o.lanes = i.lanes, o.child = i.child, o.subtreeFlags = 0, o.deletions = null, o.memoizedProps = i.memoizedProps, o.memoizedState = i.memoizedState, o.updateQueue = i.updateQueue, o.type = i.type, e = i.dependencies, o.dependencies = e === null ? null : { lanes: e.lanes, firstContext: e.firstContext }), t = t.sibling;
            return D(B, B.current & 1 | 2), n.child;
          }
          e = e.sibling;
        }
        o.tail !== null && G() > lt && (n.flags |= 128, r = !0, gt(o, !1), n.lanes = 4194304);
      }
      else {
        if (!r) if (e = Kr(i), e !== null) {
          if (n.flags |= 128, r = !0, t = e.updateQueue, t !== null && (n.updateQueue = t, n.flags |= 4), gt(o, !0), o.tail === null && o.tailMode === "hidden" && !i.alternate && !A) return re(n), null;
        } else 2 * G() - o.renderingStartTime > lt && t !== 1073741824 && (n.flags |= 128, r = !0, gt(o, !1), n.lanes = 4194304);
        o.isBackwards ? (i.sibling = n.child, n.child = i) : (t = o.last, t !== null ? t.sibling = i : n.child = i, o.last = i);
      }
      return o.tail !== null ? (n = o.tail, o.rendering = n, o.tail = n.sibling, o.renderingStartTime = G(), n.sibling = null, t = B.current, D(B, r ? t & 1 | 2 : t & 1), n) : (re(n), null);
    case 22:
    case 23:
      return Pi(), r = n.memoizedState !== null, e !== null && e.memoizedState !== null !== r && (n.flags |= 8192), r && n.mode & 1 ? me & 1073741824 && (re(n), n.subtreeFlags & 6 && (n.flags |= 8192)) : re(n), null;
    case 24:
      return null;
    case 25:
      return null;
  }
  throw Error(v(156, n.tag));
}
function sd(e, n) {
  switch (ii(n), n.tag) {
    case 1:
      return pe(n.type) && Br(), e = n.flags, e & 65536 ? (n.flags = e & -65537 | 128, n) : null;
    case 3:
      return tt(), j(de), j(oe), mi(), e = n.flags, e & 65536 && !(e & 128) ? (n.flags = e & -65537 | 128, n) : null;
    case 5:
      return hi(n), null;
    case 13:
      if (j(B), e = n.memoizedState, e !== null && e.dehydrated !== null) {
        if (n.alternate === null) throw Error(v(340));
        et();
      }
      return e = n.flags, e & 65536 ? (n.flags = e & -65537 | 128, n) : null;
    case 19:
      return j(B), null;
    case 4:
      return tt(), null;
    case 10:
      return ci(n.type._context), null;
    case 22:
    case 23:
      return Pi(), null;
    case 24:
      return null;
    default:
      return null;
  }
}
var mr = !1, le = !1, cd = typeof WeakSet == "function" ? WeakSet : Set, C = null;
function Wn(e, n) {
  var t = e.ref;
  if (t !== null) if (typeof t == "function") try {
    t(null);
  } catch (r) {
    V(e, n, r);
  }
  else t.current = null;
}
function Fo(e, n, t) {
  try {
    t();
  } catch (r) {
    V(e, n, r);
  }
}
var Ra = !1;
function fd(e, n) {
  if (ho = Ir, e = Vu(), li(e)) {
    if ("selectionStart" in e) var t = { start: e.selectionStart, end: e.selectionEnd };
    else e: {
      t = (t = e.ownerDocument) && t.defaultView || window;
      var r = t.getSelection && t.getSelection();
      if (r && r.rangeCount !== 0) {
        t = r.anchorNode;
        var l = r.anchorOffset, o = r.focusNode;
        r = r.focusOffset;
        try {
          t.nodeType, o.nodeType;
        } catch {
          t = null;
          break e;
        }
        var i = 0, a = -1, u = -1, f = 0, g = 0, m = e, h = null;
        n: for (; ; ) {
          for (var k; m !== t || l !== 0 && m.nodeType !== 3 || (a = i + l), m !== o || r !== 0 && m.nodeType !== 3 || (u = i + r), m.nodeType === 3 && (i += m.nodeValue.length), (k = m.firstChild) !== null; )
            h = m, m = k;
          for (; ; ) {
            if (m === e) break n;
            if (h === t && ++f === l && (a = i), h === o && ++g === r && (u = i), (k = m.nextSibling) !== null) break;
            m = h, h = m.parentNode;
          }
          m = k;
        }
        t = a === -1 || u === -1 ? null : { start: a, end: u };
      } else t = null;
    }
    t = t || { start: 0, end: 0 };
  } else t = null;
  for (mo = { focusedElem: e, selectionRange: t }, Ir = !1, C = n; C !== null; ) if (n = C, e = n.child, (n.subtreeFlags & 1028) !== 0 && e !== null) e.return = n, C = e;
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
            var S = w.memoizedProps, U = w.memoizedState, d = n.stateNode, c = d.getSnapshotBeforeUpdate(n.elementType === n.type ? S : Te(n.type, S), U);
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
      V(n, n.return, y);
    }
    if (e = n.sibling, e !== null) {
      e.return = n.return, C = e;
      break;
    }
    C = n.return;
  }
  return w = Ra, Ra = !1, w;
}
function zt(e, n, t) {
  var r = n.updateQueue;
  if (r = r !== null ? r.lastEffect : null, r !== null) {
    var l = r = r.next;
    do {
      if ((l.tag & e) === e) {
        var o = l.destroy;
        l.destroy = void 0, o !== void 0 && Fo(n, t, o);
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
function Ro(e) {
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
function As(e) {
  var n = e.alternate;
  n !== null && (e.alternate = null, As(n)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (n = e.stateNode, n !== null && (delete n[je], delete n[Ht], delete n[vo], delete n[Kf], delete n[Yf])), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
}
function Bs(e) {
  return e.tag === 5 || e.tag === 3 || e.tag === 4;
}
function Oa(e) {
  e: for (; ; ) {
    for (; e.sibling === null; ) {
      if (e.return === null || Bs(e.return)) return null;
      e = e.return;
    }
    for (e.sibling.return = e.return, e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18; ) {
      if (e.flags & 2 || e.child === null || e.tag === 4) continue e;
      e.child.return = e, e = e.child;
    }
    if (!(e.flags & 2)) return e.stateNode;
  }
}
function Oo(e, n, t) {
  var r = e.tag;
  if (r === 5 || r === 6) e = e.stateNode, n ? t.nodeType === 8 ? t.parentNode.insertBefore(e, n) : t.insertBefore(e, n) : (t.nodeType === 8 ? (n = t.parentNode, n.insertBefore(e, t)) : (n = t, n.appendChild(e)), t = t._reactRootContainer, t != null || n.onclick !== null || (n.onclick = Ar));
  else if (r !== 4 && (e = e.child, e !== null)) for (Oo(e, n, t), e = e.sibling; e !== null; ) Oo(e, n, t), e = e.sibling;
}
function Mo(e, n, t) {
  var r = e.tag;
  if (r === 5 || r === 6) e = e.stateNode, n ? t.insertBefore(e, n) : t.appendChild(e);
  else if (r !== 4 && (e = e.child, e !== null)) for (Mo(e, n, t), e = e.sibling; e !== null; ) Mo(e, n, t), e = e.sibling;
}
var b = null, Le = !1;
function Je(e, n, t) {
  for (t = t.child; t !== null; ) Hs(e, n, t), t = t.sibling;
}
function Hs(e, n, t) {
  if (Ue && typeof Ue.onCommitFiberUnmount == "function") try {
    Ue.onCommitFiberUnmount(tl, t);
  } catch {
  }
  switch (t.tag) {
    case 5:
      le || Wn(t, n);
    case 6:
      var r = b, l = Le;
      b = null, Je(e, n, t), b = r, Le = l, b !== null && (Le ? (e = b, t = t.stateNode, e.nodeType === 8 ? e.parentNode.removeChild(t) : e.removeChild(t)) : b.removeChild(t.stateNode));
      break;
    case 18:
      b !== null && (Le ? (e = b, t = t.stateNode, e.nodeType === 8 ? Il(e.parentNode, t) : e.nodeType === 1 && Il(e, t), It(e)) : Il(b, t.stateNode));
      break;
    case 4:
      r = b, l = Le, b = t.stateNode.containerInfo, Le = !0, Je(e, n, t), b = r, Le = l;
      break;
    case 0:
    case 11:
    case 14:
    case 15:
      if (!le && (r = t.updateQueue, r !== null && (r = r.lastEffect, r !== null))) {
        l = r = r.next;
        do {
          var o = l, i = o.destroy;
          o = o.tag, i !== void 0 && (o & 2 || o & 4) && Fo(t, n, i), l = l.next;
        } while (l !== r);
      }
      Je(e, n, t);
      break;
    case 1:
      if (!le && (Wn(t, n), r = t.stateNode, typeof r.componentWillUnmount == "function")) try {
        r.props = t.memoizedProps, r.state = t.memoizedState, r.componentWillUnmount();
      } catch (a) {
        V(t, n, a);
      }
      Je(e, n, t);
      break;
    case 21:
      Je(e, n, t);
      break;
    case 22:
      t.mode & 1 ? (le = (r = le) || t.memoizedState !== null, Je(e, n, t), le = r) : Je(e, n, t);
      break;
    default:
      Je(e, n, t);
  }
}
function Ma(e) {
  var n = e.updateQueue;
  if (n !== null) {
    e.updateQueue = null;
    var t = e.stateNode;
    t === null && (t = e.stateNode = new cd()), n.forEach(function(r) {
      var l = wd.bind(null, e, r);
      t.has(r) || (t.add(r), r.then(l, l));
    });
  }
}
function ze(e, n) {
  var t = n.deletions;
  if (t !== null) for (var r = 0; r < t.length; r++) {
    var l = t[r];
    try {
      var o = e, i = n, a = i;
      e: for (; a !== null; ) {
        switch (a.tag) {
          case 5:
            b = a.stateNode, Le = !1;
            break e;
          case 3:
            b = a.stateNode.containerInfo, Le = !0;
            break e;
          case 4:
            b = a.stateNode.containerInfo, Le = !0;
            break e;
        }
        a = a.return;
      }
      if (b === null) throw Error(v(160));
      Hs(o, i, l), b = null, Le = !1;
      var u = l.alternate;
      u !== null && (u.return = null), l.return = null;
    } catch (f) {
      V(l, n, f);
    }
  }
  if (n.subtreeFlags & 12854) for (n = n.child; n !== null; ) $s(n, e), n = n.sibling;
}
function $s(e, n) {
  var t = e.alternate, r = e.flags;
  switch (e.tag) {
    case 0:
    case 11:
    case 14:
    case 15:
      if (ze(n, e), De(e), r & 4) {
        try {
          zt(3, e, e.return), cl(3, e);
        } catch (S) {
          V(e, e.return, S);
        }
        try {
          zt(5, e, e.return);
        } catch (S) {
          V(e, e.return, S);
        }
      }
      break;
    case 1:
      ze(n, e), De(e), r & 512 && t !== null && Wn(t, t.return);
      break;
    case 5:
      if (ze(n, e), De(e), r & 512 && t !== null && Wn(t, t.return), e.flags & 32) {
        var l = e.stateNode;
        try {
          Rt(l, "");
        } catch (S) {
          V(e, e.return, S);
        }
      }
      if (r & 4 && (l = e.stateNode, l != null)) {
        var o = e.memoizedProps, i = t !== null ? t.memoizedProps : o, a = e.type, u = e.updateQueue;
        if (e.updateQueue = null, u !== null) try {
          a === "input" && o.type === "radio" && o.name != null && cu(l, o), ro(a, i);
          var f = ro(a, o);
          for (i = 0; i < u.length; i += 2) {
            var g = u[i], m = u[i + 1];
            g === "style" ? mu(l, m) : g === "dangerouslySetInnerHTML" ? pu(l, m) : g === "children" ? Rt(l, m) : Qo(l, g, m, f);
          }
          switch (a) {
            case "input":
              ql(l, o);
              break;
            case "textarea":
              fu(l, o);
              break;
            case "select":
              var h = l._wrapperState.wasMultiple;
              l._wrapperState.wasMultiple = !!o.multiple;
              var k = o.value;
              k != null ? Gn(l, !!o.multiple, k, !1) : h !== !!o.multiple && (o.defaultValue != null ? Gn(
                l,
                !!o.multiple,
                o.defaultValue,
                !0
              ) : Gn(l, !!o.multiple, o.multiple ? [] : "", !1));
          }
          l[Ht] = o;
        } catch (S) {
          V(e, e.return, S);
        }
      }
      break;
    case 6:
      if (ze(n, e), De(e), r & 4) {
        if (e.stateNode === null) throw Error(v(162));
        l = e.stateNode, o = e.memoizedProps;
        try {
          l.nodeValue = o;
        } catch (S) {
          V(e, e.return, S);
        }
      }
      break;
    case 3:
      if (ze(n, e), De(e), r & 4 && t !== null && t.memoizedState.isDehydrated) try {
        It(n.containerInfo);
      } catch (S) {
        V(e, e.return, S);
      }
      break;
    case 4:
      ze(n, e), De(e);
      break;
    case 13:
      ze(n, e), De(e), l = e.child, l.flags & 8192 && (o = l.memoizedState !== null, l.stateNode.isHidden = o, !o || l.alternate !== null && l.alternate.memoizedState !== null || (_i = G())), r & 4 && Ma(e);
      break;
    case 22:
      if (g = t !== null && t.memoizedState !== null, e.mode & 1 ? (le = (f = le) || g, ze(n, e), le = f) : ze(n, e), De(e), r & 8192) {
        if (f = e.memoizedState !== null, (e.stateNode.isHidden = f) && !g && e.mode & 1) for (C = e, g = e.child; g !== null; ) {
          for (m = C = g; C !== null; ) {
            switch (h = C, k = h.child, h.tag) {
              case 0:
              case 11:
              case 14:
              case 15:
                zt(4, h, h.return);
                break;
              case 1:
                Wn(h, h.return);
                var w = h.stateNode;
                if (typeof w.componentWillUnmount == "function") {
                  r = h, t = h.return;
                  try {
                    n = r, w.props = n.memoizedProps, w.state = n.memoizedState, w.componentWillUnmount();
                  } catch (S) {
                    V(r, t, S);
                  }
                }
                break;
              case 5:
                Wn(h, h.return);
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
                l = m.stateNode, f ? (o = l.style, typeof o.setProperty == "function" ? o.setProperty("display", "none", "important") : o.display = "none") : (a = m.stateNode, u = m.memoizedProps.style, i = u != null && u.hasOwnProperty("display") ? u.display : null, a.style.display = hu("display", i));
              } catch (S) {
                V(e, e.return, S);
              }
            }
          } else if (m.tag === 6) {
            if (g === null) try {
              m.stateNode.nodeValue = f ? "" : m.memoizedProps;
            } catch (S) {
              V(e, e.return, S);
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
      ze(n, e), De(e), r & 4 && Ma(e);
      break;
    case 21:
      break;
    default:
      ze(
        n,
        e
      ), De(e);
  }
}
function De(e) {
  var n = e.flags;
  if (n & 2) {
    try {
      e: {
        for (var t = e.return; t !== null; ) {
          if (Bs(t)) {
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
          var o = Oa(e);
          Mo(e, o, l);
          break;
        case 3:
        case 4:
          var i = r.stateNode.containerInfo, a = Oa(e);
          Oo(e, a, i);
          break;
        default:
          throw Error(v(161));
      }
    } catch (u) {
      V(e, e.return, u);
    }
    e.flags &= -3;
  }
  n & 4096 && (e.flags &= -4097);
}
function dd(e, n, t) {
  C = e, Vs(e);
}
function Vs(e, n, t) {
  for (var r = (e.mode & 1) !== 0; C !== null; ) {
    var l = C, o = l.child;
    if (l.tag === 22 && r) {
      var i = l.memoizedState !== null || mr;
      if (!i) {
        var a = l.alternate, u = a !== null && a.memoizedState !== null || le;
        a = mr;
        var f = le;
        if (mr = i, (le = u) && !f) for (C = l; C !== null; ) i = C, u = i.child, i.tag === 22 && i.memoizedState !== null ? ja(l) : u !== null ? (u.return = i, C = u) : ja(l);
        for (; o !== null; ) C = o, Vs(o), o = o.sibling;
        C = l, mr = a, le = f;
      }
      Da(e);
    } else l.subtreeFlags & 8772 && o !== null ? (o.return = l, C = o) : Da(e);
  }
}
function Da(e) {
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
            var o = n.updateQueue;
            o !== null && ka(n, o, r);
            break;
          case 3:
            var i = n.updateQueue;
            if (i !== null) {
              if (t = null, n.child !== null) switch (n.child.tag) {
                case 5:
                  t = n.child.stateNode;
                  break;
                case 1:
                  t = n.child.stateNode;
              }
              ka(n, i, t);
            }
            break;
          case 5:
            var a = n.stateNode;
            if (t === null && n.flags & 4) {
              t = a;
              var u = n.memoizedProps;
              switch (n.type) {
                case "button":
                case "input":
                case "select":
                case "textarea":
                  u.autoFocus && t.focus();
                  break;
                case "img":
                  u.src && (t.src = u.src);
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
        le || n.flags & 512 && Ro(n);
      } catch (h) {
        V(n, n.return, h);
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
function ja(e) {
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
          } catch (u) {
            V(n, t, u);
          }
          break;
        case 1:
          var r = n.stateNode;
          if (typeof r.componentDidMount == "function") {
            var l = n.return;
            try {
              r.componentDidMount();
            } catch (u) {
              V(n, l, u);
            }
          }
          var o = n.return;
          try {
            Ro(n);
          } catch (u) {
            V(n, o, u);
          }
          break;
        case 5:
          var i = n.return;
          try {
            Ro(n);
          } catch (u) {
            V(n, i, u);
          }
      }
    } catch (u) {
      V(n, n.return, u);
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
var pd = Math.ceil, Jr = Xe.ReactCurrentDispatcher, Ci = Xe.ReactCurrentOwner, _e = Xe.ReactCurrentBatchConfig, O = 0, q = null, K = null, ee = 0, me = 0, Qn = mn(0), X = 0, Kt = null, Tn = 0, fl = 0, Ei = 0, Tt = null, ce = null, _i = 0, lt = 1 / 0, Be = null, Zr = !1, Do = null, sn = null, gr = !1, tn = null, qr = 0, Lt = 0, Io = null, zr = -1, Tr = 0;
function ae() {
  return O & 6 ? G() : zr !== -1 ? zr : zr = G();
}
function cn(e) {
  return e.mode & 1 ? O & 2 && ee !== 0 ? ee & -ee : Jf.transition !== null ? (Tr === 0 && (Tr = Nu()), Tr) : (e = M, e !== 0 || (e = window.event, e = e === void 0 ? 16 : Mu(e.type)), e) : 1;
}
function Oe(e, n, t, r) {
  if (50 < Lt) throw Lt = 0, Io = null, Error(v(185));
  Xt(e, t, r), (!(O & 2) || e !== q) && (e === q && (!(O & 2) && (fl |= t), X === 4 && en(e, ee)), he(e, r), t === 1 && O === 0 && !(n.mode & 1) && (lt = G() + 500, al && gn()));
}
function he(e, n) {
  var t = e.callbackNode;
  Xc(e, n);
  var r = Dr(e, e === q ? ee : 0);
  if (r === 0) t !== null && Gi(t), e.callbackNode = null, e.callbackPriority = 0;
  else if (n = r & -r, e.callbackPriority !== n) {
    if (t != null && Gi(t), n === 1) e.tag === 0 ? Xf(Ua.bind(null, e)) : bu(Ua.bind(null, e)), Qf(function() {
      !(O & 6) && gn();
    }), t = null;
    else {
      switch (zu(r)) {
        case 1:
          t = Jo;
          break;
        case 4:
          t = xu;
          break;
        case 16:
          t = Mr;
          break;
        case 536870912:
          t = Pu;
          break;
        default:
          t = Mr;
      }
      t = Zs(t, Ws.bind(null, e));
    }
    e.callbackPriority = n, e.callbackNode = t;
  }
}
function Ws(e, n) {
  if (zr = -1, Tr = 0, O & 6) throw Error(v(327));
  var t = e.callbackNode;
  if (Zn() && e.callbackNode !== t) return null;
  var r = Dr(e, e === q ? ee : 0);
  if (r === 0) return null;
  if (r & 30 || r & e.expiredLanes || n) n = br(e, r);
  else {
    n = r;
    var l = O;
    O |= 2;
    var o = Gs();
    (q !== e || ee !== n) && (Be = null, lt = G() + 500, _n(e, n));
    do
      try {
        gd();
        break;
      } catch (a) {
        Qs(e, a);
      }
    while (!0);
    si(), Jr.current = o, O = l, K !== null ? n = 0 : (q = null, ee = 0, n = X);
  }
  if (n !== 0) {
    if (n === 2 && (l = uo(e), l !== 0 && (r = l, n = jo(e, l))), n === 1) throw t = Kt, _n(e, 0), en(e, r), he(e, G()), t;
    if (n === 6) en(e, r);
    else {
      if (l = e.current.alternate, !(r & 30) && !hd(l) && (n = br(e, r), n === 2 && (o = uo(e), o !== 0 && (r = o, n = jo(e, o))), n === 1)) throw t = Kt, _n(e, 0), en(e, r), he(e, G()), t;
      switch (e.finishedWork = l, e.finishedLanes = r, n) {
        case 0:
        case 1:
          throw Error(v(345));
        case 2:
          wn(e, ce, Be);
          break;
        case 3:
          if (en(e, r), (r & 130023424) === r && (n = _i + 500 - G(), 10 < n)) {
            if (Dr(e, 0) !== 0) break;
            if (l = e.suspendedLanes, (l & r) !== r) {
              ae(), e.pingedLanes |= e.suspendedLanes & l;
              break;
            }
            e.timeoutHandle = yo(wn.bind(null, e, ce, Be), n);
            break;
          }
          wn(e, ce, Be);
          break;
        case 4:
          if (en(e, r), (r & 4194240) === r) break;
          for (n = e.eventTimes, l = -1; 0 < r; ) {
            var i = 31 - Re(r);
            o = 1 << i, i = n[i], i > l && (l = i), r &= ~o;
          }
          if (r = l, r = G() - r, r = (120 > r ? 120 : 480 > r ? 480 : 1080 > r ? 1080 : 1920 > r ? 1920 : 3e3 > r ? 3e3 : 4320 > r ? 4320 : 1960 * pd(r / 1960)) - r, 10 < r) {
            e.timeoutHandle = yo(wn.bind(null, e, ce, Be), r);
            break;
          }
          wn(e, ce, Be);
          break;
        case 5:
          wn(e, ce, Be);
          break;
        default:
          throw Error(v(329));
      }
    }
  }
  return he(e, G()), e.callbackNode === t ? Ws.bind(null, e) : null;
}
function jo(e, n) {
  var t = Tt;
  return e.current.memoizedState.isDehydrated && (_n(e, n).flags |= 256), e = br(e, n), e !== 2 && (n = ce, ce = t, n !== null && Uo(n)), e;
}
function Uo(e) {
  ce === null ? ce = e : ce.push.apply(ce, e);
}
function hd(e) {
  for (var n = e; ; ) {
    if (n.flags & 16384) {
      var t = n.updateQueue;
      if (t !== null && (t = t.stores, t !== null)) for (var r = 0; r < t.length; r++) {
        var l = t[r], o = l.getSnapshot;
        l = l.value;
        try {
          if (!Me(o(), l)) return !1;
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
  for (n &= ~Ei, n &= ~fl, e.suspendedLanes |= n, e.pingedLanes &= ~n, e = e.expirationTimes; 0 < n; ) {
    var t = 31 - Re(n), r = 1 << t;
    e[t] = -1, n &= ~r;
  }
}
function Ua(e) {
  if (O & 6) throw Error(v(327));
  Zn();
  var n = Dr(e, 0);
  if (!(n & 1)) return he(e, G()), null;
  var t = br(e, n);
  if (e.tag !== 0 && t === 2) {
    var r = uo(e);
    r !== 0 && (n = r, t = jo(e, r));
  }
  if (t === 1) throw t = Kt, _n(e, 0), en(e, n), he(e, G()), t;
  if (t === 6) throw Error(v(345));
  return e.finishedWork = e.current.alternate, e.finishedLanes = n, wn(e, ce, Be), he(e, G()), null;
}
function xi(e, n) {
  var t = O;
  O |= 1;
  try {
    return e(n);
  } finally {
    O = t, O === 0 && (lt = G() + 500, al && gn());
  }
}
function Ln(e) {
  tn !== null && tn.tag === 0 && !(O & 6) && Zn();
  var n = O;
  O |= 1;
  var t = _e.transition, r = M;
  try {
    if (_e.transition = null, M = 1, e) return e();
  } finally {
    M = r, _e.transition = t, O = n, !(O & 6) && gn();
  }
}
function Pi() {
  me = Qn.current, j(Qn);
}
function _n(e, n) {
  e.finishedWork = null, e.finishedLanes = 0;
  var t = e.timeoutHandle;
  if (t !== -1 && (e.timeoutHandle = -1, Wf(t)), K !== null) for (t = K.return; t !== null; ) {
    var r = t;
    switch (ii(r), r.tag) {
      case 1:
        r = r.type.childContextTypes, r != null && Br();
        break;
      case 3:
        tt(), j(de), j(oe), mi();
        break;
      case 5:
        hi(r);
        break;
      case 4:
        tt();
        break;
      case 13:
        j(B);
        break;
      case 19:
        j(B);
        break;
      case 10:
        ci(r.type._context);
        break;
      case 22:
      case 23:
        Pi();
    }
    t = t.return;
  }
  if (q = e, K = e = fn(e.current, null), ee = me = n, X = 0, Kt = null, Ei = fl = Tn = 0, ce = Tt = null, Cn !== null) {
    for (n = 0; n < Cn.length; n++) if (t = Cn[n], r = t.interleaved, r !== null) {
      t.interleaved = null;
      var l = r.next, o = t.pending;
      if (o !== null) {
        var i = o.next;
        o.next = l, r.next = i;
      }
      t.pending = r;
    }
    Cn = null;
  }
  return e;
}
function Qs(e, n) {
  do {
    var t = K;
    try {
      if (si(), xr.current = Xr, Yr) {
        for (var r = H.memoizedState; r !== null; ) {
          var l = r.queue;
          l !== null && (l.pending = null), r = r.next;
        }
        Yr = !1;
      }
      if (zn = 0, Z = Y = H = null, Nt = !1, Wt = 0, Ci.current = null, t === null || t.return === null) {
        X = 1, Kt = n, K = null;
        break;
      }
      e: {
        var o = e, i = t.return, a = t, u = n;
        if (n = ee, a.flags |= 32768, u !== null && typeof u == "object" && typeof u.then == "function") {
          var f = u, g = a, m = g.tag;
          if (!(g.mode & 1) && (m === 0 || m === 11 || m === 15)) {
            var h = g.alternate;
            h ? (g.updateQueue = h.updateQueue, g.memoizedState = h.memoizedState, g.lanes = h.lanes) : (g.updateQueue = null, g.memoizedState = null);
          }
          var k = xa(i);
          if (k !== null) {
            k.flags &= -257, Pa(k, i, a, o, n), k.mode & 1 && _a(o, f, n), n = k, u = f;
            var w = n.updateQueue;
            if (w === null) {
              var S = /* @__PURE__ */ new Set();
              S.add(u), n.updateQueue = S;
            } else w.add(u);
            break e;
          } else {
            if (!(n & 1)) {
              _a(o, f, n), Ni();
              break e;
            }
            u = Error(v(426));
          }
        } else if (A && a.mode & 1) {
          var U = xa(i);
          if (U !== null) {
            !(U.flags & 65536) && (U.flags |= 256), Pa(U, i, a, o, n), ai(rt(u, a));
            break e;
          }
        }
        o = u = rt(u, a), X !== 4 && (X = 2), Tt === null ? Tt = [o] : Tt.push(o), o = i;
        do {
          switch (o.tag) {
            case 3:
              o.flags |= 65536, n &= -n, o.lanes |= n;
              var d = zs(o, u, n);
              va(o, d);
              break e;
            case 1:
              a = u;
              var c = o.type, p = o.stateNode;
              if (!(o.flags & 128) && (typeof c.getDerivedStateFromError == "function" || p !== null && typeof p.componentDidCatch == "function" && (sn === null || !sn.has(p)))) {
                o.flags |= 65536, n &= -n, o.lanes |= n;
                var y = Ts(o, a, n);
                va(o, y);
                break e;
              }
          }
          o = o.return;
        } while (o !== null);
      }
      Ys(t);
    } catch (E) {
      n = E, K === t && t !== null && (K = t = t.return);
      continue;
    }
    break;
  } while (!0);
}
function Gs() {
  var e = Jr.current;
  return Jr.current = Xr, e === null ? Xr : e;
}
function Ni() {
  (X === 0 || X === 3 || X === 2) && (X = 4), q === null || !(Tn & 268435455) && !(fl & 268435455) || en(q, ee);
}
function br(e, n) {
  var t = O;
  O |= 2;
  var r = Gs();
  (q !== e || ee !== n) && (Be = null, _n(e, n));
  do
    try {
      md();
      break;
    } catch (l) {
      Qs(e, l);
    }
  while (!0);
  if (si(), O = t, Jr.current = r, K !== null) throw Error(v(261));
  return q = null, ee = 0, X;
}
function md() {
  for (; K !== null; ) Ks(K);
}
function gd() {
  for (; K !== null && !Bc(); ) Ks(K);
}
function Ks(e) {
  var n = Js(e.alternate, e, me);
  e.memoizedProps = e.pendingProps, n === null ? Ys(e) : K = n, Ci.current = null;
}
function Ys(e) {
  var n = e;
  do {
    var t = n.alternate;
    if (e = n.return, n.flags & 32768) {
      if (t = sd(t, n), t !== null) {
        t.flags &= 32767, K = t;
        return;
      }
      if (e !== null) e.flags |= 32768, e.subtreeFlags = 0, e.deletions = null;
      else {
        X = 6, K = null;
        return;
      }
    } else if (t = ud(t, n, me), t !== null) {
      K = t;
      return;
    }
    if (n = n.sibling, n !== null) {
      K = n;
      return;
    }
    K = n = e;
  } while (n !== null);
  X === 0 && (X = 5);
}
function wn(e, n, t) {
  var r = M, l = _e.transition;
  try {
    _e.transition = null, M = 1, yd(e, n, t, r);
  } finally {
    _e.transition = l, M = r;
  }
  return null;
}
function yd(e, n, t, r) {
  do
    Zn();
  while (tn !== null);
  if (O & 6) throw Error(v(327));
  t = e.finishedWork;
  var l = e.finishedLanes;
  if (t === null) return null;
  if (e.finishedWork = null, e.finishedLanes = 0, t === e.current) throw Error(v(177));
  e.callbackNode = null, e.callbackPriority = 0;
  var o = t.lanes | t.childLanes;
  if (Jc(e, o), e === q && (K = q = null, ee = 0), !(t.subtreeFlags & 2064) && !(t.flags & 2064) || gr || (gr = !0, Zs(Mr, function() {
    return Zn(), null;
  })), o = (t.flags & 15990) !== 0, t.subtreeFlags & 15990 || o) {
    o = _e.transition, _e.transition = null;
    var i = M;
    M = 1;
    var a = O;
    O |= 4, Ci.current = null, fd(e, t), $s(t, e), jf(mo), Ir = !!ho, mo = ho = null, e.current = t, dd(t), Hc(), O = a, M = i, _e.transition = o;
  } else e.current = t;
  if (gr && (gr = !1, tn = e, qr = l), o = e.pendingLanes, o === 0 && (sn = null), Wc(t.stateNode), he(e, G()), n !== null) for (r = e.onRecoverableError, t = 0; t < n.length; t++) l = n[t], r(l.value, { componentStack: l.stack, digest: l.digest });
  if (Zr) throw Zr = !1, e = Do, Do = null, e;
  return qr & 1 && e.tag !== 0 && Zn(), o = e.pendingLanes, o & 1 ? e === Io ? Lt++ : (Lt = 0, Io = e) : Lt = 0, gn(), null;
}
function Zn() {
  if (tn !== null) {
    var e = zu(qr), n = _e.transition, t = M;
    try {
      if (_e.transition = null, M = 16 > e ? 16 : e, tn === null) var r = !1;
      else {
        if (e = tn, tn = null, qr = 0, O & 6) throw Error(v(331));
        var l = O;
        for (O |= 4, C = e.current; C !== null; ) {
          var o = C, i = o.child;
          if (C.flags & 16) {
            var a = o.deletions;
            if (a !== null) {
              for (var u = 0; u < a.length; u++) {
                var f = a[u];
                for (C = f; C !== null; ) {
                  var g = C;
                  switch (g.tag) {
                    case 0:
                    case 11:
                    case 15:
                      zt(8, g, o);
                  }
                  var m = g.child;
                  if (m !== null) m.return = g, C = m;
                  else for (; C !== null; ) {
                    g = C;
                    var h = g.sibling, k = g.return;
                    if (As(g), g === f) {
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
              var w = o.alternate;
              if (w !== null) {
                var S = w.child;
                if (S !== null) {
                  w.child = null;
                  do {
                    var U = S.sibling;
                    S.sibling = null, S = U;
                  } while (S !== null);
                }
              }
              C = o;
            }
          }
          if (o.subtreeFlags & 2064 && i !== null) i.return = o, C = i;
          else e: for (; C !== null; ) {
            if (o = C, o.flags & 2048) switch (o.tag) {
              case 0:
              case 11:
              case 15:
                zt(9, o, o.return);
            }
            var d = o.sibling;
            if (d !== null) {
              d.return = o.return, C = d;
              break e;
            }
            C = o.return;
          }
        }
        var c = e.current;
        for (C = c; C !== null; ) {
          i = C;
          var p = i.child;
          if (i.subtreeFlags & 2064 && p !== null) p.return = i, C = p;
          else e: for (i = c; C !== null; ) {
            if (a = C, a.flags & 2048) try {
              switch (a.tag) {
                case 0:
                case 11:
                case 15:
                  cl(9, a);
              }
            } catch (E) {
              V(a, a.return, E);
            }
            if (a === i) {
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
        if (O = l, gn(), Ue && typeof Ue.onPostCommitFiberRoot == "function") try {
          Ue.onPostCommitFiberRoot(tl, e);
        } catch {
        }
        r = !0;
      }
      return r;
    } finally {
      M = t, _e.transition = n;
    }
  }
  return !1;
}
function Aa(e, n, t) {
  n = rt(t, n), n = zs(e, n, 1), e = un(e, n, 1), n = ae(), e !== null && (Xt(e, 1, n), he(e, n));
}
function V(e, n, t) {
  if (e.tag === 3) Aa(e, e, t);
  else for (; n !== null; ) {
    if (n.tag === 3) {
      Aa(n, e, t);
      break;
    } else if (n.tag === 1) {
      var r = n.stateNode;
      if (typeof n.type.getDerivedStateFromError == "function" || typeof r.componentDidCatch == "function" && (sn === null || !sn.has(r))) {
        e = rt(t, e), e = Ts(n, e, 1), n = un(n, e, 1), e = ae(), n !== null && (Xt(n, 1, e), he(n, e));
        break;
      }
    }
    n = n.return;
  }
}
function vd(e, n, t) {
  var r = e.pingCache;
  r !== null && r.delete(n), n = ae(), e.pingedLanes |= e.suspendedLanes & t, q === e && (ee & t) === t && (X === 4 || X === 3 && (ee & 130023424) === ee && 500 > G() - _i ? _n(e, 0) : Ei |= t), he(e, n);
}
function Xs(e, n) {
  n === 0 && (e.mode & 1 ? (n = ir, ir <<= 1, !(ir & 130023424) && (ir = 4194304)) : n = 1);
  var t = ae();
  e = Ke(e, n), e !== null && (Xt(e, n, t), he(e, t));
}
function kd(e) {
  var n = e.memoizedState, t = 0;
  n !== null && (t = n.retryLane), Xs(e, t);
}
function wd(e, n) {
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
  r !== null && r.delete(n), Xs(e, t);
}
var Js;
Js = function(e, n, t) {
  if (e !== null) if (e.memoizedProps !== n.pendingProps || de.current) fe = !0;
  else {
    if (!(e.lanes & t) && !(n.flags & 128)) return fe = !1, ad(e, n, t);
    fe = !!(e.flags & 131072);
  }
  else fe = !1, A && n.flags & 1048576 && es(n, Vr, n.index);
  switch (n.lanes = 0, n.tag) {
    case 2:
      var r = n.type;
      Nr(e, n), e = n.pendingProps;
      var l = bn(n, oe.current);
      Jn(n, t), l = yi(null, n, r, e, l, t);
      var o = vi();
      return n.flags |= 1, typeof l == "object" && l !== null && typeof l.render == "function" && l.$$typeof === void 0 ? (n.tag = 1, n.memoizedState = null, n.updateQueue = null, pe(r) ? (o = !0, Hr(n)) : o = !1, n.memoizedState = l.state !== null && l.state !== void 0 ? l.state : null, di(n), l.updater = sl, n.stateNode = l, l._reactInternals = n, _o(n, r, e, t), n = No(null, n, r, !0, o, t)) : (n.tag = 0, A && o && oi(n), ie(null, n, l, t), n = n.child), n;
    case 16:
      r = n.elementType;
      e: {
        switch (Nr(e, n), e = n.pendingProps, l = r._init, r = l(r._payload), n.type = r, l = n.tag = Cd(r), e = Te(r, e), l) {
          case 0:
            n = Po(null, n, r, e, t);
            break e;
          case 1:
            n = Ta(null, n, r, e, t);
            break e;
          case 11:
            n = Na(null, n, r, e, t);
            break e;
          case 14:
            n = za(null, n, r, Te(r.type, e), t);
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
      return r = n.type, l = n.pendingProps, l = n.elementType === r ? l : Te(r, l), Po(e, n, r, l, t);
    case 1:
      return r = n.type, l = n.pendingProps, l = n.elementType === r ? l : Te(r, l), Ta(e, n, r, l, t);
    case 3:
      e: {
        if (Os(n), e === null) throw Error(v(387));
        r = n.pendingProps, o = n.memoizedState, l = o.element, is(e, n), Gr(n, r, null, t);
        var i = n.memoizedState;
        if (r = i.element, o.isDehydrated) if (o = { element: r, isDehydrated: !1, cache: i.cache, pendingSuspenseBoundaries: i.pendingSuspenseBoundaries, transitions: i.transitions }, n.updateQueue.baseState = o, n.memoizedState = o, n.flags & 256) {
          l = rt(Error(v(423)), n), n = La(e, n, r, t, l);
          break e;
        } else if (r !== l) {
          l = rt(Error(v(424)), n), n = La(e, n, r, t, l);
          break e;
        } else for (ge = an(n.stateNode.containerInfo.firstChild), ye = n, A = !0, Fe = null, t = ls(n, null, r, t), n.child = t; t; ) t.flags = t.flags & -3 | 4096, t = t.sibling;
        else {
          if (et(), r === l) {
            n = Ye(e, n, t);
            break e;
          }
          ie(e, n, r, t);
        }
        n = n.child;
      }
      return n;
    case 5:
      return as(n), e === null && So(n), r = n.type, l = n.pendingProps, o = e !== null ? e.memoizedProps : null, i = l.children, go(r, l) ? i = null : o !== null && go(r, o) && (n.flags |= 32), Rs(e, n), ie(e, n, i, t), n.child;
    case 6:
      return e === null && So(n), null;
    case 13:
      return Ms(e, n, t);
    case 4:
      return pi(n, n.stateNode.containerInfo), r = n.pendingProps, e === null ? n.child = nt(n, null, r, t) : ie(e, n, r, t), n.child;
    case 11:
      return r = n.type, l = n.pendingProps, l = n.elementType === r ? l : Te(r, l), Na(e, n, r, l, t);
    case 7:
      return ie(e, n, n.pendingProps, t), n.child;
    case 8:
      return ie(e, n, n.pendingProps.children, t), n.child;
    case 12:
      return ie(e, n, n.pendingProps.children, t), n.child;
    case 10:
      e: {
        if (r = n.type._context, l = n.pendingProps, o = n.memoizedProps, i = l.value, D(Wr, r._currentValue), r._currentValue = i, o !== null) if (Me(o.value, i)) {
          if (o.children === l.children && !de.current) {
            n = Ye(e, n, t);
            break e;
          }
        } else for (o = n.child, o !== null && (o.return = n); o !== null; ) {
          var a = o.dependencies;
          if (a !== null) {
            i = o.child;
            for (var u = a.firstContext; u !== null; ) {
              if (u.context === r) {
                if (o.tag === 1) {
                  u = We(-1, t & -t), u.tag = 2;
                  var f = o.updateQueue;
                  if (f !== null) {
                    f = f.shared;
                    var g = f.pending;
                    g === null ? u.next = u : (u.next = g.next, g.next = u), f.pending = u;
                  }
                }
                o.lanes |= t, u = o.alternate, u !== null && (u.lanes |= t), Co(
                  o.return,
                  t,
                  n
                ), a.lanes |= t;
                break;
              }
              u = u.next;
            }
          } else if (o.tag === 10) i = o.type === n.type ? null : o.child;
          else if (o.tag === 18) {
            if (i = o.return, i === null) throw Error(v(341));
            i.lanes |= t, a = i.alternate, a !== null && (a.lanes |= t), Co(i, t, n), i = o.sibling;
          } else i = o.child;
          if (i !== null) i.return = o;
          else for (i = o; i !== null; ) {
            if (i === n) {
              i = null;
              break;
            }
            if (o = i.sibling, o !== null) {
              o.return = i.return, i = o;
              break;
            }
            i = i.return;
          }
          o = i;
        }
        ie(e, n, l.children, t), n = n.child;
      }
      return n;
    case 9:
      return l = n.type, r = n.pendingProps.children, Jn(n, t), l = xe(l), r = r(l), n.flags |= 1, ie(e, n, r, t), n.child;
    case 14:
      return r = n.type, l = Te(r, n.pendingProps), l = Te(r.type, l), za(e, n, r, l, t);
    case 15:
      return Ls(e, n, n.type, n.pendingProps, t);
    case 17:
      return r = n.type, l = n.pendingProps, l = n.elementType === r ? l : Te(r, l), Nr(e, n), n.tag = 1, pe(r) ? (e = !0, Hr(n)) : e = !1, Jn(n, t), Ns(n, r, l), _o(n, r, l, t), No(null, n, r, !0, e, t);
    case 19:
      return Ds(e, n, t);
    case 22:
      return Fs(e, n, t);
  }
  throw Error(v(156, n.tag));
};
function Zs(e, n) {
  return _u(e, n);
}
function Sd(e, n, t, r) {
  this.tag = e, this.key = t, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.ref = null, this.pendingProps = n, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = r, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
}
function Ee(e, n, t, r) {
  return new Sd(e, n, t, r);
}
function zi(e) {
  return e = e.prototype, !(!e || !e.isReactComponent);
}
function Cd(e) {
  if (typeof e == "function") return zi(e) ? 1 : 0;
  if (e != null) {
    if (e = e.$$typeof, e === Ko) return 11;
    if (e === Yo) return 14;
  }
  return 2;
}
function fn(e, n) {
  var t = e.alternate;
  return t === null ? (t = Ee(e.tag, n, e.key, e.mode), t.elementType = e.elementType, t.type = e.type, t.stateNode = e.stateNode, t.alternate = e, e.alternate = t) : (t.pendingProps = n, t.type = e.type, t.flags = 0, t.subtreeFlags = 0, t.deletions = null), t.flags = e.flags & 14680064, t.childLanes = e.childLanes, t.lanes = e.lanes, t.child = e.child, t.memoizedProps = e.memoizedProps, t.memoizedState = e.memoizedState, t.updateQueue = e.updateQueue, n = e.dependencies, t.dependencies = n === null ? null : { lanes: n.lanes, firstContext: n.firstContext }, t.sibling = e.sibling, t.index = e.index, t.ref = e.ref, t;
}
function Lr(e, n, t, r, l, o) {
  var i = 2;
  if (r = e, typeof e == "function") zi(e) && (i = 1);
  else if (typeof e == "string") i = 5;
  else e: switch (e) {
    case Dn:
      return xn(t.children, l, o, n);
    case Go:
      i = 8, l |= 8;
      break;
    case Kl:
      return e = Ee(12, t, n, l | 2), e.elementType = Kl, e.lanes = o, e;
    case Yl:
      return e = Ee(13, t, n, l), e.elementType = Yl, e.lanes = o, e;
    case Xl:
      return e = Ee(19, t, n, l), e.elementType = Xl, e.lanes = o, e;
    case au:
      return dl(t, l, o, n);
    default:
      if (typeof e == "object" && e !== null) switch (e.$$typeof) {
        case ou:
          i = 10;
          break e;
        case iu:
          i = 9;
          break e;
        case Ko:
          i = 11;
          break e;
        case Yo:
          i = 14;
          break e;
        case Ze:
          i = 16, r = null;
          break e;
      }
      throw Error(v(130, e == null ? e : typeof e, ""));
  }
  return n = Ee(i, t, n, l), n.elementType = e, n.type = r, n.lanes = o, n;
}
function xn(e, n, t, r) {
  return e = Ee(7, e, r, n), e.lanes = t, e;
}
function dl(e, n, t, r) {
  return e = Ee(22, e, r, n), e.elementType = au, e.lanes = t, e.stateNode = { isHidden: !1 }, e;
}
function Wl(e, n, t) {
  return e = Ee(6, e, null, n), e.lanes = t, e;
}
function Ql(e, n, t) {
  return n = Ee(4, e.children !== null ? e.children : [], e.key, n), n.lanes = t, n.stateNode = { containerInfo: e.containerInfo, pendingChildren: null, implementation: e.implementation }, n;
}
function Ed(e, n, t, r, l) {
  this.tag = n, this.containerInfo = e, this.finishedWork = this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.pendingContext = this.context = null, this.callbackPriority = 0, this.eventTimes = xl(0), this.expirationTimes = xl(-1), this.entangledLanes = this.finishedLanes = this.mutableReadLanes = this.expiredLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = xl(0), this.identifierPrefix = r, this.onRecoverableError = l, this.mutableSourceEagerHydrationData = null;
}
function Ti(e, n, t, r, l, o, i, a, u) {
  return e = new Ed(e, n, t, a, u), n === 1 ? (n = 1, o === !0 && (n |= 8)) : n = 0, o = Ee(3, null, null, n), e.current = o, o.stateNode = e, o.memoizedState = { element: r, isDehydrated: t, cache: null, transitions: null, pendingSuspenseBoundaries: null }, di(o), e;
}
function _d(e, n, t) {
  var r = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
  return { $$typeof: Mn, key: r == null ? null : "" + r, children: e, containerInfo: n, implementation: t };
}
function qs(e) {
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
    if (pe(t)) return qu(e, t, n);
  }
  return n;
}
function bs(e, n, t, r, l, o, i, a, u) {
  return e = Ti(t, r, !0, e, l, o, i, a, u), e.context = qs(null), t = e.current, r = ae(), l = cn(t), o = We(r, l), o.callback = n ?? null, un(t, o, l), e.current.lanes = l, Xt(e, l, r), he(e, r), e;
}
function pl(e, n, t, r) {
  var l = n.current, o = ae(), i = cn(l);
  return t = qs(t), n.context === null ? n.context = t : n.pendingContext = t, n = We(o, i), n.payload = { element: e }, r = r === void 0 ? null : r, r !== null && (n.callback = r), e = un(l, n, i), e !== null && (Oe(e, l, i, o), _r(e, l, i)), i;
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
function Ba(e, n) {
  if (e = e.memoizedState, e !== null && e.dehydrated !== null) {
    var t = e.retryLane;
    e.retryLane = t !== 0 && t < n ? t : n;
  }
}
function Li(e, n) {
  Ba(e, n), (e = e.alternate) && Ba(e, n);
}
function xd() {
  return null;
}
var ec = typeof reportError == "function" ? reportError : function(e) {
  console.error(e);
};
function Fi(e) {
  this._internalRoot = e;
}
hl.prototype.render = Fi.prototype.render = function(e) {
  var n = this._internalRoot;
  if (n === null) throw Error(v(409));
  pl(e, n, null, null);
};
hl.prototype.unmount = Fi.prototype.unmount = function() {
  var e = this._internalRoot;
  if (e !== null) {
    this._internalRoot = null;
    var n = e.containerInfo;
    Ln(function() {
      pl(null, e, null, null);
    }), n[Ge] = null;
  }
};
function hl(e) {
  this._internalRoot = e;
}
hl.prototype.unstable_scheduleHydration = function(e) {
  if (e) {
    var n = Fu();
    e = { blockedOn: null, target: e, priority: n };
    for (var t = 0; t < be.length && n !== 0 && n < be[t].priority; t++) ;
    be.splice(t, 0, e), t === 0 && Ou(e);
  }
};
function Ri(e) {
  return !(!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11);
}
function ml(e) {
  return !(!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11 && (e.nodeType !== 8 || e.nodeValue !== " react-mount-point-unstable "));
}
function Ha() {
}
function Pd(e, n, t, r, l) {
  if (l) {
    if (typeof r == "function") {
      var o = r;
      r = function() {
        var f = el(i);
        o.call(f);
      };
    }
    var i = bs(n, r, e, 0, null, !1, !1, "", Ha);
    return e._reactRootContainer = i, e[Ge] = i.current, At(e.nodeType === 8 ? e.parentNode : e), Ln(), i;
  }
  for (; l = e.lastChild; ) e.removeChild(l);
  if (typeof r == "function") {
    var a = r;
    r = function() {
      var f = el(u);
      a.call(f);
    };
  }
  var u = Ti(e, 0, !1, null, null, !1, !1, "", Ha);
  return e._reactRootContainer = u, e[Ge] = u.current, At(e.nodeType === 8 ? e.parentNode : e), Ln(function() {
    pl(n, u, t, r);
  }), u;
}
function gl(e, n, t, r, l) {
  var o = t._reactRootContainer;
  if (o) {
    var i = o;
    if (typeof l == "function") {
      var a = l;
      l = function() {
        var u = el(i);
        a.call(u);
      };
    }
    pl(n, i, e, l);
  } else i = Pd(t, n, e, l, r);
  return el(i);
}
Tu = function(e) {
  switch (e.tag) {
    case 3:
      var n = e.stateNode;
      if (n.current.memoizedState.isDehydrated) {
        var t = wt(n.pendingLanes);
        t !== 0 && (Zo(n, t | 1), he(n, G()), !(O & 6) && (lt = G() + 500, gn()));
      }
      break;
    case 13:
      Ln(function() {
        var r = Ke(e, 1);
        if (r !== null) {
          var l = ae();
          Oe(r, e, 1, l);
        }
      }), Li(e, 1);
  }
};
qo = function(e) {
  if (e.tag === 13) {
    var n = Ke(e, 134217728);
    if (n !== null) {
      var t = ae();
      Oe(n, e, 134217728, t);
    }
    Li(e, 134217728);
  }
};
Lu = function(e) {
  if (e.tag === 13) {
    var n = cn(e), t = Ke(e, n);
    if (t !== null) {
      var r = ae();
      Oe(t, e, n, r);
    }
    Li(e, n);
  }
};
Fu = function() {
  return M;
};
Ru = function(e, n) {
  var t = M;
  try {
    return M = e, n();
  } finally {
    M = t;
  }
};
oo = function(e, n, t) {
  switch (n) {
    case "input":
      if (ql(e, t), n = t.name, t.type === "radio" && n != null) {
        for (t = e; t.parentNode; ) t = t.parentNode;
        for (t = t.querySelectorAll("input[name=" + JSON.stringify("" + n) + '][type="radio"]'), n = 0; n < t.length; n++) {
          var r = t[n];
          if (r !== e && r.form === e.form) {
            var l = il(r);
            if (!l) throw Error(v(90));
            su(r), ql(r, l);
          }
        }
      }
      break;
    case "textarea":
      fu(e, t);
      break;
    case "select":
      n = t.value, n != null && Gn(e, !!t.multiple, n, !1);
  }
};
vu = xi;
ku = Ln;
var Nd = { usingClientEntryPoint: !1, Events: [Zt, An, il, gu, yu, xi] }, yt = { findFiberByHostInstance: Sn, bundleType: 0, version: "18.3.1", rendererPackageName: "react-dom" }, zd = { bundleType: yt.bundleType, version: yt.version, rendererPackageName: yt.rendererPackageName, rendererConfig: yt.rendererConfig, overrideHookState: null, overrideHookStateDeletePath: null, overrideHookStateRenamePath: null, overrideProps: null, overridePropsDeletePath: null, overridePropsRenamePath: null, setErrorHandler: null, setSuspenseHandler: null, scheduleUpdate: null, currentDispatcherRef: Xe.ReactCurrentDispatcher, findHostInstanceByFiber: function(e) {
  return e = Cu(e), e === null ? null : e.stateNode;
}, findFiberByHostInstance: yt.findFiberByHostInstance || xd, findHostInstancesForRefresh: null, scheduleRefresh: null, scheduleRoot: null, setRefreshHandler: null, getCurrentFiber: null, reconcilerVersion: "18.3.1-next-f1338f8080-20240426" };
if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
  var yr = __REACT_DEVTOOLS_GLOBAL_HOOK__;
  if (!yr.isDisabled && yr.supportsFiber) try {
    tl = yr.inject(zd), Ue = yr;
  } catch {
  }
}
ke.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED = Nd;
ke.createPortal = function(e, n) {
  var t = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
  if (!Ri(n)) throw Error(v(200));
  return _d(e, n, null, t);
};
ke.createRoot = function(e, n) {
  if (!Ri(e)) throw Error(v(299));
  var t = !1, r = "", l = ec;
  return n != null && (n.unstable_strictMode === !0 && (t = !0), n.identifierPrefix !== void 0 && (r = n.identifierPrefix), n.onRecoverableError !== void 0 && (l = n.onRecoverableError)), n = Ti(e, 1, !1, null, null, t, !1, r, l), e[Ge] = n.current, At(e.nodeType === 8 ? e.parentNode : e), new Fi(n);
};
ke.findDOMNode = function(e) {
  if (e == null) return null;
  if (e.nodeType === 1) return e;
  var n = e._reactInternals;
  if (n === void 0)
    throw typeof e.render == "function" ? Error(v(188)) : (e = Object.keys(e).join(","), Error(v(268, e)));
  return e = Cu(n), e = e === null ? null : e.stateNode, e;
};
ke.flushSync = function(e) {
  return Ln(e);
};
ke.hydrate = function(e, n, t) {
  if (!ml(n)) throw Error(v(200));
  return gl(null, e, n, !0, t);
};
ke.hydrateRoot = function(e, n, t) {
  if (!Ri(e)) throw Error(v(405));
  var r = t != null && t.hydratedSources || null, l = !1, o = "", i = ec;
  if (t != null && (t.unstable_strictMode === !0 && (l = !0), t.identifierPrefix !== void 0 && (o = t.identifierPrefix), t.onRecoverableError !== void 0 && (i = t.onRecoverableError)), n = bs(n, null, e, 1, t ?? null, l, !1, o, i), e[Ge] = n.current, At(e), r) for (e = 0; e < r.length; e++) t = r[e], l = t._getVersion, l = l(t._source), n.mutableSourceEagerHydrationData == null ? n.mutableSourceEagerHydrationData = [t, l] : n.mutableSourceEagerHydrationData.push(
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
  return e._reactRootContainer ? (Ln(function() {
    gl(null, null, e, !1, function() {
      e._reactRootContainer = null, e[Ge] = null;
    });
  }), !0) : !1;
};
ke.unstable_batchedUpdates = xi;
ke.unstable_renderSubtreeIntoContainer = function(e, n, t, r) {
  if (!ml(t)) throw Error(v(200));
  if (e == null || e._reactInternals === void 0) throw Error(v(38));
  return gl(e, n, t, !1, r);
};
ke.version = "18.3.1-next-f1338f8080-20240426";
function nc() {
  if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
    try {
      __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(nc);
    } catch (e) {
      console.error(e);
    }
}
nc(), nu.exports = ke;
var Td = nu.exports, Ld, $a = Td;
Ld = $a.createRoot, $a.hydrateRoot;
function s(e, n) {
  const t = [];
  let r = e;
  for (; t.push(r - 1), r !== n; )
    r = r % 12 + 1;
  return t;
}
const vr = s(1, 12), N = "Ontario", Rd = [
  // ───────────────────────── Ontario, by season ─────────────────────────
  {
    id: "maple",
    name: "Maple syrup",
    kind: "other",
    origin: "local",
    art: "drop",
    colors: { main: "#b5641c", accent: "#f0b257" },
    sources: [{ region: N, months: s(3, 4), peak: s(3, 4), storage: s(5, 2), note: "Sugar-bush season. Fresh syrup and maple festivals north of the city." }],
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
    sources: [{ region: N, months: s(4, 5), peak: s(5, 5), note: "Foraged from Ontario woodlands for a few weeks only." }],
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
    sources: [{ region: N, months: s(4, 6), peak: s(5, 5), note: "Forced rhubarb comes earlier, from March." }],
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
    sources: [{ region: N, months: s(5, 5), peak: s(5, 5), note: "Ostrich-fern shoots, foraged for about three weeks." }],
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
    sources: [{ region: N, months: s(5, 6), peak: s(5, 6), note: "Ontario asparagus is cut daily for about 6–8 weeks." }],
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
    sources: [{ region: N, months: s(6, 10), peak: s(6, 6), note: "June-bearers peak in June. Day-neutral varieties carry on into October." }],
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
    sources: [{ region: N, months: s(6, 10), peak: s(6, 7) }],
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
    sources: [{ region: N, months: s(6, 10), peak: s(6, 7) }],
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
    sources: [{ region: N, months: s(7, 8), peak: s(7, 7), note: "Niagara sweet and sour cherries. Sour cherries are the pie cherry." }],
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
    sources: [{ region: N, months: s(7, 10), peak: s(7, 7), note: "Summer crop in July; fall-bearing raspberries carry on into October." }],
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
    sources: [{ region: N, months: s(7, 9), peak: s(8, 8), note: "Cultivated highbush plus tiny wild blueberries from the north." }],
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
    sources: [{ region: N, months: s(7, 10), peak: s(8, 8) }],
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
    sources: [{ region: N, months: s(7, 10), peak: s(7, 8) }],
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
    sources: [{ region: N, months: s(7, 10), peak: s(8, 9), note: "Field and heirloom tomatoes. Roma bushels in September are sauce season." }],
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
    sources: [{ region: N, months: s(7, 9), peak: s(8, 8), note: "Niagara peaches. Redhaven early, then freestones." }],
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
    sources: [{ region: N, months: s(7, 10), peak: s(8, 9), note: "Including Italian prune plums, great for baking." }],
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
    sources: [{ region: N, months: s(8, 10), peak: s(9, 9), storage: s(11, 2), note: "Bartlett first, then Bosc." }],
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
    sources: [{ region: N, months: s(8, 11), peak: s(9, 10), storage: s(12, 7), note: "Honeycrisp, McIntosh, Ambrosia, Northern Spy for pie." }],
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
    sources: [{ region: N, months: s(9, 10), peak: s(9, 9), note: "Niagara Concord and Coronation grapes ripen from September; other Ontario grapes start in August." }],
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
    sources: [{ region: N, months: s(7, 10), peak: s(7, 8), storage: s(11, 3), note: "Scapes in June, fresh bulbs from July." }],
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
    sources: [{ region: N, months: s(6, 10), peak: s(8, 9) }],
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
    sources: [{ region: N, months: s(6, 11), peak: s(9, 10), note: "Look for purple, orange and romanesco at markets." }],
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
    sources: [{ region: N, months: s(6, 11), peak: s(10, 11), note: "Sweeter after the first frost." }],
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
    sources: [{ region: N, months: s(7, 11), peak: s(9, 10), storage: s(12, 6), note: "Holland Marsh carrots are stored right through spring." }],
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
    sources: [{ region: N, months: s(7, 11), peak: s(9, 10), storage: s(12, 4) }],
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
    sources: [{ region: N, months: s(7, 10), peak: s(9, 10), storage: s(11, 6), note: "Tiny new potatoes in July. Main harvest in fall." }],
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
    sources: [{ region: N, months: s(8, 9), peak: s(8, 9), storage: s(10, 7), note: "Holland Marsh onions are cured and stored nearly year-round." }],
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
    sources: [{ region: N, months: s(8, 11), peak: s(10, 11), storage: s(12, 2) }],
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
    sources: [{ region: N, months: s(9, 10), peak: s(10, 10), storage: s(11, 8), note: "Grown in Norfolk County and cured for winter." }],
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
    sources: [{ region: N, months: s(9, 10), peak: s(10, 10), note: "Small sugar or pie pumpkins are the ones to cook with." }],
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
    sources: [{ region: N, months: s(8, 11), peak: s(9, 10), storage: s(12, 1), note: "Butternut, acorn, delicata, kabocha, spaghetti." }],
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
    sources: [{ region: N, months: s(9, 11), peak: s(10, 11), note: "Often sold on the stalk in fall. Sweeter after frost." }],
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
    sources: [{ region: N, months: s(8, 10), peak: s(10, 10), note: "Harvested in Muskoka bogs, peaking around Thanksgiving." }],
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
    sources: [{ region: N, months: s(6, 11), peak: s(9, 10), storage: s(12, 4), note: "Green, red, savoy, and napa for kimchi season." }],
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
    sources: [{ region: N, months: [...s(8, 11), ...s(4, 4)], peak: [...s(10, 11), ...s(4, 4)], storage: s(12, 3), note: "Overwintered, spring-dug parsnips in April are the sweetest of all." }],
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
    sources: [{ region: N, months: s(6, 10), peak: s(7, 8), note: "Green beans and yellow wax beans." }],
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
    sources: [{ region: N, months: s(5, 11), peak: s(5, 6) }],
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
    sources: [{ region: N, months: s(5, 10), peak: s(5, 6), note: "A cool-weather crop: best in spring, with a second crop in fall." }],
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
    sources: [{ region: N, months: s(8, 10), peak: s(8, 9), note: "Look for slim Asian and small Italian types at the market too." }],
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
    sources: [{ region: N, months: s(7, 10), peak: s(8, 9), note: "Much of it from the Holland Marsh, north of the city." }],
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
    sources: [{ region: N, months: s(7, 9), peak: s(8, 8) }],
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
    sources: [{ region: N, months: s(8, 9), peak: s(8, 8) }],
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
    sources: [{ region: N, months: s(8, 9), peak: s(8, 8), note: "Niagara orchards, alongside the peaches." }],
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
    sources: [{ region: N, months: s(6, 7), peak: s(6, 6), note: "Ripens around the same time as the first strawberries." }],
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
    sources: [{ region: N, months: s(7, 8), peak: s(7, 7) }],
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
    sources: [{ region: N, months: s(7, 8), peak: s(7, 7) }],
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
    sources: [{ region: N, months: s(6, 7), peak: s(6, 6), note: "Snapped off the garlic plants in June so the bulbs fatten." }],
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
    sources: [{ region: N, months: s(9, 11), peak: s(10, 11), storage: s(12, 8), note: 'Often sold waxed, and often labelled "turnip".' }],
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
    sources: [{ region: N, months: s(6, 11), peak: s(9, 10) }],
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
    sources: [{ region: N, months: s(7, 10), peak: s(9, 10) }],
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
    sources: [{ region: N, months: s(6, 11), peak: s(10, 11) }],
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
    sources: [{ region: "Ontario (Carolinian zone)", months: s(9, 10), peak: s(9, 10), note: "Late September to mid-October, from a handful of growers in southwestern Ontario." }],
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
    sources: [{ region: N, months: s(8, 10), peak: s(8, 9), note: "Late summer until frost." }],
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
    sources: [{ region: N, months: s(4, 5), peak: s(5, 5), note: "Wild-foraged in spring woods. Supply is never certain." }],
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
    sources: [{ region: N, months: s(7, 8), peak: s(7, 7), note: "Foraged from mid-July into early August." }],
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
    sources: [{ region: N, months: vr, note: "Ontario mushroom farms grow year-round. Wild chanterelles and morels appear seasonally." }],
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
    sources: [{ region: "Ontario (Leamington)", months: vr, peak: s(3, 10), note: "Leamington greenhouses. Best spring through fall." }],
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
    sources: [{ region: "Ontario (Leamington)", months: vr, peak: s(3, 11), note: "Field peppers join from July to October." }],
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
    sources: [{ region: "Ontario (Leamington)", months: vr, peak: s(3, 10) }],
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
      { region: "Italy (Puglia, Calabria)", months: s(8, 10), peak: s(9, 9), note: "Black Mission-type and green Dottato." },
      { region: "Turkey", months: s(8, 10), peak: s(9, 9), note: "Bursa black figs." }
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
      { region: "Spain (Persimon)", months: s(10, 1), peak: s(11, 12) },
      { region: "Italy (kaki)", months: s(10, 12), peak: s(11, 11) },
      { region: "Korea", months: s(10, 12), peak: s(11, 11) }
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
      { region: "California", months: s(10, 1), peak: s(10, 11) },
      { region: "Turkey", months: s(9, 12), peak: s(10, 11) }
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
    sources: [{ region: "Italy / Portugal", months: s(10, 12), peak: s(10, 11), note: "Look for Italian marroni." }],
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
    sources: [{ region: "Korea", months: s(9, 12), peak: s(10, 11), note: "Big Korean singo pears around Chuseok." }],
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
    sources: [{ region: "Spain / Morocco", months: s(11, 2), peak: s(12, 1) }],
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
    sources: [{ region: "China / Taiwan", months: s(11, 2), peak: s(12, 2), note: "Peaks around Lunar New Year." }],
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
    sources: [{ region: "Italy (Veneto)", months: s(11, 3), peak: s(12, 2), note: "Treviso Tardivo and Castelfranco are winter-only." }],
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
    sources: [{ region: "Italy", months: s(10, 4), peak: s(12, 2), note: "Ontario fennel is around in late summer." }],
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
    sources: [{ region: "Chile", months: s(12, 2), peak: s(12, 1), note: "Counter-season cherries, mostly December to February." }],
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
    sources: [{ region: "Italy", months: s(11, 4), peak: s(12, 2), note: "Italy is a top kiwi grower. New Zealand covers summer." }],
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
    sources: [{ region: "California", months: s(12, 3), peak: s(1, 2) }],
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
    sources: [{ region: "California", months: s(12, 4), peak: s(1, 3) }],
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
      { region: "Italy (Sicily: Tarocco, Moro)", months: s(1, 4), peak: s(2, 3), note: "Sicilian Tarocco are the prize." },
      { region: "California", months: s(12, 4), peak: s(2, 3) }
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
    sources: [{ region: "California", months: s(1, 4), peak: s(2, 3), note: "Dekopon mandarin with a topknot." }],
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
      { region: "Italy", months: s(2, 5), peak: s(3, 4), note: "Look for small purple Italian ones." },
      { region: "California", months: s(3, 5), peak: s(4, 4) }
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
    sources: [{ region: "Mexico", months: s(2, 8), peak: s(4, 6), note: "Also sold as honey or Champagne mangoes." }],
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
    sources: [{ region: "India", months: s(4, 6), peak: s(5, 5), note: "Usually sold by the box at South Asian grocers." }],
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
    sources: [{ region: "Italy / Mexico", months: s(4, 6), peak: s(5, 5), note: "Ontario favas show up at markets in July." }],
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
    sources: [{ region: "China / Vietnam / Mexico", months: s(5, 7), peak: s(6, 6) }],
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
      { region: "British Columbia", months: s(7, 8), peak: s(7, 7) },
      { region: "California", months: s(5, 7), peak: s(6, 6) }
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
    sources: [{ region: "Turkey", months: s(10, 12), peak: s(10, 11) }],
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
    sources: [{ region: "Italy (Sicily)", months: s(8, 11), peak: s(9, 10), note: 'The early "agostani" come in August. The prized late "bastardoni" follow in autumn.' }],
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
    sources: [{ region: "California", months: s(9, 10), peak: s(9, 10) }],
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
    sources: [{ region: "Spain (Granada coast)", months: s(9, 12), peak: s(11, 12) }],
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
    sources: [{ region: "Korea", months: s(6, 8), peak: s(6, 7), note: "Shops here also stock chamoe grown in California or Mexico." }],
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
    sources: [{ region: "California / Mediterranean", months: s(4, 6), peak: s(4, 5) }],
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
    sources: [{ region: "Thailand", months: s(4, 7), peak: s(5, 6), note: "Monthong is the main export variety. Frozen durian is sold the rest of the year." }],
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
    sources: [{ region: "Thailand", months: s(4, 9), peak: s(5, 7) }],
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
    sources: [{ region: "Thailand", months: s(5, 9), peak: s(6, 7) }],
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
    sources: [{ region: "Thailand (north)", months: s(6, 9), peak: s(7, 8) }],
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
    sources: [{ region: "California (Coachella Valley)", months: s(8, 9), peak: s(8, 8), note: "A four-to-six-week season, sold on the branch." }],
    blurb: "Fresh yellow dates: crunchy, sweet with a little astringency, ripening to soft amber.",
    pick: "Fully yellow and crunchy, or with a few turning brown for softer sweetness.",
    keep: "Fridge on the branch, or leave out to ripen soft.",
    where: ["specialty"]
  }
];
export {
  Rd as P,
  Ld as c,
  Fd as j,
  ba as r
};
