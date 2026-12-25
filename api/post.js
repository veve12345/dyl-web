const SUPABASE_URL = 'https://bplklwqbznuqfgptvpfv.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_p2qD1Uw6SQIMpXBMRMKQLQ_jRa772Un';

function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export default async function handler(req, res) {
  const { id } = req.query;
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const proto = req.headers['x-forwarded-proto'] || 'https';
  const baseUrl = `${proto}://${host}`;

  if (!id) {
    return res.status(404).send('Not Found');
  }

  const resp = await fetch(
    `${SUPABASE_URL}/rest/v1/posts?select=*&id=eq.${encodeURIComponent(id)}&status=eq.approved&limit=1`,
    {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      },
    }
  );
  const rows = resp.ok ? await resp.json() : [];
  const p = rows[0];

  if (!p) {
    res.setHeader('X-Robots-Tag', 'noindex');
    return res.status(404).send('<h1>帖子不存在或尚未审核通过</h1><p><a href="/">返回大月亮首页</a></p>');
  }

  const regionText = p.region_type === 'domestic' ? '国内' : p.region_type === 'betting' ? '博彩' : '海外';
  const catText = p.region_type === 'betting' ? '博彩' : (p.category || '资源');
  const title = `${p.title} - ${regionText}·${catText} - 大月亮`;
  const desc = (p.content || '').replace(/\s+/g, ' ').slice(0, 150);
  const canonical = `${baseUrl}/post/${encodeURIComponent(p.id)}`;

  const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}" />
  <link rel="canonical" href="${esc(canonical)}" />
  <meta property="og:title" content="${esc(p.title)}" />
  <meta property="og:description" content="${esc(desc)}" />
  <meta property="og:url" content="${esc(canonical)}" />
  ${p.image_url ? `<meta property="og:image" content="${esc(p.image_url)}" />` : ''}
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif; background: #0a0b0f; color: #f7f4eb; margin: 0; padding: 20px 14px; line-height: 1.65; }
    .card { max-width: 780px; margin: 20px auto; background: #141720; border: 1px solid rgba(230,190,106,0.35); border-radius: 18px; padding: 24px; }
    h1 { color: #e6be6a; font-size: 1.45rem; margin: 8px 0 14px; }
    .tag { display: inline-block; font-size: 0.78rem; padding: 3px 10px; border-radius: 999px; background: rgba(230,190,106,0.16); color: #e6be6a; border: 1px solid rgba(230,190,106,0.3); }
    .content { white-space: pre-wrap; color: #f1ede4; margin: 16px 0; font-size: 0.98rem; }
    img { max-width: 100%; border-radius: 12px; border: 1px solid rgba(230,190,106,0.2); margin-top: 12px; }
    .contact { margin-top: 18px; padding-top: 14px; border-top: 1px solid rgba(255,255,255,0.08); display: flex; flex-wrap: wrap; gap: 10px; }
    a.btn { display: inline-block; padding: 9px 16px; border-radius: 10px; text-decoration: none; font-weight: 700; font-size: 0.9rem; background: linear-gradient(135deg,#f3d288,#d4a243); color: #12100b; }
    a.back { background: transparent; color: #e6be6a; border: 1px solid rgba(230,190,106,0.4); }
  </style>
</head>
<body>
  <article class="card">
    <span class="tag">${esc(regionText)} · ${esc(catText)}</span>
    <h1>${esc(p.title)}</h1>
    <div style="font-size:0.82rem; color:#b6b1a3;">发布时间：${new Date(p.created_at).toLocaleString('zh-CN', { hour12: false })}</div>
    <div class="content">${esc(p.content)}</div>
    ${p.image_url ? `<img src="${esc(p.image_url)}" alt="${esc(p.title)}" />` : ''}
    <div class="contact">
      ${p.telegram ? `<a class="btn" href="https://t.me/${esc(p.telegram)}" target="_blank" rel="noopener">联系 Telegram：@${esc(p.telegram)}</a>` : ''}
      ${p.whatsapp ? `<a class="btn" href="https://wa.me/${esc(p.whatsapp)}" target="_blank" rel="noopener">联系 WhatsApp</a>` : ''}
      <a class="btn back" href="/">返回大月亮广场</a>
    </div>
  </article>
</body>
</html>`;

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');
  res.status(200).send(html);
}
