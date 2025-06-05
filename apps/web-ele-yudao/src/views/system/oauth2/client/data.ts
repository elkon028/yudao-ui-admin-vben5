import type { VbenFormSchema } from '#/adapter/form'
import type { ActionClickEvent, VxeTableGridOptions } from '#/adapter/vxe-table'
import type { SystemOAuth2Client } from '#/api'

import { z } from '#/adapter/form'
import { CommonStatusEnum, DICT_TYPE, getDictOptions } from '#/utils'

/** 新增/修改的表单 */
export function useMainFormSchema(): VbenFormSchema[] {
  return [
    {
      fieldName: 'id',
      component: 'Input',
      dependencies: {
        triggerFields: [''],
        show: () => false,
      },
    },
    {
      fieldName: 'clientId',
      label: '客户端编号',
      component: 'Input',
      componentProps: {
        maxlength: 30,
        placeholder: '请输入客户端编号',
      },
      rules: 'required',
    },
    {
      fieldName: 'secret',
      label: '客户端密钥',
      component: 'Input',
      componentProps: {
        maxlength: 60,
        placeholder: '请输入客户端密钥',
      },
      rules: 'required',
    },
    {
      fieldName: 'name',
      label: '应用名',
      component: 'Input',
      componentProps: {
        maxlength: 20,
        placeholder: '请输入应用名',
      },
      rules: 'required',
    },
    {
      fieldName: 'logo',
      label: '应用图标',
      component: 'ImageUpload',
      componentProps: {
        size: 70,
        limit: 1,
        listType: 'picture-card',
      },
      rules: 'required',
    },
    {
      fieldName: 'description',
      label: '应用描述',
      component: 'Input',
      componentProps: {
        type: 'textarea',
        maxlength: 60,
        placeholder: '请输入应用描述',
      },
    },
    {
      fieldName: 'status',
      label: '状态',
      component: 'RadioGroup',
      componentProps: {
        options: getDictOptions(DICT_TYPE.COMMON_STATUS, 'number'),
      },
      rules: z.number().default(CommonStatusEnum.ENABLE),
    },
    {
      fieldName: 'accessTokenValiditySeconds',
      label: '访问令牌的有效期',
      component: 'InputNumber',
      componentProps: {
        min: 0,
        placeholder: '请输入访问令牌的有效期，单位：秒',
        controlsPosition: 'right',
      },
      rules: 'required',
    },
    {
      fieldName: 'refreshTokenValiditySeconds',
      label: '刷新令牌的有效期',
      component: 'InputNumber',
      componentProps: {
        min: 0,
        placeholder: '请输入刷新令牌的有效期，单位：秒',
        controlsPosition: 'right',
      },
      rules: 'required',
    },
    {
      fieldName: 'authorizedGrantTypes',
      label: '授权类型',
      component: 'Select',
      defaultValue: [],
      componentProps: {
        multiple: true,
        options: getDictOptions(DICT_TYPE.SYSTEM_OAUTH2_GRANT_TYPE),
        placeholder: '请输入授权类型',
      },
      rules: 'required',
    },
    {
      fieldName: 'scopes',
      label: '授权范围',
      component: 'Select',
      defaultValue: [],
      componentProps: {
        options: [],
        multiple: true,
        filterable: true,
        allowCreate: true,
        placeholder: '请输入授权范围',
      },
    },
    {
      fieldName: 'autoApproveScopes',
      label: '自动授权范围',
      component: 'Select',
      defaultValue: [],
      componentProps: {
        options: [],
        multiple: true,
        placeholder: '请输入自动授权范围',
      },
      dependencies: {
        componentProps: (values) => {
          // 如果【授权范围】删除了某个选项，则【自动授权范围】中也要删除该选项
          const scopes = new Set(values.scopes || [])
          values.autoApproveScopes = values.autoApproveScopes.filter((item: string) => scopes.has(item))
          return {
            options: (values.scopes || []).map((txt: string) => ({ label: txt, value: txt })),
          }
        },
        triggerFields: ['scopes'],
      },
    },
    {
      fieldName: 'redirectUris',
      label: '可重定向的 URI 地址',
      component: 'InputTag',
      defaultValue: [],
      componentProps: {
        placeholder: '请输入可重定向的 URI 地址',
      },
      dependencies: {
        componentProps: (values) => {
          const redirectUris = useArrayUnique(values.redirectUris || [])
          return {
            modelValue: redirectUris.value,
          }
        },
        triggerFields: ['redirectUris'],
      },
      rules: 'required',
    },
    {
      fieldName: 'authorities',
      label: '权限',
      component: 'InputTag',
      defaultValue: [],
      componentProps: {
        placeholder: '请输入权限',
      },
      dependencies: {
        componentProps: (values) => {
          const authorities = useArrayUnique(values.authorities || [])
          return {
            modelValue: authorities.value,
          }
        },
        triggerFields: ['authorities'],
      },
    },
    {
      fieldName: 'resourceIds',
      label: '资源',
      component: 'InputTag',
      defaultValue: [],
      componentProps: {
        placeholder: '请输入资源',
      },
      dependencies: {
        componentProps: (values) => {
          const resourceIds = useArrayUnique(values.resourceIds || [])
          return {
            modelValue: resourceIds.value,
          }
        },
        triggerFields: ['resourceIds'],
      },
    },
    {
      fieldName: 'additionalInformation',
      label: '附加信息',
      component: 'Input',
      componentProps: {
        type: 'textarea',
        maxlength: 60,
        placeholder: '请输入附加信息，JSON 格式数据',
      },
    },
  ]
}

