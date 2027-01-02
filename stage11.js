window.createStage11 = function (scene, mats, makePart, helpers) {
  const group = new THREE.Group();
  const parts = [];
  group.visible = false;
  scene.add(group);

  const pillarObstacles = [];

  // サバンナの登れる古代石柱（2倍サイズの象型巨像に合わせて配置）
  const ancientPillars = [
    { x: -78, z: -56, h: 36 },
    { x: 78, z: -56, h: 38 },
    { x: -90, z: 56, h: 34 },
    { x: 90, z: 56, h: 38 },
    { x: 0, z: -126, h: 40 },
    { x: 0, z: 116, h: 36 },
    { x: -136, z: 0, h: 40 },
    { x: 136, z: 0, h: 38 }
  ];
  for (const p of ancientPillars) {
    makePart(8.5, p.h, 8.5, p.x, p.h / 2, p.z, mats.stone, group, parts, { isPillar: true });
    makePart(8.6, 2.0, 8.6, p.x, p.h - 1.0, p.z, mats.fur, group, null);
    pillarObstacles.push({ x: p.x, z: p.z, radius: Math.hypot(4.25, 4.25), height: p.h });
  }

  // 外周の岩壁（装飾）
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    const radius = 215 + (i % 3) * 20;
    const h = 34 + (i % 4) * 12;
    const px = Math.cos(angle) * radius;
    const pz = Math.sin(angle) * radius;
    makePart(14, h, 10, px, h / 2, pz, mats.stone, group, null);
    pillarObstacles.push({ x: px, z: pz, radius: Math.hypot(7, 5), height: h });
  }

  // 象型巨像本体（2倍スケール：全高 約56m）
  const elephantColossus = new THREE.Group();
  elephantColossus.scale.setScalar(2);
  group.add(elephantColossus);

  // 後ろ足2本で立ち上がるための支点
  const rearPivot = new THREE.Group();
  rearPivot.position.set(0, 13.0, -7.8);
  elephantColossus.add(rearPivot);

  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 0, 7.8);
  rearPivot.add(bodyPivot);

  // 巨大な胴体＋背中の体毛
  makePart(15.0, 12.0, 22.0, 0, 2.5, -1.0, mats.elephantSkin, bodyPivot, parts, { isElephantPart: true });
  makePart(12.8, 2.2, 20.5, 0, 9.2, -1.0, mats.fur, bodyPivot, parts, { isElephantPart: true });

  // 頭部（isElephantHeadフラグ付き：頭弱点時に乗ると鼻で振り払う）
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 5.2, 10.5);
  bodyPivot.add(headPivot);

  makePart(11.5, 10.5, 9.8, 0, 1.5, 3.2, mats.elephantSkin, headPivot, parts, { isElephantPart: true, isElephantHead: true });
  makePart(9.6, 1.8, 8.2, 0, 7.2, 2.6, mats.fur, headPivot, parts, { isElephantPart: true, isElephantHead: true });
  makePart(1.1, 1.1, 0.8, -5.2, 2.4, 7.8, mats.eye, headPivot, null);
  makePart(1.1, 1.1, 0.8, 5.2, 2.4, 7.8, mats.eye, headPivot, null);
  makePart(1.6, 1.6, 11.5, -3.8, -2.0, 11.5, mats.tusk, headPivot, null);
  makePart(1.6, 1.6, 11.5, 3.8, -2.0, 11.5, mats.tusk, headPivot, null);

  // 左右の大きな耳
  const leftEarPivot = new THREE.Group();
  leftEarPivot.position.set(5.8, 2.2, 2.0);
  headPivot.add(leftEarPivot);
  makePart(7.8, 9.8, 1.4, 3.6, -0.5, 0, mats.elephantSkin, leftEarPivot, parts, { isElephantPart: true, isElephantHead: true });

  const rightEarPivot = new THREE.Group();
  rightEarPivot.position.set(-5.8, 2.2, 2.0);
  headPivot.add(rightEarPivot);
  makePart(7.8, 9.8, 1.4, -3.6, -0.5, 0, mats.elephantSkin, rightEarPivot, parts, { isElephantPart: true, isElephantHead: true });

  // 長くしなる象の鼻（2関節）
  const trunkPivot1 = new THREE.Group();
  trunkPivot1.position.set(0, -1.2, 8.2);
  headPivot.add(trunkPivot1);
  makePart(3.8, 9.5, 3.8, 0, -4.5, 0.6, mats.elephantSkin, trunkPivot1, parts, { isElephantPart: true });

  const trunkPivot2 = new THREE.Group();
  trunkPivot2.position.set(0, -9.2, 0.6);
  trunkPivot1.add(trunkPivot2);
  makePart(2.8, 9.5, 2.8, 0, -4.5, 0.4, mats.elephantSkin, trunkPivot2, parts, { isElephantPart: true });

  // 弱点紋章（3か所：背中・首元・頭頂）
  const weakBack = makePart(4.6, 0.45, 5.0, 0, 10.55, -5.5, mats.weakPoint, bodyPivot, null);
  const weakNeck = makePart(4.4, 0.45, 4.4, 0, 10.55, 5.2, mats.weakPoint, bodyPivot, null);
  const weakHead = makePart(4.2, 0.45, 4.2, 0, 8.35, 2.6, mats.weakPoint, headPivot, null);

  const weakPoints = [
    { mesh: weakBack, label: '背中' },
    { mesh: weakNeck, label: '首元' },
    { mesh: weakHead, label: '頭頂' }
  ];

  // 尻尾
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 1.5, -12.2);
  bodyPivot.add(tailPivot);
  makePart(1.8, 9.5, 1.8, 0, -4.5, -0.4, mats.fur, tailPivot, parts, { isElephantPart: true });

  // 前脚（bodyPivotに付属：立ち上がり時に高く持ち上がる）
  function createFrontLeg(x, z, mat) {
    const legPivot = new THREE.Group();
    legPivot.position.set(x, -2.0, z);
    bodyPivot.add(legPivot);
    makePart(4.8, 12.0, 5.2, 0, -5.5, 0, mat, legPivot, parts, { isElephantPart: true });
    makePart(5.2, 2.2, 5.6, 0, -10.4, 0.2, mats.stone, legPivot, parts, { isElephantPart: true });
    return legPivot;
  }

  // 後脚（elephantColossus直下：後ろ足2本で立ち上がる支え）
  function createBackLeg(x, z, mat) {
    const legPivot = new THREE.Group();
    legPivot.position.set(x, 11.0, z);
    elephantColossus.add(legPivot);
    makePart(4.8, 12.0, 5.2, 0, -5.5, 0, mat, legPivot, parts, { isElephantPart: true });
    makePart(5.2, 2.2, 5.6, 0, -10.4, 0.2, mats.stone, legPivot, parts, { isElephantPart: true });
    return legPivot;
  }

  const frontLeftLeg = createFrontLeg(5.2, 6.2, mats.fur);
  const frontRightLeg = createFrontLeg(-5.2, 6.2, mats.elephantSkin);
  const backLeftLeg = createBackLeg(5.2, -7.8, mats.elephantSkin);
  const backRightLeg = createBackLeg(-5.2, -7.8, mats.fur);

  const ELEPHANT_RADIUS = 33.0;
  let aiState = 'walk'; // 'walk' | 'rearSlam' | 'trunkSweep'
  let actionTimer = 0;
  let hasSlammed = false;
  let headSweepCooldown = 0;
  let targetYaw = 0;

  return {
    id: 11,
    name: '巨像の体力（象型・全高 約56m）',
    groundMat: mats.savanna,
    groundHint: '状態：サバンナ（石柱から飛び乗るか脚から登れ！弱点を突くと前足叩きつけが来る！）',
    group,
    parts,
    weakPoints,
    sight: { node: headPivot, pattern: 'roarQuakeStomp', range: 130, warnText: '🐘 象型巨像が鼻を高く上げて咆哮する！衝撃波と落石が来るぞ！' },
    lure: { node: elephantColossus, speed: 8.5, minDist: 36, radius: ELEPHANT_RADIUS, obstacles: pillarObstacles },

    reset(playerGroup, camera) {
      aiState = 'walk';
      actionTimer = 0;
      hasSlammed = false;
      headSweepCooldown = 0;
      targetYaw = 0;
      playerGroup.position.set(0, 0, 52);
      elephantColossus.position.set(0, 0, -64);
      elephantColossus.rotation.set(0, 0, 0);
      rearPivot.position.set(0, 13.0, -7.8);
      rearPivot.rotation.set(0, 0, 0);
      bodyPivot.rotation.set(0, 0, 0);
      headPivot.rotation.set(0, 0, 0);
      trunkPivot1.rotation.set(0, 0, 0);
      trunkPivot2.rotation.set(0, 0, 0);
      camera.position.set(0, 16, 86);
    },

    onPlayerTouch(mesh, ctx) {
      // 頭の弱点が出ている状態で頭に来たら鼻で振り払う
      if (aiState === 'walk' && ctx.activeWeakIndex === 2 && mesh && mesh.userData.isElephantHead && headSweepCooldown <= 0) {
        aiState = 'trunkSweep';
        actionTimer = 0;
        ctx.setAlert('⚠ 象型巨像が頭のプレイヤーを長い鼻で振り払おうとしている！しがみつけ！', '#c0392b');
      }
    },

    onWeakPointHit(ctx) {
      // 弱点を突かれたら後ろ足2本で立ち上がり、前足を地面に叩きつけて絶対に叩き落とす！
      aiState = 'rearSlam';
      actionTimer = 0;
      hasSlammed = false;
      ctx.setAlert('⚠ 象型巨像が後ろ足2本で立ち上がった！前足を叩きつけるぞ！', '#c0392b');
    },

    onDefeated() {
      aiState = 'walk';
      actionTimer = 0;
    },

    isShaking() {
      return aiState === 'rearSlam' || aiState === 'trunkSweep';
    },

    update(delta, time, ctx) {
      if (headSweepCooldown > 0) {
        headSweepCooldown = Math.max(0, headSweepCooldown - delta);
      }

      if (ctx.bossDefeated) {
        rearPivot.position.y = THREE.MathUtils.lerp(rearPivot.position.y, 6.2, delta * 0.9);
        rearPivot.rotation.z = THREE.MathUtils.lerp(rearPivot.rotation.z, Math.PI / 2 - 0.12, delta * 0.85);
        rearPivot.rotation.x = THREE.MathUtils.lerp(rearPivot.rotation.x, 0, delta * 1.0);
        trunkPivot1.rotation.x = THREE.MathUtils.lerp(trunkPivot1.rotation.x, 0.2, delta * 1.0);
        trunkPivot2.rotation.x = THREE.MathUtils.lerp(trunkPivot2.rotation.x, 0.2, delta * 1.0);
      } else if (aiState === 'rearSlam') {
        actionTimer += delta;

        if (actionTimer < 1.2) {
          // 後ろ足2本で高く立ち上がり、鼻を天へ振り上げる
          const t = actionTimer / 1.2;
          rearPivot.rotation.x = THREE.MathUtils.lerp(rearPivot.rotation.x, -0.76 * t, delta * 7);
          frontLeftLeg.rotation.x = THREE.MathUtils.lerp(frontLeftLeg.rotation.x, 0.65, delta * 6);
          frontRightLeg.rotation.x = THREE.MathUtils.lerp(frontRightLeg.rotation.x, 0.58, delta * 6);
          trunkPivot1.rotation.x = THREE.MathUtils.lerp(trunkPivot1.rotation.x, -1.65, delta * 6);
          trunkPivot2.rotation.x = THREE.MathUtils.lerp(trunkPivot2.rotation.x, -0.65, delta * 6);
          leftEarPivot.rotation.y = 0.75;
          rightEarPivot.rotation.y = -0.75;
        } else if (actionTimer < 1.65) {
          // 前足を地面へ強烈に叩きつける！
          rearPivot.rotation.x = THREE.MathUtils.lerp(rearPivot.rotation.x, 0.05, delta * 16);
          frontLeftLeg.rotation.x = THREE.MathUtils.lerp(frontLeftLeg.rotation.x, -0.1, delta * 14);
          frontRightLeg.rotation.x = THREE.MathUtils.lerp(frontRightLeg.rotation.x, -0.1, delta * 14);
          trunkPivot1.rotation.x = THREE.MathUtils.lerp(trunkPivot1.rotation.x, 0.2, delta * 10);
          trunkPivot2.rotation.x = THREE.MathUtils.lerp(trunkPivot2.rotation.x, 0.1, delta * 10);

          if (!hasSlammed && actionTimer >= 1.48) {
            hasSlammed = true;
            // しがみついていても絶対に叩き落とす！
            const playerOnElephant = Boolean(
              ctx.isGrabbing || (ctx.standingMesh && ctx.standingMesh.userData.isElephantPart)
            );
            if (playerOnElephant) {
              const flingDir = new THREE.Vector3(Math.cos(time * 9), 0.72, Math.sin(time * 9)).normalize();
              ctx.flingPlayer(flingDir, 30, '状態：【前足の叩きつけ衝撃で叩き落とされた！】');
            }
            ctx.setAlert('💥 象型巨像が前足を地面に叩きつけた！', '#c0392b');
          }
        } else {
          rearPivot.rotation.x = THREE.MathUtils.lerp(rearPivot.rotation.x, 0, delta * 8);
          frontLeftLeg.rotation.x = THREE.MathUtils.lerp(frontLeftLeg.rotation.x, 0, delta * 6);
          frontRightLeg.rotation.x = THREE.MathUtils.lerp(frontRightLeg.rotation.x, 0, delta * 6);
          if (actionTimer >= 2.3) {
            rearPivot.rotation.x = 0;
            aiState = 'walk';
            actionTimer = 0;
            ctx.setAlert('', '#c0392b');
          }
        }
      } else if (aiState === 'trunkSweep') {
        actionTimer += delta;
        const duration = 2.4;
        const progress = Math.min(1, actionTimer / duration);

        // 頭の上へ長い鼻を大きく振り上げて左右に薙ぎ払う！
        const sweepAngle = Math.sin(progress * Math.PI * 4) * 1.1;
        trunkPivot1.rotation.x = THREE.MathUtils.lerp(trunkPivot1.rotation.x, -2.35, delta * 7);
        trunkPivot1.rotation.z = sweepAngle;
        trunkPivot2.rotation.x = THREE.MathUtils.lerp(trunkPivot2.rotation.x, -0.8, delta * 7);
        trunkPivot2.rotation.z = sweepAngle * 0.85;

        headPivot.rotation.y = sweepAngle * 0.35;
        headPivot.rotation.x = -0.18 + Math.cos(time * 12) * 0.12;
        leftEarPivot.rotation.y = 0.6 + Math.sin(time * 14) * 0.35;
        rightEarPivot.rotation.y = -0.6 - Math.sin(time * 14) * 0.35;

        if (progress > 0.22 && ctx.standingMesh && ctx.standingMesh.userData.isElephantPart) {
          const flingDir = new THREE.Vector3(Math.cos(time * 11), 0.78, Math.sin(time * 11)).normalize();
          ctx.flingPlayer(flingDir, 24, '状態：【象の鼻で払い落とされた！】R1/R2(Shift)でしがみついて！');
        }

        if (actionTimer >= duration) {
          headPivot.rotation.set(0, 0, 0);
          aiState = 'walk';
          actionTimer = 0;
          headSweepCooldown = 3.2;
          ctx.setAlert('', '#c0392b');
        }
      } else {
        rearPivot.rotation.x = THREE.MathUtils.lerp(rearPivot.rotation.x, 0, delta * 5);

        // 頭の弱点（3つ目）が出ている状態でプレイヤーが頭に来たら鼻で振り払う！
        const onHead = Boolean(
          (ctx.grabbedMesh && ctx.grabbedMesh.userData.isElephantHead) ||
          (ctx.standingMesh && ctx.standingMesh.userData.isElephantHead)
        );
        if (ctx.activeWeakIndex === 2 && onHead && headSweepCooldown <= 0) {
          aiState = 'trunkSweep';
          actionTimer = 0;
          ctx.setAlert('⚠ 象型巨像が頭のプレイヤーを長い鼻で振り払おうとしている！しがみつけ！', '#c0392b');
        }

        const walkSpeed = 6.2;
        const distFromCenter = Math.hypot(elephantColossus.position.x, elephantColossus.position.z);
        if (distFromCenter > 155) {
          targetYaw = Math.atan2(-elephantColossus.position.x, -elephantColossus.position.z);
        } else {
          targetYaw = elephantColossus.rotation.y + delta * 0.14;
        }

        targetYaw = helpers.avoidPillarsYaw(elephantColossus.position, targetYaw, ELEPHANT_RADIUS, pillarObstacles, 30);
        elephantColossus.rotation.y = helpers.lerpAngle(elephantColossus.rotation.y, targetYaw, delta * 1.5);
        elephantColossus.translateZ(delta * walkSpeed);

        helpers.resolveCirclePillars(elephantColossus.position, ELEPHANT_RADIUS, pillarObstacles, 0, 2.0);

        const stride = Math.sin(time * 1.8);
        frontLeftLeg.rotation.x = stride * 0.28;
        backRightLeg.rotation.x = stride * 0.28;
        frontRightLeg.rotation.x = -stride * 0.28;
        backLeftLeg.rotation.x = -stride * 0.28;

        bodyPivot.rotation.z = Math.cos(time * 1.8) * 0.04;
        leftEarPivot.rotation.y = 0.25 + Math.sin(time * 2.2) * 0.18;
        rightEarPivot.rotation.y = -0.25 - Math.sin(time * 2.2) * 0.18;
        trunkPivot1.rotation.x = THREE.MathUtils.lerp(trunkPivot1.rotation.x, -0.15 + Math.sin(time * 1.6) * 0.15, delta * 3);
        trunkPivot1.rotation.z = THREE.MathUtils.lerp(trunkPivot1.rotation.z, Math.sin(time * 1.2) * 0.12, delta * 3);
        trunkPivot2.rotation.x = THREE.MathUtils.lerp(trunkPivot2.rotation.x, -0.2 + Math.cos(time * 1.6) * 0.15, delta * 3);
        trunkPivot2.rotation.z = THREE.MathUtils.lerp(trunkPivot2.rotation.z, Math.sin(time * 1.2) * 0.14, delta * 3);
        tailPivot.rotation.z = Math.sin(time * 2.8) * 0.2;
      }

      elephantColossus.updateMatrixWorld(true);
    }
  };
};
