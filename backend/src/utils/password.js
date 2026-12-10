const bcrypt = require('bcryptjs');

const DEFAULT_SALT_ROUNDS = 10;
const MIN_SALT_ROUNDS = 10;
const MAX_SALT_ROUNDS = 14;

/**
 * Matches standard 60-character OpenBSD bcrypt hashes ($2a$, $2b$, $2y$).
 */
const BCRYPT_HASH_REGEX = /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/;

/**
 * Resolve bcrypt salt rounds from environment with safe bounds [10, 14].
 * Falls back to 10 when unset or invalid.
 */
const resolveSaltRounds = () => {
  const raw = process.env.BCRYPT_SALT_ROUNDS;
  if (raw === undefined || raw === null || String(raw).trim() === '') {
    return DEFAULT_SALT_ROUNDS;
  }

  const parsed = Number.parseInt(String(raw).trim(), 10);
  if (!Number.isFinite(parsed) || Number.isNaN(parsed)) {
    return DEFAULT_SALT_ROUNDS;
  }

  return Math.min(MAX_SALT_ROUNDS, Math.max(MIN_SALT_ROUNDS, parsed));
};

const BCRYPT_SALT_ROUNDS = resolveSaltRounds();

/**
 * Check whether a string is already a valid bcrypt hash.
 * Used to avoid accidental double-hashing during saves, updates, or migrations.
 */
const isBcryptHash = (value) => {
  return typeof value === 'string' && BCRYPT_HASH_REGEX.test(value);
};

/**
 * Hash a plaintext password using bcryptjs with configured salt rounds.
 * Returns the input unchanged if it is already a valid bcrypt hash.
 */
const hashPassword = async (plainPassword, saltRounds = resolveSaltRounds()) => {
  if (typeof plainPassword !== 'string' || plainPassword.length === 0) {
    throw new Error('Password must be a non-empty string.');
  }

  if (isBcryptHash(plainPassword)) {
    return plainPassword;
  }

  const rounds = Math.min(
    MAX_SALT_ROUNDS,
    Math.max(MIN_SALT_ROUNDS, Number.isFinite(saltRounds) ? saltRounds : DEFAULT_SALT_ROUNDS)
  );
  const salt = await bcrypt.genSalt(rounds);
  return bcrypt.hash(plainPassword, salt);
};

/**
 * Compare a candidate plaintext password against a stored bcrypt hash.
 */
const comparePassword = async (plainPassword, hashedPassword) => {
  if (typeof plainPassword !== 'string' || plainPassword.length === 0) {
    return false;
  }
  if (!isBcryptHash(hashedPassword)) {
    return false;
  }
  return bcrypt.compare(plainPassword, hashedPassword);
};

module.exports = {
  DEFAULT_SALT_ROUNDS,
  MIN_SALT_ROUNDS,
  MAX_SALT_ROUNDS,
  BCRYPT_SALT_ROUNDS,
  BCRYPT_HASH_REGEX,
  resolveSaltRounds,
  isBcryptHash,
  hashPassword,
  comparePassword,
};
