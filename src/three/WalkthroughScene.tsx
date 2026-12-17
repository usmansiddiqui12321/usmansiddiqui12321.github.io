import { memo, MutableRefObject, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  Center,
  Float,
  FontData,
  MeshReflectorMaterial,
  RoundedBox,
  Text,
  Text3D,
} from '@react-three/drei';
import * as THREE from 'three';
import helvetikerBold from 'three/examples/fonts/helvetiker_bold.typeface.json';
import {
  EXPERIENCE,
  ExperienceItem,
  FLOATING_SKILLS,
  PROFILE,
  PROJECTS,
  ProjectItem,
} from '../data/portfolio';
import {
  createAppScreenTexture,
  createExperienceBoardTexture,
  refreshExhibitionTextures,
} from './createExhibitionTexture';
import { createPlazaTextures, refreshPlazaTextures } from './createPlazaTextures';
import { soundEngine } from '../audio/soundEngine';

interface WalkthroughSceneProps {
  scrollProgressRef: MutableRefObject<number>;
  reducedMotion: boolean;
  isMobile: boolean;
  onSceneReady?: () => void;
  onSelectProject: (project: ProjectItem) => void;
  onSelectExperience: (exp: ExperienceItem) => void;
  onOpenContact: () => void;
}

const FONT_DATA = helvetikerBold as unknown as FontData;
const REFLECTOR_BLUR: [number, number] = [180, 54];

function getNightMix(scrollProgress: number): number {
  return THREE.MathUtils.smoothstep(scrollProgress, 0.05, 0.85);
}

/* Builds a clean rounded-rectangle 3D slab via 2D Shape extrusion (prevents RoundedBox Z-folding on thin objects) */
function createRoundedSlabGeometry(
  width: number,
  height: number,
  radius: number,
  depth: number,
  bevel = 0.012
): THREE.ExtrudeGeometry {
  const w = width - bevel * 2;
  const h = height - bevel * 2;
  const r = Math.min(radius, w / 2 - 0.001, h / 2 - 0.001);
  const shape = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + r);
  shape.lineTo(x + w, y + h - r);
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  shape.lineTo(x + r, y + h);
  shape.quadraticCurveTo(x, y + h, x, y + h - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.004, depth - bevel * 2),
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 16,
  });
  geo.center();
  return geo;
}

/* Builds a continuous, smoothly-curved C-shaped architectural rib and matching front-face LED strip */
function createSmoothCBracketGeometries({
  armWidth = 1.95,
  height = 7.25,
  thickness = 0.5,
  outerRadius = 1.48,
  depth = 0.44,
  bevel = 0.045,
  ledWidth = 0.056,
  ledDepth = 0.024,
  tipTrim = 0.16,
}: {
  armWidth?: number;
  height?: number;
  thickness?: number;
  outerRadius?: number;
  depth?: number;
  bevel?: number;
  ledWidth?: number;
  ledDepth?: number;
  tipTrim?: number;
} = {}) {
  const t = Math.max(0.12, thickness - bevel * 2);
  const w = Math.max(outerRadius + 0.2, armWidth - bevel * 2);
  const h = Math.max(outerRadius * 2 + 0.4, height - bevel * 2);
  const rOut = Math.min(outerRadius, w - 0.12, h * 0.42);
  const rIn = Math.max(0.2, rOut - t);
  const tipR = Math.min(0.08, t * 0.25);

  const ribShape = new THREE.Shape();
  ribShape.moveTo(rOut, 0);
  ribShape.lineTo(w - tipR, 0);
  ribShape.absarc(w - tipR, tipR, tipR, -Math.PI / 2, 0, false);
  ribShape.lineTo(w, t - tipR);
  ribShape.absarc(w - tipR, t - tipR, tipR, 0, Math.PI / 2, false);
  ribShape.lineTo(rOut, t);
  ribShape.absarc(rOut, rOut, rIn, -Math.PI / 2, -Math.PI, true);
  ribShape.lineTo(t, h - rOut);
  ribShape.absarc(rOut, h - rOut, rIn, Math.PI, Math.PI / 2, true);
  ribShape.lineTo(w - tipR, h - t);
  ribShape.absarc(w - tipR, h - t + tipR, tipR, -Math.PI / 2, 0, false);
  ribShape.lineTo(w, h - tipR);
  ribShape.absarc(w - tipR, h - tipR, tipR, 0, Math.PI / 2, false);
  ribShape.lineTo(rOut, h);
  ribShape.absarc(rOut, h - rOut, rOut, Math.PI / 2, Math.PI, false);
  ribShape.lineTo(0, rOut);
  ribShape.absarc(rOut, rOut, rOut, Math.PI, Math.PI * 1.5, false);
  ribShape.closePath();

  const ribGeo = new THREE.ExtrudeGeometry(ribShape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 4,
    curveSegments: 24,
  });
  ribGeo.translate(bevel, bevel, -depth / 2);

  // Continuous concentric LED ribbon centered along the C-rib front face
  const halfLed = ledWidth / 2;
  const midLineOffset = thickness / 2;
  const cCenter = bevel + rOut;
  const cRadius = rOut - t / 2;
  const ledROut = cRadius + halfLed;
  const ledRIn = Math.max(0.05, cRadius - halfLed);
  const ledEndX = Math.max(cCenter + 0.1, armWidth - tipTrim);

  const ledShape = new THREE.Shape();
  ledShape.moveTo(cCenter, midLineOffset - halfLed);
  ledShape.lineTo(ledEndX, midLineOffset - halfLed);
  ledShape.lineTo(ledEndX, midLineOffset + halfLed);
  ledShape.lineTo(cCenter, midLineOffset + halfLed);
  ledShape.absarc(cCenter, cCenter, ledRIn, -Math.PI / 2, -Math.PI, true);
  ledShape.lineTo(midLineOffset + halfLed, height - cCenter);
  ledShape.absarc(cCenter, height - cCenter, ledRIn, Math.PI, Math.PI / 2, true);
  ledShape.lineTo(ledEndX, height - midLineOffset - halfLed);
  ledShape.lineTo(ledEndX, height - midLineOffset + halfLed);
  ledShape.lineTo(cCenter, height - midLineOffset + halfLed);
  ledShape.absarc(cCenter, height - cCenter, ledROut, Math.PI / 2, Math.PI, false);
  ledShape.lineTo(midLineOffset - halfLed, cCenter);
  ledShape.absarc(cCenter, cCenter, ledROut, Math.PI, Math.PI * 1.5, false);
  ledShape.closePath();

  const ledGeo = new THREE.ExtrudeGeometry(ledShape, {
    depth: ledDepth,
    bevelEnabled: false,
    curveSegments: 24,
  });
  ledGeo.translate(0, 0, depth / 2 + bevel - 0.004);

  return { ribGeo, ledGeo };
}

