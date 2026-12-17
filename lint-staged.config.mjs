const config = {
  "*.{js,jsx,ts,tsx,mjs,cjs}": ["eslint --fix --max-warnings 0", "prettier --write"],
  "*.{json,md,css,yml,yaml}": ["prettier --write"],
  "*.{js,jsx,ts,tsx,mjs,cjs,json,md,yml,yaml,css}": ["secretlint"],
};

export default config;
