var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __esm = (fn2, res) => function __init() {
  return fn2 && (res = (0, fn2[__getOwnPropNames(fn2)[0]])(fn2 = 0)), res;
};
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __export = (target, all) => {
  for (var name2 in all)
    __defProp(target, name2, { get: all[name2], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// node_modules/@electric-sql/pglite/dist/chunk-BTBUZ646.js
var p, i2, c, f, l, s, a, _, d, D, F, g, L, P, n, h, R, x, T, U, u;
var init_chunk_BTBUZ646 = __esm({
  "node_modules/@electric-sql/pglite/dist/chunk-BTBUZ646.js"() {
    p = Object.create;
    i2 = Object.defineProperty;
    c = Object.getOwnPropertyDescriptor;
    f = Object.getOwnPropertyNames;
    l = Object.getPrototypeOf;
    s = Object.prototype.hasOwnProperty;
    a = (t) => {
      throw TypeError(t);
    };
    _ = (t, e, o4) => e in t ? i2(t, e, { enumerable: true, configurable: true, writable: true, value: o4 }) : t[e] = o4;
    d = (t, e) => () => (t && (e = t(t = 0)), e);
    D = (t, e) => () => (e || t((e = { exports: {} }).exports, e), e.exports);
    F = (t, e) => {
      for (var o4 in e) i2(t, o4, { get: e[o4], enumerable: true });
    };
    g = (t, e, o4, m4) => {
      if (e && typeof e == "object" || typeof e == "function") for (let r2 of f(e)) !s.call(t, r2) && r2 !== o4 && i2(t, r2, { get: () => e[r2], enumerable: !(m4 = c(e, r2)) || m4.enumerable });
      return t;
    };
    L = (t, e, o4) => (o4 = t != null ? p(l(t)) : {}, g(e || !t || !t.__esModule ? i2(o4, "default", { value: t, enumerable: true }) : o4, t));
    P = (t, e, o4) => _(t, typeof e != "symbol" ? e + "" : e, o4);
    n = (t, e, o4) => e.has(t) || a("Cannot " + o4);
    h = (t, e, o4) => (n(t, e, "read from private field"), o4 ? o4.call(t) : e.get(t));
    R = (t, e, o4) => e.has(t) ? a("Cannot add the same private member more than once") : e instanceof WeakSet ? e.add(t) : e.set(t, o4);
    x = (t, e, o4, m4) => (n(t, e, "write to private field"), m4 ? m4.call(t, o4) : e.set(t, o4), o4);
    T = (t, e, o4) => (n(t, e, "access private method"), o4);
    U = (t, e, o4, m4) => ({ set _(r2) {
      x(t, e, r2, o4);
    }, get _() {
      return h(t, e, m4);
    } });
    u = d(() => {
      "use strict";
    });
  }
});

// (disabled):fs/promises
var require_promises = __commonJS({
  "(disabled):fs/promises"() {
  }
});

// (disabled):node_modules/util/util.js
var require_util = __commonJS({
  "(disabled):node_modules/util/util.js"() {
  }
});

// (disabled):zlib
var require_zlib = __commonJS({
  "(disabled):zlib"() {
  }
});

// node_modules/@electric-sql/pglite/dist/chunk-WGR4JCLS.js
async function H2(r2, e, t = "pgdata", s4 = "auto") {
  let a2 = Br(r2, e), [n3, o4] = await qr(a2, s4), i3 = t + (o4 ? ".tar.gz" : ".tar"), u3 = o4 ? "application/x-gzip" : "application/x-tar";
  return typeof File < "u" ? new File([n3], i3, { type: u3 }) : new Blob([n3], { type: u3 });
}
async function ce2(r2, e, t) {
  let s4 = new Uint8Array(await e.arrayBuffer()), a2 = typeof File < "u" && e instanceof File ? e.name : void 0;
  (Hr.includes(e.type) || a2?.endsWith(".tgz") || a2?.endsWith(".tar.gz")) && (s4 = await ar(s4));
  let o4;
  try {
    o4 = (0, g5.untar)(s4);
  } catch (i3) {
    if (i3 instanceof Error && i3.message.includes("File is corrupted")) s4 = await ar(s4), o4 = (0, g5.untar)(s4);
    else throw i3;
  }
  for (let i3 of o4) {
    let u3 = t + i3.name, c2 = u3.split("/").slice(0, -1);
    for (let m4 = 1; m4 <= c2.length; m4++) {
      let y3 = c2.slice(0, m4).join("/");
      r2.analyzePath(y3).exists || r2.mkdir(y3);
    }
    i3.type === g5.REGTYPE ? (r2.writeFile(u3, i3.data), r2.utime(u3, sr(i3.modifyTime), sr(i3.modifyTime))) : i3.type === g5.DIRTYPE && r2.mkdir(u3);
  }
}
function jr(r2, e) {
  let t = [], s4 = (a2) => {
    r2.readdir(a2).forEach((o4) => {
      if (o4 === "." || o4 === "..") return;
      let i3 = a2 + "/" + o4, u3 = r2.stat(i3), c2 = r2.isFile(u3.mode) ? r2.readFile(i3, { encoding: "binary" }) : new Uint8Array(0);
      t.push({ name: i3.substring(e.length), mode: u3.mode, size: u3.size, type: r2.isFile(u3.mode) ? g5.REGTYPE : g5.DIRTYPE, modifyTime: u3.mtime, data: c2 }), r2.isDir(u3.mode) && s4(i3);
    });
  };
  return s4(e), t;
}
function Br(r2, e) {
  let t = jr(r2, e);
  return (0, g5.tar)(t);
}
async function qr(r2, e = "auto") {
  if (e === "none") return [r2, false];
  if (typeof CompressionStream < "u") return [await Yr(r2), true];
  if (typeof process < "u" && process.versions && process.versions.node) return [await Wr(r2), true];
  if (e === "auto") return [r2, false];
  throw new Error("Compression not supported in this environment");
}
async function Yr(r2) {
  let e = new CompressionStream("gzip"), t = e.writable.getWriter(), s4 = e.readable.getReader();
  t.write(r2), t.close();
  let a2 = [];
  for (; ; ) {
    let { value: i3, done: u3 } = await s4.read();
    if (u3) break;
    i3 && a2.push(i3);
  }
  let n3 = new Uint8Array(a2.reduce((i3, u3) => i3 + u3.length, 0)), o4 = 0;
  return a2.forEach((i3) => {
    n3.set(i3, o4), o4 += i3.length;
  }), n3;
}
async function Wr(r2) {
  let { promisify: e } = await Promise.resolve().then(() => __toESM(require_util(), 1)), { gzip: t } = await Promise.resolve().then(() => __toESM(require_zlib(), 1));
  return await e(t)(r2);
}
async function ar(r2) {
  if (typeof CompressionStream < "u") return await Xr(r2);
  if (typeof process < "u" && process.versions && process.versions.node) return await Kr(r2);
  throw new Error("Unsupported environment for decompression");
}
async function Xr(r2) {
  let e = new DecompressionStream("gzip"), t = e.writable.getWriter(), s4 = e.readable.getReader();
  t.write(r2), t.close();
  let a2 = [];
  for (; ; ) {
    let { value: i3, done: u3 } = await s4.read();
    if (u3) break;
    i3 && a2.push(i3);
  }
  let n3 = new Uint8Array(a2.reduce((i3, u3) => i3 + u3.length, 0)), o4 = 0;
  return a2.forEach((i3) => {
    n3.set(i3, o4), o4 += i3.length;
  }), n3;
}
async function Kr(r2) {
  let { promisify: e } = await Promise.resolve().then(() => __toESM(require_util(), 1)), { gunzip: t } = await Promise.resolve().then(() => __toESM(require_zlib(), 1));
  return await e(t)(r2);
}
function sr(r2) {
  return r2 ? typeof r2 == "number" ? r2 : Math.floor(r2.getTime() / 1e3) : Math.floor(Date.now() / 1e3);
}
var w2, x3, L3, er, nr, or, g5, Hr, Vr, C2, ur, cr, pr, Zr;
var init_chunk_WGR4JCLS = __esm({
  "node_modules/@electric-sql/pglite/dist/chunk-WGR4JCLS.js"() {
    init_chunk_BTBUZ646();
    w2 = D(($r, l4) => {
      "use strict";
      u();
      var j4 = 9007199254740991, B = /* @__PURE__ */ function(r2) {
        return r2;
      }();
      function mr(r2) {
        return r2 === B;
      }
      function q2(r2) {
        return typeof r2 == "string" || Object.prototype.toString.call(r2) == "[object String]";
      }
      function lr(r2) {
        return Object.prototype.toString.call(r2) == "[object Date]";
      }
      function N2(r2) {
        return r2 !== null && typeof r2 == "object";
      }
      function U3(r2) {
        return typeof r2 == "function";
      }
      function fr(r2) {
        return typeof r2 == "number" && r2 > -1 && r2 % 1 == 0 && r2 <= j4;
      }
      function yr(r2) {
        return Object.prototype.toString.call(r2) == "[object Array]";
      }
      function Y3(r2) {
        return N2(r2) && !U3(r2) && fr(r2.length);
      }
      function D4(r2) {
        return Object.prototype.toString.call(r2) == "[object ArrayBuffer]";
      }
      function gr(r2, e) {
        return Array.prototype.map.call(r2, e);
      }
      function hr(r2, e) {
        var t = B;
        return U3(e) && Array.prototype.every.call(r2, function(s4, a2, n3) {
          var o4 = e(s4, a2, n3);
          return o4 && (t = s4), !o4;
        }), t;
      }
      function Sr(r2) {
        return Object.assign.apply(null, arguments);
      }
      function W4(r2) {
        var e, t, s4;
        if (q2(r2)) {
          for (t = r2.length, s4 = new Uint8Array(t), e = 0; e < t; e++) s4[e] = r2.charCodeAt(e) & 255;
          return s4;
        }
        return D4(r2) ? new Uint8Array(r2) : N2(r2) && D4(r2.buffer) ? new Uint8Array(r2.buffer) : Y3(r2) ? new Uint8Array(r2) : N2(r2) && U3(r2.toString) ? W4(r2.toString()) : new Uint8Array();
      }
      l4.exports.MAX_SAFE_INTEGER = j4;
      l4.exports.isUndefined = mr;
      l4.exports.isString = q2;
      l4.exports.isObject = N2;
      l4.exports.isDateTime = lr;
      l4.exports.isFunction = U3;
      l4.exports.isArray = yr;
      l4.exports.isArrayLike = Y3;
      l4.exports.isArrayBuffer = D4;
      l4.exports.map = gr;
      l4.exports.find = hr;
      l4.exports.extend = Sr;
      l4.exports.toUint8Array = W4;
    });
    x3 = D((Qr, X2) => {
      "use strict";
      u();
      var M3 = "\0";
      X2.exports = { NULL_CHAR: M3, TMAGIC: "ustar" + M3 + "00", OLDGNU_MAGIC: "ustar  " + M3, REGTYPE: 0, LNKTYPE: 1, SYMTYPE: 2, CHRTYPE: 3, BLKTYPE: 4, DIRTYPE: 5, FIFOTYPE: 6, CONTTYPE: 7, TSUID: parseInt("4000", 8), TSGID: parseInt("2000", 8), TSVTX: parseInt("1000", 8), TUREAD: parseInt("0400", 8), TUWRITE: parseInt("0200", 8), TUEXEC: parseInt("0100", 8), TGREAD: parseInt("0040", 8), TGWRITE: parseInt("0020", 8), TGEXEC: parseInt("0010", 8), TOREAD: parseInt("0004", 8), TOWRITE: parseInt("0002", 8), TOEXEC: parseInt("0001", 8), TPERMALL: parseInt("0777", 8), TPERMMASK: parseInt("0777", 8) };
    });
    L3 = D((ee3, f3) => {
      "use strict";
      u();
      var K3 = w2(), p3 = x3(), Fr = 512, I2 = p3.TPERMALL, V2 = 0, Z3 = 0, _3 = [["name", 100, 0, function(r2, e) {
        return v3(r2[e[0]], e[1]);
      }, function(r2, e, t) {
        return A2(r2.slice(e, e + t[1]));
      }], ["mode", 8, 100, function(r2, e) {
        var t = r2[e[0]] || I2;
        return t = t & p3.TPERMMASK, P4(t, e[1], I2);
      }, function(r2, e, t) {
        var s4 = S3(r2.slice(e, e + t[1]));
        return s4 &= p3.TPERMMASK, s4;
      }], ["uid", 8, 108, function(r2, e) {
        return P4(r2[e[0]], e[1], V2);
      }, function(r2, e, t) {
        return S3(r2.slice(e, e + t[1]));
      }], ["gid", 8, 116, function(r2, e) {
        return P4(r2[e[0]], e[1], Z3);
      }, function(r2, e, t) {
        return S3(r2.slice(e, e + t[1]));
      }], ["size", 12, 124, function(r2, e) {
        return P4(r2.data.length, e[1]);
      }, function(r2, e, t) {
        return S3(r2.slice(e, e + t[1]));
      }], ["modifyTime", 12, 136, function(r2, e) {
        return k4(r2[e[0]], e[1]);
      }, function(r2, e, t) {
        return z3(r2.slice(e, e + t[1]));
      }], ["checksum", 8, 148, function(r2, e) {
        return "        ";
      }, function(r2, e, t) {
        return S3(r2.slice(e, e + t[1]));
      }], ["type", 1, 156, function(r2, e) {
        return "" + (parseInt(r2[e[0]], 10) || 0) % 8;
      }, function(r2, e, t) {
        return (parseInt(String.fromCharCode(r2[e]), 10) || 0) % 8;
      }], ["linkName", 100, 157, function(r2, e) {
        return "";
      }, function(r2, e, t) {
        return A2(r2.slice(e, e + t[1]));
      }], ["ustar", 8, 257, function(r2, e) {
        return p3.TMAGIC;
      }, function(r2, e, t) {
        return br(A2(r2.slice(e, e + t[1]), true));
      }, function(r2, e) {
        return r2[e[0]] == p3.TMAGIC || r2[e[0]] == p3.OLDGNU_MAGIC;
      }], ["owner", 32, 265, function(r2, e) {
        return v3(r2[e[0]], e[1]);
      }, function(r2, e, t) {
        return A2(r2.slice(e, e + t[1]));
      }], ["group", 32, 297, function(r2, e) {
        return v3(r2[e[0]], e[1]);
      }, function(r2, e, t) {
        return A2(r2.slice(e, e + t[1]));
      }], ["majorNumber", 8, 329, function(r2, e) {
        return "";
      }, function(r2, e, t) {
        return S3(r2.slice(e, e + t[1]));
      }], ["minorNumber", 8, 337, function(r2, e) {
        return "";
      }, function(r2, e, t) {
        return S3(r2.slice(e, e + t[1]));
      }], ["prefix", 131, 345, function(r2, e) {
        return v3(r2[e[0]], e[1]);
      }, function(r2, e, t) {
        return A2(r2.slice(e, e + t[1]));
      }], ["accessTime", 12, 476, function(r2, e) {
        return k4(r2[e[0]], e[1]);
      }, function(r2, e, t) {
        return z3(r2.slice(e, e + t[1]));
      }], ["createTime", 12, 488, function(r2, e) {
        return k4(r2[e[0]], e[1]);
      }, function(r2, e, t) {
        return z3(r2.slice(e, e + t[1]));
      }]], $4 = function(r2) {
        var e = r2[r2.length - 1];
        return e[2] + e[1];
      }(_3);
      function br(r2) {
        if (r2.length == 8) {
          var e = r2.split("");
          if (e[5] == p3.NULL_CHAR) return (e[6] == " " || e[6] == p3.NULL_CHAR) && (e[6] = "0"), (e[7] == " " || e[7] == p3.NULL_CHAR) && (e[7] = "0"), e = e.join(""), e == p3.TMAGIC ? e : r2;
          if (e[7] == p3.NULL_CHAR) return e[5] == p3.NULL_CHAR && (e[5] = " "), e[6] == p3.NULL_CHAR && (e[6] = " "), e == p3.OLDGNU_MAGIC ? e : r2;
        }
        return r2;
      }
      function v3(r2, e) {
        return e -= 1, K3.isUndefined(r2) && (r2 = ""), r2 = ("" + r2).substr(0, e), r2 + p3.NULL_CHAR;
      }
      function P4(r2, e, t) {
        for (t = parseInt(t) || 0, e -= 1, r2 = (parseInt(r2) || t).toString(8).substr(-e, e); r2.length < e; ) r2 = "0" + r2;
        return r2 + p3.NULL_CHAR;
      }
      function k4(r2, e) {
        if (K3.isDateTime(r2)) r2 = Math.floor(1 * r2 / 1e3);
        else if (r2 = parseInt(r2, 10), isFinite(r2)) {
          if (r2 <= 0) return "";
        } else r2 = Math.floor(1 * /* @__PURE__ */ new Date() / 1e3);
        return P4(r2, e, 0);
      }
      function A2(r2, e) {
        var t = String.fromCharCode.apply(null, r2);
        if (e) return t;
        var s4 = t.indexOf(p3.NULL_CHAR);
        return s4 >= 0 ? t.substr(0, s4) : t;
      }
      function S3(r2) {
        var e = String.fromCharCode.apply(null, r2);
        return parseInt(e.replace(/^0+$/g, ""), 8) || 0;
      }
      function z3(r2) {
        return r2.length == 0 || r2[0] == 0 ? null : new Date(1e3 * S3(r2));
      }
      function Tr2(r2, e, t) {
        var s4 = parseInt(e, 10) || 0, a2 = Math.min(s4 + $4, r2.length), n3 = 0, o4 = 0, i3 = 0;
        t && _3.every(function(y3) {
          return y3[0] == "checksum" ? (o4 = s4 + y3[2], i3 = o4 + y3[1], false) : true;
        });
        for (var u3 = 32, c2 = s4; c2 < a2; c2++) {
          var m4 = c2 >= o4 && c2 < i3 ? u3 : r2[c2];
          n3 = (n3 + m4) % 262144;
        }
        return n3;
      }
      f3.exports.recordSize = Fr;
      f3.exports.defaultFileMode = I2;
      f3.exports.defaultUid = V2;
      f3.exports.defaultGid = Z3;
      f3.exports.posixHeader = _3;
      f3.exports.effectiveHeaderSize = $4;
      f3.exports.calculateChecksum = Tr2;
      f3.exports.formatTarString = v3;
      f3.exports.formatTarNumber = P4;
      f3.exports.formatTarDateTime = k4;
      f3.exports.parseTarString = A2;
      f3.exports.parseTarNumber = S3;
      f3.exports.parseTarDateTime = z3;
    });
    er = D((ne2, rr) => {
      "use strict";
      u();
      var Ar = x3(), O4 = w2(), F4 = L3();
      function J3(r2) {
        return F4.recordSize;
      }
      function Q2(r2) {
        return Math.ceil(r2.data.length / F4.recordSize) * F4.recordSize;
      }
      function Er2(r2) {
        var e = 0;
        return r2.forEach(function(t) {
          e += J3(t) + Q2(t);
        }), e += F4.recordSize * 2, new Uint8Array(e);
      }
      function Pr2(r2, e, t) {
        t = parseInt(t) || 0;
        var s4 = t;
        F4.posixHeader.forEach(function(u3) {
          for (var c2 = u3[3](e, u3), m4 = c2.length, y3 = 0; y3 < m4; y3 += 1) r2[s4 + y3] = c2.charCodeAt(y3) & 255;
          s4 += u3[1];
        });
        var a2 = O4.find(F4.posixHeader, function(u3) {
          return u3[0] == "checksum";
        });
        if (a2) {
          var n3 = F4.calculateChecksum(r2, t, true), o4 = F4.formatTarNumber(n3, a2[1] - 2) + Ar.NULL_CHAR + " ";
          s4 = t + a2[2];
          for (var i3 = 0; i3 < o4.length; i3 += 1) r2[s4] = o4.charCodeAt(i3) & 255, s4++;
        }
        return t + J3(e);
      }
      function wr(r2, e, t) {
        return t = parseInt(t, 10) || 0, r2.set(e.data, t), t + Q2(e);
      }
      function xr(r2) {
        r2 = O4.map(r2, function(s4) {
          return O4.extend({}, s4, { data: O4.toUint8Array(s4.data) });
        });
        var e = Er2(r2), t = 0;
        return r2.forEach(function(s4) {
          t = Pr2(e, s4, t), t = wr(e, s4, t);
        }), e;
      }
      rr.exports.tar = xr;
    });
    nr = D((oe2, tr) => {
      "use strict";
      u();
      var vr = x3(), G4 = w2(), h3 = L3(), Nr2 = { extractData: true, checkHeader: true, checkChecksum: true, checkFileSize: true }, Ur = { size: true, checksum: true, ustar: true }, R4 = { unexpectedEndOfFile: "Unexpected end of file.", fileCorrupted: "File is corrupted.", checksumCheckFailed: "Checksum check failed." };
      function kr(r2) {
        return h3.recordSize;
      }
      function zr(r2) {
        return Math.ceil(r2 / h3.recordSize) * h3.recordSize;
      }
      function Or(r2, e) {
        for (var t = e, s4 = Math.min(r2.length, e + h3.recordSize * 2), a2 = t; a2 < s4; a2++) if (r2[a2] != 0) return false;
        return true;
      }
      function Cr2(r2, e, t) {
        if (r2.length - e < h3.recordSize) {
          if (t.checkFileSize) throw new Error(R4.unexpectedEndOfFile);
          return null;
        }
        e = parseInt(e) || 0;
        var s4 = {}, a2 = e;
        if (h3.posixHeader.forEach(function(i3) {
          s4[i3[0]] = i3[4](r2, a2, i3), a2 += i3[1];
        }), s4.type != 0 && (s4.size = 0), t.checkHeader && h3.posixHeader.forEach(function(i3) {
          if (G4.isFunction(i3[5]) && !i3[5](s4, i3)) {
            var u3 = new Error(R4.fileCorrupted);
            throw u3.data = { offset: e + i3[2], field: i3[0] }, u3;
          }
        }), t.checkChecksum) {
          var n3 = h3.calculateChecksum(r2, e, true);
          if (n3 != s4.checksum) {
            var o4 = new Error(R4.checksumCheckFailed);
            throw o4.data = { offset: e, header: s4, checksum: n3 }, o4;
          }
        }
        return s4;
      }
      function Dr(r2, e, t, s4) {
        return s4.extractData ? t.size <= 0 ? new Uint8Array() : r2.slice(e, e + t.size) : null;
      }
      function Mr(r2, e) {
        var t = {};
        return h3.posixHeader.forEach(function(s4) {
          var a2 = s4[0];
          Ur[a2] || (t[a2] = r2[a2]);
        }), t.isOldGNUFormat = r2.ustar == vr.OLDGNU_MAGIC, e && (t.data = e), t;
      }
      function Ir(r2, e) {
        e = G4.extend({}, Nr2, e);
        for (var t = [], s4 = 0, a2 = r2.length; a2 - s4 >= h3.recordSize; ) {
          r2 = G4.toUint8Array(r2);
          var n3 = Cr2(r2, s4, e);
          if (!n3) break;
          s4 += kr(n3);
          var o4 = Dr(r2, s4, n3, e);
          if (t.push(Mr(n3, o4)), s4 += zr(n3.size), Or(r2, s4)) break;
        }
        return t;
      }
      tr.exports.untar = Ir;
    });
    or = D((se3, ir) => {
      "use strict";
      u();
      var _r = w2(), Lr = x3(), Rr2 = er(), Gr = nr();
      _r.extend(ir.exports, Rr2, Gr, Lr);
    });
    u();
    u();
    g5 = L(or(), 1);
    Hr = ["application/x-gtar", "application/x-tar+gzip", "application/x-gzip", "application/gzip"];
    Vr = "/tmp/pglite";
    C2 = Vr + "/base";
    ur = class {
      constructor(e) {
        this.dataDir = e;
      }
      async init(e, t) {
        return this.pg = e, { emscriptenOpts: t };
      }
      async syncToFs(e) {
      }
      async initialSyncFs() {
      }
      async closeFs() {
      }
      async dumpTar(e, t) {
        return H2(this.pg.Module.FS, C2, e, t);
      }
    };
    cr = class {
      constructor(e, { debug: t = false } = {}) {
        this.dataDir = e, this.debug = t;
      }
      async syncToFs(e) {
      }
      async initialSyncFs() {
      }
      async closeFs() {
      }
      async dumpTar(e, t) {
        return H2(this.pg.Module.FS, C2, e, t);
      }
      async init(e, t) {
        return this.pg = e, { emscriptenOpts: { ...t, preRun: [...t.preRun || [], (a2) => {
          let n3 = Zr(a2, this);
          a2.FS.mkdir(C2), a2.FS.mount(n3, {}, C2);
        }] } };
      }
    };
    pr = { EBADF: 8, EBADFD: 127, EEXIST: 20, EINVAL: 28, EISDIR: 31, ENODEV: 43, ENOENT: 44, ENOTDIR: 54, ENOTEMPTY: 55 };
    Zr = (r2, e) => {
      let t = r2.FS, s4 = e.debug ? console.log : null, a2 = { tryFSOperation(n3) {
        try {
          return n3();
        } catch (o4) {
          throw o4.code ? o4.code === "UNKNOWN" ? new t.ErrnoError(pr.EINVAL) : new t.ErrnoError(o4.code) : o4;
        }
      }, mount(n3) {
        return a2.createNode(null, "/", 16895, 0);
      }, syncfs(n3, o4, i3) {
      }, createNode(n3, o4, i3, u3) {
        if (!t.isDir(i3) && !t.isFile(i3)) throw new t.ErrnoError(28);
        let c2 = t.createNode(n3, o4, i3);
        return c2.node_ops = a2.node_ops, c2.stream_ops = a2.stream_ops, c2;
      }, getMode: function(n3) {
        return s4?.("getMode", n3), a2.tryFSOperation(() => e.lstat(n3).mode);
      }, realPath: function(n3) {
        let o4 = [];
        for (; n3.parent !== n3; ) o4.push(n3.name), n3 = n3.parent;
        return o4.push(n3.mount.opts.root), o4.reverse(), o4.join("/");
      }, node_ops: { getattr(n3) {
        s4?.("getattr", a2.realPath(n3));
        let o4 = a2.realPath(n3);
        return a2.tryFSOperation(() => {
          let i3 = e.lstat(o4);
          return { ...i3, dev: 0, ino: n3.id, nlink: 1, rdev: n3.rdev, atime: new Date(i3.atime), mtime: new Date(i3.mtime), ctime: new Date(i3.ctime) };
        });
      }, setattr(n3, o4) {
        s4?.("setattr", a2.realPath(n3), o4);
        let i3 = a2.realPath(n3);
        a2.tryFSOperation(() => {
          o4.mode !== void 0 && e.chmod(i3, o4.mode), o4.size !== void 0 && e.truncate(i3, o4.size), o4.timestamp !== void 0 && e.utimes(i3, o4.timestamp, o4.timestamp), o4.size !== void 0 && e.truncate(i3, o4.size);
        });
      }, lookup(n3, o4) {
        s4?.("lookup", a2.realPath(n3), o4);
        let i3 = [a2.realPath(n3), o4].join("/"), u3 = a2.getMode(i3);
        return a2.createNode(n3, o4, u3);
      }, mknod(n3, o4, i3, u3) {
        s4?.("mknod", a2.realPath(n3), o4, i3, u3);
        let c2 = a2.createNode(n3, o4, i3, u3), m4 = a2.realPath(c2);
        return a2.tryFSOperation(() => (t.isDir(c2.mode) ? e.mkdir(m4, { mode: i3 }) : e.writeFile(m4, "", { mode: i3 }), c2));
      }, rename(n3, o4, i3) {
        s4?.("rename", a2.realPath(n3), a2.realPath(o4), i3);
        let u3 = a2.realPath(n3), c2 = [a2.realPath(o4), i3].join("/");
        a2.tryFSOperation(() => {
          e.rename(u3, c2);
        }), n3.name = i3;
      }, unlink(n3, o4) {
        s4?.("unlink", a2.realPath(n3), o4);
        let i3 = [a2.realPath(n3), o4].join("/");
        try {
          e.unlink(i3);
        } catch {
        }
      }, rmdir(n3, o4) {
        s4?.("rmdir", a2.realPath(n3), o4);
        let i3 = [a2.realPath(n3), o4].join("/");
        return a2.tryFSOperation(() => {
          e.rmdir(i3);
        });
      }, readdir(n3) {
        s4?.("readdir", a2.realPath(n3));
        let o4 = a2.realPath(n3);
        return a2.tryFSOperation(() => e.readdir(o4));
      }, symlink(n3, o4, i3) {
        throw s4?.("symlink", a2.realPath(n3), o4, i3), new t.ErrnoError(63);
      }, readlink(n3) {
        throw s4?.("readlink", a2.realPath(n3)), new t.ErrnoError(63);
      } }, stream_ops: { open(n3) {
        s4?.("open stream", a2.realPath(n3.node));
        let o4 = a2.realPath(n3.node);
        return a2.tryFSOperation(() => {
          t.isFile(n3.node.mode) && (n3.shared.refcount = 1, n3.nfd = e.open(o4));
        });
      }, close(n3) {
        return s4?.("close stream", a2.realPath(n3.node)), a2.tryFSOperation(() => {
          t.isFile(n3.node.mode) && n3.nfd && --n3.shared.refcount === 0 && e.close(n3.nfd);
        });
      }, dup(n3) {
        s4?.("dup stream", a2.realPath(n3.node)), n3.shared.refcount++;
      }, read(n3, o4, i3, u3, c2) {
        return s4?.("read stream", a2.realPath(n3.node), i3, u3, c2), u3 === 0 ? 0 : a2.tryFSOperation(() => e.read(n3.nfd, o4, i3, u3, c2));
      }, write(n3, o4, i3, u3, c2) {
        return s4?.("write stream", a2.realPath(n3.node), i3, u3, c2), a2.tryFSOperation(() => e.write(n3.nfd, o4.buffer, i3, u3, c2));
      }, llseek(n3, o4, i3) {
        s4?.("llseek stream", a2.realPath(n3.node), o4, i3);
        let u3 = o4;
        if (i3 === 1 ? u3 += n3.position : i3 === 2 && t.isFile(n3.node.mode) && a2.tryFSOperation(() => {
          let c2 = e.fstat(n3.nfd);
          u3 += c2.size;
        }), u3 < 0) throw new t.ErrnoError(28);
        return u3;
      }, mmap(n3, o4, i3, u3, c2) {
        if (s4?.("mmap stream", a2.realPath(n3.node), o4, i3, u3, c2), !t.isFile(n3.node.mode)) throw new t.ErrnoError(pr.ENODEV);
        let m4 = r2.mmapAlloc(o4);
        return a2.stream_ops.read(n3, r2.HEAP8, m4, o4, i3), { ptr: m4, allocated: true };
      }, msync(n3, o4, i3, u3, c2) {
        return s4?.("msync stream", a2.realPath(n3.node), i3, u3, c2), a2.stream_ops.write(n3, o4, 0, u3, i3), 0;
      } } };
      return a2;
    };
  }
});

// (disabled):fs
var require_fs = __commonJS({
  "(disabled):fs"() {
  }
});

// (disabled):stream
var require_stream = __commonJS({
  "(disabled):stream"() {
  }
});

// (disabled):stream/promises
var require_promises2 = __commonJS({
  "(disabled):stream/promises"() {
  }
});

// (disabled):path
var require_path = __commonJS({
  "(disabled):path"() {
  }
});

// node_modules/@electric-sql/pglite/dist/fs/nodefs.js
var nodefs_exports = {};
__export(nodefs_exports, {
  NodeFS: () => m2
});
var s3, o3, m2;
var init_nodefs = __esm({
  "node_modules/@electric-sql/pglite/dist/fs/nodefs.js"() {
    init_chunk_WGR4JCLS();
    init_chunk_BTBUZ646();
    s3 = __toESM(require_fs(), 1);
    o3 = __toESM(require_path(), 1);
    u();
    m2 = class extends ur {
      constructor(t) {
        super(t), this.rootDir = (void 0)(t), (void 0)((void 0)(this.rootDir)) || (void 0)(this.rootDir);
      }
      async init(t, e) {
        return this.pg = t, { emscriptenOpts: { ...e, preRun: [...e.preRun || [], (r2) => {
          let c2 = r2.FS.filesystems.NODEFS;
          r2.FS.mkdir(C2), r2.FS.mount(c2, { root: this.rootDir }, C2);
        }] } };
      }
      async closeFs() {
        this.pg.Module.FS.quit();
      }
    };
  }
});

// node_modules/@electric-sql/pglite/dist/fs/opfs-ahp.js
var opfs_ahp_exports = {};
__export(opfs_ahp_exports, {
  OpfsAhpFS: () => L4
});
var $2, G2, T2, H3, v2, F3, M2, y2, b3, m3, x4, P3, D3, S2, n2, C3, O2, k2, w3, f2, I, W2, j2, L4, p2;
var init_opfs_ahp = __esm({
  "node_modules/@electric-sql/pglite/dist/fs/opfs-ahp.js"() {
    init_chunk_WGR4JCLS();
    init_chunk_BTBUZ646();
    u();
    $2 = "state.txt";
    G2 = "data";
    T2 = { DIR: 16384, FILE: 32768 };
    L4 = class extends cr {
      constructor(e, { initialPoolSize: t = 1e3, maintainedPoolSize: o4 = 100, debug: i3 = false } = {}) {
        super(e, { debug: i3 });
        R(this, n2);
        R(this, H3);
        R(this, v2);
        R(this, F3);
        R(this, M2);
        R(this, y2);
        R(this, b3, /* @__PURE__ */ new Map());
        R(this, m3, /* @__PURE__ */ new Map());
        R(this, x4, 0);
        R(this, P3, /* @__PURE__ */ new Map());
        R(this, D3, /* @__PURE__ */ new Map());
        this.lastCheckpoint = 0;
        this.checkpointInterval = 1e3 * 60;
        this.poolCounter = 0;
        R(this, S2, /* @__PURE__ */ new Set());
        this.initialPoolSize = t, this.maintainedPoolSize = o4;
      }
      async init(e, t) {
        return await T(this, n2, C3).call(this), super.init(e, t);
      }
      async syncToFs(e = false) {
        await this.maybeCheckpointState(), await this.maintainPool(), e || this.flush();
      }
      async closeFs() {
        for (let e of h(this, m3).values()) e.close();
        h(this, y2).flush(), h(this, y2).close(), this.pg.Module.FS.quit();
      }
      async maintainPool(e) {
        e = e || this.maintainedPoolSize;
        let t = e - this.state.pool.length, o4 = [];
        for (let i3 = 0; i3 < t; i3++) o4.push(new Promise(async (c2) => {
          ++this.poolCounter;
          let a2 = `${(Date.now() - 1704063600).toString(16).padStart(8, "0")}-${this.poolCounter.toString(16).padStart(8, "0")}`, h3 = await h(this, F3).getFileHandle(a2, { create: true }), d2 = await h3.createSyncAccessHandle();
          h(this, b3).set(a2, h3), h(this, m3).set(a2, d2), T(this, n2, k2).call(this, { opp: "createPoolFile", args: [a2] }), this.state.pool.push(a2), c2();
        }));
        for (let i3 = 0; i3 > t; i3--) o4.push(new Promise(async (c2) => {
          let a2 = this.state.pool.pop();
          T(this, n2, k2).call(this, { opp: "deletePoolFile", args: [a2] });
          let h3 = h(this, b3).get(a2);
          h(this, m3).get(a2)?.close(), await h(this, F3).removeEntry(h3.name), h(this, b3).delete(a2), h(this, m3).delete(a2), c2();
        }));
        await Promise.all(o4);
      }
      _createPoolFileState(e) {
        this.state.pool.push(e);
      }
      _deletePoolFileState(e) {
        let t = this.state.pool.indexOf(e);
        t > -1 && this.state.pool.splice(t, 1);
      }
      async maybeCheckpointState() {
        Date.now() - this.lastCheckpoint > this.checkpointInterval && await this.checkpointState();
      }
      async checkpointState() {
        let e = new TextEncoder().encode(JSON.stringify(this.state));
        h(this, y2).truncate(0), h(this, y2).write(e, { at: 0 }), h(this, y2).flush(), this.lastCheckpoint = Date.now();
      }
      flush() {
        for (let e of h(this, S2)) try {
          e.flush();
        } catch {
        }
        h(this, S2).clear();
      }
      chmod(e, t) {
        T(this, n2, O2).call(this, { opp: "chmod", args: [e, t] }, () => {
          this._chmodState(e, t);
        });
      }
      _chmodState(e, t) {
        let o4 = T(this, n2, f2).call(this, e);
        o4.mode = t;
      }
      close(e) {
        let t = T(this, n2, I).call(this, e);
        h(this, P3).delete(e), h(this, D3).delete(t);
      }
      fstat(e) {
        let t = T(this, n2, I).call(this, e);
        return this.lstat(t);
      }
      lstat(e) {
        let t = T(this, n2, f2).call(this, e), o4 = t.type === "file" ? h(this, m3).get(t.backingFilename).getSize() : 0, i3 = 4096;
        return { dev: 0, ino: 0, mode: t.mode, nlink: 1, uid: 0, gid: 0, rdev: 0, size: o4, blksize: i3, blocks: Math.ceil(o4 / i3), atime: t.lastModified, mtime: t.lastModified, ctime: t.lastModified };
      }
      mkdir(e, t) {
        T(this, n2, O2).call(this, { opp: "mkdir", args: [e, t] }, () => {
          this._mkdirState(e, t);
        });
      }
      _mkdirState(e, t) {
        let o4 = T(this, n2, w3).call(this, e), i3 = o4.pop(), c2 = [], a2 = this.state.root;
        for (let d2 of o4) {
          if (c2.push(e), !Object.prototype.hasOwnProperty.call(a2.children, d2)) if (t?.recursive) this.mkdir(c2.join("/"));
          else throw new p2("ENOENT", "No such file or directory");
          if (a2.children[d2].type !== "directory") throw new p2("ENOTDIR", "Not a directory");
          a2 = a2.children[d2];
        }
        if (Object.prototype.hasOwnProperty.call(a2.children, i3)) throw new p2("EEXIST", "File exists");
        let h3 = { type: "directory", lastModified: Date.now(), mode: t?.mode || T2.DIR, children: {} };
        a2.children[i3] = h3;
      }
      open(e, t, o4) {
        if (T(this, n2, f2).call(this, e).type !== "file") throw new p2("EISDIR", "Is a directory");
        let c2 = T(this, n2, W2).call(this);
        return h(this, P3).set(c2, e), h(this, D3).set(e, c2), c2;
      }
      readdir(e) {
        let t = T(this, n2, f2).call(this, e);
        if (t.type !== "directory") throw new p2("ENOTDIR", "Not a directory");
        return Object.keys(t.children);
      }
      read(e, t, o4, i3, c2) {
        let a2 = T(this, n2, I).call(this, e), h3 = T(this, n2, f2).call(this, a2);
        if (h3.type !== "file") throw new p2("EISDIR", "Is a directory");
        return h(this, m3).get(h3.backingFilename).read(new Uint8Array(t.buffer, o4, i3), { at: c2 });
      }
      rename(e, t) {
        T(this, n2, O2).call(this, { opp: "rename", args: [e, t] }, () => {
          this._renameState(e, t, true);
        });
      }
      _renameState(e, t, o4 = false) {
        let i3 = T(this, n2, w3).call(this, e), c2 = i3.pop(), a2 = T(this, n2, f2).call(this, i3.join("/"));
        if (!Object.prototype.hasOwnProperty.call(a2.children, c2)) throw new p2("ENOENT", "No such file or directory");
        let h3 = T(this, n2, w3).call(this, t), d2 = h3.pop(), l4 = T(this, n2, f2).call(this, h3.join("/"));
        if (o4 && Object.prototype.hasOwnProperty.call(l4.children, d2)) {
          let u3 = l4.children[d2];
          h(this, m3).get(u3.backingFilename).truncate(0), this.state.pool.push(u3.backingFilename);
        }
        l4.children[d2] = a2.children[c2], delete a2.children[c2];
      }
      rmdir(e) {
        T(this, n2, O2).call(this, { opp: "rmdir", args: [e] }, () => {
          this._rmdirState(e);
        });
      }
      _rmdirState(e) {
        let t = T(this, n2, w3).call(this, e), o4 = t.pop(), i3 = T(this, n2, f2).call(this, t.join("/"));
        if (!Object.prototype.hasOwnProperty.call(i3.children, o4)) throw new p2("ENOENT", "No such file or directory");
        let c2 = i3.children[o4];
        if (c2.type !== "directory") throw new p2("ENOTDIR", "Not a directory");
        if (Object.keys(c2.children).length > 0) throw new p2("ENOTEMPTY", "Directory not empty");
        delete i3.children[o4];
      }
      truncate(e, t = 0) {
        let o4 = T(this, n2, f2).call(this, e);
        if (o4.type !== "file") throw new p2("EISDIR", "Is a directory");
        let i3 = h(this, m3).get(o4.backingFilename);
        if (!i3) throw new p2("ENOENT", "No such file or directory");
        i3.truncate(t), h(this, S2).add(i3);
      }
      unlink(e) {
        T(this, n2, O2).call(this, { opp: "unlink", args: [e] }, () => {
          this._unlinkState(e, true);
        });
      }
      _unlinkState(e, t = false) {
        let o4 = T(this, n2, w3).call(this, e), i3 = o4.pop(), c2 = T(this, n2, f2).call(this, o4.join("/"));
        if (!Object.prototype.hasOwnProperty.call(c2.children, i3)) throw new p2("ENOENT", "No such file or directory");
        let a2 = c2.children[i3];
        if (a2.type !== "file") throw new p2("EISDIR", "Is a directory");
        if (delete c2.children[i3], t) {
          let h3 = h(this, m3).get(a2.backingFilename);
          h3?.truncate(0), h(this, S2).add(h3), h(this, D3).has(e) && (h(this, P3).delete(h(this, D3).get(e)), h(this, D3).delete(e));
        }
        this.state.pool.push(a2.backingFilename);
      }
      utimes(e, t, o4) {
        T(this, n2, O2).call(this, { opp: "utimes", args: [e, t, o4] }, () => {
          this._utimesState(e, t, o4);
        });
      }
      _utimesState(e, t, o4) {
        let i3 = T(this, n2, f2).call(this, e);
        i3.lastModified = o4;
      }
      writeFile(e, t, o4) {
        let i3 = T(this, n2, w3).call(this, e), c2 = i3.pop(), a2 = T(this, n2, f2).call(this, i3.join("/"));
        if (Object.prototype.hasOwnProperty.call(a2.children, c2)) {
          let l4 = a2.children[c2];
          l4.lastModified = Date.now(), T(this, n2, k2).call(this, { opp: "setLastModified", args: [e, l4.lastModified] });
        } else {
          if (this.state.pool.length === 0) throw new Error("No more file handles available in the pool");
          let l4 = { type: "file", lastModified: Date.now(), mode: o4?.mode || T2.FILE, backingFilename: this.state.pool.pop() };
          a2.children[c2] = l4, T(this, n2, k2).call(this, { opp: "createFileNode", args: [e, l4] });
        }
        let h3 = a2.children[c2], d2 = h(this, m3).get(h3.backingFilename);
        t.length > 0 && (d2.write(typeof t == "string" ? new TextEncoder().encode(t) : new Uint8Array(t), { at: 0 }), e.startsWith("/pg_wal") && h(this, S2).add(d2));
      }
      _createFileNodeState(e, t) {
        let o4 = T(this, n2, w3).call(this, e), i3 = o4.pop(), c2 = T(this, n2, f2).call(this, o4.join("/"));
        c2.children[i3] = t;
        let a2 = this.state.pool.indexOf(t.backingFilename);
        return a2 > -1 && this.state.pool.splice(a2, 1), t;
      }
      _setLastModifiedState(e, t) {
        let o4 = T(this, n2, f2).call(this, e);
        o4.lastModified = t;
      }
      write(e, t, o4, i3, c2) {
        let a2 = T(this, n2, I).call(this, e), h3 = T(this, n2, f2).call(this, a2);
        if (h3.type !== "file") throw new p2("EISDIR", "Is a directory");
        let d2 = h(this, m3).get(h3.backingFilename);
        if (!d2) throw new p2("EBADF", "Bad file descriptor");
        let l4 = d2.write(new Uint8Array(t, o4, i3), { at: c2 });
        return a2.startsWith("/pg_wal") && h(this, S2).add(d2), l4;
      }
    };
    H3 = /* @__PURE__ */ new WeakMap(), v2 = /* @__PURE__ */ new WeakMap(), F3 = /* @__PURE__ */ new WeakMap(), M2 = /* @__PURE__ */ new WeakMap(), y2 = /* @__PURE__ */ new WeakMap(), b3 = /* @__PURE__ */ new WeakMap(), m3 = /* @__PURE__ */ new WeakMap(), x4 = /* @__PURE__ */ new WeakMap(), P3 = /* @__PURE__ */ new WeakMap(), D3 = /* @__PURE__ */ new WeakMap(), S2 = /* @__PURE__ */ new WeakMap(), n2 = /* @__PURE__ */ new WeakSet(), C3 = async function() {
      x(this, H3, await navigator.storage.getDirectory()), x(this, v2, await T(this, n2, j2).call(this, this.dataDir, { create: true })), x(this, F3, await T(this, n2, j2).call(this, G2, { from: h(this, v2), create: true })), x(this, M2, await h(this, v2).getFileHandle($2, { create: true })), x(this, y2, await h(this, M2).createSyncAccessHandle());
      let e = new ArrayBuffer(h(this, y2).getSize());
      h(this, y2).read(e, { at: 0 });
      let t, o4 = new TextDecoder().decode(e).split(`
`), i3 = false;
      try {
        t = JSON.parse(o4[0]);
      } catch {
        t = { root: { type: "directory", lastModified: Date.now(), mode: T2.DIR, children: {} }, pool: [] }, h(this, y2).truncate(0), h(this, y2).write(new TextEncoder().encode(JSON.stringify(t)), { at: 0 }), i3 = true;
      }
      this.state = t;
      let c2 = o4.slice(1).filter(Boolean).map((l4) => JSON.parse(l4));
      for (let l4 of c2) {
        let u3 = `_${l4.opp}State`;
        if (typeof this[u3] == "function") try {
          this[u3].bind(this)(...l4.args);
        } catch (N2) {
          console.warn("Error applying OPFS AHP WAL entry", l4, N2);
        }
      }
      let a2 = [], h3 = async (l4) => {
        if (l4.type === "file") try {
          let u3 = await h(this, F3).getFileHandle(l4.backingFilename), N2 = await u3.createSyncAccessHandle();
          h(this, b3).set(l4.backingFilename, u3), h(this, m3).set(l4.backingFilename, N2);
        } catch (u3) {
          console.error("Error opening file handle for node", l4, u3);
        }
        else for (let u3 of Object.values(l4.children)) a2.push(h3(u3));
      };
      await h3(this.state.root);
      let d2 = [];
      for (let l4 of this.state.pool) d2.push(new Promise(async (u3) => {
        h(this, b3).has(l4) && console.warn("File handle already exists for pool file", l4);
        let N2 = await h(this, F3).getFileHandle(l4), U3 = await N2.createSyncAccessHandle();
        h(this, b3).set(l4, N2), h(this, m3).set(l4, U3), u3();
      }));
      await Promise.all([...a2, ...d2]), await this.maintainPool(i3 ? this.initialPoolSize : this.maintainedPoolSize);
    }, O2 = function(e, t) {
      let o4 = T(this, n2, k2).call(this, e);
      try {
        t();
      } catch (i3) {
        throw h(this, y2).truncate(o4), i3;
      }
    }, k2 = function(e) {
      let t = JSON.stringify(e), o4 = new TextEncoder().encode(`
${t}`), i3 = h(this, y2).getSize();
      return h(this, y2).write(o4, { at: i3 }), h(this, S2).add(h(this, y2)), i3;
    }, w3 = function(e) {
      return e.split("/").filter(Boolean);
    }, f2 = function(e, t) {
      let o4 = T(this, n2, w3).call(this, e), i3 = t || this.state.root;
      for (let c2 of o4) {
        if (i3.type !== "directory") throw new p2("ENOTDIR", "Not a directory");
        if (!Object.prototype.hasOwnProperty.call(i3.children, c2)) throw new p2("ENOENT", "No such file or directory");
        i3 = i3.children[c2];
      }
      return i3;
    }, I = function(e) {
      let t = h(this, P3).get(e);
      if (!t) throw new p2("EBADF", "Bad file descriptor");
      return t;
    }, W2 = function() {
      let e = ++U(this, x4)._;
      for (; h(this, P3).has(e); ) U(this, x4)._++;
      return e;
    }, j2 = async function(e, t) {
      let o4 = T(this, n2, w3).call(this, e), i3 = t?.from || h(this, H3);
      for (let c2 of o4) i3 = await i3.getDirectoryHandle(c2, { create: t?.create });
      return i3;
    };
    p2 = class extends Error {
      constructor(A2, e) {
        super(e), typeof A2 == "number" ? this.code = A2 : typeof A2 == "string" && (this.code = pr[A2]);
      }
    };
  }
});

// (disabled):module
var require_module = __commonJS({
  "(disabled):module"() {
  }
});

// node_modules/@electric-sql/pglite/dist/chunk-EADU5A67.js
init_chunk_BTBUZ646();
var hn = {};
F(hn, { ABSTIME: () => Et, ACLITEM: () => Vt, BIT: () => Wt, BOOL: () => be, BPCHAR: () => _e, BYTEA: () => ge, CHAR: () => gt, CID: () => St, CIDR: () => Tt, CIRCLE: () => Ut, DATE: () => He, FLOAT4: () => je, FLOAT8: () => Qe, GTSVECTOR: () => rn, INET: () => kt, INT2: () => ve, INT4: () => Ge, INT8: () => we, INTERVAL: () => vt, JSON: () => Ae, JSONB: () => Ye, MACADDR: () => Ot, MACADDR8: () => Nt, MONEY: () => Lt, NUMERIC: () => Qt, OID: () => We, PATH: () => Mt, PG_DEPENDENCIES: () => en, PG_LSN: () => Xt, PG_NDISTINCT: () => Zt, PG_NODE_TREE: () => Bt, POLYGON: () => Rt, REFCURSOR: () => _t, REGCLASS: () => Yt, REGCONFIG: () => sn, REGDICTIONARY: () => an, REGNAMESPACE: () => on, REGOPER: () => Ht, REGOPERATOR: () => qt, REGPROC: () => wt, REGPROCEDURE: () => zt, REGROLE: () => un, REGTYPE: () => $t, RELTIME: () => Ct, SMGR: () => It, TEXT: () => F2, TID: () => At, TIME: () => Ft, TIMESTAMP: () => qe, TIMESTAMPTZ: () => xe, TIMETZ: () => Gt, TINTERVAL: () => Pt, TSQUERY: () => nn, TSVECTOR: () => tn, TXID_SNAPSHOT: () => Jt, UUID: () => Kt, VARBIT: () => jt, VARCHAR: () => ze, XID: () => xt, XML: () => Dt, arrayParser: () => yn, arraySerializer: () => Ke, parseType: () => ue, parsers: () => ln, serializers: () => cn, types: () => $e });
u();
var ht = globalThis.JSON.parse;
var bt = globalThis.JSON.stringify;
var be = 16;
var ge = 17;
var gt = 18;
var we = 20;
var ve = 21;
var Ge = 23;
var wt = 24;
var F2 = 25;
var We = 26;
var At = 27;
var xt = 28;
var St = 29;
var Ae = 114;
var Dt = 142;
var Bt = 194;
var It = 210;
var Mt = 602;
var Rt = 604;
var Tt = 650;
var je = 700;
var Qe = 701;
var Et = 702;
var Ct = 703;
var Pt = 704;
var Ut = 718;
var Nt = 774;
var Lt = 790;
var Ot = 829;
var kt = 869;
var Vt = 1033;
var _e = 1042;
var ze = 1043;
var He = 1082;
var Ft = 1083;
var qe = 1114;
var xe = 1184;
var vt = 1186;
var Gt = 1266;
var Wt = 1560;
var jt = 1562;
var Qt = 1700;
var _t = 1790;
var zt = 2202;
var Ht = 2203;
var qt = 2204;
var Yt = 2205;
var $t = 2206;
var Kt = 2950;
var Jt = 2970;
var Xt = 3220;
var Zt = 3361;
var en = 3402;
var tn = 3614;
var nn = 3615;
var rn = 3642;
var sn = 3734;
var an = 3769;
var Ye = 3802;
var on = 4089;
var un = 4096;
var $e = { string: { to: F2, from: [F2, ze, _e], serialize: (e) => {
  if (typeof e == "string") return e;
  if (typeof e == "number") return e.toString();
  throw new Error("Invalid input for string type");
}, parse: (e) => e }, number: { to: 0, from: [ve, Ge, We, je, Qe], serialize: (e) => e.toString(), parse: (e) => +e }, bigint: { to: we, from: [we], serialize: (e) => e.toString(), parse: (e) => {
  let t = BigInt(e);
  return t < Number.MIN_SAFE_INTEGER || t > Number.MAX_SAFE_INTEGER ? t : Number(t);
} }, json: { to: Ae, from: [Ae, Ye], serialize: (e) => typeof e == "string" ? e : bt(e), parse: (e) => ht(e) }, boolean: { to: be, from: [be], serialize: (e) => {
  if (typeof e != "boolean") throw new Error("Invalid input for boolean type");
  return e ? "t" : "f";
}, parse: (e) => e === "t" }, date: { to: xe, from: [He, qe, xe], serialize: (e) => {
  if (typeof e == "string") return e;
  if (typeof e == "number") return new Date(e).toISOString();
  if (e instanceof Date) return e.toISOString();
  throw new Error("Invalid input for date type");
}, parse: (e) => new Date(e) }, bytea: { to: ge, from: [ge], serialize: (e) => {
  if (!(e instanceof Uint8Array)) throw new Error("Invalid input for bytea type");
  return "\\x" + Array.from(e).map((t) => t.toString(16).padStart(2, "0")).join("");
}, parse: (e) => {
  let t = e.slice(2);
  return Uint8Array.from({ length: t.length / 2 }, (n3, r2) => parseInt(t.substring(r2 * 2, (r2 + 1) * 2), 16));
} } };
var Se = pn($e);
var ln = Se.parsers;
var cn = Se.serializers;
function ue(e, t, n3) {
  if (e === null) return null;
  let r2 = n3?.[t] ?? Se.parsers[t];
  return r2 ? r2(e, t) : e;
}
function pn(e) {
  return Object.keys(e).reduce(({ parsers: t, serializers: n3 }, r2) => {
    let { to: i3, from: a2, serialize: u3, parse: d2 } = e[r2];
    return n3[i3] = u3, n3[r2] = u3, t[r2] = d2, Array.isArray(a2) ? a2.forEach((c2) => {
      t[c2] = d2, n3[c2] = u3;
    }) : (t[a2] = d2, n3[a2] = u3), { parsers: t, serializers: n3 };
  }, { parsers: {}, serializers: {} });
}
var dn = /\\/g;
var fn = /"/g;
function mn(e) {
  return e.replace(dn, "\\\\").replace(fn, '\\"');
}
function Ke(e, t, n3) {
  if (Array.isArray(e) === false) return e;
  if (!e.length) return "{}";
  let r2 = e[0], i3 = n3 === 1020 ? ";" : ",";
  return Array.isArray(r2) ? `{${e.map((a2) => Ke(a2, t, n3)).join(i3)}}` : `{${e.map((a2) => (a2 === void 0 && (a2 = null), a2 === null ? "null" : '"' + mn(t ? t(a2) : a2.toString()) + '"')).join(i3)}}`;
}
var he = { i: 0, char: null, str: "", quoted: false, last: 0, p: null };
function yn(e, t, n3) {
  return he.i = he.last = 0, Je(he, e, t, n3)[0];
}
function Je(e, t, n3, r2) {
  let i3 = [], a2 = r2 === 1020 ? ";" : ",";
  for (; e.i < t.length; e.i++) {
    if (e.char = t[e.i], e.quoted) e.char === "\\" ? e.str += t[++e.i] : e.char === '"' ? (i3.push(n3 ? n3(e.str) : e.str), e.str = "", e.quoted = t[e.i + 1] === '"', e.last = e.i + 2) : e.str += e.char;
    else if (e.char === '"') e.quoted = true;
    else if (e.char === "{") e.last = ++e.i, i3.push(Je(e, t, n3, r2));
    else if (e.char === "}") {
      e.quoted = false, e.last < e.i && i3.push(n3 ? n3(t.slice(e.last, e.i)) : t.slice(e.last, e.i)), e.last = e.i + 1;
      break;
    } else e.char === a2 && e.p !== "}" && e.p !== '"' && (i3.push(n3 ? n3(t.slice(e.last, e.i)) : t.slice(e.last, e.i)), e.last = e.i + 1);
    e.p = e.char;
  }
  return e.last < e.i && i3.push(n3 ? n3(t.slice(e.last, e.i + 1)) : t.slice(e.last, e.i + 1)), i3;
}
var wn = {};
F(wn, { parseDescribeStatementResults: () => De, parseResults: () => bn });
u();
function bn(e, t, n3, r2) {
  let i3 = [], a2 = { rows: [], fields: [] }, u3 = 0, d2 = { ...t, ...n3?.parsers };
  return e.forEach((c2) => {
    switch (c2.name) {
      case "rowDescription": {
        let V2 = c2;
        a2.fields = V2.fields.map((T3) => ({ name: T3.name, dataTypeID: T3.dataTypeID }));
        break;
      }
      case "dataRow": {
        if (!a2) break;
        let V2 = c2;
        n3?.rowMode === "array" ? a2.rows.push(V2.fields.map((T3, ie2) => ue(T3, a2.fields[ie2].dataTypeID, d2))) : a2.rows.push(Object.fromEntries(V2.fields.map((T3, ie2) => [a2.fields[ie2].name, ue(T3, a2.fields[ie2].dataTypeID, d2)])));
        break;
      }
      case "commandComplete": {
        u3 += gn(c2), i3.push({ ...a2, affectedRows: u3, ...r2 ? { blob: r2 } : {} }), a2 = { rows: [], fields: [] };
        break;
      }
    }
  }), i3.length === 0 && i3.push({ affectedRows: 0, rows: [], fields: [] }), i3;
}
function gn(e) {
  let t = e.text.split(" ");
  switch (t[0]) {
    case "INSERT":
      return parseInt(t[2], 10);
    case "UPDATE":
    case "DELETE":
    case "COPY":
      return parseInt(t[1], 10);
    default:
      return 0;
  }
}
function De(e) {
  let t = e.find((n3) => n3.name === "parameterDescription");
  return t ? t.dataTypeIDs : [];
}
var Ue = {};
F(Ue, { AuthenticationCleartextPassword: () => G, AuthenticationMD5Password: () => W, AuthenticationOk: () => v, AuthenticationSASL: () => j, AuthenticationSASLContinue: () => Q, AuthenticationSASLFinal: () => _2, BackendKeyDataMessage: () => J, CommandCompleteMessage: () => ee, CopyDataMessage: () => z, CopyResponse: () => H, DataRowMessage: () => te, DatabaseError: () => E, Field: () => q, NoticeMessage: () => ne, NotificationResponseMessage: () => X, ParameterDescriptionMessage: () => $, ParameterStatusMessage: () => K, ReadyForQueryMessage: () => Z, RowDescriptionMessage: () => Y, bindComplete: () => Ie, closeComplete: () => Me, copyDone: () => Pe, emptyQuery: () => Ce, noData: () => Re, parseComplete: () => Be, portalSuspended: () => Te, replicationStart: () => Ee });
u();
var Be = { name: "parseComplete", length: 5 };
var Ie = { name: "bindComplete", length: 5 };
var Me = { name: "closeComplete", length: 5 };
var Re = { name: "noData", length: 5 };
var Te = { name: "portalSuspended", length: 5 };
var Ee = { name: "replicationStart", length: 4 };
var Ce = { name: "emptyQuery", length: 4 };
var Pe = { name: "copyDone", length: 4 };
var v = class {
  constructor(t) {
    this.length = t;
    this.name = "authenticationOk";
  }
};
var G = class {
  constructor(t) {
    this.length = t;
    this.name = "authenticationCleartextPassword";
  }
};
var W = class {
  constructor(t, n3) {
    this.length = t;
    this.salt = n3;
    this.name = "authenticationMD5Password";
  }
};
var j = class {
  constructor(t, n3) {
    this.length = t;
    this.mechanisms = n3;
    this.name = "authenticationSASL";
  }
};
var Q = class {
  constructor(t, n3) {
    this.length = t;
    this.data = n3;
    this.name = "authenticationSASLContinue";
  }
};
var _2 = class {
  constructor(t, n3) {
    this.length = t;
    this.data = n3;
    this.name = "authenticationSASLFinal";
  }
};
var E = class extends Error {
  constructor(n3, r2, i3) {
    super(n3);
    this.length = r2;
    this.name = i3;
  }
};
var z = class {
  constructor(t, n3) {
    this.length = t;
    this.chunk = n3;
    this.name = "copyData";
  }
};
var H = class {
  constructor(t, n3, r2, i3) {
    this.length = t;
    this.name = n3;
    this.binary = r2;
    this.columnTypes = new Array(i3);
  }
};
var q = class {
  constructor(t, n3, r2, i3, a2, u3, d2) {
    this.name = t;
    this.tableID = n3;
    this.columnID = r2;
    this.dataTypeID = i3;
    this.dataTypeSize = a2;
    this.dataTypeModifier = u3;
    this.format = d2;
  }
};
var Y = class {
  constructor(t, n3) {
    this.length = t;
    this.fieldCount = n3;
    this.name = "rowDescription";
    this.fields = new Array(this.fieldCount);
  }
};
var $ = class {
  constructor(t, n3) {
    this.length = t;
    this.parameterCount = n3;
    this.name = "parameterDescription";
    this.dataTypeIDs = new Array(this.parameterCount);
  }
};
var K = class {
  constructor(t, n3, r2) {
    this.length = t;
    this.parameterName = n3;
    this.parameterValue = r2;
    this.name = "parameterStatus";
  }
};
var J = class {
  constructor(t, n3, r2) {
    this.length = t;
    this.processID = n3;
    this.secretKey = r2;
    this.name = "backendKeyData";
  }
};
var X = class {
  constructor(t, n3, r2, i3) {
    this.length = t;
    this.processId = n3;
    this.channel = r2;
    this.payload = i3;
    this.name = "notification";
  }
};
var Z = class {
  constructor(t, n3) {
    this.length = t;
    this.status = n3;
    this.name = "readyForQuery";
  }
};
var ee = class {
  constructor(t, n3) {
    this.length = t;
    this.text = n3;
    this.name = "commandComplete";
  }
};
var te = class {
  constructor(t, n3) {
    this.length = t;
    this.fields = n3;
    this.name = "dataRow";
    this.fieldCount = n3.length;
  }
};
var ne = class {
  constructor(t, n3) {
    this.length = t;
    this.message = n3;
    this.name = "notice";
  }
};
var zn = {};
F(zn, { Parser: () => ye, messages: () => Ue, serialize: () => O });
u();
u();
u();
u();
function C(e) {
  let t = e.length;
  for (let n3 = e.length - 1; n3 >= 0; n3--) {
    let r2 = e.charCodeAt(n3);
    r2 > 127 && r2 <= 2047 ? t++ : r2 > 2047 && r2 <= 65535 && (t += 2), r2 >= 56320 && r2 <= 57343 && n3--;
  }
  return t;
}
var b;
var g2;
var U2;
var ce;
var N;
var x2;
var le;
var P2;
var Xe;
var R2 = class {
  constructor(t = 256) {
    this.size = t;
    R(this, x2);
    R(this, b);
    R(this, g2, 5);
    R(this, U2, false);
    R(this, ce, new TextEncoder());
    R(this, N, 0);
    x(this, b, T(this, x2, le).call(this, t));
  }
  addInt32(t) {
    return T(this, x2, P2).call(this, 4), h(this, b).setInt32(h(this, g2), t, h(this, U2)), x(this, g2, h(this, g2) + 4), this;
  }
  addInt16(t) {
    return T(this, x2, P2).call(this, 2), h(this, b).setInt16(h(this, g2), t, h(this, U2)), x(this, g2, h(this, g2) + 2), this;
  }
  addCString(t) {
    return t && this.addString(t), T(this, x2, P2).call(this, 1), h(this, b).setUint8(h(this, g2), 0), U(this, g2)._++, this;
  }
  addString(t = "") {
    let n3 = C(t);
    return T(this, x2, P2).call(this, n3), h(this, ce).encodeInto(t, new Uint8Array(h(this, b).buffer, h(this, g2))), x(this, g2, h(this, g2) + n3), this;
  }
  add(t) {
    return T(this, x2, P2).call(this, t.byteLength), new Uint8Array(h(this, b).buffer).set(new Uint8Array(t), h(this, g2)), x(this, g2, h(this, g2) + t.byteLength), this;
  }
  flush(t) {
    let n3 = T(this, x2, Xe).call(this, t);
    return x(this, g2, 5), x(this, b, T(this, x2, le).call(this, this.size)), new Uint8Array(n3);
  }
};
b = /* @__PURE__ */ new WeakMap(), g2 = /* @__PURE__ */ new WeakMap(), U2 = /* @__PURE__ */ new WeakMap(), ce = /* @__PURE__ */ new WeakMap(), N = /* @__PURE__ */ new WeakMap(), x2 = /* @__PURE__ */ new WeakSet(), le = function(t) {
  return new DataView(new ArrayBuffer(t));
}, P2 = function(t) {
  if (h(this, b).byteLength - h(this, g2) < t) {
    let r2 = h(this, b).buffer, i3 = r2.byteLength + (r2.byteLength >> 1) + t;
    x(this, b, T(this, x2, le).call(this, i3)), new Uint8Array(h(this, b).buffer).set(new Uint8Array(r2));
  }
}, Xe = function(t) {
  if (t) {
    h(this, b).setUint8(h(this, N), t);
    let n3 = h(this, g2) - (h(this, N) + 1);
    h(this, b).setInt32(h(this, N) + 1, n3, h(this, U2));
  }
  return h(this, b).buffer.slice(t ? 0 : 5, h(this, g2));
};
var m = new R2();
var An = (e) => {
  m.addInt16(3).addInt16(0);
  for (let r2 of Object.keys(e)) m.addCString(r2).addCString(e[r2]);
  m.addCString("client_encoding").addCString("UTF8");
  let t = m.addCString("").flush(), n3 = t.byteLength + 4;
  return new R2().addInt32(n3).add(t).flush();
};
var xn = () => {
  let e = new DataView(new ArrayBuffer(8));
  return e.setInt32(0, 8, false), e.setInt32(4, 80877103, false), new Uint8Array(e.buffer);
};
var Sn = (e) => m.addCString(e).flush(112);
var Dn = (e, t) => (m.addCString(e).addInt32(C(t)).addString(t), m.flush(112));
var Bn = (e) => m.addString(e).flush(112);
var In = (e) => m.addCString(e).flush(81);
var Mn = [];
var Rn = (e) => {
  let t = e.name ?? "";
  t.length > 63 && (console.error("Warning! Postgres only supports 63 characters for query names."), console.error("You supplied %s (%s)", t, t.length), console.error("This can cause conflicts and silent errors executing queries"));
  let n3 = m.addCString(t).addCString(e.text).addInt16(e.types?.length ?? 0);
  return e.types?.forEach((r2) => n3.addInt32(r2)), m.flush(80);
};
var L2 = new R2();
var Tn = (e, t) => {
  for (let n3 = 0; n3 < e.length; n3++) {
    let r2 = t ? t(e[n3], n3) : e[n3];
    if (r2 === null) m.addInt16(0), L2.addInt32(-1);
    else if (r2 instanceof ArrayBuffer || ArrayBuffer.isView(r2)) {
      let i3 = ArrayBuffer.isView(r2) ? r2.buffer.slice(r2.byteOffset, r2.byteOffset + r2.byteLength) : r2;
      m.addInt16(1), L2.addInt32(i3.byteLength), L2.add(i3);
    } else m.addInt16(0), L2.addInt32(C(r2)), L2.addString(r2);
  }
};
var En = (e = {}) => {
  let t = e.portal ?? "", n3 = e.statement ?? "", r2 = e.binary ?? false, i3 = e.values ?? Mn, a2 = i3.length;
  return m.addCString(t).addCString(n3), m.addInt16(a2), Tn(i3, e.valueMapper), m.addInt16(a2), m.add(L2.flush()), m.addInt16(r2 ? 1 : 0), m.flush(66);
};
var Cn = new Uint8Array([69, 0, 0, 0, 9, 0, 0, 0, 0, 0]);
var Pn = (e) => {
  if (!e || !e.portal && !e.rows) return Cn;
  let t = e.portal ?? "", n3 = e.rows ?? 0, r2 = C(t), i3 = 4 + r2 + 1 + 4, a2 = new DataView(new ArrayBuffer(1 + i3));
  return a2.setUint8(0, 69), a2.setInt32(1, i3, false), new TextEncoder().encodeInto(t, new Uint8Array(a2.buffer, 5)), a2.setUint8(r2 + 5, 0), a2.setUint32(a2.byteLength - 4, n3, false), new Uint8Array(a2.buffer);
};
var Un = (e, t) => {
  let n3 = new DataView(new ArrayBuffer(16));
  return n3.setInt32(0, 16, false), n3.setInt16(4, 1234, false), n3.setInt16(6, 5678, false), n3.setInt32(8, e, false), n3.setInt32(12, t, false), new Uint8Array(n3.buffer);
};
var Ne = (e, t) => {
  let n3 = new R2();
  return n3.addCString(t), n3.flush(e);
};
var Nn = m.addCString("P").flush(68);
var Ln = m.addCString("S").flush(68);
var On = (e) => e.name ? Ne(68, `${e.type}${e.name ?? ""}`) : e.type === "P" ? Nn : Ln;
var kn = (e) => {
  let t = `${e.type}${e.name ?? ""}`;
  return Ne(67, t);
};
var Vn = (e) => m.add(e).flush(100);
var Fn = (e) => Ne(102, e);
var pe = (e) => new Uint8Array([e, 0, 0, 0, 4]);
var vn = pe(72);
var Gn = pe(83);
var Wn = pe(88);
var jn = pe(99);
var O = { startup: An, password: Sn, requestSsl: xn, sendSASLInitialResponseMessage: Dn, sendSCRAMClientFinalMessage: Bn, query: In, parse: Rn, bind: En, execute: Pn, describe: On, close: kn, flush: () => vn, sync: () => Gn, end: () => Wn, copyData: Vn, copyDone: () => jn, copyFail: Fn, cancel: Un };
u();
u();
var Le = { text: 0, binary: 1 };
u();
var Qn = new ArrayBuffer(0);
var M;
var w;
var fe;
var me;
var re;
var de = class {
  constructor(t = 0) {
    R(this, M, new DataView(Qn));
    R(this, w);
    R(this, fe, "utf-8");
    R(this, me, new TextDecoder(h(this, fe)));
    R(this, re, false);
    x(this, w, t);
  }
  setBuffer(t, n3) {
    x(this, w, t), x(this, M, new DataView(n3));
  }
  int16() {
    let t = h(this, M).getInt16(h(this, w), h(this, re));
    return x(this, w, h(this, w) + 2), t;
  }
  byte() {
    let t = h(this, M).getUint8(h(this, w));
    return U(this, w)._++, t;
  }
  int32() {
    let t = h(this, M).getInt32(h(this, w), h(this, re));
    return x(this, w, h(this, w) + 4), t;
  }
  string(t) {
    return h(this, me).decode(this.bytes(t));
  }
  cstring() {
    let t = h(this, w), n3 = t;
    for (; h(this, M).getUint8(n3++) !== 0; ) ;
    let r2 = this.string(n3 - t - 1);
    return x(this, w, n3), r2;
  }
  bytes(t) {
    let n3 = h(this, M).buffer.slice(h(this, w), h(this, w) + t);
    return x(this, w, h(this, w) + t), new Uint8Array(n3);
  }
};
M = /* @__PURE__ */ new WeakMap(), w = /* @__PURE__ */ new WeakMap(), fe = /* @__PURE__ */ new WeakMap(), me = /* @__PURE__ */ new WeakMap(), re = /* @__PURE__ */ new WeakMap();
var Oe = 1;
var _n = 4;
var Ze = Oe + _n;
var et = new ArrayBuffer(0);
var A;
var S;
var D2;
var o;
var l2;
var tt;
var nt;
var rt;
var st;
var it;
var at;
var ot;
var ke;
var ut;
var lt;
var ct;
var pt;
var dt;
var ft;
var mt;
var yt;
var Ve;
var ye = class {
  constructor() {
    R(this, l2);
    R(this, A, new DataView(et));
    R(this, S, 0);
    R(this, D2, 0);
    R(this, o, new de());
  }
  parse(t, n3) {
    T(this, l2, tt).call(this, ArrayBuffer.isView(t) ? t.buffer.slice(t.byteOffset, t.byteOffset + t.byteLength) : t);
    let r2 = h(this, D2) + h(this, S), i3 = h(this, D2);
    for (; i3 + Ze <= r2; ) {
      let a2 = h(this, A).getUint8(i3), u3 = h(this, A).getUint32(i3 + Oe, false), d2 = Oe + u3;
      if (d2 + i3 <= r2) {
        let c2 = T(this, l2, nt).call(this, i3 + Ze, a2, u3, h(this, A).buffer);
        n3(c2), i3 += d2;
      } else break;
    }
    i3 === r2 ? (x(this, A, new DataView(et)), x(this, S, 0), x(this, D2, 0)) : (x(this, S, r2 - i3), x(this, D2, i3));
  }
};
A = /* @__PURE__ */ new WeakMap(), S = /* @__PURE__ */ new WeakMap(), D2 = /* @__PURE__ */ new WeakMap(), o = /* @__PURE__ */ new WeakMap(), l2 = /* @__PURE__ */ new WeakSet(), tt = function(t) {
  if (h(this, S) > 0) {
    let n3 = h(this, S) + t.byteLength;
    if (n3 + h(this, D2) > h(this, A).byteLength) {
      let i3;
      if (n3 <= h(this, A).byteLength && h(this, D2) >= h(this, S)) i3 = h(this, A).buffer;
      else {
        let a2 = h(this, A).byteLength * 2;
        for (; n3 >= a2; ) a2 *= 2;
        i3 = new ArrayBuffer(a2);
      }
      new Uint8Array(i3).set(new Uint8Array(h(this, A).buffer, h(this, D2), h(this, S))), x(this, A, new DataView(i3)), x(this, D2, 0);
    }
    new Uint8Array(h(this, A).buffer).set(new Uint8Array(t), h(this, D2) + h(this, S)), x(this, S, n3);
  } else x(this, A, new DataView(t)), x(this, D2, 0), x(this, S, t.byteLength);
}, nt = function(t, n3, r2, i3) {
  switch (n3) {
    case 50:
      return Ie;
    case 49:
      return Be;
    case 51:
      return Me;
    case 110:
      return Re;
    case 115:
      return Te;
    case 99:
      return Pe;
    case 87:
      return Ee;
    case 73:
      return Ce;
    case 68:
      return T(this, l2, dt).call(this, t, r2, i3);
    case 67:
      return T(this, l2, st).call(this, t, r2, i3);
    case 90:
      return T(this, l2, rt).call(this, t, r2, i3);
    case 65:
      return T(this, l2, ut).call(this, t, r2, i3);
    case 82:
      return T(this, l2, yt).call(this, t, r2, i3);
    case 83:
      return T(this, l2, ft).call(this, t, r2, i3);
    case 75:
      return T(this, l2, mt).call(this, t, r2, i3);
    case 69:
      return T(this, l2, Ve).call(this, t, r2, i3, "error");
    case 78:
      return T(this, l2, Ve).call(this, t, r2, i3, "notice");
    case 84:
      return T(this, l2, lt).call(this, t, r2, i3);
    case 116:
      return T(this, l2, pt).call(this, t, r2, i3);
    case 71:
      return T(this, l2, at).call(this, t, r2, i3);
    case 72:
      return T(this, l2, ot).call(this, t, r2, i3);
    case 100:
      return T(this, l2, it).call(this, t, r2, i3);
    default:
      return new E("received invalid response: " + n3.toString(16), r2, "error");
  }
}, rt = function(t, n3, r2) {
  h(this, o).setBuffer(t, r2);
  let i3 = h(this, o).string(1);
  return new Z(n3, i3);
}, st = function(t, n3, r2) {
  h(this, o).setBuffer(t, r2);
  let i3 = h(this, o).cstring();
  return new ee(n3, i3);
}, it = function(t, n3, r2) {
  let i3 = r2.slice(t, t + (n3 - 4));
  return new z(n3, new Uint8Array(i3));
}, at = function(t, n3, r2) {
  return T(this, l2, ke).call(this, t, n3, r2, "copyInResponse");
}, ot = function(t, n3, r2) {
  return T(this, l2, ke).call(this, t, n3, r2, "copyOutResponse");
}, ke = function(t, n3, r2, i3) {
  h(this, o).setBuffer(t, r2);
  let a2 = h(this, o).byte() !== 0, u3 = h(this, o).int16(), d2 = new H(n3, i3, a2, u3);
  for (let c2 = 0; c2 < u3; c2++) d2.columnTypes[c2] = h(this, o).int16();
  return d2;
}, ut = function(t, n3, r2) {
  h(this, o).setBuffer(t, r2);
  let i3 = h(this, o).int32(), a2 = h(this, o).cstring(), u3 = h(this, o).cstring();
  return new X(n3, i3, a2, u3);
}, lt = function(t, n3, r2) {
  h(this, o).setBuffer(t, r2);
  let i3 = h(this, o).int16(), a2 = new Y(n3, i3);
  for (let u3 = 0; u3 < i3; u3++) a2.fields[u3] = T(this, l2, ct).call(this);
  return a2;
}, ct = function() {
  let t = h(this, o).cstring(), n3 = h(this, o).int32(), r2 = h(this, o).int16(), i3 = h(this, o).int32(), a2 = h(this, o).int16(), u3 = h(this, o).int32(), d2 = h(this, o).int16() === 0 ? Le.text : Le.binary;
  return new q(t, n3, r2, i3, a2, u3, d2);
}, pt = function(t, n3, r2) {
  h(this, o).setBuffer(t, r2);
  let i3 = h(this, o).int16(), a2 = new $(n3, i3);
  for (let u3 = 0; u3 < i3; u3++) a2.dataTypeIDs[u3] = h(this, o).int32();
  return a2;
}, dt = function(t, n3, r2) {
  h(this, o).setBuffer(t, r2);
  let i3 = h(this, o).int16(), a2 = new Array(i3);
  for (let u3 = 0; u3 < i3; u3++) {
    let d2 = h(this, o).int32();
    a2[u3] = d2 === -1 ? null : h(this, o).string(d2);
  }
  return new te(n3, a2);
}, ft = function(t, n3, r2) {
  h(this, o).setBuffer(t, r2);
  let i3 = h(this, o).cstring(), a2 = h(this, o).cstring();
  return new K(n3, i3, a2);
}, mt = function(t, n3, r2) {
  h(this, o).setBuffer(t, r2);
  let i3 = h(this, o).int32(), a2 = h(this, o).int32();
  return new J(n3, i3, a2);
}, yt = function(t, n3, r2) {
  h(this, o).setBuffer(t, r2);
  let i3 = h(this, o).int32();
  switch (i3) {
    case 0:
      return new v(n3);
    case 3:
      return new G(n3);
    case 5:
      return new W(n3, h(this, o).bytes(4));
    case 10: {
      let a2 = [];
      for (; ; ) {
        let u3 = h(this, o).cstring();
        if (u3.length === 0) return new j(n3, a2);
        a2.push(u3);
      }
    }
    case 11:
      return new Q(n3, h(this, o).string(n3 - 8));
    case 12:
      return new _2(n3, h(this, o).string(n3 - 8));
    default:
      throw new Error("Unknown authenticationOk message type " + i3);
  }
}, Ve = function(t, n3, r2, i3) {
  h(this, o).setBuffer(t, r2);
  let a2 = {}, u3 = h(this, o).string(1);
  for (; u3 !== "\0"; ) a2[u3] = h(this, o).cstring(), u3 = h(this, o).string(1);
  let d2 = a2.M, c2 = i3 === "notice" ? new ne(n3, d2) : new E(d2, n3, i3);
  return c2.severity = a2.S, c2.code = a2.C, c2.detail = a2.D, c2.hint = a2.H, c2.position = a2.P, c2.internalPosition = a2.p, c2.internalQuery = a2.q, c2.where = a2.W, c2.schema = a2.s, c2.table = a2.t, c2.column = a2.c, c2.dataType = a2.d, c2.constraint = a2.n, c2.file = a2.F, c2.line = a2.L, c2.routine = a2.R, c2;
};
u();
var Fe = typeof process == "object" && typeof process.versions == "object" && typeof process.versions.node == "string";
var se;
async function Rr() {
  if (Fe || se) return;
  let e = new URL("./postgres.wasm", import.meta.url);
  se = fetch(e);
}
var k;
async function Tr(e, t) {
  if (t || k) return WebAssembly.instantiate(t || k, e), { instance: await WebAssembly.instantiate(t || k, e), module: t || k };
  let n3 = new URL("./postgres.wasm", import.meta.url);
  if (Fe) {
    let i3 = await (await Promise.resolve().then(() => __toESM(require_promises(), 1))).readFile(n3), { module: a2, instance: u3 } = await WebAssembly.instantiate(i3, e);
    return k = a2, { instance: u3, module: a2 };
  } else {
    se || (se = fetch(n3));
    let r2 = await se, { module: i3, instance: a2 } = await WebAssembly.instantiateStreaming(r2, e);
    return k = i3, { instance: a2, module: i3 };
  }
}
async function Er() {
  let e = new URL("./postgres.data", import.meta.url);
  return Fe ? (await (await Promise.resolve().then(() => __toESM(require_promises(), 1))).readFile(e)).buffer : (await fetch(e)).arrayBuffer();
}
function Nr(e) {
  let t;
  return e.startsWith('"') && e.endsWith('"') ? t = e.substring(1, e.length - 1) : t = e.toLowerCase(), t;
}

// node_modules/@electric-sql/pglite/dist/chunk-STOZMFXW.js
init_chunk_BTBUZ646();
u();
var o2 = { part: "part", container: "container" };
function s2(t, r2, ...e) {
  let a2 = t.length - 1, p3 = e.length - 1;
  if (p3 !== -1) {
    if (p3 === 0) {
      t[a2] = t[a2] + e[0] + r2;
      return;
    }
    t[a2] = t[a2] + e[0], t.push(...e.slice(1, p3)), t.push(e[p3] + r2);
  }
}
function y(t, ...r2) {
  let e = [t[0]];
  e.raw = [t.raw[0]];
  let a2 = [];
  for (let p3 = 0; p3 < r2.length; p3++) {
    let n3 = r2[p3], i3 = p3 + 1;
    if (n3?._templateType === o2.part) {
      s2(e, t[i3], n3.str), s2(e.raw, t.raw[i3], n3.str);
      continue;
    }
    if (n3?._templateType === o2.container) {
      s2(e, t[i3], ...n3.strings), s2(e.raw, t.raw[i3], ...n3.strings.raw), a2.push(...n3.values);
      continue;
    }
    e.push(t[i3]), e.raw.push(t.raw[i3]), a2.push(n3);
  }
  return { _templateType: "container", strings: e, values: a2 };
}
function g3(t, ...r2) {
  let { strings: e, values: a2 } = y(t, ...r2);
  return { query: [e[0], ...a2.flatMap((p3, n3) => [`$${n3 + 1}`, e[n3 + 1]])].join(""), params: a2 };
}

// node_modules/@electric-sql/pglite/dist/chunk-A7RFOIQ7.js
init_chunk_BTBUZ646();
u();
var b2;
var u2;
var r;
var l3;
var g4;
var h2;
var R3;
var z2 = class {
  constructor() {
    R(this, r);
    this.serializers = { ...cn };
    this.parsers = { ...ln };
    R(this, b2, false);
    R(this, u2, false);
  }
  async _initArrayTypes({ force: t = false } = {}) {
    if (h(this, b2) && !t) return;
    x(this, b2, true);
    let e = await this.query(`
      SELECT b.oid, b.typarray
      FROM pg_catalog.pg_type a
      LEFT JOIN pg_catalog.pg_type b ON b.oid = a.typelem
      WHERE a.typcategory = 'A'
      GROUP BY b.oid, b.typarray
      ORDER BY b.oid
    `);
    for (let s4 of e.rows) this.serializers[s4.typarray] = (i3) => Ke(i3, this.serializers[s4.oid], s4.typarray), this.parsers[s4.typarray] = (i3) => yn(i3, this.parsers[s4.oid], s4.typarray);
  }
  async refreshArrayTypes() {
    await this._initArrayTypes({ force: true });
  }
  async query(t, e, s4) {
    return await this._checkReady(), await this._runExclusiveTransaction(async () => await T(this, r, g4).call(this, t, e, s4));
  }
  async sql(t, ...e) {
    let { query: s4, params: i3 } = g3(t, ...e);
    return await this.query(s4, i3);
  }
  async exec(t, e) {
    return await this._checkReady(), await this._runExclusiveTransaction(async () => await T(this, r, h2).call(this, t, e));
  }
  async describeQuery(t, e) {
    try {
      await T(this, r, l3).call(this, O.parse({ text: t, types: e?.paramTypes }), e);
      let s4 = await T(this, r, l3).call(this, O.describe({ type: "S" }), e), i3 = s4.messages.find((n3) => n3.name === "parameterDescription"), c2 = s4.messages.find((n3) => n3.name === "rowDescription"), y3 = i3?.dataTypeIDs.map((n3) => ({ dataTypeID: n3, serializer: this.serializers[n3] })) ?? [], m4 = c2?.fields.map((n3) => ({ name: n3.name, dataTypeID: n3.dataTypeID, parser: this.parsers[n3.dataTypeID] })) ?? [];
      return { queryParams: y3, resultFields: m4 };
    } finally {
      await T(this, r, l3).call(this, O.sync(), e);
    }
  }
  async transaction(t) {
    return await this._checkReady(), await this._runExclusiveTransaction(async () => {
      await T(this, r, h2).call(this, "BEGIN"), x(this, u2, true);
      let e = false, s4 = () => {
        if (e) throw new Error("Transaction is closed");
      }, i3 = { query: async (c2, y3, m4) => (s4(), await T(this, r, g4).call(this, c2, y3, m4)), sql: async (c2, ...y3) => {
        let { query: m4, params: n3 } = g3(c2, ...y3);
        return await T(this, r, g4).call(this, m4, n3);
      }, exec: async (c2, y3) => (s4(), await T(this, r, h2).call(this, c2, y3)), rollback: async () => {
        s4(), await T(this, r, h2).call(this, "ROLLBACK"), e = true;
      }, get closed() {
        return e;
      } };
      try {
        let c2 = await t(i3);
        return e || (e = true, await T(this, r, h2).call(this, "COMMIT")), x(this, u2, false), c2;
      } catch (c2) {
        throw e || await T(this, r, h2).call(this, "ROLLBACK"), x(this, u2, false), c2;
      }
    });
  }
  async runExclusive(t) {
    return await this._runExclusiveQuery(t);
  }
};
b2 = /* @__PURE__ */ new WeakMap(), u2 = /* @__PURE__ */ new WeakMap(), r = /* @__PURE__ */ new WeakSet(), l3 = async function(t, e = {}) {
  return await this.execProtocol(t, { ...e, syncToFs: false });
}, g4 = async function(t, e = [], s4) {
  return await this._runExclusiveQuery(async () => {
    T(this, r, R3).call(this, "runQuery", t, e, s4), await this._handleBlob(s4?.blob);
    let i3;
    try {
      let { messages: y3 } = await T(this, r, l3).call(this, O.parse({ text: t, types: s4?.paramTypes }), s4), m4 = De((await T(this, r, l3).call(this, O.describe({ type: "S" }), s4)).messages), n3 = e.map((T3, B) => {
        let x5 = m4[B];
        if (T3 == null) return null;
        let _3 = s4?.serializers?.[x5] ?? this.serializers[x5];
        return _3 ? _3(T3) : T3.toString();
      });
      i3 = [...y3, ...(await T(this, r, l3).call(this, O.bind({ values: n3 }), s4)).messages, ...(await T(this, r, l3).call(this, O.describe({ type: "P" }), s4)).messages, ...(await T(this, r, l3).call(this, O.execute({}), s4)).messages];
    } finally {
      await T(this, r, l3).call(this, O.sync(), s4);
    }
    await this._cleanupBlob(), h(this, u2) || await this.syncToFs();
    let c2 = await this._getWrittenBlob();
    return bn(i3, this.parsers, s4, c2)[0];
  });
}, h2 = async function(t, e) {
  return await this._runExclusiveQuery(async () => {
    T(this, r, R3).call(this, "runExec", t, e), await this._handleBlob(e?.blob);
    let s4;
    try {
      s4 = (await T(this, r, l3).call(this, O.query(t), e)).messages;
    } finally {
      await T(this, r, l3).call(this, O.sync(), e);
    }
    this._cleanupBlob(), h(this, u2) || await this.syncToFs();
    let i3 = await this._getWrittenBlob();
    return bn(s4, this.parsers, e, i3);
  });
}, R3 = function(...t) {
  this.debug > 0 && console.log(...t);
};

// node_modules/@electric-sql/pglite/dist/index.js
init_chunk_WGR4JCLS();
init_chunk_BTBUZ646();
u();
u();
u();
var Ye2 = new Error("timeout while waiting for mutex to become available");
var Je2 = new Error("mutex already locked");
var He2 = new Error("request for lock canceled");
var We2 = function(e, t, r2, a2) {
  function o4(s4) {
    return s4 instanceof r2 ? s4 : new r2(function(l4) {
      l4(s4);
    });
  }
  return new (r2 || (r2 = Promise))(function(s4, l4) {
    function n3(p3) {
      try {
        m4(a2.next(p3));
      } catch (d2) {
        l4(d2);
      }
    }
    function _3(p3) {
      try {
        m4(a2.throw(p3));
      } catch (d2) {
        l4(d2);
      }
    }
    function m4(p3) {
      p3.done ? s4(p3.value) : o4(p3.value).then(n3, _3);
    }
    m4((a2 = a2.apply(e, t || [])).next());
  });
};
var ce3 = class {
  constructor(t, r2 = He2) {
    this._value = t, this._cancelError = r2, this._weightedQueues = [], this._weightedWaiters = [];
  }
  acquire(t = 1) {
    if (t <= 0) throw new Error(`invalid weight ${t}: must be positive`);
    return new Promise((r2, a2) => {
      this._weightedQueues[t - 1] || (this._weightedQueues[t - 1] = []), this._weightedQueues[t - 1].push({ resolve: r2, reject: a2 }), this._dispatch();
    });
  }
  runExclusive(t, r2 = 1) {
    return We2(this, void 0, void 0, function* () {
      let [a2, o4] = yield this.acquire(r2);
      try {
        return yield t(a2);
      } finally {
        o4();
      }
    });
  }
  waitForUnlock(t = 1) {
    if (t <= 0) throw new Error(`invalid weight ${t}: must be positive`);
    return new Promise((r2) => {
      this._weightedWaiters[t - 1] || (this._weightedWaiters[t - 1] = []), this._weightedWaiters[t - 1].push(r2), this._dispatch();
    });
  }
  isLocked() {
    return this._value <= 0;
  }
  getValue() {
    return this._value;
  }
  setValue(t) {
    this._value = t, this._dispatch();
  }
  release(t = 1) {
    if (t <= 0) throw new Error(`invalid weight ${t}: must be positive`);
    this._value += t, this._dispatch();
  }
  cancel() {
    this._weightedQueues.forEach((t) => t.forEach((r2) => r2.reject(this._cancelError))), this._weightedQueues = [];
  }
  _dispatch() {
    var t;
    for (let r2 = this._value; r2 > 0; r2--) {
      let a2 = (t = this._weightedQueues[r2 - 1]) === null || t === void 0 ? void 0 : t.shift();
      if (!a2) continue;
      let o4 = this._value, s4 = r2;
      this._value -= r2, r2 = this._value + 1, a2.resolve([o4, this._newReleaser(s4)]);
    }
    this._drainUnlockWaiters();
  }
  _newReleaser(t) {
    let r2 = false;
    return () => {
      r2 || (r2 = true, this.release(t));
    };
  }
  _drainUnlockWaiters() {
    for (let t = this._value; t > 0; t--) this._weightedWaiters[t - 1] && (this._weightedWaiters[t - 1].forEach((r2) => r2()), this._weightedWaiters[t - 1] = []);
  }
};
var je2 = function(e, t, r2, a2) {
  function o4(s4) {
    return s4 instanceof r2 ? s4 : new r2(function(l4) {
      l4(s4);
    });
  }
  return new (r2 || (r2 = Promise))(function(s4, l4) {
    function n3(p3) {
      try {
        m4(a2.next(p3));
      } catch (d2) {
        l4(d2);
      }
    }
    function _3(p3) {
      try {
        m4(a2.throw(p3));
      } catch (d2) {
        l4(d2);
      }
    }
    function m4(p3) {
      p3.done ? s4(p3.value) : o4(p3.value).then(n3, _3);
    }
    m4((a2 = a2.apply(e, t || [])).next());
  });
};
var H4 = class {
  constructor(t) {
    this._semaphore = new ce3(1, t);
  }
  acquire() {
    return je2(this, void 0, void 0, function* () {
      let [, t] = yield this._semaphore.acquire();
      return t;
    });
  }
  runExclusive(t) {
    return this._semaphore.runExclusive(() => t());
  }
  isLocked() {
    return this._semaphore.isLocked();
  }
  waitForUnlock() {
    return this._semaphore.waitForUnlock();
  }
  release() {
    this._semaphore.isLocked() && this._semaphore.release();
  }
  cancel() {
    return this._semaphore.cancel();
  }
};
u();
var Ie2 = L(or(), 1);
async function ge2(e) {
  if (Fe) {
    let t = await Promise.resolve().then(() => __toESM(require_fs(), 1)), r2 = await Promise.resolve().then(() => __toESM(require_zlib(), 1)), { Writable: a2 } = await Promise.resolve().then(() => __toESM(require_stream(), 1)), { pipeline: o4 } = await Promise.resolve().then(() => __toESM(require_promises2(), 1));
    if (!t.existsSync(e)) throw new Error(`Extension bundle not found: ${e}`);
    let s4 = r2.createGunzip(), l4 = [];
    return await o4(t.createReadStream(e), s4, new a2({ write(n3, _3, m4) {
      l4.push(n3), m4();
    } })), new Blob(l4);
  } else {
    let t = await fetch(e.toString());
    if (!t.ok || !t.body) return null;
    if (t.headers.get("Content-Encoding") === "gzip") return t.blob();
    {
      let r2 = new DecompressionStream("gzip");
      return new Response(t.body.pipeThrough(r2)).blob();
    }
  }
}
async function Pe2(e, t) {
  for (let r2 in e.pg_extensions) {
    let a2;
    try {
      a2 = await e.pg_extensions[r2];
    } catch (o4) {
      console.error("Failed to fetch extension:", r2, o4);
      continue;
    }
    if (a2) {
      let o4 = new Uint8Array(await a2.arrayBuffer());
      Ve2(e, r2, o4, t);
    } else console.error("Could not get binary data for extension:", r2);
  }
}
function Ve2(e, t, r2, a2) {
  Ie2.default.untar(r2).forEach((s4) => {
    if (!s4.name.startsWith(".")) {
      let l4 = e.WASM_PREFIX + "/" + s4.name;
      if (s4.name.endsWith(".so")) {
        let n3 = (...m4) => {
          a2("pgfs:ext OK", l4, m4);
        }, _3 = (...m4) => {
          a2("pgfs:ext FAIL", l4, m4);
        };
        e.FS.createPreloadedFile(Ke2(l4), s4.name.split("/").pop().slice(0, -3), s4.data, true, true, n3, _3, false);
      } else e.FS.writeFile(l4, s4.data);
    }
  });
}
function Ke2(e) {
  let t = e.lastIndexOf("/");
  return t > 0 ? e.slice(0, t) : e;
}
u();
u();
var ee2 = class extends ur {
  async init(t, r2) {
    return this.pg = t, { emscriptenOpts: { ...r2, preRun: [...r2.preRun || [], (o4) => {
      let s4 = o4.FS.filesystems.IDBFS;
      o4.FS.mkdir("/pglite"), o4.FS.mkdir(`/pglite/${this.dataDir}`), o4.FS.mount(s4, {}, `/pglite/${this.dataDir}`), o4.FS.symlink(`/pglite/${this.dataDir}`, C2);
    }] } };
  }
  initialSyncFs() {
    return new Promise((t, r2) => {
      this.pg.Module.FS.syncfs(true, (a2) => {
        a2 ? r2(a2) : t();
      });
    });
  }
  syncToFs(t) {
    return new Promise((r2, a2) => {
      this.pg.Module.FS.syncfs(false, (o4) => {
        o4 ? a2(o4) : r2();
      });
    });
  }
  async closeFs() {
    let t = this.pg.Module.FS.filesystems.IDBFS.dbs[this.dataDir];
    t && t.close(), this.pg.Module.FS.quit();
  }
};
u();
var te2 = class extends ur {
  async closeFs() {
    this.pg.Module.FS.quit();
  }
};
function Fe2(e) {
  let t;
  if (e?.startsWith("file://")) {
    if (e = e.slice(7), !e) throw new Error("Invalid dataDir, must be a valid path");
    t = "nodefs";
  } else e?.startsWith("idb://") ? (e = e.slice(6), t = "idbfs") : e?.startsWith("opfs-ahp://") ? (e = e.slice(11), t = "opfs-ahp") : !e || e?.startsWith("memory://") ? t = "memoryfs" : t = "nodefs";
  return { dataDir: e, fsType: t };
}
async function Ae2(e, t) {
  let r2;
  if (e && t === "nodefs") {
    let { NodeFS: a2 } = await Promise.resolve().then(() => (init_nodefs(), nodefs_exports));
    r2 = new a2(e);
  } else if (e && t === "idbfs") r2 = new ee2(e);
  else if (e && t === "opfs-ahp") {
    let { OpfsAhpFS: a2 } = await Promise.resolve().then(() => (init_opfs_ahp(), opfs_ahp_exports));
    r2 = new a2(e);
  } else r2 = new te2();
  return r2;
}
u();
u();
var Qe2 = (() => {
  var _scriptName = import.meta.url;
  return async function(moduleArg = {}) {
    var moduleRtn, Module = moduleArg, readyPromiseResolve, readyPromiseReject, readyPromise = new Promise((e, t) => {
      readyPromiseResolve = e, readyPromiseReject = t;
    }), ENVIRONMENT_IS_WEB = typeof window == "object", ENVIRONMENT_IS_WORKER = typeof WorkerGlobalScope < "u", ENVIRONMENT_IS_NODE = typeof process == "object" && typeof process.versions == "object" && typeof process.versions.node == "string" && process.type != "renderer";
    if (ENVIRONMENT_IS_NODE) {
      let { createRequire: e } = await Promise.resolve().then(() => __toESM(require_module(), 1)), t = import.meta.url;
      t.startsWith("data:") && (t = "/");
      var require = e(t);
    }
    Module.expectedDataFileDownloads ?? (Module.expectedDataFileDownloads = 0), Module.expectedDataFileDownloads++, (() => {
      var e = typeof ENVIRONMENT_IS_PTHREAD < "u" && ENVIRONMENT_IS_PTHREAD, t = typeof ENVIRONMENT_IS_WASM_WORKER < "u" && ENVIRONMENT_IS_WASM_WORKER;
      if (e || t) return;
      var r2 = typeof process == "object" && typeof process.versions == "object" && typeof process.versions.node == "string";
      function a2(o4) {
        var s4 = "";
        typeof window == "object" ? s4 = window.encodeURIComponent(window.location.pathname.substring(0, window.location.pathname.lastIndexOf("/")) + "/") : typeof process > "u" && typeof location < "u" && (s4 = encodeURIComponent(location.pathname.substring(0, location.pathname.lastIndexOf("/")) + "/"));
        var l4 = "postgres.data", n3 = "postgres.data", _3 = Module.locateFile ? Module.locateFile(n3, "") : n3, m4 = o4.remote_package_size;
        function p3(u3, w4, h3, S3) {
          if (r2) {
            require("fs").readFile(u3, (M3, y3) => {
              M3 ? S3(M3) : h3(y3.buffer);
            });
            return;
          }
          Module.dataFileDownloads ?? (Module.dataFileDownloads = {}), fetch(u3).catch((M3) => Promise.reject(new Error(`Network Error: ${u3}`, { cause: M3 }))).then((M3) => {
            if (!M3.ok) return Promise.reject(new Error(`${M3.status}: ${M3.url}`));
            if (!M3.body && M3.arrayBuffer) return M3.arrayBuffer().then(h3);
            let y3 = M3.body.getReader(), x5 = () => y3.read().then(X2).catch((R4) => Promise.reject(new Error(`Unexpected error while handling : ${M3.url} ${R4}`, { cause: R4 }))), E2 = [], b4 = M3.headers, T3 = Number(b4.get("Content-Length") ?? w4), D4 = 0, X2 = ({ done: R4, value: z3 }) => {
              if (R4) {
                let P4 = new Uint8Array(E2.map((A2) => A2.length).reduce((A2, Re2) => A2 + Re2, 0)), U3 = 0;
                for (let A2 of E2) P4.set(A2, U3), U3 += A2.length;
                h3(P4.buffer);
              } else {
                E2.push(z3), D4 += z3.length, Module.dataFileDownloads[u3] = { loaded: D4, total: T3 };
                let P4 = 0, U3 = 0;
                for (let A2 of Object.values(Module.dataFileDownloads)) P4 += A2.loaded, U3 += A2.total;
                return Module.setStatus?.(`Downloading data... (${P4}/${U3})`), x5();
              }
            };
            return Module.setStatus?.("Downloading data..."), x5();
          });
        }
        function d2(u3) {
          console.error("package error:", u3);
        }
        var g6 = null, c2 = Module.getPreloadedPackage ? Module.getPreloadedPackage(_3, m4) : null;
        c2 || p3(_3, m4, (u3) => {
          g6 ? (g6(u3), g6 = null) : c2 = u3;
        }, d2);
        function f3(u3) {
          function w4(x5, E2) {
            if (!x5) throw E2 + new Error().stack;
          }
          u3.FS_createPath("/", "home", true, true), u3.FS_createPath("/home", "web_user", true, true), u3.FS_createPath("/", "tmp", true, true), u3.FS_createPath("/tmp", "pglite", true, true), u3.FS_createPath("/tmp/pglite", "bin", true, true), u3.FS_createPath("/tmp/pglite", "lib", true, true), u3.FS_createPath("/tmp/pglite/lib", "postgresql", true, true), u3.FS_createPath("/tmp/pglite/lib/postgresql", "pgxs", true, true), u3.FS_createPath("/tmp/pglite/lib/postgresql/pgxs", "config", true, true), u3.FS_createPath("/tmp/pglite/lib/postgresql/pgxs", "src", true, true), u3.FS_createPath("/tmp/pglite/lib/postgresql/pgxs/src", "makefiles", true, true), u3.FS_createPath("/tmp/pglite/lib/postgresql/pgxs/src", "test", true, true), u3.FS_createPath("/tmp/pglite/lib/postgresql/pgxs/src/test", "isolation", true, true), u3.FS_createPath("/tmp/pglite/lib/postgresql/pgxs/src/test", "regress", true, true), u3.FS_createPath("/tmp/pglite", "share", true, true), u3.FS_createPath("/tmp/pglite/share", "postgresql", true, true), u3.FS_createPath("/tmp/pglite/share/postgresql", "extension", true, true), u3.FS_createPath("/tmp/pglite/share/postgresql", "timezone", true, true), u3.FS_createPath("/tmp/pglite/share/postgresql/timezone", "Africa", true, true), u3.FS_createPath("/tmp/pglite/share/postgresql/timezone", "America", true, true), u3.FS_createPath("/tmp/pglite/share/postgresql/timezone/America", "Argentina", true, true), u3.FS_createPath("/tmp/pglite/share/postgresql/timezone/America", "Indiana", true, true), u3.FS_createPath("/tmp/pglite/share/postgresql/timezone/America", "Kentucky", true, true), u3.FS_createPath("/tmp/pglite/share/postgresql/timezone/America", "North_Dakota", true, true), u3.FS_createPath("/tmp/pglite/share/postgresql/timezone", "Antarctica", true, true), u3.FS_createPath("/tmp/pglite/share/postgresql/timezone", "Arctic", true, true), u3.FS_createPath("/tmp/pglite/share/postgresql/timezone", "Asia", true, true), u3.FS_createPath("/tmp/pglite/share/postgresql/timezone", "Atlantic", true, true), u3.FS_createPath("/tmp/pglite/share/postgresql/timezone", "Australia", true, true), u3.FS_createPath("/tmp/pglite/share/postgresql/timezone", "Brazil", true, true), u3.FS_createPath("/tmp/pglite/share/postgresql/timezone", "Canada", true, true), u3.FS_createPath("/tmp/pglite/share/postgresql/timezone", "Chile", true, true), u3.FS_createPath("/tmp/pglite/share/postgresql/timezone", "Etc", true, true), u3.FS_createPath("/tmp/pglite/share/postgresql/timezone", "Europe", true, true), u3.FS_createPath("/tmp/pglite/share/postgresql/timezone", "Indian", true, true), u3.FS_createPath("/tmp/pglite/share/postgresql/timezone", "Mexico", true, true), u3.FS_createPath("/tmp/pglite/share/postgresql/timezone", "Pacific", true, true), u3.FS_createPath("/tmp/pglite/share/postgresql/timezone", "US", true, true), u3.FS_createPath("/tmp/pglite/share/postgresql", "timezonesets", true, true), u3.FS_createPath("/tmp/pglite/share/postgresql", "tsearch_data", true, true);
          function h3(x5, E2, b4) {
            this.start = x5, this.end = E2, this.audio = b4;
          }
          h3.prototype = { requests: {}, open: function(x5, E2) {
            this.name = E2, this.requests[E2] = this, u3.addRunDependency(`fp ${this.name}`);
          }, send: function() {
          }, onload: function() {
            var x5 = this.byteArray.subarray(this.start, this.end);
            this.finish(x5);
          }, finish: function(x5) {
            var E2 = this;
            u3.FS_createDataFile(this.name, null, x5, true, true, true), u3.removeRunDependency(`fp ${E2.name}`), this.requests[this.name] = null;
          } };
          for (var S3 = o4.files, M3 = 0; M3 < S3.length; ++M3) new h3(S3[M3].start, S3[M3].end, S3[M3].audio || 0).open("GET", S3[M3].filename);
          function y3(x5) {
            w4(x5, "Loading data file failed."), w4(x5.constructor.name === ArrayBuffer.name, "bad input to processPackageData");
            var E2 = new Uint8Array(x5);
            h3.prototype.byteArray = E2;
            for (var b4 = o4.files, T3 = 0; T3 < b4.length; ++T3) h3.prototype.requests[b4[T3].filename].onload();
            u3.removeRunDependency("datafile_postgres.data");
          }
          u3.addRunDependency("datafile_postgres.data"), u3.preloadResults ?? (u3.preloadResults = {}), u3.preloadResults[l4] = { fromCache: false }, c2 ? (y3(c2), c2 = null) : g6 = y3;
        }
        Module.calledRun ? f3(Module) : (Module.preRun ?? (Module.preRun = [])).push(f3);
      }
      a2({ files: [{ filename: "/home/web_user/.pgpass", start: 0, end: 204 }, { filename: "/tmp/pglite/bin/initdb", start: 204, end: 216 }, { filename: "/tmp/pglite/bin/postgres", start: 216, end: 228 }, { filename: "/tmp/pglite/lib/postgresql/cyrillic_and_mic.so", start: 228, end: 20397 }, { filename: "/tmp/pglite/lib/postgresql/dict_snowball.so", start: 20397, end: 1581299 }, { filename: "/tmp/pglite/lib/postgresql/euc2004_sjis2004.so", start: 1581299, end: 1592382 }, { filename: "/tmp/pglite/lib/postgresql/euc_cn_and_mic.so", start: 1592382, end: 1599256 }, { filename: "/tmp/pglite/lib/postgresql/euc_jp_and_sjis.so", start: 1599256, end: 1622931 }, { filename: "/tmp/pglite/lib/postgresql/euc_kr_and_mic.so", start: 1622931, end: 1630057 }, { filename: "/tmp/pglite/lib/postgresql/euc_tw_and_big5.so", start: 1630057, end: 1651566 }, { filename: "/tmp/pglite/lib/postgresql/latin2_and_win1250.so", start: 1651566, end: 1660345 }, { filename: "/tmp/pglite/lib/postgresql/latin_and_mic.so", start: 1660345, end: 1668272 }, { filename: "/tmp/pglite/lib/postgresql/libpqwalreceiver.so", start: 1668272, end: 2186522 }, { filename: "/tmp/pglite/lib/postgresql/pgoutput.so", start: 2186522, end: 2303364 }, { filename: "/tmp/pglite/lib/postgresql/pgxs/config/install-sh", start: 2303364, end: 2317361 }, { filename: "/tmp/pglite/lib/postgresql/pgxs/config/missing", start: 2317361, end: 2318709 }, { filename: "/tmp/pglite/lib/postgresql/pgxs/src/Makefile.global", start: 2318709, end: 2354956 }, { filename: "/tmp/pglite/lib/postgresql/pgxs/src/Makefile.port", start: 2354956, end: 2355232 }, { filename: "/tmp/pglite/lib/postgresql/pgxs/src/Makefile.shlib", start: 2355232, end: 2371270 }, { filename: "/tmp/pglite/lib/postgresql/pgxs/src/makefiles/pgxs.mk", start: 2371270, end: 2386198 }, { filename: "/tmp/pglite/lib/postgresql/pgxs/src/nls-global.mk", start: 2386198, end: 2393083 }, { filename: "/tmp/pglite/lib/postgresql/pgxs/src/test/isolation/isolationtester.cjs", start: 2393083, end: 2589770 }, { filename: "/tmp/pglite/lib/postgresql/pgxs/src/test/isolation/pg_isolation_regress.cjs", start: 2589770, end: 2742128 }, { filename: "/tmp/pglite/lib/postgresql/pgxs/src/test/regress/pg_regress.cjs", start: 2742128, end: 2894476 }, { filename: "/tmp/pglite/lib/postgresql/plpgsql.so", start: 2894476, end: 3653241 }, { filename: "/tmp/pglite/password", start: 3653241, end: 3653250 }, { filename: "/tmp/pglite/share/postgresql/errcodes.txt", start: 3653250, end: 3686708 }, { filename: "/tmp/pglite/share/postgresql/extension/plpgsql--1.0.sql", start: 3686708, end: 3687366 }, { filename: "/tmp/pglite/share/postgresql/extension/plpgsql.control", start: 3687366, end: 3687559 }, { filename: "/tmp/pglite/share/postgresql/fix-CVE-2024-4317.sql", start: 3687559, end: 3693324 }, { filename: "/tmp/pglite/share/postgresql/information_schema.sql", start: 3693324, end: 3808299 }, { filename: "/tmp/pglite/share/postgresql/pg_hba.conf.sample", start: 3808299, end: 3813924 }, { filename: "/tmp/pglite/share/postgresql/pg_ident.conf.sample", start: 3813924, end: 3816564 }, { filename: "/tmp/pglite/share/postgresql/pg_service.conf.sample", start: 3816564, end: 3817168 }, { filename: "/tmp/pglite/share/postgresql/postgres.bki", start: 3817168, end: 4761272 }, { filename: "/tmp/pglite/share/postgresql/postgresql.conf.sample", start: 4761272, end: 4790919 }, { filename: "/tmp/pglite/share/postgresql/psqlrc.sample", start: 4790919, end: 4791197 }, { filename: "/tmp/pglite/share/postgresql/snowball_create.sql", start: 4791197, end: 4835373 }, { filename: "/tmp/pglite/share/postgresql/sql_features.txt", start: 4835373, end: 4871054 }, { filename: "/tmp/pglite/share/postgresql/system_constraints.sql", start: 4871054, end: 4879949 }, { filename: "/tmp/pglite/share/postgresql/system_functions.sql", start: 4879949, end: 4903264 }, { filename: "/tmp/pglite/share/postgresql/system_views.sql", start: 4903264, end: 4953537 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Abidjan", start: 4953537, end: 4953667 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Accra", start: 4953667, end: 4953797 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Addis_Ababa", start: 4953797, end: 4953988 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Algiers", start: 4953988, end: 4954458 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Asmara", start: 4954458, end: 4954649 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Asmera", start: 4954649, end: 4954840 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Bamako", start: 4954840, end: 4954970 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Bangui", start: 4954970, end: 4955150 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Banjul", start: 4955150, end: 4955280 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Bissau", start: 4955280, end: 4955429 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Blantyre", start: 4955429, end: 4955560 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Brazzaville", start: 4955560, end: 4955740 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Bujumbura", start: 4955740, end: 4955871 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Cairo", start: 4955871, end: 4957180 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Casablanca", start: 4957180, end: 4959099 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Ceuta", start: 4959099, end: 4959661 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Conakry", start: 4959661, end: 4959791 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Dakar", start: 4959791, end: 4959921 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Dar_es_Salaam", start: 4959921, end: 4960112 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Djibouti", start: 4960112, end: 4960303 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Douala", start: 4960303, end: 4960483 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/El_Aaiun", start: 4960483, end: 4962313 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Freetown", start: 4962313, end: 4962443 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Gaborone", start: 4962443, end: 4962574 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Harare", start: 4962574, end: 4962705 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Johannesburg", start: 4962705, end: 4962895 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Juba", start: 4962895, end: 4963353 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Kampala", start: 4963353, end: 4963544 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Khartoum", start: 4963544, end: 4964002 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Kigali", start: 4964002, end: 4964133 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Kinshasa", start: 4964133, end: 4964313 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Lagos", start: 4964313, end: 4964493 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Libreville", start: 4964493, end: 4964673 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Lome", start: 4964673, end: 4964803 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Luanda", start: 4964803, end: 4964983 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Lubumbashi", start: 4964983, end: 4965114 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Lusaka", start: 4965114, end: 4965245 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Malabo", start: 4965245, end: 4965425 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Maputo", start: 4965425, end: 4965556 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Maseru", start: 4965556, end: 4965746 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Mbabane", start: 4965746, end: 4965936 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Mogadishu", start: 4965936, end: 4966127 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Monrovia", start: 4966127, end: 4966291 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Nairobi", start: 4966291, end: 4966482 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Ndjamena", start: 4966482, end: 4966642 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Niamey", start: 4966642, end: 4966822 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Nouakchott", start: 4966822, end: 4966952 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Ouagadougou", start: 4966952, end: 4967082 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Porto-Novo", start: 4967082, end: 4967262 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Sao_Tome", start: 4967262, end: 4967435 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Timbuktu", start: 4967435, end: 4967565 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Tripoli", start: 4967565, end: 4967996 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Tunis", start: 4967996, end: 4968445 }, { filename: "/tmp/pglite/share/postgresql/timezone/Africa/Windhoek", start: 4968445, end: 4969083 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Adak", start: 4969083, end: 4970052 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Anchorage", start: 4970052, end: 4971029 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Anguilla", start: 4971029, end: 4971206 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Antigua", start: 4971206, end: 4971383 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Araguaina", start: 4971383, end: 4971975 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Argentina/Buenos_Aires", start: 4971975, end: 4972683 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Argentina/Catamarca", start: 4972683, end: 4973391 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Argentina/ComodRivadavia", start: 4973391, end: 4974099 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Argentina/Cordoba", start: 4974099, end: 4974807 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Argentina/Jujuy", start: 4974807, end: 4975497 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Argentina/La_Rioja", start: 4975497, end: 4976214 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Argentina/Mendoza", start: 4976214, end: 4976922 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Argentina/Rio_Gallegos", start: 4976922, end: 4977630 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Argentina/Salta", start: 4977630, end: 4978320 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Argentina/San_Juan", start: 4978320, end: 4979037 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Argentina/San_Luis", start: 4979037, end: 4979754 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Argentina/Tucuman", start: 4979754, end: 4980480 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Argentina/Ushuaia", start: 4980480, end: 4981188 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Aruba", start: 4981188, end: 4981365 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Asuncion", start: 4981365, end: 4982249 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Atikokan", start: 4982249, end: 4982398 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Atka", start: 4982398, end: 4983367 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Bahia", start: 4983367, end: 4984049 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Bahia_Banderas", start: 4984049, end: 4984777 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Barbados", start: 4984777, end: 4985055 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Belem", start: 4985055, end: 4985449 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Belize", start: 4985449, end: 4986494 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Blanc-Sablon", start: 4986494, end: 4986671 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Boa_Vista", start: 4986671, end: 4987101 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Bogota", start: 4987101, end: 4987280 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Boise", start: 4987280, end: 4988279 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Buenos_Aires", start: 4988279, end: 4988987 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Cambridge_Bay", start: 4988987, end: 4989870 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Campo_Grande", start: 4989870, end: 4990822 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Cancun", start: 4990822, end: 4991351 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Caracas", start: 4991351, end: 4991541 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Catamarca", start: 4991541, end: 4992249 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Cayenne", start: 4992249, end: 4992400 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Cayman", start: 4992400, end: 4992549 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Chicago", start: 4992549, end: 4994303 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Chihuahua", start: 4994303, end: 4994994 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Ciudad_Juarez", start: 4994994, end: 4995712 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Coral_Harbour", start: 4995712, end: 4995861 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Cordoba", start: 4995861, end: 4996569 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Costa_Rica", start: 4996569, end: 4996801 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Creston", start: 4996801, end: 4997041 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Cuiaba", start: 4997041, end: 4997975 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Curacao", start: 4997975, end: 4998152 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Danmarkshavn", start: 4998152, end: 4998599 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Dawson", start: 4998599, end: 4999628 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Dawson_Creek", start: 4999628, end: 5000311 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Denver", start: 5000311, end: 5001353 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Detroit", start: 5001353, end: 5002252 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Dominica", start: 5002252, end: 5002429 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Edmonton", start: 5002429, end: 5003399 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Eirunepe", start: 5003399, end: 5003835 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/El_Salvador", start: 5003835, end: 5004011 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Ensenada", start: 5004011, end: 5005036 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Fort_Nelson", start: 5005036, end: 5006484 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Fort_Wayne", start: 5006484, end: 5007015 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Fortaleza", start: 5007015, end: 5007499 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Glace_Bay", start: 5007499, end: 5008379 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Godthab", start: 5008379, end: 5009344 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Goose_Bay", start: 5009344, end: 5010924 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Grand_Turk", start: 5010924, end: 5011777 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Grenada", start: 5011777, end: 5011954 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Guadeloupe", start: 5011954, end: 5012131 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Guatemala", start: 5012131, end: 5012343 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Guayaquil", start: 5012343, end: 5012522 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Guyana", start: 5012522, end: 5012703 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Halifax", start: 5012703, end: 5014375 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Havana", start: 5014375, end: 5015492 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Hermosillo", start: 5015492, end: 5015778 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Indiana/Indianapolis", start: 5015778, end: 5016309 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Indiana/Knox", start: 5016309, end: 5017325 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Indiana/Marengo", start: 5017325, end: 5017892 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Indiana/Petersburg", start: 5017892, end: 5018575 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Indiana/Tell_City", start: 5018575, end: 5019097 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Indiana/Vevay", start: 5019097, end: 5019466 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Indiana/Vincennes", start: 5019466, end: 5020024 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Indiana/Winamac", start: 5020024, end: 5020636 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Indianapolis", start: 5020636, end: 5021167 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Inuvik", start: 5021167, end: 5021984 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Iqaluit", start: 5021984, end: 5022839 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Jamaica", start: 5022839, end: 5023178 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Jujuy", start: 5023178, end: 5023868 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Juneau", start: 5023868, end: 5024834 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Kentucky/Louisville", start: 5024834, end: 5026076 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Kentucky/Monticello", start: 5026076, end: 5027048 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Knox_IN", start: 5027048, end: 5028064 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Kralendijk", start: 5028064, end: 5028241 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/La_Paz", start: 5028241, end: 5028411 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Lima", start: 5028411, end: 5028694 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Los_Angeles", start: 5028694, end: 5029988 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Louisville", start: 5029988, end: 5031230 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Lower_Princes", start: 5031230, end: 5031407 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Maceio", start: 5031407, end: 5031909 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Managua", start: 5031909, end: 5032204 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Manaus", start: 5032204, end: 5032616 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Marigot", start: 5032616, end: 5032793 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Martinique", start: 5032793, end: 5032971 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Matamoros", start: 5032971, end: 5033408 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Mazatlan", start: 5033408, end: 5034126 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Mendoza", start: 5034126, end: 5034834 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Menominee", start: 5034834, end: 5035751 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Merida", start: 5035751, end: 5036405 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Metlakatla", start: 5036405, end: 5037e3 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Mexico_City", start: 5037e3, end: 5037773 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Miquelon", start: 5037773, end: 5038323 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Moncton", start: 5038323, end: 5039816 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Monterrey", start: 5039816, end: 5040460 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Montevideo", start: 5040460, end: 5041429 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Montreal", start: 5041429, end: 5043146 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Montserrat", start: 5043146, end: 5043323 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Nassau", start: 5043323, end: 5045040 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/New_York", start: 5045040, end: 5046784 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Nipigon", start: 5046784, end: 5048501 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Nome", start: 5048501, end: 5049476 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Noronha", start: 5049476, end: 5049960 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/North_Dakota/Beulah", start: 5049960, end: 5051003 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/North_Dakota/Center", start: 5051003, end: 5051993 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/North_Dakota/New_Salem", start: 5051993, end: 5052983 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Nuuk", start: 5052983, end: 5053948 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Ojinaga", start: 5053948, end: 5054657 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Panama", start: 5054657, end: 5054806 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Pangnirtung", start: 5054806, end: 5055661 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Paramaribo", start: 5055661, end: 5055848 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Phoenix", start: 5055848, end: 5056088 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Port-au-Prince", start: 5056088, end: 5056653 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Port_of_Spain", start: 5056653, end: 5056830 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Porto_Acre", start: 5056830, end: 5057248 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Porto_Velho", start: 5057248, end: 5057642 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Puerto_Rico", start: 5057642, end: 5057819 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Punta_Arenas", start: 5057819, end: 5059037 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Rainy_River", start: 5059037, end: 5060331 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Rankin_Inlet", start: 5060331, end: 5061138 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Recife", start: 5061138, end: 5061622 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Regina", start: 5061622, end: 5062260 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Resolute", start: 5062260, end: 5063067 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Rio_Branco", start: 5063067, end: 5063485 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Rosario", start: 5063485, end: 5064193 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Santa_Isabel", start: 5064193, end: 5065218 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Santarem", start: 5065218, end: 5065627 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Santiago", start: 5065627, end: 5066981 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Santo_Domingo", start: 5066981, end: 5067298 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Sao_Paulo", start: 5067298, end: 5068250 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Scoresbysund", start: 5068250, end: 5069234 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Shiprock", start: 5069234, end: 5070276 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Sitka", start: 5070276, end: 5071232 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/St_Barthelemy", start: 5071232, end: 5071409 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/St_Johns", start: 5071409, end: 5073287 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/St_Kitts", start: 5073287, end: 5073464 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/St_Lucia", start: 5073464, end: 5073641 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/St_Thomas", start: 5073641, end: 5073818 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/St_Vincent", start: 5073818, end: 5073995 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Swift_Current", start: 5073995, end: 5074363 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Tegucigalpa", start: 5074363, end: 5074557 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Thule", start: 5074557, end: 5075012 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Thunder_Bay", start: 5075012, end: 5076729 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Tijuana", start: 5076729, end: 5077754 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Toronto", start: 5077754, end: 5079471 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Tortola", start: 5079471, end: 5079648 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Vancouver", start: 5079648, end: 5080978 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Virgin", start: 5080978, end: 5081155 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Whitehorse", start: 5081155, end: 5082184 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Winnipeg", start: 5082184, end: 5083478 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Yakutat", start: 5083478, end: 5084424 }, { filename: "/tmp/pglite/share/postgresql/timezone/America/Yellowknife", start: 5084424, end: 5085394 }, { filename: "/tmp/pglite/share/postgresql/timezone/Antarctica/Casey", start: 5085394, end: 5085681 }, { filename: "/tmp/pglite/share/postgresql/timezone/Antarctica/Davis", start: 5085681, end: 5085878 }, { filename: "/tmp/pglite/share/postgresql/timezone/Antarctica/DumontDUrville", start: 5085878, end: 5086032 }, { filename: "/tmp/pglite/share/postgresql/timezone/Antarctica/Macquarie", start: 5086032, end: 5087008 }, { filename: "/tmp/pglite/share/postgresql/timezone/Antarctica/Mawson", start: 5087008, end: 5087160 }, { filename: "/tmp/pglite/share/postgresql/timezone/Antarctica/McMurdo", start: 5087160, end: 5088203 }, { filename: "/tmp/pglite/share/postgresql/timezone/Antarctica/Palmer", start: 5088203, end: 5089090 }, { filename: "/tmp/pglite/share/postgresql/timezone/Antarctica/Rothera", start: 5089090, end: 5089222 }, { filename: "/tmp/pglite/share/postgresql/timezone/Antarctica/South_Pole", start: 5089222, end: 5090265 }, { filename: "/tmp/pglite/share/postgresql/timezone/Antarctica/Syowa", start: 5090265, end: 5090398 }, { filename: "/tmp/pglite/share/postgresql/timezone/Antarctica/Troll", start: 5090398, end: 5090575 }, { filename: "/tmp/pglite/share/postgresql/timezone/Antarctica/Vostok", start: 5090575, end: 5090745 }, { filename: "/tmp/pglite/share/postgresql/timezone/Arctic/Longyearbyen", start: 5090745, end: 5091450 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Aden", start: 5091450, end: 5091583 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Almaty", start: 5091583, end: 5092201 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Amman", start: 5092201, end: 5093129 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Anadyr", start: 5093129, end: 5093872 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Aqtau", start: 5093872, end: 5094478 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Aqtobe", start: 5094478, end: 5095093 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Ashgabat", start: 5095093, end: 5095468 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Ashkhabad", start: 5095468, end: 5095843 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Atyrau", start: 5095843, end: 5096459 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Baghdad", start: 5096459, end: 5097089 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Bahrain", start: 5097089, end: 5097241 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Baku", start: 5097241, end: 5097985 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Bangkok", start: 5097985, end: 5098137 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Barnaul", start: 5098137, end: 5098890 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Beirut", start: 5098890, end: 5099622 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Bishkek", start: 5099622, end: 5100240 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Brunei", start: 5100240, end: 5100560 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Calcutta", start: 5100560, end: 5100780 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Chita", start: 5100780, end: 5101530 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Choibalsan", start: 5101530, end: 5102149 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Chongqing", start: 5102149, end: 5102542 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Chungking", start: 5102542, end: 5102935 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Colombo", start: 5102935, end: 5103182 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Dacca", start: 5103182, end: 5103413 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Damascus", start: 5103413, end: 5104647 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Dhaka", start: 5104647, end: 5104878 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Dili", start: 5104878, end: 5105048 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Dubai", start: 5105048, end: 5105181 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Dushanbe", start: 5105181, end: 5105547 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Famagusta", start: 5105547, end: 5106487 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Gaza", start: 5106487, end: 5108933 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Harbin", start: 5108933, end: 5109326 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Hebron", start: 5109326, end: 5111790 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Ho_Chi_Minh", start: 5111790, end: 5112026 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Hong_Kong", start: 5112026, end: 5112801 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Hovd", start: 5112801, end: 5113395 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Irkutsk", start: 5113395, end: 5114155 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Istanbul", start: 5114155, end: 5115355 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Jakarta", start: 5115355, end: 5115603 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Jayapura", start: 5115603, end: 5115774 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Jerusalem", start: 5115774, end: 5116848 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Kabul", start: 5116848, end: 5117007 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Kamchatka", start: 5117007, end: 5117734 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Karachi", start: 5117734, end: 5118e3 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Kashgar", start: 5118e3, end: 5118133 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Kathmandu", start: 5118133, end: 5118294 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Katmandu", start: 5118294, end: 5118455 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Khandyga", start: 5118455, end: 5119230 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Kolkata", start: 5119230, end: 5119450 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Krasnoyarsk", start: 5119450, end: 5120191 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Kuala_Lumpur", start: 5120191, end: 5120447 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Kuching", start: 5120447, end: 5120767 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Kuwait", start: 5120767, end: 5120900 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Macao", start: 5120900, end: 5121691 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Macau", start: 5121691, end: 5122482 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Magadan", start: 5122482, end: 5123233 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Makassar", start: 5123233, end: 5123423 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Manila", start: 5123423, end: 5123661 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Muscat", start: 5123661, end: 5123794 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Nicosia", start: 5123794, end: 5124391 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Novokuznetsk", start: 5124391, end: 5125117 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Novosibirsk", start: 5125117, end: 5125870 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Omsk", start: 5125870, end: 5126611 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Oral", start: 5126611, end: 5127236 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Phnom_Penh", start: 5127236, end: 5127388 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Pontianak", start: 5127388, end: 5127635 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Pyongyang", start: 5127635, end: 5127818 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Qatar", start: 5127818, end: 5127970 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Qostanay", start: 5127970, end: 5128594 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Qyzylorda", start: 5128594, end: 5129218 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Rangoon", start: 5129218, end: 5129405 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Riyadh", start: 5129405, end: 5129538 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Saigon", start: 5129538, end: 5129774 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Sakhalin", start: 5129774, end: 5130529 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Samarkand", start: 5130529, end: 5130895 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Seoul", start: 5130895, end: 5131310 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Shanghai", start: 5131310, end: 5131703 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Singapore", start: 5131703, end: 5131959 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Srednekolymsk", start: 5131959, end: 5132701 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Taipei", start: 5132701, end: 5133212 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Tashkent", start: 5133212, end: 5133578 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Tbilisi", start: 5133578, end: 5134207 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Tehran", start: 5134207, end: 5135019 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Tel_Aviv", start: 5135019, end: 5136093 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Thimbu", start: 5136093, end: 5136247 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Thimphu", start: 5136247, end: 5136401 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Tokyo", start: 5136401, end: 5136614 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Tomsk", start: 5136614, end: 5137367 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Ujung_Pandang", start: 5137367, end: 5137557 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Ulaanbaatar", start: 5137557, end: 5138151 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Ulan_Bator", start: 5138151, end: 5138745 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Urumqi", start: 5138745, end: 5138878 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Ust-Nera", start: 5138878, end: 5139649 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Vientiane", start: 5139649, end: 5139801 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Vladivostok", start: 5139801, end: 5140543 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Yakutsk", start: 5140543, end: 5141284 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Yangon", start: 5141284, end: 5141471 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Yekaterinburg", start: 5141471, end: 5142231 }, { filename: "/tmp/pglite/share/postgresql/timezone/Asia/Yerevan", start: 5142231, end: 5142939 }, { filename: "/tmp/pglite/share/postgresql/timezone/Atlantic/Azores", start: 5142939, end: 5144392 }, { filename: "/tmp/pglite/share/postgresql/timezone/Atlantic/Bermuda", start: 5144392, end: 5145416 }, { filename: "/tmp/pglite/share/postgresql/timezone/Atlantic/Canary", start: 5145416, end: 5145894 }, { filename: "/tmp/pglite/share/postgresql/timezone/Atlantic/Cape_Verde", start: 5145894, end: 5146069 }, { filename: "/tmp/pglite/share/postgresql/timezone/Atlantic/Faeroe", start: 5146069, end: 5146510 }, { filename: "/tmp/pglite/share/postgresql/timezone/Atlantic/Faroe", start: 5146510, end: 5146951 }, { filename: "/tmp/pglite/share/postgresql/timezone/Atlantic/Jan_Mayen", start: 5146951, end: 5147656 }, { filename: "/tmp/pglite/share/postgresql/timezone/Atlantic/Madeira", start: 5147656, end: 5149109 }, { filename: "/tmp/pglite/share/postgresql/timezone/Atlantic/Reykjavik", start: 5149109, end: 5149239 }, { filename: "/tmp/pglite/share/postgresql/timezone/Atlantic/South_Georgia", start: 5149239, end: 5149371 }, { filename: "/tmp/pglite/share/postgresql/timezone/Atlantic/St_Helena", start: 5149371, end: 5149501 }, { filename: "/tmp/pglite/share/postgresql/timezone/Atlantic/Stanley", start: 5149501, end: 5150290 }, { filename: "/tmp/pglite/share/postgresql/timezone/Australia/ACT", start: 5150290, end: 5151194 }, { filename: "/tmp/pglite/share/postgresql/timezone/Australia/Adelaide", start: 5151194, end: 5152115 }, { filename: "/tmp/pglite/share/postgresql/timezone/Australia/Brisbane", start: 5152115, end: 5152404 }, { filename: "/tmp/pglite/share/postgresql/timezone/Australia/Broken_Hill", start: 5152404, end: 5153345 }, { filename: "/tmp/pglite/share/postgresql/timezone/Australia/Canberra", start: 5153345, end: 5154249 }, { filename: "/tmp/pglite/share/postgresql/timezone/Australia/Currie", start: 5154249, end: 5155252 }, { filename: "/tmp/pglite/share/postgresql/timezone/Australia/Darwin", start: 5155252, end: 5155486 }, { filename: "/tmp/pglite/share/postgresql/timezone/Australia/Eucla", start: 5155486, end: 5155800 }, { filename: "/tmp/pglite/share/postgresql/timezone/Australia/Hobart", start: 5155800, end: 5156803 }, { filename: "/tmp/pglite/share/postgresql/timezone/Australia/LHI", start: 5156803, end: 5157495 }, { filename: "/tmp/pglite/share/postgresql/timezone/Australia/Lindeman", start: 5157495, end: 5157820 }, { filename: "/tmp/pglite/share/postgresql/timezone/Australia/Lord_Howe", start: 5157820, end: 5158512 }, { filename: "/tmp/pglite/share/postgresql/timezone/Australia/Melbourne", start: 5158512, end: 5159416 }, { filename: "/tmp/pglite/share/postgresql/timezone/Australia/NSW", start: 5159416, end: 5160320 }, { filename: "/tmp/pglite/share/postgresql/timezone/Australia/North", start: 5160320, end: 5160554 }, { filename: "/tmp/pglite/share/postgresql/timezone/Australia/Perth", start: 5160554, end: 5160860 }, { filename: "/tmp/pglite/share/postgresql/timezone/Australia/Queensland", start: 5160860, end: 5161149 }, { filename: "/tmp/pglite/share/postgresql/timezone/Australia/South", start: 5161149, end: 5162070 }, { filename: "/tmp/pglite/share/postgresql/timezone/Australia/Sydney", start: 5162070, end: 5162974 }, { filename: "/tmp/pglite/share/postgresql/timezone/Australia/Tasmania", start: 5162974, end: 5163977 }, { filename: "/tmp/pglite/share/postgresql/timezone/Australia/Victoria", start: 5163977, end: 5164881 }, { filename: "/tmp/pglite/share/postgresql/timezone/Australia/West", start: 5164881, end: 5165187 }, { filename: "/tmp/pglite/share/postgresql/timezone/Australia/Yancowinna", start: 5165187, end: 5166128 }, { filename: "/tmp/pglite/share/postgresql/timezone/Brazil/Acre", start: 5166128, end: 5166546 }, { filename: "/tmp/pglite/share/postgresql/timezone/Brazil/DeNoronha", start: 5166546, end: 5167030 }, { filename: "/tmp/pglite/share/postgresql/timezone/Brazil/East", start: 5167030, end: 5167982 }, { filename: "/tmp/pglite/share/postgresql/timezone/Brazil/West", start: 5167982, end: 5168394 }, { filename: "/tmp/pglite/share/postgresql/timezone/CET", start: 5168394, end: 5169015 }, { filename: "/tmp/pglite/share/postgresql/timezone/CST6CDT", start: 5169015, end: 5169966 }, { filename: "/tmp/pglite/share/postgresql/timezone/Canada/Atlantic", start: 5169966, end: 5171638 }, { filename: "/tmp/pglite/share/postgresql/timezone/Canada/Central", start: 5171638, end: 5172932 }, { filename: "/tmp/pglite/share/postgresql/timezone/Canada/Eastern", start: 5172932, end: 5174649 }, { filename: "/tmp/pglite/share/postgresql/timezone/Canada/Mountain", start: 5174649, end: 5175619 }, { filename: "/tmp/pglite/share/postgresql/timezone/Canada/Newfoundland", start: 5175619, end: 5177497 }, { filename: "/tmp/pglite/share/postgresql/timezone/Canada/Pacific", start: 5177497, end: 5178827 }, { filename: "/tmp/pglite/share/postgresql/timezone/Canada/Saskatchewan", start: 5178827, end: 5179465 }, { filename: "/tmp/pglite/share/postgresql/timezone/Canada/Yukon", start: 5179465, end: 5180494 }, { filename: "/tmp/pglite/share/postgresql/timezone/Chile/Continental", start: 5180494, end: 5181848 }, { filename: "/tmp/pglite/share/postgresql/timezone/Chile/EasterIsland", start: 5181848, end: 5183022 }, { filename: "/tmp/pglite/share/postgresql/timezone/Cuba", start: 5183022, end: 5184139 }, { filename: "/tmp/pglite/share/postgresql/timezone/EET", start: 5184139, end: 5184636 }, { filename: "/tmp/pglite/share/postgresql/timezone/EST", start: 5184636, end: 5184747 }, { filename: "/tmp/pglite/share/postgresql/timezone/EST5EDT", start: 5184747, end: 5185698 }, { filename: "/tmp/pglite/share/postgresql/timezone/Egypt", start: 5185698, end: 5187007 }, { filename: "/tmp/pglite/share/postgresql/timezone/Eire", start: 5187007, end: 5188503 }, { filename: "/tmp/pglite/share/postgresql/timezone/Etc/GMT", start: 5188503, end: 5188614 }, { filename: "/tmp/pglite/share/postgresql/timezone/Etc/GMT+0", start: 5188614, end: 5188725 }, { filename: "/tmp/pglite/share/postgresql/timezone/Etc/GMT+1", start: 5188725, end: 5188838 }, { filename: "/tmp/pglite/share/postgresql/timezone/Etc/GMT+10", start: 5188838, end: 5188952 }, { filename: "/tmp/pglite/share/postgresql/timezone/Etc/GMT+11", start: 5188952, end: 5189066 }, { filename: "/tmp/pglite/share/postgresql/timezone/Etc/GMT+12", start: 5189066, end: 5189180 }, { filename: "/tmp/pglite/share/postgresql/timezone/Etc/GMT+2", start: 5189180, end: 5189293 }, { filename: "/tmp/pglite/share/postgresql/timezone/Etc/GMT+3", start: 5189293, end: 5189406 }, { filename: "/tmp/pglite/share/postgresql/timezone/Etc/GMT+4", start: 5189406, end: 5189519 }, { filename: "/tmp/pglite/share/postgresql/timezone/Etc/GMT+5", start: 5189519, end: 5189632 }, { filename: "/tmp/pglite/share/postgresql/timezone/Etc/GMT+6", start: 5189632, end: 5189745 }, { filename: "/tmp/pglite/share/postgresql/timezone/Etc/GMT+7", start: 5189745, end: 5189858 }, { filename: "/tmp/pglite/share/postgresql/timezone/Etc/GMT+8", start: 5189858, end: 5189971 }, { filename: "/tmp/pglite/share/postgresql/timezone/Etc/GMT+9", start: 5189971, end: 5190084 }, { filename: "/tmp/pglite/share/postgresql/timezone/Etc/GMT-0", start: 5190084, end: 5190195 }, { filename: "/tmp/pglite/share/postgresql/timezone/Etc/GMT-1", start: 5190195, end: 5190309 }, { filename: "/tmp/pglite/share/postgresql/timezone/Etc/GMT-10", start: 5190309, end: 5190424 }, { filename: "/tmp/pglite/share/postgresql/timezone/Etc/GMT-11", start: 5190424, end: 5190539 }, { filename: "/tmp/pglite/share/postgresql/timezone/Etc/GMT-12", start: 5190539, end: 5190654 }, { filename: "/tmp/pglite/share/postgresql/timezone/Etc/GMT-13", start: 5190654, end: 5190769 }, { filename: "/tmp/pglite/share/postgresql/timezone/Etc/GMT-14", start: 5190769, end: 5190884 }, { filename: "/tmp/pglite/share/postgresql/timezone/Etc/GMT-2", start: 5190884, end: 5190998 }, { filename: "/tmp/pglite/share/postgresql/timezone/Etc/GMT-3", start: 5190998, end: 5191112 }, { filename: "/tmp/pglite/share/postgresql/timezone/Etc/GMT-4", start: 5191112, end: 5191226 }, { filename: "/tmp/pglite/share/postgresql/timezone/Etc/GMT-5", start: 5191226, end: 5191340 }, { filename: "/tmp/pglite/share/postgresql/timezone/Etc/GMT-6", start: 5191340, end: 5191454 }, { filename: "/tmp/pglite/share/postgresql/timezone/Etc/GMT-7", start: 5191454, end: 5191568 }, { filename: "/tmp/pglite/share/postgresql/timezone/Etc/GMT-8", start: 5191568, end: 5191682 }, { filename: "/tmp/pglite/share/postgresql/timezone/Etc/GMT-9", start: 5191682, end: 5191796 }, { filename: "/tmp/pglite/share/postgresql/timezone/Etc/GMT0", start: 5191796, end: 5191907 }, { filename: "/tmp/pglite/share/postgresql/timezone/Etc/Greenwich", start: 5191907, end: 5192018 }, { filename: "/tmp/pglite/share/postgresql/timezone/Etc/UCT", start: 5192018, end: 5192129 }, { filename: "/tmp/pglite/share/postgresql/timezone/Etc/UTC", start: 5192129, end: 5192240 }, { filename: "/tmp/pglite/share/postgresql/timezone/Etc/Universal", start: 5192240, end: 5192351 }, { filename: "/tmp/pglite/share/postgresql/timezone/Etc/Zulu", start: 5192351, end: 5192462 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Amsterdam", start: 5192462, end: 5193565 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Andorra", start: 5193565, end: 5193954 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Astrakhan", start: 5193954, end: 5194680 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Athens", start: 5194680, end: 5195362 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Belfast", start: 5195362, end: 5196961 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Belgrade", start: 5196961, end: 5197439 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Berlin", start: 5197439, end: 5198144 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Bratislava", start: 5198144, end: 5198867 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Brussels", start: 5198867, end: 5199970 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Bucharest", start: 5199970, end: 5200631 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Budapest", start: 5200631, end: 5201397 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Busingen", start: 5201397, end: 5201894 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Chisinau", start: 5201894, end: 5202649 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Copenhagen", start: 5202649, end: 5203354 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Dublin", start: 5203354, end: 5204850 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Gibraltar", start: 5204850, end: 5206070 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Guernsey", start: 5206070, end: 5207669 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Helsinki", start: 5207669, end: 5208150 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Isle_of_Man", start: 5208150, end: 5209749 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Istanbul", start: 5209749, end: 5210949 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Jersey", start: 5210949, end: 5212548 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Kaliningrad", start: 5212548, end: 5213452 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Kiev", start: 5213452, end: 5214010 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Kirov", start: 5214010, end: 5214745 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Kyiv", start: 5214745, end: 5215303 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Lisbon", start: 5215303, end: 5216757 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Ljubljana", start: 5216757, end: 5217235 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/London", start: 5217235, end: 5218834 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Luxembourg", start: 5218834, end: 5219937 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Madrid", start: 5219937, end: 5220834 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Malta", start: 5220834, end: 5221762 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Mariehamn", start: 5221762, end: 5222243 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Minsk", start: 5222243, end: 5223051 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Monaco", start: 5223051, end: 5224156 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Moscow", start: 5224156, end: 5225064 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Nicosia", start: 5225064, end: 5225661 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Oslo", start: 5225661, end: 5226366 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Paris", start: 5226366, end: 5227471 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Podgorica", start: 5227471, end: 5227949 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Prague", start: 5227949, end: 5228672 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Riga", start: 5228672, end: 5229366 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Rome", start: 5229366, end: 5230313 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Samara", start: 5230313, end: 5231045 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/San_Marino", start: 5231045, end: 5231992 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Sarajevo", start: 5231992, end: 5232470 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Saratov", start: 5232470, end: 5233196 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Simferopol", start: 5233196, end: 5234061 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Skopje", start: 5234061, end: 5234539 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Sofia", start: 5234539, end: 5235131 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Stockholm", start: 5235131, end: 5235836 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Tallinn", start: 5235836, end: 5236511 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Tirane", start: 5236511, end: 5237115 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Tiraspol", start: 5237115, end: 5237870 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Ulyanovsk", start: 5237870, end: 5238630 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Uzhgorod", start: 5238630, end: 5239188 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Vaduz", start: 5239188, end: 5239685 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Vatican", start: 5239685, end: 5240632 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Vienna", start: 5240632, end: 5241290 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Vilnius", start: 5241290, end: 5241966 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Volgograd", start: 5241966, end: 5242719 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Warsaw", start: 5242719, end: 5243642 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Zagreb", start: 5243642, end: 5244120 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Zaporozhye", start: 5244120, end: 5244678 }, { filename: "/tmp/pglite/share/postgresql/timezone/Europe/Zurich", start: 5244678, end: 5245175 }, { filename: "/tmp/pglite/share/postgresql/timezone/Factory", start: 5245175, end: 5245288 }, { filename: "/tmp/pglite/share/postgresql/timezone/GB", start: 5245288, end: 5246887 }, { filename: "/tmp/pglite/share/postgresql/timezone/GB-Eire", start: 5246887, end: 5248486 }, { filename: "/tmp/pglite/share/postgresql/timezone/GMT", start: 5248486, end: 5248597 }, { filename: "/tmp/pglite/share/postgresql/timezone/GMT+0", start: 5248597, end: 5248708 }, { filename: "/tmp/pglite/share/postgresql/timezone/GMT-0", start: 5248708, end: 5248819 }, { filename: "/tmp/pglite/share/postgresql/timezone/GMT0", start: 5248819, end: 5248930 }, { filename: "/tmp/pglite/share/postgresql/timezone/Greenwich", start: 5248930, end: 5249041 }, { filename: "/tmp/pglite/share/postgresql/timezone/HST", start: 5249041, end: 5249153 }, { filename: "/tmp/pglite/share/postgresql/timezone/Hongkong", start: 5249153, end: 5249928 }, { filename: "/tmp/pglite/share/postgresql/timezone/Iceland", start: 5249928, end: 5250058 }, { filename: "/tmp/pglite/share/postgresql/timezone/Indian/Antananarivo", start: 5250058, end: 5250249 }, { filename: "/tmp/pglite/share/postgresql/timezone/Indian/Chagos", start: 5250249, end: 5250401 }, { filename: "/tmp/pglite/share/postgresql/timezone/Indian/Christmas", start: 5250401, end: 5250553 }, { filename: "/tmp/pglite/share/postgresql/timezone/Indian/Cocos", start: 5250553, end: 5250740 }, { filename: "/tmp/pglite/share/postgresql/timezone/Indian/Comoro", start: 5250740, end: 5250931 }, { filename: "/tmp/pglite/share/postgresql/timezone/Indian/Kerguelen", start: 5250931, end: 5251083 }, { filename: "/tmp/pglite/share/postgresql/timezone/Indian/Mahe", start: 5251083, end: 5251216 }, { filename: "/tmp/pglite/share/postgresql/timezone/Indian/Maldives", start: 5251216, end: 5251368 }, { filename: "/tmp/pglite/share/postgresql/timezone/Indian/Mauritius", start: 5251368, end: 5251547 }, { filename: "/tmp/pglite/share/postgresql/timezone/Indian/Mayotte", start: 5251547, end: 5251738 }, { filename: "/tmp/pglite/share/postgresql/timezone/Indian/Reunion", start: 5251738, end: 5251871 }, { filename: "/tmp/pglite/share/postgresql/timezone/Iran", start: 5251871, end: 5252683 }, { filename: "/tmp/pglite/share/postgresql/timezone/Israel", start: 5252683, end: 5253757 }, { filename: "/tmp/pglite/share/postgresql/timezone/Jamaica", start: 5253757, end: 5254096 }, { filename: "/tmp/pglite/share/postgresql/timezone/Japan", start: 5254096, end: 5254309 }, { filename: "/tmp/pglite/share/postgresql/timezone/Kwajalein", start: 5254309, end: 5254528 }, { filename: "/tmp/pglite/share/postgresql/timezone/Libya", start: 5254528, end: 5254959 }, { filename: "/tmp/pglite/share/postgresql/timezone/MET", start: 5254959, end: 5255580 }, { filename: "/tmp/pglite/share/postgresql/timezone/MST", start: 5255580, end: 5255691 }, { filename: "/tmp/pglite/share/postgresql/timezone/MST7MDT", start: 5255691, end: 5256642 }, { filename: "/tmp/pglite/share/postgresql/timezone/Mexico/BajaNorte", start: 5256642, end: 5257667 }, { filename: "/tmp/pglite/share/postgresql/timezone/Mexico/BajaSur", start: 5257667, end: 5258385 }, { filename: "/tmp/pglite/share/postgresql/timezone/Mexico/General", start: 5258385, end: 5259158 }, { filename: "/tmp/pglite/share/postgresql/timezone/NZ", start: 5259158, end: 5260201 }, { filename: "/tmp/pglite/share/postgresql/timezone/NZ-CHAT", start: 5260201, end: 5261009 }, { filename: "/tmp/pglite/share/postgresql/timezone/Navajo", start: 5261009, end: 5262051 }, { filename: "/tmp/pglite/share/postgresql/timezone/PRC", start: 5262051, end: 5262444 }, { filename: "/tmp/pglite/share/postgresql/timezone/PST8PDT", start: 5262444, end: 5263395 }, { filename: "/tmp/pglite/share/postgresql/timezone/Pacific/Apia", start: 5263395, end: 5263802 }, { filename: "/tmp/pglite/share/postgresql/timezone/Pacific/Auckland", start: 5263802, end: 5264845 }, { filename: "/tmp/pglite/share/postgresql/timezone/Pacific/Bougainville", start: 5264845, end: 5265046 }, { filename: "/tmp/pglite/share/postgresql/timezone/Pacific/Chatham", start: 5265046, end: 5265854 }, { filename: "/tmp/pglite/share/postgresql/timezone/Pacific/Chuuk", start: 5265854, end: 5266008 }, { filename: "/tmp/pglite/share/postgresql/timezone/Pacific/Easter", start: 5266008, end: 5267182 }, { filename: "/tmp/pglite/share/postgresql/timezone/Pacific/Efate", start: 5267182, end: 5267524 }, { filename: "/tmp/pglite/share/postgresql/timezone/Pacific/Enderbury", start: 5267524, end: 5267696 }, { filename: "/tmp/pglite/share/postgresql/timezone/Pacific/Fakaofo", start: 5267696, end: 5267849 }, { filename: "/tmp/pglite/share/postgresql/timezone/Pacific/Fiji", start: 5267849, end: 5268245 }, { filename: "/tmp/pglite/share/postgresql/timezone/Pacific/Funafuti", start: 5268245, end: 5268379 }, { filename: "/tmp/pglite/share/postgresql/timezone/Pacific/Galapagos", start: 5268379, end: 5268554 }, { filename: "/tmp/pglite/share/postgresql/timezone/Pacific/Gambier", start: 5268554, end: 5268686 }, { filename: "/tmp/pglite/share/postgresql/timezone/Pacific/Guadalcanal", start: 5268686, end: 5268820 }, { filename: "/tmp/pglite/share/postgresql/timezone/Pacific/Guam", start: 5268820, end: 5269170 }, { filename: "/tmp/pglite/share/postgresql/timezone/Pacific/Honolulu", start: 5269170, end: 5269391 }, { filename: "/tmp/pglite/share/postgresql/timezone/Pacific/Johnston", start: 5269391, end: 5269612 }, { filename: "/tmp/pglite/share/postgresql/timezone/Pacific/Kanton", start: 5269612, end: 5269784 }, { filename: "/tmp/pglite/share/postgresql/timezone/Pacific/Kiritimati", start: 5269784, end: 5269958 }, { filename: "/tmp/pglite/share/postgresql/timezone/Pacific/Kosrae", start: 5269958, end: 5270200 }, { filename: "/tmp/pglite/share/postgresql/timezone/Pacific/Kwajalein", start: 5270200, end: 5270419 }, { filename: "/tmp/pglite/share/postgresql/timezone/Pacific/Majuro", start: 5270419, end: 5270553 }, { filename: "/tmp/pglite/share/postgresql/timezone/Pacific/Marquesas", start: 5270553, end: 5270692 }, { filename: "/tmp/pglite/share/postgresql/timezone/Pacific/Midway", start: 5270692, end: 5270838 }, { filename: "/tmp/pglite/share/postgresql/timezone/Pacific/Nauru", start: 5270838, end: 5271021 }, { filename: "/tmp/pglite/share/postgresql/timezone/Pacific/Niue", start: 5271021, end: 5271175 }, { filename: "/tmp/pglite/share/postgresql/timezone/Pacific/Norfolk", start: 5271175, end: 5271422 }, { filename: "/tmp/pglite/share/postgresql/timezone/Pacific/Noumea", start: 5271422, end: 5271620 }, { filename: "/tmp/pglite/share/postgresql/timezone/Pacific/Pago_Pago", start: 5271620, end: 5271766 }, { filename: "/tmp/pglite/share/postgresql/timezone/Pacific/Palau", start: 5271766, end: 5271914 }, { filename: "/tmp/pglite/share/postgresql/timezone/Pacific/Pitcairn", start: 5271914, end: 5272067 }, { filename: "/tmp/pglite/share/postgresql/timezone/Pacific/Pohnpei", start: 5272067, end: 5272201 }, { filename: "/tmp/pglite/share/postgresql/timezone/Pacific/Ponape", start: 5272201, end: 5272335 }, { filename: "/tmp/pglite/share/postgresql/timezone/Pacific/Port_Moresby", start: 5272335, end: 5272489 }, { filename: "/tmp/pglite/share/postgresql/timezone/Pacific/Rarotonga", start: 5272489, end: 5272895 }, { filename: "/tmp/pglite/share/postgresql/timezone/Pacific/Saipan", start: 5272895, end: 5273245 }, { filename: "/tmp/pglite/share/postgresql/timezone/Pacific/Samoa", start: 5273245, end: 5273391 }, { filename: "/tmp/pglite/share/postgresql/timezone/Pacific/Tahiti", start: 5273391, end: 5273524 }, { filename: "/tmp/pglite/share/postgresql/timezone/Pacific/Tarawa", start: 5273524, end: 5273658 }, { filename: "/tmp/pglite/share/postgresql/timezone/Pacific/Tongatapu", start: 5273658, end: 5273895 }, { filename: "/tmp/pglite/share/postgresql/timezone/Pacific/Truk", start: 5273895, end: 5274049 }, { filename: "/tmp/pglite/share/postgresql/timezone/Pacific/Wake", start: 5274049, end: 5274183 }, { filename: "/tmp/pglite/share/postgresql/timezone/Pacific/Wallis", start: 5274183, end: 5274317 }, { filename: "/tmp/pglite/share/postgresql/timezone/Pacific/Yap", start: 5274317, end: 5274471 }, { filename: "/tmp/pglite/share/postgresql/timezone/Poland", start: 5274471, end: 5275394 }, { filename: "/tmp/pglite/share/postgresql/timezone/Portugal", start: 5275394, end: 5276848 }, { filename: "/tmp/pglite/share/postgresql/timezone/ROC", start: 5276848, end: 5277359 }, { filename: "/tmp/pglite/share/postgresql/timezone/ROK", start: 5277359, end: 5277774 }, { filename: "/tmp/pglite/share/postgresql/timezone/Singapore", start: 5277774, end: 5278030 }, { filename: "/tmp/pglite/share/postgresql/timezone/Turkey", start: 5278030, end: 5279230 }, { filename: "/tmp/pglite/share/postgresql/timezone/UCT", start: 5279230, end: 5279341 }, { filename: "/tmp/pglite/share/postgresql/timezone/US/Alaska", start: 5279341, end: 5280318 }, { filename: "/tmp/pglite/share/postgresql/timezone/US/Aleutian", start: 5280318, end: 5281287 }, { filename: "/tmp/pglite/share/postgresql/timezone/US/Arizona", start: 5281287, end: 5281527 }, { filename: "/tmp/pglite/share/postgresql/timezone/US/Central", start: 5281527, end: 5283281 }, { filename: "/tmp/pglite/share/postgresql/timezone/US/East-Indiana", start: 5283281, end: 5283812 }, { filename: "/tmp/pglite/share/postgresql/timezone/US/Eastern", start: 5283812, end: 5285556 }, { filename: "/tmp/pglite/share/postgresql/timezone/US/Hawaii", start: 5285556, end: 5285777 }, { filename: "/tmp/pglite/share/postgresql/timezone/US/Indiana-Starke", start: 5285777, end: 5286793 }, { filename: "/tmp/pglite/share/postgresql/timezone/US/Michigan", start: 5286793, end: 5287692 }, { filename: "/tmp/pglite/share/postgresql/timezone/US/Mountain", start: 5287692, end: 5288734 }, { filename: "/tmp/pglite/share/postgresql/timezone/US/Pacific", start: 5288734, end: 5290028 }, { filename: "/tmp/pglite/share/postgresql/timezone/US/Samoa", start: 5290028, end: 5290174 }, { filename: "/tmp/pglite/share/postgresql/timezone/UTC", start: 5290174, end: 5290285 }, { filename: "/tmp/pglite/share/postgresql/timezone/Universal", start: 5290285, end: 5290396 }, { filename: "/tmp/pglite/share/postgresql/timezone/W-SU", start: 5290396, end: 5291304 }, { filename: "/tmp/pglite/share/postgresql/timezone/WET", start: 5291304, end: 5291798 }, { filename: "/tmp/pglite/share/postgresql/timezone/Zulu", start: 5291798, end: 5291909 }, { filename: "/tmp/pglite/share/postgresql/timezonesets/Africa.txt", start: 5291909, end: 5298882 }, { filename: "/tmp/pglite/share/postgresql/timezonesets/America.txt", start: 5298882, end: 5309889 }, { filename: "/tmp/pglite/share/postgresql/timezonesets/Antarctica.txt", start: 5309889, end: 5311023 }, { filename: "/tmp/pglite/share/postgresql/timezonesets/Asia.txt", start: 5311023, end: 5319334 }, { filename: "/tmp/pglite/share/postgresql/timezonesets/Atlantic.txt", start: 5319334, end: 5322867 }, { filename: "/tmp/pglite/share/postgresql/timezonesets/Australia", start: 5322867, end: 5324002 }, { filename: "/tmp/pglite/share/postgresql/timezonesets/Australia.txt", start: 5324002, end: 5327386 }, { filename: "/tmp/pglite/share/postgresql/timezonesets/Default", start: 5327386, end: 5354636 }, { filename: "/tmp/pglite/share/postgresql/timezonesets/Etc.txt", start: 5354636, end: 5355886 }, { filename: "/tmp/pglite/share/postgresql/timezonesets/Europe.txt", start: 5355886, end: 5364668 }, { filename: "/tmp/pglite/share/postgresql/timezonesets/India", start: 5364668, end: 5365261 }, { filename: "/tmp/pglite/share/postgresql/timezonesets/Indian.txt", start: 5365261, end: 5366522 }, { filename: "/tmp/pglite/share/postgresql/timezonesets/Pacific.txt", start: 5366522, end: 5370290 }, { filename: "/tmp/pglite/share/postgresql/tsearch_data/danish.stop", start: 5370290, end: 5370714 }, { filename: "/tmp/pglite/share/postgresql/tsearch_data/dutch.stop", start: 5370714, end: 5371167 }, { filename: "/tmp/pglite/share/postgresql/tsearch_data/english.stop", start: 5371167, end: 5371789 }, { filename: "/tmp/pglite/share/postgresql/tsearch_data/finnish.stop", start: 5371789, end: 5373368 }, { filename: "/tmp/pglite/share/postgresql/tsearch_data/french.stop", start: 5373368, end: 5374173 }, { filename: "/tmp/pglite/share/postgresql/tsearch_data/german.stop", start: 5374173, end: 5375522 }, { filename: "/tmp/pglite/share/postgresql/tsearch_data/hungarian.stop", start: 5375522, end: 5376749 }, { filename: "/tmp/pglite/share/postgresql/tsearch_data/hunspell_sample.affix", start: 5376749, end: 5376992 }, { filename: "/tmp/pglite/share/postgresql/tsearch_data/hunspell_sample_long.affix", start: 5376992, end: 5377625 }, { filename: "/tmp/pglite/share/postgresql/tsearch_data/hunspell_sample_long.dict", start: 5377625, end: 5377723 }, { filename: "/tmp/pglite/share/postgresql/tsearch_data/hunspell_sample_num.affix", start: 5377723, end: 5378185 }, { filename: "/tmp/pglite/share/postgresql/tsearch_data/hunspell_sample_num.dict", start: 5378185, end: 5378314 }, { filename: "/tmp/pglite/share/postgresql/tsearch_data/ispell_sample.affix", start: 5378314, end: 5378779 }, { filename: "/tmp/pglite/share/postgresql/tsearch_data/ispell_sample.dict", start: 5378779, end: 5378860 }, { filename: "/tmp/pglite/share/postgresql/tsearch_data/italian.stop", start: 5378860, end: 5380514 }, { filename: "/tmp/pglite/share/postgresql/tsearch_data/nepali.stop", start: 5380514, end: 5384775 }, { filename: "/tmp/pglite/share/postgresql/tsearch_data/norwegian.stop", start: 5384775, end: 5385626 }, { filename: "/tmp/pglite/share/postgresql/tsearch_data/portuguese.stop", start: 5385626, end: 5386893 }, { filename: "/tmp/pglite/share/postgresql/tsearch_data/russian.stop", start: 5386893, end: 5388128 }, { filename: "/tmp/pglite/share/postgresql/tsearch_data/spanish.stop", start: 5388128, end: 5390306 }, { filename: "/tmp/pglite/share/postgresql/tsearch_data/swedish.stop", start: 5390306, end: 5390865 }, { filename: "/tmp/pglite/share/postgresql/tsearch_data/synonym_sample.syn", start: 5390865, end: 5390938 }, { filename: "/tmp/pglite/share/postgresql/tsearch_data/thesaurus_sample.ths", start: 5390938, end: 5391411 }, { filename: "/tmp/pglite/share/postgresql/tsearch_data/turkish.stop", start: 5391411, end: 5391671 }, { filename: "/tmp/pglite/share/postgresql/tsearch_data/unaccent.rules", start: 5391671, end: 5401610 }, { filename: "/tmp/pglite/share/postgresql/tsearch_data/xsyn_sample.rules", start: 5401610, end: 5401749 }], remote_package_size: 5401749 });
    })();
    var moduleOverrides = Object.assign({}, Module), arguments_ = [], thisProgram = "./this.program", quit_ = (e, t) => {
      throw t;
    }, scriptDirectory = "";
    function locateFile(e) {
      return Module.locateFile ? Module.locateFile(e, scriptDirectory) : scriptDirectory + e;
    }
    var readAsync, readBinary;
    if (ENVIRONMENT_IS_NODE) {
      var fs = require("fs"), nodePath = require("path");
      import.meta.url.startsWith("data:") || (scriptDirectory = nodePath.dirname(require("url").fileURLToPath(import.meta.url)) + "/"), readBinary = (e) => {
        e = isFileURI(e) ? new URL(e) : e;
        var t = fs.readFileSync(e);
        return t;
      }, readAsync = async (e, t = true) => {
        e = isFileURI(e) ? new URL(e) : e;
        var r2 = fs.readFileSync(e, t ? void 0 : "utf8");
        return r2;
      }, !Module.thisProgram && process.argv.length > 1 && (thisProgram = process.argv[1].replace(/\\/g, "/")), arguments_ = process.argv.slice(2), quit_ = (e, t) => {
        throw process.exitCode = e, t;
      };
    } else (ENVIRONMENT_IS_WEB || ENVIRONMENT_IS_WORKER) && (ENVIRONMENT_IS_WORKER ? scriptDirectory = self.location.href : typeof document < "u" && document.currentScript && (scriptDirectory = document.currentScript.src), _scriptName && (scriptDirectory = _scriptName), scriptDirectory.startsWith("blob:") ? scriptDirectory = "" : scriptDirectory = scriptDirectory.substr(0, scriptDirectory.replace(/[?#].*/, "").lastIndexOf("/") + 1), readAsync = async (e) => {
      var t = await fetch(e, { credentials: "same-origin" });
      if (t.ok) return t.arrayBuffer();
      throw new Error(t.status + " : " + t.url);
    });
    var out = Module.print || console.log.bind(console), err = Module.printErr || console.error.bind(console);
    Object.assign(Module, moduleOverrides), moduleOverrides = null, Module.arguments && (arguments_ = Module.arguments), Module.thisProgram && (thisProgram = Module.thisProgram);
    var dynamicLibraries = Module.dynamicLibraries || [], wasmBinary = Module.wasmBinary;
    function intArrayFromBase64(e) {
      if (typeof ENVIRONMENT_IS_NODE < "u" && ENVIRONMENT_IS_NODE) {
        var t = Buffer.from(e, "base64");
        return new Uint8Array(t.buffer, t.byteOffset, t.length);
      }
      for (var r2 = atob(e), a2 = new Uint8Array(r2.length), o4 = 0; o4 < r2.length; ++o4) a2[o4] = r2.charCodeAt(o4);
      return a2;
    }
    var wasmMemory, ABORT = false, EXITSTATUS;
    function assert(e, t) {
      e || abort(t);
    }
    var HEAP8, HEAPU8, HEAP16, HEAPU16, HEAP32, HEAPU32, HEAPF32, HEAP64, HEAPU64, HEAPF64;
    function updateMemoryViews() {
      var e = wasmMemory.buffer;
      Module.HEAP8 = HEAP8 = new Int8Array(e), Module.HEAP16 = HEAP16 = new Int16Array(e), Module.HEAPU8 = HEAPU8 = new Uint8Array(e), Module.HEAPU16 = HEAPU16 = new Uint16Array(e), Module.HEAP32 = HEAP32 = new Int32Array(e), Module.HEAPU32 = HEAPU32 = new Uint32Array(e), Module.HEAPF32 = HEAPF32 = new Float32Array(e), Module.HEAPF64 = HEAPF64 = new Float64Array(e), Module.HEAP64 = HEAP64 = new BigInt64Array(e), Module.HEAPU64 = HEAPU64 = new BigUint64Array(e);
    }
    if (Module.wasmMemory) wasmMemory = Module.wasmMemory;
    else {
      var INITIAL_MEMORY = Module.INITIAL_MEMORY || 134217728;
      wasmMemory = new WebAssembly.Memory({ initial: INITIAL_MEMORY / 65536, maximum: 32768 });
    }
    updateMemoryViews();
    var __ATPRERUN__ = [], __ATINIT__ = [], __ATMAIN__ = [], __ATPOSTRUN__ = [], __RELOC_FUNCS__ = [], runtimeInitialized = false;
    function preRun() {
      if (Module.preRun) for (typeof Module.preRun == "function" && (Module.preRun = [Module.preRun]); Module.preRun.length; ) addOnPreRun(Module.preRun.shift());
      callRuntimeCallbacks(__ATPRERUN__);
    }
    function initRuntime() {
      runtimeInitialized = true, callRuntimeCallbacks(__RELOC_FUNCS__), !Module.noFSInit && !FS.initialized && FS.init(), FS.ignorePermissions = false, TTY.init(), SOCKFS.root = FS.mount(SOCKFS, {}, null), PIPEFS.root = FS.mount(PIPEFS, {}, null), callRuntimeCallbacks(__ATINIT__);
    }
    function preMain() {
      callRuntimeCallbacks(__ATMAIN__);
    }
    function postRun() {
      if (Module.postRun) for (typeof Module.postRun == "function" && (Module.postRun = [Module.postRun]); Module.postRun.length; ) addOnPostRun(Module.postRun.shift());
      callRuntimeCallbacks(__ATPOSTRUN__);
    }
    function addOnPreRun(e) {
      __ATPRERUN__.unshift(e);
    }
    function addOnInit(e) {
      __ATINIT__.unshift(e);
    }
    function addOnPostRun(e) {
      __ATPOSTRUN__.unshift(e);
    }
    var runDependencies = 0, dependenciesFulfilled = null;
    function getUniqueRunDependency(e) {
      return e;
    }
    function addRunDependency(e) {
      runDependencies++, Module.monitorRunDependencies?.(runDependencies);
    }
    function removeRunDependency(e) {
      if (runDependencies--, Module.monitorRunDependencies?.(runDependencies), runDependencies == 0 && dependenciesFulfilled) {
        var t = dependenciesFulfilled;
        dependenciesFulfilled = null, t();
      }
    }
    function abort(e) {
      Module.onAbort?.(e), e = "Aborted(" + e + ")", err(e), ABORT = true, e += ". Build with -sASSERTIONS for more info.";
      var t = new WebAssembly.RuntimeError(e);
      throw readyPromiseReject(t), t;
    }
    var dataURIPrefix = "data:application/octet-stream;base64,", isDataURI = (e) => e.startsWith(dataURIPrefix), isFileURI = (e) => e.startsWith("file://");
    function findWasmBinary() {
      if (Module.locateFile) {
        var e = "postgres.wasm";
        return isDataURI(e) ? e : locateFile(e);
      }
      return new URL("postgres.wasm", import.meta.url).href;
    }
    var wasmBinaryFile;
    function getBinarySync(e) {
      if (e == wasmBinaryFile && wasmBinary) return new Uint8Array(wasmBinary);
      if (readBinary) return readBinary(e);
      throw "both async and sync fetching of the wasm failed";
    }
    async function getWasmBinary(e) {
      if (!wasmBinary) try {
        var t = await readAsync(e);
        return new Uint8Array(t);
      } catch {
      }
      return getBinarySync(e);
    }
    async function instantiateArrayBuffer(e, t) {
      try {
        var r2 = await getWasmBinary(e), a2 = await WebAssembly.instantiate(r2, t);
        return a2;
      } catch (o4) {
        err(`failed to asynchronously prepare wasm: ${o4}`), abort(o4);
      }
    }
    async function instantiateAsync(e, t, r2) {
      if (!e && typeof WebAssembly.instantiateStreaming == "function" && !isDataURI(t) && !ENVIRONMENT_IS_NODE && typeof fetch == "function") try {
        var a2 = fetch(t, { credentials: "same-origin" }), o4 = await WebAssembly.instantiateStreaming(a2, r2);
        return o4;
      } catch (s4) {
        err(`wasm streaming compile failed: ${s4}`), err("falling back to ArrayBuffer instantiation");
      }
      return instantiateArrayBuffer(t, r2);
    }
    function getWasmImports() {
      return { env: wasmImports, wasi_snapshot_preview1: wasmImports, "GOT.mem": new Proxy(wasmImports, GOTHandler), "GOT.func": new Proxy(wasmImports, GOTHandler) };
    }
    async function createWasm() {
      function e(o4, s4) {
        wasmExports = o4.exports, wasmExports = relocateExports(wasmExports, 16777216);
        var l4 = getDylinkMetadata(s4);
        return l4.neededDynlibs && (dynamicLibraries = l4.neededDynlibs.concat(dynamicLibraries)), mergeLibSymbols(wasmExports, "main"), LDSO.init(), loadDylibs(), addOnInit(wasmExports.__wasm_call_ctors), __RELOC_FUNCS__.push(wasmExports.__wasm_apply_data_relocs), removeRunDependency("wasm-instantiate"), wasmExports;
      }
      addRunDependency("wasm-instantiate");
      function t(o4) {
        e(o4.instance, o4.module);
      }
      var r2 = getWasmImports();
      if (Module.instantiateWasm) try {
        return Module.instantiateWasm(r2, e);
      } catch (o4) {
        err(`Module.instantiateWasm callback failed with error: ${o4}`), readyPromiseReject(o4);
      }
      wasmBinaryFile ?? (wasmBinaryFile = findWasmBinary());
      try {
        var a2 = await instantiateAsync(wasmBinary, wasmBinaryFile, r2);
        return t(a2), a2;
      } catch (o4) {
        readyPromiseReject(o4);
        return;
      }
    }
    var ASM_CONSTS = { 18792944: (e) => {
      Module.is_worker = typeof WorkerGlobalScope < "u" && self instanceof WorkerGlobalScope, Module.FD_BUFFER_MAX = e, Module.emscripten_copy_to = console.warn;
    }, 18793117: () => {
      Module.postMessage = function(t) {
        console.log("# 1252: onCustomMessage:", __FILE__, t);
      };
    }, 18793242: () => {
      if (Module.is_worker) {
        let t = function(r2) {
          console.log("onCustomMessage:", r2);
        };
        var e = t;
        Module.onCustomMessage = t;
      } else Module.postMessage = function(r2) {
        switch (r2.type) {
          case "raw": {
            stringToUTF8(r2.data, shm_rawinput, Module.FD_BUFFER_MAX);
            break;
          }
          case "stdin": {
            stringToUTF8(r2.data, 1, Module.FD_BUFFER_MAX);
            break;
          }
          case "rcon": {
            stringToUTF8(r2.data, shm_rcon, Module.FD_BUFFER_MAX);
            break;
          }
          default:
            console.warn("custom_postMessage?", r2);
        }
      };
    } };
    function is_web_env() {
      try {
        if (window) return 1;
      } catch {
        return 0;
      }
    }
    is_web_env.sig = "i";
    class ExitStatus {
      constructor(t) {
        P(this, "name", "ExitStatus");
        this.message = `Program terminated with exit(${t})`, this.status = t;
      }
    }
    var GOT = {}, currentModuleWeakSymbols = /* @__PURE__ */ new Set([]), GOTHandler = { get(e, t) {
      var r2 = GOT[t];
      return r2 || (r2 = GOT[t] = new WebAssembly.Global({ value: "i32", mutable: true })), currentModuleWeakSymbols.has(t) || (r2.required = true), r2;
    } }, callRuntimeCallbacks = (e) => {
      for (; e.length > 0; ) e.shift()(Module);
    }, UTF8Decoder = typeof TextDecoder < "u" ? new TextDecoder() : void 0, UTF8ArrayToString = (e, t = 0, r2 = NaN) => {
      for (var a2 = t + r2, o4 = t; e[o4] && !(o4 >= a2); ) ++o4;
      if (o4 - t > 16 && e.buffer && UTF8Decoder) return UTF8Decoder.decode(e.subarray(t, o4));
      for (var s4 = ""; t < o4; ) {
        var l4 = e[t++];
        if (!(l4 & 128)) {
          s4 += String.fromCharCode(l4);
          continue;
        }
        var n3 = e[t++] & 63;
        if ((l4 & 224) == 192) {
          s4 += String.fromCharCode((l4 & 31) << 6 | n3);
          continue;
        }
        var _3 = e[t++] & 63;
        if ((l4 & 240) == 224 ? l4 = (l4 & 15) << 12 | n3 << 6 | _3 : l4 = (l4 & 7) << 18 | n3 << 12 | _3 << 6 | e[t++] & 63, l4 < 65536) s4 += String.fromCharCode(l4);
        else {
          var m4 = l4 - 65536;
          s4 += String.fromCharCode(55296 | m4 >> 10, 56320 | m4 & 1023);
        }
      }
      return s4;
    }, getDylinkMetadata = (e) => {
      var t = 0, r2 = 0;
      function a2() {
        return e[t++];
      }
      function o4() {
        for (var P4 = 0, U3 = 1; ; ) {
          var A2 = e[t++];
          if (P4 += (A2 & 127) * U3, U3 *= 128, !(A2 & 128)) break;
        }
        return P4;
      }
      function s4() {
        var P4 = o4();
        return t += P4, UTF8ArrayToString(e, t - P4, P4);
      }
      function l4(P4, U3) {
        if (P4) throw new Error(U3);
      }
      var n3 = "dylink.0";
      if (e instanceof WebAssembly.Module) {
        var _3 = WebAssembly.Module.customSections(e, n3);
        _3.length === 0 && (n3 = "dylink", _3 = WebAssembly.Module.customSections(e, n3)), l4(_3.length === 0, "need dylink section"), e = new Uint8Array(_3[0]), r2 = e.length;
      } else {
        var m4 = new Uint32Array(new Uint8Array(e.subarray(0, 24)).buffer), p3 = m4[0] == 1836278016;
        l4(!p3, "need to see wasm magic number"), l4(e[8] !== 0, "need the dylink section to be first"), t = 9;
        var d2 = o4();
        r2 = t + d2, n3 = s4();
      }
      var g6 = { neededDynlibs: [], tlsExports: /* @__PURE__ */ new Set(), weakImports: /* @__PURE__ */ new Set() };
      if (n3 == "dylink") {
        g6.memorySize = o4(), g6.memoryAlign = o4(), g6.tableSize = o4(), g6.tableAlign = o4();
        for (var c2 = o4(), f3 = 0; f3 < c2; ++f3) {
          var u3 = s4();
          g6.neededDynlibs.push(u3);
        }
      } else {
        l4(n3 !== "dylink.0");
        for (var w4 = 1, h3 = 2, S3 = 3, M3 = 4, y3 = 256, x5 = 3, E2 = 1; t < r2; ) {
          var b4 = a2(), T3 = o4();
          if (b4 === w4) g6.memorySize = o4(), g6.memoryAlign = o4(), g6.tableSize = o4(), g6.tableAlign = o4();
          else if (b4 === h3) for (var c2 = o4(), f3 = 0; f3 < c2; ++f3) u3 = s4(), g6.neededDynlibs.push(u3);
          else if (b4 === S3) for (var D4 = o4(); D4--; ) {
            var X2 = s4(), R4 = o4();
            R4 & y3 && g6.tlsExports.add(X2);
          }
          else if (b4 === M3) for (var D4 = o4(); D4--; ) {
            var z3 = s4(), X2 = s4(), R4 = o4();
            (R4 & x5) == E2 && g6.weakImports.add(X2);
          }
          else t += T3;
        }
      }
      return g6;
    };
    function getValue(e, t = "i8") {
      switch (t.endsWith("*") && (t = "*"), t) {
        case "i1":
          return HEAP8[e];
        case "i8":
          return HEAP8[e];
        case "i16":
          return HEAP16[e >> 1];
        case "i32":
          return HEAP32[e >> 2];
        case "i64":
          return HEAP64[e >> 3];
        case "float":
          return HEAPF32[e >> 2];
        case "double":
          return HEAPF64[e >> 3];
        case "*":
          return HEAPU32[e >> 2];
        default:
          abort(`invalid type for getValue: ${t}`);
      }
    }
    var newDSO = (e, t, r2) => {
      var a2 = { refcount: 1 / 0, name: e, exports: r2, global: true };
      return LDSO.loadedLibsByName[e] = a2, t != null && (LDSO.loadedLibsByHandle[t] = a2), a2;
    }, LDSO = { loadedLibsByName: {}, loadedLibsByHandle: {}, init() {
      newDSO("__main__", 0, wasmImports);
    } }, ___heap_base = 23144432, alignMemory = (e, t) => Math.ceil(e / t) * t, getMemory = (e) => {
      if (runtimeInitialized) return _calloc(e, 1);
      var t = ___heap_base, r2 = t + alignMemory(e, 16);
      return ___heap_base = r2, GOT.__heap_base.value = r2, t;
    }, isInternalSym = (e) => ["__cpp_exception", "__c_longjmp", "__wasm_apply_data_relocs", "__dso_handle", "__tls_size", "__tls_align", "__set_stack_limits", "_emscripten_tls_init", "__wasm_init_tls", "__wasm_call_ctors", "__start_em_asm", "__stop_em_asm", "__start_em_js", "__stop_em_js"].includes(e) || e.startsWith("__em_js__"), uleb128Encode = (e, t) => {
      e < 128 ? t.push(e) : t.push(e % 128 | 128, e >> 7);
    }, sigToWasmTypes = (e) => {
      for (var t = { i: "i32", j: "i64", f: "f32", d: "f64", e: "externref", p: "i32" }, r2 = { parameters: [], results: e[0] == "v" ? [] : [t[e[0]]] }, a2 = 1; a2 < e.length; ++a2) r2.parameters.push(t[e[a2]]);
      return r2;
    }, generateFuncType = (e, t) => {
      var r2 = e.slice(0, 1), a2 = e.slice(1), o4 = { i: 127, p: 127, j: 126, f: 125, d: 124, e: 111 };
      t.push(96), uleb128Encode(a2.length, t);
      for (var s4 = 0; s4 < a2.length; ++s4) t.push(o4[a2[s4]]);
      r2 == "v" ? t.push(0) : t.push(1, o4[r2]);
    }, convertJsFunctionToWasm = (e, t) => {
      if (typeof WebAssembly.Function == "function") return new WebAssembly.Function(sigToWasmTypes(t), e);
      var r2 = [1];
      generateFuncType(t, r2);
      var a2 = [0, 97, 115, 109, 1, 0, 0, 0, 1];
      uleb128Encode(r2.length, a2), a2.push(...r2), a2.push(2, 7, 1, 1, 101, 1, 102, 0, 0, 7, 5, 1, 1, 102, 0, 0);
      var o4 = new WebAssembly.Module(new Uint8Array(a2)), s4 = new WebAssembly.Instance(o4, { e: { f: e } }), l4 = s4.exports.f;
      return l4;
    }, wasmTableMirror = [], wasmTable = new WebAssembly.Table({ initial: 5360, element: "anyfunc" }), getWasmTableEntry = (e) => {
      var t = wasmTableMirror[e];
      return t || (e >= wasmTableMirror.length && (wasmTableMirror.length = e + 1), wasmTableMirror[e] = t = wasmTable.get(e)), t;
    }, updateTableMap = (e, t) => {
      if (functionsInTableMap) for (var r2 = e; r2 < e + t; r2++) {
        var a2 = getWasmTableEntry(r2);
        a2 && functionsInTableMap.set(a2, r2);
      }
    }, functionsInTableMap, getFunctionAddress = (e) => (functionsInTableMap || (functionsInTableMap = /* @__PURE__ */ new WeakMap(), updateTableMap(0, wasmTable.length)), functionsInTableMap.get(e) || 0), freeTableIndexes = [], getEmptyTableSlot = () => {
      if (freeTableIndexes.length) return freeTableIndexes.pop();
      try {
        wasmTable.grow(1);
      } catch (e) {
        throw e instanceof RangeError ? "Unable to grow wasm table. Set ALLOW_TABLE_GROWTH." : e;
      }
      return wasmTable.length - 1;
    }, setWasmTableEntry = (e, t) => {
      wasmTable.set(e, t), wasmTableMirror[e] = wasmTable.get(e);
    }, addFunction = (e, t) => {
      var r2 = getFunctionAddress(e);
      if (r2) return r2;
      var a2 = getEmptyTableSlot();
      try {
        setWasmTableEntry(a2, e);
      } catch (s4) {
        if (!(s4 instanceof TypeError)) throw s4;
        var o4 = convertJsFunctionToWasm(e, t);
        setWasmTableEntry(a2, o4);
      }
      return functionsInTableMap.set(e, a2), a2;
    }, updateGOT = (e, t) => {
      for (var r2 in e) if (!isInternalSym(r2)) {
        var a2 = e[r2];
        GOT[r2] || (GOT[r2] = new WebAssembly.Global({ value: "i32", mutable: true })), (t || GOT[r2].value == 0) && (typeof a2 == "function" ? GOT[r2].value = addFunction(a2) : typeof a2 == "number" ? GOT[r2].value = a2 : err(`unhandled export type for '${r2}': ${typeof a2}`));
      }
    }, relocateExports = (e, t, r2) => {
      var a2 = {};
      for (var o4 in e) {
        var s4 = e[o4];
        typeof s4 == "object" && (s4 = s4.value), typeof s4 == "number" && (s4 += t), a2[o4] = s4;
      }
      return updateGOT(a2, r2), a2;
    }, isSymbolDefined = (e) => {
      var t = wasmImports[e];
      return !(!t || t.stub);
    }, dynCall = (e, t, r2 = []) => {
      var a2 = getWasmTableEntry(t)(...r2);
      return a2;
    }, stackSave = () => _emscripten_stack_get_current(), stackRestore = (e) => __emscripten_stack_restore(e), createInvokeFunction = (e) => (t, ...r2) => {
      var a2 = stackSave();
      try {
        return dynCall(e, t, r2);
      } catch (o4) {
        if (stackRestore(a2), o4 !== o4 + 0) throw o4;
        if (_setThrew(1, 0), e[0] == "j") return 0n;
      }
    }, resolveGlobalSymbol = (e, t = false) => {
      var r2;
      return isSymbolDefined(e) ? r2 = wasmImports[e] : e.startsWith("invoke_") && (r2 = wasmImports[e] = createInvokeFunction(e.split("_")[1])), { sym: r2, name: e };
    }, UTF8ToString = (e, t) => e ? UTF8ArrayToString(HEAPU8, e, t) : "", loadWebAssemblyModule = (binary, flags, libName, localScope, handle) => {
      var metadata = getDylinkMetadata(binary);
      currentModuleWeakSymbols = metadata.weakImports;
      function loadModule() {
        var firstLoad = !handle || !HEAP8[handle + 8];
        if (firstLoad) {
          var memAlign = Math.pow(2, metadata.memoryAlign), memoryBase = metadata.memorySize ? alignMemory(getMemory(metadata.memorySize + memAlign), memAlign) : 0, tableBase = metadata.tableSize ? wasmTable.length : 0;
          handle && (HEAP8[handle + 8] = 1, HEAPU32[handle + 12 >> 2] = memoryBase, HEAP32[handle + 16 >> 2] = metadata.memorySize, HEAPU32[handle + 20 >> 2] = tableBase, HEAP32[handle + 24 >> 2] = metadata.tableSize);
        } else memoryBase = HEAPU32[handle + 12 >> 2], tableBase = HEAPU32[handle + 20 >> 2];
        var tableGrowthNeeded = tableBase + metadata.tableSize - wasmTable.length;
        tableGrowthNeeded > 0 && wasmTable.grow(tableGrowthNeeded);
        var moduleExports;
        function resolveSymbol(e) {
          var t = resolveGlobalSymbol(e).sym;
          return !t && localScope && (t = localScope[e]), t || (t = moduleExports[e]), t;
        }
        var proxyHandler = { get(e, t) {
          switch (t) {
            case "__memory_base":
              return memoryBase;
            case "__table_base":
              return tableBase;
          }
          if (t in wasmImports && !wasmImports[t].stub) return wasmImports[t];
          if (!(t in e)) {
            var r2;
            e[t] = (...a2) => (r2 || (r2 = resolveSymbol(t)), r2(...a2));
          }
          return e[t];
        } }, proxy = new Proxy({}, proxyHandler), info = { "GOT.mem": new Proxy({}, GOTHandler), "GOT.func": new Proxy({}, GOTHandler), env: proxy, wasi_snapshot_preview1: proxy };
        function postInstantiation(module, instance) {
          updateTableMap(tableBase, metadata.tableSize), moduleExports = relocateExports(instance.exports, memoryBase), flags.allowUndefined || reportUndefinedSymbols();
          function addEmAsm(addr, body) {
            for (var args = [], arity = 0; arity < 16 && body.indexOf("$" + arity) != -1; arity++) args.push("$" + arity);
            args = args.join(",");
            var func = `(${args}) => { ${body} };`;
            ASM_CONSTS[start] = eval(func);
          }
          if ("__start_em_asm" in moduleExports) for (var start = moduleExports.__start_em_asm, stop = moduleExports.__stop_em_asm; start < stop; ) {
            var jsString = UTF8ToString(start);
            addEmAsm(start, jsString), start = HEAPU8.indexOf(0, start) + 1;
          }
          function addEmJs(name, cSig, body) {
            var jsArgs = [];
            if (cSig = cSig.slice(1, -1), cSig != "void") {
              cSig = cSig.split(",");
              for (var i in cSig) {
                var jsArg = cSig[i].split(" ").pop();
                jsArgs.push(jsArg.replaceAll("*", ""));
              }
            }
            var func = `(${jsArgs}) => ${body};`;
            moduleExports[name] = eval(func);
          }
          for (var name in moduleExports) if (name.startsWith("__em_js__")) {
            var start = moduleExports[name], jsString = UTF8ToString(start), parts = jsString.split("<::>");
            addEmJs(name.replace("__em_js__", ""), parts[0], parts[1]), delete moduleExports[name];
          }
          var applyRelocs = moduleExports.__wasm_apply_data_relocs;
          applyRelocs && (runtimeInitialized ? applyRelocs() : __RELOC_FUNCS__.push(applyRelocs));
          var init = moduleExports.__wasm_call_ctors;
          return init && (runtimeInitialized ? init() : __ATINIT__.push(init)), moduleExports;
        }
        if (flags.loadAsync) {
          if (binary instanceof WebAssembly.Module) {
            var instance = new WebAssembly.Instance(binary, info);
            return Promise.resolve(postInstantiation(binary, instance));
          }
          return WebAssembly.instantiate(binary, info).then((e) => postInstantiation(e.module, e.instance));
        }
        var module = binary instanceof WebAssembly.Module ? binary : new WebAssembly.Module(binary), instance = new WebAssembly.Instance(module, info);
        return postInstantiation(module, instance);
      }
      return flags.loadAsync ? metadata.neededDynlibs.reduce((e, t) => e.then(() => loadDynamicLibrary(t, flags, localScope)), Promise.resolve()).then(loadModule) : (metadata.neededDynlibs.forEach((e) => loadDynamicLibrary(e, flags, localScope)), loadModule());
    }, mergeLibSymbols = (e, t) => {
      for (var [r2, a2] of Object.entries(e)) {
        let o4 = (l4) => {
          isSymbolDefined(l4) || (wasmImports[l4] = a2);
        };
        o4(r2);
        let s4 = "__main_argc_argv";
        r2 == "main" && o4(s4), r2 == s4 && o4("main");
      }
    }, asyncLoad = async (e) => {
      var t = await readAsync(e);
      return new Uint8Array(t);
    }, preloadPlugins = Module.preloadPlugins || [], registerWasmPlugin = () => {
      var e = { promiseChainEnd: Promise.resolve(), canHandle: (t) => !Module.noWasmDecoding && t.endsWith(".so"), handle: (t, r2, a2, o4) => {
        e.promiseChainEnd = e.promiseChainEnd.then(() => loadWebAssemblyModule(t, { loadAsync: true, nodelete: true }, r2, {})).then((s4) => {
          preloadedWasm[r2] = s4, a2(t);
        }, (s4) => {
          err(`failed to instantiate wasm: ${r2}: ${s4}`), o4();
        });
      } };
      preloadPlugins.push(e);
    }, preloadedWasm = {};
    function loadDynamicLibrary(e, t = { global: true, nodelete: true }, r2, a2) {
      var o4 = LDSO.loadedLibsByName[e];
      if (o4) return t.global ? o4.global || (o4.global = true, mergeLibSymbols(o4.exports, e)) : r2 && Object.assign(r2, o4.exports), t.nodelete && o4.refcount !== 1 / 0 && (o4.refcount = 1 / 0), o4.refcount++, a2 && (LDSO.loadedLibsByHandle[a2] = o4), t.loadAsync ? Promise.resolve(true) : true;
      o4 = newDSO(e, a2, "loading"), o4.refcount = t.nodelete ? 1 / 0 : 1, o4.global = t.global;
      function s4() {
        if (a2) {
          var _3 = HEAPU32[a2 + 28 >> 2], m4 = HEAPU32[a2 + 32 >> 2];
          if (_3 && m4) {
            var p3 = HEAP8.slice(_3, _3 + m4);
            return t.loadAsync ? Promise.resolve(p3) : p3;
          }
        }
        var d2 = locateFile(e);
        if (t.loadAsync) return asyncLoad(d2);
        if (!readBinary) throw new Error(`${d2}: file not found, and synchronous loading of external files is not available`);
        return readBinary(d2);
      }
      function l4() {
        var _3 = preloadedWasm[e];
        return _3 ? t.loadAsync ? Promise.resolve(_3) : _3 : t.loadAsync ? s4().then((m4) => loadWebAssemblyModule(m4, t, e, r2, a2)) : loadWebAssemblyModule(s4(), t, e, r2, a2);
      }
      function n3(_3) {
        o4.global ? mergeLibSymbols(_3, e) : r2 && Object.assign(r2, _3), o4.exports = _3;
      }
      return t.loadAsync ? l4().then((_3) => (n3(_3), true)) : (n3(l4()), true);
    }
    var reportUndefinedSymbols = () => {
      for (var [e, t] of Object.entries(GOT)) if (t.value == 0) {
        var r2 = resolveGlobalSymbol(e, true).sym;
        if (!r2 && !t.required) continue;
        if (typeof r2 == "function") t.value = addFunction(r2, r2.sig);
        else if (typeof r2 == "number") t.value = r2;
        else throw new Error(`bad export type for '${e}': ${typeof r2}`);
      }
    }, loadDylibs = () => {
      if (!dynamicLibraries.length) {
        reportUndefinedSymbols();
        return;
      }
      addRunDependency("loadDylibs"), dynamicLibraries.reduce((e, t) => e.then(() => loadDynamicLibrary(t, { loadAsync: true, global: true, nodelete: true, allowUndefined: true })), Promise.resolve()).then(() => {
        reportUndefinedSymbols(), removeRunDependency("loadDylibs");
      });
    }, noExitRuntime = Module.noExitRuntime || true;
    function setValue(e, t, r2 = "i8") {
      switch (r2.endsWith("*") && (r2 = "*"), r2) {
        case "i1":
          HEAP8[e] = t;
          break;
        case "i8":
          HEAP8[e] = t;
          break;
        case "i16":
          HEAP16[e >> 1] = t;
          break;
        case "i32":
          HEAP32[e >> 2] = t;
          break;
        case "i64":
          HEAP64[e >> 3] = BigInt(t);
          break;
        case "float":
          HEAPF32[e >> 2] = t;
          break;
        case "double":
          HEAPF64[e >> 3] = t;
          break;
        case "*":
          HEAPU32[e >> 2] = t;
          break;
        default:
          abort(`invalid type for setValue: ${r2}`);
      }
    }
    var ___assert_fail = (e, t, r2, a2) => abort(`Assertion failed: ${UTF8ToString(e)}, at: ` + [t ? UTF8ToString(t) : "unknown filename", r2, a2 ? UTF8ToString(a2) : "unknown function"]);
    ___assert_fail.sig = "vppip";
    var ___call_sighandler = (e, t) => getWasmTableEntry(e)(t);
    ___call_sighandler.sig = "vpi";
    var ___memory_base = new WebAssembly.Global({ value: "i32", mutable: false }, 16777216), ___stack_pointer = new WebAssembly.Global({ value: "i32", mutable: true }, 23144432), PATH = { isAbs: (e) => e.charAt(0) === "/", splitPath: (e) => {
      var t = /^(\/?|)([\s\S]*?)((?:\.{1,2}|[^\/]+?|)(\.[^.\/]*|))(?:[\/]*)$/;
      return t.exec(e).slice(1);
    }, normalizeArray: (e, t) => {
      for (var r2 = 0, a2 = e.length - 1; a2 >= 0; a2--) {
        var o4 = e[a2];
        o4 === "." ? e.splice(a2, 1) : o4 === ".." ? (e.splice(a2, 1), r2++) : r2 && (e.splice(a2, 1), r2--);
      }
      if (t) for (; r2; r2--) e.unshift("..");
      return e;
    }, normalize: (e) => {
      var t = PATH.isAbs(e), r2 = e.substr(-1) === "/";
      return e = PATH.normalizeArray(e.split("/").filter((a2) => !!a2), !t).join("/"), !e && !t && (e = "."), e && r2 && (e += "/"), (t ? "/" : "") + e;
    }, dirname: (e) => {
      var t = PATH.splitPath(e), r2 = t[0], a2 = t[1];
      return !r2 && !a2 ? "." : (a2 && (a2 = a2.substr(0, a2.length - 1)), r2 + a2);
    }, basename: (e) => {
      if (e === "/") return "/";
      e = PATH.normalize(e), e = e.replace(/\/$/, "");
      var t = e.lastIndexOf("/");
      return t === -1 ? e : e.substr(t + 1);
    }, join: (...e) => PATH.normalize(e.join("/")), join2: (e, t) => PATH.normalize(e + "/" + t) }, initRandomFill = () => {
      if (typeof crypto == "object" && typeof crypto.getRandomValues == "function") return (a2) => crypto.getRandomValues(a2);
      if (ENVIRONMENT_IS_NODE) try {
        var e = require("crypto"), t = e.randomFillSync;
        if (t) return (a2) => e.randomFillSync(a2);
        var r2 = e.randomBytes;
        return (a2) => (a2.set(r2(a2.byteLength)), a2);
      } catch {
      }
      abort("initRandomDevice");
    }, randomFill = (e) => (randomFill = initRandomFill())(e), PATH_FS = { resolve: (...e) => {
      for (var t = "", r2 = false, a2 = e.length - 1; a2 >= -1 && !r2; a2--) {
        var o4 = a2 >= 0 ? e[a2] : FS.cwd();
        if (typeof o4 != "string") throw new TypeError("Arguments to path.resolve must be strings");
        if (!o4) return "";
        t = o4 + "/" + t, r2 = PATH.isAbs(o4);
      }
      return t = PATH.normalizeArray(t.split("/").filter((s4) => !!s4), !r2).join("/"), (r2 ? "/" : "") + t || ".";
    }, relative: (e, t) => {
      e = PATH_FS.resolve(e).substr(1), t = PATH_FS.resolve(t).substr(1);
      function r2(m4) {
        for (var p3 = 0; p3 < m4.length && m4[p3] === ""; p3++) ;
        for (var d2 = m4.length - 1; d2 >= 0 && m4[d2] === ""; d2--) ;
        return p3 > d2 ? [] : m4.slice(p3, d2 - p3 + 1);
      }
      for (var a2 = r2(e.split("/")), o4 = r2(t.split("/")), s4 = Math.min(a2.length, o4.length), l4 = s4, n3 = 0; n3 < s4; n3++) if (a2[n3] !== o4[n3]) {
        l4 = n3;
        break;
      }
      for (var _3 = [], n3 = l4; n3 < a2.length; n3++) _3.push("..");
      return _3 = _3.concat(o4.slice(l4)), _3.join("/");
    } }, FS_stdin_getChar_buffer = [], lengthBytesUTF8 = (e) => {
      for (var t = 0, r2 = 0; r2 < e.length; ++r2) {
        var a2 = e.charCodeAt(r2);
        a2 <= 127 ? t++ : a2 <= 2047 ? t += 2 : a2 >= 55296 && a2 <= 57343 ? (t += 4, ++r2) : t += 3;
      }
      return t;
    }, stringToUTF8Array = (e, t, r2, a2) => {
      if (!(a2 > 0)) return 0;
      for (var o4 = r2, s4 = r2 + a2 - 1, l4 = 0; l4 < e.length; ++l4) {
        var n3 = e.charCodeAt(l4);
        if (n3 >= 55296 && n3 <= 57343) {
          var _3 = e.charCodeAt(++l4);
          n3 = 65536 + ((n3 & 1023) << 10) | _3 & 1023;
        }
        if (n3 <= 127) {
          if (r2 >= s4) break;
          t[r2++] = n3;
        } else if (n3 <= 2047) {
          if (r2 + 1 >= s4) break;
          t[r2++] = 192 | n3 >> 6, t[r2++] = 128 | n3 & 63;
        } else if (n3 <= 65535) {
          if (r2 + 2 >= s4) break;
          t[r2++] = 224 | n3 >> 12, t[r2++] = 128 | n3 >> 6 & 63, t[r2++] = 128 | n3 & 63;
        } else {
          if (r2 + 3 >= s4) break;
          t[r2++] = 240 | n3 >> 18, t[r2++] = 128 | n3 >> 12 & 63, t[r2++] = 128 | n3 >> 6 & 63, t[r2++] = 128 | n3 & 63;
        }
      }
      return t[r2] = 0, r2 - o4;
    };
    function intArrayFromString(e, t, r2) {
      var a2 = r2 > 0 ? r2 : lengthBytesUTF8(e) + 1, o4 = new Array(a2), s4 = stringToUTF8Array(e, o4, 0, o4.length);
      return t && (o4.length = s4), o4;
    }
    var FS_stdin_getChar = () => {
      if (!FS_stdin_getChar_buffer.length) {
        var e = null;
        if (ENVIRONMENT_IS_NODE) {
          var t = 256, r2 = Buffer.alloc(t), a2 = 0, o4 = process.stdin.fd;
          try {
            a2 = fs.readSync(o4, r2, 0, t);
          } catch (s4) {
            if (s4.toString().includes("EOF")) a2 = 0;
            else throw s4;
          }
          a2 > 0 && (e = r2.slice(0, a2).toString("utf-8"));
        } else typeof window < "u" && typeof window.prompt == "function" && (e = window.prompt("Input: "), e !== null && (e += `
`));
        if (!e) return null;
        FS_stdin_getChar_buffer = intArrayFromString(e, true);
      }
      return FS_stdin_getChar_buffer.shift();
    }, TTY = { ttys: [], init() {
    }, shutdown() {
    }, register(e, t) {
      TTY.ttys[e] = { input: [], output: [], ops: t }, FS.registerDevice(e, TTY.stream_ops);
    }, stream_ops: { open(e) {
      var t = TTY.ttys[e.node.rdev];
      if (!t) throw new FS.ErrnoError(43);
      e.tty = t, e.seekable = false;
    }, close(e) {
      e.tty.ops.fsync(e.tty);
    }, fsync(e) {
      e.tty.ops.fsync(e.tty);
    }, read(e, t, r2, a2, o4) {
      if (!e.tty || !e.tty.ops.get_char) throw new FS.ErrnoError(60);
      for (var s4 = 0, l4 = 0; l4 < a2; l4++) {
        var n3;
        try {
          n3 = e.tty.ops.get_char(e.tty);
        } catch {
          throw new FS.ErrnoError(29);
        }
        if (n3 === void 0 && s4 === 0) throw new FS.ErrnoError(6);
        if (n3 == null) break;
        s4++, t[r2 + l4] = n3;
      }
      return s4 && (e.node.atime = Date.now()), s4;
    }, write(e, t, r2, a2, o4) {
      if (!e.tty || !e.tty.ops.put_char) throw new FS.ErrnoError(60);
      try {
        for (var s4 = 0; s4 < a2; s4++) e.tty.ops.put_char(e.tty, t[r2 + s4]);
      } catch {
        throw new FS.ErrnoError(29);
      }
      return a2 && (e.node.mtime = e.node.ctime = Date.now()), s4;
    } }, default_tty_ops: { get_char(e) {
      return FS_stdin_getChar();
    }, put_char(e, t) {
      t === null || t === 10 ? (out(UTF8ArrayToString(e.output)), e.output = []) : t != 0 && e.output.push(t);
    }, fsync(e) {
      e.output && e.output.length > 0 && (out(UTF8ArrayToString(e.output)), e.output = []);
    }, ioctl_tcgets(e) {
      return { c_iflag: 25856, c_oflag: 5, c_cflag: 191, c_lflag: 35387, c_cc: [3, 28, 127, 21, 4, 0, 1, 0, 17, 19, 26, 0, 18, 15, 23, 22, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] };
    }, ioctl_tcsets(e, t, r2) {
      return 0;
    }, ioctl_tiocgwinsz(e) {
      return [24, 80];
    } }, default_tty1_ops: { put_char(e, t) {
      t === null || t === 10 ? (err(UTF8ArrayToString(e.output)), e.output = []) : t != 0 && e.output.push(t);
    }, fsync(e) {
      e.output && e.output.length > 0 && (err(UTF8ArrayToString(e.output)), e.output = []);
    } } }, zeroMemory = (e, t) => {
      HEAPU8.fill(0, e, e + t);
    }, mmapAlloc = (e) => {
      e = alignMemory(e, 65536);
      var t = _emscripten_builtin_memalign(65536, e);
      return t && zeroMemory(t, e), t;
    }, MEMFS = { ops_table: null, mount(e) {
      return MEMFS.createNode(null, "/", 16895, 0);
    }, createNode(e, t, r2, a2) {
      if (FS.isBlkdev(r2) || FS.isFIFO(r2)) throw new FS.ErrnoError(63);
      MEMFS.ops_table || (MEMFS.ops_table = { dir: { node: { getattr: MEMFS.node_ops.getattr, setattr: MEMFS.node_ops.setattr, lookup: MEMFS.node_ops.lookup, mknod: MEMFS.node_ops.mknod, rename: MEMFS.node_ops.rename, unlink: MEMFS.node_ops.unlink, rmdir: MEMFS.node_ops.rmdir, readdir: MEMFS.node_ops.readdir, symlink: MEMFS.node_ops.symlink }, stream: { llseek: MEMFS.stream_ops.llseek } }, file: { node: { getattr: MEMFS.node_ops.getattr, setattr: MEMFS.node_ops.setattr }, stream: { llseek: MEMFS.stream_ops.llseek, read: MEMFS.stream_ops.read, write: MEMFS.stream_ops.write, allocate: MEMFS.stream_ops.allocate, mmap: MEMFS.stream_ops.mmap, msync: MEMFS.stream_ops.msync } }, link: { node: { getattr: MEMFS.node_ops.getattr, setattr: MEMFS.node_ops.setattr, readlink: MEMFS.node_ops.readlink }, stream: {} }, chrdev: { node: { getattr: MEMFS.node_ops.getattr, setattr: MEMFS.node_ops.setattr }, stream: FS.chrdev_stream_ops } });
      var o4 = FS.createNode(e, t, r2, a2);
      return FS.isDir(o4.mode) ? (o4.node_ops = MEMFS.ops_table.dir.node, o4.stream_ops = MEMFS.ops_table.dir.stream, o4.contents = {}) : FS.isFile(o4.mode) ? (o4.node_ops = MEMFS.ops_table.file.node, o4.stream_ops = MEMFS.ops_table.file.stream, o4.usedBytes = 0, o4.contents = null) : FS.isLink(o4.mode) ? (o4.node_ops = MEMFS.ops_table.link.node, o4.stream_ops = MEMFS.ops_table.link.stream) : FS.isChrdev(o4.mode) && (o4.node_ops = MEMFS.ops_table.chrdev.node, o4.stream_ops = MEMFS.ops_table.chrdev.stream), o4.atime = o4.mtime = o4.ctime = Date.now(), e && (e.contents[t] = o4, e.atime = e.mtime = e.ctime = o4.atime), o4;
    }, getFileDataAsTypedArray(e) {
      return e.contents ? e.contents.subarray ? e.contents.subarray(0, e.usedBytes) : new Uint8Array(e.contents) : new Uint8Array(0);
    }, expandFileStorage(e, t) {
      var r2 = e.contents ? e.contents.length : 0;
      if (!(r2 >= t)) {
        var a2 = 1024 * 1024;
        t = Math.max(t, r2 * (r2 < a2 ? 2 : 1.125) >>> 0), r2 != 0 && (t = Math.max(t, 256));
        var o4 = e.contents;
        e.contents = new Uint8Array(t), e.usedBytes > 0 && e.contents.set(o4.subarray(0, e.usedBytes), 0);
      }
    }, resizeFileStorage(e, t) {
      if (e.usedBytes != t) if (t == 0) e.contents = null, e.usedBytes = 0;
      else {
        var r2 = e.contents;
        e.contents = new Uint8Array(t), r2 && e.contents.set(r2.subarray(0, Math.min(t, e.usedBytes))), e.usedBytes = t;
      }
    }, node_ops: { getattr(e) {
      var t = {};
      return t.dev = FS.isChrdev(e.mode) ? e.id : 1, t.ino = e.id, t.mode = e.mode, t.nlink = 1, t.uid = 0, t.gid = 0, t.rdev = e.rdev, FS.isDir(e.mode) ? t.size = 4096 : FS.isFile(e.mode) ? t.size = e.usedBytes : FS.isLink(e.mode) ? t.size = e.link.length : t.size = 0, t.atime = new Date(e.atime), t.mtime = new Date(e.mtime), t.ctime = new Date(e.ctime), t.blksize = 4096, t.blocks = Math.ceil(t.size / t.blksize), t;
    }, setattr(e, t) {
      for (let r2 of ["mode", "atime", "mtime", "ctime"]) t[r2] && (e[r2] = t[r2]);
      t.size !== void 0 && MEMFS.resizeFileStorage(e, t.size);
    }, lookup(e, t) {
      throw MEMFS.doesNotExistError;
    }, mknod(e, t, r2, a2) {
      return MEMFS.createNode(e, t, r2, a2);
    }, rename(e, t, r2) {
      var a2;
      try {
        a2 = FS.lookupNode(t, r2);
      } catch {
      }
      if (a2) {
        if (FS.isDir(e.mode)) for (var o4 in a2.contents) throw new FS.ErrnoError(55);
        FS.hashRemoveNode(a2);
      }
      delete e.parent.contents[e.name], t.contents[r2] = e, e.name = r2, t.ctime = t.mtime = e.parent.ctime = e.parent.mtime = Date.now();
    }, unlink(e, t) {
      delete e.contents[t], e.ctime = e.mtime = Date.now();
    }, rmdir(e, t) {
      var r2 = FS.lookupNode(e, t);
      for (var a2 in r2.contents) throw new FS.ErrnoError(55);
      delete e.contents[t], e.ctime = e.mtime = Date.now();
    }, readdir(e) {
      return [".", "..", ...Object.keys(e.contents)];
    }, symlink(e, t, r2) {
      var a2 = MEMFS.createNode(e, t, 41471, 0);
      return a2.link = r2, a2;
    }, readlink(e) {
      if (!FS.isLink(e.mode)) throw new FS.ErrnoError(28);
      return e.link;
    } }, stream_ops: { read(e, t, r2, a2, o4) {
      var s4 = e.node.contents;
      if (o4 >= e.node.usedBytes) return 0;
      var l4 = Math.min(e.node.usedBytes - o4, a2);
      if (l4 > 8 && s4.subarray) t.set(s4.subarray(o4, o4 + l4), r2);
      else for (var n3 = 0; n3 < l4; n3++) t[r2 + n3] = s4[o4 + n3];
      return l4;
    }, write(e, t, r2, a2, o4, s4) {
      if (t.buffer === HEAP8.buffer && (s4 = false), !a2) return 0;
      var l4 = e.node;
      if (l4.mtime = l4.ctime = Date.now(), t.subarray && (!l4.contents || l4.contents.subarray)) {
        if (s4) return l4.contents = t.subarray(r2, r2 + a2), l4.usedBytes = a2, a2;
        if (l4.usedBytes === 0 && o4 === 0) return l4.contents = t.slice(r2, r2 + a2), l4.usedBytes = a2, a2;
        if (o4 + a2 <= l4.usedBytes) return l4.contents.set(t.subarray(r2, r2 + a2), o4), a2;
      }
      if (MEMFS.expandFileStorage(l4, o4 + a2), l4.contents.subarray && t.subarray) l4.contents.set(t.subarray(r2, r2 + a2), o4);
      else for (var n3 = 0; n3 < a2; n3++) l4.contents[o4 + n3] = t[r2 + n3];
      return l4.usedBytes = Math.max(l4.usedBytes, o4 + a2), a2;
    }, llseek(e, t, r2) {
      var a2 = t;
      if (r2 === 1 ? a2 += e.position : r2 === 2 && FS.isFile(e.node.mode) && (a2 += e.node.usedBytes), a2 < 0) throw new FS.ErrnoError(28);
      return a2;
    }, allocate(e, t, r2) {
      MEMFS.expandFileStorage(e.node, t + r2), e.node.usedBytes = Math.max(e.node.usedBytes, t + r2);
    }, mmap(e, t, r2, a2, o4) {
      if (!FS.isFile(e.node.mode)) throw new FS.ErrnoError(43);
      var s4, l4, n3 = e.node.contents;
      if (!(o4 & 2) && n3 && n3.buffer === HEAP8.buffer) l4 = false, s4 = n3.byteOffset;
      else {
        if (l4 = true, s4 = mmapAlloc(t), !s4) throw new FS.ErrnoError(48);
        n3 && ((r2 > 0 || r2 + t < n3.length) && (n3.subarray ? n3 = n3.subarray(r2, r2 + t) : n3 = Array.prototype.slice.call(n3, r2, r2 + t)), HEAP8.set(n3, s4));
      }
      return { ptr: s4, allocated: l4 };
    }, msync(e, t, r2, a2, o4) {
      return MEMFS.stream_ops.write(e, t, 0, a2, r2, false), 0;
    } } }, FS_createDataFile = (e, t, r2, a2, o4, s4) => {
      FS.createDataFile(e, t, r2, a2, o4, s4);
    }, FS_handledByPreloadPlugin = (e, t, r2, a2) => {
      typeof Browser < "u" && Browser.init();
      var o4 = false;
      return preloadPlugins.forEach((s4) => {
        o4 || s4.canHandle(t) && (s4.handle(e, t, r2, a2), o4 = true);
      }), o4;
    }, FS_createPreloadedFile = (e, t, r2, a2, o4, s4, l4, n3, _3, m4) => {
      var p3 = t ? PATH_FS.resolve(PATH.join2(e, t)) : e, d2 = `cp ${p3}`;
      function g6(c2) {
        function f3(u3) {
          m4?.(), n3 || FS_createDataFile(e, t, u3, a2, o4, _3), s4?.(), removeRunDependency(d2);
        }
        FS_handledByPreloadPlugin(c2, p3, f3, () => {
          l4?.(), removeRunDependency(d2);
        }) || f3(c2);
      }
      addRunDependency(d2), typeof r2 == "string" ? asyncLoad(r2).then(g6, l4) : g6(r2);
    }, FS_modeStringToFlags = (e) => {
      var t = { r: 0, "r+": 2, w: 577, "w+": 578, a: 1089, "a+": 1090 }, r2 = t[e];
      if (typeof r2 > "u") throw new Error(`Unknown file open mode: ${e}`);
      return r2;
    }, FS_getMode = (e, t) => {
      var r2 = 0;
      return e && (r2 |= 365), t && (r2 |= 146), r2;
    }, IDBFS = { dbs: {}, indexedDB: () => {
      if (typeof indexedDB < "u") return indexedDB;
      var e = null;
      return typeof window == "object" && (e = window.indexedDB || window.mozIndexedDB || window.webkitIndexedDB || window.msIndexedDB), e;
    }, DB_VERSION: 21, DB_STORE_NAME: "FILE_DATA", queuePersist: (e) => {
      function t() {
        e.idbPersistState === "again" ? r2() : e.idbPersistState = 0;
      }
      function r2() {
        e.idbPersistState = "idb", IDBFS.syncfs(e, false, t);
      }
      e.idbPersistState ? e.idbPersistState === "idb" && (e.idbPersistState = "again") : e.idbPersistState = setTimeout(r2, 0);
    }, mount: (e) => {
      var t = MEMFS.mount(e);
      if (e?.opts?.autoPersist) {
        t.idbPersistState = 0;
        var r2 = t.node_ops;
        t.node_ops = Object.assign({}, t.node_ops), t.node_ops.mknod = (a2, o4, s4, l4) => {
          var n3 = r2.mknod(a2, o4, s4, l4);
          return n3.node_ops = t.node_ops, n3.idbfs_mount = t.mount, n3.memfs_stream_ops = n3.stream_ops, n3.stream_ops = Object.assign({}, n3.stream_ops), n3.stream_ops.write = (_3, m4, p3, d2, g6, c2) => (_3.node.isModified = true, n3.memfs_stream_ops.write(_3, m4, p3, d2, g6, c2)), n3.stream_ops.close = (_3) => {
            var m4 = _3.node;
            if (m4.isModified && (IDBFS.queuePersist(m4.idbfs_mount), m4.isModified = false), m4.memfs_stream_ops.close) return m4.memfs_stream_ops.close(_3);
          }, n3;
        }, t.node_ops.mkdir = (...a2) => (IDBFS.queuePersist(t.mount), r2.mkdir(...a2)), t.node_ops.rmdir = (...a2) => (IDBFS.queuePersist(t.mount), r2.rmdir(...a2)), t.node_ops.symlink = (...a2) => (IDBFS.queuePersist(t.mount), r2.symlink(...a2)), t.node_ops.unlink = (...a2) => (IDBFS.queuePersist(t.mount), r2.unlink(...a2)), t.node_ops.rename = (...a2) => (IDBFS.queuePersist(t.mount), r2.rename(...a2));
      }
      return t;
    }, syncfs: (e, t, r2) => {
      IDBFS.getLocalSet(e, (a2, o4) => {
        if (a2) return r2(a2);
        IDBFS.getRemoteSet(e, (s4, l4) => {
          if (s4) return r2(s4);
          var n3 = t ? l4 : o4, _3 = t ? o4 : l4;
          IDBFS.reconcile(n3, _3, r2);
        });
      });
    }, quit: () => {
      Object.values(IDBFS.dbs).forEach((e) => e.close()), IDBFS.dbs = {};
    }, getDB: (e, t) => {
      var r2 = IDBFS.dbs[e];
      if (r2) return t(null, r2);
      var a2;
      try {
        a2 = IDBFS.indexedDB().open(e, IDBFS.DB_VERSION);
      } catch (o4) {
        return t(o4);
      }
      if (!a2) return t("Unable to connect to IndexedDB");
      a2.onupgradeneeded = (o4) => {
        var s4 = o4.target.result, l4 = o4.target.transaction, n3;
        s4.objectStoreNames.contains(IDBFS.DB_STORE_NAME) ? n3 = l4.objectStore(IDBFS.DB_STORE_NAME) : n3 = s4.createObjectStore(IDBFS.DB_STORE_NAME), n3.indexNames.contains("timestamp") || n3.createIndex("timestamp", "timestamp", { unique: false });
      }, a2.onsuccess = () => {
        r2 = a2.result, IDBFS.dbs[e] = r2, t(null, r2);
      }, a2.onerror = (o4) => {
        t(o4.target.error), o4.preventDefault();
      };
    }, getLocalSet: (e, t) => {
      var r2 = {};
      function a2(_3) {
        return _3 !== "." && _3 !== "..";
      }
      function o4(_3) {
        return (m4) => PATH.join2(_3, m4);
      }
      for (var s4 = FS.readdir(e.mountpoint).filter(a2).map(o4(e.mountpoint)); s4.length; ) {
        var l4 = s4.pop(), n3;
        try {
          n3 = FS.stat(l4);
        } catch (_3) {
          return t(_3);
        }
        FS.isDir(n3.mode) && s4.push(...FS.readdir(l4).filter(a2).map(o4(l4))), r2[l4] = { timestamp: n3.mtime };
      }
      return t(null, { type: "local", entries: r2 });
    }, getRemoteSet: (e, t) => {
      var r2 = {};
      IDBFS.getDB(e.mountpoint, (a2, o4) => {
        if (a2) return t(a2);
        try {
          var s4 = o4.transaction([IDBFS.DB_STORE_NAME], "readonly");
          s4.onerror = (_3) => {
            t(_3.target.error), _3.preventDefault();
          };
          var l4 = s4.objectStore(IDBFS.DB_STORE_NAME), n3 = l4.index("timestamp");
          n3.openKeyCursor().onsuccess = (_3) => {
            var m4 = _3.target.result;
            if (!m4) return t(null, { type: "remote", db: o4, entries: r2 });
            r2[m4.primaryKey] = { timestamp: m4.key }, m4.continue();
          };
        } catch (_3) {
          return t(_3);
        }
      });
    }, loadLocalEntry: (e, t) => {
      var r2, a2;
      try {
        var o4 = FS.lookupPath(e);
        a2 = o4.node, r2 = FS.stat(e);
      } catch (s4) {
        return t(s4);
      }
      return FS.isDir(r2.mode) ? t(null, { timestamp: r2.mtime, mode: r2.mode }) : FS.isFile(r2.mode) ? (a2.contents = MEMFS.getFileDataAsTypedArray(a2), t(null, { timestamp: r2.mtime, mode: r2.mode, contents: a2.contents })) : t(new Error("node type not supported"));
    }, storeLocalEntry: (e, t, r2) => {
      try {
        if (FS.isDir(t.mode)) FS.mkdirTree(e, t.mode);
        else if (FS.isFile(t.mode)) FS.writeFile(e, t.contents, { canOwn: true });
        else return r2(new Error("node type not supported"));
        FS.chmod(e, t.mode), FS.utime(e, t.timestamp, t.timestamp);
      } catch (a2) {
        return r2(a2);
      }
      r2(null);
    }, removeLocalEntry: (e, t) => {
      try {
        var r2 = FS.stat(e);
        FS.isDir(r2.mode) ? FS.rmdir(e) : FS.isFile(r2.mode) && FS.unlink(e);
      } catch (a2) {
        return t(a2);
      }
      t(null);
    }, loadRemoteEntry: (e, t, r2) => {
      var a2 = e.get(t);
      a2.onsuccess = (o4) => r2(null, o4.target.result), a2.onerror = (o4) => {
        r2(o4.target.error), o4.preventDefault();
      };
    }, storeRemoteEntry: (e, t, r2, a2) => {
      try {
        var o4 = e.put(r2, t);
      } catch (s4) {
        a2(s4);
        return;
      }
      o4.onsuccess = (s4) => a2(), o4.onerror = (s4) => {
        a2(s4.target.error), s4.preventDefault();
      };
    }, removeRemoteEntry: (e, t, r2) => {
      var a2 = e.delete(t);
      a2.onsuccess = (o4) => r2(), a2.onerror = (o4) => {
        r2(o4.target.error), o4.preventDefault();
      };
    }, reconcile: (e, t, r2) => {
      var a2 = 0, o4 = [];
      Object.keys(e.entries).forEach((d2) => {
        var g6 = e.entries[d2], c2 = t.entries[d2];
        (!c2 || g6.timestamp.getTime() != c2.timestamp.getTime()) && (o4.push(d2), a2++);
      });
      var s4 = [];
      if (Object.keys(t.entries).forEach((d2) => {
        e.entries[d2] || (s4.push(d2), a2++);
      }), !a2) return r2(null);
      var l4 = false, n3 = e.type === "remote" ? e.db : t.db, _3 = n3.transaction([IDBFS.DB_STORE_NAME], "readwrite"), m4 = _3.objectStore(IDBFS.DB_STORE_NAME);
      function p3(d2) {
        if (d2 && !l4) return l4 = true, r2(d2);
      }
      _3.onerror = _3.onabort = (d2) => {
        p3(d2.target.error), d2.preventDefault();
      }, _3.oncomplete = (d2) => {
        l4 || r2(null);
      }, o4.sort().forEach((d2) => {
        t.type === "local" ? IDBFS.loadRemoteEntry(m4, d2, (g6, c2) => {
          if (g6) return p3(g6);
          IDBFS.storeLocalEntry(d2, c2, p3);
        }) : IDBFS.loadLocalEntry(d2, (g6, c2) => {
          if (g6) return p3(g6);
          IDBFS.storeRemoteEntry(m4, d2, c2, p3);
        });
      }), s4.sort().reverse().forEach((d2) => {
        t.type === "local" ? IDBFS.removeLocalEntry(d2, p3) : IDBFS.removeRemoteEntry(m4, d2, p3);
      });
    } }, ERRNO_CODES = { EPERM: 63, ENOENT: 44, ESRCH: 71, EINTR: 27, EIO: 29, ENXIO: 60, E2BIG: 1, ENOEXEC: 45, EBADF: 8, ECHILD: 12, EAGAIN: 6, EWOULDBLOCK: 6, ENOMEM: 48, EACCES: 2, EFAULT: 21, ENOTBLK: 105, EBUSY: 10, EEXIST: 20, EXDEV: 75, ENODEV: 43, ENOTDIR: 54, EISDIR: 31, EINVAL: 28, ENFILE: 41, EMFILE: 33, ENOTTY: 59, ETXTBSY: 74, EFBIG: 22, ENOSPC: 51, ESPIPE: 70, EROFS: 69, EMLINK: 34, EPIPE: 64, EDOM: 18, ERANGE: 68, ENOMSG: 49, EIDRM: 24, ECHRNG: 106, EL2NSYNC: 156, EL3HLT: 107, EL3RST: 108, ELNRNG: 109, EUNATCH: 110, ENOCSI: 111, EL2HLT: 112, EDEADLK: 16, ENOLCK: 46, EBADE: 113, EBADR: 114, EXFULL: 115, ENOANO: 104, EBADRQC: 103, EBADSLT: 102, EDEADLOCK: 16, EBFONT: 101, ENOSTR: 100, ENODATA: 116, ETIME: 117, ENOSR: 118, ENONET: 119, ENOPKG: 120, EREMOTE: 121, ENOLINK: 47, EADV: 122, ESRMNT: 123, ECOMM: 124, EPROTO: 65, EMULTIHOP: 36, EDOTDOT: 125, EBADMSG: 9, ENOTUNIQ: 126, EBADFD: 127, EREMCHG: 128, ELIBACC: 129, ELIBBAD: 130, ELIBSCN: 131, ELIBMAX: 132, ELIBEXEC: 133, ENOSYS: 52, ENOTEMPTY: 55, ENAMETOOLONG: 37, ELOOP: 32, EOPNOTSUPP: 138, EPFNOSUPPORT: 139, ECONNRESET: 15, ENOBUFS: 42, EAFNOSUPPORT: 5, EPROTOTYPE: 67, ENOTSOCK: 57, ENOPROTOOPT: 50, ESHUTDOWN: 140, ECONNREFUSED: 14, EADDRINUSE: 3, ECONNABORTED: 13, ENETUNREACH: 40, ENETDOWN: 38, ETIMEDOUT: 73, EHOSTDOWN: 142, EHOSTUNREACH: 23, EINPROGRESS: 26, EALREADY: 7, EDESTADDRREQ: 17, EMSGSIZE: 35, EPROTONOSUPPORT: 66, ESOCKTNOSUPPORT: 137, EADDRNOTAVAIL: 4, ENETRESET: 39, EISCONN: 30, ENOTCONN: 53, ETOOMANYREFS: 141, EUSERS: 136, EDQUOT: 19, ESTALE: 72, ENOTSUP: 138, ENOMEDIUM: 148, EILSEQ: 25, EOVERFLOW: 61, ECANCELED: 11, ENOTRECOVERABLE: 56, EOWNERDEAD: 62, ESTRPIPE: 135 }, NODEFS = { isWindows: false, staticInit() {
      NODEFS.isWindows = !!process.platform.match(/^win/);
      var e = process.binding("constants");
      e.fs && (e = e.fs), NODEFS.flagsForNodeMap = { 1024: e.O_APPEND, 64: e.O_CREAT, 128: e.O_EXCL, 256: e.O_NOCTTY, 0: e.O_RDONLY, 2: e.O_RDWR, 4096: e.O_SYNC, 512: e.O_TRUNC, 1: e.O_WRONLY, 131072: e.O_NOFOLLOW };
    }, convertNodeCode(e) {
      var t = e.code;
      return ERRNO_CODES[t];
    }, tryFSOperation(e) {
      try {
        return e();
      } catch (t) {
        throw t.code ? t.code === "UNKNOWN" ? new FS.ErrnoError(28) : new FS.ErrnoError(NODEFS.convertNodeCode(t)) : t;
      }
    }, mount(e) {
      return NODEFS.createNode(null, "/", NODEFS.getMode(e.opts.root), 0);
    }, createNode(e, t, r2, a2) {
      if (!FS.isDir(r2) && !FS.isFile(r2) && !FS.isLink(r2)) throw new FS.ErrnoError(28);
      var o4 = FS.createNode(e, t, r2);
      return o4.node_ops = NODEFS.node_ops, o4.stream_ops = NODEFS.stream_ops, o4;
    }, getMode(e) {
      return NODEFS.tryFSOperation(() => {
        var t = fs.lstatSync(e).mode;
        return NODEFS.isWindows && (t |= (t & 292) >> 2), t;
      });
    }, realPath(e) {
      for (var t = []; e.parent !== e; ) t.push(e.name), e = e.parent;
      return t.push(e.mount.opts.root), t.reverse(), PATH.join(...t);
    }, flagsForNode(e) {
      e &= -2097153, e &= -2049, e &= -32769, e &= -524289, e &= -65537;
      var t = 0;
      for (var r2 in NODEFS.flagsForNodeMap) e & r2 && (t |= NODEFS.flagsForNodeMap[r2], e ^= r2);
      if (e) throw new FS.ErrnoError(28);
      return t;
    }, node_ops: { getattr(e) {
      var t = NODEFS.realPath(e), r2;
      return NODEFS.tryFSOperation(() => r2 = fs.lstatSync(t)), NODEFS.isWindows && (r2.blksize || (r2.blksize = 4096), r2.blocks || (r2.blocks = (r2.size + r2.blksize - 1) / r2.blksize | 0), r2.mode |= (r2.mode & 292) >> 2), { dev: r2.dev, ino: r2.ino, mode: r2.mode, nlink: r2.nlink, uid: r2.uid, gid: r2.gid, rdev: r2.rdev, size: r2.size, atime: r2.atime, mtime: r2.mtime, ctime: r2.ctime, blksize: r2.blksize, blocks: r2.blocks };
    }, setattr(e, t) {
      var r2 = NODEFS.realPath(e);
      NODEFS.tryFSOperation(() => {
        if (t.mode !== void 0) {
          var a2 = t.mode;
          NODEFS.isWindows && (a2 &= 384), fs.chmodSync(r2, a2), e.mode = t.mode;
        }
        if (t.atime || t.mtime) {
          var o4 = t.atime && new Date(t.atime), s4 = t.mtime && new Date(t.mtime);
          fs.utimesSync(r2, o4, s4);
        }
        t.size !== void 0 && fs.truncateSync(r2, t.size);
      });
    }, lookup(e, t) {
      var r2 = PATH.join2(NODEFS.realPath(e), t), a2 = NODEFS.getMode(r2);
      return NODEFS.createNode(e, t, a2);
    }, mknod(e, t, r2, a2) {
      var o4 = NODEFS.createNode(e, t, r2, a2), s4 = NODEFS.realPath(o4);
      return NODEFS.tryFSOperation(() => {
        FS.isDir(o4.mode) ? fs.mkdirSync(s4, o4.mode) : fs.writeFileSync(s4, "", { mode: o4.mode });
      }), o4;
    }, rename(e, t, r2) {
      var a2 = NODEFS.realPath(e), o4 = PATH.join2(NODEFS.realPath(t), r2);
      try {
        FS.unlink(o4);
      } catch {
      }
      NODEFS.tryFSOperation(() => fs.renameSync(a2, o4)), e.name = r2;
    }, unlink(e, t) {
      var r2 = PATH.join2(NODEFS.realPath(e), t);
      NODEFS.tryFSOperation(() => fs.unlinkSync(r2));
    }, rmdir(e, t) {
      var r2 = PATH.join2(NODEFS.realPath(e), t);
      NODEFS.tryFSOperation(() => fs.rmdirSync(r2));
    }, readdir(e) {
      var t = NODEFS.realPath(e);
      return NODEFS.tryFSOperation(() => fs.readdirSync(t));
    }, symlink(e, t, r2) {
      var a2 = PATH.join2(NODEFS.realPath(e), t);
      NODEFS.tryFSOperation(() => fs.symlinkSync(r2, a2));
    }, readlink(e) {
      var t = NODEFS.realPath(e);
      return NODEFS.tryFSOperation(() => fs.readlinkSync(t));
    }, statfs(e) {
      var t = NODEFS.tryFSOperation(() => fs.statfsSync(e));
      return t.frsize = t.bsize, t;
    } }, stream_ops: { open(e) {
      var t = NODEFS.realPath(e.node);
      NODEFS.tryFSOperation(() => {
        FS.isFile(e.node.mode) && (e.shared.refcount = 1, e.nfd = fs.openSync(t, NODEFS.flagsForNode(e.flags)));
      });
    }, close(e) {
      NODEFS.tryFSOperation(() => {
        FS.isFile(e.node.mode) && e.nfd && --e.shared.refcount === 0 && fs.closeSync(e.nfd);
      });
    }, dup(e) {
      e.shared.refcount++;
    }, read(e, t, r2, a2, o4) {
      return a2 === 0 ? 0 : NODEFS.tryFSOperation(() => fs.readSync(e.nfd, new Int8Array(t.buffer, r2, a2), 0, a2, o4));
    }, write(e, t, r2, a2, o4) {
      return NODEFS.tryFSOperation(() => fs.writeSync(e.nfd, new Int8Array(t.buffer, r2, a2), 0, a2, o4));
    }, llseek(e, t, r2) {
      var a2 = t;
      if (r2 === 1 ? a2 += e.position : r2 === 2 && FS.isFile(e.node.mode) && NODEFS.tryFSOperation(() => {
        var o4 = fs.fstatSync(e.nfd);
        a2 += o4.size;
      }), a2 < 0) throw new FS.ErrnoError(28);
      return a2;
    }, mmap(e, t, r2, a2, o4) {
      if (!FS.isFile(e.node.mode)) throw new FS.ErrnoError(43);
      var s4 = mmapAlloc(t);
      return NODEFS.stream_ops.read(e, HEAP8, s4, t, r2), { ptr: s4, allocated: true };
    }, msync(e, t, r2, a2, o4) {
      return NODEFS.stream_ops.write(e, t, 0, a2, r2, false), 0;
    } } }, FS = { root: null, mounts: [], devices: {}, streams: [], nextInode: 1, nameTable: null, currentPath: "/", initialized: false, ignorePermissions: true, ErrnoError: class {
      constructor(e) {
        P(this, "name", "ErrnoError");
        this.errno = e;
      }
    }, filesystems: null, syncFSRequests: 0, readFiles: {}, FSStream: class {
      constructor() {
        P(this, "shared", {});
      }
      get object() {
        return this.node;
      }
      set object(e) {
        this.node = e;
      }
      get isRead() {
        return (this.flags & 2097155) !== 1;
      }
      get isWrite() {
        return (this.flags & 2097155) !== 0;
      }
      get isAppend() {
        return this.flags & 1024;
      }
      get flags() {
        return this.shared.flags;
      }
      set flags(e) {
        this.shared.flags = e;
      }
      get position() {
        return this.shared.position;
      }
      set position(e) {
        this.shared.position = e;
      }
    }, FSNode: class {
      constructor(e, t, r2, a2) {
        P(this, "node_ops", {});
        P(this, "stream_ops", {});
        P(this, "readMode", 365);
        P(this, "writeMode", 146);
        P(this, "mounted", null);
        e || (e = this), this.parent = e, this.mount = e.mount, this.id = FS.nextInode++, this.name = t, this.mode = r2, this.rdev = a2, this.atime = this.mtime = this.ctime = Date.now();
      }
      get read() {
        return (this.mode & this.readMode) === this.readMode;
      }
      set read(e) {
        e ? this.mode |= this.readMode : this.mode &= ~this.readMode;
      }
      get write() {
        return (this.mode & this.writeMode) === this.writeMode;
      }
      set write(e) {
        e ? this.mode |= this.writeMode : this.mode &= ~this.writeMode;
      }
      get isFolder() {
        return FS.isDir(this.mode);
      }
      get isDevice() {
        return FS.isChrdev(this.mode);
      }
    }, lookupPath(e, t = {}) {
      if (!e) return { path: "", node: null };
      t.follow_mount ?? (t.follow_mount = true), PATH.isAbs(e) || (e = FS.cwd() + "/" + e);
      e: for (var r2 = 0; r2 < 40; r2++) {
        for (var a2 = e.split("/").filter((m4) => !!m4 && m4 !== "."), o4 = FS.root, s4 = "/", l4 = 0; l4 < a2.length; l4++) {
          var n3 = l4 === a2.length - 1;
          if (n3 && t.parent) break;
          if (a2[l4] === "..") {
            s4 = PATH.dirname(s4), o4 = o4.parent;
            continue;
          }
          s4 = PATH.join2(s4, a2[l4]);
          try {
            o4 = FS.lookupNode(o4, a2[l4]);
          } catch (m4) {
            if (m4?.errno === 44 && n3 && t.noent_okay) return { path: s4 };
            throw m4;
          }
          if (FS.isMountpoint(o4) && (!n3 || t.follow_mount) && (o4 = o4.mounted.root), FS.isLink(o4.mode) && (!n3 || t.follow)) {
            if (!o4.node_ops.readlink) throw new FS.ErrnoError(52);
            var _3 = o4.node_ops.readlink(o4);
            PATH.isAbs(_3) || (_3 = PATH.dirname(s4) + "/" + _3), e = _3 + "/" + a2.slice(l4 + 1).join("/");
            continue e;
          }
        }
        return { path: s4, node: o4 };
      }
      throw new FS.ErrnoError(32);
    }, getPath(e) {
      for (var t; ; ) {
        if (FS.isRoot(e)) {
          var r2 = e.mount.mountpoint;
          return t ? r2[r2.length - 1] !== "/" ? `${r2}/${t}` : r2 + t : r2;
        }
        t = t ? `${e.name}/${t}` : e.name, e = e.parent;
      }
    }, hashName(e, t) {
      for (var r2 = 0, a2 = 0; a2 < t.length; a2++) r2 = (r2 << 5) - r2 + t.charCodeAt(a2) | 0;
      return (e + r2 >>> 0) % FS.nameTable.length;
    }, hashAddNode(e) {
      var t = FS.hashName(e.parent.id, e.name);
      e.name_next = FS.nameTable[t], FS.nameTable[t] = e;
    }, hashRemoveNode(e) {
      var t = FS.hashName(e.parent.id, e.name);
      if (FS.nameTable[t] === e) FS.nameTable[t] = e.name_next;
      else for (var r2 = FS.nameTable[t]; r2; ) {
        if (r2.name_next === e) {
          r2.name_next = e.name_next;
          break;
        }
        r2 = r2.name_next;
      }
    }, lookupNode(e, t) {
      var r2 = FS.mayLookup(e);
      if (r2) throw new FS.ErrnoError(r2);
      for (var a2 = FS.hashName(e.id, t), o4 = FS.nameTable[a2]; o4; o4 = o4.name_next) {
        var s4 = o4.name;
        if (o4.parent.id === e.id && s4 === t) return o4;
      }
      return FS.lookup(e, t);
    }, createNode(e, t, r2, a2) {
      var o4 = new FS.FSNode(e, t, r2, a2);
      return FS.hashAddNode(o4), o4;
    }, destroyNode(e) {
      FS.hashRemoveNode(e);
    }, isRoot(e) {
      return e === e.parent;
    }, isMountpoint(e) {
      return !!e.mounted;
    }, isFile(e) {
      return (e & 61440) === 32768;
    }, isDir(e) {
      return (e & 61440) === 16384;
    }, isLink(e) {
      return (e & 61440) === 40960;
    }, isChrdev(e) {
      return (e & 61440) === 8192;
    }, isBlkdev(e) {
      return (e & 61440) === 24576;
    }, isFIFO(e) {
      return (e & 61440) === 4096;
    }, isSocket(e) {
      return (e & 49152) === 49152;
    }, flagsToPermissionString(e) {
      var t = ["r", "w", "rw"][e & 3];
      return e & 512 && (t += "w"), t;
    }, nodePermissions(e, t) {
      return FS.ignorePermissions ? 0 : t.includes("r") && !(e.mode & 292) || t.includes("w") && !(e.mode & 146) || t.includes("x") && !(e.mode & 73) ? 2 : 0;
    }, mayLookup(e) {
      if (!FS.isDir(e.mode)) return 54;
      var t = FS.nodePermissions(e, "x");
      return t || (e.node_ops.lookup ? 0 : 2);
    }, mayCreate(e, t) {
      if (!FS.isDir(e.mode)) return 54;
      try {
        var r2 = FS.lookupNode(e, t);
        return 20;
      } catch {
      }
      return FS.nodePermissions(e, "wx");
    }, mayDelete(e, t, r2) {
      var a2;
      try {
        a2 = FS.lookupNode(e, t);
      } catch (s4) {
        return s4.errno;
      }
      var o4 = FS.nodePermissions(e, "wx");
      if (o4) return o4;
      if (r2) {
        if (!FS.isDir(a2.mode)) return 54;
        if (FS.isRoot(a2) || FS.getPath(a2) === FS.cwd()) return 10;
      } else if (FS.isDir(a2.mode)) return 31;
      return 0;
    }, mayOpen(e, t) {
      return e ? FS.isLink(e.mode) ? 32 : FS.isDir(e.mode) && (FS.flagsToPermissionString(t) !== "r" || t & 512) ? 31 : FS.nodePermissions(e, FS.flagsToPermissionString(t)) : 44;
    }, MAX_OPEN_FDS: 4096, nextfd() {
      for (var e = 0; e <= FS.MAX_OPEN_FDS; e++) if (!FS.streams[e]) return e;
      throw new FS.ErrnoError(33);
    }, getStreamChecked(e) {
      var t = FS.getStream(e);
      if (!t) throw new FS.ErrnoError(8);
      return t;
    }, getStream: (e) => FS.streams[e], createStream(e, t = -1) {
      return e = Object.assign(new FS.FSStream(), e), t == -1 && (t = FS.nextfd()), e.fd = t, FS.streams[t] = e, e;
    }, closeStream(e) {
      FS.streams[e] = null;
    }, dupStream(e, t = -1) {
      var r2 = FS.createStream(e, t);
      return r2.stream_ops?.dup?.(r2), r2;
    }, chrdev_stream_ops: { open(e) {
      var t = FS.getDevice(e.node.rdev);
      e.stream_ops = t.stream_ops, e.stream_ops.open?.(e);
    }, llseek() {
      throw new FS.ErrnoError(70);
    } }, major: (e) => e >> 8, minor: (e) => e & 255, makedev: (e, t) => e << 8 | t, registerDevice(e, t) {
      FS.devices[e] = { stream_ops: t };
    }, getDevice: (e) => FS.devices[e], getMounts(e) {
      for (var t = [], r2 = [e]; r2.length; ) {
        var a2 = r2.pop();
        t.push(a2), r2.push(...a2.mounts);
      }
      return t;
    }, syncfs(e, t) {
      typeof e == "function" && (t = e, e = false), FS.syncFSRequests++, FS.syncFSRequests > 1 && err(`warning: ${FS.syncFSRequests} FS.syncfs operations in flight at once, probably just doing extra work`);
      var r2 = FS.getMounts(FS.root.mount), a2 = 0;
      function o4(l4) {
        return FS.syncFSRequests--, t(l4);
      }
      function s4(l4) {
        if (l4) return s4.errored ? void 0 : (s4.errored = true, o4(l4));
        ++a2 >= r2.length && o4(null);
      }
      r2.forEach((l4) => {
        if (!l4.type.syncfs) return s4(null);
        l4.type.syncfs(l4, e, s4);
      });
    }, mount(e, t, r2) {
      var a2 = r2 === "/", o4 = !r2, s4;
      if (a2 && FS.root) throw new FS.ErrnoError(10);
      if (!a2 && !o4) {
        var l4 = FS.lookupPath(r2, { follow_mount: false });
        if (r2 = l4.path, s4 = l4.node, FS.isMountpoint(s4)) throw new FS.ErrnoError(10);
        if (!FS.isDir(s4.mode)) throw new FS.ErrnoError(54);
      }
      var n3 = { type: e, opts: t, mountpoint: r2, mounts: [] }, _3 = e.mount(n3);
      return _3.mount = n3, n3.root = _3, a2 ? FS.root = _3 : s4 && (s4.mounted = n3, s4.mount && s4.mount.mounts.push(n3)), _3;
    }, unmount(e) {
      var t = FS.lookupPath(e, { follow_mount: false });
      if (!FS.isMountpoint(t.node)) throw new FS.ErrnoError(28);
      var r2 = t.node, a2 = r2.mounted, o4 = FS.getMounts(a2);
      Object.keys(FS.nameTable).forEach((l4) => {
        for (var n3 = FS.nameTable[l4]; n3; ) {
          var _3 = n3.name_next;
          o4.includes(n3.mount) && FS.destroyNode(n3), n3 = _3;
        }
      }), r2.mounted = null;
      var s4 = r2.mount.mounts.indexOf(a2);
      r2.mount.mounts.splice(s4, 1);
    }, lookup(e, t) {
      return e.node_ops.lookup(e, t);
    }, mknod(e, t, r2) {
      var a2 = FS.lookupPath(e, { parent: true }), o4 = a2.node, s4 = PATH.basename(e);
      if (!s4 || s4 === "." || s4 === "..") throw new FS.ErrnoError(28);
      var l4 = FS.mayCreate(o4, s4);
      if (l4) throw new FS.ErrnoError(l4);
      if (!o4.node_ops.mknod) throw new FS.ErrnoError(63);
      return o4.node_ops.mknod(o4, s4, t, r2);
    }, statfs(e) {
      var t = { bsize: 4096, frsize: 4096, blocks: 1e6, bfree: 5e5, bavail: 5e5, files: FS.nextInode, ffree: FS.nextInode - 1, fsid: 42, flags: 2, namelen: 255 }, r2 = FS.lookupPath(e, { follow: true }).node;
      return r2?.node_ops.statfs && Object.assign(t, r2.node_ops.statfs(r2.mount.opts.root)), t;
    }, create(e, t = 438) {
      return t &= 4095, t |= 32768, FS.mknod(e, t, 0);
    }, mkdir(e, t = 511) {
      return t &= 1023, t |= 16384, FS.mknod(e, t, 0);
    }, mkdirTree(e, t) {
      for (var r2 = e.split("/"), a2 = "", o4 = 0; o4 < r2.length; ++o4) if (r2[o4]) {
        a2 += "/" + r2[o4];
        try {
          FS.mkdir(a2, t);
        } catch (s4) {
          if (s4.errno != 20) throw s4;
        }
      }
    }, mkdev(e, t, r2) {
      return typeof r2 > "u" && (r2 = t, t = 438), t |= 8192, FS.mknod(e, t, r2);
    }, symlink(e, t) {
      if (!PATH_FS.resolve(e)) throw new FS.ErrnoError(44);
      var r2 = FS.lookupPath(t, { parent: true }), a2 = r2.node;
      if (!a2) throw new FS.ErrnoError(44);
      var o4 = PATH.basename(t), s4 = FS.mayCreate(a2, o4);
      if (s4) throw new FS.ErrnoError(s4);
      if (!a2.node_ops.symlink) throw new FS.ErrnoError(63);
      return a2.node_ops.symlink(a2, o4, e);
    }, rename(e, t) {
      var r2 = PATH.dirname(e), a2 = PATH.dirname(t), o4 = PATH.basename(e), s4 = PATH.basename(t), l4, n3, _3;
      if (l4 = FS.lookupPath(e, { parent: true }), n3 = l4.node, l4 = FS.lookupPath(t, { parent: true }), _3 = l4.node, !n3 || !_3) throw new FS.ErrnoError(44);
      if (n3.mount !== _3.mount) throw new FS.ErrnoError(75);
      var m4 = FS.lookupNode(n3, o4), p3 = PATH_FS.relative(e, a2);
      if (p3.charAt(0) !== ".") throw new FS.ErrnoError(28);
      if (p3 = PATH_FS.relative(t, r2), p3.charAt(0) !== ".") throw new FS.ErrnoError(55);
      var d2;
      try {
        d2 = FS.lookupNode(_3, s4);
      } catch {
      }
      if (m4 !== d2) {
        var g6 = FS.isDir(m4.mode), c2 = FS.mayDelete(n3, o4, g6);
        if (c2) throw new FS.ErrnoError(c2);
        if (c2 = d2 ? FS.mayDelete(_3, s4, g6) : FS.mayCreate(_3, s4), c2) throw new FS.ErrnoError(c2);
        if (!n3.node_ops.rename) throw new FS.ErrnoError(63);
        if (FS.isMountpoint(m4) || d2 && FS.isMountpoint(d2)) throw new FS.ErrnoError(10);
        if (_3 !== n3 && (c2 = FS.nodePermissions(n3, "w"), c2)) throw new FS.ErrnoError(c2);
        FS.hashRemoveNode(m4);
        try {
          n3.node_ops.rename(m4, _3, s4), m4.parent = _3;
        } catch (f3) {
          throw f3;
        } finally {
          FS.hashAddNode(m4);
        }
      }
    }, rmdir(e) {
      var t = FS.lookupPath(e, { parent: true }), r2 = t.node, a2 = PATH.basename(e), o4 = FS.lookupNode(r2, a2), s4 = FS.mayDelete(r2, a2, true);
      if (s4) throw new FS.ErrnoError(s4);
      if (!r2.node_ops.rmdir) throw new FS.ErrnoError(63);
      if (FS.isMountpoint(o4)) throw new FS.ErrnoError(10);
      r2.node_ops.rmdir(r2, a2), FS.destroyNode(o4);
    }, readdir(e) {
      var t = FS.lookupPath(e, { follow: true }), r2 = t.node;
      if (!r2.node_ops.readdir) throw new FS.ErrnoError(54);
      return r2.node_ops.readdir(r2);
    }, unlink(e) {
      var t = FS.lookupPath(e, { parent: true }), r2 = t.node;
      if (!r2) throw new FS.ErrnoError(44);
      var a2 = PATH.basename(e), o4 = FS.lookupNode(r2, a2), s4 = FS.mayDelete(r2, a2, false);
      if (s4) throw new FS.ErrnoError(s4);
      if (!r2.node_ops.unlink) throw new FS.ErrnoError(63);
      if (FS.isMountpoint(o4)) throw new FS.ErrnoError(10);
      r2.node_ops.unlink(r2, a2), FS.destroyNode(o4);
    }, readlink(e) {
      var t = FS.lookupPath(e), r2 = t.node;
      if (!r2) throw new FS.ErrnoError(44);
      if (!r2.node_ops.readlink) throw new FS.ErrnoError(28);
      return r2.node_ops.readlink(r2);
    }, stat(e, t) {
      var r2 = FS.lookupPath(e, { follow: !t }), a2 = r2.node;
      if (!a2) throw new FS.ErrnoError(44);
      if (!a2.node_ops.getattr) throw new FS.ErrnoError(63);
      return a2.node_ops.getattr(a2);
    }, lstat(e) {
      return FS.stat(e, true);
    }, chmod(e, t, r2) {
      var a2;
      if (typeof e == "string") {
        var o4 = FS.lookupPath(e, { follow: !r2 });
        a2 = o4.node;
      } else a2 = e;
      if (!a2.node_ops.setattr) throw new FS.ErrnoError(63);
      a2.node_ops.setattr(a2, { mode: t & 4095 | a2.mode & -4096, ctime: Date.now() });
    }, lchmod(e, t) {
      FS.chmod(e, t, true);
    }, fchmod(e, t) {
      var r2 = FS.getStreamChecked(e);
      FS.chmod(r2.node, t);
    }, chown(e, t, r2, a2) {
      var o4;
      if (typeof e == "string") {
        var s4 = FS.lookupPath(e, { follow: !a2 });
        o4 = s4.node;
      } else o4 = e;
      if (!o4.node_ops.setattr) throw new FS.ErrnoError(63);
      o4.node_ops.setattr(o4, { timestamp: Date.now() });
    }, lchown(e, t, r2) {
      FS.chown(e, t, r2, true);
    }, fchown(e, t, r2) {
      var a2 = FS.getStreamChecked(e);
      FS.chown(a2.node, t, r2);
    }, truncate(e, t) {
      if (t < 0) throw new FS.ErrnoError(28);
      var r2;
      if (typeof e == "string") {
        var a2 = FS.lookupPath(e, { follow: true });
        r2 = a2.node;
      } else r2 = e;
      if (!r2.node_ops.setattr) throw new FS.ErrnoError(63);
      if (FS.isDir(r2.mode)) throw new FS.ErrnoError(31);
      if (!FS.isFile(r2.mode)) throw new FS.ErrnoError(28);
      var o4 = FS.nodePermissions(r2, "w");
      if (o4) throw new FS.ErrnoError(o4);
      r2.node_ops.setattr(r2, { size: t, timestamp: Date.now() });
    }, ftruncate(e, t) {
      var r2 = FS.getStreamChecked(e);
      if (!(r2.flags & 2097155)) throw new FS.ErrnoError(28);
      FS.truncate(r2.node, t);
    }, utime(e, t, r2) {
      var a2 = FS.lookupPath(e, { follow: true }), o4 = a2.node;
      o4.node_ops.setattr(o4, { atime: t, mtime: r2 });
    }, open(e, t, r2 = 438) {
      if (e === "") throw new FS.ErrnoError(44);
      t = typeof t == "string" ? FS_modeStringToFlags(t) : t, t & 64 ? r2 = r2 & 4095 | 32768 : r2 = 0;
      var a2;
      if (typeof e == "object") a2 = e;
      else {
        var o4 = FS.lookupPath(e, { follow: !(t & 131072), noent_okay: true });
        a2 = o4.node, e = o4.path;
      }
      var s4 = false;
      if (t & 64) if (a2) {
        if (t & 128) throw new FS.ErrnoError(20);
      } else a2 = FS.mknod(e, r2, 0), s4 = true;
      if (!a2) throw new FS.ErrnoError(44);
      if (FS.isChrdev(a2.mode) && (t &= -513), t & 65536 && !FS.isDir(a2.mode)) throw new FS.ErrnoError(54);
      if (!s4) {
        var l4 = FS.mayOpen(a2, t);
        if (l4) throw new FS.ErrnoError(l4);
      }
      t & 512 && !s4 && FS.truncate(a2, 0), t &= -131713;
      var n3 = FS.createStream({ node: a2, path: FS.getPath(a2), flags: t, seekable: true, position: 0, stream_ops: a2.stream_ops, ungotten: [], error: false });
      return n3.stream_ops.open && n3.stream_ops.open(n3), Module.logReadFiles && !(t & 1) && (e in FS.readFiles || (FS.readFiles[e] = 1)), n3;
    }, close(e) {
      if (FS.isClosed(e)) throw new FS.ErrnoError(8);
      e.getdents && (e.getdents = null);
      try {
        e.stream_ops.close && e.stream_ops.close(e);
      } catch (t) {
        throw t;
      } finally {
        FS.closeStream(e.fd);
      }
      e.fd = null;
    }, isClosed(e) {
      return e.fd === null;
    }, llseek(e, t, r2) {
      if (FS.isClosed(e)) throw new FS.ErrnoError(8);
      if (!e.seekable || !e.stream_ops.llseek) throw new FS.ErrnoError(70);
      if (r2 != 0 && r2 != 1 && r2 != 2) throw new FS.ErrnoError(28);
      return e.position = e.stream_ops.llseek(e, t, r2), e.ungotten = [], e.position;
    }, read(e, t, r2, a2, o4) {
      if (a2 < 0 || o4 < 0) throw new FS.ErrnoError(28);
      if (FS.isClosed(e)) throw new FS.ErrnoError(8);
      if ((e.flags & 2097155) === 1) throw new FS.ErrnoError(8);
      if (FS.isDir(e.node.mode)) throw new FS.ErrnoError(31);
      if (!e.stream_ops.read) throw new FS.ErrnoError(28);
      var s4 = typeof o4 < "u";
      if (!s4) o4 = e.position;
      else if (!e.seekable) throw new FS.ErrnoError(70);
      var l4 = e.stream_ops.read(e, t, r2, a2, o4);
      return s4 || (e.position += l4), l4;
    }, write(e, t, r2, a2, o4, s4) {
      if (a2 < 0 || o4 < 0) throw new FS.ErrnoError(28);
      if (FS.isClosed(e)) throw new FS.ErrnoError(8);
      if (!(e.flags & 2097155)) throw new FS.ErrnoError(8);
      if (FS.isDir(e.node.mode)) throw new FS.ErrnoError(31);
      if (!e.stream_ops.write) throw new FS.ErrnoError(28);
      e.seekable && e.flags & 1024 && FS.llseek(e, 0, 2);
      var l4 = typeof o4 < "u";
      if (!l4) o4 = e.position;
      else if (!e.seekable) throw new FS.ErrnoError(70);
      var n3 = e.stream_ops.write(e, t, r2, a2, o4, s4);
      return l4 || (e.position += n3), n3;
    }, allocate(e, t, r2) {
      if (FS.isClosed(e)) throw new FS.ErrnoError(8);
      if (t < 0 || r2 <= 0) throw new FS.ErrnoError(28);
      if (!(e.flags & 2097155)) throw new FS.ErrnoError(8);
      if (!FS.isFile(e.node.mode) && !FS.isDir(e.node.mode)) throw new FS.ErrnoError(43);
      if (!e.stream_ops.allocate) throw new FS.ErrnoError(138);
      e.stream_ops.allocate(e, t, r2);
    }, mmap(e, t, r2, a2, o4) {
      if (a2 & 2 && !(o4 & 2) && (e.flags & 2097155) !== 2) throw new FS.ErrnoError(2);
      if ((e.flags & 2097155) === 1) throw new FS.ErrnoError(2);
      if (!e.stream_ops.mmap) throw new FS.ErrnoError(43);
      if (!t) throw new FS.ErrnoError(28);
      return e.stream_ops.mmap(e, t, r2, a2, o4);
    }, msync(e, t, r2, a2, o4) {
      return e.stream_ops.msync ? e.stream_ops.msync(e, t, r2, a2, o4) : 0;
    }, ioctl(e, t, r2) {
      if (!e.stream_ops.ioctl) throw new FS.ErrnoError(59);
      return e.stream_ops.ioctl(e, t, r2);
    }, readFile(e, t = {}) {
      if (t.flags = t.flags || 0, t.encoding = t.encoding || "binary", t.encoding !== "utf8" && t.encoding !== "binary") throw new Error(`Invalid encoding type "${t.encoding}"`);
      var r2, a2 = FS.open(e, t.flags), o4 = FS.stat(e), s4 = o4.size, l4 = new Uint8Array(s4);
      return FS.read(a2, l4, 0, s4, 0), t.encoding === "utf8" ? r2 = UTF8ArrayToString(l4) : t.encoding === "binary" && (r2 = l4), FS.close(a2), r2;
    }, writeFile(e, t, r2 = {}) {
      r2.flags = r2.flags || 577;
      var a2 = FS.open(e, r2.flags, r2.mode);
      if (typeof t == "string") {
        var o4 = new Uint8Array(lengthBytesUTF8(t) + 1), s4 = stringToUTF8Array(t, o4, 0, o4.length);
        FS.write(a2, o4, 0, s4, void 0, r2.canOwn);
      } else if (ArrayBuffer.isView(t)) FS.write(a2, t, 0, t.byteLength, void 0, r2.canOwn);
      else throw new Error("Unsupported data type");
      FS.close(a2);
    }, cwd: () => FS.currentPath, chdir(e) {
      var t = FS.lookupPath(e, { follow: true });
      if (t.node === null) throw new FS.ErrnoError(44);
      if (!FS.isDir(t.node.mode)) throw new FS.ErrnoError(54);
      var r2 = FS.nodePermissions(t.node, "x");
      if (r2) throw new FS.ErrnoError(r2);
      FS.currentPath = t.path;
    }, createDefaultDirectories() {
      FS.mkdir("/tmp"), FS.mkdir("/home"), FS.mkdir("/home/web_user");
    }, createDefaultDevices() {
      FS.mkdir("/dev"), FS.registerDevice(FS.makedev(1, 3), { read: () => 0, write: (a2, o4, s4, l4, n3) => l4, llseek: () => 0 }), FS.mkdev("/dev/null", FS.makedev(1, 3)), TTY.register(FS.makedev(5, 0), TTY.default_tty_ops), TTY.register(FS.makedev(6, 0), TTY.default_tty1_ops), FS.mkdev("/dev/tty", FS.makedev(5, 0)), FS.mkdev("/dev/tty1", FS.makedev(6, 0));
      var e = new Uint8Array(1024), t = 0, r2 = () => (t === 0 && (t = randomFill(e).byteLength), e[--t]);
      FS.createDevice("/dev", "random", r2), FS.createDevice("/dev", "urandom", r2), FS.mkdir("/dev/shm"), FS.mkdir("/dev/shm/tmp");
    }, createSpecialDirectories() {
      FS.mkdir("/proc");
      var e = FS.mkdir("/proc/self");
      FS.mkdir("/proc/self/fd"), FS.mount({ mount() {
        var t = FS.createNode(e, "fd", 16895, 73);
        return t.stream_ops = { llseek: MEMFS.stream_ops.llseek }, t.node_ops = { lookup(r2, a2) {
          var o4 = +a2, s4 = FS.getStreamChecked(o4), l4 = { parent: null, mount: { mountpoint: "fake" }, node_ops: { readlink: () => s4.path }, id: o4 + 1 };
          return l4.parent = l4, l4;
        }, readdir() {
          return Array.from(FS.streams.entries()).filter(([r2, a2]) => a2).map(([r2, a2]) => r2.toString());
        } }, t;
      } }, {}, "/proc/self/fd");
    }, createStandardStreams(e, t, r2) {
      e ? FS.createDevice("/dev", "stdin", e) : FS.symlink("/dev/tty", "/dev/stdin"), t ? FS.createDevice("/dev", "stdout", null, t) : FS.symlink("/dev/tty", "/dev/stdout"), r2 ? FS.createDevice("/dev", "stderr", null, r2) : FS.symlink("/dev/tty1", "/dev/stderr");
      var a2 = FS.open("/dev/stdin", 0), o4 = FS.open("/dev/stdout", 1), s4 = FS.open("/dev/stderr", 1);
    }, staticInit() {
      FS.nameTable = new Array(4096), FS.mount(MEMFS, {}, "/"), FS.createDefaultDirectories(), FS.createDefaultDevices(), FS.createSpecialDirectories(), FS.filesystems = { MEMFS, IDBFS, NODEFS };
    }, init(e, t, r2) {
      FS.initialized = true, e ?? (e = Module.stdin), t ?? (t = Module.stdout), r2 ?? (r2 = Module.stderr), FS.createStandardStreams(e, t, r2);
    }, quit() {
      FS.initialized = false, _fflush(0);
      for (var e = 0; e < FS.streams.length; e++) {
        var t = FS.streams[e];
        t && FS.close(t);
      }
    }, findObject(e, t) {
      var r2 = FS.analyzePath(e, t);
      return r2.exists ? r2.object : null;
    }, analyzePath(e, t) {
      try {
        var r2 = FS.lookupPath(e, { follow: !t });
        e = r2.path;
      } catch {
      }
      var a2 = { isRoot: false, exists: false, error: 0, name: null, path: null, object: null, parentExists: false, parentPath: null, parentObject: null };
      try {
        var r2 = FS.lookupPath(e, { parent: true });
        a2.parentExists = true, a2.parentPath = r2.path, a2.parentObject = r2.node, a2.name = PATH.basename(e), r2 = FS.lookupPath(e, { follow: !t }), a2.exists = true, a2.path = r2.path, a2.object = r2.node, a2.name = r2.node.name, a2.isRoot = r2.path === "/";
      } catch (o4) {
        a2.error = o4.errno;
      }
      return a2;
    }, createPath(e, t, r2, a2) {
      e = typeof e == "string" ? e : FS.getPath(e);
      for (var o4 = t.split("/").reverse(); o4.length; ) {
        var s4 = o4.pop();
        if (s4) {
          var l4 = PATH.join2(e, s4);
          try {
            FS.mkdir(l4);
          } catch {
          }
          e = l4;
        }
      }
      return l4;
    }, createFile(e, t, r2, a2, o4) {
      var s4 = PATH.join2(typeof e == "string" ? e : FS.getPath(e), t), l4 = FS_getMode(a2, o4);
      return FS.create(s4, l4);
    }, createDataFile(e, t, r2, a2, o4, s4) {
      var l4 = t;
      e && (e = typeof e == "string" ? e : FS.getPath(e), l4 = t ? PATH.join2(e, t) : e);
      var n3 = FS_getMode(a2, o4), _3 = FS.create(l4, n3);
      if (r2) {
        if (typeof r2 == "string") {
          for (var m4 = new Array(r2.length), p3 = 0, d2 = r2.length; p3 < d2; ++p3) m4[p3] = r2.charCodeAt(p3);
          r2 = m4;
        }
        FS.chmod(_3, n3 | 146);
        var g6 = FS.open(_3, 577);
        FS.write(g6, r2, 0, r2.length, 0, s4), FS.close(g6), FS.chmod(_3, n3);
      }
    }, createDevice(e, t, r2, a2) {
      var n3;
      var o4 = PATH.join2(typeof e == "string" ? e : FS.getPath(e), t), s4 = FS_getMode(!!r2, !!a2);
      (n3 = FS.createDevice).major ?? (n3.major = 64);
      var l4 = FS.makedev(FS.createDevice.major++, 0);
      return FS.registerDevice(l4, { open(_3) {
        _3.seekable = false;
      }, close(_3) {
        a2?.buffer?.length && a2(10);
      }, read(_3, m4, p3, d2, g6) {
        for (var c2 = 0, f3 = 0; f3 < d2; f3++) {
          var u3;
          try {
            u3 = r2();
          } catch {
            throw new FS.ErrnoError(29);
          }
          if (u3 === void 0 && c2 === 0) throw new FS.ErrnoError(6);
          if (u3 == null) break;
          c2++, m4[p3 + f3] = u3;
        }
        return c2 && (_3.node.atime = Date.now()), c2;
      }, write(_3, m4, p3, d2, g6) {
        for (var c2 = 0; c2 < d2; c2++) try {
          a2(m4[p3 + c2]);
        } catch {
          throw new FS.ErrnoError(29);
        }
        return d2 && (_3.node.mtime = _3.node.ctime = Date.now()), c2;
      } }), FS.mkdev(o4, s4, l4);
    }, forceLoadFile(e) {
      if (e.isDevice || e.isFolder || e.link || e.contents) return true;
      if (typeof XMLHttpRequest < "u") throw new Error("Lazy loading should have been performed (contents set) in createLazyFile, but it was not. Lazy loading only works in web workers. Use --embed-file or --preload-file in emcc on the main thread.");
      try {
        e.contents = readBinary(e.url), e.usedBytes = e.contents.length;
      } catch {
        throw new FS.ErrnoError(29);
      }
    }, createLazyFile(e, t, r2, a2, o4) {
      class s4 {
        constructor() {
          P(this, "lengthKnown", false);
          P(this, "chunks", []);
        }
        get(c2) {
          if (!(c2 > this.length - 1 || c2 < 0)) {
            var f3 = c2 % this.chunkSize, u3 = c2 / this.chunkSize | 0;
            return this.getter(u3)[f3];
          }
        }
        setDataGetter(c2) {
          this.getter = c2;
        }
        cacheLength() {
          var c2 = new XMLHttpRequest();
          if (c2.open("HEAD", r2, false), c2.send(null), !(c2.status >= 200 && c2.status < 300 || c2.status === 304)) throw new Error("Couldn't load " + r2 + ". Status: " + c2.status);
          var f3 = Number(c2.getResponseHeader("Content-length")), u3, w4 = (u3 = c2.getResponseHeader("Accept-Ranges")) && u3 === "bytes", h3 = (u3 = c2.getResponseHeader("Content-Encoding")) && u3 === "gzip", S3 = 1024 * 1024;
          w4 || (S3 = f3);
          var M3 = (x5, E2) => {
            if (x5 > E2) throw new Error("invalid range (" + x5 + ", " + E2 + ") or no bytes requested!");
            if (E2 > f3 - 1) throw new Error("only " + f3 + " bytes available! programmer error!");
            var b4 = new XMLHttpRequest();
            if (b4.open("GET", r2, false), f3 !== S3 && b4.setRequestHeader("Range", "bytes=" + x5 + "-" + E2), b4.responseType = "arraybuffer", b4.overrideMimeType && b4.overrideMimeType("text/plain; charset=x-user-defined"), b4.send(null), !(b4.status >= 200 && b4.status < 300 || b4.status === 304)) throw new Error("Couldn't load " + r2 + ". Status: " + b4.status);
            return b4.response !== void 0 ? new Uint8Array(b4.response || []) : intArrayFromString(b4.responseText || "", true);
          }, y3 = this;
          y3.setDataGetter((x5) => {
            var E2 = x5 * S3, b4 = (x5 + 1) * S3 - 1;
            if (b4 = Math.min(b4, f3 - 1), typeof y3.chunks[x5] > "u" && (y3.chunks[x5] = M3(E2, b4)), typeof y3.chunks[x5] > "u") throw new Error("doXHR failed!");
            return y3.chunks[x5];
          }), (h3 || !f3) && (S3 = f3 = 1, f3 = this.getter(0).length, S3 = f3, out("LazyFiles on gzip forces download of the whole file when length is accessed")), this._length = f3, this._chunkSize = S3, this.lengthKnown = true;
        }
        get length() {
          return this.lengthKnown || this.cacheLength(), this._length;
        }
        get chunkSize() {
          return this.lengthKnown || this.cacheLength(), this._chunkSize;
        }
      }
      if (typeof XMLHttpRequest < "u") {
        if (!ENVIRONMENT_IS_WORKER) throw "Cannot do synchronous binary XHRs outside webworkers in modern browsers. Use --embed-file or --preload-file in emcc";
        var l4 = new s4(), n3 = { isDevice: false, contents: l4 };
      } else var n3 = { isDevice: false, url: r2 };
      var _3 = FS.createFile(e, t, n3, a2, o4);
      n3.contents ? _3.contents = n3.contents : n3.url && (_3.contents = null, _3.url = n3.url), Object.defineProperties(_3, { usedBytes: { get: function() {
        return this.contents.length;
      } } });
      var m4 = {}, p3 = Object.keys(_3.stream_ops);
      p3.forEach((g6) => {
        var c2 = _3.stream_ops[g6];
        m4[g6] = (...f3) => (FS.forceLoadFile(_3), c2(...f3));
      });
      function d2(g6, c2, f3, u3, w4) {
        var h3 = g6.node.contents;
        if (w4 >= h3.length) return 0;
        var S3 = Math.min(h3.length - w4, u3);
        if (h3.slice) for (var M3 = 0; M3 < S3; M3++) c2[f3 + M3] = h3[w4 + M3];
        else for (var M3 = 0; M3 < S3; M3++) c2[f3 + M3] = h3.get(w4 + M3);
        return S3;
      }
      return m4.read = (g6, c2, f3, u3, w4) => (FS.forceLoadFile(_3), d2(g6, c2, f3, u3, w4)), m4.mmap = (g6, c2, f3, u3, w4) => {
        FS.forceLoadFile(_3);
        var h3 = mmapAlloc(c2);
        if (!h3) throw new FS.ErrnoError(48);
        return d2(g6, HEAP8, h3, c2, f3), { ptr: h3, allocated: true };
      }, _3.stream_ops = m4, _3;
    } }, SYSCALLS = { DEFAULT_POLLMASK: 5, calculateAt(e, t, r2) {
      if (PATH.isAbs(t)) return t;
      var a2;
      if (e === -100) a2 = FS.cwd();
      else {
        var o4 = SYSCALLS.getStreamFromFD(e);
        a2 = o4.path;
      }
      if (t.length == 0) {
        if (!r2) throw new FS.ErrnoError(44);
        return a2;
      }
      return a2 + "/" + t;
    }, doStat(e, t, r2) {
      var a2 = e(t);
      HEAP32[r2 >> 2] = a2.dev, HEAP32[r2 + 4 >> 2] = a2.mode, HEAPU32[r2 + 8 >> 2] = a2.nlink, HEAP32[r2 + 12 >> 2] = a2.uid, HEAP32[r2 + 16 >> 2] = a2.gid, HEAP32[r2 + 20 >> 2] = a2.rdev, HEAP64[r2 + 24 >> 3] = BigInt(a2.size), HEAP32[r2 + 32 >> 2] = 4096, HEAP32[r2 + 36 >> 2] = a2.blocks;
      var o4 = a2.atime.getTime(), s4 = a2.mtime.getTime(), l4 = a2.ctime.getTime();
      return HEAP64[r2 + 40 >> 3] = BigInt(Math.floor(o4 / 1e3)), HEAPU32[r2 + 48 >> 2] = o4 % 1e3 * 1e3 * 1e3, HEAP64[r2 + 56 >> 3] = BigInt(Math.floor(s4 / 1e3)), HEAPU32[r2 + 64 >> 2] = s4 % 1e3 * 1e3 * 1e3, HEAP64[r2 + 72 >> 3] = BigInt(Math.floor(l4 / 1e3)), HEAPU32[r2 + 80 >> 2] = l4 % 1e3 * 1e3 * 1e3, HEAP64[r2 + 88 >> 3] = BigInt(a2.ino), 0;
    }, doMsync(e, t, r2, a2, o4) {
      if (!FS.isFile(t.node.mode)) throw new FS.ErrnoError(43);
      if (a2 & 2) return 0;
      var s4 = HEAPU8.slice(e, e + r2);
      FS.msync(t, s4, o4, r2, a2);
    }, getStreamFromFD(e) {
      var t = FS.getStreamChecked(e);
      return t;
    }, varargs: void 0, getStr(e) {
      var t = UTF8ToString(e);
      return t;
    } }, ___syscall__newselect = function(e, t, r2, a2, o4) {
      try {
        for (var s4 = 0, l4 = t ? HEAP32[t >> 2] : 0, n3 = t ? HEAP32[t + 4 >> 2] : 0, _3 = r2 ? HEAP32[r2 >> 2] : 0, m4 = r2 ? HEAP32[r2 + 4 >> 2] : 0, p3 = a2 ? HEAP32[a2 >> 2] : 0, d2 = a2 ? HEAP32[a2 + 4 >> 2] : 0, g6 = 0, c2 = 0, f3 = 0, u3 = 0, w4 = 0, h3 = 0, S3 = (t ? HEAP32[t >> 2] : 0) | (r2 ? HEAP32[r2 >> 2] : 0) | (a2 ? HEAP32[a2 >> 2] : 0), M3 = (t ? HEAP32[t + 4 >> 2] : 0) | (r2 ? HEAP32[r2 + 4 >> 2] : 0) | (a2 ? HEAP32[a2 + 4 >> 2] : 0), y3 = (z3, P4, U3, A2) => z3 < 32 ? P4 & A2 : U3 & A2, x5 = 0; x5 < e; x5++) {
          var E2 = 1 << x5 % 32;
          if (y3(x5, S3, M3, E2)) {
            var b4 = SYSCALLS.getStreamFromFD(x5), T3 = SYSCALLS.DEFAULT_POLLMASK;
            if (b4.stream_ops.poll) {
              var D4 = -1;
              if (o4) {
                var X2 = t ? HEAP32[o4 >> 2] : 0, R4 = t ? HEAP32[o4 + 4 >> 2] : 0;
                D4 = (X2 + R4 / 1e6) * 1e3;
              }
              T3 = b4.stream_ops.poll(b4, D4);
            }
            T3 & 1 && y3(x5, l4, n3, E2) && (x5 < 32 ? g6 = g6 | E2 : c2 = c2 | E2, s4++), T3 & 4 && y3(x5, _3, m4, E2) && (x5 < 32 ? f3 = f3 | E2 : u3 = u3 | E2, s4++), T3 & 2 && y3(x5, p3, d2, E2) && (x5 < 32 ? w4 = w4 | E2 : h3 = h3 | E2, s4++);
          }
        }
        return t && (HEAP32[t >> 2] = g6, HEAP32[t + 4 >> 2] = c2), r2 && (HEAP32[r2 >> 2] = f3, HEAP32[r2 + 4 >> 2] = u3), a2 && (HEAP32[a2 >> 2] = w4, HEAP32[a2 + 4 >> 2] = h3), s4;
      } catch (z3) {
        if (typeof FS > "u" || z3.name !== "ErrnoError") throw z3;
        return -z3.errno;
      }
    };
    ___syscall__newselect.sig = "iipppp";
    var SOCKFS = { websocketArgs: {}, callbacks: {}, on(e, t) {
      SOCKFS.callbacks[e] = t;
    }, emit(e, t) {
      SOCKFS.callbacks[e]?.(t);
    }, mount(e) {
      return SOCKFS.websocketArgs = Module.websocket || {}, (Module.websocket ?? (Module.websocket = {})).on = SOCKFS.on, FS.createNode(null, "/", 16895, 0);
    }, createSocket(e, t, r2) {
      t &= -526337;
      var a2 = t == 1;
      if (a2 && r2 && r2 != 6) throw new FS.ErrnoError(66);
      var o4 = { family: e, type: t, protocol: r2, server: null, error: null, peers: {}, pending: [], recv_queue: [], sock_ops: SOCKFS.websocket_sock_ops }, s4 = SOCKFS.nextname(), l4 = FS.createNode(SOCKFS.root, s4, 49152, 0);
      l4.sock = o4;
      var n3 = FS.createStream({ path: s4, node: l4, flags: 2, seekable: false, stream_ops: SOCKFS.stream_ops });
      return o4.stream = n3, o4;
    }, getSocket(e) {
      var t = FS.getStream(e);
      return !t || !FS.isSocket(t.node.mode) ? null : t.node.sock;
    }, stream_ops: { poll(e) {
      var t = e.node.sock;
      return t.sock_ops.poll(t);
    }, ioctl(e, t, r2) {
      var a2 = e.node.sock;
      return a2.sock_ops.ioctl(a2, t, r2);
    }, read(e, t, r2, a2, o4) {
      var s4 = e.node.sock, l4 = s4.sock_ops.recvmsg(s4, a2);
      return l4 ? (t.set(l4.buffer, r2), l4.buffer.length) : 0;
    }, write(e, t, r2, a2, o4) {
      var s4 = e.node.sock;
      return s4.sock_ops.sendmsg(s4, t, r2, a2);
    }, close(e) {
      var t = e.node.sock;
      t.sock_ops.close(t);
    } }, nextname() {
      return SOCKFS.nextname.current || (SOCKFS.nextname.current = 0), `socket[${SOCKFS.nextname.current++}]`;
    }, websocket_sock_ops: { createPeer(e, t, r2) {
      var a2;
      if (typeof t == "object" && (a2 = t, t = null, r2 = null), a2) if (a2._socket) t = a2._socket.remoteAddress, r2 = a2._socket.remotePort;
      else {
        var o4 = /ws[s]?:\/\/([^:]+):(\d+)/.exec(a2.url);
        if (!o4) throw new Error("WebSocket URL must be in the format ws(s)://address:port");
        t = o4[1], r2 = parseInt(o4[2], 10);
      }
      else try {
        var s4 = "ws:#".replace("#", "//"), l4 = "binary", n3 = void 0;
        if (SOCKFS.websocketArgs.url && (s4 = SOCKFS.websocketArgs.url), SOCKFS.websocketArgs.subprotocol ? l4 = SOCKFS.websocketArgs.subprotocol : SOCKFS.websocketArgs.subprotocol === null && (l4 = "null"), s4 === "ws://" || s4 === "wss://") {
          var _3 = t.split("/");
          s4 = s4 + _3[0] + ":" + r2 + "/" + _3.slice(1).join("/");
        }
        l4 !== "null" && (l4 = l4.replace(/^ +| +$/g, "").split(/ *, */), n3 = l4);
        var m4;
        ENVIRONMENT_IS_NODE ? m4 = require("ws") : m4 = WebSocket, a2 = new m4(s4, n3), a2.binaryType = "arraybuffer";
      } catch {
        throw new FS.ErrnoError(23);
      }
      var p3 = { addr: t, port: r2, socket: a2, msg_send_queue: [] };
      return SOCKFS.websocket_sock_ops.addPeer(e, p3), SOCKFS.websocket_sock_ops.handlePeerEvents(e, p3), e.type === 2 && typeof e.sport < "u" && p3.msg_send_queue.push(new Uint8Array([255, 255, 255, 255, 112, 111, 114, 116, (e.sport & 65280) >> 8, e.sport & 255])), p3;
    }, getPeer(e, t, r2) {
      return e.peers[t + ":" + r2];
    }, addPeer(e, t) {
      e.peers[t.addr + ":" + t.port] = t;
    }, removePeer(e, t) {
      delete e.peers[t.addr + ":" + t.port];
    }, handlePeerEvents(e, t) {
      var r2 = true, a2 = function() {
        e.connecting = false, SOCKFS.emit("open", e.stream.fd);
        try {
          for (var s4 = t.msg_send_queue.shift(); s4; ) t.socket.send(s4), s4 = t.msg_send_queue.shift();
        } catch {
          t.socket.close();
        }
      };
      function o4(s4) {
        if (typeof s4 == "string") {
          var l4 = new TextEncoder();
          s4 = l4.encode(s4);
        } else {
          if (assert(s4.byteLength !== void 0), s4.byteLength == 0) return;
          s4 = new Uint8Array(s4);
        }
        var n3 = r2;
        if (r2 = false, n3 && s4.length === 10 && s4[0] === 255 && s4[1] === 255 && s4[2] === 255 && s4[3] === 255 && s4[4] === 112 && s4[5] === 111 && s4[6] === 114 && s4[7] === 116) {
          var _3 = s4[8] << 8 | s4[9];
          SOCKFS.websocket_sock_ops.removePeer(e, t), t.port = _3, SOCKFS.websocket_sock_ops.addPeer(e, t);
          return;
        }
        e.recv_queue.push({ addr: t.addr, port: t.port, data: s4 }), SOCKFS.emit("message", e.stream.fd);
      }
      ENVIRONMENT_IS_NODE ? (t.socket.on("open", a2), t.socket.on("message", function(s4, l4) {
        l4 && o4(new Uint8Array(s4).buffer);
      }), t.socket.on("close", function() {
        SOCKFS.emit("close", e.stream.fd);
      }), t.socket.on("error", function(s4) {
        e.error = 14, SOCKFS.emit("error", [e.stream.fd, e.error, "ECONNREFUSED: Connection refused"]);
      })) : (t.socket.onopen = a2, t.socket.onclose = function() {
        SOCKFS.emit("close", e.stream.fd);
      }, t.socket.onmessage = function(l4) {
        o4(l4.data);
      }, t.socket.onerror = function(s4) {
        e.error = 14, SOCKFS.emit("error", [e.stream.fd, e.error, "ECONNREFUSED: Connection refused"]);
      });
    }, poll(e) {
      if (e.type === 1 && e.server) return e.pending.length ? 65 : 0;
      var t = 0, r2 = e.type === 1 ? SOCKFS.websocket_sock_ops.getPeer(e, e.daddr, e.dport) : null;
      return (e.recv_queue.length || !r2 || r2 && r2.socket.readyState === r2.socket.CLOSING || r2 && r2.socket.readyState === r2.socket.CLOSED) && (t |= 65), (!r2 || r2 && r2.socket.readyState === r2.socket.OPEN) && (t |= 4), (r2 && r2.socket.readyState === r2.socket.CLOSING || r2 && r2.socket.readyState === r2.socket.CLOSED) && (e.connecting ? t |= 4 : t |= 16), t;
    }, ioctl(e, t, r2) {
      switch (t) {
        case 21531:
          var a2 = 0;
          return e.recv_queue.length && (a2 = e.recv_queue[0].data.length), HEAP32[r2 >> 2] = a2, 0;
        default:
          return 28;
      }
    }, close(e) {
      if (e.server) {
        try {
          e.server.close();
        } catch {
        }
        e.server = null;
      }
      for (var t = Object.keys(e.peers), r2 = 0; r2 < t.length; r2++) {
        var a2 = e.peers[t[r2]];
        try {
          a2.socket.close();
        } catch {
        }
        SOCKFS.websocket_sock_ops.removePeer(e, a2);
      }
      return 0;
    }, bind(e, t, r2) {
      if (typeof e.saddr < "u" || typeof e.sport < "u") throw new FS.ErrnoError(28);
      if (e.saddr = t, e.sport = r2, e.type === 2) {
        e.server && (e.server.close(), e.server = null);
        try {
          e.sock_ops.listen(e, 0);
        } catch (a2) {
          if (a2.name !== "ErrnoError" || a2.errno !== 138) throw a2;
        }
      }
    }, connect(e, t, r2) {
      if (e.server) throw new FS.ErrnoError(138);
      if (typeof e.daddr < "u" && typeof e.dport < "u") {
        var a2 = SOCKFS.websocket_sock_ops.getPeer(e, e.daddr, e.dport);
        if (a2) throw a2.socket.readyState === a2.socket.CONNECTING ? new FS.ErrnoError(7) : new FS.ErrnoError(30);
      }
      var o4 = SOCKFS.websocket_sock_ops.createPeer(e, t, r2);
      e.daddr = o4.addr, e.dport = o4.port, e.connecting = true;
    }, listen(e, t) {
      if (!ENVIRONMENT_IS_NODE) throw new FS.ErrnoError(138);
      if (e.server) throw new FS.ErrnoError(28);
      var r2 = require("ws").Server, a2 = e.saddr;
      e.server = new r2({ host: a2, port: e.sport }), SOCKFS.emit("listen", e.stream.fd), e.server.on("connection", function(o4) {
        if (e.type === 1) {
          var s4 = SOCKFS.createSocket(e.family, e.type, e.protocol), l4 = SOCKFS.websocket_sock_ops.createPeer(s4, o4);
          s4.daddr = l4.addr, s4.dport = l4.port, e.pending.push(s4), SOCKFS.emit("connection", s4.stream.fd);
        } else SOCKFS.websocket_sock_ops.createPeer(e, o4), SOCKFS.emit("connection", e.stream.fd);
      }), e.server.on("close", function() {
        SOCKFS.emit("close", e.stream.fd), e.server = null;
      }), e.server.on("error", function(o4) {
        e.error = 23, SOCKFS.emit("error", [e.stream.fd, e.error, "EHOSTUNREACH: Host is unreachable"]);
      });
    }, accept(e) {
      if (!e.server || !e.pending.length) throw new FS.ErrnoError(28);
      var t = e.pending.shift();
      return t.stream.flags = e.stream.flags, t;
    }, getname(e, t) {
      var r2, a2;
      if (t) {
        if (e.daddr === void 0 || e.dport === void 0) throw new FS.ErrnoError(53);
        r2 = e.daddr, a2 = e.dport;
      } else r2 = e.saddr || 0, a2 = e.sport || 0;
      return { addr: r2, port: a2 };
    }, sendmsg(e, t, r2, a2, o4, s4) {
      if (e.type === 2) {
        if ((o4 === void 0 || s4 === void 0) && (o4 = e.daddr, s4 = e.dport), o4 === void 0 || s4 === void 0) throw new FS.ErrnoError(17);
      } else o4 = e.daddr, s4 = e.dport;
      var l4 = SOCKFS.websocket_sock_ops.getPeer(e, o4, s4);
      if (e.type === 1 && (!l4 || l4.socket.readyState === l4.socket.CLOSING || l4.socket.readyState === l4.socket.CLOSED)) throw new FS.ErrnoError(53);
      ArrayBuffer.isView(t) && (r2 += t.byteOffset, t = t.buffer);
      var n3 = t.slice(r2, r2 + a2);
      if (!l4 || l4.socket.readyState !== l4.socket.OPEN) return e.type === 2 && (!l4 || l4.socket.readyState === l4.socket.CLOSING || l4.socket.readyState === l4.socket.CLOSED) && (l4 = SOCKFS.websocket_sock_ops.createPeer(e, o4, s4)), l4.msg_send_queue.push(n3), a2;
      try {
        return l4.socket.send(n3), a2;
      } catch {
        throw new FS.ErrnoError(28);
      }
    }, recvmsg(e, t) {
      if (e.type === 1 && e.server) throw new FS.ErrnoError(53);
      var r2 = e.recv_queue.shift();
      if (!r2) {
        if (e.type === 1) {
          var a2 = SOCKFS.websocket_sock_ops.getPeer(e, e.daddr, e.dport);
          if (!a2) throw new FS.ErrnoError(53);
          if (a2.socket.readyState === a2.socket.CLOSING || a2.socket.readyState === a2.socket.CLOSED) return null;
          throw new FS.ErrnoError(6);
        }
        throw new FS.ErrnoError(6);
      }
      var o4 = r2.data.byteLength || r2.data.length, s4 = r2.data.byteOffset || 0, l4 = r2.data.buffer || r2.data, n3 = Math.min(t, o4), _3 = { buffer: new Uint8Array(l4, s4, n3), addr: r2.addr, port: r2.port };
      if (e.type === 1 && n3 < o4) {
        var m4 = o4 - n3;
        r2.data = new Uint8Array(l4, s4 + n3, m4), e.recv_queue.unshift(r2);
      }
      return _3;
    } } }, getSocketFromFD = (e) => {
      var t = SOCKFS.getSocket(e);
      if (!t) throw new FS.ErrnoError(8);
      return t;
    }, inetNtop4 = (e) => (e & 255) + "." + (e >> 8 & 255) + "." + (e >> 16 & 255) + "." + (e >> 24 & 255), inetNtop6 = (e) => {
      var t = "", r2 = 0, a2 = 0, o4 = 0, s4 = 0, l4 = 0, n3 = 0, _3 = [e[0] & 65535, e[0] >> 16, e[1] & 65535, e[1] >> 16, e[2] & 65535, e[2] >> 16, e[3] & 65535, e[3] >> 16], m4 = true, p3 = "";
      for (n3 = 0; n3 < 5; n3++) if (_3[n3] !== 0) {
        m4 = false;
        break;
      }
      if (m4) {
        if (p3 = inetNtop4(_3[6] | _3[7] << 16), _3[5] === -1) return t = "::ffff:", t += p3, t;
        if (_3[5] === 0) return t = "::", p3 === "0.0.0.0" && (p3 = ""), p3 === "0.0.0.1" && (p3 = "1"), t += p3, t;
      }
      for (r2 = 0; r2 < 8; r2++) _3[r2] === 0 && (r2 - o4 > 1 && (l4 = 0), o4 = r2, l4++), l4 > a2 && (a2 = l4, s4 = r2 - a2 + 1);
      for (r2 = 0; r2 < 8; r2++) {
        if (a2 > 1 && _3[r2] === 0 && r2 >= s4 && r2 < s4 + a2) {
          r2 === s4 && (t += ":", s4 === 0 && (t += ":"));
          continue;
        }
        t += Number(_ntohs(_3[r2] & 65535)).toString(16), t += r2 < 7 ? ":" : "";
      }
      return t;
    }, readSockaddr = (e, t) => {
      var r2 = HEAP16[e >> 1], a2 = _ntohs(HEAPU16[e + 2 >> 1]), o4;
      switch (r2) {
        case 2:
          if (t !== 16) return { errno: 28 };
          o4 = HEAP32[e + 4 >> 2], o4 = inetNtop4(o4);
          break;
        case 10:
          if (t !== 28) return { errno: 28 };
          o4 = [HEAP32[e + 8 >> 2], HEAP32[e + 12 >> 2], HEAP32[e + 16 >> 2], HEAP32[e + 20 >> 2]], o4 = inetNtop6(o4);
          break;
        default:
          return { errno: 5 };
      }
      return { family: r2, addr: o4, port: a2 };
    }, inetPton4 = (e) => {
      for (var t = e.split("."), r2 = 0; r2 < 4; r2++) {
        var a2 = Number(t[r2]);
        if (isNaN(a2)) return null;
        t[r2] = a2;
      }
      return (t[0] | t[1] << 8 | t[2] << 16 | t[3] << 24) >>> 0;
    }, jstoi_q = (e) => parseInt(e), inetPton6 = (e) => {
      var t, r2, a2, o4, s4 = /^((?=.*::)(?!.*::.+::)(::)?([\dA-F]{1,4}:(:|\b)|){5}|([\dA-F]{1,4}:){6})((([\dA-F]{1,4}((?!\3)::|:\b|$))|(?!\2\3)){2}|(((2[0-4]|1\d|[1-9])?\d|25[0-5])\.?\b){4})$/i, l4 = [];
      if (!s4.test(e)) return null;
      if (e === "::") return [0, 0, 0, 0, 0, 0, 0, 0];
      for (e.startsWith("::") ? e = e.replace("::", "Z:") : e = e.replace("::", ":Z:"), e.indexOf(".") > 0 ? (e = e.replace(new RegExp("[.]", "g"), ":"), t = e.split(":"), t[t.length - 4] = jstoi_q(t[t.length - 4]) + jstoi_q(t[t.length - 3]) * 256, t[t.length - 3] = jstoi_q(t[t.length - 2]) + jstoi_q(t[t.length - 1]) * 256, t = t.slice(0, t.length - 2)) : t = e.split(":"), a2 = 0, o4 = 0, r2 = 0; r2 < t.length; r2++) if (typeof t[r2] == "string") if (t[r2] === "Z") {
        for (o4 = 0; o4 < 8 - t.length + 1; o4++) l4[r2 + o4] = 0;
        a2 = o4 - 1;
      } else l4[r2 + a2] = _htons(parseInt(t[r2], 16));
      else l4[r2 + a2] = t[r2];
      return [l4[1] << 16 | l4[0], l4[3] << 16 | l4[2], l4[5] << 16 | l4[4], l4[7] << 16 | l4[6]];
    }, DNS = { address_map: { id: 1, addrs: {}, names: {} }, lookup_name(e) {
      var t = inetPton4(e);
      if (t !== null || (t = inetPton6(e), t !== null)) return e;
      var r2;
      if (DNS.address_map.addrs[e]) r2 = DNS.address_map.addrs[e];
      else {
        var a2 = DNS.address_map.id++;
        assert(a2 < 65535, "exceeded max address mappings of 65535"), r2 = "172.29." + (a2 & 255) + "." + (a2 & 65280), DNS.address_map.names[r2] = e, DNS.address_map.addrs[e] = r2;
      }
      return r2;
    }, lookup_addr(e) {
      return DNS.address_map.names[e] ? DNS.address_map.names[e] : null;
    } }, getSocketAddress = (e, t) => {
      var r2 = readSockaddr(e, t);
      if (r2.errno) throw new FS.ErrnoError(r2.errno);
      return r2.addr = DNS.lookup_addr(r2.addr) || r2.addr, r2;
    };
    function ___syscall_bind(e, t, r2, a2, o4, s4) {
      try {
        var l4 = getSocketFromFD(e), n3 = getSocketAddress(t, r2);
        return l4.sock_ops.bind(l4, n3.addr, n3.port), 0;
      } catch (_3) {
        if (typeof FS > "u" || _3.name !== "ErrnoError") throw _3;
        return -_3.errno;
      }
    }
    ___syscall_bind.sig = "iippiii";
    function ___syscall_chdir(e) {
      try {
        return e = SYSCALLS.getStr(e), FS.chdir(e), 0;
      } catch (t) {
        if (typeof FS > "u" || t.name !== "ErrnoError") throw t;
        return -t.errno;
      }
    }
    ___syscall_chdir.sig = "ip";
    function ___syscall_chmod(e, t) {
      try {
        return e = SYSCALLS.getStr(e), FS.chmod(e, t), 0;
      } catch (r2) {
        if (typeof FS > "u" || r2.name !== "ErrnoError") throw r2;
        return -r2.errno;
      }
    }
    ___syscall_chmod.sig = "ipi";
    function ___syscall_connect(e, t, r2, a2, o4, s4) {
      try {
        var l4 = getSocketFromFD(e), n3 = getSocketAddress(t, r2);
        return l4.sock_ops.connect(l4, n3.addr, n3.port), 0;
      } catch (_3) {
        if (typeof FS > "u" || _3.name !== "ErrnoError") throw _3;
        return -_3.errno;
      }
    }
    ___syscall_connect.sig = "iippiii";
    function ___syscall_dup(e) {
      try {
        var t = SYSCALLS.getStreamFromFD(e);
        return FS.dupStream(t).fd;
      } catch (r2) {
        if (typeof FS > "u" || r2.name !== "ErrnoError") throw r2;
        return -r2.errno;
      }
    }
    ___syscall_dup.sig = "ii";
    function ___syscall_dup3(e, t, r2) {
      try {
        var a2 = SYSCALLS.getStreamFromFD(e);
        if (a2.fd === t) return -28;
        if (t < 0 || t >= FS.MAX_OPEN_FDS) return -8;
        var o4 = FS.getStream(t);
        return o4 && FS.close(o4), FS.dupStream(a2, t).fd;
      } catch (s4) {
        if (typeof FS > "u" || s4.name !== "ErrnoError") throw s4;
        return -s4.errno;
      }
    }
    ___syscall_dup3.sig = "iiii";
    function ___syscall_faccessat(e, t, r2, a2) {
      try {
        if (t = SYSCALLS.getStr(t), t = SYSCALLS.calculateAt(e, t), r2 & -8) return -28;
        var o4 = FS.lookupPath(t, { follow: true }), s4 = o4.node;
        if (!s4) return -44;
        var l4 = "";
        return r2 & 4 && (l4 += "r"), r2 & 2 && (l4 += "w"), r2 & 1 && (l4 += "x"), l4 && FS.nodePermissions(s4, l4) ? -2 : 0;
      } catch (n3) {
        if (typeof FS > "u" || n3.name !== "ErrnoError") throw n3;
        return -n3.errno;
      }
    }
    ___syscall_faccessat.sig = "iipii";
    var ___syscall_fadvise64 = (e, t, r2, a2) => 0;
    ___syscall_fadvise64.sig = "iijji";
    var INT53_MAX = 9007199254740992, INT53_MIN = -9007199254740992, bigintToI53Checked = (e) => e < INT53_MIN || e > INT53_MAX ? NaN : Number(e);
    function ___syscall_fallocate(e, t, r2, a2) {
      r2 = bigintToI53Checked(r2), a2 = bigintToI53Checked(a2);
      try {
        if (isNaN(r2)) return 61;
        var o4 = SYSCALLS.getStreamFromFD(e);
        return FS.allocate(o4, r2, a2), 0;
      } catch (s4) {
        if (typeof FS > "u" || s4.name !== "ErrnoError") throw s4;
        return -s4.errno;
      }
    }
    ___syscall_fallocate.sig = "iiijj";
    var syscallGetVarargI = () => {
      var e = HEAP32[+SYSCALLS.varargs >> 2];
      return SYSCALLS.varargs += 4, e;
    }, syscallGetVarargP = syscallGetVarargI;
    function ___syscall_fcntl64(e, t, r2) {
      SYSCALLS.varargs = r2;
      try {
        var a2 = SYSCALLS.getStreamFromFD(e);
        switch (t) {
          case 0: {
            var o4 = syscallGetVarargI();
            if (o4 < 0) return -28;
            for (; FS.streams[o4]; ) o4++;
            var s4;
            return s4 = FS.dupStream(a2, o4), s4.fd;
          }
          case 1:
          case 2:
            return 0;
          case 3:
            return a2.flags;
          case 4: {
            var o4 = syscallGetVarargI();
            return a2.flags |= o4, 0;
          }
          case 12: {
            var o4 = syscallGetVarargP(), l4 = 0;
            return HEAP16[o4 + l4 >> 1] = 2, 0;
          }
          case 13:
          case 14:
            return 0;
        }
        return -28;
      } catch (n3) {
        if (typeof FS > "u" || n3.name !== "ErrnoError") throw n3;
        return -n3.errno;
      }
    }
    ___syscall_fcntl64.sig = "iiip";
    function ___syscall_fdatasync(e) {
      try {
        var t = SYSCALLS.getStreamFromFD(e);
        return 0;
      } catch (r2) {
        if (typeof FS > "u" || r2.name !== "ErrnoError") throw r2;
        return -r2.errno;
      }
    }
    ___syscall_fdatasync.sig = "ii";
    function ___syscall_fstat64(e, t) {
      try {
        var r2 = SYSCALLS.getStreamFromFD(e);
        return SYSCALLS.doStat(FS.stat, r2.path, t);
      } catch (a2) {
        if (typeof FS > "u" || a2.name !== "ErrnoError") throw a2;
        return -a2.errno;
      }
    }
    ___syscall_fstat64.sig = "iip";
    function ___syscall_ftruncate64(e, t) {
      t = bigintToI53Checked(t);
      try {
        return isNaN(t) ? 61 : (FS.ftruncate(e, t), 0);
      } catch (r2) {
        if (typeof FS > "u" || r2.name !== "ErrnoError") throw r2;
        return -r2.errno;
      }
    }
    ___syscall_ftruncate64.sig = "iij";
    var stringToUTF8 = (e, t, r2) => stringToUTF8Array(e, HEAPU8, t, r2);
    function ___syscall_getcwd(e, t) {
      try {
        if (t === 0) return -28;
        var r2 = FS.cwd(), a2 = lengthBytesUTF8(r2) + 1;
        return t < a2 ? -68 : (stringToUTF8(r2, e, t), a2);
      } catch (o4) {
        if (typeof FS > "u" || o4.name !== "ErrnoError") throw o4;
        return -o4.errno;
      }
    }
    ___syscall_getcwd.sig = "ipp";
    function ___syscall_getdents64(e, t, r2) {
      try {
        var a2 = SYSCALLS.getStreamFromFD(e);
        a2.getdents || (a2.getdents = FS.readdir(a2.path));
        for (var o4 = 280, s4 = 0, l4 = FS.llseek(a2, 0, 1), n3 = Math.floor(l4 / o4), _3 = Math.min(a2.getdents.length, n3 + Math.floor(r2 / o4)), m4 = n3; m4 < _3; m4++) {
          var p3, d2, g6 = a2.getdents[m4];
          if (g6 === ".") p3 = a2.node.id, d2 = 4;
          else if (g6 === "..") {
            var c2 = FS.lookupPath(a2.path, { parent: true });
            p3 = c2.node.id, d2 = 4;
          } else {
            var f3;
            try {
              f3 = FS.lookupNode(a2.node, g6);
            } catch (u3) {
              if (u3?.errno === 28) continue;
              throw u3;
            }
            p3 = f3.id, d2 = FS.isChrdev(f3.mode) ? 2 : FS.isDir(f3.mode) ? 4 : FS.isLink(f3.mode) ? 10 : 8;
          }
          HEAP64[t + s4 >> 3] = BigInt(p3), HEAP64[t + s4 + 8 >> 3] = BigInt((m4 + 1) * o4), HEAP16[t + s4 + 16 >> 1] = 280, HEAP8[t + s4 + 18] = d2, stringToUTF8(g6, t + s4 + 19, 256), s4 += o4;
        }
        return FS.llseek(a2, m4 * o4, 0), s4;
      } catch (u3) {
        if (typeof FS > "u" || u3.name !== "ErrnoError") throw u3;
        return -u3.errno;
      }
    }
    ___syscall_getdents64.sig = "iipp";
    var writeSockaddr = (e, t, r2, a2, o4) => {
      switch (t) {
        case 2:
          r2 = inetPton4(r2), zeroMemory(e, 16), o4 && (HEAP32[o4 >> 2] = 16), HEAP16[e >> 1] = t, HEAP32[e + 4 >> 2] = r2, HEAP16[e + 2 >> 1] = _htons(a2);
          break;
        case 10:
          r2 = inetPton6(r2), zeroMemory(e, 28), o4 && (HEAP32[o4 >> 2] = 28), HEAP32[e >> 2] = t, HEAP32[e + 8 >> 2] = r2[0], HEAP32[e + 12 >> 2] = r2[1], HEAP32[e + 16 >> 2] = r2[2], HEAP32[e + 20 >> 2] = r2[3], HEAP16[e + 2 >> 1] = _htons(a2);
          break;
        default:
          return 5;
      }
      return 0;
    };
    function ___syscall_getsockname(e, t, r2, a2, o4, s4) {
      try {
        var l4 = getSocketFromFD(e), n3 = writeSockaddr(t, l4.family, DNS.lookup_name(l4.saddr || "0.0.0.0"), l4.sport, r2);
        return 0;
      } catch (_3) {
        if (typeof FS > "u" || _3.name !== "ErrnoError") throw _3;
        return -_3.errno;
      }
    }
    ___syscall_getsockname.sig = "iippiii";
    function ___syscall_getsockopt(e, t, r2, a2, o4, s4) {
      try {
        var l4 = getSocketFromFD(e);
        return t === 1 && r2 === 4 ? (HEAP32[a2 >> 2] = l4.error, HEAP32[o4 >> 2] = 4, l4.error = null, 0) : -50;
      } catch (n3) {
        if (typeof FS > "u" || n3.name !== "ErrnoError") throw n3;
        return -n3.errno;
      }
    }
    ___syscall_getsockopt.sig = "iiiippi";
    function ___syscall_ioctl(e, t, r2) {
      SYSCALLS.varargs = r2;
      try {
        var a2 = SYSCALLS.getStreamFromFD(e);
        switch (t) {
          case 21509:
            return a2.tty ? 0 : -59;
          case 21505: {
            if (!a2.tty) return -59;
            if (a2.tty.ops.ioctl_tcgets) {
              var o4 = a2.tty.ops.ioctl_tcgets(a2), s4 = syscallGetVarargP();
              HEAP32[s4 >> 2] = o4.c_iflag || 0, HEAP32[s4 + 4 >> 2] = o4.c_oflag || 0, HEAP32[s4 + 8 >> 2] = o4.c_cflag || 0, HEAP32[s4 + 12 >> 2] = o4.c_lflag || 0;
              for (var l4 = 0; l4 < 32; l4++) HEAP8[s4 + l4 + 17] = o4.c_cc[l4] || 0;
              return 0;
            }
            return 0;
          }
          case 21510:
          case 21511:
          case 21512:
            return a2.tty ? 0 : -59;
          case 21506:
          case 21507:
          case 21508: {
            if (!a2.tty) return -59;
            if (a2.tty.ops.ioctl_tcsets) {
              for (var s4 = syscallGetVarargP(), n3 = HEAP32[s4 >> 2], _3 = HEAP32[s4 + 4 >> 2], m4 = HEAP32[s4 + 8 >> 2], p3 = HEAP32[s4 + 12 >> 2], d2 = [], l4 = 0; l4 < 32; l4++) d2.push(HEAP8[s4 + l4 + 17]);
              return a2.tty.ops.ioctl_tcsets(a2.tty, t, { c_iflag: n3, c_oflag: _3, c_cflag: m4, c_lflag: p3, c_cc: d2 });
            }
            return 0;
          }
          case 21519: {
            if (!a2.tty) return -59;
            var s4 = syscallGetVarargP();
            return HEAP32[s4 >> 2] = 0, 0;
          }
          case 21520:
            return a2.tty ? -28 : -59;
          case 21531: {
            var s4 = syscallGetVarargP();
            return FS.ioctl(a2, t, s4);
          }
          case 21523: {
            if (!a2.tty) return -59;
            if (a2.tty.ops.ioctl_tiocgwinsz) {
              var g6 = a2.tty.ops.ioctl_tiocgwinsz(a2.tty), s4 = syscallGetVarargP();
              HEAP16[s4 >> 1] = g6[0], HEAP16[s4 + 2 >> 1] = g6[1];
            }
            return 0;
          }
          case 21524:
            return a2.tty ? 0 : -59;
          case 21515:
            return a2.tty ? 0 : -59;
          default:
            return -28;
        }
      } catch (c2) {
        if (typeof FS > "u" || c2.name !== "ErrnoError") throw c2;
        return -c2.errno;
      }
    }
    ___syscall_ioctl.sig = "iiip";
    function ___syscall_lstat64(e, t) {
      try {
        return e = SYSCALLS.getStr(e), SYSCALLS.doStat(FS.lstat, e, t);
      } catch (r2) {
        if (typeof FS > "u" || r2.name !== "ErrnoError") throw r2;
        return -r2.errno;
      }
    }
    ___syscall_lstat64.sig = "ipp";
    function ___syscall_mkdirat(e, t, r2) {
      try {
        return t = SYSCALLS.getStr(t), t = SYSCALLS.calculateAt(e, t), FS.mkdir(t, r2, 0), 0;
      } catch (a2) {
        if (typeof FS > "u" || a2.name !== "ErrnoError") throw a2;
        return -a2.errno;
      }
    }
    ___syscall_mkdirat.sig = "iipi";
    function ___syscall_newfstatat(e, t, r2, a2) {
      try {
        t = SYSCALLS.getStr(t);
        var o4 = a2 & 256, s4 = a2 & 4096;
        return a2 = a2 & -6401, t = SYSCALLS.calculateAt(e, t, s4), SYSCALLS.doStat(o4 ? FS.lstat : FS.stat, t, r2);
      } catch (l4) {
        if (typeof FS > "u" || l4.name !== "ErrnoError") throw l4;
        return -l4.errno;
      }
    }
    ___syscall_newfstatat.sig = "iippi";
    function ___syscall_openat(e, t, r2, a2) {
      SYSCALLS.varargs = a2;
      try {
        t = SYSCALLS.getStr(t), t = SYSCALLS.calculateAt(e, t);
        var o4 = a2 ? syscallGetVarargI() : 0;
        return FS.open(t, r2, o4).fd;
      } catch (s4) {
        if (typeof FS > "u" || s4.name !== "ErrnoError") throw s4;
        return -s4.errno;
      }
    }
    ___syscall_openat.sig = "iipip";
    var PIPEFS = { BUCKET_BUFFER_SIZE: 8192, mount(e) {
      return FS.createNode(null, "/", 16895, 0);
    }, createPipe() {
      var e = { buckets: [], refcnt: 2 };
      e.buckets.push({ buffer: new Uint8Array(PIPEFS.BUCKET_BUFFER_SIZE), offset: 0, roffset: 0 });
      var t = PIPEFS.nextname(), r2 = PIPEFS.nextname(), a2 = FS.createNode(PIPEFS.root, t, 4096, 0), o4 = FS.createNode(PIPEFS.root, r2, 4096, 0);
      a2.pipe = e, o4.pipe = e;
      var s4 = FS.createStream({ path: t, node: a2, flags: 0, seekable: false, stream_ops: PIPEFS.stream_ops });
      a2.stream = s4;
      var l4 = FS.createStream({ path: r2, node: o4, flags: 1, seekable: false, stream_ops: PIPEFS.stream_ops });
      return o4.stream = l4, { readable_fd: s4.fd, writable_fd: l4.fd };
    }, stream_ops: { poll(e) {
      var t = e.node.pipe;
      if ((e.flags & 2097155) === 1) return 260;
      if (t.buckets.length > 0) for (var r2 = 0; r2 < t.buckets.length; r2++) {
        var a2 = t.buckets[r2];
        if (a2.offset - a2.roffset > 0) return 65;
      }
      return 0;
    }, ioctl(e, t, r2) {
      return 28;
    }, fsync(e) {
      return 28;
    }, read(e, t, r2, a2, o4) {
      for (var s4 = e.node.pipe, l4 = 0, n3 = 0; n3 < s4.buckets.length; n3++) {
        var _3 = s4.buckets[n3];
        l4 += _3.offset - _3.roffset;
      }
      var m4 = t.subarray(r2, r2 + a2);
      if (a2 <= 0) return 0;
      if (l4 == 0) throw new FS.ErrnoError(6);
      for (var p3 = Math.min(l4, a2), d2 = p3, g6 = 0, n3 = 0; n3 < s4.buckets.length; n3++) {
        var c2 = s4.buckets[n3], f3 = c2.offset - c2.roffset;
        if (p3 <= f3) {
          var u3 = c2.buffer.subarray(c2.roffset, c2.offset);
          p3 < f3 ? (u3 = u3.subarray(0, p3), c2.roffset += p3) : g6++, m4.set(u3);
          break;
        } else {
          var u3 = c2.buffer.subarray(c2.roffset, c2.offset);
          m4.set(u3), m4 = m4.subarray(u3.byteLength), p3 -= u3.byteLength, g6++;
        }
      }
      return g6 && g6 == s4.buckets.length && (g6--, s4.buckets[g6].offset = 0, s4.buckets[g6].roffset = 0), s4.buckets.splice(0, g6), d2;
    }, write(e, t, r2, a2, o4) {
      var s4 = e.node.pipe, l4 = t.subarray(r2, r2 + a2), n3 = l4.byteLength;
      if (n3 <= 0) return 0;
      var _3 = null;
      s4.buckets.length == 0 ? (_3 = { buffer: new Uint8Array(PIPEFS.BUCKET_BUFFER_SIZE), offset: 0, roffset: 0 }, s4.buckets.push(_3)) : _3 = s4.buckets[s4.buckets.length - 1], assert(_3.offset <= PIPEFS.BUCKET_BUFFER_SIZE);
      var m4 = PIPEFS.BUCKET_BUFFER_SIZE - _3.offset;
      if (m4 >= n3) return _3.buffer.set(l4, _3.offset), _3.offset += n3, n3;
      m4 > 0 && (_3.buffer.set(l4.subarray(0, m4), _3.offset), _3.offset += m4, l4 = l4.subarray(m4, l4.byteLength));
      for (var p3 = l4.byteLength / PIPEFS.BUCKET_BUFFER_SIZE | 0, d2 = l4.byteLength % PIPEFS.BUCKET_BUFFER_SIZE, g6 = 0; g6 < p3; g6++) {
        var c2 = { buffer: new Uint8Array(PIPEFS.BUCKET_BUFFER_SIZE), offset: PIPEFS.BUCKET_BUFFER_SIZE, roffset: 0 };
        s4.buckets.push(c2), c2.buffer.set(l4.subarray(0, PIPEFS.BUCKET_BUFFER_SIZE)), l4 = l4.subarray(PIPEFS.BUCKET_BUFFER_SIZE, l4.byteLength);
      }
      if (d2 > 0) {
        var c2 = { buffer: new Uint8Array(PIPEFS.BUCKET_BUFFER_SIZE), offset: l4.byteLength, roffset: 0 };
        s4.buckets.push(c2), c2.buffer.set(l4);
      }
      return n3;
    }, close(e) {
      var t = e.node.pipe;
      t.refcnt--, t.refcnt === 0 && (t.buckets = null);
    } }, nextname() {
      return PIPEFS.nextname.current || (PIPEFS.nextname.current = 0), "pipe[" + PIPEFS.nextname.current++ + "]";
    } };
    function ___syscall_pipe(e) {
      try {
        if (e == 0) throw new FS.ErrnoError(21);
        var t = PIPEFS.createPipe();
        return HEAP32[e >> 2] = t.readable_fd, HEAP32[e + 4 >> 2] = t.writable_fd, 0;
      } catch (r2) {
        if (typeof FS > "u" || r2.name !== "ErrnoError") throw r2;
        return -r2.errno;
      }
    }
    ___syscall_pipe.sig = "ip";
    function ___syscall_poll(e, t, r2) {
      try {
        for (var a2 = 0, o4 = 0; o4 < t; o4++) {
          var s4 = e + 8 * o4, l4 = HEAP32[s4 >> 2], n3 = HEAP16[s4 + 4 >> 1], _3 = 32, m4 = FS.getStream(l4);
          m4 && (_3 = SYSCALLS.DEFAULT_POLLMASK, m4.stream_ops.poll && (_3 = m4.stream_ops.poll(m4, -1))), _3 &= n3 | 8 | 16, _3 && a2++, HEAP16[s4 + 6 >> 1] = _3;
        }
        return a2;
      } catch (p3) {
        if (typeof FS > "u" || p3.name !== "ErrnoError") throw p3;
        return -p3.errno;
      }
    }
    ___syscall_poll.sig = "ipii";
    function ___syscall_readlinkat(e, t, r2, a2) {
      try {
        if (t = SYSCALLS.getStr(t), t = SYSCALLS.calculateAt(e, t), a2 <= 0) return -28;
        var o4 = FS.readlink(t), s4 = Math.min(a2, lengthBytesUTF8(o4)), l4 = HEAP8[r2 + s4];
        return stringToUTF8(o4, r2, a2 + 1), HEAP8[r2 + s4] = l4, s4;
      } catch (n3) {
        if (typeof FS > "u" || n3.name !== "ErrnoError") throw n3;
        return -n3.errno;
      }
    }
    ___syscall_readlinkat.sig = "iippp";
    function ___syscall_recvfrom(e, t, r2, a2, o4, s4) {
      try {
        var l4 = getSocketFromFD(e), n3 = l4.sock_ops.recvmsg(l4, r2);
        if (!n3) return 0;
        if (o4) var _3 = writeSockaddr(o4, l4.family, DNS.lookup_name(n3.addr), n3.port, s4);
        return HEAPU8.set(n3.buffer, t), n3.buffer.byteLength;
      } catch (m4) {
        if (typeof FS > "u" || m4.name !== "ErrnoError") throw m4;
        return -m4.errno;
      }
    }
    ___syscall_recvfrom.sig = "iippipp";
    function ___syscall_renameat(e, t, r2, a2) {
      try {
        return t = SYSCALLS.getStr(t), a2 = SYSCALLS.getStr(a2), t = SYSCALLS.calculateAt(e, t), a2 = SYSCALLS.calculateAt(r2, a2), FS.rename(t, a2), 0;
      } catch (o4) {
        if (typeof FS > "u" || o4.name !== "ErrnoError") throw o4;
        return -o4.errno;
      }
    }
    ___syscall_renameat.sig = "iipip";
    function ___syscall_rmdir(e) {
      try {
        return e = SYSCALLS.getStr(e), FS.rmdir(e), 0;
      } catch (t) {
        if (typeof FS > "u" || t.name !== "ErrnoError") throw t;
        return -t.errno;
      }
    }
    ___syscall_rmdir.sig = "ip";
    function ___syscall_sendto(e, t, r2, a2, o4, s4) {
      try {
        var l4 = getSocketFromFD(e);
        if (!o4) return FS.write(l4.stream, HEAP8, t, r2);
        var n3 = getSocketAddress(o4, s4);
        return l4.sock_ops.sendmsg(l4, HEAP8, t, r2, n3.addr, n3.port);
      } catch (_3) {
        if (typeof FS > "u" || _3.name !== "ErrnoError") throw _3;
        return -_3.errno;
      }
    }
    ___syscall_sendto.sig = "iippipp";
    function ___syscall_socket(e, t, r2) {
      try {
        var a2 = SOCKFS.createSocket(e, t, r2);
        return a2.stream.fd;
      } catch (o4) {
        if (typeof FS > "u" || o4.name !== "ErrnoError") throw o4;
        return -o4.errno;
      }
    }
    ___syscall_socket.sig = "iiiiiii";
    function ___syscall_stat64(e, t) {
      try {
        return e = SYSCALLS.getStr(e), SYSCALLS.doStat(FS.stat, e, t);
      } catch (r2) {
        if (typeof FS > "u" || r2.name !== "ErrnoError") throw r2;
        return -r2.errno;
      }
    }
    ___syscall_stat64.sig = "ipp";
    function ___syscall_symlinkat(e, t, r2) {
      try {
        return e = SYSCALLS.getStr(e), r2 = SYSCALLS.getStr(r2), r2 = SYSCALLS.calculateAt(t, r2), FS.symlink(e, r2), 0;
      } catch (a2) {
        if (typeof FS > "u" || a2.name !== "ErrnoError") throw a2;
        return -a2.errno;
      }
    }
    ___syscall_symlinkat.sig = "ipip";
    function ___syscall_truncate64(e, t) {
      t = bigintToI53Checked(t);
      try {
        return isNaN(t) ? 61 : (e = SYSCALLS.getStr(e), FS.truncate(e, t), 0);
      } catch (r2) {
        if (typeof FS > "u" || r2.name !== "ErrnoError") throw r2;
        return -r2.errno;
      }
    }
    ___syscall_truncate64.sig = "ipj";
    function ___syscall_unlinkat(e, t, r2) {
      try {
        return t = SYSCALLS.getStr(t), t = SYSCALLS.calculateAt(e, t), r2 === 0 ? FS.unlink(t) : r2 === 512 ? FS.rmdir(t) : abort("Invalid flags passed to unlinkat"), 0;
      } catch (a2) {
        if (typeof FS > "u" || a2.name !== "ErrnoError") throw a2;
        return -a2.errno;
      }
    }
    ___syscall_unlinkat.sig = "iipi";
    var ___table_base = new WebAssembly.Global({ value: "i32", mutable: false }, 1), __abort_js = () => abort("");
    __abort_js.sig = "v";
    var ENV = {}, stackAlloc = (e) => __emscripten_stack_alloc(e), stringToUTF8OnStack = (e) => {
      var t = lengthBytesUTF8(e) + 1, r2 = stackAlloc(t);
      return stringToUTF8(e, r2, t), r2;
    }, dlSetError = (e) => {
      var t = stackSave(), r2 = stringToUTF8OnStack(e);
      ___dl_seterr(r2, 0), stackRestore(t);
    }, dlopenInternal = (e, t) => {
      var r2 = UTF8ToString(e + 36), a2 = HEAP32[e + 4 >> 2];
      r2 = PATH.normalize(r2);
      var o4 = !!(a2 & 256), s4 = o4 ? null : {}, l4 = { global: o4, nodelete: !!(a2 & 4096), loadAsync: t.loadAsync };
      if (t.loadAsync) return loadDynamicLibrary(r2, l4, s4, e);
      try {
        return loadDynamicLibrary(r2, l4, s4, e);
      } catch (n3) {
        return dlSetError(`Could not load dynamic lib: ${r2}
${n3}`), 0;
      }
    }, __dlopen_js = (e) => dlopenInternal(e, { loadAsync: false });
    __dlopen_js.sig = "pp";
    var __dlsym_js = (e, t, r2) => {
      t = UTF8ToString(t);
      var a2, o4, s4 = LDSO.loadedLibsByHandle[e];
      if (!s4.exports.hasOwnProperty(t) || s4.exports[t].stub) return dlSetError(`Tried to lookup unknown symbol "${t}" in dynamic lib: ${s4.name}`), 0;
      if (o4 = Object.keys(s4.exports).indexOf(t), a2 = s4.exports[t], typeof a2 == "function") {
        var l4 = getFunctionAddress(a2);
        l4 ? a2 = l4 : (a2 = addFunction(a2, a2.sig), HEAPU32[r2 >> 2] = o4);
      }
      return a2;
    };
    __dlsym_js.sig = "pppp";
    var __emscripten_memcpy_js = (e, t, r2) => HEAPU8.copyWithin(e, t, t + r2);
    __emscripten_memcpy_js.sig = "vppp";
    var runtimeKeepaliveCounter = 0, __emscripten_runtime_keepalive_clear = () => {
      noExitRuntime = false, runtimeKeepaliveCounter = 0;
    };
    __emscripten_runtime_keepalive_clear.sig = "v";
    var __emscripten_system = (e) => {
      if (ENVIRONMENT_IS_NODE) {
        if (!e) return 1;
        var t = UTF8ToString(e);
        if (!t.length) return 0;
        var r2 = require("child_process"), a2 = r2.spawnSync(t, [], { shell: true, stdio: "inherit" }), o4 = (l4, n3) => l4 << 8 | n3;
        if (a2.status === null) {
          var s4 = (l4) => {
            switch (l4) {
              case "SIGHUP":
                return 1;
              case "SIGQUIT":
                return 3;
              case "SIGFPE":
                return 8;
              case "SIGKILL":
                return 9;
              case "SIGALRM":
                return 14;
              case "SIGTERM":
                return 15;
              default:
                return 2;
            }
          };
          return o4(0, s4(a2.signal));
        }
        return o4(a2.status, 0);
      }
      return e ? -52 : 0;
    };
    __emscripten_system.sig = "ip";
    var __emscripten_throw_longjmp = () => {
      throw 1 / 0;
    };
    __emscripten_throw_longjmp.sig = "v";
    function __gmtime_js(e, t) {
      e = bigintToI53Checked(e);
      var r2 = new Date(e * 1e3);
      HEAP32[t >> 2] = r2.getUTCSeconds(), HEAP32[t + 4 >> 2] = r2.getUTCMinutes(), HEAP32[t + 8 >> 2] = r2.getUTCHours(), HEAP32[t + 12 >> 2] = r2.getUTCDate(), HEAP32[t + 16 >> 2] = r2.getUTCMonth(), HEAP32[t + 20 >> 2] = r2.getUTCFullYear() - 1900, HEAP32[t + 24 >> 2] = r2.getUTCDay();
      var a2 = Date.UTC(r2.getUTCFullYear(), 0, 1, 0, 0, 0, 0), o4 = (r2.getTime() - a2) / (1e3 * 60 * 60 * 24) | 0;
      HEAP32[t + 28 >> 2] = o4;
    }
    __gmtime_js.sig = "vjp";
    var isLeapYear = (e) => e % 4 === 0 && (e % 100 !== 0 || e % 400 === 0), MONTH_DAYS_LEAP_CUMULATIVE = [0, 31, 60, 91, 121, 152, 182, 213, 244, 274, 305, 335], MONTH_DAYS_REGULAR_CUMULATIVE = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334], ydayFromDate = (e) => {
      var t = isLeapYear(e.getFullYear()), r2 = t ? MONTH_DAYS_LEAP_CUMULATIVE : MONTH_DAYS_REGULAR_CUMULATIVE, a2 = r2[e.getMonth()] + e.getDate() - 1;
      return a2;
    };
    function __localtime_js(e, t) {
      e = bigintToI53Checked(e);
      var r2 = new Date(e * 1e3);
      HEAP32[t >> 2] = r2.getSeconds(), HEAP32[t + 4 >> 2] = r2.getMinutes(), HEAP32[t + 8 >> 2] = r2.getHours(), HEAP32[t + 12 >> 2] = r2.getDate(), HEAP32[t + 16 >> 2] = r2.getMonth(), HEAP32[t + 20 >> 2] = r2.getFullYear() - 1900, HEAP32[t + 24 >> 2] = r2.getDay();
      var a2 = ydayFromDate(r2) | 0;
      HEAP32[t + 28 >> 2] = a2, HEAP32[t + 36 >> 2] = -(r2.getTimezoneOffset() * 60);
      var o4 = new Date(r2.getFullYear(), 0, 1), s4 = new Date(r2.getFullYear(), 6, 1).getTimezoneOffset(), l4 = o4.getTimezoneOffset(), n3 = (s4 != l4 && r2.getTimezoneOffset() == Math.min(l4, s4)) | 0;
      HEAP32[t + 32 >> 2] = n3;
    }
    __localtime_js.sig = "vjp";
    function __mmap_js(e, t, r2, a2, o4, s4, l4) {
      o4 = bigintToI53Checked(o4);
      try {
        if (isNaN(o4)) return 61;
        var n3 = SYSCALLS.getStreamFromFD(a2), _3 = FS.mmap(n3, e, o4, t, r2), m4 = _3.ptr;
        return HEAP32[s4 >> 2] = _3.allocated, HEAPU32[l4 >> 2] = m4, 0;
      } catch (p3) {
        if (typeof FS > "u" || p3.name !== "ErrnoError") throw p3;
        return -p3.errno;
      }
    }
    __mmap_js.sig = "ipiiijpp";
    function __munmap_js(e, t, r2, a2, o4, s4) {
      s4 = bigintToI53Checked(s4);
      try {
        var l4 = SYSCALLS.getStreamFromFD(o4);
        r2 & 2 && SYSCALLS.doMsync(e, l4, t, a2, s4);
      } catch (n3) {
        if (typeof FS > "u" || n3.name !== "ErrnoError") throw n3;
        return -n3.errno;
      }
    }
    __munmap_js.sig = "ippiiij";
    var timers = {}, handleException = (e) => {
      if (e instanceof ExitStatus || e == "unwind") return EXITSTATUS;
      quit_(1, e);
    }, keepRuntimeAlive = () => noExitRuntime || runtimeKeepaliveCounter > 0, _proc_exit = (e) => {
      EXITSTATUS = e, keepRuntimeAlive() || (Module.onExit?.(e), ABORT = true), quit_(e, new ExitStatus(e));
    };
    _proc_exit.sig = "vi";
    var exitJS = (e, t) => {
      EXITSTATUS = e, _proc_exit(e);
    }, _exit = exitJS;
    _exit.sig = "vi";
    var maybeExit = () => {
      if (!keepRuntimeAlive()) try {
        _exit(EXITSTATUS);
      } catch (e) {
        handleException(e);
      }
    }, callUserCallback = (e) => {
      if (!ABORT) try {
        e(), maybeExit();
      } catch (t) {
        handleException(t);
      }
    }, _emscripten_get_now = () => performance.now();
    _emscripten_get_now.sig = "d";
    var __setitimer_js = (e, t) => {
      if (timers[e] && (clearTimeout(timers[e].id), delete timers[e]), !t) return 0;
      var r2 = setTimeout(() => {
        delete timers[e], callUserCallback(() => __emscripten_timeout(e, _emscripten_get_now()));
      }, t);
      return timers[e] = { id: r2, timeout_ms: t }, 0;
    };
    __setitimer_js.sig = "iid";
    var __tzset_js = (e, t, r2, a2) => {
      var o4 = (/* @__PURE__ */ new Date()).getFullYear(), s4 = new Date(o4, 0, 1), l4 = new Date(o4, 6, 1), n3 = s4.getTimezoneOffset(), _3 = l4.getTimezoneOffset(), m4 = Math.max(n3, _3);
      HEAPU32[e >> 2] = m4 * 60, HEAP32[t >> 2] = +(n3 != _3);
      var p3 = (c2) => {
        var f3 = c2 >= 0 ? "-" : "+", u3 = Math.abs(c2), w4 = String(Math.floor(u3 / 60)).padStart(2, "0"), h3 = String(u3 % 60).padStart(2, "0");
        return `UTC${f3}${w4}${h3}`;
      }, d2 = p3(n3), g6 = p3(_3);
      _3 < n3 ? (stringToUTF8(d2, r2, 17), stringToUTF8(g6, a2, 17)) : (stringToUTF8(d2, a2, 17), stringToUTF8(g6, r2, 17));
    };
    __tzset_js.sig = "vpppp";
    var _emscripten_date_now = () => Date.now();
    _emscripten_date_now.sig = "d";
    var nowIsMonotonic = 1, checkWasiClock = (e) => e >= 0 && e <= 3;
    function _clock_time_get(e, t, r2) {
      if (t = bigintToI53Checked(t), !checkWasiClock(e)) return 28;
      var a2;
      if (e === 0) a2 = _emscripten_date_now();
      else if (nowIsMonotonic) a2 = _emscripten_get_now();
      else return 52;
      var o4 = Math.round(a2 * 1e3 * 1e3);
      return HEAP64[r2 >> 3] = BigInt(o4), 0;
    }
    _clock_time_get.sig = "iijp";
    var readEmAsmArgsArray = [], readEmAsmArgs = (e, t) => {
      readEmAsmArgsArray.length = 0;
      for (var r2; r2 = HEAPU8[e++]; ) {
        var a2 = r2 != 105;
        a2 &= r2 != 112, t += a2 && t % 8 ? 4 : 0, readEmAsmArgsArray.push(r2 == 112 ? HEAPU32[t >> 2] : r2 == 106 ? HEAP64[t >> 3] : r2 == 105 ? HEAP32[t >> 2] : HEAPF64[t >> 3]), t += a2 ? 8 : 4;
      }
      return readEmAsmArgsArray;
    }, runEmAsmFunction = (e, t, r2) => {
      var a2 = readEmAsmArgs(t, r2);
      return ASM_CONSTS[e](...a2);
    }, _emscripten_asm_const_int = (e, t, r2) => runEmAsmFunction(e, t, r2);
    _emscripten_asm_const_int.sig = "ippp";
    var _emscripten_force_exit = (e) => {
      __emscripten_runtime_keepalive_clear(), _exit(e);
    };
    _emscripten_force_exit.sig = "vi";
    var getHeapMax = () => 2147483648, growMemory = (e) => {
      var t = wasmMemory.buffer, r2 = (e - t.byteLength + 65535) / 65536 | 0;
      try {
        return wasmMemory.grow(r2), updateMemoryViews(), 1;
      } catch {
      }
    }, _emscripten_resize_heap = (e) => {
      var t = HEAPU8.length;
      e >>>= 0;
      var r2 = getHeapMax();
      if (e > r2) return false;
      for (var a2 = 1; a2 <= 4; a2 *= 2) {
        var o4 = t * (1 + 0.2 / a2);
        o4 = Math.min(o4, e + 100663296);
        var s4 = Math.min(r2, alignMemory(Math.max(e, o4), 65536)), l4 = growMemory(s4);
        if (l4) return true;
      }
      return false;
    };
    _emscripten_resize_heap.sig = "ip";
    var _emscripten_set_main_loop_timing = (e, t) => {
      if (MainLoop.timingMode = e, MainLoop.timingValue = t, !MainLoop.func) return 1;
      if (MainLoop.running || (MainLoop.running = true), e == 0) MainLoop.scheduler = function() {
        var l4 = Math.max(0, MainLoop.tickStartTime + t - _emscripten_get_now()) | 0;
        setTimeout(MainLoop.runner, l4);
      }, MainLoop.method = "timeout";
      else if (e == 1) MainLoop.scheduler = function() {
        MainLoop.requestAnimationFrame(MainLoop.runner);
      }, MainLoop.method = "rAF";
      else if (e == 2) {
        if (typeof MainLoop.setImmediate > "u") if (typeof setImmediate > "u") {
          var r2 = [], a2 = "setimmediate", o4 = (s4) => {
            (s4.data === a2 || s4.data.target === a2) && (s4.stopPropagation(), r2.shift()());
          };
          addEventListener("message", o4, true), MainLoop.setImmediate = (s4) => {
            r2.push(s4), ENVIRONMENT_IS_WORKER ? (Module.setImmediates ?? (Module.setImmediates = []), Module.setImmediates.push(s4), postMessage({ target: a2 })) : postMessage(a2, "*");
          };
        } else MainLoop.setImmediate = setImmediate;
        MainLoop.scheduler = function() {
          MainLoop.setImmediate(MainLoop.runner);
        }, MainLoop.method = "immediate";
      }
      return 0;
    };
    _emscripten_set_main_loop_timing.sig = "iii";
    var MainLoop = { running: false, scheduler: null, method: "", currentlyRunningMainloop: 0, func: null, arg: 0, timingMode: 0, timingValue: 0, currentFrameNumber: 0, queue: [], preMainLoop: [], postMainLoop: [], pause() {
      MainLoop.scheduler = null, MainLoop.currentlyRunningMainloop++;
    }, resume() {
      MainLoop.currentlyRunningMainloop++;
      var e = MainLoop.timingMode, t = MainLoop.timingValue, r2 = MainLoop.func;
      MainLoop.func = null, setMainLoop(r2, 0, false, MainLoop.arg, true), _emscripten_set_main_loop_timing(e, t), MainLoop.scheduler();
    }, updateStatus() {
      if (Module.setStatus) {
        var e = Module.statusMessage || "Please wait...", t = MainLoop.remainingBlockers ?? 0, r2 = MainLoop.expectedBlockers ?? 0;
        t ? t < r2 ? Module.setStatus("{message} ({expected - remaining}/{expected})") : Module.setStatus(e) : Module.setStatus("");
      }
    }, init() {
      Module.preMainLoop && MainLoop.preMainLoop.push(Module.preMainLoop), Module.postMainLoop && MainLoop.postMainLoop.push(Module.postMainLoop);
    }, runIter(e) {
      if (!ABORT) {
        for (var t of MainLoop.preMainLoop) if (t() === false) return;
        callUserCallback(e);
        for (var r2 of MainLoop.postMainLoop) r2();
      }
    }, nextRAF: 0, fakeRequestAnimationFrame(e) {
      var t = Date.now();
      if (MainLoop.nextRAF === 0) MainLoop.nextRAF = t + 1e3 / 60;
      else for (; t + 2 >= MainLoop.nextRAF; ) MainLoop.nextRAF += 1e3 / 60;
      var r2 = Math.max(MainLoop.nextRAF - t, 0);
      setTimeout(e, r2);
    }, requestAnimationFrame(e) {
      if (typeof requestAnimationFrame == "function") {
        requestAnimationFrame(e);
        return;
      }
      var t = MainLoop.fakeRequestAnimationFrame;
      t(e);
    } }, setMainLoop = (e, t, r2, a2, o4) => {
      MainLoop.func = e, MainLoop.arg = a2;
      var s4 = MainLoop.currentlyRunningMainloop;
      function l4() {
        return s4 < MainLoop.currentlyRunningMainloop ? (maybeExit(), false) : true;
      }
      if (MainLoop.running = false, MainLoop.runner = function() {
        if (!ABORT) {
          if (MainLoop.queue.length > 0) {
            var _3 = Date.now(), m4 = MainLoop.queue.shift();
            if (m4.func(m4.arg), MainLoop.remainingBlockers) {
              var p3 = MainLoop.remainingBlockers, d2 = p3 % 1 == 0 ? p3 - 1 : Math.floor(p3);
              m4.counted ? MainLoop.remainingBlockers = d2 : (d2 = d2 + 0.5, MainLoop.remainingBlockers = (8 * p3 + d2) / 9);
            }
            if (MainLoop.updateStatus(), !l4()) return;
            setTimeout(MainLoop.runner, 0);
            return;
          }
          if (l4()) {
            if (MainLoop.currentFrameNumber = MainLoop.currentFrameNumber + 1 | 0, MainLoop.timingMode == 1 && MainLoop.timingValue > 1 && MainLoop.currentFrameNumber % MainLoop.timingValue != 0) {
              MainLoop.scheduler();
              return;
            } else MainLoop.timingMode == 0 && (MainLoop.tickStartTime = _emscripten_get_now());
            MainLoop.runIter(e), l4() && MainLoop.scheduler();
          }
        }
      }, o4 || (t && t > 0 ? _emscripten_set_main_loop_timing(0, 1e3 / t) : _emscripten_set_main_loop_timing(1, 1), MainLoop.scheduler()), r2) throw "unwind";
    }, _emscripten_set_main_loop = (e, t, r2) => {
      var a2 = getWasmTableEntry(e);
      setMainLoop(a2, t, r2);
    };
    _emscripten_set_main_loop.sig = "vpii";
    var getExecutableName = () => thisProgram || "./this.program", getEnvStrings = () => {
      if (!getEnvStrings.strings) {
        var e = (typeof navigator == "object" && navigator.languages && navigator.languages[0] || "C").replace("-", "_") + ".UTF-8", t = { USER: "web_user", LOGNAME: "web_user", PATH: "/", PWD: "/", HOME: "/home/web_user", LANG: e, _: getExecutableName() };
        for (var r2 in ENV) ENV[r2] === void 0 ? delete t[r2] : t[r2] = ENV[r2];
        var a2 = [];
        for (var r2 in t) a2.push(`${r2}=${t[r2]}`);
        getEnvStrings.strings = a2;
      }
      return getEnvStrings.strings;
    }, stringToAscii = (e, t) => {
      for (var r2 = 0; r2 < e.length; ++r2) HEAP8[t++] = e.charCodeAt(r2);
      HEAP8[t] = 0;
    }, _environ_get = (e, t) => {
      var r2 = 0;
      return getEnvStrings().forEach((a2, o4) => {
        var s4 = t + r2;
        HEAPU32[e + o4 * 4 >> 2] = s4, stringToAscii(a2, s4), r2 += a2.length + 1;
      }), 0;
    };
    _environ_get.sig = "ipp";
    var _environ_sizes_get = (e, t) => {
      var r2 = getEnvStrings();
      HEAPU32[e >> 2] = r2.length;
      var a2 = 0;
      return r2.forEach((o4) => a2 += o4.length + 1), HEAPU32[t >> 2] = a2, 0;
    };
    _environ_sizes_get.sig = "ipp";
    function _fd_close(e) {
      try {
        var t = SYSCALLS.getStreamFromFD(e);
        return FS.close(t), 0;
      } catch (r2) {
        if (typeof FS > "u" || r2.name !== "ErrnoError") throw r2;
        return r2.errno;
      }
    }
    _fd_close.sig = "ii";
    function _fd_fdstat_get(e, t) {
      try {
        var r2 = 0, a2 = 0, o4 = 0, s4 = SYSCALLS.getStreamFromFD(e), l4 = s4.tty ? 2 : FS.isDir(s4.mode) ? 3 : FS.isLink(s4.mode) ? 7 : 4;
        return HEAP8[t] = l4, HEAP16[t + 2 >> 1] = o4, HEAP64[t + 8 >> 3] = BigInt(r2), HEAP64[t + 16 >> 3] = BigInt(a2), 0;
      } catch (n3) {
        if (typeof FS > "u" || n3.name !== "ErrnoError") throw n3;
        return n3.errno;
      }
    }
    _fd_fdstat_get.sig = "iip";
    var doReadv = (e, t, r2, a2) => {
      for (var o4 = 0, s4 = 0; s4 < r2; s4++) {
        var l4 = HEAPU32[t >> 2], n3 = HEAPU32[t + 4 >> 2];
        t += 8;
        var _3 = FS.read(e, HEAP8, l4, n3, a2);
        if (_3 < 0) return -1;
        if (o4 += _3, _3 < n3) break;
        typeof a2 < "u" && (a2 += _3);
      }
      return o4;
    };
    function _fd_pread(e, t, r2, a2, o4) {
      a2 = bigintToI53Checked(a2);
      try {
        if (isNaN(a2)) return 61;
        var s4 = SYSCALLS.getStreamFromFD(e), l4 = doReadv(s4, t, r2, a2);
        return HEAPU32[o4 >> 2] = l4, 0;
      } catch (n3) {
        if (typeof FS > "u" || n3.name !== "ErrnoError") throw n3;
        return n3.errno;
      }
    }
    _fd_pread.sig = "iippjp";
    var doWritev = (e, t, r2, a2) => {
      for (var o4 = 0, s4 = 0; s4 < r2; s4++) {
        var l4 = HEAPU32[t >> 2], n3 = HEAPU32[t + 4 >> 2];
        t += 8;
        var _3 = FS.write(e, HEAP8, l4, n3, a2);
        if (_3 < 0) return -1;
        if (o4 += _3, _3 < n3) break;
        typeof a2 < "u" && (a2 += _3);
      }
      return o4;
    };
    function _fd_pwrite(e, t, r2, a2, o4) {
      a2 = bigintToI53Checked(a2);
      try {
        if (isNaN(a2)) return 61;
        var s4 = SYSCALLS.getStreamFromFD(e), l4 = doWritev(s4, t, r2, a2);
        return HEAPU32[o4 >> 2] = l4, 0;
      } catch (n3) {
        if (typeof FS > "u" || n3.name !== "ErrnoError") throw n3;
        return n3.errno;
      }
    }
    _fd_pwrite.sig = "iippjp";
    function _fd_read(e, t, r2, a2) {
      try {
        var o4 = SYSCALLS.getStreamFromFD(e), s4 = doReadv(o4, t, r2);
        return HEAPU32[a2 >> 2] = s4, 0;
      } catch (l4) {
        if (typeof FS > "u" || l4.name !== "ErrnoError") throw l4;
        return l4.errno;
      }
    }
    _fd_read.sig = "iippp";
    function _fd_seek(e, t, r2, a2) {
      t = bigintToI53Checked(t);
      try {
        if (isNaN(t)) return 61;
        var o4 = SYSCALLS.getStreamFromFD(e);
        return FS.llseek(o4, t, r2), HEAP64[a2 >> 3] = BigInt(o4.position), o4.getdents && t === 0 && r2 === 0 && (o4.getdents = null), 0;
      } catch (s4) {
        if (typeof FS > "u" || s4.name !== "ErrnoError") throw s4;
        return s4.errno;
      }
    }
    _fd_seek.sig = "iijip";
    function _fd_sync(e) {
      try {
        var t = SYSCALLS.getStreamFromFD(e);
        return t.stream_ops?.fsync ? t.stream_ops.fsync(t) : 0;
      } catch (r2) {
        if (typeof FS > "u" || r2.name !== "ErrnoError") throw r2;
        return r2.errno;
      }
    }
    _fd_sync.sig = "ii";
    function _fd_write(e, t, r2, a2) {
      try {
        var o4 = SYSCALLS.getStreamFromFD(e), s4 = doWritev(o4, t, r2);
        return HEAPU32[a2 >> 2] = s4, 0;
      } catch (l4) {
        if (typeof FS > "u" || l4.name !== "ErrnoError") throw l4;
        return l4.errno;
      }
    }
    _fd_write.sig = "iippp";
    var _getaddrinfo = (e, t, r2, a2) => {
      var o4 = 0, s4 = 0, l4 = 0, n3 = 0, _3 = 0, m4 = 0, p3;
      function d2(g6, c2, f3, u3, w4, h3) {
        var S3, M3, y3, x5;
        return M3 = g6 === 10 ? 28 : 16, w4 = g6 === 10 ? inetNtop6(w4) : inetNtop4(w4), S3 = _malloc(M3), x5 = writeSockaddr(S3, g6, w4, h3), assert(!x5), y3 = _malloc(32), HEAP32[y3 + 4 >> 2] = g6, HEAP32[y3 + 8 >> 2] = c2, HEAP32[y3 + 12 >> 2] = f3, HEAPU32[y3 + 24 >> 2] = u3, HEAPU32[y3 + 20 >> 2] = S3, g6 === 10 ? HEAP32[y3 + 16 >> 2] = 28 : HEAP32[y3 + 16 >> 2] = 16, HEAP32[y3 + 28 >> 2] = 0, y3;
      }
      if (r2 && (l4 = HEAP32[r2 >> 2], n3 = HEAP32[r2 + 4 >> 2], _3 = HEAP32[r2 + 8 >> 2], m4 = HEAP32[r2 + 12 >> 2]), _3 && !m4 && (m4 = _3 === 2 ? 17 : 6), !_3 && m4 && (_3 = m4 === 17 ? 2 : 1), m4 === 0 && (m4 = 6), _3 === 0 && (_3 = 1), !e && !t) return -2;
      if (l4 & -1088 || r2 !== 0 && HEAP32[r2 >> 2] & 2 && !e) return -1;
      if (l4 & 32) return -2;
      if (_3 !== 0 && _3 !== 1 && _3 !== 2) return -7;
      if (n3 !== 0 && n3 !== 2 && n3 !== 10) return -6;
      if (t && (t = UTF8ToString(t), s4 = parseInt(t, 10), isNaN(s4))) return l4 & 1024 ? -2 : -8;
      if (!e) return n3 === 0 && (n3 = 2), l4 & 1 || (n3 === 2 ? o4 = _htonl(2130706433) : o4 = [0, 0, 0, _htonl(1)]), p3 = d2(n3, _3, m4, null, o4, s4), HEAPU32[a2 >> 2] = p3, 0;
      if (e = UTF8ToString(e), o4 = inetPton4(e), o4 !== null) if (n3 === 0 || n3 === 2) n3 = 2;
      else if (n3 === 10 && l4 & 8) o4 = [0, 0, _htonl(65535), o4], n3 = 10;
      else return -2;
      else if (o4 = inetPton6(e), o4 !== null) if (n3 === 0 || n3 === 10) n3 = 10;
      else return -2;
      return o4 != null ? (p3 = d2(n3, _3, m4, e, o4, s4), HEAPU32[a2 >> 2] = p3, 0) : l4 & 4 ? -2 : (e = DNS.lookup_name(e), o4 = inetPton4(e), n3 === 0 ? n3 = 2 : n3 === 10 && (o4 = [0, 0, _htonl(65535), o4]), p3 = d2(n3, _3, m4, null, o4, s4), HEAPU32[a2 >> 2] = p3, 0);
    };
    _getaddrinfo.sig = "ipppp";
    var _getnameinfo = (e, t, r2, a2, o4, s4, l4) => {
      var n3 = readSockaddr(e, t);
      if (n3.errno) return -6;
      var _3 = n3.port, m4 = n3.addr, p3 = false;
      if (r2 && a2) {
        var d2;
        if (l4 & 1 || !(d2 = DNS.lookup_addr(m4))) {
          if (l4 & 8) return -2;
        } else m4 = d2;
        var g6 = stringToUTF8(m4, r2, a2);
        g6 + 1 >= a2 && (p3 = true);
      }
      if (o4 && s4) {
        _3 = "" + _3;
        var g6 = stringToUTF8(_3, o4, s4);
        g6 + 1 >= s4 && (p3 = true);
      }
      return p3 ? -12 : 0;
    };
    _getnameinfo.sig = "ipipipii";
    var stringToNewUTF8 = (e) => {
      var t = lengthBytesUTF8(e) + 1, r2 = _malloc(t);
      return r2 && stringToUTF8(e, r2, t), r2;
    }, getCFunc = (e) => {
      var t = Module["_" + e];
      return t;
    }, writeArrayToMemory = (e, t) => {
      HEAP8.set(e, t);
    }, ccall = (e, t, r2, a2, o4) => {
      var s4 = { string: (f3) => {
        var u3 = 0;
        return f3 != null && f3 !== 0 && (u3 = stringToUTF8OnStack(f3)), u3;
      }, array: (f3) => {
        var u3 = stackAlloc(f3.length);
        return writeArrayToMemory(f3, u3), u3;
      } };
      function l4(f3) {
        return t === "string" ? UTF8ToString(f3) : t === "boolean" ? !!f3 : f3;
      }
      var n3 = getCFunc(e), _3 = [], m4 = 0;
      if (a2) for (var p3 = 0; p3 < a2.length; p3++) {
        var d2 = s4[r2[p3]];
        d2 ? (m4 === 0 && (m4 = stackSave()), _3[p3] = d2(a2[p3])) : _3[p3] = a2[p3];
      }
      var g6 = n3(..._3);
      function c2(f3) {
        return m4 !== 0 && stackRestore(m4), l4(f3);
      }
      return g6 = c2(g6), g6;
    }, cwrap = (e, t, r2, a2) => {
      var o4 = !r2 || r2.every((l4) => l4 === "number" || l4 === "boolean"), s4 = t !== "string";
      return s4 && o4 && !a2 ? getCFunc(e) : (...l4) => ccall(e, t, r2, l4, a2);
    }, FS_createPath = FS.createPath, FS_unlink = (e) => FS.unlink(e), FS_createLazyFile = FS.createLazyFile, FS_createDevice = FS.createDevice, setTempRet0 = (e) => __emscripten_tempret_set(e), _setTempRet0 = setTempRet0;
    Module._setTempRet0 = _setTempRet0;
    var getTempRet0 = (e) => __emscripten_tempret_get(), _getTempRet0 = getTempRet0;
    Module._getTempRet0 = _getTempRet0, registerWasmPlugin(), FS.createPreloadedFile = FS_createPreloadedFile, FS.staticInit(), Module.FS_createPath = FS.createPath, Module.FS_createDataFile = FS.createDataFile, Module.FS_createPreloadedFile = FS.createPreloadedFile, Module.FS_unlink = FS.unlink, Module.FS_createLazyFile = FS.createLazyFile, Module.FS_createDevice = FS.createDevice, MEMFS.doesNotExistError = new FS.ErrnoError(44), MEMFS.doesNotExistError.stack = "<generic error, no stack>", ENVIRONMENT_IS_NODE && NODEFS.staticInit(), Module.requestAnimationFrame = MainLoop.requestAnimationFrame, Module.pauseMainLoop = MainLoop.pause, Module.resumeMainLoop = MainLoop.resume, MainLoop.init();
    var wasmImports = { __assert_fail: ___assert_fail, __call_sighandler: ___call_sighandler, __heap_base: ___heap_base, __indirect_function_table: wasmTable, __memory_base: ___memory_base, __stack_pointer: ___stack_pointer, __syscall__newselect: ___syscall__newselect, __syscall_bind: ___syscall_bind, __syscall_chdir: ___syscall_chdir, __syscall_chmod: ___syscall_chmod, __syscall_connect: ___syscall_connect, __syscall_dup: ___syscall_dup, __syscall_dup3: ___syscall_dup3, __syscall_faccessat: ___syscall_faccessat, __syscall_fadvise64: ___syscall_fadvise64, __syscall_fallocate: ___syscall_fallocate, __syscall_fcntl64: ___syscall_fcntl64, __syscall_fdatasync: ___syscall_fdatasync, __syscall_fstat64: ___syscall_fstat64, __syscall_ftruncate64: ___syscall_ftruncate64, __syscall_getcwd: ___syscall_getcwd, __syscall_getdents64: ___syscall_getdents64, __syscall_getsockname: ___syscall_getsockname, __syscall_getsockopt: ___syscall_getsockopt, __syscall_ioctl: ___syscall_ioctl, __syscall_lstat64: ___syscall_lstat64, __syscall_mkdirat: ___syscall_mkdirat, __syscall_newfstatat: ___syscall_newfstatat, __syscall_openat: ___syscall_openat, __syscall_pipe: ___syscall_pipe, __syscall_poll: ___syscall_poll, __syscall_readlinkat: ___syscall_readlinkat, __syscall_recvfrom: ___syscall_recvfrom, __syscall_renameat: ___syscall_renameat, __syscall_rmdir: ___syscall_rmdir, __syscall_sendto: ___syscall_sendto, __syscall_socket: ___syscall_socket, __syscall_stat64: ___syscall_stat64, __syscall_symlinkat: ___syscall_symlinkat, __syscall_truncate64: ___syscall_truncate64, __syscall_unlinkat: ___syscall_unlinkat, __table_base: ___table_base, _abort_js: __abort_js, _dlopen_js: __dlopen_js, _dlsym_js: __dlsym_js, _emscripten_memcpy_js: __emscripten_memcpy_js, _emscripten_runtime_keepalive_clear: __emscripten_runtime_keepalive_clear, _emscripten_system: __emscripten_system, _emscripten_throw_longjmp: __emscripten_throw_longjmp, _gmtime_js: __gmtime_js, _localtime_js: __localtime_js, _mmap_js: __mmap_js, _munmap_js: __munmap_js, _setitimer_js: __setitimer_js, _tzset_js: __tzset_js, clock_time_get: _clock_time_get, emscripten_asm_const_int: _emscripten_asm_const_int, emscripten_date_now: _emscripten_date_now, emscripten_force_exit: _emscripten_force_exit, emscripten_get_now: _emscripten_get_now, emscripten_resize_heap: _emscripten_resize_heap, emscripten_set_main_loop: _emscripten_set_main_loop, environ_get: _environ_get, environ_sizes_get: _environ_sizes_get, exit: _exit, fd_close: _fd_close, fd_fdstat_get: _fd_fdstat_get, fd_pread: _fd_pread, fd_pwrite: _fd_pwrite, fd_read: _fd_read, fd_seek: _fd_seek, fd_sync: _fd_sync, fd_write: _fd_write, getTempRet0: _getTempRet0, getaddrinfo: _getaddrinfo, getnameinfo: _getnameinfo, invoke_di, invoke_i, invoke_id, invoke_ii, invoke_iii, invoke_iiii, invoke_iiiii, invoke_iiiiii, invoke_iiiiiii, invoke_iiiiiiii, invoke_iiiiiiiii, invoke_iiiiiiiiii, invoke_iiiiiiiiiiiiiiiii, invoke_iiiiiji, invoke_iiiij, invoke_iiiijii, invoke_iiij, invoke_iiji, invoke_ij, invoke_ijiiiii, invoke_ijiiiiii, invoke_ji, invoke_jii, invoke_jiiii, invoke_jiiiii, invoke_jiiiiiiii, invoke_v, invoke_vi, invoke_vid, invoke_vii, invoke_viii, invoke_viiii, invoke_viiiii, invoke_viiiiii, invoke_viiiiiii, invoke_viiiiiiii, invoke_viiiiiiiii, invoke_viiiiiiiiiiii, invoke_viiij, invoke_viij, invoke_viiji, invoke_viijii, invoke_viijiiii, invoke_vij, invoke_viji, invoke_vijiji, invoke_vj, invoke_vji, is_web_env, memory: wasmMemory, proc_exit: _proc_exit, setTempRet0: _setTempRet0 }, wasmExports;
    createWasm();
    var ___wasm_call_ctors = () => (___wasm_call_ctors = wasmExports.__wasm_call_ctors)(), _ScanKeywordLookup = Module._ScanKeywordLookup = (e, t) => (_ScanKeywordLookup = Module._ScanKeywordLookup = wasmExports.ScanKeywordLookup)(e, t), _pg_snprintf = Module._pg_snprintf = (e, t, r2, a2) => (_pg_snprintf = Module._pg_snprintf = wasmExports.pg_snprintf)(e, t, r2, a2), _strlen = Module._strlen = (e) => (_strlen = Module._strlen = wasmExports.strlen)(e), _memset = Module._memset = (e, t, r2) => (_memset = Module._memset = wasmExports.memset)(e, t, r2), _strchr = Module._strchr = (e, t) => (_strchr = Module._strchr = wasmExports.strchr)(e, t), _PQserverVersion = Module._PQserverVersion = (e) => (_PQserverVersion = Module._PQserverVersion = wasmExports.PQserverVersion)(e), _strstr = Module._strstr = (e, t) => (_strstr = Module._strstr = wasmExports.strstr)(e, t), _pg_fprintf = Module._pg_fprintf = (e, t, r2) => (_pg_fprintf = Module._pg_fprintf = wasmExports.pg_fprintf)(e, t, r2), _strspn = Module._strspn = (e, t) => (_strspn = Module._strspn = wasmExports.strspn)(e, t), _malloc = Module._malloc = (e) => (_malloc = Module._malloc = wasmExports.malloc)(e), _pg_strcasecmp = Module._pg_strcasecmp = (e, t) => (_pg_strcasecmp = Module._pg_strcasecmp = wasmExports.pg_strcasecmp)(e, t), _strcmp = Module._strcmp = (e, t) => (_strcmp = Module._strcmp = wasmExports.strcmp)(e, t), _free = Module._free = (e) => (_free = Module._free = wasmExports.free)(e), _pg_tolower = Module._pg_tolower = (e) => (_pg_tolower = Module._pg_tolower = wasmExports.pg_tolower)(e), _memchr = Module._memchr = (e, t, r2) => (_memchr = Module._memchr = wasmExports.memchr)(e, t, r2), _getenv = Module._getenv = (e) => (_getenv = Module._getenv = wasmExports.getenv)(e), _fileno = Module._fileno = (e) => (_fileno = Module._fileno = wasmExports.fileno)(e), _isatty = Module._isatty = (e) => (_isatty = Module._isatty = wasmExports.isatty)(e), _strdup = Module._strdup = (e) => (_strdup = Module._strdup = wasmExports.strdup)(e), ___errno_location = Module.___errno_location = () => (___errno_location = Module.___errno_location = wasmExports.__errno_location)(), _fflush = Module._fflush = (e) => (_fflush = Module._fflush = wasmExports.fflush)(e), _pg_vsnprintf = Module._pg_vsnprintf = (e, t, r2, a2) => (_pg_vsnprintf = Module._pg_vsnprintf = wasmExports.pg_vsnprintf)(e, t, r2, a2), _pg_malloc_extended = Module._pg_malloc_extended = (e, t) => (_pg_malloc_extended = Module._pg_malloc_extended = wasmExports.pg_malloc_extended)(e, t), _PageInit = Module._PageInit = (e, t, r2) => (_PageInit = Module._PageInit = wasmExports.PageInit)(e, t, r2), _pg_checksum_page = Module._pg_checksum_page = (e, t) => (_pg_checksum_page = Module._pg_checksum_page = wasmExports.pg_checksum_page)(e, t), _errstart = Module._errstart = (e, t) => (_errstart = Module._errstart = wasmExports.errstart)(e, t), _errcode = Module._errcode = (e) => (_errcode = Module._errcode = wasmExports.errcode)(e), _errmsg = Module._errmsg = (e, t) => (_errmsg = Module._errmsg = wasmExports.errmsg)(e, t), _errfinish = Module._errfinish = (e, t, r2) => (_errfinish = Module._errfinish = wasmExports.errfinish)(e, t, r2), _PageAddItemExtended = Module._PageAddItemExtended = (e, t, r2, a2, o4) => (_PageAddItemExtended = Module._PageAddItemExtended = wasmExports.PageAddItemExtended)(e, t, r2, a2, o4), _errstart_cold = Module._errstart_cold = (e, t) => (_errstart_cold = Module._errstart_cold = wasmExports.errstart_cold)(e, t), _puts = Module._puts = (e) => (_puts = Module._puts = wasmExports.puts)(e), _errmsg_internal = Module._errmsg_internal = (e, t) => (_errmsg_internal = Module._errmsg_internal = wasmExports.errmsg_internal)(e, t), _memmove = Module._memmove = (e, t, r2) => (_memmove = Module._memmove = wasmExports.memmove)(e, t, r2), _memcpy = Module._memcpy = (e, t, r2) => (_memcpy = Module._memcpy = wasmExports.memcpy)(e, t, r2), _palloc = Module._palloc = (e) => (_palloc = Module._palloc = wasmExports.palloc)(e), _pfree = Module._pfree = (e) => (_pfree = Module._pfree = wasmExports.pfree)(e), _PageGetFreeSpace = Module._PageGetFreeSpace = (e) => (_PageGetFreeSpace = Module._PageGetFreeSpace = wasmExports.PageGetFreeSpace)(e), _PageGetExactFreeSpace = Module._PageGetExactFreeSpace = (e) => (_PageGetExactFreeSpace = Module._PageGetExactFreeSpace = wasmExports.PageGetExactFreeSpace)(e), _PageGetHeapFreeSpace = Module._PageGetHeapFreeSpace = (e) => (_PageGetHeapFreeSpace = Module._PageGetHeapFreeSpace = wasmExports.PageGetHeapFreeSpace)(e), _PageIndexMultiDelete = Module._PageIndexMultiDelete = (e, t, r2) => (_PageIndexMultiDelete = Module._PageIndexMultiDelete = wasmExports.PageIndexMultiDelete)(e, t, r2), _PageIndexTupleOverwrite = Module._PageIndexTupleOverwrite = (e, t, r2, a2) => (_PageIndexTupleOverwrite = Module._PageIndexTupleOverwrite = wasmExports.PageIndexTupleOverwrite)(e, t, r2, a2), _ItemPointerEquals = Module._ItemPointerEquals = (e, t) => (_ItemPointerEquals = Module._ItemPointerEquals = wasmExports.ItemPointerEquals)(e, t), _ItemPointerCompare = Module._ItemPointerCompare = (e, t) => (_ItemPointerCompare = Module._ItemPointerCompare = wasmExports.ItemPointerCompare)(e, t), _add_size = Module._add_size = (e, t) => (_add_size = Module._add_size = wasmExports.add_size)(e, t), _ShmemInitStruct = Module._ShmemInitStruct = (e, t, r2) => (_ShmemInitStruct = Module._ShmemInitStruct = wasmExports.ShmemInitStruct)(e, t, r2), _s_init_lock_sema = Module._s_init_lock_sema = (e, t) => (_s_init_lock_sema = Module._s_init_lock_sema = wasmExports.s_init_lock_sema)(e, t), _LWLockAcquire = Module._LWLockAcquire = (e, t) => (_LWLockAcquire = Module._LWLockAcquire = wasmExports.LWLockAcquire)(e, t), _LWLockRelease = Module._LWLockRelease = (e) => (_LWLockRelease = Module._LWLockRelease = wasmExports.LWLockRelease)(e), _on_shmem_exit = Module._on_shmem_exit = (e, t) => (_on_shmem_exit = Module._on_shmem_exit = wasmExports.on_shmem_exit)(e, t), _tas_sema = Module._tas_sema = (e) => (_tas_sema = Module._tas_sema = wasmExports.tas_sema)(e), _s_lock = Module._s_lock = (e, t, r2, a2) => (_s_lock = Module._s_lock = wasmExports.s_lock)(e, t, r2, a2), _s_unlock_sema = Module._s_unlock_sema = (e) => (_s_unlock_sema = Module._s_unlock_sema = wasmExports.s_unlock_sema)(e), _StartTransactionCommand = Module._StartTransactionCommand = () => (_StartTransactionCommand = Module._StartTransactionCommand = wasmExports.StartTransactionCommand)(), _CommitTransactionCommand = Module._CommitTransactionCommand = () => (_CommitTransactionCommand = Module._CommitTransactionCommand = wasmExports.CommitTransactionCommand)(), _WaitLatch = Module._WaitLatch = (e, t, r2, a2) => (_WaitLatch = Module._WaitLatch = wasmExports.WaitLatch)(e, t, r2, a2), _ResetLatch = Module._ResetLatch = (e) => (_ResetLatch = Module._ResetLatch = wasmExports.ResetLatch)(e), _ProcessInterrupts = Module._ProcessInterrupts = () => (_ProcessInterrupts = Module._ProcessInterrupts = wasmExports.ProcessInterrupts)(), _MemoryContextAlloc = Module._MemoryContextAlloc = (e, t) => (_MemoryContextAlloc = Module._MemoryContextAlloc = wasmExports.MemoryContextAlloc)(e, t), _AllocateDir = Module._AllocateDir = (e) => (_AllocateDir = Module._AllocateDir = wasmExports.AllocateDir)(e), _ReadDir = Module._ReadDir = (e, t) => (_ReadDir = Module._ReadDir = wasmExports.ReadDir)(e, t), _strncmp = Module._strncmp = (e, t, r2) => (_strncmp = Module._strncmp = wasmExports.strncmp)(e, t, r2), _unlink = Module._unlink = (e) => (_unlink = Module._unlink = wasmExports.unlink)(e), _errcode_for_file_access = Module._errcode_for_file_access = () => (_errcode_for_file_access = Module._errcode_for_file_access = wasmExports.errcode_for_file_access)(), _FreeDir = Module._FreeDir = (e) => (_FreeDir = Module._FreeDir = wasmExports.FreeDir)(e), _pg_prng_uint32 = Module._pg_prng_uint32 = (e) => (_pg_prng_uint32 = Module._pg_prng_uint32 = wasmExports.pg_prng_uint32)(e), _dsm_create = Module._dsm_create = (e, t) => (_dsm_create = Module._dsm_create = wasmExports.dsm_create)(e, t), _dsm_attach = Module._dsm_attach = (e) => (_dsm_attach = Module._dsm_attach = wasmExports.dsm_attach)(e), _dsm_detach = Module._dsm_detach = (e) => (_dsm_detach = Module._dsm_detach = wasmExports.dsm_detach)(e), _dsm_segment_address = Module._dsm_segment_address = (e) => (_dsm_segment_address = Module._dsm_segment_address = wasmExports.dsm_segment_address)(e), _dsm_segment_handle = Module._dsm_segment_handle = (e) => (_dsm_segment_handle = Module._dsm_segment_handle = wasmExports.dsm_segment_handle)(e), _MemoryContextAllocZero = Module._MemoryContextAllocZero = (e, t) => (_MemoryContextAllocZero = Module._MemoryContextAllocZero = wasmExports.MemoryContextAllocZero)(e, t), _read = Module._read = (e, t, r2) => (_read = Module._read = wasmExports.read)(e, t, r2), _hash_create = Module._hash_create = (e, t, r2, a2) => (_hash_create = Module._hash_create = wasmExports.hash_create)(e, t, r2, a2), _hash_destroy = Module._hash_destroy = (e) => (_hash_destroy = Module._hash_destroy = wasmExports.hash_destroy)(e), _hash_seq_init = Module._hash_seq_init = (e, t) => (_hash_seq_init = Module._hash_seq_init = wasmExports.hash_seq_init)(e, t), _hash_seq_search = Module._hash_seq_search = (e) => (_hash_seq_search = Module._hash_seq_search = wasmExports.hash_seq_search)(e), _hash_search = Module._hash_search = (e, t, r2, a2) => (_hash_search = Module._hash_search = wasmExports.hash_search)(e, t, r2, a2), _initStringInfo = Module._initStringInfo = (e) => (_initStringInfo = Module._initStringInfo = wasmExports.initStringInfo)(e), _appendStringInfo = Module._appendStringInfo = (e, t, r2) => (_appendStringInfo = Module._appendStringInfo = wasmExports.appendStringInfo)(e, t, r2), _GetCurrentTimestamp = Module._GetCurrentTimestamp = () => (_GetCurrentTimestamp = Module._GetCurrentTimestamp = wasmExports.GetCurrentTimestamp)(), _pg_usleep = Module._pg_usleep = (e) => (_pg_usleep = Module._pg_usleep = wasmExports.pg_usleep)(e), _errdetail = Module._errdetail = (e, t) => (_errdetail = Module._errdetail = wasmExports.errdetail)(e, t), _TransactionIdDidCommit = Module._TransactionIdDidCommit = (e) => (_TransactionIdDidCommit = Module._TransactionIdDidCommit = wasmExports.TransactionIdDidCommit)(e), _TransactionIdPrecedes = Module._TransactionIdPrecedes = (e, t) => (_TransactionIdPrecedes = Module._TransactionIdPrecedes = wasmExports.TransactionIdPrecedes)(e, t), _XLogBeginInsert = Module._XLogBeginInsert = () => (_XLogBeginInsert = Module._XLogBeginInsert = wasmExports.XLogBeginInsert)(), _XLogRegisterData = Module._XLogRegisterData = (e, t) => (_XLogRegisterData = Module._XLogRegisterData = wasmExports.XLogRegisterData)(e, t), _XLogInsert = Module._XLogInsert = (e, t) => (_XLogInsert = Module._XLogInsert = wasmExports.XLogInsert)(e, t), _ConditionVariableInit = Module._ConditionVariableInit = (e) => (_ConditionVariableInit = Module._ConditionVariableInit = wasmExports.ConditionVariableInit)(e), _ConditionVariableCancelSleep = Module._ConditionVariableCancelSleep = () => (_ConditionVariableCancelSleep = Module._ConditionVariableCancelSleep = wasmExports.ConditionVariableCancelSleep)(), _ConditionVariableSleep = Module._ConditionVariableSleep = (e, t) => (_ConditionVariableSleep = Module._ConditionVariableSleep = wasmExports.ConditionVariableSleep)(e, t), ___wasm_setjmp = Module.___wasm_setjmp = (e, t, r2) => (___wasm_setjmp = Module.___wasm_setjmp = wasmExports.__wasm_setjmp)(e, t, r2), ___wasm_setjmp_test = Module.___wasm_setjmp_test = (e, t) => (___wasm_setjmp_test = Module.___wasm_setjmp_test = wasmExports.__wasm_setjmp_test)(e, t), _pg_re_throw = Module._pg_re_throw = () => (_pg_re_throw = Module._pg_re_throw = wasmExports.pg_re_throw)(), _emscripten_longjmp = Module._emscripten_longjmp = (e, t) => (_emscripten_longjmp = Module._emscripten_longjmp = wasmExports.emscripten_longjmp)(e, t), _procsignal_sigusr1_handler = Module._procsignal_sigusr1_handler = (e) => (_procsignal_sigusr1_handler = Module._procsignal_sigusr1_handler = wasmExports.procsignal_sigusr1_handler)(e), _close = Module._close = (e) => (_close = Module._close = wasmExports.close)(e), _ReleaseExternalFD = Module._ReleaseExternalFD = () => (_ReleaseExternalFD = Module._ReleaseExternalFD = wasmExports.ReleaseExternalFD)(), _fcntl = Module._fcntl = (e, t, r2) => (_fcntl = Module._fcntl = wasmExports.fcntl)(e, t, r2), _pqsignal = Module._pqsignal = (e, t) => (_pqsignal = Module._pqsignal = wasmExports.pqsignal)(e, t), _write = Module._write = (e, t, r2) => (_write = Module._write = wasmExports.write)(e, t, r2), _AddWaitEventToSet = Module._AddWaitEventToSet = (e, t, r2, a2, o4) => (_AddWaitEventToSet = Module._AddWaitEventToSet = wasmExports.AddWaitEventToSet)(e, t, r2, a2, o4), _clock_gettime = Module._clock_gettime = (e, t) => (_clock_gettime = Module._clock_gettime = wasmExports.clock_gettime)(e, t), _poll = Module._poll = (e, t, r2) => (_poll = Module._poll = wasmExports.poll)(e, t, r2), _WaitLatchOrSocket = Module._WaitLatchOrSocket = (e, t, r2, a2, o4) => (_WaitLatchOrSocket = Module._WaitLatchOrSocket = wasmExports.WaitLatchOrSocket)(e, t, r2, a2, o4), _GetNumRegisteredWaitEvents = Module._GetNumRegisteredWaitEvents = (e) => (_GetNumRegisteredWaitEvents = Module._GetNumRegisteredWaitEvents = wasmExports.GetNumRegisteredWaitEvents)(e), _ShmemInitHash = Module._ShmemInitHash = (e, t, r2, a2, o4) => (_ShmemInitHash = Module._ShmemInitHash = wasmExports.ShmemInitHash)(e, t, r2, a2, o4), _InitMaterializedSRF = Module._InitMaterializedSRF = (e, t) => (_InitMaterializedSRF = Module._InitMaterializedSRF = wasmExports.InitMaterializedSRF)(e, t), _cstring_to_text = Module._cstring_to_text = (e) => (_cstring_to_text = Module._cstring_to_text = wasmExports.cstring_to_text)(e), _Int64GetDatum = Module._Int64GetDatum = (e) => (_Int64GetDatum = Module._Int64GetDatum = wasmExports.Int64GetDatum)(e), _tuplestore_putvalues = Module._tuplestore_putvalues = (e, t, r2, a2) => (_tuplestore_putvalues = Module._tuplestore_putvalues = wasmExports.tuplestore_putvalues)(e, t, r2, a2), _shm_toc_allocate = Module._shm_toc_allocate = (e, t) => (_shm_toc_allocate = Module._shm_toc_allocate = wasmExports.shm_toc_allocate)(e, t), _shm_toc_insert = Module._shm_toc_insert = (e, t, r2) => (_shm_toc_insert = Module._shm_toc_insert = wasmExports.shm_toc_insert)(e, t, r2), _shm_toc_lookup = Module._shm_toc_lookup = (e, t, r2) => (_shm_toc_lookup = Module._shm_toc_lookup = wasmExports.shm_toc_lookup)(e, t, r2), _superuser_arg = Module._superuser_arg = (e) => (_superuser_arg = Module._superuser_arg = wasmExports.superuser_arg)(e), _superuser = Module._superuser = () => (_superuser = Module._superuser = wasmExports.superuser)(), _GetUserId = Module._GetUserId = () => (_GetUserId = Module._GetUserId = wasmExports.GetUserId)(), _has_privs_of_role = Module._has_privs_of_role = (e, t) => (_has_privs_of_role = Module._has_privs_of_role = wasmExports.has_privs_of_role)(e, t), _errmsg_plural = Module._errmsg_plural = (e, t, r2, a2) => (_errmsg_plural = Module._errmsg_plural = wasmExports.errmsg_plural)(e, t, r2, a2), _errhint = Module._errhint = (e, t) => (_errhint = Module._errhint = wasmExports.errhint)(e, t), _fstat = Module._fstat = (e, t) => (_fstat = Module._fstat = wasmExports.fstat)(e, t), _ftruncate = Module._ftruncate = (e, t) => (_ftruncate = Module._ftruncate = wasmExports.ftruncate)(e, t), _RequestAddinShmemSpace = Module._RequestAddinShmemSpace = (e) => (_RequestAddinShmemSpace = Module._RequestAddinShmemSpace = wasmExports.RequestAddinShmemSpace)(e), _hash_estimate_size = Module._hash_estimate_size = (e, t) => (_hash_estimate_size = Module._hash_estimate_size = wasmExports.hash_estimate_size)(e, t), _pg_sprintf = Module._pg_sprintf = (e, t, r2) => (_pg_sprintf = Module._pg_sprintf = wasmExports.pg_sprintf)(e, t, r2), _SetConfigOption = Module._SetConfigOption = (e, t, r2, a2) => (_SetConfigOption = Module._SetConfigOption = wasmExports.SetConfigOption)(e, t, r2, a2), _pg_printf = Module._pg_printf = (e, t) => (_pg_printf = Module._pg_printf = wasmExports.pg_printf)(e, t), _before_shmem_exit = Module._before_shmem_exit = (e, t) => (_before_shmem_exit = Module._before_shmem_exit = wasmExports.before_shmem_exit)(e, t), _cancel_before_shmem_exit = Module._cancel_before_shmem_exit = (e, t) => (_cancel_before_shmem_exit = Module._cancel_before_shmem_exit = wasmExports.cancel_before_shmem_exit)(e, t), _pg_qsort = Module._pg_qsort = (e, t, r2, a2) => (_pg_qsort = Module._pg_qsort = wasmExports.pg_qsort)(e, t, r2, a2), _TransactionIdIsInProgress = Module._TransactionIdIsInProgress = (e) => (_TransactionIdIsInProgress = Module._TransactionIdIsInProgress = wasmExports.TransactionIdIsInProgress)(e), _TransactionIdIsCurrentTransactionId = Module._TransactionIdIsCurrentTransactionId = (e) => (_TransactionIdIsCurrentTransactionId = Module._TransactionIdIsCurrentTransactionId = wasmExports.TransactionIdIsCurrentTransactionId)(e), _RecoveryInProgress = Module._RecoveryInProgress = () => (_RecoveryInProgress = Module._RecoveryInProgress = wasmExports.RecoveryInProgress)(), _GetOldestNonRemovableTransactionId = Module._GetOldestNonRemovableTransactionId = (e) => (_GetOldestNonRemovableTransactionId = Module._GetOldestNonRemovableTransactionId = wasmExports.GetOldestNonRemovableTransactionId)(e), _GetCurrentCommandId = Module._GetCurrentCommandId = (e) => (_GetCurrentCommandId = Module._GetCurrentCommandId = wasmExports.GetCurrentCommandId)(e), _BackendXidGetPid = Module._BackendXidGetPid = (e) => (_BackendXidGetPid = Module._BackendXidGetPid = wasmExports.BackendXidGetPid)(e), _lappend_int = Module._lappend_int = (e, t) => (_lappend_int = Module._lappend_int = wasmExports.lappend_int)(e, t), _index_close = Module._index_close = (e, t) => (_index_close = Module._index_close = wasmExports.index_close)(e, t), _table_close = Module._table_close = (e, t) => (_table_close = Module._table_close = wasmExports.table_close)(e, t), _CommandCounterIncrement = Module._CommandCounterIncrement = () => (_CommandCounterIncrement = Module._CommandCounterIncrement = wasmExports.CommandCounterIncrement)(), _GetActiveSnapshot = Module._GetActiveSnapshot = () => (_GetActiveSnapshot = Module._GetActiveSnapshot = wasmExports.GetActiveSnapshot)(), _ScanKeyInit = Module._ScanKeyInit = (e, t, r2, a2, o4) => (_ScanKeyInit = Module._ScanKeyInit = wasmExports.ScanKeyInit)(e, t, r2, a2, o4), _table_open = Module._table_open = (e, t) => (_table_open = Module._table_open = wasmExports.table_open)(e, t), _systable_beginscan = Module._systable_beginscan = (e, t, r2, a2, o4, s4) => (_systable_beginscan = Module._systable_beginscan = wasmExports.systable_beginscan)(e, t, r2, a2, o4, s4), _systable_getnext = Module._systable_getnext = (e) => (_systable_getnext = Module._systable_getnext = wasmExports.systable_getnext)(e), _systable_endscan = Module._systable_endscan = (e) => (_systable_endscan = Module._systable_endscan = wasmExports.systable_endscan)(e), _index_open = Module._index_open = (e, t) => (_index_open = Module._index_open = wasmExports.index_open)(e, t), _systable_beginscan_ordered = Module._systable_beginscan_ordered = (e, t, r2, a2, o4) => (_systable_beginscan_ordered = Module._systable_beginscan_ordered = wasmExports.systable_beginscan_ordered)(e, t, r2, a2, o4), _systable_getnext_ordered = Module._systable_getnext_ordered = (e, t) => (_systable_getnext_ordered = Module._systable_getnext_ordered = wasmExports.systable_getnext_ordered)(e, t), _systable_endscan_ordered = Module._systable_endscan_ordered = (e) => (_systable_endscan_ordered = Module._systable_endscan_ordered = wasmExports.systable_endscan_ordered)(e), _heap_form_tuple = Module._heap_form_tuple = (e, t, r2) => (_heap_form_tuple = Module._heap_form_tuple = wasmExports.heap_form_tuple)(e, t, r2), _heap_freetuple = Module._heap_freetuple = (e) => (_heap_freetuple = Module._heap_freetuple = wasmExports.heap_freetuple)(e), _AllocSetContextCreateInternal = Module._AllocSetContextCreateInternal = (e, t, r2, a2, o4) => (_AllocSetContextCreateInternal = Module._AllocSetContextCreateInternal = wasmExports.AllocSetContextCreateInternal)(e, t, r2, a2, o4), _list_free_deep = Module._list_free_deep = (e) => (_list_free_deep = Module._list_free_deep = wasmExports.list_free_deep)(e), _lappend = Module._lappend = (e, t) => (_lappend = Module._lappend = wasmExports.lappend)(e, t), _LockBuffer = Module._LockBuffer = (e, t) => (_LockBuffer = Module._LockBuffer = wasmExports.LockBuffer)(e, t), _GetFreeIndexPage = Module._GetFreeIndexPage = (e) => (_GetFreeIndexPage = Module._GetFreeIndexPage = wasmExports.GetFreeIndexPage)(e), _RecordFreeIndexPage = Module._RecordFreeIndexPage = (e, t) => (_RecordFreeIndexPage = Module._RecordFreeIndexPage = wasmExports.RecordFreeIndexPage)(e, t), _IndexFreeSpaceMapVacuum = Module._IndexFreeSpaceMapVacuum = (e) => (_IndexFreeSpaceMapVacuum = Module._IndexFreeSpaceMapVacuum = wasmExports.IndexFreeSpaceMapVacuum)(e), _UnlockReleaseBuffer = Module._UnlockReleaseBuffer = (e) => (_UnlockReleaseBuffer = Module._UnlockReleaseBuffer = wasmExports.UnlockReleaseBuffer)(e), _smgropen = Module._smgropen = (e, t) => (_smgropen = Module._smgropen = wasmExports.smgropen)(e, t), _smgrsetowner = Module._smgrsetowner = (e, t) => (_smgrsetowner = Module._smgrsetowner = wasmExports.smgrsetowner)(e, t), _RelationGetNumberOfBlocksInFork = Module._RelationGetNumberOfBlocksInFork = (e, t) => (_RelationGetNumberOfBlocksInFork = Module._RelationGetNumberOfBlocksInFork = wasmExports.RelationGetNumberOfBlocksInFork)(e, t), _ReleaseBuffer = Module._ReleaseBuffer = (e) => (_ReleaseBuffer = Module._ReleaseBuffer = wasmExports.ReleaseBuffer)(e), _GetRecordedFreeSpace = Module._GetRecordedFreeSpace = (e, t) => (_GetRecordedFreeSpace = Module._GetRecordedFreeSpace = wasmExports.GetRecordedFreeSpace)(e, t), _smgrexists = Module._smgrexists = (e, t) => (_smgrexists = Module._smgrexists = wasmExports.smgrexists)(e, t), _ReadBufferExtended = Module._ReadBufferExtended = (e, t, r2, a2, o4) => (_ReadBufferExtended = Module._ReadBufferExtended = wasmExports.ReadBufferExtended)(e, t, r2, a2, o4), _MarkBufferDirty = Module._MarkBufferDirty = (e) => (_MarkBufferDirty = Module._MarkBufferDirty = wasmExports.MarkBufferDirty)(e), _log_newpage_buffer = Module._log_newpage_buffer = (e, t) => (_log_newpage_buffer = Module._log_newpage_buffer = wasmExports.log_newpage_buffer)(e, t), _copy_file = Module._copy_file = (e, t) => (_copy_file = Module._copy_file = wasmExports.copy_file)(e, t), _fd_fsync_fname = Module._fd_fsync_fname = (e, t) => (_fd_fsync_fname = Module._fd_fsync_fname = wasmExports.fd_fsync_fname)(e, t), _OpenTransientFile = Module._OpenTransientFile = (e, t) => (_OpenTransientFile = Module._OpenTransientFile = wasmExports.OpenTransientFile)(e, t), _CloseTransientFile = Module._CloseTransientFile = (e) => (_CloseTransientFile = Module._CloseTransientFile = wasmExports.CloseTransientFile)(e), _hash_bytes = Module._hash_bytes = (e, t) => (_hash_bytes = Module._hash_bytes = wasmExports.hash_bytes)(e, t), _pstrdup = Module._pstrdup = (e) => (_pstrdup = Module._pstrdup = wasmExports.pstrdup)(e), _repalloc = Module._repalloc = (e, t) => (_repalloc = Module._repalloc = wasmExports.repalloc)(e, t), _wasm_OpenPipeStream = Module._wasm_OpenPipeStream = (e, t) => (_wasm_OpenPipeStream = Module._wasm_OpenPipeStream = wasmExports.wasm_OpenPipeStream)(e, t), _access = Module._access = (e, t) => (_access = Module._access = wasmExports.access)(e, t), _fopen = Module._fopen = (e, t) => (_fopen = Module._fopen = wasmExports.fopen)(e, t), _fiprintf = Module._fiprintf = (e, t, r2) => (_fiprintf = Module._fiprintf = wasmExports.fiprintf)(e, t, r2), _fclose = Module._fclose = (e) => (_fclose = Module._fclose = wasmExports.fclose)(e), _fsync_fname_ext = Module._fsync_fname_ext = (e, t, r2, a2) => (_fsync_fname_ext = Module._fsync_fname_ext = wasmExports.fsync_fname_ext)(e, t, r2, a2), _fd_durable_rename = Module._fd_durable_rename = (e, t, r2) => (_fd_durable_rename = Module._fd_durable_rename = wasmExports.fd_durable_rename)(e, t, r2), _rename = Module._rename = (e, t) => (_rename = Module._rename = wasmExports.rename)(e, t), _strlcpy = Module._strlcpy = (e, t, r2) => (_strlcpy = Module._strlcpy = wasmExports.strlcpy)(e, t, r2), _dup = Module._dup = (e) => (_dup = Module._dup = wasmExports.dup)(e), _open = Module._open = (e, t, r2) => (_open = Module._open = wasmExports.open)(e, t, r2), _AcquireExternalFD = Module._AcquireExternalFD = () => (_AcquireExternalFD = Module._AcquireExternalFD = wasmExports.AcquireExternalFD)(), _realloc = Module._realloc = (e, t) => (_realloc = Module._realloc = wasmExports.realloc)(e, t), _stat = Module._stat = (e, t) => (_stat = Module._stat = wasmExports.stat)(e, t), _pwrite = Module._pwrite = (e, t, r2, a2) => (_pwrite = Module._pwrite = wasmExports.pwrite)(e, t, r2, a2), _lseek = Module._lseek = (e, t, r2) => (_lseek = Module._lseek = wasmExports.lseek)(e, t, r2), _AllocateFile = Module._AllocateFile = (e, t) => (_AllocateFile = Module._AllocateFile = wasmExports.AllocateFile)(e, t), _GetCurrentSubTransactionId = Module._GetCurrentSubTransactionId = () => (_GetCurrentSubTransactionId = Module._GetCurrentSubTransactionId = wasmExports.GetCurrentSubTransactionId)(), _FreeFile = Module._FreeFile = (e) => (_FreeFile = Module._FreeFile = wasmExports.FreeFile)(e), _pclose = Module._pclose = (e) => (_pclose = Module._pclose = wasmExports.pclose)(e), _ClosePipeStream = Module._ClosePipeStream = (e) => (_ClosePipeStream = Module._ClosePipeStream = wasmExports.ClosePipeStream)(e), _pg_prng_uint64_range = Module._pg_prng_uint64_range = (e, t, r2) => (_pg_prng_uint64_range = Module._pg_prng_uint64_range = wasmExports.pg_prng_uint64_range)(e, t, r2), _AtEOSubXact_Files = Module._AtEOSubXact_Files = (e, t, r2) => (_AtEOSubXact_Files = Module._AtEOSubXact_Files = wasmExports.AtEOSubXact_Files)(e, t, r2), _pre_format_elog_string = Module._pre_format_elog_string = (e, t) => (_pre_format_elog_string = Module._pre_format_elog_string = wasmExports.pre_format_elog_string)(e, t), _format_elog_string = Module._format_elog_string = (e, t) => (_format_elog_string = Module._format_elog_string = wasmExports.format_elog_string)(e, t), _list_free = Module._list_free = (e) => (_list_free = Module._list_free = wasmExports.list_free)(e), _guc_malloc = Module._guc_malloc = (e, t) => (_guc_malloc = Module._guc_malloc = wasmExports.guc_malloc)(e, t), _MemoryContextDelete = Module._MemoryContextDelete = (e) => (_MemoryContextDelete = Module._MemoryContextDelete = wasmExports.MemoryContextDelete)(e), _strtoul = Module._strtoul = (e, t, r2) => (_strtoul = Module._strtoul = wasmExports.strtoul)(e, t, r2), _hash_get_num_entries = Module._hash_get_num_entries = (e) => (_hash_get_num_entries = Module._hash_get_num_entries = wasmExports.hash_get_num_entries)(e), _LWLockInitialize = Module._LWLockInitialize = (e, t) => (_LWLockInitialize = Module._LWLockInitialize = wasmExports.LWLockInitialize)(e, t), _PrefetchBuffer = Module._PrefetchBuffer = (e, t, r2, a2) => (_PrefetchBuffer = Module._PrefetchBuffer = wasmExports.PrefetchBuffer)(e, t, r2, a2), _LockBufHdr = Module._LockBufHdr = (e) => (_LockBufHdr = Module._LockBufHdr = wasmExports.LockBufHdr)(e), _ReadBuffer = Module._ReadBuffer = (e, t) => (_ReadBuffer = Module._ReadBuffer = wasmExports.ReadBuffer)(e, t), _pgstat_assoc_relation = Module._pgstat_assoc_relation = (e) => (_pgstat_assoc_relation = Module._pgstat_assoc_relation = wasmExports.pgstat_assoc_relation)(e), _ExtendBufferedRel = Module._ExtendBufferedRel = (e, t, r2, a2) => (_ExtendBufferedRel = Module._ExtendBufferedRel = wasmExports.ExtendBufferedRel)(e, t, r2, a2), _LockBufferForCleanup = Module._LockBufferForCleanup = (e) => (_LockBufferForCleanup = Module._LockBufferForCleanup = wasmExports.LockBufferForCleanup)(e), _smgrread = Module._smgrread = (e, t, r2, a2) => (_smgrread = Module._smgrread = wasmExports.smgrread)(e, t, r2, a2), _LockRelationForExtension = Module._LockRelationForExtension = (e, t) => (_LockRelationForExtension = Module._LockRelationForExtension = wasmExports.LockRelationForExtension)(e, t), _UnlockRelationForExtension = Module._UnlockRelationForExtension = (e, t) => (_UnlockRelationForExtension = Module._UnlockRelationForExtension = wasmExports.UnlockRelationForExtension)(e, t), _BufferGetBlockNumber = Module._BufferGetBlockNumber = (e) => (_BufferGetBlockNumber = Module._BufferGetBlockNumber = wasmExports.BufferGetBlockNumber)(e), _bsearch = Module._bsearch = (e, t, r2, a2, o4) => (_bsearch = Module._bsearch = wasmExports.bsearch)(e, t, r2, a2, o4), _set_errcontext_domain = Module._set_errcontext_domain = (e) => (_set_errcontext_domain = Module._set_errcontext_domain = wasmExports.set_errcontext_domain)(e), _errcontext_msg = Module._errcontext_msg = (e, t) => (_errcontext_msg = Module._errcontext_msg = wasmExports.errcontext_msg)(e, t), _GetAccessStrategy = Module._GetAccessStrategy = (e) => (_GetAccessStrategy = Module._GetAccessStrategy = wasmExports.GetAccessStrategy)(e), _FreeAccessStrategy = Module._FreeAccessStrategy = (e) => (_FreeAccessStrategy = Module._FreeAccessStrategy = wasmExports.FreeAccessStrategy)(e), _ConditionalLockBuffer = Module._ConditionalLockBuffer = (e) => (_ConditionalLockBuffer = Module._ConditionalLockBuffer = wasmExports.ConditionalLockBuffer)(e), _TestForOldSnapshot_impl = Module._TestForOldSnapshot_impl = (e, t) => (_TestForOldSnapshot_impl = Module._TestForOldSnapshot_impl = wasmExports.TestForOldSnapshot_impl)(e, t), _calloc = Module._calloc = (e, t) => (_calloc = Module._calloc = wasmExports.calloc)(e, t), _have_free_buffer = Module._have_free_buffer = () => (_have_free_buffer = Module._have_free_buffer = wasmExports.have_free_buffer)(), _palloc0 = Module._palloc0 = (e) => (_palloc0 = Module._palloc0 = wasmExports.palloc0)(e), _resetStringInfo = Module._resetStringInfo = (e) => (_resetStringInfo = Module._resetStringInfo = wasmExports.resetStringInfo)(e), _appendStringInfoChar = Module._appendStringInfoChar = (e, t) => (_appendStringInfoChar = Module._appendStringInfoChar = wasmExports.appendStringInfoChar)(e, t), _appendBinaryStringInfo = Module._appendBinaryStringInfo = (e, t, r2) => (_appendBinaryStringInfo = Module._appendBinaryStringInfo = wasmExports.appendBinaryStringInfo)(e, t, r2), _errdetail_internal = Module._errdetail_internal = (e, t) => (_errdetail_internal = Module._errdetail_internal = wasmExports.errdetail_internal)(e, t), _strcpy = Module._strcpy = (e, t) => (_strcpy = Module._strcpy = wasmExports.strcpy)(e, t), _LWLockRegisterTranche = Module._LWLockRegisterTranche = (e, t) => (_LWLockRegisterTranche = Module._LWLockRegisterTranche = wasmExports.LWLockRegisterTranche)(e, t), _GetNamedLWLockTranche = Module._GetNamedLWLockTranche = (e) => (_GetNamedLWLockTranche = Module._GetNamedLWLockTranche = wasmExports.GetNamedLWLockTranche)(e), _LWLockNewTrancheId = Module._LWLockNewTrancheId = () => (_LWLockNewTrancheId = Module._LWLockNewTrancheId = wasmExports.LWLockNewTrancheId)(), _RequestNamedLWLockTranche = Module._RequestNamedLWLockTranche = (e, t) => (_RequestNamedLWLockTranche = Module._RequestNamedLWLockTranche = wasmExports.RequestNamedLWLockTranche)(e, t), _pg_prng_double = Module._pg_prng_double = (e) => (_pg_prng_double = Module._pg_prng_double = wasmExports.pg_prng_double)(e), _getpid = Module._getpid = () => (_getpid = Module._getpid = wasmExports.getpid)(), _GetTransactionSnapshot = Module._GetTransactionSnapshot = () => (_GetTransactionSnapshot = Module._GetTransactionSnapshot = wasmExports.GetTransactionSnapshot)(), _ConditionVariableSignal = Module._ConditionVariableSignal = (e) => (_ConditionVariableSignal = Module._ConditionVariableSignal = wasmExports.ConditionVariableSignal)(e), _LockPage = Module._LockPage = (e, t, r2) => (_LockPage = Module._LockPage = wasmExports.LockPage)(e, t, r2), _UnlockPage = Module._UnlockPage = (e, t, r2) => (_UnlockPage = Module._UnlockPage = wasmExports.UnlockPage)(e, t, r2), _pgstat_progress_update_param = Module._pgstat_progress_update_param = (e, t) => (_pgstat_progress_update_param = Module._pgstat_progress_update_param = wasmExports.pgstat_progress_update_param)(e, t), _list_make1_impl = Module._list_make1_impl = (e, t) => (_list_make1_impl = Module._list_make1_impl = wasmExports.list_make1_impl)(e, t), _psprintf = Module._psprintf = (e, t) => (_psprintf = Module._psprintf = wasmExports.psprintf)(e, t), _smgrtruncate = Module._smgrtruncate = (e, t, r2, a2) => (_smgrtruncate = Module._smgrtruncate = wasmExports.smgrtruncate)(e, t, r2, a2), _log = Module._log = (e) => (_log = Module._log = wasmExports.log)(e), _pairingheap_allocate = Module._pairingheap_allocate = (e, t) => (_pairingheap_allocate = Module._pairingheap_allocate = wasmExports.pairingheap_allocate)(e, t), _pairingheap_add = Module._pairingheap_add = (e, t) => (_pairingheap_add = Module._pairingheap_add = wasmExports.pairingheap_add)(e, t), _pairingheap_first = Module._pairingheap_first = (e) => (_pairingheap_first = Module._pairingheap_first = wasmExports.pairingheap_first)(e), _pairingheap_remove_first = Module._pairingheap_remove_first = (e) => (_pairingheap_remove_first = Module._pairingheap_remove_first = wasmExports.pairingheap_remove_first)(e), _bloom_create = Module._bloom_create = (e, t, r2) => (_bloom_create = Module._bloom_create = wasmExports.bloom_create)(e, t, r2), _bloom_free = Module._bloom_free = (e) => (_bloom_free = Module._bloom_free = wasmExports.bloom_free)(e), _bloom_add_element = Module._bloom_add_element = (e, t, r2) => (_bloom_add_element = Module._bloom_add_element = wasmExports.bloom_add_element)(e, t, r2), _hash_bytes_extended = Module._hash_bytes_extended = (e, t, r2) => (_hash_bytes_extended = Module._hash_bytes_extended = wasmExports.hash_bytes_extended)(e, t, r2), _bloom_lacks_element = Module._bloom_lacks_element = (e, t, r2) => (_bloom_lacks_element = Module._bloom_lacks_element = wasmExports.bloom_lacks_element)(e, t, r2), _bloom_prop_bits_set = Module._bloom_prop_bits_set = (e) => (_bloom_prop_bits_set = Module._bloom_prop_bits_set = wasmExports.bloom_prop_bits_set)(e), _pg_popcount = Module._pg_popcount = (e, t) => (_pg_popcount = Module._pg_popcount = wasmExports.pg_popcount)(e, t), _memcmp = Module._memcmp = (e, t, r2) => (_memcmp = Module._memcmp = wasmExports.memcmp)(e, t, r2), _bms_make_singleton = Module._bms_make_singleton = (e) => (_bms_make_singleton = Module._bms_make_singleton = wasmExports.bms_make_singleton)(e), _bms_add_members = Module._bms_add_members = (e, t) => (_bms_add_members = Module._bms_add_members = wasmExports.bms_add_members)(e, t), _bms_add_member = Module._bms_add_member = (e, t) => (_bms_add_member = Module._bms_add_member = wasmExports.bms_add_member)(e, t), _bms_del_member = Module._bms_del_member = (e, t) => (_bms_del_member = Module._bms_del_member = wasmExports.bms_del_member)(e, t), _check_stack_depth = Module._check_stack_depth = () => (_check_stack_depth = Module._check_stack_depth = wasmExports.check_stack_depth)(), _parser_errposition = Module._parser_errposition = (e, t) => (_parser_errposition = Module._parser_errposition = wasmExports.parser_errposition)(e, t), _makeVar = Module._makeVar = (e, t, r2, a2, o4, s4) => (_makeVar = Module._makeVar = wasmExports.makeVar)(e, t, r2, a2, o4, s4), _bms_union = Module._bms_union = (e, t) => (_bms_union = Module._bms_union = wasmExports.bms_union)(e, t), _varstr_levenshtein_less_equal = Module._varstr_levenshtein_less_equal = (e, t, r2, a2, o4, s4, l4, n3, _3) => (_varstr_levenshtein_less_equal = Module._varstr_levenshtein_less_equal = wasmExports.varstr_levenshtein_less_equal)(e, t, r2, a2, o4, s4, l4, n3, _3), _SearchSysCacheExists = Module._SearchSysCacheExists = (e, t, r2, a2, o4) => (_SearchSysCacheExists = Module._SearchSysCacheExists = wasmExports.SearchSysCacheExists)(e, t, r2, a2, o4), _MemoryContextAllocZeroAligned = Module._MemoryContextAllocZeroAligned = (e, t) => (_MemoryContextAllocZeroAligned = Module._MemoryContextAllocZeroAligned = wasmExports.MemoryContextAllocZeroAligned)(e, t), _makeString = Module._makeString = (e) => (_makeString = Module._makeString = wasmExports.makeString)(e), _addRTEPermissionInfo = Module._addRTEPermissionInfo = (e, t) => (_addRTEPermissionInfo = Module._addRTEPermissionInfo = wasmExports.addRTEPermissionInfo)(e, t), _copyObjectImpl = Module._copyObjectImpl = (e) => (_copyObjectImpl = Module._copyObjectImpl = wasmExports.copyObjectImpl)(e), _exprType = Module._exprType = (e) => (_exprType = Module._exprType = wasmExports.exprType)(e), _lappend_oid = Module._lappend_oid = (e, t) => (_lappend_oid = Module._lappend_oid = wasmExports.lappend_oid)(e, t), _exprTypmod = Module._exprTypmod = (e) => (_exprTypmod = Module._exprTypmod = wasmExports.exprTypmod)(e), _exprLocation = Module._exprLocation = (e) => (_exprLocation = Module._exprLocation = wasmExports.exprLocation)(e), _CreateTemplateTupleDesc = Module._CreateTemplateTupleDesc = (e) => (_CreateTemplateTupleDesc = Module._CreateTemplateTupleDesc = wasmExports.CreateTemplateTupleDesc)(e), _TupleDescInitEntry = Module._TupleDescInitEntry = (e, t, r2, a2, o4, s4) => (_TupleDescInitEntry = Module._TupleDescInitEntry = wasmExports.TupleDescInitEntry)(e, t, r2, a2, o4, s4), _TupleDescInitEntryCollation = Module._TupleDescInitEntryCollation = (e, t, r2) => (_TupleDescInitEntryCollation = Module._TupleDescInitEntryCollation = wasmExports.TupleDescInitEntryCollation)(e, t, r2), _typenameTypeIdAndMod = Module._typenameTypeIdAndMod = (e, t, r2, a2) => (_typenameTypeIdAndMod = Module._typenameTypeIdAndMod = wasmExports.typenameTypeIdAndMod)(e, t, r2, a2), _format_type_be = Module._format_type_be = (e) => (_format_type_be = Module._format_type_be = wasmExports.format_type_be)(e), _list_concat = Module._list_concat = (e, t) => (_list_concat = Module._list_concat = wasmExports.list_concat)(e, t), _list_copy = Module._list_copy = (e) => (_list_copy = Module._list_copy = wasmExports.list_copy)(e), _relation_open = Module._relation_open = (e, t) => (_relation_open = Module._relation_open = wasmExports.relation_open)(e, t), _relation_close = Module._relation_close = (e, t) => (_relation_close = Module._relation_close = wasmExports.relation_close)(e, t), _makeTargetEntry = Module._makeTargetEntry = (e, t, r2, a2) => (_makeTargetEntry = Module._makeTargetEntry = wasmExports.makeTargetEntry)(e, t, r2, a2), _get_attname = Module._get_attname = (e, t, r2) => (_get_attname = Module._get_attname = wasmExports.get_attname)(e, t, r2), _SearchSysCache2 = Module._SearchSysCache2 = (e, t, r2) => (_SearchSysCache2 = Module._SearchSysCache2 = wasmExports.SearchSysCache2)(e, t, r2), _ReleaseSysCache = Module._ReleaseSysCache = (e) => (_ReleaseSysCache = Module._ReleaseSysCache = wasmExports.ReleaseSysCache)(e), _RangeVarGetRelidExtended = Module._RangeVarGetRelidExtended = (e, t, r2, a2, o4) => (_RangeVarGetRelidExtended = Module._RangeVarGetRelidExtended = wasmExports.RangeVarGetRelidExtended)(e, t, r2, a2, o4), _pg_mbstrlen_with_len = Module._pg_mbstrlen_with_len = (e, t) => (_pg_mbstrlen_with_len = Module._pg_mbstrlen_with_len = wasmExports.pg_mbstrlen_with_len)(e, t), _errposition = Module._errposition = (e) => (_errposition = Module._errposition = wasmExports.errposition)(e), _numeric_in = Module._numeric_in = (e) => (_numeric_in = Module._numeric_in = wasmExports.numeric_in)(e), _DirectFunctionCall3Coll = Module._DirectFunctionCall3Coll = (e, t, r2, a2, o4) => (_DirectFunctionCall3Coll = Module._DirectFunctionCall3Coll = wasmExports.DirectFunctionCall3Coll)(e, t, r2, a2, o4), _bit_in = Module._bit_in = (e) => (_bit_in = Module._bit_in = wasmExports.bit_in)(e), _NameListToString = Module._NameListToString = (e) => (_NameListToString = Module._NameListToString = wasmExports.NameListToString)(e), _appendStringInfoString = Module._appendStringInfoString = (e, t) => (_appendStringInfoString = Module._appendStringInfoString = wasmExports.appendStringInfoString)(e, t), _lookup_type_cache = Module._lookup_type_cache = (e, t) => (_lookup_type_cache = Module._lookup_type_cache = wasmExports.lookup_type_cache)(e, t), _CacheRegisterSyscacheCallback = Module._CacheRegisterSyscacheCallback = (e, t, r2) => (_CacheRegisterSyscacheCallback = Module._CacheRegisterSyscacheCallback = wasmExports.CacheRegisterSyscacheCallback)(e, t, r2), _SearchSysCache1 = Module._SearchSysCache1 = (e, t) => (_SearchSysCache1 = Module._SearchSysCache1 = wasmExports.SearchSysCache1)(e, t), _list_make2_impl = Module._list_make2_impl = (e, t, r2) => (_list_make2_impl = Module._list_make2_impl = wasmExports.list_make2_impl)(e, t, r2), _get_base_element_type = Module._get_base_element_type = (e) => (_get_base_element_type = Module._get_base_element_type = wasmExports.get_base_element_type)(e), _downcase_truncate_identifier = Module._downcase_truncate_identifier = (e, t, r2) => (_downcase_truncate_identifier = Module._downcase_truncate_identifier = wasmExports.downcase_truncate_identifier)(e, t, r2), _pg_database_encoding_max_length = Module._pg_database_encoding_max_length = () => (_pg_database_encoding_max_length = Module._pg_database_encoding_max_length = wasmExports.pg_database_encoding_max_length)(), _truncate_identifier = Module._truncate_identifier = (e, t, r2) => (_truncate_identifier = Module._truncate_identifier = wasmExports.truncate_identifier)(e, t, r2), _scanner_isspace = Module._scanner_isspace = (e) => (_scanner_isspace = Module._scanner_isspace = wasmExports.scanner_isspace)(e), _get_typcollation = Module._get_typcollation = (e) => (_get_typcollation = Module._get_typcollation = wasmExports.get_typcollation)(e), _list_delete_cell = Module._list_delete_cell = (e, t) => (_list_delete_cell = Module._list_delete_cell = wasmExports.list_delete_cell)(e, t), _makeTypeNameFromNameList = Module._makeTypeNameFromNameList = (e) => (_makeTypeNameFromNameList = Module._makeTypeNameFromNameList = wasmExports.makeTypeNameFromNameList)(e), _SysCacheGetAttrNotNull = Module._SysCacheGetAttrNotNull = (e, t, r2) => (_SysCacheGetAttrNotNull = Module._SysCacheGetAttrNotNull = wasmExports.SysCacheGetAttrNotNull)(e, t, r2), _text_to_cstring = Module._text_to_cstring = (e) => (_text_to_cstring = Module._text_to_cstring = wasmExports.text_to_cstring)(e), _stringToNode = Module._stringToNode = (e) => (_stringToNode = Module._stringToNode = wasmExports.stringToNode)(e), _bms_is_member = Module._bms_is_member = (e, t) => (_bms_is_member = Module._bms_is_member = wasmExports.bms_is_member)(e, t), _bms_free = Module._bms_free = (e) => (_bms_free = Module._bms_free = wasmExports.bms_free)(e), _core_yylex = Module._core_yylex = (e, t, r2) => (_core_yylex = Module._core_yylex = wasmExports.core_yylex)(e, t, r2), _getc = Module._getc = (e) => (_getc = Module._getc = wasmExports.getc)(e), _ferror = Module._ferror = (e) => (_ferror = Module._ferror = wasmExports.ferror)(e), _fread = Module._fread = (e, t, r2, a2) => (_fread = Module._fread = wasmExports.fread)(e, t, r2, a2), _clearerr = Module._clearerr = (e) => (_clearerr = Module._clearerr = wasmExports.clearerr)(e), _scanner_init = Module._scanner_init = (e, t, r2, a2) => (_scanner_init = Module._scanner_init = wasmExports.scanner_init)(e, t, r2, a2), _scanner_finish = Module._scanner_finish = (e) => (_scanner_finish = Module._scanner_finish = wasmExports.scanner_finish)(e), _get_namespace_name = Module._get_namespace_name = (e) => (_get_namespace_name = Module._get_namespace_name = wasmExports.get_namespace_name)(e), _lookup_rowtype_tupdesc = Module._lookup_rowtype_tupdesc = (e, t) => (_lookup_rowtype_tupdesc = Module._lookup_rowtype_tupdesc = wasmExports.lookup_rowtype_tupdesc)(e, t), _DecrTupleDescRefCount = Module._DecrTupleDescRefCount = (e) => (_DecrTupleDescRefCount = Module._DecrTupleDescRefCount = wasmExports.DecrTupleDescRefCount)(e), _relation_openrv = Module._relation_openrv = (e, t) => (_relation_openrv = Module._relation_openrv = wasmExports.relation_openrv)(e, t), _errdetail_relkind_not_supported = Module._errdetail_relkind_not_supported = (e) => (_errdetail_relkind_not_supported = Module._errdetail_relkind_not_supported = wasmExports.errdetail_relkind_not_supported)(e), _object_aclcheck = Module._object_aclcheck = (e, t, r2, a2) => (_object_aclcheck = Module._object_aclcheck = wasmExports.object_aclcheck)(e, t, r2, a2), _aclcheck_error = Module._aclcheck_error = (e, t, r2) => (_aclcheck_error = Module._aclcheck_error = wasmExports.aclcheck_error)(e, t, r2), _pg_class_aclcheck = Module._pg_class_aclcheck = (e, t, r2) => (_pg_class_aclcheck = Module._pg_class_aclcheck = wasmExports.pg_class_aclcheck)(e, t, r2), _get_relkind_objtype = Module._get_relkind_objtype = (e) => (_get_relkind_objtype = Module._get_relkind_objtype = wasmExports.get_relkind_objtype)(e), _list_make3_impl = Module._list_make3_impl = (e, t, r2, a2) => (_list_make3_impl = Module._list_make3_impl = wasmExports.list_make3_impl)(e, t, r2, a2), _quote_qualified_identifier = Module._quote_qualified_identifier = (e, t) => (_quote_qualified_identifier = Module._quote_qualified_identifier = wasmExports.quote_qualified_identifier)(e, t), _table_openrv = Module._table_openrv = (e, t) => (_table_openrv = Module._table_openrv = wasmExports.table_openrv)(e, t), _equal = Module._equal = (e, t) => (_equal = Module._equal = wasmExports.equal)(e, t), _RelationGetIndexList = Module._RelationGetIndexList = (e) => (_RelationGetIndexList = Module._RelationGetIndexList = wasmExports.RelationGetIndexList)(e), _pg_detoast_datum = Module._pg_detoast_datum = (e) => (_pg_detoast_datum = Module._pg_detoast_datum = wasmExports.pg_detoast_datum)(e), _SysCacheGetAttr = Module._SysCacheGetAttr = (e, t, r2, a2) => (_SysCacheGetAttr = Module._SysCacheGetAttr = wasmExports.SysCacheGetAttr)(e, t, r2, a2), _deconstruct_array_builtin = Module._deconstruct_array_builtin = (e, t, r2, a2, o4) => (_deconstruct_array_builtin = Module._deconstruct_array_builtin = wasmExports.deconstruct_array_builtin)(e, t, r2, a2, o4), _untransformRelOptions = Module._untransformRelOptions = (e) => (_untransformRelOptions = Module._untransformRelOptions = wasmExports.untransformRelOptions)(e), _transformExpr = Module._transformExpr = (e, t, r2) => (_transformExpr = Module._transformExpr = wasmExports.transformExpr)(e, t, r2), _get_rel_namespace = Module._get_rel_namespace = (e) => (_get_rel_namespace = Module._get_rel_namespace = wasmExports.get_rel_namespace)(e), _get_rel_name = Module._get_rel_name = (e) => (_get_rel_name = Module._get_rel_name = wasmExports.get_rel_name)(e), _makeRangeVar = Module._makeRangeVar = (e, t, r2) => (_makeRangeVar = Module._makeRangeVar = wasmExports.makeRangeVar)(e, t, r2), _makeDefElem = Module._makeDefElem = (e, t, r2) => (_makeDefElem = Module._makeDefElem = wasmExports.makeDefElem)(e, t, r2), _makeRangeVarFromNameList = Module._makeRangeVarFromNameList = (e) => (_makeRangeVarFromNameList = Module._makeRangeVarFromNameList = wasmExports.makeRangeVarFromNameList)(e), _coerce_to_target_type = Module._coerce_to_target_type = (e, t, r2, a2, o4, s4, l4, n3) => (_coerce_to_target_type = Module._coerce_to_target_type = wasmExports.coerce_to_target_type)(e, t, r2, a2, o4, s4, l4, n3), _LookupTypeName = Module._LookupTypeName = (e, t, r2, a2) => (_LookupTypeName = Module._LookupTypeName = wasmExports.LookupTypeName)(e, t, r2, a2), _GetSysCacheOid = Module._GetSysCacheOid = (e, t, r2, a2, o4, s4) => (_GetSysCacheOid = Module._GetSysCacheOid = wasmExports.GetSysCacheOid)(e, t, r2, a2, o4, s4), _construct_array_builtin = Module._construct_array_builtin = (e, t, r2) => (_construct_array_builtin = Module._construct_array_builtin = wasmExports.construct_array_builtin)(e, t, r2), _get_collation_oid = Module._get_collation_oid = (e, t) => (_get_collation_oid = Module._get_collation_oid = wasmExports.get_collation_oid)(e, t), _typeStringToTypeName = Module._typeStringToTypeName = (e, t) => (_typeStringToTypeName = Module._typeStringToTypeName = wasmExports.typeStringToTypeName)(e, t), _raw_parser = Module._raw_parser = (e, t) => (_raw_parser = Module._raw_parser = wasmExports.raw_parser)(e, t), _errsave_start = Module._errsave_start = (e, t) => (_errsave_start = Module._errsave_start = wasmExports.errsave_start)(e, t), _errsave_finish = Module._errsave_finish = (e, t, r2, a2) => (_errsave_finish = Module._errsave_finish = wasmExports.errsave_finish)(e, t, r2, a2), _defGetBoolean = Module._defGetBoolean = (e) => (_defGetBoolean = Module._defGetBoolean = wasmExports.defGetBoolean)(e), _list_delete_last = Module._list_delete_last = (e) => (_list_delete_last = Module._list_delete_last = wasmExports.list_delete_last)(e), _format_type_with_typemod = Module._format_type_with_typemod = (e, t) => (_format_type_with_typemod = Module._format_type_with_typemod = wasmExports.format_type_with_typemod)(e, t), _list_member = Module._list_member = (e, t) => (_list_member = Module._list_member = wasmExports.list_member)(e, t), _list_member_int = Module._list_member_int = (e, t) => (_list_member_int = Module._list_member_int = wasmExports.list_member_int)(e, t), _list_sort = Module._list_sort = (e, t) => (_list_sort = Module._list_sort = wasmExports.list_sort)(e, t), _get_element_type = Module._get_element_type = (e) => (_get_element_type = Module._get_element_type = wasmExports.get_element_type)(e), _makeBoolean = Module._makeBoolean = (e) => (_makeBoolean = Module._makeBoolean = wasmExports.makeBoolean)(e), _makeInteger = Module._makeInteger = (e) => (_makeInteger = Module._makeInteger = wasmExports.makeInteger)(e), _makeTypeName = Module._makeTypeName = (e) => (_makeTypeName = Module._makeTypeName = wasmExports.makeTypeName)(e), _list_make4_impl = Module._list_make4_impl = (e, t, r2, a2, o4) => (_list_make4_impl = Module._list_make4_impl = wasmExports.list_make4_impl)(e, t, r2, a2, o4), _isxdigit = Module._isxdigit = (e) => (_isxdigit = Module._isxdigit = wasmExports.isxdigit)(e), _strip_implicit_coercions = Module._strip_implicit_coercions = (e) => (_strip_implicit_coercions = Module._strip_implicit_coercions = wasmExports.strip_implicit_coercions)(e), _SearchSysCacheList = Module._SearchSysCacheList = (e, t, r2, a2, o4) => (_SearchSysCacheList = Module._SearchSysCacheList = wasmExports.SearchSysCacheList)(e, t, r2, a2, o4), _ReleaseCatCacheList = Module._ReleaseCatCacheList = (e) => (_ReleaseCatCacheList = Module._ReleaseCatCacheList = wasmExports.ReleaseCatCacheList)(e), _get_sortgroupref_tle = Module._get_sortgroupref_tle = (e, t) => (_get_sortgroupref_tle = Module._get_sortgroupref_tle = wasmExports.get_sortgroupref_tle)(e, t), _type_is_rowtype = Module._type_is_rowtype = (e) => (_type_is_rowtype = Module._type_is_rowtype = wasmExports.type_is_rowtype)(e), _bms_next_member = Module._bms_next_member = (e, t) => (_bms_next_member = Module._bms_next_member = wasmExports.bms_next_member)(e, t), _MemoryContextReset = Module._MemoryContextReset = (e) => (_MemoryContextReset = Module._MemoryContextReset = wasmExports.MemoryContextReset)(e), _abort = Module._abort = () => (_abort = Module._abort = wasmExports.abort)(), _heap_getnext = Module._heap_getnext = (e, t) => (_heap_getnext = Module._heap_getnext = wasmExports.heap_getnext)(e, t), _OidOutputFunctionCall = Module._OidOutputFunctionCall = (e, t) => (_OidOutputFunctionCall = Module._OidOutputFunctionCall = wasmExports.OidOutputFunctionCall)(e, t), _atoi = Module._atoi = (e) => (_atoi = Module._atoi = wasmExports.atoi)(e), _GetConfigOption = Module._GetConfigOption = (e, t, r2) => (_GetConfigOption = Module._GetConfigOption = wasmExports.GetConfigOption)(e, t, r2), _pg_strong_random = Module._pg_strong_random = (e, t) => (_pg_strong_random = Module._pg_strong_random = wasmExports.pg_strong_random)(e, t), _pg_prng_seed_check = Module._pg_prng_seed_check = (e) => (_pg_prng_seed_check = Module._pg_prng_seed_check = wasmExports.pg_prng_seed_check)(e), _pg_prng_seed = Module._pg_prng_seed = (e, t) => (_pg_prng_seed = Module._pg_prng_seed = wasmExports.pg_prng_seed)(e, t), _fputc = Module._fputc = (e, t) => (_fputc = Module._fputc = wasmExports.fputc)(e, t), _time = Module._time = (e) => (_time = Module._time = wasmExports.time)(e), _TimestampDifferenceMilliseconds = Module._TimestampDifferenceMilliseconds = (e, t) => (_TimestampDifferenceMilliseconds = Module._TimestampDifferenceMilliseconds = wasmExports.TimestampDifferenceMilliseconds)(e, t), _ProcessConfigFile = Module._ProcessConfigFile = (e) => (_ProcessConfigFile = Module._ProcessConfigFile = wasmExports.ProcessConfigFile)(e), _send = Module._send = (e, t, r2, a2) => (_send = Module._send = wasmExports.send)(e, t, r2, a2), _parse_bool = Module._parse_bool = (e, t) => (_parse_bool = Module._parse_bool = wasmExports.parse_bool)(e, t), _enlargeStringInfo = Module._enlargeStringInfo = (e, t) => (_enlargeStringInfo = Module._enlargeStringInfo = wasmExports.enlargeStringInfo)(e, t), _BackgroundWorkerInitializeConnectionByOid = Module._BackgroundWorkerInitializeConnectionByOid = (e, t, r2) => (_BackgroundWorkerInitializeConnectionByOid = Module._BackgroundWorkerInitializeConnectionByOid = wasmExports.BackgroundWorkerInitializeConnectionByOid)(e, t, r2), _BackgroundWorkerUnblockSignals = Module._BackgroundWorkerUnblockSignals = () => (_BackgroundWorkerUnblockSignals = Module._BackgroundWorkerUnblockSignals = wasmExports.BackgroundWorkerUnblockSignals)(), _pg_getnameinfo_all = Module._pg_getnameinfo_all = (e, t, r2, a2, o4, s4, l4) => (_pg_getnameinfo_all = Module._pg_getnameinfo_all = wasmExports.pg_getnameinfo_all)(e, t, r2, a2, o4, s4, l4), _gai_strerror = Module._gai_strerror = (e) => (_gai_strerror = Module._gai_strerror = wasmExports.gai_strerror)(e), _SignalHandlerForConfigReload = Module._SignalHandlerForConfigReload = (e) => (_SignalHandlerForConfigReload = Module._SignalHandlerForConfigReload = wasmExports.SignalHandlerForConfigReload)(e), _fwrite = Module._fwrite = (e, t, r2, a2) => (_fwrite = Module._fwrite = wasmExports.fwrite)(e, t, r2, a2), _SignalHandlerForShutdownRequest = Module._SignalHandlerForShutdownRequest = (e) => (_SignalHandlerForShutdownRequest = Module._SignalHandlerForShutdownRequest = wasmExports.SignalHandlerForShutdownRequest)(e), _EmitErrorReport = Module._EmitErrorReport = () => (_EmitErrorReport = Module._EmitErrorReport = wasmExports.EmitErrorReport)(), _FlushErrorState = Module._FlushErrorState = () => (_FlushErrorState = Module._FlushErrorState = wasmExports.FlushErrorState)(), _die = Module._die = (e) => (_die = Module._die = wasmExports.die)(e), _MultiXactIdPrecedes = Module._MultiXactIdPrecedes = (e, t) => (_MultiXactIdPrecedes = Module._MultiXactIdPrecedes = wasmExports.MultiXactIdPrecedes)(e, t), _CreateTupleDescCopy = Module._CreateTupleDescCopy = (e) => (_CreateTupleDescCopy = Module._CreateTupleDescCopy = wasmExports.CreateTupleDescCopy)(e), _pgstat_report_activity = Module._pgstat_report_activity = (e, t) => (_pgstat_report_activity = Module._pgstat_report_activity = wasmExports.pgstat_report_activity)(e, t), _DirectFunctionCall2Coll = Module._DirectFunctionCall2Coll = (e, t, r2, a2) => (_DirectFunctionCall2Coll = Module._DirectFunctionCall2Coll = wasmExports.DirectFunctionCall2Coll)(e, t, r2, a2), _RegisterBackgroundWorker = Module._RegisterBackgroundWorker = (e) => (_RegisterBackgroundWorker = Module._RegisterBackgroundWorker = wasmExports.RegisterBackgroundWorker)(e), _RegisterDynamicBackgroundWorker = Module._RegisterDynamicBackgroundWorker = (e, t) => (_RegisterDynamicBackgroundWorker = Module._RegisterDynamicBackgroundWorker = wasmExports.RegisterDynamicBackgroundWorker)(e, t), _WaitForBackgroundWorkerStartup = Module._WaitForBackgroundWorkerStartup = (e, t) => (_WaitForBackgroundWorkerStartup = Module._WaitForBackgroundWorkerStartup = wasmExports.WaitForBackgroundWorkerStartup)(e, t), _WaitForBackgroundWorkerShutdown = Module._WaitForBackgroundWorkerShutdown = (e) => (_WaitForBackgroundWorkerShutdown = Module._WaitForBackgroundWorkerShutdown = wasmExports.WaitForBackgroundWorkerShutdown)(e), _GetXLogReplayRecPtr = Module._GetXLogReplayRecPtr = (e) => (_GetXLogReplayRecPtr = Module._GetXLogReplayRecPtr = wasmExports.GetXLogReplayRecPtr)(e), _gettimeofday = Module._gettimeofday = (e, t) => (_gettimeofday = Module._gettimeofday = wasmExports.gettimeofday)(e, t), _sscanf = Module._sscanf = (e, t, r2) => (_sscanf = Module._sscanf = wasmExports.sscanf)(e, t, r2), _get_call_result_type = Module._get_call_result_type = (e, t, r2) => (_get_call_result_type = Module._get_call_result_type = wasmExports.get_call_result_type)(e, t, r2), _HeapTupleHeaderGetDatum = Module._HeapTupleHeaderGetDatum = (e) => (_HeapTupleHeaderGetDatum = Module._HeapTupleHeaderGetDatum = wasmExports.HeapTupleHeaderGetDatum)(e), _wal_segment_close = Module._wal_segment_close = (e) => (_wal_segment_close = Module._wal_segment_close = wasmExports.wal_segment_close)(e), _wal_segment_open = Module._wal_segment_open = (e, t, r2) => (_wal_segment_open = Module._wal_segment_open = wasmExports.wal_segment_open)(e, t, r2), _GetFlushRecPtr = Module._GetFlushRecPtr = (e) => (_GetFlushRecPtr = Module._GetFlushRecPtr = wasmExports.GetFlushRecPtr)(e), _XLogReadRecord = Module._XLogReadRecord = (e, t) => (_XLogReadRecord = Module._XLogReadRecord = wasmExports.XLogReadRecord)(e, t), _RmgrNotFound = Module._RmgrNotFound = (e) => (_RmgrNotFound = Module._RmgrNotFound = wasmExports.RmgrNotFound)(e), _CacheRegisterRelcacheCallback = Module._CacheRegisterRelcacheCallback = (e, t) => (_CacheRegisterRelcacheCallback = Module._CacheRegisterRelcacheCallback = wasmExports.CacheRegisterRelcacheCallback)(e, t), _free_attrmap = Module._free_attrmap = (e) => (_free_attrmap = Module._free_attrmap = wasmExports.free_attrmap)(e), _BuildIndexInfo = Module._BuildIndexInfo = (e) => (_BuildIndexInfo = Module._BuildIndexInfo = wasmExports.BuildIndexInfo)(e), _hash_seq_term = Module._hash_seq_term = (e) => (_hash_seq_term = Module._hash_seq_term = wasmExports.hash_seq_term)(e), _PushActiveSnapshot = Module._PushActiveSnapshot = (e) => (_PushActiveSnapshot = Module._PushActiveSnapshot = wasmExports.PushActiveSnapshot)(e), _PopActiveSnapshot = Module._PopActiveSnapshot = () => (_PopActiveSnapshot = Module._PopActiveSnapshot = wasmExports.PopActiveSnapshot)(), _MakePerTupleExprContext = Module._MakePerTupleExprContext = (e) => (_MakePerTupleExprContext = Module._MakePerTupleExprContext = wasmExports.MakePerTupleExprContext)(e), _ExecInitExpr = Module._ExecInitExpr = (e, t) => (_ExecInitExpr = Module._ExecInitExpr = wasmExports.ExecInitExpr)(e, t), _FreeExecutorState = Module._FreeExecutorState = (e) => (_FreeExecutorState = Module._FreeExecutorState = wasmExports.FreeExecutorState)(e), _list_member_oid = Module._list_member_oid = (e, t) => (_list_member_oid = Module._list_member_oid = wasmExports.list_member_oid)(e, t), _MemoryContextStrdup = Module._MemoryContextStrdup = (e, t) => (_MemoryContextStrdup = Module._MemoryContextStrdup = wasmExports.MemoryContextStrdup)(e, t), _pq_getmsgint = Module._pq_getmsgint = (e, t) => (_pq_getmsgint = Module._pq_getmsgint = wasmExports.pq_getmsgint)(e, t), _CreateExecutorState = Module._CreateExecutorState = () => (_CreateExecutorState = Module._CreateExecutorState = wasmExports.CreateExecutorState)(), _ExecInitRangeTable = Module._ExecInitRangeTable = (e, t, r2) => (_ExecInitRangeTable = Module._ExecInitRangeTable = wasmExports.ExecInitRangeTable)(e, t, r2), _getTypeInputInfo = Module._getTypeInputInfo = (e, t, r2) => (_getTypeInputInfo = Module._getTypeInputInfo = wasmExports.getTypeInputInfo)(e, t, r2), _ExecStoreVirtualTuple = Module._ExecStoreVirtualTuple = (e) => (_ExecStoreVirtualTuple = Module._ExecStoreVirtualTuple = wasmExports.ExecStoreVirtualTuple)(e), _execute_attr_map_slot = Module._execute_attr_map_slot = (e, t, r2) => (_execute_attr_map_slot = Module._execute_attr_map_slot = wasmExports.execute_attr_map_slot)(e, t, r2), _slot_getsomeattrs_int = Module._slot_getsomeattrs_int = (e, t) => (_slot_getsomeattrs_int = Module._slot_getsomeattrs_int = wasmExports.slot_getsomeattrs_int)(e, t), _GetUserNameFromId = Module._GetUserNameFromId = (e, t) => (_GetUserNameFromId = Module._GetUserNameFromId = wasmExports.GetUserNameFromId)(e, t), _makeStringInfo = Module._makeStringInfo = () => (_makeStringInfo = Module._makeStringInfo = wasmExports.makeStringInfo)(), _list_member_xid = Module._list_member_xid = (e, t) => (_list_member_xid = Module._list_member_xid = wasmExports.list_member_xid)(e, t), _lappend_xid = Module._lappend_xid = (e, t) => (_lappend_xid = Module._lappend_xid = wasmExports.lappend_xid)(e, t), _tuplestore_end = Module._tuplestore_end = (e) => (_tuplestore_end = Module._tuplestore_end = wasmExports.tuplestore_end)(e), _quote_literal_cstr = Module._quote_literal_cstr = (e) => (_quote_literal_cstr = Module._quote_literal_cstr = wasmExports.quote_literal_cstr)(e), _MakeSingleTupleTableSlot = Module._MakeSingleTupleTableSlot = (e, t) => (_MakeSingleTupleTableSlot = Module._MakeSingleTupleTableSlot = wasmExports.MakeSingleTupleTableSlot)(e, t), _ExecDropSingleTupleTableSlot = Module._ExecDropSingleTupleTableSlot = (e) => (_ExecDropSingleTupleTableSlot = Module._ExecDropSingleTupleTableSlot = wasmExports.ExecDropSingleTupleTableSlot)(e), _tuplestore_tuple_count = Module._tuplestore_tuple_count = (e) => (_tuplestore_tuple_count = Module._tuplestore_tuple_count = wasmExports.tuplestore_tuple_count)(e), _quote_identifier = Module._quote_identifier = (e) => (_quote_identifier = Module._quote_identifier = wasmExports.quote_identifier)(e), _BeginCopyFrom = Module._BeginCopyFrom = (e, t, r2, a2, o4, s4, l4, n3) => (_BeginCopyFrom = Module._BeginCopyFrom = wasmExports.BeginCopyFrom)(e, t, r2, a2, o4, s4, l4, n3), _array_contains_nulls = Module._array_contains_nulls = (e) => (_array_contains_nulls = Module._array_contains_nulls = wasmExports.array_contains_nulls)(e), _format_procedure = Module._format_procedure = (e) => (_format_procedure = Module._format_procedure = wasmExports.format_procedure)(e), _pg_detoast_datum_packed = Module._pg_detoast_datum_packed = (e) => (_pg_detoast_datum_packed = Module._pg_detoast_datum_packed = wasmExports.pg_detoast_datum_packed)(e), _cstring_to_text_with_len = Module._cstring_to_text_with_len = (e, t) => (_cstring_to_text_with_len = Module._cstring_to_text_with_len = wasmExports.cstring_to_text_with_len)(e, t), _GenerationContextCreate = Module._GenerationContextCreate = (e, t, r2, a2, o4) => (_GenerationContextCreate = Module._GenerationContextCreate = wasmExports.GenerationContextCreate)(e, t, r2, a2, o4), _BeginInternalSubTransaction = Module._BeginInternalSubTransaction = (e) => (_BeginInternalSubTransaction = Module._BeginInternalSubTransaction = wasmExports.BeginInternalSubTransaction)(e), _RollbackAndReleaseCurrentSubTransaction = Module._RollbackAndReleaseCurrentSubTransaction = () => (_RollbackAndReleaseCurrentSubTransaction = Module._RollbackAndReleaseCurrentSubTransaction = wasmExports.RollbackAndReleaseCurrentSubTransaction)(), _CopyErrorData = Module._CopyErrorData = () => (_CopyErrorData = Module._CopyErrorData = wasmExports.CopyErrorData)(), _FreeErrorData = Module._FreeErrorData = (e) => (_FreeErrorData = Module._FreeErrorData = wasmExports.FreeErrorData)(e), _RelidByRelfilenumber = Module._RelidByRelfilenumber = (e, t) => (_RelidByRelfilenumber = Module._RelidByRelfilenumber = wasmExports.RelidByRelfilenumber)(e, t), _RelationIdGetRelation = Module._RelationIdGetRelation = (e) => (_RelationIdGetRelation = Module._RelationIdGetRelation = wasmExports.RelationIdGetRelation)(e), _heap_deform_tuple = Module._heap_deform_tuple = (e, t, r2, a2) => (_heap_deform_tuple = Module._heap_deform_tuple = wasmExports.heap_deform_tuple)(e, t, r2, a2), _RelationClose = Module._RelationClose = (e) => (_RelationClose = Module._RelationClose = wasmExports.RelationClose)(e), _nocachegetattr = Module._nocachegetattr = (e, t, r2) => (_nocachegetattr = Module._nocachegetattr = wasmExports.nocachegetattr)(e, t, r2), _XLogReaderAllocate = Module._XLogReaderAllocate = (e, t, r2, a2) => (_XLogReaderAllocate = Module._XLogReaderAllocate = wasmExports.XLogReaderAllocate)(e, t, r2, a2), _XLogReaderFree = Module._XLogReaderFree = (e) => (_XLogReaderFree = Module._XLogReaderFree = wasmExports.XLogReaderFree)(e), _OutputPluginPrepareWrite = Module._OutputPluginPrepareWrite = (e, t) => (_OutputPluginPrepareWrite = Module._OutputPluginPrepareWrite = wasmExports.OutputPluginPrepareWrite)(e, t), _OutputPluginWrite = Module._OutputPluginWrite = (e, t) => (_OutputPluginWrite = Module._OutputPluginWrite = wasmExports.OutputPluginWrite)(e, t), _OutputPluginUpdateProgress = Module._OutputPluginUpdateProgress = (e, t) => (_OutputPluginUpdateProgress = Module._OutputPluginUpdateProgress = wasmExports.OutputPluginUpdateProgress)(e, t), _replorigin_by_oid = Module._replorigin_by_oid = (e, t, r2) => (_replorigin_by_oid = Module._replorigin_by_oid = wasmExports.replorigin_by_oid)(e, t, r2), _logicalrep_write_begin = Module._logicalrep_write_begin = (e, t) => (_logicalrep_write_begin = Module._logicalrep_write_begin = wasmExports.logicalrep_write_begin)(e, t), _logicalrep_write_commit = Module._logicalrep_write_commit = (e, t, r2) => (_logicalrep_write_commit = Module._logicalrep_write_commit = wasmExports.logicalrep_write_commit)(e, t, r2), _logicalrep_write_begin_prepare = Module._logicalrep_write_begin_prepare = (e, t) => (_logicalrep_write_begin_prepare = Module._logicalrep_write_begin_prepare = wasmExports.logicalrep_write_begin_prepare)(e, t), _logicalrep_write_prepare = Module._logicalrep_write_prepare = (e, t, r2) => (_logicalrep_write_prepare = Module._logicalrep_write_prepare = wasmExports.logicalrep_write_prepare)(e, t, r2), _logicalrep_write_commit_prepared = Module._logicalrep_write_commit_prepared = (e, t, r2) => (_logicalrep_write_commit_prepared = Module._logicalrep_write_commit_prepared = wasmExports.logicalrep_write_commit_prepared)(e, t, r2), _logicalrep_write_rollback_prepared = Module._logicalrep_write_rollback_prepared = (e, t, r2, a2) => (_logicalrep_write_rollback_prepared = Module._logicalrep_write_rollback_prepared = wasmExports.logicalrep_write_rollback_prepared)(e, t, r2, a2), _logicalrep_write_stream_prepare = Module._logicalrep_write_stream_prepare = (e, t, r2) => (_logicalrep_write_stream_prepare = Module._logicalrep_write_stream_prepare = wasmExports.logicalrep_write_stream_prepare)(e, t, r2), _logicalrep_write_origin = Module._logicalrep_write_origin = (e, t, r2) => (_logicalrep_write_origin = Module._logicalrep_write_origin = wasmExports.logicalrep_write_origin)(e, t, r2), _logicalrep_write_insert = Module._logicalrep_write_insert = (e, t, r2, a2, o4, s4) => (_logicalrep_write_insert = Module._logicalrep_write_insert = wasmExports.logicalrep_write_insert)(e, t, r2, a2, o4, s4), _logicalrep_write_update = Module._logicalrep_write_update = (e, t, r2, a2, o4, s4, l4) => (_logicalrep_write_update = Module._logicalrep_write_update = wasmExports.logicalrep_write_update)(e, t, r2, a2, o4, s4, l4), _logicalrep_write_delete = Module._logicalrep_write_delete = (e, t, r2, a2, o4, s4) => (_logicalrep_write_delete = Module._logicalrep_write_delete = wasmExports.logicalrep_write_delete)(e, t, r2, a2, o4, s4), _logicalrep_write_truncate = Module._logicalrep_write_truncate = (e, t, r2, a2, o4, s4) => (_logicalrep_write_truncate = Module._logicalrep_write_truncate = wasmExports.logicalrep_write_truncate)(e, t, r2, a2, o4, s4), _logicalrep_write_message = Module._logicalrep_write_message = (e, t, r2, a2, o4, s4, l4) => (_logicalrep_write_message = Module._logicalrep_write_message = wasmExports.logicalrep_write_message)(e, t, r2, a2, o4, s4, l4), _logicalrep_write_rel = Module._logicalrep_write_rel = (e, t, r2, a2) => (_logicalrep_write_rel = Module._logicalrep_write_rel = wasmExports.logicalrep_write_rel)(e, t, r2, a2), _logicalrep_write_typ = Module._logicalrep_write_typ = (e, t, r2) => (_logicalrep_write_typ = Module._logicalrep_write_typ = wasmExports.logicalrep_write_typ)(e, t, r2), _logicalrep_write_stream_start = Module._logicalrep_write_stream_start = (e, t, r2) => (_logicalrep_write_stream_start = Module._logicalrep_write_stream_start = wasmExports.logicalrep_write_stream_start)(e, t, r2), _logicalrep_write_stream_stop = Module._logicalrep_write_stream_stop = (e) => (_logicalrep_write_stream_stop = Module._logicalrep_write_stream_stop = wasmExports.logicalrep_write_stream_stop)(e), _logicalrep_write_stream_commit = Module._logicalrep_write_stream_commit = (e, t, r2) => (_logicalrep_write_stream_commit = Module._logicalrep_write_stream_commit = wasmExports.logicalrep_write_stream_commit)(e, t, r2), _logicalrep_write_stream_abort = Module._logicalrep_write_stream_abort = (e, t, r2, a2, o4, s4) => (_logicalrep_write_stream_abort = Module._logicalrep_write_stream_abort = wasmExports.logicalrep_write_stream_abort)(e, t, r2, a2, o4, s4), _ProcessWalRcvInterrupts = Module._ProcessWalRcvInterrupts = () => (_ProcessWalRcvInterrupts = Module._ProcessWalRcvInterrupts = wasmExports.ProcessWalRcvInterrupts)(), _timestamptz_to_str = Module._timestamptz_to_str = (e) => (_timestamptz_to_str = Module._timestamptz_to_str = wasmExports.timestamptz_to_str)(e), _GetDatabaseEncodingName = Module._GetDatabaseEncodingName = () => (_GetDatabaseEncodingName = Module._GetDatabaseEncodingName = wasmExports.GetDatabaseEncodingName)(), _PQconnectStartParams = Module._PQconnectStartParams = (e, t, r2) => (_PQconnectStartParams = Module._PQconnectStartParams = wasmExports.PQconnectStartParams)(e, t, r2), _PQstatus = Module._PQstatus = (e) => (_PQstatus = Module._PQstatus = wasmExports.PQstatus)(e), _PQsocket = Module._PQsocket = (e) => (_PQsocket = Module._PQsocket = wasmExports.PQsocket)(e), _PQconnectPoll = Module._PQconnectPoll = (e) => (_PQconnectPoll = Module._PQconnectPoll = wasmExports.PQconnectPoll)(e), _PQconnectionUsedPassword = Module._PQconnectionUsedPassword = (e) => (_PQconnectionUsedPassword = Module._PQconnectionUsedPassword = wasmExports.PQconnectionUsedPassword)(e), _PQfinish = Module._PQfinish = (e) => (_PQfinish = Module._PQfinish = wasmExports.PQfinish)(e), _PQresultStatus = Module._PQresultStatus = (e) => (_PQresultStatus = Module._PQresultStatus = wasmExports.PQresultStatus)(e), _PQclear = Module._PQclear = (e) => (_PQclear = Module._PQclear = wasmExports.PQclear)(e), _PQerrorMessage = Module._PQerrorMessage = (e) => (_PQerrorMessage = Module._PQerrorMessage = wasmExports.PQerrorMessage)(e), _pchomp = Module._pchomp = (e) => (_pchomp = Module._pchomp = wasmExports.pchomp)(e), _PQnfields = Module._PQnfields = (e) => (_PQnfields = Module._PQnfields = wasmExports.PQnfields)(e), _PQntuples = Module._PQntuples = (e) => (_PQntuples = Module._PQntuples = wasmExports.PQntuples)(e), _PQgetvalue = Module._PQgetvalue = (e, t, r2) => (_PQgetvalue = Module._PQgetvalue = wasmExports.PQgetvalue)(e, t, r2), _pg_strtoint32 = Module._pg_strtoint32 = (e) => (_pg_strtoint32 = Module._pg_strtoint32 = wasmExports.pg_strtoint32)(e), _PQconsumeInput = Module._PQconsumeInput = (e) => (_PQconsumeInput = Module._PQconsumeInput = wasmExports.PQconsumeInput)(e), _pg_lsn_in = Module._pg_lsn_in = (e) => (_pg_lsn_in = Module._pg_lsn_in = wasmExports.pg_lsn_in)(e), _DirectFunctionCall1Coll = Module._DirectFunctionCall1Coll = (e, t, r2) => (_DirectFunctionCall1Coll = Module._DirectFunctionCall1Coll = wasmExports.DirectFunctionCall1Coll)(e, t, r2), _PQgetisnull = Module._PQgetisnull = (e, t, r2) => (_PQgetisnull = Module._PQgetisnull = wasmExports.PQgetisnull)(e, t, r2), _tuplestore_begin_heap = Module._tuplestore_begin_heap = (e, t, r2) => (_tuplestore_begin_heap = Module._tuplestore_begin_heap = wasmExports.tuplestore_begin_heap)(e, t, r2), _TupleDescGetAttInMetadata = Module._TupleDescGetAttInMetadata = (e) => (_TupleDescGetAttInMetadata = Module._TupleDescGetAttInMetadata = wasmExports.TupleDescGetAttInMetadata)(e), _BuildTupleFromCStrings = Module._BuildTupleFromCStrings = (e, t) => (_BuildTupleFromCStrings = Module._BuildTupleFromCStrings = wasmExports.BuildTupleFromCStrings)(e, t), _tuplestore_puttuple = Module._tuplestore_puttuple = (e, t) => (_tuplestore_puttuple = Module._tuplestore_puttuple = wasmExports.tuplestore_puttuple)(e, t), _PQresultErrorField = Module._PQresultErrorField = (e, t) => (_PQresultErrorField = Module._PQresultErrorField = wasmExports.PQresultErrorField)(e, t), _PQsendQuery = Module._PQsendQuery = (e, t) => (_PQsendQuery = Module._PQsendQuery = wasmExports.PQsendQuery)(e, t), _PQisBusy = Module._PQisBusy = (e) => (_PQisBusy = Module._PQisBusy = wasmExports.PQisBusy)(e), _PQgetResult = Module._PQgetResult = (e) => (_PQgetResult = Module._PQgetResult = wasmExports.PQgetResult)(e), _ResourceOwnerDelete = Module._ResourceOwnerDelete = (e) => (_ResourceOwnerDelete = Module._ResourceOwnerDelete = wasmExports.ResourceOwnerDelete)(e), _CreateDestReceiver = Module._CreateDestReceiver = (e) => (_CreateDestReceiver = Module._CreateDestReceiver = wasmExports.CreateDestReceiver)(e), _defGetString = Module._defGetString = (e) => (_defGetString = Module._defGetString = wasmExports.defGetString)(e), _pg_md5_encrypt = Module._pg_md5_encrypt = (e, t, r2, a2, o4) => (_pg_md5_encrypt = Module._pg_md5_encrypt = wasmExports.pg_md5_encrypt)(e, t, r2, a2, o4), _plain_crypt_verify = Module._plain_crypt_verify = (e, t, r2, a2) => (_plain_crypt_verify = Module._plain_crypt_verify = wasmExports.plain_crypt_verify)(e, t, r2, a2), _pg_b64_enc_len = Module._pg_b64_enc_len = (e) => (_pg_b64_enc_len = Module._pg_b64_enc_len = wasmExports.pg_b64_enc_len)(e), _pg_b64_encode = Module._pg_b64_encode = (e, t, r2, a2) => (_pg_b64_encode = Module._pg_b64_encode = wasmExports.pg_b64_encode)(e, t, r2, a2), _pg_b64_dec_len = Module._pg_b64_dec_len = (e) => (_pg_b64_dec_len = Module._pg_b64_dec_len = wasmExports.pg_b64_dec_len)(e), _pg_b64_decode = Module._pg_b64_decode = (e, t, r2, a2) => (_pg_b64_decode = Module._pg_b64_decode = wasmExports.pg_b64_decode)(e, t, r2, a2), _pg_hmac_create = Module._pg_hmac_create = (e) => (_pg_hmac_create = Module._pg_hmac_create = wasmExports.pg_hmac_create)(e), _pg_hmac_init = Module._pg_hmac_init = (e, t, r2) => (_pg_hmac_init = Module._pg_hmac_init = wasmExports.pg_hmac_init)(e, t, r2), _pg_hmac_update = Module._pg_hmac_update = (e, t, r2) => (_pg_hmac_update = Module._pg_hmac_update = wasmExports.pg_hmac_update)(e, t, r2), _pg_hmac_final = Module._pg_hmac_final = (e, t, r2) => (_pg_hmac_final = Module._pg_hmac_final = wasmExports.pg_hmac_final)(e, t, r2), _pg_hmac_error = Module._pg_hmac_error = (e) => (_pg_hmac_error = Module._pg_hmac_error = wasmExports.pg_hmac_error)(e), _pg_hmac_free = Module._pg_hmac_free = (e) => (_pg_hmac_free = Module._pg_hmac_free = wasmExports.pg_hmac_free)(e), _scram_H = Module._scram_H = (e, t, r2, a2, o4) => (_scram_H = Module._scram_H = wasmExports.scram_H)(e, t, r2, a2, o4), _pg_saslprep = Module._pg_saslprep = (e, t) => (_pg_saslprep = Module._pg_saslprep = wasmExports.pg_saslprep)(e, t), _scram_build_secret = Module._scram_build_secret = (e, t, r2, a2, o4, s4, l4) => (_scram_build_secret = Module._scram_build_secret = wasmExports.scram_build_secret)(e, t, r2, a2, o4, s4, l4), _scram_SaltedPassword = Module._scram_SaltedPassword = (e, t, r2, a2, o4, s4, l4, n3) => (_scram_SaltedPassword = Module._scram_SaltedPassword = wasmExports.scram_SaltedPassword)(e, t, r2, a2, o4, s4, l4, n3), _scram_ServerKey = Module._scram_ServerKey = (e, t, r2, a2, o4) => (_scram_ServerKey = Module._scram_ServerKey = wasmExports.scram_ServerKey)(e, t, r2, a2, o4), _strtol = Module._strtol = (e, t, r2) => (_strtol = Module._strtol = wasmExports.strtol)(e, t, r2), _replace_percent_placeholders = Module._replace_percent_placeholders = (e, t, r2, a2) => (_replace_percent_placeholders = Module._replace_percent_placeholders = wasmExports.replace_percent_placeholders)(e, t, r2, a2), _fgets = Module._fgets = (e, t, r2) => (_fgets = Module._fgets = wasmExports.fgets)(e, t, r2), _explicit_bzero = Module._explicit_bzero = (e, t) => (_explicit_bzero = Module._explicit_bzero = wasmExports.explicit_bzero)(e, t), _wait_result_to_str = Module._wait_result_to_str = (e) => (_wait_result_to_str = Module._wait_result_to_str = wasmExports.wait_result_to_str)(e), _pg_strip_crlf = Module._pg_strip_crlf = (e) => (_pg_strip_crlf = Module._pg_strip_crlf = wasmExports.pg_strip_crlf)(e), _geteuid = Module._geteuid = () => (_geteuid = Module._geteuid = wasmExports.geteuid)(), _getpeereid = Module._getpeereid = (e, t, r2) => (_getpeereid = Module._getpeereid = wasmExports.getpeereid)(e, t, r2), _pg_getaddrinfo_all = Module._pg_getaddrinfo_all = (e, t, r2, a2) => (_pg_getaddrinfo_all = Module._pg_getaddrinfo_all = wasmExports.pg_getaddrinfo_all)(e, t, r2, a2), _socket = Module._socket = (e, t, r2) => (_socket = Module._socket = wasmExports.socket)(e, t, r2), _connect = Module._connect = (e, t, r2) => (_connect = Module._connect = wasmExports.connect)(e, t, r2), _recv = Module._recv = (e, t, r2, a2) => (_recv = Module._recv = wasmExports.recv)(e, t, r2, a2), _pg_freeaddrinfo_all = Module._pg_freeaddrinfo_all = (e, t) => (_pg_freeaddrinfo_all = Module._pg_freeaddrinfo_all = wasmExports.pg_freeaddrinfo_all)(e, t), _pq_sendtext = Module._pq_sendtext = (e, t, r2) => (_pq_sendtext = Module._pq_sendtext = wasmExports.pq_sendtext)(e, t, r2), _pq_sendfloat4 = Module._pq_sendfloat4 = (e, t) => (_pq_sendfloat4 = Module._pq_sendfloat4 = wasmExports.pq_sendfloat4)(e, t), _pq_sendfloat8 = Module._pq_sendfloat8 = (e, t) => (_pq_sendfloat8 = Module._pq_sendfloat8 = wasmExports.pq_sendfloat8)(e, t), _pq_begintypsend = Module._pq_begintypsend = (e) => (_pq_begintypsend = Module._pq_begintypsend = wasmExports.pq_begintypsend)(e), _pq_endtypsend = Module._pq_endtypsend = (e) => (_pq_endtypsend = Module._pq_endtypsend = wasmExports.pq_endtypsend)(e), _pq_getmsgfloat4 = Module._pq_getmsgfloat4 = (e) => (_pq_getmsgfloat4 = Module._pq_getmsgfloat4 = wasmExports.pq_getmsgfloat4)(e), _pq_getmsgfloat8 = Module._pq_getmsgfloat8 = (e) => (_pq_getmsgfloat8 = Module._pq_getmsgfloat8 = wasmExports.pq_getmsgfloat8)(e), _pq_getmsgtext = Module._pq_getmsgtext = (e, t, r2) => (_pq_getmsgtext = Module._pq_getmsgtext = wasmExports.pq_getmsgtext)(e, t, r2), _feof = Module._feof = (e) => (_feof = Module._feof = wasmExports.feof)(e), _pg_mb2wchar_with_len = Module._pg_mb2wchar_with_len = (e, t, r2) => (_pg_mb2wchar_with_len = Module._pg_mb2wchar_with_len = wasmExports.pg_mb2wchar_with_len)(e, t, r2), _pg_regcomp = Module._pg_regcomp = (e, t, r2, a2, o4) => (_pg_regcomp = Module._pg_regcomp = wasmExports.pg_regcomp)(e, t, r2, a2, o4), _pg_regerror = Module._pg_regerror = (e, t, r2, a2) => (_pg_regerror = Module._pg_regerror = wasmExports.pg_regerror)(e, t, r2, a2), _get_role_oid = Module._get_role_oid = (e, t) => (_get_role_oid = Module._get_role_oid = wasmExports.get_role_oid)(e, t), _strcat = Module._strcat = (e, t) => (_strcat = Module._strcat = wasmExports.strcat)(e, t), _sigemptyset = Module._sigemptyset = (e) => (_sigemptyset = Module._sigemptyset = wasmExports.sigemptyset)(e), _be_lo_unlink = Module._be_lo_unlink = (e) => (_be_lo_unlink = Module._be_lo_unlink = wasmExports.be_lo_unlink)(e), _object_ownercheck = Module._object_ownercheck = (e, t, r2) => (_object_ownercheck = Module._object_ownercheck = wasmExports.object_ownercheck)(e, t, r2), _text_to_cstring_buffer = Module._text_to_cstring_buffer = (e, t, r2) => (_text_to_cstring_buffer = Module._text_to_cstring_buffer = wasmExports.text_to_cstring_buffer)(e, t, r2), _setsockopt = Module._setsockopt = (e, t, r2, a2, o4) => (_setsockopt = Module._setsockopt = wasmExports.setsockopt)(e, t, r2, a2, o4), _getsockname = Module._getsockname = (e, t, r2) => (_getsockname = Module._getsockname = wasmExports.getsockname)(e, t, r2), _pq_recvbuf_fill = Module._pq_recvbuf_fill = (e, t) => (_pq_recvbuf_fill = Module._pq_recvbuf_fill = wasmExports.pq_recvbuf_fill)(e, t), _getsockopt = Module._getsockopt = (e, t, r2, a2, o4) => (_getsockopt = Module._getsockopt = wasmExports.getsockopt)(e, t, r2, a2, o4), _getmissingattr = Module._getmissingattr = (e, t, r2) => (_getmissingattr = Module._getmissingattr = wasmExports.getmissingattr)(e, t, r2), _get_rel_relkind = Module._get_rel_relkind = (e) => (_get_rel_relkind = Module._get_rel_relkind = wasmExports.get_rel_relkind)(e), _MemoryContextSetIdentifier = Module._MemoryContextSetIdentifier = (e, t) => (_MemoryContextSetIdentifier = Module._MemoryContextSetIdentifier = wasmExports.MemoryContextSetIdentifier)(e, t), _MemoryContextSetParent = Module._MemoryContextSetParent = (e, t) => (_MemoryContextSetParent = Module._MemoryContextSetParent = wasmExports.MemoryContextSetParent)(e, t), _find_base_rel = Module._find_base_rel = (e, t) => (_find_base_rel = Module._find_base_rel = wasmExports.find_base_rel)(e, t), _bms_equal = Module._bms_equal = (e, t) => (_bms_equal = Module._bms_equal = wasmExports.bms_equal)(e, t), _bms_num_members = Module._bms_num_members = (e) => (_bms_num_members = Module._bms_num_members = wasmExports.bms_num_members)(e), _fmgr_info_copy = Module._fmgr_info_copy = (e, t, r2) => (_fmgr_info_copy = Module._fmgr_info_copy = wasmExports.fmgr_info_copy)(e, t, r2), _fmgr_info_cxt = Module._fmgr_info_cxt = (e, t, r2) => (_fmgr_info_cxt = Module._fmgr_info_cxt = wasmExports.fmgr_info_cxt)(e, t, r2), _get_typlenbyvalalign = Module._get_typlenbyvalalign = (e, t, r2, a2) => (_get_typlenbyvalalign = Module._get_typlenbyvalalign = wasmExports.get_typlenbyvalalign)(e, t, r2, a2), _deconstruct_array = Module._deconstruct_array = (e, t, r2, a2, o4, s4, l4, n3) => (_deconstruct_array = Module._deconstruct_array = wasmExports.deconstruct_array)(e, t, r2, a2, o4, s4, l4, n3), _datumCopy = Module._datumCopy = (e, t, r2) => (_datumCopy = Module._datumCopy = wasmExports.datumCopy)(e, t, r2), _qsort_arg = Module._qsort_arg = (e, t, r2, a2, o4) => (_qsort_arg = Module._qsort_arg = wasmExports.qsort_arg)(e, t, r2, a2, o4), _FunctionCall2Coll = Module._FunctionCall2Coll = (e, t, r2, a2) => (_FunctionCall2Coll = Module._FunctionCall2Coll = wasmExports.FunctionCall2Coll)(e, t, r2, a2), _datumIsEqual = Module._datumIsEqual = (e, t, r2, a2) => (_datumIsEqual = Module._datumIsEqual = wasmExports.datumIsEqual)(e, t, r2, a2), _bms_overlap = Module._bms_overlap = (e, t) => (_bms_overlap = Module._bms_overlap = wasmExports.bms_overlap)(e, t), _ExecPrepareExpr = Module._ExecPrepareExpr = (e, t) => (_ExecPrepareExpr = Module._ExecPrepareExpr = wasmExports.ExecPrepareExpr)(e, t), _RegisterSnapshot = Module._RegisterSnapshot = (e) => (_RegisterSnapshot = Module._RegisterSnapshot = wasmExports.RegisterSnapshot)(e), _UnregisterSnapshot = Module._UnregisterSnapshot = (e) => (_UnregisterSnapshot = Module._UnregisterSnapshot = wasmExports.UnregisterSnapshot)(e), _get_fn_expr_argtype = Module._get_fn_expr_argtype = (e, t) => (_get_fn_expr_argtype = Module._get_fn_expr_argtype = wasmExports.get_fn_expr_argtype)(e, t), _get_opfamily_member = Module._get_opfamily_member = (e, t, r2, a2) => (_get_opfamily_member = Module._get_opfamily_member = wasmExports.get_opfamily_member)(e, t, r2, a2), _init_MultiFuncCall = Module._init_MultiFuncCall = (e) => (_init_MultiFuncCall = Module._init_MultiFuncCall = wasmExports.init_MultiFuncCall)(e), _per_MultiFuncCall = Module._per_MultiFuncCall = (e) => (_per_MultiFuncCall = Module._per_MultiFuncCall = wasmExports.per_MultiFuncCall)(e), _end_MultiFuncCall = Module._end_MultiFuncCall = (e, t) => (_end_MultiFuncCall = Module._end_MultiFuncCall = wasmExports.end_MultiFuncCall)(e, t), _textToQualifiedNameList = Module._textToQualifiedNameList = (e) => (_textToQualifiedNameList = Module._textToQualifiedNameList = wasmExports.textToQualifiedNameList)(e), _FunctionCall1Coll = Module._FunctionCall1Coll = (e, t, r2) => (_FunctionCall1Coll = Module._FunctionCall1Coll = wasmExports.FunctionCall1Coll)(e, t, r2), _DirectFunctionCall4Coll = Module._DirectFunctionCall4Coll = (e, t, r2, a2, o4, s4) => (_DirectFunctionCall4Coll = Module._DirectFunctionCall4Coll = wasmExports.DirectFunctionCall4Coll)(e, t, r2, a2, o4, s4), _pg_mblen = Module._pg_mblen = (e) => (_pg_mblen = Module._pg_mblen = wasmExports.pg_mblen)(e), _tsearch_readline_begin = Module._tsearch_readline_begin = (e, t) => (_tsearch_readline_begin = Module._tsearch_readline_begin = wasmExports.tsearch_readline_begin)(e, t), _tsearch_readline = Module._tsearch_readline = (e) => (_tsearch_readline = Module._tsearch_readline = wasmExports.tsearch_readline)(e), _t_isspace = Module._t_isspace = (e) => (_t_isspace = Module._t_isspace = wasmExports.t_isspace)(e), _lowerstr = Module._lowerstr = (e) => (_lowerstr = Module._lowerstr = wasmExports.lowerstr)(e), _tsearch_readline_end = Module._tsearch_readline_end = (e) => (_tsearch_readline_end = Module._tsearch_readline_end = wasmExports.tsearch_readline_end)(e), _t_isdigit = Module._t_isdigit = (e) => (_t_isdigit = Module._t_isdigit = wasmExports.t_isdigit)(e), _pnstrdup = Module._pnstrdup = (e, t) => (_pnstrdup = Module._pnstrdup = wasmExports.pnstrdup)(e, t), _get_tsearch_config_filename = Module._get_tsearch_config_filename = (e, t) => (_get_tsearch_config_filename = Module._get_tsearch_config_filename = wasmExports.get_tsearch_config_filename)(e, t), _lookup_ts_dictionary_cache = Module._lookup_ts_dictionary_cache = (e) => (_lookup_ts_dictionary_cache = Module._lookup_ts_dictionary_cache = wasmExports.lookup_ts_dictionary_cache)(e), _FunctionCall4Coll = Module._FunctionCall4Coll = (e, t, r2, a2, o4, s4) => (_FunctionCall4Coll = Module._FunctionCall4Coll = wasmExports.FunctionCall4Coll)(e, t, r2, a2, o4, s4), _t_isalnum = Module._t_isalnum = (e) => (_t_isalnum = Module._t_isalnum = wasmExports.t_isalnum)(e), _isalnum = Module._isalnum = (e) => (_isalnum = Module._isalnum = wasmExports.isalnum)(e), _pg_any_to_server = Module._pg_any_to_server = (e, t, r2) => (_pg_any_to_server = Module._pg_any_to_server = wasmExports.pg_any_to_server)(e, t, r2), _lowerstr_with_len = Module._lowerstr_with_len = (e, t) => (_lowerstr_with_len = Module._lowerstr_with_len = wasmExports.lowerstr_with_len)(e, t), _tolower = Module._tolower = (e) => (_tolower = Module._tolower = wasmExports.tolower)(e), _readstoplist = Module._readstoplist = (e, t, r2) => (_readstoplist = Module._readstoplist = wasmExports.readstoplist)(e, t, r2), _searchstoplist = Module._searchstoplist = (e, t) => (_searchstoplist = Module._searchstoplist = wasmExports.searchstoplist)(e, t), _GetDatabaseEncoding = Module._GetDatabaseEncoding = () => (_GetDatabaseEncoding = Module._GetDatabaseEncoding = wasmExports.GetDatabaseEncoding)(), _vacuum_delay_point = Module._vacuum_delay_point = () => (_vacuum_delay_point = Module._vacuum_delay_point = wasmExports.vacuum_delay_point)(), _get_restriction_variable = Module._get_restriction_variable = (e, t, r2, a2, o4, s4) => (_get_restriction_variable = Module._get_restriction_variable = wasmExports.get_restriction_variable)(e, t, r2, a2, o4, s4), _get_attstatsslot = Module._get_attstatsslot = (e, t, r2, a2, o4) => (_get_attstatsslot = Module._get_attstatsslot = wasmExports.get_attstatsslot)(e, t, r2, a2, o4), _free_attstatsslot = Module._free_attstatsslot = (e) => (_free_attstatsslot = Module._free_attstatsslot = wasmExports.free_attstatsslot)(e), _Float8GetDatum = Module._Float8GetDatum = (e) => (_Float8GetDatum = Module._Float8GetDatum = wasmExports.Float8GetDatum)(e), _ExecReScan = Module._ExecReScan = (e) => (_ExecReScan = Module._ExecReScan = wasmExports.ExecReScan)(e), _ExecAsyncResponse = Module._ExecAsyncResponse = (e) => (_ExecAsyncResponse = Module._ExecAsyncResponse = wasmExports.ExecAsyncResponse)(e), _ExecAsyncRequestDone = Module._ExecAsyncRequestDone = (e, t) => (_ExecAsyncRequestDone = Module._ExecAsyncRequestDone = wasmExports.ExecAsyncRequestDone)(e, t), _ExecAsyncRequestPending = Module._ExecAsyncRequestPending = (e) => (_ExecAsyncRequestPending = Module._ExecAsyncRequestPending = wasmExports.ExecAsyncRequestPending)(e), _tuplesort_end = Module._tuplesort_end = (e) => (_tuplesort_end = Module._tuplesort_end = wasmExports.tuplesort_end)(e), _ExecInitExprList = Module._ExecInitExprList = (e, t) => (_ExecInitExprList = Module._ExecInitExprList = wasmExports.ExecInitExprList)(e, t), _fmgr_info = Module._fmgr_info = (e, t) => (_fmgr_info = Module._fmgr_info = wasmExports.fmgr_info)(e, t), _get_typlenbyval = Module._get_typlenbyval = (e, t, r2) => (_get_typlenbyval = Module._get_typlenbyval = wasmExports.get_typlenbyval)(e, t, r2), _ExecForceStoreHeapTuple = Module._ExecForceStoreHeapTuple = (e, t, r2) => (_ExecForceStoreHeapTuple = Module._ExecForceStoreHeapTuple = wasmExports.ExecForceStoreHeapTuple)(e, t, r2), _tuplesort_performsort = Module._tuplesort_performsort = (e) => (_tuplesort_performsort = Module._tuplesort_performsort = wasmExports.tuplesort_performsort)(e), _tuplesort_begin_heap = Module._tuplesort_begin_heap = (e, t, r2, a2, o4, s4, l4, n3, _3) => (_tuplesort_begin_heap = Module._tuplesort_begin_heap = wasmExports.tuplesort_begin_heap)(e, t, r2, a2, o4, s4, l4, n3, _3), _MemoryContextMemAllocated = Module._MemoryContextMemAllocated = (e, t) => (_MemoryContextMemAllocated = Module._MemoryContextMemAllocated = wasmExports.MemoryContextMemAllocated)(e, t), _tuplesort_gettupleslot = Module._tuplesort_gettupleslot = (e, t, r2, a2, o4) => (_tuplesort_gettupleslot = Module._tuplesort_gettupleslot = wasmExports.tuplesort_gettupleslot)(e, t, r2, a2, o4), _tuplesort_puttupleslot = Module._tuplesort_puttupleslot = (e, t) => (_tuplesort_puttupleslot = Module._tuplesort_puttupleslot = wasmExports.tuplesort_puttupleslot)(e, t), _ExecStoreAllNullTuple = Module._ExecStoreAllNullTuple = (e) => (_ExecStoreAllNullTuple = Module._ExecStoreAllNullTuple = wasmExports.ExecStoreAllNullTuple)(e), _MakeExpandedObjectReadOnlyInternal = Module._MakeExpandedObjectReadOnlyInternal = (e) => (_MakeExpandedObjectReadOnlyInternal = Module._MakeExpandedObjectReadOnlyInternal = wasmExports.MakeExpandedObjectReadOnlyInternal)(e), _BlessTupleDesc = Module._BlessTupleDesc = (e) => (_BlessTupleDesc = Module._BlessTupleDesc = wasmExports.BlessTupleDesc)(e), _pg_detoast_datum_copy = Module._pg_detoast_datum_copy = (e) => (_pg_detoast_datum_copy = Module._pg_detoast_datum_copy = wasmExports.pg_detoast_datum_copy)(e), _construct_md_array = Module._construct_md_array = (e, t, r2, a2, o4, s4, l4, n3, _3) => (_construct_md_array = Module._construct_md_array = wasmExports.construct_md_array)(e, t, r2, a2, o4, s4, l4, n3, _3), _ArrayGetNItems = Module._ArrayGetNItems = (e, t) => (_ArrayGetNItems = Module._ArrayGetNItems = wasmExports.ArrayGetNItems)(e, t), _construct_empty_array = Module._construct_empty_array = (e) => (_construct_empty_array = Module._construct_empty_array = wasmExports.construct_empty_array)(e), _DatumGetEOHP = Module._DatumGetEOHP = (e) => (_DatumGetEOHP = Module._DatumGetEOHP = wasmExports.DatumGetEOHP)(e), _expanded_record_fetch_tupdesc = Module._expanded_record_fetch_tupdesc = (e) => (_expanded_record_fetch_tupdesc = Module._expanded_record_fetch_tupdesc = wasmExports.expanded_record_fetch_tupdesc)(e), _expanded_record_fetch_field = Module._expanded_record_fetch_field = (e, t, r2) => (_expanded_record_fetch_field = Module._expanded_record_fetch_field = wasmExports.expanded_record_fetch_field)(e, t, r2), _execute_attr_map_tuple = Module._execute_attr_map_tuple = (e, t) => (_execute_attr_map_tuple = Module._execute_attr_map_tuple = wasmExports.execute_attr_map_tuple)(e, t), _MemoryContextAllocExtended = Module._MemoryContextAllocExtended = (e, t, r2) => (_MemoryContextAllocExtended = Module._MemoryContextAllocExtended = wasmExports.MemoryContextAllocExtended)(e, t, r2), _lookup_rowtype_tupdesc_domain = Module._lookup_rowtype_tupdesc_domain = (e, t, r2) => (_lookup_rowtype_tupdesc_domain = Module._lookup_rowtype_tupdesc_domain = wasmExports.lookup_rowtype_tupdesc_domain)(e, t, r2), _MemoryContextGetParent = Module._MemoryContextGetParent = (e) => (_MemoryContextGetParent = Module._MemoryContextGetParent = wasmExports.MemoryContextGetParent)(e), _DeleteExpandedObject = Module._DeleteExpandedObject = (e) => (_DeleteExpandedObject = Module._DeleteExpandedObject = wasmExports.DeleteExpandedObject)(e), _InstrAlloc = Module._InstrAlloc = (e, t, r2) => (_InstrAlloc = Module._InstrAlloc = wasmExports.InstrAlloc)(e, t, r2), _ExprEvalPushStep = Module._ExprEvalPushStep = (e, t) => (_ExprEvalPushStep = Module._ExprEvalPushStep = wasmExports.ExprEvalPushStep)(e, t), _getTypeOutputInfo = Module._getTypeOutputInfo = (e, t, r2) => (_getTypeOutputInfo = Module._getTypeOutputInfo = wasmExports.getTypeOutputInfo)(e, t, r2), _ExecInitExprWithParams = Module._ExecInitExprWithParams = (e, t) => (_ExecInitExprWithParams = Module._ExecInitExprWithParams = wasmExports.ExecInitExprWithParams)(e, t), _ExecOpenScanRelation = Module._ExecOpenScanRelation = (e, t, r2) => (_ExecOpenScanRelation = Module._ExecOpenScanRelation = wasmExports.ExecOpenScanRelation)(e, t, r2), _FreeExprContext = Module._FreeExprContext = (e, t) => (_FreeExprContext = Module._FreeExprContext = wasmExports.FreeExprContext)(e, t), _CreateExprContext = Module._CreateExprContext = (e) => (_CreateExprContext = Module._CreateExprContext = wasmExports.CreateExprContext)(e), _ExecGetReturningSlot = Module._ExecGetReturningSlot = (e, t) => (_ExecGetReturningSlot = Module._ExecGetReturningSlot = wasmExports.ExecGetReturningSlot)(e, t), _build_attrmap_by_name_if_req = Module._build_attrmap_by_name_if_req = (e, t, r2) => (_build_attrmap_by_name_if_req = Module._build_attrmap_by_name_if_req = wasmExports.build_attrmap_by_name_if_req)(e, t, r2), _ExecGetResultRelCheckAsUser = Module._ExecGetResultRelCheckAsUser = (e, t) => (_ExecGetResultRelCheckAsUser = Module._ExecGetResultRelCheckAsUser = wasmExports.ExecGetResultRelCheckAsUser)(e, t), _InstrEndLoop = Module._InstrEndLoop = (e) => (_InstrEndLoop = Module._InstrEndLoop = wasmExports.InstrEndLoop)(e), _ExecStoreHeapTuple = Module._ExecStoreHeapTuple = (e, t, r2) => (_ExecStoreHeapTuple = Module._ExecStoreHeapTuple = wasmExports.ExecStoreHeapTuple)(e, t, r2), _get_partition_ancestors = Module._get_partition_ancestors = (e) => (_get_partition_ancestors = Module._get_partition_ancestors = wasmExports.get_partition_ancestors)(e), _pull_varattnos = Module._pull_varattnos = (e, t, r2) => (_pull_varattnos = Module._pull_varattnos = wasmExports.pull_varattnos)(e, t, r2), _ExecFindJunkAttributeInTlist = Module._ExecFindJunkAttributeInTlist = (e, t) => (_ExecFindJunkAttributeInTlist = Module._ExecFindJunkAttributeInTlist = wasmExports.ExecFindJunkAttributeInTlist)(e, t), _visibilitymap_get_status = Module._visibilitymap_get_status = (e, t, r2) => (_visibilitymap_get_status = Module._visibilitymap_get_status = wasmExports.visibilitymap_get_status)(e, t, r2), _index_deform_tuple = Module._index_deform_tuple = (e, t, r2, a2) => (_index_deform_tuple = Module._index_deform_tuple = wasmExports.index_deform_tuple)(e, t, r2, a2), _LaunchParallelWorkers = Module._LaunchParallelWorkers = (e) => (_LaunchParallelWorkers = Module._LaunchParallelWorkers = wasmExports.LaunchParallelWorkers)(e), _standard_ExecutorStart = Module._standard_ExecutorStart = (e, t) => (_standard_ExecutorStart = Module._standard_ExecutorStart = wasmExports.standard_ExecutorStart)(e, t), _GetCommandTagName = Module._GetCommandTagName = (e) => (_GetCommandTagName = Module._GetCommandTagName = wasmExports.GetCommandTagName)(e), _standard_ExecutorRun = Module._standard_ExecutorRun = (e, t, r2, a2) => (_standard_ExecutorRun = Module._standard_ExecutorRun = wasmExports.standard_ExecutorRun)(e, t, r2, a2), _EnterParallelMode = Module._EnterParallelMode = () => (_EnterParallelMode = Module._EnterParallelMode = wasmExports.EnterParallelMode)(), _ExitParallelMode = Module._ExitParallelMode = () => (_ExitParallelMode = Module._ExitParallelMode = wasmExports.ExitParallelMode)(), _standard_ExecutorFinish = Module._standard_ExecutorFinish = (e) => (_standard_ExecutorFinish = Module._standard_ExecutorFinish = wasmExports.standard_ExecutorFinish)(e), _standard_ExecutorEnd = Module._standard_ExecutorEnd = (e) => (_standard_ExecutorEnd = Module._standard_ExecutorEnd = wasmExports.standard_ExecutorEnd)(e), _MakeTupleTableSlot = Module._MakeTupleTableSlot = (e, t) => (_MakeTupleTableSlot = Module._MakeTupleTableSlot = wasmExports.MakeTupleTableSlot)(e, t), _CreateParallelContext = Module._CreateParallelContext = (e, t, r2) => (_CreateParallelContext = Module._CreateParallelContext = wasmExports.CreateParallelContext)(e, t, r2), _InitializeParallelDSM = Module._InitializeParallelDSM = (e) => (_InitializeParallelDSM = Module._InitializeParallelDSM = wasmExports.InitializeParallelDSM)(e), _WaitForParallelWorkersToFinish = Module._WaitForParallelWorkersToFinish = (e) => (_WaitForParallelWorkersToFinish = Module._WaitForParallelWorkersToFinish = wasmExports.WaitForParallelWorkersToFinish)(e), _DestroyParallelContext = Module._DestroyParallelContext = (e) => (_DestroyParallelContext = Module._DestroyParallelContext = wasmExports.DestroyParallelContext)(e), _SPI_connect = Module._SPI_connect = () => (_SPI_connect = Module._SPI_connect = wasmExports.SPI_connect)(), _SPI_connect_ext = Module._SPI_connect_ext = (e) => (_SPI_connect_ext = Module._SPI_connect_ext = wasmExports.SPI_connect_ext)(e), _SPI_finish = Module._SPI_finish = () => (_SPI_finish = Module._SPI_finish = wasmExports.SPI_finish)(), _SPI_commit = Module._SPI_commit = () => (_SPI_commit = Module._SPI_commit = wasmExports.SPI_commit)(), _ReThrowError = Module._ReThrowError = (e) => (_ReThrowError = Module._ReThrowError = wasmExports.ReThrowError)(e), _SPI_commit_and_chain = Module._SPI_commit_and_chain = () => (_SPI_commit_and_chain = Module._SPI_commit_and_chain = wasmExports.SPI_commit_and_chain)(), _SPI_rollback = Module._SPI_rollback = () => (_SPI_rollback = Module._SPI_rollback = wasmExports.SPI_rollback)(), _SPI_rollback_and_chain = Module._SPI_rollback_and_chain = () => (_SPI_rollback_and_chain = Module._SPI_rollback_and_chain = wasmExports.SPI_rollback_and_chain)(), _SPI_execute = Module._SPI_execute = (e, t, r2) => (_SPI_execute = Module._SPI_execute = wasmExports.SPI_execute)(e, t, r2), _EnsurePortalSnapshotExists = Module._EnsurePortalSnapshotExists = () => (_EnsurePortalSnapshotExists = Module._EnsurePortalSnapshotExists = wasmExports.EnsurePortalSnapshotExists)(), _SPI_freetuptable = Module._SPI_freetuptable = (e) => (_SPI_freetuptable = Module._SPI_freetuptable = wasmExports.SPI_freetuptable)(e), _ReleaseCachedPlan = Module._ReleaseCachedPlan = (e, t) => (_ReleaseCachedPlan = Module._ReleaseCachedPlan = wasmExports.ReleaseCachedPlan)(e, t), _SPI_exec = Module._SPI_exec = (e, t) => (_SPI_exec = Module._SPI_exec = wasmExports.SPI_exec)(e, t), _SPI_execute_extended = Module._SPI_execute_extended = (e, t) => (_SPI_execute_extended = Module._SPI_execute_extended = wasmExports.SPI_execute_extended)(e, t), _makeParamList = Module._makeParamList = (e) => (_makeParamList = Module._makeParamList = wasmExports.makeParamList)(e), _SPI_execp = Module._SPI_execp = (e, t, r2, a2) => (_SPI_execp = Module._SPI_execp = wasmExports.SPI_execp)(e, t, r2, a2), _SPI_execute_plan_extended = Module._SPI_execute_plan_extended = (e, t) => (_SPI_execute_plan_extended = Module._SPI_execute_plan_extended = wasmExports.SPI_execute_plan_extended)(e, t), _SPI_execute_plan_with_paramlist = Module._SPI_execute_plan_with_paramlist = (e, t, r2, a2) => (_SPI_execute_plan_with_paramlist = Module._SPI_execute_plan_with_paramlist = wasmExports.SPI_execute_plan_with_paramlist)(e, t, r2, a2), _SPI_prepare = Module._SPI_prepare = (e, t, r2) => (_SPI_prepare = Module._SPI_prepare = wasmExports.SPI_prepare)(e, t, r2), _SPI_prepare_extended = Module._SPI_prepare_extended = (e, t) => (_SPI_prepare_extended = Module._SPI_prepare_extended = wasmExports.SPI_prepare_extended)(e, t), _SPI_keepplan = Module._SPI_keepplan = (e) => (_SPI_keepplan = Module._SPI_keepplan = wasmExports.SPI_keepplan)(e), _SPI_freeplan = Module._SPI_freeplan = (e) => (_SPI_freeplan = Module._SPI_freeplan = wasmExports.SPI_freeplan)(e), _SPI_copytuple = Module._SPI_copytuple = (e) => (_SPI_copytuple = Module._SPI_copytuple = wasmExports.SPI_copytuple)(e), _SPI_returntuple = Module._SPI_returntuple = (e, t) => (_SPI_returntuple = Module._SPI_returntuple = wasmExports.SPI_returntuple)(e, t), _SPI_fnumber = Module._SPI_fnumber = (e, t) => (_SPI_fnumber = Module._SPI_fnumber = wasmExports.SPI_fnumber)(e, t), _SPI_fname = Module._SPI_fname = (e, t) => (_SPI_fname = Module._SPI_fname = wasmExports.SPI_fname)(e, t), _SPI_getvalue = Module._SPI_getvalue = (e, t, r2) => (_SPI_getvalue = Module._SPI_getvalue = wasmExports.SPI_getvalue)(e, t, r2), _SPI_getbinval = Module._SPI_getbinval = (e, t, r2, a2) => (_SPI_getbinval = Module._SPI_getbinval = wasmExports.SPI_getbinval)(e, t, r2, a2), _SPI_gettype = Module._SPI_gettype = (e, t) => (_SPI_gettype = Module._SPI_gettype = wasmExports.SPI_gettype)(e, t), _SPI_gettypeid = Module._SPI_gettypeid = (e, t) => (_SPI_gettypeid = Module._SPI_gettypeid = wasmExports.SPI_gettypeid)(e, t), _SPI_getrelname = Module._SPI_getrelname = (e) => (_SPI_getrelname = Module._SPI_getrelname = wasmExports.SPI_getrelname)(e), _SPI_palloc = Module._SPI_palloc = (e) => (_SPI_palloc = Module._SPI_palloc = wasmExports.SPI_palloc)(e), _SPI_datumTransfer = Module._SPI_datumTransfer = (e, t, r2) => (_SPI_datumTransfer = Module._SPI_datumTransfer = wasmExports.SPI_datumTransfer)(e, t, r2), _datumTransfer = Module._datumTransfer = (e, t, r2) => (_datumTransfer = Module._datumTransfer = wasmExports.datumTransfer)(e, t, r2), _SPI_cursor_open_with_paramlist = Module._SPI_cursor_open_with_paramlist = (e, t, r2, a2) => (_SPI_cursor_open_with_paramlist = Module._SPI_cursor_open_with_paramlist = wasmExports.SPI_cursor_open_with_paramlist)(e, t, r2, a2), _SPI_cursor_parse_open = Module._SPI_cursor_parse_open = (e, t, r2) => (_SPI_cursor_parse_open = Module._SPI_cursor_parse_open = wasmExports.SPI_cursor_parse_open)(e, t, r2), _SPI_cursor_find = Module._SPI_cursor_find = (e) => (_SPI_cursor_find = Module._SPI_cursor_find = wasmExports.SPI_cursor_find)(e), _SPI_cursor_fetch = Module._SPI_cursor_fetch = (e, t, r2) => (_SPI_cursor_fetch = Module._SPI_cursor_fetch = wasmExports.SPI_cursor_fetch)(e, t, r2), _SPI_scroll_cursor_fetch = Module._SPI_scroll_cursor_fetch = (e, t, r2) => (_SPI_scroll_cursor_fetch = Module._SPI_scroll_cursor_fetch = wasmExports.SPI_scroll_cursor_fetch)(e, t, r2), _SPI_scroll_cursor_move = Module._SPI_scroll_cursor_move = (e, t, r2) => (_SPI_scroll_cursor_move = Module._SPI_scroll_cursor_move = wasmExports.SPI_scroll_cursor_move)(e, t, r2), _SPI_cursor_close = Module._SPI_cursor_close = (e) => (_SPI_cursor_close = Module._SPI_cursor_close = wasmExports.SPI_cursor_close)(e), _SPI_result_code_string = Module._SPI_result_code_string = (e) => (_SPI_result_code_string = Module._SPI_result_code_string = wasmExports.SPI_result_code_string)(e), _SPI_plan_get_plan_sources = Module._SPI_plan_get_plan_sources = (e) => (_SPI_plan_get_plan_sources = Module._SPI_plan_get_plan_sources = wasmExports.SPI_plan_get_plan_sources)(e), _SPI_plan_get_cached_plan = Module._SPI_plan_get_cached_plan = (e) => (_SPI_plan_get_cached_plan = Module._SPI_plan_get_cached_plan = wasmExports.SPI_plan_get_cached_plan)(e), _geterrposition = Module._geterrposition = () => (_geterrposition = Module._geterrposition = wasmExports.geterrposition)(), _internalerrposition = Module._internalerrposition = (e) => (_internalerrposition = Module._internalerrposition = wasmExports.internalerrposition)(e), _internalerrquery = Module._internalerrquery = (e) => (_internalerrquery = Module._internalerrquery = wasmExports.internalerrquery)(e), _SPI_register_trigger_data = Module._SPI_register_trigger_data = (e) => (_SPI_register_trigger_data = Module._SPI_register_trigger_data = wasmExports.SPI_register_trigger_data)(e), _EOH_get_flat_size = Module._EOH_get_flat_size = (e) => (_EOH_get_flat_size = Module._EOH_get_flat_size = wasmExports.EOH_get_flat_size)(e), _EOH_flatten_into = Module._EOH_flatten_into = (e, t, r2) => (_EOH_flatten_into = Module._EOH_flatten_into = wasmExports.EOH_flatten_into)(e, t, r2), _ExecFetchSlotHeapTuple = Module._ExecFetchSlotHeapTuple = (e, t, r2) => (_ExecFetchSlotHeapTuple = Module._ExecFetchSlotHeapTuple = wasmExports.ExecFetchSlotHeapTuple)(e, t, r2), _InputFunctionCall = Module._InputFunctionCall = (e, t, r2, a2) => (_InputFunctionCall = Module._InputFunctionCall = wasmExports.InputFunctionCall)(e, t, r2, a2), _convert_tuples_by_position = Module._convert_tuples_by_position = (e, t, r2) => (_convert_tuples_by_position = Module._convert_tuples_by_position = wasmExports.convert_tuples_by_position)(e, t, r2), _SetTuplestoreDestReceiverParams = Module._SetTuplestoreDestReceiverParams = (e, t, r2, a2, o4, s4) => (_SetTuplestoreDestReceiverParams = Module._SetTuplestoreDestReceiverParams = wasmExports.SetTuplestoreDestReceiverParams)(e, t, r2, a2, o4, s4), _detoast_external_attr = Module._detoast_external_attr = (e) => (_detoast_external_attr = Module._detoast_external_attr = wasmExports.detoast_external_attr)(e), _bms_nonempty_difference = Module._bms_nonempty_difference = (e, t) => (_bms_nonempty_difference = Module._bms_nonempty_difference = wasmExports.bms_nonempty_difference)(e, t), _table_parallelscan_estimate = Module._table_parallelscan_estimate = (e, t) => (_table_parallelscan_estimate = Module._table_parallelscan_estimate = wasmExports.table_parallelscan_estimate)(e, t), _table_parallelscan_initialize = Module._table_parallelscan_initialize = (e, t, r2) => (_table_parallelscan_initialize = Module._table_parallelscan_initialize = wasmExports.table_parallelscan_initialize)(e, t, r2), _table_beginscan_parallel = Module._table_beginscan_parallel = (e, t) => (_table_beginscan_parallel = Module._table_beginscan_parallel = wasmExports.table_beginscan_parallel)(e, t), _BufferUsageAccumDiff = Module._BufferUsageAccumDiff = (e, t, r2) => (_BufferUsageAccumDiff = Module._BufferUsageAccumDiff = wasmExports.BufferUsageAccumDiff)(e, t, r2), _WalUsageAccumDiff = Module._WalUsageAccumDiff = (e, t, r2) => (_WalUsageAccumDiff = Module._WalUsageAccumDiff = wasmExports.WalUsageAccumDiff)(e, t, r2), _InstrUpdateTupleCount = Module._InstrUpdateTupleCount = (e, t) => (_InstrUpdateTupleCount = Module._InstrUpdateTupleCount = wasmExports.InstrUpdateTupleCount)(e, t), _tuplesort_reset = Module._tuplesort_reset = (e) => (_tuplesort_reset = Module._tuplesort_reset = wasmExports.tuplesort_reset)(e), _get_call_expr_argtype = Module._get_call_expr_argtype = (e, t) => (_get_call_expr_argtype = Module._get_call_expr_argtype = wasmExports.get_call_expr_argtype)(e, t), _get_typtype = Module._get_typtype = (e) => (_get_typtype = Module._get_typtype = wasmExports.get_typtype)(e), _pull_var_clause = Module._pull_var_clause = (e, t) => (_pull_var_clause = Module._pull_var_clause = wasmExports.pull_var_clause)(e, t), _bms_is_subset = Module._bms_is_subset = (e, t) => (_bms_is_subset = Module._bms_is_subset = wasmExports.bms_is_subset)(e, t), _bms_membership = Module._bms_membership = (e) => (_bms_membership = Module._bms_membership = wasmExports.bms_membership)(e), _make_restrictinfo = Module._make_restrictinfo = (e, t, r2, a2, o4, s4, l4, n3, _3, m4) => (_make_restrictinfo = Module._make_restrictinfo = wasmExports.make_restrictinfo)(e, t, r2, a2, o4, s4, l4, n3, _3, m4), _GetSysCacheHashValue = Module._GetSysCacheHashValue = (e, t, r2, a2, o4) => (_GetSysCacheHashValue = Module._GetSysCacheHashValue = wasmExports.GetSysCacheHashValue)(e, t, r2, a2, o4), _tlist_member = Module._tlist_member = (e, t) => (_tlist_member = Module._tlist_member = wasmExports.tlist_member)(e, t), _add_path = Module._add_path = (e, t) => (_add_path = Module._add_path = wasmExports.add_path)(e, t), _contain_mutable_functions = Module._contain_mutable_functions = (e) => (_contain_mutable_functions = Module._contain_mutable_functions = wasmExports.contain_mutable_functions)(e), _make_orclause = Module._make_orclause = (e) => (_make_orclause = Module._make_orclause = wasmExports.make_orclause)(e), _extract_actual_clauses = Module._extract_actual_clauses = (e, t) => (_extract_actual_clauses = Module._extract_actual_clauses = wasmExports.extract_actual_clauses)(e, t), _cost_sort = Module._cost_sort = (e, t, r2, a2, o4, s4, l4, n3, _3) => (_cost_sort = Module._cost_sort = wasmExports.cost_sort)(e, t, r2, a2, o4, s4, l4, n3, _3), _pathkeys_contained_in = Module._pathkeys_contained_in = (e, t) => (_pathkeys_contained_in = Module._pathkeys_contained_in = wasmExports.pathkeys_contained_in)(e, t), _change_plan_targetlist = Module._change_plan_targetlist = (e, t, r2) => (_change_plan_targetlist = Module._change_plan_targetlist = wasmExports.change_plan_targetlist)(e, t, r2), _make_foreignscan = Module._make_foreignscan = (e, t, r2, a2, o4, s4, l4, n3) => (_make_foreignscan = Module._make_foreignscan = wasmExports.make_foreignscan)(e, t, r2, a2, o4, s4, l4, n3), _list_member_ptr = Module._list_member_ptr = (e, t) => (_list_member_ptr = Module._list_member_ptr = wasmExports.list_member_ptr)(e, t), _clamp_row_est = Module._clamp_row_est = (e) => (_clamp_row_est = Module._clamp_row_est = wasmExports.clamp_row_est)(e), _standard_planner = Module._standard_planner = (e, t, r2, a2) => (_standard_planner = Module._standard_planner = wasmExports.standard_planner)(e, t, r2, a2), _estimate_expression_value = Module._estimate_expression_value = (e, t) => (_estimate_expression_value = Module._estimate_expression_value = wasmExports.estimate_expression_value)(e, t), _add_new_columns_to_pathtarget = Module._add_new_columns_to_pathtarget = (e, t) => (_add_new_columns_to_pathtarget = Module._add_new_columns_to_pathtarget = wasmExports.add_new_columns_to_pathtarget)(e, t), _get_sortgroupref_clause_noerr = Module._get_sortgroupref_clause_noerr = (e, t) => (_get_sortgroupref_clause_noerr = Module._get_sortgroupref_clause_noerr = wasmExports.get_sortgroupref_clause_noerr)(e, t), _get_agg_clause_costs = Module._get_agg_clause_costs = (e, t, r2) => (_get_agg_clause_costs = Module._get_agg_clause_costs = wasmExports.get_agg_clause_costs)(e, t, r2), _grouping_is_sortable = Module._grouping_is_sortable = (e) => (_grouping_is_sortable = Module._grouping_is_sortable = wasmExports.grouping_is_sortable)(e), _create_sort_path = Module._create_sort_path = (e, t, r2, a2, o4) => (_create_sort_path = Module._create_sort_path = wasmExports.create_sort_path)(e, t, r2, a2, o4), _copy_pathtarget = Module._copy_pathtarget = (e) => (_copy_pathtarget = Module._copy_pathtarget = wasmExports.copy_pathtarget)(e), _get_sortgrouplist_exprs = Module._get_sortgrouplist_exprs = (e, t) => (_get_sortgrouplist_exprs = Module._get_sortgrouplist_exprs = wasmExports.get_sortgrouplist_exprs)(e, t), _estimate_num_groups = Module._estimate_num_groups = (e, t, r2, a2, o4) => (_estimate_num_groups = Module._estimate_num_groups = wasmExports.estimate_num_groups)(e, t, r2, a2, o4), _cost_qual_eval = Module._cost_qual_eval = (e, t, r2) => (_cost_qual_eval = Module._cost_qual_eval = wasmExports.cost_qual_eval)(e, t, r2), _plan_create_index_workers = Module._plan_create_index_workers = (e, t) => (_plan_create_index_workers = Module._plan_create_index_workers = wasmExports.plan_create_index_workers)(e, t), _create_projection_path = Module._create_projection_path = (e, t, r2, a2) => (_create_projection_path = Module._create_projection_path = wasmExports.create_projection_path)(e, t, r2, a2), _get_plan_rowmark = Module._get_plan_rowmark = (e, t) => (_get_plan_rowmark = Module._get_plan_rowmark = wasmExports.get_plan_rowmark)(e, t), _find_join_rel = Module._find_join_rel = (e, t) => (_find_join_rel = Module._find_join_rel = wasmExports.find_join_rel)(e, t), _make_canonical_pathkey = Module._make_canonical_pathkey = (e, t, r2, a2, o4) => (_make_canonical_pathkey = Module._make_canonical_pathkey = wasmExports.make_canonical_pathkey)(e, t, r2, a2, o4), _eclass_useful_for_merging = Module._eclass_useful_for_merging = (e, t, r2) => (_eclass_useful_for_merging = Module._eclass_useful_for_merging = wasmExports.eclass_useful_for_merging)(e, t, r2), _update_mergeclause_eclasses = Module._update_mergeclause_eclasses = (e, t) => (_update_mergeclause_eclasses = Module._update_mergeclause_eclasses = wasmExports.update_mergeclause_eclasses)(e, t), _clauselist_selectivity = Module._clauselist_selectivity = (e, t, r2, a2, o4) => (_clauselist_selectivity = Module._clauselist_selectivity = wasmExports.clauselist_selectivity)(e, t, r2, a2, o4), _join_clause_is_movable_to = Module._join_clause_is_movable_to = (e, t) => (_join_clause_is_movable_to = Module._join_clause_is_movable_to = wasmExports.join_clause_is_movable_to)(e, t), _generate_implied_equalities_for_column = Module._generate_implied_equalities_for_column = (e, t, r2, a2, o4) => (_generate_implied_equalities_for_column = Module._generate_implied_equalities_for_column = wasmExports.generate_implied_equalities_for_column)(e, t, r2, a2, o4), _get_tablespace_page_costs = Module._get_tablespace_page_costs = (e, t, r2) => (_get_tablespace_page_costs = Module._get_tablespace_page_costs = wasmExports.get_tablespace_page_costs)(e, t, r2), _set_baserel_size_estimates = Module._set_baserel_size_estimates = (e, t) => (_set_baserel_size_estimates = Module._set_baserel_size_estimates = wasmExports.set_baserel_size_estimates)(e, t), _add_to_flat_tlist = Module._add_to_flat_tlist = (e, t) => (_add_to_flat_tlist = Module._add_to_flat_tlist = wasmExports.add_to_flat_tlist)(e, t), _get_baserel_parampathinfo = Module._get_baserel_parampathinfo = (e, t, r2) => (_get_baserel_parampathinfo = Module._get_baserel_parampathinfo = wasmExports.get_baserel_parampathinfo)(e, t, r2), _create_foreignscan_path = Module._create_foreignscan_path = (e, t, r2, a2, o4, s4, l4, n3, _3, m4) => (_create_foreignscan_path = Module._create_foreignscan_path = wasmExports.create_foreignscan_path)(e, t, r2, a2, o4, s4, l4, n3, _3, m4), _create_foreign_join_path = Module._create_foreign_join_path = (e, t, r2, a2, o4, s4, l4, n3, _3, m4) => (_create_foreign_join_path = Module._create_foreign_join_path = wasmExports.create_foreign_join_path)(e, t, r2, a2, o4, s4, l4, n3, _3, m4), _create_foreign_upper_path = Module._create_foreign_upper_path = (e, t, r2, a2, o4, s4, l4, n3, _3) => (_create_foreign_upper_path = Module._create_foreign_upper_path = wasmExports.create_foreign_upper_path)(e, t, r2, a2, o4, s4, l4, n3, _3), _adjust_limit_rows_costs = Module._adjust_limit_rows_costs = (e, t, r2, a2, o4) => (_adjust_limit_rows_costs = Module._adjust_limit_rows_costs = wasmExports.adjust_limit_rows_costs)(e, t, r2, a2, o4), _SearchSysCacheAttName = Module._SearchSysCacheAttName = (e, t) => (_SearchSysCacheAttName = Module._SearchSysCacheAttName = wasmExports.SearchSysCacheAttName)(e, t), _get_translated_update_targetlist = Module._get_translated_update_targetlist = (e, t, r2, a2) => (_get_translated_update_targetlist = Module._get_translated_update_targetlist = wasmExports.get_translated_update_targetlist)(e, t, r2, a2), _add_row_identity_var = Module._add_row_identity_var = (e, t, r2, a2) => (_add_row_identity_var = Module._add_row_identity_var = wasmExports.add_row_identity_var)(e, t, r2, a2), _get_rel_all_updated_cols = Module._get_rel_all_updated_cols = (e, t) => (_get_rel_all_updated_cols = Module._get_rel_all_updated_cols = wasmExports.get_rel_all_updated_cols)(e, t), _list_append_unique_ptr = Module._list_append_unique_ptr = (e, t) => (_list_append_unique_ptr = Module._list_append_unique_ptr = wasmExports.list_append_unique_ptr)(e, t), _palloc_extended = Module._palloc_extended = (e, t) => (_palloc_extended = Module._palloc_extended = wasmExports.palloc_extended)(e, t), _pg_reg_getinitialstate = Module._pg_reg_getinitialstate = (e) => (_pg_reg_getinitialstate = Module._pg_reg_getinitialstate = wasmExports.pg_reg_getinitialstate)(e), _pg_reg_getfinalstate = Module._pg_reg_getfinalstate = (e) => (_pg_reg_getfinalstate = Module._pg_reg_getfinalstate = wasmExports.pg_reg_getfinalstate)(e), _pg_reg_getnumoutarcs = Module._pg_reg_getnumoutarcs = (e, t) => (_pg_reg_getnumoutarcs = Module._pg_reg_getnumoutarcs = wasmExports.pg_reg_getnumoutarcs)(e, t), _pg_reg_getoutarcs = Module._pg_reg_getoutarcs = (e, t, r2, a2) => (_pg_reg_getoutarcs = Module._pg_reg_getoutarcs = wasmExports.pg_reg_getoutarcs)(e, t, r2, a2), _pg_reg_getnumcolors = Module._pg_reg_getnumcolors = (e) => (_pg_reg_getnumcolors = Module._pg_reg_getnumcolors = wasmExports.pg_reg_getnumcolors)(e), _pg_reg_colorisbegin = Module._pg_reg_colorisbegin = (e, t) => (_pg_reg_colorisbegin = Module._pg_reg_colorisbegin = wasmExports.pg_reg_colorisbegin)(e, t), _pg_reg_colorisend = Module._pg_reg_colorisend = (e, t) => (_pg_reg_colorisend = Module._pg_reg_colorisend = wasmExports.pg_reg_colorisend)(e, t), _pg_reg_getnumcharacters = Module._pg_reg_getnumcharacters = (e, t) => (_pg_reg_getnumcharacters = Module._pg_reg_getnumcharacters = wasmExports.pg_reg_getnumcharacters)(e, t), _pg_reg_getcharacters = Module._pg_reg_getcharacters = (e, t, r2, a2) => (_pg_reg_getcharacters = Module._pg_reg_getcharacters = wasmExports.pg_reg_getcharacters)(e, t, r2, a2), _toupper = Module._toupper = (e) => (_toupper = Module._toupper = wasmExports.toupper)(e), _pg_initdb = Module._pg_initdb = () => (_pg_initdb = Module._pg_initdb = wasmExports.pg_initdb)(), _pg_initdb_main = Module._pg_initdb_main = () => (_pg_initdb_main = Module._pg_initdb_main = wasmExports.pg_initdb_main)(), ___cxa_throw = Module.___cxa_throw = (e, t, r2) => (___cxa_throw = Module.___cxa_throw = wasmExports.__cxa_throw)(e, t, r2), _main_repl = Module._main_repl = () => (_main_repl = Module._main_repl = wasmExports.main_repl)(), _main = Module._main = (e, t) => (_main = Module._main = wasmExports.__main_argc_argv)(e, t), _setenv = Module._setenv = (e, t, r2) => (_setenv = Module._setenv = wasmExports.setenv)(e, t, r2), _pg_repl_raf = Module._pg_repl_raf = () => (_pg_repl_raf = Module._pg_repl_raf = wasmExports.pg_repl_raf)(), _GetForeignDataWrapper = Module._GetForeignDataWrapper = (e) => (_GetForeignDataWrapper = Module._GetForeignDataWrapper = wasmExports.GetForeignDataWrapper)(e), _GetForeignServer = Module._GetForeignServer = (e) => (_GetForeignServer = Module._GetForeignServer = wasmExports.GetForeignServer)(e), _GetForeignServerExtended = Module._GetForeignServerExtended = (e, t) => (_GetForeignServerExtended = Module._GetForeignServerExtended = wasmExports.GetForeignServerExtended)(e, t), _GetForeignServerByName = Module._GetForeignServerByName = (e, t) => (_GetForeignServerByName = Module._GetForeignServerByName = wasmExports.GetForeignServerByName)(e, t), _GetUserMapping = Module._GetUserMapping = (e, t) => (_GetUserMapping = Module._GetUserMapping = wasmExports.GetUserMapping)(e, t), _GetForeignTable = Module._GetForeignTable = (e) => (_GetForeignTable = Module._GetForeignTable = wasmExports.GetForeignTable)(e), _GetForeignColumnOptions = Module._GetForeignColumnOptions = (e, t) => (_GetForeignColumnOptions = Module._GetForeignColumnOptions = wasmExports.GetForeignColumnOptions)(e, t), _initClosestMatch = Module._initClosestMatch = (e, t, r2) => (_initClosestMatch = Module._initClosestMatch = wasmExports.initClosestMatch)(e, t, r2), _updateClosestMatch = Module._updateClosestMatch = (e, t) => (_updateClosestMatch = Module._updateClosestMatch = wasmExports.updateClosestMatch)(e, t), _getClosestMatch = Module._getClosestMatch = (e) => (_getClosestMatch = Module._getClosestMatch = wasmExports.getClosestMatch)(e), _GetExistingLocalJoinPath = Module._GetExistingLocalJoinPath = (e) => (_GetExistingLocalJoinPath = Module._GetExistingLocalJoinPath = wasmExports.GetExistingLocalJoinPath)(e), _BaseBackupAddTarget = Module._BaseBackupAddTarget = (e, t, r2) => (_BaseBackupAddTarget = Module._BaseBackupAddTarget = wasmExports.BaseBackupAddTarget)(e, t, r2), _bbsink_forward_begin_backup = Module._bbsink_forward_begin_backup = (e) => (_bbsink_forward_begin_backup = Module._bbsink_forward_begin_backup = wasmExports.bbsink_forward_begin_backup)(e), _bbsink_forward_archive_contents = Module._bbsink_forward_archive_contents = (e, t) => (_bbsink_forward_archive_contents = Module._bbsink_forward_archive_contents = wasmExports.bbsink_forward_archive_contents)(e, t), _bbsink_forward_end_archive = Module._bbsink_forward_end_archive = (e) => (_bbsink_forward_end_archive = Module._bbsink_forward_end_archive = wasmExports.bbsink_forward_end_archive)(e), _bbsink_forward_begin_archive = Module._bbsink_forward_begin_archive = (e, t) => (_bbsink_forward_begin_archive = Module._bbsink_forward_begin_archive = wasmExports.bbsink_forward_begin_archive)(e, t), _bbsink_forward_begin_manifest = Module._bbsink_forward_begin_manifest = (e) => (_bbsink_forward_begin_manifest = Module._bbsink_forward_begin_manifest = wasmExports.bbsink_forward_begin_manifest)(e), _bbsink_forward_manifest_contents = Module._bbsink_forward_manifest_contents = (e, t) => (_bbsink_forward_manifest_contents = Module._bbsink_forward_manifest_contents = wasmExports.bbsink_forward_manifest_contents)(e, t), _bbsink_forward_end_manifest = Module._bbsink_forward_end_manifest = (e) => (_bbsink_forward_end_manifest = Module._bbsink_forward_end_manifest = wasmExports.bbsink_forward_end_manifest)(e), _bbsink_forward_end_backup = Module._bbsink_forward_end_backup = (e, t, r2) => (_bbsink_forward_end_backup = Module._bbsink_forward_end_backup = wasmExports.bbsink_forward_end_backup)(e, t, r2), _bbsink_forward_cleanup = Module._bbsink_forward_cleanup = (e) => (_bbsink_forward_cleanup = Module._bbsink_forward_cleanup = wasmExports.bbsink_forward_cleanup)(e), _ResourceOwnerCreate = Module._ResourceOwnerCreate = (e, t) => (_ResourceOwnerCreate = Module._ResourceOwnerCreate = wasmExports.ResourceOwnerCreate)(e, t), _escape_json = Module._escape_json = (e, t) => (_escape_json = Module._escape_json = wasmExports.escape_json)(e, t), _exprIsLengthCoercion = Module._exprIsLengthCoercion = (e, t) => (_exprIsLengthCoercion = Module._exprIsLengthCoercion = wasmExports.exprIsLengthCoercion)(e, t), _tbm_add_tuples = Module._tbm_add_tuples = (e, t, r2, a2) => (_tbm_add_tuples = Module._tbm_add_tuples = wasmExports.tbm_add_tuples)(e, t, r2, a2), _appendStringInfoStringQuoted = Module._appendStringInfoStringQuoted = (e, t, r2) => (_appendStringInfoStringQuoted = Module._appendStringInfoStringQuoted = wasmExports.appendStringInfoStringQuoted)(e, t, r2), _list_make5_impl = Module._list_make5_impl = (e, t, r2, a2, o4, s4) => (_list_make5_impl = Module._list_make5_impl = wasmExports.list_make5_impl)(e, t, r2, a2, o4, s4), _list_delete = Module._list_delete = (e, t) => (_list_delete = Module._list_delete = wasmExports.list_delete)(e, t), _CleanQuerytext = Module._CleanQuerytext = (e, t, r2) => (_CleanQuerytext = Module._CleanQuerytext = wasmExports.CleanQuerytext)(e, t, r2), _EnableQueryId = Module._EnableQueryId = () => (_EnableQueryId = Module._EnableQueryId = wasmExports.EnableQueryId)(), _get_rel_type_id = Module._get_rel_type_id = (e) => (_get_rel_type_id = Module._get_rel_type_id = wasmExports.get_rel_type_id)(e), _set_config_option = Module._set_config_option = (e, t, r2, a2, o4, s4, l4, n3) => (_set_config_option = Module._set_config_option = wasmExports.set_config_option)(e, t, r2, a2, o4, s4, l4, n3), _NewGUCNestLevel = Module._NewGUCNestLevel = () => (_NewGUCNestLevel = Module._NewGUCNestLevel = wasmExports.NewGUCNestLevel)(), _AtEOXact_GUC = Module._AtEOXact_GUC = (e, t) => (_AtEOXact_GUC = Module._AtEOXact_GUC = wasmExports.AtEOXact_GUC)(e, t), _parse_int = Module._parse_int = (e, t, r2, a2) => (_parse_int = Module._parse_int = wasmExports.parse_int)(e, t, r2, a2), _strtod = Module._strtod = (e, t) => (_strtod = Module._strtod = wasmExports.strtod)(e, t), _parse_real = Module._parse_real = (e, t, r2, a2) => (_parse_real = Module._parse_real = wasmExports.parse_real)(e, t, r2, a2), _DefineCustomBoolVariable = Module._DefineCustomBoolVariable = (e, t, r2, a2, o4, s4, l4, n3, _3, m4) => (_DefineCustomBoolVariable = Module._DefineCustomBoolVariable = wasmExports.DefineCustomBoolVariable)(e, t, r2, a2, o4, s4, l4, n3, _3, m4), _DefineCustomIntVariable = Module._DefineCustomIntVariable = (e, t, r2, a2, o4, s4, l4, n3, _3, m4, p3, d2) => (_DefineCustomIntVariable = Module._DefineCustomIntVariable = wasmExports.DefineCustomIntVariable)(e, t, r2, a2, o4, s4, l4, n3, _3, m4, p3, d2), _DefineCustomRealVariable = Module._DefineCustomRealVariable = (e, t, r2, a2, o4, s4, l4, n3, _3, m4, p3, d2) => (_DefineCustomRealVariable = Module._DefineCustomRealVariable = wasmExports.DefineCustomRealVariable)(e, t, r2, a2, o4, s4, l4, n3, _3, m4, p3, d2), _DefineCustomStringVariable = Module._DefineCustomStringVariable = (e, t, r2, a2, o4, s4, l4, n3, _3, m4) => (_DefineCustomStringVariable = Module._DefineCustomStringVariable = wasmExports.DefineCustomStringVariable)(e, t, r2, a2, o4, s4, l4, n3, _3, m4), _DefineCustomEnumVariable = Module._DefineCustomEnumVariable = (e, t, r2, a2, o4, s4, l4, n3, _3, m4, p3) => (_DefineCustomEnumVariable = Module._DefineCustomEnumVariable = wasmExports.DefineCustomEnumVariable)(e, t, r2, a2, o4, s4, l4, n3, _3, m4, p3), _MarkGUCPrefixReserved = Module._MarkGUCPrefixReserved = (e) => (_MarkGUCPrefixReserved = Module._MarkGUCPrefixReserved = wasmExports.MarkGUCPrefixReserved)(e), _strcspn = Module._strcspn = (e, t) => (_strcspn = Module._strcspn = wasmExports.strcspn)(e, t), _BlockSampler_Init = Module._BlockSampler_Init = (e, t, r2, a2) => (_BlockSampler_Init = Module._BlockSampler_Init = wasmExports.BlockSampler_Init)(e, t, r2, a2), _sampler_random_init_state = Module._sampler_random_init_state = (e, t) => (_sampler_random_init_state = Module._sampler_random_init_state = wasmExports.sampler_random_init_state)(e, t), _BlockSampler_HasMore = Module._BlockSampler_HasMore = (e) => (_BlockSampler_HasMore = Module._BlockSampler_HasMore = wasmExports.BlockSampler_HasMore)(e), _BlockSampler_Next = Module._BlockSampler_Next = (e) => (_BlockSampler_Next = Module._BlockSampler_Next = wasmExports.BlockSampler_Next)(e), _sampler_random_fract = Module._sampler_random_fract = (e) => (_sampler_random_fract = Module._sampler_random_fract = wasmExports.sampler_random_fract)(e), _reservoir_init_selection_state = Module._reservoir_init_selection_state = (e, t) => (_reservoir_init_selection_state = Module._reservoir_init_selection_state = wasmExports.reservoir_init_selection_state)(e, t), _reservoir_get_next_S = Module._reservoir_get_next_S = (e, t, r2) => (_reservoir_get_next_S = Module._reservoir_get_next_S = wasmExports.reservoir_get_next_S)(e, t, r2), _canonicalize_path = Module._canonicalize_path = (e) => (_canonicalize_path = Module._canonicalize_path = wasmExports.canonicalize_path)(e), __bt_mkscankey = Module.__bt_mkscankey = (e, t) => (__bt_mkscankey = Module.__bt_mkscankey = wasmExports._bt_mkscankey)(e, t), _nocache_index_getattr = Module._nocache_index_getattr = (e, t, r2) => (_nocache_index_getattr = Module._nocache_index_getattr = wasmExports.nocache_index_getattr)(e, t, r2), _tuplesort_estimate_shared = Module._tuplesort_estimate_shared = (e) => (_tuplesort_estimate_shared = Module._tuplesort_estimate_shared = wasmExports.tuplesort_estimate_shared)(e), _tuplesort_initialize_shared = Module._tuplesort_initialize_shared = (e, t, r2) => (_tuplesort_initialize_shared = Module._tuplesort_initialize_shared = wasmExports.tuplesort_initialize_shared)(e, t, r2), _tuplesort_attach_shared = Module._tuplesort_attach_shared = (e, t) => (_tuplesort_attach_shared = Module._tuplesort_attach_shared = wasmExports.tuplesort_attach_shared)(e, t), _GetCurrentTransactionNestLevel = Module._GetCurrentTransactionNestLevel = () => (_GetCurrentTransactionNestLevel = Module._GetCurrentTransactionNestLevel = wasmExports.GetCurrentTransactionNestLevel)(), _in_error_recursion_trouble = Module._in_error_recursion_trouble = () => (_in_error_recursion_trouble = Module._in_error_recursion_trouble = wasmExports.in_error_recursion_trouble)(), _strrchr = Module._strrchr = (e, t) => (_strrchr = Module._strrchr = wasmExports.strrchr)(e, t), _errhidestmt = Module._errhidestmt = (e) => (_errhidestmt = Module._errhidestmt = wasmExports.errhidestmt)(e), _err_generic_string = Module._err_generic_string = (e, t) => (_err_generic_string = Module._err_generic_string = wasmExports.err_generic_string)(e, t), _getinternalerrposition = Module._getinternalerrposition = () => (_getinternalerrposition = Module._getinternalerrposition = wasmExports.getinternalerrposition)(), _GetErrorContextStack = Module._GetErrorContextStack = () => (_GetErrorContextStack = Module._GetErrorContextStack = wasmExports.GetErrorContextStack)(), _SplitIdentifierString = Module._SplitIdentifierString = (e, t, r2) => (_SplitIdentifierString = Module._SplitIdentifierString = wasmExports.SplitIdentifierString)(e, t, r2), _appendStringInfoSpaces = Module._appendStringInfoSpaces = (e, t) => (_appendStringInfoSpaces = Module._appendStringInfoSpaces = wasmExports.appendStringInfoSpaces)(e, t), _unpack_sql_state = Module._unpack_sql_state = (e) => (_unpack_sql_state = Module._unpack_sql_state = wasmExports.unpack_sql_state)(e), _CreateTupleDescCopyConstr = Module._CreateTupleDescCopyConstr = (e) => (_CreateTupleDescCopyConstr = Module._CreateTupleDescCopyConstr = wasmExports.CreateTupleDescCopyConstr)(e), _CachedPlanAllowsSimpleValidityCheck = Module._CachedPlanAllowsSimpleValidityCheck = (e, t, r2) => (_CachedPlanAllowsSimpleValidityCheck = Module._CachedPlanAllowsSimpleValidityCheck = wasmExports.CachedPlanAllowsSimpleValidityCheck)(e, t, r2), _CachedPlanIsSimplyValid = Module._CachedPlanIsSimplyValid = (e, t, r2) => (_CachedPlanIsSimplyValid = Module._CachedPlanIsSimplyValid = wasmExports.CachedPlanIsSimplyValid)(e, t, r2), _GetCachedExpression = Module._GetCachedExpression = (e) => (_GetCachedExpression = Module._GetCachedExpression = wasmExports.GetCachedExpression)(e), _FreeCachedExpression = Module._FreeCachedExpression = (e) => (_FreeCachedExpression = Module._FreeCachedExpression = wasmExports.FreeCachedExpression)(e), _MemoryContextDeleteChildren = Module._MemoryContextDeleteChildren = (e) => (_MemoryContextDeleteChildren = Module._MemoryContextDeleteChildren = wasmExports.MemoryContextDeleteChildren)(e), _is_publishable_relation = Module._is_publishable_relation = (e) => (_is_publishable_relation = Module._is_publishable_relation = wasmExports.is_publishable_relation)(e), _GetRelationPublications = Module._GetRelationPublications = (e) => (_GetRelationPublications = Module._GetRelationPublications = wasmExports.GetRelationPublications)(e), _GetSchemaPublications = Module._GetSchemaPublications = (e) => (_GetSchemaPublications = Module._GetSchemaPublications = wasmExports.GetSchemaPublications)(e), _index_getprocid = Module._index_getprocid = (e, t, r2) => (_index_getprocid = Module._index_getprocid = wasmExports.index_getprocid)(e, t, r2), _get_rel_relispartition = Module._get_rel_relispartition = (e) => (_get_rel_relispartition = Module._get_rel_relispartition = wasmExports.get_rel_relispartition)(e), _get_func_namespace = Module._get_func_namespace = (e) => (_get_func_namespace = Module._get_func_namespace = wasmExports.get_func_namespace)(e), _get_typsubscript = Module._get_typsubscript = (e, t) => (_get_typsubscript = Module._get_typsubscript = wasmExports.get_typsubscript)(e, t), _get_namespace_name_or_temp = Module._get_namespace_name_or_temp = (e) => (_get_namespace_name_or_temp = Module._get_namespace_name_or_temp = wasmExports.get_namespace_name_or_temp)(e), _texteq = Module._texteq = (e) => (_texteq = Module._texteq = wasmExports.texteq)(e), _GetUserIdAndSecContext = Module._GetUserIdAndSecContext = (e, t) => (_GetUserIdAndSecContext = Module._GetUserIdAndSecContext = wasmExports.GetUserIdAndSecContext)(e, t), _SetUserIdAndSecContext = Module._SetUserIdAndSecContext = (e, t) => (_SetUserIdAndSecContext = Module._SetUserIdAndSecContext = wasmExports.SetUserIdAndSecContext)(e, t), _DirectFunctionCall5Coll = Module._DirectFunctionCall5Coll = (e, t, r2, a2, o4, s4, l4) => (_DirectFunctionCall5Coll = Module._DirectFunctionCall5Coll = wasmExports.DirectFunctionCall5Coll)(e, t, r2, a2, o4, s4, l4), _CallerFInfoFunctionCall2 = Module._CallerFInfoFunctionCall2 = (e, t, r2, a2, o4) => (_CallerFInfoFunctionCall2 = Module._CallerFInfoFunctionCall2 = wasmExports.CallerFInfoFunctionCall2)(e, t, r2, a2, o4), _FunctionCall0Coll = Module._FunctionCall0Coll = (e, t) => (_FunctionCall0Coll = Module._FunctionCall0Coll = wasmExports.FunctionCall0Coll)(e, t), _OutputFunctionCall = Module._OutputFunctionCall = (e, t) => (_OutputFunctionCall = Module._OutputFunctionCall = wasmExports.OutputFunctionCall)(e, t), _get_fn_expr_rettype = Module._get_fn_expr_rettype = (e) => (_get_fn_expr_rettype = Module._get_fn_expr_rettype = wasmExports.get_fn_expr_rettype)(e), _has_fn_opclass_options = Module._has_fn_opclass_options = (e) => (_has_fn_opclass_options = Module._has_fn_opclass_options = wasmExports.has_fn_opclass_options)(e), _get_fn_opclass_options = Module._get_fn_opclass_options = (e) => (_get_fn_opclass_options = Module._get_fn_opclass_options = wasmExports.get_fn_opclass_options)(e), _CheckFunctionValidatorAccess = Module._CheckFunctionValidatorAccess = (e, t) => (_CheckFunctionValidatorAccess = Module._CheckFunctionValidatorAccess = wasmExports.CheckFunctionValidatorAccess)(e, t), _resolve_polymorphic_argtypes = Module._resolve_polymorphic_argtypes = (e, t, r2, a2) => (_resolve_polymorphic_argtypes = Module._resolve_polymorphic_argtypes = wasmExports.resolve_polymorphic_argtypes)(e, t, r2, a2), _get_func_arg_info = Module._get_func_arg_info = (e, t, r2, a2) => (_get_func_arg_info = Module._get_func_arg_info = wasmExports.get_func_arg_info)(e, t, r2, a2), _dlsym = Module._dlsym = (e, t) => (_dlsym = Module._dlsym = wasmExports.dlsym)(e, t), _dlopen = Module._dlopen = (e, t) => (_dlopen = Module._dlopen = wasmExports.dlopen)(e, t), _dlerror = Module._dlerror = () => (_dlerror = Module._dlerror = wasmExports.dlerror)(), _dlclose = Module._dlclose = (e) => (_dlclose = Module._dlclose = wasmExports.dlclose)(e), _find_rendezvous_variable = Module._find_rendezvous_variable = (e) => (_find_rendezvous_variable = Module._find_rendezvous_variable = wasmExports.find_rendezvous_variable)(e), _fscanf = Module._fscanf = (e, t, r2) => (_fscanf = Module._fscanf = wasmExports.fscanf)(e, t, r2), _strlcat = Module._strlcat = (e, t, r2) => (_strlcat = Module._strlcat = wasmExports.strlcat)(e, t, r2), _pg_bindtextdomain = Module._pg_bindtextdomain = (e) => (_pg_bindtextdomain = Module._pg_bindtextdomain = wasmExports.pg_bindtextdomain)(e), _pg_do_encoding_conversion = Module._pg_do_encoding_conversion = (e, t, r2, a2) => (_pg_do_encoding_conversion = Module._pg_do_encoding_conversion = wasmExports.pg_do_encoding_conversion)(e, t, r2, a2), _report_invalid_encoding = Module._report_invalid_encoding = (e, t, r2) => (_report_invalid_encoding = Module._report_invalid_encoding = wasmExports.report_invalid_encoding)(e, t, r2), _pg_encoding_to_char_private = Module._pg_encoding_to_char_private = (e) => (_pg_encoding_to_char_private = Module._pg_encoding_to_char_private = wasmExports.pg_encoding_to_char_private)(e), _MemoryContextAllocHuge = Module._MemoryContextAllocHuge = (e, t) => (_MemoryContextAllocHuge = Module._MemoryContextAllocHuge = wasmExports.MemoryContextAllocHuge)(e, t), _namein = Module._namein = (e) => (_namein = Module._namein = wasmExports.namein)(e), _pg_char_to_encoding_private = Module._pg_char_to_encoding_private = (e) => (_pg_char_to_encoding_private = Module._pg_char_to_encoding_private = wasmExports.pg_char_to_encoding_private)(e), _pg_encoding_max_length = Module._pg_encoding_max_length = (e) => (_pg_encoding_max_length = Module._pg_encoding_max_length = wasmExports.pg_encoding_max_length)(e), _pg_server_to_any = Module._pg_server_to_any = (e, t, r2) => (_pg_server_to_any = Module._pg_server_to_any = wasmExports.pg_server_to_any)(e, t, r2), _pg_utf_mblen = Module._pg_utf_mblen = (e) => (_pg_utf_mblen = Module._pg_utf_mblen = wasmExports.pg_utf_mblen)(e), _pg_wchar2mb_with_len = Module._pg_wchar2mb_with_len = (e, t, r2) => (_pg_wchar2mb_with_len = Module._pg_wchar2mb_with_len = wasmExports.pg_wchar2mb_with_len)(e, t, r2), _pg_encoding_mblen = Module._pg_encoding_mblen = (e, t) => (_pg_encoding_mblen = Module._pg_encoding_mblen = wasmExports.pg_encoding_mblen)(e, t), _check_encoding_conversion_args = Module._check_encoding_conversion_args = (e, t, r2, a2, o4) => (_check_encoding_conversion_args = Module._check_encoding_conversion_args = wasmExports.check_encoding_conversion_args)(e, t, r2, a2, o4), _report_untranslatable_char = Module._report_untranslatable_char = (e, t, r2, a2) => (_report_untranslatable_char = Module._report_untranslatable_char = wasmExports.report_untranslatable_char)(e, t, r2, a2), _local2local = Module._local2local = (e, t, r2, a2, o4, s4, l4) => (_local2local = Module._local2local = wasmExports.local2local)(e, t, r2, a2, o4, s4, l4), _latin2mic = Module._latin2mic = (e, t, r2, a2, o4, s4) => (_latin2mic = Module._latin2mic = wasmExports.latin2mic)(e, t, r2, a2, o4, s4), _mic2latin = Module._mic2latin = (e, t, r2, a2, o4, s4) => (_mic2latin = Module._mic2latin = wasmExports.mic2latin)(e, t, r2, a2, o4, s4), _latin2mic_with_table = Module._latin2mic_with_table = (e, t, r2, a2, o4, s4, l4) => (_latin2mic_with_table = Module._latin2mic_with_table = wasmExports.latin2mic_with_table)(e, t, r2, a2, o4, s4, l4), _mic2latin_with_table = Module._mic2latin_with_table = (e, t, r2, a2, o4, s4, l4) => (_mic2latin_with_table = Module._mic2latin_with_table = wasmExports.mic2latin_with_table)(e, t, r2, a2, o4, s4, l4), _pg_encoding_verifymbchar = Module._pg_encoding_verifymbchar = (e, t, r2) => (_pg_encoding_verifymbchar = Module._pg_encoding_verifymbchar = wasmExports.pg_encoding_verifymbchar)(e, t, r2), _float_overflow_error = Module._float_overflow_error = () => (_float_overflow_error = Module._float_overflow_error = wasmExports.float_overflow_error)(), _float_underflow_error = Module._float_underflow_error = () => (_float_underflow_error = Module._float_underflow_error = wasmExports.float_underflow_error)(), _float4in_internal = Module._float4in_internal = (e, t, r2, a2, o4) => (_float4in_internal = Module._float4in_internal = wasmExports.float4in_internal)(e, t, r2, a2, o4), _strtof = Module._strtof = (e, t) => (_strtof = Module._strtof = wasmExports.strtof)(e, t), _float_to_shortest_decimal_buf = Module._float_to_shortest_decimal_buf = (e, t) => (_float_to_shortest_decimal_buf = Module._float_to_shortest_decimal_buf = wasmExports.float_to_shortest_decimal_buf)(e, t), _float8in_internal = Module._float8in_internal = (e, t, r2, a2, o4) => (_float8in_internal = Module._float8in_internal = wasmExports.float8in_internal)(e, t, r2, a2, o4), _float8out_internal = Module._float8out_internal = (e) => (_float8out_internal = Module._float8out_internal = wasmExports.float8out_internal)(e), _btfloat4cmp = Module._btfloat4cmp = (e) => (_btfloat4cmp = Module._btfloat4cmp = wasmExports.btfloat4cmp)(e), _btfloat8cmp = Module._btfloat8cmp = (e) => (_btfloat8cmp = Module._btfloat8cmp = wasmExports.btfloat8cmp)(e), _pow = Module._pow = (e, t) => (_pow = Module._pow = wasmExports.pow)(e, t), _log10 = Module._log10 = (e) => (_log10 = Module._log10 = wasmExports.log10)(e), _acos = Module._acos = (e) => (_acos = Module._acos = wasmExports.acos)(e), _asin = Module._asin = (e) => (_asin = Module._asin = wasmExports.asin)(e), _cos = Module._cos = (e) => (_cos = Module._cos = wasmExports.cos)(e), _sin = Module._sin = (e) => (_sin = Module._sin = wasmExports.sin)(e), _fmod = Module._fmod = (e, t) => (_fmod = Module._fmod = wasmExports.fmod)(e, t), _construct_array = Module._construct_array = (e, t, r2, a2, o4, s4) => (_construct_array = Module._construct_array = wasmExports.construct_array)(e, t, r2, a2, o4, s4), _try_relation_open = Module._try_relation_open = (e, t) => (_try_relation_open = Module._try_relation_open = wasmExports.try_relation_open)(e, t), _forkname_to_number = Module._forkname_to_number = (e) => (_forkname_to_number = Module._forkname_to_number = wasmExports.forkname_to_number)(e), _numeric_lt = Module._numeric_lt = (e) => (_numeric_lt = Module._numeric_lt = wasmExports.numeric_lt)(e), _int64_to_numeric = Module._int64_to_numeric = (e) => (_int64_to_numeric = Module._int64_to_numeric = wasmExports.int64_to_numeric)(e), _numeric_sub = Module._numeric_sub = (e) => (_numeric_sub = Module._numeric_sub = wasmExports.numeric_sub)(e), _numeric_ge = Module._numeric_ge = (e) => (_numeric_ge = Module._numeric_ge = wasmExports.numeric_ge)(e), _inet_in = Module._inet_in = (e) => (_inet_in = Module._inet_in = wasmExports.inet_in)(e), _format_operator = Module._format_operator = (e) => (_format_operator = Module._format_operator = wasmExports.format_operator)(e), _RelationIsVisible = Module._RelationIsVisible = (e) => (_RelationIsVisible = Module._RelationIsVisible = wasmExports.RelationIsVisible)(e), _pg_get_indexdef_columns_extended = Module._pg_get_indexdef_columns_extended = (e, t) => (_pg_get_indexdef_columns_extended = Module._pg_get_indexdef_columns_extended = wasmExports.pg_get_indexdef_columns_extended)(e, t), _accumArrayResult = Module._accumArrayResult = (e, t, r2, a2, o4) => (_accumArrayResult = Module._accumArrayResult = wasmExports.accumArrayResult)(e, t, r2, a2, o4), _makeArrayResult = Module._makeArrayResult = (e, t) => (_makeArrayResult = Module._makeArrayResult = wasmExports.makeArrayResult)(e, t), _init_local_reloptions = Module._init_local_reloptions = (e, t) => (_init_local_reloptions = Module._init_local_reloptions = wasmExports.init_local_reloptions)(e, t), _add_local_int_reloption = Module._add_local_int_reloption = (e, t, r2, a2, o4, s4, l4) => (_add_local_int_reloption = Module._add_local_int_reloption = wasmExports.add_local_int_reloption)(e, t, r2, a2, o4, s4, l4), _pg_inet_net_ntop = Module._pg_inet_net_ntop = (e, t, r2, a2, o4) => (_pg_inet_net_ntop = Module._pg_inet_net_ntop = wasmExports.pg_inet_net_ntop)(e, t, r2, a2, o4), _network_cmp = Module._network_cmp = (e) => (_network_cmp = Module._network_cmp = wasmExports.network_cmp)(e), _convert_network_to_scalar = Module._convert_network_to_scalar = (e, t, r2) => (_convert_network_to_scalar = Module._convert_network_to_scalar = wasmExports.convert_network_to_scalar)(e, t, r2), _JsonbValueToJsonb = Module._JsonbValueToJsonb = (e) => (_JsonbValueToJsonb = Module._JsonbValueToJsonb = wasmExports.JsonbValueToJsonb)(e), _pushJsonbValue = Module._pushJsonbValue = (e, t, r2) => (_pushJsonbValue = Module._pushJsonbValue = wasmExports.pushJsonbValue)(e, t, r2), _numeric_cmp = Module._numeric_cmp = (e) => (_numeric_cmp = Module._numeric_cmp = wasmExports.numeric_cmp)(e), _timetz_cmp = Module._timetz_cmp = (e) => (_timetz_cmp = Module._timetz_cmp = wasmExports.timetz_cmp)(e), _date_cmp = Module._date_cmp = (e) => (_date_cmp = Module._date_cmp = wasmExports.date_cmp)(e), _time_cmp = Module._time_cmp = (e) => (_time_cmp = Module._time_cmp = wasmExports.time_cmp)(e), _timestamp_cmp = Module._timestamp_cmp = (e) => (_timestamp_cmp = Module._timestamp_cmp = wasmExports.timestamp_cmp)(e), _domain_check = Module._domain_check = (e, t, r2, a2, o4) => (_domain_check = Module._domain_check = wasmExports.domain_check)(e, t, r2, a2, o4), _initArrayResult = Module._initArrayResult = (e, t, r2) => (_initArrayResult = Module._initArrayResult = wasmExports.initArrayResult)(e, t, r2), _path_is_prefix_of_path = Module._path_is_prefix_of_path = (e, t) => (_path_is_prefix_of_path = Module._path_is_prefix_of_path = wasmExports.path_is_prefix_of_path)(e, t), _path_is_relative_and_below_cwd = Module._path_is_relative_and_below_cwd = (e) => (_path_is_relative_and_below_cwd = Module._path_is_relative_and_below_cwd = wasmExports.path_is_relative_and_below_cwd)(e), _ArrayGetIntegerTypmods = Module._ArrayGetIntegerTypmods = (e, t) => (_ArrayGetIntegerTypmods = Module._ArrayGetIntegerTypmods = wasmExports.ArrayGetIntegerTypmods)(e, t), _bpchareq = Module._bpchareq = (e) => (_bpchareq = Module._bpchareq = wasmExports.bpchareq)(e), _varstr_cmp = Module._varstr_cmp = (e, t, r2, a2, o4) => (_varstr_cmp = Module._varstr_cmp = wasmExports.varstr_cmp)(e, t, r2, a2, o4), _bpcharlt = Module._bpcharlt = (e) => (_bpcharlt = Module._bpcharlt = wasmExports.bpcharlt)(e), _bpcharle = Module._bpcharle = (e) => (_bpcharle = Module._bpcharle = wasmExports.bpcharle)(e), _bpchargt = Module._bpchargt = (e) => (_bpchargt = Module._bpchargt = wasmExports.bpchargt)(e), _bpcharge = Module._bpcharge = (e) => (_bpcharge = Module._bpcharge = wasmExports.bpcharge)(e), _bpcharcmp = Module._bpcharcmp = (e) => (_bpcharcmp = Module._bpcharcmp = wasmExports.bpcharcmp)(e), _current_query = Module._current_query = (e) => (_current_query = Module._current_query = wasmExports.current_query)(e), _str_tolower = Module._str_tolower = (e, t, r2) => (_str_tolower = Module._str_tolower = wasmExports.str_tolower)(e, t, r2), _TransferExpandedObject = Module._TransferExpandedObject = (e, t) => (_TransferExpandedObject = Module._TransferExpandedObject = wasmExports.TransferExpandedObject)(e, t), _macaddr_cmp = Module._macaddr_cmp = (e) => (_macaddr_cmp = Module._macaddr_cmp = wasmExports.macaddr_cmp)(e), _macaddr_lt = Module._macaddr_lt = (e) => (_macaddr_lt = Module._macaddr_lt = wasmExports.macaddr_lt)(e), _macaddr_le = Module._macaddr_le = (e) => (_macaddr_le = Module._macaddr_le = wasmExports.macaddr_le)(e), _macaddr_eq = Module._macaddr_eq = (e) => (_macaddr_eq = Module._macaddr_eq = wasmExports.macaddr_eq)(e), _macaddr_ge = Module._macaddr_ge = (e) => (_macaddr_ge = Module._macaddr_ge = wasmExports.macaddr_ge)(e), _macaddr_gt = Module._macaddr_gt = (e) => (_macaddr_gt = Module._macaddr_gt = wasmExports.macaddr_gt)(e), _quote_ident = Module._quote_ident = (e) => (_quote_ident = Module._quote_ident = wasmExports.quote_ident)(e), _timestamp_in = Module._timestamp_in = (e) => (_timestamp_in = Module._timestamp_in = wasmExports.timestamp_in)(e), _ParseDateTime = Module._ParseDateTime = (e, t, r2, a2, o4, s4, l4) => (_ParseDateTime = Module._ParseDateTime = wasmExports.ParseDateTime)(e, t, r2, a2, o4, s4, l4), _DecodeDateTime = Module._DecodeDateTime = (e, t, r2, a2, o4, s4, l4, n3) => (_DecodeDateTime = Module._DecodeDateTime = wasmExports.DecodeDateTime)(e, t, r2, a2, o4, s4, l4, n3), ___multi3 = Module.___multi3 = (e, t, r2, a2, o4) => (___multi3 = Module.___multi3 = wasmExports.__multi3)(e, t, r2, a2, o4), _timestamptz_in = Module._timestamptz_in = (e) => (_timestamptz_in = Module._timestamptz_in = wasmExports.timestamptz_in)(e), _timestamp_eq = Module._timestamp_eq = (e) => (_timestamp_eq = Module._timestamp_eq = wasmExports.timestamp_eq)(e), _timestamp_lt = Module._timestamp_lt = (e) => (_timestamp_lt = Module._timestamp_lt = wasmExports.timestamp_lt)(e), _timestamp_gt = Module._timestamp_gt = (e) => (_timestamp_gt = Module._timestamp_gt = wasmExports.timestamp_gt)(e), _timestamp_le = Module._timestamp_le = (e) => (_timestamp_le = Module._timestamp_le = wasmExports.timestamp_le)(e), _timestamp_ge = Module._timestamp_ge = (e) => (_timestamp_ge = Module._timestamp_ge = wasmExports.timestamp_ge)(e), _interval_eq = Module._interval_eq = (e) => (_interval_eq = Module._interval_eq = wasmExports.interval_eq)(e), _interval_lt = Module._interval_lt = (e) => (_interval_lt = Module._interval_lt = wasmExports.interval_lt)(e), _interval_gt = Module._interval_gt = (e) => (_interval_gt = Module._interval_gt = wasmExports.interval_gt)(e), _interval_le = Module._interval_le = (e) => (_interval_le = Module._interval_le = wasmExports.interval_le)(e), _interval_ge = Module._interval_ge = (e) => (_interval_ge = Module._interval_ge = wasmExports.interval_ge)(e), _interval_cmp = Module._interval_cmp = (e) => (_interval_cmp = Module._interval_cmp = wasmExports.interval_cmp)(e), _timestamp_mi = Module._timestamp_mi = (e) => (_timestamp_mi = Module._timestamp_mi = wasmExports.timestamp_mi)(e), _interval_um = Module._interval_um = (e) => (_interval_um = Module._interval_um = wasmExports.interval_um)(e), _interval_mi = Module._interval_mi = (e) => (_interval_mi = Module._interval_mi = wasmExports.interval_mi)(e), _IsValidJsonNumber = Module._IsValidJsonNumber = (e, t) => (_IsValidJsonNumber = Module._IsValidJsonNumber = wasmExports.IsValidJsonNumber)(e, t), _btnamecmp = Module._btnamecmp = (e) => (_btnamecmp = Module._btnamecmp = wasmExports.btnamecmp)(e), _strncpy = Module._strncpy = (e, t, r2) => (_strncpy = Module._strncpy = wasmExports.strncpy)(e, t, r2), _expand_array = Module._expand_array = (e, t, r2) => (_expand_array = Module._expand_array = wasmExports.expand_array)(e, t, r2), _pg_get_encoding_from_locale = Module._pg_get_encoding_from_locale = (e, t) => (_pg_get_encoding_from_locale = Module._pg_get_encoding_from_locale = wasmExports.pg_get_encoding_from_locale)(e, t), _localtime = Module._localtime = (e) => (_localtime = Module._localtime = wasmExports.localtime)(e), _strftime = Module._strftime = (e, t, r2, a2) => (_strftime = Module._strftime = wasmExports.strftime)(e, t, r2, a2), _numeric_is_nan = Module._numeric_is_nan = (e) => (_numeric_is_nan = Module._numeric_is_nan = wasmExports.numeric_is_nan)(e), _numeric_eq = Module._numeric_eq = (e) => (_numeric_eq = Module._numeric_eq = wasmExports.numeric_eq)(e), _numeric_gt = Module._numeric_gt = (e) => (_numeric_gt = Module._numeric_gt = wasmExports.numeric_gt)(e), _numeric_le = Module._numeric_le = (e) => (_numeric_le = Module._numeric_le = wasmExports.numeric_le)(e), _numeric_div = Module._numeric_div = (e) => (_numeric_div = Module._numeric_div = wasmExports.numeric_div)(e), _numeric_float8_no_overflow = Module._numeric_float8_no_overflow = (e) => (_numeric_float8_no_overflow = Module._numeric_float8_no_overflow = wasmExports.numeric_float8_no_overflow)(e), _numeric_float4 = Module._numeric_float4 = (e) => (_numeric_float4 = Module._numeric_float4 = wasmExports.numeric_float4)(e), _date_eq = Module._date_eq = (e) => (_date_eq = Module._date_eq = wasmExports.date_eq)(e), _date_lt = Module._date_lt = (e) => (_date_lt = Module._date_lt = wasmExports.date_lt)(e), _date_le = Module._date_le = (e) => (_date_le = Module._date_le = wasmExports.date_le)(e), _date_gt = Module._date_gt = (e) => (_date_gt = Module._date_gt = wasmExports.date_gt)(e), _date_ge = Module._date_ge = (e) => (_date_ge = Module._date_ge = wasmExports.date_ge)(e), _date_mi = Module._date_mi = (e) => (_date_mi = Module._date_mi = wasmExports.date_mi)(e), _time_eq = Module._time_eq = (e) => (_time_eq = Module._time_eq = wasmExports.time_eq)(e), _time_lt = Module._time_lt = (e) => (_time_lt = Module._time_lt = wasmExports.time_lt)(e), _time_le = Module._time_le = (e) => (_time_le = Module._time_le = wasmExports.time_le)(e), _time_gt = Module._time_gt = (e) => (_time_gt = Module._time_gt = wasmExports.time_gt)(e), _time_ge = Module._time_ge = (e) => (_time_ge = Module._time_ge = wasmExports.time_ge)(e), _time_mi_time = Module._time_mi_time = (e) => (_time_mi_time = Module._time_mi_time = wasmExports.time_mi_time)(e), _get_extension_oid = Module._get_extension_oid = (e, t) => (_get_extension_oid = Module._get_extension_oid = wasmExports.get_extension_oid)(e, t), _pg_ltoa = Module._pg_ltoa = (e, t) => (_pg_ltoa = Module._pg_ltoa = wasmExports.pg_ltoa)(e, t), _varbit_in = Module._varbit_in = (e) => (_varbit_in = Module._varbit_in = wasmExports.varbit_in)(e), _biteq = Module._biteq = (e) => (_biteq = Module._biteq = wasmExports.biteq)(e), _bitlt = Module._bitlt = (e) => (_bitlt = Module._bitlt = wasmExports.bitlt)(e), _bitle = Module._bitle = (e) => (_bitle = Module._bitle = wasmExports.bitle)(e), _bitgt = Module._bitgt = (e) => (_bitgt = Module._bitgt = wasmExports.bitgt)(e), _bitge = Module._bitge = (e) => (_bitge = Module._bitge = wasmExports.bitge)(e), _bitcmp = Module._bitcmp = (e) => (_bitcmp = Module._bitcmp = wasmExports.bitcmp)(e), _tidin = Module._tidin = (e) => (_tidin = Module._tidin = wasmExports.tidin)(e), _tidout = Module._tidout = (e) => (_tidout = Module._tidout = wasmExports.tidout)(e), _cash_cmp = Module._cash_cmp = (e) => (_cash_cmp = Module._cash_cmp = wasmExports.cash_cmp)(e), _arraycontsel = Module._arraycontsel = (e) => (_arraycontsel = Module._arraycontsel = wasmExports.arraycontsel)(e), _arraycontjoinsel = Module._arraycontjoinsel = (e) => (_arraycontjoinsel = Module._arraycontjoinsel = wasmExports.arraycontjoinsel)(e), _text_lt = Module._text_lt = (e) => (_text_lt = Module._text_lt = wasmExports.text_lt)(e), _text_le = Module._text_le = (e) => (_text_le = Module._text_le = wasmExports.text_le)(e), _text_gt = Module._text_gt = (e) => (_text_gt = Module._text_gt = wasmExports.text_gt)(e), _text_ge = Module._text_ge = (e) => (_text_ge = Module._text_ge = wasmExports.text_ge)(e), _bttextcmp = Module._bttextcmp = (e) => (_bttextcmp = Module._bttextcmp = wasmExports.bttextcmp)(e), _byteaeq = Module._byteaeq = (e) => (_byteaeq = Module._byteaeq = wasmExports.byteaeq)(e), _bytealt = Module._bytealt = (e) => (_bytealt = Module._bytealt = wasmExports.bytealt)(e), _byteale = Module._byteale = (e) => (_byteale = Module._byteale = wasmExports.byteale)(e), _byteagt = Module._byteagt = (e) => (_byteagt = Module._byteagt = wasmExports.byteagt)(e), _byteage = Module._byteage = (e) => (_byteage = Module._byteage = wasmExports.byteage)(e), _byteacmp = Module._byteacmp = (e) => (_byteacmp = Module._byteacmp = wasmExports.byteacmp)(e), _to_hex32 = Module._to_hex32 = (e) => (_to_hex32 = Module._to_hex32 = wasmExports.to_hex32)(e), _varstr_levenshtein = Module._varstr_levenshtein = (e, t, r2, a2, o4, s4, l4, n3) => (_varstr_levenshtein = Module._varstr_levenshtein = wasmExports.varstr_levenshtein)(e, t, r2, a2, o4, s4, l4, n3), _utf8_to_unicode = Module._utf8_to_unicode = (e) => (_utf8_to_unicode = Module._utf8_to_unicode = wasmExports.utf8_to_unicode)(e), _format_type_extended = Module._format_type_extended = (e, t, r2) => (_format_type_extended = Module._format_type_extended = wasmExports.format_type_extended)(e, t, r2), _array_create_iterator = Module._array_create_iterator = (e, t, r2) => (_array_create_iterator = Module._array_create_iterator = wasmExports.array_create_iterator)(e, t, r2), _array_iterate = Module._array_iterate = (e, t, r2) => (_array_iterate = Module._array_iterate = wasmExports.array_iterate)(e, t, r2), _make_expanded_record_from_typeid = Module._make_expanded_record_from_typeid = (e, t, r2) => (_make_expanded_record_from_typeid = Module._make_expanded_record_from_typeid = wasmExports.make_expanded_record_from_typeid)(e, t, r2), _make_expanded_record_from_tupdesc = Module._make_expanded_record_from_tupdesc = (e, t) => (_make_expanded_record_from_tupdesc = Module._make_expanded_record_from_tupdesc = wasmExports.make_expanded_record_from_tupdesc)(e, t), _make_expanded_record_from_exprecord = Module._make_expanded_record_from_exprecord = (e, t) => (_make_expanded_record_from_exprecord = Module._make_expanded_record_from_exprecord = wasmExports.make_expanded_record_from_exprecord)(e, t), _expanded_record_set_tuple = Module._expanded_record_set_tuple = (e, t, r2, a2) => (_expanded_record_set_tuple = Module._expanded_record_set_tuple = wasmExports.expanded_record_set_tuple)(e, t, r2, a2), _expanded_record_get_tuple = Module._expanded_record_get_tuple = (e) => (_expanded_record_get_tuple = Module._expanded_record_get_tuple = wasmExports.expanded_record_get_tuple)(e), _deconstruct_expanded_record = Module._deconstruct_expanded_record = (e) => (_deconstruct_expanded_record = Module._deconstruct_expanded_record = wasmExports.deconstruct_expanded_record)(e), _expanded_record_lookup_field = Module._expanded_record_lookup_field = (e, t, r2) => (_expanded_record_lookup_field = Module._expanded_record_lookup_field = wasmExports.expanded_record_lookup_field)(e, t, r2), _expanded_record_set_field_internal = Module._expanded_record_set_field_internal = (e, t, r2, a2, o4, s4) => (_expanded_record_set_field_internal = Module._expanded_record_set_field_internal = wasmExports.expanded_record_set_field_internal)(e, t, r2, a2, o4, s4), _expanded_record_set_fields = Module._expanded_record_set_fields = (e, t, r2, a2) => (_expanded_record_set_fields = Module._expanded_record_set_fields = wasmExports.expanded_record_set_fields)(e, t, r2, a2), _macaddr8_cmp = Module._macaddr8_cmp = (e) => (_macaddr8_cmp = Module._macaddr8_cmp = wasmExports.macaddr8_cmp)(e), _macaddr8_lt = Module._macaddr8_lt = (e) => (_macaddr8_lt = Module._macaddr8_lt = wasmExports.macaddr8_lt)(e), _macaddr8_le = Module._macaddr8_le = (e) => (_macaddr8_le = Module._macaddr8_le = wasmExports.macaddr8_le)(e), _macaddr8_eq = Module._macaddr8_eq = (e) => (_macaddr8_eq = Module._macaddr8_eq = wasmExports.macaddr8_eq)(e), _macaddr8_ge = Module._macaddr8_ge = (e) => (_macaddr8_ge = Module._macaddr8_ge = wasmExports.macaddr8_ge)(e), _macaddr8_gt = Module._macaddr8_gt = (e) => (_macaddr8_gt = Module._macaddr8_gt = wasmExports.macaddr8_gt)(e), _enum_lt = Module._enum_lt = (e) => (_enum_lt = Module._enum_lt = wasmExports.enum_lt)(e), _enum_le = Module._enum_le = (e) => (_enum_le = Module._enum_le = wasmExports.enum_le)(e), _enum_ge = Module._enum_ge = (e) => (_enum_ge = Module._enum_ge = wasmExports.enum_ge)(e), _enum_gt = Module._enum_gt = (e) => (_enum_gt = Module._enum_gt = wasmExports.enum_gt)(e), _enum_cmp = Module._enum_cmp = (e) => (_enum_cmp = Module._enum_cmp = wasmExports.enum_cmp)(e), _uuid_in = Module._uuid_in = (e) => (_uuid_in = Module._uuid_in = wasmExports.uuid_in)(e), _uuid_out = Module._uuid_out = (e) => (_uuid_out = Module._uuid_out = wasmExports.uuid_out)(e), _uuid_cmp = Module._uuid_cmp = (e) => (_uuid_cmp = Module._uuid_cmp = wasmExports.uuid_cmp)(e), _gen_random_uuid = Module._gen_random_uuid = (e) => (_gen_random_uuid = Module._gen_random_uuid = wasmExports.gen_random_uuid)(e), _generic_restriction_selectivity = Module._generic_restriction_selectivity = (e, t, r2, a2, o4, s4) => (_generic_restriction_selectivity = Module._generic_restriction_selectivity = wasmExports.generic_restriction_selectivity)(e, t, r2, a2, o4, s4), _genericcostestimate = Module._genericcostestimate = (e, t, r2, a2) => (_genericcostestimate = Module._genericcostestimate = wasmExports.genericcostestimate)(e, t, r2, a2), _pg_xml_init = Module._pg_xml_init = (e) => (_pg_xml_init = Module._pg_xml_init = wasmExports.pg_xml_init)(e), _xmlInitParser = Module._xmlInitParser = () => (_xmlInitParser = Module._xmlInitParser = wasmExports.xmlInitParser)(), _xml_ereport = Module._xml_ereport = (e, t, r2, a2) => (_xml_ereport = Module._xml_ereport = wasmExports.xml_ereport)(e, t, r2, a2), _pg_xml_done = Module._pg_xml_done = (e, t) => (_pg_xml_done = Module._pg_xml_done = wasmExports.pg_xml_done)(e, t), _xmlXPathNewContext = Module._xmlXPathNewContext = (e) => (_xmlXPathNewContext = Module._xmlXPathNewContext = wasmExports.xmlXPathNewContext)(e), _xmlXPathFreeContext = Module._xmlXPathFreeContext = (e) => (_xmlXPathFreeContext = Module._xmlXPathFreeContext = wasmExports.xmlXPathFreeContext)(e), _xmlFreeDoc = Module._xmlFreeDoc = (e) => (_xmlFreeDoc = Module._xmlFreeDoc = wasmExports.xmlFreeDoc)(e), _xmlXPathCompile = Module._xmlXPathCompile = (e) => (_xmlXPathCompile = Module._xmlXPathCompile = wasmExports.xmlXPathCompile)(e), _xmlXPathCompiledEval = Module._xmlXPathCompiledEval = (e, t) => (_xmlXPathCompiledEval = Module._xmlXPathCompiledEval = wasmExports.xmlXPathCompiledEval)(e, t), _xmlXPathFreeCompExpr = Module._xmlXPathFreeCompExpr = (e) => (_xmlXPathFreeCompExpr = Module._xmlXPathFreeCompExpr = wasmExports.xmlXPathFreeCompExpr)(e), _xmlStrdup = Module._xmlStrdup = (e) => (_xmlStrdup = Module._xmlStrdup = wasmExports.xmlStrdup)(e), _strnlen = Module._strnlen = (e, t) => (_strnlen = Module._strnlen = wasmExports.strnlen)(e, t), _xmlXPathCastNodeToString = Module._xmlXPathCastNodeToString = (e) => (_xmlXPathCastNodeToString = Module._xmlXPathCastNodeToString = wasmExports.xmlXPathCastNodeToString)(e), _heap_modify_tuple_by_cols = Module._heap_modify_tuple_by_cols = (e, t, r2, a2, o4, s4) => (_heap_modify_tuple_by_cols = Module._heap_modify_tuple_by_cols = wasmExports.heap_modify_tuple_by_cols)(e, t, r2, a2, o4, s4), _ResourceOwnerReleaseAllPlanCacheRefs = Module._ResourceOwnerReleaseAllPlanCacheRefs = (e) => (_ResourceOwnerReleaseAllPlanCacheRefs = Module._ResourceOwnerReleaseAllPlanCacheRefs = wasmExports.ResourceOwnerReleaseAllPlanCacheRefs)(e), _RegisterResourceReleaseCallback = Module._RegisterResourceReleaseCallback = (e, t) => (_RegisterResourceReleaseCallback = Module._RegisterResourceReleaseCallback = wasmExports.RegisterResourceReleaseCallback)(e, t), _PinPortal = Module._PinPortal = (e) => (_PinPortal = Module._PinPortal = wasmExports.PinPortal)(e), _UnpinPortal = Module._UnpinPortal = (e) => (_UnpinPortal = Module._UnpinPortal = wasmExports.UnpinPortal)(e), _btint2cmp = Module._btint2cmp = (e) => (_btint2cmp = Module._btint2cmp = wasmExports.btint2cmp)(e), _btint4cmp = Module._btint4cmp = (e) => (_btint4cmp = Module._btint4cmp = wasmExports.btint4cmp)(e), _btoidcmp = Module._btoidcmp = (e) => (_btoidcmp = Module._btoidcmp = wasmExports.btoidcmp)(e), _btcharcmp = Module._btcharcmp = (e) => (_btcharcmp = Module._btcharcmp = wasmExports.btcharcmp)(e), _btint8cmp = Module._btint8cmp = (e) => (_btint8cmp = Module._btint8cmp = wasmExports.btint8cmp)(e), _btboolcmp = Module._btboolcmp = (e) => (_btboolcmp = Module._btboolcmp = wasmExports.btboolcmp)(e), _GetPublicationByName = Module._GetPublicationByName = (e, t) => (_GetPublicationByName = Module._GetPublicationByName = wasmExports.GetPublicationByName)(e, t), _GetTopMostAncestorInPublication = Module._GetTopMostAncestorInPublication = (e, t, r2) => (_GetTopMostAncestorInPublication = Module._GetTopMostAncestorInPublication = wasmExports.GetTopMostAncestorInPublication)(e, t, r2), _pub_collist_to_bitmapset = Module._pub_collist_to_bitmapset = (e, t, r2) => (_pub_collist_to_bitmapset = Module._pub_collist_to_bitmapset = wasmExports.pub_collist_to_bitmapset)(e, t, r2), _getExtensionOfObject = Module._getExtensionOfObject = (e, t) => (_getExtensionOfObject = Module._getExtensionOfObject = wasmExports.getExtensionOfObject)(e, t), _visibilitymap_prepare_truncate = Module._visibilitymap_prepare_truncate = (e, t) => (_visibilitymap_prepare_truncate = Module._visibilitymap_prepare_truncate = wasmExports.visibilitymap_prepare_truncate)(e, t), _log_newpage_range = Module._log_newpage_range = (e, t, r2, a2, o4) => (_log_newpage_range = Module._log_newpage_range = wasmExports.log_newpage_range)(e, t, r2, a2, o4), _function_parse_error_transpose = Module._function_parse_error_transpose = (e) => (_function_parse_error_transpose = Module._function_parse_error_transpose = wasmExports.function_parse_error_transpose)(e), _IndexGetRelation = Module._IndexGetRelation = (e, t) => (_IndexGetRelation = Module._IndexGetRelation = wasmExports.IndexGetRelation)(e, t), _RelnameGetRelid = Module._RelnameGetRelid = (e) => (_RelnameGetRelid = Module._RelnameGetRelid = wasmExports.RelnameGetRelid)(e), _standard_ProcessUtility = Module._standard_ProcessUtility = (e, t, r2, a2, o4, s4, l4, n3) => (_standard_ProcessUtility = Module._standard_ProcessUtility = wasmExports.standard_ProcessUtility)(e, t, r2, a2, o4, s4, l4, n3), _Async_Notify = Module._Async_Notify = (e, t) => (_Async_Notify = Module._Async_Notify = wasmExports.Async_Notify)(e, t), _sigaddset = Module._sigaddset = (e, t) => (_sigaddset = Module._sigaddset = wasmExports.sigaddset)(e, t), _fsync_pgdata = Module._fsync_pgdata = (e, t) => (_fsync_pgdata = Module._fsync_pgdata = wasmExports.fsync_pgdata)(e, t), _get_restricted_token = Module._get_restricted_token = () => (_get_restricted_token = Module._get_restricted_token = wasmExports.get_restricted_token)(), _pg_malloc = Module._pg_malloc = (e) => (_pg_malloc = Module._pg_malloc = wasmExports.pg_malloc)(e), _pg_realloc = Module._pg_realloc = (e, t) => (_pg_realloc = Module._pg_realloc = wasmExports.pg_realloc)(e, t), _pg_strdup = Module._pg_strdup = (e) => (_pg_strdup = Module._pg_strdup = wasmExports.pg_strdup)(e), _simple_prompt = Module._simple_prompt = (e, t) => (_simple_prompt = Module._simple_prompt = wasmExports.simple_prompt)(e, t), _interactive_file = Module._interactive_file = () => (_interactive_file = Module._interactive_file = wasmExports.interactive_file)(), _interactive_one = Module._interactive_one = () => (_interactive_one = Module._interactive_one = wasmExports.interactive_one)(), _pg_shutdown = Module._pg_shutdown = () => (_pg_shutdown = Module._pg_shutdown = wasmExports.pg_shutdown)(), _interactive_write = Module._interactive_write = (e) => (_interactive_write = Module._interactive_write = wasmExports.interactive_write)(e), _interactive_read = Module._interactive_read = () => (_interactive_read = Module._interactive_read = wasmExports.interactive_read)(), _visibilitymap_pin = Module._visibilitymap_pin = (e, t, r2) => (_visibilitymap_pin = Module._visibilitymap_pin = wasmExports.visibilitymap_pin)(e, t, r2), _HeapTupleSatisfiesVacuum = Module._HeapTupleSatisfiesVacuum = (e, t, r2) => (_HeapTupleSatisfiesVacuum = Module._HeapTupleSatisfiesVacuum = wasmExports.HeapTupleSatisfiesVacuum)(e, t, r2), _visibilitymap_clear = Module._visibilitymap_clear = (e, t, r2, a2) => (_visibilitymap_clear = Module._visibilitymap_clear = wasmExports.visibilitymap_clear)(e, t, r2, a2), _vac_estimate_reltuples = Module._vac_estimate_reltuples = (e, t, r2, a2) => (_vac_estimate_reltuples = Module._vac_estimate_reltuples = wasmExports.vac_estimate_reltuples)(e, t, r2, a2), _heap_tuple_needs_eventual_freeze = Module._heap_tuple_needs_eventual_freeze = (e) => (_heap_tuple_needs_eventual_freeze = Module._heap_tuple_needs_eventual_freeze = wasmExports.heap_tuple_needs_eventual_freeze)(e), _HeapTupleSatisfiesUpdate = Module._HeapTupleSatisfiesUpdate = (e, t, r2) => (_HeapTupleSatisfiesUpdate = Module._HeapTupleSatisfiesUpdate = wasmExports.HeapTupleSatisfiesUpdate)(e, t, r2), _HeapTupleGetUpdateXid = Module._HeapTupleGetUpdateXid = (e) => (_HeapTupleGetUpdateXid = Module._HeapTupleGetUpdateXid = wasmExports.HeapTupleGetUpdateXid)(e), _HeapTupleSatisfiesVisibility = Module._HeapTupleSatisfiesVisibility = (e, t, r2) => (_HeapTupleSatisfiesVisibility = Module._HeapTupleSatisfiesVisibility = wasmExports.HeapTupleSatisfiesVisibility)(e, t, r2), _GetMultiXactIdMembers = Module._GetMultiXactIdMembers = (e, t, r2, a2) => (_GetMultiXactIdMembers = Module._GetMultiXactIdMembers = wasmExports.GetMultiXactIdMembers)(e, t, r2, a2), _XLogRecGetBlockTagExtended = Module._XLogRecGetBlockTagExtended = (e, t, r2, a2, o4, s4) => (_XLogRecGetBlockTagExtended = Module._XLogRecGetBlockTagExtended = wasmExports.XLogRecGetBlockTagExtended)(e, t, r2, a2, o4, s4), _toast_open_indexes = Module._toast_open_indexes = (e, t, r2, a2) => (_toast_open_indexes = Module._toast_open_indexes = wasmExports.toast_open_indexes)(e, t, r2, a2), _init_toast_snapshot = Module._init_toast_snapshot = (e) => (_init_toast_snapshot = Module._init_toast_snapshot = wasmExports.init_toast_snapshot)(e), _toast_close_indexes = Module._toast_close_indexes = (e, t, r2) => (_toast_close_indexes = Module._toast_close_indexes = wasmExports.toast_close_indexes)(e, t, r2), _index_getprocinfo = Module._index_getprocinfo = (e, t, r2) => (_index_getprocinfo = Module._index_getprocinfo = wasmExports.index_getprocinfo)(e, t, r2), _identify_opfamily_groups = Module._identify_opfamily_groups = (e, t) => (_identify_opfamily_groups = Module._identify_opfamily_groups = wasmExports.identify_opfamily_groups)(e, t), _check_amproc_signature = Module._check_amproc_signature = (e, t, r2, a2, o4, s4) => (_check_amproc_signature = Module._check_amproc_signature = wasmExports.check_amproc_signature)(e, t, r2, a2, o4, s4), _check_amoptsproc_signature = Module._check_amoptsproc_signature = (e) => (_check_amoptsproc_signature = Module._check_amoptsproc_signature = wasmExports.check_amoptsproc_signature)(e), _check_amop_signature = Module._check_amop_signature = (e, t, r2, a2) => (_check_amop_signature = Module._check_amop_signature = wasmExports.check_amop_signature)(e, t, r2, a2), _RelationGetIndexScan = Module._RelationGetIndexScan = (e, t, r2) => (_RelationGetIndexScan = Module._RelationGetIndexScan = wasmExports.RelationGetIndexScan)(e, t, r2), __hash_get_indextuple_hashkey = Module.__hash_get_indextuple_hashkey = (e) => (__hash_get_indextuple_hashkey = Module.__hash_get_indextuple_hashkey = wasmExports._hash_get_indextuple_hashkey)(e), __hash_getbuf = Module.__hash_getbuf = (e, t, r2, a2) => (__hash_getbuf = Module.__hash_getbuf = wasmExports._hash_getbuf)(e, t, r2, a2), __hash_relbuf = Module.__hash_relbuf = (e, t) => (__hash_relbuf = Module.__hash_relbuf = wasmExports._hash_relbuf)(e, t), __hash_getbuf_with_strategy = Module.__hash_getbuf_with_strategy = (e, t, r2, a2, o4) => (__hash_getbuf_with_strategy = Module.__hash_getbuf_with_strategy = wasmExports._hash_getbuf_with_strategy)(e, t, r2, a2, o4), _build_reloptions = Module._build_reloptions = (e, t, r2, a2, o4, s4) => (_build_reloptions = Module._build_reloptions = wasmExports.build_reloptions)(e, t, r2, a2, o4, s4), _index_form_tuple = Module._index_form_tuple = (e, t, r2) => (_index_form_tuple = Module._index_form_tuple = wasmExports.index_form_tuple)(e, t, r2), __hash_ovflblkno_to_bitno = Module.__hash_ovflblkno_to_bitno = (e, t) => (__hash_ovflblkno_to_bitno = Module.__hash_ovflblkno_to_bitno = wasmExports._hash_ovflblkno_to_bitno)(e, t), _brin_build_desc = Module._brin_build_desc = (e) => (_brin_build_desc = Module._brin_build_desc = wasmExports.brin_build_desc)(e), _brin_deform_tuple = Module._brin_deform_tuple = (e, t, r2) => (_brin_deform_tuple = Module._brin_deform_tuple = wasmExports.brin_deform_tuple)(e, t, r2), _brin_free_desc = Module._brin_free_desc = (e) => (_brin_free_desc = Module._brin_free_desc = wasmExports.brin_free_desc)(e), _XLogRecGetBlockRefInfo = Module._XLogRecGetBlockRefInfo = (e, t, r2, a2, o4) => (_XLogRecGetBlockRefInfo = Module._XLogRecGetBlockRefInfo = wasmExports.XLogRecGetBlockRefInfo)(e, t, r2, a2, o4), _ginPostingListDecode = Module._ginPostingListDecode = (e, t) => (_ginPostingListDecode = Module._ginPostingListDecode = wasmExports.ginPostingListDecode)(e, t), _add_reloption_kind = Module._add_reloption_kind = () => (_add_reloption_kind = Module._add_reloption_kind = wasmExports.add_reloption_kind)(), _register_reloptions_validator = Module._register_reloptions_validator = (e, t) => (_register_reloptions_validator = Module._register_reloptions_validator = wasmExports.register_reloptions_validator)(e, t), _add_int_reloption = Module._add_int_reloption = (e, t, r2, a2, o4, s4, l4) => (_add_int_reloption = Module._add_int_reloption = wasmExports.add_int_reloption)(e, t, r2, a2, o4, s4, l4), _XLogFindNextRecord = Module._XLogFindNextRecord = (e, t) => (_XLogFindNextRecord = Module._XLogFindNextRecord = wasmExports.XLogFindNextRecord)(e, t), _RestoreBlockImage = Module._RestoreBlockImage = (e, t, r2) => (_RestoreBlockImage = Module._RestoreBlockImage = wasmExports.RestoreBlockImage)(e, t, r2), _GenericXLogStart = Module._GenericXLogStart = (e) => (_GenericXLogStart = Module._GenericXLogStart = wasmExports.GenericXLogStart)(e), _GenericXLogRegisterBuffer = Module._GenericXLogRegisterBuffer = (e, t, r2) => (_GenericXLogRegisterBuffer = Module._GenericXLogRegisterBuffer = wasmExports.GenericXLogRegisterBuffer)(e, t, r2), _GenericXLogFinish = Module._GenericXLogFinish = (e) => (_GenericXLogFinish = Module._GenericXLogFinish = wasmExports.GenericXLogFinish)(e), _GenericXLogAbort = Module._GenericXLogAbort = (e) => (_GenericXLogAbort = Module._GenericXLogAbort = wasmExports.GenericXLogAbort)(e), _read_local_xlog_page_no_wait = Module._read_local_xlog_page_no_wait = (e, t, r2, a2, o4) => (_read_local_xlog_page_no_wait = Module._read_local_xlog_page_no_wait = wasmExports.read_local_xlog_page_no_wait)(e, t, r2, a2, o4), _XLogRecStoreStats = Module._XLogRecStoreStats = (e, t) => (_XLogRecStoreStats = Module._XLogRecStoreStats = wasmExports.XLogRecStoreStats)(e, t), _ReadMultiXactIdRange = Module._ReadMultiXactIdRange = (e, t) => (_ReadMultiXactIdRange = Module._ReadMultiXactIdRange = wasmExports.ReadMultiXactIdRange)(e, t), _MultiXactIdPrecedesOrEquals = Module._MultiXactIdPrecedesOrEquals = (e, t) => (_MultiXactIdPrecedesOrEquals = Module._MultiXactIdPrecedesOrEquals = wasmExports.MultiXactIdPrecedesOrEquals)(e, t), _RegisterXactCallback = Module._RegisterXactCallback = (e, t) => (_RegisterXactCallback = Module._RegisterXactCallback = wasmExports.RegisterXactCallback)(e, t), _RegisterSubXactCallback = Module._RegisterSubXactCallback = (e, t) => (_RegisterSubXactCallback = Module._RegisterSubXactCallback = wasmExports.RegisterSubXactCallback)(e, t), _ReleaseCurrentSubTransaction = Module._ReleaseCurrentSubTransaction = () => (_ReleaseCurrentSubTransaction = Module._ReleaseCurrentSubTransaction = wasmExports.ReleaseCurrentSubTransaction)(), _WaitForParallelWorkersToAttach = Module._WaitForParallelWorkersToAttach = (e) => (_WaitForParallelWorkersToAttach = Module._WaitForParallelWorkersToAttach = wasmExports.WaitForParallelWorkersToAttach)(e), __bt_allequalimage = Module.__bt_allequalimage = (e, t) => (__bt_allequalimage = Module.__bt_allequalimage = wasmExports._bt_allequalimage)(e, t), __bt_checkpage = Module.__bt_checkpage = (e, t) => (__bt_checkpage = Module.__bt_checkpage = wasmExports._bt_checkpage)(e, t), __bt_relbuf = Module.__bt_relbuf = (e, t) => (__bt_relbuf = Module.__bt_relbuf = wasmExports._bt_relbuf)(e, t), __bt_metaversion = Module.__bt_metaversion = (e, t, r2) => (__bt_metaversion = Module.__bt_metaversion = wasmExports._bt_metaversion)(e, t, r2), __bt_search = Module.__bt_search = (e, t, r2, a2, o4, s4) => (__bt_search = Module.__bt_search = wasmExports._bt_search)(e, t, r2, a2, o4, s4), __bt_compare = Module.__bt_compare = (e, t, r2, a2) => (__bt_compare = Module.__bt_compare = wasmExports._bt_compare)(e, t, r2, a2), __bt_binsrch_insert = Module.__bt_binsrch_insert = (e, t) => (__bt_binsrch_insert = Module.__bt_binsrch_insert = wasmExports._bt_binsrch_insert)(e, t), __bt_freestack = Module.__bt_freestack = (e) => (__bt_freestack = Module.__bt_freestack = wasmExports._bt_freestack)(e), __bt_form_posting = Module.__bt_form_posting = (e, t, r2) => (__bt_form_posting = Module.__bt_form_posting = wasmExports._bt_form_posting)(e, t, r2), __bt_check_natts = Module.__bt_check_natts = (e, t, r2, a2) => (__bt_check_natts = Module.__bt_check_natts = wasmExports._bt_check_natts)(e, t, r2, a2), _gistcheckpage = Module._gistcheckpage = (e, t) => (_gistcheckpage = Module._gistcheckpage = wasmExports.gistcheckpage)(e, t), _EndCopyFrom = Module._EndCopyFrom = (e) => (_EndCopyFrom = Module._EndCopyFrom = wasmExports.EndCopyFrom)(e), _ProcessCopyOptions = Module._ProcessCopyOptions = (e, t, r2, a2) => (_ProcessCopyOptions = Module._ProcessCopyOptions = wasmExports.ProcessCopyOptions)(e, t, r2, a2), _CopyFromErrorCallback = Module._CopyFromErrorCallback = (e) => (_CopyFromErrorCallback = Module._CopyFromErrorCallback = wasmExports.CopyFromErrorCallback)(e), _NextCopyFrom = Module._NextCopyFrom = (e, t, r2, a2) => (_NextCopyFrom = Module._NextCopyFrom = wasmExports.NextCopyFrom)(e, t, r2, a2), _nextval = Module._nextval = (e) => (_nextval = Module._nextval = wasmExports.nextval)(e), _defGetStreamingMode = Module._defGetStreamingMode = (e) => (_defGetStreamingMode = Module._defGetStreamingMode = wasmExports.defGetStreamingMode)(e), _ExplainBeginOutput = Module._ExplainBeginOutput = (e) => (_ExplainBeginOutput = Module._ExplainBeginOutput = wasmExports.ExplainBeginOutput)(e), _NewExplainState = Module._NewExplainState = () => (_NewExplainState = Module._NewExplainState = wasmExports.NewExplainState)(), _ExplainEndOutput = Module._ExplainEndOutput = (e) => (_ExplainEndOutput = Module._ExplainEndOutput = wasmExports.ExplainEndOutput)(e), _ExplainPrintPlan = Module._ExplainPrintPlan = (e, t) => (_ExplainPrintPlan = Module._ExplainPrintPlan = wasmExports.ExplainPrintPlan)(e, t), _ExplainPrintTriggers = Module._ExplainPrintTriggers = (e, t) => (_ExplainPrintTriggers = Module._ExplainPrintTriggers = wasmExports.ExplainPrintTriggers)(e, t), _ExplainPrintJITSummary = Module._ExplainPrintJITSummary = (e, t) => (_ExplainPrintJITSummary = Module._ExplainPrintJITSummary = wasmExports.ExplainPrintJITSummary)(e, t), _ExplainPropertyInteger = Module._ExplainPropertyInteger = (e, t, r2, a2) => (_ExplainPropertyInteger = Module._ExplainPropertyInteger = wasmExports.ExplainPropertyInteger)(e, t, r2, a2), _ExplainQueryText = Module._ExplainQueryText = (e, t) => (_ExplainQueryText = Module._ExplainQueryText = wasmExports.ExplainQueryText)(e, t), _ExplainPropertyText = Module._ExplainPropertyText = (e, t, r2) => (_ExplainPropertyText = Module._ExplainPropertyText = wasmExports.ExplainPropertyText)(e, t, r2), _ExplainQueryParameters = Module._ExplainQueryParameters = (e, t, r2) => (_ExplainQueryParameters = Module._ExplainQueryParameters = wasmExports.ExplainQueryParameters)(e, t, r2), _pg_is_ascii = Module._pg_is_ascii = (e) => (_pg_is_ascii = Module._pg_is_ascii = wasmExports.pg_is_ascii)(e), _fputs = Module._fputs = (e, t) => (_fputs = Module._fputs = wasmExports.fputs)(e, t), _popen = Module._popen = (e, t) => (_popen = Module._popen = wasmExports.popen)(e, t), _float_to_shortest_decimal_bufn = Module._float_to_shortest_decimal_bufn = (e, t) => (_float_to_shortest_decimal_bufn = Module._float_to_shortest_decimal_bufn = wasmExports.float_to_shortest_decimal_bufn)(e, t), _pg_prng_uint64 = Module._pg_prng_uint64 = (e) => (_pg_prng_uint64 = Module._pg_prng_uint64 = wasmExports.pg_prng_uint64)(e), _scram_ClientKey = Module._scram_ClientKey = (e, t, r2, a2, o4) => (_scram_ClientKey = Module._scram_ClientKey = wasmExports.scram_ClientKey)(e, t, r2, a2, o4), _pg_encoding_dsplen = Module._pg_encoding_dsplen = (e, t) => (_pg_encoding_dsplen = Module._pg_encoding_dsplen = wasmExports.pg_encoding_dsplen)(e, t), _getcwd = Module._getcwd = (e, t) => (_getcwd = Module._getcwd = wasmExports.getcwd)(e, t), _pg_get_user_home_dir = Module._pg_get_user_home_dir = (e, t, r2) => (_pg_get_user_home_dir = Module._pg_get_user_home_dir = wasmExports.pg_get_user_home_dir)(e, t, r2), _nanosleep = Module._nanosleep = (e, t) => (_nanosleep = Module._nanosleep = wasmExports.nanosleep)(e, t), _snprintf = Module._snprintf = (e, t, r2, a2) => (_snprintf = Module._snprintf = wasmExports.snprintf)(e, t, r2, a2), _pg_strerror_r = Module._pg_strerror_r = (e, t, r2) => (_pg_strerror_r = Module._pg_strerror_r = wasmExports.pg_strerror_r)(e, t, r2), _pthread_mutex_lock = Module._pthread_mutex_lock = (e) => (_pthread_mutex_lock = Module._pthread_mutex_lock = wasmExports.pthread_mutex_lock)(e), _pthread_mutex_unlock = Module._pthread_mutex_unlock = (e) => (_pthread_mutex_unlock = Module._pthread_mutex_unlock = wasmExports.pthread_mutex_unlock)(e), _strncat = Module._strncat = (e, t, r2) => (_strncat = Module._strncat = wasmExports.strncat)(e, t, r2), _PQexec = Module._PQexec = (e, t) => (_PQexec = Module._PQexec = wasmExports.PQexec)(e, t), _PQsetSingleRowMode = Module._PQsetSingleRowMode = (e) => (_PQsetSingleRowMode = Module._PQsetSingleRowMode = wasmExports.PQsetSingleRowMode)(e), _PQcmdStatus = Module._PQcmdStatus = (e) => (_PQcmdStatus = Module._PQcmdStatus = wasmExports.PQcmdStatus)(e), _pthread_sigmask = Module._pthread_sigmask = (e, t, r2) => (_pthread_sigmask = Module._pthread_sigmask = wasmExports.pthread_sigmask)(e, t, r2), _sigismember = Module._sigismember = (e, t) => (_sigismember = Module._sigismember = wasmExports.sigismember)(e, t), _sigpending = Module._sigpending = (e) => (_sigpending = Module._sigpending = wasmExports.sigpending)(e), _sigwait = Module._sigwait = (e, t) => (_sigwait = Module._sigwait = wasmExports.sigwait)(e, t), _isolat1ToUTF8 = Module._isolat1ToUTF8 = (e, t, r2, a2) => (_isolat1ToUTF8 = Module._isolat1ToUTF8 = wasmExports.isolat1ToUTF8)(e, t, r2, a2), _UTF8Toisolat1 = Module._UTF8Toisolat1 = (e, t, r2, a2) => (_UTF8Toisolat1 = Module._UTF8Toisolat1 = wasmExports.UTF8Toisolat1)(e, t, r2, a2), _vfprintf = Module._vfprintf = (e, t, r2) => (_vfprintf = Module._vfprintf = wasmExports.vfprintf)(e, t, r2), _vsnprintf = Module._vsnprintf = (e, t, r2, a2) => (_vsnprintf = Module._vsnprintf = wasmExports.vsnprintf)(e, t, r2, a2), _xmlParserValidityWarning = Module._xmlParserValidityWarning = (e, t, r2) => (_xmlParserValidityWarning = Module._xmlParserValidityWarning = wasmExports.xmlParserValidityWarning)(e, t, r2), _xmlParserValidityError = Module._xmlParserValidityError = (e, t, r2) => (_xmlParserValidityError = Module._xmlParserValidityError = wasmExports.xmlParserValidityError)(e, t, r2), _xmlParserError = Module._xmlParserError = (e, t, r2) => (_xmlParserError = Module._xmlParserError = wasmExports.xmlParserError)(e, t, r2), _xmlParserWarning = Module._xmlParserWarning = (e, t, r2) => (_xmlParserWarning = Module._xmlParserWarning = wasmExports.xmlParserWarning)(e, t, r2), _fprintf = Module._fprintf = (e, t, r2) => (_fprintf = Module._fprintf = wasmExports.fprintf)(e, t, r2), ___xmlParserInputBufferCreateFilename = Module.___xmlParserInputBufferCreateFilename = (e, t) => (___xmlParserInputBufferCreateFilename = Module.___xmlParserInputBufferCreateFilename = wasmExports.__xmlParserInputBufferCreateFilename)(e, t), ___xmlOutputBufferCreateFilename = Module.___xmlOutputBufferCreateFilename = (e, t, r2) => (___xmlOutputBufferCreateFilename = Module.___xmlOutputBufferCreateFilename = wasmExports.__xmlOutputBufferCreateFilename)(e, t, r2), _xmlSAX2InternalSubset = Module._xmlSAX2InternalSubset = (e, t, r2, a2) => (_xmlSAX2InternalSubset = Module._xmlSAX2InternalSubset = wasmExports.xmlSAX2InternalSubset)(e, t, r2, a2), _xmlSAX2IsStandalone = Module._xmlSAX2IsStandalone = (e) => (_xmlSAX2IsStandalone = Module._xmlSAX2IsStandalone = wasmExports.xmlSAX2IsStandalone)(e), _xmlSAX2HasInternalSubset = Module._xmlSAX2HasInternalSubset = (e) => (_xmlSAX2HasInternalSubset = Module._xmlSAX2HasInternalSubset = wasmExports.xmlSAX2HasInternalSubset)(e), _xmlSAX2HasExternalSubset = Module._xmlSAX2HasExternalSubset = (e) => (_xmlSAX2HasExternalSubset = Module._xmlSAX2HasExternalSubset = wasmExports.xmlSAX2HasExternalSubset)(e), _xmlSAX2ResolveEntity = Module._xmlSAX2ResolveEntity = (e, t, r2) => (_xmlSAX2ResolveEntity = Module._xmlSAX2ResolveEntity = wasmExports.xmlSAX2ResolveEntity)(e, t, r2), _xmlSAX2GetEntity = Module._xmlSAX2GetEntity = (e, t) => (_xmlSAX2GetEntity = Module._xmlSAX2GetEntity = wasmExports.xmlSAX2GetEntity)(e, t), _xmlSAX2EntityDecl = Module._xmlSAX2EntityDecl = (e, t, r2, a2, o4, s4) => (_xmlSAX2EntityDecl = Module._xmlSAX2EntityDecl = wasmExports.xmlSAX2EntityDecl)(e, t, r2, a2, o4, s4), _xmlSAX2NotationDecl = Module._xmlSAX2NotationDecl = (e, t, r2, a2) => (_xmlSAX2NotationDecl = Module._xmlSAX2NotationDecl = wasmExports.xmlSAX2NotationDecl)(e, t, r2, a2), _xmlSAX2AttributeDecl = Module._xmlSAX2AttributeDecl = (e, t, r2, a2, o4, s4, l4) => (_xmlSAX2AttributeDecl = Module._xmlSAX2AttributeDecl = wasmExports.xmlSAX2AttributeDecl)(e, t, r2, a2, o4, s4, l4), _xmlSAX2ElementDecl = Module._xmlSAX2ElementDecl = (e, t, r2, a2) => (_xmlSAX2ElementDecl = Module._xmlSAX2ElementDecl = wasmExports.xmlSAX2ElementDecl)(e, t, r2, a2), _xmlSAX2UnparsedEntityDecl = Module._xmlSAX2UnparsedEntityDecl = (e, t, r2, a2, o4) => (_xmlSAX2UnparsedEntityDecl = Module._xmlSAX2UnparsedEntityDecl = wasmExports.xmlSAX2UnparsedEntityDecl)(e, t, r2, a2, o4), _xmlSAX2SetDocumentLocator = Module._xmlSAX2SetDocumentLocator = (e, t) => (_xmlSAX2SetDocumentLocator = Module._xmlSAX2SetDocumentLocator = wasmExports.xmlSAX2SetDocumentLocator)(e, t), _xmlSAX2StartDocument = Module._xmlSAX2StartDocument = (e) => (_xmlSAX2StartDocument = Module._xmlSAX2StartDocument = wasmExports.xmlSAX2StartDocument)(e), _xmlSAX2EndDocument = Module._xmlSAX2EndDocument = (e) => (_xmlSAX2EndDocument = Module._xmlSAX2EndDocument = wasmExports.xmlSAX2EndDocument)(e), _xmlSAX2StartElement = Module._xmlSAX2StartElement = (e, t, r2) => (_xmlSAX2StartElement = Module._xmlSAX2StartElement = wasmExports.xmlSAX2StartElement)(e, t, r2), _xmlSAX2EndElement = Module._xmlSAX2EndElement = (e, t) => (_xmlSAX2EndElement = Module._xmlSAX2EndElement = wasmExports.xmlSAX2EndElement)(e, t), _xmlSAX2Reference = Module._xmlSAX2Reference = (e, t) => (_xmlSAX2Reference = Module._xmlSAX2Reference = wasmExports.xmlSAX2Reference)(e, t), _xmlSAX2Characters = Module._xmlSAX2Characters = (e, t, r2) => (_xmlSAX2Characters = Module._xmlSAX2Characters = wasmExports.xmlSAX2Characters)(e, t, r2), _xmlSAX2ProcessingInstruction = Module._xmlSAX2ProcessingInstruction = (e, t, r2) => (_xmlSAX2ProcessingInstruction = Module._xmlSAX2ProcessingInstruction = wasmExports.xmlSAX2ProcessingInstruction)(e, t, r2), _xmlSAX2Comment = Module._xmlSAX2Comment = (e, t) => (_xmlSAX2Comment = Module._xmlSAX2Comment = wasmExports.xmlSAX2Comment)(e, t), _xmlSAX2GetParameterEntity = Module._xmlSAX2GetParameterEntity = (e, t) => (_xmlSAX2GetParameterEntity = Module._xmlSAX2GetParameterEntity = wasmExports.xmlSAX2GetParameterEntity)(e, t), _xmlSAX2CDataBlock = Module._xmlSAX2CDataBlock = (e, t, r2) => (_xmlSAX2CDataBlock = Module._xmlSAX2CDataBlock = wasmExports.xmlSAX2CDataBlock)(e, t, r2), _xmlSAX2ExternalSubset = Module._xmlSAX2ExternalSubset = (e, t, r2, a2) => (_xmlSAX2ExternalSubset = Module._xmlSAX2ExternalSubset = wasmExports.xmlSAX2ExternalSubset)(e, t, r2, a2), _xmlSAX2GetPublicId = Module._xmlSAX2GetPublicId = (e) => (_xmlSAX2GetPublicId = Module._xmlSAX2GetPublicId = wasmExports.xmlSAX2GetPublicId)(e), _xmlSAX2GetSystemId = Module._xmlSAX2GetSystemId = (e) => (_xmlSAX2GetSystemId = Module._xmlSAX2GetSystemId = wasmExports.xmlSAX2GetSystemId)(e), _xmlSAX2GetLineNumber = Module._xmlSAX2GetLineNumber = (e) => (_xmlSAX2GetLineNumber = Module._xmlSAX2GetLineNumber = wasmExports.xmlSAX2GetLineNumber)(e), _xmlSAX2GetColumnNumber = Module._xmlSAX2GetColumnNumber = (e) => (_xmlSAX2GetColumnNumber = Module._xmlSAX2GetColumnNumber = wasmExports.xmlSAX2GetColumnNumber)(e), _xmlSAX2IgnorableWhitespace = Module._xmlSAX2IgnorableWhitespace = (e, t, r2) => (_xmlSAX2IgnorableWhitespace = Module._xmlSAX2IgnorableWhitespace = wasmExports.xmlSAX2IgnorableWhitespace)(e, t, r2), _xmlHashDefaultDeallocator = Module._xmlHashDefaultDeallocator = (e, t) => (_xmlHashDefaultDeallocator = Module._xmlHashDefaultDeallocator = wasmExports.xmlHashDefaultDeallocator)(e, t), _iconv_open = Module._iconv_open = (e, t) => (_iconv_open = Module._iconv_open = wasmExports.iconv_open)(e, t), _iconv_close = Module._iconv_close = (e) => (_iconv_close = Module._iconv_close = wasmExports.iconv_close)(e), _iconv = Module._iconv = (e, t, r2, a2, o4) => (_iconv = Module._iconv = wasmExports.iconv)(e, t, r2, a2, o4), _UTF8ToHtml = Module._UTF8ToHtml = (e, t, r2, a2) => (_UTF8ToHtml = Module._UTF8ToHtml = wasmExports.UTF8ToHtml)(e, t, r2, a2), _xmlReadMemory = Module._xmlReadMemory = (e, t, r2, a2, o4) => (_xmlReadMemory = Module._xmlReadMemory = wasmExports.xmlReadMemory)(e, t, r2, a2, o4), _xmlSAX2StartElementNs = Module._xmlSAX2StartElementNs = (e, t, r2, a2, o4, s4, l4, n3, _3) => (_xmlSAX2StartElementNs = Module._xmlSAX2StartElementNs = wasmExports.xmlSAX2StartElementNs)(e, t, r2, a2, o4, s4, l4, n3, _3), _xmlSAX2EndElementNs = Module._xmlSAX2EndElementNs = (e, t, r2, a2) => (_xmlSAX2EndElementNs = Module._xmlSAX2EndElementNs = wasmExports.xmlSAX2EndElementNs)(e, t, r2, a2), ___cxa_atexit = Module.___cxa_atexit = (e, t, r2) => (___cxa_atexit = Module.___cxa_atexit = wasmExports.__cxa_atexit)(e, t, r2), _xmlDocGetRootElement = Module._xmlDocGetRootElement = (e) => (_xmlDocGetRootElement = Module._xmlDocGetRootElement = wasmExports.xmlDocGetRootElement)(e), _xmlFileMatch = Module._xmlFileMatch = (e) => (_xmlFileMatch = Module._xmlFileMatch = wasmExports.xmlFileMatch)(e), _xmlFileOpen = Module._xmlFileOpen = (e) => (_xmlFileOpen = Module._xmlFileOpen = wasmExports.xmlFileOpen)(e), _xmlFileRead = Module._xmlFileRead = (e, t, r2) => (_xmlFileRead = Module._xmlFileRead = wasmExports.xmlFileRead)(e, t, r2), _xmlFileClose = Module._xmlFileClose = (e) => (_xmlFileClose = Module._xmlFileClose = wasmExports.xmlFileClose)(e), _gzread = Module._gzread = (e, t, r2) => (_gzread = Module._gzread = wasmExports.gzread)(e, t, r2), _gzclose = Module._gzclose = (e) => (_gzclose = Module._gzclose = wasmExports.gzclose)(e), _gzdirect = Module._gzdirect = (e) => (_gzdirect = Module._gzdirect = wasmExports.gzdirect)(e), _gzdopen = Module._gzdopen = (e, t) => (_gzdopen = Module._gzdopen = wasmExports.gzdopen)(e, t), _gzopen = Module._gzopen = (e, t) => (_gzopen = Module._gzopen = wasmExports.gzopen)(e, t), _gzwrite = Module._gzwrite = (e, t, r2) => (_gzwrite = Module._gzwrite = wasmExports.gzwrite)(e, t, r2), _xmlUCSIsCatNd = Module._xmlUCSIsCatNd = (e) => (_xmlUCSIsCatNd = Module._xmlUCSIsCatNd = wasmExports.xmlUCSIsCatNd)(e), _xmlUCSIsCatP = Module._xmlUCSIsCatP = (e) => (_xmlUCSIsCatP = Module._xmlUCSIsCatP = wasmExports.xmlUCSIsCatP)(e), _xmlUCSIsCatZ = Module._xmlUCSIsCatZ = (e) => (_xmlUCSIsCatZ = Module._xmlUCSIsCatZ = wasmExports.xmlUCSIsCatZ)(e), _xmlUCSIsCatC = Module._xmlUCSIsCatC = (e) => (_xmlUCSIsCatC = Module._xmlUCSIsCatC = wasmExports.xmlUCSIsCatC)(e), _xmlUCSIsCatL = Module._xmlUCSIsCatL = (e) => (_xmlUCSIsCatL = Module._xmlUCSIsCatL = wasmExports.xmlUCSIsCatL)(e), _xmlUCSIsCatLu = Module._xmlUCSIsCatLu = (e) => (_xmlUCSIsCatLu = Module._xmlUCSIsCatLu = wasmExports.xmlUCSIsCatLu)(e), _xmlUCSIsCatLl = Module._xmlUCSIsCatLl = (e) => (_xmlUCSIsCatLl = Module._xmlUCSIsCatLl = wasmExports.xmlUCSIsCatLl)(e), _xmlUCSIsCatLt = Module._xmlUCSIsCatLt = (e) => (_xmlUCSIsCatLt = Module._xmlUCSIsCatLt = wasmExports.xmlUCSIsCatLt)(e), _xmlUCSIsCatLm = Module._xmlUCSIsCatLm = (e) => (_xmlUCSIsCatLm = Module._xmlUCSIsCatLm = wasmExports.xmlUCSIsCatLm)(e), _xmlUCSIsCatLo = Module._xmlUCSIsCatLo = (e) => (_xmlUCSIsCatLo = Module._xmlUCSIsCatLo = wasmExports.xmlUCSIsCatLo)(e), _xmlUCSIsCatM = Module._xmlUCSIsCatM = (e) => (_xmlUCSIsCatM = Module._xmlUCSIsCatM = wasmExports.xmlUCSIsCatM)(e), _xmlUCSIsCatMn = Module._xmlUCSIsCatMn = (e) => (_xmlUCSIsCatMn = Module._xmlUCSIsCatMn = wasmExports.xmlUCSIsCatMn)(e), _xmlUCSIsCatMc = Module._xmlUCSIsCatMc = (e) => (_xmlUCSIsCatMc = Module._xmlUCSIsCatMc = wasmExports.xmlUCSIsCatMc)(e), _xmlUCSIsCatMe = Module._xmlUCSIsCatMe = (e) => (_xmlUCSIsCatMe = Module._xmlUCSIsCatMe = wasmExports.xmlUCSIsCatMe)(e), _xmlUCSIsCatN = Module._xmlUCSIsCatN = (e) => (_xmlUCSIsCatN = Module._xmlUCSIsCatN = wasmExports.xmlUCSIsCatN)(e), _xmlUCSIsCatNl = Module._xmlUCSIsCatNl = (e) => (_xmlUCSIsCatNl = Module._xmlUCSIsCatNl = wasmExports.xmlUCSIsCatNl)(e), _xmlUCSIsCatNo = Module._xmlUCSIsCatNo = (e) => (_xmlUCSIsCatNo = Module._xmlUCSIsCatNo = wasmExports.xmlUCSIsCatNo)(e), _xmlUCSIsCatPc = Module._xmlUCSIsCatPc = (e) => (_xmlUCSIsCatPc = Module._xmlUCSIsCatPc = wasmExports.xmlUCSIsCatPc)(e), _xmlUCSIsCatPd = Module._xmlUCSIsCatPd = (e) => (_xmlUCSIsCatPd = Module._xmlUCSIsCatPd = wasmExports.xmlUCSIsCatPd)(e), _xmlUCSIsCatPs = Module._xmlUCSIsCatPs = (e) => (_xmlUCSIsCatPs = Module._xmlUCSIsCatPs = wasmExports.xmlUCSIsCatPs)(e), _xmlUCSIsCatPe = Module._xmlUCSIsCatPe = (e) => (_xmlUCSIsCatPe = Module._xmlUCSIsCatPe = wasmExports.xmlUCSIsCatPe)(e), _xmlUCSIsCatPi = Module._xmlUCSIsCatPi = (e) => (_xmlUCSIsCatPi = Module._xmlUCSIsCatPi = wasmExports.xmlUCSIsCatPi)(e), _xmlUCSIsCatPf = Module._xmlUCSIsCatPf = (e) => (_xmlUCSIsCatPf = Module._xmlUCSIsCatPf = wasmExports.xmlUCSIsCatPf)(e), _xmlUCSIsCatPo = Module._xmlUCSIsCatPo = (e) => (_xmlUCSIsCatPo = Module._xmlUCSIsCatPo = wasmExports.xmlUCSIsCatPo)(e), _xmlUCSIsCatZs = Module._xmlUCSIsCatZs = (e) => (_xmlUCSIsCatZs = Module._xmlUCSIsCatZs = wasmExports.xmlUCSIsCatZs)(e), _xmlUCSIsCatZl = Module._xmlUCSIsCatZl = (e) => (_xmlUCSIsCatZl = Module._xmlUCSIsCatZl = wasmExports.xmlUCSIsCatZl)(e), _xmlUCSIsCatZp = Module._xmlUCSIsCatZp = (e) => (_xmlUCSIsCatZp = Module._xmlUCSIsCatZp = wasmExports.xmlUCSIsCatZp)(e), _xmlUCSIsCatS = Module._xmlUCSIsCatS = (e) => (_xmlUCSIsCatS = Module._xmlUCSIsCatS = wasmExports.xmlUCSIsCatS)(e), _xmlUCSIsCatSm = Module._xmlUCSIsCatSm = (e) => (_xmlUCSIsCatSm = Module._xmlUCSIsCatSm = wasmExports.xmlUCSIsCatSm)(e), _xmlUCSIsCatSc = Module._xmlUCSIsCatSc = (e) => (_xmlUCSIsCatSc = Module._xmlUCSIsCatSc = wasmExports.xmlUCSIsCatSc)(e), _xmlUCSIsCatSk = Module._xmlUCSIsCatSk = (e) => (_xmlUCSIsCatSk = Module._xmlUCSIsCatSk = wasmExports.xmlUCSIsCatSk)(e), _xmlUCSIsCatSo = Module._xmlUCSIsCatSo = (e) => (_xmlUCSIsCatSo = Module._xmlUCSIsCatSo = wasmExports.xmlUCSIsCatSo)(e), _xmlUCSIsCatCc = Module._xmlUCSIsCatCc = (e) => (_xmlUCSIsCatCc = Module._xmlUCSIsCatCc = wasmExports.xmlUCSIsCatCc)(e), _xmlUCSIsCatCf = Module._xmlUCSIsCatCf = (e) => (_xmlUCSIsCatCf = Module._xmlUCSIsCatCf = wasmExports.xmlUCSIsCatCf)(e), _xmlUCSIsCatCo = Module._xmlUCSIsCatCo = (e) => (_xmlUCSIsCatCo = Module._xmlUCSIsCatCo = wasmExports.xmlUCSIsCatCo)(e), _xmlUCSIsAegeanNumbers = Module._xmlUCSIsAegeanNumbers = (e) => (_xmlUCSIsAegeanNumbers = Module._xmlUCSIsAegeanNumbers = wasmExports.xmlUCSIsAegeanNumbers)(e), _xmlUCSIsAlphabeticPresentationForms = Module._xmlUCSIsAlphabeticPresentationForms = (e) => (_xmlUCSIsAlphabeticPresentationForms = Module._xmlUCSIsAlphabeticPresentationForms = wasmExports.xmlUCSIsAlphabeticPresentationForms)(e), _xmlUCSIsArabic = Module._xmlUCSIsArabic = (e) => (_xmlUCSIsArabic = Module._xmlUCSIsArabic = wasmExports.xmlUCSIsArabic)(e), _xmlUCSIsArabicPresentationFormsA = Module._xmlUCSIsArabicPresentationFormsA = (e) => (_xmlUCSIsArabicPresentationFormsA = Module._xmlUCSIsArabicPresentationFormsA = wasmExports.xmlUCSIsArabicPresentationFormsA)(e), _xmlUCSIsArabicPresentationFormsB = Module._xmlUCSIsArabicPresentationFormsB = (e) => (_xmlUCSIsArabicPresentationFormsB = Module._xmlUCSIsArabicPresentationFormsB = wasmExports.xmlUCSIsArabicPresentationFormsB)(e), _xmlUCSIsArmenian = Module._xmlUCSIsArmenian = (e) => (_xmlUCSIsArmenian = Module._xmlUCSIsArmenian = wasmExports.xmlUCSIsArmenian)(e), _xmlUCSIsArrows = Module._xmlUCSIsArrows = (e) => (_xmlUCSIsArrows = Module._xmlUCSIsArrows = wasmExports.xmlUCSIsArrows)(e), _xmlUCSIsBasicLatin = Module._xmlUCSIsBasicLatin = (e) => (_xmlUCSIsBasicLatin = Module._xmlUCSIsBasicLatin = wasmExports.xmlUCSIsBasicLatin)(e), _xmlUCSIsBengali = Module._xmlUCSIsBengali = (e) => (_xmlUCSIsBengali = Module._xmlUCSIsBengali = wasmExports.xmlUCSIsBengali)(e), _xmlUCSIsBlockElements = Module._xmlUCSIsBlockElements = (e) => (_xmlUCSIsBlockElements = Module._xmlUCSIsBlockElements = wasmExports.xmlUCSIsBlockElements)(e), _xmlUCSIsBopomofo = Module._xmlUCSIsBopomofo = (e) => (_xmlUCSIsBopomofo = Module._xmlUCSIsBopomofo = wasmExports.xmlUCSIsBopomofo)(e), _xmlUCSIsBopomofoExtended = Module._xmlUCSIsBopomofoExtended = (e) => (_xmlUCSIsBopomofoExtended = Module._xmlUCSIsBopomofoExtended = wasmExports.xmlUCSIsBopomofoExtended)(e), _xmlUCSIsBoxDrawing = Module._xmlUCSIsBoxDrawing = (e) => (_xmlUCSIsBoxDrawing = Module._xmlUCSIsBoxDrawing = wasmExports.xmlUCSIsBoxDrawing)(e), _xmlUCSIsBraillePatterns = Module._xmlUCSIsBraillePatterns = (e) => (_xmlUCSIsBraillePatterns = Module._xmlUCSIsBraillePatterns = wasmExports.xmlUCSIsBraillePatterns)(e), _xmlUCSIsBuhid = Module._xmlUCSIsBuhid = (e) => (_xmlUCSIsBuhid = Module._xmlUCSIsBuhid = wasmExports.xmlUCSIsBuhid)(e), _xmlUCSIsByzantineMusicalSymbols = Module._xmlUCSIsByzantineMusicalSymbols = (e) => (_xmlUCSIsByzantineMusicalSymbols = Module._xmlUCSIsByzantineMusicalSymbols = wasmExports.xmlUCSIsByzantineMusicalSymbols)(e), _xmlUCSIsCJKCompatibility = Module._xmlUCSIsCJKCompatibility = (e) => (_xmlUCSIsCJKCompatibility = Module._xmlUCSIsCJKCompatibility = wasmExports.xmlUCSIsCJKCompatibility)(e), _xmlUCSIsCJKCompatibilityForms = Module._xmlUCSIsCJKCompatibilityForms = (e) => (_xmlUCSIsCJKCompatibilityForms = Module._xmlUCSIsCJKCompatibilityForms = wasmExports.xmlUCSIsCJKCompatibilityForms)(e), _xmlUCSIsCJKCompatibilityIdeographs = Module._xmlUCSIsCJKCompatibilityIdeographs = (e) => (_xmlUCSIsCJKCompatibilityIdeographs = Module._xmlUCSIsCJKCompatibilityIdeographs = wasmExports.xmlUCSIsCJKCompatibilityIdeographs)(e), _xmlUCSIsCJKCompatibilityIdeographsSupplement = Module._xmlUCSIsCJKCompatibilityIdeographsSupplement = (e) => (_xmlUCSIsCJKCompatibilityIdeographsSupplement = Module._xmlUCSIsCJKCompatibilityIdeographsSupplement = wasmExports.xmlUCSIsCJKCompatibilityIdeographsSupplement)(e), _xmlUCSIsCJKRadicalsSupplement = Module._xmlUCSIsCJKRadicalsSupplement = (e) => (_xmlUCSIsCJKRadicalsSupplement = Module._xmlUCSIsCJKRadicalsSupplement = wasmExports.xmlUCSIsCJKRadicalsSupplement)(e), _xmlUCSIsCJKSymbolsandPunctuation = Module._xmlUCSIsCJKSymbolsandPunctuation = (e) => (_xmlUCSIsCJKSymbolsandPunctuation = Module._xmlUCSIsCJKSymbolsandPunctuation = wasmExports.xmlUCSIsCJKSymbolsandPunctuation)(e), _xmlUCSIsCJKUnifiedIdeographs = Module._xmlUCSIsCJKUnifiedIdeographs = (e) => (_xmlUCSIsCJKUnifiedIdeographs = Module._xmlUCSIsCJKUnifiedIdeographs = wasmExports.xmlUCSIsCJKUnifiedIdeographs)(e), _xmlUCSIsCJKUnifiedIdeographsExtensionA = Module._xmlUCSIsCJKUnifiedIdeographsExtensionA = (e) => (_xmlUCSIsCJKUnifiedIdeographsExtensionA = Module._xmlUCSIsCJKUnifiedIdeographsExtensionA = wasmExports.xmlUCSIsCJKUnifiedIdeographsExtensionA)(e), _xmlUCSIsCJKUnifiedIdeographsExtensionB = Module._xmlUCSIsCJKUnifiedIdeographsExtensionB = (e) => (_xmlUCSIsCJKUnifiedIdeographsExtensionB = Module._xmlUCSIsCJKUnifiedIdeographsExtensionB = wasmExports.xmlUCSIsCJKUnifiedIdeographsExtensionB)(e), _xmlUCSIsCherokee = Module._xmlUCSIsCherokee = (e) => (_xmlUCSIsCherokee = Module._xmlUCSIsCherokee = wasmExports.xmlUCSIsCherokee)(e), _xmlUCSIsCombiningDiacriticalMarks = Module._xmlUCSIsCombiningDiacriticalMarks = (e) => (_xmlUCSIsCombiningDiacriticalMarks = Module._xmlUCSIsCombiningDiacriticalMarks = wasmExports.xmlUCSIsCombiningDiacriticalMarks)(e), _xmlUCSIsCombiningDiacriticalMarksforSymbols = Module._xmlUCSIsCombiningDiacriticalMarksforSymbols = (e) => (_xmlUCSIsCombiningDiacriticalMarksforSymbols = Module._xmlUCSIsCombiningDiacriticalMarksforSymbols = wasmExports.xmlUCSIsCombiningDiacriticalMarksforSymbols)(e), _xmlUCSIsCombiningHalfMarks = Module._xmlUCSIsCombiningHalfMarks = (e) => (_xmlUCSIsCombiningHalfMarks = Module._xmlUCSIsCombiningHalfMarks = wasmExports.xmlUCSIsCombiningHalfMarks)(e), _xmlUCSIsCombiningMarksforSymbols = Module._xmlUCSIsCombiningMarksforSymbols = (e) => (_xmlUCSIsCombiningMarksforSymbols = Module._xmlUCSIsCombiningMarksforSymbols = wasmExports.xmlUCSIsCombiningMarksforSymbols)(e), _xmlUCSIsControlPictures = Module._xmlUCSIsControlPictures = (e) => (_xmlUCSIsControlPictures = Module._xmlUCSIsControlPictures = wasmExports.xmlUCSIsControlPictures)(e), _xmlUCSIsCurrencySymbols = Module._xmlUCSIsCurrencySymbols = (e) => (_xmlUCSIsCurrencySymbols = Module._xmlUCSIsCurrencySymbols = wasmExports.xmlUCSIsCurrencySymbols)(e), _xmlUCSIsCypriotSyllabary = Module._xmlUCSIsCypriotSyllabary = (e) => (_xmlUCSIsCypriotSyllabary = Module._xmlUCSIsCypriotSyllabary = wasmExports.xmlUCSIsCypriotSyllabary)(e), _xmlUCSIsCyrillic = Module._xmlUCSIsCyrillic = (e) => (_xmlUCSIsCyrillic = Module._xmlUCSIsCyrillic = wasmExports.xmlUCSIsCyrillic)(e), _xmlUCSIsCyrillicSupplement = Module._xmlUCSIsCyrillicSupplement = (e) => (_xmlUCSIsCyrillicSupplement = Module._xmlUCSIsCyrillicSupplement = wasmExports.xmlUCSIsCyrillicSupplement)(e), _xmlUCSIsDeseret = Module._xmlUCSIsDeseret = (e) => (_xmlUCSIsDeseret = Module._xmlUCSIsDeseret = wasmExports.xmlUCSIsDeseret)(e), _xmlUCSIsDevanagari = Module._xmlUCSIsDevanagari = (e) => (_xmlUCSIsDevanagari = Module._xmlUCSIsDevanagari = wasmExports.xmlUCSIsDevanagari)(e), _xmlUCSIsDingbats = Module._xmlUCSIsDingbats = (e) => (_xmlUCSIsDingbats = Module._xmlUCSIsDingbats = wasmExports.xmlUCSIsDingbats)(e), _xmlUCSIsEnclosedAlphanumerics = Module._xmlUCSIsEnclosedAlphanumerics = (e) => (_xmlUCSIsEnclosedAlphanumerics = Module._xmlUCSIsEnclosedAlphanumerics = wasmExports.xmlUCSIsEnclosedAlphanumerics)(e), _xmlUCSIsEnclosedCJKLettersandMonths = Module._xmlUCSIsEnclosedCJKLettersandMonths = (e) => (_xmlUCSIsEnclosedCJKLettersandMonths = Module._xmlUCSIsEnclosedCJKLettersandMonths = wasmExports.xmlUCSIsEnclosedCJKLettersandMonths)(e), _xmlUCSIsEthiopic = Module._xmlUCSIsEthiopic = (e) => (_xmlUCSIsEthiopic = Module._xmlUCSIsEthiopic = wasmExports.xmlUCSIsEthiopic)(e), _xmlUCSIsGeneralPunctuation = Module._xmlUCSIsGeneralPunctuation = (e) => (_xmlUCSIsGeneralPunctuation = Module._xmlUCSIsGeneralPunctuation = wasmExports.xmlUCSIsGeneralPunctuation)(e), _xmlUCSIsGeometricShapes = Module._xmlUCSIsGeometricShapes = (e) => (_xmlUCSIsGeometricShapes = Module._xmlUCSIsGeometricShapes = wasmExports.xmlUCSIsGeometricShapes)(e), _xmlUCSIsGeorgian = Module._xmlUCSIsGeorgian = (e) => (_xmlUCSIsGeorgian = Module._xmlUCSIsGeorgian = wasmExports.xmlUCSIsGeorgian)(e), _xmlUCSIsGothic = Module._xmlUCSIsGothic = (e) => (_xmlUCSIsGothic = Module._xmlUCSIsGothic = wasmExports.xmlUCSIsGothic)(e), _xmlUCSIsGreek = Module._xmlUCSIsGreek = (e) => (_xmlUCSIsGreek = Module._xmlUCSIsGreek = wasmExports.xmlUCSIsGreek)(e), _xmlUCSIsGreekExtended = Module._xmlUCSIsGreekExtended = (e) => (_xmlUCSIsGreekExtended = Module._xmlUCSIsGreekExtended = wasmExports.xmlUCSIsGreekExtended)(e), _xmlUCSIsGreekandCoptic = Module._xmlUCSIsGreekandCoptic = (e) => (_xmlUCSIsGreekandCoptic = Module._xmlUCSIsGreekandCoptic = wasmExports.xmlUCSIsGreekandCoptic)(e), _xmlUCSIsGujarati = Module._xmlUCSIsGujarati = (e) => (_xmlUCSIsGujarati = Module._xmlUCSIsGujarati = wasmExports.xmlUCSIsGujarati)(e), _xmlUCSIsGurmukhi = Module._xmlUCSIsGurmukhi = (e) => (_xmlUCSIsGurmukhi = Module._xmlUCSIsGurmukhi = wasmExports.xmlUCSIsGurmukhi)(e), _xmlUCSIsHalfwidthandFullwidthForms = Module._xmlUCSIsHalfwidthandFullwidthForms = (e) => (_xmlUCSIsHalfwidthandFullwidthForms = Module._xmlUCSIsHalfwidthandFullwidthForms = wasmExports.xmlUCSIsHalfwidthandFullwidthForms)(e), _xmlUCSIsHangulCompatibilityJamo = Module._xmlUCSIsHangulCompatibilityJamo = (e) => (_xmlUCSIsHangulCompatibilityJamo = Module._xmlUCSIsHangulCompatibilityJamo = wasmExports.xmlUCSIsHangulCompatibilityJamo)(e), _xmlUCSIsHangulJamo = Module._xmlUCSIsHangulJamo = (e) => (_xmlUCSIsHangulJamo = Module._xmlUCSIsHangulJamo = wasmExports.xmlUCSIsHangulJamo)(e), _xmlUCSIsHangulSyllables = Module._xmlUCSIsHangulSyllables = (e) => (_xmlUCSIsHangulSyllables = Module._xmlUCSIsHangulSyllables = wasmExports.xmlUCSIsHangulSyllables)(e), _xmlUCSIsHanunoo = Module._xmlUCSIsHanunoo = (e) => (_xmlUCSIsHanunoo = Module._xmlUCSIsHanunoo = wasmExports.xmlUCSIsHanunoo)(e), _xmlUCSIsHebrew = Module._xmlUCSIsHebrew = (e) => (_xmlUCSIsHebrew = Module._xmlUCSIsHebrew = wasmExports.xmlUCSIsHebrew)(e), _xmlUCSIsHighPrivateUseSurrogates = Module._xmlUCSIsHighPrivateUseSurrogates = (e) => (_xmlUCSIsHighPrivateUseSurrogates = Module._xmlUCSIsHighPrivateUseSurrogates = wasmExports.xmlUCSIsHighPrivateUseSurrogates)(e), _xmlUCSIsHighSurrogates = Module._xmlUCSIsHighSurrogates = (e) => (_xmlUCSIsHighSurrogates = Module._xmlUCSIsHighSurrogates = wasmExports.xmlUCSIsHighSurrogates)(e), _xmlUCSIsHiragana = Module._xmlUCSIsHiragana = (e) => (_xmlUCSIsHiragana = Module._xmlUCSIsHiragana = wasmExports.xmlUCSIsHiragana)(e), _xmlUCSIsIPAExtensions = Module._xmlUCSIsIPAExtensions = (e) => (_xmlUCSIsIPAExtensions = Module._xmlUCSIsIPAExtensions = wasmExports.xmlUCSIsIPAExtensions)(e), _xmlUCSIsIdeographicDescriptionCharacters = Module._xmlUCSIsIdeographicDescriptionCharacters = (e) => (_xmlUCSIsIdeographicDescriptionCharacters = Module._xmlUCSIsIdeographicDescriptionCharacters = wasmExports.xmlUCSIsIdeographicDescriptionCharacters)(e), _xmlUCSIsKanbun = Module._xmlUCSIsKanbun = (e) => (_xmlUCSIsKanbun = Module._xmlUCSIsKanbun = wasmExports.xmlUCSIsKanbun)(e), _xmlUCSIsKangxiRadicals = Module._xmlUCSIsKangxiRadicals = (e) => (_xmlUCSIsKangxiRadicals = Module._xmlUCSIsKangxiRadicals = wasmExports.xmlUCSIsKangxiRadicals)(e), _xmlUCSIsKannada = Module._xmlUCSIsKannada = (e) => (_xmlUCSIsKannada = Module._xmlUCSIsKannada = wasmExports.xmlUCSIsKannada)(e), _xmlUCSIsKatakana = Module._xmlUCSIsKatakana = (e) => (_xmlUCSIsKatakana = Module._xmlUCSIsKatakana = wasmExports.xmlUCSIsKatakana)(e), _xmlUCSIsKatakanaPhoneticExtensions = Module._xmlUCSIsKatakanaPhoneticExtensions = (e) => (_xmlUCSIsKatakanaPhoneticExtensions = Module._xmlUCSIsKatakanaPhoneticExtensions = wasmExports.xmlUCSIsKatakanaPhoneticExtensions)(e), _xmlUCSIsKhmer = Module._xmlUCSIsKhmer = (e) => (_xmlUCSIsKhmer = Module._xmlUCSIsKhmer = wasmExports.xmlUCSIsKhmer)(e), _xmlUCSIsKhmerSymbols = Module._xmlUCSIsKhmerSymbols = (e) => (_xmlUCSIsKhmerSymbols = Module._xmlUCSIsKhmerSymbols = wasmExports.xmlUCSIsKhmerSymbols)(e), _xmlUCSIsLao = Module._xmlUCSIsLao = (e) => (_xmlUCSIsLao = Module._xmlUCSIsLao = wasmExports.xmlUCSIsLao)(e), _xmlUCSIsLatin1Supplement = Module._xmlUCSIsLatin1Supplement = (e) => (_xmlUCSIsLatin1Supplement = Module._xmlUCSIsLatin1Supplement = wasmExports.xmlUCSIsLatin1Supplement)(e), _xmlUCSIsLatinExtendedA = Module._xmlUCSIsLatinExtendedA = (e) => (_xmlUCSIsLatinExtendedA = Module._xmlUCSIsLatinExtendedA = wasmExports.xmlUCSIsLatinExtendedA)(e), _xmlUCSIsLatinExtendedB = Module._xmlUCSIsLatinExtendedB = (e) => (_xmlUCSIsLatinExtendedB = Module._xmlUCSIsLatinExtendedB = wasmExports.xmlUCSIsLatinExtendedB)(e), _xmlUCSIsLatinExtendedAdditional = Module._xmlUCSIsLatinExtendedAdditional = (e) => (_xmlUCSIsLatinExtendedAdditional = Module._xmlUCSIsLatinExtendedAdditional = wasmExports.xmlUCSIsLatinExtendedAdditional)(e), _xmlUCSIsLetterlikeSymbols = Module._xmlUCSIsLetterlikeSymbols = (e) => (_xmlUCSIsLetterlikeSymbols = Module._xmlUCSIsLetterlikeSymbols = wasmExports.xmlUCSIsLetterlikeSymbols)(e), _xmlUCSIsLimbu = Module._xmlUCSIsLimbu = (e) => (_xmlUCSIsLimbu = Module._xmlUCSIsLimbu = wasmExports.xmlUCSIsLimbu)(e), _xmlUCSIsLinearBIdeograms = Module._xmlUCSIsLinearBIdeograms = (e) => (_xmlUCSIsLinearBIdeograms = Module._xmlUCSIsLinearBIdeograms = wasmExports.xmlUCSIsLinearBIdeograms)(e), _xmlUCSIsLinearBSyllabary = Module._xmlUCSIsLinearBSyllabary = (e) => (_xmlUCSIsLinearBSyllabary = Module._xmlUCSIsLinearBSyllabary = wasmExports.xmlUCSIsLinearBSyllabary)(e), _xmlUCSIsLowSurrogates = Module._xmlUCSIsLowSurrogates = (e) => (_xmlUCSIsLowSurrogates = Module._xmlUCSIsLowSurrogates = wasmExports.xmlUCSIsLowSurrogates)(e), _xmlUCSIsMalayalam = Module._xmlUCSIsMalayalam = (e) => (_xmlUCSIsMalayalam = Module._xmlUCSIsMalayalam = wasmExports.xmlUCSIsMalayalam)(e), _xmlUCSIsMathematicalAlphanumericSymbols = Module._xmlUCSIsMathematicalAlphanumericSymbols = (e) => (_xmlUCSIsMathematicalAlphanumericSymbols = Module._xmlUCSIsMathematicalAlphanumericSymbols = wasmExports.xmlUCSIsMathematicalAlphanumericSymbols)(e), _xmlUCSIsMathematicalOperators = Module._xmlUCSIsMathematicalOperators = (e) => (_xmlUCSIsMathematicalOperators = Module._xmlUCSIsMathematicalOperators = wasmExports.xmlUCSIsMathematicalOperators)(e), _xmlUCSIsMiscellaneousMathematicalSymbolsA = Module._xmlUCSIsMiscellaneousMathematicalSymbolsA = (e) => (_xmlUCSIsMiscellaneousMathematicalSymbolsA = Module._xmlUCSIsMiscellaneousMathematicalSymbolsA = wasmExports.xmlUCSIsMiscellaneousMathematicalSymbolsA)(e), _xmlUCSIsMiscellaneousMathematicalSymbolsB = Module._xmlUCSIsMiscellaneousMathematicalSymbolsB = (e) => (_xmlUCSIsMiscellaneousMathematicalSymbolsB = Module._xmlUCSIsMiscellaneousMathematicalSymbolsB = wasmExports.xmlUCSIsMiscellaneousMathematicalSymbolsB)(e), _xmlUCSIsMiscellaneousSymbols = Module._xmlUCSIsMiscellaneousSymbols = (e) => (_xmlUCSIsMiscellaneousSymbols = Module._xmlUCSIsMiscellaneousSymbols = wasmExports.xmlUCSIsMiscellaneousSymbols)(e), _xmlUCSIsMiscellaneousSymbolsandArrows = Module._xmlUCSIsMiscellaneousSymbolsandArrows = (e) => (_xmlUCSIsMiscellaneousSymbolsandArrows = Module._xmlUCSIsMiscellaneousSymbolsandArrows = wasmExports.xmlUCSIsMiscellaneousSymbolsandArrows)(e), _xmlUCSIsMiscellaneousTechnical = Module._xmlUCSIsMiscellaneousTechnical = (e) => (_xmlUCSIsMiscellaneousTechnical = Module._xmlUCSIsMiscellaneousTechnical = wasmExports.xmlUCSIsMiscellaneousTechnical)(e), _xmlUCSIsMongolian = Module._xmlUCSIsMongolian = (e) => (_xmlUCSIsMongolian = Module._xmlUCSIsMongolian = wasmExports.xmlUCSIsMongolian)(e), _xmlUCSIsMusicalSymbols = Module._xmlUCSIsMusicalSymbols = (e) => (_xmlUCSIsMusicalSymbols = Module._xmlUCSIsMusicalSymbols = wasmExports.xmlUCSIsMusicalSymbols)(e), _xmlUCSIsMyanmar = Module._xmlUCSIsMyanmar = (e) => (_xmlUCSIsMyanmar = Module._xmlUCSIsMyanmar = wasmExports.xmlUCSIsMyanmar)(e), _xmlUCSIsNumberForms = Module._xmlUCSIsNumberForms = (e) => (_xmlUCSIsNumberForms = Module._xmlUCSIsNumberForms = wasmExports.xmlUCSIsNumberForms)(e), _xmlUCSIsOgham = Module._xmlUCSIsOgham = (e) => (_xmlUCSIsOgham = Module._xmlUCSIsOgham = wasmExports.xmlUCSIsOgham)(e), _xmlUCSIsOldItalic = Module._xmlUCSIsOldItalic = (e) => (_xmlUCSIsOldItalic = Module._xmlUCSIsOldItalic = wasmExports.xmlUCSIsOldItalic)(e), _xmlUCSIsOpticalCharacterRecognition = Module._xmlUCSIsOpticalCharacterRecognition = (e) => (_xmlUCSIsOpticalCharacterRecognition = Module._xmlUCSIsOpticalCharacterRecognition = wasmExports.xmlUCSIsOpticalCharacterRecognition)(e), _xmlUCSIsOriya = Module._xmlUCSIsOriya = (e) => (_xmlUCSIsOriya = Module._xmlUCSIsOriya = wasmExports.xmlUCSIsOriya)(e), _xmlUCSIsOsmanya = Module._xmlUCSIsOsmanya = (e) => (_xmlUCSIsOsmanya = Module._xmlUCSIsOsmanya = wasmExports.xmlUCSIsOsmanya)(e), _xmlUCSIsPhoneticExtensions = Module._xmlUCSIsPhoneticExtensions = (e) => (_xmlUCSIsPhoneticExtensions = Module._xmlUCSIsPhoneticExtensions = wasmExports.xmlUCSIsPhoneticExtensions)(e), _xmlUCSIsPrivateUse = Module._xmlUCSIsPrivateUse = (e) => (_xmlUCSIsPrivateUse = Module._xmlUCSIsPrivateUse = wasmExports.xmlUCSIsPrivateUse)(e), _xmlUCSIsPrivateUseArea = Module._xmlUCSIsPrivateUseArea = (e) => (_xmlUCSIsPrivateUseArea = Module._xmlUCSIsPrivateUseArea = wasmExports.xmlUCSIsPrivateUseArea)(e), _xmlUCSIsRunic = Module._xmlUCSIsRunic = (e) => (_xmlUCSIsRunic = Module._xmlUCSIsRunic = wasmExports.xmlUCSIsRunic)(e), _xmlUCSIsShavian = Module._xmlUCSIsShavian = (e) => (_xmlUCSIsShavian = Module._xmlUCSIsShavian = wasmExports.xmlUCSIsShavian)(e), _xmlUCSIsSinhala = Module._xmlUCSIsSinhala = (e) => (_xmlUCSIsSinhala = Module._xmlUCSIsSinhala = wasmExports.xmlUCSIsSinhala)(e), _xmlUCSIsSmallFormVariants = Module._xmlUCSIsSmallFormVariants = (e) => (_xmlUCSIsSmallFormVariants = Module._xmlUCSIsSmallFormVariants = wasmExports.xmlUCSIsSmallFormVariants)(e), _xmlUCSIsSpacingModifierLetters = Module._xmlUCSIsSpacingModifierLetters = (e) => (_xmlUCSIsSpacingModifierLetters = Module._xmlUCSIsSpacingModifierLetters = wasmExports.xmlUCSIsSpacingModifierLetters)(e), _xmlUCSIsSpecials = Module._xmlUCSIsSpecials = (e) => (_xmlUCSIsSpecials = Module._xmlUCSIsSpecials = wasmExports.xmlUCSIsSpecials)(e), _xmlUCSIsSuperscriptsandSubscripts = Module._xmlUCSIsSuperscriptsandSubscripts = (e) => (_xmlUCSIsSuperscriptsandSubscripts = Module._xmlUCSIsSuperscriptsandSubscripts = wasmExports.xmlUCSIsSuperscriptsandSubscripts)(e), _xmlUCSIsSupplementalArrowsA = Module._xmlUCSIsSupplementalArrowsA = (e) => (_xmlUCSIsSupplementalArrowsA = Module._xmlUCSIsSupplementalArrowsA = wasmExports.xmlUCSIsSupplementalArrowsA)(e), _xmlUCSIsSupplementalArrowsB = Module._xmlUCSIsSupplementalArrowsB = (e) => (_xmlUCSIsSupplementalArrowsB = Module._xmlUCSIsSupplementalArrowsB = wasmExports.xmlUCSIsSupplementalArrowsB)(e), _xmlUCSIsSupplementalMathematicalOperators = Module._xmlUCSIsSupplementalMathematicalOperators = (e) => (_xmlUCSIsSupplementalMathematicalOperators = Module._xmlUCSIsSupplementalMathematicalOperators = wasmExports.xmlUCSIsSupplementalMathematicalOperators)(e), _xmlUCSIsSupplementaryPrivateUseAreaA = Module._xmlUCSIsSupplementaryPrivateUseAreaA = (e) => (_xmlUCSIsSupplementaryPrivateUseAreaA = Module._xmlUCSIsSupplementaryPrivateUseAreaA = wasmExports.xmlUCSIsSupplementaryPrivateUseAreaA)(e), _xmlUCSIsSupplementaryPrivateUseAreaB = Module._xmlUCSIsSupplementaryPrivateUseAreaB = (e) => (_xmlUCSIsSupplementaryPrivateUseAreaB = Module._xmlUCSIsSupplementaryPrivateUseAreaB = wasmExports.xmlUCSIsSupplementaryPrivateUseAreaB)(e), _xmlUCSIsSyriac = Module._xmlUCSIsSyriac = (e) => (_xmlUCSIsSyriac = Module._xmlUCSIsSyriac = wasmExports.xmlUCSIsSyriac)(e), _xmlUCSIsTagalog = Module._xmlUCSIsTagalog = (e) => (_xmlUCSIsTagalog = Module._xmlUCSIsTagalog = wasmExports.xmlUCSIsTagalog)(e), _xmlUCSIsTagbanwa = Module._xmlUCSIsTagbanwa = (e) => (_xmlUCSIsTagbanwa = Module._xmlUCSIsTagbanwa = wasmExports.xmlUCSIsTagbanwa)(e), _xmlUCSIsTags = Module._xmlUCSIsTags = (e) => (_xmlUCSIsTags = Module._xmlUCSIsTags = wasmExports.xmlUCSIsTags)(e), _xmlUCSIsTaiLe = Module._xmlUCSIsTaiLe = (e) => (_xmlUCSIsTaiLe = Module._xmlUCSIsTaiLe = wasmExports.xmlUCSIsTaiLe)(e), _xmlUCSIsTaiXuanJingSymbols = Module._xmlUCSIsTaiXuanJingSymbols = (e) => (_xmlUCSIsTaiXuanJingSymbols = Module._xmlUCSIsTaiXuanJingSymbols = wasmExports.xmlUCSIsTaiXuanJingSymbols)(e), _xmlUCSIsTamil = Module._xmlUCSIsTamil = (e) => (_xmlUCSIsTamil = Module._xmlUCSIsTamil = wasmExports.xmlUCSIsTamil)(e), _xmlUCSIsTelugu = Module._xmlUCSIsTelugu = (e) => (_xmlUCSIsTelugu = Module._xmlUCSIsTelugu = wasmExports.xmlUCSIsTelugu)(e), _xmlUCSIsThaana = Module._xmlUCSIsThaana = (e) => (_xmlUCSIsThaana = Module._xmlUCSIsThaana = wasmExports.xmlUCSIsThaana)(e), _xmlUCSIsThai = Module._xmlUCSIsThai = (e) => (_xmlUCSIsThai = Module._xmlUCSIsThai = wasmExports.xmlUCSIsThai)(e), _xmlUCSIsTibetan = Module._xmlUCSIsTibetan = (e) => (_xmlUCSIsTibetan = Module._xmlUCSIsTibetan = wasmExports.xmlUCSIsTibetan)(e), _xmlUCSIsUgaritic = Module._xmlUCSIsUgaritic = (e) => (_xmlUCSIsUgaritic = Module._xmlUCSIsUgaritic = wasmExports.xmlUCSIsUgaritic)(e), _xmlUCSIsUnifiedCanadianAboriginalSyllabics = Module._xmlUCSIsUnifiedCanadianAboriginalSyllabics = (e) => (_xmlUCSIsUnifiedCanadianAboriginalSyllabics = Module._xmlUCSIsUnifiedCanadianAboriginalSyllabics = wasmExports.xmlUCSIsUnifiedCanadianAboriginalSyllabics)(e), _xmlUCSIsVariationSelectors = Module._xmlUCSIsVariationSelectors = (e) => (_xmlUCSIsVariationSelectors = Module._xmlUCSIsVariationSelectors = wasmExports.xmlUCSIsVariationSelectors)(e), _xmlUCSIsVariationSelectorsSupplement = Module._xmlUCSIsVariationSelectorsSupplement = (e) => (_xmlUCSIsVariationSelectorsSupplement = Module._xmlUCSIsVariationSelectorsSupplement = wasmExports.xmlUCSIsVariationSelectorsSupplement)(e), _xmlUCSIsYiRadicals = Module._xmlUCSIsYiRadicals = (e) => (_xmlUCSIsYiRadicals = Module._xmlUCSIsYiRadicals = wasmExports.xmlUCSIsYiRadicals)(e), _xmlUCSIsYiSyllables = Module._xmlUCSIsYiSyllables = (e) => (_xmlUCSIsYiSyllables = Module._xmlUCSIsYiSyllables = wasmExports.xmlUCSIsYiSyllables)(e), _xmlUCSIsYijingHexagramSymbols = Module._xmlUCSIsYijingHexagramSymbols = (e) => (_xmlUCSIsYijingHexagramSymbols = Module._xmlUCSIsYijingHexagramSymbols = wasmExports.xmlUCSIsYijingHexagramSymbols)(e), _xmlUCSIsCatCs = Module._xmlUCSIsCatCs = (e) => (_xmlUCSIsCatCs = Module._xmlUCSIsCatCs = wasmExports.xmlUCSIsCatCs)(e), ___small_fprintf = Module.___small_fprintf = (e, t, r2) => (___small_fprintf = Module.___small_fprintf = wasmExports.__small_fprintf)(e, t, r2), _xmlXPathBooleanFunction = Module._xmlXPathBooleanFunction = (e, t) => (_xmlXPathBooleanFunction = Module._xmlXPathBooleanFunction = wasmExports.xmlXPathBooleanFunction)(e, t), _xmlXPathCeilingFunction = Module._xmlXPathCeilingFunction = (e, t) => (_xmlXPathCeilingFunction = Module._xmlXPathCeilingFunction = wasmExports.xmlXPathCeilingFunction)(e, t), _xmlXPathCountFunction = Module._xmlXPathCountFunction = (e, t) => (_xmlXPathCountFunction = Module._xmlXPathCountFunction = wasmExports.xmlXPathCountFunction)(e, t), _xmlXPathConcatFunction = Module._xmlXPathConcatFunction = (e, t) => (_xmlXPathConcatFunction = Module._xmlXPathConcatFunction = wasmExports.xmlXPathConcatFunction)(e, t), _xmlXPathContainsFunction = Module._xmlXPathContainsFunction = (e, t) => (_xmlXPathContainsFunction = Module._xmlXPathContainsFunction = wasmExports.xmlXPathContainsFunction)(e, t), _xmlXPathIdFunction = Module._xmlXPathIdFunction = (e, t) => (_xmlXPathIdFunction = Module._xmlXPathIdFunction = wasmExports.xmlXPathIdFunction)(e, t), _xmlXPathFalseFunction = Module._xmlXPathFalseFunction = (e, t) => (_xmlXPathFalseFunction = Module._xmlXPathFalseFunction = wasmExports.xmlXPathFalseFunction)(e, t), _xmlXPathFloorFunction = Module._xmlXPathFloorFunction = (e, t) => (_xmlXPathFloorFunction = Module._xmlXPathFloorFunction = wasmExports.xmlXPathFloorFunction)(e, t), _xmlXPathLastFunction = Module._xmlXPathLastFunction = (e, t) => (_xmlXPathLastFunction = Module._xmlXPathLastFunction = wasmExports.xmlXPathLastFunction)(e, t), _xmlXPathLangFunction = Module._xmlXPathLangFunction = (e, t) => (_xmlXPathLangFunction = Module._xmlXPathLangFunction = wasmExports.xmlXPathLangFunction)(e, t), _xmlXPathLocalNameFunction = Module._xmlXPathLocalNameFunction = (e, t) => (_xmlXPathLocalNameFunction = Module._xmlXPathLocalNameFunction = wasmExports.xmlXPathLocalNameFunction)(e, t), _xmlXPathNotFunction = Module._xmlXPathNotFunction = (e, t) => (_xmlXPathNotFunction = Module._xmlXPathNotFunction = wasmExports.xmlXPathNotFunction)(e, t), _xmlXPathNamespaceURIFunction = Module._xmlXPathNamespaceURIFunction = (e, t) => (_xmlXPathNamespaceURIFunction = Module._xmlXPathNamespaceURIFunction = wasmExports.xmlXPathNamespaceURIFunction)(e, t), _xmlXPathNormalizeFunction = Module._xmlXPathNormalizeFunction = (e, t) => (_xmlXPathNormalizeFunction = Module._xmlXPathNormalizeFunction = wasmExports.xmlXPathNormalizeFunction)(e, t), _xmlXPathNumberFunction = Module._xmlXPathNumberFunction = (e, t) => (_xmlXPathNumberFunction = Module._xmlXPathNumberFunction = wasmExports.xmlXPathNumberFunction)(e, t), _xmlXPathPositionFunction = Module._xmlXPathPositionFunction = (e, t) => (_xmlXPathPositionFunction = Module._xmlXPathPositionFunction = wasmExports.xmlXPathPositionFunction)(e, t), _xmlXPathRoundFunction = Module._xmlXPathRoundFunction = (e, t) => (_xmlXPathRoundFunction = Module._xmlXPathRoundFunction = wasmExports.xmlXPathRoundFunction)(e, t), _xmlXPathStringFunction = Module._xmlXPathStringFunction = (e, t) => (_xmlXPathStringFunction = Module._xmlXPathStringFunction = wasmExports.xmlXPathStringFunction)(e, t), _xmlXPathStringLengthFunction = Module._xmlXPathStringLengthFunction = (e, t) => (_xmlXPathStringLengthFunction = Module._xmlXPathStringLengthFunction = wasmExports.xmlXPathStringLengthFunction)(e, t), _xmlXPathStartsWithFunction = Module._xmlXPathStartsWithFunction = (e, t) => (_xmlXPathStartsWithFunction = Module._xmlXPathStartsWithFunction = wasmExports.xmlXPathStartsWithFunction)(e, t), _xmlXPathSubstringFunction = Module._xmlXPathSubstringFunction = (e, t) => (_xmlXPathSubstringFunction = Module._xmlXPathSubstringFunction = wasmExports.xmlXPathSubstringFunction)(e, t), _xmlXPathSubstringBeforeFunction = Module._xmlXPathSubstringBeforeFunction = (e, t) => (_xmlXPathSubstringBeforeFunction = Module._xmlXPathSubstringBeforeFunction = wasmExports.xmlXPathSubstringBeforeFunction)(e, t), _xmlXPathSubstringAfterFunction = Module._xmlXPathSubstringAfterFunction = (e, t) => (_xmlXPathSubstringAfterFunction = Module._xmlXPathSubstringAfterFunction = wasmExports.xmlXPathSubstringAfterFunction)(e, t), _xmlXPathSumFunction = Module._xmlXPathSumFunction = (e, t) => (_xmlXPathSumFunction = Module._xmlXPathSumFunction = wasmExports.xmlXPathSumFunction)(e, t), _xmlXPathTrueFunction = Module._xmlXPathTrueFunction = (e, t) => (_xmlXPathTrueFunction = Module._xmlXPathTrueFunction = wasmExports.xmlXPathTrueFunction)(e, t), _xmlXPathTranslateFunction = Module._xmlXPathTranslateFunction = (e, t) => (_xmlXPathTranslateFunction = Module._xmlXPathTranslateFunction = wasmExports.xmlXPathTranslateFunction)(e, t), _xmlXPathNextSelf = Module._xmlXPathNextSelf = (e, t) => (_xmlXPathNextSelf = Module._xmlXPathNextSelf = wasmExports.xmlXPathNextSelf)(e, t), _xmlXPathNextChild = Module._xmlXPathNextChild = (e, t) => (_xmlXPathNextChild = Module._xmlXPathNextChild = wasmExports.xmlXPathNextChild)(e, t), _xmlXPathNextDescendant = Module._xmlXPathNextDescendant = (e, t) => (_xmlXPathNextDescendant = Module._xmlXPathNextDescendant = wasmExports.xmlXPathNextDescendant)(e, t), _xmlXPathNextDescendantOrSelf = Module._xmlXPathNextDescendantOrSelf = (e, t) => (_xmlXPathNextDescendantOrSelf = Module._xmlXPathNextDescendantOrSelf = wasmExports.xmlXPathNextDescendantOrSelf)(e, t), _xmlXPathNextParent = Module._xmlXPathNextParent = (e, t) => (_xmlXPathNextParent = Module._xmlXPathNextParent = wasmExports.xmlXPathNextParent)(e, t), _xmlXPathNextAncestor = Module._xmlXPathNextAncestor = (e, t) => (_xmlXPathNextAncestor = Module._xmlXPathNextAncestor = wasmExports.xmlXPathNextAncestor)(e, t), _xmlXPathNextAncestorOrSelf = Module._xmlXPathNextAncestorOrSelf = (e, t) => (_xmlXPathNextAncestorOrSelf = Module._xmlXPathNextAncestorOrSelf = wasmExports.xmlXPathNextAncestorOrSelf)(e, t), _xmlXPathNextFollowingSibling = Module._xmlXPathNextFollowingSibling = (e, t) => (_xmlXPathNextFollowingSibling = Module._xmlXPathNextFollowingSibling = wasmExports.xmlXPathNextFollowingSibling)(e, t), _xmlXPathNextPrecedingSibling = Module._xmlXPathNextPrecedingSibling = (e, t) => (_xmlXPathNextPrecedingSibling = Module._xmlXPathNextPrecedingSibling = wasmExports.xmlXPathNextPrecedingSibling)(e, t), _xmlXPathNextFollowing = Module._xmlXPathNextFollowing = (e, t) => (_xmlXPathNextFollowing = Module._xmlXPathNextFollowing = wasmExports.xmlXPathNextFollowing)(e, t), _xmlXPathNextNamespace = Module._xmlXPathNextNamespace = (e, t) => (_xmlXPathNextNamespace = Module._xmlXPathNextNamespace = wasmExports.xmlXPathNextNamespace)(e, t), _xmlXPathNextAttribute = Module._xmlXPathNextAttribute = (e, t) => (_xmlXPathNextAttribute = Module._xmlXPathNextAttribute = wasmExports.xmlXPathNextAttribute)(e, t), _zcalloc = Module._zcalloc = (e, t, r2) => (_zcalloc = Module._zcalloc = wasmExports.zcalloc)(e, t, r2), _zcfree = Module._zcfree = (e, t) => (_zcfree = Module._zcfree = wasmExports.zcfree)(e, t), _strerror = Module._strerror = (e) => (_strerror = Module._strerror = wasmExports.strerror)(e), ___dl_seterr = (e, t) => (___dl_seterr = wasmExports.__dl_seterr)(e, t), _putc = Module._putc = (e, t) => (_putc = Module._putc = wasmExports.putc)(e, t), _gmtime = Module._gmtime = (e) => (_gmtime = Module._gmtime = wasmExports.gmtime)(e), _htonl = (e) => (_htonl = wasmExports.htonl)(e), _htons = (e) => (_htons = wasmExports.htons)(e), _ioctl = Module._ioctl = (e, t, r2) => (_ioctl = Module._ioctl = wasmExports.ioctl)(e, t, r2), _emscripten_builtin_memalign = (e, t) => (_emscripten_builtin_memalign = wasmExports.emscripten_builtin_memalign)(e, t), _ntohs = (e) => (_ntohs = wasmExports.ntohs)(e), _srand = Module._srand = (e) => (_srand = Module._srand = wasmExports.srand)(e), _rand = Module._rand = () => (_rand = Module._rand = wasmExports.rand)(), __emscripten_timeout = (e, t) => (__emscripten_timeout = wasmExports._emscripten_timeout)(e, t), ___floatsitf = Module.___floatsitf = (e, t) => (___floatsitf = Module.___floatsitf = wasmExports.__floatsitf)(e, t), ___multf3 = Module.___multf3 = (e, t, r2, a2, o4) => (___multf3 = Module.___multf3 = wasmExports.__multf3)(e, t, r2, a2, o4), ___extenddftf2 = Module.___extenddftf2 = (e, t) => (___extenddftf2 = Module.___extenddftf2 = wasmExports.__extenddftf2)(e, t), ___getf2 = Module.___getf2 = (e, t, r2, a2) => (___getf2 = Module.___getf2 = wasmExports.__getf2)(e, t, r2, a2), ___subtf3 = Module.___subtf3 = (e, t, r2, a2, o4) => (___subtf3 = Module.___subtf3 = wasmExports.__subtf3)(e, t, r2, a2, o4), ___letf2 = Module.___letf2 = (e, t, r2, a2) => (___letf2 = Module.___letf2 = wasmExports.__letf2)(e, t, r2, a2), ___lttf2 = Module.___lttf2 = (e, t, r2, a2) => (___lttf2 = Module.___lttf2 = wasmExports.__lttf2)(e, t, r2, a2), _setThrew = (e, t) => (_setThrew = wasmExports.setThrew)(e, t), __emscripten_tempret_set = (e) => (__emscripten_tempret_set = wasmExports._emscripten_tempret_set)(e), __emscripten_tempret_get = () => (__emscripten_tempret_get = wasmExports._emscripten_tempret_get)(), ___fixtfsi = Module.___fixtfsi = (e, t) => (___fixtfsi = Module.___fixtfsi = wasmExports.__fixtfsi)(e, t), __emscripten_stack_restore = (e) => (__emscripten_stack_restore = wasmExports._emscripten_stack_restore)(e), __emscripten_stack_alloc = (e) => (__emscripten_stack_alloc = wasmExports._emscripten_stack_alloc)(e), _emscripten_stack_get_current = () => (_emscripten_stack_get_current = wasmExports.emscripten_stack_get_current)(), ___wasm_apply_data_relocs = () => (___wasm_apply_data_relocs = wasmExports.__wasm_apply_data_relocs)(), _ScanKeywords = Module._ScanKeywords = 18770052, _stderr = Module._stderr = 18792480, _stdout = Module._stdout = 18792784, _TopMemoryContext = Module._TopMemoryContext = 18830716, _MainLWLockArray = Module._MainLWLockArray = 18800668, _MyProc = Module._MyProc = 18802328, _MyProcPid = Module._MyProcPid = 18824228, _MyLatch = Module._MyLatch = 18824260, _CurrentMemoryContext = Module._CurrentMemoryContext = 18830712, _InterruptPending = Module._InterruptPending = 18824092, _pg_global_prng_state = Module._pg_global_prng_state = 18936304, _CurrentResourceOwner = Module._CurrentResourceOwner = 18830692, _InterruptHoldoffCount = Module._InterruptHoldoffCount = 18824132, _IsUnderPostmaster = Module._IsUnderPostmaster = 18824165, _wal_level = Module._wal_level = 18758340, _MyDatabaseId = Module._MyDatabaseId = 18824148, _error_context_stack = Module._error_context_stack = 18816816, _PG_exception_stack = Module._PG_exception_stack = 18816820, ___THREW__ = Module.___THREW__ = 18950052, ___threwValue = Module.___threwValue = 18950056, _ShmemVariableCache = Module._ShmemVariableCache = 18849760, _shmem_startup_hook = Module._shmem_startup_hook = 18794508, _debug_query_string = Module._debug_query_string = 18848300, _CritSectionCount = Module._CritSectionCount = 18824140, _old_snapshot_threshold = Module._old_snapshot_threshold = 18823756, _TopTransactionResourceOwner = Module._TopTransactionResourceOwner = 18830700, _LocalBufferBlockPointers = Module._LocalBufferBlockPointers = 18800556, _BufferBlocks = Module._BufferBlocks = 18795304, _pgBufferUsage = Module._pgBufferUsage = 18813728, _GUC_check_errdetail_string = Module._GUC_check_errdetail_string = 18814680, _NBuffers = Module._NBuffers = 18690456, _BufferDescriptors = Module._BufferDescriptors = 18795300, _ParallelWorkerNumber = Module._ParallelWorkerNumber = 18767008, _stdin = Module._stdin = 18792632, _ScanKeywordTokens = Module._ScanKeywordTokens = 17487664, _post_parse_analyze_hook = Module._post_parse_analyze_hook = 18802584, _progname = Module._progname = 18848060, _DataDir = Module._DataDir = 18824144, _MyStartTime = Module._MyStartTime = 18824232, _MyProcPort = Module._MyProcPort = 18824248, _Log_directory = Module._Log_directory = 18803120, _Log_filename = Module._Log_filename = 18803124, _ConfigReloadPending = Module._ConfigReloadPending = 18803272, _ShutdownRequestPending = Module._ShutdownRequestPending = 18803276, _process_shared_preload_libraries_in_progress = Module._process_shared_preload_libraries_in_progress = 18824080, _wal_segment_size = Module._wal_segment_size = 18758360, _application_name = Module._application_name = 18815988, _XactIsoLevel = Module._XactIsoLevel = 18758700, _RmgrTable = Module._RmgrTable = 18758816, _CacheMemoryContext = Module._CacheMemoryContext = 18830728, _TopTransactionContext = Module._TopTransactionContext = 18830736, _TTSOpsVirtual = Module._TTSOpsVirtual = 18638668, _WalReceiverFunctions = Module._WalReceiverFunctions = 18803712, _TTSOpsMinimalTuple = Module._TTSOpsMinimalTuple = 18638764, _cluster_name = Module._cluster_name = 18640444, _work_mem = Module._work_mem = 18690432, _ClientAuthentication_hook = Module._ClientAuthentication_hook = 18804032, _cma_rsize = Module._cma_rsize = 18848108, _SOCKET_DATA = Module._SOCKET_DATA = 18854312, _SOCKET_FILE = Module._SOCKET_FILE = 18854308, _TTSOpsHeapTuple = Module._TTSOpsHeapTuple = 18638716, _SnapshotAnyData = Module._SnapshotAnyData = 18690240, _ExecutorStart_hook = Module._ExecutorStart_hook = 18813600, _ExecutorRun_hook = Module._ExecutorRun_hook = 18813604, _ExecutorFinish_hook = Module._ExecutorFinish_hook = 18813608, _ExecutorEnd_hook = Module._ExecutorEnd_hook = 18813612, _SPI_processed = Module._SPI_processed = 18813624, _SPI_tuptable = Module._SPI_tuptable = 18813632, _SPI_result = Module._SPI_result = 18813636, _pgWalUsage = Module._pgWalUsage = 18813840, _cpu_operator_cost = Module._cpu_operator_cost = 18638912, _planner_hook = Module._planner_hook = 18813876, _maintenance_work_mem = Module._maintenance_work_mem = 18690448, _max_parallel_maintenance_workers = Module._max_parallel_maintenance_workers = 18690452, _cpu_tuple_cost = Module._cpu_tuple_cost = 18638896, _seq_page_cost = Module._seq_page_cost = 18638880, _check_function_bodies = Module._check_function_bodies = 18640389, _quote_all_identifiers = Module._quote_all_identifiers = 18848065, _extra_float_digits = Module._extra_float_digits = 18692128, _IntervalStyle = Module._IntervalStyle = 18824172, _pg_crc32_table = Module._pg_crc32_table = 18115504, _oldSnapshotControl = Module._oldSnapshotControl = 18823760, _shmem_request_hook = Module._shmem_request_hook = 18824084, _DateStyle = Module._DateStyle = 18690420, _pg_number_of_ones = Module._pg_number_of_ones = 18433360, _xmlStructuredError = Module._xmlStructuredError = 18936668, _xmlStructuredErrorContext = Module._xmlStructuredErrorContext = 18936676, _xmlGenericErrorContext = Module._xmlGenericErrorContext = 18936672, _xmlGenericError = Module._xmlGenericError = 18774356, _xmlIsBaseCharGroup = Module._xmlIsBaseCharGroup = 18774120, _xmlIsDigitGroup = Module._xmlIsDigitGroup = 18774152, _xmlIsCombiningGroup = Module._xmlIsCombiningGroup = 18774136, _xmlIsExtenderGroup = Module._xmlIsExtenderGroup = 18774168, _xmlFree = Module._xmlFree = 18774320, _ProcessUtility_hook = Module._ProcessUtility_hook = 18848012, _single_mode_feed = Module._single_mode_feed = 18848076, _cma_wsize = Module._cma_wsize = 18848116, _check_password_hook = Module._check_password_hook = 18850784, _IDB_STAGE = Module._IDB_STAGE = 18854320, _IDB_PIPE_FP = Module._IDB_PIPE_FP = 18854316, _pg_scram_mech = Module._pg_scram_mech = 18774064, _pg_g_threadlock = Module._pg_g_threadlock = 18772168, _pgresStatus = Module._pgresStatus = 18773856, _xmlIsPubidChar_tab = Module._xmlIsPubidChar_tab = 18433648, _xmlGetWarningsDefaultValue = Module._xmlGetWarningsDefaultValue = 18774348, _xmlMalloc = Module._xmlMalloc = 18774324, _xmlRealloc = Module._xmlRealloc = 18774332, _xmlLastError = Module._xmlLastError = 18936688, _xmlMallocAtomic = Module._xmlMallocAtomic = 18774328, _xmlMemStrdup = Module._xmlMemStrdup = 18774336, _xmlBufferAllocScheme = Module._xmlBufferAllocScheme = 18774340, _xmlDefaultBufferSize = Module._xmlDefaultBufferSize = 18774344, _xmlParserDebugEntities = Module._xmlParserDebugEntities = 18936628, _xmlDoValidityCheckingDefaultValue = Module._xmlDoValidityCheckingDefaultValue = 18936632, _xmlLoadExtDtdDefaultValue = Module._xmlLoadExtDtdDefaultValue = 18936636, _xmlPedanticParserDefaultValue = Module._xmlPedanticParserDefaultValue = 18936640, _xmlLineNumbersDefaultValue = Module._xmlLineNumbersDefaultValue = 18936644, _xmlKeepBlanksDefaultValue = Module._xmlKeepBlanksDefaultValue = 18774352, _xmlSubstituteEntitiesDefaultValue = Module._xmlSubstituteEntitiesDefaultValue = 18936648, _xmlRegisterNodeDefaultValue = Module._xmlRegisterNodeDefaultValue = 18936652, _xmlDeregisterNodeDefaultValue = Module._xmlDeregisterNodeDefaultValue = 18936656, _xmlParserInputBufferCreateFilenameValue = Module._xmlParserInputBufferCreateFilenameValue = 18936660, _xmlOutputBufferCreateFilenameValue = Module._xmlOutputBufferCreateFilenameValue = 18936664, _xmlIndentTreeOutput = Module._xmlIndentTreeOutput = 18774360, _xmlTreeIndentString = Module._xmlTreeIndentString = 18774364, _xmlSaveNoEmptyTags = Module._xmlSaveNoEmptyTags = 18936680, _xmlDefaultSAXHandler = Module._xmlDefaultSAXHandler = 18774368, _xmlDefaultSAXLocator = Module._xmlDefaultSAXLocator = 18774480, _xmlParserMaxDepth = Module._xmlParserMaxDepth = 18775140, _xmlStringText = Module._xmlStringText = 18435456, _xmlStringComment = Module._xmlStringComment = 18435471, _xmlStringTextNoenc = Module._xmlStringTextNoenc = 18435461, _xmlXPathNAN = Module._xmlXPathNAN = 18937352, _xmlXPathNINF = Module._xmlXPathNINF = 18937368, _xmlXPathPINF = Module._xmlXPathPINF = 18937360, _z_errmsg = Module._z_errmsg = 18791696, __length_code = Module.__length_code = 18455120, __dist_code = Module.__dist_code = 18454608;
    function invoke_i(e) {
      var t = stackSave();
      try {
        return getWasmTableEntry(e)();
      } catch (r2) {
        if (stackRestore(t), r2 !== r2 + 0) throw r2;
        _setThrew(1, 0);
      }
    }
    function invoke_v(e) {
      var t = stackSave();
      try {
        getWasmTableEntry(e)();
      } catch (r2) {
        if (stackRestore(t), r2 !== r2 + 0) throw r2;
        _setThrew(1, 0);
      }
    }
    function invoke_vi(e, t) {
      var r2 = stackSave();
      try {
        getWasmTableEntry(e)(t);
      } catch (a2) {
        if (stackRestore(r2), a2 !== a2 + 0) throw a2;
        _setThrew(1, 0);
      }
    }
    function invoke_iii(e, t, r2) {
      var a2 = stackSave();
      try {
        return getWasmTableEntry(e)(t, r2);
      } catch (o4) {
        if (stackRestore(a2), o4 !== o4 + 0) throw o4;
        _setThrew(1, 0);
      }
    }
    function invoke_iiiiii(e, t, r2, a2, o4, s4) {
      var l4 = stackSave();
      try {
        return getWasmTableEntry(e)(t, r2, a2, o4, s4);
      } catch (n3) {
        if (stackRestore(l4), n3 !== n3 + 0) throw n3;
        _setThrew(1, 0);
      }
    }
    function invoke_viii(e, t, r2, a2) {
      var o4 = stackSave();
      try {
        getWasmTableEntry(e)(t, r2, a2);
      } catch (s4) {
        if (stackRestore(o4), s4 !== s4 + 0) throw s4;
        _setThrew(1, 0);
      }
    }
    function invoke_viiiiiii(e, t, r2, a2, o4, s4, l4, n3) {
      var _3 = stackSave();
      try {
        getWasmTableEntry(e)(t, r2, a2, o4, s4, l4, n3);
      } catch (m4) {
        if (stackRestore(_3), m4 !== m4 + 0) throw m4;
        _setThrew(1, 0);
      }
    }
    function invoke_iiii(e, t, r2, a2) {
      var o4 = stackSave();
      try {
        return getWasmTableEntry(e)(t, r2, a2);
      } catch (s4) {
        if (stackRestore(o4), s4 !== s4 + 0) throw s4;
        _setThrew(1, 0);
      }
    }
    function invoke_viiii(e, t, r2, a2, o4) {
      var s4 = stackSave();
      try {
        getWasmTableEntry(e)(t, r2, a2, o4);
      } catch (l4) {
        if (stackRestore(s4), l4 !== l4 + 0) throw l4;
        _setThrew(1, 0);
      }
    }
    function invoke_iiiii(e, t, r2, a2, o4) {
      var s4 = stackSave();
      try {
        return getWasmTableEntry(e)(t, r2, a2, o4);
      } catch (l4) {
        if (stackRestore(s4), l4 !== l4 + 0) throw l4;
        _setThrew(1, 0);
      }
    }
    function invoke_vii(e, t, r2) {
      var a2 = stackSave();
      try {
        getWasmTableEntry(e)(t, r2);
      } catch (o4) {
        if (stackRestore(a2), o4 !== o4 + 0) throw o4;
        _setThrew(1, 0);
      }
    }
    function invoke_ii(e, t) {
      var r2 = stackSave();
      try {
        return getWasmTableEntry(e)(t);
      } catch (a2) {
        if (stackRestore(r2), a2 !== a2 + 0) throw a2;
        _setThrew(1, 0);
      }
    }
    function invoke_viiiiiiii(e, t, r2, a2, o4, s4, l4, n3, _3) {
      var m4 = stackSave();
      try {
        getWasmTableEntry(e)(t, r2, a2, o4, s4, l4, n3, _3);
      } catch (p3) {
        if (stackRestore(m4), p3 !== p3 + 0) throw p3;
        _setThrew(1, 0);
      }
    }
    function invoke_viiiii(e, t, r2, a2, o4, s4) {
      var l4 = stackSave();
      try {
        getWasmTableEntry(e)(t, r2, a2, o4, s4);
      } catch (n3) {
        if (stackRestore(l4), n3 !== n3 + 0) throw n3;
        _setThrew(1, 0);
      }
    }
    function invoke_ij(e, t) {
      var r2 = stackSave();
      try {
        return getWasmTableEntry(e)(t);
      } catch (a2) {
        if (stackRestore(r2), a2 !== a2 + 0) throw a2;
        _setThrew(1, 0);
      }
    }
    function invoke_ji(e, t) {
      var r2 = stackSave();
      try {
        return getWasmTableEntry(e)(t);
      } catch (a2) {
        if (stackRestore(r2), a2 !== a2 + 0) throw a2;
        return _setThrew(1, 0), 0n;
      }
    }
    function invoke_ijiiiiii(e, t, r2, a2, o4, s4, l4, n3) {
      var _3 = stackSave();
      try {
        return getWasmTableEntry(e)(t, r2, a2, o4, s4, l4, n3);
      } catch (m4) {
        if (stackRestore(_3), m4 !== m4 + 0) throw m4;
        _setThrew(1, 0);
      }
    }
    function invoke_vij(e, t, r2) {
      var a2 = stackSave();
      try {
        getWasmTableEntry(e)(t, r2);
      } catch (o4) {
        if (stackRestore(a2), o4 !== o4 + 0) throw o4;
        _setThrew(1, 0);
      }
    }
    function invoke_vj(e, t) {
      var r2 = stackSave();
      try {
        getWasmTableEntry(e)(t);
      } catch (a2) {
        if (stackRestore(r2), a2 !== a2 + 0) throw a2;
        _setThrew(1, 0);
      }
    }
    function invoke_viijii(e, t, r2, a2, o4, s4) {
      var l4 = stackSave();
      try {
        getWasmTableEntry(e)(t, r2, a2, o4, s4);
      } catch (n3) {
        if (stackRestore(l4), n3 !== n3 + 0) throw n3;
        _setThrew(1, 0);
      }
    }
    function invoke_iiiiiji(e, t, r2, a2, o4, s4, l4) {
      var n3 = stackSave();
      try {
        return getWasmTableEntry(e)(t, r2, a2, o4, s4, l4);
      } catch (_3) {
        if (stackRestore(n3), _3 !== _3 + 0) throw _3;
        _setThrew(1, 0);
      }
    }
    function invoke_viijiiii(e, t, r2, a2, o4, s4, l4, n3) {
      var _3 = stackSave();
      try {
        getWasmTableEntry(e)(t, r2, a2, o4, s4, l4, n3);
      } catch (m4) {
        if (stackRestore(_3), m4 !== m4 + 0) throw m4;
        _setThrew(1, 0);
      }
    }
    function invoke_viij(e, t, r2, a2) {
      var o4 = stackSave();
      try {
        getWasmTableEntry(e)(t, r2, a2);
      } catch (s4) {
        if (stackRestore(o4), s4 !== s4 + 0) throw s4;
        _setThrew(1, 0);
      }
    }
    function invoke_jiiiiiiii(e, t, r2, a2, o4, s4, l4, n3, _3) {
      var m4 = stackSave();
      try {
        return getWasmTableEntry(e)(t, r2, a2, o4, s4, l4, n3, _3);
      } catch (p3) {
        if (stackRestore(m4), p3 !== p3 + 0) throw p3;
        return _setThrew(1, 0), 0n;
      }
    }
    function invoke_jiiiii(e, t, r2, a2, o4, s4) {
      var l4 = stackSave();
      try {
        return getWasmTableEntry(e)(t, r2, a2, o4, s4);
      } catch (n3) {
        if (stackRestore(l4), n3 !== n3 + 0) throw n3;
        return _setThrew(1, 0), 0n;
      }
    }
    function invoke_iiiiiiiii(e, t, r2, a2, o4, s4, l4, n3, _3) {
      var m4 = stackSave();
      try {
        return getWasmTableEntry(e)(t, r2, a2, o4, s4, l4, n3, _3);
      } catch (p3) {
        if (stackRestore(m4), p3 !== p3 + 0) throw p3;
        _setThrew(1, 0);
      }
    }
    function invoke_vji(e, t, r2) {
      var a2 = stackSave();
      try {
        getWasmTableEntry(e)(t, r2);
      } catch (o4) {
        if (stackRestore(a2), o4 !== o4 + 0) throw o4;
        _setThrew(1, 0);
      }
    }
    function invoke_iiiijii(e, t, r2, a2, o4, s4, l4) {
      var n3 = stackSave();
      try {
        return getWasmTableEntry(e)(t, r2, a2, o4, s4, l4);
      } catch (_3) {
        if (stackRestore(n3), _3 !== _3 + 0) throw _3;
        _setThrew(1, 0);
      }
    }
    function invoke_vijiji(e, t, r2, a2, o4, s4) {
      var l4 = stackSave();
      try {
        getWasmTableEntry(e)(t, r2, a2, o4, s4);
      } catch (n3) {
        if (stackRestore(l4), n3 !== n3 + 0) throw n3;
        _setThrew(1, 0);
      }
    }
    function invoke_viji(e, t, r2, a2) {
      var o4 = stackSave();
      try {
        getWasmTableEntry(e)(t, r2, a2);
      } catch (s4) {
        if (stackRestore(o4), s4 !== s4 + 0) throw s4;
        _setThrew(1, 0);
      }
    }
    function invoke_iiij(e, t, r2, a2) {
      var o4 = stackSave();
      try {
        return getWasmTableEntry(e)(t, r2, a2);
      } catch (s4) {
        if (stackRestore(o4), s4 !== s4 + 0) throw s4;
        _setThrew(1, 0);
      }
    }
    function invoke_iiiiiiii(e, t, r2, a2, o4, s4, l4, n3) {
      var _3 = stackSave();
      try {
        return getWasmTableEntry(e)(t, r2, a2, o4, s4, l4, n3);
      } catch (m4) {
        if (stackRestore(_3), m4 !== m4 + 0) throw m4;
        _setThrew(1, 0);
      }
    }
    function invoke_iiiiiii(e, t, r2, a2, o4, s4, l4) {
      var n3 = stackSave();
      try {
        return getWasmTableEntry(e)(t, r2, a2, o4, s4, l4);
      } catch (_3) {
        if (stackRestore(n3), _3 !== _3 + 0) throw _3;
        _setThrew(1, 0);
      }
    }
    function invoke_di(e, t) {
      var r2 = stackSave();
      try {
        return getWasmTableEntry(e)(t);
      } catch (a2) {
        if (stackRestore(r2), a2 !== a2 + 0) throw a2;
        _setThrew(1, 0);
      }
    }
    function invoke_id(e, t) {
      var r2 = stackSave();
      try {
        return getWasmTableEntry(e)(t);
      } catch (a2) {
        if (stackRestore(r2), a2 !== a2 + 0) throw a2;
        _setThrew(1, 0);
      }
    }
    function invoke_ijiiiii(e, t, r2, a2, o4, s4, l4) {
      var n3 = stackSave();
      try {
        return getWasmTableEntry(e)(t, r2, a2, o4, s4, l4);
      } catch (_3) {
        if (stackRestore(n3), _3 !== _3 + 0) throw _3;
        _setThrew(1, 0);
      }
    }
    function invoke_jiiii(e, t, r2, a2, o4) {
      var s4 = stackSave();
      try {
        return getWasmTableEntry(e)(t, r2, a2, o4);
      } catch (l4) {
        if (stackRestore(s4), l4 !== l4 + 0) throw l4;
        return _setThrew(1, 0), 0n;
      }
    }
    function invoke_viiiiii(e, t, r2, a2, o4, s4, l4) {
      var n3 = stackSave();
      try {
        getWasmTableEntry(e)(t, r2, a2, o4, s4, l4);
      } catch (_3) {
        if (stackRestore(n3), _3 !== _3 + 0) throw _3;
        _setThrew(1, 0);
      }
    }
    function invoke_viiiiiiiiiiii(e, t, r2, a2, o4, s4, l4, n3, _3, m4, p3, d2, g6) {
      var c2 = stackSave();
      try {
        getWasmTableEntry(e)(t, r2, a2, o4, s4, l4, n3, _3, m4, p3, d2, g6);
      } catch (f3) {
        if (stackRestore(c2), f3 !== f3 + 0) throw f3;
        _setThrew(1, 0);
      }
    }
    function invoke_jii(e, t, r2) {
      var a2 = stackSave();
      try {
        return getWasmTableEntry(e)(t, r2);
      } catch (o4) {
        if (stackRestore(a2), o4 !== o4 + 0) throw o4;
        return _setThrew(1, 0), 0n;
      }
    }
    function invoke_iiiij(e, t, r2, a2, o4) {
      var s4 = stackSave();
      try {
        return getWasmTableEntry(e)(t, r2, a2, o4);
      } catch (l4) {
        if (stackRestore(s4), l4 !== l4 + 0) throw l4;
        _setThrew(1, 0);
      }
    }
    function invoke_iiiiiiiiii(e, t, r2, a2, o4, s4, l4, n3, _3, m4) {
      var p3 = stackSave();
      try {
        return getWasmTableEntry(e)(t, r2, a2, o4, s4, l4, n3, _3, m4);
      } catch (d2) {
        if (stackRestore(p3), d2 !== d2 + 0) throw d2;
        _setThrew(1, 0);
      }
    }
    function invoke_viiji(e, t, r2, a2, o4) {
      var s4 = stackSave();
      try {
        getWasmTableEntry(e)(t, r2, a2, o4);
      } catch (l4) {
        if (stackRestore(s4), l4 !== l4 + 0) throw l4;
        _setThrew(1, 0);
      }
    }
    function invoke_iiji(e, t, r2, a2) {
      var o4 = stackSave();
      try {
        return getWasmTableEntry(e)(t, r2, a2);
      } catch (s4) {
        if (stackRestore(o4), s4 !== s4 + 0) throw s4;
        _setThrew(1, 0);
      }
    }
    function invoke_vid(e, t, r2) {
      var a2 = stackSave();
      try {
        getWasmTableEntry(e)(t, r2);
      } catch (o4) {
        if (stackRestore(a2), o4 !== o4 + 0) throw o4;
        _setThrew(1, 0);
      }
    }
    function invoke_viiiiiiiii(e, t, r2, a2, o4, s4, l4, n3, _3, m4) {
      var p3 = stackSave();
      try {
        getWasmTableEntry(e)(t, r2, a2, o4, s4, l4, n3, _3, m4);
      } catch (d2) {
        if (stackRestore(p3), d2 !== d2 + 0) throw d2;
        _setThrew(1, 0);
      }
    }
    function invoke_viiij(e, t, r2, a2, o4) {
      var s4 = stackSave();
      try {
        getWasmTableEntry(e)(t, r2, a2, o4);
      } catch (l4) {
        if (stackRestore(s4), l4 !== l4 + 0) throw l4;
        _setThrew(1, 0);
      }
    }
    function invoke_iiiiiiiiiiiiiiiii(e, t, r2, a2, o4, s4, l4, n3, _3, m4, p3, d2, g6, c2, f3, u3, w4) {
      var h3 = stackSave();
      try {
        return getWasmTableEntry(e)(t, r2, a2, o4, s4, l4, n3, _3, m4, p3, d2, g6, c2, f3, u3, w4);
      } catch (S3) {
        if (stackRestore(h3), S3 !== S3 + 0) throw S3;
        _setThrew(1, 0);
      }
    }
    Module.addRunDependency = addRunDependency, Module.removeRunDependency = removeRunDependency, Module.callMain = callMain, Module.ccall = ccall, Module.cwrap = cwrap, Module.setValue = setValue, Module.getValue = getValue, Module.UTF8ToString = UTF8ToString, Module.stringToNewUTF8 = stringToNewUTF8, Module.stringToUTF8OnStack = stringToUTF8OnStack, Module.FS_createPreloadedFile = FS_createPreloadedFile, Module.FS_unlink = FS_unlink, Module.FS_createPath = FS_createPath, Module.FS_createDevice = FS_createDevice, Module.FS = FS, Module.FS_createDataFile = FS_createDataFile, Module.FS_createLazyFile = FS_createLazyFile;
    var calledRun;
    dependenciesFulfilled = function e() {
      calledRun || run(), calledRun || (dependenciesFulfilled = e);
    };
    function callMain(e = []) {
      var t = resolveGlobalSymbol("main").sym;
      if (t) {
        e.unshift(thisProgram);
        var r2 = e.length, a2 = stackAlloc((r2 + 1) * 4), o4 = a2;
        e.forEach((l4) => {
          HEAPU32[o4 >> 2] = stringToUTF8OnStack(l4), o4 += 4;
        }), HEAPU32[o4 >> 2] = 0;
        try {
          var s4 = t(r2, a2);
          return exitJS(s4, true), s4;
        } catch (l4) {
          return handleException(l4);
        }
      }
    }
    function run(e = arguments_) {
      if (runDependencies > 0 || (preRun(), runDependencies > 0)) return;
      function t() {
        calledRun || (calledRun = true, Module.calledRun = true, !ABORT && (initRuntime(), preMain(), readyPromiseResolve(Module), Module.onRuntimeInitialized?.(), shouldRunNow && callMain(e), postRun()));
      }
      Module.setStatus ? (Module.setStatus("Running..."), setTimeout(() => {
        setTimeout(() => Module.setStatus(""), 1), t();
      }, 1)) : t();
    }
    if (Module.preInit) for (typeof Module.preInit == "function" && (Module.preInit = [Module.preInit]); Module.preInit.length > 0; ) Module.preInit.pop()();
    var shouldRunNow = true;
    return Module.noInitialRun && (shouldRunNow = false), run(), moduleRtn = readyPromise, moduleRtn;
  };
})();
var ke2 = Qe2;
var Te2 = ke2;
var Y2;
var W3;
var j3;
var J2;
var $3;
var _e2;
var ie;
var me2;
var Z2;
var ae;
var oe;
var se2;
var V;
var G3;
var k3;
var K2;
var O3;
var qe2;
var re2;
var pe2 = class pe3 extends z2 {
  constructor(r2 = {}, a2 = {}) {
    super();
    R(this, O3);
    R(this, Y2, false);
    R(this, W3, false);
    R(this, j3, false);
    R(this, J2, false);
    R(this, $3, false);
    R(this, _e2, new H4());
    R(this, ie, new H4());
    R(this, me2, new H4());
    R(this, Z2, false);
    this.debug = 0;
    R(this, ae);
    R(this, oe, []);
    R(this, se2, new ye());
    R(this, V);
    R(this, G3);
    R(this, k3, /* @__PURE__ */ new Map());
    R(this, K2, /* @__PURE__ */ new Set());
    typeof r2 == "string" ? a2 = { dataDir: r2, ...a2 } : a2 = r2, this.dataDir = a2.dataDir, a2.parsers !== void 0 && (this.parsers = { ...this.parsers, ...a2.parsers }), a2.serializers !== void 0 && (this.serializers = { ...this.serializers, ...a2.serializers }), a2?.debug !== void 0 && (this.debug = a2.debug), a2?.relaxedDurability !== void 0 && x(this, $3, a2.relaxedDurability), x(this, ae, a2.extensions ?? {}), this.waitReady = T(this, O3, qe2).call(this, a2 ?? {});
  }
  static async create(r2, a2) {
    let o4 = typeof r2 == "string" ? { dataDir: r2, ...a2 ?? {} } : r2 ?? {}, s4 = new pe3(o4);
    return await s4.waitReady, s4;
  }
  get Module() {
    return this.mod;
  }
  get ready() {
    return h(this, Y2) && !h(this, W3) && !h(this, j3);
  }
  get closed() {
    return h(this, j3);
  }
  async close() {
    await this._checkReady(), x(this, W3, true);
    for (let r2 of h(this, oe)) await r2();
    try {
      await this.execProtocol(O.end()), this.mod._pg_shutdown();
    } catch (r2) {
      let a2 = r2;
      if (!(a2.name === "ExitStatus" && a2.status === 0)) throw r2;
    }
    await this.fs.closeFs(), x(this, j3, true), x(this, W3, false);
  }
  async [Symbol.asyncDispose]() {
    await this.close();
  }
  async _handleBlob(r2) {
    x(this, V, r2 ? await r2.arrayBuffer() : void 0);
  }
  async _cleanupBlob() {
    x(this, V, void 0);
  }
  async _getWrittenBlob() {
    if (!h(this, G3)) return;
    let r2 = new Blob(h(this, G3));
    return x(this, G3, void 0), r2;
  }
  async _checkReady() {
    if (h(this, W3)) throw new Error("PGlite is closing");
    if (h(this, j3)) throw new Error("PGlite is closed");
    h(this, Y2) || await this.waitReady;
  }
  execProtocolRawSync(r2) {
    let a2 = r2.length, o4 = this.mod;
    o4._interactive_write(a2), o4.HEAPU8.set(r2, 1), o4._interactive_one();
    let s4 = a2 + 2, l4 = s4 + o4._interactive_read();
    return o4.HEAPU8.subarray(s4, l4);
  }
  async execProtocolRaw(r2, { syncToFs: a2 = true } = {}) {
    let o4 = r2.length, s4 = this.mod;
    s4._interactive_write(o4), s4.HEAPU8.set(r2, 1), s4._interactive_one();
    let l4 = o4 + 2, n3 = l4 + s4._interactive_read(), _3 = s4.HEAPU8.subarray(l4, n3);
    return a2 && await this.syncToFs(), _3;
  }
  async execProtocol(r2, { syncToFs: a2 = true, throwOnError: o4 = true, onNotice: s4 } = {}) {
    let l4 = await this.execProtocolRaw(r2, { syncToFs: a2 }), n3 = [];
    return h(this, se2).parse(l4, (_3) => {
      if (_3 instanceof E) {
        if (x(this, se2, new ye()), o4) throw _3;
      } else if (_3 instanceof ne) this.debug > 0 && console.warn(_3), s4 && s4(_3);
      else if (_3 instanceof ee) switch (_3.text) {
        case "BEGIN":
          x(this, J2, true);
          break;
        case "COMMIT":
        case "ROLLBACK":
          x(this, J2, false);
          break;
      }
      else if (_3 instanceof X) {
        let m4 = h(this, k3).get(_3.channel);
        m4 && m4.forEach((p3) => {
          queueMicrotask(() => p3(_3.payload));
        }), h(this, K2).forEach((p3) => {
          queueMicrotask(() => p3(_3.channel, _3.payload));
        });
      }
      n3.push(_3);
    }), { messages: n3, data: l4 };
  }
  isInTransaction() {
    return h(this, J2);
  }
  async syncToFs() {
    if (h(this, Z2)) return;
    x(this, Z2, true);
    let r2 = async () => {
      await h(this, me2).runExclusive(async () => {
        x(this, Z2, false), await this.fs.syncToFs(h(this, $3));
      });
    };
    h(this, $3) ? r2() : await r2();
  }
  async listen(r2, a2) {
    let o4 = Nr(r2);
    h(this, k3).has(o4) || h(this, k3).set(o4, /* @__PURE__ */ new Set()), h(this, k3).get(o4).add(a2);
    try {
      await this.exec(`LISTEN ${r2}`);
    } catch (s4) {
      throw h(this, k3).get(o4).delete(a2), h(this, k3).get(o4)?.size === 0 && h(this, k3).delete(o4), s4;
    }
    return async () => {
      await this.unlisten(o4, a2);
    };
  }
  async unlisten(r2, a2) {
    let o4 = Nr(r2);
    a2 ? (h(this, k3).get(o4)?.delete(a2), h(this, k3).get(o4)?.size === 0 && (await this.exec(`UNLISTEN ${r2}`), h(this, k3).delete(o4))) : (await this.exec(`UNLISTEN ${r2}`), h(this, k3).delete(o4));
  }
  onNotification(r2) {
    return h(this, K2).add(r2), () => {
      h(this, K2).delete(r2);
    };
  }
  offNotification(r2) {
    h(this, K2).delete(r2);
  }
  async dumpDataDir(r2) {
    let a2 = this.dataDir?.split("/").pop() ?? "pgdata";
    return this.fs.dumpTar(a2, r2);
  }
  _runExclusiveQuery(r2) {
    return h(this, _e2).runExclusive(r2);
  }
  _runExclusiveTransaction(r2) {
    return h(this, ie).runExclusive(r2);
  }
  async clone() {
    let r2 = await this.dumpDataDir("none");
    return new pe3({ loadDataDir: r2 });
  }
};
Y2 = /* @__PURE__ */ new WeakMap(), W3 = /* @__PURE__ */ new WeakMap(), j3 = /* @__PURE__ */ new WeakMap(), J2 = /* @__PURE__ */ new WeakMap(), $3 = /* @__PURE__ */ new WeakMap(), _e2 = /* @__PURE__ */ new WeakMap(), ie = /* @__PURE__ */ new WeakMap(), me2 = /* @__PURE__ */ new WeakMap(), Z2 = /* @__PURE__ */ new WeakMap(), ae = /* @__PURE__ */ new WeakMap(), oe = /* @__PURE__ */ new WeakMap(), se2 = /* @__PURE__ */ new WeakMap(), V = /* @__PURE__ */ new WeakMap(), G3 = /* @__PURE__ */ new WeakMap(), k3 = /* @__PURE__ */ new WeakMap(), K2 = /* @__PURE__ */ new WeakMap(), O3 = /* @__PURE__ */ new WeakSet(), qe2 = async function(r2) {
  if (r2.fs) this.fs = r2.fs;
  else {
    let { dataDir: d2, fsType: g6 } = Fe2(r2.dataDir);
    this.fs = await Ae2(d2, g6);
  }
  let a2 = {}, o4 = [], s4 = [`PGDATA=${C2}`, `PREFIX=${Vr}`, `PGUSER=${r2.username ?? "postgres"}`, `PGDATABASE=${r2.database ?? "template1"}`, "MODE=REACT", "REPL=N", ...this.debug ? ["-d", this.debug.toString()] : []];
  r2.wasmModule || Rr();
  let l4 = r2.fsBundle ? r2.fsBundle.arrayBuffer() : Er(), n3;
  l4.then((d2) => {
    n3 = d2;
  });
  let _3 = { WASM_PREFIX: Vr, arguments: s4, INITIAL_MEMORY: r2.initialMemory, noExitRuntime: true, ...this.debug > 0 ? { print: console.info, printErr: console.error } : { print: () => {
  }, printErr: () => {
  } }, instantiateWasm: (d2, g6) => (Tr(d2, r2.wasmModule).then(({ instance: c2, module: f3 }) => {
    g6(c2, f3);
  }), {}), getPreloadedPackage: (d2, g6) => {
    if (d2 === "postgres.data") {
      if (n3.byteLength !== g6) throw new Error(`Invalid FS bundle size: ${n3.byteLength} !== ${g6}`);
      return n3;
    }
    throw new Error(`Unknown package: ${d2}`);
  }, preRun: [(d2) => {
    let g6 = d2.FS.makedev(64, 0), c2 = { open: (f3) => {
    }, close: (f3) => {
    }, read: (f3, u3, w4, h3, S3) => {
      let M3 = h(this, V);
      if (!M3) throw new Error("No /dev/blob File or Blob provided to read from");
      let y3 = new Uint8Array(M3);
      if (S3 >= y3.length) return 0;
      let x5 = Math.min(y3.length - S3, h3);
      for (let E2 = 0; E2 < x5; E2++) u3[w4 + E2] = y3[S3 + E2];
      return x5;
    }, write: (f3, u3, w4, h3, S3) => (h(this, G3) ?? x(this, G3, []), h(this, G3).push(u3.slice(w4, w4 + h3)), h3), llseek: (f3, u3, w4) => {
      let h3 = h(this, V);
      if (!h3) throw new Error("No /dev/blob File or Blob provided to llseek");
      let S3 = u3;
      if (w4 === 1 ? S3 += f3.position : w4 === 2 && (S3 = new Uint8Array(h3).length), S3 < 0) throw new d2.FS.ErrnoError(28);
      return S3;
    } };
    d2.FS.registerDevice(g6, c2), d2.FS.mkdev("/dev/blob", g6);
  }] }, { emscriptenOpts: m4 } = await this.fs.init(this, _3);
  _3 = m4;
  for (let [d2, g6] of Object.entries(h(this, ae))) if (g6 instanceof URL) a2[d2] = ge2(g6);
  else {
    let c2 = await g6.setup(this, _3);
    if (c2.emscriptenOpts && (_3 = c2.emscriptenOpts), c2.namespaceObj) {
      let f3 = this;
      f3[d2] = c2.namespaceObj;
    }
    c2.bundlePath && (a2[d2] = ge2(c2.bundlePath)), c2.init && o4.push(c2.init), c2.close && h(this, oe).push(c2.close);
  }
  if (_3.pg_extensions = a2, await l4, this.mod = await Te2(_3), await this.fs.initialSyncFs(), r2.loadDataDir) {
    if (this.mod.FS.analyzePath(C2 + "/PG_VERSION").exists) throw new Error("Database already exists, cannot load from tarball");
    T(this, O3, re2).call(this, "pglite: loading data from tarball"), await ce2(this.mod.FS, r2.loadDataDir, C2);
  }
  this.mod.FS.analyzePath(C2 + "/PG_VERSION").exists ? T(this, O3, re2).call(this, "pglite: found DB, resuming") : T(this, O3, re2).call(this, "pglite: no db"), await Pe2(this.mod, (...d2) => T(this, O3, re2).call(this, ...d2));
  let p3 = this.mod._pg_initdb();
  if (!p3) throw new Error("INITDB failed to return value");
  if (p3 & 1) throw new Error("INITDB failed");
  if (p3 & 2) {
    let d2 = r2.username ?? "postgres", g6 = r2.database ?? "template1";
    if (p3 & 4) {
      if (!(p3 & 12)) throw new Error("Invalid db/user combination");
    } else if (g6 !== "template1" && d2 !== "postgres") throw new Error("INITDB created a new datadir, but an alternative db/user was requested");
  }
  await this.syncToFs(), x(this, Y2, true), await this.exec("SET search_path TO public;"), await this._initArrayTypes();
  for (let d2 of o4) await d2();
}, re2 = function(...r2) {
  this.debug > 0 && console.log(...r2);
};
var Ue2 = pe2;
u();

// shim/pg-single.ts
function singleConnectionTransactions(pg) {
  let depth = 0;
  pg.transaction = async (cb) => {
    const name2 = `sp_${++depth}`;
    const top = depth === 1;
    await pg.exec(top ? "begin" : `savepoint ${name2}`);
    let closed = false;
    const tx = {
      query: (...a2) => pg.query(...a2),
      sql: (...a2) => pg.sql(...a2),
      exec: (...a2) => pg.exec(...a2),
      rollback: async () => {
        closed = true;
        await pg.exec(top ? "rollback" : `rollback to savepoint ${name2}`);
      },
      get closed() {
        return closed;
      },
      listen: (...a2) => pg.listen(...a2)
    };
    try {
      const r2 = await cb(tx);
      if (!closed) await pg.exec(top ? "commit" : `release savepoint ${name2}`);
      return r2;
    } catch (e) {
      if (!closed) await pg.exec(top ? "rollback" : `rollback to savepoint ${name2}`).catch(() => {
      });
      throw e;
    } finally {
      depth--;
    }
  };
  return pg;
}

// worker.ts
var DB_NAME = "idb://hrms-white-colored-v2";
var here = (f3) => new URL("./" + f3, self.location.href).href;
var b64 = (s4) => Uint8Array.from(atob(s4), (c2) => c2.charCodeAt(0));
var handle2 = null;
var say = (stage, extra = {}) => self.postMessage({ stage, ...extra });
var within = (p3, ms) => Promise.race([p3, new Promise((_3, no) => setTimeout(() => no(new Error("timeout")), ms))]);
async function load(f3, label) {
  const r2 = await fetch(here(f3));
  if (!r2.ok) throw new Error(f3 + " " + r2.status);
  const total = Number(r2.headers.get("content-length")) || 0;
  const reader = r2.body.getReader();
  const parts2 = [];
  let got = 0, last = 0;
  for (; ; ) {
    const { done, value } = await reader.read();
    if (done) break;
    parts2.push(value);
    got += value.length;
    if (got - last > 512 * 1024) {
      last = got;
      say(label, { got, total });
    }
  }
  say(label, { got, total: total || got });
  return new Blob(parts2);
}
async function text(f3, label) {
  return await (await load(f3, label)).text();
}
function unwrap(src) {
  const a = src.indexOf('"'), b = src.lastIndexOf('"');
  return src.slice(a + 1, b);
}
var engineCache = null;
function engine() {
  return engineCache ??= (async () => {
    const w4 = unwrap(await text("pg-wasm.js", "Loading database engine"));
    const wasmModule = await WebAssembly.compile(b64(w4));
    const f3 = unwrap(await text("pg-fs.js", "Loading database files"));
    return { wasmModule, fsBundle: new Blob([b64(f3)]) };
  })();
}
function idbWorks() {
  return new Promise((ok) => {
    const t = setTimeout(() => ok(false), 2500);
    try {
      const r2 = indexedDB.open("hrms-white-colored-probe");
      r2.onsuccess = () => (clearTimeout(t), r2.result.close(), ok(true));
      r2.onerror = r2.onblocked = () => (clearTimeout(t), ok(false));
    } catch {
      clearTimeout(t);
      ok(false);
    }
  });
}
var objects = (t) => t.r.map((row) => Object.fromEntries(t.c.map((c2, i3) => [c2, row[i3]])));
async function fill(pg, file) {
  const { schema, tables, data: cols } = JSON.parse(await (await file).text());
  say("Preparing data");
  const data = Object.fromEntries(Object.entries(cols).map(([t, v3]) => [t, objects(v3)]));
  await pg.exec("set timezone='UTC'");
  for (const s4 of schema) await pg.exec(s4);
  await pg.exec("set session_replication_role = replica");
  for (const t of tables) await pg.exec(`delete from "${t}"`);
  for (const [t, rows] of Object.entries(data))
    for (let i3 = 0; i3 < rows.length; i3 += 1500)
      await pg.query(`insert into "${t}" select * from json_populate_recordset(null::"${t}", $1::json)`, [JSON.stringify(rows.slice(i3, i3 + 1500))]);
  await pg.exec("set session_replication_role = origin");
  await pg.exec("create table if not exists __hrms_white_ready (at timestamptz default now())");
}
/* sample data added on top of hrms-data.json, once per version, also in a database that already exists */
async function fillExtra(pg, file) {
  let src;
  try { src = JSON.parse(await text(file, "Adding sample data")); } catch { return; }
  const mark = "__hrms_extra_v" + (Number(src.version) || 1);
  const has = await pg.query("select 1 from information_schema.tables where table_name = $1", [mark]);
  if (has.rows.length) return;
  /* a company somebody already made under the same name is left alone, with everything under it */
  if (src.data.companies) {
    const cos = objects(src.data.companies), old = await pg.query("select id, lower(trim(name)) as n from companies");
    const skip = new Set(cos.filter((c2) => old.rows.some((o2) => o2.id !== c2.id && o2.n === c2.name.toLowerCase())).map((c2) => c2.id));
    if (skip.size) for (const d of Object.values(src.data)) d.r = d.r.filter((row) => !row.some((v3) => skip.has(v3)));
  }
  try {
    await pg.exec("set session_replication_role = replica");
    for (const t of src.tables || []) {
      const rows = src.data[t] ? objects(src.data[t]) : [];
      for (let i3 = 0; i3 < rows.length; i3 += 1500)
        await pg.query(`insert into "${t}" select * from json_populate_recordset(null::"${t}", $1::json) on conflict do nothing`, [JSON.stringify(rows.slice(i3, i3 + 1500))]);
    }
    for (const q of src.sql || []) await pg.exec(q);
    await pg.exec(`create table if not exists "${mark}" (at timestamptz default now())`);
  } catch (err2) {
    console.error("[sample data]", err2);
  } finally {
    await pg.exec("set session_replication_role = origin");
  }
}
/* newer parts of the database: sub-departments, a currency on every salary and payroll month. Safe to run on each start */
var UPGRADE = [
  `create table if not exists sub_departments (id uuid primary key default gen_random_uuid(), department_id uuid not null references departments(id) on delete cascade, name text not null, created_at timestamptz not null default now(), updated_at timestamptz not null default now())`,
  `create unique index if not exists sub_departments_department_name_uidx on sub_departments (department_id, lower(name))`,
  `alter table positions add column if not exists sub_department_id uuid references sub_departments(id) on delete set null`,
  `create unique index if not exists positions_department_sub_name_uidx on positions (department_id, coalesce(sub_department_id, '00000000-0000-0000-0000-000000000000'::uuid), name)`,
  `drop index if exists positions_department_name_uidx`,
  `alter table employee_salaries drop constraint if exists employee_salaries_currency_check`,
  /* the second currency is INR; a salary that was kept in Liberian dollars keeps its worth */
  `alter table employee_salaries add column if not exists allowances jsonb not null default '[]'::jsonb`,
  `update employee_salaries set basic_salary = round(basic_salary * 92.9 / 185.5, 2), transport_allowance = round(transport_allowance * 92.9 / 185.5, 2), allowances = coalesce((select jsonb_agg(case when a ? 'amount' then a || jsonb_build_object('amount', round((a->>'amount')::numeric * 92.9 / 185.5, 2)) else a end) from jsonb_array_elements(allowances) a), '[]'::jsonb), currency = 'INR' where currency = 'LRD'`,
  `alter table employee_salaries add constraint employee_salaries_currency_check check (currency in ('USD', 'INR'))`,
  `alter table employee_payrolls add column if not exists currency text default 'USD'`,
  `alter table employee_salaries add column if not exists allowances jsonb not null default '[]'::jsonb`,
  `alter table employee_payrolls add column if not exists allowance numeric(14, 2) default 0`
];
/* the kind of work a position does; used once, to group the positions that came with the sample data */
var WORK = [
  ["Housekeeping", /janitor|sweeper|house ?keeper|office cleaner|plant cleaner|cook|kitchen assistant/i],
  ["Transport", /driver|car ?boy|carboy|fork ?lift|loader|crane|crain|grabber|jcb|car washer/i],
  ["Maintenance", /welder|fitter|elect|mechanic|machanic|maintenance|technician|plumb|turner|shaper|carpenter|mason|mesnor|paint|denter|tyre|fabricator|steel fixer/i],
  ["Stores", /store|warehouse|yard/i],
  ["Administration", /officer|manager|^hr |account|receptionist|office assistant|banking|sales agent|time keep|supervisor.*port/i]
];
/* once per database: the rate and what was paid in Liberian dollars are now in rupees. Cash of a US dollar salary is the part below 5 or 10 dollars, rounded to 10 as before */
async function toRupees(pg) {
  const mark = "__hrms_inr_v1", R = 92.9;
  if ((await pg.query("select 1 from information_schema.tables where table_name = $1", [mark])).rows.length) return;
  const PAY = "basic_salary transport_allowance allowance gross_salary hourly_rate overtime_pay_per_hour overtime_pay miscellaneous_earning leave_encashment_earning gross_earnings absent_deduction unpaid_leave_deduction shortage_deduction taxable_earnings income_tax nss_deduction union_due_deduction total_deduction net_earning salary_advance loan_emi miscellaneous_deduction total_other_deductions medical_fee net_payable net_payable_lrd".split(" ");
  await pg.exec("begin");
  try {
    await pg.exec("set local session_replication_role = replica");
    await pg.exec(`update employee_payrolls set ${PAY.map((c) => `${c} = round(${c} * ${R} / coalesce(lrd_per_usd, 185.5), 2)`).join(", ")}, currency = 'INR' where currency = 'LRD'`);
    for (const t of ["employee_payrolls", "casual_employee_payrolls"]) {
      await pg.exec(`update ${t} set net_payable_lrd = round(net_payable_lrd * ${R} / lrd_per_usd / 10) * 10 where lrd_per_usd > 0 and net_payable_lrd <> 0${t === "employee_payrolls" ? " and coalesce(currency, 'USD') <> 'INR'" : ""}`);
      await pg.exec(`update ${t} set lrd_per_usd = ${R} where lrd_per_usd is not null`);
    }
    for (const t of ["company_payroll_exchange_rates", "casual_payroll_exchange_rates"]) await pg.exec(`update ${t} set lrd_per_usd = ${R}`);
    await pg.exec(`create table if not exists "${mark}" (at timestamptz default now())`);
    await pg.exec("commit");
  } catch (err2) {
    await pg.exec("rollback");
    console.error("[currency]", err2);
  }
}
async function upgrade(pg) {
  for (const q of UPGRADE) await pg.exec(q);
  await toRupees(pg);
  const mark = "__hrms_subdepartments_v1";
  if ((await pg.query("select 1 from information_schema.tables where table_name = $1", [mark])).rows.length) return;
  const { rows } = await pg.query("select p.id, p.name, p.department_id as d from positions p join departments d on d.id = p.department_id where p.sub_department_id is null and d.workspace = 'company' and d.created_at < '2026-12-24T11:00:00Z'");
  const by = new Map();
  for (const p2 of rows) {
    const g6 = (WORK.find((w4) => w4[1].test(p2.name)) || ["Operations"])[0];
    if (!by.has(p2.d)) by.set(p2.d, new Map());
    const m4 = by.get(p2.d);
    m4.set(g6, [...m4.get(g6) || [], p2.id]);
  }
  await pg.exec("begin");
  try {
    for (const [d2, m4] of by) if (m4.size > 1) for (const [g6, ids] of m4) {
      const r2 = await pg.query("insert into sub_departments (department_id, name) values ($1, $2) on conflict do nothing returning id", [d2, g6]);
      if (r2.rows[0]) await pg.query("update positions set sub_department_id = $1 where id = any($2::uuid[])", [r2.rows[0].id, ids]);
    }
    await pg.exec(`create table if not exists "${mark}" (at timestamptz default now())`);
    await pg.exec("commit");
  } catch (err2) {
    await pg.exec("rollback");
    console.error("[sub-departments]", err2);
  }
}
/* what a department is usually split into; used for the sample chart */
var SPLIT = [
  [/transport|forklift|fork|truck|garage|garge|tracking/i, ["Fleet Operations", "Dispatch", "Vehicle Maintenance", "Fuel Control"]],
  [/warehouse|store|raw material|yard|jamaica|br\.$|logistic/i, ["Receiving", "Inventory Control", "Dispatch", "Loading"]],
  [/human|hr |time keep|admin|corporate|office/i, ["Recruitment", "Employee Relations", "Training", "Records"]],
  [/finance|account|customs|sales|call center/i, ["Accounts Payable", "Accounts Receivable", "Customer Service", "Documentation"]],
  [/clinic/i, ["Nursing", "Pharmacy", "First Aid"]],
  [/kitchen/i, ["Cooking", "Serving", "Supplies"]],
  [/security|cctv/i, ["Gate Control", "Patrol", "Control Room"]],
  [/clean|house|sanitation|pollution/i, ["Cleaning", "Waste Handling", "Supplies"]],
  [/^it$|engineering|lab|quality/i, ["Planning", "Inspection", "Testing", "Reporting"]],
  [/electric|maint|ment|mechanic|machine shop|fabric|plumb|carpentry|civil|power|ac /i, ["Preventive Maintenance", "Repairs", "Installation", "Spare Parts"]],
  [/./, ["Machine Operation", "Quality Check", "Packing", "Material Handling"]]
];
/* sample companies of the organization chart */
var CHART = [
  ["India", "Himalaya Foods Pvt. Ltd.", "Chandigarh Plant"], ["India", "Punjab Steel Works", "Ludhiana Plant"],
  ["Ghana", "Accra Logistics Ltd.", "Tema Port"], ["United Arab Emirates", "Gulf Building Materials", "Dubai Yard"]
];
var CHART_DE = [
  ["Production", ["Machine Operation", "Quality Check", "Packing", "Material Handling"]], ["Maintenance", ["Electrical", "Mechanical", "Spare Parts"]],
  ["Warehouse", ["Receiving", "Inventory Control", "Dispatch"]], ["Human Resources", ["Recruitment", "Training", "Employee Relations"]], ["Finance", ["Accounts Payable", "Accounts Receivable", "Payroll", "Audit"]]
];
/* the sites that came as Default get a name of their own, once */
var SITES = { "Duraplast (Lib.) Inc.": "Somalia Drive Plant", "K-Plast": "Gardnersville Plant", "Sethi Brothers Inc.": "Bushrod Island Office", "Sethi Ferro Fabrik": "Jamaica Road Plant", "Star Cement Corp.": "Freeport Plant", "Star Ready Mix Concrete Corp.": "Paynesville Plant" };
async function siteNames(pg) {
  try {
    if ((await pg.query("select 1 from information_schema.tables where table_name = '__hrms_site_names_v1'")).rows.length) return;
    const l2 = (await pg.query("select b.id, c.name from branches b inner join companies c on c.id = b.company_id where b.workspace = 'company' and b.name = 'Default'")).rows;
    for (const x2 of l2) await pg.query("update branches b set name = $1 where b.id = $2 and not exists (select 1 from branches o where o.company_id = b.company_id and o.name = $1)", [SITES[x2.name] || "Main Site", x2.id]);
    await pg.exec("create table __hrms_site_names_v1 (at timestamptz default now())");
  } catch (err2) { console.error("[site names]", err2); }
}
async function upgrade2(pg) {
  const mark = "__hrms_subdepartments_v2";
  if ((await pg.query("select 1 from information_schema.tables where table_name = $1", [mark])).rows.length) return;
  const rows = async (q2, a2) => (await pg.query(q2, a2)).rows;
  await pg.exec("begin");
  try {
    /* the old job titles stay in two tables of their own */
    await pg.exec("create table if not exists __hrms_old_positions as select * from positions");
    await pg.exec("create table if not exists __hrms_old_titles (tbl text, col text, row_id uuid, position_id uuid)");
    const add = async (d2, n2) => (await rows("insert into sub_departments (department_id, name) values ($1, $2) on conflict (department_id, lower(name)) do update set updated_at = now() returning id", [d2, n2]))[0].id;
    for (const p2 of await rows("select id, name, department_id as d from positions where workspace = 'company' and sub_department_id is null"))
      await pg.query("update positions set sub_department_id = $1 where id = $2", [await add(p2.d, (WORK.find((w4) => w4[1].test(p2.name)) || ["Operations"])[0]), p2.id]);
    for (const d2 of await rows("select d.id, d.name, count(s.id)::int as n from departments d left join sub_departments s on s.department_id = d.id where d.workspace = 'company' and d.created_at < '2026-12-24T11:00:00Z' group by d.id")) {
      const pool = SPLIT.find((x2) => x2[0].test(d2.name))[1]; let n2 = d2.n;
      for (const t2 of pool) { if (n2 >= 3) break; const had = await rows("select 1 from sub_departments where department_id = $1 and lower(name) = lower($2)", [d2.id, t2]); if (!had.length) { await add(d2.id, t2); n2++; } }
    }
    /* sample companies */
    const [g2] = await rows("select c.group_id as g, c.id from companies c inner join worker_categories w on w.company_id = c.id group by c.id order by count(*) desc limit 1");
    if (g2) for (const [cty, name, site] of CHART) {
      if ((await rows("select 1 from companies where group_id = $1 and lower(name) = lower($2)", [g2.g, name])).length) continue;
      const [c2] = await rows("insert into companies (group_id, name, country) values ($1, $2, $3) returning id", [g2.g, name, cty]);
      await pg.query("insert into company_memberships (user_id, company_id) select user_id, $1 from company_memberships where company_id = $2 on conflict do nothing", [c2.id, g2.id]);
      await pg.query("insert into user_company_roles (user_id, company_id, role_id) select u.user_id, $1, u.role_id from user_company_roles u inner join roles r on r.id = u.role_id where u.company_id = $2 and r.is_system on conflict do nothing", [c2.id, g2.id]);
      await pg.query("insert into worker_categories (company_id, workspace, name, max_contract_days, is_system) select $1, 'company', name, max_contract_days, is_system from worker_categories where company_id = $2 on conflict do nothing", [c2.id, g2.id]);
      const [b2] = await rows("insert into branches (company_id, workspace, name) values ($1, 'company', $2) returning id", [c2.id, site]);
      for (const [de, su] of CHART_DE) {
        const [d2] = await rows("insert into departments (company_id, workspace, branch_id, name) values ($1, 'company', $2, $3) returning id", [c2.id, b2.id, de]);
        for (const n2 of su) await add(d2.id, n2);
      }
    }
    /* one position row for each sub-department, with its name; every record moves to it */
    await pg.exec(`insert into positions (company_id, workspace, department_id, sub_department_id, name) select d.company_id, 'company', d.id, s.id, s.name from sub_departments s inner join departments d on d.id = s.department_id where d.workspace = 'company' and not exists (select 1 from positions p where p.sub_department_id = s.id and p.name = s.name)`);
    const refs = await rows(`select c.conrelid::regclass::text as t, a.attname as c from pg_constraint c inner join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1] where c.contype = 'f' and c.confrelid = 'positions'::regclass and array_length(c.conkey, 1) = 1`);
    for (const f2 of refs) {
      const from = `from positions p inner join sub_departments s on s.id = p.sub_department_id inner join positions n on n.sub_department_id = s.id and n.name = s.name where t."${f2.c}" = p.id and p.id <> n.id`;
      const hasId = (await rows("select 1 from information_schema.columns where table_name = $1 and column_name = 'id'", [f2.t.replace(/"/g, "")])).length;
      if (hasId) await pg.query(`insert into __hrms_old_titles select '${f2.t}', '${f2.c}', t.id, p.id from ${f2.t} t, positions p inner join sub_departments s on s.id = p.sub_department_id inner join positions n on n.sub_department_id = s.id and n.name = s.name where t."${f2.c}" = p.id and p.id <> n.id`);
      await pg.exec(`update ${f2.t} t set "${f2.c}" = n.id ${from}`);
    }
    await pg.exec("delete from positions p using sub_departments s where s.id = p.sub_department_id and p.workspace = 'company' and p.name <> s.name");
    await pg.exec(`create table "${mark}" (at timestamptz default now())`);
    await pg.exec("commit");
  } catch (err2) {
    await pg.exec("rollback");
    console.error("[sub-departments 2]", err2);
  }
}
var ready = (async () => {
  const keep = await idbWorks();
  let file = null;
  const dataFile = () => file ??= load("hrms-data.json", "Loading company data");
  const eng = await engine();
  say("Opening database");
  let pg;
  try {
    if (!keep) throw new Error("no IndexedDB");
    pg = await within(Ue2.create({ ...eng, dataDir: DB_NAME, relaxedDurability: true }), 2e4);
  } catch {
    say("Opening database");
    pg = await Ue2.create({ ...eng });
  }
  const done = await pg.query("select 1 from information_schema.tables where table_name = '__hrms_white_ready'");
  if (!done.rows.length) await fill(pg, dataFile());
  await fillExtra(pg, "hrms-extra.json");
  await fillExtra(pg, "hrms-extra2.json");
  await fillExtra(pg, "hrms-extra3.json");
  await upgrade(pg);
  await upgrade2(pg);
  /* a company made in the chart before categories were copied gets the usual employee categories */
  try {
    await pg.exec("insert into worker_categories (company_id, workspace, name, max_contract_days, is_system) select c.id, 'company', w.name, w.max_contract_days, w.is_system from companies c inner join worker_categories w on w.company_id = (select w2.company_id from worker_categories w2 where w2.workspace = 'company' group by w2.company_id order by count(*) desc, w2.company_id limit 1) where not exists (select 1 from worker_categories x where x.company_id = c.id) on conflict do nothing");
  } catch (err2) { console.error("[categories]", err2); }
  await siteNames(pg);
  globalThis.__hrmsPg = singleConnectionTransactions(pg);
  say("Starting HRMS");
  const mod = await within(import(here("hrms-backend.js")), 18e4);
  handle2 = mod.handle;
  say("ready");
})();
ready.catch((err2) => say("failed", { error: String(err2?.message || err2) }));
self.onmessage = async (e) => {
  const { id, req } = e.data;
  try {
    await ready;
    const res = await handle2(req);
    self.postMessage({ id, res }, [res.body.buffer]);
  } catch (err2) {
    const body2 = new TextEncoder().encode(JSON.stringify({ success: false, message: String(err2?.message || err2) }));
    self.postMessage({ id, res: { status: 500, headers: {}, body: body2 } });
  }
};
