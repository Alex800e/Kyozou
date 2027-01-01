window.createStage2 = function (scene, mats, makePart) {
  const group = new THREE.Group();
  const parts = [];
  group.visible = false;
  scene.add(group);

  // 鳥がとまる中央の石柱
  const PERCH_HEIGHT = 22;
  const perchPos = new THREE.Vector3(0, PERCH_HEIGHT, -22);
  makePart(8, PERCH_HEIGHT, 8, perchPos.x, PERCH_HEIGHT / 2, perchPos.z, mats.fur, group, parts, { isPillar: true });

  // 周囲の湖上の石柱
  for (let i = 0; i < 14; i++) {
    const angle = (i / 14) * Math.PI * 2;
    const radius = 75 + (i % 3) * 35;
    const h = 26 + (i % 4) * 12;
    makePart(6.5, h, 6.5, Math.cos(angle) * radius, h / 2, Math.sin(angle) * radius, mats.stone, group, null);
  }

  // 鳥型巨像本体
  const birdColossus = new THREE.Group();
  group.add(birdColossus);

  const birdRollPivot = new THREE.Group();
  birdColossus.add(birdRollPivot);

  // 胴体・頭部・くちばし・尾羽
  makePart(8, 6, 26, 0, 3, 0, mats.fur, birdRollPivot, parts, { isBirdPart: true });
  makePart(5.5, 5, 7, 0, 5.5, 14.5, mats.stone, birdRollPivot, parts, { isBirdPart: true });
  makePart(2.8, 2.2, 6, 0, 4.5, 20, mats.beak, birdRollPivot, parts, { isBirdPart: true });
  makePart(9, 1.5, 14, 0, 2.2, -18, mats.fur, birdRollPivot, parts, { isBirdPart: true });

  // 弱点紋章（背中）
  const weakPoint = makePart(4.5, 0.45, 5.5, 0, 6.25, 0, mats.weakPoint, birdRollPivot, null);

  // 左翼
  const birdLeftWingPivot = new THREE.Group();
  birdLeftWingPivot.position.set(4, 4.5, 2);
  birdRollPivot.add(birdLeftWingPivot);
  makePart(28, 1.8, 11, 14, 0, 0, mats.birdWing, birdLeftWingPivot, parts, { isBirdPart: true });
  makePart(14, 2.0, 7, 7, 0.2, 1, mats.fur, birdLeftWingPivot, parts, { isBirdPart: true });

  // 右翼
  const birdRightWingPivot = new THREE.Group();
  birdRightWingPivot.position.set(-4, 4.5, 2);
  birdRollPivot.add(birdRightWingPivot);
  makePart(28, 1.8, 11, -14, 0, 0, mats.birdWing, birdRightWingPivot, parts, { isBirdPart: true });
  makePart(14, 2.0, 7, -7, 0.2, 1, mats.fur, birdRightWingPivot, parts, { isBirdPart: true });

  let birdState = 'perched'; // 'perched' | 'takingOff' | 'flying' | 'returning'
  let birdFlightAngle = 0;
  let birdRollTimer = 0;
  const BIRD_ROLL_DURATION = 2.0;
  let birdGroundWaitTimer = 0;

  return {
    id: 2,
    name: '巨像の体力（鳥型・翼幅 約64m）',
    groundMat: mats.water,
    groundHint: '状態：地上（緑の柱をよじ登り、鳥型巨像に乗ってください）',
    group,
    parts,
    weakPoint,

    reset(playerGroup, camera) {
      birdState = 'perched';
      birdRollTimer = 0;
      birdGroundWaitTimer = 0;
      playerGroup.position.set(0, 0, -10);
      birdColossus.position.set(perchPos.x, perchPos.y + 0.2, perchPos.z);
      birdColossus.rotation.set(0, 0, 0);
      birdRollPivot.rotation.set(0, 0, 0);
      birdLeftWingPivot.rotation.set(0, 0, -0.35);
      birdRightWingPivot.rotation.set(0, 0, 0.35);
      camera.position.set(0, 6, 4);
    },

    onPlayerTouch(mesh, ctx) {
      if (mesh && mesh.userData.isBirdPart && birdState === 'perched') {
        birdState = 'takingOff';
        birdFlightAngle = Math.atan2(birdColossus.position.x, birdColossus.position.z);
        ctx.setAlert('鳥型巨像が飛び立った！振り落とされないようしがみつけ！', '#1a5c38');
      }
    },

    onWeakPointHit(ctx) {
      birdRollTimer = BIRD_ROLL_DURATION;
      if (birdState === 'perched') birdState = 'takingOff';
      ctx.setAlert('⚠ 鳥型巨像が360度横回転で暴れている！しがみつけ！', '#c0392b');
    },

    onDefeated() {
      birdRollTimer = 0;
    },

    isShaking() {
      return birdRollTimer > 0;
    },

    update(delta, time, ctx) {
      if (ctx.bossDefeated) {
        birdColossus.position.y = THREE.MathUtils.lerp(birdColossus.position.y, 1.5, delta * 0.8);
        birdColossus.rotation.x = THREE.MathUtils.lerp(birdColossus.rotation.x, 0.35, delta * 1.0);
        birdRollPivot.rotation.z = THREE.MathUtils.lerp(birdRollPivot.rotation.z, 0.2, delta * 1.0);
      } else if (birdState === 'perched') {
        const breathe = Math.sin(time * 1.5);
        birdColossus.position.set(perchPos.x, perchPos.y + 0.2 + breathe * 0.15, perchPos.z);
        birdLeftWingPivot.rotation.z = -0.35 + breathe * 0.06;
        birdRightWingPivot.rotation.z = 0.35 - breathe * 0.06;
      } else if (birdState === 'takingOff') {
        const flap = Math.sin(time * 5.0);
        birdLeftWingPivot.rotation.z = flap * 0.55;
        birdRightWingPivot.rotation.z = -flap * 0.55;

        birdColossus.position.y += delta * 14;
        birdColossus.position.z += delta * 18;
        birdColossus.rotation.x = THREE.MathUtils.lerp(birdColossus.rotation.x, -0.25, delta * 3);

        if (birdColossus.position.y >= 50) {
          birdState = 'flying';
          birdFlightAngle = Math.atan2(birdColossus.position.x, birdColossus.position.z);
          ctx.setAlert('', '#1a5c38');
        }
      } else if (birdState === 'flying') {
        const orbitRadius = 85;
        const angularSpeed = 0.24;
        birdFlightAngle += delta * angularSpeed;

        const targetX = Math.sin(birdFlightAngle) * orbitRadius;
        const targetZ = Math.cos(birdFlightAngle) * orbitRadius;
        const targetY = 52 + Math.sin(time * 0.8) * 6;

        birdColossus.position.x = THREE.MathUtils.lerp(birdColossus.position.x, targetX, delta * 1.8);
        birdColossus.position.z = THREE.MathUtils.lerp(birdColossus.position.z, targetZ, delta * 1.8);
        birdColossus.position.y = THREE.MathUtils.lerp(birdColossus.position.y, targetY, delta * 1.8);

        birdColossus.rotation.y = birdFlightAngle + Math.PI / 2;
        birdColossus.rotation.x = THREE.MathUtils.lerp(birdColossus.rotation.x, 0, delta * 2);

        const flapFreq = (birdRollTimer > 0) ? 7.5 : 2.6;
        const flap = Math.sin(time * flapFreq);
        birdLeftWingPivot.rotation.z = flap * 0.45;
        birdRightWingPivot.rotation.z = -flap * 0.45;

        if (!ctx.isGrabbing && !ctx.standingMesh && ctx.isGrounded) {
          birdGroundWaitTimer += delta;
          if (birdGroundWaitTimer > 3.0) {
            birdState = 'returning';
            birdGroundWaitTimer = 0;
            ctx.setAlert('鳥型巨像が柱の上に戻っています...', '#1a5c38');
          }
        } else {
          birdGroundWaitTimer = 0;
        }
      } else if (birdState === 'returning') {
        const flap = Math.sin(time * 3.5);
        birdLeftWingPivot.rotation.z = flap * 0.4;
        birdRightWingPivot.rotation.z = -flap * 0.4;

        const targetPos = new THREE.Vector3(perchPos.x, perchPos.y + 0.2, perchPos.z);
        birdColossus.position.lerp(targetPos, delta * 1.2);
        birdColossus.rotation.y = THREE.MathUtils.lerp(birdColossus.rotation.y, 0, delta * 2);
        birdColossus.rotation.x = THREE.MathUtils.lerp(birdColossus.rotation.x, 0, delta * 2);

        if (birdColossus.position.distanceTo(targetPos) < 1.2) {
          birdState = 'perched';
          birdColossus.position.copy(targetPos);
          birdColossus.rotation.set(0, 0, 0);
          ctx.setAlert('', '#1a5c38');
        }
      }

      // 360度横回転（バレルロール）
      if (birdRollTimer > 0) {
        birdRollTimer = Math.max(0, birdRollTimer - delta);
        const progress = 1 - (birdRollTimer / BIRD_ROLL_DURATION);
        birdRollPivot.rotation.z = progress * Math.PI * 2;

        if (ctx.standingMesh && ctx.standingMesh.userData.isBirdPart) {
          const flingDir = new THREE.Vector3(Math.cos(time * 12), 0.6, Math.sin(time * 12)).normalize();
          ctx.flingPlayer(flingDir, 18, '状態：【360度回転で振り落とされた！】R1/R2(Shift)でしがみついて！');
        }

        if (birdRollTimer === 0) {
          birdRollPivot.rotation.z = 0;
          ctx.setAlert('', '#c0392b');
        }
      } else {
        birdRollPivot.rotation.z = THREE.MathUtils.lerp(birdRollPivot.rotation.z, 0, delta * 5);
      }

      birdColossus.updateMatrixWorld(true);
    }
  };
};