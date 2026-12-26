import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';

export function detectWebGLSupport(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl')),
    );
  } catch {
    return false;
  }
}

class SceneErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

/* Monumental Pointed Arabian Arch crafted via ExtrudeGeometry */
function ArabianArch({ archRef }: { archRef: React.RefObject<THREE.Group> }) {
  const { outerGeo, innerTrimGeo } = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-4.8, -2.5);
    shape.lineTo(-4.8, 5.2);
    shape.lineTo(4.8, 5.2);
    shape.lineTo(4.8, -2.5);
    shape.lineTo(2.65, -2.5);
    shape.lineTo(2.65, 1.45);
    // Pointed Islamic ogee/horseshoe curve
    shape.bezierCurveTo(2.65, 3.0, 1.25, 3.85, 0, 4.42);
    shape.bezierCurveTo(-1.25, 3.85, -2.65, 3.0, -2.65, 1.45);
    shape.lineTo(-2.65, -2.5);
    shape.closePath();

    const outer = new THREE.ExtrudeGeometry(shape, {
      depth: 0.72,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.06,
      bevelSegments: 3,
      curveSegments: 32,
    });
    outer.center();

    // Inner gold inlay frame
    const trimShape = new THREE.Shape();
    trimShape.moveTo(-2.72, -2.45);
    trimShape.lineTo(-2.72, 1.48);
    trimShape.bezierCurveTo(-2.72, 3.08, -1.3, 3.96, 0, 4.55);
    trimShape.bezierCurveTo(1.3, 3.96, 2.72, 3.08, 2.72, 1.48);
    trimShape.lineTo(2.72, -2.45);
    trimShape.lineTo(2.58, -2.45);
    trimShape.lineTo(2.58, 1.45);
    trimShape.bezierCurveTo(2.58, 2.96, 1.2, 3.8, 0, 4.38);
    trimShape.bezierCurveTo(-1.2, 3.8, -2.58, 2.96, -2.58, 1.45);
    trimShape.lineTo(-2.58, -2.45);
    trimShape.closePath();

    const trim = new THREE.ExtrudeGeometry(trimShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 2,
      curveSegments: 32,
    });
    trim.center();

    return { outerGeo: outer, innerTrimGeo: trim };
  }, []);

  return (
    <group ref={archRef} position={[0, 0.9, -2.9]}>
      <mesh geometry={outerGeo} castShadow receiveShadow>
        <meshStandardMaterial color="#171411" roughness={0.78} metalness={0.18} />
      </mesh>
      <mesh geometry={innerTrimGeo} position={[0, 0.02, 0.36]}>
        <meshStandardMaterial color="#c9a24b" roughness={0.34} metalness={0.86} />
      </mesh>
      {/* Left & Right Pillar Capitals */}
      {[-2.8, 2.8].map((x) => (
        <group key={x} position={[x, -0.35, 0.42]}>
          <mesh>
            <cylinderGeometry args={[0.16, 0.18, 2.9, 16]} />
            <meshStandardMaterial color="#241e17" roughness={0.55} metalness={0.4} />
          </mesh>
          <mesh position={[0, 1.5, 0]}>
            <cylinderGeometry args={[0.25, 0.17, 0.24, 16]} />
            <meshStandardMaterial color="#c9a24b" roughness={0.32} metalness={0.88} />
          </mesh>
          <mesh position={[0, -1.52, 0]}>
            <boxGeometry args={[0.48, 0.26, 0.48]} />
            <meshStandardMaterial color="#b38d3e" roughness={0.38} metalness={0.8} />
          </mesh>
        </group>
      ))}
      {/* Keystone Diamond */}
      <mesh position={[0, 3.35, 0.44]} rotation={[0, 0, Math.PI / 4]}>
        <boxGeometry args={[0.32, 0.32, 0.14]} />
        <meshStandardMaterial color="#d8b25a" roughness={0.28} metalness={0.92} emissive="#c9a24b" emissiveIntensity={0.22} />
      </mesh>
    </group>
  );
}

