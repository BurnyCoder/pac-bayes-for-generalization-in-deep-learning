// Build the document once. A browser only needs HTML, CSS and the local fonts and figures.
import { readFileSync, writeFileSync, copyFileSync, mkdirSync, readdirSync } from 'node:fs'
import katex from 'katex'
import { bibliography, results } from './tables.mjs'

const read = file => readFileSync(file, 'utf8')
const source = JSON.parse(read('tmp/extracted.json'))

// Keep all resources relative to the project path. No scripts or fonts from external CDNs.
function fonts() {
  const dist = 'node_modules/katex/dist/'
  const target = 'docs/vendor/'
  mkdirSync(target+'fonts', {recursive:true})
  const css = read(dist+'katex.min.css').replace(/,url\(fonts\/[^)]+\.(?:woff|ttf)\) format\("[^"]+"\)/g, '')
  writeFileSync(target+'katex.css', css)
  for (const name of readdirSync(dist+'fonts').filter(n=>n.endsWith('.woff2')))
    copyFileSync(dist+'fonts/'+name,target+'fonts/'+name)
  copyFileSync('node_modules/katex/LICENSE',target+'katex-LICENSE.txt')
  for (const font of ['newsreader','dm-sans']) {
    const dir = 'node_modules/@fontsource-variable/'+font+'/'
    for (const style of ['normal','italic']) {
      const file = font+'-latin-standard-'+style+'.woff2'
      copyFileSync(dir+'files/'+file, target+'fonts/'+file)
    }
    copyFileSync(dir+'LICENSE',target+font+'-LICENSE.txt')
  }
}

// A new local macro scope for each expression prevents notation leaking across proofs.
// https://katex.org/docs/api and https://katex.org/docs/options
function math(_, fence, tex) {
  const displayMode = fence === '$$'
  const raw = tex.trim().replaceAll('&amp;', '&').replaceAll('&lt;', '<').replaceAll('&gt;', '>')
  let html = katex.renderToString(raw, {
    displayMode, output:'htmlAndMathml', throwOnError:true, strict:'error',
    macros:{
      '\\rin':'R_{\\mathrm{in}}', '\\rout':'R_{\\mathrm{out}}',
      '\\HH':'\\mathcal{H}', '\\XX':'\\mathcal{X}',
      '\\YY':'\\mathcal{Y}', '\\ZZ':'\\mathcal{Z}',
      '\\KL':'\\mathrm{KL}', '\\Prb':'\\mathbb{P}', '\\EE':'\\mathbb{E}',
      '\\RR':'\\mathbb{R}', '\\dd':'\\mathrm{d}',
      '\\MQ':'\\mathcal{M}_q', '\\divp':'D_{\\phi_p-1}(Q,P)',
      '\\sgn':'\\operatorname{sgn}', '\\erf':'\\operatorname{erf}',
      '\\bw':'\\mathbf{w}', '\\bx':'\\mathbf{x}',
      '\\bW':'\\mathbf{W}', '\\bs':'\\mathbf{s}',
      '\\bV':'\\mathbf{V}', '\\bv':'\\mathbf{v}'
    }
  })
  // KaTeX 0.19 emits a plain 1 for the slide 44 indicator. Keep the double-struck
  // MathML and TeX intact, and use the matching Unicode glyph in the visual span.
  if (raw.includes('\\mathbb{1}')) {
    html = html.replace('<span class="mord">1</span><span class="mopen">[', '<span class="mord indicator">𝟙</span><span class="mopen">[')
  }
  return displayMode ? '<div class="equation" tabindex="0">'+html+'</div>' : html
}

// Insert the actual PDF assets with their intrinsic size, without new captions.
function figure(_, name, alt) {
  const [w,h] = source.figures[name]
  return '<img src="figures/'+name+'.png" alt="'+alt+'" width="'+w+'" height="'+h+'">'
}

fonts()
const chapters = ['primer','bounds','networks'].map(name=>read('src/'+name+'.html')).join('\n')
const document = read('src/page.html')
  .replace('<!-- chapters -->',()=>chapters)
  .replace('<!-- results -->',()=>results(source))
  .replace('<!-- bibliography -->',()=>bibliography(source.references))
  .replace(/\{\{([a-z-]+)\|([^}]+)\}\}/g,figure)
  .replace(/(\${1,2})([^$]+?)\1/g,math)
if (document.includes('$') || /\{\{[a-z-]+\|/.test(document)) throw Error('Unresolved source markup')
writeFileSync('docs/index.html',document)
writeFileSync('docs/.nojekyll','')
console.log('Typeset', document.match(/<math /g).length, 'expressions.')
