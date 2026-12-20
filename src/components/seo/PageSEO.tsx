import { useEffect } from 'react';
import { COMPANY_CONFIG } from '../../config/company';
import {
  OG_IMAGE_HEIGHT,
  OG_IMAGE_URL,
  OG_IMAGE_WIDTH,
  buildCanonicalUrl,
  resolveRouteSeo,
} from '../../seo/routeMeta';

interface SEOProps {
  title: string;
  description: string;
  path: string;
  ogType?: 'website' | 'article';
  ogImage?: string;
  ogImageAlt?: string;
  noIndex?: boolean;
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let tag = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

export function PageSEO({
  title,
  description,
  path,
  ogType,
  ogImage,
  ogImageAlt,
  noIndex,
  jsonLd,
}: SEOProps) {
  useEffect(() => {
    const resolved = resolveRouteSeo(path);
    const useResolved = !resolved.isNotFound && !noIndex;

    const activeTitle = useResolved ? resolved.title : title;
    const activeDescription = useResolved ? resolved.description : description;
    const activeCanonical = useResolved ? resolved.canonicalUrl : buildCanonicalUrl(path);
    const activeOgType = useResolved ? resolved.ogType : (ogType ?? 'website');
    const activeNoIndex = noIndex ?? resolved.noIndex;
    const activeOgImage = ogImage ?? resolved.ogImage ?? OG_IMAGE_URL;
    const activeOgImageAlt =
      ogImageAlt ??
      resolved.ogImageAlt ??
      'ErerTech — Software engineering and digital technology studio in Addis Ababa, Ethiopia';

    const activeJsonLd: Record<string, unknown>[] = useResolved
      ? resolved.jsonLd
      : jsonLd
        ? Array.isArray(jsonLd)
          ? jsonLd
          : [jsonLd]
        : [];

    document.title = activeTitle;

    upsertMeta('name', 'description', activeDescription);
    upsertMeta('name', 'robots', activeNoIndex ? 'noindex, follow' : 'index, follow');
    upsertMeta('property', 'og:site_name', COMPANY_CONFIG.name);
    upsertMeta('property', 'og:locale', 'en_US');
    upsertMeta('property', 'og:type', activeOgType);
    upsertMeta('property', 'og:title', activeTitle);
    upsertMeta('property', 'og:description', activeDescription);
    upsertMeta('property', 'og:url', activeCanonical);
    upsertMeta('property', 'og:image', activeOgImage);
    upsertMeta('property', 'og:image:width', String(OG_IMAGE_WIDTH));
    upsertMeta('property', 'og:image:height', String(OG_IMAGE_HEIGHT));
    upsertMeta('property', 'og:image:alt', activeOgImageAlt);
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', activeTitle);
    upsertMeta('name', 'twitter:description', activeDescription);
    upsertMeta('name', 'twitter:image', activeOgImage);
    upsertMeta('name', 'twitter:image:alt', activeOgImageAlt);

    let canonical = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', activeCanonical);

    const existingScript = document.getElementById('erertech-page-jsonld');
    if (activeJsonLd.length > 0) {
      const payload = activeJsonLd.length === 1 ? activeJsonLd[0] : activeJsonLd;
      const serialized = JSON.stringify(payload);
      if (existingScript) {
        existingScript.textContent = serialized;
      } else {
        const script = document.createElement('script');
        script.id = 'erertech-page-jsonld';
        script.type = 'application/ld+json';
        script.textContent = serialized;
        document.head.appendChild(script);
      }
    } else if (existingScript) {
      existingScript.remove();
    }
  }, [title, description, path, ogType, ogImage, ogImageAlt, noIndex, jsonLd]);

  return null;
}
