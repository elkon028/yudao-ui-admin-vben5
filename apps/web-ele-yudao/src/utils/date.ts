import dayjs from 'dayjs'

import { $t } from '#/locales'

/** 时间选择器 props */
export function getDatePickerProps(type?: string) {
  return {
    placeholder: '请选择日期',
    startPlaceholder: $t('utils.rangePicker.beginTime'),
    endPlaceholder: $t('utils.rangePicker.endTime'),
    shortcuts:
      type === 'daterange'
        ? [
            {
              text: $t('utils.rangePicker.today'),
              value: () => {
                return [dayjs().startOf('day'), dayjs().endOf('day')]
              },
            },
            {
              text: $t('utils.rangePicker.yesterday'),
              value: () => {
                return [dayjs().subtract(1, 'day').startOf('day'), dayjs().subtract(1, 'day').endOf('day')]
              },
            },
            {
              text: $t('utils.rangePicker.last7Days'),
              value: () => {
                return [dayjs().subtract(7, 'day').startOf('day'), dayjs().endOf('day')]
              },
            },
            {
              text: $t('utils.rangePicker.last30Days'),
              value: () => {
                return [dayjs().subtract(30, 'day').startOf('day'), dayjs().endOf('day')]
              },
            },
            {
              text: $t('utils.rangePicker.thisWeek'),
              value: () => {
                return [dayjs().startOf('week'), dayjs().endOf('day')]
              },
            },
            {
              text: $t('utils.rangePicker.lastWeek'),
              value: () => {
                return [dayjs().subtract(1, 'week').startOf('day'), dayjs().endOf('day')]
              },
            },
            {
              text: $t('utils.rangePicker.thisMonth'),
              value: () => {
                return [dayjs().startOf('month'), dayjs().endOf('day')]
              },
            },
            {
              text: $t('utils.rangePicker.lastMonth'),
              value: () => {
                return [dayjs().subtract(1, 'month').startOf('month'), dayjs().subtract(1, 'month').endOf('month')]
              },
            },
          ]
        : undefined,
  }
}
