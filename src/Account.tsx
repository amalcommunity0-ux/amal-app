import { useState } from 'react'
import { supabase } from './supabase.ts'
import { go, useI18n, useLoad } from './lib.ts'
import { useMe } from './me.ts'
import { Msg, Page, useAction } from './ui.tsx'
import { MfaSettings } from './Mfa.tsx'

const KINDS: [string, string, string][] = [['message', 'الرسائل', 'Messages'], ['appointment', 'المواعيد', 'Appointments'], ['assignment', 'الواجبات', 'Assignments'], ['reply', 'الردود في المجتمع', 'Community replies']]
// everything the user can read about themselves; RLS already limits each table to their own rows
const EXPORT_TABLES = ['profiles', 'child_profiles', 'assessments', 'child_progress', 'parent_observations', 'weekly_plans', 'board_cards', 'child_guardians',
  'child_access_grants', 'assignments', 'community_posts', 'comments', 'saved_posts', 'group_follows', 'conversations', 'messages', 'appointments',
  'reviews', 'notifications', 'event_registrations', 'professionals', 'organizations', 'blocks', 'child_goals', 'org_claims']

export function Account() {
  const { l } = useI18n()
  const me = useMe()
  const prof = useLoad<{ display_name: string; notify: Record<string, boolean> }>(() => supabase.from('profiles').select('display_name, notify').eq('id', me.id).single(), [me.id])
  if (!prof.data) return <Page title={l('حسابي', 'My account')}><Msg error={prof.error} /></Page>
  return <AccountInner initial={prof.data} />
}

function AccountInner({ initial }: { initial: { display_name: string; notify: Record<string, boolean> } }) {
  const { l } = useI18n()
  const me = useMe()
  const [name, setName] = useState(initial.display_name)
  const [notify, setNotify] = useState(initial.notify)
  const [code, setCode] = useState('')
  const a = useAction()
  const inv = useAction()
  const del = useAction()

  async function exportData() {
    const out: Record<string, unknown> = { exported_at: new Date().toISOString() }
    for (const t of EXPORT_TABLES) out[t] = (await supabase.from(t).select('*')).data
    const people = (out.profiles as { id: string }[] | null) ?? []
    out.profiles = people.filter((p) => p.id === me.id) // the profiles table lists every member's display name; keep only yours
    const url = URL.createObjectURL(new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' }))
    const link = Object.assign(document.createElement('a'), { href: url, download: 'amal-my-data.json' })
    link.click()
    URL.revokeObjectURL(url)
  }

  async function deleteAccount() {
    if (!window.confirm(l('سيتم حذف حسابك وكل ملفات أطفالك وبياناتك نهائياً. هل أنت متأكد؟', "Your account, your children's profiles and all your data will be deleted permanently. Are you sure?"))) return
    if (await del.run(() => supabase.rpc('delete_my_account'))) {
      await supabase.auth.signOut()
      go('')
    }
  }

  return (
    <Page title={l('حسابي', 'My account')}>
      <div className="grid2">
        <form className="card form" onSubmit={async (e) => { e.preventDefault(); if (await a.run(() => supabase.from('profiles').update({ display_name: name.trim(), notify }).eq('id', me.id), l('تم الحفظ.', 'Saved.'))) me.refresh() }}>
          <h2>{l('الملف والإشعارات', 'Profile and notifications')}</h2>
          <label>{l('الاسم الظاهر في المجتمع', 'Name shown in the community')}<input maxLength={60} value={name} onChange={(e) => setName(e.target.value)} /></label>
          <small className="muted">{l('يُفضّل اسم أول أو لقب، وليس الاسم الكامل.', 'A first name or nickname is best, not your full name.')}</small>
          <fieldset>
            <legend>{l('أريد إشعارات عن', 'Notify me about')}</legend>
            {KINDS.map(([k, ar, en]) => <label key={k} className="check"><input type="checkbox" checked={notify[k] !== false} onChange={(e) => setNotify({ ...notify, [k]: e.target.checked })} /> {l(ar, en)}</label>)}
          </fieldset>
          <Msg error={a.error} ok={a.ok} />
          <button type="submit" className="primary" disabled={a.busy}>{l('حفظ', 'Save')}</button>
        </form>

        <form className="card form" onSubmit={async (e) => { e.preventDefault(); if (await inv.run(() => supabase.rpc('redeem_child_invite', { p_code: code }), l('تمت إضافتك كمقدّم رعاية. ستجد الطفل في الصفحة الرئيسية.', "You've been added as a caregiver. You'll find the child on the home page."))) setCode('') }}>
          <h2>👪 {l('لديك رمز دعوة؟', 'Have an invite code?')}</h2>
          <p className="muted">{l('إذا أعطاك ولي أمر رمزاً لمتابعة طفله، اكتبه هنا.', "If a parent gave you a code to follow their child, enter it here.")}</p>
          <input required maxLength={20} value={code} onChange={(e) => setCode(e.target.value)} aria-label={l('رمز الدعوة', 'Invite code')} dir="ltr" />
          <Msg error={inv.error} ok={inv.ok} />
          <button type="submit" className="primary" disabled={inv.busy}>{l('انضم', 'Join')}</button>
        </form>

        {!me.anon && <MfaSettings />}
        <section className="card">
          <h2>🔒 {l('بياناتك', 'Your data')}</h2>
          <p className="muted">{l('يمكنك تنزيل نسخة من كل بياناتك أو حذف حسابك في أي وقت.', 'You can download a copy of all your data or delete your account at any time.')}</p>
          <div className="form-actions wrap">
            <button type="button" className="secondary" onClick={exportData}>⬇️ {l('نزّل بياناتي (JSON)', 'Download my data (JSON)')}</button>
            <button type="button" className="danger" onClick={deleteAccount} disabled={del.busy}>{l('احذف حسابي', 'Delete my account')}</button>
          </div>
          <Msg error={del.error} />
        </section>

        <section className="card">
          <h2>{l('الخروج', 'Sign out')}</h2>
          {me.anon && <p className="msg warn">{l('أنت ضيف: إذا خرجت فلن تستطيع العودة لهذا الحساب وبياناته.', "You're a guest: if you sign out you can't come back to this account and its data.")}</p>}
          <button type="button" className="secondary" onClick={() => (!me.anon || window.confirm(l('الخروج من حساب الضيف نهائياً؟', 'Leave the guest account for good?'))) && supabase.auth.signOut().then(() => go(''))}>{l('تسجيل الخروج', 'Sign out')}</button>
        </section>
      </div>
    </Page>
  )
}
