import { Helmet } from "react-helmet-async";

const SITE_URL = "https://bricks-theta.vercel.app";
const DEFAULT_OG_IMAGE = `${SITE_URL}/og-default.png`;
const SITE_NAME = "VR & Sons Bricks";

/**
 * Reusable SEO component for page-level meta tags.
 *
 * @param {string}  title        – Page title (appended with site name)
 * @param {string}  description  – Meta description (max ~160 chars)
 * @param {string}  keywords     – Comma-separated keywords
 * @param {string}  canonicalUrl – Canonical URL path, e.g. "/about"
 * @param {string}  ogTitle      – Open Graph title (defaults to title)
 * @param {string}  ogDescription – Open Graph description (defaults to description)
 * @param {string}  ogImage      – Open Graph image URL
 * @param {string}  ogType       – Open Graph type (default "website")
 * @param {object}  jsonLd       – Optional JSON-LD structured data object
 */
export default function SEO({
  title = "",
  description = "",
  keywords = "",
  canonicalUrl = "",
  ogTitle = "",
  ogDescription = "",
  ogImage = "",
  ogType = "website",
  jsonLd = null,
}) {
  const fullTitle = title ? `${title} | ${SITE_NAME}` : SITE_NAME;
  const fullCanonical = canonicalUrl ? `${SITE_URL}${canonicalUrl}` : SITE_URL;
  const resolvedOgTitle = ogTitle || title || SITE_NAME;
  const resolvedOgDescription = ogDescription || description;
  const resolvedOgImage = ogImage || DEFAULT_OG_IMAGE;

  return (
    <Helmet>
      {/* Primary Meta Tags */}
      <title>{fullTitle}</title>
      {description && <meta name="description" content={description} />}
      {keywords && <meta name="keywords" content={keywords} />}
      <link rel="canonical" href={fullCanonical} />

      {/* Open Graph */}
      <meta property="og:type" content={ogType} />
      <meta property="og:title" content={resolvedOgTitle} />
      {resolvedOgDescription && (
        <meta property="og:description" content={resolvedOgDescription} />
      )}
      <meta property="og:image" content={resolvedOgImage} />
      <meta property="og:url" content={fullCanonical} />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:locale" content="en_IN" />

      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={resolvedOgTitle} />
      {resolvedOgDescription && (
        <meta name="twitter:description" content={resolvedOgDescription} />
      )}
      <meta name="twitter:image" content={resolvedOgImage} />

      {/* JSON-LD Structured Data */}
      {jsonLd && (
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      )}
    </Helmet>
  );
}