/* Ornate Hanging Pierced Arabian Brass Lantern */
function ArabianLantern({
  position,
  phaseOffset = 0,
  lightRef,
  glowRef,
}: {
  position: [number, number, number];
  phaseOffset?: number;
  lightRef: React.RefObject<THREE.PointLight>;
  glowRef: React.RefObject<THREE.MeshStandardMaterial>;
}) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.rotation.z = Math.sin(t * 0.65 + phaseOffset) * 0.035;
    groupRef.current.rotation.x = Math.cos(t * 0.5 + phaseOffset) * 0.02;
  });

  return (
    <group ref={groupRef} position={position}>
      {/* Suspension Chain */}
      <mesh position={[0, 1.8, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 3.2, 8]} />
        <meshStandardMaterial color="#a68135" metalness={0.9} roughness={0.3} />
      </mesh>
      {/* Top Finial & Dome */}
      <mesh position={[0, 0.55, 0]}>
        <coneGeometry args={[0.24, 0.38, 8]} />
        <meshStandardMaterial color="#c9a24b" metalness={0.9} roughness={0.26} />
      </mesh>
      <mesh position={[0, 0.32, 0]}>
        <cylinderGeometry args={[0.3, 0.25, 0.1, 8]} />
        <meshStandardMaterial color="#b38c39" metalness={0.88} roughness={0.3} />
      </mesh>
      {/* Glowing Amber Core */}
      <mesh position={[0, -0.05, 0]}>
        <cylinderGeometry args={[0.19, 0.15, 0.62, 8]} />
        <meshStandardMaterial
          ref={glowRef}
          color="#ffd28a"
          emissive="#f29b38"
          emissiveIntensity={0}
          roughness={0.25}
          transparent
          opacity={0.92}
        />
      </mesh>
      {/* Brass Cage Ribs */}
      {Array.from({ length: 8 }).map((_, i) => {
        const angle = (i / 8) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(angle) * 0.23, -0.05, Math.sin(angle) * 0.23]}>
            <cylinderGeometry args={[0.016, 0.014, 0.68, 6]} />
            <meshStandardMaterial color="#c9a24b" metalness={0.92} roughness={0.28} />
          </mesh>
        );
      })}
      {/* Bottom Base */}
      <mesh position={[0, -0.44, 0]}>
        <coneGeometry args={[0.24, 0.28, 8]} />
        <meshStandardMaterial color="#b8903b" metalness={0.9} roughness={0.3} />
      </mesh>
      <pointLight
        ref={lightRef}
        color="#ffad54"
        intensity={0}
        distance={9}
        decay={2}
        position={[0, -0.05, 0.1]}
      />
    </group>
  );
}

