window.createStage1 = function (scene, mats, makePart, helpers) {
  const group = new THREE.Group();
  const parts = [];
  scene.add(group);

  const colossus = new THREE.Group();
  group.add(colossus);

  // 両脚
  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(-6.5, 24, 0);
  colossus.add(rightLegPivot);
  makePart(7.5, 24, 8.5, 0, -12, 0, mats.fur, rightLegPivot, parts, { isColossusPart: true });

  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(6.5, 24, 0);
  colossus.add(leftLegPivot);
  makePart(7.5, 24, 8.5, 0, -12, 0, mats.fur, leftLegPivot, parts, { isColossusPart: true });

  // 胴体・頭部・弱点（3か所）
  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 24, 0);
  colossus.add(torsoPivot);
  makePart(20, 22, 13, 0, 11, 0, mats.fur, torsoPivot, parts, { isColossusPart: true });
  makePart(8.5, 8.5, 10, 0, 26.25, 1.5, mats.stone, torsoPivot, parts, { isColossusPart: true });

  const weakBack = makePart(4.6, 4.6, 0.45, 0, 12.5, -6.7, mats.weakPoint, torsoPivot, null);
  const weakHead = makePart(4.2, 0.45, 4.2, 0, 30.7, 1.5, mats.weakPoint, torsoPivot, null);

  // 両腕
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(-14, 19.5, 0);
  torsoPivot.add(rightArmPivot);
  makePart(5.5, 30, 6.5, 0, -12, 0, mats.fur, rightArmPivot, parts, { isColossusPart: true });
  const weakArm = makePart(0.45, 4.6, 4.6, -2.95, -5.0, 0, mats.weakPoint, rightArmPivot, null);

  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(14, 19.5, 0);
  torsoPivot.add(leftArmPivot);
  makePart(5.5, 30, 6.5, 0, -12, 0, mats.stone, leftArmPivot, parts, { isColossusPart: true });

  const weakPoints = [
    { mesh: weakBack, label: '背中' },
    { mesh: weakArm, label: '右腕' },
    { mesh: weakHead, label: '頭頂' }
  ];

  // 柱の当たり判定リスト（巨像のすり抜け防止用）
  const pillarObstacles = [];

  // 登って巨像に飛び乗れる周囲の柱（巨像と重ならない間隔で配置）
  const innerPillars = [
    { x: -32, z: -16, h: 28 },
    { x: 32, z: -16, h: 32 },
    { x: -38, z: -64, h: 34 },
    { x: 38, z: -64, h: 26 },
    { x: -24, z: 26, h: 24 },
    { x: 26, z: 24, h: 30 },
    { x: 74, z: -42, h: 32 },
    { x: 78, z: 10, h: 28 },
    { x: 108, z: -18, h: 34 },
    { x: 66, z: -92, h: 30 }
  ];
  for (const p of innerPillars) {
    makePart(6.5, p.h, 6.5, p.x, p.h / 2, p.z, mats.stone, group, parts, { isPillar: true });
    makePart(6.7, 2.2, 6.7, p.x, p.h - 1.1, p.z, mats.fur, group, null);
    pillarObstacles.push({ x: p.x, z: p.z, radius: Math.hypot(3.25, 3.25), height: p.h });
  }

  // 外周の柱（こちらも登れる）
  for (let i = 0; i < 20; i++) {
    const angle = (i / 20) * Math.PI * 2;
    const radius = 128 + (i % 4) * 12;
    const h = 25 + (i % 5) * 7;
    const px = Math.cos(angle) * radius;
    const pz = Math.sin(angle) * radius;
    makePart(5.5, h, 5.5, px, h / 2, pz, mats.stone, group, parts, { isPillar: true });
    pillarObstacles.push({ x: px, z: pz, radius: Math.hypot(2.75, 2.75), height: h });
  }

  const COLOSSUS_RADIUS = 17.5;
  let shakeOffTimer = 0;

  return {
    id: 1,
    name: '巨像の体力（人型・全高 約56m）',
    groundMat: mats.ground,
    groundHint: '状態：地上（巨像の足や体毛、または周囲の柱をよじ登って飛び乗ってください）',
    group,
    parts,
    weakPoints,
    sight: { node: weakHead, pattern: 'boulderThrow', range: 90, warnText: '👁 人型巨像に見つかった！巨岩投げが来るぞ！柱に隠れるか回避しろ！' },
    lure: { node: colossus, speed: 6.5, minDist: 22, radius: COLOSSUS_RADIUS, obstacles: pillarObstacles },

    reset(playerGroup, camera) {
      shakeOffTimer = 0;
      playerGroup.position.set(0, 0, 10);
      colossus.position.set(0, 0, -48);
      colossus.rotation.set(0, 0, 0);
      torsoPivot.rotation.set(0, 0, 0);
      camera.position.set(0, 5, 24);
    },

    onPlayerTouch() {
      // 人型巨像は接触時の特別トリガーなし
    },

    onWeakPointHit(ctx) {
      shakeOffTimer = 2.6;
      ctx.setAlert('⚠ 巨像が暴れて払い落とそうとしている！しがみつけ！', '#c0392b');
    },

    onDefeated() {
      shakeOffTimer = 0;
    },

    isShaking() {
      return shakeOffTimer > 0;
    },

    update(delta, time, ctx) {
      if (ctx.bossDefeated) {
        colossus.rotation.x = THREE.MathUtils.lerp(colossus.rotation.x, Math.PI / 2 - 0.1, delta * 0.9);
        colossus.position.y = THREE.MathUtils.lerp(colossus.position.y, -4.0, delta * 0.9);
      } else if (shakeOffTimer > 0) {
        shakeOffTimer = Math.max(0, shakeOffTimer - delta);
        const shake = Math.sin(time * 20);
        const shake2 = Math.cos(time * 15);
        torsoPivot.rotation.z = shake * 0.38;
        torsoPivot.rotation.x = 0.12 + shake2 * 0.24;
        torsoPivot.rotation.y = shake * 0.32;
        rightArmPivot.rotation.x = -0.8 + shake * 0.85;
        leftArmPivot.rotation.x = -0.8 - shake * 0.85;

        if (ctx.standingMesh && ctx.standingMesh.userData.isColossusPart) {
          const flingDir = new THREE.Vector3(Math.cos(time * 10), 0.75, Math.sin(time * 10)).normalize();
          ctx.flingPlayer(flingDir, 18, '状態：【振り落とされた！】暴れている間はR1/R2(Shift)でしがみついて！');
        }

        if (shakeOffTimer === 0) {
          torsoPivot.rotation.y = 0;
          ctx.setAlert('', '#c0392b');
        }
      } else {
        const walkSpeed = 0.6;
        const swing = Math.sin(time * walkSpeed);
        rightLegPivot.rotation.x = swing * 0.36;
        leftLegPivot.rotation.x = -swing * 0.36;
        rightArmPivot.rotation.x = -swing * 0.4;
        leftArmPivot.rotation.x = swing * 0.4;
        torsoPivot.rotation.z = Math.cos(time * walkSpeed) * 0.045;
        torsoPivot.rotation.x = 0.05 + Math.abs(swing) * 0.035;
        torsoPivot.rotation.y = THREE.MathUtils.lerp(torsoPivot.rotation.y, 0, delta * 5);

        let desiredYaw = colossus.rotation.y + delta * 0.035;
        const distFromCenter = Math.hypot(colossus.position.x, colossus.position.z);
        if (distFromCenter > 95) {
          desiredYaw = Math.atan2(-colossus.position.x, -colossus.position.z);
        }
        desiredYaw = helpers.avoidPillarsYaw(colossus.position, desiredYaw, COLOSSUS_RADIUS, pillarObstacles, 16);
        colossus.rotation.y = helpers.lerpAngle(colossus.rotation.y, desiredYaw, delta * 2.2);
        colossus.translateZ(delta * 2.4);

        // 柱を絶対にすり抜けないハード押し戻し
        helpers.resolveCirclePillars(colossus.position, COLOSSUS_RADIUS, pillarObstacles, 0, 1.5);
      }

      colossus.updateMatrixWorld(true);
    }
  };
};