import resolve from '@rollup/plugin-node-resolve';
import terser from '@rollup/plugin-terser';

export default {
  input: 'src/main.js',
  output: {
    file: 'dist/bundle.js',
    format: 'iife',
    name: 'BethlehemHouse3D',
    sourcemap: false,
  },
  plugins: [
    resolve(),
    terser(),
  ],
};
