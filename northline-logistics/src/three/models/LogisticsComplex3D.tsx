import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { createProceduralTextures } from '../proceduralTextures';
import { SemiTruck3D } from './SemiTruck3D';

interface LogisticsComplex3DProps {
  isSoftwareGl: boolean;
  scrollProgressRef: React.MutableRefObject<number>;
}

const Forklift3D: React.FC<{
  initialZ: number;
  xPos: number;
  minZ: number;
  maxZ: number;
  speed: number;
  contactShadowTexture?: THREE.Texture;
}> = ({ initialZ, xPos, minZ, maxZ, speed, contactShadowTexture }) => {
  const ref = useRef<THREE.Group>(null);
  const dirRef = useRef(1);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!ref.current) return;
    ref.current.position.z += speed * dirRef.current * dt;
    if (ref.current.position.z > maxZ) {
      dirRef.current = -1;
      ref.current.rotation.y = Math.PI;
    } else if (ref.current.position.z < minZ) {
      dirRef.current = 1;
      ref.current.rotation.y = 0;
    }
  });

  return (
    <group ref={ref} position={[xPos, 0, initialZ]}>
      {contactShadowTexture && (
        <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.2, 3.2]} />
          <meshBasicMaterial map={contactShadowTexture} transparent opacity={0.5} depthWrite={false} />
        </mesh>
      )}
      <mesh position={[0, 0.65, -0.1]} castShadow>
        <boxGeometry args={[1.15, 0.85, 2.0]} />
        <meshStandardMaterial color="#eab308" metalness={0.3} roughness={0.42} />
      </mesh>
      <mesh position={[0, 0.72, -0.95]} castShadow>
        <boxGeometry args={[1.12, 0.92, 0.55]} />
        <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.55} />
      </mesh>
      <mesh position={[-0.45, 1.45, -0.15]}>
        <boxGeometry args={[0.07, 1.05, 0.07]} />
        <meshStandardMaterial color="#0f172a" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[0.45, 1.45, -0.15]}>
        <boxGeometry args={[0.07, 1.05, 0.07]} />
        <meshStandardMaterial color="#0f172a" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[0, 1.98, -0.15]}>
        <boxGeometry args={[1.0, 0.07, 1.1]} />
        <meshStandardMaterial color="#0f172a" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[0, 2.08, -0.35]}>
        <cylinderGeometry args={[0.08, 0.09, 0.14, 10]} />
        <meshStandardMaterial color="#00d8ff" emissive="#00d8ff" emissiveIntensity={2.5} />
      </mesh>
      <mesh position={[-0.36, 1.55, 0.98]} castShadow>
        <boxGeometry args={[0.1, 2.6, 0.12]} />
        <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.35} />
      </mesh>
      <mesh position={[0.36, 1.55, 0.98]} castShadow>
        <boxGeometry args={[0.1, 2.6, 0.12]} />
        <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.65, 1.48]} castShadow>
        <boxGeometry args={[1.05, 0.85, 1.05]} />
        <meshStandardMaterial color="#b48a5a" roughness={0.82} metalness={0.05} />
      </mesh>
      {[
        [-0.58, 0.28, 0.58],
        [0.58, 0.28, 0.58],
        [-0.54, 0.24, -0.78],
        [0.54, 0.24, -0.78],
      ].map(([wx, wy, wz], idx) => (
        <mesh key={idx} position={[wx, wy, wz]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[wy, wy, 0.22, 12]} />
          <meshStandardMaterial color="#111827" roughness={0.85} />
        </mesh>
      ))}
    </group>
  );
};

