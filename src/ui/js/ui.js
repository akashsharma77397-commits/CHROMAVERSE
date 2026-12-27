/**
 * CHROMAVERSE — Portable UI Controller
 * Pure vanilla ES module driving all 8 screens, accessible keyboard navigation,
 * live key rebinding, fusion interaction, HUD sync, and Phaser integration hooks.
 */

import {
  CHAPTERS,
  COLOURS,
  COLOUR_ORDER,
  FUSION_RECIPES,
  ICONS,
  PRIMARY_COLOURS,
  SCREENS,
  getRangoliRingSVG,
  resolveFusion,
} from './config.js';
import { sfx } from './audio.js';
import { lockedColourHint } from '../../systems/TutorialTracker.js';
import { GulalParticles } from './effects.js';
import { uiStore } from './state.js';

const HUD_RING_CIRCUMFERENCE = 2 * Math.PI * 26;      // 163.36
const COMPLETE_RING_CIRCUMFERENCE = 2 * Math.PI * 56; // 351.86

function $(id) {
  return document.getElementById(id);
}

function renderSwatchHTML(colourId, { size = '', locked = false, showPattern = true } = {}) {
  const c = COLOURS[colourId];
  const sizeClass = size ? `cv-swatch--${size}` : '';
  if (locked || !c) {
    return `<div class="cv-swatch ${sizeClass} is-locked" aria-hidden="true">${c ? ICONS[c.id] : ICONS.lock}</div>`;
  }
  const pat = showPattern ? c.patternClass : '';
  return `<div class="cv-swatch ${sizeClass} ${c.inkClass} ${pat}" style="--swatch-color:${c.hex}" aria-hidden="true">${ICONS[c.id]}</div>`;
}

export class ChromaverseUIController {
  constructor() {
    this.root = $('chromaverse-app');
    this.particles = new GulalParticles($('cv-particle-canvas'));
    this.toastTimer = null;
    this.loadingTimer = null;
    this.tipTimer = null;
    this.listeningKeyId = null;
    this.confirmResetArm = false;
    this.confirmResetTimer = null;

    // Integration configuration (Phaser owns input & state by default)
    this.handleShortcuts = false;
    this.handlers = {};
    this.colourSystem = null;
    this.autoStartLoading = false;

    sfx.bindSettings(() => uiStore.get().settings);
  }

  configure({ handleShortcuts, autoStartLoading } = {}) {
    if (typeof handleShortcuts === 'boolean') {
      this.handleShortcuts = handleShortcuts;
    }
    if (typeof autoStartLoading === 'boolean') {
      this.autoStartLoading = autoStartLoading;
    }
  }

  bindHandlers(handlers = {}) {
    this.handlers = { ...this.handlers, ...handlers };
  }

  connectColourSystem(colourSystem) {
    this.colourSystem = colourSystem || null;
    this.syncFromColourSystem();
  }

  syncFromColourSystem() {
    if (!this.colourSystem) return;
    const cs = this.colourSystem;
    const unlockedRaw =
      typeof cs.getUnlockedColours === 'function'
        ? cs.getUnlockedColours()
        : Array.isArray(cs.unlockedColours)
          ? cs.unlockedColours
          : [];
    const activeRaw =
      typeof cs.getSelected === 'function'
        ? cs.getSelected()
        : cs.currentColour ?? null;

    const unlocked = unlockedRaw.filter((id) => COLOUR_ORDER.includes(id));
    const currentColour = activeRaw && COLOURS[activeRaw] ? activeRaw : null;
    uiStore.patch({ unlockedColours: unlocked, currentColour }, 'colour-system-sync');
  }

  init() {
    this.injectStaticIcons();

    this.bindEvents();
    this.syncAll(uiStore.get());
    this.particles.start();

    uiStore.subscribe((state) => this.syncAll(state));

  }

  // Imperative methods for the game's centralized keyboard handler
  isRebindingKey() {
    return Boolean(this.listeningKeyId);
  }

  isModalOpen() {
    return ['pause', 'settings', 'fusion', 'chapter-complete'].includes(uiStore.get().activeScreen);
  }

