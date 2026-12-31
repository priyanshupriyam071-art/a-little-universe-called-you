import { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

const HEART_VERTEX = `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vPos;
  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPosition.xyz);
    vPos = position;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const HEART_FRAGMENT = `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vPos;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewDir);
    float ndv = clamp(dot(N, V), 0.0, 1.0);
    float fresnel = pow(1.0 - ndv, 2.35);

    float top = smoothstep(-1.15, 1.15, vPos.y);
    vec3 deepWine = vec3(0.085, 0.014, 0.03);
    vec3 wine = vec3(0.43, 0.045, 0.105);
    vec3 rose = vec3(0.86, 0.36, 0.43);
    vec3 gold = vec3(0.95, 0.74, 0.47);
    vec3 ivory = vec3(1.0, 0.93, 0.84);

    vec3 base = mix(deepWine, wine, 0.3 + 0.55 * top);

    vec3 L1 = normalize(vec3(0.55, 0.75, 0.72));
    vec3 L2 = normalize(vec3(-0.7, -0.15, 0.55));
    float diff = clamp(dot(N, L1), 0.0, 1.0);
    float fill = clamp(dot(N, L2), 0.0, 1.0);
    base += rose * pow(diff, 2.2) * 0.58;
    base += vec3(0.32, 0.09, 0.16) * fill * 0.32;

    vec3 H = normalize(L1 + V);
    float spec = pow(max(dot(N, H), 0.0), 46.0);
    float specSoft = pow(max(dot(N, H), 0.0), 8.0) * 0.14;

    vec3 col = base;
    col += gold * fresnel * 1.55;
    col += ivory * pow(fresnel, 3.2) * 0.7;
    col += ivory * (spec * 0.85 + specSoft);

    float shimmer = 0.5 + 0.5 * sin(vPos.y * 4.6 + uTime * 0.7 + vPos.x * 2.4);
    col += gold * 0.055 * shimmer * fresnel;

    gl_FragColor = vec4(col, 1.0);
  }
`;

const STAR_VERTEX = `
  uniform float uTime;
  attribute float aSize;
  attribute float aPhase;
  attribute vec3 aColor;
  varying vec3 vColor;
  varying float vTwinkle;
  void main() {
    vColor = aColor;
    float twinkle = 0.55 + 0.45 * sin(uTime * 1.25 + aPhase);
    vTwinkle = twinkle;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * (19.0 / max(1.0, -mv.z)) * (0.78 + 0.3 * twinkle);
    gl_Position = projectionMatrix * mv;
  }
`;

const STAR_FRAGMENT = `
  varying vec3 vColor;
  varying float vTwinkle;
  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    float core = smoothstep(0.5, 0.0, d);
    float alpha = pow(core, 2.7);
    gl_FragColor = vec4(vColor * (0.85 + 0.4 * vTwinkle), alpha * vTwinkle);
  }
