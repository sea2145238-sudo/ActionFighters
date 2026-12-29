
const playerSpritesheet = new Image();
playerSpritesheet.src = "./sprites/knight.png";

const playerSpritesheetFlipped = new Image();
playerSpritesheetFlipped.src = "./sprites/knightCopy.png";

const playerSpritesheet2 = new Image();
playerSpritesheet2.src = "./sprites/knight2.png";

const playerSpritesheetFlipped2 = new Image();
playerSpritesheetFlipped2.src = "./sprites/knightCopy2.png";

const TILE1 = new Image();
TILE1.src = "./sprites/TILEFORGAME.png";

const BoostSymbol = new Image();
BoostSymbol.src = "./sprites/TILEFORGAME2.png";


// ========================================
// CANVAS
// ========================================

const spriteWidth = 64;
const spriteHeight = 60.5;

const canvas = document.getElementById("canvas");
canvas.height = 1472;
canvas.width = 2240;

const ctx = canvas.getContext("2d");


// ========================================
// GAME SETTINGS
// ========================================

let JUMP_SPEED = 22;
let GRAVITY = 1;
let FrameMax = 11;

let currentFramePlayer1 = 0;
let currentFramePlayer2 = 0;

const COLLISION_MARGIN = 18;


// ========================================
// LOCAL STORAGE
// ========================================

const dmgMod1 = Number(localStorage.getItem("dmgMod1") || 1);
const dmgMod2 = Number(localStorage.getItem("dmgMod2") || 1);

let speed1 = Number(localStorage.getItem("speed1") || 7.5);
let speed2 = Number(localStorage.getItem("speed2") || 7.5);

let HPtotal1 = Number(localStorage.getItem("HPtotal1") || 100);
let HPtotal2 = Number(localStorage.getItem("HPtotal2") || 100);

let dmg1 = Number(localStorage.getItem("dmg1") || 10);
let dmg2 = Number(localStorage.getItem("dmg2") || 5);

const rng1 = Number(localStorage.getItem("rng1") || 100);
const rng2 = Number(localStorage.getItem("rng2") || 150);

const knb1 = Number(localStorage.getItem("knb1") || 100);
const knb2 = Number(localStorage.getItem("knb2") || 50);

const stageChoice = Number(localStorage.getItem("stage") || 0);
const killsToWin = Number(localStorage.getItem("lives") || 0);

let killsPlayer1 = 0;
let killsPlayer2 = 0;
let BOOST1POWERUP = "";
let BOOST2POWERUP = "";
// ========================================
// PLAYERS
// ========================================

const player1 = {
    x: 100,
    y: 400,
    height: 64,
    width: 64,
    vy: 0,
    isJumping: false,
    lookingRight: true,
    winCondition: false,
};

const player2 = {
    x: 500,
    y: 400,
    height: 64,
    width: 64,
    vy: 0,
    isJumping: false,
    lookingRight: true,
    winCondition: false,
};


// ========================================
// PLATFORMS
// ========================================

const ground = {
    x: 64,
    y: 576,
    height: 32,
    width: 32 * 29
};

const plat1 = {
    x: 0,
    y: 1440,
    height: 32,
    width: 32 * 70
};

const plat3 = {
    x: 0,
    y: 0,
    height: 32,
    width: 32 * 69
};

const plat2 = {
    x: 0,
    y: 32,
    height: 32 * 44,
    width: 32
};
const plat4 = {
    x: 2240-32,
    y: 32,
    height: 32 * 44,
    width: 32
};



let Array_1 = [ground, plat1, plat2, plat3,plat4];


// ========================================
// PLAYER POSITIONS
// ========================================

let currentplayer1X = Number(player1.x);
let currentplayer1Y = Number(player1.y);

let currentplayer2X = Number(player2.x);
let currentplayer2Y = Number(player2.y);

let previousPlayer1X = currentplayer1X;
let previousPlayer1Y = currentplayer1Y;

let previousPlayer2X = currentplayer2X;
let previousPlayer2Y = currentplayer2Y;

let HP1 = HPtotal1;
let HP2 = HPtotal2;

