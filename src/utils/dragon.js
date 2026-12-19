import * as T from 'three'

export function createDragon(room) {
  const body = new T.Group()
  body.rotation.y = .43
  body.position.x = .31
  body.scale.setScalar(.86)
  room.add(body)
  const hide = color => new T.MeshStandardMaterial({color, flatShading:true, roughness:.59})
  const scales = hide(0x9b3530)
  const crest = hide(0x461e27)
  const belly = hide(0xe69251)
  const horn = hide(0xffdb9e)
  const membrane = new T.MeshStandardMaterial({
    color:0xb5382d, emissive:0x340803, flatShading:true, side:T.DoubleSide
  })
  const ember = new T.MeshBasicMaterial({color:0xffed82})
  let parent=body
  const up = new T.Vector3(0,1,0)
  function add(geometry,material,at) {
    const m=new T.Mesh(geometry,material)
    m.position.fromArray(at)
    parent.add(m)
    return m
  }
  function oval(at,size,material) {
    const m=add(new T.IcosahedronGeometry(1,1),material,at)
    m.scale.fromArray(size)
    return m
  }
  function link(a,b,r1,r2,material) {
    const start=new T.Vector3(...a)
    const end=new T.Vector3(...b)
    const mid=start.clone().lerp(end,.5)
    const part=add(new T.CylinderGeometry(r2,r1,start.distanceTo(end),8),material,mid.toArray())
    part.quaternion.setFromUnitVectors(up,end.sub(start).normalize())
  }
  function chain(points,material) {
    for(let i=1;i<points.length;i++){
      const a=points[i-1], b=points[i]
      link(a,b,a[3],b[3],material)
      if(i<points.length-1)oval(b,[b[3],b[3],b[3]],material)
    }
  }
  oval([.025,0,0],[.58,.29,.285],scales)
  oval([-.12,-.097,0],[.407,.216,.239],belly)
  chain([[.36,0,0,.23],[.77,.04,0,.145],[1.02,-.16,-.09,.082],
    [1.03,-.41,-.34,.05],[.82,-.57,-.52,.026],[.59,-.52,-.54,0]],scales)
  link([-.26,.03,0],[-.58,.245,0],.235,.165,scales)
  const head=new T.Group()
  body.add(head)
  head.position.set(-.634,.241,0)
  head.rotation.z=.56
  parent=head
  oval([0,0,0],[.27,.204,.205],scales)
  oval([-.24,.019,0],[.227,.108,.162],scales)
  oval([-.21,-.153,0],[.216,.052,.124],belly).rotation.z=.18
  for(const side of [-1,1]){
    link([.063,.12,side*.115],[.32,.35,side*.19],.09,0,horn)
    oval([-.11,.089,side*.166],[.057,.031,.025],ember).rotation.z=-.28
    link([.08,.02,side*.13],[.31,.03,side*.252],.088,0,crest)
  }
  parent=body
  const wings=[]
  for(const side of [-1,1]){
    const z=n=>n*side
    // Four tucked limbs, trailing the moving body.
    for(const x of [-.31,.299]){
      const back=x>0
      oval([x,-.125,z(.178)],[back ? .197 : .139,.18,.122],scales)
      chain([[x,-.136,z(.195),.109],[x+(back?-.044:.106),-.331,z(.25),.074],
        [x+.205,-.408,z(.255),.055]],scales)
      link([x+.17,-.402,z(.255)],[x+.213,-.508,z(.264)],.071,.022,crest)
    }
    const wing=new T.Group()
    wings.push(wing)
    wing.position.set(-.19,.105,z(.135))
    body.add(wing)
    parent=wing
    const base=[0,0,0], elbow=[.154,.38,z(.23)], wrist=[.39,.95,z(.49)]
    chain([[...base,.09],[...elbow,.059],[...wrist,.033]],crest)
    link(wrist,[.424,1.038,z(.503)],.04,0,horn)
    const tips=[[1.108,.597,z(.575)],[1.046,.244,z(.565)],[.808,.039,z(.386)],base,elbow]
    const vertices=[]
    tips.forEach((b,i)=>{
      if(i<3)link(wrist,b,.026,.006,crest)
      if(!i)return
      const a=tips[i-1]
      const notch=a.map((v,k)=>(v+b[k])*.4+wrist[k]*.2)
      vertices.push(...wrist,...b,...notch,...wrist,...notch,...a)
    })
    const web=new T.BufferGeometry()
    web.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    web.computeVertexNormals()
    add(web,membrane,[0,0,0])
    parent=body
  }

  // The mouth moves with the head. The target stays on the inner glass cylinder.
  const impact=new T.Vector3(-1.19,-.57,.953)
  const mouth=new T.Vector3()
  const axis=new T.Vector3()
  const glow=new T.PointLight(0xff6115,0,1.48)
  glow.position.copy(impact).multiplyScalar(.85)
  room.add(glow)
  const flameColors=[0xff4710,0xff9b12,0xffef90].map(color=>new T.MeshBasicMaterial({color}))
  parent=room
  const jets=Array.from({length:9},(_,i)=>{
    const core=i===0
    return add(new T.CylinderGeometry(core ? .16 : .087,core ? .038 : .007,1,7),
      flameColors[core?1:i%3],[0,0,0])
  })
  const sparks=Array.from({length:12},(_,i)=>add(new T.OctahedronGeometry(.014+i%3*.006),flameColors[i%3],[0,0,0]))
  function animate(t,reveal){
    const beat=Math.sin(t*3.5)
    body.position.y=.079+.059*Math.cos(t*3.5)
    wings.forEach((wing,i)=>{wing.rotation.x=(i?1:-1)*(.19+.405*beat)})
    mouth.set(-.34,-.09,0)
    head.localToWorld(mouth)
    room.worldToLocal(mouth)
    jets.forEach((jet,i)=>{
      const a=i*2.4+t*.9
      axis.copy(impact).sub(mouth)
      if(i){
        const spread=.184+.042*Math.sin(t*11+i)
        axis.x+=Math.cos(a)*spread*.51
        axis.y+=Math.sin(a)*spread
        axis.z+=Math.cos(a)*spread*.65
        axis.multiplyScalar(.79+.15*Math.sin(t*13+i))
      }
      const thickness=.91+.09*Math.sin(t*17+i)
      jet.position.copy(mouth).addScaledVector(axis,.5)
      jet.scale.set(thickness,axis.length(),thickness)
      jet.quaternion.setFromUnitVectors(up,axis.normalize())
    })
    glow.intensity=reveal*(1.22+.17*Math.sin(t*17))
    sparks.forEach((spark,i)=>{
      const age=(i/12+t*.96)%1
      spark.position.copy(impact).multiplyScalar(.95-age*.16)
      spark.position.y+=age*(.28+.53*Math.abs(Math.cos(i)))
      spark.position.x+=Math.sin(i*13)*age*.21
      spark.scale.setScalar((1-age)*reveal)
    })
    return reveal
  }
  return {impact,animate}
}
