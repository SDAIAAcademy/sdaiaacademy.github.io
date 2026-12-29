/* The metadata page: read the AthkaX entry of a course, export all or selected entries as JSON or Excel.
 *
 * The page holds no course data of its own. It reads courses/<ID>.json and metadata/meta.json, the only
 * published copies, when they are needed. This is the one script of the site that requests a file, and it
 * requests files of this site only.
 */
(function () {
  "use strict";
  var form = document.getElementById("md-form");
  if (!form) { return; }
  var ROOT = "../../";
  var LANG = document.documentElement.lang;
  var rows = Array.prototype.slice.call(document.querySelectorAll(".md-item"));
  var search = document.getElementById("md-q"), path = document.getElementById("md-path");
  var all = document.getElementById("md-all"), count = document.getElementById("md-count"), none = document.getElementById("md-none");
  var buttons = [document.getElementById("md-json"), document.getElementById("md-xlsx")];
  var cache = {};

  function get(file) {
    if (!cache[file]) {
      cache[file] = fetch(ROOT + file).then(function (r) {
        if (!r.ok) { throw new Error(file + ": " + r.status); }
        return r.json();
      });
      cache[file].catch(function () { delete cache[file]; });
    }
    return cache[file];
  }
  function labels() { return get("metadata/meta.json"); }
  function entry(id) { return get("courses/" + id + ".json"); }
  function box(row) { return row.querySelector("input"); }
  function chosen() { return rows.filter(function (r) { return box(r).checked; }); }
  function shown() { return rows.filter(function (r) { return !r.hidden; }); }
  function plain(s) { return s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f\u064b-\u0652\u0640]/g, "").replace(/[\u0622\u0623\u0625]/g, "\u0627"); }

  /* ---------------------------------------------------------------- selection */
  function update() {
    var n = chosen().length, vis = shown(), on = vis.filter(function (r) { return box(r).checked; }).length;
    all.checked = vis.length > 0 && on === vis.length;
    all.indeterminate = on > 0 && on < vis.length;
    all.disabled = !vis.length;
    none.hidden = vis.length > 0;
    count.textContent = n ? count.getAttribute("data-some").replace("{n}", n) : count.getAttribute("data-every");
  }
  function filter() {
    var words = plain(search.value).split(/\s+/).filter(Boolean);
    rows.forEach(function (r) {
      var text = plain(r.getAttribute("data-text"));
      r.hidden = (path.value && r.getAttribute("data-paths").split(" ").indexOf(path.value) < 0) ||
        !words.every(function (w) { return text.indexOf(w) >= 0; });
    });
    update();
  }

  /* ---------------------------------------------------------------- one entry */
  function el(tag, text, lang) {
    var x = document.createElement(tag);
    if (text !== undefined) { x.textContent = text; }
    if (lang) { x.lang = lang; x.dir = lang === "ar" ? "rtl" : "ltr"; }
    return x;
  }
  function pair(tag, v) {
    var d = el("div");
    d.className = "md-pair";
    d.append(el(tag, v.en, "en"), el(tag, v.ar, "ar"));
    return d;
  }
  function list(items) {
    var u = el("ul");
    u.className = "md-list";
    items.forEach(function (i) {
      var li = el("li");
      li.append(el("span", i.en, "en"), el("span", i.ar, "ar"));
      u.append(li);
    });
    return u;
  }
  function choices(m) { return Object.keys(m.keys).filter(function (k) { return m.enums[k] && k !== "badge"; }); }     /* the facts chosen from a list */
  function facts(m, p) {
    var out = choices(m)
      .map(function (k) { return [m.keys[k], m.enums[k][p[k]]]; });
    var u = m.enums.durationUnit[p.duration.unit];
    var few = p.duration.unit === "day" && p.duration.value >= 3 && p.duration.value <= 10;      /* the labels hold one form only */
    out.push([m.keys.duration, { en: p.duration.value + " " + u.en, ar: p.duration.value + " " + (few ? "\u0623\u064a\u0627\u0645" : u.ar) }]);
    return out;
  }
  function shares(m, p) {
    return Object.keys(p.badge.domains).map(function (k) { return { code: k, name: m.enums.badgeDomain[k], pct: p.badge.domains[k] }; });
  }
  function render(m, p) {
    var o = document.createDocumentFragment(), t = el("table"), b = m.enums.badge[p.badge.code], s = shares(m, p);
    function head(k) { o.append(pair("h3", m.keys[k])); }
    o.append(pair("h3", p.title));
    facts(m, p).forEach(function (f) {
      var tr = el("tr"), th = el("th", f[0][LANG]);
      th.scope = "row";
      tr.append(th);
      [LANG, LANG === "ar" ? "en" : "ar"].forEach(function (l) { tr.append(el("td", f[1][l], l)); });
      t.append(tr);
    });
    o.append(t);
    head("description"); o.append(pair("p", p.description));
    head("objectives"); o.append(pair("p", m.intros.objectives), list(p.objectives));
    head("topics");
    p.topics.forEach(function (x) {
      o.append(pair("h4", x.title));
      if (x.description) { o.append(pair("p", x.description)); }
      if (x.items.length) { o.append(list(x.items)); }
    });
    head("badge");
    if (s.length) {
      o.append(pair("p", { en: m.intros.badge.en.replace("{badge}", b.en), ar: m.intros.badge.ar.replace("{badge}", b.ar) }),
        list(s.map(function (d) { return { en: d.name.en + ": " + d.pct + "%", ar: d.name.ar + ": " + d.pct + "%" }; })));
    } else { o.append(pair("p", b)); }
    head("prerequisites"); o.append(list(p.prerequisites));
    return o;
  }
  function open(row) {
    var place = row.querySelector(".md-entry");
    if (place.getAttribute("data-done")) { return; }
    place.textContent = form.getAttribute("data-loading");
    Promise.all([labels(), entry(row.id)]).then(function (r) {
      place.replaceChildren(render(r[0], r[1]));
      place.setAttribute("data-done", "1");
    }).catch(function () { place.textContent = form.getAttribute("data-failed"); });
  }
  function fromAddress() {
    var row = rows.filter(function (r) { return "#" + r.id === window.location.hash; })[0];
    if (row) { row.querySelector("details").open = true; row.scrollIntoView(); }
  }

  /* ---------------------------------------------------------------- Excel: an .xlsx is a zip of small XML files */
  var CRC = [];
  for (var i = 0; i < 256; i++) {
    var c = i;
    for (var j = 0; j < 8; j++) { c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; }
    CRC[i] = c >>> 0;
  }
  function crc(bytes) {
    var x = 0xFFFFFFFF;
    for (var k = 0; k < bytes.length; k++) { x = CRC[(x ^ bytes[k]) & 255] ^ (x >>> 8); }
    return (x ^ 0xFFFFFFFF) >>> 0;
  }
  function zip(files) {                               /* stored, not compressed: no library is needed */
    var enc = new TextEncoder(), parts = [], dir = [], at = 0, dirSize = 0;
    function record(size, fields) {
      var v = new DataView(new ArrayBuffer(size)), p = 0;
      fields.forEach(function (f) { if (f[0] === 2) { v.setUint16(p, f[1], true); } else { v.setUint32(p, f[1], true); } p += f[0]; });
      return new Uint8Array(v.buffer);
    }
    Object.keys(files).forEach(function (name) {
      var n = enc.encode(name), d = enc.encode(files[name]), sum = crc(d);
      var same = [[2, 0x0800], [2, 0], [2, 0], [2, 0x21], [4, sum], [4, d.length], [4, d.length], [2, n.length], [2, 0]];
      parts.push(record(30, [[4, 0x04034b50], [2, 20]].concat(same)), n, d);
      dir.push(record(46, [[4, 0x02014b50], [2, 20], [2, 20]].concat(same, [[2, 0], [2, 0], [2, 0], [4, 0], [4, at]])), n);
      at += 30 + n.length + d.length;
      dirSize += 46 + n.length;
    });
    var total = Object.keys(files).length;
    return parts.concat(dir, [record(22, [[4, 0x06054b50], [2, 0], [2, 0], [2, total], [2, total], [4, dirSize], [4, at], [2, 0]])]);
  }
  function xml(s) {
    return String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function column(n) { var s = ""; for (n += 1; n > 0; n = Math.floor((n - 1) / 26)) { s = String.fromCharCode(65 + (n - 1) % 26) + s; } return s; }
  function sheet(table, widths) {
    var body = table.map(function (row, r) {
      return '<row r="' + (r + 1) + '">' + row.map(function (v, k) {
        var ref = column(k) + (r + 1), arabic = typeof v === "string" && /[\u0600-\u06ff]/.test(v) && !/^[A-Za-z]/.test(v);
        var style = r === 0 ? 1 : arabic ? 3 : 2;
        return typeof v === "number" ? '<c r="' + ref + '" s="2"><v>' + v + "</v></c>"
          : '<c r="' + ref + '" s="' + style + '" t="inlineStr"><is><t xml:space="preserve">' + xml(v) + "</t></is></c>";
      }).join("") + "</row>";
    }).join("");
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="' + NS + '/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0">' +
      '<pane xSplit="1" ySplit="1" topLeftCell="B2" activePane="bottomRight" state="frozen"/></sheetView></sheetViews><cols>' +
      widths.map(function (w, k) { return '<col min="' + (k + 1) + '" max="' + (k + 1) + '" width="' + w + '" customWidth="1"/>'; }).join("") +
      "</cols><sheetData>" + body + '</sheetData><autoFilter ref="A1:' + column(table[0].length - 1) + table.length + '"/></worksheet>';
  }
  var HOST = "http://schemas.openxmlformats.org";      /* names inside the file format; nothing is loaded from there */
  var NS = HOST, PACK = HOST + "/package/2006", REL = HOST + "/officeDocument/2006/relationships";
  function workbook(m, programs) {
    var head = ["ID"], widths = [10], K = m.keys, table = [], hours = [["ID", K.badge.en, "Domain code", "Domain", "\u0627\u0644\u0645\u062c\u0627\u0644", "%"]];
    function lines(items, lang) { return items.map(function (x) { return x[lang]; }).join("\n"); }
    function add(k, width) { head.push(K[k].en, K[k].ar); widths.push(width, width); }
    add("title", 36);
    choices(m).forEach(function (k) { add(k, 16); });
    add("duration", 11); add("description", 60); add("objectives", 60); add("topics", 60); add("badge", 24); add("prerequisites", 45);
    programs.forEach(function (p) {
      var row = [p.id, p.title.en, p.title.ar];
      facts(m, p).forEach(function (f) { row.push(f[1].en, f[1].ar); });
      row.push(p.description.en, p.description.ar);
      ["en", "ar"].forEach(function (l) { row.push(lines(p.objectives, l)); });
      ["en", "ar"].forEach(function (l) {
        row.push(p.topics.map(function (t) { return [t.title[l]].concat(t.description ? [t.description[l]] : [], t.items.map(function (x) { return "\u2022 " + x[l]; })).join("\n"); }).join("\n\n"));
      });
      row.push(m.enums.badge[p.badge.code].en, m.enums.badge[p.badge.code].ar);
      ["en", "ar"].forEach(function (l) { row.push(lines(p.prerequisites, l)); });
      table.push(row);
      shares(m, p).forEach(function (d) { hours.push([p.id, m.enums.badge[p.badge.code].en, d.code, d.name.en, d.name.ar, d.pct]); });
    });
    var top = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', main = ' xmlns="' + NS + '/spreadsheetml/2006/main"';
    var sheets = [["Courses", sheet([head].concat(table), widths)]];
    if (hours.length > 1) { sheets.push(["Badge hours", sheet(hours, [10, 28, 13, 52, 60, 8])]); }
    var files = {
      "[Content_Types].xml": top + '<Types xmlns="' + PACK + '/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>' +
        '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
        sheets.map(function (s, k) { return '<Override PartName="/xl/worksheets/sheet' + (k + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'; }).join("") + "</Types>",
      "_rels/.rels": top + '<Relationships xmlns="' + PACK + '/relationships"><Relationship Id="rId1" Type="' + REL + '/officeDocument" Target="xl/workbook.xml"/></Relationships>',
      "xl/workbook.xml": top + "<workbook" + main + ' xmlns:r="' + REL + '"><sheets>' + sheets.map(function (s, k) { return '<sheet name="' + s[0] + '" sheetId="' + (k + 1) + '" r:id="rId' + (k + 1) + '"/>'; }).join("") + "</sheets></workbook>",
      "xl/_rels/workbook.xml.rels": top + '<Relationships xmlns="' + PACK + '/relationships">' + sheets.map(function (s, k) { return '<Relationship Id="rId' + (k + 1) + '" Type="' + REL + '/worksheet" Target="worksheets/sheet' + (k + 1) + '.xml"/>'; }).join("") +
        '<Relationship Id="rId9" Type="' + REL + '/styles" Target="styles.xml"/></Relationships>',
      "xl/styles.xml": top + "<styleSheet" + main + '><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>' +
        '<borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="4"><xf xfId="0"/><xf xfId="0" fontId="1" applyFont="1"/><xf xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>' +
        '<xf xfId="0" applyAlignment="1"><alignment horizontal="right" vertical="top" wrapText="1" readingOrder="2"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>'
    };
    sheets.forEach(function (s, k) { files["xl/worksheets/sheet" + (k + 1) + ".xml"] = s[1]; });
    return zip(files);
  }

  /* ---------------------------------------------------------------- export */
  function save(parts, type, name) {
    var a = el("a"), url = URL.createObjectURL(new Blob(parts, { type: type }));
    a.href = url; a.download = name;
    document.body.append(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
  }
  function run(kind) {
    var pick = chosen(), use = pick.length ? pick : rows, state = document.getElementById("md-state");
    buttons.forEach(function (b) { b.disabled = true; });
    state.textContent = form.getAttribute("data-loading");
    Promise.all([labels()].concat(use.map(function (r) { return entry(r.id); }))).then(function (r) {
      var m = r[0], programs = r.slice(1), name = programs.length === 1 ? "athkax-" + programs[0].id : "athkax-" + programs.length + "-courses";
      if (kind === "json") { save([JSON.stringify({ meta: m, programs: programs }, null, 2) + "\n"], "application/json", name + ".json"); }
      else { save(workbook(m, programs), "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", name + ".xlsx"); }
      state.textContent = form.getAttribute("data-saved").replace("{n}", programs.length);
    }).catch(function () { state.textContent = form.getAttribute("data-failed"); })
      .then(function () { buttons.forEach(function (b) { b.disabled = false; }); });
  }

  form.addEventListener("submit", function (ev) { ev.preventDefault(); });
  search.addEventListener("input", filter);
  path.addEventListener("change", filter);
  all.addEventListener("change", function () { shown().forEach(function (r) { box(r).checked = all.checked; }); update(); });
  rows.forEach(function (r) {
    box(r).addEventListener("change", update);
    r.querySelector("details").addEventListener("toggle", function (ev) { if (ev.target.open) { open(r); } });
  });
  buttons[0].addEventListener("click", function () { run("json"); });
  buttons[1].addEventListener("click", function () { run("xlsx"); });
  window.addEventListener("hashchange", fromAddress);
  form.hidden = false;
  rows.forEach(function (r) { box(r).hidden = false; });
  filter();
  fromAddress();
}());