const OfficeWorkstationSuite: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  oakMat: THREE.Material;
  steelMat: THREE.Material;
  leatherMat: THREE.Material;
  screenTexture: THREE.Texture;
}> = ({ position, rotationY = 0, oakMat, steelMat, leatherMat, screenTexture }) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <mesh position={[0, 0.76, 0]} material={oakMat} castShadow receiveShadow>
      <boxGeometry args={[2.6, 0.08, 1.05]} />
    </mesh>
    <mesh position={[-1.15, 0.38, 0]} material={steelMat}>
      <boxGeometry args={[0.08, 0.74, 0.92]} />
    </mesh>
    <mesh position={[1.15, 0.38, 0]} material={steelMat}>
      <boxGeometry args={[0.08, 0.74, 0.92]} />
    </mesh>
    <mesh position={[0, 0.48, 0.82]} material={leatherMat} castShadow>
      <boxGeometry args={[0.58, 0.1, 0.54]} />
    </mesh>
    <mesh position={[0, 0.88, 1.06]} material={leatherMat} castShadow>
      <boxGeometry args={[0.54, 0.72, 0.1]} />
    </mesh>
    <mesh position={[0, 0.24, 0.82]} material={steelMat}>
      <cylinderGeometry args={[0.05, 0.24, 0.44, 8]} />
    </mesh>
    <mesh position={[0, 1.15, -0.28]} material={steelMat}>
      <boxGeometry args={[1.45, 0.62, 0.05]} />
    </mesh>
    <mesh position={[0, 1.15, -0.25]}>
      <planeGeometry args={[1.38, 0.56]} />
      <meshStandardMaterial
        map={screenTexture}
        emissive="#ffffff"
        emissiveMap={screenTexture}
        emissiveIntensity={0.85}
        roughness={0.2}
      />
    </mesh>
  </group>
);

/**
 * Hero Semi-Truck driving down C01 Highway toward Facility Entrance (scroll-coupled + continuous rolling loop)
 */
const HighwayHeroTruckRig: React.FC<{
  scrollProgressRef: React.MutableRefObject<number>;
  trailerTexture: THREE.Texture;
  contactShadowTexture: THREE.Texture;
  isSoftwareGl: boolean;
}> = ({ scrollProgressRef, trailerTexture, contactShadowTexture, isSoftwareGl }) => {
  const rigRef = useRef<THREE.Group>(null);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!rigRef.current) return;
    // Follows camera cleanly in C01 (progress 0 -> 0.22) from Z=+104 down to Z=+56 at facility gate
    const highwayFraction = THREE.MathUtils.clamp(scrollProgressRef.current / 0.25, 0, 1);
    const subtleMotion = Math.sin(clock.getElapsedTime() * 0.6) * 0.35;
    const targetZ = THREE.MathUtils.lerp(100, 56, highwayFraction) + subtleMotion;
    rigRef.current.position.z = THREE.MathUtils.damp(rigRef.current.position.z, targetZ, 6.5, dt);
  });

  return (
    <group ref={rigRef} position={[-3.2, 0, 100]}>
      <SemiTruck3D
        variant="dryvan"
        cabColor="#0047ff"
        position={[0, 0, 0]}
        rotation={[0, Math.PI, 0]}
        trailerTexture={trailerTexture}
        contactShadowTexture={contactShadowTexture}
        speed={4}
        isSoftwareGl={isSoftwareGl}
      />
    </group>
  );
};

