import * as Phaser from 'phaser';
import Player from '../entities/Player';
import LevelLoader from '../level/LevelLoader';

export default class GameScene extends Phaser.Scene {
    private player!: Player;
    private collisionLayer!: Phaser.Tilemaps.TilemapLayer;
    private levelLoader!: LevelLoader;

    constructor() {
        super('GameScene');
    }

    preload() {
        this.load.spritesheet('player_sprite', '/assets/perfect_grid.png', {
            frameWidth: 413,
            frameHeight: 535
        });
        
        // Load Tiled map data
        this.load.tilemapTiledJSON('memory-fracture', '/assets/memory-fracture.json');
        
        // Load tileset images
        this.load.image('tileset_bg', '/assets/BG_1.png');
        this.load.image('tileset_bg2', '/assets/BG_2.png');
        this.load.image('tileset_bg3', '/assets/BG_3.png');
        this.load.image('tileset_terrain', '/assets/Terrain_and_Props.png');
        
        // Load audio
        this.load.audio('bgm', '/assets/Beneath_the_Stone_Pillars.mp3');
    }

    create() {
        const { width, height } = this.scale;

        // 1. Load the level
        this.levelLoader = new LevelLoader(this);
        const { tileLayer, collisionGroup } = this.levelLoader.loadMap('memory-fracture');
        this.collisionLayer = tileLayer;

        // Play background music
        const music = this.sound.add('bgm');
        music.play({ loop: true, volume: 0.5 });

        // 2. Instantiate the Player
        this.player = new Player(this, 100, 100);

        // Listen for player death event
        this.events.on('player_died', () => {
            this.resetPlayer();
        });

        // 3. Set up Collisions
        // Solid collision with the invisible object layer boxes
        this.physics.add.collider(this.player, collisionGroup);
        // Overlap with the items layer to trigger water death
        this.physics.add.overlap(this.player, this.collisionLayer);

        // 4. Setup Camera
        this.cameras.main.startFollow(this.player, true, 0.05, 0.05);
        // We lock the camera's bounds so it can only scroll horizontally.
        this.cameras.main.setBounds(0, 0, this.levelLoader.getMapWidth(), this.levelLoader.getMapHeight());

        // 5. Mockup UI (Top Right Corner)
        // We put this in a container and setScrollFactor(0) so it ignores the camera moving
        const uiContainer = this.add.container(width - 220, 20);
        uiContainer.setScrollFactor(0);

        // Dark background plate
        const uiBg = this.add.graphics();
        uiBg.fillStyle(0x000000, 0.7);
        uiBg.fillRoundedRect(0, 0, 200, 50, 8);
        uiContainer.add(uiBg);

        // Text
        const uiText = this.add.text(15, 16, 'MIND PIECES', {
            fontFamily: 'Courier',
            fontSize: '16px',
            color: '#00ffcc',
            fontStyle: 'bold'
        });
        uiContainer.add(uiText);

        // Draw 5 little slots for the shards (like the Mario Odyssey Moons)
        for (let i = 0; i < 5; i++) {
            const shardSlot = this.add.graphics();
            if (i < 2) { // Let's pretend we collected 2 so far!
                shardSlot.fillStyle(0x00ffcc, 1); // Glowing teal (Collected)
            } else {
                shardSlot.fillStyle(0x444444, 1); // Dark grey (Empty)
            }
            // Draw small diamonds
            shardSlot.fillRect(135 + (i * 12), 22, 6, 6);
            uiContainer.add(shardSlot);
        }
    }

    update(time: number, delta: number) {
        // Call the player's update loop every frame
        if (this.player) {
            this.player.update(time, delta);

            // Check if player fell off the bottom of the map
            if (this.player.y > this.levelLoader.getMapHeight() + 100) {
                this.resetPlayer();
            }
        }
    }

    private resetPlayer() {
        // Reset player position and velocity
        this.player.setPosition(100, 100);
        this.player.setVelocity(0, 0);
    }
}
