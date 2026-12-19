import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export function createDiceBoard(room, gold, dark) {
  const board = new T.Group()
  room.add(board)
  board.rotation.set(.32, -.49, 0)
  board.position.y = -.32
  const ivory = new T.MeshStandardMaterial({color:0xffebc6, roughness:.4})
  const blue = new T.MeshBasicMaterial({color:0x479fff})
  const pip = new T.MeshBasicMaterial({color:0x124ac8})
  const add = (parent, geo, mat, x=0, y=0, z=0) => {
    const obj = new T.Mesh(geo, mat)
    obj.position.set(x,y,z)
    parent.add(obj)
    return obj
  }
  const size = .615, half = size/2
  const tiles = []
  const slab = new RoundedBoxGeometry(.59,.118,.59,1,.028)
  const trim = new T.BoxGeometry(.57,.03,.57)
  for(let z=-1;z<=1;z++) for(let x=-1;x<=1;x++){
    const tile = new T.Group()
    board.add(tile)
    tile.position.set(x*size,0,z*size)
    add(tile,slab,(x+z)%2 ? dark : ivory,0,-.059)
    add(tile,trim,gold,0,-.125)
    const marker = add(tile,new T.BoxGeometry(.54,.009,.54),blue,0,.003)
    tiles.push({tile,marker})
  }
  const die = new T.Group()
  board.add(die)
  add(die,new RoundedBoxGeometry(size,size,size,3,.07),gold)
  const panel = new RoundedBoxGeometry(.508,.508,.028,2,.014)
  const dot = new T.CircleGeometry(.051,16)
  const pips=[[],[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]]
  const faces = []
  for(const [value,rx,ry] of [[4,0,0],[3,0,Math.PI],[1,0,Math.PI/2],[6,0,-Math.PI/2],[2,-Math.PI/2,0],[5,Math.PI/2,0]]){
    const face=new T.Group()
    face.rotation.set(rx,ry,0)
    die.add(face)
    faces.push({value,normal:new T.Vector3(0,0,1).applyQuaternion(face.quaternion)})
    add(face,panel,ivory,0,0,half-.012)
    for(const n of pips[value])add(face,dot,pip,(n%3-1)*.152,(Math.floor(n/3)-1)*.152,half+.004)
  }
  const shards=Array.from({length:13},(_,i)=>{
    const a=i*2.4
    const shard=add(room,new T.OctahedronGeometry(.058+i%3*.022),[gold,blue,ivory][i%3],1.17*Math.cos(a),0,1.17*Math.sin(a))
    shard.scale.y=1.6
    return shard
  })

  // Cache full turns until the die returns to its original orientation.
  const path=[0,1,2,5,8,7,6,3]
  const turns=[]
  const orientation=new T.Quaternion()
  do {
    path.forEach((from,i)=>{
      const to=path[(i+1)%path.length]
      const centre=tiles[from].tile.position.clone()
      const direction=tiles[to].tile.position.clone().sub(centre).normalize()
      const axis=new T.Vector3(direction.z,0,-direction.x)
      const pivot=centre.addScaledVector(direction,half)
      const offset=direction.multiplyScalar(-half)
      offset.y=half
      const top=faces.find(f=>f.normal.clone().applyQuaternion(orientation).y>.99)
      turns.push({from,to,axis,pivot,offset,rotation:orientation.clone(),value:top.value})
      orientation.premultiply(new T.Quaternion().setFromAxisAngle(axis,Math.PI/2)).normalize()
    })
  } while(Math.abs(orientation.w)<.999)
  const turn=new T.Quaternion()
  const impact=new T.Vector3()
  const wave=new T.Vector3()
  return (t)=>{
    const step=t/1.12
    const phase=step%1
    const {from,to,axis,pivot,offset,rotation,value}=turns[Math.floor(step)%turns.length]
    const roll=T.MathUtils.smoothstep(phase,.43,1)
    turn.setFromAxisAngle(axis,roll*Math.PI/2)
    const dip=.078*Math.sin(Math.PI*Math.min(1,phase/.21))
    tiles.forEach(({tile,marker},i)=>{
      tile.position.y=i===from ? -dip : 0
      marker.visible=i===to && phase<.86
      marker.scale.setScalar(.85+.12*Math.sin(phase*9))
    })
    die.quaternion.copy(turn).multiply(rotation)
    die.position.copy(offset).applyQuaternion(turn).add(pivot)
    die.position.y-=dip
    shards.forEach((s,i)=>{
      s.position.y=-.48+(i%5)*.21+.08*Math.sin(t*1.4+i)
      s.rotation.set(i+t*.5,t+i,i*.8)
    })
    impact.copy(tiles[from].tile.position).applyQuaternion(board.quaternion).add(board.position)
    return wave.set(impact.x,phase,Math.floor(step)%3===0 ? value : 0)
  }
}