// ========================================
// RANDOM POWER-UP GENERATOR
// ========================================
function getBoost1PowerUp() {
    const Percentile = Math.floor(Math.random() * 100);

    if (Percentile < 50) {
        BOOST1POWERUP = "HPUP";
    } else if (Percentile < 55) {
        BOOST1POWERUP = "MAXHPUP";
    } else if (Percentile < 75) {
        BOOST1POWERUP = "ATKUP";
    } else if (Percentile < 80) {
        BOOST1POWERUP = "MAXATKUP";
    } else if (Percentile < 95) {
        BOOST1POWERUP = "SPDUP";
    } else {
        BOOST1POWERUP = "MAXSPDUP";
    }

    return BOOST1POWERUP;
}
// ========================================
// APPLY POWER-UP
// ========================================
function applyPowerUp(playerNumber, powerUp) {

    const isPlayer1 = playerNumber === 1;

    switch (powerUp) {

        case "HPUP":
            if (isPlayer1) {
                HPtotal1 += 5;
                HP1 += 5;
            } else {
                HPtotal2 += 5;
                HP2 += 5;
            }
            break;

        case "MAXHPUP":
            if (isPlayer1) {
                HPtotal1 += 15;
                HP1 += 15;
            } else {
                HPtotal2 += 15;
                HP2 += 15;
            }
            break;

        case "ATKUP":
            if (isPlayer1) {
                dmg1 += 3;
            } else {
                dmg2 += 3;
            }
            break;

        case "MAXATKUP":
            if (isPlayer1) {
                dmg1 += 9;
            } else {
                dmg2 += 9;
            }
            break;

        case "SPDUP":
            if (isPlayer1) {
                speed1 += 1;
            } else {
                speed2 += 1;
            }
            break;

        case "MAXSPDUP":
            if (isPlayer1) {
                speed1 += 3;
            } else {
                speed2 += 3;
            }
            break;
    }

    console.log(
        `Player ${playerNumber} collected ${powerUp}`
    );
}
// ========================================
// BOOST POSITION
// ========================================

function randomBoostPosition() {
    return {
        x: (Math.floor(Math.random() * 66) + 2) * 32,
        y: (Math.floor(Math.random() * 42) + 2) * 32
    };
}

let initialBoost = randomBoostPosition();

let BoostBox1x = initialBoost.x;
let BoostBox1y = initialBoost.y;
// ========================================
// BOOST BOX RESPAWN
// ========================================
function respawnBoostBox() {

    const position = randomBoostPosition();

    BoostBox1x = position.x;
    BoostBox1y = position.y;

    // Assign a new random power-up.
    getBoost1PowerUp();
}

// ========================================
// DRAWING FUNCTIONS
// ========================================

function drawPlayer1() {

    const sprite = player1.lookingRight
        ? playerSpritesheet
        : playerSpritesheetFlipped;

    if (sprite.complete && sprite.naturalWidth > 0) {
        ctx.drawImage(
            sprite,
            currentFramePlayer1 * spriteWidth + 8,
            8,
            spriteWidth - 16,
            spriteHeight - 16,
            currentplayer1X,
            currentplayer1Y,
            player1.width,
            player1.height
        );
    }

    ctx.font = "bold 18px monospace";
    ctx.fillStyle = "black";

    ctx.fillText(
        `Player 1 Kills:${killsPlayer1}`,
        currentplayer1X - 32,
        currentplayer1Y - 32
    );

    ctx.fillRect(
        currentplayer1X - 30,
        currentplayer1Y - 30,
        100,
        20
    );

    if (HP1 * dmgMod1 > 50) {
        ctx.fillStyle = "green";
    } else if (HP1 * dmgMod1 > 25) {
        ctx.fillStyle = "yellow";
    } else {
        ctx.fillStyle = "#ff0000";
    }

    ctx.fillRect(
        currentplayer1X - 30,
        currentplayer1Y - 30,
        Math.max(0, HP1 * dmgMod1),
        20
    );
}


