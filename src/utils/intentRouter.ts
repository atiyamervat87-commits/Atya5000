/**
 * وسيط تحليل وتصنيف النوايا الذكي (Intent Router Middleware)
 * يحلل رسائل المستخدم ويصنفها إلى (Greeting, HelpRequest, LegalFact, Social, FollowUp)
 * لدعم محاور عقل المستشار عطيه الهلباوي بكافة اللهجات واللغات مع طبقة العاطفة والدفء الإنساني.
 */

export type UserIntent = 'Greeting' | 'HelpRequest' | 'LegalFact' | 'Social' | 'FollowUp' | 'MixedHybrid';

export interface IntentResult {
  intent: UserIntent;
  confidence: number;
  empathyMessage?: string;
}

export function classifyIntent(text: string): IntentResult {
  const t = (text || '').trim();
  const lower = t.toLowerCase();

  // 1. Greeting (تحيات وسلام)
  const greetings = [
    'السلام عليكم', 'سلام عليكم', 'سلامي', 'سلام', 'صباح الخير', 'مساء الخير', 'أهلاً', 'اهلا', 'مرحباً', 'مرحبا',
    'ازيك', 'ازي حضرتك', 'كيف حالك', 'كيف الحال', 'شلونك', 'حياك', 'أهلا بحضرتك', 'مرحباً بحضرتك', 'عامل إيه', 'أخبارك', 'اخبارك'
  ];

  const legalKeywords = [
    'صحة ونفاذ', 'عقد', 'بيع', 'شقة', 'إيصال', 'ايصال', 'أمانة', 'امانة', 'شيك', 'محكمة', 'جنحة',
    'جناية', 'دعوى', 'قضية', 'طلاق', 'نفقة', 'ميراث', 'تركة', 'فصل', 'تعسفي', 'عمل', 'استئناف',
    'طعن', 'نقض', 'إيجار', 'ايجار', 'طرد', 'إخلاء', 'اخلاء', 'محضر', 'شرطة', 'نيابة', 'محامي',
    'تزوير', 'كمبيالة', 'مستحقات', 'تعويض', 'حكم', 'جريمة', 'حبس', 'إعدام', 'سرقة', 'نصب', 'مادة', 'قانون'
  ];

  const hasGreeting = greetings.some(g => lower.includes(g));
  const hasLegal = legalKeywords.some(k => lower.includes(k));

  // 0.2 Meta statement / Platform feedback / System update check
  const metaKeywords = [
    'تم بحمد الله', 'ربط القوى', 'العقل المستقل', 'الاوزان', 'النظام يعمل', 'المنصة', 
    'تقرير', 'فحص', 'اختبار', 'التكليف', 'المنظومة', 'الهلباوي', 'عبقرينو', 'المالك'
  ];
  if (metaKeywords.some(m => lower.includes(m)) && !lower.includes('عندي نزاع') && !lower.includes('قضية ضدي') && !lower.includes('عايز ارفع دعوى')) {
    return {
      intent: 'Social',
      confidence: 0.99,
      empathyMessage: 'الحمد لله رب العالمين، ونسأل الله التوفيق والسداد دائماً! نحن نعمل بلا كلل لتطوير هذه المنصة الملكية لخدمة محراب العدالة والقانون بكل دقة وأمانة. هل لديك أي استشارة قانونية أو مسألة قضائية ترغب في أن نبحثها معاً؟'
    };
  }

  // 0. MixedHybrid (تحية + استفسار قانوني في رسالة واحدة)
  if (hasGreeting && hasLegal) {
    return {
      intent: 'MixedHybrid',
      confidence: 0.98,
      empathyMessage: 'أهلاً ومرحباً بحضرتك يا فندم، نورتنا وشرفت مكتب المستشار عطيه الهلباوي. يسعدني جداً سؤالك واطمئنانك، وتحت أمرك في دراسة وتكييف هذه المسألة القانونية بكل أمانة وعناية:'
    };
  }

  if (hasGreeting && t.length < 45 && !hasLegal) {
    return {
      intent: 'Greeting',
      confidence: 0.96,
      empathyMessage: 'أهلاً ومرحباً بحضرتك يا فندم في محراب المستشار عطيه الهلباوي. نورتنا وشرفت المنصة الملكية! تفضل، أنا معاك وبكل سعادة أستمع لك.. احكي لي ما يشغل بالك وسنبحثه معاً خطوة بخطوة.'
    };
  }

  // 2. HelpRequest / Hesitation (استئذان، تردد، طلب مساعدة مبدئي)
  const helpRequests = [
    'عندي مشكلة', 'عندي مشكله', 'مش عارف', 'تقدر تساعدني', 'ممكن استشارة', 'عايز استشيرك',
    'تفتكر', 'محتار', 'عيزك', 'عاوزك', 'عندى مشكلة', 'عندى مشكله', 'هل تققدر', 'ممكن أسأل', 'هل تسمح لي أسألك'
  ];
  if (helpRequests.some(h => lower.includes(h)) && !hasLegal) {
    return {
      intent: 'HelpRequest',
      confidence: 0.92,
      empathyMessage: 'اتفضل يا فندم، احكي لي مشكلتك براحتك خالص، وإن شاء الله نفحصها مع بعض ونشوف نقدر نساعد حضرتك إزاي. مش لازم تصيغ كلامك بطريقة قانونية، احكي لي الموضوع من بدايته باختصار.'
    };
  }

  // 3. LegalFact (واقعة قانونية صريحة أو استفسار قانوني)
  if (hasLegal) {
    return {
      intent: 'LegalFact',
      confidence: 0.94,
    };
  }

  // 4. Social (أحاديث اجتماعية، مجاملات، شكر، تهنئة)
  const socialKeywords = [
    'عامل إيه', 'ازيك', 'مبروك', 'حلوة المنصة', 'شكراً', 'شكرا', 'تسلم', 'الف مبروك',
    'صباح الفل', 'الله يبارك', 'تحياتي', 'ممتاز', 'عظيم', 'تسلم ايدك'
  ];
  if (socialKeywords.some(s => lower.includes(s)) && t.length < 60) {
    return {
      intent: 'Social',
      confidence: 0.9,
      empathyMessage: 'الله يبارك فيك يا فندم، وشكراً لثقتك الغالية في منصة المستشار عطيه الهلباوي. نحن دائماً في خدمتك، فهل لديك مسألة قانونية أو استشارة ترغب في أن نبحثها معاً؟'
    };
  }

  // 5. FollowUp (متابعة أو استكمال)
  const followUpKeywords = ['وماذا لو', 'طب لو', 'ولو', 'وبالنسبة', 'بعد كدة', 'وبعدين'];
  if (followUpKeywords.some(f => lower.includes(f))) {
    return {
      intent: 'FollowUp',
      confidence: 0.85,
    };
  }

  // Fallback for short general queries
  if (t.length < 30 && !t.includes('؟')) {
    return {
      intent: 'Greeting',
      confidence: 0.75,
      empathyMessage: 'أهلاً بحضرتك يا فندم في رحاب المستشار عطيه الهلباوي. تفضل بطرح ما يدور برأسك أو احكي لي مشكلتك وسأكون معك بكل أمانة واهتمام.'
    };
  }

  return {
    intent: 'LegalFact',
    confidence: 0.65,
  };
}
