window.createStage7 = function (scene, mats, makePart, helpers) {
  const group = new THREE.Group();
  const parts = [];
  group.visible = false;
  scene.add(group);

  const pillarObstacles = [];

  // サバンナの登れる高い石柱（2倍サイズのキリン型巨像に合わせて配置）
  const savannaPillars = [
    { x: -68, z: -52, h: 44 },
    { x: 68, z: -52, h: 48 },
    { x: -84, z: 48, h: 42 },
    { x: 84, z: 48, h: 50 },
    { x: 0, z: -118, h: 48 },
    { x: 0, z: 108, h: 44 },
    { x: -126, z: -4, h: 52 },
    { x: 126, z: -4, h: 50 }
  ];
  for (const p of savannaPillars) {
    makePart(8.0, p.h, 8.0, p.x, p.h / 2, p.z, mats.stone, group, parts, { isPillar: true });
    makePart(8.1, 2.0, 8.1, p.x, p.h - 1.0, p.z, mats.fur, group, null);
    pillarObstacles.push({ x: p.x, z: p.z, radius: Math.hypot(4.0, 4.0), height: p.h });
  }

  // 外周の岩柱（装飾）
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    const radius = 205 + (i % 3) * 20;
    const h = 34 + (i % 4) * 12;
    const px = Math.cos(angle) * radius;
    const pz = Math.sin(angle) * radius;
    makePart(14, h, 10, px, h / 2, pz, mats.stone, group, null);
    pillarObstacles.push({ x: px, z: pz, radius: Math.hypot(7, 5), height: h });
  }

  // キリン型巨像本体（2倍スケール：全高 約104m）
  const giraffeColossus = new THREE.Group();
  giraffeColossus.scale.setScalar(2);
  group.add(giraffeColossus);

  // 後ろ足で立ち上がるための支点（後脚の付け根付近に配置）
  const rearPivot = new THREE.Group();
  rearPivot.position.set(0, 22.0, -5.8);
  giraffeColossus.add(rearPivot);

  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 0, 5.8);
  rearPivot.add(bodyPivot);

  // 胴体（模様は体にぴったり沿わせてめり込みを完全防止）
  makePart(8.5, 7.2, 16.5, 0, 1.2, 0, mats.giraffeBody, bodyPivot, parts, { isGiraffePart: true });
  makePart(7.2, 2.0, 15.0, 0, 5.2, -0.5, mats.fur, bodyPivot, parts, { isGiraffePart: true });
  makePart(8.54, 2.4, 3.2, 0, 2.2, 3.8, mats.giraffeSpot, bodyPivot, null);
  makePart(8.54, 2.2, 3.0, 0, 0.2, -2.5, mats.giraffeSpot, bodyPivot, null);
  makePart(8.54, 2.0, 2.8, 0, 2.5, -5.8, mats.giraffeSpot, bodyPivot, null);

  // 長大な首（定期的に低く下げてくれる）
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 4.5, 6.8);
  bodyPivot.add(neckPivot);

  makePart(4.6, 22.0, 5.0, 0, 11.0, 0, mats.giraffeBody, neckPivot, parts, { isGiraffePart: true });
  makePart(3.8, 21.0, 1.6, 0, 11.0, -2.8, mats.fur, neckPivot, parts, { isGiraffePart: true });
  makePart(4.64, 2.6, 2.8, 0, 6.0, 0.4, mats.giraffeSpot, neckPivot, null);
  makePart(4.64, 2.6, 2.8, 0, 13.5, 0.4, mats.giraffeSpot, neckPivot, null);

  // 頭部
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 22.5, 1.2);
  neckPivot.add(headPivot);

  makePart(4.6, 4.0, 7.6, 0, 0.5, 2.0, mats.giraffeBody, headPivot, parts, { isGiraffePart: true });
  makePart(3.2, 2.4, 4.2, 0, -0.2, 6.8, mats.stone, headPivot, parts, { isGiraffePart: true });
  makePart(0.8, 2.8, 0.8, -1.2, 3.6, 0.2, mats.stone, headPivot, null);
  makePart(0.8, 2.8, 0.8, 1.2, 3.6, 0.2, mats.stone, headPivot, null);
  makePart(2.2, 0.9, 1.2, -3.0, 2.0, -0.6, mats.giraffeSpot, headPivot, null);
  makePart(2.2, 0.9, 1.2, 3.0, 2.0, -0.6, mats.giraffeSpot, headPivot, null);
  makePart(0.8, 0.8, 0.6, -2.2, 1.0, 3.8, mats.eye, headPivot, null);
  makePart(0.8, 0.8, 0.6, 2.2, 1.0, 3.8, mats.eye, headPivot, null);

  // 弱点紋章（3か所：背中・首の中ほど・頭頂）
  const weakBack = makePart(4.4, 0.45, 4.8, 0, 6.45, -3.5, mats.weakPoint, bodyPivot, null);
  const weakNeck = makePart(3.6, 4.4, 0.45, 0, 11.5, -3.75, mats.weakPoint, neckPivot, null);
  const weakHead = makePart(3.4, 0.45, 3.6, 0, 2.75, 2.2, mats.weakPoint, headPivot, null);

  const weakPoints = [
    { mesh: weakBack, label: '背中' },
    { mesh: weakNeck, label: '首の中ほど' },
    { mesh: weakHead, label: '頭頂' }
  ];

  // 尾
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 1.5, -8.4);
  bodyPivot.add(tailPivot);
  makePart(1.8, 10.5, 1.8, 0, -5.0, -0.6, mats.fur, tailPivot, parts, { isGiraffePart: true });

  // 前脚（bodyPivotに付属：立ち上がり時に高く上がる）
  function createFrontLeg(x, z, mat) {
    const legPivot = new THREE.Group();
    legPivot.position.set(x, 0, z);
    bodyPivot.add(legPivot);
    makePart(3.0, 22.0, 3.4, 0, -11.0, 0, mat, legPivot, parts, { isGiraffePart: true });
    makePart(3.4, 2.0, 4.2, 0, -21.0, 0.3, mats.stone, legPivot, parts, { isGiraffePart: true });
    return legPivot;
  }

  // 後脚（giraffeColossus直下に配置：後ろ足2本で立ち上がる支えになる）
  function createBackLeg(x, z, mat) {
    const legPivot = new THREE.Group();
    legPivot.position.set(x, 22.0, z);
    giraffeColossus.add(legPivot);
    makePart(3.0, 22.0, 3.4, 0, -11.0, 0, mat, legPivot, parts, { isGiraffePart: true });
    makePart(3.4, 2.0, 4.2, 0, -21.0, 0.3, mats.stone, legPivot, parts, { isGiraffePart: true });
    return legPivot;
  }

  const frontLeftLeg = createFrontLeg(3.4, 5.8, mats.fur);
  const frontRightLeg = createFrontLeg(-3.4, 5.8, mats.giraffeBody);
  const backLeftLeg = createBackLeg(3.2, -5.8, mats.giraffeBody);
  const backRightLeg = createBackLeg(-3.2, -5.8, mats.fur);

  const GIRAFFE_RADIUS = 27.0;
  let aiState = 'walk'; // 'walk' | 'lowerNeck' | 'rearSlam'
  let stateTimer = 0;
  let rearSlamTimer = 0;
  let hasSlammed = false;
  let targetYaw = 0;

  return {
    id: 7,
    name: '巨像の体力（キリン型・全高 約104m）',
    groundMat: mats.savanna,
    groundHint: '状態：サバンナ（高い石柱から飛び乗るか、長い脚や下がった首からよじ登れ！）',
    group,
    parts,
    weakPoints,
    sight: { node: headPivot, pattern: 'skyLaser', range: 155, warnText: '🦒 キリン型巨像の頭上から超長距離レーザーが薙ぎ払うぞ！' },
    lure: { node: giraffeColossus, speed: 9.5, minDist: 32, radius: GIRAFFE_RADIUS, obstacles: pillarObstacles },

    reset(playerGroup, camera) {
      aiState = 'walk';
      stateTimer = 0;
      rearSlamTimer = 0;
      hasSlammed = false;
      targetYaw = 0;
      playerGroup.position.set(0, 0, 44);
      giraffeColossus.position.set(0, 0, -56);
      giraffeColossus.rotation.set(0, 0, 0);
      rearPivot.position.set(0, 22.0, -5.8);
      rearPivot.rotation.set(0, 0, 0);
      bodyPivot.rotation.set(0, 0, 0);
      neckPivot.rotation.set(0.22, 0, 0);
      headPivot.rotation.set(0, 0, 0);
      camera.position.set(0, 16, 78);
    },

    onPlayerTouch() {
      // 特別トリガーなし
    },

    onWeakPointHit(ctx) {
      aiState = 'rearSlam';
      rearSlamTimer = 0;
      hasSlammed = false;
      ctx.setAlert('⚠ キリン型巨像が後ろ足2本で立ち上がった！前足を叩きつけるぞ！', '#c0392b');
    },

    onDefeated() {
      aiState = 'walk';
      rearSlamTimer = 0;
    },

    isShaking() {
      return aiState === 'rearSlam';
    },

    update(delta, time, ctx) {
      if (ctx.bossDefeated) {
        rearPivot.position.y = THREE.MathUtils.lerp(rearPivot.position.y, 6.0, delta * 0.9);
        rearPivot.rotation.z = THREE.MathUtils.lerp(rearPivot.rotation.z, Math.PI / 2 - 0.12, delta * 0.9);
        rearPivot.rotation.x = THREE.MathUtils.lerp(rearPivot.rotation.x, 0, delta * 1.0);
        neckPivot.rotation.x = THREE.MathUtils.lerp(neckPivot.rotation.x, 0.3, delta * 0.9);
      } else if (aiState === 'rearSlam') {
        rearSlamTimer += delta;

        if (rearSlamTimer < 1.15) {
          // 後ろ足2本で高く立ち上がる
          const t = rearSlamTimer / 1.15;
          rearPivot.rotation.x = THREE.MathUtils.lerp(rearPivot.rotation.x, -0.78 * t, delta * 7);
          frontLeftLeg.rotation.x = THREE.MathUtils.lerp(frontLeftLeg.rotation.x, 0.65, delta * 6);
          frontRightLeg.rotation.x = THREE.MathUtils.lerp(frontRightLeg.rotation.x, 0.55, delta * 6);
          backLeftLeg.rotation.x = THREE.MathUtils.lerp(backLeftLeg.rotation.x, -0.15, delta * 5);
          backRightLeg.rotation.x = THREE.MathUtils.lerp(backRightLeg.rotation.x, -0.15, delta * 5);
          neckPivot.rotation.x = THREE.MathUtils.lerp(neckPivot.rotation.x, 0.05, delta * 5);
        } else if (rearSlamTimer < 1.55) {
          // 前足を地面へ勢いよく叩きつける！
          rearPivot.rotation.x = THREE.MathUtils.lerp(rearPivot.rotation.x, 0.04, delta * 16);
          frontLeftLeg.rotation.x = THREE.MathUtils.lerp(frontLeftLeg.rotation.x, -0.12, delta * 14);
          frontRightLeg.rotation.x = THREE.MathUtils.lerp(frontRightLeg.rotation.x, -0.12, delta * 14);
          backLeftLeg.rotation.x = THREE.MathUtils.lerp(backLeftLeg.rotation.x, 0, delta * 10);
          backRightLeg.rotation.x = THREE.MathUtils.lerp(backRightLeg.rotation.x, 0, delta * 10);

          if (!hasSlammed && rearSlamTimer >= 1.42) {
            hasSlammed = true;
            // しがみついていても絶対に叩き落とす！
            const playerOnGiraffe = Boolean(
              ctx.isGrabbing || (ctx.standingMesh && ctx.standingMesh.userData.isGiraffePart)
            );
            if (playerOnGiraffe) {
              const flingDir = new THREE.Vector3(Math.cos(time * 9), 0.72, Math.sin(time * 9)).normalize();
              ctx.flingPlayer(flingDir, 28, '状態：【前足の叩きつけ衝撃で叩き落とされた！】');
            }
            ctx.setAlert('💥 キリン型巨像が前足を地面に叩きつけた！', '#c0392b');
          }
        } else {
          // 衝撃の余韻から通常歩行へ戻る
          rearPivot.rotation.x = THREE.MathUtils.lerp(rearPivot.rotation.x, 0, delta * 8);
          frontLeftLeg.rotation.x = THREE.MathUtils.lerp(frontLeftLeg.rotation.x, 0, delta * 6);
          frontRightLeg.rotation.x = THREE.MathUtils.lerp(frontRightLeg.rotation.x, 0, delta * 6);
          if (rearSlamTimer >= 2.2) {
            rearPivot.rotation.x = 0;
            aiState = 'walk';
            stateTimer = 0;
            ctx.setAlert('', '#c0392b');
          }
        }
      } else {
        rearPivot.rotation.x = THREE.MathUtils.lerp(rearPivot.rotation.x, 0, delta * 5);
        stateTimer += delta;
        if (aiState === 'walk' && stateTimer > 8.0) {
          aiState = 'lowerNeck';
          stateTimer = 0;
          ctx.setAlert('キリン型巨像が首を低く下げた！首から登るチャンス！', '#1a5c38');
        } else if (aiState === 'lowerNeck' && stateTimer > 4.5) {
          aiState = 'walk';
          stateTimer = 0;
          ctx.setAlert('', '#1a5c38');
        }

        if (aiState === 'lowerNeck') {
          neckPivot.rotation.x = THREE.MathUtils.lerp(neckPivot.rotation.x, 1.32, delta * 2.2);
          neckPivot.rotation.z = THREE.MathUtils.lerp(neckPivot.rotation.z, 0, delta * 4);
          headPivot.rotation.x = THREE.MathUtils.lerp(headPivot.rotation.x, -0.5, delta * 2.5);
          frontLeftLeg.rotation.x = THREE.MathUtils.lerp(frontLeftLeg.rotation.x, 0.18, delta * 3);
          frontRightLeg.rotation.x = THREE.MathUtils.lerp(frontRightLeg.rotation.x, -0.18, delta * 3);
          backLeftLeg.rotation.x = THREE.MathUtils.lerp(backLeftLeg.rotation.x, 0, delta * 3);
          backRightLeg.rotation.x = THREE.MathUtils.lerp(backRightLeg.rotation.x, 0, delta * 3);
        } else {
          const walkSpeed = 7.5;
          const distFromCenter = Math.hypot(giraffeColossus.position.x, giraffeColossus.position.z);
          if (distFromCenter > 150) {
            targetYaw = Math.atan2(-giraffeColossus.position.x, -giraffeColossus.position.z);
          } else {
            targetYaw = giraffeColossus.rotation.y + delta * 0.16;
          }

          targetYaw = helpers.avoidPillarsYaw(giraffeColossus.position, targetYaw, GIRAFFE_RADIUS, pillarObstacles, 28);
          giraffeColossus.rotation.y = helpers.lerpAngle(giraffeColossus.rotation.y, targetYaw, delta * 1.8);
          giraffeColossus.translateZ(delta * walkSpeed);

          helpers.resolveCirclePillars(giraffeColossus.position, GIRAFFE_RADIUS, pillarObstacles, 0, 2.0);

          const stride = Math.sin(time * 2.2);
          frontLeftLeg.rotation.x = stride * 0.34;
          backLeftLeg.rotation.x = stride * 0.30;
          frontRightLeg.rotation.x = -stride * 0.34;
          backRightLeg.rotation.x = -stride * 0.30;

          neckPivot.rotation.x = THREE.MathUtils.lerp(neckPivot.rotation.x, 0.24 + Math.cos(time * 2.2) * 0.08, delta * 3);
          neckPivot.rotation.z = THREE.MathUtils.lerp(neckPivot.rotation.z, Math.sin(time * 1.1) * 0.06, delta * 3);
          headPivot.rotation.x = THREE.MathUtils.lerp(headPivot.rotation.x, 0, delta * 3);
          bodyPivot.rotation.z = Math.cos(time * 2.2) * 0.04;
          tailPivot.rotation.z = Math.sin(time * 3.0) * 0.2;
        }
      }

      giraffeColossus.updateMatrixWorld(true);
    }
  };
};
