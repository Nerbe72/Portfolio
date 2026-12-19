export function dispatchScentMood(tintA, tintB) {
  window.dispatchEvent(new CustomEvent('scent:mood', { detail: { tintA, tintB } }))
}

export function dispatchScentIntensity(mode) {
  window.dispatchEvent(new CustomEvent('scent:intensity', { detail: { mode } }))
}

export function dispatchScentSpritz() {
  window.dispatchEvent(new CustomEvent('scent:spritz'))
}

export function dispatchScentBlend(blend) {
  window.dispatchEvent(new CustomEvent('scent:blend', { detail: blend }))
}

