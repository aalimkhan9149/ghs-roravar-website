-- ============================================================================
-- Government High School, Roravar, Aligarh (UP Board Class 9th & 10th)
-- UDISE: 09121005012 | UPMSP Code: 061827 | Est: 01 April 2023
-- Note: Admin account is seeded by server/db/seed.js using ADMIN_USERNAME/ADMIN_PASSWORD.
-- ============================================================================

INSERT INTO notices (target_class, title_hi, title_en, summary_hi, summary_en, pdf_url, is_pinned, is_published, notice_date)
VALUES
  ('10th', 'यूपी बोर्ड कक्षा 10 प्री-बोर्ड परीक्षा समय-सारणी 2027 जारी — राजकीय हाई स्कूल, रोरावर में 12 जनवरी से प्रारंभ।', 'UP Board Class 10 Pre-Board Exam Timetable 2027 released — starts 12 January at GHS Roravar.', 'exam', 'exam', 'academics.html#timetable', 1, 1, '2026-12-22'),
  ('All', 'यूपी पूर्वदशम छात्रवृत्ति (कक्षा 9 व 10) आवेदन की हार्ड कॉपी 31 दिसम्बर तक विद्यालय कार्यालय में जमा करें।', 'Submit UP Pre-Matric Scholarship (Class 9 & 10) hard copy at school office by 31 December.', 'scholarship', 'scholarship', 'students.html#scholarship', 1, 1, '2026-12-18'),
  ('9th', 'कक्षा 9 (सत्र 2026–27) हेतु स्थानांतरण प्रमाणपत्र (TC), PEN/APAAR ID व आधार सत्यापन अनिवार्य।', 'Transfer Certificate (TC), PEN/APAAR ID & Aadhaar verification mandatory for Class 9th (2026–27).', 'admission', 'admission', 'students.html#admission', 0, 1, '2026-12-14'),
  ('All', 'अभिभावक-शिक्षक बैठक (PTM) माह के अंतिम शनिवार को प्रातः 10:00 बजे मुल्लापाड़ा, रोरावर परिसर में आयोजित होगी।', 'Parent-Teacher Meeting (PTM) will be held on the last Saturday at 10:00 AM at Mullapada, Roravar campus.', 'general', 'general', 'contact.html', 0, 1, '2026-12-08');

INSERT INTO toppers (student_name, exam_year, marks_percent, marks, rank_position, note_hi, note_en, photo_url)
VALUES
  ('Shahana (शहाना)', '2026', '77.33%', '464/600', 1, '464/600 अंक • विद्यालय प्रथम स्थान (2026)', '464/600 Marks • School Rank 1 (2026)', ''),
  ('Shayba (शायबा)', '2026', '75.67%', '454/600', 2, '454/600 अंक • विद्यालय द्वितीय स्थान (2026)', '454/600 Marks • School Rank 2 (2026)', ''),
  ('Zikra (ज़िकरा)', '2026', '75.17%', '451/600', 3, '451/600 अंक • विद्यालय तृतीय स्थान (2026)', '451/600 Marks • School Rank 3 (2026)', ''),
  ('Aas Mohammad (आस मोहम्मद)', '2026', '74.83%', '449/600', 4, '449/600 अंक • चतुर्थ स्थान (2026)', '449/600 Marks • Rank 4 (2026)', ''),
  ('Subhan (सुभान)', '2026', '69.17%', '415/600', 5, '415/600 अंक • पंचम स्थान (2026)', '415/600 Marks • Rank 5 (2026)', '');

