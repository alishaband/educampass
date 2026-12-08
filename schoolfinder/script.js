var S=[
{id:1,n:"Sri Venkateshwar International School",a:"Dwarka",c:"Delhi",t:"Day",b:["CBSE"],f:1.9,r:4.4,cl:"Nursery–12",fc:["Smart classes","Sports ground","Transport"],col:"#4f46e5"},
{id:2,n:"Queen Global International School",a:"Dilshad Garden",c:"Delhi",t:"Day",b:["CBSE"],f:1.4,r:4.1,cl:"Nursery–12",fc:["Labs","Library","Transport"],col:"#0ea5a4"},
{id:3,n:"JAIN International Residential School",a:"Kanakapura",c:"Bangalore",t:"Boarding",b:["CBSE","IB","Cambridge","IGCSE"],f:9.5,r:4.6,cl:"5–12",fc:["Hostel","Pool","Arts studio"],col:"#d9480f"},
{id:4,n:"Welham Boys’ School",a:"Dehradun",c:"Dehradun",t:"Boarding",b:["CBSE"],f:8.2,r:4.7,cl:"3–12",fc:["Hostel","Horse riding","Sports"],col:"#7c3aed"},
{id:5,n:"St. Xavier’s Collegiate School",a:"Park Street",c:"Kolkata",t:"Day",b:["CISCE"],f:1.2,r:4.5,cl:"KG–12",fc:["Heritage campus","Labs","Debate"],col:"#be185d"},
{id:6,n:"BK Birla Centre for Education",a:"Pune",c:"Pune",t:"Day",b:["CBSE"],f:2.6,r:4.3,cl:"Nursery–12",fc:["Girls’ school","Robotics","Sports"],col:"#2563eb"},
{id:7,n:"Mussoorie International School",a:"Mussoorie",c:"Mussoorie",t:"Boarding",b:["CISCE","IB","Cambridge"],f:7.4,r:4.4,cl:"5–12",fc:["Hostel","Trekking","Music"],col:"#15803d"},
{id:8,n:"Delhi Public School",a:"Sector 132",c:"Noida",t:"Day",b:["CBSE"],f:1.7,r:4.2,cl:"Nursery–12",fc:["Smart classes","Pool","Transport"],col:"#b45309"},
{id:9,n:"Woodstock School",a:"Mussoorie",c:"Mussoorie",t:"Boarding",b:["IB"],f:10.8,r:4.8,cl:"6–12",fc:["Hostel","Outdoor ed","Theatre"],col:"#0f766e"},
{id:10,n:"The Class Of One",a:"Online",c:"Online",t:"Online",b:["CBSE","IGCSE","NIOS"],f:0.9,r:4.0,cl:"1–12",fc:["Live classes","Flexible hours","1:1 mentor"],col:"#475569"}];
var $=function(i){return document.getElementById(i)},T="all",cmp=[],sh={};
function opt(el,arr,first){el.innerHTML="<option value=''>"+first+"</option>"+arr.map(function(x){return"<option>"+x+"</option>"}).join("")}
opt($("city"),Array.from(new Set(S.map(function(s){return s.c}))),"All cities");
opt($("board"),Array.from(new Set([].concat.apply([],S.map(function(s){return s.b})))),"All boards");
$("ec").innerHTML="<option value=''>Class</option>"+["Nursery","LKG","UKG"].concat(Array.from({length:12},function(_,i){return"Class "+(i+1)})).map(function(x){return"<option>"+x+"</option>"}).join("");
function ini(n){return n.split(" ").filter(function(w){return/^[A-Z]/.test(w)}).slice(0,2).map(function(w){return w[0]}).join("")}
function list(){var q=$("q").value.toLowerCase(),c=$("city").value,b=$("board").value,f=+$("fee").value,o=$("sort").value;
var r=S.filter(function(s){return(T=="all"||s.t==T)&&(!c||s.c==c)&&(!b||s.b.indexOf(b)>-1)&&s.f<=f&&(s.n+" "+s.a+" "+s.c).toLowerCase().indexOf(q)>-1});
r.sort(function(x,y){return o=="f"?x.f-y.f:o=="n"?x.n.localeCompare(y.n):y.r-x.r});return r}
function render(){var r=list();$("cnt").textContent=r.length+" of 10 schools";$("sl").textContent=Object.keys(sh).length?"♥ "+Object.keys(sh).length+" shortlisted":"";
$("grid").innerHTML=r.length?r.map(function(s){return'<div class="card"><div class="cv" style="background:'+s.col+'">'+ini(s.n)+'</div><div class="cb"><h3>'+s.n+'</h3><div class="mu">'+s.a+(s.c!=s.a?", "+s.c:"")+'</div><div class="tags"><span class="tag">'+s.t+'</span>'+s.b.map(function(x){return'<span class="tag">'+x+'</span>'}).join("")+'</div><div class="row"><span class="fee">₹'+s.f+'L<span class="mu">/yr</span></span><span class="star">★ '+s.r+'</span></div><div class="acts"><button class="btn" data-v="'+s.id+'">View</button><button class="btn g" data-c="'+s.id+'">'+(cmp.indexOf(s.id)>-1?"Added ✓":"Compare")+'</button><button class="btn g" data-s="'+s.id+'" aria-label="Shortlist">'+(sh[s.id]?"♥":"♡")+'</button></div></div></div>'}).join(""):'<p class="mu">No schools match. Try clearing a filter.</p>';
$("cmp").className="cmp"+(cmp.length?" on":"");$("ct").textContent=cmp.length+"/3 selected"}
function find(i){return S.filter(function(s){return s.id==i})[0]}
function open(h){$("mb").innerHTML=h;$("ov").className="ov on"}
function view(s){open('<h2 style="margin:0 0 4px;padding-right:30px">'+s.n+'</h2><div class="mu">'+s.a+', '+s.c+' · '+s.t+' school · Classes '+s.cl+'</div><p><span class="star">★ '+s.r+'</span> · Sample fee ₹'+s.f+'L per year</p><div class="tags">'+s.b.concat(s.fc).map(function(x){return'<span class="tag">'+x+'</span>'}).join("")+'</div><h3>Send enquiry</h3><div class="sec" style="margin:0;padding:12px"><input id="mn" placeholder="Your name" style="margin-bottom:8px"><input id="mp" placeholder="Phone" inputmode="tel" style="margin-bottom:8px"><button class="btn" id="ms" type="button">Send enquiry</button><div id="mm" class="ok"></div></div>');
$("ms").onclick=function(){$("mm").textContent=$("mn").value&&$("mp").value?"Thanks "+$("mn").value+"! "+s.n+" will be in touch (demo only).":"Please add your name and phone."}}
function table(){var r=cmp.map(find),rows=[["Location",function(s){return s.a+", "+s.c}],["Type",function(s){return s.t}],["Boards",function(s){return s.b.join(", ")}],["Classes",function(s){return s.cl}],["Fee / year",function(s){return"₹"+s.f+"L"}],["Rating",function(s){return"★ "+s.r}],["Facilities",function(s){return s.fc.join(", ")}]];
open('<h2 style="margin:0 0 10px">Compare schools</h2><div class="sc"><table><tr><th></th>'+r.map(function(s){return"<th>"+s.n+"</th>"}).join("")+'</tr>'+rows.map(function(x){return"<tr><th>"+x[0]+"</th>"+r.map(function(s){return"<td>"+x[1](s)+"</td>"}).join("")+"</tr>"}).join("")+'</table></div>')}
$("grid").onclick=function(e){var d=e.target.dataset;if(d.v)view(find(d.v));if(d.c){var i=+d.c,k=cmp.indexOf(i);k>-1?cmp.splice(k,1):cmp.length<3&&cmp.push(i);render()}if(d.s){sh[d.s]?delete sh[d.s]:sh[d.s]=1;render()}};
$("tabs").onclick=function(e){if(!e.target.dataset.t)return;T=e.target.dataset.t;Array.prototype.forEach.call($("tabs").children,function(b){b.className=b==e.target?"on":""});render()};
["q","city","board","fee","sort"].forEach(function(i){$(i).oninput=render});
$("cg").onclick=function(){cmp.length>1?table():open("<p>Select at least two schools to compare.</p>")};
$("cc").onclick=function(){cmp=[];render()};
$("ox").onclick=function(){$("ov").className="ov"};
$("ov").onclick=function(e){if(e.target==$("ov"))$("ov").className="ov"};
$("es").onclick=function(){$("em").textContent=$("en").value&&$("ep").value&&$("ec").value?"Thanks "+$("en").value+"! A counsellor will call you soon (demo only).":"Please fill in name, phone and class."};
$("th").onclick=function(){var r=document.documentElement,d=r.dataset.theme?r.dataset.theme=="dark":matchMedia("(prefers-color-scheme:dark)").matches;r.dataset.theme=d?"light":"dark"};
var X=0,A={},CB=null,started=false;
var PK={Sports:/sport|pool|riding|trek|outdoor/i,Arts:/art|music|theatre|debate|heritage/i,Tech:/robot|smart|lab|live/i};
var Q=[{k:"t",q:"🎒 Level 1: What kind of school are you hunting for?",o:function(){return["Day","Boarding","Online"]}},
{k:"c",q:"📍 Level 2: Which city?",o:function(){return Array.from(new Set(S.filter(function(s){return s.t==A.t}).map(function(s){return s.c}))).concat("Anywhere")}},
{k:"b",q:"📘 Level 3: Pick a board.",o:function(){return["CBSE","CISCE","IB","Any"]}},
{k:"f",q:"💰 Level 4: Yearly fee budget?",o:function(){return["Up to ₹2L","Up to ₹6L","No limit"]}},
{k:"p",q:"⭐ Final level: What matters most to you?",o:function(){return["Sports","Arts","Tech","Academics"]}}];
var PR=["Nice! +20 XP ✨","Good one! +20 XP 🎯","Sweet! +20 XP 🍭","Level up! +20 XP 🚀","Quest complete! +20 XP 🎉"];
function bar(){$("xp").style.width=X+"%";$("lv").textContent=(X>=100?"Master 🏆":X>=60?"Explorer 🧭":X>=20?"Seeker 🔍":"Rookie 🐣")+" · "+X+" XP"}
function say(h,me){var d=document.createElement("div");d.className="bb"+(me?" me":"");d.innerHTML=h;$("msgs").appendChild(d);$("msgs").scrollTop=1e9}
function chips(a,f){$("chips").innerHTML=a.map(function(x,i){return'<button class="chip" data-i="'+i+'">'+x+'</button>'}).join("");CB=function(i){f(a[i])}}
function score(s){var n=0;if(s.t==A.t)n+=30;if(A.c=="Anywhere"||s.c==A.c)n+=20;if(A.b=="Any"||s.b.indexOf(A.b)>-1)n+=20;if(s.f<=({"Up to ₹2L":2,"Up to ₹6L":6,"No limit":99})[A.f])n+=15;if(A.p=="Academics"?s.r>=4.4:PK[A.p].test(s.fc.join(" ")))n+=15;return n}
function mini(s,m){return'<div class="mc"><b>'+s.n+'</b><span class="mu">'+s.a+', '+s.c+' · ₹'+s.f+'L · ★ '+s.r+'</span>'+(m!=null?'<span class="pc">'+m+'% match</span>':'')+'<button class="btn" data-cv="'+s.id+'">View</button></div>'}
function burst(){for(var i=0;i<26;i++){var e=document.createElement("span");e.className="cf";e.textContent=["🎉","⭐","🎊","✨"][i%4];e.style.left=Math.random()*100+"vw";e.style.animationDelay=Math.random()*.6+"s";document.body.appendChild(e);setTimeout(function(x){x.remove()},3000,e)}}
function ask(i){if(i>=Q.length)return fin();say(Q[i].q);chips(Q[i].o(),function(v){A[Q[i].k]=v;say(v,1);X=Math.min(100,X+20);bar();say(PR[i]);ask(i+1)})}
function fin(){var r=S.map(function(s){return{s:s,m:score(s)}}).sort(function(a,b){return b.m-a.m||b.s.r-a.s.r}).slice(0,3);burst();say("🏆 You’re a School Master! Your top matches:"+r.map(function(x){return mini(x.s,x.m)}).join(""));chips(["Show in main list","Play again"],function(v){if(v=="Play again"){X=0;bar();A={};say("New quest! 🎮");ask(0)}else{T=A.t;Array.prototype.forEach.call($("tabs").children,function(b){b.className=b.dataset.t==T?"on":""});$("city").value=A.c=="Anywhere"?"":A.c;$("board").value=A.b=="Any"?"":A.b;$("fee").value=({"Up to ₹2L":"3","Up to ₹6L":"6","No limit":"99"})[A.f];render();$("chat").className="chat";$("grid").scrollIntoView({behavior:"smooth"})}})}
function free(t){var l=t.toLowerCase(),r=S.filter(function(s){return l.indexOf(s.t.toLowerCase())>-1||l.indexOf(s.c.toLowerCase())>-1||s.b.some(function(b){return l.indexOf(b.toLowerCase())>-1})});
if(/cheap|low|afford|budget/.test(l))r=(r.length?r:S).slice().sort(function(a,b){return a.f-b.f});else if(/best|top|rated/.test(l))r=(r.length?r:S).slice().sort(function(a,b){return b.r-a.r});
if(!r.length){say("Hmm, try words like “boarding”, “Delhi”, “IB”, “cheap” or “top rated”. Or tap Play to start the quest 🎮");return}
say("Found "+r.length+" school"+(r.length>1?"s":"")+" 👇"+r.slice(0,3).map(function(s){return mini(s)}).join(""))}
function openChat(){$("chat").className="chat on";if(!started){started=true;bar();say("Hi! I’m Schoolie 🤖 Answer 5 quick questions to earn XP and unlock your best-match schools. Or just type what you want!");ask(0)}}
$("fab").onclick=openChat;$("pl").onclick=openChat;$("cx").onclick=function(){$("chat").className="chat"};
$("chips").onclick=function(e){var i=e.target.dataset.i;if(i!=null&&CB){$("chips").innerHTML="";CB(+i)}};
$("msgs").onclick=function(e){if(e.target.dataset.cv)view(find(e.target.dataset.cv))};
function send(){var v=$("ci").value.trim();if(!v)return;$("ci").value="";say(v.replace(/</g,"&lt;"),1);free(v)}
$("cs").onclick=send;$("ci").onkeydown=function(e){if(e.key=="Enter")send()};
render();