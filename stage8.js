window.createStage8 = function (scene, mats, makePart, helpers) {
  const group = new THREE.Group();
  const parts = [];
  group.visible = false;
  scene.add(group);

  // 広大な海（半透明の波打つ海面＋深い海底）
  const seabedMat = new THREE.MeshStandardMaterial({ color: 0x0c2436, roughness: 0.95 });
  const seabed = new THREE.Mesh(new THREE.PlaneGeometry(1800, 1800), seabedMat);
  seabed.rotation.x = -Math.PI / 2;
  seabed.position.y = -48;
  seabed.receiveShadow = true;
  group.add(seabed);

  const seaGeo = new THREE.PlaneGeometry(1800, 1800, 42, 42);
  const seaBaseZ = new Float32Array(seaGeo.attributes.position.count);
  for (let i = 0; i < seaBaseZ.length; i++) {
    seaBaseZ[i] = seaGeo.attributes.position.getZ(i);
  }
  const seaMat = new THREE.MeshStandardMaterial({
    color: 0x16648c,
    roughness: 0.2,
    metalness: 0.35,
    transparent: true,
    opacity: 0.62,
    side: THREE.DoubleSide
  });
  const seaSurface = new THREE.Mesh(seaGeo, seaMat);
  seaSurface.rotation.x = -Math.PI / 2;
  seaSurface.position.y = 0;
  group.add(seaSurface);

  // 小さい浮島を6個作成（サメがこの近くに浮上したときに飛び乗って掴める）
  const islandConfigs = [
    { x: 0, z: 26, w: 12, d: 12 },
    { x: 75, z: -20, w: 11, d: 11 },
    { x: -75, z: -20, w: 11, d: 11 },
    { x: 52, z: -88, w: 12, d: 10 },
    { x: -52, z: -88, w: 10, d: 12 },
    { x: 0, z: 102, w: 12, d: 12 }
  ];
  const islandObstacles = [];
  const floatingIslands = [];
  const wakeMat = new THREE.MeshBasicMaterial({ color: 0xdcf4ff, transparent: true, opacity: 0.52, side: THREE.DoubleSide });

  for (let i = 0; i < islandConfigs.length; i++) {
    const cfg = islandConfigs[i];
    const islandGroup = new THREE.Group();
    islandGroup.position.set(cfg.x, 0, cfg.z);
    group.add(islandGroup);

    // 岩の土台＋草の天面（登って立てる）
    makePart(cfg.w, 2.2, cfg.d, 0, 0.5, 0, mats.stone, islandGroup, parts, { isPillar: true, isIsland: true });
    makePart(cfg.w * 0.92, 0.6, cfg.d * 0.92, 0, 1.9, 0, mats.fur, islandGroup, parts, { isPillar: true, isIsland: true });

    // 浮島まわりの白波リング
    const ring = new THREE.Mesh(new THREE.RingGeometry(cfg.w * 0.62, cfg.w * 0.85, 24), wakeMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.08;
    islandGroup.add(ring);

    floatingIslands.push({ group: islandGroup, phase: i * 1.1, x: cfg.x, z: cfg.z });
    islandObstacles.push({ x: cfg.x, z: cfg.z, radius: Math.hypot(cfg.w / 2, cfg.d / 2), height: 3.0 });
  }

  // サメ周囲の波しぶきリング
  const sharkWake = new THREE.Mesh(new THREE.RingGeometry(15, 24, 28), wakeMat);
  sharkWake.rotation.x = -Math.PI / 2;
  sharkWake.position.y = 0.08;
  group.add(sharkWake);

  // サメ型巨像本体（2倍スケール：全長 約88m）
  const sharkColossus = new THREE.Group();
  sharkColossus.scale.setScalar(2);
  group.add(sharkColossus);

  const sharkRollPivot = new THREE.Group();
  sharkColossus.add(sharkRollPivot);

  // 流線型の胴体（背中：サメ肌＋登れる海藻体毛、腹：白）
  makePart(10.0, 6.2, 20.0, 0, 2.2, 0, mats.sharkSkin, sharkRollPivot, parts, { isSharkPart: true });
  makePart(8.6, 2.2, 18.0, 0, -1.2, 0, mats.sharkBelly, sharkRollPivot, null);
  makePart(7.4, 1.4, 17.5, 0, 5.7, -0.5, mats.fur, sharkRollPivot, parts, { isSharkPart: true });

  // 巨大な背びれ
  makePart(1.8, 7.6, 7.2, 0, 9.2, 0.5, mats.sharkSkin, sharkRollPivot, parts, { isSharkPart: true });
  makePart(2.0, 3.0, 4.5, 0, 7.0, 1.2, mats.fur, sharkRollPivot, parts, { isSharkPart: true });

  // 頭部・尖った鼻先・顎
  makePart(8.2, 5.2, 9.5, 0, 2.2, 14.0, mats.sharkSkin, sharkRollPivot, parts, { isSharkPart: true });
  makePart(5.6, 3.2, 5.5, 0, 2.8, 20.5, mats.sharkSkin, sharkRollPivot, parts, { isSharkPart: true });
  makePart(6.2, 1.2, 6.5, 0, 5.1, 13.5, mats.fur, sharkRollPivot, parts, { isSharkPart: true });
  const jawPivot = new THREE.Group();
  jawPivot.position.set(0, -0.2, 12.5);
  sharkRollPivot.add(jawPivot);
  makePart(5.6, 1.6, 7.2, 0, -0.4, 4.2, mats.sharkBelly, jawPivot, null);
  makePart(0.9, 0.9, 0.8, -3.9, 3.2, 16.5, mats.eye, sharkRollPivot, null);
  makePart(0.9, 0.9, 0.8, 3.9, 3.2, 16.5, mats.eye, sharkRollPivot, null);

  // 左右の大きな胸びれ
  makePart(11.0, 1.3, 6.5, 9.2, 0.5, 4.0, mats.sharkSkin, sharkRollPivot, parts, { isSharkPart: true });
  makePart(11.0, 1.3, 6.5, -9.2, 0.5, 4.0, mats.sharkSkin, sharkRollPivot, parts, { isSharkPart: true });

  // 後部胴体＆左右に大きく振る尾びれ
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 2.0, -10.2);
  sharkRollPivot.add(tailPivot);
  makePart(6.2, 4.6, 11.5, 0, 0, -5.5, mats.sharkSkin, tailPivot, parts, { isSharkPart: true });
  makePart(4.8, 1.2, 10.5, 0, 2.6, -5.5, mats.fur, tailPivot, parts, { isSharkPart: true });
  makePart(1.6, 9.8, 5.2, 0, 3.2, -13.0, mats.sharkSkin, tailPivot, parts, { isSharkPart: true });
  makePart(1.4, 5.2, 4.0, 0, -2.6, -12.2, mats.sharkSkin, tailPivot, null);

  // 弱点紋章（3か所：尾びれの前・背びれの付け根・頭部）
  const weakTail = makePart(3.8, 0.45, 4.4, 0, 3.45, -5.5, mats.weakPoint, tailPivot, null);
  const weakDorsal = makePart(4.2, 0.45, 4.6, 0, 6.65, -4.5, mats.weakPoint, sharkRollPivot, null);
  const weakHead = makePart(4.0, 0.45, 4.2, 0, 5.95, 13.5, mats.weakPoint, sharkRollPivot, null);

  const weakPoints = [
    { mesh: weakTail, label: '尾びれの前' },
    { mesh: weakDorsal, label: '背びれの付け根' },
    { mesh: weakHead, label: '頭部' }
  ];

  const SHARK_ISLAND_RADIUS = 16.0;
  let swimMode = 'freeRoam'; // 'freeRoam' | 'approachIsland' | 'islandBite' | 'surface' | 'dive'
  let modeTimer = 0;
  let nextModeDuration = 4.5;
  let targetDepthY = -2.0;
  let hasMountedOnce = false;
  let shakeOffTimer = 0;
  let targetYaw = 0;
  let freeRoamAngle = 0;
  let biteTimer = 0;

  function chooseNextOceanPattern(ctx, forceDive = false) {
    if (forceDive) {
      swimMode = 'dive';
    } else if (swimMode === 'dive') {
      swimMode = Math.random() < 0.7 ? 'surface' : 'dive';
    } else {
      swimMode = Math.random() < 0.7 ? 'dive' : 'surface';
    }

    modeTimer = 0;
    nextModeDuration = 3.2 + Math.random() * 3.0;

    if (swimMode === 'dive') {
      targetDepthY = -16.0 - Math.random() * 14.0; // 深く沈む
      ctx.setAlert('サメ型巨像が海の奥深くへ沈んでいく！離されるな！', '#1b4f72');
    } else {
      targetDepthY = 1.5 + Math.random() * 4.0; // 大きく浮上
      ctx.setAlert('サメ型巨像が海面へ大きく浮上した！', '#1a5c38');
    }
  }

  return {
    id: 8,
    name: '巨像の体力（サメ型・全長 約88m）',
    groundMat: mats.ocean,
    hideDefaultGround: true,
    groundHint: '状態：浮島・海上（浮島のそばにサメが浮上したら飛び乗って掴め！）',
    group,
    parts,
    weakPoints,
    sight: { node: sharkRollPivot, pattern: 'finBreach', range: 130, warnText: '🦈 サメの背びれが猛スピードで迫ってくる！下からの突き上げに注意！' },
    lure: { node: sharkColossus, speed: 12.0, minDist: 28, radius: SHARK_ISLAND_RADIUS, obstacles: islandObstacles },

    reset(playerGroup, camera) {
      swimMode = 'freeRoam';
      modeTimer = 0;
      nextModeDuration = 4.5;
      targetDepthY = -2.5;
      hasMountedOnce = false;
      shakeOffTimer = 0;
      targetYaw = 0;
      freeRoamAngle = 0;
      biteTimer = 0;
      // 最初の小さい浮島の上からスタート
      playerGroup.position.set(0, 2.3, 26);
      sharkColossus.position.set(85, -2.5, -65);
      sharkColossus.rotation.set(0, 0, 0);
      sharkRollPivot.rotation.set(0, 0, 0);
      tailPivot.rotation.set(0, 0, 0);
      jawPivot.rotation.set(0, 0, 0);
      camera.position.set(0, 14, 54);
    },

    onPlayerTouch(mesh, ctx) {
      if (mesh && mesh.userData.isSharkPart && !hasMountedOnce) {
        hasMountedOnce = true;
        chooseNextOceanPattern(ctx, Math.random() < 0.65);
      }
    },

    onWeakPointHit(ctx) {
      shakeOffTimer = 2.4;
      ctx.setAlert('⚠ サメ型巨像が海中で激しく回転して暴れている！しがみつけ！', '#c0392b');
    },

    onDefeated() {
      shakeOffTimer = 0;
    },

    isShaking() {
      return shakeOffTimer > 0;
    },

    update(delta, time, ctx) {
      // 海面の波アニメーション
      const posAttr = seaGeo.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        const vx = posAttr.getX(i);
        const vy = posAttr.getY(i);
        const wave = Math.sin(vx * 0.03 + time * 1.5) * 0.45 + Math.cos(vy * 0.025 + time * 1.2) * 0.4;
        posAttr.setZ(i, seaBaseZ[i] + wave);
      }
      posAttr.needsUpdate = true;

      // 小さい浮島を波に合わせてゆるやかに揺らす
      for (const isl of floatingIslands) {
        isl.group.position.y = Math.sin(time * 1.4 + isl.phase) * 0.22;
        isl.group.updateMatrixWorld(true);
      }

      if (ctx.bossDefeated) {
        sharkColossus.position.y = THREE.MathUtils.lerp(sharkColossus.position.y, -4.0, delta * 0.8);
        sharkRollPivot.rotation.z = THREE.MathUtils.lerp(sharkRollPivot.rotation.z, Math.PI - 0.15, delta * 0.9);
        sharkRollPivot.rotation.x = THREE.MathUtils.lerp(sharkRollPivot.rotation.x, 0, delta * 1.0);
      } else if (shakeOffTimer > 0) {
        shakeOffTimer = Math.max(0, shakeOffTimer - delta);
        const progress = 1 - (shakeOffTimer / 2.4);
        sharkRollPivot.rotation.z = Math.sin(progress * Math.PI * 3) * 0.95;
        tailPivot.rotation.y = Math.sin(time * 18) * 0.55;
        jawPivot.rotation.x = 0.35 + Math.abs(Math.sin(time * 14)) * 0.2;

        if (ctx.standingMesh && ctx.standingMesh.userData.isSharkPart) {
          const flingDir = new THREE.Vector3(Math.cos(time * 13), 0.78, Math.sin(time * 13)).normalize();
          ctx.flingPlayer(flingDir, 19, '状態：【回転で海へ振り落とされた！】R1/R2(Shift)でしがみついて！');
        }

        if (shakeOffTimer === 0) {
          sharkRollPivot.rotation.z = 0;
          jawPivot.rotation.x = 0;
          ctx.setAlert('', '#c0392b');
        }
      } else {
        const playerOnShark = Boolean(
          (ctx.isGrabbing && ctx.grabbedMesh && ctx.grabbedMesh.userData.isSharkPart) ||
          (ctx.standingMesh && ctx.standingMesh.userData.isSharkPart)
        );
        const playerOnIsland = Boolean(
          (ctx.standingMesh && ctx.standingMesh.userData.isIsland) ||
          (ctx.isGrabbing && ctx.grabbedMesh && ctx.grabbedMesh.userData.isIsland)
        );
        const playerPos = ctx.playerPos || new THREE.Vector3(0, 0, 26);

        if (playerOnShark) {
          if (swimMode === 'approachIsland' || swimMode === 'islandBite' || swimMode === 'freeRoam') {
            chooseNextOceanPattern(ctx, true);
          } else {
            modeTimer += delta;
            if (modeTimer >= nextModeDuration) {
              chooseNextOceanPattern(ctx, false);
            }
          }
        } else if (playerOnIsland) {
          // プレイヤーが小さい浮島に乗ったら、その浮島へ真っ直ぐ近づいて噛みつく！
          hasMountedOnce = false;
          if (swimMode !== 'islandBite') swimMode = 'approachIsland';
        } else {
          // プレイヤーが海を泳いでいる間は、サメは遠くを自由に泳ぐ！
          hasMountedOnce = false;
          swimMode = 'freeRoam';
        }

        let speed = 15.0;
        let bitingIsland = false;
        let nearestIsland = floatingIslands[0];
        let minD = Infinity;
        for (const isl of floatingIslands) {
          const d = Math.hypot(isl.x - playerPos.x, isl.z - playerPos.z);
          if (d < minD) {
            minD = d;
            nearestIsland = isl;
          }
        }

        if (swimMode === 'approachIsland') {
          const toIslX = nearestIsland.x - sharkColossus.position.x;
          const toIslZ = nearestIsland.z - sharkColossus.position.z;
          const distToIsl = Math.hypot(toIslX, toIslZ);

          // 方向転換せず浮島へ真っ直ぐ接近し、近づいたら噛みつきアクションへ！
          targetYaw = Math.atan2(toIslX, toIslZ);
          if (distToIsl < 48) {
            swimMode = 'islandBite';
            biteTimer = 0;
            ctx.setAlert('🦈 サメ型巨像が浮島めがけて大口を開けて噛みついてくる！頭へ飛び乗れ！', '#c0392b');
          } else {
            targetDepthY = -2.2;
            speed = 9.0;
            ctx.setAlert('サメ型巨像が浮島へゆっくり真っ直ぐ近づいてきている...', '#1b4f72');
          }
        } else if (swimMode === 'islandBite') {
          bitingIsland = true;
          biteTimer += delta;
          const toIslX = nearestIsland.x - sharkColossus.position.x;
          const toIslZ = nearestIsland.z - sharkColossus.position.z;
          const distToIsl = Math.hypot(toIslX, toIslZ);

          // 方向転換せず浮島を正面に見据えたまま大顎で噛みつく！
          targetYaw = Math.atan2(toIslX, toIslZ);
          targetDepthY = -0.8;
          speed = (distToIsl > 27) ? 6.5 : 0.8;

          // 大口を開けてガブリと噛みつく顎アニメーション
          if (biteTimer < 1.2) {
            jawPivot.rotation.x = THREE.MathUtils.lerp(jawPivot.rotation.x, 0.78, delta * 6);
          } else if (biteTimer < 1.7) {
            jawPivot.rotation.x = THREE.MathUtils.lerp(jawPivot.rotation.x, 0.04, delta * 14);
          } else if (biteTimer < 2.6) {
            jawPivot.rotation.x = THREE.MathUtils.lerp(jawPivot.rotation.x, 0.65, delta * 5);
          } else {
            jawPivot.rotation.x = THREE.MathUtils.lerp(jawPivot.rotation.x, 0.06, delta * 12);
          }

          if (biteTimer >= 3.4) {
            swimMode = 'approachIsland';
            biteTimer = 0;
          }
        } else if (swimMode === 'freeRoam') {
          // プレイヤーが泳いでいる間は、遠くの沖合を自由に大きく回遊する
          freeRoamAngle += delta * 0.14;
          const roamRadius = 135 + Math.sin(time * 0.35) * 28;
          const goalX = Math.cos(freeRoamAngle) * roamRadius;
          const goalZ = Math.sin(freeRoamAngle) * roamRadius;
          const distToPlayer = Math.hypot(playerPos.x - sharkColossus.position.x, playerPos.z - sharkColossus.position.z);

          if (distToPlayer < 60) {
            // 泳いでいるプレイヤーからは遠ざかるように沖へ泳ぐ
            targetYaw = Math.atan2(sharkColossus.position.x - playerPos.x, sharkColossus.position.z - playerPos.z);
          } else {
            targetYaw = Math.atan2(goalX - sharkColossus.position.x, goalZ - sharkColossus.position.z);
          }
          targetDepthY = -3.2 + Math.sin(time * 0.7) * 2.5;
          speed = 16.0;
          ctx.setAlert('サメ型巨像は沖合を自由に泳いでいる…小さい浮島に乗ると近づいてくる！', '#1b4f72');
        } else {
          // プレイヤーがサメに乗っている間は、急に方向転換せず一定の緩やかなカーブで滑らかに泳ぐ！
          speed = (swimMode === 'dive') ? 17.5 : 13.5;
          const distFromCenter = Math.hypot(sharkColossus.position.x, sharkColossus.position.z);
          if (distFromCenter > 175) {
            const toCenter = Math.atan2(-sharkColossus.position.x, -sharkColossus.position.z);
            targetYaw = helpers.lerpAngle(sharkColossus.rotation.y, toCenter, delta * 0.45);
          } else {
            targetYaw = sharkColossus.rotation.y + delta * 0.14;
          }
        }

        // 浮島への接近・噛みつき中や、プレイヤー搭乗中は急な方向転換（回避旋回）をしない
        if (!bitingIsland && swimMode !== 'approachIsland' && !playerOnShark) {
          targetYaw = helpers.avoidPillarsYaw(sharkColossus.position, targetYaw, SHARK_ISLAND_RADIUS, islandObstacles, 14);
        }
        const turnRate = playerOnShark ? 0.85 : 2.2;
        sharkColossus.rotation.y = helpers.lerpAngle(sharkColossus.rotation.y, targetYaw, delta * turnRate);
        sharkColossus.translateZ(delta * speed);

        // 浮島をすり抜けない押し戻し（深く潜っているときは下を通過できる）
        helpers.resolveCirclePillars(sharkColossus.position, SHARK_ISLAND_RADIUS, islandObstacles, Math.abs(sharkColossus.position.y) > 8 ? 99 : 0, 1.5);

        const prevY = sharkColossus.position.y;
        const desiredY = targetDepthY + Math.sin(time * 2.0) * 0.55;
        sharkColossus.position.y = THREE.MathUtils.lerp(sharkColossus.position.y, desiredY, delta * 1.7);
        const vy = (sharkColossus.position.y - prevY) / Math.max(delta, 0.001);
        const desiredPitch = THREE.MathUtils.clamp(-vy * 0.05, -0.45, 0.45);
        sharkRollPivot.rotation.x = THREE.MathUtils.lerp(sharkRollPivot.rotation.x, desiredPitch, delta * 3.0);

        sharkRollPivot.rotation.z = THREE.MathUtils.lerp(sharkRollPivot.rotation.z, Math.sin(time * 1.8) * 0.08, delta * 3);
        tailPivot.rotation.y = Math.sin(time * (swimMode === 'dive' ? 7.0 : 5.0)) * 0.36;
        if (!bitingIsland) {
          jawPivot.rotation.x = (swimMode !== 'dive') ? 0.14 : 0.05;
        }

        // 海中に入っているときに掴んでいない（立っているだけ）なら水圧で後方へ押し流される！
        // 海上に出ている間（playerPos.y >= -0.4）は掴まなくても自由に歩ける
        if (ctx.standingMesh && ctx.standingMesh.userData.isSharkPart && !ctx.isGrabbing) {
          if (playerPos.y < -0.4) {
            const backDir = new THREE.Vector3(-Math.sin(sharkColossus.rotation.y), 0.45, -Math.cos(sharkColossus.rotation.y)).normalize();
            ctx.flingPlayer(backDir, 18, '状態：【水圧に押し流された！】海中ではR1/R2(Shift)で掴んで耐えろ！');
            ctx.setAlert('🌊 海中の水圧に押された！潜っている間は掴んでいないと流される！', '#1b4f72');
          }
        }
      }

      sharkWake.position.x = sharkColossus.position.x;
      sharkWake.position.z = sharkColossus.position.z;
      const depthFade = THREE.MathUtils.clamp(1 - Math.abs(sharkColossus.position.y) / 20, 0.08, 0.65);
      wakeMat.opacity = depthFade;
      const wakeScale = 1 + Math.sin(time * 3.5) * 0.08;
      sharkWake.scale.set(wakeScale, wakeScale, 1);

      sharkColossus.updateMatrixWorld(true);
    }
  };
};
