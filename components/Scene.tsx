"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { MeshTransmissionMaterial, Edges } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { scroll } from "./scroll";

const vertex = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

// Curved wall: fine grid, plus marks, and big tiles that light up over time
const gridFragment = `
varying vec2 vUv;
uniform float uTime;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main() {
  vec2 g = (vUv + vec2(.009 * sin(uTime*.31),0.)) * vec2(260.0, 120.0);
  vec2 f = abs(fract(g) - 0.5);
  float line = 1.0 - smoothstep(0.025, 0.025 + fwidth(g.x)*0.6, min(0.5-f.x,0.5-f.y));
  vec2 m = (fract(g / 10.0) - 0.5) * 10.0;            // one plus mark every 10 cells
  float plus = step(abs(m.x), 0.07) * step(abs(m.y), 0.4) + step(abs(m.y), 0.07) * step(abs(m.x), 0.4);
  vec2 tile = floor(g / 10.0);
  float pulse = smoothstep(0.55, 1.0, sin(uTime * 0.5 + hash(tile) * 6.283));
  float phase = mod(floor(uTime / 4.0), 3.0);          // blue, teal, then white
  vec3 tint = phase < 1.0 ? vec3(0.02, 0.05, 0.4) : phase < 2.0 ? vec3(0.0, 0.16, 0.2) : vec3(0.25);
  vec3 col = tint * pulse * step(0.5, hash(tile + 3.0));
  col += line * 0.07 + plus * 0.25;
  gl_FragColor = vec4(col, 1.0);
}`;

// XERO word: sideways glitch slices and a soft glow
const wordFragment = `
varying vec2 vUv;
uniform sampler2D uMap;
uniform float uTime, uFade;
float hash(float n) { return fract(sin(n) * 43758.5453); }
void main() {
  float slice = floor(vUv.y * 40.0);
  float burst = step(0.8, hash(floor(uTime * 2.0)));   // glitch only now and then
  vec2 uv = vUv + vec2((hash(slice + floor(uTime * 12.0)) - 0.5) * 0.012 * burst, 0.0);
  uv.x += (hash(floor(vUv.y * 300.0)) - 0.5) * 0.014;  // rough edges
  float a = texture2D(uMap, uv).a;
  float glow = 0.0;
  for (int i = 0; i < 12; i++) {
    float t = float(i) * 0.5236;
    glow += texture2D(uMap, uv + vec2(cos(t) * 0.005, sin(t) * 0.016)).a;
  }
  gl_FragColor = vec4(vec3(1.0), max(a, glow / 40.0) * uFade);
}`;

// The X outline, traced point by point from the screenshot
const points: [number, number][] = [
  [-5.1, 4.47],
  [-1.55, 4.47],
  [0, 3.13],
  [1.55, 4.47],
  [5.1, 4.47],
  [5.1, 1.33],
  [3.6, 0],
  [5.1, -1.33],
  [5.1, -4.47],
  [1.55, -4.47],
  [0, -3.13],
  [-1.55, -4.47],
  [-5.1, -4.47],
  [-5.1, -1.33],
  [-3.6, 0],
  [-5.1, 1.33],
];

function wordTexture() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 256;
  const x = c.getContext("2d")!;
  x.font = "1000 246px Arial, 'Arial Black', sans-serif";
  x.textAlign = "center";
  x.textBaseline = "middle";
  x.fillStyle = "#fff";
  x.fillText("XERO", 512, 138, 965);
  x.strokeStyle = "white";
  x.lineWidth = 12;
  x.strokeText("XERO", 512, 138, 965);
  return new THREE.CanvasTexture(c);
}

const lensVertex = `
varying vec3 n;
varying vec3 local;
void main(){
  local = position;
  n = normalMatrix * normal;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
}`;
const reflectionFragment = `
varying vec3 local;
varying vec3 n;
uniform float uTime;
void main(){
  vec2 p = local.xy * .21;
  float t = uTime * .36;
  float wave = sin(p.y * 3. + t) * .22 + sin(p.x*2. - t)*.17;
  float streak = abs(p.x + .8*p.y + wave + sin(t)*.6);
  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898,78.233)))*43758.5453);
  float shine = .52*exp(-streak*8.) + .26*exp(-abs(streak-.4)*14.);
  shine += .43 * pow(1.-abs(normalize(n).z),2.) + .055;
  gl_FragColor = vec4(.88,.94,1.,shine*(.52+.48*grain));
}`;
const lensFragment = `
varying vec3 n;
varying vec3 local;
void main(){
  vec3 r = reflect(vec3(0.,0.,-1.),normalize(n + .095*sin(local.yzx*8.)));
  float rim = pow(1.-abs(n.z), 2.);
  float strip = smoothstep(.57,.62,abs(r.x+.28*r.y)) * smoothstep(-.55,.45,r.z);
  vec3 col = vec3(.012,.014,.065)+vec3(.15,.19,.55)*pow(abs(r.y),8.);
  col += vec3(1.,.99,.94)*strip + vec3(.8,.84,1.)*(rim+pow(abs(r.z),35.));
  gl_FragColor=vec4(col,1.);
}`;

