import { FileToText } from '@/components/context/FileToText';
import { SignInLink } from '@/components/common/StartLink';
import { ContextInterviewModal } from '@/components/readings/ContextInterviewModal';
import { ContextQuestions } from '@/components/context/ContextQuestions';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, BookOpen, Plus } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useSession } from '@/hooks/useLibrary';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import type { Tables } from '@/integrations/supabase/types';
import { PageHead } from '@/components/observatory/PageHead';
import { toast } from 'sonner';
import { usePendingAction } from '@/hooks/usePendingAction';
import { confirmAction } from '@/components/common/ConfirmHost';
import { NotePurposes } from '@/components/context/NotePurposes';
import { allowedPurposes, consentValues } from '@/lib/contextConsent';

export default function PersonalContext() {
  const session=useSession(); const uid=session?.user.id;
  const [rows,setRows]=useState<Tables<'personal_context'>[]>([]);
  const [title,setTitle]=useState(''); const [body,setBody]=useState(''); const [uses,setUses]=useState<string[]>([]); const [error,setError]=useState(''); const [busy,setBusy]=useState(false);
  const action = usePendingAction(uid ?? 'signed-out');
  const [loading, setLoading] = useState(true);
  const [editing,setEditing]=useState<string|null>(null);
  const load=useCallback(async()=>{ if(!uid){setRows([]);setLoading(false);return;}setLoading(true); const r=await supabase.from('personal_context').select('*').eq('owner_id',uid).order('created_at',{ascending:false}); const current=await supabase.auth.getSession(); if(current.data.session?.user.id!==uid)return; setLoading(false);if(r.error)setError('Your examples could not load. Try again below.');else setRows(r.data ?? []); },[uid]);
  useEffect(()=>{setRows([]);setTitle('');setBody('');setUses([]);setEditing(null);setError('');setBusy(false);void load();},[load]);
  return <article className="space-y-8 max-w-3xl"><PageHead eyebrow="Private to you" title="Your life, in context" script="The examples only you can supply." art="written">Your experiences are facts you supply. They do not change your calculated chart. For each example, choose exactly where it may be used: readings, Observatory answers, podcasts or Cosmic Studio chapters.</PageHead>
    {!uid ? <Button asChild><SignInLink>Sign in to save your examples</SignInLink></Button> : <><form className="obs-paper space-y-4 p-5 sm:p-6" onSubmit={e=>{e.preventDefault();void action.run('save', async current=>{if(!uid || !title.trim() || !body.trim())return;setError('');const values={title:title.trim(),body:body.trim(),...consentValues(uses),updated_at:new Date().toISOString()};const r=editing?await supabase.from('personal_context').update(values).eq('id',editing).eq('owner_id',uid):await supabase.from('personal_context').insert({owner_id:uid,...values});if(!current())return;if(r.error){setError('Your example was not saved. Please try again.');return;}toast.success(editing?'Example updated':'Example saved');setEditing(null);setTitle('');setBody('');setUses([]);void load();});}}><h2 className="font-display text-2xl">{editing?'Edit example':'New example'}</h2><div><Label htmlFor="context-title">Topic or situation</Label><Input id="context-title" required maxLength={160} value={title} onChange={e=>setTitle(e.target.value)}/></div><div><Label htmlFor="context-body">Your experience</Label><Textarea id="context-body" required maxLength={6000} rows={5} value={body} onChange={e=>setBody(e.target.value)}/></div><FileToText onText={setBody} scope={`${editing ?? 'new'}:${body}`}/><NotePurposes value={uses} onChange={setUses}/><div className="flex gap-2"><Button disabled={busy||action.pending('save')||!title.trim()||!body.trim()}><Plus/>{action.pending('save')?'Saving…':editing?'Update example':'Save example'}</Button>{editing&&<Button type="button" variant="outline" onClick={()=>{setEditing(null);setTitle('');setBody('');setUses([]);}}>Cancel edit</Button>}</div></form>
    <section className="space-y-4"><h2 className="text-2xl">Saved examples & suggested chapters</h2>{rows.map(r=><div key={r.id} className="obs-paper p-5 space-y-3"><div className="flex justify-between gap-3"><h3 className="text-xl">{r.title}</h3><Button size="icon" variant="ghost" aria-label={`Delete ${r.title}`} disabled={action.pending(`delete:${r.id}`)} onClick={()=>action.run(`delete:${r.id}`,async current=>{if(!await confirmAction('Delete this private example? This cannot be undone.', 'Delete example') || !current())return;const x=await supabase.from('personal_context').delete().eq('id',r.id).eq('owner_id',uid);if(!current())return;if(x.error)setError('Your example was not deleted. Please try again.');else {toast.success('Example deleted');void load();}})}><Trash2/></Button></div><p className="whitespace-pre-wrap text-sm text-muted-foreground">{r.body}</p><NotePurposes value={allowedPurposes(r)} disabled={action.pending(`consent:${r.id}`)} onChange={list=>{setRows(all=>all.map(x=>x.id===r.id?{...x,...consentValues(list)}:x));void action.run(`consent:${r.id}`,async current=>{const x=await supabase.from('personal_context').update({...consentValues(list),updated_at:new Date().toISOString()}).eq('id',r.id).eq('owner_id',uid);if(!current())return;if(x.error){setError('Your choice was not saved. Please try again.');void load();}else {toast.success('Choice saved');void load();}});}}/><div className="flex flex-wrap gap-2"><Button variant="outline" onClick={()=>{setEditing(r.id);setTitle(r.title);setBody(r.body);setUses(allowedPurposes(r));window.scrollTo({top:0,behavior:'auto'});}}>Edit example</Button><Button asChild variant="outline"><Link to={`/my-masterbook?topic=${encodeURIComponent(r.title)}`}><BookOpen/>Create a chapter about this</Link></Button></div></div>)}{loading ? <p role="status" className="text-muted-foreground">Loading your saved examples…</p> : !rows.length&&<p className="text-muted-foreground">No personal examples saved yet.</p>}</section></>}
    {uid&&<><ContextInterviewModal /><ContextQuestions /></>}
    {error&&<div role="alert" className="space-y-2"><p className="text-destructive">{error}</p><Button variant="outline" onClick={()=>{setError('');void load();}}>Retry saved examples</Button></div>}
  </article>;
}