/* Builds a clean continuous inverted-U arch extrusion with exact outer/inner bounds */
function createPortalArchGeometry({
  outerHalfW,
  outerTopY,
  innerHalfW,
  innerTopY,
  rOut,
  rIn,
  depth,
  bevel = 0.02,
  bevelSegments = 6,
  curveSegments = 48,
}: {
  outerHalfW: number;
  outerTopY: number;
  innerHalfW: number;
  innerTopY: number;
  rOut: number;
  rIn: number;
  depth: number;
  bevel?: number;
  bevelSegments?: number;
  curveSegments?: number;
}) {
  const oW = outerHalfW - bevel;
  const oY = outerTopY - bevel;
  const iW = innerHalfW + bevel;
  const iY = innerTopY + bevel;
  const bY = bevel;
  const ro = Math.max(0.05, rOut - bevel);
  const ri = Math.max(0.05, rIn + bevel);

  const shape = new THREE.Shape();
  shape.moveTo(-oW, bY);
  shape.lineTo(-oW, oY - ro);
  shape.absarc(-oW + ro, oY - ro, ro, Math.PI, Math.PI / 2, true);
  shape.lineTo(oW - ro, oY);
  shape.absarc(oW - ro, oY - ro, ro, Math.PI / 2, 0, true);
  shape.lineTo(oW, bY);
  shape.lineTo(iW, bY);
  shape.lineTo(iW, iY - ri);
  shape.absarc(iW - ri, iY - ri, ri, 0, Math.PI / 2, false);
  shape.lineTo(-iW + ri, iY);
  shape.absarc(-iW + ri, iY - ri, ri, Math.PI / 2, Math.PI, false);
  shape.lineTo(-iW, bY);
  shape.closePath();

  const extrudeDepth = Math.max(0.01, depth - bevel * 2);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: extrudeDepth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments,
    curveSegments,
  });
  geo.translate(0, 0, -extrudeDepth / 2);
  return geo;
}

/* Multi-layered architectural portal: dark anodized monolith + brushed titanium bezel + cove-lit amber arches */
function createSmoothPortalGeometries() {
  const outerShellGeo = createPortalArchGeometry({
    outerHalfW: 2.42,
    outerTopY: 4.42,
    innerHalfW: 1.76,
    innerTopY: 3.88,
    rOut: 1.04,
    rIn: 0.7,
    depth: 1.18,
    bevel: 0.06,
    bevelSegments: 4,
    curveSegments: 24,
  });

  const innerCollarGeo = createPortalArchGeometry({
    outerHalfW: 1.84,
    outerTopY: 3.96,
    innerHalfW: 1.68,
    innerTopY: 3.8,
    rOut: 0.78,
    rIn: 0.62,
    depth: 1.28,
    bevel: 0.028,
    bevelSegments: 3,
    curveSegments: 24,
  });

  const coveLedGeo = createPortalArchGeometry({
    outerHalfW: 1.87,
    outerTopY: 3.99,
    innerHalfW: 1.825,
    innerTopY: 3.945,
    rOut: 0.81,
    rIn: 0.765,
    depth: 0.03,
    bevel: 0.004,
    bevelSegments: 2,
    curveSegments: 24,
  });

  const tunnelRibGeo = createPortalArchGeometry({
    outerHalfW: 1.7,
    outerTopY: 3.82,
    innerHalfW: 1.655,
    innerTopY: 3.775,
    rOut: 0.64,
    rIn: 0.595,
    depth: 0.032,
    bevel: 0.005,
    bevelSegments: 2,
    curveSegments: 24,
  });

  return { outerShellGeo, innerCollarGeo, coveLedGeo, tunnelRibGeo };
}

/* Open-frame inverted-U architectural bollard matching portal style & reference photo */
function createBollardGeometries() {
  const outerGeo = createPortalArchGeometry({
    outerHalfW: 0.138,
    outerTopY: 0.7,
    innerHalfW: 0.106,
    innerTopY: 0.664,
    rOut: 0.012,
    rIn: 0.008,
    depth: 0.112,
    bevel: 0.005,
    bevelSegments: 3,
    curveSegments: 16,
  });

  const ledGeo = createPortalArchGeometry({
    outerHalfW: 0.114,
    outerTopY: 0.672,
    innerHalfW: 0.084,
    innerTopY: 0.642,
    rOut: 0.01,
    rIn: 0.006,
    depth: 0.098,
    bevel: 0.002,
    bevelSegments: 2,
    curveSegments: 16,
  });

  const innerTrimGeo = createPortalArchGeometry({
    outerHalfW: 0.086,
    outerTopY: 0.644,
    innerHalfW: 0.066,
    innerTopY: 0.622,
    rOut: 0.007,
    rIn: 0.005,
    depth: 0.104,
    bevel: 0.003,
    bevelSegments: 2,
    curveSegments: 16,
  });

  return { outerGeo, ledGeo, innerTrimGeo };
}

let cachedWarmSpillTex: THREE.CanvasTexture | null = null;

