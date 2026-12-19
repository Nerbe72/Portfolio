import { useEffect, useRef } from 'react'

// Play one short pass when the card is visible, and replay on hover or focus.
export default function PlayPreview({card, cover=false}) {
  const ref=useRef(null)
  useEffect(()=>{
    const video=ref.current
    if(!video)return
    const host=video.closest('.project-card, .cover-play')
    const reduce=window.matchMedia('(prefers-reduced-motion: reduce)')
    let visible=false
    function stop(){
      video.pause()
      video.removeAttribute('data-playing')
    }
    function play(){
      if(!visible || reduce.matches || document.hidden || !video.paused)return
      video.play().catch(()=>{})
    }
    function sync(){
      if(visible && !reduce.matches && !document.hidden)play()
      else stop()
    }
    const observer=new IntersectionObserver(([entry])=>{
      visible=entry.intersectionRatio>=.55
      sync()
    },{threshold:.55})
    observer.observe(video)
    host.addEventListener('mouseenter',play)
    host.addEventListener('focusin',play)
    reduce.addEventListener('change',sync)
    document.addEventListener('visibilitychange',sync)
    return ()=>{
      observer.disconnect()
      host.removeEventListener('mouseenter',play)
      host.removeEventListener('focusin',play)
      reduce.removeEventListener('change',sync)
      document.removeEventListener('visibilitychange',sync)
      stop()
    }
  },[card.preview])
  return <>
    <img src={card.thumbnail} alt="" loading={cover?'eager':'lazy'} />
    {card.preview && <video className="game-preview" ref={ref} src={card.preview}
      muted playsInline preload="none" aria-hidden="true"
      onPlaying={e=>e.currentTarget.setAttribute('data-playing','')}
      onEnded={e=>e.currentTarget.removeAttribute('data-playing')}
      onError={e=>e.currentTarget.removeAttribute('data-playing')}/>}
  </>
}
