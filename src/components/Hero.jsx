import React, { useEffect, useRef, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useGLTF, useTexture, useAnimations } from '@react-three/drei';

const MATCAP_PATHS = Array.from({ length: 20 }, (_, i) => `/matcap/mat-${i + 1}.png`);

// Shared scroll state (module-level so no re-renders)
export const scrollState = { progress: 0 };

const createEyeMatcap = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const base = ctx.createRadialGradient(108, 104, 4, 128, 132, 142);
  base.addColorStop(0, '#31485f');
  base.addColorStop(0.24, '#07111b');
  base.addColorStop(0.72, '#010307');
  base.addColorStop(1, '#000000');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 256, 256);

  const teal = ctx.createRadialGradient(78, 112, 0, 78, 112, 76);
  teal.addColorStop(0, 'rgba(38, 210, 210, 0.52)');
  teal.addColorStop(0.38, 'rgba(18, 82, 98, 0.26)');
  teal.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = teal;
  ctx.fillRect(0, 0, 256, 256);

  const violet = ctx.createRadialGradient(164, 58, 0, 164, 58, 92);
  violet.addColorStop(0, 'rgba(185, 100, 210, 0.48)');
  violet.addColorStop(0.44, 'rgba(70, 43, 118, 0.22)');
  violet.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = violet;
  ctx.fillRect(0, 0, 256, 256);

  const shine = ctx.createRadialGradient(96, 74, 0, 96, 74, 34);
  shine.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
  shine.addColorStop(0.2, 'rgba(180, 240, 255, 0.44)');
  shine.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = shine;
  ctx.fillRect(0, 0, 256, 256);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
};