  togglePause() {
    const active = uiStore.get().activeScreen;
    if (active === 'hud') {
      sfx.click();
      this.handlers.onPause?.();
      return true;
    }
    if (active === 'pause') {
      sfx.click();
      this.handlers.onResume?.();
      return true;
    }
    return false;
  }

  toggleFusion() {
    const active = uiStore.get().activeScreen;
    if (active === 'hud') {
      sfx.click();
      this.goToScreen('fusion');
      return true;
    }
    if (active === 'fusion') {
      sfx.click();
      this.closeActiveModal();
      return true;
    }
    return false;
  }

  closeActiveModal() {
    const { activeScreen, previousScreen } = uiStore.get();
    if (activeScreen === 'pause') {
      this.handlers.onResume?.();
      return true;
    }
    if (activeScreen === 'fusion' || activeScreen === 'settings') {
      this.goToScreen(previousScreen === 'pause' ? 'pause' : previousScreen === 'hud' ? 'hud' : 'menu');
      return true;
    }
    return false;
  }

  selectColourBySlot(slotNumber) {
    const idx = Number(slotNumber) - 1;
    const colourId = COLOUR_ORDER[idx];
    if (!colourId) return false;
    const state = uiStore.get();
    if (!state.unlockedColours.includes(colourId)) {
      sfx.warning();
      this.showToast(lockedColourHint(colourId));
      return false;
    }
    this.selectColour(colourId);
    return true;
  }

  selectColour(colourId) {
    const idx = COLOUR_ORDER.indexOf(colourId);
    if (idx < 0) return;
    sfx.selectColour(idx);
    if (this.colourSystem && typeof this.colourSystem.select === 'function') {
      this.colourSystem.select(colourId);
      this.syncFromColourSystem();
    } else if (typeof this.handlers.onSelectColour === 'function') {
      this.handlers.onSelectColour(colourId);
    } else { return; }
    this.showToast(`Equipped ${COLOURS[colourId].name} · ${COLOURS[colourId].abilityShort}`);
  }



  injectStaticIcons() {
    const loadingMandala = $('loading-mandala');
    if (loadingMandala) loadingMandala.innerHTML = getRangoliRingSVG('cv-mandala cv-spin-slow');

    const fusionMandala = $('fusion-mandala-ring');
    if (fusionMandala) fusionMandala.innerHTML = getRangoliRingSVG('cv-vessel-ring cv-spin-slow');

    const objectiveIcon = $('hud-objective-icon');
    if (objectiveIcon) objectiveIcon.innerHTML = ICONS.compass;

    const pauseBtn = $('btn-hud-pause');
    if (pauseBtn) pauseBtn.innerHTML = ICONS.pause;

    document.querySelectorAll('[data-action="close-modal"]').forEach((btn) => {
      if (btn.classList.contains('cv-btn-icon')) btn.innerHTML = ICONS.close;
    });
  }

