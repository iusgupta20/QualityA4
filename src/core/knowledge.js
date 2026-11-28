/**
 * Public-health research knowledge base grounded in CPCB, WHO 2021, NCAP, GRAP,
 * State Pollution Control Boards, and Ministry of Health & Family Welfare (MoHFW) advisories.
 * Provides multilingual access (en, hi, gu).
 * Zero DOM dependencies.
 */

export const PUBLIC_DATA_SOURCES = [
  {
    name: 'CPCB National AQI (India)',
    url: 'https://cpcb.nic.in/',
    note: '6-band National Air Quality Index (Good 0–50 to Severe 401–500) and PM2.5 breakpoints.'
  },
  {
    name: 'WHO 2021 Air Quality Guidelines',
    url: 'https://www.who.int/publications/i/item/9789240034228',
    note: '24-hour PM2.5 guideline of 15 µg/m³ and annual guideline of 5 µg/m³.'
  },
  {
    name: 'CAQM GRAP & NCAP',
    url: 'https://cpcb.nic.in/ncap/',
    note: 'Graded Response Action Plan (Stages I–IV) for winter smog and National Clean Air Programme.'
  },
  {
    name: 'MoHFW Air Pollution Health Advisories',
    url: 'https://www.mohfw.gov.in/',
    note: 'Guidance for vulnerable groups, respiratory red flags, and indoor smoke reduction.'
  },
  {
    name: 'Open-Meteo Air Quality & Geocoding API',
    url: 'https://open-meteo.com/en/docs/air-quality-api',
    note: 'Open, no-key live PM2.5 and city coordinate dataset.'
  }
];

