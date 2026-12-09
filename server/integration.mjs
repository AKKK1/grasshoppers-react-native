import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {randomInt,randomUUID} from 'node:crypto';
import {createClient} from 'redis';

const source=readFileSync(new URL('./index.mjs',import.meta.url),'utf8');
const script=source.match(/const recordScript=`([\s\S]*?)`;/)?.[1];
assert.ok(script,'Ranked transaction script found');
const redis=createClient({username:process.env.REDIS_USERNAME,
  password:process.env.REDIS_PASSWORD,
  socket:{host:process.env.REDIS_HOST,port:Number(process.env.REDIS_PORT),
    tls:process.env.REDIS_TLS==='true'}});
redis.on('error',()=>{});
await redis.connect();
const suffix=randomUUID();
const rankKeys=[`test_rank:${suffix}`,`test_player:${suffix}`,`test_result:${suffix}`];
let a,b;
try{
  const first=await redis.eval(script,{keys:rankKeys,
    arguments:['1000','1000','1','Tester','david','GE',`GH-${randomInt(100000,999999)}`]});
  assert.equal(Number(first[0]),1016);
  assert.equal(Number(first[1]),16);
  const duplicate=await redis.eval(script,{keys:rankKeys,
    arguments:['1000','1000','1','Tester','david','GE','GH-123456']});
  assert.equal(Number(duplicate[0]),1016);
  assert.equal(Number(duplicate[1]),16);
  assert.equal(Number(duplicate[2]),1);

  for(let tries=0;tries<50;tries++){
    const candidate=`GH-${randomInt(100000,999999)}`;
    if(!await redis.exists(`friend_links:${candidate}`)&&
      !await redis.exists(`friend_requests:${candidate}`)){
      if(!a)a=candidate;else if(candidate!==a){b=candidate;break}
    }
  }
  assert.ok(a&&b,'Disposable friend codes available');
  const call=async(path,method='GET',data)=>{
    const response=await fetch(`http://127.0.0.1:${process.env.API_PORT}${path}`,{
      method,headers:{Authorization:`Bearer ${process.env.API_TOKEN}`,
        'Content-Type':'application/json'},body:data?JSON.stringify(data):undefined});
    assert.equal(response.status,200,path);
    return response.json();
  };
  await call('/api/friends/request','POST',{from:a,to:b});
  const waiting=await call(`/api/friends?playerId=${b}`);
  assert.ok(waiting.incoming.includes(a));
  await call('/api/friends/accept','POST',{playerId:b,from:a});
  const accepted=await call(`/api/friends?playerId=${a}`);
  assert.ok(accepted.friends.includes(b));
  console.log('Ranked Elo transaction and friend request flow passed');
}finally{
  const cleanup=[...rankKeys];
  if(a)cleanup.push(`friend_links:${a}`,`friend_requests:${a}`,`friend_outgoing:${a}`);
  if(b)cleanup.push(`friend_links:${b}`,`friend_requests:${b}`,`friend_outgoing:${b}`);
  await redis.unlink(cleanup);
  await redis.quit();
}
