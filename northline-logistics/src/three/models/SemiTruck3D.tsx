import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

export type TruckVariant = 'dryvan' | 'reefer' | 'flatbed' | 'box' | 'lowboy';

interface SemiTruck3DProps {
  variant?: TruckVariant;
  cabColor?: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  trailerTexture?: THREE.Texture;
  contactShadowTexture?: THREE.Texture;
  speed?: number; // If > 0, spins wheels and animates along Z patrol loop
  patrolBoundsZ?: [number, number];
  isSoftwareGl?: boolean;
}

const CAB_PROFILE_SHAPE = (() => {
  const s = new THREE.Shape();
  // Side profile of an aerodynamic Class 8 sleeper cab (length along X before rotation, Y height)
  s.moveTo(-1.8, 0.55);
  s.lineTo(1.7, 0.55);
  s.lineTo(1.75, 1.45); // Front grille top
  s.lineTo(0.85, 1.82); // Hood slope
  s.lineTo(0.42, 2.72); // Windshield rake
  s.lineTo(-0.35, 3.15); // Sleeper aero fairing peak
  s.lineTo(-1.75, 3.15); // Sleeper roof rear
  s.lineTo(-1.8, 0.55);
  return s;
})();

const WHEEL_POSITIONS_SEMI: Array<[number, number, number]> = [
  // Front steer axle
  [-1.08, 0.48, 3.25],
  [1.08, 0.48, 3.25],
  // Tandem drive axles
  [-1.08, 0.48, 0.4],
  [1.08, 0.48, 0.4],
  [-1.08, 0.48, -0.7],
  [1.08, 0.48, -0.7],
  // Trailer tandem axles
  [-1.08, 0.48, -7.8],
  [1.08, 0.48, -7.8],
  [-1.08, 0.48, -9.0],
  [1.08, 0.48, -9.0],
];

const WHEEL_POSITIONS_BOX: Array<[number, number, number]> = [
  [-0.98, 0.44, 2.1],
  [0.98, 0.44, 2.1],
  [-0.98, 0.44, -2.2],
  [0.98, 0.44, -2.2],
];

