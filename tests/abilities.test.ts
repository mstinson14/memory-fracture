import { describe, it, expect, beforeEach, vi } from 'vitest';
import DoubleJumpAbility from '../src/entities/abilities/DoubleJumpAbility';
import DashAbility from '../src/entities/abilities/DashAbility';
import WallSlideAbility from '../src/entities/abilities/WallSlideAbility';
import { Action } from '../src/input/Action';

// We mock the player object so we don't need to boot up the entire Phaser game engine just to test math!
class MockPlayer {
    body = {
        touching: { down: false, left: false, right: false },
        blocked: { down: false, left: false, right: false },
        velocity: { y: 0 },
        setAllowGravity: vi.fn()
    };
    
    // Track what methods were called
    setVelocityY = vi.fn();
    setVelocityX = vi.fn();
    setVelocity = vi.fn();
    setFlipX = vi.fn();
    
    flipX = false;
    getJumpVelocity = () => -300;
}

describe('DoubleJumpAbility', () => {
    let ability: DoubleJumpAbility;
    let player: any;
    let activeActions: Set<Action>;
    let justPressed: Set<Action>;

    beforeEach(() => {
        ability = new DoubleJumpAbility();
        player = new MockPlayer();
        activeActions = new Set();
        justPressed = new Set();
    });

    it('should reset jumps when touching the ground', () => {
        player.body.touching.down = true; // Pretend we are on the ground
        ability.update(player, activeActions, justPressed, 16);
        expect(ability.getCurrentJumps()).toBe(0);
    });

    it('should allow a first jump from the ground', () => {
        player.body.touching.down = true;
        justPressed.add(Action.JUMP);
        
        ability.update(player, activeActions, justPressed, 16);
        
        expect(player.setVelocityY).toHaveBeenCalledWith(-300);
        expect(ability.getCurrentJumps()).toBe(1);
    });

    it('should allow a second jump in the air', () => {
        // First jump
        player.body.touching.down = true;
        justPressed.add(Action.JUMP);
        ability.update(player, activeActions, justPressed, 16);
        
        // Now we are in the air for the second frame
        player.body.touching.down = false;
        ability.update(player, activeActions, justPressed, 16);
        
        expect(player.setVelocityY).toHaveBeenCalledTimes(2);
        expect(ability.getCurrentJumps()).toBe(2);
    });

    it('should NOT allow a third jump in the air', () => {
        // 1. First jump from ground
        player.body.touching.down = true;
        justPressed.add(Action.JUMP);
        ability.update(player, activeActions, justPressed, 16);
        
        // 2. Second jump in air
        player.body.touching.down = false;
        ability.update(player, activeActions, justPressed, 16);
        
        // 3. Attempt third jump in air
        ability.update(player, activeActions, justPressed, 16);
        
        // It should only have applied jump velocity twice (maxJumps = 2)
        expect(player.setVelocityY).toHaveBeenCalledTimes(2);
    });
});

describe('DashAbility', () => {
    let ability: DashAbility;
    let player: any;
    let activeActions: Set<Action>;
    let justPressed: Set<Action>;

    beforeEach(() => {
        ability = new DashAbility();
        player = new MockPlayer();
        activeActions = new Set();
        justPressed = new Set();
    });

    it('should trigger dash when dash action is pressed', () => {
        justPressed.add(Action.DASH);
        ability.update(player, activeActions, justPressed, 16);
        
        expect(ability.getIsDashing()).toBe(true);
        expect(player.body.setAllowGravity).toHaveBeenCalledWith(false);
    });

    it('should set horizontal velocity and ignore Y velocity while dashing', () => {
        justPressed.add(Action.DASH);
        ability.update(player, activeActions, justPressed, 16); // Start Dash
        
        // Next frame, even without pressing dash, we should still be locked into dash velocity
        justPressed.clear();
        ability.update(player, activeActions, justPressed, 16);
        
        // Because flipX is false, we dash right (positive speed)
        expect(player.setVelocity).toHaveBeenCalledWith(ability.dashSpeed, 0);
    });

    it('should respect the dash cooldown', () => {
        // Start dash
        justPressed.add(Action.DASH);
        ability.update(player, activeActions, justPressed, 16);
        
        // Fast forward time so dash ends, but cooldown is still active
        // Dash is 150ms, cooldown is 1000ms. We pass 200ms.
        justPressed.clear();
        ability.update(player, activeActions, justPressed, 200);
        
        // Now try to dash again immediately
        justPressed.add(Action.DASH);
        ability.update(player, activeActions, justPressed, 16);
        
        // Because cooldownTimer > 0, it should not start a new dash
        expect(ability.getIsDashing()).toBe(false);
        expect(ability.getCooldown()).toBeGreaterThan(0);
    });
});

describe('WallSlideAbility', () => {
    let ability: WallSlideAbility;
    let player: any;
    let activeActions: Set<Action>;
    let justPressed: Set<Action>;

    beforeEach(() => {
        ability = new WallSlideAbility();
        player = new MockPlayer();
        activeActions = new Set();
        justPressed = new Set();
    });

    it('should start sliding when touching a wall near jump apex', () => {
        player.body.touching.right = true;
        player.body.velocity.y = -100; // Near apex
        
        ability.update(player, activeActions, justPressed, 16);
        
        expect(ability.getIsSliding()).toBe(true);
        // It should dampen the upward velocity since y < 0
        expect(player.setVelocityY).toHaveBeenCalledWith(-90); // -100 * 0.9
    });

    it('should apply friction to cap fall speed', () => {
        player.body.touching.left = true;
        player.body.velocity.y = 100; // Falling fast
        
        ability.update(player, activeActions, justPressed, 16);
        
        expect(ability.getIsSliding()).toBe(true);
        expect(player.setVelocityY).toHaveBeenCalledWith(ability.slideFriction);
    });

    it('should wall jump away from the wall', () => {
        // First get into sliding state
        player.body.touching.left = true;
        player.body.velocity.y = 10;
        ability.update(player, activeActions, justPressed, 16);
        
        // Now press jump
        justPressed.add(Action.JUMP);
        ability.update(player, activeActions, justPressed, 16);
        
        // Because touching left wall, jumpDirection is 1 (jump right)
        expect(player.setVelocity).toHaveBeenCalledWith(ability.wallJumpVelocityX * 1, ability.wallJumpVelocityY);
        // Should flip character left to face away from the left wall (wait, jumpDirection < 0 is false, so flipX = false)
        expect(player.setFlipX).toHaveBeenCalledWith(false);
        expect(ability.getIsSliding()).toBe(false);
    });
});
