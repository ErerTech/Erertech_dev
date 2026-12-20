import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { useTheme } from '../../hooks/useTheme';
import { usePrefersReducedMotion } from '../../hooks/useUtilities';
import {
  WORLD_BOUNDS,
  buildElevationContours,
  buildPeak3DVertices,
  getReconstructionPhases,
  samplePolyline,
  type Vec3,
} from '../../lib/digitalPeaksGeometry';
import { DigitalPeaksFallbackSvg } from './DigitalPeaksFallbackSvg';

export { DigitalPeaksFallbackSvg };

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

interface PeaksMaterialPalette {
  facetPrimary: THREE.MeshStandardMaterial;
  facetSecondary: THREE.MeshStandardMaterial;
  silhouetteMat: THREE.LineBasicMaterial;
  wireMat: THREE.LineBasicMaterial;
  contourMat: THREE.LineBasicMaterial;
  datumMat: THREE.LineBasicMaterial;
  echoMat: THREE.LineBasicMaterial;
  signalBaseMat: THREE.LineBasicMaterial;
  signalPulseMat: THREE.LineBasicMaterial;
  vertexPrimaryMat: THREE.MeshBasicMaterial;
  vertexAccentMat: THREE.MeshBasicMaterial;
  summitReticleMat: THREE.LineBasicMaterial;
}

function applyThemePalette(mats: PeaksMaterialPalette, isDark: boolean) {
  // Light mode: dark graphite geometry, fine gray supporting lines, crisp orange accents.
  // Dark mode: crisp white geometry, fine dark-gray supporting lines, luminous orange accents.
  mats.facetPrimary.color.set(isDark ? 0x1d1d1d : 0xdad9d4);
  mats.facetSecondary.color.set(isDark ? 0x131313 : 0xe9e8e4);
  mats.silhouetteMat.color.set(isDark ? 0xffffff : 0x181818);
  mats.wireMat.color.set(isDark ? 0x626262 : 0x5c5c58);
  mats.contourMat.color.set(isDark ? 0x454545 : 0x9b9b96);
  mats.datumMat.color.set(isDark ? 0x333333 : 0xc5c5c0);
  mats.echoMat.color.set(isDark ? 0x2f2f2f : 0xc9c9c4);
  mats.signalBaseMat.color.set(isDark ? 0xff640f : 0xff5700);
  mats.signalPulseMat.color.set(isDark ? 0xff7a32 : 0xff5700);
  mats.vertexPrimaryMat.color.set(isDark ? 0xffffff : 0x1a1a1a);
  mats.vertexAccentMat.color.set(isDark ? 0xff640f : 0xff5700);
  mats.summitReticleMat.color.set(isDark ? 0xff640f : 0xff5700);
}

function pushSegment(target: number[], a: Vec3, b: Vec3, yOffset = 0) {
  target.push(a.x, a.y - yOffset, a.z, b.x, b.y - yOffset, b.z);
}

function pushTriangle(target: number[], a: Vec3, b: Vec3, c: Vec3, yOffset = 0) {
  target.push(
    a.x, a.y - yOffset, a.z,
    b.x, b.y - yOffset, b.z,
    c.x, c.y - yOffset, c.z,
  );
}

/**
 * DigitalPeaks — Signature interactive Three.js architectural visualization
 * derived directly from the official ErerTech twin-peak brand mark.
 */