INSERT INTO papers (target_class, subject_hi, subject_en, exam_year, pdf_url)
VALUES
  ('9th', 'हिंदी (UPMSP 901)', 'Hindi (UPMSP 901)', 'Syllabus 2026-27', '#upmsp-class9-hindi.pdf'),
  ('9th', 'अंग्रेजी (UPMSP 902)', 'English (UPMSP 902)', 'Syllabus 2026-27', '#upmsp-class9-english.pdf'),
  ('9th', 'गणित (UPMSP 928)', 'Mathematics (UPMSP 928)', 'Syllabus 2026-27', '#upmsp-class9-maths.pdf'),
  ('9th', 'विज्ञान (UPMSP 931)', 'Science (UPMSP 931)', 'Syllabus 2026-27', '#upmsp-class9-science.pdf'),
  ('9th', 'सामाजिक विज्ञान (UPMSP 932)', 'Social Science (UPMSP 932)', 'Syllabus 2026-27', '#upmsp-class9-social-science.pdf'),
  ('10th', 'हिंदी (UPMSP 901)', 'Hindi (UPMSP 901)', 'Syllabus 2027', '#upmsp-class10-hindi.pdf'),
  ('10th', 'अंग्रेजी (UPMSP 917)', 'English (UPMSP 917)', 'Syllabus 2027', '#upmsp-class10-english.pdf'),
  ('10th', 'गणित (UPMSP 928)', 'Mathematics (UPMSP 928)', 'Syllabus 2027', '#upmsp-class10-maths.pdf'),
  ('10th', 'विज्ञान प्रयोगात्मक सहित (UPMSP 931)', 'Science with Practical (UPMSP 931)', 'Syllabus 2027', '#upmsp-class10-science.pdf'),
  ('10th', 'सामाजिक विज्ञान (UPMSP 932)', 'Social Science (UPMSP 932)', 'Syllabus 2027', '#upmsp-class10-social-science.pdf'),
  ('9th', 'गणित (वार्षिक परीक्षा प्रश्नपत्र)', 'Mathematics (Annual Exam Paper)', '2026', '#paper-class9-maths-2026.pdf'),
  ('9th', 'विज्ञान (वार्षिक परीक्षा प्रश्नपत्र)', 'Science (Annual Exam Paper)', '2026', '#paper-class9-science-2026.pdf'),
  ('10th', 'यूपी बोर्ड गणित (822 HV)', 'UP Board Mathematics (822 HV)', '2026', '#paper-class10-maths-822hv.pdf'),
  ('10th', 'यूपी बोर्ड विज्ञान (824 EK)', 'UP Board Science (824 EK)', '2026', '#paper-class10-science-824ek.pdf'),
  ('10th', 'यूपी बोर्ड हिंदी (801 DG)', 'UP Board Hindi (801 DG)', '2026', '#paper-class10-hindi-801dg.pdf'),
  ('10th', 'यूपी बोर्ड सामाजिक विज्ञान (825 JA)', 'UP Board Social Science (825 JA)', '2025', '#paper-class10-sst-825ja.pdf');

INSERT INTO staff (name, name_hi, designation, designation_hi, qualification, subjects, subject_hi, classes, display_order)
VALUES
  ('Mr. Sanjay Kumar Gupta', 'श्री संजय कुमार गुप्ता', 'Principal', 'प्रधानाचार्य', 'M.Sc., B.Ed.', 'Mathematics', 'गणित', '9 – 10', 1),
  ('Mrs. Upma Varshney', 'श्रीमती उपमा वार्ष्णेय', 'Assistant Teacher (A.T.)', 'सहायक अध्यापक (A.T.)', 'M.A., B.Ed.', 'English', 'अंग्रेजी', '9 – 10', 2),
  ('Ms. Sonia', 'सुश्री सोनिया', 'Assistant Teacher (A.T.)', 'सहायक अध्यापक (A.T.)', 'M.A., B.Ed.', 'Physical Education (P.T. Teacher)', 'शारीरिक शिक्षा (P.T. शिक्षक)', '9 – 10', 3);

INSERT OR IGNORE INTO school_profile (
  id, name_en, name_hi, address_en, address_hi, udise_code, upmsp_code, established_date,
  email, phone, total_students, class9_students, class10_students, board_pass_rate,
  teaching_staff_count, classrooms_count, science_labs_count,
  computer_lab_status, library_status, playground_status
)
VALUES (
  1,
  'Government High School, Roravar, Aligarh',
  'राजकीय हाई स्कूल, रोरावर, अलीगढ़',
  'Mullapada, Bhujpura, Roravar, Aligarh, Uttar Pradesh - 202001',
  'मुल्लापाड़ा, भुजपुरा, रोरावर, अलीगढ़, उत्तर प्रदेश - 202001',
  '09121005012',
  '061827',
  '01 April 2023',
  'ghsroravar2023@gmail.com',
  '+91 9412173421',
  98,
  52,
  46,
  '94%',
  3,
  4,
  1,
  'Currently Unavailable (Planned)',
  'Currently Unavailable (Planned)',
  'Currently Unavailable'
);

INSERT OR IGNORE INTO yearly_admissions (session_year, class9_admissions, notes)
VALUES
  ('2024-25', 44, 'UP Board Class 9th intake (Session 2024-25)'),
  ('2025-26', 48, 'UP Board Class 9th intake (Session 2025-26)'),
  ('2026-27', 52, 'Current Class 9th enrolled batch (Session 2026-27)');
