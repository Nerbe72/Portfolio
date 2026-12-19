import {useEffect, useRef, useState} from 'react'
import './DiceStudy.css'

const assets = import.meta.env.BASE_URL+'dice-study/'
const cells = Array.from({length:20},(_,i)=>i)
const start = {cell:13, faces:[5,3,1]}
const limit = 2
const row = i=>Math.floor(i/4)
const col = i=>i%4
const directions = {ArrowUp:-4,ArrowDown:4,ArrowLeft:-1,ArrowRight:1}

// ControllerDice maps the stage X axis upwards and Y to the right.
function roll({cell,faces:[top,right,bottom]},next){
  if(!cells.includes(next) || Math.abs(row(next)-row(cell))+Math.abs(col(next)-col(cell))!==1)return
  const faces = {
    [-4]:[right,7-top,bottom],
    4:[7-right,top,bottom],
    [-1]:[7-bottom,right,top],
    1:[bottom,right,7-top],
  }
  return {cell:next,faces:faces[next-cell]}
}

function extend(path,target){
  const last=path.at(-1).cell
  if(row(last)!==row(target) && col(last)!==col(target))return path
  const step=Math.sign(target-last)*(row(last)===row(target)?1:4)
  // Fast swipes can skip pointer events between tiles.
  while(path.length<=limit && path.at(-1).cell!==target){
    const next=path.at(-1).cell+step
    if(path.some(p=>p.cell===next))break
    const moved=roll(path.at(-1),next)
    if(!moved)break
    path=[...path,moved]
  }
  return path
}

function point(cell,enemy=false){
  const x=4-row(cell), y=col(cell)
  return [(enemy?375:181)+36*(y-x), (enemy?213:309)-15.48*(x+y)]
}

// Unity sprite rects in the original Dice.png atlas, converted to top-left coordinates.
const frames=['30 17 100 99','143 17 96 99','255 17 103 101','376 20 100 99']
function Field({piece, next, progress}){
  const [x,y]=point(piece.cell)
  const [tx,ty]=next?point(next.cell):[x,y]
  const delta=next?.cell-piece.cell
  const phase=progress*1000/5.9
  const k=phase<17||phase>=133?0:phase<67?1:phase<117?2:3
  const frame=k && (delta===1||delta===-4)?4-k:k
  const [ex,ey]=point(9,true)
  const sprite=(index,flip=false)=><svg x="-36" y="-71" width="72" height="72" viewBox={frames[index]} overflow="hidden" transform={flip?'scale(-1 1)':undefined}>
    <image href={assets+'Dice.png'} width="512" height="128"/>
  </svg>
  return <svg className="dk-field" viewBox="-12 -6 544 350" role="img" aria-label={'아군 윗면 '+piece.faces[0]+' · 적 윗면 2, 왼쪽 1, 오른쪽 3'}>
    <image href={assets+'Pixel_13.png'} x="-12" y="-6" width="544" height="350" preserveAspectRatio="xMidYMid slice"/>
    <rect x="-12" y="-6" width="544" height="350" fill="#20180f" opacity=".17"/>
    {[true,false].map(enemy=>cells.map(i=>{
      const [u,v]=point(i,enemy)
      return <svg key={i} x={u-36} y={v-29} width="72" height="31" viewBox={enemy?'16 48 86 37':'16 6 86 37'} overflow="hidden">
        <image href={assets+'Plate.png'} width="200" height="96"/>
      </svg>
    }))}
    <g transform={'translate('+ex+' '+ey+')'} fill="#b62d24">
      {sprite(0)}
      <text y="-48">2</text><text x="-17" y="-3">1</text><text x="17" y="-3">3</text>
    </g>
    <g transform={'translate('+(x+(tx-x)*progress)+' '+(y+(ty-y)*progress)+')'}>
      {sprite(frame,k>0 && Math.abs(delta)===1)}
      <text y="-48" fill="#008d88">{piece.faces[0]}</text>
    </g>
  </svg>
}

