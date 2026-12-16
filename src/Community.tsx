import { useEffect, useState, type FormEvent } from 'react'
import { supabase } from './supabase.ts'
import { fmtDate, pick, useI18n, useLoad } from './lib.ts'
import { useMe } from './me.ts'
import { Avatar, Empty, Loading, Msg, Page, uploadOwn, useAction } from './ui.tsx'

type Group = { id: string; name_ar: string; name_en: string; description_ar: string; description_en: string; emoji: string }
type Post = { id: string; group_id: string; author_id: string; body: string; hidden: boolean; created_at: string; media_path: string | null; profiles: { display_name: string } | null; reactions: { user_id: string }[]; comments: { count: number }[] }
type Comment = { id: string; parent_id: string | null; author_id: string; body: string; hidden: boolean; created_at: string; profiles: { display_name: string } | null }
const POST_COLS = 'id, group_id, author_id, body, hidden, created_at, media_path, profiles(display_name), reactions(user_id), comments(count)'

export function Community({ groupId, postId }: { groupId?: string; postId?: string }) {
  if (postId) return <PostPage id={postId} />
  return <Groups groupId={groupId} />
}

function Rules() {
  const { l } = useI18n()
  return (
    <details className="card rules">
      <summary>📜 {l('قواعد المجتمع', 'Community rules')}</summary>
      <ul>
        <li>{l('كن لطيفاً ومحترماً. نحن هنا لندعم بعضنا.', "Be kind and respectful. We're here to support each other.")}</li>
        <li>{l('لا تنشر صوراً تُظهر وجه طفل، ولا أسماء كاملة أو مدارس أو عناوين لأطفال.', "Don't post photos showing a child's face, or children's full names, schools or addresses.")}</li>
        <li>{l('لا تنشر بيانات طبية لطفلك بشكل علني.', "Don't share your child's medical details publicly.")}</li>
        <li>{l('التجارب الشخصية ليست نصيحة طبية؛ استشر متخصصاً.', 'Personal experience is not medical advice; consult a professional.')}</li>
        <li>{l('لا إعلانات ولا بيع ولا ادعاءات علاج.', 'No ads, selling, or cure claims.')}</li>
        <li>{l('أبلغ عن أي محتوى مسيء وسيراجعه المشرفون.', 'Report anything harmful and moderators will review it.')}</li>
      </ul>
    </details>
  )
}

