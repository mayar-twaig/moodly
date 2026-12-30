import { EmotionKey, TalkMode, UILanguage } from '../types/moodly';

export interface Translations {
  dir: 'rtl' | 'ltr';
  brand: string;
  tagline: string;
  nav: {
    home: string;
    analyze: string;
    talk: string;
    history: string;
    stats: string;
    settings: string;
    signIn: string;
    profile: string;
  };
  emotions: Record<EmotionKey, string>;
  languages: {
    'ar-EG': string;
    ar: string;
    en: string;
    auto: string;
    'Egyptian Arabic': string;
    'Modern Standard Arabic': string;
    English: string;
    Mixed: string;
  };
  home: {
    greetingGuest: string;
    greetingUser: string;
    mimiMessages: string[];
    startAnalysis: string;
    openTalk: string;
    quickPlaceholder: string;
    quickAnalyzeBtn: string;
    latestTitle: string;
    noLatestTitle: string;
    noLatestBody: string;
    totalAnalyses: string;
    topEmotion: string;
    shortcutsTitle: string;
    historyShortcutDesc: string;
    statsShortcutDesc: string;
    talkShortcutDesc: string;
    demoBanner: string;
    exitDemo: string;
    tryDemo: string;
  };
  analyze: {
    title: string;
    subtitle: string;
    inputLabel: string;
    placeholder: string;
    pasteBtn: string;
    clearBtn: string;
    languageLabel: string;
    words: string;
    chars: string;
    saveToggle: string;
    saveOriginalToggle: string;
    saveOriginalHint: string;
    analyzeBtn: string;
    analyzingTitle: string;
    analyzingBody: string;
    emptyError: string;
    tooLongError: string;
    retryBtn: string;
    errorTitle: string;
    estimateNote: string;
    examplesLabel: string;
    examples: { label: string; text: string }[];
    pasteError: string;
  };
  results: {
    title: string;
    primaryLabel: string;
    secondaryLabel: string;
    noneSecondary: string;
    confidenceLabel: string;
    distributionTitle: string;
    explanationTitle: string;
    phrasesTitle: string;
    noPhrases: string;
    nuanceTitle: string;
    disclaimer: string;
    analyzeAnother: string;
    editAndReanalyze: string;
    askMimi: string;
    copyBtn: string;
    copied: string;
    shareBtn: string;
    shareReviewTitle: string;
    shareReviewHint: string;
    shareIncludeText: string;
    confirmCopyShare: string;
    close: string;
    originalTextTitle: string;
    textNotSavedNote: string;
    savedBadge: string;
    notSavedBadge: string;
    noResultTitle: string;
    noResultBody: string;
  };
  history: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    allEmotions: string;
    allLanguages: string;
    allDates: string;
    last7Days: string;
    last30Days: string;
    emptyTitle: string;
    emptyBody: string;
    openBtn: string;
    deleteBtn: string;
    confirmDelete: string;
    textHiddenNote: string;
    demoNote: string;
    resultsCount: string;
    signInPrompt: string;
  };
  stats: {
    title: string;
    subtitle: string;
    period7d: string;
    period30d: string;
    periodAll: string;
    totalAnalyses: string;
    mostFrequent: string;
    avgConfidence: string;
    distributionTitle: string;
    timelineTitle: string;
    comparisonTitle: string;
    currentPeriod: string;
    previousPeriod: string;
    disclaimerTitle: string;
    disclaimerBody: string;
    emptyTitle: string;
    emptyBody: string;
    startNow: string;
    noComparisonData: string;
  };
  talk: {
    title: string;
    subtitle: string;
    welcomeMessage: string;
    modesTitle: string;
    modes: Record<TalkMode, { label: string; desc: string }>;
    inputPlaceholder: string;
    sendBtn: string;
    newChat: string;
    deleteChat: string;
    conversationsTitle: string;
    noConversations: string;
    unsavedMode: string;
    savedMode: string;
    saveConsentTitle: string;
    saveConsentBody: string;
    enableSaving: string;
    keepUnsaved: string;
    typingLabel: string;
    safetyTitle: string;
    safetyBody: string;
    safetyEgyptLine: string;
    safetyGlobalLine: string;
    nonDiagnosticNote: string;
    errorBanner: string;
    retryBtn: string;
    statsSeparateNote: string;
    aboutContextLabel: string;
    clearContext: string;
    demoSaveNotice: string;
  };
  settings: {
    title: string;
    subtitle: string;
    accountSection: string;
    signedInAs: string;
    guestMode: string;
    signInGoogle: string;
    signOut: string;
    displayNameLabel: string;
    saveNameBtn: string;
    nameSaved: string;
    languageSection: string;
    languageHint: string;
    privacySection: string;
    saveAnalysesLabel: string;
    saveAnalysesDesc: string;
    saveOriginalLabel: string;
    saveOriginalDesc: string;
    saveChatsLabel: string;
    saveChatsDesc: string;
    includeChatsStatsLabel: string;
    includeChatsStatsDesc: string;
    privacyPolicyTitle: string;
    privacyPolicyBullets: string[];
    dangerZone: string;
    deleteAccountBtn: string;
    deleteAccountWarn: string;
    confirmDeleteAccount: string;
    cancel: string;
    reauthNeeded: string;
    demoSection: string;
    demoDesc: string;
    loadDemo: string;
    clearDemo: string;
    accountDeleted: string;
  };
  auth: {
    title: string;
    subtitle: string;
    googleBtn: string;
    emailTab: string;
    loginTab: string;
    registerTab: string;
    emailPlaceholder: string;
    passwordPlaceholder: string;
    namePlaceholder: string;
    submitLogin: string;
    submitRegister: string;
    providerNote: string;
    continueDemo: string;
    privacyReassure: string;
    genericError: string;
    orDivider: string;
    close: string;
  };
  common: {
    loading: string;
    cancel: string;
    confirm: string;
    save: string;
    delete: string;
    back: string;
    demoTag: string;
    disclaimerShort: string;
  };
}

