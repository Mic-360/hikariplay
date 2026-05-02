import { describe, it, expect } from 'vitest';
import { parseFilename, detectType } from './parse.js';

describe('parseFilename + detectType', () => {
  it('Naruto S01E03', () => {
    const p = parseFilename('Naruto.S01E03.mp4');
    expect(p.title).toBe('Naruto');
    expect(p.season).toBe(1);
    expect(p.episode).toBe(3);
    expect(detectType(p)).toBe('anime');
  });

  it('Spirited Away 2001 1080p', () => {
    const p = parseFilename('Spirited.Away.2001.1080p.mkv');
    expect(p.title).toBe('Spirited Away');
    expect(p.year).toBe(2001);
    expect(p.season).toBeUndefined();
    expect(p.episode).toBeUndefined();
    expect(detectType(p)).toBe('movie');
  });

  it('AOT Episode 05 — preserves all-caps', () => {
    const p = parseFilename('AOT.Episode.05.mkv');
    expect(p.title).toBe('AOT');
    expect(p.episode).toBe(5);
    expect(p.season).toBeUndefined();
    expect(detectType(p)).toBe('anime');
  });

  it('Inception (2010)', () => {
    const p = parseFilename('Inception (2010).mp4');
    expect(p.title).toBe('Inception');
    expect(p.year).toBe(2010);
    expect(detectType(p)).toBe('movie');
  });

  it('Zootopia 2 2025 4K scene tags', () => {
    const p = parseFilename('Zootopia.2.2025.2160p.4K.WEB.x265.10bit.AAC5.1-[YTS.BZ].mkv');
    expect(p.title).toBe('Zootopia 2');
    expect(p.year).toBe(2025);
    expect(detectType(p)).toBe('movie');
  });

  it('Dhurandhar 2025 HQ-Rip release', () => {
    const p = parseFilename('Dhurandhar.2025.HQ-Rip.1080p.V2.HDTC.Hindi-LiNE.x264-HDHub4u.Ms.mkv');
    expect(p.title).toContain('Dhurandhar');
    expect(p.title).not.toMatch(/1080p/i);
    expect(p.year).toBe(2025);
    expect(detectType(p)).toBe('movie');
  });

  it('Attack on Titan 1x05', () => {
    const p = parseFilename('Attack on Titan - 1x05 - Title.mkv');
    expect(p.season).toBe(1);
    expect(p.episode).toBe(5);
    expect(detectType(p)).toBe('anime');
  });

  it('MHA Season 2 Episode 5', () => {
    const p = parseFilename('MHA Season 2 Episode 5.mkv');
    expect(p.title).toBe('MHA');
    expect(p.season).toBe(2);
    expect(p.episode).toBe(5);
    expect(detectType(p)).toBe('anime');
  });

  it('bare title Akira', () => {
    const p = parseFilename('Akira.mp4');
    expect(p.title).toBe('Akira');
    expect(p.season).toBeUndefined();
    expect(p.episode).toBeUndefined();
    expect(p.year).toBeUndefined();
    expect(detectType(p)).toBe('movie');
  });

  it('empty edge .mkv — falls back to original', () => {
    const p = parseFilename('.mkv');
    expect(p.title).toBe('.mkv');
    expect(detectType(p)).toBe('movie');
  });
});
