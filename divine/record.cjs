const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs');
global.window=global;global.document={createElement:()=>createCanvas(128,128)};
require('./counts');require('./engine/adapter');require('./fx/fx');require('./arena');
(async()=>{
let I={},c=createCanvas(900,1260),snd=[];
await Promise.all(Object.entries(assets).map(async([k,url])=>I[k]=await loadImage(url)))
let game=duel(c.getContext('2d'),I,(s,t)=>snd.push([s,t])),full=process.argv.includes('--full');
for(let j=0;j<900;j++){
 if(j)game.advance(1/60);
 if(full||j%15===0){
 game.render();
 if(full){if(!process.stdout.write(c.toBuffer('image/jpeg',96)))await new Promise(r=>process.stdout.once('drain',r))}
 else fs.writeFileSync('/tmp/f'+String(j).padStart(3,'0')+'.jpg',c.toBuffer('image/jpeg',91));
 }
}
fs.writeFileSync('qa/timeline.json',JSON.stringify({snd,...game.info},null,2));
})()
