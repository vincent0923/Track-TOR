/* The acceptance before a package goes out: node tools/accept.mjs [--apk <folder outside the repo>]     (docs/runbooks/acceptance.md)
   Runs every gate on what is committed, one after the other (the smoothness one needs the computer to itself), prints the
   sheet for the user, and only when all of them pass leaves .git/accept.json, without which android/app/build.gradle builds no
   release. With --apk it goes on to build the package and checks the package itself: signed with the app's key, a version
   number that installs over the last, and the very files that were accepted inside. Any gate failing: exit code 1, no package. */
import {execFileSync,spawnSync} from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";
const ROOT=path.join(path.dirname(fileURLToPath(import.meta.url)),".."),i=process.argv.indexOf("--apk"),OUT=i>0?path.resolve(process.argv[i+1]||""):"";
if(i>0&&(!process.argv[i+1]||!path.relative(ROOT,OUT).startsWith(".."))){console.log("--apk 后面要给一个仓库外的文件夹");process.exit(1)}
const git=(...a)=>execFileSync("git",a,{cwd:ROOT}).toString().trim(),slip=path.resolve(ROOT,git("rev-parse","--git-path","accept.json")),sheet=[];
const row=(ok,name,what)=>{sheet.push([ok,name,what]);console.log((ok?"✓ ":"✗ ")+name+"："+what)};
const end=()=>{const bad=sheet.filter(r=>!r[0]).length;console.log(bad?"\n没过，不出包。修好以后从头再跑。":"\n全部通过。");process.exit(bad?1:0)};
fs.rmSync(slip,{force:true});
if(git("status","--porcelain")){row(false,"版本","有还没提交的改动，先提交再验收");end()}
const tree=git("rev-parse","HEAD^{tree}");
for(const [name,file] of [["基础关","check.mjs"],["数字关、旧错关、全程关","truth.mjs"],["手感关","touch.mjs"],["流畅关","smooth.mjs"]]){const t0=Date.now(),r=spawnSync(process.execPath,[path.join(ROOT,"tools",file)],{cwd:ROOT,encoding:"utf8",maxBuffer:1<<26}),o=(r.stdout||"")+(r.stderr||"");
  const no=o.split("\n").filter(l=>l&&!l.startsWith("✓")),n=o.split("\n").filter(l=>l.startsWith("✓")).length;
  row(r.status===0,name,(r.status===0?n+" 项全过":"没过")+"（"+Math.round((Date.now()-t0)/1000)+" 秒）");if(r.status!==0)console.log(no.join("\n").slice(0,6000))}
if(sheet.some(r=>!r[0]))end();
if(git("status","--porcelain")||git("rev-parse","HEAD^{tree}")!==tree){row(false,"版本","检查时文件变了（多半是没跑 tools/stamp.py），提交以后再验收");end()}
fs.writeFileSync(slip,JSON.stringify({tree,at:new Date().toISOString()}));
if(OUT){const sh=(c,a,d=ROOT)=>{const r=spawnSync(c,a,{cwd:d,encoding:"utf8",maxBuffer:1<<26});if(r.status!==0){row(false,"出包",(r.stderr||r.stdout||c+" 跑不了").trim().slice(-1200));end()}return r.stdout};
  sh("npm",["run","sync"]);sh(fs.existsSync("/opt/gradle/bin/gradle")?"/opt/gradle/bin/gradle":"gradle",["assembleGcRelease","-q"],path.join(ROOT,"android"));
  const dir=path.join(ROOT,"android/app/build/outputs/apk/gc/release"),apk=path.join(dir,fs.readdirSync(dir).find(f=>f.endsWith(".apk"))),bt=path.join(process.env.ANDROID_HOME||"/opt/android-sdk","build-tools"),T=path.join(bt,fs.readdirSync(bt).sort((a,b)=>a.localeCompare(b,"en",{numeric:true})).pop());
  const info=sh(path.join(T,"aapt"),["dump","badging",apk]),code=+(/versionCode='(\d+)'/.exec(info)||[])[1],name=(/versionName='([^']+)'/.exec(info)||[])[1],want=+git("rev-list","--count","HEAD")+10000;
  row(code===want,"安装包 · 版本号",name+"（"+code+"）"+(code===want?"":"，应该是 "+want));
  const cert=(/SHA-256 digest: (\w+)/.exec(sh(path.join(T,"apksigner"),["verify","--print-certs",apk]))||[])[1]||"";row(/^64e3af8e.*164a$/.test(cert),"安装包 · 签名",/^64e3af8e.*164a$/.test(cert)?"App 自己的钥匙":"不是 App 的钥匙（"+cert.slice(0,8)+"），装不上用户的手机");
  const html=sh("unzip",["-p",apk,"assets/public/index.html"]),st=s=>[...s.matchAll(/(?:src|href)="((?:js|css)\/[^"]+\?v=\w+)"/g)].map(m=>m[1]).join(),same=st(html)===st(fs.readFileSync(path.join(ROOT,"index.html"),"utf8"));row(same&&st(html).length>0,"安装包 · 内容",same?"和验收的是同一份":"里面是旧文件");
  if(sheet.every(r=>r[0])){fs.mkdirSync(OUT,{recursive:true});const f=path.join(OUT,"薄gc-v"+name+"-"+code+".apk");fs.copyFileSync(apk,f);console.log("\n"+f)}}
end();
