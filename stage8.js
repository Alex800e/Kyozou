window.createStage8 = function (scene, mats, makePart, helpers) {
  const group = new THREE.Group();
  const parts = [];
  group.visible = false;
  scene.add(group);

  // 柱を取り払い、広大な海（半透明の波打つ海面＋深い海底）を再現
  const seabedMat = new THREE.MeshStandardMaterial({ color: 0x0c2436, roughness: 0.95 });
  const seabed = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), seabedMat);
  seabed.rotation.x = -Math.PI / 2;
  seabed.position.y = -34;
  seabed.receiveShadow = true;
  group.add(seabed);

  const seaGeo = new THREE.PlaneGeometry(1600, 1600, 40, 40);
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

  // 海面の波しぶきリング（サメの周囲に追従）
  const wakeMat = new THREE.MeshBasicMaterial({ color: 0xdcf4ff, transparent: true, opacity: 0.55, side: THREE.DoubleSide });
  const sharkWake = new THREE.Mesh(new THREE.RingGeometry(8, 13.5, 28), wakeMat);
  sharkWake.rotation.x = -Math.PI / 2;
  sharkWake.position.y = 0.08;
  group.add(sharkWake);

  // サメ型巨像本体（全長 約44m・海の王者）
  const sharkColossus = new THREE.Group();
  group.add(sharkColossus);

  const sharkRollPivot = new THREE.Group();
  sharkColossus.add(sharkRollPivot);

  // 流線型の胴体（背中：サメ肌＋登れる海藻体毛、腹：白）
  makePart(10.0, 6.2, 20.0, 0, 2.2, 0, mats.sharkSkin, sharkRollPivot, parts, { isSharkPart: true });
  makePart(8.6, 2.2, 18.0, 0, -1.2, 0, mats.sharkBelly, sharkRollPivot, null);
  makePart(7.4, 1.4, 17.5, 0, 5.7, -0.5, mats.fur, sharkRollPivot, parts, { isSharkPart: true });

  // 巨大な背びれ（サメの象徴）
  makePart(1.8, 7.6, 7.2, 0, 9.2, 0.5, mats.sharkSkin, sharkRollPivot, parts, { isSharkPart: true });
  makePart(2.0, 3.0, 4.5, 0, 7.0, 1.2, mats.fur, sharkRollPivot, parts, { isSharkPart: true });

  // 頭部・尖った鼻先・顎
  makePart(8.2, 5.2, 9.5, 0, 2.2, 14.0, mats.sharkSkin, sharkRollPivot, parts, { isSharkPart: true });
  makePart(5.6, 3.2, 5.5, 0, 2.8, 20.5, mats.sharkSkin, sharkRollPivot, parts, { isSharkPart: true });
  makePart(6.2, 1.2, 6.5, 0, 5.1, 13.5, mats.fur, sharkRollPivot, parts, { isSharkPart: true });
  // 下顎
  const jawPivot = new THREE.Group();
  jawPivot.position.set(0, -0.2, 12.5);
  sharkRollPivot.add(jawPivot);
  makePart(5.6, 1.6, 7.2, 0, -0.4, 4.2, mats.sharkBelly, jawPivot, null);
  // 光る目（左右）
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
  // 垂直の尾びれ（上葉・下葉）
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

  let swimMode = 'surface'; // 'surface' | 'dive'
  let modeTimer = 0;
  let nextModeDuration = 4.5;
  let targetDepthY = 1.6;
  let hasMountedOnce = false;
  let shakeOffTimer = 0;
  let targetYaw = 0;

  function chooseNextOceanPattern(ctx, forceDive = false) {
    // 沈む（潜水）と浮上をランダムに切り替え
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
      targetDepthY = -10.0 - Math.random() * 9.0; // -10m 〜 -19m へ潜水
      ctx.setAlert('サメ型巨像が海の奥深くへ沈んでいく！離されるな！', '#1b4f72');
    } else {
      targetDepthY = 2.2 + Math.random() * 3.6; // +2.2m 〜 +5.8m へ大きく浮上
      ctx.setAlert('サメ型巨像が海面へ大きく浮上した！', '#1a5c38');
    }
  }

  return {
    id: 8,
    name: '巨像の体力（サメ型・全長 約44m）',
    groundMat: mats.ocean,
    hideDefaultGround: true,
    groundHint: '状態：海上（近づいてくるサメ型巨像の背びれ・尾にしがみつけ！）',
    group,
    parts,
    weakPoints,

    reset(playerGroup, camera) {
      swimMode = 'surface';
      modeTimer = 0;
      nextModeDuration = 4.5;
      targetDepthY = 1.6;
      hasMountedOnce = false;
      shakeOffTimer = 0;
      targetYaw = 0;
      playerGroup.position.set(0, 0, 22);
      sharkColossus.position.set(0, 1.4, -26);
      sharkColossus.rotation.set(0, 0, 0);
      sharkRollPivot.rotation.set(0, 0, 0);
      tailPivot.rotation.set(0, 0, 0);
      jawPivot.rotation.set(0, 0, 0);
      camera.position.set(0, 8, 40);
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
        const wave = Math.sin(vx * 0.035 + time * 1.6) * 0.45 + Math.cos(vy * 0.03 + time * 1.3) * 0.4;
        posAttr.setZ(i, seaBaseZ[i] + wave);
      }
      posAttr.needsUpdate = true;

      if (ctx.bossDefeated) {
        sharkColossus.position.y = THREE.MathUtils.lerp(sharkColossus.position.y, -2.2, delta * 0.8);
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
          ctx.isGrabbing || (ctx.standingMesh && ctx.standingMesh.userData.isSharkPart)
        );

        if (playerOnShark) {
          modeTimer += delta;
          if (modeTimer >= nextModeDuration) {
            chooseNextOceanPattern(ctx, false);
          }
        } else {
          // プレイヤーが海面にいるときは掴みやすい高さで周囲を回遊する
          hasMountedOnce = false;
          swimMode = 'surface';
          targetDepthY = 1.4 + Math.sin(time * 1.8) * 0.9;
        }

        const speed = (swimMode === 'dive') ? 17.5 : 13.0;
        const playerPos = ctx.playerPos || new THREE.Vector3(0, 0, 0);
        const toX = playerPos.x - sharkColossus.position.x;
        const toZ = playerPos.z - sharkColossus.position.z;
        const distFromCenter = Math.hypot(sharkColossus.position.x, sharkColossus.position.z);

        if (distFromCenter > 110) {
          targetYaw = Math.atan2(-sharkColossus.position.x, -sharkColossus.position.z);
        } else if (playerOnShark) {
          targetYaw = sharkColossus.rotation.y + delta * (swimMode === 'dive' ? 0.32 : -0.24);
        } else {
          targetYaw = Math.atan2(toX, toZ) + Math.PI * 0.35;
        }

        sharkColossus.rotation.y = helpers.lerpAngle(sharkColossus.rotation.y, targetYaw, delta * 1.8);
        sharkColossus.translateZ(delta * speed);

        // 潜水・浮上の滑らかな垂直移動＋ピッチ角
        const prevY = sharkColossus.position.y;
        const desiredY = targetDepthY + Math.sin(time * 2.0) * 0.55;
        sharkColossus.position.y = THREE.MathUtils.lerp(sharkColossus.position.y, desiredY, delta * 1.6);
        const vy = (sharkColossus.position.y - prevY) / Math.max(delta, 0.001);
        const desiredPitch = THREE.MathUtils.clamp(-vy * 0.055, -0.45, 0.45);
        sharkRollPivot.rotation.x = THREE.MathUtils.lerp(sharkRollPivot.rotation.x, desiredPitch, delta * 3.0);

        sharkRollPivot.rotation.z = THREE.MathUtils.lerp(sharkRollPivot.rotation.z, Math.sin(time * 1.8) * 0.08, delta * 3);
        tailPivot.rotation.y = Math.sin(time * (swimMode === 'dive' ? 7.2 : 5.2)) * 0.38;
        jawPivot.rotation.x = (swimMode === 'surface') ? 0.14 : 0.05;
      }

      // 海面の波しぶきリングをサメの直上に表示（深く潜ると薄くなる）
      sharkWake.position.x = sharkColossus.position.x;
      sharkWake.position.z = sharkColossus.position.z;
      const depthFade = THREE.MathUtils.clamp(1 - Math.abs(sharkColossus.position.y) / 14, 0.08, 0.65);
      wakeMat.opacity = depthFade;
      const wakeScale = 1 + Math.sin(time * 3.5) * 0.08;
      sharkWake.scale.set(wakeScale, wakeScale, 1);

      sharkColossus.updateMatrixWorld(true);
    }
  };
};