  showToast(message) {
    const toast = $('cv-toast');
    const live = $('cv-sr-live');
    if (live) live.textContent = message;
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 2400);
  }

  /* ------------------------------------------------------------------------
     Screen Routing
     ------------------------------------------------------------------------ */
  goToScreen(screenId, { recordPrevious = true } = {}) {
    const valid = SCREENS.some((s) => s.id === screenId);
    if (!valid) return;

    const cur = uiStore.get().activeScreen;
    const patch = { activeScreen: screenId };
    if (recordPrevious && cur !== screenId && (!['pause', 'settings', 'fusion', 'chapter-complete'].includes(cur) || (cur === 'pause' && ['settings','fusion'].includes(screenId)))) {
      patch.previousScreen = cur;
    }
    uiStore.patch(patch, 'screen');
    this.focusPrimaryControl(screenId);
  }

  focusPrimaryControl(screenId) {
    window.setTimeout(() => {
      const container = $(`screen-${screenId}`);
      if (!container) return;
      const target = container.querySelector('.cv-btn-primary, .cv-menu-item.is-primary, button:not(:disabled)');
      if (target && document.activeElement !== document.body && !container.contains(document.activeElement)) {
        target.focus({ preventScroll: true });
      }
    }, 60);
  }

  syncAll(state) {
    sfx.updateSettings();
    // Root accessibility attributes
    this.root.dataset.highContrast = String(Boolean(state.settings.highContrast));
    this.root.dataset.reducedMotion = String(Boolean(state.settings.reducedMotion));
    this.root.dataset.cbPatterns = String(Boolean(state.settings.colorBlindPatterns));

    // Active screen visibility
    SCREENS.forEach((s) => {
      const el = $(`screen-${s.id}`);
      if (el) el.classList.toggle('is-active', state.activeScreen === s.id);
    });

    // Particle intensity follows screen context
    const particleMode =
      state.activeScreen === 'victory'
        ? 'celebration'
        : state.activeScreen === 'menu' || state.activeScreen === 'loading' || state.activeScreen === 'chapter-complete'
          ? 'subtle'
          : 'off';
    this.particles.configure({
      mode: particleMode,
      reducedMotion: state.settings.reducedMotion,
      quality: state.settings.graphicsQuality,
    });

    // Prototype switcher active tab


    // Per-screen sync
    this.syncMenu(state);
    this.syncHUD(state);
    this.syncFusion(state);
    this.syncPause(state);
    this.syncSettings(state);
    this.syncChapterComplete(state);
    this.syncVictory(state);
  }

  syncMenu(state) {
    const chapter = uiStore.getCurrentChapter();
    const contBtn = $('btn-menu-continue');
    const contMeta = $('menu-continue-meta');
    if (contBtn) contBtn.disabled = !state.hasSavedRun;
    if (contMeta) {
      contMeta.textContent = state.hasSavedRun
        ? `Ch. ${chapter.id} · ${Math.round(state.harmony)}%`
        : 'No save yet';
    }
  }

  syncHUD(state) {
    const chapter = uiStore.getCurrentChapter();
    const chNum = $('hud-chapter-number');
    const chName = $('hud-chapter-name');
    const objText = $('hud-objective-text');
    if (chNum) chNum.textContent = chapter.numberLabel;
    if (chName) chName.textContent = chapter.name;
    if (objText) objText.textContent = (state.customObjective || chapter.objective) + (state.settings.showHints ? ' · E Interact · F Fusion' : '');

    // Harmony circular ring
    const harmony = Math.max(0, Math.min(100, Math.round(state.harmony)));
    const arc = $('hud-harmony-arc');
    const val = $('hud-harmony-percent');
    const summary = $('hud-unlocked-summary');
    if (val) val.textContent = `${harmony}%`;
    if (summary) summary.textContent = `${state.unlockedColours.length} of 6 colours`;
    if (arc) {
      const offset = HUD_RING_CIRCUMFERENCE * (1 - harmony / 100);
      arc.style.strokeDashoffset = String(offset.toFixed(2));
      arc.style.stroke = harmony >= 100 ? '#31bd7e' : harmony >= 50 ? '#f5bc38' : '#9d72f5';
    }

    // Mute button icon
    const muteBtn = $('btn-hud-mute');
    if (muteBtn) {
      muteBtn.innerHTML = state.settings.muted ? ICONS.soundOff : ICONS.soundOn;
      muteBtn.setAttribute('aria-pressed', String(state.settings.muted));
    }

    // Active colour readout (handles null safely before first pigment is collected)
    const active = state.currentColour ? COLOURS[state.currentColour] : null;
    const swatchEl = $('hud-active-swatch');
    if (swatchEl) {
      swatchEl.outerHTML = renderSwatchHTML(active ? active.id : null, {
        size: 'lg',
        locked: !active,
      }).replace('class="cv-swatch', 'id="hud-active-swatch" class="cv-swatch');
    }
    const nameEl = $('hud-active-name');
    const abilityEl = $('hud-active-ability');
    if (nameEl) nameEl.textContent = active ? `${active.name} · ${active.motifName}` : 'No colour active';
    if (abilityEl) abilityEl.textContent = active ? active.abilityShort : 'Collect a pigment in the world';

    // Unlocked colour palette dock
    const dock = $('hud-palette-dock');
    if (dock) {
      dock.innerHTML = COLOUR_ORDER.map((id) => {
        const c = COLOURS[id];
        const unlocked = state.unlockedColours.includes(id);
        const selected = state.currentColour === id && unlocked;
        return `
          <button
            type="button"
            class="cv-colour-slot ${selected ? 'is-selected' : ''} ${unlocked ? '' : 'is-locked'}"
            style="--slot-color:${c.hex}"
            role="radio"
            aria-checked="${selected}"
            aria-label="${c.name} (${c.motifName})${unlocked ? `, key ${c.hotkey}, ${c.abilityShort}` : ', locked'}"
            data-select-colour="${c.id}"
            aria-disabled="${!unlocked}"
            title="${unlocked ? c.abilityShort : lockedColourHint(id)}"
          >
            ${renderSwatchHTML(c.id, { size: 'sm', locked: !unlocked })}
            <span class="cv-colour-slot-name">${c.name}</span>
            <span class="cv-colour-slot-key">${unlocked ? c.hotkey : 'Locked'}</span>
          </button>
        `;
      }).join('');
    }

    const tutorial = $('hud-tutorial');
    if (tutorial) tutorial.hidden = !tutorial.textContent || !state.settings.showHints;

    // Hints visibility toggle
    const hints = $('hud-keyboard-hints');
    if (hints) hints.classList.toggle('is-hidden', !state.settings.showHints);
  }

  syncFusion(state) {
    const renderList = (slotKey, targetId) => {
      const container = $(targetId);
      if (!container) return;
      container.innerHTML = PRIMARY_COLOURS.map((id) => {
        const c = COLOURS[id];
        const isActive = state[slotKey] === id;
        return `
          <button
            type="button"
            class="cv-fusion-primary-btn ${isActive ? 'is-active' : ''}"
            style="--slot-color:${c.hex}"
            role="radio"
            aria-checked="${isActive}"
            data-fusion-slot="${slotKey}"
            data-colour-id="${id}"
          >
            ${renderSwatchHTML(id, { size: 'sm' })}
            <span>
              <span class="cv-name">${c.name} · ${c.motifName}</span>
              <span class="cv-role">${state.unlockedColours.includes(id) ? c.abilityShort : 'Find this pigment first'}</span>
            </span>
          </button>
        `;
      }).join('');
    };

    renderList('fusionA', 'fusion-list-a');
    renderList('fusionB', 'fusion-list-b');

    const result = resolveFusion(state.fusionA, state.fusionB);
    const resSwatch = $('fusion-result-swatch');
    const resName = $('fusion-result-name');
    const resFormula = $('fusion-result-formula');
    const resDesc = $('fusion-result-desc');
    const confirmBtn = $('btn-fuse-confirm');
    const bloom = $('fusion-bloom');

    if (result) {
      const alreadyUnlocked = state.unlockedColours.includes(result.id);
      const hasPrimaryA = state.unlockedColours.includes(state.fusionA);
      const hasPrimaryB = state.unlockedColours.includes(state.fusionB);
      const connectedToGame = Boolean(this.colourSystem || this.handlers.onRequestFusion);
      const canFuse = connectedToGame && hasPrimaryA && hasPrimaryB;

      if (resSwatch) {
        resSwatch.outerHTML = renderSwatchHTML(result.id, { size: 'lg' }).replace(
          'class="cv-swatch',
          'id="fusion-result-swatch" class="cv-swatch'
        );
      }
      if (resName) resName.textContent = `${result.name} · ${result.motifName}`;
      if (resFormula) resFormula.textContent = `${COLOURS[state.fusionA].name} + ${COLOURS[state.fusionB].name}`;
      if (resDesc) {
        resDesc.textContent = canFuse
          ? result.abilityLong
          : `Collect ${[state.fusionA, state.fusionB].filter(id => !state.unlockedColours.includes(id)).map(id => COLOURS[id].name).join(' and ')} to fuse ${result.name}.`;
      }
      if (bloom) bloom.style.setProperty('--bloom-color', result.hex);
      if (confirmBtn) {
        confirmBtn.disabled = !canFuse;
        confirmBtn.textContent = !canFuse
          ? `Requires ${COLOURS[state.fusionA].name} + ${COLOURS[state.fusionB].name}`
          : alreadyUnlocked
            ? `Equip ${result.name}`
            : `Fuse ${result.name}`;
      }
    } else {
      if (resSwatch) {
        resSwatch.outerHTML = renderSwatchHTML(null, { size: 'lg', locked: true }).replace(
          'class="cv-swatch',
          'id="fusion-result-swatch" class="cv-swatch'
        );
      }
      if (resName) resName.textContent = 'Select two colours';
      if (resFormula) resFormula.textContent = `${COLOURS[state.fusionA].name} + ${COLOURS[state.fusionB].name}`;
      if (resDesc) resDesc.textContent = 'Choose two different primary pigments to reveal a secondary power.';
      if (confirmBtn) {
        confirmBtn.disabled = true;
        confirmBtn.textContent = 'Choose Two Distinct Pigments';
      }
    }

    const codex = $('fusion-codex');
    if (codex) {
      codex.innerHTML = FUSION_RECIPES.map((recipe) => {
        const res = COLOURS[recipe.result];
        const unlocked = state.unlockedColours.includes(res.id);
        return `
          <button
            type="button"
            class="cv-codex-item"
            data-preset-fusion="${recipe.a},${recipe.b}"
          >
            ${renderSwatchHTML(res.id, { size: 'sm', locked: !unlocked })}
            <span class="cv-codex-text">
              <span class="cv-codex-name">${res.name}</span>
              <span class="cv-codex-meta">${COLOURS[recipe.a].name} + ${COLOURS[recipe.b].name} · ${unlocked ? 'Unlocked' : 'Fuse to unlock'}</span>
            </span>
          </button>
        `;
      }).join('');
    }
  }

  syncPause(state) {
    const ch = uiStore.getCurrentChapter();
    const title = $('pause-title');
    const harmony = $('pause-harmony-val');
    const colours = $('pause-colours-val');
    const chVal = $('pause-chapter-val');
    if (title) title.textContent = ch.name;
    if (harmony) harmony.textContent = `${Math.round(state.harmony)}%`;
    if (colours) colours.textContent = `${state.unlockedColours.length} / 6`;
    if (chVal) chVal.textContent = `${ch.id} / ${CHAPTERS.length}`;
  }

  syncSettings(state) {
    const s = state.settings;
    const setRange = (inputId, valId, value) => {
      const inp = $(inputId);
      const val = $(valId);
      if (inp) inp.value = String(value);
      if (val) val.textContent = `${value}%`;
    };
    setRange('opt-master-vol', 'val-master-vol', s.masterVolume);
    setRange('opt-music-vol', 'val-music-vol', s.musicVolume);
    setRange('opt-sfx-vol', 'val-sfx-vol', s.sfxVolume);

    document.querySelectorAll('#opt-quality button').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.quality === s.graphicsQuality);
    });

    const setSwitch = (id, checked) => {
      const el = $(id);
      if (el) el.setAttribute('aria-checked', String(Boolean(checked)));
    };
    setSwitch('opt-music-muted', s.musicMuted);
    setSwitch('opt-sfx-muted', s.sfxMuted);
    setSwitch('opt-reduced-motion', s.reducedMotion);
    setSwitch('opt-high-contrast', s.highContrast);
    setSwitch('opt-cb-patterns', s.colorBlindPatterns);
    setSwitch('opt-show-hints', s.showHints);

    const tbody = $('controls-tbody');
    if (tbody) tbody.innerHTML = [
      ['Move left', 'A / ←'], ['Move right', 'D / →'], ['Jump', 'W / ↑ / Space'],
      ['Interact', 'E'], ['Colour fusion', 'F'], ['Select colour', '1–6'],
      ['Pause', 'Escape'], ['Restart chapter', 'R']
    ].map(([label, keys]) => `<tr><td>${label}</td><td>${keys}</td></tr>`).join('');
    const reset = $('btn-reset-controls');
    if (reset) reset.hidden = true;

  }

  syncChapterComplete(state) {
    const ch = uiStore.getCurrentChapter();
    const data = state.summary;
    const set = (id, text) => { const node = $(id); if (node) node.textContent = text; };
    set('complete-kicker', `${ch.numberLabel} Restored`);
    set('complete-title', ch.name);
    set('complete-harmony-percent', `${state.harmony}%`);
    set('complete-gain-label', `+${data?.harmonyGain ?? 0}% World Harmony restored`);
    set('complete-stat-colours', String(data?.unlocked?.length ?? 0));
    set('complete-stat-mechs', String(data?.solved ?? 0));
    set('complete-stat-time', data?.elapsed == null ? '—' : `${Math.floor(data.elapsed / 60)}:${String(data.elapsed % 60).padStart(2, '0')}`);
    const arc = $('complete-harmony-arc');
    if (arc) {
      arc.style.stroke = ch.ringColor;
      arc.style.strokeDashoffset = String(351.86 * (1 - state.harmony / 100));
    }
    const list = $('complete-restored-colours');
    if (list) list.innerHTML = (data?.unlocked ?? []).map(id =>
      `<span class="cv-restored-chip">${renderSwatchHTML(id, { size: 'sm' })}<span>${COLOURS[id].name}</span></span>`).join('');
  }

  syncVictory(state) {
    const summary = state.guardianSummary;
    if (!summary) return;
    const set = (id, text) => { const node = $(id); if (node) node.textContent = String(text); };
    set('victory-guardian-title', 'Rang · ' + summary.title);
    set('victory-stat-chapters', summary.chapters + ' / ' + CHAPTERS.length);
    set('victory-stat-harmony', summary.harmony + '%');
    set('victory-stat-colours', summary.mastered.length + ' / ' + COLOUR_ORDER.length);
    set('victory-stat-puzzles', summary.puzzles);
    const wrap = $('victory-spectrum');
    if (!wrap) return;
    const signature = summary.mastered.join(',');
    if (wrap.dataset.mastered === signature) return;
    wrap.dataset.mastered = signature;
    wrap.innerHTML = COLOUR_ORDER.map(id => {
      const c = COLOURS[id];
      const recipe = c.formula?.map(primary => COLOURS[primary].name).join(' + ');
      const mastered = summary.mastered.includes(id);
      return `<article class="mastery-card" data-finale-colour="${id}" style="--ink:${c.hex}">
        <div class="mastery-card-heading">${renderSwatchHTML(id, { size: 'sm' })}
          <strong>${c.name}</strong><span>${c.type === 'primary' ? 'Primary' : 'Fusion'}</span></div>
        <p>${c.abilityShort}</p>
        <small>${recipe || c.motifName} · ${mastered ? 'Mastered' : 'Guide'}</small>
      </article>`;
    }).join('');
  }

  /* ------------------------------------------------------------------------
     Prototype Screen Switcher Bar
     ------------------------------------------------------------------------ */
  bindEvents() {
    // Delegated clicks
    this.root.addEventListener('click', (event) => {
      const target = event.target.closest('button');
      if (!target || target.disabled) return;

      // HUD colour dock switch (delegates to ColourSystem / handler when wired)
      if (target.dataset.selectColour) {
        this.selectColourBySlot(COLOUR_ORDER.indexOf(target.dataset.selectColour) + 1);
        return;
      }

      // Fusion primary picker
      if (target.dataset.fusionSlot && target.dataset.colourId) {
        sfx.click();
        uiStore.patch({ [target.dataset.fusionSlot]: target.dataset.colourId }, 'fusion');
        return;
      }

      // Fusion recipe codex quick-select
      if (target.dataset.presetFusion) {
        const [a, b] = target.dataset.presetFusion.split(',');
        sfx.click();
        uiStore.patch({ fusionA: a, fusionB: b }, 'fusion');
        return;
      }

      // Fuse confirmation button
      if (target.id === 'btn-fuse-confirm') {
        this.triggerFusion();
        return;
      }

      // Mute toggle
      if (target.id === 'btn-hud-mute') {
        const muted = !uiStore.get().settings.muted;
        uiStore.updateSetting('muted', muted);
        this.showToast(muted ? 'Audio muted' : 'Audio enabled');
        return;
      }

      // Graphics quality segmented buttons
      if (target.dataset.quality) {
        sfx.click();
        uiStore.updateSetting('graphicsQuality', target.dataset.quality);
        return;
      }

      // Safe two-step save reset (never window.confirm)
      if (target.id === 'btn-reset-save') {
        const hint = $('reset-save-hint');
        if (!this.confirmResetArm) {
          this.confirmResetArm = true;
          sfx.warning();
          target.textContent = 'Confirm Reset';
          if (hint) hint.textContent = 'Click again within 4s to clear local progress';
          window.clearTimeout(this.confirmResetTimer);
          this.confirmResetTimer = window.setTimeout(() => {
            this.confirmResetArm = false;
            target.textContent = 'Reset Saved Progress';
            if (hint) hint.textContent = '';
          }, 4000);
        } else {
          window.clearTimeout(this.confirmResetTimer);
          this.confirmResetArm = false;
          target.textContent = 'Reset Saved Progress';
          if (hint) hint.textContent = '';
          const cleared = this.handlers.onResetProgress?.();
          this.showToast(cleared ? 'Saved progress cleared' : 'Progress reset for this session. Storage could not be cleared.');
        }
        return;
      }

      const actions = {
        'start-game': 'onStartGame', 'continue-game': 'onContinueGame',
        'open-pause': 'onPause', 'resume-game': 'onResume',
        'go-menu': 'onReturnToMenu', 'restart-chapter': 'onRestartChapter',
        'next-chapter': 'onNextChapter', 'play-again': 'onPlayAgain'
      };
      const action = target.dataset.action;
      if (actions[action]) {
        sfx.click();
        this.handlers[actions[action]]?.();
      } else if (action === 'open-fusion' || action === 'open-settings') {
        sfx.click();
        this.goToScreen(action === 'open-fusion' ? 'fusion' : 'settings');
      } else if (action === 'close-modal') {
        sfx.click();
        this.closeActiveModal();
      }
    });

    // Range sliders
    const bindRange = (id, settingKey) => {
      const el = $(id);
      if (!el) return;
      el.addEventListener('input', () => {
        uiStore.updateSetting(settingKey, Number(el.value));
      });
      el.addEventListener('change', () => {
        if (settingKey === 'sfxVolume' || settingKey === 'masterVolume') sfx.click();
      });
    };
    bindRange('opt-master-vol', 'masterVolume');
    bindRange('opt-music-vol', 'musicVolume');
    bindRange('opt-sfx-vol', 'sfxVolume');

    // Toggle switches
    const bindSwitch = (id, key, label) => {
      const el = $(id);
      if (!el) return;
      el.addEventListener('click', () => {
        sfx.click();
        const next = !uiStore.get().settings[key];
        uiStore.updateSetting(key, next);
        this.showToast(`${label} ${next ? 'enabled' : 'disabled'}`);
      });
    };
    bindSwitch('opt-music-muted', 'musicMuted', 'Music mute');
    bindSwitch('opt-sfx-muted', 'sfxMuted', 'Effects mute');
    bindSwitch('opt-reduced-motion', 'reducedMotion', 'Reduced motion');
    bindSwitch('opt-high-contrast', 'highContrast', 'High contrast');
    bindSwitch('opt-cb-patterns', 'colorBlindPatterns', 'Swatch patterns');
    bindSwitch('opt-show-hints', 'showHints', 'Keyboard hints');


  }

  triggerFusion() {
    const state = uiStore.get();
    const result = resolveFusion(state.fusionA, state.fusionB);
    if (!result) {
      sfx.warning();
      return;
    }

    const wasUnlocked = state.unlockedColours.includes(result.id);

    // Delegate fusion to ColourSystem / external handler when connected.
    // Never mutate World Harmony here — Harmony is owned solely by game progress.
    if (this.colourSystem && typeof this.colourSystem.mix === 'function') {
      const outcome = this.colourSystem.mix(state.fusionA, state.fusionB);
      if (!outcome) {
        sfx.warning();
        this.showToast(`Cannot fuse ${COLOURS[state.fusionA].name} + ${COLOURS[state.fusionB].name}`);
        return;
      }
      this.colourSystem.select(outcome);
      this.syncFromColourSystem();
    } else if (typeof this.handlers.onRequestFusion === 'function') {
      const outcome = this.handlers.onRequestFusion(state.fusionA, state.fusionB, result.id);
      if (outcome === false) {
        sfx.warning();
        return;
      }
    } else {
      return;
    }

    const bloom = $('fusion-bloom');
    if (bloom) {
      bloom.classList.remove('is-blooming');
      void bloom.offsetWidth;
      bloom.classList.add('is-blooming');
    }

    sfx.fuseSuccess();
    this.showToast(
      wasUnlocked
        ? `Equipped ${result.name} · ${result.abilityShort}`
        : `Fused ${result.name}! ${result.abilityShort}`
    );
  }
}
