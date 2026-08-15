/* ============================================================
   QUI DÉCIDE QUOI — répartition des compétences en Belgique,
   et voies d'interpellation citoyenne.

   « Beaucoup de campagnes échouent parce que la cible est mal
   identifiée » (outil 4). Ce fichier existe pour ça.

   Vérifié en août 2026 sur les sources listées dans SOURCES.
   Les points qui n'ont pas pu être confirmés portent la mention
   « à vérifier » : ils sont affichés comme tels dans l'interface
   plutôt que devinés. Le droit institutionnel belge bouge —
   revoyez ce fichier avant toute campagne qui en dépend.
   ============================================================ */

// Recherche factuelle — compétences institutionnelles belges et voies de recours citoyennes
// Belgique francophone. Sources consultées le 2026-08-15 (voir SOURCES).
// Champs marqués "à vérifier" = point non confirmé par une source primaire au moment de la recherche.
// Ne pas deviner ces valeurs : les vérifier avant publication.

export const NIVEAUX = [
  {
    cle: "commune",
    nom: "Commune",
    organe: "Conseil communal et collège communal (bourgmestre et échevin·es)",
    elu: "Conseil communal élu tous les 6 ans ; le collège (bourgmestre + échevin·es) est issu du pacte de majorité",
    decide: [
      "voirie et entretien des routes communales",
      "permis d'urbanisme de première ligne",
      "propreté publique et collecte des déchets ménagers",
      "aide sociale via le CPAS",
      "état civil et registre de population",
      "police locale (zone de police, sous l'autorité du bourgmestre)",
      "enseignement communal (réseau organisé par la commune)",
      "petite enfance : crèches communales",
      "taxes et redevances communales",
      "aménagement de l'espace public local (zones 30, pistes cyclables locales)",
      "permis d'environnement de classe 3",
      "cimetières et cultes reconnus"
    ],
    piege: "Le bourgmestre dirige la police locale mais ne fait pas la loi pénale ni la Justice (fédéral). La commune gère les voiries communales, pas les routes régionales (N) ni les autoroutes. Un·e échevin·e de la mobilité ne finance pas une ligne de bus : le réseau TEC/STIB est régional."
  },
  {
    cle: "province",
    nom: "Province",
    organe: "Conseil provincial, collège provincial (députation permanente) et gouverneur",
    elu: "Conseil provincial élu tous les 6 ans ; le gouverneur est nommé par le Gouvernement régional, il n'est pas élu",
    decide: [
      "enseignement provincial",
      "infrastructures sportives et culturelles supracommunales",
      "développement économique local",
      "appui technique et administratif aux communes",
      "coordination de la sécurité civile via le gouverneur"
    ],
    piege: "La Région de Bruxelles-Capitale n'a pas de province : les compétences provinciales y sont exercées par la Région, la Cocom ou la Cocof selon la matière. Un dossier de réforme/suppression des provinces wallonnes est en discussion politique récurrente — vérifier son état à la date de la demande, à vérifier au cas par cas."
  },
  {
    cle: "region_wallonne",
    nom: "Région wallonne",
    organe: "Gouvernement wallon (ministre compétent) et Parlement de Wallonie",
    elu: "Parlement de Wallonie élu tous les 5 ans ; le Gouvernement wallon en est issu",
    decide: [
      "logement et bail d'habitation",
      "aménagement du territoire et permis (recours, grands projets)",
      "environnement et permis d'environnement",
      "énergie : distribution, primes, renouvelable",
      "agriculture et développement rural",
      "économie, emploi (Forem), aides à l'emploi, contrôle de la disponibilité des chômeurs",
      "transport en commun (TEC) et routes régionales",
      "eau, déchets",
      "tutelle sur les communes et provinces",
      "tourisme",
      "bien-être animal"
    ],
    piege: "Les allocations de chômage restent fédérales (ONEM) ; seuls le contrôle de disponibilité et l'accompagnement (Forem) sont régionaux depuis la 6e réforme de l'État. Les routes communales, même en zone rurale, restent communales."
  },
  {
    cle: "region_bruxelles",
    nom: "Région de Bruxelles-Capitale",
    organe: "Gouvernement de la Région de Bruxelles-Capitale (ministre compétent) et Parlement bruxellois ; matières bicommunautaires via la Commission communautaire commune (Cocom), matières francophones via la Commission communautaire française (Cocof)",
    elu: "Parlement bruxellois élu tous les 5 ans",
    decide: [
      "logement",
      "urbanisme et permis d'urbanisme",
      "mobilité (STIB, plan régional de mobilité)",
      "environnement et propreté publique (Bruxelles-Propreté)",
      "énergie et aménagement du territoire",
      "économie et emploi (Actiris)",
      "pompiers et aide médicale urgente (SIAMU)",
      "tutelle sur les 19 communes bruxelloises"
    ],
    piege: "L'aide aux personnes (maisons de repos, aide sociale, politique familiale) et la santé préventive à Bruxelles relèvent le plus souvent de la Cocom ou de la Cocof, pas directement de la Région ni de la Fédération Wallonie-Bruxelles : identifier le bon organe selon la matière avant d'agir."
  },
  {
    cle: "fwb",
    nom: "Communauté française — Fédération Wallonie-Bruxelles",
    organe: "Gouvernement de la Fédération Wallonie-Bruxelles (ministre compétent) et Parlement de la Fédération Wallonie-Bruxelles",
    elu: "Parlement composé des député·es du Parlement wallon (groupe linguistique français) et de 19 député·es du Parlement bruxellois (groupe linguistique français)",
    decide: [
      "enseignement obligatoire et supérieur",
      "petite enfance (ONE : agrément des milieux d'accueil)",
      "aide à la jeunesse",
      "culture et audiovisuel (RTBF)",
      "sport : agrément des fédérations sportives (Adeps)",
      "santé préventive et promotion de la santé",
      "enseignement de promotion sociale",
      "maisons de justice"
    ],
    piege: "La Fédération Wallonie-Bruxelles n'a pas de territoire propre à Bruxelles : une partie de ses compétences y est exercée par la Cocof. Ne pas confondre 'Communauté française' (l'entité institutionnelle) et 'Wallonie' (la Région) : deux pouvoirs distincts, deux gouvernements et deux parlements."
  },
  {
    cle: "federal",
    nom: "État fédéral",
    organe: "Gouvernement fédéral (Premier ministre et ministres) et Chambre des représentants ; Sénat pour certaines matières",
    elu: "Chambre des représentants élue tous les 5 ans ; le gouvernement est issu d'une coalition",
    decide: [
      "sécurité sociale : pensions, soins de santé (INAMI), indemnités maladie-invalidité",
      "justice, code pénal, police fédérale",
      "défense et affaires étrangères",
      "fiscalité fédérale : impôt des personnes physiques (base), TVA, impôt des sociétés",
      "dette publique",
      "SNCB (train)",
      "nucléaire et énergie offshore",
      "asile et migration (Fedasil, CGRA, Office des étrangers)",
      "droit du travail et sécurité sociale des travailleurs",
      "protection des consommateurs, monnaie"
    ],
    piege: "Les allocations familiales, historiquement fédérales, sont transférées aux entités fédérées depuis la 6e réforme (mise en œuvre effective 2019) : ne plus les classer comme compétence fédérale. La police locale dépend du bourgmestre, mais la loi organique et le financement structurel restent fédéraux."
  },
  {
    cle: "europe",
    nom: "Union européenne",
    organe: "Commission européenne, Parlement européen, Conseil de l'Union européenne",
    elu: "Parlement européen élu tous les 5 ans au suffrage direct ; la Commission est désignée par le Conseil européen et approuvée par le Parlement",
    decide: [
      "marché intérieur et concurrence",
      "politique agricole commune (PAC)",
      "politique commerciale",
      "normes environnementales et climatiques, protection des données (RGPD)",
      "protection des consommateurs",
      "directives sociales et de droit du travail",
      "fonds structurels et de cohésion",
      "normes communes en matière d'asile",
      "monnaie (zone euro)"
    ],
    piege: "L'UE fixe surtout des normes (règlements et directives) que les Régions, Communautés et l'État doivent transposer ou appliquer : le levier d'action concret est souvent au niveau de la transposition nationale/régionale, pas seulement à Bruxelles ou Strasbourg."
  }
];

