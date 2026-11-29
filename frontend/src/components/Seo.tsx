import { Helmet } from 'react-helmet-async';

interface Props { title: string; description: string; path?: string }

const SITE = 'VivahCraft';

export function Seo({ title, description, path }: Props) {
  const full = title.includes(SITE) ? title : `${title} | ${SITE}`;
  return (
    <Helmet>
      <title>{full}</title>
      <meta name="description" content={description} />
      <meta property="og:title" content={full} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content="website" />
      {path && <link rel="canonical" href={path} />}
    </Helmet>
  );
}
