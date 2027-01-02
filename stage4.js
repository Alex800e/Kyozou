window.createStage4 = function (scene, mats, makePart, helpers) {
  const group = new THREE.Group();
  const parts = [];
  group.visible = false;
  scene.add(group);

  const pillarObstacles = [];

  // 砂漠の登れる岩柱（2倍サイズの蛇型巨像のうねり帯の内側・外側に配置）
  const desertPillars = [
    { x: 0, z: -38, h: 22 },
    { x: 38, z: 0, h: 20 },
    { x: -38, z: 0, h: 20 },
    { x: 0, z: 38, h: 19 },
    { x: 108, z: -108, h: 24 },
    { x: -108, z: -108, h: 22 },
    { x: 108, z: 108, h: 24 },
    { x: -108, z: 108, h: 22 }
  ];
  for (const p of desertPillars) {
    makePart(7.5, p.h, 7.5, p.x, p.h / 2, p.z, mats.stone, group, parts, { isPillar: true });
    makePart(7.6, 1.8, 7.6, p.x, p.h - 0.9, p.z, mats.fur, group, null);
    pillarObstacles.push({ x: p.x, z: p.z, radius: Math.hypot(3.75, 3.75), height: p.h });
  }

  // 外周の砂漠の岩山（装飾）
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    const radius = 195 + (i % 3) * 22;
    const h = 28 + (i % 4) * 12;
    const px = Math.cos(angle) * radius;
    const pz = Math.sin(angle) * radius;
    makePart(16, h, 12, px, h / 2, pz, mats.stone, group, null);
    pillarObstacles.push({ x: px, z: pz, radius: Math.hypot(8, 6), height: h });
  }

  // 蛇型巨像（2倍スケール・全長約190m）
  const NUM_SEGMENTS = 15;
  const SEG_SPACING = 12.4;
  const segments = [];
  let weakTail = null;
  let weakMid = null;
  let weakNeck = null;

  for (let i = 0; i < NUM_SEGMENTS; i++) {
    const segGroup = new THREE.Group();
    segGroup.scale.setScalar(2);
    group.add(segGroup);

    const t = i / (NUM_SEGMENTS - 1); // 0(頭) -> 1(尾)
    const width = THREE.MathUtils.lerp(7.2, 2.4, t);
    const height = THREE.MathUtils.lerp(5.2, 2.0, t);
    const depth = (SEG_SPACING / 2) + 1.4;

    if (i === 0) {
      // 頭部
      makePart(7.4, 5.2, 8.8, 0, 0, 0, mats.stone, segGroup, parts, { isSnakePart: true });
      // 口先・顎
      makePart(5.4, 3.0, 4.6, 0, -0.6, 6.2, mats.stone, segGroup, parts, { isSnakePart: true });
      // 頭頂の体毛
      makePart(5.2, 1.2, 5.6, 0, 3.0, -1.0, mats.fur, segGroup, parts, { isSnakePart: true });
      // 左右の角プレート
      makePart(1.2, 2.2, 4.2, -3.4, 2.6, -1.6, mats.stone, segGroup, null);
      makePart(1.2, 2.2, 4.2, 3.4, 2.6, -1.6, mats.stone, segGroup, null);
      // 光る目（左右）
      makePart(0.9, 0.9, 0.7, -2.9, 1.2, 4.2, mats.eye, segGroup, null);
      makePart(0.9, 0.9, 0.7, 2.9, 1.2, 4.2, mats.eye, segGroup, null);
    } else {
      // 胴体・鱗の装甲
      makePart(width, height * 0.72, depth, 0, -height * 0.14, 0, mats.snakeScale, segGroup, parts, { isSnakePart: true });
      // 背中の体毛（登って頭側へ走れる）
      makePart(width * 0.86, height * 0.42, depth + 0.3, 0, height * 0.34, 0, mats.fur, segGroup, parts, { isSnakePart: true });

      // 弱点紋章（3か所：尾寄り・胴体中央・首元）
      if (i === 10) {
        weakTail = makePart(width * 0.8, 0.45, 4.2, 0, height * 0.58 + 0.2, 0, mats.weakPoint, segGroup, null);
      } else if (i === 6) {
        weakMid = makePart(width * 0.8, 0.45, 4.6, 0, height * 0.58 + 0.2, 0, mats.weakPoint, segGroup, null);
      } else if (i === 2) {
        weakNeck = makePart(4.0, 0.45, 4.8, 0, height * 0.58 + 0.2, 0, mats.weakPoint, segGroup, null);
      }
    }

    segments.push({ group: segGroup, height: height * 2, radius: Math.max(width, depth) * 1.1 });
  }

  const weakPoints = [
    { mesh: weakTail, label: '尾寄り' },
    { mesh: weakMid, label: '胴体中央' },
    { mesh: weakNeck, label: '首元' }
  ];

  let headDist = 0;
  let shakeOffTimer = 0;
  const tmpPos = new THREE.Vector3();
  const tmpAhead = new THREE.Vector3();

  // 蛇のうねり軌道（2倍サイズに合わせて広大にうねる）
  function getSnakePoint(s, out) {
    const theta = s * 0.0095;
    const baseRadius = 96 + Math.sin(theta * 3.0) * 20;
    const slither = Math.sin(s * 0.08) * 10.0;
    const r = baseRadius + slither;

    const x = Math.cos(theta) * r;
    const z = Math.sin(theta) * r;

    const archWave = (Math.sin(s * 0.045) + 1) * 0.5;
    const y = 4.5 + Math.pow(archWave, 1.6) * 18.0;

    out.set(x, y, z);
    return out;
  }

  function updateSegmentsPose(time, isThrashing) {
    for (let i = 0; i < NUM_SEGMENTS; i++) {
      const s = headDist - i * SEG_SPACING;
      getSnakePoint(s, tmpPos);
      getSnakePoint(s + 1.2, tmpAhead);

      // 各節ごとに柱を絶対にすり抜けないハード押し戻し
      helpers.resolveCirclePillars(tmpPos, segments[i].radius, pillarObstacles, tmpPos.y, 1.2);
      helpers.resolveCirclePillars(tmpAhead, segments[i].radius, pillarObstacles, tmpAhead.y, 1.2);

      const seg = segments[i].group;
      seg.position.copy(tmpPos);
      seg.lookAt(tmpAhead);

      if (isThrashing) {
        seg.rotateZ(Math.sin(time * 16 + i * 0.45) * 0.58);
      }
    }
  }

  return {
    id: 4,
    name: '巨像の体力（蛇型・全長 約190m）',
    groundMat: mats.sand,
    groundHint: '状態：地上（うねる蛇型巨像の低い部分にしがみつくか、岩柱から背中に飛び乗れ！）',
    group,
    parts,
    weakPoints,
    sight: { node: segments[0].group, pattern: 'acidPool', range: 125, warnText: '🐍 蛇型巨像に見つかった！高速の毒液が飛んでくる！横移動で避けろ！' },
    lure: {
      customLure(delta, time, pPos) {
        // 光に引き寄せられて蛇がプレイヤーの方へ進み寄ってくる
        headDist += delta * 10.0;
        const head = segments[0].group;
        const dx = pPos.x - head.position.x;
        const dz = pPos.z - head.position.z;
        if (Math.hypot(dx, dz) > 22) {
          for (const s of segments) {
            s.group.position.x += Math.sign(dx) * Math.min(Math.abs(dx), delta * 6.0);
            s.group.position.z += Math.sign(dz) * Math.min(Math.abs(dz), delta * 6.0);
          }
        }
      }
    },

    reset(playerGroup, camera) {
      headDist = 495;
      shakeOffTimer = 0;
      updateSegmentsPose(0, false);
      for (const seg of segments) seg.group.updateMatrixWorld(true);

      playerGroup.position.set(0, 0, 12);
      camera.position.set(0, 14, 46);
    },

    onPlayerTouch(mesh, ctx) {
      if (mesh && mesh.userData.isSnakePart && shakeOffTimer === 0) {
        ctx.setAlert('蛇型巨像の背中を駆け上がり、首元の弱点を狙え！', '#1a5c38');
      }
    },

    onWeakPointHit(ctx) {
      shakeOffTimer = 2.5;
      ctx.setAlert('⚠ 蛇型巨像が体を激しくねじって暴れている！しがみつけ！', '#c0392b');
    },

    onDefeated() {
      shakeOffTimer = 0;
    },

    isShaking() {
      return shakeOffTimer > 0;
    },

    update(delta, time, ctx) {
      if (ctx.bossDefeated) {
        for (let i = 0; i < NUM_SEGMENTS; i++) {
          const seg = segments[i];
          seg.group.position.y = THREE.MathUtils.lerp(seg.group.position.y, seg.height * 0.5, delta * 1.1);
          seg.group.rotation.x = THREE.MathUtils.lerp(seg.group.rotation.x, 0, delta * 1.2);
          seg.group.rotation.z = THREE.MathUtils.lerp(seg.group.rotation.z, 0, delta * 1.2);
        }
      } else {
        let speed = 15.0;
        let isThrashing = false;

        if (shakeOffTimer > 0) {
          shakeOffTimer = Math.max(0, shakeOffTimer - delta);
          speed = 23.0;
          isThrashing = true;

          if (ctx.standingMesh && ctx.standingMesh.userData.isSnakePart) {
            const flingDir = new THREE.Vector3(Math.cos(time * 13), 0.78, Math.sin(time * 13)).normalize();
            ctx.flingPlayer(flingDir, 19, '状態：【振り落とされた！】暴れている間はR1/R2(Shift)でしがみついて！');
          }

          if (shakeOffTimer === 0) {
            ctx.setAlert('', '#c0392b');
          }
        }

        headDist += delta * speed;
        updateSegmentsPose(time, isThrashing);
      }

      for (const seg of segments) {
        seg.group.updateMatrixWorld(true);
      }
    }
  };
};
