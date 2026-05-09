/** @type {import('jest').Config} */
module.exports = {
  projects: [
    '<rootDir>/services/gateway/jest.config.js',
    '<rootDir>/services/auth/jest.config.js',
    '<rootDir>/services/product/jest.config.js',
    '<rootDir>/services/inventory/jest.config.js',
    '<rootDir>/services/order/jest.config.js',
    '<rootDir>/services/navigation/jest.config.js',
    '<rootDir>/services/loyalty/jest.config.js',
    '<rootDir>/services/notification/jest.config.js',
    '<rootDir>/services/analytics/jest.config.js',
  ],
};
