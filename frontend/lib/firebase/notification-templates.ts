export type SupportedLanguage = 'en' | 'hi' | 'te';

export interface NotificationTemplate {
  title: string;
  body: string;
  link?: string;
}

export type NotificationEventType = 
  | 'USER_REGISTERED'
  | 'COMPLAINT_REGISTERED'
  | 'COMPLAINT_ACKNOWLEDGED'
  | 'COMPLAINT_ASSIGNED'
  | 'COMPLAINT_IN_PROGRESS'
  | 'COMPLAINT_WAITING_FOR_INFORMATION'
  | 'COMPLAINT_RESOLVED'
  | 'COMPLAINT_CLOSED'
  | 'COMPLAINT_REOPENED'
  | 'NEW_LOGIN'
  | 'PASSWORD_CHANGED'
  | 'APPLICATION_SUBMITTED'
  | 'APPLICATION_APPROVED'
  | 'APPLICATION_REJECTED'
  | 'HEALTHCARE_UPDATE'
  | 'IMPORTANT_SERVICE_ALERT';

export const NOTIFICATION_TEMPLATES: Record<NotificationEventType, Record<SupportedLanguage, NotificationTemplate>> = {
  USER_REGISTERED: {
    en: { title: 'Welcome to BharatSetu', body: 'Your registration was successful. Welcome aboard!', link: '/dashboard' },
    hi: { title: 'भारतसेतु में आपका स्वागत है', body: 'आपका पंजीकरण सफल रहा। आपका स्वागत है!', link: '/dashboard' },
    te: { title: 'భారత్‌సేతుకు స్వాగతం', body: 'మీ నమోదు విజయవంతమైంది. స్వాగతం!', link: '/dashboard' },
  },
  COMPLAINT_REGISTERED: {
    en: { title: 'Complaint Registered', body: 'Your complaint {ticketNumber} has been registered successfully.', link: '/complaints/{complaintId}' },
    hi: { title: 'शिकायत दर्ज की गई', body: 'आपकी शिकायत {ticketNumber} सफलतापूर्वक दर्ज की गई है।', link: '/complaints/{complaintId}' },
    te: { title: 'ఫిర్యాదు నమోదు చేయబడింది', body: 'మీ ఫిర్యాదు {ticketNumber} విజయవంతంగా నమోదు చేయబడింది.', link: '/complaints/{complaintId}' },
  },
  COMPLAINT_ACKNOWLEDGED: {
    en: { title: 'Complaint Acknowledged', body: 'Your complaint {ticketNumber} has been acknowledged.', link: '/complaints/{complaintId}' },
    hi: { title: 'शिकायत प्राप्त की गई', body: 'आपकी शिकायत {ticketNumber} प्राप्त कर ली गई है।', link: '/complaints/{complaintId}' },
    te: { title: 'ఫిర్యాదు స్వీకరించబడింది', body: 'మీ ఫిర్యాదు {ticketNumber} స్వీకరించబడింది.', link: '/complaints/{complaintId}' },
  },
  COMPLAINT_ASSIGNED: {
    en: { title: 'Complaint Assigned', body: 'Your complaint {ticketNumber} has been assigned to an official.', link: '/complaints/{complaintId}' },
    hi: { title: 'शिकायत सौंपी गई', body: 'आपकी शिकायत {ticketNumber} एक अधिकारी को सौंप दी गई है।', link: '/complaints/{complaintId}' },
    te: { title: 'ఫిర్యాదు అప్పగించబడింది', body: 'మీ ఫిర్యాదు {ticketNumber} ఒక అధికారికి అప్పగించబడింది.', link: '/complaints/{complaintId}' },
  },
  COMPLAINT_IN_PROGRESS: {
    en: { title: 'Complaint In Progress', body: 'Work has started on your complaint {ticketNumber}.', link: '/complaints/{complaintId}' },
    hi: { title: 'शिकायत पर कार्य प्रगति पर है', body: 'आपकी शिकायत {ticketNumber} पर कार्य शुरू हो गया है।', link: '/complaints/{complaintId}' },
    te: { title: 'ఫిర్యాదు పురోగతిలో ఉంది', body: 'మీ ఫిర్యాదు {ticketNumber} పై పని ప్రారంభించబడింది.', link: '/complaints/{complaintId}' },
  },
  COMPLAINT_WAITING_FOR_INFORMATION: {
    en: { title: 'Information Required', body: 'More information is needed for your complaint {ticketNumber}.', link: '/complaints/{complaintId}' },
    hi: { title: 'जानकारी आवश्यक है', body: 'आपकी शिकायत {ticketNumber} के लिए अधिक जानकारी की आवश्यकता है।', link: '/complaints/{complaintId}' },
    te: { title: 'సమాచారం అవసరం', body: 'మీ ఫిర్యాదు {ticketNumber} కోసం మరింత సమాచారం అవసరం.', link: '/complaints/{complaintId}' },
  },
  COMPLAINT_RESOLVED: {
    en: { title: 'Complaint Resolved', body: 'Your complaint {ticketNumber} has been resolved.', link: '/complaints/{complaintId}' },
    hi: { title: 'शिकायत का समाधान हो गया', body: 'आपकी शिकायत {ticketNumber} का समाधान कर दिया गया है।', link: '/complaints/{complaintId}' },
    te: { title: 'ఫిర్యాదు పరిష్కరించబడింది', body: 'మీ ఫిర్యాదు {ticketNumber} పరిష్కరించబడింది.', link: '/complaints/{complaintId}' },
  },
  COMPLAINT_CLOSED: {
    en: { title: 'Complaint Closed', body: 'Your complaint {ticketNumber} is now closed.', link: '/complaints/{complaintId}' },
    hi: { title: 'शिकायत बंद कर दी गई', body: 'आपकी शिकायत {ticketNumber} अब बंद कर दी गई है।', link: '/complaints/{complaintId}' },
    te: { title: 'ఫిర్యాదు మూసివేయబడింది', body: 'మీ ఫిర్యాదు {ticketNumber} ఇప్పుడు మూసివేయబడింది.', link: '/complaints/{complaintId}' },
  },
  COMPLAINT_REOPENED: {
    en: { title: 'Complaint Reopened', body: 'Your complaint {ticketNumber} has been reopened.', link: '/complaints/{complaintId}' },
    hi: { title: 'शिकायत फिर से खोली गई', body: 'आपकी शिकायत {ticketNumber} को फिर से खोल दिया गया है।', link: '/complaints/{complaintId}' },
    te: { title: 'ఫిర్యాదు మళ్లీ తెరవబడింది', body: 'మీ ఫిర్యాదు {ticketNumber} మళ్లీ తెరవబడింది.', link: '/complaints/{complaintId}' },
  },
  NEW_LOGIN: {
    en: { title: 'New Login Alert', body: 'A new login was detected on your account.', link: '/profile/security' },
    hi: { title: 'नए लॉगिन की सूचना', body: 'आपके खाते में एक नया लॉगिन पहचाना गया है।', link: '/profile/security' },
    te: { title: 'కొత్త లాగిన్ హెచ్చరిక', body: 'మీ ఖాతాలో కొత్త లాగిన్ గుర్తించబడింది.', link: '/profile/security' },
  },
  PASSWORD_CHANGED: {
    en: { title: 'Password Changed', body: 'Your account password was successfully changed.', link: '/profile/security' },
    hi: { title: 'पासवर्ड बदला गया', body: 'आपके खाते का पासवर्ड सफलतापूर्वक बदल दिया गया है।', link: '/profile/security' },
    te: { title: 'పాస్‌వర్డ్ మార్చబడింది', body: 'మీ ఖాతా పాస్‌వర్డ్ విజయవంతంగా మార్చబడింది.', link: '/profile/security' },
  },
  APPLICATION_SUBMITTED: {
    en: { title: 'Application Submitted', body: 'Your application {applicationId} has been submitted.', link: '/applications/{applicationId}' },
    hi: { title: 'आवेदन जमा किया गया', body: 'आपका आवेदन {applicationId} जमा कर दिया गया है।', link: '/applications/{applicationId}' },
    te: { title: 'దరఖాస్తు సమర్పించబడింది', body: 'మీ దరఖాస్తు {applicationId} సమర్పించబడింది.', link: '/applications/{applicationId}' },
  },
  APPLICATION_APPROVED: {
    en: { title: 'Application Approved', body: 'Your application {applicationId} has been approved.', link: '/applications/{applicationId}' },
    hi: { title: 'आवेदन स्वीकृत', body: 'आपका आवेदन {applicationId} स्वीकृत कर लिया गया है।', link: '/applications/{applicationId}' },
    te: { title: 'దరఖాస్తు ఆమోదించబడింది', body: 'మీ దరఖాస్తు {applicationId} ఆమోదించబడింది.', link: '/applications/{applicationId}' },
  },
  APPLICATION_REJECTED: {
    en: { title: 'Application Rejected', body: 'Your application {applicationId} has been rejected.', link: '/applications/{applicationId}' },
    hi: { title: 'आवेदन अस्वीकृत', body: 'आपका आवेदन {applicationId} अस्वीकृत कर दिया गया है।', link: '/applications/{applicationId}' },
    te: { title: 'దరఖాస్తు తిరస్కరించబడింది', body: 'మీ దరఖాస్తు {applicationId} తిరస్కరించబడింది.', link: '/applications/{applicationId}' },
  },
  HEALTHCARE_UPDATE: {
    en: { title: 'Healthcare Update', body: 'There is a new update regarding your healthcare service.', link: '/healthcare' },
    hi: { title: 'स्वास्थ्य सेवा अपडेट', body: 'आपकी स्वास्थ्य सेवा से संबंधित एक नया अपडेट है।', link: '/healthcare' },
    te: { title: 'ఆరోగ్య సంరక్షణ నవీకరణ', body: 'మీ ఆరోగ్య సంరక్షణ సేవకు సంబంధించి కొత్త నవీకరణ ఉంది.', link: '/healthcare' },
  },
  IMPORTANT_SERVICE_ALERT: {
    en: { title: 'Important Service Alert', body: 'Please review this important alert regarding our services.', link: '/alerts' },
    hi: { title: 'महत्वपूर्ण सेवा सूचना', body: 'कृपया हमारी सेवाओं के संबंध में इस महत्वपूर्ण सूचना की समीक्षा करें।', link: '/alerts' },
    te: { title: 'ముఖ్యమైన సేవా హెచ్చరిక', body: 'దయచేసి మా సేవలకు సంబంధించి ఈ ముఖ్యమైన హెచ్చరికను సమీక్షించండి.', link: '/alerts' },
  },
};
