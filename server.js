const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const mysql = require('mysql2/promise');

const root = __dirname;
const PORT = Number(process.env.PORT || 3000);
const pool = mysql.createPool({
  uri: process.env.DATABASE_URL,
  waitForConnections: true,
  connectionLimit: 8,
  maxIdle: 4,
  idleTimeout: 240000,
  enableKeepAlive: true,
  ssl: process.env.DATABASE_URL && /ssl|tls/i.test(process.env.DATABASE_URL) ? { rejectUnauthorized: false } : undefined
});
let dbReady;
const mime = {'.html':'text/html; charset=utf-8','.txt':'text/plain; charset=utf-8','.md':'text/markdown; charset=utf-8','.json':'application/json; charset=utf-8','.js':'text/javascript; charset=utf-8'};
const DEFAULT_SALT = 'rds-garam-awal-2026';
const DEFAULT_HASH = 'h1$5070e0452246b225';
function json(res, code, value, headers={}) { res.writeHead(code, {'Content-Type':'application/json; charset=utf-8', ...headers}); res.end(JSON.stringify(value)); }
function text(res, code, value, headers={}) { res.writeHead(code, {'Content-Type':'text/plain; charset=utf-8', ...headers}); res.end(value); }
function cookies(req) { return Object.fromEntries(String(req.headers.cookie||'').split(';').filter(Boolean).map(x=>{const i=x.indexOf('=');return [x.slice(0,i).trim(),decodeURIComponent(x.slice(i+1))];})); }
function secureCookie(req) { return req.headers['x-forwarded-proto']==='https' || String(req.headers.host||'').includes('.manus.space'); }
function setCookie(res,name,value,maxAge,req) { const a=[`${name}=${encodeURIComponent(value)}`,'Path=/','HttpOnly',`Max-Age=${maxAge}`,secureCookie(req)?'SameSite=None':'SameSite=Lax']; if(secureCookie(req)) a.push('Secure'); res.setHeader('Set-Cookie',a.join('; ')); }
function clearCookie(res,name,req) { setCookie(res,name,'',0,req); }
function uid(prefix='id') { return prefix+crypto.randomBytes(12).toString('hex'); }
function clone(x) { return JSON.parse(JSON.stringify(x)); }
function readBody(req) { return new Promise((resolve,reject)=>{let raw='';req.on('data',c=>{raw+=c;if(raw.length>60*1024*1024) req.destroy();});req.on('end',()=>{try{resolve(raw?JSON.parse(raw):{});}catch(e){reject(new Error('JSON tidak valid.'));}});req.on('error',reject);}); }
function h1Hash(pw,salt) { let s=String(salt||'')+'|'+String(pw||''),h1=(0xdeadbeef^s.length)|0,h2=(0x41c6ce57^s.length)|0;for(let r=0;r<200;r++){for(let i=0;i<s.length;i++){const ch=s.charCodeAt(i);h1=Math.imul(h1^ch,2654435761);h2=Math.imul(h2^ch,1597334677);h1=Math.imul(h1^(h1>>>16),2246822507);h2=Math.imul(h2^(h2>>>16),2246822507);}h1^=h2;h2^=h1;}return 'h1$'+('0000000'+(h2>>>0).toString(16)).slice(-8)+('0000000'+(h1>>>0).toString(16)).slice(-8); }
async function verifyPassword(pw,salt,stored) { stored=String(stored||'');if(stored.startsWith('k2$')){const got=await new Promise((resolve,reject)=>crypto.pbkdf2(String(pw||''),String(salt||''),210000,32,'sha256',(e,b)=>e?reject(e):resolve(b.toString('base64url'))));return 'k2$'+got===stored;}if(stored.startsWith('legacy$'))return 'legacy$'+h1Hash(pw,salt)===stored;return h1Hash(pw,salt)===stored; }
async function k2Hash(pw,salt){return new Promise((resolve,reject)=>crypto.pbkdf2(String(pw||''),String(salt||''),210000,32,'sha256',(e,b)=>e?reject(e):resolve(b.toString('base64url'))));}
function roleOf(g) { return g?(g.peran||(g.jenisPtk==='Kepala Sekolah'?'kepsek':(g.waliRombel?'wali':'guru'))):'pending'; }
function userName(g) { return String((g&&g.username)||((g&&g.nip)||((g&&g.nama)||''))).trim(); }
async function initDb() { if(dbReady)return dbReady;dbReady=(async()=>{const c=await pool.getConnection();try{await c.query(`CREATE TABLE IF NOT EXISTS app_users (id VARCHAR(64) PRIMARY KEY,username VARCHAR(190) NULL UNIQUE,display_name VARCHAR(255) NOT NULL,email VARCHAR(255) NULL,open_id VARCHAR(255) NULL UNIQUE,guru_id VARCHAR(128) NULL,role VARCHAR(32) NOT NULL DEFAULT 'pending',auth_type VARCHAR(32) NOT NULL DEFAULT 'password',password_salt VARCHAR(255) NULL,password_hash VARCHAR(255) NULL,active TINYINT NOT NULL DEFAULT 1,created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,INDEX idx_guru_id(guru_id),INDEX idx_email(email)) ENGINE=InnoDB`);await c.query(`CREATE TABLE IF NOT EXISTS app_sessions (id VARCHAR(128) PRIMARY KEY,user_id VARCHAR(64) NOT NULL,expires_at DATETIME NOT NULL,created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,INDEX idx_session_exp(expires_at)) ENGINE=InnoDB`);await c.query(`CREATE TABLE IF NOT EXISTS app_state (id TINYINT PRIMARY KEY,version INT NOT NULL DEFAULT 1,state_json LONGTEXT NOT NULL,updated_by VARCHAR(64) NULL,updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP) ENGINE=InnoDB`);await c.query(`CREATE TABLE IF NOT EXISTS app_audit (id BIGINT AUTO_INCREMENT PRIMARY KEY,user_id VARCHAR(64) NULL,action VARCHAR(80) NOT NULL,version INT NULL,detail_json TEXT NULL,created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,INDEX idx_audit_created(created_at)) ENGINE=InnoDB`);await c.query(`CREATE TABLE IF NOT EXISTS app_presence (user_id VARCHAR(64) PRIMARY KEY, display_name VARCHAR(255) NOT NULL, role VARCHAR(32) NOT NULL, ip VARCHAR(64) NULL, last_seen DATETIME NOT NULL, INDEX idx_presence_seen(last_seen)) ENGINE=InnoDB`);}finally{c.release();}})().catch(e=>{dbReady=null;throw e;});return dbReady; }
async function stateRow() { const [r]=await pool.query('SELECT version,state_json FROM app_state WHERE id=1');return r.length?{version:Number(r[0].version),state:JSON.parse(r[0].state_json)}:null; }
async function currentUser(req) { const sid=cookies(req).rapor_session;if(!sid)return null;const [r]=await pool.query('SELECT u.* FROM app_sessions s JOIN app_users u ON u.id=s.user_id WHERE s.id=? AND s.expires_at>UTC_TIMESTAMP() AND u.active=1',[sid]);return r[0]||null; }
async function createSession(res,req,u) { const sid=crypto.randomBytes(32).toString('hex');await pool.query('INSERT INTO app_sessions(id,user_id,expires_at) VALUES(?,?,DATE_ADD(UTC_TIMESTAMP(),INTERVAL 12 HOUR))',[sid,u.id]);setCookie(res,'rapor_session',sid,43200,req); }
async function logout(req,res) { const sid=cookies(req).rapor_session;if(sid)await pool.query('DELETE FROM app_sessions WHERE id=?',[sid]);clearCookie(res,'rapor_session',req); }
function jwtPayload(token) { try{const p=token.split('.');if(p.length!==3||!process.env.MANUS_JWT_SECRET)return null;const input=p[0]+'.'+p[1],sig=Buffer.from(p[2].replace(/-/g,'+').replace(/_/g,'/'),'base64'),exp=crypto.createHmac('sha256',process.env.MANUS_JWT_SECRET).update(input).digest();if(sig.length!==exp.length||!crypto.timingSafeEqual(sig,exp))return null;const v=JSON.parse(Buffer.from(p[1].replace(/-/g,'+').replace(/_/g,'/'),'base64').toString());if(v.exp&&Number(v.exp)<Date.now()/1000)return null;if(process.env.MANUS_PROJECT_ID&&v.appId&&String(v.appId)!==String(process.env.MANUS_PROJECT_ID))return null;return v;}catch(e){return null;} }
function gatewayUser(req) { const c=cookies(req),t=c.webdev_app_session||c.app_session_id;if(!t)return null;const p=jwtPayload(t);if(!p)return null;return {openId:String(p.openId||p.sub||p.userId||p.uid||''),name:String(p.name||p.userName||p.displayName||'Pengguna Manus'),email:String(p.email||'')}; }
async function ensurePlatformUser(req,res) { const i=gatewayUser(req);if(!i||!i.openId)return null;let [r]=await pool.query('SELECT * FROM app_users WHERE open_id=?',[i.openId]);const allow=(process.env.MANUS_ADMIN_OPENIDS||'').split(',').map(x=>x.trim()).filter(Boolean);const platRole=(!allow.length||allow.includes(i.openId))?'admin':'pending';if(!r.length){await pool.query('INSERT INTO app_users(id,username,display_name,email,open_id,role,auth_type) VALUES(?,?,?,?,?,?,?)',[uid('usr_'),'manus:'+i.openId.slice(0,120),i.name,i.email||null,i.openId,platRole,'manus']);[r]=await pool.query('SELECT * FROM app_users WHERE open_id=?',[i.openId]);}await createSession(res,req,r[0]);return r[0]; }
function allowedIds(state,u) { const g=(state.guru||[]).find(x=>x.id===u.guru_id),students=(state.siswa||[]).filter(s=>s.tahun===state.settings?.tahun);if(u.role==='wali')return{guru:g,students:students.filter(s=>g&&s.rombelId===g.waliRombel),mapels:state.mapel||[],rombel:(state.rombel||[]).filter(r=>g&&r.id===g.waliRombel)};if(u.role==='guru'){const rawM=String(g&&g.mapel||'').trim(),exactM=(state.mapel||[]).some(m=>String(m.nama||'').trim().toLowerCase()===rawM.toLowerCase()),names=new Set(exactM?[rawM.toLowerCase()]:rawM.split(/[,;]/).map(x=>x.trim().toLowerCase()).filter(Boolean)),mapels=(state.mapel||[]).filter(m=>names.has(String(m.nama||'').trim().toLowerCase())),ids=new Set(Array.isArray(g&&g.ampuRombel)?g.ampuRombel:[]);return{guru:g,students:students.filter(s=>ids.has(s.rombelId)),mapels,rombel:(state.rombel||[]).filter(r=>ids.has(r.id))};}return{guru:g,students,mapels:state.mapel||[],rombel:state.rombel||[]}; }
function filteredState(full,u) { const s=clone(full);s.session=null;s.role=u.role;(s.guru||[]).forEach(function(g){if(!u.guru_id||g.id!==u.guru_id){delete g.pwHash;delete g.salt;}});const a=allowedIds(s,u);if(u.role==='admin'||u.role==='kepsek')return s;const sid=new Set(a.students.map(x=>x.id)),mid=new Set(a.mapels.map(x=>x.id)),kls=new Set((a.rombel||[]).map(r=>parseInt(r.kelas,10)));s.guru=a.guru?[a.guru]:[];s.rombel=a.rombel;s.siswa=(s.siswa||[]).filter(x=>sid.has(x.id));s.mapel=a.mapels;s.nilai=(s.nilai||[]).filter(x=>sid.has(x.siswaId)&&mid.has(x.mapelId));s.tp=(s.tp||[]).filter(x=>mid.has(x.mapelId)&&kls.has(parseInt(x.kelas,10)));s.kehadiran=(s.kehadiran||[]).filter(x=>sid.has(x.siswaId));s.ekskul=(s.ekskul||[]).filter(x=>sid.has(x.siswaId));s.arsip=(s.arsip||[]).filter(x=>sid.has(x.siswaId));const cat={};sid.forEach(id=>{if(s.catatan&&s.catatan[id])cat[id]=s.catatan[id];});s.catatan=cat;const p5={};Object.keys(s.p5||{}).forEach(k=>{if(sid.has(String(k).split('|')[0]))p5[k]=s.p5[k];});s.p5=p5;const ket={};Object.keys(s.ketercapaian||{}).forEach(k=>{const p=String(k).split('|');if(sid.has(p[0])&&(u.role==='wali'||mid.has(p[1])))ket[k]=s.ketercapaian[k];});s.ketercapaian=ket;return s; }
function periodKey(s){return String(s.settings?.tahun||'')+'|'+String(s.settings?.semester||'');}
function isFinalized(s){return !!(s.finalisasi&&s.finalisasi[periodKey(s)]&&s.finalisasi[periodKey(s)].locked);}
function keyOf(x){return x.key||[x.siswaId,x.mapelId,x.tahun,x.semester].join('|');}
function mergeByKey(base,incoming,keyFn,allow){const out=clone(base||[]),idx=new Map(out.map((x,i)=>[keyFn(x),i]));for(const item of(incoming||[])){if(!allow(item))continue;const k=keyFn(item);if(idx.has(k))out[idx.get(k)]=item;else{idx.set(k,out.length);out.push(item);}}return out;}
function mergeScoped(cur,next,u){
  const out=clone(cur),a=allowedIds(cur,u),sid=new Set(a.students.map(x=>x.id)),mid=new Set(a.mapels.map(x=>x.id)),
    studentOk=x=>sid.has(x.siswaId),valueOk=x=>studentOk(x)&&mid.has(x.mapelId),
    kls=new Set((a.rombel||[]).map(r=>parseInt(r.kelas,10))),tpOk=x=>mid.has(x.mapelId)&&kls.has(parseInt(x.kelas,10));
  /* Ketercapaian TP (v2.0.27): dulu tidak digabung untuk guru/wali,
     jadi centang TP mereka hilang setelah masuk kembali. Kunci
     "siswa|mapel|tahun|semester" disaring lingkup pengirim;
     kunci lingkup yang tidak dikirim lagi berarti dihapus. */
  const ketOk=u.role==='wali'
    ? k=>sid.has(String(k).split('|')[0])
    : k=>{const p=String(k).split('|');return sid.has(p[0])&&mid.has(p[1]);};
  function gabungKetercapaian(){
    const ket=clone(out.ketercapaian||{}),masuk=next.ketercapaian||{};
    for(const k of Object.keys(masuk)) if(ketOk(k)) ket[k]=masuk[k];
    for(const k of Object.keys(ket)) if(ketOk(k)&&!(k in masuk)) delete ket[k];
    out.ketercapaian=ket;
  }
  /* Kokurikuler/P5 (v2.0.28): kunci record p5 di klien
     "siswaId|tahun|semester" (getP5), bukan siswaId polos.
     Penggabungan lama mencari p5[siswaId] sehingga nilai
     kokurikuler wali selalu dibuang server walau dijawab 200,
     dan filteredState tidak pernah mengirimnya kembali —
     hilang setelah masuk kembali. Gabung per kunci komposit
     milik siswa dalam lingkup pengirim (wali rombelnya, guru
     ampuannya); record siswa lain tidak disentuh. */
  function gabungP5(){
    const p5=clone(out.p5||{}),masuk=next.p5||{};
    for(const k of Object.keys(masuk)) if(sid.has(String(k).split('|')[0])) p5[k]=masuk[k];
    out.p5=p5;
  }
  if(u.role==='guru'){
    /* Ekstrakurikuler (v2.0.32): halaman ekskul guru mapel hanya
       menampilkan rombel ampuannya, tetapi simpanan ekskulnya dulu
       tidak digabung server sehingga input manual/impor guru hilang
       setelah masuk kembali. Gabung hanya siswa lingkup ampuan,
       sama seperti wali. */
    out.ekskul=mergeByKey(out.ekskul,next.ekskul,x=>x.id||JSON.stringify(x),studentOk);
    out.nilai=mergeByKey(out.nilai,next.nilai,keyOf,valueOk);
    out.tp=mergeByKey(out.tp,next.tp,x=>x.id||JSON.stringify(x),tpOk);
    gabungKetercapaian();
    gabungP5();
  }
  if(u.role==='wali'){
    out.tp=mergeByKey(out.tp,next.tp,x=>x.id||JSON.stringify(x),tpOk);
    out.kehadiran=mergeByKey(out.kehadiran,next.kehadiran,x=>x.id||keyOf(x),studentOk);
    out.ekskul=mergeByKey(out.ekskul,next.ekskul,x=>x.id||JSON.stringify(x),studentOk);
    const cat=clone(out.catatan||{});
    for(const id of sid) if(next.catatan&&next.catatan[id]) cat[id]=next.catatan[id];
    out.catatan=cat;
    gabungP5();
    /* Nilai, arsip, dan data siswa rombel wali (v2.0.27): dulu tidak
       digabung, jadi ubah Agama/ortu/dll, Tambah Siswa, Hapus Siswa,
       dan Input Nilai oleh wali kelas dibuang server walau dijawab
       200 — hilang setelah masuk kembali. */
    out.nilai=mergeByKey(out.nilai,next.nilai,keyOf,valueOk);
    out.arsip=mergeByKey(out.arsip,next.arsip,x=>x.id||JSON.stringify(x),studentOk);
    gabungKetercapaian();
    const rombelOk=new Set((a.rombel||[]).map(r=>r.id));
    const curIds=new Set((cur.siswa||[]).map(x=>x.id));
    const siswaOk=x=>!!x&&rombelOk.has(x.rombelId)&&x.tahun===(cur.settings&&cur.settings.tahun)&&(sid.has(x.id)||!curIds.has(x.id));
    out.siswa=mergeByKey(out.siswa,next.siswa,x=>x.id,siswaOk);
    const masukIds=new Set((next.siswa||[]).map(x=>x.id));
    const dihapus=[...sid].filter(id=>!masukIds.has(id));
    if(dihapus.length){
      const del=new Set(dihapus);
      out.siswa=out.siswa.filter(x=>!del.has(x.id));
      out.nilai=(out.nilai||[]).filter(x=>!del.has(x.siswaId));
      out.kehadiran=(out.kehadiran||[]).filter(x=>!del.has(x.siswaId));
      out.ekskul=(out.ekskul||[]).filter(x=>!del.has(x.siswaId));
      out.arsip=(out.arsip||[]).filter(x=>!del.has(x.siswaId));
      for(const id of del){ if(out.catatan)delete out.catatan[id]; }
      if(out.p5) for(const k of Object.keys(out.p5)) if(del.has(String(k).split('|')[0])) delete out.p5[k];
      if(out.ketercapaian) for(const k of Object.keys(out.ketercapaian)) if(del.has(String(k).split('|')[0])) delete out.ketercapaian[k];
    }
  }
  if((u.role==='guru'||u.role==='wali')&&u.guru_id){
    const ng=(next.guru||[]).find(function(g){return g.id===u.guru_id;}),
          og=(out.guru||[]).find(function(g){return g.id===u.guru_id;});
    if(ng&&og&&typeof ng.fotoProfil==='string') og.fotoProfil=ng.fotoProfil;
  }
  return out;
}
async function audit(u,a,v,d){await pool.query('INSERT INTO app_audit(user_id,action,version,detail_json) VALUES(?,?,?,?)',[u?.id||null,a,v,JSON.stringify(d||{})]);}
async function syncUsers(s){for(const g of(s.guru||[])){const un=userName(g);if(!un)continue;const role=roleOf(g),salt=g.salt||DEFAULT_SALT;const [byId]=await pool.query('SELECT id FROM app_users WHERE guru_id=? LIMIT 1',[g.id]);if(byId.length){const [taken]=await pool.query('SELECT id FROM app_users WHERE username=? AND id<>? LIMIT 1',[un,byId[0].id]);if(taken.length)continue;await pool.query('UPDATE app_users SET username=?,display_name=?,guru_id=?,role=?,password_salt=?,password_hash=? WHERE id=?',[un,g.nama||un,g.id,role,salt,g.pwHash||DEFAULT_HASH,byId[0].id]);continue;}const [byName]=await pool.query('SELECT id FROM app_users WHERE username=? LIMIT 1',[un]);if(byName.length)continue;await pool.query('INSERT INTO app_users(id,username,display_name,guru_id,role,auth_type,password_salt,password_hash) VALUES(?,?,?,?,?,?,?,?)',[uid('usr_'),un,g.nama||un,g.id,role,'password',salt,g.pwHash||DEFAULT_HASH]);}}
const loginAttempts=new Map();
function loginAllowed(ip){const now=Date.now(),a=loginAttempts.get(ip);if(!a||now-a.first>600000){loginAttempts.set(ip,{count:1,first:now});return true;}a.count++;return a.count<=10;}
function loginReset(ip){loginAttempts.delete(ip);}
async function api(req,res,url){await initDb();if(req.method==='GET'&&url==='/api/health')return json(res,200,{ok:true,service:'rapor-digital-sd'});if(req.method==='GET'&&url==='/api/online/status'){const r=await stateRow();return json(res,200,{ok:true,configured:!!r,setup_required:!r});}if(req.method==='POST'&&url==='/api/auth/platform'){const u=await ensurePlatformUser(req,res);if(!u)return json(res,401,{error:'Sesi Manus tidak ditemukan.'});return json(res,200,{user:{id:u.id,name:u.display_name,role:u.role,guruId:u.guru_id}});}if(req.method==='POST'&&url==='/api/auth/password'){const ip=(req.socket&&req.socket.remoteAddress)||'unknown';if(!loginAllowed(ip))return json(res,429,{error:'Terlalu banyak percobaan login. Coba lagi 10 menit lagi.'});const b=await readBody(req),row=await stateRow();if(!row)return json(res,409,{error:'setup_required'});const [r]=await pool.query('SELECT * FROM app_users WHERE LOWER(username)=LOWER(?) AND active=1 LIMIT 1',[String(b.username||'').trim()]),u=r[0];if(!u||!u.password_hash||u.role==='pending'||!(await verifyPassword(String(b.password||''),u.password_salt||DEFAULT_SALT,u.password_hash||DEFAULT_HASH)))return json(res,401,{error:'Username atau password salah.'});loginReset(ip);await createSession(res,req,u);return json(res,200,{user:{id:u.id,name:u.display_name,role:u.role,guruId:u.guru_id}});}if(req.method==='POST'&&url==='/api/auth/logout'){await logout(req,res);return json(res,200,{ok:true});}if(req.method==='GET'&&url==='/api/auth/me'){const u=await currentUser(req);if(!u)return json(res,401,{authenticated:false});return json(res,200,{authenticated:true,user:{id:u.id,name:u.display_name,role:u.role,guruId:u.guru_id}});}if(req.method==='POST'&&url==='/api/auth/password/change'){const u=await currentUser(req);if(!u)return json(res,401,{error:'Login diperlukan.'});const b=await readBody(req),baru=String(b.newPassword||'');if(baru.length<6)return json(res,400,{error:'Password baru minimal 6 karakter.'});if(!(await verifyPassword(String(b.oldPassword||''),u.password_salt||DEFAULT_SALT,u.password_hash||DEFAULT_HASH)))return json(res,401,{error:'Password lama salah.'});const salt=uid('salt_'),hash='k2$'+await k2Hash(baru,salt),r=await stateRow();if(!r)return json(res,404,{error:'setup_required'});const next=clone(r.state),g=(next.guru||[]).find(x=>x.id===u.guru_id);if(g){g.salt=salt;g.pwHash=hash;}const v=r.version+1;const [wr]=await pool.query('UPDATE app_state SET version=?,state_json=?,updated_by=? WHERE id=1 AND version=?',[v,JSON.stringify(next),u.id,r.version]);if(wr.affectedRows!==1)return json(res,409,{error:'conflict',serverVersion:(await stateRow()).version,message:'Data berubah pengguna lain.'});await pool.query('UPDATE app_users SET password_salt=?,password_hash=? WHERE id=?',[salt,hash,u.id]);await audit(u,'change_password',v,{});return json(res,200,{ok:true,version:v,passwordSalt:salt});}if(req.method==='POST'&&url==='/api/bootstrap'){const _tok=process.env.BOOTSTRAP_TOKEN;const _byTok=_tok&&req.headers['x-bootstrap-token']===_tok;if(!gatewayUser(req)&&!_byTok)return json(res,401,{error:'Login Manus diperlukan untuk migrasi pertama.'});if(await stateRow())return json(res,409,{error:'Data online sudah tersedia.'});const b=await readBody(req);if(!b.state||!b.state.settings||!Array.isArray(b.state.guru)||!Array.isArray(b.state.siswa)||!Array.isArray(b.state.rombel))return json(res,400,{error:'State awal tidak valid.'});const s=clone(b.state);s.session=null;s.finalisasi=s.finalisasi||{};await pool.query('INSERT INTO app_state(id,version,state_json) VALUES(1,1,?)',[JSON.stringify(s)]);await syncUsers(s);const u=gatewayUser(req)?await ensurePlatformUser(req,res):null;await audit(u,'bootstrap',1,{source:_byTok?'bootstrap-token':'local-browser'});return json(res,200,{ok:true,version:1});}const u=await currentUser(req);if(!u)return json(res,401,{error:'Login diperlukan.'});if(u.role==='pending')return json(res,403,{error:'Akun belum diaktifkan oleh Admin.'});if(req.method==='POST'&&url==='/api/online/heartbeat'){var _ip=String((req.headers['x-forwarded-for']||'').split(',')[0]||'').trim();if(!_ip)_ip=String((req.socket&&req.socket.remoteAddress)||'').trim();_ip=_ip.slice(0,64)||null;await pool.query('DELETE FROM app_presence WHERE last_seen < DATE_SUB(UTC_TIMESTAMP(), INTERVAL 1 DAY)');await pool.query('INSERT INTO app_presence(user_id,display_name,role,ip,last_seen) VALUES(?,?,?,?,UTC_TIMESTAMP()) ON DUPLICATE KEY UPDATE display_name=VALUES(display_name),role=VALUES(role),ip=VALUES(ip),last_seen=VALUES(last_seen)',[u.id,u.display_name,u.role,_ip]);return json(res,200,{ok:true});}if(req.method==='GET'&&url==='/api/online/users'){if(u.role!=='admin')return json(res,403,{error:'Hanya Admin yang dapat melihat pengguna online.'});const [rows]=await pool.query('SELECT user_id,display_name,role,last_seen FROM app_presence WHERE last_seen >= DATE_SUB(UTC_TIMESTAMP(), INTERVAL 5 MINUTE) ORDER BY display_name');return json(res,200,{ok:true,count:rows.length,users:rows.map(function(r){return {id:r.user_id,name:r.display_name,role:r.role,lastSeen:r.last_seen};})});}if(req.method==='GET'&&url==='/api/admin/users'){if(u.role!=='admin')return json(res,403,{error:'Hanya Admin yang dapat melihat data pengguna.'});const [us]=await pool.query('SELECT id,username,display_name,guru_id,role,active FROM app_users ORDER BY display_name');const [ss]=await pool.query('SELECT user_id, MAX(created_at) AS terakhir FROM app_sessions GROUP BY user_id');const [pr]=await pool.query('SELECT user_id,ip,last_seen FROM app_presence');const _ll={};ss.forEach(function(r){_ll[r.user_id]=r.terakhir;});const _pm={};pr.forEach(function(r){_pm[r.user_id]=r;});const _now=Date.now();return json(res,200,{ok:true,users:us.map(function(x){var p=_pm[x.id];var on=!!(p&&p.last_seen&&(_now-new Date(p.last_seen).getTime()<=5*60*1000));return {id:x.id,username:x.username,name:x.display_name,guruId:x.guru_id||null,role:x.role,active:!!x.active,lastLogin:_ll[x.id]||null,ip:p?p.ip||null:null,online:on};})});}if(req.method==='GET'&&url==='/api/state'){const r=await stateRow();if(!r)return json(res,404,{error:'setup_required'});return json(res,200,{state:filteredState(r.state,u),version:r.version,user:{id:u.id,name:u.display_name,role:u.role,guruId:u.guru_id},finalized:isFinalized(r.state)});}if(req.method==='POST'&&url==='/api/state'){const b=await readBody(req),r=await stateRow();if(!r)return json(res,404,{error:'setup_required'});if(Number(b.version)!==r.version)return json(res,409,{error:'conflict',serverVersion:r.version,message:'Data diubah pengguna lain. Muat ulang sebelum menyimpan lagi.'});if(isFinalized(r.state))return json(res,423,{error:'finalized',message:'Periode ini sudah difinalisasi dan dikunci.'});if(u.role==='kepsek')return json(res,403,{error:'read_only'});let next=clone(b.state||{});next=u.role==='admin'?next:mergeScoped(r.state,next,u);const _cur=new Map((r.state.guru||[]).map(function(g){return [g.id,g];}));(next.guru||[]).forEach(function(g){const c=_cur.get(g.id);if(!c)return;if(g.pwHash===undefined&&g.salt===undefined){if(c.pwHash!==undefined)g.pwHash=c.pwHash;if(c.salt!==undefined)g.salt=c.salt;}else if(g.pwHash===''&&g.salt===''){delete g.pwHash;delete g.salt;}});next.session=null;next.finalisasi=r.state.finalisasi||{};const v=r.version+1;const [wr]=await pool.query('UPDATE app_state SET version=?,state_json=?,updated_by=? WHERE id=1 AND version=?',[v,JSON.stringify(next),u.id,r.version]);if(wr.affectedRows!==1)return json(res,409,{error:'conflict',serverVersion:(await stateRow()).version,message:'Data berubah pengguna lain. Muat ulang sebelum menyimpan lagi.'});await syncUsers(next);await audit(u,'save_state',v,{role:u.role});return json(res,200,{ok:true,version:v});}if(req.method==='POST'&&url==='/api/finalize'){if(u.role!=='admin')return json(res,403,{error:'Hanya Admin yang dapat memfinalisasi nilai.'});const r=await stateRow(),b=await readBody(req);if(Number(b.version)!==r.version)return json(res,409,{error:'conflict',serverVersion:r.version});const s=clone(r.state);s.finalisasi=s.finalisasi||{};const k=String(b.tahun||s.settings.tahun)+'|'+String(b.semester||s.settings.semester);if(s.finalisasi[k]&&s.finalisasi[k].locked)return json(res,409,{error:'already_finalized',message:'Periode ini sudah difinalisasi.'});s.finalisasi[k]={locked:true,lockedAt:new Date().toISOString(),lockedBy:u.display_name};const v=r.version+1;const [wr]=await pool.query('UPDATE app_state SET version=?,state_json=?,updated_by=? WHERE id=1 AND version=?',[v,JSON.stringify(s),u.id,r.version]);if(wr.affectedRows!==1)return json(res,409,{error:'conflict',serverVersion:(await stateRow()).version});await audit(u,'finalize',v,{period:k});return json(res,200,{ok:true,version:v,period:k});}if(req.method==='POST'&&url==='/api/unfinalize'){if(u.role!=='admin')return json(res,403,{error:'Hanya Admin yang dapat membuka kunci periode.'});const r=await stateRow(),b=await readBody(req);if(Number(b.version)!==r.version)return json(res,409,{error:'conflict',serverVersion:r.version});const s=clone(r.state);s.finalisasi=s.finalisasi||{};const k=String(b.tahun||s.settings.tahun)+'|'+String(b.semester||s.settings.semester);if(!s.finalisasi[k]||!s.finalisasi[k].locked)return json(res,409,{error:'not_finalized',message:'Periode ini tidak terkunci.'});delete s.finalisasi[k];const v=r.version+1;const [wr]=await pool.query('UPDATE app_state SET version=?,state_json=?,updated_by=? WHERE id=1 AND version=?',[v,JSON.stringify(s),u.id,r.version]);if(wr.affectedRows!==1)return json(res,409,{error:'conflict',serverVersion:(await stateRow()).version});await audit(u,'unfinalize',v,{period:k});return json(res,200,{ok:true,version:v,period:k});}return json(res,404,{error:'API endpoint tidak ditemukan.'});}
async function handler(req,res){try{const url=(req.url||'/').split('?')[0];if(url.startsWith('/api/'))return await api(req,res,url);if(req.method!=='GET'&&req.method!=='HEAD')return text(res,405,'Method Not Allowed');let u=decodeURIComponent(url);if(u==='/')u='/index.html';const allowed=new Set(['/index.html','/CARA-PAKAI.txt','/PANDUAN-MIGRASI-v1.0-ke-v1.1.md','/manus-routes.json','/PERBAIKAN-v2.0.1.md']);if(!allowed.has(u)&&!u.startsWith('/assets/'))return text(res,404,'Not found');const file=path.join(root,u);if(!file.startsWith(root)||!fs.existsSync(file)||!fs.statSync(file).isFile())return text(res,404,'Not found');res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':path.extname(file)==='.html'?'no-cache':'public, max-age=3600'});fs.createReadStream(file).pipe(res);}catch(e){console.error(e);json(res,500,{error:'Kesalahan server.'});}}
initDb().then(()=>{http.createServer(handler).listen(PORT,'0.0.0.0',()=>console.log(`Rapor Digital online server listening on ${PORT}`));}).catch(e=>{console.error('Database initialization failed',e);process.exit(1);});
