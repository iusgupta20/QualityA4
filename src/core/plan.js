/**
 * Personalized Clean Air Action Plan generator.
 * Every recommendation explains WHY it helps and WHAT EFFECT it has.
 * Prioritizes free and low-cost actions first.
 * Supports localized plan generation for English (en), Hindi (hi), and Gujarati (gu).
 * Zero DOM dependencies.
 */

import { getCpcbBand, getWhoMultiple, cpcbAqiToPm25, validateAqi } from './aqi.js';

export const ALLOWED_GROUPS = [
  'children',
  'elderly',
  'pregnant',
  'asthmaCopd',
  'heartDiabetes',
  'outdoorWorker'
];

export const ALLOWED_COMMUTES = [
  'walk',
  'twoWheeler',
  'cycle',
  'publicTransit',
  'car',
  'stayHome'
];

export const ALLOWED_COOKING = [
  'lpgElectric',
  'induction',
  'biomassWood',
  'keroseneCoal'
];

export const ALLOWED_HEATING = ['none', 'electric', 'woodCoal', 'gas'];
export const ALLOWED_BUDGETS = ['freeOnly', 'lowCost', 'moderate'];
export const ALLOWED_PURIFIERS = ['none', 'hepa', 'diyBoxFan'];

/**
 * Validate and normalize a user profile using allow-lists.
 * @param {object} raw
 */
export function normalizeProfile(raw = {}) {
  const groups = Array.isArray(raw.groups)
    ? raw.groups.filter((g) => ALLOWED_GROUPS.includes(g))
    : [];
  const commute = ALLOWED_COMMUTES.includes(raw.commute)
    ? raw.commute
    : 'publicTransit';
  const cooking = ALLOWED_COOKING.includes(raw.cooking)
    ? raw.cooking
    : 'lpgElectric';
  const heating = ALLOWED_HEATING.includes(raw.heating) ? raw.heating : 'none';
  const budget = ALLOWED_BUDGETS.includes(raw.budget) ? raw.budget : 'freeOnly';
  const purifier = ALLOWED_PURIFIERS.includes(raw.purifier)
    ? raw.purifier
    : 'none';

  return { groups, commute, cooking, heating, budget, purifier };
}

/**
 * Localized string helper for plan items.
 */
function tr(lang, en, hi, gu) {
  if (lang === 'hi') return hi || en;
  if (lang === 'gu') return gu || en;
  return en;
}

/**
 * Generate a complete, personalized Clean Air Plan.
 * @param {number} aqiInput
 * @param {object} rawProfile
 * @param {string} [lang='en']
 */
