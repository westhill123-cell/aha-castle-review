// Small symbols paired with the verbs. No device fonts or image requests.
const view={
 air0:'<path d="M8 20H32M14 27H25" stroke="#48938e"/><circle cx="22" cy="12" r="4" fill="#ffcd57" stroke="none"/>',
 air1:'<path d="M4 16H24C34 15 30 5 23 8M9 23H29C39 23 35 34 28 31M5 29H15" />',
 air2:'<path d="M6 9H20Q27 8 25 4M2 16H30C37 16 37 8 31 8M11 23H29C37 23 37 33 29 33M5 30H20" /><path d="M3 20H6" stroke="#d07a29"/>',
 follow:'<path fill="#d63b23" stroke="#f3bb56" d="M20 3L35 15L20 31L5 15Z"/><path d="M20 3V31M6 15H35M20 31Q20 37 10 37" stroke="#fff0b6" stroke-width="2.1"/>',
 aloft:'<path fill="#f8efba" stroke-width="2.4" d="M2 30L12 18 20 24L26 14 38 30Z"/><circle cx="12" cy="10" r="5" stroke="none" fill="#ffad24"/><path stroke="#287867" d="M8 32H32"/>',
 reel:'<path stroke-width="2.4" d="M10 35L17 25L23 23 26 17M5 35H36"/><path fill="#e86729" stroke="#ffdf9e" d="M26 2L35 10L26 19L16 10Z"/>',
 spool:'<circle cx="20" cy="20" r="14" stroke="#fff0cd" fill="#984420"/><path d="M20 4V36M4 20H36M9 9L31 31M31 9L9 31" stroke="#f4b351"/><circle cx="20" cy="20" r="5" fill="#532719" stroke="#fff0ca"/>'
}
export const fitLabel=key=>'<svg width="32" height="32" viewBox="0 0 40 40" stroke="currentColor" fill="none" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+view[key]+'</svg>'
