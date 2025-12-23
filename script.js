// Simple Flappy-style game — compatible with older browsers (avoid ES6-only features)
(function(){
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var scoreEl = document.getElementById('score');
  var msgEl = document.getElementById('msg');
  var restartBtn = document.getElementById('restart');

  // logical size (we'll scale to fit width while preserving aspect)
  var W = 720, H = 480;
  canvas.width = W;
  canvas.height = H;

  var gravity = 0.6;
  var jump = -10;
  var pipes = [];
  var pipeGap = 140;
  var pipeW = 60;
  var pipeSpeed = 2.6;
  var frames = 0;
  var score = 0;
  var running = false;
  var gameOver = false;

  var bird = {
    x: 140,
    y: H/2,
    r: 16,
    vel: 0,
    draw: function(){
      // body
      ctx.fillStyle = '#ffde59';
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI*2);
      ctx.fill();
      // eye
      ctx.fillStyle = '#333';
      ctx.beginPath();
      ctx.arc(this.x+6, this.y-6, 4, 0, Math.PI*2);
      ctx.fill();
      // wing
      ctx.fillStyle = '#f0b92b';
      ctx.beginPath();
      ctx.ellipse(this.x-3, this.y+6, 12, 6, -0.6, 0, Math.PI*2);
      ctx.fill();
    }
  };

  function reset(){
    pipes = [];
    frames = 0;
    score = 0;
    bird.y = H/2;
    bird.vel = 0;
    running = false;
    gameOver = false;
    msgEl.innerText = 'Click or press Space to start';
    restartBtn.style.display = 'none';
    updateScore();
  }

  function startGame(){
    running = true;
    msgEl.innerText = '';
  }

  function spawnPipe(){
    var topH = 60 + Math.floor(Math.random()*(H - pipeGap - 120));
    pipes.push({x: W, top: topH, passed:false});
  }

  function updateScore(){
    scoreEl.innerText = 'Score: ' + score;
  }

  function loop(){
    // update
    if(running && !gameOver){
      frames++;
      bird.vel += gravity;
      bird.y += bird.vel;

      // spawn pipes
      if(frames % 90 === 0){
        spawnPipe();
      }

      // move pipes
      for(var i=pipes.length-1;i>=0;i--){
        var p = pipes[i];
        p.x -= pipeSpeed;
        // check pass
        if(!p.passed && p.x + pipeW < bird.x){
          p.passed = true;
          score++;
          updateScore();
        }
        // remove offscreen
        if(p.x + pipeW < -50){
          pipes.splice(i,1);
        }
      }

      // collision with ground or ceiling
      if(bird.y + bird.r > H || bird.y - bird.r < 0){
        gameOver = true;
        running = false;
        msgEl.innerText = 'Game Over — Click Restart';
        restartBtn.style.display = 'inline-block';
      }

      // collisions with pipes
      for(var j=0;j<pipes.length;j++){
        var pp = pipes[j];
        var pipeTopBottomY = pp.top + pipeGap;
        // check if bird x overlaps pipe x range
        if(bird.x + bird.r > pp.x && bird.x - bird.r < pp.x + pipeW){
          if(bird.y - bird.r < pp.top || bird.y + bird.r > pipeTopBottomY){
            gameOver = true;
            running = false;
            msgEl.innerText = 'Game Over — Click Restart';
            restartBtn.style.display = 'inline-block';
          }
        }
      }
    }

    // draw
    // clear
    ctx.clearRect(0,0,W,H);
    // background (sky gradient drawn via canvas)
    var grad = ctx.createLinearGradient(0,0,0,H);
    grad.addColorStop(0,'#70c5ce');
    grad.addColorStop(1,'#bde');
    ctx.fillStyle = grad;
    ctx.fillRect(0,0,W,H);

    // draw ground
    ctx.fillStyle = '#8cd16f';
    ctx.fillRect(0,H-80,W,80);

    // draw pipes
    for(var k=0;k<pipes.length;k++){
      var pp = pipes[k];
      ctx.fillStyle = '#38755b';
      // top pipe
      ctx.fillRect(pp.x, 0, pipeW, pp.top);
      // bottom pipe
      ctx.fillRect(pp.x, pp.top + pipeGap, pipeW, H - (pp.top + pipeGap) - 80);
      // pipe caps
      ctx.fillStyle = '#2b5a46';
      ctx.fillRect(pp.x - 4, pp.top - 8, pipeW + 8, 8); // top cap
      ctx.fillRect(pp.x - 4, pp.top + pipeGap, pipeW + 8, 8); // bottom cap
    }

    // draw bird
    bird.draw();

    // HUD message already in DOM

    window.requestAnimationFrame(loop);
  }

  // input handlers
  function flap(){
    if(gameOver) return;
    bird.vel = jump;
    if(!running){
      startGame();
    }
  }

  document.addEventListener('keydown', function(e){
    if(e.key === ' ' || e.key === 'Spacebar' || e.keyCode === 32){
      e.preventDefault();
      flap();
    }
    if(e.key === 'Enter' && gameOver){
      reset();
    }
  });

  document.addEventListener('click', function(e){
    // ignore clicks on restart button
    flap();
  });

  canvas.addEventListener('touchstart', function(e){
    e.preventDefault();
    flap();
  });

  restartBtn.addEventListener('click', function(){
    reset();
  });

  // resize canvas to fit container width while keeping aspect
  function fitCanvas(){
    var containerWidth = canvas.parentElement.clientWidth;
    var scale = containerWidth / W;
    canvas.style.width = (W * scale) + 'px';
    canvas.style.height = (H * scale) + 'px';
  }
  window.addEventListener('resize', fitCanvas);

  // initial spawn to make it playable
  reset();
  fitCanvas();
  window.requestAnimationFrame(loop);
})();
