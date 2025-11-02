let directions = [];
let batteryImg;
let handImg;
let hungerbarImg;
let tamagochiImg;
let dojoImg;
let sleepbuttonImg;
let feedbuttonImg;
let appleImg;
let deadmessageImg;

let batteryCounter = 120000;
let Status = {
  neutral: 0,
  tired: 9,
  happy: 18,
  dead: 20,
  sleep: 19
};
let mystatus = Status.neutral;
let previousstatus = mystatus;

let currentFace = 0;
let happyUntil = 0;
let currentHungerBar = 5;

let batterytimer = 0;
let happytimer = 0;
let tiredtimer = 0;
let deadtimer = 0;
let hungertimer = 0;

let tiredupdatetime = 480 * 1000;
let deadupdatetime = 600 * 1000;
let hungerUpdateTime = 90 * 1000;

let hungerbarX = 170;
const MAX_HUNGER_BARS = 5;

const FEED_BTN = { x: 160, y: 280, w: 80, h: 80 };
const SLEEP_BTN = { x: 400, y: 280, w: 80, h: 80 };

let sleepBatteryTimer = 0;
const batteryRechargeTime = 30 * 1000;


let apples = [];
const APPLE_START_Y = 30;
const APPLE_FALL_SPEED = 220;
const PET_X = 280, PET_Y = 240, PET_W = 80, PET_H = 80;


let lastAppleDropAt = -Infinity;
const APPLE_COOLDOWN_MS = 1000;

function preload() {
  directions[0] = loadImage('neutral.png');
  directions[1] = loadImage('neutral up.png');
  directions[2] = loadImage('neutral down.png');

  directions[3] = loadImage('left.png');
  directions[4] = loadImage('upleft.png');
  directions[5] = loadImage('downleft.png');

  directions[6] = loadImage('right.png');
  directions[7] = loadImage('right up.png');
  directions[8] = loadImage('right down.png');

  directions[9] = loadImage('neutral tired.png');
  directions[10] = loadImage('neutral up tired.png');
  directions[11] = loadImage('neutral down tired.png');

  directions[12] = loadImage('left tired.png');
  directions[13] = loadImage('upleft tired.png');
  directions[14] = loadImage('downleft tired.png');

  directions[15] = loadImage('right tired.png');
  directions[16] = loadImage('right up tired.png');
  directions[17] = loadImage('right down tired.png');

  directions[18] = loadImage('happy.png');
  directions[19] = loadImage('sleep.png');
  directions[20] = loadImage('death.png');

  handImg = loadImage('hand.png');
  batteryImg = loadImage('batterysprite.png');
  hungerbarImg = loadImage('hungerbar.png');
  tamagochiImg = loadImage('tamagochi.png');
  dojoImg = loadImage('dojo pixelart.png');
  sleepbuttonImg = loadImage('sleepbutton.png');
  feedbuttonImg = loadImage('feedbutton.png');
  appleImg = loadImage('apple.png');

  deadmessageImg = loadImage('deadmessage.png');
}

function setup() {
  createCanvas(650, 550);
  frameRate(60);
  noCursor();
  textSize(30);
  textAlign(CENTER, CENTER);
}

