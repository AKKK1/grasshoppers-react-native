import {randomInt,randomUUID} from 'node:crypto';

const COLS=14, ROWS=26, CENTER_START=10, CENTER_END=16, MINE_COUNT=72;
const queue=[];
const rooms=new Map();
const privateLobbies=new Map();
const neighbors=(x,y)=>{const result=[];
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
    if(!dx&&!dy)continue;
    const nx=x+dx,ny=y+dy;
    if(nx>=0&&nx<COLS&&ny>=0&&ny<ROWS)result.push(ny*COLS+nx);
  }
  return result;
};
const zoneOf=y=>y<CENTER_START?1:y<CENTER_END?2:0;
const codeOk=code=>typeof code==='string'&&/^GH-\d{6}$/.test(code);

export function createDuoRoom(players){
  return {id:randomUUID(),players,startedAt:Date.now(),seconds:180,
    cells:Array.from({length:COLS*ROWS},(_,i)=>({x:i%COLS,y:Math.floor(i/COLS),
      mine:false,count:0,status:'hidden',owner:null})),
    initialized:false,scores:[0,0],attempts:[3,3],ended:false,winner:null};
}
function initialize(room,safeX,safeY){
  if(room.initialized)return;
  const candidates=room.cells.map((_,i)=>i).filter(i=>
    Math.abs(room.cells[i].x-safeX)>1||Math.abs(room.cells[i].y-safeY)>1);
  for(let i=candidates.length-1;i>0;i--){const j=randomInt(i+1);
    [candidates[i],candidates[j]]=[candidates[j],candidates[i]];}
  for(const i of candidates.slice(0,MINE_COUNT))room.cells[i].mine=true;
  for(const cell of room.cells)if(!cell.mine)
    cell.count=neighbors(cell.x,cell.y).filter(i=>room.cells[i].mine).length;
  room.initialized=true;
}
export function progress(room,team){
  const own=room.cells.filter(c=>!c.mine&&zoneOf(c.y)===team);
  const center=room.cells.filter(c=>!c.mine&&zoneOf(c.y)===2);
  const fraction=list=>list.length?list.filter(c=>c.status==='revealed').length/list.length:0;
  return {own:fraction(own),center:fraction(center)};
}
function allowed(room,team,y){
  const zone=zoneOf(y),p=progress(room,team);
  return zone===team||zone===2&&p.own>=.75||zone===1-team&&p.own>=.75&&p.center>=.75;
}
export function applyDuoMove(room,team,kind,x,y){
  if(room.ended||room.startsAt&&Date.now()<room.startsAt||
    !Number.isInteger(x)||!Number.isInteger(y)||x<0||x>=COLS||y<0||y>=ROWS||
    !allowed(room,team,y)||!['reveal','flag'].includes(kind))return false;
  const cell=room.cells[y*COLS+x];
  if(kind==='flag'){
    if(cell.status==='revealed')return false;
    cell.status=cell.status==='flagged'?'hidden':'flagged';
    cell.owner=cell.status==='flagged'?team:null;
    return true;
  }
  if(cell.status!=='hidden')return false;
  initialize(room,x,y);
  if(cell.mine){
    cell.status='revealed';cell.owner=team;cell.exploded=true;
    room.attempts[team]--;
    if(room.attempts[team]<=0){room.ended=true;room.winner=1-team;}
    return true;
  }
  const open=[y*COLS+x],seen=new Set();
  for(let cursor=0;cursor<open.length;cursor++){
    const index=open[cursor],target=room.cells[index];
    if(seen.has(index)||target.status!=='hidden'||target.mine||!allowed(room,team,target.y))continue;
    seen.add(index);target.status='revealed';target.owner=team;room.scores[team]+=10;
    if(target.count===0)for(const adjacent of neighbors(target.x,target.y))open.push(adjacent);
  }
  if(room.cells.every(c=>c.mine||c.status==='revealed')){
    room.ended=true;room.winner=room.scores[0]===room.scores[1]?null:
      room.scores[0]>room.scores[1]?0:1;
  }
  return true;
}
export function publicDuoState(room,team){
  const mirror=(x,y)=>team===1?{x:COLS-1-x,y:ROWS-1-y}:{x,y};
  const cells=room.cells.map(c=>{
    const point=mirror(c.x,c.y);
    return {...point,status:c.status,count:c.status==='revealed'?c.count:0,
      exploded:Boolean(c.exploded),owner:c.owner===null?null:c.owner===team?'own':'rival'};
  }).sort((a,b)=>a.y-b.y||a.x-b.x);
  const p=progress(room,team);
  return {roomId:room.id,cols:COLS,rows:ROWS,seconds:room.seconds,
    startsAt:room.startsAt??0,
    cells,scores:{own:room.scores[team],rival:room.scores[1-team]},
    attempts:{own:room.attempts[team],rival:room.attempts[1-team]},
    progress:{own:p.own,center:p.center,centerUnlocked:p.own>=.75,
      rivalUnlocked:p.own>=.75&&p.center>=.75},
    players:room.players.map(player=>({name:player.name,skin:player.skin,
      team:player.team===team?'own':'rival',code:player.code,rating:player.rating})),
    ended:room.ended,winner:room.winner===null?null:room.winner===team?'own':'rival'};
}