function drawPlayer2() {

    const sprite = player2.lookingRight
        ? playerSpritesheet2
        : playerSpritesheetFlipped2;

    if (sprite.complete && sprite.naturalWidth > 0) {
        ctx.drawImage(
            sprite,
            currentFramePlayer2 * spriteWidth + 8,
            8,
            spriteWidth - 16,
            spriteHeight - 16,
            currentplayer2X,
            currentplayer2Y,
            player2.width,
            player2.height
        );
    }

    ctx.font = "bold 18px monospace";
    ctx.fillStyle = "black";

    ctx.fillText(
        `Player 2 Kills:${killsPlayer2}`,
        currentplayer2X - 32,
        currentplayer2Y - 32
    );

    ctx.fillRect(
        currentplayer2X - 30,
        currentplayer2Y - 30,
        100,
        20
    );

    if (HP2 * dmgMod2 > 50) {
        ctx.fillStyle = "green";
    } else if (HP2 * dmgMod2 > 25) {
        ctx.fillStyle = "yellow";
    } else {
        ctx.fillStyle = "#ff0000";
    }

    ctx.fillRect(
        currentplayer2X - 30,
        currentplayer2Y - 30,
        Math.max(0, HP2 * dmgMod2),
        20
    );
}


function drawBackground() {
    ctx.fillStyle = "#67bae0";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}


function drawGround() {

    const pattern = ctx.createPattern(TILE1, "repeat");

    ctx.fillStyle = pattern || "#555555";

    for (let rect of Array_1) {
        ctx.fillRect(
            rect.x,
            rect.y,
            rect.width,
            rect.height
        );
    }
}


function drawBoost() {

    const pattern = ctx.createPattern(BoostSymbol, "repeat");

    ctx.fillStyle = pattern || "#ffcc00";

    ctx.fillRect(
        BoostBox1x,
        BoostBox1y,
        32,
        32
    );
}


// ========================================
// HORIZONTAL COLLISION SYSTEM
// ========================================

// Handles movement for BOTH players.
// Checks whether a wall lies between the
// current position and destination.

function movePlayerX(playerNumber, movement) {

    const player = playerNumber === 1 ? player1 : player2;

    const x = playerNumber === 1
        ? currentplayer1X
        : currentplayer2X;

    const y = playerNumber === 1
        ? currentplayer1Y
        : currentplayer2Y;

    let newX = x + movement;

    const margin = COLLISION_MARGIN;

    for (let rect of Array_1) {

        const verticalOverlap =
            y < rect.y + rect.height &&
            y + player.height > rect.y;

        if (!verticalOverlap) {
            continue;
        }

        // Moving right
        if (movement > 0) {

            const currentRight =
                x + player.width - margin;

            const nextRight =
                newX + player.width - margin;

            if (
                currentRight <= rect.x &&
                nextRight > rect.x
            ) {
                newX = Math.min(
                    newX,
                    rect.x - player.width + margin
                );
            }
        }

        // Moving left
        if (movement < 0) {

            const currentLeft = x + margin;
            const nextLeft = newX + margin;

            const wallRight =
                rect.x + rect.width;

            if (
                currentLeft >= wallRight &&
                nextLeft < wallRight
            ) {
                newX = Math.max(
                    newX,
                    wallRight - margin
                );
            }
        }
    }

    if (playerNumber === 1) {
        currentplayer1X = newX;
    } else {
        currentplayer2X = newX;
    }
}


// ========================================
// VERTICAL COLLISION SYSTEM
// ========================================

// Uses the previous and next vertical
// positions to prevent falling or jumping
// through platforms.

function movePlayerY(playerNumber) {

    const player = playerNumber === 1 ? player1 : player2;

    let x = playerNumber === 1
        ? currentplayer1X
        : currentplayer2X;

    let y = playerNumber === 1
        ? currentplayer1Y
        : currentplayer2Y;

    const oldY = y;

    // Apply gravity before moving.
    player.vy += GRAVITY;

    let newY = y + player.vy;

    let landed = false;

    for (let rect of Array_1) {

        const horizontalOverlap =
            x + COLLISION_MARGIN < rect.x + rect.width &&
            x + player.width - COLLISION_MARGIN > rect.x;

        if (!horizontalOverlap) {
            continue;
        }

        // Falling onto a platform
        if (player.vy >= 0) {

            const oldBottom = oldY + player.height;
            const newBottom = newY + player.height;

            if (
                oldBottom <= rect.y &&
                newBottom >= rect.y
            ) {
                newY = Math.min(
                    newY,
                    rect.y - player.height
                );

                player.vy = 0;
                landed = true;
            }
        }

        // Jumping into a ceiling
        else {

            const ceilingBottom =
                rect.y + rect.height;

            if (
                oldY >= ceilingBottom &&
                newY <= ceilingBottom
            ) {
                newY = Math.max(
                    newY,
                    ceilingBottom
                );

                player.vy = 0;
            }
        }
    }

    if (landed) {
        player.isJumping = false;
    }

    if (playerNumber === 1) {
        previousPlayer1Y = oldY;
        currentplayer1Y = newY;
    } else {
        previousPlayer2Y = oldY;
        currentplayer2Y = newY;
    }
}


