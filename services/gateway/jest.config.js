const baseConfig = require('../../jest.config.base');

/** @type {import('jest').Config} */
module.exports = {
  ...baseConfig,
  displayName: 'gateway',
  transformIgnorePatterns: [
    'node_modules/(?!(http-proxy-middleware|path-to-regexp)/)',
  ],
  transform: {
    ...baseConfig.transform,
    '^.+\\.js$': ['ts-jest', {
      tsconfig: 'tsconfig.json',
      useESM: false,
    }],
  },
};
