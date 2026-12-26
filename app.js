// Project a trefoil into a sequence of cross sections, with the closest rings drawn last.
const art = document.querySelector('.art')
const canvas = art.querySelector('canvas')
const ctx = canvas.getContext('2d')
const tau = 2 * Math.PI
function point(t) {
  const x = Math.sin(t) + 2 * Math.sin(2*t)
  const y = Math.cos(t) - 2 * Math.cos(2*t)
  const z = -Math.sin(3*t)
  const a = 0.38
  return [x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a),z]
}
const rings=[]
const compact = matchMedia("(max-width:760px)").matches
const count = compact ? 96 : 340
for(let i=0;i<count;i++){
  const t=tau*i/count
  const [x,y,z]=point(t)
  const [dx,dy,dz]=point(t+0.001).map((v,j)=>v-[x,y,z][j])
  rings.push({x,y,z, angle:Math.atan2(dy,dx), ratio:Math.abs(dz)/Math.hypot(dx,dy,dz)})
}
const bounds=['x','y'].map(k=>{
  const a=rings.map(p=>p[k])
  return (Math.max(...a)+Math.min(...a))/2
})
ctx.translate(500-126*bounds[0],450-126*bounds[1])
for(const {x,y,z,angle,ratio} of rings.sort((a,b)=>a.z-b.z)){
  const hue=193+13*x+6*y
  ctx.beginPath()
  ctx.ellipse(126*x,126*y,Math.max(0.4,87*ratio),87,angle,0,tau)
  ctx.fillStyle='hsl('+hue+' 70% 8%)'
  ctx.fill()
  ctx.lineWidth=compact ? 9 : 2.6
  ctx.strokeStyle='hsl('+hue+' 94% '+(51+z*22)+'%)'
  ctx.stroke()
}
if(matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches){
  art.addEventListener('pointermove',event=>{
    const box=art.getBoundingClientRect()
    const u=(event.clientX-box.left)/box.width-0.5
    const v=(event.clientY-box.top)/box.height-0.5
    canvas.style.transform='perspective(850px) rotateY('+u*26+'deg) rotateX('+(-v*26)+'deg)'
  })
  art.addEventListener('pointerleave',()=>canvas.style.transform='')
}

// Keep every item visible without JS and skip motion for keyboard focus.
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      const row = entry.target
      observer.unobserve(row)
      if (row.contains(document.activeElement)) continue
      const items = row.querySelectorAll('li, article, a')
      items.forEach((item, index) => {
        item.style.setProperty('--delay', (index * 42) + 'ms')
        item.classList.add('enter')
      })
    }
  }, {rootMargin:'0px 0px 24px 0px'})
  document.querySelectorAll('#projects .grid, .skill-row, .links').forEach(row => observer.observe(row))
}
