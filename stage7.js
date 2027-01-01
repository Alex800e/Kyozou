window.createStage7 = function (scene, mats, makePart, helpers) {
  const group = new THREE.Group();
  const parts = [];
  group.visible = false;
  scene.add(group);

  const pillarObstacles = [];

  // サバンナの登れる高い石柱（キリン型巨像の背中や首に飛び乗れる）
  const savannaPillars = [
    { x: -36, z: -28, h: 24 },
    { x: 36, z: -28, h: 26 },
    { x: -46, z: 26, h: 22 },
    { x: 46, z: 26, h: 28 },
    { x: 0, z: -66, h: 26 },
    { x: 0, z: 60, h: 24 },
    { x: -72, z: -4, h: 30 },
    { x: 72, z: -4, h: 28 }
  ];
  for (const p of savannaPillars) {
    makePart(6.5, p.h, 6.5, p.x, p.h / 2, p.z, mats.stone, group, parts, { isPillar: true });
    makePart(6.7, 1.8, 6.7, p.x, p.h - 0.9, p.z, mats.fur, group, null);
    pillarObstacles.push({ x: p.x, z: p.z, radius: Math.hypot(3.25, 3.25), height: p.h });
  }

  // 外周の岩柱（装飾）
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    const radius = 124 + (i % 3) * 16;
    const h = 24 + (i % 4) * 9;
    const px = Math.cos(angle) * radius;
    const pz = Math.sin(angle) * radius;
    makePart(10, h, 8, px, h / 2, pz, mats.stone, group, null);
    pillarObstacles.push({ x: px, z: pz, radius: Math.hypot(5, 4), height: h });
  }

  // キリン型巨像本体（全高 約52m）
  const giraffeColossus = new THREE.Group();
  group.add(giraffeColossus);

  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 22.0, 0);
  giraffeColossus.add(bodyPivot);

  // 胴体（キリンらしく前肩が高く後ろへ傾斜）
  makePart(8.5, 7.2, 16.5, 0, 1.2, 0, mats.giraffeBody, bodyPivot, parts, { isGiraffePart: true });
  makePart(7.2, 2.0, 15.0, 0, 5.2, -0.5, mats.fur, bodyPivot, parts, { isGiraffePart: true });
  // 模様ブロック（側面装飾）
  makePart(8.8, 2.4, 3.2, 0, 2.2, 3.8, mats.giraffeSpot, bodyPivot, null);
  makePart(8.8, 2.2, 3.0, 0, 0.2, -2.5, mats.giraffeSpot, bodyPivot, null);
  makePart(8.8, 2.0, 2.8, 0, 2.5, -5.8, mats.giraffeSpot, bodyPivot, null);

  // 長大な首（22m！定期的に低く下げてくれる）
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 4.5, 6.8);
  bodyPivot.add(neckPivot);

  makePart(4.6, 22.0, 5.0, 0, 11.0, 0, mats.giraffeBody, neckPivot, parts, { isGiraffePart: true });
  // 首のたてがみ（登りやすい体毛）
  makePart(3.8, 21.0, 1.6, 0, 11.0, -2.8, mats.fur, neckPivot, parts, { isGiraffePart: true });
  // 首の斑点装飾
  makePart(4.9, 2.6, 2.8, 0, 6.0, 0.4, mats.giraffeSpot, neckPivot, null);
  makePart(4.9, 2.6, 2.8, 0, 13.5, 0.4, mats.giraffeSpot, neckPivot, null);

  // 頭部
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 22.5, 1.2);
  neckPivot.add(headPivot);

  makePart(4.6, 4.0, 7.6, 0, 0.5, 2.0, mats.giraffeBody, headPivot, parts, { isGiraffePart: true });
  makePart(3.2, 2.4, 4.2, 0, -0.2, 6.8, mats.stone, headPivot, parts, { isGiraffePart: true });
  // キリンの角（オシコーン2本）
  makePart(0.8, 2.8, 0.8, -1.2, 3.6, 0.2, mats.stone, headPivot, null);
  makePart(0.8, 2.8, 0.8, 1.2, 3.6, 0.2, mats.stone, headPivot, null);
  // 耳（左右）
  makePart(2.2, 0.9, 1.2, -3.0, 2.0, -0.6, mats.giraffeSpot, headPivot, null);
  makePart(2.2, 0.9, 1.2, 3.0, 2.0, -0.6, mats.giraffeSpot, headPivot, null);
  // 目（左右）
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

  // 長い四肢（22m）
  function createGiraffeLeg(x, z, mat) {
    const legPivot = new THREE.Group();
    legPivot.position.set(x, 0, z);
    bodyPivot.add(legPivot);
    makePart(3.0, 22.0, 3.4, 0, -11.0, 0, mat, legPivot, parts, { isGiraffePart: true });
    makePart(3.4, 2.0, 4.2, 0, -21.0, 0.3, mats.stone, legPivot, parts, { isGiraffePart: true });
    return legPivot;
  }

  const frontLeftLeg = createGiraffeLeg(3.4, 5.8, mats.fur);
  const frontRightLeg = createGiraffeLeg(-3.4, 5.8, mats.giraffeBody);
  const backLeftLeg = createGiraffeLeg(3.2, -5.8, mats.giraffeBody);
  const backRightLeg = createGiraffeLeg(-3.2, -5.8, mats.fur);

  const GIRAFFE_RADIUS = 13.5;
  let aiState = 'walk'; // 'walk' | 'lowerNeck'
  let stateTimer = 0;
  let shakeOffTimer = 0;
  let targetYaw = 0;

  return {
    id: 7,
    name: '巨像の体力（キリン型・全高 約52m）',
    groundMat: mats.savanna,
    groundHint: '状態：サバンナ（高い石柱から飛び乗るか、長い脚や下がった首からよじ登れ！）',
    group,
    parts,
    weakPoints,

    reset(playerGroup, camera) {
      aiState = 'walk';
      stateTimer = 0;
      shakeOffTimer = 0;
      targetYaw = 0;
      playerGroup.position.set(0, 0, 24);
      giraffeColossus.position.set(0, 0, -34);
      giraffeColossus.rotation.set(0, 0, 0);
      bodyPivot.position.set(0, 22.0, 0);
      bodyPivot.rotation.set(0, 0, 0);
      neckPivot.rotation.set(0.22, 0, 0);
      headPivot.rotation.set(0, 0, 0);
      camera.position.set(0, 8, 44);
    },

    onPlayerTouch() {
      // 特別トリガーなし
    },

    onWeakPointHit(ctx) {
      shakeOffTimer = 2.6;
      ctx.setAlert('⚠ キリン型巨像が長い首を激しく振り回している！しがみつけ！', '#c0392b');
    },

    onDefeated() {
      shakeOffTimer = 0;
    },

    isShaking() {
      return shakeOffTimer > 0;
    },

    update(delta, time, ctx) {
      if (ctx.bossDefeated) {
        bodyPivot.position.y = THREE.MathUtils.lerp(bodyPivot.position.y, 4.5, delta * 0.9);
        bodyPivot.rotation.z = THREE.MathUtils.lerp(bodyPivot.rotation.z, Math.PI / 2 - 0.12, delta * 0.9);
        neckPivot.rotation.x = THREE.MathUtils.lerp(neckPivot.rotation.x, 0.3, delta * 0.9);
      } else if (shakeOffTimer > 0) {
        shakeOffTimer = Math.max(0, shakeOffTimer - delta);
        const whip = Math.sin(time * 17);
        const bob = Math.cos(time * 13);

        neckPivot.rotation.z = whip * 0.48;
        neckPivot.rotation.x = 0.25 + bob * 0.32;
        bodyPivot.rotation.z = whip * 0.22;
        bodyPivot.rotation.x = bob * 0.15;

        if (ctx.standingMesh && ctx.standingMesh.userData.isGiraffePart) {
          const flingDir = new THREE.Vector3(Math.cos(time * 11), 0.8, Math.sin(time * 11)).normalize();
          ctx.flingPlayer(flingDir, 19, '状態：【振り落とされた！】暴れている間はR1/R2(Shift)でしがみついて！');
        }

        if (shakeOffTimer === 0) {
          neckPivot.rotation.z = 0;
          bodyPivot.rotation.set(0, 0, 0);
          ctx.setAlert('', '#c0392b');
        }
      } else {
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
          const walkSpeed = 6.2;
          const distFromCenter = Math.hypot(giraffeColossus.position.x, giraffeColossus.position.z);
          if (distFromCenter > 88) {
            targetYaw = Math.atan2(-giraffeColossus.position.x, -giraffeColossus.position.z);
          } else {
            targetYaw = giraffeColossus.rotation.y + delta * 0.18;
          }

          targetYaw = helpers.avoidPillarsYaw(giraffeColossus.position, targetYaw, GIRAFFE_RADIUS, pillarObstacles, 18);
          giraffeColossus.rotation.y = helpers.lerpAngle(giraffeColossus.rotation.y, targetYaw, delta * 1.8);
          giraffeColossus.translateZ(delta * walkSpeed);

          // 柱を絶対にすり抜けないハード押し戻し
          helpers.resolveCirclePillars(giraffeColossus.position, GIRAFFE_RADIUS, pillarObstacles, 0, 1.5);

          const stride = Math.sin(time * 2.2);
          frontLeftLeg.rotation.x = stride * 0.34;
          backLeftLeg.rotation.x = stride * 0.30; // キリン特有の側対歩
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
