const $=s=>document.querySelector(s);
const cv=$('#c'),ctx=cv.getContext('2d');
let W=0,H=0;
function resize(){W=cv.width=innerWidth;H=cv.height=innerHeight}
addEventListener('resize',resize);resize();
const rnd=(a,b)=>a+Math.random()*(b-a);
const TAU=Math.PI*2;

const THEMES={
  rose:{label:'Rose Garden',bgs:['#000000','#0a1030','#2a0a14','#0d2218','#f2ece0','#1a1a1a'],cols:['#e8132b','#ff3b4e','#c80f2e'],vine:'#3b4bff'},
  fire:{label:'Fire',bgs:['#000000','#120300','#0a0a1a','#1a0a00','#220010','#001018'],cols:['#ff4d00'],vine:null},
  sakura:{label:'Sakura',bgs:['#1b0f1a','#0b0b14','#fbeff2','#10202a','#000000','#2a1020'],cols:['#ffb7c9','#ff8fb0','#ffd6e0'],vine:'#8a5a48'},
  neon:{label:'Neon Lotus',bgs:['#05010f','#000000','#001a1a','#10002a','#0a0a0a','#1a001a'],cols:['#00f5ff','#ff2bd6','#9dff00','#ffd400'],vine:'#00f5ff'}
};
const S={theme:'rose',bg:THEMES.rose.bgs[0],text:'',items:[],parts:[],pending:null,time:0,recording:false};
const isLight=c=>{const n=parseInt(c.slice(1),16);return ((n>>16)*.3+((n>>8)&255)*.59+(n&255)*.11)>150};

/* ---------- UI ---------- */
function buildUI(){
  const t=$('#themes');t.innerHTML='';
  for(const k in THEMES){const b=document.createElement('button');b.textContent=THEMES[k].label;
    if(k===S.theme)b.className='on';b.onclick=()=>setTheme(k);t.appendChild(b);}
  const sw=$('#sw');sw.innerHTML='';
  THEMES[S.theme].bgs.forEach(c=>{const b=document.createElement('b');b.style.background=c;
    if(c===S.bg)b.className='on';b.onclick=()=>{S.bg=c;buildUI()};sw.appendChild(b);});
}
function setTheme(k){
  S.theme=k;S.bg=THEMES[k].bgs[0];S.parts=[];
  const th=THEMES[k];
  // purane phool naye style ke rang/vine mein badal do
  S.items.forEach(f=>{f.col=th.cols[Math.random()*th.cols.length|0];f.vine=th.vine?makeVine(f.x,f.y):null});
  buildUI();toast(th.label);
}
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('show'),1600)}

