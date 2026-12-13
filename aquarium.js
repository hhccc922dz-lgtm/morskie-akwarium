const get = id => document.getElementById(id);
const canvas = get('water'), ctx = canvas.getContext('2d',{alpha:false});
const reefPhoto = new Image();
const fishAtlas = new Image();
const fishSource = get('fish-source');
const reefSource = get('reef-source');
const tank = get('tank'), feed = get('feed'), help = get('feed-help'), foods = get('foods');
const random = (a,b) => a + Math.random()*(b-a);
const clamp = (x,a,b) => Math.max(a,Math.min(x,b));
const point = (x=0,y=0,z=0) => ({x,y,z});
const relative = (a,b) => point(a.x-b.x,a.y-b.y,a.z-b.z);
const length = p => Math.hypot(p.x,p.y,p.z);
function unit(p) {
  const size=length(p)||1;
  return point(p.x/size,p.y/size,p.z/size);
}
function add(p,v,k) {
  p.x+=v.x*k;
  p.y+=v.y*k;
  p.z+=v.z*k;
}
function saved(key,value) {
  try {
    if(value!==undefined)localStorage.setItem(key,value);
    return localStorage.getItem(key);
  } catch {return null;}
}

const menus={
  flakes:{label:'Płatki',hint:'błazenki, ławica i antiasy',color:'#f9a763',sink:.37,drift:.28,life:18},
  algae:{label:'Algi nori',hint:'pokolce',color:'#9bd079',sink:.13,drift:.39,life:23},
  pellets:{label:'Granulat denny',hint:'babka i krewetki',color:'#efbd75',sink:1.75,drift:.09,life:19}
};
const profiles={
  clown:{speed:.86,size:.62,body:'#f7712d',shade:'#9d2c19',height:.49,taste:{flakes:1,pellets:.14}},
  tang:{speed:1.34,size:.92,body:'#3275f4',shade:'#142e93',height:.59,taste:{algae:1,flakes:.21}},
  goby:{speed:.66,size:.72,body:'#ddc9aa',shade:'#76614e',height:.29,taste:{pellets:1,flakes:.08}},
  yellow:{speed:1.04,size:.91,body:'#f4d947',shade:'#b2721b',height:.71,taste:{algae:1,flakes:.21}},
  anthias:{speed:.99,size:.65,body:'#f68d85',shade:'#923767',height:.41,taste:{flakes:1}},
  gramma:{speed:.71,size:.53,body:'#9353cf',shade:'#5e2e86',height:.39,taste:{flakes:1}},
  cardinal:{speed:.61,size:.56,body:'#dbbb99',shade:'#775e50',height:.49,taste:{flakes:1}},
  firefish:{speed:.72,size:.57,body:'#efb4a1',shade:'#b64131',height:.37,taste:{flakes:1}},
  angel:{speed:1.04,size:.68,body:'#b764b4',shade:'#432c79',height:.55,taste:{flakes:.77,algae:.61}},
  school:{speed:1.11,size:.43,body:'#83ded5',shade:'#266d85',height:.38,taste:{flakes:1,algae:.12}}
};
const fish=[];
function spawn(kind,x,y,z,offset=1){
  const profile=profiles[kind], p=point(x,y,z);
  fish.push({kind,profile,p,v:point(random(-.7,.7),0,random(-.3,.3)),goal:{...p},next:0,
    size:profile.size*offset,facing:1,swimYaw:Math.atan2(-.3,1),bank:0,bend:0,turnRate:0,pitch:0,speed:.48,turnSide:offset>=1?1:-1,waypoint:null,chase:null,evade:null,displayUntil:0,displayReady:random(3,8),beat:random(0,7),phase:random(0,7),appetite:1,delay:random(.1,.85),pause:0});
}
spawn('clown',-3.1,1.75,1.5);
spawn('clown',-2.33,2.57,2.35,.85);
spawn('tang',.9,4.4,1.5);
spawn('goby',1.8,.42,2.1);
spawn('yellow',-4.9,3.8,1.25);
spawn('anthias',3.3,4.35,2);
spawn('anthias',2.55,3.54,2.84,.88);
spawn('anthias',4.65,4.64,1.55,.81);
for(let i=0;i<8;i++)spawn('school',-2.55+i%4*1.03,4.72+Math.floor(i/4)*.59,2.34+Math.floor(i/4)*.68,random(.89,1.18));

spawn('gramma',.65,1.56,1.78);
spawn('cardinal',3.04,2.52,3.54);
spawn('cardinal',3.92,2.89,2.88,.89);

spawn('firefish',-.24,2.52,2.72);
spawn('angel',-4.39,3.10,3.00);

const rocks=[], corals=[], solids=[];
function rock(x,y,z,sx,sy,sz){
  const p=point(x,y,z);
  const corners=Array.from({length:13},(_,i)=>{
    const angle=i*Math.PI*2/13,r=random(.79,1.08);
    return [Math.cos(angle)*r,Math.sin(angle)*r];
  });
  const facets=Array.from({length:51},()=>[random(-1,1),random(-1,1),random(.04,.31),random(.04,.22),Math.random()]);
  rocks.push({p,sx,sy,sz,corners,facets});
  solids.push({p,sx,sy,sz});
}
rock(-5.4,.61,-1.65,2.23,1.12,1.4);
rock(-4.55,1.46,-1.92,1.27,1.24,1.1);
rock(-3.3,.44,-.91,1.26,.68,1.02);
rock(-1.35,.76,-4.05,.68,.96,.89);
rock(1.48,.77,-4.03,.82,1.01,.92);
rock(.08,1.62,-4.05,1.83,.47,.86);
rock(.06,.32,-5.22,1.22,.55,.62);
rock(4.76,.69,-1.64,2.28,1.24,1.5);
rock(5.1,1.56,-2,1.43,1.17,1.15);
rock(2.93,.36,.25,1.05,.57,.66);
rock(-2.01,.25,.3,.78,.39,.61);
rock(-6.3,.2,1.1,.94,.33,.51);
rock(6.7,.22,.85,.86,.39,.69);
function coral(x,y,z,size,color,type){
  const p=point(x,y,z), branches=[];
  function grow(a,angle,width,depth,extent) {
    const b=[a[0]+Math.sin(angle)*extent,a[1]-Math.cos(angle)*extent];
    branches.push({a,b,width,depth});
    if(depth===0)return;
    for(const direction of [-1,1]) grow(b,angle+direction*random(.15,.58),width*.65,depth-1,extent*random(.57,.76));
  }
  for(let i=0;i<(type==='anemone'?26:8);i++){
    const angle=random(-1.42,1.42);
    grow([random(-.14,.14),random(-.09,.04)],angle,type==='anemone'?random(.025,.048):random(.041,.1),
      type==='anemone'?0:3,random(.26,.64));
  }
  corals.push({p,size,color,type,branches,phase:random(0,7)});
  solids.push({p:point(x,y+size*.22,z),sx:size*.61,sy:size*.41,sz:size*.43});
}
coral(-5.4,1.56,-1.6,1.52,'#d98753','branch');
coral(-4.58,2.34,-1.94,1.49,'#b969a7','fan');
coral(-3.7,1.09,-1.1,1.10,'#dc9c6e','branch');
coral(-3.16,1.05,.12,1.18,'#cf80a4','anemone');
coral(-6.5,.5,.5,1.1,'#9481c1','fan');
coral(-1.6,1.48,-3.96,.79,'#a4a968','branch');
coral(.4,2.01,-4,1.0,'#e1aa67','fan');
coral(5.15,2.49,-1.9,1.67,'#b86ea0','fan');
coral(4.0,1.41,-1.29,1.21,'#df8a73','branch');
coral(6.03,1.56,-1.77,1.23,'#dba362','branch');
coral(3.12,.73,.47,.98,'#a97fba','anemone');
coral(6.8,.47,.81,1.02,'#a0b579','branch');

const gravel=Array.from({length:780},()=>({p:point(random(-14,14),0,random(-7,6)),size:random(.012,.065),shade:Math.random()}));
const dust=Array.from({length:155},()=>({p:point(random(-13,13),random(.1,7.8),random(-9,6)),phase:random(0,7),size:random(.009,.027)}));
const food=[], ripples=[];
const station=point(3.2,1.08,2.27);
const stationApproach=point(3.32,1.65,2.85);
const cleaners=[
  {p:{...station},home:station,phase:.4,heading:-.29,pace:0,guest:null},
  {p:point(-1.85,.29,2.94),home:point(-1.85,.29,2.94),phase:2.6,heading:.34,pace:0,guest:null}
];
let nextVisit=5,stationVisits=0;
function stepCleaners(dt){
  const host=cleaners[0];
  if(host.guest&&elapsed>host.guest.cleanUntil){
    host.guest.cleanUntil=0;host.guest=null;nextVisit=elapsed+random(18,30);
  }
  if(!host.guest&&elapsed>nextVisit){
    const visitor=fish.filter(f=>['tang','yellow','gramma','cardinal'].includes(f.kind)&&!f.evade)
      .sort((a,b)=>length(relative(a.p,stationApproach))-length(relative(b.p,stationApproach)))[0];
    if(visitor){host.guest=visitor;visitor.cleanUntil=elapsed+16;visitor.cleanArrived=false;}
    else nextVisit=elapsed+4;
  }
  for(const shrimp of cleaners){
    const servicing=shrimp.guest?.cleanArrived;
    const pellet=servicing?null:food.find(f=>f.type==='pellets'&&f.p.y<.34&&length(relative(f.p,shrimp.p))<1.6);
    const offset=pellet?relative(pellet.p,shrimp.p):relative(shrimp.home,shrimp.p);
    if(pellet&&length(offset)<.16)food.splice(food.indexOf(pellet),1);
    const velocity=unit(offset),speed=Math.min(.71,length(offset)*1.25);
    shrimp.pace+=(speed-shrimp.pace)*(1-Math.exp(-dt*5));
    const stride=dt*shrimp.pace;
    shrimp.p.x+=velocity.x*stride;
    shrimp.p.z+=velocity.z*stride;
    shrimp.p.y+=((pellet?.24:shrimp.home.y)-shrimp.p.y)*dt*1.7;
    shrimp.p.y=Math.max(.24,shrimp.p.y);
    const turnToward=servicing?relative(shrimp.guest.p,shrimp.p):offset;
    if(length(turnToward)>.055){
      const yaw=Math.atan2(turnToward.z,turnToward.x);
      shrimp.heading+=clamp(headingDifference(yaw,shrimp.heading),-dt*1.6,dt*1.6);
    }
  }
}

