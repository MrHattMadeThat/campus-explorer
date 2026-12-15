import { useEffect, useState } from 'react';
import { CheckCircle2, Compass, Navigation } from 'lucide-react';
import { LOCATIONS } from '../data/campuses';
import {
  CC_TOUR_STOP_IDS,
  UNI_TOUR_STOP_IDS,
  useGameStore,
} from '../store/gameStore';
import type { CampusId, SceneId } from '../types/game';
import { hudBus } from '../ui/hudBus';

interface MapBuildingPin {
  sceneId: SceneId;
  label: string;
  shortLabel: string;
  x: number;
  z: number;
  w: number;
  d: number;
  color: string;
  icon: string;
}

const UNI_BUILDINGS: MapBuildingPin[] = [
  {
    sceneId: 'uni-library',
    label: 'Rotunda Library',
    shortLabel: 'Library',
    x: 0,
    z: -24,
    w: 16,
    d: 10,
    color: '#0f766e',
    icon: '📖',
  },
  {
    sceneId: 'uni-humanities-hall',
    label: 'Humanities Hall',
    shortLabel: 'Humanities',
    x: -21.5,
    z: -2,
    w: 8,
    d: 11,
    color: '#7c3aed',
    icon: '📚',
  },
  {
    sceneId: 'uni-science-hall',
    label: 'Science Hall',
    shortLabel: 'Science',
    x: 21.5,
    z: -2,
    w: 8,
    d: 11,
    color: '#059669',
    icon: '🔬',
  },
  {
    sceneId: 'uni-engineering-hall',
    label: 'Engineering Hall',
    shortLabel: 'Engineering',
    x: 19.5,
    z: 12,
    w: 7.5,
    d: 10.5,
    color: '#2563eb',
    icon: '⚙️',
  },
  {
    sceneId: 'uni-student-center',
    label: 'Student Center',
    shortLabel: 'Student Ctr',
    x: -11.5,
    z: 36,
    w: 12,
    d: 8,
    color: '#d97706',
    icon: '🏛️',
  },
  {
    sceneId: 'uni-rec-center',
    label: 'Athletics & Rec Center',
    shortLabel: 'Rec Center',
    x: 41,
    z: 30.5,
    w: 7.5,
    d: 10.5,
    color: '#dc2626',
    icon: '🏀',
  },
];

const CC_BUILDINGS: MapBuildingPin[] = [
  {
    sceneId: 'cc-student-center',
    label: 'Student Success Hall',
    shortLabel: 'Success Hall',
    x: 0,
    z: -32.0,
    w: 18,
    d: 12,
    color: '#0891b2',
    icon: '🧭',
  },
  {
    sceneId: 'cc-health-hall',
    label: 'Health Sciences Building',
    shortLabel: 'Health Sci',
    x: -33.5,
    z: -6.0,
    w: 12,
    d: 16,
    color: '#e11d48',
    icon: '🩺',
  },
  {
    sceneId: 'cc-tech-hall',
    label: 'Applied Technology Center',
    shortLabel: 'Applied Tech',
    x: 33.5,
    z: -6.0,
    w: 12,
    d: 16,
    color: '#ea580c',
    icon: '⚡',
  },
  {
    sceneId: 'cc-culinary',
    label: 'Harbour Café & Culinary',
    shortLabel: 'Culinary Café',
    x: -12.5,
    z: 21.5,
    w: 9,
    d: 6.5,
    color: '#d97706',
    icon: '👨‍🍳',
  },
  {
    sceneId: 'cc-marine',
    label: 'Marine Tech Boathouse',
    shortLabel: 'Boathouse',
    x: 27.5,
    z: 24.75,
    w: 9.5,
    d: 7,
    color: '#0369a1',
    icon: '⚓',
  },
];

function getBuildingCompletion(sceneId: SceneId, completedTaskIds: string[]) {
  const loc = LOCATIONS[sceneId];
  if (!loc) return { done: 0, total: 0, allDone: false };
  const wingIds = loc.hallwayDoors
    ? [loc.hallwayDoors.left, loc.hallwayDoors.end, loc.hallwayDoors.right]
    : loc.connectedRooms ?? [];
  const rooms = [
    loc,
    ...wingIds.map((id) => LOCATIONS[id]).filter(Boolean),
  ];
  const tasks = rooms.flatMap((r) => r.tasks);
  const done = tasks.filter((t) => completedTaskIds.includes(t.id)).length;
  return {
    done,
    total: tasks.length,
    allDone: tasks.length > 0 && done === tasks.length,
  };
}

