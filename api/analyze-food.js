export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(500).json({ error: 'GEMINI_API_KEY is not configured in Vercel.' });
  try {
    const { image, mimeType } = req.body || {};
    if (!image || !/^image\/(jpeg|png|webp|heic|heif)$/.test(mimeType || '') || image.length > 8_000_000) {
      return res.status(400).json({ error: 'Please upload a supported image under 6 MB.' });
    }
    const prompt = `Identify the foods visible in this meal photo, focusing on Indian/Kerala foods. Estimate the total visible portion and nutrition for the whole serving. Return ONLY valid JSON with keys: foodName (short name), servingUnit (one of "plates","ladles","pieces","grams"), servingCount (number), estimatedGrams (number), calories (number), protein (number), carbs (number), fat (number), confidence ("high","medium","low"), notes (short uncertainty note). If no food is visible, set foodName to "Unknown food" and confidence to "low". Nutrition values must be for the entire visible serving, not per 100g. Be conservative and state estimates.`;
    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=' + encodeURIComponent(key), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: mimeType, data: image } }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.2 }
      })
    });
    const data = await response.json();
    if (!response.ok) return res.status(502).json({ error: data.error?.message || 'Gemini request failed.' });
    const raw = data.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || '';
    const parsed = JSON.parse(raw.replace(/^```json\s*/i, '').replace(/\s*```$/, ''));
    return res.status(200).json(parsed);
  } catch (error) {
    return res.status(500).json({ error: error.message || 'Could not analyse this photo.' });
  }
}