export const MYTHS_VS_FACTS = {
  en: [
    {
      id: 'myth-surgical-mask',
      myth: 'A cloth mask or loose surgical mask blocks winter smog (PM2.5).',
      fact: 'PM2.5 particles are 2.5 microns or smaller and pass through cloth and loose surgical masks. A well-fitted N95 or FFP2 mask seals around the nose and mouth and filters fine particles.',
      why: 'Gaps around the nose and cheeks let unfiltered smoky air bypass the fabric.'
    },
    {
      id: 'myth-morning-walk',
      myth: 'Early morning winter walks are always healthy, even in smog.',
      fact: 'On winter mornings, temperature inversion traps pollution close to the ground. Vigorous outdoor exercise makes you breathe 5–10× more air, pulling PM2.5 deeper into the lungs.',
      why: 'Afternoon sun warms the air and often disperses ground-level smog better than dawn.'
    },
    {
      id: 'myth-incense',
      myth: 'Burning agarbatti (incense), dhoop, or camphor cleans indoor air.',
      fact: 'Burning incense, dhoop, or mosquito coils releases high levels of PM2.5, carbon monoxide, and VOCs inside your home, making indoor air worse.',
      why: 'Any indoor combustion adds fine particles that stay trapped in closed rooms.'
    },
    {
      id: 'myth-purifier-only',
      myth: 'Only expensive ₹15,000+ HEPA purifiers can protect a family.',
      fact: 'Free steps (wet mopping, sealing door gaps with a damp cloth, creating one Clean Room) and low-cost DIY Corsi-Rosenthal box-fan filters significantly reduce indoor dust and smoke.',
      why: 'Reducing indoor sources and sealing leaks cuts particle buildup before filtration is even needed.'
    },
    {
      id: 'myth-dry-sweep',
      myth: 'Dry sweeping with a broom removes settled smog dust.',
      fact: 'Dry sweeping kicks settled PM2.5 and dust back into the air you breathe. Wet mopping traps particles in water so they leave the room.',
      why: 'Fine dust stays suspended for hours once disturbed by dry bristles.'
    }
  ],
  hi: [
    {
      id: 'myth-surgical-mask',
      myth: 'कपड़े या ढीले सर्जिकल मास्क से सर्दियों का स्मॉग (PM2.5) रुक जाता है।',
      fact: 'PM2.5 कण बेहद बारीक होते हैं और कपड़े या ढीले मास्क से आसानी से निकल जाते हैं। अच्छी तरह फिट N95 या FFP2 मास्क ही बारीक कणों को छानता है।',
      why: 'नाक और गालों के पास की ढीली जगह से बिना छनी प्रदूषित हवा सीधे फेफड़ों में जाती है।'
    },
    {
      id: 'myth-morning-walk',
      myth: 'सर्दियों में सुबह की सैर हमेशा सेहतमंद होती है, चाहे स्मॉग कितना भी हो।',
      fact: 'सर्दियों की सुबह ठंडी हवा और तापमान के कारण प्रदूषण ज़मीन के बिल्कुल पास जमा रहता है। तेज़ सैर से आप 5-10 गुना ज़्यादा दूषित हवा अंदर खींचते हैं।',
      why: 'दोपहर में धूप निकलने पर ज़मीनी स्मॉग छंटता है, इसलिए दोपहर की हवा सुबह से बेहतर होती है।'
    },
    {
      id: 'myth-incense',
      myth: 'अगरबत्ती, धूप या कपूर जलाने से घर की हवा शुद्ध होती है।',
      fact: 'अगरबत्ती, धूप या मच्छर की कॉइल जलाने से भारी मात्रा में PM2.5 और हानिकारक गैसें निकलती हैं, जिससे घर के अंदर की हवा और ज़हरीली हो जाती है।',
      why: 'कमरे में किसी भी चीज़ के जलने से बारीक धुआं निकलता है जो बंद कमरों में घंटों जमा रहता है।'
    },
    {
      id: 'myth-purifier-only',
      myth: 'केवल ₹15,000+ के महंगे HEPA प्यूरीफायर ही परिवार को बचा सकते हैं।',
      fact: 'मुफ़्त कदम (गीला पोछा लगाना, दरवाज़े की दरारें गीले कपड़े से बंद करना, एक क्लीन रूम बनाना) और सस्ता DIY बॉक्स-फैन फिल्टर घर का धुआं काफी कम कर देते हैं।',
      why: 'घर में धुआं न होने देना और दरारें रोकना महंगे प्यूरीफायर से पहले का सबसे असरदार उपाय है।'
    },
    {
      id: 'myth-dry-sweep',
      myth: 'सूखी झाड़ू लगाने से ज़मीन पर जमा प्रदूषण साफ़ हो जाता है।',
      fact: 'सूखी झाड़ू ज़मीन पर बैठे विषैले बारीक कणों को दोबारा हवा में उड़ा देती है। गीला पोछा लगाने से कण पानी में चिपककर बाहर निकल जाते हैं।',
      why: 'झाड़ू से उड़े बारीक कण हवा में 6-8 घंटे तक तैरते रहते हैं।'
    }
  ],
  gu: [
    {
      id: 'myth-surgical-mask',
      myth: 'કાપડ કે ઢીલા સર્જિકલ માસ્કથી શિયાળાનો સ્મોગ (PM2.5) રોકાઈ જાય છે.',
      fact: 'PM2.5 કણો અત્યંત નાના હોય છે અને કાપડ કે ઢીલા માસ્કમાંથી સરળતાથી પસાર થાય છે. સારી રીતે ફિટ થતો N95 કે FFP2 માસ્ક જ આ કણોને રોકે છે.',
      why: 'નાક અને ગાલ પાસેની ખુલ્લી જગ્યામાંથી પ્રદૂષિત હવા સીધી ફેફસામાં જાય છે.'
    },
    {
      id: 'myth-morning-walk',
      myth: 'શિયાળાની સવારમાં ફરવા જવું હંમેશા સ્વાસ્થ્યપ્રદ હોય છે, ભલે સ્મોગ હોય.',
      fact: 'સવારે ઠંડી હવાને કારણે પ્રદૂષણ જમીનની નજીક ફસાઈ રહે છે. કસરત કે ઝડપી ચાલવાથી તમે 5-10 ગણી વધુ પ્રદૂષિત હવા શ્વાસમાં લો છો.',
      why: 'બપોરે સૂર્યપ્રકાશ નીકળવાથી જમીન નજીકનો સ્મોગ વિખેરાઈ જાય છે, જેથી બપોરની હવા સવાર કરતાં સારી હોય છે.'
    },
    {
      id: 'myth-incense',
      myth: 'અગરબત્તી, ધૂપ કે કપૂર બાળવાથી ઘરની હવા શુદ્ધ થાય છે.',
      fact: 'અગરબત્તી, ધૂપ કે મચ્છરની કોઈલ બાળવાથી ઘરમાં PM2.5 અને ઝેરી ગેસ વધે છે, જે ઘરની હવાને વધુ ખરાબ કરે છે.',
      why: 'ઘરની અંદર કોઈપણ વસ્તુ સળગાવવાથી પેદા થતો ધુમાડો બંધ રૂમમાં કલાકો સુધી રહે છે.'
    },
    {
      id: 'myth-purifier-only',
      myth: 'માત્ર ₹15,000+ ના મોંઘા HEPA પ્યુરિફાયર જ પરિવારને બચાવી શકે છે.',
      fact: 'મફત ઉપાયો (ભીનું પોતું કરવું, બારણાંની તિરાડો ભીના કપડાથી બંધ કરવી, એક ક્લીન રૂમ બનાવવો) અને સસ્તું DIY બોક્સ-ફેન ફિલ્ટર ધુમાડો ખૂબ ઘટાડે છે.',
      why: 'ઘરમાં ધુમાડો રોકવો અને તિરાડો પૂરવી ફિલ્ટર કરતાં પણ પહેલાં જરૂરી છે.'
    },
    {
      id: 'myth-dry-sweep',
      myth: 'સૂકી સાવરણીથી ઝાડુ મારવાથી જમીન પર જામેલો સ્મોગ સાફ થાય છે.',
      fact: 'સૂકી સાવરણીથી ઝાડુ મારવાથી ધૂળ અને PM2.5 ફરીથી હવામાં ઊડે છે. ભીનું પોતું કરવાથી કણો પાણીમાં પકડાઈ જાય છે.',
      why: 'સાવરણીથી ઊડેલા કણો હવામાં કલાકો સુધી તરતા રહે છે.'
    }
  ]
};

