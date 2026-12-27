import { music } from '../audio/music.js';
import { story } from '../story/StoryDirector.js';
import { STORY } from '../story/storyData.js';
import { abilityFeedback, checkpointFeedback } from '../feedback/gameFeedback.js';
import { tutorial, interactionHint } from '../systems/TutorialTracker.js';
import { SECONDARIES } from '../core/colours.js';
import { EnvironmentLayers } from '../assets/EnvironmentLayers.js';
import { registerScene, syncGame, notify, enterGame, setTutorialHint } from '../uiBridge.js';
import Phaser from 'phaser';
import { COLOURS } from '../core/colours.js';
import { GAME, PALETTE, SCENES, TEXT_STYLE, TEXTURES } from '../core/constants.js';
import { EVENTS } from '../core/events.js';
import { PUZZLE_TYPES, symbolTexture, typeForColour } from '../core/puzzleTypes.js';
import { Player } from '../entities/Player.js';
import { getLevel } from '../levels/index.js';
import { PuzzleView } from '../puzzles/PuzzleView.js';
import { burst, restoreZone } from '../puzzles/restorationEffects.js';
import { completeChapter, createWorld, isUnlocked } from '../systems/campaign.js';
import { createColourControls } from '../systems/colourControls.js';
import { ColourSystem } from '../systems/ColourSystem.js';
import { PuzzleSystem } from '../systems/PuzzleSystem.js';
import { sfx } from '../ui/js/audio.js';

const NUMBER_KEYS = ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX'];
const REACH = { x: 60, y: 60 };
const RECIPE_HELP = { purple: 'Red + Blue', green: 'Blue + Yellow', orange: 'Red + Yellow' };

/** One reusable scene; everything level-specific comes from the level config. */
export class GameScene extends Phaser.Scene {
  constructor() {
    super(SCENES.GAME);
  }

  init({ levelId, falls = 0 }) {
    this.save = this.registry.get('save');
    this.completed = this.save.load().completed;
    this.level = getLevel(isUnlocked(this.completed, levelId) ? levelId : undefined);
    this.falls = falls;
    this.finished = false;
    this.elapsed = 0;
    this.startHarmony = createWorld(this.completed).getHarmony();
    this.checkpoint = this.level.spawn;
    this.nextSealedMessage = 0;
    this.focusedView = null;
    this.lastTutorialHint = null;
  }

  create() {
    const { size, spawn } = this.level;
    // Side walls only: the bottom stays open so the player can fall into pits.
    this.physics.world.setBounds(0, 0, size.width, size.height);
    this.physics.world.setBoundsCollision(true, true, false, false);

    if (this.level.theme) this.cameras.main.setBackgroundColor(this.level.theme.sky);
    this.createBackdrop();
    const platforms = this.createPlatforms();
    // Contextual guidance replaces permanent world-space hint labels.
    this.createPuzzles(platforms);
    this.createShrine();
    const orbs = this.createOrbs();

    this.player = new Player(this, spawn.x, spawn.y);
    this.physics.add.collider(this.player, platforms);
    this.physics.add.overlap(this.player, this.shrine, () => this.enterShrine());
    this.setupColours(orbs);

    this.cameras.main
      .setBounds(0, 0, size.width, size.height)
      .startFollow(this.player, true, 0.12, 0.12)
      .setDeadzone(120, 80);

    registerScene(this);
    syncGame(this);
    enterGame();
    music.setMode('gameplay');
    story.chapter(this.level.id);
    this.events.once('shutdown', () => {
      story.dismiss();
      music.setMode('off');
    });

  }

  update(time, delta) {
    this.envLayers?.update(time, this.cameras.main.scrollX);
    if (this.finished) return;
    this.elapsed += delta / 1000;
    this.player.update(delta);
    this.updatePrompt();
    const hint = tutorial.hint();
    if (hint !== this.lastTutorialHint) {
      this.lastTutorialHint = hint;
      setTutorialHint(hint);
    }
    if (this.player.y > this.level.size.height + this.player.height) this.respawn();
  }

  createBackdrop() {
    this.hills = [];
    this.envLayers = EnvironmentLayers.mount(this, this.level.id, this.level.size.width);
    for (let x = 0; x < this.level.size.width; x += 320) {
      this.hills.push(
        this.add.circle(x + 160, GAME.HEIGHT, 190, this.level.theme?.hill ?? PALETTE.HILL).setScrollFactor(0.4, 1).setDepth(-2)
      );
    }
  }