function Groups({ groupId }: { groupId?: string }) {
  const { l, lang } = useI18n()
  const me = useMe()
  const groups = useLoad<Group[]>(() => supabase.from('community_groups').select('*').order('sort'), [])
  const follows = useLoad<{ group_id: string }[]>(() => supabase.from('group_follows').select('group_id'), [])
  const [view, setView] = useState<'feed' | 'saved' | 'mine'>('feed')
  const followed = new Set((follows.data ?? []).map((f) => f.group_id))
  const posts = useLoad<Post[]>(async () => {
    let q = supabase.from('community_posts').select(POST_COLS).order('created_at', { ascending: false }).limit(50)
    if (groupId) q = q.eq('group_id', groupId)
    if (view === 'mine') q = q.eq('author_id', me.id)
    if (view === 'saved') {
      const s = await supabase.from('saved_posts').select('post_id')
      q = q.in('id', (s.data ?? []).map((x) => x.post_id))
    }
    return q
  }, [groupId, view])
  const group = groups.data?.find((g) => g.id === groupId)

  return (
    <Page title={group ? `${group.emoji} ${pick(lang, group.name_ar, group.name_en)}` : l('مجتمع الأسر', 'Family community')}
      sub={group ? pick(lang, group.description_ar, group.description_en) : l('مساحة آمنة للأسئلة والتجارب والدعم.', 'A safe space for questions, experiences and support.')}
      actions={group && (
        <button type="button" className="secondary" onClick={async () => {
          if (followed.has(group.id)) await supabase.from('group_follows').delete().eq('group_id', group.id).eq('user_id', me.id)
          else await supabase.from('group_follows').insert({ group_id: group.id })
          follows.reload()
        }}>{followed.has(group.id) ? `✔ ${l('متابَعة', 'Following')}` : `+ ${l('تابع المجموعة', 'Follow group')}`}</button>
      )}>
      <Rules />
      <div className="layout-side">
        <nav className="card side" aria-label={l('المجموعات', 'Groups')}>
          <a href="#/community" className={!groupId ? 'active' : ''}>🏠 {l('كل المجموعات', 'All groups')}</a>
          {(groups.data ?? []).map((g) => (
            <a key={g.id} href={`#/community/${g.id}`} className={g.id === groupId ? 'active' : ''}>{g.emoji} {pick(lang, g.name_ar, g.name_en)}{followed.has(g.id) && ' ✔'}</a>
          ))}
        </nav>
        <div>
          {!groupId && (
            <div className="tabs">
              {([['feed', l('الأحدث', 'Latest')], ['saved', l('المحفوظة', 'Saved')], ['mine', l('منشوراتي', 'My posts')]] as const).map(([k, t]) => (
                <button key={k} type="button" className={view === k ? 'tab active' : 'tab'} onClick={() => setView(k)}>{t}</button>
              ))}
            </div>
          )}
          {groupId && <NewPost groupId={groupId} onPosted={posts.reload} />}
          {!groupId && <p className="muted">{l('اختر مجموعة لتكتب منشوراً.', 'Pick a group to write a post.')}</p>}
          <Msg error={posts.error} />
          {!posts.data ? <Loading /> : posts.data.length === 0 ? <Empty>{l('لا توجد منشورات بعد. كن أول من يشارك!', 'No posts yet. Be the first to share!')}</Empty> : (
            <ul className="plain">{posts.data.map((p) => <PostCard key={p.id} p={p} groups={groups.data ?? []} onChange={posts.reload} />)}</ul>
          )}
        </div>
      </div>
    </Page>
  )
}

function NewPost({ groupId, onPosted }: { groupId: string; onPosted: () => void }) {
  const { l } = useI18n()
  const me = useMe()
  const [body, setBody] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [safe, setSafe] = useState(false)
  const a = useAction()
  async function submit(e: FormEvent) {
    e.preventDefault()
    const ok = await a.run(async () => {
      let media_path: string | null = null
      if (file) {
        if (file.size > 20 * 1024 * 1024) return { error: { message: l('الحد الأقصى 20 ميجابايت.', 'Maximum size is 20 MB.') } }
        const up = await uploadOwn('community-media', me.id, file)
        if (up.error) return up
        media_path = up.path
      }
      return supabase.from('community_posts').insert({ group_id: groupId, body: body.trim(), media_path })
    })
    if (ok) {
      setBody('')
      setFile(null)
      setSafe(false)
      onPosted()
    }
  }
  return (
    <form className="card" onSubmit={submit}>
      {!me.name && <p className="msg warn">{l('اختر اسماً يظهر مع منشوراتك من ', 'Choose a name to show with your posts in ')}<a href="#/account">{l('حسابي', 'My account')}</a>.</p>}
      <label>{l('شارك سؤالاً أو تجربة', 'Share a question or experience')}
        <textarea required maxLength={4000} rows={3} value={body} onChange={(e) => setBody(e.target.value)} />
      </label>
      <label className="small">🖼️ {l('صورة أو فيديو قصير (اختياري)، مثل نشاط صنعته في البيت', 'Photo or short video (optional), like an activity you made at home')}
        <input type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm" onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></label>
      {file && <label className="check consent"><input type="checkbox" required checked={safe} onChange={(e) => setSafe(e.target.checked)} /> {l('أؤكد أن الملف لا يُظهر وجه طفل أو اسمه أو مدرسته أو عنوانه.', "I confirm the file doesn't show a child's face, name, school or address.")}</label>}
      <small className="muted">{l('تذكير: لا أسماء كاملة ولا وجوه أطفال ولا تفاصيل طبية.', "Reminder: no full names, children's faces or medical details.")}</small>
      <Msg error={a.error} />
      <button type="submit" className="primary" disabled={a.busy}>{l('انشر', 'Post')}</button>
    </form>
  )
}

