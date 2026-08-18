"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";

import { MakingPlane } from "./MakingPlane";

interface Props {
  strokes: string[];
  progress: React.RefObject<number>;
  ground: string;
  paint: string;
}

/**
 * Client-only WebGL surface for the making sequence.
 *
 * Orthographic and unlit: the shader does its own shading, so there are no
 * lights to configure and nothing that can be clipped. The camera sits well
 * back of a plane that never leaves z=0 — an earlier cloth in this codebase
 * displaced real vertices along z under an orthographic camera and was clipped
 * straight through the near plane, which this avoids by construction.
 */
export function MakingCanvas({ strokes, progress, ground, paint }: Props) {
  return (
    <Canvas
      orthographic
      dpr={[1, 2]}
      camera={{ position: [0, 0, 100], zoom: 1, near: 0.1, far: 1000 }}
      gl={{ antialias: false, alpha: true }}
      style={{ pointerEvents: "none" }}
    >
      <Suspense fallback={null}>
        <MakingPlane
          strokes={strokes}
          progress={progress}
          ground={ground}
          paint={paint}
        />
      </Suspense>
    </Canvas>
  );
}
