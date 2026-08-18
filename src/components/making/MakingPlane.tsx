"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { buildMotifTexture } from "./motifTexture";

/**
 * The making, as one fragment shader.
 *
 * Everything on screen is generated here — there is no photograph and no
 * modelled cloth. The weave is procedural so the camera can fall from a
 * thread's width to the whole panel without ever running out of resolution,
 * which a bitmap could not do. The drawing, the pounce and the pigment all
 * read from the single baked motif texture.
 *
 * The camera never moves. "Zooming" is a scale on the sampled coordinate,
 * which keeps the geometry a flat quad at a fixed depth — the earlier landing
 * cloth was clipped through the near plane by exactly the kind of z motion
 * this avoids.
 */

interface Props {
  strokes: string[];
  /** 0 to 1 across the whole sequence. */
  progress: React.RefObject<number>;
  ground: string;
  paint: string;
}

const VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const FRAG = /* glsl */ `
precision highp float;

varying vec2 vUv;

uniform sampler2D uMotif;
uniform sampler2D uDots;
uniform float uTime;
uniform float uZoom;      // 12 at the thread, 1 at the whole panel
uniform float uPounce;    // charcoal dots appearing
uniform float uStroke;    // the contour drawing itself
uniform float uPigment;   // colour bleeding outward
uniform float uFade;      // hands off to the photograph at the end
uniform float uAspect;
uniform vec3  uGround;
uniform vec3  uPaint;
uniform vec3  uInk;

/* Value noise — cheap, and the irregularity is all this needs. */
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x),
             mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
}
float fbm(vec2 p) {
  return noise(p) * 0.6 + noise(p * 2.3) * 0.26 + noise(p * 4.7) * 0.14;
}

/*
  Linen, woven rather than textured.

  Warp and weft are two square-ish waves a quarter phase apart; where one is
  over the other it catches light. The thread count is irregular on purpose —
  a perfectly even grid reads as gingham, and handloom never is.
*/
float weave(vec2 uv, float count, out float shade) {
  vec2 p = uv * count;
  float jitterX = (hash(vec2(floor(p.y), 3.0)) - 0.5) * 0.28;
  float jitterY = (hash(vec2(floor(p.x), 7.0)) - 0.5) * 0.28;

  float warp = sin((p.x + jitterX) * 6.2831853);
  float weft = sin((p.y + jitterY) * 6.2831853);

  float over = step(0.0, warp * weft);
  shade = (over > 0.5 ? warp : weft) * 0.5 + 0.5;

  // Slubs: the thick places in a hand-spun thread.
  float slub = fbm(vec2(p.x * 0.28, p.y * 0.09)) * 0.5
             + fbm(vec2(p.x * 0.07, p.y * 0.31)) * 0.5;
  return mix(0.86, 1.06, shade) * mix(0.94, 1.05, slub);
}

void main() {
  // Centre-anchored zoom, aspect corrected so the weave stays square.
  vec2 c = vUv - 0.5;
  c.x *= uAspect;
  vec2 uv = c / uZoom + 0.5;

  // The motif is read in an un-stretched square so it never distorts.
  vec2 muv = uv;

  float shade;
  float w = weave(uv, 260.0, shade);
  vec3 col = uGround * w;

  // A slow drift of light across the cloth, as if the table were near a window.
  float light = 1.0 + 0.05 * sin(uv.x * 2.2 + uTime * 0.15) * cos(uv.y * 1.7 - uTime * 0.11);
  col *= light;

  vec4 m = texture2D(uMotif, muv);
  float core = m.r;      // the line
  float along = m.g;     // where along the drawing this pixel falls
  float halo = m.b;      // proximity, for the bleed

  vec4 d = texture2D(uDots, muv);
  float dot_ = d.r;      // pounce coverage
  float dotAlong = d.g;  // and where along the drawing it was pricked

  /* ---- the pounce ----------------------------------------------------- */
  // Dots arrive in drawing order and settle to a soft charcoal grey. They
  // fade back as the pigment arrives — charcoal is a guide, not a mark that
  // stays on a finished piece.
  float dotOn = smoothstep(dotAlong - 0.02, dotAlong + 0.02, uPounce);
  float charcoal = dot_ * dotOn * (1.0 - uPigment * 0.75);
  col = mix(col, uInk * 0.55, charcoal * 0.6);

  /* ---- the pigment ---------------------------------------------------- */
  // Colour spreads outward from the line into the weave. The edge is broken
  // by noise and by the weave itself, because paint travels along a thread
  // further than it travels across one.
  float bleedNoise = fbm(uv * 90.0) * 0.35 + fbm(uv * 21.0) * 0.65;
  float reach = uPigment * 1.25;
  float wet = smoothstep(0.02, 0.55, halo * (0.75 + bleedNoise * 0.6) * reach);
  wet *= smoothstep(along - 0.05, along + 0.12, uPigment); // follows the hand
  // Thread-wise wicking: a little more where the weave sits high.
  wet *= mix(0.82, 1.0, shade);
  col = mix(col, uPaint, clamp(wet, 0.0, 1.0) * 0.92);

  /* ---- the contour ---------------------------------------------------- */
  // Laid last and darkest — the line survives the wash of colour over it.
  float drawn = smoothstep(along - 0.012, along + 0.012, uStroke);
  float line = core * drawn;
  // The brush runs dry towards the end of a stroke.
  float dry = 1.0 - 0.25 * fbm(uv * 140.0);
  col = mix(col, mix(uPaint * 0.45, uInk, 0.65), line * dry * 0.95);

  // The whole panel steps aside for the photograph in the last act.
  float alpha = 1.0 - uFade;

  gl_FragColor = vec4(col, alpha);
  #include <colorspace_fragment>
}
`;

