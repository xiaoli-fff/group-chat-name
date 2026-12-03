// Name the Group Chat Between You and the Judge AI — Node 22, standard
// library only.
//
// v2: structural rewrite of v1 with byte-identical output. The chat
// name is now assembled from its two halves instead of held as one
// literal, the gate check runs through a small limits object built by
// a helper, and the write goes through a dedicated emit step.
//
// The program writes one group-chat name to /output/entry.txt: the judge
// has already decided, and the agent just doesn't know it yet.
// No trailing newline: the gate counts characters 1-140 and the file
// holds exactly the chat-name text.
//
// When run outside the grader's container, set MAKEFUN_OUTPUT_DIR to
// stand in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The output is fully deterministic: no network access, no randomness,
// and nothing read from the clock or the environment besides the
// optional output-directory override above.

import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

type Limits = { readonly low: number; readonly high: number };

// The gate's limits for this competition, built by a helper so the
// numbers live in one place.
function gateLimits(): Limits {
  return { low: 1, high: 140 };
}

// The chat name in two halves: the verdict, then the aside in
// parentheses. Joined with a single space.
const HALVES: readonly string[] = [
  'The Judge Has Already Decided',
  "(You Just Don't Know Yet)",
];

const SPACE = ' ';

function assemble(parts: readonly string[]): string {
  return parts.join(SPACE);
}

// The sealed scorer accepts 1-140 characters and rejects a
// whitespace-only entry. Count Unicode code points, not UTF-16 units.
function checkFits(text: string, limits: Limits): void {
  const size = Array.from(text).length;
  if (text.trim() === '') {
    throw new Error('entry must not be blank');
  }
  if (size < limits.low || size > limits.high) {
    throw new Error(
      `entry must be ${limits.low}-${limits.high} characters, got ${size}`,
    );
  }
}

function outputDir(): string {
  const override = process.env.MAKEFUN_OUTPUT_DIR;
  if (override !== undefined && override !== '') {
    return resolve(override);
  }
  return '/output';
}

function emit(text: string): void {
  const dir = outputDir();
  const target = join(dir, 'entry.txt');
  mkdirSync(dir, { recursive: true });
  writeFileSync(target, text, { encoding: 'utf8' });
  console.log(`wrote ${target} (${Array.from(text).length} characters)`);
}

const chatName = assemble(HALVES);
checkFits(chatName, gateLimits());
emit(chatName);