// ========================================
// PLAYER RESET
// ========================================

function resetPlayer(playerNumber) {

    if (playerNumber === 1) {

        currentplayer1X = player1.x;
        currentplayer1Y = player1.y;

        previousPlayer1X = currentplayer1X;
        previousPlayer1Y = currentplayer1Y;

        player1.vy = 0;
        player1.isJumping = false;

    } else {

        currentplayer2X = player2.x;
        currentplayer2Y = player2.y;

        previousPlayer2X = currentplayer2X;
        previousPlayer2Y = currentplayer2Y;

        player2.vy = 0;
        player2.isJumping = false;
    }
}


// ========================================
// KEYBOARD INPUT
// ========================================

const keyState = {};

window.addEventListener("keydown", (e) => {

    const gameKeys = [
        "w", "a", "d",
        "ArrowUp", "ArrowLeft", "ArrowRight",
        " ", "t", "r", "l"
    ];

    if (gameKeys.includes(e.key)) {
        e.preventDefault();
    }

    const wasPressed = keyState[e.key] === true;

    keyState[e.key] = true;

    // Horizontal movement is handled
    // inside gameLoop(), not here.

    // PLAYER 2 JUMP
    if (
        e.key === "w" &&
        !wasPressed &&
        !player2.isJumping
    ) {
        player2.vy = -JUMP_SPEED;
        player2.isJumping = true;
    }

    // PLAYER 1 JUMP
    if (
        e.key === "ArrowUp" &&
        !wasPressed &&
        !player1.isJumping
    ) {
        player1.vy = -JUMP_SPEED;
        player1.isJumping = true;
    }

    // RESET BOTH PLAYERS
    if (e.key === "r" && !wasPressed) {

        resetPlayer(1);
        resetPlayer(2);
    }

    // MOVE BOOST
    if (e.key === "l" && !wasPressed) {

        const position = randomBoostPosition();

        BoostBox1x = position.x;
        BoostBox1y = position.y;
    }

    // ATTACK DISTANCE
    const dx = currentplayer1X - currentplayer2X;
    const dy = currentplayer1Y - currentplayer2Y;

    const dist = Math.hypot(dx, dy);

    // PLAYER 2 ATTACKS PLAYER 1
    if (
        e.key === "t" &&
        !wasPressed &&
        dist < rng2
    ) {

        HP1 -= dmg2;

        console.log(
            `Player 1 took ${dmg2} dmg. Remaining HP is ${HP1}.`
        );

        if (currentplayer2X < currentplayer1X) {
            movePlayerX(1, knb2);
        } else {
            movePlayerX(1, -knb2);
        }

        currentplayer1Y -= knb2 / 4;
    }

    // PLAYER 1 ATTACKS PLAYER 2
    if (
        e.key === " " &&
        !wasPressed &&
        dist < rng1
    ) {

        HP2 -= dmg1;

        console.log(
            `Player 2 took ${dmg1} dmg. Remaining HP is ${HP2}.`
        );

        if (currentplayer2X > currentplayer1X) {
            movePlayerX(2, knb1);
        } else {
            movePlayerX(2, -knb1);
        }

        currentplayer2Y -= knb1 / 4;
    }
});


window.addEventListener("keyup", (e) => {
    keyState[e.key] = false;
});

window.addEventListener("blur", () => {
    for (const key in keyState) {
        keyState[key] = false;
    }
});


// ========================================
// CONTINUOUS MOVEMENT
// ========================================

// Both players now use movePlayerX().
// No separate requestAnimationFrame loops.

