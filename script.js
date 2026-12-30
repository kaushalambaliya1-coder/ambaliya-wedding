'use strict';
const events=[
{title:'Mehendi Rasam',date:'20 FEBRUARY 2027',time:'2:00 PM',venue:'Venue to be confirmed',note:'A beautiful beginning',color:['#254b38','#c8dd9b']},
{title:'Phoolo Ki Holi',date:'21 FEBRUARY 2027',time:'10:00 AM',venue:'Nityanand Farm',note:'A celebration of flowers',color:['#773957','#f0b1ba']},
{title:'Haldi Rasam',date:'21 FEBRUARY 2027',time:'1:00 PM',venue:'Nityanand Farm',note:'Golden moments of joy',color:['#895617','#ffe2a1']},
{title:'Mandap Muhurat',date:'21 FEBRUARY 2027',time:'3:00 PM',venue:'Nityanand Farm',note:'With divine blessings',color:['#363d6a','#c2d4fd']},
{title:'Sangeet',date:'21 FEBRUARY 2027',time:'7:00 PM',venue:'Nityanand Farm',note:'An evening of dance and music',color:['#54244e','#f0b8e5']},
{title:'Romil & Prathana',date:'22 FEBRUARY 2027',time:'7:30 PM',venue:'Jalaram ni Vadi',note:'Together, forever',color:['#641f2b','#f6d08d']},
{title:'Reception',date:'25 FEBRUARY 2027',time:'5:30 PM – 7:00 PM',venue:'Nityanand Farm',note:'Romil & Prathana',color:['#184e52','#b6eee3']},
{title:'Vaibhavi & Sahil',date:'25 FEBRUARY 2027',time:'7:00 PM – Midnight',venue:'Nityanand Farm',note:'Wedding Ceremony',color:['#7c263e','#f8cbd2']},
{title:'Thank You',date:'WITH LOVE & BLESSINGS',time:'Ambaliya Family',venue:'Your presence is our joy.',note:'See you at the celebration!',color:['#55342a','#ffdda1']}
];
const $=id=>document.getElementById(id), canvas=$('palace'), reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobileDevice=/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&/Macintosh/.test(navigator.userAgent));
// Wedding features are independent of the 3D renderer.
const weddingTargets=[
 {label:'Romil & Prathana · 22 February',at:Date.parse('2027-02-22T19:30:00+05:30')},
 {label:'Vaibhavi & Sahil · 25 February',at:Date.parse('2027-02-25T19:00:00+05:30')}
];
function updateCountdown(){
 const now=Date.now(),target=weddingTargets.find(w=>w.at>now);
 $('countdown-values').hidden=!target;
 $('countdown-label').textContent=target?'Countdown · '+target.label:'The wedding celebrations have begun!';
 if(!target)return;
 let seconds=Math.max(0,Math.ceil((target.at-now)/1000));
 for(const [id,value] of [['cd-days',Math.floor(seconds/86400)],['cd-hours',Math.floor(seconds/3600)%24],['cd-minutes',Math.floor(seconds/60)%60],['cd-seconds',seconds%60]])$(id).textContent=String(value).padStart(2,'0');
}
updateCountdown();setInterval(updateCountdown,1000);
let openDialog=null,dialogTrigger=null,onDirectorySelect=null,activeDirectory=-1;
const modalBackground=['top','intro','controls','finale','palace'];
function setModalBackground(inert){modalBackground.forEach(id=>{let el=$(id);if(el){el.inert=inert;}});}
function showDialog(id,trigger){
 if(openDialog)closeDialog(false);
 openDialog=$(id);dialogTrigger=trigger;openDialog.hidden=false;
 openDialog.querySelector('.modal-close').focus();setModalBackground(true);
}
function closeDialog(restore=true){
 if(!openDialog)return;
 openDialog.hidden=true;openDialog=null;setModalBackground(false);
 if(restore&&dialogTrigger&&!dialogTrigger.disabled)dialogTrigger.focus();
 dialogTrigger=null;
}
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>closeDialog());
document.querySelectorAll('.modal-backdrop').forEach(b=>b.addEventListener('click',e=>{if(e.target===b)closeDialog();}));
document.addEventListener('keydown',e=>{
 if(!openDialog)return;
 if(e.key==='Escape'){e.preventDefault();closeDialog();return;}
 if(e.key==='Tab'){
  let nodes=[...openDialog.querySelectorAll('button:not(:disabled),input:not(:disabled),a[href]')];
  if(!nodes.length)return;
  if(e.shiftKey&&document.activeElement===nodes[0]){e.preventDefault();nodes[nodes.length-1].focus();}
  else if(!e.shiftKey&&document.activeElement===nodes[nodes.length-1]){e.preventDefault();nodes[0].focus();}
 }
});
function renderDirectory(){
 const list=$('event-directory');list.replaceChildren();
 events.forEach((e,i)=>{
  let b=document.createElement('button');b.type='button';b.className='event-choice'+(i===activeDirectory?' current':'');
  b.style.setProperty('--event-color',e.color[0]);b.style.setProperty('--event-accent',e.color[1]);
  let number=document.createElement('span');number.className='event-number';number.textContent=String(i+1).padStart(2,'0');
  let body=document.createElement('span'),title=document.createElement('strong'),detail=document.createElement('small'),arrow=document.createElement('span');
  title.textContent=e.title;detail.textContent=i===8?e.date:e.date+' · '+e.time+' · '+e.venue;body.append(title,detail);
  arrow.textContent='›';arrow.className='event-arrow';arrow.setAttribute('aria-hidden','true');b.append(number,body,arrow);
  if(i===activeDirectory)b.setAttribute('aria-current','true');
  b.onclick=()=>{closeDialog(false);if(onDirectorySelect)onDirectorySelect(i);};
  list.appendChild(b);
 });
}
$('directory-open').onclick=()=>{renderDirectory();showDialog('directory-modal',$('directory-open'));};
function publicUrl(raw){
 try{
  let u=new URL(raw.trim());
  if(u.protocol!=='https:'||u.username||u.password)return null;
  const host=u.hostname.toLowerCase();
  if(host==='localhost'||host==='127.0.0.1'||host==='[::1]'||/^127\.|^10\.|^192\.168\.|^172\.(1[6-9]|2[0-9]|3[01])\./.test(host)||host.endsWith('.local')||!host.includes('.'))return null;
  u.searchParams.delete('guest');u.searchParams.delete('mode');u.hash='';return u;
 }catch(e){return null;}
}
let shareLink='';
function updateShare(){
 let base=publicUrl($('share-url').value),a=$('whatsapp-link');
 if(!base){shareLink='';a.removeAttribute('href');a.setAttribute('aria-disabled','true');$('copy-invitation').disabled=true;$('share-note').textContent='Host the HTML first, then enter its public HTTPS link here.';return;}
 shareLink=base.href;
 let message='You are warmly invited to the Ambaliya Family wedding celebrations, 20–25 February 2027. Explore our wedding palace and invitations: '+shareLink;
 a.href='https://wa.me/?text='+encodeURIComponent(message);a.setAttribute('aria-disabled','false');$('copy-invitation').disabled=false;
 $('share-note').textContent='Share this invitation with your family and friends.';
}
$('share-open').onclick=()=>{
 if(!$('share-url').value){let base=publicUrl(location.href);if(base)$('share-url').value=base.href;}
 updateShare();showDialog('share-modal',$('share-open'));
};
$('share-url').addEventListener('input',updateShare);
$('copy-invitation').onclick=async()=>{
 if(!shareLink)return;
 try{await navigator.clipboard.writeText(shareLink);$('share-note').textContent='Invitation link copied.';}
 catch(e){$('share-note').textContent='Copy this link manually: '+shareLink;}
};
$('whatsapp-link').addEventListener('click',e=>{if(!shareLink)e.preventDefault();});

