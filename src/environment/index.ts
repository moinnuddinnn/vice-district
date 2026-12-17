import * as T from 'three'
import {scene,camera,sky,sun,box} from '../rendering/view'
import {light} from '../rendering/batch'
import {save} from '../storage'
import {p} from '../player'
const fog=new T.Fog(0xffbb99,45,175);scene.fog=fog
const uniforms={high:{value:new T.Color()},low:{value:fog.color},orb:{value:new T.Vector3()}}
const dome=new T.Mesh(new T.SphereGeometry(380,32,20),new T.ShaderMaterial({
 uniforms,side:T.BackSide,depthWrite:false,
 vertexShader:'varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 dir;uniform vec3 high,low,orb;
 void main(){
 vec3 v=normalize(dir);
 float d=distance(v,orb);
 vec3 c=mix(low,high,smoothstep(-.06,.54,v.y));
 c+=vec3(1.,.44,.14)*.32*exp(-6.*d);
 c=mix(c,vec3(1.,.87,.55),1.-smoothstep(.087,.09,d));
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`
}))
scene.add(dome)
const ocean=box(scene,0x139ba8,0,-.79,0,1300,1,1200)
const clouds=Array.from({length:16},(_,i)=>box(scene,0xffefde,(i*173)%360-180,32+i%4*5,i*47%320-160,28+i,1+i%4,9))
const lines=Array.from({length:50},(_,i)=>box(scene,0x97eddf,235+i%4*1.2,-.29,i*8-196,.44,.06,6))
const rain=new T.BufferGeometry(),coords=new Float32Array(1800)
for(let i=0;i<coords.length;i++)coords[i]=Math.random()*32-16
rain.setAttribute('position',new T.BufferAttribute(coords,3))
const drops=new T.Points(rain,new T.PointsMaterial({color:0xaadbff,size:.065}))
scene.add(drops)
export function environment(t:number,range:number){
 const a=(save.hour-6)*Math.PI/12,k=Math.sin(a),day=T.MathUtils.clamp(k*2+.35,0,1),warm=Math.max(0,1-Math.abs(k)*2)
 const storm=t%180>154
 fog.near=range*.29;fog.far=storm?range*.68:range
 fog.color.set(0x43386a).lerp(new T.Color(0xffe5ce),day).lerp(new T.Color(0xff8870),warm)
 uniforms.high.value.set(0x100f34).lerp(new T.Color(0x53bcee),day).lerp(new T.Color(0x8648a8),warm)
 if(storm)fog.color.lerp(new T.Color(0x767b95),.65)
 uniforms.orb.value.set(-.32,k*.8,Math.cos(a)).normalize()
 dome.position.copy(camera.position)
 sky.intensity=.58+day*1.24;sun.intensity=storm?.4:day*1.91
 sun.position.set(p.x-22,32,p.z+18);sun.target.position.set(p.x,0,p.z);sun.target.updateMatrixWorld()
 light.color.setScalar(day<.6?2.4:.83)
 ocean.position.y=-.79+.04*Math.sin(t)
 lines.forEach((l,i)=>{l.position.x=235+i%4*1.2+Math.sin(t+i)*1.3;l.position.y=ocean.position.y+.5;l.visible=Math.abs(p.z-l.position.z)<range&&p.x>65})
 clouds.forEach((c,i)=>{c.position.x=((t*1.4+i*173)%440)-220})
 drops.visible=storm;drops.position.set(p.x,11,p.z)
 if(storm){for(let i=1;i<coords.length;i+=3)coords[i]=((coords[i]+48-t*.004)%32)-16;rain.attributes.position.needsUpdate=true}
 return day<.6
}
