import * as THREE from 'three';

function flatMat(color, roughness = 0.85, extra = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness: 0.04,
    flatShading: true,
    ...extra,
  });
}

function setShadow(obj, cast = true, receive = true) {
  obj.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = cast;
      child.receiveShadow = receive;
    }
  });
  return obj;
}

/**
 * Stylized low-poly procedural Cat with idle breathing, blinking, tail wag,
 * happy/grumpy poses, and optional groomable overlays (dirt, pests, watery eyes).
 */
export function createCatModel(breed, options = {}) {
  const root = new THREE.Group();
  root.userData.breedId = breed.id;

  const primary = flatMat(breed.primary);
  const secondary = flatMat(breed.secondary);
  const bellyMat = flatMat(breed.belly);
  const earInnerMat = flatMat(breed.earInner);
  const noseMat = flatMat(0xf08c99, 0.7);
  const eyeMat = flatMat(breed.eye, 0.25);
  const pupilMat = flatMat(0x231f20, 0.2);
  const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const squintMat = flatMat(0x402d26, 0.7);

  // Body pivot for breathing animation
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const bodyScale = breed.fluffy ? 1.08 : 1.0;
  const bodyGeo = new THREE.SphereGeometry(0.46, 10, 8);
  const body = new THREE.Mesh(bodyGeo, primary);
  body.scale.set(0.92 * bodyScale, 0.82 * bodyScale, 1.18 * bodyScale);
  body.position.set(0, 0.42, 0);
  bodyGroup.add(body);

  // Soft chest/belly patch
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 7), bellyMat);
  belly.scale.set(0.85, 0.72, 0.88);
  belly.position.set(0, 0.36, 0.22);
  bodyGroup.add(belly);

  // Coat markings by breed
  if (breed.id === 'orange') {
    for (let i = -1; i <= 1; i++) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.1), secondary);
      stripe.position.set(0, 0.74 - Math.abs(i) * 0.04, i * 0.2 - 0.04);
      stripe.rotation.x = i * 0.15;
      bodyGroup.add(stripe);
    }
  } else if (breed.id === 'calico') {
    const darkPatchMat = flatMat(breed.patchDark);
    const patch1 = new THREE.Mesh(new THREE.SphereGeometry(0.22, 7, 6), secondary);
    patch1.scale.set(0.8, 0.55, 1.0);
    patch1.position.set(0.26, 0.62, -0.05);
    bodyGroup.add(patch1);
    const patch2 = new THREE.Mesh(new THREE.SphereGeometry(0.2, 7, 6), darkPatchMat);
    patch2.scale.set(0.75, 0.5, 0.9);
    patch2.position.set(-0.24, 0.56, 0.1);
    bodyGroup.add(patch2);
  } else if (breed.id === 'tuxedo') {
    const bib = new THREE.Mesh(new THREE.SphereGeometry(0.23, 8, 6), bellyMat);
    bib.position.set(0, 0.45, 0.38);
    bib.scale.set(0.88, 0.78, 0.65);
    bodyGroup.add(bib);
  }

  // Paws (tucked cozy loaf/seated style)
  const pawPositions = [
    [-0.22, 0.12, 0.32],
    [0.22, 0.12, 0.32],
    [-0.25, 0.12, -0.26],
    [0.25, 0.12, -0.26],
  ];
  const pawMat = breed.id === 'tuxedo' ? bellyMat : primary;
  pawPositions.forEach(([x, y, z]) => {
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.13, 7, 6), pawMat);
    paw.scale.set(0.95, 0.72, 1.25);
    paw.position.set(x, y, z);
    bodyGroup.add(paw);
  });

  // Head
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.78, 0.4);
  bodyGroup.add(headGroup);

  const headGeo = new THREE.SphereGeometry(0.36, 10, 9);
  const head = new THREE.Mesh(headGeo, primary);
  head.scale.set(1.12 * bodyScale, 0.94, 0.95);
  headGroup.add(head);

  // Fluffy cheek tufts for white cat
  if (breed.fluffy) {
    [-1, 1].forEach((side) => {
      const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.17, 7, 6), primary);
      tuft.position.set(side * 0.34, -0.05, 0.04);
      headGroup.add(tuft);
    });
  }

  // Muzzle
  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.14, 7, 6), bellyMat);
  muzzle.scale.set(1.15, 0.72, 0.7);
  muzzle.position.set(0, -0.08, 0.28);
  headGroup.add(muzzle);

  // Nose
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.07, 4), noseMat);
  nose.rotation.x = Math.PI * 0.55;
  nose.position.set(0, -0.04, 0.38);
  headGroup.add(nose);

  // Ears
  [-1, 1].forEach((side) => {
    const ear = new THREE.Group();
    ear.position.set(side * 0.22, 0.28, 0.02);
    ear.rotation.z = -side * 0.24;
    ear.rotation.x = 0.08;

    const outerMat = breed.id === 'calico' && side === 1 ? secondary : primary;
    const outer = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.26, 4), outerMat);
    outer.position.y = 0.08;
    ear.add(outer);

    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.16, 4), earInnerMat);
    inner.position.set(0, 0.06, 0.04);
    ear.add(inner);

    headGroup.add(ear);
  });

  // Eyes (normal + blink/squint + watery tear drops)
  const eyesOpen = [];
  const eyesSquint = [];
  const eyeDrops = [];

  [-1, 1].forEach((side) => {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(side * 0.15, 0.05, 0.3);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.078, 8, 7), eyeMat);
    iris.scale.set(1, 1.05, 0.55);
    eyeGroup.add(iris);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.044, 6, 5), pupilMat);
    pupil.position.z = 0.032;
    eyeGroup.add(pupil);

    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.018, 5, 5), glintMat);
    glint.position.set(0.02, 0.024, 0.052);
    eyeGroup.add(glint);

    headGroup.add(eyeGroup);
    eyesOpen.push(eyeGroup);

    // Squinty / blinking line
    const squint = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.026, 0.04), squintMat);
    squint.position.set(side * 0.15, 0.04, 0.32);
    squint.rotation.z = side * 0.22;
    squint.visible = false;
    headGroup.add(squint);
    eyesSquint.push(squint);

    // Watery tear sparkle for grooming step 2
    const tearMat = new THREE.MeshStandardMaterial({
      color: 0x7fd8ff,
      roughness: 0.1,
      transparent: true,
      opacity: 0.9,
      emissive: 0x3aa8dd,
      emissiveIntensity: 0.3,
    });
    const tear = new THREE.Mesh(new THREE.SphereGeometry(0.042, 6, 6), tearMat);
    tear.scale.set(0.85, 1.25, 0.85);
    tear.position.set(side * 0.18, -0.04, 0.34);
    tear.visible = false;
    headGroup.add(tear);
    eyeDrops.push(tear);
  });

  // Tail
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.44, -0.46);
  bodyGroup.add(tailPivot);

  const tailSeg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.42, 6), primary);
  tailSeg1.position.set(0, 0.16, -0.14);
  tailSeg1.rotation.x = -0.7;
  tailPivot.add(tailSeg1);

  const tailTipMat = breed.id === 'tuxedo' ? bellyMat : secondary;
  const tailSeg2 = new THREE.Mesh(new THREE.SphereGeometry(0.085, 7, 6), tailTipMat);
  tailSeg2.position.set(0, 0.36, -0.28);
  tailPivot.add(tailSeg2);

  // Subtle hitbox helper for easy tapping/raycasting
  const hitBox = new THREE.Mesh(
    new THREE.SphereGeometry(0.75, 8, 6),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitBox.position.set(0, 0.56, 0.1);
  hitBox.userData.catRoot = root;
  root.add(hitBox);

  // State for animations
  const state = {
    bodyGroup,
    headGroup,
    tailPivot,
    eyesOpen,
    eyesSquint,
    eyeDrops,
    mood: options.mood || 'neutral', // 'happy' | 'grumpy' | 'watery' | 'neutral'
    phase: Math.random() * Math.PI * 2,
    blinkTimer: 1.5 + Math.random() * 2.5,
    isBlinking: false,
    dirtPatches: [],
    pests: [],
    eyeTarget: new THREE.Vector3(0, 0.85, 0.7),
  };

  root.userData.catState = state;
  root.userData.hitBox = hitBox;
  setShadow(root, true, true);

  return root;
}