const assets=window.PALACE_ASSETS||{};let soundEnabled=true,doorSound=null,transitionSound=null;
function makeAudio(src,volume,loop=false){if(!src)return null;try{let a=new Audio(src);a.loop=loop;a.volume=volume;a.preload='metadata';return a;}catch(e){return null;}}
doorSound=makeAudio(assets.door,.55);transitionSound=makeAudio(assets.transition,.36);
function soundUpdate(){let btn=$('sound');btn.textContent=soundEnabled?'Sound on':'Sound off';btn.setAttribute('aria-pressed',String(soundEnabled));}
function playAudio(a){if(!a)return;try{const result=a.play();if(result&&typeof result.catch==='function')result.catch(()=>{});}catch(e){}}
function playClip(a){if(!soundEnabled||!a)return;try{a.currentTime=0;playAudio(a);}catch(e){}}
$('sound').onclick=()=>{soundEnabled=!soundEnabled;soundUpdate();if(!soundEnabled){[doorSound,transitionSound].forEach(a=>{if(a)a.pause()});}};
soundUpdate();document.addEventListener('visibilitychange',()=>{if(document.hidden){[doorSound,transitionSound].forEach(a=>{if(a)a.pause()});}});
// Progressive enhancement: the invitation is readable before JS or WebGL starts.
let renderMode='static',gl=null,soft=false,cpu=null,liteIndex=-1,liteChanging=false,liteTimer=null;
function revealInteractive(){document.documentElement.classList.add('palace-ready');$('static-view').hidden=true;$('experience').hidden=false;}
function fallback(){renderMode='static';$('experience').hidden=true;$('static-view').hidden=false;document.documentElement.classList.remove('palace-ready');}
function venueLink(e){return e.venue==='Nityanand Farm'||e.venue==='Jalaram ni Vadi'?'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(e.venue+' Surat Gujarat'):'';}
function liteArrive(i,transition=true){
 if(renderMode!=='lite'||i<0||i>=events.length)return;
 liteIndex=i;activeDirectory=i;liteChanging=false;
 const e=events[i],card=$('lite-card'),photo=$('lite-photo');
 $('intro').hidden=true;$('intro').classList.remove('leave');$('finale').hidden=true;$('controls').hidden=false;$('map').hidden=false;$('directory-open').disabled=false;$('controls').classList.remove('moving');$('center').hidden=true;
 card.style.setProperty('--card-theme',e.color[0]);card.style.setProperty('--card-accent',e.color[1]);card.hidden=false;
 $('lite-title').textContent=e.title;$('lite-date').textContent=e.date;$('lite-time').textContent=e.time;$('lite-venue').textContent=e.venue;$('lite-note').textContent=e.note;
 let src=i===5?assets.romilPhoto:i===7?assets.vaibhaviPhoto:'';
 photo.hidden=!src;if(src){photo.alt=e.title;photo.onerror=()=>{photo.hidden=true;};photo.src=src;}else{photo.removeAttribute('src');photo.alt='';}
 if(transition&&!reduced){card.style.animation='none';void card.offsetWidth;card.style.animation='';}
 $('status').textContent=e.title;$('event-details').textContent=e.date+', '+e.time+', '+e.venue;$('count').textContent=String(i+1).padStart(2,'0')+' / '+String(events.length).padStart(2,'0');$('fill').style.width=(i+1)/events.length*100+'%';$('prev').disabled=i===0;$('next').disabled=false;$('next').textContent=i===events.length-1?'Grand finale':'Next';$('themeGlow').style.setProperty('--glow',e.color[1]);
 let link=venueLink(e);$('venue').hidden=!link;if(link)$('venue').href=link;
 document.querySelectorAll('[data-bay]').forEach(el=>el.classList.toggle('active',Number(el.dataset.bay)-1===i));
}
function liteGo(i){
 if(liteChanging)return;
 if(liteIndex<0){liteChanging=true;playClip(doorSound);$('enter').disabled=true;$('directory-open').disabled=true;$('intro').classList.add('leave');$('lite-doors').classList.add('opened');liteTimer=setTimeout(()=>liteArrive(i),reduced?10:680);}
 else{playClip(transitionSound);liteArrive(i);}
}
function liteReset(){
 clearTimeout(liteTimer);liteIndex=-1;activeDirectory=-1;liteChanging=false;$('lite-card').hidden=true;$('intro').hidden=false;$('intro').classList.remove('leave');$('enter').disabled=false;$('directory-open').disabled=false;$('controls').hidden=true;$('map').hidden=true;$('finale').hidden=true;$('petals').innerHTML='';$('lite-doors').classList.remove('opened');$('themeGlow').style.setProperty('--glow','transparent');
 document.querySelectorAll('[data-bay]').forEach(el=>el.classList.remove('active','visited'));
}
function liteFinale(){
 $('lite-card').hidden=true;$('controls').hidden=true;$('map').hidden=true;$('finale').hidden=false;
 activeDirectory=-1;liteIndex=-1;$('directory-open').disabled=false;playClip(transitionSound);
}
function activateLite(i=-1){
 try{
 renderMode='lite';revealInteractive();canvas.hidden=true;$('lite-stage').hidden=false;
 $('lite-switch').textContent='Lite view on';$('lite-switch').disabled=true;
 if(assets.wall)$('lite-stage').style.setProperty('--lite-bg','url("'+assets.wall+'")');
 document.querySelector('.look-tip').textContent='Lightweight view';
 $('enter').onclick=()=>liteGo(0);$('next').onclick=()=>{if(liteIndex===events.length-1)liteFinale();else liteGo(liteIndex+1);};$('prev').onclick=()=>{if(liteIndex>0)liteGo(liteIndex-1);};$('restart').onclick=liteReset;
 onDirectorySelect=n=>{if(!$('finale').hidden)liteReset();liteGo(n);};liteReset();
 if(i>=0){$('lite-doors').classList.add('opened');liteArrive(i,false);}
 }catch(e){console.error(e);fallback();}
}
function boot(){
 let forceLite=false;try{forceLite=new URLSearchParams(location.search).get('mode')==='lite';}catch(e){}
 if(forceLite){activateLite();return;}
 try{gl=canvas.getContext('webgl',{alpha:false,antialias:!mobileDevice,powerPreference:'low-power',preserveDrawingBuffer:false});}catch(e){gl=null;}
 soft=!gl;
 if(soft&&mobileDevice){activateLite();return;}
 try{cpu=soft?canvas.getContext('2d',{alpha:false}):null;}catch(e){cpu=null;}
 if(!gl&&!cpu){activateLite();return;}
 try{renderMode='3d';init();revealInteractive();}catch(e){console.warn('3D unavailable; using lightweight view',e);activateLite();}
}
boot();
function init(){
const PI=Math.PI, TAU=PI*2, rad=d=>d*PI/180, clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), lerp=(a,b,t)=>a+(b-a)*t, ease=t=>t*t*(3-2*t), angle=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;
const hex=s=>[parseInt(s.slice(1,3),16)/255,parseInt(s.slice(3,5),16)/255,parseInt(s.slice(5,7),16)/255];
function shader(type,src){let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
let program,at,un;if(!soft){program=gl.createProgram();
gl.attachShader(program,shader(gl.VERTEX_SHADER,`attribute vec3 aPosition; attribute vec3 aNormal; attribute vec3 aColor; attribute vec2 aUV; uniform mat4 uVP; uniform mat4 uModel; varying vec3 vColor; varying vec3 vNormal; varying vec3 vWorld; varying vec2 vUV; void main(){vec4 p=uModel*vec4(aPosition,1.);vWorld=p.xyz;vNormal=mat3(uModel)*aNormal;vColor=aColor;vUV=aUV;gl_Position=uVP*p;}`));
gl.attachShader(program,shader(gl.FRAGMENT_SHADER,`precision mediump float;varying vec3 vColor;varying vec3 vNormal;varying vec3 vWorld;varying vec2 vUV;uniform sampler2D uTex;uniform int uMode;uniform vec3 uEye;void main(){vec3 base=vColor;if(uMode==1){vec4 c=texture2D(uTex,vUV);if(c.a<.25)discard;gl_FragColor=vec4(c.rgb,1.);return;}vec3 n=normalize(vNormal);float d=max(dot(n,normalize(vec3(-0.4,1.,0.5))),0.);float fill=max(dot(n,normalize(vec3(0.7,0.3,-0.7))),0.);float warmth=0.12+0.08*cos(vWorld.x*1.3+vWorld.z*0.8);float grain=0.025*sin(vWorld.x*39.+vWorld.z*44.+vWorld.y*25.);vec3 lit=base*(0.65+0.32*d+0.16*fill+warmth+grain);float haze=smoothstep(15.,44.,distance(uEye,vWorld));gl_FragColor=vec4(mix(lit,vec3(.11,.075,.065),haze*.48),1.);}`));
gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
at={p:gl.getAttribLocation(program,'aPosition'),n:gl.getAttribLocation(program,'aNormal'),c:gl.getAttribLocation(program,'aColor'),uv:gl.getAttribLocation(program,'aUV')};
un={vp:gl.getUniformLocation(program,'uVP'),model:gl.getUniformLocation(program,'uModel'),mode:gl.getUniformLocation(program,'uMode'),eye:gl.getUniformLocation(program,'uEye'),tex:gl.getUniformLocation(program,'uTex')};
gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(.055,.045,.075,1);}
const ident=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
const model=(x,y,z,a=0)=>new Float32Array([Math.cos(a),0,-Math.sin(a),0,0,1,0,0,Math.sin(a),0,Math.cos(a),0,x,y,z,1]);
function mul(a,b){let c=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)c[i*4+j]+=a[k*4+j]*b[i*4+k];return c;}
function perspective(fov,aspect){let f=1/Math.tan(fov/2),n=.065,far=100;return new Float32Array([f/aspect,0,0,0,0,f,0,0,0,0,(far+n)/(n-far),-1,0,0,2*far*n/(n-far),0]);}
const norm=v=>{let l=Math.hypot(...v)||1;return v.map(x=>x/l)};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
function view(eye,yaw,pitch){let f=[Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)],z=f.map(x=>-x),x=norm(cross([0,1,0],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1]);}
let data=[];
function vertex(p,n,c,uv=[0,0]){data.push(...p,...n,...c,...uv)}
function quad(a,b,c,d,col,normal){const n=normal||norm(cross(b.map((v,i)=>v-a[i]),c.map((v,i)=>v-a[i])));vertex(a,n,col,[0,0]);vertex(b,n,col,[1,0]);vertex(c,n,col,[1,1]);vertex(a,n,col,[0,0]);vertex(c,n,col,[1,1]);vertex(d,n,col,[0,1]);}
function box(x,y,z,w,h,d,color){const c=Array.isArray(color)?color:hex(color),X=w/2,Y=h/2,Z=d/2,a=[x-X,y-Y,z-Z],b=[x+X,y-Y,z-Z],q=[x+X,y+Y,z-Z],r=[x-X,y+Y,z-Z],e=[x-X,y-Y,z+Z],f=[x+X,y-Y,z+Z],g=[x+X,y+Y,z+Z],i=[x-X,y+Y,z+Z];quad(e,f,g,i,c,[0,0,1]);quad(b,a,r,q,c,[0,0,-1]);quad(a,e,i,r,c,[-1,0,0]);quad(f,b,q,g,c,[1,0,0]);quad(r,i,g,q,c,[0,1,0]);quad(a,b,f,e,c,[0,-1,0]);}
function cylinder(x,y,z,r1,r2,h,col,n=12){let c=hex(col),lo=y-h/2,hi=y+h/2;for(let j=0;j<n;j++){let a=j*TAU/n,b=(j+1)*TAU/n;let p=[x+r1*Math.cos(a),lo,z+r1*Math.sin(a)],q=[x+r1*Math.cos(b),lo,z+r1*Math.sin(b)],r=[x+r2*Math.cos(b),hi,z+r2*Math.sin(b)],s=[x+r2*Math.cos(a),hi,z+r2*Math.sin(a)];quad(p,q,r,s,c,[Math.cos((a+b)/2),0,Math.sin((a+b)/2)]);}}
function arch(cx,cy,cz,r,t,depth,rotation,col){let c=hex(col);const point=(a,r,z)=>[cx+Math.cos(rotation)*Math.cos(a)*r+Math.sin(rotation)*z,cy+Math.sin(a)*r,cz-Math.sin(rotation)*Math.cos(a)*r+Math.cos(rotation)*z];for(let j=0;j<24;j++){let a=j*PI/24,b=(j+1)*PI/24;let q=[point(a,r,depth/2),point(b,r,depth/2),point(b,r+t,depth/2),point(a,r+t,depth/2)];quad(...q,c);quad(point(b,r,-depth/2),point(a,r,-depth/2),point(a,r+t,-depth/2),point(b,r+t,-depth/2),c);quad(point(a,r,-depth/2),point(b,r,-depth/2),point(b,r,depth/2),point(a,r,depth/2),c);quad(point(b,r+t,-depth/2),point(a,r+t,-depth/2),point(a,r+t,depth/2),point(b,r+t,depth/2),c);}}
function disk(x,y,z,r,col,n=20){let c=hex(col);for(let i=0;i<n;i++){let a=i*TAU/n,b=(i+1)*TAU/n;vertex([x,y,z],[0,1,0],c);vertex([x+r*Math.cos(a),y,z+r*Math.sin(a)],[0,1,0],c);vertex([x+r*Math.cos(b),y,z+r*Math.sin(b)],[0,1,0],c);}}
function ellipsoid(x,y,z,rx,ry,rz,col,segments=10,rings=6){let c=hex(col),pt=(a,b)=>[x+rx*Math.sin(a)*Math.cos(b),y+ry*Math.cos(a),z+rz*Math.sin(a)*Math.sin(b)];for(let i=0;i<rings;i++){let a=i*PI/rings,b=(i+1)*PI/rings;for(let j=0;j<segments;j++){let u=j*TAU/segments,v=(j+1)*TAU/segments;let n=norm([Math.sin((a+b)/2)*Math.cos((u+v)/2),Math.cos((a+b)/2),Math.sin((a+b)/2)*Math.sin((u+v)/2)]);quad(pt(a,u),pt(b,u),pt(b,v),pt(a,v),c,n);}}}
function flower(x,y,z,c,r=.11){ellipsoid(x,y,z,r,r*.55,r,c,5,2);ellipsoid(x,y+.045,z,r*.38,r*.4,r*.38,'#ffd98a',4,2);}
function mesh(){if(soft){let m={data:new Float32Array(data),count:data.length/11};data=[];return m;}let v=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,v);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);let m={buffer:v,count:data.length/11};data=[];return m;}
function draw(m,mat=ident,mode=0,tex=null){if(soft){softDraw(m,mat,mode,tex);return;}gl.bindBuffer(gl.ARRAY_BUFFER,m.buffer);let stride=44;for(const [a,size,off] of [[at.p,3,0],[at.n,3,12],[at.c,3,24],[at.uv,2,36]]){gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,size,gl.FLOAT,false,stride,off);}gl.uniformMatrix4fv(un.model,false,mat);gl.uniform1i(un.mode,mode);if(tex){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniform1i(un.tex,0);}gl.drawArrays(gl.TRIANGLES,0,m.count);}
// Software 3D rasterizer: an offline fallback using the same geometry and camera.
// Flat shaded triangles are clipped to the near plane and depth-sorted.
let softVP,softEye,faces=[];
function transform(m,x,y,z){return [m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14],m[3]*x+m[7]*y+m[11]*z+m[15]]}
function softBegin(vp,eye){softVP=vp;softEye=eye;faces=[];cpu.fillStyle='#18151e';cpu.fillRect(0,0,canvas.width,canvas.height);}
function softDraw(m,mat,mode,tex){let d=m.data,combined=mul(softVP,mat);
 if(mode&&tex){let world=transform(mat,0,0,0);let n=[mat[8],mat[9],mat[10]],delta=softEye.map((v,i)=>v-world[i]);if(dot(n,delta)<=0)return;
 let corners=(m.corners||[[-1.68,-1.26,0,0],[1.68,-1.26,1,0],[1.68,1.26,1,1],[-1.68,1.26,0,1]]).map(q=>{let p=transform(combined,q[0],q[1],0);return [p[0],p[1],p[3],q[2],q[3]]});if(corners.some(p=>p[2]<.075))return;
 let pts=corners.map(p=>[(p[0]/p[2]+1)*canvas.width*.5,(1-p[1]/p[2])*canvas.height*.5,p[2],p[3],p[4]]);
 if(pts.every(p=>p[0]<0)||pts.every(p=>p[1]<0)||pts.every(p=>p[0]>canvas.width)||pts.every(p=>p[1]>canvas.height))return;
 faces.push({pts,depth:pts.reduce((a,p)=>a+p[2],0)/pts.length,color:'#211317',tex,layer:m.layer??1,transparent:m.transparent});return;
 }
 for(let j=0;j<d.length;j+=33){
 let x=d[j],y=d[j+1],z=d[j+2],world=transform(mat,x,y,z),nx=mat[0]*d[j+3]+mat[4]*d[j+4]+mat[8]*d[j+5],ny=mat[1]*d[j+3]+mat[5]*d[j+4]+mat[9]*d[j+5],nz=mat[2]*d[j+3]+mat[6]*d[j+4]+mat[10]*d[j+5];
 if(nx*(softEye[0]-world[0])+ny*(softEye[1]-world[1])+nz*(softEye[2]-world[2])<=0)continue;
 let poly=[];for(let k=0;k<3;k++){let q=j+k*11,p=transform(combined,d[q],d[q+1],d[q+2]);poly.push([p[0],p[1],p[3],d[q+9],d[q+10]]);}
 let clipped=[];for(let k=0;k<poly.length;k++){let a=poly[k],b=poly[(k+1)%poly.length],aIn=a[2]>.075,bIn=b[2]>.075;if(aIn)clipped.push(a);if(aIn!==bIn){let t=(.075-a[2])/(b[2]-a[2]);clipped.push(a.map((v,l)=>lerp(v,b[l],t)));}}if(clipped.length<3)continue;
 let pts=clipped.map(p=>[(p[0]/p[2]+1)*canvas.width*.5,(1-p[1]/p[2])*canvas.height*.5,p[2],p[3],p[4]]);
 if(pts.every(p=>p[0]<0)||pts.every(p=>p[1]<0)||pts.every(p=>p[0]>canvas.width)||pts.every(p=>p[1]>canvas.height))continue;
 let shade=.74+.32*Math.max(0,nx*-.34+ny*.85+nz*.42)+.12*Math.max(0,nx*.7+ny*.3-nz*.7);
 let color='rgb('+[d[j+6],d[j+7],d[j+8]].map(v=>Math.round(clamp(v*shade,0,1)*255)).join(',')+')';
 faces.push({pts,depth:pts.reduce((a,p)=>a+p[2],0)/pts.length,color,tex:mode?tex:null,layer:m.layer??(ny>.8&&world[1]<.11?0:((m===scenery&&(Math.abs(world[0])>11.35||Math.abs(world[2])>8.30)&&world[1]>.11)?.5:1)),height:world[1]});
 }}