function PostActions({ p, onChange }: { p: Post; onChange: () => void }) {
  const { l } = useI18n()
  const me = useMe()
  const liked = p.reactions.some((r) => r.user_id === me.id)
  const a = useAction()
  return (
    <div className="post-actions">
      <button type="button" className="link" aria-pressed={liked} onClick={async () => {
        if (liked) await supabase.from('reactions').delete().eq('post_id', p.id).eq('user_id', me.id)
        else await supabase.from('reactions').insert({ post_id: p.id })
        onChange()
      }}>{liked ? '💜' : '🤍'} {p.reactions.length}</button>
      <a href={`#/post/${p.id}`} className="link">💬 {p.comments[0]?.count ?? 0}</a>
      <button type="button" className="link" onClick={() => a.run(() => supabase.from('saved_posts').insert({ post_id: p.id }), l('تم الحفظ.', 'Saved.'))}>🔖 {l('احفظ', 'Save')}</button>
      <ReportBlock authorId={p.author_id} target={{ post_id: p.id }} onDone={onChange} />
      {p.author_id === me.id && <button type="button" className="link" onClick={async () => { if (window.confirm(l('حذف المنشور؟', 'Delete this post?'))) { await supabase.from('community_posts').delete().eq('id', p.id); onChange() } }}>{l('حذف', 'Delete')}</button>}
      <Msg error={a.error?.code === '23505' ? null : a.error} ok={a.ok ?? (a.error?.code === '23505' ? l('محفوظ بالفعل.', 'Already saved.') : null)} />
    </div>
  )
}

function ReportBlock({ authorId, target, onDone }: { authorId: string; target: { post_id?: string; comment_id?: string }; onDone: () => void }) {
  const { l } = useI18n()
  const me = useMe()
  const a = useAction()
  if (authorId === me.id) return null
  return (
    <>
      <button type="button" className="link" onClick={() => {
        const reason = window.prompt(l('ما سبب الإبلاغ؟', 'Why are you reporting this?'))
        if (reason?.trim()) a.run(() => supabase.from('moderation_reports').insert({ ...target, reason: reason.trim() }), l('شكراً، سيراجعه المشرفون.', 'Thanks, moderators will review it.'))
      }}>🚩 {l('إبلاغ', 'Report')}</button>
      <button type="button" className="link" onClick={async () => {
        if (window.confirm(l('حظر هذا العضو؟ لن ترى منشوراته ولن يراسلك.', "Block this member? You won't see their posts and they can't message you."))) {
          await a.run(() => supabase.from('blocks').insert({ blocked_id: authorId }))
          onDone()
        }
      }}>🚫 {l('حظر', 'Block')}</button>
      <Msg error={a.error} ok={a.ok} />
    </>
  )
}

function PostCard({ p, groups, onChange }: { p: Post; groups: Group[]; onChange: () => void }) {
  const { l, lang } = useI18n()
  const g = groups.find((x) => x.id === p.group_id)
  const name = p.profiles?.display_name || l('عضو', 'Member')
  return (
    <li className="card post">
      <div className="post-head">
        <Avatar name={name} />
        <div><strong>{name}</strong><p className="muted small">{fmtDate(p.created_at, lang, true)}{g && <> · <a href={`#/community/${g.id}`}>{g.emoji} {pick(lang, g.name_ar, g.name_en)}</a></>}</p></div>
        {p.hidden && <span className="badge bad">{l('مخفي', 'Hidden')}</span>}
      </div>
      <p className="pre">{p.body}</p>
      {p.media_path && <PostMedia path={p.media_path} />}
      <PostActions p={p} onChange={onChange} />
    </li>
  )
}

