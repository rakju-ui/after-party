const db = supabase.createClient('https://ohytjknobouqddcjxita.supabase.co', 'sb_publishable_vBKXZWcIYudPWNn_HiVGQA_k2_t4YDJ');
const el = id => document.getElementById(id);
const say = t => el('msg').textContent = t;

el('login').onclick = async () => {
  // Instagram and similar in-app browsers don't have the phone's Google accounts.
  if (/Instagram|FBAN|FBAV|Snapchat|; wv\)/.test(navigator.userAgent)) {
    if (/Android/.test(navigator.userAgent)) {
      say('Opening Chrome... If nothing happens, tap ⋮ and choose "Open in Chrome".');
      location.href = `intent://${location.host}${location.pathname}#Intent;scheme=https;package=com.android.chrome;end`;
    } else say('Open this page in Safari to sign in: tap the menu and choose "Open in external browser".');
    return;
  }
  const { error } = await db.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname, queryParams: { prompt: 'select_account' } } });
  if (error) say(error.message);
};
el('logout').onclick = async () => { await db.auth.signOut(); location.reload(); };

// Paste the Apps Script web app link (ends in /exec) between the quotes.
const TICKET_MAILER = '';

async function emailTicket(pass) {
  if (!TICKET_MAILER) return say('Approved. Ticket email is not set up yet.');
  say('Approved. Sending the ticket...');
  try {
    const blob = await makeTicket(pass.name, String(pass.id).padStart(4, '0'));
    const image = await new Promise(done => {
      const reader = new FileReader();
      reader.onload = () => done(reader.result.split(',')[1]);
      reader.readAsDataURL(blob);
    });
    const { data: { session } } = await db.auth.getSession();
    const res = await fetch(TICKET_MAILER, { method: 'POST', body: JSON.stringify({ token: session.access_token, id: pass.id, image }) });
    const out = await res.json();
    say(out.ok ? 'Ticket emailed to ' + out.email : 'Email failed: ' + out.error);
  } catch (err) {
    say('Email failed. Tap APPROVE again to retry.');
  }
}

// Writes the name and serial number onto the ticket design and saves it.
async function downloadTicket(name, serial) {
  let blob;
  try { blob = await makeTicket(name, serial); } catch { return say('Could not load the ticket. Try again.'); }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `farewell-ticket-${serial}.jpg`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}

async function makeTicket(name, serial) {
  const art = new Image();
  art.src = 'images/ticket.jpg';
  await art.decode();
  const canvas = document.createElement('canvas');
  canvas.width = art.width;
  canvas.height = art.height;
  const c = canvas.getContext('2d');
  c.drawImage(art, 0, 0);
  c.fillStyle = '#231f20';
  c.textBaseline = 'middle';
  const font = size => `bold ${size}px "DejaVu Sans Mono", Menlo, Consolas, monospace`;
  // A long name goes on two lines, then shrinks until it fits before "Serial No."
  const words = name.toUpperCase().split(/\s+/);
  let size = 56, lines = [words.join(' ')];
  c.font = font(size);
  if (c.measureText(lines[0]).width > 600 && words.length > 1) {
    const half = Math.ceil(words.length / 2);
    lines = [words.slice(0, half).join(' '), words.slice(half).join(' ')];
  }
  while (size > 16 && lines.some(l => c.measureText(l).width > 600)) c.font = font(--size);
  lines.forEach((l, i) => c.fillText(l, 2665, 372 + (i - (lines.length - 1) / 2) * size * 0.95, 600));
  c.font = font(56);
  c.fillText(serial, 3310, 372);
  return new Promise(done => canvas.toBlob(done, 'image/jpeg', 0.92));
}

async function load(user) {
  const org = await db.from('organisers').select('email');
  const { data, error } = await db.from('passes').select('*').order('id');
  if (error || org.error) return say('Could not load passes. Reload the page.');
  const boss = org.data.length > 0;
  const crowd = await db.rpc('approved_names');
  const allowed = boss || data.some(p => p.user_id === user.id && p.status === 'approved');
  if (!crowd.error) showSphere(allowed ? crowd.data.map(r => r.name) : []);
  el('form').hidden = data.some(p => p.user_id === user.id);
  const links = {};
  const paths = data.map(p => p.proof).filter(Boolean);
  if (boss && paths.length) {
    const signed = await db.storage.from('proofs').createSignedUrls(paths, 3600);
    for (const s of signed.data || []) links[s.path] = s.signedUrl;
  }
  el('list').replaceChildren(...data.map(p => {
    const row = document.createElement('p');
    const id = String(p.id).padStart(4, '0');
    row.textContent = `${id}: ${p.name}, ${p.status}` + (boss ? ` (${p.email}) ` : '');
    if (links[p.proof]) {
      const a = document.createElement('a');
      a.href = links[p.proof]; a.target = '_blank'; a.rel = 'noopener';
      a.textContent = 'View screenshot';
      a.style.color = '#f2c65a';
      row.append(' ', a, ' ');
    }
    if (p.user_id === user.id && p.status === 'approved') {
      const t = document.createElement('button');
      t.textContent = 'DOWNLOAD TICKET';
      t.className = 'btn';
      t.onclick = () => downloadTicket(p.name, id);
      row.append(document.createElement('br'), t);
    }
    if (boss) for (const status of ['approved', 'rejected']) {
      const b = document.createElement('button');
      b.textContent = status === 'approved' ? 'APPROVE' : 'REJECT';
      // The choice already made is grey; the other button keeps its colour.
      const colour = p.status === status ? '#6b6b6b' : status === 'approved' ? '#1b8a3a' : '#c62828';
      b.style.cssText = `background:${colour};color:#fff;border:0;border-radius:10px;padding:12px 24px;margin:10px 10px 0;font:800 1rem Outfit,sans-serif;cursor:pointer`;
      b.onclick = async () => {
        const r = await db.from('passes').update({ status }).eq('id', p.id);
        if (r.error) return say(r.error.message);
        await load(user);
        if (status === 'approved') await emailTicket(p);
      };
      row.append(b);
    }
    return row;
  }));
}

// Anything that is not JPG or PNG is turned into JPG so it opens in every browser.
async function toViewable(file) {
  if (/^image\/(jpeg|png)$/.test(file.type)) return file;
  if (/hei[cf]/i.test(file.type) || /\.hei[cf]$/i.test(file.name)) {
    return [await heic2any({ blob: file, toType: 'image/jpeg', quality: 0.85 })].flat()[0];
  }
  const image = await createImageBitmap(file);
  const canvas = document.createElement('canvas');
  canvas.width = image.width;
  canvas.height = image.height;
  canvas.getContext('2d').drawImage(image, 0, 0);
  return new Promise(done => canvas.toBlob(done, 'image/jpeg', 0.85));
}

el('send').onclick = async () => {
  const name = el('name').value.trim();
  if (name.length < 2) return say('Enter your full name.');
  const file = el('proof').files[0];
  if (!file || file.size > 5242880) return say('Attach your payment screenshot (under 5 MB).');
  el('send').disabled = true;
  say('Uploading...');
  const uid = (await db.auth.getUser()).data.user.id;
  let image;
  try { image = await toViewable(file); }
  catch { el('send').disabled = false; return say('Could not read that image. Please upload a JPG or PNG.'); }
  const proof = `${uid}/${Date.now()}.${image.type === 'image/png' ? 'png' : 'jpg'}`;
  const up = await db.storage.from('proofs').upload(proof, image, { contentType: image.type });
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
