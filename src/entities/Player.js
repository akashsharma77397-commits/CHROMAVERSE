import Phaser from 'phaser';
import { PLAYER, playerTexture, TEXTURES } from '../core/constants.js';
import { input } from '../input.js';
import { sfx } from '../ui/js/audio.js';
import { chooseRangPose } from './RangAnimation.js';
import { stepFeedback } from '../feedback/gameFeedback.js';
import { tutorial } from '../systems/TutorialTracker.js';
import { createJumpState, stepJump } from './jumpLogic.js';



export class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, TEXTURES.PLAYER);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setCollideWorldBounds(true);
    this.body.setSize(24, 44);
    this.body.setMaxVelocityY(PLAYER.MAX_FALL);

    this.jumpState = createJumpState();
    this.canCutJump = false;
    this.rangBase = TEXTURES.PLAYER;
    this.pose = null;
    this.wasGrounded = false;
    this.landingMs = 0;
  }

  /** All textures share one size, so the physics body is unaffected. */
  wearColour(colour) {
    this.rangBase = playerTexture(colour);
    this.anims.stop();
    this.pose = null;
    this.setTexture(this.rangBase);
  }

  update(delta) {
    const direction = Number(input.down('right')) - Number(input.down('left'));
    this.setVelocityX(direction * PLAYER.SPEED);
    if (direction !== 0) this.setFlipX(direction < 0);
    if (direction) tutorial.mark('move');
    const pressed = input.consumeJump();
    const grounded = this.body.blocked.down;
    if (grounded && !this.wasGrounded && this.airborne) {
      this.landingMs = 120;
      stepFeedback(this.scene, this.x, this.body.bottom, 'land');
    }
    this.wasGrounded = grounded;
    if (!grounded) this.airborne = true;
    else this.airborne = false;
    this.landingMs = Math.max(0, this.landingMs - delta);
    this.jumpState = stepJump(this.jumpState, { grounded, pressed, delta });

    if (this.jumpState.jump) {
      tutorial.mark('jump');
      stepFeedback(this.scene, this.x, this.body.bottom, 'jump');
      sfx.jump();
      this.setVelocityY(PLAYER.JUMP_VELOCITY);
      this.canCutJump = true;
    }

    const pose = this.jumpState.jump ? 'rise' : chooseRangPose(grounded, this.body.velocity.y, direction, this.landingMs);
    if (pose !== this.pose) {
      this.pose = pose;
      this.anims.stop();
      if (pose === 'idle' || pose === 'run') this.anims.play(this.rangBase + '-' + pose, true);
      else this.setTexture(this.rangBase + '-' + pose);
    }
    const held = input.down('jump');
    if (this.canCutJump && !held && this.body.velocity.y < 0) {
      this.setVelocityY(this.body.velocity.y * PLAYER.JUMP_CUT);
      this.canCutJump = false;
    }
  }
}
