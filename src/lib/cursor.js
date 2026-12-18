// Anything in the 3D world that can be tapped tells the pointer what it does.
export const point = (label = '') => { document.body.style.cursor = 'pointer'; document.body.dataset.cue = label }
export const unpoint = () => { document.body.style.cursor = ''; document.body.dataset.cue = '' }
