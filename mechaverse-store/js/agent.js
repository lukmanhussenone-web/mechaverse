// 3D runner: starts in a plain base suit; garments float nearby and fly on as you scroll.
(() => {
  const T = window.THREE, canvas = document.querySelector('#bg');
  if (!T) return;
  let renderer;
  try { renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true }); } catch (e) { return; }
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(36, 1, 0.1, 100);
  camera.position.set(3.5, 2.6, 9.5); camera.lookAt(0, 1.9, 0);
  scene.add(new T.HemisphereLight(0xffffff, 0x3c444a, 0.85));
  const sun = new T.DirectionalLight(0xffffff, 0.9); sun.position.set(3, 6, 5); scene.add(sun);
  const rim = new T.DirectionalLight(0xffb866, 0.6); rim.position.set(-5, 3, -4); scene.add(rim);

  // woven fabric grain
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  for (let x = 0; x < 128; x += 2) for (let y = 0; y < 128; y += 2) {
    const v = 90 + Math.random() * 80 + ((x + y) % 4) * 20; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, y, 2, 2);
  }
  const weave = new T.CanvasTexture(c); weave.wrapS = weave.wrapT = T.RepeatWrapping; weave.repeat.set(3, 3);
  const mat = (color, rough = 0.85, extra = {}) => new T.MeshStandardMaterial({ color, roughness: rough, side: T.DoubleSide, ...extra });
  const cloth = color => mat(color, 0.9, { bumpMap: weave, bumpScale: 0.012 });
  const skin = mat(0xf1efeb, 0.6), denim = cloth(0x2b3034), top = cloth(0x50585e), shell = cloth(0x767d82),
    leather = mat(0x17191b, 0.45), amber = mat(0xf5a623, 0.4, { emissive: 0x8a5200 });

  const add = (parent, geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); parent.add(o); return o; };
  const group = (parent, x, y, z) => { const o = new T.Group(); o.position.set(x, y, z); parent.add(o); return o; };
  const ball = r => new T.SphereGeometry(r, 28, 20), box = (x, y, z) => new T.BoxGeometry(x, y, z);
  // smooth tapered shape from [radius, height] points
  const lathe = pts => new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), 28);
  const tube = (a, b, len) => lathe([[0, -len], [b, -len], [(a + b) / 2 * 1.08, -len * 0.55], [a, -len * 0.12], [a * 0.8, 0.02], [0, 0.04]]);

  const wear = [[], [], [], [], [], []]; // pants, top, boots, backpack, cloak, hood
  const garment = (i, mesh) => { wear[i].push(mesh); return mesh; };

  const hero = group(scene, 0, 0, 0), upper = group(hero, 0, 1.9, 0); upper.rotation.z = -0.16;
  add(upper, lathe([[0, 0], [0.27, 0], [0.24, 0.3], [0.36, 0.85], [0.3, 1.12], [0.1, 1.25]]), skin).scale.z = 1.25;
  garment(1, add(upper, lathe([[0.31, 0], [0.28, 0.3], [0.41, 0.85], [0.35, 1.14], [0.15, 1.27]]), top)).scale.z = 1.25;
  garment(1, add(upper, new T.TorusGeometry(0.15, 0.045, 10, 28), denim, 0.02, 1.27, 0)).rotation.x = Math.PI / 2;
  garment(1, add(upper, box(0.02, 0.95, 0.025), amber, 0.39, 0.68, 0)).rotation.z = 0.05;
  add(upper, ball(0.24), skin, 0.06, 1.55, 0).scale.y = 1.15;
  garment(3, add(upper, box(0.34, 0.75, 0.55), leather, -0.5, 0.72, 0));
  garment(3, add(upper, box(0.14, 0.3, 0.42), denim, -0.72, 0.55, 0));
  [-1, 1].forEach(s => garment(3, add(upper, new T.TorusGeometry(0.42, 0.035, 8, 30, Math.PI * 1.2), leather, -0.02, 0.75, s * 0.27)).rotation.z = -0.3);
  const hood = garment(5, add(upper, new T.SphereGeometry(0.38, 32, 22, Math.PI * 0.22, Math.PI * 1.56, 0, Math.PI * 0.7), shell, 0, 1.6, 0));
  hood.rotation.y = Math.PI; hood.scale.set(1.15, 1.1, 1);
  [-1, 1].forEach(s => (garment(5, add(upper, box(0.03, 0.15, 0.035), amber, 0.3, 1.55, s * 0.05)).rotation.x = s * 0.6));
  const capeGeo = new T.PlaneGeometry(1.4, 1.95, 24, 24), base = capeGeo.attributes.position.array.slice();
  garment(4, add(upper, capeGeo, shell, -0.6, 0.22, 0)).rotation.y = 0.12;

  const limb = (parent, x, y, z, len, r, isArm) => {
    const a = group(parent, x, y, z), b = group(a, 0, -len, 0), cover = isArm ? 1 : 0, fabric = isArm ? top : denim;
    add(a, tube(r, r * 0.7, len), skin);
    add(b, tube(r * 0.75, r * 0.5, len), skin);
    garment(cover, add(a, tube(r * 1.18, r * 0.92, len), fabric));
    garment(cover, add(b, tube(r * 0.98, r * 0.72, len * (isArm ? 0.92 : 1)), fabric));
    if (isArm) add(b, ball(r * 0.65), skin, 0, -len, 0).scale.y = 1.3;
    else {
      add(b, ball(0.13), skin, 0.08, -len, 0).scale.set(1.7, 0.7, 0.9);
      garment(2, add(b, ball(0.18), leather, 0.09, -len, 0)).scale.set(1.8, 0.85, 1);
      garment(2, add(b, box(0.6, 0.07, 0.3), amber, 0.09, -len - 0.14, 0));
      garment(2, add(b, tube(r * 0.85, r * 0.8, 0.3), leather, 0, -len + 0.3, 0));
    }
    return [a, b];
  };
  const legs = [-1, 1].map(s => limb(hero, 0, 1.92, s * 0.2, 0.9, 0.17, false));
  const arms = [-1, 1].map(s => limb(upper, 0, 1.08, s * 0.5, 0.64, 0.12, true));

  // details from the hooded agent reference
  const badge = (label, shape) => {
    const k = document.createElement('canvas'); k.width = k.height = 128; const x = k.getContext('2d');
    x.strokeStyle = x.fillStyle = '#f5a623'; x.lineWidth = 9; x.beginPath();
    shape === 'circle' ? x.arc(64, 64, 52, 0, 7) : (x.moveTo(64, 12), x.lineTo(118, 108), x.lineTo(10, 108), x.closePath());
    x.stroke(); x.font = 'bold 56px sans-serif'; x.textAlign = 'center'; x.fillText(label, 64, shape === 'circle' ? 84 : 98);
    return new T.MeshBasicMaterial({ map: new T.CanvasTexture(k), transparent: true, side: T.DoubleSide });
  };
  const peak = garment(5, add(upper, new T.ConeGeometry(0.34, 0.5, 4, 1, true, 0, Math.PI), shell, 0.24, 1.86, 0));
  peak.rotation.z = -1.95;
  garment(5, add(upper, box(0.18, 0.16, 0.36), leather, 0.24, 1.4, 0));
  garment(5, add(upper, new T.PlaneGeometry(0.2, 0.2), badge('', 'tri'), 0.02, 1.78, 0.45));
  const shoulder = arms[1][0];
  garment(4, add(shoulder, new T.CylinderGeometry(0.17, 0.25, 0.55, 20, 1, true), shell, 0, -0.18, 0));
  garment(4, add(shoulder, new T.CircleGeometry(0.11, 32), badge('A', 'circle'), 0, -0.2, 0.26));
  garment(1, add(arms[1][1], new T.PlaneGeometry(0.17, 0.17), badge('', 'tri'), 0, -0.32, 0.16));
  [0.42, 0.68].forEach(y => garment(3, add(upper, box(0.14, 0.2, 0.5), leather, 0.34, y, 0)));
  garment(3, add(upper, new T.CylinderGeometry(0.012, 0.012, 0.75), leather, -0.6, 1.42, 0.2));
  garment(3, add(upper, new T.CylinderGeometry(0.07, 0.07, 0.16, 16), denim, -0.6, 1.15, 0.3));
  garment(0, add(hero, new T.TorusGeometry(0.29, 0.05, 8, 30), leather, 0, 1.98, 0)).rotation.x = Math.PI / 2;
  garment(0, add(hero, new T.CylinderGeometry(0.09, 0.09, 0.3, 16), mat(0x8a6a22, 0.3, { metalness: 0.7 }), 0.1, 1.75, 0.45));
  legs.forEach(([, knee]) => garment(0, add(knee, box(0.14, 0.24, 0.24), shell, 0.14, -0.08, 0)));

  // floating copies of each garment, shown before they are worn
  const right = new T.Vector3(0.94, 0, -0.35);
  const slots = [[-1.5, 1.1], [1.5, 2.9], [1.4, 0.7], [-1.6, 2.4], [1.6, 1.8], [-1.4, 3.5]];
  scene.updateMatrixWorld(true);
  const floats = wear.map((parts, i) => {
    const copy = new T.Group();
    parts.forEach(p => { const m = p.clone(); p.matrixWorld.decompose(m.position, m.quaternion, m.scale); copy.add(m); });
    const home = new T.Box3().setFromObject(copy).getCenter(new T.Vector3());
    copy.children.forEach(m => m.position.sub(home));
    scene.add(copy);
    return { copy, home, slot: right.clone().multiplyScalar(slots[i][0]).setY(slots[i][1]) };
  });

  // universe: three star layers, planets and a glowing path under his feet
  const stars = [[700, 0.035, 0.6], [400, 0.06, 1.2], [120, 0.1, 2.4]].map(([count, size, speed]) => {
    const p = [];
    for (let i = 0; i < count; i++) p.push(Math.random() * 40 - 20, Math.random() * 24 - 9, -2 - Math.random() * 12);
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    const layer = group(scene, 0, 0, 0), m = new T.PointsMaterial({ color: 0xdfe9ff, size });
    [-20, 0, 20].forEach(x => { const s = new T.Points(geo, m); s.position.x = x; layer.add(s); });
    return { layer, speed };
  });
  const planet = (r, color, x, y, z, ringed) => {
    const o = add(scene, ball(r), mat(color, 0.9, { emissive: color, emissiveIntensity: 0.15 }), x, y, z);
    if (ringed) add(o, new T.RingGeometry(r * 1.35, r * 2, 48), mat(0xd9c7a3, 0.8, { transparent: true, opacity: 0.7 })).rotation.x = 1.2;
    return { o, x };
  };
  const planets = [planet(1.1, 0x5468c9, -5, 4.2, -9), planet(0.55, 0xc9704a, 3, 0.4, -6, true), planet(0.3, 0x8fd3c8, 9, 3.4, -5)];
  const path = [0, 1, 2].map(i => {
    const o = add(scene, new T.TorusGeometry(0.7 + i * 0.35, 0.012, 8, 64), new T.MeshBasicMaterial({ color: 0x46e6ff, transparent: true, opacity: 0.5 - i * 0.14 }), 0, -0.08, 0);
    o.rotation.x = Math.PI / 2; return o;
  });

  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function draw(now) {
    const phase = scrollY * 0.012, time = calm ? 0 : now / 1000;
    const end = (document.documentElement.scrollHeight - innerHeight) * 0.7 || 1;
    const level = Math.min(scrollY / end, 1) * 6;

    let lowest = 9;
    legs.forEach(([hip, knee], i) => {
      const q = phase + i * Math.PI;
      hip.rotation.z = Math.sin(q) * 0.85 + 0.15;
      knee.rotation.z = -0.2 - Math.max(0, Math.cos(q)) * 1.5;
      lowest = Math.min(lowest, 1.92 - 0.9 * Math.cos(hip.rotation.z) - 0.9 * Math.cos(hip.rotation.z + knee.rotation.z) - 0.17);
    });
    arms.forEach(([a, b], i) => { a.rotation.z = -Math.sin(phase + i * Math.PI) * 0.95; b.rotation.z = 1.4; });
    hero.position.y = Math.abs(Math.sin(phase)) * 0.08 - lowest; // planted foot stays on the path
    upper.rotation.z = -0.26;
    const travel = phase * 0.25 + time * 0.15;
    stars.forEach(s => (s.layer.position.x = -((travel * s.speed) % 20)));
    planets.forEach((p, i) => { p.o.position.x = ((p.x - travel * (0.5 + i * 0.2) + 12) % 24 + 24) % 24 - 12; p.o.rotation.y = time * 0.1; });
    path.forEach((o, i) => o.scale.setScalar(1 + Math.sin(phase * 2 - i) * 0.08));

    floats.forEach((f, i) => {
      const t = Math.max(0, Math.min(level - i, 1)), e = t * t * (3 - 2 * t);
      wear[i].forEach(m => (m.visible = t === 1));
      f.copy.visible = t < 1;
      f.copy.position.lerpVectors(f.slot, f.home, e);
      f.copy.position.y += Math.sin(time * 1.6 + i) * 0.08 * (1 - e);
      f.copy.rotation.y = Math.sin(time * 0.8 + i) * 0.6 * (1 - e);
      f.copy.scale.setScalar(0.62 + 0.38 * e);
    });

    const pos = capeGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = base[i * 3], y = base[i * 3 + 1], k = (0.975 - y) / 1.95;
      pos.setXYZ(i, x * (0.45 + k * 0.55) - k * k * 0.55, y + k * k * 0.3, Math.sin(x * 11) * 0.06 * k + Math.sin(phase * 1.5 + time * 3 + k * 5) * 0.17 * k);
    }
    pos.needsUpdate = true; capeGeo.computeVertexNormals();
    renderer.render(scene, camera);
    requestAnimationFrame(draw);
  }
  const resize = () => {
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight; camera.fov = innerWidth < 700 ? 52 : 36; camera.updateProjectionMatrix();
  };
  addEventListener('resize', resize); resize(); requestAnimationFrame(draw);
})();
