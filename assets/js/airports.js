// Villes proposées dans la recherche : [code IATA, ville, pays]. Ajoutez-en librement.
window.AK = window.AK || {};
AK.norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
AK.AIRPORTS = `ABJ|Abidjan|Côte d’Ivoire
YUL|Montréal|Canada
YYZ|Toronto|Canada
YOW|Ottawa|Canada
YQB|Québec|Canada
YVR|Vancouver|Canada
YYC|Calgary|Canada
YEG|Edmonton|Canada
YWG|Winnipeg|Canada
YHZ|Halifax|Canada
YQM|Moncton|Canada
YQR|Regina|Canada
YXE|Saskatoon|Canada
YYT|Saint-Jean, Terre-Neuve|Canada
BYK|Bouaké|Côte d’Ivoire
HGO|Korhogo|Côte d’Ivoire
SPY|San-Pédro|Côte d’Ivoire
MJC|Man|Côte d’Ivoire
OGO|Odienné|Côte d’Ivoire
CDG|Paris Charles-de-Gaulle|France
ORY|Paris Orly|France
LYS|Lyon|France
MRS|Marseille|France
NCE|Nice|France
TLS|Toulouse|France
BOD|Bordeaux|France
NTE|Nantes|France
BRU|Bruxelles|Belgique
GVA|Genève|Suisse
ZRH|Zurich|Suisse
LHR|Londres Heathrow|Royaume-Uni
FRA|Francfort|Allemagne
MUC|Munich|Allemagne
AMS|Amsterdam|Pays-Bas
MAD|Madrid|Espagne
BCN|Barcelone|Espagne
LIS|Lisbonne|Portugal
FCO|Rome|Italie
MXP|Milan|Italie
IST|Istanbul|Turquie
CMN|Casablanca|Maroc
RAK|Marrakech|Maroc
TUN|Tunis|Tunisie
ALG|Alger|Algérie
CAI|Le Caire|Égypte
DSS|Dakar|Sénégal
BKO|Bamako|Mali
OUA|Ouagadougou|Burkina Faso
NIM|Niamey|Niger
CKY|Conakry|Guinée
ACC|Accra|Ghana
LFW|Lomé|Togo
COO|Cotonou|Bénin
LOS|Lagos|Nigeria
ABV|Abuja|Nigeria
DLA|Douala|Cameroun
NSI|Yaoundé|Cameroun
LBV|Libreville|Gabon
FIH|Kinshasa|RD Congo
BZV|Brazzaville|Congo
NDJ|N’Djaména|Tchad
ADD|Addis-Abeba|Éthiopie
NBO|Nairobi|Kenya
KGL|Kigali|Rwanda
JNB|Johannesburg|Afrique du Sud
TNR|Antananarivo|Madagascar
RUN|Saint-Denis|La Réunion
JFK|New York JFK|États-Unis
EWR|Newark|États-Unis
IAD|Washington|États-Unis
BOS|Boston|États-Unis
ORD|Chicago|États-Unis
ATL|Atlanta|États-Unis
MIA|Miami|États-Unis
FLL|Fort Lauderdale|États-Unis
MCO|Orlando|États-Unis
IAH|Houston|États-Unis
LAX|Los Angeles|États-Unis
CUN|Cancún|Mexique
PUJ|Punta Cana|République dominicaine
VRA|Varadero|Cuba
PAP|Port-au-Prince|Haïti
PTP|Pointe-à-Pitre|Guadeloupe
FDF|Fort-de-France|Martinique
GRU|São Paulo|Brésil
DXB|Dubaï|Émirats arabes unis
DOH|Doha|Qatar
JED|Djeddah|Arabie saoudite
MED|Médine|Arabie saoudite
BEY|Beyrouth|Liban
DEL|Delhi|Inde
CAN|Canton|Chine
PEK|Pékin|Chine
HKG|Hong Kong|Chine
BKK|Bangkok|Thaïlande
BER|Berlin|Allemagne
VIE|Vienne|Autriche
ATH|Athènes|Grèce
DUB|Dublin|Irlande
CPH|Copenhague|Danemark
ARN|Stockholm|Suède
PRG|Prague|Tchéquie
WAW|Varsovie|Pologne
NKC|Nouakchott|Mauritanie
BJL|Banjul|Gambie
FNA|Freetown|Sierra Leone
ROB|Monrovia|Liberia
OXB|Bissau|Guinée-Bissau
RAI|Praia|Cap-Vert
CPT|Le Cap|Afrique du Sud
LAD|Luanda|Angola
LUN|Lusaka|Zambie
HRE|Harare|Zimbabwe
ZNZ|Zanzibar|Tanzanie
MRU|Maurice|Maurice
GIG|Rio de Janeiro|Brésil
EZE|Buenos Aires|Argentine
SCL|Santiago|Chili
LIM|Lima|Pérou
BOG|Bogota|Colombie
MEX|Mexico|Mexique
AUH|Abu Dhabi|Émirats arabes unis
RUH|Riyad|Arabie saoudite
KWI|Koweït|Koweït
MCT|Mascate|Oman
AMM|Amman|Jordanie
SYD|Sydney|Australie
MEL|Melbourne|Australie
BNE|Brisbane|Australie
PER|Perth|Australie
AKL|Auckland|Nouvelle-Zélande
CHC|Christchurch|Nouvelle-Zélande
NOU|Nouméa|Nouvelle-Calédonie
PPT|Papeete|Polynésie française
NAN|Nadi|Fidji
BOM|Mumbai|Inde
PVG|Shanghai|Chine
HND|Tokyo|Japon
ICN|Séoul|Corée du Sud
SIN|Singapour|Singapour
KUL|Kuala Lumpur|Malaisie
CGK|Jakarta|Indonésie
MNL|Manille|Philippines`.split('\n').map(l => l.split('|'));
// Destinations présentées sur l'accueil
AK.REGIONS = { afrique: 'Afrique', europe: 'Europe', orient: 'Moyen-Orient', oceanie: 'Océanie', amerique: 'Amérique', asie: 'Asie' };
(() => {
  const R = { europe: 'France,Belgique,Suisse,Royaume-Uni,Allemagne,Pays-Bas,Espagne,Portugal,Italie,Turquie,Autriche,Grèce,Irlande,Danemark,Suède,Tchéquie,Pologne', orient: 'Émirats arabes unis,Qatar,Arabie saoudite,Liban,Koweït,Oman,Jordanie', oceanie: 'Australie,Nouvelle-Zélande,Nouvelle-Calédonie,Polynésie française,Fidji', amerique: 'Canada,États-Unis,Mexique,République dominicaine,Cuba,Haïti,Guadeloupe,Martinique,Brésil,Argentine,Chili,Pérou,Colombie', asie: 'Inde,Chine,Thaïlande,Japon,Corée du Sud,Singapour,Malaisie,Indonésie,Philippines' }, by = {};
  for (const k in R) R[k].split(',').forEach(c => by[c] = k);
  AK.region = a => by[a[2]] || 'afrique';
})();
