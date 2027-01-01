/* ---------- EP.13 장면: 같은 1도인데 왜 거리가 다를까 (파트 1~10) ----------
   점·길·막대는 모두 실험 기록 D(tools/experiment.py → data/latlon_run.json)와 페이지 안 계산(아래 식)으로 그린다.
   지구본: 반지름 1인 공, y가 북극인 오른손 좌표. (x, y, z) = (cosφ cosλ, sinφ, −cosφ sinλ) */
const RAD=Math.PI/180, DEG=D.R*RAD, SE=D.seoul, LO=D.london, NARROW=()=>W<560;
const f0=v=>Math.round(v).toLocaleString("en-US")+" km", f1=v=>v.toFixed(1)+" km";
const P3=(a,o)=>[Math.cos(a*RAD)*Math.cos(o*RAD),Math.sin(a*RAD),-Math.cos(a*RAD)*Math.sin(o*RAD)];
const FACES={};["f_haru","f_sia","f_moa","f_fly","f_jup","f_doc"].forEach(k=>{const im=new Image();im.src=HARU[k];FACES[k]=im});
const sea=()=>mix(C.glow?"#0f1828":"#ffffff",C.drop,C.glow?.16:.13), ground=()=>mix(C.glow?"#0f1828":"#ffffff",C.Y,C.glow?.42:.4);
const lerp=(a,b,t)=>a+(b-a)*t;
/* 끌어서 지구본 돌리기 */
let uYaw=0,uPit=0;
/* 지구본 카메라: 가운데에 (lat0, lon0)이 오게 본다. 돌려주는 z > 0 이면 앞쪽 */
function gcam(cx,cy,R,lat0,lon0){lon0+=uYaw;lat0=Math.max(-85,Math.min(85,lat0+uPit));const y=(lon0+90)*RAD,sy=Math.sin(y),cy_=Math.cos(y),sp=Math.sin(lat0*RAD),cp=Math.cos(lat0*RAD);
  const pr=(x,y,z)=>{const X=x*cy_-z*sy,Z0=x*sy+z*cy_;return[cx+X*R,cy-(y*cp-Z0*sp)*R,y*sp+Z0*cp]};pr.cx=cx;pr.cy=cy;pr.R=R;pr.ll=(a,o)=>pr(...P3(a,o));return pr}
/* 공 위의 선: 앞쪽은 진하게, 뒤쪽은 흐리게 */
function gline(pr,pts,col,lw,o={}){for(const front of[false,true]){if(!front&&!o.back)continue;c.save();c.strokeStyle=col;c.lineWidth=front?lw:lw*.7;c.globalAlpha=(o.al??1)*(front?1:.25);if(o.dash)c.setLineDash(o.dash);c.beginPath();let on=false;
    pts.forEach(p=>{const q=Array.isArray(p)&&p.length===3?pr(...p):pr.ll(p[0],p[1]);if((q[2]>=-.01)===front){on?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]);on=true}else on=false});c.stroke();c.restore()}}
const range=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);
/* 육지 한 덩어리: 보이는 쪽만 남기고, 잘린 곳은 지구 둘레를 따라 잇는다(해안선이 시계 방향이라 늘 각도가 커지는 쪽) */
function landOn(pr,ring){const q=ring.map(p=>pr.ll(p[0],p[1])),n=q.length,{cx,cy,R}=pr,runs=[];if(!q.some(s=>s[2]>0))return;
  const at=(a,b)=>{const t=a[2]/(a[2]-b[2]),g=Math.atan2(a[1]+(b[1]-a[1])*t-cy,a[0]+(b[0]-a[0])*t-cx);return g};
  const st=q.findIndex((s,i)=>s[2]>0&&q[(i+n-1)%n][2]<=0);c.beginPath();
  if(st<0){q.forEach((s,i)=>i?c.lineTo(s[0],s[1]):c.moveTo(s[0],s[1]));c.closePath();c.fill();return}
  let cur=null;for(let k=0;k<n;k++){const i=(st+k)%n,s=q[i],pv=q[(i+n-1)%n];if(s[2]>0){if(!cur)cur={a:at(pv,s),p:[]};cur.p.push(s)}else if(cur){cur.b=at(pv,s);runs.push(cur);cur=null}}if(cur){cur.b=at(q[(st+n-1)%n],q[st]);runs.push(cur)}
  const TAU=Math.PI*2,left=new Set(runs);while(left.size){const first=left.values().next().value;let u=first,start=true;do{left.delete(u);if(start){c.moveTo(cx+R*Math.cos(u.a),cy+R*Math.sin(u.a));start=false}u.p.forEach(s=>c.lineTo(s[0],s[1]));
      let best=first,bd=9;[first,...left].forEach(v=>{const d=((v.a-u.b)%TAU+TAU)%TAU;if(d<bd){bd=d;best=v}});c.arc(cx,cy,R,u.b,u.b+bd);u=best}while(u!==first);c.closePath()}c.fill("evenodd")}