  createPlatforms() {
    const group = this.physics.add.staticGroup();
    this.edges = [];
    for (const { x, y, w, h } of this.level.platforms) {
      const body = this.add.rectangle(x, y, w, h, this.level.theme?.stone ?? PALETTE.STONE).setOrigin(0);
      group.add(body);
      body.setVisible(false);
      this.add.tileSprite(x, y, w, h, 'platform-stone').setOrigin(0).setDepth(-1);
      // A bright lip and dark underside distinguish walkable stone from scenery.
      this.add.rectangle(x, y + 6, w, 3, 0x252d3c, 0.9).setOrigin(0).setDepth(-0.9);
      for (let left = x; left < x + w; left += 100) {
        const width = Math.min(100, x + w - left);
        this.edges.push(this.add.rectangle(left, y, width, 6, this.level.theme?.edge ?? PALETTE.STONE_EDGE).setOrigin(0).setDepth(-0.7));
      }
    }
    group.refresh();
    return group;
  }

  createHints() {
    for (const { x, y, text } of this.level.hints) {
      this.add.text(x, y, text.replace('F, then two numbers', 'F, choose two pigments'), TEXT_STYLE).setOrigin(0.5);
    }
  }

  createPuzzles(platforms) {
    this.puzzles = new PuzzleSystem();
    this.restoration = createWorld(this.completed);
    this.views = this.level.puzzles.map((config) => {
      this.puzzles.registerPuzzle(config);
      return new PuzzleView(this, config, platforms);
    });
    this.prompt = this.add.text(0, 0, 'Press E', { ...TEXT_STYLE, backgroundColor: '#141418' })
      .setOrigin(0.5)
      .setDepth(10)
      .setVisible(false);
  }

  createShrine() {
    const { x, y } = this.level.goal;
    this.shrine = this.physics.add.staticImage(x, y, TEXTURES.GATE).setOrigin(0.5, 1).refreshBody();
    this.shrine.setTint(0x666670);
    this.lockLabel = this.add.text(x, y - 112, 'Sealed', TEXT_STYLE).setOrigin(0.5);
  }

  createOrbs() {
    return this.level.orbs.map(({ colour, x, y }) => {
      const orb = this.physics.add.staticImage(x, y, TEXTURES.ORB).setTint(COLOURS[colour].hex);
      orb.setData('colour', colour);
      orb.mark = this.add.image(x, y, symbolTexture(typeForColour(colour))).setScale(0.45).setDepth(2);
      orb.caption = this.add.text(x, y - 22, COLOURS[colour].name, {
        ...TEXT_STYLE, fontSize: '13px', backgroundColor: '#18202e', padding: { x: 4, y: 2 }
      }).setOrigin(0.5).setDepth(2);
      this.tweens.add({ targets: orb, scale: 1.25, duration: 600, yoyo: true, repeat: -1 });
      return orb;
    });
  }

  /** A new ColourSystem per run, so restarting the level resets all colour state. */
  setupColours(orbs) {
    let worn = null;
    this.colours = new ColourSystem((state) => {
      if (state.selected !== worn) {
        worn = state.selected;
        this.player.wearColour(worn);
        if (worn) {
          abilityFeedback(this, this.player.x, this.player.y, worn);
          if (SECONDARIES.includes(worn)) tutorial.mark('fuse');
        }
        this.revealHidden(worn);
      }
      this.game.events.emit(EVENTS.COLOURS_CHANGED, state);
      syncGame(this);
    });
    const controls = createColourControls(this.colours);

    for (const orb of orbs) {
      this.physics.add.overlap(this.player, orb, () => this.collectOrb(orb));
    }
    this.colourControls = controls;

  }

  say(message) {
    this.game.events.emit(EVENTS.COLOUR_MESSAGE, message);
    notify(message);
  }

  collectOrb(orb) {
    if (!orb.active) return;
    const colour = orb.getData('colour');
    const { x, y } = orb;
    this.tweens.killTweensOf(orb);
    orb.mark?.destroy();
    orb.caption?.destroy();
    orb.destroy();
    if (!this.colours.unlock(colour)) return;
    tutorial.mark('collect');
    sfx.collect();
    this.colours.select(colour);
    burst(this, x, y, colour);
    this.say(`${COLOURS[colour].name} collected!`);
  }

