import { argon2id, hash, verify } from "argon2";

const ARGON2_OPTIONS = {
  type: argon2id,
  timeCost: 3,
  memoryCost: 65536, // 64 MiB por hash
  parallelism: 1,
} as const;

const MAX_CONCURRENT_HASHES = 1;
let running = 0;
const waiting: Array<() => void> = [];

async function withLimit<T>(task: () => Promise<T>): Promise<T> {
  if (running >= MAX_CONCURRENT_HASHES) {
    
    await new Promise<void>((resolve) => waiting.push(resolve));
  } else {
    running++;
  }

  try {
    return await task();
  } finally {
    const next = waiting.shift();
    if (next) next();
    else running--;
  }
}

export function hashPassword(password: string) {
  return withLimit(() => hash(password, ARGON2_OPTIONS));
}

export function verifyPassword(passwordHash: string, password: string) {
  return withLimit(() => verify(passwordHash, password));
}

let dummyHash: Promise<string> | undefined;
export function getDummyHash() {
  return (dummyHash ??= hashPassword("dummy-password"));
}