`;

function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s += 0x6d2b79f5;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeStarGeometry(count) {
  const rnd = seededRandom(20261229);
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);
  const palette = [
    new THREE.Color('#f2d6aa'),
    new THREE.Color('#fff4e8'),
    new THREE.Color('#f5c6d0'),
    new THREE.Color('#d4af7a'),
  ];

  for (let i = 0; i < count; i++) {
    const radius = 3.1 + rnd() * 5.8;
    const theta = rnd() * Math.PI * 2;
    const phi = Math.acos(2 * rnd() - 1);
    const sx = radius * Math.sin(phi) * Math.cos(theta) * 1.25;
    const sy = radius * Math.cos(phi) * 0.82;
    const sz = -Math.abs(radius * Math.sin(phi) * Math.sin(theta)) - 1.1;
    positions[i * 3] = sx;
    positions[i * 3 + 1] = sy + 0.15;
    positions[i * 3 + 2] = sz;

    const color = palette[Math.floor(rnd() * palette.length)];
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;

    sizes[i] = 1.35 + Math.pow(rnd(), 3.4) * 5.2;
    phases[i] = rnd() * Math.PI * 2;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  return geometry;
}

function makeHaloTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  gradient.addColorStop(0, 'rgba(255, 224, 196, 0.82)');
  gradient.addColorStop(0.24, 'rgba(238, 158, 148, 0.46)');
  gradient.addColorStop(0.5, 'rgba(155, 45, 68, 0.24)');
  gradient.addColorStop(0.78, 'rgba(74, 19, 40, 0.08)');
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function makeHeartGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.45);
  shape.bezierCurveTo(0.15, 1.0, 1.2, 1.15, 1.2, 0.25);
  shape.bezierCurveTo(1.2, -0.4, 0.45, -0.85, 0, -1.3);
  shape.bezierCurveTo(-0.45, -0.85, -1.2, -0.4, -1.2, 0.25);
  shape.bezierCurveTo(-1.2, 1.15, -0.15, 1.0, 0, 0.45);

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.5,
    steps: 1,
    curveSegments: 40,
    bevelEnabled: true,
    bevelThickness: 0.22,
    bevelSize: 0.2,
    bevelSegments: 9,
  });
  geometry.center();
  geometry.computeVertexNormals();
  return geometry;
}

function HeartSculpture() {
  const groupRef = useRef(null);
  const matRef = useRef(null);
  const ringARef = useRef(null);
  const ringBRef = useRef(null);
  const { size } = useThree();

  const heartGeometry = useMemo(() => makeHeartGeometry(), []);
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);

  const compact = size.width < 520;
  const scale = compact ? 1.08 : size.width < 780 ? 1.24 : 1.38;
  const baseY = compact ? 0.12 : 0.04;

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;
    const t = state.clock.elapsedTime;
    const pointerX = state.pointer.x || 0;
    const pointerY = state.pointer.y || 0;

    group.rotation.y = THREE.MathUtils.damp(
      group.rotation.y,
      pointerX * 0.52 + Math.sin(t * 0.34) * 0.12,
      3,
      delta
    );
    group.rotation.x = THREE.MathUtils.damp(
      group.rotation.x,
      -pointerY * 0.3 + Math.sin(t * 0.48) * 0.045,
      3,
      delta
    );
    group.rotation.z = Math.sin(t * 0.25) * 0.035;
    group.position.y = baseY + Math.sin(t * 0.8) * 0.085;

    if (matRef.current) matRef.current.uniforms.uTime.value = t;
    if (ringARef.current) ringARef.current.rotation.z += delta * 0.075;
    if (ringBRef.current) ringBRef.current.rotation.z -= delta * 0.05;
  });

  return (
    <group ref={groupRef} position={[0, baseY, 0]} scale={scale}>
      <mesh geometry={heartGeometry}>
        <shaderMaterial ref={matRef} uniforms={uniforms} vertexShader={HEART_VERTEX} fragmentShader={HEART_FRAGMENT} />
      </mesh>

      {/* orbit one : champagne gold */}
      <group ref={ringARef} rotation={[1.16, 0.12, 0.45]}>
        <mesh>
          <torusGeometry args={[2.12, 0.011, 8, 180]} />
          <meshBasicMaterial color="#e8c796" transparent opacity={0.56} />
        </mesh>
        <mesh position={[2.12, 0, 0]}>
          <sphereGeometry args={[0.055, 16, 16]} />
          <meshBasicMaterial color="#ffe9c6" />
        </mesh>
        <mesh position={[0, 0, 2.12]}>
          <sphereGeometry args={[0.032, 12, 12]} />
          <meshBasicMaterial color="#f5c6d0" />
        </mesh>
      </group>

      {/* orbit two : blush */}
      <group ref={ringBRef} rotation={[1.36, -0.32, -0.6]}>
        <mesh>
          <torusGeometry args={[2.6, 0.008, 8, 180]} />
          <meshBasicMaterial color="#f5c6d0" transparent opacity={0.32} />
        </mesh>
        <mesh position={[2.6, 0, 0]}>
          <sphereGeometry args={[0.044, 16, 16]} />
          <meshBasicMaterial color="#f5c6d0" />
        </mesh>
      </group>
    </group>
  );
}

function StarField({ lowPower }) {
  const geometry = useMemo(() => makeStarGeometry(lowPower ? 340 : 880), [lowPower]);
  const matRef = useRef(null);
  const groupRef = useRef(null);

  useFrame((state, delta) => {
    if (matRef.current) matRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    if (groupRef.current) groupRef.current.rotation.z += delta * 0.006;
  });

  return (
    <group ref={groupRef}>
      <points geometry={geometry} frustumCulled={false}>
        <shaderMaterial
          ref={matRef}
          uniforms={{ uTime: { value: 0 } }}
          vertexShader={STAR_VERTEX}
          fragmentShader={STAR_FRAGMENT}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}

function Halo() {
  const texture = useMemo(() => makeHaloTexture(), []);
  return (
    <mesh position={[0, 0.02, -1.65]}>
      <planeGeometry args={[6.8, 6.8]} />
      <meshBasicMaterial
        map={texture}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        opacity={0.86}
      />
    </mesh>
  );
}

function SceneContent({ lowPower }) {
  return (
    <>
      <Halo />
      <StarField lowPower={lowPower} />
      <HeartSculpture />
    </>
  );
}

/**
 * Lightweight React Three Fiber scene: one shader heart, two orbit rings,
 * a halo sprite and a points-based starfield. Loaded lazily by Universe.jsx.
 */
export default function UniverseScene({ active = true, lowPower = false }) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 7.4], fov: 42, near: 0.1, far: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      frameloop={active ? 'always' : 'never'}
      style={{ touchAction: 'pan-y', background: 'transparent' }}
      onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
    >
      <SceneContent lowPower={lowPower} />
    </Canvas>
  );
}
