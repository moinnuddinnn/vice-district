import {scene,renderer,camera,box} from './rendering/view'
import {loop} from './core/loop'
import {world,solid} from './physics'
import {p,walk,follow} from './player'
import {slide,addRect} from './world/grid'
import {controls} from './input'
import {city} from './world/city'
import {stream} from './rendering/batch'
city()
import {fleet,traffic,toggle,ride,drive,moveTraffic} from './vehicles'
import {begin,finish,person,vehicle} from './rendering/actors'
import {crowd,pedestrians} from './npc'
import {pursuit,cops,units,barriers} from './police'
import {attack,weapon} from './combat'
import {held} from './input'
let time=0
controls(renderer.domElement,()=>true,k=>{if(k==='Mouse0')attack(!!held('Mouse2'),60,()=>{});if(k==='KeyF')toggle()})
loop(dt=>{
 time+=dt;weapon.cool-=dt;pedestrians(dt,60);pursuit(dt)
 if(ride)drive(ride,dt,[...fleet,...traffic,...units,...barriers],()=>{})
 else walk(dt,(x,z)=>slide(p,x,z))
 traffic.forEach(c=>moveTraffic(c,dt,time))
 follow(!!ride)
},()=>{
 stream(p,155);begin()
 if(!ride)person(p,time,0xff4686,p.speed,p.y,p.low)
 for(const c of [...fleet,...traffic,...units,...barriers])vehicle(c,time,false)
for(const n of crowd.slice(0,60))if(n.down<=0)person(n,time,n.shirt,n.pace)
 for(const n of cops)if(n.stun<=0)person(n,time,0x334488,5)
 finish();renderer.render(scene,camera)
})