/* 펼친 지도용: 날짜변경선을 넘는 덩어리는 경도를 이어 붙인다 */
const FLATLAND=D.land.map(ring=>{let o=0;const q=ring.map((p,i)=>{if(i){const d=p[1]-ring[i-1][1];if(d>180)o-=360;else if(d<-180)o+=360}return[p[0],p[1]+o]}),e=q[q.length-1],f=q[0];if(Math.abs(e[1]-f[1])>180)q.push([-90,e[1]],[-90,f[1]]);return q});
function globe(pr,o={}){const{cx,cy,R}=pr;c.beginPath();c.arc(cx,cy,R,0,7);c.fillStyle=sea();c.globalAlpha=o.al??1;c.fill();c.save();c.clip();
  c.fillStyle=ground();D.land.forEach(ring=>landOn(pr,ring));c.restore();c.globalAlpha=1;
  const gal=o.gal??.5;for(let l=-180;l<180;l+=30)gline(pr,range(-90,90,36).map(a=>[a,l]),C.dash,1,{al:gal*.7});for(let a=-60;a<=60;a+=30)gline(pr,range(-180,180,72).map(l=>[a,l]),a===0?C.sum:C.dash,a===0?1.6:1,{al:a===0?.8:gal*.7});
  c.beginPath();c.arc(cx,cy,R,0,7);c.strokeStyle=C.ink;c.lineWidth=2;c.stroke()}
function axesG(pr,L=1.45,al=1){[[[1,0,0],C.X,"x"],[[0,1,0],C.Y,"y"],[[0,0,1],C.Z,"z"]].forEach(([d,col,n])=>{const o=pr(0,0,0),s=pr(...d),e=pr(...d.map(v=>v*L));c.save();c.globalAlpha=al*.45;c.setLineDash([4,3]);c.strokeStyle=col;c.lineWidth=2;c.beginPath();c.moveTo(o[0],o[1]);c.lineTo(s[0],s[1]);c.stroke();c.restore();
    c.globalAlpha=al*(e[2]<0&&Math.hypot(e[0]-pr.cx,e[1]-pr.cy)<pr.R?.3:1);c.strokeStyle=col;c.fillStyle=col;c.lineWidth=3;c.beginPath();c.moveTo(s[0],s[1]);c.lineTo(e[0],e[1]);c.stroke();const a=Math.atan2(e[1]-s[1],e[0]-s[0]);c.beginPath();c.moveTo(e[0]+6*Math.cos(a),e[1]+6*Math.sin(a));c.lineTo(e[0]-8*Math.cos(a-.5),e[1]-8*Math.sin(a-.5));c.lineTo(e[0]-8*Math.cos(a+.5),e[1]-8*Math.sin(a+.5));c.fill();
    txt(n,e[0]+16*Math.cos(a),e[1]+16*Math.sin(a)+5,{a:"center",s:16,w:800,col,al});c.globalAlpha=1})}
function dot(x,y,col,r=5){c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=col;c.fill();c.strokeStyle=C.ink;c.lineWidth=1.6;c.stroke()}
function facePin(x,y,key,col,lab,o={}){const r=o.r||(NARROW()?13:18),fi=FACES[key],ly=y-r-10;dot(x,y,col,4.5);c.save();c.beginPath();c.arc(x,ly,r,0,7);c.fillStyle="#fff";c.fill();c.clip();if(fi.complete&&fi.naturalWidth)c.drawImage(fi,x-r,ly-r,2*r,2*r);c.restore();c.strokeStyle=col;c.lineWidth=2.5;c.beginPath();c.arc(x,ly,r,0,7);c.stroke();if(lab)txt(lab,x,ly-r-6,{a:"center",s:NARROW()?11:13,w:800,col:C.ink})}
function cityG(pr,which){const[ll,k,col,n]=which?[LO,"f_moa",C.drop,"런던"]:[SE,"f_sia",C.plain,"서울"],q=pr.ll(...ll);if(q[2]>-.02)facePin(q[0],q[1],k,col,n)}
/* 펼친 지도 (위도·경도를 그대로 가로세로로) */
const LN=range(0,1,80),LINE=LN.map(t=>[lerp(SE[0],LO[0],t),lerp(SE[1],LO[1],t)]);
const BOW=h=>LN.map((t,i)=>[LINE[i][0]+h*Math.sin(Math.PI*t),LINE[i][1]]);
const ruler=pts=>{let s=0;for(let i=1;i<pts.length;i++){const m=(pts[i][0]+pts[i-1][0])/2;s+=Math.hypot(DEG*(pts[i][0]-pts[i-1][0]),DEG*Math.cos(m*RAD)*(pts[i][1]-pts[i-1][1]))}return s};
function worldMap(x,y,w,h,o={}){const r=o.r||[-25,85,-30,160],s=Math.min(w/(r[3]-r[2]),h/(r[1]-r[0])),mw=s*(r[3]-r[2]),mh=s*(r[1]-r[0]),x0=x+(w-mw)/2,y0=y+(h-mh)/2,m=(a,l)=>[x0+(l-r[2])*s,y0+(r[1]-a)*s];m.s=s;m.x0=x0;m.y0=y0;m.w=mw;m.h=mh;
  c.save();c.beginPath();c.rect(x0,y0,mw,mh);c.fillStyle=sea();c.fill();c.clip();c.fillStyle=ground();FLATLAND.forEach(ring=>{for(const d of[-360,0,360]){c.beginPath();ring.forEach((p,i)=>{const q=m(p[0],p[1]+d);i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])});c.closePath();c.fill()}});
  c.lineWidth=1;for(let l=-180;l<=180;l+=30){const a=m(-90,l),b=m(90,l);c.strokeStyle=C.dash;c.globalAlpha=.35;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()}for(let a=-60;a<=60;a+=30){const p=m(a,-180),q=m(a,180);c.strokeStyle=a?C.dash:C.sum;c.globalAlpha=a?.35:.8;c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(q[0],q[1]);c.stroke()}c.restore();
  c.strokeStyle=C.ink;c.lineWidth=2;c.strokeRect(x0,y0,mw,mh);for(let a=-60;a<=60;a+=30)if(a>r[0]&&a<r[1])txt(a+"°",x0+4,m(a,0)[1]-3,{s:10,mono:1,w:700,col:a?C.mute:C.sum});return m}
