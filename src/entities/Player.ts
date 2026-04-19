import * as Phaser from 'phaser';
import { InputManager } from '../input/InputManager';
import { Action } from '../input/Action';
import PlayerAbilities from './PlayerAbilities';
import DashAbility from './abilities/DashAbility';
import DoubleJumpAbility from './abilities/DoubleJumpAbility';
import WallSlideAbility from './abilities/WallSlideAbility';

export default class Player extends Phaser.Physics.Arcade.Sprite {
    private inputManager: InputManager;
    private abilities: PlayerAbilities;
    
    private speed: number = 200;
    private jumpVelocity: number = -350;

    constructor(scene: Phaser.Scene, x: number, y: number) {
        super(scene, x, y, 'player_sprite');

        // Add this sprite to the scene and enable physics
        scene.add.existing(this);
        scene.physics.add.existing(this);

        // Scale to a reasonable size for the new sliced frames (327x512)
        this.setScale(0.15);

        // Physics body setup
        this.setCollideWorldBounds(true);
        this.setBounce(0);
        this.setDragX(1000); // Friction so we stop when releasing keys

        // Shrink the hitbox to 50% width and center it
        const body = this.body as Phaser.Physics.Arcade.Body;
        body.setSize(this.width * 0.5, this.height);
        body.setOffset(this.width * 0.25, 0);

        // Setup Input Manager
        this.inputManager = new InputManager(scene);
        
        // Bind WASD and Arrows
        this.inputManager.bindKey(Phaser.Input.Keyboard.KeyCodes.LEFT, Action.MOVE_LEFT);
        this.inputManager.bindKey(Phaser.Input.Keyboard.KeyCodes.A, Action.MOVE_LEFT);
        this.inputManager.bindKey(Phaser.Input.Keyboard.KeyCodes.RIGHT, Action.MOVE_RIGHT);
        this.inputManager.bindKey(Phaser.Input.Keyboard.KeyCodes.D, Action.MOVE_RIGHT);
        this.inputManager.bindKey(Phaser.Input.Keyboard.KeyCodes.UP, Action.JUMP);
        this.inputManager.bindKey(Phaser.Input.Keyboard.KeyCodes.W, Action.JUMP);
        this.inputManager.bindKey(Phaser.Input.Keyboard.KeyCodes.SPACE, Action.JUMP);
        this.inputManager.bindKey(Phaser.Input.Keyboard.KeyCodes.SHIFT, Action.DASH);

        // Setup Backpack (Abilities)
        this.abilities = new PlayerAbilities();
        this.abilities.register('dash', new DashAbility());
        this.abilities.register('doubleJump', new DoubleJumpAbility());
        this.abilities.register('wallSlide', new WallSlideAbility());

        this.createAnimations();
    }

    // Expose jump velocity so abilities can use it
    public getJumpVelocity(): number { return this.jumpVelocity; }

    update(time: number, delta: number) {
        if (!this.body) return;

        const activeActions = this.inputManager.getActiveActions();
        
        // Calculate justPressed logic. 
        // In a real game you'd cache this per frame, but doing it directly here for simplicity
        const justPressedActions = new Set<Action>();
        for (const action of [Action.JUMP, Action.DASH]) {
            if (this.inputManager.isActionJustPressed(action)) {
                justPressedActions.add(action);
            }
        }

        // Base Horizontal Movement (Only apply if not dashing)
        const dash = this.abilities.get<DashAbility>('dash');
        let isRunning = false;

        if (!dash || !dash.getIsDashing()) {
            if (activeActions.has(Action.MOVE_LEFT)) {
                this.setVelocityX(-this.speed);
                this.setFlipX(true);
                isRunning = true;
            } else if (activeActions.has(Action.MOVE_RIGHT)) {
                this.setVelocityX(this.speed);
                this.setFlipX(false);
                isRunning = true;
            } else {
                this.setAccelerationX(0); // Let drag stop us
            }
        }

        // Handle animations
        const isTouchingGround = this.body.touching.down || this.body.blocked.down;
        const dashAb = this.abilities.get<DashAbility>('dash');
        const wallSlideAb = this.abilities.get<WallSlideAbility>('wallSlide');

        // Handle landing state
        if (isTouchingGround && !(this as any).wasTouchingGround) {
            (this as any).landingTimer = 150; // Show landing frame for 150ms
        }
        (this as any).wasTouchingGround = isTouchingGround;
        if ((this as any).landingTimer > 0) {
            (this as any).landingTimer -= delta;
        }

        if (dashAb && dashAb.getIsDashing()) {
            this.anims.play('dash', true);
        } else if (wallSlideAb && (wallSlideAb as any).isSliding) {
            this.anims.play('wall_slide', true);
            if (this.body.blocked.right) {
                this.setFlipX(true);
            } else if (this.body.blocked.left) {
                this.setFlipX(false);
            }
        } else if (!isTouchingGround) {
            this.anims.stop();
            if (this.body.velocity.y < -300) {
                this.setFrame(4); // Frame 1: Take off
            } else if (this.body.velocity.y <= 0) {
                this.setFrame(5); // Frame 2: Ascending to top
            } else {
                this.setFrame(6); // Frame 3: Falling
            }
        } else if ((this as any).landingTimer > 0 && !isRunning) {
            this.anims.stop();
            this.setFrame(7); // Landing
        } else if (isRunning) {
            this.anims.play('run', true);
        } else {
            this.anims.play('idle', true);
        }

        // Base Jump (Handled by DoubleJumpAbility to track counts correctly)
        // Update all abilities
        this.abilities.update(this, activeActions, justPressedActions, delta);
    }

    private createAnimations() {
        if (!this.scene.anims.exists('run')) {
            this.scene.anims.create({
                key: 'run',
                frames: this.scene.anims.generateFrameNumbers('player_sprite', { start: 0, end: 3 }),
                frameRate: 10,
                repeat: -1
            });
            this.scene.anims.create({
                key: 'jump',
                frames: this.scene.anims.generateFrameNumbers('player_sprite', { start: 4, end: 7 }),
                frameRate: 10,
                repeat: 0
            });
            this.scene.anims.create({
                key: 'dash',
                frames: this.scene.anims.generateFrameNumbers('player_sprite', { start: 8, end: 11 }),
                frameRate: 15,
                repeat: 0
            });
            this.scene.anims.create({
                key: 'wall_slide',
                frames: [ { key: 'player_sprite', frame: 12 } ],
                frameRate: 10
            });
            this.scene.anims.create({
                key: 'idle',
                frames: [ { key: 'player_sprite', frame: 13 } ],
                frameRate: 10
            });
        }
    }
}
