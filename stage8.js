window.createStage8 = function (scene, mats, makePart, helpers) {
  const group = new THREE.Group();
  const parts = [];
  group.visible = false;
  scene.add(group);

  const pillarObstacles = [];

  // 海上の登れる岩礁・古代海柱（登って海面を泳ぐサメ型巨像へ飛び乗れる）
  const seaPillars = [
    { x: -38, z: -28, h: 12 },
    { x: 38, z: -28, h: 14 },
    { x: -44, z: 30, h: 11 },
    { x: 44, z: 30, h: 13 },
    { x: 0, z: -64, h: 15 },
    { x: 0, z: 58, h: 12 },
    { x: -70, z: 0, h: 14 },
    { x: 70, z: 0, h: 14 }
  ];
  const foamMat = new THREE.MeshBasicMaterial({ color: 0xd8eef5, transparent: true, opacity: 0.65 });
  for (const p of seaPillars) {
    makePart(7.0, p.h, 7.0, p.x, p.h / 2, p.z, mats.stone, group, parts, { isPillar: true });
    makePart(7.2, 1.5, 7.2, p.x, p.h - 0.75, p.z, mats.fur, group, null);
    // 海面の白波リング（海のステージ演出）
    const foam = new THREE.Mesh(new THREE.RingGeometry(4.4, 6.2, 20), foamMat);
    foam.rotation.x = -Math.PI / 2;
    foam.position.set(p.x, 0.08, p.z);
    group.add(foam);
    pillarObstacles.push({ x: p.x, z: p.z, radius: Math.hypot(3.5, 3.5), height: p.h });
  }

  // 遠景の海食柱・島影（装飾）
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    const radius = 128 + (i % 3) * 20;
    const h = 18 + (i % 4) * 10;
    const px = Math.cos(angle) * radius;
    const pz = Math.sin(angle) * radius;
    makePart(14, h, 10, px, h / 2, pz, mats.stone, group, null);
    pillarObstacles.push({ x: px, z: pz, radius: Math.hypot(7, 5), height: h });
  }

  // サメ型巨像本体（全長 約44m・海の王者）
  const sharkColossus = new THREE.Group();
  group.add(sharkColossus);

  const sharkRollPivot = new THREE.Group();
  sharkColossus.add(sharkRollPivot);

  // 流線型の胴体（背中：サメ肌＋登れる海藻体毛、腹：白）
  makePart(10.0, 6.2, 20.0, 0, 2.2, 0, mats.sharkSkin, sharkRollPivot, parts, { isSharkPart: true });
  makePart(8.6, 2.2, 18.0, 0, -1.2, 0, mats.sharkBelly, sharkRollPivot, null);
  makePart(7.4, 1.4, 17.5, 0, 5.7, -0.5, mats.fur, sharkRollPivot, parts, { isSharkPart: true });

  // 巨大な背びれ（サメの象徴・遠くからも海面上にそびえる）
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

  const SHARK_RADIUS = 15.5;
  let swimState = 'cruise'; // 'cruise' | 'surface'
  let stateTimer = 0;
  let shakeOffTimer = 0;
  let targetYaw = 0;

  return {
    id: 8,
    name: '巨像の体力（サメ型・全長 約44m）',
    groundMat: mats.ocean,
    groundHint: '状態：海上（岩柱から背中に飛び乗るか、浮上したサメ型巨像の背びれ・尾にしがみつけ！）',
    group,
    parts,
    weakPoints,

    reset(playerGroup, camera) {
      swimState = 'surface';
      stateTimer = 0;
      shakeOffTimer = 0;
      targetYaw = 0;
      playerGroup.position.set(0, 0, 24);
      sharkColossus.position.set(0, 2.2, -32);
      sharkColossus.rotation.set(0, 0, 0);
      sharkRollPivot.rotation.set(0, 0, 0);
      tailPivot.rotation.set(0, 0, 0);
      jawPivot.rotation.set(0, 0, 0);
      camera.position.set(0, 8, 42);
    },

    onPlayerTouch(mesh, ctx) {
      if (mesh && mesh.userData.isSharkPart && shakeOffTimer === 0) {
        ctx.setAlert('サメ型巨像が海原を疾走している！背中の弱点を狙え！', '#1a5c38');
      }
    },

    onWeakPointHit(ctx) {
      shakeOffTimer = 2.4;
      ctx.setAlert('⚠ サメ型巨像が海面で激しく回転して暴れている！しがみつけ！', '#c0392b');
    },

    onDefeated() {
      shakeOffTimer = 0;
    },

    isShaking() {
      return shakeOffTimer > 0;
    },

    update(delta, time, ctx) {
      if (ctx.bossDefeated) {
        sharkColossus.position.y = THREE.MathUtils.lerp(sharkColossus.position.y, -1.2, delta * 0.8);
        sharkRollPivot.rotation.z = THREE.MathUtils.lerp(sharkRollPivot.rotation.z, Math.PI - 0.15, delta * 0.9);
      } else if (shakeOffTimer > 0) {
        shakeOffTimer = Math.max(0, shakeOffTimer - delta);
        const progress = 1 - (shakeOffTimer / 2.4);
        sharkRollPivot.rotation.z = Math.sin(progress * Math.PI * 3) * 0.95;
        tailPivot.rotation.y = Math.sin(time * 18) * 0.55;
        jawPivot.rotation.x = 0.35 + Math.abs(Math.sin(time * 14)) * 0.2;
        sharkColossus.position.y = 2.6 + Math.sin(time * 12) * 0.9;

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
        stateTimer += delta;
        if (swimState === 'cruise' && stateTimer > 5.0) {
          swimState = 'surface';
          stateTimer = 0;
          ctx.setAlert('サメ型巨像が海面へ大きく浮上した！飛び乗るチャンス！', '#1a5c38');
        } else if (swimState === 'surface' && stateTimer > 5.5) {
          swimState = 'cruise';
          stateTimer = 0;
          ctx.setAlert('', '#1a5c38');
        }

        const isSurfacing = (swimState === 'surface');
        const speed = isSurfacing ? 12.5 : 16.5;
        const playerPos = ctx.playerPos || new THREE.Vector3(0, 0, 0);
        const toX = playerPos.x - sharkColossus.position.x;
        const toZ = playerPos.z - sharkColossus.position.z;
        const distFromCenter = Math.hypot(sharkColossus.position.x, sharkColossus.position.z);

        if (distFromCenter > 88) {
          targetYaw = Math.atan2(-sharkColossus.position.x, -sharkColossus.position.z);
        } else {
          // プレイヤー周辺を大きく旋回しながら回遊する
          targetYaw = Math.atan2(toX, toZ) + Math.PI * 0.38;
        }

        targetYaw = helpers.avoidPillarsYaw(sharkColossus.position, targetYaw, SHARK_RADIUS, pillarObstacles, 20);
        sharkColossus.rotation.y = helpers.lerpAngle(sharkColossus.rotation.y, targetYaw, delta * 1.9);
        sharkColossus.translateZ(delta * speed);

        // 海柱を絶対にすり抜けないハード押し戻し
        helpers.resolveCirclePillars(sharkColossus.position, SHARK_RADIUS, pillarObstacles, 0, 1.8);

        // 浮上・潜航の上下波乗りアニメーション
        const targetY = isSurfacing ? (2.8 + Math.sin(time * 2.2) * 0.6) : (0.5 + Math.sin(time * 2.6) * 0.5);
        sharkColossus.position.y = THREE.MathUtils.lerp(sharkColossus.position.y, targetY, delta * 2.5);
        sharkRollPivot.rotation.z = THREE.MathUtils.lerp(sharkRollPivot.rotation.z, Math.sin(time * 1.8) * 0.08, delta * 3);
        tailPivot.rotation.y = Math.sin(time * (isSurfacing ? 5.2 : 6.8)) * 0.36;
        jawPivot.rotation.x = isSurfacing ? 0.12 : 0.05;
      }

      sharkColossus.updateMatrixWorld(true);
    }
  };
};
