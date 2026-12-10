let scoreClientPromise;
function scoreClient() {
  if (!scoreClientPromise) scoreClientPromise = import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm')
    .then(({createClient}) => createClient(window.QA_CONFIG.url, window.QA_CONFIG.key,
      {auth:{persistSession:true,detectSessionInUrl:false}}));
  return scoreClientPromise;
}

/* Sign-in: every section requires a verified email session. */
const qaAuth = {user:null, error:false, listeners:[]};
function qaUser() {return qaAuth.user}
function qaOnAuth(fn) {qaAuth.listeners.push(fn)}
const qaAuthReady = scoreClient().then(async sb => {
  const {data} = await sb.auth.getSession();
  qaAuth.user = data?.session?.user || null;
  sb.auth.onAuthStateChange((_event, session) => {
    const next = session?.user || null;
    if ((next?.id || null) === (qaAuth.user?.id || null)) return;
    qaAuth.user = next;
    qaAuth.listeners.forEach(fn => fn(next));
  });
}).catch(() => {qaAuth.error = true});

function signInMarkup() {
  if (qaAuth.error) return `<div class="post-panel gate"><h3>Sign-in unavailable</h3><p>The sign-in service could not be reached. Please try again later.</p></div>`;
  return `<div class="post-panel gate" id="gate"><h3>Sign in to begin</h3>
    <p>Verify your email with a one-time code to unlock the sections. Your email stays private and your progress is tied to your account on this device.</p>
    <form id="gate-email-form" class="score-form"><label>Email address <input class="field" id="gate-email" type="email" autocomplete="email" required></label><button class="cta" type="submit">Send code</button></form>
    <form id="gate-code-form" class="score-form" hidden><label>Code from email <input class="field" id="gate-code" type="text" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6,10}" required></label><button class="cta" type="submit">Verify code</button><button class="ghost" type="button" id="gate-back">Use another email</button></form>
    <p id="gate-message" class="muted" role="status" aria-live="polite"></p></div>`;
}

function wireSignIn(root) {
  const emailForm = root.querySelector('#gate-email-form'), codeForm = root.querySelector('#gate-code-form');
  if (!emailForm) return;
  const message = root.querySelector('#gate-message'), say = t => {if (message) message.textContent = t};
  let email = '';
  emailForm.addEventListener('submit', async e => {
    e.preventDefault(); email = root.querySelector('#gate-email').value.trim();
    const button = emailForm.querySelector('button'); button.disabled = true; say('Sending code…');
    try {
      const sb = await scoreClient();
      const {error} = await sb.auth.signInWithOtp({email, options:{shouldCreateUser:true}});
      if (error) {say(error.message || 'Could not send the code.'); return}
      emailForm.hidden = true; codeForm.hidden = false; say(`A code is on its way to ${email}.`); root.querySelector('#gate-code').focus();
    } catch {say('Sign-in service unavailable. Please try again later.')}
    finally {button.disabled = false}
  });
  codeForm.addEventListener('submit', async e => {
    e.preventDefault(); const token = root.querySelector('#gate-code').value.replace(/\D/g, '');
    const button = codeForm.querySelector('button[type=submit]'); button.disabled = true; say('Verifying code…');
    try {
      const sb = await scoreClient();
      const {error} = await sb.auth.verifyOtp({email, token, type:'email'});
      if (error) {say('That code did not work. Check the email and try again.'); return}
      say('Signed in.');
    } catch {say('Sign-in service unavailable. Please try again later.')}
    finally {button.disabled = false}
  });
  root.querySelector('#gate-back').addEventListener('click', () => {codeForm.hidden = true; emailForm.hidden = false; say('')});
}

async function qaSignOut() {
  try {const sb = await scoreClient(); await sb.auth.signOut()} catch {}
  if (qaAuth.user) {qaAuth.user = null; qaAuth.listeners.forEach(fn => fn(null))}
}