function drawShrimp(shrimp){
  if(fishAtlas.naturalHeight>=904){
    drawTexturedShrimp(shrimp);
    return;
  }
  drawShrimpFallback(shrimp);
}

function drawTexturedShrimp(shrimp){
  const q=project(shrimp.p);
  const phase=elapsed*(shrimp.pace>.09?10:4.2)+shrimp.phase;
  const facing=Math.cos(shrimp.heading)<0?-1:1;
  const width=q.s*1.52*(.69+.31*Math.abs(Math.cos(shrimp.heading)));
  const height=q.s*1.08;
  const active=shrimp.guest?.cleanArrived;
  const action=active?1.7:1;
  ctx.save();ctx.translate(q.x,q.y);
  ctx.scale(facing,1);
  // Only the upper antennae and the feet breathe with the animation; the carapace stays stable.
  const tileWidth=320,tileHeight=226,rows=16,band=tileHeight/rows;
  for(let i=0;i<rows;i++){
    const u=i/rows;
    const antenna=Math.max(0,1-u*2.7),feet=Math.max(0,(u-.67)*2.8);
    const wiggle=Math.sin(phase+i*.29)*width*(antenna*.027+feet*.023*(shrimp.pace>.09?1.8:.65))*action;
    const extra=i===rows-1?0:1.2;
    ctx.drawImage(fishAtlas,320,678+i*band,tileWidth,band+extra,
      -width*.41+wiggle,-height*.69+i*height/rows,width,height/rows+.26);
  }
  ctx.restore();
}

