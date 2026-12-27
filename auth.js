const db = supabase.createClient('https://ohytjknobouqddcjxita.supabase.co', 'sb_publishable_vBKXZWcIYudPWNn_HiVGQA_k2_t4YDJ');
const el = id => document.getElementById(id);
const say = t => el('msg').textContent = t;

el('login').onclick = async () => {
  const { error } = await db.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname } });
  if (error) say(error.message);
};
el('logout').onclick = async () => { await db.auth.signOut(); location.reload(); };

async function load(user) {
  const org = await db.from('organisers').select('email');
  const { data, error } = await db.from('passes').select('*').order('id');
  if (error || org.error) return say('Could not load passes. Reload the page.');
  const boss = org.data.length > 0;
  const crowd = await db.rpc('approved_names');
  if (!crowd.error) showSphere(crowd.data.map(r => r.name));
  el('form').hidden = data.some(p => p.user_id === user.id);
  el('list').replaceChildren(...data.map(p => {
    const row = document.createElement('p');
    const id = 'C12-2027-' + String(p.id).padStart(3, '0');
    row.textContent = `${id}: ${p.name}, ${p.status}` + (boss ? ` (UTR ${p.utr}, ${p.email}) ` : '');
    if (boss) for (const status of ['approved', 'rejected']) {
      const b = document.createElement('button');
      b.textContent = status === 'approved' ? 'Approve' : 'Reject';
      b.onclick = async () => {
        const r = await db.from('passes').update({ status }).eq('id', p.id);
        r.error ? say(r.error.message) : load(user);
      };
      row.append(b);
    }
    return row;
  }));
}

el('send').onclick = async () => {
  const name = el('name').value.trim(), utr = el('utr').value.trim();
  if (name.length < 2 || !/^\d{12}$/.test(utr)) return say('Enter your name and the 12-digit UTR.');
  const { error } = await db.from('passes').insert({ name, utr });
  if (error) return say(error.code === '23505' ? 'That UTR or account is already registered.' : error.message);
  say('Sent. An organiser will check your payment.');
  load((await db.auth.getUser()).data.user);
};

db.auth.getSession().then(({ data: { session } }) => {
  if (!session) return;
  el('login').hidden = true;
  el('member').hidden = false;
  say('Signed in as ' + session.user.email);
  load(session.user);
});
