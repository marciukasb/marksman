import { describe, it, expect } from 'vitest';
import { messages } from '../../lib/i18n';
import { simpleCommands, simpleExtraCommands } from './toolbar';

describe('simple toolbar', () => {
  it('keeps only writing tools, titled in the site language', () => {
    const buttons = simpleCommands(messages.lt).filter(c => c.keyCommand !== 'divider');
    expect(buttons.map(c => c.name)).toEqual(['bold', 'italic', 'heading2', 'link', 'quote', 'unordered-list', 'ordered-list']);
    expect(buttons.map(c => c.buttonProps?.title)).toEqual([
      'Paryškinti', 'Kursyvas', 'Paantraštė', 'Nuoroda', 'Citata', 'Sąrašas', 'Numeruotas sąrašas',
    ]);
    expect(buttons[0].buttonProps?.['aria-label']).toBe('Paryškinti');
  });

  it('leaves only full screen on the right', () => {
    expect(simpleExtraCommands(messages.lt).map(c => [c.name, c.buttonProps?.title])).toEqual([['fullscreen', 'Visas ekranas']]);
  });
});