export function DigitalPeaks({
  className = '',
  ambient = false,
}: {
  className?: string;
  ambient?: boolean;
}) {
  const { resolvedTheme } = useTheme();
  const prefersReducedMotion = usePrefersReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const materialsRef = useRef<PeaksMaterialPalette | null>(null);
  const requestRenderRef = useRef<(() => void) | null>(null);
  const isDarkRef = useRef<boolean>(resolvedTheme === 'dark');
  const [webglReady, setWebglReady] = useState(false);
  const [enableWebglViewport, setEnableWebglViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true,
  );

  isDarkRef.current = resolvedTheme === 'dark';

  // Simplify expensive 3D rendering on narrow mobile screens (<768px) while preserving
  // the exact twin-peak architectural brand identity via DigitalPeaksFallbackSvg.
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const sync = () => setEnableWebglViewport(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Live theme switching without recreating the WebGL context
  useEffect(() => {
    if (materialsRef.current) {
      applyThemePalette(materialsRef.current, resolvedTheme === 'dark');
      requestRenderRef.current?.();
    }
  }, [resolvedTheme]);

  useEffect(() => {
    if (prefersReducedMotion || !enableWebglViewport) {
      setWebglReady(false);
      return;
    }

    const mount = mountRef.current;
    const outer = containerRef.current;
    if (!mount || !outer) return;

    const isSoftwareGl = detectSoftwareGl();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglReady(false);
      return;
    }

    const getOptimalPixelRatio = () => {
      if (isSoftwareGl) return 1;
      const mobileCap = window.innerWidth < 1024 ? 1.5 : 2;
      return Math.min(window.devicePixelRatio || 1, mobileCap);
    };

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.setPixelRatio(getOptimalPixelRatio());
    renderer.setClearColor(0x000000, 0);

    const initialW = Math.max(mount.clientWidth, 1);
    const initialH = Math.max(mount.clientHeight, 1);
    renderer.setSize(initialW, initialH, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.maxWidth = '100%';
    renderer.domElement.style.display = 'block';

    mount.innerHTML = '';
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Procedural studio environment for clean architectural facet depth
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(31, initialW / initialH, 0.1, 100);
    const baseCamPos = { x: 0.28, y: 0.72, z: 10.2 };
    camera.position.set(baseCamPos.x, baseCamPos.y, baseCamPos.z);
    camera.lookAt(0, 0.22, 0);

    // Restrained warm/cool architectural studio lighting
    const hemi = new THREE.HemisphereLight(0xf7f9ff, 0x242424, 0.85);
    const keyLight = new THREE.DirectionalLight(0xfff6ee, 1.35);
    keyLight.position.set(5.5, 8.5, 6.5);
    const rimLight = new THREE.DirectionalLight(0xff640f, 0.55);
    rimLight.position.set(-5.5, 3.2, -5.2);
    scene.add(hemi, keyLight, rimLight);

    // Master assembly group (handles subtle pointer & scroll perspective)
    const rootGroup = new THREE.Group();
    rootGroup.position.set(0, -0.22, 0);
    scene.add(rootGroup);

    const baseY = WORLD_BOUNDS.baseY;

    // Dedicated pivot anchored cleanly at baseY so peaks reconstruct upward from datum plane
    const peaksPivot = new THREE.Group();
    peaksPivot.position.set(0, baseY, 0);
    rootGroup.add(peaksPivot);

    // Target opacities for controlled entry fade-in
    const TARGET_OPACITY = {
      facetPrimary: 0.48,
      facetSecondary: 0.36,
      silhouette: 0.96,
      wire: 0.44,
      contour: 0.34,
      datum: 0.36,
      echo: 0.24,
      signalBase: 0.36,
      signalPulse: 1.0,
    } as const;

    const mats: PeaksMaterialPalette = {
      facetPrimary: new THREE.MeshStandardMaterial({
        roughness: 0.72,
        metalness: 0.14,
        flatShading: true,
        side: THREE.DoubleSide,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1,
        opacity: 0,
      }),
      facetSecondary: new THREE.MeshStandardMaterial({
        roughness: 0.42,
        metalness: 0.24,
        flatShading: true,
        side: THREE.DoubleSide,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1,
        opacity: 0,
      }),
      silhouetteMat: new THREE.LineBasicMaterial({ transparent: true, opacity: 0 }),
      wireMat: new THREE.LineBasicMaterial({ transparent: true, opacity: 0 }),
      contourMat: new THREE.LineBasicMaterial({ transparent: true, opacity: 0 }),
      datumMat: new THREE.LineBasicMaterial({ transparent: true, opacity: 0 }),
      echoMat: new THREE.LineBasicMaterial({ transparent: true, opacity: 0 }),
      signalBaseMat: new THREE.LineBasicMaterial({ transparent: true, opacity: 0 }),
      signalPulseMat: new THREE.LineBasicMaterial({ transparent: true, opacity: 0 }),
      vertexPrimaryMat: new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }),
      vertexAccentMat: new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 }),
      summitReticleMat: new THREE.LineBasicMaterial({ transparent: true, opacity: 0 }),
    };

    applyThemePalette(mats, isDarkRef.current);
    materialsRef.current = mats;

    const disposables: Array<{ dispose: () => void }> = [
      envTarget,
      mats.facetPrimary,
      mats.facetSecondary,
      mats.silhouetteMat,
      mats.wireMat,
      mats.contourMat,
      mats.datumMat,
      mats.echoMat,
      mats.signalBaseMat,
      mats.signalPulseMat,
      mats.vertexPrimaryMat,
      mats.vertexAccentMat,
      mats.summitReticleMat,
    ];

    const v = buildPeak3DVertices();

    // ------------------------------------------------------------------
    // 1. TRANSLUCENT ARCHITECTURAL FACET PLANES (Peak 1 & Peak 2)
    // ------------------------------------------------------------------
    const p1Tris: number[] = [];
    // Front chevron blades matching official ErerTech hollow boomerang shape
    pushTriangle(p1Tris, v.p1LeftBase, v.p1LeftMid, v.p1InnerApex, baseY);
    pushTriangle(p1Tris, v.p1LeftMid, v.p1Apex, v.p1InnerApex, baseY);
    pushTriangle(p1Tris, v.p1Apex, v.saddle, v.p1InnerApex, baseY);
    pushTriangle(p1Tris, v.saddle, v.p1RightMid, v.p1InnerApex, baseY);
    pushTriangle(p1Tris, v.p1RightMid, v.p1RightBase, v.p1InnerApex, baseY);
    // Recessed structural rear planes
    pushTriangle(p1Tris, v.p1LeftBase, v.p1BackSpine, v.p1Apex, baseY);
    pushTriangle(p1Tris, v.p1Apex, v.p1BackSpine, v.p1RightBase, baseY);

    const peak1Geo = new THREE.BufferGeometry();
    peak1Geo.setAttribute('position', new THREE.Float32BufferAttribute(p1Tris, 3));
    peak1Geo.computeVertexNormals();
    disposables.push(peak1Geo);
    peaksPivot.add(new THREE.Mesh(peak1Geo, mats.facetPrimary));

    const p2Tris: number[] = [];
    pushTriangle(p2Tris, v.saddle, v.p2Apex, v.p2InnerApex, baseY);
    pushTriangle(p2Tris, v.p2Apex, v.p2RightMid, v.p2InnerApex, baseY);
    pushTriangle(p2Tris, v.p2RightMid, v.p2RightBase, v.p2InnerApex, baseY);
    pushTriangle(p2Tris, v.saddle, v.p2BackSpine, v.p2Apex, baseY);
    pushTriangle(p2Tris, v.p2Apex, v.p2BackSpine, v.p2RightBase, baseY);

    const peak2Geo = new THREE.BufferGeometry();
    peak2Geo.setAttribute('position', new THREE.Float32BufferAttribute(p2Tris, 3));
    peak2Geo.computeVertexNormals();
    disposables.push(peak2Geo);
    peaksPivot.add(new THREE.Mesh(peak2Geo, mats.facetSecondary));

    // ------------------------------------------------------------------
    // 2. PRIMARY BRAND SILHOUETTE (Exact ErerTech twin chevron ridges)
    // ------------------------------------------------------------------
    const silhouetteSegs: number[] = [];
    // Peak 1 outer & inner blades
    pushSegment(silhouetteSegs, v.p1LeftBase, v.p1Apex, baseY);
    pushSegment(silhouetteSegs, v.p1Apex, v.p1RightBase, baseY);
    pushSegment(silhouetteSegs, v.p1LeftBase, v.p1InnerApex, baseY);
    pushSegment(silhouetteSegs, v.p1InnerApex, v.p1RightBase, baseY);
    // Peak 2 outer & inner blades
    pushSegment(silhouetteSegs, v.saddle, v.p2Apex, baseY);
    pushSegment(silhouetteSegs, v.p2Apex, v.p2RightBase, baseY);
    pushSegment(silhouetteSegs, v.saddle, v.p2InnerApex, baseY);
    pushSegment(silhouetteSegs, v.p2InnerApex, v.p2RightBase, baseY);

    const silhouetteGeo = new THREE.BufferGeometry();
    silhouetteGeo.setAttribute('position', new THREE.Float32BufferAttribute(silhouetteSegs, 3));
    disposables.push(silhouetteGeo);
    peaksPivot.add(new THREE.LineSegments(silhouetteGeo, mats.silhouetteMat));

    // ------------------------------------------------------------------
    // 3. FINE STRUCTURAL TRIANGULATION WIREFRAME
    // ------------------------------------------------------------------
    const wireSegs: number[] = [];
    // Peak 1 internal ribs & rear truss
    pushSegment(wireSegs, v.p1Apex, v.p1InnerApex, baseY);
    pushSegment(wireSegs, v.p1LeftMid, v.p1InnerApex, baseY);
    pushSegment(wireSegs, v.p1LeftMid, v.saddle, baseY);
    pushSegment(wireSegs, v.saddle, v.p1InnerApex, baseY);
    pushSegment(wireSegs, v.p1RightMid, v.p1InnerApex, baseY);
    pushSegment(wireSegs, v.p1LeftBase, v.p1BackSpine, baseY);
    pushSegment(wireSegs, v.p1Apex, v.p1BackSpine, baseY);
    pushSegment(wireSegs, v.p1RightBase, v.p1BackSpine, baseY);
    pushSegment(wireSegs, v.p1LeftMid, v.p1BackSpine, baseY);
    pushSegment(wireSegs, v.p1InnerApex, v.p1BackSpine, baseY);
    // Peak 2 internal ribs & rear truss
    pushSegment(wireSegs, v.p2Apex, v.p2InnerApex, baseY);
    pushSegment(wireSegs, v.p2RightMid, v.p2InnerApex, baseY);
    pushSegment(wireSegs, v.saddle, v.p2BackSpine, baseY);
    pushSegment(wireSegs, v.p2Apex, v.p2BackSpine, baseY);
    pushSegment(wireSegs, v.p2RightBase, v.p2BackSpine, baseY);
    pushSegment(wireSegs, v.p2RightMid, v.p2BackSpine, baseY);
    pushSegment(wireSegs, v.p2InnerApex, v.p2BackSpine, baseY);
    // Inter-peak structural tension chord connecting rear spines
    pushSegment(wireSegs, v.p1BackSpine, v.p2BackSpine, baseY);

    const wireGeo = new THREE.BufferGeometry();
    wireGeo.setAttribute('position', new THREE.Float32BufferAttribute(wireSegs, 3));
    disposables.push(wireGeo);
    peaksPivot.add(new THREE.LineSegments(wireGeo, mats.wireMat));

    // ------------------------------------------------------------------
    // 4. HORIZONTAL ARCHITECTURAL ELEVATION CONTOUR SLICES
    // ------------------------------------------------------------------
    const contourSlices = buildElevationContours(v, [0.22, 0.44, 0.66, 0.84]);
    const contourSegs: number[] = [];
    for (const [a, b] of contourSlices) {
      pushSegment(contourSegs, a, b, baseY);
    }
    // Vertical plumb lines dropping from P1, P2, and Saddle to datum baseline
    pushSegment(contourSegs, v.p1Apex, { x: v.p1Apex.x, y: baseY, z: v.p1Apex.z }, baseY);
    pushSegment(contourSegs, v.p2Apex, { x: v.p2Apex.x, y: baseY, z: v.p2Apex.z }, baseY);
    pushSegment(contourSegs, v.saddle, { x: v.saddle.x, y: baseY, z: v.saddle.z }, baseY);
    // Summit horizon datum tie bridging Peak 1 and Peak 2 apexes
    pushSegment(contourSegs, v.p1Apex, v.p2Apex, baseY);

    const contourGeo = new THREE.BufferGeometry();
    contourGeo.setAttribute('position', new THREE.Float32BufferAttribute(contourSegs, 3));
    disposables.push(contourGeo);
    peaksPivot.add(new THREE.LineSegments(contourGeo, mats.contourMat));

    // ------------------------------------------------------------------
    // 5. ENGINEERING DATUM PLANE & RECEDING ELEVATION ECHO SILHOUETTES
    // ------------------------------------------------------------------
    const datumSegs: number[] = [];
    for (let x = -3.6; x <= 3.61; x += 0.72) {
      datumSegs.push(x, baseY - 0.02, -1.8, x, baseY - 0.02, 1.44);
    }
    for (let z = -1.8; z <= 1.45; z += 0.648) {
      datumSegs.push(-3.6, baseY - 0.02, z, 3.6, baseY - 0.02, z);
    }
    // Crosshair footpoints beneath P1, P2, Saddle
    for (const foot of [v.p1Apex, v.p2Apex, v.saddle]) {
      const fy = baseY - 0.015;
      datumSegs.push(foot.x - 0.14, fy, foot.z, foot.x + 0.14, fy, foot.z);
      datumSegs.push(foot.x, fy, foot.z - 0.14, foot.x, fy, foot.z + 0.14);
    }
    const datumGeo = new THREE.BufferGeometry();
    datumGeo.setAttribute('position', new THREE.Float32BufferAttribute(datumSegs, 3));
    disposables.push(datumGeo);
    rootGroup.add(new THREE.LineSegments(datumGeo, mats.datumMat));

    // Two subtle depth-receding silhouette echoes (parallax shifts slightly on scroll)
    const echoGroup = new THREE.Group();
    echoGroup.position.set(0, baseY, 0);
    rootGroup.add(echoGroup);

    const echoLayers: THREE.Line[] = [];
    for (let i = 1; i <= 2; i += 1) {
      const zShift = -0.58 * i;
      const scale = 1 - i * 0.055;
      const echoPts = [v.p1LeftBase, v.p1Apex, v.saddle, v.p2Apex, v.p2RightBase].map(
        (pt) => new THREE.Vector3(pt.x * scale, (pt.y - baseY) * scale, pt.z + zShift),
      );
      const echoGeo = new THREE.BufferGeometry().setFromPoints(echoPts);
      disposables.push(echoGeo);
      const echoLine = new THREE.Line(echoGeo, mats.echoMat);
      echoLayers.push(echoLine);
      echoGroup.add(echoLine);
    }

    // ------------------------------------------------------------------
    // 6. CONTROLLED ORANGE SIGNAL PATHS + SLOW TRAVELING EDGE PULSES
    // ------------------------------------------------------------------
    const zNudge = 0.032;
    const primarySignalWaypoints: Vec3[] = [
      { x: v.p1LeftBase.x, y: v.p1LeftBase.y - baseY, z: v.p1LeftBase.z + zNudge },
      { x: v.p1Apex.x, y: v.p1Apex.y - baseY, z: v.p1Apex.z + zNudge },
      { x: v.saddle.x, y: v.saddle.y - baseY, z: v.saddle.z + zNudge },
      { x: v.p2Apex.x, y: v.p2Apex.y - baseY, z: v.p2Apex.z + zNudge },
      { x: v.p2RightBase.x, y: v.p2RightBase.y - baseY, z: v.p2RightBase.z + zNudge },
    ];
    const secondarySignalWaypoints: Vec3[] = [
      { x: v.p1LeftBase.x, y: v.p1LeftBase.y - baseY, z: v.p1LeftBase.z + zNudge },
      { x: v.p1InnerApex.x, y: v.p1InnerApex.y - baseY, z: v.p1InnerApex.z + zNudge },
      { x: v.p1RightBase.x, y: v.p1RightBase.y - baseY, z: v.p1RightBase.z + zNudge },
    ];

    // Dense pre-sampled base spine so entry drawRange traces smoothly along edges
    const BASE_TRACE_SAMPLES = 96;
    const baseSpinePos = new Float32Array((BASE_TRACE_SAMPLES + 1) * 3);
    for (let i = 0; i <= BASE_TRACE_SAMPLES; i += 1) {
      const pt = samplePolyline(primarySignalWaypoints, i / BASE_TRACE_SAMPLES);
      baseSpinePos[i * 3] = pt.x;
      baseSpinePos[i * 3 + 1] = pt.y;
      baseSpinePos[i * 3 + 2] = pt.z;
    }
    const signalBaseGeo = new THREE.BufferGeometry();
    signalBaseGeo.setAttribute('position', new THREE.BufferAttribute(baseSpinePos, 3));
    signalBaseGeo.setDrawRange(0, 0);
    disposables.push(signalBaseGeo);
    peaksPivot.add(new THREE.Line(signalBaseGeo, mats.signalBaseMat));

    // Dynamic traveling orange signal arcs (zero GC allocations per frame)
    const PULSE_SEGMENTS = 24;
    const buildPulseLine = () => {
      const buf = new Float32Array((PULSE_SEGMENTS + 1) * 3);
      const geo = new THREE.BufferGeometry();
      const attr = new THREE.BufferAttribute(buf, 3);
      attr.setUsage(THREE.DynamicDrawUsage);
      geo.setAttribute('position', attr);
      disposables.push(geo);
      const line = new THREE.Line(geo, mats.signalPulseMat);
      line.frustumCulled = false;
      peaksPivot.add(line);
      return { buf, attr };
    };

    const pulseArcPrimary = buildPulseLine();
    const pulseArcSecondary = buildPulseLine();

    // Precision lead cursor markers riding the head of each signal arc
    const cursorGeo = new THREE.OctahedronGeometry(0.055, 0);
    disposables.push(cursorGeo);
    const cursorA = new THREE.Mesh(cursorGeo, mats.vertexAccentMat);
    const cursorB = new THREE.Mesh(cursorGeo, mats.vertexAccentMat);
    peaksPivot.add(cursorA, cursorB);

    // ------------------------------------------------------------------
    // 7. INSTANCED ARCHITECTURAL VERTEX MARKERS & SUMMIT RETICLES
    // ------------------------------------------------------------------
    const primaryVerts = [
      v.p1LeftBase,
      v.p1RightBase,
      v.p2RightBase,
      v.p1InnerApex,
      v.p2InnerApex,
      v.p1LeftMid,
      v.p2RightMid,
    ];
    const smallNodeGeo = new THREE.BoxGeometry(0.055, 0.055, 0.055);
    disposables.push(smallNodeGeo);
    const primaryNodesMesh = new THREE.InstancedMesh(
      smallNodeGeo,
      mats.vertexPrimaryMat,
      primaryVerts.length,
    );
    const dummyObj = new THREE.Object3D();
    primaryVerts.forEach((pt, idx) => {
      dummyObj.position.set(pt.x, pt.y - baseY, pt.z);
      dummyObj.scale.setScalar(1);
      dummyObj.updateMatrix();
      primaryNodesMesh.setMatrixAt(idx, dummyObj.matrix);
    });
    primaryNodesMesh.instanceMatrix.needsUpdate = true;
    primaryNodesMesh.computeBoundingSphere();
    disposables.push(primaryNodesMesh);
    peaksPivot.add(primaryNodesMesh);

    const accentVerts = [v.p1Apex, v.p2Apex, v.saddle];
    const accentNodeGeo = new THREE.BoxGeometry(0.075, 0.075, 0.075);
    disposables.push(accentNodeGeo);
    const accentNodesMesh = new THREE.InstancedMesh(
      accentNodeGeo,
      mats.vertexAccentMat,
      accentVerts.length,
    );
    accentVerts.forEach((pt, idx) => {
      dummyObj.position.set(pt.x, pt.y - baseY, pt.z);
      dummyObj.scale.setScalar(idx === 2 ? 0.9 : 1.15);
      dummyObj.updateMatrix();
      accentNodesMesh.setMatrixAt(idx, dummyObj.matrix);
    });
    accentNodesMesh.instanceMatrix.needsUpdate = true;
    accentNodesMesh.computeBoundingSphere();
    disposables.push(accentNodesMesh);
    peaksPivot.add(accentNodesMesh);

    // Fine drafting reticle crosshairs framing summits P1 and P2
    const reticleSegs: number[] = [];
    for (const summit of [v.p1Apex, v.p2Apex]) {
      const sy = summit.y - baseY;
      const r = 0.16;
      const gap = 0.065;
      reticleSegs.push(
        summit.x - r, sy, summit.z, summit.x - gap, sy, summit.z,
        summit.x + gap, sy, summit.z, summit.x + r, sy, summit.z,
        summit.x, sy + gap, summit.z, summit.x, sy + r, summit.z,
      );
    }
    const reticleGeo = new THREE.BufferGeometry();
    reticleGeo.setAttribute('position', new THREE.Float32BufferAttribute(reticleSegs, 3));
    disposables.push(reticleGeo);
    peaksPivot.add(new THREE.LineSegments(reticleGeo, mats.summitReticleMat));

    // ------------------------------------------------------------------
    // CAMERA FRAMING & RESPONSIVE FIT
    // ------------------------------------------------------------------
    const updateCameraFraming = (w: number, h: number) => {
      const aspect = w / Math.max(h, 1);
      camera.aspect = aspect;
      // Calibrated distance so both peaks and base needle tips keep generous breathing margin on desktop & mobile
      baseCamPos.z = aspect < 1.15 ? 12.8 : aspect < 1.45 ? 11.6 : 10.6;
      camera.position.z = baseCamPos.z;
      camera.updateProjectionMatrix();
    };
    updateCameraFraming(initialW, initialH);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // ------------------------------------------------------------------
    // INTERACTION: SUBTLE POINTER + MINIMAL SCROLL + VISIBILITY GUARD
    // ------------------------------------------------------------------
    const pointer = { nx: 0, ny: 0 };
    const currentRot = { x: 0.065, y: -0.16 };
    const currentCam = { x: baseCamPos.x, y: baseCamPos.y };
    let scrollProgress = 0;
    let currentScroll = 0;
    let isInViewport = true;
    let isTabVisible = !document.hidden;

    const onPointerMove = (e: PointerEvent) => {
      const rect = outer.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      pointer.nx = THREE.MathUtils.clamp(nx, -1.25, 1.25);
      pointer.ny = THREE.MathUtils.clamp(ny, -1.25, 1.25);
      if (isSoftwareGl) requestRender();
    };

    const onScroll = () => {
      const vh = Math.max(window.innerHeight, 1);
      scrollProgress = THREE.MathUtils.clamp(window.scrollY / vh, 0, 1);
      if (isSoftwareGl && isInViewport) requestRender();
    };

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible && isInViewport && !disposed) {
        lastTime = performance.now();
        if (!isSoftwareGl && !loopRunning) {
          loopRunning = true;
          frameId = window.requestAnimationFrame(gpuLoop);
        }
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);

    const resizeObserver = new ResizeObserver(() => {
      const w = Math.max(mount.clientWidth, 1);
      const h = Math.max(mount.clientHeight, 1);
      renderer.setPixelRatio(getOptimalPixelRatio());
      updateCameraFraming(w, h);
      renderer.setSize(w, h, false);
      requestRender();
    });
    resizeObserver.observe(mount);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isInViewport = Boolean(entry?.isIntersecting);
        if (isInViewport && isTabVisible && !disposed && !isSoftwareGl && !loopRunning) {
          lastTime = performance.now();
          loopRunning = true;
          frameId = window.requestAnimationFrame(gpuLoop);
        }
      },
      { threshold: 0.02 },
    );
    intersectionObserver.observe(outer);

    // ------------------------------------------------------------------
    // ZERO-GC RENDER LOOP & CONTROLLED GEOMETRIC RECONSTRUCTION
    // ------------------------------------------------------------------
    let disposed = false;
    let loopRunning = false;
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    const startTime = performance.now();
    let lastTime = startTime;

    function updatePulseArc(
      waypoints: readonly Vec3[],
      arc: { buf: Float32Array; attr: THREE.BufferAttribute },
      cursor: THREE.Mesh,
      headT: number,
      arcSpan: number,
    ) {
      const tailT = Math.max(0, headT - arcSpan);
      for (let i = 0; i <= PULSE_SEGMENTS; i += 1) {
        const u = tailT + ((headT - tailT) * i) / PULSE_SEGMENTS;
        const pt = samplePolyline(waypoints, u);
        arc.buf[i * 3] = pt.x;
        arc.buf[i * 3 + 1] = pt.y;
        arc.buf[i * 3 + 2] = pt.z;
      }
      arc.attr.needsUpdate = true;
      const headPt = samplePolyline(waypoints, headT);
      cursor.position.set(headPt.x, headPt.y, headPt.z);
    }

    function updateScene(elapsed: number, delta: number) {
      const dt = Math.min(Math.max(delta, 0.001), 0.1);
      const phases = getReconstructionPhases(elapsed, 1.65);

      // 1. Entry geometric reconstruction
      mats.datumMat.opacity = TARGET_OPACITY.datum * phases.datumGrid;
      mats.echoMat.opacity = TARGET_OPACITY.echo * phases.datumGrid;

      const riseY = 0.04 + 0.96 * phases.wireframeRise;
      peaksPivot.scale.set(1, riseY, 1);
      echoGroup.scale.set(1, riseY, 1);

      mats.silhouetteMat.opacity = TARGET_OPACITY.silhouette * phases.wireframeRise;
      mats.wireMat.opacity = TARGET_OPACITY.wire * phases.wireframeRise;

      mats.facetPrimary.opacity = TARGET_OPACITY.facetPrimary * phases.facetsAndMarkers;
      mats.facetSecondary.opacity = TARGET_OPACITY.facetSecondary * phases.facetsAndMarkers;
      mats.contourMat.opacity = TARGET_OPACITY.contour * phases.facetsAndMarkers;
      mats.vertexPrimaryMat.opacity = phases.facetsAndMarkers;
      mats.vertexAccentMat.opacity = phases.facetsAndMarkers;
      mats.summitReticleMat.opacity = 0.72 * phases.facetsAndMarkers;

      mats.signalBaseMat.opacity = TARGET_OPACITY.signalBase * phases.signalTrace;
      signalBaseGeo.setDrawRange(0, Math.round((BASE_TRACE_SAMPLES + 1) * phases.signalTrace));
      mats.signalPulseMat.opacity = TARGET_OPACITY.signalPulse * phases.signalTrace;

      // 2. Very subtle pointer & scroll perspective interpolation (no aggressive rotation)
      currentScroll = THREE.MathUtils.damp(currentScroll, scrollProgress, 4.2, dt);
      const calmDrift = Math.sin(elapsed * 0.34) * 0.022;

      const targetYaw = -0.16 + pointer.nx * 0.13 + calmDrift;
      const targetPitch = 0.065 + pointer.ny * 0.065 - currentScroll * 0.075;

      currentRot.y = THREE.MathUtils.damp(currentRot.y, targetYaw, 3.2, dt);
      currentRot.x = THREE.MathUtils.damp(currentRot.x, targetPitch, 3.2, dt);
      rootGroup.rotation.y = currentRot.y;
      rootGroup.rotation.x = currentRot.x;
      rootGroup.position.y = -0.22 + currentScroll * 0.32;

      // Subtle architectural depth separation on receding silhouette echoes during scroll
      for (let i = 0; i < echoLayers.length; i += 1) {
        echoLayers[i].position.z = -currentScroll * 0.18 * (i + 1);
      }

      // Gentle camera parallax
      currentCam.x = THREE.MathUtils.damp(currentCam.x, baseCamPos.x + pointer.nx * 0.16, 3.0, dt);
      currentCam.y = THREE.MathUtils.damp(currentCam.y, baseCamPos.y - pointer.ny * 0.09, 3.0, dt);
      camera.position.set(currentCam.x, currentCam.y, baseCamPos.z);
      camera.lookAt(0, 0.22, 0);

      // 3. Slow, deliberate orange signal flow along selected edges
      const pulsePhaseA = ((elapsed * 0.115) % 1.25);
      const headA = Math.min(1, pulsePhaseA);
      updatePulseArc(primarySignalWaypoints, pulseArcPrimary, cursorA, headA, 0.17);
      cursorA.visible = phases.signalTrace > 0.35 && pulsePhaseA <= 1.08;
      cursorA.rotation.y = elapsed * 0.9;

      const pulsePhaseB = (((elapsed + 3.4) * 0.135) % 1.35);
      const headB = Math.min(1, pulsePhaseB);
      updatePulseArc(secondarySignalWaypoints, pulseArcSecondary, cursorB, headB, 0.22);
      cursorB.visible = phases.signalTrace > 0.5 && pulsePhaseB <= 1.08;
      cursorB.rotation.y = -elapsed * 0.9;
    }

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 6);
    }

    const timeOffset = isSoftwareGl ? 1.65 : 0.72;

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = window.requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const now = performance.now();
        const delta = (now - lastTime) / 1000;
        lastTime = now;
        const elapsed = (now - startTime) / 1000 + timeOffset;
        updateScene(elapsed, delta);
        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if (renderDirty && !disposed) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }
    requestRenderRef.current = requestRender;

    // First frame paint with peaks already structurally formed so the hero never looks blank
    updateScene(timeOffset, 0.016);
    renderer.render(scene, camera);
    setWebglReady(true);

    function gpuLoop() {
      if (disposed || !isInViewport || !isTabVisible) {
        loopRunning = false;
        return;
      }
      const now = performance.now();
      const delta = (now - lastTime) / 1000;
      lastTime = now;
      updateScene((now - startTime) / 1000 + timeOffset, delta);
      renderer.render(scene, camera);
      frameId = window.requestAnimationFrame(gpuLoop);
    }

    if (!isSoftwareGl) {
      loopRunning = true;
      frameId = window.requestAnimationFrame(gpuLoop);
    }

    return () => {
      disposed = true;
      loopRunning = false;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      requestRenderRef.current = null;
      materialsRef.current = null;
      scene.environment = null;
      for (const item of disposables) {
        item.dispose();
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [prefersReducedMotion, enableWebglViewport]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full min-h-[200px] sm:min-h-[320px] lg:min-h-[480px] overflow-hidden select-none ${className}`}
      data-testid="digital-peaks"
      data-webgl-active={webglReady ? 'true' : 'false'}
    >
      {/* Subtle architectural drafting registration marks in outer corners */}
      {!ambient && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-2 right-0 hidden sm:flex items-center gap-3 font-mono-tech text-[10px] tracking-[0.16em] uppercase text-[var(--muted)]/80"
          >
            <span>P01 · 386</span>
            <span className="w-3 h-px bg-[var(--border)]" />
            <span>P02 · 646</span>
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-1 right-0 hidden sm:flex items-center gap-2 font-mono-tech text-[10px] tracking-[0.16em] uppercase text-[var(--muted)]/75"
          >
            <span className="w-1.5 h-1.5 bg-[var(--accent)]" />
            <span>TWIN PEAKS · ELEVATION 1:100</span>
          </div>
        </>
      )}

      {/* High-precision SVG fallback visible immediately and when WebGL/motion is disabled */}
      <div
        className={`absolute inset-0 transition-opacity duration-500 ${
          webglReady ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
        aria-hidden={webglReady}
      >
        <DigitalPeaksFallbackSvg isDark={resolvedTheme === 'dark'} ambient={ambient} />
      </div>

      {/* Dedicated empty mount container for WebGLRenderer */}
      <div
        ref={mountRef}
        className="absolute inset-0"
        aria-label="Interactive 3D architectural wireframe of the ErerTech twin mountain peaks"
        role="img"
      />
    </div>
  );
}

export default DigitalPeaks;
