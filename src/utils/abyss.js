import * as T from 'three'

export function createAbyss(room) {
  const ink = new T.MeshStandardMaterial({color:0x050819, metalness:.46, roughness:.19})
  const silver = new T.MeshStandardMaterial({color:0xcdeaff, emissive:0x385481, metalness:.32, roughness:.25})
  const glint = new T.MeshBasicMaterial({color:0xe5fbff})
  const steel = new T.MeshStandardMaterial({color:0x28375d, metalness:.52, roughness:.32})
  const sword = new T.Group()
  room.add(sword)
  sword.position.set(0,.025,.36)
  sword.rotation.z=-.67

  function add(parent,geometry,material,x=0,y=0,z=0) {
    const obj=new T.Mesh(geometry,material)
    obj.position.set(x,y,z)
    parent.add(obj)
    return obj
  }
  // A double-edged diamond section with a pale centre ridge.
  const blade=new T.LatheGeometry([
    [0,-1.36],[.145,-.72],[.235,.31],[.18,.48],[.09,.55],[0,.55]
  ].map(([x,y])=>new T.Vector2(x,y)),4).toNonIndexed()
  blade.computeVertexNormals()
  add(sword,blade,silver).scale.z=.57
  for(const sign of [-1,1]){
    const ridge=add(sword,new T.OctahedronGeometry(1),glint,0,-.27,sign*.088)
    ridge.scale.set(.027,.79,.029)
    ridge.rotation.x=sign*.057
    const wing=add(sword,new T.OctahedronGeometry(1),steel,sign*.21,.53)
    wing.scale.set(.255,.085,.087)
    wing.rotation.z=sign*.32
    add(sword,new T.SphereGeometry(.04,10,8),glint,sign*.43,.605)
  }
  add(sword,new T.CylinderGeometry(.069,.08,.5,12),ink,0,.84)
  for(let i=0;i<5;i++){
    add(sword,new T.CylinderGeometry(.082,.082,.026,12),silver,0,.67+i*.093).rotation.z=.2
  }
  add(sword,new T.OctahedronGeometry(.125),silver,0,1.15).scale.y=1.38
  add(sword,new T.OctahedronGeometry(.133),steel,0,.535).scale.y=1.36
  for(const z of [-.12,.12])add(sword,new T.OctahedronGeometry(.061),glint,0,.535,z)

  // Taper each tube around its centreline. Fine threads join the heavier strands.
  function strand(parent,points,width,tip=.025) {
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
    const segments=48,sides=8
    const tube=new T.TubeGeometry(curve,segments,width,sides,false)
    const pos=tube.attributes.position
    const vertex=new T.Vector3()
    for(let i=0;i<=segments;i++){
      const t=i/segments,centre=curve.getPointAt(t)
      const radius=tip+(1-tip)*(1-t)**.76*(.87+.13*Math.cos(t*14))
      for(let j=0;j<=sides;j++){
        const k=i*(sides+1)+j
        vertex.fromBufferAttribute(pos,k).lerp(centre,1-radius)
        pos.setXYZ(k,vertex.x,vertex.y,vertex.z)
      }
    }
    tube.computeVertexNormals()
    add(parent,tube,ink)
  }
  const vines=new T.Group()
  room.add(vines)
  for(let i=0;i<13;i++){
    const phase=i*Math.PI*2/13
    const height=.45+.58*(.5+.5*Math.cos(i*4))
    const path=[]
    for(let j=0;j<=9;j++){
      const t=j/9
      const a=phase+Math.sin(t*6+i)*.44+t*.66
      const radius=.84+.35*Math.sin(t*3.4)+.1*Math.cos(t*11+i)-.55*t**5
      path.push([radius*Math.cos(a),-1.13+t*(height+1.13),radius*Math.sin(a)])
    }
    const front = path[4][2] > .5
    if(front){
      for(const pt of path){
        pt[0] += (pt[0] < 0 ? -1 : 1)*.24*Math.exp(-7*pt[0]**2)
      }
    }
    strand(vines,path,front ? .071+.028*(i%3) : .105+.058*(i%3))
    if(i%2===0){
      const [x,y,z]=path[6]
      strand(vines,[path[6],[x*.96,y-.14,z*.9],[x*.83,y-.42,z*.84]],.042,.18)
      add(vines,new T.SphereGeometry(.039,10,8),ink,x*.83,y-.44,z*.84).scale.y=1.7
    }
  }
  for(const side of [-1,1]){
    strand(vines,[[side*.2,-1.1,-.38],[side*.93,-.52,-.54],[side*.65,.06,-.65],[side*.98,.48,-.3],[side*.45,1,-.13],[side*.16,.85,0]],.19)
    strand(vines,[[side*1.21,-.45,.22],[side*.95,-.36,.36],[side*.57,-.47,.21],[side*.24,-.6,-.07]],.044,.24)
  }
  // Fine, sagging filaments bridge the two sides of the pool.
  for(const side of [-1,1]){
    const x=side*.91
    strand(vines,[[side*1.18,.03,.36],[x,-.24,.68],[side*.61,-.28,.82],[side*.46,-.18,.92]],.035,.26)
    strand(vines,[[x,-.24,.68],[x,-.34,.68],[x,-.54,.68]],.036,.24)
    add(vines,new T.SphereGeometry(.048,12,8),ink,x,-.54,.68).scale.y=1.85
    strand(vines,[[side*.87,.45,.55],[side*.59,.25,.82],[side*.41,.32,.91]],.026,.21)
  }
  // Wrap the weapon locally so the loops stay attached during free rotation.
  strand(sword,[[-.25,-1.1,-.36],[.28,-.67,-.13],[.18,-.51,.18],[-.17,-.37,.21],[-.265,-.24,0],[0,-.12,-.2],[.28,.04,-.04],[.11,.13,.22],[-.34,.22,.18],[-.72,.14,-.12]],.115,.12)
  strand(sword,[[.86,-.55,-.35],[.59,-.28,.05],[.15,-.23,.23],[-.2,-.14,.19],[-.29,.04,-.14]],.052)
  for(let i=0;i<21;i++){
    const angle=i*2.4
    const r=.68+.56*(i%5)/5
    add(vines,new T.SphereGeometry(.012+(i%3)*.006,8,6),i%4?ink:glint,r*Math.cos(angle),-.88+(i%8)*.235,r*Math.sin(angle))
  }
  return time=>{
    vines.rotation.y=.052*Math.sin(time*.74)
    vines.scale.y=1+.018*Math.sin(time*1.24)
  }
}
