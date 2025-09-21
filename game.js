
let player, platforms, enemies, collectibles, cursors, score = 0, scoreText, gameRules = [], activeRules = [], ruleTimer = 0, gameState = 'menu', lives = 3, livesText, ruleDisplay, currentBackground, backgroundTimer = 0, backgroundIndex = 0, particles, sounds = {}, isPaused = false;

let mobileLeftBtn, mobileRightBtn, mobileJumpBtn, pauseBtn;

const config = {
    type: Phaser.AUTO,
    width: 960,
    height: 540,
    parent: 'game-container',
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 300 },
            debug: false
        }
    },
    scene: {
        preload: preload,
        create: create,
        update: update
    }
};

const GAME_RULES = [
    { id: 'reverse_controls', name: 'Reverse Controls', description: 'Left and right are inverted', priority: 10, weight: 1.0, minDuration: 10000, maxDuration: 20000, effect: 'reverseControls' },
    { id: 'flip_gravity', name: 'Flip Gravity', description: 'Gravity is reversed', priority: 15, weight: 1.0, minDuration: 15000, maxDuration: 25000, effect: 'flipGravity' },
    { id: 'double_speed', name: 'Double Speed', description: 'Player moves twice as fast', priority: 5, weight: 1.0, minDuration: 8000, maxDuration: 15000, effect: 'doubleSpeed' },
    { id: 'half_speed', name: 'Half Speed', description: 'Player moves half as fast', priority: 5, weight: 1.0, minDuration: 8000, maxDuration: 15000, effect: 'halfSpeed' },
    { id: 'no_jump', name: 'No Jump', description: 'Jumping is disabled', priority: 20, weight: 0.5, minDuration: 5000, maxDuration: 10000, effect: 'noJump' },
    { id: 'super_jump', name: 'Super Jump', description: 'Jump power is tripled', priority: 3, weight: 1.0, minDuration: 10000, maxDuration: 20000, effect: 'superJump' },
    { id: 'time_slow', name: 'Slow Motion', description: 'Everything moves in slow motion', priority: 7, weight: 0.8, minDuration: 8000, maxDuration: 15000, effect: 'slowMotion' },
    { id: 'time_fast', name: 'Fast Forward', description: 'Everything moves super fast', priority: 7, weight: 0.8, minDuration: 6000, maxDuration: 12000, effect: 'fastForward' },
    { id: 'score_multiplier', name: 'Score Boost', description: 'Score multiplied by 3x', priority: 1, weight: 1.2, minDuration: 15000, maxDuration: 25000, effect: 'scoreMultiplier' }
];

const game = new Phaser.Game(config);

function preload() {
    this.load.image("bg1", "assets/background1.png");
    this.load.image("bg2", "assets/background2.png");
    this.load.image("bg3", "assets/background3.png");
    this.load.image("start_menu_background", "assets/start_menu_background.png");
    this.load.image('player_sprite', 'assets/player_character.png');
    this.load.image('enemy_sprite', 'assets/enemy_character.png');
    this.load.image('gem_sprite', 'assets/collectible_gem.png');
    this.load.audio('jumpSound', 'assets/jump_sound.wav');
    this.load.audio('collectSound', 'assets/collect_sound.wav');
    this.load.audio('ruleChangeSound', 'assets/rule_change_sound.wav');
    this.load.audio('damageSound', 'assets/damage_sound.wav');
}

function create() {
    createMainMenu.call(this);
}

function createMainMenu() {
    gameState = 'menu';
    this.add.image(480, 270, 'start_menu_background').setScale(1);
    this.add.text(480, 150, 'UNSTABLE WORLD', { fontSize: '64px', fill: '#ffffff', stroke: '#000000', strokeThickness: 8 }).setOrigin(0.5);

    const newGameButton = this.add.text(480, 270, 'NEW GAME', { fontSize: '32px', fill: '#ffffff', backgroundColor: '#333333', padding: { x: 20, y: 10 } }).setOrigin(0.5).setInteractive();
    newGameButton.on('pointerdown', () => {
        this.children.removeAll();
        createGameElements.call(this);
    });

    // Add Settings and Exit buttons (placeholder functionality)
    const settingsButton = this.add.text(480, 350, 'SETTINGS', { fontSize: '32px', fill: '#ffffff', backgroundColor: '#333333', padding: { x: 20, y: 10 } }).setOrigin(0.5).setInteractive();
    settingsButton.on('pointerdown', () => {
        console.log('Settings button clicked');
        // Implement settings menu later
    });

    const exitButton = this.add.text(480, 430, 'EXIT', { fontSize: '32px', fill: '#ffffff', backgroundColor: '#333333', padding: { x: 20, y: 10 } }).setOrigin(0.5).setInteractive();
    exitButton.on('pointerdown', () => {
        console.log('Exit button clicked');
        // Implement exit functionality
    });
}