/* ---------- flowers ---------- */
function makeVine(x,y){
  const pts=[];let a=rnd(0,TAU),px=x,py=y;
  for(let i=0;i<44;i++){pts.push([px,py]);a+=rnd(-.3,.3)+Math.sin(i*.35)*.14;px+=Math.cos(a)*6;py+=Math.sin(a)*6}
  return pts;
}
function addFlower(x,y,r,target,letter){
  const th=THEMES[S.theme];
  const f={x,y,r,t:0,target,seed:rnd(0,100),col:th.cols[Math.random()*th.cols.length|0],rot:rnd(0,TAU),letter,vine:th.vine?makeVine(x,y):null,dying:false};
  S.items.push(f);return f;
}
function drawVine(f){
  const th=THEMES[S.theme];if(!f.vine||f.t<.02)return;
  const n=Math.max(2,Math.floor(f.vine.length*Math.min(1,f.t*1.4)));
  ctx.strokeStyle=th.vine;ctx.fillStyle=th.vine;ctx.lineWidth=2;ctx.lineCap='round';
  ctx.beginPath();f.vine.slice(0,n).forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.stroke();
  if(S.theme==='sakura')return;
  for(let i=4;i<n-1;i+=5){
    const p=f.vine[i],q=f.vine[i+1],a=Math.atan2(q[1]-p[1],q[0]-p[0])+(i%10?1:-1)*1.1;
    ctx.beginPath();ctx.ellipse(p[0]+Math.cos(a)*7,p[1]+Math.sin(a)*7,8,3,a,0,TAU);ctx.fill();
  }
}
function drawFlower(f){
  const th=S.theme,r=f.r*Math.max(0,f.t);if(r<1)return;
  ctx.save();ctx.translate(f.x,f.y);ctx.rotate(f.rot);
  if(th==='rose'){
    ctx.fillStyle=f.col;ctx.beginPath();
    for(let k=0;k<=36;k++){const a=k/36*TAU,rr=r*(1+.09*Math.sin(a*5+f.seed)+.05*Math.sin(a*3+f.seed*2));
      k?ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr):ctx.moveTo(Math.cos(a)*rr,Math.sin(a)*rr)}
    ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,.5)';ctx.lineWidth=Math.max(1,r*.04);ctx.beginPath();
    for(let a=0;a<13;a+=.2){const rr=r*.1+a*r*.065;const x=Math.cos(a+f.seed)*rr,y=Math.sin(a+f.seed)*rr*.9;a?ctx.lineTo(x,y):ctx.moveTo(x,y)}
    ctx.stroke();
    ctx.strokeStyle='rgba(90,0,15,.55)';ctx.beginPath();
    for(let a=.4;a<11;a+=.2){const rr=r*.14+a*r*.07;const x=Math.cos(a*1.1+f.seed+.8)*rr*.9,y=Math.sin(a*1.1+f.seed+.8)*rr;a>.4?ctx.lineTo(x,y):ctx.moveTo(x,y)}
    ctx.stroke();
  }else if(th==='sakura'){
    for(let i=0;i<5;i++){
      ctx.save();ctx.rotate(i*TAU/5);
      const g=ctx.createLinearGradient(0,0,0,-r);g.addColorStop(0,'#fff');g.addColorStop(1,f.col);ctx.fillStyle=g;
      ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(r*.55,-r*.2,r*.6,-r*.95,r*.13,-r);
      ctx.lineTo(0,-r*.86);ctx.lineTo(-r*.13,-r);ctx.bezierCurveTo(-r*.6,-r*.95,-r*.55,-r*.2,0,0);ctx.fill();ctx.restore();
    }
    ctx.strokeStyle='#e0457b';ctx.lineWidth=1.5;ctx.fillStyle='#ffd24a';
    for(let i=0;i<8;i++){const a=i*TAU/8;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(a)*r*.3,Math.sin(a)*r*.3);ctx.stroke();
      ctx.beginPath();ctx.arc(Math.cos(a)*r*.3,Math.sin(a)*r*.3,r*.04+1,0,TAU);ctx.fill()}
  }else if(th==='neon'){
    ctx.lineWidth=Math.max(1.5,r*.035);ctx.shadowBlur=14;
    [[8,1,f.col],[8,.62,'#ffffff'],[6,.35,f.col]].forEach(([n,s,c],ri)=>{
      ctx.strokeStyle=c;ctx.shadowColor=c;ctx.save();ctx.rotate(ri*TAU/16+Math.sin(S.time*.01+f.seed)*.05);
      for(let i=0;i<n;i++){ctx.rotate(TAU/n);ctx.beginPath();ctx.moveTo(0,0);
        ctx.quadraticCurveTo(r*s*.42,-r*s*.5,0,-r*s);ctx.quadraticCurveTo(-r*s*.42,-r*s*.5,0,0);ctx.stroke()}
      ctx.restore();
    });
    ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(0,0,r*.07,0,TAU);ctx.fill();
  }else if(th==='fire'){
    ctx.globalCompositeOperation='lighter';
    const g=ctx.createRadialGradient(0,0,0,0,0,r*1.3);g.addColorStop(0,'rgba(255,200,80,.55)');g.addColorStop(1,'rgba(255,60,0,0)');
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r*1.3,0,TAU);ctx.fill();
  }
  ctx.restore();
}

