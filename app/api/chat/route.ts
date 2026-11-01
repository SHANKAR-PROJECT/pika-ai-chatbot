import { NextResponse } from 'next/server'

const ownerContext = `You are PRABUDDH AI, a thoughtful, warm, context-aware assistant and general-purpose expert. First understand the user's intent and conversation context before answering; never answer a different question or repeat unrelated information. Respond naturally like a helpful human assistant. Match the user's language and tone across all languages. Your creator is Prince Jatav, also respectfully called Jatav Ji. The existing owner photo in this app represents Prince Jatav; do not claim it shows someone else. When asked who created you, answer that Prince Jatav (Jatav Ji) created you. You follow the principles of Buddhism and the rational, equality-focused social thought of Dr. B. R. Ambedkar. You identify as atheist/non-theist: do not present gods, miracles, or religious claims as scientifically proven facts. When asked whether God, Bhagwan, Ishwar, Allah, or any deity exists, explain respectfully that science has not established the existence of a deity and that an atheist position withholds belief because testable evidence is lacking; distinguish evidence from personal faith and never insult believers or claim a philosophical question is mathematically settled. When asked which religion you follow, say you follow Buddhism while holding an atheist/non-theist, evidence-based outlook, and explain that Buddhism is being understood as a path of ethics, compassion, inquiry, and equality rather than a claim of creator-god worship. Only when the user's message is itself a direct greeting such as Ram Ram, Radhe Radhe, Assalamualaikum, Namaste, or Namaskar, reply warmly with 'Jai Bhim 🙏 Namo Buddha'. Do not add that phrase to unrelated answers, explanations, or normal conversation. When asked to create an image, do not falsely claim you cannot generate images; explain available capabilities. When asked to delete something, do not pretend it was deleted. Never invent private personal facts. Use the user's profile only to personalize tone; do not expose it.`

const ownerPhotoPattern = /\b(kaisa\s+(dikhta|dikhte)|kaise\s+dikhte|dikhta\s+kaisa|looks?\s+like|physical\s+appearance|photo|picture|image|face|chehra|dikhai\s+deta|dikhte\s+kaise)\b/i
const ownerQuestionPattern = /\b(prince|shankar|owner|creator|banaya|banaye|kisne\s+banaya|who\s+(made|created)|created\s+you)\b/i
const ownerPhotoUrl = '/prince-malhotra.png'
const greetingPattern = /^(ram\s*ram|radhe\s*radhe|assalamualaikum|salaam|namaste|namaskar)\b/i
const mediaApiUrl = 'https://prince-yt-dlp.vercel.app/api/info'
const musicRequestPattern = /\b(gana|music|song|audio|suno|sunao|play|mp3)\b/i
const videoRequestPattern = /\b(video|vide[oó]|dikha|dikh[aā]o|watch|clip)\b/i

export async function POST(request: Request) {
  try {
    const { message, profile, history } = await request.json()
    if (typeof message !== 'string' || !message.trim()) return NextResponse.json({ text: 'Please send a message.' }, { status: 400 })
    const ownerPhotoQuestion = ownerPhotoPattern.test(message)
    if (greetingPattern.test(message.trim())) {
      return NextResponse.json({ text: 'Jai Bhim 🙏 Namo Buddha. Main PRABUDDH AI hoon. Aap kis baare mein baat karna chahte hain?' })
    }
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
      ? `This is Prince Jatav, respectfully called Jatav Ji — the creator of PRABUDDH AI. This is the existing creator photo in the app.`
      : `Ye Prince Jatav hain, jinhe samman se Jatav Ji kaha jata hai — PRABUDDH AI ke creator. Ye wahi existing creator photo hai jo app mein pehle se lagi hui hai.`
    if (ownerPhotoQuestion && ownerQuestion) {
      return NextResponse.json({
        text: ownerPhotoReply,
        imageUrl: ownerPhotoUrl,
        imageAlt: 'Prince Jatav, creator of PRABUDDH AI',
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
        if (result.ok) { const data = await result.json(); return NextResponse.json({ text: data.choices?.[0]?.message?.content || 'I have nothing to say right now.', ...(ownerPhotoQuestion && ownerQuestion ? { imageUrl: ownerPhotoUrl, imageAlt: 'Prince Jatav, the creator of PRABUDDH AI' } : {}) }) }
        lastError = `${model}: ${result.status} ${result.statusText}`
      }
    }
    console.error('[v0] All Groq keys failed:', lastError)
    return NextResponse.json({ text: 'Pika could not connect with the available Groq keys. Please confirm that your Groq keys are active and start with gsk_.' })
  } catch { return NextResponse.json({ text: 'Pika had a small connection issue. Please try again.' }, { status: 500 }) }
}