function createGameElements() {
    gameState = 'playing';
    score = 0;
    lives = 3;
    activeRules = [];

    sounds.jump = this.sound.add("jumpSound", { volume: 0.5 });
    sounds.collect = this.sound.add("collectSound", { volume: 0.5 });
    sounds.ruleChange = this.sound.add("ruleChangeSound", { volume: 0.5 });
    sounds.damage = this.sound.add("damageSound", { volume: 0.5 });

    currentBackground = this.add.image(480, 270, "bg1").setScale(1.2);
    backgroundTimer = this.time.now + 30000;

    platforms = this.physics.add.staticGroup();
    platforms.create(480, 520, null).setScale(2, 1).refreshBody().setVisible(false);
    platforms.create(750, 380, null).setScale(0.5, 1).refreshBody().setVisible(false);
    platforms.create(200, 280, null).setScale(0.5, 1).refreshBody().setVisible(false);
    platforms.create(500, 180, null).setScale(0.5, 1).refreshBody().setVisible(false);

    player = this.physics.add.sprite(100, 450, 'player_sprite').setScale(0.8).setSize(28, 40);
    player.setBounce(0.2).setCollideWorldBounds(true);
    this.physics.add.collider(player, platforms);

    enemies = this.physics.add.group();
    this.physics.add.collider(enemies, platforms);
    this.physics.add.collider(player, enemies, hitEnemy, null, this);

    collectibles = this.physics.add.group();
    this.physics.add.collider(collectibles, platforms);
    this.physics.add.overlap(player, collectibles, collectItem, null, this);

    spawnInitialObjects();

    cursors = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys("W,S,A,D");

    scoreText = this.add.text(16, 16, "Score: 0", { fontSize: "32px", fill: "#ffffff", stroke: "#000000", strokeThickness: 4 });
    livesText = this.add.text(16, 50, "Lives: 3", { fontSize: "32px", fill: "#ffffff", stroke: "#000000", strokeThickness: 4 });
    ruleDisplay = this.add.text(16, 84, "", { fontSize: "20px", fill: "#ffff00", stroke: "#000000", strokeThickness: 2 });

    ruleTimer = this.time.now + 20000;

    // Create in-game mobile controls
    mobileLeftBtn = this.add.text(50, 480, '←', { fontSize: '40px', fill: '#ffffff', backgroundColor: '#333333', padding: { x: 20, y: 10 } }).setOrigin(0.5).setInteractive().setScrollFactor(0);
    mobileRightBtn = this.add.text(150, 480, '→', { fontSize: '40px', fill: '#ffffff', backgroundColor: '#333333', padding: { x: 20, y: 10 } }).setOrigin(0.5).setInteractive().setScrollFactor(0);
    mobileJumpBtn = this.add.text(850, 480, 'JUMP', { fontSize: '30px', fill: '#ffffff', backgroundColor: '#333333', padding: { x: 20, y: 10 } }).setOrigin(0.5).setInteractive().setScrollFactor(0);

    mobileLeftBtn.on('pointerdown', () => player.setVelocityX(-160));
    mobileLeftBtn.on('pointerup', () => player.setVelocityX(0));
    mobileRightBtn.on('pointerdown', () => player.setVelocityX(160));
    mobileRightBtn.on('pointerup', () => player.setVelocityX(0));
    mobileJumpBtn.on('pointerdown', () => {
        if (player.body.touching.down && !activeRules.some(rule => rule.effect === 'noJump')) {
            player.setVelocityY(-330);
            sounds.jump.play();
        }
    });

    // Create in-game pause button
    pauseBtn = this.add.text(config.width - 50, 30, '⏸️', { fontSize: '30px', fill: '#ffffff', backgroundColor: '#333333', padding: { x: 10, y: 5 } }).setOrigin(0.5).setInteractive().setScrollFactor(0);
    pauseBtn.on('pointerdown', () => togglePause.call(this));
}

