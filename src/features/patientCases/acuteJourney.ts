import type {PatientCase, Step} from './caseEngine';
import {acuteSources as refs} from './acuteSources';

// These edits apply after the subject, visual and rhythm passes. Match on stable
// IDs, never a shuffled position. Existing editions still use monthlyCase.
type Reading = Record<string, string>;
type Edit = {
  update?: string;
  isNew?: Step;
  vitalsUpdate?: Reading;
  prompt?: string;
  explanation?: string;
  text?: Record<string, string>;
  imageKey?:string;
  accepted?:string[];
};
type Edits = Record<string, Edit>;
type Episode = {
  title: string;
  dispatch?: string;
  intro: string;
  history: string;
  takeaway: string;
  sources: (keyof typeof refs)[];
  edits?: Edits;
  vitals?: Reading;
  pending?: string;
  visual?: string;
};
type Review = {change:string; edits?:Edits};
const info = (update:string, vitalsUpdate?:Reading):Edit =>
  vitalsUpdate ? {update, vitalsUpdate} : {update};
const ask = (prompt:string, explanation?:string):Edit =>
  explanation ? {prompt, explanation} : {prompt};
const words = (text:Record<string,string>):Edit => ({text});
const review = (change:string, edits?:Edits):Review => ({change,edits});
// Authored replacement exercises use new option keys. No change to score weight.
function choose(prompt:string, options:string[], correct:number|number[], explanation:string):Edit {
  const base = {id:'', prompt, explanation, options:options.map((text,i)=>({text, id:String(i)}))};
  return {isNew: typeof correct==='number'
    ? {...base,kind:'choice',correct:String(correct)}
    : {...base,kind:'clues',correct:correct.map(String)}};
}
function sequence(prompt:string, options:string[], correct:number[], explanation:string):Edit {
  return {isNew:{id:'',kind:'order',prompt,explanation,options:options.map((text,i)=>({text,id:String(i)})),correct:correct.map(String)}};
}

const controlled = 'Din makker kontrollerer forbindingen. Der siver ikke længere blod igennem.';
const treated = 'Holdet behandler det lave blodsukker efter lokal instruks. Ved næste kontrol er hun mere vågen.';
const history = 'Ægtefællen fortæller, at hun tog sin måltidsinsulin, men ikke fik spist.';
const voice = 'Nu bliver hendes stemme hæs. Hun har svært ved at få ordene frem.';
const inhaler = 'Holdet giver inhalationsmedicin med en beta-2-agonist efter lokal instruks.';
const drugCheck = 'I gennemgår hans medicin og vurderer, om han tåler nitroglycerin.';
const nitro = 'Efter kontrol af blodtryk og kontraindikationer giver holdet nitroglycerin efter lokal instruks.';
const relief = 'Få minutter senere angiver han smerterne til tre ud af ti.';
const dizzy = 'Ved næste kontrol bliver han bleg og svimmel.';
const urine = 'Datteren fortæller, at der næsten ikke er kommet urin siden i morges.';
const gas = 'Som regneeksempel får du en arteriel blodgas med pH 7,19, bikarbonat 8 millimol pr. liter og et kuldioxidtryk på 2,9 kilopascal.';
const onset = 'Ægtefællen talte med ham klokken otte. Da var både tale og bevægelser som vanligt. Ti minutter senere var talen ændret.';

