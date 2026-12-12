import assert from 'node:assert/strict';
import {io} from 'socket.io-client';
import {applyDuoMove,createDuoRoom,progress,publicDuoState} from './duo.mjs';

const players=Array.from({length:4},(_,i)=>({code:`GH-91${String(i).padStart(4,'0')}`,
  name:`Tester ${i}`,skin:'david',team:i<2?0:1}));
const room=createDuoRoom(players);
assert.equal(room.cells.length,14*26);
room.initialized=true;
for(const cell of room.cells)cell.count=1;
assert.equal(applyDuoMove(room,0,'reveal',0,10),false);
for(let y=16;y<26;y++)for(let x=0;x<14;x++){
  if(progress(room,0).own>=.75)break;
  applyDuoMove(room,0,'reveal',x,y);
}
assert.equal(applyDuoMove(room,0,'reveal',0,10),true);
assert.equal(applyDuoMove(room,0,'reveal',0,0),false);
for(let y=10;y<16;y++)for(let x=0;x<14;x++){
  if(progress(room,0).center>=.75)break;
  applyDuoMove(room,0,'reveal',x,y);
}
assert.equal(applyDuoMove(room,0,'reveal',0,0),true);
const opposite=publicDuoState(room,1);
assert.equal(opposite.cells[0].y,0);
assert.ok(opposite.cells.every(cell=>!('mine' in cell)));

const sockets=[];
try{
  const starts=await Promise.all(players.map((player,i)=>new Promise((resolve,reject)=>{
    const socket=io(`http://127.0.0.1:${process.env.API_PORT||3030}`,{
      transports:['websocket'],auth:{token:process.env.API_TOKEN},reconnection:false});
    sockets.push(socket);
    const timer=setTimeout(()=>reject(Error('2v2 queue timed out')),6000);
    socket.on('connect',()=>socket.emit('queue:join',{
      code:`GH-92${String(i).padStart(4,'0')}`,name:player.name,skin:player.skin}));
    socket.on('connect_error',reject);
    socket.on('match:start',value=>{clearTimeout(timer);resolve(value)});
  })));
  const roomId=starts[0].roomId;
  assert.ok(starts.every(value=>value.roomId===roomId&&value.players.length===4));
  assert.ok(starts.every(value=>value.players.filter(p=>p.team==='own').length===2));
  assert.ok(starts.every(value=>value.players.filter(p=>p.team==='rival').length===2));
  const sameTeam=starts.findIndex((value,i)=>i>0&&
    value.players.find(p=>p.code==='GH-920000')?.team==='own');
  assert.ok(sameTeam>=0);
  const updated=new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(Error('Board update timed out')),5000);
    sockets[sameTeam].on('match:state',value=>{
      if(!value.cells.some(cell=>cell.status==='revealed'))return;
      clearTimeout(timer);resolve(value)});
  });
  await new Promise(resolve=>setTimeout(resolve,2200));
  sockets[0].emit('match:reveal',{x:0,y:25});
  const state=await updated;
  assert.ok(state.cells.some(cell=>cell.status==='revealed'));
  console.log('2v2 four-player queue, teams, zone gates and shared board passed');
}finally{for(const socket of sockets)socket.disconnect()}

async function connectedSocket(){
  return new Promise((resolve,reject)=>{
    const socket=io(`http://127.0.0.1:${process.env.API_PORT||3030}`,{
      transports:['websocket'],auth:{token:process.env.API_TOKEN},reconnection:false});
    const timer=setTimeout(()=>reject(Error('Private room connection timed out')),6000);
    socket.once('connect',()=>{clearTimeout(timer);resolve(socket)});
    socket.once('connect_error',error=>{clearTimeout(timer);reject(error)});
  });
}
const emitAck=(socket,event,data)=>new Promise(resolve=>socket.emit(event,data,resolve));
for(const size of [2,4]){
  const clients=[];
  try{
    for(let i=0;i<size;i++)clients.push(await connectedSocket());
    const host=await emitAck(clients[0],'room:create',{
      code:`GH-93${size}000`,skin:'david'});
    assert.equal(host.ok,true);
    assert.match(host.code,/^\d{6}$/);
    for(let i=1;i<size;i++){
      const joined=await emitAck(clients[i],'room:join',{
        code:`GH-93${size}00${i}`,roomCode:host.code,skin:'gogo'});
      assert.equal(joined.ok,true);
    }
    const starts=clients.map(socket=>new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(Error('Private match start timed out')),4000);
      socket.once('match:start',state=>{clearTimeout(timer);resolve(state)});
    }));
    assert.equal((await emitAck(clients[0],'room:start',{})).ok,true);
    const states=await Promise.all(starts);
    assert.ok(states.every(state=>state.players.length===size));
    assert.ok(states.every(state=>state.players.filter(p=>p.team==='own').length===size/2));
    console.log(`Private room ${size===2?'1v1':'2v2'} code and teams passed`);
  }finally{for(const socket of clients)socket.disconnect()}
}
