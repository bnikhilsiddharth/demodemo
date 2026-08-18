"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";

import { ClothPlane } from "./ClothPlane";

interface Props {
  src: string;
  turns: number;
  wind: React.RefObject<{ x: number; y: number }>;
  settled: boolean;
  onHalfTurn: (turn: number) => void;
}

/**
 * The WebGL surface, kept in its own module so it can be loaded client-side
 * only.
 *
 * React Three Fiber runs its own reconciler and cannot be server-rendered —
 * importing it into the server bundle throws inside React DOM's internals
 * before any of this code runs. "use client" is not enough on its own, because
 * client components are still rendered on the server for the initial HTML. The
 * parent therefore pulls this in through next/dynamic with ssr: false, which
 * also keeps three.js out of the server bundle entirely.
 */
export function ClothCanvas({ src, turns, wind, settled, onHalfTurn }: Props) {
  return (
    <Canvas
      orthographic
      // Cap the device pixel ratio at 2; past that costs fill rate and buys
      // nothing visible on a plane this size.
      dpr={[1, 2]}
      camera={{ position: [0, 0, 5], zoom: 1 }}
      gl={{ antialias: true, alpha: true }}
      style={{ pointerEvents: "none" }}
    >
      {/* One soft key, and one warm camel bounce from below. */}
      <ambientLight intensity={0.55} />
      <directionalLight position={[2, 3, 4]} intensity={1.5} color="#fffaf2" />
      <directionalLight position={[-2.5, -2, 2]} intensity={0.55} color="#cfa46b" />

      <Suspense fallback={null}>
        <ClothPlane
          src={src}
          turns={turns}
          wind={wind}
          settled={settled}
          onHalfTurn={onHalfTurn}
        />
      </Suspense>
    </Canvas>
  );
}
