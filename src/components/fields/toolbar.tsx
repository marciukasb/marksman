import { commands, type ICommand } from '@uiw/react-md-editor';
import type { Messages } from '../../lib/i18n';

const titled = (command: ICommand, title: string): ICommand => ({
  ...command,
  buttonProps: { ...command.buttonProps, title, 'aria-label': title },
});

// What someone writing a post needs; the full toolbar adds code, tables and other developer tools
export function simpleCommands(t: Messages): ICommand[] {
  return [
    titled(commands.bold, t.toolbar.bold),
    titled(commands.italic, t.toolbar.italic),
    // The library draws this button as the words "Heading 2"
    { ...titled(commands.heading2, t.toolbar.heading), icon: <strong style={{ fontSize: 13 }}>H</strong> },
    commands.divider,
    titled(commands.link, t.toolbar.link),
    titled(commands.quote, t.toolbar.quote),
    titled(commands.unorderedListCommand, t.toolbar.bulletList),
    titled(commands.orderedListCommand, t.toolbar.numberedList),
  ];
}

// Drops the edit/preview switches, so the text and its preview always show side by side
export const simpleExtraCommands = (t: Messages): ICommand[] => [titled(commands.fullscreen, t.toolbar.fullscreen)];
