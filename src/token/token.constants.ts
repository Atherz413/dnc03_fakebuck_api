/**
 * The only algorithm tokens are signed with and accepted in. Fixed in code:
 * it is tied to the key type (a shared secret), and pinning it on verify
 * rejects tokens whose header claims another `alg` (e.g. `none`).
 */
export const JWT_ALGORITHM = 'HS256';
