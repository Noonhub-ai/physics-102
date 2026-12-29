'use strict';
const $=id=>document.getElementById(id), f=n=>Math.abs(n)<1e-12?'0':Number(n.toPrecision(4)).toString(), e=1.6e-19;
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]], norm=a=>Math.hypot(...a);
const vec=a=>'('+a.map(f).join(', ')+')';
const axes=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]], dirs=['Right (+x)','Left (−x)','Up (+y)','Down (−y)','Out of page (+z)','Into page (−z)'];
const direction=a=>norm(a)<1e-10?'Zero force':dirs[axes.findIndex(b=>b.every((v,i)=>v===a[i]))]||'See components';
const range=(id,label,min,max,step,value,unit='')=>({id,label,min,max,step,value,unit});
const select=(id,label,options,value=0)=>({id,label,options,value});
const question=(q,options,answer,why)=>({q,options,answer,why});
const num=(q,unit,value,steps)=>({q,unit,value,steps});
const labs=[
{
 title:'Magnetic Poles and Compass', intro:'Move a compass around a bar magnet. Then compare what happens when two magnetic poles face each other.',eq:['Outside a magnet: N → S','Like poles repel · Unlike poles attract'],
 controls:[range('angle','Compass position',0,360,5,60,'°'),select('flip','Magnet orientation',['North on right','North on left']),select('pair','Pole facing the north pole',['South','North'])],
 predict:[question('What happens when two north poles face each other?',['Attract','Repel','No interaction'],1,'Like poles repel. Unlike poles attract.'),question('What direction does a compass north tip point?',['Along the local magnetic field','Always toward the magnet’s north pole','Perpendicular to the field'],0,'The compass aligns its north tip with the local magnetic field.')],
 practice:[question('How many poles does an ordinary bar magnet have?',['One','Two','Three'],1,'Every ordinary bar magnet has a north and a south pole.'),question('Outside a bar magnet, field lines point in which direction?',['S to N','N to S','Away from both'],1,'Outside the magnet, field lines go from north to south. They return inside the magnet.'),question('A freely suspended compass aligns with what?',['Gravity','Earth’s electric field','Earth’s magnetic field'],2,'The compass needle is a small magnet and aligns with the local magnetic field.')],
 run(s){const p=s.angle*Math.PI/180, x=1.75*Math.cos(p),y=1.75*Math.sin(p),sgn=s.flip?-1:1;
 const B=[0,0];for(const [xp,q] of [[.72,sgn],[-.72,-sgn]]){const dx=x-xp,dy=y,r=Math.hypot(dx,dy);B[0]+=q*dx/r**3;B[1]+=q*dy/r**3}
 return {read:[['Compass position',s.angle+'°'],['Facing poles',s.pair?'N–N':'N–S'],['Interaction',s.pair?'Repulsion':'Attraction']],steps:['A compass is a small magnet.','Its north tip aligns with the local field B.','Outside the bar, the field points away from N and toward S.','Inside the magnet the field lines return from S to N, forming closed loops.','Like poles repel; unlike poles attract. Earth’s field also aligns a freely suspended compass.'],scene:{kind:'magnet',x,y,B,flip:s.flip,pair:s.pair}}}
},
{
 title:'Magnetic Force Magnitude',intro:'Change the speed, field and angle. Notice why the force vanishes for parallel and antiparallel motion.',eq:['Fᴮ = |q|vB sin θ','1 T = 10⁴ G'],
 controls:[range('speed','Speed v',0,10,.5,8,'× 10⁶ m/s'),range('field','Field B',0,2,.005,.025,'T'),range('angle','Angle θ',0,180,5,60,'°')],
 predict:[question('At θ = 90°, increasing B by a factor of two changes F how?',['Halves','Doubles','Unchanged'],1,'The force magnitude is proportional to B.'),question('Which angles give zero force?',['90° only','45° and 135°','0° and 180°'],2,'The sine is zero for parallel and antiparallel vectors.')],
 practice:[num('Example 29.1. An electron moves at 8.0 × 10⁶ m/s through B = 0.025 T at 60°. Find the force magnitude.','× 10⁻¹⁴ N',2.771281292,['F = |q|vB sin θ','F = (1.60 × 10⁻¹⁹)(8.0 × 10⁶)(0.025) sin 60°','F ≈ 2.77 × 10⁻¹⁴ N']),num('A proton moves perpendicular to 0.5 T at 2 × 10⁶ m/s. Find F.','× 10⁻¹³ N',1.6,['sin 90° = 1','F = (1.6 × 10⁻¹⁹)(2 × 10⁶)(0.5) = 1.6 × 10⁻¹³ N']),num('Convert 2500 G to tesla.','T',.25,['1 T = 10⁴ G','2500/10⁴ = 0.250 T'])],
 run(s){let sin=Math.abs(Math.sin(s.angle*Math.PI/180)),F=e*s.speed*1e6*s.field*sin;
 return {read:[['sin θ',f(sin)],['Force magnitude',f(F*1e13)+' × 10⁻¹³ N'],['Field in gauss',f(s.field*1e4)+' G']],steps:['Use the magnitude |q| = 1.60 × 10⁻¹⁹ C.','v = '+s.speed+' × 10⁶ m/s','B = '+s.field+' T','F = |q|vB sin θ','F = (1.60 × 10⁻¹⁹)('+s.speed+' × 10⁶)('+s.field+') sin '+s.angle+'°','F ≈ '+f(F*1e13)+' × 10⁻¹³ N'],scene:{kind:'angle',angle:s.angle,v:s.speed,B:s.field,F:F*1e13}}}
},
{
 title:'Right-Hand Rule and Force Direction',intro:'Choose the direction of velocity and magnetic field. Predict the force, then switch the charge sign.',eq:['F⃗ᴮ = q(v⃗ × B⃗)','⊙ out of page · ⊗ into page'],
 controls:[select('v','Velocity direction',dirs,0),select('b','Magnetic field direction',dirs,5),select('q','Particle',['Proton (+)','Electron (−)'])],
 predict:[question('For a positive charge moving right with B into the page, which way is the force?',['Up','Down','Left'],0,'+x × −z = +y.'),question('Reverse only the charge sign. What changes?',['Speed doubles','Force reverses','Field reverses'],1,'Multiplication by a negative q reverses the cross-product direction.')],
 practice:[question('A negative particle moves left while B points up. Its force points…',['Into page','Out of page','Right'],1,'−x × +y = −z; negative charge reverses it to +z.'),question('A positive charge moves up, with B directed up and right at 45°. Initial deflection?',['Into page','Out of page','Zero'],0,'The upward component gives no force. +y × +x = −z.'),question('Velocity is antiparallel to B. Force direction?',['Along velocity','Opposite velocity','Zero force'],2,'sin 180° = 0. There is no magnetic deflection.')],
 run(s){const a=cross(axes[s.v],axes[s.b]),F=a.map(v=>s.q?-v:v);
 return {read:[['v × B direction',direction(a)],['Charge sign',s.q?'Negative':'Positive'],['Magnetic force',direction(F)]],steps:['Use +x to the right, +y up and +z out of the page.','Point your right-hand fingers along v and curl toward B.','Your thumb gives v × B: '+direction(a)+'.',s.q?'The electron has negative charge. Reverse that direction.':'The proton has positive charge. Keep that direction.','F points '+direction(F)+'.'],scene:{kind:'direction',v:axes[s.v],b:axes[s.b],F}}}
},
{
 title:'Cross Product in Components',intro:'Use i, j and k components to solve the magnetic force when neither vector lies along a single axis.',eq:['F⃗ = q(v⃗ × B⃗)','|F⃗| = √(Fₓ² + Fᵧ² + F_z²)'],
 controls:[...['vx','vy','vz','bx','by','bz'].map((id,i)=>range(id,['vₓ','vᵧ','v_z','Bₓ','Bᵧ','B_z'][i],-6,6,1,[2,-4,1,1,2,-1][i],i<3?'m/s':'T')),select('q','Charge',['Proton (+)','Electron (−)'])],
 predict:[question('If v and B are swapped in the cross product, what happens?',['Same vector','Opposite vector','Always zero'],1,'B × v = −(v × B).'),question('If the cross product is (2, 3, 8), its magnitude is…',['13','√77','77'],1,'√(4+9+64)=√77.')],
 practice:[num('Problem 8. A proton has v = (2, −4, 1) m/s and B = (1, 2, −1) T. Find |F|.','× 10⁻¹⁹ N',1.6*Math.sqrt(77),['v × B = (2, 3, 8)','F = (3.2, 4.8, 12.8) × 10⁻¹⁹ N','|F| = √(3.2² + 4.8² + 12.8²) × 10⁻¹⁹ ≈ 14.0 × 10⁻¹⁹ N']),num('v = (3, 0, 0) m/s, B = (0, 2, 0) T. Find the proton’s F_z.','× 10⁻¹⁹ N',9.6,['v × B = (0,0,6)','F_z = (1.6)(6) × 10⁻¹⁹ = 9.6 × 10⁻¹⁹ N']),num('Find the magnitude of (1, 4, −1) × (2, −4, 6).','',Math.sqrt(20**2+8**2+12**2),['i component = 24 − 4 = 20','j component = −2 − 6 = −8','k component = −4 − 8 = −12','Magnitude = √(400 + 64 + 144) ≈ 24.7'])],
 run(s){let v=[s.vx,s.vy,s.vz],B=[s.bx,s.by,s.bz],p=cross(v,B),F=p.map(n=>n*(s.q?-1.6:1.6));return {read:[['v × B',vec(p)],['F (× 10⁻¹⁹ N)',vec(F)],['|F| (× 10⁻¹⁹ N)',f(norm(F))]],steps:['v × B = ('+s.vy+' × '+s.bz+' − '+s.vz+' × '+s.by+', '+s.vz+' × '+s.bx+' − '+s.vx+' × '+s.bz+', '+s.vx+' × '+s.by+' − '+s.vy+' × '+s.bx+')','v × B = '+vec(p),'Multiply each component by '+(s.q?'−':'')+'1.60 × 10⁻¹⁹ C.','F = '+vec(F)+' × 10⁻¹⁹ N','|F| = √('+F.map(n=>f(n)+'²').join(' + ')+') × 10⁻¹⁹ N','|F| ≈ '+f(norm(F))+' × 10⁻¹⁹ N'],scene:{kind:'components',v,B,F}}}
},
{
 title:'Electric vs Magnetic Forces',intro:'Compare the forces on a stationary or moving particle. See why magnetic force alone cannot change its kinetic energy.',eq:['F⃗ᴱ = qE⃗','F⃗ᴮ = q(v⃗ × B⃗)'],
 controls:[select('q','Particle',['Proton (+)','Electron (−)']),range('speed','Speed v',0,5,.5,2,'× 10⁶ m/s'),range('ef','Electric field E',0,5,.5,2,'× 10⁵ V/m'),range('bf','Magnetic field B',0,1,.1,.5,'T')],
 predict:[question('At rest in nonzero E and B, which force can be nonzero?',['Both','Electric only','Magnetic only'],1,'Electric force does not require motion. Magnetic force is zero when v = 0.'),question('Can a static magnetic field alone increase a particle’s speed?',['Yes','No','Only for electrons'],1,'Fᴮ is perpendicular to v, so magnetic work is zero.')],
 practice:[num('A proton is at rest in E = 2 × 10⁵ V/m. Find |Fᴱ|.','× 10⁻¹⁴ N',3.2,['F = |q|E','F = (1.6 × 10⁻¹⁹)(2 × 10⁵) = 3.2 × 10⁻¹⁴ N']),question('A moving charge is in a magnetic field only. Which quantity can change?',['Speed','Direction of velocity','Kinetic energy'],1,'A perpendicular magnetic force changes direction without changing speed.'),question('An electron is in an electric field directed right. Which way is Fᴱ?',['Right','Left','Up'],1,'An electron has negative charge, so its force opposes E.')],
 run(s){const sign=s.q?-1:1,fe=sign*e*s.ef*1e5,fb=sign*e*s.speed*1e6*s.bf;
 return {read:[['Electric force magnitude',f(Math.abs(fe)*1e13)+' × 10⁻¹³ N'],['Magnetic force magnitude',f(Math.abs(fb)*1e13)+' × 10⁻¹³ N'],['Magnetic power F · v','0 W']],steps:['E points right; v points right; B points into the page.','Fᴱ = qE. Magnitude = '+f(Math.abs(fe)*1e13)+' × 10⁻¹³ N.','Fᴮ = |q|vB (θ = 90°). Magnitude = '+f(Math.abs(fb)*1e13)+' × 10⁻¹³ N.','Fᴮ is perpendicular to v, so Fᴮ · v = 0.','The magnetic field alone does no work.'],scene:{kind:'compare',sign,fe:Math.abs(fe)*1e13,fb:Math.abs(fb)*1e13,v:s.speed,E:s.ef,B:s.bf}}}
},
{
 title:'Circular Motion in a Magnetic Field',intro:'Watch a charged particle turn in a uniform magnetic field. The simulation slows the physical motion so you can follow the arrows.',eq:['|q|vB = mv²/r','r = mv/(|q|B)','v = |q|Br/m'],
 controls:[select('q','Particle',['Proton (+)','Electron (−)']),range('speed','Speed v',.5,8,.5,4.5,'× 10⁶ m/s'),range('B','Field B',.1,1,.05,.35,'T'),select('dir','Field direction',['Into page','Out of page'])],
 predict:[question('At fixed mass and speed, doubling B changes r how?',['Doubles','Halves','Unchanged'],1,'r = mv/(|q|B). Doubling B halves r.'),question('Switch from a proton to an electron at the same speed and B. What happens?',['Same radius and direction','Smaller radius, opposite rotation','Larger radius, same rotation'],1,'The electron has a much smaller mass and opposite charge.')],
 practice:[num('Example 29.2. A proton follows a circle of radius 14 cm in B = 0.35 T. Find its speed. Use mₚ = 1.67 × 10⁻²⁷ kg.','× 10⁶ m/s',4.694610778,['r = 0.14 m','v = |q|Br/m','v = (1.60 × 10⁻¹⁹)(0.35)(0.14)/(1.67 × 10⁻²⁷)','v ≈ 4.69 × 10⁶ m/s']),num('A proton moves at 4 × 10⁶ m/s perpendicular to B = 0.50 T. Find r.','m',.0835,['r = mv/(|q|B)','r = (1.67 × 10⁻²⁷)(4 × 10⁶)/[(1.6 × 10⁻¹⁹)(0.50)]','r = 0.0835 m']),question('What direction does the magnetic force point in uniform circular motion?',['Along velocity','Toward the circle center','Away from the center'],1,'The magnetic force is the centripetal force.')],
 run(s){let m=s.q?9.11e-31:1.67e-27,v=s.speed*1e6,r=m*v/(e*s.B),T=2*Math.PI*m/(e*s.B);
 return {read:[['Particle mass',s.q?'9.11 × 10⁻³¹ kg':'1.67 × 10⁻²⁷ kg'],['Orbit radius',f(r*100)+' cm'],['Physical period',f(T*1e9)+' ns'],['Speed',s.speed+' × 10⁶ m/s']],steps:['Set the magnetic force equal to the centripetal force.','|q|vB = mv²/r','r = mv/(|q|B)','r = ('+(s.q?'9.11 × 10⁻³¹':'1.67 × 10⁻²⁷')+')('+s.speed+' × 10⁶) / [(1.6 × 10⁻¹⁹)('+s.B+')]','r ≈ '+f(r*100)+' cm','Speed is constant. T = 2πm/(|q|B) ≈ '+f(T*1e9)+' ns.'],scene:{kind:'orbit',r,q:s.q,dir:s.dir,B:s.B}}}
},
{
 title:'Find the Angle from Magnetic Force',intro:'Solve backward from the measured force. A single force magnitude can correspond to two different angles.',eq:['sin θ = F/(|q|vB)','θ₂ = 180° − θ₁'],
 controls:[range('speed','Speed v',1,8,.5,4,'× 10⁶ m/s'),range('B','Field B',.2,2,.1,1.7,'T'),range('F','Measured magnitude F',0,15,.1,8.2,'× 10⁻¹³ N')],
 predict:[question('If sin θ = 0.5, what are the possible angles between v and B?',['30° only','30° and 150°','60° and 120°'],1,'Sine has the same value at θ and 180° − θ.'),question('If measured F > |q|vB, can a real angle satisfy the equation?',['Yes','No','Always 90°'],1,'sin θ cannot exceed 1.')],
 practice:[num('Problem 6. A proton moves at 4.00 × 10⁶ m/s in B = 1.70 T. F = 8.20 × 10⁻¹³ N. Find the smaller angle.','°',Math.asin(8.2/10.88)*180/Math.PI,['sin θ = (8.20 × 10⁻¹³)/[(1.6 × 10⁻¹⁹)(4.00 × 10⁶)(1.70)]','sin θ ≈ 0.7537','θ₁ ≈ 48.9°; θ₂ ≈ 131.1°']),num('F equals half its maximum value. Find the larger angle.','°',150,['sin θ = 0.5','θ₁ = 30°','θ₂ = 180° − 30° = 150°']),question('The force is exactly its maximum possible value. What angle is possible?',['0°','90°','180°'],1,'sin θ = 1 only at 90° between 0° and 180°.')],
 run(s){let max=e*s.speed*1e6*s.B*1e13,ratio=s.F/max,valid=ratio<=1+1e-12,t=valid?Math.asin(Math.min(1,ratio))*180/Math.PI:0;return {read:[['Maximum force',f(max)+' × 10⁻¹³ N'],['F / Fmax',f(ratio)],['Possible angles',valid?(Math.abs(t-90)<1e-9?'90°':f(t)+'° and '+f(180-t)+'°'):'No physical solution']],steps:['Fmax = |q|vB = '+f(max)+' × 10⁻¹³ N','sin θ = F/Fmax = '+s.F+'/'+f(max)+' ≈ '+f(ratio),valid?'θ₁ = sin⁻¹('+f(ratio)+') ≈ '+f(t)+'°':'The ratio exceeds 1. No angle can produce this force.',valid?'θ₂ = 180° − θ₁ ≈ '+f(180-t)+'°':'Check the measured field, speed and force.'],scene:{kind:'inverse',ratio,t,valid}}}
}
];
const lab=labs[+document.body.dataset.lab-1], state=Object.fromEntries(lab.controls.map(c=>[c.id,c.value]));
$('title').textContent=lab.title;$('intro').textContent=lab.intro;$('equations').innerHTML=lab.eq.map(s=>'<span class="eq">'+s+'</span>').join(' ');
for(const c of lab.controls){let label=document.createElement('label');label.className='control';label.htmlFor=c.id;
 label.innerHTML='<span>'+c.label+' <output id="out_'+c.id+'"></output></span>';const input=document.createElement(c.options?'select':'input');input.id=c.id;
 if(c.options){c.options.forEach((t,i)=>input.add(new Option(t,i)));}else{input.type='range';Object.assign(input,{min:c.min,max:c.max,step:c.step});}
 input.value=c.value;input.oninput=()=>{state[c.id]=+input.value;render()};label.append(input);$('controls').append(label);
}
let scene, phase=0,playing=false,last=0,frame=0;
const ctx=$('diagram').getContext('2d'), W=360,H=228;
const ink='#31445e',red='#b34b35',blue='#3466a0',green='#14786c',purple='#74529f';
function text(t,x,y,color=ink,size=13){ctx.font='650 '+size+'px system-ui, sans-serif';ctx.textAlign='center';ctx.fillStyle=color;ctx.fillText(t,x,y)}
function line(x,y,X,Y,c=ink,w=2){ctx.beginPath();ctx.strokeStyle=c;ctx.lineWidth=w;ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke()}
function arrow(x,y,X,Y,c=ink,w=2.6){
 let a=Math.atan2(Y-y,X-x);if(Math.hypot(X-x,Y-y)<.5)return;
 line(x,y,X,Y,c,w);ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(X,Y);ctx.lineTo(X-9*Math.cos(a-.5),Y-9*Math.sin(a-.5));ctx.lineTo(X-9*Math.cos(a+.5),Y-9*Math.sin(a+.5));ctx.closePath();ctx.fill();
}
function dot(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
function ring(x,y,r,c=ink){ctx.strokeStyle=c;ctx.lineWidth=1.7;ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.stroke()}
function symbol(x,y,z,c){ring(x,y,11,c);if(z>0)dot(x,y,3,c);else{line(x-5,y-5,x+5,y+5,c);line(x-5,y+5,x+5,y-5,c)}}
function axisVector(x,y,a,c,name){if(!norm(a)){text('0',x,y+5,c,18);return}if(a[2]){symbol(x,y,a[2],c);return}arrow(x,y,x+45*a[0],y-45*a[1],c)}
function fieldGrid(dir){for(let x=30;x<350;x+=43)for(let y=37;y<201;y+=40)symbol(x,y,dir, '#a0bdc4')}
function paint(){
 ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,W,H);ctx.fillStyle='#f7fafc';ctx.fillRect(0,0,W,H);
 const s=scene;if(!s)return;
 if(s.kind==='magnet'){
  const centerX=180,centerY=101,scale=48;
  // Schematic dipole loops; the local compass uses the effective-pole field.
  for(let b=29;b<=82;b+=25)for(const sign of [-1,1]){
   const x0=221,x1=139,y=centerY;ctx.beginPath();ctx.strokeStyle='#72a9a4';ctx.lineWidth=1.5;
   ctx.moveTo(x0,y);ctx.bezierCurveTo(300,y+sign*b,60,y+sign*b,x1,y);ctx.stroke();
   arrow(s.flip?166:194,y+sign*.75*b,s.flip?194:166,y+sign*.75*b,green,1.5);
  }
  ctx.fillStyle=s.flip?red:blue;ctx.fillRect(139,89,41,24);ctx.fillStyle=s.flip?blue:red;ctx.fillRect(180,89,41,24);
  text(s.flip?'N':'S',159,106,'white');text(s.flip?'S':'N',201,106,'white');
  const x=centerX+scale*s.x,y=centerY-scale*s.y,r=norm(s.B);dot(x,y,13,'#fff');ring(x,y,13,purple);
  arrow(x,y,x+20*s.B[0]/r,y-20*s.B[1]/r,red);
  text('Compass (red tip points along B)',180,193);
  text(s.pair?'N  ←   →  N   Repel':'N  →   ←  S   Attract',180,216,s.pair?red:green);
 }else if(s.kind==='angle'){
  const a=s.angle*Math.PI/180,x=180,y=120;
  if(s.B){arrow(x,y,315,y,green);text('B',329,y+4,green)}
  if(s.v){arrow(x,y,x+94*Math.cos(a),y-94*Math.sin(a),blue);text('v',x+108*Math.cos(a),Math.max(13,y-108*Math.sin(a)-5),blue)}
  ctx.beginPath();ctx.strokeStyle=purple;ctx.lineWidth=1.8;ctx.arc(x,y,28,-a,0);ctx.stroke();text('θ = '+s.angle+'°',180,205,purple);
  text(s.F<1e-10?'F = 0':'F is perpendicular to the page',180,223);
 }else if(s.kind==='direction'){
  ['Velocity v','Field B','Force F'].forEach((t,i)=>{let x=60+120*i;text(t,x,36,[blue,green,red][i]);ring(x,115,49,'#d5e1e8');axisVector(x,115,[s.v,s.b,s.F][i],[blue,green,red][i],t);text(direction([s.v,s.b,s.F][i]).split(' (')[0],x,190)});
  text('⊙ out of page    ⊗ into page',180,218,purple);
 }else if(s.kind==='components'){
  const project=a=>[a[0]-.56*a[2],-a[1]+.37*a[2]];
  const p=[s.v,s.B,s.F], max=Math.max(1,...p.map(v=>norm(project(v)))),xy=[180,118];
  for(const [u,label] of [[[1,0,0],'x'],[[0,1,0],'y'],[[0,0,1],'z']]){let [a,b]=project(u);arrow(...xy,xy[0]+a*85,xy[1]+b*85,'#9baebb',1.5);text(label,xy[0]+a*100,xy[1]+b*100);}
  p.forEach((v,i)=>{let [a,b]=project(v);arrow(...xy,xy[0]+a*78/max,xy[1]+b*78/max,[blue,green,red][i],3)});
  text('v (blue)   B (green)   F (red)',180,207);text('Schematic 3D projection; see components below',180,222,ink,10);
 }else if(s.kind==='compare'){
  text('Electric field',92,26,green);text('Magnetic field',268,26,green);
  line(180,12,180,202,'#d6dfea',1);
  if(s.E>0)for(let y=51;y<175;y+=30)arrow(27,y,157,y,'#a6c8c2',1.5);
  if(s.B>0)for(let x=214;x<340;x+=38)for(let y=52;y<177;y+=36)symbol(x,y,-1,'#a6c8c2');
  dot(90,110,11,purple);dot(270,110,11,purple);text(s.sign>0?'+':'−',90,115,'white');text(s.sign>0?'+':'−',270,115,'white');
  if(s.v){arrow(90,143,142,143,blue);arrow(270,143,322,143,blue)}
  if(s.fe)arrow(90,110,90+s.sign*55,110,red);
  if(s.fb)arrow(270,110,270,110-s.sign*55,red);
  text(s.fe?'Fᴱ (red)':'Fᴱ = 0',90,204,red);text(s.fb?'Fᴮ (red)':'Fᴮ = 0',270,204,red);
 }else if(s.kind==='orbit'){
  fieldGrid(s.dir?1:-1);
  // Normalize each orbit to the screen. Numeric radius is displayed separately.
  let r=76,x=180+r*Math.cos(phase),y=113-r*Math.sin(phase),sign=(s.q?-1:1)*(s.dir?-1:1);
  ring(180,113,r,blue);dot(180,113,3,ink);line(180,113,x,y,'#8497ad',1.7);
  dot(x,y,9,purple);arrow(x,y,x-sign*43*Math.sin(phase),y-sign*43*Math.cos(phase),blue);arrow(x,y,x-37*Math.cos(phase),y+37*Math.sin(phase),red);
  text('v (blue)    Fᴮ (red)',180,224);text('Radius = '+f(s.r*100)+' cm',180,16);
 }else if(s.kind==='inverse'){
  const x=180,y=183;arrow(x,y,316,y,green);text('B',333,y+4,green);
  if(s.valid){for(const [ang,col] of (Math.abs(s.t-90)<1e-9?[[90,blue]]:[[s.t,blue],[180-s.t,purple]])){let a=ang*Math.PI/180;arrow(x,y,x+117*Math.cos(a),y-117*Math.sin(a),col);text(f(ang)+'°',x+132*Math.cos(a),Math.max(16,y-132*Math.sin(a)-7),col)}text(Math.abs(s.t-90)<1e-9?'One possible angle: 90°':'Both angles give the same force magnitude',180,218)}
  else{text('F exceeds |q|vB',180,91,red,18);text('No real angle',180,119,red)}
 }
}
function render(){
 for(const c of lab.controls)$('out_'+c.id).textContent=c.options?'':state[c.id]+(c.unit?' '+c.unit:'');
 const r=lab.run(state);scene=r.scene; $('readings').innerHTML=r.read.map(([a,b])=>'<div class="metric"><dt>'+a+'</dt><dd>'+b+'</dd></div>').join('');
 $('steps').innerHTML=r.steps.map(t=>'<li>'+t+'</li>').join('');
 $('diagram').setAttribute('aria-label',lab.title+'. '+r.read.map(v=>v.join(' ')).join('. '));paint();
}
function animate(t){if(!playing)return;if(last&&scene?.kind==='orbit')phase+=Math.min(.05,(t-last)/1000)*1.25*(scene.q?-1:1)*(scene.dir?-1:1);last=t;paint();frame=requestAnimationFrame(animate)}
$('play').hidden=+document.body.dataset.lab!==6;$('play').onclick=()=>{playing=!playing;$('play').textContent=playing?'Pause':'Play slow motion';last=0;if(playing)frame=requestAnimationFrame(animate);else cancelAnimationFrame(frame)};
$('reset').onclick=()=>{for(const c of lab.controls){state[c.id]=c.value;$(c.id).value=c.value}phase=0;render()};
for(const [i,p] of lab.predict.entries()){let item=document.createElement('article');item.innerHTML='<h3>'+p.q+'</h3><div class="actions"></div><p class="feedback" role="status"></p>';p.options.forEach((o,j)=>{let b=document.createElement('button');b.textContent=o;b.onclick=()=>{item.querySelector('p').textContent=(j===p.answer?'Correct. ':'Try again. ')+p.why};item.querySelector('div').append(b)});$('tests').append(item)}
let pi=0,solved=new Set();function problem(){
 const p=lab.practice[pi];$('problem').textContent=p.q;$('practiceChoices').replaceChildren();$('numeric').hidden=!!p.options;$('answer').value='';$('feedback').textContent='';$('solution').open=false;$('worked').innerHTML=(p.steps||[p.why]).map(t=>'<li>'+t+'</li>').join('');
 $('progress').textContent='Question '+(pi+1)+' of '+lab.practice.length+' · '+solved.size+' solved';
 if(p.options)p.options.forEach((o,j)=>{let b=document.createElement('button');b.textContent=o;b.onclick=()=>mark(j===p.answer,p);$('practiceChoices').append(b)});
 else $('unit').textContent=p.unit?'Answer in '+p.unit:'Answer';
}
function mark(ok,p){if(ok)solved.add(pi);$('feedback').textContent=ok?'Correct!':'Try again. Review the steps if needed.';$('progress').textContent='Question '+(pi+1)+' of '+lab.practice.length+' · '+solved.size+' solved';}
$('numeric').onsubmit=ev=>{ev.preventDefault();const p=lab.practice[pi];mark(Math.abs($('answer').valueAsNumber-p.value)<=.02*Math.max(1e-9,Math.abs(p.value)),p)};
$('next').onclick=()=>{pi=(pi+1)%lab.practice.length;problem()};
render();problem();
