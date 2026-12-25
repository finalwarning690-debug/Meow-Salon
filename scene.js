import * as THREE from 'three';
import { WALL_COLORS } from './gameState.js';

function flatMat(color, roughness = 0.88, extra = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness: 0.03,
    flatShading: true,
    ...extra,
  });
}

export class CozyShopScene {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xfff1e2);
    this.scene.fog = new THREE.Fog(0xfff1e2, 16, 32);

    this.camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60);
    this.camPosCurrent = new THREE.Vector3(0, 6.2, 10.6);
    this.camLookCurrent = new THREE.Vector3(0.2, 1.0, -0.2);
    this.camPosTarget = this.camPosCurrent.clone();
    this.camLookTarget = this.camLookCurrent.clone();
    this.mode = 'overview'; // 'overview' | 'groom'
    this.pivotX = 0;
    this.pivotY = 0;

    // Key world anchors
    this.anchors = {
      customerEntry: new THREE.Vector3(-4.8, 0, -2.5),
      customerSpot: new THREE.Vector3(-1.85, 0, -1.65),
      groomTableTop: new THREE.Vector3(0.0, 1.24, 1.55),
      carrierSpot: new THREE.Vector3(-1.35, 1.26, -0.45),
    };

    // Upgradeable references
    this.wallMeshes = [];
    this.wallTrimMeshes = [];
    this.decorPlants = new THREE.Group();
    this.decorRug = null;
    this.penSlots = [];
    this.particles = [];
    this._particleGeo = new THREE.SphereGeometry(0.08, 6, 5);

    this._setupLights();
    this._buildRoom();
    this._buildCounter();
    this._buildGroomingTable();
    this._buildCatPens();
    this._buildDecor();

    this.resize();
  }

  _setupLights() {
    const hemi = new THREE.HemisphereLight(0xfffaf2, 0xe8c7b0, 1.05);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff2dc, 1.35);
    sun.position.set(5.5, 9.5, 6.5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 24;
    sun.shadow.camera.left = -7.5;
    sun.shadow.camera.right = 7.5;
    sun.shadow.camera.top = 7.5;
    sun.shadow.camera.bottom = -7.5;
    sun.shadow.bias = -0.0005;
    this.scene.add(sun);

    const rim = new THREE.DirectionalLight(0xd9efff, 0.42);
    rim.position.set(-6, 5, -4);
    this.scene.add(rim);
  }

  _buildRoom() {
    // Cozy warm wood floor
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(14, 0.4, 12),
      flatMat(0xe8c39e, 0.85)
    );
    floor.position.set(0, -0.2, 0.4);
    floor.receiveShadow = true;
    this.scene.add(floor);

    // Subtle plank stripes
    const plankMat = flatMat(0xdfb78e, 0.9);
    for (let i = -5; i <= 5; i++) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(13.8, 0.02, 0.08), plankMat);
      strip.position.set(0, 0.005, i * 0.95);
      strip.receiveShadow = true;
      this.scene.add(strip);
    }

    // Back wall
    const wallMat = flatMat(WALL_COLORS[0].hex, 0.92);
    const trimMat = flatMat(WALL_COLORS[0].top, 0.9);

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(14, 6.5, 0.4), wallMat);
    backWall.position.set(0, 3.05, -4.4);
    backWall.receiveShadow = true;
    this.scene.add(backWall);
    this.wallMeshes.push(backWall);

    // Side walls (left & right for cozy framing)
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 6.5, 11.5), wallMat);
    leftWall.position.set(-6.8, 3.05, 0.8);
    leftWall.receiveShadow = true;
    this.scene.add(leftWall);
    this.wallMeshes.push(leftWall);

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 6.5, 11.5), wallMat);
    rightWall.position.set(6.8, 3.05, 0.8);
    rightWall.receiveShadow = true;
    this.scene.add(rightWall);
    this.wallMeshes.push(rightWall);

    // Wainscoting / lower trim
    const backTrim = new THREE.Mesh(new THREE.BoxGeometry(13.8, 1.35, 0.46), trimMat);
    backTrim.position.set(0, 0.68, -4.36);
    backTrim.receiveShadow = true;
    this.scene.add(backTrim);
    this.wallTrimMeshes.push(backTrim);

    // Sunny window on back wall
    const windowFrame = new THREE.Group();
    windowFrame.position.set(0.3, 3.3, -4.16);
    const frameOuter = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.2, 0.16), flatMat(0xffffff));
    windowFrame.add(frameOuter);
    const skyPane = new THREE.Mesh(
      new THREE.PlaneGeometry(2.85, 1.85),
      new THREE.MeshBasicMaterial({ color: 0xbde8ff })
    );
    skyPane.position.z = 0.09;
    windowFrame.add(skyPane);
    const sunGlow = new THREE.Mesh(
      new THREE.CircleGeometry(0.35, 14),
      new THREE.MeshBasicMaterial({ color: 0xfff5b8 })
    );
    sunGlow.position.set(0.8, 0.42, 0.1);
    windowFrame.add(sunGlow);
    // Crossbars
    const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.95, 0.2), flatMat(0xffffff));
    windowFrame.add(vBar);
    const hBar = new THREE.Mesh(new THREE.BoxGeometry(2.95, 0.1, 0.2), flatMat(0xffffff));
    windowFrame.add(hBar);
    this.scene.add(windowFrame);

    // Cozy wall shelf above pens
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 0.55), flatMat(0xc99672));
    shelf.position.set(3.4, 2.85, -3.95);
    shelf.castShadow = true;
    this.scene.add(shelf);

    // Yarn balls & jars on shelf
    const jarColors = [0xf6a6b2, 0x9adbc5, 0xffe08a];
    jarColors.forEach((col, i) => {
      const yarn = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 7), flatMat(col));
      yarn.position.set(2.7 + i * 0.7, 3.12, -3.92);
      yarn.castShadow = true;
      this.scene.add(yarn);
    });

    // Cute hanging bunting banner
    const bannerColors = [0xffb694, 0xffe28a, 0xa8e0c9, 0xf4a8c0, 0xa8d8f0];
    for (let i = 0; i < 7; i++) {
      const flag = new THREE.Mesh(
        new THREE.ConeGeometry(0.24, 0.42, 3),
        flatMat(bannerColors[i % bannerColors.length])
      );
      flag.rotation.z = Math.PI;
      flag.position.set(-2.7 + i * 0.9, 4.75 + Math.abs(i - 3) * 0.06, -4.05);
      this.scene.add(flag);
    }

    // Shop doorway sign on left back wall
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.8, 0.18), flatMat(0xc89a7a));
    door.position.set(-4.3, 1.4, -4.16);
    this.scene.add(door);
    const doorGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(0.95, 1.15),
      new THREE.MeshBasicMaterial({ color: 0xdff4ff })
    );
    doorGlass.position.set(-4.3, 2.0, -4.05);
    this.scene.add(doorGlass);
  }

  _buildCounter() {
    const group = new THREE.Group();
    group.position.set(-1.95, 0, -0.35);

    const base = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.1, 1.05), flatMat(0xf5d6bd));
    base.position.y = 0.55;
    base.castShadow = true;
    base.receiveShadow = true;
    group.add(base);

    const top = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.14, 1.25), flatMat(0xffffff));
    top.position.y = 1.14;
    top.castShadow = true;
    top.receiveShadow = true;
    group.add(top);

    // Cute pastel register
    const regBase = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.34, 0.48), flatMat(0xa8e0c9));
    regBase.position.set(-0.75, 1.38, -0.05);
    regBase.castShadow = true;
    group.add(regBase);
    const regScreen = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.08), flatMat(0x526b62));
    regScreen.position.set(-0.75, 1.66, -0.18);
    group.add(regScreen);

    // Service bell
    const bell = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.5),
      flatMat(0xffd369, 0.3)
    );
    bell.position.set(0.95, 1.21, 0.22);
    group.add(bell);

    this.scene.add(group);
  }

  _buildGroomingTable() {
    const group = new THREE.Group();
    group.position.set(0.0, 0, 1.55);

    // Legs
    const legMat = flatMat(0xffffff, 0.7);
    const legPos = [
      [-0.95, 0.55, -0.58],
      [0.95, 0.55, -0.58],
      [-0.95, 0.55, 0.58],
      [0.95, 0.55, 0.58],
    ];
    legPos.forEach(([x, y, z]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.06, 1.1, 7), legMat);
      leg.position.set(x, y, z);
      leg.castShadow = true;
      group.add(leg);
    });

    // Rounded pastel tabletop
    const top = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.16, 1.55), flatMat(0xfff5eb));
    top.position.y = 1.12;
    top.castShadow = true;
    top.receiveShadow = true;
    group.add(top);

    // Soft mint grooming mat
    const mat = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.05, 1.2), flatMat(0xb5e8d5));
    mat.position.y = 1.21;
    mat.receiveShadow = true;
    group.add(mat);

    // Cute side towel stack
    const towel = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.55), flatMat(0xffc9b5));
    towel.position.set(-0.92, 1.27, -0.35);
    towel.rotation.y = 0.2;
    group.add(towel);

    this.scene.add(group);
  }

  _buildCatPens() {
    const slotPositions = [
      new THREE.Vector3(2.55, 0, -0.85),
      new THREE.Vector3(2.55, 0, 0.85),
      new THREE.Vector3(2.55, 0, 2.55),
      new THREE.Vector3(4.15, 0, 0.0), // 4th unlockable pen!
    ];
    const cushionColors = [0xffc7c7, 0xffe4a1, 0xbde6d5, 0xd4c6f5];

    slotPositions.forEach((pos, idx) => {
      const pen = new THREE.Group();
      pen.position.copy(pos);

      // Low cozy basket rim
      const rim = new THREE.Mesh(
        new THREE.CylinderGeometry(0.76, 0.82, 0.34, 12),
        flatMat(0xdca87e)
      );
      rim.position.y = 0.17;
      rim.castShadow = true;
      rim.receiveShadow = true;
      pen.add(rim);

      // Plush cushion
      const cushion = new THREE.Mesh(
        new THREE.CylinderGeometry(0.64, 0.68, 0.22, 12),
        flatMat(cushionColors[idx % cushionColors.length])
      );
      cushion.position.y = 0.28;
      cushion.receiveShadow = true;
      pen.add(cushion);

      // Selection ring (shown glowing when it matches adoption customer!)
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.88, 0.055, 8, 24),
        new THREE.MeshBasicMaterial({ color: 0xffd166 })
      );
      ring.rotation.x = Math.PI * 0.5;
      ring.position.y = 0.06;
      ring.visible = false;
      pen.add(ring);

      pen.visible = idx < 3;
      this.scene.add(pen);

      this.penSlots.push({
        index: idx,
        group: pen,
        ring,
        cat: null,
        breedId: null,
        respawnTimer: 0,
        catAnchor: new THREE.Vector3(pos.x, 0.36, pos.z),
        unlocked: idx < 3,
      });
    });
  }

  _buildDecor() {
    // Cozy Plants upgrade group
    const plantSpots = [
      new THREE.Vector3(-4.2, 0, 1.5),
      new THREE.Vector3(0.45, 0, -3.45),
      new THREE.Vector3(4.35, 0, -2.85),
    ];
    plantSpots.forEach((pos) => {
      const plant = new THREE.Group();
      plant.position.copy(pos);

      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.44, 8), flatMat(0xd98a6c));
      pot.position.y = 0.22;
      pot.castShadow = true;
      plant.add(pot);

      const foliage1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36, 0), flatMat(0x74b88e));
      foliage1.position.set(0, 0.68, 0);
      foliage1.castShadow = true;
      plant.add(foliage1);

      const foliage2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), flatMat(0x95d4a8));
      foliage2.position.set(0.18, 0.92, 0.08);
      foliage2.castShadow = true;
      plant.add(foliage2);

      this.decorPlants.add(plant);
    });
    this.decorPlants.visible = false;
    this.scene.add(this.decorPlants);

    // Pastel woven rug upgrade
    const rugGroup = new THREE.Group();
    const rugOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(2.35, 2.35, 0.035, 24),
      flatMat(0xf8cad4, 0.98)
    );
    rugOuter.position.set(0.2, 0.02, 1.0);
    rugOuter.receiveShadow = true;
    rugGroup.add(rugOuter);

    const rugInner = new THREE.Mesh(
      new THREE.CylinderGeometry(1.75, 1.75, 0.04, 24),
      flatMat(0xfff1dc, 0.98)
    );
    rugInner.position.set(0.2, 0.022, 1.0);
    rugInner.receiveShadow = true;
    rugGroup.add(rugInner);

    rugGroup.visible = false;
    this.decorRug = rugGroup;
    this.scene.add(rugGroup);
  }

  applyUpgrades(upgrades) {
    // Wall theme color
    const theme = WALL_COLORS[(upgrades.wallColor || 0) % WALL_COLORS.length];
    this.wallMeshes.forEach((m) => m.material.color.setHex(theme.hex));
    this.wallTrimMeshes.forEach((m) => m.material.color.setHex(theme.top));

    // Decor visibility
    this.decorPlants.visible = (upgrades.decorPlant || 0) > 0;
    this.decorRug.visible = (upgrades.decorRug || 0) > 0;

    // 4th cat pen
    const extraUnlocked = (upgrades.extraPen || 0) > 0;
    if (this.penSlots[3]) {
      this.penSlots[3].unlocked = extraUnlocked;
      this.penSlots[3].group.visible = extraUnlocked;
    }
  }

  setCameraMode(mode) {
    this.mode = mode;
    this._updateCameraTargets();
  }

  setCameraPivot(nx, ny) {
    this.pivotX = nx;
    this.pivotY = ny;
  }

  _updateCameraTargets() {
    const aspect = this.camera.aspect;
    const isPortrait = aspect < 0.9;

    if (this.mode === 'groom') {
      if (isPortrait) {
        this.camPosTarget.set(0.0, 3.85, 5.95);
        this.camLookTarget.set(0.0, 1.82, 1.5);
      } else {
        this.camPosTarget.set(0.0, 3.35, 4.95);
        this.camLookTarget.set(0.0, 1.78, 1.55);
      }
    } else {
      if (isPortrait) {
        this.camPosTarget.set(0.55, 7.6, 12.8);
        this.camLookTarget.set(0.45, 0.85, 0.35);
      } else {
        this.camPosTarget.set(0.4, 5.75, 9.6);
        this.camLookTarget.set(0.4, 0.95, 0.15);
      }
    }
  }

  resize() {
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.camera.aspect = Math.max(0.4, w / Math.max(1, h));
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    this._updateCameraTargets();
  }

  spawnParticles(worldPos, colorHex, count = 8, speed = 1.6, scale = 1.0) {
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.95,
      });
      const mesh = new THREE.Mesh(this._particleGeo, mat);
      mesh.position.copy(worldPos);
      mesh.scale.setScalar((0.7 + Math.random() * 0.7) * scale);
      const angle = Math.random() * Math.PI * 2;
      const spread = 0.4 + Math.random() * 0.9;
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        vel: new THREE.Vector3(
          Math.cos(angle) * speed * spread,
          (0.8 + Math.random() * 1.1) * speed,
          Math.sin(angle) * speed * spread
        ),
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
      });
    }
  }

  update(dt, time) {
    // Gentle camera lerp + subtle pointer pivot in overview mode
    const px = this.mode === 'overview' ? this.pivotX * 0.32 : this.pivotX * 0.08;
    const py = this.mode === 'overview' ? this.pivotY * 0.18 : 0;

    const desiredPos = this.camPosTarget.clone().add(new THREE.Vector3(px, py, 0));
    const lerpSpeed = 1 - Math.exp(-dt * 4.5);
    this.camPosCurrent.lerp(desiredPos, lerpSpeed);
    this.camLookCurrent.lerp(this.camLookTarget, lerpSpeed);

    this.camera.position.copy(this.camPosCurrent);
    this.camera.lookAt(this.camLookCurrent);

    // Pulse highlighted pen rings
    this.penSlots.forEach((slot) => {
      if (slot.ring.visible) {
        const s = 1 + Math.sin(time * 6) * 0.06;
        slot.ring.scale.set(s, s, 1);
      }
    });

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        p.mesh.material.dispose();
        this.particles.splice(i, 1);
        continue;
      }
      p.vel.y -= 2.8 * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      const t = p.life / p.maxLife;
      p.mesh.material.opacity = Math.max(0, t);
      p.mesh.scale.multiplyScalar(0.985);
    }
  }

  projectToScreen(worldPos) {
    const v = worldPos.clone().project(this.camera);
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    return {
      x: (v.x * 0.5 + 0.5) * w,
      y: (-v.y * 0.5 + 0.5) * h,
      visible: v.z < 1,
    };
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }
}
