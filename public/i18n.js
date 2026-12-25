/**
 * Client-Side Translation Engine (Marathi: mr, Hindi: hi, English: en)
 * Shared by both public/index.html and public/unit-console-84wsm.html.
 * Exposes window.WsmI18n.{getLang, setLang, t, tValue, onChange, initSwitcher}.
 */
(function () {
  const LANG_KEY = 'wsm_unit_lang';
  const SUPPORTED = ['mr', 'hi', 'en'];

  const TRANSLATIONS = {
    mr: {
      siteTitle: 'Dr. B. R. Ambedkar Open Unit, Washim',
      siteSubtitle: 'Open Unit • सदस्य नोंदणी आणि सामाजिक उपक्रम',
      navHome: 'मुख्यपृष्ठ',
      navRegister: 'सदस्य नोंदणी',

      heroBadge: 'खुले स्काऊटिंग व समाजसेवा युनिट • वाशिम',
      heroTitle: 'स्वागत आहे — एकत्र शिकूया, सेवा करूया!',
      heroDesc:
        'स्काऊटिंगची पूर्वमाहिती असो वा नसो, समाजसेवा, नेतृत्व आणि विविध उपक्रमांमध्ये सहभागी होण्याची इच्छा असलेल्या प्रत्येकाचे Dr. B. R. Ambedkar Open Unit, Washim मध्ये स्वागत आहे.',
      mottoMain: '“सेवा, शिस्त आणि मैत्री”',
      mottoSub: 'Learn together • Serve together • Grow together',

      stat1Label: 'सदस्य नोंदणी',
      stat1Val: 'ऑनलाइन अर्ज',
      stat2Label: 'खुला सहभाग',
      stat2Val: 'सर्वांसाठी संधी',
      stat3Label: 'सामाजिक उपक्रम',
      stat3Val: 'सेवा व नेतृत्व',

      activitiesHeading: 'आमचे प्रमुख उपक्रम',
      act1Title: 'समाजसेवा आणि स्वच्छता',
      act1Desc: 'सार्वजनिक उपक्रम, पर्यावरण संवर्धन आणि स्थानिक सेवा कार्यांमध्ये सक्रिय सहभाग.',
      act2Title: 'नेतृत्व व व्यक्तिमत्त्व विकास',
      act2Desc: 'संवाद कौशल्य, टीमवर्क आणि जबाबदार नागरिकत्वाची घडण करणारे प्रशिक्षण.',
      act3Title: 'स्काऊटिंग व शिस्तबद्ध उपक्रम',
      act3Desc: 'नवीन शिकणाऱ्यांसाठी मार्गदर्शन, शिबिरे आणि मैदानी उपक्रमांचे आयोजन.',
      ctaRegister: 'नोंदणी अर्ज भरा',

      regTitle: 'नवीन सदस्य नोंदणी',
      regSubtitle:
        'कृपया आवश्यक ती अचूक माहिती भरा. १८ वर्षांखालील सदस्यांसाठी पालक किंवा संरक्षकांची संमती आवश्यक आहे.',
      lblName: 'पूर्ण नाव *',
      phName: 'उदा. सुरेश जाधव',
      lblPhone: 'मोबाईल नंबर *',
      phPhone: '१० अंकी मोबाईल नंबर',
      lblAgegroup: 'वयोगट *',
      optSelect: 'निवडा',
      optUnder18: '१८ वर्षांखालील',
      opt18Plus: '१८ वर्षे किंवा अधिक',
      lblPlace: 'शहर / गाव',
      phPlace: 'उदा. वाशिम',
      lblInterest: 'सहभागाची आवड *',
      optVolunteer: 'स्वयंसेवक',
      optEvent: 'कार्यक्रम सहभागी',
      optLearnScouting: 'स्काऊटिंग शिकण्याची इच्छा',
      optOther: 'इतर',
      lblTraining: 'पूर्वी स्काऊटिंग प्रशिक्षण घेतले आहे का?',
      optNo: 'नाही',
      optYes: 'होय',
      lblNote: 'तुमच्याबद्दल थोडक्यात (ऐच्छिक)',
      phNote: 'तुमची आवड किंवा मागील अनुभव लिहू शकता...',
      consentText:
        'मी दिलेली माहिती योग्य असून युनिट निवड समितीद्वारे माझ्या अर्जाची तपासणी केली जाण्यास माझी संमती आहे.',
      submitBtn: 'अर्ज सबमिट करा',
      submittingBtn: 'अर्ज सबमिट होत आहे...',
      backHomeBtn: 'मुख्यपृष्ठावर परत जा',

      errName: 'कृपया किमान २ अक्षरांचे पूर्ण नाव भरा.',
      errPhone: 'कृपया १० अंकी वैध मोबाईल नंबर भरा.',
      errAgegroup: 'कृपया वयोगट निवडा.',
      errInterest: 'कृपया सहभागाची आवड निवडा.',
      errConsent: 'कृपया माहिती तपासणी संमती बॉक्सवर टिक करा.',
      errSubmitFail: 'अर्ज सबमिट होऊ शकला नाही. कृपया पुन्हा प्रयत्न करा.',
      errNetwork: 'सर्व्हरशी संपर्क होऊ शकला नाही. कृपया इंटरनेट तपासा आणि पुन्हा प्रयत्न करा.',

      thankTitle: 'Thank You for Joining!',
      thankSubtitle: 'Dr. B. R. Ambedkar Open Unit, Washim',
      thankRefPrefix: 'नोंदणी संदर्भ क्रमांक:',
      thankMsg1: 'तुमचा रजिस्ट्रेशन अर्ज यशस्वीरीत्या डेटाबेसमध्ये जतन करण्यात आला आहे.',
      thankMsg2: 'आमच्या Open Unit मध्ये सहभागी होण्याची इच्छा दाखवल्याबद्दल मनःपूर्वक धन्यवाद!',
      thankMsg3:
        'तुमची माहिती तपासल्यानंतर पुढील प्रक्रियेबाबत तुम्हाला कळवण्यात येईल. हा अर्ज प्राप्त झाल्याचा संदेश आहे; अधिकृत सदस्यत्व मंजुरी युनिट तपासणीनंतर दिली जाईल.',
      thankSign: '— Dr. B. R. Ambedkar Open Unit, Washim',
      thankHomeBtn: 'मुख्यपृष्ठावर जा',
      thankNewBtn: 'नवीन अर्ज भरा',

      ctaLocation: 'वाशिम, महाराष्ट्र • सर्वांसाठी खुला सहभाग',
      footerPlace: 'वाशिम, महाराष्ट्र',
      footerRights: '© २०२६ Dr. B. R. Ambedkar Open Unit, Washim. सर्व हक्क राखीव.',

      // Admin portal
      adminHeaderSub: 'सुरक्षित व्यवस्थापन पोर्टल • अर्ज व सदस्य नोंदी',
      viewMainSite: 'मुख्य वेबसाइट पहा',
      logoutBtn: 'लॉगआउट',
      loginTitle: 'पोर्टल लॉगिन',
      loginSubtitle: 'सदस्य अर्ज तपासण्यासाठी अधिकृत Username आणि Password प्रविष्ट करा.',
      lblUsername: 'Username',
      phUsername: 'Username प्रविष्ट करा',
      lblPassword: 'Password',
      phPassword: 'Password प्रविष्ट करा',
      showPw: 'दाखवा',
      hidePw: 'लपवा',
      loginBtn: 'लॉगिन करा',
      loggingInBtn: 'तपासणी सुरू आहे...',
      errLoginEmpty: 'कृपया Username आणि Password भरा.',
      errLoginFail: 'लॉगिन अयशस्वी झाले.',

      dashTitle: 'सदस्य अर्ज डॅशबोर्ड',
      loggedInAs: 'लॉगिन:',
      storageChecking: 'डेटाबेस तपासत आहे...',
      storagePg: 'PostgreSQL डेटाबेस कनेक्टेड (applications टेबल)',
      storageLocal: 'लोकल डेव्ह स्टोअर (.data/applications.json)',
      storageMissing: 'PostgreSQL कनेक्टेड नाही (DATABASE_URL सेट करा)',

      dashTotal: 'एकूण अर्ज',
      dashApproved: 'मंजूर सदस्य',
      dashPending: 'प्रलंबित अर्ज',
      dashRejected: 'नाकारलेले अर्ज',

      phSearch: 'नाव, मोबाईल किंवा गाव शोधा...',
      filterAll: 'सर्व स्थिती',
      statusPending: 'प्रलंबित',
      statusApproved: 'मंजूर',
      statusRejected: 'नाकारले',
      refreshBtn: 'रिफ्रेश',
      exportCsvBtn: 'CSV यादी डाउनलोड',
      clearAllBtn: 'सर्व नोंदी हटवा',

      thId: 'क्र.',
      thName: 'नाव',
      thPhone: 'मोबाईल',
      thAge: 'वयोगट',
      thPlace: 'शहर / गाव',
      thInterest: 'आवड',
      thTraining: 'प्रशिक्षण',
      thDate: 'नोंदणी दिनांक',
      thStatus: 'स्थिती',
      thActions: 'कृती',
      loadingRows: 'माहिती लोड होत आहे...',
      emptyRows: 'अजून कोणतेही अर्ज आलेले नाहीत.',
      noFilterRows: 'फिल्टरनुसार कोणतेही अर्ज सापडले नाहीत.',
      notePrefix: 'टीप:',

      actApprove: 'मंजूर',
      actReject: 'नाकारले',
      actEdit: 'बदल',
      actDelete: 'हटवा',

      editModalTitle: 'अर्ज माहिती बदला',
      lblEditStatus: 'स्थिती',
      lblEditNote: 'टीप / माहिती',
      cancelBtn: 'रद्द करा',
      saveEditBtn: 'बदल जतन करा',

      msgStatusUpdated: 'अर्ज #{id} ची स्थिती "{status}" करण्यात आली.',
      msgDeleted: 'अर्ज #{id} हटवला गेला.',
      msgUpdated: 'अर्ज #{id} ची माहिती अद्यतनित झाली.',
      msgClearedAll: 'सर्व नोंदी यशस्वीरीत्या हटवल्या गेल्या.',
      confirmDeleteOne: 'अर्ज #{id} ({name}) कायमचा हटवायचा का?',
      confirmClearAll: 'डेटाबेसमधील सर्व अर्ज कायमचे हटवायचे आहेत का? ही कृती परत फिरवता येणार नाही.',
      errLoadData: 'डेटा लोड होऊ शकला नाही.',
      errServerConn: 'सर्व्हरशी संपर्क होऊ शकला नाही.',
      errGeneric: 'तांत्रिक अडचण आली.',
      adminFooter: 'सुरक्षित युनिट व्यवस्थापन पोर्टल'
    },

    hi: {
      siteTitle: 'Dr. B. R. Ambedkar Open Unit, Washim',
      siteSubtitle: 'Open Unit • सदस्य पंजीकरण एवं सामाजिक उपक्रम',
      navHome: 'मुख्य पृष्ठ',
      navRegister: 'सदस्य पंजीकरण',

      heroBadge: 'खुला स्काउटिंग एवं समाजसेवा यूनिट • वाशिम',
      heroTitle: 'स्वागत है — साथ सीखें, सेवा करें!',
      heroDesc:
        'स्काउटिंग की पूर्व जानकारी हो या न हो, समाजसेवा, नेतृत्व और विभिन्न गतिविधियों में भाग लेने की इच्छा रखने वाले प्रत्येक व्यक्ति का Dr. B. R. Ambedkar Open Unit, Washim में स्वागत है।',
      mottoMain: '“सेवा, अनुशासन और मित्रता”',
      mottoSub: 'Learn together • Serve together • Grow together',

      stat1Label: 'सदस्य पंजीकरण',
      stat1Val: 'ऑनलाइन आवेदन',
      stat2Label: 'खुली भागीदारी',
      stat2Val: 'सभी के लिए अवसर',
      stat3Label: 'सामाजिक उपक्रम',
      stat3Val: 'सेवा और नेतृत्व',

      activitiesHeading: 'हमारे प्रमुख उपक्रम',
      act1Title: 'समाजसेवा और स्वच्छता',
      act1Desc: 'सार्वजनिक अभियानों, पर्यावरण संरक्षण और स्थानीय सेवा कार्यों में सक्रिय भागीदारी।',
      act2Title: 'नेतृत्व एवं व्यक्तित्व विकास',
      act2Desc: 'संवाद कौशल, टीमवर्क और जिम्मेदार नागरिकता विकसित करने वाला प्रशिक्षण।',
      act3Title: 'स्काउटिंग और अनुशासित गतिविधियाँ',
      act3Desc: 'नए सदस्यों के लिए मार्गदर्शन, शिविर और मैदानी गतिविधियों का आयोजन।',
      ctaRegister: 'पंजीकरण फॉर्म भरें',

      regTitle: 'नया सदस्य पंजीकरण',
      regSubtitle:
        'कृपया आवश्यक एवं सही जानकारी भरें। १८ वर्ष से कम आयु के सदस्यों के लिए माता-पिता या अभिभावक की सहमति आवश्यक है।',
      lblName: 'पूरा नाम *',
      phName: 'उदा. सुरेश जाधव',
      lblPhone: 'मोबाइल नंबर *',
      phPhone: '10 अंकों का मोबाइल नंबर',
      lblAgegroup: 'आयु वर्ग *',
      optSelect: 'चुनें',
      optUnder18: '१८ वर्ष से कम',
      opt18Plus: '१८ वर्ष या अधिक',
      lblPlace: 'शहर / गाँव',
      phPlace: 'उदा. वाशिम',
      lblInterest: 'भागीदारी की रुचि *',
      optVolunteer: 'स्वयंसेवक',
      optEvent: 'कार्यक्रम प्रतिभागी',
      optLearnScouting: 'स्काउटिंग सीखने की इच्छा',
      optOther: 'अन्य',
      lblTraining: 'क्या आपने पहले स्काउटिंग प्रशिक्षण लिया है?',
      optNo: 'नहीं',
      optYes: 'हाँ',
      lblNote: 'अपने बारे में संक्षेप में (वैकल्पिक)',
      phNote: 'अपनी रुचि या पिछला अनुभव लिख सकते हैं...',
      consentText:
        'मेरे द्वारा दी गई जानकारी सही है और यूनिट चयन समिति द्वारा मेरे आवेदन की जांच किए जाने की मेरी सहमति है।',
      submitBtn: 'आवेदन सबमिट करें',
      submittingBtn: 'आवेदन सबमिट हो रहा है...',
      backHomeBtn: 'मुख्य पृष्ठ पर लौटें',

      errName: 'कृपया कम से कम 2 अक्षरों का पूरा नाम भरें।',
      errPhone: 'कृपया 10 अंकों का वैध मोबाइल नंबर भरें।',
      errAgegroup: 'कृपया आयु वर्ग चुनें।',
      errInterest: 'कृपया भागीदारी की रुचि चुनें।',
      errConsent: 'कृपया जानकारी जांच सहमति बॉक्स पर टिक करें।',
      errSubmitFail: 'आवेदन सबमिट नहीं हो सका। कृपया पुनः प्रयास करें।',
      errNetwork: 'सर्वर से संपर्क नहीं हो सका। कृपया इंटरनेट जांचें और पुनः प्रयास करें।',

      thankTitle: 'Thank You for Joining!',
      thankSubtitle: 'Dr. B. R. Ambedkar Open Unit, Washim',
      thankRefPrefix: 'पंजीकरण संदर्भ क्रमांक:',
      thankMsg1: 'आपका पंजीकरण आवेदन सफलतापूर्वक डेटाबेस में सुरक्षित कर लिया गया है।',
      thankMsg2: 'हमारे Open Unit में शामिल होने की इच्छा दिखाने के लिए हार्दिक धन्यवाद!',
      thankMsg3:
        'आपकी जानकारी की जांच के बाद आगे की प्रक्रिया के बारे में आपको सूचित किया जाएगा। यह आवेदन प्राप्ति की सूचना है; आधिकारिक सदस्यता स्वीकृति यूनिट जांच के बाद दी जाएगी।',
      thankSign: '— Dr. B. R. Ambedkar Open Unit, Washim',
      thankHomeBtn: 'मुख्य पृष्ठ पर जाएं',
      thankNewBtn: 'नया आवेदन भरें',

      ctaLocation: 'वाशिम, महाराष्ट्र • सभी के लिए खुली भागीदारी',
      footerPlace: 'वाशिम, महाराष्ट्र',
      footerRights: '© 2026 Dr. B. R. Ambedkar Open Unit, Washim. सर्वाधिकार सुरक्षित।',

      // Admin portal
      adminHeaderSub: 'सुरक्षित प्रबंधन पोर्टल • आवेदन एवं सदस्य रिकॉर्ड',
      viewMainSite: 'मुख्य वेबसाइट देखें',
      logoutBtn: 'लॉगआउट',
      loginTitle: 'पोर्टल लॉगिन',
      loginSubtitle: 'सदस्य आवेदनों की जांच के लिए अधिकृत Username और Password दर्ज करें।',
      lblUsername: 'Username',
      phUsername: 'Username दर्ज करें',
      lblPassword: 'Password',
      phPassword: 'Password दर्ज करें',
      showPw: 'दिखाएं',
      hidePw: 'छुपाएं',
      loginBtn: 'लॉगिन करें',
      loggingInBtn: 'जांच हो रही है...',
      errLoginEmpty: 'कृपया Username और Password भरें।',
      errLoginFail: 'लॉगिन असफल रहा।',

      dashTitle: 'सदस्य आवेदन डैशबोर्ड',
      loggedInAs: 'लॉगिन:',
      storageChecking: 'डेटाबेस जांचा जा रहा है...',
      storagePg: 'PostgreSQL डेटाबेस कनेक्टेड (applications तालिका)',
      storageLocal: 'लोकल डेव स्टोर (.data/applications.json)',
      storageMissing: 'PostgreSQL कनेक्ट नहीं है (DATABASE_URL सेट करें)',

      dashTotal: 'कुल आवेदन',
      dashApproved: 'स्वीकृत सदस्य',
      dashPending: 'लंबित आवेदन',
      dashRejected: 'अस्वीकृत आवेदन',

      phSearch: 'नाम, मोबाइल या गाँव खोजें...',
      filterAll: 'सभी स्थिति',
      statusPending: 'लंबित',
      statusApproved: 'स्वीकृत',
      statusRejected: 'अस्वीकृत',
      refreshBtn: 'रिफ्रेश',
      exportCsvBtn: 'CSV सूची डाउनलोड',
      clearAllBtn: 'सभी रिकॉर्ड हटाएं',

      thId: 'क्र.',
      thName: 'नाम',
      thPhone: 'मोबाइल',
      thAge: 'आयु वर्ग',
      thPlace: 'शहर / गाँव',
      thInterest: 'रुचि',
      thTraining: 'प्रशिक्षण',
      thDate: 'पंजीकरण तिथि',
      thStatus: 'स्थिति',
      thActions: 'कार्रवाई',
      loadingRows: 'जानकारी लोड हो रही है...',
      emptyRows: 'अभी तक कोई आवेदन प्राप्त नहीं हुआ है।',
      noFilterRows: 'फिल्टर के अनुसार कोई आवेदन नहीं मिला।',
      notePrefix: 'नोट:',

      actApprove: 'स्वीकृत',
      actReject: 'अस्वीकृत',
      actEdit: 'बदलें',
      actDelete: 'हटाएं',

      editModalTitle: 'आवेदन जानकारी बदलें',
      lblEditStatus: 'स्थिति',
      lblEditNote: 'नोट / जानकारी',
      cancelBtn: 'रद्द करें',
      saveEditBtn: 'बदलाव सहेजें',

      msgStatusUpdated: 'आवेदन #{id} की स्थिति "{status}" कर दी गई।',
      msgDeleted: 'आवेदन #{id} हटाया गया।',
      msgUpdated: 'आवेदन #{id} की जानकारी अपडेट हो गई।',
      msgClearedAll: 'सभी रिकॉर्ड सफलतापूर्वक हटाए गए।',
      confirmDeleteOne: 'क्या आप आवेदन #{id} ({name}) को हमेशा के लिए हटाना चाहते हैं?',
      confirmClearAll: 'क्या आप डेटाबेस से सभी आवेदन हमेशा के लिए हटाना चाहते हैं? यह कार्रवाई वापस नहीं ली जा सकती।',
      errLoadData: 'डेटा लोड नहीं हो सका।',
      errServerConn: 'सर्वर से संपर्क नहीं हो सका।',
      errGeneric: 'तकनीकी समस्या आई।',
      adminFooter: 'सुरक्षित यूनिट प्रबंधन पोर्टल'
    },

    en: {
      siteTitle: 'Dr. B. R. Ambedkar Open Unit, Washim',
      siteSubtitle: 'Open Unit • Member Registration & Community Activities',
      navHome: 'Home',
      navRegister: 'Member Registration',

      heroBadge: 'Open Scouting & Community Service Unit • Washim',
      heroTitle: "Welcome — Let's Learn Together, Serve Together!",
      heroDesc:
        'Whether or not you have prior scouting experience, everyone who wishes to participate in community service, leadership, and unit activities is warmly welcome at Dr. B. R. Ambedkar Open Unit, Washim.',
      mottoMain: '“Service, Discipline & Friendship”',
      mottoSub: 'Learn together • Serve together • Grow together',

      stat1Label: 'Member Registration',
      stat1Val: 'Online Form',
      stat2Label: 'Open Participation',
      stat2Val: 'Opportunity for All',
      stat3Label: 'Community Programs',
      stat3Val: 'Service & Leadership',

      activitiesHeading: 'Our Key Activities',
      act1Title: 'Community Service & Cleanliness',
      act1Desc: 'Active participation in public drives, environmental care, and local social service.',
      act2Title: 'Leadership & Personality Growth',
      act2Desc: 'Practical training that builds communication skills, teamwork, and responsible citizenship.',
      act3Title: 'Scouting & Disciplined Programs',
      act3Desc: 'Guided learning for newcomers, camps, and structured outdoor activities.',
      ctaRegister: 'Fill Registration Form',

      regTitle: 'New Member Registration',
      regSubtitle:
        'Please provide accurate details below. Parent or guardian consent is required for members under 18 years of age.',
      lblName: 'Full Name *',
      phName: 'e.g. Suresh Jadhav',
      lblPhone: 'Mobile Number *',
      phPhone: '10-digit mobile number',
      lblAgegroup: 'Age Group *',
      optSelect: 'Select',
      optUnder18: 'Below 18 years',
      opt18Plus: '18 years or above',
      lblPlace: 'City / Village',
      phPlace: 'e.g. Washim',
      lblInterest: 'Area of Interest *',
      optVolunteer: 'Volunteer',
      optEvent: 'Event Participant',
      optLearnScouting: 'Want to learn Scouting',
      optOther: 'Other',
      lblTraining: 'Have you taken Scouting training before?',
      optNo: 'No',
      optYes: 'Yes',
      lblNote: 'About Yourself (Optional)',
      phNote: 'Share your interests or previous experience...',
      consentText:
        'I confirm that the information provided is accurate and consent to the unit selection committee reviewing my application.',
      submitBtn: 'Submit Application',
      submittingBtn: 'Submitting...',
      backHomeBtn: 'Back to Home',

      errName: 'Please enter a full name with at least 2 characters.',
      errPhone: 'Please enter a valid 10-digit mobile number.',
      errAgegroup: 'Please select an age group.',
      errInterest: 'Please select your area of interest.',
      errConsent: 'Please check the consent box before submitting.',
      errSubmitFail: 'Could not submit application. Please try again.',
      errNetwork: 'Could not connect to the server. Please check your internet and try again.',

      thankTitle: 'Thank You for Joining!',
      thankSubtitle: 'Dr. B. R. Ambedkar Open Unit, Washim',
      thankRefPrefix: 'Application Reference ID:',
      thankMsg1: 'Your registration application has been saved successfully in our database.',
      thankMsg2: 'Thank you sincerely for your interest in joining our Open Unit!',
      thankMsg3:
        'We will contact you regarding next steps after reviewing your details. This is a receipt confirmation and not official membership approval.',
      thankSign: '— Dr. B. R. Ambedkar Open Unit, Washim',
      thankHomeBtn: 'Go to Home',
      thankNewBtn: 'Submit Another Form',

      ctaLocation: 'Washim, Maharashtra • Open to All',
      footerPlace: 'Washim, Maharashtra',
      footerRights: '© 2026 Dr. B. R. Ambedkar Open Unit, Washim. All rights reserved.',

      // Admin portal
      adminHeaderSub: 'Secure Management Portal • Applications & Member Records',
      viewMainSite: 'View Main Website',
      logoutBtn: 'Logout',
      loginTitle: 'Portal Login',
      loginSubtitle: 'Enter your authorized Username and Password to manage member applications.',
      lblUsername: 'Username',
      phUsername: 'Enter Username',
      lblPassword: 'Password',
      phPassword: 'Enter Password',
      showPw: 'Show',
      hidePw: 'Hide',
      loginBtn: 'Sign In',
      loggingInBtn: 'Verifying...',
      errLoginEmpty: 'Please enter both Username and Password.',
      errLoginFail: 'Login failed.',

      dashTitle: 'Applications Dashboard',
      loggedInAs: 'Signed in as:',
      storageChecking: 'Checking database...',
      storagePg: 'PostgreSQL Database Connected (applications table)',
      storageLocal: 'Local Dev Store (.data/applications.json)',
      storageMissing: 'PostgreSQL not connected (set DATABASE_URL)',

      dashTotal: 'Total Applications',
      dashApproved: 'Approved Members',
      dashPending: 'Pending Review',
      dashRejected: 'Rejected',

      phSearch: 'Search name, mobile, or place...',
      filterAll: 'All Statuses',
      statusPending: 'Pending',
      statusApproved: 'Approved',
      statusRejected: 'Rejected',
      refreshBtn: 'Refresh',
      exportCsvBtn: 'Download CSV',
      clearAllBtn: 'Delete All Records',

      thId: 'ID',
      thName: 'Name',
      thPhone: 'Mobile',
      thAge: 'Age Group',
      thPlace: 'City / Village',
      thInterest: 'Interest',
      thTraining: 'Training',
      thDate: 'Submitted On',
      thStatus: 'Status',
      thActions: 'Actions',
      loadingRows: 'Loading records...',
      emptyRows: 'No applications received yet.',
      noFilterRows: 'No applications match your filter.',
      notePrefix: 'Note:',

      actApprove: 'Approve',
      actReject: 'Reject',
      actEdit: 'Edit',
      actDelete: 'Delete',

      editModalTitle: 'Edit Application Details',
      lblEditStatus: 'Status',
      lblEditNote: 'Note / Remarks',
      cancelBtn: 'Cancel',
      saveEditBtn: 'Save Changes',

      msgStatusUpdated: 'Application #{id} status updated to "{status}".',
      msgDeleted: 'Application #{id} was deleted.',
      msgUpdated: 'Application #{id} details updated.',
      msgClearedAll: 'All records were deleted successfully.',
      confirmDeleteOne: 'Permanently delete application #{id} ({name})?',
      confirmClearAll: 'Permanently delete ALL applications from the database? This cannot be undone.',
      errLoadData: 'Could not load applications.',
      errServerConn: 'Could not connect to server.',
      errGeneric: 'A technical error occurred.',
      adminFooter: 'Protected Unit Management Portal'
    }
  };

  // Canonical DB value -> translation key mapping so stored Marathi DB values display in active language
  const CANONICAL_VALUE_KEYS = {
    '१८ वर्षांखालील': 'optUnder18',
    '१८ वर्षे किंवा अधिक': 'opt18Plus',
    'स्वयंसेवक': 'optVolunteer',
    'कार्यक्रम सहभागी': 'optEvent',
    'स्काऊटिंग शिकण्याची इच्छा': 'optLearnScouting',
    'इतर': 'optOther',
    'नाही': 'optNo',
    'होय': 'optYes',
    'प्रलंबित': 'statusPending',
    'मंजूर': 'statusApproved',
    'नाकारले': 'statusRejected'
  };

  let currentLang = 'mr';
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved && SUPPORTED.includes(saved)) {
      currentLang = saved;
    }
  } catch {
    // Ignore storage restriction in private/restricted browsers
  }

  const listeners = new Set();

  function getLang() {
    return currentLang;
  }

  function t(key, vars) {
    const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.mr;
    let text = dict[key] || TRANSLATIONS.mr[key] || key;
    if (vars && typeof vars === 'object') {
      for (const [k, v] of Object.entries(vars)) {
        text = text.split(`{${k}}`).join(String(v));
      }
    }
    return text;
  }

  function tValue(canonical) {
    const key = CANONICAL_VALUE_KEYS[canonical];
    return key ? t(key) : canonical || '';
  }

  function applyDomTranslations() {
    document.documentElement.lang = currentLang;

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key) el.textContent = t(key);
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (key) el.setAttribute('placeholder', t(key));
    });

    document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
      const active = btn.getAttribute('data-lang-btn') === currentLang;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function setLang(lang) {
    if (!SUPPORTED.includes(lang)) return;
    currentLang = lang;
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // Ignore storage error
    }
    applyDomTranslations();
    listeners.forEach((fn) => {
      try {
        fn(lang);
      } catch {
        // Ignore subscriber error
      }
    });
  }

  function onChange(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function initSwitcher() {
    document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setLang(btn.getAttribute('data-lang-btn'));
      });
    });
    applyDomTranslations();
  }

  window.WsmI18n = {
    getLang,
    setLang,
    t,
    tValue,
    onChange,
    initSwitcher,
    applyDomTranslations
  };
})();