function drawShrimpFallback(shrimp){
  const q=project(shrimp.p);
  const stride=elapsed*(shrimp.pace>.09?11:3.3)+shrimp.phase;
  const active=shrimp.guest?.cleanArrived;
  const width=Math.abs(Math.cos(shrimp.heading))*.61+.39;
  const facing=Math.cos(shrimp.heading)<0?-1:1;
  ctx.save();ctx.translate(q.x,q.y);
  ctx.scale(q.s*.57*facing*width,q.s*.57);
  ctx.lineCap='round';ctx.lineJoin='round';
  for(let side=0;side<2;side++){
    for(let i=0;i<5;i++){
      const anchor=.20-i*.085;
      const gait=Math.sin(stride+i*1.36+side*Math.PI)*(shrimp.pace>.09?.12:.025);
      const foot=.085+i*.024+gait;
      ctx.beginPath();ctx.moveTo(anchor,0);
      ctx.lineTo(anchor+.08,.14+side*.035);
      ctx.lineTo(anchor-foot,.30+side*.055);
      ctx.strokeStyle=side?'#ead6bf':'#8c645e';
      ctx.lineWidth=side?.023:.019;ctx.stroke();
    }
  }
  for(let i=0;i<6;i++){
    const x=-.40+i*.083;
    const radius=.051+i*.011;
    const shell=ctx.createLinearGradient(x,-radius,x,radius);
    shell.addColorStop(0,'#ffd3ab');
    shell.addColorStop(.31,'#af3025');
    shell.addColorStop(.74,'#b44b39');
    shell.addColorStop(1,'#e6aa80');
    ctx.fillStyle=shell;
    ctx.beginPath();ctx.ellipse(x,-i*.010,radius*.98,radius,-.13,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='#fff0d9b8';ctx.lineWidth=.016;
    ctx.beginPath();ctx.ellipse(x,-i*.01-radius*.32,radius*.83,radius*.30,-.13,3.6,5.55);ctx.stroke();
  }
  ctx.fillStyle='#be4c37';
  for(const angle of [-.38,.05,.52]){
    ctx.beginPath();ctx.ellipse(-.47,.026,.13,.048,angle,0,Math.PI*2);ctx.fill();
  }
  const carapace=ctx.createLinearGradient(0,-.17,.12,.17);
  carapace.addColorStop(0,'#fee4c6');carapace.addColorStop(.22,'#cd5136');
  carapace.addColorStop(.66,'#a63227');carapace.addColorStop(1,'#eeaa82');
  ctx.fillStyle=carapace;ctx.beginPath();ctx.ellipse(.135,-.058,.237,.139,-.18,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#fff2dd';ctx.lineWidth=.039;
  ctx.beginPath();ctx.moveTo(-.39,-.029);ctx.bezierCurveTo(-.20,-.111,.12,-.17,.333,-.142);ctx.stroke();
  for(let i=0;i<2;i++){
    const y=-.12-i*.066;
    ctx.strokeStyle='#dca78b';ctx.lineWidth=.023;
    ctx.beginPath();ctx.moveTo(.27,-.11);ctx.lineTo(.35+i*.025,y);ctx.stroke();
    ctx.fillStyle='#211c1a';ctx.beginPath();ctx.arc(.35+i*.025,y,.041,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#fbefda';ctx.beginPath();ctx.arc(.361+i*.025,y-.013,.012,0,Math.PI*2);ctx.fill();
  }
  for(let i=0;i<4;i++){
    const sway=Math.sin(elapsed*1.66+shrimp.phase+i*.78)*.19;
    ctx.strokeStyle=i%2?'#fff3dc':'#ceccbc';ctx.lineWidth=i%2?.014:.012;
    ctx.beginPath();ctx.moveTo(.32,-.104-i*.031);
    ctx.bezierCurveTo(.60,-.28-i*.13,1.20,-.43-i*.18+sway,1.54-i*.13,-.34-i*.19+sway);ctx.stroke();
  }
  for(let i=0;i<2;i++){
    const reach=active?.39+.13*Math.sin(stride*1.85+i*Math.PI):.24;
    ctx.strokeStyle='#f8e0cd';ctx.lineWidth=.018;
    ctx.beginPath();ctx.moveTo(.24,.02);ctx.lineTo(.40,.12+i*.045);ctx.lineTo(.40+reach,.060+i*.05);ctx.stroke();
    ctx.fillStyle='#f4ddc6';ctx.beginPath();ctx.ellipse(.41+reach,.06+i*.05,.039,.017,.19,0,Math.PI*2);ctx.fill();
  }
  ctx.restore();
}
let w,h,pixel=1,focal,viewY,baseY,backdrop,photoFrame,foreground;
const reefEdges=[
  [[0,0],[132,0],[130,55],[211,76],[313,103],[400,169],[435,239],[460,302],[509,329],[573,350],[622,348],[666,365],[695,408],[732,440],[724,486],[701,524],[664,544],[639,579],[653,633],[624,671],[715,714],[772,745],[796,780],[733,838],[719,875],[688,917],[696,953],[614,963],[420,973],[184,978],[0,973]],
  [[1536,45],[1498,44],[1463,107],[1408,56],[1367,45],[1318,97],[1266,115],[1233,92],[1183,130],[1147,158],[1174,190],[1114,211],[1035,235],[1007,273],[1050,302],[1011,318],[985,328],[950,336],[922,317],[901,341],[860,348],[870,380],[885,419],[932,447],[973,493],[953,535],[1003,561],[1005,603],[953,646],[921,672],[911,712],[898,755],[887,814],[852,856],[841,904],[843,935],[924,966],[1135,971],[1409,978],[1536,970]],
  [[593,411],[653,411],[702,419],[747,412],[794,412],[841,424],[873,454],[940,463],[987,481],[1051,504],[1044,547],[987,550],[953,536],[885,527],[834,535],[778,562],[727,571],[686,605],[636,611],[606,576],[574,508]]
];
function drawForeground(){
  if(foreground)ctx.drawImage(foreground,0,0,w,h);
}

// Contours are traced around live tissue. Rock, sand and water never enter a coral sprite.
const coralContours=[
  [12,[[205,761],[243,711],[314,700],[332,662],[364,673],[390,722],[434,708],[485,713],[540,755],[599,775],[614,827],[598,881],[584,928],[548,952],[463,974],[351,978],[259,950],[210,908]]],
  [10,[[1241,624],[1257,565],[1291,542],[1329,526],[1348,540],[1377,515],[1401,527],[1434,549],[1465,560],[1488,596],[1502,614],[1480,664],[1446,702],[1400,719],[1353,713],[1300,694],[1265,667]]],
  [8,[[1130,477],[1167,439],[1202,419],[1236,423],[1273,402],[1316,404],[1358,416],[1393,449],[1395,485],[1378,517],[1329,537],[1284,553],[1224,570],[1162,553],[1121,532]]],
  [6,[[427,675],[460,635],[503,626],[548,629],[606,650],[629,679],[618,714],[564,729],[510,717],[459,713]]],
  [5,[[1043,751],[1086,696],[1123,694],[1149,681],[1170,694],[1183,710],[1213,716],[1220,753],[1190,785],[1141,800],[1083,791]]],
  [5,[[25,474],[66,466],[92,416],[151,402],[174,430],[199,431],[225,469],[255,478],[270,526],[237,545],[201,538],[183,582],[125,572],[97,553],[49,542]]],
  [4,[[176,349],[239,326],[306,329],[368,338],[426,338],[475,353],[510,376],[515,401],[477,420],[430,438],[357,445],[288,438],[238,420],[196,394]]],
  [3,[[1012,257],[1078,235],[1129,232],[1197,215],[1258,218],[1365,217],[1435,223],[1534,224],[1534,269],[1490,293],[1418,303],[1294,292],[1148,303],[1064,289],[1014,282]]],
  [3,[[22,166],[74,139],[63,92],[118,86],[141,55],[184,90],[221,111],[258,120],[282,159],[326,156],[346,198],[409,199],[409,223],[359,252],[311,261],[288,309],[237,329],[177,328],[115,307],[70,278],[24,260]]],
  [4,[[1114,150],[1162,128],[1193,93],[1245,91],[1260,62],[1300,57],[1330,86],[1370,45],[1403,68],[1433,81],[1479,55],[1535,52],[1535,162],[1496,203],[1457,205],[1392,202],[1340,211],[1272,208],[1220,210],[1172,197],[1149,185]]],
  [4,[[461,243],[493,230],[518,198],[546,230],[574,225],[595,247],[615,273],[606,313],[567,335],[542,347],[504,330],[471,306]]],
  [5,[[1012,417],[1054,395],[1090,386],[1130,394],[1119,422],[1081,443],[1037,453],[1004,443]]],
  [5,[[654,724],[684,704],[720,723],[745,745],[776,740],[791,764],[768,786],[730,792],[706,822],[673,801],[653,780]]],
  [4,[[1384,843],[1434,817],[1478,820],[1534,806],[1534,944],[1504,964],[1457,961],[1411,944],[1381,908]]],
  [4,[[2,588],[39,563],[78,576],[104,567],[141,589],[172,609],[174,651],[154,692],[106,707],[68,677],[35,661],[2,655]]],
  [4,[[534,428],[565,411],[586,420],[606,444],[594,471],[561,477],[528,462]]],
  [4,[[989,667],[1023,643],[1061,638],[1095,649],[1106,680],[1079,710],[1038,719],[1003,704]]]
].map(([strength,outline],i)=>({strength,outline,phase:i*1.73}));
function reefCurrent(y,t){
  return Math.sin(t*1.07+y*.73)+.42*Math.sin(t*.49-y*.77+1.6);
}

function prepareCorals(){
  const source=document.createElement('canvas');
  source.width=1536;source.height=1024;
  const image=source.getContext('2d',{willReadFrequently:true});
  image.drawImage(reefPhoto,0,0,1536,1024);
  for(const coral of coralContours){
    const xs=coral.outline.map(p=>p[0]),ys=coral.outline.map(p=>p[1]);
    const x=Math.min(...xs),y=Math.min(...ys),width=Math.max(...xs)-x+1,height=Math.max(...ys)-y+1;
    const sprite=document.createElement('canvas');
    sprite.width=width;sprite.height=height;
    const g=sprite.getContext('2d',{willReadFrequently:true});
    g.beginPath();
    for(const [i,[px,py]] of coral.outline.entries()){
      if(i)g.lineTo(px-x,py-y);else g.moveTo(px-x,py-y);
    }
    g.closePath();g.clip();g.drawImage(source,-x,-y);
    const pixels=g.getImageData(0,0,width,height);
    for(let i=0;i<pixels.data.length;i+=4){
      const r=pixels.data[i],green=pixels.data[i+1],b=pixels.data[i+2];
      const chroma=Math.max(r,green,b)-Math.min(r,green,b);
      const light=Math.max(r,green,b);
      // Reject neutral substrate, very dark crevices, and blue open water.
      const water=b>r*1.48&&green>r*1.16;
      const weight=water?0:clamp((chroma-16)/29,0,1)*clamp((light-43)/28,0,1);
      const row=Math.floor(i/4/width)/height;
      pixels.data[i+3]*=weight*clamp((1-row)*4,0,1);
    }
    g.putImageData(pixels,0,0);
    Object.assign(coral,{sprite,x,y,width,height});
  }
}
function drawLiveCorals(){
  const {x,y,width,height}=photoFrame;
  const sx=width/1536,sy=height/1024;
  for(const c of coralContours){
    if(!c.sprite)continue;
    const left=x+c.x*sx,top=y+c.y*sy;
    if(left+c.width*sx<0||left>w||top+c.height*sy<0||top>h)continue;
    const sections=quality==='low'?7:12;
    const step=c.height/sections;
    for(let i=0;i<sections;i++){
      const row=i*step,q=i/sections;
      const flex=(1-q)**1.62;
      const sway=reefCurrent(c.phase-q*1.7,elapsed)*c.strength*flex;
      const lift=Math.cos(elapsed*1.2+c.phase+q*2)*c.strength*.22*flex;
      const sectionHeight=Math.min(c.height-row,step+1.5);
      ctx.drawImage(c.sprite,0,row,c.width,sectionHeight,left+sway*sx,top+(row+lift)*sy,c.width*sx,sectionHeight*sy+.4);
    }
  }
}
function aimPhoto(){
  if(!reefPhoto.naturalWidth)return;
  const scale=Math.max(w/reefPhoto.naturalWidth,h/reefPhoto.naturalHeight);
  const width=w/h<.78?Math.min(reefPhoto.naturalWidth*scale,w*1.9):reefPhoto.naturalWidth*scale;
  const height=reefPhoto.naturalHeight*scale;
  photoFrame={x:(w-width)/2,y:(h-height)*.91,width,height};
  foreground=document.createElement('canvas');
  foreground.width=Math.round(w*pixel);foreground.height=Math.round(h*pixel);
  const layer=foreground.getContext('2d');
  layer.scale(pixel,pixel);
  const frame=photoFrame;
  for(const polygon of reefEdges){
    layer.beginPath();
    for(const [i,[x,y]] of polygon.entries()){
      const px=frame.x+x/1536*width,py=frame.y+y/1024*height;
      if(i)layer.lineTo(px,py);else layer.moveTo(px,py);
    }
    layer.closePath();layer.save();layer.clip();
    layer.drawImage(reefPhoto,frame.x,frame.y,width,height);
    layer.restore();
  }
}
let elapsed=0,last=0,request=0,foodType='flakes',feeding=false;
let dark=saved('reef-light')==='night'?1:0;
let quality=saved('reef-quality')==='low'?'low':'high',samples=0,sampleTime=0;
let schoolTarget=point(4.3,4.7,2.4),schoolChange=3;
const eaten={clown:0,tang:0,goby:0,school:0,yellow:0,anthias:0,gramma:0,cardinal:0,firefish:0,angel:0};

function project(p){
  const s=focal/(14-p.z);
  if(photoFrame){
    const floor=h*(.936+Math.max(0,p.z)*.011);
    const sy=h*1.57/(14-p.z);
    return {x:w*.5+p.x*s,y:floor-p.y*sy,s,sy};
  }
  return {x:w*.5+p.x*s,y:baseY-(p.y-viewY)*s+p.z*s*.17,s};
}
function resize(){
  w=canvas.clientWidth;h=canvas.clientHeight;
  pixel=quality==='low'?1:Math.min(devicePixelRatio,1.75);
  canvas.width=Math.round(w*pixel);canvas.height=Math.round(h*pixel);
  ctx.setTransform(pixel,0,0,pixel,0,0);
  focal=Math.min(w*1.07,h*1.73);
  aimPhoto();
  baseY=w/h<.85?h*.52:h*.57;
  viewY=2.8;
  backdrop=document.createElement('canvas');
  backdrop.width=Math.round(w*pixel);backdrop.height=Math.round(h*pixel);
  const g=backdrop.getContext('2d');
  g.scale(pixel,pixel);
  const water=g.createLinearGradient(0,0,w*.35,h);
  water.addColorStop(0,'#156374');water.addColorStop(.28,'#318d99');
  water.addColorStop(.57,'#125565');water.addColorStop(1,'#0a3846');
  g.fillStyle=water;g.fillRect(0,0,w,h);
  const glow=g.createRadialGradient(w*.46,h*.025,0,w*.46,h*.06,h*.75);
  glow.addColorStop(0,'#a1f2deaa');glow.addColorStop(1,'#61b7b900');
  g.fillStyle=glow;g.fillRect(0,0,w,h);
  const edge=project(point(0,0,-8)).y;
  const sand=g.createLinearGradient(0,edge,0,h);
  sand.addColorStop(0,'#44787a');sand.addColorStop(.24,'#7a9390');sand.addColorStop(.54,'#adab89');sand.addColorStop(1,'#d6bea0');
  g.fillStyle=sand;g.fillRect(0,edge,w,h-edge);
  for(const grain of gravel){
    const p=project(grain.p);
    g.fillStyle=grain.shade<.5?'#304d4a39':'#fff0c86c';
    g.beginPath();g.ellipse(p.x,p.y,grain.size*p.s,grain.size*p.s*.34,0,0,7);g.fill();
  }
}
let lightMode=saved('reef-light')||'day',cycleStarted=0;
function toggleLight(mode){
  lightMode=mode;
  if(mode==='cycle')cycleStarted=elapsed;
  get('day').setAttribute('aria-pressed',String(mode==='day'));
  get('night').setAttribute('aria-pressed',String(mode==='night'));
  get('auto-light').setAttribute('aria-pressed',String(mode==='cycle'));
  saved('reef-light',mode);
}
function lightLevel(){
  if(lightMode!=='cycle')return Number(lightMode==='night');
  const phase=(elapsed-cycleStarted)%183;
  const smooth=x=>x*x*(3-2*x);
  if(phase<52)return 0;
  if(phase<92)return smooth((phase-52)/40);
  if(phase<143)return 1;
  return 1-smooth((phase-143)/40);
}
const camera=get('camera');
const cameraViews={
  tank:{zoom:1,anchor:null},
  anemone:{zoom:1.75,anchor:point(-3.16,1.03,1.17)},
  station:{zoom:1.84,anchor:point(3.2,1.25,2.28)}
};
const view={x:0,y:0,zoom:1};
function updateCamera(dt){
  const current=cameraViews[camera.value]||cameraViews.tank;
  const p=current.anchor?project(current.anchor):{x:w*.5,y:h*.5};
  const blend=1-Math.exp(-dt*2.35);
  const zoom=current.zoom;
  const x=clamp(w*.50-p.x*zoom,w*(1-zoom),0);
  const y=clamp(h*.54-p.y*zoom,h*(1-zoom),0);
  view.zoom+=(zoom-view.zoom)*blend;
  view.x=clamp(view.x+(x-view.x)*blend,w*(1-view.zoom),0);
  view.y=clamp(view.y+(y-view.y)*blend,h*(1-view.zoom),0);
}
function updateMenu(){
  feed.setAttribute('aria-pressed',String(feeding));
  tank.classList.toggle('feeding',feeding);
  foods.hidden=!feeding;
  for(const button of foods.querySelectorAll('button')){
    button.setAttribute('aria-pressed',String(button.dataset.food===foodType));
  }
  const menu=menus[foodType];
  help.textContent='';
  if(feeding)help.textContent=menu.label+' · '+menu.hint+'. Dotknij wody, aby podać.';
}
feed.onclick=()=>{
  feeding=!feeding;
  updateMenu();
};
foods.addEventListener('click',event=>{
  const button=event.target.closest('button[data-food]');
  if(button){foodType=button.dataset.food;updateMenu();}
});
get('day').onclick=()=>toggleLight('day');
get('night').onclick=()=>toggleLight('night');
get('auto-light').onclick=()=>toggleLight('cycle');
const corner=get('corner'), controls=get('controls'), controlButton=get('controls-toggle');
const shareButton=get('share'), shareFallback=get('share-fallback'), shareLink=get('share-link'), shareStatus=get('share-status');
const shareAddress='https://hhccc922dz-lgtm.github.io/morskie-akwarium/';
let controlsPinned=false;

function showControls(open){
  controls.hidden=!open;
  controlButton.setAttribute('aria-expanded',String(open));
}
corner.addEventListener('pointerenter',event=>{
  if(event.pointerType==='mouse')showControls(true);
});
corner.addEventListener('pointerleave',event=>{
  if(event.pointerType==='mouse'&&!controlsPinned)showControls(false);
});
controlButton.onclick=()=>{
  controlsPinned=!controlsPinned;
  showControls(controlsPinned);
};
canvas.addEventListener('pointerdown',()=>{
  controlsPinned=false;
  showControls(false);
});
corner.addEventListener('focusin',event=>{
  if(event.target!==controlButton)showControls(true);
});
corner.addEventListener('focusout',event=>{
  if(event.relatedTarget&&!corner.contains(event.relatedTarget)&&!controlsPinned)showControls(false);
});
document.addEventListener('keydown',event=>{
  if(event.key!=='Escape'||controls.hidden)return;
  if(corner.contains(document.activeElement))controlButton.focus();
  controlsPinned=false;
  showControls(false);
});

shareButton.onclick=async()=>{
  shareFallback.hidden=true;
  shareStatus.textContent='';
  if(typeof navigator.share==='function'){
    try{
      await navigator.share({title:'Morskie Akwarium',url:shareAddress});
      return;
    }catch(error){
      if(error.name==='AbortError')return;
    }
  }
  try{
    await navigator.clipboard.writeText(shareAddress);
    shareStatus.textContent='Link skopiowany';
    shareButton.textContent='Skopiowano';
    setTimeout(()=>{shareButton.textContent='Udostępnij';},1800);
  }catch{
    controlsPinned=true;
    showControls(true);
    shareFallback.hidden=false;
    shareLink.value=shareAddress;
    shareLink.focus();
    shareLink.select();
  }
};
const full=get('full');
if(document.fullscreenEnabled){
  full.hidden=false;
  full.onclick=()=>{
    const operation=document.fullscreenElement?document.exitFullscreen():tank.requestFullscreen();
    operation.catch(console.error);
  };
  document.addEventListener('fullscreenchange',()=>{
    const label=document.fullscreenElement?'Opuść pełny ekran':'Pełny ekran';
    full.title=label;full.setAttribute('aria-label',label);
  });
}

function drop(x,y){
  if(!feeding||food.length>=56)return;
  x=(x-view.x)/view.zoom;y=(y-view.y)/view.zoom;
  const z=random(2.15,2.55),s=focal/(14-z);
  const level=project(point(0,0,z));
  const dropHeight=photoFrame?(level.y-y)/level.sy:viewY+(baseY-y)/s+z*.17;
  const origin=point(clamp((x-w*.5)/s,-7.2,7.2),clamp(dropHeight,.25,6.1),z);
  for(let i=0;i<8&&food.length<56;i++){
    food.push({p:point(origin.x+random(-.29,.29),origin.y+random(0,.27),z+random(-.32,.32)),
      type:foodType,age:0,phase:random(0,7),size:random(.045,.088)});
  }
  ripples.push({p:origin,age:0});
}
canvas.tabIndex=0;
canvas.addEventListener('pointerup',e=>{
  if(!e.isPrimary||e.button!==0)return;
  const r=canvas.getBoundingClientRect();
  drop(e.clientX-r.left,e.clientY-r.top);
});
canvas.addEventListener('keydown',e=>{
  if(e.code==='Space'||e.code==='Enter'){e.preventDefault();drop(w*.5,h*.40);}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){feeding=false;updateMenu();}});

function clearance(p,o,pad){
  return Math.hypot((p.x-o.p.x)/(o.sx+pad),(p.y-o.p.y)/(o.sy+pad),(p.z-o.p.z)/(o.sz+pad));
}
const headingDifference=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const reefDepth=.05;
function insideContour(x,y,polygon){
  let inside=false;
  for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){
    const [ax,ay]=polygon[i],[bx,by]=polygon[j];
    if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)inside=!inside;
  }
  return inside;
}
function buildReefCollisionMask(){
  const columns=96,rows=64;
  const mask=new Uint8Array(columns*rows);
  for(let y=0;y<rows;y++)for(let x=0;x<columns;x++){
    const sx=(x+.5)*1536/columns,sy=(y+.5)*1024/rows;
    mask[y*columns+x]=reefEdges.some(p=>insideContour(sx,sy,p))?1:0;
  }
  return {mask,columns,rows};
}
const reefCollision=buildReefCollisionMask();
function photoRock(p,pad){
  if(!photoFrame||p.z<reefDepth-.67-pad||p.z>reefDepth+.53+pad)return false;
  const q=project(point(p.x,p.y,reefDepth));
  const {mask,columns,rows}=reefCollision;
  const x=(q.x-photoFrame.x)/photoFrame.width*columns,y=(q.y-photoFrame.y)/photoFrame.height*rows;
  const rx=Math.max(.35,pad*q.s/photoFrame.width*columns);
  const ry=Math.max(.35,pad*q.sy/photoFrame.height*rows);
  const x0=Math.max(0,Math.floor(x-rx)),x1=Math.min(columns-1,Math.floor(x+rx));
  const y0=Math.max(0,Math.floor(y-ry)),y1=Math.min(rows-1,Math.floor(y+ry));
  for(let iy=y0;iy<=y1;iy++){
    for(let ix=x0;ix<=x1;ix++){
      if(mask[iy*columns+ix])return true;
    }
  }
  return false;
}
function blocked(p,pad){
  if(p.x<-7.4||p.x>7.4||p.y<.22||p.y>6.16||p.z<-4.8||p.z>4.32)return true;
  if(photoRock(p,pad))return true;
  return solids.some(o=>clearance(p,o,pad)<1);
}
function choose(f){
  if(f.kind==='clown')return point(random(-4.3,-1.62),random(1.18,2.77),random(1.68,3.8));
  if(f.kind==='firefish')return point(random(-1.06,1.72),random(1.75,3.24),random(2.07,3.4));
  if(f.kind==='angel')return point(random(-5.9,-1.76),random(2.12,4.52),random(1.74,3.62));
  if(f.kind==='gramma')return point(random(-.55,1.9),random(1.13,2.55),random(1.55,2.62));
  if(f.kind==='cardinal')return point(random(2.42,4.52),random(2.12,3.5),random(2.55,3.68));
  if(f.kind==='goby')return point(clamp(f.p.x+random(-2.2,2.2),-4.9,4.9),random(.35,.68),random(1.8,3.9));
  if(f.kind==='anthias')return point(random(-2.4,4.2),random(3.55,5.85),random(.95,3.7));
  if(Math.random()<.30)return point(random(-1.65,1.65),random(4.55,5.85),random(-2.75,-1.15));
  return point(random(-6.25,6.25),random(2.6,5.75),random(1.35,3.85));
}
function safeBody(p,yaw,f){
  const pad=f.size*.34;
  if(blocked(p,pad))return false;
  const d=f.size*.53;
  const dx=Math.cos(yaw)*d,dz=Math.sin(yaw)*d;
  return !blocked(point(p.x+dx,p.y,p.z+dz),pad*.86)&&!blocked(point(p.x-dx,p.y,p.z-dz),pad*.86);
}
function stepAhead(p,yaw,pitch,distance){
  const horizontal=Math.cos(pitch)*distance;
  return point(p.x+Math.cos(yaw)*horizontal,p.y+Math.sin(pitch)*distance,p.z+Math.sin(yaw)*horizontal);
}
function bodyAxis(p,yaw,f){
  const reach=f.size*.65;
  const dx=Math.cos(yaw)*reach,dz=Math.sin(yaw)*reach;
  return {a:point(p.x-dx,p.y,p.z-dz),b:point(p.x+dx,p.y,p.z+dz),radius:f.size*.33};
}
function dot(a,b){return a.x*b.x+a.y*b.y+a.z*b.z;}
function fishClearance(a,b){
  const u=relative(a.b,a.a),v=relative(b.b,b.a),w=relative(a.a,b.a);
  const uu=dot(u,u),vv=dot(v,v),uv=dot(u,v),uw=dot(u,w),vw=dot(v,w);
  const divisor=uu*vv-uv*uv;
  let m=divisor>.000001?clamp((uv*vw-vv*uw)/divisor,0,1):0;
  let n=(uv*m+vw)/vv;
  if(n<0){n=0;m=clamp(-uw/uu,0,1);}
  else if(n>1){n=1;m=clamp((uv-uw)/uu,0,1);}
  add(w,u,m);add(w,v,-n);
  return length(w)-a.radius-b.radius;
}
function safeSwimmer(p,yaw,f){
  if(!safeBody(p,yaw,f))return false;
  const a=bodyAxis(p,yaw,f);
  for(const other of fish){
    if(other===f||length(relative(p,other.p))>(f.size+other.size)*1.13)continue;
    const b=bodyAxis(other.p,other.swimYaw,other);
    const gap=fishClearance(a,b);
    if(gap<.012){
      // An existing close contact can open again, but movement may never deepen it.
      const currentGap=fishClearance(bodyAxis(f.p,f.swimYaw,f),b);
      if(gap<currentGap+.0001)return false;
    }
  }
  return true;
}
let chaseCount=0;
function reefInteractions(){
  for(const f of fish){
    if(f.displayUntil<elapsed){f.chase=null;f.evade=null;}
    if(f.displayReady>elapsed||f.chase||f.evade||!['clown','tang','yellow'].includes(f.kind))continue;
    const territory=f.kind==='clown'?-2.8:f.kind==='yellow'?-4.1:1.55;
    if(Math.abs(f.p.x-territory)>2.35){f.displayReady=elapsed+1.6;continue;}
    const intruder=fish.find(other=>other!==f&&!other.chase&&!other.evade&&
      (f.kind!=='clown'||other.kind!=='clown')&&other.kind!=='goby'&&
      length(relative(other.p,f.p))<1.96&&length(relative(other.p,f.p))>(f.size+other.size)*.62);
    if(!intruder){f.displayReady=elapsed+1.1;continue;}
    const end=elapsed+random(.65,1.16);
    f.chase=intruder;f.displayUntil=end;f.displayReady=end+random(9,17);
    intruder.evade=f;intruder.displayUntil=end;intruder.displayReady=Math.max(intruder.displayReady,end+4);
    chaseCount++;
  }
}
function advanceFish(f,yaw,pitch,distance){
  const samples=Math.max(1,Math.ceil(distance/.12));
  for(let i=1;i<=samples;i++){
    const next=stepAhead(f.p,yaw,pitch,distance*i/samples);
    if(!safeSwimmer(next,yaw,f))return i===1?null:stepAhead(f.p,yaw,pitch,distance*(i-1)/samples);
  }
  return stepAhead(f.p,yaw,pitch,distance);
}
function preferredTurn(f,desired,pitch){
  const targetYaw=Math.atan2(desired.z,desired.x);
  const current=f.swimYaw;
  const lookahead=.63+f.speed*.63+f.size*.48;
  const turn=headingDifference(targetYaw,current);
  const side=Math.abs(turn)<.22?f.turnSide:Math.sign(turn);
  const candidates=[targetYaw,targetYaw+.38*side,targetYaw-.38*side,
    current+side*.77,current-side*.77,current+side*1.32,current-side*1.32];
  let selected=targetYaw,score=-Infinity;
  for(const heading of candidates){
    let clear=0;
    for(const fraction of [.24,.49,.76,1]){
      const ahead=stepAhead(f.p,heading,pitch,lookahead*fraction);
      if(!safeSwimmer(ahead,heading,f))break;
      clear=fraction;
    }
    if(heading===targetYaw&&clear===1&&Math.abs(turn)<1.33)return targetYaw;
    const value=clear*3.1-Math.abs(headingDifference(heading,targetYaw))*.44
      -Math.abs(headingDifference(heading,current))*.16;
    if(value>score){score=value;selected=heading;}
  }
  return selected;
}
function refreshWaypoints(f,goal){
  // Cross the rock plane only in clear water above the arch, then follow a separate depth leg.
  const behind=goal.z<reefDepth-.62,currentlyBehind=f.p.z<reefDepth-.62;
  if(f.waypoint&&length(relative(f.waypoint,f.p))>.42&&f.waypointBehind===behind)return f.waypoint;
  if(behind!==currentlyBehind&&Math.abs(goal.z-f.p.z)>1.05){
    const high=5.45,span=1.38;
    const crossing=Math.abs(f.p.x)<1.02&&f.p.y>5.04;
    f.waypoint=point(clamp(f.p.x,-.74,.74),high,
      crossing?(behind?-span:span):(currentlyBehind?-span:span));
    f.waypointBehind=behind;
    return f.waypoint;
  }
  f.waypoint=null;
  return goal;
}
function stepFish(f,dt,center,flow){
  f.appetite=Math.min(1,f.appetite+dt*.038);
  if(elapsed>f.next||length(relative(f.goal,f.p))<.32){
    f.goal=choose(f);f.next=elapsed+random(4.5,9.2);
    if(f.kind!=='school'&&Math.random()<(f.kind==='firefish'?.64:.30))f.pause=elapsed+random(.5,f.kind==='firefish'?2.4:1.4);
  }
  let target=null,best=Infinity;
  for(const morsel of food){
    const taste=f.profile.taste[morsel.type]||0;
    const distance=length(relative(morsel.p,f.p));
    if(f.kind==='goby'&&morsel.p.y>.85)continue;
    if(taste<.2||f.appetite<.17||(taste<.30&&f.appetite<.8)||morsel.age<f.delay)continue;
    const score=distance/(taste+.32);
    if(distance<3.2+f.appetite*3.1&&score<best){best=score;target=morsel;}
  }
  let rawGoal=target?.p||(f.kind==='school'?schoolTarget:f.goal);
  const visiting=!f.evade&&!f.chase&&f.cleanUntil>elapsed;
  if(visiting){
    target=null;
    rawGoal=stationApproach;
    if(!f.cleanArrived&&length(relative(f.p,stationApproach))<.78){
      f.cleanArrived=true;f.cleanUntil=elapsed+3.1;stationVisits++;
    }
  }
  if(!target&&f.chase){
    rawGoal={...f.chase.p};add(rawGoal,f.chase.v,.24);
  }else if(f.evade){
    target=null;
    rawGoal={...f.p};add(rawGoal,unit(relative(f.p,f.evade.p)),1.9);rawGoal.y+=.36;
  }
  const goal=refreshWaypoints(f,rawGoal);
  const desired=unit(relative(goal,f.p));
  if(!target&&!f.waypoint&&f.kind==='school'){
    add(desired,unit(relative(center,f.p)),Math.min(.46,length(relative(center,f.p))*.23));
    add(desired,flow,.25);
  }
  for(const other of fish){
    if(f===other)continue;
    const offset=relative(f.p,other.p),distance=length(offset),gap=(f.size+other.size)*.45+.19;
    if(distance<gap)add(desired,unit(offset),(1-distance/gap)*1.12);
  }
  desired.x+=clamp((-6.55-f.p.x)*1.8,0,2)-clamp((f.p.x-6.55)*1.8,0,2);
  desired.y+=clamp((.36-f.p.y)*3,0,2)-clamp((f.p.y-5.8)*2,0,2);
  desired.z+=clamp((-4.08-f.p.z)*1.8,0,2)-clamp((f.p.z-3.85)*1.8,0,2);
  const pitchGoal=Math.atan2(desired.y,Math.max(.22,Math.hypot(desired.x,desired.z)));
  f.pitch+=(clamp(pitchGoal,-.54,.53)-f.pitch)*(1-Math.exp(-dt*3.5));
  const wanted=preferredTurn(f,desired,f.pitch);
  let angle=headingDifference(wanted,f.swimYaw);
  if(Math.abs(angle)>2.72)angle=Math.abs(angle)*f.turnSide;
  else if(Math.abs(angle)>.43)f.turnSide=Math.sign(angle);
  const rate=clamp(angle*2.35,-1.9,1.9);
  f.turnRate+=(rate-f.turnRate)*(1-Math.exp(-dt*6.8));
  const yawStep=clamp(f.turnRate*dt,-Math.abs(angle),Math.abs(angle));
  const yaw=f.swimYaw+yawStep;
  f.bend+=(clamp(-f.turnRate*.26,-.43,.43)-f.bend)*(1-Math.exp(-dt*5.4));
  f.bank+=(clamp(f.turnRate*.13,-.24,.24)-f.bank)*(1-Math.exp(-dt*4.4));
  const slow=1-.63*clamp(Math.abs(angle)/2.65,0,1);
  const urge=f.evade?1.71:target?(best<.48?.68:1.55):f.chase?1.36:f.pause>elapsed?.32:.93+.1*Math.sin(elapsed*.97+f.phase);
  const holding=visiting&&f.cleanArrived;
  const cruise=f.profile.speed*(holding?.10:urge)*slow;
  f.speed+=(cruise-f.speed)*(1-Math.exp(-dt*3.2));
  const next=advanceFish(f,yaw,f.pitch,f.speed*dt);
  if(next){
    const traveled=relative(next,f.p);
    f.v=point(traveled.x/Math.max(dt,.001),traveled.y/Math.max(dt,.001),traveled.z/Math.max(dt,.001));
    f.p=next;
    f.swimYaw=yaw;
  }else{
    f.speed*=Math.exp(-dt*5);
    f.v=point();
    if(safeSwimmer(f.p,yaw,f))f.swimYaw=yaw;
    else{
      const swing=f.swimYaw-f.turnSide*dt*.87;
      if(safeSwimmer(f.p,swing,f))f.swimYaw=swing;
      else f.turnSide*=-1;
    }
  }
  f.facing=Math.cos(f.swimYaw);
  f.beat=(f.beat+dt*(3.25+f.speed*4.85+Math.abs(f.turnRate)*1.12))%(Math.PI*2);
  if(target&&length(relative(target.p,f.p))<f.size*.54+.22){
    const i=food.indexOf(target);
    if(i>=0){food.splice(i,1);f.appetite-=.19;eaten[f.kind]++;}
  }
}
function drawRock(rock){
  const {p,sx,sy,corners,facets}=rock, q=project(p);
  ctx.save();ctx.translate(q.x,q.y);ctx.scale(q.s*sx,q.s*sy);
  ctx.beginPath();
  corners.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.closePath();
  const surface=ctx.createLinearGradient(-.6,-1,.3,1);
  surface.addColorStop(0,'#a69b83');surface.addColorStop(.4,'#68797a');surface.addColorStop(1,'#21363c');
  ctx.fillStyle=surface;ctx.fill();ctx.clip();
  const colors=['#d3bf9861','#172f3d71','#ac7b8e63','#758f8394'];
  for(const [x,y,a,b,shade] of facets){
    ctx.fillStyle=colors[Math.floor(shade*4)];
    ctx.beginPath();ctx.moveTo(x-a,y);ctx.lineTo(x-a*.5,y-b);
    ctx.lineTo(x+a,y-b*.38);ctx.lineTo(x+a*.54,y+b);ctx.closePath();ctx.fill();
  }
  ctx.restore();
}
function drawCoral(coral){
  const {p,size,color,type,branches,phase}=coral,q=project(p);
  ctx.save();ctx.translate(q.x,q.y);ctx.scale(q.s*size,q.s*size);
  ctx.lineCap='round';
  for(const branch of branches){
    const sway=Math.sin(elapsed*.97+phase+branch.b[1])* (type==='branch'?.02:.091);
    ctx.beginPath();ctx.moveTo(branch.a[0]-branch.a[1]*sway,branch.a[1]);
    ctx.quadraticCurveTo(branch.a[0]*.37+branch.b[0]*.63,branch.a[1]*.65+branch.b[1]*.35,branch.b[0]-branch.b[1]*sway,branch.b[1]);
    ctx.lineWidth=branch.width*1.41;ctx.strokeStyle='#483849';ctx.stroke();
    ctx.lineWidth=branch.width;ctx.strokeStyle=color;ctx.stroke();
    if(branch.depth===0){
      ctx.beginPath();ctx.arc(branch.b[0]-branch.b[1]*sway,branch.b[1],branch.width*.72,0,7);
      ctx.fillStyle=type==='anemone'?'#f4afbb':'#f8d59a';ctx.fill();
    }
  }
  ctx.restore();
}
function outline(){
  ctx.beginPath();ctx.moveTo(.73,.03);
  ctx.bezierCurveTo(.59,-.60,-.20,-.68,-.68,-.12);
  ctx.bezierCurveTo(-.78,-.03,-.69,.13,-.55,.18);
  ctx.bezierCurveTo(-.15,.59,.56,.45,.73,.03);
  ctx.closePath();
}
const atlasTiles={clown:[0,0],tang:[1,0],yellow:[2,0],goby:[0,1],school:[1,1],anthias:[2,1],gramma:[0,2],cardinal:[1,2],firefish:[2,2],angel:[0,3]};
let fishLayer,fish3D;
function createFishRenderer(){
  const view=document.createElement('canvas');
  view.width=288;view.height=234;
  const gl=view.getContext('webgl',{alpha:true,antialias:true,depth:true,premultipliedAlpha:false,preserveDrawingBuffer:true,powerPreference:'low-power'});
  if(!gl||typeof gl.createShader!=='function')return null;
  const vertex=`
    precision mediump float;
    attribute vec3 position,normal;
    attribute vec2 texcoord;
    attribute float bulk;
    uniform vec4 turn,maneuver;
    uniform vec2 swim;
    varying vec2 uv;
    varying vec3 n;
    varying float body;
    void main(){
      vec3 p=position;
      float tail=pow(clamp(-p.x*.81+.25,0.,1.),1.75);
      float bodyArc=tail*maneuver.x;
      if(bulk>-.5){
        p.z+=bodyArc+sin(swim.x-p.x*3.1)*tail*(.095+swim.y*.17);
        p.y+=cos(swim.x-p.x*3.1)*tail*.032;
      }else if(bulk> -2.5){
        float spread=clamp((abs(p.z)-.13)*3.2,0.,1.);
        float finSide=sign(p.z);
        float stroke=sin(swim.x*1.6+finSide*.98);
        p.z+=finSide*spread*(stroke*.049+maneuver.y*finSide*.084);
        p.y+=spread*cos(swim.x*1.6+finSide)*.081;
        p.x+=spread*stroke*.05;
      }
      vec3 pitched=vec3(p.x*turn.z-p.y*turn.w,p.x*turn.w+p.y*turn.z,p.z);
      vec3 banked=vec3(pitched.x,pitched.y*maneuver.z-pitched.z*maneuver.w,pitched.y*maneuver.w+pitched.z*maneuver.z);
      vec3 rotated=vec3(turn.x*banked.x-turn.y*banked.z,banked.y,turn.y*banked.x+turn.x*banked.z);
      vec3 bendNormal=normal;
      bendNormal.x-=tail*maneuver.x*normal.z*.55;
      vec3 normal3=vec3(bendNormal.x*turn.z-bendNormal.y*turn.w,bendNormal.x*turn.w+bendNormal.y*turn.z,bendNormal.z);
      vec3 bankNormal=vec3(normal3.x,normal3.y*maneuver.z-normal3.z*maneuver.w,normal3.y*maneuver.w+normal3.z*maneuver.z);
      n=vec3(turn.x*bankNormal.x-turn.y*bankNormal.z,bankNormal.y,turn.y*bankNormal.x+turn.x*bankNormal.z);
      uv=texcoord;body=bulk;
      float perspective=1.+rotated.z*.14;
      gl_Position=vec4(rotated.x*perspective/1.26,rotated.y*perspective/1.025,-rotated.z*.39,1.);
    }`;
  const fragment=`
    precision mediump float;
    uniform sampler2D skin;
    uniform vec2 swim;
    varying vec2 uv;
    varying vec3 n;
    varying float body;
    void main(){
      vec4 texel=texture2D(skin,uv);
      if(body< -2.5)texel=vec4(.019,.024,.021,1.);
      else if(body<-.5)texel=vec4(texel.rgb*.87+.08,1.);
      if(texel.a<.42){
        if(body<.56)discard;
        vec4 a=texture2D(skin,uv+vec2(0.,-.009));
        vec4 b=texture2D(skin,uv+vec2(0.,.009));
        texel=a.a>b.a?a:b;
        if(texel.a<.42)texel=vec4(.36,.34,.29,1.);
      }
      vec3 normal=normalize(n);
      vec3 light=normalize(vec3(-.43,.74,.62));
      float diffuse=max(0.,dot(normal,light));
      float shine=pow(max(0.,dot(normal,normalize(light+vec3(0.,0.,1.)))),18.);
      vec3 color=texel.rgb*(.64+.41*diffuse)+shine*.12;
      gl_FragColor=vec4(color*(1.-max(0.,swim.y-.55)*.17),1.);
    }`;
  function compile(kind,source){
    const sh=gl.createShader(kind);gl.shaderSource(sh,source);gl.compileShader(sh);
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh));
    return sh;
  }
  const program=gl.createProgram();
  gl.attachShader(program,compile(gl.VERTEX_SHADER,vertex));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fragment));
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const texture=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,fishAtlas);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.uniform1i(gl.getUniformLocation(program,'skin'),0);
  gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
  gl.clearColor(0,0,0,0);
  const turn=gl.getUniformLocation(program,'turn'),swim=gl.getUniformLocation(program,'swim');
  const maneuver=gl.getUniformLocation(program,'maneuver');
  const attributes=[['position',3,0],['normal',3,3],['texcoord',2,6],['bulk',1,8]]
    .map(([name,size,offset])=>[gl.getAttribLocation(program,name),size,offset]);
  const sampler=document.createElement('canvas');
  sampler.width=fishAtlas.naturalWidth;sampler.height=fishAtlas.naturalHeight;
  const paint=sampler.getContext('2d',{willReadFrequently:true});
  paint.drawImage(fishAtlas,0,0);
  const rgba=paint.getImageData(0,0,sampler.width,sampler.height).data;
  const meshes={};
  const columns=46,rings=20,tw=sampler.width/3,th=sampler.height/4;
  for(const [kind,[tileX,tileY]] of Object.entries(atlasTiles)){
    const vertices=[],indices=[];
    let min=tw-1,max=0;
    for(let y=0;y<th;y++)for(let x=0;x<tw;x++){
      if(rgba[((tileY*th+y)*sampler.width+tileX*tw+x)*4+3]>175){min=Math.min(min,x);max=Math.max(max,x);}
    }
    const halfWidth=(max-min)*.5;
    if(halfWidth<4)continue;
    let cheek=null;
    const eyePosition={clown:.91,tang:.86,yellow:.84,goby:.91,school:.91,anthias:.90,gramma:.90,cardinal:.85,firefish:.92,angel:.86}[kind];
    for(let col=0;col<=columns;col++){
      const u=col/columns;
      const x=Math.round(min+(max-min)*u);
      let top=th,bottom=-1;
      for(let y=0;y<th;y++){
        for(let shift=-1;shift<=1;shift++){
          const px=tileX*tw+clamp(x+shift,0,tw-1);
          if(rgba[((tileY*th+y)*sampler.width+px)*4+3]>117){top=Math.min(top,y);bottom=Math.max(bottom,y);}
        }
      }
      if(bottom<top){top=th*.5;bottom=top+1;}
      const mid=(top+bottom)*.5;
      const radius=Math.max(1,(bottom-top)*.5);
      const fullness={goby:.26,clown:.34,school:.24,tang:.26,yellow:.245,anthias:.27,gramma:.28,cardinal:.31,firefish:.24,angel:.29}[kind];
      const upperHead=Math.exp(-((u-.71)**2)/.049);
      const volume=Math.sin(Math.PI*u)**.92*fullness*(.74+.28*upperHead+.2*u);
      const tailTaper=clamp((u-.19)*4.0,.06,1);
      if(col===Math.round(columns*eyePosition)){
        cheek={x:u*2-1,y:(th*.5-mid+radius*.24)/halfWidth,z:volume*.95};
      }
      for(let ring=0;ring<=rings;ring++){
        const angle=ring/rings*Math.PI*2;
        const c=Math.cos(angle),z=Math.sin(angle);
        const yy=mid-radius*c;
        const ridge=1-.27*Math.abs(c)**1.35;
        vertices.push(u*2-1,(th*.5-yy)/halfWidth,z*volume*tailTaper*ridge,
          (u-.5)*.62,c*.81,z,(tileX*tw+x+.5)/sampler.width,(tileY*th+yy+.5)/sampler.height,
          clamp((1-Math.abs(c))*tailTaper,0,1));
        if(col<columns&&ring<rings){
          const a=col*(rings+1)+ring,b=a+rings+1;
          indices.push(a,b,a+1,b,b+1,a+1);
        }
      }
    }
    // Add paired pectoral fins and the rounded eye surfaces as separate 3D geometry.
    const finY=kind==='goby'?-.08:-.16;
    const textureU=(tileX*tw+min+(max-min)*.60)/sampler.width;
    const textureV=(tileY*th+th*.57)/sampler.height;
    for(const side of [-1,1]){
      const root=vertices.length/9;
      const front=kind==='goby'?.24:.28;
      for(const [x,y,z] of [[front,finY,.24],[.14,finY-.13,.34],[-.12,finY-.20,.50],[-.34,finY-.10,.54],[-.22,finY+.035,.39]]){
        vertices.push(x,y,z*side,0,.62,side*.78,textureU,textureV,-1.);
      }
      indices.push(root,root+1,root+2,root,root+2,root+3,root,root+3,root+4);
      if(!cheek)continue;
      const eyeRoot=vertices.length/9;
      const eyeRadius=kind==='school'?.043:kind==='cardinal'?.059:.050;
      for(let lat=0;lat<=6;lat++){
        const theta=lat*Math.PI/6;
        for(let lon=0;lon<=10;lon++){
          const phi=lon*2*Math.PI/10;
          const nx=Math.sin(theta)*Math.cos(phi),ny=Math.cos(theta),nz=Math.sin(theta)*Math.sin(phi);
          vertices.push(cheek.x+eyeRadius*nx,cheek.y+eyeRadius*ny,side*cheek.z+eyeRadius*nz,
            nx,ny,nz,textureU,textureV,-3.);
          if(lat<6&&lon<10){
            const a=eyeRoot+lat*11+lon,b=a+11;
            indices.push(a,b,a+1,b,b+1,a+1);
          }
        }
      }
    }
    const vb=gl.createBuffer(),ib=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
    meshes[kind]={vb,ib,count:indices.length};
  }
  view.addEventListener('webglcontextlost',event=>{event.preventDefault();fish3D=null;});
  return {canvas:view,draw(f){
    const mesh=meshes[f.kind];
    if(!mesh)return false;
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.bindBuffer(gl.ARRAY_BUFFER,mesh.vb);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,mesh.ib);
    for(const [id,count,offset] of attributes){
      if(id<0)continue;
      gl.enableVertexAttribArray(id);gl.vertexAttribPointer(id,count,gl.FLOAT,false,36,offset*4);
    }
    const yaw=f.swimYaw,pitch=f.pitch;
    gl.uniform4f(turn,Math.cos(yaw),Math.sin(yaw),Math.cos(pitch),Math.sin(pitch));
    gl.uniform4f(maneuver,f.bend,clamp(f.turnRate*.44,-1,1),Math.cos(f.bank),Math.sin(f.bank));
    gl.uniform2f(swim,f.beat+f.phase,clamp(f.speed*.44+(1-f.p.z)*.036,0,1));
    gl.drawElements(gl.TRIANGLES,mesh.count,gl.UNSIGNED_SHORT,0);
    return true;
  }};
}

