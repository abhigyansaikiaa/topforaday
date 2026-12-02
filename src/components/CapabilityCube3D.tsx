"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

interface CapabilityCube3DProps {
  scrollProgressRef: React.MutableRefObject<number>;
  selectedIndex: number | null;
}

function createCubeFaceTexture(
  num: string,
  title: string,
  desc: string
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 768;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, 768, 768);

    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 24, 720, 720);

    ctx.fillStyle = "#2563EB";
    ctx.font = "700 32px monospace";
    ctx.fillText(num, 54, 88);

    ctx.fillStyle = "#111111";
    ctx.font = "900 72px 'Arial Narrow', Impact, sans-serif";
    title.split(" ").forEach((w, i) => {
      ctx.fillText(w, 54, 220 + i * 82);
    });

    ctx.strokeStyle = "#2563EB";
    ctx.lineWidth = 2;
    ctx.strokeRect(54, 440, 120, 52);
    ctx.beginPath();
    ctx.moveTo(174, 466);
    ctx.lineTo(260, 466);
    ctx.stroke();
    ctx.strokeStyle = "#111111";
    ctx.strokeRect(260, 440, 120, 52);

    ctx.fillStyle = "#555555";
    ctx.font = "400 24px sans-serif";
    const descWords = desc.split(" ");
    let line = "";
    let y = 565;
    for (const word of descWords) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > 640) {
        ctx.fillText(line, 54, y);
        line = word;
        y += 34;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, 54, y);

    ctx.fillStyle = "#777777";
    ctx.font = "500 16px monospace";
    ctx.fillText("TOPFORADAY // FEATURE", 54, 706);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export default function CapabilityCube3D({
  scrollProgressRef,
  selectedIndex,
}: CapabilityCube3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const selectedRef = useRef<number | null>(selectedIndex);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    selectedRef.current = selectedIndex;
  }, [selectedIndex]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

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

    const width = container.clientWidth || 520;
    const height = container.clientHeight || 380;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 0.4, 5.2);
    camera.lookAt(0, 0, 0);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 1.45));
    const dir = new THREE.DirectionalLight(0xffffff, 1.0);
    dir.position.set(4, 6, 6);
    scene.add(dir);

    const f1 = createCubeFaceTexture(
      "01",
      "DAILY SPOTLIGHT",
      "One selected product takes the full homepage spotlight for 24 hours."
    );
    const f2 = createCubeFaceTexture(
      "02",
      "CURATED DISCOVERY",
      "Explore useful tools and creative projects made by independent founders."
    );
    const f3 = createCubeFaceTexture(
      "03",
      "MAKER PROFILES",
      "Shareable product pages with direct links to founders and websites."
    );
    const f4 = createCubeFaceTexture(
      "04",
      "PERMANENT ARCHIVE",
      "Every featured product remains discoverable in our permanent record."
    );

    const capMat = new THREE.MeshStandardMaterial({ color: 0xf2f2f0 });
    const materials = [
      new THREE.MeshStandardMaterial({ map: f2 }),
      new THREE.MeshStandardMaterial({ map: f4 }),
      capMat,
      capMat,
      new THREE.MeshStandardMaterial({ map: f1 }),
      new THREE.MeshStandardMaterial({ map: f3 }),
    ];

    const geo = new THREE.BoxGeometry(2.35, 2.35, 2.35);
    const cube = new THREE.Mesh(geo, materials);
    cube.rotation.x = 0.14;
    scene.add(cube);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 520;
      const h = container.clientHeight || 380;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    renderer.setAnimationLoop(() => {
      const sel = selectedRef.current;
      const targetRotY =
        sel !== null
          ? -sel * (Math.PI / 2)
          : -scrollProgressRef.current * Math.PI * 1.65;
      cube.rotation.y += (targetRotY - cube.rotation.y) * 0.08;
      renderer.render(scene, camera);
    });

    return () => {
      window.removeEventListener("resize", handleResize);
      renderer.setAnimationLoop(null);
      geo.dispose();
      materials.forEach((m) => {
        m.map?.dispose();
        m.dispose();
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [scrollProgressRef]);

  if (failed) {
    return (
      <div className="w-full h-[320px] flex items-center justify-center">
        <div className="w-56 h-56 border-2 border-[#111111] bg-white p-6 flex flex-col justify-between shadow-[8px_8px_0_#D8D8D5]">
          <span className="font-mono text-xs text-[#2563EB]">01 — 04</span>
          <span className="font-display text-3xl uppercase text-[#111111]">
            TOPFORADAY FEATURES
          </span>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="w-full h-[340px] sm:h-[420px]" />
  );
}
