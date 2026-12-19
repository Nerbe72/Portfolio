import * as T from 'three'

export function createStairs(room, gold) {
  const ivory=new T.MeshStandardMaterial({color:0xffecd3})
  const violet=new T.MeshStandardMaterial({color:0x493066,roughness:.57})
  const star=new T.MeshBasicMaterial({color:0xffdf97})
  const lit=new T.MeshBasicMaterial({color:0xbd93ff})
  const add=(parent,shape,mat,x=0,y=0,z=0)=>{
    const m=new T.Mesh(shape,mat)
    m.position.set(x,y,z)
    parent.add(m)
    return m
  }
  const loop=new T.Group()
  room.add(loop)
  loop.rotation.set(.74,.12,-.28)
  loop.position.y=-.04
  // The local up vector reverses after one lap.
  const count=32, step=Math.PI*2/count
  function place(obj,a){
    obj.position.set(.91*Math.sin(a),.09*Math.sin(2*a),.79*Math.cos(a))
    obj.rotation.set(-a*.5,Math.atan2(.79*Math.sin(a),.91*Math.cos(a)),0,'YXZ')
  }
  const tread=new T.BoxGeometry(.156,.115,.48)
  const edge=new T.BoxGeometry(.158,.123,.022)
  const marks=[]
  for(let i=0;i<count;i++){
    const block=new T.Group()
    loop.add(block)
    place(block,i*step)
    add(block,tread,i%4===0?gold:ivory)
    for(const side of [-1,1])add(block,edge,violet,0,0,side*.222)
    marks.push(add(block,new T.BoxGeometry(.03,.13,.38),lit))
  }
  const walker=new T.Group()
  loop.add(walker)
  const coat=new T.MeshStandardMaterial({emissive:0x640d24,color:0xc2203a,flatShading:true})
  const black=new T.MeshBasicMaterial({color:0x170d28})
  add(walker,new T.CylinderGeometry(.059,.132,.21,8),coat,0,.145).rotation.z=-.14
  add(walker,new T.SphereGeometry(.113,10,8),coat,.014,.30)
  add(walker,new T.SphereGeometry(.093,12,8),black,.063,.29,.013)
  for(const z of [-.026,.05])add(walker,new T.SphereGeometry(.015,8,6),star,.15,.297,z)
  add(walker,new T.BoxGeometry(.18,.037,.042),gold,.125,.187,.042)
  add(walker,new T.OctahedronGeometry(.064),star,.206,.125,.042)
  add(walker,new T.TorusGeometry(.096,.013,6,20),gold,0,.226).rotation.x=Math.PI/2
  const feet=[-1,1].map(sign=>add(walker,new T.SphereGeometry(.042,8,6),black,0,.035,sign*.044))
  const dust=Array.from({length:23},(_,i)=>{
    const a=i*2.4,r=.18+.42*(i%7)/7
    return add(room,new T.OctahedronGeometry(i%4?.015:.032),i%2?star:lit,r*Math.cos(a),0,r*Math.sin(a))
  })
  return t=>{
    const pos=(t*3.7+4)%(2*count)
    place(walker,pos*step)
    walker.translateY(.062+.032*Math.abs(Math.sin(Math.PI*pos)))
    feet.forEach((f,i)=>{f.position.x=.057*Math.cos(Math.PI*(pos+i))})
    marks.forEach((m,i)=>{m.visible=(pos-i+count)%count<4})
    dust.forEach((m,i)=>{m.position.y=.71*Math.sin(t*.6+2.1*i)})
  }
}