/**
 * Adds groomable mud patches and buzzing flies onto a cat model.
 */
export function attachGroomingMess(catRoot, dirtCount = 5, pestCount = 4) {
  const st = catRoot.userData.catState;
  clearGroomingMess(catRoot);

  st.mood = 'grumpy';
  st.eyeDrops.forEach((d) => {
    d.visible = true;
  });

  // Dirt / mud patches placed around torso and cheeks
  const dirtSpots = [
    new THREE.Vector3(0.32, 0.56, 0.08),
    new THREE.Vector3(-0.31, 0.55, 0.14),
    new THREE.Vector3(0.05, 0.74, -0.18),
    new THREE.Vector3(-0.22, 0.72, -0.05),
    new THREE.Vector3(0.2, 0.42, 0.34),
    new THREE.Vector3(-0.18, 0.9, 0.52),
  ];

  const mudColors = [0x7d5536, 0x6b472d, 0x8a6140];
  for (let i = 0; i < Math.min(dirtCount, dirtSpots.length); i++) {
    const mat = flatMat(mudColors[i % mudColors.length], 0.95);
    const patch = new THREE.Mesh(new THREE.SphereGeometry(0.16, 7, 6), mat);
    patch.scale.set(1.15, 0.42, 1.0);
    patch.position.copy(dirtSpots[i]);
    patch.lookAt(0, 0.45, 0.05);
    patch.userData.progress = 0; // 0 = dirty, 1 = clean
    patch.userData.baseScale = patch.scale.clone();
    patch.castShadow = false;
    catRoot.add(patch);
    st.dirtPatches.push(patch);
  }

  // Buzzing flies / pests orbiting the cat
  const flyMat = flatMat(0x2a2626, 0.6);
  const wingMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.75,
    side: THREE.DoubleSide,
  });

  for (let i = 0; i < pestCount; i++) {
    const fly = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.058, 6, 5), flyMat);
    fly.add(body);

    const w1 = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.06), wingMat);
    w1.position.set(0.05, 0.04, 0);
    w1.rotation.x = Math.PI * 0.3;
    fly.add(w1);

    const w2 = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.06), wingMat);
    w2.position.set(-0.05, 0.04, 0);
    w2.rotation.x = Math.PI * 0.3;
    fly.add(w2);

    const angle = (i / pestCount) * Math.PI * 2;
    fly.userData = {
      alive: true,
      angle,
      radius: 0.68 + (i % 2) * 0.16,
      height: 0.85 + (i % 3) * 0.22,
      speed: 2.0 + (i % 2) * 0.6,
      wings: [w1, w2],
    };
    catRoot.add(fly);
    st.pests.push(fly);
  }
}

