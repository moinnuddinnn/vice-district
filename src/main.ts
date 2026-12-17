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
let time=0
controls(renderer.domElement,()=>true,k=>{if(k==='KeyF')toggle()})
loop(dt=>{
 time+=dt
 if(ride)drive(ride,dt,[...fleet,...traffic],()=>{})
 else walk(dt,(x,z)=>slide(p,x,z))
 traffic.forEach(c=>moveTraffic(c,dt,time))
 follow(!!ride)
},()=>{
 stream(p,155);begin()
 if(!ride)person(p,time,0xff4686,p.speed,p.y,p.low)
 for(const c of [...fleet,...traffic])vehicle(c,time,false)
 finish();renderer.render(scene,camera)
})
