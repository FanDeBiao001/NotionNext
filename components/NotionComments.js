import { buildCommentTree, countReplies } from '@/lib/plugins/notionComments'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

const ROOT_PAGE_SIZE = 10
const REPLY_PAGE_SIZE = 2

const formatTime = value => {
  const date = new Date(value)
  const diff = Date.now() - date.getTime()
  if (Number.isNaN(diff)) return ''
  if (diff < 60 * 1000) return '刚刚'
  if (diff < 60 * 60 * 1000) return `${Math.floor(diff / 60000)} 分钟前`
  if (diff < 24 * 60 * 60 * 1000) {
    return `${Math.floor(diff / 3600000)} 小时前`
  }
  return date.toLocaleDateString()
}

const getInitial = name => (name || '?').trim().slice(0, 1).toUpperCase()

const readErrorDetail = async response => {
  const contentType = response.headers.get('content-type') || ''
  if (contentType.includes('application/json')) {
    try {
      const data = await response.json()
      return {
        detail: data?.detail || '',
        hint: data?.hint || '',
        error: data?.error || ''
      }
    } catch {
      return { detail: '', hint: '', error: '' }
    }
  }

  try {
    return { detail: (await response.text()).trim(), hint: '', error: '' }
  } catch {
    return { detail: '', hint: '', error: '' }
  }
}

const getRequestErrorMessage = async (response, fallback) => {
  const payload = await readErrorDetail(response)
  const internalMessage = [payload.error, payload.detail, payload.hint]
    .filter(Boolean)
    .join(' ')

  if (/invalid author email/i.test(internalMessage)) {
    return '请输入有效的邮箱地址。'
  }

  if (response.status === 429) return '操作过于频繁，请稍后再试。'
  if (response.status === 400) return '提交信息有误，请检查后重试。'
  return fallback
}

