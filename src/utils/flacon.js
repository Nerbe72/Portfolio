import { createDiceBoard } from './diceBoard'
import { createStairs } from './mobius'
import { createCrystals } from './crystalBoard'
import { createDragon } from './dragon'
import { createAbyss } from './abyss'
import { createTranslationMask } from './translationMask'
import * as T from 'three'
import {computeScentBlend,isDefaultScent,SCENT_WORLDS} from './scentTheme'

export function mount(canvas, reduce) {
  const gl = canvas.getContext('webgl2',{alpha:true,antialias:true})
  if (!gl) return
  const renderer = new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(30,1,.1,30)
  camera.position.set(0,.98,9.85)
  camera.lookAt(0,.1,0)
  const root = new T.Group()
  scene.add(root)
  const color = new T.Color('#ffa66a')
  const metal = new T.MeshStandardMaterial({color:0xe6bb80,roughness:.3,metalness:.55})
  const stone = new T.MeshStandardMaterial({color:0x3a3034,flatShading:true})
  const dark = new T.MeshStandardMaterial({color:0x171720,roughness:.48})
  const light = new T.MeshBasicMaterial({color:color.clone().lerp(new T.Color('white'),.4)})
  let group=root
  function mesh(geo,mat,x=0,y=0,z=0,parent=group){
    const m = new T.Mesh(geo,mat)
    m.position.set(x,y,z)
    parent.add(m)
    return m
  }
  const cyl=(r,h,y,mat=metal)=>mesh(new T.CylinderGeometry(r,r,h,64),mat,0,y)
  const box=(w,h,d,mat,x,y,z,parent)=>mesh(new T.BoxGeometry(w,h,d),mat,x,y,z,parent)
  const sun=new T.DirectionalLight(0xffefdc,3.3)
  sun.position.set(-3,5,4)
  scene.add(sun,new T.HemisphereLight(0xffefe5,0x594150,1.1))
  const lamp = new T.PointLight(color,12,6)
  lamp.position.set(.85,.55,-.85)
  root.add(lamp)
  const profile=[[0,-1.85],[1.23,-1.85],[1.42,-1.8],[1.53,-1.64],[1.54,-1.45],[1.54,.45],[1.5,.7],[1.36,.91],[1.04,1.08],[.51,1.26],[.38,1.36],[.38,1.57]]
  const geo=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),96)
  const soot={value:0}, heat={value:0}, hit={value:new T.Vector3()}
  const dice={value:0}, combo={value:0}, wave={value:new T.Vector3()}, transit={value:0}
  const glass = new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{tint:{value:color},soot,heat,hit,dice,combo,wave,transit},
    vertexShader:`varying vec3 n,v,local; void main(){local=position;vec4 p=modelViewMatrix*vec4(position,1.); n=normalMatrix*normal; v=-p.xyz; gl_Position=projectionMatrix*p;}`,
    fragmentShader:`varying vec3 n,v,local; uniform vec3 tint,hit;
    uniform float soot,heat,dice,combo,transit;
    uniform vec3 wave;

    float digit(vec2 p,int number){
      int bits=number==1?6:number==2?91:number==3?79:number==4?102:number==5?109:125;
      float d=1.;
      for(int i=0;i<7;i++){
        if((bits & (1<<i))==0)continue;
        vec2 c=vec2(i==1||i==2?.5:i==4||i==5?-.5:0.,i==0?1.:i==3?-1.:i==6?0.:i==1||i==5?.5:-.5);
        vec2 q=abs(p-c);
        d=min(d,length(max(q-(c.x==0.?vec2(.37,0.):vec2(0.,.37)),0.)));
      }
      return 1.-smoothstep(.07,.15,d);
    }
    float grain(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float smoke(vec2 p){
      vec2 i=floor(p),f=fract(p);
      f=f*f*(3.-2.*f);
      return mix(mix(grain(i),grain(i+vec2(1,0)),f.x),mix(grain(i+vec2(0,1)),grain(i+1.),f.x),f.y);
    }
    void main(){vec3 r=reflect(-normalize(v),normalize(n));float edge=pow(1.-abs(dot(normalize(v),normalize(n))),2.);
    float s=pow(max(0.,dot(r,normalize(vec3(-.93,.24,-.28)))),80.)+.52*pow(max(0.,dot(r,normalize(vec3(.86,.3,.43)))),35.);
    float line=exp(-abs(r.x+.73)*68.)*.35+exp(-abs(r.x-.94)*90.)*.18;
    gl_FragColor=vec4(mix(sqrt(tint),vec3(1.),min(1.,edge+s+line)),.035+edge*.85+s+line);
    if(dice>0. && local.z>0.){
      vec2 p=local.xy-vec2(wave.x,-.37);
      vec2 q=abs(p);
      float hex=max(q.x,dot(q,vec2(.5,.866)));
      float ring=exp(-34.*abs(hex-wave.y*2.5))*(1.-smoothstep(.06,.59,wave.y));
      float num=wave.z>0.?digit((local.xy-vec2(-.82,.33))/.15,int(wave.z))*(1.-smoothstep(.1,.42,wave.y)):0.;
      float a=dice*max(.65*ring,.68*num);
      gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.26,.77,1.),a);
      gl_FragColor.a=max(gl_FragColor.a,a);
    }
    if(combo>0. && local.z>0.){
      float age=transit-1.57;
      bool chain=age>=1.23;
      if(chain)age-=1.23;
      vec2 d=local.xy-(chain?vec2(-.69,-.27):vec2(-.22,-.27));
      float a=atan(d.y,d.x);
      float ray=pow(abs(cos(a*6.)),12.);
      float flash=exp(-24.*abs(length(d)-age*1.95+.095*ray));
      float opacity=combo*step(0.,age)*(1.-smoothstep(.04,.66,age))*flash*.77;
      gl_FragColor.rgb=mix(gl_FragColor.rgb,chain?vec3(.25,1.,1.):vec3(1.,.27,.62),opacity);
      gl_FragColor.a=max(gl_FragColor.a,opacity);
    }
    if(soot>0. && distance(local,hit)<1.12){
      vec3 d=local-hit;
      vec2 uv=vec2(dot(d.xz,vec2(.625,.781)),d.y);
      float noise=.55*smoke(uv*8.)+.28*smoke(uv*21.)+.17*grain(uv*175.);
      float r=length(vec2(uv.x+.047*sin(uv.y*12.),(uv.y-.107)*.74))+.23*(noise-.5);
      float charred=soot*(1.-smoothstep(.23,.49,r))*(.5+.5*noise);
      float fire=heat*(1.-smoothstep(.02,.34,length(uv)+noise*.055));
      vec3 ash=mix(vec3(.058,.026,.019),vec3(1.,.39,.052),fire);
      gl_FragColor.rgb=mix(gl_FragColor.rgb,ash,charred*(1.-line));
      gl_FragColor.a=max(gl_FragColor.a,charred*(1.-.58*fire));
    }}`
  })
  mesh(geo,glass).renderOrder=4
  const back=glass.clone()
  Object.assign(back.uniforms,{soot,heat,hit})
  back.side=T.BackSide
  mesh(geo,back).renderOrder=1
  cyl(.415,.21,1.48)
  cyl(.46,.046,1.38)
  cyl(.53,.09,1.64)
  cyl(.66,.46,1.91,dark)
  cyl(.665,.032,1.7)
  cyl(.665,.024,2.13)
  cyl(.59,.04,2.16,dark)
  for(let i=0;i<60;i++){
    const a=i*Math.PI/30
    box(.014,.39,.014,metal,.659*Math.sin(a),1.91,.659*Math.cos(a))
  }
  cyl(1.39,.06,-1.72)
  cyl(1.45,.025,-1.63)
  cyl(1.43,.12,-1.53,dark)
  const liquid=new T.MeshBasicMaterial({color,transparent:true,opacity:.38})
  cyl(1.48,.38,-1.29,liquid).renderOrder=2
  const surface=cyl(1.48,.012,-1.1,light)
  const island=mesh(new T.DodecahedronGeometry(1,1),stone,0,-1.04,0)
  island.scale.set(1.29,.34,1.24)
  const moon=mesh(new T.SphereGeometry(.37,40,24),light,.64,.4,-.79)
  const tree=(x,z,h)=>{
    for(let j=0;j<3;j++)mesh(new T.ConeGeometry(h*(.24-j*.04),h*.64,7),dark,x,-.71+h*(.27+.19*j),z)
  }
  // Build once, even when the sliders change every frame.
  const worlds=SCENT_WORLDS.map(()=>{
    const room=new T.Group()
    room.visible=false
    root.add(room)
    return room
  })
  const marble=new T.MeshStandardMaterial({color:0xd6bf98,roughness:.83})
  const slate=new T.MeshStandardMaterial({color:0x415375,roughness:.57})
  const brick=new T.MeshStandardMaterial({color:0x9d4f3e,roughness:.81})
  const arch=(x,y,z,r,mat)=>{
    mesh(new T.TorusGeometry(r,.035,6,24,Math.PI),mat,x,y,z)
    for(const side of [-1,1])box(.064,y+.74,.07,mat,x+side*r,(y-.74)/2,z)
  }
  const windowPane=(x,y,z,w,h)=>{
    box(w,h,.028,light,x,y,z)
    box(.018,h,.04,dark,x,y,z)
  }
  const dragon=createDragon(worlds[0])
  hit.value.copy(dragon.impact)

  // Haru's two-storey timber cottage with a lit attic and front porch.
  group=worlds[2]
  box(1.22,.92,.94,marble,0,-.29,0)
  const attic=mesh(new T.CylinderGeometry(.85,.85,.94,4),brick,0,.17,0)
  attic.rotation.x=Math.PI/2
  attic.scale.z=.67
  for(const side of [-1,1]){
    box(.94,.085,1.22,slate,side*.36,.42,0).rotation.z=-side*.72
    for(const z of [-.49,.49]){
      windowPane(side*.37,-.21,z,.23,.31)
      box(.28,.044,.12,brick,side*.37,-.39,z)
      box(.055,.9,.055,stone,side*.56,-.29,z)
    }
    box(.043,.95,.05,stone,side*.177,-.28,.5)
    box(.045,.3,.28,light,side*.619,-.2,0)
    tree(side*.92,-.16,side===1?1.19:.88)
  }
  box(1.24,.056,1.04,brick,0,.131,0)
  box(.27,.57,.045,stone,0,-.45,.49)
  windowPane(0,-.31,.52,.13,.2)
  mesh(new T.CircleGeometry(.119,24),light,0,.355,.49)
  mesh(new T.TorusGeometry(.122,.022,6,24),metal,0,.355,.5)
  box(.17,.55,.17,brick,-.45,.61,-.2)
  box(.225,.068,.225,marble,-.45,.91,-.2)
  box(.68,.07,.37,slate,0,-.054,.66)
  for(const x of [-.28,.28])box(.044,.62,.044,stone,x,-.38,.77)
  for(let i=0;i<3;i++)box(.68,.08,.17,brick,0,-.68-i*.047,.65+i*.16)

  const rollDice=createDiceBoard(worlds[1],metal,dark)
  const stairs=createStairs(worlds[3],metal)

  // A crenellated gatehouse overlooks the maze.
  group=worlds[4]
  box(1.49,.88,.47,stone,0,-.25,-.28)
  box(.72,1.3,.58,brick,0,-.04,-.23)
  box(.84,.1,.69,metal,0,.61,-.23)
  for(const x of [-.32,0,.32])box(.15,.16,.63,brick,x,.73,-.23)
  box(.36,.51,.07,dark,0,-.42,.08)
  arch(0,-.15,.14,.2,marble)
  mesh(new T.OctahedronGeometry(.13),light,0,.32,.12)
  for(const x of [-.76,.76]){
    mesh(new T.CylinderGeometry(.275,.31,1.04,8),slate,x,-.17,-.14)
    mesh(new T.CylinderGeometry(.32,.3,.1,8),marble,x,.35,-.14)
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4
      box(.105,.17,.105,stone,x+.23*Math.sin(a),.46,-.14+.23*Math.cos(a))
    }
    windowPane(x,.015,.17,.092,.24)
  }
  for(const x of [-.52,.52]){
    box(.12,.31,.74,stone,x,-.58,.51)
    box(.42,.3,.12,stone,x*.73,-.58,.86)
    box(.24,.27,.1,stone,x*.78,-.58,.42)
  }
  for(let i=0;i<5;i++)box(.13,.04,.13,light,0,-.66,.22+i*.18)
  const crystals=createCrystals(worlds[5],metal)
  const abyssInk=new T.Color(0x09122a), abyssBlue=new T.Color(0x679aff)
  const abyss = createAbyss(worlds[6])
  // The mask replaces the theatre for the localization project.
  const translation = createTranslationMask(worlds[7], metal)
  // Only the miniature dissolves. The glass and base stay in place.
  const layers=worlds.map(room=>{
    const amount={value:0}
    const materials=new Map()
    room.traverse(obj=>{
      if(!obj.isMesh)return
      const source=obj.material
      if(!materials.has(source)){
        const mat=source.clone()
        mat.transparent=true
        mat.onBeforeCompile=shader=>{
          shader.uniforms.reveal=amount
          shader.vertexShader='varying vec3 worldPoint;\n'+shader.vertexShader.replace(
            '#include <project_vertex>',
            '#include <project_vertex>\nworldPoint=(modelMatrix*vec4(transformed,1.)).xyz;'
          )
          shader.fragmentShader='varying vec3 worldPoint; uniform float reveal;\n'+shader.fragmentShader.replace(
            '#include <opaque_fragment>',`
              float wisps=.085*sin(8.*worldPoint.x+4.*worldPoint.z+sin(11.*worldPoint.y))
                         +.045*sin(17.*worldPoint.x-5.*worldPoint.z);
              float h=clamp((worldPoint.y+.91+wisps)/2.14,0.,1.);
              float veil=smoothstep(0.,.45,reveal*1.45-h);
              if(veil<.003) discard;
              diffuseColor.a*=veil;
              outgoingLight+=vec3(.42,.29,.16)*4.*veil*(1.-veil);
              #include <opaque_fragment>
            `)
        }
        materials.set(source,mat)
      }
      obj.material=materials.get(source)
      obj.renderOrder=-1
    })
    return {room,amount,windows:materials.get(light)}
  })
  const dust=new T.BufferGeometry()
  dust.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:420},(_,i)=>Math.sin(i*13.627+i*i*.55)*(i%3===2?.92:1.94)),3))
  const stars=new T.Points(dust,new T.PointsMaterial({size:.012,color,transparent:true,opacity:.83}))
  scene.add(stars)

  const targetTone=new T.Color(),targetLiquid=new T.Color(),white=new T.Color('white')
  let selected=-1, targetIntensity=0, targetHeight=1
  function update(index,values){
    const instant=selected<0 || reduce || !visible
    selected=index
    targetTone.set(SCENT_WORLDS[index].tone)
    const peak=Math.max(...Object.values(values))
    targetHeight=.88+peak*.0012
    targetIntensity=6+peak*.09
    const blend=computeScentBlend(values)
    targetLiquid.copy(targetTone)
    if(!isDefaultScent(values)&&blend.tintA.some(Boolean)){
      targetLiquid.setRGB(...blend.tintA,T.SRGBColorSpace)
    }
    if(instant){
      animateWorld(1,true)
      renderer.render(scene,camera)
      canvas.dataset.ready='yes'
    }
  }
  function animateWorld(dt,instant=false){
    const mix=instant?1:1-Math.exp(-dt*10)
    const outgoing=layers.some(({amount},i)=>i!==selected && amount.value>0)
    layers.forEach(({room,amount},i)=>{
      if(instant)amount.value=Number(i===selected)
      else if(i!==selected)amount.value=Math.max(0,amount.value-dt/.21)
      else if(!outgoing)amount.value=Math.min(1,amount.value+dt/.29)
      room.visible=amount.value>0
      if(!room.visible)return
      if(i===selected && i!==0 && i!==1 && i!==3 && i!==5)room.scale.y+=(targetHeight-room.scale.y)*mix
      room.position.y=.75*(room.scale.y-1)
    })
    const flight=layers[0].amount.value
    soot.value=flight
    heat.value=flight ? dragon.animate(reduce?0:performance.now()/1000,flight) : 0
    const reveal=layers[7].amount.value
    const shadow=layers[6].amount.value
    dice.value=layers[1].amount.value
    combo.value=layers[5].amount.value
    const time=reduce?0:performance.now()/1000
    if(dice.value)wave.value.copy(rollDice(reduce?.29:time))
    if(combo.value)transit.value=crystals(reduce?1.34:time)
    if(layers[3].amount.value)stairs(time)
    const floating=dice.value+combo.value+layers[3].amount.value
    moon.scale.setScalar(1-reveal-shadow-floating)
    surface.visible=shadow<.95
    island.scale.set(1.29,.34*(1-shadow-floating),1.24)
    island.visible=shadow+floating<.99
    if(shadow>0)abyss(reduce?0:performance.now()/1000)
    if(reveal>0)translation.animate(reveal,reduce?0:performance.now()/1000)
    color.lerp(targetTone,mix)
    liquid.color.lerp(targetLiquid,mix)
    liquid.color.lerp(abyssInk,shadow)
    liquid.opacity=.38+.52*shadow
    lamp.color.copy(targetLiquid).lerp(abyssBlue,shadow)
    lamp.intensity+=(targetIntensity-lamp.intensity)*mix
    light.color.copy(color).lerp(white,.32)
    for(const layer of layers)layer.windows?.color.copy(light.color)
    back.uniforms.tint.value.copy(color)
    stars.material.color.copy(color)
  }
  let frame,visible=false,last=-100,drag=null,blockClick=false,homeAt=0
  const button=canvas.parentElement
  // Project the pointer onto a virtual trackball in camera space.
  const home=new T.Quaternion(), released=new T.Quaternion()
  const delta=new T.Quaternion(), point=new T.Vector3()
  const view=camera.quaternion.clone(), inverseView=view.clone().invert()
  function project(e,bounds,out){
    const x=(e.clientX-bounds.left)/bounds.width*2-1
    const y=1-(e.clientY-bounds.top)/bounds.height*2
    const r2=x*x+y*y
    return out.set(x,y,r2<.5?Math.sqrt(1-r2):.5/Math.sqrt(r2)).normalize()
  }
  function rotate(){
    delta.premultiply(view).multiply(inverseView)
    root.quaternion.premultiply(delta).normalize()
    renderer.render(scene,camera)
  }
  function resize(){
    const w=Math.min(900,Math.ceil(canvas.clientWidth*Math.min(devicePixelRatio,1.65)))
    renderer.setSize(w,w,false)
    renderer.render(scene,camera)
  }
  function draw(now){
    if(!visible||document.hidden||selected<0)return
    if(homeAt && now>=homeAt){
      const t=reduce?1:Math.min(1,(now-homeAt)/850)
      root.quaternion.slerpQuaternions(released,home,t*t*(3-2*t))
      if(t===1){homeAt=0;root.quaternion.identity()}
    }
    if(!reduce||homeAt)frame=requestAnimationFrame(draw)
    if(reduce&&homeAt)return
    if(now-last<16 && !reduce)return
    if(!reduce)animateWorld(Math.min(.25,(now-last)/1000))
    last=now
    if(!reduce)stars.rotation.y=now*.00008
    renderer.render(scene,camera)
  }
  function restart(){
    cancelAnimationFrame(frame)
    if(visible&&!document.hidden)frame=requestAnimationFrame(draw)
  }
  function release(){
    released.copy(root.quaternion)
    homeAt=performance.now()+3000
    restart()
  }
  function down(e){
    if(!e.isPrimary||e.button!==0||drag)return
    homeAt=0
    blockClick=false
    const bounds=canvas.getBoundingClientRect()
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,bounds,previous:project(e,bounds,new T.Vector3())}
    canvas.setPointerCapture(e.pointerId)
  }
  function move(e){
    if(drag?.id!==e.pointerId)return
    if(!blockClick&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)return
    blockClick=true
    project(e,drag.bounds,point)
    delta.setFromUnitVectors(drag.previous,point)
    // Double the arc so a full swipe can reveal the rear of the bottle.
    delta.multiply(delta)
    drag.previous.copy(point)
    rotate()
  }
  function up(e){
    if(drag?.id!==e.pointerId)return
    drag=null
    release()
  }
  function click(e){
    if(blockClick&&e.detail!==0){
      e.stopPropagation()
      e.preventDefault()
    }
    blockClick=false
  }
  const axes={ArrowLeft:[0,-1,0],ArrowRight:[0,1,0],ArrowUp:[-1,0,0],ArrowDown:[1,0,0]}
  function key(e){
    if(drag||(!Object.hasOwn(axes,e.key)&&e.key!=='Home'))return
    e.preventDefault()
    if(e.key==='Home'){
      homeAt=0
      root.quaternion.identity()
      renderer.render(scene,camera)
      return
    }
    delta.setFromAxisAngle(point.fromArray(axes[e.key]),Math.PI/8)
    rotate()
    release()
  }
  const io=new IntersectionObserver(([e])=>{visible=e.isIntersecting;restart()})
  const ro=new ResizeObserver(resize)
  resize()
  ro.observe(canvas);io.observe(canvas)
  const events=[[canvas,'pointerdown',down],[canvas,'pointermove',move],[canvas,'pointerup',up],
    [canvas,'pointercancel',up],[canvas,'lostpointercapture',up],[button,'keydown',key],
    [button,'click',click],[document,'visibilitychange',restart]]
  for(const [el,k,fn] of events)el.addEventListener(k,fn)
  return {update,dispose(){
    cancelAnimationFrame(frame);io.disconnect();ro.disconnect()
    for(const [el,k,fn] of events)el.removeEventListener(k,fn)
    translation.dispose()
    scene.traverse(m=>{m.geometry?.dispose();m.material?.dispose()})
    renderer.dispose()
    delete canvas.dataset.ready
  }}
}
