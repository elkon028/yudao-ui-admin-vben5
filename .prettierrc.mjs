import config from '@vben/prettier-config';

export default {
  ...config,
  overrides: [
    {
      files: ['apps/web-local/**/*'],
      options: {
        bracketSameLine: true,
        printWidth: 120,
        semi: false,
      },
    },
  ],
};