function mline(m,pts,col,lw,o={}){c.save();if(o.dash)c.setLineDash(o.dash);c.globalAlpha=o.al??1;c.strokeStyle=col;c.lineWidth=lw;c.beginPath();pts.forEach((p,i)=>{const q=m(p[0],p[1]);i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])});c.stroke();c.restore()}
function mcity(m){const a=m(...SE),b=m(...LO);facePin(a[0],a[1],"f_sia",C.plain,"서울",{r:NARROW()?11:16});facePin(b[0],b[1],"f_moa",C.drop,"런던",{r:NARROW()?11:16})}
function ways(n,y){const NW=NARROW(),L=[["① 적도 눈금으로 쭉",D.flat,C.plain],["② 자리마다 고친 자",D.fixed,C.vio],["③ 지구본의 길",D.sphere,C.sum]],x=12,w=W-24,rh=NW?19:25,lw=NW?104:150;
  L.forEach(([a,v,col],i)=>{if(!n[i])return;const yy=y+i*rh,k=n[i],bw=(w-lw-(NW?66:90))*v/D.flat*k;txt(a,x,yy+12,{s:NW?10:13,w:800,col});rr(x+lw,yy+2,Math.max(6,bw),NW?11:14,4);c.fillStyle=col;c.globalAlpha=.85;c.fill();c.globalAlpha=1;txt(f0(v),x+lw+bw+6,yy+13,{s:NW?11:14,mono:1,w:800})})}
/* 막대(슬라이더): 대사 안에서 저절로 움직이고, 손으로 움직이면 그 값을 따른다 */
const KN={lat:{v:null,p:3,min:0,max:90,name:"위도",u:"°"},bow:{v:null,p:7,min:0,max:37,name:"길을 휜 정도",u:"°"}},kn=$("#knob"),knL=$("#knobL"),knV=$("#knobV"),knB=$("#knobBox");let knCur=null,knHold=false;
function knob(k,auto){const q=KN[k];if(knCur!==k){knCur=k;kn.min=q.min;kn.max=q.max;knL.textContent=q.name}const v=q.v??auto;if(!knHold)kn.value=v;const s=Math.round(v)+q.u;if(knV.textContent!==s)knV.textContent=s;return v}
kn.oninput=()=>{if(knCur)KN[knCur].v=+kn.value};kn.onpointerdown=()=>knHold=true;addEventListener("pointerup",()=>knHold=false);

/* ---------- 1 인트로 ---------- */
function s1(si,f,T){const NW=NARROW(),R=Math.min(W*.36,H*.35),pr=gcam(W/2,H*.43,R,lerp(20,48,si===0?ease(f*1.4):1),lerp(-40,62,si===0?ease(f*1.4):1)+(REDUCE?0:4*Math.sin(T*.3)));globe(pr);
  const k=[0,1,2,3].map(i=>si>i?1:si===i?ease(f*1.5):0);
  if(si>=1)gline(pr,LINE.slice(0,Math.ceil(81*k[1])),C.plain,3,{dash:[7,4]});if(si>=2)gline(pr,D.gc.slice(0,Math.ceil(81*k[2])),C.sum,4);cityG(pr,0);cityG(pr,1);
  ways([k[1],0,k[2]],H-(NW?58:78));if(si>=3)badge("왜 다를까?",W/2,NW?16:20,{s:NW?12:15,col:C.sum,al:k[3]})}
