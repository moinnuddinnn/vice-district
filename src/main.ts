import {scene,camera,renderer,box} from './rendering/view'
import {world,solid} from './physics'
import {loop} from './core/loop'
solid(0,0,80,80,.1);box(scene,'teal',0,0,0,80,.2,80)
const hero=box(scene,'coral',0,5,0,1,2,1)
const body=world.createRigidBody((await import('@dimforge/rapier3d-compat')).RigidBodyDesc.dynamic().setTranslation(0,5,0))
world.createCollider((await import('@dimforge/rapier3d-compat')).ColliderDesc.cuboid(.5,1,.5),body)
camera.position.set(0,3,7);camera.lookAt(0,1,0)
loop(()=>{world.step();hero.position.copy(body.translation())},()=>renderer.render(scene,camera))