  revealHidden(worn) {
    for (const view of this.views) {
      const { hidden, id } = view.config;
      if (hidden && !this.puzzles.isSolved(id)) view.setRevealed(worn === view.type.colour);
    }
  }

  nearbyPuzzle() {
    return this.views.find(
      ({ config }) =>
        !this.puzzles.isSolved(config.id) &&
        Math.abs(this.player.x - config.x) <= REACH.x &&
        Math.abs(this.player.body.bottom - config.y) <= REACH.y
    );
  }

  updatePrompt() {
    const view = this.nearbyPuzzle();
    if (view !== this.focusedView) {
      this.focusedView?.setFocus(false);
      view?.setFocus(true);
      this.focusedView = view ?? null;
    }
    this.prompt.setVisible(Boolean(view));
    if (view) {
      const hint = interactionHint(view.type.colour, this.colours.getSelected(),
        this.colours.getUnlockedColours(), view.config.hidden);
      if (this.prompt.text !== hint) this.prompt.setText(hint);
      this.prompt.setPosition(view.config.x, view.config.y - 137);
    }
  }

  interact() {
    if (this.finished) return;
    const view = this.nearbyPuzzle();
    if (!view) return;

    const { id, type, zone, x, y } = view.config;
    const { colour, done } = PUZZLE_TYPES[type];
    if (!this.puzzles.tryActivate(id, this.colours.getSelected()).ok) {
      const help = RECIPE_HELP[colour] ? ` (fuse ${RECIPE_HELP[colour]} with F)` : '';
      this.say(`This needs ${COLOURS[colour].name}${help}`);
      return;
    }

    tutorial.mark('solve');
    view.solve();
    sfx.solve();
    this.checkpoint = { x, y: y - 24 };
    checkpointFeedback(this, x, y);
    restoreZone(this, zone, colour, { edges: this.edges, hills: this.hills });
    this.envLayers?.revealZone(zone[0], zone[1]);
    burst(this, x, y - 70, colour, 110);
    this.say(done);

    const { solved, total } = this.puzzles.getProgress();
    this.restoration.setRegionProgress(this.level.id, solved, total);
    this.reportHarmony();
    if (solved === total) this.unlockShrine();
  }

  reportHarmony() {
    const { solved, total } = this.puzzles.getProgress();
    syncGame(this);
    this.game.events.emit(EVENTS.HARMONY_CHANGED, {
      harmony: this.restoration.getHarmony(),
      solved,
      total
    });
  }

  unlockShrine() {
    this.shrine.clearTint();
    this.lockLabel.setText('Open');
  }

  enterShrine() {
    if (this.finished) return;
    const { solved, total } = this.puzzles.getProgress();
    if (solved < total) {
      if (this.time.now >= this.nextSealedMessage) {
        this.nextSealedMessage = this.time.now + 2000;
        this.say(`The shrine is sealed: ${solved} of ${total} puzzles solved`);
      }
      return;
    }

    this.finished = true;
    sfx.shrine();
    this.physics.pause();
    this.restoration.restoreRegion(this.level.id);
    // Save before the celebration, so leaving early cannot lose the chapter.
    this.save.save({ completed: completeChapter(this.completed, this.level.id) });
    this.reportHarmony();
    this.say(STORY[this.level.id].restored);
    Object.keys(COLOURS).forEach((colour, i) => {
      this.time.delayedCall(i * 220, () =>
        burst(this, this.shrine.x - 150 + i * 60, this.shrine.y - 140, colour, 90)
      );
    });
    this.time.delayedCall(2200, () =>
      this.leaveTo(SCENES.VICTORY, {
        levelId: this.level.id,
        falls: this.falls,
        solved: total,
        harmonyGain: this.restoration.getHarmony() - this.startHarmony,
        unlocked: this.colours.getUnlockedColours(),
        elapsed: Math.floor(this.elapsed)
      })
    );
  }

  /** Falling keeps colours and solved puzzles. */
  respawn() {
    sfx.fall();
    this.falls += 1;
    this.player.body.reset(this.checkpoint.x, this.checkpoint.y);
    this.player.airborne = false;
    this.player.landingMs = 0;
    checkpointFeedback(this, this.checkpoint.x, this.checkpoint.y + 22, true);
    this.game.events.emit(EVENTS.FALLS_CHANGED, this.falls);
  }

  leaveTo(sceneKey, data) {
    this.scene.start(sceneKey, data);
  }
}
