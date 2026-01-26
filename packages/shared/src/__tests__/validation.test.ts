import { validateSchema, ValidationError, isValidPhoneNumber, isValidCommodityName } from '../utils/validation';
import { UserProfileSchema } from '../models/user';
import * as fc from 'fast-check';

describe('Validation Utils', () => {
  describe('validateSchema', () => {
    it('should validate correct user profile data', () => {
      const validUserData = {
        userId: '123e4567-e89b-12d3-a456-426614174000',
        phoneNumber: '+919876543210',
        preferredLanguage: 'hindi',
        location: {
          state: 'Maharashtra',
          district: 'Pune',
          nearestMandi: 'Pune Mandi'
        },
        primaryCommodities: ['Rice', 'Wheat'],
        userType: 'farmer',
        createdAt: new Date(),
        lastActive: new Date()
      };

      expect(() => validateSchema(UserProfileSchema, validUserData)).not.toThrow();
    });

    it('should throw ValidationError for invalid data', () => {
      const invalidUserData = {
        phoneNumber: 'invalid-phone',
        preferredLanguage: 'unsupported-language'
      };

      expect(() => validateSchema(UserProfileSchema, invalidUserData))
        .toThrow(ValidationError);
    });
  });

  describe('isValidPhoneNumber', () => {
    it('should validate correct Indian phone numbers', () => {
      expect(isValidPhoneNumber('+919876543210')).toBe(true);
      expect(isValidPhoneNumber('+918765432109')).toBe(true);
      expect(isValidPhoneNumber('+917654321098')).toBe(true);
    });

    it('should reject invalid phone numbers', () => {
      expect(isValidPhoneNumber('9876543210')).toBe(false); // Missing +91
      expect(isValidPhoneNumber('+915876543210')).toBe(false); // Invalid first digit
      expect(isValidPhoneNumber('+91987654321')).toBe(false); // Too short
      expect(isValidPhoneNumber('+9198765432100')).toBe(false); // Too long
    });
  });

  describe('isValidCommodityName', () => {
    it('should validate correct commodity names', () => {
      expect(isValidCommodityName('Rice')).toBe(true);
      expect(isValidCommodityName('Basmati Rice')).toBe(true);
      expect(isValidCommodityName('Tur-Arhar')).toBe(true);
    });

    it('should reject invalid commodity names', () => {
      expect(isValidCommodityName('R')).toBe(false); // Too short
      expect(isValidCommodityName('')).toBe(false); // Empty
      expect(isValidCommodityName('Rice<script>')).toBe(false); // Contains invalid characters
    });
  });
});