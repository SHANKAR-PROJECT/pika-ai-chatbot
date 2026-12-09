'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowUp, Check, ChevronDown, Menu, Paperclip, Plus, Sparkles, UserRound, X } from 'lucide-react'

const starters = [
  'Hi Lisa Babu, kaisi ho?',
  'Babu, mera din kaisa tha sunogi?',
  'Lisa Babu, mere saath thodi baatein karo',
]

type Message = { role: 'user' | 'assistant'; text: string; imageUrl?: string; imageAlt?: string; mediaUrl?: string; mediaType?: 'audio' | 'video'; mediaTitle?: string }

export default function Page() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [showProfile, setShowProfile] = useState(false)
  const [showSidebar, setShowSidebar] = useState(false)
  const [profile, setProfile] = useState({ name: '', age: '', gender: '' })
  const conversationRef = useRef<HTMLDivElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const end = messagesEndRef.current
    if (!end) return
    end.scrollIntoView({ block: 'end', behavior: loading ? 'smooth' : 'auto' })
    const frame = window.requestAnimationFrame(() => end.scrollIntoView({ block: 'end', behavior: 'auto' }))
    return () => window.cancelAnimationFrame(frame)
  }, [messages, loading])

  useEffect(() => {
    const updateViewportHeight = () => {
      const viewport = window.visualViewport
      const height = viewport?.height ?? window.innerHeight
      const top = viewport?.offsetTop ?? 0
      document.documentElement.style.setProperty('--visual-height', `${height}px`)
      document.documentElement.style.setProperty('--visual-top', `${top}px`)
    }
    updateViewportHeight()
    window.visualViewport?.addEventListener('resize', updateViewportHeight)
    window.visualViewport?.addEventListener('scroll', updateViewportHeight)
    return () => {
      window.visualViewport?.removeEventListener('resize', updateViewportHeight)
      window.visualViewport?.removeEventListener('scroll', updateViewportHeight)
    }
  }, [])

  useEffect(() => {
    if (!showSidebar) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setShowSidebar(false)
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [showSidebar])

  async function sendMessage(value = input) {
    const text = value.trim()
    if (!text || loading) return
    setInput('')
    setMessages((current) => [...current, { role: 'user', text }])
    setLoading(true)
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          profile,
          history: messages.slice(-20).map(({ role, text: content }) => ({ role, content })),
        }),
      })
      const data = await response.json()
      const assistantText = data.text ?? 'I could not answer that right now.'
      const assistantMessage: Message = { role: 'assistant', text: '' }
      setMessages((current) => [...current, assistantMessage])
      for (let index = 0; index < assistantText.length; index += 3) {
        const partialText = assistantText.slice(0, index + 3)
        setMessages((current) => current.map((message, messageIndex) => messageIndex === current.length - 1 ? { ...message, text: partialText } : message))
        await new Promise((resolve) => setTimeout(resolve, 12))
      }
      setMessages((current) => current.map((message, messageIndex) => messageIndex === current.length - 1 ? { ...message, imageUrl: data.imageUrl, imageAlt: data.imageAlt, mediaUrl: data.mediaUrl, mediaType: data.mediaType, mediaTitle: data.mediaTitle } : message))
    } catch {
      setMessages((current) => [...current, { role: 'assistant', text: 'Lisa Babu is reconnecting. Please try again in a moment.' }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="pika-shell">
      {showSidebar && <button className="sidebar-backdrop" aria-label="Close chat history" onClick={() => setShowSidebar(false)} />}
      <aside className={`pika-sidebar ${showSidebar ? 'sidebar-open' : ''}`}>
        <div className="brand-row">
          <div className="brand-mark"><img className="app-logo" src="/lisa-babu.png" alt="Lisa Babu logo" /></div>
          <div><strong>Lisa Babu</strong><span>Personal intelligence</span></div>
        </div>
        <button className="new-chat" onClick={() => { setMessages([]); setShowSidebar(false) }}><Plus /> New conversation</button>
        <div className="sidebar-label">Recent chats</div>
        <div className="chat-history"><button className="history-item active" onClick={() => setShowSidebar(false)}>Welcome to Lisa Babu</button><button className="history-item" onClick={() => setShowSidebar(false)}>Ideas & planning</button></div>
        <div className="sidebar-footer"><div className="status-dot" /> Lisa Babu is online <span className="owner-credit">Created by Prince Jatav</span></div>
      </aside>

      <section className="chat-panel">
        <header className="topbar">
          <button className="mobile-menu" aria-label="Open chat history" aria-expanded={showSidebar} onClick={() => setShowSidebar((current) => !current)}><Menu /></button>
          <div className="model-select"><span className="model-dot" /><span>Lisa Babu</span><ChevronDown /></div>
          <div className="top-actions"><button className="icon-button" aria-label="New chat" onClick={() => setMessages([])}><Plus /></button><button className="profile-button" onClick={() => setShowProfile(true)}><UserRound /><span>{profile.name || 'Your profile'}</span></button></div>
        </header>

        <div className="conversation" ref={conversationRef}>
          {messages.length === 0 ? <div className="welcome-state"><div className="hero-orb"><img className="welcome-logo" src="/lisa-babu.png" alt="Lisa Babu logo" /></div><p className="eyebrow">Your AI companion</p><h1>Hi Prince,<br /><span>main Lisa Babu hoon.</span></h1><p className="welcome-copy">Kaisa raha tumhara din? Aao, thodi baatein karte hain.</p><div className="starter-grid">{starters.map((starter) => <button key={starter} onClick={() => sendMessage(starter)} className="starter-card"><span>{starter}</span><ArrowUp /></button>)}</div></div> : <div className="messages">{messages.map((message, index) => <div className={`message-row ${message.role}`} key={`${message.role}-${index}`}><div className="avatar">{message.role === 'assistant' ? <img src="/lisa-babu.png" alt="Lisa Babu" /> : <UserRound />}</div><div className="message-content"><div className="message-bubble">{message.text}</div>{message.imageUrl && <img className="owner-photo" src={message.imageUrl} alt={message.imageAlt || 'Lisa Babu owner'} />}{message.mediaUrl && message.mediaType === 'audio' && <audio className="media-player" controls preload="metadata" src={message.mediaUrl} aria-label={message.mediaTitle || 'Lisa Babu music'} />}{message.mediaUrl && message.mediaType === 'video' && <video className="media-player" controls preload="metadata" src={message.mediaUrl} aria-label={message.mediaTitle || 'Lisa Babu video'} />}</div></div>)}{loading && <div className="message-row assistant"><div className="avatar"><img src="/lisa-babu.png" alt="Lisa Babu" /></div><div className="message-bubble typing"><i /><i /><i /></div></div>}<div ref={messagesEndRef} className="messages-end" aria-hidden="true" /></div>}
        </div>

        <div className="composer-wrap"><div className="composer"><button className="attach-button" aria-label="Attach file"><Paperclip /></button><input value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.nativeEvent.isComposing && event.keyCode !== 229) sendMessage() }} placeholder="Message Lisa Babu..." /><button className="send-button" onClick={() => sendMessage()} disabled={!input.trim() || loading} aria-label="Send message"><ArrowUp /></button></div><p className="composer-note">Lisa Babu can make mistakes. Check important information.</p></div>
      </section>

      {showProfile && <div className="modal-backdrop" onClick={() => setShowProfile(false)}><div className="profile-modal" onClick={(event) => event.stopPropagation()}><button className="close-modal" onClick={() => setShowProfile(false)}><X /></button><div className="modal-icon"><UserRound /></div><h2>Tell Lisa Babu about you</h2><p>Lisa Babu uses these details to make this conversation more personal.</p><label>Username<input value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} placeholder="What should Lisa Babu call you?" /></label><div className="form-row"><label>Age<input value={profile.age} onChange={(event) => setProfile({ ...profile, age: event.target.value })} placeholder="Age" inputMode="numeric" /></label><label>Gender<select value={profile.gender} onChange={(event) => setProfile({ ...profile, gender: event.target.value })}><option value="">Select</option><option>Female</option><option>Male</option><option>Non-binary</option><option>Prefer not to say</option></select></label></div><button className="save-profile" onClick={() => setShowProfile(false)}><Check /> Save profile</button></div></div>}
    </main>
  )
}
