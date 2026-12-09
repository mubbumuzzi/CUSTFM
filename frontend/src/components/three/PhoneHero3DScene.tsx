"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

export interface PhoneHero3DSceneProps {
  isCracked: boolean;
  onUserInteract?: () => void;
  onWebGLError?: () => void;
}

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
  return shape;
}

function createScreenTexture(variant: "repaired" | "cracked"): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    if (variant === "repaired") {
      // Vibrant gradient OLED display
      const grad = ctx.createLinearGradient(0, 0, 512, 1024);
      grad.addColorStop(0, "#f97316");
      grad.addColorStop(0.55, "#f59e0b");
      grad.addColorStop(1, "#15803d");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 1024);

      // Subtle light orbs
      const orb = ctx.createRadialGradient(380, 240, 10, 380, 240, 260);
      orb.addColorStop(0, "rgba(255,255,255,0.42)");
      orb.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = orb;
      ctx.fillRect(0, 0, 512, 1024);

      // Dynamic Island pill
      ctx.fillStyle = "#090d16";
      ctx.beginPath();
      ctx.roundRect(176, 36, 160, 38, 19);
      ctx.fill();

      // Center verified card
      ctx.fillStyle = "rgba(15, 23, 42, 0.28)";
      ctx.beginPath();
      ctx.roundRect(68, 340, 376, 260, 32);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.3)";
      ctx.lineWidth = 3;
      ctx.stroke();

      // Shield checkmark circle
      ctx.fillStyle = "rgba(255,255,255,0.22)";
      ctx.beginPath();
      ctx.arc(256, 420, 40, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 7;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(238, 420);
      ctx.lineTo(251, 434);
      ctx.lineTo(276, 406);
      ctx.stroke();

      // Label text
      ctx.fillStyle = "rgba(255,255,255,0.88)";
      ctx.font = "700 22px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("OEM OLED RESTORED", 256, 495);

      ctx.fillStyle = "#ffffff";
      ctx.font = "800 34px system-ui, -apple-system, sans-serif";
      ctx.fillText("100% Touch Tested", 256, 540);

      // Home indicator bar
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      ctx.beginPath();
      ctx.roundRect(186, 968, 140, 10, 5);
      ctx.fill();
    } else {
      // Transparent crack overlay texture
      ctx.clearRect(0, 0, 512, 1024);

      // Subtle dark-damage vignette
      const vig = ctx.createRadialGradient(340, 320, 15, 340, 320, 380);
      vig.addColorStop(0, "rgba(15, 23, 42, 0.72)");
      vig.addColorStop(0.45, "rgba(15, 23, 42, 0.45)");
      vig.addColorStop(1, "rgba(15, 23, 42, 0.2)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, 512, 1024);

      // Impact point glow
      ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
      ctx.beginPath();
      ctx.arc(345, 320, 9, 0, Math.PI * 2);
      ctx.fill();

      // Main fracture lines
      const rays: Array<Array<[number, number]>> = [
        [[345, 320], [492, 120], [512, 85]],
        [[345, 320], [512, 370]],
        [[345, 320], [440, 610], [498, 860]],
        [[345, 320], [220, 580], [160, 810], [82, 995]],
        [[345, 320], [120, 440], [0, 510]],
        [[345, 320], [140, 160], [32, 36]],
        [[345, 320], [310, 12]],
        [[220, 580], [340, 820], [410, 1010]],
        [[220, 580], [20, 740]],
      ];

      ctx.strokeStyle = "rgba(255, 255, 255, 0.92)";
      ctx.lineCap = "round";
      for (const path of rays) {
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(path[0][0], path[0][1]);
        for (let i = 1; i < path.length; i += 1) {
          ctx.lineTo(path[i][0], path[i][1]);
        }
        ctx.stroke();
      }

      // Spiderweb concentric fracture rings
      ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
      ctx.lineWidth = 2;
      for (const radius of [56, 118, 195]) {
        ctx.beginPath();
        ctx.ellipse(345, 320, radius, radius * 1.15, 0.25, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Damage badge
      ctx.fillStyle = "rgba(249, 115, 22, 0.92)";
      ctx.beginPath();
      ctx.roundRect(126, 690, 260, 54, 27);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "800 22px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("30 MIN DOORSTEP FIX", 256, 725);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Interactive single-context Three.js smartphone showcase transitioning
 * smoothly between a cracked screen and a freshly restored OEM OLED display.
 */
export default function PhoneHero3DScene({
  isCracked,
  onUserInteract,
  onWebGLError,
}: PhoneHero3DSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const isCrackedRef = useRef(isCracked);
  isCrackedRef.current = isCracked;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      onWebGLError?.();
      return;
    }

    const width = container.clientWidth || 280;
    const height = container.clientHeight || 360;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 0.05, 5.4);

    // Studio Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 1.35);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.9);
    keyLight.position.set(3.2, 4.5, 5.0);
    scene.add(keyLight);

    const orangeRimLight = new THREE.DirectionalLight(0xf97316, 1.45);
    orangeRimLight.position.set(-4.0, 1.2, -2.5);
    scene.add(orangeRimLight);

    const coolFillLight = new THREE.DirectionalLight(0x94a3b8, 0.85);
    coolFillLight.position.set(2.5, -3.0, 2.0);
    scene.add(coolFillLight);

    // Phone Group
    const phoneGroup = new THREE.Group();
    scene.add(phoneGroup);

    const bodyWidth = 1.46;
    const bodyHeight = 2.94;
    const bodyDepth = 0.14;

    const frameShape = createRoundedRectShape(bodyWidth, bodyHeight, 0.22);
    const frameGeo = new THREE.ExtrudeGeometry(frameShape, {
      depth: bodyDepth,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.02,
      bevelSegments: 4,
      curveSegments: 16,
    });
    frameGeo.center();

    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.82,
      roughness: 0.24,
    });
    const frameMesh = new THREE.Mesh(frameGeo, frameMat);
    phoneGroup.add(frameMesh);

    // Back glass panel
    const backShape = createRoundedRectShape(bodyWidth - 0.04, bodyHeight - 0.04, 0.2);
    const backGeo = new THREE.ShapeGeometry(backShape, 16);
    const backMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.45,
      roughness: 0.28,
    });
    const backMesh = new THREE.Mesh(backGeo, backMat);
    backMesh.rotation.y = Math.PI;
    backMesh.position.z = -(bodyDepth / 2 + 0.027);
    phoneGroup.add(backMesh);

    // Rear triple camera bump
    const camBumpShape = createRoundedRectShape(0.56, 0.58, 0.12);
    const camBumpGeo = new THREE.ExtrudeGeometry(camBumpShape, {
      depth: 0.04,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.01,
      bevelSegments: 2,
    });
    camBumpGeo.center();
    const camBumpMesh = new THREE.Mesh(camBumpGeo, frameMat);
    camBumpMesh.position.set(0.36, 1.05, -(bodyDepth / 2 + 0.045));
    phoneGroup.add(camBumpMesh);

    const lensGeo = new THREE.CylinderGeometry(0.095, 0.095, 0.03, 24);
    const lensMat = new THREE.MeshStandardMaterial({
      color: 0x020617,
      metalness: 0.9,
      roughness: 0.12,
    });
    const lensPositions: Array<[number, number]> = [
      [0.48, 1.17],
      [0.48, 0.93],
      [0.24, 1.05],
    ];
    for (const [lx, ly] of lensPositions) {
      const lens = new THREE.Mesh(lensGeo, lensMat);
      lens.rotation.x = Math.PI / 2;
      lens.position.set(lx, ly, -(bodyDepth / 2 + 0.07));
      phoneGroup.add(lens);
    }

    // Front screen textures & planes
    const repairedTexture = createScreenTexture("repaired");
    const crackTexture = createScreenTexture("cracked");

    const screenShape = createRoundedRectShape(bodyWidth - 0.08, bodyHeight - 0.08, 0.19);
    const screenGeo = new THREE.ShapeGeometry(screenShape, 16);
    // Normalize UVs from [-w/2, w/2] to [0, 1] for crisp canvas texture mapping
    const posAttr = screenGeo.attributes.position;
    const uvAttr = screenGeo.attributes.uv;
    const sw = bodyWidth - 0.08;
    const sh = bodyHeight - 0.08;
    for (let i = 0; i < posAttr.count; i += 1) {
      const u = (posAttr.getX(i) + sw / 2) / sw;
      const v = (posAttr.getY(i) + sh / 2) / sh;
      uvAttr.setXY(i, u, v);
    }
    uvAttr.needsUpdate = true;

    const screenMat = new THREE.MeshBasicMaterial({
      map: repairedTexture,
    });
    const screenMesh = new THREE.Mesh(screenGeo, screenMat);
    screenMesh.position.z = bodyDepth / 2 + 0.027;
    phoneGroup.add(screenMesh);

    const crackMat = new THREE.MeshBasicMaterial({
      map: crackTexture,
      transparent: true,
      opacity: isCrackedRef.current ? 1 : 0,
      depthWrite: false,
    });
    const crackMesh = new THREE.Mesh(screenGeo, crackMat);
    crackMesh.position.z = bodyDepth / 2 + 0.03;
    phoneGroup.add(crackMesh);

    // Subtle soft shadow disc below phone
    const shadowCanvas = document.createElement("canvas");
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sCtx = shadowCanvas.getContext("2d");
    if (sCtx) {
      const sGrad = sCtx.createRadialGradient(128, 128, 10, 128, 128, 120);
      sGrad.addColorStop(0, "rgba(15, 23, 42, 0.24)");
      sGrad.addColorStop(1, "rgba(15, 23, 42, 0)");
      sCtx.fillStyle = sGrad;
      sCtx.fillRect(0, 0, 256, 256);
    }
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const shadowGeo = new THREE.PlaneGeometry(2.1, 0.7);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
    });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2.2;
    shadowPlane.position.set(0, -1.78, -0.2);
    scene.add(shadowPlane);

    // Interaction state
    let pointerOffsetX = 0;
    let pointerOffsetY = 0;
    let dragRotY = 0;
    let dragRotX = 0;
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;

    const handlePointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      onUserInteract?.();
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        pointerOffsetX = Math.max(-1, Math.min(1, nx));
        pointerOffsetY = Math.max(-1, Math.min(1, ny));
      }
      if (isDragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        dragRotY += dx * 0.012;
        dragRotX = Math.max(-0.45, Math.min(0.45, dragRotX + dy * 0.009));
        lastX = e.clientX;
        lastY = e.clientY;
      }
    };

    const handlePointerUp = () => {
      isDragging = false;
    };

    container.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);

    // ResizeObserver
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const nextW = entry.contentRect.width;
        const nextH = entry.contentRect.height;
        if (nextW > 0 && nextH > 0) {
          camera.aspect = nextW / nextH;
          camera.updateProjectionMatrix();
          renderer.setSize(nextW, nextH);
        }
      }
    });
    resizeObserver.observe(container);

    // Visibility & Intersection guards so rAF pauses when off-screen
    let isInView = true;
    let isTabVisible = !document.hidden;
    let rafId = 0;
    const clock = new THREE.Clock();

    const renderFrame = () => {
      if (!isInView || !isTabVisible) {
        rafId = 0;
        return;
      }
      const elapsed = clock.getElapsedTime();

      // Gentle float
      phoneGroup.position.y = Math.sin(elapsed * 1.45) * 0.075;

      // Smooth turntable + pointer tracking + user drag
      const idleSpinY = Math.sin(elapsed * 0.55) * 0.24 - 0.14;
      const targetRotY = idleSpinY + pointerOffsetX * 0.22 + dragRotY;
      const targetRotX = 0.08 + pointerOffsetY * 0.12 + dragRotX;

      phoneGroup.rotation.y += (targetRotY - phoneGroup.rotation.y) * 0.08;
      phoneGroup.rotation.x += (targetRotX - phoneGroup.rotation.x) * 0.08;

      // Crossfade cracked vs repaired glass overlay
      const targetCrackOpacity = isCrackedRef.current ? 1 : 0;
      crackMat.opacity += (targetCrackOpacity - crackMat.opacity) * 0.14;

      // Rim glow reflects state (orange when damaged, emerald when repaired)
      orangeRimLight.color.lerp(
        new THREE.Color(isCrackedRef.current ? 0xf97316 : 0x16a34a),
        0.08
      );

      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(renderFrame);
    };

    const startLoop = () => {
      if (!rafId && isInView && isTabVisible) {
        clock.getDelta();
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isInView = entries.some((entry) => entry.isIntersecting);
        if (isInView) {
          startLoop();
        } else if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(container);

    const handleVisibility = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) {
        startLoop();
      } else if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    startLoop();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", handleVisibility);
      container.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);

      frameGeo.dispose();
      frameMat.dispose();
      backGeo.dispose();
      backMat.dispose();
      camBumpGeo.dispose();
      lensGeo.dispose();
      lensMat.dispose();
      screenGeo.dispose();
      screenMat.dispose();
      crackMat.dispose();
      repairedTexture.dispose();
      crackTexture.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      shadowTex.dispose();
      renderer.dispose();
      container.innerHTML = "";
    };
  }, [onUserInteract, onWebGLError]);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="w-full h-[310px] sm:h-[340px] cursor-grab active:cursor-grabbing touch-none select-none"
    />
  );
}