/* ---------- 2 한 점 ---------- */
function s2(si,f,T){const NW=NARROW(),R=Math.min(W*.3,H*.34),g=si>=2?1:0,pr=gcam(W*(NW?.5:.42),H*(NW&&si>=2?.47:.53),R*(NW&&si>=2?.85:1),26,lerp(95,52,si===2?ease(f*1.5):g)+(REDUCE?0:5*Math.sin(T*.3)));globe(pr,{al:si>=2?.75:1});
  const[a,l]=SE,ka=si===0?ease(f*2):1,kl=si===0?ease(f*2-1):1;
  if(si<=1){gline(pr,range(0,a*ka,30).map(v=>[v,l]),C.Y,5);gline(pr,range(0,l*kl,50).map(v=>[0,v]),C.plain,5,{back:1});
    const p=pr.ll(a/2,l);if(ka>.8)badge(`위도 ${a.toFixed(1)}°`,p[0]+(NW?44:60),p[1],{s:NW?10:13,col:C.Y});const q=pr.ll(0,80);badge(`경도 ${l.toFixed(1)}°`,q[0],q[1]+20,{s:NW?10:13,col:C.plain,al:ease(kl*2-1)})}
  else{axesG(pr,NW?1.3:1.5,si===2?ease(f*2):1);const v=P3(a,l),o=pr(0,0,0),q=pr(...v),b=pr(v[0],0,v[2]),xx=pr(v[0],0,0);c.save();c.setLineDash([4,3]);[[o,xx,C.X],[xx,b,C.Z],[b,q,C.Y]].forEach(([m,n,col])=>{c.strokeStyle=col;c.lineWidth=2.5;c.beginPath();c.moveTo(m[0],m[1]);c.lineTo(n[0],n[1]);c.stroke()});c.restore();
    badge(`서울 = (${v.map(t=>t.toFixed(2).replace("-","−")).join(", ")})`,NW?W/2:W*.8,NW?H-32:H*.3,{s:NW?11:14,col:C.sum});txt("지구 반지름을 1로 둔 좌표",NW?W/2:W*.8,NW?H-6:H*.3+30,{a:"center",s:NW?10:11,col:C.mute})}
  cityG(pr,0);if(si===3)badge(`1° = ${f1(DEG)}, 어디서나…?`,NW?W/2:W*.8,NW?18:H*.62,{s:NW?12:15,col:C.plain})}
/* ---------- 3 같은 1도 ---------- */
function oneBar(x,y,w,lat){const NW=NARROW(),v=DEG*Math.cos(lat*RAD);txt("경도 1°의 실제 길이",x,y,{s:NW?11:13,w:700,col:C.mute});rr(x,y+8,w,NW?14:20,4);c.fillStyle=C.grid;c.fill();if(v>.5){rr(x,y+8,Math.max(8,w*v/DEG),NW?14:20,4);c.fillStyle=C.plain;c.fill()}txt(f1(v),x,y+(NW?46:62),{s:NW?22:30,mono:1,w:800,col:C.plain})}
function s3(si,f,T){const NW=NARROW(),tg=[0,SE[0],60,75,45],lat=knob("lat",si===0?0:si===2?(f<.5?lerp(SE[0],60,ease(f*3)):lerp(60,90,ease(f*3-1.8))):si===4?45+40*Math.sin(f*6.28):lerp(tg[si-1],tg[si],ease(f*2)));
  const R=Math.min(W*(NW?.3:.24),H*(NW?.21:.36)),pr=gcam(NW?W*.5:W*.27,NW?H*.33:H*.5,R,32,100);globe(pr,{gal:.3});gline(pr,range(-180,180,120).map(l=>[lat,l]),C.plain,3,{back:1});
  /* 경도 90°~110° 사이: 1°는 너무 좁아 20배로 그린다 */const A=[90,110];c.save();c.beginPath();range(lat-.01,Math.min(90,lat+6),4).concat([]).forEach((a,i)=>{const q=pr.ll(a,A[0]);i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])});range(Math.min(90,lat+6),lat,4).forEach(a=>{const q=pr.ll(a,A[1]);c.lineTo(q[0],q[1])});c.closePath();c.fillStyle=C.sum;c.globalAlpha=.65;c.fill();c.restore();A.forEach(l=>gline(pr,range(-10,90,40).map(a=>[a,l]),C.sum,2));
  txt("노란 두 선 사이 = 경도 20°",pr.cx,pr.cy+R+(NW?15:22),{a:"center",s:NW?9:12,w:700,col:C.sum});badge(`위도 ${lat.toFixed(lat===SE[0]?1:0)}°`,pr.cx,pr.cy-R-(NW?12:18),{s:NW?11:14,col:C.plain});
  const x=NW?14:W*.55,w=NW?W*.4:W*.4,y=NW?H*.68:H*.1;oneBar(x,y,w,lat);
  const m=NW?chart(W*.48,H*.64,W*.5,H*.34,{xr:[0,90],yr:[0,120],xt:[0,45,90],yt:[0,60,120],xf:v=>v+"°",pl:30}):chart(x,H*.34,w,H*.6,{xr:[0,90],yr:[0,120],xt:[0,30,60,90],yt:[0,40,80,120],xf:v=>v+"°",title:"위도에 따른 경도 1°의 길이 (km)"});
  const xs=range(0,90,60);pline(m,xs,xs.map(v=>DEG*Math.cos(v*RAD)),C.plain,2.4);if(!NW)D.one.slice(0,5).forEach(o=>{if(o.lat===LO[0])return;txt(o.km,m.X(o.lat)+(o.lat===80?-8:6),m.Y(o.km)+(o.lat===80?8:-7),{a:o.lat===80?"right":"left",s:11,mono:1,w:700,col:C.mute})});dot(m.X(lat),m.Y(DEG*Math.cos(lat*RAD)),C.sum,6)}
