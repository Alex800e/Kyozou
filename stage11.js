window.createStage11 = function (scene, mats, makePart, helpers) {
  const group = new THREE.Group();
  const parts = [];
  group.visible = false;
  scene.add(group);

  const pillarObstacles = [];

  // サバンナの登れる古代石柱
  const ancientPillars = [
    { x: -42, z: -30, h: 18 },
    { x: 42, z: -30, h: 20 },
    { x: -48, z: 30, h: 17 },
    { x: 48, z: 30, h: 19 },
    { x: 0, z: -68, h: 20 },
    { x: 0, z: 62, h: 18 },
    { x: -74, z: 0, h: 20 },
    { x: 74, z: 0, h: 19 }
  ];
  for (const p of ancientPillars) {
    makePart(7.0, p.h, 7.0, p.x, p.h / 2, p.z, mats.stone, group, parts, { isPillar: true });
    makePart(7.2, 1.8, 7.2, p.x, p.h - 0.9, p.z, mats.fur, group, null);
    pillarObstacles.push({ x: p.x, z: p.z, radius: Math.hypot(3.5, 3.5), height: p.h });
  }

  // 外周の岩壁（装飾）
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    const radius = 124 + (i % 3) * 16;
    const h = 24 + (i % 4) * 9;
    const px = Math.cos(angle) * radius;
    const pz = Math.sin(angle) * radius;
    makePart(12, h, 9, px, h / 2, pz, mats.stone, group, null);
    pillarObstacles.push({ x: px, z: pz, radius: Math.hypot(6, 4.5), height: h });
  }

  // 象型巨像本体（全高 約28m・巨大な耳と長い鼻で振り払う）
  const elephantColossus = new THREE.Group();
  group.add(elephantColossus);

  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 13.0, 0);
  elephantColossus.add(bodyPivot);

  // 巨大な胴体＋背中の体毛
  makePart(15.0, 12.0, 22.0, 0, 2.5, -1.0, mats.elephantSkin, bodyPivot, parts, { isElephantPart: true });
  makePart(12.8, 2.2, 20.5, 0, 9.2, -1.0, mats.fur, bodyPivot, parts, { isElephantPart: true });

  // 頭部
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 5.2, 10.5);
  bodyPivot.add(headPivot);

  makePart(11.5, 10.5, 9.8, 0, 1.5, 3.2, mats.elephantSkin, headPivot, parts, { isElephantPart: true });
  makePart(9.6, 1.8, 8.2, 0, 7.2, 2.6, mats.fur, headPivot, parts, { isElephantPart: true });
  // 目（左右）
  makePart(1.1, 1.1, 0.8, -5.2, 2.4, 7.8, mats.eye, headPivot, null);
  makePart(1.1, 1.1, 0.8, 5.2, 2.4, 7.8, mats.eye, headPivot, null);
  // 2本の長大な牙
  makePart(1.6, 1.6, 11.5, -3.8, -2.0, 11.5, mats.tusk, headPivot, null);
  makePart(1.6, 1.6, 11.5, 3.8, -2.0, 11.5, mats.tusk, headPivot, null);

  // 左右の大きな耳
  const leftEarPivot = new THREE.Group();
  leftEarPivot.position.set(5.8, 2.2, 2.0);
  headPivot.add(leftEarPivot);
  makePart(7.8, 9.8, 1.4, 3.6, -0.5, 0, mats.elephantSkin, leftEarPivot, parts, { isElephantPart: true });

  const rightEarPivot = new THREE.Group();
  rightEarPivot.position.set(-5.8, 2.2, 2.0);
  headPivot.add(rightEarPivot);
  makePart(7.8, 9.8, 1.4, -3.6, -0.5, 0, mats.elephantSkin, rightEarPivot, parts, { isElephantPart: true });

  // 長くしなる象の鼻（2関節：背中へ振り上げてプレイヤーを払い落とす！）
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

  // 極太の四肢
  function createElephantLeg(x, z, mat) {
    const legPivot = new THREE.Group();
    legPivot.position.set(x, -2.0, z);
    bodyPivot.add(legPivot);
    makePart(4.8, 12.0, 5.2, 0, -5.5, 0, mat, legPivot, parts, { isElephantPart: true });
    makePart(5.2, 2.2, 5.6, 0, -10.4, 0.2, mats.stone, legPivot, parts, { isElephantPart: true });
    return legPivot;
  }
  const frontLeftLeg = createElephantLeg(5.2, 6.2, mats.fur);
  const frontRightLeg = createElephantLeg(-5.2, 6.2, mats.elephantSkin);
  const backLeftLeg = createElephantLeg(5.2, -7.8, mats.elephantSkin);
  const backRightLeg = createElephantLeg(-5.2, -7.8, mats.fur);

  const ELEPHANT_RADIUS = 16.5;
  let trunkSweepTimer = 0;
  const TRUNK_SWEEP_DURATION = 2.6;
  let sweepCooldown = 2.0;
  let targetYaw = 0;

  function triggerTrunkSweep(ctx) {
    trunkSweepTimer = TRUNK_SWEEP_DURATION;
    ctx.setAlert('⚠ 象型巨像が長い鼻を背中へ振り回して払い落とそうとしている！しがみつけ！', '#c0392b');
  }

  return {
    id: 11,
    name: '巨像の体力（象型・全高 約28m）',
    groundMat: mats.savanna,
    groundHint: '状態：サバンナ（石柱から飛び乗るか脚から登れ！象の鼻の払い落としに注意！）',
    group,
    parts,
    weakPoints,

    reset(playerGroup, camera) {
      trunkSweepTimer = 0;
      sweepCooldown = 2.0;
      targetYaw = 0;
      playerGroup.position.set(0, 0, 26);
      elephantColossus.position.set(0, 0, -34);
      elephantColossus.rotation.set(0, 0, 0);
      bodyPivot.position.set(0, 13.0, 0);
      bodyPivot.rotation.set(0, 0, 0);
      headPivot.rotation.set(0, 0, 0);
      trunkPivot1.rotation.set(0, 0, 0);
      trunkPivot2.rotation.set(0, 0, 0);
      camera.position.set(0, 8, 44);
    },

    onPlayerTouch(mesh, ctx) {
      if (mesh && mesh.userData.isElephantPart && trunkSweepTimer === 0) {
        triggerTrunkSweep(ctx);
      }
    },

    onWeakPointHit(ctx) {
      triggerTrunkSweep(ctx);
    },

    onDefeated() {
      trunkSweepTimer = 0;
    },

    isShaking() {
      return trunkSweepTimer > 0;
    },

    update(delta, time, ctx) {
      if (ctx.bossDefeated) {
        bodyPivot.position.y = THREE.MathUtils.lerp(bodyPivot.position.y, 6.2, delta * 0.9);
        bodyPivot.rotation.z = THREE.MathUtils.lerp(bodyPivot.rotation.z, Math.PI / 2 - 0.12, delta * 0.85);
        trunkPivot1.rotation.x = THREE.MathUtils.lerp(trunkPivot1.rotation.x, 0.2, delta * 1.0);
        trunkPivot2.rotation.x = THREE.MathUtils.lerp(trunkPivot2.rotation.x, 0.2, delta * 1.0);
      } else if (trunkSweepTimer > 0) {
        trunkSweepTimer = Math.max(0, trunkSweepTimer - delta);
        const progress = 1 - (trunkSweepTimer / TRUNK_SWEEP_DURATION);

        // 象の鼻を頭上〜背中側へ大きく反らし、左右に激しく薙ぎ払うアクション！
        const sweepAngle = Math.sin(progress * Math.PI * 4) * 1.05;
        trunkPivot1.rotation.x = THREE.MathUtils.lerp(trunkPivot1.rotation.x, -2.25, delta * 7);
        trunkPivot1.rotation.z = sweepAngle;
        trunkPivot2.rotation.x = THREE.MathUtils.lerp(trunkPivot2.rotation.x, -0.75, delta * 7);
        trunkPivot2.rotation.z = sweepAngle * 0.85;

        headPivot.rotation.y = sweepAngle * 0.35;
        headPivot.rotation.x = -0.2 + Math.cos(time * 12) * 0.12;
        leftEarPivot.rotation.y = 0.55 + Math.sin(time * 14) * 0.35;
        rightEarPivot.rotation.y = -0.55 - Math.sin(time * 14) * 0.35;
        bodyPivot.rotation.z = Math.sin(time * 14) * 0.14;

        // 鼻の薙ぎ払い中、しがみつかずに立っているプレイヤーを吹き飛ばす！
        if (progress > 0.22 && ctx.standingMesh && ctx.standingMesh.userData.isElephantPart) {
          const flingDir = new THREE.Vector3(Math.cos(time * 11), 0.78, Math.sin(time * 11)).normalize();
          ctx.flingPlayer(flingDir, 21, '状態：【象の鼻で払い落とされた！】R1/R2(Shift)でしっかりしがみつけ！');
        }

        if (trunkSweepTimer === 0) {
          headPivot.rotation.set(0, 0, 0);
          bodyPivot.rotation.set(0, 0, 0);
          sweepCooldown = 3.2;
          ctx.setAlert('', '#c0392b');
        }
      } else {
        const playerOnElephant = Boolean(
          ctx.isGrabbing || (ctx.standingMesh && ctx.standingMesh.userData.isElephantPart)
        );
        if (playerOnElephant) {
          sweepCooldown -= delta;
          if (sweepCooldown <= 0) {
            triggerTrunkSweep(ctx);
          }
        }

        const walkSpeed = 4.8;
        const distFromCenter = Math.hypot(elephantColossus.position.x, elephantColossus.position.z);
        if (distFromCenter > 88) {
          targetYaw = Math.atan2(-elephantColossus.position.x, -elephantColossus.position.z);
        } else {
          targetYaw = elephantColossus.rotation.y + delta * 0.14;
        }

        targetYaw = helpers.avoidPillarsYaw(elephantColossus.position, targetYaw, ELEPHANT_RADIUS, pillarObstacles, 20);
        elephantColossus.rotation.y = helpers.lerpAngle(elephantColossus.rotation.y, targetYaw, delta * 1.5);
        elephantColossus.translateZ(delta * walkSpeed);

        // 柱を絶対にすり抜けないハード押し戻し
        helpers.resolveCirclePillars(elephantColossus.position, ELEPHANT_RADIUS, pillarObstacles, 0, 1.8);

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
