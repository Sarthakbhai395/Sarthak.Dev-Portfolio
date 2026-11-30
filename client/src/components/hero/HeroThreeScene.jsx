import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';

function WireframePolyhedron() {
  const outerRef = useRef(null);
  const innerRef = useRef(null);

  useFrame((_, delta) => {
    if (outerRef.current) {
      outerRef.current.rotation.y += delta * 0.16;
      outerRef.current.rotation.x += delta * 0.07;
    }
    if (innerRef.current) {
      innerRef.current.rotation.y -= delta * 0.22;
      innerRef.current.rotation.z += delta * 0.1;
    }
  });

  return (
    <>
      <ambientLight intensity={0.7} />
      <directionalLight position={[4, 6, 4]} intensity={1.2} />
      <group>
        <mesh ref={outerRef}>
          <icosahedronGeometry args={[1.65, 1]} />
          <meshBasicMaterial color="#353C4A" wireframe transparent opacity={0.7} />
        </mesh>
        <mesh ref={innerRef}>
          <octahedronGeometry args={[0.92, 0]} />
          <meshBasicMaterial color="#C8FF29" wireframe transparent opacity={0.85} />
        </mesh>
      </group>
    </>
  );
}

export default function HeroThreeScene() {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 4.4], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
    >
      <WireframePolyhedron />
    </Canvas>
  );
}

