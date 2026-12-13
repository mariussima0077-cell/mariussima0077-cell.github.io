const {createCanvas,loadImage}=require('@napi-rs/canvas'),draw=require('./rig'),fs=require('fs');
(async()=>{let [a,b,p,armor]=await Promise.all(['rig.png','../../img/bbg/bg_neon.webp','phoenix.png','guards.png'].map(p=>loadImage(p))),c=createCanvas(720,800),g=c.getContext('2d');
if(process.argv[2]){for(let t of [0,1.43,2.5,3.6,4.6,5.1]){draw(g,a,b,t,false,p,armor);fs.writeFileSync('/tmp/i'+t+'.jpg',c.toBuffer('image/jpeg'))}return}
for(let i=0;i<360;i++){draw(g,a,b,i/60,!!process.env.BONES,p,armor);if(!process.stdout.write(Buffer.from(c.data())))await new Promise(r=>process.stdout.once('drain',r))}
})()