function renderScoreboard(progress, sections) {
  const root = document.getElementById('leaderboard');
  if (!root) return;
  const maxima = {odds:30,logic:30,likelihood:20,intervals:15,books:20,zap:60};
  const complete = sections.every(s => progress.sections[s.id]?.finished);
  const points = Object.fromEntries(sections.map(s => [s.id, s.id === 'zap'
    ? Math.min(60, Math.max(0, Number(progress.sections[s.id]?.gameScore) || 0))
    : Math.min(maxima[s.id], Math.max(0, Math.floor(4 * (Number(progress.sections[s.id]?.points) || 0)) / 4))]));
  const total = Object.values(points).reduce((a,b) => a+b, 0);
  const pct = Math.round(total / 175 * 100);
  root.innerHTML = `<h2>Practice leaderboard</h2>
    <p class="muted">A public board for completed attempts. Scores are practice results from the browser and are not proctored.</p>
    ${complete && qaUser() ? `<div class="overall-score"><span>Your complete score</span><strong>${total.toFixed(2).replace(/\.00$/, '')} / 175</strong><span>${pct}%</span></div>
      <div class="post-panel"><h3>Post your score</h3><p>Choose a public name. Your email will not appear on the board. One score per account.</p>
      <form id="score-name-form" class="score-form"><label>Public name <input class="field" id="score-name" maxlength="24" required></label><button class="cta" type="submit">Post score</button></form>
      <p id="score-message" class="muted" role="status" aria-live="polite"></p></div>`
      : `<p class="muted">Finish all six sections to post your total score.</p>`}
    <div class="table-wrap"><table class="book score-table"><thead><tr><th>Rank</th><th>Name</th><th>Score</th><th>Date</th></tr></thead><tbody id="score-rows"><tr><td colspan="4">Loading scores…</td></tr></tbody></table></div>
    <p class="muted" id="score-count"></p>`;
  const message = root.querySelector('#score-message');
  const say = (text) => {if (message) message.textContent = text};
  scoreClient().then(async sb => {
    async function board() {
      const {data,error} = await sb.rpc('oa_leaderboard');
      const rows = root.querySelector('#score-rows');
      if (!rows) return;
      rows.replaceChildren();
      if (error) {rows.insertRow().insertCell().textContent = 'Leaderboard unavailable. Please try again later.'; return}
      const entries = data?.entries || [];
      if (!entries.length) {const row=rows.insertRow();const cell=row.insertCell();cell.colSpan=4;cell.textContent='No scores posted yet.'}
      entries.forEach((item,i) => {
        const row=rows.insertRow();
        [String(i+1),item.name,`${Number(item.points).toFixed(2).replace(/\.00$/, '')} / 175`,new Date(item.submitted_at).toLocaleDateString()].forEach(value => row.insertCell().textContent=value);
      });
      root.querySelector('#score-count').textContent = `${data?.total || 0} completed ${data?.total === 1 ? 'attempt' : 'attempts'}`;
    }
    await board();
    const nameForm=root.querySelector('#score-name-form');
    if (!nameForm || !root.isConnected) return;
    nameForm.addEventListener('submit', async e => {
      e.preventDefault();const name=root.querySelector('#score-name').value.trim();
      if (!/^[\p{L}\p{N} ._'-]{1,24}$/u.test(name)) {say('Use 1–24 letters, numbers, spaces, periods, apostrophes, underscores or hyphens.');return}
      const button=nameForm.querySelector('button');button.disabled=true;say('Posting your score…');
      const {error}=await sb.rpc('oa_submit_score',{p_name:name,p_sections:points});
      if(error){button.disabled=false;say(error.message || 'Could not post the score.');return}
      nameForm.hidden=true;say('Your score is on the leaderboard.');await board();
    });
  }).catch(() => {
    const rows=root.querySelector('#score-rows');
    if(rows)rows.innerHTML='<tr><td colspan="4">Leaderboard unavailable. Please try again later.</td></tr>';
    say('Score service unavailable. Please try again later.');
  });
}
