window.createStage2 = function (scene, mats, makePart, helpers) {
  const group = new THREE.Group();
  const parts = [];
  group.visible = false;
  scene.add(group);

  const pillarObstacles = [];

  // 鳥がランダムに止まる複数の石柱（2倍サイズ翼幅128mでも隣の柱に干渉しない間隔）
  const perchPositions = [
    new THREE.Vector3(0, 26, -88),
    new THREE.Vector3(105, 24, -32),
    new THREE.Vector3(-105, 28, -32),
    new THREE.Vector3(82, 26, 82),
    new THREE.Vector3(-82, 23, 82),
    new THREE.Vector3(0, 28, 0)
  ];
  for (let i = 0; i < perchPositions.length; i++) {
    const pos = perchPositions[i];
    makePart(10, pos.y, 10, pos.x, pos.y / 2, pos.z, mats.fur, group, parts, {
      isPillar: true,
      perchIndex: i
    });
    pillarObstacles.push({ x: pos.x, z: pos.z, radius: Math.hypot(5, 5), height: pos.y });
  }

  // 周囲の湖上の石柱
  for (let i = 0; i < 14; i++) {
    const angle = (i / 14) * Math.PI * 2;
    const radius = 210 + (i % 3) * 30;
    const h = 28 + (i % 4) * 10;
    const px = Math.cos(angle) * radius;
    const pz = Math.sin(angle) * radius;
    makePart(8, h, 8, px, h / 2, pz, mats.stone, group, null);
    pillarObstacles.push({ x: px, z: pz, radius: Math.hypot(4, 4), height: h });
  }

  // 鳥型巨像本体（2倍スケール：翼幅 約128m）
  const birdColossus = new THREE.Group();
  birdColossus.scale.setScalar(2);
  group.add(birdColossus);

  const birdRollPivot = new THREE.Group();
  birdColossus.add(birdRollPivot);

  // 胴体・頭部・くちばし・尾羽・足（石を掴んで投げつける爪）
  makePart(8, 6, 26, 0, 3, 0, mats.fur, birdRollPivot, parts, { isBirdPart: true });
  makePart(5.5, 5, 7, 0, 5.5, 14.5, mats.stone, birdRollPivot, parts, { isBirdPart: true });
  makePart(2.8, 2.2, 6, 0, 4.5, 20, mats.beak, birdRollPivot, parts, { isBirdPart: true });
  makePart(9, 1.5, 14, 0, 2.2, -18, mats.fur, birdRollPivot, parts, { isBirdPart: true });

  const talonPivot = new THREE.Group();
  talonPivot.position.set(0, -1.8, 2.0);
  birdRollPivot.add(talonPivot);
  makePart(1.6, 3.6, 1.8, -2.2, 0.8, 0, mats.beak, talonPivot, null);
  makePart(1.6, 3.6, 1.8, 2.2, 0.8, 0, mats.beak, talonPivot, null);
  makePart(2.2, 1.0, 3.0, -2.2, -1.0, 0.8, mats.stone, talonPivot, null);
  makePart(2.2, 1.0, 3.0, 2.2, -1.0, 0.8, mats.stone, talonPivot, null);

  // 弱点紋章（3か所：背中・左翼・尾羽）
  const weakBack = makePart(4.5, 0.45, 5.5, 0, 6.25, 0, mats.weakPoint, birdRollPivot, null);
  const weakTail = makePart(4.5, 0.45, 4.5, 0, 3.15, -16.0, mats.weakPoint, birdRollPivot, null);

  // 左翼
  const birdLeftWingPivot = new THREE.Group();
  birdLeftWingPivot.position.set(4, 4.5, 2);
  birdRollPivot.add(birdLeftWingPivot);
  makePart(28, 1.8, 11, 14, 0, 0, mats.birdWing, birdLeftWingPivot, parts, { isBirdPart: true });
  makePart(14, 2.0, 7, 7, 0.2, 1, mats.fur, birdLeftWingPivot, parts, { isBirdPart: true });
  const weakWing = makePart(5.2, 0.45, 4.5, 13.0, 1.15, 0, mats.weakPoint, birdLeftWingPivot, null);

  // 右翼
  const birdRightWingPivot = new THREE.Group();
  birdRightWingPivot.position.set(-4, 4.5, 2);
  birdRollPivot.add(birdRightWingPivot);
  makePart(28, 1.8, 11, -14, 0, 0, mats.birdWing, birdRightWingPivot, parts, { isBirdPart: true });
  makePart(14, 2.0, 7, -7, 0.2, 1, mats.fur, birdRightWingPivot, parts, { isBirdPart: true });

  const weakPoints = [
    { mesh: weakBack, label: '背中' },
    { mesh: weakWing, label: '左翼' },
    { mesh: weakTail, label: '尾羽の付け根' }
  ];

  let birdState = 'perched'; // 'perched' | 'takingOff' | 'flying' | 'returning'
  let currentPerchIndex = 0;
  let birdFlightAngle = 0;
  let birdOrbitDir = 1;
  let birdRollTimer = 0;
  const BIRD_ROLL_DURATION = 2.0;
  let sharpTurnTimer = 0;
  let sharpTurnDir = 1;
  const SHARP_TURN_DURATION = 2.6;
  let sharpTurnCooldown = 10.0;
  let birdGroundWaitTimer = 0;
  let perchIdleTimer = 0;

  function pickRandomPerchIndex(excludeIndex) {
    const candidates = [];
    for (let i = 0; i < perchPositions.length; i++) {
      if (i !== excludeIndex) candidates.push(i);
    }
    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  function lerpAngle(current, target, t) {
    let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
    if (diff < -Math.PI) diff += Math.PI * 2;
    return current + diff * t;
  }

  return {
    id: 2,
    name: '巨像の体力（鳥型・翼幅 約128m）',
    groundMat: mats.water,
    groundHint: '状態：地上（鳥が止まっている緑の柱をよじ登り、飛び乗ってください）',
    group,
    parts,
    weakPoints,
    sight: { node: talonPivot, pattern: 'talonRockThrow', range: 145, warnText: '🦅 鳥型巨像が足で石を掴んだ！投げつけてくるぞ！' },
    lure: {
      customLure(delta, time, pPos) {
        if (birdState === 'perched') birdState = 'takingOff';
        const dx = pPos.x - birdColossus.position.x;
        const dz = pPos.z - birdColossus.position.z;
        if (Math.hypot(dx, dz) > 26) {
          birdColossus.rotation.y = lerpAngle(birdColossus.rotation.y, Math.atan2(dx, dz), delta * 2.5);
          birdColossus.translateZ(delta * 20);
        }
        birdColossus.position.y = THREE.MathUtils.lerp(birdColossus.position.y, Math.max(pPos.y + 8, 30), delta * 1.6);
        helpers.resolveFlyingPillars(birdColossus.position, 44, pillarObstacles, -1);
      }
    },

    reset(playerGroup, camera) {
      birdState = 'perched';
      currentPerchIndex = Math.floor(Math.random() * perchPositions.length);
      const startPerch = perchPositions[currentPerchIndex];
      birdOrbitDir = 1;
      birdRollTimer = 0;
      sharpTurnTimer = 0;
      sharpTurnCooldown = 9.0 + Math.random() * 6.0;
      birdGroundWaitTimer = 0;
      perchIdleTimer = 0;

      // プレイヤーは最初の止まり木の手前に配置
      playerGroup.position.set(startPerch.x, 0, startPerch.z + 18);
      birdColossus.position.set(startPerch.x, startPerch.y + 0.2, startPerch.z);
      birdColossus.rotation.set(0, 0, 0);
      birdRollPivot.rotation.set(0, 0, 0);
      birdLeftWingPivot.rotation.set(0, 0, -0.35);
      birdRightWingPivot.rotation.set(0, 0, 0.35);
      camera.position.set(startPerch.x, 12, startPerch.z + 44);
    },

    onPlayerTouch(mesh, ctx) {
      if (mesh && mesh.userData.isBirdPart && birdState === 'perched') {
        birdState = 'takingOff';
        perchIdleTimer = 0;
        birdFlightAngle = Math.atan2(birdColossus.position.x, birdColossus.position.z);
        ctx.setAlert('鳥型巨像が飛び立った！振り落とされないようしがみつけ！', '#1a5c38');
      }
    },

    onWeakPointHit(ctx) {
      birdRollTimer = BIRD_ROLL_DURATION;
      if (birdState === 'perched') birdState = 'takingOff';
      ctx.setAlert('⚠ 鳥型巨像が360度横回転で暴れている！しがみつけ！', '#c0392b');
    },

    onDefeated() {
      birdRollTimer = 0;
      sharpTurnTimer = 0;
    },

    isShaking() {
      return birdRollTimer > 0 || sharpTurnTimer > 0;
    },

    update(delta, time, ctx) {
      const currentPerch = perchPositions[currentPerchIndex];

      if (ctx.bossDefeated) {
        birdColossus.position.y = THREE.MathUtils.lerp(birdColossus.position.y, 1.5, delta * 0.8);
        birdColossus.rotation.x = THREE.MathUtils.lerp(birdColossus.rotation.x, 0.35, delta * 1.0);
        birdRollPivot.rotation.z = THREE.MathUtils.lerp(birdRollPivot.rotation.z, 0.2, delta * 1.0);
      } else if (birdState === 'perched') {
        const breathe = Math.sin(time * 1.5);
        birdColossus.position.set(currentPerch.x, currentPerch.y + 0.2 + breathe * 0.15, currentPerch.z);
        birdLeftWingPivot.rotation.z = -0.35 + breathe * 0.06;
        birdRightWingPivot.rotation.z = 0.35 - breathe * 0.06;

        // プレイヤーが登っていない状態が一定時間続いたら、ランダムに別の柱へ移動する
        if (!ctx.isGrabbing && !ctx.standingMesh) {
          perchIdleTimer += delta;
          if (perchIdleTimer > 14.0) {
            perchIdleTimer = 0;
            currentPerchIndex = pickRandomPerchIndex(currentPerchIndex);
            birdState = 'returning';
            ctx.setAlert('鳥型巨像が別の柱へ飛び移っています...', '#1a5c38');
          }
        } else {
          perchIdleTimer = 0;
        }
      } else if (birdState === 'takingOff') {
        const flap = Math.sin(time * 5.0);
        birdLeftWingPivot.rotation.z = flap * 0.55;
        birdRightWingPivot.rotation.z = -flap * 0.55;

        birdColossus.position.y += delta * 14;
        birdColossus.translateZ(delta * 18);
        birdColossus.rotation.x = THREE.MathUtils.lerp(birdColossus.rotation.x, -0.25, delta * 3);

        if (birdColossus.position.y >= 50) {
          birdState = 'flying';
          birdFlightAngle = Math.atan2(birdColossus.position.x, birdColossus.position.z);
          ctx.setAlert('', '#1a5c38');
        }
      } else if (birdState === 'flying') {
        const playerOnBird = Boolean(
          (ctx.isGrabbing && ctx.grabbedMesh && ctx.grabbedMesh.userData.isBirdPart) ||
          (ctx.standingMesh && ctx.standingMesh.userData.isBirdPart)
        );

        // 鳥に乗っているとき、頻繁すぎない適度なランダム間隔（10〜17秒）で急旋回を発動
        if (playerOnBird && birdRollTimer === 0 && sharpTurnTimer === 0) {
          sharpTurnCooldown -= delta;
          if (sharpTurnCooldown <= 0) {
            sharpTurnTimer = SHARP_TURN_DURATION;
            sharpTurnDir = Math.random() < 0.5 ? 1 : -1;
            birdOrbitDir = sharpTurnDir;
            sharpTurnCooldown = 10.0 + Math.random() * 7.0;
            ctx.setAlert('⚠ 鳥型巨像が急旋回する！しがみつけ！', '#c0392b');
          }
        }

        const isSharpTurning = sharpTurnTimer > 0;
        if (isSharpTurning) {
          sharpTurnTimer = Math.max(0, sharpTurnTimer - delta);
          if (ctx.standingMesh && ctx.standingMesh.userData.isBirdPart) {
            const flingDir = new THREE.Vector3(Math.cos(time * 10), 0.55, Math.sin(time * 10)).normalize();
            ctx.flingPlayer(flingDir, 17, '状態：【急旋回で振り落とされた！】R1/R2(Shift)でしがみついて！');
          }
          if (sharpTurnTimer === 0 && birdRollTimer === 0) {
            ctx.setAlert('', '#c0392b');
          }
        }

        const orbitRadius = isSharpTurning ? 102 : 135;
        const angularSpeed = (isSharpTurning ? 0.52 : 0.22) * birdOrbitDir;
        birdFlightAngle += delta * angularSpeed;

        const targetX = Math.sin(birdFlightAngle) * orbitRadius;
        const targetZ = Math.cos(birdFlightAngle) * orbitRadius;
        const targetY = (isSharpTurning ? 60 : 68) + Math.sin(time * 0.8) * 8;

        birdColossus.position.x = THREE.MathUtils.lerp(birdColossus.position.x, targetX, delta * (isSharpTurning ? 2.6 : 1.8));
        birdColossus.position.z = THREE.MathUtils.lerp(birdColossus.position.z, targetZ, delta * (isSharpTurning ? 2.6 : 1.8));
        birdColossus.position.y = THREE.MathUtils.lerp(birdColossus.position.y, targetY, delta * 1.8);

        const headingOffset = birdOrbitDir >= 0 ? (Math.PI / 2) : (-Math.PI / 2);
        birdColossus.rotation.y = lerpAngle(birdColossus.rotation.y, birdFlightAngle + headingOffset, delta * (isSharpTurning ? 4.5 : 3));
        birdColossus.rotation.x = THREE.MathUtils.lerp(birdColossus.rotation.x, isSharpTurning ? 0.14 : 0, delta * 2.5);

        const flapFreq = (birdRollTimer > 0) ? 7.5 : (isSharpTurning ? 5.2 : 2.6);
        const flap = Math.sin(time * flapFreq);
        birdLeftWingPivot.rotation.z = flap * 0.45;
        birdRightWingPivot.rotation.z = -flap * 0.45;

        if (!ctx.isGrabbing && !ctx.standingMesh && ctx.isGrounded) {
          birdGroundWaitTimer += delta;
          if (birdGroundWaitTimer > 3.0) {
            currentPerchIndex = pickRandomPerchIndex(currentPerchIndex);
            birdState = 'returning';
            birdGroundWaitTimer = 0;
            ctx.setAlert('鳥型巨像が別の柱へ向かっています...', '#1a5c38');
          }
        } else {
          birdGroundWaitTimer = 0;
        }
      } else if (birdState === 'returning') {
        const flap = Math.sin(time * 3.5);
        birdLeftWingPivot.rotation.z = flap * 0.4;
        birdRightWingPivot.rotation.z = -flap * 0.4;

        const targetPos = new THREE.Vector3(currentPerch.x, currentPerch.y + 0.2, currentPerch.z);
        const dx = targetPos.x - birdColossus.position.x;
        const dz = targetPos.z - birdColossus.position.z;
        const horizDist = Math.hypot(dx, dz);

        // 水平距離がある間は少し高さを保ちつつ滑空し、近づいたら降下して止まる
        const desiredY = targetPos.y + Math.min(horizDist * 0.35, 16);
        const moveTarget = new THREE.Vector3(targetPos.x, desiredY, targetPos.z);

        birdColossus.position.lerp(moveTarget, delta * 1.4);
        if (horizDist > 2.0) {
          const targetYaw = Math.atan2(dx, dz);
          birdColossus.rotation.y = lerpAngle(birdColossus.rotation.y, targetYaw, delta * 3.0);
        }
        birdColossus.rotation.x = THREE.MathUtils.lerp(birdColossus.rotation.x, 0, delta * 2);

        if (birdColossus.position.distanceTo(targetPos) < 1.5) {
          birdState = 'perched';
          perchIdleTimer = 0;
          birdColossus.position.copy(targetPos);
          birdColossus.rotation.x = 0;
          ctx.setAlert('鳥型巨像が柱に止まった！登って飛び乗ろう！', '#1a5c38');
        }
      }

      // 目的以外の柱を絶対にすり抜けないガード
      if (!ctx.bossDefeated && birdState !== 'perched') {
        const ignoreIdx = (birdState === 'returning') ? currentPerchIndex : -1;
        helpers.resolveFlyingPillars(birdColossus.position, 44, pillarObstacles, ignoreIdx);
      }

      // 360度横回転（バレルロール）
      if (birdRollTimer > 0) {
        birdRollTimer = Math.max(0, birdRollTimer - delta);
        const progress = 1 - (birdRollTimer / BIRD_ROLL_DURATION);
        birdRollPivot.rotation.z = progress * Math.PI * 2;

        if (ctx.standingMesh && ctx.standingMesh.userData.isBirdPart) {
          const flingDir = new THREE.Vector3(Math.cos(time * 12), 0.6, Math.sin(time * 12)).normalize();
          ctx.flingPlayer(flingDir, 18, '状態：【360度回転で振り落とされた！】R1/R2(Shift)でしがみついて！');
        }

        if (birdRollTimer === 0) {
          birdRollPivot.rotation.z = 0;
          ctx.setAlert('', '#c0392b');
        }
      } else if (sharpTurnTimer > 0) {
        // 急旋回中の深いバンク角（翼を大きく傾ける）
        birdRollPivot.rotation.z = THREE.MathUtils.lerp(birdRollPivot.rotation.z, sharpTurnDir * 0.92, delta * 4.5);
      } else {
        birdRollPivot.rotation.z = THREE.MathUtils.lerp(birdRollPivot.rotation.z, 0, delta * 5);
      }

      birdColossus.updateMatrixWorld(true);
    }
  };
};