const episodes:Record<string,Episode> = {
  'trauma-01':{
    title:'Ved foden af stigen',
    dispatch:'Byggeplads. En mand er faldet ned fra en stige og bløder fra benet. En kollega møder jer ved porten.',
    intro:'Den 34-årige ligger vågen på betonen. Han er bleg og klam. En kollega holder en blodig klud mod hans lår.',
    history:'Din makker overtager det direkte tryk på såret. Manden svarer relevant, men trækker vejret hurtigt.',
    takeaway:'Få kontrol over blødningen med det samme. Følg bevidsthed, hud, puls og blodtryk. En pæn iltmætning fortæller ikke, hvor meget blod der når ud i vævene.',
    sources:['trauma','baro'],
    edits:{'followup-1':info(controlled),'followup-2':info('Han svarer stadig relevant, men huden er fortsat kold og klam.')},
  },
  'glucose-01':{
    title:'Ved morgenbordet',
    dispatch:'En kvinde på 58 år er pludselig blevet forvirret. Hun er vågen og trækker vejret.',
    intro:'Kvinden sidder ved morgenbordet. Sveden løber ned over panden. Hun ser på dig, men svarer usammenhængende.',
    history:'På bordet ligger en insulinpen. Morgenmaden står urørt.',
    takeaway:'Kontrollér både blodsukker og neurologisk status igen. Ved fortsatte udfald skal du reagere akut på mulig apopleksi. Hold også øje med, om blodsukkeret falder igen.',
    sources:['insulin','stroke'],
  },
  'allergy-01':{
    title:'En frokost bliver afbrudt',
    dispatch:'Restaurant. En ung kvinde har pludselig fået svært ved at trække vejret under frokosten.',
    intro:'En 26-årig kvinde sidder ved et bord. Hendes læber er hævede. Du kan høre en pibende lyd, når hun ånder ud.',
    history:'Hun klør sig på armene og siger, at hun er ved at besvime. Symptomerne begyndte kort efter de første mundfulde.',
    takeaway:'Ved mistanke om anafylaksi med påvirket luftvej, vejrtrækning eller kredsløb haster det. Intramuskulær adrenalin er førstevalg. Følg lokal instruks og revurdér også stemmen, selv når blodtrykket stiger.',
    sources:['allergy'],
    edits:{'flow-response':info('Holdet har givet adrenalin i musklen efter lokal instruks. Efter nogle minutter føler hun sig mindre svimmel.')},
  },
  'resp-01':{
    title:'Pause på trappen',
    dispatch:'En mand på 43 år har åndenød. Han sidder på trappen mellem første og anden sal.',
    intro:'Han sidder foroverbøjet med hænderne på knæene. Han får kun få ord frem ad gangen og bruger halsmusklerne, når han trækker vejret.',
    history:'Han fortæller, at han har astma. Udåndingen er lang, og du hører pibelyde på begge sider.',
    takeaway:'Sammenhold talefunktion, respirationsarbejde, luftskifte og bevidsthed. Færre pibelyde kan skyldes faldende luftskifte. En udtrættet patient kræver akut hjælp.',
    sources:['asthma','gas'],
    edits:{'flow-beta':info(inhaler),'flow-med':info(inhaler)},
  },
  'cardiac-01':{
    title:'På vej til bussen',
    dispatch:'En mand har ondt i brystet. Han er ved busstoppestedet over for stationen og kan selv tale med jer.',
    intro:'Den 61-årige sidder på bænken med hånden midt på brystet. Han beskriver en trykkende smerte.',
    history:'Det begyndte, da han skyndte sig efter bussen. Han har siddet stille i ti minutter og angiver stadig smerterne til syv ud af ti.',
    takeaway:'Vedvarende trykken i brystet kræver akut vurdering. Lindring efter nitroglycerin afgør ikke årsagen. Sammenhold smerteforløb, EKG og kredsløb, især hvis patienten bliver svimmel.',
    sources:['aks','nitro'],
    pending:'Kontrollér kompetence og kontraindikationer for nitroglycerin i den lokale instruks. Der angives ingen dosering eller behandlingsgrænse.',
    edits:{
      'flow-check':info(drugCheck),'flow-risk':info(drugCheck),
      'flow-effect':info(nitro),'flow-mechanism':info(nitro),'flow-balance':info(nitro),
      'flow-why':info(relief),'flow-reassess':info(relief),'flow-perfusion':info(relief),
      'flow-repeat':info(dizzy),'flow-hypotension':info(dizzy),'flow-handover':info(dizzy),
    },
  },
  'infection-01':{
    title:'Et sår på underarmen',
    dispatch:'En voksen med feber og tiltagende smerter i armen er blevet dårlig derhjemme.',
    intro:'En 39-årig viser dig en rød og hævet underarm. Midt i det røde område ser du et lille sår.',
    history:'Såret kom i går. I dag er huden varm og øm, og rødmen har bredt sig op mod albuen.',
    takeaway:'Varme, rødme og hævelse siger ikke, hvilken mikrobe der er tale om. Hurtig spredning, kulderystelser eller påvirket almentilstand bør få dig til at vurdere hele patienten igen.',
    sources:['skin','sepsis'],
  },
  'sepsis-01':{
    title:'Ikke som i går',
    dispatch:'Datter ringer om sin 76-årige far. Han virker forvirret og kan ikke selv komme ud af sengen.',
    intro:'Han ligger under dynen, ryster og svarer forkert på, hvor han er. Datteren fortæller, at han normalt klarer sig selv.',
    history:'Han har haft svie ved vandladning og kulderystelser siden i går. Hænderne føles varme.',
    takeaway:'Ny konfusion og lavt blodtryk ved mistanke om infektion er faresignaler. Varm hud udelukker ikke svigtende perfusion. Reagér på mulig sepsis og overlevér udviklingen hurtigt.',
    sources:['sepsis'],
  },
  'dka-01':{
    title:'Mavesmerter og hurtig vejrtrækning',
    dispatch:'En 22-årig har mavesmerter og kvalme. En ven er bekymret over vejrtrækningen.',
    intro:'Patienten ligger på sofaen. Hvert åndedrag er dybt, og det næste følger hurtigt efter. Patienten beder om vand.',
    history:'Patienten har type 1-diabetes og har været usædvanligt tørstig. Du finder tørre slimhinder.',
    takeaway:'Hurtige, dybe åndedrag kan kompensere for en metabolisk acidose. Ved mistanke om ketoacidose kræves akut vurdering. Bedøm ketoner og syre-base-status sammen med blodsukkeret.',
    sources:['dka','gas'],
    edits:{
      'followup-1':info('Patienten fortæller, at flere insulindoser er sprunget over på grund af kvalmen.'),
      gas:info(gas),diuresis:info('Vennen fortæller, at patienten har været oppe at tisse flere gange i nat.'),
    },
  },
  'neuro-01':{
    title:'En tabt kaffekop',
    dispatch:'En 69-årig mand har tabt sin kaffekop og taler anderledes. Hans ægtefælle er hos ham.',
    intro:'Han sidder i køkkenet. Han prøver at svare, men kan ikke finde ordene. Højre arm ligger slapt på bordet.',
    history:'Du beder ham løfte begge arme. Kun venstre arm bliver oppe. Han kan ikke finde ordet for koppen.',
    takeaway:'Notér hvornår patienten sidst var som vanligt, og hvornår symptomerne blev opdaget. Meld nye udfald straks. Den kliniske undersøgelse kan ikke skelne sikkert mellem blodprop og blødning.',
    sources:['stroke'],
    edits:{'followup-1':info(onset),'followup-2':info('På vej til hospitalet kan han ikke længere få et eneste ord frem.')},
  },
  'renal-01':{
    title:'Tre dage med diarré',
    dispatch:'En 55-årig kvinde er blevet meget svag efter flere dage med diarré.',
    intro:'Patienten sidder foroverbøjet på sengekanten med et næsten fuldt glas vand i hånden. Læberne er tørre.',
    history:'Der har været vandige afføringer i tre dage. Patienten har næsten ikke drukket og fortæller, at der kun kommer lidt mørk urin.',
    takeaway:'Sparsom urin, takykardi og svimmelhed efter diarré kan skyldes væsketab og nedsat nyreperfusion. Blodprøver er nødvendige for at afgøre, om der også er en elektrolytforstyrrelse.',
    sources:['kidney'],
  },
  'pharm-01':{
    title:'Skade på værkstedet', dispatch:'En mand har fået benet i klemme på et værksted. Han er fri nu og har stærke smerter.',
    intro:'Den 41-årige sidder på gulvet og støtter sit underben med begge hænder. Han svarer uden tøven.',
    history:'Han vurderer smerterne til otte ud af ti. I drøfter smertelindring med et opioid.',
    takeaway:'Følg både smerte, vågenhed og vejrtrækning. Øget søvnighed efter et opioid skal få dig til straks at kontrollere luftvej og ventilation. Regneøvelsen er ingen ordination.',
    sources:['opioid','drug'],
  },
  'immune-01':{
    title:'Det klør overalt',dispatch:'En 33-årig ringer om et udslæt, der breder sig hurtigt.',
    intro:'Patienten åbner selv døren. På hals og underarme ser du hævede, røde plamager. Stemmen lyder normal.',
    history:'Kløen begyndte kort efter en tablet. Patienten taler i hele sætninger og er hverken svimmel eller forpustet.',
    takeaway:'Et isoleret udslæt kan udvikle sig. Ny hæshed eller svimmelhed efter mulig eksponering kræver akut vurdering for anafylaksi, også når patienten tidligere har tålt medicinen.',
    sources:['allergy'],
  },
  'resp-02':{
    title:'Svær at holde vågen',dispatch:'En 72-årig med åndenød bliver mere og mere døsig.',
    intro:'Patienten sidder i en lænestol og åbner øjnene, når du taler højt. Vejrtrækningen er langsom og anstrengt.',
    history:'Ægtefællen fortæller, at patienten har KOL, men plejer at være helt vågen og selv kunne føre en samtale.',
    takeaway:'Se på vejrtrækningens dybde og hyppighed. Tiltagende sløvhed og lav ventilation er akut bekymrende. Iltmætningen alene kan ikke afsløre ophobning af kuldioxid.',
    sources:['copd','gas','abc'],
  },
  'peds-01':{
    title:'En stille eftermiddag',dispatch:'Treårigt barn med feber og hoste. Forældrene synes, at barnet trækker vejret hurtigere end normalt.',
    intro:'Barnet sidder på fars skød. Du kan se, at huden trækkes ind mellem ribbenene ved hvert åndedrag.',
    history:'Barnet plejer at lege efter middagsluren, men vil i dag helst sidde stille. Vejrtrækningen tælles, mens barnet er i ro.',
    takeaway:'Vurdér barnet i ro og sammenlign med dets normale adfærd. Bliver det mere stille, skal du igen se efter kontakt, luftskifte og tegn på udtrætning.',
    sources:['child'],
  },
  'obst-01':{
    title:'Svimmel på sofaen',dispatch:'En højgravid kvinde er tæt på at besvime derhjemme.',
    intro:'Hun ligger på ryggen på sofaen. Hun er bleg og fortæller, at det sortner for øjnene.',
    history:'Hun er i uge 36. Svimmelheden kom, kort efter at hun lagde sig på ryggen.',
    takeaway:'Livmoderen kan trykke på de store kar i rygleje. Følg symptomer og kredsløb efter en stillingsændring. Spørg fortsat til blandt andet smerter og blødning.',
    sources:['pregnant'],
  },
  'toxic-01':{
    title:'To syge i samme hus',dispatch:'To personer har hovedpine og kvalme. De står nu uden for huset.',
    intro:'I møder dem i sikker afstand fra huset. Begge kan gå, men den ene må sætte sig på grund af svimmelhed.',
    history:'Symptomerne kom, mens en gasvarmer var i brug i det lukkede rum. Målingerne er fra den person, der måtte sætte sig.',
    takeaway:'Flere syge i samme rum bør få dig til at tænke på fælles eksponering og egen sikkerhed. Bliv uden for fareområdet. Almindelig pulsoximetri kan overse kulilteforgiftning.',
    sources:['co'],
  },
  'cardiac-02':{
    title:'En nat i lænestolen',dispatch:'En 73-årig mand er vågnet med svær åndenød og kan næsten ikke tale.',
    intro:'Patienten sidder op i en lænestol, er koldsvedende og kæmper for at få luft.',
    history:'Patienten har tidligere haft en blodprop i hjertet. Du hører krepitation på begge sider af brystkassen.',
    takeaway:'Svær hypoksi og udtalt respirationsarbejde kræver hurtig handling. Ved svigt af venstre hjertekammer kan højt tryk i lungekredsløbet presse væske ud i lungevævet.',
    sources:['heart','abc'],
  },
  'hygiene-01':{
    title:'Travl morgen på botilbuddet',dispatch:'En beboer er svimmel efter opkast og diarré. Flere på samme afdeling er syge.',
    intro:'En medarbejder viser jer hen til en beboer, der sidder i en stol ved siden af toilettet. I vurderer smitterisikoen før direkte kontakt.',
    history:'Tre andre har kastet op siden i går. Beboerne deler toilet og spiser i den samme stue.',
    takeaway:'Giv tidligt besked om flere syge. Ved mistanke om norovirus er håndsprit alene utilstrækkeligt. Følg den aktuelle instruks for håndvask, desinfektion og håndtering af forurenet udstyr.',
    sources:['safety','noro'],
  },
  'endo-02':{
    title:'Medicinen kommer op igen',dispatch:'En 47-årig har kastet op hele natten og er nu for svag til at stå.',
    intro:'En vågen, udmattet kvinde ligger på sofaen med en skål ved siden af sig. Hun bliver svimmel, når hun sætter sig op.',
    history:'Hun viser sit akutkort. Hun har Addisons sygdom og tager hydrocortison hver dag.',
    takeaway:'Ved kendt binyrebarkinsufficiens kan opkast gøre tabletbehandlingen usikker. Svaghed og lavt blodtryk giver mistanke om en akut binyrebarkkrise. Reagér hurtigt efter lokal instruks.',
    sources:['adrenal'],
  },
  'trauma-02':{
    title:'Over styret',dispatch:'En cyklist på 29 år er styrtet. Vidner fortæller, at det er blevet svært at få vejret.',
    intro:'Cyklisten støtter sig til en mur og holder om højre side af brystkassen. Højre side bevæger sig mindre end venstre.',
    history:'Styret ramte brystet. Ved auskultation hører du markant mindre luftskifte på højre side.',
    takeaway:'Tiltagende åndenød og kredsløbssvigt efter thoraxtraume giver mistanke om trykpneumothorax. Reagér akut uden at afvente trachealdeviation. Overvej også blødning.',
    sources:['thorax','trauma'],
  },
  'metabolic-01':{
    title:'På fortovet efter ulykken',dispatch:'Et vidne til et trafikuheld har fået svært ved at få vejret. Der er ikke meldt om fysisk skade på vidnet.',
    intro:'En 24-årig sidder på fortovet i sikker afstand fra ulykken. Patienten ryster og trækker vejret hurtigt.',
    history:'Patienten fortæller om svimmelhed og prikken omkring munden og i fingrene.',
    takeaway:'For meget ventilation kan sænke kuldioxidtrykket og give prikken i fingrene. Angst og normal iltmætning udelukker ikke akut sygdom. Undersøg nye brystsmerter straks.',
    sources:['anxiety','gas'],
  },
  'abd-01':{
    title:'En lang morgen',dispatch:'En 24-årig har tiltagende mavesmerter og kvalme.',
    intro:'Patienten ligger helt stille med benene trukket op og peger nederst i højre side af maven.',
    history:'Da smerterne begyndte i morges, sad de omkring navlen. I løbet af dagen er de flyttet mod højre.',
    takeaway:'Smertevandring og smerter ved bevægelse kan pege på irritation af bughinden. Afdæk ledsagesymptomer og følg almentilstanden. Fundene alene fastslår ikke årsagen.',
    sources:['abd'],
  },
  'ortho-01':{
    title:'Et skævt trin',dispatch:'En 42-årig er faldet ved en kantsten og kan ikke støtte på foden.',
    intro:'Patienten sidder på fortovet og holder om anklen. Du ser en tydelig hævelse på ydersiden.',
    history:'Foden vred indad ved faldet. Siden da er smerterne taget til.',
    takeaway:'Undersøg og sammenlign blodforsyning, følesans og bevægelighed på begge fødder. Gentag vurderingen ved ændringer og efter stabilisering. En følbar puls udelukker ikke nerveskade.',
    sources:['ortho','trauma'],
  },
  'pacing-01':{
    title:'Svimmel ved oprejsning',dispatch:'En 79-årig er tæt på at besvime, hver gang han rejser sig.',
    intro:'Han ligger bleg på sengen. Han kan svare dig, men føler sig stadig svimmel. Du mærker en meget langsom puls.',
    history:'På hans EKG ses regelmæssige P-takker. De brede kammerkomplekser kommer langt sjældnere og uden fast relation til P-takkerne.',
    takeaway:'En langsom rytme med hypotension kræver akut hjælp. Ved pacing skal du skelne mellem elektrisk respons og effektiv cirkulation. Sammenhold rytmen med puls, blodtryk og bevidsthed.',
    sources:['block','pacemaker','abc'],
    pending:'Pacing vises som særskilt øvelse. Afklar indikation og kompetence efter gældende regional instruks.',
    visual:'Pacingstrimlen er en separat illustration uden patientens frekvens. Kontrollér synlighed af pacingspikes på mobil.',
  },
  'syncope-01':{
    title:'Kollaps i køen',dispatch:'En 32-årig er faldet om i en butik. Patienten er vågen igen.',
    intro:'Patienten ligger på gulvet ved kassen og svarer klart på dine spørgsmål. En kunde har set hele episoden.',
    history:'Efter lang tid i kø blev patienten varm og utilpas. Det næste, patienten husker, er at ligge på gulvet.',
    takeaway:'Et kort bevidsthedstab med kvalme efter lang tids ståen passer med en refleksudløst synkope. Spørg også til anstrengelse, hjertebanken og hjertesygdom. Normale værdier bagefter forklarer ikke episoden.',
    sources:['syncope'],
  },
  'adrenal-01':{
    title:'Svær at få kontakt med',dispatch:'En 46-årig er blevet forvirret efter gentagne opkastninger. Ægtefællen er hos patienten.',
    intro:'Patienten ligger på gulvet ved badeværelset, svarer langsomt og tager fejl af, hvilken dag det er.',
    history:'Ægtefællen viser et akutkort for Addisons sygdom. Siden i går har patienten kastet op og haft tiltagende svaghed og svimmelhed.',
    takeaway:'Akut sygdom øger behovet for kortisol, mens opkast kan forhindre optagelse af medicin. Genkend mulig binyrebarkkrise tidligt. Reagér akut på det lave blodtryk og følg også blodsukkeret.',
    sources:['adrenal'],
    edits:{'followup-1':info('Ægtefællen fortæller, at patienten kastede op kort efter at have taget sin morgenmedicin.')},
  },
  'tonsil-01':{
    title:'Blod på hovedpuden',dispatch:'En 19-årig er vågnet med frisk blod i munden efter en operation i halsen.',
    intro:'Patienten sidder på sengekanten, spytter blod i en skål og synker hyppigt mellem svarene.',
    history:'Det er seks dage siden, patienten fik fjernet mandlerne. Der var ingen blødning før i nat.',
    takeaway:'Efterblødning i svælget kan true luftvejen og kræver akut vurdering. Noget af blodet kan være sunket. Brug både luftvejsfund og tegn på kredsløbspåvirkning i din overlevering.',
    sources:['tonsil','abc'],
  },
  'spine-01':{
    title:'Fald fra stillads',dispatch:'En 37-årig er faldet fra et stillads. Han er vågen og har ondt i nakken.',
    intro:'Han ligger på ryggen og siger stille, at benene føles tunge. En kollega har sikret arbejdsområdet.',
    history:'Du finder nedsat kraft i begge ben. Hænderne føles varme, og pulsen er langsom.',
    takeaway:'Lav puls og lavt blodtryk efter et fald kan skyldes tab af sympatisk tonus. Led samtidig efter blødning. Beskriv ændringer i kraft og følesans præcist.',
    sources:['spine','trauma'],
  },
  'mening-01':{
    title:'Feber på kollegiet',dispatch:'En 18-årig med hovedpine og feber bliver hurtigt dårligere. En ven ringer fra kollegiet.',
    intro:'Den unge ligger sammenkrøbet på sengen og svarer usammenhængende. Vennen fortæller, at det begyndte i morges.',
    history:'På benene ser du små mørkerøde pletter, der ikke forsvinder, når du trykker på dem.',
    takeaway:'Feber, ændret bevidsthed og hudblødninger giver mistanke om alvorlig infektion, herunder meningokoksygdom. Reagér straks og meld smitterisiko. Få eller ingen hudfund udelukker ikke sygdommen.',
    sources:['mening','sepsis','safety'],
  },
  'aorta-01':{
    title:'Pludselige smerter ved morgenkaffen',dispatch:'En mand på 73 år har pludselig fået stærke smerter i ryg og mave.',
    intro:'Han ligger på sofaen, bleg og klam. Han siger, at han føler, han er ved at besvime.',
    history:'Smerterne kom i løbet af sekunder. Han går til kontrol for en udvidelse af hovedpulsåren i maven.',
    takeaway:'Pludselige mave- eller rygsmerter og lavt blodtryk ved kendt aortaaneurisme kræver hurtig reaktion på mulig ruptur. Et shockindeks kan støtte vurderingen, men skal ikke forsinke den akutte indsats.',
    sources:['aorta'],
  },
  'seizure-01':{
    title:'Rykninger i stuen',dispatch:'En 29-årig har haft kramper. Rykningerne er stoppet, og patienten trækker vejret.',
    intro:'Patienten ligger på siden og åbner øjnene, når du taler. En ven sidder ved siden af.',
    history:'Vennen så rykninger i både arme og ben i omkring et minut. Patienten kan nu sige sit navn.',
    takeaway:'Træthed kan være forventelig efter et anfald. Vurdér luftvej og vejrtrækning, undersøg mulige udløsere og følg kontakten. Tag manglende bedring eller nye anfald alvorligt.',
    sources:['seizure'],vitals:{Puls:'108/min'},
  },
  'head-01':{
    title:'Efter faldet på trappen',dispatch:'En 58-årig har slået hovedet ved et fald og er blevet mere søvnig.',
    intro:'Patienten sidder på nederste trappetrin med lukkede øjne og svarer, når du taler. Der er opkast på gulvet.',
    history:'Efter faldet kunne patienten gå og tale som vanligt. Siden er hovedpinen tiltaget.',
    takeaway:'Faldende bevidsthed efter hovedtraume kræver hurtig handling. Følg luftvej, ventilation, kredsløb og neurologi. Et højt blodtryk fortæller ikke, hvad trykket inde i kraniet er.',
    sources:['head','trauma'],
  },
  'arrest-01':{
    title:'Kollaps ved aftensmaden',dispatch:'En 65-årig er faldet om og reagerer ikke. Pårørende er i gang med hjertelungeredning.',
    intro:'Patienten ligger på gulvet. En pårørende giver brystkompressioner. Din makker gør defibrillatoren klar.',
    history:'Holdet bekræfter hjertestop. Kompressionerne fortsætter, mens elektroderne sættes på.',
    takeaway:'Ventrikelflimren er stødbar. Ved organiseret rytme uden puls er der fortsat hjertestop. Fortsæt genoplivning efter gældende algoritme og begræns pauserne i kompressionerne.',
    sources:['erc'],
    visual:'De eksisterende EKG-billeder til native visning kræver afklaring af licens og faglig godkendelse før udgivelse.',
  },
  'peds-02':{
    title:'Hoste gennem natten',dispatch:'Et barn på to år har hostet det meste af natten. Nu synes mor, at barnet har svært ved at få luft.',
    intro:'Barnet sidder tæt ind til sin mor. Du ser kraftige indtrækninger, og barnet ser kun kort op på dig.',
    history:'Mor fortæller, at barnet var mere vågent for en time siden. Luftskiftet er beskedent trods de tydelige anstrengelser.',
    takeaway:'Sløvhed sammen med lav iltmætning og mindre luftskifte kan være tegn på truende respirationssvigt. Prioritér luftvej og ventilation og tilkald hjælp tidligt. Regneeksemplerne er ikke ventilationsmål.',
    sources:['paeds','child'],
  },
  'hygiene-02':{
    title:'Tilbage fra rejsen',dispatch:'En hjemvendt rejsende har feber og fortæller om sygdom i rejsegruppen. Ring før kontakt.',
    intro:'I tager telefonisk kontakt fra bilen for at afklare smitterisikoen. Patienten svarer selv.',
    history:'Patienten har målt temperaturen hjemme og fortæller om tæt kontakt med en medrejsende, som nu er indlagt med en uafklaret infektion.',
    vitals:{'Temperatur målt hjemme':'39,0 °C'},
    takeaway:'Få datoer, rejsemål, symptomer og eksponering på plads. Afklar særlige forholdsregler efter lokal instruks før tæt kontakt, og orientér modtagestedet tidligt.',
    sources:['safety'],
    pending:'Kontaktvej og værnemidler ved særlig smitterisiko afhænger af den aktuelle regionale instruks.',
  },
  'burn-01':{
    title:'Gryden væltede',dispatch:'En 36-årig har fået kogende vand over armen i køkkenet.',
    intro:'Patienten holder underarmen under køligt rindende vand. Huden er rød, og du ser enkelte blærer tæt ved håndleddet.',
    history:'Patienten har stærke smerter. Skaden er begrænset til underarmen og går ned til håndleddet.',
    takeaway:'Bedøm både udbredelse, dybde og placering. Stærke smerter er ikke et sikkert mål for dybden. Ved skader tæt på håndleddet skal håndens funktion og blodforsyning følges.',
    sources:['burn'],
  },
  'cold-01':{
    title:'Fundet i haven',dispatch:'En nabo har fundet en ældre person liggende ude i haven. Personen er vågen, men svarer langsomt.',
    intro:'Patienten ligger på den kolde jord i vådt tøj. Det blæser, og huden føles kold.',
    history:'Ingen ved, hvor længe patienten har ligget der. Du mærker en langsom puls.',
    vitals:{Puls:'46/min'},
    takeaway:'Begræns fortsat varmetab fra vind, vådt tøj og underlag. Vurdér bevidsthed, vejrtrækning og puls igen. Langsom puls kan hænge sammen med nedkøling, men se også efter årsagen til faldet.',
    sources:['cold'],
  },
  'electric-01':{
    title:'På værkstedet',dispatch:'En elektriker har fået stød og har hjertebanken. Kollegaen er ved at afbryde strømmen.',
    intro:'Først da området er meldt sikkert, går I frem. Elektrikeren sidder vågen ved arbejdsbordet og holder om højre hånd.',
    history:'Han fortæller om hjertebanken og smerter i hånden. Du ser kun et lille mærke i håndfladen.',
    takeaway:'Afklar sikkerheden før patientkontakt. Spørg til strømvej, varighed og fald. Ved hjertebanken er rytmevurdering vigtig, selv om du kun ser et lille hudmærke.',
    sources:['electric'],
  },
  'geriatric-01':{
    title:'Ustødig på benene',dispatch:'En 84-årig er blevet sløv og har svært ved at gå. Hjemmeplejen er på adressen.',
    intro:'Patienten sidder i en stol, falder hen under samtalen og har svært ved at huske dagens aftaler.',
    history:'Hjemmeplejen fortæller om nedsat nyrefunktion og en nylig ændring i medicinen. Et af præparaterne udskilles især gennem nyrerne.',
    takeaway:'Spørg, hvordan patienten normalt fungerer. Nedsat udskillelse kan føre til ophobning af lægemidler. Undersøg også andre akutte årsager til forvirring og sløvhed.',
    sources:['delirium','renaldrug'],
  },
  'psyche-01':{
    title:'En urolig aften',dispatch:'En 30-årig er bange og har bedt om hjælp. En ven er i lejligheden.',
    intro:'Fra døråbningen ser du patienten gå frem og tilbage og kigge gentagne gange mod vinduet. I holder afstand og sikrer jer fri passage.',
    history:'Patienten siger, at der er stemmer i rummet, og at nogen holder øje med lejligheden.',
    takeaway:'Lad én person tale roligt. Anerkend frygten uden at bekræfte en forklaring, du ikke kan efterprøve. Vurdér løbende sikkerhed, risiko for skade og mulige somatiske årsager.',
    sources:['psychosis','psych'],
  },
  'birth-01':{
    title:'Veer derhjemme',dispatch:'Gravid i uge 39 med regelmæssige veer. Partneren fortæller, at de kommer tættere.',
    intro:'Kvinden står lænet ind over sofaen. Mellem veerne kan hun tale med dig.',
    history:'Det er hendes anden fødsel. Hun fortæller, at hun er begyndt at mærke et tryk nedad.',
    takeaway:'Følg veernes udvikling og spørg til pressetrang. Vurdér, om fødslen er nært forestående, og planlæg hjælp til både mor og barn. Tænk tidligt på, hvad der skal være klar, hvis barnet kommer nu.',
    sources:['birth'],
  },
  'obst-02':{
    title:'Hovedpine i uge 34',dispatch:'Gravid i uge 34 har fået kraftig hovedpine og ser flimren for øjnene.',
    intro:'Kvinden sidder i et mørkt rum med hånden for øjnene. Hun fortæller, at hovedpinen er ny.',
    history:'Hun har også fået ondt under højre ribbenskant. Du måler blodtryk med en manchet, der passer til armen.',
    takeaway:'Svært forhøjet blodtryk, synsforstyrrelser og smerter under højre ribbenskant giver mistanke om alvorlig præeklampsi. Reagér akut og vær forberedt på kramper. Vent ikke på en beregnet middelværdi.',
    sources:['obst'],
  },
  'renal-02':{
    title:'Benene vil ikke bære',dispatch:'En 67-årig er blevet så svag i benene, at det er svært at rejse sig.',
    intro:'Patienten sidder i en stol og beskriver slaphed i begge ben. Ved håndleddet mærker du en langsom puls.',
    history:'Patienten er i behandling for nyresygdom og har næsten ikke ladet vandet i dag. Egen læge tog blodprøver tidligere på dagen.',
    vitals:{Puls:'54/min'},
    takeaway:'Et højt kalium hos en patient med muskelsvaghed og langsom puls kræver akut vurdering. Et EKG uden de typiske forandringer udelukker ikke alvorlig hyperkaliæmi.',
    sources:['potassium'],
  },
  'drug-02':{
    title:'To ampuller, samme stof',
    intro:'Du skal trække seks milligram af et fiktivt øvelsesstof op. Ampullerne ligner hinanden, men har forskellig styrke.',
    history:'Brug den samme dosis hver gang. Kontrollér enheden på hver ampul, før du beregner volumen.',
    takeaway:'Del dosis i milligram med styrken i milligram pr. milliliter. Samme dosis fylder mindre, når styrken er højere. Læs etiketten igen ved hvert skift af ampul.',
    sources:['drug','dose'],
  },
  'drug-03':{
    title:'Svimmel på vej til køkkenet',dispatch:'En 68-årig er blevet svimmel på vej ud i køkkenet og har måttet sætte sig.',
    intro:'Patienten sidder på en stol, taler klart og fortæller, at det sortner for øjnene ved oprejsning.',
    history:'På medicinlisten står flere præparater mod forhøjet blodtryk. Patienten kan ikke huske navnene på dem alle.',
    takeaway:'Afklar tidspunkt, doser og nylige ændringer. Flere lægemidler kan tilsammen sænke blodtrykket. Et tidsmæssigt sammenfald beviser dog ikke årsagen. Undersøg også andre forklaringer.',
    sources:['hypotension','renaldrug'],
  },
  'bariatric-01':{
    title:'Svært at ligge ned',dispatch:'En voksen har fået mere åndenød og er bekymret for transporten til hospitalet.',
    intro:'Patienten sidder op på sengekanten og siger, at det bliver sværere at trække vejret i rygleje.',
    history:'Patienten lever med svær overvægt og fortæller, at båren sidst var for smal. I taler om, hvad der vil gøre turen tryg.',
    takeaway:'Undersøg årsagen til åndenøden uden at forklare den med vægten alene. Planlæg stilling, udstyr og forflytning sammen med patienten og gentag vurderingen undervejs.',
    sources:['frc','abc'],
  },
  'comm-01':{
    title:'Midt i overleveringen',
    intro:'I er ved at overlevere en patient på akutmodtagelsen. Tre personer taler på én gang, og du er i tvivl om, hvem der lytter.',
    history:'For to minutter siden svarede patienten på spørgsmål. Nu er der ingen reaktion på tiltale. Din makker revurderer straks patienten, mens du kalder på hjælp.',
    vitals:{Puls:'118/min'},
    takeaway:'Afbryd rutinen ved akut forværring. Ret beskeden til én person, beskriv ændringen og tidspunktet, og få bekræftet, at beskeden er forstået. Fortsæt derefter den strukturerede overlevering.',
    sources:['isbar','sbar','abc'],
  },
};

