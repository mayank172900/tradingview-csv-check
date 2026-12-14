import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import test from 'node:test';
const load = file => readFileSync(new URL('../'+file,import.meta.url),'utf8');
const source = load('TradeCheck.html').split('<script id="core">')[1].split('</script>')[0];
const {inspectCSV,compare} = runInNewContext(source+'\n;({inspectCSV,compare})');
const base = load('examples/baseline.csv');
const revised = load('examples/revised.csv');
const diff = (s,t) => compare(inspectCSV(s),inspectCSV(t));
const renumber = s=>s.replace(/^3,/gm,'9,');
test('detects both fields of the first changed trade',()=>{
  const r=diff(base,revised);
  assert.equal(r.matched,2);
  assert.equal(r.key,'2026-01-06 09:30:00 long');
  assert.equal(r.table.filter(row=>row[3]).map(row=>row[0]).join(','),'Exit time,Exit price');
});
test('renumbering alone has no effect',()=>assert.equal(diff(base,renumber(base)).kind,'same'));
test('row order, BOM and CRLF have no effect',()=>{
  const [h,...rows]=base.trim().split('\n');
  assert.equal(diff(base,'\uFEFF'+[h,...rows.reverse()].join('\r\n')).kind,'same');
});
test('multiple entries with the same key stop the comparison',()=>{
  const dupe=base+renumber(base).split('\n').slice(-3).join('\n');
  assert.equal(diff(base,dupe).kind,'ambiguous');
  assert.equal(inspectCSV(dupe).duplicates,1);
});
test('added and removed entries',()=>{
  const short=base.split('\n').slice(0,5).join('\n');
  assert.equal(diff(base,short).kind,'removed');
  assert.equal(diff(short,base).kind,'added');
});
test('quoted CSV fields and escaped quotes',()=>{
  const data=base.trim().split('\n').map((s,i)=>s+(i?',"comma, ""and"" newline\ntext"':',Notes')).join('\n');
  assert.equal(inspectCSV(data).count,3);
});
test('bad dates cannot compare',()=>assert.throws(()=>inspectCSV(base.replace('01-05','02-30')),/timestamp/));
test('rejects incomplete and repeated records',()=>{
  assert.throws(()=>inspectCSV(base.trim().split('\n').slice(0,-1).join('\n')),/lacks/);
  assert.throws(()=>inspectCSV(base.replace('Exit long','Entry long')),/reused/);
});
test('cannot silently compare different currencies',()=>assert.throws(()=>diff(base,revised.replace('INR','USD')),/Headers differ/));
test('does not miss formatting-only price changes',()=>assert.equal(diff(base,base.replace('110','110.00')).kind,'changed'));
test('rejects broken input',()=>{
  assert.throws(()=>inspectCSV(base+'"bad'),/Unclosed/);
  assert.throws(()=>inspectCSV(base.replace('Price INR','Type')),/repeated/);
});