export const AFFECTED_GROUPS = {
  en: [
    {
      id: 'children',
      group: 'Children & Infants',
      whereAndHow: 'Exposed at school commutes, playgrounds, and indoor cooking smoke; breathe faster per kg body weight while lungs are still developing.',
      simplestProtection: 'Move play indoors on Poor+ days, use wet mopping, and keep them in a smoke-free Clean Room. Do not put tight N95 masks on children under 2.'
    },
    {
      id: 'elderly',
      group: 'Older Adults (60+)',
      whereAndHow: 'Higher risk of flare-ups of heart disease, stroke, and chronic bronchitis during winter morning smog.',
      simplestProtection: 'Skip early morning walks on Very Poor/Severe days; shift gentle stretching indoors and keep regular medicines nearby.'
    },
    {
      id: 'pregnant',
      group: 'Pregnant Women',
      whereAndHow: 'PM2.5 enters the bloodstream and is linked to low birth weight and preterm risk; indoor biomass cooking multiplies exposure.',
      simplestProtection: 'Avoid smoky kitchens (use LPG/induction or cross-ventilate), wear a fitted N95 outdoors on Moderate+ days, and rest in the cleanest room.'
    },
    {
      id: 'asthmaCopd',
      group: 'People with Asthma or COPD',
      whereAndHow: 'Cold, polluted winter air triggers sudden airway narrowing, coughing, and wheezing.',
      simplestProtection: 'Keep prescribed rescue inhalers within reach, avoid outdoor exertion in Poor+ AQI, and wear an N95 if you must step out.'
    },
    {
      id: 'heartDiabetes',
      group: 'People with Heart Disease or Diabetes',
      whereAndHow: 'Fine particles trigger systemic inflammation and blood pressure spikes during winter pollution episodes.',
      simplestProtection: 'Monitor symptoms (chest tightness, unusual fatigue), stay indoors during peak smog hours, and never stop prescribed medication.'
    },
    {
      id: 'outdoorWorker',
      group: 'Outdoor Workers (Vendors, Traffic, Delivery, Construction)',
      whereAndHow: 'Highest continuous exposure along roadsides and dust sites for 8–12 hours a day, often without breaks or masks.',
      simplestProtection: 'Wear a fitted N95/FFP2 mask (reusable until dirty/damaged), take short breaks away from traffic exhaust, and wash face/eyes with clean water.'
    }
  ],
  hi: [
    {
      id: 'children',
      group: 'बच्चे और शिशु',
      whereAndHow: 'स्कूल आते-जाते, खेल के मैदान में और रसोई के धुएं में सबसे ज़्यादा प्रभावित; फेफड़े विकसित हो रहे होते हैं और वे प्रति किलो वजन अधिक सांस लेते हैं।',
      simplestProtection: 'खराब (Poor+) हवा में खेल घर के अंदर रखें, गीला पोछा लगाएं और क्लीन रूम में रखें। 2 वर्ष से छोटे बच्चों को टाइट N95 मास्क न लगाएं।'
    },
    {
      id: 'elderly',
      group: 'बुज़ुर्ग (60 वर्ष से अधिक)',
      whereAndHow: 'सर्दियों की सुबह स्मॉग में हृदय रोग, स्ट्रोक और पुरानी खांसी का जोखिम काफी बढ़ जाता है।',
      simplestProtection: 'बहुत खराब या गंभीर दिनों में सुबह की सैर छोड़ें; घर के अंदर हल्का व्यायाम करें और दवाएं हमेशा पास रखें।'
    },
    {
      id: 'pregnant',
      group: 'गर्भवती महिलाएं',
      whereAndHow: 'PM2.5 रक्त में पहुंचकर अजन्मे शिशु के वजन और समय से पहले जन्म के जोखिम को बढ़ाता है; चूल्हे का धुआं इसे कई गुना कर देता है।',
      simplestProtection: 'धुएं वाली रसोई से दूर रहें (LPG/इंडक्शन अपनाएं), बाहर निकलते समय N95 मास्क पहनें और सबसे साफ कमरे में आराम करें।'
    },
    {
      id: 'asthmaCopd',
      group: 'दमा (Asthma) या COPD के मरीज़',
      whereAndHow: 'ठंडी और प्रदूषित हवा सांस की नलियों को सिकोड़ देती है, जिससे अचानक खांसी और सांस फूलने लगती है।',
      simplestProtection: 'डॉक्टर द्वारा सुझाया इनहेलर हमेशा पास रखें, खराब AQI में बाहर मेहनत का काम न करें और बाहर जाने पर N95 पहनें।'
    },
    {
      id: 'heartDiabetes',
      group: 'हृदय रोगी या मधुमेह (Diabetes) वाले',
      whereAndHow: 'बारीक कण शरीर में सूजन बढ़ाते हैं और सर्दियों में ब्लड प्रेशर अचानक बढ़ा देते हैं।',
      simplestProtection: 'सीने में भारीपन या थकान पर नज़र रखें, पीक स्मॉग में बाहर न निकलें और अपनी नियमित दवा कभी न छोड़ें।'
    },
    {
      id: 'outdoorWorker',
      group: 'बाहर काम करने वाले (फेरीवाले, डिलीवरी, ट्रैफिक, निर्माण)',
      whereAndHow: 'सड़क किनारे 8-12 घंटे लगातार ज़हरीले धुएं और धूल के सीधे संपर्क में रहते हैं।',
      simplestProtection: 'सही फिटिंग वाला N95/FFP2 मास्क पहनें, ट्रैफिक के धुएं से दूर ब्रेक लें और समय-समय पर चेहरे और आंखों को साफ पानी से धोएं।'
    }
  ],
  gu: [
    {
      id: 'children',
      group: 'બાળકો અને શિશુઓ',
      whereAndHow: 'શાળાના રસ્તે, રમતના મેદાનમાં અને રસોડાના ધુમાડામાં સૌથી વધુ જોખમ; ફેફસાં વિકસી રહ્યાં હોય છે અને તેઓ ઝડપથી શ્વાસ લે છે.',
      simplestProtection: 'ખરાબ હવામાં રમતો ઘરની અંદર રાખો, ભીનું પોતું કરો અને ક્લીન રૂમમાં રાખો. 2 વર્ષથી નાના બાળકને ટાઈટ N95 માસ્ક ન પહેરાવવો.'
    },
    {
      id: 'elderly',
      group: 'વડીલો (60+)',
      whereAndHow: 'શિયાળાની સવારના સ્મોગમાં હૃદયરોગ, લકવો અને બ્રોન્કાઇટિસનું જોખમ વધી જાય છે.',
      simplestProtection: 'ખૂબ ખરાબ કે ગંભીર દિવસોમાં સવારે બહાર ન જવું; ઘરની અંદર હળવી કસરત કરવી અને નિયમિત દવાઓ સાથે રાખવી.'
    },
    {
      id: 'pregnant',
      group: 'ગર્ભવતી મહિલાઓ',
      whereAndHow: 'PM2.5 રક્તમાં પ્રવેશી ગર્ભસ્થ શિશુના વિકાસ અને વજન પર પ્રતિકૂળ અસર કરે છે; ચૂલાનો ધુમાડો જોખમ વધારે છે.',
      simplestProtection: 'ધુમાડાવાળા રસોડાથી દૂર રહેવું (LPG/ઇન્ડક્શન વાપરવું), બહાર જતી વખતે N95 માસ્ક પહેરવો અને સ્વચ્છ રૂમમાં આરામ કરવો.'
    },
    {
      id: 'asthmaCopd',
      group: 'અસ્થમા અથવા COPD ના દર્દીઓ',
      whereAndHow: 'ઠંડી અને પ્રદૂષિત હવા શ્વાસનળીને સંકોચી દે છે, જેનાથી અચાનક ઉધરસ અને શ્વાસ ચડવા લાગે છે.',
      simplestProtection: 'ડોક્ટરે આપેલ ઇન્હેલર હંમેશા સાથે રાખવું, ખરાબ હવામાં શ્રમ ન કરવો અને બહાર જતી વખતે N95 પહેરવો.'
    },
    {
      id: 'heartDiabetes',
      group: 'હૃદયરોગ કે ડાયાબિટીસ ધરાવતા લોકો',
      whereAndHow: 'ઝીણા કણો શરીરમાં સોજો વધારે છે અને શિયાળાના પ્રદૂષણમાં બ્લડ પ્રેશર અચાનક વધારે છે.',
      simplestProtection: 'છાતીમાં દબાણ કે અસામાન્ય થાક જણાય તો ચેતવું, વધુ સ્મોગ હોય ત્યારે બહાર ન જવું અને નિયમિત દવા ચાલુ રાખવી.'
    },
    {
      id: 'outdoorWorker',
      group: 'બહાર કામ કરનારા (ફેરીયા, ટ્રાફિક, ડિલિવરી, કન્સ્ટ્રક્શન)',
      whereAndHow: 'રસ્તા પર 8-12 કલાક સુધી સતત વાહનોના ધુમાડા અને ધૂળના સીધા સંપર્કમાં રહે છે.',
      simplestProtection: 'યોગ્ય ફિટિંગવાળો N95/FFP2 માસ્ક પહેરવો, ટ્રાફિકથી દૂર વિરામ લેવો અને સ્વચ્છ પાણીથી મોં અને આંખો ધોવી.'
    }
  ]
};

/**
 * Get myths for a chosen language (defaults to English).
 * @param {string} lang
 */
export function getMyths(lang = 'en') {
  return MYTHS_VS_FACTS[lang] || MYTHS_VS_FACTS.en;
}

/**
 * Get affected groups for a chosen language (defaults to English).
 * @param {string} lang
 */
export function getAffectedGroups(lang = 'en') {
  return AFFECTED_GROUPS[lang] || AFFECTED_GROUPS.en;
}

/**
 * Get public data sources list.
 */
export function getPublicDataSources() {
  return PUBLIC_DATA_SOURCES;
}
