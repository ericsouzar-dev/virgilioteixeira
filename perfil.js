// Busca foto, nome e seguidores de um perfil comercial do Instagram
// pela API oficial da Meta (Instagram Graph API, Business Discovery).
// Variáveis de ambiente no Vercel: IG_USER_ID e IG_TOKEN.
export default async function handler(req, res) {
  const u = String(req.query.u || '').toLowerCase().replace(/[^a-z0-9._]/g, '').slice(0, 30);
  if (u.length < 2) return res.status(400).json({ erro: 'usuario' });

  const { IG_USER_ID, IG_TOKEN } = process.env;
  if (!IG_USER_ID || !IG_TOKEN) return res.status(503).json({ erro: 'config' });

  const campos = `business_discovery.username(${u}){username,name,profile_picture_url,followers_count}`;
  const url = `https://graph.facebook.com/v21.0/${IG_USER_ID}?fields=${encodeURIComponent(campos)}&access_token=${IG_TOKEN}`;

  try {
    const r = await fetch(url);
    const j = await r.json();
    const d = j && j.business_discovery;
    if (!d) return res.status(404).json({ erro: 'nao_encontrado' });
    res.setHeader('Cache-Control', 's-maxage=21600, stale-while-revalidate=86400');
    return res.status(200).json({
      username: d.username,
      nome: d.name || '',
      foto: d.profile_picture_url || '',
      seguidores: d.followers_count ?? null
    });
  } catch (e) {
    return res.status(502).json({ erro: 'falha' });
  }
}