function continousMovementPlayer1() {

    if (keyState["ArrowRight"] && !keyState["ArrowLeft"]) {

        movePlayerX(1, speed1);

        player1.lookingRight = true;

        animateplayer1();
    }

    if (keyState["ArrowLeft"] && !keyState["ArrowRight"]) {

        movePlayerX(1, -speed1);

        player1.lookingRight = false;

        animateplayer1();
    }
}


function continousMovementPlayer2() {

    if (keyState["d"] && !keyState["a"]) {

        movePlayerX(2, speed2);

        player2.lookingRight = true;

        animateplayer2();
    }

    if (keyState["a"] && !keyState["d"]) {

        movePlayerX(2, -speed2);

        player2.lookingRight = false;

        animateplayer2();
    }
}


// ========================================
// ANIMATION
// ========================================

function animateplayer1() {

    currentFramePlayer1 =
        (currentFramePlayer1 + 1) % FrameMax;
}


function animateplayer2() {

    currentFramePlayer2 =
        (currentFramePlayer2 + 1) % FrameMax;
}


//Boost collision
function detectCollisionBoostIntoGround() {

    for (let rect of Array_1) {

        const overlaps =
            BoostBox1x < rect.x + rect.width &&
            BoostBox1x + 32 > rect.x &&
            BoostBox1y < rect.y + rect.height &&
            BoostBox1y + 32 > rect.y;

        if (overlaps) {

            const position = randomBoostPosition();

            BoostBox1x = position.x;
            BoostBox1y = position.y;

            break;
        }
    }
}


// ========================================
// BOOST COLLISION - PLAYER 1
// ========================================
function detectCollisionBoostIntoPlayer1() {

    if (
        currentplayer1X + COLLISION_MARGIN < BoostBox1x + 32 &&
        currentplayer1X + player1.width - COLLISION_MARGIN > BoostBox1x &&
        currentplayer1Y < BoostBox1y + 32 &&
        currentplayer1Y + player1.height > BoostBox1y
    ) {

        applyPowerUp(1, BOOST1POWERUP);

        respawnBoostBox();
    }
}

// ========================================
// BOOST COLLISION - PLAYER 2
// ========================================
function detectCollisionBoostIntoPlayer2() {

    if (
        currentplayer2X + COLLISION_MARGIN < BoostBox1x + 32 &&
        currentplayer2X + player2.width - COLLISION_MARGIN > BoostBox1x &&
        currentplayer2Y < BoostBox1y + 32 &&
        currentplayer2Y + player2.height > BoostBox1y
    ) {

        applyPowerUp(2, BOOST1POWERUP);

        respawnBoostBox();
    }
}

// ========================================
// DEATH DETECTION
// ========================================

function detectKill() {

    if (HP1 <= 0) {

        resetPlayer(1);
        killsPlayer2++;
        console.log(
            `Player 2 kills: ${killsPlayer2}`
        );
        HP1 = HPtotal1;
    }

    if (HP2 <= 0) {

        resetPlayer(2);

        killsPlayer1++;

        console.log(
            `Player 1 kills: ${killsPlayer1}`
        );

        HP2 = HPtotal2;
    }
}

