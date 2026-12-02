"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

interface HeroBillboard3DProps {
  scrollProgressRef: React.MutableRefObject<number>;
}

function createBillboardFaceTexture(config: {
  num: string;
  headlineLines: string[];
  subLabel: string;
  stampText: string;
}): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 768;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, 1024, 768);

    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 4;
    ctx.strokeRect(26, 26, 972, 716);

    ctx.fillStyle = "#222222";
    ctx.font = "600 24px monospace";
    ctx.fillText(`FIG. ${config.num}`, 56, 78);

    ctx.fillStyle = "#2563EB";
    ctx.beginPath();
    ctx.arc(936, 70, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#111111";
    const startY = config.headlineLines.length > 2 ? 210 : 275;
    const stepY = config.headlineLines.length > 2 ? 128 : 155;
    ctx.font = "900 106px 'Arial Narrow', Impact, sans-serif";
    config.headlineLines.forEach((line, idx) => {
      ctx.fillText(line, 54, startY + idx * stepY);
    });

    ctx.fillStyle = "#555555";
    ctx.font = "500 22px monospace";
    ctx.fillText(config.subLabel, 56, 690);

    // Circular stamp
    ctx.save();
    ctx.translate(860, 620);
    ctx.strokeStyle = "#2563EB";
    ctx.lineWidth = 2.5;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.arc(0, 0, 60, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#111111";
    ctx.font = "700 13px monospace";
    ctx.textAlign = "center";
    ctx.fillText(config.stampText, 0, 5);
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export default function HeroBillboard3D({
  scrollProgressRef,
}: HeroBillboard3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      const id = setTimeout(() => setFailed(true), 0);
      return () => clearTimeout(id);
    }

    const width = container.clientWidth || 860;
    const height = container.clientHeight || 460;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 0.35, 5.4);
    camera.lookAt(0, 0, 0);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0xffffff, 1.45);
    scene.add(ambientLight);
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.1);
    dirLight.position.set(5, 8, 6);
    scene.add(dirLight);
    const fillLight = new THREE.DirectionalLight(0xffffff, 0.45);
    fillLight.position.set(-5, -3, -4);
    scene.add(fillLight);

    const f1 = createBillboardFaceTexture({
      num: "01",
      headlineLines: ["Top for a day", "ONE SPOTLIGHT", "EVERY DAY"],
      subLabel: "BUILT FOR INDEPENDENT MAKERS",
      stampText: "24H SPOT",
    });
    const f2 = createBillboardFaceTexture({
      num: "02",
      headlineLines: ["DISCOVER", "SUBMIT", "SPOTLIGHT", "ARCHIVE"],
      subLabel: "CURATED DAILY FEATURE",
      stampText: "ONE DAY",
    });
    const f3 = createBillboardFaceTexture({
      num: "03",
      headlineLines: ["CURATION", "VISIBILITY", "DISCOVERY", "CRAFT"],
      subLabel: "NO CROWDED FEEDS",
      stampText: "Top for a day",
    });
    const f4 = createBillboardFaceTexture({
      num: "04",
      headlineLines: ["DAILY", "DISCOVERY", "RETHOUGHT."],
      subLabel: "Top for a day PLATFORM",
      stampText: "V1.0",
    });

    const group = new THREE.Group();
    scene.add(group);

    // Internal wireframe structural core
    const coreGeo = new THREE.BoxGeometry(2.55, 1.85, 1.75);
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0x111111,
      wireframe: true,
      transparent: true,
      opacity: 0.25,
    });
    group.add(new THREE.Mesh(coreGeo, coreMat));

    // Dark grey top cap & light grey bottom cap
    const capGeo = new THREE.BoxGeometry(2.84, 0.09, 2.12);
    const topCapMat = new THREE.MeshStandardMaterial({
      color: 0x292929,
      roughness: 0.55,
    });
    const botCapMat = new THREE.MeshStandardMaterial({
      color: 0xd8d8d5,
      roughness: 0.65,
    });
    const topCap = new THREE.Mesh(capGeo, topCapMat);
    topCap.position.y = 1.04;
    const botCap = new THREE.Mesh(capGeo, botCapMat);
    botCap.position.y = -1.04;
    group.add(topCap, botCap);

    // 4 Billboard printable surfaces
    const fbGeo = new THREE.PlaneGeometry(2.8, 2.02);
    const lrGeo = new THREE.PlaneGeometry(2.08, 2.02);

    const mat1 = new THREE.MeshStandardMaterial({ map: f1, roughness: 0.45 });
    const mat2 = new THREE.MeshStandardMaterial({ map: f2, roughness: 0.45 });
    const mat3 = new THREE.MeshStandardMaterial({ map: f3, roughness: 0.45 });
    const mat4 = new THREE.MeshStandardMaterial({ map: f4, roughness: 0.45 });

    const frontMesh = new THREE.Mesh(fbGeo, mat1);
    frontMesh.position.z = 1.05;

    const rightMesh = new THREE.Mesh(lrGeo, mat2);
    rightMesh.position.x = 1.41;
    rightMesh.rotation.y = Math.PI / 2;

    const backMesh = new THREE.Mesh(fbGeo, mat3);
    backMesh.position.z = -1.05;
    backMesh.rotation.y = Math.PI;

    const leftMesh = new THREE.Mesh(lrGeo, mat4);
    leftMesh.position.x = -1.41;
    leftMesh.rotation.y = -Math.PI / 2;

    group.add(frontMesh, rightMesh, backMesh, leftMesh);

    // Subtle floor shadow disc
    const shadowGeo = new THREE.CircleGeometry(1.9, 48);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x111111,
      transparent: true,
      opacity: 0.08,
    });
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.y = -1.38;
    scene.add(shadowMesh);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 860;
      const h = container.clientHeight || 460;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    const clock = new THREE.Clock();
    renderer.setAnimationLoop(() => {
      const t = prefersReducedMotion ? 0 : clock.getElapsedTime();
      const p = scrollProgressRef.current;

      group.rotation.y = -0.35 + t * 0.08 + p * Math.PI * 1.1;
      group.rotation.x = 0.08 + Math.sin(t * 0.5) * 0.025 + p * 0.12;
      group.position.y = Math.sin(t * 0.8) * 0.04;

      const unfold = Math.max(0, Math.min(1, (p - 0.15) * 1.4));
      frontMesh.position.z = 1.05 + unfold * 0.42;
      frontMesh.rotation.x = -unfold * 0.1;
      backMesh.position.z = -1.05 - unfold * 0.42;

      renderer.render(scene, camera);
    });

    return () => {
      window.removeEventListener("resize", handleResize);
      renderer.setAnimationLoop(null);
      f1.dispose();
      f2.dispose();
      f3.dispose();
      f4.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      capGeo.dispose();
      topCapMat.dispose();
      botCapMat.dispose();
      fbGeo.dispose();
      lrGeo.dispose();
      mat1.dispose();
      mat2.dispose();
      mat3.dispose();
      mat4.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [scrollProgressRef]);

  if (failed) {
    return (
      <div className="w-full h-[360px] sm:h-[440px] flex items-center justify-center">
        <div className="border-2 border-[#111111] bg-white p-8 sm:p-12 shadow-[12px_12px_0_#292929] max-w-md w-full">
          <div className="font-mono text-xs text-[#2563EB] mb-3">FIG. 01</div>
          <div className="font-display text-5xl sm:text-6xl leading-none tracking-tight text-[#111111] mb-4">
            Top for a day
          </div>
          <div className="font-mono text-xs text-[#555555]">
            ONE SPOTLIGHT · BUILT FOR INDEPENDENT MAKERS
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="w-full h-[360px] sm:h-[440px] lg:h-[480px]"
    />
  );
}
