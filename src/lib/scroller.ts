const WORDS_PER_CHUNK = 8;

/**
 * Moves a text from right to left on one line.
 *
 * An article can be hundreds of thousands of pixels wide on one line, which
 * browsers won't draw, so only the few chunks near the screen are in the page.
 * It works on the DOM directly: a chunk has to be removed in the same frame as
 * the offset that makes up for it, or the text visibly jumps.
 */
export class Scroller {
  private chunks: { el: HTMLSpanElement; start: number; count: number; width: number }[] = [];
  private nextWord = 0;
  private x = 0;

  constructor(
    private viewport: HTMLElement,
    private track: HTMLElement,
    private words: string[],
  ) {}

  /** Shows the text from `word`, a little in from the side it enters on. */
  seek(word: number): void {
    this.track.replaceChildren();
    this.chunks = [];
    this.nextWord = Math.max(0, Math.min(word, this.words.length - 1));
    this.x = this.viewport.clientWidth * 0.6;
    this.fill();
    this.draw();
  }

  /** Index of the first word still on screen. */
  get position(): number {
    let left = this.x;
    for (const chunk of this.chunks) {
      if (left + chunk.width > 0) {
        const passed = Math.max(0, -left / chunk.width);
        return chunk.start + Math.floor(passed * chunk.count);
      }
      left += chunk.width;
    }
    return this.words.length;
  }

  /** Advances the text. Returns false when all of it has left the screen. */
  advance(ms: number, wordsPerMinute: number): boolean {
    const width = this.chunks.reduce((sum, chunk) => sum + chunk.width, 0);
    const count = this.chunks.reduce((sum, chunk) => sum + chunk.count, 0);
    if (count === 0) return false;
    this.x -= (width / count) * (wordsPerMinute / 60_000) * ms;
    while (this.chunks.length > 0 && this.x + this.chunks[0].width < 0) {
      const gone = this.chunks.shift()!;
      this.x += gone.width;
      gone.el.remove();
    }
    this.fill();
    this.draw();
    return this.chunks.length > 0;
  }

  private fill(): void {
    let right = this.x + this.chunks.reduce((sum, chunk) => sum + chunk.width, 0);
    const limit = this.viewport.clientWidth * 2;
    while (right < limit && this.nextWord < this.words.length) {
      const words = this.words.slice(this.nextWord, this.nextWord + WORDS_PER_CHUNK);
      const el = document.createElement("span");
      el.textContent = words.join(" ") + " ";
      this.track.append(el);
      const width = el.getBoundingClientRect().width;
      this.chunks.push({ el, start: this.nextWord, count: words.length, width });
      this.nextWord += words.length;
      right += width;
    }
  }

  private draw(): void {
    this.track.style.transform = `translate3d(${this.x}px, 0, 0)`;
  }
}
