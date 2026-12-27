const WORDS_PER_CHUNK = 8;

type Chunk = { el: HTMLSpanElement; start: number; count: number; width: number };

/**
 * Moves a text from right to left on one line.
 *
 * An article can be hundreds of thousands of pixels wide on one line, which
 * browsers won't draw, so only the few chunks near the screen are in the page.
 * It works on the DOM directly: a chunk has to be removed in the same frame as
 * the offset that makes up for it, or the text visibly jumps.
 */
export class Scroller {
  private chunks: Chunk[] = [];
  private nextWord = 0;
  private x = 0;
  /** Where this reading began. Words before it are only shown for context. */
  private from = 0;

  constructor(
    private viewport: HTMLElement,
    private track: HTMLElement,
    private words: string[],
  ) {}

  /** Goes on from `word`, past mid-screen, with the words before it faded. */
  seek(word: number): void {
    this.track.replaceChildren();
    this.chunks = [];
    this.from = Math.max(0, Math.min(word, this.words.length - 1));
    this.nextWord = this.from;
    this.x = this.viewport.clientWidth * 0.6;
    this.fill();
    this.fillLeft();
    this.draw();
  }

  /** Index of the first word still on screen, not counting the faded ones. */
  get position(): number {
    let left = this.x;
    for (const chunk of this.chunks) {
      if (left + chunk.width > 0) {
        const passed = Math.max(0, -left / chunk.width);
        return Math.max(this.from, chunk.start + Math.floor(passed * chunk.count));
      }
      left += chunk.width;
    }
    return this.words.length;
  }

  /** Moves the text left. Returns false when all of it has left the screen. */
  advance(pixels: number): boolean {
    this.x -= pixels;
    while (this.chunks.length > 0 && this.x + this.chunks[0].width < 0) {
      const gone = this.chunks.shift()!;
      this.x += gone.width;
      gone.el.remove();
    }
    this.fill();
    this.draw();
    return this.chunks.length > 0;
  }

  /** Call when the text size has changed. What is mid-screen stays there. */
  resize(): void {
    const middle = this.viewport.clientWidth / 2;
    let before = this.x;
    let after = this.x;
    let shift = 0;
    for (const chunk of this.chunks) {
      const width = chunk.el.getBoundingClientRect().width;
      if (before <= middle) {
        const passed = Math.min(1, (middle - before) / chunk.width);
        shift = before + passed * chunk.width - (after + passed * width);
      }
      before += chunk.width;
      after += width;
      chunk.width = width;
    }
    this.x += shift;
    this.fillLeft();
    this.fill();
    this.draw();
  }

  private chunk(start: number, end: number, place: (el: HTMLSpanElement) => void): Chunk {
    const words = this.words.slice(start, end);
    const el = document.createElement("span");
    el.textContent = words.join(" ") + " ";
    if (start < this.from) el.className = "passed";
    place(el);
    return { el, start, count: words.length, width: el.getBoundingClientRect().width };
  }

  /** Puts back earlier words where there is room for them at the left. */
  private fillLeft(): void {
    while (this.x > 0 && this.chunks.length > 0 && this.chunks[0].start > 0) {
      const end = this.chunks[0].start;
      const start = Math.max(0, end - WORDS_PER_CHUNK);
      const chunk = this.chunk(start, end, (el) => this.track.prepend(el));
      this.chunks.unshift(chunk);
      this.x -= chunk.width;
    }
  }

  private fill(): void {
    let right = this.x + this.chunks.reduce((sum, chunk) => sum + chunk.width, 0);
    const limit = this.viewport.clientWidth * 2;
    while (right < limit && this.nextWord < this.words.length) {
      const end = this.nextWord + WORDS_PER_CHUNK;
      const chunk = this.chunk(this.nextWord, end, (el) => this.track.append(el));
      this.chunks.push(chunk);
      this.nextWord += chunk.count;
      right += chunk.width;
    }
  }

  private draw(): void {
    this.track.style.transform = `translate3d(${this.x}px, 0, 0)`;
  }
}
