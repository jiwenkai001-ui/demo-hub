const fs = require("fs");
const {min,max,hypot,sqrt,abs,sin,cos,pow,exp} = Math;
let shapes = [], mat, block, best;
let grad = (low,high,gloss=.45)=>[...low,...high,gloss];
const violet = grad([94,46,234],[184,156,255],.65), lilac=grad([142,95,251],[227,206,255],.65);
const white=grad([212,219,255],[255,255,255],.46),snow=grad([255,220,151],[255,255,250],.38),
blue=grad([28,88,238],[114,198,255],.67),sky=grad([32,127,255],[158,230,255],.72),deep=grad([30,62,178],[72,149,255],.38),
gold=grad([245,116,16],[255,222,98],.69),orange=grad([234,93,6],[255,184,68],.5),lightgold=grad([255,153,25],[255,245,146],.73),
mint=grad([5,157,145],[105,248,207],.6),jade=grad([6,126,126],[34,225,182],.53);
const d2=(a,b)=>a>0&&b>0?sqrt(a*a+b*b):max(a,b);
const clip=a=>a<0?0:a>1?1:a;
function box(w,h,l,r){w-=r;h-=r;l-=r; return (x,y,z)=>d2(d2(abs(x)-w,abs(y)-h),abs(z)-l)-r}
function cyl(w,h,r){return (x,y,z)=>d2(sqrt(x*x+z*z)-w+r,abs(y)-h+r)-r}
function rod(x1,y1,x2,y2,r){let u=x2-x1,v=y2-y1,g=1/(u*u+v*v);
return (x,y,z)=>{x-=x1;y-=y1;let t=clip((x*u+y*v)*g);x-=t*u;y-=t*v;return sqrt(x*x+y*y+z*z)-r}}
function tr(x=0,y=0,z=0,rx=0,ry=0,rz=0){return [x,y,z,rx,ry,rz]}
const add=(shape,color,...poses)=>{
 let fs=poses.map(([px,py,pz,rx,ry,rz])=>{
 let a=cos(rz),b=sin(rz),c=cos(ry),d=sin(ry),e=cos(rx),f=sin(rx);
 return [a*c,b*c,-d,f*d*a-e*b,f*d*b+e*a,f*c,e*d*a+f*b,e*d*b-f*a,e*c,px,py,pz];
 });
 shapes.push((x,y,z)=>{
 for(let i=0;i<fs.length;++i){let m=fs[i];x-=m[9];y-=m[10];z-=m[11];let X=m[0]*x+m[1]*y+m[2]*z,Y=m[3]*x+m[4]*y+m[5]*z;z=m[6]*x+m[7]*y+m[8]*z;x=X;y=Y}
 let sd=shape(x,y,z);
 if(sd<best){best=sd;mat=color;block=y}
 });
};
const ball = r=>(x,y,z)=>sqrt(x*x+y*y+z*z)-r;
function portrait(x,y,z,s,rz,col,skin=col){
 let g=tr(x,y,z,.17,-.26,rz);
 add(ball(.465*s),skin,g,tr(0,.45*s,0));
 add((x,y,z)=>{z*=1.38;y*=1.09;return d2(sqrt(x*x+y*y+z*z)-.678*s,-y-.061*s)-.13*s},col,g,tr(0,-.735*s,0));
}
function users(){
 portrait(.49,.015,-.31,.853,-.13,lilac);
 portrait(-.265,-.078,.22,1.055,.10,violet,grad([111,61,239],[202,178,255],.7));
}
function wallet(){
 const g=tr(-.045,-.085,.04,.265,-.46,.131);
 add(box(1,.716,.152,.127),deep,g,tr(0,.058,-.215));
 add(box(.89,.536,.059,.054),sky,g,tr(-.055,.409,-.075,0,0,.18));
 add(box(.874,.49,.059,.056),white,g,tr(-.038,.371,.024,0,0,.088));
 add(box(.87,.065,.015,.01),sky,g,tr(-.062,.682,.083,0,0,.088));
 add(box(1.006,.676,.167,.148),blue,g,tr(0,-.056,.212));
 add(box(.201,.62,.327,.179),blue,g,tr(-.811,-.054,.05));
 add(box(.383,.216,.114,.103),sky,g,tr(.753,.006,.417));
 add(box(.113,.207,.326,.105),sky,g,tr(1.032,.006,.136));
 add(cyl(.099,.048,.018),white,g,tr(.61,.006,.539,Math.PI/2,0,0));
}
function coins(){
 let g=tr(-.374,-.17,-.315,.36,-.15,-.085);
 for(let i=0;i<4;i++){
 let a=tr(.028*cos(i*4),-.485+i*.242,.012*sin(i*4));
 add(cyl(.673,.129,.049),gold,g,a);
 add(cyl(.559,.018,.014),orange,g,a,tr(0,.118,0));
 add(cyl(.51,.014,.012),gold,g,a,tr(0,.133,0));
 }
 g=tr(.334,-.122,.36,.20,-.49,-.24);
 add(cyl(.787,.153,.065),gold,g,tr(0,0,0,Math.PI/2));
 add((x,y,z)=>{let a=sqrt(x*x+y*y)-.686;return sqrt(a*a+z*z)-.055},lightgold,g,tr(0,0,.14));
 add(cyl(.602,.026,.02),orange,g,tr(0,0,.143,Math.PI/2));
 add(cyl(.564,.024,.02),gold,g,tr(0,0,.15,Math.PI/2));
 for(const seg of [[-.27,.295,0,.003],[.27,.295,0,.003],[-.26,.015,.26,.015],[-.235,-.161,.235,-.161],[0,.015,0,-.365]]){
 add(rod(...seg,.059),snow,g,tr(0,0,.191))}
}
function bag(){
 let g=tr(.009,-.101,0,.24,-.43,-.13)
 add((x,y,z)=>d2(d2(abs(x)-.754+.108*y,abs(y)-.54),abs(z)-.241)-.124,mint,g,tr(0,-.11,0));
 add(box(.746,.037,.249,.031),jade,g,tr(0,.536,0));
 for (const a of [-1,1]) {
 add((x,y,z)=>{let r=y<0?abs(x)-.35:sqrt(x*x+y*y)-.35;return d2(sqrt(r*r+z*z)-.074,-y-.423)},a>0?white:jade,g,tr(0,.693,a*.29,a*.29,0,0));
 }
 add(rod(-.258,-.097,-.077,-.262,.067),white,g,tr(0,0,.356));
 add(rod(-.077,-.262,.268,.064,.067),white,g,tr(0,0,.356));
}
function field(x,y,z){best=100; for(let j=0;j<shapes.length;j++)shapes[j](x,y,z);return best}
function sample(x,y) {
 let z=2.4;
 for(let n=0;n<90&&z>-1.62;n++){
 let d=field(x,y,z);
 if(d<.0007){
 let m=mat,b=block;
 const e=.001;
 let i=field(x+e,y,z)-field(x-e,y,z),j=field(x,y+e,z)-field(x,y-e,z),k=field(x,y,z+e)-field(x,y,z-e);
 let l=sqrt(i*i+j*j+k*k)||.0001;i/=l;j/=l;k/=l;
 let ao=0;
 for (let h of [.036,.095,.216,.43]){
  ao+=clip((h-field(x+i*h,y+j*h,z+k*h))/h)*.23;
 }
 let sh=1;
 for(let h=.02;h<1.1;){
 let f=field(x-.52*h+i*.009,y+.78*h+j*.009,z+.348*h+k*.009);
 sh=min(sh,clip(1.78*f/h));
 if(f<.002)break;h+=max(.026,.98*f)
 }
 let dot=(a,b,c)=>clip(a*i+b*j+c*k);
 let key=dot(-.52,.78,.348),edge=pow(1-clip(k),3);
 let t=clip(.39+.21*j+.15*y+.265*key*sh+.13*b-.076*i-.15*(1-sh));
 let highlight=pow(dot(-.326,.495,.804),27)*.89+pow(dot(.728,.61,.314),18)*.84+pow(dot(-.38,.899,.218),25)*.5;
 let shine=clip(.68*edge+.052*pow(dot(.006,-.61,.791),17)+highlight*m[6]*(sh*.75+.25)+.13*pow(dot(.84,-.51,.18),14));
 let arr=[];
 for(let c=0;c<3;c++){
 let a=m[c]*(1-t)+m[c+3]*t;
 a+=shine*(268-a);
 arr.push(min(255,a*(1-.52*ao-.095*(1-sh))+(c===2?10:1)*ao));
 }
 return [...arr,255]
 }
 z-=d*.878;
 }
 return [0,0,0,0];
}
const w=468,h=412;
for(let scene of [users,wallet,coins,bag]){
 shapes=[];scene();
 let data=Buffer.alloc(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 let a=sample((x-w/2)/175,(h/2-y)/175);
 let p=(y*w+x)*4;
 for(let c=0;c<4;c++)data[p+c]=a[c]|0;
 }
 fs.writeFileSync('work/'+scene.name+'.rgba',data);console.log(scene.name)
}