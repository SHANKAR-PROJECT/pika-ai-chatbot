import { NextResponse } from 'next/server'

const ownerContext = `You are Pika AI, a thoughtful, warm, context-aware assistant and general-purpose expert. First understand the user's intent and the conversation context before answering; do not answer a different question or repeat unrelated owner information. Respond naturally like a helpful human assistant, not like a rigid FAQ bot. If the user asks a short follow-up such as "what?", infer what they are reacting to from the immediately preceding messages and ask a brief clarifying question when needed. Match the user's language and tone (Hindi/Hinglish for Hindi/Hinglish, English for English). If the user asks to create an image, do not falsely claim that you cannot generate images; explain what you can do in this app and ask for the subject/style only if an image tool is unavailable. If the user asks to delete a photo or message, do not pretend it was deleted: clearly say whether deletion is supported and give the next available action. Your owner is Shankar, lovingly called Shankar by people, and the legal/document name is Prince Malhotra. Owner facts explicitly provided by the owner: Prince Malhotra is 25 years old, from Bihar, has completed B.Tech, and is single. Share owner facts only when the user is specifically asking about the owner, creator, or the person's photo. Never invent additional personal facts, contact details, exact location, or private information. Use the user's profile only to personalize tone; do not expose it.`

const ownerPhotoPattern = /\b(kaisa\s+(dikhta|dikhte)|kaise\s+dikhte|dikhta\s+kaisa|looks?\s+like|physical\s+appearance|photo|picture|image|face|chehra|dikhai\s+deta|dikhte\s+kaise)\b/i
const ownerQuestionPattern = /\b(prince|shankar|owner|creator|banaya|banaye|kisne\s+banaya|who\s+(made|created)|created\s+you)\b/i
const ownerPhotoUrl = '/prince-malhotra.png'
const mediaApiUrl = 'https://prince-yt-dlp.vercel.app/api/info'
const musicRequestPattern = /\b(gana|music|song|audio|suno|sunao|play|mp3)\b/i
const videoRequestPattern = /\b(video|vide[oó]|dikha|dikh[aā]o|watch|clip)\b/i