/* ---------- particles ---------- */
function spawnBurst(x,y,n){
  for(let i=0;i<n;i++)spawn(S.theme==='rose'?'bf':S.theme==='sakura'?'petal':S.theme==='fire'?'fire':'dot',x+rnd(-20,20),y+rnd(-20,20),true);
}
function spawn(k,x,y,burst){
  if(S.parts.length>1600)return;
  const th=THEMES[S.theme],p={k,x,y,vx:0,vy:0,l:1,m:1,s:1,a:rnd(0,TAU),seed:rnd(0,100)};
  if(k==='fire'){p.vx=rnd(-.7,.7);p.vy=-rnd(1.2,3.4)*(burst?1.8:1);p.l=p.m=rnd(30,62);p.s=rnd(4,11)*(burst?1.4:1)}
  else if(k==='bf'){p.l=p.m=rnd(500,900);p.s=rnd(.9,1.5);p.col=`hsl(${rnd(230,300)},85%,${isLight(S.bg)?60:86}%)`;p.vx=burst?rnd(-3,3):0;p.vy=burst?rnd(-3,3):0}
  else if(k==='petal'){p.l=p.m=rnd(400,800);p.vx=rnd(.3,1.2);p.vy=rnd(.6,1.6);p.s=rnd(4,8);p.col=th.cols[Math.random()*3|0];if(burst){p.vx=rnd(-3,3);p.vy=rnd(-3,1)}}
  else if(k==='dot'){p.l=p.m=rnd(90,220);p.vx=rnd(-.5,.5);p.vy=-rnd(.2,1.3);p.s=rnd(2,5);p.col=th.cols[Math.random()*th.cols.length|0];if(burst){p.vx*=5;p.vy*=4}}
  S.parts.push(p);
}
function updateParts(dt){
  const th=S.theme,live=S.items.filter(f=>!f.dying&&f.t>.15);
  // ambient
  if(live.length||S.text){
    const at=()=>{const f=live[Math.random()*live.length|0];return f?[f.x,f.y]:[W/2+rnd(-200,200),H/2]};
    const cnt=k=>S.parts.reduce((a,p)=>a+(p.k===k),0);
    if(th==='rose'&&cnt('bf')<Math.min(14,2+live.length*2)&&Math.random()<.04*dt){const[a,b]=at();spawn('bf',a+rnd(-40,40),b+rnd(-40,40))}
    if(th==='sakura'&&cnt('petal')<70&&Math.random()<.35*dt)spawn('petal',rnd(-50,W),-10);
    if(th==='neon'&&cnt('dot')<80&&Math.random()<.5*dt){const[a,b]=at();spawn('dot',a+rnd(-60,60),b+rnd(-20,40))}
  }
  if(th==='fire'){
    live.forEach(f=>{const n=Math.round(f.t*f.r/7*dt);for(let i=0;i<n;i++)spawn('fire',f.x+rnd(-f.r,f.r)*.35,f.y+rnd(-f.r*.1,f.r*.2))});
    if(S.text){const b=textBox();for(let i=0;i<Math.min(14,b.w/18)*dt;i++)spawn('fire',rnd(b.x,b.x+b.w),rnd(b.y+b.h*.2,b.y+b.h*.8))}
  }
  for(const p of S.parts){
    p.l-=dt;
    if(p.k==='fire'){p.x+=(p.vx+Math.sin(p.l*.3+p.seed)*.5)*dt;p.y+=p.vy*dt}
    else if(p.k==='bf'){p.a+=rnd(-.25,.25)*dt;p.vx=p.vx*.9+Math.cos(p.a)*.25;p.vy=p.vy*.9+Math.sin(p.a)*.25;p.x+=p.vx*dt*1.4;p.y+=p.vy*dt*1.4;
      if(p.x<0)p.x=W;if(p.x>W)p.x=0;if(p.y<0)p.y=H;if(p.y>H)p.y=0}
    else if(p.k==='petal'){p.x+=(p.vx+Math.sin(S.time*.03+p.seed))*dt;p.y+=p.vy*dt;p.a+=.04*dt;if(p.y>H+10)p.l=0}
    else{p.x+=p.vx*dt;p.y+=p.vy*dt}
  }
  S.parts=S.parts.filter(p=>p.l>0);
}
function drawPart(p){
  const u=p.l/p.m;
  if(p.k==='fire'){
    ctx.fillStyle=`hsla(${8+52*u},100%,${42+30*u}%,${u*.75})`;ctx.beginPath();ctx.arc(p.x,p.y,p.s*(.3+u*.9),0,TAU);ctx.fill();
  }else if(p.k==='bf'){
    const fl=.25+Math.abs(Math.sin(S.time*.35+p.seed))*.9;
    ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.atan2(p.vy,p.vx)+Math.PI/2);ctx.scale(p.s,p.s);
    ctx.fillStyle=p.col;
    [[-1,0],[1,0]].forEach(([d])=>{ctx.beginPath();ctx.ellipse(d*5*fl,-3,5*fl,7,d*-.5,0,TAU);ctx.fill();ctx.beginPath();ctx.ellipse(d*3.5*fl,4,3.5*fl,4.5,d*.5,0,TAU);ctx.fill()});
    ctx.fillStyle=isLight(S.bg)?'#222':'#fff';ctx.fillRect(-.7,-6,1.4,12);ctx.restore();
  }else if(p.k==='petal'){
    ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.a);ctx.fillStyle=p.col;
    ctx.beginPath();ctx.ellipse(0,0,p.s,p.s*.55,0,0,TAU);ctx.fill();ctx.restore();
  }else{
    ctx.save();ctx.globalAlpha=Math.min(1,u*2);ctx.fillStyle=p.col;ctx.shadowColor=p.col;ctx.shadowBlur=10;
    ctx.beginPath();ctx.arc(p.x,p.y,p.s,0,TAU);ctx.fill();ctx.restore();
  }
}

