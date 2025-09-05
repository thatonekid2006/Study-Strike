
(async function(){
  const {loadQA, shuffle, pickMC} = window.StudyArcade;
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;

  // HUD
  const qEl = document.getElementById('questionText');
  const livesEl = document.getElementById('lives');
  const scoreEl = document.getElementById('score');
  const waveEl = document.getElementById('wave');
  const overModal = document.getElementById('gameOver');
  const finalScore = document.getElementById('finalScore');

  const data = await loadQA();
  let lives = 3, score = 0, wave = 1;

  // Player
  const player = { x: W/2, y: H-60, w: 40, h: 24, speed: 6, cooldown: 0 };
  const bullets = [];
  const enemyBullets = [];
  const keys = {};
  window.addEventListener('keydown', e=>{ keys[e.key]=true; });
  window.addEventListener('keyup', e=>{ keys[e.key]=false; });

  function rect(a,b){ return !(a.x+a.w<b.x || b.x+b.w<a.x || a.y+a.h<b.y || b.y+b.h<a.y); }

  function fire(){
    if(player.cooldown>0) return;
    bullets.push({x:player.x+player.w/2-2, y:player.y-8, w:4, h:10, vy:-10});
    player.cooldown = 12;
  }

  function drawShip(x,y,color){
    ctx.save();
    ctx.translate(x,y);
    // Simple pixel ship
    ctx.fillStyle = color;
    ctx.fillRect(-10,-6,20,12);
    ctx.fillRect(-16,-2,32,4);
    ctx.fillRect(-4,-10,8,6);
    ctx.restore();
  }

  function drawEnemy(e){
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.fillStyle = e.color;
    ctx.fillRect(-14,-10,28,20);
    ctx.fillRect(-8,-16,16,8);
    ctx.restore();
  }

  // Build waves: each wave is one question with 4 answer ships
  const allIdx = shuffle([...Array(data.length).keys()]);
  let wavePtr = 0;
  let enemies = [], currQ = null, correctAnswer = '';
  function spawnWave(){
    if(wavePtr >= allIdx.length){ wavePtr = 0; }
    const idx = allIdx[wavePtr++];
    currQ = data[idx];
    const mc = pickMC(data, idx, 4);
    correctAnswer = mc.correct;
    qEl.textContent = 'Q: ' + currQ.q;
    waveEl.textContent = 'Wave ' + wave;
    // create 4 enemies with answers
    enemies = mc.options.map((ans,i)=>{
      const spacing = W/5;
      const x = spacing*(i+1);
      return {
        x, y: 120, w:36, h:24, vx: (Math.random()<0.5?1:-1)*(1+Math.random()*0.5),
        vy: 0.3, answer: ans, color: '#8b5cf6'
      };
    });
  }
  spawnWave();

  function update(){
    // player
    if(keys['ArrowLeft']) player.x -= player.speed;
    if(keys['ArrowRight']) player.x += player.speed;
    if(keys[' '] || keys['Spacebar']) fire();
    player.x = Math.max(10, Math.min(W-10-player.w, player.x));
    if(player.cooldown>0) player.cooldown--;

    // bullets
    for(const b of bullets){ b.y += b.vy; }
    for(let i=bullets.length-1;i>=0;i--){
      if(bullets[i].y < -20) bullets.splice(i,1);
    }

    // enemies
    for(const e of enemies){
      e.x += e.vx;
      e.y += e.vy*Math.sin(Date.now()/500 + e.x);
      if(e.x<40 || e.x>W-40) e.vx *= -1;
      // occasional enemy bullet
      if(Math.random()<0.003){
        enemyBullets.push({x:e.x-2, y:e.y+12, w:4, h:8, vy:4});
      }
    }

    // enemy bullets
    for(const eb of enemyBullets){ eb.y += eb.vy; }
    for(let i=enemyBullets.length-1;i>=0;i--){
      if(enemyBullets[i].y > H+20) enemyBullets.splice(i,1);
    }

    // collisions: bullets vs enemies
    for(let i=enemies.length-1;i>=0;i--){
      const e = enemies[i];
      for(let j=bullets.length-1;j>=0;j--){
        const b = bullets[j];
        if(rect({x:b.x,y:b.y,w:b.w,h:b.h},{x:e.x-18,y:e.y-12,w:e.w,h:e.h})){
          bullets.splice(j,1);
          // check if correct
          if(e.answer === correctAnswer){
            score += 100;
            scoreEl.textContent = 'Score: ' + score;
            enemies.splice(i,1);
            // next wave
            if(enemies.length===0){
              wave++;
              spawnWave();
            }
          } else {
            // penalty
            score = Math.max(0, score-50);
            scoreEl.textContent = 'Score: ' + score;
            // remove the wrong enemy to avoid clutter
            enemies.splice(i,1);
          }
          break;
        }
      }
    }

    // collisions: enemy bullets vs player
    for(let i=enemyBullets.length-1;i>=0;i--){
      const eb = enemyBullets[i];
      if(rect({x:eb.x,y:eb.y,w:eb.w,h:eb.h},{x:player.x,y:player.y,w:player.w,h:player.h})){
        enemyBullets.splice(i,1);
        lives--;
        livesEl.textContent = 'Lives: ' + lives;
        if(lives<=0){
          finalScore.textContent = 'Final Score: ' + score;
          overModal.classList.remove('hidden');
          cancelAnimationFrame(loopId);
          return;
        }
      }
    }
  }

  function draw(){
    ctx.clearRect(0,0,W,H);
    // starfield
    ctx.fillStyle = '#0a0f22';
    ctx.fillRect(0,0,W,H);
    // stars
    for(let i=0;i<120;i++){
      const x = (i*47 + Date.now()/50) % W;
      const y = (i*23 + (Date.now()/25)%H) % H;
      ctx.fillStyle = i%3? '#233' : '#445';
      ctx.fillRect(x, y, 2, 2);
    }
    // player
    drawShip(player.x+player.w/2, player.y+player.h/2, '#5eead4');
    // bullets
    ctx.fillStyle = '#fff';
    for(const b of bullets){ ctx.fillRect(b.x, b.y, b.w, b.h); }
    // enemies
    for(const e of enemies){
      drawEnemy(e);
      // draw answer text
      ctx.fillStyle = '#cbd5ff';
      ctx.font = '12px monospace';
      const text = e.answer.length>64 ? e.answer.slice(0,61)+'…' : e.answer;
      ctx.textAlign = 'center';
      ctx.fillText(text, e.x, e.y-18);
    }
  }

  let last=0, loopId=0;
  function loop(ts){
    const dt = ts-last; last = ts;
    update(); draw();
    loopId = requestAnimationFrame(loop);
  }
  livesEl.textContent = 'Lives: ' + lives;
  scoreEl.textContent = 'Score: ' + score;
  waveEl.textContent = 'Wave ' + wave;
  requestAnimationFrame(loop);
})();
