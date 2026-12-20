function json(data, status = 200) {
  return Response.json(data, { status, headers: { 'cache-control': 'no-store' } });
}

function reading(value) {
  if (typeof value !== 'number' && (typeof value !== 'string' || !value.trim())) return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

export default async function () {
  const key = process.env.THINGSPEAK_READ_API_KEY?.trim();
  if (!key) {
    return json({ error: 'Netlify ortam değişkeni THINGSPEAK_READ_API_KEY ayarlanmamış.' }, 500);
  }

  const url = new URL('https://api.thingspeak.com/channels/3614006/feeds/last.json');
  url.searchParams.set('api_key', key);

  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(10000), redirect: 'error' });
    if (response.status === 401 || response.status === 403) {
      return json({ error: 'ThingSpeak kanal erişimi reddedildi. Okuma anahtarını kontrol edin.' }, 502);
    }
    if (!response.ok) {
      return json({ error: `ThingSpeak yanıtı: ${response.status}` }, 502);
    }

    const feed = await response.json();
    const field1 = reading(feed?.field1);
    const field2 = reading(feed?.field2);
    const field3 = reading(feed?.field3);
    const field4 = reading(feed?.field4);
    if ([field1, field2, field3, field4].every(value => value === null)) {
      return json({ error: 'ThingSpeak kanalında geçerli akü verisi yok.' }, 502);
    }
    const created_at = typeof feed.created_at === 'string' && Number.isFinite(Date.parse(feed.created_at)) ? feed.created_at : null;
    return json({ field1, field2, field3, field4, created_at });
  } catch {
    return json({ error: 'ThingSpeak bağlantısı kurulamadı veya yanıt okunamadı.' }, 502);
  }
}