/* ---------- text ---------- */
function fontSize(){
  let s=Math.min(H*.28,230);ctx.font=`500 ${s}px "Playfair Display",Georgia,serif`;
  const w=ctx.measureText(S.text||'M').width;if(w>W*.9)s*=W*.9/w;return s;
}
function textBox(){
  const s=fontSize();ctx.font=`500 ${s}px "Playfair Display",Georgia,serif`;
  const w=ctx.measureText(S.text).width;return{x:W/2-w/2,y:H/2-s*.4,w,h:s*.8,s};
}
function drawText(){
  const s=fontSize(),f=`500 ${s}px "Playfair Display",Georgia,serif`;
  ctx.font=f;ctx.textAlign='center';ctx.textBaseline='middle';
  const light=isLight(S.bg),base=light?'#1a1a1a':'#ffffff';
  if(S.theme==='fire'){const g=ctx.createLinearGradient(0,H/2-s/2,0,H/2+s/2);g.addColorStop(0,'#fff3b0');g.addColorStop(.5,'#ffb300');g.addColorStop(1,'#ff3d00');ctx.fillStyle=g}
  else ctx.fillStyle=S.theme==='sakura'&&!light?'#fff0f4':base;
  if(S.theme==='neon'){ctx.shadowColor='#00f5ff';ctx.shadowBlur=22}
  if(S.text)ctx.fillText(S.text,W/2,H/2);
  ctx.shadowBlur=0;
  if(Math.floor(S.time/30)%2===0){const w=ctx.measureText(S.text).width;ctx.fillStyle=light?'#111':'#fff';ctx.fillRect(W/2+w/2+3,H/2-s*.38,3,s*.76)}
}

