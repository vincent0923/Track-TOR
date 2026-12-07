/* The menstrual cycle, for a woman who turns it on (Profile: sex female, then the switch; off by default). Periods
   live in settings.cyc as [first day "YYYY-MM-DD", days] (in the backup with the other settings, never in a shared
   picture). Nothing is said in words: the calendar puts a small mark under period days (a ring on the expected next
   ones), and the week before a period, when water is held, the resting heart rate runs higher and HRV lower, gets a
   faint band on those charts and lighter bricks in the calorie gap. */
(function(){
const DAY=864e5;
const cfg=()=>(typeof state!=="undefined"&&state.settings)||{};
function cycOn(){const s=cfg();return s.sex==="f"&&!!s.cycOn}
function list(){const c=cfg().cyc;return Array.isArray(c)?c.filter(p=>Array.isArray(p)&&typeof p[0]==="string"&&p[1]>0).sort((a,b)=>a[0]<b[0]?-1:1):[]}
const add=(d,n)=>{const t=new Date(d+"T12:00:00");t.setDate(t.getDate()+n);return ymd(t)};
const diff=(a,b)=>Math.round((new Date(b+"T12:00:00")-new Date(a+"T12:00:00"))/DAY);
/* usual period length and cycle length from what's logged (5 and 28 until there's enough) */
function avgLen(){const l=list().slice(-6);return l.length?Math.max(2,Math.min(10,Math.round(l.reduce((s,p)=>s+p[1],0)/l.length))):5}
function avgCycle(){const l=list(),g=[];for(let i=1;i<l.length;i++){const d=diff(l[i-1][0],l[i][0]);if(d>=18&&d<=45)g.push(d)}
  const r=g.slice(-6);return r.length?Math.round(r.reduce((a,b)=>a+b,0)/r.length):28}
function periodOf(d){return list().find(p=>d>=p[0]&&d<add(p[0],p[1]))||null}
/* the next period expected after the last one logged (only while that's still ahead or under way) */
function nextStart(){const l=list();if(!l.length)return null;return add(l[l.length-1][0],avgCycle())}
function predicted(d){if(!cycOn())return false;const n=nextStart();return !!n&&d>=n&&d<add(n,avgLen())&&d>today()}
/* the week before each period (logged ones, and the expected next one) */
function starts(){const s=list().map(p=>p[0]),n=nextStart();if(n)s.push(n);return s}
function premen(d){if(!cycOn())return false;return starts().some(s=>d>=add(s,-7)&&d<s)}
function windows(){return cycOn()?starts().map(s=>[add(s,-7),add(s,-1)]):[]}
/* one key on a day: a plain day starts a period there for the usual length (the day after one ends extends it);
   a period day ends the period before it (on its first day, takes it away) */
function toggle(d){const s=cfg(),l=list(),p=periodOf(d);
  if(p){if(d===p[0])l.splice(l.indexOf(p),1);else p[1]=diff(p[0],d)}
  else{const prev=l.find(q=>add(q[0],q[1])===d);if(prev)prev[1]+=1;else l.push([d,avgLen()])}
  s.cyc=l.sort((a,b)=>a[0]<b[0]?-1:1)}
window.cycOn=cycOn;window.cycPeriod=d=>cycOn()&&!!periodOf(d);window.cycPredicted=predicted;window.cycPremen=premen;
window.cycWindows=windows;window.cycToggle=toggle;
const DROP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c3.5 4.3 6 7.6 6 11a6 6 0 0 1-12 0c0-3.4 2.5-6.7 6-11z"/></svg>';
window.CYC_ICON=DROP;
/* the profile's switch, shown only while the sex picked is female */
window.cycRow=()=>{const s=cfg();return '<div class="setlist" id="cycRow" style="margin-top:12px"'+(s.sex==="f"?'':' hidden')+'><button class="opt" type="button" data-cyc role="switch" aria-checked="'+!!s.cycOn+'">'+DROP+'<span class="sp">'+T("经期","Period")+'</span><span class="sw" aria-hidden="true"></span></button></div>'};
window.cycSave=q=>{const r=q("[data-cyc]"),s=cfg();if(r)s.cycOn=s.sex==="f"&&r.getAttribute("aria-checked")==="true"};
document.addEventListener("change",e=>{if(e.target&&e.target.id==="sx"){const r=document.getElementById("cycRow");if(r)r.hidden=e.target.value!=="f"}});
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-cyc]");if(!b)return;
  b.setAttribute("aria-checked",b.getAttribute("aria-checked")==="true"?"false":"true");if(typeof SFX!=="undefined")SFX.tap()});
})();
