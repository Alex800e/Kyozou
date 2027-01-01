(function initApp() {
  const statusEl = document.getElementById('status');
  const gamepadStatusEl = document.getElementById('gamepad-status');
  const bossNameEl = document.getElementById('boss-name');
  const bossHpBar = document.getElementById('boss-hp-bar');
  const bossAlertEl = document.getElementById('boss-alert');
  const stageButtons = {
    1: document.getElementById('btn-stage-1'),
    2: document.getElementById('btn-stage-2'),
    3: document.getElementById('btn-stage-3'),
    4: document.getElementById('btn-stage-4')
  };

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
    beak: new THREE.MeshStandardMaterial({ color: 0x8c7b5c, roughness: 0.7 }),
    snakeScale: new THREE.MeshStandardMaterial({ color: 0x4f5649, roughness: 0.8 }),
    eye: new THREE.MeshBasicMaterial({ color: 0xffaa22 }),
    weakPoint: new THREE.MeshBasicMaterial({ color: 0x00ffff }),
    ground: new THREE.MeshStandardMaterial({ color: 0x9c9484, roughness: 0.9 }),
    canyonGround: new THREE.MeshStandardMaterial({ color: 0x8d8272, roughness: 0.92 }),
    sand: new THREE.MeshStandardMaterial({ color: 0xc8b58e, roughness: 0.95 }),
    water: new THREE.MeshStandardMaterial({ color: 0x5f7d82, roughness: 0.35, metalness: 0.2 })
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

  // 5. 各ステージの生成
  const stages = {
    1: window.createStage1(scene, mats, makePart),
    2: window.createStage2(scene, mats, makePart),
    3: window.createStage3(scene, mats, makePart),
    4: window.createStage4(scene, mats, makePart)
  };
  const TOTAL_STAGES = Object.keys(stages).length;
  let activeStage = stages[1];

  // 6. カメラと状態管理
  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.maxPolarAngle = Math.PI / 2 - 0.02;
  controls.minDistance = 4;
  controls.maxDistance = 120;

  const keys = {};
  const velocity = new THREE.Vector3(0, 0, 0);
  let isGrounded = true;
  let isGrabbing = false;
  let grabbedMesh = null;
  let standingMesh = null;

  let stabTimer = 0;
  const STAB_DURATION = 0.45;
  const bossMaxHp = 100;
  let bossHp = bossMaxHp;
  let bossDefeated = false;
  let weakFlashTimer = 0;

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

  function updateBossHpUI() {
    bossHpBar.style.width = Math.max(0, bossHp / bossMaxHp) * 100 + '%';
  }

  function detachToWorld() {
    if (playerGroup.parent !== scene) {
      scene.attach(playerGroup);
    }
    playerGroup.rotation.set(0, 0, 0);
    playerMesh.material = playerNormalMat;
    isGrabbing = false;
    grabbedMesh = null;
    standingMesh = null;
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
      standingMesh,
      isGrounded,
      playerPos: stagePlayerPos,
      setAlert,
      flingPlayer
    };
  }

  function switchStage(stageNum) {
    if (!stages[stageNum]) return;
    Object.values(stages).forEach((s) => { s.group.visible = (s.id === stageNum); });
    activeStage = stages[stageNum];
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
    velocity.set(0, 0, 0);
    isGrounded = true;
    bossHp = bossMaxHp;
    bossDefeated = false;
    weakFlashTimer = 0;
    mats.weakPoint.color.setHex(0x00ffff);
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
    const weakWorld = new THREE.Vector3();
    playerGroup.getWorldPosition(playerWorld);
    playerWorld.y += PLAYER_HALF_H;
    activeStage.weakPoint.getWorldPosition(weakWorld);

    if (playerWorld.distanceTo(weakWorld) < 4.8) {
      bossHp = Math.max(0, bossHp - 25);
      updateBossHpUI();
      weakFlashTimer = 0.45;

      if (bossHp <= 0) {
        bossDefeated = true;
        activeStage.onDefeated();
        mats.weakPoint.color.setHex(0x333333);
        setAlert('巨像を撃破した！（Rキー / OPTIONSでリスタート）', '#1a5c38');
      } else {
        activeStage.onWeakPointHit(getStageContext());
      }
    }
  }

  window.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (e.code === 'Space') doJump();
    if ((e.code === 'ShiftLeft' || e.code === 'ShiftRight') && !e.repeat) toggleGrab();
    if (e.code === 'KeyF' && !e.repeat) doStab();
    if (e.code === 'KeyR' && !e.repeat) resetGame();
    if (e.code === 'Digit1' && !e.repeat) switchStage(1);
    if (e.code === 'Digit2' && !e.repeat) switchStage(2);
    if (e.code === 'Digit3' && !e.repeat) switchStage(3);
    if (e.code === 'Digit4' && !e.repeat) switchStage(4);
  });
  window.addEventListener('keyup', (e) => { keys[e.code] = false; });

  // 7. 当たり判定＆表面吸着
  function getDistanceToMeshLocal(mesh, worldPoint) {
    mesh.updateWorldMatrix(true, false);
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
    return { dist: localPoint.distanceTo(clamped), localPoint, clamped, hw, hh, hd };
  }

  function snapPlayerToMeshSurface(mesh) {
    const p = mesh.geometry.parameters;
    const hw = p.width / 2;
    const hh = p.height / 2;
    const hd = p.depth / 2;

    let cx = playerGroup.position.x;
    let cy = THREE.MathUtils.clamp(playerGroup.position.y + PLAYER_HALF_H, -hh, hh);
    let cz = playerGroup.position.z;

    const dx = Math.abs(cx) - hw;
    const dz = Math.abs(cz) - hd;

    if (dx < PLAYER_RADIUS && dz < PLAYER_RADIUS) {
      if ((hw - Math.abs(cx)) < (hd - Math.abs(cz))) {
        cx = (cx >= 0 ? 1 : -1) * (hw + PLAYER_RADIUS);
        cz = THREE.MathUtils.clamp(cz, -hd - PLAYER_RADIUS, hd + PLAYER_RADIUS);
      } else {
        cz = (cz >= 0 ? 1 : -1) * (hd + PLAYER_RADIUS);
        cx = THREE.MathUtils.clamp(cx, -hw - PLAYER_RADIUS, hw + PLAYER_RADIUS);
      }
    } else {
      cx = THREE.MathUtils.clamp(cx, -hw - PLAYER_RADIUS, hw + PLAYER_RADIUS);
      cz = THREE.MathUtils.clamp(cz, -hd - PLAYER_RADIUS, hd + PLAYER_RADIUS);
    }

    playerGroup.position.set(cx, cy - PLAYER_HALF_H, cz);
  }

  function resolveColossusCollisions(ignoreMesh = null) {
    const footWorld = new THREE.Vector3();
    playerGroup.getWorldPosition(footWorld);

    for (const mesh of activeStage.parts) {
      if (mesh === ignoreMesh) continue;

      mesh.updateWorldMatrix(true, false);
      const localFoot = mesh.worldToLocal(footWorld.clone());
      const p = mesh.geometry.parameters;
      const hw = p.width / 2;
      const hh = p.height / 2;
      const hd = p.depth / 2;

      if (Math.abs(localFoot.x) >= hw + PLAYER_RADIUS || Math.abs(localFoot.z) >= hd + PLAYER_RADIUS) continue;

      const playerBottom = localFoot.y;
      const playerTop = localFoot.y + PLAYER_HEIGHT;

      if (!ignoreMesh && velocity.y <= 0 && playerBottom >= hh - 0.75 && playerBottom <= hh + 0.45) {
        if (Math.abs(localFoot.x) <= hw + 0.15 && Math.abs(localFoot.z) <= hd + 0.15) {
          standOnMesh(mesh, localFoot.x, localFoot.z);
          return;
        }
      }

      if (playerBottom < hh - 0.05 && playerTop > -hh + 0.05) {
        const penX = (hw + PLAYER_RADIUS) - Math.abs(localFoot.x);
        const penZ = (hd + PLAYER_RADIUS) - Math.abs(localFoot.z);
        const penDown = playerTop - (-hh);

        if (penX <= penZ && (ignoreMesh || penX <= penDown)) {
          localFoot.x = (localFoot.x >= 0 ? 1 : -1) * (hw + PLAYER_RADIUS);
        } else if (penZ <= penX && (ignoreMesh || penZ <= penDown)) {
          localFoot.z = (localFoot.z >= 0 ? 1 : -1) * (hd + PLAYER_RADIUS);
        } else if (!ignoreMesh) {
          localFoot.y = -hh - PLAYER_HEIGHT;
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
    detachToWorld();
    isGrounded = false;
    velocity.set(0, 0, 0);
    setStatus('状態：空中（R1/R2またはShiftでしがみつき）', '#1a5c38');
  }

  function tryGrab() {
    if (isGrabbing) return;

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
      snapPlayerToMeshSurface(closestMesh);
      playerMesh.material = playerGrabMat;
      isGrabbing = true;
      grabbedMesh = closestMesh;
      velocity.set(0, 0, 0);
      setStatus('状態：【しがみつき中！】スティック/WASDでよじ登り（□/Fで刺す）', '#d9381e');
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

      const jumpPressed = isBtnPressed(gp, 0) || isBtnPressed(gp, 3);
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

    // --- 針の突き刺しアニメーション ---
    if (stabTimer > 0) {
      stabTimer = Math.max(0, stabTimer - delta);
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
    } else {
      needlePivot.position.set(0.45, 1.05, 0.15);
      needlePivot.rotation.set(0.35, 0, -0.15);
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

    // カメラ基準の移動方向ベクトル
    camera.getWorldDirection(tmpForward);
    tmpForward.y = 0;
    tmpForward.normalize();
    tmpRight.crossVectors(tmpForward, tmpWorldUp).normalize();

    // --- プレイヤーの移動処理 ---
    const isShaking = activeStage.isShaking();

    if (isGrabbing && grabbedMesh) {
      const climbSpeed = (isShaking ? 2.8 : 7.5) * delta;
      tmpMoveWorld.set(0, 0, 0)
        .addScaledVector(tmpRight, moveX * climbSpeed)
        .addScaledVector(tmpWorldUp, moveY * climbSpeed);

      grabbedMesh.getWorldQuaternion(tmpParentQuat);
      tmpInvParentQuat.copy(tmpParentQuat).invert();
      tmpMoveWorld.applyQuaternion(tmpInvParentQuat);

      playerGroup.position.add(tmpMoveWorld);

      const p = grabbedMesh.geometry.parameters;
      if (!isShaking && moveY > 0.2 && (playerGroup.position.y + PLAYER_HALF_H) >= p.height / 2 - 0.15) {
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
      }
    } else if (standingMesh) {
      const walkOnSpeed = 9.0 * delta;
      tmpMoveWorld.set(0, 0, 0)
        .addScaledVector(tmpForward, moveY * walkOnSpeed)
        .addScaledVector(tmpRight, moveX * walkOnSpeed);

      standingMesh.getWorldQuaternion(tmpParentQuat);
      tmpInvParentQuat.copy(tmpParentQuat).invert();
      tmpMoveWorld.applyQuaternion(tmpInvParentQuat);

      playerGroup.position.x += tmpMoveWorld.x;
      playerGroup.position.z += tmpMoveWorld.z;
      playerGroup.quaternion.copy(tmpInvParentQuat);

      const p = standingMesh.geometry.parameters;
      playerGroup.position.y = p.height / 2;

      resolveColossusCollisions(standingMesh);

      if (Math.abs(playerGroup.position.x) > p.width / 2 + 0.35 ||
          Math.abs(playerGroup.position.z) > p.depth / 2 + 0.35) {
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

    // カメラターゲット追従
    playerGroup.getWorldPosition(worldPlayerPos);
    controls.target.copy(worldPlayerPos).add(new THREE.Vector3(0, 1.2, 0));

    if (camRotX !== 0 || camRotY !== 0 || camZoom !== 0) {
      camOffset.copy(camera.position).sub(controls.target);
      camSpherical.setFromVector3(camOffset);

      const camRotateSpeed = 2.2 * delta;
      camSpherical.theta -= camRotX * camRotateSpeed;
      camSpherical.phi = THREE.MathUtils.clamp(
        camSpherical.phi + camRotY * camRotateSpeed,
        0.1,
        Math.PI / 2 - 0.05
      );
      camSpherical.radius = THREE.MathUtils.clamp(
        camSpherical.radius + camZoom * 26 * delta,
        controls.minDistance,
        controls.maxDistance
      );

      camOffset.setFromSpherical(camSpherical);
      camera.position.copy(controls.target).add(camOffset);
    }

    controls.update();
    renderer.render(scene, camera);
  }

  animate();
})();