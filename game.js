
let player, platforms, enemies, collectibles, cursors, score = 0, scoreText, gameRules = [], activeRules = [], ruleTimer = 0, gameState = 'menu', lives = 3, livesText, ruleDisplay, currentBackground, backgroundTimer = 0, backgroundIndex = 0, particles, sounds = {}, isPaused = false;

let mobileLeftBtn, mobileRightBtn, mobileJumpBtn, pauseBtn;

const config = {
    type: Phaser.AUTO,
    width: 960,
    height: 540,
    parent: 'game-container',
    scale: {
        mode: Phaser.Scale.RESIZE, // Use RESIZE for better responsiveness
        autoCenter: Phaser.Scale.CENTER_BOTH,
        min: { width: 480, height: 270 }, // Minimum size for mobile
        max: { width: 1280, height: 720 } // Maximum size for larger screens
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
    this.add.image(config.width / 2, config.height / 2, 'start_menu_background').setScale(Math.max(config.width / this.textures.get('start_menu_background').width, config.height / this.textures.get('start_menu_background').height));
    this.add.text(config.width / 2, config.height * 0.25, 'UNSTABLE WORLD', { fontSize: '64px', fill: '#ffffff', stroke: '#000000', strokeThickness: 8 }).setOrigin(0.5);

    const newGameButton = this.add.text(config.width / 2, config.height * 0.5, 'NEW GAME', { fontSize: '32px', fill: '#ffffff', backgroundColor: '#333333', padding: { x: 20, y: 10 } }).setOrigin(0.5).setInteractive();
    newGameButton.on('pointerdown', () => {
        this.children.removeAll();
        createGameElements.call(this);
    });

    const settingsButton = this.add.text(config.width / 2, config.height * 0.65, 'SETTINGS', { fontSize: '32px', fill: '#ffffff', backgroundColor: '#333333', padding: { x: 20, y: 10 } }).setOrigin(0.5).setInteractive();
    settingsButton.on('pointerdown', () => {
        console.log('Settings button clicked');
    });

    const exitButton = this.add.text(config.width / 2, config.height * 0.8, 'EXIT', { fontSize: '32px', fill: '#ffffff', backgroundColor: '#333333', padding: { x: 20, y: 10 } }).setOrigin(0.5).setInteractive();
    exitButton.on('pointerdown', () => {
        console.log('Exit button clicked');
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

    currentBackground = this.add.image(config.width / 2, config.height / 2, "bg1").setScale(Math.max(config.width / this.textures.get('bg1').width, config.height / this.textures.get('bg1').height));
    backgroundTimer = this.time.now + 30000;

    platforms = this.physics.add.staticGroup();
    platforms.create(config.width / 2, config.height - 20, null).setScale(config.width / 200, 1).refreshBody().setVisible(false); // Bottom platform
    platforms.create(config.width * 0.75, config.height * 0.7, null).setScale(0.25, 1).refreshBody().setVisible(false);
    platforms.create(config.width * 0.25, config.height * 0.5, null).setScale(0.25, 1).refreshBody().setVisible(false);
    platforms.create(config.width * 0.5, config.height * 0.3, null).setScale(0.25, 1).refreshBody().setVisible(false);

    player = this.physics.add.sprite(config.width * 0.1, config.height * 0.8, 'player_sprite').setScale(0.4).setSize(28, 40); // Reduced scale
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

    scoreText = this.add.text(16, 16, "Score: 0", { fontSize: "24px", fill: "#ffffff", stroke: "#000000", strokeThickness: 4 }); // Reduced font size
    livesText = this.add.text(16, 50, "Lives: 3", { fontSize: "24px", fill: "#ffffff", stroke: "#000000", strokeThickness: 4 }); // Reduced font size
    ruleDisplay = this.add.text(16, 84, "", { fontSize: "18px", fill: "#ffff00", stroke: "#000000", strokeThickness: 2 }); // Reduced font size

    ruleTimer = this.time.now + 20000;

    // Create in-game mobile controls
    mobileLeftBtn = this.add.text(config.width * 0.1, config.height * 0.9, '←', { fontSize: '30px', fill: '#ffffff', backgroundColor: '#333333', padding: { x: 15, y: 8 } }).setOrigin(0.5).setInteractive().setScrollFactor(0);
    mobileRightBtn = this.add.text(config.width * 0.2, config.height * 0.9, '→', { fontSize: '30px', fill: '#ffffff', backgroundColor: '#333333', padding: { x: 15, y: 8 } }).setOrigin(0.5).setInteractive().setScrollFactor(0);
    mobileJumpBtn = this.add.text(config.width * 0.9, config.height * 0.9, 'JUMP', { fontSize: '24px', fill: '#ffffff', backgroundColor: '#333333', padding: { x: 15, y: 8 } }).setOrigin(0.5).setInteractive().setScrollFactor(0);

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
    pauseBtn = this.add.text(config.width - 40, 25, '⏸️', { fontSize: '24px', fill: '#ffffff', backgroundColor: '#333333', padding: { x: 8, y: 4 } }).setOrigin(0.5).setInteractive().setScrollFactor(0);
    pauseBtn.on('pointerdown', () => togglePause.call(this));
}

function spawnInitialObjects() {
    enemies.clear(true, true);
    collectibles.clear(true, true);

    for (let i = 0; i < 4; i++) {
        let enemy = enemies.create(config.width * (0.2 + i * 0.15), 0, 'enemy_sprite').setScale(0.3).setSize(28, 28); // Reduced scale
        enemy.setBounce(1).setCollideWorldBounds(true).setVelocity(Phaser.Math.Between(-200, 200), 20);
    }
    for (let i = 0; i < 12; i++) {
        let collectible = collectibles.create(config.width * (0.05 + i * 0.07), 0, 'gem_sprite').setScale(0.2).setSize(14, 14); // Reduced scale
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
        currentBackground.setScale(Math.max(config.width / this.textures.get('bg' + (backgroundIndex + 1)).width, config.height / this.textures.get('bg' + (backgroundIndex + 1)).height));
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
        this.add.text(config.width / 2, config.height / 2, 'GAME OVER', { fontSize: '64px', fill: '#ff0000' }).setOrigin(0.5);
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


