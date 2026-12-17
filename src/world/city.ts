import * as T from 'three'
import {tile as b} from '../rendering/batch'
import {scene,box} from '../rendering/view'
import {solid,world} from '../physics'
import {grid,addRect} from './grid'
import {rng} from '../utils/math'
const random=rng(99), asphalt=0x44465a,cream=0xffedca,ink=0x233852
function palm(x:number,z:number){
 const h=4+random()*4
 b(0x915a41,x,h/2,z,.34,h,.34,false,0,.055)
 for(let i=0;i<8;i++)b(i%2?0x298557:0x74bd53,x+Math.cos(i*.785)*1.45,h,z-Math.sin(i*.785)*1.45,3.65,.18,.85,false,i*.785,random()*.7-.4)
 b(0xbd9784,x,.055,z,1.7,.02,1.7,true,.7)
}
function building(x:number,z:number,w:number,d:number,h:number,color:number){
 solid(x,z,w,d,h);addRect({x,z,w,d})
 b(color,x,h/2,z,w,h,d)
 b(cream,x,h,z,w+.6,.5,d+.6)
 b(0x8489a0,x+.8,h+.6,z,4,1.4,3,true)
 for(let y=2.6;y<h-1;y+=3.6){
 for(const s of [-1,1]){
 const glass=random()<.19?0xffc07e:random()<.5?0x365378:0x346d82
 b(glass,x,y,z+s*d/2,w*.87,1.77,.12,true)
 b(glass,x+s*w/2,y,z,.12,1.77,d*.87,true)
 }
 }
 for(let i=-1;i<=1;i++)for(const s of [-1,1]){
 b(color,x+i*w*.26,h/2,z+s*(d/2+.06),.37,h,.22,true)
 b(color,x+s*(w/2+.06),h/2,z+i*d*.26,.22,h,.37,true)
 }
}
export function city(){
 box(scene,0xdacfc4,0,-.3,0,392,.6,392).receiveShadow=true
 box(scene,0xffda9f,215,-.32,0,38,.64,392)
 box(scene,0xffcf88,-293,-.34,0,44,.68,48)
 box(scene,asphalt,-233,-.25,0,106,.54,14)
 for(let x=-278;x<-192;x+=9)for(const s of [-6.8,6.8])b(cream,x,.4,s,9,.8,.32)
 for(const x of grid){
 for(const s of [0,1]){
 const width=x===-120?15:11
 box(scene,asphalt,s?0:x,.011,s?x:0,s?392:width,.02,s?width:392).receiveShadow=true
 for(let j=-188;j<195;j+=6){
 const road=(c:number,o:number,w:number,d:number)=>b(c,s?j:x+o,.033,s?x+o:j,s?d:w,.017,s?w:d,true)
 road(0xffc261,0,.14,3)
 if(Math.abs(j%60)>6&&Math.abs(j%60)<54)for(const sign of [-1,1])road(cream,sign*(width/2-.3),.14,6)
 }
 }
 for(const z of grid){
 for(let j=-4;j<=4;j++)b(cream,x+j,.035,z+5,.47,.02,1.7,true)
 b(ink,x-6,2,z-6,.12,4,.12,true);b(ink,x-6,4,z-6,.47,1.4,.47,true)
 b(0xff524e,x-6,4.4,z-6,.5,.28,.5,true,0,0,true)
 if(x===180||z===180)continue
 const colors=[0xf9b88f,0xff94a7,0x93c8cb,0x7194b6,0xf6e3ca,0xad9ec8]
 const h=z>=120?8:z< -60?5:Math.max(9,53-Math.hypot(x+30,z+30)*.24)*(.55+random()*.75)
 b(0xcfbcb6,x+30,.016,z+30,43,.03,43)
 if(x===0&&z===0||random()<.14){
 for(let j=0;j<9;j++)b(cream,x+12+j*4,.05,z+30,.12,.02,8,true)
 building(x+30,z+43,32,12,6,0xfc9886)
 }else{
 for(const i of [19,41])building(x+i,z+30,17,32,Math.max(5,h*(.65+random()*.55)),colors[Math.floor(random()*6)])
 }
 for(const j of [13,47])palm(x+9,z+j)
 b(ink,x+7,3,z+31,.16,6,.16,true);b(ink,x+6,6,z+31,2.2,.16,.17,true)
 b(0xffeaac,x+5.2,5.85,z+31,1,.24,.46,true,0,0,true)
 }
 }
 for(let z=-185;z<196;z+=12){
 palm(193+random()*8,z)
 b(0xff6578,217,2,z,3.6,.22,3.6,false,.7);b(cream,217,1,z,.1,2,.1)
 }
 palm(-301,11);palm(-284,-13)
 world.step()
}
