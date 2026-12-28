import {chromium} from 'playwright';import fs from 'fs';
import {seed,reset,wrap} from './lib.mjs';import {smorfia,extra,golfo} from './smorfia.mjs';
const only=process.argv.slice(2);fs.mkdirSync('raw',{recursive:true});
const jobs=smorfia.map((f,i)=>['s'+String(i+1).padStart(2,'0'),f]).concat(Object.entries(extra).map(([k,f])=>['x-'+k,f]));console.log(smorfia.length);
const b=await chromium.launch();const pg=await b.newPage();await pg.setViewportSize({width:840,height:1320});let i=0;
for(const[k,f]of jobs){i++;if(only.length&&!only.includes(k))continue;reset();seed(i);let s;try{s=f()}catch(e){console.log(k,e.stack.slice(0,200));continue}
 if(/NaN|undefined/.test(s))console.log(k,'NaN',s.match(/.{50}(NaN|undefined).{20}/)?.[0]);const x=k[0]=='x';await pg.setContent(`<body style="margin:0;background:none">${wrap(s).replace('viewBox=','style="display:block" viewBox=')}`);await pg.screenshot({path:`raw/${k}.png`,omitBackground:x})}
for(const[k,W,H]of[['bg-tall',900,1600],['bg-wide',1700,1000]]){if(only.length&&!only.includes(k))continue;reset();seed(77);await pg.setViewportSize({width:W,height:H});await pg.setContent(`<body style="margin:0">${wrap(golfo(W,H),W,H).replace(`width="${W*2}" height="${H*2}"`,`width="${W}" height="${H}" style="display:block"`)}`);await pg.screenshot({path:`raw/${k}.png`})}
await b.close();
