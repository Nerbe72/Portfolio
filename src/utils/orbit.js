import * as T from 'three'

function terrain(){
  const geo=new T.IcosahedronGeometry(1,7)
  const pos=geo.attributes.position
  const colors=[]
  const p=new T.Vector3()
  for(let i=0;i<pos.count;i++){
    p.fromBufferAttribute(pos,i)
    const {x,y,z}=p
    const h=Math.sin(x*5+y*2)*Math.cos(z*5-y*3)+.41*Math.sin(9*y+4*z)+.23*Math.sin(13*x+7*z)
    const c=new T.Color(h>.83 ? 0xffdbfa : h>.33 ? 0xda80e7 : h>.08 ? 0x9478fa : h>-.2 ? 0x3574cc : 0x15245c)
    colors.push(c.r,c.g,c.b)
    p.multiplyScalar(.397+.052*Math.max(0,h))
    pos.setXYZ(i,p.x,p.y,p.z)
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  return geo
}

export function createOrbit(room){
  const up=new T.Vector3(0,1,0)
  const floor=new T.Vector3(.52,-.76,.33)
  const wall=new T.Vector3(-.85,.29,-.34)
  const right=new T.Vector3().subVectors(floor,wall).setY(0).normalize()
  const through=new T.Quaternion().setFromUnitVectors(up.clone().negate(),right)
  const violet=new T.MeshBasicMaterial({color:0xa15aff})
  const white=new T.MeshBasicMaterial({color:0xffddff})
  const silver=new T.MeshStandardMaterial({color:0x9d96d2,metalness:.55,roughness:.25})
  const voidMat=new T.MeshBasicMaterial({color:0x190d39,side:T.DoubleSide})
  const ports=[{center:floor,normal:up},{center:wall,normal:right}]
  for(const port of ports){
    const gate=new T.Group()
    gate.position.copy(port.center)
    gate.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),port.normal)
    room.add(gate)
    const disk=new T.Mesh(new T.CircleGeometry(.55,64),voidMat)
    disk.position.z=-.008
    gate.add(disk)
    for(const [radius,width,mat] of [[.55,.047,violet],[.516,.016,white],[.635,.014,silver]]){
      gate.add(new T.Mesh(new T.TorusGeometry(radius,width,8,64),mat))
    }
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6
      const mark=new T.Mesh(new T.OctahedronGeometry(i%3?.033:.062),i%3?white:silver)
      mark.position.set(.635*Math.cos(a),.635*Math.sin(a),0)
      mark.rotation.z=a
      mark.scale.x=1.6
      gate.add(mark)
    }
    port.start=gate.quaternion.clone()
    port.gate=gate
    port.plane=new T.Plane().setFromNormalAndCoplanarPoint(port.normal,port.center)
    port.clip=new T.Plane()
  }
  // Recompute the shared world-space planes on drag as well as on animation frames.
  const updatePlane=port=>()=>port.clip.copy(port.plane).applyMatrix4(room.matrixWorld)
  const planet=terrain()
  const rock=new T.DodecahedronGeometry(1)
  const globe=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.67})
  const materials=[globe,white,silver].map(source=>ports.map(port=>{
    const mat=source.clone()
    mat.clippingPlanes=[port.clip]
    return mat
  }))
  const bodies=Array.from({length:17},(_,i)=>{
    const radius=i ? (i%3===0?.067:.021) : 1
    const pair=materials[i?(i%3?1:2):0].map((mat,index)=>{
      const obj=new T.Mesh(i?rock:planet,mat)
      obj.onBeforeRender=updatePlane(ports[index])
      obj.scale.setScalar(radius)
      room.add(obj)
      return obj
    })
    return {pair,spin:new T.Quaternion(),radius:i?radius:.46}
  })
  const point=new T.Vector3()
  const twist=new T.Quaternion()
  const pole=new T.Vector3(.24,1,.36).normalize()
  const distance=floor.clone().sub(wall).setY(0).length()
  const height=wall.y-floor.y
  const stride=distance*1.32
  const arc=new T.Vector3()
  const inverse=through.clone().invert()
  return (t)=>{
    ports.forEach(({gate,start},i)=>{
      gate.quaternion.copy(start)
      gate.rotateZ((i?1:-1)*t*.38)
    })
    const cycle=t/3.8
    bodies.forEach(({pair,spin,radius},i)=>{
      const time=cycle+i*.383
      const u=time%1
      // Equal endpoint speeds and perpendicular entry/exit tangents.
      const x=distance*u*u*(3-2*u)+stride*u*(1-u)*(1-u)
      const y=height*u*u*(3-2*u)-stride*u*u*(1-u)
      point.copy(wall).addScaledVector(right,x).addScaledVector(up,-y)
      if(i){
        arc.set(.42*Math.cos(i*2.4),0,.42*Math.sin(i*2.4))
        arc.applyQuaternion(twist.identity().slerp(through,1-u))
        point.add(arc)
      }
      spin.setFromAxisAngle(pole,t*.77+i)
      for(let k=0;k<Math.floor(time)%4;k++)spin.premultiply(through)
      const current=u<.5?1:0
      const main=pair[current], other=pair[1-current]
      main.visible=true
      main.position.copy(point)
      main.quaternion.copy(spin)
      other.visible=ports[current].plane.distanceToPoint(point)<radius
      if(other.visible){
        const rotation=current?inverse:through
        other.position.subVectors(point,ports[current].center).applyQuaternion(rotation).add(ports[1-current].center)
        other.quaternion.copy(rotation).multiply(spin)
      }
    })
    return Math.min(cycle%1,1-cycle%1)*3.8
  }
}