// 6e réforme de l'État : accord institutionnel de 2011-2012, mise en œuvre à partir du
// 1er janvier 2014-2015 et jusqu'en 2019 pour certains volets (ex. allocations familiales).
// Transferts principaux : emploi (contrôle de disponibilité, aides à l'emploi),
// santé (maisons de repos, infrastructures hospitalières, prévention), aide aux personnes âgées,
// allocations familiales, bien-être animal, une partie de la politique agricole,
// justice (maisons de justice), sécurité routière.
// Source : uvcw.be (art-1402), à recouper avec le texte légal du décret wallon de mise en œuvre.

export const SUJETS = [
  {
    sujet: "Pistes cyclables et aménagement de voirie",
    niveaux: ["commune", "region_wallonne", "region_bruxelles"],
    detail: "Sur voirie communale, la commune décide (échevin·e de la mobilité/des travaux). Sur voirie régionale (routes N, grands axes), c'est la Région (SPW Mobilité et Infrastructures en Wallonie, Bruxelles Mobilité à Bruxelles) qui décide et finance.",
    piege: "Une piste cyclable peut sembler locale mais longer une route régionale : viser alors la Région, pas la commune."
  },
  {
    sujet: "Transports en commun",
    niveaux: ["region_wallonne", "region_bruxelles"],
    detail: "Le réseau TEC (Wallonie) et la STIB (Bruxelles) sont des sociétés publiques régionales pilotées par le ministre régional de la Mobilité.",
    piege: "Le train (SNCB) relève du fédéral, pas de la Région : confusion fréquente entre bus/tram régional et train fédéral."
  },
  {
    sujet: "Qualité de l'air",
    niveaux: ["region_wallonne", "region_bruxelles", "federal", "europe"],
    detail: "Les permis d'environnement et les zones de basses émissions (LEZ) sont régionaux. Les normes de carburants et de véhicules relèvent en partie du fédéral et de l'UE.",
    piege: "Une zone de basses émissions (LEZ) est une compétence régionale, pas communale, même si elle s'applique à une ville précise."
  },
  {
    sujet: "Logement et loyers",
    niveaux: ["region_wallonne", "region_bruxelles"],
    detail: "Le bail d'habitation, les allocations-loyer, le logement social et les normes de salubrité sont régionaux depuis la régionalisation du bail (2007 à Bruxelles, 2018 en Wallonie via le Code wallon de l'habitation durable).",
    piege: "Le droit du bail a longtemps été fédéral (Code civil) ; il est régionalisé aujourd'hui. Un réflexe visant le fédéral pour un litige locatif est obsolète."
  },
  {
    sujet: "Sans-abrisme",
    niveaux: ["commune", "region_wallonne", "region_bruxelles"],
    detail: "L'aide sociale de première ligne passe par le CPAS communal. Les maisons d'accueil et relais sociaux sont agréés et subsidiés par la Région (Wallonie) ou la Cocom (Bruxelles).",
    piege: "À Bruxelles, l'agrément et le subventionnement passent souvent par la Cocom, pas par la Région bruxelloise ni par la Fédération Wallonie-Bruxelles directement."
  },
  {
    sujet: "Accueil des demandeur·euses d'asile",
    niveaux: ["federal"],
    detail: "Fedasil organise l'accueil ; le Commissariat général aux réfugiés et apatrides (CGRA) et l'Office des étrangers, tous deux fédéraux, traitent les procédures.",
    piege: "Les communes ont très peu de marge : le droit à l'accueil relève presque entièrement du fédéral, même quand un centre est situé sur leur territoire."
  },
  {
    sujet: "Enseignement obligatoire",
    niveaux: ["fwb"],
    detail: "Programmes, organisation des réseaux et financement des écoles relèvent de la Fédération Wallonie-Bruxelles. La commune peut être pouvoir organisateur du réseau communal.",
    piege: "Le fédéral ne décide plus rien en enseignement depuis la communautarisation de la matière (1988-1989) : viser un ministre fédéral est une erreur classique."
  },
  {
    sujet: "Petite enfance",
    niveaux: ["fwb", "commune", "region_bruxelles"],
    detail: "L'Office de la Naissance et de l'Enfance (ONE), organisme de la FWB, agrée et subsidie les milieux d'accueil. Une commune peut être pouvoir organisateur d'une crèche.",
    piege: "À Bruxelles, une partie du soutien à la petite enfance transite par la Cocof plutôt que directement par la FWB."
  },
  {
    sujet: "Santé (hôpitaux vs prévention vs soins)",
    niveaux: ["federal", "region_wallonne", "region_bruxelles", "fwb"],
    detail: "Le remboursement des soins (INAMI) et l'agrément des professions de santé sont fédéraux. Le financement des infrastructures hospitalières est régional depuis la 6e réforme. La prévention (vaccination, dépistage, promotion de la santé) est communautaire, ou Cocom/Cocof à Bruxelles.",
    piege: "Découpage contre-intuitif : un même hôpital peut dépendre du fédéral pour le remboursement des actes et de la Région pour son bâtiment."
  },
  {
    sujet: "Aide aux personnes âgées",
    niveaux: ["region_wallonne", "region_bruxelles"],
    detail: "Les maisons de repos (MR/MRS), l'aide aux familles et les services d'aide à domicile sont des compétences régionales (ou Cocom/Cocof à Bruxelles) depuis la 6e réforme de l'État.",
    piege: "Avant 2014, ces matières étaient fédérales (INAMI) : tout contact visant un service fédéral pour une maison de repos est aujourd'hui obsolète."
  },
  {
    sujet: "Emploi et chômage",
    niveaux: ["federal", "region_wallonne", "region_bruxelles"],
    detail: "Le montant et l'octroi des allocations de chômage restent fédéraux (ONEM). L'accompagnement, la formation et le contrôle de la disponibilité active sont régionaux depuis le 1er janvier 2016 (Forem en Wallonie, Actiris à Bruxelles).",
    piege: "Le chômage n'est pas 'entièrement régionalisé' : seuls le contrôle de recherche d'emploi et l'accompagnement le sont, pas le paiement des allocations."
  },
  {
    sujet: "Sécurité sociale",
    niveaux: ["federal"],
    detail: "Pensions, soins de santé (INAMI) et indemnités maladie-invalidité restent fédéraux.",
    piege: "Les allocations familiales, historiquement fédérales, sont transférées aux entités fédérées depuis 2019 : ne plus les classer en sécurité sociale purement fédérale."
  },
  {
    sujet: "Fiscalité",
    niveaux: ["federal", "region_wallonne", "region_bruxelles", "commune", "province"],
    detail: "L'impôt des personnes physiques est fédéral avec des additionnels régionaux ; les droits d'enregistrement et de succession sont régionaux ; les communes et provinces prélèvent des centimes additionnels et des taxes propres.",
    piege: "Le précompte immobilier, souvent perçu comme communal, est une taxe régionale perçue avec des additionnels communaux et provinciaux."
  },
  {
    sujet: "Police",
    niveaux: ["commune", "federal"],
    detail: "La police locale dépend administrativement du bourgmestre (zone de police), mais la loi sur la fonction de police et le cadre organique restent fédéraux (lois du 5 août 1992 et du 7 décembre 1998).",
    piege: "Le bourgmestre ne peut pas modifier les règles de compétence des policiers (arrestation, usage de la force) : c'est fédéral."
  },
  {
    sujet: "Justice",
    niveaux: ["federal", "fwb"],
    detail: "Organisation judiciaire, code pénal, parquets et prisons relèvent du fédéral. Les maisons de justice (aide aux justiciables) sont communautarisées depuis 2015.",
    piege: "Les maisons de justice relèvent de la FWB depuis 2015, pas du SPF Justice fédéral : point de confusion fréquent."
  },
  {
    sujet: "Environnement et climat",
    niveaux: ["region_wallonne", "region_bruxelles", "federal", "europe"],
    detail: "Les permis d'environnement, la politique climatique territoriale et la biodiversité sont régionaux. Le fédéral garde des compétences résiduelles (mer du Nord, normes de produits) et coordonne la position belge au niveau européen.",
    piege: "Il n'existe pas de ministre fédéral du climat avec des pouvoirs équivalents aux ministres régionaux : le fédéral coordonne, les leviers concrets sont régionaux."
  },
  {
    sujet: "Énergie",
    niveaux: ["region_wallonne", "region_bruxelles", "federal"],
    detail: "La distribution d'électricité et de gaz, les primes énergie et le soutien aux renouvelables sont régionaux. Le nucléaire, les grandes infrastructures de transport (Elia, Fluxys) et les tarifs sont fédéraux.",
    piege: "Une prime isolation est régionale ; une décision sur une centrale nucléaire est fédérale : deux ministres différents pour 'l'énergie'."
  },
  {
    sujet: "Agriculture",
    niveaux: ["region_wallonne", "federal", "europe"],
    detail: "La politique agricole (aides, structures, développement rural) est régionale depuis la 6e réforme. La sécurité alimentaire (AFSCA) reste fédérale. La politique agricole commune (PAC) est largement fixée au niveau européen.",
    piege: "Les aides agricoles européennes (PAC) transitent par la Région, qui les gère et les cofinance, pas directement par l'UE auprès de l'agriculteur."
  },
  {
    sujet: "Déchets",
    niveaux: ["region_wallonne", "region_bruxelles", "commune"],
    detail: "La politique des déchets (plans régionaux, agréments) est régionale. La collecte concrète (porte-à-porte, parcs à conteneurs) est souvent organisée par intercommunale sous mandat communal.",
    piege: "Une plainte sur le tri sélectif peut viser la commune (collecte) ou la Région (norme de tri) selon l'objet exact."
  },
  {
    sujet: "Culture",
    niveaux: ["fwb", "commune"],
    detail: "La politique culturelle (subsides aux compagnies, bibliothèques, centres culturels agréés) relève de la FWB. Les communes financent souvent des infrastructures locales en complément.",
    piege: "Un centre culturel local a généralement un double financement FWB + commune : bien identifier lequel des deux bloque le dossier."
  },
  {
    sujet: "Sport",
    niveaux: ["fwb", "commune", "province"],
    detail: "L'agrément des fédérations sportives et le sport de haut niveau relèvent de la FWB (Adeps). Les infrastructures sportives locales sont souvent communales ou provinciales.",
    piege: null
  },
  {
    sujet: "Urbanisme et permis",
    niveaux: ["commune", "region_wallonne", "region_bruxelles"],
    detail: "Le permis d'urbanisme 'ordinaire' passe par la commune (collège communal). Les grands projets et les recours relèvent de la Région (fonctionnaire délégué).",
    piege: "Même pour un petit permis communal, l'avis conforme du fonctionnaire délégué régional peut lier la commune : le vrai pouvoir de blocage est parfois régional."
  },
  {
    sujet: "Discrimination",
    niveaux: ["federal", "region_wallonne", "region_bruxelles", "fwb"],
    detail: "Le cadre légal général (lois du 10 mai 2007) est fédéral, avec Unia comme organisme interfédéral de constatation et de médiation. Chaque Région/Communauté a ses propres décrets sectoriels (emploi, logement, enseignement).",
    piege: "Unia n'est ni purement fédéral ni régional : c'est un organisme interfédéral cogéré. Vérifier sa compétence exacte selon la matière avant de le saisir."
  },
  {
    sujet: "Commerce et horeca",
    niveaux: ["commune", "federal", "region_wallonne", "region_bruxelles"],
    detail: "Les règles d'implantation, d'ouverture et de terrasses relèvent souvent de la commune. Le droit économique général et la TVA sont fédéraux. Les aides économiques et permis d'environnement sont régionaux.",
    piege: null
  },
  {
    sujet: "Eau",
    niveaux: ["region_wallonne", "region_bruxelles"],
    detail: "La production, la distribution et l'assainissement de l'eau sont régionaux (SWDE en Wallonie, Vivaqua/Hydrobru à Bruxelles).",
    piege: null
  },
  {
    sujet: "Bien-être animal",
    niveaux: ["region_wallonne", "region_bruxelles"],
    detail: "Le bien-être animal est une compétence régionale depuis la 6e réforme de l'État (2014) : chaque Région dispose de son propre code (ex. Code wallon du bien-être animal).",
    piege: "Avant 2014, c'était une matière fédérale (loi du 14 août 1986) : viser un ministre fédéral du bien-être animal est obsolète depuis 2014."
  }
];

