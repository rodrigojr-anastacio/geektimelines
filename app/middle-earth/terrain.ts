import * as T from 'three';
import { places, type Place } from '@/data/middle-earth';

// Each control point defines the centre, height and foothill radius of a peak.
// The coordinates match the same 1200 by 800 chart used by the parchment map.
const peaks = [
  [207, 84, 45, 68],
  [139, 162, 45, 55],
  [127, 247, 32, 50],
  [254, 360, 24, 48],
  [407, 66, 52, 82],
  [476, 26, 75, 83],
  [544, 48, 79, 90],
  [651, 35, 86, 94],
  [776, 8, 49, 82],
  [588, 110, 87, 81],
  [596, 169, 69, 70],
  [566, 223, 82, 68],
  [544, 285, 67, 76],
  [513, 344, 63, 68],
  [484, 388, 47, 65],
  [461, 448, 35, 53],
  [408, 497, 25, 54],
  [988, 94, 76, 66],
  [1132, 31, 35, 86],
  [1048, 309, 22, 68],
  [1142, 375, 32, 74],
  [326, 610, 25, 53],
  [409, 601, 41, 69],
  [476, 592, 53, 61],
  [541, 585, 55, 67],
  [607, 610, 46, 69],
  [681, 620, 53, 67],
  [755, 608, 43, 51],
  [814, 616, 37, 48],
  [854, 471, 48, 54],
  [913, 454, 56, 52],
  [973, 441, 50, 55],
  [1045, 441, 37, 50],
  [880, 515, 51, 55],
  [879, 565, 57, 52],
  [869, 620, 46, 53],
  [887, 665, 45, 54],
  [943, 690, 37, 53],
  [1013, 698, 45, 56],
  [1094, 681, 41, 63],
  [1150, 708, 42, 58],
];
const clamp = T.MathUtils.clamp;
const sin = Math.sin,
  cos = Math.cos;
function height(x: number, z: number) {
  let h = 0;
  for (const [px, pz, top, r] of peaks) {
    if (Math.abs(px - x) > r || Math.abs(pz - z) > r) continue;
    const f = Math.max(0, 1 - Math.hypot(x - px, z - pz) / r);
    h = Math.max(h, top * f);
  }
  const rocky =
    sin(x * 0.14 + z * 0.17) * cos(x * 0.24 - z * 0.07) +
    0.5 * sin(x * 0.43 + z * 0.26) +
    0.3 * sin(x * 0.73 - z * 0.52);
  const land = clamp((x - 70 - Math.max(0, z - 320) * 0.42) / 64, 0, 1);
  const hills = land * (4 + 2 * sin(x * 0.05) * cos(z * 0.06) + rocky);
  const volcano = Math.max(0, 72 - Math.hypot(x - 1025, z - 539) * 1.1);
  return hills + Math.max(h * (1 + rocky * 0.14), Math.min(volcano, 66) + rocky * 1.3);
}
function position(name: Place) {
  const [x, z] = places[name];
  return new T.Vector3(x, height(x, z) + 6, z);
}