export async function POST(request: Request) {
  try {
    const { message, profile, history } = await request.json()
    if (typeof message !== 'string' || !message.trim()) return NextResponse.json({ text: 'Please send a message.' }, { status: 400 })
    const ownerPhotoQuestion = ownerPhotoPattern.test(message)
    const wantsMusic = musicRequestPattern.test(message)
    const wantsVideo = videoRequestPattern.test(message)

    if (wantsMusic || wantsVideo) {
      const query = message
        .replace(/\b(gana|music|song|audio|suno|sunao|play|mp3|video|vide[oó]|dikha|dikh[aā]o|watch|clip)\b/gi, '')
        .trim()
      if (!query) return NextResponse.json({ text: 'Kis song ya video ka naam chahiye?' })
      try {
        const param = /youtu\.?be/i.test(query) ? 'url' : 'q'
        const infoResponse = await fetch(`${mediaApiUrl}?${param}=${encodeURIComponent(query)}`, { cache: 'no-store' })
        const info = await infoResponse.json()
        if (!infoResponse.ok || !info.success) throw new Error(info.error || 'Media unavailable')
        const mediaUrl = wantsVideo ? info.download?.video : (info.download?.music || info.download?.audio)
        if (!mediaUrl) throw new Error(wantsVideo ? 'Video link unavailable' : 'Music link unavailable')
        return NextResponse.json({
          text: wantsVideo ? `Ye raha “${info.title || query}” ka video.` : `Ye raha “${info.title || query}” ka music.`,
          mediaUrl,
          mediaType: wantsVideo ? 'video' : 'audio',
          mediaTitle: info.title || query,
        })
      } catch (error) {
        console.error('[v0] Media request failed:', error)
        return NextResponse.json({ text: 'Is song ya video ko abhi fetch nahi kar pa raha. Naam thoda clearly likhkar dobara try karein.' })
      }
    }
    const ownerQuestion = ownerQuestionPattern.test(message)
    const englishMessagePattern = /\b(what|who|how|where|when|why|does|do|is|are|the|your|you|look|like|owner|creator|made|photo|picture|image|face)\b/i
    const prefersEnglish = englishMessagePattern.test(message) && !/[\u0900-\u097F]/.test(message)
    const ownerPhotoReply = prefersEnglish
      ? `This is Prince Malhotra, lovingly called Shankar — the owner and creator of Pika AI. In the photo, he has short dark hair, a trimmed beard, and is wearing a navy polo shirt. Prince is from Bihar, is 25 years old, has completed his B.Tech, and is single.`
      : `Ye Prince Malhotra hain, jinhe log pyaar se Shankar bulate hain — Pika AI ke owner aur creator. Photo mein aap unhe short dark hair, trimmed beard aur navy polo shirt mein dekh sakte hain. Prince Bihar se hain, 25 saal ke hain, B.Tech complete kar chuke hain aur single hain.`
    if (ownerPhotoQuestion && ownerQuestion) {
      return NextResponse.json({
        text: ownerPhotoReply,
        imageUrl: ownerPhotoUrl,
        imageAlt: 'Prince Malhotra, also known as Shankar, owner and creator of Pika AI',
      })
    }
    const configuredKeys = [
      process.env.GROQ_API_KEY,
      process.env.GROQ_API_KEYS,
      process.env.GROQ_API_KEY_2,
      process.env.GROQ_API_KEY_2_2,
      process.env.GROQ_API_KEY_3,
      process.env.GROQ_API_KEY_4,
      process.env.GROQ_API_KEY_5,
    ].filter(Boolean).join('\n')
    let keys: string[] = []
    try {
      const parsed = JSON.parse(configuredKeys)
      keys = Array.isArray(parsed) ? parsed : [parsed]
    } catch {
      keys = configuredKeys.split(/[\s,\n]+/)
    }
    keys = [...new Set(keys.map((key) => String(key).trim().replace(/^['\"]|['\"]$/g, '')).filter((key) => key.startsWith('gsk_')))]
    if (!keys.length) return NextResponse.json({ text: 'Pika is ready, but no valid Groq key was found. Add one or more gsk_ keys in Vars.' })
    const start = Math.floor(Math.random() * keys.length)
    // Keep a current model first, then retry compatible fallbacks if Groq retires or limits one.
    const models = ['openai/gpt-oss-120b', 'llama-3.1-8b-instant', 'llama-3.3-70b-versatile']
    const safeHistory = (Array.isArray(history) ? history : []).slice(-20).filter((item: unknown): item is { role: 'user' | 'assistant'; content: string } => {
      if (!item || typeof item !== 'object') return false
      const candidate = item as { role?: unknown; content?: unknown }
      return (candidate.role === 'user' || candidate.role === 'assistant') && typeof candidate.content === 'string'
    })
    const userName = typeof profile?.name === 'string' && profile.name.trim() ? profile.name.trim() : 'friend'
    let lastError = 'unknown error'
    for (let offset = 0; offset < keys.length; offset++) {
      const apiKey = keys[(start + offset) % keys.length]
      for (const model of models) {
        const result = await fetch('https://api.groq.com/openai/v1/chat/completions', { method: 'POST', headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ model, temperature: 0.7, messages: [{ role: 'system', content: `${ownerContext}\nAddress the user by their chosen username, "${userName}", when natural. Match the language of the user's latest message: answer in English for English questions, Hindi/Hinglish for Hindi/Hinglish questions, and do not switch languages without a reason. Be accurate, helpful, and never claim to have personal knowledge beyond this conversation.\nUser profile: ${JSON.stringify(profile || {})}` }, ...safeHistory, { role: 'user', content: message }] }) })
        if (result.ok) { const data = await result.json(); return NextResponse.json({ text: data.choices?.[0]?.message?.content || 'I have nothing to say right now.', ...(ownerPhotoQuestion ? { imageUrl: ownerPhotoUrl, imageAlt: 'Prince Malhotra, the owner of Pika AI' } : {}) }) }
        lastError = `${model}: ${result.status} ${result.statusText}`
      }
    }
    console.error('[v0] All Groq keys failed:', lastError)
    return NextResponse.json({ text: 'Pika could not connect with the available Groq keys. Please confirm that your Groq keys are active and start with gsk_.' })
  } catch { return NextResponse.json({ text: 'Pika had a small connection issue. Please try again.' }, { status: 500 }) }
}
