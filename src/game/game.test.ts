import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildDeck } from './deck.ts';
import { LINE, fitText } from './fitText.ts';
import { isTap, swipeAnswer } from './swipe.ts';
import { themes, type Theme } from './themes.ts';
import { createTiltDetector, faceUp, type Tilt, type TiltDetector, type Vector } from './tilt.ts';

const still: Vector = { x: 0, y: 0, z: 0 };

test('tela para o teto é positivo, para o chão é negativo, em pé é zero', () => {
    assert.equal(faceUp({ x: 0, y: 0, z: -9.8 }, still), 1);
    assert.equal(faceUp({ x: 0, y: 0, z: 9.8 }, still), -1);
    assert.ok(Math.abs(faceUp({ x: -9.8, y: 0, z: 0 }, null)!) < 1e-9);
    assert.ok(Math.abs(faceUp({ x: 9.8, y: 0, z: 0 }, null)!) < 1e-9);
});

test('desconta a aceleração do movimento e ignora queda livre', () => {
    assert.ok(Math.abs(faceUp({ x: -9.8, y: 0, z: -12 }, { x: 0, y: 0, z: -12 })!) < 1e-9);
    assert.equal(faceUp(still, null), null);
});

test('um gesto conta uma única vez até voltar à posição reta', () => {
    const detect: TiltDetector = createTiltDetector();
    const out: (Tilt | null)[] = [0, 0.5, 0.7, 0.95, 0.7, 0.5, 0.7, 0.1, -0.5, -0.8, -0.9, 0].map(detect);
    assert.deepEqual(out.filter(Boolean), ['up', 'down']);
    assert.equal(out[2], 'up');
    assert.equal(out[9], 'down');
});

test('não dispara se começar inclinado', () => {
    const detect: TiltDetector = createTiltDetector();
    assert.equal(detect(0.9), null);
    assert.equal(detect(0), null);
    assert.equal(detect(0.9), 'up');
});

test('baralho tem todas as palavras e deixa as já vistas para o fim', () => {
    const deck: string[] = buildDeck(['a', 'b', 'c', 'd'], new Set(['a', 'c']));
    assert.deepEqual(deck.slice(0, 2).sort(), ['b', 'd']);
    assert.deepEqual(deck.slice(2).sort(), ['a', 'c']);
});

test('temas não têm palavras vazias nem repetidas', () => {
    for (const theme of themes) {
        assert.ok(theme.words.length >= 100, theme.name);
        assert.ok(theme.words.every(Boolean), theme.name);
        assert.equal(new Set(theme.words).size, theme.words.length, theme.name);
    }
});

test('todas as palavras cabem em um celular pequeno deitado, em tamanho legível', () => {
    const [width, height]: [number, number] = [667 - 48, 375 * 0.6];
    for (const word of themes.flatMap((t: Theme) => t.words)) {
        const size: number = fitText(word, width, height, 150);
        assert.ok(size >= 44, `${word}: ${size}`);
        assert.ok(size * LINE <= height, word);
    }
    assert.ok(fitText('Gato', width, height, 150) >= 140);
    assert.ok(fitText('Secador de cabelo', width, height, 150) * LINE * 2 <= height);
});

test('arrastar para cima acerta, para baixo pula, e toques acidentais não contam', () => {
    assert.equal(swipeAnswer({ dx: 5, dy: -120, vy: -0.1 }), 'up');
    assert.equal(swipeAnswer({ dx: 5, dy: 120, vy: 0.1 }), 'down');
    assert.equal(swipeAnswer({ dx: 0, dy: -40, vy: -0.9 }), 'up');
    assert.equal(swipeAnswer({ dx: 0, dy: -40, vy: -0.1 }), null);
    assert.equal(swipeAnswer({ dx: 0, dy: -40, vy: 0.9 }), null);
    assert.equal(swipeAnswer({ dx: 200, dy: 90, vy: 0.9 }), null);
    assert.equal(swipeAnswer({ dx: 0, dy: 4, vy: 0 }), null);
});

test('toque rápido conta; segurar ou deslizar um pouco, não', () => {
    assert.ok(isTap({ dx: 2, dy: 3 }, 120));
    assert.ok(!isTap({ dx: 0, dy: 0 }, 900));
    assert.ok(!isTap({ dx: 0, dy: 25 }, 120));
});