export const SemiTruck3D: React.FC<SemiTruck3DProps> = ({
  variant = 'dryvan',
  cabColor = '#1e293b',
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  trailerTexture,
  contactShadowTexture,
  speed = 0,
  patrolBoundsZ,
  isSoftwareGl = false,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const wheelRefs = useRef<Array<THREE.Group | null>>([]);

  const cabGeometry = useMemo(() => {
    const geom = new THREE.ExtrudeGeometry(CAB_PROFILE_SHAPE, {
      depth: 2.15,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.06,
      bevelSegments: 2,
    });
    // Center Z depth to [-1.075, 1.075] and rotate so profile faces +Z forward
    geom.translate(0, 0, -1.075);
    geom.rotateY(-Math.PI / 2);
    geom.computeVertexNormals();
    return geom;
  }, []);

  const materials = useMemo(() => {
    return {
      cabPaint: new THREE.MeshPhysicalMaterial({
        color: cabColor,
        metalness: 0.55,
        roughness: 0.28,
        clearcoat: 0.8,
        clearcoatRoughness: 0.16,
      }),
      chrome: new THREE.MeshStandardMaterial({
        color: '#e2e8f0',
        metalness: 0.92,
        roughness: 0.16,
      }),
      chassisSteel: new THREE.MeshStandardMaterial({
        color: '#111827',
        metalness: 0.5,
        roughness: 0.62,
      }),
      rubber: new THREE.MeshStandardMaterial({
        color: '#17191e',
        metalness: 0.04,
        roughness: 0.88,
      }),
      glass: new THREE.MeshPhysicalMaterial({
        color: '#0f172a',
        metalness: 0.1,
        roughness: 0.08,
        transmission: isSoftwareGl ? 0 : 0.35,
        transparent: true,
        opacity: isSoftwareGl ? 0.82 : 0.95,
      }),
      trailerMetal: new THREE.MeshStandardMaterial({
        color: variant === 'reefer' ? '#f8fafc' : '#cbd5e1',
        map: variant === 'dryvan' && trailerTexture ? trailerTexture : null,
        metalness: variant === 'reefer' ? 0.25 : 0.45,
        roughness: variant === 'reefer' ? 0.35 : 0.38,
      }),
      flatbedDeck: new THREE.MeshStandardMaterial({
        color: '#334155',
        metalness: 0.6,
        roughness: 0.52,
      }),
      amberLight: new THREE.MeshStandardMaterial({
        color: '#00d8ff',
        emissive: '#00b4ff',
        emissiveIntensity: 2.2,
      }),
      headlight: new THREE.MeshStandardMaterial({
        color: '#f0f9ff',
        emissive: '#bae6fd',
        emissiveIntensity: 3.0,
      }),
      taillight: new THREE.MeshStandardMaterial({
        color: '#ef4444',
        emissive: '#dc2626',
        emissiveIntensity: 2.0,
      }),
      cargoAmber: new THREE.MeshStandardMaterial({
        color: '#0047ff',
        metalness: 0.45,
        roughness: 0.4,
      }),
    };
  }, [cabColor, variant, trailerTexture, isSoftwareGl]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (speed !== 0) {
      const wheelSpin = (speed * dt) / 0.48;
      for (let i = 0; i < wheelRefs.current.length; i++) {
        const w = wheelRefs.current[i];
        if (w) w.rotation.x += wheelSpin;
      }
      if (groupRef.current && patrolBoundsZ) {
        const [minZ, maxZ] = patrolBoundsZ;
        groupRef.current.position.z += speed * dt;
        if (speed > 0 && groupRef.current.position.z > maxZ) {
          groupRef.current.position.z = minZ;
        } else if (speed < 0 && groupRef.current.position.z < minZ) {
          groupRef.current.position.z = maxZ;
        }
      }
    }
  });

  const wheels = variant === 'box' ? WHEEL_POSITIONS_BOX : WHEEL_POSITIONS_SEMI;

  return (
    <group ref={groupRef} position={position} rotation={rotation}>
      {/* Contact Shadow Grounding Plane */}
      {contactShadowTexture && (
        <mesh
          position={[0, 0.025, variant === 'box' ? 0 : -2.8]}
          rotation={[-Math.PI / 2, 0, 0]}
          renderOrder={1}
        >
          <planeGeometry args={[3.8, variant === 'box' ? 7.6 : 15.8]} />
          <meshBasicMaterial
            map={contactShadowTexture}
            transparent
            opacity={0.58}
            depthWrite={false}
            polygonOffset
            polygonOffsetFactor={-1}
          />
        </mesh>
      )}

      {/* === TRACTOR CHASSIS & CAB === */}
      {variant !== 'box' ? (
        <group position={[0, 0, 2.2]}>
          {/* Steel chassis rails */}
          <mesh position={[-0.45, 0.62, -1.2]} material={materials.chassisSteel} castShadow>
            <boxGeometry args={[0.16, 0.24, 6.2]} />
          </mesh>
          <mesh position={[0.45, 0.62, -1.2]} material={materials.chassisSteel} castShadow>
            <boxGeometry args={[0.16, 0.24, 6.2]} />
          </mesh>

          {/* Extruded aerodynamic sleeper cab */}
          <mesh geometry={cabGeometry} material={materials.cabPaint} castShadow receiveShadow />

          {/* Tinted wraparound windshield */}
          <mesh position={[0, 2.28, 0.72]} rotation={[-0.42, 0, 0]} material={materials.glass}>
            <boxGeometry args={[1.95, 0.72, 0.08]} />
          </mesh>

          {/* Side cab windows */}
          <mesh position={[-1.09, 2.25, -0.05]} material={materials.glass}>
            <boxGeometry args={[0.04, 0.56, 0.95]} />
          </mesh>
          <mesh position={[1.09, 2.25, -0.05]} material={materials.glass}>
            <boxGeometry args={[0.04, 0.56, 0.95]} />
          </mesh>

          {/* Chrome grille & front bumper */}
          <mesh position={[0, 1.12, 1.78]} material={materials.chrome} castShadow>
            <boxGeometry args={[1.45, 0.85, 0.12]} />
          </mesh>
          <mesh position={[0, 0.54, 1.84]} material={materials.chrome} castShadow>
            <boxGeometry args={[2.32, 0.28, 0.22]} />
          </mesh>

          {/* Headlights & Amber roof clearance beacons */}
          <mesh position={[-0.86, 0.96, 1.81]} material={materials.headlight}>
            <boxGeometry args={[0.28, 0.14, 0.06]} />
          </mesh>
          <mesh position={[0.86, 0.96, 1.81]} material={materials.headlight}>
            <boxGeometry args={[0.28, 0.14, 0.06]} />
          </mesh>
          {[-0.55, 0, 0.55].map((xPos, idx) => (
            <mesh key={idx} position={[xPos, 3.22, -0.25]} material={materials.amberLight}>
              <boxGeometry args={[0.14, 0.06, 0.1]} />
            </mesh>
          ))}

          {/* Dual Saddle Fuel Tanks */}
          <mesh position={[-0.95, 0.58, -0.4]} rotation={[Math.PI / 2, 0, 0]} material={materials.chrome} castShadow>
            <cylinderGeometry args={[0.26, 0.26, 1.4, 14]} />
          </mesh>
          <mesh position={[0.95, 0.58, -0.4]} rotation={[Math.PI / 2, 0, 0]} material={materials.chrome} castShadow>
            <cylinderGeometry args={[0.26, 0.26, 1.4, 14]} />
          </mesh>

          {/* Dual Vertical Chrome Exhaust Stacks */}
          <mesh position={[-0.98, 2.25, -1.72]} material={materials.chrome} castShadow>
            <cylinderGeometry args={[0.06, 0.07, 2.6, 10]} />
          </mesh>
          <mesh position={[0.98, 2.25, -1.72]} material={materials.chrome} castShadow>
            <cylinderGeometry args={[0.06, 0.07, 2.6, 10]} />
          </mesh>

          {/* Side Mirrors */}
          <mesh position={[-1.24, 2.15, 0.45]} material={materials.chrome}>
            <boxGeometry args={[0.1, 0.42, 0.18]} />
          </mesh>
          <mesh position={[1.24, 2.15, 0.45]} material={materials.chrome}>
            <boxGeometry args={[0.1, 0.42, 0.18]} />
          </mesh>
        </group>
      ) : (
        /* === MEDIUM-DUTY BOX TRUCK === */
        <group>
          <mesh position={[0, 1.48, 2.05]} material={materials.cabPaint} castShadow receiveShadow>
            <boxGeometry args={[2.15, 1.75, 2.1]} />
          </mesh>
          <mesh position={[0, 1.75, 3.12]} material={materials.glass}>
            <boxGeometry args={[1.95, 0.72, 0.06]} />
          </mesh>
          <mesh position={[0, 0.85, 3.13]} material={materials.chrome}>
            <boxGeometry args={[1.45, 0.48, 0.08]} />
          </mesh>
          <mesh position={[-0.82, 0.78, 3.14]} material={materials.headlight}>
            <boxGeometry args={[0.24, 0.14, 0.05]} />
          </mesh>
          <mesh position={[0.82, 0.78, 3.14]} material={materials.headlight}>
            <boxGeometry args={[0.24, 0.14, 0.05]} />
          </mesh>
          {/* Cargo Box Body */}
          <mesh position={[0, 2.08, -1.3]} material={materials.trailerMetal} castShadow receiveShadow>
            <boxGeometry args={[2.38, 2.55, 5.1]} />
          </mesh>
          <mesh position={[0, 0.74, -1.2]} material={materials.chassisSteel}>
            <boxGeometry args={[1.2, 0.22, 6.2]} />
          </mesh>
        </group>
      )}

      {/* === TRAILERS FOR CLASS 8 UNITS === */}
      {(variant === 'dryvan' || variant === 'reefer') && (
        <group position={[0, 0, -4.4]}>
          {/* Trailer Main Box */}
          <mesh position={[0, 2.38, 0]} material={materials.trailerMetal} castShadow receiveShadow>
            <boxGeometry args={[2.48, 2.95, 11.4]} />
          </mesh>
          {/* Underride chassis & landing gear */}
          <mesh position={[0, 0.84, 0]} material={materials.chassisSteel}>
            <boxGeometry args={[1.8, 0.2, 10.8]} />
          </mesh>
          <mesh position={[-0.7, 0.56, 3.6]} material={materials.chassisSteel}>
            <boxGeometry args={[0.14, 0.75, 0.14]} />
          </mesh>
          <mesh position={[0.7, 0.56, 3.6]} material={materials.chassisSteel}>
            <boxGeometry args={[0.14, 0.75, 0.14]} />
          </mesh>
          {/* Rear taillights */}
          <mesh position={[-1.05, 1.05, -5.72]} material={materials.taillight}>
            <boxGeometry args={[0.22, 0.12, 0.05]} />
          </mesh>
          <mesh position={[1.05, 1.05, -5.72]} material={materials.taillight}>
            <boxGeometry args={[0.22, 0.12, 0.05]} />
          </mesh>
          {/* Reefer Front Cooling Unit */}
          {variant === 'reefer' && (
            <group position={[0, 2.85, 5.9]}>
              <mesh material={materials.chrome} castShadow>
                <boxGeometry args={[1.85, 1.45, 0.45]} />
              </mesh>
              <mesh position={[0, 0.1, 0.24]} material={materials.chassisSteel}>
                <boxGeometry args={[1.2, 0.75, 0.05]} />
              </mesh>
            </group>
          )}
        </group>
      )}

      {(variant === 'flatbed' || variant === 'lowboy') && (
        <group position={[0, 0, -4.4]}>
          {/* Heavy Steel Deck */}
          <mesh
            position={[0, variant === 'lowboy' ? 0.82 : 1.15, 0]}
            material={materials.flatbedDeck}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[2.54, 0.28, 11.4]} />
          </mesh>
          {/* Gooseneck / Headache Rack */}
          <mesh position={[0, 2.15, 5.55]} material={materials.chrome} castShadow>
            <boxGeometry args={[2.35, 1.85, 0.2]} />
          </mesh>
          {/* Strapped Heavy Industrial Cargo (Steel Coils / Machinery Module) */}
          <mesh
            position={[0, variant === 'lowboy' ? 1.75 : 1.95, 1.5]}
            rotation={[0, 0, Math.PI / 2]}
            material={materials.cargoAmber}
            castShadow
          >
            <cylinderGeometry args={[0.72, 0.72, 1.65, 18]} />
          </mesh>
          <mesh
            position={[0, variant === 'lowboy' ? 1.72 : 1.98, -2.1]}
            material={materials.chrome}
            castShadow
          >
            <boxGeometry args={[1.9, 1.45, 2.8]} />
          </mesh>
          {/* Rear taillights */}
          <mesh position={[-1.08, 0.92, -5.72]} material={materials.taillight}>
            <boxGeometry args={[0.24, 0.12, 0.05]} />
          </mesh>
          <mesh position={[1.08, 0.92, -5.72]} material={materials.taillight}>
            <boxGeometry args={[0.24, 0.12, 0.05]} />
          </mesh>
        </group>
      )}

      {/* === WHEELS (RUBBER TIRES + POLISHED ALLOY RIMS) === */}
      {wheels.map(([wx, wy, wz], idx) => (
        <group
          key={idx}
          ref={(el) => {
            wheelRefs.current[idx] = el;
          }}
          position={[wx, wy, wz]}
        >
          <mesh rotation={[0, 0, Math.PI / 2]} material={materials.rubber} castShadow>
            <cylinderGeometry args={[0.48, 0.48, 0.34, 16]} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} material={materials.chrome}>
            <cylinderGeometry args={[0.26, 0.26, 0.36, 12]} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
