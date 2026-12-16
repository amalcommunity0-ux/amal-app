import { supabase } from './supabase.ts'
import { fmtDate, useI18n, useLoad } from './lib.ts'
import { useMe } from './me.ts'
import { Empty, Loading, Page } from './ui.tsx'

type N = { id: number; kind: string; payload: Record<string, string>; read_at: string | null; created_at: string }

export function Notifications() {
  const { l, lang } = useI18n()
  const me = useMe()
  const list = useLoad<N[]>(() => supabase.from('notifications').select('*').order('created_at', { ascending: false }).limit(100), [])
  const text: Record<string, [string, string, string]> = {
    message: ['✉️', 'رسالة جديدة', 'New message'],
    appointment: ['📅', 'تحديث على موعد', 'Appointment update'],
    assignment: ['📋', 'تحديث على واجب منزلي', 'Assignment update'],
    reply: ['💬', 'رد جديد على منشور', 'New reply in the community'],
    review: ['⭐', 'رأي جديد', 'New review'],
  }
  const href = (n: N) =>
    n.kind === 'message' ? `#/messages/${n.payload.conversation_id}` :
    n.kind === 'appointment' ? '#/appointments' :
    n.kind === 'assignment' ? (me.pro ? '#/pro/children' : `#/child/${n.payload.child_id}/access`) :
    n.kind === 'reply' ? `#/post/${n.payload.post_id}` : '#/pro'

  async function markAll() {
    await supabase.from('notifications').update({ read_at: new Date().toISOString() }).is('read_at', null)
    list.reload()
  }
  async function open(n: N) {
    if (!n.read_at) await supabase.from('notifications').update({ read_at: new Date().toISOString() }).eq('id', n.id)
  }

  return (
    <Page title={l('الإشعارات', 'Notifications')} actions={<><button type="button" className="secondary" onClick={markAll}>{l('تحديد الكل كمقروء', 'Mark all read')}</button> <a href="#/account" className="link">{l('إعدادات الإشعارات', 'Notification settings')}</a></>}>
      {!list.data ? <Loading /> : list.data.length === 0 ? <Empty>{l('لا توجد إشعارات.', 'No notifications.')}</Empty> : (
        <ul className="plain">
          {list.data.map((n) => {
            const [e, ar, en] = text[n.kind] ?? ['🔔', n.kind, n.kind]
            return (
              <li key={n.id} className={`card notif${n.read_at ? '' : ' unread'}`}>
                <a href={href(n)} onClick={() => open(n)}><span aria-hidden="true">{e}</span> {l(ar, en)}</a>
                <span className="muted small"> · {fmtDate(n.created_at, lang, true)}</span>
                {!n.read_at && <span className="sr-only">{l('غير مقروء', 'unread')}</span>}
              </li>
            )
          })}
        </ul>
      )}
    </Page>
  )
}
