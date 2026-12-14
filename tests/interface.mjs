// Smoke-test the inline UI with a tiny fake document. No browser or network.
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';
const load = name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
const html = load('TradeCheck.html');
const program=Array.from(html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g),m=>m[1]).join('\n');
function ui() {
  const nodes = new Map([...html.matchAll(/ id="([^"]+)"/g)].map(m=>[m[1],{
    closest(){return {classList:{add(){},remove(){}}}}
  }]));
  const tbody={rows:[],replaceChildren(){this.rows=[]},insertRow(){
    const row={append(){},insertCell(){return {}}};
    this.rows.push(row);
    return row;
  }};
  nodes.get('values').tBodies=[tbody];
  const get = id=>nodes.get(id);
  const document={getElementById:get,createElement(){return {}}};
  const context={document,TextDecoder};
  runInNewContext(program,context);
  const choose = async (key,text,name='example.csv')=>{
    const input=get('file'+key);
    input.files=[{name,size:text.length,arrayBuffer:async()=>new TextEncoder().encode(text).buffer}];
    input.onchange();
    await new Promise(resolve=>setImmediate(resolve));
  };
  return {get,choose,tbody};
}
test('demo, one file, two files, error, and reset',async()=>{
  const {get,choose,tbody}=ui();
  assert.equal(get('result').textContent,'2026-01-06 09:30:00 long');
  assert.equal(tbody.rows.filter(x=>x.className==='changed').length,2);
  await choose('A',load('examples/baseline.csv'));
  assert.equal(get('values').hidden,true);
  assert.equal(get('result').textContent,'Closed trades found');
  await choose('B',load('examples/revised.csv'));
  assert.equal(get('values').hidden,false);
  assert.match(get('why').textContent,/2 earlier entries/);
  await choose('B',load('examples/baseline.csv'));
  assert.equal(get('result').textContent,'No difference in the checked fields');
  await choose('A','empty','data.xlsx');
  assert.equal(get('values').hidden,true);
  assert.match(get('why').textContent,/\.csv/);
  get('reset').onclick();
  assert.match(get('status').textContent,/Synthetic/);
});
test('starting with file B never compares against sample A',async()=>{
  const {get,choose}=ui();
  await choose('B',load('examples/revised.csv'));
  assert.equal(get('result').textContent,'Closed trades found');
  assert.equal(get('values').hidden,true);
});