/* Sculptural 3D Hammered Brass Mandi Platter with Saffron Rice, Spiced Chicken & Dip Bowls */
function MandiPlatter({ platterRef }: { platterRef: React.RefObject<THREE.Group> }) {
  const riceGeoRef = useRef<THREE.InstancedMesh>(null);
  const almondRef = useRef<THREE.InstancedMesh>(null);
  const steamRef = useRef<THREE.Group>(null);

  const trayGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(1.42, 0),
      new THREE.Vector2(1.66, 0.06),
      new THREE.Vector2(1.94, 0.22),
      new THREE.Vector2(2.02, 0.25),
      new THREE.Vector2(1.96, 0.28),
      new THREE.Vector2(1.86, 0.25),
      new THREE.Vector2(1.56, 0.09),
      new THREE.Vector2(0, 0.06),
    ];
    return new THREE.LatheGeometry(pts, 64);
  }, []);

  // Populate instanced saffron & ivory basmati grains
  useEffect(() => {
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    const palette = ['#f5ebd2', '#ecd699', '#e5b84b', '#d99e32', '#f7f1e1'];

    if (riceGeoRef.current) {
      const count = 420;
      for (let i = 0; i < count; i++) {
        const r = Math.sqrt(Math.random()) * 1.48;
        const theta = Math.random() * Math.PI * 2;
        const moundY = 0.08 + Math.cos((r / 1.55) * (Math.PI / 2)) * 0.42 + (Math.random() - 0.5) * 0.05;
        dummy.position.set(Math.cos(theta) * r, moundY, Math.sin(theta) * r);
        dummy.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
        dummy.scale.set(0.032, 0.032, 0.095 + Math.random() * 0.03);
        dummy.updateMatrix();
        riceGeoRef.current.setMatrixAt(i, dummy.matrix);
        color.set(palette[Math.floor(Math.random() * palette.length)]);
        riceGeoRef.current.setColorAt(i, color);
      }
      riceGeoRef.current.instanceMatrix.needsUpdate = true;
      if (riceGeoRef.current.instanceColor) riceGeoRef.current.instanceColor.needsUpdate = true;
    }

    if (almondRef.current) {
      for (let i = 0; i < 36; i++) {
        const r = 0.35 + Math.random() * 1.05;
        const theta = Math.random() * Math.PI * 2;
        const y = 0.14 + Math.cos((r / 1.55) * (Math.PI / 2)) * 0.42;
        dummy.position.set(Math.cos(theta) * r, y, Math.sin(theta) * r);
        dummy.rotation.set(Math.random() * 0.5, Math.random() * Math.PI, Math.random() * 0.5);
        dummy.scale.set(0.055, 0.02, 0.11);
        dummy.updateMatrix();
        almondRef.current.setMatrixAt(i, dummy.matrix);
      }
      almondRef.current.instanceMatrix.needsUpdate = true;
    }
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (platterRef.current) {
      platterRef.current.rotation.y = t * 0.14;
    }
    if (steamRef.current) {
      steamRef.current.children.forEach((child, idx) => {
        const mesh = child as THREE.Mesh;
        const cycle = (t * 0.38 + idx * 0.27) % 1;
        mesh.position.y = 0.72 + cycle * 1.35;
        mesh.position.x = Math.sin(t * 0.9 + idx * 1.8) * 0.16;
        const s = 0.3 + cycle * 0.65;
        mesh.scale.set(s, s * 1.2, s);
        const mat = mesh.material as THREE.MeshBasicMaterial;
        mat.opacity = Math.sin(cycle * Math.PI) * 0.12;
      });
    }
  });

  return (
    <group ref={platterRef} position={[0, -1.25, 0.35]} scale={0.9}>
      {/* Dark Marble Pedestal */}
      <mesh position={[0, -0.45, 0]} receiveShadow>
        <cylinderGeometry args={[1.65, 1.8, 0.85, 48]} />
        <meshStandardMaterial color="#0f0d0b" roughness={0.32} metalness={0.22} />
      </mesh>
      <mesh position={[0, -0.02, 0]}>
        <cylinderGeometry args={[1.68, 1.66, 0.05, 48]} />
        <meshStandardMaterial color="#b9933f" roughness={0.3} metalness={0.86} />
      </mesh>

      {/* Ornate Hammered Brass Tray */}
      <mesh geometry={trayGeo} castShadow receiveShadow>
        <meshStandardMaterial color="#c9a24b" roughness={0.28} metalness={0.9} />
      </mesh>

      {/* Base Saffron Rice Mound (rich warm saffron tone for luxury contrast) */}
      <mesh position={[0, 0.08, 0]} scale={[1, 0.32, 1]} receiveShadow castShadow>
        <sphereGeometry args={[1.52, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#b8842f" roughness={0.92} metalness={0.04} />
      </mesh>

      {/* Instanced Basmati Grains & Toasted Almonds */}
      <instancedMesh ref={riceGeoRef} args={[undefined, undefined, 420]}>
        <sphereGeometry args={[1, 6, 5]} />
        <meshStandardMaterial roughness={0.85} metalness={0.04} />
      </instancedMesh>

      <instancedMesh ref={almondRef} args={[undefined, undefined, 36]}>
        <sphereGeometry args={[1, 8, 6]} />
        <meshStandardMaterial color="#c98e4c" roughness={0.55} metalness={0.05} />
      </instancedMesh>

      {/* Spiced Roasted Chicken Centerpiece */}
      <group position={[-0.08, 0.56, 0.02]} rotation={[0.08, 0.38, -0.06]}>
        {/* Main Roast Body */}
        <mesh castShadow receiveShadow scale={[1.18, 0.68, 0.85]}>
          <sphereGeometry args={[0.56, 32, 24]} />
          <meshStandardMaterial color="#8f4318" roughness={0.42} metalness={0.08} />
        </mesh>
        {/* Charred Golden Highlight Crown */}
        <mesh position={[0.06, 0.22, 0.06]} scale={[0.92, 0.35, 0.66]}>
          <sphereGeometry args={[0.45, 24, 16]} />
          <meshStandardMaterial color="#b55d1f" roughness={0.36} metalness={0.12} />
        </mesh>
        {/* Drumstick */}
        <group position={[0.48, -0.05, 0.28]} rotation={[0.25, -0.5, -0.7]}>
          <mesh castShadow scale={[0.7, 1.1, 0.7]}>
            <sphereGeometry args={[0.22, 20, 16]} />
            <meshStandardMaterial color="#7d3812" roughness={0.44} metalness={0.08} />
          </mesh>
          <mesh position={[0, -0.34, 0]}>
            <cylinderGeometry args={[0.045, 0.055, 0.38, 12]} />
            <meshStandardMaterial color="#e8ddc5" roughness={0.6} />
          </mesh>
        </group>
        {/* Second Piece */}
        <mesh position={[-0.36, -0.04, -0.22]} rotation={[0.1, -0.6, 0.25]} castShadow scale={[1.05, 0.62, 0.75]}>
          <sphereGeometry args={[0.4, 24, 18]} />
          <meshStandardMaterial color="#9a4b1b" roughness={0.4} metalness={0.1} />
        </mesh>
      </group>

      {/* Charred Lemon Wedges */}
      {[
        [1.08, 0.26, 0.56, 0.45],
        [-1.12, 0.25, 0.42, -0.5],
      ].map(([x, y, z, rz], idx) => (
        <group key={idx} position={[x, y, z]} rotation={[0.3, idx, rz]}>
          <mesh>
            <cylinderGeometry args={[0.18, 0.18, 0.09, 20]} />
            <meshStandardMaterial color="#e5bc3e" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.048, 0]}>
            <cylinderGeometry args={[0.145, 0.145, 0.01, 20]} />
            <meshStandardMaterial color="#f5d96e" roughness={0.4} />
          </mesh>
        </group>
      ))}

      {/* Small Companion Brass Bowls (Dakos & Toum) */}
      {[
        { pos: [2.35, -0.02, 0.65] as [number, number, number], fill: '#b83327' },
        { pos: [-2.3, -0.02, 0.72] as [number, number, number], fill: '#f2ead8' },
      ].map((bowl, i) => (
        <group key={i} position={bowl.pos}>
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.36, 0.25, 0.22, 24]} />
            <meshStandardMaterial color="#c9a24b" metalness={0.9} roughness={0.28} />
          </mesh>
          <mesh position={[0, 0.1, 0]}>
            <cylinderGeometry args={[0.32, 0.32, 0.03, 24]} />
            <meshStandardMaterial color={bowl.fill} roughness={0.45} />
          </mesh>
        </group>
      ))}

      {/* Delicate Aromatic Steam Wisps */}
      <group ref={steamRef}>
        {Array.from({ length: 5 }).map((_, i) => (
          <mesh key={i} position={[0, 0.9, 0]}>
            <sphereGeometry args={[0.32, 12, 10]} />
            <meshBasicMaterial color="#f5ead4" transparent opacity={0.08} depthWrite={false} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function SceneRig({
  scrollProgressRef,
  onIntroComplete,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  onIntroComplete?: () => void;
}) {
  const { camera } = useThree();
  const archRef = useRef<THREE.Group>(null);
  const platterRef = useRef<THREE.Group>(null);
  const leftLightRef = useRef<THREE.PointLight>(null);
  const rightLightRef = useRef<THREE.PointLight>(null);
  const leftGlowRef = useRef<THREE.MeshStandardMaterial>(null);
  const rightGlowRef = useRef<THREE.MeshStandardMaterial>(null);
  const keyLightRef = useRef<THREE.SpotLight>(null);
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onPointer = (e: PointerEvent) => {
      mouseRef.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseRef.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointer, { passive: true });
    return () => window.removeEventListener('pointermove', onPointer);
  }, []);

  // GSAP Opening Choreography:
  // 1. Darkness & particles -> 2. Lanterns illuminate -> 3. Arch emerges -> 4. Mandi platter reveals
  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'power3.out' },
        onComplete: onIntroComplete,
      });

      camera.position.set(0, 1.35, 9.2);

      if (archRef.current) archRef.current.position.y = -2.2;
      if (platterRef.current) platterRef.current.position.y = -2.4;

      tl.to(
        [leftGlowRef.current, rightGlowRef.current].filter(Boolean),
        { emissiveIntensity: 2.35, duration: 1.4, ease: 'power2.inOut' },
        0.25,
      )
        .to(
          [leftLightRef.current, rightLightRef.current].filter(Boolean),
          { intensity: 16, duration: 1.5, ease: 'power2.inOut' },
          0.25,
        )
        .to(
          keyLightRef.current,
          { intensity: 68, duration: 1.6, ease: 'power2.out' },
          0.5,
        )
        .to(
          archRef.current ? archRef.current.position : {},
          { y: 0.9, duration: 1.7, ease: 'power3.out' },
          0.35,
        )
        .to(
          platterRef.current ? platterRef.current.position : {},
          { y: -1.25, duration: 1.6, ease: 'power3.out' },
          0.75,
        )
        .to(
          camera.position,
          { x: 0, y: 1.25, z: 7.15, duration: 2.1, ease: 'power3.inOut' },
          0.15,
        );
    });

    return () => ctx.revert();
  }, [camera, onIntroComplete]);

  useFrame(() => {
    const s = scrollProgressRef.current || 0;
    const targetX = mouseRef.current.x * 0.42;
    const targetY = 1.25 - mouseRef.current.y * 0.22 + s * 1.15;
    const targetZ = 7.15 - s * 1.5;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, 0.04);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 0.04);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, 0.04);
    camera.lookAt(0, -0.1 + s * 0.15, 0);
  });

  return (
    <>
      <color attach="background" args={['#060504']} />
      <fog attach="fog" args={['#060504', 7, 17]} />

      <ambientLight intensity={0.22} color="#e8c897" />

      <spotLight
        ref={keyLightRef}
        position={[0, 6.2, 3.8]}
        angle={0.45}
        penumbra={0.85}
        intensity={0}
        color="#ffdfa8"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <directionalLight position={[-5, 3, 2]} intensity={0.65} color="#c9933c" />
      <directionalLight position={[5, 2, -2]} intensity={0.5} color="#e28f3d" />

      <Environment resolution={128} frames={1}>
        <Lightformer form="ring" intensity={1.8} position={[0, 6, 0]} rotation={[Math.PI / 2, 0, 0]} scale={10} color="#ffd594" />
        <Lightformer form="rect" intensity={1.2} position={[-6, 2, 2]} scale={[4, 6, 1]} color="#d49642" />
        <Lightformer form="rect" intensity={1} position={[6, 2, -2]} scale={[4, 6, 1]} color="#ffbe6b" />
      </Environment>

      {/* Atmospheric Golden Particles */}
      <Sparkles count={90} scale={[11, 6, 7]} size={2.2} speed={0.32} opacity={0.55} color="#e5bc65" />

      <ArabianArch archRef={archRef} />

      <ArabianLantern
        position={[-3.35, 2.05, -0.55]}
        phaseOffset={0.2}
        lightRef={leftLightRef}
        glowRef={leftGlowRef}
      />
      <ArabianLantern
        position={[3.35, 2.05, -0.55]}
        phaseOffset={2.4}
        lightRef={rightLightRef}
        glowRef={rightGlowRef}
      />

      <MandiPlatter platterRef={platterRef} />

      <ContactShadows position={[0, -1.35, 0.25]} opacity={0.62} scale={10} blur={2.4} far={4} color="#000000" />
    </>
  );
}

