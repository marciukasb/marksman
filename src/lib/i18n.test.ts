import { describe, it, expect } from 'vitest';
import { langOf, messages } from './i18n';

describe('i18n', () => {
  it('uses Lithuanian only when a site asks for it', () => {
    expect(langOf('lt')).toBe('lt');
    expect(langOf('en')).toBe('en');
    expect(langOf(undefined)).toBe('en');
    expect(langOf('de')).toBe('en');
  });

  it('picks the right Lithuanian form for each number', () => {
    const waiting = messages.lt.sync.waiting;
    expect(waiting(1)).toBe('1 pakeitimas laukia paskelbimo');
    expect(waiting(21)).toBe('21 pakeitimas laukia paskelbimo');
    expect(waiting(2)).toBe('2 pakeitimai laukia paskelbimo');
    expect(waiting(9)).toBe('9 pakeitimai laukia paskelbimo');
    expect(waiting(22)).toBe('22 pakeitimai laukia paskelbimo');
    expect(waiting(10)).toBe('10 pakeitimų laukia paskelbimo');
    expect(waiting(11)).toBe('11 pakeitimų laukia paskelbimo');
    expect(waiting(15)).toBe('15 pakeitimų laukia paskelbimo');
    expect(waiting(20)).toBe('20 pakeitimų laukia paskelbimo');
  });

  it('mentions unsynced posts only when there are some', () => {
    expect(messages.lt.projects.confirmRemove('Bitės', 0)).toBe('Pašalinti Bitės?');
    expect(messages.lt.projects.confirmRemove('Bitės', 3)).toContain('3 nepaskelbti įrašai lieka');
  });
});