/** 列表的搜索表单 */
export function useMainSearchSchema() {
  return [
    { label: '应用名', field: 'name', type: 'Input' },
    { label: '状态', field: 'status', type: 'Select', options: getDictOptions(DICT_TYPE.COMMON_STATUS, 'number') },
  ]
}

/** 列表的字段 */
export function useMainGridColumns<T = SystemOAuth2Client.OAuth2Client>(
  onActionClick: ActionClickEvent<T>,
): VxeTableGridOptions['columns'] {
  return [
    {
      field: 'logo',
      title: '应用图标',
      align: 'center',
      minWidth: 80,
      className: 'cell-column-center',
      cellRender: {
        name: 'CellImage',
      },
    },
    {
      field: 'name',
      title: '应用名',
      minWidth: 200,
    },
    {
      field: 'clientId',
      title: '客户端编号',
      minWidth: 200,
    },
    {
      field: 'secret',
      title: '客户端密钥',
      minWidth: 200,
    },
    {
      field: 'status',
      title: '状态',
      align: 'center',
      minWidth: 80,
      cellRender: {
        name: 'CellDict',
        props: { type: DICT_TYPE.COMMON_STATUS },
      },
    },
    {
      field: 'accessTokenValiditySeconds',
      title: '访问令牌的有效期',
      minWidth: 130,
      formatter: ({ cellValue }) => `${cellValue} 秒`,
    },
    {
      field: 'refreshTokenValiditySeconds',
      title: '刷新令牌的有效期',
      minWidth: 130,
      formatter: ({ cellValue }) => `${cellValue} 秒`,
    },
    {
      field: 'authorizedGrantTypes',
      title: '授权类型',
      minWidth: 180,
    },
    {
      field: 'createTime',
      title: '创建时间',
      minWidth: 180,
      formatter: 'formatDateTime',
    },
    {
      title: '操作',
      width: 130,
      cellRender: {
        attrs: { click: onActionClick },
        name: 'CellAction',
        options: [
          {
            code: 'edit',
            access: ['system:oauth2-client:update'],
          },
          {
            code: 'delete',
            disabled: ({ row }: any) => row.clientId === 'default',
            show: ['system:oauth2-client:delete'],
          },
        ],
      },
    },
  ]
}
