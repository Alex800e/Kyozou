window.createStage15 = function (scene, mats, makePart, helpers) {
  const group = new THREE.Group();
  const parts = [];
  group.visible = false;
  scene.add(group);

  const pillarObstacles = [];

  // 霊峰の登れる鳥居風石柱
  const shrinePillars = [
    { x: -66, z: -48, h: 24 },
    { x: 66, z: -48, h: 26 },
    { x: -76, z: 48, h: 22 },
    { x: 76, z: 48, h: 25 },
    { x: 0, z: -108, h: 26 },
    { x: 0, z: 98, h: 23 },
    { x: -112, z: 0, h: 26 },
    { x: 112, z: 0, h: 25 }
  ];
  for (const p of shrinePillars) {
    makePart(8.0, p.h, 8.0, p.x, p.h / 2, p.z, mats.stone, group, parts, { isPillar: true });
    makePart(9.8, 1.8, 8.4, p.x, p.h - 0.9, p.z, mats.foxTip, group, null);
    pillarObstacles.push({ x: p.x, z: p.z, radius: Math.hypot(4.0, 4.0), height: p.h });
  }

  // 外周の岩柱（装飾）
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    const radius = 190 + (i % 3) * 18;
    const h = 28 + (i % 4) * 10;
    const px = Math.cos(angle) * radius;
    const pz = Math.sin(angle) * radius;
    makePart(14, h, 10, px, h / 2, pz, mats.stone, group, null);
    pillarObstacles.push({ x: px, z: pz, radius: Math.hypot(7, 5), height: h });
  }

  // 九尾の狐型巨像（2倍スケール：全長 約62m・扇状に広がる9本の巨大な尾）
  const foxColossus = new THREE.Group();
  foxColossus.scale.setScalar(2);
  group.add(foxColossus);

  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 9.4, 0);
  foxColossus.add(bodyPivot);

  // 優美でしなやかな狐の胴体（白金色の毛並み＋背中の体毛）
  makePart(8.4, 6.2, 16.5, 0, 1.2, 0, mats.foxFur, bodyPivot, parts, { isFoxPart: true });
  makePart(6.8, 1.8, 14.5, 0, 4.6, -0.5, mats.fur, bodyPivot, parts, { isFoxPart: true });
  // 首元のふさふさ襟巻き毛
  makePart(9.4, 5.2, 5.5, 0, 2.2, 6.8, mats.foxFur, bodyPivot, parts, { isFoxPart: true });

  // 狐の頭部（鋭いマズル・長いピンと立った耳・紅いアクセント）
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 4.2, 9.0);
  bodyPivot.add(headPivot);

  makePart(6.2, 5.0, 6.2, 0, 1.2, 2.4, mats.foxFur, headPivot, parts, { isFoxPart: true });
  makePart(3.4, 2.6, 5.6, 0, 0.2, 7.6, mats.foxFur, headPivot, parts, { isFoxPart: true });
  makePart(1.6, 1.2, 1.2, 0, 0.6, 10.6, mats.cerberusFur, headPivot, null);
  // 大きな三角の狐耳（左右）
  makePart(1.6, 5.2, 2.0, -2.4, 5.2, 1.4, mats.foxFur, headPivot, null);
  makePart(1.6, 2.0, 2.1, -2.4, 7.2, 1.4, mats.foxTip, headPivot, null);
  makePart(1.6, 5.2, 2.0, 2.4, 5.2, 1.4, mats.foxFur, headPivot, null);
  makePart(1.6, 2.0, 2.1, 2.4, 7.2, 1.4, mats.foxTip, headPivot, null);
  // 鋭く光る目
  makePart(0.9, 0.7, 0.6, -2.2, 1.8, 5.5, mats.redEye, headPivot, null);
  makePart(0.9, 0.7, 0.6, 2.2, 1.8, 5.5, mats.redEye, headPivot, null);

  // 9本の扇状に広がる巨大な尾！（それぞれ独立して揺らめく）
  const tailPivots = [];
  for (let i = 0; i < 9; i++) {
    const ratio = (i - 4) / 4; // -1 .. +1
    const tPivot = new THREE.Group();
    tPivot.position.set(ratio * 2.8, 2.8 + (1 - Math.abs(ratio)) * 1.4, -8.2);
    const baseYaw = ratio * 0.95;
    const basePitch = 0.45 + (1 - Math.abs(ratio)) * 0.35;
    tPivot.rotation.set(basePitch, baseYaw, 0);
    bodyPivot.add(tPivot);

    // 尾の根元〜中腹（登れる体毛付きは中央3本）
    const climbArray = (i >= 3 && i <= 5) ? parts : null;
    makePart(2.4, 2.6, 13.0, 0, 1.8, -6.5, mats.foxFur, tPivot, climbArray, { isFoxPart: true });
    // 尾の先端（紅色の炎模様）
    makePart(2.8, 2.8, 5.2, 0, 2.6, -15.0, mats.foxTip, tPivot, null);

    tailPivots.push({ pivot: tPivot, baseYaw, basePitch, idx: i });
  }

  // 弱点紋章（3か所：尻尾の付け根・背中中央・頭頂）
  const weakTailBase = makePart(4.0, 0.45, 4.0, 0, 5.75, -6.2, mats.weakPoint, bodyPivot, null);
  const weakBack = makePart(4.2, 0.45, 4.4, 0, 5.75, 1.2, mats.weakPoint, bodyPivot, null);
  const weakHead = makePart(3.6, 0.45, 3.8, 0, 3.95, 2.4, mats.weakPoint, headPivot, null);

  const weakPoints = [
    { mesh: weakTailBase, label: '尻尾の付け根' },
    { mesh: weakBack, label: '背中中央' },
    { mesh: weakHead, label: '頭頂' }
  ];

  // しなやかな四肢
  function createFoxLeg(x, z, mat) {
    const legPivot = new THREE.Group();
    legPivot.position.set(x, -0.4, z);
    bodyPivot.add(legPivot);
    makePart(2.8, 9.2, 3.2, 0, -4.6, 0, mat, legPivot, parts, { isFoxPart: true });
    makePart(3.0, 1.8, 4.0, 0, -8.6, 0.4, mats.foxTip, legPivot, parts, { isFoxPart: true });
    return legPivot;
  }
  const frontLeftLeg = createFoxLeg(3.4, 5.6, mats.foxFur);
  const frontRightLeg = createFoxLeg(-3.4, 5.6, mats.foxFur);
  const backLeftLeg = createFoxLeg(3.2, -6.0, mats.fur);
  const backRightLeg = createFoxLeg(-3.2, -6.0, mats.fur);

  const FOX_RADIUS = 26.0;
  let aiState = 'glide'; // 'glide' | 'pause' | 'tailStorm'
  let stateTimer = 0;
  let tailStormTimer = 0;
  let targetYaw = 0;

  return {
    id: 15,
    name: '巨像の体力（九尾の狐型・全長 約62m）',
    groundMat: mats.savanna,
    groundHint: '状態：霊峰（鳥居柱や九本の尾の根元から登り、九尾の狐の弱点を狙え！）',
    group,
    parts,
    weakPoints,
    sight: { node: headPivot, pattern: 'foxfireConfuse', range: 130, warnText: '🦊 九尾の狐が9本の尾から9つの鬼火（ホーミング弾）を放つ！柱の陰に隠れろ！' },
    lure: { node: foxColossus, speed: 11.0, minDist: 30, radius: FOX_RADIUS, obstacles: pillarObstacles },

    reset(playerGroup, camera) {
      aiState = 'glide';
      stateTimer = 0;
      tailStormTimer = 0;
      targetYaw = 0;
      playerGroup.position.set(0, 0, 44);
      foxColossus.position.set(0, 0, -56);
      foxColossus.rotation.set(0, 0, 0);
      bodyPivot.position.set(0, 9.4, 0);
      bodyPivot.rotation.set(0, 0, 0);
      camera.position.set(0, 15, 76);
    },

    onPlayerTouch() {
      // 特別トリガーなし
    },

    onWeakPointHit(ctx) {
      tailStormTimer = 2.6;
      aiState = 'tailStorm';
      ctx.setAlert('⚠ 九尾の狐が9本の尾を嵐のように振り回している！しがみつけ！', '#c0392b');
    },

    onDefeated() {
      tailStormTimer = 0;
      aiState = 'glide';
    },

    isShaking() {
      return tailStormTimer > 0;
    },

    update(delta, time, ctx) {
      if (ctx.bossDefeated) {
        bodyPivot.position.y = THREE.MathUtils.lerp(bodyPivot.position.y, 4.0, delta * 1.1);
        bodyPivot.rotation.z = THREE.MathUtils.lerp(bodyPivot.rotation.z, Math.PI / 2 - 0.14, delta * 1.0);
        for (const tp of tailPivots) {
          tp.pivot.rotation.x = THREE.MathUtils.lerp(tp.pivot.rotation.x, 0.05, delta * 1.5);
        }
      } else if (tailStormTimer > 0) {
        tailStormTimer = Math.max(0, tailStormTimer - delta);
        const whirl = Math.sin(time * 18);
        bodyPivot.rotation.z = whirl * 0.34;
        bodyPivot.rotation.x = Math.cos(time * 14) * 0.24;
        foxColossus.rotation.y += delta * 2.2;

        for (const tp of tailPivots) {
          tp.pivot.rotation.x = tp.basePitch + Math.sin(time * 16 + tp.idx * 0.6) * 0.55;
          tp.pivot.rotation.y = tp.baseYaw + Math.cos(time * 14 + tp.idx * 0.5) * 0.45;
        }

        if (ctx.standingMesh && ctx.standingMesh.userData.isFoxPart) {
          const flingDir = new THREE.Vector3(Math.cos(time * 13), 0.85, Math.sin(time * 13)).normalize();
          ctx.flingPlayer(flingDir, 23, '状態：【九尾の嵐で吹き飛ばされた！】R1/R2(Shift)でしがみついて！');
        }
        if (tailStormTimer === 0) {
          bodyPivot.rotation.set(0, 0, 0);
          aiState = 'glide';
          stateTimer = 0;
          ctx.setAlert('', '#c0392b');
        }
      } else {
        stateTimer += delta;
        const playerPos = ctx.playerPos || new THREE.Vector3(0, 0, 0);
        const toX = playerPos.x - foxColossus.position.x;
        const toZ = playerPos.z - foxColossus.position.z;

        if (aiState === 'glide' && stateTimer > 7.0) {
          aiState = 'pause';
          stateTimer = 0;
          ctx.setAlert('九尾の狐が尾を広げて佇んでいる！飛び乗るチャンス！', '#1a5c38');
        } else if (aiState === 'pause' && stateTimer > 4.0) {
          aiState = 'glide';
          stateTimer = 0;
          ctx.setAlert('', '#1a5c38');
        }

        // 9本の尾の優雅な波打ち
        for (const tp of tailPivots) {
          tp.pivot.rotation.x = tp.basePitch + Math.sin(time * 2.4 + tp.idx * 0.5) * 0.16;
          tp.pivot.rotation.y = tp.baseYaw + Math.cos(time * 1.9 + tp.idx * 0.4) * 0.12;
        }

        if (aiState === 'pause') {
          bodyPivot.position.y = THREE.MathUtils.lerp(bodyPivot.position.y, 8.6 + Math.sin(time * 2.5) * 0.2, delta * 3);
          frontLeftLeg.rotation.x = THREE.MathUtils.lerp(frontLeftLeg.rotation.x, 0, delta * 4);
          frontRightLeg.rotation.x = THREE.MathUtils.lerp(frontRightLeg.rotation.x, 0, delta * 4);
          backLeftLeg.rotation.x = THREE.MathUtils.lerp(backLeftLeg.rotation.x, 0, delta * 4);
          backRightLeg.rotation.x = THREE.MathUtils.lerp(backRightLeg.rotation.x, 0, delta * 4);
        } else {
          const distFromCenter = Math.hypot(foxColossus.position.x, foxColossus.position.z);
          if (distFromCenter > 135) {
            targetYaw = Math.atan2(-foxColossus.position.x, -foxColossus.position.z);
          } else {
            targetYaw = Math.atan2(toX, toZ) + Math.PI * 0.38;
          }
          targetYaw = helpers.avoidPillarsYaw(foxColossus.position, targetYaw, FOX_RADIUS, pillarObstacles, 28);
          foxColossus.rotation.y = helpers.lerpAngle(foxColossus.rotation.y, targetYaw, delta * 1.6);
          foxColossus.translateZ(delta * 8.8);
          helpers.resolveCirclePillars(foxColossus.position, FOX_RADIUS, pillarObstacles, 0, 2.0);

          const phase = time * 4.2;
          frontLeftLeg.rotation.x = Math.sin(phase) * 0.42;
          frontRightLeg.rotation.x = Math.sin(phase + 0.5) * 0.42;
          backLeftLeg.rotation.x = -Math.sin(phase) * 0.42;
          backRightLeg.rotation.x = -Math.sin(phase + 0.5) * 0.42;
          bodyPivot.position.y = 9.4 + Math.abs(Math.sin(phase)) * 0.5;
        }
      }

      foxColossus.updateMatrixWorld(true);
    }
  };
};
