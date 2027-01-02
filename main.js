(function initApp() {
  const statusEl = document.getElementById('status');
  const gamepadStatusEl = document.getElementById('gamepad-status');
  const bossNameEl = document.getElementById('boss-name');
  const bossHpBar = document.getElementById('boss-hp-bar');
  const bossAlertEl = document.getElementById('boss-alert');
  const stageButtons = {};
  for (let i = 1; i <= 16; i++) {
    stageButtons[i] = document.getElementById(`btn-stage-${i}`);
  }

  // 1. シーン・カメラ・レンダラー
  const scene = new THREE.Scene();
  const fogColor = 0xd8d3c8;
  scene.background = new THREE.Color(fogColor);
  scene.fog = new THREE.FogExp2(fogColor, 0.0038);

  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1800);
  camera.position.set(0, 5, 22);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  document.body.appendChild(renderer.domElement);

  // 2. ライティング
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8d8577, 0.75));
  const dirLight = new THREE.DirectionalLight(0xfff5e4, 2.5);
  dirLight.position.set(80, 160, -60);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.set(2048, 2048);
  const d = 160;
  dirLight.shadow.camera.left = -d;
  dirLight.shadow.camera.right = d;
  dirLight.shadow.camera.top = d;
  dirLight.shadow.camera.bottom = -d;
  dirLight.shadow.camera.far = 450;
  scene.add(dirLight);

  // 共通マテリアル
  const mats = {
    stone: new THREE.MeshStandardMaterial({ color: 0x5c5852, roughness: 0.85 }),
    fur: new THREE.MeshStandardMaterial({ color: 0x264d32, roughness: 1.0 }),
    birdWing: new THREE.MeshStandardMaterial({ color: 0x3b4d44, roughness: 0.9 }),
    owlFeather: new THREE.MeshStandardMaterial({ color: 0x6b5c4d, roughness: 0.95 }),
    beak: new THREE.MeshStandardMaterial({ color: 0x8c7b5c, roughness: 0.7 }),
    snakeScale: new THREE.MeshStandardMaterial({ color: 0x4f5649, roughness: 0.8 }),
    crocScale: new THREE.MeshStandardMaterial({ color: 0x3c4a38, roughness: 0.82 }),
    giraffeBody: new THREE.MeshStandardMaterial({ color: 0x9b7e4f, roughness: 0.88 }),
    giraffeSpot: new THREE.MeshStandardMaterial({ color: 0x5a4228, roughness: 0.9 }),
    sharkSkin: new THREE.MeshStandardMaterial({ color: 0x465b6b, roughness: 0.5, metalness: 0.15 }),
    sharkBelly: new THREE.MeshStandardMaterial({ color: 0xc8d2d8, roughness: 0.65 }),
    frogSkin: new THREE.MeshStandardMaterial({ color: 0x3b6e3c, roughness: 0.55 }),
    frogBelly: new THREE.MeshStandardMaterial({ color: 0x9bb37a, roughness: 0.7 }),
    boarFur: new THREE.MeshStandardMaterial({ color: 0x4a3b31, roughness: 0.95 }),
    tusk: new THREE.MeshStandardMaterial({ color: 0xe6dec8, roughness: 0.5 }),
    elephantSkin: new THREE.MeshStandardMaterial({ color: 0x6c6a66, roughness: 0.88 }),
    wormSkin: new THREE.MeshStandardMaterial({ color: 0xa96f66, roughness: 0.65 }),
    wormBand: new THREE.MeshStandardMaterial({ color: 0xc99c8e, roughness: 0.6 }),
    minotaurFur: new THREE.MeshStandardMaterial({ color: 0x4b3326, roughness: 0.92 }),
    cerberusFur: new THREE.MeshStandardMaterial({ color: 0x262328, roughness: 0.95 }),
    foxFur: new THREE.MeshStandardMaterial({ color: 0xe6d7b8, roughness: 0.85 }),
    foxTip: new THREE.MeshStandardMaterial({ color: 0xb83b2b, roughness: 0.8 }),
    dragonScale: new THREE.MeshStandardMaterial({ color: 0x232d2b, roughness: 0.72, metalness: 0.2 }),
    dragonWing: new THREE.MeshStandardMaterial({ color: 0x3b2630, roughness: 0.85 }),
    obsidianGround: new THREE.MeshStandardMaterial({ color: 0x3a373d, roughness: 0.92 }),
    eye: new THREE.MeshBasicMaterial({ color: 0xffaa22 }),
    redEye: new THREE.MeshBasicMaterial({ color: 0xff3322 }),
    weakPoint: new THREE.MeshBasicMaterial({ color: 0x00ffff }),
    ground: new THREE.MeshStandardMaterial({ color: 0x9c9484, roughness: 0.9 }),
    canyonGround: new THREE.MeshStandardMaterial({ color: 0x8d8272, roughness: 0.92 }),
    sand: new THREE.MeshStandardMaterial({ color: 0xc8b58e, roughness: 0.95 }),
    swamp: new THREE.MeshStandardMaterial({ color: 0x4e5c4a, roughness: 0.75, metalness: 0.1 }),
    savanna: new THREE.MeshStandardMaterial({ color: 0xb59f6b, roughness: 0.92 }),
    water: new THREE.MeshStandardMaterial({ color: 0x5f7d82, roughness: 0.35, metalness: 0.2 }),
    ocean: new THREE.MeshStandardMaterial({ color: 0x1d4e6b, roughness: 0.25, metalness: 0.3 })
  };

  // 3. 地面
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), mats.ground);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // 4. プレイヤー＆針
  const PLAYER_RADIUS = 0.45;
  const PLAYER_HEIGHT = 1.7;
  const PLAYER_HALF_H = PLAYER_HEIGHT / 2;

  const playerGroup = new THREE.Group();
  const playerNormalMat = new THREE.MeshStandardMaterial({ color: 0x2b3a4a });
  const playerGrabMat = new THREE.MeshStandardMaterial({ color: 0xd9381e });
  const playerStandMat = new THREE.MeshStandardMaterial({ color: 0x2e8b57 });
  const playerMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.4, 0.4, PLAYER_HEIGHT, 12),
    playerNormalMat
  );
  playerMesh.position.y = PLAYER_HALF_H;
  playerMesh.castShadow = true;
  playerGroup.add(playerMesh);

  const needlePivot = new THREE.Group();
  needlePivot.position.set(0.45, 1.05, 0.15);
  playerGroup.add(needlePivot);

  const handleMat = new THREE.MeshStandardMaterial({ color: 0x4a3525, roughness: 0.8 });
  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0xe6f2ff, metalness: 0.85, roughness: 0.15, emissive: 0x112233
  });
  needlePivot.add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.35, 8), handleMat));
  const needleBlade = new THREE.Mesh(new THREE.ConeGeometry(0.07, 1.15, 8), bladeMat);
  needleBlade.position.y = 0.72;
  needleBlade.castShadow = true;
  needlePivot.add(needleBlade);
  needlePivot.rotation.set(0.35, 0, -0.15);

  // 武器を上に掲げたときの光エフェクト（発光球・天へ伸びる光の柱・ポイントライト）
  const weaponGlowMat = new THREE.MeshBasicMaterial({ color: 0xfff5aa, transparent: true, opacity: 0.85 });
  const weaponGlowMesh = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 12), weaponGlowMat);
  weaponGlowMesh.position.y = 1.15;
  weaponGlowMesh.visible = false;
  needlePivot.add(weaponGlowMesh);

  const weaponBeamMat = new THREE.MeshBasicMaterial({
    color: 0xffee99,
    transparent: true,
    opacity: 0.32,
    side: THREE.DoubleSide
  });
  const weaponLightBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.85, 140, 12, 1, true), weaponBeamMat);
  weaponLightBeam.position.y = 71.0;
  weaponLightBeam.visible = false;
  needlePivot.add(weaponLightBeam);

  const weaponPointLight = new THREE.PointLight(0xffee88, 0, 45);
  weaponPointLight.position.set(0, 1.3, 0);
  needlePivot.add(weaponPointLight);

  scene.add(playerGroup);

  // パーツ生成ヘルパー（各ステージへ渡す）
  function makePart(w, h, d, x, y, z, mat, parent, targetArray = null, userData = {}) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    Object.assign(mesh.userData, userData);
    parent.add(mesh);
    if (targetArray) targetArray.push(mesh);
    return mesh;
  }

  // 柱すり抜け防止＆共通ヘルパー（各ステージへ渡す）
  const helpers = {
    lerpAngle(current, target, t) {
      let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
      if (diff < -Math.PI) diff += Math.PI * 2;
      return current + diff * t;
    },

    // 柱との接触を絶対に防ぐハード押し戻し（地上・水中・多関節用）
    resolveCirclePillars(pos, entityRadius, pillars, entityY = 0, extraMargin = 1.2) {
      let collided = false;
      for (let iter = 0; iter < 2; iter++) {
        for (const p of pillars) {
          if (entityY > p.height + 2.5) continue;
          const dx = pos.x - p.x;
          const dz = pos.z - p.z;
          const minDist = entityRadius + p.radius + extraMargin;
          const distSq = dx * dx + dz * dz;
          if (distSq < minDist * minDist) {
            const dist = Math.sqrt(distSq);
            if (dist < 0.0001) {
              pos.x += minDist;
            } else {
              const push = minDist - dist;
              pos.x += (dx / dist) * push;
              pos.z += (dz / dist) * push;
            }
            collided = true;
          }
        }
      }
      return collided;
    },

    // 柱を避けるように進行方向を滑らかに補正するステアリング
    avoidPillarsYaw(pos, desiredYaw, entityRadius, pillars, lookAhead = 18) {
      let avoidX = 0;
      let avoidZ = 0;
      const fx = Math.sin(desiredYaw);
      const fz = Math.cos(desiredYaw);

      for (const p of pillars) {
        const toX = p.x - pos.x;
        const toZ = p.z - pos.z;
        const dist = Math.hypot(toX, toZ);
        const safeDist = entityRadius + p.radius + lookAhead;
        if (dist < safeDist && dist > 0.01) {
          const forwardDot = (toX * fx + toZ * fz) / dist;
          if (forwardDot > -0.25) {
            const strength = Math.pow(1 - dist / safeDist, 1.5) * 2.8;
            avoidX -= (toX / dist) * strength;
            avoidZ -= (toZ / dist) * strength;
          }
        }
      }

      if (avoidX === 0 && avoidZ === 0) return desiredYaw;
      return Math.atan2(fx + avoidX, fz + avoidZ);
    },

    // 飛行巨像が目的以外の柱を絶対にすり抜けないための押し戻し＋上昇回避
    resolveFlyingPillars(pos, entityRadius, pillars, ignoreIndex = -1) {
      for (let i = 0; i < pillars.length; i++) {
        if (i === ignoreIndex) continue;
        const p = pillars[i];
        if (pos.y > p.height + 5.0) continue;
        const dx = pos.x - p.x;
        const dz = pos.z - p.z;
        const minDist = entityRadius + p.radius + 2.5;
        const distSq = dx * dx + dz * dz;
        if (distSq < minDist * minDist) {
          const dist = Math.sqrt(distSq);
          if (dist < 0.0001) {
            pos.x += minDist;
          } else {
            const push = minDist - dist;
            pos.x += (dx / dist) * push;
            pos.z += (dz / dist) * push;
          }
          pos.y = Math.max(pos.y, p.height + 3.0);
        }
      }
    }
  };

  // 5. 各ステージの生成
  const stages = {
    1: window.createStage1(scene, mats, makePart, helpers),
    2: window.createStage2(scene, mats, makePart, helpers),
    3: window.createStage3(scene, mats, makePart, helpers),
    4: window.createStage4(scene, mats, makePart, helpers),
    5: window.createStage5(scene, mats, makePart, helpers),
    6: window.createStage6(scene, mats, makePart, helpers),
    7: window.createStage7(scene, mats, makePart, helpers),
    8: window.createStage8(scene, mats, makePart, helpers),
    9: window.createStage9(scene, mats, makePart, helpers),
    10: window.createStage10(scene, mats, makePart, helpers),
    11: window.createStage11(scene, mats, makePart, helpers),
    12: window.createStage12(scene, mats, makePart, helpers),
    13: window.createStage13(scene, mats, makePart, helpers),
    14: window.createStage14(scene, mats, makePart, helpers),
    15: window.createStage15(scene, mats, makePart, helpers),
    16: window.createStage16(scene, mats, makePart, helpers)
  };
  const TOTAL_STAGES = Object.keys(stages).length;
  let activeStage = stages[1];

  // 6. カメラと状態管理
  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.maxPolarAngle = Math.PI * 0.86;
  controls.minDistance = 4;
  controls.maxDistance = 140;

  const keys = {};
  const velocity = new THREE.Vector3(0, 0, 0);
  let isGrounded = true;
  let isGrabbing = false;
  let isGrabbingTop = false;
  let grabbedMesh = null;
  let standingMesh = null;
  let isTrapped = false;
  let isRaisingWeapon = false;
  let wasRaisingWeapon = false;

  // 巨像に乗った時の主人公ズーム管理＆カメラ追従デルタ
  const COLOSSUS_ZOOM_RADIUS = 8.0;
  let wasOnColossus = false;
  let colossusDesiredRadius = COLOSSUS_ZOOM_RADIUS;
  let autoZoomTargetRadius = null;
  let savedGroundCamRadius = 22;
  let manualLookUp = 0; // 右スティック下で見上げるときの仰角保持
  const prevWorldPlayerPos = new THREE.Vector3();
  const playerDelta = new THREE.Vector3();
  const tmpTargetOffset = new THREE.Vector3(0, 1.2, 0);
  let hasPrevPlayerPos = false;

  renderer.domElement.addEventListener('wheel', () => {
    autoZoomTargetRadius = null;
    if (wasOnColossus) {
      // 巨像搭乗中の手動ホイールズームを記憶
      camOffset.copy(camera.position).sub(controls.target);
      colossusDesiredRadius = THREE.MathUtils.clamp(camOffset.length(), controls.minDistance, 32);
    }
  }, { passive: true });

  let stabTimer = 0;
  const STAB_DURATION = 0.45;
  const bossMaxHp = 150; // 弱点3か所 × 各50（2回刺すと次の弱点へ移行）
  const STAB_DAMAGE = 25;
  let bossHp = bossMaxHp;
  let activeWeakIndex = 0;
  let bossDefeated = false;
  let weakFlashTimer = 0;

  // 全16巨像の固有視線攻撃システム（sight_attacks.js）
  const sightSystem = window.createSightAttackSystem(scene, mats);

  // 全16巨像共通：武器を掲げて光らせたときに巨像をおびき寄せる処理
  function applyColossusLure(delta, time, ctx) {
    if (bossDefeated || !activeStage.lure) return;
    const lure = activeStage.lure;
    playerGroup.getWorldPosition(stagePlayerPos);

    if (lure.customLure) {
      lure.customLure(delta, time, stagePlayerPos, ctx);
      return;
    }

    const node = lure.node;
    if (!node) return;

    const toX = stagePlayerPos.x - node.position.x;
    const toZ = stagePlayerPos.z - node.position.z;
    const horizDist = Math.hypot(toX, toZ);
    const minDist = lure.minDist || 28;

    if (horizDist > minDist) {
      let desiredYaw = Math.atan2(toX, toZ);
      if (lure.obstacles && !lure.isFlying) {
        desiredYaw = helpers.avoidPillarsYaw(node.position, desiredYaw, lure.radius || 22, lure.obstacles, 22);
      }
      node.rotation.y = helpers.lerpAngle(node.rotation.y, desiredYaw, delta * 2.4);
      node.translateZ(delta * (lure.speed || 11.0));

      if (lure.obstacles) {
        if (lure.isFlying) {
          helpers.resolveFlyingPillars(node.position, lure.radius || 40, lure.obstacles, -1);
        } else {
          helpers.resolveCirclePillars(node.position, lure.radius || 22, lure.obstacles, node.position.y, 1.8);
        }
      }
    }

    // 飛行巨像はプレイヤーがいる柱の高さ付近まで舞い降りてくる
    if (lure.isFlying) {
      const targetY = Math.max(stagePlayerPos.y + 8, lure.minAlt || 34);
      node.position.y = THREE.MathUtils.lerp(node.position.y, targetY, delta * 1.4);
    }

    node.updateMatrixWorld(true);
  }

  let prevJumpPressed = false;
  let prevGrabPressed = false;
  let prevStabPressed = false;
  let prevResetPressed = false;
  let prevStagePressed = false;

  window.addEventListener('gamepadconnected', (e) => {
    gamepadStatusEl.textContent = `コントローラー：接続中（${e.gamepad.id}）`;
    gamepadStatusEl.style.color = '#1a5c38';
  });
  window.addEventListener('gamepaddisconnected', () => {
    gamepadStatusEl.textContent = 'コントローラー：未接続（接続して何かボタンを押してください）';
    gamepadStatusEl.style.color = '#666';
  });

  function setStatus(text, color) {
    statusEl.textContent = text;
    statusEl.style.color = color;
  }

  function setAlert(text, color) {
    bossAlertEl.textContent = text;
    if (color) bossAlertEl.style.color = color;
  }

  function getActiveWeakPointEntry() {
    if (activeStage.weakPoints && activeStage.weakPoints.length > 0) {
      return activeStage.weakPoints[Math.min(activeWeakIndex, activeStage.weakPoints.length - 1)];
    }
    return { mesh: activeStage.weakPoint, label: '弱点' };
  }

  function updateWeakPointsVisibility() {
    if (!activeStage.weakPoints) return;
    activeStage.weakPoints.forEach((wp, idx) => {
      wp.mesh.visible = !bossDefeated && (idx === activeWeakIndex);
    });
  }

  function updateBossNameUI() {
    if (activeStage.weakPoints && activeStage.weakPoints.length > 0) {
      const total = activeStage.weakPoints.length;
      if (bossDefeated) {
        bossNameEl.textContent = `${activeStage.name}【撃破！】`;
      } else {
        const entry = getActiveWeakPointEntry();
        bossNameEl.textContent = `${activeStage.name}｜弱点 ${activeWeakIndex + 1}/${total}（${entry.label}）`;
      }
    } else {
      bossNameEl.textContent = activeStage.name;
    }
  }

  function updateBossHpUI() {
    bossHpBar.style.width = Math.max(0, bossHp / bossMaxHp) * 100 + '%';
    updateBossNameUI();
  }

  function detachToWorld() {
    if (playerGroup.parent !== scene) {
      scene.attach(playerGroup);
    }
    playerGroup.rotation.set(0, 0, 0);
    playerGroup.scale.set(1, 1, 1);
    playerMesh.material = playerNormalMat;
    isGrabbing = false;
    isGrabbingTop = false;
    grabbedMesh = null;
    standingMesh = null;
    isTrapped = false;
  }

  function trapPlayer(parentObj, localPos, statusText) {
    detachToWorld();
    parentObj.attach(playerGroup);
    playerGroup.position.copy(localPos);
    isTrapped = true;
    isGrounded = false;
    velocity.set(0, 0, 0);
    playerMesh.material = playerGrabMat;
    if (statusText) setStatus(statusText, '#c0392b');
  }

  function flingPlayer(dir, power, statusText) {
    detachToWorld();
    velocity.copy(dir).multiplyScalar(power);
    isGrounded = false;
    setStatus(statusText, '#c0392b');
  }

  const stagePlayerPos = new THREE.Vector3();

  function getStageContext() {
    playerGroup.getWorldPosition(stagePlayerPos);
    return {
      bossDefeated,
      isGrabbing,
      grabbedMesh,
      standingMesh,
      isGrounded,
      isTrapped,
      activeWeakIndex,
      playerPos: stagePlayerPos,
      setAlert,
      flingPlayer,
      trapPlayer
    };
  }

  function switchStage(stageNum) {
    if (!stages[stageNum]) return;
    Object.values(stages).forEach((s) => { s.group.visible = (s.id === stageNum); });
    activeStage = stages[stageNum];
    ground.visible = (activeStage.hideDefaultGround !== true);
    ground.material = activeStage.groundMat;
    bossNameEl.textContent = activeStage.name;
    Object.entries(stageButtons).forEach(([id, btn]) => {
      if (btn) btn.classList.toggle('active', Number(id) === stageNum);
    });
    resetGame();
  }

  Object.entries(stageButtons).forEach(([id, btn]) => {
    if (btn) btn.addEventListener('click', () => switchStage(Number(id)));
  });

  function resetGame() {
    detachToWorld();
    sightSystem.reset();
    velocity.set(0, 0, 0);
    isGrounded = true;
    wasOnColossus = false;
    colossusDesiredRadius = COLOSSUS_ZOOM_RADIUS;
    autoZoomTargetRadius = null;
    manualLookUp = 0;
    hasPrevPlayerPos = false;
    bossHp = bossMaxHp;
    activeWeakIndex = 0;
    bossDefeated = false;
    weakFlashTimer = 0;
    mats.weakPoint.color.setHex(0x00ffff);
    updateWeakPointsVisibility();
    updateBossHpUI();
    setAlert('', '#c0392b');

    activeStage.reset(playerGroup, camera);
    setStatus(activeStage.groundHint, '#1a5c38');
  }

  function standOnMesh(mesh, localX, localZ) {
    const p = mesh.geometry.parameters;
    mesh.attach(playerGroup);
    playerGroup.position.set(
      THREE.MathUtils.clamp(localX, -p.width / 2, p.width / 2),
      p.height / 2,
      THREE.MathUtils.clamp(localZ, -p.depth / 2, p.depth / 2)
    );
    isGrabbing = false;
    grabbedMesh = null;
    standingMesh = mesh;
    isGrounded = true;
    velocity.set(0, 0, 0);
    playerMesh.material = playerStandMat;
    if (mesh.userData.isPillar) {
      setStatus('状態：【柱の上に乗っています】ジャンプして巨像に飛び乗ろう！', '#1a5c38');
    } else {
      setStatus('状態：【巨像の上に乗っています！】移動 / ジャンプ / 針で刺す(□/F)', '#1a5c38');
    }
    activeStage.onPlayerTouch(mesh, getStageContext());
  }

  function doJump() {
    if (isTrapped) {
      // 蛙の口に捕まっている間はジャンプボタン連打でも脱出ゲージを進められる
      if (activeStage.onTrapMash) activeStage.onTrapMash(getStageContext());
      return;
    }
    if (sightSystem.isStaggered()) return;
    if (activeStage.isPlayerImmobilized && activeStage.isPlayerImmobilized(getStageContext())) return;
    if (isGrounded || standingMesh || isGrabbing) {
      detachToWorld();
      velocity.set(0, 13.5, 0);
      isGrounded = false;
      setStatus('状態：空中（R1/R2またはShiftでしがみつき）', '#1a5c38');
    }
  }

  function doStab() {
    if (stabTimer > 0 || bossDefeated) return;
    stabTimer = STAB_DURATION;

    const playerWorld = new THREE.Vector3();
    playerGroup.getWorldPosition(playerWorld);
    playerWorld.y += PLAYER_HALF_H;

    // ステージ固有の刺突処理（例：蛙の口内弱点を刺してノーダメージ脱出）
    if (activeStage.onCustomStab && activeStage.onCustomStab(playerWorld, getStageContext())) {
      return;
    }

    const activeWp = getActiveWeakPointEntry();
    if (!activeWp || !activeWp.mesh) return;

    const weakWorld = new THREE.Vector3();
    activeWp.mesh.getWorldPosition(weakWorld);

    if (playerWorld.distanceTo(weakWorld) < 6.8) {
      bossHp = Math.max(0, bossHp - STAB_DAMAGE);
      weakFlashTimer = 0.45;

      if (bossHp <= 0) {
        bossDefeated = true;
        updateWeakPointsVisibility();
        updateBossHpUI();
        activeStage.onDefeated();
        mats.weakPoint.color.setHex(0x333333);
        setAlert('巨像を撃破した！（Rキー / OPTIONSでリスタート）', '#1a5c38');
      } else {
        const totalWp = activeStage.weakPoints ? activeStage.weakPoints.length : 1;
        const hpPerWp = bossMaxHp / totalWp;
        const nextIndex = Math.min(totalWp - 1, Math.floor((bossMaxHp - bossHp) / hpPerWp));
        const movedToNext = nextIndex > activeWeakIndex;
        activeWeakIndex = nextIndex;
        updateWeakPointsVisibility();
        updateBossHpUI();

        activeStage.onWeakPointHit(getStageContext());
        if (movedToNext) {
          const nextEntry = getActiveWeakPointEntry();
          setAlert(`弱点${activeWeakIndex}を破壊！次の弱点が「${nextEntry.label}」に現れた！`, '#d35400');
        }
      }
    }
  }

  window.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (e.code === 'Space') doJump();
    if ((e.code === 'ShiftLeft' || e.code === 'ShiftRight') && !e.repeat) toggleGrab();
    if (e.code === 'KeyF' && !e.repeat) doStab();
    if (e.code === 'KeyR' && !e.repeat) resetGame();
    if (e.code.startsWith('Digit') && !e.repeat) {
      const num = parseInt(e.code.slice(5), 10);
      if (num >= 1 && num <= 9 && num <= TOTAL_STAGES) switchStage(num);
      else if (num === 0 && TOTAL_STAGES >= 10) switchStage(10);
    }
    if (e.code === 'Minus' && !e.repeat && TOTAL_STAGES >= 11) switchStage(11);
  });
  window.addEventListener('keyup', (e) => { keys[e.code] = false; });

  // 7. 当たり判定＆表面吸着（2倍スケール等のワールドスケール完全対応＋めり込み防止）
  const tmpWorldScale = new THREE.Vector3(1, 1, 1);

  function getMeshScale(mesh) {
    mesh.updateWorldMatrix(true, false);
    mesh.getWorldScale(tmpWorldScale);
    return {
      x: Math.max(0.001, Math.abs(tmpWorldScale.x)),
      y: Math.max(0.001, Math.abs(tmpWorldScale.y)),
      z: Math.max(0.001, Math.abs(tmpWorldScale.z))
    };
  }

  function getDistanceToMeshLocal(mesh, worldPoint) {
    const sc = getMeshScale(mesh);
    const localPoint = mesh.worldToLocal(worldPoint.clone());
    const p = mesh.geometry.parameters;
    const hw = p.width / 2;
    const hh = p.height / 2;
    const hd = p.depth / 2;

    const clamped = new THREE.Vector3(
      THREE.MathUtils.clamp(localPoint.x, -hw, hw),
      THREE.MathUtils.clamp(localPoint.y, -hh, hh),
      THREE.MathUtils.clamp(localPoint.z, -hd, hd)
    );
    const dx = (localPoint.x - clamped.x) * sc.x;
    const dy = (localPoint.y - clamped.y) * sc.y;
    const dz = (localPoint.z - clamped.z) * sc.z;
    return { dist: Math.hypot(dx, dy, dz), localPoint, clamped, hw, hh, hd, sc };
  }

  function snapPlayerToMeshSurface(mesh) {
    const sc = getMeshScale(mesh);
    const p = mesh.geometry.parameters;
    const hw = p.width / 2;
    const hh = p.height / 2;
    const hd = p.depth / 2;

    // ワールド半径＋微小マージンをローカル空間へ変換し、めり込みを完全に防ぐ
    const skin = PLAYER_RADIUS + 0.12;
    const rx = skin / sc.x;
    const rz = skin / sc.z;
    const halfH = PLAYER_HALF_H / sc.y;

    let cx = playerGroup.position.x;
    let cy = THREE.MathUtils.clamp(playerGroup.position.y + halfH, -hh, hh);
    let cz = playerGroup.position.z;

    const dx = Math.abs(cx) - hw;
    const dz = Math.abs(cz) - hd;

    if (dx < rx && dz < rz) {
      if ((hw - Math.abs(cx)) * sc.x < (hd - Math.abs(cz)) * sc.z) {
        cx = (cx >= 0 ? 1 : -1) * (hw + rx);
        cz = THREE.MathUtils.clamp(cz, -hd - rz, hd + rz);
      } else {
        cz = (cz >= 0 ? 1 : -1) * (hd + rz);
        cx = THREE.MathUtils.clamp(cx, -hw - rx, hw + rx);
      }
    } else {
      cx = THREE.MathUtils.clamp(cx, -hw - rx, hw + rx);
      cz = THREE.MathUtils.clamp(cz, -hd - rz, hd + rz);
    }

    playerGroup.position.set(cx, cy - halfH, cz);
  }

  function resolveColossusCollisions(ignoreMesh = null, allowStand = true) {
    const footWorld = new THREE.Vector3();
    playerGroup.getWorldPosition(footWorld);

    for (const mesh of activeStage.parts) {
      if (mesh === ignoreMesh) continue;

      const sc = getMeshScale(mesh);
      const localFoot = mesh.worldToLocal(footWorld.clone());
      const p = mesh.geometry.parameters;
      const hw = p.width / 2;
      const hh = p.height / 2;
      const hd = p.depth / 2;

      const skin = PLAYER_RADIUS + 0.08;
      const rx = skin / sc.x;
      const rz = skin / sc.z;
      const lh = PLAYER_HEIGHT / sc.y;

      if (Math.abs(localFoot.x) >= hw + rx || Math.abs(localFoot.z) >= hd + rz) continue;

      const playerBottom = localFoot.y;
      const playerTop = localFoot.y + lh;

      if (allowStand && !ignoreMesh && velocity.y <= 0 &&
          playerBottom >= hh - (0.75 / sc.y) && playerBottom <= hh + (0.45 / sc.y)) {
        if (Math.abs(localFoot.x) <= hw + (0.15 / sc.x) && Math.abs(localFoot.z) <= hd + (0.15 / sc.z)) {
          standOnMesh(mesh, localFoot.x, localFoot.z);
          return;
        }
      }

      if (playerBottom < hh - (0.05 / sc.y) && playerTop > -hh + (0.05 / sc.y)) {
        const penX = ((hw + rx) - Math.abs(localFoot.x)) * sc.x;
        const penZ = ((hd + rz) - Math.abs(localFoot.z)) * sc.z;
        const penDown = (playerTop - (-hh)) * sc.y;

        if (penX <= penZ && (ignoreMesh || penX <= penDown)) {
          localFoot.x = (localFoot.x >= 0 ? 1 : -1) * (hw + rx);
        } else if (penZ <= penX && (ignoreMesh || penZ <= penDown)) {
          localFoot.z = (localFoot.z >= 0 ? 1 : -1) * (hd + rz);
        } else if (!ignoreMesh) {
          localFoot.y = -hh - lh;
          if (velocity.y > 0) velocity.y = 0;
        }

        mesh.localToWorld(localFoot);
        footWorld.copy(localFoot);

        if (ignoreMesh) {
          ignoreMesh.updateWorldMatrix(true, false);
          const backLocal = ignoreMesh.worldToLocal(footWorld.clone());
          playerGroup.position.x = backLocal.x;
          playerGroup.position.z = backLocal.z;
        } else {
          playerGroup.position.copy(footWorld);
        }
      }
    }
  }

  function releaseGrab() {
    if (!isGrabbing) return;
    if (isGrabbingTop && grabbedMesh) {
      const mesh = grabbedMesh;
      const lx = playerGroup.position.x;
      const lz = playerGroup.position.z;
      isGrabbingTop = false;
      standOnMesh(mesh, lx, lz);
      return;
    }
    detachToWorld();
    isGrounded = false;
    velocity.set(0, 0, 0);
    setStatus('状態：空中（R1/R2またはShiftでしがみつき）', '#1a5c38');
  }

  function tryGrab() {
    if (isGrabbing || isTrapped) return;

    // すでにパーツの上面（頭頂や背中など）に立っている場合は、そのまま上面にしがみつく
    if (standingMesh) {
      const mesh = standingMesh;
      const p = mesh.geometry.parameters;
      standingMesh = null;
      grabbedMesh = mesh;
      isGrabbing = true;
      isGrabbingTop = true;
      playerGroup.position.set(
        THREE.MathUtils.clamp(playerGroup.position.x, -p.width / 2, p.width / 2),
        p.height / 2,
        THREE.MathUtils.clamp(playerGroup.position.z, -p.depth / 2, p.depth / 2)
      );
      // 巨像の横回転や宙返りと一緒に回転するようローカル回転をリセット
      playerGroup.rotation.set(0, 0, 0);
      playerMesh.material = playerGrabMat;
      velocity.set(0, 0, 0);
      setStatus('状態：【天辺にしがみつき中！】離さず耐えろ（□/Fで刺す）', '#d9381e');
      activeStage.onPlayerTouch(mesh, getStageContext());
      return;
    }

    const pPos = new THREE.Vector3();
    playerGroup.getWorldPosition(pPos);
    pPos.y += PLAYER_HALF_H;

    let closestMesh = null;
    let minDist = 1.4;

    for (const mesh of activeStage.parts) {
      const info = getDistanceToMeshLocal(mesh, pPos);
      if (info.dist < minDist) {
        minDist = info.dist;
        closestMesh = mesh;
      }
    }

    if (closestMesh) {
      standingMesh = null;
      closestMesh.attach(playerGroup);
      const sc = getMeshScale(closestMesh);
      const p = closestMesh.geometry.parameters;
      const hw = p.width / 2;
      const hh = p.height / 2;
      const hd = p.depth / 2;

      // 空中から上面付近で掴んだ場合も側面へ飛ばさず上面に吸着する
      if (playerGroup.position.y >= hh - (0.45 / sc.y) &&
          Math.abs(playerGroup.position.x) <= hw + (0.25 / sc.x) &&
          Math.abs(playerGroup.position.z) <= hd + (0.25 / sc.z)) {
        isGrabbingTop = true;
        playerGroup.position.set(
          THREE.MathUtils.clamp(playerGroup.position.x, -hw, hw),
          hh,
          THREE.MathUtils.clamp(playerGroup.position.z, -hd, hd)
        );
        setStatus('状態：【天辺にしがみつき中！】離さず耐えろ（□/Fで刺す）', '#d9381e');
      } else {
        isGrabbingTop = false;
        snapPlayerToMeshSurface(closestMesh);
        setStatus('状態：【しがみつき中！】スティック/WASDでよじ登り（□/Fで刺す）', '#d9381e');
      }

      playerGroup.rotation.set(0, 0, 0);
      playerMesh.material = playerGrabMat;
      isGrabbing = true;
      grabbedMesh = closestMesh;
      velocity.set(0, 0, 0);
      resolveColossusCollisions(closestMesh, false);
      activeStage.onPlayerTouch(closestMesh, getStageContext());
    }
  }

  function toggleGrab() {
    if (isGrabbing) releaseGrab();
    else tryGrab();
  }

  function getActiveGamepad() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const pad of pads) {
      if (pad && pad.connected) return pad;
    }
    return null;
  }

  function isBtnPressed(gp, idx) {
    return gp.buttons[idx] && (gp.buttons[idx].pressed || gp.buttons[idx].value > 0.3);
  }

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // 初期ステージ開始
  resetGame();

  // 8. アニメーションループ
  const clock = new THREE.Clock();
  const worldPlayerPos = new THREE.Vector3();
  const camOffset = new THREE.Vector3();
  const camSpherical = new THREE.Spherical();
  const STICK_DEADZONE = 0.15;

  const tmpForward = new THREE.Vector3();
  const tmpRight = new THREE.Vector3();
  const tmpMoveWorld = new THREE.Vector3();
  const tmpWorldUp = new THREE.Vector3(0, 1, 0);
  const tmpParentQuat = new THREE.Quaternion();
  const tmpInvParentQuat = new THREE.Quaternion();

  function animate() {
    requestAnimationFrame(animate);
    const delta = Math.min(clock.getDelta(), 0.05);
    const time = clock.getElapsedTime();

    // --- PS4コントローラー入力 ---
    const gp = getActiveGamepad();
    let moveX = 0;
    let moveY = 0;
    let camRotX = 0;
    let camRotY = 0;
    let camZoom = 0;

    if (gp) {
      if (gamepadStatusEl.style.color !== 'rgb(26, 92, 56)') {
        gamepadStatusEl.textContent = `コントローラー：接続中（${gp.id}）`;
        gamepadStatusEl.style.color = '#1a5c38';
      }

      const lx = gp.axes[0] || 0;
      const ly = gp.axes[1] || 0;
      if (Math.abs(lx) > STICK_DEADZONE) moveX += lx;
      if (Math.abs(ly) > STICK_DEADZONE) moveY -= ly;

      if (isBtnPressed(gp, 12)) moveY += 1;
      if (isBtnPressed(gp, 13)) moveY -= 1;
      if (isBtnPressed(gp, 14)) moveX -= 1;
      if (isBtnPressed(gp, 15)) moveX += 1;

      const rx = gp.axes[2] || 0;
      const ry = gp.axes[3] || 0;
      if (Math.abs(rx) > STICK_DEADZONE) camRotX = rx;
      if (Math.abs(ry) > STICK_DEADZONE) camRotY = ry;

      if (isBtnPressed(gp, 4)) camZoom += 1;
      if (isBtnPressed(gp, 6)) camZoom -= 1;

      const jumpPressed = isBtnPressed(gp, 0);
      if (jumpPressed && !prevJumpPressed) doJump();
      prevJumpPressed = jumpPressed;

      const stabPressed = isBtnPressed(gp, 2) || isBtnPressed(gp, 1);
      if (stabPressed && !prevStabPressed) doStab();
      prevStabPressed = stabPressed;

      const resetPressed = isBtnPressed(gp, 9);
      if (resetPressed && !prevResetPressed) resetGame();
      prevResetPressed = resetPressed;

      const stagePressed = isBtnPressed(gp, 8);
      if (stagePressed && !prevStagePressed) switchStage((activeStage.id % TOTAL_STAGES) + 1);
      prevStagePressed = stagePressed;

      const grabPressed = isBtnPressed(gp, 5) || isBtnPressed(gp, 7);
      if (grabPressed) {
        if (!isGrabbing) tryGrab();
      } else if (prevGrabPressed) {
        releaseGrab();
      }
      prevGrabPressed = grabPressed;
    }

    if (keys['KeyW'] || keys['ArrowUp']) moveY += 1;
    if (keys['KeyS'] || keys['ArrowDown']) moveY -= 1;
    if (keys['KeyA'] || keys['ArrowLeft']) moveX -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) moveX += 1;

    const inputLen = Math.hypot(moveX, moveY);
    if (inputLen > 1) {
      moveX /= inputLen;
      moveY /= inputLen;
    }

    // --- 武器を上に掲げて光らせる（Eキー / PS4 △ボタン押し続け） ---
    const gpRaisePressed = Boolean(gp && (isBtnPressed(gp, 3) || isBtnPressed(gp, 10)));
    isRaisingWeapon = Boolean((keys['KeyE'] || gpRaisePressed) && !isGrabbing && !isTrapped && stabTimer === 0);

    // --- 針の突き刺し / 武器掲げ光アニメーション ---
    if (stabTimer > 0) {
      stabTimer = Math.max(0, stabTimer - delta);
      weaponGlowMesh.visible = false;
      weaponLightBeam.visible = false;
      weaponPointLight.intensity = 0;
      bladeMat.emissive.setHex(0x112233);
      const progress = 1 - (stabTimer / STAB_DURATION);
      if (progress < 0.35) {
        const t = progress / 0.35;
        needlePivot.position.y = 1.05 + t * 0.55;
        needlePivot.rotation.x = 0.35 - t * 0.6;
      } else if (progress < 0.65) {
        const t = (progress - 0.35) / 0.3;
        needlePivot.position.y = 1.6 - t * 1.15;
        needlePivot.rotation.x = -0.25 + t * 3.1;
      } else {
        const t = (progress - 0.65) / 0.35;
        needlePivot.position.y = 0.45 + t * 0.6;
        needlePivot.rotation.x = 2.85 - t * 2.5;
      }
    } else if (isRaisingWeapon) {
      // 武器を頭上へ真っ直ぐ掲げて眩しく光らせる！
      needlePivot.position.lerp(new THREE.Vector3(0.0, 2.3, 0.0), Math.min(1, delta * 12));
      needlePivot.rotation.set(0, 0, 0);
      bladeMat.emissive.setHex(0xffee77);
      weaponGlowMesh.visible = true;
      weaponLightBeam.visible = true;
      const pulse = 1.0 + Math.sin(time * 14) * 0.22;
      weaponGlowMesh.scale.setScalar(pulse);
      weaponBeamMat.opacity = 0.25 + Math.abs(Math.sin(time * 9)) * 0.22;
      weaponPointLight.intensity = 3.5 + Math.sin(time * 12) * 0.8;
    } else {
      needlePivot.position.set(0.45, 1.05, 0.15);
      needlePivot.rotation.set(0.35, 0, -0.15);
      bladeMat.emissive.setHex(0x112233);
      weaponGlowMesh.visible = false;
      weaponLightBeam.visible = false;
      weaponPointLight.intensity = 0;
    }

    // 弱点フラッシュ
    if (weakFlashTimer > 0) {
      weakFlashTimer = Math.max(0, weakFlashTimer - delta);
      mats.weakPoint.color.setHex(Math.floor(weakFlashTimer * 25) % 2 === 0 ? 0xff2222 : 0xffffff);
    } else if (!bossDefeated) {
      mats.weakPoint.color.setHex(0x00ffff);
    }

    // --- 現在のステージ（巨像）の更新 ---
    activeStage.update(delta, time, getStageContext());

    // --- 全16巨像固有：視線検知＆攻撃の更新 ＋ 武器の光によるおびき寄せ ---
    const currentAttached = isGrabbing ? grabbedMesh : standingMesh;
    const currentlyOnColossus = Boolean(currentAttached && !currentAttached.userData.isPillar);

    const sightCtx = getStageContext();
    sightCtx.stage = activeStage;
    sightCtx.isOnColossus = currentlyOnColossus;
    sightCtx.isLuring = Boolean(isRaisingWeapon && !currentlyOnColossus && !bossDefeated);

    if (sightCtx.isLuring) {
      applyColossusLure(delta, time, sightCtx);
      setStatus('状態：【武器を掲げて光を放っている！】巨像がこちらへおびき寄せられる！', '#b7791f');
      if (!wasRaisingWeapon) {
        setAlert('✨ 掲げた武器の光に気づき、巨像がこちらへおびき寄せられている！', '#b7791f');
      }
    } else if (wasRaisingWeapon && !currentlyOnColossus) {
      setStatus(activeStage.groundHint, '#1a5c38');
    }
    wasRaisingWeapon = isRaisingWeapon;

    sightSystem.update(delta, time, sightCtx);

    // カメラ基準の移動方向ベクトル
    camera.getWorldDirection(tmpForward);
    tmpForward.y = 0;
    tmpForward.normalize();
    tmpRight.crossVectors(tmpForward, tmpWorldUp).normalize();

    // --- プレイヤーの移動処理 ---
    const isShaking = activeStage.isShaking();
    const isImmobilized = Boolean(
      sightSystem.isStaggered() ||
      (activeStage.isPlayerImmobilized && activeStage.isPlayerImmobilized(getStageContext()))
    );
    if (isImmobilized) {
      moveX = 0;
      moveY = 0;
    } else if (sightSystem.isConfused()) {
      // ステージ15（九尾の狐）：鬼火による操作反転状態！
      moveX = -moveX;
      moveY = -moveY;
    }

    if (isTrapped) {
      // 捕獲中（例：蛙の口の中）は移動不可・刺突で脱出待ち
      velocity.set(0, 0, 0);
    } else if (isGrabbing && grabbedMesh) {
      const sc = getMeshScale(grabbedMesh);
      grabbedMesh.getWorldQuaternion(tmpParentQuat);
      tmpInvParentQuat.copy(tmpParentQuat).invert();

      if (isGrabbingTop) {
        // 上面（頭頂・背中など）にしがみつきながら移動
        const topCrawlSpeed = (isShaking ? 1.8 : 5.2) * delta;
        tmpMoveWorld.set(0, 0, 0)
          .addScaledVector(tmpForward, moveY * topCrawlSpeed)
          .addScaledVector(tmpRight, moveX * topCrawlSpeed);
        tmpMoveWorld.applyQuaternion(tmpInvParentQuat);

        const p = grabbedMesh.geometry.parameters;
        const hw = p.width / 2;
        const hh = p.height / 2;
        const hd = p.depth / 2;

        playerGroup.position.x = THREE.MathUtils.clamp(playerGroup.position.x + tmpMoveWorld.x / sc.x, -hw, hw);
        playerGroup.position.z = THREE.MathUtils.clamp(playerGroup.position.z + tmpMoveWorld.z / sc.z, -hd, hd);
        playerGroup.position.y = hh;
        // 横回転・宙返り時は親メッシュと一緒に回転するようローカル回転を維持する
        playerGroup.rotation.set(0, 0, 0);
        resolveColossusCollisions(grabbedMesh, false);
      } else {
        const climbSpeed = (isShaking ? 2.8 : 7.5) * delta;
        tmpMoveWorld.set(0, 0, 0)
          .addScaledVector(tmpRight, moveX * climbSpeed)
          .addScaledVector(tmpWorldUp, moveY * climbSpeed);
        tmpMoveWorld.applyQuaternion(tmpInvParentQuat);

        playerGroup.position.x += tmpMoveWorld.x / sc.x;
        playerGroup.position.y += tmpMoveWorld.y / sc.y;
        playerGroup.position.z += tmpMoveWorld.z / sc.z;

        const p = grabbedMesh.geometry.parameters;
        const halfH = PLAYER_HALF_H / sc.y;
        if (!isShaking && moveY > 0.2 && (playerGroup.position.y + halfH) >= p.height / 2 - (0.15 / sc.y)) {
          standOnMesh(grabbedMesh, playerGroup.position.x, playerGroup.position.z);
        } else {
          const pWorld = new THREE.Vector3();
          playerGroup.getWorldPosition(pWorld);
          pWorld.y += PLAYER_HALF_H;

          let bestMesh = grabbedMesh;
          let bestDist = getDistanceToMeshLocal(grabbedMesh, pWorld).dist;
          for (const mesh of activeStage.parts) {
            if (mesh === grabbedMesh) continue;
            const info = getDistanceToMeshLocal(mesh, pWorld);
            if (info.dist < bestDist && info.dist < 1.1) {
              bestDist = info.dist;
              bestMesh = mesh;
            }
          }
          if (bestMesh !== grabbedMesh) {
            bestMesh.attach(playerGroup);
            grabbedMesh = bestMesh;
            activeStage.onPlayerTouch(bestMesh, getStageContext());
          }

          snapPlayerToMeshSurface(grabbedMesh);
          resolveColossusCollisions(grabbedMesh, false);
        }
      }
    } else if (standingMesh) {
      const sc = getMeshScale(standingMesh);
      const walkOnSpeed = 9.0 * delta;
      tmpMoveWorld.set(0, 0, 0)
        .addScaledVector(tmpForward, moveY * walkOnSpeed)
        .addScaledVector(tmpRight, moveX * walkOnSpeed);

      standingMesh.getWorldQuaternion(tmpParentQuat);
      tmpInvParentQuat.copy(tmpParentQuat).invert();
      tmpMoveWorld.applyQuaternion(tmpInvParentQuat);

      playerGroup.position.x += tmpMoveWorld.x / sc.x;
      playerGroup.position.z += tmpMoveWorld.z / sc.z;
      playerGroup.quaternion.copy(tmpInvParentQuat);

      const p = standingMesh.geometry.parameters;
      playerGroup.position.y = p.height / 2;

      resolveColossusCollisions(standingMesh, false);

      if (Math.abs(playerGroup.position.x) > p.width / 2 + (0.35 / sc.x) ||
          Math.abs(playerGroup.position.z) > p.depth / 2 + (0.35 / sc.z)) {
        detachToWorld();
        isGrounded = false;
        velocity.set(0, 0, 0);
        setStatus('状態：空中（R1/R2またはShiftでしがみつき）', '#1a5c38');
      }
    } else {
      const moveSpeed = 14 * delta;
      playerGroup.position.addScaledVector(tmpForward, moveY * moveSpeed);
      playerGroup.position.addScaledVector(tmpRight, moveX * moveSpeed);

      playerGroup.position.x += velocity.x * delta;
      playerGroup.position.z += velocity.z * delta;
      velocity.x = THREE.MathUtils.lerp(velocity.x, 0, delta * 2.5);
      velocity.z = THREE.MathUtils.lerp(velocity.z, 0, delta * 2.5);

      velocity.y -= 28 * delta;
      playerGroup.position.y += velocity.y * delta;
      if (playerGroup.position.y <= 0) {
        playerGroup.position.y = 0;
        velocity.set(0, 0, 0);
        isGrounded = true;
        setStatus(activeStage.groundHint, '#1a5c38');
      }

      resolveColossusCollisions(null);
    }

    // カメラターゲット追従（右スティック下で見上げ可能＋高速飛行中や高所登攀中でも視点を360度自由に回せる）
    playerGroup.getWorldPosition(worldPlayerPos);
    if (hasPrevPlayerPos) {
      playerDelta.subVectors(worldPlayerPos, prevWorldPlayerPos);
      camera.position.add(playerDelta);
    }
    prevWorldPlayerPos.copy(worldPlayerPos);
    hasPrevPlayerPos = true;

    const attachedMesh = isGrabbing ? grabbedMesh : standingMesh;
    const isOnColossus = Boolean(attachedMesh && !attachedMesh.userData.isPillar);
    const isBackToOverview = (!isOnColossus && ((isGrounded && !standingMesh && !isGrabbing) || (attachedMesh && attachedMesh.userData.isPillar)));

    // 巨像に乗っている間は酔い防止のため視点を固定（右スティック・マウス回転を無効化）
    controls.enableRotate = !isOnColossus;
    if (isOnColossus) {
      camRotX = 0;
      camRotY = 0;
      manualLookUp = 0;
    }

    controls.target.copy(worldPlayerPos).add(tmpTargetOffset);
    camOffset.copy(camera.position).sub(controls.target);
    camSpherical.setFromVector3(camOffset);

    if (isOnColossus && !wasOnColossus) {
      savedGroundCamRadius = THREE.MathUtils.clamp(camSpherical.radius, 14, 48);
      colossusDesiredRadius = COLOSSUS_ZOOM_RADIUS;
      autoZoomTargetRadius = colossusDesiredRadius;
      wasOnColossus = true;
    } else if (wasOnColossus && isBackToOverview) {
      autoZoomTargetRadius = savedGroundCamRadius;
      wasOnColossus = false;
    }

    if (camZoom !== 0) {
      autoZoomTargetRadius = null;
    }

    let cameraAdjusted = false;
    if (isOnColossus && attachedMesh) {
      // 巨像に乗っている間は、常に主人公の後ろ側＆少し上から見下ろす視点に固定する
      const FIXED_COLOSSUS_PHI = 1.05;
      let desiredTheta = camSpherical.theta;

      if (isGrabbing && !isGrabbingTop) {
        // 側面よじ登り中：張り付いている面の外向き法線（＝主人公の真後ろ）にカメラを固定
        const p = attachedMesh.geometry.parameters;
        const nx = Math.abs(playerGroup.position.x) / Math.max(0.01, p.width / 2);
        const nz = Math.abs(playerGroup.position.z) / Math.max(0.01, p.depth / 2);
        const outLocal = new THREE.Vector3();
        if (nx >= nz) {
          outLocal.set(playerGroup.position.x >= 0 ? 1 : -1, 0, 0);
        } else {
          outLocal.set(0, 0, playerGroup.position.z >= 0 ? 1 : -1);
        }
        attachedMesh.getWorldQuaternion(tmpParentQuat);
        outLocal.applyQuaternion(tmpParentQuat);
        outLocal.y = 0;
        if (outLocal.lengthSq() > 0.001) {
          desiredTheta = Math.atan2(outLocal.x, outLocal.z);
        }
      } else {
        // 背中・頭などの上面に乗っている間：巨像の進行方向（前方）に向かって主人公の真後ろにカメラを固定
        const forwardRef = (activeStage.sight && activeStage.sight.node) ? activeStage.sight.node : attachedMesh;
        const colFwd = new THREE.Vector3();
        forwardRef.getWorldDirection(colFwd);
        colFwd.y = 0;
        if (colFwd.lengthSq() > 0.001) {
          desiredTheta = Math.atan2(-colFwd.x, -colFwd.z);
        }
      }

      camSpherical.theta = helpers.lerpAngle(camSpherical.theta, desiredTheta, Math.min(1, delta * 5.0));
      camSpherical.radius = THREE.MathUtils.lerp(camSpherical.radius, colossusDesiredRadius, Math.min(1, delta * 5.5));
      camSpherical.phi = THREE.MathUtils.lerp(camSpherical.phi, FIXED_COLOSSUS_PHI, Math.min(1, delta * 6.0));
      cameraAdjusted = true;
    } else if (autoZoomTargetRadius !== null) {
      camSpherical.radius = THREE.MathUtils.lerp(camSpherical.radius, autoZoomTargetRadius, Math.min(1, delta * 4.5));
      if (Math.abs(camSpherical.radius - autoZoomTargetRadius) < 0.15) {
        camSpherical.radius = autoZoomTargetRadius;
        autoZoomTargetRadius = null;
      }
      cameraAdjusted = true;
    }

    if (camRotX !== 0 || camRotY !== 0 || camZoom !== 0) {
      const camRotateSpeed = 2.6 * delta;
      camSpherical.theta -= camRotX * camRotateSpeed;

      // 右スティック下(camRotY > 0)で巨像の顔を見上げる / 上(camRotY < 0)で戻す
      if (camRotY > 0) {
        if (camSpherical.phi >= Math.PI / 2 - 0.05 && !activeStage.hideDefaultGround && camera.position.y <= 0.9) {
          manualLookUp = THREE.MathUtils.clamp(manualLookUp + camRotY * 1.5 * delta, 0, 1.15);
        } else {
          camSpherical.phi = THREE.MathUtils.clamp(camSpherical.phi + camRotY * camRotateSpeed, 0.1, Math.PI * 0.86);
        }
      } else if (camRotY < 0) {
        if (manualLookUp > 0) {
          manualLookUp = Math.max(0, manualLookUp + camRotY * 1.8 * delta);
        } else {
          camSpherical.phi = THREE.MathUtils.clamp(camSpherical.phi + camRotY * camRotateSpeed, 0.1, Math.PI * 0.86);
        }
      }

      camSpherical.radius = THREE.MathUtils.clamp(
        camSpherical.radius + camZoom * 26 * delta,
        controls.minDistance,
        controls.maxDistance
      );
      if (isOnColossus && camZoom !== 0) {
        colossusDesiredRadius = THREE.MathUtils.clamp(camSpherical.radius, controls.minDistance, 32);
      }
      cameraAdjusted = true;
    }

    if (cameraAdjusted) {
      camOffset.setFromSpherical(camSpherical);
      camera.position.copy(controls.target).add(camOffset);
    }

    // 地上付近で見上げたとき、カメラが地面に潜らず巨像の顔を綺麗に真上近くまで見上げられるように維持
    if (!activeStage.hideDefaultGround && camera.position.y < 0.65) {
      camera.position.y = 0.65;
    }
    if (manualLookUp > 0) {
      controls.target.y += Math.tan(manualLookUp) * Math.min(camSpherical.radius, 28) * 0.7;
    }

    controls.update();
    renderer.render(scene, camera);
  }

  animate();
})();