function PostPage({ id }: { id: string }) {
  const { l, lang } = useI18n()
  const me = useMe()
  const post = useLoad<Post>(() => supabase.from('community_posts').select(POST_COLS).eq('id', id).single(), [id])
  const comments = useLoad<Comment[]>(() => supabase.from('comments').select('id, parent_id, author_id, body, hidden, created_at, profiles(display_name)').eq('post_id', id).order('created_at'), [id])
  const [body, setBody] = useState('')
  const [replyTo, setReplyTo] = useState<Comment | null>(null)
  const a = useAction()
  if (post.error) return <Msg error={post.error} />
  if (!post.data) return <Loading />
  const top = (comments.data ?? []).filter((c) => !c.parent_id)
  const replies = (pid: string) => (comments.data ?? []).filter((c) => c.parent_id === pid)

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (await a.run(() => supabase.from('comments').insert({ post_id: id, body: body.trim(), parent_id: replyTo?.id ?? null }))) {
      setBody('')
      setReplyTo(null)
      comments.reload()
      post.reload()
    }
  }
  const C = ({ c }: { c: Comment }) => (
    <li className="comment">
      <div className="post-head"><Avatar name={c.profiles?.display_name || '؟'} /><div><strong>{c.profiles?.display_name || l('عضو', 'Member')}</strong> <span className="muted small">{fmtDate(c.created_at, lang, true)}</span></div></div>
      <p className="pre">{c.body}</p>
      <div className="post-actions">
        {!c.parent_id && <button type="button" className="link" onClick={() => setReplyTo(c)}>↩ {l('رد', 'Reply')}</button>}
        <ReportBlock authorId={c.author_id} target={{ comment_id: c.id }} onDone={comments.reload} />
        {c.author_id === me.id && <button type="button" className="link" onClick={async () => { await supabase.from('comments').delete().eq('id', c.id); comments.reload() }}>{l('حذف', 'Delete')}</button>}
      </div>
      {replies(c.id).length > 0 && <ul className="plain replies">{replies(c.id).map((r) => <C key={r.id} c={r} />)}</ul>}
    </li>
  )

  return (
    <section>
      <a href={`#/community/${post.data.group_id}`} className="link">← {l('رجوع للمجموعة', 'Back to group')}</a>
      <ul className="plain"><PostCard p={post.data} groups={[]} onChange={post.reload} /></ul>
      <h2>{l('التعليقات', 'Comments')}</h2>
      <ul className="plain comments">{top.map((c) => <C key={c.id} c={c} />)}</ul>
      <form className="card" onSubmit={submit}>
        {replyTo && <p className="muted">{l('رد على', 'Replying to')} {replyTo.profiles?.display_name} <button type="button" className="link" onClick={() => setReplyTo(null)}>✖</button></p>}
        <label>{l('اكتب تعليقاً لطيفاً', 'Write a kind comment')}<textarea required maxLength={2000} rows={2} value={body} onChange={(e) => setBody(e.target.value)} /></label>
        <Msg error={a.error} />
        <button type="submit" className="primary" disabled={a.busy}>{l('علّق', 'Comment')}</button>
      </form>
    </section>
  )
}

function PostMedia({ path }: { path: string }) {
  const { l } = useI18n()
  const [url, setUrl] = useState<string | null>(null)
  useEffect(() => {
    supabase.storage.from('community-media').createSignedUrl(path, 3600).then(({ data }) => setUrl(data?.signedUrl ?? null))
  }, [path])
  if (!url) return null
  return /\.(mp4|webm)$/i.test(path)
    ? <video className="post-media" src={url} controls preload="metadata" aria-label={l('فيديو مرفق', 'Attached video')} />
    : <img className="post-media" src={url} alt={l('صورة مرفقة بالمنشور', 'Image attached to the post')} loading="lazy" />
}
