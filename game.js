// Game variables
let player;
let platforms;
let enemies;
let collectibles;
let cursors;
let score = 0;
let scoreText;
let gameRules = [];
let activeRules = [];
let ruleTimer = 0;
let gameState = 'playing';
let lives = 3;
let livesText;
let ruleDisplay;
let currentBackground;
let backgroundTimer = 0;
let backgroundIndex = 0;
let particles;
let sounds = {};
let mobileControls = {
    left: false,
    right: false,
    jump: false
};
let isPaused = false;

// Game configuration
const config = {
    type: Phaser.AUTO,
    width: 800,
    height: 600,
    scale: {
        mode: Phaser.Sconst config = {
    type: Phaser.AUTO,
    width: 960, // Increased width for landscape
    height: 540, // Adjusted height for 16:9 aspect ratio
    parent: 'game-container',
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        parent: 'game-container',
        width: 960,
        height: 540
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
};me rules system
const GAME_RULES = [
    {
        id: 'reverse_controls',
        name: 'Reverse Controls',
        description: 'Left and right are inverted',
        priority: 10,
        weight: 1.0,
        minDuration: 10000,
        maxDuration: 20000,
        effect: 'reverseControls'
    },
    {
        id: 'flip_gravity',
        name: 'Flip Gravity',
        description: 'Gravity is reversed',
        priority: 15,
        weight: 1.0,
        minDuration: 15000,
        maxDuration: 25000,
        effect: 'flipGravity'
    },
    {
        id: 'double_speed',
        name: 'Double Speed',
        description: 'Player moves twice as fast',
        priority: 5,
        weight: 1.0,
        minDuration: 8000,
        maxDuration: 15000,
        effect: 'doubleSpeed'
    },
    {
        id: 'half_speed',
        name: 'Half Speed',
        description: 'Player moves half as fast',
        priority: 5,
        weight: 1.0,
        minDuration: 8000,
        maxDuration: 15000,
        effect: 'halfSpeed'
    },
    {
        id: 'no_jump',
        name: 'No Jump',
        description: 'Jumping is disabled',
        priority: 20,
        weight: 0.5,
        minDuration: 5000,
        maxDuration: 10000,
        effect: 'noJump'
    },
    {
        id: 'platforms_disappear',
        name: 'Vanishing Platforms',
        description: 'Platforms randomly disappear',
        priority: 12,
        weight: 0.8,
        minDuration: 12000,
        maxDuration: 18000,
        effect: 'vanishingPlatforms'
    },
    {
        id: 'enemies_to_collectibles',
        name: 'Enemy Transform',
        description: 'Enemies become collectibles',
        priority: 8,
        weight: 1.0,
        minDuration: 10000,
        maxDuration: 15000,
        effect: 'enemyTransform'
    },
    {
        id: 'collectibles_to_enemies',
        name: 'Collectible Curse',
        description: 'Collectibles become enemies',
        priority: 18,
        weight: 0.6,
        minDuration: 8000,
        maxDuration: 12000,
        effect: 'collectibleCurse'
    },
    {
        id: 'super_jump',
        name: 'Super Jump',
        description: 'Jump power is tripled',
        priority: 3,
        weight: 1.0,
        minDuration: 10000,
        maxDuration: 20000,
        effect: 'superJump'
    },
    {
        id: 'time_slow',
        name: 'Slow Motion',
        description: 'Everything moves in slow motion',
        priority: 7,
        weight: 0.8,
        minDuration: 8000,
        maxDuration: 15000,
        effect: 'slowMotion'
    },
    {
        id: 'time_fast',
        name: 'Fast Forward',
        description: 'Everything moves super fast',
        priority: 7,
        weight: 0.8,
        minDuration: 6000,
        maxDuration: 12000,
        effect: 'fastForward'
    },
    {
        id: 'score_multiplier',
        name: 'Score Boost',
        description: 'Score multiplied by 3x',
        priority: 1,
        weight: 1.2,
        minDuration: 15000,
        maxDuration: 25000,
        effect: 'scoreMultiplier'
    }
];

const game = new Phaser.Game(config);

function preload() {
    // Load background images
    this.load.image('bg1', 'assets/background1.png');
    this.load.image('bg2', 'assets/background2.png');
    this.load.image('bg3', 'assets/background3.png');
    
    // Load character sprites
    this.load.image('player_sprite', 'assets/player_character.png');
    this.load.image('enemy_sprite', 'assets/enemy_character.png');
    this.load.image('gem_sprite', 'assets/collectible_gem.png');
    
    // Load sound effects
    this.load.audio('jumpSound', 'assets/jump_sound.wav');
    this.load.audio('collectSound', 'assets/collect_sound.wav');
    this.load.audio('ruleChangeSound', 'assets/rule_change_sound.wav');
    this.load.audio('damageSound', 'assets/damage_sound.wav');
    
    // Create simple colored rectangles as fallbacks
    this.add.graphics()
        .fillStyle(0x00ff00)
        .fillRect(0, 0, 32, 48)
        .generateTexture('player', 32, 48);
    
    this.add.graphics()
        .fillStyle(0x8B4513)
        .fillRect(0, 0, 400, 32)
        .generateTexture('ground', 400, 32);
    
    this.add.graphics()
        .fillStyle(0xff0000)
        .fillRect(0, 0, 32, 32)
        .generateTexture('enemy', 32, 32);
    
    this.add.graphics()
        .fillStyle(0xffff00)
        .fillRect(0, 0, 16, 16)
        .generateTexture('collectible', 16, 16);
}

function create() {
    // Initialize sounds
    sounds.jump = this.sound.add('jumpSound', { volume: 0.5 });
    sounds.collect = this.sound.add('collectSound', { volume: 0.5 });
    sounds.ruleChange = this.sound.add('ruleChangeSound', { volume: 0.5 });
    sounds.damage = this.sound.add('damageSound', { volume: 0.5 });
    
    // Add dynamic background
    currentBackground = this.add.image(480, 270, 'bg1').setScale(1.2);
    backgroundTimer = this.time.now + 30000; // Change background every 30 seconds
    
    // Create platforms
    platforms = this.physics.add.staticGroup();
    platforms.create(480, 520, 'ground').setScale(2, 1).refreshBody(); // Bottom platform
    platforms.create(750, 380, 'ground').setScale(0.5, 1).refreshBody();
    platforms.create(200, 280, 'ground').setScale(0.5, 1).refreshBody();
    platforms.create(500, 180, 'ground').setScale(0.5, 1).refreshBody();

    // Create player with proper sprite
    player = this.physics.add.sprite(100, 450, 'player_sprite');
    player.setBounce(0.2);
    player.setCollideWorldBounds(true);
    player.body.setGravityY(300);
    player.setScale(0.8);
    player.setSize(28, 40); // Adjust hitbox

    // Player physics
    this.physics.add.collider(player, platforms);

    // Create enemies with proper sprites
    enemies = this.physics.add.group({
        key: 'enemy_sprite',
        repeat: 3,
        setXY: { x: 200, y: 0, stepX: 150 }
    });

    enemies.children.entries.forEach(function (child) {
        child.setBounce(1);
        child.setCollideWorldBounds(true);
        child.setVelocity(Phaser.Math.Between(-200, 200), 20);
        child.setScale(0.6);
        child.setSize(28, 28); // Adjust hitbox
    });

    this.physics.add.collider(enemies, platforms);

    // Create collectibles with proper sprites
    collectibles = this.physics.add.group({
        key: 'gem_sprite',
        repeat: 11,
        setXY: { x: 12, y: 0, stepX: 70 }
    });

    collectibles.children.entries.forEach(function (child) {
        child.setBounceY(Phaser.Math.FloatBetween(0.4, 0.8));
        child.setScale(0.4);
        child.setSize(14, 14); // Adjust hitbox
    });

    this.physics.add.collider(collectibles, platforms);

    // Player interactions
    this.physics.add.overlap(player, collectibles, collectItem, null, this);
    this.physics.add.collider(player, enemies, hitEnemy, null, this);

    // Controls
    cursors = this.input.keyboard.createCursorKeys();
    
    // Add WASD controls
    this.wasd = this.input.keyboard.addKeys('W,S,A,D');
    
    // Mobile controls
    this.input.addPointer(3);

    // UI with better styling
    scoreText = this.add.text(16, 16, 'Score: 0', { 
        fontSize: '32px', 
        fill: '#ffffff',
        stroke: '#000000',
        strokeThickness: 4
    });
    livesText = this.add.text(16, 50, 'Lives: 3', { 
        fontSize: '32px', 
        fill: '#ffffff',
        stroke: '#000000',
        strokeThickness: 4
    });
    ruleDisplay = this.add.text(16, 84, '', { 
        fontSize: '20px', 
        fill: '#ffff00',
        stroke: '#000000',
        strokeThickness: 2
    });

    // Add instructions
    const instructionsText = this.add.text(480, 50, 'UNSTABLE WORLD - Use Arrow Keys or WASD to move, Space to jump', {
        fontSize: '16px',
        fill: '#ffffff',
        stroke: '#000000',
        strokeThickness: 2,
        align: 'center'
    }).setOrigin(0.5);

    // Initialize rule system
    ruleTimer = this.time.now + 20000; // First rule change in 20 seconds
    
    // Add particle effects
    createParticleEffects.call(this);
    
    // Show game instructions
    showInstructions.call(this);
}

function update() {
    if (gameState !== 'playing' || isPaused) return;

    // Handle controls (with potential rule modifications)
    handlePlayerMovement();

    // Update rule system
    updateRules.call(this);

    // Update enemies
    updateEnemies();
    
    // Update background
    updateBackground.call(this);
}

function updateBackground() {
    if (this.time.now > backgroundTimer) {
        backgroundIndex = (backgroundIndex + 1) % 3;
        const bgKeys = ['bg1', 'bg2', 'bg3'];
        currentBackground.setTexture(bgKeys[backgroundIndex]);
        backgroundTimer = this.time.now + 30000; // Change every 30 seconds
        
        // Add transition effect
        this.tweens.add({
            targets: currentBackground,
            alpha: 0,
            duration: 500,
            yoyo: true,
            onComplete: () => {
                currentBackground.alpha = 1;
            }
        });
    }
}

function createParticleEffects() {
    // Create particle system for various effects
    particles = this.add.particles(0, 0, 'gem_sprite', {
        scale: { start: 0.1, end: 0 },
        speed: { min: 50, max: 100 },
        lifespan: 300,
        emitting: false
    });
}

function handlePlayerMovement() {
    const leftPressed = cursors.left.isDown || game.scene.scenes[0].wasd.A.isDown || mobileControls.left;
    const rightPressed = cursors.right.isDown || game.scene.scenes[0].wasd.D.isDown || mobileControls.right;
    const jumpPressed = cursors.up.isDown || cursors.space?.isDown || game.scene.scenes[0].wasd.W.isDown || mobileControls.jump;

    // Check for reverse controls rule
    const reverseControls = activeRules.some(rule => rule.effect === 'reverseControls');
    const noJump = activeRules.some(rule => rule.effect === 'noJump');
    const superJump = activeRules.some(rule => rule.effect === 'superJump');
    
    // Get speed multiplier
    let speedMultiplier = 1;
    if (activeRules.some(rule => rule.effect === 'doubleSpeed')) {
        speedMultiplier = 2;
    } else if (activeRules.some(rule => rule.effect === 'halfSpeed')) {
        speedMultiplier = 0.5;
    }

    // Apply movement
    if (reverseControls) {
        if (rightPressed) {
            player.setVelocityX(-160 * speedMultiplier);
        } else if (leftPressed) {
            player.setVelocityX(160 * speedMultiplier);
        } else {
            player.setVelocityX(0);
        }
    } else {
        if (leftPressed) {
            player.setVelocityX(-160 * speedMultiplier);
        } else if (rightPressed) {
            player.setVelocityX(160 * speedMultiplier);
        } else {
            player.setVelocityX(0);
        }
    }

    // Jumping with sound
    if (jumpPressed && player.body.touching.down && !noJump) {
        const jumpPower = superJump ? -660 : -330;
        player.setVelocityY(jumpPower);
        if (sounds.jump) sounds.jump.play();
    }
}

function updateRules() {
    // Check if it's time to change rules
    if (this.time.now > ruleTimer) {
        changeRules.call(this);
        ruleTimer = this.time.now + Phaser.Math.Between(20000, 30000);
    }

    // Update active rules display
    updateRuleDisplay();
}

function changeRules() {
    // Remove expired rules and clean up their effects
    const expiredRules = activeRules.filter(rule => rule.endTime <= this.time.now);
    expiredRules.forEach(rule => removeRuleEffect(rule));
    
    activeRules = activeRules.filter(rule => rule.endTime > this.time.now);

    // Add new rule if we have less than 2 active
    if (activeRules.length < 2) {
        const availableRules = GAME_RULES.filter(rule => 
            !activeRules.some(active => active.id === rule.id)
        );
        
        if (availableRules.length > 0) {
            const newRule = Phaser.Utils.Array.GetRandom(availableRules);
            const duration = Phaser.Math.Between(newRule.minDuration, newRule.maxDuration);
            
            const activeRule = {
                ...newRule,
                startTime: this.time.now,
                endTime: this.time.now + duration
            };
            
            activeRules.push(activeRule);
            applyRule(activeRule);
            
            // Play rule change sound
            if (sounds.ruleChange) sounds.ruleChange.play();
        }
    }
}

function removeRuleEffect(rule) {
    switch (rule.effect) {
        case 'flipGravity':
            player.body.setGravityY(300);
            break;
        case 'vanishingPlatforms':
            // Restore platforms
            platforms.children.entries.forEach(platform => {
                platform.setAlpha(1);
                platform.body.enable = true;
                platform.setVisible(true);
            });
            break;
        case 'enemyTransform':
            // Restore enemies
            enemies.children.entries.forEach(enemy => {
                enemy.clearTint();
                enemy.isTransformed = false;
            });
            break;
        case 'collectibleCurse':
            // Restore collectibles
            collectibles.children.entries.forEach(collectible => {
                collectible.clearTint();
                collectible.isCursed = false;
            });
            break;
        case 'slowMotion':
        case 'fastForward':
            game.scene.scenes[0].physics.world.timeScale = 1.0;
            break;
    }
}

function applyRule(rule) {
    switch (rule.effect) {
        case 'flipGravity':
            player.body.setGravityY(-600);
            break;
        case 'reverseControls':
            // Handled in movement function
            break;
        case 'doubleSpeed':
        case 'halfSpeed':
        case 'noJump':
        case 'superJump':
            // Handled in movement function
            break;
        case 'vanishingPlatforms':
            // Make platforms flicker
            platforms.children.entries.forEach(platform => {
                if (platform !== platforms.children.entries[0]) { // Don't remove ground
                    platform.setAlpha(0.5);
                    if (Math.random() < 0.3) {
                        platform.body.enable = false;
                        platform.setVisible(false);
                    }
                }
            });
            break;
        case 'enemyTransform':
            // Transform enemies to collectibles temporarily
            enemies.children.entries.forEach(enemy => {
                if (enemy.active) {
                    enemy.setTint(0xffff00); // Yellow tint
                    enemy.isTransformed = true;
                }
            });
            break;
        case 'collectibleCurse':
            // Transform collectibles to enemies temporarily
            collectibles.children.entries.forEach(collectible => {
                if (collectible.active) {
                    collectible.setTint(0xff0000); // Red tint
                    collectible.isCursed = true;
                }
            });
            break;
        case 'slowMotion':
            game.scene.scenes[0].physics.world.timeScale = 0.5;
            break;
        case 'fastForward':
            game.scene.scenes[0].physics.world.timeScale = 2.0;
            break;
    }
}

function updateRuleDisplay() {
    let displayText = '';
    activeRules.forEach(rule => {
        const timeLeft = Math.ceil((rule.endTime - game.scene.scenes[0].time.now) / 1000);
        displayText += `${rule.name}: ${timeLeft}s\n`;
    });
    ruleDisplay.setText(displayText);
}

function updateEnemies() {
    enemies.children.entries.forEach(function (enemy) {
        if (enemy.body.velocity.x === 0) {
            enemy.setVelocityX(Phaser.Math.Between(-200, 200));
        }
    });
}

function collectItem(player, collectible) {
    // Check if collectible is cursed (transformed to enemy)
    if (collectible.isCursed) {
        hitEnemy.call(this, player, collectible);
        return;
    }
    
    // Add particle effect at collection point
    particles.emitParticleAt(collectible.x, collectible.y, 10);
    
    // Play collect sound
    if (sounds.collect) sounds.collect.play();
    
    collectible.disableBody(true, true);
    
    // Apply score multiplier if active
    let scoreGain = 10;
    if (activeRules.some(rule => rule.effect === 'scoreMultiplier')) {
        scoreGain *= 3;
    }
    
    score += scoreGain;
    scoreText.setText('Score: ' + score);

    if (collectibles.countActive(true) === 0) {
        // Respawn collectibles
        collectibles.children.entries.forEach(function (child) {
            child.enableBody(true, child.x, 0, true, true);
            child.clearTint();
            child.isCursed = false;
        });
    }
}

function hitEnemy(player, enemy) {
    // Check if enemy is transformed (becomes collectible)
    if (enemy.isTransformed) {
        // Treat as collectible
        enemy.disableBody(true, true);
        let scoreGain = 20; // More points for transformed enemies
        if (activeRules.some(rule => rule.effect === 'scoreMultiplier')) {
            scoreGain *= 3;
        }
        score += scoreGain;
        scoreText.setText('Score: ' + score);
        if (sounds.collect) sounds.collect.play();
        return;
    }
    
    // Play damage sound
    if (sounds.damage) sounds.damage.play();
    
    lives--;
    livesText.setText('Lives: ' + lives);
    
    if (lives <= 0) {
        gameOver.call(this);
    } else {
        // Reset player position
        player.setPosition(100, 450);
        player.setVelocity(0, 0);
    }
}

function gameOver() {
    gameState = 'gameOver';
    this.physics.pause();
    player.setTint(0xff0000);
    
    const gameOverText = this.add.text(400, 300, 'GAME OVER', {
        fontSize: '64px',
        fill: '#ff0000'
    }).setOrigin(0.5);
    
    const restartText = this.add.text(400, 350, 'Click to restart', {
        fontSize: '32px',
        fill: '#ffffff'
    }).setOrigin(0.5);
    
    this.input.once('pointerdown', () => {
        this.scene.restart();
        resetGame();
    });
}

function resetGame() {
    score = 0;
    lives = 3;
    gameState = 'playing';
    activeRules = [];
    player.body.setGravityY(300);
}




function showInstructions() {
    // Create instruction overlay
    const overlay = this.add.rectangle(480, 270, 960, 540, 0x000000, 0.8);
    
    const instructionText = this.add.text(480, 150, 'UNSTABLE WORLD', {
        fontSize: '48px',
        fill: '#ffff00',
        stroke: '#000000',
        strokeThickness: 4
    }).setOrigin(0.5);
    
    const rulesText = this.add.text(480, 250, 
        'HOW TO PLAY:\n\n' +
        '• Use Arrow Keys or WASD to move\n' +
        '• Press Space or W to jump\n' +
        '• Collect yellow gems for points\n' +
        '• Avoid red enemies\n' +
        '• Every 20-30 seconds, the rules change!\n' +
        '• Adapt quickly to survive!\n\n' +
        'POSSIBLE RULE CHANGES:\n' +
        '• Reverse Controls • Flip Gravity\n' +
        '• Double/Half Speed • Super Jump\n' +
        '• No Jump • Vanishing Platforms\n' +
        '• Enemy Transform • Collectible Curse\n' +
        '• Slow Motion • Fast Forward\n' +
        '• Score Multiplier\n\n' +
        'Click anywhere to start!', {
        fontSize: '18px',
        fill: '#ffffff',
        stroke: '#000000',
        strokeThickness: 2,
        align: 'center'
    }).setOrigin(0.5);
    
    // Click to start
    this.input.once('pointerdown', () => {
        overlay.destroy();
        instructionText.destroy();
        rulesText.destroy();
        gameState = 'playing';
    });
    
    gameState = 'instructions';
}


// Mobile controls and pause functionality
function setupMobileControls() {
    const leftBtn = document.getElementById('left-btn');
    const rightBtn = document.getElementById('right-btn');
    const jumpBtn = document.getElementById('jump-btn');
    const pauseBtn = document.getElementById('pause-btn');

    // Left button
    leftBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        mobileControls.left = true;
    });
    leftBtn.addEventListener('touchend', (e) => {
        e.preventDefault();
        mobileControls.left = false;
    });
    leftBtn.addEventListener('mousedown', (e) => {
        e.preventDefault();
        mobileControls.left = true;
    });
    leftBtn.addEventListener('mouseup', (e) => {
        e.preventDefault();
        mobileControls.left = false;
    });

    // Right button
    rightBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        mobileControls.right = true;
    });
    rightBtn.addEventListener('touchend', (e) => {
        e.preventDefault();
        mobileControls.right = false;
    });
    rightBtn.addEventListener('mousedown', (e) => {
        e.preventDefault();
        mobileControls.right = true;
    });
    rightBtn.addEventListener('mouseup', (e) => {
        e.preventDefault();
        mobileControls.right = false;
    });

    // Jump button
    jumpBtn.addEventListener('touchstart', (e) => {
        e.preventDefault();
        mobileControls.jump = true;
    });
    jumpBtn.addEventListener('touchend', (e) => {
        e.preventDefault();
        mobileControls.jump = false;
    });
    jumpBtn.addEventListener('mousedown', (e) => {
        e.preventDefault();
        mobileControls.jump = true;
    });
    jumpBtn.addEventListener('mouseup', (e) => {
        e.preventDefault();
        mobileControls.jump = false;
    });

    // Pause button
    pauseBtn.addEventListener('click', togglePause);
}

