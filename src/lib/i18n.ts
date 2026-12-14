export type Lang = "tr" | "en";

export const AI_BOT_OPTIONS = [
  "ChatGPT",
  "Claude",
  "Gemini",
  "DeepSeek",
  "Grok",
  "Diğer / Other",
] as const;

export interface Translations {
  meta: {
    title: string;
    description: string;
  };
  nav: {
    brandTop: string;
    brandBottom: string;
    links: Array<{ href: string; label: string }>;
    home: string;
    forum: string;
    admin: string;
    profile: string;
    submitProject: string;
    logout: string;
    authButton: string;
    openMenu: string;
    closeMenu: string;
  };
  hero: {
    badge: string;
    titleLine1: string;
    titleLine2: string;
    subtitle: string;
    ctaJoined: string;
    ctaJoin: string;
    ctaQuotaFull: string;
    ctaTopic: string;
    deadlinePrefix: string;
    deadlineDateText: string;
    deadlineExpired: string;
    countdownAria: string;
    units: {
      days: string;
      hours: string;
      minutes: string;
      seconds: string;
    };
    stats: {
      quotaLabel: string;
      quotaFormat: (remaining: number, max: number) => string;
      quotaFullBadge: string;
      participantsLabel: string;
      submissionsLabel: string;
      prizeLabel: string;
      prizeValue: string;
    };
  };
  topic: {
    eyebrow: string;
    title: string;
    text: string;
    cards: Array<{
      id: string;
      title: string;
      description: string;
    }>;
  };
  rules: {
    eyebrow: string;
    title: string;
    text: string;
    criteria: Array<{
      title: string;
      detail: string;
    }>;
    scoringWarningTitle: string;
    scoringWarningText: string;
    formatTitle: string;
    formatBody: string;
    formatLimit: string;
    codeSnippetTitle: string;
  };
  timeline: {
    eyebrow: string;
    title: string;
    text: string;
    steps: Array<{
      id: string;
      phase: string;
      title: string;
      date: string;
      description: string;
    }>;
  };
  leaderboard: {
    eyebrow: string;
    title: string;
    text: string;
    refresh: string;
    empty: string;
    rankCol: string;
    participantCol: string;
    projectCol: string;
    botCol: string;
    scoreCol: string;
    actionsCol: string;
    pendingScore: string;
    certifiedBadge: string;
    inspectButton: string;
    modalTitle: string;
    tabPreview: string;
    tabSource: string;
    copySource: string;
    copiedSource: string;
  };
  profile: {
    eyebrow: string;
    title: string;
    text: string;
    notLoggedInTitle: string;
    notLoggedInText: string;
    loginButton: string;
    memberInfoTitle: string;
    nicknameLabel: string;
    emailLabel: string;
    aiBotLabel: string;
    projectLabel: string;
    noSubmissionYet: string;
    scoreLabel: string;
    scorePending: string;
    adminNoteLabel: string;
    adminNoteEmpty: string;
    certificateStatusLabel: string;
    certificateGranted: string;
    certificatePending: string;
    pdfPreviewTitle: string;
    pdfViewButton: string;
    pdfDownloadButton: string;
    refreshButton: string;
    pdfLockedNotice: string;
    certHeader: string;
    certTitle: string;
    certSubtitle: string;
    certBody: string;
    certScoreLabel: string;
    certAiBotLabel: string;
    certNoteLabel: string;
    certOrganizer: string;
    certDateLabel: string;
    certCodeLabel: string;
    copyCode: string;
    copied: string;
    goToSubmit: string;
  };
  submission: {
    eyebrow: string;
    title: string;
    text: string;
    expiredTitle: string;
    expiredText: string;
    needAuthTitle: string;
    needAuthText: string;
    authButton: string;
    welcomePrefix: string;
    welcomeSuffix: string;
    projectTitleLabel: string;
    projectTitlePlaceholder: string;
    aiBotLabel: string;
    descriptionLabel: string;
    descriptionPlaceholder: string;
    currentSubmission: string;
    submitButton: string;
    updateButton: string;
    savingButton: string;
    viewProfileButton: string;
    dropTitle: string;
    dropHint: string;
    chooseFile: string;
    removeFile: string;
    fileVerified: string;
    previewFile: string;
    savedFile: string;
    selfCheckTitle: string;
    selfCheckLocalStorageOk: string;
    selfCheckLocalStorageWarn: string;
    selfCheckScriptOk: string;
    selfCheckScriptWarn: string;
    selfCheckStyleOk: string;
    selfCheckStyleWarn: string;
    noticeCreated: string;
    noticeUpdated: string;
  };
  faq: {
    eyebrow: string;
    title: string;
    text: string;
    items: Array<{
      question: string;
      answer: string;
    }>;
  };
  footer: {
    brand: string;
    description: string;
    contactTitle: string;
    socialsTitle: string;
    location: string;
    copyright: string;
  };
  auth: {
    registerTitle: string;
    loginTitle: string;
    registerSubtitle: string;
    loginSubtitle: string;
    quotaFullTitle: string;
    quotaFullText: string;
    nicknameLabel: string;
    nicknameHint: string;
    nicknamePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    aiBotLabel: string;
    aiBotHint: string;
    passwordLabel: string;
    passwordHint: string;
    showPassword: string;
    hidePassword: string;
    submitRegister: string;
    submitLogin: string;
    submitting: string;
    hasAccount: string;
    noAccount: string;
    switchToLogin: string;
    switchToRegister: string;
  };
  admin: {
    buttonLabel: string;
    loginTitle: string;
    loginSubtitle: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    loginSubmit: string;
    wrongPassword: string;
    panelTitle: string;
    panelSubtitle: string;
    logout: string;
    refresh: string;
    totalParticipants: string;
    totalSubmissions: string;
    certifiedCount: string;
    participantsListTitle: string;
    noParticipants: string;
    statusSubmitted: string;
    statusNotSubmitted: string;
    botBadge: string;
    scoreBadge: string;
    certBadgeGranted: string;
    certBadgePending: string;
    selectPrompt: string;
    noSubmissionForUser: string;
    tabPreview: string;
    tabSource: string;
    copySource: string;
    copiedSource: string;
    scoreInputLabel: string;
    adminNoteInputLabel: string;
    adminNotePlaceholder: string;
    saveScore: string;
    savingScore: string;
    scoreSaved: string;
    scoreRangeError: string;
    grantCertificate: string;
    revokeCertificate: string;
    certificateGrantedMsg: string;
    certificateRevokedMsg: string;
    deleteParticipant: string;
    deletingParticipant: string;
    confirmDeleteParticipant: (nickname: string) => string;
    participantDeletedMsg: string;
    submittedAtLabel: string;
    fileLabel: string;
    close: string;
  };
  errors: {
    supabaseNotConfigured: string;
    quotaFull: string;
    nicknameLength: string;
    nicknameFormat: string;
    emailInvalid: string;
    passwordLength: string;
    nicknameTaken: string;
    emailTaken: string;
    loginFailed: string;
    cryptoUnavailable: string;
    projectTitleLength: string;
    descriptionLength: string;
    fileExtension: string;
    fileEmpty: string;
    fileTooLarge: string;
    fileNotText: string;
    fileNotHtml: string;
    fileReadFailed: string;
    selectFilePrompt: string;
    deadlinePassed: string;
    genericError: string;
  };
  modal: {
    closeAria: string;
  };
  forum: {
    eyebrow: string;
    title: string;
    subtitle: string;
    backToHome: string;
    newPostButton: string;
    refreshButton: string;
    needAuthTitle: string;
    needAuthText: string;
    authButton: string;
    filterTopicLabel: string;
    filterLangLabel: string;
    allTopics: string;
    allLangs: string;
    topics: {
      fikir: string;
      styling: string;
      ai: string;
      satranc: string;
      hata: string;
      vitrin: string;
      diger: string;
    };
    createTitle: string;
    postLangLabel: string;
    postLangTr: string;
    postLangEn: string;
    topicLabel: string;
    titleLabel: string;
    titlePlaceholder: string;
    contentLabel: string;
    contentPlaceholder: string;
    submitPost: string;
    submittingPost: string;
    cancelPost: string;
    titleError: string;
    contentError: string;
    emptyPosts: string;
    repliesCount: (n: number) => string;
    replyPlaceholder: string;
    sendReply: string;
    sendingReply: string;
    noRepliesYet: string;
    deletePost: string;
    confirmDeletePost: string;
  };
}

