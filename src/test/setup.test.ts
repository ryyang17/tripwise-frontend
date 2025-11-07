import { describe, it, expect } from 'vitest';

describe('Vitest Setup Verification', () => {
  it('should run a basic test', () => {
    expect(true).toBe(true);
  });

  it('should handle basic math operations', () => {
    expect(2 + 2).toBe(4);
    expect(10 - 5).toBe(5);
  });

  it('should work with objects', () => {
    const user = { name: 'Test', age: 25 };
    expect(user).toHaveProperty('name');
    expect(user.name).toBe('Test');
  });

  it('should work with arrays', () => {
    const numbers = [1, 2, 3, 4, 5];
    expect(numbers).toHaveLength(5);
    expect(numbers).toContain(3);
  });
});
