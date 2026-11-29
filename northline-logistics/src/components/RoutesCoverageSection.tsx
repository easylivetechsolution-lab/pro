import React, { useMemo, useState } from 'react';
import { geoAlbers, geoGraticule10, geoPath } from 'd3-geo';
import { feature, mesh } from 'topojson-client';
import statesAtlas from 'us-atlas/states-10m.json';
import { MapPin } from 'lucide-react';
import {
  GENERATED_IMAGES,
  ROUTE_CONNECTIONS,
  ROUTE_HUBS,
  RouteHub,
} from '../data/freightData';
import { ResilientImage } from './ResilientImage';

type RegionType = 'West' | 'Midwest' | 'South' | 'Northeast';

// Exact [longitude, latitude] geographic coordinates for Northline terminals
const HUB_COORDS: Record<string, [number, number]> = {
  dallas: [-96.797, 32.7767],
  chicago: [-87.6298, 41.8781],
  atlanta: [-84.388, 33.749],
  'los-angeles': [-117.3962, 33.9533],
  seattle: [-122.3321, 47.6062],
  newark: [-74.1724, 40.7357],
  denver: [-104.9903, 39.7392],
};

// Label placement tailored so city names stay crisp inside coastlines and never collide with route arcs
const HUB_LABEL_OFFSET: Record<
  string,
  { dx: number; dy: number; anchor: 'start' | 'middle' | 'end' }
> = {
  seattle: { dx: 12, dy: 5, anchor: 'start' },
  'los-angeles': { dx: 12, dy: 14, anchor: 'start' },
  denver: { dx: 0, dy: -16, anchor: 'middle' },
  dallas: { dx: 0, dy: 24, anchor: 'middle' },
  chicago: { dx: 10, dy: -14, anchor: 'start' },
  atlanta: { dx: 10, dy: 18, anchor: 'start' },
  newark: { dx: -14, dy: 4, anchor: 'end' },
};

// Map state FIPS prefixes to Northline freight regions for subtle regional illumination
const STATE_REGION_BY_FIPS: Record<string, RegionType> = {
  '04': 'West', '06': 'West', '08': 'West', '16': 'West', '30': 'West',
  '32': 'West', '35': 'West', '41': 'West', '49': 'West', '53': 'West', '56': 'West',
  '17': 'Midwest', '18': 'Midwest', '19': 'Midwest', '20': 'Midwest', '26': 'Midwest',
  '27': 'Midwest', '29': 'Midwest', '31': 'Midwest', '38': 'Midwest', '39': 'Midwest',
  '46': 'Midwest', '55': 'Midwest',
  '01': 'South', '05': 'South', '10': 'South', '11': 'South', '12': 'South',
  '13': 'South', '21': 'South', '22': 'South', '24': 'South', '28': 'South',
  '37': 'South', '40': 'South', '45': 'South', '47': 'South', '48': 'South',
  '51': 'South', '54': 'South',
  '09': 'Northeast', '23': 'Northeast', '25': 'Northeast', '33': 'Northeast',
  '34': 'Northeast', '36': 'Northeast', '42': 'Northeast', '44': 'Northeast', '50': 'Northeast',
};

const EXCLUDED_FIPS = new Set(['02', '15', '60', '66', '69', '72', '78']);

interface ProjectedState {
  id: string;
  region: RegionType | undefined;
  d: string;
}