export const TRANSLATIONS: Record<Lang, Translations> = {
  tr: {
    meta: {
      title: "Senin Yapay Zekan, Senin Kodun — Yapay Zeka Satranç Bulmaca Yarışması",
      description:
        "Hiç insan müdahalesi olmadan, yalnızca yapay zekaya prompt yazarak tek parça .html satranç bulmaca sitesi üretme yarışması.",
    },
    nav: {
      brandTop: "Senin Yapay Zekan",
      brandBottom: "Senin Kodun",
      links: [
        { href: "#konu", label: "Konsept & Konu" },
        { href: "#kurallar", label: "Kurallar & Puanlama" },
        { href: "#siralama", label: "Sıralama" },
        { href: "#profil", label: "Profil & PDF" },
        { href: "#sss", label: "SSS" },
      ],
      home: "Ana Sayfa",
      forum: "Forum",
      admin: "Yönetici",
      profile: "Profil & Sertifika",
      submitProject: "Proje Yükle",
      logout: "Çıkış Yap",
      authButton: "Kayıt Ol / Giriş Yap",
      openMenu: "Menüyü aç",
      closeMenu: "Menüyü kapat",
    },
    hero: {
      badge: "Bireysel Çevrimiçi Yarışma · Maksimum 50 Katılımcı · 0 İnsan Kodu",
      titleLine1: "Sadece Prompt Yaz,",
      titleLine2: "Yapay Zeka Kodlasın!",
      subtitle:
        "ChatGPT, Claude, Gemini veya seçtiğin herhangi bir yapay zeka botuna yalnızca prompt vererek hiç insan eli değmeden tek parça .html satranç bulmaca sitesi ürettir. Amaç: hiç insan müdahalesi olmadan yapay zekanın tek başına neler yapabileceğini ölçmek.",
      ctaJoined: "Projeyi Yükle",
      ctaJoin: "Hemen Katıl",
      ctaQuotaFull: "Kontenjan Dolu (50/50)",
      ctaTopic: "Kuralları İncele",
      deadlinePrefix: "Son teslim:",
      deadlineDateText: "22 Ocak 2027, 23:59",
      deadlineExpired: "Süre Doldu — Proje yükleme kapatıldı.",
      countdownAria: "Son teslime kalan süre",
      units: {
        days: "Gün",
        hours: "Saat",
        minutes: "Dakika",
        seconds: "Saniye",
      },
      stats: {
        quotaLabel: "Kalan Kontenjan",
        quotaFormat: (remaining, max) => `${remaining}/${max}`,
        quotaFullBadge: "Dolu",
        participantsLabel: "Kayıtlı Katılımcı",
        submissionsLabel: "Yüklenen Proje",
        prizeLabel: "Ödül & Organizasyon",
        prizeValue: "Bireysel · Dijital PDF Belge",
      },
    },
    topic: {
      eyebrow: "YARIŞMA KONSEPTİ VE KONUSU",
      title: "Tamamen Yapay Zeka İle Yapılmış Satranç Bulmaca Sitesi",
      text: "Bu yarışma herhangi bir kurum, şirket veya sponsor desteği olmadan tamamen bireysel olarak düzenlenmektedir. Maddi ödül yoktur; başarı ve katılım dijital PDF sonuç belgesi ile belgelenir.",
      cards: [
        {
          id: "zero-human",
          title: "Sıfır İnsan Müdahalesi",
          description:
            "Yarışmacı kendi seçtiği yapay zeka botuna (ChatGPT, Claude, Gemini vb.) yalnızca prompt yazar. Üretilen koda elle tek bir satır bile eklenmeden veya düzeltilmeden doğrudan .html olarak yüklenir.",
        },
        {
          id: "chess-puzzles",
          title: "Tek Konu: Satranç Bulmaca Sitesi",
          description:
            "Üretilen tek sayfalık web sitesi tamamen çalışan bir satranç bulmaca platformu olmalıdır. Taş hareketleri, hamle doğrulaması ve bulmaca akışı tarayıcıda sorunsuz çalışmalıdır.",
        },
        {
          id: "rating-storage",
          title: "Rating Sistemi & localStorage",
          description:
            "Kullanıcının çözdüğü veya hata yaptığı bulmacalara göre artıp azalan dinamik bir Rating puanı bulunmalı; kullanıcı ilerlemesi ve rating puanı localStorage üzerinden kalıcı olarak saklanmalıdır.",
        },
        {
          id: "individual-cert",
          title: "Bireysel Organizasyon & PDF Belge",
          description:
            "Kurumsal bir yapı veya maddi ödül bulunmamaktadır. Değerlendirme sonucunda puanı girilen ve sertifikası onaylanan katılımcılar üye profillerinden resmi PDF sonuç belgesini alabilir.",
        },
      ],
    },
    rules: {
      eyebrow: "KURALLAR VE PUANLAMA BAREMİ",
      title: "Zorunlu Teknik Şartlar ve Değerlendirme",
      text: "Yüklenen .html dosyası aşağıdaki tüm zorunlu şartları karşılamalıdır. Eksiklikler doğrudan puanlamayı etkiler.",
      criteria: [
        {
          title: "Yalnızca Prompt ile Üretim (0 Manuel Kod)",
          detail:
            "HTML, CSS ve JavaScript kodunun tamamı yapay zeka botuna yazdırılmalıdır. İnsan eliyle kod düzenlemesi yapılmamalıdır.",
        },
        {
          title: "En Az 10 Satranç Bulmacası",
          detail:
            "Sitede oynanabilir ve çözülebilir en az 10 adet satranç bulmacası yer almalıdır.",
        },
        {
          title: "Bulmaca Adı ve Zorluk Seviyesi",
          detail:
            "Her bulmacanın adı (ör. 'Çatal Tuzağı') ve zorluk seviyesi (ör. Kolay, Orta, Zor veya ELO) kullanıcıya açıkça gösterilmelidir.",
        },
        {
          title: "Dinamik Rating Sistemi",
          detail:
            "Kullanıcının çözdüğü bulmacalara göre artan, yanlış hamlelerde/çözülemeyenlerde azalan bir Rating puanı sistemi bulunmalıdır.",
        },
        {
          title: "Zorunlu localStorage Kullanımı",
          detail:
            "Kullanıcının çözdüğü bulmaca ilerlemesini ve güncel rating puanını kaydetmek için tarayıcı localStorage kullanımı zorunludur.",
        },
      ],
      scoringWarningTitle: "Kritik Puanlama Sınırı (Maksimum 50/100 Puan)",
      scoringWarningText:
        "Görsel tasarım (Styling) ve bulmacaların gerçek satranç kurallarına uygunluğu (legal hamleler, şah çekme/mat kuralları vb.) yeterli görülmezse proje maksimum 100 üzerinden 50 puan alabilir.",
      formatTitle: "Teslim Formatı: Tek Parça .html",
      formatBody:
        "Yapay zekadan aldığın çıktıyı harici bir dosya veya kurulum gerektirmeyen, tek bir .html dosyası olarak yükle. Tüm CSS ve JavaScript kodları aynı dosya içinde yer almalıdır.",
      formatLimit: "Maksimum dosya boyutu 750 KB. Boş veya geçersiz dosyalar kabul edilmez.",
      codeSnippetTitle: "<!DOCTYPE html>\n<html lang=\"tr\">\n  <head>\n    <meta charset=\"utf-8\" />\n    <title>AI Satranç Bulmacaları</title>\n    <style>/* AI tarafından üretilen CSS */</style>\n  </head>\n  <body>\n    <!-- En az 10 bulmaca, Rating & localStorage -->\n    <script>/* AI tarafından üretilen JS */</script>\n  </body>\n</html>",
    },
    timeline: {
      eyebrow: "YARIŞMA TAKVİMİ",
      title: "22 Ocak 2027'ye kadar başvuru ve teslim",
      text: "Kontenjan 50 kişiyle sınırlıdır. Son teslim tarihinden sonra proje yükleme alanı otomatik olarak kapanır.",
      steps: [
        {
          id: "register",
          phase: "1. Aşama",
          title: "Kayıt ve Kontenjan",
          date: "Açık (Maks. 50 Kişi)",
          description:
            "Takma adın, e-postan ve kullanacağın yapay zeka botunu seçerek kaydını oluştur.",
        },
        {
          id: "prompting",
          phase: "2. Aşama",
          title: "Prompt ile Üretim",
          date: "22 Ocak 2027'ye kadar",
          description:
            "Seçtiğin AI botuna prompt yazarak en az 10 bulmacalı satranç siteni tek .html dosyası olarak ürettir.",
        },
        {
          id: "deadline",
          phase: "3. Aşama",
          title: "Son Teslim Tarihi",
          date: "22 Ocak 2027, 23:59",
          description:
            "Bu tarih ve saatten sonra yeni .html proje yükleme alanı otomatik olarak kapatılır.",
        },
        {
          id: "evaluation",
          phase: "4. Aşama",
          title: "Puanlama ve PDF Belge",
          date: "Değerlendirme Sonrası",
          description:
            "Yönetici incelemesi ile 0-100 arası puanın girilir ve onaylandığında PDF sonuç belgen profilinde açılır.",
        },
      ],
    },
    leaderboard: {
      eyebrow: "CANLI SIRALAMA VE KOD VİTRİNİ",
      title: "Yarışma Sıralaması ve Proje İnceleme",
      text: "Yarışmaya gönderilen tüm satranç bulmaca sitelerini, alınan puanları ve yapay zekanın ürettiği HTML kaynak kodlarını herkes açıkça inceleyebilir.",
      refresh: "Sıralamayı Yenile",
      empty: "Henüz yüklenmiş bir proje bulunmuyor.",
      rankCol: "Sıra",
      participantCol: "Katılımcı",
      projectCol: "Proje",
      botCol: "AI Botu",
      scoreCol: "Puan",
      actionsCol: "İncele",
      pendingScore: "Bekliyor",
      certifiedBadge: "Sertifikalı",
      inspectButton: "Kodu & Siteyi İncele",
      modalTitle: "Proje Kodu ve Canlı Önizleme",
      tabPreview: "Canlı Çalıştır (iframe)",
      tabSource: "Kaynak Kod (.html)",
      copySource: "Kodu Kopyala",
      copiedSource: "Kopyalandı",
    },
    profile: {
      eyebrow: "ÜYE PROFİLİ VE SONUÇ BELGESİ",
      title: "Katılımcı Profili ve PDF Sonuç Belgesi",
      text: "Yönetici tarafından puanın girildiğinde ve sertifikan onaylandığında sonuç belgeni buradan PDF olarak görüntüleyebilir ve indirebilirsin.",
      notLoggedInTitle: "Profilini ve Sonuç Belgeni Görüntüle",
      notLoggedInText:
        "Kayıt bilgilerini, yüklediğin projeyi, aldığın puanı ve PDF sonuç belgeni görmek için hesabına giriş yap.",
      loginButton: "Giriş Yap / Kayıt Ol",
      memberInfoTitle: "Katılımcı Bilgileri",
      nicknameLabel: "Takma Ad",
      emailLabel: "E-posta",
      aiBotLabel: "Kullanılan AI Botu",
      projectLabel: "Yüklenen Proje",
      noSubmissionYet: "Henüz .html proje yüklenmedi",
      scoreLabel: "Değerlendirme Puanı",
      scorePending: "Henüz puanlanmadı",
      adminNoteLabel: "Yönetici / Jüri Notu",
      adminNoteEmpty: "Henüz değerlendirme notu girilmedi",
      certificateStatusLabel: "Sertifika Durumu",
      certificateGranted: "Onaylandı — PDF Hazır",
      certificatePending: "Yönetici onayı bekleniyor",
      pdfPreviewTitle: "Yarışma Sonuç Belgesi Önizlemesi",
      pdfViewButton: "PDF Olarak Görüntüle",
      pdfDownloadButton: "PDF İndir",
      refreshButton: "Durumu Yenile",
      pdfLockedNotice:
        "PDF sonuç belgesi, yönetici tarafından puanın (0-100) girilip sertifikan onaylandığında aktif olacaktır.",
      certHeader: "SENİN YAPAY ZEKAN, SENİN KODUN",
      certTitle: "YARIŞMA SONUÇ BELGESİ",
      certSubtitle: "Yapay Zeka Satranç Bulmaca Sitesi Yarışması",
      certBody:
        "Bu belge, aşağıda bilgileri yer alan katılımcının yalnızca yapay zekaya prompt yazarak hiç insan kodu müdahalesi olmadan ürettiği proje ile yarışmayı tamamladığını ve değerlendirme sonucunu gösterir.",
      certScoreLabel: "ALINAN PUAN",
      certAiBotLabel: "KULLANILAN AI BOTU",
      certNoteLabel: "JÜRİ NOTU",
      certOrganizer: "Düzenleyen: Bireysel Yarışma Organizasyonu",
      certDateLabel: "Tarih",
      certCodeLabel: "DOĞRULAMA KODU",
      copyCode: "Doğrulama Kodunu Kopyala",
      copied: "Kod Kopyalandı",
      goToSubmit: "Proje Yükleme Alanına Git",
    },
    submission: {
      eyebrow: "PROJE TESLİM ALANI",
      title: "Yapay Zekanın Ürettiği .html Dosyasını Yükle",
      text: "Tüm veriler doğrudan Supabase veritabanına kaydedilir. Son teslim tarihi 22 Ocak 2027, 23:59'dur.",
      expiredTitle: "Süre Doldu",
      expiredText:
        "Yarışma son teslim tarihi (22 Ocak 2027, 23:59) geçtiği için yeni .html proje yükleme alanı kapatılmıştır.",
      needAuthTitle: "Proje Yüklemek İçin Giriş Yap",
      needAuthText:
        "Proje göndermek için yarışmaya kayıtlı olman gerekir. Maksimum kontenjan 50 kişi ile sınırlıdır.",
      authButton: "Kayıt Ol / Giriş Yap",
      welcomePrefix: "Hoş geldin,",
      welcomeSuffix: "Yüklediğin proje Supabase'e kaydedilecek ve yönetici tarafından incelenecektir.",
      projectTitleLabel: "Proje Adı",
      projectTitlePlaceholder: "Örn: AI Grandmaster Bulmacaları",
      aiBotLabel: "Kullandığın Yapay Zeka Botu",
      descriptionLabel: "Kullanılan Prompt / Proje Özeti",
      descriptionPlaceholder:
        "Hangi AI botunu kullandığını, nasıl bir prompt stratejisi izlediğini ve sitedeki bulmaca özelliklerini kısaca yaz.",
      currentSubmission: "Mevcut kayıtlı gönderim:",
      submitButton: "Projeyi Yükle",
      updateButton: "Gönderimi Güncelle",
      savingButton: "Kaydediliyor...",
      viewProfileButton: "Profile & Belgeye Git",
      dropTitle: ".html dosyasını buraya bırak veya seç",
      dropHint: "Yalnızca tek parça .html dosyası (Maks. 750 KB). Sıfır manuel kod kuralını unutma.",
      chooseFile: "Dosya Seç",
      removeFile: "Kaldır",
      fileVerified: "HTML doğrulandı",
      previewFile: "Yüklenen dosyayı önizle",
      savedFile: "Supabase'deki dosya:",
      selfCheckTitle: "Otomatik Ön Kontrol",
      selfCheckLocalStorageOk: "localStorage kullanımı tespit edildi",
      selfCheckLocalStorageWarn: "localStorage kullanımı bulunamadı (kurallar gereği zorunludur)",
      selfCheckScriptOk: "<script> (JavaScript) kodu mevcut",
      selfCheckScriptWarn: "<script> etiketi bulunamadı (etkileşimli bulmacalar için JS gerekir)",
      selfCheckStyleOk: "<style> (CSS) tasarımı mevcut",
      selfCheckStyleWarn: "<style> etiketi bulunamadı (Styling puanını etkileyebilir)",
      noticeCreated: "Projen Supabase'e kaydedildi! Yönetici puanlama ve sertifika onayı bekleniyor.",
      noticeUpdated: "Gönderimin Supabase üzerinde güncellendi.",
    },
    faq: {
      eyebrow: "SIKÇA SORULAN SORULAR",
      title: "Yarışma Hakkında Merak Edilenler",
      text: "Konsept, kurallar, kontenjan ve değerlendirme süreciyle ilgili temel yanıtlar.",
      items: [
        {
          question: "Kodun içine hiç dokunmadan nasıl site yapacağım?",
          answer:
            "Seçtiğin yapay zeka botuna (ChatGPT, Claude, Gemini vb.) tek bir HTML dosyası içinde CSS ve JavaScript barındıran, en az 10 satranç bulmacalı ve localStorage destekli bir site üretmesini söyleyen detaylı promptlar yazmalısın. Çıktıyı olduğu gibi .html olarak kaydedip yüklemelisin.",
        },
        {
          question: "Neden maksimum 50 puan sınırı var?",
          answer:
            "Yarışmada temel işlevselliğin yanında görsel tasarım (Styling) ve bulmacaların gerçek satranç kurallarına (taş hareketleri, şah/mat geçerliliği) uygunluğu da kritiktir. Bu iki alan yeterli görülmezse proje en fazla 50/100 puan alabilir.",
        },
        {
          question: "Maddi ödül veya sponsor var mı?",
          answer:
            "Hayır. Yarışma herhangi bir kurum, şirket veya sponsor olmadan tamamen bireysel olarak düzenlenmektedir. Maddi ödül yoktur; değerlendirilen ve onaylanan katılımcılara dijital PDF sonuç belgesi verilir.",
        },
        {
          question: "Kontenjan dolunca ne olur?",
          answer:
            "Yarışma maksimum 50 katılımcı ile sınırlıdır. Supabase üzerindeki katılımcı sayısı 50'ye ulaştığında yeni kayıt formu otomatik olarak kilitlenir.",
        },
        {
          question: "Son teslim tarihi ne zaman?",
          answer:
            "Son teslim tarihi 22 Ocak 2027, saat 23:59'dur. Bu tarihten sonra proje yükleme alanı otomatik olarak kapanır ve 'Süre Doldu' uyarısı gösterilir.",
        },
      ],
    },
    footer: {
      brand: "Senin Yapay Zekan, Senin Kodun",
      description:
        "Tamamen bireysel olarak düzenlenen, hiç insan müdahalesi olmadan yapay zekanın tek başına kod üretme gücünü ölçen satranç bulmaca sitesi yarışması. Herhangi bir kurum veya sponsor bağlılığı yoktur.",
      contactTitle: "İletişim",
      socialsTitle: "Sosyal & Topluluk Bağlantıları",
      location: "Çevrimiçi · Bireysel Organizasyon",
      copyright: "© 2026–2027 Senin Yapay Zekan, Senin Kodun.",
    },
    auth: {
      registerTitle: "Yarışmaya Kayıt Ol",
      loginTitle: "Hesabına Giriş Yap",
      registerSubtitle: "Kontenjan 50 kişi ile sınırlıdır. Bilgilerin doğrudan Supabase'e kaydedilir.",
      loginSubtitle: "Kayıt olurken kullandığın e-posta ve şifre ile giriş yap.",
      quotaFullTitle: "Kontenjan Dolu (50/50)",
      quotaFullText:
        "Maksimum 50 katılımcı sınırına ulaşıldığı için yeni kayıt alımı kapatılmıştır. Mevcut hesabın varsa giriş yapabilirsin.",
      nicknameLabel: "Takma Ad",
      nicknameHint: "2–24 karakter. PDF sonuç belgesinde bu isim yer alır.",
      nicknamePlaceholder: "örnek: satranc-ustasi",
      emailLabel: "E-posta Adresi",
      emailPlaceholder: "ornek@posta.com",
      aiBotLabel: "Kullanacağın AI Botu",
      aiBotHint: "Sonuç belgende hangi yapay zeka botunu kullandığın yazacaktır.",
      passwordLabel: "Şifre",
      passwordHint: "En az 6 karakter. SHA-256 özeti ile saklanır.",
      showPassword: "Şifreyi göster",
      hidePassword: "Şifreyi gizle",
      submitRegister: "Kayıt Ol ve Devam Et",
      submitLogin: "Giriş Yap",
      submitting: "İşleniyor...",
      hasAccount: "Zaten hesabın var mı?",
      noAccount: "Henüz kayıt olmadın mı?",
      switchToLogin: "Giriş Yap",
      switchToRegister: "Kayıt Ol",
    },
    admin: {
      buttonLabel: "Yönetici",
      loginTitle: "Yönetici Girişi",
      loginSubtitle: "Katılımcıları yönetmek, .html dosyalarını incelemek, puanlamak ve sertifika vermek için yönetici şifresini gir.",
      passwordLabel: "Yönetici Şifresi",
      passwordPlaceholder: "Yönetici şifresini girin",
      loginSubmit: "Panele Gir",
      wrongPassword: "Yönetici şifresi hatalı.",
      panelTitle: "Yönetici Kontrol Paneli",
      panelSubtitle: "Tüm kayıtlı katılımcılar, canlı HTML önizlemeleri, kaynak kodlar, puanlama ve sertifika onayı.",
      logout: "Yönetici Çıkışı",
      refresh: "Verileri Yenile",
      totalParticipants: "Katılımcı",
      totalSubmissions: "Gönderim",
      certifiedCount: "Sertifikalı",
      participantsListTitle: "Kayıtlı Katılımcılar",
      noParticipants: "Henüz kayıtlı katılımcı yok.",
      statusSubmitted: "Yüklendi",
      statusNotSubmitted: "Yükleme Yok",
      botBadge: "AI:",
      scoreBadge: "Puan:",
      certBadgeGranted: "Sertifika Verildi",
      certBadgePending: "Onaysız",
      selectPrompt: "İncelemek ve puanlamak için soldan bir katılımcı seçin.",
      noSubmissionForUser: "Bu katılımcı henüz bir .html dosyası yüklemedi.",
      tabPreview: "Canlı Önizleme (iframe)",
      tabSource: "Kaynak Kod (.html)",
      copySource: "Kodu Kopyala",
      copiedSource: "Kopyalandı",
      scoreInputLabel: "Puan (0–100)",
      adminNoteInputLabel: "Değerlendirme Notu (İsteğe bağlı)",
      adminNotePlaceholder: "Örn: Satranç kuralları eksiksiz, tasarım sade olduğu için 85 puan.",
      saveScore: "Puan & Notu Kaydet",
      savingScore: "Kaydediliyor...",
      scoreSaved: "Puan kaydedildi.",
      scoreRangeError: "Puan 0 ile 100 arasında bir tam sayı olmalıdır.",
      grantCertificate: "Sertifika Ver",
      revokeCertificate: "Sertifikayı Geri Al",
      certificateGrantedMsg: "Sertifika onaylandı (certificate_granted = true).",
      certificateRevokedMsg: "Sertifika onayı kaldırıldı.",
      deleteParticipant: "Yarışmacıyı Sil",
      deletingParticipant: "Siliniyor...",
      confirmDeleteParticipant: (nickname) =>
        `"${nickname}" adlı yarışmacıyı ve varsa yüklediği projeyi kalıcı olarak silmek istediğine emin misin?`,
      participantDeletedMsg: "Yarışmacı ve projesi silindi.",
      submittedAtLabel: "Teslim:",
      fileLabel: "Dosya:",
      close: "Kapat",
    },
    errors: {
      supabaseNotConfigured:
        "Supabase bağlantısı yapılandırılmamış. Lütfen .env dosyasına VITE_SUPABASE_URL ve VITE_SUPABASE_PUBLISHABLE_KEY ekleyin.",
      quotaFull: "Maksimum 50 kişilik yarışma kontenjanı dolmuştur. Yeni kayıt yapılamaz.",
      nicknameLength: "Takma ad 2 ile 24 karakter arasında olmalıdır.",
      nicknameFormat:
        "Takma ad harf veya rakamla başlamalı. Yalnızca harf, rakam, boşluk, nokta, alt çizgi ve tire kullanılabilir.",
      emailInvalid: "Geçerli bir e-posta adresi gir.",
      passwordLength: "Şifre en az 6 karakter olmalıdır.",
      nicknameTaken: "Bu takma ad zaten kayıtlı. Başka bir takma ad seç.",
      emailTaken: "Bu e-posta adresiyle açılmış bir hesap zaten var.",
      loginFailed: "E-posta veya şifre eşleşmedi.",
      cryptoUnavailable: "Şifre bu tarayıcıda işlenemedi. HTTPS veya localhost üzerinden açın.",
      projectTitleLength: "Proje adı 3 ile 80 karakter arasında olmalıdır.",
      descriptionLength: "Açıklama 20 ile 600 karakter arasında olmalıdır.",
      fileExtension: "Yalnızca .html uzantılı dosyalar kabul edilir.",
      fileEmpty: "Seçilen dosya boş görünüyor.",
      fileTooLarge: "Dosya 750 KB sınırını aşıyor.",
      fileNotText: "Dosya metin tabanlı bir HTML belgesi değil.",
      fileNotHtml: "İçerik geçerli bir HTML sayfası taşımıyor.",
      fileReadFailed: "Dosya okunamadı. Lütfen yeniden dene.",
      selectFilePrompt: "Çalışabilir bir .html dosyası seç.",
      deadlinePassed: "Son teslim tarihi (22 Ocak 2027) geçtiği için yükleme yapılamaz.",
      genericError: "Beklenmeyen bir hata oluştu. Lütfen tekrar dene.",
    },
    modal: {
      closeAria: "Pencereyi kapat",
    },
    forum: {
      eyebrow: "TOPLULUK FORUMU",
      title: "Yarışma Forumu & Tartışma Alanı",
      subtitle:
        "Fikirlerini paylaş, styling/CSS ipuçlarını tartış, AI prompt stratejilerini incele ve diğer yarışmacılarla yardımlaş.",
      backToHome: "Yarışma Ana Sayfasına Dön",
      newPostButton: "Yeni Konu Aç",
      refreshButton: "Yenile",
      needAuthTitle: "Konu Açmak veya Yanıt Yazmak İçin Giriş Yap",
      needAuthText:
        "Forumda paylaşım yapmak ve diğer yarışmacıların konularına yanıt yazmak için yarışma hesabınla giriş yapmalısın.",
      authButton: "Giriş Yap / Kayıt Ol",
      filterTopicLabel: "Konu",
      filterLangLabel: "Dil",
      allTopics: "Tümü",
      allLangs: "Tüm Diller",
      topics: {
        fikir: "Fikir",
        styling: "Styling",
        ai: "AI",
        satranc: "Satranç Kuralları",
        hata: "Hata & Yardım",
        vitrin: "Proje Paylaşımı",
        diger: "Diğer",
      },
      createTitle: "Yeni Forum Gönderisi Oluştur",
      postLangLabel: "Gönderi Dili",
      postLangTr: "Türkçe (TR)",
      postLangEn: "English (EN)",
      topicLabel: "Konu Kategorisi",
      titleLabel: "Başlık",
      titlePlaceholder: "Örn: Satranç tahtası için responsive CSS prompt önerisi",
      contentLabel: "İçerik",
      contentPlaceholder: "Düşüncelerini, kullandığın prompt tekniğini veya sorunu detaylıca yaz...",
      submitPost: "Gönderiyi Yayınla",
      submittingPost: "Yayınlanıyor...",
      cancelPost: "İptal",
      titleError: "Başlık 3 ile 120 karakter arasında olmalıdır.",
      contentError: "İçerik en az 10 karakter olmalıdır.",
      emptyPosts: "Bu filtreye uygun forum gönderisi bulunamadı. İlk konuyu sen aç!",
      repliesCount: (n) => `${n} yanıt`,
      replyPlaceholder: "Yanıtını buraya yaz...",
      sendReply: "Yanıtla",
      sendingReply: "Gönderiliyor...",
      noRepliesYet: "Henüz yanıt yok. İlk yanıtı sen yaz.",
      deletePost: "Sil",
      confirmDeletePost: "Bu forum gönderisini silmek istediğine emin misin?",
    },
  },
  en: {
    meta: {
      title: "Your AI, Your Code — AI-Only Chess Puzzle Website Competition",
      description:
        "An online competition measuring what AI can build completely on its own: generate a single-file .html chess puzzle site using prompts only, with zero human code edits.",
    },
    nav: {
      brandTop: "Your AI",
      brandBottom: "Your Code",
      links: [
        { href: "#konu", label: "Concept & Topic" },
        { href: "#kurallar", label: "Rules & Scoring" },
        { href: "#siralama", label: "Leaderboard" },
        { href: "#profil", label: "Profile & PDF" },
        { href: "#sss", label: "FAQ" },
      ],
      home: "Home",
      forum: "Forum",
      admin: "Admin",
      profile: "Profile & Certificate",
      submitProject: "Submit Project",
      logout: "Log Out",
      authButton: "Register / Log In",
      openMenu: "Open menu",
      closeMenu: "Close menu",
    },
    hero: {
      badge: "Individual Online Competition · Max 50 Participants · 0 Human Code",
      titleLine1: "Write Only Prompts,",
      titleLine2: "Let AI Write the Code!",
      subtitle:
        "Prompt any AI bot of your choice (ChatGPT, Claude, Gemini, etc.) to generate a single-file .html chess puzzle website with zero human coding or manual edits. The goal is to measure what AI can achieve entirely on its own.",
      ctaJoined: "Submit Project",
      ctaJoin: "Join Now",
      ctaQuotaFull: "Quota Full (50/50)",
      ctaTopic: "View Rules",
      deadlinePrefix: "Deadline:",
      deadlineDateText: "January 22, 2027, 23:59",
      deadlineExpired: "Deadline Expired — Project submissions are closed.",
      countdownAria: "Time remaining until deadline",
      units: {
        days: "Days",
        hours: "Hours",
        minutes: "Minutes",
        seconds: "Seconds",
      },
      stats: {
        quotaLabel: "Remaining Quota",
        quotaFormat: (remaining, max) => `${remaining}/${max}`,
        quotaFullBadge: "Full",
        participantsLabel: "Registered",
        submissionsLabel: "Submissions",
        prizeLabel: "Organizer & Award",
        prizeValue: "Individual · Digital PDF",
      },
    },
    topic: {
      eyebrow: "COMPETITION CONCEPT & TOPIC",
      title: "Chess Puzzle Website Built Entirely by AI",
      text: "This competition is organized entirely individually without any institution, company, or sponsor. There is no monetary prize; participation and results are recognized with a digital PDF certificate.",
      cards: [
        {
          id: "zero-human",
          title: "Zero Human Intervention",
          description:
            "Participants only write prompts to their chosen AI bot (ChatGPT, Claude, Gemini, etc.) and upload the resulting single .html file without adding or editing a single line of code manually.",
        },
        {
          id: "chess-puzzles",
          title: "Single Topic: Chess Puzzle Site",
          description:
            "The submitted single-file webpage must be a fully working chess puzzle platform. Piece movement, move validation, and puzzle flow must run cleanly in the browser.",
        },
        {
          id: "rating-storage",
          title: "Rating System & localStorage",
          description:
            "There must be a dynamic Rating system that increases or decreases based on solved/failed puzzles, and user progress plus rating must be persisted using localStorage.",
        },
        {
          id: "individual-cert",
          title: "Individual Organizer & PDF Certificate",
          description:
            "There is no corporate affiliation or cash prize. Once scored and approved, participants can view and download their official PDF result certificate from their profile.",
        },
      ],
    },
    rules: {
      eyebrow: "RULES & SCORING RUBRIC",
      title: "Mandatory Requirements & Evaluation",
      text: "Your submitted .html file must meet all mandatory requirements below. Missing criteria directly affect your score.",
      criteria: [
        {
          title: "Prompt-Only Generation (0 Manual Code)",
          detail:
            "All HTML, CSS, and JavaScript must be generated solely by an AI bot via prompts, with zero human code edits.",
        },
        {
          title: "At Least 10 Chess Puzzles",
          detail:
            "The website must include at least 10 playable and solvable chess puzzles.",
        },
        {
          title: "Puzzle Name & Difficulty Level",
          detail:
            "Each puzzle must clearly display its name (e.g. 'Knight Fork') and difficulty level (e.g. Easy, Medium, Hard, or ELO).",
        },
        {
          title: "Dynamic Rating System",
          detail:
            "A Rating system that increases when puzzles are solved and decreases on mistakes/failures must be implemented.",
        },
        {
          title: "Mandatory localStorage Persistence",
          detail:
            "Using browser localStorage to save user progress and rating score is strictly required.",
        },
      ],
      scoringWarningTitle: "Critical Scoring Cap (Maximum 50/100 Points)",
      scoringWarningText:
        "If the visual design (Styling) and the adherence of puzzles to real chess rules (legal moves, check/checkmate rules, etc.) are deemed insufficient, the project can score a maximum of 50 out of 100 points.",
      formatTitle: "Submission Format: Single .html File",
      formatBody:
        "Upload the AI-generated output as a single self-contained .html file requiring no external build step or server. All CSS and JavaScript must live inside the same file.",
      formatLimit: "Maximum file size is 750 KB. Empty or invalid files are rejected.",
      codeSnippetTitle: "<!DOCTYPE html>\n<html lang=\"en\">\n  <head>\n    <meta charset=\"utf-8\" />\n    <title>AI Chess Puzzles</title>\n    <style>/* AI-generated CSS */</style>\n  </head>\n  <body>\n    <!-- 10+ puzzles, Rating & localStorage -->\n    <script>/* AI-generated JS */</script>\n  </body>\n</html>",
    },
    timeline: {
      eyebrow: "TIMELINE",
      title: "Registration & Submission until January 22, 2027",
      text: "Limited to 50 participants. Project uploads close automatically once the deadline passes.",
      steps: [
        {
          id: "register",
          phase: "Phase 1",
          title: "Registration & Quota",
          date: "Open (Max 50 Spots)",
          description:
            "Register with your nickname, email, and the AI bot you plan to prompt.",
        },
        {
          id: "prompting",
          phase: "Phase 2",
          title: "Prompt-Only Creation",
          date: "Until January 22, 2027",
          description:
            "Prompt your AI bot to generate a single-file .html chess puzzle site with at least 10 puzzles.",
        },
        {
          id: "deadline",
          phase: "Phase 3",
          title: "Submission Deadline",
          date: "January 22, 2027, 23:59",
          description:
            "After this date and time, the .html upload area locks automatically.",
        },
        {
          id: "evaluation",
          phase: "Phase 4",
          title: "Scoring & PDF Certificate",
          date: "Post-Review",
          description:
            "Once the admin enters your 0–100 score and grants your certificate, your PDF result document unlocks in your profile.",
        },
      ],
    },
    leaderboard: {
      eyebrow: "LIVE LEADERBOARD & CODE SHOWCASE",
      title: "Competition Rankings & Code Inspector",
      text: "Everyone can view all submitted chess puzzle sites, scores, and inspect both the live running page and the AI-generated HTML source code.",
      refresh: "Refresh Rankings",
      empty: "No projects have been submitted yet.",
      rankCol: "Rank",
      participantCol: "Participant",
      projectCol: "Project",
      botCol: "AI Bot",
      scoreCol: "Score",
      actionsCol: "Inspect",
      pendingScore: "Pending",
      certifiedBadge: "Certified",
      inspectButton: "Inspect Code & Site",
      modalTitle: "Project Source & Live Preview",
      tabPreview: "Live Preview (iframe)",
      tabSource: "Source Code (.html)",
      copySource: "Copy Source",
      copiedSource: "Copied",
    },
    profile: {
      eyebrow: "MEMBER PROFILE & RESULT DOCUMENT",
      title: "Participant Profile & PDF Result Certificate",
      text: "Once your score is entered and your certificate is approved by the admin, you can preview and download your official PDF result certificate here.",
      notLoggedInTitle: "View Your Profile & Result Certificate",
      notLoggedInText:
        "Log in to see your registration details, submitted .html project, evaluation score, and PDF result certificate.",
      loginButton: "Log In / Register",
      memberInfoTitle: "Participant Details",
      nicknameLabel: "Nickname",
      emailLabel: "Email",
      aiBotLabel: "AI Bot Used",
      projectLabel: "Submitted Project",
      noSubmissionYet: "No .html file submitted yet",
      scoreLabel: "Evaluation Score",
      scorePending: "Not scored yet",
      adminNoteLabel: "Admin / Judge Note",
      adminNoteEmpty: "No evaluation note yet",
      certificateStatusLabel: "Certificate Status",
      certificateGranted: "Approved — PDF Ready",
      certificatePending: "Awaiting admin approval",
      pdfPreviewTitle: "Competition Result Certificate Preview",
      pdfViewButton: "View as PDF",
      pdfDownloadButton: "Download PDF",
      refreshButton: "Refresh Status",
      pdfLockedNotice:
        "Your PDF result certificate becomes available once the admin enters your score (0–100) and grants your certificate.",
      certHeader: "YOUR AI, YOUR CODE",
      certTitle: "COMPETITION RESULT CERTIFICATE",
      certSubtitle: "AI-Only Chess Puzzle Website Competition",
      certBody:
        "This certificate confirms that the participant below completed the competition by generating a single-file project solely through AI prompts with zero manual human code, and records their official evaluation score.",
      certScoreLabel: "FINAL SCORE",
      certAiBotLabel: "AI BOT USED",
      certNoteLabel: "JUDGE NOTE",
      certOrganizer: "Organizer: Individual Competition Host",
      certDateLabel: "Date",
      certCodeLabel: "VERIFICATION CODE",
      copyCode: "Copy Verification Code",
      copied: "Code Copied",
      goToSubmit: "Go to Project Submission",
    },
    submission: {
      eyebrow: "PROJECT SUBMISSION",
      title: "Upload Your AI-Generated .html File",
      text: "All submissions are stored directly in Supabase. Deadline: January 22, 2027, 23:59.",
      expiredTitle: "Deadline Expired",
      expiredText:
        "The submission deadline (January 22, 2027, 23:59) has passed. New .html uploads are closed.",
      needAuthTitle: "Log In to Submit Your Project",
      needAuthText:
        "You need a registered account to submit your .html file. Maximum capacity is 50 participants.",
      authButton: "Register / Log In",
      welcomePrefix: "Welcome,",
      welcomeSuffix: "Your submission will be saved to Supabase for admin review and scoring.",
      projectTitleLabel: "Project Title",
      projectTitlePlaceholder: "e.g. AI Grandmaster Puzzles",
      aiBotLabel: "AI Bot Used",
      descriptionLabel: "Prompt Strategy / Short Description",
      descriptionPlaceholder:
        "Briefly describe which AI bot you used, your prompting approach, and the chess puzzle features.",
      currentSubmission: "Current saved submission:",
      submitButton: "Submit Project",
      updateButton: "Update Submission",
      savingButton: "Saving...",
      viewProfileButton: "Go to Profile & Certificate",
      dropTitle: "Drop your .html file here or browse",
      dropHint: "Single .html file only (Max 750 KB). Remember: zero manual code edits.",
      chooseFile: "Choose File",
      removeFile: "Remove",
      fileVerified: "HTML verified",
      previewFile: "Preview uploaded file",
      savedFile: "File in Supabase:",
      selfCheckTitle: "Automatic Self-Check",
      selfCheckLocalStorageOk: "localStorage usage detected",
      selfCheckLocalStorageWarn: "No localStorage usage found (mandatory per rules)",
      selfCheckScriptOk: "<script> (JavaScript) code detected",
      selfCheckScriptWarn: "No <script> tag found (JS is required for interactive puzzles)",
      selfCheckStyleOk: "<style> (CSS) styling detected",
      selfCheckStyleWarn: "No <style> tag found (may affect Styling score)",
      noticeCreated: "Project saved to Supabase! Awaiting admin scoring and certificate approval.",
      noticeUpdated: "Your submission has been updated in Supabase.",
    },
    faq: {
      eyebrow: "FAQ",
      title: "Frequently Asked Questions",
      text: "Key details about the AI-only concept, chess puzzle rules, 50-person quota, and PDF certificates.",
      items: [
        {
          question: "How do I build the site without touching any code?",
          answer:
            "Write prompts for your chosen AI bot (ChatGPT, Claude, Gemini, etc.) instructing it to output a single self-contained .html file with CSS, JavaScript, at least 10 chess puzzles, a rating system, and localStorage persistence. Save the raw output as .html and upload it directly.",
        },
        {
          question: "Why is there a 50-point maximum cap?",
          answer:
            "Besides basic functionality, visual styling and adherence to real chess rules (legal moves, check/checkmate logic) are essential. If either is insufficient, the maximum possible score is capped at 50 out of 100.",
        },
        {
          question: "Is there any monetary prize or sponsor?",
          answer:
            "No. This competition is hosted completely individually with no company, institution, or sponsor involvement. There is no cash prize; evaluated and approved participants receive a digital PDF result certificate.",
        },
        {
          question: "What happens when 50 participants register?",
          answer:
            "The competition has a strict 50-participant cap. Once Supabase reaches 50 registered participants, the registration form automatically locks.",
        },
        {
          question: "When is the submission deadline?",
          answer:
            "The deadline is January 22, 2027, at 23:59 (UTC+3). After that time, the .html upload area automatically closes and displays a 'Deadline Expired' notice.",
        },
      ],
    },
    footer: {
      brand: "Your AI, Your Code",
      description:
        "An individually organized online competition measuring what AI can build completely on its own with zero human code edits. No institutional or corporate affiliation.",
      contactTitle: "Contact",
      socialsTitle: "Social & Community Links",
      location: "Online · Individual Organizer",
      copyright: "© 2026–2027 Your AI, Your Code.",
    },
    auth: {
      registerTitle: "Register for Competition",
      loginTitle: "Log In to Your Account",
      registerSubtitle: "Limited to 50 participants. Your data is stored directly in Supabase.",
      loginSubtitle: "Sign in with the email and password you used during registration.",
      quotaFullTitle: "Quota Full (50/50)",
      quotaFullText:
        "The maximum limit of 50 participants has been reached. New registrations are closed, though existing participants can still log in.",
      nicknameLabel: "Nickname",
      nicknameHint: "2–24 characters. Displayed on your PDF result certificate.",
      nicknamePlaceholder: "e.g. chess-prompt-pro",
      emailLabel: "Email Address",
      emailPlaceholder: "you@example.com",
      aiBotLabel: "AI Bot You Will Use",
      aiBotHint: "This AI bot name will appear on your result certificate.",
      passwordLabel: "Password",
      passwordHint: "At least 6 characters. Stored as a SHA-256 hash.",
      showPassword: "Show password",
      hidePassword: "Hide password",
      submitRegister: "Register & Continue",
      submitLogin: "Log In",
      submitting: "Processing...",
      hasAccount: "Already have an account?",
      noAccount: "New here?",
      switchToLogin: "Log In",
      switchToRegister: "Register",
    },
    admin: {
      buttonLabel: "Admin",
      loginTitle: "Admin Login",
      loginSubtitle: "Enter the admin password to inspect participants, run .html submissions, assign scores, and grant certificates.",
      passwordLabel: "Admin Password",
      passwordPlaceholder: "Enter admin password",
      loginSubmit: "Enter Panel",
      wrongPassword: "Incorrect admin password.",
      panelTitle: "Admin Control Panel",
      panelSubtitle: "Inspect registered participants, view HTML source & live iframe previews, score 0–100, and grant certificates.",
      logout: "Admin Logout",
      refresh: "Refresh Data",
      totalParticipants: "Participants",
      totalSubmissions: "Submissions",
      certifiedCount: "Certified",
      participantsListTitle: "Registered Participants",
      noParticipants: "No registered participants yet.",
      statusSubmitted: "Submitted",
      statusNotSubmitted: "No File",
      botBadge: "AI:",
      scoreBadge: "Score:",
      certBadgeGranted: "Certified",
      certBadgePending: "Pending",
      selectPrompt: "Select a participant from the list to inspect and evaluate.",
      noSubmissionForUser: "This participant has not uploaded an .html file yet.",
      tabPreview: "Live Preview (iframe)",
      tabSource: "Source Code (.html)",
      copySource: "Copy Source",
      copiedSource: "Copied",
      scoreInputLabel: "Score (0–100)",
      adminNoteInputLabel: "Evaluation Note (Optional)",
      adminNotePlaceholder: "e.g. Legal chess rules work well; clean UI.",
      saveScore: "Save Score & Note",
      savingScore: "Saving...",
      scoreSaved: "Score saved.",
      scoreRangeError: "Score must be an integer between 0 and 100.",
      grantCertificate: "Grant Certificate",
      revokeCertificate: "Revoke Certificate",
      certificateGrantedMsg: "Certificate granted (certificate_granted = true).",
      certificateRevokedMsg: "Certificate revoked.",
      deleteParticipant: "Delete Participant",
      deletingParticipant: "Deleting...",
      confirmDeleteParticipant: (nickname) =>
        `Are you sure you want to permanently delete participant "${nickname}" and their submission?`,
      participantDeletedMsg: "Participant and submission deleted.",
      submittedAtLabel: "Submitted:",
      fileLabel: "File:",
      close: "Close",
    },
    errors: {
      supabaseNotConfigured:
        "Supabase is not configured. Please add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to your .env file.",
      quotaFull: "The maximum quota of 50 participants has been reached. Registration is closed.",
      nicknameLength: "Nickname must be between 2 and 24 characters.",
      nicknameFormat:
        "Nickname must start with a letter or digit. Only letters, digits, spaces, dots, underscores, and hyphens are allowed.",
      emailInvalid: "Please enter a valid email address.",
      passwordLength: "Password must be at least 6 characters.",
      nicknameTaken: "This nickname is already taken. Please choose another.",
      emailTaken: "An account with this email already exists.",
      loginFailed: "Email or password did not match.",
      cryptoUnavailable: "Could not hash password in this browser. Open via HTTPS or localhost.",
      projectTitleLength: "Project title must be between 3 and 80 characters.",
      descriptionLength: "Description must be between 20 and 600 characters.",
      fileExtension: "Only .html files are accepted.",
      fileEmpty: "The selected file appears to be empty.",
      fileTooLarge: "File exceeds the 750 KB limit.",
      fileNotText: "File is not a text-based HTML document.",
      fileNotHtml: "Content does not appear to be a valid HTML page.",
      fileReadFailed: "Could not read the file. Please try again.",
      selectFilePrompt: "Please select a working .html file.",
      deadlinePassed: "The deadline (January 22, 2027) has passed. Submissions are closed.",
      genericError: "An unexpected error occurred. Please try again.",
    },
    modal: {
      closeAria: "Close modal",
    },
    forum: {
      eyebrow: "COMMUNITY FORUM",
      title: "Competition Forum & Discussion Board",
      subtitle:
        "Share ideas, discuss CSS/styling tips, compare AI prompt strategies, and collaborate with other participants.",
      backToHome: "Back to Competition Home",
      newPostButton: "New Post",
      refreshButton: "Refresh",
      needAuthTitle: "Log In to Post or Reply",
      needAuthText:
        "Sign in with your competition account to create new topics and reply to other participants.",
      authButton: "Log In / Register",
      filterTopicLabel: "Topic",
      filterLangLabel: "Language",
      allTopics: "All",
      allLangs: "All Languages",
      topics: {
        fikir: "Idea",
        styling: "Styling",
        ai: "AI",
        satranc: "Chess Rules",
        hata: "Bug & Help",
        vitrin: "Showcase",
        diger: "Other",
      },
      createTitle: "Create New Forum Post",
      postLangLabel: "Post Language",
      postLangTr: "Türkçe (TR)",
      postLangEn: "English (EN)",
      topicLabel: "Topic Category",
      titleLabel: "Title",
      titlePlaceholder: "e.g. Responsive CSS prompt tip for chessboard layout",
      contentLabel: "Content",
      contentPlaceholder: "Write your idea, prompt technique, or question in detail...",
      submitPost: "Publish Post",
      submittingPost: "Publishing...",
      cancelPost: "Cancel",
      titleError: "Title must be between 3 and 120 characters.",
      contentError: "Content must be at least 10 characters.",
      emptyPosts: "No forum posts match this filter. Be the first to start a topic!",
      repliesCount: (n) => `${n} ${n === 1 ? "reply" : "replies"}`,
      replyPlaceholder: "Write your reply here...",
      sendReply: "Reply",
      sendingReply: "Sending...",
      noRepliesYet: "No replies yet. Be the first to reply.",
      deletePost: "Delete",
      confirmDeletePost: "Are you sure you want to delete this forum post?",
    },
  },
};
