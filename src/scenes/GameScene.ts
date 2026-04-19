import * as Phaser from 'phaser';
import Player from '../entities/Player';

export default class GameScene extends Phaser.Scene {
    private player!: Player;
    private platforms!: Phaser.Physics.Arcade.StaticGroup;

    constructor() {
        super('GameScene');
    }

    preload() {
        this.load.spritesheet('player_sprite', '/assets/perfect_grid.png', {
            frameWidth: 413,
            frameHeight: 535
        });
    }

    create() {
        const { width, height } = this.scale;

        // 1. Create Platforms (Static Physics Group)
        this.platforms = this.physics.add.staticGroup();

        // Create a floor texture
        const floorKey = 'floor_rect';
        if (!this.textures.exists(floorKey)) {
            const graphics = this.add.graphics();
            graphics.fillStyle(0x666666, 1);
            graphics.fillRect(0, 0, width, 32);
            graphics.generateTexture(floorKey, width, 32);
            graphics.destroy();
        }

        // Add the floor platform
        const floor = this.platforms.create(width / 2, height - 16, floorKey);
        
        // Add some random floating platforms to jump on
        if (!this.textures.exists('plat_rect')) {
            const graphics = this.add.graphics();
            graphics.fillStyle(0x888888, 1);
            graphics.fillRect(0, 0, 150, 20);
            graphics.generateTexture('plat_rect', 150, 20);
            graphics.destroy();
        }
        
        this.platforms.create(400, 400, 'plat_rect');
        this.platforms.create(200, 300, 'plat_rect');
        this.platforms.create(500, 200, 'plat_rect');

        // Add a tall wall to test wall sliding
        if (!this.textures.exists('wall_rect')) {
            const graphics = this.add.graphics();
            graphics.fillStyle(0x777777, 1);
            graphics.fillRect(0, 0, 40, 300);
            graphics.generateTexture('wall_rect', 40, 300);
            graphics.destroy();
        }
        
        this.platforms.create(750, 300, 'wall_rect'); // Right wall
        this.platforms.create(50, 300, 'wall_rect');  // Left wall

        // 2. Instantiate the Player
        this.player = new Player(this, 100, 400);

        // 3. Set up Collisions
        this.physics.add.collider(this.player, this.platforms);

        // 4. Setup Camera
        this.cameras.main.startFollow(this.player, true, 0.05, 0.05);
        this.cameras.main.setZoom(1.2);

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
        }
    }
}