const reviews:Record<string,Review> = {
  'trauma-01':review('Tryk på såret etableres fra start. Rytmens navn var givet på forhånd. Sammenligningsstrimlen adskilles fra månedens puls og blodtryk.',{
    'followup-1':words({1:'Når blødningen stopper, falder den perifere modstand til nul',2:'Tryk på såret fjerner blod fra resten af kredsløbet'}),
    recognition:ask('Hvilken type shock mistænker du ud fra blødningen og de første målinger?'),
    findings:ask('Hvilke af mandens fund styrker mistanken om nedsat perfusion?'),
    'compensation-strip':info('Se den separate øvelsesstrimmel. Den illustrerer et rytmemønster ved blodtab og er ikke en ny pulsmåling hos manden.'),
  }),
  'trauma-01-behandler':review('Pulsstigning var kun beskrevet i tekst. Trenden er nu et hypotetisk tolkningsspørgsmål, så der ikke opstår konflikt med den aktuelle måling.',{
    reflex:ask('Hvilken kæde kan forklare hans hurtige puls, når blodtrykket falder?'),
    trend:{...ask('Hvis pulsen stiger yderligere, mens trykket er uændret, hvad kan så være forklaringen?'),...words({0:'Stigningen i puls dokumenterer et større slagvolumen',2:'Når blodtrykket er uændret, er vævets iltforsyning sikret'})},
    'followup-2':ask('Hvilken vej går det med perfusionen, hvis du finder følgende ved næste kontrol?'),
  }),
  'trauma-01-paramediciner':review('Iltlevering beregnes med antagne værdier. Hæmoglobin og laktat diskuteres som mulige prøvesvar uden at foregive målinger.',{
    do2:ask('I en model er minutvolumen 3 L/min, og det arterielle iltindhold er 180 ml/L. Beregn iltleveringen i ml/min.'),
    hb:{...ask('Hvorfor kan en tidlig hæmoglobinmåling hos manden ligge i normalområdet trods blodtabet?'),...words({1:'Knoglemarven har erstattet de tabte erytrocytter inden for få minutter',2:'Der tabes kun plasma i den tidlige fase af blødningen'})},
    lactate:ask('Hvis en blodprøve viser forhøjet laktat, hvilke mekanismer kan så bidrage her?'),
  }),
  'glucose-01':review('Samme lave værdi blev afsløret to gange. Nu måles den én gang, og fokalt udfald ses både før og efter korrektion.',{
    mechanism:info(history, {Glukose:'2,4 mmol/L'}),
    features:words({4:'Tiltagende tørst og store vandladninger gennem flere dage'}),
    'flow-conscious':{vitalsUpdate:undefined,...info('Hun har svært ved at holde sig vågen. Ved undersøgelsen falder højre arm ned, når hun prøver at holde begge arme løftet.'),
      ...words({1:'Om hun har haft den samme insulindosis i flere måneder',2:'Om hun plejer at spise morgenmad'})},
    'flow-monitor':info(treated),
    reassess:{...{...info('Hun svarer nu klart, men højre arm synker stadig.'),...ask('Hvad skal du især tage højde for nu?','Vedvarende ensidig kraftnedsættelse kræver akut vurdering for blandt andet apopleksi. Afklar sidste tidspunkt uden udfald.')},...words({1:'Hun har fået normaliseret blodsukkeret, så en ny neurologisk vurdering kan vente',2:'Der kan være samtidig apopleksi trods det lave blodsukker ved første kontakt',3:'Armens kraft kan vurderes ud fra hendes vågenhed alene'})},
  }),
  'glucose-01-behandler':review('Afasi dukkede tidligere op uden forhistorie, og målingen stod stadig på 2,4. Både sprog og glukose følges nu gennem forløbet.',{
    symptoms:ask('Hvordan kan du forklare sveden, konfusionen og kroppens modreaktion ved glukosemangel?'),
    'flow-history':{...info('Du måler hendes blodsukker. Ægtefællen har fundet medicinlisten.'),
      ...choose('Hvad vil du afklare om morgenen for at vurdere, om insulinen forklarer fundene?',
        ['Hvornår hun tog insulin','Seneste langtidsblodsukker','Hvor mange enheder hun tog','Om hun fik morgenmad'],[0,2,3],
        'Sammenhold dosis og virkningstid med det faktiske fødeindtag. Langtidsblodsukkeret beskriver ikke forholdene her til morgen.')},
    'flow-aspiration':{...info(history+' Hun er stadig konfus og kan ikke benævne koppen foran sig.'),
      ...words({2:'Vågenhed afgør, hvor hurtigt leveren optager insulin',1:'Evnen til at tale viser, at man også kan synke sikkert'})},
    followup:{...{...info(treated+' Hun kan fortsat ikke finde ordet for koppen.',{Glukose:'5,8 mmol/L'}),
      ...ask('Blodsukkeret er steget. Hvad betyder det fortsatte sproglige udfald for din vurdering?')},...words({0:'Det taler for, at den aktuelle glukosemåling er for høj',1:'Det er en forventet følge af den normale glukoseværdi',2:'Der kan være en samtidig akut neurologisk tilstand'})},
  }),
  'glucose-01-paramediciner':review('Recidiv var uspecificeret. Nu dokumenteres forløbet med tre målinger og anamnese om gentagne episoder.',{
    unaware:{...info(history+' Hun har haft flere tilfælde af lavt blodsukker uden at mærke det i tide.',{Glukose:'2,4 mmol/L'}),
      ...words({0:'Den autonome modreaktion kan være svækket',1:'Insulin nedbrydes hurtigere i underhuden',2:'Leverens glykogendepot bliver større'})},
    'flow-measure':{...{...info('Holdet behandler efter lokal instruks. Hun sveder mindre og svarer hurtigere.'),vitalsUpdate:undefined},...words({1:'Mindre sved viser, at blodsukkeret er steget over normalområdet',2:'Den første glukoseværdi kan bruges til at beregne den næste'})},
    'flow-follow':{...info('Ved den næste kontrol er hun vågen og kan forklare, hvad der skete.'),...words({1:'Den første pulsmåling og blodtrykket ved ankomst',2:'Varigheden af svedtendens og den første temperaturmåling'})},
    recurrence:{...{...info('Senere under transporten begynder hun at ryste igen. I kontrollerer blodsukkeret på ny.',{Glukose:'3,1 mmol/L'}),
      ...ask('Hvad kan forklare udviklingen på trods af bedringen ved sidste kontrol?')},...words({1:'En bedring i den autonome modreaktion nedsætter leverens glykogenolyse',2:'Den tidligere glukosestigning har forkortet optagelsen af injiceret insulin'})},
  }),
  'allergy-01':review('Gentagelsen af receptorer er erstattet af en prioritering ved ny hæshed. Efterfølgende målinger knyttes til holdets handling.',{
    recognition:ask('Hvilken akut tilstand passer bedst med fundene fra hud, vejrtrækning og kredsløb?'),
    'flow-action':{...info(voice),...choose('Hvilke indsatser er tidskritiske nu?',
      ['Afklar præcis hvilken ingrediens der udløste reaktionen','Vurdér straks luftvej og vejrtrækning igen','Tilkald relevant hjælp','Iværksæt akut behandling efter lokal instruks'],[1,2,3],
      'Hæshed kan varsle hævelse i de øvre luftveje. Luftvejshåndtering og akut behandling må ikke afvente afklaring af udløseren. Intramuskulær adrenalin er førstevalg ved anafylaksi.')},
    'flow-response':{...ask('Hun er mindre svimmel. Hvad skal du fortsat vurdere samlet?'),...words({1:'Udslættets udbredelse og tidspunktet for sidste måltid',2:'Den seneste blodtryksværdi og graden af kløe'})},
  }),
  'allergy-01-elev':review('Uvedkommende svar om højde og ankelskade er fjernet. Eleven vurderer hæshed og følger flere organsystemer efter behandling.',{
    danger:words({1:'Lavt blodtryk sammen med svimmelhed'}),
    'flow-urgent':{...info(voice),...ask('Hvilke fund skal du prioritere ved mistanke om hævelse i svælget?'),
      ...words({1:'Om kløen breder sig til benene',2:'Om hun stadig har kvalme'})},
    'flow-response':{...ask('Hvilke fund fra forløbet skal især fremhæves som tegn på påvirkning af luftveje, vejrtrækning eller kredsløb?'),...words({3:'Kløe på underarmene'})},
  }),
  'allergy-01-paramediciner':review('IgE er en mulig mekanisme, ikke en bekræftet årsag. Hæshed debuterer før behandlingen og består trods trykstigning.',{
    ige:ask('Hvis der er tale om en IgE-medieret reaktion, hvordan følger de enkelte led så efter hinanden ved ny eksponering?'),
    leak:words({2:'Øget transport af væske fra væv til plasma',0:'Øget venøst tilbageløb ved væskeudsivning'}),
    antihistamine:{...info(voice),...ask('Hvorfor er et antihistamin alene utilstrækkeligt ved hendes kredsløbspåvirkning?'),
      ...words({0:'Det mangler adrenalins samtidige virkning på kar og hjerte',1:'Det hæmmer direkte hjertets betareceptorer',2:'Det øger frigivelsen af histamin fra mastceller'})},
    'flow-volume':{...info('Holdet giver adrenalin i musklen efter lokal instruks.'),...ask('Hvorfor kan fyldningen af hjertet stadig være nedsat, selv hvis karrene trækker sig sammen?'),...words({1:'Karsammentrækning flytter alt ødem tilbage i karbanen',2:'Ændret kartonus stopper ny blodproduktion'})},
    'flow-persist':{...info('Efter nogle minutter er hun mindre svimmel, men stadig hæs.'),
      ...choose('Hvad skal du fremhæve i din næste melding om udviklingen?',
      ['Kredsløbet er bedret ved sidste kontrol','Hæsheden består efter behandling','Bedre blodtryk viser, at luftvejen er fri','Der er fortsat behov for akut vurdering af luftvejen'],[0,1,3],
      'Blodtryk og luftvejsødem kan udvikle sig forskelligt. Vedvarende hæshed kræver en ny vurdering af luftvejen og behandlingseffekten.')},
  }),
  'resp-01':review('Takykardi var både givet i opgaven og facit. Nu skal man selv tolke monitorens ændring efter inhalation. Modeltal er særskilte.',{
    resistance:{...ask('Hvad sker der med modstanden mod luftstrømmen, når hans bronkier snævrer ind?'),...words({3:'Den er uændret ved samme luftstrøm'})},
    'flow-side':{...info('Efter inhalationen arbejder han mindre for at få luft, men mærker hjertebanken.'),
      ...choose('Hvilken forklaring på den nye pulsmåling passer til behandlingen?',
      ['Den lavere respirationsfrekvens giver mekanisk højere puls','En beta-2-agonist kan bidrage til takykardi','Den stigende iltmætning udløser en reflektorisk pulsøgning'],1,
      'Beta-2-agonister kan give hjertebanken og takykardi. Overvej også fortsat belastning og sammenhold pulsen med hans vejrtrækning.')},
  }),
  'resp-01-elev':review('Hotspottet pegede upræcist på delingsstedet. Nu efterspørges selve bronkien, og observationerne fra trappen kobles til tegn på bedring.',{
    phase:ask('Vis en af de to store luftveje, der går fra luftrøret ind i lungerne.'),
    signs:ask('Hvilke af mandens fund viser, at han må arbejde for at trække vejret?'),
    pulseox:ask('Hvilken forkortelse bruger monitoren for den iltmætning, fingerføleren estimerer?'),
    'flow-med':words({1:'Muskulaturen i mellemgulvet',2:'Alveolernes overfladespænding'}),
    'flow-recheck':{...info('Nogle minutter senere kan han tale i hele sætninger uden at bruge halsmusklerne så tydeligt.'),...words({1:'Hurtigere puls sammen med mere udtalt åndenød',2:'Færre pibelyde sammen med tiltagende sløvhed'})},
  }),
  'resp-01-paramediciner':review('Serielle arterielle prøver er tydeligt et eksempel. Patientens faktiske forværring beskrives klinisk og afspejles på monitoren.',{
    airtrap:words({1:'Længere udåndingstid ved uændret luftvejsmodstand',2:'Kortere tid til indånding ved faldende frekvens'}),
    hemo:words({2:'Sænke trykket i brystkassen og øge fyldningen',0:'Øge venøst tilbageløb ved at komprimere hulvenerne'}),
    co2:{...{...info('Forestil dig to arterielle prøver fra en patient med samme symptomer. Kuldioxidtrykket stiger fra 3,4 til 5,8 kilopascal, mens patienten bliver mere træt.'),
      ...ask('Hvilken tolkning passer bedst til dette blodgaseksempel?')},...words({0:'Et kuldioxidtryk i normalområdet viser en normaliseret luftvejsmodstand',1:'Stigningen viser, at han udskiller mere kuldioxid ved hvert åndedrag'})},
    vq:info(inhaler),
    'flow-fatigue':info('Efter inhalationen bliver hans vejrtrækning mere overfladisk. Pibelydene er nu svagere.'),
    'flow-priority':{...info('Han svarer nu kun med enkelte ord. Du må tale højt for at få kontakt.'),
      ...choose('Hvilke ændringer gør, at du må eskalere indsatsen nu?',
        ['Fald i respirationsfrekvens samtidig med mindre luftskifte','Mere udtalt sløvhed','Færre pibelyde som isoleret fund','Lavere iltmætning efter inhalation'],[0,1,3],
        'Langsommere, flad vejrtrækning sammen med faldende mætning og kontakt tyder på truende respirationssvigt. Prioritér straks luftvej og ventilation og tilkald relevant hjælp.')},
  }),
  'cardiac-01':review('Smerteintensiteten er fastlagt før nitrat. En række oplagte enkeltsvar afsluttes nu med klinisk prioritering ved faldende tryk.',{
    'flow-check':{...ask('Hvilken måling er især vigtig at kontrollere igen umiddelbart før eventuel nitroglycerin?'),...words({1:'Temperatur',2:'Blodsukker'})},
    'flow-effect':words({1:'Det stiger som følge af øget venøst tilbageløb',2:'Det forbliver uændret, fordi kun kranspulsårerne påvirkes'}),
    'flow-why':words({1:'Det opløser en eventuel trombe i kranspulsåren',2:'Det øger mængden af iltbærende hæmoglobin'}),
    'flow-repeat':choose('Hvad vil du prioritere efter den seneste måling?',
      ['Kontrollér trykket og vurder perfusionen','Lad ham gå hen til båren for at teste belastning','Sammenhold symptomerne med medicintidspunktet','Vent med ny vurdering til smerterne vender tilbage'],[0,2],
      'Det faldende tryk og svimmelheden kræver ny kredsløbsvurdering. Nitrat kan bidrage, men anden forværring skal også overvejes.'),
  }),
  'cardiac-01-behandler':review('Udgangspunkt for smerteskalaen og tidspunkter før og efter nitrat er på plads. Ændringerne bruges i revurderingen.',{
    'flow-check':{...ask('Hvilken oplysning skal få dig til at stoppe op på grund af en særlig alvorlig interaktion med nitrat?'),...words({1:'Behandling med atorvastatin',2:'Daglig lavdosis acetylsalicylsyre'})},
    'flow-reassess':{...ask('Hvordan forklarer du patienten, at I fortsat følger blodtrykket, selv om han har færre smerter?'),...words({0:'Medicinen kan sænke trykket så meget, at du bliver dårlig',1:'Blodtrykket viser, hvor meget medicin der er tilbage i kroppen',2:'Blodtrykket fortæller os, om en eventuel blodprop er opløst'})},
    'flow-hypotension':words({1:'Stigende venøst tilbageløb efter venedilatation',2:'Øget fyldning af venstre ventrikel efter nitrat'}),
  }),
  'cardiac-01-paramediciner':review('Troponin er hypotetisk. Første EKG beskrives i forløbet. Svimmelheden opstår først efter trykfaldet, og overleveringen følger faktiske fund.',{
    'flow-perfusion':words({1:'Fald i smerter fra syv til tre med bevaret kontakt',2:'Let fald i puls uden nye symptomer'}),
    troponin:{...ask('Hvis et senere prøvesvar viser troponin over øvre referencegrænse, hvad fortæller det i sig selv?'),...words({0:'En akut trombe i en kranspulsåre',2:'Iskæmi uden skade på muskelceller'})},
    preload:words({1:'Det diastoliske fyldningstryk stiger ved lavere venøst tilbageløb',2:'Venedilatation giver direkte øget perifer karmodstand'}),
    ecg:{...info('Det første EKG viser ingen sikre tegn på iskæmi. Han har stadig smerter.'),...ask('Hvilken betydning har det første EKG for din vurdering?'),...words({1:'Det gør yderligere EKG overflødigt'})},
    'flow-risk':{...ask('Hvilken samtidig medicin kan forstærke nitraters virkning på cGMP og give et alvorligt trykfald?'),...words({1:'Behandling med et statin',2:'Behandling med en trombocythæmmer'})},
    'flow-handover':words({2:'Antagelsen om, at smertelindring bekræfter diagnosen'}),
  }),
  'infection-01':review('Hurtig spredning er tidsfæstet til dagen før ankomst. Nye kulderystelser udløser en konkret gentagen vurdering.',{
    micro:ask('Såret fortæller ikke, hvilken mikrobe der er tale om. Hvad kendetegner hver gruppe?'),
    heat:ask('Hvilke mekanismer kan forklare, at underarmen er varm, rød og hævet?'),
    'followup-1':info('Patienten viser dig et foto fra i morges. Dengang var det kun rødt lige rundt om såret.'),
    'followup-2':{...info('Patienten får kulderystelser og begynder at svare langsommere.'),
      ...choose('Hvad vil du vurdere igen med det samme?',
        ['Kontakt og bevidsthed','Respiration og iltmætning','Hvilken bakterie såret indeholder ud fra farven','Puls, blodtryk og hud'],[0,1,3],
        'Ændret bevidsthed ved mistanke om infektion kan være tegn på organpåvirkning. Gentag den akutte vurdering. Sårets farve kan ikke identificere bakterien.')},
  }),
  'sepsis-01':review('Et usandsynligt fritstående prøvesvar er gjort til et hypotetisk eksempel. MAP kontrolleret til 64 mmHg. Diuresen oplyses før klassifikation.',{
    host:{...ask('Du mistænker sepsis. Hvad adskiller sepsis fra en lokal infektion hos denne mand?'),...words({1:'Temperaturstigning og bakterier i blodet uden tegn på organsvigt',3:'Feber og lokal irritation af urinvejene ved normal organfunktion'})},
    map:ask('Brug hans blodtryk til at estimere MAP som (systolisk tryk + 2 × diastolisk tryk) / 3.','(88 + 2 × 52) / 3 = 64 mmHg. Sammenhold det lave tryk med bevidsthed og diurese.'),
    lactate:{...info('Forestil dig, at en blodprøve i denne situation viser laktat på 4,1 millimol pr. liter.'),
      ...words({1:'Nedsat blodgennemstrømning i vævene',4:'Øget nedbrydning af laktat i leveren'})},
    shock:ask('Hvordan kan et distributivt shock påvirke disse forhold hos ham?'),
    'followup-1':info(urine+' Han er fortsat konfus.'),
  }),
  'sepsis-01-elev':review('To opgaver spurgte efter de samme tre fund. Nu bruges oplysningerne til at skelne mellem mistanke og sikker viden i overleveringen.',{
    micro:ask('I overvejer en infektion. Forbind hver type mikroorganisme med det, der kendetegner den.'),
    'followup-1':info(urine+' Han er fortsat konfus.'),
    'followup-2':choose('Hvilke oplysninger kan du give videre som konkrete observationer eller anamnese?',
      ['Datteren beskriver ny forvirring','Han har en bekræftet bakterieinfektion i blodet','Blodtrykket er lavt, og pulsen er høj','Han har svie ved vandladning og meget lidt urin'],[0,2,3],
      'Meld straks mistanken om alvorlig infektion og de konkrete faresignaler. Der foreligger ingen dyrkning, som kan bekræfte bakterier i blodet.'),
  }),
  'sepsis-01-behandler':review('Et dyrkningssvar fra fremtiden stod som første fund. Gramnegativ årsag er nu en hypotese. Ny måling bruges ved overlevering.',{
    gram:{...ask('Hvis årsagen er en gramnegativ bakterie, hvilken del af dens ydre membran kan aktivere immunforsvaret?'),
      ...words({1:'Hæmoglobin',2:'Peptidoglykan fra cellevæggen'})},
    renal:{...info(urine),...words({0:'Mindre vandreabsorption i samlerørene',2:'Lavere aktivitet i renin-angiotensin-aldosteron-systemet'})},
    'followup-2':{...info('Han svarer nu kun med enkelte ord. I måler blodtrykket igen.',{BT:'80/46 mmHg',Puls:'128/min'}),
      ...choose('Hvilke ændringer eller fund gør din melding særlig hastende?',
        ['Faldende blodtryk','Tiltagende sløvhed','Svie ved vandladning uden andre symptomer','Meget sparsom urin trods få oplysninger om væskeindtag'],[0,1,3],
        'Faldende tryk og dårligere kontakt kan tyde på tiltagende organpåvirkning. Den sparsomme diurese styrker bekymringen, men siger ikke alene noget sikkert om nyrefunktionen.')},
  }),
  'dka-01':review('Arterieblodgas og elektrolytter er markeret som én regnemodel. Bikarbonat er tilgængeligt ved beregningen af aniongabet på 26 mmol/L.',{
    mechanism:ask('Hvordan kan manglende insulinvirkning hos patienten føre til dannelse af ketoner?'),
    ag:{...info('I samme eksempel er natrium 138 og klorid 104 millimol pr. liter.'),
      ...ask('Beregn aniongabet uden kalium med Na⁺ − (Cl⁻ + HCO₃⁻). Bikarbonat er 8 mmol/L.')},
    breathing:{...ask('Hvilken betydning kan de dybe åndedrag have ved denne syre-base-forstyrrelse?'),...words({1:'De fjerner mere CO₂ og kompenserer delvist for acidosen',2:'De fjerner syrerne ved at udskille bikarbonat',3:'De hæmmer ketondannelsen i leveren'})},
    'followup-1':ask('Hvad forventer du ved den insulinmangel, som sygehistorien nu peger på?'),
  }),
  'dka-01-elev':review('Dyb respiration er knyttet til patienten. En isoleret normal glukose efter behandling omtales kun som hypotese.',{
    organ:ask('I hvilket organ findes de betaceller, som normalt producerer insulin?'),
    breath:{...ask('Hvilket organsystem kan ved øget ventilation hurtigt fjerne mere kuldioxid fra blodet?'),
      ...words({1:'Nyresystemet',2:'Fordøjelsessystemet'})},
    'followup-2':{...ask('Hvis blodsukkeret senere bliver normalt, hvorfor kan du så stadig ikke udelukke ketoacidose?'),...words({1:'Blodsukkeret afspejler direkte blodets surhedsgrad',2:'Et normalt blodsukker betyder, at alle ketoner er nedbrudt'})},
  }),
  'dka-01-behandler':review('Udskillelse i tubuli er rettet til ufuldstændig reabsorption af filtreret glukose. Blodgassen er samlet og adskilt fra patientmålingerne.',{
    'compensation':words({0:'Den øger kuldioxidtrykket, så pH stiger',1:'Den standser nedbrydning af fedt i fedtvævet'}),
    substrate:ask('Hvad frigives fra fedtvævet og kan bruges til at danne ketoner ved insulinmangel?'),
    kidney:{...info('Vennen fortæller, at patienten har været oppe at tisse flere gange i nat.'),
      ...ask('Hvilken rækkefølge forklarer de mange vandladninger?','Når nyrernes evne til at genoptage glukose overskrides, følger der mere vand med urinen.'),
      ...words({1:'Mere filtreret glukose bliver tilbage i tubulusvæsken'})},
    'followup-2':choose('Hvad er relevant at få afklaret for at vurdere, om der er ketoacidose?',
      ['Blodketoner','Syre-base-status i en blodgas','Et enkelt langtidsblodsukker som mål for den aktuelle acidose','Aktuelt blodsukker og kendt diabetes'],[0,1,3],
      'Forhøjet glukose alene påviser ikke ketoacidose. Ketoner og acidose skal vurderes sammen med diabetes eller hyperglykæmi.'),
  }),
  'neuro-01':review('Tiderne for sidst set rask og fund med udfald er tydeligt adskilt. Tåneglssvamp som svarmulighed er fjernet.',{
    side:ask('I hvilken hjernehalvdel vil du typisk mistænke en skade, når hans højre arm er svækket?'),
    time:{...ask('Hvilket tidspunkt vil du især bede ægtefællen om, hvis ingen så symptomerne begynde?'),
      ...words({2:'Da ambulancen blev tilkaldt',3:'Da han blev fundet med symptomer'})},
    mimic:{...ask('Hvilke tilstande kan generelt ligne en apopleksi, også med ensidige udfald?'),...words({4:'Isoleret perifer facialisparese som forklaring på svag arm og afasi'})},
    'followup-1':choose('Hvad kan du efter oplysningerne fra ægtefællen angive som sidst kendt uden udfald?',
      ['Kl. 08.00','Kl. 08.10','Tidspunktet for første måling i ambulancen'],0,
      'Han var som vanligt kl. 08.00. Kl. 08.10 var symptomerne allerede til stede. Begge tidspunkter er vigtige at overlevere.'),
  }),
  'neuro-01-behandler':review('Afasi underbygges af en konkret sprogopgave. Karalternativerne er nu alle cerebrale, og tidspunktet oplyses af et vidne.',{
    'followup-1':words({1:'Tidspunktet kan vise, om der er tale om blødning eller blodprop',2:'Tidsoplysningen afgør, hvilket kar der er påvirket'}),
    territory:words({1:'Højre a. cerebri media',2:'Venstre a. cerebri posterior'}),
    etiology:ask('Hvilken påstand om hans udfald kræver billeddiagnostik, før den kan bekræftes?'),
    'followup-2':ask('Hvilke oplysninger om de oprindelige udfald er særligt vigtige at give videre sammen med forværringen?'),
  }),
  'neuro-01-paramediciner':review('Undervisningstal for ICP adskilles fra patientens tryk. Overleveringen kræver, at sidste normale tilstand og ny forværring tidsfæstes.',{
    'failure':words({1:'Karrene kan i højere grad fastholde stabilt flow trods trykfald',2:'Perfusionen bliver mindre afhængig af trykgradienten'}),
    'followup-1':words({1:'Det afgør, om iskæmien sidder i forreste eller bageste kredsløb',2:'Det bestemmer, om der fortsat er levedygtigt væv uden behov for billeddiagnostik'}),
    penumbra:{...ask('Hvis der er tale om iskæmi, hvad er det så, man håber at redde i den iskæmiske penumbra?'),
      ...words({0:'Allerede nekrotisk væv i infarktkernen',1:'Truet væv, som endnu kan overleve ved genoprettet blodforsyning',2:'Upåvirket væv uden for det berørte karområde'})},
    auto:words({1:'At fastholde et lavt tryk i kraniet gennem øget væskedannelse',2:'At sørge for, at blodgennemstrømningen følger blodtrykket proportionalt'}),
    cpp:{...info('I en separat regnemodel er middelarterietrykket 100 og trykket i kraniet 24 millimeter kviksølv.'),
      ...ask('Beregn det cerebrale perfusionstryk i modellen.')},
    'followup-2':choose('Hvilke oplysninger vil du prioritere i en opdateret melding?',
      ['Normal tale kl. 08.00','Sikker symptomdebut præcis kl. 08.10','Første kendte udfald kl. 08.10','Nyt tab af tale og tidspunkt for ændringen'],[0,2,3],
      'Angiv både sidste kendte normale tilstand og tidspunktet for første observation af udfald. Meld straks den nye forværring uden at gætte på en præcis debut.'),
  }),
  'renal-01':review('Mørk urin og svimmelhed kobles til sygehistorien. Kaliumtab er en mulighed, ikke en måling. Månedlige værdier er uafhængige af nefronøvelsen.',{
    nephron:ask('Hvilken vej følger filtratet fra Bowmans kapsel, før det bliver til den sparsomme urin, patienten beskriver?'),
    renal:words({2:'Den stiger i takt med væsketabet',3:'Den afhænger af urinens farve'}),
    electrolyte:{...ask('Hvilken forstyrrelse kan et stort kaliumtab med afføringen bidrage til, hvis de andre forhold er uændrede?'),
      ...words({1:'Hyperkaliæmi',3:'Hyperkalcæmi'})},
    'followup-1':info('Patienten fortæller, at det sortner for øjnene, hver gang hun rejser sig.'),
  }),
  'pharm-01':review('Øvelsesopløsningen er adskilt fra holdets smertelindring. Den nye sløvhed følges nu af en målt ændring i vejrtrækningen.',{
    concentration:ask('En øvelsesampul indeholder 12 mg i 6 ml. Hvad er styrken?','12 mg / 6 ml = 2 mg/ml. Dette er et separat regneeksempel og ikke en dosis til patienten.'),
    'followup-1':info('Efter den kliniske vurdering giver holdet et opioid mod smerterne efter lokal instruks.'),
    'followup-2':{...info('Han angiver nu færre smerter, men falder hen under samtalen. Vejrtrækningen er overfladisk.',{RF:'8/min'}),
      ...choose('Hvilke forhold vil du straks vurdere ved denne ændring?',
        ['Om han kan holde luftvejen fri','Om bandagen på underbenet sidder pænt','Hvor dybt og hyppigt han trækker vejret','Hvor let han vækkes'],[0,2,3],
        'Sløvhed og faldende respirationsfrekvens kan tyde på opioidudløst respirationsdepression. Prioritér luftvej og effektiv ventilation og reagér efter gældende instruks.')},
  }),
  'immune-01':review('Hæshed debuterede to gange. Nu kommer kløe, hæshed og svimmelhed i rækkefølge, og tidligere tolerance er afklaret før forværringen.',{
    ige:info('Patienten har taget det samme præparat tidligere uden at få udslæt.'),
    histamine:words({4:'Nedsat gennemtrængelighed af kapillærerne'}),
    new:{...{...info('Nu bemærker du, at stemmen bliver hæs.'),
      ...ask('Hvilken ændring i din vurdering kræver det?','Ny hæshed kan være tegn på hævelse i luftvejen. Vurdér straks patienten for anafylaksi og reagér efter lokal instruks.')},...words({2:'Der er stadig kun tegn på en lokal hudreaktion',3:'Hæsheden kan afvente kontrol, fordi første blodtryk var normalt'})},
    'followup-1':{...info('Mens din makker tilkalder hjælp, vurderer holdet luftvejen på ny.'),...ask('Hvordan kan en straksreaktion opstå, selv om medicinen tidligere er tålt? Sæt leddene i rækkefølge.')},
    'followup-2':{...{...info('Patienten er stadig hæs og bliver nu også svimmel.',{BT:'92/56 mmHg',Puls:'116/min'}),
      ...ask('Hvad gør kombinationen af hæshed og de nye kredsløbsfund særlig alvorlig?')},...words({1:'Hæshed og svimmelhed viser, at hudsymptomerne er på retur',2:'Hæshed viser, at de nedre luftveje er upåvirkede'})},
  }),
  'resp-02':review('KOL fremgår af anamnesen frem for titlen. Blodgassen er et regneeksempel, og ny sløvhed følges af lavere respirationsfrekvens.',{
    sat:ask('Hvad kan du primært aflæse på et pulsoximeter hos denne patient?'),
    gas:info('I et eksempel med samme symptomer viser en arteriel blodgas pH 7,28, kuldioxidtryk 9,0 kilopascal og bikarbonat 31 millimol pr. liter.'),
    comp:{...ask('Hvad kan forklare det forhøjede bikarbonat i eksemplet?'),...words({2:'En akut respiratorisk alkalose som den primære tilstand',3:'En renal tilpasning, der er afsluttet få minutter efter en akut CO₂-stigning'})},
    'followup-1':info('Patienten bliver sværere at vække. Der er længere pauser mellem åndedragene.',{RF:'8/min'}),
  }),
  'peds-01':review('Næseflaring er rettet til næsefløjsspil. Ved ændret adfærd skal eleven vælge konkrete observationer frem for at gentage samme fortolkning.',{
    work:{...words({2:'Næsefløjsspil'}),explanation:'Se efter indtrækninger, næsefløjsspil og brug af halsmusklerne. Vurdér også kontakten med barnet.'},
    etiology:choose('Hvad fortæller temperaturen dig om årsagen til hosten?',
      ['Bakterier er påvist','Både virus og bakterier kan give feber','En virusinfektion er påvist'],1,
      'Feber fortæller ikke i sig selv, hvilken mikroorganisme der er tale om. Vurdér vejrtrækning, kontakt og væskeindtag.'),
    'followup-2':{...info('Barnet lukker nu øjnene og reagerer mindre, når far kalder.'),
      ...choose('Hvad vil du vurdere igen med det samme?',
        ['Barnets reaktion på stemme og berøring','Brystkassens bevægelser og luftskifte','Seneste vaccination som første prioritet','Hudfarve og kredsløb'],[0,1,3],
        'Dårligere kontakt kan være et faresignal. Se, lyt og mærk efter effektiv vejrtrækning og vurdér kredsløbet igen.')},
  }),
  'obst-01':review('Bedring var kendt allerede ved start og gentaget senere. Nu ændrer patienten selv stilling, før en ny måling og fortolkning vises.',{
    sequence:ask('Hvordan kan hendes stilling forklare svimmelheden? Sæt den mulige mekanisme i rækkefølge.'),
    differential:{...info('Hun vender sig om på venstre side. Efter et par minutter er hun mindre svimmel.',{BT:'112/70 mmHg',Puls:'92/min'}),...words({2:'Den viser, at årsagen er en vedvarende arytmi',3:'Den er tilstrækkelig til at afkræfte en samtidig blødning'})},
    'followup-1':info('Hun bliver i sideleje og kan nu tale uden at skulle holde pauser.'),
    'followup-2':choose('Hvilke oplysninger bør få dig til at overveje en anden akut årsag trods bedringen?',
      ['Ny vaginal blødning','Vedvarende stærke mavesmerter','Bedring i venstre sideleje','Ny åndenød og brystsmerter'],[0,1,3],
      'Bedring ved stillingsskift er kun ét fund. Blødning, vedvarende smerter og nye hjerte-lunge-symptomer kræver fortsat akut vurdering.'),
  }),
  'toxic-01':review('Skadestedet er afgrænset før patientkontakt. Målingerne er entydigt knyttet til én person. Fælles kilde undersøges uden at oplyse diagnosen.',{
    'pulseox':words({1:'Pulsoximeteret beregner iltindholdet ud fra blodets ilttryk',3:'Kulilte øger mængden af ilt, der kan bindes til hæmoglobin'}),
    exposure:{...ask('Hvilken eksponering er særlig vigtig at mistænke ud fra symptomerne og varmekilden?'),...words({2:'Fødevarebåren infektion',3:'Kontakt med et hudirriterende stof'})},
    'followup-1':{...info('De har været ude i frisk luft i flere minutter. Begge har fortsat hovedpine.'),...words({1:'Frisk luft øger hæmoglobinets binding til kulilte',2:'Kulilte fortrænger kvælstof, så alveolerne tømmes langsommere'})},
  }),
  'cardiac-02':review('Rygleje fremstår ikke længere som en fremprovokeret forværring. Patientens egen beskrivelse indgår i vurderingen af orthopnø.',{
    pressure:ask('Følg blodets vej fra lungerne gennem venstre del af hjertet til aorta.'),
    edema:ask('Hvordan kan forhøjet fyldningstryk i venstre ventrikel bidrage til hans lave iltmætning?'),
    'followup-1':{...info('Han fortæller, at han måtte forlade sengen, fordi han fik mere åndenød, så snart han lagde sig ned.'),...words({1:'Et større tilbageløb aflaster direkte lungekapillærerne',2:'Den venstre ventrikels kontraktilitet normaliseres ved øget fyldning'})},
  }),
  'hygiene-01':review('Smitterisikoen er kendt før kontakt. Uvedkommende svar om skostørrelse er erstattet af kommunikation om et muligt udbrud.',{
    communication:choose('Hvilke oplysninger skal modtagestedet have inden ankomst?',
      ['Flere beboere med opkast og diarré','Mistanke om smitsom mave-tarminfektion','Laboratoriebekræftet norovirus','Aktuel svimmelhed og kredsløbsfund'],[0,1,3],
      'Beskriv både patienten og det mulige udbrud. Der er ingen prøve, der fastslår årsagen. Modtageren kan forberede smitteforebyggelse.'),
    'followup-1':info('Medarbejderen fortæller, at der er kommet opkast på håndtaget til det fælles toilet.'),
    'followup-2':{...ask('Hvorfor er håndvask en vigtig del af håndhygiejnen ved mistanke om norovirus?','Håndvask fjerner blandt andet organisk materiale. Håndsprit alene er utilstrækkeligt ved norovirus. Følg den lokale procedure for håndvask og efterfølgende desinfektion.'),...words({1:'Den gør handsker unødvendige ved næste kontakt med opkast',2:'Sæbe inaktiverer alle virus uden hjælp fra skylning'})},
  }),
  'endo-02':review('Egen medicin og problemer med at beholde tabletterne afdækkes hver for sig. Ny påvirkning bruges til at prioritere måling af glukose.',{
    primary:words({4:'Hypernatriæmi på grund af øget natriumretention'}),
    drug:ask('Hvilken lægemiddelgruppe tilhører hendes hydrocortison?','Hydrocortison er et glukokortikoid med en vis mineralokortikoid virkning.'),
    'followup-1':info('Hun fortæller, at hun kastede tabletterne op i morges.'),
    'followup-2':{...info('Hun bliver mere sløv og har nu svært ved at holde øjnene åbne.'),...words({1:'Kortisolmangel øger glukosefrigivelsen fra leveren under akut sygdom',2:'Glukose bruges til direkte at måle kroppens indhold af aldosteron'})},
  }),
  'trauma-02':review('Asymmetrien er undersøgt før den fortolkes. Blodtryksfald og tiltagende åndenød følger nu med på monitoren.',{
    shock:ask('Hvilken mekanisme kan forklare shock, hvis der opbygges overtryk i højre pleurahule?'),
    findings:{...ask('Hvilke fund i forløbet styrker mistanken om trykpneumothorax?'),...words({4:'Lige kraftigt luftskifte på begge sider'})},
    'followup-1':{...info('Cyklisten afbryder nu hvert svar for at trække vejret.',{RF:'38/min'}),
      ...words({1:'Alveolerne øger iltproduktionen',2:'Lungens kapillærer lukker for blodet i begge lunger'})},
    'followup-2':info('Ved næste kontrol er pulsen sværere at mærke.',{BT:'76/48 mmHg',Puls:'140/min'}),
  }),
  'metabolic-01':review('Angst er ikke fastslået som årsag. Nye brystsmerter fører til konkrete prioriteringer, og den sidste pH-vurdering er tydeligt hypotetisk.',{
    'caution':words({1:'Prikken i fingrene gør en psykisk årsag sikker',3:'Den normale iltmætning gør en klinisk undersøgelse overflødig'}),
    'followup-1':{...info('Patienten fortæller nu om trykken i brystet.'),
      ...choose('Hvad vil du prioritere, før du tilskriver symptomerne angst?',
        ['Gentag vurderingen af respiration og kredsløb','Afdæk smertedebut og ledsagesymptomer','Brug iltmætningen alene til at udelukke sygdom','Vurdér behovet for EKG'],[0,1,3],
        'Brystsmerter og hurtig vejrtrækning kan have en alvorlig somatisk årsag. En normal mætning kan ikke alene afgøre det.')},
    'followup-2':{...ask('I en model med isoleret respiratorisk alkalose stiger pCO₂ tilbage mod udgangspunktet. Hvad forventer du så af pH?'),...words({1:'pH stiger længere væk fra normalområdet',2:'pH forbliver forhøjet trods normalisering af kuldioxidtrykket'})},
  }),
  'abd-01':review('Smertens vandring kommer frem i anamnesen. Synsnerve og gammel ankelskade er fjernet som distraktorer. Ny puls bruges ved revurdering.',{
    q1:ask('Patienten peger nederst til højre på maven. Hvad kaldes det ormeformede vedhæng til blindtarmen?'),
    q3:words({2:'Stræk af tarmvæggen uden påvirkning af bughinden',3:'Diffus udspiling af tarmen'}),
    q4:words({3:'Tidspunkt for sidste rutinemæssige tandeftersyn'}),
    'followup-1':{...info('Patienten fortæller, at smerterne bliver værre ved hoste og bevægelse.'),
      ...words({1:'Hoste sænker trykket i bughulen og standser smerten',2:'Bevægelse afbryder signalerne fra bughinden'})},
    'followup-2':{...{...info('Patienten bliver mere mat. Du kontrollerer pulsen igen.',{Puls:'118/min'}),
      ...ask('Hvilken betydning kan ændringen i puls og almentilstand have?')},...words({1:'De bekræfter en betændt blindtarm som den eneste mulighed',2:'De kan erstatte vurderingen af, hvor smerterne sidder'})},
  }),
  'ortho-01':review('Varme og bevægelse frigives ved distal undersøgelse. Et uklart negativt spørgsmål er omskrevet, og nye føleforstyrrelser udløser en konkret prioritering.',{
    'followup-1':words({1:'En følbar puls kan bruges til at måle følesansen',2:'Man kan afgøre, om der er en fraktur ud fra tåbevægeligheden'}),
    q3:words({4:'Bevægelighed i hoften'}),
    q4:{...info('Foden er varm, og du kan mærke puls på fodryggen. Patienten kan bevæge tæerne.'),
      ...choose('Hvad ved du nu om foden?',['Du har tegn på blodforsyning og bevaret bevægelse','Du har udelukket en fraktur','Følesansen er undersøgt med pulskontrollen'],0,
      'En varm fod med puls taler for, at blod når frem. Spørg til ændret følesans, og sammenlign med den anden fod. Der kan stadig være en fraktur.')},
    'followup-2':{...info('Undervejs begynder det at snurre i tæerne.'),
      ...choose('Hvad skal du gøre i forbindelse med den nye ændring?',
        ['Sammenlign følesans og bevægelse på begge sider','Se på hudfarve og temperatur og mærk efter puls igen','Vent med at undersøge foden til ankomst','Giv ændringen og tidspunktet videre'],[0,1,3],
        'Nye føleforstyrrelser kræver en gentaget distal undersøgelse. Sammenlign med de første fund, og reagér på forværring.')},
  }),
  'pacing-01':review('Pacing var både en øvelse og en påstået patientbehandling. Strimlen er nu en separat øvelse. Minutvolumen beregnes på patientens oprindelige puls.',{
    q2:ask('Hvilke fund passer med normal AV-overledning, og hvilke passer med den uafhængige aktivitet på hans EKG?'),
    q3:{...{...info('Se en separat øvelsesstrimmel med pacing. Den er ikke optaget på patienten.'),
      ...ask('Efter hver pacingimpuls ses et bredt QRS. Hvad mangler du for at vurdere mekanisk respons?')},...words({1:'At hver impuls efterfølges af det samme brede kompleks',3:'At frekvensen på skærmen svarer til pacerens indstilling'})},
    q4:ask('Tilbage til patienten. Hvad er det beregnede minutvolumen ved puls 34/min og et antaget slagvolumen på 70 ml?'),
    'followup-1':{...info('Patienten bliver mere sløv, og pulsen er stadig langsom.',{BT:'76/44 mmHg'}),
      ...choose('Hvilke fund gør bradykardien akut bekymrende hos ham?',
        ['Vedvarende hypotension','Tiltagende sløvhed','Pacingspikes på den separate øvelsesstrimmel','Svimmelhed trods hvile'],[0,1,3],
        'Der er tegn på utilstrækkelig perfusion. Reagér efter lokal instruks, tilkald relevant hjælp, og brug kun patientens egne data i vurderingen.')},
    'followup-2':ask('Hvis pacing senere bliver nødvendig, hvilke fund vil bedst understøtte et bedret kredsløb?'),
  }),
  'syncope-01':review('Vidnets oplysninger om forvarsel, varighed og opvågning kommer efter patientens egen beskrivelse. Alarmtegn vurderes særskilt.',{
    q1:words({2:'Kortvarig lokal iskæmi i en enkelt hjernearterie',3:'Et epileptisk udladningsmønster'}),
    'followup-1':{...info('Vidnet fortæller, at patienten klagede over kvalme, var væk i cirka ti sekunder og straks kunne svare bagefter.'),...words({1:'Den kan fastslå blodtrykket i det øjeblik, patienten faldt om',2:'En kort besvimelse udelukker en forbigående arytmi'})},
    'followup-2':choose('Hvilke nye fund vil tale imod en ukompliceret refleksudløst synkope?',
      ['Hurtig tilbagevenden til normal kontakt','Vedvarende konfusion','Ny kraftnedsættelse i den ene arm','Oplysning om hjertebanken lige før kollapset'],[1,2,3],
      'Vedvarende neurologiske udfald og konfusion kræver en anden forklaring. Hjertebanken før episoden kan pege på en arytmi.'),
  }),
  'adrenal-01':review('Akutkort og opkast kommer fra en pårørende. Estimeret MAP følger månedens tryk, og fortsat lav glukose udløser ny prioritering.',{
    'followup-1':words({0:'Optagelsen kan være utilstrækkelig, samtidig med at behovet stiger',1:'Hurtig opkastning efter tabletindtag tyder på hurtig optagelse',2:'Akut sygdom mindsker behovet for kortisol'}),
    q2:words({3:'Isoleret hypernatriæmi ved natriumtab'}),
    'followup-2':{...info('Patienten bliver mere uklar. Din makker måler blodsukkeret igen.',{Glukose:'2,9 mmol/L'}),
      ...choose('Hvilke problemer skal fremhæves i den akutte melding?',
        ['Tilbagevendende opkast med usikker optagelse af medicin','Dokumenteret hyperkaliæmi','Vedvarende lavt blodtryk','Faldende blodsukker og dårligere kontakt'],[0,2,3],
        'Kredsløb og bevidsthed er påvirket, og glukosen falder. Elektrolytforstyrrelser er mulige, men der er ingen kaliumværdi i forløbet.')},
  }),
  'adrenal-01-elev':review('Sammenhængen mellem opkast og væsketab er en rækkefølgeopgave. Tryk og puls følger månedens værdier, og gentagen kontrol prioriteres.',{
    'followup-1':words({0:'Optagelsen kan være utilstrækkelig, samtidig med at behovet stiger',1:'Hurtig opkastning efter tabletindtag tyder på hurtig optagelse',2:'Akut sygdom mindsker behovet for kortisol'}),
    location:words({1:'Under skjoldbruskkirtlen',2:'På hver side af blæren'}),
    loss:sequence('Hvordan kan opkastningerne bidrage til det lave tryk?',[
      'Mindre fyldning af hjertet','Gentagne opkastninger','Lavere slagvolumen','Tab af væske'],[1,3,0,2],
      'Ved væsketab kan mindre blod vende tilbage til hjertet. Lavere fyldning kan sænke slagvolumen.'),
    'followup-2':choose('Hvilke ændringer skal du holde særligt øje med hos denne patient?',
      ['Faldende blodtryk','Lavere blodsukker','Mindre kontakt','Aftagende kvalme og bedre appetit'],[0,1,2],
      'Både det lave tryk og det lave blodsukker kan påvirke bevidstheden. Følg alle tre og reagér straks på forværring.'),
  }),
  'adrenal-01-behandler':review('Kortisolmangel knyttes til det lave blodsukker. Den sidste opgave skelner mellem konkrete fund og endnu ukendte elektrolytter.',{
    'followup-1':words({0:'Optagelsen kan være utilstrækkelig, samtidig med at behovet stiger',1:'Hurtig opkastning efter tabletindtag tyder på hurtig optagelse',2:'Akut sygdom mindsker behovet for kortisol'}),
    feedback:words({0:'Øger både CRH og ACTH',2:'Påvirker ACTH, men ikke CRH'}),
    glucose:words({0:'Leveren danner mindre glukose under stress',1:'Leveren øger sin dannelse af glukose',2:'Musklerne holder op med at optage glukose'}),
    'followup-2':choose('Hvad har du belæg for at melde som fund ved den næste kontakt?',
      ['Hypotension og hurtig puls','Målt natriummangel','Lavt blodsukker','Opkast kort efter indtag af medicin'],[0,2,3],
      'Overlevér de målte værdier og den usikre medicinoptagelse. Man kan mistænke natriumtab, men det er ikke målt her.'),
  }),
  'tonsil-01':review('Tidspunktet seks dage efter operationen er bevaret. Synkning og tiltagende blødning bruges til akut prioritering frem for at gentage samme mekanisme.',{
    'q4':words({2:'Blodtrykket falder først, når hæmoglobinkoncentrationen falder',3:'Et godt blodtryk viser, at der kun er tabt en lille mængde blod'}),
    q3:words({4:'Stigning i cirkulerende blodvolumen'}),
    'followup-1':{...info('Selv om der kun er lidt blod i skålen, bliver patienten ved med at synke.'),...words({1:'Spyttet fortynder blodet og gør det samlede tab mindre',2:'Blødningen må være ophørt, hvis der ikke løber blod ud af munden'})},
    'followup-2':{...info('Nu hoster patienten frisk blod op og virker mere bleg.',{Puls:'124/min',BT:'102/64 mmHg'}),
      ...choose('Hvilke vurderinger haster ved denne ændring?',
        ['Kan patienten holde luftvejen fri for blod?','Er vejrtrækningen effektiv?','Hvad viste vævsprøven fra operationen?','Er perfusionen forværret?'],[0,1,3],
        'Blod i svælget kan true luftvejen. Stigende puls og faldende tryk giver samtidig mistanke om betydeligt blodtab.')},
  }),
  'spine-01':review('Den nye føleforstyrrelse gengives med patientens ord uden at antage et bestemt skadeniveau. Blødning fastholdes som alternativ til neurogent shock.',{
    q4:{...ask('Hvad bør du fortsat undersøge trods mistanke om neurogent shock?'),...words({4:'Gangfunktion ved at lade patienten rejse sig'})},
    'followup-1':{...info('Han siger nu, at han næsten ikke kan mærke, når du rører hans fødder.'),...words({1:'Det fastlægger niveauet for en eventuel fraktur',2:'Det taler for, at skaden er begrænset til underbenene'})},
    'followup-2':{...info('En kollega på stedet fortæller, at manden også ramte venstre side af maven i faldet.'),
      ...words({1:'Bradykardi udelukker samtidig hypovolæmi',2:'Varm hud viser, at blodvolumen er normal'})},
  }),
  'mening-01':review('Casen åbner med faresignaler og hastegrad frem for navnet på bakterien. Smitteoplysninger gives sammen med klinisk udvikling.',{
    'followup-2':words({1:'Smitteoplysninger træder i stedet for den kliniske vurdering',2:'Smitteoplysninger identificerer den præcise bakterieart'}),
    q1:choose('Hvilke fund får dig til straks at reagere på mulig alvorlig infektion?',
      ['Hudblødninger, der ikke blegner ved tryk','Forvirring og hurtig forværring','At patienten bor på kollegium som eneste fund','Lavt blodtryk og høj puls'],[0,1,3],
      'Reagér akut på mulig meningokoksygdom med sepsis. Vent ikke på en fuld samling af klassiske tegn eller en bekræftende prøve.'),
    q3:words({2:'Øget nedbrydning af pigment i huden',3:'Forhøjet CO₂-udskillelse ved hurtig respiration'}),
    q4:choose('Hvilke oplysninger er særligt vigtige at overlevere ved denne mistanke?',
      ['Hvor hurtigt det er gået tilbage','Hudblødninger og reaktion på tryk','En sikker artsbestemmelse ud fra hudens udseende','Påvirkning af kredsløb og bevidsthed'],[0,1,3],
      'Forløb, hudfund og påvirkning af organer er centrale. Hudblødninger kan ikke alene afgøre, hvilken mikroorganisme der er tale om.'),
    'followup-1':{...info('Patienten åbner nu kun øjnene, når du taler højt.',{BT:'82/48 mmHg',Puls:'140/min'}),...words({1:'Kontaktgraden kan bruges til at skelne virus fra bakterier',2:'Forværring i kontakt viser, at kredsløbet er stabiliseret'})},
  }),
  'aorta-01':review('Aneurismet bliver kendt gennem sygehistorien. Shockindeks er kontrolleret. Senere forværring underbygges af en ny måling.',{
    q2:{...ask('Hvor kan en blødning fra et bristet abdominalt aortaaneurisme blandt andet samle sig?'),
      ...words({2:'I hjertesækken omkring aortaroden',3:'I pleurahulen over lungespidsen'})},
    'followup-1':info('Han bliver mere bleg og svarer langsommere end før.',{BT:'76/44 mmHg',Puls:'124/min'}),
    'followup-2':choose('Hvad skal især fremgå af den akutte melding?',
      ['Pludselig ryg- og mavesmerte','Kendt abdominalt aortaaneurisme','Tiltagende kredsløbspåvirkning','Billeddiagnostisk bekræftet ruptur'],[0,1,2],
      'Meld mistanke om ruptur med de konkrete fund og deres udvikling. Diagnosen er endnu ikke billeddiagnostisk bekræftet.'),
  }),
  'seizure-01':review('Anfaldets varighed kommer fra et vidne. Første blodsukker er flyttet til den faktiske måling. Ét anfald sidestilles ikke med epilepsi.',{
    q1:ask('Hvad kaldes et anfald udløst af forbigående, abnorm elektrisk aktivitet i hjernen?','Et epileptisk anfald kan opstå som led i akut sygdom. Et enkelt anfald er ikke i sig selv ensbetydende med, at patienten har epilepsi.'),
    q4:choose('Hvilke mulige udløsere vil du undersøge nærmere?',
      ['Lavt blodsukker','Forgiftning eller abstinenser','Infektion eller feber','Normalt blodsukker målt efter anfaldet'],[0,1,2],
      'Glukoseforstyrrelser, forgiftning, abstinenser, infektion og elektrolytforstyrrelser kan udløse anfald.'),
    'followup-1':{...{...info('Patienten virker fortsat søvnig. I kontrollerer blodsukkeret.',{Glukose:'5,8 mmol/L'}),
      ...ask('Hvorfor er det relevant at måle blodsukkeret efter kramper?')},...words({1:'En normal værdi bekræfter diagnosen epilepsi',2:'Blodsukkeret viser, hvor længe anfaldet varede'})},
    'followup-2':info('Ved næste kontakt kan patienten fortælle, hvor I er, og genkende sin ven.'),
  }),
  'head-01':review('Første kontakt og senere forværring adskilles tydeligt. Modelberegning af CPP bruger antaget ICP og et særskilt hypotetisk blodtryksfald.',{
    q4:ask('Hvilke forhold er vigtige at forebygge eller opdage, fordi de kan forværre hjerneskaden?'),
    'followup-1':{...info('Ved næste kontrol reagerer patienten kun kort på smertepåvirkning og svarer ikke på tiltale.'),...words({1:'For at skelne mellem de enkelte blødningsrum uden scanning',2:'For at aflæse det præcise tryk i kraniet hos patienten'})},
    'followup-2':ask('I en separat model falder patientens blodtryk, mens ICP er uændret. Sæt de mulige følger i rækkefølge.'),
  }),
  'arrest-01':review('VF genkendes på strimlen med billedalternativ. Holdets stød og fortsat HLR er beskrevet før næste analyse. Den sidste opgave handler om den aktuelle PEA.',{
    q1:ask('Hvilket hjertekammer sender normalt iltet blod ud i det store kredsløb, som kompressionerne nu skal understøtte?'),
    q2:{imageKey:'ekg_img_vf_2',...info('Elektroderne sidder fast. I holder kort pause i kompressionerne for at analysere rytmen.'),
      ...ask('Hvilken rytme viser strimlen?','De kaotiske udsving uden organiserede QRS-komplekser passer med ventrikelflimren. Det er en stødbar rytme ved hjertestop.')},
    'organized-after-vf':info('Holdet afgiver et stød og genoptager straks hjertelungeredningen. Ved næste planlagte analyse ser I den nye rytme. Der er fortsat ingen puls eller andre livstegn.'),
    q4:{...ask('Hvad forklarer, at den nye rytme ikke er nok til at bekræfte, at kredsløbet er vendt tilbage?'),...words({2:'Der skal ses en stødpuls på EKG, før hjertet kan slå',3:'EKG viser iltmætning frem for hjertets elektriske aktivitet'})},
    'followup-1':{...info('Brystkompressionerne er genoptaget. Din makker gør klar til at afløse.'),...words({1:'Pauser får hjertet til at bruge mere ilt, fordi trykket stiger',2:'Luftskiftet i lungerne øges for meget under pausen'})},
    'followup-2':choose('Hvilke handlinger passer til patientens aktuelle situation med organiseret rytme uden puls?',
      ['Fortsæt effektiv hjertelungeredning','Afgiv et stød på den organiserede rytme','Led efter reversible årsager','Begræns pauser ved skift af person til kompressioner'],[0,2,3],
      'Pulsløs elektrisk aktivitet er ikke stødbar. Fortsæt HLR, og søg reversible årsager efter gældende algoritme. Den første rytme var stødbar, men det er den aktuelle rytme, der afgør næste handling.'),
  }),
  'peds-02':review('Tiltagende udtrætning vises med nye kliniske fund og et fald i respirationsfrekvens. Regneøvelserne beskriver ikke behandling.',{
    q1:words({2:'De små luftveje holdes stive af ekstra brusk',3:'En mindre diameter nedsætter modstanden'}),
    q2:choose('Hvad er den mest nærliggende risiko ved vedvarende lav iltmætning og dårligt luftskifte hos barnet?',
      ['Hjertestop som følge af respirationssvigt og hypoksi','En primær blodprop i en kranspulsåre','En isoleret muskelkrampe uden påvirkning af kredsløbet'],0,
      'Hos børn kan respirationssvigt og hypoksi føre til hjertestop. Reagér tidligt på dårlig kontakt, lav mætning og utilstrækkelig ventilation.'),
    q4:ask('Regneeksempel med RF 48/min og antaget tidalvolumen 100 ml. Hvad bliver minutventilationen i L/min?'),
    'followup-1':info('Ved næste vurdering er indtrækningerne mindre tydelige. Barnet er mere sløvt og trækker vejret overfladisk.',{RF:'32/min','SpO₂':'86 %'}),
  }),
  'hygiene-02':review('Risikovurderingen begynder før tæt kontakt. Patientens egen temperatur er markeret som hjemmemåling. Rejse er ikke en diagnose.',{
    'q3':words({4:'Blodtype som mål for smitteperiodens længde'}),
    'q4':words({2:'Temperaturen ved den første måling',3:'Rejsemålet uden oplysninger om eksponeringen'}),
    q2:info('Patienten kom hjem for tre dage siden. Feberen begyndte i går aftes.'),
    'followup-1':{...info('To andre i rejsegruppen har ifølge patienten fået feber det seneste døgn.'),...words({1:'Den kan afgøre, hvor lang inkubationstiden er',2:'Den viser, at det drejer sig om luftbåren smitte'})},
    'followup-2':choose('Hvad skal modtageren have at vide på forhånd?',
      ['Mulig smitterisiko og hvilken kontakt der er oplyst','At en bestemt infektion er bekræftet','Hvilke symptomer patienten har, og hvornår de begyndte','Rejsemål og relevante datoer, når de er afklaret'],[0,2,3],
      'Forhåndsbesked gør det muligt at planlægge sikker modtagelse efter lokale retningslinjer. Flere syge er ikke bevis for én bestemt diagnose.'),
  }),
  'burn-01':review('Skaden er præcist afgrænset nær håndleddet. Væsketab er en sammenligning med større forbrændinger, ikke et fund hos denne patient.',{
    'q4':words({2:'De dybeste hudlag indeholder flest smertereceptorer',3:'Smerternes styrke afspejler udelukkende det skadede areal'}),
    q3:ask('Hvordan kan en langt større forbrænding end den, du ser her, påvirke det cirkulerende volumen?'),
    'followup-1':info('Patienten fortæller, at det varme vand gennemvædede ærmet, før trøjen kom af.'),
    'followup-2':{...info('Hævelsen når nu ned til håndleddet.'),
      ...choose('Hvad vil du kontrollere i hånden neden for skaden?',
        ['Følesans i fingrene','Hudfarve og blodforsyning','Bevægelighed af fingrene','Smertetal som eneste mål for dybden'],[0,1,2],
        'Hævelse og vævsskade kan påvirke funktion, følesans og distal cirkulation. Sammenlign med den anden hånd og følg udviklingen.')},
  }),
  'cold-01':review('Kernetemperaturen var vist fra start og skulle blot kopieres. Den frigives først efter måling og bruges til at beregne afstand til 35 °C.',{
    'followup-2':words({1:'Hjertets elektriske aktivitet bliver hurtigere ved lavere temperatur',2:'Kroppens celler bruger mere ilt, når deres aktivitet hæmmes'}),
    q4:{...info('Holdet har nu målt kernetemperaturen med et termometer til lave temperaturer.',{'Kernetemperatur':'32,5 °C'}),
      isNew:{id:'',kind:'scale',min:0,max:10,step:0.5,answer:2.5,tolerance:0.01,unit:'°C',
        prompt:'Hvor mange grader ligger kernetemperaturen under grænsen på 35 °C?',
        explanation:'35,0 − 32,5 = 2,5 °C. Vurdér altid temperaturen sammen med bevidsthed og kredsløb.'}},
    'followup-1':info('I skal nu beskytte patienten mod yderligere afkøling på den våde jord.'),
  }),
  'electric-01':review('Området erklæres sikkert før kontakt. Strømvej og hjertebanken knyttes til konkret anamnese og rytmevurdering.',{
    'q3':words({4:'Hudrødme som sikkert mål for skadens omfang'}),
    'q4':words({2:'Det tyder på, at kun overhuden kan være skadet',3:'Det angiver, hvor høj spændingen var'}),
    'followup-1':words({0:'Den peger på, hvilke dele af kroppen strømmen kan have passeret',1:'Den fortæller, hvor længe patienten var i kontakt med strømkilden',2:'Den kan bruges til at beregne strømstyrken uden andre oplysninger'}),
    q1:ask('Hvilken elektrisk egenskab måles i ohm og begrænser strømmen gennem vævet i en simpel model?'),
    q2:{...info('Hjertebanken fortsætter. Nu føles pulsen uregelmæssig.'),
      isNew:{id:'',kind:'short',prompt:'Hvilken undersøgelse af hjertets elektriske aktivitet er relevant nu? Skriv forkortelsen.',
        correct:'EKG',accepted:['ECG','elektrokardiogram','elektrokardiografi','12-aflednings-EKG','12-aflednings EKG','12 aflednings EKG'],
        explanation:'EKG kan vise rytmeforstyrrelser efter strømgennemgang. Undersøg også patienten for andre skader.'}},
    'followup-2':choose('Hvilke forhold er vigtige at overlevere for den videre risikovurdering?',
      ['Mulig strømvej fra hånd til hånd','Hjertebanken efter episoden','Spænding og kontaktvarighed, hvis de kan afklares','Konklusionen om, at et lille mærke udelukker dybere skader'],[0,1,2],
      'Strømvej, spænding, varighed, symptomer og mulige følgeskader er væsentlige. Hudmærket viser ikke sikkert, hvor strømmen er gået.'),
  }),
  'geriatric-01':review('Renal udskillelse er knyttet til ét præparat. Halveringstiden er hypotetisk. Den akutte ændring bekræftes af en person, der kender patienten.',{
    q1:ask('Hvad kan ske med det præparat, der hovedsageligt udskilles gennem nyrerne, hvis renal clearance falder ved uændret dosering?'),
    q3:ask('I en model er halveringstiden 8 timer. Hvor lang tid går der, før 25 % af en enkelt dosis er tilbage?'),
    'followup-1':{...info('Datteren fortæller, at patienten i går selv købte ind og havde styr på alle aftaler.'),...words({1:'Den viser, at præparatet er årsag til symptomerne',2:'Den gør det usandsynligt, at der er tilstødt akut sygdom'})},
    'followup-2':{...{...info('Hjemmeplejen finder datoen for medicinændringen. Dosis blev sat op for tre dage siden.'),
      ...ask('Hvad bidrager tidspunktet for dosisændringen med?')},...words({1:'Den dokumenterer størrelsen af lægemiddelkoncentrationen',2:'Den fastslår lægemidlets halveringstid hos patienten'})},
  }),
  'psyche-01':review('Patientens egne ord bruges uden at bekræfte en diagnose. Roligere kontakt følger en konkret ændring i kommunikationen. Somatiske årsager prioriteres.',{
    'q4':words({1:'Begge medarbejdere stiller spørgsmål på skift uden pauser',3:'En detaljeret diskussion af, om stemmerne er virkelige'}),
    q2:{...info('Patienten spørger dig, om du også kan se nogen uden for vinduet.'),
      ...choose('Hvilket svar anerkender følelsen uden at bekræfte, at nogen holder øje?',
        ['Jeg kan se, at du er bange. Hvad vil hjælpe dig med at føle dig mere tryg?','Vi holder øje med dem for dig.','Du behøver ikke være bange. Der er jo ingen derude.'],0,
        'Sæt ord på frygten uden at tilslutte dig eller afvise patientens oplevelse. Giv plads og aftal næste skridt.')},
    q3:choose('Hvilke akutte somatiske forklaringer bør du blandt andet overveje?',
      ['Lavt blodsukker','Forgiftning','En tidligere psykiatrisk diagnose som bevis på årsagen','Infektion eller iltmangel'],[0,1,3],
      'Akut ændret adfærd kan have flere årsager. Afklar bevidsthed, vejrtrækning, kredsløb, blodsukker og mulig eksponering, når det er sikkert.'),
    'followup-1':{...info('Din makker træder lidt tilbage. Da kun én taler, standser patienten op og lytter.'),...words({1:'De fastslår årsagen til de stemmer, patienten oplever',2:'De gør en efterfølgende risikovurdering unødvendig'})},
    'followup-2':{...{...info('Vennen fortæller, at patienten har virket syg og næsten ikke spist i to dage.'),
      ...ask('Hvorfor er det særlig vigtigt at fortsætte med en somatisk vurdering nu?')},...words({1:'Manglende madindtag peger udelukkende på en psykiatrisk forklaring',2:'Vitale værdier kan skelne sikkert mellem de psykiatriske diagnoser'})},
  }),
  'birth-01':review('Tiltagende pressetrang beskrives i rækkefølge. Overgangen til lungeventilation er en forberedende opgave, uden at barnet pludselig er født.',{
    q3:info('Hun spørger, hvad der normalt sker fra de første veer, til moderkagen er født.'),
    q4:ask('Hvilket hormon fra hypofysens baglap kan forstærke veerne?'),
    'followup-1':{...info('Veerne kommer nu tættere, og hun fortæller, at hun får trang til at presse.'),
      ...choose('Hvilke forhold bør du afklare med det samme?',
        ['Om barnet er synligt på vej','Hvor tæt veerne kommer, og om pressetrangen tager til','Om sidste barn blev født hurtigt','Om barnet allerede har skiftet til lungeventilation'],[0,1,2],
        'Tiltagende pressetrang kan betyde, at fødslen er nært forestående. Afklar progression og behov for hjælp til mor og barn.')},
    'followup-2':{...ask('Du forbereder dig på, at barnet kan blive født her. Hvad sker der normalt ved de første effektive vejrtrækninger?'),...words({1:'Blodgennemstrømningen i lungerne falder, når barnet trækker vejret',2:'Lungekarrene trækker sig sammen, så mindre blod når alveolerne'})},
  }),
  'obst-02':review('Eklampsi behandles som hypotese. Beregningen af MAP er kontrolleret. Nye synsforstyrrelser og gentaget tryk indgår i hastemeldingen.',{
    q3:ask('Hvis hun udvikler kramper som følge af præeklampsi, hvad kaldes tilstanden så?'),
    q4:ask('Brug den første måling til at estimere MAP som (systolisk tryk + 2 × diastolisk tryk) / 3. Angiv én decimal.'),
    'followup-1':{...info('Hun fortæller nu, at hun også ser mørke pletter. Ved kontrol er blodtrykket fortsat højt.',{BT:'172/112 mmHg'}),...words({1:'Det tyder på, at det høje tryk er normalt i denne graviditetsuge',2:'Det gør en truende eklampsi mindre sandsynlig'})},
    'followup-2':choose('Hvilke oplysninger er centrale i din akutte melding?',
      ['Graviditetsuge og de gentagne høje blodtryk','En bekræftet urinprøve med protein','Hovedpine og forværrede synsforstyrrelser','Smerter under højre ribbenskant'],[0,2,3],
      'Kombinationen giver mistanke om alvorlig præeklampsi. Der foreligger ingen urinprøve. Meld de konkrete faresignaler straks.'),
  }),
  'renal-02':review('Kalium på 6,8 mmol/L var vist som fremtidigt laboratoriesvar ved ankomst. Det frigives nu via lægen. EKG kan ikke afkræfte alvorlig hyperkaliæmi.',{
    q1:{...ask('Hvilken betydning kan nedsat nyrefunktion have for kaliumbalancen?'),
      ...words({1:'Nyrerne kan udskille mindre kalium',2:'Nyrerne begynder at danne kalium',3:'Kalium forsvinder fra kroppen uden udskillelse'})},
    q2:{...info('Egen læge ringer med et akut svar på dagens blodprøve.',{Kalium:'6,8 mmol/L'}),...words({2:'Gør det mere negativt'})},
    q4:words({4:'Et snævrere QRS som tegn på hurtigere ventrikulær ledning'}),
    'followup-1':{...info('Din makker har taget et EKG. Det viser langsom rytme uden sikre karakteristiske forandringer i T-takker eller kammerkomplekser.'),
      ...choose('Hvordan påvirker EKG’et din vurdering af prøvesvaret?',
        ['Jeg vil afvente typiske EKG-forandringer','Jeg reagerer akut på prøvesvar og klinik trods manglende typiske tegn','Jeg tolker det høje kalium som en dokumenteret prøvetagningsfejl'],1,
        'Alvorlig hyperkaliæmi kan forekomme uden de klassiske EKG-forandringer. Håndtér risikoen akut efter lokal instruks.')},
  }),
  'drug-02':review('Bevidst regneøvelse uden melding. Tre styrker introduceres enkeltvis. Volumenerne 3 ml, 0,6 ml og 2 ml er efterregnet for 6 mg.',{
    q2:{...info('På den første øvelsesampul står der to milligram pr. milliliter.'),...ask('Indstil volumen, så du får 6 mg af den første øvelsesopløsning.')},
    q3:{...info('Du tager nu den anden øvelsesampul. Styrken er ti milligram pr. milliliter.'),...ask('Hvor mange ml skal du nu bruge for at få samme dosis på 6 mg?')},
    'followup-1':info('Instruktøren viser en tredje øvelsesampul med tre milligram pr. milliliter.'),
    'followup-2':sequence('Sæt enhedskontrollen i rækkefølge fra ordination til kontrol af den optrukne mængde.',
      ['Gang det optrukne volumen med styrken','Find dosis i mg og styrken i mg/ml','Sammenlign den beregnede mængde i mg med ordinationen','Del dosis med styrken for at finde ml'],[1,3,0,2],
      'Dosis divideret med styrke giver ml. Gang tilbage med styrken for at kontrollere den samlede mængde i mg. Følg derudover den gældende medicininstruks.'),
  }),
  'drug-03':review('Medicinændringen afsløres gennem samtalen, ikke i titlen. Stillingsafhængige symptomer er anamnese, ikke en gennemført ståtest.',{
    q2:words({3:'Ændring af optagelsen fra tarmen'}),
    q4:choose('Hvad vil du afklare for at vurdere mulig påvirkning fra medicinen?',
      ['Seneste dosis og tidspunkt','Om præparater eller doser er ændret','En ældre, ikke ajourført medicinliste som eneste oplysning','Andre præparater og mulige årsager til svimmelheden'],[0,1,3],
      'Sammenhold den samlede medicinliste og tidsforløbet med andre mulige årsager, eksempelvis væsketab.'),
    'followup-1':{...info('Patienten finder en ny æske. Svimmelheden begyndte dagen efter, at endnu et blodtrykssænkende præparat blev lagt til.'),...words({1:'Det bekræfter, hvilket enkelt præparat der er årsagen',2:'Det kan erstatte gennemgang af resten af medicinlisten'})},
    'followup-2':{...{...info('Patienten fortæller, at svimmelheden plejer at lette i liggende stilling.'),
      ...ask('Hvorfor er det relevant at spørge, hvordan symptomerne ændrer sig med stillingen?')},...words({1:'Oprejsning flytter mere blod fra benene til hjertet',2:'Bedring i liggende stilling bekræfter en arytmi'})},
  }),
  'bariatric-01':review('Nedladende svar og absurde mekanismer er fjernet. Eleven afklarer patientens erfaringer og planlægger en fælles, sikker transport.',{
    q2:{...ask('Hvordan kan et øget tryk fra bughulen i rygleje mindske lungernes funktionelle residualkapacitet?'),
      ...words({2:'Diafragma skubbes ned mod bækkenet',3:'Brystkassen udvides mere efter en almindelig udånding'})},
    q4:choose('Hvilket spørgsmål giver patienten mulighed for selv at beskrive, hvad der hjælper vejrtrækningen?',
      ['Skal vi gøre som ved sidste transport?','Hvilken stilling gør det lettest for dig at få luft?','Kan vi køre, når jeg har lagt båren fladt?'],1,
      'Et åbent spørgsmål giver patienten mulighed for at beskrive egne behov. Aftal en sikker løsning sammen.'),
    'followup-1':{...info('Patienten fortæller, at det hjælper at sidde mere oprejst.'),
      ...words({1:'Rygleje og siddende stilling kræver samme muskelarbejde',2:'Større tryk på diafragma øger pladsen i brystkassen'})},
    'followup-2':choose('Hvad skal være afklaret, inden I begynder forflytningen?',
      ['Om udstyret har plads og tilstrækkelig kapacitet','Om patientens vejrtrækning kan følges undervejs','Om der er brug for flere hænder','Om vægten kan forklare alle symptomer uden flere undersøgelser'],[0,1,2],
      'Planlæg en sikker forflytning med passende udstyr og hjælpere. Aftal en stilling med patienten og følg respirationen undervejs.'),
  }),
  'comm-01':review('Et konkret bevidsthedsfald og en aktuel puls danner grundlag for overleveringen. Umiddelbar hjælp prioriteres før den strukturerede gennemgang.',{
    q1:ask('Mens patienten får akut hjælp, skal du give en kort overlevering. Hvad hører til hvor i ISBAR?'),
    q2:ask('Hvad har du observeret eller målt, og hvad er din fortolkning?'),
    q3:ask('I skal sikre jer, at den vigtige besked er forstået. Sæt leddene i en lukket kommunikationssløjfe i rækkefølge.'),
    q4:choose('Hvilken besked beskriver forværringen mest præcist?',
      ['Patienten har ændret sig lidt siden før.','For to minutter siden svarede patienten. Nu er der ingen reaktion på tiltale.','Jeg tror, det er et kredsløbsproblem.'],1,
      'To tidsfæstede observationer viser tydeligt, hvor hurtigt tilstanden har ændret sig. En forklaring kan vente, indtil de aktuelle fund er givet videre.'),
    'followup-1':info('Modtageren spørger, om patienten stadig svarer på tiltale. Den vigtigste ændring er ikke blevet opfanget.'),
    'followup-2':{...info('Du gentager meldingen. Modtageren siger, at patienten har været uden kontakt under hele transporten.'),
      ...choose('Hvordan lukker du samtalen, så tidsforløbet bliver korrekt?',
        ['Bekræft, da patienten nu er uden kontakt','Gentag hele sygehistorien uden at rette tidspunktet','Korrigér tidspunktet og bed modtageren gentage ændringen igen'],2,
        'Ved misforståelse skal afsenderen korrigere og sikre en ny bekræftelse. Patienten kunne svare for to minutter siden.')},
  }),
};

