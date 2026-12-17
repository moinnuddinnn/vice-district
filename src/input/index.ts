import {clamp} from '../utils/math'
export const keys=new Set<string>()
export const held=(k:string)=>Number(keys.has(k))
export const look={yaw:0,pitch:.19}
export function controls(canvas:HTMLCanvasElement,active:()=>boolean,action:(k:string)=>void){
 addEventListener('keydown',e=>{
 if(e.target instanceof HTMLInputElement && e.code!=='Escape')return
 if(active()&&['Space','ControlLeft','KeyW'].includes(e.code))e.preventDefault()
 if(!e.repeat){keys.add(e.code);action(e.code)}
 })
 addEventListener('keyup',e=>keys.delete(e.code))
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.onmousedown=e=>{
 if(!active())return
 if(!document.pointerLockElement){canvas.requestPointerLock?.()?.catch(()=>{});return}
 keys.add('Mouse'+e.button);action('Mouse'+e.button)
 }
 addEventListener('mouseup',e=>keys.delete('Mouse'+e.button))
 addEventListener('mousemove',e=>{
 if(active()&&document.pointerLockElement){
 look.yaw+=e.movementX*.0028;look.pitch=clamp(look.pitch+e.movementY*.002,-.17,.9)
 }
 })
 addEventListener('blur',()=>{keys.clear();if(active())action('Escape')})
}
