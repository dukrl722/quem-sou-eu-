function shuffle<T>(items: readonly T[], random: () => number): T[] {
    const result: T[] = [...items];
    for (let i: number = result.length - 1; i > 0; i--) {
        const j: number = Math.floor(random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
}

export function buildDeck(
    words: readonly string[],
    seen: ReadonlySet<string>,
    random: () => number = Math.random,
): string[] {
    return [
        ...shuffle(
            words.filter((w: string) => !seen.has(w)),
            random,
        ),
        ...shuffle(
            words.filter((w: string) => seen.has(w)),
            random,
        ),
    ];
}