export const RECOURS = [
  {
    cle: "doc_federal",
    nom: "Accès aux documents administratifs — niveau fédéral",
    fondement: "Loi du 11 avril 1994 relative à la publicité de l'administration, modifiée à plusieurs reprises ; article 32 de la Constitution",
    aupres: "L'autorité administrative fédérale détentrice du document (SPF, SPP, organisme fédéral)",
    conditions: [
      "demande écrite (courrier ou courriel)",
      "objet de la demande suffisamment précis",
      "aucune justification d'intérêt requise pour un document à caractère non personnel"
    ],
    delai: "30 jours pour répondre ; l'absence de réponse vaut refus implicite",
    format: "Demande écrite adressée à l'autorité détentrice ; consultation sur place, explication orale ou copie contre paiement du coût réel",
    source: "ejustice.just.fgov.be — loi du 11 avril 1994"
  },
  {
    cle: "doc_rw",
    nom: "Accès aux documents administratifs — Région wallonne, communes et provinces wallonnes",
    fondement: "Décret du 30 mars 1995 relatif à la publicité de l'Administration, modifié en dernier lieu par le décret du 2 mai 2019 renforçant le rôle de la Commission d'accès aux documents administratifs (CADA) wallonne",
    aupres: "L'autorité régionale, communale, provinciale ou intercommunale wallonne détentrice du document",
    conditions: [
      "demande écrite",
      "aucune justification d'intérêt requise pour un document non personnel"
    ],
    delai: "30 jours pour répondre (60 jours pour une demande de rectification) ; le dépassement vaut rejet",
    format: "Écrit (courrier, courriel) précisant le document visé ; recours possible devant la CADA wallonne puis le Conseil d'État",
    source: "wallex.wallonie.be — décret du 30 mars 1995 ; wallonie.be — démarche 'demander des documents administratifs'"
  },
  {
    cle: "doc_rbc",
    nom: "Accès aux documents administratifs — Région de Bruxelles-Capitale et communes bruxelloises",
    fondement: "Décret et ordonnance conjoints du 16 mai 2019 relatifs à la publicité de l'administration dans les institutions bruxelloises (Région, Cocom, Cocof, communes)",
    aupres: "L'institution bruxelloise détentrice du document (Région, commune, Cocom, Cocof)",
    conditions: [
      "demande écrite",
      "motivation non exigée pour un document non personnel"
    ],
    delai: "à vérifier — non confirmé en août 2026 ; probablement 30 jours par analogie avec les régimes fédéral et wallon",
    format: "Écrit, adressé à l'autorité détentrice ; recours devant la CADA bruxelloise",
    source: "brulocalis.brussels — décret et ordonnance du 16 mai 2019"
  },
  {
    cle: "doc_fwb",
    nom: "Accès aux documents administratifs — Fédération Wallonie-Bruxelles",
    fondement: "Décret du 22 décembre 1994 relatif à la publicité de l'administration, modifié en dernier lieu par le décret du 14 mars 2019 renforçant le rôle de la CADA de la Communauté française",
    aupres: "L'administration de la Fédération Wallonie-Bruxelles détentrice du document",
    conditions: [
      "demande écrite"
    ],
    delai: "à vérifier — non confirmé en août 2026",
    format: "Écrit, adressé à l'autorité détentrice ; recours devant la CADA de la Fédération Wallonie-Bruxelles (cada@cfwb.be)",
    source: "cada.cfwb.be — transparence"
  },
  {
    cle: "petition_chambre",
    nom: "Droit de pétition — Chambre des représentants",
    fondement: "Article 28 de la Constitution ; loi du 2 mai 2019 organisant le droit de pétition électronique à la Chambre (modifiée en 2022) ; Règlement de la Chambre",
    aupres: "Le·la Président·e de la Chambre des représentants, via la Commission des Pétitions",
    conditions: [
      "signataires domiciliés en Belgique ou inscrits au registre consulaire, âgés de 16 ans accomplis",
      "une seule signature par personne",
      "sujet relevant des compétences fédérales",
      "respect de la Convention européenne des droits de l'homme ; pas de litige juridictionnel individuel"
    ],
    delai: "25 000 signatures au total (répartition indicative : environ 14 500 en Flandre, 2 500 à Bruxelles, 8 000 en Wallonie) pour être entendu en commission",
    format: "Courrier postal, courriel, ou plateforme de pétition en ligne dédiée ; identité complète du signataire requise",
    source: "lachambre.be — pétitions"
  },
  {
    cle: "petition_wallonie",
    nom: "Droit de pétition — Parlement de Wallonie",
    fondement: "Article 28 de la Constitution ; articles 127 et 128 du Règlement du Parlement de Wallonie",
    aupres: "Le·la Président·e du Parlement de Wallonie, via la commission compétente",
    conditions: [
      "signataires âgés de 16 ans accomplis, avec nom, prénom, domicile et date de naissance",
      "sujet relevant des compétences wallonnes ou concernant la Wallonie",
      "proposition ou demande concrète, non une plainte individuelle contre un service (à adresser au Médiateur)"
    ],
    delai: "1 000 signatures pour que l'auteur ou un signataire désigné soit entendu par la commission ; rapport de la commission dans les 2 mois",
    format: "Courrier papier, dépôt PDF, ou pétition créée directement sur le site du Parlement de Wallonie",
    source: "parlement-wallonie.be/petition"
  },
  {
    cle: "petition_bruxelles",
    nom: "Droit de pétition — Parlement bruxellois",
    fondement: "Article 28 de la Constitution ; Règlement du Parlement de la Région de Bruxelles-Capitale",
    aupres: "Le·la Président·e du Parlement bruxellois, via la commission compétente",
    conditions: [
      "signataires domiciliés en Région de Bruxelles-Capitale et âgés de 16 ans accomplis",
      "nom, prénom, domicile et date de naissance requis"
    ],
    delai: "1 000 signatures pour être entendu en commission ; réponse due dans les 6 mois",
    format: "En ligne via democratie.brussels, courrier postal au Président, ou courriel au format PDF à greffe@parlement.brussels",
    source: "parlement.brussels/petitions"
  },
  {
    cle: "petition_europe",
    nom: "Droit de pétition — Parlement européen",
    fondement: "Articles 20, 24 et 227 du Traité sur le fonctionnement de l'Union européenne (TFUE) ; article 44 de la Charte des droits fondamentaux de l'UE",
    aupres: "La Commission des pétitions du Parlement européen",
    conditions: [
      "tout citoyen de l'UE ou résident d'un État membre, seul ou en groupe, personne physique ou morale",
      "sujet relevant des domaines de compétence de l'UE",
      "concerne directement le/la pétitionnaire (affaire d'intérêt public ou privé)"
    ],
    delai: "aucun seuil de signatures minimal ; traitement au cas par cas",
    format: "Formulaire en ligne sur le portail des pétitions du Parlement européen, ou courrier",
    source: "europarl.europa.eu — le droit de pétition"
  },
  {
    cle: "interpellation_wallonie",
    nom: "Interpellation citoyenne au conseil communal — Wallonie",
    fondement: "Code de la démocratie locale et de la décentralisation (CDLD), article L1122-14",
    aupres: "Le collège communal, pour inscription à l'ordre du jour du conseil communal",
    conditions: [
      "personne physique de 18 ans accomplis, inscrite au registre de population de la commune (ou personne morale y ayant siège/exploitation, représentée par un·e majeur·e)",
      "une seule personne par interpellation",
      "formulée sous forme de question, maximum 10 minutes d'intervention orale",
      "relève de la compétence décisionnelle ou consultative du collège ou du conseil communal",
      "portée générale, non personnelle, respectueuse des libertés fondamentales"
    ],
    delai: "à vérifier — le CDLD ne fixe pas de délai uniforme de dépôt avant la séance ; se référer au règlement d'ordre intérieur de chaque commune",
    format: "Texte intégral adressé par écrit au collège communal ; réponse en séance publique du conseil, réplique de 2 minutes pour l'interpellant·e",
    source: "wallex.wallonie.be — CDLD ; uvcw.be — droit d'interpellation du citoyen"
  },
  {
    cle: "interpellation_bruxelles",
    nom: "Interpellation citoyenne au conseil communal — Bruxelles",
    fondement: "Nouvelle loi communale, article 317/2, tel que modifié par l'ordonnance du 22 février 2024",
    aupres: "Le collège des bourgmestre et échevins, pour inscription au conseil communal",
    conditions: [
      "au moins 25 signataires habitant la commune (seuil du dispositif type ; à vérifier commune par commune)",
      "âge et domicile exacts des signataires : à vérifier — non confirmé en août 2026",
      "sujet d'intérêt général communal, non exclusivement particulier",
      "contenu ni insultant, ni diffamatoire, ni discriminatoire"
    ],
    delai: "dépôt au moins 10 jours avant la séance du conseil communal",
    format: "Écrit, clair et concis, en français ou en néerlandais, adressé au collège ; volet médiation possible en cas de désaccord persistant",
    source: "participation.brussels — mode d'emploi de l'interpellation citoyenne communale"
  },
  {
    cle: "consultation_populaire_wallonie",
    nom: "Consultation populaire communale — Wallonie",
    fondement: "Code de la démocratie locale et de la décentralisation, article L1141-1 et suivants ; arrêté du Gouvernement wallon du 8 novembre 2012",
    aupres: "Le collège communal (demande émanant des habitants) ou le conseil communal (à sa propre initiative)",
    conditions: [
      "signataires âgés de 16 ans accomplis, inscrits au registre de la commune",
      "seuil de signatures dégressif selon la population de la commune — barème précis à vérifier, non confirmé en août 2026",
      "une seule consultation par semestre, maximum 6 par mandature",
      "interdite dans les 16 mois précédant les élections communales"
    ],
    delai: "vote organisé un dimanche ; résultat pris en compte seulement si le taux de participation atteint 10%",
    format: "Demande écrite motivée, par lettre recommandée, au collège communal ; vote non obligatoire, avis non contraignant",
    source: "wallonie.be — organiser des consultations populaires communales et provinciales"
  },
  {
    cle: "consultation_populaire_bruxelles",
    nom: "Consultation populaire communale — Bruxelles",
    fondement: "Nouvelle loi communale, titre XV (dispositions relatives à la consultation populaire communale, articles 318 et suivants)",
    aupres: "Le collège des bourgmestre et échevins",
    conditions: [
      "seuil de signatures : 20% des habitants pour une commune de moins de 15 000 habitants",
      "3 000 habitants pour une commune de 15 000 à 30 000 habitants",
      "10% des habitants pour une commune de 30 000 habitants ou plus"
    ],
    delai: "à vérifier — délais précis d'organisation non confirmés en août 2026",
    format: "Demande écrite au collège ; vote consultatif, non contraignant",
    source: "brulocalis.brussels ; ejustice.just.fgov.be — Nouvelle loi communale"
  },
  {
    cle: "question_ecrite",
    nom: "Question parlementaire écrite",
    fondement: "Règlement de chaque assemblée (pas de base constitutionnelle explicite ; principe de la responsabilité ministérielle) ; à la Chambre fédérale, fiche pratique n°11.03",
    aupres: "Le·la ministre concerné·e, via le/la président·e de l'assemblée (Chambre fédérale, Parlement wallon, Parlement bruxellois, Parlement de la Fédération Wallonie-Bruxelles, Parlement européen)",
    conditions: [
      "seul·e un·e parlementaire (député·e, sénateur·rice) peut poser une question parlementaire — un·e citoyen·ne ne peut que solliciter un·e élu·e pour qu'il/elle la relaie",
      "question précise et succincte"
    ],
    delai: "20 jours ouvrables pour la réponse ministérielle à la Chambre fédérale ; délais équivalents dans les autres assemblées à vérifier, non confirmés en août 2026",
    format: "Écrite, déposée par le/la parlementaire, publiée avec sa réponse sur le site de l'assemblée (y compris en cas d'absence de réponse dans les délais)",
    source: "lachambre.be — fiche 11.03, questions parlementaires"
  },
  {
    cle: "ice",
    nom: "Initiative citoyenne européenne (ICE)",
    fondement: "Article 11 du Traité sur l'Union européenne ; article 24 du Traité sur le fonctionnement de l'Union européenne (TFUE) ; règlement (UE) 2019/788 du Parlement européen et du Conseil du 17 avril 2019",
    aupres: "La Commission européenne (enregistrement de l'initiative, puis examen de la demande après collecte)",
    conditions: [
      "comité d'organisateurs d'au moins 7 citoyen·nes de l'UE résidant dans au moins 7 États membres différents",
      "signataires citoyens de l'UE en âge de voter aux élections européennes (16 ou 18 ans selon l'État membre)",
      "1 million de signatures au total, avec un seuil minimal atteint dans au moins 7 États membres",
      "seuil minimal précis pour la Belgique : à vérifier, non confirmé en août 2026",
      "sujet relevant des domaines pour lesquels la Commission peut proposer un acte juridique"
    ],
    delai: "12 mois pour collecter les signatures après enregistrement ; réponse de la Commission dans les 6 mois suivant le dépôt validé",
    format: "Enregistrement en ligne sur le portail officiel de l'ICE (citizens-initiative.europa.eu) ; collecte de signatures papier ou électronique",
    source: "eur-lex.europa.eu — règlement (UE) 2019/788 ; news.belgium.be"
  }
];