function spawnInitialObjects() {
    for (let i = 0; i < 4; i++) {
        let enemy = enemies.create(200 + i * 150, 0, 'enemy_sprite').setScale(0.6).setSize(28, 28);
        enemy.setBounce(1).setCollideWorldBounds(true).setVelocity(Phaser.Math.Between(-200, 200), 20);
    }
    for (let i = 0; i < 12; i++) {
        let collectible = collectibles.create(12 + i * 70, 0, 'gem_sprite').setScale(0.4).setSize(14, 14);
        collectible.setBounceY(Phaser.Math.FloatBetween(0.4, 0.8));
    }
}

function update(time, delta) {
    if (gameState !== 'playing') return;

    if (isPaused) return;

    handlePlayerMovement();
    handleRuleChanges(time);
    handleBackgroundChanges(time);
}

function handlePlayerMovement() {
    let playerSpeed = 160;
    let jumpVelocity = -330;

    activeRules.forEach(rule => {
        if (rule.effect === 'doubleSpeed') playerSpeed *= 2;
        if (rule.effect === 'halfSpeed') playerSpeed /= 2;
        if (rule.effect === 'superJump') jumpVelocity *= 3;
    });

    let leftKey = cursors.left.isDown || this.wasd.A.isDown;
    let rightKey = cursors.right.isDown || this.wasd.D.isDown;

    if (activeRules.some(rule => rule.effect === 'reverseControls')) {
        [leftKey, rightKey] = [rightKey, leftKey];
    }

    if (leftKey) player.setVelocityX(-playerSpeed);
    else if (rightKey) player.setVelocityX(playerSpeed);
    else player.setVelocityX(0);

    if ((cursors.up.isDown || this.wasd.W.isDown) && player.body.touching.down) {
        if (!activeRules.some(rule => rule.effect === 'noJump')) {
            player.setVelocityY(jumpVelocity);
            sounds.jump.play();
        }
    }
}

function handleRuleChanges(time) {
    if (time > ruleTimer) {
        activeRules = [];
        let newRule = Phaser.Utils.Array.GetRandom(GAME_RULES);
        activeRules.push(newRule);
        ruleDisplay.setText('Rule: ' + newRule.name);
        sounds.ruleChange.play();
        ruleTimer = time + Phaser.Math.Between(newRule.minDuration, newRule.maxDuration);
    }
}

function handleBackgroundChanges(time) {
    if (time > backgroundTimer) {
        backgroundIndex = (backgroundIndex + 1) % 3;
        currentBackground.setTexture('bg' + (backgroundIndex + 1));
        backgroundTimer = time + 30000;
    }
}

function collectItem(player, collectible) {
    collectible.destroy();
    sounds.collect.play();

    let scoreMultiplier = activeRules.some(rule => rule.effect === 'scoreMultiplier') ? 3 : 1;
    score += 10 * scoreMultiplier;
    scoreText.setText('Score: ' + score);

    if (collectibles.countActive(true) === 0) {
        spawnInitialObjects();
    }
}

function hitEnemy(player, enemy) {
    sounds.damage.play();
    lives--;
    livesText.setText('Lives: ' + lives);
    enemy.destroy();

    if (lives === 0) {
        gameState = 'gameOver';
        this.physics.pause();
        player.setTint(0xff0000);
        this.add.text(480, 270, 'GAME OVER', { fontSize: '64px', fill: '#ff0000' }).setOrigin(0.5);
        setTimeout(() => {
            this.children.removeAll();
            createMainMenu.call(this);
        }, 3000);
    }
}

function togglePause() {
    isPaused = !isPaused;
    if (isPaused) {
        this.physics.pause();
        pauseBtn.setText('▶️');
        this.add.text(config.width / 2, config.height / 2, 'GAME PAUSED', { fontSize: '64px', fill: '#ffffff', stroke: '#000000', strokeThickness: 8 }).setOrigin(0.5).setDepth(100);
    } else {
        this.physics.resume();
        pauseBtn.setText('⏸️');
        this.children.getAll().forEach(child => {
            if (child.text === 'GAME PAUSED') {
                child.destroy();
            }
        });
    }
}


