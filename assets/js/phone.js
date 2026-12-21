// Numéros de téléphone : pays + numéro, toujours ramenés à la même forme (+2250707638201).
window.AK = window.AK || {};
(function (AK) {
  const esc = AK.ui.esc;
  // code du pays, nom, indicatif, 1 si le premier 0 disparaît à l'international, longueur exacte si connue
  const C = `CI|Côte d’Ivoire|225||10
CA|Canada|1||10
US|États-Unis|1||10
FR|France|33|1|9
BE|Belgique|32|1
CH|Suisse|41|1|9
DE|Allemagne|49|1
GB|Royaume-Uni|44|1|10
IT|Italie|39
ES|Espagne|34||9
PT|Portugal|351||9
NL|Pays-Bas|31|1|9
LU|Luxembourg|352
TR|Turquie|90|1|10
SN|Sénégal|221||9
ML|Mali|223||8
BF|Burkina Faso|226||8
NE|Niger|227||8
TG|Togo|228||8
BJ|Bénin|229||10
GN|Guinée|224||9
GH|Ghana|233|1|9
LR|Liberia|231|1
SL|Sierra Leone|232|1
NG|Nigeria|234|1|10
CM|Cameroun|237||9
GA|Gabon|241|1
CG|Congo|242||9
CD|RD Congo|243|1|9
CF|Centrafrique|236||8
TD|Tchad|235||8
MR|Mauritanie|222||8
MA|Maroc|212|1|9
DZ|Algérie|213|1|9
TN|Tunisie|216||8
EG|Égypte|20|1
ZA|Afrique du Sud|27|1|9
KE|Kenya|254|1|9
RW|Rwanda|250|1|9
ET|Éthiopie|251|1|9
MG|Madagascar|261|1|9
AE|Émirats arabes unis|971|1|9
QA|Qatar|974||8
SA|Arabie saoudite|966|1|9
KW|Koweït|965||8
LB|Liban|961|1
CN|Chine|86|1|11
IN|Inde|91|1|10
JP|Japon|81|1
AU|Australie|61|1|9
NZ|Nouvelle-Zélande|64|1
BR|Brésil|55|1
HT|Haïti|509||8
GP|Guadeloupe|590|1|9
MQ|Martinique|596|1|9
RE|La Réunion|262|1|9
GF|Guyane|594|1|9`.split('\n').map(l => { const [iso, name, dial, trunk, len] = l.split('|'); return { iso, name, dial, trunk: trunk === '1', len: +len || 0 }; });
  const by = iso => C.find(c => c.iso === iso) || C[0];
  const LAST = 'gtt-pays';
  const last = () => { try { return by(localStorage.getItem(LAST)).iso; } catch { return 'CI'; } };
  // "+225 07..." -> { iso, local }
  const split = v => {
    const d = String(v || '').trim().replace(/^00/, '+').replace(/[^\d+]/g, '');
    if (!d.startsWith('+')) return { iso: last(), local: d };
    const c = C.filter(x => d.slice(1).startsWith(x.dial)).sort((a, b) => b.dial.length - a.dial.length)[0];
    return c ? { iso: c.dial === '1' && last() === 'US' ? 'US' : c.iso, local: d.slice(1 + c.dial.length) } : { iso: last(), local: d };
  };
  function join(iso, value) {
    const c = by(iso); let d = String(value || '').trim().replace(/[^\d+]/g, '');
    if (d.startsWith('00' + c.dial) && d.length > (c.len || 0)) d = '+' + d.slice(2);
    if (d.startsWith('+')) { if (!d.startsWith('+' + c.dial)) throw Error('Ce numéro ne correspond pas au pays choisi.'); d = d.slice(1 + c.dial.length); }
    d = d.replace(/\D/g, '');
    if (c.len && d.length === c.len + c.dial.length && d.startsWith(c.dial)) d = d.slice(c.dial.length);
    if (c.trunk) d = d.replace(/^0/, '');
    if (c.len ? d.length !== c.len : d.length < 6 || d.length > 13) throw Error(c.len ? `Pour ${c.name}, le numéro compte ${c.len + (c.trunk ? 1 : 0)} chiffres${c.trunk ? ', avec le 0 du début' : ''}.` : 'Vérifiez le numéro de téléphone.');
    try { localStorage.setItem(LAST, c.iso); } catch {}
    return '+' + c.dial + d;
  }
  const field = (id, value, label = 'Numéro de téléphone', auto = 'tel-national') => {
    const p = split(value);
    return `<div class="tel"><div><label for="${id}C">Pays</label><select id="${id}C" name="tel_iso" autocomplete="off">${C.map(c => `<option value="${c.iso}" ${c.iso === p.iso ? 'selected' : ''}>${esc(c.name)} +${c.dial}</option>`).join('')}</select></div><div><label for="${id}">${label}</label><input id="${id}" name="tel_num" type="tel" inputmode="tel" required autocomplete="${auto}" placeholder="${p.iso === 'CI' ? '07 00 00 00 00' : ''}" value="${esc(p.local)}"></div></div>`;
  };
  const read = d => { const t = join(d.tel_iso, d.tel_num); delete d.tel_iso; delete d.tel_num; return t; };
  const show = v => { const s = String(v || ''); if (!/^\+\d{8,15}$/.test(s)) return s; const p = split(s), dial = by(p.iso).dial; return `+${dial} ${p.iso === 'CI' || p.iso === 'BJ' ? p.local.replace(/(\d\d)(?=\d)/g, '$1 ') : p.local.replace(/(\d{3})(?=\d{2})/g, '$1 ')}`; };
  AK.tel = { field, read, join, show, split };
})(window.AK);
