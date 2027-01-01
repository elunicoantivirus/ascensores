// Controlador del laboratorio 3D: navegación por módulos, guía, escena, simulaciones y herramientas.
import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { Lab3D } from './lab3d.js';
import { getFloorTexture } from './elevator.js';
import { MODELS, MODEL_ORDER, MODULES, MODULE_BY_MODE, STRUCTURE_COLORS, FLOORS, CEILINGS, SAFETY } from './data.js';
import { sideHTML, toolsHTML, hudHTML, legendHTML, sceneStops, clampStops } from './panels.js';
import { tabsHTML } from './content.js';
import { progress, saveProgress, commit, markDone, subscribe } from './store.js';

const $ = id => document.getElementById(id);
const pad2 = n => String(n).padStart(2, '0');
const dec = n => String(n).replace('.', ',');

export function createLab({ toast }) {
  /* ------------------------------------------------------------------ */
  /* Estado                                                              */
  /* ------------------------------------------------------------------ */
  const state = {
    mode: 'mecanica', modelId: 'pve37', stops: 3, format: 'cabezal',
    colorId: 'gris-azulado', ceilingId: 'cepillado', floorId: 'metallic', led: true,
    cutaway: false, exploded: false, planView: false, autoRotate: false,
    flow: 'none', view: 'default', step: 0,
    safety: {}, _floor: 0, _prompt: null
  };
  let lab = null, labFailed = false, booted = false;
  let lastHud = '', hudAcc = 0;
  let activeFocus = -1;
  let tripToken = 0;
  let timers = [];
  const tweens = [];
  const motion = {
    active: false, y0: 0, y1: 0, t: 0, dur: 1, ease: 'smooth',
    openIdx: null, doorOnArrive: false, onDone: null
  };

  /* ------------------------------------------------------------------ */
  /* Utilidades de tiempo / cinemática                                   */
  /* ------------------------------------------------------------------ */
  function wait(ms, fn) {
    const id = setTimeout(() => { timers = timers.filter(t => t !== id); fn(); }, ms);
    timers.push(id);
  }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }
  function addTween(dur, onUpdate, onDone) { tweens.push({ t: 0, dur, onUpdate, onDone }); }
  function clearTweens() { tweens.length = 0; }
  function runTweens(dt) {
    for (let i = tweens.length - 1; i >= 0; i--) {
      const tw = tweens[i];
      tw.t = Math.min(1, tw.t + dt / tw.dur);
      tw.onUpdate(tw.t);
      if (tw.t >= 1) { tweens.splice(i, 1); if (tw.onDone) tw.onDone(); }
    }
  }
  function cancelMotion() { motion.active = false; motion.onDone = null; }
  function nearestFloor(y) {
    const rig = lab && lab.rig; if (!rig) return 0;
    let best = 0, bd = Infinity;
    rig.levels.forEach((l, i) => { const d = Math.abs(y - l); if (d < bd) { bd = d; best = i; } });
    return best;
  }
  function currentFloor() {
    const rig = lab && lab.rig; if (!rig) return state._floor;
    const i = nearestFloor(rig.cabin.position.y);
    return Math.abs(rig.cabin.position.y - rig.levels[i]) < 0.12 ? i : state._floor;
  }
  function setCabinInstant(idx, doorsOpen) {
    const rig = lab && lab.rig; if (!rig) return;
    const fi = Math.max(0, Math.min(rig.stops - 1, idx));
    motion.active = false; motion.onDone = null;
    rig.setCabinY(rig.levels[fi]);
    rig.setActiveFloor(fi);
    rig.setDoorOpen(!!doorsOpen);
    state._floor = fi;
  }
  function moveCabinTo(floorIdx, opts = {}) {
    const rig = lab && lab.rig;
    if (!rig) { if (opts.onDone) opts.onDone(); return; }
    const clamped = Math.max(0, Math.min(rig.stops - 1, floorIdx));
    const y1 = rig.levels[clamped], y0 = rig.cabin.position.y;
    const userDone = opts.onDone || null;
    motion.onDone = null;
    const arrive = () => {
      motion.active = false;
      rig.setCabinY(y1);
      if (opts.flow) state.flow = opts.flow;
      if (opts.doorOnArrive !== false) { rig.setActiveFloor(clamped); rig.setDoorOpen(true); }
      state._floor = currentFloor();
      if (state.mode === 'mecanica' || state.mode === 'seguridad') renderSide();
      if (userDone) userDone();
    };
    if (Math.abs(y1 - y0) < 0.004) { arrive(); return; }
    motion.active = true; motion.y0 = y0; motion.y1 = y1; motion.t = 0;
    motion.dur = Math.max(0.5, Math.abs(y1 - y0) / (opts.speed || 0.85));
    motion.ease = opts.ease || 'smooth';
    motion.openIdx = opts.openIdx === undefined ? clamped : opts.openIdx;
    motion.doorOnArrive = opts.doorOnArrive !== false;
    motion.onDone = arrive;
    motion.flow = opts.flow || (y1 > y0 ? 'ascent' : 'descent');
    lab.setFlow(motion.flow);
    rig.setDoorOpen(false);
    renderSide();
  }
  function onLabTick(dt) {
    if (!lab || !lab.rig) return;
    const rig = lab.rig;
    if (motion.active) {
      motion.t = Math.min(1, motion.t + dt / motion.dur);
      const k = motion.t;
      const p = motion.ease === 'in' ? k * k : k * k * (3 - 2 * k);
      rig.setCabinY(motion.y0 + (motion.y1 - motion.y0) * p);
      if (k >= 1) {
        if (motion.openIdx !== null && motion.openIdx !== undefined && motion.openIdx >= 0) rig.setActiveFloor(motion.openIdx);
        const cb = motion.onDone; motion.onDone = null;
        if (cb) cb(); else motion.active = false;
      }
    }
    runTweens(dt);
    hudAcc += dt;
    if (hudAcc >= 0.1) { hudAcc = 0; renderHud(); }
  }

  /* ------------------------------------------------------------------ */
  /* Render de chrome del laboratorio                                    */
  /* ------------------------------------------------------------------ */
  function renderTabs() { $('modeTabs').innerHTML = tabsHTML(progress); updateTabs(); }
  function updateTabs() {
    $('modeTabs').querySelectorAll('.lab-tab').forEach(b => {
      const id = b.dataset.mode;
      const active = id === state.mode;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', active ? 'true' : 'false');
      b.classList.toggle('is-done', !!progress.done[id]);
    });
  }
  function renderSide() {
    const el = $('labSide'); const top = el.scrollTop;
    el.innerHTML = sideHTML(state);
    el.scrollTop = top;
  }
  function renderTools() {
    $('stageTools').innerHTML = toolsHTML(state, { cutaway: state.cutaway, exploded: state.exploded, autoRotate: state.autoRotate, fullscreen: !!document.fullscreenElement });
  }
  function renderLegend() { $('stageLegend').innerHTML = legendHTML(state); }
  function hudCtx() {
    const rig = lab && lab.rig;
    const stops = rig ? rig.stops : sceneStops(state);
    let cabin;
    if (motion.active) cabin = motion.y1 > motion.y0 ? 'Subiendo ↑' : 'Bajando ↓';
    else if (state.mode === 'seguridad' && state.safety.brake) cabin = 'Bloqueada · 5 cm';
    else cabin = `Planta ${currentFloor() + 1} / ${stops}`;
    return {
      motion: motion.active ? (motion.y1 > motion.y0 ? 'up' : 'down') : null,
      cabin, stops, flow: state.flow, safety: state.safety, planView: state.planView
    };
  }
  function renderHud() {
    const html = hudHTML(state, hudCtx());
    if (html !== lastHud) { lastHud = html; $('stageHud').innerHTML = html; }
  }
  function refreshChrome() { renderSide(); renderTools(); renderHud(); renderLegend(); }

  function renderGuide() {
    const mod = MODULE_BY_MODE[state.mode];
    const idx = state.step, n = mod.steps.length, step = mod.steps[idx];
    $('guideKicker').textContent = `Lección ${pad2(idx + 1)} / ${pad2(n)} · ${mod.short}`;
    $('guideTitle').textContent = step.title;
    $('guideText').textContent = step.text;
    const dots = $('guideDots'); dots.innerHTML = '';
    mod.steps.forEach((_, i) => {
      const d = document.createElement('i');
      d.className = (i === idx ? 'is-active' : '') + (i < idx ? ' is-done' : '');
      d.title = `Lección ${i + 1}`;
      d.dataset.i = i;
      dots.appendChild(d);
    });
    const prev = $('guidePrev'), next = $('guideNext');
    prev.disabled = idx === 0;
    const done = !!progress.done[state.mode];
    if (idx === n - 1) {
      if (!done) next.innerHTML = 'Completar módulo ✓';
      else {
        const mi = MODULES.findIndex(m => m.id === state.mode);
        next.innerHTML = mi === MODULES.length - 1 ? 'Ir al reto →' : `Siguiente módulo: ${MODULES[mi + 1].num} →`;
      }
    } else next.innerHTML = 'Siguiente →';
  }

  /* ------------------------------------------------------------------ */
  /* Configuración de escena por paso                                    */
  /* ------------------------------------------------------------------ */
  function resetTransient() {
    clearTimers(); cancelMotion(); clearTweens(); tripToken++;
    state.cutaway = false; state.exploded = false; state.planView = false; state.autoRotate = false;
    state.flow = 'none'; state.view = 'default'; state.safety = {}; state._prompt = null; state._floor = 0;
    activeFocus = -1;
    if (lab) {
      lab.setAutoRotate(false);
      lab.setSafetyState({ brake: false, overload: false, lock: false, alarm: false });
      lab.explodeCur = 0; lab.explodeTarget = 0;
    }
  }

  function stepSceneConfig(mode, i) {
    switch (mode) {
      case 'mecanica':
        state.cutaway = false; state.view = 'default';
        state.flow = i === 1 ? 'ascent' : i === 2 ? 'descent' : 'none';
        break;
      case 'formatos':
        if (i === 0) { state.format = 'cabezal'; state.cutaway = true; state.view = 'top'; }
        else if (i === 1) { state.format = 'split'; state.cutaway = false; state.view = 'top'; }
        else if (i === 2) { state.format = 'split'; state.cutaway = false; state.view = 'tubes'; }
        else { state.cutaway = false; state.view = 'default'; }
        break;
      case 'instalacion':
        if (i === 2) { state.planView = true; state.cutaway = false; state.exploded = false; state.view = 'planta'; }
        else { state.planView = false; state.view = 'default'; state.cutaway = false; if (i === 3) state.exploded = false; }
        break;
      case 'acabados':
        if (i === 1) { state.cutaway = true; state.view = 'interior'; }
        else if (i === 2) { state.cutaway = true; state.view = 'floor'; }
        else { state.cutaway = false; state.view = 'default'; }
        break;
      case 'seguridad':
        state.view = 'default'; state.cutaway = false;
        break;
      default:
        state.view = 'default';
    }
  }

  function ensure() {
    if (lab) return true;
    if (labFailed) return false;
    try {
      lab = new Lab3D($('labCanvas'), $('labelsLayer'), { onTick: onLabTick });
      lab._firstView = true;
      lab.controls.autoRotateSpeed = 0.72;
      lab.controls.autoRotate = state.autoRotate;
      lab.controls.addEventListener('start', () => {
        if (state.autoRotate) { state.autoRotate = false; lab.setAutoRotate(false); renderTools(); }
      });
      const ld = $('stageLoading'); if (ld) ld.classList.add('is-hidden');
      $('labStatusText').textContent = 'WebGL activo · Three.js local';
      document.addEventListener('fullscreenchange', () => { renderTools(); });
      return true;
    } catch (err) {
      console.error('[Néuma] No se pudo iniciar WebGL:', err);
      labFailed = true; lab = null;
      $('labStatusText').textContent = 'WebGL no disponible en este navegador';
      const ld = $('stageLoading');
      if (ld) ld.innerHTML = '<p style="max-width:380px;line-height:1.6">No se pudo iniciar WebGL. Activa la aceleración por hardware o prueba con Chrome, Edge o Firefox actualizados. El resto de la página sigue funcionando.</p>';
      return false;
    }
  }

  function rebuildScene({ immediate = false } = {}) {
    if (!lab) return;
    clearTimers(); clearTweens(); cancelMotion();
    const stops = sceneStops(state);
    lab.build({
      mode: state.mode, modelId: state.modelId, stops, format: state.format,
      colorId: state.colorId, ceilingId: state.ceilingId, floorId: state.floorId, led: state.led,
      cutaway: state.cutaway, exploded: state.exploded, planView: state.mode === 'instalacion' && state.planView
    });
    const rig = lab.rig; if (!rig) return;
    if (state.mode === 'modelos' && activeFocus >= 0) {
      lab.rigs.forEach((r, k) => { r.root.visible = k === activeFocus; });
      state.view = 'focus-' + activeFocus;
    }
    state.stopCount = stops;
    lab.setSafetyState({ brake: false, overload: false, lock: false, alarm: false });
    if (state.mode === 'modelos') {
      lab.rigs.forEach(r => { r.setActiveFloor(0); r.setDoorOpen(true); });
    } else if (state.mode === 'mecanica' || state.mode === 'acabados') {
      setCabinInstant(0, true);
    } else if (state.mode === 'seguridad') {
      setCabinInstant(rig.stops - 1, false);
    } else {
      setCabinInstant(0, false);
    }
    state._floor = currentFloor();
    lab.setAutoRotate(state.mode !== 'instalacion' ? state.autoRotate : false);
    const view = state.view || 'default';
    lab.setView(view, { immediate: immediate || state.planView || view === 'planta' });
  }

  /* ------------------------------------------------------------------ */
  /* Navegación entre pasos y módulos                                    */
  /* ------------------------------------------------------------------ */
  function applyStepPost(mode, i, { initial = false } = {}) {
    state._prompt = null;
    if (!lab || !lab.rig) { renderSide(); renderHud(); return; }
    const rig = lab.rig;
    if (mode === 'mecanica') {
      const top = rig.stops - 1;
      const delay = initial ? 700 : 420;
      if (i === 0) { setCabinInstant(0, true); lab.setFlow('none'); }
      else if (i === 1) {
        setCabinInstant(0, false); lab.setFlow('ascent');
        wait(delay, () => { if (state.mode === 'mecanica' && state.step === 1) moveCabinTo(top, { flow: 'ascent', speed: 0.82, doorOnArrive: true }); });
      } else if (i === 2) {
        setCabinInstant(top, false); lab.setFlow('descent');
        wait(delay, () => { if (state.mode === 'mecanica' && state.step === 2) moveCabinTo(0, { flow: 'descent', speed: 0.82, doorOnArrive: true }); });
      } else {
        setCabinInstant(nearestFloor(rig.cabin.position.y), true); lab.setFlow('none');
      }
    } else if (mode === 'instalacion') {
      lab.setCutaway(state.cutaway);
    } else if (mode === 'seguridad') {
      clearSafetyState({ keepAlarm: false });
      state._prompt = i === 0 ? 'power' : i === 1 ? 'brake' : i === 2 ? 'overload' : null;
      if (i <= 1) setCabinInstant(rig.stops - 1, false); else setCabinInstant(0, true);
      lab.setFlow('none');
    } else if (mode === 'modelos') {
      activeFocus = -1;
    }
    renderSide(); renderHud();
  }

  function openMode(mode, opts = {}) {
    const mod = MODULE_BY_MODE[mode]; if (!mod) return;
    booted = true;
    const changed = state.mode !== mode;
    state.mode = mode;
    if (changed || opts.reset) resetTransient();
    const raw = opts.step !== undefined ? opts.step : (progress.steps[mode] ?? 0);
    const idx = Math.max(0, Math.min(mod.steps.length - 1, raw));
    state.step = idx;
    state.stops = clampStops(state.modelId, state.stops);
    progress.steps[mode] = idx; saveProgress();
    stepSceneConfig(mode, idx);
    if (ensure()) {
      const first = !!lab._firstView;
      rebuildScene({ immediate: state.planView || first });
      lab._firstView = false;
      applyStepPost(mode, idx, { initial: false });
      setLabels();
    }
    refreshChrome(); renderGuide(); updateTabs();
    if (opts.scroll) scrollToLab();
  }

  function goToStep(idx) {
    const mod = MODULE_BY_MODE[state.mode];
    const n = Math.max(0, Math.min(mod.steps.length - 1, idx));
    state.step = n;
    progress.steps[state.mode] = n; saveProgress();
    stepSceneConfig(state.mode, n);
    if (lab) {
      rebuildScene({ immediate: state.planView || state.view === 'planta' });
      applyStepPost(state.mode, n, { initial: false });
      setLabels();
    }
    refreshChrome(); renderGuide(); updateTabs();
  }

  function onGuideNext() {
    const mod = MODULE_BY_MODE[state.mode]; const n = mod.steps.length;
    if (state.step < n - 1) { goToStep(state.step + 1); return; }
    if (!progress.done[state.mode]) {
      markDone(state.mode);
      renderGuide(); renderSide(); updateTabs();
      toast(`Módulo ${mod.num} completado · ${mod.title}`);
      return;
    }
    const mi = MODULES.findIndex(m => m.id === state.mode);
    if (mi === MODULES.length - 1) {
      const el = document.getElementById('reto');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else openMode(MODULES[mi + 1].id, { step: 0 });
  }

  function launchModel(id) {
    if (!MODELS[id]) return;
    state.modelId = id;
    state.stops = clampStops(id, state.stops);
    openMode('mecanica', { step: 0, reset: true, scroll: true });
  }
  function scrollToLab() {
    const el = document.getElementById('lab');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ------------------------------------------------------------------ */
  /* Cabina: subir, bajar y viaje de demostración                        */
  /* ------------------------------------------------------------------ */
  function handleCabin(dir) {
    if (!lab || state.mode !== 'mecanica' || motion.active) return;
    const rig = lab.rig; const cur = currentFloor(); const top = rig.stops - 1;
    const token = ++tripToken;
    if (dir === 'up') {
      if (cur >= top) { toast('La cabina ya está en la última planta'); return; }
      state.flow = 'ascent'; lab.setFlow('ascent');
      moveCabinTo(cur + 1, { flow: 'ascent', speed: 0.9, doorOnArrive: true });
    } else if (dir === 'down') {
      if (cur <= 0) { toast('La cabina ya está en la planta baja'); return; }
      state.flow = 'descent'; lab.setFlow('descent');
      moveCabinTo(cur - 1, { flow: 'descent', speed: 0.9, doorOnArrive: true });
    } else if (dir === 'trip') {
      setCabinInstant(0, false); state.flow = 'ascent'; lab.setFlow('ascent'); renderSide();
      moveCabinTo(top, { flow: 'ascent', speed: 0.9, doorOnArrive: true, onDone: () => {
        if (token !== tripToken || state.mode !== 'mecanica') return;
        wait(1500, () => {
          if (token !== tripToken || state.mode !== 'mecanica' || motion.active) return;
          lab.setFlow('descent');
          moveCabinTo(0, { flow: 'descent', speed: 0.9, doorOnArrive: true, onDone: () => {
            if (token !== tripToken || state.mode !== 'mecanica') return;
            state.flow = 'none'; lab.setFlow('none'); renderHud();
          } });
        });
      } });
    }
  }

  /* ------------------------------------------------------------------ */
  /* Simulaciones de seguridad                                           */
  /* ------------------------------------------------------------------ */
  function clearSafetyState({ keepAlarm = true } = {}) {
    clearTimers(); cancelMotion(); clearTweens(); tripToken++;
    const alarm = keepAlarm ? !!state.safety.alarm : false;
    state.safety = alarm ? { alarm: true } : {};
    if (lab) {
      lab.setSafetyState({ brake: false, overload: false, lock: false, alarm, power: false });
      lab.setFlow('none');
      if (lab.rig) lab.rig.setLed(true);
    }
    state._prompt = null;
  }

  function resetSafetySim() {
    if (!lab || state.mode !== 'seguridad') return;
    clearSafetyState({ keepAlarm: false });
    setCabinInstant(0, true);
    lab.setFlow('none');
    refreshChrome(); setLabels();
    toast('Simulación reiniciada');
  }

  function triggerSafety(id) {
    if (!lab || !lab.rig || state.mode !== 'seguridad') return;
    const rig = lab.rig; const top = rig.stops - 1;

    if (id === 'alarm') {
      const on = !state.safety.alarm;
      state.safety = { ...state.safety, alarm: on };
      lab.setSafetyState({ alarm: on });
      refreshChrome(); setLabels();
      toast(on ? 'Alarma activada · teléfono de cabina disponible' : 'Alarma detenida');
      return;
    }
    if (state.safety[id]) { toast('Esta emergencia ya está activa. Pulsa “Reiniciar simulación”.'); return; }

    if (id === 'power') {
      clearSafetyState({ keepAlarm: true });
      const startCut = () => {
        if (state.mode !== 'seguridad' || !lab) return;
        state.safety = { ...state.safety, power: true };
        rig.setDoorOpen(false); rig.setLed(false);
        lab.setFlow('descent');
        refreshChrome(); setLabels();
        toast('Corte de suministro: descenso automático a la planta inferior');
        moveCabinTo(0, { flow: 'descent', speed: 1.05, doorOnArrive: true, onDone: () => {
          if (state.mode !== 'seguridad' || !lab) return;
          state.safety = { ...state.safety, power: false };
          rig.setLed(true); lab.setFlow('none');
          refreshChrome(); setLabels();
          toast('Descenso automático completado sin suministro eléctrico');
        } });
      };
      if (Math.abs(rig.cabin.position.y - rig.levels[top]) >= 0.03) {
        setCabinInstant(top, false); refreshChrome(); setLabels();
        wait(480, startCut);
      } else { setLabels(); startCut(); }
      return;
    }

    if (id === 'brake') {
      clearSafetyState({ keepAlarm: true });
      const doDrop = () => {
        if (state.mode !== 'seguridad' || !lab) return;
        const y0 = rig.cabin.position.y;
        rig.setDoorOpen(false); rig.setActiveFloor(-1);
        motion.active = true; motion.y0 = y0; motion.y1 = y0 - 0.05; motion.t = 0; motion.dur = 0.24; motion.ease = 'in';
        motion.openIdx = null; motion.doorOnArrive = false;
        motion.onDone = () => {
          motion.active = false;
          rig.setCabinY(y0 - 0.05);
          state.safety = { ...state.safety, brake: true };
          lab.setSafetyState({ brake: true });
          refreshChrome(); setLabels();
          toast('Frenos de emergencia: cabina bloqueada en los primeros 5 cm');
        };
      };
      if (Math.abs(rig.cabin.position.y - rig.levels[top]) >= 0.03) {
        setCabinInstant(top, false); refreshChrome(); setLabels();
        toast('Cabina en la última planta: probando los frenos…');
        wait(480, doDrop);
      } else { setLabels(); doDrop(); }
      return;
    }

    if (id === 'overload') {
      clearSafetyState({ keepAlarm: true });
      setCabinInstant(0, true);
      state.safety = { ...state.safety, overload: true };
      lab.setSafetyState({ overload: true });
      const y0 = rig.cabin.position.y;
      addTween(0.9, t => {
        const k = t < 0.42 ? Math.sin((t / 0.42) * Math.PI) : 0;
        rig.setCabinY(y0 + k * 0.03);
      }, () => rig.setCabinY(y0));
      refreshChrome(); setLabels();
      toast(`Sobrecarga: la válvula limitadora bloquea la cabina (máx. ${MODELS[state.modelId].loadKg} kg)`);
      return;
    }

    if (id === 'lock') {
      clearSafetyState({ keepAlarm: true });
      const fi = Math.max(0, Math.min(rig.stops - 1, nearestFloor(rig.cabin.position.y)));
      const finish = () => {
        if (state.mode !== 'seguridad' || !lab) return;
        rig._lockFloor = fi;
        state.safety = { ...state.safety, lock: true };
        lab.setSafetyState({ lock: true });
        rig.setActiveFloor(fi); rig.setDoorOpen(true); state._floor = fi;
        refreshChrome(); setLabels();
        toast(`Bloqueo mecánico activado en planta ${fi + 1}`);
      };
      if (Math.abs(rig.cabin.position.y - rig.levels[fi]) > 0.03) {
        moveCabinTo(fi, { flow: 'none', speed: 0.95, doorOnArrive: false, onDone: finish });
      } else finish();
      return;
    }
  }

  /* ------------------------------------------------------------------ */
  /* Cambios de escena y acabados en vivo                                */
  /* ------------------------------------------------------------------ */
  function afterSceneChange() {
    if (lab) {
      rebuildScene({ immediate: state.planView || state.view === 'planta' || state.view === 'top' || state.view === 'tubes' || state.view === 'interior' || state.view === 'floor' || state.mode === 'mecanica' });
      applyStepPost(state.mode, state.step, { initial: false });
      setLabels();
    }
    refreshChrome();
  }
  function changeModel(id) {
    if (!MODELS[id]) return;
    state.modelId = id;
    state.stops = clampStops(id, state.stops);
    afterSceneChange();
  }
  function changeStops(n) {
    state.stops = clampStops(state.modelId, n);
    afterSceneChange();
  }
  function changeFormat(f) {
    state.format = f === 'split' ? 'split' : 'cabezal';
    afterSceneChange();
  }
  function setPlan(on) {
    if (state.mode !== 'instalacion') return;
    state.planView = !!on;
    if (state.planView) { state.exploded = false; state.cutaway = false; state.view = 'planta'; }
    else state.view = 'default';
    if (lab) {
      rebuildScene({ immediate: true });
      applyStepPost('instalacion', state.step, { initial: false });
      setLabels();
    }
    refreshChrome();
  }
  function setView(v) {
    state.view = v || 'default';
    if (lab) lab.setView(state.view);
    renderTools();
  }
  function focusModel(i) {
    if (!lab || state.mode !== 'modelos') return;
    activeFocus = Math.max(0, Math.min(lab.rigs.length - 1, i));
    state.view = 'focus-' + activeFocus;
    lab.rigs.forEach((r, k) => { r.root.visible = k === activeFocus; });
    lab.setView(state.view); setLabels(); renderSide();
  }
  function resetFocus() {
    activeFocus = -1; state.view = 'default';
    if (lab) {
      lab.rigs.forEach(r => { r.root.visible = true; });
      lab.setView('default'); setLabels();
    }
    renderSide();
  }
  function setColor(id) {
    const c = STRUCTURE_COLORS.find(x => x.id === id); if (!c) return;
    state.colorId = id;
    if (lab) {
      const list = state.mode === 'modelos' ? lab.rigs : [lab.rig];
      list.forEach(r => {
        const m = r && r.materials && r.materials.matStructure; if (!m) return;
        m.color.set(c.hex); m.metalness = c.metalness; m.roughness = c.roughness;
      });
      setLabels();
    }
    refreshChrome();
  }
  function setCeiling(id) {
    const c = CEILINGS.find(x => x.id === id); if (!c) return;
    state.ceilingId = id;
    if (lab && lab.rig) {
      const m = lab.rig.materials.matCeiling;
      m.color.set(c.hex); m.metalness = c.metalness; m.roughness = c.roughness;
      m.envMapIntensity = c.id === 'espejo' ? 1.6 : 1.2; m.needsUpdate = true;
      setLabels();
    }
    refreshChrome();
  }
  function setFloor(id) {
    const f = FLOORS.find(x => x.id === id); if (!f) return;
    state.floorId = id;
    if (lab && lab.rig) {
      const m = lab.rig.materials.matFloor;
      m.map = getFloorTexture(id); m.needsUpdate = true;
      setLabels();
    }
    refreshChrome();
  }
  function setLed(on) {
    state.led = !!on;
    if (lab && lab.rig) lab.rig.setLed(state.led);
    refreshChrome();
  }

  /* ------------------------------------------------------------------ */
  /* Etiquetas 3D                                                        */
  /* ------------------------------------------------------------------ */
  function setLabels() {
    if (!lab || !lab.rig || labFailed) return;
    const out = [];
    const add = (anchor, text, sub, tone = 'light', extra = {}) => {
      if (anchor) out.push({ anchor, text, sub, tone, ...extra });
    };
    const m = MODELS[state.modelId];

    if (state.mode === 'modelos') {
      const tones = ['light', 'gold', 'blue'];
      lab.rigs.forEach((r, i) => {
        const mm = MODELS[MODEL_ORDER[i]];
        if (activeFocus >= 0 && activeFocus !== i) return;
        add(r.anchors.top, `${mm.name} · Ø ${mm.outerDia} mm`, `${mm.loadKg} kg · ${mm.alias}`, tones[i]);
      });
      if (activeFocus < 0) {
        add(lab.rigs[0].anchors.base, 'Hueco Ø 810 mm', 'hueco en forjado', 'green', { compact: true, offset: [-6, 30] });
        add(lab.rigs[1].anchors.base, 'Hueco Ø 990 mm', 'hueco en forjado', 'green', { compact: true, offset: [-6, 30] });
        add(lab.rigs[2].anchors.base, 'Hueco Ø 1389 mm', 'hueco en forjado', 'green', { compact: true, offset: [-6, 30] });
      }
      lab.setLabels(out);
      return;
    }

    const r = lab.rig;
    const a = r.anchors;
    const i = state.step;

    // Fase 3: al despiezar, la etiqueta de la bomba se despliega en sus piezas internas
    const addPump = (text, sub, tone = 'amber') => {
      if (state.exploded && a.pumpBody) {
        add(a.pumpBody, 'Cuerpo de la bomba', 'carcasa cilíndrica', 'amber');
        add(a.pumpRing, 'Aro de la bomba', 'aro superior', 'light');
        add(a.pumpTurbinas, 'Turbinas', `${m.turbines} turbinas · ${m.powerKw} kW`, 'blue');
        add(a.pumpColector, 'Colector', 'pieza inferior', 'amber');
      } else {
        add(a.pump, text, sub, tone);
      }
    };

    if (state.mode === 'mecanica') {
      if (i === 0) {
        addPump('Bomba de vacío', 'extrae aire de la cámara superior', 'amber');
        add(a.cabinTop, 'Cabina sellada', 'actúa como un pistón', 'light');
        add(a.base, 'Presión atmosférica', 'empuja desde abajo', 'blue');
      } else if (i === 1) {
        addPump('Bomba de vacío', 'aspira aire · baja la presión', 'amber');
        add(a.pressureTop, 'Baja presión', 'zona de succión', 'blue');
        add(a.base, 'Atmósfera', 'empuja hacia arriba ↑', 'amber');
      } else if (i === 2) {
        add(a.pressureTop, 'Entra aire atmosférico', 'el vacío se rompe poco a poco', 'amber');
        add(a.cabinTop, 'Cabina', 'descenso a velocidad controlada', 'light');
        add(a.base, 'Sin motor de bajada', 'solo una válvula de aire', 'blue');
      } else {
        addPump('Sin cuarto de máquinas', 'bomba integrada en el cabezal', 'amber');
        add(a.cabinCenter, 'Sin cables ni contrapesos', 'la cabina es el pistón', 'light');
        add(a.base, 'Sin foso', 'solera a nivel de suelo', 'blue');
      }
    } else if (state.mode === 'formatos') {
      const split = state.format === 'split';
      if (i === 0) {
        addPump('Bomba integrada en el cabezal', `${m.turbines} turbinas · ${m.powerKw} kW`, 'amber');
        add(a.top, 'Remate del cilindro', `exige ${m.upperMinHead} mm libres en la última planta`, 'light');
      } else if (i === 1) {
        add(a.splitBox, 'Caja Split remota', `hasta ${m.splitMaxDist} m del cilindro`, 'light');
        add(a.top, 'Remate liberado', `solo ${m.upperMinSplit} mm en la última planta`, 'amber');
      } else if (i === 2) {
        add(a.pipe, `Tubos PVC Ø 110 mm`, `${m.splitPipes} ${m.splitPipes === 1 ? 'tubo' : 'tubos'} entre cilindro y caja`, 'blue');
        add(a.splitBox, 'Bomba de vacío', `${m.turbines} turbinas · ${m.powerKw} kW`, 'amber');
      } else if (split) {
        add(a.splitBox, 'Caja Split remota', `${m.splitBox} mm · hasta ${m.splitMaxDist} m`, 'light');
        add(a.pipe, 'Conexión PVC Ø 110 mm', `${m.splitPipes} ${m.splitPipes === 1 ? 'tubo' : 'tubos'}`, 'blue');
        add(a.top, 'Remate del cilindro', `${m.upperMinSplit} mm libres en última planta`, 'amber');
      } else {
        addPump('Cabezal integrado', `${m.turbines} turbinas · ${m.powerKw} kW`, 'amber');
        add(a.top, 'Remate del cilindro', `${m.upperMinHead} mm libres en última planta`, 'light');
      }
    } else if (state.mode === 'instalacion') {
      if (state.planView || i === 2) {
        add(a.planHole, `Hueco Ø ${m.perfDia} mm`, 'en cada forjado', 'green');
        add(a.wallDim, `Mín. ${m.wallClear} mm a muro`, 'en ningún caso menos', 'amber', { side: 'left' });
        add(a.planDoor, 'Barrido de puerta 90°', m.doorConfigs, 'blue');
        add(a.planCenter, `Eje del cilindro`, `${m.name} · Ø ${m.outerDia} mm exterior`, 'light', { offset: [8, 20] });
      } else if (i === 1) {
        const upperAnchor = a.pumpTop || a.top;
        add(upperAnchor, `Última planta · ${state.format === 'cabezal' ? m.upperMinHead : m.upperMinSplit} mm`, `altura libre mínima · ${state.format === 'cabezal' ? 'Cabezal' : 'Split'}`, 'amber');
        add(a.base, `Planta baja · ${m.lowerMin} mm`, 'altura libre mínima', 'light');
      } else if (i === 3) {
        add(a.hook, `Anclaje en techo · ${m.anchorKg} kg`, 'punto fijo estructural', 'amber');
        add(a.base, 'Paso de cilindros', `Ø ${m.accessDia} × ${m.accessLen} mm`, 'light');
        add(a.midShaft, 'Huecos alineados 100 %', 'sin desviación entre plantas', 'green', { side: 'left' });
      } else {
        add(a.top, `Hueco circular Ø ${m.perfDia} mm`, 'en cada forjado', 'green', { offset: [28, -18] });
        add(a.base, `Planta baja · ${m.lowerMin} mm`, 'altura libre mínima', 'light');
        add(a.midShaft, 'Huecos alineados 100 %', 'sin desviación entre plantas', 'amber', { side: 'left' });
      }
    } else if (state.mode === 'seguridad') {
      const sf = state.safety || {};
      if (sf.brake) add(a.cabinSeal, 'Frenos de emergencia', 'bloqueo en los primeros 5 cm', 'red');
      else if (sf.power) add(a.pump, 'Corte de suministro', 'descenso automático a la planta inferior', 'amber');
      else if (sf.overload) add(a.cabinCenter, 'Sobrecarga', `válvula limitadora · máx. ${m.loadKg} kg`, 'red');
      else if (sf.lock) add(a.cabinFloor, 'Bloqueo en planta', `anclaje mecánico en planta ${(r._lockFloor ?? 0) + 1}`, 'green', { offset: [4, -16] });
      else if (sf.alarm) add(a.cabinSeal, 'Alarma + teléfono', 'aviso acústico y comunicación en cabina', 'red');
      if (!sf.brake && !sf.alarm && !sf.overload) add(a.pump, 'Bomba de vacío', `${m.turbines} turbinas · ${m.powerKw} kW`, 'amber');
      if (!sf.lock) add(a.base, 'Sin foso', 'solera a nivel de suelo', 'blue');
    } else if (state.mode === 'acabados') {
      const col = STRUCTURE_COLORS.find(c => c.id === state.colorId) || STRUCTURE_COLORS[0];
      const ceil = CEILINGS.find(c => c.id === state.ceilingId) || CEILINGS[0];
      const fl = FLOORS.find(f => f.id === state.floorId) || FLOORS[0];
      if (i === 0) {
        add(a.cabinTop, `Estructura · ${col.name}`, `acabado ${col.type.toLowerCase()}`, 'light');
        add(a.pump, 'Cabezal', 'siempre en gris grafito', 'amber', { compact: true });
      } else if (i === 1) {
        add(a.cabinCeiling, `Techo · ${ceil.name}`, ceil.id === 'espejo' ? 'efecto espejo · amplía la cabina' : 'aluminio cepillado', 'gold');
        add(a.cabinLamp, 'Luz LED interior', state.led ? 'encendida · tono cálido' : 'apagada', 'amber', { compact: true, offset: [12, 16] });
      } else if (i === 2) {
        add(a.cabinFloor, `Moqueta vinílica · ${fl.name}`, fl.id === 'brown' ? 'trama marrón (ficha PVE37: “Louis Vuitton”)' : fl.alias, 'blue');
      } else {
        add(a.cabinCenter, 'Tu combinación', `${col.name} · ${ceil.name} · ${fl.name}`, 'light');
        add(a.cabinCeiling, state.led ? 'LED encendida' : 'LED apagada', 'iluminación interior', 'amber', { offset: [-10, -22] });
      }
    }
    lab.setLabels(out);
  }

  /* ------------------------------------------------------------------ */
  /* Herramientas de la escena                                           */
  /* ------------------------------------------------------------------ */
  function toggleFullscreen() {
    const el = $('labStage'); if (!el) return;
    const p = document.fullscreenElement ? document.exitFullscreen() : (el.requestFullscreen ? el.requestFullscreen() : null);
    if (p && p.catch) p.catch(() => toast('El navegador no permite pantalla completa en este momento'));
  }

  let exporting = false;
  async function exportGLB() {
    if (!lab || !lab.rig || exporting) return;
    if (state.mode !== 'acabados') return;
    exporting = true;
    const rig = lab.rig;
    const prevClip = rig.clipPlane.constant;
    const btn = document.querySelector('#stageTools [data-tool="export"]');
    if (btn) { btn.disabled = true; btn.classList.add('is-busy'); }
    toast('Generando GLB…');
    try {
      rig.clipPlane.constant = 1e6;
      const exporter = new GLTFExporter();
      const buffer = await exporter.parseAsync(rig.root, { binary: true, onlyVisible: true });
      const blob = new Blob([buffer], { type: 'model/gltf-binary' });
      const url = URL.createObjectURL(blob);
      const name = `neuma-${state.modelId}-${state.colorId}-${state.ceilingId}-${state.floorId}.glb`;
      const link = document.createElement('a');
      link.href = url; link.download = name; link.style.display = 'none';
      document.body.appendChild(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      const kb = Math.max(1, Math.round(blob.size / 1024));
      toast(`GLB exportado (${kb} KB) · listo para Blender o un visor glTF`);
    } catch (err) {
      console.error('[Néuma] Error al exportar GLB:', err);
      toast('No se pudo exportar el GLB en este navegador');
    } finally {
      rig.clipPlane.constant = prevClip;
      exporting = false;
      renderTools();
    }
  }

  function toggleTool(tool) {
    if (!lab) return;
    if (tool === 'fullscreen') { toggleFullscreen(); return; }
    if (tool === 'export') { exportGLB(); return; }
    if (tool === 'reset') {
      lab.setView(state.view || 'default');
      toast('Vista centrada de nuevo');
      return;
    }
    if (state.mode === 'instalacion' && state.planView) return;
    if (tool === 'cut') {
      state.cutaway = !state.cutaway;
      lab.setCutaway(state.cutaway);
    } else if (tool === 'explode') {
      state.exploded = !state.exploded;
      lab.setExploded(state.exploded);
      setLabels();
    } else if (tool === 'rotate') {
      state.autoRotate = !state.autoRotate;
      lab.setAutoRotate(state.autoRotate);
    }
    renderTools();
  }

  function stepView(view) {
    // Pulsar "Ver conjunto" (default) o "Ver remate" (top) desde el panel
    setView(view);
  }

  /* ------------------------------------------------------------------ */
  /* API pública                                                         */
  /* ------------------------------------------------------------------ */
  function onSideClick(target) {
    const btn = target.closest ? target.closest('button[data-act]') : null;
    if (!btn || btn.disabled) return;
    const act = btn.dataset.act, val = btn.dataset.val;
    switch (act) {
      case 'model': changeModel(val); break;
      case 'stops': changeStops(parseInt(val, 10)); break;
      case 'cabin': handleCabin(val); break;
      case 'format': changeFormat(val); break;
      case 'view': stepView(val); break;
      case 'plan': setPlan(val === '1'); break;
      case 'safety': triggerSafety(val); break;
      case 'safety-reset': resetSafetySim(); break;
      case 'color': setColor(val); break;
      case 'ceiling': setCeiling(val); break;
      case 'floor': setFloor(val); break;
      case 'led': setLed(val === '1'); break;
      case 'focus-model': focusModel(parseInt(val, 10)); break;
      case 'view-all-models': resetFocus(); break;
      case 'open-model': launchModel(val); break;
      default: break;
    }
  }

  function onToolClick(target) {
    const btn = target.closest ? target.closest('button[data-tool]') : null;
    if (!btn || btn.disabled) return;
    toggleTool(btn.dataset.tool);
  }

  function prevStep() {
    if (state.step > 0) goToStep(state.step - 1);
  }

  function previewChrome() {
    renderTabs(); renderGuide(); renderSide(); renderTools(); renderLegend(); renderHud();
  }

  function refreshProgress() {
    updateTabs(); renderGuide();
    if (lab) renderSide();
  }

  function boot() {
    if (booted) return;
    const saved = progress.steps[state.mode] ?? 0;
    openMode(state.mode, { step: saved, reset: true });
  }

  function openCompare() {
    openMode('modelos', { step: 0, reset: true, scroll: true });
  }

  return {
    state, boot, previewChrome, refreshProgress,
    openMode, goToStep, prevStep, nextStep: onGuideNext,
    onSideClick, onToolClick,
    launchModel, openCompare,
    setPaused: (paused) => { if (lab) lab.setPaused(paused); },
    getLab: () => lab
  };
}