export const TRANSLATIONS: Record<UILanguage, Translations> = {
  'ar-EG': {
    dir: 'rtl',
    brand: 'Moodly',
    tagline: 'مشاعرك، مفهومة.',
    nav: {
      home: 'الرئيسية',
      analyze: 'تحليل نص',
      talk: 'فضفضلي',
      history: 'السجل',
      stats: 'الإحصائيات',
      settings: 'الإعدادات',
      signIn: 'تسجيل الدخول',
      profile: 'حسابي',
    },
    emotions: {
      [EmotionKey.Happiness]: 'فرح وسعادة',
      [EmotionKey.Sadness]: 'حزن',
      [EmotionKey.Anger]: 'غضب',
      [EmotionKey.Fear]: 'خوف',
      [EmotionKey.Anxiety]: 'قلق وتوتر',
      [EmotionKey.Love]: 'حب ومودة',
      [EmotionKey.Excitement]: 'حماس',
      [EmotionKey.Frustration]: 'إحباط',
      [EmotionKey.Disappointment]: 'خيبة أمل',
      [EmotionKey.Hope]: 'أمل وتفاؤل',
      [EmotionKey.Surprise]: 'مفاجأة',
      [EmotionKey.Neutral]: 'محايد',
    },
    languages: {
      'ar-EG': 'مصري',
      ar: 'فصحى',
      en: 'English',
      auto: 'اكتشاف تلقائي',
      'Egyptian Arabic': 'اللهجة المصرية',
      'Modern Standard Arabic': 'العربية الفصحى',
      English: 'الإنجليزية',
      Mixed: 'مزيج لغات',
    },
    home: {
      greetingGuest: 'أهلًا بيك في Moodly',
      greetingUser: 'منوّر يا',
      mimiMessages: [
        'هاي! أنا ميمي. ابعتلي كلامك وخلينا نفهم المشاعر اللي جواه سوا!',
        'سواء كلامك بالمصري أو الفصحى أو الإنجليزي، أنا هنا أفهمه معاك بهدوء.',
        'لو جواك كلام محتاج تحكيه من غير ما حد يحكم عليك، تعالى لفضفضلي.',
        'المشاعر مش أبيض وأسود.. عادي جدًا تكون متضايق وعندك أمل في نفس الوقت.',
      ],
      startAnalysis: 'ابدأ تحليل نص',
      openTalk: 'ادخل فضفضلي',
      quickPlaceholder: 'اكتب أو الزق جملة هنا وميمي هتحلل مشاعرها فورًا...',
      quickAnalyzeBtn: 'حلّل دلوقتي',
      latestTitle: 'آخر تحليل عملته',
      noLatestTitle: 'لسه مفيش تحليلات محفوظة',
      noLatestBody: 'اكتب أي نص أو رسالة في المربع اللي فوق، وهنطلعلك المشاعر اللي جواها بالتفصيل.',
      totalAnalyses: 'عدد التحليلات',
      topEmotion: 'أكتر شعور ظهر',
      shortcutsTitle: 'مساحتك جوه Moodly',
      historyShortcutDesc: 'ارجع لأي تحليل قديم، دوّر فيه أو امسحه في أي وقت.',
      statsShortcutDesc: 'شوف توزيع المشاعر في النصوص اللي حللتها بمرور الوقت.',
      talkShortcutDesc: 'احكي مع ميمي براحتك في مساحة هادية وآمنة.',
      demoBanner: 'أنت دلوقتي في الوضع التجريبي — البيانات اللي ظاهرة دي أمثلة للتجربة فقط.',
      exitDemo: 'خروج من التجريبي',
      tryDemo: 'جرّب ببيانات تجريبية',
    },
    analyze: {
      title: 'تحليل مشاعر النص',
      subtitle: 'اكتب رسالة أو بوست أو كلام طويل — وهنفهم المشاعر الأساسية والمختلطة، مع مراعاة النفي والسخرية واللهجة المصرية.',
      inputLabel: 'النص اللي عايز تحلله',
      placeholder: 'مثال: أنا تعبان جدًا من الشغل الفترة دي، بس حاسس إن ربنا هيكرمني والدنيا هتتظبط قريب...',
      pasteBtn: 'لصق',
      clearBtn: 'مسح',
      languageLabel: 'لغة النص',
      words: 'كلمة',
      chars: 'حرف',
      saveToggle: 'احفظ التحليل في السجل',
      saveOriginalToggle: 'احفظ النص الأصلي كمان',
      saveOriginalHint: 'لو قفلتها، هنحفظ نتيجة المشاعر بس من غير النص نفسه عشان خصوصيتك.',
      analyzeBtn: 'حلّل المشاعر',
      analyzingTitle: 'ميمي بتقرأ كلامك بتركيز...',
      analyzingBody: 'بنفهم السياق، النفي، اللهجة، والمشاعر المختلطة في النص.',
      emptyError: 'اكتب أو الزق نص الأول قبل ما نبدأ التحليل.',
      tooLongError: 'النص طويل جدًا (الحد الأقصى 6000 حرف). اختصره شوية وجرب تاني.',
      retryBtn: 'إعادة المحاولة',
      errorTitle: 'معرفناش نكمل التحليل دلوقتي',
      estimateNote: 'ملحوظة: الدرجات اللي بتظهر هي تقديرات النموذج الذكي للنص، ومش قياس أو تشخيص نفسي مؤكد.',
      examplesLabel: 'جرّب مثال سريع:',
      examples: [
        {
          label: 'مختلط مصري',
          text: 'بصراحة أنا مضايق جدًا من اللي حصل النهارده وحاسس بإحباط، بس في نفس الوقت عندي أمل إن بكرة أحسن.',
        },
        {
          label: 'سخرية خفيفة',
          text: 'يا سلام على الحظ الجميل ده! الموبايل وقع واتكسر قبل ميعاد الشغل بخمس دقايق، فعلًا يوم ولا في الأحلام.',
        },
        {
          label: 'English mixed',
          text: 'I am exhausted, but I still believe things will get better.',
        },
      ],
      pasteError: 'المتصفح منع اللصق التلقائي — استخدم Ctrl+V أو الصق بإيدك في المربع.',
    },
    results: {
      title: 'نتيجة تحليل المشاعر',
      primaryLabel: 'الشعور الأساسي',
      secondaryLabel: 'مشاعر ثانوية ومختلطة',
      noneSecondary: 'النص ركّز على شعور أساسي واحد بشكل واضح.',
      confidenceLabel: 'درجة تقدير النموذج',
      distributionTitle: 'توزيع المشاعر المكتشفة',
      explanationTitle: 'ليه دي كانت النتيجة؟',
      phrasesTitle: 'كلمات وعبارات فرقت في التحليل',
      noPhrases: 'تم التقدير من السياق العام للنص.',
      nuanceTitle: 'ملاحظة عن السياق واللهجة',
      disclaimer: 'تنبيه مهم: النسب دي تقديرات النموذج اللغوي لطبيعة المشاعر في النص، وليست قياسًا أو تشخيصًا نفسيًا علميًا مؤكدًا.',
      analyzeAnother: 'حلّل نص تاني',
      editAndReanalyze: 'عدّل النص وحلّل تاني',
      askMimi: 'احكي مع ميمي عن النتيجة دي',
      copyBtn: 'نسخ النتيجة',
      copied: 'اتنسخت النتيجة',
      shareBtn: 'مراجعة ومشاركة',
      shareReviewTitle: 'راجع النتيجة قبل النسخ أو المشاركة',
      shareReviewHint: 'اختار إذا كنت عايز تضمّن النص الأصلي ولا تشارك ملخص المشاعر بس.',
      shareIncludeText: 'ضمّن النص الأصلي في المشاركة',
      confirmCopyShare: 'انسخ للمشاركة',
      close: 'إغلاق',
      originalTextTitle: 'النص اللي اتحلّل',
      textNotSavedNote: 'النص الأصلي مش محفوظ حفاظًا على خصوصيتك — تم حفظ ملخص المشاعر بس.',
      savedBadge: 'محفوظ في السجل',
      notSavedBadge: 'تحليل غير محفوظ',
      noResultTitle: 'مفيش نتيجة معروضة دلوقتي',
      noResultBody: 'ابدأ بتحليل نص جديد أو افتح أي تحليل سابق من صفحة السجل.',
    },
    history: {
      title: 'سجل التحليلات',
      subtitle: 'كل تحليلاتك المحفوظة في مكان واحد. تقدر تبحث، تفلتر، تفتح أي تحليل أو تمسحه.',
      searchPlaceholder: 'دوّر في الشرح أو العبارات أو النص...',
      allEmotions: 'كل المشاعر',
      allLanguages: 'كل اللغات',
      allDates: 'كل الأوقات',
      last7Days: 'آخر 7 أيام',
      last30Days: 'آخر 30 يوم',
      emptyTitle: 'مفيش تحليلات مطابقة دلوقتي',
      emptyBody: 'جرّب تغيّر الفلاتر أو ابدأ تحليل نص جديد.',
      openBtn: 'عرض النتيجة',
      deleteBtn: 'حذف',
      confirmDelete: 'متأكد إنك عايز تمسح التحليل ده نهائيًا؟',
      textHiddenNote: 'النص الأصلي غير محفوظ (إعداد الخصوصية)',
      demoNote: 'دي بيانات تجريبية للعرض فقط.',
      resultsCount: 'تحليل',
      signInPrompt: 'سجّل دخول عشان تحفظ تحليلاتك وترجعلها من أي جهاز.',
    },
    stats: {
      title: 'إحصائيات المشاعر',
      subtitle: 'نظرة لطيفة على أنماط المشاعر في النصوص اللي حللتها.',
      period7d: 'آخر 7 أيام',
      period30d: 'آخر 30 يوم',
      periodAll: 'الكل',
      totalAnalyses: 'إجمالي التحليلات',
      mostFrequent: 'أكتر شعور ظهر',
      avgConfidence: 'متوسط تقدير الثقة',
      distributionTitle: 'توزيع المشاعر في الفترة دي',
      timelineTitle: 'تطور المشاعر مع الوقت',
      comparisonTitle: 'مقارنة بالفترة اللي قبلها',
      currentPeriod: 'الفترة الحالية',
      previousPeriod: 'الفترة السابقة',
      disclaimerTitle: 'ملاحظة مهمة عن الإحصائيات',
      disclaimerBody: 'الرسوم دي بتعكس فقط النصوص اللي حللتها — مش دليل على حالتك النفسية الفعلية، لأنك ممكن تكون بتحلل رسائل ناس تانية أو نصوص خيالية. ومحادثات فضفضلي مش داخلة هنا تلقائيًا.',
      emptyTitle: 'لسه مفيش بيانات كفاية للرسم البياني',
      emptyBody: 'ابدأ بتحليل كام نص واحفظهم في السجل، والإحصائيات هتظهر هنا بشكل تفاعلي.',
      startNow: 'ابدأ تحليل دلوقتي',
      noComparisonData: 'اعمل تحليلات أكتر عشان تظهر المقارنة بين الفترات.',
    },
    talk: {
      title: 'فضفضلي',
      subtitle: 'مساحة آمنة ولطيفة تحكي فيها مع ميمي من غير حكم أو ضغط.',
      welcomeMessage: 'هاي يا حبيبي 💗 أنا ميمي، لو عندك كلام جواك ومش لاقي حد تحكيله، أنا هنا أسمعك.',
      modesTitle: 'تحب أتعامل مع كلامك إزاي النهارده؟',
      modes: {
        listen: {
          label: 'اسمعيني بس',
          desc: 'هسمعك بتعاطف ومن غير ما أقدم نصايح غير لو طلبتها.',
        },
        understand: {
          label: 'عايز أفهم مشاعري',
          desc: 'هساعدك تفكك الإحساس اللي جواك بهدوء ووضوح.',
        },
        solve: {
          label: 'ساعديني ألاقي حل',
          desc: 'نفكر سوا في خطوات عملية وبسيطة من غير ما أفرض عليك قرار.',
        },
        encourage: {
          label: 'محتاج شوية تشجيع',
          desc: 'كلام دافي ولطيف يفكّرك بقيمتك وتعبك اللي بتعمله.',
        },
      },
      inputPlaceholder: 'احكيلي اللي شاغل بالك... ميمي سامعاك',
      sendBtn: 'إرسال',
      newChat: 'محادثة جديدة',
      deleteChat: 'حذف المحادثة',
      conversationsTitle: 'المحادثات المحفوظة',
      noConversations: 'مفيش محادثات محفوظة لسه.',
      unsavedMode: 'وضع خاص (مش بتتحفظ)',
      savedMode: 'الحفظ مفعّل بموافقتك',
      saveConsentTitle: 'تحب نحفظ محادثات فضفضلي؟',
      saveConsentBody: 'كلامك هنا حساس وخاص. افتراضيًا المحادثة بتكون غير محفوظة وتختفي لما تقفل الصفحة. تقدر تفعّل الحفظ عشان ترجعلها بعدين، وبرضه مش هتدخل في الإحصائيات ولا حد غيرك هيشوفها.',
      enableSaving: 'أيوه، احفظ محادثاتي',
      keepUnsaved: 'خلّيها غير محفوظة',
      typingLabel: 'ميمي بتكتبلك...',
      safetyTitle: 'أنت مش لوحدك — سلامتك أهم حاجة',
      safetyBody: 'لو بتحس إنك في خطر أو عندك أفكار إنك تأذي نفسك، من فضلك كلم حد قريب منك أو موثوق فيه حالًا، وتواصل مع خدمات الطوارئ أو الدعم النفسي في بلدك. ميمي أداة دردشة ذكية ومش بديل عن الدعم الحقيقي.',
      safetyEgyptLine: 'في مصر: الخط الساخن للدعم النفسي 16328 أو الطوارئ 123 / 122.',
      safetyGlobalLine: 'لو بره مصر: اتصل برقم الطوارئ المحلي فورًا أو اطلب المساعدة من شخص قريب منك الآن.',
      nonDiagnosticNote: 'ميمي مساعدة لطيفة للفضفضة العامة، ومش أخصائية نفسية ولا بديل عن الدعم المهني.',
      errorBanner: 'حصلت مشكلة في الاتصال بميمي. كلامك لسه موجود، جرب تبعته تاني.',
      retryBtn: 'إعادة المحاولة',
      statsSeparateNote: 'محتوى فضفضلي منفصل تمامًا عن إحصائيات تحليل النصوص.',
      aboutContextLabel: 'بخصوص نتيجة التحليل الأخيرة',
      clearContext: 'إلغاء الربط',
      demoSaveNotice: 'للحفظ الدائم لمحادثاتك، سجّل دخول بحسابك. في الوضع ده المحادثة بتفضل في الجلسة الحالية بس.',
    },
    settings: {
      title: 'الحساب والإعدادات',
      subtitle: 'تحكم في لغتك، خصوصية نصوصك ومحادثاتك، وإعدادات حسابك.',
      accountSection: 'الحساب',
      signedInAs: 'مسجّل دخول باسم',
      guestMode: 'أنت تتصفح كزائر (بدون حفظ سحابي)',
      signInGoogle: 'المتابعة باستخدام Google',
      signOut: 'تسجيل الخروج',
      displayNameLabel: 'الاسم اللي ميمي تناديك بيه',
      saveNameBtn: 'حفظ الاسم',
      nameSaved: 'تم حفظ الاسم',
      languageSection: 'لغة الواجهة',
      languageHint: 'لغة الواجهة مستقلة تمامًا عن لغة النص اللي بتحلله.',
      privacySection: 'الخصوصية وحفظ البيانات',
      saveAnalysesLabel: 'حفظ التحليلات افتراضيًا في السجل',
      saveAnalysesDesc: 'تقدر تقفل الخيار ده في أي تحليل من صفحة التحليل نفسها.',
      saveOriginalLabel: 'حفظ النص الأصلي مع التحليل',
      saveOriginalDesc: 'لو مقفول، بنحفظ فقط نتيجة المشاعر والشرح بدون نصك الأصلي.',
      saveChatsLabel: 'حفظ محادثات فضفضلي',
      saveChatsDesc: 'مقفول افتراضيًا. لو فعّلته، هتقدر ترجع لمحادثاتك القديمة وتمسحها وقت ما تحب.',
      includeChatsStatsLabel: 'إدراج مشاعر فضفضلي في الإحصائيات',
      includeChatsStatsDesc: 'خيار منفصل تمامًا ومقفول افتراضيًا حفاظًا على خصوصية الفضفضة.',
      privacyPolicyTitle: 'ملخص سياسة الخصوصية',
      privacyPolicyBullets: [
        'نصوصك ومحادثاتك ملكك أنت فقط ولا تظهر لأي مستخدم آخر.',
        'لا نسجل نصوصك الحساسة أو رسائل فضفضلي في سجلات الأخطاء.',
        'لا نحفظ أي نص أصلي إلا إذا اخترت تفعيل خيار الحفظ بنفسك.',
        'مفاتيح الذكاء الاصطناعي محفوظة على السيرفر فقط ولا تُرسل للمتصفح.',
        'تقدر تحذف أي تحليل، أي محادثة، أو حسابك بالكامل في أي وقت.',
      ],
      dangerZone: 'حذف الحساب والبيانات',
      deleteAccountBtn: 'حذف الحساب نهائيًا',
      deleteAccountWarn: 'هيتم حذف ملفك الشخصي وكل التحليلات والمحادثات المحفوظة نهائيًا ومش هتقدر ترجعها.',
      confirmDeleteAccount: 'تأكيد الحذف النهائي',
      cancel: 'إلغاء',
      reauthNeeded: 'لأسباب أمنية، برجاء تسجيل الخروج وإعادة تسجيل الدخول قبل حذف الحساب.',
      demoSection: 'الوضع التجريبي',
      demoDesc: 'جرّب التطبيق ببيانات أمثلة جاهزة (معلّمة بوضوح إنها تجريبية ومش بتتخزن في حسابك).',
      loadDemo: 'تشغيل الوضع التجريبي',
      clearDemo: 'مسح البيانات التجريبية',
      accountDeleted: 'تم حذف الحساب وكل بياناته بنجاح.',
    },
    auth: {
      title: 'أهلًا بيك في Moodly',
      subtitle: 'سجّل دخول عشان تحفظ تحليلاتك ومحادثاتك بأمان وخصوصية تامة.',
      googleBtn: 'المتابعة باستخدام Google',
      emailTab: 'البريد الإلكتروني',
      loginTab: 'تسجيل دخول',
      registerTab: 'حساب جديد',
      emailPlaceholder: 'بريدك الإلكتروني',
      passwordPlaceholder: 'كلمة المرور (6 أحرف على الأقل)',
      namePlaceholder: 'اسمك',
      submitLogin: 'دخول',
      submitRegister: 'إنشاء الحساب',
      providerNote: 'الدخول السريع بـ Google شغّال فورًا. لو تسجيل الإيميل مش مفعّل في مشروع Firebase، تقدر تفعّله من Firebase Console ← Authentication ← Sign-in method.',
      continueDemo: 'كمّل في الوضع التجريبي',
      privacyReassure: 'كل بياناتك معزولة ومحمية لحسابك فقط.',
      genericError: 'حصل خطأ في تسجيل الدخول، حاول تاني.',
      orDivider: 'أو',
      close: 'إغلاق',
    },
    common: {
      loading: 'ثواني...',
      cancel: 'إلغاء',
      confirm: 'تأكيد',
      save: 'حفظ',
      delete: 'حذف',
      back: 'رجوع',
      demoTag: 'تجريبي',
      disclaimerShort: 'تقدير نموذج ذكي — ليس تشخيصًا نفسيًا.',
    },
  },
  ar: {
    dir: 'rtl',
    brand: 'Moodly',
    tagline: 'مشاعرك، مفهومة.',
    nav: {
      home: 'الرئيسية',
      analyze: 'تحليل نص',
      talk: 'فضفضلي',
      history: 'السجل',
      stats: 'الإحصائيات',
      settings: 'الإعدادات',
      signIn: 'تسجيل الدخول',
      profile: 'حسابي',
    },
    emotions: {
      [EmotionKey.Happiness]: 'سعادة',
      [EmotionKey.Sadness]: 'حزن',
      [EmotionKey.Anger]: 'غضب',
      [EmotionKey.Fear]: 'خوف',
      [EmotionKey.Anxiety]: 'قلق',
      [EmotionKey.Love]: 'حب',
      [EmotionKey.Excitement]: 'حماس',
      [EmotionKey.Frustration]: 'إحباط',
      [EmotionKey.Disappointment]: 'خيبة أمل',
      [EmotionKey.Hope]: 'أمل',
      [EmotionKey.Surprise]: 'مفاجأة',
      [EmotionKey.Neutral]: 'محايد',
    },
    languages: {
      'ar-EG': 'مصري',
      ar: 'فصحى',
      en: 'English',
      auto: 'اكتشاف تلقائي',
      'Egyptian Arabic': 'اللهجة المصرية',
      'Modern Standard Arabic': 'العربية الفصحى',
      English: 'الإنجليزية',
      Mixed: 'مزيج لغات',
    },
    home: {
      greetingGuest: 'مرحبًا بك في Moodly',
      greetingUser: 'مرحبًا،',
      mimiMessages: [
        'مرحبًا! أنا ميمي. شاركني النص الذي تريد فهمه وسنكتشف المشاعر الكامنة فيه معًا.',
        'يدعم التطبيق اللهجة المصرية والعربية الفصحى والإنجليزية بدقة ومراعاة للسياق.',
        'إذا كنت تبحث عن مساحة آمنة للتعبير عن مشاعرك دون حكم، توجه إلى فضفضلي.',
        'المشاعر البشرية متداخلة بطبيعتها؛ قد يجتمع الحزن مع الأمل في رسالة واحدة.',
      ],
      startAnalysis: 'ابدأ التحليل',
      openTalk: 'افتح فضفضلي',
      quickPlaceholder: 'اكتب أو الصق نصًا هنا لتحليل مشاعره مباشرة...',
      quickAnalyzeBtn: 'تحليل الآن',
      latestTitle: 'آخر تحليل',
      noLatestTitle: 'لا توجد تحليلات محفوظة بعد',
      noLatestBody: 'أدخل أي نص أو رسالة أعلاه لاكتشاف المشاعر الأساسية والثانوية فيها.',
      totalAnalyses: 'إجمالي التحليلات',
      topEmotion: 'أكثر المشاعر ظهورًا',
      shortcutsTitle: 'أقسام Moodly',
      historyShortcutDesc: 'تصفح تحليلاتك السابقة وابحث فيها أو احذفها في أي وقت.',
      statsShortcutDesc: 'تابع توزيع المشاعر وتطورها عبر التحليلات المحفوظة.',
      talkShortcutDesc: 'تحدث مع ميمي في مساحة هادئة وآمنة ومخصصة للدعم اللطيف.',
      demoBanner: 'أنت تتصفح الوضع التجريبي — البيانات المعروضة أمثلة توضيحية فقط.',
      exitDemo: 'إنهاء الوضع التجريبي',
      tryDemo: 'تجربة بيانات توضيحية',
    },
    analyze: {
      title: 'محرك تحليل النصوص',
      subtitle: 'اكتب أو الصق رسالة أو نصًا طويلًا لاكتشاف المشاعر المتعددة والمختلطة، مع مراعاة النفي والسخرية والسياق.',
      inputLabel: 'النص المراد تحليله',
      placeholder: 'مثال: أشعر بالإرهاق الشديد هذه الأيام، لكنني لا أزال أؤمن أن القادم سيكون أفضل...',
      pasteBtn: 'لصق',
      clearBtn: 'مسح',
      languageLabel: 'لغة النص',
      words: 'كلمة',
      chars: 'حرف',
      saveToggle: 'حفظ التحليل في السجل',
      saveOriginalToggle: 'حفظ النص الأصلي أيضًا',
      saveOriginalHint: 'عند تعطيل هذا الخيار، تُحفظ نتائج المشاعر فقط دون النص الأصلي لحماية خصوصيتك.',
      analyzeBtn: 'تحليل المشاعر',
      analyzingTitle: 'تقوم ميمي بتحليل النص...',
      analyzingBody: 'تتم قراءة السياق، النفي، اللهجة، والمشاعر المتداخلة.',
      emptyError: 'يرجى كتابة أو لصق نص قبل بدء التحليل.',
      tooLongError: 'النص طويل جدًا (الحد الأقصى 6000 حرف). يرجى اختصاره والمحاولة مجددًا.',
      retryBtn: 'إعادة المحاولة',
      errorTitle: 'تعذر إتمام التحليل حاليًا',
      estimateNote: 'ملاحظة: الدرجات المعروضة تمثل تقديرات النموذج وليست قياسًا نفسيًا مؤكدًا.',
      examplesLabel: 'جرّب مثالًا:',
      examples: [
        {
          label: 'مشاعر مختلطة',
          text: 'أشعر بإرهاق وحزن عميق مما حدث، لكن لدي أمل كبير أن الأيام القادمة ستكون أكثر هدوءًا.',
        },
        {
          label: 'لهجة مصرية',
          text: 'بصراحة أنا مضايق جدًا من اللي حصل النهارده وحاسس بإحباط، بس في نفس الوقت عندي أمل إن بكرة أحسن.',
        },
        {
          label: 'English mixed',
          text: 'I am exhausted, but I still believe things will get better.',
        },
      ],
      pasteError: 'منع المتصفح اللصق التلقائي — يرجى استخدام Ctrl+V أو اللصق يدويًا.',
    },
    results: {
      title: 'نتائج تحليل المشاعر',
      primaryLabel: 'الشعور الأساسي',
      secondaryLabel: 'المشاعر الثانوية',
      noneSecondary: 'أظهر النص شعورًا أساسيًا واحدًا بشكل واضح.',
      confidenceLabel: 'درجة تقدير النموذج',
      distributionTitle: 'مخطط توزيع المشاعر',
      explanationTitle: 'تفسير النتيجة',
      phrasesTitle: 'الكلمات والعبارات المؤثرة',
      noPhrases: 'اعتمد التقدير على السياق العام للنص.',
      nuanceTitle: 'ملاحظة حول السياق واللغة',
      disclaimer: 'تنويه: هذه الدرجات هي تقديرات النموذج الذكي للمشاعر الظاهرة في النص، وليست قياسًا أو تشخيصًا نفسيًا مؤكدًا.',
      analyzeAnother: 'تحليل نص آخر',
      editAndReanalyze: 'تعديل النص وإعادة التحليل',
      askMimi: 'مناقشة النتيجة مع ميمي',
      copyBtn: 'نسخ النتيجة',
      copied: 'تم نسخ النتيجة',
      shareBtn: 'مراجعة ومشاركة',
      shareReviewTitle: 'مراجعة النتيجة قبل النسخ أو المشاركة',
      shareReviewHint: 'اختر ما إذا كنت ترغب في تضمين النص الأصلي أو مشاركة الملخص فقط.',
      shareIncludeText: 'تضمين النص الأصلي',
      confirmCopyShare: 'نسخ للمشاركة',
      close: 'إغلاق',
      originalTextTitle: 'النص المحلَّل',
      textNotSavedNote: 'لم يتم حفظ النص الأصلي التزامًا بإعدادات الخصوصية.',
      savedBadge: 'محفوظ في السجل',
      notSavedBadge: 'تحليل غير محفوظ',
      noResultTitle: 'لا توجد نتيجة معروضة حاليًا',
      noResultBody: 'ابدأ تحليلًا جديدًا أو افتح تحليلًا سابقًا من السجل.',
    },
    history: {
      title: 'سجل التحليلات',
      subtitle: 'استعرض تحليلاتك السابقة وابحث فيها وفلترها حسب الشعور أو اللغة أو التاريخ.',
      searchPlaceholder: 'بحث في الشرح أو العبارات أو النص...',
      allEmotions: 'جميع المشاعر',
      allLanguages: 'جميع اللغات',
      allDates: 'جميع الأوقات',
      last7Days: 'آخر 7 أيام',
      last30Days: 'آخر 30 يومًا',
      emptyTitle: 'لا توجد نتائج مطابقة',
      emptyBody: 'جرّب تعديل خيارات البحث أو ابدأ تحليلًا جديدًا.',
      openBtn: 'عرض النتيجة',
      deleteBtn: 'حذف',
      confirmDelete: 'هل تريد حذف هذا التحليل نهائيًا؟',
      textHiddenNote: 'النص الأصلي غير محفوظ (وفق إعدادات الخصوصية)',
      demoNote: 'بيانات تجريبية للعرض فقط.',
      resultsCount: 'تحليل',
      signInPrompt: 'سجّل الدخول لحفظ تحليلاتك والوصول إليها من أي جهاز.',
    },
    stats: {
      title: 'إحصائيات المشاعر',
      subtitle: 'تحليل بصري لأنماط المشاعر في النصوص التي قمت بتحليلها.',
      period7d: 'آخر 7 أيام',
      period30d: 'آخر 30 يومًا',
      periodAll: 'الكل',
      totalAnalyses: 'عدد التحليلات',
      mostFrequent: 'الأكثر ظهورًا',
      avgConfidence: 'متوسط درجة التقدير',
      distributionTitle: 'توزيع المشاعر',
      timelineTitle: 'تطور المشاعر عبر الوقت',
      comparisonTitle: 'مقارنة الفترات الزمنية',
      currentPeriod: 'الفترة الحالية',
      previousPeriod: 'الفترة السابقة',
      disclaimerTitle: 'تنويه مهم حول الإحصائيات',
      disclaimerBody: 'لا تُعد نتائج النصوص دليلًا على حالتك النفسية الفعلية؛ فقد تقوم بتحليل نصوص أشخاص آخرين أو نصوص أدبية وخيالية. كما لا تُدرج محادثات فضفضلي في هذه الإحصائيات تلقائيًا.',
      emptyTitle: 'لا توجد بيانات كافية بعد',
      emptyBody: 'قم بحفظ عدة تحليلات لعرض الرسوم البيانية والمقارنات هنا.',
      startNow: 'ابدأ التحليل',
      noComparisonData: 'أضف المزيد من التحليلات لعرض المقارنة بين الفترات.',
    },
    talk: {
      title: 'فضفضلي',
      subtitle: 'مساحة محادثة آمنة ودافئة مع ميمي للتعبير عن أفكارك ومشاعرك دون حكم.',
      welcomeMessage: 'مرحبًا 💗 أنا ميمي. إن كان في داخلك حديث تود مشاركته، فأنا هنا لأستمع إليك بهدوء واهتمام.',
      modesTitle: 'كيف تفضل أن أستمع إليك اليوم؟',
      modes: {
        listen: {
          label: 'اسمعيني بس',
          desc: 'سأستمع إليك بتعاطف دون تقديم نصائح ما لم تطلبها.',
        },
        understand: {
          label: 'أريد فهم مشاعري',
          desc: 'سأساعدك على تسمية المشاعر وتوضيحها بهدوء.',
        },
        solve: {
          label: 'ساعديني في إيجاد حل',
          desc: 'نفكر معًا في خطوات عملية دون فرض أي قرار عليك.',
        },
        encourage: {
          label: 'أحتاج بعض التشجيع',
          desc: 'رسائل دافئة ولطيفة لدعمك وتذكيرك بجهودك.',
        },
      },
      inputPlaceholder: 'اكتب ما يدور في خاطرك...',
      sendBtn: 'إرسال',
      newChat: 'محادثة جديدة',
      deleteChat: 'حذف المحادثة',
      conversationsTitle: 'المحادثات المحفوظة',
      noConversations: 'لا توجد محادثات محفوظة بعد.',
      unsavedMode: 'جلسة خاصة (غير محفوظة)',
      savedMode: 'الحفظ مفعّل بموافقتك',
      saveConsentTitle: 'هل ترغب في حفظ محادثات فضفضلي؟',
      saveConsentBody: 'المحادثات الشخصية حساسة؛ لذا تكون غير محفوظة افتراضيًا. يمكنك تفعيل الحفظ للعودة إليها لاحقًا مع عزلها عن الإحصائيات وعن أي مستخدم آخر.',
      enableSaving: 'نعم، احفظ المحادثات',
      keepUnsaved: 'إبقاؤها غير محفوظة',
      typingLabel: 'ميمي تكتب ردًا...',
      safetyTitle: 'أنت لست وحدك — سلامتك أولًا',
      safetyBody: 'إذا كنت تمر بخطر مباشر أو تفكر في إيذاء نفسك، يرجى التواصل فورًا مع شخص موثوق به أو الاتصال بخدمات الطوارئ المحلية. ميمي ليست أخصائية نفسية ولا بديلًا عن الدعم المهني الطارئ.',
      safetyEgyptLine: 'في مصر: خط الدعم النفسي 16328 أو الطوارئ 123 / 122.',
      safetyGlobalLine: 'خارج مصر: تواصل مع رقم الطوارئ المحلي أو شخص قريب منك الآن.',
      nonDiagnosticNote: 'ميمي مساحة دعم عامة ولطيفة وليست بديلًا عن الاستشارة النفسية أو الطبية.',
      errorBanner: 'تعذر الوصول إلى ميمي حاليًا. لم تُحذف رسالتك، يمكنك المحاولة مجددًا.',
      retryBtn: 'إعادة المحاولة',
      statsSeparateNote: 'محتوى فضفضلي منفصل تمامًا عن إحصائيات تحليل النصوص.',
      aboutContextLabel: 'حول نتيجة التحليل الأخيرة',
      clearContext: 'إلغاء الربط',
      demoSaveNotice: 'لحفظ محادثاتك بشكل دائم، يرجى تسجيل الدخول بحسابك.',
    },
    settings: {
      title: 'الحساب والإعدادات',
      subtitle: 'إدارة حسابك، لغة الواجهة، وإعدادات الخصوصية وحفظ البيانات.',
      accountSection: 'الحساب',
      signedInAs: 'مسجل الدخول باسم',
      guestMode: 'وضع الزائر (دون حفظ سحابي)',
      signInGoogle: 'المتابعة باستخدام Google',
      signOut: 'تسجيل الخروج',
      displayNameLabel: 'الاسم المعروض',
      saveNameBtn: 'حفظ الاسم',
      nameSaved: 'تم حفظ الاسم',
      languageSection: 'لغة الواجهة',
      languageHint: 'لغة الواجهة مستقلة تمامًا عن لغة النص الذي تقوم بتحليله.',
      privacySection: 'الخصوصية وحفظ البيانات',
      saveAnalysesLabel: 'حفظ التحليلات افتراضيًا',
      saveAnalysesDesc: 'يمكنك إيقاف الحفظ لأي نص فردي داخل صفحة التحليل.',
      saveOriginalLabel: 'حفظ النص الأصلي مع التحليل',
      saveOriginalDesc: 'عند التعطيل، تُحفظ نتائج المشاعر والشرح فقط دون النص نفسه.',
      saveChatsLabel: 'حفظ محادثات فضفضلي',
      saveChatsDesc: 'معطّل افتراضيًا. عند التفعيل يمكنك العودة إلى محادثاتك أو حذفها في أي وقت.',
      includeChatsStatsLabel: 'إدراج مشاعر فضفضلي في الإحصائيات',
      includeChatsStatsDesc: 'خيار مستقل ومعطّل افتراضيًا احترامًا لخصوصية محادثاتك.',
      privacyPolicyTitle: 'سياسة الخصوصية باختصار',
      privacyPolicyBullets: [
        'تُعرض بياناتك لك وحدك ولا يمكن لأي مستخدم آخر الوصول إليها.',
        'لا تُسجَّل النصوص الحساسة أو رسائل فضفضلي في سجلات الأخطاء.',
        'لا يُحفظ النص الأصلي إلا بموافقتك الصريحة عبر الإعدادات.',
        'تُدار مفاتيح الذكاء الاصطناعي على الخادم فقط ولا تظهر في الواجهة.',
        'يمكنك حذف أي تحليل أو محادثة أو حذف حسابك بالكامل في أي وقت.',
      ],
      dangerZone: 'حذف الحساب',
      deleteAccountBtn: 'حذف الحساب نهائيًا',
      deleteAccountWarn: 'سيتم حذف ملفك الشخصي وجميع التحليلات والمحادثات المحفوظة بشكل نهائي.',
      confirmDeleteAccount: 'تأكيد الحذف',
      cancel: 'إلغاء',
      reauthNeeded: 'لأسباب أمنية، يرجى إعادة تسجيل الدخول قبل حذف الحساب.',
      demoSection: 'الوضع التجريبي',
      demoDesc: 'استكشف التطبيق ببيانات توضيحية مؤقتة دون حفظها في حسابك.',
      loadDemo: 'تشغيل الوضع التجريبي',
      clearDemo: 'مسح البيانات التجريبية',
      accountDeleted: 'تم حذف الحساب وجميع البيانات المرتبطة به.',
    },
    auth: {
      title: 'مرحبًا بك في Moodly',
      subtitle: 'سجّل الدخول لحفظ تحليلاتك ومحادثاتك بأمان وخصوصية.',
      googleBtn: 'المتابعة باستخدام Google',
      emailTab: 'البريد الإلكتروني',
      loginTab: 'تسجيل الدخول',
      registerTab: 'إنشاء حساب',
      emailPlaceholder: 'البريد الإلكتروني',
      passwordPlaceholder: 'كلمة المرور (6 أحرف على الأقل)',
      namePlaceholder: 'الاسم',
      submitLogin: 'دخول',
      submitRegister: 'إنشاء الحساب',
      providerNote: 'تسجيل الدخول عبر Google جاهز فورًا. لتفعيل البريد وكلمة المرور، فعّلهما من Firebase Console ← Authentication ← Sign-in method.',
      continueDemo: 'المتابعة في الوضع التجريبي',
      privacyReassure: 'جميع بياناتك خاصة بك وحدك.',
      genericError: 'حدث خطأ أثناء تسجيل الدخول، يرجى المحاولة مجددًا.',
      orDivider: 'أو',
      close: 'إغلاق',
    },
    common: {
      loading: 'جارٍ التحميل...',
      cancel: 'إلغاء',
      confirm: 'تأكيد',
      save: 'حفظ',
      delete: 'حذف',
      back: 'رجوع',
      demoTag: 'تجريبي',
      disclaimerShort: 'تقدير النموذج — ليس تشخيصًا نفسيًا.',
    },
  },
  en: {
    dir: 'ltr',
    brand: 'Moodly',
    tagline: 'Your feelings, understood.',
    nav: {
      home: 'Home',
      analyze: 'Analyze',
      talk: 'Talk to Mimi',
      history: 'History',
      stats: 'Statistics',
      settings: 'Settings',
      signIn: 'Sign In',
      profile: 'Account',
    },
    emotions: {
      [EmotionKey.Happiness]: 'Happiness',
      [EmotionKey.Sadness]: 'Sadness',
      [EmotionKey.Anger]: 'Anger',
      [EmotionKey.Fear]: 'Fear',
      [EmotionKey.Anxiety]: 'Anxiety',
      [EmotionKey.Love]: 'Love',
      [EmotionKey.Excitement]: 'Excitement',
      [EmotionKey.Frustration]: 'Frustration',
      [EmotionKey.Disappointment]: 'Disappointment',
      [EmotionKey.Hope]: 'Hope',
      [EmotionKey.Surprise]: 'Surprise',
      [EmotionKey.Neutral]: 'Neutral',
    },
    languages: {
      'ar-EG': 'مصري',
      ar: 'فصحى',
      en: 'English',
      auto: 'Auto-detect',
      'Egyptian Arabic': 'Egyptian Arabic',
      'Modern Standard Arabic': 'Modern Standard Arabic',
      English: 'English',
      Mixed: 'Mixed',
    },
    home: {
      greetingGuest: 'Welcome to Moodly',
      greetingUser: 'Welcome back,',
      mimiMessages: [
        "Hi! I'm Mimi. Send me any text and let's gently understand the feelings inside it.",
        'Whether it is in Egyptian Arabic, Modern Standard Arabic, or English, I read the nuance.',
        'Need a warm, judgment-free space to vent? Drop by Talk to Mimi anytime.',
        'Feelings are rarely just one label — sadness and hope can easily live in the same sentence.',
      ],
      startAnalysis: 'Start Analysis',
      openTalk: 'Talk to Mimi',
      quickPlaceholder: 'Type or paste a message here to unpack its emotions...',
      quickAnalyzeBtn: 'Analyze now',
      latestTitle: 'Latest Analysis',
      noLatestTitle: 'No saved analyses yet',
      noLatestBody: 'Write or paste any text above to uncover primary and mixed emotions.',
      totalAnalyses: 'Total Analyses',
      topEmotion: 'Top Emotion',
      shortcutsTitle: 'Explore Moodly',
      historyShortcutDesc: 'Revisit, search, filter, or delete any saved analysis.',
      statsShortcutDesc: 'See emotion distributions and trends across analyzed texts.',
      talkShortcutDesc: 'Chat gently with Mimi in a safe, judgment-free space.',
      demoBanner: 'You are viewing Demo Mode — these sample entries are for exploration only.',
      exitDemo: 'Exit Demo',
      tryDemo: 'Try with demo data',
    },
    analyze: {
      title: 'Text Emotion Analysis',
      subtitle: 'Write or paste a message, post, or conversation to detect mixed emotions with negation, sarcasm, dialect, and emoji awareness.',
      inputLabel: 'Text to analyze',
      placeholder: 'Example: I am exhausted, but I still believe things will get better.',
      pasteBtn: 'Paste',
      clearBtn: 'Clear',
      languageLabel: 'Text language',
      words: 'words',
      chars: 'chars',
      saveToggle: 'Save this analysis to History',
      saveOriginalToggle: 'Save original text too',
      saveOriginalHint: 'When off, only the emotion summary and explanation are stored for your privacy.',
      analyzeBtn: 'Analyze Emotions',
      analyzingTitle: 'Mimi is reading carefully...',
      analyzingBody: 'Checking context, negation, dialect nuance, emojis, and mixed feelings.',
      emptyError: 'Please write or paste some text before analyzing.',
      tooLongError: 'Text is too long (maximum 6,000 characters). Please shorten it and try again.',
      retryBtn: 'Retry',
      errorTitle: 'Could not complete analysis',
      estimateNote: 'Note: Scores shown are AI model confidence estimates, not scientific psychological measurements.',
      examplesLabel: 'Try an example:',
      examples: [
        {
          label: 'Mixed English',
          text: 'I am exhausted, but I still believe things will get better.',
        },
        {
          label: 'Egyptian Arabic',
          text: 'بصراحة أنا مضايق جدًا من اللي حصل النهارده وحاسس بإحباط، بس في نفس الوقت عندي أمل إن بكرة أحسن.',
        },
        {
          label: 'Light sarcasm',
          text: 'Oh wonderful, my phone cracked five minutes before my presentation. Truly the best day ever.',
        },
      ],
      pasteError: 'Browser blocked automatic paste — use Ctrl+V / Cmd+V directly in the box.',
    },
    results: {
      title: 'Emotion Analysis Results',
      primaryLabel: 'Primary Emotion',
      secondaryLabel: 'Secondary & Mixed Emotions',
      noneSecondary: 'The text centered clearly on a single primary emotion.',
      confidenceLabel: 'Model estimate',
      distributionTitle: 'Emotion Distribution',
      explanationTitle: 'Why this result?',
      phrasesTitle: 'Key Phrases & Evidence',
      noPhrases: 'Inferred from the overall tone and context of the text.',
      nuanceTitle: 'Context & Tone Note',
      disclaimer: 'Important note: Confidence values are estimated model scores reflecting text cues, not a clinical or confirmed psychological assessment.',
      analyzeAnother: 'Analyze Another Text',
      editAndReanalyze: 'Edit & Re-analyze',
      askMimi: 'Talk to Mimi about this',
      copyBtn: 'Copy Summary',
      copied: 'Copied to clipboard',
      shareBtn: 'Review & Share',
      shareReviewTitle: 'Review before copying or sharing',
      shareReviewHint: 'Choose whether to include your original text or only the emotion summary.',
      shareIncludeText: 'Include original text',
      confirmCopyShare: 'Copy for sharing',
      close: 'Close',
      originalTextTitle: 'Analyzed Text',
      textNotSavedNote: 'Original text was not saved to protect your privacy — only the analysis summary was stored.',
      savedBadge: 'Saved to History',
      notSavedBadge: 'Not saved',
      noResultTitle: 'No analysis selected',
      noResultBody: 'Run a new text analysis or open a saved item from History.',
    },
    history: {
      title: 'Analysis History',
      subtitle: 'Search, filter, reopen, or delete your saved analyses anytime.',
      searchPlaceholder: 'Search explanations, phrases, or text...',
      allEmotions: 'All emotions',
      allLanguages: 'All languages',
      allDates: 'All time',
      last7Days: 'Last 7 days',
      last30Days: 'Last 30 days',
      emptyTitle: 'No matching analyses found',
      emptyBody: 'Try adjusting your filters or analyze a new text.',
      openBtn: 'Open',
      deleteBtn: 'Delete',
      confirmDelete: 'Permanently delete this analysis?',
      textHiddenNote: 'Original text not saved (privacy preference)',
      demoNote: 'Sample demo entries for preview only.',
      resultsCount: 'entries',
      signInPrompt: 'Sign in to keep your saved analyses across devices.',
    },
    stats: {
      title: 'Mood Statistics',
      subtitle: 'Interactive patterns across the texts you chose to analyze.',
      period7d: '7 days',
      period30d: '30 days',
      periodAll: 'All time',
      totalAnalyses: 'Total Analyses',
      mostFrequent: 'Most Frequent',
      avgConfidence: 'Avg. Estimate',
      distributionTitle: 'Emotion Distribution',
      timelineTitle: 'Emotion Timeline',
      comparisonTitle: 'Period Comparison',
      currentPeriod: 'Current period',
      previousPeriod: 'Previous period',
      disclaimerTitle: 'Important context about statistics',
      disclaimerBody: 'These charts only summarize analyzed texts — they are not evidence of your personal mental health, since you may analyze messages from others or fictional writing. Talk to Mimi chats are never included automatically.',
      emptyTitle: 'Not enough data yet',
      emptyBody: 'Save a few analyses to see distributions, trends, and comparisons here.',
      startNow: 'Start an analysis',
      noComparisonData: 'Save more analyses over time to compare periods.',
    },
    talk: {
      title: 'Talk to Mimi',
      subtitle: 'A gentle, judgment-free space to express what is on your mind.',
      welcomeMessage: "Hi sweetheart 💗 I'm Mimi. If you have things sitting heavy on your heart and just want someone to hear you, I'm right here.",
      modesTitle: 'How would you like me to be here for you?',
      modes: {
        listen: {
          label: 'Just listen',
          desc: 'Warm, attentive listening with no unsolicited advice.',
        },
        understand: {
          label: 'Understand my feelings',
          desc: 'Gently unpack what might be underneath what you feel.',
        },
        solve: {
          label: 'Help find a solution',
          desc: 'Brainstorm practical, small steps without forcing decisions.',
        },
        encourage: {
          label: 'Need encouragement',
          desc: 'Kind, grounding reassurance when things feel heavy.',
        },
      },
      inputPlaceholder: 'Share what is on your mind... Mimi is listening',
      sendBtn: 'Send',
      newChat: 'New Chat',
      deleteChat: 'Delete Chat',
      conversationsTitle: 'Saved Conversations',
      noConversations: 'No saved conversations yet.',
      unsavedMode: 'Private session (not saved)',
      savedMode: 'Saving enabled by consent',
      saveConsentTitle: 'Would you like to save Talk to Mimi chats?',
      saveConsentBody: 'Personal chats can be sensitive. By default, conversations stay unsaved and disappear when you leave. Enable saving only if you want to revisit them later — they remain private and excluded from Statistics.',
      enableSaving: 'Yes, save my chats',
      keepUnsaved: 'Keep unsaved',
      typingLabel: 'Mimi is typing...',
      safetyTitle: 'You are not alone — your safety comes first',
      safetyBody: 'If you are in immediate danger or having thoughts of harming yourself, please reach out right now to someone you trust and contact local emergency services. Mimi is an AI companion and cannot replace real-world crisis support.',
      safetyEgyptLine: 'In Egypt: Mental Health Hotline 16328 or Emergency 123 / 122.',
      safetyGlobalLine: 'Outside Egypt: Call your local emergency number or reach out to a trusted person right now.',
      nonDiagnosticNote: 'Mimi offers warm everyday support and is not a therapist, doctor, or substitute for professional care.',
      errorBanner: 'Could not reach Mimi right now. Your message is safe here — try sending again.',
      retryBtn: 'Retry',
      statsSeparateNote: 'Talk to Mimi messages are never added to Mood Statistics.',
      aboutContextLabel: 'Regarding latest analysis',
      clearContext: 'Clear',
      demoSaveNotice: 'Sign in to save conversations permanently across sessions.',
    },
    settings: {
      title: 'Account & Settings',
      subtitle: 'Manage your profile, interface language, and privacy preferences.',
      accountSection: 'Account',
      signedInAs: 'Signed in as',
      guestMode: 'Browsing as guest (no cloud sync)',
      signInGoogle: 'Continue with Google',
      signOut: 'Sign Out',
      displayNameLabel: 'Name Mimi should use',
      saveNameBtn: 'Save Name',
      nameSaved: 'Name saved',
      languageSection: 'Interface Language',
      languageHint: 'Your interface language is completely independent from the language of texts you analyze.',
      privacySection: 'Privacy & Storage',
      saveAnalysesLabel: 'Save analyses to History by default',
      saveAnalysesDesc: 'You can still toggle saving off for any individual text.',
      saveOriginalLabel: 'Save original text with analyses',
      saveOriginalDesc: 'When disabled, only emotion scores and explanations are kept.',
      saveChatsLabel: 'Save Talk to Mimi conversations',
      saveChatsDesc: 'Off by default. Turn on only if you want to revisit or manage past chats.',
      includeChatsStatsLabel: 'Include chat cues in Statistics',
      includeChatsStatsDesc: 'Separate opt-in, off by default to keep personal venting strictly private.',
      privacyPolicyTitle: 'Privacy summary',
      privacyPolicyBullets: [
        'Your data is private to your account and never visible to other users.',
        'Sensitive texts and venting messages are never written to server logs.',
        'Original texts are only saved when you explicitly keep that toggle enabled.',
        'AI API keys stay strictly on the server and are never exposed in the browser.',
        'You can delete any analysis, conversation, or your entire account at any time.',
      ],
      dangerZone: 'Delete Account',
      deleteAccountBtn: 'Delete Account Permanently',
      deleteAccountWarn: 'This will permanently delete your profile, saved analyses, and saved conversations.',
      confirmDeleteAccount: 'Confirm Delete',
      cancel: 'Cancel',
      reauthNeeded: 'For security, please sign out and sign back in before deleting your account.',
      demoSection: 'Demo Mode',
      demoDesc: 'Preview Moodly with clearly labeled sample data stored only locally.',
      loadDemo: 'Enable Demo Mode',
      clearDemo: 'Clear Demo Data',
      accountDeleted: 'Your account and all saved data have been deleted.',
    },
    auth: {
      title: 'Welcome to Moodly',
      subtitle: 'Sign in to privately save your emotion analyses and Talk to Mimi conversations.',
      googleBtn: 'Continue with Google',
      emailTab: 'Email',
      loginTab: 'Sign In',
      registerTab: 'Create Account',
      emailPlaceholder: 'Email address',
      passwordPlaceholder: 'Password (6+ characters)',
      namePlaceholder: 'Your name',
      submitLogin: 'Sign In',
      submitRegister: 'Create Account',
      providerNote: 'Google Sign-In works immediately. To also allow email/password accounts, enable the Email/Password provider in Firebase Console → Authentication → Sign-in method.',
      continueDemo: 'Continue in Demo Mode',
      privacyReassure: 'All records stay strictly private to your account.',
      genericError: 'Sign-in failed. Please try again.',
      orDivider: 'or',
      close: 'Close',
    },
    common: {
      loading: 'Loading...',
      cancel: 'Cancel',
      confirm: 'Confirm',
      save: 'Save',
      delete: 'Delete',
      back: 'Back',
      demoTag: 'Demo',
      disclaimerShort: 'Model estimate — not a clinical diagnosis.',
    },
  },
};
