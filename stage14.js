window.createStage14 = function (scene, mats, makePart, helpers) {
  const group = new THREE.Group();
  const parts = [];
  group.visible = false;
  scene.add(group);

  const pillarObstacles = [];

  // 冥界遺跡の登れる石柱
  const hellPillars = [
    { x: -64, z: -46, h: 22 },
    { x: 64, z: -46, h: 24 },
    { x: -74, z: 48, h: 20 },
    { x: 74, z: 48, h: 24 },
    { x: 0, z: -102, h: 24 },
    { x: 0, z: 96, h: 22 },
    { x: -108, z: 0, h: 25 },
    { x: 108, z: 0, h: 25 }
  ];
  for (const p of hellPillars) {
    makePart(8.0, p.h, 8.0, p.x, p.h / 2, p.z, mats.stone, group, parts, { isPillar: true });
    makePart(8.1, 1.8, 8.1, p.x, p.h - 0.9, p.z, mats.fur, group, null);
    pillarObstacles.push({ x: p.x, z: p.z, radius: Math.hypot(4.0, 4.0), height: p.h });
  }

  // 外周の黒曜石岩壁（装飾）
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    const radius = 185 + (i % 3) * 18;
    const h = 26 + (i % 4) * 10;
    const px = Math.cos(angle) * radius;
    const pz = Math.sin(angle) * radius;
    makePart(14, h, 10, px, h / 2, pz, mats.stone, group, null);
    pillarObstacles.push({ x: px, z: pz, radius: Math.hypot(7, 5), height: h });
  }

  // ケルベロス型巨像（2倍スケール：全長 約54m・3つの首を持つ冥界の番犬）
  const cerberus = new THREE.Group();
  cerberus.scale.setScalar(2);
  group.add(cerberus);

  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 8.6, 0);
  cerberus.add(bodyPivot);

  // 漆黒の体毛＆石装甲の胴体
  makePart(10.5, 6.8, 12.0, 0, 1.2, 3.0, mats.cerberusFur, bodyPivot, parts, { isCerberusPart: true });
  makePart(9.0, 2.0, 10.5, 0, 4.8, 2.5, mats.fur, bodyPivot, parts, { isCerberusPart: true });
  makePart(8.6, 5.6, 10.0, 0, 0.8, -6.2, mats.cerberusFur, bodyPivot, parts, { isCerberusPart: true });
  makePart(7.2, 1.8, 8.5, 0, 4.0, -6.0, mats.fur, bodyPivot, parts, { isCerberusPart: true });

  // 3つの頭を生成するヘルパー（左・中央・右）
  function createCerberusHead(offsetX, offsetY, offsetZ, yawAngle) {
    const hPivot = new THREE.Group();
    hPivot.position.set(offsetX, offsetY, offsetZ);
    hPivot.rotation.y = yawAngle;
    bodyPivot.add(hPivot);

    // 首のたてがみ
    makePart(4.6, 4.2, 5.4, 0, 1.2, 2.0, mats.fur, hPivot, parts, { isCerberusPart: true });
    // 頭蓋＆マズル
    makePart(4.8, 4.2, 5.4, 0, 2.4, 5.6, mats.cerberusFur, hPivot, parts, { isCerberusPart: true });
    makePart(3.4, 2.8, 4.6, 0, 1.6, 9.6, mats.stone, hPivot, parts, { isCerberusPart: true });
    // 尖った耳
    makePart(1.1, 2.8, 1.4, -1.8, 5.0, 4.6, mats.cerberusFur, hPivot, null);
    makePart(1.1, 2.8, 1.4, 1.8, 5.0, 4.6, mats.cerberusFur, hPivot, null);
    // 赤く光る目
    makePart(0.8, 0.8, 0.6, -1.6, 3.0, 8.2, mats.redEye, hPivot, null);
    makePart(0.8, 0.8, 0.6, 1.6, 3.0, 8.2, mats.redEye, hPivot, null);
    // 各頭頂の弱点紋章
    const wp = makePart(3.0, 0.45, 3.2, 0, 4.75, 5.6, mats.weakPoint, hPivot, null);
    return { pivot: hPivot, baseYaw: yawAngle, weakPoint: wp };
  }

  const headLeft = createCerberusHead(4.4, 2.4, 8.4, 0.28);
  const headCenter = createCerberusHead(0, 3.4, 9.2, 0);
  const headRight = createCerberusHead(-4.4, 2.4, 8.4, -0.28);

  // 弱点3か所：3つの頭を順番に撃破！
  const weakPoints = [
    { mesh: headLeft.weakPoint, label: '左の頭頂' },
    { mesh: headRight.weakPoint, label: '右の頭頂' },
    { mesh: headCenter.weakPoint, label: '中央の頭頂' }
  ];

  // 蛇のような棘付きの尻尾
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 1.6, -11.0);
  bodyPivot.add(tailPivot);
  makePart(2.8, 2.8, 11.5, 0, -1.2, -5.2, mats.cerberusFur, tailPivot, parts, { isCerberusPart: true });
  makePart(2.0, 2.0, 3.6, 0, -1.8, -11.8, mats.stone, tailPivot, null);

  // 四肢
  function createLeg(x, z, mat) {
    const legPivot = new THREE.Group();
    legPivot.position.set(x, -0.4, z);
    bodyPivot.add(legPivot);
    makePart(3.4, 8.6, 3.8, 0, -4.2, 0, mat, legPivot, parts, { isCerberusPart: true });
    makePart(3.8, 1.8, 4.8, 0, -7.8, 0.6, mats.stone, legPivot, parts, { isCerberusPart: true });
    return legPivot;
  }
  const frontLeftLeg = createLeg(4.2, 5.8, mats.fur);
  const frontRightLeg = createLeg(-4.2, 5.8, mats.cerberusFur);
  const backLeftLeg = createLeg(3.8, -7.2, mats.cerberusFur);
  const backRightLeg = createLeg(-3.8, -7.2, mats.fur);

  const CERBERUS_RADIUS = 25.0;
  let aiState = 'patrol'; // 'patrol' | 'charge' | 'rest'
  let stateTimer = 0;
  let shakeOffTimer = 0;
  let targetYaw = 0;

  return {
    id: 14,
    name: '巨像の体力（ケルベロス型・全長 約54m）',
    groundMat: mats.obsidianGround,
    groundHint: '状態：冥界遺跡（3つの頭すべてに弱点がある！左→右→中央の頭頂を狙え！）',
    group,
    parts,
    weakPoints,
    sight: { node: headCenter.pivot, pattern: 'tripleFireball', range: 125, warnText: '🔥 ケルベロスの3つの首が時間差で火炎弾を3連射してくる！連続回避しろ！' },
    lure: { node: cerberus, speed: 10.5, minDist: 30, radius: CERBERUS_RADIUS, obstacles: pillarObstacles },

    reset(playerGroup, camera) {
      aiState = 'patrol';
      stateTimer = 0;
      shakeOffTimer = 0;
      targetYaw = 0;
      playerGroup.position.set(0, 0, 42);
      cerberus.position.set(0, 0, -52);
      cerberus.rotation.set(0, 0, 0);
      bodyPivot.position.set(0, 8.6, 0);
      bodyPivot.rotation.set(0, 0, 0);
      camera.position.set(0, 14, 72);
    },

    onPlayerTouch(mesh, ctx) {
      if (mesh && mesh.userData.isCerberusPart && aiState === 'rest') {
        aiState = 'charge';
        stateTimer = 0;
        ctx.setAlert('ケルベロスが3つの頭で唸りながら走り出した！', '#c0392b');
      }
    },

    onWeakPointHit(ctx) {
      shakeOffTimer = 2.4;
      ctx.setAlert('⚠ ケルベロスが3つの頭を激しく振り回して暴れている！しがみつけ！', '#c0392b');
    },

    onDefeated() {
      shakeOffTimer = 0;
    },

    isShaking() {
      return shakeOffTimer > 0;
    },

    update(delta, time, ctx) {
      if (ctx.bossDefeated) {
        bodyPivot.position.y = THREE.MathUtils.lerp(bodyPivot.position.y, 3.6, delta * 1.2);
        bodyPivot.rotation.z = THREE.MathUtils.lerp(bodyPivot.rotation.z, Math.PI / 2 - 0.12, delta * 1.1);
      } else if (shakeOffTimer > 0) {
        shakeOffTimer = Math.max(0, shakeOffTimer - delta);
        const s1 = Math.sin(time * 16);
        const s2 = Math.cos(time * 14);
        bodyPivot.rotation.x = s1 * 0.3;
        bodyPivot.rotation.z = s2 * 0.28;
        headLeft.pivot.rotation.y = headLeft.baseYaw + s1 * 0.55;
        headCenter.pivot.rotation.y = -s2 * 0.55;
        headRight.pivot.rotation.y = headRight.baseYaw - s1 * 0.55;

        if (ctx.standingMesh && ctx.standingMesh.userData.isCerberusPart) {
          const flingDir = new THREE.Vector3(Math.cos(time * 12), 0.85, Math.sin(time * 12)).normalize();
          ctx.flingPlayer(flingDir, 22, '状態：【振り落とされた！】暴れている間はR1/R2(Shift)でしがみついて！');
        }
        if (shakeOffTimer === 0) {
          bodyPivot.rotation.set(0, 0, 0);
          ctx.setAlert('', '#c0392b');
        }
      } else {
        stateTimer += delta;
        const playerPos = ctx.playerPos || new THREE.Vector3(0, 0, 0);
        const toX = playerPos.x - cerberus.position.x;
        const toZ = playerPos.z - cerberus.position.z;

        if (aiState === 'patrol' && stateTimer > 6.5) {
          aiState = 'charge';
          stateTimer = 0;
          ctx.setAlert('ケルベロスが3つの頭で獲物を狙って突進する！', '#c0392b');
        } else if (aiState === 'charge' && stateTimer > 3.2) {
          aiState = 'rest';
          stateTimer = 0;
          ctx.setAlert('ケルベロスが足を止めて威嚇している！今が乗るチャンス！', '#1a5c38');
        } else if (aiState === 'rest' && stateTimer > 4.2) {
          aiState = 'patrol';
          stateTimer = 0;
          ctx.setAlert('', '#1a5c38');
        }

        // 3つの頭がそれぞれ独立して周囲を見渡すアニメーション
        headLeft.pivot.rotation.y = headLeft.baseYaw + Math.sin(time * 1.9) * 0.25;
        headCenter.pivot.rotation.y = Math.sin(time * 1.4 + 1.0) * 0.22;
        headRight.pivot.rotation.y = headRight.baseYaw + Math.cos(time * 2.1) * 0.25;

        if (aiState === 'rest') {
          bodyPivot.position.y = THREE.MathUtils.lerp(bodyPivot.position.y, 7.6 + Math.sin(time * 3.5) * 0.16, delta * 3);
          frontLeftLeg.rotation.x = THREE.MathUtils.lerp(frontLeftLeg.rotation.x, 0, delta * 4);
          frontRightLeg.rotation.x = THREE.MathUtils.lerp(frontRightLeg.rotation.x, 0, delta * 4);
          backLeftLeg.rotation.x = THREE.MathUtils.lerp(backLeftLeg.rotation.x, 0, delta * 4);
          backRightLeg.rotation.x = THREE.MathUtils.lerp(backRightLeg.rotation.x, 0, delta * 4);
        } else {
          const isCharging = aiState === 'charge';
          const moveSpeed = isCharging ? 12.0 : 6.4;
          const distFromCenter = Math.hypot(cerberus.position.x, cerberus.position.z);

          if (distFromCenter > 130) {
            targetYaw = Math.atan2(-cerberus.position.x, -cerberus.position.z);
          } else if (isCharging) {
            targetYaw = Math.atan2(toX, toZ);
          } else {
            targetYaw = Math.atan2(toX, toZ) + Math.PI * 0.35;
          }

          targetYaw = helpers.avoidPillarsYaw(cerberus.position, targetYaw, CERBERUS_RADIUS, pillarObstacles, 26);
          cerberus.rotation.y = helpers.lerpAngle(cerberus.rotation.y, targetYaw, delta * (isCharging ? 1.8 : 1.3));
          cerberus.translateZ(delta * moveSpeed);
          helpers.resolveCirclePillars(cerberus.position, CERBERUS_RADIUS, pillarObstacles, 0, 2.0);

          const phase = time * (isCharging ? 6.2 : 3.6);
          frontLeftLeg.rotation.x = Math.sin(phase) * (isCharging ? 0.5 : 0.34);
          frontRightLeg.rotation.x = Math.sin(phase + 0.4) * (isCharging ? 0.5 : 0.34);
          backLeftLeg.rotation.x = -Math.sin(phase) * (isCharging ? 0.5 : 0.34);
          backRightLeg.rotation.x = -Math.sin(phase + 0.4) * (isCharging ? 0.5 : 0.34);
          bodyPivot.position.y = 8.6 + Math.abs(Math.sin(phase)) * (isCharging ? 0.6 : 0.28);
          tailPivot.rotation.y = Math.sin(phase * 0.8) * 0.32;
        }
      }

      cerberus.updateMatrixWorld(true);
    }
  };
};
