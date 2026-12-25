import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { REALMS } from '../data/yunlin';

export default function Yunlin3DMap({ realmsDone, onSelectRealm }) {
  const mountRef = useRef(null);
  const doneRef = useRef(realmsDone);
  doneRef.current = realmsDone;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 420;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#E9F3F1');

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 5.2, 6.2);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambient);
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.9);
    dirLight.position.set(4, 8, 5);
    dirLight.castShadow = true;
    scene.add(dirLight);

    // Diorama Group (for gentle drag-rotation)
    const world = new THREE.Group();
    scene.add(world);

    // Sea Base
    const seaGeo = new THREE.CylinderGeometry(4.6, 4.8, 0.25, 48);
    const seaMat = new THREE.MeshStandardMaterial({ color: 0xcbe3ea, roughness: 0.4 });
    const sea = new THREE.Mesh(seaGeo, seaMat);
    sea.position.y = -0.22;
    sea.receiveShadow = true;
    world.add(sea);

    // Yunlin Landmass Slab
    const landGeo = new THREE.BoxGeometry(6.2, 0.28, 3.6);
    const landMat = new THREE.MeshStandardMaterial({ color: 0xd9ebe6, roughness: 0.7 });
    const land = new THREE.Mesh(landGeo, landMat);
    land.position.set(0.2, 0, 0);
    land.receiveShadow = true;
    world.add(land);

    // Eastern Mountain Peaks (Gukeng / Cloud Realm)
    const peakMat = new THREE.MeshStandardMaterial({ color: 0x085a53, roughness: 0.75 });
    [
      [2.5, 0.55, 0.3, 0.7, 1.0],
      [2.9, 0.45, -0.4, 0.55, 0.8],
      [2.2, 0.4, 0.9, 0.5, 0.7]
    ].forEach(([px, py, pz, r, h]) => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), peakMat);
      cone.position.set(px, py, pz);
      cone.castShadow = true;
      world.add(cone);
    });

    // Zhuoshui River Ribbon (North)
    const riverGeo = new THREE.BoxGeometry(5.8, 0.06, 0.28);
    const riverMat = new THREE.MeshStandardMaterial({ color: 0x4ca1af, roughness: 0.25 });
    const river = new THREE.Mesh(riverGeo, riverMat);
    river.position.set(-0.1, 0.14, -1.35);
    world.add(river);

    // 6 Clickable Realm Beacons
    const clickable = [];
    const beacons = {};

    REALMS.forEach((r) => {
      const [rx, ry, rz] = r.pos3d;
      const group = new THREE.Group();
      group.position.set(rx, ry, rz);

      const ped = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.38, 0.25, 20),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 })
      );
      ped.castShadow = true;
      group.add(ped);

      const isDone = Boolean(doneRef.current[r.id]);
      const orbMat = new THREE.MeshStandardMaterial({
        color: isDone ? 0xe79a2e : new THREE.Color(r.color),
        emissive: isDone ? 0xe79a2e : 0x000000,
        emissiveIntensity: isDone ? 0.35 : 0,
        roughness: 0.25
      });
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 24), orbMat);
      orb.position.y = 0.42;
      orb.castShadow = true;
      orb.userData = { realmId: r.id };
      group.add(orb);

      clickable.push(orb);
      beacons[r.id] = { orb, basePos: 0.42 };
      world.add(group);
    });

    // Pointer drag & click raycasting
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let isDragging = false;
    let startX = 0;
    let moved = 0;

    function onPointerDown(e) {
      isDragging = true;
      startX = e.clientX;
      moved = 0;
    }

    function onPointerMove(e) {
      if (!isDragging) return;
      const dx = e.clientX - startX;
      startX = e.clientX;
      moved += Math.abs(dx);
      world.rotation.y += dx * 0.008;
    }

    function onPointerUp(e) {
      if (!isDragging) return;
      isDragging = false;
      if (moved < 8) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(clickable);
        if (hits.length > 0) {
          onSelectRealm(hits[0].object.userData.realmId);
        }
      }
    }

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    function onResize() {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }
    window.addEventListener('resize', onResize);

    let rafId;
    const clock = new THREE.Clock();
    function animate() {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      if (!isDragging) {
        world.rotation.y = Math.sin(t * 0.25) * 0.14;
      }
      REALMS.forEach((r, idx) => {
        const b = beacons[r.id];
        if (b) {
          b.orb.position.y = b.basePos + Math.sin(t * 2 + idx) * 0.06;
        }
      });
      renderer.render(scene, camera);
    }
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
    };
  }, [onSelectRealm]);

  return (
    <div className="relative w-full h-full">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      <div className="pointer-events-none absolute bottom-3 left-4 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-[#085A53] shadow-sm">
        拖曳可旋轉 3D 雲林地景・點擊光球進入各境
      </div>
    </div>
  );
}
