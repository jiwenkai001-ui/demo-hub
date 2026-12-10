(() => {
  'use strict';

  const encode = new TextEncoder();
  const xmlStart = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const docNs = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  const relNs = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const pkgNs = 'http://schemas.openxmlformats.org/package/2006/relationships';

  const crcTable = Uint32Array.from({ length: 256 }, (_, index) => {
    let crc = index;
    for (let bit = 0; bit < 8; bit++) crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
    return crc;
  });

  function crc32(bytes) {
    let crc = 0xffffffff;
    for (const byte of bytes) crc = (crc >>> 8) ^ crcTable[(crc ^ byte) & 255];
    return (crc ^ 0xffffffff) >>> 0;
  }

  function buffer(length) {
    const bytes = new Uint8Array(length);
    const view = new DataView(bytes.buffer);
    const word = (offset, value) => view.setUint16(offset, value, true);
    const long = (offset, value) => view.setUint32(offset, value, true);
    return { bytes, word, long };
  }

  function archive(files) {
    const contents = [];
    const directory = [];
    let position = 0;
    let directorySize = 0;
    for (const [file, text] of Object.entries(files)) {
      const name = encode.encode(file);
      const data = encode.encode(xmlStart + text);
      const hash = crc32(data);
      const local = buffer(30);
      local.long(0, 0x04034b50);
      local.word(4, 20);
      local.word(12, 0x21);
      local.long(14, hash);
      local.long(18, data.length);
      local.long(22, data.length);
      local.word(26, name.length);
      contents.push(local.bytes, name, data);

      const central = buffer(46);
      central.long(0, 0x02014b50);
      central.word(4, 20);
      central.word(6, 20);
      central.word(14, 0x21);
      central.long(16, hash);
      central.long(20, data.length);
      central.long(24, data.length);
      central.word(28, name.length);
      central.long(42, position);
      directory.push(central.bytes, name);
      position += local.bytes.length + name.length + data.length;
      directorySize += central.bytes.length + name.length;
    }
    const end = buffer(22);
    end.long(0, 0x06054b50);
    end.word(8, directory.length / 2);
    end.word(10, directory.length / 2);
    end.long(12, directorySize);
    end.long(16, position);
    return new Blob([...contents, ...directory, end.bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  function xml(value) {
    return String(value ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
      .replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]);
  }

  function column(index) {
    let name = '';
    for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) {
      name = String.fromCharCode(65 + (n - 1) % 26) + name;
    }
    return name;
  }

  function worksheet(rows) {
    const data = rows.map((values, i) => {
      const number = i + 1;
      const cells = values.map((value, index) => {
        const ref = column(index) + number;
        if (typeof value === 'number' && Number.isFinite(value)) return '<c r="' + ref + '"><v>' + value + '</v></c>';
        return '<c r="' + ref + '" t="inlineStr"><is><t xml:space="preserve">' + xml(value) + '</t></is></c>';
      }).join('');
      return '<row r="' + number + '">' + cells + '</row>';
    }).join('');
    return '<worksheet xmlns="' + docNs + '"><sheetData>' + data + '</sheetData></worksheet>';
  }

  function makeWorkbook(rows) {
    return archive({
      '[Content_Types].xml': '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
      '_rels/.rels': '<Relationships xmlns="' + pkgNs + '"><Relationship Id="rId1" Type="' + relNs + '/officeDocument" Target="xl/workbook.xml"/></Relationships>',
      'xl/workbook.xml': '<workbook xmlns="' + docNs + '" xmlns:r="' + relNs + '"><sheets><sheet name="数据" sheetId="1" r:id="rId1"/></sheets></workbook>',
      'xl/_rels/workbook.xml.rels': '<Relationships xmlns="' + pkgNs + '"><Relationship Id="rId1" Type="' + relNs + '/worksheet" Target="worksheets/sheet1.xml"/></Relationships>',
      'xl/worksheets/sheet1.xml': worksheet(rows)
    });
  }

  window.ClinicWorkbook = { makeWorkbook };
})();
