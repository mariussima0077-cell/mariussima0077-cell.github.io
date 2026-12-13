/* Campaign presentation only. Leave pools, encounter keys and progression to battle.js. */
window.AshCampaign=(()=>{
 const worlds=[
 ['Ashfront Keep','Ember Gate|Soot March|Ashen Court|Titan Hall',
 'Flame Arch|Oath Hill|Cinder Row|Sunspire|Red Ridge|Priory|Ash Ramp|Last Beacon|Soot March|Raven Marsh|Black Lake|Veil Gate|Ember Flats|Dusk Watch|Wasp Nest|Ashen Court|Griffin Yard|Cinder Walk|Furnace Path|Ruined Altar|Spark Steps|Ash Tomb|Coal Vault|Titan Hall|Rune Garden|Molten Gate|Oath Steps|Raven Bridge|High Throne|Titan King',
 'Citadel|Canyon|Watch|Hollow|Ruins|Burrows|Ramparts|Sepulchre|Graveyard|Throne|Abyss|Heights|Bastion|Wastes|Tower|Fortress|Keep|Pits|Stronghold|Dominion'],
 ['Emerald Mire','Acid Swamp|Root Maze|Briar Bank|Sunken Abbey',
 'Green Gate|Acid Pool|Rot Marsh|Bubble Bog|Sludge Pond|Wisp Creek|Toadstools|Moss Meadow|Root Maze|Fey Hollow|Broken Wall|Mist Vents|Hollow Tree|Root Tunnel|Sting Pit|Briar Bank|Nettle Hill|Venom Den|Quiet Pool|Fey Circle|Ivy Row|Poison Yard|Tar Pits|Sunken Abbey|Bell Tower|Cloister|Vine Gate|Chapel|Inner Shrine|Blight Lord',
 'Mire|Marsh|Bog|Fen|Glen|Lagoon|Roots|Estuary|Pools|Wetlands|Thicket|Groves|Swamp|Weald|Delta|Haven|Ravine|Lakes|Wetlands|Garden'],
 ['Frostpeak','Snow Path|Ice Bridges|Frost Peaks|Glacier Hold',
 'Snow Gate|Sleet Path|Chain Rise|Frost Maze|White Woods|Sleet Hill|Icicle Arch|Snowdrift|Ice Bridge|Black Ice|Salt Caverns|Avalanche|Frozen Lake|Hail Ridge|Frost Pit|Frost Peaks|Blizzard Pass|Crystal Cave|Pine Ridge|Summit Keep|Polar Shrine|Frostbite Gap|Cold Forge|Glacier Hold|Wolf Den|Ice Wall|Frozen Gate|Tundra Run|Ice Crown|Chain King'],
 ['Astral Vale','Star Gate|Moon Vault|Sapphire Rise|Wyrm Spire',
 'Star Gate|Fey Row|Rose Walk|Night Market|Mist Bend|Silver Arch|Starfall|Orb Court|Moon Vault|Echo Well|Lily Pond|Twilight|Comet Path|Orb Gate|Dusk Pit|Sapphire Rise|Archway|High Terrace|Star Bridge|Rose Hall|Seer Shrine|Pulse Path|Sky Bridge|Wyrm Spire|Blue Flame|Outer Ring|Drake Gate|Star Steps|Oracle|Sky Wyrm',
 'Vale|Galleries|Arcade|Balcony|Crossing|City|Causeway|Observatory|Crown|Sanctum|Palace|Arcadia|Court|Bridge|Sanctuary|Crescent|Vale|Orrery|Gardens|Spire'],
 ['Volcano Forge','Ash Fields|Lava Rivers|Forge Halls|World Heart',
 'Ash Gate|Smoke Fields|Ember Road|Cinder Dunes|Lava Bridge|Pumice Flats|Sulfur Vents|Scorch Trail|Lava River|Obsidian Ford|Magma Falls|Fire Hollow|Basalt Steps|Ember Cave|Magma Pit|Forge Halls|Anvil Row|Prayer Hall|Rune Forge|Cast Yard|Hammer Fall|Ingot Vault|Bellows|World Heart|Furnace|Molten Heart|Last Gate|Inferno Gate|Final Seal|The Warden']
 ];
 const monsters={
 spider:'Ash Crawler',tire:'Cave Rat',imp:'Cinder Imp',snake:'Spine Viper',turbo:'Iron Hound',brute:'Stone Brute',
 crusher:'AMBER WASP',neonc:'DUSK WASP',titan:'ASH TITAN',wyrm:'SKY WYRM',plow:'CHAIN KING',
 battery:'Storm Golem',drone:'Glaring Eye',canister:'Blight Bomber',wiper:'Blade Mantis',hubcap:'Saw Fiend',
 gearbox:'Iron Golem',bat:'Soot Bat',horn:'Horn Howler',tanker:'BLIGHT LORD',omega:'RIFT WARDEN',
 brake:'Rock Beast',airbag:'Puff Blob',hopper:'Cave Hopper',crab:'Iron Crab',scorp:'Rock Scorpion',goblin:'Soot Goblin',
 slug:'Soot Slug',beetle:'Iron Beetle',raptor:'Blade Raptor',slime:'Tar Slime',toad:'Marsh Toad',hedge:'Thorn Hedgehog',rhino:'Stone Rhino',
 dozer:'IRON BEHEMOTH',hydra:'FIRE HYDRA',kraken:'MIRE KRAKEN',mixer:'STONE COLOSSUS'
 };
 function nameWorlds(chapters,names,skins,mon,bio){
   for(const [key,name] of Object.entries(monsters)){skins[key][2]=mon[key].n=name;}
   worlds.forEach(([title,zones,stages,suffix],i)=>{
     const chapter=chapters[i]; chapter.n=names[i][0]=title;
     chapter.zones=zones.split('|'); chapter.names=stages.split('|');
     chapter.bios.forEach((id,j)=>bio[id].n=chapter.zones[j]);
     if(suffix) suffix.split('|').forEach((word,a)=>{
       if(a) names[i][a]=names[i][a].split(' ')[0]+' '+word;
     });
   });
 }
 const plates=['junkyard','toxic','frozen','neon','volcano'];
 const cache={};
 let renderId=0;
 function draw(c,chapter,h,count,nx,ny,start,best){
   const cv=document.getElementById('cpPathCv'), w=cv.clientWidth||Math.min(innerWidth,520);
   const id=++renderId, key=plates[c%5],d=Math.min(devicePixelRatio||1,1.5);
   cv.parentNode.style.height=h+'px'; cv.parentNode.style.setProperty('--region',chapter.col);
   cv.width=w*d; cv.height=h*d;
   const ctx=cv.getContext('2d');ctx.scale(d,d);
   function paint(){
     if(id!==renderId)return;
     ctx.fillStyle='#130e18';ctx.fillRect(0,0,w,h);
     for(let zone=0;zone<4;zone++){
       const y=zone===3?0:ny(start(zone+1))+53;
       const end=zone?ny(start(zone))+53:h;
       const img=cache[key];
       if(img.naturalWidth){
         ctx.save();
         if(zone%2){ctx.translate(w,0);ctx.scale(-1,1);}
         ctx.drawImage(img,0,y,w,end-y);
         ctx.restore();
       }
       const mist=ctx.createLinearGradient(0,y,0,end);
       for(const [pos,color] of [[0,'#100d17'],[.12,'#100d1726'],[.45,'#110c1833'],[.88,'#0e051868'],[1,'#100d17']])mist.addColorStop(pos,color);
       ctx.fillStyle=mist;ctx.fillRect(0,y,w,end-y);
     }
     ctx.lineCap='round';
     for(let j=1;j<count;j++){
       const x0=nx(j-1)*w/100, x1=nx(j)*w/100, y0=ny(j-1),y1=ny(j);
       const bright=c*count+j<=best;
       ctx.beginPath();ctx.moveTo(x0,y0);
       ctx.bezierCurveTo(x0,y0-66,x1,y1+66,x1,y1);
       for(const [size,color] of [[12,'#130d1ccc'],[8,bright?'#ec8a29':'#887c87'],[6,'#281b28'],[3,bright?'#ffeb91':'#c6b5b8']]){
         ctx.lineWidth=size; ctx.strokeStyle=color;ctx.setLineDash(size===3?[1,8]:[]);ctx.stroke();
       }
     }
     ctx.setLineDash([]);
     for(let z=0;z<4;z++){
       const j=start(z),x=w*(nx(j)<50?.735:.26),y=ny(j)+13,r=w*.207;
       ctx.beginPath();ctx.moveTo(x-r,y);ctx.lineTo(x-r+10,y-17);ctx.lineTo(x+r-10,y-17);
       ctx.lineTo(x+r,y);ctx.lineTo(x+r-10,y+17);ctx.lineTo(x-r+10,y+17);ctx.closePath();
       ctx.fillStyle='#140d19ef';ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle=chapter.col;ctx.stroke();
       ctx.fillStyle='#ffebc4';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='800 13px Game,system-ui';
       ctx.fillText(chapter.zones[z].toUpperCase(),x,y,2*r-17);
     }
   }
   if(!cache[key]){
     cache[key]=new Image();
     cache[key].src='img/bbg/bg_'+key+'.webp';
   }
   if(!cache[key].complete)cache[key].onload=paint;
   paint();
 }
 return {nameWorlds,draw};
})();