export function attachDuo(io,token){
  const sendQueue=()=>{for(const entry of queue)entry.socket.emit('queue:status',{
    waiting:queue.length,needed:Math.max(0,4-queue.length)});};
  const sendRoom=room=>{
    for(const player of room.players)player.socket.emit('match:state',
      publicDuoState(room,player.team));
  };
  const finish=room=>{if(room.timer)clearInterval(room.timer);
    setTimeout(()=>rooms.delete(room.id),60000).unref?.();};
  const startMatch=(selected)=>{
    const players=selected.map((item,index)=>({...item,team:selected.length===2?index:index<2?0:1}));
    const room=createDuoRoom(players);room.startsAt=Date.now()+2000;
    rooms.set(room.id,room);
    for(const player of players){player.socket.data.queued=false;
      player.socket.data.roomId=room.id;player.socket.data.team=player.team;
      player.socket.data.lobbyCode=null;
      player.socket.join(room.id);
      player.socket.emit('match:start',publicDuoState(room,player.team));}
    room.timer=setInterval(()=>{
      if(room.ended){finish(room);return;}
      if(Date.now()<room.startsAt){sendRoom(room);return;}
      room.seconds--;
      if(room.seconds<=0){room.ended=true;room.winner=room.scores[0]===room.scores[1]?null:
        room.scores[0]>room.scores[1]?0:1;finish(room);}
      sendRoom(room);
    },1000);
  };
  const lobbyState=lobby=>({code:lobby.code,host:lobby.host,
    players:lobby.players.map(player=>({code:player.code,name:player.name,skin:player.skin})),
    capacity:4});
  const sendLobby=lobby=>{for(const player of lobby.players)
    player.socket.emit('room:state',lobbyState(lobby));};
  const leaveLobby=socket=>{
    const lobby=privateLobbies.get(socket.data.lobbyCode);
    if(!lobby)return;
    lobby.players=lobby.players.filter(player=>player.socket!==socket);
    socket.data.lobbyCode=null;
    if(!lobby.players.length){privateLobbies.delete(lobby.code);return;}
    if(lobby.host===socket.data.playerCode)lobby.host=lobby.players[0].code;
    sendLobby(lobby);
  };
  const playerEntry=(socket,data)=>({socket,code:data.code,
    name:String(data.name||data.code).slice(0,28),
    rating:Number.isFinite(Number(data.rating))?
      Math.max(0,Math.min(5000,Math.round(Number(data.rating)))):1000,
    skin:String(data.skin||'firefighter').slice(0,32)});
  io.use((socket,next)=>socket.handshake.auth?.token===token?next():next(Error('Unauthorized')));
  io.on('connection',socket=>{
    socket.on('room:create',(data,ack)=>{
      if(!codeOk(data?.code)||socket.data.roomId||socket.data.lobbyCode||socket.data.queued){
        ack?.({ok:false,error:'Invalid room request'});return;}
      let code;
      do{code=String(randomInt(100000,1000000))}while(privateLobbies.has(code));
      const lobby={code,host:data.code,players:[playerEntry(socket,data)]};
      privateLobbies.set(code,lobby);socket.data.lobbyCode=code;
      socket.data.playerCode=data.code;sendLobby(lobby);ack?.({ok:true,code});
    });
    socket.on('room:join',(data,ack)=>{
      const roomCode=String(data?.roomCode||'').trim().toUpperCase();
      const lobby=privateLobbies.get(roomCode);
      if(!codeOk(data?.code)||!lobby||lobby.players.length>=4||
        lobby.players.some(player=>player.code===data.code)||socket.data.roomId||
        socket.data.lobbyCode||socket.data.queued){
        ack?.({ok:false,error:'Room unavailable or full'});return;}
      lobby.players.push(playerEntry(socket,data));socket.data.lobbyCode=roomCode;
      socket.data.playerCode=data.code;sendLobby(lobby);ack?.({ok:true,code:roomCode});
    });
    socket.on('room:start',(data,ack)=>{
      const lobby=privateLobbies.get(socket.data.lobbyCode);
      if(!lobby||lobby.host!==socket.data.playerCode||
        ![2,4].includes(lobby.players.length)){
        ack?.({ok:false,error:'Need 2 or 4 players'});return;}
      privateLobbies.delete(lobby.code);
      const selected=lobby.players.length===4?
        [lobby.players[0],lobby.players[2],lobby.players[1],lobby.players[3]]:
        lobby.players;
      startMatch(selected);ack?.({ok:true});
    });
    socket.on('room:leave',()=>leaveLobby(socket));
    socket.on('queue:join',data=>{
      if(!codeOk(data?.code)||queue.some(item=>item.code===data.code)||
        socket.data.roomId||socket.data.lobbyCode)return;
      const entry=playerEntry(socket,data);
      queue.push(entry);socket.data.queued=true;sendQueue();
      if(queue.length<4)return;
      const selected=queue.splice(0,4);
      for(let i=selected.length-1;i>0;i--){const j=randomInt(i+1);
        [selected[i],selected[j]]=[selected[j],selected[i]];}
      startMatch(selected);sendQueue();
    });
    for(const [event,kind] of [['match:reveal','reveal'],['match:flag','flag']])
      socket.on(event,data=>{
        const room=rooms.get(socket.data.roomId),team=socket.data.team;
        if(!room||room.ended||!Number.isInteger(team))return;
        const x=team===1?COLS-1-data?.x:data?.x;
        const y=team===1?ROWS-1-data?.y:data?.y;
        if(applyDuoMove(room,team,kind,x,y)){
          sendRoom(room);if(room.ended)finish(room);
        }
      });
    socket.on('queue:leave',()=>{
      const index=queue.findIndex(item=>item.socket===socket);
      if(index>=0){queue.splice(index,1);sendQueue();}
      socket.data.queued=false;
    });
    socket.on('disconnect',()=>{
      leaveLobby(socket);
      const index=queue.findIndex(item=>item.socket===socket);
      if(index>=0){queue.splice(index,1);sendQueue();}
      const room=rooms.get(socket.data.roomId);
      if(room&&!room.ended){room.ended=true;room.winner=1-socket.data.team;
        sendRoom(room);finish(room);}
    });
  });
}