const Hero = ({ matcapIndex = 1, isHovered = false, isMenuOpen = false, scrollRef }) => {
  const { scene, animations } = useGLTF('/model/dog.drc.glb');
  const { actions } = useAnimations(animations, scene);
  
  useEffect(() => {
    if (actions && actions['Take 001']) {
      actions['Take 001'].play();
    }
  }, [actions]);

  const groupRef = useRef();

  // Mouse parallax targets
  const mouseTarget = useRef({ x: 0, y: 0 });
  const mouseCurrent = useRef({ x: 0, y: 0 });

  // Scroll-animated values (smooth)
  const smoothScroll = useRef(0);
  const mobileProjectPose = useRef({ scale: 0.68, x: 0.03, y: -0.1 });

  const mix = (a, b, amount) => a + (b - a) * amount;
  const smoothRange = (value, start, end) => {
    const amount = Math.min(1, Math.max(0, (value - start) / (end - start)));
    return amount * amount * (3 - 2 * amount);
  };

  // Load all matcaps up-front
  const allMatcaps = useTexture(MATCAP_PATHS);
  const normalTex  = useTexture('/model/dog_normals.jpg');
  
  // Specific textures for branches
  const branchesDiffuse = useTexture('/model/branches_diffuse.jpeg');
  const branchesNormal = useTexture('/model/branches_normals.jpeg');

  const hoveredTex = allMatcaps[(matcapIndex - 1)] ?? allMatcaps[0];
  const defaultTex = allMatcaps[1]; // matcap-2 as default base

  // Custom uniforms for the transition
  const uniforms = useRef({
    uMatcap1: { value: defaultTex },
    uMatcap2: { value: hoveredTex },
    uProgress: { value: -0.5 }, // Start at default color
  });

  const { transitionMat, eyeMat } = useMemo(() => {
    normalTex.flipY = false;
    branchesDiffuse.flipY = false;
    branchesNormal.flipY = false;

    defaultTex.colorSpace = THREE.SRGBColorSpace;

    const mat = new THREE.MeshMatcapMaterial({
      normalMap: normalTex,
      matcap: defaultTex,
    });

    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uMatcap1 = uniforms.current.uMatcap1;
      shader.uniforms.uMatcap2 = uniforms.current.uMatcap2;
      shader.uniforms.uProgress = uniforms.current.uProgress;

      shader.vertexShader = shader.vertexShader.replace(
        'void main() {',
        `
        varying vec3 vWorldPosition;
        void main() {
        `
      );
      shader.vertexShader = shader.vertexShader.replace(
        '#include <worldpos_vertex>',
        `
        #include <worldpos_vertex>
        vWorldPosition = (modelMatrix * vec4(position, 1.0)).xyz;
        `
      );

      shader.fragmentShader = shader.fragmentShader.replace(
        'void main() {',
        `
        uniform sampler2D uMatcap1;
        uniform sampler2D uMatcap2;
        uniform float uProgress;
        varying vec3 vWorldPosition;
        void main() {
        `
      );

      shader.fragmentShader = shader.fragmentShader.replace(
        'vec4 matcapColor = texture2D( matcap, uv );',
        `
        vec4 colorDefault = texture2D( uMatcap1, uv );
        vec4 colorHover   = texture2D( uMatcap2, uv );
        
        // Sweep factor based on World Position to sync dog and leaves
        // Flows from bottom-back (tail) to top-front (head)
        float sweep = (vWorldPosition.z + vWorldPosition.y * 0.5) * 2.5 + 0.5;
        float p = smoothstep(uProgress - 0.4, uProgress + 0.4, sweep);
        
        vec4 matcapColor = mix(colorHover, colorDefault, p);
        `
      );
    };

    const eyeMatcap = createEyeMatcap();
    const eyeMaterial = new THREE.MeshMatcapMaterial({
      matcap: eyeMatcap,
      color: '#ffffff',
    });

    return {
      transitionMat: mat,
      eyeMat: eyeMaterial,
    };
  }, [normalTex, defaultTex]); // Only recreate if base textures change

  // Update uniforms when matcaps change
  useEffect(() => {
    hoveredTex.colorSpace = THREE.SRGBColorSpace;
    uniforms.current.uMatcap2.value = hoveredTex;
  }, [hoveredTex]);

  useEffect(() => {
    scene.traverse((child) => {
      if (!child.isMesh) return;
      if (child.name.toLowerCase().includes('eye')) {
        child.material = eyeMat;
      } else {
        child.material = transitionMat;
      }
    });
  }, [scene, transitionMat, eyeMat]);

  useEffect(() => {
    const onMove = (e) => {
      mouseTarget.current.x = (e.clientX / window.innerWidth)  * 2 - 1;
      mouseTarget.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const lrMouse = 0.04;

    // Smooth mouse
    mouseCurrent.current.x += (mouseTarget.current.x - mouseCurrent.current.x) * lrMouse;
    mouseCurrent.current.y += (mouseTarget.current.y - mouseCurrent.current.y) * lrMouse;

    // Smooth scroll progress
    const rawScroll = scrollRef?.current ?? 0;
    smoothScroll.current += (rawScroll - smoothScroll.current) * 0.06;
    const isMobile = window.innerWidth <= 768;
    const p = isMobile ? rawScroll : smoothScroll.current;

    if (!groupRef.current) return;

    // ── Animate Material Progress ────────────────
    const targetProgress = isHovered || isMenuOpen ? 1.5 : -0.5;
    uniforms.current.uProgress.value += (targetProgress - uniforms.current.uProgress.value) * 0.06;

    // ── Scale ────────────────────────────────────
    let scale = 1.1;
    if (p > 0 && p < 0.25) scale = 1.1 - (p / 0.25) * (1.1 - 0.48);
    else if (p >= 0.25 && p < 0.8) scale = 0.48;
    else if (p >= 0.8) scale = 0.48 + ((p - 0.8) / 0.2) * 0.12; // Final scale ~0.60
    if (isMobile) {
      const featuredMix = smoothRange(p, 0.06, 0.12);
      const endMix = smoothRange(p, 0.8, 1);
      const featuredScale = mix(scale, mobileProjectPose.current.scale, featuredMix);
      scale = p < 0.8
        ? featuredScale
        : mix(mobileProjectPose.current.scale, 0.58, endMix);
    }
    if (isMenuOpen) scale = 0.78;
    groupRef.current.scale.setScalar(scale);

    // ── Y Position ───────────────────────────────
    let posY = -0.14;
    if (p > 0 && p < 0.25) posY = -0.14 + (p / 0.25) * (-0.08 - -0.14);
    else if (p >= 0.25 && p < 0.8) posY = -0.08; // Lowered from 0.05
    else if (p >= 0.8) posY = -0.08 + ((p - 0.8) / 0.2) * 0.01;
    if (isMobile) {
      const featuredMix = smoothRange(p, 0.06, 0.12);
      const endMix = smoothRange(p, 0.8, 1);
      const featuredY = mix(posY, mobileProjectPose.current.y, featuredMix);
      posY = p < 0.8
        ? featuredY
        : mix(mobileProjectPose.current.y, -0.2, endMix);
    }
    posY += Math.sin(t * 0.55) * 0.012; // idle float
    if (isMenuOpen) posY = -0.08 + Math.sin(t * 0.55) * 0.01;
    groupRef.current.position.y = posY;

    // X Position
    let posX = 0.10;
    if (p > 0 && p < 0.25) posX = 0.10 - (p / 0.25) * 0.10;
    else if (p >= 0.20) posX = 0; // Stay perfectly centered
    if (!isMobile && p >= 0.8) posX = -0.05 * ((p - 0.8) / 0.2);
    if (isMobile) {
      const featuredMix = smoothRange(p, 0.06, 0.12);
      const endMix = smoothRange(p, 0.8, 1);
      const featuredX = mix(posX, mobileProjectPose.current.x, featuredMix);
      posX = p < 0.8
        ? featuredX
        : mix(mobileProjectPose.current.x, 0.08, endMix);
    }
    if (isMenuOpen) posX = 0.18;
    groupRef.current.position.x = posX;

    // ── Rotation Y & X ───────────────────────────
    let baseRotY = Math.PI / 5.2;
    let baseRotX = 0;
    
    // In featured projects, slightly tilt up
    if (p > 0.25 && p < 0.8) {
      baseRotX = ((p - 0.25) / 0.55) * (Math.PI / 15);
    } else if (p >= 0.8) {
      baseRotX = Math.PI / 15;
    }

    if (p > 0.8 && p < 1.0)
      baseRotY = Math.PI / 5.2 - ((p - 0.8) / 0.2) * Math.PI; // Subtract Math.PI for correct spin
    else if (p >= 1.0)
      baseRotY = Math.PI / 5.2 - Math.PI;

    if (isMenuOpen) {
      baseRotY = Math.PI;
      baseRotX = Math.PI / 18;
    }

    groupRef.current.rotation.y = baseRotY + mouseCurrent.current.x * (isMenuOpen ? 0.12 : 0.3);
    groupRef.current.rotation.x = baseRotX - mouseCurrent.current.y * (isMenuOpen ? 0.06 : 0.15);
  });

  return (
    <>
      <directionalLight position={[0, 5, 5]} color={0xFFFFFF} intensity={10} />

      <group ref={groupRef}>
        <primitive object={scene} position={[0.18, -0.4, 0]} />
      </group>
    </>
  );
};

export default Hero;
useGLTF.preload('/model/dog.drc.glb');
