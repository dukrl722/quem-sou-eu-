const LETTER: number = 0.86;
const SHORT_WORD: number = 5;
const SHORT_LETTER: number = 1;
export const LINE: number = 1.57;

function countLines(words: string[], lettersPerLine: number): number {
    let lines: number = 1;
    let used: number = 0;
    for (const { length } of words) {
        if (used > 0 && used + 1 + length > lettersPerLine) {
            lines++;
            used = length;
        } else {
            used += (used > 0 ? 1 : 0) + length;
        }
    }
    return lines;
}

export function fitText(text: string, width: number, height: number, max: number): number {
    const words: string[] = text.split(' ');
    const widest: number = Math.max(
        ...words.map((w: string) => w.length * (w.length <= SHORT_WORD ? SHORT_LETTER : LETTER)),
    );
    for (let size: number = max; size > 16; size -= 2) {
        const lettersPerLine: number = Math.floor(width / (size * LETTER));
        if (widest * size <= width && countLines(words, lettersPerLine) * size * LINE <= height) return size;
    }
    return 16;
}