function path(pts){cpu.beginPath();cpu.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)cpu.lineTo(pts[i][0],pts[i][1]);cpu.closePath();}
function textureTri(a,b,c,tex){let u0=a[3]*tex.width,v0=(1-a[4])*tex.height,u1=b[3]*tex.width,v1=(1-b[4])*tex.height,u2=c[3]*tex.width,v2=(1-c[4])*tex.height;let det=(u1-u0)*(v2-v0)-(u2-u0)*(v1-v0);if(Math.abs(det)<.00001)return;let A=((b[0]-a[0])*(v2-v0)-(c[0]-a[0])*(v1-v0))/det,C=((c[0]-a[0])*(u1-u0)-(b[0]-a[0])*(u2-u0))/det,B=((b[1]-a[1])*(v2-v0)-(c[1]-a[1])*(v1-v0))/det,D=((c[1]-a[1])*(u1-u0)-(b[1]-a[1])*(u2-u0))/det;cpu.save();let mx=(a[0]+b[0]+c[0])/3,my=(a[1]+b[1]+c[1])/3;path([a,b,c].map(p=>{let d=Math.hypot(p[0]-mx,p[1]-my)||1;return [p[0]+(p[0]-mx)/d*.9,p[1]+(p[1]-my)/d*.9]}));cpu.clip();cpu.transform(A,B,C,D,a[0]-A*u0-C*v0,a[1]-B*u0-D*v0);cpu.drawImage(tex,0,0);cpu.restore();}
function softEnd(){faces.sort((a,b)=>a.layer-b.layer||(a.layer===0?(a.height-b.height||b.depth-a.depth):b.depth-a.depth));for(let f of faces){if(f.tex){if(!f.transparent){path(f.pts);cpu.fillStyle=f.color;cpu.fill();}for(let i=1;i<f.pts.length-1;i++)textureTri(f.pts[0],f.pts[i],f.pts[i+1],f.tex);}else{path(f.pts);cpu.fillStyle=f.color;cpu.fill();cpu.strokeStyle=f.color;cpu.lineWidth=.65;cpu.stroke();}}}
const sand='#d7c2a1',light='#fff0ce',gold='#cba04c',dark='#79563c',plaster='#d0b99b';
// Continuous perimeter hallway and central entrance aisle.
box(0,-.18,0,24.5,.32,18.5,'#ab8f70');box(0,-.18,13,11,.32,8,'#8d7259');
for(let x=-12;x<12;x++)for(let z=-9;z<9;z++){let ring=Math.abs(x+.5)>7||Math.abs(z+.5)>4.5;let shade=ring?((x+z)%2===0?'#ede4d2':'#ded0b7'):((x+z)%2===0?'#d4c7b0':'#e1d7c0');quad([x+.01,.012,z+.01],[x+.01,.012,z+.99],[x+.99,.012,z+.99],[x+.99,.012,z+.01],hex(shade),[0,1,0]);}
box(0,.028,5.65,2.8,.035,6.7,'#6e2330');box(0,.028,-5.65,2.8,.035,6.7,'#6e2330');box(0,.028,12.7,2.8,.035,7.8,'#6e2330');
for(let z=-8.5;z<=16;z+=1.25){if(Math.abs(z)<2.15)continue;for(let x of [-1.31,1.31])box(x,.05,z,.055,.025,.97,gold);}
function strip(x,z,w,d){box(x,.035,z,w,.035,d,'#6a2330');}
strip(0,-6,22,1.45);strip(0,6,22,1.45);strip(-9,0,1.45,12);strip(9,0,1.45,12);
// Outer stone shell, entry gap in south wall.
box(0,2.6,-9.25,24.6,5.2,.48,plaster);
box(-12.25,2.6,0,.48,5.2,18.6,plaster);box(12.25,2.6,0,.48,5.2,18.6,plaster);
box(-7.05,2.6,9.25,10.4,5.2,.48,plaster);box(7.05,2.6,9.25,10.4,5.2,.48,plaster);
box(0,4.65,9.25,3.7,1.1,.48,sand);
for(let z of [-9,9]){box(0,.22,z,24.4,.36,.24,dark);box(0,4.94,z,24.7,.28,.55,light);box(0,4.58,z,24.4,.10,.42,gold);}
for(let x of [-12,12]){box(x,.22,0,.24,.36,18.6,dark);box(x,4.94,0,.55,.28,18.7,light);box(x,4.58,0,.42,.10,18.6,gold);}
// Remove physical threshold obstruction from entry: trim is low, camera walks above.
function column(x,z){box(x,.15,z,.68,.3,.68,dark);box(x,.35,z,.56,.12,.56,light);cylinder(x,2.1,z,.22,.19,3.4,sand,12);for(let y of [.48,.63,3.65,3.82])cylinder(x,y,z,.27,.27,.12,gold,12);box(x,3.94,z,.61,.22,.61,light);box(x,4.11,z,.72,.12,.72,gold);for(let i=0;i<6;i++){let a=i*TAU/6;let xx=x+.213*Math.cos(a),zz=z+.213*Math.sin(a);box(xx,2.1,zz,.025,2.92,.025,'#e6ce9c');}}
// Inside pillars separate 9 sections and support archways.
const innerX=[-7.3,-3.3,3.3,7.3];
for(let z of [-4.6,4.6])for(let x of innerX)column(x,z);
for(let x of [-7.3,7.3])column(x,0);
for(let z of [-4.6,4.6]){for(let j=0;j<innerX.length-1;j++){let l=innerX[j],r=innerX[j+1];if(z===4.6&&j===1)continue;arch((l+r)/2,3.02,z,(r-l)/2-.16,.20,.32,0,light);}}
for(let x of [-7.3,7.3])for(let z of [-2.3,2.3])arch(x,2.92,z,2.1,.18,.32,PI/2,light);
// Ceiling band above perimeter. The royal dome closes the central courtyard below.
box(0,5.05,-7,24.6,.25,4.65,'#795940');box(0,5.05,7,24.6,.25,4.65,'#795940');box(-9.85,5.05,0,4.8,.25,9.5,'#795940');box(9.85,5.05,0,4.8,.25,9.5,'#795940');
for(let x=-10;x<=10;x+=2)for(let z of [-7,7])box(x,4.87,z,.10,.13,4.3,gold);
for(let z=-4;z<=4;z+=2)for(let x of [-9.85,9.85])box(x,4.87,z,4.5,.13,.1,gold);
// Entrance arch on the facade, gold trim, and decorative finials.
for(let x of [-2.1,2.1]){column(x,9.54);box(x,4.55,9.53,.66,.7,.7,light);}
arch(0,2.72,9.54,1.83,.28,.56,0,light);arch(0,2.72,9.84,1.82,.07,.12,0,gold);
for(let x of [-8,-4.8,4.8,8]){box(x,2.4,9.53,2.38,3.78,.16,dark);box(x,2.4,9.65,2.18,3.55,.12,sand);box(x,2.28,9.74,1.78,2.86,.10,'#8c6748');arch(x,3.12,9.75,.9,.12,.18,0,light);for(let xx of [x-.91,x+.91]){box(xx,1.85,9.81,.08,2.55,.10,gold);}for(let yy of [1.08,1.68,2.28]){box(x,yy,9.82,1.64,.055,.10,gold);}for(let xx of [x-.57,x,x+.57])box(xx,1.85,9.82,.04,2.56,.09,gold);}
for(let x of [-10,-7,-4,4,7,10]){box(x,5.38,9.2,.44,.45,.44,light);cylinder(x,5.76,9.2,.19,.03,.35,gold);}
const bays=[
{x:0,z:-8.87,yaw:0,s:9},{x:-6.5,z:-8.87,yaw:0,s:2.5},{x:6.5,z:-8.87,yaw:0,s:15.5},
{x:-11.86,z:-3.4,yaw:PI/2,s:57.4},{x:-11.86,z:3.4,yaw:PI/2,s:50.6},
{x:11.86,z:-3.4,yaw:-PI/2,s:20.6},{x:11.86,z:3.4,yaw:-PI/2,s:27.4},
{x:-5.8,z:8.98,yaw:PI,s:44.8},{x:5.8,z:8.98,yaw:PI,s:33.2}
];
// Each bay has an ornamental backing, two sconces, and a floating invitation.
function local(b,x,y,z){return [b.x+Math.cos(b.yaw)*x+Math.sin(b.yaw)*z,y,b.z-Math.sin(b.yaw)*x+Math.cos(b.yaw)*z]}
function bayBox(b,x,y,z,w,h,d,col){let p=local(b,x,y,z);if(Math.abs(Math.cos(b.yaw))<.1)box(...p,d,h,w,col);else box(...p,w,h,d,col);}
bays.forEach((b,i)=>{
 let theme=events[i].color;
 bayBox(b,0,2.45,-.025,4.05,4.35,.12,dark);bayBox(b,0,2.45,.046,3.88,4.18,.095,sand);
 bayBox(b,0,2.45,.11,3.62,3.95,.06,theme[0]);arch(b.x,3.08,b.z,1.74,.13,.18,b.yaw,gold);
 // Marigold garlands, folded velvet drapes and warm gold sconces in each bay.
 for(let side of [-1,1]){
  for(let j=0;j<5;j++){let x=side*(1.84+j*.095);bayBox(b,x,2.57,.26+.04*(j%2),.11,3.45,.13,theme[0]);}
  bayBox(b,side*1.95,2.57,.46,.45,.09,.15,gold);
  let p=local(b,side*2.05,2.21,.47);cylinder(p[0],2.23,p[2],.16,.20,.08,gold);ellipsoid(p[0],2.37,p[2],.07,.16,.07,'#fff0a0',6,4);
  for(let j=0;j<5;j++){let q=local(b,side*2.12,3.88-j*.19,.43);flower(...q,theme[1],.12);}
 }
 for(let j=0;j<=14;j++){let x=-1.93+j*3.86/14,y=4.26-.42*Math.sin(j*PI/14),q=local(b,x,y,.34);flower(...q,j%3===0?'#ffdc8e':theme[1],.10);}
 // Low floral pots and theme lighting color accent on the floor.
 for(let side of [-1,1]){let q=local(b,side*2.1,.38,.53);cylinder(q[0],.32,q[2],.19,.28,.53,gold);for(let k=0;k<5;k++){let a=k*TAU/5;flower(q[0]+.15*Math.cos(a),.66,q[2]+.15*Math.sin(a),theme[1],.12);}}
});
// Central architectural shrine and lotus platform. The camera never crosses this radius.
cylinder(0,.12,0,2.05,2.05,.24,'#9b805f',24);disk(0,.245,0,2.05,'#eadcc2',32);
cylinder(0,.35,0,1.74,1.74,.22,gold,24);disk(0,.465,0,1.74,'#e8c786',24);
cylinder(0,.59,0,1.37,1.42,.24,'#963b42',24);disk(0,.72,0,1.42,'#d5ae67',24);
for(let j=0;j<12;j++){let a=j*TAU/12;ellipsoid(1.26*Math.cos(a),.76,1.26*Math.sin(a),.27,.20,.27,'#bf8b3e',8,4)}
for(let j=0;j<8;j++){let a=j*TAU/8;let x=1.82*Math.cos(a),z=1.82*Math.sin(a);cylinder(x,.30,z,.11,.16,.09,gold,8);ellipsoid(x,.44,z,.055,.12,.055,'#ffef9a',6,4);}
for(let x of [-1.18,1.18]){column(x,-.65);}
arch(0,2.7,-.65,1.02,.16,.3,0,gold);arch(0,2.7,-.45,1.02,.05,.1,0,light);
// Golden sculpted Ganesha: seated lotus posture, crown, elephant head, ears, curved trunk, four arms.
const g1='#d5a44e',g2='#f0cc75',g3='#9e682d',red='#9b3547';
ellipsoid(-.48,.93,.10,.51,.23,.45,g1,12,7);ellipsoid(.48,.93,.10,.51,.23,.45,g1,12,7);
ellipsoid(0,1.38,.05,.58,.67,.42,g1,14,9);ellipsoid(0,1.23,.38,.44,.40,.18,g2,12,7);
ellipsoid(-.67,1.64,.02,.23,.43,.22,g1,10,6);ellipsoid(.67,1.64,.02,.23,.43,.22,g1,10,6);
ellipsoid(-.84,1.95,.12,.15,.30,.13,g2,9,5);ellipsoid(.84,1.95,.12,.15,.30,.13,g2,9,5);
ellipsoid(-.42,1.38,.41,.24,.26,.20,g2,10,6);ellipsoid(.43,1.39,.42,.23,.26,.20,g2,10,6);
ellipsoid(-.63,1.45,.55,.13,.18,.07,g2,8,5);ellipsoid(.64,1.27,.55,.16,.13,.11,g2,8,5);
ellipsoid(0,2.09,.12,.44,.43,.36,g2,14,8);
ellipsoid(-.41,2.07,.11,.22,.33,.15,g1,11,7);ellipsoid(.41,2.07,.11,.22,.33,.15,g1,11,7);
ellipsoid(-.48,2.07,.22,.12,.24,.045,g3,8,5);ellipsoid(.48,2.07,.22,.12,.24,.045,g3,8,5);
for(let j=0;j<7;j++){let t=j/6;ellipsoid(.22*t*t,1.99-.50*t,.39+.17*Math.sin(t*PI/1.5),.125-.038*t,.14,.13,g2,9,5)}
ellipsoid(-.18,2.14,.43,.036,.043,.035,'#43251b',7,4);ellipsoid(.18,2.14,.43,.036,.043,.035,'#43251b',7,4);
ellipsoid(0,2.28,.43,.036,.07,.023,red,6,4);
for(let j=0;j<4;j++)cylinder(0,2.49+j*.095,.12,.32-j*.058,.29-j*.064,.12,j%2?g1:g2,12);
ellipsoid(0,2.86,.12,.10,.16,.09,g2,10,6);ellipsoid(0,2.63,.40,.07,.09,.03,red,8,5);
cylinder(0,1.04,.10,.37,.37,.085,red,14);for(let j=0;j<9;j++){let a=-PI/2+j*PI/8;ellipsoid(.38*Math.sin(a),1.62-.17*Math.cos(a),.38,.05,.06,.04,g2,6,4);}
for(let x of [-.86,.86]){flower(x,2.22,.12,x<0?'#e7a7a8':'#f4cf8b',.14);}
// Two small water fountains beside the shrine leave the traversal route clear.
for(let x of [-3.3,3.3]){cylinder(x,.13,0,.64,.70,.26,'#bd9d70',18);disk(x,.265,0,.61,'#78b6bc',18);cylinder(x,.41,0,.12,.12,.3,gold,10);ellipsoid(x,.60,0,.13,.12,.13,'#f8d695',8,5);for(let j=0;j<6;j++){let a=j*TAU/6;ellipsoid(x+.26*Math.cos(a),.36,.26*Math.sin(a),.04,.11,.04,'#a2e0e5',6,4);}}
// Brass chandeliers suspended above each wing.
for(let p of [[0,-6.9],[-9.3,0],[9.3,0],[0,6.9]]){let x=p[0],z=p[1];cylinder(x,4.63,z,.04,.04,.53,gold,8);cylinder(x,4.22,z,.36,.44,.12,gold,14);for(let j=0;j<8;j++){let a=j*TAU/8,xx=x+.38*Math.cos(a),zz=z+.38*Math.sin(a);ellipsoid(xx,4.12,zz,.07,.15,.07,'#ffdfa0',6,4);}}
const scenery=mesh();
// Royal palace dome: a continuous 3D vaulted ceiling, not a background image.
const domeRX=7.48,domeRZ=4.70,domeBase=5.06,domeRise=3.55;
const domePt=(a,t,offset=0)=>[(domeRX+offset)*Math.cos(t)*Math.cos(a),domeBase+(domeRise+offset)*Math.sin(t),(domeRZ+offset)*Math.cos(t)*Math.sin(a)];
function domeNormal(a,t,inside=true){let k=inside?-1:1;return norm([k*Math.cos(t)*Math.cos(a)/domeRX,k*Math.sin(t)/domeRise,k*Math.cos(t)*Math.sin(a)/domeRZ]);}
const sectors=16;
const bands=[0,.035,.08,.13,.24,.37,.51,.65,.79,.94,1.06,1.16,1.25,1.34,1.43,PI/2];
function domeShell(inside){
  const offset=inside?0:.14;
  for(let j=0;j<sectors;j++){
    let a=j*TAU/sectors,step=TAU/sectors;
    // Thin gilded flutes separate sixteen ornamental panels.
    let cuts=[a,a+step*.065,a+step*.31,a+step*.69,a+step*.935,a+step];
    for(let i=0;i<bands.length-1;i++){
      let t=bands[i],u=bands[i+1];
      for(let k=0;k<cuts.length-1;k++){
        let l=cuts[k],r=cuts[k+1],rib=k===0||k===cuts.length-2;
        let shade;
        if(inside){
          if(rib)shade=i%2?'#d6a856':'#f2cc80';
          else if(i===0||i===2||i===11||i===13)shade='#d3ae65';
          else if(i===1||i===12)shade='#477c79';
          else if(i===14)shade='#f7dca0';
          else if(i===10)shade=k===2?'#457f7c':'#e4c486';
          else if(i===3||i===9)shade=k===2?'#67918a':'#f1e2c0';
          else shade=(j%2?'#f2e4c7':'#e3d4b4');
        }else shade=rib?'#d5ab58':(i===1||i===11?'#c49d58':(j%2?'#e4cfaa':'#eeddbb'));
        quad(domePt(l,t,offset),domePt(r,t,offset),domePt(r,u,offset),domePt(l,u,offset),hex(shade),domeNormal((l+r)/2,(t+u)/2,inside));
      }
    }
  }
}
domeShell(true);
// Squared-off ivory pendentives close every corner around the oval dome.
const domeEdge=a=>{let c=Math.cos(a),s=Math.sin(a),r=1/Math.max(Math.abs(c)/7.57,Math.abs(s)/4.82);return [r*c,4.94,r*s]};
for(let j=0;j<64;j++){
 let a=j*TAU/64,b=(j+1)*TAU/64,pa=domePt(a,0),pb=domePt(b,0);
 quad(domeEdge(a),domeEdge(b),pb,pa,hex(j%4===0?'#d9b56d':'#e4d1a7'),[0,-1,0]);
 // Low gold cornice and teal frieze along the entire inner ellipse.
 const rim=(a,y,scale)=>[domeRX*scale*Math.cos(a),y,domeRZ*scale*Math.sin(a)];
 quad(rim(a,4.91,1.015),rim(b,4.91,1.015),rim(b,5.02,.995),rim(a,5.02,.995),hex('#e1b965'),domeNormal((a+b)/2,0,true));
 quad(rim(a,5.02,.995),rim(b,5.02,.995),rim(b,5.09,.995),rim(a,5.09,.995),hex('#42716a'),domeNormal((a+b)/2,0,true));
}
const domeInside=mesh();domeInside.layer=.3;
domeShell(false);
cylinder(0,8.68,0,.25,.18,.28,'#c59449',16);
ellipsoid(0,8.91,0,.23,.23,.23,'#dbb65e',12,7);
cylinder(0,9.20,0,.10,.008,.43,'#e7c47d',12);
// A front-facing entry cupola ensures the royal roof is visible from the entrance.
function entryCupola(x,z,rx,rz,h){
 let base=5.13;
 const pt=(a,t)=>[x+rx*Math.cos(t)*Math.cos(a),base+h*Math.sin(t),z+rz*Math.cos(t)*Math.sin(a)];
 for(let j=0;j<48;j++){
  let a=j*TAU/48,b=(j+1)*TAU/48;
  for(let i=0;i<12;i++){
   let t=i*PI/24,u=(i+1)*PI/24,am=(a+b)/2,tm=(t+u)/2;
   let n=norm([Math.cos(tm)*Math.cos(am)/rx,Math.sin(tm)/h,Math.cos(tm)*Math.sin(am)/rz]);
   quad(pt(a,t),pt(b,t),pt(b,u),pt(a,u),hex(j%4===0?'#d4a34c':i===1||i===10?'#c9a356':j%2?'#e8d9b5':'#f0e1c3'),n);
  }
 }
 cylinder(x,base+h+.10,z,.13,.09,.22,'#c9a04e',12);
 ellipsoid(x,base+h+.27,z,.13,.15,.13,'#ebc878',10,6);
 cylinder(x,base+h+.48,z,.06,.009,.30,'#f0d08a',10);
}
entryCupola(0,7.65,2.65,1.58,2.25);
const domeOutside=mesh();domeOutside.layer=.3;
// A regal two-tier chandelier hangs safely above the central shrine.
cylinder(0,7.38,0,.035,.045,2.32,'#aa7d38',10);
ellipsoid(0,6.22,0,.16,.24,.16,'#edcd80',10,6);
for(let tier=0;tier<2;tier++){
 let y=6.02-tier*.42,r=tier===0?.53:.84;
 cylinder(0,y,0,r,r,.095,'#c89c49',24);
 for(let j=0;j<12;j++){let a=j*TAU/12,x=r*Math.cos(a),z=r*Math.sin(a);
  ellipsoid(x,y+.12,z,.065,.14,.065,'#fff0bb',6,4);
  ellipsoid(x,y-.15,z,.056,.125,.056,'#e9d9ac',6,4);
 }
}
ellipsoid(0,5.39,0,.12,.19,.12,'#ffe1a1',8,5);
const domeChandelier=mesh();

