window.createStage16 = function (scene, mats, makePart, helpers) {
  const group = new THREE.Group();
  const parts = [];
  group.visible = false;
  scene.add(group);

  const pillarObstacles = [];

  // 世界樹の根を模した登れる古代柱群（ニーズヘッグの巨体でも干渉しない広い間隔）
  const perchPositions = [
    new THREE.Vector3(0, 32, -96),
    new THREE.Vector3(110, 30, -32),
    new THREE.Vector3(-110, 34, -32),
    new THREE.Vector3(88, 30, 88),
    new THREE.Vector3(-88, 28, 88),
    new THREE.Vector3(0, 34, 4)
  ];
  for (let i = 0; i < perchPositions.length; i++) {
    const pos = perchPositions[i];
    makePart(10, pos.y, 10, pos.x, pos.y / 2, pos.z, mats.stone, group, parts, {
      isPillar: true,
      perchIndex: i
    });
    makePart(10.2, 2.2, 10.2, pos.x, pos.y - 1.1, pos.z, mats.fur, group, null);
    pillarObstacles.push({ x: pos.x, z: pos.z, radius: Math.hypot(5, 5), height: pos.y });
  }

  // 外周の深淵岩柱（装飾）
  for (let i = 0; i < 14; i++) {
    const angle = (i / 14) * Math.PI * 2;
    const radius = 220 + (i % 3) * 28;
    const h = 38 + (i % 4) * 12;
    const px = Math.cos(angle) * radius;
    const pz = Math.sin(angle) * radius;
    makePart(12, h, 12, px, h / 2, pz, mats.stone, group, null);
    pillarObstacles.push({ x: px, z: pz, radius: Math.hypot(6, 6), height: h });
  }

  // ニーズヘッグ型巨像（2倍スケール：翼幅 約144m・全長 約120m の深淵の黒龍）
  const nidhogg = new THREE.Group();
  nidhogg.scale.setScalar(2);
  group.add(nidhogg);

  const rollPivot = new THREE.Group();
  nidhogg.add(rollPivot);

  // 龍の長い胴体（黒鱗＋登れる苔の背びれ）
  makePart(9.0, 6.8, 26.0, 0, 4.2, 0, mats.dragonScale, rollPivot, parts, { isDragonPart: true });
  makePart(7.2, 1.8, 24.0, 0, 8.0, 0, mats.fur, rollPivot, parts, { isDragonPart: true });
  // 背中のトゲ棘列
  for (let i = -3; i <= 3; i++) {
    makePart(1.2, 2.6, 1.8, 0, 9.6, i * 3.4, mats.stone, rollPivot, null);
  }

  // 長い龍の首＆角のある龍頭
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 6.0, 12.5);
  rollPivot.add(neckPivot);

  makePart(5.6, 5.4, 12.0, 0, 1.6, 5.5, mats.dragonScale, neckPivot, parts, { isDragonPart: true });
  makePart(4.4, 1.4, 11.0, 0, 4.6, 5.2, mats.fur, neckPivot, parts, { isDragonPart: true });
  // 龍の頭部＆顎
  makePart(6.8, 5.2, 8.4, 0, 2.8, 14.5, mats.dragonScale, neckPivot, parts, { isDragonPart: true });
  makePart(4.8, 3.0, 5.6, 0, 1.8, 20.6, mats.dragonScale, neckPivot, parts, { isDragonPart: true });
  // 2本の巨大な後ろ反り龍角
  makePart(1.4, 2.0, 9.0, -3.2, 6.2, 11.5, mats.tusk, neckPivot, null);
  makePart(1.4, 2.0, 9.0, 3.2, 6.2, 11.5, mats.tusk, neckPivot, null);
  // 赤く光る龍の目
  makePart(1.0, 0.9, 0.8, -3.2, 3.6, 17.5, mats.redEye, neckPivot, null);
  makePart(1.0, 0.9, 0.8, 3.2, 3.6, 17.5, mats.redEye, neckPivot, null);

  // 長くうねる龍尾（2関節）
  const tailPivot1 = new THREE.Group();
  tailPivot1.position.set(0, 3.8, -13.0);
  rollPivot.add(tailPivot1);
  makePart(6.2, 4.8, 14.0, 0, 0, -6.8, mats.dragonScale, tailPivot1, parts, { isDragonPart: true });
  makePart(4.8, 1.4, 13.0, 0, 2.8, -6.8, mats.fur, tailPivot1, parts, { isDragonPart: true });

  const tailPivot2 = new THREE.Group();
  tailPivot2.position.set(0, -0.2, -13.5);
  tailPivot1.add(tailPivot2);
  makePart(3.8, 3.2, 14.0, 0, 0, -6.8, mats.dragonScale, tailPivot2, parts, { isDragonPart: true });
  makePart(6.5, 1.4, 4.8, 0, 0.4, -14.2, mats.stone, tailPivot2, null);

  // 巨大な黒龍の翼（左右・翼幅 約144m！）
  const leftWingPivot = new THREE.Group();
  leftWingPivot.position.set(4.6, 6.8, 3.0);
  rollPivot.add(leftWingPivot);
  makePart(32, 1.8, 15.0, 16, 0, -1.5, mats.dragonWing, leftWingPivot, parts, { isDragonPart: true });
  makePart(32, 2.2, 2.6, 16, 0.4, 5.8, mats.dragonScale, leftWingPivot, parts, { isDragonPart: true });
  makePart(15, 2.0, 8.5, 8, 0.5, 0, mats.fur, leftWingPivot, parts, { isDragonPart: true });

  const rightWingPivot = new THREE.Group();
  rightWingPivot.position.set(-4.6, 6.8, 3.0);
  rollPivot.add(rightWingPivot);
  makePart(32, 1.8, 15.0, -16, 0, -1.5, mats.dragonWing, rightWingPivot, parts, { isDragonPart: true });
  makePart(32, 2.2, 2.6, -16, 0.4, 5.8, mats.dragonScale, rightWingPivot, parts, { isDragonPart: true });
  makePart(15, 2.0, 8.5, -8, 0.5, 0, mats.fur, rightWingPivot, parts, { isDragonPart: true });

  // 弱点紋章（3か所：尾の付け根・背中中央・頭頂）
  const weakTail = makePart(4.2, 0.45, 4.6, 0, 3.75, -6.5, mats.weakPoint, tailPivot1, null);
  const weakBack = makePart(4.6, 0.45, 5.2, 0, 9.15, 0, mats.weakPoint, rollPivot, null);
  const weakHead = makePart(4.0, 0.45, 4.2, 0, 5.65, 14.5, mats.weakPoint, neckPivot, null);

  const weakPoints = [
    { mesh: weakTail, label: '尾の付け根' },
    { mesh: weakBack, label: '背中中央' },
    { mesh: weakHead, label: '頭頂' }
  ];

  let dragonState = 'perched'; // 'perched' | 'takingOff' | 'flying' | 'returning'
  let currentPerchIndex = 0;
  let flightAngle = 0;
  let acrobaticTimer = 0;
  let acrobaticType = 'roll'; // 'roll' | 'loop'
  let loopBaseY = 76;
  const ACRO_DURATION = 2.4;
  let randomAcroCooldown = 10.0;
  let groundWaitTimer = 0;
  let perchIdleTimer = 0;

  function pickRandomPerchIndex(excludeIndex) {
    const candidates = [];
    for (let i = 0; i < perchPositions.length; i++) {
      if (i !== excludeIndex) candidates.push(i);
    }
    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  function triggerAcrobatic(ctx) {
    acrobaticType = (Math.random() < 0.5) ? 'roll' : 'loop';
    acrobaticTimer = ACRO_DURATION;
    loopBaseY = Math.max(56, nidhogg.position.y);
    if (acrobaticType === 'roll') {
      ctx.setAlert('⚠ ニーズヘッグが360度横回転で暴れている！しがみつけ！', '#c0392b');
    } else {
      ctx.setAlert('⚠ ニーズヘッグが天空へ宙返り（ループ）を繰り出した！しがみつけ！', '#c0392b');
    }
  }

  return {
    id: 16,
    name: '巨像の体力（ニーズヘッグ型・翼幅 約144m）',
    groundMat: mats.obsidianGround,
    groundHint: '状態：深淵遺跡（ニーズヘッグが止まっている古代柱を登り、黒龍の背へ飛び乗れ！）',
    group,
    parts,
    weakPoints,
    sight: { node: neckPivot, pattern: 'abyssalBreath', range: 155, warnText: '🐉 ニーズヘッグが翼を広げた！追尾する闇のブレス（瘴気）から全力で逃げろ！' },

    reset(playerGroup, camera) {
      dragonState = 'perched';
      currentPerchIndex = Math.floor(Math.random() * perchPositions.length);
      const startPerch = perchPositions[currentPerchIndex];
      acrobaticTimer = 0;
      randomAcroCooldown = 10.0;
      groundWaitTimer = 0;
      perchIdleTimer = 0;

      playerGroup.position.set(startPerch.x, 0, startPerch.z + 22);
      nidhogg.position.set(startPerch.x, startPerch.y + 0.2, startPerch.z);
      nidhogg.rotation.set(0, 0, 0);
      rollPivot.rotation.set(0, 0, 0);
      leftWingPivot.rotation.set(0, 0, -0.45);
      rightWingPivot.rotation.set(0, 0, 0.45);
      camera.position.set(startPerch.x, 16, startPerch.z + 54);
    },

    onPlayerTouch(mesh, ctx) {
      if (mesh && mesh.userData.isDragonPart && dragonState === 'perched') {
        dragonState = 'takingOff';
        perchIdleTimer = 0;
        flightAngle = Math.atan2(nidhogg.position.x, nidhogg.position.z);
        ctx.setAlert('黒龍ニーズヘッグが咆哮して飛び立った！振り落とされるな！', '#c0392b');
      }
    },

    onWeakPointHit(ctx) {
      if (dragonState === 'perched') dragonState = 'takingOff';
      triggerAcrobatic(ctx);
    },

    onDefeated() {
      acrobaticTimer = 0;
    },

    isShaking() {
      return acrobaticTimer > 0;
    },

    update(delta, time, ctx) {
      const currentPerch = perchPositions[currentPerchIndex];

      // 龍尾のうねり
      tailPivot1.rotation.y = Math.sin(time * 2.4) * 0.26;
      tailPivot2.rotation.y = Math.sin(time * 2.4 - 0.8) * 0.34;
      neckPivot.rotation.y = Math.sin(time * 1.4) * 0.14;

      if (ctx.bossDefeated) {
        nidhogg.position.y = THREE.MathUtils.lerp(nidhogg.position.y, 2.0, delta * 0.8);
        nidhogg.rotation.x = THREE.MathUtils.lerp(nidhogg.rotation.x, 0.3, delta * 1.0);
        rollPivot.rotation.z = THREE.MathUtils.lerp(rollPivot.rotation.z, 0.25, delta * 1.0);
      } else if (dragonState === 'perched') {
        const breathe = Math.sin(time * 1.5);
        nidhogg.position.set(currentPerch.x, currentPerch.y + 0.2 + breathe * 0.2, currentPerch.z);
        leftWingPivot.rotation.z = -0.45 + breathe * 0.06;
        rightWingPivot.rotation.z = 0.45 - breathe * 0.06;

        if (!ctx.isGrabbing && !ctx.standingMesh) {
          perchIdleTimer += delta;
          if (perchIdleTimer > 15.0) {
            perchIdleTimer = 0;
            currentPerchIndex = pickRandomPerchIndex(currentPerchIndex);
            dragonState = 'returning';
            ctx.setAlert('ニーズヘッグが別の古代柱へ飛び移っている...', '#1a5c38');
          }
        } else {
          perchIdleTimer = 0;
        }
      } else if (dragonState === 'takingOff') {
        const flap = Math.sin(time * 4.5);
        leftWingPivot.rotation.z = flap * 0.55;
        rightWingPivot.rotation.z = -flap * 0.55;

        nidhogg.position.y += delta * 16;
        nidhogg.translateZ(delta * 20);
        nidhogg.rotation.x = THREE.MathUtils.lerp(nidhogg.rotation.x, -0.22, delta * 3);

        if (nidhogg.position.y >= 64) {
          dragonState = 'flying';
          flightAngle = Math.atan2(nidhogg.position.x, nidhogg.position.z);
          ctx.setAlert('', '#1a5c38');
        }
      } else if (dragonState === 'flying') {
        const orbitRadius = 148;
        flightAngle += delta * 0.21;

        const targetX = Math.sin(flightAngle) * orbitRadius;
        const targetZ = Math.cos(flightAngle) * orbitRadius;
        const targetY = 78 + Math.sin(time * 0.75) * 10;

        nidhogg.position.x = THREE.MathUtils.lerp(nidhogg.position.x, targetX, delta * 1.7);
        nidhogg.position.z = THREE.MathUtils.lerp(nidhogg.position.z, targetZ, delta * 1.7);
        nidhogg.position.y = THREE.MathUtils.lerp(nidhogg.position.y, targetY, delta * 1.7);

        nidhogg.rotation.y = helpers.lerpAngle(nidhogg.rotation.y, flightAngle + Math.PI / 2, delta * 3);
        nidhogg.rotation.x = THREE.MathUtils.lerp(nidhogg.rotation.x, 0, delta * 2);

        const flapFreq = (acrobaticTimer > 0) ? 6.5 : 2.3;
        const flap = Math.sin(time * flapFreq);
        leftWingPivot.rotation.z = flap * 0.45;
        rightWingPivot.rotation.z = -flap * 0.45;

        const playerOnDragon = Boolean(
          (ctx.isGrabbing && ctx.grabbedMesh && ctx.grabbedMesh.userData.isDragonPart) ||
          (ctx.standingMesh && ctx.standingMesh.userData.isDragonPart)
        );
        if (playerOnDragon && acrobaticTimer === 0) {
          randomAcroCooldown -= delta;
          if (randomAcroCooldown <= 0) {
            randomAcroCooldown = 11.0 + Math.random() * 6.0;
            triggerAcrobatic(ctx);
          }
        }

        if (!ctx.isGrabbing && !ctx.standingMesh && ctx.isGrounded) {
          groundWaitTimer += delta;
          if (groundWaitTimer > 3.0) {
            currentPerchIndex = pickRandomPerchIndex(currentPerchIndex);
            dragonState = 'returning';
            groundWaitTimer = 0;
            ctx.setAlert('ニーズヘッグが別の古代柱へ向かっている...', '#1a5c38');
          }
        } else {
          groundWaitTimer = 0;
        }
      } else if (dragonState === 'returning') {
        const flap = Math.sin(time * 3.2);
        leftWingPivot.rotation.z = flap * 0.4;
        rightWingPivot.rotation.z = -flap * 0.4;

        const targetPos = new THREE.Vector3(currentPerch.x, currentPerch.y + 0.2, currentPerch.z);
        const dx = targetPos.x - nidhogg.position.x;
        const dz = targetPos.z - nidhogg.position.z;
        const horizDist = Math.hypot(dx, dz);

        const desiredY = targetPos.y + Math.min(horizDist * 0.35, 22);
        const moveTarget = new THREE.Vector3(targetPos.x, desiredY, targetPos.z);

        nidhogg.position.lerp(moveTarget, delta * 1.4);
        if (horizDist > 2.0) {
          const targetYaw = Math.atan2(dx, dz);
          nidhogg.rotation.y = helpers.lerpAngle(nidhogg.rotation.y, targetYaw, delta * 3.0);
        }
        nidhogg.rotation.x = THREE.MathUtils.lerp(nidhogg.rotation.x, 0, delta * 2);

        if (nidhogg.position.distanceTo(targetPos) < 2.0) {
          dragonState = 'perched';
          perchIdleTimer = 0;
          nidhogg.position.copy(targetPos);
          nidhogg.rotation.x = 0;
          ctx.setAlert('ニーズヘッグが柱に止まった！登って飛び乗ろう！', '#1a5c38');
        }
      }

      if (!ctx.bossDefeated && dragonState !== 'perched') {
        const ignoreIdx = (dragonState === 'returning') ? currentPerchIndex : -1;
        helpers.resolveFlyingPillars(nidhogg.position, 48, pillarObstacles, ignoreIdx);
      }

      // 横回転 or 宙返りループ
      if (acrobaticTimer > 0) {
        acrobaticTimer = Math.max(0, acrobaticTimer - delta);
        const progress = 1 - (acrobaticTimer / ACRO_DURATION);

        if (acrobaticType === 'roll') {
          rollPivot.rotation.z = progress * Math.PI * 2;
          rollPivot.rotation.x = THREE.MathUtils.lerp(rollPivot.rotation.x, 0, delta * 6);
        } else {
          rollPivot.rotation.x = -progress * Math.PI * 2;
          rollPivot.rotation.z = THREE.MathUtils.lerp(rollPivot.rotation.z, 0, delta * 6);
          nidhogg.position.y = loopBaseY + Math.sin(progress * Math.PI) * 24.0;
        }

        if (ctx.standingMesh && ctx.standingMesh.userData.isDragonPart) {
          const flingDir = new THREE.Vector3(Math.cos(time * 12), 0.7, Math.sin(time * 12)).normalize();
          ctx.flingPlayer(flingDir, 22, '状態：【黒龍の回転で振り落とされた！】R1/R2(Shift)でしがみついて！');
        }

        if (acrobaticTimer === 0) {
          rollPivot.rotation.set(0, 0, 0);
          ctx.setAlert('', '#c0392b');
        }
      } else {
        rollPivot.rotation.z = THREE.MathUtils.lerp(rollPivot.rotation.z, 0, delta * 5);
        rollPivot.rotation.x = THREE.MathUtils.lerp(rollPivot.rotation.x, 0, delta * 5);
      }

      nidhogg.updateMatrixWorld(true);
    }
  };
};