export const LogisticsComplex3D: React.FC<LogisticsComplex3DProps> = ({
  isSoftwareGl,
  scrollProgressRef,
}) => {
  const { gl } = useThree();

  const textures = useMemo(() => {
    const maxAniso = gl.capabilities.getMaxAnisotropy();
    return createProceduralTextures(maxAniso);
  }, [gl]);

  useEffect(() => {
    return () => {
      textures.dispose();
    };
  }, [textures]);

  // Instanced Shrink-Wrapped Pallets inside C04 Warehouse Interior
  const palletMeshRef = useRef<THREE.InstancedMesh>(null);
  const palletCount = 240;

  useEffect(() => {
    const mesh = palletMeshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    const palette = ['#e2e8f0', '#cbd5e1', '#f8fafc', '#7dd3fc', '#bae6fd'];

    const rackXPositions = [-23, -14, 14, 23];
    const tiers = [1.0, 3.3, 5.6, 7.9];
    let idx = 0;

    for (let r = 0; r < rackXPositions.length; r++) {
      for (let t = 0; t < tiers.length; t++) {
        for (let zStep = 0; zStep < 15; zStep++) {
          if (idx >= palletCount) break;
          const z = -12 - zStep * 3.1;
          const xJitter = ((idx % 3) - 1) * 0.08;
          dummy.position.set(rackXPositions[r] + xJitter, tiers[t], z);
          dummy.scale.set(
            0.9 + (idx % 5) * 0.04,
            0.84 + (idx % 4) * 0.07,
            0.92 + (idx % 3) * 0.04
          );
          dummy.updateMatrix();
          mesh.setMatrixAt(idx, dummy.matrix);
          color.set(palette[idx % palette.length]);
          mesh.setColorAt(idx, color);
          idx++;
        }
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, []);

  const mats = useMemo(
    () => ({
      glass: new THREE.MeshPhysicalMaterial({
        color: '#7dd3fc',
        metalness: 0.1,
        roughness: 0.06,
        transmission: isSoftwareGl ? 0 : 0.68,
        transparent: true,
        opacity: isSoftwareGl ? 0.36 : 0.86,
      }),
      steel: new THREE.MeshStandardMaterial({
        color: '#1e293b',
        metalness: 0.72,
        roughness: 0.32,
      }),
      archWall: new THREE.MeshStandardMaterial({
        map: textures.corrugatedWall,
        bumpMap: textures.corrugatedWall,
        bumpScale: 0.08,
        color: '#8da0b8',
        metalness: 0.42,
        roughness: 0.46,
      }),
      ceilingPanel: new THREE.MeshStandardMaterial({
        color: '#131b26',
        metalness: 0.38,
        roughness: 0.56,
      }),
      oak: new THREE.MeshStandardMaterial({
        color: '#8c5a2b',
        metalness: 0.08,
        roughness: 0.48,
      }),
      stoneDesk: new THREE.MeshStandardMaterial({
        color: '#334155',
        metalness: 0.15,
        roughness: 0.28,
      }),
      leather: new THREE.MeshStandardMaterial({
        color: '#0f172a',
        metalness: 0.06,
        roughness: 0.62,
      }),
      amberGlow: new THREE.MeshStandardMaterial({
        color: '#00d4ff',
        emissive: '#00d4ff',
        emissiveIntensity: 1.9,
      }),
      coolLedGlow: new THREE.MeshStandardMaterial({
        color: '#f8fafc',
        emissive: '#e0f2fe',
        emissiveIntensity: 2.5,
      }),
      rackOrange: new THREE.MeshStandardMaterial({
        color: '#ea580c',
        metalness: 0.35,
        roughness: 0.44,
      }),
      yardGround: new THREE.MeshStandardMaterial({
        color: '#0c1118',
        roughness: 0.92,
        metalness: 0.04,
      }),
    }),
    [isSoftwareGl, textures]
  );

  const structuralRibZ = useMemo(() => {
    const list: number[] = [];
    for (let z = 0; z >= -98; z -= 14) list.push(z);
    return list;
  }, []);

  return (
    <group>
      {/* Continuous Exterior Grounds Beneath Highway, Facility Yard & Surrounding Campus */}
      <mesh position={[0, -0.04, 15]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[320, 380]} />
        <primitive object={mats.yardGround} attach="material" />
      </mesh>

      {/* ===================================================================== */}
      {/* C01: HIGHWAY (Z = +165 -> +52) — FOLLOW THE TRUCK                    */}
      {/* ===================================================================== */}
      <group>
        <mesh position={[0, 0.01, 108]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[18, 114]} />
          <meshStandardMaterial map={textures.highwayAsphalt} roughness={0.62} metalness={0.12} />
        </mesh>

        {/* Highway Guardrails */}
        <mesh position={[-9.5, 0.55, 108]} material={mats.steel}>
          <boxGeometry args={[0.25, 0.55, 112]} />
        </mesh>
        <mesh position={[9.5, 0.55, 108]} material={mats.steel}>
          <boxGeometry args={[0.25, 0.55, 112]} />
        </mesh>

        {/* Highway Streetlamps */}
        {[140, 116, 92, 68].map((lz) => (
          <React.Fragment key={lz}>
            <mesh position={[-10.2, 4.5, lz]} material={mats.steel}>
              <cylinderGeometry args={[0.12, 0.16, 9, 8]} />
            </mesh>
            <mesh position={[-8.8, 8.9, lz]} material={mats.amberGlow}>
              <boxGeometry args={[2.8, 0.18, 0.45]} />
            </mesh>
            <mesh position={[10.2, 4.5, lz]} material={mats.steel}>
              <cylinderGeometry args={[0.12, 0.16, 9, 8]} />
            </mesh>
            <mesh position={[8.8, 8.9, lz]} material={mats.amberGlow}>
              <boxGeometry args={[2.8, 0.18, 0.45]} />
            </mesh>
          </React.Fragment>
        ))}

        {/* Overhead Interstate Sign Gantry Framing Facility Ahead */}
        <group position={[0, 0, 74]}>
          <mesh position={[-10.5, 4.6, 0]} material={mats.steel} castShadow>
            <boxGeometry args={[0.55, 9.2, 0.55]} />
          </mesh>
          <mesh position={[10.5, 4.6, 0]} material={mats.steel} castShadow>
            <boxGeometry args={[0.55, 9.2, 0.55]} />
          </mesh>
          <mesh position={[0, 8.8, 0]} material={mats.steel}>
            <boxGeometry args={[22, 0.5, 0.5]} />
          </mesh>
          <mesh position={[0, 8.8, 0.34]}>
            <planeGeometry args={[12.5, 3.0]} />
            <meshStandardMaterial
              map={textures.highwaySign}
              emissive="#ffffff"
              emissiveMap={textures.highwaySign}
              emissiveIntensity={0.42}
              roughness={0.3}
            />
          </mesh>
        </group>

        {/* Moving Flagship Semi-Truck Rolling Toward the Facility */}
        <HighwayHeroTruckRig
          scrollProgressRef={scrollProgressRef}
          trailerTexture={textures.flagshipLivery}
          contactShadowTexture={textures.contactShadow}
          isSoftwareGl={isSoftwareGl}
        />
      </group>

      {/* ===================================================================== */}
      {/* C02: FACILITY ENTRANCE (Z = +52 -> +14) — APPROACH BUILDING           */}
      {/* ===================================================================== */}
      <group>
        {/* Main Paved Facility Approach & Exterior Truck Staging Apron */}
        <mesh position={[0, 0.015, 18]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[112, 68]} />
          <meshStandardMaterial map={textures.fleetHallFloor} roughness={0.28} metalness={0.18} />
        </mesh>

        {/* Security Gatehouse & Electronic Barrier Arm */}
        <group position={[-10.5, 0, 42]}>
          <mesh position={[0, 1.9, 0]} material={mats.steel} castShadow>
            <boxGeometry args={[4.4, 3.8, 5.2]} />
          </mesh>
          <mesh position={[0, 2.2, 0]} material={mats.glass}>
            <boxGeometry args={[4.5, 1.8, 4.6]} />
          </mesh>
          <mesh position={[0, 3.9, 0]} material={mats.amberGlow}>
            <boxGeometry args={[5.0, 0.22, 5.8]} />
          </mesh>
          {/* Barrier Arm */}
          <mesh position={[5.8, 1.15, 0]} material={mats.amberGlow}>
            <boxGeometry args={[7.2, 0.14, 0.14]} />
          </mesh>
        </group>

        {/* Illuminated Corporate Entrance Monument Signage Wall */}
        <group position={[11.5, 0, 40]} rotation={[0, -0.35, 0]}>
          <mesh position={[0, 2.8, 0]} material={mats.steel} castShadow>
            <boxGeometry args={[10.8, 5.6, 0.6]} />
          </mesh>
          <mesh position={[0, 3.0, 0.34]}>
            <planeGeometry args={[9.8, 2.5]} />
            <meshStandardMaterial
              map={textures.receptionSignage}
              emissive="#ffffff"
              emissiveMap={textures.receptionSignage}
              emissiveIntensity={0.48}
              roughness={0.28}
            />
          </mesh>
        </group>

        {/* Approach Light Bollards */}
        {[34, 24].map((bz) => (
          <React.Fragment key={bz}>
            <mesh position={[-7.8, 0.65, bz]} material={mats.amberGlow}>
              <cylinderGeometry args={[0.14, 0.14, 1.3, 8]} />
            </mesh>
            <mesh position={[7.8, 0.65, bz]} material={mats.amberGlow}>
              <cylinderGeometry args={[0.14, 0.14, 1.3, 8]} />
            </mesh>
          </React.Fragment>
        ))}

        {/* Exterior Fleet Lineup Flanking the Facility Apron */}
        <SemiTruck3D
          variant="reefer"
          cabColor="#0f172a"
          position={[-26, 0, 26]}
          rotation={[0, Math.PI * 0.5, 0]}
          contactShadowTexture={textures.contactShadow}
          isSoftwareGl={isSoftwareGl}
        />
        <SemiTruck3D
          variant="flatbed"
          cabColor="#7c2d12"
          position={[26, 0, 26]}
          rotation={[0, -Math.PI * 0.5, 0]}
          contactShadowTexture={textures.contactShadow}
          isSoftwareGl={isSoftwareGl}
        />
      </group>

      {/* ===================================================================== */}
      {/* C03: LOADING DOCK (Z = +18 -> -4) — MOVE INTO WAREHOUSE               */}
      {/* Main Building Facade at Z = +4 with Open Central Drive-In Portal      */}
      {/* ===================================================================== */}
      <group>
        {/* Front Building Facade flanking the 16m-wide Central Open Warehouse Portal */}
        <mesh position={[-25, 7, 4]} material={mats.archWall} castShadow receiveShadow>
          <boxGeometry args={[34, 14, 0.8]} />
        </mesh>
        <mesh position={[25, 7, 4]} material={mats.archWall} castShadow receiveShadow>
          <boxGeometry args={[34, 14, 0.8]} />
        </mesh>
        {/* Portal Header Fascia above Central Opening (Y = 9.5 -> 14.0) */}
        <mesh position={[0, 11.75, 4]} material={mats.steel} castShadow>
          <boxGeometry args={[16.8, 4.5, 1.0]} />
        </mesh>
        <mesh position={[0, 11.8, 4.55]}>
          <planeGeometry args={[12.8, 3.0]} />
          <meshStandardMaterial
            map={textures.receptionSignage}
            emissive="#ffffff"
            emissiveMap={textures.receptionSignage}
            emissiveIntensity={0.45}
          />
        </mesh>
        <mesh position={[0, 9.45, 4.6]} material={mats.amberGlow}>
          <boxGeometry args={[16.2, 0.22, 0.25]} />
        </mesh>

        {/* Active Dock Bay Doors & Docked Semi-Trucks Left & Right of Central Portal */}
        {[-32, -23, -14, 14, 23, 32].map((bx, idx) => (
          <group key={bx} position={[bx, 0, 4.55]}>
            <mesh position={[0, 2.6, 0]}>
              <boxGeometry args={[4.2, 4.8, 0.22]} />
              <meshStandardMaterial
                map={textures.glazedBayDoor}
                emissive="#bae6fd"
                emissiveMap={textures.glazedBayDoor}
                emissiveIntensity={0.62}
                metalness={0.35}
                roughness={0.22}
              />
            </mesh>
            <mesh position={[0, 5.7, 0.08]}>
              <planeGeometry args={[1.35, 1.35]} />
              <meshStandardMaterial map={textures.baySigns[idx]} roughness={0.35} />
            </mesh>
          </group>
        ))}

        {/* Docked Semi-Trucks at Bays 02 & 05 */}
        <SemiTruck3D
          variant="dryvan"
          cabColor="#1e293b"
          position={[-23, 0, 16.5]}
          rotation={[0, 0, 0]}
          trailerTexture={textures.trailerLivery}
          contactShadowTexture={textures.contactShadow}
          isSoftwareGl={isSoftwareGl}
        />
        <SemiTruck3D
          variant="lowboy"
          cabColor="#1d4ed8"
          position={[23, 0, 16.5]}
          rotation={[0, 0, 0]}
          contactShadowTexture={textures.contactShadow}
          isSoftwareGl={isSoftwareGl}
        />
      </group>

      {/* ===================================================================== */}
      {/* C04 & C05: MAIN ARCHITECTURAL BUILDING SHELL (X: [-42,+42], Z: [+4,-104]) */}
      {/* ===================================================================== */}
      <group>
        {/* West & East Structural Enclosure Walls */}
        <mesh position={[-42, 7, -50]} material={mats.archWall} receiveShadow>
          <boxGeometry args={[0.8, 14, 108]} />
        </mesh>
        <mesh position={[42, 7, -50]} material={mats.archWall} receiveShadow>
          <boxGeometry args={[0.8, 14, 108]} />
        </mesh>

        {/* North Office Curtain Wall (Split with 10m Open Observation Gallery Terrace for C05 -> C06 exit!) */}
        <mesh position={[-23.5, 7, -104]} material={mats.glass}>
          <boxGeometry args={[37, 14, 0.24]} />
        </mesh>
        <mesh position={[23.5, 7, -104]} material={mats.glass}>
          <boxGeometry args={[37, 14, 0.24]} />
        </mesh>
        <mesh position={[0, 12.2, -104]} material={mats.steel}>
          <boxGeometry args={[10.4, 3.6, 0.45]} />
        </mesh>

        {/* Continuous Roof Deck + Exterior Skylight Monitor Strips (Visible in C06 Aerial!) */}
        <mesh position={[0, 14.2, -50]} material={mats.ceilingPanel} receiveShadow>
          <boxGeometry args={[85, 0.5, 109]} />
        </mesh>
        {[-12, -34, -56, -78].map((sz) => (
          <mesh key={sz} position={[0, 14.55, sz]} material={mats.coolLedGlow}>
            <boxGeometry args={[32, 0.28, 3.4]} />
          </mesh>
        ))}

        {/* Interior Steel Trusses & High-Bay Linear LEDs */}
        {structuralRibZ.map((rz) => (
          <group key={rz} position={[0, 0, rz]}>
            <mesh position={[-40.8, 7, 0]} material={mats.steel}>
              <boxGeometry args={[0.8, 14, 0.8]} />
            </mesh>
            <mesh position={[40.8, 7, 0]} material={mats.steel}>
              <boxGeometry args={[0.8, 14, 0.8]} />
            </mesh>
            <mesh position={[0, 13.2, 0]} material={mats.steel}>
              <boxGeometry args={[82, 0.7, 0.6]} />
            </mesh>
            <mesh position={[0, 12.75, 0]} material={mats.coolLedGlow}>
              <boxGeometry args={[18, 0.14, 0.5]} />
            </mesh>
          </group>
        ))}

        {/* =================================================================== */}
        {/* C04: WAREHOUSE INTERIOR (Z = +4 -> -60) — REVEAL OPERATIONS         */}
        {/* =================================================================== */}
        <mesh position={[0, 0.02, -30]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[84, 68]} />
          <meshStandardMaterial
            map={textures.warehouseFloor}
            roughness={0.18}
            metalness={0.25}
            envMapIntensity={1.5}
          />
        </mesh>

        {/* Center Aisle Overhead LED Strip Fixtures */}
        {[-10, -22, -34, -46, -58].map((lz) => (
          <mesh key={lz} position={[0, 11.4, lz]} material={mats.coolLedGlow}>
            <boxGeometry args={[1.4, 0.14, 4.2]} />
          </mesh>
        ))}

        {/* 4 Industrial High-Bay Pallet Racking Rows */}
        {[-23, -14, 14, 23].map((rx, rIdx) => (
          <group key={rIdx} position={[rx, 0, -34]}>
            {[0.8, 3.1, 5.4, 7.7].map((ry, bIdx) => (
              <mesh key={bIdx} position={[0, ry, 0]} material={mats.rackOrange}>
                <boxGeometry args={[2.3, 0.16, 48]} />
              </mesh>
            ))}
            {[-24, -16, -8, 0, 8, 16, 24].map((uz, uIdx) => (
              <mesh key={uIdx} position={[0, 4.4, uz]} material={mats.steel}>
                <boxGeometry args={[2.4, 8.8, 0.2]} />
              </mesh>
            ))}
          </group>
        ))}

        {/* Instanced Shrink-Wrapped Cargo Pallets */}
        <instancedMesh
          ref={palletMeshRef}
          args={[undefined, undefined, palletCount]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[1.7, 1.45, 1.9]} />
          <meshStandardMaterial
            map={textures.shrinkWrappedPallet}
            roughness={0.32}
            metalness={0.14}
            envMapIntensity={1.25}
          />
        </instancedMesh>

        {/* Active Forklifts Operating Inside Warehouse Aisle */}
        <Forklift3D
          initialZ={-18}
          xPos={-6.0}
          minZ={-54}
          maxZ={-10}
          speed={3.4}
          contactShadowTexture={textures.contactShadow}
        />
        <Forklift3D
          initialZ={-48}
          xPos={6.0}
          minZ={-54}
          maxZ={-10}
          speed={4.0}
          contactShadowTexture={textures.contactShadow}
        />

        {/* =================================================================== */}
        {/* C05: OFFICE INTERIOR / CONTROL CENTRE (Z = -62 -> -104, Y = 4.2m)   */}
        {/* =================================================================== */}
        <group position={[0, 0, -83]}>
          {/* Lower Terrazzo Floor beneath Control Centre Mezzanine */}
          <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[84, 44]} />
            <meshStandardMaterial
              map={textures.receptionTerrazzo}
              roughness={0.18}
              metalness={0.28}
              envMapIntensity={1.5}
            />
          </mesh>

          {/* Elevated Operations Control Mezzanine Slab (Y = 4.2m) */}
          <mesh position={[0, 4.2, 0]} material={mats.steel} receiveShadow>
            <boxGeometry args={[54, 0.45, 42]} />
          </mesh>

          {/* Split Glass Front Wall Overlooking Warehouse (9m Clear Central Camera Portal!) */}
          <mesh position={[-15.5, 6.8, 20.8]} material={mats.glass}>
            <boxGeometry args={[22, 4.8, 0.14]} />
          </mesh>
          <mesh position={[15.5, 6.8, 20.8]} material={mats.glass}>
            <boxGeometry args={[22, 4.8, 0.14]} />
          </mesh>
          <mesh position={[-4.5, 6.8, 20.8]} material={mats.steel}>
            <boxGeometry args={[0.25, 4.9, 0.25]} />
          </mesh>
          <mesh position={[4.5, 6.8, 20.8]} material={mats.steel}>
            <boxGeometry args={[0.25, 4.9, 0.25]} />
          </mesh>
          <mesh position={[0, 9.0, 20.8]} material={mats.steel}>
            <boxGeometry args={[9.2, 0.5, 0.25]} />
          </mesh>

          {/* Control Centre Dispatch Workstations */}
          {[-9, 9].map((dx, i) => (
            <OfficeWorkstationSuite
              key={i}
              position={[dx, 4.42, 8]}
              rotationY={dx < 0 ? 0.42 : -0.42}
              oakMat={mats.oak}
              steelMat={mats.steel}
              leatherMat={mats.leather}
              screenTexture={textures.dispatchScreen}
            />
          ))}
          {[-10, 10].map((dx, i) => (
            <OfficeWorkstationSuite
              key={`row2-${i}`}
              position={[dx, 4.42, -1]}
              rotationY={dx < 0 ? 0.28 : -0.28}
              oakMat={mats.oak}
              steelMat={mats.steel}
              leatherMat={mats.leather}
              screenTexture={textures.trackingWallScreen}
            />
          ))}

          {/* Giant Curved 3-Panel Operations & Tracking Wall (Split Center Clear of Exit Path) */}
          <group position={[0, 4.42, -12]}>
            <mesh position={[0, 3.1, 0]} material={mats.steel}>
              <boxGeometry args={[12.8, 5.0, 0.25]} />
            </mesh>
            <mesh position={[0, 3.1, 0.16]}>
              <planeGeometry args={[12.2, 4.5]} />
              <meshStandardMaterial
                map={textures.trackingWallScreen}
                emissive="#ffffff"
                emissiveMap={textures.trackingWallScreen}
                emissiveIntensity={0.9}
                roughness={0.2}
              />
            </mesh>
            <group position={[-9.2, 3.1, 1.8]} rotation={[0, 0.38, 0]}>
              <mesh material={mats.steel}>
                <boxGeometry args={[5.8, 4.4, 0.22]} />
              </mesh>
              <mesh position={[0, 0, 0.14]}>
                <planeGeometry args={[5.4, 4.0]} />
                <meshStandardMaterial
                  map={textures.dispatchScreen}
                  emissive="#ffffff"
                  emissiveMap={textures.dispatchScreen}
                  emissiveIntensity={0.85}
                />
              </mesh>
            </group>
            <group position={[9.2, 3.1, 1.8]} rotation={[0, -0.38, 0]}>
              <mesh material={mats.steel}>
                <boxGeometry args={[5.8, 4.4, 0.22]} />
              </mesh>
              <mesh position={[0, 0, 0.14]}>
                <planeGeometry args={[5.4, 4.0]} />
                <meshStandardMaterial
                  map={textures.dispatchScreen}
                  emissive="#ffffff"
                  emissiveMap={textures.dispatchScreen}
                  emissiveIntensity={0.85}
                />
              </mesh>
            </group>
          </group>

          <pointLight position={[0, 9.2, 6]} color="#e0f2fe" intensity={34} distance={38} decay={1.45} />
          <pointLight position={[0, 9.2, -9]} color="#bae6fd" intensity={32} distance={38} decay={1.45} />
        </group>
      </group>

      {/* ===================================================================== */}
      {/* C06: EXTERIOR YARD STAGING & PERIMETER FOR WHOLE FACILITY AERIAL VIEW */}
      {/* ===================================================================== */}
      <group>
        {/* East Side Exterior Fleet Parking Pad */}
        <mesh position={[58, 0.012, -38]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[28, 128]} />
          <meshStandardMaterial map={textures.fleetHallFloor} roughness={0.35} metalness={0.14} />
        </mesh>
        {[-12, -32, -52, -72].map((pz, idx) => (
          <SemiTruck3D
            key={pz}
            variant={idx % 2 === 0 ? 'dryvan' : 'reefer'}
            cabColor={idx % 2 === 0 ? '#1e293b' : '#0047ff'}
            position={[58, 0, pz]}
            rotation={[0, -Math.PI / 2, 0]}
            trailerTexture={textures.trailerLivery}
            contactShadowTexture={textures.contactShadow}
            isSoftwareGl={isSoftwareGl}
          />
        ))}
        {/* Rooftop HVAC & Mechanical Units visible during Aerial Reveal */}
        {[-18, 18].map((hx) =>
          [-26, -54, -82].map((hz) => (
            <mesh key={`${hx}-${hz}`} position={[hx, 15.1, hz]} material={mats.steel} castShadow>
              <boxGeometry args={[4.4, 1.3, 3.2]} />
            </mesh>
          ))
        )}
      </group>
    </group>
  );
};
