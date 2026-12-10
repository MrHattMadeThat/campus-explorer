import { Boundary } from './Boundary';
import { SceneryBuildings } from './Buildings';
import { CampusProps } from './CampusProps';
import { FrontRoad } from './FrontRoad';
import { Garden } from './Garden';
import { InstancedGlb, type GlbInstance } from './InstancedGlb';
import { BENCHES, LAMPS } from './layout';
import { FallingLeaves } from './Leaves';
import { Paths } from './Paths';
import { SportsGrounds } from './Sports';
import { Terrain } from './Terrain';
import { Trees } from './Trees';
import { Water } from './Water';

export { TRUNK_OBSTACLES, UNI_BOUNDS, UNI_EXTRA_OBSTACLES } from './layout';
export { FollowSun } from './Sun';

const LAMP_ITEMS: GlbInstance[] = LAMPS.map(([x, z]) => ({ position: [x, 0, z] }));
const BENCH_ITEMS: GlbInstance[] = BENCHES.map(([x, z, r]) => ({ position: [x, 0, z], rotationY: r }));

/** Everything around the quad: ground, hills, front road, walks, water, gardens, trees, wall. */
export function UniGrounds() {
  return (
    <group>
      <Terrain />
      <FrontRoad />
      <Paths />
      <Water />
      <SportsGrounds />
      <SceneryBuildings />
      <Garden />
      <Trees />
      <InstancedGlb model="lamp-post" items={LAMP_ITEMS} />
      <InstancedGlb model="bench" items={BENCH_ITEMS} />
      <CampusProps />
      <Boundary />
      <FallingLeaves />
    </group>
  );
}
