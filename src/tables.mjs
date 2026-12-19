// Tables use original strings (including the precision and boldface on slide 48).
const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const ell = 'PBGNet<sub>ℓ</sub>'
const pre = 'PBGNet<sub>pre</sub>'

// Scope column headers to distinguish the two error columns in each model group.
export function results({setups, scores}) {
  const groups = [setups[0][0],ell,setups[2][0],pre]
  const setupRows = setups.map(([name,...cells],i)=>{
    const prefix = i===3 ? '<tr class="stage"><th scope="row">'+pre+'</th><td colspan="5"></td></tr>' : ''
    return prefix+'<tr><th scope="row">'+(i===1 ? ell : name)+'</th>'+
      cells.map(c=>'<td>'+c+'</td>').join('')+'</tr>'
  })
  // Emphasis belongs to the source, independently of any ranking policy.
  const emphasis = [4,4,2,2,9,2]
  const rows = scores.map(([name,...cells],i)=>'<tr><th scope="row">'+name+'</th>'+
    cells.map((v,j)=>'<td>'+(emphasis[i]===j+1?'<strong>'+v+'</strong>':v)+'</td>').join('')+'</tr>')
  const labels = '<th scope="col">E<sub><i>S</i></sub></th><th scope="col">E<sub><i>T</i></sub></th>'
  const bound = '<th scope="col">Bound</th>'
  return '<div class="scroll" tabindex="0"><table id="setup"><thead><tr>'+
    ['Model name','Cost function','Train split','Valid split','Model selection','Prior'].map(s=>'<th scope="col">'+s+'</th>').join('')+
    '</tr></thead><tbody>'+setupRows.join('\n')+'</tbody></table></div>\n'+
    '<div class="scroll" tabindex="0"><table id="scores"><thead><tr><th rowspan="2" scope="col">Dataset</th>'+
    groups.map((model,i)=>'<th scope="colgroup" colspan="'+(i<2?2:3)+'">'+model+'</th>').join('')+
    '</tr><tr>'+labels.repeat(2)+(labels+bound).repeat(2)+'</tr></thead><tbody>'+rows.join('\n')+'</tbody></table></div>'
}

// Only links already printed in the bibliography are activated. Keep the final stop outside.
export function bibliography(groups) {
  return groups.map(({title,items},index)=>{
    const entries = items.map(s=>'<li>'+escape(s).replace(/(https?:\/\/\S+)\.(?=\s|$)/g,'<a href="$1">$1</a>.')+'</li>')
    return '<section class="unit bibliography" data-slide="'+(50+index)+'"><h2>'+title+'</h2><ul>'+
      entries.join('\n')+'</ul></section>'
  }).join('\n')
}
