window.createStage9 = function (scene, mats, makePart, helpers) {
  const group = new THREE.Group();
  const parts = [];
  group.visible = false;
  scene.add(group);

  const pillarObstacles = [];

  // 沼地の登れる石柱（2倍サイズの蛙型巨像に合わせて配置）
  const pondPillars = [
    { x: -68, z: -50, h: 22 },
    { x: 68, z: -50, h: 24 },
    { x: -78, z: 50, h: 21 },
    { x: 78, z: 50, h: 23 },
    { x: 0, z: -112, h: 24 },
    { x: 0, z: 102, h: 22 }
  ];
  for (const p of pondPillars) {
    makePart(8.0, p.h, 8.0, p.x, p.h / 2, p.z, mats.stone, group, parts, { isPillar: true });
    makePart(8.1, 1.8, 8.1, p.x, p.h - 0.9, p.z, mats.fur, group, null);
    pillarObstacles.push({ x: p.x, z: p.z, radius: Math.hypot(4.0, 4.0), height: p.h });
  }

  // 外周の岩壁（装飾）
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    const radius = 185 + (i % 3) * 20;
    const h = 26 + (i % 4) * 10;
    const px = Math.cos(angle) * radius;
    const pz = Math.sin(angle) * radius;
    makePart(14, h, 10, px, h / 2, pz, mats.stone, group, null);
    pillarObstacles.push({ x: px, z: pz, radius: Math.hypot(7, 5), height: h });
  }

  // 蛙型巨像本体（2倍スケール：全長 約44m）
  const frogColossus = new THREE.Group();
  frogColossus.scale.setScalar(2);
  group.add(frogColossus);

  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 5.2, 0);
  frogColossus.add(bodyPivot);

  // 幅広の丸い胴体・腹・苔の背中
  makePart(14.5, 7.2, 16.0, 0, 0.8, -0.5, mats.frogSkin, bodyPivot, parts, { isFrogPart: true });
  makePart(12.5, 2.2, 14.0, 0, -2.6, 0, mats.frogBelly, bodyPivot, null);
  makePart(11.5, 1.8, 13.5, 0, 4.8, -1.0, mats.fur, bodyPivot, parts, { isFrogPart: true });

  // 大きな頭部・幅広い口・飛び出た目
  makePart(13.0, 5.2, 7.8, 0, 2.2, 9.2, mats.frogSkin, bodyPivot, parts, { isFrogPart: true });
  makePart(10.5, 1.4, 5.5, 0, 5.2, 8.6, mats.fur, bodyPivot, parts, { isFrogPart: true });
  // 飛び出た目（左右）
  makePart(3.0, 3.0, 3.0, -4.4, 5.6, 9.8, mats.frogSkin, bodyPivot, null);
  makePart(3.0, 3.0, 3.0, 4.4, 5.6, 9.8, mats.frogSkin, bodyPivot, null);
  makePart(1.6, 1.6, 0.8, -4.4, 5.8, 11.4, mats.eye, bodyPivot, null);
  makePart(1.6, 1.6, 0.8, 4.4, 5.8, 11.4, mats.eye, bodyPivot, null);

  // 弱点紋章（3か所：腰・背中中央・頭頂）
  const weakHip = makePart(4.2, 0.45, 4.2, 0, 5.95, -5.2, mats.weakPoint, bodyPivot, null);
  const weakBack = makePart(4.4, 0.45, 4.4, 0, 5.95, 1.2, mats.weakPoint, bodyPivot, null);
  const weakHead = makePart(4.0, 0.45, 3.8, 0, 6.15, 8.6, mats.weakPoint, bodyPivot, null);

  const weakPoints = [
    { mesh: weakHip, label: '腰' },
    { mesh: weakBack, label: '背中中央' },
    { mesh: weakHead, label: '頭頂' }
  ];

  // 前脚（左右）
  const frontLeftLeg = new THREE.Group();
  frontLeftLeg.position.set(6.8, -0.8, 6.2);
  bodyPivot.add(frontLeftLeg);
  makePart(3.0, 5.2, 3.4, 0.8, -2.0, 0.5, mats.frogSkin, frontLeftLeg, parts, { isFrogPart: true });

  const frontRightLeg = new THREE.Group();
  frontRightLeg.position.set(-6.8, -0.8, 6.2);
  bodyPivot.add(frontRightLeg);
  makePart(3.0, 5.2, 3.4, -0.8, -2.0, 0.5, mats.frogSkin, frontRightLeg, parts, { isFrogPart: true });

  // 巨大な後ろ脚（跳躍時に大きく後ろへ伸びる）
  function createHindLeg(side) {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 7.8, -0.4, -5.5);
    bodyPivot.add(legPivot);
    // 太もも
    makePart(4.2, 5.5, 8.5, side * 1.4, -0.8, -1.0, mats.frogSkin, legPivot, parts, { isFrogPart: true });
    // すね・水かき足
    makePart(3.4, 2.4, 9.5, side * 1.6, -3.6, -2.2, mats.stone, legPivot, parts, { isFrogPart: true });
    return legPivot;
  }
  const backLeftLeg = createHindLeg(1);
  const backRightLeg = createHindLeg(-1);

  const FROG_RADIUS = 26.0;
  let frogState = 'idle'; // 'idle' | 'crouch' | 'airborne' | 'landShake'
  let stateTimer = 0;
  let jumpVelY = 0;
  let jumpHorizSpeed = 0;
  let shakeOffTimer = 0;
  let leapCooldown = 1.2;
  let targetYaw = 0;

  function startFrogLeap(ctx, isHighLeap) {
    frogState = 'crouch';
    stateTimer = 0;
    jumpHorizSpeed = isHighLeap ? 20.0 : 14.0;
    jumpVelY = isHighLeap ? 52.0 : 28.0;
    if (isHighLeap) {
      ctx.setAlert('⚠ 蛙型巨像が大きくしゃがみ込んだ…高く跳ぶぞ！しがみつけ！', '#c0392b');
    }
  }

  return {
    id: 9,
    name: '巨像の体力（蛙型・全長 約44m）',
    groundMat: mats.swamp,
    groundHint: '状態：沼地（蛙型巨像に乗ると高く大跳躍する！しがみついて弱点を狙え！）',
    group,
    parts,
    weakPoints,

    reset(playerGroup, camera) {
      frogState = 'idle';
      stateTimer = 0;
      jumpVelY = 0;
      jumpHorizSpeed = 0;
      shakeOffTimer = 0;
      leapCooldown = 1.2;
      targetYaw = 0;
      playerGroup.position.set(0, 0, 40);
      frogColossus.position.set(0, 0, -48);
      frogColossus.rotation.set(0, 0, 0);
      bodyPivot.position.set(0, 5.2, 0);
      bodyPivot.rotation.set(0, 0, 0);
      backLeftLeg.rotation.set(0, 0, 0);
      backRightLeg.rotation.set(0, 0, 0);
      camera.position.set(0, 14, 70);
    },

    onPlayerTouch(mesh, ctx) {
      if (mesh && mesh.userData.isFrogPart && frogState === 'idle') {
        startFrogLeap(ctx, true);
      }
    },

    onWeakPointHit(ctx) {
      shakeOffTimer = 2.0;
      if (frogState === 'idle') {
        startFrogLeap(ctx, true);
      }
      ctx.setAlert('⚠ 蛙型巨像が激しく跳躍して暴れている！しがみつけ！', '#c0392b');
    },

    onDefeated() {
      shakeOffTimer = 0;
    },

    isShaking() {
      return shakeOffTimer > 0 || frogState === 'landShake';
    },

    update(delta, time, ctx) {
      if (ctx.bossDefeated) {
        frogColossus.position.y = THREE.MathUtils.lerp(frogColossus.position.y, 0, delta * 2.5);
        bodyPivot.position.y = THREE.MathUtils.lerp(bodyPivot.position.y, 3.0, delta * 1.4);
        bodyPivot.rotation.x = THREE.MathUtils.lerp(bodyPivot.rotation.x, 0.15, delta * 1.2);
        bodyPivot.rotation.z = THREE.MathUtils.lerp(bodyPivot.rotation.z, 0.2, delta * 1.2);
      } else {
        if (shakeOffTimer > 0) {
          shakeOffTimer = Math.max(0, shakeOffTimer - delta);
          bodyPivot.rotation.z = Math.sin(time * 22) * 0.28;
          if (shakeOffTimer === 0) bodyPivot.rotation.z = 0;
        }

        const playerOnFrog = Boolean(
          ctx.isGrabbing || (ctx.standingMesh && ctx.standingMesh.userData.isFrogPart)
        );
        const playerPos = ctx.playerPos || new THREE.Vector3(0, 0, 0);

        if (frogState === 'idle') {
          stateTimer += delta;
          const breathe = Math.sin(time * 2.8);
          bodyPivot.position.y = THREE.MathUtils.lerp(bodyPivot.position.y, 5.2 + breathe * 0.22, delta * 4);
          bodyPivot.rotation.x = THREE.MathUtils.lerp(bodyPivot.rotation.x, 0, delta * 4);
          backLeftLeg.rotation.x = THREE.MathUtils.lerp(backLeftLeg.rotation.x, 0, delta * 4);
          backRightLeg.rotation.x = THREE.MathUtils.lerp(backRightLeg.rotation.x, 0, delta * 4);

          // プレイヤーがいる方向や中央へ向きを合わせる
          const distFromCenter = Math.hypot(frogColossus.position.x, frogColossus.position.z);
          if (distFromCenter > 130) {
            targetYaw = Math.atan2(-frogColossus.position.x, -frogColossus.position.z);
          } else {
            targetYaw = Math.atan2(playerPos.x - frogColossus.position.x, playerPos.z - frogColossus.position.z);
          }
          targetYaw = helpers.avoidPillarsYaw(frogColossus.position, targetYaw, FROG_RADIUS, pillarObstacles, 30);
          frogColossus.rotation.y = helpers.lerpAngle(frogColossus.rotation.y, targetYaw, delta * 2.0);

          if (playerOnFrog) {
            leapCooldown -= delta;
            if (leapCooldown <= 0) {
              leapCooldown = 2.6;
              startFrogLeap(ctx, true);
            }
          } else if (stateTimer > 4.2) {
            startFrogLeap(ctx, false);
          }
        } else if (frogState === 'crouch') {
          stateTimer += delta;
          bodyPivot.position.y = THREE.MathUtils.lerp(bodyPivot.position.y, 3.0, delta * 9);
          bodyPivot.rotation.x = THREE.MathUtils.lerp(bodyPivot.rotation.x, -0.25, delta * 8);
          backLeftLeg.rotation.x = THREE.MathUtils.lerp(backLeftLeg.rotation.x, 0.45, delta * 8);
          backRightLeg.rotation.x = THREE.MathUtils.lerp(backRightLeg.rotation.x, 0.45, delta * 8);

          if (stateTimer >= 0.65) {
            frogState = 'airborne';
            stateTimer = 0;
            if (jumpVelY > 30) {
              ctx.setAlert('蛙型巨像が高く大跳躍した！振り落とされるな！', '#c0392b');
            }
          }
        } else if (frogState === 'airborne') {
          // 放物線ジャンプ（重力）
          jumpVelY -= 26.0 * delta;
          frogColossus.position.y += jumpVelY * delta;
          frogColossus.translateZ(jumpHorizSpeed * delta);

          // 空中でも柱を絶対にすり抜けない
          helpers.resolveCirclePillars(frogColossus.position, FROG_RADIUS, pillarObstacles, frogColossus.position.y, 1.5);

          // 跳躍ポーズ：上昇時は仰角＋後ろ脚をピーンと伸ばす
          const pitch = THREE.MathUtils.clamp(-jumpVelY * 0.018, -0.55, 0.45);
          bodyPivot.rotation.x = THREE.MathUtils.lerp(bodyPivot.rotation.x, pitch, delta * 5);
          bodyPivot.position.y = THREE.MathUtils.lerp(bodyPivot.position.y, 5.4, delta * 5);
          backLeftLeg.rotation.x = THREE.MathUtils.lerp(backLeftLeg.rotation.x, -1.15, delta * 7);
          backRightLeg.rotation.x = THREE.MathUtils.lerp(backRightLeg.rotation.x, -1.15, delta * 7);

          if (frogColossus.position.y <= 0) {
            frogColossus.position.y = 0;
            frogState = 'landShake';
            stateTimer = 0;
            if (ctx.standingMesh && ctx.standingMesh.userData.isFrogPart) {
              const flingDir = new THREE.Vector3(Math.cos(time * 10), 0.85, Math.sin(time * 10)).normalize();
              ctx.flingPlayer(flingDir, 18, '状態：【着地の衝撃で振り落とされた！】空中でR1/R2(Shift)を押し続けて！');
            }
          }
        } else if (frogState === 'landShake') {
          stateTimer += delta;
          bodyPivot.position.y = 3.8 + Math.sin(stateTimer * 28) * 0.45;
          bodyPivot.rotation.x = Math.sin(stateTimer * 24) * 0.16;
          backLeftLeg.rotation.x = THREE.MathUtils.lerp(backLeftLeg.rotation.x, 0.15, delta * 8);
          backRightLeg.rotation.x = THREE.MathUtils.lerp(backRightLeg.rotation.x, 0.15, delta * 8);

          if (stateTimer >= 0.75) {
            frogState = 'idle';
            stateTimer = 0;
            if (shakeOffTimer === 0) ctx.setAlert('', '#1a5c38');
          }
        }

        // 地上での柱押し戻し保証
        helpers.resolveCirclePillars(frogColossus.position, FROG_RADIUS, pillarObstacles, frogColossus.position.y, 1.5);
      }

      frogColossus.updateMatrixWorld(true);
    }
  };
};