export function generatePlan(aqiInput, rawProfile = {}, lang = 'en') {
  const aqi = validateAqi(aqiInput) ?? 150;
  const profile = normalizeProfile(rawProfile);
  const band = getCpcbBand(aqi);
  const pm25 = cpcbAqiToPm25(aqi);
  const whoMultiple = getWhoMultiple(pm25);

  const isSevere = aqi > 400;
  const isVeryPoor = aqi > 300;
  const isPoorPlus = aqi > 200;
  const isModeratePlus = aqi > 100;
  const hasVulnerable =
    profile.groups.includes('children') ||
    profile.groups.includes('elderly') ||
    profile.groups.includes('pregnant') ||
    profile.groups.includes('asthmaCopd') ||
    profile.groups.includes('heartDiabetes');

  // 1. Morning / Daytime / Evening Routine
  const morning = [];
  const daytime = [];
  const evening = [];

  if (isPoorPlus || (isModeratePlus && hasVulnerable)) {
    morning.push({
      title: tr(
        lang,
        'Skip early-morning outdoor walks or runs; stretch indoors instead',
        'सुबह जल्दी की सैर या दौड़ टालें; घर के अंदर हल्का व्यायाम करें',
        'સવારમાં વહેલા ચાલવા કે દોડવા જવાનું ટાળો; ઘરમાં જ હળવી કસરત કરો'
      ),
      why: tr(
        lang,
        'Cold winter mornings trap smog near the ground (temperature inversion), and brisk exercise makes you breathe 5–10× more polluted air.',
        'सर्दियों की सुबह ठंड के कारण प्रदूषण ज़मीन के पास जम जाता है, और तेज़ व्यायाम से आप 5-10 गुना ज़्यादा ज़हरीली हवा अंदर खींचते हैं।',
        'શિયાળાની સવારે ઠંડીથી પ્રદૂષણ જમીન નજીક ફસાઈ રહે છે અને કસરતથી 5-10 ગણી વધુ પ્રદૂષિત હવા શ્વાસમાં જાય છે.'
      ),
      effect: tr(
        lang,
        'Cuts peak morning PM2.5 inhalation right when roadside and inversion levels are highest.',
        'सड़क किनारे और सुबह के चरम प्रदूषण के समय फेफड़ों में ज़हरीले कण जाने से रोकता है।',
        'સવારના પીક પ્રદૂષણ સમયે ફેફસાંમાં PM2.5 જવાનું રોકે છે.'
      ),
      costTier: 'free'
    });
  } else {
    morning.push({
      title: tr(
        lang,
        'Keep outdoor activity light and away from busy main roads',
        'बाहरी गतिविधियां हल्की रखें और मुख्य सड़कों से दूर रहें',
        'બહારની પ્રવૃત્તિઓ હળવી રાખો અને મુખ્ય રસ્તાઓથી દૂર રહો'
      ),
      why: tr(
        lang,
        'Vehicle exhaust concentrates within 50–100 metres of heavy traffic.',
        'वाहनों का ज़हरीला धुआं मुख्य सड़कों के 50-100 मीटर के दायरे में सबसे सघन होता है।',
        'વાહનોનો ધુમાડો મુખ્ય રસ્તાના 50-100 મીટરના વિસ્તારમાં સૌથી વધુ હોય છે.'
      ),
      effect: tr(
        lang,
        'Reduces exposure to fresh tailpipe particles during morning rush.',
        'सुबह के ट्रैफिक में वाहनों के ताज़े धुएं से सीधे संपर्क को कम करता है।',
        'સવારના ધસારામાં વાહનોના ધુમાડાથી બચાવે છે.'
      ),
      costTier: 'free'
    });
  }

  if (profile.groups.includes('children')) {
    morning.push({
      title: isVeryPoor
        ? tr(
            lang,
            'Keep children indoors for play; check school smog advisories',
            'बच्चों को घर के अंदर ही खेलने दें; स्कूल की स्मॉग एडवाइजरी देखें',
            'બાળકોને ઘરમાં જ રમાડો; શાળાની સ્મોગ એડવાઇઝરી તપાસો'
          )
        : tr(
            lang,
            'Pack a comfortable mask for the school commute if AQI is above 150',
            'यदि AQI 150 से अधिक हो तो स्कूल जाते समय बच्चे को आरामदायक मास्क दें',
            'જો AQI 150 થી વધુ હોય તો શાળાએ જતાં બાળક માટે આરામદાયક માસ્ક રાખો'
          ),
      why: tr(
        lang,
        'Children breathe faster per kilogram of body weight while their lungs are still growing.',
        'बच्चों के फेफड़े विकसित हो रहे होते हैं और वे प्रति किलो वज़न वयस्कों से अधिक सांस लेते हैं।',
        'બાળકોના ફેફસાં વિકાસ પામી રહ્યા હોય છે અને તેઓ ઝડપથી શ્વાસ લે છે.'
      ),
      effect: tr(
        lang,
        'Protects developing airways from irritation and asthma flare-ups.',
        'सांस की नलियों में जलन और दमे के दौरे से बचाता है।',
        'શ્વાસનળીમાં બળતરા અને અસ્થમાના હુમલાથી રક્ષણ આપે છે.'
      ),
      costTier: 'free'
    });
  }

  if (profile.groups.includes('asthmaCopd')) {
    morning.push({
      title: tr(
        lang,
        'Keep rescue inhaler and prescribed controller medicines ready before leaving',
        'घर से निकलने से पहले इनहेलर और नियमित दवाएं साथ रखें',
        'ઘર બહાર નીકળતાં પહેલાં ઇન્હેલર અને નિયમિત દવાઓ સાથે રાખો'
      ),
      why: tr(
        lang,
        'Cold, particle-heavy air can narrow airways suddenly.',
        'ठंडी और प्रदूषित हवा सांस की नलियों को अचानक सिकोड़ सकती है।',
        'ઠંડી અને પ્રદૂષિત હવા શ્વાસનળીને અચાનક સંકોચી શકે છે.'
      ),
      effect: tr(
        lang,
        'Prevents delays in treating sudden wheezing or chest tightness.',
        'अचानक सांस फूलने या सीने में जकड़न पर तुरंत राहत देता है।',
        'અચાનક શ્વાસ ચડવા પર સમયસર સારવાર પૂરી પાડે છે.'
      ),
      costTier: 'free'
    });
  }

  // Daytime
  daytime.push({
    title: isPoorPlus
      ? tr(
          lang,
          'Briefly air out rooms only in the warmest afternoon window (1–4 PM) if outdoor haze has lifted',
          'दोपहर में (1 से 4 बजे) जब धूप खिली हो तभी 10-15 मिनट के लिए खिड़की खोलें',
          'બપોરે 1 થી 4 વચ્ચે તડકો હોય ત્યારે જ થોડીવાર માટે બારી ખોલો'
        )
      : tr(
          lang,
          'Open opposite windows for 15–20 minutes midday for fresh cross-ventilation',
          'दोपहर में 15-20 मिनट आमने-सामने की खिड़कियां खोलकर ताज़ा हवा आने दें',
          'બપોરે 15-20 મિનિટ સામસામેની બારીઓ ખોલી વેન્ટિલેશન કરો'
        ),
    why: tr(
      lang,
      'Afternoon sun warms the ground and usually lifts trapped winter smog better than morning or night.',
      'दोपहर की धूप ज़मीन को गर्म करती है जिससे सुबह का जमा हुआ स्मॉग ऊपर उठ जाता है।',
      'બપોરનો તડકો જમીનને ગરમ કરી સવારના જામેલા સ્મોગને ઉપર હટાવી દે છે.'
    ),
    effect: tr(
      lang,
      'Clears stale indoor CO2 and cooking fumes without letting in peak morning/evening smog.',
      'सुबह या शाम के भारी स्मॉग को अंदर आने दिए बिना कमरे की पुरानी हवा और खाना पकाने का धुआं बाहर निकालता है।',
      'સવાર-સાંજના ભારે સ્મોગ વિના ઘરની વાસી હવા અને રસોઈનો ધુમાડો બહાર કાઢે છે.'
    ),
    costTier: 'free'
  });

  if (
    profile.commute === 'twoWheeler' ||
    profile.commute === 'walk' ||
    profile.commute === 'cycle'
  ) {
    daytime.push({
      title: isModeratePlus
        ? tr(
            lang,
            'Use side streets away from diesel traffic and wear a fitted N95 mask',
            'डीज़ल ट्रैफिक वाली मुख्य सड़कों के बजाय अंदरूनी रास्तों से जाएं और N95 मास्क पहनें',
            'ડીઝલ ટ્રાફિકવાળા રસ્તા ટાળી અંદરના રસ્તે જાઓ અને N95 માસ્ક પહેરો'
          )
        : tr(
            lang,
            'Prefer tree-lined or side lanes during commute',
            'सफर के लिए पेड़ों वाले या कम ट्रैफिक वाले रास्ते चुनें',
            'મુસાફરી માટે વૃક્ષોવાળા કે ઓછા વાહનોવાળા રસ્તા પસંદ કરો'
          ),
      why: tr(
        lang,
        'Two-wheeler riders, cyclists, and walkers breathe directly at tailpipe height.',
        'दोपहिया चालक, साइकिल सवार और पैदल यात्री सीधे गाड़ियों के साइलेंसर की ऊंचाई पर सांस लेते हैं।',
        'ટુ-વ્હીલર, સાયકલ અને પગપાળા મુસાફરો સીધા વાહનોના સાઇલેન્સરની ઊંચાઈએ શ્વાસ લે છે.'
      ),
      effect: tr(
        lang,
        'Lowers direct exposure to soot and brake dust on the road.',
        'सड़क पर गाड़ियों के काले धुएं और ब्रेक डस्ट के सीधे संपर्क को कम करता है।',
        'રસ્તા પર કાળા ધુમાડા અને ધૂળના સીધા સંપર્કને ઘટાડે છે.'
      ),
      costTier: isModeratePlus ? 'low' : 'free'
    });
  } else if (profile.commute === 'car') {
    daytime.push({
      title: tr(
        lang,
        'Set car AC to "recirculate" mode in heavy traffic or tunnels',
        'भारी ट्रैफिक या सुरंग में कार एसी को "रीसर्क्युलेट (अंदरूनी हवा)" मोड पर रखें',
        'ભારે ટ્રાફિકમાં કારના એસીને "રીસર્ક્યુલેટ" મોડ પર રાખો'
      ),
      why: tr(
        lang,
        'Outside-air intake pulls concentrated exhaust from vehicles ahead straight into the cabin.',
        'बाहरी हवा का मोड आगे चल रहे वाहनों का घना धुआं सीधे कार के अंदर खींच लेता है।',
        'બહારની હવાનો મોડ આગળના વાહનોનો ધુમાડો સીધો કારની અંદર ખેંચે છે.'
      ),
      effect: tr(
        lang,
        'Reduces cabin PM2.5 buildup during slow-moving winter traffic.',
        'सर्दियों के धीमे ट्रैफिक में कार के अंदर PM2.5 का स्तर कम रखता है।',
        'શિયાળાના ટ્રાફિકમાં કારની અંદર PM2.5 નું સ્તર નિયંત્રિત રાખે છે.'
      ),
      costTier: 'free'
    });
  }

  if (profile.groups.includes('outdoorWorker')) {
    daytime.push({
      title: tr(
        lang,
        'Take short breaks away from traffic/dust and wash face and eyes with clean water',
        'धुएं और धूल से दूर छोटे ब्रेक लें और समय-समय पर चेहरे और आंखों को साफ पानी से धोएं',
        'ટ્રાફિક અને ધૂળથી દૂર વિરામ લો અને સ્વચ્છ પાણીથી મોં-આંખો ધોવો'
      ),
      why: tr(
        lang,
        'Continuous 8-hour roadside or construction exposure dries and irritates eyes and throat.',
        'सड़क किनारे या निर्माण स्थल पर 8 घंटे लगातार रहने से आंखों और गले में सूखापन और जलन होती है।',
        'રસ્તા પર 8 કલાક સતત રહેવાથી આંખો અને ગળામાં બળતરા થાય છે.'
      ),
      effect: tr(
        lang,
        'Removes settled dust from skin and eyes and gives lungs brief relief.',
        'त्वचा और आंखों से जमी धूल हटाता है और फेफड़ों को राहत देता है।',
        'આંખો અને ચહેરા પરની ધૂળ દૂર કરી ફેફસાંને રાહત આપે છે.'
      ),
      costTier: 'free'
    });
  }

  // Evening
  evening.push({
    title: tr(
      lang,
      'Close outer windows and doors before sunset when smog begins settling',
      'सूरज ढलने से पहले खिड़कियां और दरवाज़े बंद कर लें, क्योंकि रात का स्मॉग नीचे बैठने लगता है',
      'સૂર્યાસ્ત પહેલાં બારી-બારણાં બંધ કરી દો, કારણ કે સાંજનો સ્મોગ નીચે બેસવા લાગે છે'
    ),
    why: tr(
      lang,
      'As temperatures drop in the evening, pollution sinks back toward ground level.',
      'शाम को तापमान गिरने पर प्रदूषण दोबारा ज़मीन की सतह पर जमा होने लगता है।',
      'સાંજે ઠંડી વધતાં પ્રદૂષણ ફરી જમીન સપાટી પર જમા થવા લાગે છે.'
    ),
    effect: tr(
      lang,
      'Prevents overnight smog from creeping into sleeping areas.',
      'रात के समय सोने के कमरों में बाहरी जहरीला स्मॉग घुसने से रोकता है।',
      'રાત્રે સૂવાના રૂમમાં બહારનો ઝેરી સ્મોગ પ્રવેશતાં અટકાવે છે.'
    ),
    costTier: 'free'
  });

  if (profile.groups.includes('elderly') || profile.groups.includes('heartDiabetes')) {
    evening.push({
      title: tr(
        lang,
        'Rest in your Clean Room and check for unusual fatigue, cough, or chest tightness',
        'क्लीन रूम में आराम करें और असामान्य थकान, खांसी या सीने में भारीपन पर ध्यान दें',
        'સ્વચ્છ રૂમમાં આરામ કરો અને અસામાન્ય થાક, ઉધરસ કે છાતીમાં દબાણ પર ધ્યાન આપો'
      ),
      why: tr(
        lang,
        'Older adults and people with heart disease or diabetes face higher inflammation risk overnight.',
        'बुज़ुर्गों और हृदय या शुगर के मरीज़ों में रात के समय सूजन और रक्तचाप बढ़ने का अधिक जोखिम होता है।',
        'વડીલો અને હૃદય કે ડાયાબિટીસના દર્દીઓમાં રાત્રે જોખમ વધી જાય છે.'
      ),
      effect: tr(
        lang,
        'Supports safer overnight recovery and early action if symptoms appear.',
        'रात को सुरक्षित नींद सुनिश्चित करता है और लक्षण दिखने पर तुरंत इलाज में मदद करता है।',
        'રાત્રે સલામત ઊંઘ સુનિશ્ચિત કરે છે અને સમયસર સારવારમાં મદદ કરે છે.'
      ),
      costTier: 'free'
    });
  }

  // 2. Indoor Air Hacks (Free -> Low-cost -> Moderate)
  const indoorHacks = [
    {
      title: tr(
        lang,
        'Wet mop floors and wipe surfaces with a damp cloth instead of dry sweeping',
        'सूखी झाड़ू लगाने के बजाय गीला पोछा लगाएं और सतहों को गीले कपड़े से पोंछें',
        'સૂકી સાવરણીના બદલે ભીનું પોતું કરો અને સપાટી ભીના કપડાથી સાફ કરો'
      ),
      why: tr(
        lang,
        'Dry brooms kick settled PM2.5 back into the air for hours; water traps particles.',
        'सूखी झाड़ू से ज़मीन पर बैठे बारीक कण दोबारा हवा में उड़ जाते हैं, जबकि पानी उन्हें चिपका लेता है।',
        'સૂકી સાવરણીથી ધૂળ હવામાં કલાકો સુધી ઊડે છે, જ્યારે પાણી કણોને પકડી લે છે.'
      ),
      effect: tr(
        lang,
        'Removes settled toxic dust from your home without adding airborne particles.',
        'घर से ज़हरीले कण बाहर निकालता है और हवा में दोबारा धूल नहीं फैलने देता।',
        'ઘરમાંથી ઝેરી કણો બહાર કાઢે છે અને હવામાં ધૂળ ફેલાતી અટકાવે છે.'
      ),
      costTier: 'free'
    },
    {
      title: tr(
        lang,
        'Seal gaps under doors and around loose windows using a rolled damp towel or tape',
        'दरवाज़ों के नीचे और खिड़कियों की दरारों में गीला तौलिया या टेप लगाकर सील करें',
        'બારણાં નીચે અને બારીઓની તિરાડોમાં ભીનો ટુવાલ કે ટેપ લગાવી સીલ કરો'
      ),
      why: tr(
        lang,
        'Smog leaks in continuously through small frame gaps even when windows are shut.',
        'खिड़कियां बंद होने पर भी छोटी-छोटी दरारों से बाहरी स्मॉग लगातार अंदर आता रहता है।',
        'બારીઓ બંધ હોય તો પણ નાની તિરાડોમાંથી સ્મોગ સતત અંદર ઘૂસે છે.'
      ),
      effect: tr(
        lang,
        'Slows outdoor smoke infiltration into your main sleeping room.',
        'मुख्य कमरे में बाहरी धुएं के रिसने की रफ्तार को काफी धीमा कर देता है।',
        'મુખ્ય રૂમમાં બહારનો ધુમાડો ઘૂસતો રોકે છે.'
      ),
      costTier: 'free'
    },
    {
      title: tr(
        lang,
        'Set up one "Clean Room" (usually the bedroom) for children, elders, and sleep',
        'बच्चों, बुज़ुर्गों और सोने के लिए घर में एक "क्लीन रूम" (कम से कम खिड़कियों वाला कमरा) बनाएं',
        'બાળકો, વડીલો અને ઊંઘ માટે ઘરમાં એક "ક્લીન રૂમ" બનાવો'
      ),
      why: tr(
        lang,
        'Protecting one smaller room with fewer leaks is far easier and cheaper than the whole house.',
        'पूरे घर की तुलना में एक छोटे कमरे को सील और सुरक्षित रखना बेहद आसान और मुफ़्त है।',
        'આખા ઘર કરતાં એક નાના રૂમને સુરક્ષિત રાખવો સરળ અને સસ્તો છે.'
      ),
      effect: tr(
        lang,
        'Gives the family 8+ hours of cleaner air every night.',
        'परिवार को हर रात 8+ घंटे साफ और सुरक्षित हवा में सांस लेने का अवसर देता है।',
        'પરિવારને દરરોજ રાત્રે 8+ કલાક સ્વચ્છ હવા મળે છે.'
      ),
      costTier: 'free'
    }
  ];

  if (profile.purifier === 'hepa') {
    indoorHacks.push({
      title: tr(
        lang,
        'Run your HEPA purifier continuously in the Clean Room on medium/auto with doors closed',
        'दरवाज़े बंद करके क्लीन रूम में अपने HEPA प्यूरीफायर को मीडियम या ऑटो मोड पर लगातार चलाएं',
        'દરવાજા બંધ રાખી ક્લીન રૂમમાં HEPA પ્યુરિફાયરને મિડિયમ કે ઓટો મોડ પર ચલાવો'
      ),
      why: tr(
        lang,
        'HEPA filters need closed doors to clean room air faster than outside air leaks in.',
        'कमरे का दरवाज़ा बंद रहने पर ही प्यूरीफायर बाहर की हवा से तेज़ गति से कमरे की हवा साफ़ कर पाता है।',
        'રૂમ બંધ હોય ત્યારે જ પ્યુરિફાયર બહારની હવા કરતાં ઝડપથી હવા સાફ કરી શકે છે.'
      ),
      effect: tr(
        lang,
        'Steadily lowers indoor PM2.5; vacuum the outer pre-filter weekly to keep airflow strong.',
        'कमरे में PM2.5 को लगातार कम रखता है; बाहरी प्री-फिल्टर को हफ्ते में एक बार साफ करें।',
        'રૂમમાં PM2.5 ઘટાડે છે; પ્રી-ફિલ્ટર અઠવાડિયે એકવાર સાફ કરો.'
      ),
      costTier: 'free'
    });
  } else if (profile.purifier === 'diyBoxFan') {
    indoorHacks.push({
      title: tr(
        lang,
        'Run your DIY box-fan filter in the Clean Room; replace filter when it turns dark grey',
        'क्लीन रूम में अपना DIY बॉक्स-फैन फिल्टर चलाएं; फिल्टर गहरा सलेटी होने पर बदलें',
        'ક્લીન રૂમમાં તમારું DIY બોક્સ-ફેન ફિલ્ટર ચલાવો; ફિલ્ટર કાળું પડે ત્યારે બદલો'
      ),
      why: tr(
        lang,
        'A MERV-13 filter taped to a standard box fan captures fine PM2.5 particles.',
        'पंघे पर टेप किया गया MERV-13 फिल्टर बारीक PM2.5 कणों को मजबूती से पकड़ लेता है।',
        'પંખા પર લગાવેલું MERV-13 ફિલ્ટર ઝીણા PM2.5 કણોને પકડી લે છે.'
      ),
      effect: tr(
        lang,
        'Provides strong, affordable particle cleaning for one room.',
        'एक कमरे के लिए बहुत कम खर्च में असरदार हवा की सफाई करता है।',
        'ઓછા ખર્ચે એક રૂમની હવા સ્વચ્છ રાખે છે.'
      ),
      costTier: 'low'
    });
  } else if (profile.budget === 'lowCost' || profile.budget === 'moderate') {
    indoorHacks.push({
      title: tr(
        lang,
        'Build a DIY Corsi-Rosenthal box-fan filter (box fan + MERV-13 filter + tape)',
        'सस्ता DIY कोर्सी-रोसेन्थल बॉक्स-फैन फिल्टर बनाएं (पंखे पर MERV-13 फिल्टर टेप करें)',
        'સસ્તું DIY કોર્સી-રોસેન્થલ બોક્સ-ફેન ફિલ્ટર બનાવો (પંખા પર MERV-13 ફિલ્ટર લગાવો)'
      ),
      why: tr(
        lang,
        'A simple 3-speed fan pulling air through a MERV-13 furnace filter traps fine smoke at a fraction of commercial purifier cost.',
        'साधारण पंखा और MERV-13 एयर फिल्टर महंगे प्यूरीफायर की तुलना में 10% खर्च में धुआं साफ करते हैं।',
        'સામાન્ય પંખો અને MERV-13 ફિલ્ટર મોંઘા પ્યુરિફાયર કરતાં 10% ખર્ચે ધુમાડો સાફ કરે છે.'
      ),
      effect: tr(
        lang,
        'Significantly cuts indoor PM2.5 in a single bedroom for around ₹1,000–₹2,000.',
        'लगभग ₹1,000-₹2,000 के खर्च में एक कमरे के अंदर PM2.5 को काफी कम कर देता है।',
        'આશરે ₹1,000-₹2,000 ના ખર્ચે એક રૂમમાં PM2.5 ઘટાડે છે.'
      ),
      costTier: 'low'
    });
  }

  if (profile.budget === 'moderate' && profile.purifier === 'none') {
    indoorHacks.push({
      title: tr(
        lang,
        'If buying a purifier, pick one with a True HEPA (H13) filter and no ionizer/ozone mode',
        'यदि नया प्यूरीफायर खरीद रहे हैं, तो ट्रू HEPA (H13) चुनें और आयोनाइज़र/ओज़ोन मोड से बचें',
        'જો નવું પ્યુરિફાયર ખરીદો તો True HEPA (H13) પસંદ કરો અને આયનાઇઝર મોડ ટાળો'
      ),
      why: tr(
        lang,
        'True HEPA traps 99.97% of 0.3-micron particles, while ionizers can emit lung-irritating ozone.',
        'ट्रू HEPA 99.97% बारीक कण रोकता है, जबकि आयोनाइज़र फेफड़ों को नुकसान पहुंचाने वाली ओज़ोन छोड़ सकते हैं।',
        'True HEPA 99.97% કણો રોકે છે, જ્યારે આયનાઇઝર ઓઝોન પેદા કરી શકે છે.'
      ),
      effect: tr(
        lang,
        'Safe, effective filtration for bedrooms when sized to room square footage.',
        'कमरे के आकार के अनुसार सुरक्षित और असरदार हवा की सफाई देता है।',
        'રૂમના કદ મુજબ સલામત અને અસરકારક સફાઈ આપે છે.'
      ),
      costTier: 'moderate'
    });
  }

  // 3. Sustainable Alternatives
  const sustainableAlternatives = [];

  if (profile.cooking === 'biomassWood' || profile.cooking === 'keroseneCoal') {
    sustainableAlternatives.push({
      title: tr(
        lang,
        'Shift cooking to LPG, induction, or solar/electric if accessible; otherwise cook near an open window with a lid',
        'खाना पकाने के लिए लकड़ी/कोयले के बदले LPG या इंडक्शन अपनाएं; या ढक्कन लगाकर खिड़की पास पकाएं',
        'રસોઈ માટે લાકડા/કોલસાના બદલે LPG કે ઇન્ડક્શન વાપરો; અથવા બારી પાસે ઢાંકીને રાંધો'
      ),
      why: tr(
        lang,
        'Indoor wood, dung, coal, or kerosene fires create PM2.5 levels many times higher than outdoor smog.',
        'लकड़ी, उपले या कोयले का धुआं बाहरी स्मॉग से कई गुना अधिक जहरीला PM2.5 घर के अंदर भर देता है।',
        'લાકડા અને છાણનો ધુમાડો બહારના સ્મોગ કરતાં અનેક ગણો વધુ ઝેરી PM2.5 પેદા કરે છે.'
      ),
      effect: tr(
        lang,
        'Dramatically cuts indoor smoke for the cook and children while reducing black carbon.',
        'खाना बनाने वाली महिलाओं और पास बैठे बच्चों के लिए घर के धुएं को तुरंत भारी मात्रा में घटाता है।',
        'રસોઈ કરનાર અને બાળકો માટે ઘરમાં ધુમાડો ખૂબ ઘટાડે છે.'
      ),
      costTier: 'low'
    });
  } else {
    sustainableAlternatives.push({
      title: tr(
        lang,
        'Use a pot lid and exhaust fan (or open kitchen window briefly) while frying or tadka',
        'तड़का लगाते या तलते समय बर्तन पर ढक्कन रखें और एग्जॉस्ट फैन चलाएं',
        'વઘાર કે તળતી વખતે વાસણ પર ઢાંકણ રાખો અને એક્ઝોસ્ટ ફેન ચલાવો'
      ),
      why: tr(
        lang,
        'High-heat oil frying releases fine droplets and ultrafine particles indoors.',
        'गर्म तेल से निकलने वाले बारीक कण और धुआं कमरों में घंटों फैले रहते हैं।',
        'ગરમ તેલમાંથી નીકળતા ઝીણા કણો ઘરની હવામાં ફેલાય છે.'
      ),
      effect: tr(
        lang,
        'Prevents cooking smoke from spreading into living and sleeping rooms.',
        'रसोई के धुएं को बाकी कमरों में फैलने से रोकता है।',
        'રસોઈનો ધુમાડો અન્ય રૂમમાં ફેલાતો અટકાવે છે.'
      ),
      costTier: 'free'
    });
  }

  if (profile.heating === 'woodCoal') {
    sustainableAlternatives.push({
      title: tr(
        lang,
        'Replace indoor coal/wood sigri with warm layers, hot water bottles, or electric heating',
        'कमरे में लकड़ी या कोयले की सिगड़ी के बदले गर्म कपड़े, गर्म पानी की बोतल या हीटर का प्रयोग करें',
        'રૂમમાં કોલસાની સગડીના બદલે ગરમ કપડાં કે હીટરનો ઉપયોગ કરો'
      ),
      why: tr(
        lang,
        'Burning solid fuel indoors releases deadly carbon monoxide and dense PM2.5.',
        'बंद कमरे में सिगड़ी जलाने से जानलेवा कार्बन मोनोऑक्साइड और जहरीला धुआं भर जाता है।',
        'બંધ રૂમમાં સગડી બાળવાથી જીવલેણ કાર્બન મોનોક્સાઇડ ગેસ પેદા થાય છે.'
      ),
      effect: tr(
        lang,
        'Eliminates a major source of winter indoor poisoning and neighbourhood smoke.',
        'सर्दियों में बंद कमरों में दम घुटने के जानलेवा हादसों को रोकता है।',
        'શિયાળામાં બંધ રૂમમાં ગૂંગળામણના જોખમને દૂર કરે છે.'
      ),
      costTier: 'free'
    });
  }

  sustainableAlternatives.push({
    title: tr(
      lang,
      'Choose metro, bus, carpool, or combined errands instead of solo car/two-wheeler trips',
      'अकेले गाड़ी निकालने के बजाय मेट्रो, बस, कारपूल या साझा सफर चुनें',
      'એકલા વાહન લઈ જવાના બદલે મેટ્રો, બસ કે કારપૂલ પસંદ કરો'
    ),
    why: tr(
      lang,
      'Fewer short cold-start vehicle trips mean lower local tailpipe emissions during winter inversions.',
      'सर्दियों में गाड़ियों के कम चलने से आपके मोहल्ले में वाहनों का प्रदूषण कम होता है।',
      'શિયાળામાં વાહનો ઓછા દોડવાથી સ્થાનિક પ્રદૂષણ ઘટે છે.'
    ),
    effect: tr(
      lang,
      'Lowers both your neighbourhood pollution and weekly CO2 emissions.',
      'आसपास की हवा को सांस लेने योग्य बनाता है और साप्ताहिक कार्बन उत्सर्जन घटाता है।',
      'સ્થાનિક હવાનું પ્રદૂષણ અને કાર્બન ઉત્સર્જન ઘટાડે છે.'
    ),
    costTier: 'free'
  });

  // 4. Things to Avoid
  const avoid = [
    {
      title: tr(
        lang,
        'Do not burn dry leaves, garbage, plastic, or rubber for warmth or disposal',
        'ठंड से बचने या कचरा हटाने के लिए सूखे पत्ते, कूड़ा, प्लास्टिक या टायर न जलाएं',
        'ઠંડીથી બચવા કે કચરો હટાવવા સૂકા પાંદડા, પ્લાસ્ટિક કે કચરો ન બાળો'
      ),
      why: tr(
        lang,
        'Open waste burning releases toxic dioxins, heavy metals, and dense smoke at breathing height.',
        'खुले में कचरा जलाने से सांस की ऊंचाई पर अत्यधिक जहरीला धुआं और हानिकारक गैसें निकलती हैं।',
        'ખુલ્લામાં કચરો બાળવાથી અત્યંત ઝેરી ધુમાડો પેદા થાય છે.'
      ),
      effect: tr(
        lang,
        'Prevents severe local air spikes for your entire street.',
        'आपकी पूरी गली और मोहल्ले में प्रदूषण का अचानक स्तर बढ़ने से रोकता है।',
        'તમારા વિસ્તારમાં પ્રદૂષણનું સ્તર અચાનક વધતું અટકાવે છે.'
      ),
      costTier: 'free'
    },
    {
      title: tr(
        lang,
        'Avoid burning agarbatti (incense), dhoop, mosquito coils, or candles indoors',
        'कमरे के अंदर अगरबत्ती, धूप, मच्छर की कॉइल या मोमबत्तियां न जलाएं',
        'રૂમની અંદર અગરબત્તી, ધૂપ કે મચ્છરની કોઈલ ન સળગાવો'
      ),
      why: tr(
        lang,
        'Indoor smoke from incense and coils adds heavy PM2.5 inside closed winter rooms.',
        'अगरबत्ती और कॉइल का धुआं बंद कमरों में भारी मात्रा में जहरीला PM2.5 भर देता है।',
        'અગરબત્તી અને કોઈલનો ધુમાડો બંધ રૂમમાં PM2.5 નું સ્તર વધારે છે.'
      ),
      effect: tr(
        lang,
        'Keeps indoor air cleaner; use window screens or bed nets instead of coils.',
        'कमरे की हवा साफ रखता है; कॉइल के बजाय मच्छरदानी या जाली का उपयोग करें।',
        'રૂમની હવા સ્વચ્છ રાખે છે; કોઈલના બદલે મચ્છરદાની વાપરો.'
      ),
      costTier: 'free'
    },
    {
      title: tr(
        lang,
        'Avoid dry sweeping, vacuuming without a HEPA filter, or idling vehicles near doors',
        'सूखी झाड़ू न लगाएं और घर के दरवाज़े के पास गाड़ी स्टार्ट करके न छोड़ें',
        'સૂકી સાવરણી ન મારો અને ઘરના દરવાજા પાસે વાહન ચાલુ ન રાખો'
      ),
      why: tr(
        lang,
        'These stir up fine dust or push exhaust directly into ground-floor homes.',
        'इससे ज़मीन पर बैठे बारीक कण दोबारा उड़ते हैं या गाड़ी का धुआं सीधे घर के अंदर भर जाता है।',
        'આનાથી ધૂળ ફરી હવામાં ઊડે છે અથવા વાહનનો ધુમાડો સીધો ઘરમાં ઘૂસે છે.'
      ),
      effect: tr(
        lang,
        'Prevents sudden indoor particle spikes.',
        'घर के अंदर प्रदूषण का अचानक स्तर बढ़ने से रोकता है।',
        'ઘરની અંદર પ્રદૂષણનું પ્રમાણ વધતું અટકાવે છે.'
      ),
      costTier: 'free'
    }
  ];

  // 5. Mask Advice
  let maskAdvice;
  if (!isModeratePlus) {
    maskAdvice = {
      recommended: false,
      title: tr(
        lang,
        'Mask optional for most people today',
        'आज अधिकांश लोगों के लिए मास्क ऐच्छिक है',
        'આજે મોટાભાગના લોકો માટે માસ્ક વૈકલ્પિક છે'
      ),
      why: tr(
        lang,
        'AQI is in the Good or Satisfactory range (≤100).',
        `AQI अच्छा या संतोषजनक स्तर (≤100) पर है।`,
        `AQI સારો કે સંતોષકારક (≤100) સ્તરે છે.`
      ),
      effect: tr(
        lang,
        'If you have severe asthma or work next to heavy traffic, a fitted N95 still helps.',
        'यदि आपको गंभीर दमा है या आप सड़क किनारे काम करते हैं तो N95 फिर भी मददगार है।',
        'જો ગંભીર અસ્થમા હોય કે રસ્તા પર કામ કરતાં હો તો N95 મદદરૂપ છે.'
      )
    };
  } else if (!isPoorPlus) {
    maskAdvice = {
      recommended: hasVulnerable || profile.groups.includes('outdoorWorker'),
      title: tr(
        lang,
        'Use a well-fitted N95 / FFP2 mask for sensitive groups and roadside commutes',
        'संवेदनशील लोगों और सड़क पर आने-जाने वालों के लिए N95/FFP2 मास्क पहनना बेहतर है',
        'સંવેદનશીલ જૂથો અને મુસાફરો માટે ફિટિંગવાળો N95/FFP2 માસ્ક પહેરવો સારો'
      ),
      why: tr(
        lang,
        'Cloth and loose surgical masks let fine PM2.5 pass through gaps.',
        'कपड़े और ढीले सर्जिकल मास्क के किनारों से बारीक PM2.5 छनकर नहीं रुकता।',
        'કાપડના માસ્કમાંથી ઝીણો PM2.5 સરળતાથી પસાર થાય છે.'
      ),
      effect: tr(
        lang,
        'A snug N95 without exhalation gaps filters fine particles during outdoor travel.',
        'सही फिटिंग वाला N95 सफर के दौरान फेफड़ों में ज़हरीले कण जाने से रोकता है।',
        'યોગ્ય ફિટિંગવાળો N95 શ્વાસમાં ઝેરી કણો જતાં અટકાવે છે.'
      )
    };
  } else {
    maskAdvice = {
      recommended: true,
      title: tr(
        lang,
        'Wear a well-fitted N95 or FFP2 mask whenever outdoors',
        'घर से बाहर निकलते समय अच्छी फिटिंग वाला N95 या FFP2 मास्क अवश्य पहनें',
        'બહાર જતી વખતે યોગ્ય ફિટિંગવાળો N95 કે FFP2 માસ્ક અવશ્ય પહેરો'
      ),
      why: tr(
        lang,
        `AQI is ${aqi} (${band.id}). Fine particles easily bypass cloth or surgical masks.`,
        `AQI स्तर ${aqi} (${band.id}) है। कपड़े के मास्क बारीक जहरीले कणों को नहीं रोक पाते।`,
        `AQI સ્તર ${aqi} (${band.id}) છે. કાપડના માસ્ક ઝીણા કણો રોકી શકતા નથી.`
      ),
      effect: tr(
        lang,
        'Properly sealed N95/FFP2 masks substantially cut inhaled PM2.5. Note: Never put tight N95 masks on children under 2 or anyone struggling to breathe.',
        'सही N95 सांस में जाने वाले 80%+ बारीक कणों को रोक देता है। ध्यान दें: 2 वर्ष से छोटे बच्चों को टाइट N95 न लगाएं।',
        'N95 શ્વાસમાં જતાં ઝેરી કણો ખૂબ ઘટાડે છે. નોંધ: 2 વર્ષથી નાના બાળકને ટાઈટ N95 ન પહેરાવો.'
      )
    };
  }

  // 6. When to Seek Medical Care (MoHFW red flags)
  const medicalRedFlags = [
    tr(
      lang,
      'Difficulty breathing or shortness of breath even while resting',
      'बैठे रहने या आराम करने पर भी सांस लेने में भारी तकलीफ या सांस फूलना',
      'આરામ કરતી વખતે પણ શ્વાસ લેવામાં ભારે તકલીફ થવી'
    ),
    tr(
      lang,
      'Wheezing or asthma attack that does not improve after using your rescue inhaler',
      'इनहेलर लेने के बाद भी सीने में घरघराहट या दमे का दौरा ठीक न होना',
      'ઇન્હેલર લીધા પછી પણ છાતીમાં ઘરઘરાટી કે અસ્થમામાં રાહત ન થવી'
    ),
    tr(
      lang,
      'Chest pain, tightness, dizziness, or bluish tint on lips or fingernails',
      'सीने में दर्द, भारी जकड़न, चक्कर आना या होंठों-नाखूनों का नीला पड़ना',
      'છાતીમાં દુખાવો, ભારે દબાણ, ચક્કર આવવા કે હોઠ-નખ વાદળી પડવા'
    ),
    tr(
      lang,
      'In infants or elderly: unusually fast breathing, drowsiness, or refusal to eat/drink',
      'छोटे बच्चों या बुज़ुर्गों में: असामान्य रूप से तेज़ सांस, अत्यधिक सुस्ती या खाना-पीना छोड़ना',
      'બાળકો કે વડીલોમાં: અસામાન્ય ઝડપી શ્વાસ, ભારે સુસ્તી કે ખાવા-પીવાની ના પાડવી'
    )
  ];

  return {
    aqi,
    pm25,
    whoMultiple,
    band,
    profile,
    isSevere,
    isPoorPlus,
    morning,
    daytime,
    evening,
    indoorHacks,
    sustainableAlternatives,
    avoid,
    maskAdvice,
    medicalRedFlags
  };
}
