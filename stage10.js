window.createStage10 = function (scene, mats, makePart, helpers) {
  const group = new THREE.Group();
  const parts = [];
  group.visible = false;
  scene.add(group);

  const pillarObstacles = [];
  const ramTargetPillars = [];

  // 2倍サイズの猪型巨像が突進してぶつかる登れる石柱群
  const arenaPillars = [
    { x: -66, z: -48, h: 24 },
    { x: 66, z: -48, h: 24 },
    { x: -76, z: 50, h: 22 },
    { x: 76, z: 50, h: 26 },
    { x: 0, z: -108, h: 26 },
    { x: 0, z: 98, h: 24 },
    { x: -114, z: 0, h: 25 },
    { x: 114, z: 0, h: 25 }
  ];
  for (const p of arenaPillars) {
    makePart(8.5, p.h, 8.5, p.x, p.h / 2, p.z, mats.stone, group, parts, { isPillar: true });
    makePart(8.6, 2.0, 8.6, p.x, p.h - 1.0, p.z, mats.fur, group, null);
    const obs = { x: p.x, z: p.z, radius: Math.hypot(4.25, 4.25), height: p.h };
    pillarObstacles.push(obs);
    ramTargetPillars.push(obs);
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

  // 猪型巨像本体（2倍スケール：全長 約52m）
  const boarColossus = new THREE.Group();
  boarColossus.scale.setScalar(2);
  group.add(boarColossus);

  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 7.4, 0);
  boarColossus.add(bodyPivot);

  // 分厚い胴体（剛毛＋背中の体毛たてがみ）
  makePart(10.5, 8.2, 17.5, 0, 1.4, 0, mats.boarFur, bodyPivot, parts, { isBoarPart: true });
  makePart(8.2, 2.2, 16.5, 0, 6.2, 0.5, mats.fur, bodyPivot, parts, { isBoarPart: true });
  makePart(11.0, 4.0, 7.5, 0, 3.8, 4.5, mats.stone, bodyPivot, parts, { isBoarPart: true });

  // 頭部・鼻・巨大な2本の牙
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.8, 9.2);
  bodyPivot.add(headPivot);

  makePart(8.4, 6.6, 7.0, 0, 0.8, 2.5, mats.boarFur, headPivot, parts, { isBoarPart: true });
  makePart(5.6, 3.8, 4.5, 0, -0.4, 7.2, mats.stone, headPivot, parts, { isBoarPart: true });
  makePart(1.3, 4.6, 1.6, -3.4, 0.4, 7.8, mats.tusk, headPivot, null);
  makePart(1.3, 4.6, 1.6, 3.4, 0.4, 7.8, mats.tusk, headPivot, null);
  makePart(1.4, 2.8, 1.8, -3.8, 4.4, 1.2, mats.boarFur, headPivot, null);
  makePart(1.4, 2.8, 1.8, 3.8, 4.4, 1.2, mats.boarFur, headPivot, null);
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

  const BOAR_RADIUS = 24.0;
  let aiState = 'patrol'; // 'patrol' | 'windup' | 'ramPillar' | 'frozen'
  let stateTimer = 0;
  let targetPillar = null;
  let forceFlingOnImpact = false;
  let targetYaw = 0;

  // 迫力のある大突進のため、最も遠い柱をターゲットに選ぶ
  function findFarthestPillar(pos) {
    let best = ramTargetPillars[0];
    let maxDist = -1;
    for (const p of ramTargetPillars) {
      const d = Math.hypot(p.x - pos.x, p.z - pos.z);
      if (d > maxDist) {
        maxDist = d;
        best = p;
      }
    }
    return best;
  }

  function startPillarRam(ctx, forceFling) {
    targetPillar = findFarthestPillar(boarColossus.position);
    aiState = 'windup';
    stateTimer = 0;
    forceFlingOnImpact = forceFling;
    ctx.setAlert('⚠ 猪型巨像が後ずさりしながら前足で地面を蹴っている…遠い柱へ猛突進するぞ！', '#c0392b');
  }

  return {
    id: 10,
    name: '巨像の体力（猪型・全長 約52m）',
    groundMat: mats.canyonGround,
    groundHint: '状態：地上（猪型巨像に掴まると柱へ突進！ぶつかった後の3秒間がチャンス！）',
    group,
    parts,
    weakPoints,
    sight: { node: headPivot, pattern: 'smashCharge', range: 120, warnText: '🐗 猪型巨像が前足で地面を掻いた！柱ごと粉砕する一直線突進が来るぞ！' },
    lure: {
      customLure(delta, time, pPos, ctx) {
        if (aiState === 'frozen') return;
        const dx = pPos.x - boarColossus.position.x;
        const dz = pPos.z - boarColossus.position.z;
        const dist = Math.hypot(dx, dz);
        const chargeYaw = Math.atan2(dx, dz);
        boarColossus.rotation.y = helpers.lerpAngle(boarColossus.rotation.y, chargeYaw, delta * 4.5);

        // 武器の光に反応して主人公めがけて猛突進！
        if (dist > 14) {
          boarColossus.translateZ(delta * 26.0);
          helpers.resolveCirclePillars(boarColossus.position, BOAR_RADIUS, pillarObstacles, 0, 2.0);
        }
        const phase = time * 14.0;
        frontLeftLeg.rotation.x = Math.sin(phase) * 0.78;
        frontRightLeg.rotation.x = Math.sin(phase + 0.35) * 0.78;
        backLeftLeg.rotation.x = -Math.sin(phase) * 0.78;
        backRightLeg.rotation.x = -Math.sin(phase + 0.35) * 0.78;
        headPivot.rotation.x = 0.34;
        bodyPivot.position.y = 7.4 + Math.abs(Math.sin(phase)) * 0.9;
        if (ctx) ctx.setAlert('🐗 武器の光に反応した猪型巨像が主人公めがけて猛突進してくる！', '#c0392b');
      }
    },

    reset(playerGroup, camera) {
      aiState = 'patrol';
      stateTimer = 0;
      targetPillar = null;
      forceFlingOnImpact = false;
      targetYaw = 0;
      playerGroup.position.set(0, 0, 40);
      boarColossus.position.set(0, 0, -52);
      boarColossus.rotation.set(0, 0, 0);
      bodyPivot.position.set(0, 7.4, 0);
      bodyPivot.rotation.set(0, 0, 0);
      headPivot.rotation.set(0, 0, 0);
      camera.position.set(0, 14, 72);
    },

    onPlayerTouch(mesh, ctx) {
      if (mesh && mesh.userData.isBoarPart && aiState === 'patrol') {
        startPillarRam(ctx, false);
      }
    },

    onWeakPointHit(ctx) {
      // 弱点を突いたら必ず柱に突進して、衝突時に絶対に吹き飛ばす！
      startPillarRam(ctx, true);
    },

    onDefeated() {
      aiState = 'patrol';
      forceFlingOnImpact = false;
    },

    isShaking() {
      return aiState === 'ramPillar' || aiState === 'windup';
    },

    update(delta, time, ctx) {
      if (ctx.bossDefeated) {
        bodyPivot.position.y = THREE.MathUtils.lerp(bodyPivot.position.y, 3.6, delta * 1.2);
        bodyPivot.rotation.z = THREE.MathUtils.lerp(bodyPivot.rotation.z, Math.PI / 2 - 0.12, delta * 1.1);
      } else {
        stateTimer += delta;

        const playerOnBoar = Boolean(
          (ctx.isGrabbing && ctx.grabbedMesh && ctx.grabbedMesh.userData.isBoarPart) ||
          (ctx.standingMesh && ctx.standingMesh.userData.isBoarPart)
        );
        const playerPos = ctx.playerPos || new THREE.Vector3(0, 0, 0);

        if (aiState === 'windup' && targetPillar) {
          // 予備動作：遠い柱を狙って後ずさりしながら、前足で地面を力強く蹴る！
          const toX = targetPillar.x - boarColossus.position.x;
          const toZ = targetPillar.z - boarColossus.position.z;
          const ramYaw = Math.atan2(toX, toZ);

          boarColossus.rotation.y = helpers.lerpAngle(boarColossus.rotation.y, ramYaw, delta * 5.0);
          // ゆっくり後ずさりする
          boarColossus.translateZ(-delta * 6.5);
          helpers.resolveCirclePillars(boarColossus.position, BOAR_RADIUS, pillarObstacles, 0, 2.0);

          // 前足で地面をザッザッと蹴るアニメーション＋頭を低く構える
          const pawPhase = stateTimer * 14.0;
          frontRightLeg.rotation.x = -0.35 + Math.max(0, Math.sin(pawPhase)) * 1.15;
          frontLeftLeg.rotation.x = -0.15 + Math.max(0, Math.sin(pawPhase + Math.PI)) * 0.55;
          backLeftLeg.rotation.x = THREE.MathUtils.lerp(backLeftLeg.rotation.x, -0.25, delta * 6);
          backRightLeg.rotation.x = THREE.MathUtils.lerp(backRightLeg.rotation.x, -0.25, delta * 6);
          headPivot.rotation.x = 0.36 + Math.sin(pawPhase) * 0.1;
          bodyPivot.position.y = 6.9 + Math.abs(Math.sin(pawPhase)) * 0.25;
          bodyPivot.rotation.x = 0.1;

          if (stateTimer >= 1.55) {
            aiState = 'ramPillar';
            stateTimer = 0;
            bodyPivot.rotation.x = 0;
            if (forceFlingOnImpact) {
              ctx.setAlert('🔥 弱点を突かれた猪型巨像が遠い柱へ超高速突進！吹き飛ばされるぞ！', '#c0392b');
            } else {
              ctx.setAlert('🔥 猪型巨像が遠い柱へ向かって大突進！しがみついて耐えろ！', '#c0392b');
            }
          }
        } else if (aiState === 'ramPillar' && targetPillar) {
          const toX = targetPillar.x - boarColossus.position.x;
          const toZ = targetPillar.z - boarColossus.position.z;
          const distToPillar = Math.hypot(toX, toZ);
          let ramYaw = Math.atan2(toX, toZ);

          // 途中の別の柱は避けつつ、ターゲットの遠い柱へ一直線に大突進！
          const otherPillars = pillarObstacles.filter((p) => p !== targetPillar);
          ramYaw = helpers.avoidPillarsYaw(boarColossus.position, ramYaw, BOAR_RADIUS, otherPillars, 18);

          boarColossus.rotation.y = helpers.lerpAngle(boarColossus.rotation.y, ramYaw, delta * 4.5);
          boarColossus.translateZ(delta * 42.0);

          const phase = time * 15.0;
          frontLeftLeg.rotation.x = Math.sin(phase) * 0.8;
          frontRightLeg.rotation.x = Math.sin(phase + 0.35) * 0.8;
          backLeftLeg.rotation.x = -Math.sin(phase) * 0.8;
          backRightLeg.rotation.x = -Math.sin(phase + 0.35) * 0.8;
          headPivot.rotation.x = THREE.MathUtils.lerp(headPivot.rotation.x, 0.35, delta * 6);
          bodyPivot.position.y = 7.4 + Math.abs(Math.sin(phase)) * 1.1;

          const impactDist = BOAR_RADIUS + targetPillar.radius + 2.8;
          if (distToPillar <= impactDist || stateTimer > 9.0) {
            helpers.resolveCirclePillars(boarColossus.position, BOAR_RADIUS, pillarObstacles, 0, 2.0);
            aiState = 'frozen';
            stateTimer = 0;

            // 弱点を突いた突進なら掴んでいても絶対に吹き飛ばす！通常突進は立っていれば吹き飛ばす
            if (forceFlingOnImpact && playerOnBoar) {
              const flingDir = new THREE.Vector3(Math.sin(boarColossus.rotation.y), 0.85, Math.cos(boarColossus.rotation.y)).normalize();
              ctx.flingPlayer(flingDir, 32, '状態：【柱への激突で吹き飛ばされた！】猪は3秒間動けない！');
            } else if (!forceFlingOnImpact && ctx.standingMesh && ctx.standingMesh.userData.isBoarPart) {
              const flingDir = new THREE.Vector3(Math.sin(boarColossus.rotation.y), 0.85, Math.cos(boarColossus.rotation.y)).normalize();
              ctx.flingPlayer(flingDir, 24, '状態：【柱への激突で吹き飛ばされた！】R1/R2(Shift)でしがみついて！');
            }

            forceFlingOnImpact = false;
            ctx.setAlert('💥 猪型巨像が遠い柱に大激突！3秒間その場で固まっている！', '#1a5c38');
          } else {
            helpers.resolveCirclePillars(boarColossus.position, BOAR_RADIUS, pillarObstacles, 0, 2.0);
          }
        } else if (aiState === 'frozen') {
          // 柱にぶつかったら3秒間その場で固まる
          bodyPivot.position.y = THREE.MathUtils.lerp(bodyPivot.position.y, 7.0, delta * 6);
          bodyPivot.rotation.set(0, 0, 0);
          headPivot.rotation.x = THREE.MathUtils.lerp(headPivot.rotation.x, 0.25, delta * 6);
          frontLeftLeg.rotation.x = THREE.MathUtils.lerp(frontLeftLeg.rotation.x, 0, delta * 8);
          frontRightLeg.rotation.x = THREE.MathUtils.lerp(frontRightLeg.rotation.x, 0, delta * 8);
          backLeftLeg.rotation.x = THREE.MathUtils.lerp(backLeftLeg.rotation.x, 0, delta * 8);
          backRightLeg.rotation.x = THREE.MathUtils.lerp(backRightLeg.rotation.x, 0, delta * 8);

          if (stateTimer >= 3.0) {
            // 3秒後に徘徊へ移行
            aiState = 'patrol';
            stateTimer = 0;
            headPivot.rotation.set(0, 0, 0);
            ctx.setAlert('猪型巨像が徘徊を始めた！', '#1a5c38');
          }
        } else {
          // 徘徊（パトロール）
          const distFromCenter = Math.hypot(boarColossus.position.x, boarColossus.position.z);
          if (distFromCenter > 135) {
            targetYaw = Math.atan2(-boarColossus.position.x, -boarColossus.position.z);
          } else {
            targetYaw = Math.atan2(playerPos.x - boarColossus.position.x, playerPos.z - boarColossus.position.z) + Math.PI * 0.35;
          }

          targetYaw = helpers.avoidPillarsYaw(boarColossus.position, targetYaw, BOAR_RADIUS, pillarObstacles, 26);
          boarColossus.rotation.y = helpers.lerpAngle(boarColossus.rotation.y, targetYaw, delta * 2.0);
          boarColossus.translateZ(delta * 11.5);
          helpers.resolveCirclePillars(boarColossus.position, BOAR_RADIUS, pillarObstacles, 0, 2.0);

          const phase = time * 6.0;
          frontLeftLeg.rotation.x = Math.sin(phase) * 0.45;
          frontRightLeg.rotation.x = -Math.sin(phase) * 0.45;
          backLeftLeg.rotation.x = -Math.sin(phase) * 0.45;
          backRightLeg.rotation.x = Math.sin(phase) * 0.45;
          bodyPivot.position.y = 7.4 + Math.abs(Math.sin(phase)) * 0.4;
          headPivot.rotation.x = Math.sin(phase) * 0.08;

          // 徘徊中にプレイヤーが掴んだら、また柱にぶつかるアクションを実行！
          if (playerOnBoar && stateTimer > 0.6) {
            startPillarRam(ctx, false);
          }
        }
      }

      boarColossus.updateMatrixWorld(true);
    }
  };
};
