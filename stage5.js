window.createStage5 = function (scene, mats, makePart, helpers) {
  const group = new THREE.Group();
  const parts = [];
  group.visible = false;
  scene.add(group);

  const pillarObstacles = [];

  // 沼地の登れる石柱（2倍サイズのワニ型巨像に合わせて広く配置）
  const swampPillars = [
    { x: -64, z: -46, h: 18 },
    { x: 64, z: -46, h: 20 },
    { x: -74, z: 46, h: 17 },
    { x: 74, z: 46, h: 19 },
    { x: 0, z: -102, h: 20 },
    { x: 0, z: 96, h: 18 },
    { x: -112, z: 0, h: 20 },
    { x: 112, z: 0, h: 19 }
  ];
  for (const p of swampPillars) {
    makePart(7.5, p.h, 7.5, p.x, p.h / 2, p.z, mats.stone, group, parts, { isPillar: true });
    makePart(7.6, 1.8, 7.6, p.x, p.h - 0.9, p.z, mats.fur, group, null);
    pillarObstacles.push({ x: p.x, z: p.z, radius: Math.hypot(3.75, 3.75), height: p.h });
  }

  // 外周の岩壁（装飾）
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    const radius = 175 + (i % 3) * 20;
    const h = 24 + (i % 4) * 9;
    const px = Math.cos(angle) * radius;
    const pz = Math.sin(angle) * radius;
    makePart(14, h, 10, px, h / 2, pz, mats.stone, group, null);
    pillarObstacles.push({ x: px, z: pz, radius: Math.hypot(7, 5), height: h });
  }

  // ワニ型巨像本体（2倍スケール：全長 約76m）
  const crocColossus = new THREE.Group();
  crocColossus.scale.setScalar(2);
  group.add(crocColossus);

  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 3.4, 0);
  crocColossus.add(bodyPivot);

  // 胴体（鱗の装甲＋背中の体毛＋背びれ突起）
  makePart(10.5, 4.4, 18.0, 0, 0.5, 0, mats.crocScale, bodyPivot, parts, { isCrocPart: true });
  makePart(8.2, 1.8, 16.0, 0, 3.2, -0.5, mats.fur, bodyPivot, parts, { isCrocPart: true });
  // 背中の鱗突起（左右2列）
  for (let i = -2; i <= 2; i++) {
    makePart(1.2, 1.3, 2.2, -3.6, 3.4, i * 3.4, mats.stone, bodyPivot, null);
    makePart(1.2, 1.3, 2.2, 3.6, 3.4, i * 3.4, mats.stone, bodyPivot, null);
  }

  // 頭部＆開閉する巨大な顎
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.2, 9.2);
  bodyPivot.add(headPivot);

  // 上顎・頭蓋
  const upperJawPivot = new THREE.Group();
  headPivot.add(upperJawPivot);
  makePart(7.6, 2.8, 5.2, 0, 1.2, 2.2, mats.crocScale, upperJawPivot, parts, { isCrocPart: true });
  makePart(5.6, 2.0, 9.0, 0, 0.8, 8.6, mats.crocScale, upperJawPivot, parts, { isCrocPart: true });
  // 光る目（左右）
  makePart(1.0, 1.0, 0.9, -2.8, 2.7, 3.4, mats.eye, upperJawPivot, null);
  makePart(1.0, 1.0, 0.9, 2.8, 2.7, 3.4, mats.eye, upperJawPivot, null);
  // 下顎
  const lowerJawPivot = new THREE.Group();
  lowerJawPivot.position.set(0, -0.4, 0.5);
  headPivot.add(lowerJawPivot);
  makePart(5.4, 1.4, 11.5, 0, -0.4, 6.2, mats.stone, lowerJawPivot, parts, { isCrocPart: true });

  // 2節の長い尾（左右に大きくうねる）
  const tailPivot1 = new THREE.Group();
  tailPivot1.position.set(0, 0.4, -9.2);
  bodyPivot.add(tailPivot1);
  makePart(6.8, 3.6, 10.0, 0, 0, -4.8, mats.crocScale, tailPivot1, parts, { isCrocPart: true });
  makePart(5.2, 1.4, 9.0, 0, 2.2, -4.8, mats.fur, tailPivot1, parts, { isCrocPart: true });

  const tailPivot2 = new THREE.Group();
  tailPivot2.position.set(0, -0.2, -9.6);
  tailPivot1.add(tailPivot2);
  makePart(4.0, 2.6, 9.5, 0, 0, -4.5, mats.crocScale, tailPivot2, parts, { isCrocPart: true });
  makePart(1.2, 1.8, 8.0, 0, 1.8, -4.5, mats.stone, tailPivot2, null);

  // 弱点紋章（3か所：尻尾の付け根・背中中央・頭部）
  const weakTail = makePart(3.8, 0.45, 4.2, 0, 3.1, -4.5, mats.weakPoint, tailPivot1, null);
  const weakBack = makePart(4.4, 0.45, 4.6, 0, 4.3, 0, mats.weakPoint, bodyPivot, null);
  const weakHead = makePart(3.8, 0.45, 3.8, 0, 2.85, 2.2, mats.weakPoint, upperJawPivot, null);

  const weakPoints = [
    { mesh: weakTail, label: '尻尾の付け根' },
    { mesh: weakBack, label: '背中中央' },
    { mesh: weakHead, label: '頭部' }
  ];

  // 四肢（横に張り出したワニ特有の短い太脚）
  function createCrocLeg(x, z) {
    const legPivot = new THREE.Group();
    legPivot.position.set(x, -0.6, z);
    bodyPivot.add(legPivot);
    const side = x > 0 ? 1 : -1;
    makePart(3.8, 2.6, 3.4, side * 1.4, -0.4, 0, mats.crocScale, legPivot, parts, { isCrocPart: true });
    makePart(3.2, 3.2, 3.8, side * 2.2, -2.0, 0.4, mats.stone, legPivot, parts, { isCrocPart: true });
    return legPivot;
  }

  const frontLeftLeg = createCrocLeg(5.2, 5.6);
  const frontRightLeg = createCrocLeg(-5.2, 5.6);
  const backLeftLeg = createCrocLeg(5.2, -5.6);
  const backRightLeg = createCrocLeg(-5.2, -5.6);

  const CROC_RADIUS = 29.0;
  let aiState = 'prowl'; // 'prowl' | 'lunge' | 'bask'
  let stateTimer = 0;
  let shakeOffTimer = 0;
  let targetYaw = 0;

  return {
    id: 5,
    name: '巨像の体力（ワニ型・全長 約76m）',
    groundMat: mats.swamp,
    groundHint: '状態：沼地（尾や背中によじ登るか、石柱から背中に飛び乗ってください）',
    group,
    parts,
    weakPoints,
    sight: { node: upperJawPivot, pattern: 'waterSplash', range: 115, warnText: '🐊 ワニ型巨像が水辺から飛び出した！大顎噛みつき＆水しぶきに注意！' },
    lure: { node: crocColossus, speed: 10.0, minDist: 32, radius: CROC_RADIUS, obstacles: pillarObstacles },

    reset(playerGroup, camera) {
      aiState = 'prowl';
      stateTimer = 0;
      shakeOffTimer = 0;
      targetYaw = 0;
      playerGroup.position.set(0, 0, 38);
      crocColossus.position.set(0, 0, -52);
      crocColossus.rotation.set(0, 0, 0);
      bodyPivot.position.set(0, 3.4, 0);
      bodyPivot.rotation.set(0, 0, 0);
      upperJawPivot.rotation.set(0, 0, 0);
      lowerJawPivot.rotation.set(0, 0, 0);
      tailPivot1.rotation.set(0, 0, 0);
      tailPivot2.rotation.set(0, 0, 0);
      camera.position.set(0, 12, 64);
    },

    onPlayerTouch(mesh, ctx) {
      if (mesh && mesh.userData.isCrocPart && aiState === 'bask') {
        aiState = 'lunge';
        stateTimer = 0;
        ctx.setAlert('ワニ型巨像が激しく動き出した！しがみつけ！', '#c0392b');
      }
    },

    onWeakPointHit(ctx) {
      shakeOffTimer = 2.5;
      ctx.setAlert('⚠ ワニ型巨像がデスロールで暴れている！しがみつけ！', '#c0392b');
    },

    onDefeated() {
      shakeOffTimer = 0;
    },

    isShaking() {
      return shakeOffTimer > 0;
    },

    update(delta, time, ctx) {
      if (ctx.bossDefeated) {
        bodyPivot.position.y = THREE.MathUtils.lerp(bodyPivot.position.y, 2.2, delta * 1.2);
        bodyPivot.rotation.z = THREE.MathUtils.lerp(bodyPivot.rotation.z, 0.25, delta * 1.2);
        upperJawPivot.rotation.x = THREE.MathUtils.lerp(upperJawPivot.rotation.x, -0.25, delta * 1.2);
      } else if (shakeOffTimer > 0) {
        shakeOffTimer = Math.max(0, shakeOffTimer - delta);
        const progress = 1 - (shakeOffTimer / 2.5);
        // デスロール（横回転＋尾の叩きつけ）
        bodyPivot.rotation.z = Math.sin(progress * Math.PI * 3) * 0.72;
        tailPivot1.rotation.y = Math.sin(time * 16) * 0.55;
        tailPivot2.rotation.y = Math.cos(time * 16) * 0.65;
        upperJawPivot.rotation.x = -0.35 - Math.abs(Math.sin(time * 14)) * 0.25;

        if (ctx.standingMesh && ctx.standingMesh.userData.isCrocPart) {
          const flingDir = new THREE.Vector3(Math.cos(time * 12), 0.75, Math.sin(time * 12)).normalize();
          ctx.flingPlayer(flingDir, 18, '状態：【デスロールで振り落とされた！】R1/R2(Shift)でしがみついて！');
        }

        if (shakeOffTimer === 0) {
          bodyPivot.rotation.z = 0;
          upperJawPivot.rotation.x = 0;
          ctx.setAlert('', '#c0392b');
        }
      } else {
        stateTimer += delta;
        const playerPos = ctx.playerPos || new THREE.Vector3(0, 0, 0);
        const toX = playerPos.x - crocColossus.position.x;
        const toZ = playerPos.z - crocColossus.position.z;
        const distToPlayer = Math.hypot(toX, toZ);

        if (aiState === 'prowl' && stateTimer > 5.0) {
          aiState = 'lunge';
          stateTimer = 0;
          targetYaw = Math.atan2(toX, toZ);
          ctx.setAlert('ワニ型巨像が大きく口を開けて突進してくる！', '#c0392b');
        } else if (aiState === 'lunge' && stateTimer > 3.5) {
          aiState = 'bask';
          stateTimer = 0;
          ctx.setAlert('ワニ型巨像が動きを止めた！背中に乗るチャンス！', '#1a5c38');
        } else if (aiState === 'bask' && stateTimer > 3.5) {
          aiState = 'prowl';
          stateTimer = 0;
          ctx.setAlert('', '#1a5c38');
        }

        if (aiState === 'bask') {
          const breathe = Math.sin(time * 2.2);
          bodyPivot.position.y = THREE.MathUtils.lerp(bodyPivot.position.y, 2.9 + breathe * 0.12, delta * 3);
          bodyPivot.rotation.z = THREE.MathUtils.lerp(bodyPivot.rotation.z, 0, delta * 4);
          upperJawPivot.rotation.x = THREE.MathUtils.lerp(upperJawPivot.rotation.x, -0.18 + breathe * 0.05, delta * 3);
          tailPivot1.rotation.y = Math.sin(time * 1.5) * 0.12;
          tailPivot2.rotation.y = Math.sin(time * 1.5 - 0.5) * 0.16;
        } else {
          const isLunge = aiState === 'lunge';
          const moveSpeed = isLunge ? 14.5 : 8.2;
          const distFromCenter = Math.hypot(crocColossus.position.x, crocColossus.position.z);

          if (distFromCenter > 130) {
            targetYaw = Math.atan2(-crocColossus.position.x, -crocColossus.position.z);
          } else if (isLunge) {
            if (distToPlayer > 22) targetYaw = Math.atan2(toX, toZ);
          } else {
            targetYaw = Math.atan2(toX, toZ) + Math.PI * 0.4;
          }

          targetYaw = helpers.avoidPillarsYaw(crocColossus.position, targetYaw, CROC_RADIUS, pillarObstacles, 26);
          crocColossus.rotation.y = helpers.lerpAngle(crocColossus.rotation.y, targetYaw, delta * (isLunge ? 2.4 : 1.6));
          crocColossus.translateZ(delta * moveSpeed);

          // 柱を絶対にすり抜けないハード押し戻し
          helpers.resolveCirclePillars(crocColossus.position, CROC_RADIUS, pillarObstacles, 0, 2.0);

          const crawl = Math.sin(time * (isLunge ? 8.5 : 4.8));
          bodyPivot.position.y = THREE.MathUtils.lerp(bodyPivot.position.y, 3.4, delta * 4);
          bodyPivot.rotation.z = crawl * 0.07;
          frontLeftLeg.rotation.y = crawl * 0.55;
          backRightLeg.rotation.y = crawl * 0.55;
          frontRightLeg.rotation.y = -crawl * 0.55;
          backLeftLeg.rotation.y = -crawl * 0.55;
          tailPivot1.rotation.y = -crawl * 0.32;
          tailPivot2.rotation.y = -crawl * 0.45;
          upperJawPivot.rotation.x = isLunge ? (-0.28 - Math.abs(crawl) * 0.18) : -0.06;
        }
      }

      crocColossus.updateMatrixWorld(true);
    }
  };
};