/* ---------- 4 왜 줄어들까 ---------- */
function s4(si,f,T){const NW=NARROW(),R=Math.min(W*.2,H*.36),lat=si===0?lerp(0,60,ease(f*1.3)):60,pr=gcam(W*.25,H*.47,R,24,110+(REDUCE?0:12*Math.sin(T*.35)));globe(pr,{gal:.25,al:.8});
  gline(pr,range(-180,180,120).map(l=>[0,l]),C.drop,3,{back:1});gline(pr,range(-180,180,120).map(l=>[lat,l]),C.plain,3.5,{back:1});txt("둥근 지구",pr.cx,pr.cy+R+20,{a:"center",s:NW?10:12,col:C.mute});
  if(si===4)gline(pr,range(-90,90,60).map(a=>[a,110]),C.Y,4);
  const ox=W*.66,oy=H*.5,r=Math.min(W*.2,H*.36),a=lat*RAD,px=ox+r*Math.cos(a),py=oy-r*Math.sin(a);c.beginPath();c.arc(ox,oy,r,0,7);c.fillStyle=C.panel;c.fill();c.strokeStyle=C.ink;c.lineWidth=2;c.stroke();
  const ln=(x1,y1,x2,y2,col,lw,d)=>{c.save();if(d)c.setLineDash(d);c.strokeStyle=col;c.lineWidth=lw;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();c.restore()};
  ln(ox,oy-r-10,ox,oy+r+6,C.Y,1.6,[4,3]);ln(ox,oy,ox+r,oy,C.drop,4);ln(ox,oy,px,py,C.dash,2);ln(ox,py,px,py,C.plain,5);ln(px,py,px,oy,C.dash,1.4,[3,3]);if(lat>4){c.beginPath();c.arc(ox,oy,r*.25,-a,0);c.strokeStyle=C.sum;c.lineWidth=2.5;c.stroke();txt(Math.round(lat)+"°",ox+r*.3*Math.cos(a/2)+2,oy-r*.3*Math.sin(a/2)+3,{s:NW?10:13,mono:1,w:800,col:C.sum})}
  txt("적도 반지름 R",ox+r*.5,oy+17,{a:"center",s:NW?9:12,w:800,col:C.drop});txt("북극",ox,oy-r-15,{a:"center",s:NW?9:12,w:700,col:C.Y});txt("옆에서 자른 모습",ox,oy+r+20,{a:"center",s:NW?10:12,col:C.mute});
  if(si>=1)txt(si===1?"절반!":"R × cos 60°",px+8,py-2,{s:NW?10:14,w:800,col:C.plain});
  if(si>=3)badge(`경도 1° = ${f1(DEG)} × cos(위도)`,W/2,H-(NW?16:20),{s:NW?12:16,col:C.plain,al:si===3?ease(f*2):1});if(si===4)badge(`위도 1° = 어디서나 ${f1(DEG)}`,W/2,NW?16:20,{s:NW?11:14,col:C.Y})}
/* ---------- 5 방법 ① ---------- */
const MH=()=>H-(NARROW()?76:96);
function s5(si,f,T){const NW=NARROW(),m=worldMap(10,10,W-20,MH()),a=m(...SE),b=m(...LO),q=m(SE[0],LO[1]),k=si===0?ease(f*1.4):1;
  c.save();c.lineWidth=3;c.strokeStyle=C.X;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(lerp(a[0],q[0],Math.min(1,k*1.5)),a[1]);c.stroke();c.strokeStyle=C.Y;if(k>.67){c.beginPath();c.moveTo(q[0],q[1]);c.lineTo(q[0],lerp(q[1],b[1],(k-.67)*3));c.stroke()}c.restore();
  badge(`옆으로 ${Math.abs(D.dlon)}°`,(a[0]+q[0])/2,a[1]+(NW?16:22),{s:NW?10:13,col:C.X});badge(`위로 ${D.dlat}°`,q[0]+(NW?-2:58),(q[1]+b[1])/2+(NW?34:8),{s:NW?10:13,col:C.Y,al:k});
  if(si>=1)mline(m,LINE.slice(0,Math.ceil(81*(si===1?ease(f*1.5):1))),C.plain,4,{dash:[8,4]});
  if(si===2){const u=m(SE[0],0),v=m(LO[0],0);c.fillStyle=C.sum;c.globalAlpha=.25+.12*Math.sin(T*4);c.fillRect(m.x0,v[1],m.w,u[1]-v[1]);c.globalAlpha=1;const e=m(0,80);badge("111.2 km는 여기, 적도의 눈금",e[0],e[1],{s:NW?10:13,col:C.sum})}
  mcity(m);const y=H-(NW?58:76);if(si>=1)ways([si===1?ease(f*1.5):1,0,si>=3?ease(f*2):0],y);if(si===3)badge(`+${D.over[0]}%`,W-(NW?44:60),y+(NW?27:34),{s:NW?12:16,col:C.plain})}
