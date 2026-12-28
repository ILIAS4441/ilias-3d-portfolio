import gsap from 'gsap';

/**
 * Manages the active GSAP journey timeline and prevents duplicate sequences.
 * Supports clean pause, resume, and reset.
 */
export class AnimationManager {
  constructor() {
    this.timeline = null;
    this.state = 'idle'; // 'idle' | 'playing' | 'paused' | 'completed'
    this.onStateChange = null;
  }

  setState(next) {
    this.state = next;
    if (this.onStateChange) this.onStateChange(next);
  }

  createTimeline(onComplete) {
    this.kill();
    this.timeline = gsap.timeline({
      onComplete: () => {
        this.setState('completed');
        if (onComplete) onComplete();
      },
    });
    this.setState('playing');
    return this.timeline;
  }

  pause() {
    if (this.timeline && this.state === 'playing') {
      this.timeline.pause();
      this.setState('paused');
    }
  }

  resume() {
    if (this.timeline && this.state === 'paused') {
      this.timeline.play();
      this.setState('playing');
    }
  }

  kill() {
    if (this.timeline) {
      this.timeline.kill();
      this.timeline = null;
    }
    this.setState('idle');
  }

  isRunning() {
    return this.state === 'playing' || this.state === 'paused';
  }
}
