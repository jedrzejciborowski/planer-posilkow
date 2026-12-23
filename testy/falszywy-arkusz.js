// Udaje Arkusze Google na tyle, by uruchomić Kod.gs w Node. Dane czyta z pliku JSON.
const vm = require('vm'), fs = require('fs'), path = require('path'), crypto = require('crypto');
module.exports = function (dane) {
  class D extends Date {}
  const S = {}, W = {};
  const ark = (n, w) => {
    const s = S[n] = { n, w, max: Math.max(1000, w.length), zapisy: 0,
      getLastRow() { let i = s.w.length; while (i && !s.w[i - 1].some((x) => x !== '' && x !== undefined)) i--; return i; },
      getMaxRows: () => s.max, getMaxColumns: () => 26, insertColumnsAfter() {}, insertRowAfter() { s.max++; }, insertRowsAfter(a, b) { s.max += b; }, setFrozenRows() {},
      getRange(r, c, nr = 1, nc = 1) {
        if (!(r >= 1 && c >= 1 && nr >= 1 && nc >= 1) || r + nr - 1 > s.max) throw new Error('zły zakres ' + n + ' ' + [r, c, nr, nc]);
        const g = { r, c, nr, nc,
          getValues: () => Array.from({ length: nr }, (_, i) => Array.from({ length: nc }, (_, j) => { const v = (s.w[r - 1 + i] || [])[c - 1 + j]; return v === undefined ? '' : v; })),
          setValues(v) { if (v.length !== nr || v.some((x) => x.length !== nc)) throw new Error('zły rozmiar'); s.zapisy++; v.forEach((x, i) => { const y = s.w[r - 1 + i] = s.w[r - 1 + i] || []; x.forEach((q, j) => { y[c - 1 + j] = typeof q === 'string' && q[0] === "'" ? q.slice(1) : typeof q === 'string' && q[0] === '=' ? { formula: q } : q; }); }); return g; },
          setValue(v) { return g.setValues([[v]]); }, clearContent() { return g.setValues(Array.from({ length: nr }, () => Array(nc).fill(''))); },
          copyTo(t) { t.setValues(g.getValues()); } };
        ['setNumberFormat', 'setFontFamily', 'setFontSize', 'setFontWeight', 'setBackground', 'setFontColor'].forEach((m) => { g[m] = () => g; });
        return g;
      } };
    return s;
  };
  const ctx = { console };
  vm.createContext(ctx);
  ctx.__d = (x) => vm.runInContext('new Date("' + x + 'T10:00:00Z")', ctx);
  for (const n in dane) ark(n, dane[n].map((r) => r.map((c) => (c && c.$d ? ctx.__d(c.$d) : c))));
  const ss = { getSheetByName: (n) => S[n] || null, insertSheet: (n) => ark(n, []), getSheets: () => Object.values(S), getId: () => 'X', setSpreadsheetTimeZone() {}, getSpreadsheetTimeZone: () => 'Europe/Warsaw' };
  const odp = [];
  const ui = { alert() {}, Button: { OK: 1, YES: 1 }, ButtonSet: {}, prompt: () => ({ getSelectedButton: () => 1, getResponseText: () => odp.shift() || '' }), showModalDialog(h) { ui.html = h.t; } };
  Object.assign(ctx, {
    SpreadsheetApp: { getActive: () => ss, openById: () => ss, getUi: () => ui, flush() {} },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => (k in W ? W[k] : null), setProperty(k, v) { if (String(v).length > 9000) throw new Error('za długa właściwość ' + k); W[k] = String(v); } }) },
    Utilities: { getUuid: () => crypto.randomUUID(), base64EncodeWebSafe: (t) => Buffer.from(t).toString('base64').replace(/\+/g, '-').replace(/\//g, '_'), formatDate: (d) => new Date(d.getTime()).toISOString().slice(0, 10) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    ContentService: { MimeType: { JSON: 1 }, createTextOutput: (t) => ({ t, setMimeType() { return this; } }) },
    HtmlService: { createHtmlOutput: (t) => ({ t, setWidth() { return this; }, setHeight() { return this; } }) }
  });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../skrypt/Kod.gs'), 'utf8'), ctx);
  return { ctx, S, W, ui, odp, post: (o) => JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify(o) } }).t) };
};