function drawTexturedFish(f,q){
  const [col,row]=atlasTiles[f.kind];
  const tileWidth=fishAtlas.naturalWidth/3,tileHeight=fishAtlas.naturalHeight/4;
  const {v,phase}=f;
  const speed=length(v);
  const facing=f.facing<0?-1:1;
  const broadside=Math.abs(f.facing);
  const size=q.s*f.size;
  if(!fishLayer){
    fishLayer=document.createElement('canvas');fishLayer.width=352;fishLayer.height=258;
  }
  const g=fishLayer.getContext('2d'),layerWidth=fishLayer.width,layerHeight=fishLayer.height;
  g.clearRect(0,0,layerWidth,layerHeight);
  const width=320*(.31+broadside*.69);
  const height=226*(1+.11*(1-broadside));
  const stride=quality==='low'?13:24;
  const block=width/stride,sourceBlock=tileWidth/stride;
  const center=layerWidth*.5;
  for(let i=0;i<stride;i++){
    const u=i/stride,nextU=(i+1)/stride;
    const tail=Math.max(0,1-u*1.56)**2.1,nextTail=Math.max(0,1-nextU*1.56)**2.1;
    const wave=Math.sin(f.beat-u*6+phase)*tail;
    const fold=18+(1-broadside)*29;
    const moveX=wave*fold;
    const nextX=Math.sin(f.beat-nextU*6+phase)*nextTail*fold;
    const spine=wave*(10+Math.abs(f.bank)*18);
    const bulge=1+Math.sin(u*Math.PI)*(.04+.12*(1-broadside));
    const localHeight=height*bulge;
    const sx=col*tileWidth+i*sourceBlock,sy=row*tileHeight;
    g.drawImage(fishAtlas,sx,sy,sourceBlock+(i===stride-1?0:.65),tileHeight,
      center-width*.5+i*block+moveX,(layerHeight-localHeight)*.5+spine,
      Math.max(block*.19,block+nextX-moveX+.55),localHeight);
  }
  g.globalCompositeOperation='source-atop';
  const shade=g.createLinearGradient(center-width*.29,34,center+width*.11,layerHeight-32);
  shade.addColorStop(0,'rgba(255,255,255,.23)');
  shade.addColorStop(.37,'rgba(255,255,255,.035)');
  shade.addColorStop(.58,'rgba(0,0,0,0)');
  shade.addColorStop(1,'rgba(0,0,0,.49)');
  g.fillStyle=shade;g.fillRect(0,0,layerWidth,layerHeight);
  const far=clamp((1.1-f.p.z)*.046,0,.28);
  if(far>0){g.fillStyle='rgba(12,21,24,'+far+')';g.fillRect(0,0,layerWidth,layerHeight);}
  g.globalCompositeOperation='source-over';
  const scale=size*1.94/320;
  ctx.save();ctx.translate(q.x,q.y);
  ctx.rotate(-clamp(v.y/Math.max(.5,speed),-.53,.53)*facing*.72+f.bank);
  ctx.scale(facing,1);
  ctx.drawImage(fishLayer,-layerWidth*scale*.5,-layerHeight*scale*.5,layerWidth*scale,layerHeight*scale);
  ctx.restore();
}