function togglePause() {
    isPaused = !isPaused;
    const pauseBtn = document.getElementById('pause-btn');
    
    if (isPaused) {
        pauseBtn.textContent = '▶️';
        game.scene.scenes[0].physics.pause();
        showPauseMenu();
    } else {
        pauseBtn.textContent = '⏸️';
        game.scene.scenes[0].physics.resume();
        hidePauseMenu();
    }
}

function showPauseMenu() {
    const scene = game.scene.scenes[0];
    
    // Create pause overlay
    scene.pauseOverlay = scene.add.rectangle(400, 300, 800, 600, 0x000000, 0.8);
    
    scene.pauseTitle = scene.add.text(400, 200, 'GAME PAUSED', {
        fontSize: '48px',
        fill: '#ffffff',
        stroke: '#000000',
        strokeThickness: 4
    }).setOrigin(0.5);
    
    scene.pauseInstructions = scene.add.text(400, 300, 
        'Click the play button to resume\n\n' +
        'Current Rules:\n' + 
        activeRules.map(rule => `• ${rule.name}`).join('\n'), {
        fontSize: '20px',
        fill: '#ffffff',
        stroke: '#000000',
        strokeThickness: 2,
        align: 'center'
    }).setOrigin(0.5);
}

function hidePauseMenu() {
    const scene = game.scene.scenes[0];
    
    if (scene.pauseOverlay) {
        scene.pauseOverlay.destroy();
        scene.pauseTitle.destroy();
        scene.pauseInstructions.destroy();
    }
}

function gameOver() {
    gameState = 'gameOver';
    
    const scene = game.scene.scenes[0];
    
    // Create game over overlay
    const overlay = scene.add.rectangle(400, 300, 800, 600, 0x000000, 0.9);
    
    const gameOverText = scene.add.text(400, 200, 'GAME OVER', {
        fontSize: '64px',
        fill: '#ff0000',
        stroke: '#000000',
        strokeThickness: 4
    }).setOrigin(0.5);
    
    const finalScoreText = scene.add.text(400, 280, `Final Score: ${score}`, {
        fontSize: '32px',
        fill: '#ffffff',
        stroke: '#000000',
        strokeThickness: 2
    }).setOrigin(0.5);
    
    const restartText = scene.add.text(400, 350, 'Click to restart', {
        fontSize: '24px',
        fill: '#ffff00',
        stroke: '#000000',
        strokeThickness: 2
    }).setOrigin(0.5);
    
    // Click to restart
    scene.input.once('pointerdown', () => {
        location.reload();
    });
}

// Initialize mobile controls when page loads
window.addEventListener('load', setupMobileControls);

