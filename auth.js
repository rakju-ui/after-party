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
  const links = {};
  const paths = data.map(p => p.proof).filter(Boolean);
  if (boss && paths.length) {
    const signed = await db.storage.from('proofs').createSignedUrls(paths, 3600);
    for (const s of signed.data || []) links[s.path] = s.signedUrl;
  }
  el('list').replaceChildren(...data.map(p => {
    const row = document.createElement('p');
    const id = 'C12-2027-' + String(p.id).padStart(3, '0');
    row.textContent = `${id}: ${p.name}, ${p.status}` + (boss ? ` (${p.email}) ` : '');
    if (links[p.proof]) {
      const a = document.createElement('a');
      a.href = links[p.proof]; a.target = '_blank'; a.rel = 'noopener';
      a.textContent = 'View screenshot';
      a.style.color = '#f2c65a';
      row.append(' ', a, ' ');
    }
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
  const name = el('name').value.trim();
  if (name.length < 2) return say('Enter your full name.');
  const file = el('proof').files[0];
  if (!file || file.size > 5242880) return say('Attach your payment screenshot (under 5 MB).');
  el('send').disabled = true;
  say('Uploading...');
  const uid = (await db.auth.getUser()).data.user.id;
  const proof = `${uid}/${Date.now()}.${file.name.split('.').pop().toLowerCase()}`;
  const up = await db.storage.from('proofs').upload(proof, file);
  if (up.error) { el('send').disabled = false; return say('Upload failed: ' + up.error.message); }
  const { error } = await db.from('passes').insert({ name, proof });
  el('send').disabled = false;
  if (error) return say(error.code === '23505' ? 'That account is already registered.' : error.message);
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