/* ---------- 6 방법 ② ---------- */
function s6(si,f,T){const NW=NARROW(),m=worldMap(10,10,W-20,MH());const n=si===0?[1,2,4,10][Math.min(3,Math.floor(f*4.6))]:si===1?(f<.5?1:80):10;
  mline(m,LINE,C.vio,4);for(let i=0;i<=n;i++){const q=m(lerp(SE[0],LO[0],i/n),lerp(SE[1],LO[1],i/n));c.fillStyle=C.ink;c.fillRect(q[0]-1.2,q[1]-7,2.4,14)}
  if(si!==1)for(let i=0;i<n;i++){const t=(i+.5)/n,a=lerp(SE[0],LO[0],t),q=m(a,lerp(SE[1],LO[1],t)),w=m.s*24*Math.cos(a*RAD)*(n>=10?.4:1);if(n<=4)badge(`1° = ${(DEG*Math.cos(a*RAD)).toFixed(0)} km`,q[0],q[1]+(NW?20:26),{s:NW?9:12,col:C.vio})}
  mcity(m);const y=H-(NW?58:76);if(si<=2){const S=D.steps,w=(W-24)/S.length;S.forEach((s,i)=>{const on=si===0?s.n<=n:true;if(!on)return;const x=12+i*w;rr(x+2,y,w-4,NW?42:54,6);c.fillStyle=C.panel;c.fill();const hot=(si===1&&(s.n===1||s.n===1000&&f>.5))||(si===2&&s.n>=10)||(si===0&&s.n===n);c.strokeStyle=hot?C.vio:C.border;c.lineWidth=hot?2.2:1;c.stroke();txt(`${s.n.toLocaleString("en-US")}조각`,x+w/2,y+(NW?15:20),{a:"center",s:NW?9:12,w:700,col:C.mute});txt(NW?Math.round(s.km).toLocaleString("en-US"):s.km.toLocaleString("en-US",{minimumFractionDigits:1})+" km",x+w/2,y+(NW?32:42),{a:"center",s:NW?10:13,mono:1,w:800,col:hot?C.vio:C.ink})})}
  else{ways([1,ease(f*2),1],y);badge(`+${D.over[1]}%`,W-(NW?34:50),y+(NW?46:38),{s:NW?10:15,col:C.vio})}}
/* ---------- 7 방법 ③ ---------- */
function s7(si,f,T){const NW=NARROW();if(si>=3){const R=Math.min(W*.35,H*.36),pr=gcam(W*(NW?.5:.5),H*.43,R,si===4?60:56,62+(REDUCE?0:5*Math.sin(T*.4)));globe(pr);gline(pr,LINE,C.vio,3,{dash:[6,4]});gline(pr,LINE.map((p,i)=>[D.free.lat[i],p[1]]),C.sum,4.5);cityG(pr,0);cityG(pr,1);const q=pr.ll(D.gc_max,D.gc.reduce((a,b)=>b[0]>a[0]?b:a)[1]);dot(q[0],q[1],C.sum,5);badge(`가장 북쪽 위도 ${D.gc_max}°`,q[0],q[1]+24,{s:NW?10:12,col:C.sum});ways([0,1,1],H-(NW?78:102));return}
  const mh=H*(NW?.56:.6),m=worldMap(10,10,W-20,mh,{r:[20,85,-30,160]}),hb=D.best.h,h=knob("bow",si===0?16*ease(f*1.1):si===1?lerp(16,hb,ease(f*2)):hb),P=BOW(h),L=ruler(P);
  for(let k=0;k<=36;k+=6)mline(m,BOW(k),C.dash,1,{al:.4});mline(m,LINE,C.vio,2.5,{dash:[6,4]});mline(m,P,C.plain,4);
  if(si===2){const e=ease(f*1.6),Q=LINE.map((p,i)=>[lerp(P[i][0],D.free.lat[i],e),p[1]]);mline(m,Q,C.sum,4);Q.forEach((p,i)=>{if(i%4)return;const q=m(...p);c.beginPath();c.arc(q[0],q[1],3,0,7);c.fillStyle=C.sum;c.fill()})}
  mcity(m);const g=chart(10,mh+18,W-20,H-mh-26,{xr:[0,37],yr:[8600,10400],xt:[0,10,20,30],yt:[9000,10000],xf:v=>v+"°",yf:v=>v.toLocaleString("en-US"),title:"북쪽으로 휜 정도에 따른 길의 길이 (km)",pl:48});
  pline(g,D.bows.map(b=>b.h),D.bows.map(b=>b.km),C.plain,2.4);pline(g,[0,37],[D.sphere,D.sphere],C.sum,1.6,{dash:1});dot(g.X(h),g.Y(L),C.plain,6);badge(f0(L),Math.max(70,Math.min(W-60,g.X(h))),g.Y(L)-23,{s:NW?11:14,col:C.plain});if(si===2)badge(`점 79개를 움직인 길 ${f0(D.free.km)}`,NW?W/2:W-140,mh+(NW?4:36),{s:NW?10:12,col:C.sum,al:ease(f*2-.8)})}