function createWarmSpillTexture() {
  if (cachedWarmSpillTex) return cachedWarmSpillTex;
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
    grad.addColorStop(0, 'rgba(245, 194, 107, 0.72)');
    grad.addColorStop(0.42, 'rgba(245, 194, 107, 0.34)');
    grad.addColorStop(0.75, 'rgba(245, 194, 107, 0.08)');
    grad.addColorStop(1, 'rgba(245, 194, 107, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  cachedWarmSpillTex = tex;
  return tex;
}

function refreshWarmSpillTexture(): void {
  if (cachedWarmSpillTex) {
    cachedWarmSpillTex.needsUpdate = true;
  }
}

/* Smooth Dusk (#1d283a -> #394b66) to Night (#0B0F17) sky shader with soft circular stars */
function SkyDome({
  scrollProgressRef,
  reducedMotion,
}: {
  scrollProgressRef: MutableRefObject<number>;
  reducedMotion: boolean;
}) {
  const skyMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uNightMix: { value: 0 },
        },
        vertexShader: `
          varying vec3 vWorldPos;
          void main() {
            vec4 worldPosition = modelMatrix * vec4(position, 1.0);
            vWorldPos = worldPosition.xyz;
            gl_Position = projectionMatrix * viewMatrix * worldPosition;
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform float uNightMix;
          varying vec3 vWorldPos;

          float hash(vec2 p) {
            return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
          }

          float noise(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            f = f * f * (3.0 - 2.0 * f);
            float a = hash(i);
            float b = hash(i + vec2(1.0, 0.0));
            float c = hash(i + vec2(0.0, 1.0));
            float d = hash(i + vec2(1.0, 1.0));
            return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
          }

          float fbm(vec2 p) {
            float v = 0.0;
            float a = 0.5;
            mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
            for (int i = 0; i < 4; i++) {
              v += a * noise(p);
              p = rot * p * 2.02;
              a *= 0.5;
            }
            return v;
          }

          void main() {
            vec3 dir = normalize(vWorldPos);
            float h = clamp(dir.y, 0.0, 1.0);

            vec2 uv = dir.xz / (dir.y + 0.25) * 1.1;
            uv += vec2(uTime * 0.01, uTime * 0.005);
            float cloud = smoothstep(0.3, 0.82, fbm(uv));

            // Dusk slate atmosphere (matches unified dark palette without stark white contrast)
            vec3 duskTop = vec3(0.09, 0.13, 0.20);
            vec3 duskMid = vec3(0.16, 0.22, 0.32);
            vec3 duskHoriz = vec3(0.24, 0.31, 0.42);
            vec3 duskCol = mix(duskMid, duskTop, cloud * 0.78);
            duskCol = mix(duskHoriz, duskCol, smoothstep(0.0, 0.32, h));

            // Deep night #0B0F17
            vec3 nightTop = vec3(0.03, 0.045, 0.075);
            vec3 nightHoriz = vec3(0.055, 0.08, 0.13);
            vec3 nightCol = mix(nightHoriz, nightTop, smoothstep(0.0, 0.55, h));

            // Soft circular warm-white stars (replaces previous boxy pale-blue squares)
            vec2 grid = dir.xy * 120.0 + dir.z * 60.0;
            vec2 cell = floor(grid);
            vec2 cellUv = fract(grid) - 0.5;
            float starSeed = hash(cell);
            if (starSeed > 0.988 && h > 0.06) {
              float dist = length(cellUv);
              float star = 1.0 - smoothstep(0.05, 0.26, dist);
              nightCol += vec3(0.95, 0.92, 0.86) * star * 0.45 * uNightMix;
            }

            vec3 finalCol = mix(duskCol, nightCol, uNightMix);
            gl_FragColor = vec4(finalCol, 1.0);
          }
        `,
      }),
    []
  );

  useFrame((_, delta) => {
    const nightMix = getNightMix(scrollProgressRef.current);
    if (!reducedMotion) {
      skyMaterial.uniforms.uTime.value += delta;
    }
    skyMaterial.uniforms.uNightMix.value = THREE.MathUtils.lerp(
      skyMaterial.uniforms.uNightMix.value,
      nightMix,
      Math.min(1, delta * 3.5)
    );
  });

  return (
    <mesh material={skyMaterial}>
      <sphereGeometry args={[260, 32, 24]} />
    </mesh>
  );
}

/* Smooth continuous fog & lighting interpolation from Dusk -> #0B0F17 Night */
function AtmosphereController({ scrollProgressRef }: { scrollProgressRef: MutableRefObject<number> }) {
  const { scene } = useThree();
  const fogDusk = useMemo(() => new THREE.Color('#273346'), []);
  const fogNight = useMemo(() => new THREE.Color('#0B0F17'), []);
  const currentFog = useMemo(() => new THREE.Color('#273346'), []);

  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const dirRef = useRef<THREE.DirectionalLight>(null);

  useFrame((_, delta) => {
    const nightMix = getNightMix(scrollProgressRef.current);
    currentFog.copy(fogDusk).lerp(fogNight, nightMix);
    if (scene.fog && scene.fog instanceof THREE.Fog) {
      scene.fog.color.lerp(currentFog, Math.min(1, delta * 4));
      scene.fog.near = THREE.MathUtils.lerp(28, 20, nightMix);
      scene.fog.far = THREE.MathUtils.lerp(115, 84, nightMix);
    }
    if (hemiRef.current) {
      // Keep minimum fill at 0.98 so iPhones & boards never turn into unreadable black blocks
      hemiRef.current.intensity = THREE.MathUtils.lerp(1.45, 0.98, nightMix);
    }
    if (dirRef.current) {
      dirRef.current.intensity = THREE.MathUtils.lerp(1.35, 0.92, nightMix);
    }
  });

  return (
    <>
      <fog attach="fog" args={['#273346', 28, 115]} />
      <hemisphereLight ref={hemiRef} args={['#d8e2f0', '#1b2434', 1.45]} />
      <directionalLight ref={dirRef} position={[6, 26, 28]} intensity={1.35} color="#F2F4F8" />
    </>
  );
}

