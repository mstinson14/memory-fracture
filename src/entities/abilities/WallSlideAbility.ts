import { IAbility } from './IAbility';
import { Action } from '../../input/Action';
import type Player from '../Player';

export default class WallSlideAbility implements IAbility {
    public isUnlocked: boolean = true;
    public slideFriction: number = 50; // Max downward velocity when sliding
    public wallJumpVelocityX: number = 300;
    public wallJumpVelocityY: number = -300;
    
    private isSliding: boolean = false;

    update(player: Player, activeActions: Set<Action>, justPressedActions: Set<Action>, dt: number): void {
        if (!player.body) return;

        const body = player.body as Phaser.Physics.Arcade.Body;
        const isTouchingGround = body.touching.down || body.blocked.down;
        const isTouchingWallLeft = body.touching.left || body.blocked.left;
        const isTouchingWallRight = body.touching.right || body.blocked.right;
        
        const isTouchingWall = isTouchingWallLeft || isTouchingWallRight;

        // Reset slide state if on ground or no longer on wall
        if (isTouchingGround || !isTouchingWall) {
            this.isSliding = false;
            return;
        }

        // If we are near the apex of the jump (or falling) and touching a wall, start sliding
        if (body.velocity.y > -150 && isTouchingWall) {
            this.isSliding = true;
            
            // Apply friction (cap the fall speed)
            if (body.velocity.y > this.slideFriction) {
                player.setVelocityY(this.slideFriction);
            } else if (body.velocity.y < 0) {
                // If they hit the wall while still moving up, kill their upward momentum slightly faster
                player.setVelocityY(body.velocity.y * 0.9);
            }
        }

        // Handle Wall Jump
        if (this.isSliding && justPressedActions.has(Action.JUMP)) {
            // Jump away from the wall
            const jumpDirection = isTouchingWallLeft ? 1 : -1;
            player.setVelocity(this.wallJumpVelocityX * jumpDirection, this.wallJumpVelocityY);
            
            // Force player to flip based on jump direction
            player.setFlipX(jumpDirection < 0);
            
            this.isSliding = false;
        }
    }

    // For testing
    public getIsSliding() { return this.isSliding; }
}
