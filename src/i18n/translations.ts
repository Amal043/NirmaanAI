export type Language = 'en' | 'hi';

export interface TranslationDict {
  nav: {
    features: string;
    howItWorks: string;
    forContractors: string;
    pricing: string;
    login: string;
    tryDemo: string;
  };
  hero: {
    badge: string;
    headlineLine1: string;
    headlineLine2: string;
    subheadline: string;
    inputPlaceholder: string;
    launchSite: string;
    pillDemo: string;
    pillTheft: string;
    pillLabor: string;
    demoNote: string;
    builtFor: string;
    capNaksha: string;
    capGps: string;
    capVoice: string;
    capCement: string;
    capOrders: string;
  };
  trust: Array<{
    value: string;
    label: string;
    detail: string;
  }>;
  capabilities: {
    badge: string;
    title: string;
    subtitle: string;
    modules: Array<{
      title: string;
      subtitle: string;
      badge: string;
      checklist: string[];
    }>;
  };
  howItWorks: {
    badge: string;
    title: string;
    subtitle: string;
    steps: Array<{
      number: string;
      title: string;
      description: string;
    }>;
  };
  pricing: {
    badge: string;
    title: string;
    subtitle: string;
    tabHomeowners: string;
    tabContractors: string;
    cta: string;
    homeownerPlans: Array<{
      id: string;
      name: string;
      price: string;
      period: string;
      description: string;
      badge?: string;
      features: string[];
    }>;
    contractorPlans: Array<{
      id: string;
      name: string;
      price: string;
      period: string;
      description: string;
      badge?: string;
      features: string[];
    }>;
  };
  footer: {
    tagline: string;
    workspace: string;
    privacy: string;
    terms: string;
    copyright: string;
    readyNote: string;
  };
  dashboard: {
    overview: string;
    blueprint: string;
    materials: string;
    labor: string;
    reports: string;
    oversight: string;
    alert: string;
    suiteTitle: string;
    suiteDesc: string;
    roleHomeowner: string;
    roleContractor: string;
    verifiedContractor: string;
    backHome: string;
    kpiCompletion: string;
    kpiAlerts: string;
    kpiCement: string;
    kpiLabor: string;
    bags: string;
    lowStock: string;
    healthyStock: string;
    workersToday: string;
    homeownerBadge: string;
    contractorBadge: string;
    homeownerHeading: string;
    contractorHeading: string;
    homeownerDesc: string;
    contractorDesc: string;
    btnInspectBlueprint: string;
    btnDailyReports: string;
    btnCrewKhata: string;
    btnLogChallan: string;
    btnVoiceDpr: string;
    noZonesYet: string;
    mappedZonesPrefix: string;
    visualLabel: string;
    theftLabel: string;
    noTheftLabel: string;
    theftBanner: string;
    inspectMaterials: string;
  };
  panels: {
    blueprint: {
      totalZones: string;
      mappedArea: string;
      siteCompletion: string;
      completed: string;
      inProgress: string;
      alerts: string;
      uploadMap: string;
      loadSample: string;
      aiDetect: string;
      aiDetecting: string;
      addZone: string;
      inspectMode: string;
      drawMode: string;
      inspectorTitle: string;
      noZoneSelected: string;
      captureProgress: string;
      watchTimelapse: string;
      deleteZone: string;
      roomName: string;
      areaLabel: string;
      stageLabel: string;
      completionLabel: string;
      statusLabel: string;
    };
    materials: {
      guardTitle: string;
      mismatchTitle: string;
      simulateTheft: string;
      resetUsage: string;
      ledgerTitle: string;
      ledgerSubtitle: string;
      logDelivery: string;
      logUsage: string;
      challanLogTitle: string;
      nearbyShopsBadge: string;
      nearbyShopsTitle: string;
      nearbyShopsSubtitle: string;
      setLocation: string;
      orderOnline: string;
      ordersTitle: string;
      verifyDeliveryBtn: string;
      verifiedBadge: string;
    };
    labor: {
      workersPresent: string;
      todayBurn: string;
      weeklyPayroll: string;
      netPayable: string;
      attendanceTitle: string;
      attendanceSubtitle: string;
      snapGroupPhoto: string;
      logAdvanceTitle: string;
      addAdvanceBtn: string;
      khataLedgerTitle: string;
    };
    reports: {
      studioTitle: string;
      studioSubtitle: string;
      recordBtn: string;
      stopBtn: string;
      sampleBtn: string;
      transcriptLabel: string;
      generateBtn: string;
      copyWhatsapp: string;
      copied: string;
      printPdf: string;
      archiveTitle: string;
    };
  };
}