interface HeroScene3DProps {
  scrollProgressRef: React.MutableRefObject<number>;
  forceStatic?: boolean;
}

export const HeroScene3D: React.FC<HeroScene3DProps> = ({ scrollProgressRef, forceStatic = false }) => {
  const [webglReady, setWebglReady] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setWebglReady(detectWebGLSupport());
    setIsMobile(window.innerWidth < 768);
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const fallbackElement = (
    <div
      className="hero-fallback-bg"
      style={{ backgroundImage: 'url(/images/hero-fallback.jpg)' }}
      aria-label="ARABEiQ Restaurant Arabian arch and brass Mandi platter"
    />
  );

  if (forceStatic || !webglReady) {
    return fallbackElement;
  }

  return (
    <SceneErrorBoundary fallback={fallbackElement}>
      <Canvas
        shadows={!isMobile}
        dpr={isMobile ? [1, 1.35] : [1, 1.8]}
        camera={{ position: [0, 1.45, 6.45], fov: isMobile ? 54 : 42, near: 0.1, far: 40 }}
        gl={{ antialias: true, powerPreference: 'high-performance', alpha: false }}
        aria-label="Interactive 3D Arabian arch, lanterns, and brass Mandi platter"
      >
        <SceneRig scrollProgressRef={scrollProgressRef} />
      </Canvas>
    </SceneErrorBoundary>
  );
};
