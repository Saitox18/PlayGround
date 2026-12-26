const canvas=document.getElementById('canvas'),ctx=canvas.getContext('2d');
let W,H,cam={x:0,y:0},keys={},mouse={x:0,y:0,down:false};
const player={x:180,y:180,r:7,hp:94,ap:68,level:7,ammo:24,weapon:'Pipe rifle'};
const world={w:2600,h:2200};
const buildings=[]; const particles=[]; const loot=[];
let enemies=[{x:950,y:680,hp:40,r:8,dir:0},{x:1250,y:520,hp:40,r:8,dir:2},{x:1510,y:1280,hp:50,r:9,dir:4},{x:730,y:1450,hp:35,r:8,dir:1}];
const npcs=[{x:430,y:410,name:'MARA',kind:'companion',talk:'“You ever miss the blue skies? I almost remember them.”'},{x:580,y:370,name:'PEDRO',kind:'pet',talk:'A rad-dog watches with loyal, moss-green eyes.'},{x:1000,y:1100,name:'RADIO',kind:'radio',talk:'Emergency broadcast found. Quest updated.'}];
const decor=[];
for(let i=0;i<450;i++){decor.push({x:Math.random()*world.w,y:Math.random()*world.h,t:Math.floor(Math.random()*7),s:3+Math.random()*9})}
function resize(){W=canvas.width=innerWidth;H=canvas.height=innerHeight}addEventListener('resize',resize);resize();
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x-cam.x),Math.round(y-cam.y),w,h)}
function line(x1,y1,x2,y2,c,w=1){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x1-cam.x,y1-cam.y);ctx.lineTo(x2-cam.x,y2-cam.y);ctx.stroke()}
function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
function draw(){ctx.fillStyle='#5c6247';ctx.fillRect(0,0,W,H);
 // ground grid and roads
 ctx.save();ctx.translate(-cam.x,-cam.y);ctx.fillStyle='#62684e';ctx.fillRect(0,0,world.w,world.h);
 ctx.fillStyle='#777a5c';ctx.beginPath();ctx.moveTo(0,240);ctx.lineTo(2600,780);ctx.lineTo(2600,900);ctx.lineTo(0,360);ctx.fill();
 ctx.fillStyle='#6f7153';ctx.beginPath();ctx.moveTo(300,0);ctx.lineTo(440,0);ctx.lineTo(900,2200);ctx.lineTo(760,2200);ctx.fill();
 // cracks
 ctx.strokeStyle='#555840';ctx.lineWidth=2;for(let i=0;i<world.w;i+=180)line(i,0,i+140,world.h,'#575a43',2);
 // ruined block borders
 ctx.strokeStyle='#3e4334';ctx.lineWidth=4;ctx.strokeRect(360,300,760,520);ctx.strokeRect(1300,250,520,420);ctx.strokeRect(1180,980,620,520);
 ctx.restore();
 decor.forEach(d=>{const x=d.x-cam.x,y=d.y-cam.y;if(x<-20||y<-20||x>W+20||y>H+20)return; if(d.t<3){ctx.fillStyle=d.t?'#74785a':'#85896b';ctx.fillRect(x,y,d.s,d.s)}else if(d.t<5){ctx.fillStyle='#4a503a';ctx.fillRect(x,y,2,d.s*2)}else{ctx.fillStyle='#31382b';ctx.fillRect(x,y,d.s,d.s*0.35)}});
 drawOutpost();
 buildings.forEach(b=>drawBuilding(b));
 npcs.forEach(n=>drawNPC(n));
 enemies.forEach(e=>drawEnemy(e));
 loot.forEach(l=>{ctx.fillStyle='#d2b45d';ctx.fillRect(l.x-cam.x-3,l.y-cam.y-3,6,6)});
 drawPlayer();particles.forEach(p=>{ctx.globalAlpha=p.a;ctx.fillStyle=p.c;ctx.fillRect(p.x-cam.x,p.y-cam.y,p.s,p.s);ctx.globalAlpha=1});
 cam.x+=(player.x-W/2-cam.x)*.08;cam.y+=(player.y-H/2-cam.y)*.08;cam.x=Math.max(0,Math.min(world.w-W,cam.x));cam.y=Math.max(0,Math.min(world.h-H,cam.y));
}
function drawOutpost(){
 // settlement base
 rect(260,260,520,220,'#62614a');rect(285,285,470,170,'#737457');
 rect(250,250,100,180,'#3f4436');rect(255,255,90,170,'#515643');
 for(let y=270;y<420;y+=32)for(let x=270;x<330;x+=30)rect(x,y,24,26,'#666b55');
 rect(410,290,210,130,'#565d48');rect(420,300,190,110,'#2d332b');rect(438,320,150,72,'#464d3b');
 // roof details
 rect(380,250,280,12,'#8a8060');rect(430,240,180,10,'#a39770');
 // tower
 rect(670,240,100,290,'#55594a');for(let y=250;y<500;y+=36)rect(680,y,80,5,'#85816a');rect(650,230,140,18,'#77745b');rect(700,160,40,70,'#696b58');rect(710,150,20,20,'#a09872');line(720,150,720,110,'#9a986f',3);
 // fences
 ctx.strokeStyle='#4b4d3f';ctx.lineWidth=3;for(let x=180;x<880;x+=18){line(x,520,x+12,520,'#474a3d',3)}
 // car wreck
 rect(760,620,90,44,'#3b4237');rect(770,612,55,12,'#555a47');rect(782,664,16,8,'#252820');rect(828,664,16,8,'#252820');
}
function drawBuilding(b){rect(b.x,b.y,b.w,b.h,b.c);rect(b.x+8,b.y+8,b.w-16,b.h-16,'#555844');ctx.fillStyle='#d4a85a';ctx.fillRect(b.x+b.w/2-5-cam.x,b.y+b.h/2-5-cam.y,10,10)}
function drawPlayer(){const x=player.x-cam.x,y=player.y-cam.y;ctx.save();ctx.translate(x,y);ctx.fillStyle='#1d211b';ctx.fillRect(-6,-7,12,16);ctx.fillStyle='#a79b75';ctx.fillRect(-5,-11,10,7);ctx.fillStyle='#b47a46';ctx.fillRect(-4,-10,8,5);ctx.fillStyle='#34382e';ctx.fillRect(-8,-4,5,10);ctx.fillRect(4,-4,5,10);ctx.fillStyle='#c7b978';ctx.fillRect(8,-2,22,4);ctx.fillStyle='#6f6548';ctx.fillRect(28,-3,4,6);ctx.restore()}
function drawNPC(n){const x=n.x-cam.x,y=n.y-cam.y;if(n.kind==='pet'){ctx.fillStyle='#4c5038';ctx.beginPath();ctx.ellipse(x,y+3,9,6,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#66694a';ctx.fillRect(x+5,y-8,6,7)}else{ctx.fillStyle=n.kind==='radio'?'#4f5542':'#6d6a55';ctx.fillRect(x-5,y-8,10,14);ctx.fillStyle='#b4a47d';ctx.fillRect(x-4,y-12,8,6);if(n.kind==='radio'){ctx.fillStyle='#777760';ctx.fillRect(x-10,y-5,20,10)}}}
function drawEnemy(e){const x=e.x-cam.x,y=e.y-cam.y;ctx.fillStyle='#2a3026';ctx.beginPath();ctx.ellipse(x,y,9,12,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#8c3e32';ctx.fillRect(x-7,y-7,14,4);ctx.fillStyle='#b9a76f';ctx.fillRect(x-3,y-10,6,5);ctx.fillStyle='#4f553c';ctx.fillRect(x-11,y-2,5,9);ctx.fillRect(x+6,y-2,5,9);}
function update(){let dx=(keys.d?1:0)-(keys.a?1:0),dy=(keys.s?1:0)-(keys.w?1:0);if(dx||dy){let l=Math.hypot(dx,dy);dx/=l;dy/=l;player.x=Math.max(20,Math.min(world.w-20,player.x+dx*2.2));player.y=Math.max(20,Math.min(world.h-20,player.y+dy*2.2))}
 // enemies chase
 enemies.forEach(e=>{if(dist(e,player)<250){let d=Math.atan2(player.y-e.y,player.x-e.x);e.x+=Math.cos(d)*.42;e.y+=Math.sin(d)*.42;if(dist(e,player)<22&&Math.random()<.015){player.hp=Math.max(0,player.hp-2);updateStats()}}});
 particles.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.a-=.025;p.s*=.98});for(let i=particles.length-1;i>=0;i--)if(particles[i].a<=0)particles.splice(i,1);
 nearest();updateCrosshair();}
function nearest(){let n=null,nd=55;npcs.concat(enemies.map(e=>({...e,name:'RAIDER'}))).concat(loot.map(l=>({...l,name:'SUPPLY'}))).forEach(o=>{let d=dist(player,o);if(d<nd){nd=d;n=o}});let el=document.getElementById('interact');if(n){el.textContent='[ E ] '+(n.name||'INTERACT');el.className='show'}else el.className=''}
function interact(){let n=npcs.find(o=>dist(player,o)<55);if(n){toast(n.talk);if(n.kind==='pet')toast('RAD-DOG joined your crew') }let e=enemies.find(o=>dist(player,o)<55);if(e){e.hp-=15;toast('Melee hit — '+e.hp+' HP');if(e.hp<=0){let i=enemies.indexOf(e);loot.push({x:e.x,y:e.y,name:'SUPPLY'});enemies.splice(i,1);toast('Raider defeated');}}let l=loot.find(o=>dist(player,o)<55);if(l){player.ammo+=12;loot.splice(loot.indexOf(l),1);updateStats();toast('+12 ammo')}}
function shoot(){if(player.ammo<=0){toast('Out of ammo');return}player.ammo--;updateStats();let a=Math.atan2(mouse.y-H/2,mouse.x-W/2),sx=player.x+Math.cos(a)*25,sy=player.y+Math.sin(a)*25;for(let i=0;i<8;i++)particles.push({x:sx+i*Math.cos(a)*5,y:sy+i*Math.sin(a)*5,vx:0,vy:0,s:2,c:'#f1cc76',a:.8});let hit=enemies.find(e=>{let p=Math.atan2(e.y-player.y,e.x-player.x);return Math.abs(((p-a+Math.PI*3)%(Math.PI*2))-Math.PI)<.32&&dist(e,player)<330});if(hit){hit.hp-=18;particles.push({x:hit.x,y:hit.y,vx:0,vy:-.2,s:5,c:'#9b4235',a:1});if(hit.hp<=0){loot.push({x:hit.x,y:hit.y,name:'SUPPLY'});enemies.splice(enemies.indexOf(hit),1);toast('Target eliminated')}}else toast('Shot fired')}
function updateStats(){document.getElementById('hp').textContent=player.hp;document.getElementById('hpbar').style.width=player.hp+'%';document.getElementById('ap').textContent=player.ap;document.querySelector('.bottle b').textContent=player.ammo}
function toast(t){let el=document.getElementById('toast');el.textContent=t;el.className='show';clearTimeout(toast.t);toast.t=setTimeout(()=>el.className='',1800)}
function updateCrosshair(){let el=document.getElementById('crosshair');el.style.left=(mouse.x-3)+'px';el.style.top=(mouse.y-3)+'px'}
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(e.key.toLowerCase()==='e')interact();['m','b','w','c'].includes(e.key.toLowerCase())&&openPanel(e.key.toLower());});addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
addEventListener('mousemove',e=>{mouse.x=e.clientX;mouse.y=e.clientY});addEventListener('mousedown',e=>{mouse.down=true;shoot()});addEventListener('mouseup',()=>mouse.down=false);
canvas.addEventListener('touchstart',e=>{}, {passive:false});
const stick=document.querySelector('.stick'),stickdot=document.getElementById('stick');let joy=false;
stick.addEventListener('touchstart',e=>{joy=true;e.preventDefault()},{passive:false});stick.addEventListener('touchmove',e=>{if(!joy)return;let r=stick.getBoundingClientRect(),t=e.touches[0],dx=t.clientX-(r.left+42),dy=t.clientY-(r.top+42),l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;if(Math.hypot(t.clientX-(r.left+42),t.clientY-(r.top+42))>42){dx*=0;dy*=0}keys.w=dy<-.35;keys.s=dy>.35;keys.a=dx<-.35;keys.d=dx>.35;stickdot.style.transform=`translate(${dx*20}px,${dy*20}px)`;e.prevent.preventDefault()},{passive:false});stick.addEventListener('touchend',()=>{joy=false;keys.w=keys.s=keys.a=keys.d=false;stickdot.style.transform=''})
document.getElementById('act').addEventListener('touchstart',interact);document.getElementById('fire').addEventListener('touchstart',shoot);
function openPanel(name){let p=document.getElementById('panel'),c=document.getElementById('panelcontent');p.classList.add('open');if(name==='map')c.innerHTML='<h2 class="paneltitle">WASTELAND MAP</h2><div class="subtitle">RUSTWOOD REGION</div>'+['Rustwood Outpost','Old Radio Relay','Red Creek','Scrap Yard','Ash Caverns','Derelict Bridge'].map((x,i)=>'<div class="maploc '+(i===0?'player':'')+'"><i></i>'+x+'<small>'+['YOU','32m','68m','104m','156m','210m'][i]+'</small></div>').join('');
if(name==='build')c.innerHTML='<h2 class="paneltitle">WORKBENCH</h2><div class="subtitle">SETTLEMENT BUILD MODE</div>'+[['Wall','12 scrap','wall'],['Bed','8 cloth','bed'],['Light','6 power','light'],['Water Pump','18 scrap','pump']].map(x=>'<div class="card"><h3>'+x[0]+'</h3><p>'+x[1]+'</p><button onclick="build(\''+x[2]+'\')">PLACE</button></div>').join('');
if(name==='weapon')c.innerHTML='<h2 class="paneltitle">WEAPON MODS</h2><div class="subtitle">PIPE RIFLE · 24 AMMO</div>'+[['Extended Tube','+8 magazine','mag'],['Polished Barrel','+18% damage','barrel'],['Reflex Sight','+accuracy','sight']].map((x,i)=>'<div class="card"><h3>'+x[0]+'</h3><p>'+x[1]+'</p><div class="meter"><i style="width:'+([62,48,34][i])+'%"></i></div><button onclick="modWeapon(\''+x[2]+'\')">INSTALL</button></div>').join('');
if(name==='crew')c.innerHTML='<h2 class="paneltitle">COMPANIONS</h2><div class="subtitle">FOLLOWERS & CARGO</div><div class="card"><h3>MARA <span class="relationship">♥ 68%</span></h3><p>Scavenger · Rifle support</p><div class="meter"><i style="width:68%"></i></div><button onclick="toast(\'Mara is following you\')">FOLLOW</button></div><div class="card"><h3>RAD-DOG <span class="relationship">♥ 91%</span></h3><p>Pet · Finds supplies</p><div class="meter"><i style="width:91%"></i></div><button onclick="toast(\'Rad-dog is following you\')">FOLLOW</button></div><div class="card"><h3>GIFT MARA</h3><p>Upgrade relationship</p><button onclick="toast(\'Mara gave you a rare flower. Relationship +8%\')">GIFT</button></div>';}
window.build=function(t){let x=player.x+Math.cos(0)*100,y=player.y+100;buildings.push({x,y,w:t==='wall'?90:70,h:t==='wall'?18:50,c:t==='light'?'#b49b55':'#555945'});toast(t.toUpperCase()+' placed');};window.modWeapon=function(t){toast(t+' installed — weapon upgraded')};window.toast=toast;
document.querySelectorAll('[data-panel]').forEach(b=>b.onclick=()=>openPanel(b.dataset.panel));document.getElementById('close').onclick=()=>document.getElementById('panel').classList.remove('open');
function loop(){update();draw();requestAnimationFrame(loop)}loop();
