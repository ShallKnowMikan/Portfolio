const canvas = document.getElementById("paper");
const ctx = canvas.getContext("2d");

ctx.fillStyle = "white";
ctx.strokeStyle = "white";

loadImageData();

class Particle {
  constructor(effect) {
    this.effect = effect;
    this.x = Math.floor(Math.random() * effect.width);
    this.y = Math.floor(Math.random() * effect.height);
    this.speedX = 0;
    this.speedY = 0;

    this.speedModifier = Math.floor(Math.random() * 2 + 1);

    this.history = [{ x: this.x, y: this.y }];
    this.maxLen = Math.floor(Math.random() * 60 + 20);
    this.timer = this.maxLen * 2;
    this.angle = 0;
    this.newAngle = 0;
    this.angleCorrector = Math.random() * 0.5 + 0.1;

    this.red = 0;
    this.green = 0;
    this.blue = 0;

    this.color = "rgb(" + this.red + "," + this.green + "," + this.blue + ")";
  }
  draw(ctx) {
    ctx.fillRect(this.x, this.y, 0.1, 0.1);
    ctx.beginPath();
    ctx.moveTo(this.history[0].x, this.history[0].y);
    for (let i = 0; i < this.history.length; i++) {
      ctx.lineTo(this.history[i].x, this.history[i].y);
    }
    ctx.strokeStyle = this.color;
    ctx.stroke();
  }

  update() {
    this.timer--;
    if (this.timer >= 1) {
      let x = Math.floor(this.x / this.effect.cellSize);
      let y = Math.floor(this.y / this.effect.cellSize);
      let index = y * this.effect.cols + x;

      const flowfieldIndex = this.effect.flowfield[index];

      if (flowfieldIndex) {
        // motion
        this.newAngle = flowfieldIndex.colorAngle;
        if (this.angle > this.newAngle) {
          this.angle -= this.angleCorrector;
        } else if (this.angle < this.newAngle) {
          this.angle += this.angleCorrector;
        } else {
          this.angle = this.newAngle;
        }
        // color
        if (flowfieldIndex.alpha > 0) {
          this.red === flowfieldIndex.red
            ? this.red
            : (this.red += (flowfieldIndex.red - this.red) * 0.1);
          this.green === flowfieldIndex.green
            ? this.green
            : (this.green += (flowfieldIndex.green - this.green) * 0.1);
          this.blue === flowfieldIndex.blue
            ? this.blue
            : (this.blue += (flowfieldIndex.blue - this.blue) * 0.1);
          this.color =
            "rgb(" + this.red + "," + this.green + "," + this.blue + ")";
        }
      }

      this.speedX = Math.cos(this.angle) * this.speedModifier;
      this.speedY = Math.sin(this.angle) * this.speedModifier;

      this.x += this.speedX;
      this.y += this.speedY;

      this.history.push({ x: this.x, y: this.y });
      if (this.history.length > this.maxLen) {
        this.history.shift();
      }
      return;
    }
    if (this.history.length > 1) {
      this.history.shift();
    } else {
      this.reset();
    }
  }

  reset() {
    let attempts = 0;
    let resetSuccess = false;

    while (attempts < 20 && !resetSuccess) {
      attempts++;
      let testIndex = Math.floor(Math.random() * this.effect.flowfield.length);

      if (this.effect.flowfield[testIndex].alpha > 0) {
        this.x = this.effect.flowfield[testIndex].x;
        this.y = this.effect.flowfield[testIndex].y;

        resetSuccess = true;
      }
    }

    if (!resetSuccess) {
      this.x = Math.random() * this.width;
      this.y = Math.random() * this.height;
    }

    this.speedModifier = Math.floor(Math.random() * 2 + 1);
    this.timer = this.maxLen * 2;
    this.history = [{ x: this.x, y: this.y }];
  }
}

class Effect {
  constructor(canvas, context) {
    this.width = canvas.width;
    this.height = canvas.height;
    this.context = context;
    this.particles = [];
    this.particlesNumber = 3000;
    this.cellSize = 1;
    this.curve = 5;
    this.zoom = 0.07;
    this.rows;
    this.cols;
    this.flowfield = [];
    this.image = document.getElementById("star");
    this.image.src = imageData;
    this.init();
  }
  drawFlowFieldImage() {
    let imageSize = this.width * 1;
    this.context.drawImage(this.image, 0, 0, this.width, this.height);
  }
  drawText() {
    // With stretch
    this.context.font = "Bold 200px Monospace";
    this.context.textAlign = "center";
    this.context.textBaseline = "middle";
    const gradient = this.context.createRadialGradient(
      this.width * 0.5,
      this.height * 0.5,
      10,
      this.width * 0.5,
      this.height * 0.5,
      this.width,
    );

    gradient.addColorStop(0.2, "rgb(0,0,255)");
    gradient.addColorStop(0.4, "rgb(200,255,0)");
    gradient.addColorStop(0.6, "rgb(150,255,255)");
    gradient.addColorStop(0.8, "rgb(255,255,150)");
    this.context.fillStyle = gradient;
    this.context.fillText("Mikan", this.width * 0.5, this.height * 0.5);
  }
  init() {
    let goodWidth = this.width % this.cellSize == 0;
    let goodHeight = this.height % this.cellSize == 0;
    if (!goodWidth) {
      const remainder = this.width % this.cellSize;
      this.width -= remainder;
    }
    if (!goodHeight) {
      const remainder = this.height % this.cellSize;
      this.height -= remainder;
    }

    this.rows = Math.floor(this.height / this.cellSize);
    this.cols = Math.floor(this.width / this.cellSize);
    this.flowfield = [];

    this.drawFlowFieldImage();

    const pixels = this.context.getImageData(
      0,
      0,
      this.width,
      this.height,
    ).data;

    for (let y = 0; y < this.height; y += this.cellSize) {
      for (let x = 0; x < this.width; x += this.cellSize) {
        const index = (y * this.width + x) * 4;
        const red = pixels[index];
        const green = pixels[index + 1];
        const blue = pixels[index + 2];
        const alpha = pixels[index + 3];

        const grayscale = (red + green + blue) / 3;
        const colorAngle = ((grayscale / 255) * 6.28).toFixed(2);

        this.flowfield.push({
          x: x,
          y: y,
          red: red,
          green: green,
          blue: blue,
          colorAngle: colorAngle,
          alpha: alpha,
        });
      }
    }

    for (let i = 0; i < this.particlesNumber; i++) {
      this.particles.push(new Particle(this));
    }

    this.particles.forEach((particle) => particle.reset());
  }
  render() {
    // this.drawText();
    this.particles.forEach((particle) => {
      particle.draw(this.context);
      particle.update();
    });
    // this.drawFlowFieldImage();
  }
}

let effect = new Effect(canvas, ctx);
effect.render();

window.addEventListener("resize", () => {
  loadImageData();
  effect = new Effect(canvas, ctx);
});

function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  effect.render();
  requestAnimationFrame(animate);
}
animate();

function loadImageData() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  if (window.innerWidth > 1400) {
    imageData = window.av0;
  } else if (window.innerWidth > 1200) {
    imageData = window.av1;
  } else if (window.innerWidth > 730) {
    imageData = window.av2;
  } else if (window.innerWidth < 730) {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight * 0.5;
    imageData = window.av0;
  }
}
