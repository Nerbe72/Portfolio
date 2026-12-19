import * as T from 'three'

// Curve the face and its filigree around the same vertical axis.
function depth(x) {
  return .29 - .49*x*x
}

function makeMask(metal) {
  const mask=new T.Group()
  const outline=new T.Shape()
  outline.moveTo(0,.26)
  for (const sign of [1,-1]) {
    const half=new T.Path()
    half.moveTo(0,.26)
    half.bezierCurveTo(.32,.52,.52,.21,1.02,.57)
    half.bezierCurveTo(.9,.24,.94,-.19,.56,-.3)
    half.bezierCurveTo(.3,-.38,.2,-.17,0,-.52)
    const points=half.getPoints(18)
    if(sign<0)points.reverse()
    for(const p of points.slice(1))outline.lineTo(sign*p.x,p.y)
    const eye=new T.Path()
    eye.moveTo(sign*.14,-.055)
    eye.bezierCurveTo(sign*.24,.18,sign*.53,.17,sign*.74,.19)
    eye.bezierCurveTo(sign*.6,-.11,sign*.38,-.17,sign*.14,-.055)
    outline.holes.push(eye)
  }

  const face=new T.ExtrudeGeometry(outline,{
    depth:.055,bevelSize:.012,bevelThickness:.016,bevelSegments:3
  })
  const position=face.attributes.position
  for(let i=0;i<position.count;i++){
    position.setZ(i,position.getZ(i)+depth(position.getX(i)))
  }
  face.computeVertexNormals()
  const lacquer=new T.MeshStandardMaterial({
    color:0x991933,roughness:.29,metalness:.32,side:T.DoubleSide
  })
  mask.add(new T.Mesh(face,lacquer))
  const trim=new T.MeshBasicMaterial({color:0xffce81})
  function edge(path,radius) {
    const points=path.getPoints(20).slice(0,-1).map(p=>new T.Vector3(p.x,p.y,depth(p.x)+.074))
    const curve=new T.CatmullRomCurve3(points,true)
    mask.add(new T.Mesh(new T.TubeGeometry(curve,120,radius,6,true),trim))
  }
  edge(outline,.018)
  for(const eye of outline.holes)edge(eye,.016)
  function diamond(x,y,size,material){
    const jewel=new T.Mesh(new T.OctahedronGeometry(size),material)
    jewel.position.set(x,y,depth(x)+(material===ivory ? .166 : .105))
    jewel.scale.y=1.55
    mask.add(jewel)
  }
  const ivory=new T.MeshBasicMaterial({color:0xfff3d5})
  diamond(0,.22,.107,metal)
  diamond(0,.22,.069,ivory)
  for(const side of [-1,1]){
    for(let i=0;i<4;i++)diamond(side*(.28+i*.125),-.155-.037*Math.sin(i),.024,trim)
    diamond(side*.56,-.38,.053,metal)
    diamond(side*.84,.284,.038,ivory)
  }
  return mask
}

function wordSprite(text,japanese) {
  const canvas=document.createElement('canvas')
  canvas.width=320
  canvas.height=144
  const ctx=canvas.getContext('2d')
  ctx.font='bold 96px "Yu Gothic", "Malgun Gothic", sans-serif'
  ctx.textAlign='center'
  ctx.textBaseline='middle'
  ctx.lineWidth=7
  ctx.lineJoin='round'
  ctx.strokeStyle='#251126'
  ctx.strokeText(text,160,77)
  ctx.fillStyle=japanese?'#ffdc97':'#fff9ea'
  ctx.fillText(text,160,77)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  const sprite=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,depthTest:false}))
  sprite.scale.set(.78,.351,1)
  sprite.renderOrder=3
  return sprite
}

export function createTranslationMask(room,metal) {
  const mask=makeMask(metal)
  mask.scale.setScalar(.85)
  room.add(mask)
  const pairs=[['つき','달'],['ほし','별'],['ゆめ','꿈']]
  const words=pairs.map(pair=>pair.map((word,i)=>{
    const sprite=wordSprite(word,i===0)
    room.add(sprite)
    return sprite
  }))
  function animate(reveal,time) {
    mask.position.y=.115+.047*Math.sin(time*1.45)
    mask.rotation.z=.095+.04*Math.sin(time*.91)
    mask.rotation.y=.14*Math.sin(time*.84)
    words.forEach(([source,target],i)=>{
      const a=i*2*Math.PI/3+.55+time*.38
      const fade=T.MathUtils.smoothstep(Math.cos(a),-.25,.25)
      // Each word becomes its translation as it travels across the orbit.
      for(const [j,sprite] of [source,target].entries()){
        sprite.position.set(1.09*Math.cos(a),.16+.735*Math.sin(a),.22+.27*Math.sin(a*2))
        sprite.material.opacity=reveal*(j?fade:1-fade)
        sprite.material.rotation=.09*Math.sin(a*3)
      }
    })
  }
  return {animate,dispose(){
    for(const sprite of words.flat())sprite.material.map.dispose()
  }}
}