// Golden hinged doors are modeled independently.
function makeDoor(side){let sign=side==='left'?1:-1;let x=sign*.89;box(x,2,0,1.78,3.84,.16,'#6f4824');box(x,2,.10,1.66,3.69,.10,gold);box(x,2,.17,1.50,3.51,.06,'#8e5b30');for(let y of [.93,2.4,3.27]){box(x,y,.22,1.36,y===2.4?1.39:.71,.04,'#c0924d');box(x,y,.25,1.22,y===2.4?1.25:.57,.045,'#9d6634');for(let j=-2;j<=2;j++){box(x+j*.22,y,.28,.085,.16,.03,'#dcb373');}}box(sign*1.64,1.93,.3,.15,.28,.12,'#edd48c');return mesh();}
const leftDoor=makeDoor('left'),rightDoor=makeDoor('right');
// Canvas-rendered, individually colored cards. No remote assets/fonts required.
function cardTexture(e,photo){let c=document.createElement('canvas');c.width=mobileDevice?768:1024;c.height=mobileDevice?576:768;let ctx=c.getContext('2d');if(mobileDevice)ctx.scale(.75,.75);let g=ctx.createRadialGradient(512,310,20,512,384,680);g.addColorStop(0,e.color[0]);g.addColorStop(1,'#211317');ctx.fillStyle=g;ctx.fillRect(0,0,1024,768);ctx.strokeStyle='#dbb46a';ctx.lineWidth=7;ctx.strokeRect(22,22,980,724);ctx.lineWidth=2;ctx.strokeRect(39,39,946,690);// Decorative golden filigree leaves frame the readable invitation.
ctx.save();ctx.strokeStyle='rgba(239,193,118,.63)';ctx.lineWidth=2;
for(let side of [-1,1]){ctx.save();ctx.translate(side<0?75:949,0);ctx.scale(-side,1);for(let j=0;j<5;j++){let y=112+j*135;ctx.beginPath();ctx.ellipse(0,y,20,38,-.5,0,TAU);ctx.stroke();ctx.beginPath();ctx.ellipse(15,y+20,17,30,.65,0,TAU);ctx.stroke();}ctx.restore();}
for(let x of [60,964])for(let y of [62,706]){ctx.beginPath();ctx.arc(x,y,14,0,TAU);ctx.stroke();}
ctx.restore();
if(photo){
 // Full portrait panel: preserve both faces and original composition, without circle cropping.
 const iw=photo.naturalWidth,ih=photo.naturalHeight,x=260,y=376,scale=Math.min(365/iw,600/ih),w=iw*scale,h=ih*scale,px=x-w/2,py=y-h/2;
 ctx.fillStyle='#20161a';ctx.fillRect(px-10,py-10,w+20,h+20);
 ctx.strokeStyle='#dfb875';ctx.lineWidth=5;ctx.strokeRect(px-9,py-9,w+18,h+18);
 ctx.drawImage(photo,px,py,w,h);
 ctx.strokeStyle='#f5daa2';ctx.lineWidth=2;ctx.strokeRect(px-2,py-2,w+4,h+4);
 // The invitation details keep their own column, never cover the photo.
 const cx=708;
 ctx.textAlign='center';ctx.fillStyle='#f4d49a';ctx.font='46px Georgia';ctx.fillText('❦',cx,106);
 ctx.font='600 25px Arial';ctx.fillText('AMBALIYA FAMILY',cx,158);
 let names=e.title.split(' & ');
 ctx.fillStyle=e.color[1];
 let ts=73;
 do{ctx.font=ts+'px Georgia';ts-=2;}while(Math.max(...names.map(n=>ctx.measureText(n).width))>465&&ts>36);
 ctx.fillText(names[0],cx,265);ctx.font='42px Georgia';ctx.fillText('&',cx,318);
 ctx.font=(ts+2)+'px Georgia';ctx.fillText(names[1]||'',cx,388);
 ctx.strokeStyle='#dfb875';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(528,414);ctx.lineTo(888,414);ctx.stroke();
 ctx.fillStyle='#fff0d4';ctx.font='600 33px Arial';ctx.fillText(e.date,cx,469);
 let fs=35;do{ctx.font=fs+'px Georgia';fs-=1;}while(ctx.measureText(e.time).width>450&&fs>22);ctx.fillText(e.time,cx,526);
 ctx.font='35px Georgia';ctx.fillText(e.venue,cx,581);ctx.fillStyle=e.color[1];ctx.font='italic 28px Georgia';ctx.fillText(e.note,cx,644);ctx.font='31px Georgia';ctx.fillText('✦',cx,696);
}else{
 ctx.fillStyle='#f4d49a';ctx.textAlign='center';ctx.font='42px Georgia';ctx.fillText('❦',512,108);
 ctx.font='600 24px Arial';ctx.fillText('AMBALIYA FAMILY',512,151);ctx.fillStyle=e.color[1];let size=76;do{ctx.font=size+'px Georgia';size-=2;}while(ctx.measureText(e.title).width>860&&size>38);ctx.fillText(e.title,512,285);ctx.strokeStyle='#dfb875';ctx.beginPath();ctx.moveTo(340,315);ctx.lineTo(684,315);ctx.stroke();ctx.fillStyle='#fff0d4';ctx.font='600 36px Arial';ctx.fillText(e.date,512,385);ctx.font='42px Georgia';ctx.fillText(e.time,512,455);ctx.font='35px Georgia';ctx.fillText(e.venue,512,520);ctx.fillStyle=e.color[1];ctx.font='italic 29px Georgia';ctx.fillText(e.note,512,622);ctx.font='36px Georgia';ctx.fillText('✦',512,690);
}
if(soft)return c;let tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return tex;}
function makeTexture(c){if(soft)return c;let t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t;}
function texturedPanel(w,h,layer=1,transparent=false){quad([-w/2,-h/2,0],[w/2,-h/2,0],[w/2,h/2,0],[-w/2,h/2,0],[1,1,1],[0,0,1]);let m=mesh();m.corners=[[-w/2,-h/2,0,0],[w/2,-h/2,1,0],[w/2,h/2,1,1],[-w/2,h/2,0,1]];m.layer=layer;m.transparent=transparent;return m;}
function loadArt(src,callback){if(!src)return;let image=new Image();image.onload=()=>{try{callback(image)}catch(e){console.warn('Optional art unavailable',e)}};image.onerror=()=>{};image.src=src;}
let wallTexture=null,ganeshTexture=null;
const wallPanel=texturedPanel(4.48,4.48,.8),idolPanel=texturedPanel(2.4,2.4,1,true);
loadArt(assets.wall,img=>wallTexture=makeTexture(img));loadArt(assets.ganesh,img=>ganeshTexture=makeTexture(img));
const textures=events.map(e=>cardTexture(e));
loadArt(assets.romilPhoto,img=>textures[5]=cardTexture(events[5],img));
loadArt(assets.vaibhaviPhoto,img=>textures[7]=cardTexture(events[7],img));quad([-1.68,-1.26,0],[1.68,-1.26,0],[1.68,1.26,0],[-1.68,1.26,0],[1,1,1],[0,0,1]);const cardMesh=mesh();
box(0,0,-.046,3.43,2.60,.08,'#d4aa5c');const cardFrame=mesh();
const eye={x:0,y:2.18,z:15.2,yaw:0,pitch:.025};const visitedBays=new Set();let opened=0,active=-1,travel=null,doorStart=null,last=0,lastPaint=0,finaleRun=null,finaleDone=false,entryTarget=0;
const perimeter=60;
function pointAt(s){s=((s%perimeter)+perimeter)%perimeter;if(s<=18)return [-9+s,-6];if(s<=30)return [9,-6+s-18];if(s<=48)return [9-(s-30),6];return [-9,6-(s-48)];}
function cardYaw(b){const p=pointAt(b.s);return Math.atan2(b.x-p[0],-(b.z-p[1]));}
function ringRoute(from,to){let diff=((to-from+90)%60)-30;let out=[pointAt(from)];let steps=Math.ceil(Math.abs(diff)/.40);for(let i=1;i<=steps;i++)out.push(pointAt(from+diff*i/steps));return out;}
function routeSample(route,t){let lengths=[],sum=0;for(let i=1;i<route.length;i++){sum+=Math.hypot(route[i][0]-route[i-1][0],route[i][1]-route[i-1][1]);lengths.push(sum);}let goal=clamp(t,0,1)*sum;let i=lengths.findIndex(x=>x>=goal);if(i<0)return route[route.length-1];let start=i?lengths[i-1]:0,frac=(goal-start)/(lengths[i]-start||1);return [lerp(route[i][0],route[i+1][0],frac),lerp(route[i][1],route[i+1][1],frac)];}
function moveTo(i,entry=false){if(travel||i<0||i>=bays.length)return;let b=bays[i],path=entry?[[eye.x,eye.z],[0,9.7],[0,6],[4.5,3.8],[4.5,-3.8],[0,-6],...ringRoute(bays[0].s,b.s).slice(1)]:ringRoute(bays[active].s,b.s);let len=0;for(let j=1;j<path.length;j++)len+=Math.hypot(path[j][0]-path[j-1][0],path[j][1]-path[j-1][1]);travel={i,path,start:performance.now(),duration:reduced?1:Math.min(entry&&i!==0?8400:4700,Math.max(2000,len*150)),yaw:eye.yaw,target:cardYaw(b),entry};if(!entry)playClip(transitionSound);$('venue').hidden=true;$('controls').hidden=false;$('controls').classList.add('moving');$('status').textContent='Moving to '+events[i].title+'…';$('next').disabled=true;$('prev').disabled=true;$('directory-open').disabled=true;}
function arrive(i){active=i;activeDirectory=i;visitedBays.add(i);travel=null;$('directory-open').disabled=false;$('controls').classList.remove('moving');$('status').textContent=events[i].title;$('event-details').textContent=events[i].date+', '+events[i].time+', '+events[i].venue;$('count').textContent=String(i+1).padStart(2,'0')+' / 09';$('fill').style.width=(i+1)/9*100+'%';$('prev').disabled=i===0;$('next').disabled=false;$('next').textContent=i===8?'Grand finale':'Next';$('themeGlow').style.setProperty('--glow',events[i].color[1]);let e=events[i],known=e.venue==='Nityanand Farm'||e.venue==='Jalaram ni Vadi';$('venue').hidden=!known;if(known)$('venue').href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(e.venue+' Surat Gujarat');document.querySelectorAll('[data-bay]').forEach(el=>{let n=Number(el.dataset.bay)-1;el.classList.toggle('active',n===i);el.classList.toggle('visited',visitedBays.has(n)&&n!==i);});}
function enterPalace(i=0){if(doorStart!==null||active>=0)return;entryTarget=i;playClip(doorSound);doorStart=performance.now();$('intro').classList.add('leave');$('enter').disabled=true;$('directory-open').disabled=true;}
$('enter').onclick=()=>enterPalace(0);$('lite-switch').onclick=()=>activateLite(active);
onDirectorySelect=i=>{
 if(travel||finaleRun)return;
 if(finaleDone){resetPalace();enterPalace(i);return;}
 if(active<0){enterPalace(i);return;}
 if(i===active){$('center').click();return;}
 moveTo(i);
};
function resetPalace(){visitedBays.clear();active=-1;activeDirectory=-1;entryTarget=0;$('directory-open').disabled=false;opened=0;doorStart=null;travel=null;finaleRun=null;finaleDone=false;eye.x=0;eye.z=15.2;eye.y=2.18;eye.yaw=0;eye.pitch=.025;$('intro').hidden=false;$('intro').classList.remove('leave');$('enter').disabled=false;$('controls').hidden=true;$('map').hidden=true;$('finale').hidden=true;$('petals').innerHTML='';$('themeGlow').style.setProperty('--glow','transparent');document.querySelectorAll('[data-bay]').forEach(el=>el.classList.remove('active','visited'));}
function petals(){if(reduced)return;let p=$('petals');p.innerHTML='';for(let i=0;i<42;i++){let el=document.createElement('i');el.style.setProperty('--x',Math.random()*100+'%');el.style.setProperty('--size',7+Math.random()*9+'px');el.style.setProperty('--delay',Math.random()*4+'s');el.style.setProperty('--speed',5+Math.random()*4+'s');el.style.setProperty('--drift',(Math.random()-.5)*160+'px');p.appendChild(el);}}
function startFinale(){if(finaleRun||finaleDone)return;$('directory-open').disabled=true;playClip(transitionSound);$('venue').hidden=true;$('prev').disabled=true;$('next').disabled=true;$('controls').classList.add('moving');$('status').textContent='A final look at the palace…';finaleRun={start:performance.now(),fromYaw:eye.yaw,path:[[eye.x,eye.z],[5.8,4.3],[3.6,3.3],[0,3.25]],duration:reduced?1:9800};}
$('next').onclick=()=>{if(travel||finaleRun||finaleDone)return;if(active===8){startFinale();return;}moveTo(active+1)};
$('restart').onclick=resetPalace;
$('prev').onclick=()=>{if(active>0&&!finaleRun&&!finaleDone)moveTo(active-1)};
document.addEventListener('keydown',e=>{if(renderMode!=='3d'||active<0||travel||openDialog||/INPUT|TEXTAREA/.test(e.target.tagName))return;if(e.key==='ArrowRight')$('next').click();if(e.key==='ArrowLeft')$('prev').click();});
let drag=null;
canvas.addEventListener('pointerdown',e=>{if(active<0||travel||finaleRun||finaleDone)return;drag={x:e.clientX,y:e.clientY,yaw:eye.yaw,pitch:eye.pitch};if(canvas.setPointerCapture)try{canvas.setPointerCapture(e.pointerId);}catch(err){}canvas.style.cursor='grabbing';});
canvas.addEventListener('pointermove',e=>{if(!drag||travel)return;eye.yaw=drag.yaw-(e.clientX-drag.x)*.006;eye.pitch=clamp(drag.pitch+(e.clientY-drag.y)*.004,-.63,.63);});
function release(){drag=null;canvas.style.cursor=active>=0?'grab':'default'}
canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);
$('center').onclick=()=>{if(active>=0&&!travel&&!finaleRun&&!finaleDone){eye.yaw=cardYaw(bays[active]);eye.pitch=-.085}};
canvas.addEventListener('dblclick',()=>$('center').click());

