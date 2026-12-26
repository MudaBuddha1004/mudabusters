/* Shared parts for the Lean tools. Files are made right here on the visitor's device. Nothing typed is sent anywhere. */
window.MBT = (function () {
  const clean = (s) => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '');
  const esc = (s) => clean(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const live = h('<div role="status" class="sr"></div>'); document.body.appendChild(live);
  const say = (t) => { live.textContent = ''; setTimeout(() => { live.textContent = t; }, 30); };
  const flash = (b, t) => { if (!b.dataset.t) b.dataset.t = b.textContent; b.textContent = t; say(t); clearTimeout(b._t); b._t = setTimeout(() => { b.textContent = b.dataset.t; delete b.dataset.t; }, 2600); };
  const copy = async (b, t, ok) => { try { await navigator.clipboard.writeText(t); flash(b, ok || 'Copied'); return true; } catch (e) { flash(b, 'Couldn\u2019t copy. Try again.'); return false; } };
  const load = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const seat = (id, host) => { const go = () => { const m = document.getElementById(id); if (m && host.parentNode !== m) m.replaceChildren(host); }; go(); new MutationObserver(go).observe(document.getElementById('app'), { childList: true }); };
  const slug = (s, d) => (clean(s).trim().replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50)) || d;
  const today = () => new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const lineup = (s) => clean(s).replace(/\s*\n\s*/g, ' ').trim();

  /* zip, no squeezing needed: these files are tiny */
  const T = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = (u) => { let c = 0xffffffff; for (let i = 0; i < u.length; i++) c = T[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  function zip(files) {
    const en = new TextEncoder(), out = [], dir = []; let at = 0; const d = new Date();
    const tm = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), dt = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    const rec = (n, f) => { const b = new Uint8Array(n), v = new DataView(b.buffer); f(v); return b; };
    for (const [name, text] of files) {
      const nm = en.encode(name), da = en.encode(text), c = crc(da);
      const mid = (v, o) => { v.setUint16(o, 20, true); v.setUint16(o + 2, 0x800, true); v.setUint16(o + 4, 0, true); v.setUint16(o + 6, tm, true); v.setUint16(o + 8, dt, true); v.setUint32(o + 10, c, true); v.setUint32(o + 14, da.length, true); v.setUint32(o + 18, da.length, true); v.setUint16(o + 22, nm.length, true); };
      out.push(rec(30, (v) => { v.setUint32(0, 0x04034b50, true); mid(v, 4); }), nm, da);
      const pos = at; dir.push(rec(46, (v) => { v.setUint32(0, 0x02014b50, true); v.setUint16(4, 20, true); mid(v, 6); v.setUint32(42, pos, true); }), nm); at += 30 + nm.length + da.length;
    }
    const size = dir.reduce((a, b) => a + b.length, 0);
    return new Blob([...out, ...dir, rec(22, (v) => { v.setUint32(0, 0x06054b50, true); v.setUint16(8, files.length, true); v.setUint16(10, files.length, true); v.setUint32(12, size, true); v.setUint32(16, at, true); })]);
  }
  function send(blob, name, type) { const u = URL.createObjectURL(new Blob([blob], { type })); const a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); }
  const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
  const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', PK = 'http://schemas.openxmlformats.org/package/2006/';

  /* Word */
  const run = (t, o = {}) => '<w:r><w:rPr>' + (o.b ? '<w:b/>' : '') + (o.i ? '<w:i/>' : '') + '<w:color w:val="' + (o.c || '1B1B1E') + '"/><w:sz w:val="' + (o.s || 22) + '"/></w:rPr>' + clean(t).split('\n').map((x, i) => (i ? '<w:br/>' : '') + '<w:t xml:space="preserve">' + esc(x) + '</w:t>').join('') + '</w:r>';
  const para = (runs, o = {}) => '<w:p><w:pPr>' + (o.style ? '<w:pStyle w:val="' + o.style + '"/>' : '') + (o.keep ? '<w:keepNext/>' : '') + '<w:spacing w:before="' + (o.before || 0) + '" w:after="' + (o.after == null ? 60 : o.after) + '"/>' + (o.jc ? '<w:jc w:val="' + o.jc + '"/>' : '') + '</w:pPr>' + runs + '</w:p>';
  const table = (w, rows, o = {}) => '<w:tbl><w:tblPr><w:tblW w:w="' + w.reduce((a, b) => a + b, 0) + '" w:type="dxa"/><w:tblBorders>' + ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map((k) => '<w:' + k + ' w:val="single" w:sz="6" w:space="0" w:color="8A93A0"/>').join('') + '</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="70" w:type="dxa"/><w:left w:w="100" w:type="dxa"/><w:bottom w:w="70" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>' + w.map((x) => '<w:gridCol w:w="' + x + '"/>').join('') + '</w:tblGrid>' +
    rows.map((r, i) => '<w:tr><w:trPr><w:cantSplit/>' + (o.head && !i ? '<w:tblHeader/>' : '') + '</w:trPr>' + r.map((c, j) => { const f = o.head && !i ? '14213D' : (o.lab && j % 2 === 0 ? 'E6E8EB' : ''); return '<w:tc><w:tcPr><w:tcW w:w="' + w[j] + '" w:type="dxa"/>' + (f ? '<w:shd w:val="clear" w:color="auto" w:fill="' + f + '"/>' : '') + '</w:tcPr>' + para(run(c, { b: (o.head && !i) || (o.lab && j % 2 === 0) || (o.bold && o.bold.includes(j)), c: o.head && !i ? 'FFFFFF' : '', s: o.size || 21 }), { after: 0 }) + '</w:tc>'; }).join('') + '</w:tr>').join('') + '</w:tbl>';
  function word(name, body, title) {
    const st = (id, n, s, x) => '<w:style w:type="paragraph" w:styleId="' + id + '"><w:name w:val="' + n + '"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:outlineLvl w:val="' + x + '"/></w:pPr><w:rPr><w:b/><w:sz w:val="' + s + '"/></w:rPr></w:style>';
    const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
    send(zip([
      ['[Content_Types].xml', X + '<Types xmlns="' + PK + 'content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>'],
      ['_rels/.rels', X + '<Relationships xmlns="' + PK + 'relationships"><Relationship Id="rId1" Type="' + REL + '/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="' + PK + 'relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>'],
      ['docProps/core.xml', X + '<cp:coreProperties xmlns:cp="' + PK + 'metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>' + esc(title) + '</dc:title></cp:coreProperties>'],
      ['word/_rels/document.xml.rels', X + '<Relationships xmlns="' + PK + 'relationships"><Relationship Id="rId1" Type="' + REL + '/styles" Target="styles.xml"/></Relationships>'],
      ['word/styles.xml', X + '<w:styles ' + W + '><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial" w:eastAsia="Arial"/><w:sz w:val="22"/><w:lang w:val="en-US"/></w:rPr></w:rPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>' + st('Heading1', 'heading 1', 44, 0) + st('Heading2', 'heading 2', 26, 1) + '</w:styles>'],
      ['word/document.xml', X + '<w:document ' + W + '><w:body>' + body + '<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="860" w:right="860" w:bottom="860" w:left="860" w:header="500" w:footer="500" w:gutter="0"/></w:sectPr></w:body></w:document>']
    ]), name, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  }

  /* Excel. A cell is [value, style]. Styles: 0 plain, 1 title, 2 dark header, 3 boxed, 4 boxed label, 5 small note, 6 boxed centered */
  const col = (n) => String.fromCharCode(65 + n);
  function sheetXml(s) {
    const rows = s.rows.map((r, i) => '<row r="' + (i + 1) + '"' + (s.heights && s.heights[i] ? ' ht="' + s.heights[i] + '" customHeight="1"' : '') + '>' + r.map((c, j) => { if (!c) return ''; const [v, st] = c, a = col(j) + (i + 1); if (v === '' || v == null) return '<c r="' + a + '" s="' + st + '"/>'; return typeof v === 'number' ? '<c r="' + a + '" s="' + st + '"><v>' + v + '</v></c>' : '<c r="' + a + '" s="' + st + '" t="inlineStr"><is><t xml:space="preserve">' + esc(v) + '</t></is></c>'; }).join('') + '</row>').join('');
    return X + '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView showGridLines="0" workbookViewId="0"/></sheetViews><sheetFormatPr defaultRowHeight="20"/><cols>' + s.widths.map((w, i) => '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>').join('') + '</cols><sheetData>' + rows + '</sheetData>' + (s.merges.length ? '<mergeCells count="' + s.merges.length + '">' + s.merges.map((m) => '<mergeCell ref="' + m + '"/>').join('') + '</mergeCells>' : '') + '<pageMargins left="0.4" right="0.4" top="0.4" bottom="0.4" header="0.2" footer="0.2"/><pageSetup orientation="landscape" fitToWidth="1" fitToHeight="1"/></worksheet>';
  }
  function excel(name, sheets) {
    const f = (b, s, c) => '<font>' + (b ? '<b/>' : '') + '<sz val="' + s + '"/><color rgb="FF' + c + '"/><name val="Arial"/></font>';
    const bd = '<border><left style="thin"><color rgb="FF8A93A0"/></left><right style="thin"><color rgb="FF8A93A0"/></right><top style="thin"><color rgb="FF8A93A0"/></top><bottom style="thin"><color rgb="FF8A93A0"/></bottom><diagonal/></border>';
    const xf = (fo, fi, bo, al) => '<xf numFmtId="0" fontId="' + fo + '" fillId="' + fi + '" borderId="' + bo + '" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"' + (al ? ' horizontal="' + al + '"' : bo ? ' horizontal="left" indent="1"' : '') + '/></xf>';
    send(zip([
      ['[Content_Types].xml', X + '<Types xmlns="' + PK + 'content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' + sheets.map((_, i) => '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('') + '</Types>'],
      ['_rels/.rels', X + '<Relationships xmlns="' + PK + 'relationships"><Relationship Id="rId1" Type="' + REL + '/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
      ['xl/workbook.xml', X + '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="' + REL + '"><sheets>' + sheets.map((s, i) => '<sheet name="' + esc(s.name) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>').join('') + '</sheets></workbook>'],
      ['xl/_rels/workbook.xml.rels', X + '<Relationships xmlns="' + PK + 'relationships">' + sheets.map((_, i) => '<Relationship Id="rId' + (i + 1) + '" Type="' + REL + '/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>').join('') + '<Relationship Id="rId99" Type="' + REL + '/styles" Target="styles.xml"/></Relationships>'],
      ['xl/styles.xml', X + '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="5">' + f(0, 12, '1B1B1E') + f(1, 22, '1B1B1E') + f(1, 12, 'FFFFFF') + f(1, 12, '1B1B1E') + f(0, 10, '3D4652') + '</fonts><fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF14213D"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE6E8EB"/></patternFill></fill></fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border>' + bd + '</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="7">' + xf(0, 0, 0) + xf(1, 0, 0) + xf(2, 2, 1) + xf(0, 0, 1) + xf(3, 3, 1) + xf(4, 0, 0) + xf(0, 0, 1, 'center') + '</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>'],
      ...sheets.map((s, i) => ['xl/worksheets/sheet' + (i + 1) + '.xml', sheetXml(s)])
    ]), name, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  }

  /* Paper: a black-on-white copy that only shows up when you print */
  let paper; function print(html, wide) { if (!paper) { paper = h('<div class="paper"></div>'); document.body.appendChild(paper); } paper.innerHTML = '<style>@page{size:letter ' + (wide ? 'landscape' : 'portrait') + ';margin:.45in}</style>' + html; const t = document.title; document.title = (paper.querySelector('h1') || {}).textContent || t; window.print(); setTimeout(() => { document.title = t; }, 800); }
  return { esc, clean, h, say, flash, copy, load, save, seat, slug, today, lineup, zip, word, excel, para, run, table, print };
})();