function CameraRig({
  scrollProgressRef,
  reducedMotion,
  isMobile,
}: {
  scrollProgressRef: MutableRefObject<number>;
  reducedMotion: boolean;
  isMobile: boolean;
}) {
  const { camera, pointer, size } = useThree();
  const aspect = size.width / Math.max(1, size.height);
  const isPortrait = aspect < 1.05;

  const pathCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 2.25, isPortrait ? 25.5 : 19.0),
        new THREE.Vector3(0, 2.25, 3.0),
        new THREE.Vector3(0, 2.35, -11.5),
        new THREE.Vector3(isPortrait ? 0 : 0.4, 2.35, -24.0),
        new THREE.Vector3(isPortrait ? 0 : 0.6, 2.35, -36.0),
        new THREE.Vector3(0, 2.45, -56.0),
        new THREE.Vector3(0, 2.45, -74.0),
        new THREE.Vector3(isPortrait ? 0 : 0.5, 2.35, -90.0),
        new THREE.Vector3(isPortrait ? 0 : 0.5, 2.35, -108.0),
        new THREE.Vector3(isPortrait ? -0.9 : 0.3, 2.35, -119.5),
        new THREE.Vector3(isPortrait ? 0.9 : -0.3, 2.35, -126.5),
        new THREE.Vector3(isPortrait ? -0.9 : 0.3, 2.35, -133.5),
        new THREE.Vector3(isPortrait ? 0.9 : -0.3, 2.35, -140.5),
        new THREE.Vector3(isPortrait ? -0.9 : 0.3, 2.35, -147.5),
        new THREE.Vector3(isPortrait ? 0.9 : -0.3, 2.35, -154.5),
        new THREE.Vector3(isPortrait ? -0.9 : 0.3, 2.35, -161.5),
        new THREE.Vector3(0, 2.6, isPortrait ? -175.5 : -181.5),
      ]),
    [isPortrait]
  );

  const targetPos = useRef(new THREE.Vector3(0, 2.25, 19.0));
  const lookTarget = useRef(new THREE.Vector3(0, 2.5, -10));
  const desiredLookVec = useRef(new THREE.Vector3());

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 0.999);
    const aheadT = THREE.MathUtils.clamp(t + 0.06, 0, 1);

    // Dynamically widen FOV on portrait mobile & narrower desktop viewports so monument & phones never clip sideways
    if (camera instanceof THREE.PerspectiveCamera) {
      const targetFov = isPortrait
        ? Math.min(68, Math.max(54, (48 / Math.max(0.55, aspect)) * 0.72))
        : aspect < 1.5
          ? THREE.MathUtils.lerp(52, 46, Math.max(0, (aspect - 1.05) / 0.45))
          : 46;
      if (Math.abs(camera.fov - targetFov) > 0.2) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, 1 - Math.exp(-6 * dt));
        camera.updateProjectionMatrix();
      }
    }

    const posOnCurve = pathCurve.getPointAt(t);
    const lookOnCurve = pathCurve.getPointAt(aheadT);
    const px = reducedMotion || isMobile ? 0 : pointer.x;
    const py = reducedMotion || isMobile ? 0 : pointer.y;

    // On portrait mobile in interior halls, pitch look lower so 3D objects sit cleanly in top ~46% above bottom cards
    const mobileYShift = isPortrait && t > 0.14 && t < 0.92 ? -0.95 : 0;

    targetPos.current.set(posOnCurve.x + px * 0.4, posOnCurve.y + py * 0.18, posOnCurve.z);
    const damp = reducedMotion ? 1 : 1 - Math.exp(-6 * dt);
    camera.position.lerp(targetPos.current, damp);

    const isEnd = t > 0.93;
    const desiredLookX = isEnd ? px * 0.45 : lookOnCurve.x * 0.45 + px * 0.75;
    // Pitch hero view slightly higher on compact-height laptop screens so 3D "M. USMAN" sits cleanly below hero CTAs
    const compactHeight =
      !isPortrait && size.height < 840 ? THREE.MathUtils.clamp((840 - size.height) / 200, 0, 1) : 0;
    const heroLookY = isPortrait ? 2.4 : THREE.MathUtils.lerp(2.75, 3.75, compactHeight);
    const corridorLookY = isEnd ? 2.95 + py * 0.18 : 2.25 + py * 0.22;
    const baseLookY =
      t < 0.12
        ? THREE.MathUtils.lerp(heroLookY + py * 0.2, corridorLookY, THREE.MathUtils.smoothstep(t, 0.02, 0.12))
        : corridorLookY;
    const desiredLookY = baseLookY + mobileYShift;
    const desiredLookZ = isEnd ? -194 : lookOnCurve.z - 8;

    desiredLookVec.current.set(desiredLookX, desiredLookY, desiredLookZ);
    lookTarget.current.lerp(desiredLookVec.current, damp);
    camera.lookAt(lookTarget.current);
  });

  return null;
}

