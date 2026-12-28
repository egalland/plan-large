import '../lib/engine.js';
import {scenes} from '../scripts/assembler.mjs';
import assert from 'node:assert/strict';
const {PL}=globalThis;
let multiTotal=0,allPoints=0,numberOfPaths=0;
function intersections(line){
 const n=line.length/2,xy=i=>[line[(2*i)%(n*2)],line[(2*i+1)%(n*2)]],orient=([x,y],[a,b],[u,v])=>(a-x)*(v-y)-(b-y)*(u-x);
 const arr=[];
 for(let i=0;i<n-1;i++){
   const a=xy(i),b=xy(i+1);
   for(let j=i+2;j<n;j++){
    if(i===0&&j===n-1)continue;
    const c=xy(j),d=xy(j+1);
    if(orient(a,b,c)*orient(a,b,d)<0&&orient(c,d,a)*orient(c,d,b)<0)arr.push(a+'→'+b+' × '+c+'→'+d);
   }
 }
 return arr;
}
// An even-odd mask can contain holes (e.g. wheels). Two subpaths must
// never slice through each other. Check the actual smoothed mask, too.
function checkEdges(f){
 const [x,y]=f.anchor,edges=[];
 let nearest=Infinity;
 const side=(a,b,c,d,p,q)=>(c-a)*(q-b)-(d-b)*(p-a);
 for(const [k,line] of f.paths.entries())for(let i=0,j=line.length-2;i<line.length;j=i,i+=2){
  const a=line[j],b=line[j+1],c=line[i],d=line[i+1];
  const dx=c-a,dy=d-b,t=PL.clamp(((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1),0,1);
  nearest=Math.min(nearest,Math.hypot(x-a-t*dx,y-b-t*dy));
  for (const [other,p,q,r,u] of edges){
   if(k===other)continue;
   if(side(a,b,c,d,p,q)*side(a,b,c,d,r,u)<0&&side(p,q,r,u,a,b)*side(p,q,r,u,c,d)<0){
    assert.fail(f.id+' : deux parties de la même silhouette se croisent');
   }
  }
  edges.push([k,a,b,c,d]);
 }
 assert(nearest>=6,f.id+' : point de sélection trop près du bord');
}
assert.equal(new Set(scenes.map(s=>s.rev)).size,scenes.length,'Chaque planche doit être différente.');
for(const s of scenes){
 const index=new Int16Array(s.w*s.h).fill(-1);
 const clashes=new Map();
 let lit=0,smallest=Infinity;
 for(const [i,f] of s.films.entries()){
  let area=0;
  checkEdges(f);
  for(const path of f.paths){
    allPoints+=path.length/2;numberOfPaths++;
    assert.deepEqual(intersections(path),[],f.id+' : contour croisé');
  }
  const [a,b,c,d]=f.box;
  assert.equal(PL.locate(s.films,...f.anchor),f);
  for(let y=b;y<d;y++)for(let x=a;x<c;x++){
   if(!PL.hit(f,x+.5,y+.5))continue;
   area++;
   const j=y*s.w+x;
   if(index[j]!==-1){
    const who=s.films[index[j]].id+'/'+f.id;
    if(!clashes.has(who))clashes.set(who,[0,[s.w,s.h,0,0]]);
    const record=clashes.get(who),u=record[1];
    record[0]++;u[0]=Math.min(x,u[0]);u[1]=Math.min(y,u[1]);u[2]=Math.max(x,u[2]);u[3]=Math.max(y,u[3]);multiTotal++;
   }else{index[j]=i;lit++}
  }
  smallest=Math.min(smallest,area);
  assert(area>2500);
 }
 console.log(s.name,Math.round(1000*lit/(s.w*s.h))/10+'% de surface utile, min '+smallest+'px²');
 for(const [name,[qty,box]] of clashes)console.log('  ',name,qty,box.join(','));
}
console.log(allPoints+' points, '+numberOfPaths+' tracés et '+multiTotal+' pixels communs');
assert.equal(multiTotal,0);
