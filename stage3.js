window.createStage3 = function (scene, mats, makePart, helpers) {
  const group = new THREE.Group();
  const parts = [];
  group.visible = false;
  scene.add(group);

  const pillarObstacles = [];

  // 周囲の登れる遺跡の柱（2倍サイズの犬型巨像が余裕をもって通れる間隔）
  const ruinPillars = [
    { x: -58, z: -38, h: 20 },
    { x: 58, z: -38, h: 22 },
    { x: -68, z: 42, h: 19 },
    { x: 68, z: 42, h: 22 },
    { x: 0, z: -92, h: 22 },
    { x: 0, z: 88, h: 20 },
    { x: -98, z: -4, h: 24 },
    { x: 98, z: -4, h: 23 }
  ];
  for (const p of ruinPillars) {
    makePart(7.5, p.h, 7.5, p.x, p.h / 2, p.z, mats.stone, group, parts, { isPillar: true });
    makePart(7.6, 1.8, 7.6, p.x, p.h - 0.9, p.z, mats.fur, group, null);
    pillarObstacles.push({ x: p.x, z: p.z, radius: Math.hypot(3.75, 3.75), height: p.h });
  }

  // 外周の岩壁（装飾）
  for (let i = 0; i < 18; i++) {
    const angle = (i / 18) * Math.PI * 2;
    const radius = 165 + (i % 3) * 18;
    const h = 24 + (i % 4) * 10;
    const px = Math.cos(angle) * radius;
    const pz = Math.sin(angle) * radius;
    makePart(12, h, 10, px, h / 2, pz, mats.stone, group, null);
    pillarObstacles.push({ x: px, z: pz, radius: Math.hypot(6, 5), height: h });
  }

  // 犬型巨像本体（2倍スケール：全長 約48m）
  const dogColossus = new THREE.Group();
  dogColossus.scale.setScalar(2);
  group.add(dogColossus);

  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 8.2, 0);
  dogColossus.add(bodyPivot);

  // 胴体（前胸：体毛＋装甲、腰：体毛）
  makePart(8.2, 6.2, 10.5, 0, 1.0, 3.2, mats.fur, bodyPivot, parts, { isDogPart: true });
  makePart(8.6, 2.2, 6.5, 0, 3.6, 4.5, mats.stone, bodyPivot, parts, { isDogPart: true });
  makePart(7.2, 5.2, 9.0, 0, 0.7, -5.2, mats.fur, bodyPivot, parts, { isDogPart: true });

  // 弱点紋章（3か所：腰・背中中央・頭頂）
  const weakHip = makePart(3.8, 0.45, 3.8, 0, 3.5, -5.2, mats.weakPoint, bodyPivot, null);
  const weakBack = makePart(4.0, 0.45, 3.2, 0, 4.3, -0.4, mats.weakPoint, bodyPivot, null);

  // 首・頭部
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 2.2, 8.2);
  bodyPivot.add(headPivot);

  // 首のたてがみ
  makePart(6.0, 5.0, 5.2, 0, 1.4, 1.6, mats.fur, headPivot, parts, { isDogPart: true });
  // 頭部装甲・マズル
  makePart(5.6, 4.6, 5.8, 0, 2.8, 5.0, mats.stone, headPivot, parts, { isDogPart: true });
  makePart(3.8, 3.0, 5.0, 0, 2.0, 9.4, mats.stone, headPivot, parts, { isDogPart: true });
  const weakHead = makePart(3.2, 0.45, 3.4, 0, 5.3, 5.0, mats.weakPoint, headPivot, null);

  const weakPoints = [
    { mesh: weakHip, label: '腰' },
    { mesh: weakBack, label: '背中中央' },
    { mesh: weakHead, label: '頭頂' }
  ];
  // 尖った耳（左右）
  makePart(1.3, 3.2, 1.6, -2.2, 5.8, 4.0, mats.stone, headPivot, null);
  makePart(1.3, 3.2, 1.6, 2.2, 5.8, 4.0, mats.stone, headPivot, null);
  // 光る目（左右）
  makePart(0.8, 0.8, 0.6, -2.0, 3.4, 7.9, mats.eye, headPivot, null);
  makePart(0.8, 0.8, 0.6, 2.0, 3.4, 7.9, mats.eye, headPivot, null);

  // 尻尾（掴みやすいように後方やや下向きに伸びる）
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 1.2, -9.4);
  bodyPivot.add(tailPivot);
  makePart(2.8, 2.8, 9.5, 0, -1.2, -4.4, mats.fur, tailPivot, parts, { isDogPart: true });

  // 四肢（前脚左右・後脚左右）
  function createLeg(x, y, z, mat) {
    const legPivot = new THREE.Group();
    legPivot.position.set(x, y, z);
    bodyPivot.add(legPivot);
    makePart(3.0, 8.2, 3.4, 0, -4.1, 0, mat, legPivot, parts, { isDogPart: true });
    makePart(3.4, 1.6, 4.4, 0, -7.4, 0.6, mats.stone, legPivot, parts, { isDogPart: true });
    return legPivot;
  }

  const frontLeftLeg = createLeg(3.6, 0, 5.8, mats.stone);
  const frontRightLeg = createLeg(-3.6, 0, 5.8, mats.stone);
  const backLeftLeg = createLeg(3.3, 0, -6.4, mats.fur);
  const backRightLeg = createLeg(-3.3, 0, -6.4, mats.fur);

  const DOG_RADIUS = 23.0;
  let aiState = 'patrol'; // 'patrol' | 'charge' | 'rest'
  let stateTimer = 0;
  let shakeOffTimer = 0;
  let targetYaw = 0;

  return {
    id: 3,
    name: '巨像の体力（犬型・全長 約48m）',
    groundMat: mats.canyonGround,
    groundHint: '状態：地上（遺跡の柱から飛び乗るか、犬型巨像の足・尻尾にしがみつけ！）',
    group,
    parts,
    weakPoints,
    sight: { node: headPivot, pattern: 'howlDash', range: 110, warnText: '🐺 ワォォーン！犬型巨像が遠吠えを上げた！高速突進が来るぞ！' },
    lure: { node: dogColossus, speed: 9.0, minDist: 28, radius: DOG_RADIUS, obstacles: pillarObstacles },

    reset(playerGroup, camera) {
      aiState = 'patrol';
      stateTimer = 0;
      shakeOffTimer = 0;
      targetYaw = 0;
      playerGroup.position.set(0, 0, 32);
      dogColossus.position.set(0, 0, -48);
      dogColossus.rotation.set(0, 0, 0);
      bodyPivot.position.set(0, 8.2, 0);
      bodyPivot.rotation.set(0, 0, 0);
      headPivot.rotation.set(0, 0, 0);
      tailPivot.rotation.set(0.25, 0, 0);
      camera.position.set(0, 12, 58);
    },

    onPlayerTouch(mesh, ctx) {
      if (mesh && mesh.userData.isDogPart && aiState === 'rest') {
        aiState = 'charge';
        stateTimer = 0;
        ctx.setAlert('犬型巨像が激しく走り出した！振り落とされるな！', '#c0392b');
      }
    },

    onWeakPointHit(ctx) {
      shakeOffTimer = 2.4;
      ctx.setAlert('⚠ 犬型巨像が激しく跳ねて暴れている！しがみつけ！', '#c0392b');
    },

    onDefeated() {
      shakeOffTimer = 0;
    },

    isShaking() {
      return shakeOffTimer > 0;
    },

    update(delta, time, ctx) {
      if (ctx.bossDefeated) {
        bodyPivot.position.y = THREE.MathUtils.lerp(bodyPivot.position.y, 3.2, delta * 1.4);
        bodyPivot.rotation.z = THREE.MathUtils.lerp(bodyPivot.rotation.z, Math.PI / 2 - 0.15, delta * 1.2);
        bodyPivot.rotation.x = THREE.MathUtils.lerp(bodyPivot.rotation.x, 0.1, delta * 1.2);
        headPivot.rotation.x = THREE.MathUtils.lerp(headPivot.rotation.x, 0.4, delta * 1.2);
      } else if (shakeOffTimer > 0) {
        shakeOffTimer = Math.max(0, shakeOffTimer - delta);
        const buck = Math.sin(time * 14);
        const twist = Math.cos(time * 11);

        bodyPivot.rotation.x = buck * 0.28;
        bodyPivot.rotation.z = twist * 0.24;
        bodyPivot.position.y = 8.2 + Math.abs(buck) * 1.2;
        headPivot.rotation.y = twist * 0.35;
        tailPivot.rotation.y = -twist * 0.4;

        frontLeftLeg.rotation.x = -0.4 + buck * 0.35;
        frontRightLeg.rotation.x = -0.4 + buck * 0.35;
        backLeftLeg.rotation.x = 0.35 - buck * 0.35;
        backRightLeg.rotation.x = 0.35 - buck * 0.35;

        if (ctx.standingMesh && ctx.standingMesh.userData.isDogPart) {
          const flingDir = new THREE.Vector3(Math.cos(time * 14), 0.85, Math.sin(time * 14)).normalize();
          ctx.flingPlayer(flingDir, 19, '状態：【振り落とされた！】暴れている間はR1/R2(Shift)でしがみついて！');
        }

        if (shakeOffTimer === 0) {
          bodyPivot.rotation.set(0, 0, 0);
          bodyPivot.position.y = 8.2;
          headPivot.rotation.y = 0;
          ctx.setAlert('', '#c0392b');
        }
      } else {
        stateTimer += delta;
        const playerPos = ctx.playerPos || new THREE.Vector3(0, 0, 0);
        const toPlayerX = playerPos.x - dogColossus.position.x;
        const toPlayerZ = playerPos.z - dogColossus.position.z;
        const distToPlayer = Math.hypot(toPlayerX, toPlayerZ);

        // 状態遷移：patrol(ゆったり) -> charge(短め) -> rest(長め)
        if (aiState === 'patrol' && stateTimer > 6.5) {
          aiState = 'charge';
          stateTimer = 0;
          targetYaw = Math.atan2(toPlayerX, toPlayerZ);
          ctx.setAlert('犬型巨像が突進してくる！', '#c0392b');
        } else if (aiState === 'charge' && stateTimer > 2.8) {
          aiState = 'rest';
          stateTimer = 0;
          ctx.setAlert('犬型巨像が息を整えている！今が乗るチャンス！', '#1a5c38');
        } else if (aiState === 'rest' && stateTimer > 4.8) {
          aiState = 'patrol';
          stateTimer = 0;
          ctx.setAlert('', '#1a5c38');
        }

        if (aiState === 'rest') {
          const pant = Math.sin(time * 3.2);
          bodyPivot.position.y = THREE.MathUtils.lerp(bodyPivot.position.y, 7.2 + pant * 0.14, delta * 3);
          bodyPivot.rotation.x = THREE.MathUtils.lerp(bodyPivot.rotation.x, 0.08, delta * 3);
          bodyPivot.rotation.z = THREE.MathUtils.lerp(bodyPivot.rotation.z, 0, delta * 4);
          headPivot.rotation.x = 0.22 + pant * 0.06;
          tailPivot.rotation.x = THREE.MathUtils.lerp(tailPivot.rotation.x, 0.45, delta * 3);
          tailPivot.rotation.y = Math.sin(time * 2.0) * 0.12;

          frontLeftLeg.rotation.x = THREE.MathUtils.lerp(frontLeftLeg.rotation.x, 0, delta * 4);
          frontRightLeg.rotation.x = THREE.MathUtils.lerp(frontRightLeg.rotation.x, 0, delta * 4);
          backLeftLeg.rotation.x = THREE.MathUtils.lerp(backLeftLeg.rotation.x, 0, delta * 4);
          backRightLeg.rotation.x = THREE.MathUtils.lerp(backRightLeg.rotation.x, 0, delta * 4);
        } else {
          const isCharging = aiState === 'charge';
          const moveSpeed = isCharging ? 10.5 : 5.4;
          const gallopFreq = isCharging ? 5.6 : 3.2;

          // アリーナ外周に近づいたら中央へ戻る
          const distFromCenter = Math.hypot(dogColossus.position.x, dogColossus.position.z);
          if (distFromCenter > 120) {
            targetYaw = Math.atan2(-dogColossus.position.x, -dogColossus.position.z);
          } else if (isCharging) {
            if (distToPlayer > 22) {
              targetYaw = Math.atan2(toPlayerX, toPlayerZ);
            }
          } else {
            const orbitYaw = Math.atan2(toPlayerX, toPlayerZ) + Math.PI * 0.35;
            targetYaw = orbitYaw;
          }

          targetYaw = helpers.avoidPillarsYaw(dogColossus.position, targetYaw, DOG_RADIUS, pillarObstacles, 24);
          dogColossus.rotation.y = helpers.lerpAngle(dogColossus.rotation.y, targetYaw, delta * (isCharging ? 1.6 : 1.1));
          dogColossus.translateZ(delta * moveSpeed);

          // 柱を絶対にすり抜けないハード押し戻し
          helpers.resolveCirclePillars(dogColossus.position, DOG_RADIUS, pillarObstacles, 0, 2.0);

          // 落ち着いた歩行・走行アニメーション
          const phase = time * gallopFreq;
          const frontSwing = Math.sin(phase) * (isCharging ? 0.48 : 0.32);
          const backSwing = Math.sin(phase + Math.PI * 0.85) * (isCharging ? 0.48 : 0.32);

          frontLeftLeg.rotation.x = frontSwing;
          frontRightLeg.rotation.x = Math.sin(phase + 0.35) * (isCharging ? 0.45 : 0.3);
          backLeftLeg.rotation.x = backSwing;
          backRightLeg.rotation.x = Math.sin(phase + Math.PI * 0.85 + 0.35) * (isCharging ? 0.45 : 0.3);

          bodyPivot.position.y = 8.2 + Math.abs(Math.sin(phase)) * (isCharging ? 0.55 : 0.25);
          bodyPivot.rotation.x = Math.cos(phase) * (isCharging ? 0.08 : 0.035);
          bodyPivot.rotation.z = THREE.MathUtils.lerp(bodyPivot.rotation.z, 0, delta * 5);
          headPivot.rotation.x = Math.sin(phase) * 0.05;
          tailPivot.rotation.x = THREE.MathUtils.lerp(tailPivot.rotation.x, 0.12, delta * 4);
          tailPivot.rotation.y = Math.sin(phase * 0.7) * 0.2;
        }
      }

      dogColossus.updateMatrixWorld(true);
    }
  };
};