function EntrancePlaza({ isMobile }: { isMobile: boolean }) {
  const skyline: [number, number, number, number, number, number][] = [
    [-22, 2.5, -24, 5.8, 5.0, 4],
    [-14, 3.0, -28, 6.4, 6.0, 5],
    [15, 2.8, -26, 6.2, 5.6, 4],
    [24, 2.4, -23, 5.6, 4.8, 4],
  ];

  const { outerShellGeo, innerCollarGeo, coveLedGeo, tunnelRibGeo } = useMemo(
    () => createSmoothPortalGeometries(),
    []
  );
  const bollardGeos = useMemo(() => createBollardGeometries(), []);
  const warmSpillTex = useMemo(() => createWarmSpillTexture(), []);

  // Tighten horizontal letter spread slightly on mobile so full "M. USMAN [ ] SIDDIQUI" fits edge-to-edge
  const textScale = isMobile ? 0.72 : 1;
  const textX = isMobile ? 6.15 : 8.35;

  return (
    <group position={[0, 0, -10]}>
      {/* Rounded architectural skyline blocks behind the plaza */}
      {skyline.map(([x, y, z, w, h, d], i) => (
        <RoundedBox key={i} args={[w, h, d]} radius={0.45} smoothness={4} position={[x, y, z]}>
          <meshStandardMaterial color="#36465d" roughness={0.9} metalness={0.05} />
        </RoundedBox>
      ))}

      {/* Satin slate-silver architectural typography: M. USMAN [PORTAL] SIDDIQUI */}
      <Center position={[-textX, isMobile ? 1.05 : 1.4, 0]} scale={textScale}>
        <Text3D
          font={FONT_DATA}
          size={1.72}
          height={0.68}
          curveSegments={10}
          bevelEnabled
          bevelThickness={0.025}
          bevelSize={0.015}
          bevelSegments={3}
          letterSpacing={0.04}
        >
          {PROFILE.monumentLeft}
          <meshStandardMaterial color="#D6DFEC" roughness={0.38} metalness={0.22} />
        </Text3D>
      </Center>

      <Center position={[textX, isMobile ? 1.05 : 1.4, 0]} scale={textScale}>
        <Text3D
          font={FONT_DATA}
          size={1.72}
          height={0.68}
          curveSegments={10}
          bevelEnabled
          bevelThickness={0.025}
          bevelSize={0.015}
          bevelSegments={3}
          letterSpacing={0.04}
        >
          {PROFILE.monumentRight}
          <meshStandardMaterial color="#D6DFEC" roughness={0.38} metalness={0.22} />
        </Text3D>
      </Center>

      {/* Multi-layered architectural portal: dark anodized monolith + brushed titanium bezel + cove-lit amber arches */}
      <group position={[0, 0, 0]}>
        {/* Outer dark anodized architectural arch */}
        <mesh geometry={outerShellGeo}>
          <meshStandardMaterial color="#1b2434" roughness={0.4} metalness={0.45} />
        </mesh>

        {/* Protruding brushed titanium inner bezel collar */}
        <mesh geometry={innerCollarGeo}>
          <meshStandardMaterial color="#334157" roughness={0.28} metalness={0.68} />
        </mesh>

        {/* Recessed warm-amber cove halo nestled between outer arch and titanium collar */}
        <mesh geometry={coveLedGeo} position={[0, 0, 0.595]}>
          <meshStandardMaterial color="#F5C26B" emissive="#F5C26B" emissiveIntensity={1.15} />
        </mesh>
        <mesh geometry={coveLedGeo} position={[0, 0, -0.595]}>
          <meshStandardMaterial color="#F5C26B" emissive="#F5C26B" emissiveIntensity={1.0} />
        </mesh>

        {/* Recessed illuminated micro-ribs giving architectural depth inside the portal passage */}
        {[0.44, 0, -0.44].map((rz) => (
          <mesh key={rz} geometry={tunnelRibGeo} position={[0, 0, rz]}>
            <meshStandardMaterial color="#F5C26B" emissive="#F5C26B" emissiveIntensity={1.05} />
          </mesh>
        ))}

        {/* Anchoring stepped stone plinth shoes + subtle warm threshold strip */}
        {[-2.06, 2.06].map((px) => (
          <RoundedBox
            key={px}
            args={[0.96, 0.18, 1.48]}
            radius={0.05}
            smoothness={4}
            position={[px, 0.09, 0]}
          >
            <meshStandardMaterial color="#131a26" roughness={0.65} metalness={0.25} />
          </RoundedBox>
        ))}
        <mesh position={[0, 0.012, 0]}>
          <boxGeometry args={[3.36, 0.024, 0.07]} />
          <meshStandardMaterial color="#F5C26B" emissive="#F5C26B" emissiveIntensity={0.85} />
        </mesh>

        {/* Invisible depth-only occluder walls around the gate aperture (blocks corridor outside gate in Z-buffer) */}
        <GateDepthOccluder />

        <pointLight position={[0, 3.3, 0.4]} color="#F5C26B" intensity={6} distance={8} decay={2} />
        <pointLight position={[0, 2.1, 2.3]} color="#F5C26B" intensity={8} distance={14} decay={2} />
      </group>

      {/* Open-frame architectural lantern bollards matching portal style */}
      {[-2.2, 2.2].map((bx) =>
        [4.5, 9.5, 14.5, 19.5].map((bz) => (
          <group key={`${bx}-${bz}`} position={[bx, 0, bz]}>
            {/* Dark anodized outer U-frame */}
            <mesh geometry={bollardGeos.outerGeo}>
              <meshStandardMaterial color="#1b2434" roughness={0.38} metalness={0.5} />
            </mesh>
            {/* Recessed warm-amber (#F5C26B) glowing inner cove */}
            <mesh geometry={bollardGeos.ledGeo}>
              <meshStandardMaterial color="#F5C26B" emissive="#F5C26B" emissiveIntensity={1.85} />
            </mesh>
            {/* Inner dark anodized trim framing the open hollow center */}
            <mesh geometry={bollardGeos.innerTrimGeo}>
              <meshStandardMaterial color="#1b2434" roughness={0.42} metalness={0.45} />
            </mesh>
            {/* Soft warm amber light spill on the floor around the bollard */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
              <planeGeometry args={[1.35, 1.35]} />
              <meshBasicMaterial
                map={warmSpillTex}
                transparent
                opacity={0.9}
                depthWrite={false}
                blending={THREE.AdditiveBlending}
              />
            </mesh>
          </group>
        ))
      )}
    </group>
  );
}

function CribColonnade({
  scrollProgressRef,
  visible,
}: {
  scrollProgressRef: MutableRefObject<number>;
  visible: boolean;
}) {
  const finsRef = useRef<THREE.InstancedMesh>(null);

  const ribs = useMemo(() => {
    const arr: number[] = [];
    for (let z = -22; z >= -176; z -= 8) arr.push(z);
    return arr;
  }, []);

  const fins = useMemo(() => {
    const arr: number[] = [];
    for (let z = -18; z >= -178; z -= 1.45) arr.push(z);
    return arr;
  }, []);

  const { ribGeo, ledGeo } = useMemo(
    () =>
      createSmoothCBracketGeometries({
        armWidth: 1.95,
        height: 7.25,
        thickness: 0.5,
        outerRadius: 1.48,
        depth: 0.44,
        bevel: 0.045,
        ledWidth: 0.056,
        ledDepth: 0.024,
        tipTrim: 0.16,
      }),
    []
  );

  const finGeo = useMemo(() => new THREE.BoxGeometry(0.24, 8.4, 0.44), []);
  const finMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#121826', roughness: 0.78, metalness: 0.14 }),
    []
  );
  const ribMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#2f3a4d', roughness: 0.75, metalness: 0.12 }),
    []
  );
  const ledMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#F5C26B',
        emissive: '#F5C26B',
        emissiveIntensity: 1.25,
      }),
    []
  );
  const ceilingLedMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#F5C26B',
        emissive: '#F5C26B',
        emissiveIntensity: 1.06,
      }),
    []
  );

  useEffect(() => {
    if (!finsRef.current) return;
    const dummy = new THREE.Object3D();
    let idx = 0;
    fins.forEach((z) => {
      dummy.position.set(-7.0, 4.2, z);
      dummy.updateMatrix();
      finsRef.current!.setMatrixAt(idx++, dummy.matrix);

      dummy.position.set(7.0, 4.2, z);
      dummy.updateMatrix();
      finsRef.current!.setMatrixAt(idx++, dummy.matrix);
    });
    finsRef.current.instanceMatrix.needsUpdate = true;
  }, [fins]);

  useFrame(() => {
    const emissiveStrength = THREE.MathUtils.lerp(1.25, 1.9, getNightMix(scrollProgressRef.current));
    ledMat.emissiveIntensity = emissiveStrength;
    ceilingLedMat.emissiveIntensity = emissiveStrength * 0.85;
  });

  if (!visible) return null;

  return (
    <group>
      <instancedMesh ref={finsRef} args={[finGeo, finMat, fins.length * 2]} frustumCulled={false} />

      <mesh position={[0, 7.65, -98]}>
        <boxGeometry args={[1.45, 0.35, 162]} />
        <meshStandardMaterial color="#1a2232" roughness={0.8} metalness={0.1} />
      </mesh>
      <mesh position={[0, 7.46, -98]} material={ceilingLedMat}>
        <boxGeometry args={[0.07, 0.04, 162]} />
      </mesh>

      {ribs.map((z) => (
        <group key={z} position={[0, 0, z]}>
          <group position={[-6.22, 0, 0]}>
            <mesh geometry={ribGeo} material={ribMat} />
            <mesh geometry={ledGeo} material={ledMat} />
          </group>

          <group position={[6.22, 0, 0]} scale={[-1, 1, 1]}>
            <mesh geometry={ribGeo} material={ribMat} />
            <mesh geometry={ledGeo} material={ledMat} />
          </group>
        </group>
      ))}
    </group>
  );
}