function frame(now){
if(renderMode!=='3d')return;
if(document.hidden){requestAnimationFrame(frame);return;}
try{
if(soft&&now-lastPaint<70){requestAnimationFrame(frame);return;}lastPaint=now;let dt=Math.min(250,now-last);last=now;
if(doorStart!==null&&active<0&&!travel){let t=clamp((now-doorStart)/(reduced?1:1350),0,1);opened=ease(t);if(t>=1){$('intro').hidden=true;$('map').hidden=false;moveTo(entryTarget,true);}}
if(travel){let a=travel,t=clamp((now-a.start)/a.duration,0,1),u=ease(t),p=routeSample(a.path,u),ahead=routeSample(a.path,Math.min(1,u+.035));eye.x=p[0];eye.z=p[1];eye.y=2.12+(reduced?0:Math.sin(u*36)*.035*Math.sin(t*PI));let dir=Math.atan2(ahead[0]-p[0],-(ahead[1]-p[1]));if(t<.22)dir=angle(a.yaw,dir,ease(t/.22));if(t>.67)dir=angle(dir,a.target,ease((t-.67)/.33));eye.yaw=t===1?a.target:angle(eye.yaw,dir,Math.min(1,dt/95));eye.pitch=-.085;if(t===1){eye.yaw=a.target;arrive(a.i);}}
if(finaleRun){let f=finaleRun,t=clamp((now-f.start)/f.duration,0,1);if(t<.35){let p=routeSample(f.path,ease(t/.35));eye.x=p[0];eye.z=p[1];eye.yaw=angle(f.fromYaw,0,ease(t/.35));eye.pitch=.03;}else{let u=(t-.35)/.65;eye.yaw=ease(u)*TAU;eye.pitch=.03+.09*Math.sin(u*TAU);}if(t>=1){finaleRun=null;finaleDone=true;$('directory-open').disabled=false;$('controls').hidden=true;$('map').hidden=true;$('finale').hidden=false;petals();}}
let w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight),dpr=Math.min(devicePixelRatio||1,soft?Math.min(1,850/Math.max(w,h)):mobileDevice?Math.min(1.25,1150/Math.max(w,h)):Math.min(1.65,1800/Math.max(w,h)));if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}if(!soft){gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);}
let aspect=canvas.width/Math.max(1,canvas.height),fov=Math.max(rad(travel||finaleRun?89:84),2*Math.atan(Math.tan(rad(38))/aspect));fov=Math.min(rad(116),fov);let e=[eye.x,eye.y,eye.z];let vp=mul(perspective(fov,aspect),view(e,eye.yaw,eye.pitch));if(soft)softBegin(vp,e);else{gl.uniformMatrix4fv(un.vp,false,vp);gl.uniform3fv(un.eye,e);}draw(scenery);
if(eye.z>9.5)draw(domeOutside);else{draw(domeInside);draw(domeChandelier);}
draw(leftDoor,model(-1.82,0,9.42,-opened*rad(99)));draw(rightDoor,model(1.82,0,9.42,opened*rad(99)));
if(wallTexture)bays.forEach(b=>{let p=local(b,0,2.45,.18);draw(wallPanel,model(...p,b.yaw),1,wallTexture);});if(ganeshTexture)draw(idolPanel,model(0,1.86,-.80,PI),1,ganeshTexture);
bays.forEach((b,i)=>{let p=local(b,0,2.10+(reduced?0:Math.sin(now/1250+i*.9)*.075),.43),m=model(...p,b.yaw);if(!soft)draw(cardFrame,m);draw(cardMesh,m,1,textures[i]);});if(soft)softEnd();
requestAnimationFrame(frame);
}catch(err){console.warn('3D render interrupted',err);activateLite(active);}
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(renderMode==='3d')activateLite(active);});requestAnimationFrame(frame);
}
