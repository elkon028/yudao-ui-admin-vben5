import config from '@vben/prettier-config';

export default {
  ...config,
  overrides: [
    {
      files: [
        'apps/web-local/**/*',
        'apps/web-antd-yudao/**/*',
        'apps/sfu-server/**/*',
      ],
      options: {
        bracketSameLine: true,
        printWidth: 120,
        semi: false,
      },
    },
  ],
};
