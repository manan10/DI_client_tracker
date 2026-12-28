import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  User,
  Baby,
  Users,
  Globe,
  Building2,
  FileHeart,
  RefreshCw,
  CheckCircle2,
  Circle,
  Copy,
  Send,
  Printer,
  RotateCcw,
  Search,
  UserCheck,
  X,
  Check,
  ChevronDown,
  ShieldAlert
} from "lucide-react";
import { toast } from "sonner";
import { useApi } from "../../../../shared/hooks/useApi";
import TabHeader from "../../../../shared/components/TabHeader";
import Logo from "../../../../assets/logo_nobrand.png";

const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिंदी" },
  { code: "gu", label: "ગુજરાતી" }
];

const UI_TEXT = {
  header: {
    en: "DALAL INVESTMENTS — DOCUMENT CHECKLIST",
    hi: "दलाल इन्वेस्टमेंट्स — आवश्यक दस्तावेज़ सूची",
    gu: "દલાલ ઇન્વેસ્ટમેન્ટ્સ — જરૂરી દસ્તાવેજોની યાદી"
  },
  preparedFor: {
    en: "Prepared for",
    hi: "निवेशक का नाम",
    gu: "રોકાણકારનું નામ"
  },
  categoryLabel: {
    en: "Investor / Request Type",
    hi: "निवेशक / अनुरोध श्रेणी",
    gu: "રોકાણકાર / વિનંતીનો પ્રકાર"
  },
  pendingOnlyNote: {
    en: "Pending Documents to Submit",
    hi: "जमा करने हेतु शेष दस्तावेज़",
    gu: "જમા કરાવવાના બાકી દસ્તાવેજો"
  },
  allDocsNote: {
    en: "Complete Document Checklist",
    hi: "संपूर्ण दस्तावेज़ सूची",
    gu: "સંપૂર્ણ દસ્તાવેજોની યાદી"
  },
  mandatory: {
    en: "Mandatory",
    hi: "अनिवार्य",
    gu: "ફરજિયાત"
  },
  conditional: {
    en: "If Applicable",
    hi: "यदि लागू हो",
    gu: "જો લાગુ પડે તો"
  },
  footer: {
    en: "Please keep original documents handy for IPV / verification where required. Reach out to Dalal Investments for assistance.",
    hi: "कृपया आवश्यक होने पर सत्यापन (IPV) के लिए मूल दस्तावेज़ साथ रखें। किसी भी सहायता के लिए दलाल इन्वेस्टमेंट्स से संपर्क करें।",
    gu: "જરૂર જણાય ત્યાં ચકાસણી (IPV) માટે અસલ દસ્તાવેજો સાથે રાખવા વિનંતી. કોઈપણ મદદ માટે દલાલ ઇન્વેસ્ટમેન્ટ્સનો સંપર્ક કરો."
  }
};