export function createWorld(
  canvas: HTMLCanvasElement,
  pins: HTMLButtonElement[],
  ready: () => void,
  fail: () => void,
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
  });
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-600, 600, 400, -400, 1, 5000);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const plane = new T.PlaneGeometry(1200, 800, 400, 266);
  plane.rotateX(-Math.PI / 2);
  plane.translate(600, 0, 400);
  const vertices = plane.attributes.position;
  for (let i = 0; i < vertices.count; i++) vertices.setY(i, height(vertices.getX(i), vertices.getZ(i)));
  plane.computeVertexNormals();
  let disposed = false,
    loaded = false;
  const texture = new T.TextureLoader().load(
    '/terrain.webp',
    () => {
      if (!disposed) {
        loaded = true;
        ready();
      }
    },
    undefined,
    () => {
      if (!disposed) fail();
    },
  );
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const clock = { value: 0 };
  const ground = new T.ShaderMaterial({
    transparent: true,
    uniforms: { land: { value: texture }, time: clock },
    vertexShader: `
      varying vec2 vUv; varying vec3 N; varying vec3 pos;
      void main(){
        vUv=uv; N=normal; pos=position;
        gl_Position=projectionMatrix * modelViewMatrix * vec4(position,1.);
      }`,
    fragmentShader: `
      uniform sampler2D land; uniform float time;
      varying vec2 vUv; varying vec3 N; varying vec3 pos;
      void main(){
        vec3 c=texture2D(land,vUv).rgb;
        vec3 n=normalize(N);
        float sun=max(dot(n,normalize(vec3(-.65,.8,-.36))),0.);
        c*=mix(vec3(.57,.64,.77),vec3(1.31,1.19,1.03),sun);
        float sea=smoothstep(.09,.28,c.b-c.r)*(1.-smoothstep(0.,6.,pos.y));
        float wave=sin(pos.x*.25+time)*sin(pos.z*1.8+time*.9);
        c+=sea*pow(max(0.,wave),6.)*.24;
        float d=distance(pos.xz,vec2(1025.,539.));
        c+=vec3(1.,.27,.035)*exp(-d*.043)*(.78+.16*sin(time*3.2));
        float haze=pow(vUv.y,4.)*.53+.045;
        c=mix(c,vec3(.89,.83,.66),haze);
        // Rolling mist drifts through the valleys below the snow line.
        float u=pos.x*.019+time*.09;
        float v=pos.z*.037+time*.056;
        float clouds=sin(u+sin(v))+cos(v*1.7+sin(u*1.4))+sin(u*3.+v*.6);
        c=mix(c,vec3(.91,.90,.79),smoothstep(.9,3.,clouds)*.25*(1.-smoothstep(5.,44.,pos.y)));
        float border=min(vUv.x,1.-vUv.x);
        float opacity=smoothstep(0.,.038,border)*smoothstep(0.,.14,vUv.y)*(1.-smoothstep(.855,1.,vUv.y));
        gl_FragColor=vec4(c,opacity);
      }`,
  });
  const surface = new T.Mesh(plane, ground);
  surface.renderOrder = -1;
  scene.add(surface);

  // One instanced forest. Each conifer has its own elevation, size and tint.
  let seed = 71;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const trees = new T.InstancedMesh(new T.ConeGeometry(1, 1, 7), new T.MeshLambertMaterial(), 4200);
  const dummy = new T.Object3D();
  let count = 0;
  for (const [x, z, rx, rz, num] of [
    [825, 215, 109, 145, 2800],
    [563, 436, 61, 35, 600],
    [649, 346, 48, 34, 410],
    [371, 161, 65, 16, 390],
  ]) {
    for (let i = 0; i < num; i++) {
      const theta = rand() * Math.PI * 2,
        r = Math.sqrt(rand()),
        size = 2 + rand() * 5;
      const a = x + rx * r * cos(theta),
        b = z + rz * r * sin(theta);
      dummy.position.set(a, height(a, b) + size * 0.36, b);
      dummy.scale.set(size * 0.35, size, size * 0.35);
      dummy.updateMatrix();
      trees.setMatrixAt(count, dummy.matrix);
      trees.setColorAt(
        count++,
        new T.Color().setHSL(
          x === 649 ? 0.101 : 0.21 + rand() * 0.08,
          0.65,
          0.07 + rand() * 0.115 + (x === 649 ? 0.25 : 0),
        ),
      );
    }
  }
  scene.add(trees, new T.HemisphereLight(0xffefcd, 0x7e92a7, 1.6));
  const sun = new T.DirectionalLight(0xffe0aa, 2.3);
  sun.position.set(-600, 520, -250);
  scene.add(sun);

  // Walled settlements with tapered towers, pitched roofs and a central keep.
  const stone = new T.MeshStandardMaterial({ color: 0xffeed2 });
  const roof = new T.MeshStandardMaterial({ color: 0x344857 });
  const basalt = new T.MeshStandardMaterial({ color: 0x282323 });
  const tower = new T.CylinderGeometry(0.79, 1, 1, 10),
    spire = new T.ConeGeometry(1.12, 1, 10);
  const trim = new T.MeshStandardMaterial({ color: 0xdcb66a, metalness: 0.48, roughness: 0.47 });
  const windows = new T.MeshBasicMaterial({ color: 0xffcd72 });
  const box = new T.BoxGeometry();
  const citadels = new T.Group();
  function build(
    shape: T.BufferGeometry,
    material: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    const mesh = new T.Mesh(shape, material);
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    citadels.add(mesh);
  }
  for (const name of [
    'Minas Tirith',
    'Rivendell',
    'Isengard',
    'Edoras',
    'Helm’s Deep',
    'Lake-town',
  ] as Place[]) {
    const center = position(name),
      dark = name === 'Isengard';
    for (let i = 0; i < 9; i++) {
      const theta = (i * Math.PI) / 4,
        r = i === 8 ? 0 : 11;
      const x = center.x + r * cos(theta),
        z = center.z + r * sin(theta);
      const size = i === 8 ? (dark ? 45 : 30) : 7 + rand() * 9,
        radius = i === 8 ? 4 : 2.4;
      const y = height(x, z) - 3;
      const body = new T.Mesh(tower, dark ? basalt : stone);
      body.scale.set(radius, size, radius);
      body.position.set(x, y + size / 2, z);
      const top = new T.Mesh(spire, dark ? basalt : roof);
      top.scale.set(radius, radius * 2.6, radius);
      top.position.set(x, y + size + radius * 1.3, z);
      citadels.add(body, top);
      for (const f of [0.42, 0.88, 1])
        build(tower, dark ? basalt : trim, x, y + size * f, z, radius * 1.09, 0.8, radius * 1.09);
      for (let level = 5; level < size - 2; level += 4) {
        for (const dx of [-0.42, 0.42])
          build(box, windows, x + dx * radius, y + level, z + 0.83 * radius, 0.44, 1.6, 0.36);
      }
      if (i < 8) {
        const wall = new T.Mesh(box, dark ? basalt : stone);
        wall.position.set(center.x + 10 * cos(theta + 0.393), y + 3, center.z + 10 * sin(theta + 0.393));
        wall.scale.set(1.8, 10, 8);
        wall.rotation.y = -theta - 0.393;
        citadels.add(wall);
      }
    }
  }

  // Batch repeated masonry into a single draw per geometry and material.
  const groups = new Map<string, T.Mesh[]>();
  for (const child of citadels.children) {
    const piece = child as T.Mesh<T.BufferGeometry, T.Material>;
    const key = piece.geometry.uuid + piece.material.uuid;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(piece);
  }
  for (const pieces of groups.values()) {
    const batch = new T.InstancedMesh(pieces[0].geometry, pieces[0].material, pieces.length);
    pieces.forEach((piece, i) => {
      piece.updateMatrix();
      batch.setMatrixAt(i, piece.matrix);
    });
    scene.add(batch);
  }
  // Glowing sparks rising over Orodruin.
  const sparks = new T.BufferGeometry();
  const dust = new T.BufferAttribute(new Float32Array(180 * 3), 3);
  sparks.setAttribute('position', dust);
  const particles = new T.Points(
    sparks,
    new T.PointsMaterial({
      color: 0xffb34a,
      size: 2,
      transparent: true,
      opacity: 0.9,
      blending: T.AdditiveBlending,
    }),
  );
  particles.frustumCulled = false;
  scene.add(particles);
  const route = new T.Group();
  scene.add(route);
  const gold = new T.MeshBasicMaterial({ color: 0xffea97, depthTest: false, transparent: true });
  const halo = new T.MeshBasicMaterial({
    color: 0xff9c21,
    depthTest: false,
    transparent: true,
    opacity: 0.36,
    blending: T.AdditiveBlending,
  });
  const orb = new T.Mesh(new T.SphereGeometry(5, 12, 8), gold);
  orb.renderOrder = 4;
  let path: T.CatmullRomCurve3 | null = null;
  const markers = pins.map((el) => ({ el, point: position(el.dataset.name as Place) }));
  function priority(el: HTMLButtonElement) {
    return (
      Number(el.dataset.focus === 'true') * 4 +
      Number(el.dataset.number === 'true') * 2 +
      Number(el.dataset.major === 'true')
    );
  }
  const start = { x: 595, z: 359, zoom: 1, tilt: 0.79 };
  const target = { ...start },
    current = { ...start, zoom: motion.matches ? 1 : 1.5, tilt: motion.matches ? 0.79 : 1.05 };
  let width = canvas.clientWidth || 1,
    screenHeight = canvas.clientHeight || 1,
    worldWidth = 1200;
  const observer = new ResizeObserver(() => {
    width = canvas.clientWidth;
    screenHeight = canvas.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
    renderer.setSize(width, screenHeight, false);
    invalidate();
  });
  observer.observe(canvas);
  let onscreen = true;
  const visibility = new IntersectionObserver(([e]) => {
    onscreen = e.isIntersecting;
  });
  visibility.observe(canvas);
  const projected = new T.Vector3();
  let frame = 0,
    last = 0,
    dirty = true;
  let orbit = 0,
    desiredOrbit = 0;
  function draw(now: number) {
    frame = requestAnimationFrame(draw);
    if (!loaded || !onscreen || document.hidden || now - last < 32) return;
    const k = motion.matches ? 1 : 1 - Math.exp(-Math.min(65, now - last) / 330);
    last = now;
    const t = motion.matches ? 0 : now * 0.001;
    clock.value = t;
    for (const key of ['x', 'z', 'zoom', 'tilt'] as const)
      current[key] += (target[key] - current[key]) * k;
    const { x, z, zoom } = current;
    // Keep the horizon within the frame on wide screens.
    const tilt = clamp(current.tilt + (width / screenHeight - 1.42) * 0.29, 0.45, 1.12);
    worldWidth = 1160 / zoom;
    const halfHeight = (worldWidth * screenHeight) / width / 2;
    camera.left = -worldWidth / 2;
    camera.right = worldWidth / 2;
    camera.top = halfHeight;
    camera.bottom = -halfHeight;
    orbit += (desiredOrbit - orbit) * k;
    const yaw = orbit + sin(t * 0.19) * 0.13 * clamp(zoom - 1, 0, 1);
    camera.position.set(
      x + 1800 * sin(tilt) * sin(yaw),
      1800 * cos(tilt),
      z + 1800 * sin(tilt) * cos(yaw),
    );
    camera.lookAt(x, 0, z);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    const labels: { x: number; y: number }[] = [];
    // Prioritise the current stop, then numbered stops over nearby landmarks.
    const ordered = markers.slice().sort((a, b) => priority(b.el) - priority(a.el));
    for (const { el, point } of ordered) {
      projected.copy(point).project(camera);
      el.style.transform =
        'translate(' +
        ((projected.x + 1) * width) / 2 +
        'px,' +
        ((1 - projected.y) * screenHeight) / 2 +
        'px)';
      el.hidden = Math.abs(projected.x) > 0.985 || Math.abs(projected.y) > 0.88;
      const px = ((projected.x + 1) * width) / 2,
        py = ((1 - projected.y) * screenHeight) / 2;
      const crowd = labels.some(
        (l) => Math.abs(l.x - px) < (width < 540 ? 72 : 95) && Math.abs(l.y - py) < 34,
      );
      if (!el.hidden && !crowd && el.dataset.major === 'true') labels.push({ x: px, y: py });
      if ((el.dataset.crowded === 'true') !== crowd) el.dataset.crowded = String(crowd);
      el.style.setProperty(
        '--offset',
        Math.max(0, 50 - ((projected.x + 1) * width) / 2) +
          Math.min(0, ((1 - projected.x) * width) / 2 - 50) +
          'px',
      );
    }
    for (let i = 0; i < dust.count; i++) {
      const a = (i * 0.394 + t * (0.18 + (i % 7) * 0.013)) % 1;
      dust.setXYZ(i, 1025 + 35 * a + sin(i * 14 + t) * a * 25, 74 + a * 81, 539 + cos(i * 13) * a * 21);
    }
    dust.needsUpdate = true;
    if (path) orb.position.copy(path.getPointAt((t * 0.09) % 1));
    renderer.render(scene, camera);
    if (motion.matches) {
      cancelAnimationFrame(frame);
      dirty = false;
    }
  }
  function invalidate() {
    if (!dirty) {
      dirty = true;
      frame = requestAnimationFrame(draw);
    }
  }
  motion.addEventListener('change', invalidate);
  frame = requestAnimationFrame(draw);
  function clearRoute() {
    for (const child of route.children)
      if (child instanceof T.Mesh && child !== orb) child.geometry.dispose();
    route.clear();
    path = null;
  }
  return {
    focus(stops: Place[], selected: Place | null) {
      desiredOrbit = 0;
      clearRoute();
      const points = stops.map(position);
      if (points.length > 1) {
        const samples: T.Vector3[] = [];
        for (let i = 1; i < points.length; i++) {
          const a = points[i - 1],
            b = points[i],
            n = Math.ceil(a.distanceTo(b) / 5);
          for (let j = 0; j < n; j++) {
            const p = a.clone().lerp(b, j / n);
            p.y = height(p.x, p.z) + 6 + sin((Math.PI * j) / n) * 11;
            samples.push(p);
          }
        }
        samples.push(points.at(-1)!);
        path = new T.CatmullRomCurve3(samples);
        for (const [r, material] of [
          [4, halo],
          [1.45, gold],
        ] as const) {
          const trail = new T.Mesh(new T.TubeGeometry(path, samples.length, r, 5, false), material);
          trail.renderOrder = r === 4 ? 2 : 3;
          route.add(trail);
        }
        route.add(orb);
      }
      Object.assign(target, start);
      if (points.length) {
        const bounds = new T.Box3().setFromPoints(points);
        const mid = bounds.getCenter(new T.Vector3()),
          span = bounds.getSize(new T.Vector3());
        target.zoom = clamp(
          1040 / Math.max(span.x + 190, (((span.z + 170) * width) / screenHeight) * 0.68),
          1,
          2,
        );
        target.x = mid.x;
        target.z = mid.z - 28;
      }
      if (selected) {
        const p = position(selected);
        target.x = p.x;
        target.z = p.z - p.y * 1.35;
        target.zoom = 2.6;
        target.tilt = 1.01;
        target.x = clamp(target.x, 218, 982);
        target.z = clamp(target.z, 150, 650);
      }
      invalidate();
    },
    zoom(factor: number) {
      target.zoom = clamp(target.zoom * factor, 1, 4);
      if (target.zoom === 1) {
        desiredOrbit = 0;
        Object.assign(target, start);
      }
      invalidate();
    },
    pan(dx: number, dy: number) {
      const edge = 520 / target.zoom;
      const side = (dx * worldWidth) / width,
        forward = (dy * worldWidth) / width / cos(current.tilt);
      target.x = clamp(target.x - side * cos(orbit) - forward * sin(orbit), edge, 1200 - edge);
      target.z = clamp(target.z - forward * cos(orbit) + side * sin(orbit), 80, 720);
      invalidate();
    },
    rotate() {
      desiredOrbit += Math.PI / 6;
      target.zoom = Math.max(1.8, target.zoom);
      invalidate();
    },
    reset() {
      desiredOrbit = 0;
      Object.assign(target, start);
      invalidate();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      visibility.disconnect();
      motion.removeEventListener('change', invalidate);
      desiredOrbit = 0;
      clearRoute();
      scene.traverse((obj) => {
        if (obj instanceof T.InstancedMesh) obj.dispose();
        if (obj instanceof T.Mesh || obj instanceof T.Points) {
          obj.geometry.dispose();
          obj.material.dispose();
        }
      });
      texture.dispose();
      gold.dispose();
      halo.dispose();
      orb.geometry.dispose();
      renderer.dispose();
    },
  };
}
