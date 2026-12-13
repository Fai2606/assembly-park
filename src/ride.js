import { MathUtils } from '../vendor/three.module.min.js';
import { lake, loopRun, pointAt, tangentAt, trackLength, treeSpiral, zoneAt } from './track.js?v=13';

const dwellSeconds = 3.2;
const normalRate = 2;
export const dispatchDistance = 34;
export const brakeDistance = 82;
const dispatchSpeed = 10.5;
const brakeStart = trackLength - brakeDistance;

export class Ride {
  distance = 0;
  speed = 0;
  speedSetting = 10;
  playback = 1;
  phase = 'ready';
  paused = false;
  stopRequested = false;
  lap = 0;
  dwell = 0;
  stationMotion = null;

  constructor(reducedMotion) {
    this.reducedMotion = reducedMotion;
  }

  get atStation() {
    return this.phase === 'ready' || this.phase === 'dwell' || this.phase === 'held';
  }

  get travelRate() {
    return this.playback * (this.reducedMotion ? 1 : normalRate);
  }

  adjustSpeed(step) {
    this.speedSetting = MathUtils.clamp(this.speedSetting + step, 5, 15);
  }

  depart() {
    this.distance = this.dwell = 0;
    this.phase = 'running';
    this.stopRequested = false;
    this.paused = false;
    this.speed = 0;
    this.stationMotion = { elapsed: 0, duration: 2 * dispatchDistance / dispatchSpeed, entering: false };
  }

  stationAction() {
    if (this.phase === 'held') this.depart();
    else if (this.phase === 'dwell') this.phase = 'held';
    else if (this.phase === 'running') this.stopRequested = !this.stopRequested;
  }

  togglePause() {
    if (this.phase === 'held') this.depart();
    else if (this.phase !== 'ready') this.paused = !this.paused;
  }

  update(dt) {
    this.playback = MathUtils.damp(this.playback, this.speedSetting / 10, 4.5, dt);
    if (this.paused || this.phase === 'ready' || this.phase === 'held') return;
    if (this.phase === 'dwell') {
      this.dwell -= dt;
      if (this.dwell <= 0) this.depart();
      return;
    }

    if (this.stationMotion) {
      const motion = this.stationMotion;
      motion.elapsed = Math.min(motion.duration, motion.elapsed + dt * this.travelRate);
      const progress = motion.elapsed / motion.duration;
      const ease = progress ** 2 * (3 - 2 * progress);
      const traveled = progress ** 3 * (2 - progress);
      if (!motion.entering) {
        this.distance = dispatchDistance * traveled;
        this.speed = dispatchSpeed * ease;
        if (progress >= 1) this.stationMotion = null;
        return;
      }
      this.distance = brakeStart + brakeDistance * (2 * progress - traveled);
      this.speed = motion.speed * (1 - ease);
      if (progress >= 1) {
        this.distance = 0;
        this.lap++;
        this.phase = this.stopRequested ? 'held' : 'dwell';
        this.stopRequested = false;
        this.dwell = dwellSeconds;
        this.stationMotion = null;
      }
      return;
    }

    const travelTime = dt * this.travelRate;
    const zone = zoneAt(this.distance);
    const slope = tangentAt(this.distance + 4).y;
    const liftSpeed = zone.name === 'The Conservatory Lift' ? dispatchSpeed : 17.5 - slope * 15;
    const approach = MathUtils.smoothstep(this.distance, brakeStart - 52, brakeStart - 8);
    const topSpeed = this.reducedMotion ? 14 : 32;
    const entry = MathUtils.smoothstep(this.distance, loopRun.start - 20, loopRun.start);
    const exit = 1 - MathUtils.smoothstep(this.distance, loopRun.end, loopRun.end + 21);
    const inversionPace = 30 - MathUtils.clamp(pointAt(this.distance + 4).y - 5, 0, 50) * .19 - slope * 1.1;
    const spiralBlend = MathUtils.smoothstep(this.distance, treeSpiral.start - 21, treeSpiral.start + 12)
      * (1 - MathUtils.smoothstep(this.distance, treeSpiral.end - 13, treeSpiral.end + 14));
    const spiralPace = MathUtils.lerp(13.3, 16, MathUtils.smoothstep(this.distance, treeSpiral.start, treeSpiral.end));
    const cruise = MathUtils.lerp(MathUtils.lerp(liftSpeed, inversionPace, entry * exit), spiralPace, spiralBlend);
    const swim = MathUtils.smoothstep(this.distance, lake.approach, lake.dive)
      * (1 - MathUtils.smoothstep(this.distance, lake.surface - 16, lake.surface + 14));
    const plunge = MathUtils.smoothstep(-pointAt(this.distance).y,27,60);
    const pace = MathUtils.lerp(cruise, 10.5 + 7.8 * plunge, swim);
    const targetSpeed = MathUtils.clamp(MathUtils.lerp(pace, 13.1, approach), 7.8, topSpeed);
    this.speed = MathUtils.damp(this.speed, targetSpeed, 1.5, travelTime);
    this.distance += this.speed * travelTime;
    if (this.distance >= brakeStart) {
      this.distance = brakeStart;
      this.stationMotion = { elapsed: 0, duration: 2 * brakeDistance / this.speed, entering: true, speed: this.speed };
    }
  }
}