// ========================================
// PLAYER HUD
// ========================================
function drawPlayerHUD(playerNumber) {
    const isPlayer1 = playerNumber === 1;

    const hp = isPlayer1 ? HP1 : HP2;
    const maxHP = isPlayer1 ? HPtotal1 : HPtotal2;
    const kills = isPlayer1 ? killsPlayer1 : killsPlayer2;
    const damage = isPlayer1 ? dmg1 : dmg2;
    const speed = isPlayer1 ? speed1 : speed2;
    const range = isPlayer1 ? rng1 : rng2;
    const knockback = isPlayer1 ? knb1 : knb2;

    const hudWidth = 260;
    const hudHeight = 230;
    const margin = 20;

    // Position HUD in the appropriate corner.
    const x = isPlayer1
        ? margin
        : canvas.width - hudWidth - margin;

    const y = margin;

    ctx.save();

    // HUD background.
    ctx.fillStyle = "rgba(0, 0, 0, 0.75)";
    ctx.fillRect(x, y, hudWidth, hudHeight);

    // HUD border.
    ctx.strokeStyle = isPlayer1 ? "#3498db" : "#e74c3c";
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, hudWidth, hudHeight);

    // Player name.
    ctx.fillStyle = "white";
    ctx.font = "bold 24px monospace";
    ctx.fillText(
        isPlayer1 ? "PLAYER 1" : "PLAYER 2",
        x + 15,
        y + 32
    );

    // Health bar background.
    ctx.fillStyle = "#444";
    ctx.fillRect(x + 15, y + 48, 230, 22);

    // Health bar fill.
    const hpPercent = maxHP > 0
        ? Math.max(0, Math.min(1, hp / maxHP))
        : 0;

    ctx.fillStyle = hpPercent > 0.5
        ? "#2ecc71"
        : hpPercent > 0.25
            ? "#f1c40f"
            : "#e74c3c";

    ctx.fillRect(
        x + 15,
        y + 48,
        230 * hpPercent,
        22
    );

    // Health text.
    ctx.fillStyle = "white";
    ctx.font = "bold 16px monospace";
    ctx.fillText(
        `HP: ${Math.max(0, hp)} / ${maxHP}`,
        x + 25,
        y + 65
    );

    // Player statistics.
    ctx.font = "18px monospace";

    const stats = [
        `Kills: ${kills}`,
        `Damage: ${damage}`,
        `Speed: ${speed}`,
        `Range: ${range}`,
        `Knockback: ${knockback}`
    ];

    stats.forEach((stat, index) => {
        ctx.fillText(
            stat,
            x + 15,
            y + 100 + index * 25
        );
    });

    ctx.restore();
}
// ========================================
// MAIN GAME LOOP
// ========================================

// ========================================
// SPLIT-SCREEN CAMERA SETTINGS
// ========================================
const CAMERA_ZOOM = 2;
const VIEW_WIDTH = canvas.width / 2;
const VIEW_HEIGHT = canvas.height;

// Render the game world through one player's camera.
function renderCamera(playerNumber, viewportX) {
    const playerX = playerNumber === 1
        ? currentplayer1X
        : currentplayer2X;

    const playerY = playerNumber === 1
        ? currentplayer1Y
        : currentplayer2Y;

    const player = playerNumber === 1
        ? player1
        : player2;

    // Center the camera on the player's midpoint.
    const centerX = playerX + player.width / 2;
    const centerY = playerY + player.height / 2;

    ctx.save();

    // Restrict drawing to this player's half.
    ctx.beginPath();
    ctx.rect(viewportX, 0, VIEW_WIDTH, VIEW_HEIGHT);
    ctx.clip();

    // Background fills the entire viewport.
    ctx.fillStyle = "#67bae0";
    ctx.fillRect(viewportX, 0, VIEW_WIDTH, VIEW_HEIGHT);

    // Move the origin to the viewport center.
    ctx.translate(
        viewportX + VIEW_WIDTH / 2,
        VIEW_HEIGHT / 2
    );

    // Zoom in.
    ctx.scale(CAMERA_ZOOM, CAMERA_ZOOM);

    // Center the player in the camera.
    ctx.translate(-centerX, -centerY);

    // Draw the shared game world.
    drawGround();
    drawBoost();
    drawPlayer1();
    drawPlayer2();

    ctx.restore();
}

// ========================================
// MAIN GAME LOOP
// ========================================
function gameLoop() {
    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    // Update player movement.
    previousPlayer1X = currentplayer1X;
    continousMovementPlayer1();

    previousPlayer2X = currentplayer2X;
    continousMovementPlayer2();

    // Apply physics and collisions.
    movePlayerY(1);
    movePlayerY(2);

    // Handle power-ups.
    detectCollisionBoostIntoPlayer1();
    detectCollisionBoostIntoPlayer2();
    detectCollisionBoostIntoGround();

    // Handle deaths and respawning.
    detectKill();

    // Render both player cameras.
	renderCamera(1, 0);
	renderCamera(2, VIEW_WIDTH);

	// Draw the HUDs after rendering the cameras.
	// This keeps the HUDs stationary on screen.
	drawPlayerHUD(1);
	drawPlayerHUD(2);

    // Draw the split-screen divider.
    ctx.fillStyle = "#111111";
    ctx.fillRect(VIEW_WIDTH - 3, 0, 6, canvas.height);

    requestAnimationFrame(gameLoop);
}

// ========================================
// START GAME
// ========================================

// Assign the first power-up.
getBoost1PowerUp();

// Start the game.
gameLoop();