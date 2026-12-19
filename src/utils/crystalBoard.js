import * as T from 'three'

export function createCrystals(room,gold){
  const board=new T.Group()
  room.add(board)
  board.rotation.set(.12,-.22,.07)
  const add=(geo,mat,x,y,z)=>{
    const mesh=new T.Mesh(geo,mat)
    mesh.position.set(x,y,z)
    board.add(mesh)
    return mesh
  }
  const colors=[0xff327e,0x34defc,0x8e4aff,0xffae20,0x16eb98]
  const materials=colors.map(color=>new T.MeshStandardMaterial({
    color,emissive:color,emissiveIntensity:.28,metalness:.18,roughness:.21,flatShading:true
  }))
  const gems=[
    new T.OctahedronGeometry(.224),
    new T.DodecahedronGeometry(.185),
    new T.IcosahedronGeometry(.193),
    new T.OctahedronGeometry(.194),
    new T.CylinderGeometry(.129,.15,.275,6)
  ]
  const glass=new T.MeshStandardMaterial({color:0x201339,roughness:.43})
  add(new T.BoxGeometry(1.87,1.87,.105),glass,0,-.04,-.11)
  for(const side of [-1,1]){
    add(new T.BoxGeometry(.035,1.91,.14),gold,side*.94,-.04,-.11)
    add(new T.BoxGeometry(1.91,.035,.14),gold,0,side*.94-.04,-.11)
  }
  const grid=[[1,0,4,3],[0,2,0,1],[1,3,4,2],[1,4,2,0]]
  const pitch=.46
  const height=row=>(row-1.5)*pitch-.04
  const pieces=[]
  // Swap the second column, then collapse the pink row to join three blue gems.
  grid.forEach((line,row)=>line.forEach((id,col)=>{
    const gem=add(gems[id],materials[id],(col-1.5)*pitch,height(row),.105)
    pieces.push({gem,col,row,id})
  }))
  const bursts=[0xff84b5,0x72faff].map(color=>{
    const mat=new T.MeshBasicMaterial({color})
    return Array.from({length:24},()=>add(new T.OctahedronGeometry(.043),mat,0,0,0))
  })
  const smooth=(t,a,b)=>T.MathUtils.smoothstep(t,a,b)
  return time=>{
    const t=time%5
    const swap=smooth(t,.55,1.16)
    const fall1=smooth(t,1.82,2.36)
    const refill=smooth(t,3.18,4.24)
    pieces.forEach(({gem,col,row,id})=>{
      const moving=col===1 && row<2
      const rank=moving?1-row:row
      const pink=rank===1 && col<3
      const blue=col===0 && !pink
      const pop=t-(pink?1.55:2.78)
      let y=row
      if(moving)y+=(rank-row)*swap
      if(col<3 && rank>1)y-=fall1
      const returning=t>=3.1 && (blue || pink || moving || (rank>1 && col<3))
      if(returning)y=row+.42*(1-refill)
      gem.position.y=height(y)
      gem.position.z=.105+(moving?.37*Math.sin(swap*Math.PI)*(row?1:0):0)
      gem.rotation.y=time*Math.PI*.4+id
      gem.rotation.z=id===3?Math.PI/4:0
      let scale=pink||blue?1+.17*smooth(pop,-.26,0)-1.17*smooth(pop,0,.18):1
      if(!pink && !blue && col<3)scale*=1-smooth(t,2.87,3.1)
      if(returning)scale=refill
      gem.visible=scale>.001
      gem.scale.setScalar(scale)
    })
    bursts.forEach((group,i)=>{
      const u=(t-1.57-i*1.23)/.65
      group.forEach((s,j)=>{
        s.visible=u>=0 && u<1
        if(!s.visible)return
        s.position.set(((i?0:j%3)-1.5)*pitch+.38*u*Math.cos(j*2.4),height(i?j%3:1)+u*(.32+.43*Math.sin(j*2.4)),.25+u*.59)
        s.scale.setScalar(1-u)
      })
    })
    return t
  }
}
