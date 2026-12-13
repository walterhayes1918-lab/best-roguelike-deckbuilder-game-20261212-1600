// Ablation for THE DEALER'S MOON: does the Moon Wheel decide outcomes?
// Same greedy bot, same seeds, three worlds:
//   A) wheel ON, bot plans card count/order to land the pointer on a safe slot
//   B) wheel ON, bot ignores the wheel (plays for max damage/block only)
//   C) wheel OFF (ablated): intent is fixed for the turn, cards cannot move it
// Numbers mirror game/index.html (card values, enemy wheels, hp scaling).
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const CARDS={
 cut:{c:1,dmg:7,turn:1},wall:{c:1,blk:6,turn:1},hook:{c:1,dmg:4,turn:2},
 harpoon:{c:2,dmg:14,turn:1},flurry:{c:1,dmg:6,turn:1},second:{c:1,blk:4,draw:1,turn:1},
 slack:{c:0,energy:1,turn:1,exhaust:1},anchor:{c:2,blk:14,turn:1},
 gaff:{c:1,dmg:5,weak:2,turn:1},salt:{c:1,dmg:4,vuln:2,turn:1},
 ebb:{c:0,draw:1,turn:-1},still:{c:1,blk:8,turn:0},fullmoon:{c:2,dmg:9,turn:3},
 brine:{c:1,heal:5,turn:1,exhaust:1},die:{c:1,dmg:8,turn:1},barnacle:{c:1,thorns:3,turn:1},
 hightide:{c:1,str:2,turn:1},jelly:{c:1,dmg:3,poison:4,turn:1},read:{c:0,draw:1,blk:2,turn:1},
 drown:{c:3,dmg:23,turn:1},breakwater:{c:2,blk:10,draw:1,turn:1},riposte:{c:1,dmg:5,blk:4,turn:1},
};
const POOL=['harpoon','flurry','second','slack','anchor','gaff','salt','ebb','still','fullmoon','brine','die','barnacle','hightide','jelly','read','drown','breakwater','riposte'];
const I=(k,v)=>({k,v});
const ENEMIES={
 crab:{hp:36,wheel:[I('atk',6),I('guard',6),I('atk',8),I('guard',6),I('atk',6),I('charge',2)]},
 eel:{hp:32,wheel:[I('atk',5),I('atk',10),I('guard',7),I('atk',5),I('hex',1),I('heavy',13)]},
 moth:{hp:30,wheel:[I('guard',7),I('atk',7),I('atk',7),I('charge',2),I('heavy',13),I('guard',7)]},
 golem:{hp:56,wheel:[I('atk',10),I('guard',9),I('atk',10),I('heavy',17),I('guard',9),I('charge',2)]},
 jellyfish:{hp:40,wheel:[I('atk',6),I('hex',1),I('atk',9),I('mend',6),I('atk',6),I('heavy',14)]},
 siren:{hp:47,wheel:[I('hex',1),I('atk',8),I('mend',7),I('heavy',15),I('guard',7),I('atk',8)]},
 knight:{hp:64,wheel:[I('guard',10),I('atk',11),I('charge',2),I('heavy',18),I('atk',11),I('guard',8)]},
 whale:{hp:128,wheel:[I('atk',14),I('guard',11),I('heavy',23),I('charge',3),I('atk',16),I('mend',10)]},
};
function intentCost(it,e,block){
  let v=it.v;
  if(it.k==='atk'||it.k==='heavy'){v+=e.str;if(e.weak>0)v=Math.floor(v*0.75);return Math.max(0,v-block)*1.35}
  if(it.k==='charge')return v*2.2+Math.max(0,3+e.str-block)*1.35;
  if(it.k==='hex')return 4.5+Math.max(0,2+e.str-block)*1.35;
  if(it.k==='mend')return v*0.8+Math.max(0,2+e.str-block)*1.35;
  return Math.max(0,Math.floor(v*0.3)+e.str-block)*1.35+v*0.45; // guard still bites + stalls
}
function runOnce(seed,mode){
  const rng=mulberry(seed);
  const ri=(a,b)=>a+Math.floor(rng()*(b-a+1));
  const pick=a=>a[Math.floor(rng()*a.length)];
  const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  let hp=60;const maxhp=60;
  let deck=['cut','cut','cut','cut','cut','wall','wall','wall','wall','hook'];
  const floors=[['crab','eel','moth'],['crab','eel','moth'],['eel','jellyfish','golem','siren'],
    ['eel','jellyfish','golem','siren'],['golem','siren','knight','jellyfish'],['golem','siren','knight','jellyfish'],
    ['golem','siren','knight'],['golem','siren','knight','jellyfish'],['whale']];
  for(let floor=0;floor<9;floor++){
    if(floor===7)hp=Math.min(maxhp,hp+19); // rest floor
    const key=pick(floors[floor]),base=ENEMIES[key];
    const scale=key==='whale'?0.92:0.94+floor*0.05;
    const e={hp:Math.round(base.hp*scale),maxhp:Math.round(base.hp*scale),block:0,
      str:floor>=6&&key!=='whale'?1:0,weak:0,vuln:0,poison:0,slot:ri(0,5),
      wheel:base.wheel.map(w=>({k:w.k,v:w.v+((w.k==='atk'||w.k==='heavy')?Math.floor(floor/3):0)}))};
    let draw=shuffle(deck.slice()),hand=[],discard=[];
    let pstr=0,thorns=0,penalty=0,turn=0,wheelSteps=0;
    const drawCards=n=>{for(let i=0;i<n;i++){if(!draw.length){draw=shuffle(discard);discard=[]}
      if(draw.length&&hand.length<10)hand.push(draw.pop())}};
    while(e.hp>0&&hp>0&&turn<40){
      turn++;
      let energy=Math.max(0,3-penalty);penalty=0;
      let block=0;
      drawCards(5);
      if(mode==='off')e.slot=ri(0,5); // ablated: intent fixed, cards cannot move it
      // bot: enumerate affordable subsets, score the turn incl. where the pointer lands
      let best=null;
      const n=hand.length;
      for(let mask=0;mask<(1<<n);mask++){
        let cost=0,dmg=0,blk=0,delta=0,extra=0,ok=true;
        for(let i=0;i<n;i++)if(mask>>i&1){
          const d=CARDS[hand[i]];cost+=d.c;delta+=d.turn;
          if(d.dmg)dmg+=d.dmg+pstr;if(d.blk)blk+=d.blk;
          if(d.draw)extra+=d.draw*3;if(d.energy){cost-=1;extra+=1}
          if(d.heal)extra+=d.heal*0.8;if(d.str)extra+=d.str*4;if(d.thorns)extra+=d.thorns*1.6;
          if(d.weak)extra+=3;if(d.vuln)extra+=3;if(d.poison)extra+=d.poison*0.9;
        }
        if(cost>energy)continue;
        const slotAfter=mode==='aware'?(((e.slot+delta)%6)+6)%6:e.slot;
        const kill=dmg>=e.hp+e.block;
        const score=dmg*1.2+blk*0.5+extra+(kill?60:-intentCost(e.wheel[slotAfter],e,blk));
        if(!best||score>best.score)best={mask,score,delta};
      }
      const played=[];
      for(let i=0;i<n;i++)if(best.mask>>i&1)played.push(hand[i]);
      hand=hand.filter((_,i)=>!(best.mask>>i&1));
      for(const id of played){
        const d=CARDS[id];
        if(d.dmg){let dmg=d.dmg+pstr;if(e.vuln>0)dmg=Math.floor(dmg*1.5);
          const b=Math.min(e.block,dmg);e.block-=b;e.hp-=dmg-b}
        if(d.blk)block+=d.blk;
        if(d.weak)e.weak+=d.weak;if(d.vuln)e.vuln+=d.vuln;if(d.poison)e.poison+=d.poison;
        if(d.str)pstr+=d.str;if(d.thorns)thorns+=d.thorns;
        if(d.heal)hp=Math.min(maxhp,hp+d.heal);
        if(d.draw)drawCards(d.draw);
        if(!d.exhaust)discard.push(id);
        if(mode!=='off'){e.slot=(((e.slot+d.turn)%6)+6)%6;wheelSteps+=Math.abs(d.turn);while(wheelSteps>=6){wheelSteps-=6;e.str+=1}}
        if(e.hp<=0)break;
      }
      discard.push(...hand);hand=[];
      if(e.hp<=0)break;
      if(e.poison>0){e.hp-=e.poison;e.poison=Math.max(0,e.poison-1);if(e.hp<=0)break}
      const it=e.wheel[e.slot];let v=it.v;
      if(it.k==='atk'||it.k==='heavy'){v+=e.str;if(e.weak>0)v=Math.floor(v*0.75);
        hp-=Math.max(0,v-block);if(thorns)e.hp-=thorns}
      else if(it.k==='guard'){e.block+=v;hp-=Math.max(0,Math.floor(v*0.3)+e.str-block);if(thorns)e.hp-=thorns}
      else if(it.k==='charge'){e.str+=v;hp-=Math.max(0,3+e.str-block);if(thorns)e.hp-=thorns}
      else if(it.k==='hex'){penalty=1;hp-=Math.max(0,2+e.str-block);if(thorns)e.hp-=thorns}
      else if(it.k==='mend'){e.hp=Math.min(e.maxhp,e.hp+v);hp-=Math.max(0,2+e.str-block);if(thorns)e.hp-=thorns}
      if(e.weak>0)e.weak--;if(e.vuln>0)e.vuln--;
      if(mode!=='off')e.slot=(e.slot+1)%6;
    }
    if(hp<=0)return {win:false,floor,hp:0};
    if(floor<8){ hp=Math.min(maxhp,hp+9); // rest/shop/relic economy between fights
      // draft best of 3 by rough value
      const val=id=>{const d=CARDS[id];return (d.dmg||0)+(d.blk||0)*0.6+(d.draw||0)*3+(d.str||0)*4+(d.turn===0||d.turn<0?2.5:0)-d.c*2};
      const opts=[pick(POOL),pick(POOL),pick(POOL)].sort((a,b)=>val(b)-val(a));
      if(val(opts[0])>1)deck.push(opts[0]);
    }
  }
  return {win:hp>0,floor:8,hp:Math.max(0,hp)};
}
for(const mode of ['aware','ignore','off']){
  let wins=0,floors=0,hpSum=0;const N=3000;
  for(let s=1;s<=N;s++){const r=runOnce(s*7919,mode);if(r.win)wins++;floors+=r.floor;hpSum+=r.hp}
  console.log(mode.padEnd(7),'win '+(100*wins/N).toFixed(1)+'%  avg floor reached '+(floors/N).toFixed(2)+'  avg hp left '+(hpSum/N).toFixed(1));
}
