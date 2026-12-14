'use strict';
// Opt-in v1 proposal. Pure state transitions, no storage/network/timer side effects.
function createSession() {
  const questions = new Map();
  let active = null, closed = false, combo = 0, best = 0, elapsedMs = 0;
  function current(id) {
    if (closed || id !== active) return null;
    return questions.get(id);
  }
  function begin(id, stage = null) {
    if (closed) throw new Error('session ended');
    if (typeof id !== 'string' || !id || questions.has(id)) throw new Error('new question ID required');
    if (active && !questions.get(active).terminal) questions.get(active).terminal = 'unfinished';
    questions.set(id, {stage, attempts:0, hint:false, reveal:false, wrong:false, mistakes:0, correct:false, terminal:null});
    active = id;
  }
  function hint(id) { const q=current(id); if(q && !q.terminal) q.hint=true; }
  function reveal(id) { const q=current(id); if(q && !q.terminal) {q.reveal=true;q.terminal='revealed';} }
  function answer(id, correct) {
    if(typeof correct !== 'boolean') throw new TypeError('valid Boolean answer required');
    const q=current(id); if(!q || q.terminal) return false;
    q.attempts++;
    if(!correct) {q.wrong=true;q.mistakes++;combo=0;return true;}
    q.correct=true;q.terminal='correct';
    if(!q.hint && !q.wrong) {combo++;best=Math.max(best,combo);}
    return true;
  }
  function skip(id) {const q=current(id);if(q && !q.terminal)q.terminal='skipped';}
  function addVisibleTime(ms) {
    if(!Number.isFinite(ms)||ms<0)throw new RangeError('nonnegative elapsed time required');
    if(!closed && active)elapsedMs+=ms;
  }
  function end() {if(!closed){if(active&&!questions.get(active).terminal)questions.get(active).terminal='unfinished';closed=true;}return snapshot();}
  function snapshot() {
    const rows=[...questions].map(([id,q])=>({id,...q}));
    const attempted=rows.filter(q=>q.attempts || q.reveal || q.terminal==='skipped');
    const self=rows.filter(q=>q.correct&&!q.hint&&!q.wrong).length;
    const assisted=rows.filter(q=>q.correct&&q.hint&&!q.wrong).length;
    const retry=rows.filter(q=>q.correct&&q.wrong).length;
    return {rulesVersion:1,closed,problems:attempted.length,selfCorrect:self,hintCorrect:assisted,retryCorrect:retry,
      incorrect:rows.filter(q=>q.wrong).length, wrongAttempts:rows.reduce((sum,q)=>sum+q.mistakes,0),answersViewed:rows.filter(q=>q.reveal).length,
      hintsUsed:rows.filter(q=>q.hint).length,skipped:rows.filter(q=>q.terminal==='skipped').length,
      unfinished:rows.filter(q=>q.terminal==='unfinished').length,
      rate:attempted.length?(self+assisted+retry)/attempted.length:null,
      selfRate:attempted.length?self/attempted.length:null,combo,bestCombo:best,elapsedMs,questions:rows};
  }
  return Object.freeze({begin,hint,reveal,answer,skip,addVisibleTime,end,snapshot});
}
// The caller decides visibility and pause policy; only the monotonic clock measures duration.
function createVisibleTimer(now, addTime, initiallyRunning) {
  let previous = now();
  let running = initiallyRunning;
  function checkpoint() {
    const current = now();
    if (running) addTime(Math.max(0, current - previous));
    previous = current;
  }
  return Object.freeze({
    checkpoint,
    setRunning(value) {
      checkpoint();
      running = Boolean(value);
    }
  });
}
const practiceSession = Object.freeze({createSession, createVisibleTimer});
if (typeof module === 'object' && module.exports) module.exports = practiceSession;
else globalThis.ManatyPracticeV1 = practiceSession;
