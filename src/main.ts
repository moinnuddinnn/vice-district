import {scene,renderer,camera,box} from './rendering/view'
import {loop} from './core/loop'
import {world,solid} from './physics'
import {p,walk,follow} from './player'
import {slide,addRect} from './world/grid'
import {controls} from './input'
box(scene,'#399885',0,-.1,0,650,.2,460)
for(let x=-120;x<=120;x+=30){
 box(scene,'coral',x,4,-12,12,8,12);solid(x,-12,12,12,8);addRect({x,z:-12,w:12,d:12})
}
const hero=box(scene,'violet',0,0,0,.7,1.8,.5)
controls(renderer.domElement,()=>true,()=>{})
loop(dt=>{world.step();walk(dt,(x,z)=>slide(p,x,z));hero.position.set(p.x,p.y+.9,p.z);follow(false)},()=>renderer.render(scene,camera))
