window.createStage10 = function (scene, mats, makePart, helpers) {
  const group = new THREE.Group();
  const parts = [];
  group.visible = false;
  scene.add(group);

  const pillarObstacles = [];
  const ramTargetPillars = [];

  // 猪型巨像が突進してぶつかる登れる石柱群
  const arenaPillars = [
    { x: -36, z: -26, h: 14 },
    { x: 36, z: -26, h: 14 },
    { x: -42, z: 28, h: 13 },
    { x: 42, z: 28, h: 15 },
    { x: 0, z: -60, h: 15 },
    { x: 0, z: 54, h: 13 },
    { x: -64, z: 0, h: 14 },
    { x: 64, z: 0, h: 14 }
  ];
  for (const p of arenaPillars) {
    makePart(7.0, p.h, 7.0, p.x, p.h / 2, p.z, mats.stone, group, parts, { isPillar: true });
    makePart(7.2, 1.6, 7.2, p.x, p.h - 0.8, p.z, mats.fur, group, null);
    const obs = { x: p.x, z: p.z, radius: Math.hypot(3.5, 3.5), height: p.h };
    pillarObstacles.push(obs);
    ramTargetPillars.push(obs);
  }

  // 外周の岩壁（装飾）
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    const radius = 112 + (i % 3) * 16;
    const h = 18 + (i % 4) * 8;
    const px = Math.cos(angle) * radius;
    const pz = Math.sin(angle) * radius;
    makePart(12, h, 9, px, h / 2, pz, mats.stone, group, null);
    pillarObstacles.push({ x: px, z: pz, radius: Math.hypot(6, 4.5), height: h });
  }

  // 猪型巨像本体（全長 約26m・重装甲の巨躯と巨大な牙）
  const boarColossus = new THREE.Group();
  group.add(boarColossus);

  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 7.4, 0);
  boarColossus.add(bodyPivot);

  // 分厚い胴体（剛毛＋背中の体毛たてがみ）
  makePart(10.5, 8.2, 17.5, 0, 1.4, 0, mats.boarFur, bodyPivot, parts, { isBoarPart: true });
  makePart(8.2, 2.2, 16.5, 0, 6.2, 0.5, mats.fur, bodyPivot, parts, { isBoarPart: true });
  // 肩の石装甲
  makePart(11.0, 4.0, 7.5, 0, 3.8, 4.5, mats.stone, bodyPivot, parts, { isBoarPart: true });

  // 頭部・鼻・巨大な2本の牙
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.8, 9.2);
  bodyPivot.add(headPivot);

  makePart(8.4, 6.6, 7.0, 0, 0.8, 2.5, mats.boarFur, headPivot, parts, { isBoarPart: true });
  makePart(5.6, 3.8, 4.5, 0, -0.4, 7.2, mats.stone, headPivot, parts, { isBoarPart: true });
  // 左右の巨大な曲がり牙
  makePart(1.3, 4.6, 1.6, -3.4, 0.4, 7.8, mats.tusk, headPivot, null);
  makePart(1.3, 4.6, 1.6, 3.4, 0.4, 7.8, mats.tusk, headPivot, null);
  // 耳（左右）
  makePart(1.4, 2.8, 1.8, -3.8, 4.4, 1.2, mats.boarFur, headPivot, null);
  makePart(1.4, 2.8, 1.8, 3.8, 4.4, 1.2, mats.boarFur, headPivot, null);
  // 目（左右）
  makePart(0.9, 0.9, 0.7, -3.2, 1.8, 5.8, mats.eye, headPivot, null);
  makePart(0.9, 0.9, 0.7, 3.2, 1.8, 5.8, mats.eye, headPivot, null);

  // 弱点紋章（3か所：腰・背中中央・頭頂）
  const weakHip = makePart(4.0, 0.45, 4.2, 0, 7.55, -5.2, mats.weakPoint, bodyPivot, null);
  const weakBack = makePart(4.2, 0.45, 4.4, 0, 7.55, 1.0, mats.weakPoint, bodyPivot, null);
  const weakHead = makePart(3.8, 0.45, 3.8, 0, 4.35, 2.5, mats.weakPoint, headPivot, null);

  const weakPoints = [
    { mesh: weakHip, label: '腰' },
    { mesh: weakBack, label: '背中中央' },
    { mesh: weakHead, label: '頭頂' }
  ];

  // 尻尾
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 1.6, -9.0);
  bodyPivot.add(tailPivot);
  makePart(2.2, 2.2, 6.0, 0, -1.0, -2.5, mats.fur, tailPivot, parts, { isBoarPart: true });

  // 頑丈な四肢
  function createBoarLeg(x, z) {
    const legPivot = new THREE.Group();
    legPivot.position.set(x, -1.0, z);
    bodyPivot.add(legPivot);
    makePart(3.4, 6.6, 3.8, 0, -3.2, 0, mats.boarFur, legPivot, parts, { isBoarPart: true });
    makePart(3.6, 1.6, 4.4, 0, -6.0, 0.4, mats.stone, legPivot, parts, { isBoarPart: true });
    return legPivot;
  }
  const frontLeftLeg = createBoarLeg(4.2, 5.6);
  const frontRightLeg = createBoarLeg(-4.2, 5.6);
  const backLeftLeg = createBoarLeg(4.0, -5.8);
  const backRightLeg = createBoarLeg(-4.0, -5.8);

  const BOAR_RADIUS = 12.0;
  let aiState = 'patrol'; // 'patrol' | 'ramPillar' | 'ramImpact' | 'stunned'
  let stateTimer = 0;
  let targetPillar = null;
  let shakeOffTimer = 0;
  let targetYaw = 0;

  function findNearestPillar(pos) {
    let best = ramTargetPillars[0];
    let bestDist = Infinity;
    for (const p of ramTargetPillars) {
      const d = Math.hypot(p.x - pos.x, p.z - pos.z);
      if (d > 14 && d < bestDist) {
        bestDist = d;
        best = p;
      }
    }
    return best;
  }

  function startPillarRam(ctx) {
    targetPillar = findNearestPillar(boarColossus.position);
    aiState = 'ramPillar';
    stateTimer = 0;
    ctx.setAlert('⚠ 猪型巨像が柱へ向かって猛突進！衝撃に備えてしがみつけ！', '#c0392b');
  }

  return {
    id: 10,
    name: '巨像の体力（猪型・全長 約26m）',
    groundMat: mats.canyonGround,
    groundHint: '状態：地上（猪型巨像に乗ると柱へ猛突進して振り落とそうとする！R1/R2(Shift)で耐えろ！）',
    group,
    parts,
    weakPoints,

    reset(playerGroup, camera) {
      aiState = 'patrol';
      stateTimer = 0;
      targetPillar = null;
      shakeOffTimer = 0;
      targetYaw = 0;
      playerGroup.position.set(0, 0, 22);
      boarColossus.position.set(0, 0, -28);
      boarColossus.rotation.set(0, 0, 0);
      bodyPivot.position.set(0, 7.4, 0);
      bodyPivot.rotation.set(0, 0, 0);
      headPivot.rotation.set(0, 0, 0);
      camera.position.set(0, 7, 38);
    },

    onPlayerTouch(mesh, ctx) {
      if (mesh && mesh.userData.isBoarPart && aiState === 'patrol') {
        startPillarRam(ctx);
      }
    },

    onWeakPointHit(ctx) {
      shakeOffTimer = 2.2;
      if (aiState !== 'ramPillar' && aiState !== 'ramImpact') {
        startPillarRam(ctx);
      }
    },

    onDefeated() {
      shakeOffTimer = 0;
    },

    isShaking() {
      return shakeOffTimer > 0 || aiState === 'ramImpact';
    },

    update(delta, time, ctx) {
      if (ctx.bossDefeated) {
        bodyPivot.position.y = THREE.MathUtils.lerp(bodyPivot.position.y, 3.6, delta * 1.2);
        bodyPivot.rotation.z = THREE.MathUtils.lerp(bodyPivot.rotation.z, Math.PI / 2 - 0.12, delta * 1.1);
      } else {
        stateTimer += delta;
        if (shakeOffTimer > 0) {
          shakeOffTimer = Math.max(0, shakeOffTimer - delta);
        }

        const playerOnBoar = Boolean(
          ctx.isGrabbing || (ctx.standingMesh && ctx.standingMesh.userData.isBoarPart)
        );
        const playerPos = ctx.playerPos || new THREE.Vector3(0, 0, 0);

        if (aiState === 'ramPillar' && targetPillar) {
          const toX = targetPillar.x - boarColossus.position.x;
          const toZ = targetPillar.z - boarColossus.position.z;
          const distToPillar = Math.hypot(toX, toZ);
          const ramYaw = Math.atan2(toX, toZ);

          boarColossus.rotation.y = helpers.lerpAngle(boarColossus.rotation.y, ramYaw, delta * 4.5);
          boarColossus.translateZ(delta * 23.0);

          // 猛突進アニメーション（頭を低く構える）
          const phase = time * 12.0;
          frontLeftLeg.rotation.x = Math.sin(phase) * 0.72;
          frontRightLeg.rotation.x = Math.sin(phase + 0.35) * 0.72;
          backLeftLeg.rotation.x = -Math.sin(phase) * 0.72;
          backRightLeg.rotation.x = -Math.sin(phase + 0.35) * 0.72;
          headPivot.rotation.x = THREE.MathUtils.lerp(headPivot.rotation.x, 0.32, delta * 6);
          bodyPivot.position.y = 7.4 + Math.abs(Math.sin(phase)) * 0.9;

          // 柱に衝突したら（すり抜ける直前で停止）大衝撃で振り落とす！
          const impactDist = BOAR_RADIUS + targetPillar.radius + 1.8;
          if (distToPillar <= impactDist || stateTimer > 5.0) {
            helpers.resolveCirclePillars(boarColossus.position, BOAR_RADIUS, pillarObstacles, 0, 1.5);
            aiState = 'ramImpact';
            stateTimer = 0;
            shakeOffTimer = Math.max(shakeOffTimer, 1.6);
            ctx.setAlert('💥 猪型巨像が柱に激突！強烈な衝撃が襲う！', '#c0392b');

            if (ctx.standingMesh && ctx.standingMesh.userData.isBoarPart) {
              const flingDir = new THREE.Vector3(Math.sin(boarColossus.rotation.y), 0.85, Math.cos(boarColossus.rotation.y)).normalize();
              ctx.flingPlayer(flingDir, 22, '状態：【柱への激突で吹き飛ばされた！】R1/R2(Shift)でしがみついて！');
            }
          } else {
            // 他の柱はすり抜けない
            helpers.resolveCirclePillars(boarColossus.position, BOAR_RADIUS, pillarObstacles, 0, 1.5);
          }
        } else if (aiState === 'ramImpact') {
          // 激突の反動と激しい揺れ
          const rattle = Math.sin(time * 28);
          bodyPivot.rotation.x = -0.25 + rattle * 0.22;
          bodyPivot.rotation.z = Math.cos(time * 24) * 0.32;
          headPivot.rotation.x = -0.3 + rattle * 0.2;
          boarColossus.translateZ(-delta * 4.5 * Math.max(0, 1 - stateTimer * 1.4));
          helpers.resolveCirclePillars(boarColossus.position, BOAR_RADIUS, pillarObstacles, 0, 1.5);

          if (ctx.standingMesh && ctx.standingMesh.userData.isBoarPart) {
            const flingDir = new THREE.Vector3(Math.cos(time * 12), 0.8, Math.sin(time * 12)).normalize();
            ctx.flingPlayer(flingDir, 20, '状態：【激突の衝撃で振り落とされた！】R1/R2(Shift)でしがみついて！');
          }

          if (stateTimer >= 1.5) {
            aiState = 'stunned';
            stateTimer = 0;
            bodyPivot.rotation.set(0, 0, 0);
            ctx.setAlert('猪型巨像が激突でひるんでいる！今が攻撃のチャンス！', '#1a5c38');
          }
        } else if (aiState === 'stunned') {
          // 柱激突後のひるみ（2.6秒間攻撃チャンス）
          bodyPivot.position.y = THREE.MathUtils.lerp(bodyPivot.position.y, 6.8, delta * 4);
          headPivot.rotation.x = 0.25 + Math.sin(time * 5) * 0.08;
          headPivot.rotation.y = Math.sin(time * 4) * 0.22;
          frontLeftLeg.rotation.x = THREE.MathUtils.lerp(frontLeftLeg.rotation.x, 0, delta * 5);
          frontRightLeg.rotation.x = THREE.MathUtils.lerp(frontRightLeg.rotation.x, 0, delta * 5);
          backLeftLeg.rotation.x = THREE.MathUtils.lerp(backLeftLeg.rotation.x, 0, delta * 5);
          backRightLeg.rotation.x = THREE.MathUtils.lerp(backRightLeg.rotation.x, 0, delta * 5);

          if (stateTimer >= 2.6) {
            headPivot.rotation.set(0, 0, 0);
            if (playerOnBoar) {
              startPillarRam(ctx);
            } else {
              aiState = 'patrol';
              stateTimer = 0;
              ctx.setAlert('', '#1a5c38');
            }
          }
        } else {
          // 通常パトロール走行
          const distFromCenter = Math.hypot(boarColossus.position.x, boarColossus.position.z);
          if (distFromCenter > 78) {
            targetYaw = Math.atan2(-boarColossus.position.x, -boarColossus.position.z);
          } else {
            targetYaw = Math.atan2(playerPos.x - boarColossus.position.x, playerPos.z - boarColossus.position.z) + Math.PI * 0.3;
          }

          targetYaw = helpers.avoidPillarsYaw(boarColossus.position, targetYaw, BOAR_RADIUS, pillarObstacles, 18);
          boarColossus.rotation.y = helpers.lerpAngle(boarColossus.rotation.y, targetYaw, delta * 2.0);
          boarColossus.translateZ(delta * 10.5);
          helpers.resolveCirclePillars(boarColossus.position, BOAR_RADIUS, pillarObstacles, 0, 1.5);

          const phase = time * 6.0;
          frontLeftLeg.rotation.x = Math.sin(phase) * 0.45;
          frontRightLeg.rotation.x = -Math.sin(phase) * 0.45;
          backLeftLeg.rotation.x = -Math.sin(phase) * 0.45;
          backRightLeg.rotation.x = Math.sin(phase) * 0.45;
          bodyPivot.position.y = 7.4 + Math.abs(Math.sin(phase)) * 0.4;
          headPivot.rotation.x = Math.sin(phase) * 0.08;

          if (playerOnBoar && stateTimer > 1.2) {
            startPillarRam(ctx);
          }
        }
      }

      boarColossus.updateMatrixWorld(true);
    }
  };
};
