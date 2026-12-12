import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {createClient} from 'redis';
import {Server} from 'socket.io';
import {attachDuo} from './duo.mjs';

const host=process.env.API_HOST??'127.0.0.1';
const port=Number(process.env.API_PORT??3030);
const token=process.env.API_TOKEN;
const contentAdminToken=process.env.CONTENT_ADMIN_TOKEN;
const defaultContent=JSON.parse(readFileSync(new URL('./content.json',import.meta.url),'utf8'));
const contentKey='gh:live:content:v1';
const leaderboardKey='ranked_leaderboard_v2';
if(!token||token.length<24)throw new Error('Set a long API_TOKEN in server/.env.local');
const redis=createClient({username:process.env.REDIS_USERNAME??'default',
  password:process.env.REDIS_PASSWORD,
  socket:{host:process.env.REDIS_HOST,port:Number(process.env.REDIS_PORT??6379),
    tls:process.env.REDIS_TLS==='true',connectTimeout:6000,
    reconnectStrategy:retries=>Math.min(5000,250*retries)}});
redis.on('error',()=>{});
await redis.connect();

function send(res,status,data){
  res.writeHead(status,{'Content-Type':'application/json; charset=utf-8',
    'Cache-Control':'no-store','Access-Control-Allow-Origin':'*',
    'Access-Control-Allow-Headers':'Content-Type, Authorization, X-Content-Admin-Token',
    'Access-Control-Allow-Methods':'GET, POST, PUT, OPTIONS'});
  res.end(JSON.stringify(data));
}
async function body(req){
  let raw='';for await(const chunk of req){raw+=chunk;if(raw.length>8192)throw Error('too large')}
  return JSON.parse(raw);
}
const validCode=value=>typeof value==='string'&&/^GH-\d{6}$/.test(value);
const recordScript=`
local prior=redis.call('GET',KEYS[3])
if prior then
  local previous,change=string.match(prior,'([^:]+):([^:]+)')
  return {tonumber(previous),tonumber(change),1}
end
local old=tonumber(redis.call('HGET',KEYS[2],'scoreRating') or ARGV[1])
local opponent=tonumber(ARGV[2])
local won=tonumber(ARGV[3])
local expected=1/(1+math.pow(10,(opponent-old)/400))
local clear=tonumber(ARGV[8]) or 0
local multiplier=won==1 and (clear>=90 and 9 or clear>=60 and 3 or 1) or 1
local delta=math.floor(32*(won-expected)+0.5)*multiplier
local next=math.max(0,old+delta)
redis.call('HSET',KEYS[2],'playerName',ARGV[4],'skinName',ARGV[5],
  'scoreRating',next,'region',ARGV[6])
redis.call('HINCRBY',KEYS[2],won==1 and 'wins' or 'losses',1)
redis.call('ZADD',KEYS[1],next,ARGV[7])
redis.call('SET',KEYS[3],next..':'..delta,'EX',2592000)
redis.call('EXPIRE',KEYS[2],2592000)
if redis.call('TTL',KEYS[1])<0 then redis.call('EXPIRE',KEYS[1],604800) end
return {next,delta,0}`;

async function entries(scope,region,ids){
  const selected=scope==='friends'?
    (await Promise.all([...ids].slice(0,50).map(async value=>({value,
      score:await redis.zScore(leaderboardKey,value)}))))
      .filter(item=>item.score!=null).sort((a,b)=>b.score-a.score):
    await redis.zRangeWithScores(leaderboardKey,0,199,{REV:true});
  const rows=await Promise.all(selected.map(async(item)=>{
    const player=await redis.hGetAll(`ranked_player:${item.value}`);
    return {playerId:item.value,name:player.playerName||item.value,
      skin:player.skinName||'firefighter',rating:Math.round(item.score),
      wins:Number(player.wins||0),losses:Number(player.losses||0),
      region:player.region||'UN'};
  }));
  return rows.filter(row=>scope!=='local'||row.region===region).slice(0,50)
    .map((row,i)=>({...row,rank:i+1}));
}

