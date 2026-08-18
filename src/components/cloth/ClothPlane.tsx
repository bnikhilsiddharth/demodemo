"use client";

import { useTexture } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

/**
 * The garment as cloth.
 *
 * No 3D clothing is modelled. The cut-out is mapped onto a 64x64 plane and the
 * vertices are pushed along Z by layered simplex noise, weighted toward the
 * hem so the piece stirs where a real garment hangs loose and stays quiet at
 * the shoulder. A wind vector from the cursor biases the noise.
 *
 * The camera is orthographic and the plane is sized to the viewport exactly,
 * so at rest the garment occupies precisely the same rectangle as the flat
 * image behind it. That invariant is load-bearing: the atelier lens samples
 * the master assuming frame and image share a rectangle, and the hero
 * cross-fades between this canvas and that image. A perspective camera would
 * have made the two disagree at the edges.
 */

/*
 * Ashima / Gustavson simplex noise, MIT. Helpers are prefixed so they cannot
 * collide with anything three.js injects into the same shader.
 */
const SIMPLEX = /* glsl */ `
vec3 avMod289(vec3 x){return x - floor(x*(1.0/289.0))*289.0;}
vec4 avMod289(vec4 x){return x - floor(x*(1.0/289.0))*289.0;}
vec4 avPermute(vec4 x){return avMod289(((x*34.0)+1.0)*x);}
vec4 avTaylorInvSqrt(vec4 r){return 1.79284291400159 - 0.85373472095314 * r;}

float avSnoise(vec3 v){
  const vec2 C = vec2(1.0/6.0, 1.0/3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = avMod289(i);
  vec4 p = avPermute(avPermute(avPermute(
             i.z + vec4(0.0, i1.z, i2.z, 1.0))
           + i.y + vec4(0.0, i1.y, i2.y, 1.0))
           + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0)*2.0 + 1.0;
  vec4 s1 = floor(b1)*2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = avTaylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}
`;

/** Three octaves, biased to the hem, with the cursor's wind folded in. */
const DISPLACE = /* glsl */ `
uniform float uTime;
uniform float uAmp;
uniform vec2  uWind;
uniform vec2  uSize;

float avCloth(vec2 pos) {
  vec2 n = pos / uSize;
  // 0 at the shoulder, 1 at the hem — a garment on a hanger moves at the bottom.
  float hem = smoothstep(0.5, -0.5, n.y);
  float a = avSnoise(vec3(n *  3.0,        uTime * 0.20));
  float b = avSnoise(vec3(n *  6.5 + 13.0, uTime * 0.33));
  float c = avSnoise(vec3(n * 12.0 -  7.0, uTime * 0.47));
  float breath = a * 0.60 + b * 0.28 + c * 0.12;
  float gust = avSnoise(vec3(n * 2.0 + uWind * 2.5, uTime * 0.55));
  return uAmp * hem * (breath + gust * length(uWind) * 1.6);
}
`;

interface Props {
  src: string;
  /** Half-turns. Even shows the front, odd the back. */
  turns: number;
  /** Normalised cursor position, -1..1 on each axis. */
  wind: React.RefObject<{ x: number; y: number }>;
  /**
   * Fades the breathing out. The hero settles the cloth while the lens is up,
   * so what is under the glass is what the magnifier is actually sampling.
   */
  settled: boolean;
  /** Called as the plane passes edge-on, with the half-turn it landed on. */
  onHalfTurn: (turn: number) => void;
}

const REST_AMP = 0.035;

