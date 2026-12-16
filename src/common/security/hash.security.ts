import { compare, hash } from 'bcryptjs';

export const generateHash = (input: string, salt = 10): Promise<string> =>
  hash(input, salt);

export const compareHash = (
  input: string,
  hashedValue: string,
): Promise<boolean> => compare(input, hashedValue);
