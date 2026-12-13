export type Lang = "en" | "te" | "hi";

export const TRANSLATIONS: Record<
  Lang,
  {
    motto: string;
    heroTitle: string;
    heroBody: string;
    howHeading: string;
    steps: { title: string; body: string }[];
    donateBtn: string;
    requestBtn: string;
    myDonations: string;
    myRequests: string;
    login: string;
    logout: string;
    browseFeed: string;
  }
> = {
  en: {
    motto: "TAKE LIFETIME HAPPINESS FROM KINDNESS",
    heroTitle: "DONATE – From your heart to their hands ❤️",
    heroBody:
      "Our aim is to ensure people in need of essential things never suffer. As humans, it is our responsibility to care for others—bridging the gap between those who have extra to share and those struggling for basic food, clothes, and books.",
    howHeading: "How DONATE Works",
    steps: [
      {
        title: "1. Share Extra Items",
        body: "List usable books, clothes, food, or essentials anytime.",
      },
      {
        title: "2. Request for Yourself or a Neighbor",
        body: "Ask for what is needed, or post on behalf of someone nearby.",
      },
      {
        title: "3. Bridge the Gap",
        body: "Claim listed free items and deliver them to someone in need.",
      },
      {
        title: "4. Safe Live Handover",
        body: "Phone numbers and live pickup pins unlock after matching.",
      },
    ],
    donateBtn: "+ Donate Item",
    requestBtn: "+ Request Item",
    myDonations: "My Donations",
    myRequests: "My Requests",
    login: "Login",
    logout: "Logout",
    browseFeed: "Browse Available Donations & Requests",
  },
  te: {
    motto: "దయతో జీవితాంతం ఆనందాన్ని పొందండి",
    heroTitle: "DONATE – మీ హృదయం నుండి వారి చేతుల్లోకి ❤️",
    heroBody:
      "అవసరమైన వస్తువులు లేక ఎవరూ బాధపడకూడదన్నదే మా లక్ష్యం. సాటి మనుషులుగా ఒకరికొకరు సహాయం చేసుకోవడం మన బాధ్యత—అదనంగా ఉన్నవారు ఆహారం, బట్టలు, పుస్తకాలను అవసరమైన వారితో పంచుకునే వేదిక.",
    howHeading: "DONATE ఎలా పనిచేస్తుంది",
    steps: [
      {
        title: "1. అదనపు వస్తువులను పంచండి",
        body: "పుస్తకాలు, బట్టలు, ఆహారం లేదా నిత్యావసరాలను ఎప్పుడైనా పోస్ట్ చేయండి.",
      },
      {
        title: "2. మీ కోసం లేదా పొరుగువారి కోసం అడగండి",
        body: "మీకు కావాల్సినవి లేదా చుట్టుపక్కల అవసరమైన వారి తరఫున అడగండి.",
      },
      {
        title: "3. సహాయ వారధిగా నిలవండి",
        body: "ఉచితంగా ఉన్న వస్తువులను క్లెయిమ్ చేసి అవసరమైన వారికి అందించండి.",
      },
      {
        title: "4. సురక్షిత అందజేత",
        body: "మ్యాచ్ అయిన తర్వాతే ఫోన్ నంబర్లు మరియు లొకేషన్ వివరాలు కనిపిస్తాయి.",
      },
    ],
    donateBtn: "+ వస్తువు దానం చేయండి",
    requestBtn: "+ వస్తువు అడగండి",
    myDonations: "నా దానాలు",
    myRequests: "నా అభ్యర్థనలు",
    login: "లాగిన్",
    logout: "లాగౌట్",
    browseFeed: "అందుబాటులో ఉన్న దానాలు & అభ్యర్థనలు చూడండి",
  },
  hi: {
    motto: "दयालुता से जीवन भर की खुशियाँ पाएं",
    heroTitle: "DONATE – आपके दिल से उनके हाथों तक ❤️",
    heroBody:
      "हमारा उद्देश्य है कि ज़रूरी चीज़ों के अभाव में कोई भी व्यक्ति कष्ट न सहे। इंसान होने के नाते एक-दूसरे की मदद करना हमारी ज़िम्मेदारी है—जहाँ अतिरिक्त भोजन, कपड़े और किताबें ज़रूरतमंदों तक पहुँच सकें।",
    howHeading: "DONATE कैसे काम करता है",
    steps: [
      {
        title: "1. अतिरिक्त सामान साझा करें",
        body: "उपयोगी किताबें, कपड़े, भोजन या ज़रूरी सामान कभी भी पोस्ट करें।",
      },
      {
        title: "2. अपने या पड़ोसी के लिए मांगें",
        body: "अपनी ज़रूरत लिखें, या आस-पास के किसी ज़रूरतमंद की ओर से अनुरोध करें।",
      },
      {
        title: "3. मदद का पुल बनें",
        body: "उपलब्ध मुफ्त सामान क्लेम करें और ज़रूरतमंद व्यक्ति तक पहुँचाएं।",
      },
      {
        title: "4. सुरक्षित हैंडओवर",
        body: "मैच होने के बाद ही फ़ोन नंबर और लाइव लोकेशन पिन खुलते हैं।",
      },
    ],
    donateBtn: "+ सामान दान करें",
    requestBtn: "+ सामान मांगें",
    myDonations: "मेरे दान",
    myRequests: "मेरे अनुरोध",
    login: "लॉगिन",
    logout: "लॉगआउट",
    browseFeed: "उपलब्ध दान और अनुरोध देखें",
  },
};
