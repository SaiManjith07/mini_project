import { Suspense, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Environment } from "@react-three/drei";

type HeroCanvasProps = {
  className?: string;
};

function FloatingShapes() {
  const groupRef = useRef<THREE.Group>(null);

  // Gentle mouse-parallax
  useFrame(({ mouse }) => {
    if (!groupRef.current) return;
    const targetX = mouse.x * 0.15;
    const targetY = mouse.y * 0.1;
    groupRef.current.rotation.y += (targetX - groupRef.current.rotation.y) * 0.05;
    groupRef.current.rotation.x += (targetY - groupRef.current.rotation.x) * 0.05;
  });

  const materials = useMemo(() => {
    return [
      { color: "#6D28D9", metalness: 0.4, roughness: 0.2 },
      { color: "#06B6D4", metalness: 0.35, roughness: 0.25 },
      { color: "#22C55E", metalness: 0.3, roughness: 0.3 }
    ];
  }, []);

  return (
    <group ref={groupRef}>
      <Float speed={0.6} rotationIntensity={0.4} floatIntensity={0.6}>
        <mesh position={[-1.2, 0.2, 0]} castShadow>
          <icosahedronGeometry args={[0.8, 0]} />
          <meshStandardMaterial {...materials[0]} />
        </mesh>
      </Float>
      <Float speed={0.7} rotationIntensity={0.5} floatIntensity={0.7}>
        <mesh position={[0.9, -0.3, 0.3]} castShadow>
          <torusKnotGeometry args={[0.45, 0.14, 120, 10]} />
          <meshStandardMaterial {...materials[1]} />
        </mesh>
      </Float>
      <Float speed={0.5} rotationIntensity={0.35} floatIntensity={0.5}>
        <mesh position={[0.2, 0.9, -0.4]} castShadow>
          <dodecahedronGeometry args={[0.5, 0]} />
          <meshStandardMaterial {...materials[2]} />
        </mesh>
      </Float>
    </group>
  );
}

export function HeroCanvas({ className }: HeroCanvasProps) {
  return (
    <div className={className}>
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0, 4.2], fov: 50 }}
        shadows={false}
      >
        <Suspense fallback={null}>
          {/* Lights */}
          <ambientLight intensity={0.5} />
          <directionalLight position={[3, 4, 5]} intensity={0.8} />
          <directionalLight position={[-5, -3, -2]} intensity={0.3} />

          {/* Subtle environment for nice reflections */}
          <Environment preset="city" />

          <FloatingShapes />
        </Suspense>
      </Canvas>
    </div>
  );
}

export default HeroCanvas;