export const TRANSLATIONS: Record<Language, TranslationDict> = {
  en: {
    nav: {
      features: 'Features',
      howItWorks: 'How It Works',
      forContractors: 'For Contractors',
      pricing: 'Pricing',
      login: 'Login',
      tryDemo: 'Try Live Demo',
    },
    hero: {
      badge: 'Built for Indian Construction • English & Hindi',
      headlineLine1: 'Track your site daily',
      headlineLine2: 'without ever visiting it.',
      subheadline:
        'Built for Indian homeowners, NRIs, and contractors using NirmaanAI for AI blueprint tracking, labor khata, and cement theft alerts.',
      inputPlaceholder: 'Drop your 2D Naksha or enter site name...',
      launchSite: 'Launch Live Site',
      pillDemo: '3BHK Villa Demo',
      pillTheft: 'Test Theft Alert',
      pillLabor: 'Labor Khata',
      demoNote: 'Interactive Demo Workspace • No Credit Card Required',
      builtFor: 'BUILT FOR INDIAN CONSTRUCTION',
      capNaksha: '2D Naksha AI',
      capGps: 'GPS-Locked Proof',
      capVoice: 'Hindi Voice DPR',
      capCement: 'Cement Guard',
      capOrders: 'Owner-Verified Orders',
    },
    trust: [
      {
        value: '2D AI',
        label: 'Blueprint Room Tracking',
        detail:
          'Upload any Naksha and track every room in Sq. Ft, Sq. m, Gaj, or Hectare.',
      },
      {
        value: '25%+',
        label: 'Leakage Threshold Guard',
        detail:
          'Automated challan-to-consumption alerts when cement usage spikes.',
      },
      {
        value: '100%',
        label: 'GPS-Locked Live Proof',
        detail:
          'Tamper-evident site photos with IST timestamp, SHA-256 hash & coordinates.',
      },
      {
        value: '15s',
        label: 'Hindi & English Voice DPR',
        detail:
          'Speak a short site update and generate a WhatsApp & PDF report instantly.',
      },
    ],
    capabilities: {
      badge: 'Core Capabilities',
      title: 'Four operating modules built for real Indian job sites.',
      subtitle:
        'Replace scattered WhatsApp photos, paper registers, and guesswork with one unified architectural system.',
      modules: [
        {
          title: 'Tap-and-Capture AI Blueprint',
          subtitle:
            'Visual room-by-room tracking anchored to your actual 2D Naksha.',
          badge: 'Visual Core',
          checklist: [
            'Upload 2D Naksha (JPG, PNG, WEBP) with AI auto-room detection',
            'Tap any room on the plan to log work progress',
            'Live photo check with automatic stage verification',
            'Green / Yellow / Red auto-coloring for instant clarity',
          ],
        },
        {
          title: 'Material & Cement Stock Guard',
          subtitle:
            'Stop silent pilferage and billing discrepancies before they compound.',
          badge: 'Theft Guard',
          checklist: [
            'Challan photo logging at site gate in seconds',
            'Daily cement bags & TMT steel bar ledger',
            'AI mismatch theft alerts when stock vs. work diverges',
            'Order from nearby verified shops with owner delivery check',
          ],
        },
        {
          title: 'Labor & Thekedar Management',
          subtitle:
            'Transparent daily attendance and zero-dispute contractor payouts.',
          badge: 'Workforce & Khata',
          checklist: [
            'Morning group-photo attendance with headcount check',
            'Automated daily wage (dihadi) payroll calculation',
            'Contractor advance khata & milestone deductions',
            'Role-wise muster roll across mistri & helpers',
          ],
        },
        {
          title: 'Zero-Typing Daily Reports',
          subtitle:
            'Built for site supervisors who prefer speaking over spreadsheets.',
          badge: 'Hindi & English AI',
          checklist: [
            '15-second Hindi or English voice note capture',
            'Auto-converted into structured Daily Progress Reports',
            'One-tap WhatsApp & PDF summary for owners & NRIs',
            'Searchable chronological site log for audits',
          ],
        },
      ],
    },
    howItWorks: {
      badge: 'How It Works',
      title: 'From 2D Naksha to daily verified proof in 3 steps.',
      subtitle:
        'Designed so a site supervisor needs zero training—and homeowners or NRIs get complete peace of mind.',
      steps: [
        {
          number: '01',
          title: 'Upload 2D Floor Plan (Naksha) & Mark Rooms',
          description:
            'Import your architect’s 2D drawing or photo. AI detects rooms and lets you measure in Sq. Ft, Sq. m, Gaj, or Hectare.',
        },
        {
          number: '02',
          title: 'Supervisor Taps Room & Captures Live GPS Photo + Voice Note',
          description:
            'On-site supervisor taps the room on their phone, snaps a live GPS-locked photo, and records a 15-second Hindi or English voice update.',
        },
        {
          number: '03',
          title: 'Owner Gets Color-Coded Blueprint & Verified Daily Report',
          description:
            'NirmaanAI updates room colors (Green/Amber/Red), reconciles cement & steel stock, and delivers a verified WhatsApp/PDF report.',
        },
      ],
    },
    pricing: {
      badge: 'Transparent Pricing',
      title: 'Plans tailored for every stakeholder on site.',
      subtitle:
        'Start with free interactive demo access. No credit card or live billing required.',
      tabHomeowners: 'For Homeowners & NRIs',
      tabContractors: 'For Contractors & Architects',
      cta: 'Activate Free Demo Access',
      homeownerPlans: [
        {
          id: 'homeowner-basic',
          name: 'Basic',
          price: '₹1,499',
          period: '/mo',
          description:
            'Ideal for single-home renovations or independent floor builds.',
          features: [
            '1 Active Construction Site',
            'Tap-and-Capture 2D Blueprint Tracking',
            'GPS-Locked Daily Photo Timeline',
            'WhatsApp & PDF Daily Progress Reports',
            'Up to 3 Family / Supervisor Logins',
          ],
        },
        {
          id: 'homeowner-pro',
          name: 'Pro AI Guard',
          price: '₹2,999',
          period: '/mo',
          description:
            'Complete protection for NRIs & homeowners building ground-up.',
          badge: 'Unlimited Site Users',
          features: [
            'Unlimited Site Users (Family, Architect, Supervisor)',
            'AI Material & Cement Theft Mismatch Alerts',
            '15-Sec Hindi/English Voice-to-Report AI',
            'Labor Attendance & Thekedar Advance Khata',
            'Priority NRI Timezone Support',
          ],
        },
      ],
      contractorPlans: [
        {
          id: 'contractor-starter',
          name: 'Starter',
          price: '₹999',
          period: '/mo',
          description:
            'Built for independent contractors & boutique architectural studios.',
          features: [
            'Up to 2 Active Client Sites',
            'Branded Client Progress Reports (PDF)',
            'Morning Group-Photo Attendance & Dihadi Payroll',
            'Challan & Material Inward Ledger',
            'Standard 2D Blueprint Tagging',
          ],
        },
        {
          id: 'contractor-pro',
          name: 'Multi-Site Pro',
          price: '₹2,499',
          period: '/mo',
          description:
            'Scale across multiple residential & commercial sites effortlessly.',
          badge: 'Most Popular for Teams',
          features: [
            'Up to 10 Active Sites & Unlimited Supervisors',
            'AI Blueprint Color-Coding & Delay Forecasting',
            'Cross-Site Cement & Steel Variance Alerts',
            'Sub-Contractor (Thekedar) Khata & Billing',
            'Dedicated Onboarding & Hindi/English Support',
          ],
        },
      ],
    },
    footer: {
      tagline:
        "India's Visual AI Construction Operating System for homeowners, NRIs, architects, and contractors.",
      workspace: 'Workspace',
      privacy: 'Privacy Policy',
      terms: 'Terms of Use',
      copyright: 'NirmaanAI Technologies. Built for Indian Construction Sites.',
      readyNote: 'AI Construction OS • English & Hindi Ready',
    },
    dashboard: {
      overview: 'Overview',
      blueprint: 'AI Blueprint',
      materials: 'Material Stock',
      labor: 'Labor & Payroll',
      reports: 'Daily Reports',
      oversight: 'Oversight',
      alert: 'Alert',
      suiteTitle: 'NirmaanAI OS • Full Suite',
      suiteDesc:
        'AI Blueprint, Live Camera Verification, Material Theft Guard, Labor Khata & Voice-to-DPR active.',
      roleHomeowner: 'Homeowner View (B2C)',
      roleContractor: 'Contractor View (B2B)',
      verifiedContractor: 'Verified Transparent Contractor',
      backHome: 'Back to Home',
      kpiCompletion: 'Blueprint Completion',
      kpiAlerts: 'Active Mismatch Alerts',
      kpiCement: 'Cement Stock Remaining',
      kpiLabor: 'Labor & Wage Burn',
      bags: 'Bags',
      lowStock: 'Low Stock Alert',
      healthyStock: 'Healthy Site Stock',
      workersToday: 'workers present today',
      homeownerBadge: 'Homeowner Peace-of-Mind Mode',
      contractorBadge: 'Contractor Site Operations Mode',
      homeownerHeading:
        'Verify Room Progress, Stop Leakage & Read Daily DPRs',
      contractorHeading:
        'Fast Site Logging, Crew Attendance & Client Transparency',
      homeownerDesc:
        'Inspect GPS-locked AI Blueprint rooms, watch room time-lapses, audit material alerts, and share WhatsApp DPRs.',
      contractorDesc:
        'Capture live room photos, stamp morning group attendance, update dihadi & thekedar khata, and send 15-sec voice DPRs.',
      btnInspectBlueprint: 'Inspect AI Blueprint',
      btnDailyReports: 'Daily Reports (DPR)',
      btnCrewKhata: 'Crew Attendance & Khata',
      btnLogChallan: 'Log Challan',
      btnVoiceDpr: 'Voice DPR',
      noZonesYet: 'No blueprint zones mapped yet',
      mappedZonesPrefix: 'Across mapped zones:',
      visualLabel: 'Visual',
      theftLabel: '1 Material Theft',
      noTheftLabel: '0 Theft',
      theftBanner: 'Material Leakage / Theft Mismatch Detected:',
      inspectMaterials: 'Inspect Material Stock',
    },
    panels: {
      blueprint: {
        totalZones: 'Total Zones',
        mappedArea: 'Mapped Area',
        siteCompletion: 'Site Completion',
        completed: 'Completed',
        inProgress: 'In Progress',
        alerts: 'Alerts',
        uploadMap: 'Upload 2D Map / Naksha',
        loadSample: 'Load Sample 3BHK',
        aiDetect: 'AI Auto-Detect Rooms',
        aiDetecting: 'AI Detecting...',
        addZone: 'Add Zone',
        inspectMode: 'Inspect',
        drawMode: 'Draw Zone',
        inspectorTitle: 'Zone Inspector',
        noZoneSelected: 'No Zone Selected',
        captureProgress: 'Capture Live Progress (Camera + AI)',
        watchTimelapse: 'Watch Room Time-Lapse',
        deleteZone: 'Delete Zone',
        roomName: 'Room / Zone Name',
        areaLabel: 'Area',
        stageLabel: 'Construction Stage',
        completionLabel: 'Stage Completion',
        statusLabel: 'Verification Status',
      },
      materials: {
        guardTitle: 'AI Cement & Stock Guard Active',
        mismatchTitle: 'Material Leakage / Theft Mismatch Detected',
        simulateTheft: 'Simulate Theft Mismatch (Investor Demo)',
        resetUsage: "Reset Today's Usage",
        ledgerTitle: 'Live Site Inventory Ledger',
        ledgerSubtitle:
          'Track gate challan deliveries and daily site consumption across 5 core materials.',
        logDelivery: 'Log Delivery (Challan)',
        logUsage: 'Log Daily Usage',
        challanLogTitle: 'Verified Gate Challan Log',
        nearbyShopsBadge: 'Nearby Verified Dealers',
        nearbyShopsTitle: 'Order Cement, Steel & Site Materials Near Your Plot',
        nearbyShopsSubtitle:
          'Compare nearby dealer rates, place an online order with your site address, and verify delivery on-site before updating stock.',
        setLocation: 'Set Location',
        orderOnline: 'Order Online',
        ordersTitle: 'Site Material Orders & Owner Verification',
        verifyDeliveryBtn: 'Verify Delivery on Site',
        verifiedBadge: 'Delivery Verified',
      },
      labor: {
        workersPresent: 'Workers Present Today',
        todayBurn: "Today's Wage Burn",
        weeklyPayroll: 'Weekly Payroll (6 Days)',
        netPayable: 'Net Payable Balance',
        attendanceTitle: 'Morning Attendance & Dihadi Payroll',
        attendanceSubtitle:
          'Adjust worker headcount or daily wage rates. Capture a morning group photo for IST proof.',
        snapGroupPhoto: 'Snap Morning Group Photo',
        logAdvanceTitle: 'Log Thekedar Advance (Khata)',
        addAdvanceBtn: 'Add Advance Entry',
        khataLedgerTitle: 'Contractor Advance Khata Ledger',
      },
      reports: {
        studioTitle: 'Zero-Typing Voice-to-DPR Studio',
        studioSubtitle:
          'Speak a 15-second Hindi, Hinglish, or English update—NirmaanAI merges blueprint, stock, and labor metrics automatically.',
        recordBtn: 'Record 15-Sec Site Voice Note',
        stopBtn: 'Stop Recording',
        sampleBtn: 'Load Sample Hinglish Voice Note (Investor Demo)',
        transcriptLabel: 'Supervisor Voice Transcript (Editable)',
        generateBtn: 'Generate Verified DPR',
        copyWhatsapp: 'Copy WhatsApp Summary',
        copied: 'Copied!',
        printPdf: 'Print / Save as PDF',
        archiveTitle: 'Generated DPR Archive',
      },
    },
  },
  hi: {
    nav: {
      features: 'विशेषताएं',
      howItWorks: 'कैसे काम करता है',
      forContractors: 'ठेकेदारों के लिए',
      pricing: 'कीमतें',
      login: 'लॉगिन',
      tryDemo: 'लाइव डेमो देखें',
    },
    hero: {
      badge: 'भारतीय निर्माण के लिए निर्मित • हिंदी और अंग्रेजी',
      headlineLine1: 'अपनी साइट को रोज़ ट्रैक करें',
      headlineLine2: 'बिना साइट पर जाए।',
      subheadline:
        'भारतीय घर मालिकों, NRIs और ठेकेदारों के लिए NirmaanAI — AI नक्शा ट्रैकिंग, लेबर खाता और सीमेंट चोरी अलर्ट के साथ।',
      inputPlaceholder: 'अपना 2D नक्शा अपलोड करें या साइट का नाम लिखें...',
      launchSite: 'लाइव साइट खोलें',
      pillDemo: '3BHK विला डेमो',
      pillTheft: 'चोरी अलर्ट टेस्ट',
      pillLabor: 'लेबर खाता',
      demoNote: 'इंटरैक्टिव डेमो वर्कस्पेस • किसी कार्ड की आवश्यकता नहीं',
      builtFor: 'भारतीय निर्माण स्थलों के लिए निर्मित',
      capNaksha: '2D नक्शा AI',
      capGps: 'GPS-लॉक्ड प्रमाण',
      capVoice: 'हिंदी वॉइस DPR',
      capCement: 'सीमेंट सुरक्षा गार्ड',
      capOrders: 'मालिक-सत्यापित ऑर्डर',
    },
    trust: [
      {
        value: '2D AI',
        label: 'नक्शा रूम ट्रैकिंग',
        detail:
          'कोई भी नक्शा अपलोड करें और Sq. Ft, Sq. m, गज या हेक्टेयर में हर कमरे को ट्रैक करें।',
      },
      {
        value: '25%+',
        label: 'लीकेज सुरक्षा अलर्ट',
        detail:
          'सीमेंट की खपत मानक से अधिक होने पर तुरंत चालान और स्टॉक मिलान अलर्ट।',
      },
      {
        value: '100%',
        label: 'GPS-लॉक्ड लाइव प्रमाण',
        detail:
          'IST समय, SHA-256 हैश और लोकेशन कोऑर्डिनेट्स के साथ छेड़छाड़-रोधी साइट फोटो।',
      },
      {
        value: '15s',
        label: 'हिंदी व अंग्रेजी वॉइस DPR',
        detail:
          '15 सेकंड का वॉइस नोट बोलें और तुरंत WhatsApp व PDF रिपोर्ट तैयार करें।',
      },
    ],
    capabilities: {
      badge: 'मुख्य क्षमताएं',
      title: 'असली भारतीय साइटों के लिए चार स्मार्ट मॉड्यूल।',
      subtitle:
        'बिखरी हुई WhatsApp फोटो, कागज़ के रजिस्टर और अंदाज़े को एक आधुनिक सिस्टम से बदलें।',
      modules: [
        {
          title: 'टैप-एंड-कैप्चर AI नक्शा',
          subtitle: 'आपके असली 2D नक्शे पर हर कमरे की विज़ुअल ट्रैकिंग।',
          badge: 'विज़ुअल कोर',
          checklist: [
            '2D नक्शा (JPG, PNG, WEBP) अपलोड करें और AI से कमरे पहचानें',
            'काम दर्ज करने के लिए नक्शे पर किसी भी कमरे को टैप करें',
            'लाइव फोटो के साथ स्वचालित स्टेज सत्यापन',
            'तुरंत स्पष्टता के लिए हरा / पीला / लाल रंग कोडिंग',
          ],
        },
        {
          title: 'सामग्री और सीमेंट स्टॉक गार्ड',
          subtitle: 'चोरी और बिलिंग की गड़बड़ी को बढ़ने से पहले ही रोकें।',
          badge: 'चोरी सुरक्षा',
          checklist: [
            'साइट गेट पर सेकंडों में चालान फोटो लॉगिंग',
            'दैनिक सीमेंट बैग और TMT सरिया लेजर',
            'स्टॉक और काम में अंतर आने पर AI चोरी अलर्ट',
            'पास की सत्यापित दुकानों से ऑनलाइन ऑर्डर और डिलीवरी वेरिफिकेशन',
          ],
        },
        {
          title: 'लेबर और ठेकेदार प्रबंधन',
          subtitle: 'पारदर्शी दैनिक हाज़िरी और बिना विवाद ठेकेदार भुगतान।',
          badge: 'वर्कफोर्स और खाता',
          checklist: [
            'सुबह की ग्रुप-फोटो हाज़िरी और गिनती जांच',
            'स्वचालित दैनिक दिहाड़ी (मज़दूरी) पेरोल गणना',
            'ठेकेदार एडवांस खाता और चरणबद्ध कटौती',
            'मिस्त्री और हेल्पर की अलग-अलग मस्टर रोल',
          ],
        },
        {
          title: 'बिना टाइपिंग दैनिक रिपोर्ट (DPR)',
          subtitle: 'उन साइट सुपरवाइज़रों के लिए जो बोलकर अपडेट देना पसंद करते हैं।',
          badge: 'हिंदी व अंग्रेजी AI',
          checklist: [
            '15-सेकंड हिंदी या अंग्रेजी वॉइस नोट रिकॉर्डिंग',
            'अपने-आप व्यवस्थित दैनिक प्रगति रिपोर्ट में रूपांतरण',
            'मालिकों और NRIs के लिए एक-क्लिक WhatsApp व PDF सारांश',
            'ऑडिट के लिए तारीख-वार खोजने योग्य साइट लॉग',
          ],
        },
      ],
    },
    howItWorks: {
      badge: 'यह कैसे काम करता है',
      title: '2D नक्शे से रोज़ाना सत्यापित प्रमाण तक — केवल 3 चरण।',
      subtitle:
        'इस तरह डिज़ाइन किया गया है कि साइट सुपरवाइज़र को बिना ट्रेनिंग के भी आसानी हो और घर मालिक को पूरी शांति मिले।',
      steps: [
        {
          number: '01',
          title: '2D फ्लोर प्लान (नक्शा) अपलोड करें और कमरे चिह्नित करें',
          description:
            'आर्किटेक्ट का 2D नक्शा या फोटो अपलोड करें। AI कमरे पहचानता है और Sq. Ft, Sq. m, गज या हेक्टेयर में माप जोड़ता है।',
        },
        {
          number: '02',
          title: 'सुपरवाइज़र कमरे को टैप कर GPS फोटो + वॉइस नोट भेजता है',
          description:
            'साइट सुपरवाइज़र फोन पर कमरा टैप करता है, लाइव GPS-लॉक्ड फोटो खींचता है और 15 सेकंड का हिंदी या अंग्रेजी वॉइस नोट रिकॉर्ड करता है।',
        },
        {
          number: '03',
          title: 'मालिक को रंग-कोडित नक्शा और सत्यापित दैनिक रिपोर्ट मिलती है',
          description:
            'NirmaanAI कमरों के रंग (हरा/पीला/लाल) अपडेट करता है, सीमेंट-सरिया स्टॉक मिलाता है और WhatsApp/PDF रिपोर्ट तैयार करता है।',
        },
      ],
    },
    pricing: {
      badge: 'पारदर्शी मूल्य निर्धारण',
      title: 'साइट के हर उपयोगकर्ता के लिए उपयुक्त प्लान।',
      subtitle:
        'फ्री इंटरैक्टिव डेमो के साथ शुरुआत करें। किसी क्रेडिट कार्ड या लाइव बिलिंग की आवश्यकता नहीं है।',
      tabHomeowners: 'घर मालिकों और NRIs के लिए',
      tabContractors: 'ठेकेदारों और आर्किटेक्ट्स के लिए',
      cta: 'फ्री डेमो एक्सेस सक्रिय करें',
      homeownerPlans: [
        {
          id: 'homeowner-basic',
          name: 'बेसिक (Basic)',
          price: '₹1,499',
          period: '/माह',
          description: 'एक घर के रिनोवेशन या स्वतंत्र फ्लोर निर्माण के लिए आदर्श।',
          features: [
            '1 सक्रिय निर्माण साइट',
            'टैप-एंड-कैप्चर 2D नक्शा ट्रैकिंग',
            'GPS-लॉक्ड दैनिक फोटो टाइमलाइन',
            'WhatsApp और PDF दैनिक प्रगति रिपोर्ट',
            '3 तक परिवार / सुपरवाइज़र लॉगिन',
          ],
        },
        {
          id: 'homeowner-pro',
          name: 'प्रो AI गार्ड (Pro AI Guard)',
          price: '₹2,999',
          period: '/माह',
          description: 'नए घर बनाने वाले NRIs और मालिकों के लिए पूर्ण सुरक्षा।',
          badge: 'असीमित साइट उपयोगकर्ता',
          features: [
            'असीमित साइट उपयोगकर्ता (परिवार, आर्किटेक्ट, सुपरवाइज़र)',
            'AI सामग्री और सीमेंट चोरी मिलान अलर्ट',
            '15-सेकंड हिंदी/अंग्रेजी वॉइस-टू-रिपोर्ट AI',
            'लेबर हाज़िरी और ठेकेदार एडवांस खाता',
            'प्राथमिकता NRI टाइमज़ोन सहायता',
          ],
        },
      ],
      contractorPlans: [
        {
          id: 'contractor-starter',
          name: 'स्टार्टर (Starter)',
          price: '₹999',
          period: '/माह',
          description: 'स्वतंत्र ठेकेदारों और बुटीक आर्किटेक्चर स्टूडियो के लिए।',
          features: [
            '2 तक सक्रिय क्लाइंट साइटें',
            'ब्रांडेड क्लाइंट प्रगति रिपोर्ट (PDF)',
            'सुबह की ग्रुप-फोटो हाज़िरी और दिहाड़ी पेरोल',
            'चालान और सामग्री आवक लेजर',
            'स्टैंडर्ड 2D नक्शा टैगिंग',
          ],
        },
        {
          id: 'contractor-pro',
          name: 'मल्टी-साइट प्रो (Multi-Site Pro)',
          price: '₹2,499',
          period: '/माह',
          description: 'कई आवासीय और व्यावसायिक साइटों को आसानी से संभालें।',
          badge: 'टीमों के लिए सबसे लोकप्रिय',
          features: [
            '10 तक सक्रिय साइटें और असीमित सुपरवाइज़र',
            'AI नक्शा कलर-कोडिंग और देरी का पूर्वानुमान',
            'क्रॉस-साइट सीमेंट व सरिया अंतर अलर्ट',
            'सब-कॉन्ट्रैक्टर (ठेकेदार) खाता और बिलिंग',
            'समर्पित ऑनबोर्डिंग और हिंदी/अंग्रेजी सहायता',
          ],
        },
      ],
    },
    footer: {
      tagline:
        'घर मालिकों, NRIs, आर्किटेक्ट्स और ठेकेदारों के लिए भारत का विज़ुअल AI कंस्ट्रक्शन ऑपरेटिंग सिस्टम।',
      workspace: 'वर्कस्पेस',
      privacy: 'गोपनीयता नीति',
      terms: 'उपयोग की शर्तें',
      copyright: 'NirmaanAI Technologies. भारतीय निर्माण स्थलों के लिए निर्मित।',
      readyNote: 'AI कंस्ट्रक्शन OS • हिंदी और अंग्रेजी तैयार',
    },
    dashboard: {
      overview: 'ओवरव्यू',
      blueprint: 'AI नक्शा',
      materials: 'सामग्री स्टॉक',
      labor: 'लेबर और पेरोल',
      reports: 'दैनिक रिपोर्ट',
      oversight: 'निगरानी',
      alert: 'अलर्ट',
      suiteTitle: 'NirmaanAI OS • पूर्ण सूट',
      suiteDesc:
        'AI नक्शा, लाइव कैमरा सत्यापन, सामग्री चोरी गार्ड, लेबर खाता और वॉइस-टू-DPR सक्रिय हैं।',
      roleHomeowner: 'घर मालिक व्यू (B2C)',
      roleContractor: 'ठेकेदार व्यू (B2B)',
      verifiedContractor: 'सत्यापित पारदर्शी ठेकेदार',
      backHome: 'होम पर वापस',
      kpiCompletion: 'नक्शा पूर्णता',
      kpiAlerts: 'सक्रिय मिलान अलर्ट',
      kpiCement: 'बचा हुआ सीमेंट स्टॉक',
      kpiLabor: 'लेबर और दिहाड़ी खर्च',
      bags: 'बैग',
      lowStock: 'कम स्टॉक अलर्ट',
      healthyStock: 'पर्याप्त साइट स्टॉक',
      workersToday: 'मज़दूर आज उपस्थित',
      homeownerBadge: 'घर मालिक निगरानी मोड',
      contractorBadge: 'ठेकेदार साइट संचालन मोड',
      homeownerHeading:
        'कमरे की प्रगति जांचें, चोरी रोकें और दैनिक DPR पढ़ें',
      contractorHeading:
        'तेज़ साइट लॉगिंग, क्रू हाज़िरी और क्लाइंट पारदर्शिता',
      homeownerDesc:
        'GPS-लॉक्ड AI नक्शा कमरे जांचें, रूम टाइम-लैप्स देखें, सामग्री अलर्ट ऑडिट करें और WhatsApp DPR साझा करें।',
      contractorDesc:
        'लाइव रूम फोटो कैप्चर करें, सुबह की ग्रुप हाज़िरी लगाएं, दिहाड़ी व ठेकेदार खाता अपडेट करें और 15-सेकंड वॉइस DPR भेजें।',
      btnInspectBlueprint: 'AI नक्शा जांचें',
      btnDailyReports: 'दैनिक रिपोर्ट (DPR)',
      btnCrewKhata: 'क्रू हाज़िरी और खाता',
      btnLogChallan: 'चालान दर्ज करें',
      btnVoiceDpr: 'वॉइस DPR',
      noZonesYet: 'अभी कोई नक्शा ज़ोन चिह्नित नहीं है',
      mappedZonesPrefix: 'चिह्नित ज़ोन:',
      visualLabel: 'विज़ुअल',
      theftLabel: '1 सामग्री चोरी',
      noTheftLabel: '0 चोरी',
      theftBanner: 'सामग्री लीकेज / चोरी अंतर पाया गया:',
      inspectMaterials: 'सामग्री स्टॉक जांचें',
    },
    panels: {
      blueprint: {
        totalZones: 'कुल ज़ोन',
        mappedArea: 'कुल क्षेत्रफल',
        siteCompletion: 'साइट पूर्णता',
        completed: 'पूर्ण',
        inProgress: 'प्रगति पर',
        alerts: 'अलर्ट',
        uploadMap: '2D नक्शा / मैप अपलोड करें',
        loadSample: 'सैंपल 3BHK लोड करें',
        aiDetect: 'AI से कमरे पहचानें',
        aiDetecting: 'AI पहचान रहा है...',
        addZone: 'ज़ोन जोड़ें',
        inspectMode: 'जांचें',
        drawMode: 'ज़ोन बनाएं',
        inspectorTitle: 'ज़ोन इंस्पेक्टर',
        noZoneSelected: 'कोई ज़ोन चयनित नहीं',
        captureProgress: 'लाइव प्रगति कैप्चर करें (कैमरा + AI)',
        watchTimelapse: 'रूम टाइम-लैप्स देखें',
        deleteZone: 'ज़ोन हटाएं',
        roomName: 'कमरा / ज़ोन नाम',
        areaLabel: 'क्षेत्रफल',
        stageLabel: 'निर्माण चरण',
        completionLabel: 'चरण पूर्णता',
        statusLabel: 'सत्यापन स्थिति',
      },
      materials: {
        guardTitle: 'AI सीमेंट और स्टॉक गार्ड सक्रिय',
        mismatchTitle: 'सामग्री लीकेज / चोरी अंतर पाया गया',
        simulateTheft: 'चोरी अंतर सिमुलेट करें (डेमो)',
        resetUsage: 'आज की खपत रीसेट करें',
        ledgerTitle: 'लाइव साइट इन्वेंटरी लेजर',
        ledgerSubtitle:
          '5 मुख्य सामग्रियों के गेट चालान और दैनिक खपत को ट्रैक करें।',
        logDelivery: 'डिलीवरी दर्ज करें (चालान)',
        logUsage: 'दैनिक खपत दर्ज करें',
        challanLogTitle: 'सत्यापित गेट चालान लॉग',
        nearbyShopsBadge: 'पास की सत्यापित दुकानें',
        nearbyShopsTitle: 'अपने प्लॉट के पास सीमेंट, सरिया और सामग्री ऑर्डर करें',
        nearbyShopsSubtitle:
          'पास के डीलर रेट की तुलना करें, साइट पते पर ऑनलाइन ऑर्डर दें और स्टॉक जोड़ने से पहले साइट पर डिलीवरी सत्यापित करें।',
        setLocation: 'लोकेशन सेट करें',
        orderOnline: 'ऑनलाइन ऑर्डर करें',
        ordersTitle: 'साइट सामग्री ऑर्डर और मालिक सत्यापन',
        verifyDeliveryBtn: 'साइट पर डिलीवरी सत्यापित करें',
        verifiedBadge: 'डिलीवरी सत्यापित',
      },
      labor: {
        workersPresent: 'आज उपस्थित मज़दूर',
        todayBurn: 'आज की दिहाड़ी खर्च',
        weeklyPayroll: 'साप्ताहिक पेरोल (6 दिन)',
        netPayable: 'शुद्ध देय शेष',
        attendanceTitle: 'सुबह की हाज़िरी और दिहाड़ी पेरोल',
        attendanceSubtitle:
          'मज़दूरों की संख्या या दिहाड़ी दर बदलें। IST प्रमाण के लिए सुबह की ग्रुप फोटो लें।',
        snapGroupPhoto: 'सुबह की ग्रुप फोटो लें',
        logAdvanceTitle: 'ठेकेदार एडवांस दर्ज करें (खाता)',
        addAdvanceBtn: 'एडवांस जोड़ें',
        khataLedgerTitle: 'ठेकेदार एडवांस खाता लेजर',
      },
      reports: {
        studioTitle: 'बिना टाइपिंग वॉइस-टू-DPR स्टूडियो',
        studioSubtitle:
          '15-सेकंड का हिंदी, हिंग्लिश या अंग्रेजी अपडेट बोलें — NirmaanAI नक्शा, स्टॉक और लेबर डेटा अपने-आप जोड़ देगा।',
        recordBtn: '15-सेकंड साइट वॉइस नोट रिकॉर्ड करें',
        stopBtn: 'रिकॉर्डिंग रोकें',
        sampleBtn: 'सैंपल हिंग्लिश वॉइस नोट लोड करें (डेमो)',
        transcriptLabel: 'सुपरवाइज़र वॉइस ट्रांसक्रिप्ट (संपादन योग्य)',
        generateBtn: 'सत्यापित DPR बनाएं',
        copyWhatsapp: 'WhatsApp सारांश कॉपी करें',
        copied: 'कॉपी हो गया!',
        printPdf: 'प्रिंट / PDF सेव करें',
        archiveTitle: 'तैयार की गई DPR रिपोर्ट्स',
      },
    },
  },
};
