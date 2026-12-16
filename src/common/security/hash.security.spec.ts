import { compareHash, generateHash } from './hash.security';

describe('password hash helpers', () => {
  it('hashes and verifies a password', async () => {
    const hashed = await generateHash('correct horse battery staple');
    expect(hashed).not.toBe('correct horse battery staple');
    await expect(
      compareHash('correct horse battery staple', hashed),
    ).resolves.toBe(true);
    await expect(compareHash('wrong password', hashed)).resolves.toBe(false);
  });
});
