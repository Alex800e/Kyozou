window.createSightAttackSystem = function (scene, mats) {
  const fxGroup = new THREE.Group();
  scene.add(fxGroup);

  // 画面オーバーレイ（ワニの水しぶき視界妨害・九尾の幻惑・ニーズヘッグの瘴気）
  const screenOverlay = document.createElement('div');
  screenOverlay.style.cssText =
    'position:fixed;inset:0;pointer-events:none;z-index:15;opacity:0;transition:opacity 0.2s;';
  document.body.appendChild(screenOverlay);

  // 共通チャージ球・地面警告リング・衝撃波リング
  const chargeMat = new THREE.MeshBasicMaterial({ color: 0xff4422, transparent: true, opacity: 0.85 });
  const chargeMesh = new THREE.Mesh(new THREE.SphereGeometry(2.6, 14, 14), chargeMat);
  chargeMesh.visible = false;
  fxGroup.add(chargeMesh);

  const warnMat = new THREE.MeshBasicMaterial({ color: 0xff2222, transparent: true, opacity: 0.5, side: THREE.DoubleSide });
  const warnRing = new THREE.Mesh(new THREE.RingGeometry(4.5, 7.2, 28), warnMat);
  warnRing.rotation.x = -Math.PI / 2;
  warnRing.visible = false;
  fxGroup.add(warnRing);

  const waveMat = new THREE.MeshBasicMaterial({ color: 0xff8833, transparent: true, opacity: 0.75, side: THREE.DoubleSide });
  const waveRing = new THREE.Mesh(new THREE.RingGeometry(2.2, 5.0, 32), waveMat);
  waveRing.rotation.x = -Math.PI / 2;
  waveRing.visible = false;
  fxGroup.add(waveRing);

  // ステージ7：キリン用レーザービーム
  const laserMat = new THREE.MeshBasicMaterial({ color: 0x44ffff, transparent: true, opacity: 0.85 });
  const laserMesh = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.8, 1, 12), laserMat);
  laserMesh.visible = false;
  fxGroup.add(laserMesh);

  // ステージ13：ミノタウロス用直線地割れ
  const fissureMat = new THREE.MeshBasicMaterial({ color: 0xff5511, transparent: true, opacity: 0.85 });
  const fissureMesh = new THREE.Mesh(new THREE.BoxGeometry(5.5, 1.6, 1.0), fissureMat);
  fissureMesh.visible = false;
  fxGroup.add(fissureMesh);

  // ステージ8：サメ用背びれアプローチ演出
  const finMesh = new THREE.Mesh(new THREE.BoxGeometry(1.6, 6.5, 5.5), mats.sharkSkin);
  finMesh.visible = false;
  fxGroup.add(finMesh);

  // ステージ12：ミミズ用地中飛び出し砂柱
  const sandBurstMat = new THREE.MeshStandardMaterial({ color: 0xc8b58e, roughness: 0.95 });
  const sandBurstMesh = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 7.0, 24, 14), sandBurstMat);
  sandBurstMesh.visible = false;
  fxGroup.add(sandBurstMesh);

  // ステージ16：ニーズヘッグ用 ゴジラ風の極太「闇のブレス」放射ビーム＋着弾フレア
  const breathCoreMat = new THREE.MeshBasicMaterial({ color: 0xcc66ff, transparent: true, opacity: 0.92 });
  const breathCoreMesh = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 2.8, 1, 14), breathCoreMat);
  breathCoreMesh.visible = false;
  fxGroup.add(breathCoreMesh);

  const breathOuterMat = new THREE.MeshBasicMaterial({ color: 0x551188, transparent: true, opacity: 0.5, side: THREE.DoubleSide });
  const breathOuterMesh = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 6.2, 1, 14), breathOuterMat);
  breathOuterMesh.visible = false;
  fxGroup.add(breathOuterMesh);

  const breathFlareMat = new THREE.MeshBasicMaterial({ color: 0xaa33ff, transparent: true, opacity: 0.72 });
  const breathFlareMesh = new THREE.Mesh(new THREE.SphereGeometry(6.5, 14, 14), breathFlareMat);
  breathFlareMesh.visible = false;
  fxGroup.add(breathFlareMesh);

  // FF風エネルギー収束チャージ演出（6つの光球が口元へ渦巻き収束する）
  const chargeOrbs = [];
  const chargeOrbMat = new THREE.MeshBasicMaterial({ color: 0xd988ff });
  for (let i = 0; i < 6; i++) {
    const orb = new THREE.Mesh(new THREE.SphereGeometry(1.3, 10, 10), chargeOrbMat);
    orb.visible = false;
    fxGroup.add(orb);
    chargeOrbs.push(orb);
  }

  // ステージ2：鳥型巨像が足で掴んでいる石（投げつけ予備動作）
  const talonRockMesh = new THREE.Mesh(new THREE.BoxGeometry(5.6, 5.2, 5.6), mats.stone);
  talonRockMesh.visible = false;
  fxGroup.add(talonRockMesh);

  const breathStraightDir = new THREE.Vector3(0, -0.25, 1);

  // 動的オブジェクトプール（飛翔弾・毒溜まり・落石・鬼火・砕けた岩片）
  const activeProjectiles = [];
  const activeHazards = [];
  const hiddenPillars = [];

  let state = 'idle'; // 'idle' | 'telegraph' | 'active' | 'impact'
  let timer = 0;
  let cooldown = 3.0;
  let activePattern = 'boulderThrow';
  let multiShotCount = 0;
  let nextShotTimer = 0;

  // 状態異常タイマー
  let confuseTimer = 0;    // ステージ15：九尾の狐（操作反転）
  let staggerTimer = 0;    // ステージ11：象の咆哮（怯み）
  let splashTimer = 0;     // ステージ5：ワニの水しぶき（視界妨害）
  let miasmaHitTick = 0;

  const originPos = new THREE.Vector3();
  const forwardDir = new THREE.Vector3();
  const targetPos = new THREE.Vector3();
  const toPlayer = new THREE.Vector3();
  const tmpVec = new THREE.Vector3();

  function clearPool(list) {
    while (list.length > 0) {
      const item = list.pop();
      if (item.mesh && item.mesh.parent) item.mesh.parent.remove(item.mesh);
    }
  }

  function restoreHiddenPillars() {
    while (hiddenPillars.length > 0) {
      const entry = hiddenPillars.pop();
      entry.mesh.visible = true;
    }
  }

  function reset() {
    state = 'idle';
    timer = 0;
    cooldown = 2.8;
    multiShotCount = 0;
    nextShotTimer = 0;
    confuseTimer = 0;
    staggerTimer = 0;
    splashTimer = 0;
    miasmaHitTick = 0;
    chargeMesh.visible = false;
    warnRing.visible = false;
    waveRing.visible = false;
    laserMesh.visible = false;
    fissureMesh.visible = false;
    finMesh.visible = false;
    sandBurstMesh.visible = false;
    breathCoreMesh.visible = false;
    breathOuterMesh.visible = false;
    breathFlareMesh.visible = false;
    talonRockMesh.visible = false;
    for (const orb of chargeOrbs) orb.visible = false;
    screenOverlay.style.opacity = '0';
    clearPool(activeProjectiles);
    clearPool(activeHazards);
    restoreHiddenPillars();
  }

  function spawnProjectile(opts) {
    const mat = new THREE.MeshStandardMaterial({
      color: opts.color,
      emissive: opts.emissive || 0x000000,
      roughness: 0.5
    });
    const geo = opts.isBox
      ? new THREE.BoxGeometry(opts.radius * 1.8, opts.radius * 1.8, opts.radius * 1.8)
      : new THREE.SphereGeometry(opts.radius, 12, 12);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(opts.start);
    fxGroup.add(mesh);

    activeProjectiles.push({
      mesh,
      pos: opts.start.clone(),
      vel: opts.vel.clone(),
      colorHex: opts.color || 0xffffff,
      gravity: opts.gravity || 0,
      homing: Boolean(opts.homing),
      homingSpeed: opts.homingSpeed || 22,
      blockedByPillars: opts.blockedByPillars !== false,
      life: opts.life || 3.5,
      hitRadius: opts.hitRadius || 6.0,
      onHit: opts.onHit || null,
      onGround: opts.onGround || null
    });
  }

  function spawnHazardPool(x, z, radius, duration, colorHex) {
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide
    });
    const mesh = new THREE.Mesh(new THREE.CircleGeometry(radius, 24), mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, 0.16, z);
    fxGroup.add(mesh);

    activeHazards.push({
      mesh,
      mat,
      x,
      z,
      radius,
      life: duration,
      maxLife: duration,
      tickCooldown: 0
    });
  }

  function triggerWave(pos, colorHex, maxScale = 4.5) {
    waveMat.color.setHex(colorHex);
    waveMat.opacity = 0.8;
    waveRing.position.set(pos.x, Math.max(0.2, pos.y + 0.2), pos.z);
    waveRing.scale.set(1, 1, 1);
    waveRing.userData.maxScale = maxScale;
    waveRing.userData.timer = 0.55;
    waveRing.visible = true;
  }

  function knockPlayerAway(ctx, fromPos, power, statusText, alertText) {
    const away = new THREE.Vector3(
      ctx.playerPos.x - fromPos.x,
      0.72,
      ctx.playerPos.z - fromPos.z
    ).normalize();
    ctx.flingPlayer(away, power, statusText);
    if (alertText) ctx.setAlert(alertText, '#c0392b');
  }

  function update(delta, time, ctx) {
    // 状態異常タイマー＆画面エフェクト更新
    if (confuseTimer > 0) confuseTimer = Math.max(0, confuseTimer - delta);
    if (staggerTimer > 0) staggerTimer = Math.max(0, staggerTimer - delta);
    if (splashTimer > 0) splashTimer = Math.max(0, splashTimer - delta);

    if (splashTimer > 0) {
      screenOverlay.style.background = 'radial-gradient(circle, rgba(95,150,175,0.55) 20%, rgba(45,85,105,0.88) 100%)';
      screenOverlay.style.opacity = String(Math.min(1, splashTimer * 0.8));
    } else if (confuseTimer > 0) {
      screenOverlay.style.background = 'radial-gradient(circle, rgba(160,60,220,0.08) 45%, rgba(160,40,210,0.48) 100%)';
      screenOverlay.style.opacity = '1';
    } else if (breathCoreMesh.visible) {
      screenOverlay.style.background = 'radial-gradient(circle, rgba(60,10,90,0.12) 40%, rgba(40,0,65,0.52) 100%)';
      screenOverlay.style.opacity = '1';
    } else {
      screenOverlay.style.opacity = '0';
    }

    // 一時破壊された柱の復活カウント
    for (let i = hiddenPillars.length - 1; i >= 0; i--) {
      hiddenPillars[i].timer -= delta;
      if (hiddenPillars[i].timer <= 0) {
        hiddenPillars[i].mesh.visible = true;
        hiddenPillars.splice(i, 1);
      }
    }

    // 衝撃波リングの減衰アニメーション
    if (waveRing.visible) {
      waveRing.userData.timer -= delta;
      const p = 1 - Math.max(0, waveRing.userData.timer / 0.55);
      const s = 1 + p * (waveRing.userData.maxScale || 4.5);
      waveRing.scale.set(s, s, 1);
      waveMat.opacity = Math.max(0, 0.8 * (1 - p));
      if (waveRing.userData.timer <= 0) waveRing.visible = false;
    }

    // 飛翔弾（岩・毒液・火炎弾・落石・鬼火ホーミング）の更新
    for (let i = activeProjectiles.length - 1; i >= 0; i--) {
      const pr = activeProjectiles[i];
      pr.life -= delta;

      if (pr.homing) {
        tmpVec.subVectors(ctx.playerPos, pr.pos);
        tmpVec.y += 1.0;
        const dist = tmpVec.length();
        if (dist > 0.1) {
          tmpVec.divideScalar(dist).multiplyScalar(pr.homingSpeed);
          pr.vel.lerp(tmpVec, delta * 2.8);
        }
      } else if (pr.gravity) {
        pr.vel.y -= pr.gravity * delta;
      }

      pr.pos.addScaledVector(pr.vel, delta);
      pr.mesh.position.copy(pr.pos);
      pr.mesh.rotation.x += delta * 3.0;
      pr.mesh.rotation.y += delta * 2.2;

      const distToPlayer = pr.pos.distanceTo(ctx.playerPos);
      let remove = pr.life <= 0;

      // 柱（物陰）との衝突判定：物陰に隠れてホーミング弾や投擲弾を防げるようにする！
      if (!remove && pr.blockedByPillars && ctx.stage && ctx.stage.parts) {
        for (const pMesh of ctx.stage.parts) {
          if (!pMesh.userData.isPillar || !pMesh.visible) continue;
          pMesh.updateWorldMatrix(true, false);
          const localP = pMesh.worldToLocal(pr.pos.clone());
          const g = pMesh.geometry.parameters;
          const pad = 1.6;
          if (Math.abs(localP.x) <= g.width / 2 + pad &&
              Math.abs(localP.y) <= g.height / 2 + pad &&
              Math.abs(localP.z) <= g.depth / 2 + pad) {
            triggerWave(pr.pos, pr.colorHex, 3.2);
            remove = true;
            break;
          }
        }
      }

      if (!remove && !ctx.isOnColossus && distToPlayer < pr.hitRadius) {
        if (pr.onHit) pr.onHit(pr, ctx);
        remove = true;
      } else if (!remove && pr.pos.y <= 0.3) {
        if (pr.onGround) pr.onGround(pr, ctx);
        remove = true;
      }

      if (remove) {
        fxGroup.remove(pr.mesh);
        activeProjectiles.splice(i, 1);
      }
    }

    // 残存ダメージ床（蛇の毒溜まりなど）の更新
    for (let i = activeHazards.length - 1; i >= 0; i--) {
      const hz = activeHazards[i];
      hz.life -= delta;
      if (hz.tickCooldown > 0) hz.tickCooldown -= delta;
      hz.mat.opacity = Math.min(0.65, (hz.life / hz.maxLife) * 0.85);

      if (!ctx.isOnColossus && hz.tickCooldown <= 0) {
        const d = Math.hypot(ctx.playerPos.x - hz.x, ctx.playerPos.z - hz.z);
        if (d < hz.radius && ctx.playerPos.y < 1.8) {
          hz.tickCooldown = 1.2;
          knockPlayerAway(ctx, new THREE.Vector3(hz.x, 0, hz.z), 16, '状態：【毒液のダメージ床を踏んだ！】緑の沼を避けろ！', '☠ 毒液のダメージ床に触れた！');
        }
      }

      if (hz.life <= 0) {
        fxGroup.remove(hz.mesh);
        activeHazards.splice(i, 1);
      }
    }

    const stage = ctx.stage;
    if (ctx.bossDefeated || ctx.isTrapped || !stage || !stage.sight || !stage.sight.node) {
      chargeMesh.visible = false;
      warnRing.visible = false;
      laserMesh.visible = false;
      fissureMesh.visible = false;
      finMesh.visible = false;
      sandBurstMesh.visible = false;
      breathCoreMesh.visible = false;
      breathOuterMesh.visible = false;
      breathFlareMesh.visible = false;
      talonRockMesh.visible = false;
      for (const orb of chargeOrbs) orb.visible = false;
      state = 'idle';
      return;
    }

    const sightCfg = stage.sight;
    const node = sightCfg.node;
    node.updateWorldMatrix(true, false);
    node.getWorldPosition(originPos);
    node.getWorldDirection(forwardDir);
    forwardDir.y = 0;
    if (forwardDir.lengthSq() < 0.0001) forwardDir.set(0, 0, 1);
    forwardDir.normalize();

    if (cooldown > 0) cooldown = Math.max(0, cooldown - delta);

    // --- 視線検知（IDLE） ---
    if (state === 'idle') {
      if (!ctx.isOnColossus && cooldown <= 0) {
        toPlayer.subVectors(ctx.playerPos, originPos);
        const horizDist = Math.hypot(toPlayer.x, toPlayer.z);
        const maxRange = sightCfg.range || 115;

        if (horizDist > 7 && horizDist < maxRange) {
          const dot = (toPlayer.x * forwardDir.x + toPlayer.z * forwardDir.z) / horizDist;
          // ニーズヘッグは柱の上などで武器を掲げて光らせたときも攻撃を仕掛ける！
          const lureTrigger = Boolean(ctx.isLuring && sightCfg.pattern === 'abyssalBreath');
          if (dot > 0.72 || lureTrigger) {
            activePattern = sightCfg.pattern || 'boulderThrow';

            // ステージ9（蛙）は視線に入ったら専用のベロ攻撃を直接発動！
            if (activePattern === 'frogTongue' && stage.triggerSightTongue) {
              if (stage.triggerSightTongue(ctx)) {
                cooldown = 6.0;
                return;
              }
            }

            state = 'telegraph';
            timer = 0;
            multiShotCount = 0;
            nextShotTimer = 0;
            targetPos.copy(ctx.playerPos);
            targetPos.y = Math.max(0.15, ctx.playerPos.y);

            // ステージ6（フクロウ）は無音ステルス：発見アラートを出さない！
            if (activePattern === 'silentTalon') {
              chargeMesh.visible = false;
              warnRing.visible = false;
            } else {
              chargeMesh.visible = true;
              warnRing.visible = true;
              warnRing.position.set(targetPos.x, targetPos.y + 0.18, targetPos.z);
              const warnText = sightCfg.warnText || `👁 巨像の視線に入った！${sightCfg.label || '攻撃'}が来るぞ！`;
              ctx.setAlert(warnText, '#c0392b');
            }
          }
        }
      }
      return;
    }

    // --- 予備動作（TELEGRAPH） ---
    if (state === 'telegraph') {
      timer += delta;
      const telegraphDuration =
        activePattern === 'silentTalon' ? 0.85 :
        activePattern === 'abyssalBreath' ? 1.85 :
        activePattern === 'howlDash' ? 1.25 :
        activePattern === 'roarQuakeStomp' ? 1.15 :
        activePattern === 'burrowAmbush' ? 1.3 : 1.0;

      if (activePattern === 'talonRockThrow') {
        // 鳥型巨像：足で石を掴んで構える予備動作（お腹からのチャージ球は出さない）
        chargeMesh.visible = false;
        talonRockMesh.visible = true;
        talonRockMesh.position.copy(originPos);
        talonRockMesh.rotation.y += delta * 2.5;
        warnMat.opacity = 0.35 + Math.abs(Math.sin(time * 16)) * 0.45;
      } else if (activePattern === 'abyssalBreath') {
        // FF風エネルギー収束チャージ：6つの光球が渦を巻きながら口元へ吸い込まれ、紫の光球が巨大化する！
        const chargeProg = Math.min(1, timer / telegraphDuration);
        chargeMat.color.setHex(0xcc55ff);
        chargeMesh.visible = true;
        chargeMesh.position.copy(originPos);
        chargeMesh.scale.setScalar(0.6 + chargeProg * 2.8 + Math.sin(time * 30) * 0.25);

        const gatherRadius = Math.max(1.2, (1 - chargeProg) * 24.0);
        for (let i = 0; i < chargeOrbs.length; i++) {
          const orb = chargeOrbs[i];
          orb.visible = true;
          const ang = time * 6.5 + (i / chargeOrbs.length) * Math.PI * 2;
          orb.position.set(
            originPos.x + Math.cos(ang) * gatherRadius,
            originPos.y + Math.sin(ang * 1.3) * gatherRadius * 0.65,
            originPos.z + Math.sin(ang) * gatherRadius
          );
          orb.scale.setScalar(0.7 + chargeProg * 0.9);
        }
        warnRing.visible = false;
      } else if (activePattern !== 'silentTalon') {
        chargeMat.color.setHex(0xff4422);
        chargeMesh.position.copy(originPos).addScaledVector(forwardDir, 4.0);
        const pulse = 0.8 + (timer / telegraphDuration) * 1.4 + Math.sin(time * 24) * 0.2;
        chargeMesh.scale.setScalar(pulse);
        warnMat.opacity = 0.35 + Math.abs(Math.sin(time * 16)) * 0.45;
      }

      if (timer < telegraphDuration * 0.55) {
        targetPos.lerp(ctx.playerPos, delta * 4.5);
        warnRing.position.set(targetPos.x, Math.max(0.18, targetPos.y + 0.18), targetPos.z);
      }

      // ステージ3（犬）：遠吠えの音波リングを予備動作で出す
      if (activePattern === 'howlDash' && Math.floor(timer * 4) !== Math.floor((timer - delta) * 4)) {
        triggerWave(originPos, 0xffcc44, 5.5);
      }

      // ステージ11（象）：咆哮の広範囲衝撃波で一瞬怯ませる
      if (activePattern === 'roarQuakeStomp' && timer >= 0.45 && multiShotCount === 0) {
        multiShotCount = 1;
        triggerWave(originPos, 0xffeeaa, 14.0);
        if (!ctx.isOnColossus) {
          staggerTimer = 0.95;
          ctx.setAlert('🐘 象型巨像の咆哮と地響きで怯んだ！落石と踏みつけが来る！', '#c0392b');
        }
      }

      if (ctx.isOnColossus && activePattern !== 'silentTalon') {
        chargeMesh.visible = false;
        talonRockMesh.visible = false;
        for (const orb of chargeOrbs) orb.visible = false;
        warnRing.visible = false;
        state = 'idle';
        cooldown = 3.5;
        return;
      }

      if (timer >= telegraphDuration) {
        chargeMesh.visible = false;
        for (const orb of chargeOrbs) orb.visible = false;
        state = 'active';
        timer = 0;
        multiShotCount = 0;
        nextShotTimer = 0;
        launchPatternAttack(ctx);
      }
      return;
    }

    // --- 攻撃実行中（ACTIVE） ---
    if (state === 'active') {
      timer += delta;
      updateActivePattern(delta, time, ctx);
    }
  }

  function launchPatternAttack(ctx) {
    const start = originPos.clone().addScaledVector(forwardDir, 4.5);

    if (activePattern === 'boulderThrow') {
      // ステージ1：巨岩投げ（放物線）
      const flightTime = 1.05;
      const vx = (targetPos.x - start.x) / flightTime;
      const vz = (targetPos.z - start.z) / flightTime;
      const vy = (targetPos.y - start.y + 0.5 * 34 * flightTime * flightTime) / flightTime;
      spawnProjectile({
        start,
        vel: new THREE.Vector3(vx, vy, vz),
        gravity: 34,
        radius: 3.4,
        isBox: true,
        color: 0x6a645c,
        hitRadius: 7.5,
        onHit: (pr, c) => {
          triggerWave(pr.pos, 0xddbb88, 5.0);
          knockPlayerAway(c, pr.pos, 25, '状態：【巨像の岩投げが直撃！】柱に隠れるか横へ避けろ！');
        },
        onGround: (pr) => {
          triggerWave(pr.pos, 0xddbb88, 5.5);
          warnRing.visible = false;
        }
      });
    } else if (activePattern === 'talonRockThrow') {
      // ステージ2：鳥型巨像が足で掴んだ石を放物線で投げつける！
      talonRockMesh.visible = false;
      const rockStart = originPos.clone();
      const flightTime = 1.15;
      const vx = (targetPos.x - rockStart.x) / flightTime;
      const vz = (targetPos.z - rockStart.z) / flightTime;
      const vy = (targetPos.y - rockStart.y + 0.5 * 34 * flightTime * flightTime) / flightTime;
      spawnProjectile({
        start: rockStart,
        vel: new THREE.Vector3(vx, vy, vz),
        gravity: 34,
        radius: 3.4,
        isBox: true,
        color: 0x6b655d,
        hitRadius: 8.5,
        onHit: (pr, c) => {
          triggerWave(pr.pos, 0xddbb88, 6.0);
          knockPlayerAway(c, pr.pos, 26, '状態：【鳥が足で投げた巨石が直撃した！】');
        },
        onGround: (pr) => {
          triggerWave(pr.pos, 0xddbb88, 6.0);
          warnRing.visible = false;
        }
      });
    } else if (activePattern === 'howlDash') {
      // ステージ3：遠吠え後の高速突進噛みつき波
      const dir = new THREE.Vector3().subVectors(targetPos, start).normalize();
      spawnProjectile({
        start,
        vel: dir.multiplyScalar(86),
        radius: 3.6,
        color: 0xff7733,
        emissive: 0xaa2200,
        hitRadius: 8.0,
        onHit: (pr, c) => {
          triggerWave(pr.pos, 0xff5522, 5.5);
          knockPlayerAway(c, originPos, 26, '状態：【高速突進を受けた！】遠吠えが聞こえたら横へ回避しろ！');
        },
        onGround: (pr) => {
          triggerWave(pr.pos, 0xff5522, 5.0);
          warnRing.visible = false;
        }
      });
    } else if (activePattern === 'acidPool') {
      // ステージ4：高速の直線毒液＋着弾地点にダメージ床が残る
      const dir = new THREE.Vector3().subVectors(targetPos, start).normalize();
      spawnProjectile({
        start,
        vel: dir.multiplyScalar(92),
        radius: 2.6,
        color: 0x44ff33,
        emissive: 0x11aa00,
        hitRadius: 6.5,
        onHit: (pr, c) => {
          spawnHazardPool(pr.pos.x, pr.pos.z, 8.5, 8.5, 0x33dd22);
          knockPlayerAway(c, pr.pos, 22, '状態：【蛇の毒液を浴びた！】地面に毒溜まりが残っている！');
        },
        onGround: (pr) => {
          spawnHazardPool(pr.pos.x, pr.pos.z, 8.5, 8.5, 0x33dd22);
          triggerWave(pr.pos, 0x44ff33, 4.5);
          warnRing.visible = false;
        }
      });
    } else if (activePattern === 'waterSplash') {
      // ステージ5：大顎噛みつき＆視界を奪う水しぶき
      const dir = new THREE.Vector3().subVectors(targetPos, start).normalize();
      spawnProjectile({
        start,
        vel: dir.multiplyScalar(76),
        radius: 3.8,
        color: 0x558899,
        emissive: 0x113344,
        hitRadius: 10.0,
        onHit: (pr, c) => {
          splashTimer = 2.4;
          triggerWave(pr.pos, 0x88ccdd, 6.5);
          knockPlayerAway(c, originPos, 23, '状態：【ワニの水しぶきで視界を奪われた！】');
        },
        onGround: (pr, c) => {
          triggerWave(pr.pos, 0x88ccdd, 6.5);
          if (!c.isOnColossus && Math.hypot(c.playerPos.x - pr.pos.x, c.playerPos.z - pr.pos.z) < 13) {
            splashTimer = 2.2;
          }
          warnRing.visible = false;
        }
      });
    } else if (activePattern === 'silentTalon') {
      // ステージ6：無音滑空→爪で掴んで上空へ放り上げる！
      const dir = new THREE.Vector3().subVectors(ctx.playerPos, start).normalize();
      spawnProjectile({
        start,
        vel: dir.multiplyScalar(84),
        radius: 3.2,
        color: 0x4a3f35,
        hitRadius: 9.0,
        onHit: (pr, c) => {
          // 上空へ高く放り上げて落とす！
          c.flingPlayer(new THREE.Vector3(0.2, 1.0, 0.2).normalize(), 36, '状態：【無音のフクロウに掴まれ上空から落とされた！】');
          c.setAlert('🦉 羽音もなく襲われた！フクロウの爪で上空へ放り投げられた！', '#c0392b');
        }
      });
    } else if (activePattern === 'skyLaser') {
      // ステージ7：頭上からの超長射程レーザー光線
      laserMesh.visible = true;
      warnRing.visible = false;
    } else if (activePattern === 'finBreach') {
      // ステージ8：背びれが水面を猛スピードで接近→下から突き上げ噛みつき
      finMesh.visible = true;
      finMesh.position.set(originPos.x, 1.8, originPos.z);
    } else if (activePattern === 'smashCharge') {
      // ステージ10：柱を粉砕しながら一直線に走る衝撃波突進
      const dir = new THREE.Vector3().subVectors(targetPos, start);
      dir.y = 0;
      dir.normalize();
      spawnProjectile({
        start: new THREE.Vector3(originPos.x, 4.0, originPos.z),
        vel: dir.multiplyScalar(82),
        radius: 5.0,
        isBox: true,
        color: 0x775533,
        emissive: 0x552200,
        hitRadius: 9.5,
        life: 2.2,
        onHit: (pr, c) => {
          triggerWave(pr.pos, 0xff6622, 7.0);
          knockPlayerAway(c, originPos, 30, '状態：【猪の粉砕突進を受けた！】遮蔽物ごと砕かれる！');
        }
      });
      // 進路上の柱を粉砕（15秒間非表示）するギミック！
      for (const mesh of ctx.stage.parts) {
        if (!mesh.userData.isPillar || !mesh.visible) continue;
        const pPos = new THREE.Vector3();
        mesh.getWorldPosition(pPos);
        const toP = new THREE.Vector3(pPos.x - originPos.x, 0, pPos.z - originPos.z);
        const proj = toP.dot(dir);
        if (proj > 0 && proj < 110) {
          const perp = Math.hypot(toP.x - dir.x * proj, toP.z - dir.z * proj);
          if (perp < 12) {
            mesh.visible = false;
            hiddenPillars.push({ mesh, timer: 15.0 });
            triggerWave(pPos, 0xccaa88, 6.0);
            ctx.setAlert('💥 猪型巨像が遮蔽物の柱を粉砕しながら突進してきた！', '#c0392b');
          }
        }
      }
      warnRing.visible = false;
    } else if (activePattern === 'roarQuakeStomp') {
      // ステージ11：咆哮後の落石＆踏みつけ衝撃波
      for (let k = 0; k < 5; k++) {
        const rx = targetPos.x + (Math.random() - 0.5) * 24;
        const rz = targetPos.z + (Math.random() - 0.5) * 24;
        spawnProjectile({
          start: new THREE.Vector3(rx, 46 + k * 5, rz),
          vel: new THREE.Vector3(0, -18, 0),
          gravity: 30,
          radius: 2.6,
          isBox: true,
          color: 0x666058,
          hitRadius: 6.5,
          onHit: (pr, c) => {
            triggerWave(pr.pos, 0xddbb88, 4.5);
            knockPlayerAway(c, pr.pos, 22, '状態：【落石が直撃した！】');
          },
          onGround: (pr) => triggerWave(pr.pos, 0xddbb88, 4.0)
        });
      }
      warnRing.visible = false;
    } else if (activePattern === 'burrowAmbush') {
      // ステージ12：足元から突然砂柱が飛び出して丸呑み強襲！
      sandBurstMesh.position.set(targetPos.x, -12, targetPos.z);
      sandBurstMesh.visible = true;
      warnRing.visible = false;
    } else if (activePattern === 'axeFissure') {
      // ステージ13：壁の向こうまで届く直線状の地割れ衝撃波
      fissureMesh.visible = true;
      fissureMesh.position.set(originPos.x, 0.8, originPos.z);
      const yaw = Math.atan2(targetPos.x - originPos.x, targetPos.z - originPos.z);
      fissureMesh.rotation.set(0, yaw, 0);
      fissureMesh.userData.yaw = yaw;
      fissureMesh.userData.hitDone = false;
      warnRing.visible = false;
    } else if (activePattern === 'foxfireConfuse') {
      // ステージ15：九尾の9本の尾から9個の鬼火（ホーミング弾）を放つ！柱の陰で防げる
      for (let k = 0; k < 9; k++) {
        const ang = (k - 4) * 0.22;
        const baseYaw = Math.atan2(targetPos.x - start.x, targetPos.z - start.z) + ang;
        spawnProjectile({
          start: start.clone().add(new THREE.Vector3(Math.sin(baseYaw) * 5, 2 + (k % 3) * 1.1, Math.cos(baseYaw) * 5)),
          vel: new THREE.Vector3(Math.sin(baseYaw) * 26, 4.5, Math.cos(baseYaw) * 26),
          homing: true,
          homingSpeed: 23,
          radius: 1.8,
          color: 0xaa44ff,
          emissive: 0x8822dd,
          life: 4.5,
          hitRadius: 5.2,
          onHit: (pr, c) => {
            confuseTimer = 4.2;
            triggerWave(pr.pos, 0xcc66ff, 4.5);
            c.setAlert('🌀 九尾の鬼火を受けた！4秒間、移動操作が反転する！', '#8e44ad');
          }
        });
      }
      warnRing.visible = false;
    } else if (activePattern === 'abyssalBreath') {
      // ステージ16：エネルギーを溜めた後、口が向いている正面一直線へゴジラのように闇のブレスを放つ！
      breathCoreMesh.visible = true;
      breathOuterMesh.visible = true;
      breathFlareMesh.visible = true;
      miasmaHitTick = 0;
      warnRing.visible = false;
      ctx.setAlert('🐉 ニーズヘッグが口から正面一直線に闇のブレスを放った！！', '#6c3483');
    }
  }

  function updateActivePattern(delta, time, ctx) {
    if (activePattern === 'skyLaser') {
      // レーザーが1.1秒間、地面を薙ぎ払う
      const sweepPos = targetPos.clone();
      sweepPos.x += Math.sin(timer * 5.0) * 14.0;
      const mid = new THREE.Vector3().addVectors(originPos, sweepPos).multiplyScalar(0.5);
      const len = originPos.distanceTo(sweepPos);
      laserMesh.position.copy(mid);
      laserMesh.scale.set(1, len, 1);
      laserMesh.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        new THREE.Vector3().subVectors(sweepPos, originPos).normalize()
      );

      if (!ctx.isOnColossus && ctx.playerPos.distanceTo(sweepPos) < 9.5) {
        knockPlayerAway(ctx, sweepPos, 26, '状態：【キリン型巨像のレーザーを受けた！】');
        laserMesh.visible = false;
        finishAttack(4.5);
        return;
      }
      if (timer >= 1.15) {
        laserMesh.visible = false;
        finishAttack(4.5);
      }
    } else if (activePattern === 'finBreach') {
      // 背びれが猛スピードで水面を走り、到達時に下から突き上げる！
      const dir = new THREE.Vector3(ctx.playerPos.x - finMesh.position.x, 0, ctx.playerPos.z - finMesh.position.z);
      const dist = dir.length();
      if (dist > 4.0 && timer < 1.8) {
        dir.divideScalar(dist);
        finMesh.position.addScaledVector(dir, 58 * delta);
        finMesh.rotation.y = Math.atan2(dir.x, dir.z);
      } else {
        finMesh.visible = false;
        warnRing.visible = false;
        triggerWave(finMesh.position, 0x88ddff, 8.0);
        if (!ctx.isOnColossus && Math.hypot(ctx.playerPos.x - finMesh.position.x, ctx.playerPos.z - finMesh.position.z) < 11.0) {
          ctx.flingPlayer(new THREE.Vector3(0.2, 1.0, 0.2).normalize(), 30, '状態：【サメの下からの突き上げ噛みつきを受けた！】');
        }
        finishAttack(4.8);
      }
    } else if (activePattern === 'burrowAmbush') {
      // 足元から砂柱が一気に突き上げる！
      const lift = Math.min(1, timer / 0.45);
      sandBurstMesh.position.y = THREE.MathUtils.lerp(-12, 10, lift);
      if (timer > 0.2 && timer < 0.7 && !ctx.isOnColossus) {
        const d = Math.hypot(ctx.playerPos.x - sandBurstMesh.position.x, ctx.playerPos.z - sandBurstMesh.position.z);
        if (d < 9.5) {
          ctx.flingPlayer(new THREE.Vector3(0.15, 1.0, 0.15).normalize(), 32, '状態：【地中からのミミズ強襲で吹き飛ばされた！】');
        }
      }
      if (timer >= 1.1) {
        sandBurstMesh.visible = false;
        finishAttack(5.0);
      }
    } else if (activePattern === 'axeFissure') {
      // 直線状の地割れが壁の向こうまで高速で伸びる！
      const length = Math.min(130, timer * 115);
      const yaw = fissureMesh.userData.yaw || 0;
      const fx = Math.sin(yaw);
      const fz = Math.cos(yaw);
      fissureMesh.scale.z = Math.max(1, length);
      fissureMesh.position.set(originPos.x + fx * (length * 0.5), 0.8, originPos.z + fz * (length * 0.5));

      if (!fissureMesh.userData.hitDone && !ctx.isOnColossus) {
        const rx = ctx.playerPos.x - originPos.x;
        const rz = ctx.playerPos.z - originPos.z;
        const along = rx * fx + rz * fz;
        const perp = Math.abs(rx * fz - rz * fx);
        if (along > 0 && along <= length && perp < 5.2 && ctx.playerPos.y < 3.5) {
          fissureMesh.userData.hitDone = true;
          knockPlayerAway(ctx, originPos, 28, '状態：【ミノタウロスの地割れ衝撃波を受けた！】横に避けるかジャンプしろ！');
        }
      }
      if (timer >= 1.35) {
        fissureMesh.visible = false;
        finishAttack(4.6);
      }
    } else if (activePattern === 'tripleFireball') {
      // ステージ14：ケルベロスの3つの首から時間差3連射火炎弾！
      nextShotTimer -= delta;
      if (nextShotTimer <= 0 && multiShotCount < 3) {
        const lateral = (multiShotCount - 1) * 5.0;
        const rightX = forwardDir.z;
        const rightZ = -forwardDir.x;
        const fireStart = originPos.clone()
          .addScaledVector(forwardDir, 5.0)
          .add(new THREE.Vector3(rightX * lateral, 1.5, rightZ * lateral));
        const aim = ctx.playerPos.clone();
        const dir = new THREE.Vector3().subVectors(aim, fireStart).normalize();

        spawnProjectile({
          start: fireStart,
          vel: dir.multiplyScalar(74),
          radius: 2.8,
          color: 0xff5511,
          emissive: 0xff2200,
          hitRadius: 7.0,
          onHit: (pr, c) => {
            triggerWave(pr.pos, 0xff4400, 5.0);
            knockPlayerAway(c, pr.pos, 24, '状態：【ケルベロスの火炎弾を受けた！】3連射を連続回避しろ！');
          },
          onGround: (pr) => triggerWave(pr.pos, 0xff4400, 4.5)
        });
        multiShotCount++;
        nextShotTimer = 0.55;
      }
      warnRing.visible = false;
      if (multiShotCount >= 3 && timer >= 1.9) {
        finishAttack(4.8);
      }
    } else if (activePattern === 'abyssalBreath') {
      // ステージ16：ニーズヘッグの口から正面一直線（真横・斜めには絶対に出さない！）へ極太ブレスを吐き続ける
      const breathOrigin = originPos.clone();
      // 口の前方ベクトル（forwardDir）にわずかな下向き仰角だけを加えた完全な正面直線方向
      const pitchDown = (breathOrigin.y > ctx.playerPos.y + 6) ? -0.32 : -0.06;
      breathStraightDir.set(forwardDir.x, pitchDown, forwardDir.z).normalize();

      // 地面(y=0.5)または最大射程185mまで一直線に伸ばす
      let beamLen = 185;
      if (breathStraightDir.y < -0.01) {
        const tGround = (0.5 - breathOrigin.y) / breathStraightDir.y;
        if (tGround > 5 && tGround < beamLen) beamLen = tGround;
      }
      const beamEnd = breathOrigin.clone().addScaledVector(breathStraightDir, beamLen);

      const mid = new THREE.Vector3().addVectors(breathOrigin, beamEnd).multiplyScalar(0.5);
      const beamQuat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), breathStraightDir);
      const pulse = 1.0 + Math.sin(time * 26) * 0.18;

      breathCoreMesh.position.copy(mid);
      breathCoreMesh.scale.set(pulse, beamLen, pulse);
      breathCoreMesh.quaternion.copy(beamQuat);

      breathOuterMesh.position.copy(mid);
      breathOuterMesh.scale.set(pulse * 1.18, beamLen, pulse * 1.18);
      breathOuterMesh.quaternion.copy(beamQuat);

      breathFlareMesh.position.copy(beamEnd);
      breathFlareMesh.scale.setScalar(0.95 + Math.sin(time * 22) * 0.25);

      // 3D直線ビームとプレイヤーの距離判定（柱の上でも直撃する！）
      miasmaHitTick -= delta;
      if (!ctx.isOnColossus && miasmaHitTick <= 0) {
        const rel = new THREE.Vector3().subVectors(ctx.playerPos, breathOrigin);
        const proj = THREE.MathUtils.clamp(rel.dot(breathStraightDir), 0, beamLen);
        const closest = breathOrigin.clone().addScaledVector(breathStraightDir, proj);
        if (closest.distanceTo(ctx.playerPos) < 8.5) {
          miasmaHitTick = 0.75;
          knockPlayerAway(ctx, closest, 26, '状態：【ニーズヘッグの闇のブレスが直撃した！】口の正面ラインから避けろ！');
        }
      }

      if (timer >= 3.6 || ctx.isOnColossus) {
        breathCoreMesh.visible = false;
        breathOuterMesh.visible = false;
        breathFlareMesh.visible = false;
        finishAttack(5.0);
      }
    } else {
      // 弾発射型の完了待ち
      if (timer >= 1.35) {
        warnRing.visible = false;
        finishAttack(4.5);
      }
    }
  }

  function finishAttack(cd) {
    state = 'idle';
    timer = 0;
    cooldown = cd;
  }

  return {
    reset,
    update,
    isConfused: () => confuseTimer > 0,
    isStaggered: () => staggerTimer > 0
  };
};
