// Small line drawings share the same rounded brush and brass accents as the wheel.
const glyphs={
 jar:'<path d="M8 3h8l-1 3c0 3 5 4 5 9 0 3-3 5-5 6H9c-2-1-5-3-5-6 0-5 5-6 5-9z"/><path d="M5 12q7 3 14 0M4 15q8 3 16 0M8 6h8"/>',
 shop:'<path d="M3 10v10h18V10M8 20v-7h5v7M2 10l3-5h14l3 5M5 5l-1-2m15 2 1-2M4 10q2 4 5 0 3 4 6 0 3 4 5 0M16 14h2v2h-2z"/>',
 shelf:'<path d="M3 21V3h18v18M3 12h18M3 20h18M7 12Q5 10 7 8l1-2h2l1 2q2 2 0 4M14 8h5q0 4-2.5 4T14 8M7 16h9q0 4-4.5 4T7 16"/>',
 shape:'<path d="M8 4q4 1 8 0l-1 3c0 1 4 4 4 7 0 1.8-2 3.5-4 4H9c-2-.5-4-2.2-4-4 0-3 4-6 4-7zM7 10q5 2 10 0M3 20q8 2 18 0"/>',
 brush:'<path d="M10 12C16 3 21 1 22 2s-1 6-10 12zM10 12c-8-1-3 6-8 8 6 2 11 0 10-6M15 6l3 3"/>',
 fire:'<path d="M12 2c.6 6-6 6.8-4 12-2-1-3-3-3-4-5 17 21 14 14-1-.4 2-1.2 3-2.3 3C18 7 15 4 12 2z"/><path d="M12 21c-6-2-1-5 .5-7 0 3 5 5-.5 7"/>',
 undo:'<path d="M8 5 2 11l6 6M3 11h10q8 0 8 8"/>',
 redo:'<path d="m16 5 6 6-6 6m5-6H11q-8 0-8 8"/>',
 reset:'<path d="M4 10a8.7 8.7 0 1 1 1.5 8M3 4v7h7"/>',
 arrow:'<path d="M3 12h17m-6-6 6 6-6 6"/>',
 next:'<path d="m9 5 7 7-7 7"/>',prev:'<path d="m15 5-7 7 7 7"/>',
 close:'<path d="m5 5 14 14m0-14L5 19"/>',
 upDown:'<path d="M12 3v18M6 9l6-6 6 6M6 15l6 6 6-6"/>',
 side:'<path d="M3 12h18M9 6l-6 6 6 6m6-12 6 6-6 6"/>',
 turn:'<path d="M15 6c5 1 7 3 7 6s-6 6-11 6c-5 0-9-2-9-5M9 10 4 6l5-4M4 6h7"/><circle cx="12" cy="12" r="2" fill="currentColor"/>',
 back:'<path d="m10 5-7 7 7 7m-7-7h18"/>',
 pause:'<path d="M8 5v14M16 5v14" stroke-width="4"/>',
 finger:'<path d="M8 9V5a2 2 0 0 1 4 0v6c1-2 3-2 4 0 1-1 3-1 3.5 1 3-1 2 5 0 8H9l-5-6c-1-2 1-4 4-1z"/><path d="M4 5c0-2 1-3 2-4M14 1c1 1 2 2 2 4"/>',
 palm:'<path d="M6 13V6a1.6 1.6 0 0 1 3 0v4-6a1.65 1.65 0 0 1 3.3 0v6-5a1.6 1.6 0 0 1 3.2 0v6-3a1.7 1.7 0 0 1 3.4 0v6q0 5-3 7H9q-2-2-6-7c-1-3 1-4 3-1z"/>',
 smooth:'<path d="M3 19c9 0 12-9 14-14M4 14C7 3 13 3 21 3c0 10-2 16-12 16M3 22h18M13 10l1-5M10 14l6-1"/>',
 flower:'<path d="M10 8C6 0 18 0 14 8c6-7 12 4 3 4 9 0 3 11-3 4 4 8-8 8-4 0-6 7-12-4-3-4-9 0-3-11 3-4Z"/><circle cx="12" cy="12" r="2"/>',
 ring:'<ellipse cx="12" cy="9" rx="10" ry="4"/><path d="M2 9v6c0 6 20 6 20 0V9"/>',
 rub:'<path d="M9 20 3 14 15 2l7 7-11 11M7 10l7 7M9 20h12"/>',
 base:'<path d="M5 3l8 8m-9 1 8-8 8 8-9 9c-2 1-9-7-7-9Zm0 1h15M20 15c-4 6 4 6 0 0Z"/>',
 info:'<path d="M7 8q0-5 5-5c5 0 7 6 2 9-2 1-2 2-2 3"/><circle cx="12" cy="20" r="1" fill="currentColor"/>',
 audio:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14"/>',
 mute:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6"/>',
 check:'<path d="m4 12 5 6L21 5"/>',
 copy:'<rect x="8" y="8" width="13" height="13" rx="3"/><path d="M4 16H3V3h13v1M11 14h7m-3-3v7"/>',
 plus:'<path d="M4 12h16M12 4v16"/>',
 trash:'<path d="M3 6h18M6 6l1 15h10l1-15M10 10v7M14 10v7M9 6V3h6v3"/>',
 compare:'<path d="M2 20h20M4 20V8h6v12m4 0V4h6v16M7 12h2m8-4h2"/>',
 favorite:'<path d="M12 20C-7 9 6 0 12 8c6-8 19 1 0 12Z" fill="currentColor"/>',
 rotate:'<path d="M8 7C3 8 2 10 2 12c0 4 4 6 10 6s10-2 10-6c0-2-2-4-6-5M13 14l-4 4 4 4"/><path d="M12 2v8"/>',
 eye:'<path d="M2 12q10-15 20 0-10 15-20 0Z"/><circle cx="12" cy="12" r="3"/>'
}
export const glyph=key=>'<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.82" stroke-linecap="round" stroke-linejoin="round">'+(glyphs[key]||'')+'</svg>'
export function drawIcons(root=document){
 for(const el of root.querySelectorAll('[data-icon]')){el.insertAdjacentHTML('afterbegin',glyph(el.dataset.icon));delete el.dataset.icon}
}
