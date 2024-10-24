// 拼音声母可能的首字母
const PINYIN_INITIAL_CONSONANT_LETTERS: string[] = [...'ABCDEFGHJKLMNOPQRSTWXYZ']
// 拼音声母对应的边界中文
const PINYIN_BOUNDARY_CHAR: string[] = [...'驁簿錯鵽樲鰒餜靃攟鬠纙鞪黁漚曝裠鶸蜶籜鶩鑂韻糳']

/**
 * 获取拼音首字母（大写）, 如果不是中文，返回原字符
 * 示例
 *  '中文' => 'ZW'
 *  '中文123' => 'ZW123'
 *  'abc' => 'abc'
 */
export function getChinesePinyinAbbreviation(str: string): string {
  // 空字符串直接返回
  if (!str) {
    return ''
  }
  if (str.length > 1) {
    return [...str].map((s) => getChinesePinyinAbbreviation(s)).join('')
  }
  // 判断字符是否为中文,不是中文返回原字符
  if (/[^\u4E00-\u9FA5]/.test(str)) {
    return str
  }
  const index = PINYIN_BOUNDARY_CHAR.findIndex((char) => {
    return char.localeCompare(str, 'zh-CN-u-co-pinyin') >= 0
  })
  return PINYIN_INITIAL_CONSONANT_LETTERS[index]!
}
