'use strict'
const glyphs={
 pin:'M12 22S4 15 4 10a8 8 0 0 1 16 0c0 5-8 12-8 12z M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 15l6 6',
 logo:'M3 11h18a9 9 0 0 1-18 0zM8 21h8M5 8l12-6M11 8l9-4',
 heart:'M12 21S2 15 2 8.5C2 3 9 1 12 6c3-5 10-3 10 2.5C22 15 12 21 12 21Z',
 book:'M4 3h15v18H4z M8 3v18 M12 8h4m-4 4h3',
 rows:'M5 4h14v16H5zM9 8h6m-6 4h6m-6 4h4',
 tune:'M3 7h6m4 0h8M3 17h10m4 0h4M9 4v6h4V4zM13 14v6h4v-6z',
 x:'M6 6l12 12M6 18 18 6', right:'M9 5l7 7-7 7',
 link:'M8 5H4v15h15v-5M11 13 21 3M13 3h8v8',
 check:'M4 12l5 5L20 6',more:'M10 4H4v16h6z M14 4h6v16h-6z',
 info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v6M12 7v.5'
}
function ico(id,n=20,filled=false){
 return `<svg aria-hidden="true" width="${n}" height="${n}" viewBox="0 0 24 24" fill="${filled?'currentColor':'none'}" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${glyphs[id]}"/></svg>`
}
// Category illustrations, not photographs of the dishes.
function illustration(d){
 const i=['米饭','粉面','点心','热菜'].indexOf(d.category)
 const background=['#f5e3bc','#f5dbcb','#dcead7','#ffe4ca'][i]
 const bowl=`<ellipse cx="48" cy="73" rx="32" ry="6" fill="#493d2120"/>
 <path d="M13 42Q17 76 48 76T83 42" fill="${['#c64a31','#32555a','#ae632d','#d79e34'][i]}"/>
 <ellipse cx="48" cy="42" rx="35" ry="20" fill="#fffaf0"/>
 <ellipse cx="48" cy="42" rx="32" ry="17" fill="${['#fff6d9','#cf6c2d','#f7cf85','#983d20'][i]}"/>`
 const toppings=[
  '<path d="M18 39Q27 25 44 27Q40 43 65 53Q51 63 31 55T18 39" fill="#e9a12d"/><g stroke="#c9552a" stroke-width="7" fill="none" stroke-linecap="round"><path d="M32 48q-13-7-1-12t6 4M57 48q-11 0-9-10t9-1"/></g><circle cx="64" cy="35" r="10" fill="#fffdfa"/><circle cx="65" cy="35" r="6" fill="#ffbd26"/>',
  '<g fill="none" stroke="#ffd775" stroke-width="3" stroke-linecap="round"><path d="M20 42q9-12 25 1t28-3M23 47q7-10 20 0t27 0M25 36q10-7 24 3t18-8M42 37Q53 39 52 19M47 37Q57 40 57 17M51 40Q62 40 62 16"/></g><path d="M42 18L82 6M42 21L85 13" stroke="#6f432c" stroke-width="3"/><ellipse cx="32" cy="33" rx="10" ry="8" fill="#fff6db"/><circle cx="32" cy="33" r="5" fill="#ffb432"/>',
  '<g fill="#fffaeb" stroke="#d6a55e" stroke-width="1.6"><path d="M19 40q-1-11 13-16 14 6 13 16-12 11-26 0M46 34q0-8 12-15 15 7 14 16-10 12-26-1M38 50q0-9 13-16 15 7 13 17-13 9-26-1"/></g><path stroke="#cca360" fill="none" d="M30 25l-4 10m7-10 3 8M51 35l-4 9m7-8 3 8m1-23-4 9m6-9 4 8"/>',
  '<g fill="#df7734" stroke="#ffac55" stroke-width="2"><path d="M23 35l12-5 6 10-13 5zM45 31l13-3 6 9-15 4zM40 47l17-4 2 10-12 3zM62 44l10-7 3 9-9 4z"/></g><path d="M25 46q4 12 15 5-9 1-15-5M54 35q16 5 14-8-5 8-14 8" fill="#ee3527"/>'
 ][i]
 const salt=Array.from(d.id).reduce((a,c)=>a+c.charCodeAt(0),0)
 const leaves=Array.from({length:7},(_,j)=>`<rect x="${24+(salt+17*j)%44}" y="${34+(salt+7*j)%17}" width="5" height="3" rx="1" fill="${j%2?'#476b38':'#76a14c'}"/>`).join('')
 return `<svg class="art" aria-hidden="true" viewBox="0 0 96 92"><rect width="96" height="92" rx="16" fill="${background}"/>${bowl}${toppings}${i!==2?leaves:''}</svg>`
}
