exports.handler = async function () {
  const key = process.env.THINGSPEAK_READ_API_KEY;
  if (!key) {
    return { statusCode: 500, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ error: 'Netlify ortam değişkeni THINGSPEAK_READ_API_KEY ayarlanmamış.' }) };
  }
  try {
    const url = `https://api.thingspeak.com/channels/3614006/feeds/last.json?api_key=${encodeURIComponent(key)}`;
    const response = await fetch(url);
    const body = await response.text();
    if (!response.ok) {
      return { statusCode: 502, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ error: `ThingSpeak yanıtı: ${response.status}` }) };
    }
    return { statusCode: 200, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' }, body };
  } catch (e) {
    return { statusCode: 502, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ error: 'ThingSpeak bağlantısı kurulamadı.' }) };
  }
};
