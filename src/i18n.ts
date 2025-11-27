import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      // Navbar
      Dashboard: 'Dashboard',
      Claims: 'Claims',
      Policies: 'Policies',
      Admin: 'Admin',
      FarmCheck: 'Farm Check',
      MyPolicies: 'My Policies',
      Login: 'Login',
      Register: 'Register',
      Logout: 'Logout',
      Welcome: 'Welcome, {{name}}',

      // General
      Submit: 'Submit',
      Cancel: 'Cancel',
      Upload: 'Upload',
      View: 'View',
      Uploading: 'Uploading...',
      UploadFailed: 'Upload failed',
      UploadSuccessful: 'Upload successful',
      InvalidFileType: 'Invalid file type',
      FileTooLarge: 'File too large',
      ViewDocumentError: 'Failed to view document.',
      DocumentsCanBeUploadedWhenRequested: 'Documents can be uploaded when requested by admin.',

      // Claims
      InsuranceClaims: 'Insurance Claims',
      ManageYourClaims: 'Manage your crop insurance claims and track their status',
      SubmitNewClaim: 'Submit New Claim',
      SubmitYourFirstClaim: 'Submit Your First Claim',
      ClaimSubmitted: 'Claim submitted successfully',
      SubmitNewInsuranceClaim: 'Submit New Insurance Claim',
      SubmitNewInsuranceClaimDescription: 'Fill out the form below to submit a new crop insurance claim',
      AIDamageEstimator: 'AI Damage Estimator',
      AIDamageEstimatorDescription: 'Auto-fill details based on weather & location data',
      AutoFill: 'Auto-Fill',
      Submitting: 'Submitting...',
      SubmitClaim: 'Submit Claim',

      // Claim documents
      RequiredDocuments: 'Required Documents',
      PleaseUploadAll: 'Please upload all required documents to proceed with your claim.',
      AllDocumentsUploaded: 'All documents uploaded! Admin will review them shortly.',
      DocsSubmitted: 'Docs Submitted',
      MarkDocsSubmitted: 'Mark Documents Submitted',

      // Admin
      AdminDashboard: 'Admin Dashboard',
      ManageClaims: 'Manage insurance claims and review farmer submissions',
      TotalClaims: 'Total Claims',
      PendingReview: 'Pending Review',
      Approved: 'Approved',
      Rejected: 'Rejected',
      TotalValue: 'Total Value',
      ClaimsManagement: 'Claims Management',
      Review: 'Review',
      ClaimDetails: 'Claim Details',
      DocumentsTab: 'Documents',
      TimelineTab: 'Timeline',
      AIAnalyzeDocuments: 'AI Analyze Documents',
      AutoApproved: 'Auto-approved',

      // FarmCheck
      FarmCheckTitle: 'Farm Check - Pre-claim Photo Analysis',
      RunAnalysis: 'Run Analysis',
      ServerAnalysis: 'Server Analysis',
      SaveCheck: 'Save Check',
      CreateClaimFromAnalysis: 'Create Claim from Analysis',

      // Policies
      AvailablePolicies: 'Available Policies',
      YourPolicies: 'Your Policies',
      StartPolicy: 'Start Policy',

      // Buttons
      Approve: 'Approve',
      Reject: 'Reject',
      RequestDocuments: 'Request Documents',
      MarkUnderReview: 'Mark Under Review',

      // Others
      NoClaims: 'No claims submitted yet',
      NoDocuments: 'No documents',
      Analyzing: 'Analyzing...',
      AnalysisComplete: 'Analysis complete',
    }
  },
  hi: {
    translation: {
      Dashboard: 'डैशबोर्ड',
      Claims: 'दावे',
      Policies: 'नीतियाँ',
      Admin: 'प्रशासन',
      FarmCheck: 'फार्म जांच',
      MyPolicies: 'मेरी नीतियाँ',
      Login: 'लॉगिन',
      Register: 'रजिस्टर',
      Logout: 'लॉगआउट',
      Welcome: 'स्वागत है, {{name}}',

      Submit: 'जमा करें',
      Cancel: 'रद्द करें',
      Upload: 'अपलोड',
      View: 'देखें',
      Uploading: 'अपलोड हो रहा है...',

      InsuranceClaims: 'बीमा दावे',
      ManageYourClaims: 'अपने फसल बीमा दावों का प्रबंधन करें और उनकी स्थिति ट्रैक करें',
      SubmitNewClaim: 'नया दावा सबमिट करें',
      SubmitYourFirstClaim: 'अपना पहला दावा सबमिट करें',
      ClaimSubmitted: 'दावा सफलतापूर्वक सबमिट हुआ',
      SubmitNewInsuranceClaim: 'नया बीमा दावा सबमिट करें',
      SubmitNewInsuranceClaimDescription: 'नया फसल बीमा दावा सबमिट करने के लिए नीचे दिया गया फॉर्म भरें',
      AIDamageEstimator: 'एआई डैमेज एस्टीमेटर',
      AIDamageEstimatorDescription: 'मौसम और स्थान के डेटा के आधार पर विवरण स्वतः भरें',
      AutoFill: 'ऑटो-फिल',
      Submitting: 'सबमिट कर रहें हैं...',
      SubmitClaim: 'दावा सबमिट करें',

      RequiredDocuments: 'आवश्यक दस्तावेज़',
      PleaseUploadAll: 'कृपया अपना दावा आगे बढ़ाने के लिए सभी आवश्यक दस्तावेज़ अपलोड करें।',
      AllDocumentsUploaded: 'सभी दस्तावेज़ अपलोड हो गए! प्रशासन उन्हें शीघ्र समीक्षा करेगा।',
      DocsSubmitted: 'दस्तावेज़ जमा किए गए',
      MarkDocsSubmitted: 'दस्तावेज़ जमा हुए का निशान लगाएँ',

      AdminDashboard: 'व्यवस्थापक डैशबोर्ड',
      ManageClaims: 'बीमा दावों का प्रबंधन करें और किसान प्रस्तुतियों की समीक्षा करें',
      TotalClaims: 'कुल दावे',
      PendingReview: 'समीक्षा लंबित',
      Approved: 'मंजूर',
      Rejected: 'अस्वीकृत',
      TotalValue: 'कुल मूल्य',
      ClaimsManagement: 'दावों का प्रबंधन',
      Review: 'समीक्षा',
      ClaimDetails: 'दावे का विवरण',
      DocumentsTab: 'दस्तावेज़',
      TimelineTab: 'टाइमलाइन',
      AIAnalyzeDocuments: 'एआई दस्तावेज़ विश्लेषण',
      AutoApproved: 'स्वतः मंजूर',

      FarmCheckTitle: 'फार्म जांच - पूर्व-दावा फ़ोटो विश्लेषण',
      RunAnalysis: 'विश्लेषण चलाएँ',
      ServerAnalysis: 'सर्वर विश्लेषण',
      SaveCheck: 'जांच सहेजें',
      CreateClaimFromAnalysis: 'विश्लेषण से दावा बनाएं',

      AvailablePolicies: 'उपलब्ध नीतियाँ',
      YourPolicies: 'आपकी नीतियाँ',
      StartPolicy: 'नीति शुरू करें',

      Approve: 'मंजूर',
      Reject: 'अस्वीकृत',
      RequestDocuments: 'दस्तावेज़ अनुरोध करें',
      MarkUnderReview: 'समीक्षा के लिए चिह्नित करें',

      NoClaims: 'अभी तक कोई दावा सबमिट नहीं हुआ',
      NoDocuments: 'कोई दस्तावेज़ नहीं',
      Analyzing: 'विश्लेषण हो रहा है...',
      AnalysisComplete: 'विश्लेषण पूरा',
    }
  },
  mr: {
    translation: {
      Dashboard: 'डॅशबोर्ड',
      Claims: 'दावे',
      Policies: 'धोरणे',
      Admin: 'प्रशासन',
      FarmCheck: 'शेत तपासणी',
      MyPolicies: 'माझी धोरणे',
      Login: 'लॉगिन',
      Register: 'नोंदणी',
      Logout: 'लॉगआऊट',
      Welcome: 'स्वागत आहे, {{name}}',

      Submit: 'सबमिट करा',
      Cancel: 'रद्द करा',
      Upload: 'अपलोड करा',
      View: 'पाहा',
      Uploading: 'अपलोड होत आहे...',

      InsuranceClaims: 'विमा दावे',
      ManageYourClaims: 'आपले पीक विमा दावे व्यवस्थापित करा आणि त्यांची स्थिती ट्रॅक करा',
      SubmitNewClaim: 'नवीन दावा सबमिट करा',
      SubmitYourFirstClaim: 'आपला पहिला दावा सबमिट करा',
      ClaimSubmitted: 'दावा यशस्वीरित्या सबमिट केला गेला',
      SubmitNewInsuranceClaim: 'नवीन विमा दावा सबमिट करा',
      SubmitNewInsuranceClaimDescription: 'नवीन पीक विमा दावा सबमिट करण्यासाठी खालील फॉर्म भरा',
      AIDamageEstimator: 'एआय नुकसान अंदाजक',
      AIDamageEstimatorDescription: 'हवामान आणि स्थान डेटा आधारित तपशील स्वयंचलितरीत्या भरा',
      AutoFill: 'ऑटो-फिल',
      Submitting: 'सबमिट करीत आहोत...',
      SubmitClaim: 'दावा सबमिट करा',

      RequiredDocuments: 'आवश्यक दस्तऐवज',
      PleaseUploadAll: 'कृपया आपला दावा पुढे नेण्यासाठी सर्व आवश्यक दस्तऐवज अपलोड करा.',
      AllDocumentsUploaded: 'सर्व दस्तऐवज अपलोड झाले! प्रशासन लवकरच त्यांचे परीक्षण करेल.',
      DocsSubmitted: 'दस्तऐवज सादर केले',
      MarkDocsSubmitted: 'दस्तऐवज सादर झाले चिन्हांकित करा',

      AdminDashboard: 'प्रशासकीय डॅशबोर्ड',
      ManageClaims: 'विमा दावे व्यवस्थापित करा आणि शेतकऱ्यांच्या सादरीकरणांचे परीक्षण करा',
      TotalClaims: 'एकूण दावे',
      PendingReview: 'समीक्षा प्रलंबित',
      Approved: 'मंजूर',
      Rejected: 'नाकारले',
      TotalValue: 'एकूण किंमत',
      ClaimsManagement: 'दावे व्यवस्थापन',
      Review: 'पुनरावलोकन',
      ClaimDetails: 'दाव्याचे तपशील',
      DocumentsTab: 'दस्तऐवज',
      TimelineTab: 'टाइमलाइन',
      AIAnalyzeDocuments: 'एआय दस्तऐवज विश्लेषण',
      AutoApproved: 'स्वतः मंजूर',

      FarmCheckTitle: 'शेत तपासणी - पूर्व-दावा फोटो विश्लेषण',
      RunAnalysis: 'विश्लेषण चालवा',
      ServerAnalysis: 'सर्व्हर विश्लेषण',
      SaveCheck: 'तपासणी जतन करा',
      CreateClaimFromAnalysis: 'विश्लेषणातून दावा तयार करा',

      AvailablePolicies: 'उपलब्ध धोरणे',
      YourPolicies: 'आपली धोरणे',
      StartPolicy: 'धोरण सुरू करा',

      Approve: 'मंजूर',
      Reject: 'नाकारले',
      RequestDocuments: 'दस्तऐवज विनंती करा',
      MarkUnderReview: 'पुनरावलोकनासाठी चिन्हांकित करा',

      NoClaims: 'अजून कोणताही दावा सबमिट केलेला नाही',
      NoDocuments: 'कोणतेही दस्तऐवज नाहीत',
      Analyzing: 'विश्लेषित करत आहे...',
      AnalysisComplete: 'विश्लेषण पूर्ण',
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'en',
    fallbackLng: 'en',
    interpolation: { escapeValue: false },
  });

export default i18n;