function draw() {

  if (mystatus != Status.dead) {
    batterytimer += deltaTime;
    happytimer += deltaTime;

    if (mystatus !== Status.sleep) {
      tiredtimer += deltaTime;
      deadtimer += deltaTime;
      hungertimer += deltaTime;
    }
  }

  if (mystatus === Status.sleep) {
    sleepBatteryTimer += deltaTime;
    if (sleepBatteryTimer >= batteryRechargeTime) {
      sleepBatteryTimer = 0;
      batterytimer = max(0, batterytimer - batteryCounter);
    }
  }


  if (mystatus === Status.dead) {
    background(0, 0, 0, 140);

    image(dojoImg, 160, 100, 320, 250);
    image(tamagochiImg, -567, -347, 1890, 1000);
    image(directions[20], PET_X, PET_Y, PET_W, PET_H);
    image(deadmessageImg, 200, 120, 250, 120);
    image(handImg, mouseX - 25, mouseY - 20, 70, 70);
    return;
  }

  background(220);
  currentFace = 0;

  if (mystatus != Status.dead) {
    if (mystatus == Status.happy && happytimer > happyUntil) {
      mystatus = previousstatus;
    }

    if (tiredtimer >= tiredupdatetime && mystatus != Status.dead) {
      mystatus = Status.tired;
      tiredtimer = 0;
    }

    if (mystatus !== Status.sleep && deadtimer >= deadupdatetime) {
      mystatus = Status.dead;
      deadtimer = 0;
    }
  }


  if (mystatus == Status.neutral || mystatus == Status.tired) {
    currentFace = chooseDirectionByMouse(mouseX, mouseY);
  } else {
    currentFace = 0;
  }


  image(dojoImg, 160, 100, 320, 250);

  if (mystatus === Status.sleep) {
    image(directions[19], PET_X, PET_Y, PET_W, PET_H);
  } else {
    image(directions[mystatus + currentFace], PET_X, PET_Y, PET_W, PET_H);
  }

  image(feedbuttonImg, FEED_BTN.x, FEED_BTN.y, FEED_BTN.w, FEED_BTN.h);
  image(sleepbuttonImg, SLEEP_BTN.x, SLEEP_BTN.y, SLEEP_BTN.w, SLEEP_BTN.h);


  const batteryFrames = 6;
  let batteryFrame = Math.floor(batterytimer / batteryCounter);
  batteryFrame = constrain(batteryFrame, 0, batteryFrames - 1);

  if (mystatus === Status.sleep && batteryFrame === 0) {
    mystatus = Status.neutral;
    tiredtimer = 0;
  }

  const srcW = batteryImg.width;
  const srcH = batteryImg.height / batteryFrames;
  const srcY = batteryFrame * srcH;

  image(batteryImg, 400, 105, 60, 40, 0, srcY, srcW, srcH);


  if (mystatus !== Status.sleep && hungertimer >= hungerUpdateTime) {
    hungertimer = 0;
    if (currentHungerBar > 0) currentHungerBar -= 1;
    if (currentHungerBar === 0 && mystatus !== Status.dead) mystatus = Status.dead;
  }

  currentHungerBar = constrain(currentHungerBar, 0, MAX_HUNGER_BARS);
  for (let i = 0; i < currentHungerBar; i++) {
    image(hungerbarImg, hungerbarX + 16 * i, 110, 16, 17);
  }


  for (let i = apples.length - 1; i >= 0; i--) {
    const a = apples[i];
    a.y += (APPLE_FALL_SPEED * (deltaTime / 1000));
    image(appleImg, a.x - 35, a.y - 12, 64, 44);

    const hit =
      a.x >= PET_X && a.x <= PET_X + PET_W &&
      a.y >= PET_Y && a.y <= PET_Y + PET_H;

    if (hit) {
      if (mystatus !== Status.dead && mystatus !== Status.sleep && currentHungerBar < MAX_HUNGER_BARS) {
        currentHungerBar = min(MAX_HUNGER_BARS, currentHungerBar + 1);
        hungertimer = 0;
        previousstatus = (mystatus === Status.neutral || mystatus === Status.tired) ? mystatus : previousstatus;
        mystatus = Status.happy;
        happyUntil = happytimer + 900;
      }
      lastAppleDropAt = millis();
      apples.splice(i, 1);
      continue;
    }
    if (a.y > height + 40) apples.splice(i, 1);
  }


  image(tamagochiImg, -567, -347, 1890, 1000);
  image(handImg, mouseX - 25, mouseY - 20, 70, 70);
}

function mousePressed() {

  if (
    mouseX >= FEED_BTN.x && mouseX <= FEED_BTN.x + FEED_BTN.w &&
    mouseY >= FEED_BTN.y && mouseY <= FEED_BTN.y + FEED_BTN.h
  ) {
    const canSpawnOne =
      apples.length === 0 &&
      (millis() - lastAppleDropAt) >= APPLE_COOLDOWN_MS &&
      mystatus !== Status.dead &&
      mystatus !== Status.sleep &&
      currentHungerBar < MAX_HUNGER_BARS;

    if (canSpawnOne) {
      apples.push({ x: PET_X + PET_W / 2, y: APPLE_START_Y });
      lastAppleDropAt = millis();
    }
    return;
  }


  if (
    mouseX >= SLEEP_BTN.x && mouseX <= SLEEP_BTN.x + SLEEP_BTN.w &&
    mouseY >= SLEEP_BTN.y && mouseY <= SLEEP_BTN.y + SLEEP_BTN.h
  ) {
    if (mystatus === Status.tired) {
      mystatus = Status.sleep;
      sleepBatteryTimer = 0;
      deadtimer = 0;
    }
    return;
  }


  if (mystatus != Status.dead && mystatus != Status.sleep) {
    if (mouseX > 300 && mouseX < 330 && mouseY > 240 && mouseY < 260) {
      previousstatus = (mystatus == Status.neutral || mystatus == Status.tired) ? mystatus : previousstatus;
      mystatus = Status.happy;
      happyUntil = happytimer + 1500;
    }
  }
}

function chooseDirectionByMouse(mx, my) {
  if (mx < 300) {
    if (my < 250) return 4;
    if (my > 300) return 5;
    return 3;
  } else if (mx > 330) {
    if (my < 250) return 7;
    if (my > 300) return 8;
    return 6;
  } else {
    if (my < 250) return 1;
    if (my > 300) return 2;
    return 0;
  }
}
