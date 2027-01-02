window.createStage12 = function (scene, mats, makePart, helpers) {
  const group = new THREE.Group();
  const parts = [];
  group.visible = false;
  scene.add(group);

  const pillarObstacles = [];

  // 砂漠の登れる岩柱（ミミズの潜航帯の内側・外側に配置）
  const desertPillars = [
    { x: 0, z: -36, h: 20 },
    { x: 36, z: 0, h: 18 },
    { x: -36, z: 0, h: 18 },
    { x: 0, z: 36, h: 19 },
    { x: 112, z: -112, h: 22 },
    { x: -112, z: -112, h: 22 },
    { x: 112, z: 112, h: 22 },
    { x: -112, z: 112, h: 22 }
  ];
  for (const p of desertPillars) {
    makePart(8.0, p.h, 8.0, p.x, p.h / 2, p.z, mats.stone, group, parts, { isPillar: true });
    makePart(8.1, 1.8, 8.1, p.x, p.h - 0.9, p.z, mats.fur, group, null);
    pillarObstacles.push({ x: p.x, z: p.z, radius: Math.hypot(4.0, 4.0), height: p.h });
  }

  // 外周の砂漠の岩壁（装飾）
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    const radius = 195 + (i % 3) * 20;
    const h = 26 + (i % 4) * 10;
    const px = Math.cos(angle) * radius;
    const pz = Math.sin(angle) * radius;
    makePart(16, h, 12, px, h / 2, pz, mats.stone, group, null);
    pillarObstacles.push({ x: px, z: pz, radius: Math.hypot(8, 6), height: h });
  }

  // 砂潜り時の砂塵リング演出
  const sandRingMat = new THREE.MeshBasicMaterial({ color: 0xd9c298, transparent: true, opacity: 0.65, side: THREE.DoubleSide });
  const sandDustRing = new THREE.Mesh(new THREE.RingGeometry(10, 20, 24), sandRingMat);
  sandDustRing.rotation.x = -Math.PI / 2;
  sandDustRing.position.y = 0.12;
  group.add(sandDustRing);

  // ミミズ型巨像（2倍スケール・15節の環節構造・全長約185m）
  const NUM_SEGMENTS = 15;
  const SEG_SPACING = 12.0;
  const segments = [];
  let weakTail = null;
  let weakMid = null;
  let weakFront = null;

  for (let i = 0; i < NUM_SEGMENTS; i++) {
    const segGroup = new THREE.Group();
    segGroup.scale.setScalar(2);
    group.add(segGroup);

    const t = i / (NUM_SEGMENTS - 1);
    const width = THREE.MathUtils.lerp(6.8, 3.4, t);
    const height = THREE.MathUtils.lerp(6.4, 3.2, t);
    const depth = (SEG_SPACING / 2) + 1.2;
    // ミミズ特有の環帯（前寄りの3〜4節を少し明るい帯色にする）
    const bodyMat = (i === 3 || i === 4) ? mats.wormBand : mats.wormSkin;

    if (i === 0) {
      // 頭部（丸い掘削口）
      makePart(6.8, 6.2, 7.6, 0, 0, 0, mats.wormSkin, segGroup, parts, { isWormPart: true });
      makePart(5.4, 5.0, 2.4, 0, 0, 4.4, mats.stone, segGroup, parts, { isWormPart: true });
      makePart(5.2, 1.2, 5.8, 0, 3.4, -0.5, mats.fur, segGroup, parts, { isWormPart: true });
    } else {
      makePart(width, height, depth, 0, 0, 0, bodyMat, segGroup, parts, { isWormPart: true });
      makePart(width * 0.82, 1.2, depth + 0.2, 0, height * 0.5 + 0.3, 0, mats.fur, segGroup, parts, { isWormPart: true });

      if (i === 11) {
        weakTail = makePart(width * 0.72, 0.45, 4.0, 0, height * 0.5 + 1.1, 0, mats.weakPoint, segGroup, null);
      } else if (i === 6) {
        weakMid = makePart(width * 0.72, 0.45, 4.4, 0, height * 0.5 + 1.1, 0, mats.weakPoint, segGroup, null);
      } else if (i === 2) {
        weakFront = makePart(width * 0.72, 0.45, 4.4, 0, height * 0.5 + 1.1, 0, mats.weakPoint, segGroup, null);
      }
    }

    segments.push({ group: segGroup, height: height * 2, radius: Math.max(width, depth) * 1.1 });
  }

  const weakPoints = [
    { mesh: weakTail, label: '尾寄り' },
    { mesh: weakMid, label: '胴体中央' },
    { mesh: weakFront, label: '頭部後方' }
  ];

  let headDist = 0;
  let shakeOffTimer = 0;
  let wasBurrowing = false;
  const tmpPos = new THREE.Vector3();
  const tmpAhead = new THREE.Vector3();

  // 砂に深く潜る（-16m）⇄ 砂漠から大きく飛び出す（+24m）を繰り返す3D軌道！
  function getWormPoint(s, out) {
    const theta = s * 0.0095;
    const r = 92 + Math.sin(theta * 2.0) * 18 + Math.sin(s * 0.06) * 8;
    const x = Math.cos(theta) * r;
    const z = Math.sin(theta) * r;

    // 砂の中(-16m)と地上(+24m)を交互に潜航・跳躍する波
    const burrowWave = Math.sin(s * 0.036);
    const y = 3.5 + burrowWave * 20.0;

    out.set(x, y, z);
    return out;
  }

  function updateSegmentsPose(time, isThrashing) {
    for (let i = 0; i < NUM_SEGMENTS; i++) {
      const s = headDist - i * SEG_SPACING;
      getWormPoint(s, tmpPos);
      getWormPoint(s + 1.5, tmpAhead);

      if (tmpPos.y > -4) {
        helpers.resolveCirclePillars(tmpPos, segments[i].radius, pillarObstacles, Math.max(0, tmpPos.y), 1.5);
        helpers.resolveCirclePillars(tmpAhead, segments[i].radius, pillarObstacles, Math.max(0, tmpAhead.y), 1.5);
      }

      const seg = segments[i].group;
      seg.position.copy(tmpPos);
      seg.lookAt(tmpAhead);

      if (isThrashing) {
        seg.rotateZ(Math.sin(time * 16 + i * 0.45) * 0.6);
      }
    }
  }

  return {
    id: 12,
    name: '巨像の体力（ミミズ型・全長 約185m）',
    groundMat: mats.sand,
    groundHint: '状態：砂漠（砂から飛び出すミミズ型巨像にしがみつけ！砂に潜る瞬間は離されるな！）',
    group,
    parts,
    weakPoints,
    sight: { node: segments[0].group, pattern: 'burrowAmbush', range: 125, warnText: '🏜 ミミズ型巨像が砂に潜った…！足元から突然飛び出してくるぞ！' },
    lure: {
      customLure(delta, time, pPos) {
        headDist += delta * 12.0;
        const head = segments[0].group;
        const dx = pPos.x - head.position.x;
        const dz = pPos.z - head.position.z;
        if (Math.hypot(dx, dz) > 22) {
          for (const s of segments) {
            s.group.position.x += Math.sign(dx) * Math.min(Math.abs(dx), delta * 6.5);
            s.group.position.z += Math.sign(dz) * Math.min(Math.abs(dz), delta * 6.5);
          }
        }
      }
    },

    reset(playerGroup, camera) {
      headDist = 470;
      shakeOffTimer = 0;
      wasBurrowing = false;
      updateSegmentsPose(0, false);
      for (const seg of segments) seg.group.updateMatrixWorld(true);

      playerGroup.position.set(0, 0, 14);
      camera.position.set(0, 14, 48);
    },

    onPlayerTouch(mesh, ctx) {
      if (mesh && mesh.userData.isWormPart && shakeOffTimer === 0) {
        ctx.setAlert('ミミズ型巨像が砂に潜ったり飛び出したりしている！しがみつけ！', '#1a5c38');
      }
    },

    onWeakPointHit(ctx) {
      shakeOffTimer = 2.4;
      ctx.setAlert('⚠ ミミズ型巨像が体を激しくねじって暴れている！しがみつけ！', '#c0392b');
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
          seg.group.position.y = THREE.MathUtils.lerp(seg.group.position.y, seg.height * 0.45, delta * 1.1);
          seg.group.rotation.x = THREE.MathUtils.lerp(seg.group.rotation.x, 0, delta * 1.2);
          seg.group.rotation.z = THREE.MathUtils.lerp(seg.group.rotation.z, 0, delta * 1.2);
        }
      } else {
        let speed = 18.0;
        let isThrashing = false;

        if (shakeOffTimer > 0) {
          shakeOffTimer = Math.max(0, shakeOffTimer - delta);
          speed = 26.0;
          isThrashing = true;

          if (ctx.standingMesh && ctx.standingMesh.userData.isWormPart) {
            const flingDir = new THREE.Vector3(Math.cos(time * 13), 0.78, Math.sin(time * 13)).normalize();
            ctx.flingPlayer(flingDir, 20, '状態：【振り落とされた！】暴れている間はR1/R2(Shift)でしがみついて！');
          }
          if (shakeOffTimer === 0) ctx.setAlert('', '#c0392b');
        }

        headDist += delta * speed;
        updateSegmentsPose(time, isThrashing);

        // 砂に潜る／砂から飛び出す際の砂塵リング＆アラート演出
        const headY = segments[0].group.position.y;
        const isBurrowingNow = headY < -1.0;
        if (isBurrowingNow && !wasBurrowing && shakeOffTimer === 0) {
          ctx.setAlert('🏜 ミミズ型巨像が砂の中へ潜っていく！', '#8e5a2b');
        } else if (!isBurrowingNow && wasBurrowing && shakeOffTimer === 0) {
          ctx.setAlert('🏜 ミミズ型巨像が砂漠から飛び出した！', '#1a5c38');
        }
        wasBurrowing = isBurrowingNow;

        // 砂面と交差している付近に砂塵リングを表示
        let dustSeg = segments[0].group;
        let minAbsY = Infinity;
        for (const s of segments) {
          const ay = Math.abs(s.group.position.y);
          if (ay < minAbsY) {
            minAbsY = ay;
            dustSeg = s.group;
          }
        }
        sandDustRing.position.x = dustSeg.position.x;
        sandDustRing.position.z = dustSeg.position.z;
        sandDustRing.visible = minAbsY < 10;
        const dustScale = 1 + Math.sin(time * 8) * 0.14;
        sandDustRing.scale.set(dustScale, dustScale, 1);

        // 砂の中に潜ったときに掴んでいない（立っているだけ）と砂に押し出される
        if (ctx.standingMesh && ctx.standingMesh.userData.isWormPart && !ctx.isGrabbing && ctx.playerPos && ctx.playerPos.y < -0.5) {
          const pushDir = new THREE.Vector3(Math.cos(time * 7), 0.9, Math.sin(time * 7)).normalize();
          ctx.flingPlayer(pushDir, 18, '状態：【砂に押し出された！】砂に潜るときはR1/R2(Shift)で掴んで耐えろ！');
        }
      }

      for (const seg of segments) {
        seg.group.updateMatrixWorld(true);
      }
    }
  };
};
