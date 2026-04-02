import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',        
    globals: true,
    include: ['src/**/*.test.ts'],  
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/**/*.ts'],      
      exclude: [
        'node_modules/',
        'src/test/',
        '**/*.test.ts',
        '**/*.spec.ts',
      ],
    },
  },
});