/* ---------- 8 이웃 찾기 ---------- */
const AL=D.cities.ex.find(e=>e.city==="Almaty");
function s8(si,f,T){const NW=NARROW(),PT=D.cities.pts;
  if(si===0||si===4){const R=Math.min(W*.34,H*.4),pr=gcam(W*(si===4?(NW?.32:.4):.5),H*(si===4?.53:.5),si===4&&NW?W*.24:R*(si===4?.92:1),28,(si===4?20:70)+(REDUCE?0:25*Math.sin(T*.3))),n=si===0?PT.length*ease(f*1.5):PT.length;globe(pr,{gal:.2,al:.8});if(si===4)axesG(pr,1.2);
    for(let i=0;i<n;i++){const q=pr.ll(PT[i][0],PT[i][1]);if(q[2]<0)continue;c.fillStyle=si===4?C.sum:C.ink;c.globalAlpha=.75;c.fillRect(q[0]-1,q[1]-1,2.2,2.2)}c.globalAlpha=1;
    if(si===0)badge(`인구 10만 명 이상 도시 ${D.cities.n.toLocaleString("en-US")}곳`,W/2,NW?16:20,{s:NW?11:14,col:C.sum});else{const x=W*(NW?.66:.72),y=H*.3;txt("이웃이 바뀐 도시",x,y,{s:NW?10:13,w:700,col:C.mute});txt("위도·경도 그대로",x,y+(NW?22:30),{s:NW?10:13,w:700,col:C.plain});txt(D.cities.pct+"%",x,y+(NW?44:62),{s:NW?20:30,mono:1,w:800,col:C.plain});const k=ease(f*2);txt("(x, y, z)로 바꿔서",x,y+(NW?70:104),{s:NW?10:13,w:700,col:C.sum,al:k});txt(D.cities.xyz_wrong+"곳",x,y+(NW?92:136),{s:NW?20:30,mono:1,w:800,col:C.sum,al:k})}return}
  if(si<=2){const real=si===2,la=AL.lat,cs=lerp(1,Math.cos(la*RAD),real?ease(f*2):0),S=Math.min(W*.6/6,H*.66/4.2),cx=W*.53,cy=H*.6,pt=(a,l)=>[cx+(l-AL.lon)*S*cs,cy-(a-la)*S];
    for(let l=70;l<=84;l++){const a=pt(la-4,l),b=pt(la+5,l);c.strokeStyle=C.grid;c.lineWidth=1.2;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()}for(let v=Math.ceil(la-4);v<=la+5;v++){const a=pt(v,68),b=pt(v,86);c.strokeStyle=C.grid;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()}
    const o=pt(la,AL.lon),d=pt(AL.deg[1],AL.deg[2]),t=pt(AL.true[1],AL.true[2]),dd=Math.hypot(AL.deg[1]-la,AL.deg[2]-AL.lon),dt=Math.hypot(AL.true[1]-la,AL.true[2]-AL.lon);
    [[d,C.plain,"탈디코르간",dd,AL.deg[3],-1],[t,C.sum,"비슈케크",dt,AL.true[3],1]].forEach(([p,col,n,a,b,s])=>{c.strokeStyle=col;c.lineWidth=3;c.beginPath();c.moveTo(o[0],o[1]);c.lineTo(p[0],p[1]);c.stroke();dot(p[0],p[1],col,6);txt(n,p[0],p[1]+(s<0?-14:24),{a:"center",s:NW?11:14,w:800,col});badge(real?f0(b):`도수 차이 ${a.toFixed(2)}°`,p[0],p[1]+(s<0?-46:48),{s:NW?10:13,col})});dot(o[0],o[1],C.drop,7);txt("알마티",o[0]+12,o[1]+20,{s:NW?12:15,w:800,col:C.drop});
    badge(real?"눈금을 고치면 옆으로 좁아져요 — 진짜 거리":"경도 1°를 위도 1°와 똑같이 본 그림",W/2,NW?16:20,{s:NW?11:14,col:real?C.sum:C.plain});return}
  /* 바뀐 도시 비율 */const B=D.cities.bands,mh=H*(NW?.46:.52),m=worldMap(10,8,W-20,mh,{r:[-58,78,-180,180]});PT.forEach(p=>{const q=m(p[0],p[1]);c.fillStyle=p[2]?C.plain:C.ink;c.globalAlpha=p[2]?1:.18;const z=p[2]?2.6:1.2;c.fillRect(q[0]-z/2,q[1]-z/2,z,z)});c.globalAlpha=1;
  const y0=mh+20,rh=(H-y0-14)/B.length,lw=NW?66:120;B.forEach((b,i)=>{const y=y0+i*rh,k=ease(f*2.4-i*.2);txt(`위도 ${b.band}`,12,y+rh*.62,{s:NW?9:12,w:700});const w=(W-24-lw-(NW?96:150))*b.pct/50*k;rr(12+lw,y+rh*.18,Math.max(3,w),rh*.6,Math.min(3,rh*.2));c.fillStyle=C.plain;c.fill();txt(`${b.pct}%`,12+lw+w+6,y+rh*.66,{s:NW?10:13,mono:1,w:800,col:C.plain,al:k});txt(`${b.n.toLocaleString("en-US")}곳 중 ${b.wrong}`,W-12,y+rh*.64,{a:"right",s:NW?9:11,col:C.mute})})}