function AboutHall({ reducedMotion, isMobile }: { reducedMotion: boolean; isMobile: boolean }) {
  return (
    <group>
      <Text
        position={[0, 0.025, -36]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={2.4}
        letterSpacing={0.25}
        color="#F5C26B"
        fillOpacity={0.45}
        anchorX="center"
        anchorY="middle"
      >
        ABOUT
      </Text>

      <group position={[isMobile ? 0 : -2.25, 0, isMobile ? -36.5 : -39]}>
        <RoundedBox args={[1.5, 0.35, 1.5]} radius={0.08} smoothness={3} position={[0, 0.18, 0]}>
          <meshStandardMaterial color="#253044" roughness={0.72} metalness={0.15} />
        </RoundedBox>
        <Float
          speed={reducedMotion ? 0 : 1.4}
          rotationIntensity={reducedMotion ? 0 : 0.25}
          floatIntensity={reducedMotion ? 0 : 0.22}
        >
          <mesh position={[0, 2.0, 0]}>
            <octahedronGeometry args={[0.85, 0]} />
            <meshStandardMaterial
              color="#F5C26B"
              emissive="#F5C26B"
              emissiveIntensity={0.24}
              roughness={0.32}
              metalness={0.42}
            />
          </mesh>
          <mesh position={[0, 2.0, 0]} scale={1.18}>
            <octahedronGeometry args={[0.85, 0]} />
            <meshBasicMaterial color="#FBE1AE" wireframe transparent opacity={0.7} />
          </mesh>
        </Float>
        <pointLight position={[0.6, 2.4, 1.6]} color="#F5C26B" intensity={4.5} distance={6.5} decay={2} />
        <Text position={[0, 0.65, 0.78]} fontSize={0.15} letterSpacing={0.16} color="#F5C26B" anchorX="center">
          AI &amp; MOBILE SYSTEMS
        </Text>
      </group>
    </group>
  );
}

/* Scattered floating 3D capsule skill pills along the left & right corridor walls */
function ExpertiseHall({ reducedMotion, isMobile }: { reducedMotion: boolean; isMobile: boolean }) {
  return (
    <group>
      <Text
        position={[0, 0.025, -66]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={2.1}
        letterSpacing={0.2}
        color="#F5C26B"
        fillOpacity={0.45}
        anchorX="center"
        anchorY="middle"
      >
        EXPERTISE
      </Text>

      {FLOATING_SKILLS.map((skill, i) => {
        const isLeft = i % 2 === 0;
        const x = isMobile
          ? (isLeft ? -1.85 : 1.85) + (isLeft ? -(i % 2) * 0.55 : (i % 2) * 0.55)
          : isLeft
            ? -3.4 - (i % 3) * 0.45
            : 3.4 + (i % 3) * 0.45;
        const y = isMobile ? 2.8 + ((i * 0.85) % 1.8) : 1.6 + ((i * 1.1) % 3.2);
        const z = -58 - i * 2.1;
        return (
          <Float
            key={skill}
            speed={reducedMotion ? 0 : 1.2 + (i % 3) * 0.25}
            floatIntensity={reducedMotion ? 0 : 0.28}
            rotationIntensity={0.05}
          >
            <group position={[x, y, z]} scale={isMobile ? 0.82 : 1}>
              <mesh rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.62]}>
                <capsuleGeometry args={[0.21, 1.48, 12, 24]} />
                <meshStandardMaterial
                  color="#5a697f"
                  emissive="#3b485e"
                  emissiveIntensity={0.28}
                  roughness={0.38}
                  metalness={0.18}
                />
              </mesh>
              <Text position={[0, 0, 0.145]} fontSize={0.16} color="#F2F4F8" anchorX="center" anchorY="middle">
                {skill}
              </Text>
            </group>
          </Float>
        );
      })}
    </group>
  );
}

