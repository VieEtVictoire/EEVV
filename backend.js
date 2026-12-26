// Liaison du site avec Supabase (la clé « publishable » peut être publique).
const sb = supabase.createClient('https://vxoqmhzmkmidxyecohxm.supabase.co', 'sb_publishable_1I44t4HH4to16zoC2A_a2A_7dYC0sUk');
const BLOB = id => sb.storage.from('medias').getPublicUrl(id).data.publicUrl;
(() => {
  const listeners = {};
  const check = r => { if (r.error) throw r.error; return r.data; };
  async function refresh(table) {
    const l = listeners[table]; if (!l) return;
    const r = await sb.from(table).select('*');
    if (r.error) return l.fail && l.fail(r.error);
    l.ok({ docs: r.data.map(row => ({ id: row.id, data: () => row })) });
  }
  const db = {
    collection: table => ({ onSnapshot(ok, fail) { listeners[table] = { ok, fail }; refresh(table); } }),
    doc(path) {
      const [table, id] = path.split('/');
      return {
        async set(v) { check(await sb.from(table).upsert({ id, ...v })); refresh(table); },
        async delete() { check(await sb.from(table).delete().eq('id', id)); refresh(table); }
      };
    }
  };
  const assets = {
    async upload(file) {
      const name = Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.' + file.name.split('.').pop();
      check(await sb.storage.from('medias').upload(name, file, { contentType: file.type }));
      return { id: name };
    }
  };
  window.claude = { use: async n => ({ db, assets })[n] };
  setInterval(() => Object.keys(listeners).forEach(refresh), 60000);

  async function connexion() {
    if (!['#admin', '#media'].includes(location.hash) || document.getElementById('login')) return;
    if ((await sb.auth.getSession()).data.session) return;
    const box = document.createElement('div');
    box.id = 'login';
    box.innerHTML = '<form><h2>Connexion</h2><input type="email" placeholder="E-mail" aria-label="E-mail" required><input type="password" placeholder="Mot de passe" aria-label="Mot de passe" required><button>Se connecter</button><a href="#accueil">Annuler</a><p role="status"></p></form>';
    document.body.append(box);
    box.querySelector('a').onclick = () => box.remove();
    box.querySelector('form').onsubmit = async e => {
      e.preventDefault();
      const [email, password] = [...box.querySelectorAll('input')].map(i => i.value);
      const r = await sb.auth.signInWithPassword({ email, password });
      if (r.error) box.querySelector('p').textContent = 'E-mail ou mot de passe incorrect.';
      else location.reload();
    };
  }
  addEventListener('hashchange', connexion);
  addEventListener('DOMContentLoaded', connexion);
  // « Quitter » déconnecte aussi (utile sur un téléphone partagé).
  document.addEventListener('click', async e => {
    if (!e.target.closest('.admin-bar a')) return;
    e.preventDefault();
    await sb.auth.signOut({ scope: 'local' });
    location.hash = '#accueil';
  });
})();
