// The text, links and equations work without scripts. Indicate the current part as it scrolls.
const links = [...document.querySelectorAll('nav a:not(:last-child)')]
const targets = links.map(a => document.querySelector(a.hash))
let current = -1
function highlight() {
  const index = Math.max(0, targets.findLastIndex(section => section.getBoundingClientRect().top <= 90))
  if (index === current) return
  links[current]?.removeAttribute('aria-current')
  links[index].setAttribute('aria-current', 'location')
  current = index
}
document.addEventListener('scroll', highlight, {passive:true})
highlight()

// Only scrollable expressions need keyboard stops. The font load can change their width.
function fit() {
  for (const el of document.querySelectorAll('.equation,.scroll')) {
    if (el.scrollWidth > el.clientWidth + 1) el.tabIndex = 0
    else el.removeAttribute('tabindex')
  }
  highlight()
}
window.addEventListener('resize', fit)
document.fonts.ready.then(fit)
