const glyphs={
 book:'<path d="M12 6.4Q6 2.8 2 5v14q4-2 10 1 6-3 10-1V5Q18 2.8 12 6.4Zm0 0V20M5.5 9.2q1.7-.3 3.4.5m-3.4 3q1.7-.3 3.4.5M15 10l3.5-.8M15 13.4l3.5-.8"/>',
 listen:'<path d="M3 9h3l5-4v14l-5-4H3zM15 8.6c2.5 2 2.5 4.8 0 6.8M18 5.4c4.5 3.8 4.5 9.4 0 13.2"/>',
 stop:'<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/>',
 lens:'<circle cx="10.3" cy="10.3" r="6.8"/><path d="m15.2 15.2 5.5 5.5M7.5 9.4q.5-1.9 2.5-2.2"/>',
 close:'<path d="m5.7 5.7 12.6 12.6m0-12.6L5.7 18.3"/>',
 next:'<path d="m9 5 7 7-7 7"/>',prev:'<path d="m15 5-7 7 7 7"/>',
 list:'<rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><rect x="14" y="14" width="6" height="6" rx="1.5"/>',
 touch:'<path d="M8.5 13V6.8a1.8 1.8 0 1 1 3.6 0V11q1.7-2.4 3.4.3 2-1.3 3.1 1.2 2-.4 2.1 2.3-.1 3-2.4 6.4h-8L4.5 14c-1.2-1.5.8-3.2 2-2.2l2 1.2ZM4.5 5.5 3 5m3.7-2.3L6 1.5m8.1 1.7 1.2-1.1"/>',
 again:'<path d="M4 10a8.5 8.5 0 1 1 1.4 7M4 4v6h6"/>',
 minus:'<path d="M5 12h14"/>',plus:'<path d="M5 12h14M12 5v14"/>',
 open:'<path d="M13 4h7v7m0-7L9.5 14.5M9 5H5v14h14v-4"/>',
 point:'<path d="M19.4 9.6q0 4.6-7.4 12-7.4-7.4-7.4-12a7.4 7.4 0 1 1 14.8 0Z"/><circle cx="12" cy="9.4" r="2.6"/>',
 aim:'<circle cx="12" cy="12" r="7"/><path d="M12 2v6m0 8v6M2 12h6m8 0h6"/>',
 leaf:'<path d="M4 19 19 4M8 15C1 5 14 6 20 3c-1 6 .2 17-12 12Z"/>'
}
export function ico(key,size=22){
 return '<svg class="hbIcon" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+glyphs[key]+'</svg>'
}
export const crest='<svg class="hbSeal" width="44" height="44" viewBox="0 0 58 58" aria-hidden="true"><g fill="none" stroke="#ffd893"><circle cx="29" cy="29" r="27"/><circle cx="29" cy="29" r="24" stroke-width="2"/></g><g fill="#ffd893">'+Array.from({length:8},(_,i)=>'<path transform="rotate('+45*i+' 29 29)" d="M29 8q-9 8 0 14 9-6 0-14Z"/>').join('')+'</g><circle cx="29" cy="29" r="5" fill="#f18b57" stroke="#ffdd95" stroke-width="1.6"/></svg>'