function drawFish(f){
  const {p,v,kind,profile,size,phase}=f,q=project(p);
  if(fish3D?.draw(f)){
    const size=q.s*f.size;
    ctx.drawImage(fish3D.canvas,q.x-size*1.22,q.y-size*.992,size*2.44,size*1.984);
    return;
  }
  if(fishAtlas.naturalWidth){drawTexturedFish(f,q);return;}
  const fin=Math.sin(f.beat+phase);
  const flex=Math.sin(f.beat+phase-.86);
  const finOpening=.68+.32*Math.abs(fin);
  const throughWater=1;
  const horizontal=.25+.75*Math.abs(f.facing);
  const facing=f.facing<0?-1:1;
  const scale=q.s*size;
  ctx.save();
  ctx.translate(q.x,q.y);
  ctx.rotate(-clamp(v.y,-.6,.6)*.58*facing);
  ctx.scale(scale*horizontal*facing,scale*profile.height*2);
  ctx.globalAlpha=throughWater*.74;
  const tail=(kind==='tang'||kind==='yellow')?'#f4d447':kind==='clown'?'#ec662c':profile.shade;
  ctx.fillStyle=tail;ctx.strokeStyle=profile.shade;ctx.lineWidth=.039;
  ctx.beginPath();ctx.moveTo(-.57,0);
  const tip=-1.05+fin*.19;
  ctx.quadraticCurveTo(-.81+flex*.15,-.21,tip,-.33*finOpening);
  ctx.quadraticCurveTo(tip+.15,0,tip,.30*finOpening);
  ctx.quadraticCurveTo(-.83+flex*.15,.16,-.57,0);ctx.fill();ctx.stroke();
  ctx.save();
  ctx.clip();
  ctx.lineWidth=.014;
  ctx.strokeStyle='#fff5d5a6';
  for(let ray=-3;ray<=3;ray++){
    ctx.beginPath();ctx.moveTo(-.64,ray*.013);
    ctx.quadraticCurveTo(-.82+flex*.07,ray*.052,tip+.011,ray*.104*finOpening);ctx.stroke();
  }
  ctx.restore();
  ctx.beginPath();ctx.moveTo(.43,-.27);ctx.quadraticCurveTo(.02,-.76,-.55,-.25);ctx.lineTo(-.47,-.12);ctx.fill();
  ctx.beginPath();ctx.moveTo(.15,.26);ctx.quadraticCurveTo(-.28,.65,-.59,.18);ctx.fill();
  ctx.globalAlpha=throughWater;
  ctx.save();outline();ctx.clip();
  const body=ctx.createLinearGradient(-.19,-.57,.14,.53);
  body.addColorStop(0,profile.shade);body.addColorStop(.44,profile.body);body.addColorStop(.73,profile.body);
  body.addColorStop(1,kind==='clown'?'#f69249':kind==='tang'?'#79aefa':'#d6f1db');
  ctx.fillStyle=body;ctx.fillRect(-.85,-.68,1.66,1.35);
  if(kind==='clown'){
    for(const [x,thick] of [[-.53,.115],[-.046,.19],[.42,.15]]){
      ctx.beginPath();ctx.moveTo(x-.08,-.63);ctx.quadraticCurveTo(x+.19,0,x-.045,.61);
      ctx.lineWidth=thick+.072;ctx.strokeStyle='#4b2725';ctx.stroke();
      ctx.lineWidth=thick;ctx.strokeStyle='#fff5de';ctx.stroke();
    }
  }
  if(kind==='tang'){
    ctx.fillStyle='#192e77';ctx.beginPath();ctx.moveTo(-.75,-.08);
    ctx.bezierCurveTo(-.18,-.54,.34,-.53,.52,-.30);
    ctx.bezierCurveTo(.11,-.26,.19,.04,-.56,.21);ctx.fill();
  }
  if(kind==='yellow'){
    ctx.strokeStyle='#fff0a567';ctx.lineWidth=.08;
    ctx.beginPath();ctx.moveTo(-.4,.15);ctx.quadraticCurveTo(.11,.34,.47,.14);ctx.stroke();
  }
  if(kind==='anthias'){
    ctx.strokeStyle='#ffd07e8a';ctx.lineWidth=.051;
    ctx.beginPath();ctx.moveTo(.59,-.06);ctx.quadraticCurveTo(.22,.05,-.38,.13);ctx.stroke();
  }
  if(kind==='goby'){
    for(let i=0;i<8;i++){
      ctx.fillStyle=i%2?'#60524387':'#9b795ec0';
      ctx.beginPath();ctx.ellipse(-.60+i*.145,.01+Math.sin(i*1.3)*.10,.046,.16,-.49,0,7);ctx.fill();
    }
  }
  const shines=quality==='low'?9:22;
  for(let i=0;i<shines;i++){
    const x=-.55+i%8*.12,y=-.26+Math.floor(i/8)*.16+(i%2)*.049;
    ctx.strokeStyle='#fff4c34b';ctx.lineWidth=.012;
    ctx.beginPath();ctx.arc(x,y,.046,-1,1);ctx.stroke();
  }
  ctx.restore();
  outline();ctx.strokeStyle=profile.shade;ctx.lineWidth=.034;ctx.stroke();
  ctx.strokeStyle=profile.shade;ctx.lineWidth=.022;
  ctx.beginPath();ctx.moveTo(.38,.185);ctx.quadraticCurveTo(.31,.03,.35,-.18);ctx.stroke();
  ctx.fillStyle=kind==='tang'?'#9cc7f08c':'#f6dab670';
  ctx.beginPath();ctx.moveTo(.23,.015);ctx.quadraticCurveTo(-.12,-.06,-.28,.13+fin*.1);
  ctx.quadraticCurveTo(-.09,.27,.23,.07);ctx.fill();
  ctx.lineWidth=.011;
  ctx.strokeStyle='#fff1d194';
  for(let ray=0;ray<4;ray++){
    ctx.beginPath();ctx.moveTo(.21,.036);
    ctx.quadraticCurveTo(.04,.04+ray*.024,-.26+ray*.048,.13+fin*.10+ray*.016);ctx.stroke();
  }
  ctx.strokeStyle='#e2f9e84b';ctx.lineWidth=.018;
  ctx.beginPath();ctx.moveTo(-.50,-.18);ctx.quadraticCurveTo(.07,-.47,.60,-.18);ctx.stroke();
  ctx.fillStyle='#392b26';ctx.beginPath();ctx.ellipse(.49,-.103,.072,.076,0,0,7);ctx.fill();
  ctx.fillStyle='#121721';ctx.beginPath();ctx.arc(.50,-.106,.054,0,7);ctx.fill();
  ctx.fillStyle='#fffae7';ctx.beginPath();ctx.arc(.518,-.13,.019,0,7);ctx.fill();
  ctx.restore();
}
function render(){
  ctx.save();ctx.translate(view.x,view.y);ctx.scale(view.zoom,view.zoom);
  ctx.drawImage(backdrop,0,0,w,h);
  if(photoFrame){
    const {x,y,width,height}=photoFrame;
    ctx.drawImage(reefPhoto,x,y,width,height);
  }
  const moteCount=quality==='low'?64:dust.length;
  for(let i=0;i<moteCount;i++){
    const mote=dust[i];
    const travel=elapsed*(.31+(i%6)*.075);
    const x=((mote.p.x+13+travel)%26)-13;
    const y=mote.p.y+reefCurrent(x*.23,elapsed+mote.phase)*.18;
    const q=project(point(x,y,mote.p.z));
    const radius=Math.max(.40,q.s*mote.size*.82);
    ctx.fillStyle=i%6?'#d3fff543':'#e9fff062';ctx.beginPath();
    ctx.ellipse(q.x,q.y,radius*(i%4?1:1.55),radius*.69,-.22,0,Math.PI*2);ctx.fill();
  }
  const queue=[
    ...(photoFrame?[]:[
      ...rocks.map(o=>[o.p.z+o.sz*.18,drawRock,o]),
      ...corals.map(o=>[o.p.z,drawCoral,o])
    ]),
    ...cleaners.map(o=>[o.p.z,drawShrimp,o]),
    ...fish.map(o=>[o.p.z,drawFish,o])
  ];
  queue.sort((a,b)=>a[0]-b[0]);
  if(photoFrame){
    for(const [depth,draw,object] of queue){
      if(depth<reefDepth)draw(object);
    }
    drawForeground();
    drawLiveCorals();
    for(const [depth,draw,object] of queue){
      if(depth>=reefDepth)draw(object);
    }
  }else{
    for(const [,draw,object] of queue)draw(object);
  }
  for(const morsel of food){
    const q=project(morsel.p);
    ctx.save();ctx.translate(q.x,q.y);ctx.rotate(morsel.age*1.35+morsel.phase);
    ctx.globalAlpha=clamp(menus[morsel.type].life-morsel.age,0,1);
    ctx.fillStyle=menus[morsel.type].color;
    ctx.beginPath();ctx.ellipse(0,0,q.s*morsel.size,q.s*morsel.size*(morsel.type==='pellets'?.85:.57),0,0,7);ctx.fill();ctx.restore();
  }
  for(const ripple of ripples){
    const q=project(ripple.p);
    ctx.globalAlpha=1-ripple.age;
    ctx.strokeStyle='#dbffe6c4';ctx.lineWidth=1.3;
    ctx.beginPath();ctx.arc(q.x,q.y,5+34*ripple.age,0,7);ctx.stroke();
  }
  ctx.globalAlpha=1;
  if(dark>.001){
    ctx.fillStyle='rgba(2, 13, 51, '+dark*.63+')';
    ctx.fillRect(0,0,w,h);
  }
  ctx.restore();
  const vignette=ctx.createRadialGradient(w*.52,h*.46,Math.min(w,h)*.26,w*.51,h*.53,Math.hypot(w,h)*.52);
  vignette.addColorStop(0,'#00000000');vignette.addColorStop(1,'#031d2aaa');
  ctx.fillStyle=vignette;ctx.fillRect(0,0,w,h);
}