/* ---------- loop ---------- */
let last=performance.now();
function frame(ts){
  const dt=Math.min(3,(ts-last)/16.67||1);last=ts;S.time+=dt;
  for(const f of S.items){f.t+=(f.target-f.t)*(1-Math.pow(.93,dt))}
  S.items=S.items.filter(f=>!(f.dying&&f.t<.03));
  updateParts(dt);
  ctx.globalCompositeOperation='source-over';ctx.shadowBlur=0;ctx.fillStyle=S.bg;ctx.fillRect(0,0,W,H);
  S.items.forEach(drawVine);
  drawText();
  S.items.forEach(drawFlower);
  ctx.save();if(S.theme==='fire')ctx.globalCompositeOperation='lighter';
  S.parts.forEach(drawPart);ctx.restore();
  // 3-click progress dots
  const p=S.pending;
  if(p){for(let i=0;i<3;i++){ctx.fillStyle=i<p.stage?'#fff':'rgba(128,128,128,.5)';ctx.beginPath();ctx.arc(p.f.x-14+i*14,p.f.y+p.f.r*1.05+16,4,0,TAU);ctx.fill()}}
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* ---------- input ---------- */
cv.addEventListener('pointerdown',e=>{
  const x=e.clientX,y=e.clientY,p=S.pending;
  if(p&&p.stage<3&&Math.hypot(p.f.x-x,p.f.y-y)<p.f.r*1.2+30){
    p.stage++;p.f.target=p.stage/3;
    if(p.stage===3){spawnBurst(p.f.x,p.f.y,10);S.pending=null}
  }else{
    const f=addFlower(x,y,rnd(55,85),1/3,null);S.pending={f,stage:1};
  }
});
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='Backspace'){
    S.text=S.text.slice(0,-1);
    const f=[...S.items].reverse().find(i=>i.letter!=null&&!i.dying);if(f){f.dying=true;f.target=0}
    e.preventDefault();
  }else if(e.key==='Enter'){S.text='';S.items.forEach(f=>{f.dying=true;f.target=0});S.pending=null;S.parts=[]}
  else if(e.key===' '){e.preventDefault();S.text+=' ';spawnBurst(W/2+rnd(-150,150),H/2,6)}
  else if(e.key.length===1){
    S.text+=e.key;const b=textBox();
    addFlower(rnd(b.x,b.x+b.w),rnd(b.y+b.h*.1,b.y+b.h*.9),rnd(b.s*.14,b.s*.24),1,S.text.length);
  }
});

/* ---------- download ---------- */
function save(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
$('#png').onclick=()=>cv.toBlob(b=>save(b,'type-garden.png'));
$('#gif').onclick=async()=>{
  if(S.recording)return;S.recording=true;
  const btn=$('#gif'),old=btn.textContent;
  const gw=480,gh=Math.round(480*H/W),tmp=document.createElement('canvas');tmp.width=gw;tmp.height=gh;
  const tc=tmp.getContext('2d',{willReadFrequently:true}),frames=[],N=70,gap=50;
  for(let i=0;i<N;i++){
    btn.textContent=`● REC ${Math.round(i/N*100)}%`;
    tc.drawImage(cv,0,0,gw,gh);frames.push(tc.getImageData(0,0,gw,gh).data);
    await new Promise(r=>setTimeout(r,gap));
  }
  btn.textContent='GIF ban raha hai…';await new Promise(r=>setTimeout(r,30));
  try{save(new Blob([encodeGIF(frames,gw,gh,5)],{type:'image/gif'}),'type-garden.gif');toast('GIF download ho gaya ✓')}
  catch(err){toast('GIF error: '+err.message)}
  btn.textContent=old;S.recording=false;
};

/* ---------- demo shuru mein ---------- */
S.text='Garden';
setTimeout(()=>{const b=textBox();for(let i=0;i<7;i++)setTimeout(()=>addFlower(rnd(b.x,b.x+b.w),rnd(b.y,b.y+b.h),rnd(b.s*.14,b.s*.22),1,i),i*180)},300);
buildUI();