export default function DiceStudy(){
  const [piece,setPiece]=useState(start)
  const [path,setPath]=useState([])
  const [elapsed,setElapsed]=useState(null)
  const pointer=useRef(null)
  const moving=elapsed!==null
  const end=path.at(-1)
  const count=Math.max(0,path.length-1)
  const index=Math.floor(elapsed??0)
  const current=moving?path[index]:piece

  useEffect(()=>{
    if(!moving)return
    let frame
    const began=performance.now()
    const tick=now=>{
      const t=Math.max(0,now-began)*.0059
      if(t>=count){
        setPiece(end)
        setPath([])
        setElapsed(null)
      }else{
        setElapsed(t)
        frame=requestAnimationFrame(tick)
      }
    }
    frame=requestAnimationFrame(tick)
    return ()=>cancelAnimationFrame(frame)
  },[moving,count,end])

  function confirm(){
    if(!count||moving)return
    pointer.current=null
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){
      setPiece(end)
      setPath([])
    }else setElapsed(0)
  }
  function touchAction(e,action){
    if(e.pointerType!=='touch'||!e.isPrimary)return
    const {left,right,top,bottom}=e.currentTarget.getBoundingClientRect()
    if(e.clientX>=left && e.clientX<=right && e.clientY>=top && e.clientY<=bottom)action()
  }
  function reset(){
    pointer.current=null
    setPath([])
  }
  function down(e){
    if(moving||!e.isPrimary||e.button!==0)return
    const button=e.target.closest('button')
    if(Number(button?.dataset.cell)!==piece.cell)return
    e.currentTarget.setPointerCapture(e.pointerId)
    pointer.current=e.pointerId
    setPath([piece])
  }
  function drag(e){
    if(pointer.current!==e.pointerId||moving)return
    const rect=e.currentTarget.getBoundingClientRect()
    const x=Math.floor((e.clientX-rect.left)*4/rect.width)
    const y=Math.floor((e.clientY-rect.top)*5/rect.height)
    if(x>=0 && x<4 && y>=0 && y<5)setPath(prev=>extend(prev,y*4+x))
  }
  function release(e){
    if(pointer.current!==e.pointerId)return
    if(e.type==='pointerup')drag(e)
    pointer.current=null
  }
  function key(e){
    if(moving || pointer.current!==null)return
    if(e.key==='Escape')reset()
    else if(e.key==='Enter' || e.key===' '){
      if(count)confirm()
      else setPath([piece])
    }else if(Object.hasOwn(directions,e.key)){
      const from=end??piece
      const next=from.cell+directions[e.key]
      if(roll(from,next))setPath(extend(end?path:[piece],next))
    }else return
    e.preventDefault()
  }

  return <section className="study dk-study" aria-label="Dice Knight 이동 턴">
    <small>Dice Knight · 이동 턴 체험</small>
    <p>흰 테두리 칸에서 시작해 상하좌우로 두 칸까지 드래그하세요. OK를 누르면 주사위가 굴러갑니다.</p>
    <div className="dk-stage">
      <Field piece={current} next={moving?path[index+1]:null} progress={moving?elapsed-index:0}/>
      <div className="dk-controls">
        <div className="dk-grid" onPointerDown={down} onPointerMove={drag} onPointerUp={release}
          onPointerCancel={release} onLostPointerCapture={release} onKeyDown={key}
          onContextMenu={e=>e.preventDefault()}>
          {cells.map(i=>{
            const order=path.findIndex(step=>step.cell===i)
            const number=end && (i===end.cell?end:roll(end,i))?.faces[0]
            const origin=i===piece.cell
            return <button key={i} type="button" data-cell={i}
              className={origin?'dk-origin':order>0?'dk-step-'+order:''}
              aria-label={origin?'주사위 선택 · 방향키로 경로 지정, Enter로 이동':(row(i)+1)+'행 '+(col(i)+1)+'열 '+(number??'')}
              tabIndex={origin?0:-1} disabled={moving}
              onClick={e=>{if(!e.detail&&origin)setPath([piece])}}>
              {number}
            </button>
          })}
        </div>
        <div className="dk-actions">
          <button disabled={moving} onPointerUp={e=>touchAction(e,reset)} onClick={reset}>Reset</button>
          <button disabled={!count||moving} onPointerUp={e=>touchAction(e,confirm)} onClick={confirm}>OK</button>
        </div>
      </div>
    </div>
    <p aria-live="polite">이동 {count} / {limit}칸 · 현재 윗면 {current.faces[0]}{count>0 && !moving?' → 도착 윗면 '+end.faces[0]:''}</p>
  </section>
}
