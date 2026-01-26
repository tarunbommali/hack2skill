/** @type {import('jest').Config} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/packages', '<rootDir>/services', '<rootDir>/apps'],
  testMatch: [
    '**/__tests__/**/*.ts',
    '**/?(*.)+(spec|test).ts'
  ],
  transform: {
    '^.+\\.ts$': 'ts-jest'
  },
  collectCoverageFrom: [
    'packages/*/src/**/*.ts',
    'services/*/src/**/*.ts',
    'apps/*/src/**/*.ts',
    '!**/*.d.ts',
    '!**/node_modules/**',
    '!**/dist/**'
  ],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'html'],
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  moduleNameMapping: {
    '^@shared/(.*)$': '<rootDir>/packages/shared/src/$1',
    '^@api-gateway/(.*)$': '<rootDir>/services/api-gateway/src/$1',
    '^@price-intelligence/(.*)$': '<rootDir>/services/price-intelligence/src/$1',
    '^@user-management/(.*)$': '<rootDir>/services/user-management/src/$1',
    '^@language-processing/(.*)$': '<rootDir>/services/language-processing/src/$1',
    '^@negotiation-coach/(.*)$': '<rootDir>/services/negotiation-coach/src/$1',
    '^@alert-service/(.*)$': '<rootDir>/services/alert-service/src/$1'
  },
  testTimeout: 30000
};