/* ---------- 9 연표 · 결과 ---------- */
const HIST=[[1569,"각도를 지킨 지도","메르카토르",C.sum],[1827,"휘어진 면을 안에서 재기","가우스",C.vio],[1835,"하버사인이라는 이름","인먼",C.drop],[1854,"자리마다 다른 자","리만",C.plain]];
function s9(si,f,T){const NW=NARROW();if(si===0){const x0=W*.09,y0=H*.82,sx=W*.84,dx=W*.035,dy=-H*.03;c.strokeStyle=C.X;c.lineWidth=3;c.beginPath();c.moveTo(x0,y0);c.lineTo(x0+sx,y0);c.stroke();
    HIST.forEach(([yr,n,who,col],i)=>{const k=ease(f*2.4-i*.45);if(k<=0)return;const x=x0+sx*(.1+i*.25),h=H*(.2+i*.12)*k,bw=W*.05;const q=(p,al)=>{c.beginPath();p.forEach((v,j)=>j?c.lineTo(v[0],v[1]):c.moveTo(v[0],v[1]));c.closePath();c.globalAlpha=al;c.fillStyle=col;c.fill();c.globalAlpha=1;c.strokeStyle=C.ink;c.lineWidth=1.2;c.stroke()};
      q([[x-bw/2,y0],[x+bw/2,y0],[x+bw/2,y0-h],[x-bw/2,y0-h]],.85);q([[x+bw/2,y0],[x+bw/2+dx,y0+dy],[x+bw/2+dx,y0-h+dy],[x+bw/2,y0-h]],.55);q([[x-bw/2,y0-h],[x+bw/2,y0-h],[x+bw/2+dx,y0-h+dy],[x-bw/2+dx,y0-h+dy]],1);
      txt(String(yr),x,y0+20,{a:"center",s:NW?12:15,mono:1,w:800,col:C.X,al:k});txt(n,x,y0-h-(NW?28:40),{a:"center",s:NW?8.5:13,w:800,col,al:k});txt(who,x,y0-h-(NW?16:22),{a:"center",s:NW?9:12,col:C.mute,al:k})});return}
  const A=D.cities,rows=[["무엇을","어떻게 쟀나","결과"],["서울 ↔ 런던","① 적도 눈금으로 쭉",`${f0(D.flat)} (+${D.over[0]}%)`],["서울 ↔ 런던","② 자리마다 고친 자",`${f0(D.fixed)} (+${D.over[1]}%)`],["서울 ↔ 런던","② + 길을 휘어 최소로",f0(D.free.km)],["서울 ↔ 런던","③ 지구본의 가장 짧은 길",f0(D.sphere)],["도시 이웃 찾기","위도·경도 숫자 그대로",`${A.pct}% 바뀜`],["도시 이웃 찾기","(x, y, z) 세 축",`${A.xyz_wrong}곳 바뀜`]],x=12,w=W-24,rh=Math.min(46,(H-30)/rows.length),y0=(H-rh*rows.length)/2;panel(x,y0-6,w,rh*rows.length+10);
  rows.forEach((r,i)=>{const al=i?ease(f*8-i+1):1,y=y0+rh*(i+.62);r.forEach((v,j)=>txt(v,x+(NW?6:14)+w*[0,.24,.63][j],y,{s:NW?(j===2?10:9.5):14,w:j===1?600:800,mono:j===2&&i>0,col:!i?C.mute:j===2?C.sum:C.ink,al}));if(i){c.strokeStyle=C.grid;c.lineWidth=1;c.beginPath();c.moveTo(x+8,y0+rh*i);c.lineTo(x+w-8,y0+rh*i);c.stroke()}})}
/* ---------- 10 정리 ---------- */
function s10(si,f,T){const NW=NARROW(),R=Math.min(W*.32,H*.38),pr=gcam(W*(NW?.36:.35),H*.52,R,35,100+(REDUCE?0:20*Math.sin(T*.3)));globe(pr,{gal:.3});
  /* 같은 1° 네모(실제로는 10° 네모)가 위도마다 좁아지는 모습 */for(let l=-180;l<180;l+=60)for(let a=0;a<=75;a+=15){const q=[[a,l],[a,l+10],[a+7,l+10],[a+7,l]].map(v=>pr.ll(...v));if(q.some(s=>s[2]<.05))continue;c.beginPath();q.forEach((s,i)=>i?c.lineTo(s[0],s[1]):c.moveTo(s[0],s[1]));c.closePath();c.fillStyle=mix(C.plain,C.sum,a/75);c.globalAlpha=.85;c.fill();c.globalAlpha=1;c.strokeStyle=C.ink;c.lineWidth=.8;c.stroke()}
  const x=W*(NW?.7:.68),w=W*(NW?.28:.28),L=[0,15,30,45,60,75],rh=H*(NW?.075:.085),y0=H*.2;txt(si>=1?"눈금표 = 계량":"눈금표",x,y0-12,{s:NW?12:17,w:800,col:C.sum});txt("위도",x,y0+14,{s:NW?9:11,col:C.mute});txt("경도 1°",x+w,y0+14,{a:"right",s:NW?9:11,col:C.mute});
  L.forEach((a,i)=>{const y=y0+20+rh*(i+.6),k=si===0?ease(f*3-i*.25):1;txt(a+"°",x,y,{s:NW?10:13,mono:1,w:700,al:k});txt((DEG*Math.cos(a*RAD)).toFixed(1)+(NW?"":" km"),x+w,y,{a:"right",s:NW?10:13,mono:1,w:800,col:mix(C.plain,C.sum,a/75),al:k})});
  if(si===2)badge(`실제 지구 모양으로 재면 ${f0(D.wgs)}`,W/2,H-20,{s:NW?11:14,col:C.drop});if(si===3)badge("다음은 화살표 비교하기 → 원래 해설",W/2,H-20,{s:NW?11:14,col:C.sum})}

const S=[s1,s2,s3,s4,s5,s6,s7,s8,s9,s10];