const NotionComments = ({ postId }) => {
  const [comments, setComments] = useState([])
  const [content, setContent] = useState('')
  const [email, setEmail] = useState('')
  const [nickname, setNickname] = useState('')
  const [website, setWebsite] = useState('')
  const [honeypot, setHoneypot] = useState('')
  const [rememberProfile, setRememberProfile] = useState(true)
  const [showProfileFields, setShowProfileFields] = useState(true)
  const [replyTo, setReplyTo] = useState('')
  const [expandedReplies, setExpandedReplies] = useState({})
  const [visibleReplyCounts, setVisibleReplyCounts] = useState({})
  const [visibleRootCount, setVisibleRootCount] = useState(ROOT_PAGE_SIZE)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const contentRef = useRef(null)

  const loadComments = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await fetch(
        `/api/notion-comments?postId=${encodeURIComponent(postId)}`
      )
      if (!response.ok) {
        throw new Error(
          await getRequestErrorMessage(response, '评论加载失败，请稍后重试。')
        )
      }
      setComments(await response.json())
    } catch {
      setError('评论加载失败，请稍后重试。')
    } finally {
      setLoading(false)
    }
  }, [postId])

  useEffect(() => {
    if (!postId) return
    void loadComments()
  }, [loadComments, postId])

  useEffect(() => {
    try {
      const profile = JSON.parse(localStorage.getItem('notion-comment-profile'))
      if (profile?.email) setEmail(profile.email)
      if (profile?.nickname) setNickname(profile.nickname)
      if (profile?.website) setWebsite(profile.website)
      if (profile?.nickname && profile?.email) {
        setShowProfileFields(false)
      }
    } catch {
      // A malformed browser cache should never block commenting.
    }
  }, [])

  const commentTree = useMemo(() => buildCommentTree(comments), [comments])
  const visibleRoots = commentTree.slice(0, visibleRootCount)
  const replyTarget = comments.find(comment => comment.id === replyTo)
  const hasSavedProfile = Boolean(nickname.trim() && email.trim())

  const submitComment = async event => {
    event?.preventDefault?.()
    if (!content.trim() || submitting) return
    if (!nickname.trim() || !email.trim()) {
      setShowProfileFields(true)
      setError('请先填写显示名称和邮箱。')
      return
    }

    setSubmitting(true)
    setError('')
    setNotice('')
    try {
      const response = await fetch('/api/notion-comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          postId,
          content,
          author: email,
          nickname,
          parentId: replyTo,
          website,
          honeypot
        })
      })
      if (!response.ok) {
        throw new Error(
          await getRequestErrorMessage(response, '评论提交失败，请稍后重试。')
        )
      }
      const result = await response.json()
      setContent('')
      setReplyTo('')
      if (rememberProfile) {
        localStorage.setItem(
          'notion-comment-profile',
          JSON.stringify({ email, nickname, website })
        )
        setShowProfileFields(false)
      } else {
        localStorage.removeItem('notion-comment-profile')
      }
      setNotice(
        result.pending ? '评论已提交，审核通过后显示。' : '评论已发布！'
      )
      if (replyTo) {
        setExpandedReplies(current => ({ ...current, [replyTo]: true }))
      }
      await loadComments()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : '评论提交失败，请稍后重试。'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const startReply = comment => {
    setReplyTo(comment.id)
    setExpandedReplies(current => ({ ...current, [comment.id]: true }))
    setVisibleReplyCounts(current => ({
      ...current,
      [comment.id]: current[comment.id] || REPLY_PAGE_SIZE
    }))
    contentRef.current?.focus()
  }

  const toggleReplies = commentId => {
    setExpandedReplies(current => ({
      ...current,
      [commentId]: !current[commentId]
    }))
    setVisibleReplyCounts(current => ({
      ...current,
      [commentId]: current[commentId] || REPLY_PAGE_SIZE
    }))
  }

  const showMoreReplies = commentId => {
    setVisibleReplyCounts(current => ({
      ...current,
      [commentId]: (current[commentId] || REPLY_PAGE_SIZE) + REPLY_PAGE_SIZE
    }))
  }

  const renderComment = (comment, level = 0) => {
    const replies = comment.children || []
    const hasReplies = replies.length > 0
    const repliesOpen = expandedReplies[comment.id] || level > 0
    const replyCount = countReplies(comment)
    const visibleReplyCount = visibleReplyCounts[comment.id] || REPLY_PAGE_SIZE
    const visibleReplies =
      level === 0 ? replies.slice(0, visibleReplyCount) : replies

    return (
      <article
        key={comment.id}
        className={`flex gap-3 py-4 ${
          level === 0
            ? 'border-b border-white/[0.07] last:border-b-0'
            : 'mt-2 border-l border-amber-400/25 pl-3.5 sm:pl-4'
        }`}
      >
        <div className='flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-amber-400/25 bg-gradient-to-br from-amber-400/20 to-slate-800/80 text-xs font-bold text-amber-200'>
          {getInitial(comment.author)}
        </div>
        <div className='min-w-0 flex-1'>
          <header className='flex flex-wrap items-center gap-2 text-xs'>
            <span className='font-semibold text-slate-100'>
              {comment.author}
            </span>
            <time className='text-slate-400'>
              {formatTime(comment.createdTime)}
            </time>
          </header>

          <p className='mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-200/95'>
            {comment.content}
          </p>

          <div className='mt-2.5 flex flex-wrap items-center gap-3 text-xs'>
            <button
              type='button'
              className='font-medium text-amber-300/90 transition-colors hover:text-amber-200'
              onClick={() => startReply(comment)}
            >
              <i aria-hidden='true' className='far fa-comment-dots mr-1' />
              回复
            </button>

            {hasReplies && level === 0 && (
              <button
                type='button'
                className='text-slate-400 transition-colors hover:text-slate-200'
                onClick={() => toggleReplies(comment.id)}
              >
                {repliesOpen ? '收起回复' : `展开 ${replyCount} 条回复`}
              </button>
            )}
          </div>

          {hasReplies && repliesOpen && (
            <div className='mt-2 space-y-1'>
              {visibleReplies.map(child => renderComment(child, level + 1))}
              {level === 0 && visibleReplyCount < replies.length && (
                <button
                  type='button'
                  className='ml-12 mt-1 text-xs text-amber-300/80 transition-colors hover:text-amber-200'
                  onClick={() => showMoreReplies(comment.id)}
                >
                  展开更多回复 →
                </button>
              )}
            </div>
          )}
        </div>
      </article>
    )
  }

  return (
    <div className='space-y-8'>
      {/* 评论发布区 */}
      <section>
        <div className='flex flex-wrap items-center justify-between gap-2'>
          <h3 className='font-display flex items-center gap-2 text-lg font-bold text-white'>
            <i
              aria-hidden='true'
              className='far fa-comments text-base text-amber-300'
            />
            <span>{replyTarget ? `回复 @${replyTarget.author}` : '参与讨论'}</span>
            <span className='rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-0.5 text-xs font-medium text-slate-300'>
              {comments.length}
            </span>
          </h3>

          {replyTarget && (
            <button
              type='button'
              className='rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-xs text-slate-300 transition-colors hover:border-amber-300/40 hover:text-amber-200'
              onClick={() => setReplyTo('')}
            >
              取消回复
            </button>
          )}
        </div>

        <form
          className='mt-4 space-y-3.5'
          onSubmit={event => void submitComment(event)}
        >
          <div className='relative overflow-hidden rounded-2xl border border-white/[0.11] bg-[#0c0e14]/75 transition-all duration-200 focus-within:border-amber-400/50 focus-within:ring-2 focus-within:ring-amber-400/15'>
            <textarea
              ref={contentRef}
              aria-label='评论内容'
              className='block min-h-[112px] w-full resize-y bg-transparent px-4 pt-3.5 pb-2 text-sm leading-relaxed text-slate-100 placeholder:text-slate-400 focus:outline-none'
              maxLength={2000}
              onChange={event => setContent(event.target.value)}
              onKeyDown={event => {
                if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
                  void submitComment(event)
                }
              }}
              placeholder={
                replyTarget
                  ? `写下给 @${replyTarget.author} 的回复...（⌘/Ctrl + Enter 发送）`
                  : '说点什么吧，欢迎交流想法或指正...（⌘/Ctrl + Enter 发送）'
              }
              required
              rows={4}
              value={content}
            />
            <div className='flex items-center justify-between border-t border-white/[0.06] px-4 py-2 text-[11px] text-slate-400'>
              <span>邮箱不会公开显示</span>
              <span>{content.length} / 2000</span>
            </div>
          </div>

          <input
            aria-hidden='true'
            autoComplete='off'
            className='hidden'
            onChange={event => setHoneypot(event.target.value)}
            tabIndex={-1}
            value={honeypot}
          />

          {/* 已缓存访客信息时折叠为紧凑徽章，否则展开三栏毛玻璃输入 */}
          {!showProfileFields && hasSavedProfile ? (
            <div className='flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-2.5 text-xs text-slate-300'>
              <div className='flex items-center gap-2'>
                <span className='flex h-6 w-6 items-center justify-center rounded-full bg-amber-400/20 text-[11px] font-bold text-amber-200'>
                  {getInitial(nickname)}
                </span>
                <span>
                  以 <strong className='text-white'>{nickname}</strong> 身份发表
                </span>
                <button
                  type='button'
                  onClick={() => setShowProfileFields(true)}
                  className='ml-1 text-amber-300/90 transition-colors hover:text-amber-200 hover:underline'
                >
                  修改信息
                </button>
              </div>
              <button
                type='submit'
                className='inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 px-5 py-2 text-xs font-semibold text-[#121214] shadow-[0_6px_20px_rgba(245,183,73,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:brightness-105 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50'
                disabled={submitting || !content.trim()}
              >
                <i
                  aria-hidden='true'
                  className={`fas ${submitting ? 'fa-spinner animate-spin' : 'fa-paper-plane'} text-[11px]`}
                />
                <span>
                  {submitting
                    ? '提交中...'
                    : replyTarget
                      ? '发表回复'
                      : '发表评论'}
                </span>
              </button>
            </div>
          ) : (
            <>
              <div className='grid gap-3 sm:grid-cols-3'>
                <input
                  aria-label='显示名称'
                  className='w-full rounded-xl border border-white/[0.11] bg-[#0c0e14]/70 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-400 transition-colors focus:border-amber-400/60 focus:outline-none'
                  maxLength={40}
                  onChange={event => setNickname(event.target.value)}
                  placeholder='昵称 *'
                  required
                  value={nickname}
                />
                <input
                  aria-label='邮箱'
                  className='w-full rounded-xl border border-white/[0.11] bg-[#0c0e14]/70 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-400 transition-colors focus:border-amber-400/60 focus:outline-none'
                  maxLength={254}
                  onChange={event => setEmail(event.target.value)}
                  placeholder='邮箱 *（不公开）'
                  required
                  type='email'
                  value={email}
                />
                <input
                  aria-label='个人网站（可选）'
                  className='w-full rounded-xl border border-white/[0.11] bg-[#0c0e14]/70 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-400 transition-colors focus:border-amber-400/60 focus:outline-none'
                  maxLength={200}
                  onChange={event => setWebsite(event.target.value)}
                  placeholder='网站（可选 https://）'
                  type='url'
                  value={website}
                />
              </div>

              <div className='flex flex-wrap items-center justify-between gap-3 pt-1'>
                <label className='flex cursor-pointer items-center gap-2 text-xs text-slate-400 hover:text-slate-300'>
                  <input
                    checked={rememberProfile}
                    className='h-3.5 w-3.5 rounded accent-amber-400'
                    onChange={event => setRememberProfile(event.target.checked)}
                    type='checkbox'
                  />
                  记住昵称和邮箱，下次免填
                </label>

                <button
                  type='submit'
                  className='inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 px-6 py-2.5 text-xs font-semibold text-[#121214] shadow-[0_8px_24px_rgba(245,183,73,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:brightness-105 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50'
                  disabled={submitting || !content.trim()}
                >
                  <i
                    aria-hidden='true'
                    className={`fas ${submitting ? 'fa-spinner animate-spin' : 'fa-paper-plane'} text-[11px]`}
                  />
                  <span>
                    {submitting
                      ? '提交中...'
                      : replyTarget
                        ? '发表回复'
                        : '发表评论'}
                  </span>
                </button>
              </div>
            </>
          )}
        </form>

        {notice && (
          <div className='mt-3 rounded-xl border border-emerald-400/25 bg-emerald-400/10 px-4 py-2.5 text-xs text-emerald-200'>
            {notice}
          </div>
        )}
        {error && (
          <div className='mt-3 flex items-center justify-between gap-3 rounded-xl border border-rose-400/25 bg-rose-400/10 px-4 py-2.5 text-xs text-rose-200'>
            <span>{error}</span>
            <button
              type='button'
              className='shrink-0 underline hover:text-white'
              onClick={() => void loadComments()}
            >
              重试
            </button>
          </div>
        )}
      </section>

      {/* 评论列表区 */}
      <section className='border-t border-white/[0.08] pt-6'>
        {loading ? (
          <div className='space-y-3'>
            {[0, 1].map(item => (
              <div
                key={item}
                className='flex animate-pulse items-center gap-3 rounded-2xl border border-white/[0.05] bg-white/[0.02] p-3.5'
              >
                <div className='h-9 w-9 shrink-0 rounded-full bg-white/[0.07]' />
                <div className='flex-1 space-y-2'>
                  <div className='h-3 w-28 rounded-full bg-white/[0.08]' />
                  <div className='h-3 w-3/4 rounded-full bg-white/[0.05]' />
                </div>
              </div>
            ))}
          </div>
        ) : visibleRoots.length ? (
          <>
            <div>{visibleRoots.map(comment => renderComment(comment))}</div>
            {visibleRootCount < commentTree.length && (
              <button
                type='button'
                className='mt-4 w-full rounded-full border border-white/10 bg-white/[0.04] px-4 py-2.5 text-xs font-medium text-slate-300 transition-colors hover:border-amber-300/40 hover:bg-amber-400/10 hover:text-amber-200'
                onClick={() =>
                  setVisibleRootCount(count => count + ROOT_PAGE_SIZE)
                }
              >
                加载更多评论
              </button>
            )}
          </>
        ) : (
          <div className='rounded-2xl border border-dashed border-white/10 bg-white/[0.02] py-8 text-center text-xs text-slate-400'>
            还没有评论，来写下第一条想法吧 ✨
          </div>
        )}
      </section>
    </div>
  )
}

export default NotionComments