export function clearGroomingMess(catRoot) {
  const st = catRoot.userData.catState;
  st.dirtPatches.forEach((p) => catRoot.remove(p));
  st.pests.forEach((f) => catRoot.remove(f));
  st.dirtPatches = [];
  st.pests = [];
  st.eyeDrops.forEach((d) => {
    d.visible = false;
  });
}

/**
 * Updates cat breathing, blinking, tail wag, mood pose, and orbiting flies.
 */
export function updateCatAnimation(catRoot, dt, time) {
  const st = catRoot.userData.catState;
  if (!st) return;

  const breath = Math.sin(time * 2.8 + st.phase);
  st.bodyGroup.scale.y = 1 + breath * 0.032;
  st.bodyGroup.scale.x = 1 - breath * 0.014;

  // Tail wag faster when happy
  const wagSpeed = st.mood === 'happy' ? 8.5 : st.mood === 'grumpy' ? 1.8 : 3.2;
  const wagAmp = st.mood === 'happy' ? 0.45 : 0.22;
  st.tailPivot.rotation.z = Math.sin(time * wagSpeed + st.phase) * wagAmp;

  // Head tilt & mood pose
  if (st.mood === 'happy') {
    st.headGroup.rotation.z = Math.sin(time * 2.6 + st.phase) * 0.12;
    st.headGroup.rotation.x = -0.06 + Math.sin(time * 5.2 + st.phase) * 0.04;
  } else if (st.mood === 'grumpy') {
    st.headGroup.rotation.z = Math.sin(time * 1.4 + st.phase) * 0.04;
    st.headGroup.rotation.x = 0.12;
  } else {
    st.headGroup.rotation.z = Math.sin(time * 1.3 + st.phase) * 0.06;
    st.headGroup.rotation.x = Math.sin(time * 1.7 + st.phase) * 0.03;
  }

  // Blinking logic
  st.blinkTimer -= dt;
  if (st.blinkTimer <= 0) {
    if (st.isBlinking) {
      st.isBlinking = false;
      st.blinkTimer = 2.2 + Math.random() * 2.8;
    } else {
      st.isBlinking = true;
      st.blinkTimer = 0.14;
    }
  }

  const forceSquint = st.mood === 'grumpy' || st.mood === 'watery';
  const showSquint = st.isBlinking || forceSquint;
  st.eyesOpen.forEach((e) => {
    e.visible = !showSquint;
  });
  st.eyesSquint.forEach((s) => {
    s.visible = showSquint;
  });

  // Watery tear pulse
  if (st.eyeDrops[0]?.visible) {
    const pulse = 1 + Math.sin(time * 5.0) * 0.15;
    st.eyeDrops.forEach((d) => d.scale.set(0.85 * pulse, 1.25 * pulse, 0.85 * pulse));
  }

  // Animate alive flies
  st.pests.forEach((fly) => {
    if (!fly.userData.alive) return;
    fly.userData.angle += dt * fly.userData.speed;
    const a = fly.userData.angle;
    fly.position.set(
      Math.cos(a) * fly.userData.radius,
      fly.userData.height + Math.sin(time * 6 + a) * 0.08,
      Math.sin(a) * fly.userData.radius + 0.12
    );
    fly.rotation.y = -a;
    const flap = Math.sin(time * 42) * 0.7;
    fly.userData.wings[0].rotation.z = flap;
    fly.userData.wings[1].rotation.z = -flap;
  });
}

