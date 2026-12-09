const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const source=fs.readFileSync(process.argv[2],'utf8');
function read(key){
  const match=source.match(new RegExp(`private const val ${key} = "([^"]+)"`));
  if(!match)throw Error(`Missing ${key}`);
  return match[1];
}
const port=source.match(/private const val PORT = (\d+)/)?.[1];
if(!port)throw Error('Missing PORT');
const config={REDIS_HOST:read('HOST'),REDIS_PORT:port,
  REDIS_USERNAME:read('USERNAME'),REDIS_PASSWORD:read('PASSWORD'),
  REDIS_TLS:'false',API_TOKEN:crypto.randomBytes(32).toString('hex'),
  API_PORT:'3030',API_HOST:'127.0.0.1'};
const dest=path.join(__dirname,'..','server','.env.local');
fs.writeFileSync(dest,Object.entries(config).map(([key,value])=>
  `${key}=${JSON.stringify(value)}`).join('\n')+'\n',{mode:0o600});
console.log('Imported Kotlin Redis settings into ignored server/.env.local');