export function MakingPlane({ strokes, progress, ground, paint }: Props) {
  const { viewport, size } = useThree();
  const material = useRef<THREE.ShaderMaterial>(null);

  const motif = useMemo(() => buildMotifTexture(strokes), [strokes]);
  useEffect(() => motif.dispose, [motif]);

  /*
    Built once per motif and handed to the material as-is; every per-frame
    write below goes through the material's own ref instead.

    Both halves of that matter. Mutating this object directly would be
    modifying a value handed to a hook, and reading it back out of a ref during
    render would be reading a ref during render — the compiler rejects each in
    turn, and the material ref is the one path that is neither.
  */
  const uniforms = useMemo(
    () => ({
      uMotif: { value: motif.line },
      uDots: { value: motif.dots },
      uTime: { value: 0 },
      uZoom: { value: 12 },
      uPounce: { value: 0 },
      uStroke: { value: 0 },
      uPigment: { value: 0 },
      uFade: { value: 0 },
      uAspect: { value: 1 },
      uGround: { value: new THREE.Color(ground) },
      uPaint: { value: new THREE.Color(paint) },
      uInk: { value: new THREE.Color("#372C24") },
    }),
    [motif, ground, paint],
  );

  useFrame((_, delta) => {
    const u = material.current?.uniforms;
    if (!u) return;

    u.uTime.value += Math.min(delta, 1 / 30);
    u.uAspect.value = size.width / Math.max(1, size.height);

    const p = THREE.MathUtils.clamp(progress.current ?? 0, 0, 1);

    /*
      The five acts, as overlapping ramps.

      They deliberately overlap: a hand does not finish pouncing the whole
      drawing before it picks up a brush, and cutting cleanly between stages
      would read as five slides rather than one continuous making.
    */
    const seg = (a: number, b: number) => THREE.MathUtils.smoothstep(p, a, b);

    // 12x at the thread down to 1x at the whole panel, eased so most of the
    // travel happens early and the last act sits still.
    u.uZoom.value = THREE.MathUtils.lerp(12, 1, seg(0.0, 0.62) ** 0.72);
    u.uPounce.value = seg(0.14, 0.44);
    u.uStroke.value = seg(0.34, 0.72);
    u.uPigment.value = seg(0.56, 0.9);

    /*
      The painting never fully clears.

      It used to fade to nothing by the end, which meant the last thing the
      sequence did was throw away everything it had just drawn and leave the
      photograph on bare paper. Holding it at a low opacity keeps the painted
      motif behind the finished piece — the garment arrives standing in front
      of the drawing it came from, which is the whole point of the sequence
      and the frame worth ending on.
    */
    u.uFade.value = seg(0.86, 1.0) * 0.72;
  });

  return (
    <mesh>
      <planeGeometry args={[viewport.width, viewport.height]} />
      <shaderMaterial
        ref={material}
        vertexShader={VERT}
        fragmentShader={FRAG}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}