/**
 * Stylized low-poly NPC Customer (Granny, Kid, Office Worker, Chef).
 */
export function createCustomerModel(archetype) {
  const root = new THREE.Group();
  const s = archetype.scale || 1.0;

  const skinMat = flatMat(archetype.skin);
  const outfitMat = flatMat(archetype.outfit);
  const accentMat = flatMat(archetype.accent);
  const hairMat = flatMat(archetype.hair);
  const eyeMat = flatMat(0x2a1f1b, 0.3);
  const shoeMat = flatMat(0x523b31);

  const body = new THREE.Group();
  body.scale.setScalar(s);
  root.add(body);

  // Legs
  [-0.14, 0.14].forEach((x) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.45, 7), shoeMat);
    leg.position.set(x, 0.24, 0);
    body.add(leg);
  });

  // Torso / outfit
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.72, 8), outfitMat);
  torso.position.set(0, 0.78, 0);
  body.add(torso);

  // Distinct outfit accent
  if (archetype.id === 'office') {
    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.36, 0.05), accentMat);
    tie.position.set(0, 0.85, 0.29);
    body.add(tie);
  } else if (archetype.id === 'chef') {
    const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.05, 6, 10), accentMat);
    scarf.rotation.x = Math.PI * 0.5;
    scarf.position.set(0, 1.11, 0);
    body.add(scarf);
  } else if (archetype.id === 'granny') {
    const shawl = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.075, 6, 10), accentMat);
    shawl.rotation.x = Math.PI * 0.5;
    shawl.position.set(0, 1.04, 0);
    body.add(shawl);
  } else if (archetype.id === 'kid') {
    const bib = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.05), accentMat);
    bib.position.set(0, 0.9, 0.28);
    body.add(bib);
  }

  // Arms
  [-0.36, 0.36].forEach((x) => {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.068, 0.48, 6), outfitMat);
    arm.position.set(x, 0.82, 0.04);
    arm.rotation.z = x > 0 ? -0.22 : 0.22;
    body.add(arm);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.075, 6, 6), skinMat);
    hand.position.set(x * 1.14, 0.58, 0.05);
    body.add(hand);
  });

  // Head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.29, 10, 8), skinMat);
  head.position.set(0, 1.38, 0);
  body.add(head);

  // Eyes
  [-0.1, 0.1].forEach((x) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.036, 6, 5), eyeMat);
    eye.position.set(x, 1.4, 0.255);
    body.add(eye);
  });

  // Cheeks
  const blushMat = flatMat(0xf5a3a9, 0.9);
  [-0.15, 0.15].forEach((x) => {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.045, 5, 5), blushMat);
    cheek.scale.set(1, 0.6, 0.5);
    cheek.position.set(x, 1.33, 0.24);
    body.add(cheek);
  });

  // Hair / Hat per archetype
  if (archetype.id === 'granny') {
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 7, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat);
    hair.position.set(0, 1.41, -0.02);
    body.add(hair);
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.14, 7, 6), hairMat);
    bun.position.set(0, 1.67, -0.14);
    body.add(bun);
  } else if (archetype.id === 'chef') {
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.27, 0.16, 10), flatMat(0xffffff));
    brim.position.set(0, 1.66, 0);
    body.add(brim);
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.28, 9, 7), flatMat(0xffffff));
    puff.scale.set(1.05, 0.72, 1.05);
    puff.position.set(0, 1.82, 0);
    body.add(puff);
  } else if (archetype.id === 'kid') {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.305, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.5), accentMat);
    cap.position.set(0, 1.43, 0);
    body.add(cap);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.22), accentMat);
    visor.position.set(0, 1.48, 0.26);
    body.add(visor);
  } else {
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.305, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
    hair.position.set(0, 1.42, -0.02);
    body.add(hair);
  }

  root.userData.body = body;
  root.userData.walkPhase = 0;
  setShadow(root, true, true);
  return root;
}

