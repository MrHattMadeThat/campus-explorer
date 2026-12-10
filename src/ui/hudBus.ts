/**
 * A tiny mutable channel from the 3D frame loop to the DOM HUD.
 * Written every frame by <HudBridge/> inside the Canvas, read by the HUD
 * with requestAnimationFrame, so nothing re-renders React at 60 fps.
 */
export const hudBus = {
  /** Camera heading in radians. 0 = looking toward -Z ("north"). Increases turning left. */
  yaw: 0,
};
