import { useFrame, useThree } from '@react-three/fiber'
import { useEffect } from 'react'
import * as THREE from 'three'
import { world } from '../lib/world'
import { useApp } from '../lib/store'
import { spotCams } from '../data/playroom'

const eye = new THREE.Vector3(), target = new THREE.Vector3(), right = new THREE.Vector3(), tmp = new THREE.Vector3()
const damp = THREE.MathUtils.damp
const isoPos = new THREE.Vector3(), isoLook = new THREE.Vector3()
let isoFov = 24, lastMode = ''

const hfit = (fov, hf, aspect) => Math.min(86, Math.max(fov, THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(hf / 2)) / aspect))))

export default function CameraRig() {
  const gl = useThree((s) => s.gl)
  useEffect(() => {
    const move = (e) => { world.pointer.tx = (e.clientX / innerWidth) * 2 - 1; world.pointer.ty = 1 - (e.clientY / innerHeight) * 2 }
    const down = (e) => { world.tap.x = e.clientX / innerWidth; world.tap.y = e.clientY / innerHeight }
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerdown', down, { passive: true, capture: true })
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerdown', down, { capture: true }) }
  }, [gl])

  useFrame(({ camera, size, clock }, dt) => {
    const p = world.pointer, aspect = size.width / size.height, tall = aspect < 1
    p.x = damp(p.x, p.tx ?? 0, 3, dt); p.y = damp(p.y, p.ty ?? 0, 3, dt)
    const calm = useApp.getState().calm, t = clock.elapsedTime
    let fov = 45, sway = calm ? 0.03 : 0.12

    if (world.mode === 'home') {
      const c = world.rig, side = tall ? 0 : c.side
      eye.set(Math.sin(c.a) * c.r, c.y, Math.cos(c.a) * c.r)
      target.set(Math.sin(c.la + side) * c.lr, c.ly - (tall ? c.drop : 0), Math.cos(c.la + side) * c.lr)
      fov = hfit(c.fov, c.hf * (tall && world.t < 3.4 ? 1.22 : 1), aspect)
    } else if (world.mode === 'about') {
      const k = THREE.MathUtils.smootherstep(world.page, 0, 0.9), a = 0.3 + k * 2.4 + (calm ? 0 : t * 0.015)
      const r = THREE.MathUtils.lerp(0.02, 8.6, k), y = THREE.MathUtils.lerp(11.6, 3.4, k)
      eye.set(Math.sin(a) * r, y, Math.cos(a) * r)
      target.set(0, THREE.MathUtils.lerp(0, 2.9, k), 0)
      fov = hfit(52, 40, aspect)
    } else if (world.mode === 'playroom') {
      const s = spotCams[useApp.getState().spot ?? 'all'], k = world.mode === lastMode ? 3.2 : 1e3
      tmp.set(...s.look); if (tall && s !== spotCams.all) tmp.y -= s.dist * 0.07
      isoLook.x = damp(isoLook.x, tmp.x, k, dt); isoLook.y = damp(isoLook.y, tmp.y, k, dt); isoLook.z = damp(isoLook.z, tmp.z, k, dt)
      tmp.set(...s.dir).normalize().multiplyScalar(s.dist).add(isoLook)
      isoPos.x = damp(isoPos.x, tmp.x, k, dt); isoPos.y = damp(isoPos.y, tmp.y, k, dt); isoPos.z = damp(isoPos.z, tmp.z, k, dt)
      isoFov = damp(isoFov, s.fov, k, dt)
      eye.copy(isoPos); target.copy(isoLook); sway *= 3
      fov = hfit(isoFov, isoFov * (s === spotCams.all ? 1.12 : 1.05), aspect)
    } else {
      eye.set(0, 120, 12); target.set(0, 120, 0); fov = 55
    }
    lastMode = world.mode
    // lean in to the poster that was opened, and settle back from the opening push-in
    world.dive = damp(world.dive, useApp.getState().open && world.mode === 'home' ? 1 : 0, 2.6, dt)
    fov *= 1 - world.dive * 0.42
    if (world.mode === 'home' && world.t < 1) fov *= 1 + Math.pow(1 - world.intro, 3) * 0.35

    // a little parallax from the pointer
    right.subVectors(target, eye).cross(tmp.set(0, 1, 0))
    if (right.lengthSq() > 1e-6) { right.normalize(); eye.addScaledVector(right, p.x * sway) }
    eye.y += p.y * sway * 0.6
    camera.position.copy(eye)
    camera.lookAt(target)
    if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix() }
  })
  return null
}
