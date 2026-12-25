import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { REALMS } from '../data/yunlin';

export default function Yunlin3DMap({ realmsDone, onSelectRealm }) {
  const mountRef = useRef(null);
  const [labels, setLabels] = useState([]);
  const doneRef = useRef(realmsDone);
  doneRef.current = realmsDone;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 440;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#E8F2F0');
    scene.fog = new THREE.Fog('#E8F2F0', 11, 22);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 5.4, 7.2);
    camera.lookAt(0, 0.1, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Warm Golden-Hour + Hemisphere Lighting
    const hemi = new THREE.HemisphereLight(0xffffff, 0x9ec4bc, 0.95);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff4e0, 1.15);
    sun.position.set(5, 9, 6);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 25;
    sun.shadow.camera.left = -5;
    sun.shadow.camera.right = 5;
    sun.shadow.camera.top = 5;
    sun.shadow.camera.bottom = -5;
    scene.add(sun);

    const world = new THREE.Group();
    scene.add(world);

    // Ocean Base
    const sea = new THREE.Mesh(
      new THREE.CylinderGeometry(5.6, 5.8, 0.2, 64),
      new THREE.MeshStandardMaterial({ color: 0xc5e1ea, roughness: 0.25, metalness: 0.05 })
    );
    sea.position.y = -0.22;
    sea.receiveShadow = true;
    world.add(sea);

    // Extruded Yunlin County Silhouette
    const ylShape = new THREE.Shape();
    ylShape.moveTo(-2.9, -0.5);
    ylShape.bezierCurveTo(-3.1, 0.6, -2.6, 1.4, -1.6, 1.6);
    ylShape.bezierCurveTo(-0.4, 1.8, 1.2, 1.6, 2.3, 1.2);
    ylShape.bezierCurveTo(3.2, 0.8, 3.4, -0.2, 2.9, -1.1);
    ylShape.bezierCurveTo(2.2, -1.6, 0.8, -1.4, -0.3, -1.5);
    ylShape.bezierCurveTo(-1.3, -1.7, -2.3, -1.5, -2.9, -0.5);

    const landGeo = new THREE.ExtrudeGeometry(ylShape, {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.05,
      bevelSegments: 3
    });
    landGeo.rotateX(-Math.PI / 2);

    const land = new THREE.Mesh(
      landGeo,
      new THREE.MeshStandardMaterial({ color: 0xd5e9e2, roughness: 0.75 })
    );
    land.position.y = -0.12;
    land.receiveShadow = true;
    land.castShadow = true;
    world.add(land);

    // Curved Zhuoshui River Tube
    const riverCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.7, 0.16, -0.9),
      new THREE.Vector3(-1.1, 0.16, -1.35),
      new THREE.Vector3(0.5, 0.16, -1.2),
      new THREE.Vector3(2.2, 0.16, -0.85)
    ]);
    const river = new THREE.Mesh(
      new THREE.TubeGeometry(riverCurve, 32, 0.11, 8, false),
      new THREE.MeshStandardMaterial({ color: 0x3b95a5, roughness: 0.2, metalness: 0.1 })
    );
    river.scale.y = 0.25;
    world.add(river);

    // Helper to build distinct 3D landmarks
    const clickable = [];
    const labelAnchors = [];

    function makeHitSphere(x, y, z, realmId) {
      const hit = new THREE.Mesh(
        new THREE.SphereGeometry(0.48, 12, 12),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hit.position.set(x, y + 0.35, z);
      hit.userData = { realmId };
      world.add(hit);
      clickable.push(hit);
    }

    REALMS.forEach((r) => {
      const [rx, , rz] = r.pos3d;
      const done = Boolean(doneRef.current[r.id]);
      const g = new THREE.Group();
      g.position.set(rx, 0.15, rz);

      // Pedestal ring
      const ring = new THREE.Mesh(
        new THREE.CylinderGeometry(0.38, 0.44, 0.08, 24),
        new THREE.MeshStandardMaterial({ color: done ? 0xe79a2e : 0xffffff, roughness: 0.4 })
      );
      ring.receiveShadow = true;
      g.add(ring);

      const accentMat = new THREE.MeshStandardMaterial({
        color: done ? 0xe79a2e : new THREE.Color(r.color),
        roughness: 0.35
      });

      if (r.id === 'yun') {
        // Mountains + Clouds
        const m1 = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.65, 6), accentMat);
        m1.position.set(-0.08, 0.34, 0);
        m1.castShadow = true;
        const m2 = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.48, 6), accentMat);
        m2.position.set(0.18, 0.26, 0.1);
        m2.castShadow = true;
        g.add(m1, m2);
      } else if (r.id === 'lin') {
        // Douliu Old Street Gable + Tree
        const house = new THREE.Mesh(
          new THREE.BoxGeometry(0.38, 0.28, 0.32),
          new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 })
        );
        house.position.y = 0.18;
        house.castShadow = true;
        const roof = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.22, 4), accentMat);
        roof.position.y = 0.42;
        roof.rotation.y = Math.PI / 4;
        roof.castShadow = true;
        g.add(house, roof);
      } else if (r.id === 'xi') {
        // Xiluo Red Arch Bridge
        const archMat = new THREE.MeshStandardMaterial({ color: 0xc83e2b, roughness: 0.35 });
        [-0.14, 0.14].forEach((ox) => {
          const arch = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.04, 10, 20, Math.PI), archMat);
          arch.position.set(ox, 0.06, 0);
          arch.castShadow = true;
          g.add(arch);
        });
      } else if (r.id === 'hai') {
        // Kouhu Coastal Stilt Pavilion
        const water = new THREE.Mesh(
          new THREE.CylinderGeometry(0.35, 0.35, 0.03, 20),
          new THREE.MeshStandardMaterial({ color: 0x4ca1af, roughness: 0.2 })
        );
        water.position.y = 0.05;
        const hut = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 0.24), new THREE.MeshStandardMaterial({ color: 0xffffff }));
        hut.position.y = 0.22;
        hut.castShadow = true;
        const cap = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.18, 4), accentMat);
        cap.position.y = 0.4;
        cap.rotation.y = Math.PI / 4;
        g.add(water, hut, cap);
      } else if (r.id === 'tian') {
        // Huwei Sugar Factory + Golden Field
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.22, 0.28), new THREE.MeshStandardMaterial({ color: 0xffffff }));
        body.position.set(-0.05, 0.15, 0);
        body.castShadow = true;
        const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.5, 12), accentMat);
        stack.position.set(0.14, 0.28, -0.05);
        stack.castShadow = true;
        g.add(body, stack);
      } else if (r.id === 'miao') {
        // Beigang Temple Roof
        const hall = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.32), new THREE.MeshStandardMaterial({ color: 0xffffff }));
        hall.position.y = 0.16;
        hall.castShadow = true;
        const roof1 = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.18, 4), accentMat);
        roof1.position.y = 0.36;
        roof1.rotation.y = Math.PI / 4;
        const roof2 = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.16, 4), new THREE.MeshStandardMaterial({ color: 0xe79a2e }));
        roof2.position.y = 0.5;
        roof2.rotation.y = Math.PI / 4;
        g.add(hall, roof1, roof2);
      }

      world.add(g);
      makeHitSphere(rx, 0.15, rz, r.id);
      labelAnchors.push({ realm: r, vec: new THREE.Vector3(rx, 0.85, rz) });
    });

    // Interaction
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let dragging = false;
    let startX = 0;
    let moved = 0;
    let targetRotY = -0.15;
    let currentRotY = -0.15;

    function onDown(e) {
      dragging = true;
      startX = e.clientX;
      moved = 0;
    }
    function onMove(e) {
      if (!dragging) return;
      const dx = e.clientX - startX;
      startX = e.clientX;
      moved += Math.abs(dx);
      targetRotY += dx * 0.008;
    }
    function onUp(e) {
      if (!dragging) return;
      dragging = false;
      if (moved < 8) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(clickable);
        if (hits.length > 0) onSelectRealm(hits[0].object.userData.realmId);
      }
    }

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    function onResize() {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 440;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }
    window.addEventListener('resize', onResize);

    let rafId;
    const tempV = new THREE.Vector3();
    function animate() {
      rafId = requestAnimationFrame(animate);
      currentRotY += (targetRotY - currentRotY) * 0.1;
      world.rotation.y = currentRotY;
      world.updateMatrixWorld();

      const w = container.clientWidth || 800;
      const h = container.clientHeight || 440;
      const nextLabels = labelAnchors.map(({ realm, vec }) => {
        tempV.copy(vec).applyMatrix4(world.matrixWorld).project(camera);
        return {
          id: realm.id,
          char: realm.char,
          color: realm.color,
          done: Boolean(doneRef.current[realm.id]),
          x: (tempV.x * 0.5 + 0.5) * w,
          y: (-tempV.y * 0.5 + 0.5) * h
        };
      });
      setLabels(nextLabels);
      renderer.render(scene, camera);
    }
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      dom.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
    };
  }, [onSelectRealm]);

  return (
    <div className="relative w-full h-full overflow-hidden select-none">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
      {labels.map((lb) => (
        <button
          key={lb.id}
          type="button"
          onClick={() => onSelectRealm(lb.id)}
          style={{ left: `${lb.x}px`, top: `${lb.y}px` }}
          className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full px-2.5 py-0.5 text-[11px] font-black shadow-md border transition cursor-pointer ${
            lb.done
              ? 'bg-[#E79A2E] text-white border-[#C97D16]'
              : 'bg-white/95 text-[#16201F] border-[#DCE5E3] hover:border-[#085A53]'
          }`}
        >
          {lb.char}境{lb.done ? ' ★' : ''}
        </button>
      ))}
      <div className="pointer-events-none absolute bottom-3 left-4 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-[#085A53] shadow-sm">
        拖曳旋轉 3D 雲林地景・點擊地標進入各境
      </div>
    </div>
  );
}