const CHECKLIST_CATEGORIES = [
  {
    id: "individual",
    icon: User,
    badge: "KYC + Onboarding",
    title: {
      en: "Resident Individual",
      hi: "निवासी व्यक्तिगत (Individual)",
      gu: "રહેવાસી વ્યક્તિગત (Individual)"
    },
    subtitle: {
      en: "Fresh KRA KYC & First Mutual Fund Investment",
      hi: "नया KRA KYC और पहला म्यूचुअल फंड निवेश",
      gu: "નવું KRA KYC અને પ્રથમ મ્યુચ્યુઅલ ફંડ રોકાણ"
    },
    proTip: {
      en: "Ensure Aadhaar is linked to an active mobile number for instant DigiLocker / OTP e-KYC validation.",
      hi: "तत्काल OTP e-KYC के लिए सुनिश्चित करें कि आधार सक्रिय मोबाइल नंबर से लिंक है।",
      gu: "ઝડપી OTP e-KYC માટે આધાર કાર્ડ ચાલુ મોબાઈલ નંબર સાથે લિંક હોવું જરૂરી છે."
    },
    items: [
      {
        id: "ind-pan",
        required: true,
        title: {
          en: "PAN Card Copy (Self-Attested & Clear)",
          hi: "पैन कार्ड की स्व-सत्यापित प्रति (PAN Card)",
          gu: "પાન કાર્ડની સ્વ-પ્રમાણિત નકલ (PAN Card)"
        },
        detail: {
          en: "Must match bank account name and Aadhaar name.",
          hi: "नाम बैंक खाते और आधार कार्ड से मेल खाना चाहिए।",
          gu: "નામ બેંક ખાતા અને આધાર કાર્ડ મુજબ હોવું જોઈએ."
        }
      },
      {
        id: "ind-aadhaar",
        required: true,
        title: {
          en: "Aadhaar Card (Front & Back Copy)",
          hi: "आधार कार्ड (आगे और पीछे की प्रति)",
          gu: "આધાર કાર્ડ (આગળ અને પાછળની નકલ)"
        },
        detail: {
          en: "Required for address proof & KRA KYC validation.",
          hi: "पते के प्रमाण और KYC सत्यापन के लिए अनिवार्य।",
          gu: "સરનામાના પુરાવા અને KYC વેરિફિકેશન માટે ફરજિયાત."
        }
      },
      {
        id: "ind-cheque",
        required: true,
        title: {
          en: "Cancelled Cheque Leaf (With Pre-Printed Name)",
          hi: "रद्द किया हुआ चेक (नाम छपा हुआ Cancelled Cheque)",
          gu: "રદ કરેલો ચેક (નામ છપાયેલો Cancelled Cheque)"
        },
        detail: {
          en: "If cheque has no printed name, attach latest bank passbook/statement.",
          hi: "यदि चेक पर नाम नहीं है, तो नवीनतम बैंक स्टेटमेंट/पासबुक संलग्न करें।",
          gu: "જો ચેક પર નામ છપાયેલું ન હોય, તો છેલ્લું બેંક સ્ટેટમેન્ટ/પાસબુક જોડો."
        }
      },
      {
        id: "ind-photo",
        required: true,
        title: {
          en: "1 Passport Size Photograph",
          hi: "1 पासपोर्ट साइज फोटो",
          gu: "૧ પાસપોર્ટ સાઈઝ ફોટો"
        },
        detail: {
          en: "Required if physical KYC form is submitted.",
          hi: "भौतिक (Physical) KYC फॉर्म के लिए आवश्यक।",
          gu: "ફિઝિકલ KYC ફોર્મ માટે જરૂરી."
        }
      },
      {
        id: "ind-nominee",
        required: true,
        title: {
          en: "Nominee Details (Full Name, DOB, Relation & PAN/Aadhaar)",
          hi: "नॉमिनी विवरण (पूरा नाम, जन्म तिथि, संबंध और PAN/आधार)",
          gu: "નોમિનીની વિગતો (પૂરું નામ, જન્મ તારીખ, સંબંધ અને PAN/આધાર)"
        },
        detail: {
          en: "Mandatory as per SEBI regulations for all single-holder folios.",
          hi: "SEBI नियमों के अनुसार सिंगल-होल्डर फोलियो के लिए अनिवार्य।",
          gu: "SEBI ના નિયમ મુજબ સિંગલ-હોલ્ડર ફોલિયો માટે ફરજિયાત."
        }
      },
      {
        id: "ind-contact",
        required: true,
        title: {
          en: "Active Mobile Number & Personal Email ID",
          hi: "सक्रिय मोबाइल नंबर और व्यक्तिगत ईमेल आईडी",
          gu: "ચાલુ મોબાઈલ નંબર અને અંગત ઈમેલ આઈડી"
        },
        detail: {
          en: "Used for RTA OTPs, CAS statements, and transaction alerts.",
          hi: "OTP और खाता विवरण (CAS) प्राप्त करने के लिए।",
          gu: "OTP અને સ્ટેટમેન્ટ (CAS) મેળવવા માટે જરૂરી."
        }
      }
    ]
  },
  {
    id: "minor",
    icon: Baby,
    badge: "Child / Guardian",
    title: {
      en: "Minor Account (Under 18)",
      hi: "नाबालिग खाता (Minor Account)",
      gu: "સગીર ખાતું (Minor Account)"
    },
    subtitle: {
      en: "Investment on behalf of Minor through Natural/Legal Guardian",
      hi: "अभिभावक (माता-पिता) के माध्यम से नाबालिग के नाम निवेश",
      gu: "વાલી (માતા-પિતા) દ્વારા સગીર બાળકના નામે રોકાણ"
    },
    proTip: {
      en: "SEBI Rule: Payment must come strictly from the Minor's own bank account or a Joint bank account where the Minor is the first/joint holder with the Guardian.",
      hi: "SEBI नियम: भुगतान केवल नाबालिग के बैंक खाते या नाबालिग और अभिभावक के संयुक्त (Joint) बैंक खाते से ही होना चाहिए।",
      gu: "SEBI નિયમ: પેમેન્ટ ફક્ત સગીર બાળકના પોતાના બેંક ખાતા અથવા બાળક અને વાલીના જોઈન્ટ બેંક ખાતામાંથી જ થવું જોઈએ."
    },
    items: [
      {
        id: "min-dob",
        required: true,
        title: {
          en: "Minor's Birth Certificate or Passport Copy",
          hi: "नाबालिग का जन्म प्रमाण पत्र या पासपोर्ट की प्रति",
          gu: "બાળકનો જન્મનો દાખલો અથવા પાસપોર્ટની નકલ"
        },
        detail: {
          en: "Mandatory proof of Date of Birth and Guardian relationship.",
          hi: "जन्म तिथि और अभिभावक के संबंध का अनिवार्य प्रमाण।",
          gu: "જન્મ તારીખ અને વાલી સાથેના સંબંધનો ફરજિયાત પુરાવો."
        }
      },
      {
        id: "min-pan",
        required: false,
        title: {
          en: "Minor's PAN Card (If Issued)",
          hi: "नाबालिग का पैन कार्ड (यदि बना हो)",
          gu: "બાળકનું પાન કાર્ડ (જો કઢાવેલું હોય તો)"
        },
        detail: {
          en: "Recommended; if unavailable, Guardian's PAN is used for tax reporting.",
          hi: "यदि उपलब्ध हो तो संलग्न करें; अन्यथा अभिभावक का PAN उपयोग होगा।",
          gu: "જો હોય તો જોડવું; અન્યથા વાલીનું PAN કાર્ડ ચાલશે."
        }
      },
      {
        id: "min-bank",
        required: true,
        title: {
          en: "Minor's Own / Joint Bank Account Cancelled Cheque",
          hi: "नाबालिग के स्वयं के या संयुक्त बैंक खाते का रद्द चेक",
          gu: "બાળકના પોતાના અથવા વાલી સાથેના જોઈન્ટ ખાતાનો રદ કરેલો ચેક"
        },
        detail: {
          en: "Parent's individual bank account is NOT permitted under SEBI norms.",
          hi: "माता-पिता का व्यक्तिगत बैंक खाता स्वीकार्य नहीं है।",
          gu: "માતા-પિતાનું વ્યક્તિગત બેંક ખાતું માન્ય નથી."
        }
      },
      {
        id: "min-guardian-kyc",
        required: true,
        title: {
          en: "Guardian's PAN Card, Aadhaar Card & Photo",
          hi: "अभिभावक (Guardian) का पैन कार्ड, आधार कार्ड और फोटो",
          gu: "વાલી (Guardian) નું પાન કાર્ડ, આધાર કાર્ડ અને ફોટો"
        },
        detail: {
          en: "Guardian must be KYC Validated before investing.",
          hi: "निवेश से पहले अभिभावक का KYC मान्य (Validated) होना अनिवार्य है।",
          gu: "રોકાણ પહેલા વાલીનું KYC વેલિડેટેડ હોવું ફરજિયાત છે."
        }
      },
      {
        id: "min-court",
        required: false,
        title: {
          en: "Court Appointment Order (Only if Guardian is NOT Father/Mother)",
          hi: "न्यायालय नियुक्ति आदेश (यदि अभिभावक माता-पिता नहीं हैं)",
          gu: "કોર્ટનો નિમણૂક હુકમ (જો વાલી માતા-પિતા સિવાય અન્ય હોય તો)"
        },
        detail: {
          en: "Not needed when Father or Mother is the natural guardian.",
          hi: "माता या पिता के अभिभावक होने पर आवश्यक नहीं।",
          gu: "માતા કે પિતા વાલી હોય ત્યારે જરૂરી નથી."
        }
      }
    ]
  },
  {
    id: "huf",
    icon: Users,
    badge: "Entity / Tax",
    title: {
      en: "HUF (Hindu Undivided Family)",
      hi: "HUF (हिंदू अविभाजित परिवार)",
      gu: "HUF (હિન્દુ અવિભાજિત કુટુંબ)"
    },
    subtitle: {
      en: "Non-Individual HUF Folio & CKYC Registration",
      hi: "HUF फोलियो और गैर-व्यक्तिगत KYC पंजीकरण",
      gu: "HUF ફોલિયો અને નોન-ઇન્ડિવિજ્યુઅલ KYC રજીસ્ટ્રેશન"
    },
    proTip: {
      en: "Every physical form and cheque copy must carry the official HUF Rubber Stamp along with the Karta's signature.",
      hi: "प्रत्येक फॉर्म और चेक की प्रति पर HUF की आधिकारिक मुहर (Stamp) और कर्ता के हस्ताक्षर अनिवार्य हैं।",
      gu: "દરેક ફોર્મ અને ચેકની નકલ પર HUF નો સત્તાવાર સિક્કો (Stamp) અને કર્તાની સહી ફરજિયાત છે."
    },
    items: [
      {
        id: "huf-pan",
        required: true,
        title: {
          en: "HUF PAN Card Copy (Stamped & Signed by Karta)",
          hi: "HUF पैन कार्ड की प्रति (मुहर और कर्ता के हस्ताक्षर सहित)",
          gu: "HUF પાન કાર્ડની નકલ (સિક્કા અને કર્તાની સહી સાથે)"
        },
        detail: {
          en: "Separate PAN issued in the name of the HUF.",
          hi: "HUF के नाम से जारी अलग पैन कार्ड।",
          gu: "HUF ના નામે ઈશ્યુ થયેલું અલગ પાન કાર્ડ."
        }
      },
      {
        id: "huf-deed",
        required: true,
        title: {
          en: "HUF Deed / Declaration with List of Coparceners",
          hi: "HUF डीड / घोषणा पत्र (सभी सहदायिकों की सूची सहित)",
          gu: "HUF ડીડ / ડિક્લેરેશન (તમામ સભ્યોની યાદી સાથે)"
        },
        detail: {
          en: "Includes names, gender, DOB, and relation of all HUF members.",
          hi: "सभी सदस्यों के नाम, जन्म तिथि और कर्ता से संबंध का विवरण।",
          gu: "તમામ સભ્યોના નામ, જન્મ તારીખ અને કર્તા સાથેના સંબંધની વિગત."
        }
      },
      {
        id: "huf-bank",
        required: true,
        title: {
          en: "HUF Bank Account Cancelled Cheque & Latest Bank Statement",
          hi: "HUF बैंक खाते का रद्द चेक और नवीनतम बैंक स्टेटमेंट",
          gu: "HUF બેંક ખાતાનો રદ કરેલો ચેક અને છેલ્લું બેંક સ્ટેટમેન્ટ"
        },
        detail: {
          en: "Account title must be in the HUF's exact name.",
          hi: "बैंक खाता HUF के नाम पर होना चाहिए।",
          gu: "બેંક ખાતું HUF ના નામે હોવું જોઈએ."
        }
      },
      {
        id: "huf-karta",
        required: true,
        title: {
          en: "Karta's Individual PAN, Aadhaar & Photo",
          hi: "कर्ता का व्यक्तिगत पैन कार्ड, आधार कार्ड और फोटो",
          gu: "કર્તાનું વ્યક્તિગત પાન કાર્ડ, આધાર કાર્ડ અને ફોટો"
        },
        detail: {
          en: "Karta's personal KYC must also be active/validated.",
          hi: "कर्ता का व्यक्तिगत KYC भी सक्रिय होना आवश्यक है।",
          gu: "કર્તાનું અંગત KYC પણ વેલિડેટેડ હોવું જરૂરી છે."
        }
      },
      {
        id: "huf-stamp",
        required: true,
        title: {
          en: "Official HUF Rubber Stamp (For Form Attestation)",
          hi: "HUF की आधिकारिक रबर स्टैम्प (फॉर्म पर मुहर हेतु)",
          gu: "HUF નો સત્તાવાર રબર સ્ટેમ્પ (ફોર્મ પર સિક્કા માટે)"
        },
        detail: {
          en: "Needed across KYC, FATCA/UBO, and AMC application forms.",
          hi: "KYC, FATCA/UBO और आवेदन फॉर्म पर लगाने के लिए।",
          gu: "KYC, FATCA/UBO અને એપ્લિકેશન ફોર્મ પર લગાવવા માટે."
        }
      }
    ]
  },
  {
    id: "nri",
    icon: Globe,
    badge: "Global / FEMA",
    title: {
      en: "NRI Investor (NRE / NRO)",
      hi: "NRI निवेशक (NRE / NRO)",
      gu: "NRI રોકાણકાર (NRE / NRO)"
    },
    subtitle: {
      en: "Non-Resident Indian KYC, FATCA & Bank Setup",
      hi: "प्रवासी भारतीय KYC, FATCA और NRE/NRO बैंक विवरण",
      gu: "બિન-નિવાસી ભારતીય KYC, FATCA અને NRE/NRO બેંક વિગતો"
    },
    proTip: {
      en: "For US/Canada NRIs, select only AMCs that accept US/Canada FATCA declarations (e.g., SBI, ICICI, Nippon, UTI, Sundaram, PPFAS).",
      hi: "US/कनाडा के NRI के लिए केवल उन्हीं AMC का चयन करें जो US/कनाडा FATCA स्वीकार करती हैं।",
      gu: "US/કેનેડાના NRI માટે ફક્ત એવી જ AMC પસંદ કરો જે US/કેનેડા FATCA સ્વીકારે છે."
    },
    items: [
      {
        id: "nri-pan",
        required: true,
        title: {
          en: "Indian PAN Card Copy (Self-Attested)",
          hi: "भारतीय पैन कार्ड की स्व-सत्यापित प्रति",
          gu: "ભારતીય પાન કાર્ડની સ્વ-પ્રમાણિત નકલ"
        },
        detail: {
          en: "Mandatory for all mutual fund investments in India.",
          hi: "भारत में म्यूचुअल फंड निवेश के लिए अनिवार्य।",
          gu: "ભારતમાં મ્યુચ્યુઅલ ફંડ રોકાણ માટે ફરજિયાત."
        }
      },
      {
        id: "nri-passport",
        required: true,
        title: {
          en: "Valid Passport (First & Last Page) + Valid Visa / Work Permit",
          hi: "वैध पासपोर्ट (पहला और अंतिम पृष्ठ) + वैध वीज़ा / वर्क परमिट",
          gu: "માન્ય પાસપોર્ટ (પ્રથમ અને છેલ્લું પાનું) + માન્ય વિઝા / વર્ક પરમિટ"
        },
        detail: {
          en: "Attach OCI/PIO card if holding a foreign passport.",
          hi: "विदेशी पासपोर्ट होने पर OCI/PIO कार्ड संलग्न करें।",
          gu: "વિદેશી પાસપોર્ટ હોય તો OCI/PIO કાર્ડ જોડવું."
        }
      },
      {
        id: "nri-overseas",
        required: true,
        title: {
          en: "Overseas Address Proof (Utility Bill / Driving License / Foreign Bank Stmt)",
          hi: "विदेशी पते का प्रमाण (यूटिलिटी बिल / ड्राइविंग लाइसेंस / विदेशी बैंक स्टेटमेंट)",
          gu: "વિદેશના સરનામાનો પુરાવો (યુટિલિટી બિલ / ડ્રાઈવિંગ લાયસન્સ / વિદેશી બેંક સ્ટેટમેન્ટ)"
        },
        detail: {
          en: "Must not be older than 3 months (for utility bills/bank statements).",
          hi: "यूटिलिटी बिल या बैंक स्टेटमेंट 3 महीने से अधिक पुराना नहीं होना चाहिए।",
          gu: "યુટિલિટી બિલ કે બેંક સ્ટેટમેન્ટ ૩ મહિનાથી જૂનું ન હોવું જોઈએ."
        }
      },
      {
        id: "nri-bank",
        required: true,
        title: {
          en: "NRE or NRO Bank Cancelled Cheque + Bank Statement",
          hi: "NRE या NRO बैंक खाते का रद्द चेक + बैंक स्टेटमेंट",
          gu: "NRE અથવા NRO બેંક ખાતાનો રદ કરેલો ચેક + બેંક સ્ટેટમેન્ટ"
        },
        detail: {
          en: "Resident savings bank account cannot be used once status becomes NRI.",
          hi: "NRI बनने के बाद सामान्य निवासी (Resident) बचत खाते का उपयोग नहीं किया जा सकता।",
          gu: "NRI બન્યા પછી સામાન્ય રેસિડેન્ટ બચત ખાતાનો ઉપયોગ થઈ શકતો નથી."
        }
      },
      {
        id: "nri-fatca",
        required: true,
        title: {
          en: "Country of Tax Residency & Foreign TIN / SSN Details",
          hi: "कर निवास देश (Tax Residency) और विदेशी TIN / SSN विवरण",
          gu: "ટેક્સ રેસિડન્સી દેશ અને વિદેશી TIN / SSN વિગતો"
        },
        detail: {
          en: "Required for mandatory FATCA/CRS compliance.",
          hi: "अनिवार्य FATCA/CRS अनुपालन के लिए आवश्यक।",
          gu: "ફરજિયાત FATCA/CRS નિયમો માટે જરૂરી."
        }
      },
      {
        id: "nri-attest",
        required: false,
        title: {
          en: "IPV / Document Attestation (If Applying from Outside India)",
          hi: "दस्तावेज़ सत्यापन / IPV (यदि भारत के बाहर से आवेदन कर रहे हैं)",
          gu: "દસ્તાવેજ પ્રમાણીકરણ / IPV (જો ભારત બહારથી અરજી કરતા હોવ તો)"
        },
        detail: {
          en: "Attestation by Indian Embassy, Notary Public, or Authorized Overseas Bank.",
          hi: "भारतीय दूतावास, नोटरी पब्लिक या अधिकृत विदेशी बैंक द्वारा सत्यापित।",
          gu: "ભારતીય દૂતાવાસ, નોટરી પબ્લિક અથવા અધિકૃત વિદેશી બેંક દ્વારા પ્રમાણિત."
        }
      }
    ]
  },
  {
    id: "corporate",
    icon: Building2,
    badge: "Non-Individual",
    title: {
      en: "Company / Partnership / LLP",
      hi: "कंपनी / पार्टनरशिप / LLP",
      gu: "કંપની / પાર્ટનરશિપ / LLP"
    },
    subtitle: {
      en: "Corporate & Firm Treasury Mutual Fund Onboarding",
      hi: "कंपनी और फर्म ट्रेजरी निवेश के लिए दस्तावेज़",
      gu: "કંપની અને પેઢીના ટ્રેઝરી રોકાણ માટેના દસ્તાવેજો"
    },
    proTip: {
      en: "Ensure the Board Resolution / Partner Authority Letter explicitly authorizes mutual fund investments and names the authorized signatories.",
      hi: "सुनिश्चित करें कि बोर्ड प्रस्ताव / प्राधिकरण पत्र में म्यूचुअल फंड निवेश की स्पष्ट अनुमति और अधिकृत हस्ताक्षरकर्ताओं के नाम हों।",
      gu: "બોર્ડ ઠરાવ / ઓથોરિટી લેટરમાં મ્યુચ્યુઅલ ફંડ રોકાણની સ્પષ્ટ મંજૂરી અને સહી કરનાર અધિકારીઓના નામ હોવા જરૂરી છે."
    },
    items: [
      {
        id: "corp-pan",
        required: true,
        title: {
          en: "Entity PAN Card & Certificate of Incorporation / Registration",
          hi: "कंपनी/फर्म का पैन कार्ड और निगमन/पंजीकरण प्रमाण पत्र",
          gu: "કંપની/પેઢીનું પાન કાર્ડ અને રજીસ્ટ્રેશન સર્ટિફિકેટ"
        },
        detail: {
          en: "Stamped and signed by Authorized Signatory.",
          hi: "अधिकृत हस्ताक्षरकर्ता द्वारा मुहर और हस्ताक्षरित।",
          gu: "અધિકૃત સહી કરનાર દ્વારા સિક્કા અને સહી સાથે."
        }
      },
      {
        id: "corp-deed",
        required: true,
        title: {
          en: "MOA & AOA (For Company) / Partnership or LLP Deed",
          hi: "MOA और AOA (कंपनी के लिए) / पार्टनरशिप या LLP डीड",
          gu: "MOA અને AOA (કંપની માટે) / પાર્ટનરશિપ અથવા LLP ડીડ"
        },
        detail: {
          en: "Must permit investment of surplus funds.",
          hi: "अधिशेष धनराशि के निवेश का प्रावधान होना चाहिए।",
          gu: "વધારાના ફંડના રોકાણની જોગવાઈ હોવી જોઈએ."
        }
      },
      {
        id: "corp-br",
        required: true,
        title: {
          en: "Board Resolution / Partner Authorization Letter (On Letterhead)",
          hi: "बोर्ड प्रस्ताव / पार्टनर प्राधिकरण पत्र (लेटरहेड पर)",
          gu: "બોર્ડ રિઝોલ્યુશન / પાર્ટનર ઓથોરિટી લેટર (લેટરહેડ પર)"
        },
        detail: {
          en: "Specifying mode of operation and authorized signatories.",
          hi: "संचालन के तरीके और अधिकृत हस्ताक्षरकर्ताओं का उल्लेख सहित।",
          gu: "સંચાલનની રીત અને અધિકૃત સહી કરનારના નામ સાથે."
        }
      },
      {
        id: "corp-bank",
        required: true,
        title: {
          en: "Entity Bank Account Cancelled Cheque & Latest Bank Statement",
          hi: "कंपनी/फर्म बैंक खाते का रद्द चेक और नवीनतम स्टेटमेंट",
          gu: "કંપની/પેઢીના બેંક ખાતાનો રદ કરેલો ચેક અને છેલ્લું સ્ટેટમેન્ટ"
        },
        detail: {
          en: "Account name must match the entity PAN.",
          hi: "बैंक खाते का नाम संस्था के PAN से मेल खाना चाहिए।",
          gu: "બેંક ખાતાનું નામ સંસ્થાના PAN મુજબ હોવું જોઈએ."
        }
      },
      {
        id: "corp-ubo",
        required: true,
        title: {
          en: "UBO Declaration + KYC (PAN & Aadhaar) of Directors / Partners / Signatories",
          hi: "UBO घोषणा पत्र + निदेशकों / भागीदारों / हस्ताक्षरकर्ताओं का PAN व आधार",
          gu: "UBO ડિક્લેરેશન + ડિરેક્ટર્સ / પાર્ટનર્સ / સહી કરનારના PAN અને આધાર"
        },
        detail: {
          en: "Mandatory for anyone holding >10% (Company) or >15% (Partnership) ownership.",
          hi: "10% (कंपनी) या 15% (फर्म) से अधिक हिस्सेदारी वाले सभी व्यक्तियों के लिए अनिवार्य।",
          gu: "૧૦% (કંપની) કે ૧૫% (પેઢી) થી વધુ હિસ્સો ધરાવતા તમામ માટે ફરજિયાત."
        }
      },
      {
        id: "corp-fin",
        required: true,
        title: {
          en: "Latest Audited Balance Sheet / Net Worth Statement",
          hi: "नवीनतम ऑडिटेड बैलेंस शीट / नेट वर्थ विवरण",
          gu: "છેલ્લી ઓડિટેડ બેલેન્સ શીટ / નેટ વર્થ સ્ટેટમેન્ટ"
        },
        detail: {
          en: "Required for CKYC non-individual verification.",
          hi: "CKYC सत्यापन के लिए आवश्यक।",
          gu: "CKYC વેરિફિકેશન માટે જરૂરી."
        }
      }
    ]
  },
  {
    id: "transmission",
    icon: FileHeart,
    badge: "Claim / Nominee",
    title: {
      en: "Transmission (Deceased Claim)",
      hi: "ट्रांसमिशन (मृतक निवेशक दावा)",
      gu: "ટ્રાન્સમિશન (મૃતક રોકાણકાર ક્લેમ)"
    },
    subtitle: {
      en: "Transfer of Units to Surviving Holder, Nominee, or Legal Heir",
      hi: "जीवित सह-धारक, नॉमिनी या कानूनी उत्तराधिकारी को यूनिट्स का हस्तांतरण",
      gu: "હયાત જોઈન્ટ હોલ્ડર, નોમિની અથવા કાયદેસર વારસદારને યુનિટ ટ્રાન્સફર"
    },
    proTip: {
      en: "Before submitting transmission forms, ensure the Claimant/Nominee's own KYC is 'Validated' and their bank mandate is ready.",
      hi: "ट्रांसमिशन फॉर्म जमा करने से पहले सुनिश्चित करें कि दावेदार/नॉमिनी का स्वयं का KYC 'Validated' है।",
      gu: "ટ્રાન્સમિશન ફોર્મ જમા કરતા પહેલા ખાતરી કરો કે ક્લેમ કરનાર/નોમિનીનું પોતાનું KYC 'Validated' છે."
    },
    items: [
      {
        id: "tr-death",
        required: true,
        title: {
          en: "Death Certificate of Deceased Holder (Notarized / Gazetted Attested)",
          hi: "मृतक धारक का मृत्यु प्रमाण पत्र (नोटरी या राजपत्रित अधिकारी द्वारा सत्यापित)",
          gu: "મૃતક ખાતેદારનું મરણ પ્રમાણપત્ર (નોટરી અથવા ગેઝેટેડ ઓફિસર દ્વારા પ્રમાણિત)"
        },
        detail: {
          en: "Issued by Municipal Corporation / Competent Authority.",
          hi: "नगर निगम या सक्षम प्राधिकारी द्वारा जारी।",
          gu: "મ્યુનિસિપલ કોર્પોરેશન અથવા સક્ષમ સત્તાધિકારી દ્વારા ઈશ્યુ થયેલ."
        }
      },
      {
        id: "tr-kyc",
        required: true,
        title: {
          en: "Claimant / Nominee PAN Card, Aadhaar Card & KYC Proof",
          hi: "दावेदार / नॉमिनी का पैन कार्ड, आधार कार्ड और KYC प्रमाण",
          gu: "ક્લેમ કરનાર / નોમિનીનું પાન કાર્ડ, આધાર કાર્ડ અને KYC પુરાવો"
        },
        detail: {
          en: "Mandatory for all surviving holders / nominees receiving units.",
          hi: "यूनिट प्राप्त करने वाले सभी जीवित धारकों / नॉमिनी के लिए अनिवार्य।",
          gu: "યુનિટ મેળવનાર તમામ હયાત ખાતેદારો / નોમિની માટે ફરજિયાત."
        }
      },
      {
        id: "tr-bank",
        required: true,
        title: {
          en: "Claimant's Cancelled Cheque + Bank Attestation of Signature",
          hi: "दावेदार का रद्द चेक + बैंक द्वारा हस्ताक्षर सत्यापन",
          gu: "ક્લેમ કરનારનો રદ કરેલો ચેક + બેંક દ્વારા સહીનું પ્રમાણીકરણ"
        },
        detail: {
          en: "Bank manager attestation is required on the transmission annexure.",
          hi: "ट्रांसमिशन फॉर्म पर बैंक प्रबंधक द्वारा हस्ताक्षर सत्यापन आवश्यक है।",
          gu: "ટ્રાન્સમિશન ફોર્મ પર બેંક મેનેજર દ્વારા સહીનું પ્રમાણીકરણ જરૂરી છે."
        }
      },
      {
        id: "tr-form",
        required: true,
        title: {
          en: "Signed Transmission Request Form (T1 / T2 / T3 as applicable)",
          hi: "हस्ताक्षरित ट्रांसमिशन अनुरोध फॉर्म (T1 / T2 / T3 लागू अनुसार)",
          gu: "સહી કરેલું ટ્રાન્સમિશન રિક્વેસ્ટ ફોર્મ (લાગુ પડતું T1 / T2 / T3)"
        },
        detail: {
          en: "T1: Joint Holder | T2: Registered Nominee | T3: Legal Heir (No Nominee).",
          hi: "T1: संयुक्त धारक | T2: पंजीकृत नॉमिनी | T3: कानूनी उत्तराधिकारी (बिना नॉमिनी)।",
          gu: "T1: જોઈન્ટ હોલ્ડર | T2: રજીસ્ટર્ડ નોમિની | T3: કાયદેસર વારસદાર (નોમિની વગર)."
        }
      },
      {
        id: "tr-legal",
        required: false,
        title: {
          en: "Indemnity Bond, Affidavit & Legal Heir Certificate (Only if NO Nominee)",
          hi: "क्षतिपूर्ति बॉन्ड, शपथ पत्र और कानूनी उत्तराधिकारी प्रमाण पत्र (केवल बिना नॉमिनी के)",
          gu: "ઇન્ડેમ્નિટી બોન્ડ, એફિડેવિટ અને વારસાઈ પ્રમાણપત્ર (ફક્ત નોમિની ન હોય તો)"
        },
        detail: {
          en: "Not needed if a valid Nominee or Joint Holder is already registered.",
          hi: "यदि नॉमिनी या संयुक्त धारक पहले से पंजीकृत है तो आवश्यक नहीं।",
          gu: "જો નોમિની કે જોઈન્ટ હોલ્ડર પહેલેથી નોંધાયેલ હોય તો જરૂરી નથી."
        }
      }
    ]
  },
  {
    id: "modification",
    icon: RefreshCw,
    badge: "Service / Update",
    title: {
      en: "Bank / Nominee / Re-KYC Update",
      hi: "बैंक / नॉमिनी / Re-KYC अपडेट",
      gu: "બેંક / નોમિની / Re-KYC અપડેટ"
    },
    subtitle: {
      en: "Change of Bank Mandate, Nomination Update & KRA Re-KYC",
      hi: "बैंक खाता बदलना, नॉमिनी जोड़ना और KRA Re-KYC",
      gu: "બેંક ખાતું બદલવું, નોમિની ઉમેરવા અને KRA Re-KYC"
    },
    proTip: {
      en: "When changing bank mandate without the old bank cheque, attach an old bank passbook/statement (not older than 3 months) + new bank cancelled cheque.",
      hi: "पुराने बैंक का चेक न होने पर, पुराने बैंक का 3 महीने के भीतर का स्टेटमेंट/पासबुक + नए बैंक का रद्द चेक संलग्न करें।",
      gu: "જૂની બેંકનો ચેક ન હોય તો, જૂની બેંકનું ૩ મહિનાની અંદરનું સ્ટેટમેન્ટ/પાસબુક + નવી બેંકનો રદ કરેલો ચેક જોડો."
    },
    items: [
      {
        id: "mod-pan-aadhaar",
        required: true,
        title: {
          en: "Self-Attested PAN Card & Aadhaar Card Copy",
          hi: "स्व-सत्यापित पैन कार्ड और आधार कार्ड की प्रति",
          gu: "સ્વ-પ્રમાણિત પાન કાર્ડ અને આધાર કાર્ડની નકલ"
        },
        detail: {
          en: "Required for KRA Re-KYC and identity verification.",
          hi: "KRA Re-KYC और पहचान सत्यापन के लिए अनिवार्य।",
          gu: "KRA Re-KYC અને ઓળખ ચકાસણી માટે ફરજિયાત."
        }
      },
      {
        id: "mod-new-bank",
        required: false,
        title: {
          en: "New Bank Cancelled Cheque (With Pre-Printed Name)",
          hi: "नए बैंक खाते का रद्द चेक (नाम छपा हुआ)",
          gu: "નવા બેંક ખાતાનો રદ કરેલો ચેક (નામ છપાયેલો)"
        },
        detail: {
          en: "Required only if adding or changing bank mandate.",
          hi: "केवल नया बैंक खाता जोड़ने या बदलने पर आवश्यक।",
          gu: "ફક્ત નવું બેંક ખાતું ઉમેરવા કે બદલવા માટે જરૂરી."
        }
      },
      {
        id: "mod-old-bank",
        required: false,
        title: {
          en: "Old Registered Bank Proof (Cancelled Cheque or Latest Statement)",
          hi: "पुराने पंजीकृत बैंक का प्रमाण (रद्द चेक या नवीनतम स्टेटमेंट)",
          gu: "જૂના રજીસ્ટર્ડ બેંક ખાતાનો પુરાવો (રદ કરેલો ચેક અથવા છેલ્લું સ્ટેટમેન્ટ)"
        },
        detail: {
          en: "Required by AMCs for Change of Bank Mandate security verification.",
          hi: "बैंक परिवर्तन के सुरक्षा सत्यापन के लिए आवश्यक।",
          gu: "બેંક બદલવાની સુરક્ષા ચકાસણી માટે જરૂરી."
        }
      },
      {
        id: "mod-nominee",
        required: false,
        title: {
          en: "Nominee Name, DOB, Share % & ID Number (PAN/Aadhaar)",
          hi: "नॉमिनी का नाम, जन्म तिथि, हिस्सा % और पहचान नंबर (PAN/आधार)",
          gu: "નોમિનીનું નામ, જન્મ તારીખ, હિસ્સો % અને ઓળખ નંબર (PAN/આધાર)"
        },
        detail: {
          en: "Up to 3 nominees can be added with total allocation = 100%.",
          hi: "अधिकतम 3 नॉमिनी जोड़े जा सकते हैं (कुल हिस्सा = 100%)।",
          gu: "વધુમાં વધુ ૩ નોમિની ઉમેરી શકાય છે (કુલ હિસ્સો = ૧૦૦%)."
        }
      },
      {
        id: "mod-form",
        required: true,
        title: {
          en: "Signed Common Transaction / KYC Modification Form",
          hi: "हस्ताक्षरित सामान्य सेवा / KYC संशोधन फॉर्म",
          gu: "સહી કરેલું કોમન સર્વિસ / KYC સુધારા ફોર્મ"
        },
        detail: {
          en: "Must be signed by all joint holders (if mode is Joint).",
          hi: "संयुक्त खाता (Joint) होने पर सभी धारकों के हस्ताक्षर अनिवार्य हैं।",
          gu: "જોઈન્ટ ખાતું હોય તો તમામ ખાતેદારોની સહી ફરજિયાત છે."
        }
      }
    ]
  }
];

