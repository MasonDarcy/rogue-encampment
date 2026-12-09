import { r as Pe } from "./campfire-C2P1RHvB.js";
var re = {};
/**
 * @license React
 * react-dom-server-legacy.browser.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var $r = Pe;
function h(e) {
  for (var t = "https://reactjs.org/docs/error-decoder.html?invariant=" + e, r = 1; r < arguments.length; r++) t += "&args[]=" + encodeURIComponent(arguments[r]);
  return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
}
var _ = Object.prototype.hasOwnProperty, wn = /^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/, It = {}, Mt = {};
function Tr(e) {
  return _.call(Mt, e) ? !0 : _.call(It, e) ? !1 : wn.test(e) ? Mt[e] = !0 : (It[e] = !0, !1);
}
function F(e, t, r, n, l, o, u) {
  this.acceptsBooleans = t === 2 || t === 3 || t === 4, this.attributeName = n, this.attributeNamespace = l, this.mustUseProperty = r, this.propertyName = e, this.type = t, this.sanitizeURL = o, this.removeEmptyString = u;
}
var E = {};
"children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(e) {
  E[e] = new F(e, 0, !1, e, null, !1, !1);
});
[["acceptCharset", "accept-charset"], ["className", "class"], ["htmlFor", "for"], ["httpEquiv", "http-equiv"]].forEach(function(e) {
  var t = e[0];
  E[t] = new F(t, 1, !1, e[1], null, !1, !1);
});
["contentEditable", "draggable", "spellCheck", "value"].forEach(function(e) {
  E[e] = new F(e, 2, !1, e.toLowerCase(), null, !1, !1);
});
["autoReverse", "externalResourcesRequired", "focusable", "preserveAlpha"].forEach(function(e) {
  E[e] = new F(e, 2, !1, e, null, !1, !1);
});
"allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(e) {
  E[e] = new F(e, 3, !1, e.toLowerCase(), null, !1, !1);
});
["checked", "multiple", "muted", "selected"].forEach(function(e) {
  E[e] = new F(e, 3, !0, e, null, !1, !1);
});
["capture", "download"].forEach(function(e) {
  E[e] = new F(e, 4, !1, e, null, !1, !1);
});
["cols", "rows", "size", "span"].forEach(function(e) {
  E[e] = new F(e, 6, !1, e, null, !1, !1);
});
["rowSpan", "start"].forEach(function(e) {
  E[e] = new F(e, 5, !1, e.toLowerCase(), null, !1, !1);
});
var pt = /[\-:]([a-z])/g;
function dt(e) {
  return e[1].toUpperCase();
}
"accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(e) {
  var t = e.replace(
    pt,
    dt
  );
  E[t] = new F(t, 1, !1, e, null, !1, !1);
});
"xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(e) {
  var t = e.replace(pt, dt);
  E[t] = new F(t, 1, !1, e, "http://www.w3.org/1999/xlink", !1, !1);
});
["xml:base", "xml:lang", "xml:space"].forEach(function(e) {
  var t = e.replace(pt, dt);
  E[t] = new F(t, 1, !1, e, "http://www.w3.org/XML/1998/namespace", !1, !1);
});
["tabIndex", "crossOrigin"].forEach(function(e) {
  E[e] = new F(e, 1, !1, e.toLowerCase(), null, !1, !1);
});
E.xlinkHref = new F("xlinkHref", 1, !1, "xlink:href", "http://www.w3.org/1999/xlink", !0, !1);
["src", "href", "action", "formAction"].forEach(function(e) {
  E[e] = new F(e, 1, !1, e.toLowerCase(), null, !0, !0);
});
var Se = {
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
}, Cn = ["Webkit", "ms", "Moz", "O"];
Object.keys(Se).forEach(function(e) {
  Cn.forEach(function(t) {
    t = t + e.charAt(0).toUpperCase() + e.substring(1), Se[t] = Se[e];
  });
});
var En = /["'&<>]/;
function T(e) {
  if (typeof e == "boolean" || typeof e == "number") return "" + e;
  e = "" + e;
  var t = En.exec(e);
  if (t) {
    var r = "", n, l = 0;
    for (n = t.index; n < e.length; n++) {
      switch (e.charCodeAt(n)) {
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
      l !== n && (r += e.substring(l, n)), l = n + 1, r += t;
    }
    e = l !== n ? r + e.substring(l, n) : r;
  }
  return e;
}
var $n = /([A-Z])/g, Tn = /^ms-/, rt = Array.isArray;
function A(e, t) {
  return { insertionMode: e, selectedValue: t };
}
function Fn(e, t, r) {
  switch (t) {
    case "select":
      return A(1, r.value != null ? r.value : r.defaultValue);
    case "svg":
      return A(2, null);
    case "math":
      return A(3, null);
    case "foreignObject":
      return A(1, null);
    case "table":
      return A(4, null);
    case "thead":
    case "tbody":
    case "tfoot":
      return A(5, null);
    case "colgroup":
      return A(7, null);
    case "tr":
      return A(6, null);
  }
  return 4 <= e.insertionMode || e.insertionMode === 0 ? A(1, null) : e;
}
var Bt = /* @__PURE__ */ new Map();
function Fr(e, t, r) {
  if (typeof r != "object") throw Error(h(62));
  t = !0;
  for (var n in r) if (_.call(r, n)) {
    var l = r[n];
    if (l != null && typeof l != "boolean" && l !== "") {
      if (n.indexOf("--") === 0) {
        var o = T(n);
        l = T(("" + l).trim());
      } else {
        o = n;
        var u = Bt.get(o);
        u !== void 0 || (u = T(o.replace($n, "-$1").toLowerCase().replace(Tn, "-ms-")), Bt.set(o, u)), o = u, l = typeof l == "number" ? l === 0 || _.call(Se, n) ? "" + l : l + "px" : T(("" + l).trim());
      }
      t ? (t = !1, e.push(' style="', o, ":", l)) : e.push(";", o, ":", l);
    }
  }
  t || e.push('"');
}
function I(e, t, r, n) {
  switch (r) {
    case "style":
      Fr(e, t, n);
      return;
    case "defaultValue":
    case "defaultChecked":
    case "innerHTML":
    case "suppressContentEditableWarning":
    case "suppressHydrationWarning":
      return;
  }
  if (!(2 < r.length) || r[0] !== "o" && r[0] !== "O" || r[1] !== "n" && r[1] !== "N") {
    if (t = E.hasOwnProperty(r) ? E[r] : null, t !== null) {
      switch (typeof n) {
        case "function":
        case "symbol":
          return;
        case "boolean":
          if (!t.acceptsBooleans) return;
      }
      switch (r = t.attributeName, t.type) {
        case 3:
          n && e.push(" ", r, '=""');
          break;
        case 4:
          n === !0 ? e.push(" ", r, '=""') : n !== !1 && e.push(" ", r, '="', T(n), '"');
          break;
        case 5:
          isNaN(n) || e.push(" ", r, '="', T(n), '"');
          break;
        case 6:
          !isNaN(n) && 1 <= n && e.push(" ", r, '="', T(n), '"');
          break;
        default:
          t.sanitizeURL && (n = "" + n), e.push(" ", r, '="', T(n), '"');
      }
    } else if (Tr(r)) {
      switch (typeof n) {
        case "function":
        case "symbol":
          return;
        case "boolean":
          if (t = r.toLowerCase().slice(0, 5), t !== "data-" && t !== "aria-") return;
      }
      e.push(" ", r, '="', T(n), '"');
    }
  }
}
function ke(e, t, r) {
  if (t != null) {
    if (r != null) throw Error(h(60));
    if (typeof t != "object" || !("__html" in t)) throw Error(h(61));
    t = t.__html, t != null && e.push("" + t);
  }
}
function Rn(e) {
  var t = "";
  return $r.Children.forEach(e, function(r) {
    r != null && (t += r);
  }), t;
}
function Ze(e, t, r, n) {
  e.push(O(r));
  var l = r = null, o;
  for (o in t) if (_.call(t, o)) {
    var u = t[o];
    if (u != null) switch (o) {
      case "children":
        r = u;
        break;
      case "dangerouslySetInnerHTML":
        l = u;
        break;
      default:
        I(e, n, o, u);
    }
  }
  return e.push(">"), ke(e, l, r), typeof r == "string" ? (e.push(T(r)), null) : r;
}
var _n = /^[a-zA-Z][a-zA-Z:_\.\-\d]*$/, Dt = /* @__PURE__ */ new Map();
function O(e) {
  var t = Dt.get(e);
  if (t === void 0) {
    if (!_n.test(e)) throw Error(h(65, e));
    t = "<" + e, Dt.set(e, t);
  }
  return t;
}
function Pn(e, t, r, n, l) {
  switch (t) {
    case "select":
      e.push(O("select"));
      var o = null, u = null;
      for (c in r) if (_.call(r, c)) {
        var s = r[c];
        if (s != null) switch (c) {
          case "children":
            o = s;
            break;
          case "dangerouslySetInnerHTML":
            u = s;
            break;
          case "defaultValue":
          case "value":
            break;
          default:
            I(e, n, c, s);
        }
      }
      return e.push(">"), ke(e, u, o), o;
    case "option":
      u = l.selectedValue, e.push(O("option"));
      var i = s = null, a = null, c = null;
      for (o in r) if (_.call(r, o)) {
        var d = r[o];
        if (d != null) switch (o) {
          case "children":
            s = d;
            break;
          case "selected":
            a = d;
            break;
          case "dangerouslySetInnerHTML":
            c = d;
            break;
          case "value":
            i = d;
          default:
            I(e, n, o, d);
        }
      }
      if (u != null) if (r = i !== null ? "" + i : Rn(s), rt(u)) {
        for (n = 0; n < u.length; n++)
          if ("" + u[n] === r) {
            e.push(' selected=""');
            break;
          }
      } else "" + u === r && e.push(' selected=""');
      else a && e.push(' selected=""');
      return e.push(">"), ke(e, c, s), s;
    case "textarea":
      e.push(O("textarea")), c = u = o = null;
      for (s in r) if (_.call(r, s) && (i = r[s], i != null)) switch (s) {
        case "children":
          c = i;
          break;
        case "value":
          o = i;
          break;
        case "defaultValue":
          u = i;
          break;
        case "dangerouslySetInnerHTML":
          throw Error(h(91));
        default:
          I(
            e,
            n,
            s,
            i
          );
      }
      if (o === null && u !== null && (o = u), e.push(">"), c != null) {
        if (o != null) throw Error(h(92));
        if (rt(c) && 1 < c.length) throw Error(h(93));
        o = "" + c;
      }
      return typeof o == "string" && o[0] === `
` && e.push(`
`), o !== null && e.push(T("" + o)), null;
    case "input":
      e.push(O("input")), i = c = s = o = null;
      for (u in r) if (_.call(r, u) && (a = r[u], a != null)) switch (u) {
        case "children":
        case "dangerouslySetInnerHTML":
          throw Error(h(399, "input"));
        case "defaultChecked":
          i = a;
          break;
        case "defaultValue":
          s = a;
          break;
        case "checked":
          c = a;
          break;
        case "value":
          o = a;
          break;
        default:
          I(e, n, u, a);
      }
      return c !== null ? I(e, n, "checked", c) : i !== null && I(e, n, "checked", i), o !== null ? I(e, n, "value", o) : s !== null && I(e, n, "value", s), e.push("/>"), null;
    case "menuitem":
      e.push(O("menuitem"));
      for (var g in r) if (_.call(r, g) && (o = r[g], o != null)) switch (g) {
        case "children":
        case "dangerouslySetInnerHTML":
          throw Error(h(400));
        default:
          I(e, n, g, o);
      }
      return e.push(">"), null;
    case "title":
      e.push(O("title")), o = null;
      for (d in r) if (_.call(r, d) && (u = r[d], u != null)) switch (d) {
        case "children":
          o = u;
          break;
        case "dangerouslySetInnerHTML":
          throw Error(h(434));
        default:
          I(e, n, d, u);
      }
      return e.push(">"), o;
    case "listing":
    case "pre":
      e.push(O(t)), u = o = null;
      for (i in r) if (_.call(r, i) && (s = r[i], s != null)) switch (i) {
        case "children":
          o = s;
          break;
        case "dangerouslySetInnerHTML":
          u = s;
          break;
        default:
          I(e, n, i, s);
      }
      if (e.push(">"), u != null) {
        if (o != null) throw Error(h(60));
        if (typeof u != "object" || !("__html" in u)) throw Error(h(61));
        r = u.__html, r != null && (typeof r == "string" && 0 < r.length && r[0] === `
` ? e.push(`
`, r) : e.push("" + r));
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
      e.push(O(t));
      for (var v in r) if (_.call(r, v) && (o = r[v], o != null)) switch (v) {
        case "children":
        case "dangerouslySetInnerHTML":
          throw Error(h(399, t));
        default:
          I(e, n, v, o);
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
      return Ze(
        e,
        r,
        t,
        n
      );
    case "html":
      return l.insertionMode === 0 && e.push("<!DOCTYPE html>"), Ze(e, r, t, n);
    default:
      if (t.indexOf("-") === -1 && typeof r.is != "string") return Ze(e, r, t, n);
      e.push(O(t)), u = o = null;
      for (a in r) if (_.call(r, a) && (s = r[a], s != null)) switch (a) {
        case "children":
          o = s;
          break;
        case "dangerouslySetInnerHTML":
          u = s;
          break;
        case "style":
          Fr(e, n, s);
          break;
        case "suppressContentEditableWarning":
        case "suppressHydrationWarning":
          break;
        default:
          Tr(a) && typeof s != "function" && typeof s != "symbol" && e.push(" ", a, '="', T(s), '"');
      }
      return e.push(">"), ke(e, u, o), o;
  }
}
function zt(e, t, r) {
  if (e.push('<!--$?--><template id="'), r === null) throw Error(h(395));
  return e.push(r), e.push('"></template>');
}
function In(e, t, r, n) {
  switch (r.insertionMode) {
    case 0:
    case 1:
      return e.push('<div hidden id="'), e.push(t.segmentPrefix), t = n.toString(16), e.push(t), e.push('">');
    case 2:
      return e.push('<svg aria-hidden="true" style="display:none" id="'), e.push(t.segmentPrefix), t = n.toString(16), e.push(t), e.push('">');
    case 3:
      return e.push('<math aria-hidden="true" style="display:none" id="'), e.push(t.segmentPrefix), t = n.toString(16), e.push(t), e.push('">');
    case 4:
      return e.push('<table hidden id="'), e.push(t.segmentPrefix), t = n.toString(16), e.push(t), e.push('">');
    case 5:
      return e.push('<table hidden><tbody id="'), e.push(t.segmentPrefix), t = n.toString(16), e.push(t), e.push('">');
    case 6:
      return e.push('<table hidden><tr id="'), e.push(t.segmentPrefix), t = n.toString(16), e.push(t), e.push('">');
    case 7:
      return e.push('<table hidden><colgroup id="'), e.push(t.segmentPrefix), t = n.toString(16), e.push(t), e.push('">');
    default:
      throw Error(h(397));
  }
}
function Mn(e, t) {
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
      throw Error(h(397));
  }
}
var Bn = /[<\u2028\u2029]/g;
function Xe(e) {
  return JSON.stringify(e).replace(Bn, function(t) {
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
function Dn(e, t) {
  return t = t === void 0 ? "" : t, { bootstrapChunks: [], startInlineScript: "<script>", placeholderPrefix: t + "P:", segmentPrefix: t + "S:", boundaryPrefix: t + "B:", idPrefix: t, nextSuspenseID: 0, sentCompleteSegmentFunction: !1, sentCompleteBoundaryFunction: !1, sentClientRenderFunction: !1, generateStaticMarkup: e };
}
function Nt(e, t, r, n) {
  return r.generateStaticMarkup ? (e.push(T(t)), !1) : (t === "" ? e = n : (n && e.push("<!-- -->"), e.push(T(t)), e = !0), e);
}
var ie = Object.assign, zn = Symbol.for("react.element"), Rr = Symbol.for("react.portal"), _r = Symbol.for("react.fragment"), Pr = Symbol.for("react.strict_mode"), Ir = Symbol.for("react.profiler"), Mr = Symbol.for("react.provider"), Br = Symbol.for("react.context"), Dr = Symbol.for("react.forward_ref"), zr = Symbol.for("react.suspense"), Nr = Symbol.for("react.suspense_list"), Lr = Symbol.for("react.memo"), ht = Symbol.for("react.lazy"), Nn = Symbol.for("react.scope"), Ln = Symbol.for("react.debug_trace_mode"), Vn = Symbol.for("react.legacy_hidden"), On = Symbol.for("react.default_value"), Lt = Symbol.iterator;
function nt(e) {
  if (e == null) return null;
  if (typeof e == "function") return e.displayName || e.name || null;
  if (typeof e == "string") return e;
  switch (e) {
    case _r:
      return "Fragment";
    case Rr:
      return "Portal";
    case Ir:
      return "Profiler";
    case Pr:
      return "StrictMode";
    case zr:
      return "Suspense";
    case Nr:
      return "SuspenseList";
  }
  if (typeof e == "object") switch (e.$$typeof) {
    case Br:
      return (e.displayName || "Context") + ".Consumer";
    case Mr:
      return (e._context.displayName || "Context") + ".Provider";
    case Dr:
      var t = e.render;
      return e = e.displayName, e || (e = t.displayName || t.name || "", e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef"), e;
    case Lr:
      return t = e.displayName || null, t !== null ? t : nt(e.type) || "Memo";
    case ht:
      t = e._payload, e = e._init;
      try {
        return nt(e(t));
      } catch {
      }
  }
  return null;
}
var Vr = {};
function Vt(e, t) {
  if (e = e.contextTypes, !e) return Vr;
  var r = {}, n;
  for (n in e) r[n] = t[n];
  return r;
}
var Q = null;
function je(e, t) {
  if (e !== t) {
    e.context._currentValue2 = e.parentValue, e = e.parent;
    var r = t.parent;
    if (e === null) {
      if (r !== null) throw Error(h(401));
    } else {
      if (r === null) throw Error(h(401));
      je(e, r);
    }
    t.context._currentValue2 = t.value;
  }
}
function Or(e) {
  e.context._currentValue2 = e.parentValue, e = e.parent, e !== null && Or(e);
}
function br(e) {
  var t = e.parent;
  t !== null && br(t), e.context._currentValue2 = e.value;
}
function jr(e, t) {
  if (e.context._currentValue2 = e.parentValue, e = e.parent, e === null) throw Error(h(402));
  e.depth === t.depth ? je(e, t) : jr(e, t);
}
function Ar(e, t) {
  var r = t.parent;
  if (r === null) throw Error(h(402));
  e.depth === r.depth ? je(e, r) : Ar(e, r), t.context._currentValue2 = t.value;
}
function Ie(e) {
  var t = Q;
  t !== e && (t === null ? br(e) : e === null ? Or(t) : t.depth === e.depth ? je(t, e) : t.depth > e.depth ? jr(t, e) : Ar(t, e), Q = e);
}
var Ot = { isMounted: function() {
  return !1;
}, enqueueSetState: function(e, t) {
  e = e._reactInternals, e.queue !== null && e.queue.push(t);
}, enqueueReplaceState: function(e, t) {
  e = e._reactInternals, e.replace = !0, e.queue = [t];
}, enqueueForceUpdate: function() {
} };
function bt(e, t, r, n) {
  var l = e.state !== void 0 ? e.state : null;
  e.updater = Ot, e.props = r, e.state = l;
  var o = { queue: [], replace: !1 };
  e._reactInternals = o;
  var u = t.contextType;
  if (e.context = typeof u == "object" && u !== null ? u._currentValue2 : n, u = t.getDerivedStateFromProps, typeof u == "function" && (u = u(r, l), l = u == null ? l : ie({}, l, u), e.state = l), typeof t.getDerivedStateFromProps != "function" && typeof e.getSnapshotBeforeUpdate != "function" && (typeof e.UNSAFE_componentWillMount == "function" || typeof e.componentWillMount == "function")) if (t = e.state, typeof e.componentWillMount == "function" && e.componentWillMount(), typeof e.UNSAFE_componentWillMount == "function" && e.UNSAFE_componentWillMount(), t !== e.state && Ot.enqueueReplaceState(e, e.state, null), o.queue !== null && 0 < o.queue.length) if (t = o.queue, u = o.replace, o.queue = null, o.replace = !1, u && t.length === 1) e.state = t[0];
  else {
    for (o = u ? t[0] : e.state, l = !0, u = u ? 1 : 0; u < t.length; u++) {
      var s = t[u];
      s = typeof s == "function" ? s.call(e, o, r, n) : s, s != null && (l ? (l = !1, o = ie({}, o, s)) : ie(o, s));
    }
    e.state = o;
  }
  else o.queue = null;
}
var bn = { id: 1, overflow: "" };
function ot(e, t, r) {
  var n = e.id;
  e = e.overflow;
  var l = 32 - we(n) - 1;
  n &= ~(1 << l), r += 1;
  var o = 32 - we(t) + l;
  if (30 < o) {
    var u = l - l % 5;
    return o = (n & (1 << u) - 1).toString(32), n >>= u, l -= u, { id: 1 << 32 - we(t) + l | r << l | n, overflow: o + e };
  }
  return { id: 1 << o | r << l | n, overflow: e };
}
var we = Math.clz32 ? Math.clz32 : Hn, jn = Math.log, An = Math.LN2;
function Hn(e) {
  return e >>>= 0, e === 0 ? 32 : 31 - (jn(e) / An | 0) | 0;
}
function Un(e, t) {
  return e === t && (e !== 0 || 1 / e === 1 / t) || e !== e && t !== t;
}
var Wn = typeof Object.is == "function" ? Object.is : Un, H = null, mt = null, Ce = null, x = null, oe = !1, Me = !1, ce = 0, Z = null, Ae = 0;
function G() {
  if (H === null) throw Error(h(321));
  return H;
}
function jt() {
  if (0 < Ae) throw Error(h(312));
  return { memoizedState: null, queue: null, next: null };
}
function yt() {
  return x === null ? Ce === null ? (oe = !1, Ce = x = jt()) : (oe = !0, x = Ce) : x.next === null ? (oe = !1, x = x.next = jt()) : (oe = !0, x = x.next), x;
}
function gt() {
  mt = H = null, Me = !1, Ce = null, Ae = 0, x = Z = null;
}
function Hr(e, t) {
  return typeof t == "function" ? t(e) : t;
}
function At(e, t, r) {
  if (H = G(), x = yt(), oe) {
    var n = x.queue;
    if (t = n.dispatch, Z !== null && (r = Z.get(n), r !== void 0)) {
      Z.delete(n), n = x.memoizedState;
      do
        n = e(n, r.action), r = r.next;
      while (r !== null);
      return x.memoizedState = n, [n, t];
    }
    return [x.memoizedState, t];
  }
  return e = e === Hr ? typeof t == "function" ? t() : t : r !== void 0 ? r(t) : t, x.memoizedState = e, e = x.queue = { last: null, dispatch: null }, e = e.dispatch = qn.bind(null, H, e), [x.memoizedState, e];
}
function Ht(e, t) {
  if (H = G(), x = yt(), t = t === void 0 ? null : t, x !== null) {
    var r = x.memoizedState;
    if (r !== null && t !== null) {
      var n = r[1];
      e: if (n === null) n = !1;
      else {
        for (var l = 0; l < n.length && l < t.length; l++) if (!Wn(t[l], n[l])) {
          n = !1;
          break e;
        }
        n = !0;
      }
      if (n) return r[0];
    }
  }
  return e = e(), x.memoizedState = [e, t], e;
}
function qn(e, t, r) {
  if (25 <= Ae) throw Error(h(301));
  if (e === H) if (Me = !0, e = { action: r, next: null }, Z === null && (Z = /* @__PURE__ */ new Map()), r = Z.get(t), r === void 0) Z.set(t, e);
  else {
    for (t = r; t.next !== null; ) t = t.next;
    t.next = e;
  }
}
function Zn() {
  throw Error(h(394));
}
function ye() {
}
var Ut = { readContext: function(e) {
  return e._currentValue2;
}, useContext: function(e) {
  return G(), e._currentValue2;
}, useMemo: Ht, useReducer: At, useRef: function(e) {
  H = G(), x = yt();
  var t = x.memoizedState;
  return t === null ? (e = { current: e }, x.memoizedState = e) : t;
}, useState: function(e) {
  return At(Hr, e);
}, useInsertionEffect: ye, useLayoutEffect: function() {
}, useCallback: function(e, t) {
  return Ht(function() {
    return e;
  }, t);
}, useImperativeHandle: ye, useEffect: ye, useDebugValue: ye, useDeferredValue: function(e) {
  return G(), e;
}, useTransition: function() {
  return G(), [
    !1,
    Zn
  ];
}, useId: function() {
  var e = mt.treeContext, t = e.overflow;
  e = e.id, e = (e & ~(1 << 32 - we(e) - 1)).toString(32) + t;
  var r = Ee;
  if (r === null) throw Error(h(404));
  return t = ce++, e = ":" + r.idPrefix + "R" + e, 0 < t && (e += "H" + t.toString(32)), e + ":";
}, useMutableSource: function(e, t) {
  return G(), t(e._source);
}, useSyncExternalStore: function(e, t, r) {
  if (r === void 0) throw Error(h(407));
  return r();
} }, Ee = null, Ge = $r.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentDispatcher;
function Xn(e) {
  return console.error(e), null;
}
function le() {
}
function Gn(e, t, r, n, l, o, u, s, i) {
  var a = [], c = /* @__PURE__ */ new Set();
  return t = { destination: null, responseState: t, progressiveChunkSize: n === void 0 ? 12800 : n, status: 0, fatalError: null, nextSegmentId: 0, allPendingTasks: 0, pendingRootTasks: 0, completedRootSegment: null, abortableTasks: c, pingedTasks: a, clientRenderedBoundaries: [], completedBoundaries: [], partialBoundaries: [], onError: l === void 0 ? Xn : l, onAllReady: le, onShellReady: u === void 0 ? le : u, onShellError: le, onFatalError: le }, r = Be(t, 0, null, r, !1, !1), r.parentFlushed = !0, e = vt(t, e, null, r, c, Vr, null, bn), a.push(e), t;
}
function vt(e, t, r, n, l, o, u, s) {
  e.allPendingTasks++, r === null ? e.pendingRootTasks++ : r.pendingTasks++;
  var i = { node: t, ping: function() {
    var a = e.pingedTasks;
    a.push(i), a.length === 1 && qr(e);
  }, blockedBoundary: r, blockedSegment: n, abortSet: l, legacyContext: o, context: u, treeContext: s };
  return l.add(i), i;
}
function Be(e, t, r, n, l, o) {
  return { status: 0, id: -1, index: t, parentFlushed: !1, chunks: [], children: [], formatContext: n, boundary: r, lastPushedText: l, textEmbedded: o };
}
function fe(e, t) {
  if (e = e.onError(t), e != null && typeof e != "string") throw Error('onError returned something with a type other than "string". onError should return a string and may return null or undefined but must not return anything else. It received something of type "' + typeof e + '" instead');
  return e;
}
function De(e, t) {
  var r = e.onShellError;
  r(t), r = e.onFatalError, r(t), e.destination !== null ? (e.status = 2, e.destination.destroy(t)) : (e.status = 1, e.fatalError = t);
}
function Wt(e, t, r, n, l) {
  for (H = {}, mt = t, ce = 0, e = r(n, l); Me; ) Me = !1, ce = 0, Ae += 1, x = null, e = r(n, l);
  return gt(), e;
}
function qt(e, t, r, n) {
  var l = r.render(), o = n.childContextTypes;
  if (o != null) {
    var u = t.legacyContext;
    if (typeof r.getChildContext != "function") n = u;
    else {
      r = r.getChildContext();
      for (var s in r) if (!(s in o)) throw Error(h(108, nt(n) || "Unknown", s));
      n = ie({}, u, r);
    }
    t.legacyContext = n, B(e, t, l), t.legacyContext = u;
  } else B(e, t, l);
}
function Zt(e, t) {
  if (e && e.defaultProps) {
    t = ie({}, t), e = e.defaultProps;
    for (var r in e) t[r] === void 0 && (t[r] = e[r]);
    return t;
  }
  return t;
}
function lt(e, t, r, n, l) {
  if (typeof r == "function") if (r.prototype && r.prototype.isReactComponent) {
    l = Vt(r, t.legacyContext);
    var o = r.contextType;
    o = new r(n, typeof o == "object" && o !== null ? o._currentValue2 : l), bt(o, r, n, l), qt(e, t, o, r);
  } else {
    o = Vt(r, t.legacyContext), l = Wt(e, t, r, n, o);
    var u = ce !== 0;
    if (typeof l == "object" && l !== null && typeof l.render == "function" && l.$$typeof === void 0) bt(l, r, n, o), qt(e, t, l, r);
    else if (u) {
      n = t.treeContext, t.treeContext = ot(n, 1, 0);
      try {
        B(e, t, l);
      } finally {
        t.treeContext = n;
      }
    } else B(e, t, l);
  }
  else if (typeof r == "string") {
    switch (l = t.blockedSegment, o = Pn(l.chunks, r, n, e.responseState, l.formatContext), l.lastPushedText = !1, u = l.formatContext, l.formatContext = Fn(u, r, n), ut(e, t, o), l.formatContext = u, r) {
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
        l.chunks.push("</", r, ">");
    }
    l.lastPushedText = !1;
  } else {
    switch (r) {
      case Vn:
      case Ln:
      case Pr:
      case Ir:
      case _r:
        B(e, t, n.children);
        return;
      case Nr:
        B(e, t, n.children);
        return;
      case Nn:
        throw Error(h(343));
      case zr:
        e: {
          r = t.blockedBoundary, l = t.blockedSegment, o = n.fallback, n = n.children, u = /* @__PURE__ */ new Set();
          var s = { id: null, rootSegmentID: -1, parentFlushed: !1, pendingTasks: 0, forceClientRender: !1, completedSegments: [], byteSize: 0, fallbackAbortableTasks: u, errorDigest: null }, i = Be(e, l.chunks.length, s, l.formatContext, !1, !1);
          l.children.push(i), l.lastPushedText = !1;
          var a = Be(e, 0, null, l.formatContext, !1, !1);
          a.parentFlushed = !0, t.blockedBoundary = s, t.blockedSegment = a;
          try {
            if (ut(
              e,
              t,
              n
            ), e.responseState.generateStaticMarkup || a.lastPushedText && a.textEmbedded && a.chunks.push("<!-- -->"), a.status = 1, ze(s, a), s.pendingTasks === 0) break e;
          } catch (c) {
            a.status = 4, s.forceClientRender = !0, s.errorDigest = fe(e, c);
          } finally {
            t.blockedBoundary = r, t.blockedSegment = l;
          }
          t = vt(e, o, r, i, u, t.legacyContext, t.context, t.treeContext), e.pingedTasks.push(t);
        }
        return;
    }
    if (typeof r == "object" && r !== null) switch (r.$$typeof) {
      case Dr:
        if (n = Wt(e, t, r.render, n, l), ce !== 0) {
          r = t.treeContext, t.treeContext = ot(r, 1, 0);
          try {
            B(e, t, n);
          } finally {
            t.treeContext = r;
          }
        } else B(e, t, n);
        return;
      case Lr:
        r = r.type, n = Zt(r, n), lt(e, t, r, n, l);
        return;
      case Mr:
        if (l = n.children, r = r._context, n = n.value, o = r._currentValue2, r._currentValue2 = n, u = Q, Q = n = { parent: u, depth: u === null ? 0 : u.depth + 1, context: r, parentValue: o, value: n }, t.context = n, B(e, t, l), e = Q, e === null) throw Error(h(403));
        n = e.parentValue, e.context._currentValue2 = n === On ? e.context._defaultValue : n, e = Q = e.parent, t.context = e;
        return;
      case Br:
        n = n.children, n = n(r._currentValue2), B(e, t, n);
        return;
      case ht:
        l = r._init, r = l(r._payload), n = Zt(r, n), lt(
          e,
          t,
          r,
          n,
          void 0
        );
        return;
    }
    throw Error(h(130, r == null ? r : typeof r, ""));
  }
}
function B(e, t, r) {
  if (t.node = r, typeof r == "object" && r !== null) {
    switch (r.$$typeof) {
      case zn:
        lt(e, t, r.type, r.props, r.ref);
        return;
      case Rr:
        throw Error(h(257));
      case ht:
        var n = r._init;
        r = n(r._payload), B(e, t, r);
        return;
    }
    if (rt(r)) {
      Xt(e, t, r);
      return;
    }
    if (r === null || typeof r != "object" ? n = null : (n = Lt && r[Lt] || r["@@iterator"], n = typeof n == "function" ? n : null), n && (n = n.call(r))) {
      if (r = n.next(), !r.done) {
        var l = [];
        do
          l.push(r.value), r = n.next();
        while (!r.done);
        Xt(e, t, l);
      }
      return;
    }
    throw e = Object.prototype.toString.call(r), Error(h(31, e === "[object Object]" ? "object with keys {" + Object.keys(r).join(", ") + "}" : e));
  }
  typeof r == "string" ? (n = t.blockedSegment, n.lastPushedText = Nt(t.blockedSegment.chunks, r, e.responseState, n.lastPushedText)) : typeof r == "number" && (n = t.blockedSegment, n.lastPushedText = Nt(t.blockedSegment.chunks, "" + r, e.responseState, n.lastPushedText));
}
function Xt(e, t, r) {
  for (var n = r.length, l = 0; l < n; l++) {
    var o = t.treeContext;
    t.treeContext = ot(o, n, l);
    try {
      ut(e, t, r[l]);
    } finally {
      t.treeContext = o;
    }
  }
}
function ut(e, t, r) {
  var n = t.blockedSegment.formatContext, l = t.legacyContext, o = t.context;
  try {
    return B(e, t, r);
  } catch (i) {
    if (gt(), typeof i == "object" && i !== null && typeof i.then == "function") {
      r = i;
      var u = t.blockedSegment, s = Be(e, u.chunks.length, null, u.formatContext, u.lastPushedText, !0);
      u.children.push(s), u.lastPushedText = !1, e = vt(e, t.node, t.blockedBoundary, s, t.abortSet, t.legacyContext, t.context, t.treeContext).ping, r.then(e, e), t.blockedSegment.formatContext = n, t.legacyContext = l, t.context = o, Ie(o);
    } else throw t.blockedSegment.formatContext = n, t.legacyContext = l, t.context = o, Ie(o), i;
  }
}
function Yn(e) {
  var t = e.blockedBoundary;
  e = e.blockedSegment, e.status = 3, Wr(this, t, e);
}
function Ur(e, t, r) {
  var n = e.blockedBoundary;
  e.blockedSegment.status = 3, n === null ? (t.allPendingTasks--, t.status !== 2 && (t.status = 2, t.destination !== null && t.destination.push(null))) : (n.pendingTasks--, n.forceClientRender || (n.forceClientRender = !0, e = r === void 0 ? Error(h(432)) : r, n.errorDigest = t.onError(e), n.parentFlushed && t.clientRenderedBoundaries.push(n)), n.fallbackAbortableTasks.forEach(function(l) {
    return Ur(l, t, r);
  }), n.fallbackAbortableTasks.clear(), t.allPendingTasks--, t.allPendingTasks === 0 && (n = t.onAllReady, n()));
}
function ze(e, t) {
  if (t.chunks.length === 0 && t.children.length === 1 && t.children[0].boundary === null) {
    var r = t.children[0];
    r.id = t.id, r.parentFlushed = !0, r.status === 1 && ze(e, r);
  } else e.completedSegments.push(t);
}
function Wr(e, t, r) {
  if (t === null) {
    if (r.parentFlushed) {
      if (e.completedRootSegment !== null) throw Error(h(389));
      e.completedRootSegment = r;
    }
    e.pendingRootTasks--, e.pendingRootTasks === 0 && (e.onShellError = le, t = e.onShellReady, t());
  } else t.pendingTasks--, t.forceClientRender || (t.pendingTasks === 0 ? (r.parentFlushed && r.status === 1 && ze(t, r), t.parentFlushed && e.completedBoundaries.push(t), t.fallbackAbortableTasks.forEach(Yn, e), t.fallbackAbortableTasks.clear()) : r.parentFlushed && r.status === 1 && (ze(t, r), t.completedSegments.length === 1 && t.parentFlushed && e.partialBoundaries.push(t)));
  e.allPendingTasks--, e.allPendingTasks === 0 && (e = e.onAllReady, e());
}
function qr(e) {
  if (e.status !== 2) {
    var t = Q, r = Ge.current;
    Ge.current = Ut;
    var n = Ee;
    Ee = e.responseState;
    try {
      var l = e.pingedTasks, o;
      for (o = 0; o < l.length; o++) {
        var u = l[o], s = e, i = u.blockedSegment;
        if (i.status === 0) {
          Ie(u.context);
          try {
            B(s, u, u.node), s.responseState.generateStaticMarkup || i.lastPushedText && i.textEmbedded && i.chunks.push("<!-- -->"), u.abortSet.delete(u), i.status = 1, Wr(s, u.blockedBoundary, i);
          } catch (w) {
            if (gt(), typeof w == "object" && w !== null && typeof w.then == "function") {
              var a = u.ping;
              w.then(a, a);
            } else {
              u.abortSet.delete(u), i.status = 4;
              var c = u.blockedBoundary, d = w, g = fe(s, d);
              if (c === null ? De(s, d) : (c.pendingTasks--, c.forceClientRender || (c.forceClientRender = !0, c.errorDigest = g, c.parentFlushed && s.clientRenderedBoundaries.push(c))), s.allPendingTasks--, s.allPendingTasks === 0) {
                var v = s.onAllReady;
                v();
              }
            }
          } finally {
          }
        }
      }
      l.splice(0, o), e.destination !== null && xt(e, e.destination);
    } catch (w) {
      fe(e, w), De(e, w);
    } finally {
      Ee = n, Ge.current = r, r === Ut && Ie(t);
    }
  }
}
function ge(e, t, r) {
  switch (r.parentFlushed = !0, r.status) {
    case 0:
      var n = r.id = e.nextSegmentId++;
      return r.lastPushedText = !1, r.textEmbedded = !1, e = e.responseState, t.push('<template id="'), t.push(e.placeholderPrefix), e = n.toString(16), t.push(e), t.push('"></template>');
    case 1:
      r.status = 2;
      var l = !0;
      n = r.chunks;
      var o = 0;
      r = r.children;
      for (var u = 0; u < r.length; u++) {
        for (l = r[u]; o < l.index; o++) t.push(n[o]);
        l = He(e, t, l);
      }
      for (; o < n.length - 1; o++) t.push(n[o]);
      return o < n.length && (l = t.push(n[o])), l;
    default:
      throw Error(h(390));
  }
}
function He(e, t, r) {
  var n = r.boundary;
  if (n === null) return ge(e, t, r);
  if (n.parentFlushed = !0, n.forceClientRender) return e.responseState.generateStaticMarkup || (n = n.errorDigest, t.push("<!--$!-->"), t.push("<template"), n && (t.push(' data-dgst="'), n = T(n), t.push(n), t.push('"')), t.push("></template>")), ge(e, t, r), e = e.responseState.generateStaticMarkup ? !0 : t.push("<!--/$-->"), e;
  if (0 < n.pendingTasks) {
    n.rootSegmentID = e.nextSegmentId++, 0 < n.completedSegments.length && e.partialBoundaries.push(n);
    var l = e.responseState, o = l.nextSuspenseID++;
    return l = l.boundaryPrefix + o.toString(16), n = n.id = l, zt(t, e.responseState, n), ge(e, t, r), t.push("<!--/$-->");
  }
  if (n.byteSize > e.progressiveChunkSize) return n.rootSegmentID = e.nextSegmentId++, e.completedBoundaries.push(n), zt(t, e.responseState, n.id), ge(e, t, r), t.push("<!--/$-->");
  if (e.responseState.generateStaticMarkup || t.push("<!--$-->"), r = n.completedSegments, r.length !== 1) throw Error(h(391));
  return He(e, t, r[0]), e = e.responseState.generateStaticMarkup ? !0 : t.push("<!--/$-->"), e;
}
function Gt(e, t, r) {
  return In(t, e.responseState, r.formatContext, r.id), He(e, t, r), Mn(t, r.formatContext);
}
function Yt(e, t, r) {
  for (var n = r.completedSegments, l = 0; l < n.length; l++) Zr(e, t, r, n[l]);
  if (n.length = 0, e = e.responseState, n = r.id, r = r.rootSegmentID, t.push(e.startInlineScript), e.sentCompleteBoundaryFunction ? t.push('$RC("') : (e.sentCompleteBoundaryFunction = !0, t.push('function $RC(a,b){a=document.getElementById(a);b=document.getElementById(b);b.parentNode.removeChild(b);if(a){a=a.previousSibling;var f=a.parentNode,c=a.nextSibling,e=0;do{if(c&&8===c.nodeType){var d=c.data;if("/$"===d)if(0===e)break;else e--;else"$"!==d&&"$?"!==d&&"$!"!==d||e++}d=c.nextSibling;f.removeChild(c);c=d}while(c);for(;b.firstChild;)f.insertBefore(b.firstChild,c);a.data="$";a._reactRetry&&a._reactRetry()}};$RC("')), n === null) throw Error(h(395));
  return r = r.toString(16), t.push(n), t.push('","'), t.push(e.segmentPrefix), t.push(r), t.push('")<\/script>');
}
function Zr(e, t, r, n) {
  if (n.status === 2) return !0;
  var l = n.id;
  if (l === -1) {
    if ((n.id = r.rootSegmentID) === -1) throw Error(h(392));
    return Gt(e, t, n);
  }
  return Gt(e, t, n), e = e.responseState, t.push(e.startInlineScript), e.sentCompleteSegmentFunction ? t.push('$RS("') : (e.sentCompleteSegmentFunction = !0, t.push('function $RS(a,b){a=document.getElementById(a);b=document.getElementById(b);for(a.parentNode.removeChild(a);a.firstChild;)b.parentNode.insertBefore(a.firstChild,b);b.parentNode.removeChild(b)};$RS("')), t.push(e.segmentPrefix), l = l.toString(16), t.push(l), t.push('","'), t.push(e.placeholderPrefix), t.push(l), t.push('")<\/script>');
}
function xt(e, t) {
  try {
    var r = e.completedRootSegment;
    if (r !== null && e.pendingRootTasks === 0) {
      He(e, t, r), e.completedRootSegment = null;
      var n = e.responseState.bootstrapChunks;
      for (r = 0; r < n.length - 1; r++) t.push(n[r]);
      r < n.length && t.push(n[r]);
    }
    var l = e.clientRenderedBoundaries, o;
    for (o = 0; o < l.length; o++) {
      var u = l[o];
      n = t;
      var s = e.responseState, i = u.id, a = u.errorDigest, c = u.errorMessage, d = u.errorComponentStack;
      if (n.push(s.startInlineScript), s.sentClientRenderFunction ? n.push('$RX("') : (s.sentClientRenderFunction = !0, n.push('function $RX(b,c,d,e){var a=document.getElementById(b);a&&(b=a.previousSibling,b.data="$!",a=a.dataset,c&&(a.dgst=c),d&&(a.msg=d),e&&(a.stck=e),b._reactRetry&&b._reactRetry())};$RX("')), i === null) throw Error(h(395));
      if (n.push(i), n.push('"'), a || c || d) {
        n.push(",");
        var g = Xe(a || "");
        n.push(g);
      }
      if (c || d) {
        n.push(",");
        var v = Xe(c || "");
        n.push(v);
      }
      if (d) {
        n.push(",");
        var w = Xe(d);
        n.push(w);
      }
      if (!n.push(")<\/script>")) {
        e.destination = null, o++, l.splice(0, o);
        return;
      }
    }
    l.splice(0, o);
    var V = e.completedBoundaries;
    for (o = 0; o < V.length; o++) if (!Yt(e, t, V[o])) {
      e.destination = null, o++, V.splice(0, o);
      return;
    }
    V.splice(0, o);
    var L = e.partialBoundaries;
    for (o = 0; o < L.length; o++) {
      var ee = L[o];
      e: {
        l = e, u = t;
        var he = ee.completedSegments;
        for (s = 0; s < he.length; s++) if (!Zr(l, u, ee, he[s])) {
          s++, he.splice(0, s);
          var Pt = !1;
          break e;
        }
        he.splice(0, s), Pt = !0;
      }
      if (!Pt) {
        e.destination = null, o++, L.splice(0, o);
        return;
      }
    }
    L.splice(0, o);
    var me = e.completedBoundaries;
    for (o = 0; o < me.length; o++) if (!Yt(e, t, me[o])) {
      e.destination = null, o++, me.splice(0, o);
      return;
    }
    me.splice(0, o);
  } finally {
    e.allPendingTasks === 0 && e.pingedTasks.length === 0 && e.clientRenderedBoundaries.length === 0 && e.completedBoundaries.length === 0 && t.push(null);
  }
}
function Jn(e, t) {
  try {
    var r = e.abortableTasks;
    r.forEach(function(n) {
      return Ur(n, e, t);
    }), r.clear(), e.destination !== null && xt(e, e.destination);
  } catch (n) {
    fe(e, n), De(e, n);
  }
}
function Qn() {
}
function Xr(e, t, r, n) {
  var l = !1, o = null, u = "", s = { push: function(a) {
    return a !== null && (u += a), !0;
  }, destroy: function(a) {
    l = !0, o = a;
  } }, i = !1;
  if (e = Gn(e, Dn(r, t ? t.identifierPrefix : void 0), { insertionMode: 1, selectedValue: null }, 1 / 0, Qn, void 0, function() {
    i = !0;
  }), qr(e), Jn(e, n), e.status === 1) e.status = 2, s.destroy(e.fatalError);
  else if (e.status !== 2 && e.destination === null) {
    e.destination = s;
    try {
      xt(e, s);
    } catch (a) {
      fe(e, a), De(e, a);
    }
  }
  if (l) throw o;
  if (!i) throw Error(h(426));
  return u;
}
re.renderToNodeStream = function() {
  throw Error(h(207));
};
re.renderToStaticMarkup = function(e, t) {
  return Xr(e, t, !0, 'The server used "renderToStaticMarkup" which does not support Suspense. If you intended to have the server wait for the suspended component please switch to "renderToReadableStream" which supports Suspense on the server');
};
re.renderToStaticNodeStream = function() {
  throw Error(h(208));
};
re.renderToString = function(e, t) {
  return Xr(e, t, !1, 'The server used "renderToString" which does not support Suspense. If you intended for this Suspense boundary to render the fallback content on the server consider throwing an Error somewhere within the Suspense boundary. If you intended to have the server wait for the suspended component please switch to "renderToReadableStream" which supports Suspense on the server');
};
re.version = "18.3.1";
var St = {};
/**
 * @license React
 * react-dom-server.browser.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var Gr = Pe;
function m(e) {
  for (var t = "https://reactjs.org/docs/error-decoder.html?invariant=" + e, r = 1; r < arguments.length; r++) t += "&args[]=" + encodeURIComponent(arguments[r]);
  return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
}
var D = null, z = 0;
function p(e, t) {
  if (t.length !== 0) if (512 < t.length) 0 < z && (e.enqueue(new Uint8Array(D.buffer, 0, z)), D = new Uint8Array(512), z = 0), e.enqueue(t);
  else {
    var r = D.length - z;
    r < t.length && (r === 0 ? e.enqueue(D) : (D.set(t.subarray(0, r), z), e.enqueue(D), t = t.subarray(r)), D = new Uint8Array(512), z = 0), D.set(t, z), z += t.length;
  }
}
function k(e, t) {
  return p(e, t), !0;
}
function Jt(e) {
  D && 0 < z && (e.enqueue(new Uint8Array(D.buffer, 0, z)), D = null, z = 0);
}
var Yr = new TextEncoder();
function y(e) {
  return Yr.encode(e);
}
function f(e) {
  return Yr.encode(e);
}
function Jr(e, t) {
  typeof e.error == "function" ? e.error(t) : e.close();
}
var P = Object.prototype.hasOwnProperty, Kn = /^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/, Qt = {}, Kt = {};
function Qr(e) {
  return P.call(Kt, e) ? !0 : P.call(Qt, e) ? !1 : Kn.test(e) ? Kt[e] = !0 : (Qt[e] = !0, !1);
}
function R(e, t, r, n, l, o, u) {
  this.acceptsBooleans = t === 2 || t === 3 || t === 4, this.attributeName = n, this.attributeNamespace = l, this.mustUseProperty = r, this.propertyName = e, this.type = t, this.sanitizeURL = o, this.removeEmptyString = u;
}
var $ = {};
"children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(e) {
  $[e] = new R(e, 0, !1, e, null, !1, !1);
});
[["acceptCharset", "accept-charset"], ["className", "class"], ["htmlFor", "for"], ["httpEquiv", "http-equiv"]].forEach(function(e) {
  var t = e[0];
  $[t] = new R(t, 1, !1, e[1], null, !1, !1);
});
["contentEditable", "draggable", "spellCheck", "value"].forEach(function(e) {
  $[e] = new R(e, 2, !1, e.toLowerCase(), null, !1, !1);
});
["autoReverse", "externalResourcesRequired", "focusable", "preserveAlpha"].forEach(function(e) {
  $[e] = new R(e, 2, !1, e, null, !1, !1);
});
"allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(e) {
  $[e] = new R(e, 3, !1, e.toLowerCase(), null, !1, !1);
});
["checked", "multiple", "muted", "selected"].forEach(function(e) {
  $[e] = new R(e, 3, !0, e, null, !1, !1);
});
["capture", "download"].forEach(function(e) {
  $[e] = new R(e, 4, !1, e, null, !1, !1);
});
["cols", "rows", "size", "span"].forEach(function(e) {
  $[e] = new R(e, 6, !1, e, null, !1, !1);
});
["rowSpan", "start"].forEach(function(e) {
  $[e] = new R(e, 5, !1, e.toLowerCase(), null, !1, !1);
});
var kt = /[\-:]([a-z])/g;
function wt(e) {
  return e[1].toUpperCase();
}
"accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(e) {
  var t = e.replace(
    kt,
    wt
  );
  $[t] = new R(t, 1, !1, e, null, !1, !1);
});
"xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(e) {
  var t = e.replace(kt, wt);
  $[t] = new R(t, 1, !1, e, "http://www.w3.org/1999/xlink", !1, !1);
});
["xml:base", "xml:lang", "xml:space"].forEach(function(e) {
  var t = e.replace(kt, wt);
  $[t] = new R(t, 1, !1, e, "http://www.w3.org/XML/1998/namespace", !1, !1);
});
["tabIndex", "crossOrigin"].forEach(function(e) {
  $[e] = new R(e, 1, !1, e.toLowerCase(), null, !1, !1);
});
$.xlinkHref = new R("xlinkHref", 1, !1, "xlink:href", "http://www.w3.org/1999/xlink", !0, !1);
["src", "href", "action", "formAction"].forEach(function(e) {
  $[e] = new R(e, 1, !1, e.toLowerCase(), null, !0, !0);
});
var $e = {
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
}, eo = ["Webkit", "ms", "Moz", "O"];
Object.keys($e).forEach(function(e) {
  eo.forEach(function(t) {
    t = t + e.charAt(0).toUpperCase() + e.substring(1), $e[t] = $e[e];
  });
});
var to = /["'&<>]/;
function C(e) {
  if (typeof e == "boolean" || typeof e == "number") return "" + e;
  e = "" + e;
  var t = to.exec(e);
  if (t) {
    var r = "", n, l = 0;
    for (n = t.index; n < e.length; n++) {
      switch (e.charCodeAt(n)) {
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
      l !== n && (r += e.substring(l, n)), l = n + 1, r += t;
    }
    e = l !== n ? r + e.substring(l, n) : r;
  }
  return e;
}
var ro = /([A-Z])/g, no = /^ms-/, st = Array.isArray, oo = f("<script>"), lo = f("<\/script>"), uo = f('<script src="'), so = f('<script type="module" src="'), er = f('" async=""><\/script>'), io = /(<\/|<)(s)(cript)/gi;
function ao(e, t, r, n) {
  return "" + t + (r === "s" ? "\\u0073" : "\\u0053") + n;
}
function co(e, t, r, n, l) {
  e = e === void 0 ? "" : e, t = t === void 0 ? oo : f('<script nonce="' + C(t) + '">');
  var o = [];
  if (r !== void 0 && o.push(t, y(("" + r).replace(io, ao)), lo), n !== void 0) for (r = 0; r < n.length; r++) o.push(uo, y(C(n[r])), er);
  if (l !== void 0) for (n = 0; n < l.length; n++) o.push(so, y(C(l[n])), er);
  return { bootstrapChunks: o, startInlineScript: t, placeholderPrefix: f(e + "P:"), segmentPrefix: f(e + "S:"), boundaryPrefix: e + "B:", idPrefix: e, nextSuspenseID: 0, sentCompleteSegmentFunction: !1, sentCompleteBoundaryFunction: !1, sentClientRenderFunction: !1 };
}
function b(e, t) {
  return { insertionMode: e, selectedValue: t };
}
function fo(e) {
  return b(e === "http://www.w3.org/2000/svg" ? 2 : e === "http://www.w3.org/1998/Math/MathML" ? 3 : 0, null);
}
function po(e, t, r) {
  switch (t) {
    case "select":
      return b(1, r.value != null ? r.value : r.defaultValue);
    case "svg":
      return b(2, null);
    case "math":
      return b(3, null);
    case "foreignObject":
      return b(1, null);
    case "table":
      return b(4, null);
    case "thead":
    case "tbody":
    case "tfoot":
      return b(5, null);
    case "colgroup":
      return b(7, null);
    case "tr":
      return b(6, null);
  }
  return 4 <= e.insertionMode || e.insertionMode === 0 ? b(1, null) : e;
}
var Ct = f("<!-- -->");
function tr(e, t, r, n) {
  return t === "" ? n : (n && e.push(Ct), e.push(y(C(t))), !0);
}
var rr = /* @__PURE__ */ new Map(), ho = f(' style="'), nr = f(":"), mo = f(";");
function Kr(e, t, r) {
  if (typeof r != "object") throw Error(m(62));
  t = !0;
  for (var n in r) if (P.call(r, n)) {
    var l = r[n];
    if (l != null && typeof l != "boolean" && l !== "") {
      if (n.indexOf("--") === 0) {
        var o = y(C(n));
        l = y(C(("" + l).trim()));
      } else {
        o = n;
        var u = rr.get(o);
        u !== void 0 || (u = f(C(o.replace(ro, "-$1").toLowerCase().replace(no, "-ms-"))), rr.set(o, u)), o = u, l = typeof l == "number" ? l === 0 || P.call($e, n) ? y("" + l) : y(l + "px") : y(C(("" + l).trim()));
      }
      t ? (t = !1, e.push(ho, o, nr, l)) : e.push(mo, o, nr, l);
    }
  }
  t || e.push(Y);
}
var W = f(" "), te = f('="'), Y = f('"'), or = f('=""');
function M(e, t, r, n) {
  switch (r) {
    case "style":
      Kr(e, t, n);
      return;
    case "defaultValue":
    case "defaultChecked":
    case "innerHTML":
    case "suppressContentEditableWarning":
    case "suppressHydrationWarning":
      return;
  }
  if (!(2 < r.length) || r[0] !== "o" && r[0] !== "O" || r[1] !== "n" && r[1] !== "N") {
    if (t = $.hasOwnProperty(r) ? $[r] : null, t !== null) {
      switch (typeof n) {
        case "function":
        case "symbol":
          return;
        case "boolean":
          if (!t.acceptsBooleans) return;
      }
      switch (r = y(t.attributeName), t.type) {
        case 3:
          n && e.push(W, r, or);
          break;
        case 4:
          n === !0 ? e.push(W, r, or) : n !== !1 && e.push(W, r, te, y(C(n)), Y);
          break;
        case 5:
          isNaN(n) || e.push(W, r, te, y(C(n)), Y);
          break;
        case 6:
          !isNaN(n) && 1 <= n && e.push(W, r, te, y(C(n)), Y);
          break;
        default:
          t.sanitizeURL && (n = "" + n), e.push(W, r, te, y(C(n)), Y);
      }
    } else if (Qr(r)) {
      switch (typeof n) {
        case "function":
        case "symbol":
          return;
        case "boolean":
          if (t = r.toLowerCase().slice(0, 5), t !== "data-" && t !== "aria-") return;
      }
      e.push(W, y(r), te, y(C(n)), Y);
    }
  }
}
var q = f(">"), lr = f("/>");
function Te(e, t, r) {
  if (t != null) {
    if (r != null) throw Error(m(60));
    if (typeof t != "object" || !("__html" in t)) throw Error(m(61));
    t = t.__html, t != null && e.push(y("" + t));
  }
}
function yo(e) {
  var t = "";
  return Gr.Children.forEach(e, function(r) {
    r != null && (t += r);
  }), t;
}
var Ye = f(' selected=""');
function Je(e, t, r, n) {
  e.push(j(r));
  var l = r = null, o;
  for (o in t) if (P.call(t, o)) {
    var u = t[o];
    if (u != null) switch (o) {
      case "children":
        r = u;
        break;
      case "dangerouslySetInnerHTML":
        l = u;
        break;
      default:
        M(e, n, o, u);
    }
  }
  return e.push(q), Te(e, l, r), typeof r == "string" ? (e.push(y(C(r))), null) : r;
}
var Qe = f(`
`), go = /^[a-zA-Z][a-zA-Z:_\.\-\d]*$/, ur = /* @__PURE__ */ new Map();
function j(e) {
  var t = ur.get(e);
  if (t === void 0) {
    if (!go.test(e)) throw Error(m(65, e));
    t = f("<" + e), ur.set(e, t);
  }
  return t;
}
var vo = f("<!DOCTYPE html>");
function xo(e, t, r, n, l) {
  switch (t) {
    case "select":
      e.push(j("select"));
      var o = null, u = null;
      for (c in r) if (P.call(r, c)) {
        var s = r[c];
        if (s != null) switch (c) {
          case "children":
            o = s;
            break;
          case "dangerouslySetInnerHTML":
            u = s;
            break;
          case "defaultValue":
          case "value":
            break;
          default:
            M(e, n, c, s);
        }
      }
      return e.push(q), Te(e, u, o), o;
    case "option":
      u = l.selectedValue, e.push(j("option"));
      var i = s = null, a = null, c = null;
      for (o in r) if (P.call(r, o)) {
        var d = r[o];
        if (d != null) switch (o) {
          case "children":
            s = d;
            break;
          case "selected":
            a = d;
            break;
          case "dangerouslySetInnerHTML":
            c = d;
            break;
          case "value":
            i = d;
          default:
            M(e, n, o, d);
        }
      }
      if (u != null) if (r = i !== null ? "" + i : yo(s), st(u)) {
        for (n = 0; n < u.length; n++)
          if ("" + u[n] === r) {
            e.push(Ye);
            break;
          }
      } else "" + u === r && e.push(Ye);
      else a && e.push(Ye);
      return e.push(q), Te(e, c, s), s;
    case "textarea":
      e.push(j("textarea")), c = u = o = null;
      for (s in r) if (P.call(r, s) && (i = r[s], i != null)) switch (s) {
        case "children":
          c = i;
          break;
        case "value":
          o = i;
          break;
        case "defaultValue":
          u = i;
          break;
        case "dangerouslySetInnerHTML":
          throw Error(m(91));
        default:
          M(e, n, s, i);
      }
      if (o === null && u !== null && (o = u), e.push(q), c != null) {
        if (o != null) throw Error(m(92));
        if (st(c) && 1 < c.length) throw Error(m(93));
        o = "" + c;
      }
      return typeof o == "string" && o[0] === `
` && e.push(Qe), o !== null && e.push(y(C("" + o))), null;
    case "input":
      e.push(j("input")), i = c = s = o = null;
      for (u in r) if (P.call(r, u) && (a = r[u], a != null)) switch (u) {
        case "children":
        case "dangerouslySetInnerHTML":
          throw Error(m(399, "input"));
        case "defaultChecked":
          i = a;
          break;
        case "defaultValue":
          s = a;
          break;
        case "checked":
          c = a;
          break;
        case "value":
          o = a;
          break;
        default:
          M(e, n, u, a);
      }
      return c !== null ? M(
        e,
        n,
        "checked",
        c
      ) : i !== null && M(e, n, "checked", i), o !== null ? M(e, n, "value", o) : s !== null && M(e, n, "value", s), e.push(lr), null;
    case "menuitem":
      e.push(j("menuitem"));
      for (var g in r) if (P.call(r, g) && (o = r[g], o != null)) switch (g) {
        case "children":
        case "dangerouslySetInnerHTML":
          throw Error(m(400));
        default:
          M(e, n, g, o);
      }
      return e.push(q), null;
    case "title":
      e.push(j("title")), o = null;
      for (d in r) if (P.call(r, d) && (u = r[d], u != null)) switch (d) {
        case "children":
          o = u;
          break;
        case "dangerouslySetInnerHTML":
          throw Error(m(434));
        default:
          M(e, n, d, u);
      }
      return e.push(q), o;
    case "listing":
    case "pre":
      e.push(j(t)), u = o = null;
      for (i in r) if (P.call(r, i) && (s = r[i], s != null)) switch (i) {
        case "children":
          o = s;
          break;
        case "dangerouslySetInnerHTML":
          u = s;
          break;
        default:
          M(e, n, i, s);
      }
      if (e.push(q), u != null) {
        if (o != null) throw Error(m(60));
        if (typeof u != "object" || !("__html" in u)) throw Error(m(61));
        r = u.__html, r != null && (typeof r == "string" && 0 < r.length && r[0] === `
` ? e.push(Qe, y(r)) : e.push(y("" + r)));
      }
      return typeof o == "string" && o[0] === `
` && e.push(Qe), o;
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
      e.push(j(t));
      for (var v in r) if (P.call(r, v) && (o = r[v], o != null)) switch (v) {
        case "children":
        case "dangerouslySetInnerHTML":
          throw Error(m(399, t));
        default:
          M(e, n, v, o);
      }
      return e.push(lr), null;
    case "annotation-xml":
    case "color-profile":
    case "font-face":
    case "font-face-src":
    case "font-face-uri":
    case "font-face-format":
    case "font-face-name":
    case "missing-glyph":
      return Je(e, r, t, n);
    case "html":
      return l.insertionMode === 0 && e.push(vo), Je(e, r, t, n);
    default:
      if (t.indexOf("-") === -1 && typeof r.is != "string") return Je(e, r, t, n);
      e.push(j(t)), u = o = null;
      for (a in r) if (P.call(r, a) && (s = r[a], s != null)) switch (a) {
        case "children":
          o = s;
          break;
        case "dangerouslySetInnerHTML":
          u = s;
          break;
        case "style":
          Kr(e, n, s);
          break;
        case "suppressContentEditableWarning":
        case "suppressHydrationWarning":
          break;
        default:
          Qr(a) && typeof s != "function" && typeof s != "symbol" && e.push(W, y(a), te, y(C(s)), Y);
      }
      return e.push(q), Te(e, u, o), o;
  }
}
var So = f("</"), ko = f(">"), wo = f('<template id="'), Co = f('"></template>'), Eo = f("<!--$-->"), $o = f('<!--$?--><template id="'), To = f('"></template>'), Fo = f("<!--$!-->"), Ro = f("<!--/$-->"), _o = f("<template"), Po = f('"'), Io = f(' data-dgst="');
f(' data-msg="');
f(' data-stck="');
var Mo = f("></template>");
function sr(e, t, r) {
  if (p(e, $o), r === null) throw Error(m(395));
  return p(e, r), k(e, To);
}
var Bo = f('<div hidden id="'), Do = f('">'), zo = f("</div>"), No = f('<svg aria-hidden="true" style="display:none" id="'), Lo = f('">'), Vo = f("</svg>"), Oo = f('<math aria-hidden="true" style="display:none" id="'), bo = f('">'), jo = f("</math>"), Ao = f('<table hidden id="'), Ho = f('">'), Uo = f("</table>"), Wo = f('<table hidden><tbody id="'), qo = f('">'), Zo = f("</tbody></table>"), Xo = f('<table hidden><tr id="'), Go = f('">'), Yo = f("</tr></table>"), Jo = f('<table hidden><colgroup id="'), Qo = f('">'), Ko = f("</colgroup></table>");
function el(e, t, r, n) {
  switch (r.insertionMode) {
    case 0:
    case 1:
      return p(e, Bo), p(e, t.segmentPrefix), p(e, y(n.toString(16))), k(e, Do);
    case 2:
      return p(e, No), p(e, t.segmentPrefix), p(e, y(n.toString(16))), k(e, Lo);
    case 3:
      return p(e, Oo), p(e, t.segmentPrefix), p(e, y(n.toString(16))), k(e, bo);
    case 4:
      return p(e, Ao), p(e, t.segmentPrefix), p(e, y(n.toString(16))), k(e, Ho);
    case 5:
      return p(e, Wo), p(e, t.segmentPrefix), p(e, y(n.toString(16))), k(e, qo);
    case 6:
      return p(e, Xo), p(e, t.segmentPrefix), p(e, y(n.toString(16))), k(e, Go);
    case 7:
      return p(
        e,
        Jo
      ), p(e, t.segmentPrefix), p(e, y(n.toString(16))), k(e, Qo);
    default:
      throw Error(m(397));
  }
}
function tl(e, t) {
  switch (t.insertionMode) {
    case 0:
    case 1:
      return k(e, zo);
    case 2:
      return k(e, Vo);
    case 3:
      return k(e, jo);
    case 4:
      return k(e, Uo);
    case 5:
      return k(e, Zo);
    case 6:
      return k(e, Yo);
    case 7:
      return k(e, Ko);
    default:
      throw Error(m(397));
  }
}
var rl = f('function $RS(a,b){a=document.getElementById(a);b=document.getElementById(b);for(a.parentNode.removeChild(a);a.firstChild;)b.parentNode.insertBefore(a.firstChild,b);b.parentNode.removeChild(b)};$RS("'), nl = f('$RS("'), ol = f('","'), ll = f('")<\/script>'), ul = f('function $RC(a,b){a=document.getElementById(a);b=document.getElementById(b);b.parentNode.removeChild(b);if(a){a=a.previousSibling;var f=a.parentNode,c=a.nextSibling,e=0;do{if(c&&8===c.nodeType){var d=c.data;if("/$"===d)if(0===e)break;else e--;else"$"!==d&&"$?"!==d&&"$!"!==d||e++}d=c.nextSibling;f.removeChild(c);c=d}while(c);for(;b.firstChild;)f.insertBefore(b.firstChild,c);a.data="$";a._reactRetry&&a._reactRetry()}};$RC("'), sl = f('$RC("'), il = f('","'), al = f('")<\/script>'), cl = f('function $RX(b,c,d,e){var a=document.getElementById(b);a&&(b=a.previousSibling,b.data="$!",a=a.dataset,c&&(a.dgst=c),d&&(a.msg=d),e&&(a.stck=e),b._reactRetry&&b._reactRetry())};$RX("'), fl = f('$RX("'), pl = f('"'), dl = f(")<\/script>"), Ke = f(","), hl = /[<\u2028\u2029]/g;
function et(e) {
  return JSON.stringify(e).replace(hl, function(t) {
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
var ae = Object.assign, ml = Symbol.for("react.element"), en = Symbol.for("react.portal"), tn = Symbol.for("react.fragment"), rn = Symbol.for("react.strict_mode"), nn = Symbol.for("react.profiler"), on = Symbol.for("react.provider"), ln = Symbol.for("react.context"), un = Symbol.for("react.forward_ref"), sn = Symbol.for("react.suspense"), an = Symbol.for("react.suspense_list"), cn = Symbol.for("react.memo"), Et = Symbol.for("react.lazy"), yl = Symbol.for("react.scope"), gl = Symbol.for("react.debug_trace_mode"), vl = Symbol.for("react.legacy_hidden"), xl = Symbol.for("react.default_value"), ir = Symbol.iterator;
function it(e) {
  if (e == null) return null;
  if (typeof e == "function") return e.displayName || e.name || null;
  if (typeof e == "string") return e;
  switch (e) {
    case tn:
      return "Fragment";
    case en:
      return "Portal";
    case nn:
      return "Profiler";
    case rn:
      return "StrictMode";
    case sn:
      return "Suspense";
    case an:
      return "SuspenseList";
  }
  if (typeof e == "object") switch (e.$$typeof) {
    case ln:
      return (e.displayName || "Context") + ".Consumer";
    case on:
      return (e._context.displayName || "Context") + ".Provider";
    case un:
      var t = e.render;
      return e = e.displayName, e || (e = t.displayName || t.name || "", e = e !== "" ? "ForwardRef(" + e + ")" : "ForwardRef"), e;
    case cn:
      return t = e.displayName || null, t !== null ? t : it(e.type) || "Memo";
    case Et:
      t = e._payload, e = e._init;
      try {
        return it(e(t));
      } catch {
      }
  }
  return null;
}
var fn = {};
function ar(e, t) {
  if (e = e.contextTypes, !e) return fn;
  var r = {}, n;
  for (n in e) r[n] = t[n];
  return r;
}
var K = null;
function Ue(e, t) {
  if (e !== t) {
    e.context._currentValue = e.parentValue, e = e.parent;
    var r = t.parent;
    if (e === null) {
      if (r !== null) throw Error(m(401));
    } else {
      if (r === null) throw Error(m(401));
      Ue(e, r);
    }
    t.context._currentValue = t.value;
  }
}
function pn(e) {
  e.context._currentValue = e.parentValue, e = e.parent, e !== null && pn(e);
}
function dn(e) {
  var t = e.parent;
  t !== null && dn(t), e.context._currentValue = e.value;
}
function hn(e, t) {
  if (e.context._currentValue = e.parentValue, e = e.parent, e === null) throw Error(m(402));
  e.depth === t.depth ? Ue(e, t) : hn(e, t);
}
function mn(e, t) {
  var r = t.parent;
  if (r === null) throw Error(m(402));
  e.depth === r.depth ? Ue(e, r) : mn(e, r), t.context._currentValue = t.value;
}
function Ne(e) {
  var t = K;
  t !== e && (t === null ? dn(e) : e === null ? pn(t) : t.depth === e.depth ? Ue(t, e) : t.depth > e.depth ? hn(t, e) : mn(t, e), K = e);
}
var cr = { isMounted: function() {
  return !1;
}, enqueueSetState: function(e, t) {
  e = e._reactInternals, e.queue !== null && e.queue.push(t);
}, enqueueReplaceState: function(e, t) {
  e = e._reactInternals, e.replace = !0, e.queue = [t];
}, enqueueForceUpdate: function() {
} };
function fr(e, t, r, n) {
  var l = e.state !== void 0 ? e.state : null;
  e.updater = cr, e.props = r, e.state = l;
  var o = { queue: [], replace: !1 };
  e._reactInternals = o;
  var u = t.contextType;
  if (e.context = typeof u == "object" && u !== null ? u._currentValue : n, u = t.getDerivedStateFromProps, typeof u == "function" && (u = u(r, l), l = u == null ? l : ae({}, l, u), e.state = l), typeof t.getDerivedStateFromProps != "function" && typeof e.getSnapshotBeforeUpdate != "function" && (typeof e.UNSAFE_componentWillMount == "function" || typeof e.componentWillMount == "function")) if (t = e.state, typeof e.componentWillMount == "function" && e.componentWillMount(), typeof e.UNSAFE_componentWillMount == "function" && e.UNSAFE_componentWillMount(), t !== e.state && cr.enqueueReplaceState(e, e.state, null), o.queue !== null && 0 < o.queue.length) if (t = o.queue, u = o.replace, o.queue = null, o.replace = !1, u && t.length === 1) e.state = t[0];
  else {
    for (o = u ? t[0] : e.state, l = !0, u = u ? 1 : 0; u < t.length; u++) {
      var s = t[u];
      s = typeof s == "function" ? s.call(e, o, r, n) : s, s != null && (l ? (l = !1, o = ae({}, o, s)) : ae(o, s));
    }
    e.state = o;
  }
  else o.queue = null;
}
var Sl = { id: 1, overflow: "" };
function at(e, t, r) {
  var n = e.id;
  e = e.overflow;
  var l = 32 - Fe(n) - 1;
  n &= ~(1 << l), r += 1;
  var o = 32 - Fe(t) + l;
  if (30 < o) {
    var u = l - l % 5;
    return o = (n & (1 << u) - 1).toString(32), n >>= u, l -= u, { id: 1 << 32 - Fe(t) + l | r << l | n, overflow: o + e };
  }
  return { id: 1 << o | r << l | n, overflow: e };
}
var Fe = Math.clz32 ? Math.clz32 : Cl, kl = Math.log, wl = Math.LN2;
function Cl(e) {
  return e >>>= 0, e === 0 ? 32 : 31 - (kl(e) / wl | 0) | 0;
}
function El(e, t) {
  return e === t && (e !== 0 || 1 / e === 1 / t) || e !== e && t !== t;
}
var $l = typeof Object.is == "function" ? Object.is : El, U = null, $t = null, Re = null, S = null, ue = !1, Le = !1, pe = 0, X = null, We = 0;
function J() {
  if (U === null) throw Error(m(321));
  return U;
}
function pr() {
  if (0 < We) throw Error(m(312));
  return { memoizedState: null, queue: null, next: null };
}
function Tt() {
  return S === null ? Re === null ? (ue = !1, Re = S = pr()) : (ue = !0, S = Re) : S.next === null ? (ue = !1, S = S.next = pr()) : (ue = !0, S = S.next), S;
}
function Ft() {
  $t = U = null, Le = !1, Re = null, We = 0, S = X = null;
}
function yn(e, t) {
  return typeof t == "function" ? t(e) : t;
}
function dr(e, t, r) {
  if (U = J(), S = Tt(), ue) {
    var n = S.queue;
    if (t = n.dispatch, X !== null && (r = X.get(n), r !== void 0)) {
      X.delete(n), n = S.memoizedState;
      do
        n = e(n, r.action), r = r.next;
      while (r !== null);
      return S.memoizedState = n, [n, t];
    }
    return [S.memoizedState, t];
  }
  return e = e === yn ? typeof t == "function" ? t() : t : r !== void 0 ? r(t) : t, S.memoizedState = e, e = S.queue = { last: null, dispatch: null }, e = e.dispatch = Tl.bind(null, U, e), [S.memoizedState, e];
}
function hr(e, t) {
  if (U = J(), S = Tt(), t = t === void 0 ? null : t, S !== null) {
    var r = S.memoizedState;
    if (r !== null && t !== null) {
      var n = r[1];
      e: if (n === null) n = !1;
      else {
        for (var l = 0; l < n.length && l < t.length; l++) if (!$l(t[l], n[l])) {
          n = !1;
          break e;
        }
        n = !0;
      }
      if (n) return r[0];
    }
  }
  return e = e(), S.memoizedState = [e, t], e;
}
function Tl(e, t, r) {
  if (25 <= We) throw Error(m(301));
  if (e === U) if (Le = !0, e = { action: r, next: null }, X === null && (X = /* @__PURE__ */ new Map()), r = X.get(t), r === void 0) X.set(t, e);
  else {
    for (t = r; t.next !== null; ) t = t.next;
    t.next = e;
  }
}
function Fl() {
  throw Error(m(394));
}
function ve() {
}
var mr = { readContext: function(e) {
  return e._currentValue;
}, useContext: function(e) {
  return J(), e._currentValue;
}, useMemo: hr, useReducer: dr, useRef: function(e) {
  U = J(), S = Tt();
  var t = S.memoizedState;
  return t === null ? (e = { current: e }, S.memoizedState = e) : t;
}, useState: function(e) {
  return dr(yn, e);
}, useInsertionEffect: ve, useLayoutEffect: function() {
}, useCallback: function(e, t) {
  return hr(function() {
    return e;
  }, t);
}, useImperativeHandle: ve, useEffect: ve, useDebugValue: ve, useDeferredValue: function(e) {
  return J(), e;
}, useTransition: function() {
  return J(), [!1, Fl];
}, useId: function() {
  var e = $t.treeContext, t = e.overflow;
  e = e.id, e = (e & ~(1 << 32 - Fe(e) - 1)).toString(32) + t;
  var r = _e;
  if (r === null) throw Error(m(404));
  return t = pe++, e = ":" + r.idPrefix + "R" + e, 0 < t && (e += "H" + t.toString(32)), e + ":";
}, useMutableSource: function(e, t) {
  return J(), t(e._source);
}, useSyncExternalStore: function(e, t, r) {
  if (r === void 0) throw Error(m(407));
  return r();
} }, _e = null, tt = Gr.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentDispatcher;
function Rl(e) {
  return console.error(e), null;
}
function se() {
}
function _l(e, t, r, n, l, o, u, s, i) {
  var a = [], c = /* @__PURE__ */ new Set();
  return t = { destination: null, responseState: t, progressiveChunkSize: n === void 0 ? 12800 : n, status: 0, fatalError: null, nextSegmentId: 0, allPendingTasks: 0, pendingRootTasks: 0, completedRootSegment: null, abortableTasks: c, pingedTasks: a, clientRenderedBoundaries: [], completedBoundaries: [], partialBoundaries: [], onError: l === void 0 ? Rl : l, onAllReady: o === void 0 ? se : o, onShellReady: u === void 0 ? se : u, onShellError: s === void 0 ? se : s, onFatalError: i === void 0 ? se : i }, r = Ve(t, 0, null, r, !1, !1), r.parentFlushed = !0, e = Rt(t, e, null, r, c, fn, null, Sl), a.push(e), t;
}
function Rt(e, t, r, n, l, o, u, s) {
  e.allPendingTasks++, r === null ? e.pendingRootTasks++ : r.pendingTasks++;
  var i = { node: t, ping: function() {
    var a = e.pingedTasks;
    a.push(i), a.length === 1 && xn(e);
  }, blockedBoundary: r, blockedSegment: n, abortSet: l, legacyContext: o, context: u, treeContext: s };
  return l.add(i), i;
}
function Ve(e, t, r, n, l, o) {
  return { status: 0, id: -1, index: t, parentFlushed: !1, chunks: [], children: [], formatContext: n, boundary: r, lastPushedText: l, textEmbedded: o };
}
function de(e, t) {
  if (e = e.onError(t), e != null && typeof e != "string") throw Error('onError returned something with a type other than "string". onError should return a string and may return null or undefined but must not return anything else. It received something of type "' + typeof e + '" instead');
  return e;
}
function Oe(e, t) {
  var r = e.onShellError;
  r(t), r = e.onFatalError, r(t), e.destination !== null ? (e.status = 2, Jr(e.destination, t)) : (e.status = 1, e.fatalError = t);
}
function yr(e, t, r, n, l) {
  for (U = {}, $t = t, pe = 0, e = r(n, l); Le; ) Le = !1, pe = 0, We += 1, S = null, e = r(n, l);
  return Ft(), e;
}
function gr(e, t, r, n) {
  var l = r.render(), o = n.childContextTypes;
  if (o != null) {
    var u = t.legacyContext;
    if (typeof r.getChildContext != "function") n = u;
    else {
      r = r.getChildContext();
      for (var s in r) if (!(s in o)) throw Error(m(108, it(n) || "Unknown", s));
      n = ae({}, u, r);
    }
    t.legacyContext = n, N(e, t, l), t.legacyContext = u;
  } else N(e, t, l);
}
function vr(e, t) {
  if (e && e.defaultProps) {
    t = ae({}, t), e = e.defaultProps;
    for (var r in e) t[r] === void 0 && (t[r] = e[r]);
    return t;
  }
  return t;
}
function ct(e, t, r, n, l) {
  if (typeof r == "function") if (r.prototype && r.prototype.isReactComponent) {
    l = ar(r, t.legacyContext);
    var o = r.contextType;
    o = new r(n, typeof o == "object" && o !== null ? o._currentValue : l), fr(o, r, n, l), gr(e, t, o, r);
  } else {
    o = ar(r, t.legacyContext), l = yr(e, t, r, n, o);
    var u = pe !== 0;
    if (typeof l == "object" && l !== null && typeof l.render == "function" && l.$$typeof === void 0) fr(l, r, n, o), gr(e, t, l, r);
    else if (u) {
      n = t.treeContext, t.treeContext = at(n, 1, 0);
      try {
        N(e, t, l);
      } finally {
        t.treeContext = n;
      }
    } else N(e, t, l);
  }
  else if (typeof r == "string") {
    switch (l = t.blockedSegment, o = xo(l.chunks, r, n, e.responseState, l.formatContext), l.lastPushedText = !1, u = l.formatContext, l.formatContext = po(u, r, n), ft(e, t, o), l.formatContext = u, r) {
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
        l.chunks.push(So, y(r), ko);
    }
    l.lastPushedText = !1;
  } else {
    switch (r) {
      case vl:
      case gl:
      case rn:
      case nn:
      case tn:
        N(e, t, n.children);
        return;
      case an:
        N(e, t, n.children);
        return;
      case yl:
        throw Error(m(343));
      case sn:
        e: {
          r = t.blockedBoundary, l = t.blockedSegment, o = n.fallback, n = n.children, u = /* @__PURE__ */ new Set();
          var s = { id: null, rootSegmentID: -1, parentFlushed: !1, pendingTasks: 0, forceClientRender: !1, completedSegments: [], byteSize: 0, fallbackAbortableTasks: u, errorDigest: null }, i = Ve(e, l.chunks.length, s, l.formatContext, !1, !1);
          l.children.push(i), l.lastPushedText = !1;
          var a = Ve(e, 0, null, l.formatContext, !1, !1);
          a.parentFlushed = !0, t.blockedBoundary = s, t.blockedSegment = a;
          try {
            if (ft(
              e,
              t,
              n
            ), a.lastPushedText && a.textEmbedded && a.chunks.push(Ct), a.status = 1, be(s, a), s.pendingTasks === 0) break e;
          } catch (c) {
            a.status = 4, s.forceClientRender = !0, s.errorDigest = de(e, c);
          } finally {
            t.blockedBoundary = r, t.blockedSegment = l;
          }
          t = Rt(e, o, r, i, u, t.legacyContext, t.context, t.treeContext), e.pingedTasks.push(t);
        }
        return;
    }
    if (typeof r == "object" && r !== null) switch (r.$$typeof) {
      case un:
        if (n = yr(e, t, r.render, n, l), pe !== 0) {
          r = t.treeContext, t.treeContext = at(r, 1, 0);
          try {
            N(e, t, n);
          } finally {
            t.treeContext = r;
          }
        } else N(e, t, n);
        return;
      case cn:
        r = r.type, n = vr(r, n), ct(e, t, r, n, l);
        return;
      case on:
        if (l = n.children, r = r._context, n = n.value, o = r._currentValue, r._currentValue = n, u = K, K = n = { parent: u, depth: u === null ? 0 : u.depth + 1, context: r, parentValue: o, value: n }, t.context = n, N(e, t, l), e = K, e === null) throw Error(m(403));
        n = e.parentValue, e.context._currentValue = n === xl ? e.context._defaultValue : n, e = K = e.parent, t.context = e;
        return;
      case ln:
        n = n.children, n = n(r._currentValue), N(e, t, n);
        return;
      case Et:
        l = r._init, r = l(r._payload), n = vr(r, n), ct(e, t, r, n, void 0);
        return;
    }
    throw Error(m(
      130,
      r == null ? r : typeof r,
      ""
    ));
  }
}
function N(e, t, r) {
  if (t.node = r, typeof r == "object" && r !== null) {
    switch (r.$$typeof) {
      case ml:
        ct(e, t, r.type, r.props, r.ref);
        return;
      case en:
        throw Error(m(257));
      case Et:
        var n = r._init;
        r = n(r._payload), N(e, t, r);
        return;
    }
    if (st(r)) {
      xr(e, t, r);
      return;
    }
    if (r === null || typeof r != "object" ? n = null : (n = ir && r[ir] || r["@@iterator"], n = typeof n == "function" ? n : null), n && (n = n.call(r))) {
      if (r = n.next(), !r.done) {
        var l = [];
        do
          l.push(r.value), r = n.next();
        while (!r.done);
        xr(e, t, l);
      }
      return;
    }
    throw e = Object.prototype.toString.call(r), Error(m(31, e === "[object Object]" ? "object with keys {" + Object.keys(r).join(", ") + "}" : e));
  }
  typeof r == "string" ? (n = t.blockedSegment, n.lastPushedText = tr(t.blockedSegment.chunks, r, e.responseState, n.lastPushedText)) : typeof r == "number" && (n = t.blockedSegment, n.lastPushedText = tr(t.blockedSegment.chunks, "" + r, e.responseState, n.lastPushedText));
}
function xr(e, t, r) {
  for (var n = r.length, l = 0; l < n; l++) {
    var o = t.treeContext;
    t.treeContext = at(o, n, l);
    try {
      ft(e, t, r[l]);
    } finally {
      t.treeContext = o;
    }
  }
}
function ft(e, t, r) {
  var n = t.blockedSegment.formatContext, l = t.legacyContext, o = t.context;
  try {
    return N(e, t, r);
  } catch (i) {
    if (Ft(), typeof i == "object" && i !== null && typeof i.then == "function") {
      r = i;
      var u = t.blockedSegment, s = Ve(e, u.chunks.length, null, u.formatContext, u.lastPushedText, !0);
      u.children.push(s), u.lastPushedText = !1, e = Rt(e, t.node, t.blockedBoundary, s, t.abortSet, t.legacyContext, t.context, t.treeContext).ping, r.then(e, e), t.blockedSegment.formatContext = n, t.legacyContext = l, t.context = o, Ne(o);
    } else throw t.blockedSegment.formatContext = n, t.legacyContext = l, t.context = o, Ne(o), i;
  }
}
function Pl(e) {
  var t = e.blockedBoundary;
  e = e.blockedSegment, e.status = 3, vn(this, t, e);
}
function gn(e, t, r) {
  var n = e.blockedBoundary;
  e.blockedSegment.status = 3, n === null ? (t.allPendingTasks--, t.status !== 2 && (t.status = 2, t.destination !== null && t.destination.close())) : (n.pendingTasks--, n.forceClientRender || (n.forceClientRender = !0, e = r === void 0 ? Error(m(432)) : r, n.errorDigest = t.onError(e), n.parentFlushed && t.clientRenderedBoundaries.push(n)), n.fallbackAbortableTasks.forEach(function(l) {
    return gn(l, t, r);
  }), n.fallbackAbortableTasks.clear(), t.allPendingTasks--, t.allPendingTasks === 0 && (n = t.onAllReady, n()));
}
function be(e, t) {
  if (t.chunks.length === 0 && t.children.length === 1 && t.children[0].boundary === null) {
    var r = t.children[0];
    r.id = t.id, r.parentFlushed = !0, r.status === 1 && be(e, r);
  } else e.completedSegments.push(t);
}
function vn(e, t, r) {
  if (t === null) {
    if (r.parentFlushed) {
      if (e.completedRootSegment !== null) throw Error(m(389));
      e.completedRootSegment = r;
    }
    e.pendingRootTasks--, e.pendingRootTasks === 0 && (e.onShellError = se, t = e.onShellReady, t());
  } else t.pendingTasks--, t.forceClientRender || (t.pendingTasks === 0 ? (r.parentFlushed && r.status === 1 && be(t, r), t.parentFlushed && e.completedBoundaries.push(t), t.fallbackAbortableTasks.forEach(Pl, e), t.fallbackAbortableTasks.clear()) : r.parentFlushed && r.status === 1 && (be(t, r), t.completedSegments.length === 1 && t.parentFlushed && e.partialBoundaries.push(t)));
  e.allPendingTasks--, e.allPendingTasks === 0 && (e = e.onAllReady, e());
}
function xn(e) {
  if (e.status !== 2) {
    var t = K, r = tt.current;
    tt.current = mr;
    var n = _e;
    _e = e.responseState;
    try {
      var l = e.pingedTasks, o;
      for (o = 0; o < l.length; o++) {
        var u = l[o], s = e, i = u.blockedSegment;
        if (i.status === 0) {
          Ne(u.context);
          try {
            N(s, u, u.node), i.lastPushedText && i.textEmbedded && i.chunks.push(Ct), u.abortSet.delete(u), i.status = 1, vn(s, u.blockedBoundary, i);
          } catch (w) {
            if (Ft(), typeof w == "object" && w !== null && typeof w.then == "function") {
              var a = u.ping;
              w.then(a, a);
            } else {
              u.abortSet.delete(u), i.status = 4;
              var c = u.blockedBoundary, d = w, g = de(s, d);
              if (c === null ? Oe(s, d) : (c.pendingTasks--, c.forceClientRender || (c.forceClientRender = !0, c.errorDigest = g, c.parentFlushed && s.clientRenderedBoundaries.push(c))), s.allPendingTasks--, s.allPendingTasks === 0) {
                var v = s.onAllReady;
                v();
              }
            }
          } finally {
          }
        }
      }
      l.splice(0, o), e.destination !== null && _t(e, e.destination);
    } catch (w) {
      de(e, w), Oe(e, w);
    } finally {
      _e = n, tt.current = r, r === mr && Ne(t);
    }
  }
}
function xe(e, t, r) {
  switch (r.parentFlushed = !0, r.status) {
    case 0:
      var n = r.id = e.nextSegmentId++;
      return r.lastPushedText = !1, r.textEmbedded = !1, e = e.responseState, p(t, wo), p(t, e.placeholderPrefix), e = y(n.toString(16)), p(t, e), k(t, Co);
    case 1:
      r.status = 2;
      var l = !0;
      n = r.chunks;
      var o = 0;
      r = r.children;
      for (var u = 0; u < r.length; u++) {
        for (l = r[u]; o < l.index; o++) p(t, n[o]);
        l = qe(e, t, l);
      }
      for (; o < n.length - 1; o++) p(t, n[o]);
      return o < n.length && (l = k(t, n[o])), l;
    default:
      throw Error(m(390));
  }
}
function qe(e, t, r) {
  var n = r.boundary;
  if (n === null) return xe(e, t, r);
  if (n.parentFlushed = !0, n.forceClientRender) n = n.errorDigest, k(t, Fo), p(t, _o), n && (p(t, Io), p(t, y(C(n))), p(t, Po)), k(t, Mo), xe(e, t, r);
  else if (0 < n.pendingTasks) {
    n.rootSegmentID = e.nextSegmentId++, 0 < n.completedSegments.length && e.partialBoundaries.push(n);
    var l = e.responseState, o = l.nextSuspenseID++;
    l = f(l.boundaryPrefix + o.toString(16)), n = n.id = l, sr(t, e.responseState, n), xe(e, t, r);
  } else if (n.byteSize > e.progressiveChunkSize) n.rootSegmentID = e.nextSegmentId++, e.completedBoundaries.push(n), sr(t, e.responseState, n.id), xe(e, t, r);
  else {
    if (k(t, Eo), r = n.completedSegments, r.length !== 1) throw Error(m(391));
    qe(e, t, r[0]);
  }
  return k(t, Ro);
}
function Sr(e, t, r) {
  return el(t, e.responseState, r.formatContext, r.id), qe(e, t, r), tl(t, r.formatContext);
}
function kr(e, t, r) {
  for (var n = r.completedSegments, l = 0; l < n.length; l++) Sn(e, t, r, n[l]);
  if (n.length = 0, e = e.responseState, n = r.id, r = r.rootSegmentID, p(t, e.startInlineScript), e.sentCompleteBoundaryFunction ? p(t, sl) : (e.sentCompleteBoundaryFunction = !0, p(t, ul)), n === null) throw Error(m(395));
  return r = y(r.toString(16)), p(t, n), p(t, il), p(t, e.segmentPrefix), p(t, r), k(t, al);
}
function Sn(e, t, r, n) {
  if (n.status === 2) return !0;
  var l = n.id;
  if (l === -1) {
    if ((n.id = r.rootSegmentID) === -1) throw Error(m(392));
    return Sr(e, t, n);
  }
  return Sr(e, t, n), e = e.responseState, p(t, e.startInlineScript), e.sentCompleteSegmentFunction ? p(t, nl) : (e.sentCompleteSegmentFunction = !0, p(t, rl)), p(t, e.segmentPrefix), l = y(l.toString(16)), p(t, l), p(t, ol), p(t, e.placeholderPrefix), p(t, l), k(t, ll);
}
function _t(e, t) {
  D = new Uint8Array(512), z = 0;
  try {
    var r = e.completedRootSegment;
    if (r !== null && e.pendingRootTasks === 0) {
      qe(e, t, r), e.completedRootSegment = null;
      var n = e.responseState.bootstrapChunks;
      for (r = 0; r < n.length - 1; r++) p(t, n[r]);
      r < n.length && k(t, n[r]);
    }
    var l = e.clientRenderedBoundaries, o;
    for (o = 0; o < l.length; o++) {
      var u = l[o];
      n = t;
      var s = e.responseState, i = u.id, a = u.errorDigest, c = u.errorMessage, d = u.errorComponentStack;
      if (p(n, s.startInlineScript), s.sentClientRenderFunction ? p(n, fl) : (s.sentClientRenderFunction = !0, p(
        n,
        cl
      )), i === null) throw Error(m(395));
      p(n, i), p(n, pl), (a || c || d) && (p(n, Ke), p(n, y(et(a || "")))), (c || d) && (p(n, Ke), p(n, y(et(c || "")))), d && (p(n, Ke), p(n, y(et(d)))), k(n, dl);
    }
    l.splice(0, o);
    var g = e.completedBoundaries;
    for (o = 0; o < g.length; o++) kr(e, t, g[o]);
    g.splice(0, o), Jt(t), D = new Uint8Array(512), z = 0;
    var v = e.partialBoundaries;
    for (o = 0; o < v.length; o++) {
      var w = v[o];
      e: {
        l = e, u = t;
        var V = w.completedSegments;
        for (s = 0; s < V.length; s++) if (!Sn(
          l,
          u,
          w,
          V[s]
        )) {
          s++, V.splice(0, s);
          var L = !1;
          break e;
        }
        V.splice(0, s), L = !0;
      }
      if (!L) {
        e.destination = null, o++, v.splice(0, o);
        return;
      }
    }
    v.splice(0, o);
    var ee = e.completedBoundaries;
    for (o = 0; o < ee.length; o++) kr(e, t, ee[o]);
    ee.splice(0, o);
  } finally {
    Jt(t), e.allPendingTasks === 0 && e.pingedTasks.length === 0 && e.clientRenderedBoundaries.length === 0 && e.completedBoundaries.length === 0 && t.close();
  }
}
function wr(e, t) {
  try {
    var r = e.abortableTasks;
    r.forEach(function(n) {
      return gn(n, e, t);
    }), r.clear(), e.destination !== null && _t(e, e.destination);
  } catch (n) {
    de(e, n), Oe(e, n);
  }
}
St.renderToReadableStream = function(e, t) {
  return new Promise(function(r, n) {
    var l, o, u = new Promise(function(c, d) {
      o = c, l = d;
    }), s = _l(e, co(t ? t.identifierPrefix : void 0, t ? t.nonce : void 0, t ? t.bootstrapScriptContent : void 0, t ? t.bootstrapScripts : void 0, t ? t.bootstrapModules : void 0), fo(t ? t.namespaceURI : void 0), t ? t.progressiveChunkSize : void 0, t ? t.onError : void 0, o, function() {
      var c = new ReadableStream({ type: "bytes", pull: function(d) {
        if (s.status === 1) s.status = 2, Jr(d, s.fatalError);
        else if (s.status !== 2 && s.destination === null) {
          s.destination = d;
          try {
            _t(s, d);
          } catch (g) {
            de(s, g), Oe(s, g);
          }
        }
      }, cancel: function() {
        wr(s);
      } }, { highWaterMark: 0 });
      c.allReady = u, r(c);
    }, function(c) {
      u.catch(function() {
      }), n(c);
    }, l);
    if (t && t.signal) {
      var i = t.signal, a = function() {
        wr(s, i.reason), i.removeEventListener("abort", a);
      };
      i.addEventListener("abort", a);
    }
    xn(s);
  });
};
St.version = "18.3.1";
var ne, kn;
ne = re, kn = St;
ne.version;
ne.renderToString;
var Il = ne.renderToStaticMarkup;
ne.renderToNodeStream;
ne.renderToStaticNodeStream;
kn.renderToReadableStream;
const Ml = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], Cr = 255 / 31;
async function Dl(e, { size: t = 0, width: r = t, height: n = t, alpha: l }) {
  const o = Il(e).replace("<svg ", `<svg width="${r}" height="${n}" `), u = new Image();
  u.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(o)}`, await u.decode();
  const s = document.createElement("canvas");
  s.width = r, s.height = n;
  const i = s.getContext("2d", { willReadFrequently: !0 });
  if (!i) return u.src;
  i.drawImage(u, 0, 0, r, n);
  const a = i.getImageData(0, 0, r, n), c = a.data;
  for (let d = 0; d < n; d++)
    for (let g = 0; g < r; g++) {
      const v = (d * r + g) * 4, w = Ml[(d & 3) * 4 + (g & 3)] / 16 - 0.47, V = c[v + 3];
      {
        if (V < 128) {
          c[v + 3] = 0;
          continue;
        }
        c[v + 3] = 255;
        for (let L = 0; L < 3; L++) c[v + L] = Math.min(255, Math.round(Math.round(c[v + L] / Cr + w) * Cr));
      }
    }
  return i.putImageData(a, 0, 0), s.toDataURL("image/png");
}
const Er = "(max-width: 640px), (max-height: 500px) and (pointer: coarse)";
function zl() {
  const [e, t] = Pe.useState(() => typeof window < "u" && window.matchMedia(Er).matches);
  return Pe.useEffect(() => {
    const r = window.matchMedia(Er), n = () => t(r.matches);
    return r.addEventListener("change", n), () => r.removeEventListener("change", n);
  }, []), e;
}
function Nl(e) {
  let t = e >>> 0;
  return () => {
    t = t + 1831565813 >>> 0;
    let r = t;
    return r = Math.imul(r ^ r >>> 15, r | 1), r ^= r + Math.imul(r ^ r >>> 7, r | 61), ((r ^ r >>> 14) >>> 0) / 4294967296;
  };
}
export {
  Dl as c,
  Nl as r,
  zl as u
};
