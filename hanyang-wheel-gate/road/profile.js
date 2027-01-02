// The automatic walk uses the exact same draw path as free movement.
// A hardware label never turns the lightweight mode on by itself.
const browser=typeof window!=='undefined'
const runner=browser&&location.pathname==='/road/measure.html'&&window.__route7===true
export const fifth=browser&&(runner||location.pathname==='/road/'||location.pathname==='/road/index.html')
export const sixth=fifth
export const light=fifth&&window.__roadMode==='i9'
