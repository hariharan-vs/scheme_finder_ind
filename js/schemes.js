/* SchemeFinder – scheme database
 * ---------------------------------------------------------------
 * Each scheme:
 *   id, lvl ('c' central | 's' state), st (state code or null), cat (category),
 *   link (official site), rules (eligibility rules, see js/matcher.js),
 *   n (name), d (what you get), e (who can apply) – each in en / ta / hi.
 *   closed:true  -> shows a "new applications may be closed" notice.
 *
 * Rules (all optional):
 *   ageMin, ageMax, gender:[...], occ:[...], cat:[...], area:'rural'|'urban',
 *   inc: max yearly family income in INR, flags:[...] (ALL needed),
 *   flagsAny:[...], notFlags:[...], anyOf:[ {gender|cat|flags...}, ... ]
 *
 * Details were checked against public sources up to 2026. Rules are a
 * simplified summary – the official site is always the final authority.
 */
(function (root) {
  'use strict';
  var T = function (en, ta, hi) { return { en: en, ta: ta, hi: hi }; };

  var S = [
    /* ───────────── CENTRAL: AGRICULTURE ───────────── */
    {
      id: 'pmkisan', lvl: 'c', cat: 'agri', link: 'https://pmkisan.gov.in/',
      rules: { occ: ['farmer'], flags: ['landowner'] },
      n: T('PM-KISAN Samman Nidhi', 'பிரதமர் கிசான் சம்மான் நிதி (PM-KISAN)', 'पीएम-किसान सम्मान निधि'),
      d: T('₹6,000 a year in three instalments, sent directly to your bank account.',
           'ஆண்டுக்கு ₹6,000, மூன்று தவணைகளில் நேரடியாக வங்கிக் கணக்கில்.',
           'साल में ₹6,000, तीन किस्तों में सीधे बैंक खाते में।'),
      e: T('Farmer families owning cultivable land. Income-tax payers and institutional landholders are excluded.',
           'சாகுபடி நிலம் உள்ள விவசாயக் குடும்பங்கள். வருமான வரி செலுத்துவோர், நிறுவன நில உரிமையாளர்கள் தகுதியற்றவர்கள்.',
           'खेती योग्य भूमि वाले किसान परिवार। आयकरदाता और संस्थागत भूमिधारक पात्र नहीं।')
    },
    {
      id: 'pmfby', lvl: 'c', cat: 'agri', link: 'https://pmfby.gov.in/',
      rules: { occ: ['farmer'] },
      n: T('PM Fasal Bima Yojana (Crop Insurance)', 'பிரதமர் பயிர்க் காப்பீட்டுத் திட்டம்', 'प्रधानमंत्री फसल बीमा योजना'),
      d: T('Insurance cover against crop loss from drought, floods, pests and disease, at a low premium.',
           'வறட்சி, வெள்ளம், பூச்சி, நோயால் ஏற்படும் பயிர் இழப்புக்கு குறைந்த பிரீமியத்தில் காப்பீடு.',
           'सूखा, बाढ़, कीट और रोग से फसल नुकसान पर कम प्रीमियम में बीमा सुरक्षा।'),
      e: T('Farmers (owners and tenants) growing notified crops. Enrol via your bank, CSC or the portal before the cut-off date.',
           'அறிவிக்கப்பட்ட பயிர்களைப் பயிரிடும் விவசாயிகள் (உரிமையாளர், குத்தகைதாரர்). கடைசி தேதிக்கு முன் வங்கி, CSC அல்லது இணையதளம் மூலம் சேரவும்.',
           'अधिसूचित फसल उगाने वाले किसान (मालिक व बटाईदार)। अंतिम तिथि से पहले बैंक, CSC या पोर्टल से नामांकन करें।')
    },
    {
      id: 'pmkusum', lvl: 'c', cat: 'agri', link: 'https://pmkusum.mnre.gov.in/',
      rules: { occ: ['farmer'], flags: ['landowner'] },
      n: T('PM-KUSUM (Solar for Farmers)', 'PM-KUSUM (விவசாயிகளுக்கு சூரிய ஆற்றல்)', 'पीएम-कुसुम (किसानों के लिए सौर ऊर्जा)'),
      d: T('Subsidy on solar pumps and solar plants to cut diesel and power costs, and earn from surplus electricity.',
           'சூரிய ஆற்றல் பம்புகள், ஆலைகளுக்கு மானியம்; டீசல், மின் செலவு குறையும்; உபரி மின்சாரத்தில் வருமானம்.',
           'सोलर पंप व सोलर प्लांट पर सब्सिडी; डीज़ल/बिजली खर्च घटाएँ और अतिरिक्त बिजली से कमाएँ।'),
      e: T('Farmers with agricultural land. Availability and subsidy vary by state agency.',
           'விவசாய நிலம் உள்ள விவசாயிகள். மாநில முகமையைப் பொறுத்து மானியம் மாறுபடும்.',
           'कृषि भूमि वाले किसान। उपलब्धता व सब्सिडी राज्य एजेंसी के अनुसार अलग।')
    },

    /* ───────────── CENTRAL: HEALTH ───────────── */
    {
      id: 'pmjay', lvl: 'c', cat: 'health', link: 'https://pmjay.gov.in/',
      rules: { flagsAny: ['bpl'] },
      n: T('Ayushman Bharat PM-JAY', 'ஆயுஷ்மான் பாரத் PM-JAY', 'आयुष्मान भारत पीएम-जय'),
      d: T('Cashless hospital treatment up to ₹5 lakh per family per year at empanelled hospitals.',
           'பட்டியலிடப்பட்ட மருத்துவமனைகளில் குடும்பத்துக்கு ஆண்டுக்கு ₹5 லட்சம் வரை பணமில்லா சிகிச்சை.',
           'सूचीबद्ध अस्पतालों में प्रति परिवार प्रति वर्ष ₹5 लाख तक कैशलेस इलाज।'),
      e: T('Families identified from the SECC deprivation database (e.g. BPL / priority ration card holders). Check on the portal with your ration card or mobile number.',
           'SECC தரவுத்தளத்தில் அடையாளம் காணப்பட்ட குடும்பங்கள் (எ.கா. BPL / முன்னுரிமை ரேஷன் அட்டை). ரேஷன் அட்டை அல்லது மொபைல் எண்ணுடன் இணையதளத்தில் சரிபார்க்கவும்.',
           'SECC सूची में चिह्नित परिवार (जैसे BPL / प्राथमिकता राशन कार्ड)। राशन कार्ड या मोबाइल नंबर से पोर्टल पर जाँचें।')
    },
    {
      id: 'vayvandana', lvl: 'c', cat: 'health', link: 'https://pmjay.gov.in/',
      rules: { ageMin: 70 },
      n: T('Ayushman Vay Vandana (Age 70+)', 'ஆயுஷ்மான் வய வந்தனா (70+ வயது)', 'आयुष्मान वय वंदना (70+ आयु)'),
      d: T('Free health cover up to ₹5 lakh a year for every citizen aged 70 or above, regardless of income.',
           'வருமானம் எதுவாயினும் 70 வயது மற்றும் அதற்கு மேற்பட்ட அனைவருக்கும் ஆண்டுக்கு ₹5 லட்சம் வரை இலவச மருத்துவக் காப்பீடு.',
           'आय की परवाह किए बिना 70 वर्ष या अधिक आयु के हर नागरिक को सालाना ₹5 लाख तक मुफ़्त स्वास्थ्य कवर।'),
      e: T('All Indian citizens aged 70 and above. Apply with Aadhaar on the portal or app.',
           '70 வயது மற்றும் அதற்கு மேற்பட்ட அனைத்து இந்தியக் குடிமக்கள். ஆதாருடன் இணையதளம்/செயலி மூலம் விண்ணப்பிக்கவும்.',
           '70 वर्ष और उससे अधिक आयु के सभी भारतीय नागरिक। आधार के साथ पोर्टल/ऐप पर आवेदन करें।')
    },
    {
      id: 'pmmvy', lvl: 'c', cat: 'health', link: 'https://pmmvy.wcd.gov.in/',
      rules: { gender: ['female'], flags: ['pregnant'], ageMin: 19 },
      n: T('PM Matru Vandana Yojana', 'பிரதமர் மாத்ரு வந்தனா யோஜனா', 'प्रधानमंत्री मातृ वंदना योजना'),
      d: T('Cash support of ₹5,000 for the first child (₹6,000 for a second girl child) for nutrition and rest.',
           'ஊட்டச்சத்து, ஓய்வுக்காக முதல் குழந்தைக்கு ₹5,000 (இரண்டாவது பெண் குழந்தைக்கு ₹6,000) நிதி உதவி.',
           'पोषण व आराम के लिए पहले बच्चे पर ₹5,000 (दूसरी बेटी पर ₹6,000) की नकद सहायता।'),
      e: T('Pregnant and lactating women aged 19+. Central/state government employees are not eligible. Register at your Anganwadi centre.',
           '19+ வயதுடைய கர்ப்பிணி, பாலூட்டும் பெண்கள். அரசு ஊழியர்கள் தகுதியற்றவர்கள். அங்கன்வாடி மையத்தில் பதிவு செய்யவும்.',
           '19+ आयु की गर्भवती व स्तनपान कराने वाली महिलाएँ। सरकारी कर्मचारी पात्र नहीं। आंगनवाड़ी केंद्र में पंजीकरण कराएँ।')
    },
    {
      id: 'jsy', lvl: 'c', cat: 'health', link: 'https://nhm.gov.in/',
      rules: { gender: ['female'], flags: ['pregnant'] },
      n: T('Janani Suraksha Yojana', 'ஜனனி சுரக்ஷா யோஜனா', 'जननी सुरक्षा योजना'),
      d: T('Cash assistance for delivering your baby in a government or accredited hospital.',
           'அரசு அல்லது அங்கீகரிக்கப்பட்ட மருத்துவமனையில் பிரசவத்துக்கு பண உதவி.',
           'सरकारी या मान्यता प्राप्त अस्पताल में प्रसव पर नकद सहायता।'),
      e: T('Pregnant women; rules vary by state, with priority for BPL, SC and ST women. Register with your ASHA worker or health centre.',
           'கர்ப்பிணிப் பெண்கள்; மாநிலத்துக்கேற்ப விதிகள் மாறும், BPL, SC, ST பெண்களுக்கு முன்னுரிமை. ASHA பணியாளர் அல்லது சுகாதார மையத்தில் பதிவு செய்யவும்.',
           'गर्भवती महिलाएँ; नियम राज्य अनुसार, BPL/SC/ST को प्राथमिकता। आशा कार्यकर्ता या स्वास्थ्य केंद्र में पंजीकरण कराएँ।')
    },

    /* ───────────── CENTRAL: HOUSING ───────────── */
    {
      id: 'pmay_u', lvl: 'c', cat: 'housing', link: 'https://pmaymis.gov.in/',
      rules: { area: 'urban', flags: ['nohouse'], inc: 900000 },
      n: T('PM Awas Yojana – Urban', 'பிரதமர் ஆவாஸ் யோஜனா – நகர்ப்புறம்', 'प्रधानमंत्री आवास योजना – शहरी'),
      d: T('Financial help to build, buy or upgrade a pucca house, including interest subsidy on home loans.',
           'பக்கா வீடு கட்ட, வாங்க, மேம்படுத்த நிதி உதவி; வீட்டுக் கடனுக்கு வட்டி மானியம்.',
           'पक्का घर बनाने, खरीदने या सुधारने में सहायता, होम लोन पर ब्याज सब्सिडी सहित।'),
      e: T('Urban families without a pucca house in the EWS / LIG / MIG income groups (up to about ₹9 lakh a year).',
           'பக்கா வீடு இல்லாத நகர்ப்புற EWS / LIG / MIG குடும்பங்கள் (ஆண்டுக்கு சுமார் ₹9 லட்சம் வரை).',
           'पक्का घर न रखने वाले शहरी EWS / LIG / MIG परिवार (लगभग ₹9 लाख सालाना तक)।')
    },
    {
      id: 'pmay_g', lvl: 'c', cat: 'housing', link: 'https://pmayg.nic.in/',
      rules: { area: 'rural', flags: ['nohouse'] },
      n: T('PM Awas Yojana – Gramin', 'பிரதமர் ஆவாஸ் யோஜனா – ஊரகம்', 'प्रधानमंत्री आवास योजना – ग्रामीण'),
      d: T('About ₹1.2 lakh (₹1.3 lakh in hilly areas) to build a pucca house with a toilet, plus wage support for construction.',
           'கழிப்பறையுடன் கூடிய பக்கா வீடு கட்ட சுமார் ₹1.2 லட்சம் (மலைப்பகுதிகளில் ₹1.3 லட்சம்) மற்றும் கட்டுமானக் கூலி உதவி.',
           'शौचालय सहित पक्का घर बनाने के लिए लगभग ₹1.2 लाख (पहाड़ी क्षेत्रों में ₹1.3 लाख) और निर्माण मज़दूरी सहायता।'),
      e: T('Rural families without a pucca house, selected through the Awaas+ / SECC list and verified by the Gram Sabha.',
           'பக்கா வீடு இல்லாத ஊரகக் குடும்பங்கள்; Awaas+ / SECC பட்டியல் மூலம் தேர்வு, கிராம சபை சரிபார்ப்பு.',
           'पक्का घर न रखने वाले ग्रामीण परिवार; आवास+/SECC सूची से चयन, ग्राम सभा द्वारा सत्यापन।')
    },
    {
      id: 'suryaghar', lvl: 'c', cat: 'housing', link: 'https://pmsuryaghar.gov.in/',
      rules: { notFlags: ['nohouse'] },
      n: T('PM Surya Ghar: Muft Bijli Yojana', 'பிரதமர் சூர்ய கர்: இலவச மின்சாரத் திட்டம்', 'पीएम सूर्य घर: मुफ़्त बिजली योजना'),
      d: T('Central subsidy (up to ₹78,000) on rooftop solar, helping you get up to 300 units of free electricity a month.',
           'கூரை சூரிய மின் அமைப்புக்கு மத்திய மானியம் (₹78,000 வரை); மாதம் 300 யூனிட் வரை இலவச மின்சாரம்.',
           'रूफटॉप सोलर पर केंद्र की सब्सिडी (₹78,000 तक); हर माह 300 यूनिट तक मुफ़्त बिजली।'),
      e: T('Any household with its own house/roof and a valid electricity connection. Apply on the portal and choose a registered vendor.',
           'சொந்த வீடு/கூரை மற்றும் மின் இணைப்பு உள்ள எந்தக் குடும்பமும். இணையதளத்தில் விண்ணப்பித்து பதிவு பெற்ற விற்பனையாளரைத் தேர்வு செய்யவும்.',
           'अपने घर/छत और बिजली कनेक्शन वाला कोई भी परिवार। पोर्टल पर आवेदन कर पंजीकृत विक्रेता चुनें।')
    },

    /* ───────────── CENTRAL: BUSINESS ───────────── */
    {
      id: 'mudra', lvl: 'c', cat: 'business', link: 'https://www.mudra.org.in/',
      rules: { ageMin: 18, occ: ['selfemp', 'vendor', 'artisan', 'unemployed', 'homemaker'] },
      n: T('PM Mudra Yojana', 'பிரதமர் முத்ரா யோஜனா', 'प्रधानमंत्री मुद्रा योजना'),
      d: T('Collateral-free business loans: Shishu (up to ₹50,000), Kishor (up to ₹5 lakh) and Tarun (up to ₹10 lakh).',
           'அடமானமில்லா தொழில் கடன்: சிசு (₹50,000 வரை), கிஷோர் (₹5 லட்சம் வரை), தருண் (₹10 லட்சம் வரை).',
           'बिना गारंटी व्यवसाय ऋण: शिशु (₹50,000 तक), किशोर (₹5 लाख तक), तरुण (₹10 लाख तक)।'),
      e: T('Non-farm small businesses, shopkeepers, traders and new entrepreneurs aged 18+. Apply at any bank, NBFC or MFI.',
           'விவசாயம் அல்லாத சிறு தொழில், கடைக்காரர், வியாபாரிகள், 18+ புதிய தொழில்முனைவோர். எந்த வங்கி, NBFC, MFI-யிலும் விண்ணப்பிக்கலாம்.',
           'गैर-कृषि छोटे व्यवसाय, दुकानदार, व्यापारी व 18+ नए उद्यमी। किसी भी बैंक, NBFC या MFI में आवेदन करें।')
    },
    {
      id: 'standup', lvl: 'c', cat: 'business', link: 'https://www.standupmitra.in/',
      rules: { ageMin: 18, occ: ['selfemp', 'unemployed', 'homemaker'], anyOf: [{ gender: ['female'] }, { cat: ['sc', 'st'] }] },
      n: T('Stand-Up India', 'ஸ்டாண்ட்-அப் இந்தியா', 'स्टैंड-अप इंडिया'),
      d: T('Bank loans of ₹10 lakh to ₹1 crore for a new (first-time) enterprise in manufacturing, services or trading.',
           'உற்பத்தி, சேவை, வர்த்தகத்தில் புதிய தொழில் தொடங்க ₹10 லட்சம் முதல் ₹1 கோடி வரை வங்கிக் கடன்.',
           'विनिर्माण, सेवा या व्यापार में नया उद्यम शुरू करने के लिए ₹10 लाख से ₹1 करोड़ तक बैंक ऋण।'),
      e: T('Women entrepreneurs, or SC/ST entrepreneurs, aged 18+ starting a first-time enterprise.',
           'முதல் முறை தொழில் தொடங்கும் 18+ வயது பெண் தொழில்முனைவோர் அல்லது SC/ST தொழில்முனைவோர்.',
           'पहली बार उद्यम शुरू करने वाली 18+ महिला उद्यमी या SC/ST उद्यमी।')
    },
    {
      id: 'svanidhi', lvl: 'c', cat: 'business', link: 'https://pmsvanidhi.mohua.gov.in/',
      rules: { area: 'urban', occ: ['vendor'] },
      n: T('PM SVANidhi (Street Vendors)', 'PM SVANidhi (தெருவோர வியாபாரிகள்)', 'पीएम स्वनिधि (रेहड़ी-पटरी वाले)'),
      d: T('Collateral-free working-capital loan starting at ₹15,000, with larger follow-on loans and cashback on digital payments.',
           '₹15,000 முதல் அடமானமில்லா மூலதனக் கடன்; பெரிய தொடர் கடன்கள், டிஜிட்டல் பணப்பரிவர்த்தனைக்கு கேஷ்பேக்.',
           '₹15,000 से शुरू बिना गारंटी कार्यशील पूँजी ऋण, आगे बड़े ऋण और डिजिटल भुगतान पर कैशबैक।'),
      e: T('Urban street vendors with a vending certificate or letter of recommendation from the local body.',
           'விற்பனைச் சான்று அல்லது உள்ளாட்சி பரிந்துரைக் கடிதம் உள்ள நகர்ப்புற தெருவோர வியாபாரிகள்.',
           'विक्रय प्रमाणपत्र या स्थानीय निकाय की सिफ़ारिश वाले शहरी रेहड़ी-पटरी विक्रेता।')
    },
    {
      id: 'pmegp', lvl: 'c', cat: 'business', link: 'https://www.kviconline.gov.in/pmegpeportal/',
      rules: { ageMin: 18, occ: ['selfemp', 'unemployed', 'artisan', 'worker', 'homemaker'] },
      n: T('PMEGP – Employment Generation Programme', 'PMEGP – வேலைவாய்ப்பு உருவாக்கத் திட்டம்', 'पीएमईजीपी – रोज़गार सृजन कार्यक्रम'),
      d: T('15–35% subsidy on project cost for starting a new micro-enterprise.',
           'புதிய குறுந்தொழில் தொடங்க திட்டச் செலவில் 15–35% மானியம்.',
           'नया सूक्ष्म उद्यम शुरू करने पर परियोजना लागत का 15–35% अनुदान।'),
      e: T('Adults aged 18+ (8th pass for larger projects) starting a new unit. Higher subsidy for women, SC/ST, OBC, minorities and rural applicants.',
           'புதிய தொழில் தொடங்கும் 18+ வயது நபர்கள் (பெரிய திட்டங்களுக்கு 8ஆம் வகுப்பு). பெண்கள், SC/ST, OBC, சிறுபான்மையினர், ஊரகத்தினருக்கு அதிக மானியம்.',
           'नई इकाई शुरू करने वाले 18+ वयस्क (बड़ी परियोजनाओं हेतु 8वीं पास)। महिला, SC/ST, OBC, अल्पसंख्यक व ग्रामीण को अधिक अनुदान।')
    },
    {
      id: 'vishwakarma', lvl: 'c', cat: 'business', link: 'https://pmvishwakarma.gov.in/',
      rules: { ageMin: 18, occ: ['artisan'] },
      n: T('PM Vishwakarma', 'பிரதமர் விஸ்வகர்மா', 'पीएम विश्वकर्मा'),
      d: T('Skill training with stipend, a ₹15,000 toolkit voucher and collateral-free loans up to ₹3 lakh at a low interest rate.',
           'உதவித்தொகையுடன் திறன் பயிற்சி, ₹15,000 கருவித்தொகுப்பு வவுச்சர், குறைந்த வட்டியில் ₹3 லட்சம் வரை அடமானமில்லா கடன்.',
           'वजीफ़े सहित कौशल प्रशिक्षण, ₹15,000 का टूलकिट वाउचर और कम ब्याज पर ₹3 लाख तक बिना गारंटी ऋण।'),
      e: T('Traditional artisans and craftspeople (carpenter, potter, tailor, blacksmith, etc.) aged 18+, working with hands and tools.',
           'கைகளாலும் கருவிகளாலும் பணிபுரியும் 18+ வயது பாரம்பரிய கைவினைஞர்கள் (தச்சர், குயவர், தையல்காரர், கொல்லர் போன்றோர்).',
           'हाथ व औज़ारों से काम करने वाले 18+ पारंपरिक कारीगर (बढ़ई, कुम्हार, दर्ज़ी, लोहार आदि)।')
    },

    /* ───────────── CENTRAL: WOMEN & FAMILY ───────────── */
    {
      id: 'ujjwala', lvl: 'c', cat: 'women', link: 'https://www.pmuy.gov.in/',
      rules: { gender: ['female'], ageMin: 18, flags: ['bpl'] },
      n: T('PM Ujjwala Yojana', 'பிரதமர் உஜ்வலா யோஜனா', 'प्रधानमंत्री उज्ज्वला योजना'),
      d: T('Free LPG connection with financial support for the stove and first refill.',
           'இலவச LPG இணைப்பு; அடுப்பு மற்றும் முதல் சிலிண்டருக்கு நிதி உதவி.',
           'मुफ़्त एलपीजी कनेक्शन, चूल्हे व पहली रिफ़िल के लिए आर्थिक सहायता।'),
      e: T('Adult women from BPL / priority households without an LPG connection.',
           'LPG இணைப்பு இல்லாத BPL / முன்னுரிமைக் குடும்பங்களின் வயது வந்த பெண்கள்.',
           'LPG कनेक्शन न रखने वाले BPL / प्राथमिकता परिवारों की वयस्क महिलाएँ।')
    },
    {
      id: 'ssy', lvl: 'c', cat: 'women', link: 'https://www.indiapost.gov.in/',
      rules: { flags: ['girlchild'] },
      n: T('Sukanya Samriddhi Yojana', 'செல்வமகள் சேமிப்புத் திட்டம் (சுகன்யா சம்ரித்தி)', 'सुकन्या समृद्धि योजना'),
      d: T('High-interest, tax-benefit savings account for a girl child’s education and marriage expenses.',
           'பெண் குழந்தையின் கல்வி, திருமணச் செலவுக்கு அதிக வட்டி, வரிச் சலுகையுடன் கூடிய சேமிப்புக் கணக்கு.',
           'बेटी की पढ़ाई व शादी के लिए ऊँची ब्याज दर और कर लाभ वाला बचत खाता।'),
      e: T('Parents/guardians of a girl child below 10 years. Open at a post office or authorised bank.',
           '10 வயதுக்குட்பட்ட பெண் குழந்தையின் பெற்றோர்/பாதுகாவலர். அஞ்சலகம் அல்லது வங்கியில் தொடங்கலாம்.',
           '10 वर्ष से कम आयु की बच्ची के माता-पिता/अभिभावक। डाकघर या अधिकृत बैंक में खाता खोलें।')
    },
    {
      id: 'daynrlm', lvl: 'c', cat: 'women', link: 'https://aajeevika.gov.in/',
      rules: { gender: ['female'], area: 'rural', ageMin: 18 },
      n: T('DAY-NRLM / Lakhpati Didi (Self-Help Groups)', 'DAY-NRLM / லட்சாதிபதி சகோதரி (சுய உதவிக் குழுக்கள்)', 'दीनदयाल अंत्योदय-NRLM / लखपति दीदी (स्वयं सहायता समूह)'),
      d: T('Join a women’s self-help group for revolving funds, low-interest bank loans and livelihood training.',
           'மகளிர் சுய உதவிக் குழுவில் சேர்ந்து சுழல் நிதி, குறைந்த வட்டிக் கடன், வாழ்வாதாரப் பயிற்சி பெறுங்கள்.',
           'महिला स्वयं सहायता समूह से जुड़कर रिवॉल्विंग फंड, कम ब्याज ऋण और आजीविका प्रशिक्षण पाएँ।'),
      e: T('Women from rural households. Start by contacting your block or Gram Panchayat livelihood mission office.',
           'ஊரகக் குடும்பங்களைச் சேர்ந்த பெண்கள். வட்டார/கிராம பஞ்சாயத்து வாழ்வாதார இயக்க அலுவலகத்தை அணுகவும்.',
           'ग्रामीण परिवारों की महिलाएँ। अपने ब्लॉक या ग्राम पंचायत के आजीविका मिशन कार्यालय से संपर्क करें।')
    },

    /* ───────────── CENTRAL: SOCIAL SECURITY ───────────── */
    {
      id: 'jansuraksha', lvl: 'c', cat: 'social', link: 'https://www.jansuraksha.gov.in/',
      rules: { ageMin: 18, ageMax: 70 },
      n: T('PM Jan Suraksha Insurance (PMJJBY + PMSBY)', 'PM ஜன் சுரக்ஷா காப்பீடு (PMJJBY + PMSBY)', 'पीएम जन सुरक्षा बीमा (PMJJBY + PMSBY)'),
      d: T('₹2 lakh life cover (about ₹436 a year) and ₹2 lakh accident cover (₹20 a year), auto-debited from your bank account.',
           '₹2 லட்சம் ஆயுள் காப்பீடு (ஆண்டுக்கு சுமார் ₹436) மற்றும் ₹2 லட்சம் விபத்துக் காப்பீடு (ஆண்டுக்கு ₹20); வங்கிக் கணக்கிலிருந்து தானாகப் பிடித்தம்.',
           '₹2 लाख जीवन बीमा (लगभग ₹436/वर्ष) और ₹2 लाख दुर्घटना बीमा (₹20/वर्ष), बैंक खाते से स्वतः कटौती।'),
      e: T('Bank account holders: life cover for ages 18–50, accident cover for ages 18–70.',
           'வங்கிக் கணக்கு உள்ளவர்கள்: ஆயுள் காப்பீடு 18–50 வயது, விபத்துக் காப்பீடு 18–70 வயது.',
           'बैंक खाताधारक: जीवन बीमा 18–50 वर्ष, दुर्घटना बीमा 18–70 वर्ष।')
    },
    {
      id: 'apy', lvl: 'c', cat: 'social', link: 'https://www.jansuraksha.gov.in/',
      rules: { ageMin: 18, ageMax: 40 },
      n: T('Atal Pension Yojana', 'அடல் ஓய்வூதியத் திட்டம்', 'अटल पेंशन योजना'),
      d: T('Guaranteed monthly pension of ₹1,000–₹5,000 after age 60, based on what you contribute.',
           'உங்கள் பங்களிப்பைப் பொறுத்து 60 வயதுக்குப் பின் மாதம் ₹1,000–₹5,000 உறுதியான ஓய்வூதியம்.',
           'आपके अंशदान के अनुसार 60 वर्ष के बाद ₹1,000–₹5,000 मासिक सुनिश्चित पेंशन।'),
      e: T('Citizens aged 18–40 with a bank account. Income-tax payers are not eligible.',
           'வங்கிக் கணக்கு உள்ள 18–40 வயது குடிமக்கள். வருமான வரி செலுத்துவோர் தகுதியற்றவர்கள்.',
           'बैंक खाते वाले 18–40 वर्ष के नागरिक। आयकरदाता पात्र नहीं।')
    },
    {
      id: 'pmsym', lvl: 'c', cat: 'social', link: 'https://maandhan.in/',
      rules: { ageMin: 18, ageMax: 40, occ: ['worker', 'vendor', 'artisan'], inc: 180000 },
      n: T('PM Shram Yogi Maan-dhan', 'PM ஷ்ரம் யோகி மான்-தன்', 'पीएम श्रम योगी मान-धन'),
      d: T('Assured pension of ₹3,000 a month after age 60 for unorganised workers.',
           'அமைப்புசாரா தொழிலாளர்களுக்கு 60 வயதுக்குப் பின் மாதம் ₹3,000 உறுதியான ஓய்வூதியம்.',
           'असंगठित श्रमिकों के लिए 60 वर्ष के बाद ₹3,000 मासिक सुनिश्चित पेंशन।'),
      e: T('Unorganised workers aged 18–40 earning up to ₹15,000 a month and not covered by EPFO / ESIC / NPS.',
           'மாதம் ₹15,000 வரை சம்பாதிக்கும், EPFO / ESIC / NPS-ல் இல்லாத 18–40 வயது அமைப்புசாரா தொழிலாளர்கள்.',
           'EPFO/ESIC/NPS से बाहर, मासिक ₹15,000 तक कमाने वाले 18–40 वर्ष के असंगठित श्रमिक।')
    },
    {
      id: 'eshram', lvl: 'c', cat: 'social', link: 'https://eshram.gov.in/',
      rules: { ageMin: 16, ageMax: 59, occ: ['worker', 'vendor', 'artisan'] },
      n: T('e-Shram Card', 'இ-ஷ்ரம் அட்டை', 'ई-श्रम कार्ड'),
      d: T('Free registration giving ₹2 lakh accident insurance and a single entry point for many worker schemes.',
           'இலவசப் பதிவு; ₹2 லட்சம் விபத்துக் காப்பீடு மற்றும் பல தொழிலாளர் திட்டங்களுக்கான ஒற்றை அடையாளம்.',
           'मुफ़्त पंजीकरण; ₹2 लाख दुर्घटना बीमा और कई श्रमिक योजनाओं का एक प्रवेश द्वार।'),
      e: T('Unorganised workers aged 16–59 who are not EPFO/ESIC members or income-tax payers.',
           'EPFO/ESIC உறுப்பினர் அல்லாத, வருமான வரி செலுத்தாத 16–59 வயது அமைப்புசாரா தொழிலாளர்கள்.',
           '16–59 वर्ष के असंगठित श्रमिक जो EPFO/ESIC सदस्य या आयकरदाता नहीं हैं।')
    },
    {
      id: 'nsap_old', lvl: 'c', cat: 'social', link: 'https://nsap.nic.in/',
      rules: { ageMin: 60, flags: ['bpl'] },
      n: T('Indira Gandhi National Old Age Pension (NSAP)', 'இந்திரா காந்தி தேசிய முதியோர் ஓய்வூதியம் (NSAP)', 'इंदिरा गांधी राष्ट्रीय वृद्धावस्था पेंशन (NSAP)'),
      d: T('Monthly pension for poor elderly persons; many states add their own top-up.',
           'ஏழை முதியோருக்கு மாத ஓய்வூதியம்; பல மாநிலங்கள் கூடுதல் தொகை சேர்க்கின்றன.',
           'गरीब बुज़ुर्गों के लिए मासिक पेंशन; कई राज्य अपनी ओर से राशि जोड़ते हैं।'),
      e: T('Aged 60+ and living below the poverty line (BPL). Apply at your Gram Panchayat, ward office or state portal.',
           '60+ வயது, வறுமைக் கோட்டுக்குக் கீழ் (BPL). கிராம பஞ்சாயத்து, வார்டு அலுவலகம் அல்லது மாநில இணையதளத்தில் விண்ணப்பிக்கவும்.',
           '60+ आयु और गरीबी रेखा से नीचे (BPL)। ग्राम पंचायत, वार्ड कार्यालय या राज्य पोर्टल पर आवेदन करें।')
    },
    {
      id: 'nsap_widow', lvl: 'c', cat: 'social', link: 'https://nsap.nic.in/',
      rules: { gender: ['female'], ageMin: 40, ageMax: 79, flags: ['widow', 'bpl'] },
      n: T('Indira Gandhi National Widow Pension (NSAP)', 'இந்திரா காந்தி தேசிய விதவை ஓய்வூதியம் (NSAP)', 'इंदिरा गांधी राष्ट्रीय विधवा पेंशन (NSAP)'),
      d: T('Monthly pension for widows from BPL households.',
           'BPL குடும்பங்களைச் சேர்ந்த விதவைகளுக்கு மாத ஓய்வூதியம்.',
           'BPL परिवारों की विधवाओं के लिए मासिक पेंशन।'),
      e: T('Widows aged 40–79 living below the poverty line.',
           'வறுமைக் கோட்டுக்குக் கீழ் வாழும் 40–79 வயது விதவைகள்.',
           'गरीबी रेखा से नीचे रहने वाली 40–79 वर्ष की विधवाएँ।')
    },
    {
      id: 'nsap_disab', lvl: 'c', cat: 'social', link: 'https://nsap.nic.in/',
      rules: { ageMin: 18, ageMax: 79, flags: ['disability', 'bpl'] },
      n: T('Indira Gandhi National Disability Pension (NSAP)', 'இந்திரா காந்தி தேசிய மாற்றுத்திறனாளி ஓய்வூதியம் (NSAP)', 'इंदिरा गांधी राष्ट्रीय दिव्यांग पेंशन (NSAP)'),
      d: T('Monthly pension for persons with severe disability from BPL households.',
           'BPL குடும்பங்களைச் சேர்ந்த கடுமையான மாற்றுத்திறனாளிகளுக்கு மாத ஓய்வூதியம்.',
           'BPL परिवारों के गंभीर दिव्यांगजनों के लिए मासिक पेंशन।'),
      e: T('Persons aged 18–79 with 80% or more disability, living below the poverty line.',
           '80% அல்லது அதற்கு மேல் மாற்றுத்திறன் உள்ள, வறுமைக் கோட்டுக்குக் கீழ் வாழும் 18–79 வயதினர்.',
           '80% या अधिक दिव्यांगता वाले, गरीबी रेखा से नीचे 18–79 वर्ष के व्यक्ति।')
    },
    {
      id: 'udid', lvl: 'c', cat: 'social', link: 'https://www.swavlambancard.gov.in/',
      rules: { flags: ['disability'] },
      n: T('UDID – Unique Disability ID Card', 'UDID – தனித்துவ மாற்றுத்திறனாளி அடையாள அட்டை', 'यूडीआईडी – दिव्यांग विशिष्ट पहचान पत्र'),
      d: T('One national ID that proves your disability and unlocks pensions, scholarships, travel concessions and assistive devices.',
           'மாற்றுத்திறனை நிரூபிக்கும் ஒரே தேசிய அடையாள அட்டை; ஓய்வூதியம், உதவித்தொகை, பயணச் சலுகை, உதவிக் கருவிகள் பெற உதவும்.',
           'दिव्यांगता प्रमाणित करने वाला एकल राष्ट्रीय पहचान पत्र; पेंशन, छात्रवृत्ति, यात्रा रियायत व सहायक उपकरणों के लिए ज़रूरी।'),
      e: T('Persons with a disability as defined by the RPwD Act, 2016. Apply online and get assessed by a medical authority.',
           'RPwD சட்டம் 2016 படி மாற்றுத்திறன் உள்ளவர்கள். ஆன்லைனில் விண்ணப்பித்து மருத்துவ மதிப்பீடு பெறவும்.',
           'RPwD अधिनियम 2016 के अनुसार दिव्यांग व्यक्ति। ऑनलाइन आवेदन करें और चिकित्सा प्राधिकरण से मूल्यांकन कराएँ।')
    },
    {
      id: 'pmjdy', lvl: 'c', cat: 'social', link: 'https://pmjdy.gov.in/',
      rules: { ageMin: 10 },
      n: T('PM Jan Dhan Yojana', 'பிரதமர் ஜன் தன் யோஜனா', 'प्रधानमंत्री जन धन योजना'),
      d: T('Zero-balance bank account with RuPay card, accident insurance and overdraft facility.',
           'பூஜ்ய இருப்புக் கணக்கு, RuPay அட்டை, விபத்துக் காப்பீடு, ஓவர்டிராஃப்ட் வசதி.',
           'ज़ीरो बैलेंस बैंक खाता, RuPay कार्ड, दुर्घटना बीमा और ओवरड्राफ़्ट सुविधा।'),
      e: T('Any Indian citizen aged 10+ who does not yet have a bank account.',
           'இன்னும் வங்கிக் கணக்கு இல்லாத 10+ வயது இந்தியக் குடிமக்கள்.',
           '10+ आयु का कोई भी भारतीय नागरिक जिसका बैंक खाता नहीं है।')
    },

    /* ───────────── CENTRAL: JOBS & SKILLS ───────────── */
    {
      id: 'vbgramg', lvl: 'c', cat: 'jobs', link: 'https://rural.gov.in/',
      rules: { area: 'rural', ageMin: 18 },
      n: T('VB-G RAM G (Rural Job Guarantee, replaced MGNREGA)', 'VB-G RAM G (ஊரக வேலை உறுதித் திட்டம், MGNREGA-க்கு மாற்று)', 'वीबी-जी राम जी (ग्रामीण रोज़गार गारंटी, मनरेगा की जगह)'),
      d: T('Guaranteed 125 days of wage employment a year for rural households whose adults do unskilled manual work.',
           'திறன் தேவையில்லாத உடல் உழைப்பு செய்யும் ஊரகக் குடும்பங்களுக்கு ஆண்டுக்கு 125 நாட்கள் ஊதிய வேலை உறுதி.',
           'अकुशल शारीरिक कार्य करने वाले ग्रामीण परिवारों को साल में 125 दिन मज़दूरी रोज़गार की गारंटी।'),
      e: T('Adults in rural households willing to do unskilled work. Get a job card from your Gram Panchayat.',
           'திறன் தேவையில்லா வேலை செய்யத் தயாரான ஊரகக் குடும்பங்களின் வயது வந்தோர். கிராம பஞ்சாயத்தில் வேலை அட்டை பெறவும்.',
           'अकुशल कार्य के इच्छुक ग्रामीण परिवारों के वयस्क। ग्राम पंचायत से जॉब कार्ड बनवाएँ।')
    },
    {
      id: 'pmkvy', lvl: 'c', cat: 'jobs', link: 'https://www.skillindiadigital.gov.in/',
      rules: { ageMin: 15, ageMax: 45, occ: ['student', 'unemployed', 'worker', 'homemaker'] },
      n: T('Skill India – PMKVY Short-Term Training', 'திறன் இந்தியா – PMKVY குறுகியகாலப் பயிற்சி', 'स्किल इंडिया – PMKVY अल्पकालिक प्रशिक्षण'),
      d: T('Free short-term skill training with certification and placement support.',
           'சான்றிதழ் மற்றும் வேலைவாய்ப்பு உதவியுடன் கூடிய இலவச குறுகியகாலத் திறன் பயிற்சி.',
           'प्रमाणपत्र और प्लेसमेंट सहायता के साथ मुफ़्त अल्पकालिक कौशल प्रशिक्षण।'),
      e: T('Indian youth aged 15–45, including school/college dropouts and the unemployed.',
           'பள்ளி/கல்லூரி இடைநின்றோர், வேலையற்றோர் உட்பட 15–45 வயது இந்திய இளைஞர்கள்.',
           'स्कूल/कॉलेज छोड़ने वालों व बेरोज़गारों सहित 15–45 वर्ष के भारतीय युवा।')
    },

    /* ───────────── CENTRAL: EDUCATION ───────────── */
    {
      id: 'nsp_sc', lvl: 'c', cat: 'edu', link: 'https://scholarships.gov.in/',
      rules: { occ: ['student'], cat: ['sc'], inc: 250000 },
      n: T('Post-Matric Scholarship for SC Students', 'SC மாணவர்களுக்கான மேல்நிலைக்குப் பிந்தைய உதவித்தொகை', 'अनुसूचित जाति छात्रों के लिए पोस्ट-मैट्रिक छात्रवृत्ति'),
      d: T('Covers course fees and a monthly maintenance allowance for SC students studying after Class 10.',
           '10ஆம் வகுப்புக்குப் பின் படிக்கும் SC மாணவர்களுக்கு கட்டணம் மற்றும் மாதாந்திர பராமரிப்புத் தொகை.',
           'कक्षा 10 के बाद पढ़ रहे SC छात्रों के लिए शुल्क व मासिक रखरखाव भत्ता।'),
      e: T('SC students in post-matric courses with family income up to ₹2.5 lakh a year. Apply on the National Scholarship Portal.',
           'குடும்ப ஆண்டு வருமானம் ₹2.5 லட்சம் வரை உள்ள SC மாணவர்கள். தேசிய உதவித்தொகை இணையதளத்தில் விண்ணப்பிக்கவும்.',
           'पारिवारिक आय ₹2.5 लाख सालाना तक वाले SC छात्र। राष्ट्रीय छात्रवृत्ति पोर्टल पर आवेदन करें।')
    },
    {
      id: 'nsp_st', lvl: 'c', cat: 'edu', link: 'https://scholarships.gov.in/',
      rules: { occ: ['student'], cat: ['st'], inc: 250000 },
      n: T('Post-Matric Scholarship for ST Students', 'ST மாணவர்களுக்கான மேல்நிலைக்குப் பிந்தைய உதவித்தொகை', 'अनुसूचित जनजाति छात्रों के लिए पोस्ट-मैट्रिक छात्रवृत्ति'),
      d: T('Covers course fees and a monthly maintenance allowance for ST students studying after Class 10.',
           '10ஆம் வகுப்புக்குப் பின் படிக்கும் ST மாணவர்களுக்கு கட்டணம் மற்றும் மாதாந்திர பராமரிப்புத் தொகை.',
           'कक्षा 10 के बाद पढ़ रहे ST छात्रों के लिए शुल्क व मासिक रखरखाव भत्ता।'),
      e: T('ST students in post-matric courses with family income up to ₹2.5 lakh a year. Apply on the National Scholarship Portal.',
           'குடும்ப ஆண்டு வருமானம் ₹2.5 லட்சம் வரை உள்ள ST மாணவர்கள். தேசிய உதவித்தொகை இணையதளத்தில் விண்ணப்பிக்கவும்.',
           'पारिवारिक आय ₹2.5 लाख सालाना तक वाले ST छात्र। राष्ट्रीय छात्रवृत्ति पोर्टल पर आवेदन करें।')
    },
    {
      id: 'nsp_obc', lvl: 'c', cat: 'edu', link: 'https://scholarships.gov.in/',
      rules: { occ: ['student'], cat: ['obc'], inc: 250000 },
      n: T('PM YASASVI Scholarship (OBC / EBC / DNT)', 'PM YASASVI உதவித்தொகை (OBC / EBC / DNT)', 'पीएम यशस्वी छात्रवृत्ति (OBC / EBC / DNT)'),
      d: T('Scholarship for OBC, EBC and DNT students from Class 9 onwards; the amount depends on the course.',
           '9ஆம் வகுப்பு முதல் OBC, EBC, DNT மாணவர்களுக்கு உதவித்தொகை; படிப்புக்கேற்ப தொகை.',
           'कक्षा 9 से OBC, EBC व DNT छात्रों के लिए छात्रवृत्ति; राशि पाठ्यक्रम पर निर्भर।'),
      e: T('OBC students with family income up to ₹2.5 lakh a year. Apply on the National Scholarship Portal.',
           'குடும்ப ஆண்டு வருமானம் ₹2.5 லட்சம் வரை உள்ள OBC மாணவர்கள். தேசிய உதவித்தொகை இணையதளத்தில் விண்ணப்பிக்கவும்.',
           'पारिवारिक आय ₹2.5 लाख सालाना तक वाले OBC छात्र। राष्ट्रीय छात्रवृत्ति पोर्टल पर आवेदन करें।')
    },
    {
      id: 'nsp_min', lvl: 'c', cat: 'edu', link: 'https://scholarships.gov.in/',
      rules: { occ: ['student'], flags: ['minority'], inc: 200000 },
      n: T('Scholarships for Minority Students', 'சிறுபான்மை மாணவர்களுக்கான உதவித்தொகைகள்', 'अल्पसंख्यक छात्रों के लिए छात्रवृत्तियाँ'),
      d: T('Merit-cum-means and post-matric scholarships for students from notified minority communities.',
           'அறிவிக்கப்பட்ட சிறுபான்மை சமூக மாணவர்களுக்கு தகுதி-வருமான அடிப்படையிலான உதவித்தொகைகள்.',
           'अधिसूचित अल्पसंख्यक समुदायों के छात्रों के लिए मेरिट-कम-मीन्स व पोस्ट-मैट्रिक छात्रवृत्तियाँ।'),
      e: T('Muslim, Christian, Sikh, Buddhist, Jain or Parsi students with at least 50% marks and family income up to ₹2 lakh.',
           'குறைந்தது 50% மதிப்பெண்ணும் குடும்ப வருமானம் ₹2 லட்சம் வரையும் உள்ள முஸ்லிம், கிறிஸ்தவ, சீக்கிய, பௌத்த, சமண, பார்சி மாணவர்கள்.',
           'कम से कम 50% अंक व पारिवारिक आय ₹2 लाख तक वाले मुस्लिम, ईसाई, सिख, बौद्ध, जैन या पारसी छात्र।')
    },
    {
      id: 'nsp_merit', lvl: 'c', cat: 'edu', link: 'https://scholarships.gov.in/',
      rules: { occ: ['student'], inc: 450000 },
      n: T('Central Sector Scholarship (College & University)', 'மத்தியத் துறை உதவித்தொகை (கல்லூரி & பல்கலைக்கழகம்)', 'केंद्रीय क्षेत्र छात्रवृत्ति (कॉलेज व विश्वविद्यालय)'),
      d: T('Yearly scholarship of about ₹12,000–₹20,000 for meritorious students in regular degree courses.',
           'வழக்கமான பட்டப் படிப்புகளில் திறமையான மாணவர்களுக்கு ஆண்டுக்கு சுமார் ₹12,000–₹20,000 உதவித்தொகை.',
           'नियमित डिग्री पाठ्यक्रमों में मेधावी छात्रों के लिए सालाना लगभग ₹12,000–₹20,000 छात्रवृत्ति।'),
      e: T('Students above the 80th percentile in Class 12 board results, with family income up to ₹4.5 lakh.',
           '12ஆம் வகுப்பு வாரியத் தேர்வில் 80வது சதவீதத்துக்கு மேல் பெற்ற, குடும்ப வருமானம் ₹4.5 லட்சம் வரை உள்ள மாணவர்கள்.',
           'कक्षा 12 बोर्ड में 80वें पर्सेंटाइल से ऊपर और पारिवारिक आय ₹4.5 लाख तक वाले छात्र।')
    },

    /* ───────────── TAMIL NADU ───────────── */
    {
      id: 'tn_kmut', lvl: 's', st: 'TN', cat: 'women', link: 'https://kmut.tn.gov.in/',
      rules: { gender: ['female'], ageMin: 21, inc: 250000 },
      n: T('Kalaignar Magalir Urimai Thogai', 'கலைஞர் மகளிர் உரிமைத் தொகை', 'कलैग्नार महिला उरिमै थोगई'),
      d: T('₹1,000 a month paid directly into the bank account of the woman head of the family.',
           'குடும்பத் தலைவியான பெண்ணின் வங்கிக் கணக்கில் மாதம் ₹1,000 நேரடியாக.',
           'परिवार की महिला मुखिया के बैंक खाते में हर माह ₹1,000 सीधे।'),
      e: T('Women heads of families in Tamil Nadu (family ration card) with annual family income up to ₹2.5 lakh. Government employees and income-tax payers are excluded.',
           'தமிழ்நாட்டில் குடும்ப அட்டை உள்ள, குடும்ப ஆண்டு வருமானம் ₹2.5 லட்சம் வரை உள்ள குடும்பத் தலைவிகள். அரசு ஊழியர்கள், வருமான வரி செலுத்துவோர் தகுதியற்றவர்கள்.',
           'तमिलनाडु की परिवार राशन कार्ड वाली महिला मुखिया, पारिवारिक आय ₹2.5 लाख सालाना तक। सरकारी कर्मचारी व आयकरदाता पात्र नहीं।')
    },
    {
      id: 'tn_pudhumai', lvl: 's', st: 'TN', cat: 'edu', link: 'https://www.tn.gov.in/',
      rules: { gender: ['female'], occ: ['student'] },
      n: T('Pudhumai Penn (Higher Education Assurance)', 'புதுமைப் பெண் (உயர்கல்வி உறுதித் திட்டம்)', 'पुदुमै पेन (उच्च शिक्षा आश्वासन योजना)'),
      d: T('₹1,000 a month for girl students from government schools who go on to a degree, diploma or ITI/professional course.',
           'அரசுப் பள்ளியில் படித்து பட்டம், டிப்ளமா, ITI/தொழிற்கல்வி பயிலும் மாணவிகளுக்கு மாதம் ₹1,000.',
           'सरकारी स्कूल से पढ़कर डिग्री, डिप्लोमा या ITI/प्रोफ़ेशनल कोर्स करने वाली छात्राओं को हर माह ₹1,000।'),
      e: T('Girls who studied Classes 6–12 in Tamil Nadu government schools and are now in recognised higher education. Apply through your college.',
           'தமிழ்நாட்டு அரசுப் பள்ளிகளில் 6–12 வகுப்பு பயின்று உயர்கல்வி பயிலும் மாணவிகள். கல்லூரி மூலம் விண்ணப்பிக்கவும்.',
           'तमिलनाडु के सरकारी स्कूलों में कक्षा 6–12 पढ़कर मान्यता प्राप्त उच्च शिक्षा में जा रही छात्राएँ। कॉलेज के माध्यम से आवेदन करें।')
    },
    {
      id: 'tn_pudhalvan', lvl: 's', st: 'TN', cat: 'edu', link: 'https://umis.tn.gov.in/',
      rules: { gender: ['male'], occ: ['student'] },
      n: T('Tamil Pudhalvan', 'தமிழ்ப் புதல்வன்', 'तमिल पुदलवन'),
      d: T('₹1,000 a month for boys from government schools who go on to higher education.',
           'அரசுப் பள்ளியில் படித்து உயர்கல்வி பயிலும் மாணவர்களுக்கு மாதம் ₹1,000.',
           'सरकारी स्कूल से पढ़कर उच्च शिक्षा में जा रहे छात्रों को हर माह ₹1,000।'),
      e: T('Boys who studied Classes 6–12 in Tamil Nadu government / aided Tamil-medium schools and are now in regular higher education. Apply via the UMIS portal with your college.',
           'தமிழ்நாட்டு அரசு/அரசு உதவி பெறும் தமிழ்வழிப் பள்ளிகளில் 6–12 வகுப்பு பயின்று உயர்கல்வி பயிலும் மாணவர்கள். கல்லூரி மூலம் UMIS இணையதளத்தில் விண்ணப்பிக்கவும்.',
           'तमिलनाडु के सरकारी/सहायता प्राप्त तमिल-माध्यम स्कूलों में कक्षा 6–12 पढ़कर नियमित उच्च शिक्षा में जा रहे छात्र। कॉलेज के साथ UMIS पोर्टल पर आवेदन करें।')
    },
    {
      id: 'tn_naan', lvl: 's', st: 'TN', cat: 'jobs', link: 'https://www.naanmudhalvan.tn.gov.in/',
      rules: { ageMin: 16, ageMax: 40, occ: ['student', 'unemployed'] },
      n: T('Naan Mudhalvan (Skilling Platform)', 'நான் முதல்வன் (திறன் மேம்பாட்டுத் தளம்)', 'नान मुदलवन (कौशल विकास मंच)'),
      d: T('Free skill courses, industry certifications and placement support for students and youth.',
           'மாணவர்கள், இளைஞர்களுக்கு இலவசத் திறன் படிப்புகள், தொழில்துறைச் சான்றிதழ்கள், வேலைவாய்ப்பு உதவி.',
           'छात्रों व युवाओं के लिए मुफ़्त कौशल पाठ्यक्रम, उद्योग प्रमाणपत्र और प्लेसमेंट सहायता।'),
      e: T('Tamil Nadu students and unemployed youth. Register on the portal or through your college.',
           'தமிழ்நாட்டு மாணவர்கள், வேலையற்ற இளைஞர்கள். இணையதளத்தில் அல்லது கல்லூரி மூலம் பதிவு செய்யவும்.',
           'तमिलनाडु के छात्र व बेरोज़गार युवा। पोर्टल पर या कॉलेज के माध्यम से पंजीकरण करें।')
    },
    {
      id: 'tn_cmchis', lvl: 's', st: 'TN', cat: 'health', link: 'https://www.cmchistn.com/',
      rules: { inc: 120000 },
      n: T('Chief Minister’s Comprehensive Health Insurance Scheme', 'முதலமைச்சரின் விரிவான மருத்துவக் காப்பீட்டுத் திட்டம்', 'मुख्यमंत्री व्यापक स्वास्थ्य बीमा योजना'),
      d: T('Free treatment up to ₹5 lakh per family per year at empanelled government and private hospitals.',
           'பட்டியலிடப்பட்ட அரசு, தனியார் மருத்துவமனைகளில் குடும்பத்துக்கு ஆண்டுக்கு ₹5 லட்சம் வரை இலவச சிகிச்சை.',
           'सूचीबद्ध सरकारी व निजी अस्पतालों में प्रति परिवार प्रति वर्ष ₹5 लाख तक मुफ़्त इलाज।'),
      e: T('Tamil Nadu families with annual income up to ₹1.2 lakh (income certificate from the VAO/Tahsildar) and a family ration card.',
           'ஆண்டு வருமானம் ₹1.2 லட்சம் வரை (VAO/வட்டாட்சியர் வருமானச் சான்று) மற்றும் குடும்ப அட்டை உள்ள தமிழ்நாட்டுக் குடும்பங்கள்.',
           'वार्षिक आय ₹1.2 लाख तक (VAO/तहसीलदार का आय प्रमाणपत्र) व परिवार राशन कार्ड वाले तमिलनाडु के परिवार।')
    },
    {
      id: 'tn_maternity', lvl: 's', st: 'TN', cat: 'health', link: 'https://www.tn.gov.in/',
      rules: { gender: ['female'], flags: ['pregnant'], inc: 250000 },
      n: T('Dr. Muthulakshmi Reddy Maternity Benefit Scheme', 'டாக்டர் முத்துலட்சுமி ரெட்டி மகப்பேறு நிதி உதவித் திட்டம்', 'डॉ. मुथुलक्ष्मी रेड्डी मातृत्व लाभ योजना'),
      d: T('Financial assistance paid in instalments, plus a nutrition kit, for pregnant women (confirm the current amount on the official site).',
           'கர்ப்பிணிகளுக்கு தவணைகளில் நிதி உதவி மற்றும் ஊட்டச்சத்துப் பெட்டகம் (தற்போதைய தொகையை அதிகாரப்பூர்வ தளத்தில் உறுதிசெய்யவும்).',
           'गर्भवती महिलाओं को किस्तों में आर्थिक सहायता व पोषण किट (वर्तमान राशि आधिकारिक साइट पर पुष्टि करें)।'),
      e: T('Pregnant women from low-income families in Tamil Nadu, registered through the PICME system at your health centre.',
           'தமிழ்நாட்டில் குறைந்த வருமானக் குடும்பங்களைச் சேர்ந்த கர்ப்பிணிகள்; சுகாதார மையத்தில் PICME வழியாகப் பதிவு.',
           'तमिलनाडु के कम आय वाले परिवारों की गर्भवती महिलाएँ; स्वास्थ्य केंद्र पर PICME से पंजीकरण।')
    },
    {
      id: 'tn_oap', lvl: 's', st: 'TN', cat: 'social', link: 'https://www.tnesevai.tn.gov.in/',
      rules: { ageMin: 60, inc: 100000 },
      n: T('Old Age Pension (Tamil Nadu)', 'முதியோர் ஓய்வூதியம் (தமிழ்நாடு)', 'वृद्धावस्था पेंशन (तमिलनाडु)'),
      d: T('Monthly pension for destitute and low-income elderly people.',
           'ஆதரவற்ற, குறைந்த வருமான முதியோருக்கு மாத ஓய்வூதியம்.',
           'निराश्रित व कम आय वाले बुज़ुर्गों के लिए मासिक पेंशन।'),
      e: T('Tamil Nadu residents aged 60+ with no income support. Apply through e-Sevai or the Taluk office.',
           'வருமான ஆதரவு இல்லாத 60+ வயது தமிழ்நாட்டவர். இ-சேவை அல்லது தாலுகா அலுவலகம் மூலம் விண்ணப்பிக்கவும்.',
           'आय सहारा न रखने वाले 60+ आयु के तमिलनाडु निवासी। ई-सेवा या तालुक कार्यालय से आवेदन करें।')
    },
    {
      id: 'tn_widow', lvl: 's', st: 'TN', cat: 'social', link: 'https://www.tnesevai.tn.gov.in/',
      rules: { gender: ['female'], flags: ['widow'], inc: 100000 },
      n: T('Destitute Widow Pension (Tamil Nadu)', 'ஆதரவற்ற விதவை ஓய்வூதியம் (தமிழ்நாடு)', 'निराश्रित विधवा पेंशन (तमिलनाडु)'),
      d: T('Monthly pension for widows with no means of support.',
           'ஆதரவற்ற விதவைகளுக்கு மாத ஓய்வூதியம்.',
           'बिना सहारे वाली विधवाओं के लिए मासिक पेंशन।'),
      e: T('Destitute widows in Tamil Nadu. Apply through e-Sevai or the Taluk office with a widow certificate.',
           'தமிழ்நாட்டில் ஆதரவற்ற விதவைகள். விதவைச் சான்றுடன் இ-சேவை அல்லது தாலுகா அலுவலகம் மூலம் விண்ணப்பிக்கவும்.',
           'तमिलनाडु की निराश्रित विधवाएँ। विधवा प्रमाणपत्र के साथ ई-सेवा या तालुक कार्यालय से आवेदन करें।')
    },
    {
      id: 'tn_disab', lvl: 's', st: 'TN', cat: 'social', link: 'https://www.tnesevai.tn.gov.in/',
      rules: { flags: ['disability'] },
      n: T('Maintenance Allowance for Differently Abled (Tamil Nadu)', 'மாற்றுத்திறனாளிகள் உதவித்தொகை (தமிழ்நாடு)', 'दिव्यांगजन भरण-पोषण भत्ता (तमिलनाडु)'),
      d: T('Monthly allowance for persons with disabilities.',
           'மாற்றுத்திறனாளிகளுக்கு மாதாந்திர உதவித்தொகை.',
           'दिव्यांगजनों के लिए मासिक भत्ता।'),
      e: T('Persons with disabilities in Tamil Nadu holding a disability certificate / UDID. Apply at the District Differently Abled Welfare Office.',
           'மாற்றுத்திறன் சான்று / UDID உள்ள தமிழ்நாட்டு மாற்றுத்திறனாளிகள். மாவட்ட மாற்றுத்திறனாளிகள் நல அலுவலகத்தில் விண்ணப்பிக்கவும்.',
           'दिव्यांगता प्रमाणपत्र/UDID वाले तमिलनाडु के दिव्यांगजन। जिला दिव्यांग कल्याण कार्यालय में आवेदन करें।')
    },
    {
      id: 'tn_uyegp', lvl: 's', st: 'TN', cat: 'business', link: 'https://msmeonline.tn.gov.in/',
      rules: { ageMin: 18, ageMax: 45, occ: ['unemployed', 'selfemp', 'homemaker'] },
      n: T('UYEGP – Unemployed Youth Employment Generation Programme', 'UYEGP – வேலையற்ற இளைஞர் வேலைவாய்ப்பு உருவாக்கத் திட்டம்', 'UYEGP – बेरोज़गार युवा रोज़गार सृजन कार्यक्रम'),
      d: T('Bank loan with a capital subsidy (up to 25%, max ₹2.5 lakh) for starting a new micro enterprise.',
           'புதிய குறுந்தொழில் தொடங்க வங்கிக் கடனுடன் மூலதன மானியம் (25% வரை, அதிகபட்சம் ₹2.5 லட்சம்).',
           'नया सूक्ष्म उद्यम शुरू करने पर बैंक ऋण के साथ पूँजी अनुदान (25% तक, अधिकतम ₹2.5 लाख)।'),
      e: T('Unemployed youth aged 18–35 (up to 45 for women, SC/ST, minorities, disabled and ex-servicemen), at least 8th pass.',
           '18–35 வயது வேலையற்ற இளைஞர்கள் (பெண்கள், SC/ST, சிறுபான்மையினர், மாற்றுத்திறனாளிகள், முன்னாள் படைவீரர்களுக்கு 45 வரை), குறைந்தது 8ஆம் வகுப்பு.',
           '18–35 वर्ष के बेरोज़गार युवा (महिला, SC/ST, अल्पसंख्यक, दिव्यांग व पूर्व सैनिकों हेतु 45 तक), कम से कम 8वीं पास।')
    },
    {
      id: 'tn_housing', lvl: 's', st: 'TN', cat: 'housing', link: 'https://www.tn.gov.in/',
      rules: { area: 'rural', flags: ['nohouse'] },
      n: T('Kalaignar Kanavu Illam (Rural Housing)', 'கலைஞர் கனவு இல்லம் (ஊரக வீட்டுவசதி)', 'कलैग्नार कनवु इल्लम (ग्रामीण आवास)'),
      d: T('Financial support to build a concrete house for eligible rural families who live in huts or kutcha houses.',
           'குடிசை/கச்சா வீடுகளில் வாழும் தகுதியுள்ள ஊரகக் குடும்பங்களுக்கு கான்கிரீட் வீடு கட்ட நிதி உதவி.',
           'झोपड़ी/कच्चे घरों में रहने वाले पात्र ग्रामीण परिवारों को पक्का घर बनाने में आर्थिक सहायता।'),
      e: T('Rural Tamil Nadu families without a pucca house, selected through the Gram Sabha survey.',
           'பக்கா வீடு இல்லாத தமிழ்நாட்டு ஊரகக் குடும்பங்கள்; கிராம சபை கணக்கெடுப்பு மூலம் தேர்வு.',
           'पक्का घर न रखने वाले तमिलनाडु के ग्रामीण परिवार; ग्राम सभा सर्वेक्षण से चयन।')
    },

    /* ───────────── OTHER STATES ───────────── */
    {
      id: 'mh_ladki', lvl: 's', st: 'MH', cat: 'women', closed: true, link: 'https://ladakibahin.maharashtra.gov.in/',
      rules: { gender: ['female'], ageMin: 21, ageMax: 65, inc: 250000 },
      n: T('Mukhyamantri Majhi Ladki Bahin Yojana', 'முக்யமந்திரி மாஜி லட்கி பஹின் யோஜனா (மகாராஷ்டிரா)', 'मुख्यमंत्री माझी लाडकी बहीण योजना'),
      d: T('₹1,500 a month by direct bank transfer for eligible women.',
           'தகுதியுள்ள பெண்களுக்கு மாதம் ₹1,500 நேரடி வங்கிப் பரிமாற்றம்.',
           'पात्र महिलाओं को हर माह ₹1,500 सीधे बैंक खाते में।'),
      e: T('Women of Maharashtra aged 21–65 with family income up to ₹2.5 lakh; yearly Aadhaar e-KYC is mandatory.',
           '21–65 வயது, குடும்ப வருமானம் ₹2.5 லட்சம் வரை உள்ள மகாராஷ்டிரப் பெண்கள்; ஆண்டுதோறும் ஆதார் e-KYC கட்டாயம்.',
           '21–65 वर्ष की, पारिवारिक आय ₹2.5 लाख तक वाली महाराष्ट्र की महिलाएँ; वार्षिक आधार e-KYC अनिवार्य।')
    },
    {
      id: 'ka_gruha', lvl: 's', st: 'KA', cat: 'women', link: 'https://sevasindhugs.karnataka.gov.in/',
      rules: { gender: ['female'], ageMin: 18 },
      n: T('Gruha Lakshmi (Karnataka)', 'கிருஹ லட்சுமி (கர்நாடகா)', 'गृह लक्ष्मी (कर्नाटक)'),
      d: T('₹2,000 a month to the woman head of the family.',
           'குடும்பத் தலைவியான பெண்ணுக்கு மாதம் ₹2,000.',
           'परिवार की महिला मुखिया को हर माह ₹2,000।'),
      e: T('Woman head of a Karnataka ration-card family (APL/BPL/Antyodaya). Income-tax and GST payers are excluded. Apply via Seva Sindhu or a Grama One / Karnataka One centre.',
           'கர்நாடக ரேஷன் அட்டைக் குடும்பத் தலைவி (APL/BPL/அந்த்யோதயா). வருமான வரி, GST செலுத்துவோர் தகுதியற்றவர்கள். சேவா சிந்து அல்லது கிராம ஒன்/கர்நாடக ஒன் மையத்தில் விண்ணப்பிக்கவும்.',
           'कर्नाटक राशन कार्ड परिवार (APL/BPL/अंत्योदय) की महिला मुखिया। आयकर व GST दाता पात्र नहीं। सेवा सिंधु या ग्राम वन/कर्नाटक वन केंद्र से आवेदन करें।')
    },
    {
      id: 'ts_aarogya', lvl: 's', st: 'TS', cat: 'health', link: 'https://www.aarogyasri.telangana.gov.in/',
      rules: { flagsAny: ['bpl'] },
      n: T('Rajiv Aarogyasri (Telangana)', 'ராஜீவ் ஆரோக்யஸ்ரீ (தெலங்கானா)', 'राजीव आरोग्यश्री (तेलंगाना)'),
      d: T('Cashless treatment up to ₹10 lakh per family per year at empanelled hospitals.',
           'பட்டியலிடப்பட்ட மருத்துவமனைகளில் குடும்பத்துக்கு ஆண்டுக்கு ₹10 லட்சம் வரை பணமில்லா சிகிச்சை.',
           'सूचीबद्ध अस्पतालों में प्रति परिवार प्रति वर्ष ₹10 लाख तक कैशलेस इलाज।'),
      e: T('Telangana families holding a white (BPL) ration card or equivalent. Enrolment through the Aarogyasri network hospitals / Mee Seva.',
           'வெள்ளை (BPL) ரேஷன் அட்டை அல்லது அதற்கு இணையான அட்டை உள்ள தெலங்கானா குடும்பங்கள். ஆரோக்யஸ்ரீ வலையமைப்பு மருத்துவமனைகள்/மீ சேவா வழியாகப் பதிவு.',
           'सफ़ेद (BPL) राशन कार्ड या समकक्ष वाले तेलंगाना परिवार। आरोग्यश्री नेटवर्क अस्पताल/मी सेवा से नामांकन।')
    },
    {
      id: 'od_subhadra', lvl: 's', st: 'OD', cat: 'women', link: 'https://subhadra.odisha.gov.in/',
      rules: { gender: ['female'], ageMin: 21, ageMax: 60, inc: 250000 },
      n: T('Subhadra Yojana (Odisha)', 'சுபத்ரா யோஜனா (ஒடிசா)', 'सुभद्रा योजना (ओडिशा)'),
      d: T('₹10,000 a year in two instalments of ₹5,000, for five years, paid by direct bank transfer.',
           'ஐந்து ஆண்டுகளுக்கு, ஆண்டுக்கு ₹10,000 (₹5,000 வீதம் இரு தவணைகள்) நேரடி வங்கிப் பரிமாற்றம்.',
           'पाँच वर्षों तक सालाना ₹10,000 (₹5,000 की दो किस्तें), सीधे बैंक खाते में।'),
      e: T('Women of Odisha aged 21–60 with family income up to ₹2.5 lakh; government employees and income-tax payers are excluded.',
           '21–60 வயது, குடும்ப வருமானம் ₹2.5 லட்சம் வரை உள்ள ஒடிசாப் பெண்கள்; அரசு ஊழியர்கள், வருமான வரி செலுத்துவோர் தகுதியற்றவர்கள்.',
           '21–60 वर्ष की, पारिवारिक आय ₹2.5 लाख तक वाली ओडिशा की महिलाएँ; सरकारी कर्मचारी व आयकरदाता पात्र नहीं।')
    },
    {
      id: 'up_kanya', lvl: 's', st: 'UP', cat: 'women', link: 'https://mksy.up.gov.in/',
      rules: { flags: ['girlchild'], inc: 300000 },
      n: T('Kanya Sumangala Yojana (Uttar Pradesh)', 'கன்யா சுமங்கலா யோஜனா (உத்தரப் பிரதேசம்)', 'कन्या सुमंगला योजना (उत्तर प्रदेश)'),
      d: T('Up to ₹25,000 paid in stages from a girl child’s birth through graduation.',
           'பெண் குழந்தை பிறப்பு முதல் பட்டப்படிப்பு வரை கட்டங்களாக ₹25,000 வரை.',
           'बेटी के जन्म से स्नातक तक चरणों में ₹25,000 तक की सहायता।'),
      e: T('Uttar Pradesh families with annual income up to ₹3 lakh, for up to two daughters.',
           'ஆண்டு வருமானம் ₹3 லட்சம் வரை உள்ள உத்தரப் பிரதேசக் குடும்பங்கள்; இரண்டு மகள்கள் வரை.',
           'वार्षिक आय ₹3 लाख तक वाले उत्तर प्रदेश के परिवार, अधिकतम दो बेटियों के लिए।')
    }
  ];

  var data = {
    list: S,
    categories: ['agri', 'health', 'edu', 'housing', 'women', 'business', 'jobs', 'social'],
    // States / UTs. Codes follow common 2-letter abbreviations.
    states: [
      ['AN', 'Andaman & Nicobar Islands'], ['AP', 'Andhra Pradesh'], ['AR', 'Arunachal Pradesh'],
      ['AS', 'Assam'], ['BR', 'Bihar'], ['CH', 'Chandigarh'], ['CG', 'Chhattisgarh'],
      ['DD', 'Dadra & Nagar Haveli and Daman & Diu'], ['DL', 'Delhi'], ['GA', 'Goa'], ['GJ', 'Gujarat'],
      ['HR', 'Haryana'], ['HP', 'Himachal Pradesh'], ['JK', 'Jammu & Kashmir'], ['JH', 'Jharkhand'],
      ['KA', 'Karnataka'], ['KL', 'Kerala'], ['LA', 'Ladakh'], ['LD', 'Lakshadweep'],
      ['MP', 'Madhya Pradesh'], ['MH', 'Maharashtra'], ['MN', 'Manipur'], ['ML', 'Meghalaya'],
      ['MZ', 'Mizoram'], ['NL', 'Nagaland'], ['OD', 'Odisha'], ['PY', 'Puducherry'], ['PB', 'Punjab'],
      ['RJ', 'Rajasthan'], ['SK', 'Sikkim'], ['TN', 'Tamil Nadu'], ['TS', 'Telangana'], ['TR', 'Tripura'],
      ['UP', 'Uttar Pradesh'], ['UK', 'Uttarakhand'], ['WB', 'West Bengal']
    ]
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = data;
  else root.SF_DATA = data;
})(typeof window !== 'undefined' ? window : globalThis);