export const RoutesCoverageSection: React.FC = () => {
  const [regionFilter, setRegionFilter] = useState<'All' | RegionType>('All');
  const [selectedHub, setSelectedHub] = useState<RouteHub>(ROUTE_HUBS[0]);
  const [hoveredHubId, setHoveredHubId] = useState<string | null>(null);

  const filteredHubs =
    regionFilter === 'All'
      ? ROUTE_HUBS
      : ROUTE_HUBS.filter((h) => h.region === regionFilter);

  const mapGeometry = useMemo(() => {
    const topo = statesAtlas as unknown as {
      type: 'Topology';
      objects: {
        states: {
          type: 'GeometryCollection';
          geometries: Array<{ id?: string | number; type: string; arcs: unknown }>;
        };
      };
    };

    const rawStates = feature(
      topo as unknown as Parameters<typeof feature>[0],
      topo.objects.states as unknown as Parameters<typeof feature>[1]
    ) as unknown as {
      type: 'FeatureCollection';
      features: Array<{ id?: string | number; type: 'Feature'; geometry: unknown; properties: unknown }>;
    };

    const contiguousFeatures = rawStates.features.filter((f) => {
      const fips = String(f.id ?? '').padStart(2, '0');
      return !EXCLUDED_FIPS.has(fips);
    });

    const contiguousCollection = {
      type: 'FeatureCollection' as const,
      features: contiguousFeatures,
    };

    const projection = geoAlbers()
      .parallels([29.5, 45.5])
      .rotate([96, 0])
      .center([-0.5, 38.6])
      .fitExtent(
        [
          [38, 28],
          [962, 512],
        ],
        contiguousCollection as unknown as Parameters<typeof geoPath>[0] extends never
          ? never
          : Parameters<ReturnType<typeof geoAlbers>['fitExtent']>[1]
      );

    const pathGen = geoPath(projection);

    const statePaths: ProjectedState[] = contiguousFeatures
      .map((f) => {
        const fips = String(f.id ?? '').padStart(2, '0');
        const d = pathGen(f as unknown as Parameters<typeof pathGen>[0]) || '';
        return {
          id: fips,
          region: STATE_REGION_BY_FIPS[fips],
          d,
        };
      })
      .filter((s) => s.d.length > 0);

    const internalBorders = mesh(
      topo as unknown as Parameters<typeof mesh>[0],
      topo.objects.states as unknown as Parameters<typeof mesh>[1],
      (a, b) => {
        const fa = String((a as { id?: string | number }).id ?? '').padStart(2, '0');
        const fb = String((b as { id?: string | number }).id ?? '').padStart(2, '0');
        return a !== b && !EXCLUDED_FIPS.has(fa) && !EXCLUDED_FIPS.has(fb);
      }
    );

    const internalMeshPath = pathGen(internalBorders as unknown as Parameters<typeof pathGen>[0]) || '';
    const graticulePath = pathGen(geoGraticule10()) || '';

    const projectedHubs = new Map<string, [number, number]>();
    ROUTE_HUBS.forEach((hub) => {
      const coords = HUB_COORDS[hub.id];
      const pt = coords ? projection(coords) : null;
      projectedHubs.set(hub.id, pt ? [pt[0], pt[1]] : [hub.x, hub.y]);
    });

    return {
      statePaths,
      internalMeshPath,
      graticulePath,
      projectedHubs,
    };
  }, []);

  const activeFocusId = hoveredHubId ?? selectedHub.id;
  const activeFocusCoords = HUB_COORDS[selectedHub.id] ?? [-96.797, 32.7767];

  return (
    <section id="routes" className="relative w-full space-y-6 py-2">
      <div className="w-full space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="text-xs font-semibold text-cyan-400 mb-2">
              Routes &amp; Service Coverage · 48-State Geographic Network
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold text-white tracking-tight [text-wrap:balance] drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
              7 Strategic Terminals Connecting All 48 States
            </h1>
          </div>

          <div className="flex flex-wrap gap-1.5 p-1 bg-[#060d1c]/65 border border-white/15 rounded-xl">
            {(['All', 'West', 'Midwest', 'South', 'Northeast'] as const).map((region) => (
              <button
                key={region}
                type="button"
                onClick={() => {
                  setRegionFilter(region);
                  if (region !== 'All') {
                    const first = ROUTE_HUBS.find((h) => h.region === region);
                    if (first) setSelectedHub(first);
                  }
                }}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  regionFilter === region
                    ? 'bg-[#0047FF] text-white shadow-[0_2px_10px_rgba(0,71,255,0.45)]'
                    : 'text-slate-200 hover:text-white hover:bg-white/10'
                }`}
              >
                {region}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-[#060d1c]/55 border border-white/12 rounded-2xl p-5 sm:p-7">
          {/* Cartographic Interactive US Coverage Map */}
          <div className="lg:col-span-8 flex flex-col justify-between">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300 mb-2 px-1">
              <span>Albers USA Interstate Corridor Atlas (Select any terminal pin)</span>
              <span className="font-mono-tabular text-cyan-400">
                471 Daily Linehaul Departures
              </span>
            </div>

            <div className="relative w-full aspect-[16/9] rounded-xl bg-[#050911]/88 border border-white/12 overflow-hidden shadow-inner">
              <svg
                viewBox="0 0 1000 540"
                className="w-full h-full block"
                role="img"
                aria-label="Northline Logistics 48-State Geographic Terminal & Interstate Corridor Map"
              >
                <defs>
                  <radialGradient id="us-map-glow" cx="52%" cy="50%" r="58%">
                    <stop offset="0%" stopColor="rgba(56, 189, 248, 0.10)" />
                    <stop offset="65%" stopColor="rgba(15, 23, 42, 0.04)" />
                    <stop offset="100%" stopColor="rgba(4, 6, 10, 0)" />
                  </radialGradient>
                  <filter id="corridor-glow" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="3.5" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                  <clipPath id="map-viewport-clip">
                    <rect x="0" y="0" width="1000" height="540" />
                  </clipPath>
                </defs>

                {/* Subtle Lat/Lon Graticule + Atmospheric Backdrop */}
                <rect width="1000" height="540" fill="url(#us-map-glow)" />
                <path
                  d={mapGeometry.graticulePath}
                  clipPath="url(#map-viewport-clip)"
                  fill="none"
                  stroke="rgba(148, 163, 184, 0.06)"
                  strokeWidth="0.75"
                />

                {/* 48 Contiguous US States */}
                <g>
                  {mapGeometry.statePaths.map((st) => {
                    const regionMatch =
                      regionFilter !== 'All' && st.region === regionFilter;
                    const activeHubRegionMatch =
                      regionFilter === 'All' && st.region === selectedHub.region;

                    const fill = regionMatch
                      ? 'rgba(0, 115, 255, 0.22)'
                      : activeHubRegionMatch
                        ? 'rgba(18, 42, 82, 0.72)'
                        : 'rgba(10, 20, 40, 0.68)';

                    return (
                      <path
                        key={st.id}
                        d={st.d}
                        fill={fill}
                        stroke="rgba(148, 163, 184, 0.34)"
                        strokeWidth="0.9"
                        className="transition-colors duration-300"
                      />
                    );
                  })}
                </g>

                {/* Subtle Crisp State Mesh Boundaries */}
                <path
                  d={mapGeometry.internalMeshPath}
                  fill="none"
                  stroke="rgba(148, 163, 184, 0.16)"
                  strokeWidth="0.7"
                  pointerEvents="none"
                />

                {/* Arched Interstate Corridors + Live Transit Pulse */}
                {ROUTE_CONNECTIONS.map(([fromId, toId, label], idx) => {
                  const p1 = mapGeometry.projectedHubs.get(fromId);
                  const p2 = mapGeometry.projectedHubs.get(toId);
                  if (!p1 || !p2) return null;

                  const [x1, y1] = p1;
                  const [x2, y2] = p2;
                  const dx = x2 - x1;
                  const dy = y2 - y1;
                  const dist = Math.hypot(dx, dy) || 1;

                  // Gentle geographic arc curving cleanly away from dense state interiors
                  const nx = -dy / dist;
                  const ny = dx / dist;
                  const bend = Math.min(42, dist * 0.13) * (ny < 0 ? 1 : -1);
                  const cx = (x1 + x2) / 2 + nx * bend;
                  const cy = (y1 + y2) / 2 + ny * bend;

                  const pathId = `corridor-arc-${idx}`;
                  const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
                  const highlighted = activeFocusId === fromId || activeFocusId === toId;

                  // Exact quadratic midpoint at t = 0.5 for crisp non-overlapping badge placement
                  const midX = 0.25 * x1 + 0.5 * cx + 0.25 * x2;
                  const midY = 0.25 * y1 + 0.5 * cy + 0.25 * y2;
                  const badgeText = label.split('·')[0].trim();
                  const badgeW = Math.max(66, badgeText.length * 6.4 + 14);

                  // Compute smooth curve chevron markers away from terminals and midpoint badge
                  const chevrons = [0.24, 0.76].map((t) => {
                    const inv = 1 - t;
                    const px = inv * inv * x1 + 2 * inv * t * cx + t * t * x2;
                    const py = inv * inv * y1 + 2 * inv * t * cy + t * t * y2;
                    const tx = 2 * inv * (cx - x1) + 2 * t * (x2 - cx);
                    const ty = 2 * inv * (cy - y1) + 2 * t * (y2 - cy);
                    const angle = (Math.atan2(ty, tx) * 180) / Math.PI;
                    return { px, py, angle };
                  });

                  return (
                    <g key={`${fromId}-${toId}`}>
                      {highlighted && (
                        <path
                          d={d}
                          fill="none"
                          stroke="rgba(0, 71, 255, 0.34)"
                          strokeWidth="7"
                          strokeLinecap="round"
                        />
                      )}
                      <path
                        id={pathId}
                        d={d}
                        fill="none"
                        stroke={highlighted ? '#00D4FF' : 'rgba(186, 230, 253, 0.24)'}
                        strokeWidth={highlighted ? 2.4 : 1.25}
                        strokeDasharray={highlighted ? undefined : '5 5'}
                        strokeLinecap="round"
                        filter={highlighted ? 'url(#corridor-glow)' : undefined}
                      />

                      {highlighted && (
                        <>
                          {/* Smooth flowing light-stream embedded directly inside the active highway curve */}
                          <path
                            d={d}
                            fill="none"
                            stroke="rgba(224, 242, 254, 0.9)"
                            strokeWidth="1.6"
                            strokeDasharray="10 26"
                            strokeLinecap="round"
                            className="map-corridor-stream"
                          />

                          {/* Crisp stationary directional vector chevrons aligned along the highway curve */}
                          {chevrons.map((ch, cIdx) => (
                            <g
                              key={cIdx}
                              transform={`translate(${ch.px.toFixed(1)}, ${ch.py.toFixed(1)}) rotate(${ch.angle.toFixed(1)})`}
                            >
                              <path
                                d="M -4 -3.2 L 3.8 0 L -4 3.2 L -1.8 0 Z"
                                fill="#E0F2FE"
                                stroke="#040B1A"
                                strokeWidth="0.7"
                                strokeLinejoin="round"
                              />
                            </g>
                          ))}

                          {/* Crisp Pill Badge behind Corridor Name so text never collides with lines */}
                          <g transform={`translate(${midX.toFixed(1)}, ${midY.toFixed(1)})`}>
                            <rect
                              x={-badgeW / 2}
                              y={-10}
                              width={badgeW}
                              height={18}
                              rx={4}
                              fill="rgba(4, 11, 26, 0.94)"
                              stroke="rgba(0, 212, 255, 0.52)"
                              strokeWidth="0.9"
                            />
                            <text
                              x={0}
                              y={2.5}
                              textAnchor="middle"
                              fill="#BAE6FD"
                              fontSize="9.5"
                              fontFamily="var(--font-mono), monospace"
                              fontWeight="600"
                            >
                              {badgeText}
                            </text>
                          </g>
                        </>
                      )}
                    </g>
                  );
                })}

                {/* Terminal Hub Pins */}
                {ROUTE_HUBS.map((hub) => {
                  const pt = mapGeometry.projectedHubs.get(hub.id) ?? [hub.x, hub.y];
                  const [hx, hy] = pt;
                  const isSelected = hub.id === selectedHub.id;
                  const isHovered = hub.id === hoveredHubId;
                  const isVisible =
                    regionFilter === 'All' || hub.region === regionFilter;
                  const offset = HUB_LABEL_OFFSET[hub.id] ?? {
                    dx: 0,
                    dy: 22,
                    anchor: 'middle' as const,
                  };
                  const shortCity = hub.city.replace(' / Port Elizabeth', '').replace('Inland Empire / ', '');

                  return (
                    <g
                      key={hub.id}
                      className="cursor-pointer"
                      opacity={isVisible ? 1 : 0.3}
                      onClick={() => setSelectedHub(hub)}
                      onMouseEnter={() => setHoveredHubId(hub.id)}
                      onMouseLeave={() => setHoveredHubId(null)}
                    >
                      {isSelected && (
                        <>
                          <circle
                            cx={hx}
                            cy={hy}
                            r="24"
                            fill="none"
                            stroke="rgba(0, 212, 255, 0.65)"
                            strokeWidth="1.2"
                            className="map-hub-pulse"
                          />
                          <circle
                            cx={hx}
                            cy={hy}
                            r="20"
                            fill="rgba(0, 71, 255, 0.22)"
                            stroke="rgba(0, 212, 255, 0.5)"
                            strokeWidth="1"
                          />
                        </>
                      )}
                      <circle
                        cx={hx}
                        cy={hy}
                        r={isSelected ? 12 : isHovered ? 11 : 9}
                        fill={
                          isSelected
                            ? 'rgba(0, 71, 255, 0.48)'
                            : 'rgba(0, 212, 255, 0.16)'
                        }
                        stroke={isSelected ? '#00D4FF' : '#7DD3FC'}
                        strokeWidth={isSelected ? 2 : 1.5}
                      />
                      <circle
                        cx={hx}
                        cy={hy}
                        r={isSelected ? 4.8 : 3.8}
                        fill={isSelected ? '#E0F2FE' : '#BAE6FD'}
                      />
                      <text
                        x={hx + offset.dx}
                        y={hy + offset.dy}
                        textAnchor={offset.anchor}
                        fill={isSelected ? '#ffffff' : '#cbd5e1'}
                        fontSize={isSelected ? '12' : '11'}
                        fontWeight={isSelected ? '700' : '600'}
                        paintOrder="stroke"
                        stroke="rgba(4, 11, 26, 0.92)"
                        strokeWidth="3.5"
                        strokeLinejoin="round"
                      >
                        {shortCity}, {hub.state}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Top-Right Compact Telemetry Overlay */}
              <div className="pointer-events-none absolute top-3 right-3 px-3 py-1.5 rounded-lg bg-[#040B1A]/85 border border-white/10 text-[11px] font-mono-tabular text-slate-300">
                <span className="text-cyan-400 font-semibold">{selectedHub.state}</span>
                {' · '}
                {activeFocusCoords[1].toFixed(2)}°N, {Math.abs(activeFocusCoords[0]).toFixed(2)}°W
              </div>

              {/* Bottom-Left Map Legend */}
              <div className="pointer-events-none hidden sm:flex items-center gap-4 absolute bottom-3 left-3 px-3 py-1.5 rounded-lg bg-[#040B1A]/85 border border-white/10 text-[11px] text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 inline-block" />
                  Selected Hub
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3.5 h-0.5 bg-cyan-400 inline-block" />
                  Primary Lane
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3.5 h-0.5 border-t border-dashed border-sky-200/70 inline-block" />
                  Relay Network
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 mt-3">
              {filteredHubs.map((hub) => {
                const active = hub.id === selectedHub.id;
                return (
                  <button
                    key={hub.id}
                    type="button"
                    onClick={() => setSelectedHub(hub)}
                    className={`px-2.5 py-2 rounded-lg text-left text-xs transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#0047FF] text-white font-semibold shadow-[0_2px_12px_rgba(0,71,255,0.45)]'
                        : 'bg-white/8 text-slate-200 hover:bg-white/15'
                    }`}
                  >
                    <div className="truncate">{hub.city.split('/')[0]}</div>
                    <div className="font-mono-tabular text-[10px] opacity-80">
                      {hub.state} · {hub.dockBays} bays
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Hub Details + Warehouse Visual */}
          <div className="lg:col-span-4 flex flex-col justify-between gap-4">
            <div className="p-4 rounded-xl bg-[#040B1A]/65 border border-white/10">
              <div className="flex items-center gap-2 text-xs text-cyan-400 font-semibold mb-1.5">
                <MapPin className="w-4 h-4" />
                <span>{selectedHub.region} Regional Hub</span>
              </div>
              <h3 className="font-display text-2xl font-bold text-white mb-1">
                {selectedHub.city}, {selectedHub.state}
              </h3>
              <p className="text-xs text-slate-300 mb-4">{selectedHub.transitToMajor}</p>

              <div className="grid grid-cols-2 gap-3 mb-4 pt-3 border-t border-white/10">
                <div>
                  <div className="font-mono-tabular text-xl font-bold text-white">
                    {selectedHub.dockBays}
                  </div>
                  <div className="text-[11px] text-slate-400">Cross-Dock Bays</div>
                </div>
                <div>
                  <div className="font-mono-tabular text-xl font-bold text-cyan-400">
                    {selectedHub.dailyDepartures}
                  </div>
                  <div className="text-[11px] text-slate-400">Daily Departures</div>
                </div>
              </div>

              <div className="space-y-1 text-xs text-slate-300">
                {selectedHub.corridors.map((corridor) => (
                  <div key={corridor} className="py-1 border-t border-white/8">
                    {corridor}
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl overflow-hidden border border-white/12 flex-1 flex flex-col">
              <div className="relative aspect-video flex-1">
                <ResilientImage
                  src={GENERATED_IMAGES.warehouseInterior}
                  alt="Northline Logistics high-bay cross-dock distribution warehouse"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#080d14]/85 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-4 right-4">
                  <div className="text-xs font-semibold text-white">
                    High-Bay Distribution &amp; Cross-Docking
                  </div>
                  <div className="text-[11px] text-slate-300">
                    1.8M sq ft climate-controlled pallet staging
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
