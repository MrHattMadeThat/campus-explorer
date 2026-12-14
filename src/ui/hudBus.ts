/**
 * A tiny mutable channel from the 3D frame loop to the DOM HUD.
 * Written every frame inside the Canvas, read by the HUD with
 * requestAnimationFrame, so nothing re-renders React at 60 fps.
 */
export const hudBus = {
  /** Camera heading in radians. 0 = looking toward -Z ("north"). Increases turning left. */
  yaw: 0,
  /** Live player world XZ position for compass beacons and distance indicators. */
  playerX: 0,
  playerZ: 56.5,
  /** Active directional beacon on the compass (guided tour stop or guide). */
  beaconActive: false,
  beaconX: 0,
  beaconZ: 0,
  beaconLabel: '',
  beaconColor: '#f5b84a',
  /** When set, PlayerController smoothly aims the camera at this 3D point (e.g. Tour Guide). */
  tourFocusTarget: null as [number, number, number] | null,
};
