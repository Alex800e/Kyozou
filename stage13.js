window.createStage13 = function (scene, mats, makePart, helpers) {
  const group = new THREE.Group();
  const parts = [];
  group.visible = false;
  scene.add(group);

  const pillarObstacles = [];

  // 迷宮遺跡の登れる石柱（2倍サイズのミノタウロスに合わせて配置）
  const labyrinthPillars = [
    { x: -64, z: -48, h: 36 },
    { x: 64, z: -48, h: 40 },
    { x: -74, z: 46, h: 34 },
    { x: 74, z: 46, h: 38 },
    { x: 0, z: -112, h: 40 },
    { x: 0, z: 102, h: 36 },
    { x: -118, z: 0, h: 42 },
    { x: 118, z: 0, h: 38 }
  ];
  for (const p of labyrinthPillars) {
    makePart(8.5, p.h, 8.5, p.x, p.h / 2, p.z, mats.stone, group, parts, { isPillar: true });
    makePart(8.6, 2.0, 8.6, p.x, p.h - 1.0, p.z, mats.fur, group, null);
    pillarObstacles.push({ x: p.x, z: p.z, radius: Math.hypot(4.25, 4.25), height: p.h });
  }

  // 外周の迷宮壁（装飾）
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    const radius = 195 + (i % 3) * 18;
    const h = 34 + (i % 4) * 10;
    const px = Math.cos(angle) * radius;
    const pz = Math.sin(angle) * radius;
    makePart(16, h, 10, px, h / 2, pz, mats.stone, group, null);
    pillarObstacles.push({ x: px, z: pz, radius: Math.hypot(8, 5), height: h });
  }

  // ミノタウロス型巨像（2倍スケール：全高 約70m）
  const minotaur = new THREE.Group();
  minotaur.scale.setScalar(2);
  group.add(minotaur);

  // 両脚（獣脚風の太い脚）
  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(-5.2, 16, 0);
  minotaur.add(rightLegPivot);
  makePart(6.2, 16, 6.8, 0, -8, 0, mats.minotaurFur, rightLegPivot, parts, { isMinotaurPart: true });
  makePart(6.6, 2.2, 7.8, 0, -15, 0.6, mats.stone, rightLegPivot, parts, { isMinotaurPart: true });

  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(5.2, 16, 0);
  minotaur.add(leftLegPivot);
  makePart(6.2, 16, 6.8, 0, -8, 0, mats.minotaurFur, leftLegPivot, parts, { isMinotaurPart: true });
  makePart(6.6, 2.2, 7.8, 0, -15, 0.6, mats.stone, leftLegPivot, parts, { isMinotaurPart: true });

  // 筋骨隆々の胴体＋肩装甲＋背中の体毛
  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0, 16, 0);
  minotaur.add(torsoPivot);

  makePart(16.5, 16.0, 10.5, 0, 8.2, 0, mats.minotaurFur, torsoPivot, parts, { isMinotaurPart: true });
  makePart(13.5, 13.5, 2.2, 0, 8.5, -5.8, mats.fur, torsoPivot, parts, { isMinotaurPart: true });
  makePart(18.0, 3.6, 11.2, 0, 15.2, 0, mats.stone, torsoPivot, parts, { isMinotaurPart: true });

  // 猛牛の頭部・巨大な2本の湾曲した角
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 17.5, 2.0);
  torsoPivot.add(headPivot);

  makePart(7.6, 7.2, 8.6, 0, 3.2, 1.5, mats.minotaurFur, headPivot, parts, { isMinotaurPart: true });
  makePart(5.4, 4.2, 5.2, 0, 1.6, 7.2, mats.stone, headPivot, parts, { isMinotaurPart: true });
  makePart(6.4, 1.4, 6.8, 0, 7.1, 1.0, mats.fur, headPivot, parts, { isMinotaurPart: true });
  // 巨大な左右の牛角
  makePart(6.5, 2.0, 2.0, -6.2, 5.5, 1.8, mats.tusk, headPivot, null);
  makePart(2.0, 6.5, 2.0, -8.8, 8.2, 3.0, mats.tusk, headPivot, null);
  makePart(6.5, 2.0, 2.0, 6.2, 5.5, 1.8, mats.tusk, headPivot, null);
  makePart(2.0, 6.5, 2.0, 8.8, 8.2, 3.0, mats.tusk, headPivot, null);
  // 赤く光る目
  makePart(1.1, 1.0, 0.7, -2.6, 4.0, 5.9, mats.redEye, headPivot, null);
  makePart(1.1, 1.0, 0.7, 2.6, 4.0, 5.9, mats.redEye, headPivot, null);

  // 右腕＋巨大な石の両刃戦斧（振り下ろし時に登る足場にもなる！）
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(-11.2, 14.0, 0);
  torsoPivot.add(rightArmPivot);
  makePart(4.8, 19.0, 5.4, 0, -8.5, 0, mats.fur, rightArmPivot, parts, { isMinotaurPart: true });
  // 巨大戦斧の柄＆刃
  makePart(1.6, 1.6, 22.0, 0, -17.0, 8.5, mats.stone, rightArmPivot, parts, { isMinotaurPart: true });
  makePart(2.2, 9.0, 7.5, 0, -17.0, 17.5, mats.stone, rightArmPivot, parts, { isMinotaurPart: true });

  // 左腕
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(11.2, 14.0, 0);
  torsoPivot.add(leftArmPivot);
  makePart(4.8, 19.0, 5.4, 0, -8.5, 0, mats.minotaurFur, leftArmPivot, parts, { isMinotaurPart: true });

  // 弱点紋章（3か所：背中・右腕・頭頂）
  const weakBack = makePart(4.4, 4.6, 0.45, 0, 9.5, -7.1, mats.weakPoint, torsoPivot, null);
  const weakArm = makePart(0.45, 4.4, 4.4, -2.65, -4.5, 0, mats.weakPoint, rightArmPivot, null);
  const weakHead = makePart(4.0, 0.45, 4.2, 0, 8.05, 1.0, mats.weakPoint, headPivot, null);

  const weakPoints = [
    { mesh: weakBack, label: '背中' },
    { mesh: weakArm, label: '右腕' },
    { mesh: weakHead, label: '頭頂' }
  ];

  const MINOTAUR_RADIUS = 26.0;
  let aiState = 'walk'; // 'walk' | 'axeRaise' | 'axeSlam' | 'shake'
  let stateTimer = 0;
  let shakeTimer = 0;
  let targetYaw = 0;

  // 斧を地面に叩きつけた直線上に走る地割れエフェクト
  const axeFissureMat = new THREE.MeshBasicMaterial({ color: 0xff5511, transparent: true, opacity: 0.9 });
  const axeFissureMesh = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.8, 1.0), axeFissureMat);
  axeFissureMesh.visible = false;
  group.add(axeFissureMesh);

  let fissureActive = false;
  let fissureTimer = 0;
  let fissureHitDone = false;
  const fissureOrigin = new THREE.Vector3();
  let fissureYaw = 0;

  return {
    id: 13,
    name: '巨像の体力（ミノタウロス型・全高 約70m）',
    groundMat: mats.canyonGround,
    groundHint: '状態：迷宮遺跡（振り下ろした戦斧や石柱から登り、ミノタウロスの弱点を狙え！）',
    group,
    parts,
    weakPoints,
    sight: { node: headPivot, pattern: 'axeFissure', range: 125, warnText: '🪓 ミノタウロスが巨大戦斧を叩きつける！壁の向こうまで届く地割れが走るぞ！' },
    lure: { node: minotaur, speed: 8.5, minDist: 30, radius: MINOTAUR_RADIUS, obstacles: pillarObstacles },

    reset(playerGroup, camera) {
      aiState = 'walk';
      stateTimer = 0;
      shakeTimer = 0;
      targetYaw = 0;
      fissureActive = false;
      fissureTimer = 0;
      axeFissureMesh.visible = false;
      playerGroup.position.set(0, 0, 44);
      minotaur.position.set(0, 0, -56);
      minotaur.rotation.set(0, 0, 0);
      torsoPivot.rotation.set(0, 0, 0);
      rightArmPivot.rotation.set(0, 0, 0);
      leftArmPivot.rotation.set(0, 0, 0);
      camera.position.set(0, 16, 76);
    },

    onPlayerTouch() {
      // 特別トリガーなし
    },

    onWeakPointHit(ctx) {
      shakeTimer = 2.6;
      aiState = 'shake';
      ctx.setAlert('⚠ ミノタウロス型巨像が雄叫びを上げて暴れている！しがみつけ！', '#c0392b');
    },

    onDefeated() {
      shakeTimer = 0;
      aiState = 'walk';
    },

    isShaking() {
      return shakeTimer > 0;
    },

    update(delta, time, ctx) {
      if (ctx.bossDefeated) {
        minotaur.rotation.x = THREE.MathUtils.lerp(minotaur.rotation.x, Math.PI / 2 - 0.1, delta * 0.9);
        minotaur.position.y = THREE.MathUtils.lerp(minotaur.position.y, -6.0, delta * 0.9);
      } else if (shakeTimer > 0) {
        shakeTimer = Math.max(0, shakeTimer - delta);
        const s1 = Math.sin(time * 18);
        const s2 = Math.cos(time * 14);
        torsoPivot.rotation.z = s1 * 0.34;
        torsoPivot.rotation.y = s2 * 0.32;
        rightArmPivot.rotation.x = -0.9 + s1 * 0.7;
        leftArmPivot.rotation.x = -0.9 - s1 * 0.7;

        if (ctx.standingMesh && ctx.standingMesh.userData.isMinotaurPart) {
          const flingDir = new THREE.Vector3(Math.cos(time * 11), 0.78, Math.sin(time * 11)).normalize();
          ctx.flingPlayer(flingDir, 22, '状態：【振り落とされた！】暴れている間はR1/R2(Shift)でしがみついて！');
        }
        if (shakeTimer === 0) {
          torsoPivot.rotation.set(0, 0, 0);
          aiState = 'walk';
          stateTimer = 0;
          ctx.setAlert('', '#c0392b');
        }
      } else {
        stateTimer += delta;
        const playerPos = ctx.playerPos || new THREE.Vector3(0, 0, 0);
        const toX = playerPos.x - minotaur.position.x;
        const toZ = playerPos.z - minotaur.position.z;

        if (aiState === 'walk') {
          const distFromCenter = Math.hypot(minotaur.position.x, minotaur.position.z);
          if (distFromCenter > 135) {
            targetYaw = Math.atan2(-minotaur.position.x, -minotaur.position.z);
          } else {
            targetYaw = Math.atan2(toX, toZ);
          }
          targetYaw = helpers.avoidPillarsYaw(minotaur.position, targetYaw, MINOTAUR_RADIUS, pillarObstacles, 26);
          minotaur.rotation.y = helpers.lerpAngle(minotaur.rotation.y, targetYaw, delta * 1.4);
          minotaur.translateZ(delta * 6.5);
          helpers.resolveCirclePillars(minotaur.position, MINOTAUR_RADIUS, pillarObstacles, 0, 2.0);

          const swing = Math.sin(time * 1.5);
          rightLegPivot.rotation.x = swing * 0.32;
          leftLegPivot.rotation.x = -swing * 0.32;
          rightArmPivot.rotation.x = THREE.MathUtils.lerp(rightArmPivot.rotation.x, -0.25 - swing * 0.25, delta * 4);
          leftArmPivot.rotation.x = swing * 0.32;
          torsoPivot.rotation.x = THREE.MathUtils.lerp(torsoPivot.rotation.x, 0.08, delta * 4);
          torsoPivot.rotation.z = Math.cos(time * 1.5) * 0.05;

          if (stateTimer > 6.0) {
            aiState = 'axeRaise';
            stateTimer = 0;
            ctx.setAlert('⚠ ミノタウロス型巨像が巨大戦斧を大きく振り上げた！', '#c0392b');
          }
        } else if (aiState === 'axeRaise') {
          rightArmPivot.rotation.x = THREE.MathUtils.lerp(rightArmPivot.rotation.x, -2.1, delta * 4.5);
          torsoPivot.rotation.x = THREE.MathUtils.lerp(torsoPivot.rotation.x, -0.18, delta * 4);
          if (stateTimer >= 1.2) {
            aiState = 'axeSlam';
            stateTimer = 0;
            // 斧を地面に叩きつけた直線状に地割れ衝撃波を走らせる！
            fissureActive = true;
            fissureTimer = 0;
            fissureHitDone = false;
            fissureYaw = minotaur.rotation.y;
            const fx = Math.sin(fissureYaw);
            const fz = Math.cos(fissureYaw);
            fissureOrigin.set(minotaur.position.x + fx * 18, 0.85, minotaur.position.z + fz * 18);
            axeFissureMesh.visible = true;
            axeFissureMesh.rotation.set(0, fissureYaw, 0);
            axeFissureMesh.scale.set(1, 1, 1);
            axeFissureMesh.position.copy(fissureOrigin);
            ctx.setAlert('💥 巨大戦斧を叩きつけた！直線状に地面が割れるぞ！斧から登るチャンス！', '#c0392b');
          }
        } else if (aiState === 'axeSlam') {
          // 戦斧を地面に叩きつけて3秒間静止（登る大チャンス！）
          rightArmPivot.rotation.x = THREE.MathUtils.lerp(rightArmPivot.rotation.x, 0.45, delta * 12);
          torsoPivot.rotation.x = THREE.MathUtils.lerp(torsoPivot.rotation.x, 0.32, delta * 10);
          if (stateTimer >= 3.2) {
            aiState = 'walk';
            stateTimer = 0;
            ctx.setAlert('', '#1a5c38');
          }
        }
      }

      // 斧叩きつけによる直線状の地割れ攻撃の進行＆当たり判定
      if (fissureActive) {
        fissureTimer += delta;
        const len = Math.min(145, fissureTimer * 130);
        const fx = Math.sin(fissureYaw);
        const fz = Math.cos(fissureYaw);
        axeFissureMesh.scale.set(1, 1, Math.max(1, len));
        axeFissureMesh.position.set(
          fissureOrigin.x + fx * (len * 0.5),
          0.85,
          fissureOrigin.z + fz * (len * 0.5)
        );
        axeFissureMat.opacity = Math.max(0, 0.92 * (1 - Math.max(0, (fissureTimer - 1.3) / 0.7)));

        const onMinotaur = Boolean(
          (ctx.isGrabbing && ctx.grabbedMesh && ctx.grabbedMesh.userData.isMinotaurPart) ||
          (ctx.standingMesh && ctx.standingMesh.userData.isMinotaurPart)
        );
        if (!fissureHitDone && !onMinotaur && ctx.playerPos && fissureTimer < 1.3) {
          const rx = ctx.playerPos.x - fissureOrigin.x;
          const rz = ctx.playerPos.z - fissureOrigin.z;
          const along = rx * fx + rz * fz;
          const perp = Math.abs(rx * fz - rz * fx);
          if (along > -2 && along <= len && perp < 5.6 && ctx.playerPos.y < 3.8) {
            fissureHitDone = true;
            const flingDir = new THREE.Vector3(fx, 0.85, fz).normalize();
            ctx.flingPlayer(flingDir, 28, '状態：【戦斧の地割れ攻撃を受けた！】斧の正面直線から横に避けろ！');
          }
        }

        if (fissureTimer >= 2.0) {
          fissureActive = false;
          axeFissureMesh.visible = false;
        }
      }

      minotaur.updateMatrixWorld(true);
    }
  };
};
