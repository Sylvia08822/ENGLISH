import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { randomBytes, randomUUID, scrypt, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';
import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { networkInterfaces } from 'node:os';
import { words } from './public/vocabulary.js';

const root = fileURLToPath(new URL('.', import.meta.url));
const dir = process.env.WORDLOG_DATA || join(root, '.wordlog');
mkdirSync(dir, { recursive: true });
const db = new DatabaseSync(join(dir, 'wordlog.sqlite'));
db.exec(`PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, name TEXT UNIQUE, salt TEXT, hash TEXT);
CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, owner TEXT, expires INTEGER);
CREATE TABLE IF NOT EXISTS events (owner TEXT, id TEXT, data TEXT, PRIMARY KEY(owner,id));`);
const derive = promisify(scrypt);
const digest = value => createHash('sha256').update(value).digest('hex');
const wordIds = new Set(words.map(w => w.id));
const uuid = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i;
const validEvent = e => e && uuid.test(e.id) && Number.isSafeInteger(e.at) && e.at > 0 && e.at <= Date.now() + 86400000 &&
  /^\d{4}-\d{2}-\d{2}$/.test(e.day) && Number.isInteger(e.goal) && e.goal >= 1 && e.goal <= words.length &&
  (e.type === 'goal' || (e.type === 'mark' && uuid.test(e.session) && wordIds.has(e.word) && ['known','again'].includes(e.mark)));
const save = db.prepare('INSERT OR IGNORE INTO events VALUES(?,?,?)');
const all = db.prepare('SELECT data FROM events WHERE owner=? ORDER BY rowid');
const limited = new Map();
const fail = (status, msg) => { throw Object.assign(new Error(msg), { status }); };
async function body(req) {
  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    if ((size += chunk.length) > 1500000) fail(413,'本次同步数据过多');
    chunks.push(chunk);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString() || '{}'); } catch { fail(400,'请求格式有误'); }
}
const files = new Map(Object.entries({
  '/':['index.html','text/html'], '/index.html':['index.html','text/html'],
  '/app.js':['app.js','text/javascript'], '/vocabulary.js':['vocabulary.js','text/javascript'],
  '/style.css':['style.css','text/css'], '/mountain.png':['mountain.png','image/png'],
  '/mark.svg':['mark.svg','image/svg+xml']
}));
const server = http.createServer(async (req, res) => {
  const json = (code, value) => { res.writeHead(code, {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}); res.end(JSON.stringify(value)); };
  try {
    const path = new URL(req.url,'http://localhost').pathname;
    res.setHeader('X-Content-Type-Options','nosniff');
    if (!path.startsWith('/api/')) {
      const file = files.get(path);
      if (!file || !['GET','HEAD'].includes(req.method)) fail(404,'页面不存在');
      const bytes = readFileSync(join(root,'public',file[0]));
      res.writeHead(200,{'Content-Type':file[1], 'Cache-Control':'no-cache'});
      return res.end(req.method === 'HEAD' ? undefined : bytes);
    }
    const token = (req.headers.cookie || '').match(/(?:^|;\s*)wl_session=([a-f0-9]{64})(?:;|$)/)?.[1];
    const user = token && db.prepare('SELECT u.id,u.name FROM sessions s JOIN users u ON u.id=s.owner WHERE token=? AND expires>?').get(digest(token),Date.now());
    if (path === '/api/me' && req.method === 'GET') return json(200,{user:user || null});
    if (req.method !== 'POST') fail(405,'请求方法有误');
    if (req.headers.origin && new URL(req.headers.origin).host !== req.headers.host) fail(403,'请求来源不符');
    if (!(req.headers['content-type'] || '').startsWith('application/json')) fail(415,'需要 JSON 数据');
    const data = await body(req);
    const secure = process.env.COOKIE_SECURE === '1' ? '; Secure' : '';
    if (path === '/api/logout') {
      if (token) db.prepare('DELETE FROM sessions WHERE token=?').run(digest(token));
      res.setHeader('Set-Cookie','wl_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0'+secure);
      return json(200,{ok:true});
    }
    if (path === '/api/register' || path === '/api/login') {
      const key = req.socket.remoteAddress;
      const now = Date.now();
      if (limited.size > 1000) for (const [k,v] of limited) if (v.until <= now) limited.delete(k);
      let bucket = limited.get(key);
      if (!bucket || bucket.until <= now) limited.set(key,bucket={count:0,until:now+60000});
      if (++bucket.count > 25) fail(429,'操作过于频繁，请稍后再试');
      const name = String(data.name || '').trim().toLowerCase();
      const password = data.password;
      if (!/^[\p{L}\p{N}_-]{2,32}$/u.test(name) || typeof password !== 'string' || password.length < 8 || password.length > 128) fail(400,'用户名需为 2–32 位文字、数字、下划线或短横线，密码需为 8–128 位');
      let record = db.prepare('SELECT * FROM users WHERE name=?').get(name);
      if (path === '/api/register') {
        const salt = randomBytes(16).toString('hex');
        const hash = (await derive(password,salt,64)).toString('hex');
        const id = randomUUID();
        if (!db.prepare('INSERT OR IGNORE INTO users VALUES(?,?,?,?)').run(id,name,salt,hash).changes) fail(409,'用户名已被使用');
        record = { id,name };
      } else {
        const hash = await derive(password,record?.salt || 'wordlog-empty-account',64);
        if (!record || !timingSafeEqual(hash,Buffer.from(record.hash,'hex'))) fail(401,'用户名或密码有误');
      }
      const secret = randomBytes(32).toString('hex');
      db.prepare('DELETE FROM sessions WHERE expires<=?').run(now);
      db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(digest(secret),record.id,now+2592000000);
      res.setHeader('Set-Cookie','wl_session='+secret+'; HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000'+secure);
      return json(200,{user:{id:record.id,name:record.name}});
    }
    if (path === '/api/sync') {
      if (!user || user.id !== data.owner) fail(401,'请重新登录以同步记录');
      if (!Array.isArray(data.events) || data.events.length>500 || !data.events.every(validEvent)) fail(400,'记录格式有误');
      db.exec('BEGIN');
      try {
        for (const event of data.events) save.run(user.id,event.id,JSON.stringify(event));
        db.exec('COMMIT');
      } catch (error) { db.exec('ROLLBACK'); throw error; }
      return json(200,{events:all.all(user.id).map(row=>JSON.parse(row.data))});
    }
    fail(404,'接口不存在');
  } catch (error) { if (!res.headersSent) json(error.status || 500,{error:error.status ? error.message : '服务暂时无法处理请求'}); else res.end(); }
});
const port = Number(process.env.PORT || 4815);
const host = process.env.HOST || '0.0.0.0';
server.listen(port,host,()=>{
  const boundPort=server.address().port;
  console.log('Wordlog: http://'+(host==='0.0.0.0'?'127.0.0.1':host)+':'+boundPort);
  if(host==='0.0.0.0')for(const net of Object.values(networkInterfaces()).flat()){
    if(net.family==='IPv4' && /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(net.address))console.log('Wi-Fi: http://'+net.address+':'+boundPort);
  }
});