export const SOURCES = [
  { titre: "Constitution belge — article 28 (droit de pétition), article 32 (accès aux documents administratifs)", url: "https://www.senate.be/doc/const_fr.html", consulte: "2026-08-15" },
  { titre: "La Chambre des représentants — répartition des compétences (fiche 06.00)", url: "https://www.lachambre.be/kvvcr/pdf_sections/pri/fiche/fr_06_00.pdf", consulte: "2026-08-15" },
  { titre: "belgium.be — Les compétences des Régions", url: "https://www.belgium.be/en/about_belgium/government/regions/competence", consulte: "2026-08-15" },
  { titre: "belgium.be — Les compétences des provinces", url: "https://www.belgium.be/fr/la_belgique/pouvoirs_publics/provinces/competences", consulte: "2026-08-15" },
  { titre: "UVCW — Le point sur la 6e réforme de l'État : conséquences pour les pouvoirs locaux", url: "https://www.uvcw.be/finances/articles/art-1402", consulte: "2026-08-15" },
  { titre: "Parlement bruxellois — Les compétences", url: "https://www.parlement.brussels/les-competences/", consulte: "2026-08-15" },
  { titre: "Interieur.wallonie.be — Tutelle sur les pouvoirs locaux", url: "https://interieur.wallonie.be/home/institutionnel/tutelle.html", consulte: "2026-08-15" },
  { titre: "UVCW — Les attributions du collège communal", url: "https://www.uvcw.be/focus/fonctionnement/art-2438", consulte: "2026-08-15" },
  { titre: "eJustice — Loi du 11 avril 1994 relative à la publicité de l'administration", url: "https://www.ejustice.just.fgov.be/eli/loi/1994/04/11/1994000357/justel", consulte: "2026-08-15" },
  { titre: "Wallex — Décret du 30 mars 1995 relatif à la publicité de l'Administration", url: "https://wallex.wallonie.be/eli/loi-decret/1995/03/30/1995027312/1995/07/08", consulte: "2026-08-15" },
  { titre: "Wallonie.be — Demander des documents administratifs", url: "https://www.wallonie.be/fr/demarches/demander-des-documents-administratifs", consulte: "2026-08-15" },
  { titre: "Brulocalis — Décret et ordonnance conjoints du 16 mai 2019 relatifs à la publicité de l'administration à Bruxelles", url: "https://brulocalis.brussels/fr/publications/publicite-de-ladministration-decrets-et-ordonnances-du-16-mai-2019", consulte: "2026-08-15" },
  { titre: "CADA Fédération Wallonie-Bruxelles — Transparence, décret du 22 décembre 1994", url: "https://cada.cfwb.be/transparence/", consulte: "2026-08-15" },
  { titre: "eTaamb — Décret du 14 mars 2019 modifiant le décret du 22 décembre 1994 (publicité de l'administration, Communauté française)", url: "https://etaamb.openjustice.be/fr/decret-du-14-mars-2019_n2019012238", consulte: "2026-08-15" },
  { titre: "La Chambre des représentants — Pétitions", url: "https://www.lachambre.be/kvvcr/showpage.cfm?section=%2Fpetitions&language=fr&story=petitions.xml&rightmenu=right", consulte: "2026-08-15" },
  { titre: "Parlement de Wallonie — Déposer ou signer une pétition", url: "https://www.parlement-wallonie.be/petition", consulte: "2026-08-15" },
  { titre: "Parlement bruxellois — Droit de pétition", url: "https://www.parlement.brussels/petitions/", consulte: "2026-08-15" },
  { titre: "Parlement européen — Le droit de pétition (fiche thématique)", url: "https://www.europarl.europa.eu/factsheets/fr/sheet/148/le-droit-de-petition", consulte: "2026-08-15" },
  { titre: "Parlement de Wallonie — Le droit d'interpellation citoyenne au sein des conseils communaux", url: "https://www.parlement-wallonie.be/pwpages?p=interp-questions-voir&type=28&iddoc=97545", consulte: "2026-08-15" },
  { titre: "UVCW — Le droit d'interpellation du citoyen", url: "https://www.uvcw.be/participation-citoyenne/bonnes-pratiques/art-2875", consulte: "2026-08-15" },
  { titre: "CAP2030 — Fiche pratique : le droit d'interpellation citoyenne au conseil communal", url: "https://www.cap2030.be/wp-content/uploads/2020/11/04.-CAP-COMMUNES-Fiche-interpellation-citoyenne.pdf", consulte: "2026-08-15" },
  { titre: "Participation.brussels — Mode d'emploi de l'interpellation citoyenne communale (Bruxelles)", url: "https://participation.brussels/outils/dispositifs-participatifs/interpellation-citoyenne-et-petition/mode-demploi-linterpellation-citoyenne-communale", consulte: "2026-08-15" },
  { titre: "Wallex — Code de la démocratie locale et de la décentralisation (CDLD)", url: "https://wallex.wallonie.be/files/medias/10/CDLD.pdf", consulte: "2026-08-15" },
  { titre: "Wallonie.be — Organiser des consultations populaires communales et provinciales", url: "https://www.wallonie.be/fr/demarches/organiser-des-consultations-populaires-communales-et-provinciales", consulte: "2026-08-15" },
  { titre: "UVCW — La participation du citoyen (consultation populaire)", url: "https://www.uvcw.be/focus/participation-citoyenne/art-2419", consulte: "2026-08-15" },
  { titre: "Participation.brussels — Consultation populaire communale : mode d'emploi", url: "https://participation.brussels/outils/dispositifs-participatifs/le-referendum-la-votation-et-la-consultation-populaire/mode-demploi-la-consultation-populaire-communale", consulte: "2026-08-15" },
  { titre: "La Chambre des représentants — Questions parlementaires (fiche 11.03)", url: "https://www.lachambre.be/kvvcr/pdf_sections/pri/fiche/fr_11_03.pdf", consulte: "2026-08-15" },
  { titre: "EUR-Lex — Règlement (UE) 2019/788 relatif à l'initiative citoyenne européenne", url: "https://eur-lex.europa.eu/legal-content/FR/ALL/?uri=LEGISSUM%3Acitizens_initiative", consulte: "2026-08-15" },
  { titre: "news.belgium.be — L'initiative citoyenne européenne devient plus accessible", url: "https://news.belgium.be/fr/linitiative-citoyenne-europeenne-devient-plus-accessible-et-plus-conviviale", consulte: "2026-08-15" },
  { titre: "Wallonie.be — Composition du Gouvernement wallon 2024-2029", url: "https://www.wallonie.be/fr/actualites/composition-du-gouvernement-wallon-2024-2029", consulte: "2026-08-15" },
  { titre: "RTBF — Casting du nouveau gouvernement bruxellois (février 2026)", url: "https://www.rtbf.be/article/casting-du-nouveau-gouvernement-bruxellois-qui-sont-les-ministres-et-secretaires-d-etat-11679616", consulte: "2026-08-15" },
  { titre: "Monasbl.be — Les 6 ministres du Gouvernement de la Fédération Wallonie-Bruxelles", url: "https://www.monasbl.be/info/les-6-ministres-du-gouvernement-de-la-federation-wallonie-bruxelles", consulte: "2026-08-15" },
  { titre: "VRT NWS — Les quinze ministres du gouvernement fédéral De Wever (février 2025)", url: "https://www.vrt.be/vrtnws/fr/2025/02/03/les-quinze-nouveaux-ministres-du-gouvernement-federal-ont-prete/", consulte: "2026-08-15" }
];
