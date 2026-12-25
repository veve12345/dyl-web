export default function handler(req, res) {
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const proto = req.headers['x-forwarded-proto'] || 'https';
  const baseUrl = `${proto}://${host}`;

  const txt = `User-agent: *
Allow: /
Allow: /post/
Disallow: /admin.html
Disallow: /admin_v3.html
Disallow: /admin_v4.html
Disallow: /admin_v5.html

Sitemap: ${baseUrl}/sitemap.xml
`;
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.status(200).send(txt);
}