function frame(now){
  const delta=last?(now-last)/1000:0,dt=Math.min(.05,delta);
  last=now;elapsed+=dt;
  dark+=(lightLevel()-dark)*(1-Math.exp(-dt*1.35));
  updateCamera(dt);
  if(elapsed>schoolChange){
    schoolTarget=Math.random()<.23?point(random(-1.3,1.3),random(4.85,5.75),random(-2.9,-1.7)):
      point(random(-4.8,4.8),random(3.8,5.7),random(1.7,3.6));
    schoolChange=elapsed+random(5,9);
  }
  reefInteractions();
  const school=fish.filter(f=>f.kind==='school'), center=point(),flow=point();
  for(const f of school){add(center,f.p,1/school.length);add(flow,f.v,1);}
  for(const f of fish)stepFish(f,dt,center,unit(flow));
  for(let i=food.length-1;i>=0;i--){
    const f=food[i],menu=menus[f.type];
    f.age+=dt;
    f.p.y=Math.max(.11,f.p.y-dt*menu.sink);
    f.p.x+=(.21+reefCurrent(f.p.y*.76,elapsed+f.phase*.09))*dt*menu.drift;
    f.p.z+=Math.cos(f.age+f.phase)*dt*menu.drift*.52;
    if(f.age>=menu.life)food.splice(i,1);
  }
  stepCleaners(dt);
  for(let i=ripples.length-1;i>=0;i--){
    ripples[i].age+=dt*1.45;
    if(ripples[i].age>=1)ripples.splice(i,1);
  }
  if(elapsed>2&&delta>0&&delta<.5&&quality==='high'){
    samples++;sampleTime+=delta;
    if(sampleTime>=4){
      if(samples/sampleTime<31){quality='low';saved('reef-quality',quality);resize();}
      sampleTime=samples=0;
    }
  }
  render();
  request=requestAnimationFrame(frame);
}

