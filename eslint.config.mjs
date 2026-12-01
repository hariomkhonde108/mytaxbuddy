import tseslint from 'typescript-eslint';
export default [{ ignores: ['dist/**', '.astro/**', 'node_modules/**', 'test-results/**'] }, ...tseslint.configs.recommended];
