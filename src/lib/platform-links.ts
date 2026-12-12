import type { Model } from './catalog';

export type SiteLocale = 'en' | 'zh';
type Localized = Record<SiteLocale, string>;
export interface PlatformLink {
  officialUrl: string | Localized;
  label: Localized;
  affiliateUrl?: string;
  isSponsored?: boolean;
  informational?: boolean;
}

export const platformLinks: Record<Model, PlatformLink> = {
  seedance: { officialUrl: { en: 'https://dreamina.capcut.com/', zh: 'https://jimeng.jianying.com/' }, label: { en: 'Seedance', zh: '即梦' } },
  kling: { officialUrl: 'https://klingai.com/', label: { en: 'Kling', zh: '可灵' } },
  veo: { officialUrl: 'https://flow.google.com/', label: { en: 'Google Flow', zh: 'Google Flow' } },
  sora: { officialUrl: 'https://help.openai.com/en/articles/20001152-what-to-know-about-the-sora-discontinuation', label: { en: 'Sora information', zh: 'Sora 服务说明' }, informational: true },
  wan: { officialUrl: 'https://wan.video/', label: { en: 'Wan', zh: 'Wan' } },
};

export function resolvePlatformLink(link: PlatformLink, locale: SiteLocale) {
  const official = typeof link.officialUrl === 'string' ? link.officialUrl : link.officialUrl[locale];
  const url = new URL(link.affiliateUrl ?? official);
  if (url.protocol !== 'https:' || url.username || url.password) throw new Error('Platform links require a public HTTPS URL.');
  const sponsored = Boolean(link.isSponsored || link.affiliateUrl);
  const label = link.label[locale];
  return {
    url: url.href,
    label: locale === 'en' ? `Copy Shot 1 & open ${label}` : link.informational ? `复制首镜并查看 ${label}` : `复制首镜并打开 ${label}`,
    disclosure: sponsored ? (locale === 'zh' ? '推广链接 · 我们可能获得佣金' : 'Affiliate link · We may earn a commission') : '',
    rel: sponsored ? 'noopener noreferrer sponsored' : 'noopener noreferrer',
  };
}