if(ctx){
  reefPhoto.onload=()=>{
    aimPhoto();
    try{prepareCorals();}catch(error){console.warn('Nie udało się przygotować animacji korali',error);}
  };
  reefPhoto.src=reefSource?.content||'./rafa.jpg';
  fishAtlas.onload=()=>{
    try{fish3D=createFishRenderer();}catch(error){console.warn('Tryb zgodności grafiki ryb',error);}
  };
  fishAtlas.src=fishSource?.content||'./ryby.png?v=11';
  toggleLight(lightMode);updateMenu();resize();
  window.addEventListener('resize',resize);
  document.addEventListener('visibilitychange',()=>{
    cancelAnimationFrame(request);last=0;
    if(!document.hidden)request=requestAnimationFrame(frame);
  });
  if(!document.hidden)request=requestAnimationFrame(frame);
  if('serviceWorker' in navigator&&location.protocol!=='file:'){
    navigator.serviceWorker.register('./sw.js').catch(console.error);
  }
  if(new URLSearchParams(location.search).has('test')){
    window.reefSnapshot=()=>({eaten:{...eaten},stationVisits,lightMode,dark,camera:{...view},chaseCount,minimumFishGap:Math.min(...fish.flatMap((f,i)=>fish.slice(i+1).map(other=>fishClearance(bodyAxis(f.p,f.swimYaw,f),bodyAxis(other.p,other.swimYaw,other))))),food:food.map(f=>({type:f.type,...f.p})),elapsed,
      positions:fish.map(f=>({kind:f.kind,...f.p,yaw:f.swimYaw,bend:f.bend,speed:f.speed,safe:safeBody(f.p,f.swimYaw,f),clearance:Math.min(...solids.map(s=>clearance(f.p,s,f.size*.24)))}))});
  }
}else{
  get('error').hidden=false;
  feed.disabled=get('day').disabled=get('night').disabled=true;
}