/**
 * Procedural 3D Grooming Tools (follow pointer over the grooming table).
 */
export function createToolModels() {
  const spray = new THREE.Group();
  const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.34, 8), flatMat(0x74d1b4));
  bottle.position.y = 0.06;
  spray.add(bottle);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.08, 0.1, 8), flatMat(0xffffff));
  neck.position.y = 0.26;
  spray.add(neck);
  const nozzle = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.08), flatMat(0xff9c7c));
  nozzle.position.set(0.05, 0.31, 0);
  spray.add(nozzle);
  spray.rotation.z = 0.35;
  spray.visible = false;

  const dropper = new THREE.Group();
  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.022, 0.3, 8),
    new THREE.MeshStandardMaterial({ color: 0xbdeeff, roughness: 0.15, transparent: true, opacity: 0.88 })
  );
  glass.position.y = 0.02;
  dropper.add(glass);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 7), flatMat(0x5bb8e8));
  bulb.scale.set(0.95, 1.25, 0.95);
  bulb.position.y = 0.21;
  dropper.add(bulb);
  dropper.rotation.z = 0.45;
  dropper.visible = false;

  const brush = new THREE.Group();
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.08, 0.14), flatMat(0xf7b28a));
  head.position.y = 0.14;
  brush.add(head);
  const bristles = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.07, 0.12), flatMat(0xfff1dc));
  bristles.position.y = 0.07;
  brush.add(bristles);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.26, 7), flatMat(0xef8568));
  handle.rotation.z = Math.PI * 0.5;
  handle.position.set(-0.22, 0.14, 0);
  brush.add(handle);
  brush.visible = false;

  const carrier = new THREE.Group();
  const cBody = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.5, 0.58), flatMat(0x88cbe6));
  cBody.position.y = 0.25;
  carrier.add(cBody);
  const cRoof = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.12, 0.62), flatMat(0xf7c59f));
  cRoof.position.y = 0.52;
  carrier.add(cRoof);
  const cDoor = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.34, 0.36), flatMat(0x4a5568));
  cDoor.position.set(0.39, 0.24, 0);
  carrier.add(cDoor);
  const cHandle = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.025, 6, 10, Math.PI), flatMat(0x523b31));
  cHandle.position.y = 0.58;
  carrier.add(cHandle);
  carrier.visible = false;

  return { spray, dropper, brush, carrier };
}
