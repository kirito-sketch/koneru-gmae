// Helpers accept a Three.js scene returned by GLTFLoader. Store rest poses once.
// This module has no import side effects, event listeners, or animation loop.
export function makeControls(scene, name) {
  const rule = {
    sluice: ['Gate', 'position', 'y', 0.57],
    elbow: ['Rotor', 'rotation', 'y', Math.PI * 0.5],
    wheel: ['Wheel', 'rotation', 'y', Math.PI * 2],
    mirror: ['Mirror', 'rotation', 'x', Math.PI / 8],
    well: ['Bucket', 'position', 'y', -0.55]
  }[name]
  if (!rule) throw new RangeError('No moving part defined for ' + name)
  const [node, property, axis, distance] = rule
  const part = scene.getObjectByName(node)
  if (!part) throw new Error('Missing part ' + node)
  const rest = part[property][axis]
  return function setPose(value) {
    if (!Number.isFinite(value)) throw new RangeError('Pose must be a finite number')
    // Elbow accepts continuous quarter-turns for interpolation. Mirror accepts -1 to 1.
    const t = name === 'elbow' ? value : Math.min(1, Math.max(name === 'mirror' ? -1 : 0, value))
    part[property][axis] = rest + t * distance
  }
}