function ExperienceHall({ onSelectExperience }: { onSelectExperience: (e: ExperienceItem) => void }) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const boardGeo = useMemo(() => createRoundedSlabGeometry(2.06, 3.56, 0.09, 0.12, 0.012), []);
  const textures = useMemo(
    () => EXPERIENCE.map((exp, idx) => createExperienceBoardTexture(exp, idx)),
    []
  );

  return (
    <group>
      <Text
        position={[0, 0.025, -96]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={1.9}
        letterSpacing={0.18}
        color="#F5C26B"
        fillOpacity={0.45}
        anchorX="center"
        anchorY="middle"
      >
        EXPERIENCE
      </Text>

      {EXPERIENCE.map((exp, idx) => {
        const tex = textures[idx];
        const z = -95 - idx * 6.2;
        const isHovered = hoveredIdx === idx;
        return (
          <group
            key={exp.role + exp.period}
            position={[-2.95, 0, z]}
            rotation={[0, 0.28, 0]}
            scale={isHovered ? 1.03 : 1}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoveredIdx(idx);
              soundEngine.playHover();
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
              setHoveredIdx(null);
              document.body.style.cursor = 'auto';
            }}
            onClick={(e) => {
              e.stopPropagation();
              onSelectExperience(exp);
            }}
          >
            {/* Stepped architectural stone plinth */}
            <mesh position={[0, 0.18, 0]} receiveShadow>
              <boxGeometry args={[2.45, 0.36, 1.05]} />
              <meshStandardMaterial color="#161d2c" roughness={0.82} metalness={0.1} />
            </mesh>
            <mesh position={[0, 0.44, 0]} receiveShadow>
              <boxGeometry args={[2.18, 0.2, 0.8]} />
              <meshStandardMaterial color="#1f283b" roughness={0.78} metalness={0.12} />
            </mesh>

            {/* Plinth warm accent strip */}
            <mesh position={[0, 0.55, 0.38]}>
              <boxGeometry args={[1.85, 0.028, 0.03]} />
              <meshStandardMaterial
                color="#F5C26B"
                emissive="#F5C26B"
                emissiveIntensity={isHovered ? 2.0 : 1.1}
              />
            </mesh>

            {/* Sleek dark anodized metallic board housing */}
            <mesh geometry={boardGeo} position={[0, 2.34, 0]}>
              <meshStandardMaterial
                color="#171f30"
                roughness={0.38}
                metalness={0.55}
                emissive="#F5C26B"
                emissiveIntensity={isHovered ? 0.12 : 0}
              />
            </mesh>
            <mesh position={[0, 2.34, 0.064]}>
              <planeGeometry args={[1.94, 3.42]} />
              <meshBasicMaterial map={tex} toneMapped={false} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

function SelectedWorkGallery({ onSelectProject }: { onSelectProject: (p: ProjectItem) => void }) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const phoneBodyGeo = useMemo(() => createRoundedSlabGeometry(1.92, 4.02, 0.24, 0.16, 0.014), []);
  const phoneBezelGeo = useMemo(() => createRoundedSlabGeometry(1.82, 3.92, 0.2, 0.02, 0.004), []);
  const cameraPlateauGeo = useMemo(() => createRoundedSlabGeometry(1.72, 0.88, 0.16, 0.07, 0.01), []);
  const textures = useMemo(
    () => PROJECTS.map((project, idx) => createAppScreenTexture(project, idx)),
    []
  );

  return (
    <group>
      <Text
        position={[0, 0.025, -124]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={2.1}
        letterSpacing={0.2}
        color="#F5C26B"
        fillOpacity={0.45}
        anchorX="center"
        anchorY="middle"
      >
        SELECTED WORK
      </Text>

      {PROJECTS.map((project, idx) => {
        const tex = textures[idx];
        const isLeft = idx % 2 === 0;
        const x = isLeft ? -2.95 : 2.95;
        const rotY = isLeft ? 0.36 : -0.36;
        const z = -126 - idx * 7.0;
        const isHovered = hoveredIdx === idx;
        return (
          <group
            key={project.id}
            position={[x, 0, z]}
            rotation={[0, rotY, 0]}
            scale={isHovered ? 1.035 : 1}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoveredIdx(idx);
              soundEngine.playHover();
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
              setHoveredIdx(null);
              document.body.style.cursor = 'auto';
            }}
            onClick={(e) => {
              e.stopPropagation();
              onSelectProject(project);
            }}
          >
            <mesh position={[0, 0.2, 0]} receiveShadow>
              <boxGeometry args={[2.35, 0.4, 1.25]} />
              <meshStandardMaterial color="#161d2c" roughness={0.82} metalness={0.1} />
            </mesh>
            <mesh position={[0, 0.52, 0]} receiveShadow>
              <boxGeometry args={[1.95, 0.26, 0.98]} />
              <meshStandardMaterial color="#1f283b" roughness={0.78} metalness={0.12} />
            </mesh>

            <mesh position={[0, 0.66, 0.46]}>
              <boxGeometry args={[1.65, 0.03, 0.04]} />
              <meshStandardMaterial
                color="#F5C26B"
                emissive="#F5C26B"
                emissiveIntensity={isHovered ? 2.1 : 1.3}
              />
            </mesh>

            {/* iPhone 18 Pro Max Hardware Assembly (slightly lowered y=2.55 so top label never clips navbar) */}
            <group position={[0, 2.55, 0]} scale={0.9}>
              <mesh geometry={phoneBodyGeo}>
                <meshStandardMaterial
                  color={['#363c48', '#a6aeb8', '#8397ab', '#5d2b36'][idx % 4]}
                  roughness={0.34}
                  metalness={0.72}
                  emissive="#F5C26B"
                  emissiveIntensity={isHovered ? 0.14 : 0}
                />
              </mesh>

              <mesh geometry={phoneBezelGeo} position={[0, 0, 0.078]}>
                <meshStandardMaterial color="#090b0f" roughness={0.18} metalness={0.1} />
              </mesh>

              <mesh position={[0, 0, 0.091]}>
                <planeGeometry args={[1.74, 3.82]} />
                <meshBasicMaterial map={tex} toneMapped={false} />
              </mesh>

              {/* Left Buttons */}
              <mesh position={[-0.968, 1.05, 0]}>
                <boxGeometry args={[0.025, 0.16, 0.05]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.25} />
              </mesh>
              <mesh position={[-0.968, 0.68, 0]}>
                <boxGeometry args={[0.025, 0.28, 0.05]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.25} />
              </mesh>
              <mesh position={[-0.968, 0.30, 0]}>
                <boxGeometry args={[0.025, 0.28, 0.05]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.25} />
              </mesh>

              {/* Right Power + Camera Control */}
              <mesh position={[0.968, 0.62, 0]}>
                <boxGeometry args={[0.025, 0.38, 0.05]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.25} />
              </mesh>
              <mesh position={[0.965, -0.58, 0]}>
                <boxGeometry args={[0.02, 0.30, 0.045]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.2} />
              </mesh>

              {/* Rear Pro Fusion Camera Plateau */}
              <group position={[0, 1.32, -0.105]}>
                <mesh geometry={cameraPlateauGeo}>
                  <meshStandardMaterial
                    color={['#252a34', '#8e97a3', '#6f8295', '#462129'][idx % 4]}
                    roughness={0.32}
                    metalness={0.68}
                  />
                </mesh>
                {[
                  [-0.52, 0.21],
                  [-0.52, -0.21],
                  [-0.14, 0.0],
                ].map(([lx, ly], lIdx) => (
                  <group key={lIdx} position={[lx, ly, -0.045]} rotation={[Math.PI / 2, 0, 0]}>
                    <mesh>
                      <cylinderGeometry args={[0.165, 0.165, 0.04, 24]} />
                      <meshStandardMaterial color="#cbd5e1" metalness={0.9} roughness={0.2} />
                    </mesh>
                    <mesh position={[0, -0.015, 0]}>
                      <cylinderGeometry args={[0.125, 0.125, 0.03, 24]} />
                      <meshStandardMaterial color="#0b1526" metalness={0.4} roughness={0.08} />
                    </mesh>
                  </group>
                ))}
                <mesh position={[0.56, 0.2, -0.038]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.06, 0.06, 0.01, 16]} />
                  <meshStandardMaterial color="#fef3c7" emissive="#F5C26B" emissiveIntensity={0.4} />
                </mesh>
                <mesh position={[0.56, -0.2, -0.038]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.065, 0.065, 0.01, 16]} />
                  <meshStandardMaterial color="#0f172a" roughness={0.2} />
                </mesh>
              </group>
            </group>

            {/* Clear readable label positioned safely below top navbar */}
            <Text
              position={[0, 4.62, 0]}
              fontSize={0.17}
              letterSpacing={0.16}
              color={isHovered ? '#F5C26B' : '#F2F4F8'}
              anchorX="center"
            >
              {`0${idx + 1} // ${project.title.toUpperCase()}`}
            </Text>
          </group>
        );
      })}
    </group>
  );
}