const server=createServer(async(req,res)=>{
  if(req.method==='OPTIONS')return send(res,204,{});
  try{
    const url=new URL(req.url,'http://local');
    if(req.method==='GET'&&url.pathname==='/api/content'){
      const stored=await redis.get(contentKey);
      const current=stored?JSON.parse(stored):defaultContent;
      return send(res,200,{...current,characterNames:{...defaultContent.characterNames,
        ...current.characterNames}});
    }
    if(req.method==='PUT'&&url.pathname==='/api/content'){
      if(!contentAdminToken||req.headers['x-content-admin-token']!==contentAdminToken)
        return send(res,401,{error:'Admin authorization required'});
      const input=await body(req);
      if(input?.version!==1||!Array.isArray(input.offers)||
        input.offers.length>30||!input.shareReward||
        typeof input.shareReward.title!=='string'||
        (input.characterNames!=null&&(
          typeof input.characterNames!=='object'||Array.isArray(input.characterNames)||
          Object.keys(input.characterNames).length>40||
          Object.entries(input.characterNames).some(([id,name])=>
            !/^[a-z][a-z0-9_]{1,40}$/.test(id)||
            typeof name!=='string'||name.trim().length<1||name.length>40)))||
        input.offers.some(offer=>typeof offer.id!=='string'||
          typeof offer.priceLabel!=='string'||typeof offer.title!=='string'))
        return send(res,400,{error:'Invalid storefront content'});
      const current=await redis.get(contentKey);
      await redis.set(contentKey,JSON.stringify({...input,characterNames:{
        ...(current?JSON.parse(current).characterNames:defaultContent.characterNames),
        ...input.characterNames}}));
      return send(res,200,{saved:true});
    }
    if(req.headers.authorization!==`Bearer ${token}`)return send(res,401,{error:'Unauthorized'});
    if(req.method==='GET'&&url.pathname==='/api/health')
      return send(res,200,{ok:redis.isReady});
    if(req.method==='GET'&&url.pathname==='/api/leaderboard'){
      const scope=['global','local','friends'].includes(url.searchParams.get('scope'))?
        url.searchParams.get('scope'):'global';
      const region=(url.searchParams.get('region')||'GE').slice(0,2).toUpperCase();
      const playerId=url.searchParams.get('playerId');
      const ids=scope==='friends'&&validCode(playerId)?new Set([
        playerId,...await redis.sMembers(`friend_links:${playerId}`)]):new Set();
      return send(res,200,{scope,entries:await entries(scope,region,ids),updatedAt:Date.now()});
    }
    if(req.method==='GET'&&url.pathname==='/api/friends'){
      const playerId=url.searchParams.get('playerId');
      if(!validCode(playerId))return send(res,400,{error:'Invalid player code'});
      const [incoming,outgoing,friends]=await Promise.all([
        redis.sMembers(`friend_requests:${playerId}`),
        redis.sMembers(`friend_outgoing:${playerId}`),
        redis.sMembers(`friend_links:${playerId}`)]);
      return send(res,200,{incoming,outgoing,friends});
    }
    if(req.method==='POST'&&url.pathname==='/api/friends/request'){
      const {from,to}=await body(req);
      if(!validCode(from)||!validCode(to)||from===to)
        return send(res,400,{error:'Invalid friend request'});
      if(await redis.sIsMember(`friend_links:${from}`,to))
        return send(res,409,{error:'Already friends'});
      await redis.multi().sAdd(`friend_requests:${to}`,from)
        .sAdd(`friend_outgoing:${from}`,to).exec();
      return send(res,200,{sent:true});
    }
    if(req.method==='POST'&&url.pathname==='/api/friends/accept'){
      const {playerId,from}=await body(req);
      if(!validCode(playerId)||!validCode(from)||
        !await redis.sIsMember(`friend_requests:${playerId}`,from))
        return send(res,400,{error:'Request not found'});
      await redis.multi().sRem(`friend_requests:${playerId}`,from)
        .sRem(`friend_outgoing:${from}`,playerId)
        .sAdd(`friend_links:${playerId}`,from)
        .sAdd(`friend_links:${from}`,playerId).exec();
      return send(res,200,{accepted:true});
    }
    if(req.method==='POST'&&url.pathname==='/api/ranked/result'){
      const input=await body(req);
      if(!validCode(input.playerId)||!Number.isSafeInteger(input.matchId)||
        typeof input.won!=='boolean'||!Number.isInteger(input.opponentRating)||
        input.opponentRating<800||input.opponentRating>1600||
        !Number.isInteger(input.clearPercent)||input.clearPercent<0||
        input.clearPercent>100)
        return send(res,400,{error:'Invalid ranked result'});
      const region=/^[A-Z]{2}$/.test(input.region)?input.region:'GE';
      const name=String(input.name||input.playerId).slice(0,40);
      const skin=String(input.skin||'firefighter').slice(0,40);
      const result=await redis.eval(recordScript,{keys:[leaderboardKey,
        `ranked_player:${input.playerId}`,`ranked_result:${input.playerId}:${input.matchId}`],
        arguments:['1000',String(input.opponentRating),input.won?'1':'0',
          name,skin,region,input.playerId,String(input.clearPercent)]});
      return send(res,200,{rating:Number(result[0]),delta:Number(result[1]),
        duplicate:Number(result[2])===1});
    }
    return send(res,404,{error:'Not found'});
  }catch{return send(res,503,{error:'Leaderboard unavailable'})}
});
const io=new Server(server,{cors:{origin:'*'},transports:['websocket']});
attachDuo(io,token);
server.listen(port,host,()=>console.log(`Rank API and 2v2 rooms listening on ${host}:${port}`));
