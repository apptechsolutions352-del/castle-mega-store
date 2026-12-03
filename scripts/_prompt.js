import readline from 'node:readline/promises';
import { StringDecoder } from 'node:string_decoder';

export async function prompt(label) {
  const terminal = readline.createInterface({ input: process.stdin, output: process.stdout });
  try {
    return (await terminal.question(label)).trim();
  } finally {
    terminal.close();
  }
}

export function promptSecret(label) {
  return new Promise((resolve, reject) => {
    const input = process.stdin;
    if (!input.isTTY || typeof input.setRawMode !== 'function') {
      reject(new Error('Run this command in an interactive terminal so the password can be entered without echo.'));
      return;
    }

    let value = '';
    const decoder = new StringDecoder('utf8');
    const cleanup = () => {
      input.off('data', onData);
      input.setRawMode(false);
      input.pause();
    };
    const onData = chunk => {
      for (const character of decoder.write(chunk)) {
        if (character === '\x03') {
          cleanup();
          process.stdout.write('\n');
          reject(new Error('Password entry cancelled.'));
          return;
        }
        if (character === '\n' || character === '\r') {
          cleanup();
          process.stdout.write('\n');
          resolve(value);
          return;
        }
        if (character === '\b' || character === '\x7f') {
          if (value.length) {
            value = Array.from(value).slice(0, -1).join('');
            process.stdout.write('\b \b');
          }
          continue;
        }
        if (character.codePointAt(0) >= 32) {
          value += character;
          process.stdout.write('*');
        }
      }
    };

    process.stdout.write(label);
    input.setRawMode(true);
    input.resume();
    input.on('data', onData);
  });
}