/* Widened Contact brackets (x = ±6.6) so they never overlap centered headline or buttons */
function ContactTerrace({ onOpenContact }: { onOpenContact: () => void }) {
  const { ribGeo, ledGeo } = useMemo(
    () =>
      createSmoothCBracketGeometries({
        armWidth: 2.05,
        height: 7.45,
        thickness: 0.66,
        outerRadius: 1.65,
        depth: 0.76,
        bevel: 0.055,
        ledWidth: 0.072,
        ledDepth: 0.03,
        tipTrim: 0.2,
      }),
    []
  );

  return (
    <group position={[0, 0, -194]}>
      <Text
        position={[0, 0.03, 7.5]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={2.6}
        letterSpacing={0.22}
        color="#F5C26B"
        fillOpacity={0.45}
        anchorX="center"
        anchorY="middle"
      >
        CONTACT
      </Text>

      {[-1, 1].map((side) => (
        <group
          key={side}
          position={[side * 6.95, 0, 0]}
          scale={[side * -1, 1, 1]}
          onClick={(e) => {
            e.stopPropagation();
            onOpenContact();
          }}
        >
          <mesh geometry={ribGeo}>
            <meshStandardMaterial color="#1b2333" roughness={0.7} metalness={0.15} />
          </mesh>
          <mesh geometry={ledGeo}>
            <meshStandardMaterial color="#F5C26B" emissive="#F5C26B" emissiveIntensity={1.75} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function PlazaFloor({
  scrollProgressRef,
  lightweight,
}: {
  scrollProgressRef: MutableRefObject<number>;
  lightweight: boolean;
}) {
  const { colorMap, roughnessMap } = useMemo(() => createPlazaTextures(), []);
  const duskColor = useMemo(() => new THREE.Color('#2c384b'), []);
  const nightColor = useMemo(() => new THREE.Color('#0E131D'), []);
  const targetColor = useMemo(() => new THREE.Color('#2c384b'), []);
  const matRef = useRef<any>(null);

  useFrame((_, delta) => {
    if (!matRef.current) return;
    const nightMix = getNightMix(scrollProgressRef.current);
    targetColor.copy(duskColor).lerp(nightColor, nightMix);
    matRef.current.color.lerp(targetColor, Math.min(1, delta * 4));
  });

  if (lightweight) {
    return (
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -90]}>
        <planeGeometry args={[150, 260]} />
        <meshStandardMaterial
          ref={matRef}
          map={colorMap}
          roughnessMap={roughnessMap}
          roughness={0.72}
          metalness={0.15}
          color="#2c384b"
        />
      </mesh>
    );
  }

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -90]} receiveShadow>
      <planeGeometry args={[150, 260]} />
      <MeshReflectorMaterial
        ref={matRef}
        map={colorMap}
        roughnessMap={roughnessMap}
        blur={REFLECTOR_BLUR}
        resolution={512}
        mixBlur={0.72}
        mixStrength={16}
        roughness={0.82}
        depthScale={0.9}
        minDepthThreshold={0.4}
        maxDepthThreshold={1.4}
        color="#2c384b"
        metalness={0.1}
        mirror={0.36}
      />
    </mesh>
  );
}

/* Invisible depth-only occluder walls surrounding the 3.32m x 3.8m gate opening */
function GateDepthOccluder() {
  const occluderRef = useRef<THREE.Group>(null);

  useFrame(({ camera }) => {
    if (!occluderRef.current) return;
    occluderRef.current.visible = camera.position.z > -9.6;
  });

  return (
    <group ref={occluderRef} position={[0, 0, -0.05]}>
      {/* Above gate opening (y: 3.8 .. 40) */}
      <mesh position={[0, 21.9, 0]} renderOrder={1}>
        <planeGeometry args={[120, 36.2]} />
        <meshBasicMaterial colorWrite={false} depthWrite side={THREE.DoubleSide} />
      </mesh>
      {/* Left of gate opening (x: -61.68 .. -1.68, y: 0 .. 3.8) */}
      <mesh position={[-31.68, 1.9, 0]} renderOrder={1}>
        <planeGeometry args={[60, 3.8]} />
        <meshBasicMaterial colorWrite={false} depthWrite side={THREE.DoubleSide} />
      </mesh>
      {/* Right of gate opening (x: 1.68 .. 61.68, y: 0 .. 3.8) */}
      <mesh position={[31.68, 1.9, 0]} renderOrder={1}>
        <planeGeometry args={[60, 3.8]} />
        <meshBasicMaterial colorWrite={false} depthWrite side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

/* Renders interior meshes after the depth-only gate occluder while camera is outside (z > -9.6) */
function InteriorPortalClip({ children }: { children: React.ReactNode }) {
  const groupRef = useRef<THREE.Group>(null);
  const lastClipped = useRef<boolean | null>(null);

  useFrame(({ camera }) => {
    if (!groupRef.current) return;
    const clipped = camera.position.z > -9.6;
    if (clipped === lastClipped.current) return;
    lastClipped.current = clipped;
    const nextOrder = clipped ? 2 : 0;

    groupRef.current.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh || (obj as THREE.Line).isLine) {
        if (obj.renderOrder !== nextOrder) {
          obj.renderOrder = nextOrder;
        }
      }
    });
  });

  return <group ref={groupRef}>{children}</group>;
}

export const WalkthroughScene = memo(function WalkthroughScene({
  scrollProgressRef,
  reducedMotion,
  isMobile,
  onSceneReady,
  onSelectProject,
  onSelectExperience,
  onOpenContact,
}: WalkthroughSceneProps) {
  const canvasCleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      canvasCleanupRef.current?.();
      canvasCleanupRef.current = null;
    };
  }, []);

  return (
    <Canvas
      dpr={isMobile ? [1, 1.25] : [1, 1.5]}
      camera={{ position: [0, 2.25, 19.0], fov: 46, near: 0.1, far: 280 }}
      onCreated={({ gl }) => {
        const dom = gl.domElement;
        const onContextLost = (e: Event) => {
          e.preventDefault();
        };
        const onContextRestored = () => {
          refreshExhibitionTextures();
          refreshPlazaTextures();
          refreshWarmSpillTexture();
        };
        dom.addEventListener('webglcontextlost', onContextLost, false);
        dom.addEventListener('webglcontextrestored', onContextRestored, false);
        canvasCleanupRef.current = () => {
          dom.removeEventListener('webglcontextlost', onContextLost, false);
          dom.removeEventListener('webglcontextrestored', onContextRestored, false);
        };

        // Wait two frames so shaders, Text3D, and procedural textures finish initial upload
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            onSceneReady?.();
          });
        });
      }}
      gl={{
        antialias: true,
        stencil: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.05,
      }}
    >
      <SkyDome scrollProgressRef={scrollProgressRef} reducedMotion={reducedMotion} />
      <AtmosphereController scrollProgressRef={scrollProgressRef} />
      <CameraRig
        scrollProgressRef={scrollProgressRef}
        reducedMotion={reducedMotion}
        isMobile={isMobile}
      />

      <PlazaFloor scrollProgressRef={scrollProgressRef} lightweight={isMobile || reducedMotion} />
      <EntrancePlaza isMobile={isMobile} />
      <InteriorPortalClip>
        <CribColonnade scrollProgressRef={scrollProgressRef} visible />
        <AboutHall reducedMotion={reducedMotion} isMobile={isMobile} />
        <ExpertiseHall reducedMotion={reducedMotion} isMobile={isMobile} />
        <ExperienceHall onSelectExperience={onSelectExperience} />
        <SelectedWorkGallery onSelectProject={onSelectProject} />
        <ContactTerrace onOpenContact={onOpenContact} />
      </InteriorPortalClip>
    </Canvas>
  );
});
