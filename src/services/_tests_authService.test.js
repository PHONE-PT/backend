/**
 * Simple unit tests for authService using jest by mocking db
 * Run: npm test
 */
const authService = require('../authService');
const db = require('../../../src/db');
const bcrypt = require('bcrypt');

jest.mock('../../../src/db');

describe('authService.register', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  test('registers new user', async () => {
    db.query
      // check existing -> returns []
      .mockResolvedValueOnce([])
      // insert -> returns object with insertId
      .mockResolvedValueOnce({ insertId: 10 })
      // select inserted
      .mockResolvedValueOnce([{ id: 10, user_id: 'u1', email: 'a@b.com', nickname: 'n' }]);

    const user = await authService.register({ user_id: 'u1', user_pw: 'password123', email: 'a@b.com', nickname: 'n' });
    expect(user).toBeDefined();
    expect(user.user_id).toBe('u1');
  });

  test('throws if missing fields', async () => {
    await expect(authService.register({ user_id: '', user_pw: '', email: '' })).rejects.toThrow();
  });
});

describe('authService.login', () => {
  beforeEach(() => jest.resetAllMocks());

  test('login success returns tokens', async () => {
    const hashed = await bcrypt.hash('password123', 1);
    db.query
      // findByUserId
      .mockResolvedValueOnce([{ id: 2, user_id: 'u2', password: hashed }])
      // update refresh token
      .mockResolvedValueOnce({ affectedRows: 1 });

    const tokens = await authService.login({ user_id: 'u2', user_pw: 'password123' });
    expect(tokens.accessToken).toBeDefined();
    expect(tokens.refreshToken).toBeDefined();
  });

  test('login fails wrong password', async () => {
    const hashed = await bcrypt.hash('password123', 1);
    db.query.mockResolvedValueOnce([{ id: 2, user_id: 'u2', password: hashed }]);
    await expect(authService.login({ user_id: 'u2', user_pw: 'wrong' })).rejects.toThrow();
  });
});