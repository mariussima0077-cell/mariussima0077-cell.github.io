const {createCanvas}=require('@napi-rs/canvas');
global.window=global;global.document={createElement:()=>createCanvas(128,128)};
require('./fx.js');
const canvas=createCanvas(960,660),b=canvas.getContext('2d');
divineFX.preload()
for(let state of 'basic cleave hit shield victory summon godfall'.split(' ')){
   for(let j=0;j<151;j++)divineFX(b,state,j/60,72,187,238,187,136)
   if(b.getTransform().a!==1||b.globalAlpha!==1)throw Error('state leak')
}
b.fillStyle='#201931';b.fillRect(0,0,960,660);
[['godfall',.72],['godfall',.98],['godfall',1.22],['godfall',1.405],['godfall',1.61],['shield',.44],['basic',.39],['cleave',.56],['summon',1.34]].forEach(([s,t],i)=>{
 b.save();b.translate(320*(i%3),220*Math.floor(i/3));divineFX(b,s,t,72,187,238,187,136);b.restore()
});
require('fs').writeFileSync('/tmp/checkfx.png',canvas.toBuffer('image/png'));