export function InteractiveCampusMap({ campus }: { campus: CampusId }) {
  const currentScene = useGameStore((s) => s.currentScene);
  const completedTaskIds = useGameStore((s) => s.completedTaskIds);
  const tourActive = useGameStore((s) => s.tourActive);
  const tourCampus = useGameStore((s) => s.tourCampus);
  const tourStopIndex = useGameStore((s) => s.tourStopIndex);
  const travelTo = useGameStore((s) => s.travelTo);

  const [hoveredId, setHoveredId] = useState<SceneId | null>(null);
  const [playerPose, setPlayerPose] = useState({
    x: hudBus.playerX,
    z: hudBus.playerZ,
    yaw: hudBus.yaw,
  });

  useEffect(() => {
    setPlayerPose({ x: hudBus.playerX, z: hudBus.playerZ, yaw: hudBus.yaw });
  }, [currentScene, campus]);

  const isUni = campus === 'university';
  const buildings = isUni ? UNI_BUILDINGS : CC_BUILDINGS;
  const tourStops = isUni ? UNI_TOUR_STOP_IDS : CC_TOUR_STOP_IDS;
  const showTourOnThisCampus = tourActive && tourCampus === campus;

  const currentLoc = LOCATIONS[currentScene];
  const isPlayerOnThisCampus = currentLoc?.campus === campus;
  const playerRootScene = currentLoc?.parentBuildingId ?? currentScene;

  // Map world coordinates -> SVG viewBox coordinates
  const viewBox = isUni ? '-60 -52 122 118' : '-54 -48 110 106';

  // Compute tour route polyline points
  const tourRoutePts = showTourOnThisCampus
    ? tourStops
        .map((id) => buildings.find((b) => b.sceneId === id))
        .filter((b): b is MapBuildingPin => Boolean(b))
        .map((b) => `${b.x},${b.z}`)
        .join(' ')
    : '';

  // Compute player marker position
  let markerX = playerPose.x;
  let markerZ = playerPose.z;
  if (isPlayerOnThisCampus && !currentLoc.isOutdoor) {
    const pin = buildings.find((b) => b.sceneId === playerRootScene);
    if (pin) {
      markerX = pin.x;
      markerZ = pin.z;
    }
  }

  const hoveredPin = hoveredId
    ? buildings.find((b) => b.sceneId === hoveredId) ?? null
    : null;
  const hoveredStats = hoveredPin
    ? getBuildingCompletion(hoveredPin.sceneId, completedTaskIds)
    : null;

  // Heading angle in SVG degrees (0 deg = up / -Z)
  const headingDeg = (-playerPose.yaw * 180) / Math.PI;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold text-[#e2d3b8]">
          <Compass className="h-4 w-4 text-[var(--brass-hi)]" />
          <span>Click any building on the map to fast-travel straight inside</span>
        </div>
        <button
          type="button"
          onClick={() => travelTo(isUni ? 'uni-quad' : 'cc-courtyard')}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#c9a86c]/40 bg-[#2b1f14] px-3 py-1.5 text-xs font-extrabold text-[#f7e7c6] hover:bg-[#3a2a1b] cursor-pointer"
        >
          <Navigation className="h-3.5 w-3.5 text-[var(--brass-hi)]" />
          {isUni ? 'Go to Outdoor Quad' : 'Go to Outdoor Courtyard'}
        </button>
      </div>

      {/* Illustrated Interactive SVG Map */}
      <div className="relative overflow-hidden rounded-2xl border-2 border-[#6e5232] bg-[#1b2b1e] shadow-inner">
        <svg
          viewBox={viewBox}
          className="h-[340px] w-full select-none sm:h-[400px]"
          role="img"
          aria-label={
            isUni
              ? 'Interactive Maplewood University Campus Map'
              : 'Interactive Harborview Community College Campus Map'
          }
        >
          {isUni ? (
            <>
              {/* Maplewood Grounds Background */}
              <rect x="-60" y="-52" width="122" height="118" fill="#2d4c32" />
              {/* Campus wall perimeter */}
              <rect
                x="-56"
                y="-50"
                width="114"
                height="104.5"
                rx="2"
                fill="#3a613e"
                stroke="#8c7a5b"
                strokeWidth="0.8"
              />
              {/* Front Road (University Ave) */}
              <rect x="-60" y="55" width="122" height="11" fill="#475569" />
              <line
                x1="-58"
                y1="60.5"
                x2="60"
                y2="60.5"
                stroke="#fbbf24"
                strokeWidth="0.45"
                strokeDasharray="2.5 2.5"
                opacity="0.7"
              />
              {/* Pond & Stream */}
              <ellipse cx="-42" cy="-8" rx="8.5" ry="7.2" fill="#38bdf8" opacity="0.75" />
              <path
                d="M -42 -1 Q -41 8 -43 20 Q -40 32 -46 54.5"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="2.4"
                opacity="0.65"
              />
              {/* Running Track */}
              <rect
                x="35"
                y="-24"
                width="20"
                height="48"
                rx="10"
                fill="#b9583c"
                opacity="0.85"
              />
              <rect
                x="39"
                y="-20"
                width="12"
                height="40"
                rx="6"
                fill="#4d7c4a"
              />
              {/* Decorative buildings (Dorm & Greenhouse) */}
              <rect x="-39" y="36" width="14" height="8" rx="1" fill="#64748b" opacity="0.55" />
              <text x="-32" y="40.8" textAnchor="middle" fontSize="2.3" fill="#e2e8f0" opacity="0.8">
                Dorm
              </text>
              <rect x="16" y="-42.5" width="12" height="7" rx="1" fill="#67e8f9" opacity="0.35" />
              <text x="22" y="-38.3" textAnchor="middle" fontSize="2.2" fill="#e2e8f0" opacity="0.8">
                Greenhouse
              </text>
              {/* Main Walkways */}
              <line x1="0" y1="-20" x2="0" y2="56.5" stroke="#d8c8a8" strokeWidth="3.2" />
              <line x1="-18" y1="-2" x2="18" y2="-2" stroke="#d8c8a8" strokeWidth="2.8" />
              <line x1="0" y1="12" x2="16" y2="12" stroke="#d8c8a8" strokeWidth="2.4" />
              <polyline
                points="0,44.5 -11.5,44.5 -11.5,40"
                fill="none"
                stroke="#d8c8a8"
                strokeWidth="2.6"
              />
              <polyline
                points="0,32 16,31 27,26 35,30.5"
                fill="none"
                stroke="#d8c8a8"
                strokeWidth="2.2"
              />
              {/* Clock Tower Plaza */}
              <circle cx="0" cy="0" r="6.2" fill="#e2d4b7" stroke="#b59d72" strokeWidth="0.6" />
              <circle cx="0" cy="0" r="1.8" fill="#92400e" />
              <text x="0" y="9.2" textAnchor="middle" fontSize="2.4" fontWeight="bold" fill="#fef3c7">
                Clock Tower
              </text>
              {/* Shuttle Bus Marker */}
              <g
                className="cursor-pointer"
                onClick={() => travelTo('cc-courtyard')}
              >
                <rect x="-13.5" y="57.5" width="8" height="3.8" rx="1" fill="#0284c7" stroke="#bae6fd" strokeWidth="0.5" />
                <text x="-9.5" y="64.2" textAnchor="middle" fontSize="2.4" fontWeight="bold" fill="#7dd3fc">
                  🚌 Shuttle → CC
                </text>
              </g>
            </>
          ) : (
            <>
              {/* Harborview Coastal Ocean */}
              <rect x="-54" y="-48" width="110" height="106" fill="#0c4a6e" />
              {/* Main Coastal Campus Landmass (Lush Green Lawns) */}
              <path
                d="M -52 -45 L 52 -45 L 52 33.2 L -15 33.2 L -15 39.5 Q -34 42 -52 39.5 Z"
                fill="#3a6b4c"
                stroke="#cbd5e1"
                strokeWidth="0.7"
              />
              {/* Soft Inner Campus Lawn Quad Patches */}
              <rect x="-25" y="-25" width="50" height="44" rx="5" fill="#447d57" opacity="0.55" />
              {/* Sandy Beach & Picnic Dunes (Southwest) */}
              <path
                d="M -52 25.5 L -15 25.5 L -15 39.5 Q -34 42 -52 39.5 Z"
                fill="#d9c698"
                opacity="0.78"
              />
              <text x="-33.5" y="34.8" textAnchor="middle" fontSize="2.3" fontWeight="bold" fill="#57432a">
                Picnic Dunes &amp; Beach
              </text>
              {/* Wooden Seawall Promenade */}
              <rect x="-15" y="28.5" width="66" height="4.8" fill="#a8845c" />
              {/* Wooden Pier extending out into the Harbour */}
              <rect x="16" y="29" width="3.2" height="23" fill="#b48a5a" stroke="#78532a" strokeWidth="0.4" />
              <text x="17.6" y="55.2" textAnchor="middle" fontSize="2.3" fontWeight="bold" fill="#bae6fd">
                Harbour Pier
              </text>
              {/* Ambulance Bay beside Health Sciences */}
              <rect x="-38.5" y="4.2" width="10.5" height="5.8" rx="1.0" fill="#475569" stroke="#f43f5e" strokeWidth="0.5" />
              <rect x="-36.5" y="5.7" width="3.6" height="2.4" rx="0.4" fill="#f8fafc" stroke="#e11d48" strokeWidth="0.35" />
              <text x="-33.2" y="12.5" textAnchor="middle" fontSize="2.0" fontWeight="bold" fill="#fecdd3">
                Ambulance Bay
              </text>
              {/* Maker Yard beside Applied Tech */}
              <rect x="41.2" y="-12.5" width="8.6" height="13" rx="1.0" fill="#64748b" stroke="#fb923c" strokeWidth="0.5" />
              <line x1="43" y1="-9" x2="48" y2="-9" stroke="#fdba74" strokeWidth="0.45" opacity="0.8" />
              <line x1="43" y1="-5.5" x2="48" y2="-5.5" stroke="#fdba74" strokeWidth="0.45" opacity="0.8" />
              <text x="45.5" y="3.1" textAnchor="middle" fontSize="2.0" fontWeight="bold" fill="#fed7aa">
                Maker Yard
              </text>
              {/* Commuter Parking Lot (East: x 32..47, z 7..20) */}
              <rect x="32" y="7" width="15" height="13" rx="1.2" fill="#475569" stroke="#94a3b8" strokeWidth="0.5" />
              <line x1="34" y1="11.5" x2="45" y2="11.5" stroke="#cbd5e1" strokeWidth="0.35" strokeDasharray="1.2 1.2" opacity="0.6" />
              <line x1="34" y1="15.8" x2="45" y2="15.8" stroke="#cbd5e1" strokeWidth="0.35" strokeDasharray="1.2 1.2" opacity="0.6" />
              <text x="39.5" y="14.3" textAnchor="middle" fontSize="2.1" fontWeight="bold" fill="#e2e8f0" opacity="0.9">
                Parking Lot
              </text>
              {/* Crisp Crisscrossing Campus Walkways */}
              {/* North-South Central Spine (Student Success -> Coastal Commons -> Seawall) */}
              <line x1="0" y1="-26.5" x2="0" y2="28.8" stroke="#e2e8f0" strokeWidth="3.6" />
              <line x1="0" y1="-26.5" x2="0" y2="28.8" stroke="#bae6fd" strokeWidth="1.2" opacity="0.55" />
              {/* East-West Main Axis (Health Sciences <-> Coastal Commons <-> Applied Tech) */}
              <line x1="-27.5" y1="-6.0" x2="27.5" y2="-6.0" stroke="#e2e8f0" strokeWidth="3.2" />
              <line x1="-27.5" y1="-6.0" x2="27.5" y2="-6.0" stroke="#bae6fd" strokeWidth="1.0" opacity="0.5" />
              {/* Diagonal & Perimeter Scenic Walkways */}
              <polyline points="-25.5,-6 -12,-17 0,-23.5" fill="none" stroke="#dce4ec" strokeWidth="2.0" strokeLinejoin="round" />
              <polyline points="25.5,-6 12,-17 0,-23.5" fill="none" stroke="#dce4ec" strokeWidth="2.0" strokeLinejoin="round" />
              <polyline points="-25.5,-6 -15,8 -7.8,21.5 0,21.5" fill="none" stroke="#dce4ec" strokeWidth="2.0" strokeLinejoin="round" />
              <polyline points="25.5,-6 17,8 32,13.5" fill="none" stroke="#dce4ec" strokeWidth="2.0" strokeLinejoin="round" />
              <polyline points="0,21.5 14,24.75 22.5,24.75" fill="none" stroke="#dce4ec" strokeWidth="2.2" strokeLinejoin="round" />
              <line x1="-15" y1="8" x2="-25" y2="17" stroke="#dce4ec" strokeWidth="1.6" />
              {/* Coastal Commons & Shade-Sail Pavilion at [0, -5.0] */}
              <circle cx="0" cy="-5.0" r="8.4" fill="#e2e8f0" stroke="#0891b2" strokeWidth="0.65" />
              <circle cx="0" cy="-5.0" r="6.2" fill="#d1fae5" opacity="0.55" />
              {/* Shade-Sail Canopy Triangles */}
              <polygon points="0,-10.2 5.2,-4.6 -0.4,-4.4" fill="#f8fafc" stroke="#0284c7" strokeWidth="0.35" opacity="0.95" />
              <polygon points="-5.2,-5.4 0,-0.2 0.4,-5.4" fill="#e0f2fe" stroke="#0284c7" strokeWidth="0.35" opacity="0.95" />
              <circle cx="0" cy="-5.0" r="1.2" fill="#0891b2" />
              <text
                x="0"
                y="6.2"
                textAnchor="middle"
                fontSize="2.2"
                fontWeight="800"
                fill="#e0f2fe"
                stroke="#0f172a"
                strokeWidth="0.45"
                paintOrder="stroke"
              >
                Coastal Commons
              </text>
              {/* Waterfront Welcome Archway */}
              <rect x="-3.8" y="22.4" width="7.6" height="1.2" rx="0.4" fill="#0891b2" />
              <text x="0" y="45" textAnchor="middle" fontSize="2.8" fontWeight="bold" fill="#bae6fd" opacity="0.9">
                🌊 Harborview Bay
              </text>
              {/* Waterfront Shuttle Bus Marker */}
              <g
                className="cursor-pointer"
                onClick={() => travelTo('uni-quad')}
              >
                <rect x="7.5" y="24.6" width="7.4" height="3.6" rx="0.9" fill="#d97706" stroke="#fde68a" strokeWidth="0.45" />
                <text x="11.2" y="31.2" textAnchor="middle" fontSize="2.2" fontWeight="bold" fill="#fde68a">
                  🚌 Shuttle → Uni
                </text>
              </g>
            </>
          )}

          {/* Guided Tour Route Polyline */}
          {showTourOnThisCampus && tourRoutePts && (
            <polyline
              points={tourRoutePts}
              fill="none"
              stroke="#fbbf24"
              strokeWidth={isUni ? 1.1 : 0.7}
              strokeDasharray={isUni ? '2.4 2' : '1.6 1.4'}
              opacity="0.85"
            />
          )}

          {/* Clickable Building Footprints */}
          {buildings.map((b) => {
            const stats = getBuildingCompletion(b.sceneId, completedTaskIds);
            const isHere = playerRootScene === b.sceneId;
            const isHovered = hoveredId === b.sceneId;
            const stopIdx = showTourOnThisCampus ? tourStops.indexOf(b.sceneId) : -1;
            const isCurrentStop = showTourOnThisCampus && stopIdx === tourStopIndex;

            return (
              <g
                key={b.sceneId}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredId(b.sceneId)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => travelTo(b.sceneId)}
              >
                {/* Glow ring for current tour stop or hovered */}
                {(isCurrentStop || isHovered || isHere) && (
                  <rect
                    x={b.x - b.w / 2 - 1.2}
                    y={b.z - b.d / 2 - 1.2}
                    width={b.w + 2.4}
                    height={b.d + 2.4}
                    rx={isUni ? 2.2 : 1.5}
                    fill="none"
                    stroke={isCurrentStop ? '#fbbf24' : isHere ? '#34d399' : '#ffffff'}
                    strokeWidth={isUni ? 0.9 : 0.6}
                  />
                )}

                {/* Building roof rectangle */}
                <rect
                  x={b.x - b.w / 2}
                  y={b.z - b.d / 2}
                  width={b.w}
                  height={b.d}
                  rx={isUni ? 1.4 : 1.0}
                  fill={b.color}
                  stroke={stats.allDone ? '#34d399' : '#fef3c7'}
                  strokeWidth={isUni ? 0.65 : 0.45}
                  opacity={isHovered ? 1 : 0.92}
                />

                {/* Icon */}
                <text
                  x={b.x}
                  y={b.z + (isUni ? 1.3 : 1.0)}
                  textAnchor="middle"
                  fontSize={isUni ? 4.4 : 3.2}
                >
                  {b.icon}
                </text>

                {/* Label pill below building */}
                <text
                  x={b.x}
                  y={b.z + b.d / 2 + (isUni ? 3.4 : 2.6)}
                  textAnchor="middle"
                  fontSize={isUni ? 2.8 : 2.1}
                  fontWeight="800"
                  fill="#ffffff"
                  stroke="#0f172a"
                  strokeWidth={isUni ? 0.6 : 0.45}
                  paintOrder="stroke"
                >
                  {b.shortLabel}
                </text>

                {/* Tour Stop Number Badge */}
                {stopIdx >= 0 && (
                  <g transform={`translate(${b.x - b.w / 2}, ${b.z - b.d / 2})`}>
                    <circle
                      r={isUni ? 2.4 : 1.65}
                      fill={isCurrentStop ? '#fbbf24' : '#1e293b'}
                      stroke="#fef3c7"
                      strokeWidth={isUni ? 0.45 : 0.3}
                    />
                    <text
                      y={isUni ? 0.9 : 0.65}
                      textAnchor="middle"
                      fontSize={isUni ? 2.5 : 1.8}
                      fontWeight="900"
                      fill={isCurrentStop ? '#1c1208' : '#fef3c7'}
                    >
                      {stopIdx + 1}
                    </text>
                  </g>
                )}

                {/* Checkmark badge when building tasks are all done */}
                {stats.allDone && (
                  <g transform={`translate(${b.x + b.w / 2}, ${b.z - b.d / 2})`}>
                    <circle
                      r={isUni ? 2.1 : 1.5}
                      fill="#10b981"
                      stroke="#ecfdf5"
                      strokeWidth={isUni ? 0.4 : 0.3}
                    />
                    <text
                      y={isUni ? 0.8 : 0.6}
                      textAnchor="middle"
                      fontSize={isUni ? 2.3 : 1.6}
                      fontWeight="900"
                      fill="#ffffff"
                    >
                      ✓
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Live Player Position & Heading Marker */}
          {isPlayerOnThisCampus && (
            <g transform={`translate(${markerX}, ${markerZ}) rotate(${headingDeg})`}>
              <circle
                r={isUni ? 2.3 : 1.6}
                fill="#38bdf8"
                fillOpacity="0.28"
              />
              <polygon
                points={
                  isUni
                    ? '0,-2.8 1.9,2.1 0,1.0 -1.9,2.1'
                    : '0,-1.9 1.3,1.4 0,0.7 -1.3,1.4'
                }
                fill="#fef08a"
                stroke="#1c1208"
                strokeWidth={isUni ? 0.45 : 0.32}
              />
            </g>
          )}
        </svg>

        {/* Bottom Legend & Hover Preview Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#6e5232]/60 bg-[#17120c]/90 px-4 py-2.5 text-xs">
          {hoveredPin && hoveredStats ? (
            <div className="flex items-center gap-2 text-[#fff5e0]">
              <span className="text-base">{hoveredPin.icon}</span>
              <span className="font-extrabold">{hoveredPin.label}</span>
              <span className="text-[#c9b79c]">·</span>
              {hoveredStats.total === 0 ? (
                <span className="text-emerald-300">Open to explore</span>
              ) : hoveredStats.allDone ? (
                <span className="inline-flex items-center gap-1 font-bold text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" /> All tasks checked off
                </span>
              ) : (
                <span className="font-bold text-amber-300">
                  {hoveredStats.done} / {hoveredStats.total} checked off
                </span>
              )}
              <span className="ml-1 rounded bg-amber-400/20 px-2 py-0.5 text-[11px] font-bold text-amber-200">
                Click to enter
              </span>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-4 text-[#cbb89d]">
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#fef08a] ring-2 ring-sky-400/50" />
                You are here
              </span>
              {showTourOnThisCampus && (
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-2.5 w-2.5 rounded-full bg-amber-400" />
                  Guided Tour stops
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-500" />
                Completed
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
