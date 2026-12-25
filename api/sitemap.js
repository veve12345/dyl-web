const SUPABASE_URL = 'https://bplklwqbznuqfgptvpfv.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_p2qD1Uw6SQIMpXBMRMKQLQ_jRa772Un';

export default async function handler(req, res) {
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const proto = req.headers['x-forwarded-proto'] || 'https';
  const baseUrl = `${proto}://${host}`;

  // 只拉取审核通过的帖子
  const resp = await fetch(
    `${SUPABASE_URL}/rest/v1/posts?select=id,created_at&status=eq.approved&order=created_at.desc&limit=5000`,
    {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      },
    }
  );
  const posts = resp.ok ? await resp.json() : [];

  const urls = posts
    .map((p) => {
      const lastmod = p.created_at ? new Date(p.created_at).toISOString().split('T')[0] : '';
      return `  <url>
    <loc>${baseUrl}/post/${p.id}</loc>
    ${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${baseUrl}/</loc>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
${urls}
</urlset>`;

  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');
  res.status(200).send(xml);
}
