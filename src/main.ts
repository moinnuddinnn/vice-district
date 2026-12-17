import {scene,renderer,camera,box} from './rendering/view'
import {loop} from './core/loop'
import {world,solid} from './physics'
import {p,walk,follow} from './player'
import {slide,addRect} from './world/grid'
import {controls} from './input'
import {city} from './world/city'
import {stream} from './rendering/batch'
city()
const hero=box(scene,'violet',0,0,0,.7,1.8,.5)
controls(renderer.domElement,()=>true,()=>{})
loop(dt=>{stream(p,155);walk(dt,(x,z)=>slide(p,x,z));hero.position.set(p.x,p.y+.9,p.z);follow(false)},()=>renderer.render(scene,camera))