function editStep(step:Step, edits:Edit, initial?:string):Step {
  const {isNew,text,accepted,...patch}=edits;
  const result:Step = {
    update:step.update, vitalsUpdate:step.vitalsUpdate, imageKey:step.imageKey,
    ...(isNew??step), id:step.id, ...patch
  };
  if(initial) result.update = [initial,edits.update].filter(Boolean).join(' ');
  if(text && 'options' in result) result.options=result.options.map(o=>text[o.id] ? {...o,text:text[o.id]}:o);
  if(accepted && result.kind==='short')result.accepted=[...result.accepted,...accepted];
  return result;
}

export function acuteJourney(c: PatientCase): PatientCase | undefined {
  const scene=episodes[c.familyId??c.id];
  if(!scene)return undefined;
  const {title,dispatch,intro,vitals,history,takeaway,sources,pending,visual}=scene;
  const revision=reviews[c.id];
  if(!revision)throw new Error('Missing clinical review: '+c.id);
  const steps=c.steps.map((s,i)=>editStep(s,{...scene.edits?.[s.id],...revision.edits?.[s.id]},i===0?history:undefined));
  const links=[...sources.map(k=>refs[k]), ...c.sources];
  return {...c,title,dispatch,intro,steps,takeaway,vitals:vitals??c.vitals,
    sources:links.filter((s,i)=>links.findIndex(v=>v.url===s.url)===i),
    review:{change:revision.change,pending,visual}};
}
