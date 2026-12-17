import {expect,test} from 'vitest'
import {forward,turn,angle} from '../src/utils/math'
test('north is negative Z and steering crosses wrap',()=>{
 expect(forward(0).z).toBe(-1);expect(turn(3,-3)).toBeCloseTo(.283)
 expect(angle({x:0,z:0},{x:1,z:0})).toBeCloseTo(Math.PI/2)
})
import {slide,sea,addRect} from '../src/world/grid'
test('shore, bridge and sliding along walls',()=>{
 expect(sea(-230,0)).toBe(false);expect(sea(-230,10)).toBe(true)
 addRect({x:3,z:2,w:2,d:6});const o={x:1,z:1}
 expect(slide(o,1,1)).toBe(true);expect(o).toEqual({x:1,z:2})
})
