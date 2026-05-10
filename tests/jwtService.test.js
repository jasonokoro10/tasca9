const jwtService = require('../src/services/jwtService');
const jwt = require('jsonwebtoken');

describe('JwtService Unit Tests', () => {
  const userId = '507f1f77bcf86cd799439011';
  const role = 'USER';

  test('Debería generar un Access Token válido', () => {
    const token = jwtService.generateAccessToken(userId, role);
    expect(token).toBeDefined();
    
    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET || 'super_secret_access_key_2026');
    expect(decoded.userId).toBe(userId);
    expect(decoded.role).toBe(role);
  });

  test('Debería generar un Refresh Token válido', () => {
    const token = jwtService.generateRefreshToken(userId);
    expect(token).toBeDefined();
    
    const decoded = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET || 'super_secret_refresh_key_2026');
    expect(decoded.userId).toBe(userId);
    expect(decoded.tokenType).toBe('refresh');
  });

  test('Debería retornar null si el token es inválido', () => {
    const result = jwtService.verifyAccessToken('token_falso');
    expect(result).toBeNull();
  });
});
