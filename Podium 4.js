var D=RAW;
Object.keys(D).forEach(function(c){D[c]=D[c].map(function(s){var a=s.split("~"),n=a[1].split("|");return{e:a[0],n:n[0],al:n}})});
var PT=[100,70,45,25,10],T=30,H=44,$=function(i){return document.getElementById(i)};
var S={r:0,score:0,used:[],cur:null,t:0,iv:null,unl:false,picks:[]};
function pts(d){return PT[Math.min(d,4)]}
function N(s){return s.toLowerCase().replace(/[’']/g,"").replace(/[^a-z0-9]+/g,"")}
function lev(a,b){var m=[],i,j;for(i=0;i<=a.length;i++)m[i]=[i];for(j=0;j<=b.length;j++)m[0][j]=j;
for(i=1;i<=a.length;i++)for(j=1;j<=b.length;j++)m[i][j]=Math.min(m[i-1][j]+1,m[i][j-1]+1,m[i-1][j-1]+(a[i-1]==b[j-1]?0:1));return m[a.length][b.length]}
function find(list,q){var n=N(q),best=-1,bd=9;if(!n)return -1;
list.forEach(function(it,ix){it.al.forEach(function(al){var a=N(al),d=lev(a,n),tol=a.length>8?2:a.length>4?1:0;if(d<=tol&&d<bd){bd=d;best=ix}})});return best}
function show(id){["home","game","end"].forEach(function(x){$(x).hidden=x!=id})}
function today(){return new Date().toLocaleDateString("en-CA")}
var MODES={classic:{e:"🎯",n:"Spotlight",t:30,max:3,d:"30s · pick from 10 · 6 rounds"},blitz:{e:"⚡",n:"Blitz",t:12,max:1,d:"12s · one tap locks it · double points"},expert:{e:"🧠",n:"Expert",t:30,max:3,d:"Only the hardest categories"}};
var HARD=["Tallest mountains","Largest moons","Longest rivers","Elements in Earth’s crust","Most spoken languages","Poker hands (best first)","Biggest US states by area","Largest lakes","Largest islands"];
var BADGES={bull:"🎯 Bullseye",fire:"🔥 On Fire",gold:"🏆 Gold Run",brain:"🧠 Big Brain",speed:"⚡ Speed Demon",perf:"🌟 Perfect Game"};
var MU={classic:340,blitz:340,expert:220},SDV={classic:150,blitz:170,expert:140};
function ST(){try{return JSON.parse(localStorage.getItem("ts_stats"))||{xp:0,streak:0,last:"",b:[]}}catch(e){return{xp:0,streak:0,last:"",b:[]}}}
function SV(o){try{localStorage.setItem("ts_stats",JSON.stringify(o))}catch(e){}}
function lvl(x){return 1+Math.floor(x/600)}
function yest(){return new Date(Date.now()-864e5).toLocaleDateString("en-CA")}
var AC;function snd(f,d,t){if(S.mute)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();var o=AC.createOscillator(),g=AC.createGain();o.type=t||"sine";o.frequency.value=f;g.gain.setValueAtTime(.15,AC.currentTime);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+d);o.connect(g);g.connect(AC.destination);o.start();o.stop(AC.currentTime+d)}catch(e){}}
function vib(p){try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}}
function award(d){var base=d<0?0:pts(d);
if(base>=70){S.combo++;S.best=Math.max(S.best,S.combo)}else S.combo=0;
var cm=Math.min(2,1+.25*Math.max(0,S.combo-1)),mult=cm*(S.mode=="blitz"?2:1)*(S.hint?.75:1);
S.hist.push(d<0?"⬛":d==0?"🟩":d==1?"🟨":d<=3?"🟧":"🟥");if(d==0)S.exact++;
return{p:Math.round(base*mult),note:(S.combo>=2?"<br>🔥 Combo ×"+cm:"")+(S.mode=="blitz"?"<br>⚡ Blitz ×2":"")+(S.hint?"<br>🔦 Hint −25%":"")}}
function qid(c,r){return c+"|"+r}
function seen(){try{return JSON.parse(localStorage.getItem("ts_seen"))||[]}catch(e){return[]}}
function markSeen(id){try{var a=seen();if(a.indexOf(id)<0){a.push(id);localStorage.setItem("ts_seen",JSON.stringify(a))}}catch(e){}}
function pool(){var sn=seen(),o=[];Object.keys(D).forEach(function(c){for(var r=1;r<=10;r++)if(sn.indexOf(qid(c,r))<0)o.push({cat:c,rank:r})});return o}
function pick6(){var o=pool(),cs={};o.forEach(function(x){cs[x.cat]=1});
if(Object.keys(cs).length<6){try{localStorage.setItem("ts_seen","[]")}catch(e){}o=pool()}
o.sort(function(){return Math.random()-.5});var q=[],u={};o.forEach(function(x){if(q.length<6&&!u[x.cat]){u[x.cat]=1;q.push(x)}});return q}
function intro(title,sub,cb){
var o=document.createElement("div");o.id="intro";
o.innerHTML="<div class='cur l'></div><div class='cur r'></div><div class='beam'></div><div class='ttl'>"+title+"<small>"+sub+"</small></div><div class='cnt' id='cnt'></div>";
document.body.appendChild(o);var done=false,ts=[];
function fin(){if(done)return;done=true;ts.forEach(clearTimeout);o.classList.add("open");snd(659,.2,"square");setTimeout(cb,150);setTimeout(function(){o.remove()},1100)}
snd(120,.6,"sawtooth");
[[3,1800],[2,2200],[1,2600]].forEach(function(x){ts.push(setTimeout(function(){var c=$("cnt");c.textContent=x[0];c.className="cnt";void c.offsetWidth;c.className="cnt pop";snd(440+(3-x[0])*110,.12,"square");vib(20)},x[1]))});
ts.push(setTimeout(fin,3000));o.onclick=fin}
function home(){show("home");var t=today(),st=ST(),live=(st.last==t||st.last==yest())?st.streak:0;
$("stats").innerHTML="🔥 "+live+"-day streak · ⭐ Lv "+lvl(st.xp)+" · 🏅 "+st.b.length+"/6 <span id='mute'>"+(S.mute?"🔇":"🔊")+"</span>";
var played=false,best="";try{played=localStorage.getItem("ts_day")==t;best=localStorage.getItem("ts_best_"+t)||""}catch(e){}
var lock=played&&!S.unl,n=pool().length;$("play").innerHTML="";$("locked").hidden=true;
function mk(h,sub,cls,fn){var b=document.createElement("button");b.className="mode"+(cls?" "+cls:"");b.innerHTML=h+"<small>"+sub+"</small>";b.onclick=fn;$("play").appendChild(b)}
mk("☀️ Daily Spotlight",lock?"Played today · best "+(best||"–"):"Your free game today · 6 rounds · "+n+" questions you haven’t seen",lock?"done":"hot",function(){
if(!lock){intro("☀️<br>DAILY<br>SPOTLIGHT","6 rounds · closest pick wins",function(){start("daily")});return}
var nw=new Date(),nx=new Date(nw.getFullYear(),nw.getMonth(),nw.getDate()+1);
$("lt").textContent="You’ve played today 🎉";$("lsub").textContent="Best today: "+(best||"–")+" · New Daily Spotlight in "+Math.ceil((nx-nw)/36e5)+"h";$("locked").hidden=false});
mk("♾️ Unlimited · $5",S.unl?"Preview on · tap to play":"Play as many games as you want, every day","",function(){
if(S.unl){intro("♾️<br>UNLIMITED","Fresh questions every game",function(){start("unl")});return}
$("lt").textContent="Unlimited play ♾️";$("lsub").textContent="Unlimited games every day, all fresh questions. Never a repeat.";$("locked").hidden=false})}
function start(m){S.kind=m;S.mode="classic";S.max=1;S.r=0;S.score=0;S.used=[];S.combo=0;S.best=0;S.exact=0;S.hist=[];S.pw={h:1,p:1};S.qs=pick6();
if(m=="daily")try{localStorage.setItem("ts_day",today())}catch(e){}
var st=ST(),t=today();if(st.last!=t){st.streak=(st.last==yest()?st.streak:0)+1;st.last=t;SV(st)}
snd(440,.1);show("game");round()}
function round(){
S.r++;S.sel=-1;S.cur=S.qs[S.r-1];var c=S.cur.cat;markSeen(qid(c,S.cur.rank));
var list=D[c],ord=list.map(function(_,i){return i}).sort(function(){return Math.random()-.5});
$("rd").textContent="Round "+S.r+"/6";$("sc").textContent=S.score+" pts";$("num").textContent="#"+S.cur.rank;$("cat").textContent=c;
$("ask").hidden=false;$("res").hidden=true;$("next").hidden=true;$("sub").disabled=true;$("sub").hidden=S.mode=="blitz";
$("msg").textContent=S.mode=="blitz"?"Tap fast. Your first tap locks it!":"Tap who you think holds #"+S.cur.rank+", then lock it in.";
$("hint").disabled=!S.pw.h;$("plus").disabled=!S.pw.p;
$("opts").innerHTML=ord.map(function(i){return "<button class='opt' data-i='"+i+"'>"+list[i].e+" "+list[i].n+"</button>"}).join("");
S.T=MODES[S.mode].t;S.t=S.T;S.hint=false;tick();clearInterval(S.iv);
S.iv=setInterval(function(){S.t-=.1;tick();if(S.t<=0){clearInterval(S.iv);S.sel>=0?reveal():(award(-1),drop(0,"⏰ Time’s up!",0))}},100)}
function tick(){var t=Math.max(0,S.t);$("tm").textContent="⏱ "+Math.ceil(t)+"s";$("bar").firstChild.style.width=Math.min(100,t/S.T*100)+"%";$("bar").className="bar"+(t<6?" low":"")}
function reveal(){
clearInterval(S.iv);var list=D[S.cur.cat],goal=S.cur.rank,i=S.sel,d=Math.abs(i+1-goal),a=award(d);
drop(a.p,"You picked <b>"+list[i].e+" "+list[i].n+"</b>. It sits at <b>#"+(i+1)+"</b>. "+(d?d+(d==1?" spot":" spots")+" off.":"Dead on!")+a.note,i+1)}
function drop(p,msg,rank){
S.score+=p;var list=D[S.cur.cat],goal=S.cur.rank;
$("sc").textContent=S.score+" pts";$("ask").hidden=true;$("res").hidden=false;$("out").innerHTML="";$("next").hidden=true;
var rows="";for(var i=0;i<10;i++)rows+="<div class='row'><b>"+(["🥇","🥈","🥉"][i]||"#"+(i+1))+"</b><span class='nm'>"+list[i].e+" "+list[i].n+"</span><span class='p'>+"+pts(Math.abs(i+1-goal))+"</span></div>";
var sc=$("scale");sc.className="scale dark";
sc.innerHTML="<div class='spot' id='spot'></div>"+rows+(rank?"<div class='puck' id='puck'>"+list[rank-1].e+" "+list[rank-1].n+"</div>":"");
var R=sc.querySelectorAll(".row"),spot=$("spot"),SH=96;
function aim(r,keep){snd(260+r*45,.08,"triangle");spot.style.top=((r-1)*H+H/2-SH/2)+"px";R.forEach(function(x,i){if(i+1==r)x.classList.add("lit");else if(!keep)x.classList.remove("lit")})}
function lights(){sc.classList.remove("dark");sc.classList.add("done");R[goal-1].classList.add("tgt");
$("out").innerHTML=msg+(rank==goal?"":"<br>The real #"+goal+": <b>"+list[goal-1].e+" "+list[goal-1].n+"</b>")+"<div class='pts'>+"+p+"</div>";
$("next").hidden=false;$("next").textContent=S.r>=6?"See my ranking":"Next round"}
function landed(){if(rank==goal){[523,659,784,1047].forEach(function(f,i){setTimeout(function(){snd(f,.25,"square")},i*110)});vib([60,40,120])}else if(rank){snd(180,.3,"sawtooth");vib(30)}
if(rank){$("puck").style.top=((rank-1)*H)+"px";$("puck").classList.add("landed")}
if(rank==goal){sc.classList.add("win");confetti();setTimeout(lights,2400)}
else setTimeout(function(){R[goal-1].classList.add("tgt");aim(goal,true);setTimeout(lights,1600)},rank?1000:0)}
var seq=[1],a=5,k=0,n=0;
if(rank)for(;a>=1;a--,k++)seq.push(Math.max(1,Math.min(10,rank+(k%2?-a:a))));
seq.push(rank||goal);aim(1);
(function step(){if(n>=seq.length){setTimeout(landed,300);return}aim(seq[n]);n++;setTimeout(step,n<2?900:520)})()}
function confetti(){
var c=document.createElement("canvas");c.style.cssText="position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:50";
c.width=innerWidth;c.height=innerHeight;document.body.appendChild(c);var x=c.getContext("2d"),cols=["#ffc928","#2f5bff","#12b76a","#ff4fa3","#ff7a1a"],ps=[];
for(var i=0;i<160;i++)ps.push({x:c.width/2,y:c.height*.45,vx:(Math.random()-.5)*16,vy:-Math.random()*16-4,s:5+Math.random()*7,r:Math.random()*6,vr:(Math.random()-.5)*.4,c:cols[i%5]});
var f=0;(function loop(){x.clearRect(0,0,c.width,c.height);ps.forEach(function(q){q.vy+=.35;q.x+=q.vx;q.y+=q.vy;q.vx*=.99;q.r+=q.vr;x.save();x.translate(q.x,q.y);x.rotate(q.r);x.fillStyle=q.c;x.fillRect(-q.s/2,-q.s/3,q.s,q.s*.6);x.restore()});
if(++f<160)requestAnimationFrame(loop);else c.remove()})()}
function cdf(z){var x=Math.abs(z)/Math.SQRT2,t=1/(1+.3275911*x),y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x);return z<0?(1-y)/2:(1+y)/2}
async function globalTop(score,mode){var pct=null,est=true;
try{if(window.claude&&claude.use){var db=await Promise.race([claude.use("db"),new Promise(function(r){setTimeout(function(){r(null)},5000)})]);
if(db){await db.doc("scores/"+Date.now()+Math.random().toString(36).slice(2,8)).set({s:score,m:mode});
var snap=await db.collection("scores").get(),arr=snap.docs.map(function(x){return x.data()}).filter(function(x){return x.m==mode}).map(function(x){return x.s});
if(arr.length>=10){pct=100*arr.filter(function(x){return x<score}).length/arr.length;est=false}}}}catch(e){}
if(pct===null)pct=100*cdf((score-MU[mode])/SDV[mode]);return{top:Math.max(1,Math.round(100-pct)),est:est}}
function end(){show("end");var sc=S.score;$("fin").textContent=sc;
$("title").textContent=sc>=500?"Gold Medalist 🥇":sc>=380?"Silver Medalist 🥈":sc>=250?"Bronze Medalist 🥉":sc>=120?"Warming Up 👟":"Rookie 🐣";
try{var k="ts_best_"+today();if(sc>(+localStorage.getItem(k)||0))localStorage.setItem(k,sc)}catch(e){}
var e=[];if(S.exact)e.push("bull");if(S.best>=4)e.push("fire");if(sc>=500)e.push("gold");if(S.mode=="expert"&&sc>=300)e.push("brain");if(S.mode=="blitz"&&sc>=400)e.push("speed");if(S.exact>=6)e.push("perf");
var st=ST(),neu=e.filter(function(x){return st.b.indexOf(x)<0}),old=st.xp;st.b=st.b.concat(neu);st.xp+=sc;SV(st);
$("badges").innerHTML=e.map(function(x){return "<span class='chip'>"+BADGES[x]+(neu.indexOf(x)>-1?" ✨NEW":"")+"</span>"}).join("");
var up=lvl(st.xp)>lvl(old);$("xpline").textContent="+"+sc+" XP · Level "+lvl(st.xp)+(up?" · LEVEL UP! 🎉":"");if(up){confetti();snd(784,.3,"square")}
$("sharebox").textContent="";$("glob").textContent="Checking the global board…";
globalTop(sc,S.mode).then(function(g){$("glob").innerHTML="🌍 You’re in the <b>top "+g.top+"%</b> of "+MODES[S.mode].n+" players"+(g.est?"<div class='muted' style='font-size:12px'>Estimated until more players join</div>":"")})}
$("share").onclick=function(){var t="Daily Spotlight "+MODES[S.mode].e+" "+S.score+" pts\n"+S.hist.join("")+"\nCan you beat me?";try{t+=" "+location.href}catch(e){}
try{if(navigator.share){navigator.share({text:t}).catch(function(){});return}navigator.clipboard.writeText(t).then(function(){$("sharebox").textContent="Copied! Paste it anywhere.\n"+t},function(){$("sharebox").textContent=t})}catch(e){$("sharebox").textContent=t}};
$("hint").onclick=function(){if(!S.pw.h)return;S.pw.h=0;S.hint=true;$("hint").disabled=true;var g=S.cur.rank-1;
var far=D[S.cur.cat].map(function(_,i){return i}).filter(function(i){return i!=g}).sort(function(x,y){return Math.abs(y-g)-Math.abs(x-g)}).slice(0,4);
[].forEach.call($("opts").children,function(x){if(far.indexOf(+x.dataset.i)>-1){x.classList.add("out");x.classList.remove("sel")}});
if(far.indexOf(S.sel)>-1){S.sel=-1;$("sub").disabled=true}
$("msg").textContent="🔦 Four far-off options removed."};
$("plus").onclick=function(){if(!S.pw.p)return;S.pw.p=0;S.t+=10;$("plus").disabled=true};
$("stats").onclick=function(e){if(e.target.id=="mute"){S.mute=!S.mute;home()}};
$("again").onclick=home;$("sub").onclick=function(){if(S.sel>=0)reveal()};
$("opts").onclick=function(e){var b=e.target.closest(".opt");if(!b||b.classList.contains("out"))return;S.sel=+b.dataset.i;[].forEach.call($("opts").children,function(x){x.classList.toggle("sel",x===b)});$("sub").disabled=false;snd(500,.05);if(S.mode=="blitz")reveal()};
$("next").onclick=function(){S.r>=6?end():round()};
$("buy").onclick=function(){$("note").textContent="Checkout isn’t connected yet. This button is where the $5 payment would go."};
$("demo").onclick=function(){S.unl=true;intro("♾️<br>UNLIMITED","Fresh questions every game",function(){start("unl")})};
home();
if("serviceWorker" in navigator&&location.protocol.indexOf("http")==0)window.addEventListener("load",function(){navigator.serviceWorker.register("sw.js").catch(function(){})});