function World({ mobile }: { mobile: boolean }) {
  const { viewport } = useThree();
  const group = useRef<THREE.Group>(null);
  const grid = useRef<THREE.ShaderMaterial>(null);
  const reflection = useRef<THREE.ShaderMaterial>(null);
  const word = useRef<THREE.ShaderMaterial>(null);
  const map = useMemo(wordTexture, []);
  const gridU = useMemo(() => ({ uTime: { value: 0 } }), []);
  const wordU = useMemo(
    () => ({ uMap: { value: map }, uTime: { value: 0 }, uFade: { value: 1 } }),
    [map],
  );
  const geo = useMemo(() => {
    const shape = new THREE.Shape(
      points.map(([x, y]) => new THREE.Vector2(x, y)),
    );
    const g = new THREE.ExtrudeGeometry(shape, {
      depth: 0.5,
      bevelSize: 0.12,
      bevelThickness: 0.15,
      bevelSegments: 1,
    });
    g.center();
    return g;
  }, []);
  const base = Math.min(
    (viewport.width * 0.91) / 10.2,
    (viewport.height * 0.59) / 9,
  );

  useFrame(({ clock, pointer }) => {
    reflection.current!.uniforms.uTime.value = clock.elapsedTime;
    const t = clock.elapsedTime,
      p = Math.min(1, scroll.p);
    const zoom = THREE.MathUtils.smoothstep(scroll.p, 2.28, 3.58);
    const orb = group.current!.getObjectByName("lens") as THREE.Mesh;
    orb.visible = p > 0.12;
    orb.scale.setScalar(3.75 * THREE.MathUtils.smoothstep(p, 0.12, 1));
    orb.rotation.set(t * 0.23, t * 0.42, p * 2);
    group.current!.visible = scroll.p < 3.58;
    grid.current!.uniforms.uTime.value = t + scroll.p * 1.5;

    word.current!.uniforms.uTime.value = t;
    word.current!.uniforms.uFade.value = Math.max(0, 1 - p * 3);
    const g = group.current!;
    g.position.x = (mobile ? 0 : 0.045 * (1 - p)) * viewport.width;
    g.position.y =
      viewport.height * (mobile ? -0.012 + 0.16 * p : 0.055 * (1 - p));
    g.rotation.y =
      Math.sin(p * Math.PI) * -0.58 + pointer.x * 0.12 + zoom * 1.15;
    g.rotation.x = Math.sin(t * 0.4) * 0.04;
    g.scale.setScalar(base * (1 + zoom * 3.2));
  });

  return (
    <>
      <mesh>
        <cylinderGeometry args={[14, 14, 40, 64, 1, true]} />
        <shaderMaterial
          ref={grid}
          side={THREE.BackSide}
          vertexShader={vertex}
          fragmentShader={gridFragment}
          uniforms={gridU}
        />
      </mesh>
      <group ref={group}>
        <mesh geometry={geo}>
          <MeshTransmissionMaterial
            resolution={mobile ? 256 : 512}
            samples={mobile ? 3 : 5}
            thickness={1.2}
            ior={1.3}
            chromaticAberration={0.22}
            roughness={0.08}
            color="#c9d4e0"
          />
          <Edges threshold={20} color="#8fdcff" />
        </mesh>
        <mesh geometry={geo} scale={1.002}>
          <shaderMaterial
            ref={reflection}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            vertexShader={lensVertex}
            fragmentShader={reflectionFragment}
            uniforms={gridU}
          />
        </mesh>
        <mesh name="lens" position={[0, 0, 1]} visible={false}>
          <sphereGeometry args={[1, 64, 48]} />
          <shaderMaterial
            vertexShader={lensVertex}
            fragmentShader={lensFragment}
          />
        </mesh>
        <mesh position={[0, 0.48, 1]}>
          <planeGeometry args={[10.5, 2.85]} />
          <shaderMaterial
            ref={word}
            transparent
            depthWrite={false}
            vertexShader={vertex}
            fragmentShader={wordFragment}
            uniforms={wordU}
          />
        </mesh>
      </group>
    </>
  );
}

export default function Scene({ paused }: { paused: boolean }) {
  const [mobile, setMobile] = useState<boolean | null>(null);
  useEffect(() => {
    const gl = document.createElement("canvas").getContext("webgl2");
    if (!gl) return;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    const narrow = window.matchMedia("(max-width: 767px)");
    const update = () => setMobile(narrow.matches);
    update();
    narrow.addEventListener("change", update);
    return () => narrow.removeEventListener("change", update);
  }, []);
  if (mobile === null)
    return (
      <div
        aria-hidden
        className="absolute inset-0 text-center font-head font-bold text-cyan"
        style={{
          backgroundImage:
            "linear-gradient(#122036 1px, transparent 1px), linear-gradient(90deg,#122036 1px,transparent 1px)",
          backgroundSize: "30px 30px",
          paddingTop: "17svh",
          fontSize: "min(16vw, 14svh)",
        }}
      >
        <span style={{ opacity: "var(--word-opacity, 0)" }}>XERO</span>
      </div>
    );
  return (
    <div className="absolute inset-0" aria-hidden>
      <Canvas
        frameloop={paused ? "never" : "always"}
        camera={{ position: [0, 0, 10], fov: 50 }}
        dpr={[1, mobile ? 1.5 : 2]}
        eventSource={document.body}
        eventPrefix="client"
      >
        <World mobile={mobile} />
      </Canvas>
    </div>
  );
}