const KycChecklists = () => {
  const { request } = useApi();

  const [selectedCategoryId, setSelectedCategoryId] = useState("individual");
  const [lang, setLang] = useState("en");
  const [checkedItems, setCheckedItems] = useState({});
  const [onlyPendingInShare, setOnlyPendingInShare] = useState(false);

  // Unified CRM Client / Prospect Input State
  const [clients, setClients] = useState([]);
  const [investorInput, setInvestorInput] = useState("");
  const [selectedClient, setSelectedClient] = useState(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [copiedRecently, setCopiedRecently] = useState(false);

  const dropdownRef = useRef(null);

  useEffect(() => {
    let isMounted = true;
    const loadClients = async () => {
      try {
        const res = await request("/clients/");
        if (isMounted && res?.success) {
          setClients(res.data || []);
        }
      } catch (err) {
        console.error("Failed to fetch clients for KYC Checklists:", err);
      }
    };
    loadClients();
    return () => {
      isMounted = false;
    };
  }, [request]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const activeCategory = useMemo(
    () =>
      CHECKLIST_CATEGORIES.find((c) => c.id === selectedCategoryId) ||
      CHECKLIST_CATEGORIES[0],
    [selectedCategoryId]
  );

  const filteredClients = useMemo(() => {
    const q = investorInput.trim().toLowerCase();
    if (!q) return clients.slice(0, 25);
    return clients
      .filter(
        (c) =>
          c.name?.toLowerCase().includes(q) ||
          c.pan?.toLowerCase().includes(q)
      )
      .slice(0, 25);
  }, [clients, investorInput]);

  const effectiveClientName = selectedClient?.name || investorInput.trim();
  const clientPhoneRaw =
    selectedClient?.contactDetails?.phoneNo || selectedClient?.phone || "";

  const stats = useMemo(() => {
    const total = activeCategory.items.length;
    const received = activeCategory.items.filter(
      (item) => !!checkedItems[item.id]
    ).length;
    const pending = total - received;
    return { total, received, pending };
  }, [activeCategory, checkedItems]);

  const handleSelectClient = (client) => {
    setSelectedClient(client);
    setInvestorInput(client.name);
    setIsDropdownOpen(false);
  };

  const handleClearInvestor = () => {
    setSelectedClient(null);
    setInvestorInput("");
  };

  const toggleItem = (itemId) => {
    setCheckedItems((prev) => ({
      ...prev,
      [itemId]: !prev[itemId]
    }));
  };

  const resetCurrentChecklist = () => {
    setCheckedItems((prev) => {
      const next = { ...prev };
      activeCategory.items.forEach((item) => {
        delete next[item.id];
      });
      return next;
    });
    toast.success("Checklist reset");
  };

  const buildChecklistMessage = () => {
    const itemsToInclude = onlyPendingInShare
      ? activeCategory.items.filter((item) => !checkedItems[item.id])
      : activeCategory.items;

    const lines = [
      `*${UI_TEXT.header[lang]}*`,
      effectiveClientName
        ? `${UI_TEXT.preparedFor[lang]}: *${effectiveClientName}*`
        : null,
      `${UI_TEXT.categoryLabel[lang]}: *${activeCategory.title[lang]}*`,
      `(${
        onlyPendingInShare
          ? UI_TEXT.pendingOnlyNote[lang]
          : UI_TEXT.allDocsNote[lang]
      })`,
      ``
    ].filter((line) => line !== null);

    if (itemsToInclude.length === 0) {
      lines.push(
        lang === "hi"
          ? "✅ सभी आवश्यक दस्तावेज़ प्राप्त हो चुके हैं।"
          : lang === "gu"
          ? "✅ તમામ જરૂરી દસ્તાવેજો પ્રાપ્ત થઈ ગયા છે."
          : "✅ All required documents have been received."
      );
    } else {
      itemsToInclude.forEach((item, index) => {
        const isDone = !!checkedItems[item.id];
        const statusMark = isDone ? "✅" : "◻️";
        const tag = item.required
          ? `[${UI_TEXT.mandatory[lang]}]`
          : `[${UI_TEXT.conditional[lang]}]`;
        lines.push(`${statusMark} *${index + 1}. ${item.title[lang]}* ${tag}`);
        lines.push(`   _${item.detail[lang]}_`);
      });
    }

    lines.push(``);
    lines.push(`💡 _${activeCategory.proTip[lang]}_`);
    lines.push(``);
    lines.push(UI_TEXT.footer[lang]);

    return lines.join("\n");
  };

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(buildChecklistMessage());
      setCopiedRecently(true);
      toast.success(`Checklist copied in ${lang.toUpperCase()}`);
      setTimeout(() => setCopiedRecently(false), 2000);
    } catch {
      toast.error("Unable to copy to clipboard");
    }
  };

  const handleSendWhatsApp = () => {
    const encoded = encodeURIComponent(buildChecklistMessage());
    const phone = clientPhoneRaw.replace(/\D/g, "");
    const url =
      phone && phone.length >= 10
        ? `https://wa.me/${phone.length === 10 ? `91${phone}` : phone}?text=${encoded}`
        : `https://wa.me/?text=${encoded}`;

    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handlePrintChecklist = () => {
    const printWindow = window.open("", "_blank", "width=940,height=840");
    if (!printWindow) {
      toast.error("Please allow pop-ups to print the document checklist.");
      return;
    }

    const itemsToPrint = onlyPendingInShare
      ? activeCategory.items.filter((item) => !checkedItems[item.id])
      : activeCategory.items;

    const clientLabel = effectiveClientName || "Valued Investor";
    const panLabel = selectedClient?.pan ? `PAN: ${selectedClient.pan}` : "";
    const dateStr = new Date().toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
    const resolvedLogoUrl = new URL(Logo, window.location.origin).href;

    const rowsHtml = itemsToPrint
      .map((item, idx) => {
        const isDone = !!checkedItems[item.id];
        return `
          <tr>
            <td class="status-cell">${isDone ? "☑" : "☐"}</td>
            <td class="doc-cell">
              <div class="doc-title">${idx + 1}. ${item.title[lang]}</div>
              <div class="doc-detail">${item.detail[lang]}</div>
            </td>
            <td class="req-cell">
              <span class="req-pill ${item.required ? "req-mand" : "req-cond"}">
                ${item.required ? UI_TEXT.mandatory[lang] : UI_TEXT.conditional[lang]}
              </span>
            </td>
          </tr>
        `;
      })
      .join("");

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8" />
          <title>${activeCategory.title[lang]} - Dalal Investments</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&display=swap');
            @page { size: A4 portrait; margin: 11mm 13mm; }
            * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; color-adjust: exact !important; }
            body { font-family: 'Sora', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; margin: 0; padding: 0; font-size: 11px; line-height: 1.4; background: #ffffff; }
            .page-wrap { width: 100%; max-width: 780px; margin: 0 auto; }
            .header { display: flex; justify-content: space-between; align-items: center; background: #1e293b; color: #ffffff; padding: 11px 15px; border-radius: 6px; border-bottom: 3px solid #0284c7; margin-bottom: 12px; }
            .brand-left { display: flex; align-items: center; gap: 10px; }
            .brand-logo { height: 36px; width: auto; object-fit: contain; }
            .brand-title { font-family: Georgia, serif; font-size: 16px; font-weight: 700; letter-spacing: 0.3px; color: #ffffff; }
            .brand-sub { font-size: 9.5px; color: #bae6fd; margin-top: 2px; }
            .meta-right { text-align: right; font-size: 10px; color: #e2e8f0; }
            .meta-strip { background: #f8fafc; border: 1px solid #cbd5e1; border-left: 4px solid #0284c7; border-radius: 6px; padding: 10px 14px; margin-bottom: 12px; display: flex; justify-content: space-between; align-items: center; }
            .eyebrow { font-size: 8.5px; text-transform: uppercase; letter-spacing: 0.6px; color: #64748b; font-weight: 700; }
            .investor-name { font-size: 14px; font-weight: 700; color: #0f172a; margin-top: 2px; }
            .cat-badge { display: inline-block; background: #e0f2fe; color: #0369a1; border: 1px solid #bae6fd; padding: 3px 9px; border-radius: 4px; font-size: 10px; font-weight: 700; }
            table { width: 100%; border-collapse: collapse; border: 1px solid #cbd5e1; }
            th { background: #f1f5f9; text-align: left; padding: 7px 10px; font-size: 9.5px; text-transform: uppercase; letter-spacing: 0.5px; color: #475569; border-bottom: 1px solid #cbd5e1; }
            .status-cell { width: 44px; text-align: center; font-size: 15px; padding: 8px; border-bottom: 1px solid #e2e8f0; border-right: 1px solid #e2e8f0; }
            .doc-cell { padding: 8px 10px; border-bottom: 1px solid #e2e8f0; border-right: 1px solid #e2e8f0; }
            .doc-title { font-size: 11px; font-weight: 700; color: #0f172a; }
            .doc-detail { font-size: 9.5px; color: #475569; margin-top: 2px; }
            .req-cell { width: 105px; text-align: right; padding: 8px 10px; border-bottom: 1px solid #e2e8f0; white-space: nowrap; }
            .req-pill { font-size: 9px; font-weight: 700; padding: 2.5px 7px; border-radius: 4px; }
            .req-mand { background: #e0f2fe; color: #0369a1; }
            .req-cond { background: #f1f5f9; color: #475569; }
            .tip-box { margin-top: 12px; padding: 8px 12px; background: #f0f9ff; border: 1px solid #bae6fd; border-left: 3px solid #0284c7; border-radius: 4px; font-size: 10px; color: #0c4a6e; }
            .footer { margin-top: 16px; font-size: 9px; color: #64748b; border-top: 1px solid #e2e8f0; padding-top: 8px; }
          </style>
        </head>
        <body>
          <div class="page-wrap">
            <div class="header">
              <div class="brand-left">
                <img src="${resolvedLogoUrl}" alt="Dalal Investments" class="brand-logo" />
                <div>
                  <div class="brand-title">Dalal Investments</div>
                  <div class="brand-sub">Private Wealth Desk • Client Onboarding & KYC Checklist</div>
                </div>
              </div>
              <div class="meta-right">
                <div><strong>Date:</strong> ${dateStr}</div>
                ${panLabel ? `<div>${panLabel}</div>` : ""}
              </div>
            </div>

            <div class="meta-strip">
              <div>
                <div class="eyebrow">${UI_TEXT.preparedFor[lang]}</div>
                <div class="investor-name">${clientLabel}</div>
              </div>
              <div style="text-align:right;">
                <div class="cat-badge">${activeCategory.title[lang]}</div>
                <div style="font-size:9.5px;color:#475569;margin-top:4px;">
                  ${onlyPendingInShare ? UI_TEXT.pendingOnlyNote[lang] : UI_TEXT.allDocsNote[lang]}
                </div>
              </div>
            </div>

            <table>
              <thead>
                <tr>
                  <th style="text-align:center;">Check</th>
                  <th>Document & Compliance Notes</th>
                  <th style="text-align:right;">Requirement</th>
                </tr>
              </thead>
              <tbody>${rowsHtml}</tbody>
            </table>

            <div class="tip-box">
              <strong>Advisor Compliance Note:</strong> ${activeCategory.proTip[lang]}
            </div>
            <div class="footer">${UI_TEXT.footer[lang]}</div>
          </div>

          <script>
            window.onload = function() {
              setTimeout(function() { window.print(); }, 250);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="kyc-sora-root w-full space-y-4 lg:space-y-6">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        .kyc-sora-root,
        .kyc-sora-root * {
          font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
        }
        .kyc-sora-root .font-mono,
        .kyc-sora-root .tabular-nums {
          font-variant-numeric: tabular-nums;
        }
      `}</style>

      {/* MOBILE COMPACT HEADER + LANGUAGE SWITCHER (< lg) */}
      <div className="lg:hidden flex items-center justify-between gap-2 select-none">
        <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
          {CHECKLIST_CATEGORIES.length} Checklist Types
        </span>
        <div className="inline-flex items-center rounded-xl border border-slate-200/90 dark:border-white/[0.08] bg-[#F6F8FA] dark:bg-[#121620] p-0.5 shrink-0">
          {LANGUAGES.map((item) => (
            <button
              key={item.code}
              type="button"
              onClick={() => setLang(item.code)}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-colors touch-manipulation cursor-pointer ${
                lang === item.code
                  ? "bg-white dark:bg-[#1B2230] text-sky-700 dark:text-sky-400 shadow-2xs"
                  : "text-slate-500 dark:text-slate-400"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* DESKTOP SUBORDINATE TAB HEADER (>= lg) */}
      <div className="hidden lg:block">
        <TabHeader
          kicker="Onboarding & Compliance"
          title="KYC & Document"
          accent="Checklists"
          description="Generate multilingual document checklists for Individual, Minor, HUF, NRI, Corporate, and Transmission requests."
          actions={
            <div className="inline-flex items-center rounded-md border border-slate-300 dark:border-white/[0.09] bg-white dark:bg-[#16161A] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] p-0.5">
              {LANGUAGES.map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setLang(item.code)}
                  className={`px-3 py-1 rounded text-xs font-semibold transition-colors cursor-pointer ${
                    lang === item.code
                      ? "bg-sky-600 dark:bg-zinc-100 text-white dark:text-zinc-950"
                      : "text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          }
        />
      </div>

      {/* =================================================================== */}
      {/* EXPLICIT FLEX MASTER-DETAIL WORKSPACE (LEFT RAIL + FLEX-1 CONTENT)  */}
      {/* =================================================================== */}
      <div className="flex flex-col lg:flex-row gap-6 items-start w-full">
        {/* LEFT SIDEBAR: INVESTOR / REQUEST CATEGORY SIDE TABS (Fixed 288px) */}
        <aside
          aria-label="Investor Request Categories"
          className="w-full lg:w-72 shrink-0 lg:sticky lg:top-6 space-y-2"
        >
          <div className="hidden lg:flex items-center justify-between px-1 pb-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
              Investor / Request Type
            </span>
            <span className="text-[10px] font-semibold text-slate-400 dark:text-zinc-500 tabular-nums">
              {CHECKLIST_CATEGORIES.length} Types
            </span>
          </div>

          <div
            role="tablist"
            className="flex lg:flex-col gap-1.5 overflow-x-auto no-scrollbar lg:overflow-visible pb-1 lg:pb-0"
          >
            {CHECKLIST_CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const isSelected = selectedCategoryId === cat.id;
              const catCheckedCount = cat.items.filter(
                (i) => !!checkedItems[i.id]
              ).length;

              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedCategoryId(cat.id)}
                  className={`shrink-0 lg:shrink w-auto lg:w-full px-3.5 py-2.5 rounded-xl lg:rounded-md border text-left transition-all touch-manipulation active:scale-[0.98] cursor-pointer outline-none flex items-center justify-between gap-2.5 ${
                    isSelected
                      ? "bg-sky-50/90 dark:bg-sky-400/[0.08] border-sky-600 dark:border-sky-400/50 border-l-[3px]"
                      : "bg-white hover:bg-slate-50 dark:bg-[#16161A] dark:hover:bg-[#1D1D23] border-slate-200 dark:border-white/[0.09] dark:hover:border-white/[0.18] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)]"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-7 h-7 rounded flex items-center justify-center shrink-0 ${
                        isSelected
                          ? "bg-sky-600 text-white dark:bg-sky-400/20 dark:text-sky-300"
                          : "bg-slate-100 dark:bg-white/[0.05] text-slate-500 dark:text-zinc-400"
                      }`}
                    >
                      <Icon size={14} strokeWidth={2.2} />
                    </div>

                    <div className="min-w-0">
                      <div
                        className={`text-xs font-bold leading-snug truncate ${
                          isSelected
                            ? "text-slate-950 dark:text-zinc-100"
                            : "text-slate-700 dark:text-zinc-300"
                        }`}
                      >
                        {cat.title[lang]}
                      </div>
                      <div className="hidden lg:block text-[10px] text-slate-400 dark:text-zinc-500 truncate">
                        {cat.badge}
                      </div>
                    </div>
                  </div>

                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold tabular-nums shrink-0 ${
                      catCheckedCount > 0
                        ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                        : isSelected
                        ? "bg-sky-600/10 text-sky-700 dark:bg-sky-400/15 dark:text-sky-300"
                        : "bg-slate-100 dark:bg-white/[0.05] text-slate-500 dark:text-zinc-400"
                    }`}
                  >
                    {catCheckedCount > 0
                      ? `${catCheckedCount}/${cat.items.length}`
                      : `${cat.items.length}`}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* RIGHT MAIN WORKSPACE: CLIENT ACTION BAR + CHECKLIST LEDGER (Full Remaining Width) */}
        <section className="flex-1 w-full min-w-0 space-y-4">
          {/* TOP ACTION BAR: CLIENT PICKER & EXPORT CONTROLS */}
          <div
            ref={dropdownRef}
            className="bg-white dark:bg-[#16161A] border border-slate-200 dark:border-white/[0.09] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] rounded-xl lg:rounded-md p-3.5 sm:p-4"
          >
            <div className="flex flex-col xl:flex-row xl:items-center gap-3">
              {/* Searchable CRM Client / Prospect Input */}
              <div className="relative flex-1 min-w-[240px]">
                <div
                  onClick={() => setIsDropdownOpen(true)}
                  className={`flex items-center gap-2.5 px-3.5 py-2 rounded-md bg-slate-50/70 dark:bg-[#09090B] dark:shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)] border transition-colors ${
                    selectedClient
                      ? "border-sky-600 dark:border-sky-400"
                      : "border-slate-300 dark:border-white/[0.12] focus-within:border-sky-600 dark:focus-within:border-sky-400"
                  }`}
                >
                  <Search className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                  <input
                    type="text"
                    value={investorInput}
                    onFocus={() => setIsDropdownOpen(true)}
                    onChange={(e) => {
                      setInvestorInput(e.target.value);
                      if (selectedClient) setSelectedClient(null);
                      setIsDropdownOpen(true);
                    }}
                    placeholder="Personalize for CRM client or type prospect name..."
                    className="w-full min-w-0 bg-transparent text-xs sm:text-sm font-semibold text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 placeholder:font-normal focus:outline-none"
                  />

                  {selectedClient && (
                    <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded bg-sky-50 dark:bg-sky-400/10 text-[10px] font-bold text-sky-700 dark:text-sky-300 border border-sky-200/70 dark:border-sky-400/30 shrink-0">
                      <UserCheck className="w-3 h-3" />
                      {selectedClient.pan || "CRM"}
                    </span>
                  )}

                  {investorInput ? (
                    <button
                      type="button"
                      onClick={handleClearInvestor}
                      className="p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-zinc-100 cursor-pointer shrink-0"
                      aria-label="Clear"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </div>

                {isDropdownOpen && filteredClients.length > 0 && (
                  <div className="absolute z-30 mt-1 w-full max-h-60 overflow-y-auto rounded-md bg-white dark:bg-gradient-to-b dark:from-[#1A1A1F] dark:to-[#121215] border border-slate-300 dark:border-white/[0.11] shadow-xl dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_10px_28px_-10px_rgba(0,0,0,0.9)] divide-y divide-slate-100 dark:divide-white/[0.06]">
                    {filteredClients.map((client) => (
                      <button
                        key={client._id}
                        type="button"
                        onClick={() => handleSelectClient(client)}
                        className="w-full px-3.5 py-2.5 text-left hover:bg-sky-50 dark:hover:bg-white/[0.04] flex items-center justify-between gap-2 transition-colors cursor-pointer"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-900 dark:text-zinc-100 truncate">
                            {client.name}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                            {client.pan || "PAN N/A"}
                            {client.contactDetails?.phoneNo
                              ? ` • ${client.contactDetails.phoneNo}`
                              : ""}
                          </p>
                        </div>
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-sky-50 dark:bg-sky-400/[0.08] text-sky-700 dark:text-sky-300 border border-sky-200/70 dark:border-sky-400/35 shrink-0">
                          {client.riskTier || client.riskProfile || "Client"}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Dispatch Actions */}
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <label className="inline-flex items-center gap-2 px-3 py-2 rounded-md bg-slate-50 dark:bg-[#09090B] border border-slate-200 dark:border-white/[0.08] text-xs font-semibold text-slate-700 dark:text-zinc-300 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={onlyPendingInShare}
                    onChange={(e) => setOnlyPendingInShare(e.target.checked)}
                    className="w-3.5 h-3.5 accent-sky-600 cursor-pointer"
                  />
                  <span>Pending only ({stats.pending})</span>
                </label>

                <button
                  type="button"
                  onClick={handleSendWhatsApp}
                  className="inline-flex items-center justify-center gap-1.5 py-2 px-3.5 rounded-md bg-sky-600 hover:bg-sky-700 dark:bg-sky-500 dark:hover:bg-sky-600 text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Send size={13} />
                  <span>
                    {clientPhoneRaw
                      ? `WhatsApp (${selectedClient.name.split(" ")[0]})`
                      : "WhatsApp"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyText}
                  className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-md bg-white hover:bg-sky-50/70 dark:bg-[#1D1D23] dark:hover:bg-[#24242C] text-slate-800 dark:text-zinc-200 border border-slate-300 dark:border-white/[0.09] dark:hover:border-white/[0.18] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] text-xs font-semibold transition-colors cursor-pointer"
                >
                  {copiedRecently ? (
                    <>
                      <Check size={13} className="text-emerald-500" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy size={13} className="text-sky-600 dark:text-sky-400" />
                      <span>Copy</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handlePrintChecklist}
                  className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-md bg-white hover:bg-sky-50/70 dark:bg-[#1D1D23] dark:hover:bg-[#24242C] text-slate-800 dark:text-zinc-200 border border-slate-300 dark:border-white/[0.09] dark:hover:border-white/[0.18] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Printer size={13} className="text-cyan-600 dark:text-cyan-400" />
                  <span>Print Slip</span>
                </button>
              </div>
            </div>
          </div>

          {/* CATEGORY HEADER & VERIFICATION STATUS */}
          <div className="bg-white dark:bg-[#16161A] border border-slate-200 dark:border-white/[0.09] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] rounded-md p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-sky-50 dark:bg-sky-400/[0.08] text-sky-700 dark:text-sky-300 rounded border border-sky-200/70 dark:border-sky-400/35">
                  {activeCategory.badge}
                </span>
                <span className="text-xs font-semibold tabular-nums text-slate-500 dark:text-zinc-400">
                  • {stats.received} of {stats.total} Verified
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-zinc-100">
                {activeCategory.title[lang]}
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                {activeCategory.subtitle[lang]}
              </p>
            </div>

            {stats.received > 0 && (
              <button
                type="button"
                onClick={resetCurrentChecklist}
                className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold text-slate-600 dark:text-zinc-300 bg-slate-100 dark:bg-white/[0.05] hover:bg-slate-200 dark:hover:bg-white/[0.1] border border-transparent dark:border-white/[0.08] transition-colors cursor-pointer shrink-0"
              >
                <RotateCcw size={13} />
                <span>Reset Checks</span>
              </button>
            )}
          </div>

          {/* ADVISOR COMPLIANCE NOTE */}
          <div className="bg-sky-50/90 dark:bg-sky-400/[0.08] border border-sky-300 dark:border-sky-400/35 rounded-md p-4 flex items-start gap-3">
            <ShieldAlert
              size={17}
              className="text-sky-600 dark:text-sky-300 shrink-0 mt-0.5"
            />
            <div className="text-xs text-sky-950 dark:text-zinc-100 leading-relaxed">
              <span className="font-bold uppercase tracking-wider text-[10px] text-sky-700 dark:text-sky-300 block mb-0.5">
                Advisor Compliance Check
              </span>
              {activeCategory.proTip[lang]}
            </div>
          </div>

          {/* INTERACTIVE DOCUMENT LIST */}
          <div className="bg-white dark:bg-[#16161A] border border-slate-200 dark:border-white/[0.09] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] rounded-md divide-y divide-slate-200/80 dark:divide-white/[0.06] overflow-hidden">
            {activeCategory.items.map((item, idx) => {
              const isChecked = !!checkedItems[item.id];

              return (
                <div
                  key={item.id}
                  onClick={() => toggleItem(item.id)}
                  className={`p-4 sm:px-5 sm:py-4 flex items-start gap-3.5 transition-colors cursor-pointer select-none ${
                    isChecked
                      ? "bg-emerald-50/40 dark:bg-emerald-400/[0.05]"
                      : "hover:bg-slate-50/80 dark:hover:bg-white/[0.03]"
                  }`}
                >
                  <button
                    type="button"
                    aria-label={isChecked ? "Mark pending" : "Mark received"}
                    className="mt-0.5 shrink-0 focus:outline-none"
                  >
                    {isChecked ? (
                      <CheckCircle2
                        size={19}
                        className="text-emerald-600 dark:text-emerald-400"
                      />
                    ) : (
                      <Circle
                        size={19}
                        className="text-slate-300 dark:text-zinc-600"
                      />
                    )}
                  </button>

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`text-xs sm:text-sm font-bold leading-snug ${
                          isChecked
                            ? "line-through text-slate-400 dark:text-zinc-500"
                            : "text-slate-900 dark:text-zinc-100"
                        }`}
                      >
                        {idx + 1}. {item.title[lang]}
                      </span>

                      <span
                        className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded shrink-0 ${
                          item.required
                            ? "bg-sky-50 dark:bg-sky-400/[0.08] text-sky-700 dark:text-sky-300 border border-sky-200/70 dark:border-sky-400/35"
                            : "bg-slate-100 dark:bg-white/[0.05] text-slate-500 dark:text-zinc-400 border border-slate-200/70 dark:border-white/[0.08]"
                        }`}
                      >
                        {item.required
                          ? UI_TEXT.mandatory[lang]
                          : UI_TEXT.conditional[lang]}
                      </span>
                    </div>

                    <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
                      {item.detail[lang]}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};

export default KycChecklists;