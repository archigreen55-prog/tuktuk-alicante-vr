// The connection to the common town: LiveRoom with another address, another pace of states and the next town when this one is full.
import { LiveRoom } from './live.js';
import { packState } from './liveCode.js';
import { TOWN } from './townRules.js';

export class TownRoom extends LiveRoom {
  join(no = 1) { this.first = this.no = Math.max(1, Math.min(TOWN.count, no | 0)); this.tried = 1; this.connect(); }
  path() { return `/town/${this.no}${this.token ? `?token=${this.token}` : ''}`; }
  refused(why) { if (why !== 'full') { this.leave(why); return; } if (this.tried++ >= TOWN.count) { this.leave('townFull'); return; } this.no = this.no % TOWN.count + 1; this.tries = 0; this.connect(); }
  // near: somebody is near enough to see every move
  send(dt, st, near) {
    const still = Math.hypot(st.vx, st.vz) < 0.2, gap = 1 / (still ? TOWN.hz.still : near ? TOWN.hz.near : TOWN.hz.far);
    this.sendT = Math.min(this.sendT, gap) - dt; if (this.was !== still) { this.was = still; this.sendT = 0; } if (this.sendT > 0 || !this.open || !this.view) return; this.sendT += gap; this.ws.send(packState(st));
  }
  remote(id) { const q = super.remote(id); if (q) q.up = this.states.get(id).s; return q; }   // in the town this field is the height above the ground
}