export function ClothPlane({ src, turns, wind, settled, onHalfTurn }: Props) {
  const { viewport } = useThree();
  const mesh = useRef<THREE.Mesh>(null);
  const lastTurn = useRef(Math.round(turns));

  const uniforms = useRef({
    uTime: { value: 0 },
    uAmp: { value: REST_AMP },
    uWind: { value: new THREE.Vector2() },
    uSize: { value: new THREE.Vector2(1, 1) },
  });

  const [baseMap, baseNormal] = useTexture([src, "/textures/linen-normal.png"]);

  // Clone before configuring. useTexture caches by URL, so mutating what it
  // hands back would reconfigure the texture for every other consumer of the
  // same file — and the mirror flip below writes to it every turn.
  const map = useMemo(() => {
    const t = baseMap.clone();
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    t.needsUpdate = true;
    return t;
  }, [baseMap]);

  const normalMap = useMemo(() => {
    const t = baseNormal.clone();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    // Roughly one weave repeat per centimetre of real garment.
    t.repeat.set(18, 26);
    t.needsUpdate = true;
    return t;
  }, [baseNormal]);

  useEffect(() => () => map.dispose(), [map]);
  useEffect(() => () => normalMap.dispose(), [normalMap]);

  const onBeforeCompile = useMemo(
    () => (shader: THREE.WebGLProgramParametersWithUniforms) => {
      Object.assign(shader.uniforms, uniforms.current);
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", `#include <common>\n${SIMPLEX}\n${DISPLACE}`)
        .replace(
          "#include <beginnormal_vertex>",
          /* glsl */ `
          // Re-derive the normal from the displacement by finite difference,
          // otherwise the key light ignores the fabric moving under it.
          float avE = uSize.x * 0.02;
          float avH0 = avCloth(position.xy);
          float avHX = avCloth(position.xy + vec2(avE, 0.0));
          float avHY = avCloth(position.xy + vec2(0.0, avE));
          vec3 objectNormal = normalize(vec3(-(avHX - avH0) / avE, -(avHY - avH0) / avE, 1.0));

          // Carried over from the chunk we are replacing. Inert today — a
          // PlaneGeometry has no tangent attribute so USE_TANGENT is never
          // defined — but without it, adding tangents later would break the
          // shader compile a long way from this file.
          #ifdef USE_TANGENT
            vec3 objectTangent = vec3( tangent.xyz );
          #endif
          `,
        )
        .replace(
          "#include <begin_vertex>",
          /* glsl */ `
          vec3 transformed = vec3(position);
          transformed.z += avCloth(position.xy);
          `,
        );
    },
    [],
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta, 1 / 30);
    const u = uniforms.current;
    u.uTime.value += dt;
    u.uSize.value.set(viewport.width, viewport.height);

    // Ease the breathing off while the lens is up, rather than cutting it.
    const targetAmp = settled ? 0 : REST_AMP;
    u.uAmp.value += (targetAmp - u.uAmp.value) * Math.min(1, dt * 4);

    const w = wind.current ?? { x: 0, y: 0 };
    u.uWind.value.x += (w.x - u.uWind.value.x) * Math.min(1, dt * 2.2);
    u.uWind.value.y += (w.y - u.uWind.value.y) * Math.min(1, dt * 2.2);

    const node = mesh.current;
    if (!node) return;

    // Ease toward the requested half-turn. Damped, never springy.
    node.rotation.y += (turns * Math.PI - node.rotation.y) * Math.min(1, dt * 3.4);

    // Report crossing edge-on, where a texture swap cannot be seen.
    const crossed = Math.round(node.rotation.y / Math.PI);
    if (crossed !== lastTurn.current) {
      lastTurn.current = crossed;
      onHalfTurn(crossed);
    }

    // Facing away: mirror the map so whatever is on the plane still reads the
    // right way round. Reached through the mesh ref rather than the memoised
    // texture, so this stays a ref mutation rather than a write to a value.
    const material = node.material as THREE.MeshStandardMaterial;
    const texture = material.map;
    if (texture) {
      const facingAway = Math.cos(node.rotation.y) < 0;
      const wantRepeat = facingAway ? -1 : 1;
      if (texture.repeat.x !== wantRepeat) {
        texture.repeat.x = wantRepeat;
        texture.offset.x = facingAway ? 1 : 0;
      }
    }
  });

  return (
    <mesh ref={mesh}>
      <planeGeometry args={[viewport.width, viewport.height, 64, 64]} />
      <meshStandardMaterial
        map={map}
        normalMap={normalMap}
        normalScale={NORMAL_SCALE}
        transparent
        alphaTest={0.04}
        roughness={0.92}
        metalness={0}
        side={THREE.DoubleSide}
        onBeforeCompile={onBeforeCompile}
      />
    </mesh>
  );
}

const NORMAL_SCALE = new THREE.Vector2(0.35, 0.35);
