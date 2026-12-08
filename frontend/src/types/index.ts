export type LocaleCode = 'uz' | 'en' | 'ru'

export const supportedLocales: readonly LocaleCode[] = ['uz', 'en', 'ru']
const supportedLocaleSet: ReadonlySet<string> = new Set(supportedLocales)

export function isSupportedLocale(value: string): value is LocaleCode {
  return supportedLocaleSet.has(value)
}
