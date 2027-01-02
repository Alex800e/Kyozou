window.createStage6 = function (scene, mats, makePart, helpers) {
  const group = new THREE.Group();
  const parts = [];
  group.visible = false;
  scene.add(group);

  const pillarObstacles = [];

  // フクロウがランダムに止まる高い古代樹の石柱（2倍サイズ翼幅116mでも隣の柱に干渉しない間隔）
  const perchPositions = [
    new THREE.Vector3(0, 30, -92),
    new THREE.Vector3(106, 28, -32),
    new THREE.Vector3(-106, 32, -32),
    new THREE.Vector3(84, 29, 84),
    new THREE.Vector3(-84, 26, 84),
    new THREE.Vector3(0, 31, 4)
  ];
  for (let i = 0; i < perchPositions.length; i++) {
    const pos = perchPositions[i];
    makePart(10, pos.y, 10, pos.x, pos.y / 2, pos.z, mats.fur, group, parts, {
      isPillar: true,
      perchIndex: i
    });
    pillarObstacles.push({ x: pos.x, z: pos.z, radius: Math.hypot(5, 5), height: pos.y });
  }

  // 外周の遺跡柱（装飾）
  for (let i = 0; i < 14; i++) {
    const angle = (i / 14) * Math.PI * 2;
    const radius = 215 + (i % 3) * 28;
    const h = 32 + (i % 4) * 10;
    const px = Math.cos(angle) * radius;
    const pz = Math.sin(angle) * radius;
    makePart(8, h, 8, px, h / 2, pz, mats.stone, group, null);
    pillarObstacles.push({ x: px, z: pz, radius: Math.hypot(4, 4), height: h });
  }

  // フクロウ型巨像本体（2倍スケール：翼幅 約116m）
  const owlColossus = new THREE.Group();
  owlColossus.scale.setScalar(2);
  group.add(owlColossus);

  const owlRollPivot = new THREE.Group();
  owlColossus.add(owlRollPivot);

  // 丸みを帯びた羽毛の胴体
  makePart(10.5, 8.5, 19.0, 0, 4.5, 0, mats.owlFeather, owlRollPivot, parts, { isOwlPart: true });
  makePart(8.4, 2.0, 15.0, 0, 9.2, -0.5, mats.fur, owlRollPivot, parts, { isOwlPart: true });
  // 短く広い尾羽
  makePart(11.0, 1.5, 10.0, 0, 3.6, -13.5, mats.owlFeather, owlRollPivot, parts, { isOwlPart: true });

  // 大きな丸い頭部（フクロウ特有の顔盤・羽角・大きな金色の目）
  const owlHeadPivot = new THREE.Group();
  owlHeadPivot.position.set(0, 7.2, 10.2);
  owlRollPivot.add(owlHeadPivot);

  makePart(9.2, 7.6, 7.8, 0, 1.2, 1.0, mats.owlFeather, owlHeadPivot, parts, { isOwlPart: true });
  makePart(7.6, 1.4, 6.2, 0, 5.4, 0.8, mats.fur, owlHeadPivot, parts, { isOwlPart: true });
  // 羽角（左右の耳羽）
  makePart(1.6, 4.0, 1.8, -3.6, 6.0, 1.8, mats.stone, owlHeadPivot, null);
  makePart(1.6, 4.0, 1.8, 3.6, 6.0, 1.8, mats.stone, owlHeadPivot, null);
  // 大きな目（左右）
  makePart(1.8, 1.8, 0.7, -2.5, 1.8, 5.0, mats.eye, owlHeadPivot, null);
  makePart(1.8, 1.8, 0.7, 2.5, 1.8, 5.0, mats.eye, owlHeadPivot, null);
  // 鉤くちばし
  makePart(2.0, 2.4, 2.6, 0, 0.2, 5.6, mats.beak, owlHeadPivot, null);

  // 左翼（幅広の静音翼）
  const owlLeftWingPivot = new THREE.Group();
  owlLeftWingPivot.position.set(5.2, 6.5, 1.5);
  owlRollPivot.add(owlLeftWingPivot);
  makePart(24, 2.0, 13.5, 12, 0, 0, mats.owlFeather, owlLeftWingPivot, parts, { isOwlPart: true });
  makePart(13, 2.1, 8.5, 6.5, 0.3, 1.0, mats.fur, owlLeftWingPivot, parts, { isOwlPart: true });

  // 右翼
  const owlRightWingPivot = new THREE.Group();
  owlRightWingPivot.position.set(-5.2, 6.5, 1.5);
  owlRollPivot.add(owlRightWingPivot);
  makePart(24, 2.0, 13.5, -12, 0, 0, mats.owlFeather, owlRightWingPivot, parts, { isOwlPart: true });
  makePart(13, 2.1, 8.5, -6.5, 0.3, 1.0, mats.fur, owlRightWingPivot, parts, { isOwlPart: true });

  // 弱点紋章（3か所：背中・右翼・頭頂）
  const weakBack = makePart(4.5, 0.45, 5.0, 0, 10.45, -0.5, mats.weakPoint, owlRollPivot, null);
  const weakWing = makePart(5.2, 0.45, 4.5, -12.0, 1.35, 0, mats.weakPoint, owlRightWingPivot, null);
  const weakHead = makePart(4.0, 0.45, 4.0, 0, 6.35, 0.8, mats.weakPoint, owlHeadPivot, null);

  const weakPoints = [
    { mesh: weakBack, label: '背中' },
    { mesh: weakWing, label: '右翼' },
    { mesh: weakHead, label: '頭頂' }
  ];

  let owlState = 'perched'; // 'perched' | 'takingOff' | 'gliding' | 'returning'
  let currentPerchIndex = 0;
  let flightAngle = 0;
  let acrobaticTimer = 0;
  let acrobaticType = 'roll'; // 'roll' (360度横回転) | 'loop' (宙返りループ)
  let loopBaseY = 56;
  const ACROBATIC_DURATION = 2.2;
  let randomAcroCooldown = 6.5;
  let groundWaitTimer = 0;
  let perchIdleTimer = 0;

  function triggerRandomAcrobatic(ctx) {
    acrobaticType = (Math.random() < 0.5) ? 'roll' : 'loop';
    acrobaticTimer = ACROBATIC_DURATION;
    loopBaseY = Math.max(46, owlColossus.position.y);
    if (acrobaticType === 'roll') {
      ctx.setAlert('⚠ フクロウ型巨像が360度横回転で暴れている！しがみつけ！', '#c0392b');
    } else {
      ctx.setAlert('⚠ フクロウ型巨像が宙返り（ループ）で暴れている！しがみつけ！', '#c0392b');
    }
  }

  function pickRandomPerchIndex(excludeIndex) {
    const candidates = [];
    for (let i = 0; i < perchPositions.length; i++) {
      if (i !== excludeIndex) candidates.push(i);
    }
    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  return {
    id: 6,
    name: '巨像の体力（フクロウ型・翼幅 約116m）',
    groundMat: mats.ground,
    groundHint: '状態：地上（フクロウ型巨像が止まっている緑の柱をよじ登り、飛び乗ってください）',
    group,
    parts,
    weakPoints,
    sight: { node: owlHeadPivot, pattern: 'silentTalon', range: 145 },
    lure: {
      customLure(delta, time, pPos) {
        if (owlState === 'perched') owlState = 'takingOff';
        const dx = pPos.x - owlColossus.position.x;
        const dz = pPos.z - owlColossus.position.z;
        if (Math.hypot(dx, dz) > 26) {
          owlColossus.rotation.y = helpers.lerpAngle(owlColossus.rotation.y, Math.atan2(dx, dz), delta * 2.5);
          owlColossus.translateZ(delta * 20);
        }
        owlColossus.position.y = THREE.MathUtils.lerp(owlColossus.position.y, Math.max(pPos.y + 8, 34), delta * 1.6);
        helpers.resolveFlyingPillars(owlColossus.position, 44, pillarObstacles, -1);
      }
    },

    reset(playerGroup, camera) {
      owlState = 'perched';
      currentPerchIndex = Math.floor(Math.random() * perchPositions.length);
      const startPerch = perchPositions[currentPerchIndex];
      acrobaticTimer = 0;
      acrobaticType = 'roll';
      randomAcroCooldown = 6.5;
      groundWaitTimer = 0;
      perchIdleTimer = 0;

      playerGroup.position.set(startPerch.x, 0, startPerch.z + 20);
      owlColossus.position.set(startPerch.x, startPerch.y + 0.2, startPerch.z);
      owlColossus.rotation.set(0, 0, 0);
      owlRollPivot.rotation.set(0, 0, 0);
      owlHeadPivot.rotation.set(0, 0, 0);
      owlLeftWingPivot.rotation.set(0, 0, -0.55);
      owlRightWingPivot.rotation.set(0, 0, 0.55);
      camera.position.set(startPerch.x, 14, startPerch.z + 48);
    },

    onPlayerTouch(mesh, ctx) {
      if (mesh && mesh.userData.isOwlPart && owlState === 'perched') {
        owlState = 'takingOff';
        perchIdleTimer = 0;
        flightAngle = Math.atan2(owlColossus.position.x, owlColossus.position.z);
        ctx.setAlert('フクロウ型巨像が静かに飛び立った！しがみつけ！', '#1a5c38');
      }
    },

    onWeakPointHit(ctx) {
      if (owlState === 'perched') owlState = 'takingOff';
      triggerRandomAcrobatic(ctx);
    },

    onDefeated() {
      acrobaticTimer = 0;
    },

    isShaking() {
      return acrobaticTimer > 0;
    },

    update(delta, time, ctx) {
      const currentPerch = perchPositions[currentPerchIndex];

      if (ctx.bossDefeated) {
        owlColossus.position.y = THREE.MathUtils.lerp(owlColossus.position.y, 1.5, delta * 0.8);
        owlColossus.rotation.x = THREE.MathUtils.lerp(owlColossus.rotation.x, 0.3, delta * 1.0);
        owlRollPivot.rotation.z = THREE.MathUtils.lerp(owlRollPivot.rotation.z, 0.25, delta * 1.0);
      } else if (owlState === 'perched') {
        const breathe = Math.sin(time * 1.4);
        owlColossus.position.set(currentPerch.x, currentPerch.y + 0.2 + breathe * 0.14, currentPerch.z);
        owlLeftWingPivot.rotation.z = -0.55 + breathe * 0.05;
        owlRightWingPivot.rotation.z = 0.55 - breathe * 0.05;
        // フクロウらしく首を大きく左右に回して見渡す
        owlHeadPivot.rotation.y = Math.sin(time * 0.9) * 0.75;

        if (!ctx.isGrabbing && !ctx.standingMesh) {
          perchIdleTimer += delta;
          if (perchIdleTimer > 14.0) {
            perchIdleTimer = 0;
            currentPerchIndex = pickRandomPerchIndex(currentPerchIndex);
            owlState = 'returning';
            ctx.setAlert('フクロウ型巨像が別の柱へ飛び移っています...', '#1a5c38');
          }
        } else {
          perchIdleTimer = 0;
        }
      } else if (owlState === 'takingOff') {
        const flap = Math.sin(time * 4.4);
        owlLeftWingPivot.rotation.z = flap * 0.52;
        owlRightWingPivot.rotation.z = -flap * 0.52;
        owlHeadPivot.rotation.y = THREE.MathUtils.lerp(owlHeadPivot.rotation.y, 0, delta * 4);

        owlColossus.position.y += delta * 14;
        owlColossus.translateZ(delta * 16);
        owlColossus.rotation.x = THREE.MathUtils.lerp(owlColossus.rotation.x, -0.22, delta * 3);

        if (owlColossus.position.y >= 54) {
          owlState = 'gliding';
          flightAngle = Math.atan2(owlColossus.position.x, owlColossus.position.z);
          ctx.setAlert('', '#1a5c38');
        }
      } else if (owlState === 'gliding') {
        const orbitRadius = 140;
        flightAngle -= delta * 0.20; // 鳥型とは逆回りの優雅な滑空

        const targetX = Math.sin(flightAngle) * orbitRadius;
        const targetZ = Math.cos(flightAngle) * orbitRadius;
        const targetY = 74 + Math.sin(time * 0.7) * 9;

        owlColossus.position.x = THREE.MathUtils.lerp(owlColossus.position.x, targetX, delta * 1.7);
        owlColossus.position.z = THREE.MathUtils.lerp(owlColossus.position.z, targetZ, delta * 1.7);
        owlColossus.position.y = THREE.MathUtils.lerp(owlColossus.position.y, targetY, delta * 1.7);

        owlColossus.rotation.y = helpers.lerpAngle(owlColossus.rotation.y, flightAngle - Math.PI / 2, delta * 3);
        owlColossus.rotation.x = THREE.MathUtils.lerp(owlColossus.rotation.x, 0, delta * 2);

        const flapFreq = (acrobaticTimer > 0) ? 7.0 : 2.1;
        const flap = Math.sin(time * flapFreq);
        owlLeftWingPivot.rotation.z = flap * 0.36;
        owlRightWingPivot.rotation.z = -flap * 0.36;
        owlHeadPivot.rotation.y = Math.sin(time * 1.2) * 0.25;

        // 飛行中にプレイヤーが乗っているときもランダムで横回転か宙返りを繰り出す
        if (acrobaticTimer === 0 && (ctx.isGrabbing || (ctx.standingMesh && ctx.standingMesh.userData.isOwlPart))) {
          randomAcroCooldown -= delta;
          if (randomAcroCooldown <= 0) {
            randomAcroCooldown = 7.0 + Math.random() * 4.0;
            triggerRandomAcrobatic(ctx);
          }
        }

        if (!ctx.isGrabbing && !ctx.standingMesh && ctx.isGrounded) {
          groundWaitTimer += delta;
          if (groundWaitTimer > 3.0) {
            currentPerchIndex = pickRandomPerchIndex(currentPerchIndex);
            owlState = 'returning';
            groundWaitTimer = 0;
            ctx.setAlert('フクロウ型巨像が別の柱へ向かっています...', '#1a5c38');
          }
        } else {
          groundWaitTimer = 0;
        }
      } else if (owlState === 'returning') {
        const flap = Math.sin(time * 3.2);
        owlLeftWingPivot.rotation.z = flap * 0.38;
        owlRightWingPivot.rotation.z = -flap * 0.38;
        owlHeadPivot.rotation.y = THREE.MathUtils.lerp(owlHeadPivot.rotation.y, 0, delta * 3);

        const targetPos = new THREE.Vector3(currentPerch.x, currentPerch.y + 0.2, currentPerch.z);
        const dx = targetPos.x - owlColossus.position.x;
        const dz = targetPos.z - owlColossus.position.z;
        const horizDist = Math.hypot(dx, dz);

        const desiredY = targetPos.y + Math.min(horizDist * 0.35, 18);
        const moveTarget = new THREE.Vector3(targetPos.x, desiredY, targetPos.z);

        owlColossus.position.lerp(moveTarget, delta * 1.4);
        if (horizDist > 2.0) {
          const targetYaw = Math.atan2(dx, dz);
          owlColossus.rotation.y = helpers.lerpAngle(owlColossus.rotation.y, targetYaw, delta * 3.0);
        }
        owlColossus.rotation.x = THREE.MathUtils.lerp(owlColossus.rotation.x, 0, delta * 2);

        if (owlColossus.position.distanceTo(targetPos) < 1.5) {
          owlState = 'perched';
          perchIdleTimer = 0;
          owlColossus.position.copy(targetPos);
          owlColossus.rotation.x = 0;
          ctx.setAlert('フクロウ型巨像が柱に止まった！登って飛び乗ろう！', '#1a5c38');
        }
      }

      // 目的以外の柱を絶対にすり抜けないガード
      if (!ctx.bossDefeated && owlState !== 'perched') {
        const ignoreIdx = (owlState === 'returning') ? currentPerchIndex : -1;
        helpers.resolveFlyingPillars(owlColossus.position, 44, pillarObstacles, ignoreIdx);
      }

      // 360度横回転（ロール）または宙返り（ループ）をランダム実行
      if (acrobaticTimer > 0) {
        acrobaticTimer = Math.max(0, acrobaticTimer - delta);
        const progress = 1 - (acrobaticTimer / ACROBATIC_DURATION);

        if (acrobaticType === 'roll') {
          owlRollPivot.rotation.z = -progress * Math.PI * 2;
          owlRollPivot.rotation.x = THREE.MathUtils.lerp(owlRollPivot.rotation.x, 0, delta * 6);
        } else {
          // 360度宙返り（縦ループ）＋ループ軌道の上下アーク
          owlRollPivot.rotation.x = -progress * Math.PI * 2;
          owlRollPivot.rotation.z = THREE.MathUtils.lerp(owlRollPivot.rotation.z, 0, delta * 6);
          owlColossus.position.y = loopBaseY + Math.sin(progress * Math.PI) * 18.0;
        }

        if (ctx.standingMesh && ctx.standingMesh.userData.isOwlPart) {
          const flingDir = new THREE.Vector3(Math.cos(time * 12), 0.65, Math.sin(time * 12)).normalize();
          const msg = (acrobaticType === 'roll')
            ? '状態：【360度横回転で振り落とされた！】R1/R2(Shift)でしがみついて！'
            : '状態：【宙返りで振り落とされた！】R1/R2(Shift)でしがみついて！';
          ctx.flingPlayer(flingDir, 18, msg);
        }

        if (acrobaticTimer === 0) {
          owlRollPivot.rotation.z = 0;
          owlRollPivot.rotation.x = 0;
          ctx.setAlert('', '#c0392b');
        }
      } else {
        owlRollPivot.rotation.z = THREE.MathUtils.lerp(owlRollPivot.rotation.z, 0, delta * 5);
        owlRollPivot.rotation.x = THREE.MathUtils.lerp(owlRollPivot.rotation.x, 0, delta * 5);
      }

      owlColossus.updateMatrixWorld(true);
    }
  };
};
