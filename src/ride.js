import { MathUtils } from '../vendor/three.module.min.js';
import { tangentAt, trackLength, zoneAt } from './track.js?v=2';

const dwellSeconds = 3.2;
const normalRate = 2.5;

export class Ride {
  distance = 0;
  speed = 0;
  phase = 'ready';
  paused = false;
  stopRequested = false;
  lap = 0;
  dwell = 0;

  constructor(reducedMotion) {
    this.reducedMotion = reducedMotion;
  }

  get travelRate() {
    return this.reducedMotion ? 1 : normalRate;
  }

  depart() {
    this.phase = 'running';
    this.stopRequested = false;
    this.paused = false;
    this.speed = 0;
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
    if (this.paused || this.phase === 'ready' || this.phase === 'held') return;
    if (this.phase === 'dwell') {
      this.dwell -= dt;
      if (this.dwell <= 0) this.depart();
      return;
    }

    const travelTime = dt * this.travelRate;
    const zone = zoneAt(this.distance).name;
    const slope = tangentAt(this.distance + 4).y;
    const liftSpeed = zone === 'Signal Tower Lift' ? 10.5 : 17.5 - slope * 15;
    const topSpeed = this.reducedMotion ? 14 : 31;
    const remaining = trackLength - this.distance;
    const targetSpeed = Math.min(MathUtils.clamp(liftSpeed, 7.8, topSpeed), Math.max(1.8, Math.sqrt(remaining * 4.8)));
    this.speed = MathUtils.damp(this.speed, targetSpeed, remaining < 40 ? 3.9 : 1.5, travelTime);
    this.distance += this.speed * travelTime;
    if (this.distance >= trackLength) {
      this.distance = 0;
      this.speed = 0;
      this.lap++;
      this.phase = this.stopRequested ? 'held' : 'dwell';
      this.stopRequested = false;
      this.dwell = dwellSeconds;
    }
  }
}
