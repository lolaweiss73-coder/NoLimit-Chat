const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');

function setup() {
  const elements = new Map(), storage = new Map(), timers = new Map(), sockets=[];
  let timerId=0;
  function element(){
    return {value:'',textContent:'',innerHTML:'',disabled:false,children:[],classList:{add(){},remove(){},toggle(){}},
      addEventListener(){},replaceChildren(...children){this.children=children},append(...children){this.children.push(...children)},
      setAttribute(){},focus(){}};
  }
  const document = {
    querySelector(selector){if(!elements.has(selector))elements.set(selector,element());return elements.get(selector)},
    querySelectorAll(){return []},createElement(){return element()}
  };
  class Socket{
    static CONNECTING=0;static OPEN=1;static CLOSED=3;
    constructor(){this.readyState=0;this.sent=[];sockets.push(this);}
    send(raw){if(this.readyState!==1)throw Error('closed');this.sent.push(JSON.parse(raw));}
    open(){this.readyState=1;this.onopen?.();}
    receive(message){this.onmessage?.({data:JSON.stringify(message)});}
    close(code=1006){this.readyState=3;this.onclose?.({code});}
  }
  const context=vm.createContext({document,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},WebSocket:Socket,location:{protocol:'http:',host:'localhost'},navigator:{},fetch:async()=>({ok:true,json:async()=>({enabled:false})}),setTimeout:(fn,ms)=>{timers.set(++timerId,{fn,ms});return timerId},clearTimeout:id=>timers.delete(id),console,Date,confirm:()=>true});
  vm.runInContext(fs.readFileSync('static/app.js','utf8'),context);
  const run=code=>vm.runInContext(code,context);
  function bootstrap(socket,identity='same'){
    socket.open();socket.receive({type:'connected',client_id:'client'});
    socket.receive({type:'bootstrap',self:{identity_id:identity,nickname:'test',gender:'female',age:30},users:[],rooms:[{id:'general',name:'General'},{id:'other',name:'Other'}],active_room:'general',identity_token:'fake',inbox:[],friends:[],mentions:[]});
  }
  return {document,context,run,timers,sockets,bootstrap,storage};
}

test('draft survives disconnect and automatic reconnect; no send while offline',()=>{
  const h=setup(), el=h.document.querySelector('#messageInput');
  h.run("connect({nickname:'test',age:30,gender:'female'})");h.bootstrap(h.sockets[0]);el.value='unsent';
  h.sockets[0].close();
  assert.equal(h.document.querySelector('#sendBtn').disabled,true);
  h.document.querySelector('#sendBtn').onclick();
  assert.equal(el.value,'unsent');
  assert.equal(h.sockets[0].sent.length,1);
  const reconnect=[...h.timers.values()].find(t=>t.ms===1000);assert.ok(reconnect);reconnect.fn();
  h.bootstrap(h.sockets[1]);assert.equal(el.value,'unsent');
  h.document.querySelector('#sendBtn').onclick();
  assert.equal(h.sockets[1].sent.at(-1).text,'unsent');assert.equal(el.value,'');
});

test('drafts are kept separately by conversation and restored on return',()=>{
  const h=setup(),el=h.document.querySelector('#messageInput');
  h.run("connect({nickname:'test',age:30,gender:'female'})");h.bootstrap(h.sockets[0]);
  el.value='general draft';h.sockets[0].receive({type:'joined_room',room_id:'other'});
  assert.equal(el.value,'');el.value='other draft';h.sockets[0].receive({type:'joined_room',room_id:'general'});
  assert.equal(el.value,'general draft');h.sockets[0].receive({type:'joined_room',room_id:'other'});
  assert.equal(el.value,'other draft');
});

test('superseded connection does not reconnect automatically',()=>{
  const h=setup();h.run("connect({nickname:'test',age:30,gender:'female'})");h.bootstrap(h.sockets[0]);
  h.sockets[0].close(4001);
  assert.equal(h.run('state.profile'),null);assert.equal(h.run('state.retryTimer'),null);
  assert.equal(h.document.querySelector('#sendBtn').disabled,true);
});
