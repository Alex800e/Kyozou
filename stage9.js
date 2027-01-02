window.createStage9 = function (scene, mats, makePart, helpers) {
  const group = new THREE.Group();
  const parts = [];
  group.visible = false;
  scene.add(group);

  const pillarObstacles = [];

  // 沼地の登れる石柱（2倍サイズの蛙型巨像に合わせて配置）
  const pondPillars = [
    { x: -68, z: -50, h: 22 },
    { x: 68, z: -50, h: 24 },
    { x: -78, z: 50, h: 21 },
    { x: 78, z: 50, h: 23 },
    { x: 0, z: -112, h: 24 },
    { x: 0, z: 102, h: 22 }
  ];
  for (const p of pondPillars) {
    makePart(8.0, p.h, 8.0, p.x, p.h / 2, p.z, mats.stone, group, parts, { isPillar: true });
    makePart(8.1, 1.8, 8.1, p.x, p.h - 0.9, p.z, mats.fur, group, null);
    pillarObstacles.push({ x: p.x, z: p.z, radius: Math.hypot(4.0, 4.0), height: p.h });
  }

  // 外周の岩壁（装飾）
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    const radius = 185 + (i % 3) * 20;
    const h = 26 + (i % 4) * 10;
    const px = Math.cos(angle) * radius;
    const pz = Math.sin(angle) * radius;
    makePart(14, h, 10, px, h / 2, pz, mats.stone, group, null);
    pillarObstacles.push({ x: px, z: pz, radius: Math.hypot(7, 5), height: h });
  }

  // 蛙型巨像本体（2倍スケール：全長 約44m）
  const frogColossus = new THREE.Group();
  frogColossus.scale.setScalar(2);
  group.add(frogColossus);

  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 5.2, 0);
  frogColossus.add(bodyPivot);

  // 幅広の丸い胴体・腹・苔の背中
  makePart(14.5, 7.2, 16.0, 0, 0.8, -0.5, mats.frogSkin, bodyPivot, parts, { isFrogPart: true });
  makePart(12.5, 2.2, 14.0, 0, -2.6, 0, mats.frogBelly, bodyPivot, null);
  makePart(11.5, 1.8, 13.5, 0, 4.8, -1.0, mats.fur, bodyPivot, parts, { isFrogPart: true });

  // 上顎（頭部上部）＆開閉する下顎・口内・ベロ
  makePart(13.0, 3.2, 7.8, 0, 3.4, 9.2, mats.frogSkin, bodyPivot, parts, { isFrogPart: true });
  makePart(10.5, 1.4, 5.5, 0, 5.2, 8.6, mats.fur, bodyPivot, parts, { isFrogPart: true });
  // 飛び出た目（左右）
  makePart(3.0, 3.0, 3.0, -4.4, 5.6, 9.8, mats.frogSkin, bodyPivot, null);
  makePart(3.0, 3.0, 3.0, 4.4, 5.6, 9.8, mats.frogSkin, bodyPivot, null);
  makePart(1.6, 1.6, 0.8, -4.4, 5.8, 11.4, mats.eye, bodyPivot, null);
  makePart(1.6, 1.6, 0.8, 4.4, 5.8, 11.4, mats.eye, bodyPivot, null);

  // 口内（ピンク色の喉奥＆脱出専用の口内弱点：ダメージには反映されない）
  const mouthMat = new THREE.MeshStandardMaterial({ color: 0xa63a50, roughness: 0.7 });
  const tongueMat = new THREE.MeshStandardMaterial({ color: 0xe8647c, roughness: 0.45 });
  const mouthWeakMat = new THREE.MeshBasicMaterial({ color: 0xff33cc });

  makePart(10.6, 2.8, 5.2, 0, 1.4, 7.4, mouthMat, bodyPivot, null);
  const mouthWeakPoint = makePart(2.8, 2.4, 0.5, 0, 2.1, 10.2, mouthWeakMat, bodyPivot, null);
  mouthWeakPoint.visible = false;

  // 開閉する下顎
  const jawPivot = new THREE.Group();
  jawPivot.position.set(0, 0.8, 5.8);
  bodyPivot.add(jawPivot);
  makePart(12.2, 1.5, 7.2, 0, -0.5, 3.5, mats.frogBelly, jawPivot, parts, { isFrogPart: true });
  makePart(10.6, 0.5, 6.2, 0, 0.35, 3.2, mouthMat, jawPivot, null);

  // 伸縮する長いベロ
  const tonguePivot = new THREE.Group();
  tonguePivot.position.set(0, 1.3, 10.6);
  bodyPivot.add(tonguePivot);
  const tongueMesh = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.75, 1.0), tongueMat);
  tongueMesh.position.set(0, 0, 0.5);
  tonguePivot.add(tongueMesh);
  const tongueTip = new THREE.Mesh(new THREE.SphereGeometry(1.15, 10, 10), tongueMat);
  tongueTip.position.set(0, 0, 1.0);
  tonguePivot.add(tongueTip);
  tonguePivot.visible = false;

  // 弱点紋章（3か所：腰・背中中央・頭頂）
  const weakHip = makePart(4.2, 0.45, 4.2, 0, 5.95, -5.2, mats.weakPoint, bodyPivot, null);
  const weakBack = makePart(4.4, 0.45, 4.4, 0, 5.95, 1.2, mats.weakPoint, bodyPivot, null);
  const weakHead = makePart(4.0, 0.45, 3.8, 0, 6.15, 8.6, mats.weakPoint, bodyPivot, null);

  const weakPoints = [
    { mesh: weakHip, label: '腰' },
    { mesh: weakBack, label: '背中中央' },
    { mesh: weakHead, label: '頭頂' }
  ];

  // 前脚（左右）
  const frontLeftLeg = new THREE.Group();
  frontLeftLeg.position.set(6.8, -0.8, 6.2);
  bodyPivot.add(frontLeftLeg);
  makePart(3.0, 5.2, 3.4, 0.8, -2.0, 0.5, mats.frogSkin, frontLeftLeg, parts, { isFrogPart: true });

  const frontRightLeg = new THREE.Group();
  frontRightLeg.position.set(-6.8, -0.8, 6.2);
  bodyPivot.add(frontRightLeg);
  makePart(3.0, 5.2, 3.4, -0.8, -2.0, 0.5, mats.frogSkin, frontRightLeg, parts, { isFrogPart: true });

  // 巨大な後ろ脚
  function createHindLeg(side) {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 7.8, -0.4, -5.5);
    bodyPivot.add(legPivot);
    makePart(4.2, 5.5, 8.5, side * 1.4, -0.8, -1.0, mats.frogSkin, legPivot, parts, { isFrogPart: true });
    makePart(3.4, 2.4, 9.5, side * 1.6, -3.6, -2.2, mats.stone, legPivot, parts, { isFrogPart: true });
    return legPivot;
  }
  const backLeftLeg = createHindLeg(1);
  const backRightLeg = createHindLeg(-1);

  const FROG_RADIUS = 26.0;
  let frogState = 'idle'; // 'idle' | 'crouch' | 'airborne' | 'landShake' | 'tongueAttack' | 'swallowed' | 'spitOut'
  let stateTimer = 0;
  let jumpVelY = 0;
  let jumpHorizSpeed = 0;
  let shakeOffTimer = 0;
  let leapCooldown = 1.2;
  let tongueCooldown = 4.0;
  let tongueCaughtPlayer = false;
  let trapMashCount = 0;
  let targetYaw = 0;
  const tmpTipWorld = new THREE.Vector3();

  function startFrogLeap(ctx, isHighLeap) {
    frogState = 'crouch';
    stateTimer = 0;
    tonguePivot.visible = false;
    mouthWeakPoint.visible = false;
    jumpHorizSpeed = isHighLeap ? 20.0 : 14.0;
    jumpVelY = isHighLeap ? 52.0 : 28.0;
    if (isHighLeap) {
      ctx.setAlert('⚠ 蛙型巨像が大きくしゃがみ込んだ…高く跳ぶぞ！しがみつけ！', '#c0392b');
    }
  }

  return {
    id: 9,
    name: '巨像の体力（蛙型・全長 約44m）',
    groundMat: mats.swamp,
    groundHint: '状態：沼地（ベロに食べられたら口内の弱点を刺して脱出！乗ると高く大跳躍する！）',
    group,
    parts,
    weakPoints,
    sight: { node: weakHead, pattern: 'frogTongue', range: 115 },
    lure: { node: frogColossus, speed: 9.0, minDist: 28, radius: FROG_RADIUS, obstacles: pillarObstacles },

    triggerSightTongue(ctx) {
      if (frogState !== 'idle' || ctx.isTrapped || tongueCooldown > 0) return false;
      frogState = 'tongueAttack';
      stateTimer = 0;
      tongueCaughtPlayer = false;
      trapMashCount = 0;
      tonguePivot.visible = false;
      ctx.setAlert('🐸 蛙型巨像の視線に入った！長い舌で引き寄せて飲み込もうとしている！', '#c0392b');
      return true;
    },

    onTrapMash(ctx) {
      if (frogState !== 'swallowed' || !ctx.isTrapped) return;
      trapMashCount++;
      if (trapMashCount >= 5) {
        this.onCustomStab(null, ctx);
      } else {
        ctx.setAlert(`🐸 ボタン連打で脱出！（あと ${5 - trapMashCount} 回、または口内弱点を□/Fで刺せ！）`, '#d35400');
      }
    },

    reset(playerGroup, camera) {
      frogState = 'idle';
      stateTimer = 0;
      jumpVelY = 0;
      jumpHorizSpeed = 0;
      shakeOffTimer = 0;
      leapCooldown = 1.2;
      tongueCooldown = 3.5;
      tongueCaughtPlayer = false;
      targetYaw = 0;
      tonguePivot.visible = false;
      mouthWeakPoint.visible = false;
      jawPivot.rotation.set(0, 0, 0);
      playerGroup.position.set(0, 0, 44);
      frogColossus.position.set(0, 0, -48);
      frogColossus.rotation.set(0, 0, 0);
      bodyPivot.position.set(0, 5.2, 0);
      bodyPivot.rotation.set(0, 0, 0);
      backLeftLeg.rotation.set(0, 0, 0);
      backRightLeg.rotation.set(0, 0, 0);
      camera.position.set(0, 14, 74);
    },

    onPlayerTouch(mesh, ctx) {
      if (mesh && mesh.userData.isFrogPart && frogState === 'idle') {
        startFrogLeap(ctx, true);
      }
    },

    // 口の中に食べられている間、口内の弱点を刺すとノーダメージで口が開いて脱出できる！
    onCustomStab(playerWorld, ctx) {
      if (frogState === 'swallowed' && ctx.isTrapped) {
        frogState = 'spitOut';
        stateTimer = 0;
        mouthWeakPoint.visible = false;
        tonguePivot.visible = false;
        tongueCooldown = 7.5;

        const outDir = new THREE.Vector3(Math.sin(frogColossus.rotation.y), 0.45, Math.cos(frogColossus.rotation.y)).normalize();
        ctx.flingPlayer(outDir, 24, '状態：【口の中の弱点を刺して脱出！】（巨像へのダメージなし）');
        ctx.setAlert('口の中の弱点を刺して脱出した！（一時的に口が開いた・ダメージなし）', '#1a5c38');
        return true; // 通常のボスダメージ処理をスキップ
      }
      return false;
    },

    onWeakPointHit(ctx) {
      shakeOffTimer = 2.0;
      if (frogState === 'idle') {
        startFrogLeap(ctx, true);
      }
      ctx.setAlert('⚠ 蛙型巨像が激しく跳躍して暴れている！しがみつけ！', '#c0392b');
    },

    onDefeated() {
      shakeOffTimer = 0;
      tonguePivot.visible = false;
      mouthWeakPoint.visible = false;
    },

    isShaking() {
      return shakeOffTimer > 0 || frogState === 'landShake';
    },

    isPlayerImmobilized() {
      return frogState === 'landShake';
    },

    update(delta, time, ctx) {
      if (tongueCooldown > 0) {
        tongueCooldown = Math.max(0, tongueCooldown - delta);
      }

      if (ctx.bossDefeated) {
        frogColossus.position.y = THREE.MathUtils.lerp(frogColossus.position.y, 0, delta * 2.5);
        bodyPivot.position.y = THREE.MathUtils.lerp(bodyPivot.position.y, 3.0, delta * 1.4);
        bodyPivot.rotation.x = THREE.MathUtils.lerp(bodyPivot.rotation.x, 0.15, delta * 1.2);
        bodyPivot.rotation.z = THREE.MathUtils.lerp(bodyPivot.rotation.z, 0.2, delta * 1.2);
        jawPivot.rotation.x = THREE.MathUtils.lerp(jawPivot.rotation.x, 0.35, delta * 1.2);
      } else {
        if (shakeOffTimer > 0) {
          shakeOffTimer = Math.max(0, shakeOffTimer - delta);
          bodyPivot.rotation.z = Math.sin(time * 22) * 0.28;
          if (shakeOffTimer === 0) bodyPivot.rotation.z = 0;
        }

        const playerOnFrog = Boolean(
          (ctx.isGrabbing && ctx.grabbedMesh && ctx.grabbedMesh.userData.isFrogPart) ||
          (ctx.standingMesh && ctx.standingMesh.userData.isFrogPart)
        );
        const playerPos = ctx.playerPos || new THREE.Vector3(0, 0, 0);
        const toPlayerX = playerPos.x - frogColossus.position.x;
        const toPlayerZ = playerPos.z - frogColossus.position.z;
        const distToPlayer = Math.hypot(toPlayerX, toPlayerZ);

        if (frogState === 'idle') {
          stateTimer += delta;
          const breathe = Math.sin(time * 2.8);
          bodyPivot.position.y = THREE.MathUtils.lerp(bodyPivot.position.y, 5.2 + breathe * 0.22, delta * 4);
          bodyPivot.rotation.x = THREE.MathUtils.lerp(bodyPivot.rotation.x, 0, delta * 4);
          jawPivot.rotation.x = THREE.MathUtils.lerp(jawPivot.rotation.x, 0, delta * 5);
          backLeftLeg.rotation.x = THREE.MathUtils.lerp(backLeftLeg.rotation.x, 0, delta * 4);
          backRightLeg.rotation.x = THREE.MathUtils.lerp(backRightLeg.rotation.x, 0, delta * 4);

          const distFromCenter = Math.hypot(frogColossus.position.x, frogColossus.position.z);
          if (distFromCenter > 130) {
            targetYaw = Math.atan2(-frogColossus.position.x, -frogColossus.position.z);
          } else {
            targetYaw = Math.atan2(toPlayerX, toPlayerZ);
          }
          targetYaw = helpers.avoidPillarsYaw(frogColossus.position, targetYaw, FROG_RADIUS, pillarObstacles, 30);
          frogColossus.rotation.y = helpers.lerpAngle(frogColossus.rotation.y, targetYaw, delta * 2.2);

          if (playerOnFrog) {
            leapCooldown -= delta;
            if (leapCooldown <= 0) {
              leapCooldown = 2.6;
              startFrogLeap(ctx, true);
            }
          } else if (!ctx.isTrapped && tongueCooldown <= 0 && distToPlayer > 22 && distToPlayer < 88) {
            // プレイヤーが前方にいたらベロ攻撃を開始！
            frogState = 'tongueAttack';
            stateTimer = 0;
            tongueCaughtPlayer = false;
            tonguePivot.visible = false;
            ctx.setAlert('⚠ 蛙型巨像が口を大きく開けた！ベロ攻撃が来るぞ！', '#c0392b');
          } else if (stateTimer > 5.0) {
            startFrogLeap(ctx, false);
          }
        } else if (frogState === 'tongueAttack') {
          stateTimer += delta;
          const aimYaw = Math.atan2(toPlayerX, toPlayerZ);
          if (stateTimer < 0.65) {
            // 予備動作：プレイヤーの方を向いて口を大きく開ける
            frogColossus.rotation.y = helpers.lerpAngle(frogColossus.rotation.y, aimYaw, delta * 4.0);
            jawPivot.rotation.x = THREE.MathUtils.lerp(jawPivot.rotation.x, 0.78, delta * 8);
          } else if (stateTimer < 1.2) {
            // ベロを勢いよく伸ばす！
            jawPivot.rotation.x = 0.78;
            tonguePivot.visible = true;
            const extT = (stateTimer - 0.65) / 0.55;
            const maxLen = Math.min(34, Math.max(14, (distToPlayer - 16) * 0.55));
            const curLen = Math.max(0.5, extT * maxLen);
            tongueMesh.scale.z = curLen;
            tongueMesh.position.z = curLen * 0.5;
            tongueTip.position.z = curLen;

            // ベロをプレイヤーの高さへ少し下向きに狙う
            tonguePivot.rotation.x = 0.16;
            tonguePivot.updateMatrixWorld(true);
            tongueTip.getWorldPosition(tmpTipWorld);

            if (!tongueCaughtPlayer && !playerOnFrog && tmpTipWorld.distanceTo(playerPos) < 8.5) {
              tongueCaughtPlayer = true;
              ctx.trapPlayer(tongueTip, new THREE.Vector3(0, 0, 0), '状態：【蛙のベロに捕まった！】口の中へ引き込まれる！');
              ctx.setAlert('⚠ 蛙のベロに捕まって食べられてしまう！', '#c0392b');
            }
          } else if (stateTimer < 1.8) {
            // ベロを口の中へ素早く引き戻す
            const retT = 1 - (stateTimer - 1.2) / 0.6;
            const curLen = Math.max(0.5, retT * 24);
            tongueMesh.scale.z = curLen;
            tongueMesh.position.z = curLen * 0.5;
            tongueTip.position.z = curLen;
          } else {
            tonguePivot.visible = false;
            tongueCooldown = 6.5;
            if (tongueCaughtPlayer) {
              // 口の中へ飲み込み完了！口内の弱点を出現させる
              frogState = 'swallowed';
              stateTimer = 0;
              mouthWeakPoint.visible = true;
              ctx.trapPlayer(bodyPivot, new THREE.Vector3(0, 1.35, 9.0), '状態：【蛙の口の中！】ピンクの口内弱点を刺して(□/F)脱出せよ！');
              ctx.setAlert('🐸 蛙に食べられた！口の中の弱点を刺せば(□/F)脱出できる！（ダメージなし）', '#d35400');
            } else {
              frogState = 'idle';
              stateTimer = 0;
              ctx.setAlert('', '#1a5c38');
            }
          }
        } else if (frogState === 'swallowed') {
          stateTimer += delta;
          // 口を半閉じにして口内弱点を点滅表示
          jawPivot.rotation.x = THREE.MathUtils.lerp(jawPivot.rotation.x, 0.28, delta * 5);
          mouthWeakMat.color.setHex(Math.floor(time * 8) % 2 === 0 ? 0xff33cc : 0xffcc33);
          bodyPivot.position.y = 5.2 + Math.sin(time * 3.5) * 0.25;
        } else if (frogState === 'spitOut') {
          stateTimer += delta;
          // 口を一時的に大きく開けてむせるモーション
          jawPivot.rotation.x = THREE.MathUtils.lerp(jawPivot.rotation.x, 0.92, delta * 9);
          bodyPivot.rotation.x = Math.sin(stateTimer * 12) * 0.14;
          if (stateTimer >= 1.8) {
            bodyPivot.rotation.x = 0;
            frogState = 'idle';
            stateTimer = 0;
            ctx.setAlert('', '#1a5c38');
          }
        } else if (frogState === 'crouch') {
          stateTimer += delta;
          jawPivot.rotation.x = THREE.MathUtils.lerp(jawPivot.rotation.x, 0, delta * 6);
          bodyPivot.position.y = THREE.MathUtils.lerp(bodyPivot.position.y, 3.0, delta * 9);
          bodyPivot.rotation.x = THREE.MathUtils.lerp(bodyPivot.rotation.x, -0.25, delta * 8);
          backLeftLeg.rotation.x = THREE.MathUtils.lerp(backLeftLeg.rotation.x, 0.45, delta * 8);
          backRightLeg.rotation.x = THREE.MathUtils.lerp(backRightLeg.rotation.x, 0.45, delta * 8);

          if (stateTimer >= 0.65) {
            frogState = 'airborne';
            stateTimer = 0;
            if (jumpVelY > 30) {
              ctx.setAlert('蛙型巨像が高く大跳躍した！振り落とされるな！', '#c0392b');
            }
          }
        } else if (frogState === 'airborne') {
          jumpVelY -= 26.0 * delta;
          frogColossus.position.y += jumpVelY * delta;
          frogColossus.translateZ(jumpHorizSpeed * delta);

          helpers.resolveCirclePillars(frogColossus.position, FROG_RADIUS, pillarObstacles, frogColossus.position.y, 1.5);

          const pitch = THREE.MathUtils.clamp(-jumpVelY * 0.018, -0.55, 0.45);
          bodyPivot.rotation.x = THREE.MathUtils.lerp(bodyPivot.rotation.x, pitch, delta * 5);
          bodyPivot.position.y = THREE.MathUtils.lerp(bodyPivot.position.y, 5.4, delta * 5);
          backLeftLeg.rotation.x = THREE.MathUtils.lerp(backLeftLeg.rotation.x, -1.15, delta * 7);
          backRightLeg.rotation.x = THREE.MathUtils.lerp(backRightLeg.rotation.x, -1.15, delta * 7);

          if (frogColossus.position.y <= 0) {
            frogColossus.position.y = 0;
            frogState = 'landShake';
            stateTimer = 0;
            ctx.setAlert('💥 蛙型巨像が着地！激しい揺れで身動きが取れない！', '#c0392b');
            if (ctx.standingMesh && ctx.standingMesh.userData.isFrogPart) {
              const flingDir = new THREE.Vector3(Math.cos(time * 10), 0.85, Math.sin(time * 10)).normalize();
              ctx.flingPlayer(flingDir, 18, '状態：【着地の衝撃で振り落とされた！】空中でR1/R2(Shift)を押し続けて！');
            }
          }
        } else if (frogState === 'landShake') {
          stateTimer += delta;
          bodyPivot.position.y = 3.8 + Math.sin(stateTimer * 30) * 0.65;
          bodyPivot.rotation.x = Math.sin(stateTimer * 24) * 0.2;
          bodyPivot.rotation.z = Math.cos(stateTimer * 20) * 0.16;
          backLeftLeg.rotation.x = THREE.MathUtils.lerp(backLeftLeg.rotation.x, 0.15, delta * 8);
          backRightLeg.rotation.x = THREE.MathUtils.lerp(backRightLeg.rotation.x, 0.15, delta * 8);

          if (stateTimer >= 1.65) {
            bodyPivot.rotation.set(0, 0, 0);
            frogState = 'idle';
            stateTimer = 0;
            if (shakeOffTimer === 0) ctx.setAlert('', '#1a5c38');
          }
        }

        helpers.resolveCirclePillars(frogColossus.position, FROG_RADIUS, pillarObstacles, frogColossus.position.y, 1.5);
      }

      frogColossus.updateMatrixWorld(true);
    }
  };
};
