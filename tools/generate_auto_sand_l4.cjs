const fs=require('fs'),path=require('path'),assert=require('assert');
const {auditJump,auditHeadHit}=require('./sand_jump_audit.cjs');
const root=path.resolve(__dirname,'..'),name='Auto_Sand_L4',component='Wally_Sand_Components2',R=80,C=400;
const rocks=[100,101,102,103,107,119,126],rock=(x,y)=>rocks[((x*37+y*53)^(x*y*11))%7];
const grid=Array.from({length:R},(_,y)=>Array.from({length:C},(_,x)=>y>=75?241:(y<4||x<7||x>=393?rock(x,y):-1)));
for(let y=55;y<=60;y++)for(const x of [...Array(7).keys(),...Array.from({length:7},(_,i)=>393+i)])grid[y][x]=-1;
const pitWalls=[{x0:130,x1:136,top:55,bottom:79},{x0:258,x1:264,top:55,bottom:79}];
for(const w of pitWalls)for(let y=w.top;y<=w.bottom;y++)for(let x=w.x0;x<=w.x1;x++)grid[y][x]=y===w.top?(x%2?122:123):rock(x,y);
const preserved=JSON.parse(fs.readFileSync(path.join(__dirname,name+'.preserved_tiles.json'),'utf8'));
const wormSpecs=[[12,26],[43,30],[78,23],[105,25],[142,24],[170,24],[198,24],[226,32],[270,20],[294,20],[318,20],[342,20],[366,27]];
const dividers=[{x0:8,x1:11,top:75},{x0:38,x1:41,top:72},{x0:74,x1:77,top:71},{x0:101,x1:104,top:73},{x0:137,x1:141,top:75},{x0:166,x1:169,top:72},{x0:194,x1:197,top:73},{x0:222,x1:225,top:71},{x0:265,x1:269,top:75},{x0:290,x1:293,top:73},{x0:314,x1:317,top:71},{x0:338,x1:341,top:72},{x0:362,x1:365,top:73},{x0:393,x1:399,top:75}];
for(const d of dividers)for(let y=d.top;y<80;y++)for(let x=d.x0;x<=d.x1;x++)grid[y][x]=y===d.top?(x%2?122:123):rock(x,y);
// Root flares widen below the sand surface, like the hand-built example.
for(const d of dividers)for(let y=76;y<80;y++){const flare=y>=78?2:1;for(let x=Math.max(0,d.x0-flare);x<=Math.min(C-1,d.x1+flare);x++)grid[y][x]=rock(x,y);}
// Preserve the user's exact hand-edited cap/body/root pattern after procedural fill.
for(const t of preserved)grid[t.y][t.x]=t.value;
const objects={SandPlatforms:[],MovingPlatforms:[],SandTiles:wormSpecs.map(([x,len],i)=>[x,75,i%2,len])},platforms=[],movers=[];
function shrink(x,y){objects.SandPlatforms.push([x,y,70]);platforms.push({id:platforms.length,x0:x,x1:x+2,floor:y,width:3,height:2,kind:'shrinking'});}
function mover(x,board,exit,width=5,bottom=null,deltaX=0){const minY=Math.min(board,exit),maxY=bottom===null?Math.max(board,exit):bottom;
const m={id:platforms.length,x0:x,x1:x+width-1,floor:board,width,entryY:board,exitY:exit,minX:x,maxX:x+deltaX,minY,maxY,kind:'moving'};
objects.MovingPlatforms.push(deltaX?[x,board,width,43,x-1,board,x+deltaX+width,board,44]:[x,board,width,43,x,minY-1,x,maxY+1,44]);platforms.push(m);movers.push(m);}
function rest(w){platforms.push({id:platforms.length,x0:w.x0,x1:w.x1,floor:w.top,width:w.x1-w.x0+1,kind:'terrainRest'});}
mover(8,61,61,6,74);shrink(20,57);shrink(28,53);mover(36,53,45);shrink(44,45);shrink(52,45);mover(60,45,49);mover(68,49,49,4,null,6);shrink(84,49);shrink(92,49);shrink(100,49);mover(108,49,55);shrink(116,55);shrink(124,55);rest(pitWalls[0]);shrink(140,55);mover(148,55,55,5,74);shrink(156,55);mover(164,55,49);shrink(172,49);shrink(180,49);mover(188,49,53);mover(196,53,53,4,null,6);shrink(212,53);shrink(220,53);shrink(228,53);mover(236,53,49);shrink(244,49);shrink(252,53);rest(pitWalls[1]);shrink(268,55);mover(276,55,55,5,74);shrink(284,55);mover(292,55,49);shrink(300,49);shrink(308,49);mover(316,49,53);mover(324,53,53,4,null,6);shrink(340,53);shrink(348,53);shrink(356,53);mover(364,53,57);shrink(372,57);shrink(380,61);shrink(388,61);
const sections=[{number:1,x0:7,x1:129,recoveryLiftX:8},{number:2,x0:137,x1:257,recoveryLiftX:148},{number:3,x0:265,x1:392,recoveryLiftX:276}];
function clear(g,x,y,w=3,h=2){if(x<0||y<0||x+w>C||y+h>R)return false;for(let yy=Math.floor(y+1e-7);yy<Math.ceil(y+h-1e-7);yy++)for(let xx=Math.floor(x+1e-7);xx<Math.ceil(x+w-1e-7);xx++)if(g[yy][xx]>=0)return false;return true;}
function stamp(g,p,x=p.x0,y=p.floor){if(p.kind==='terrainRest'||p.kind==='portal')return;for(let yy=y;yy<y+(p.kind==='shrinking'?2:1);yy++)for(let xx=x;xx<x+p.width;xx++){assert(g[yy][xx]===-1,'Object intersects terrain');g[yy][xx]=100;}}
function pose(p,depart){return p.kind==='moving'?{...p,x0:depart?p.maxX:p.minX,x1:(depart?p.maxX:p.minX)+p.width-1,floor:depart?p.exitY:p.entryY}:p;}
const route=[{x0:0,x1:6,floor:61,kind:'portal'},...platforms,{x0:393,x1:399,floor:61,kind:'portal'}],jumpAudit=[];
for(let i=0;i<route.length-1;i++){const a=pose(route[i],true),b=pose(route[i+1],false),g=grid.map(r=>r.slice());for(const p of platforms){const q=p===route[i]?a:p===route[i+1]?b:p;stamp(g,q);}let proof=auditJump(g,a,b,{maxDrop:12});if(!proof.pass)proof=auditHeadHit(g,a,b);assert(proof.pass,`Jump ${i} ${a.x0},${a.floor} to ${b.x0},${b.floor}: ${JSON.stringify(proof)}`);jumpAudit.push({from:i,to:i+1,source:a,target:b,...proof});}
const spacing=[];for(let i=1;i<platforms.length;i++){const a=platforms[i-1],b=platforms[i];if(a.kind==='shrinking'&&b.kind==='shrinking'){const gap=b.x0-a.x1-1;assert(gap>=3||Math.abs(a.floor-b.floor)-2>=4);spacing.push({from:a.x0,to:b.x0,gap});}}
const liftAudit=[];
for(const m of movers){const others=grid.map(r=>r.slice());for(const p of platforms)if(p!==m)stamp(others,p);for(let x=m.minX;x<=m.maxX;x+=0.125)for(let y=m.minY;y<=m.maxY;y+=0.125){assert(clear(others,x,y,m.width,1),`Mover ${m.x0} body blocked`);assert(clear(others,x+1,y-2,3,2),`Mover ${m.x0} rider blocked`);}liftAudit.push({x:m.x0,width:m.width,xRange:[m.minX,m.maxX],topRange:[m.minY,m.maxY],boardAt:m.entryY,departAt:m.exitY,pass:true});}
const recoveryAudit=[];
for(const s of sections){const terrainSurfaces=[];let start=s.x0,prev=null;for(let x=s.x0;x<=s.x1+1;x++){let f=x<=s.x1?Array.from({length:10},(_,i)=>70+i).find(y=>grid[y][x]>=0):null;if(prev!==null&&f!==prev){terrainSurfaces.push({x0:start,x1:x-1,floor:prev});start=x;}prev=f;}
const proofs=[];for(let i=terrainSurfaces.length-1;i>0;i--){const a=terrainSurfaces[i],b=terrainSurfaces[i-1];let proof=auditJump(grid,a,b,{maxDrop:6});if(!proof.pass)proof=auditHeadHit(grid,a,b);assert(proof.pass,`Recovery step ${s.number} ${JSON.stringify(a)} to ${JSON.stringify(b)}`);proofs.push(proof);}
const lift=movers.find(m=>m.x0===s.recoveryLiftX),g=grid.map(r=>r.slice());stamp(g,lift,lift.x0,74);const proof=auditJump(g,{x0:lift.x1+1,x1:lift.x1+8,floor:75},{x0:lift.x0,x1:lift.x1,floor:74});assert(proof.pass,'Recovery boarding');recoveryAudit.push({section:s.number,terrainSurfaces,returnSteps:proofs.length,boarding:proof,liftColumn:lift.x0,leftOnly:true});}
for(const[x,y,,len]of objects.SandTiles){for(let xx=x;xx<x+len;xx++)assert(grid[y][xx]===241,'Worm crosses rock');assert(grid[y][x-1]!==241&&grid[y][x+len]!==241,'Missing physical worm boundary');assert(len>=20);}
for(const t of preserved)assert(grid[t.y][t.x]===t.value);
const allowed=new Set(fs.readFileSync(path.join(root,'Assets/Levels/Sewer',component+'.lvl'),'utf8').trim().split(/\s+/).slice(3).map(Number));assert(grid.flat().every(v=>allowed.has(v)&&!(v>=214&&v<=223)));
for(let y=0;y<R;y++)for(let x=0;x<C;x++)if(y<4||y>=76||x<7||x>=393){const portal=(x<7||x>=393)&&y>=55&&y<=60;assert(portal?grid[y][x]===-1:grid[y][x]>=0);}assert(grid.slice(75).every(row=>row.every(v=>v>=0)));
const validation={dimensions:'80x400 PASS',preservedManualTiles:preserved.length,sections:3,worms:13,wormLengths:wormSpecs.map(r=>r[1]),sandPlatforms:objects.SandPlatforms.length,movingPlatforms:movers.length,horizontalTravelTiles:6,routeTransitions:jumpAudit.length,fullBodyJumps:'PASS',fullRiderSweeps:'PASS',groundRecovery:'PASS',physicalWormBoundaries:'PASS',pitRestingLedges:2,boundariesAndPalette:'PASS'};
const report={spacing,name,component,rows:R,columns:C,spawn:{column:9,row:59},preserved,dividers,wormSpecs,pitWalls,sections,platforms,objects,jumpAudit,liftAudit,recoveryAudit,validation,limitations:['Moving-platform transfers require waiting for documented boarding/departure phases.','Shrinking platforms reset only offscreen; runtime timing and camera coverage require playtesting.','Ground recovery now jumps over raised rock dividers; no falling damage is assumed.']};
const outputs=new Map();
outputs.set(`Assets/Levels/Sewer/${name}.lvl`,`${R} ${C} Sewer\n`+grid.map(r=>r.join(' ')).join('\n')+'\n');
outputs.set(`Assets/MovingColumnLevels/Sewer/${name}.lvl`,`${R} ${C} Sewer\n`+Array.from({length:R},()=>Array(C).fill(-1).join(' ')).join('\n')+'\n');
const beastieRoot=path.join(root,'Assets/Beasties/BeastieLevelData');
for(const type of fs.readdirSync(beastieRoot)){
 const src=path.join(beastieRoot,type,component+type+'.txt');if(!fs.existsSync(src))continue;
 const lines=fs.readFileSync(src,'utf8').trim().split(/\r?\n/),rows=objects[type]||[];
 assert(!rows.length||parseInt(lines[0])>0);
 if(rows.length&&!['SandTiles','MovingPlatforms'].includes(type)){const ids=new Set(lines.slice(1).map(l=>+l.split(/\s+/)[2]));assert(rows.every(r=>ids.has(r[2])));}
 const data=rows.map(r=>r.map((v,i)=>type==='MovingPlatforms'?([0,1,4,5,6,7].includes(i)?v*32:v):(i<2?v*32:v)).join(' '));
 outputs.set(`Assets/Beasties/BeastieLevelData/${type}/${name}${type}.txt`,`${rows.length} 32 32\n`+data.join('\n')+(rows.length?'\n':''));
}
outputs.set(`tools/${name}.validation.json`,JSON.stringify(report,null,2)+'\n');
for(const p of outputs.keys())if(fs.existsSync(path.join(root,p))&&!process.argv.includes('--replace-generated'))throw new Error('Refusing overwrite '+p);
for(const[p,data]of outputs){fs.mkdirSync(path.dirname(path.join(root,p)),{recursive:true});fs.writeFileSync(path.join(root,p),data);}
if(process.argv.includes('--sync-game')){
 const gameAssets=path.resolve(root,'../cat_game/Proto/app/src/main/assets');assert(fs.existsSync(gameAssets));let copied=0;const hashes=[];
 for(const[p,data]of outputs){if(!p.startsWith('Assets/'))continue;const relative=p.startsWith('Assets/Levels/Sewer/')?`${name}.lvl`:p.replace(/^Assets\/Beasties\/BeastieLevelData\//,'Beasties/').replace(/^Assets\//,'');const dest=path.join(gameAssets,relative);assert(dest.startsWith(gameAssets+path.sep)&&path.basename(dest).startsWith(name));fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,data);assert(fs.readFileSync(dest,'utf8')===fs.readFileSync(path.join(root,p),'utf8'));hashes.push({editor:p,game:dest,sha256:require('crypto').createHash('sha256').update(fs.readFileSync(dest)).digest('hex')});copied++;}assert(copied===29);fs.writeFileSync(path.join(root,'tools',name+'.sync.json'),JSON.stringify({files:copied,byteEquality:'PASS',hashes},null,2)+'\n');console.log(`Synced29 verified ${name} files.`);
}
console.log(JSON.stringify(validation,null,2));




