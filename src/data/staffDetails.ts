/**
 * Xodimlarning batafsil ma'lumotlari — rasmiy sambhram.uz/university/xodimlar/<slug>/ sahifalaridan
 * (uz, ?lang=en, ?lang=ru). Kalit — rasmiy saytdagi slug; STAFF bilan tartibi bir xil.
 * O'zbekcha matnlardagi apostroflar o‘/g‘/’ ga keltirilgan, boshqa matn o'zgartirilmagan.
 */
import type { StaffDetail } from './staff'

export const STAFF_DETAILS: Record<string, StaffDetail> = {
  'alishev-sherqozi-abdumannonovich': {
    position: {
      uz: 'Axborot texnologiyalari muhandisligi fakulteti dekani',
      en: 'Dean of the Faculty of Information Technology Engineering',
      ru: 'Декан факультета инженерии информационных технологий',
    },
    field: {
      uz: 'Texnologik jarayonlar va ishlab chiqarishlarni avtomatlashtirish va boshqarish. Tizimli tahlil, boshqaruv va axborotni qayta ishlash',
      en: 'Automation and Control of Technological Processes and Production; System Analysis, Control and Information Processing',
      ru: 'Автоматизация и управление технологическими процессами и производствами; Системный анализ, управление и обработка информации',
    },
    unit: {
      uz: 'Axborot texnologiyalari muhandisligi fakulteti',
      en: 'Faculty of Information Technology Engineering',
      ru: 'Факультет инженерии информационных технологий',
    },
    unitKind: 'faculty',
    email: 'sheralishev1985@gmail.com',
    profiles: [
      {
        label: 'ORCID',
        url: 'https://orcid.org/0000-0001-9939-1432',
      },
      {
        label: 'Google Scholar',
        url: 'https://scholar.google.com/citations?user=9ccHoMsAAAAJ',
      },
    ],
    metrics: [
      {
        value: 8,
        label: {
          uz: 'h-indeks',
          en: 'h-index',
          ru: 'h-индекс',
        },
      },
      {
        value: 50,
        label: {
          uz: 'Maqolalar',
          en: 'Publications',
          ru: 'Публикации',
        },
      },
      {
        value: 131,
        label: {
          uz: 'Iqtiboslar',
          en: 'Citations',
          ru: 'Цитирования',
        },
      },
    ],
    subjects: [
      {
        uz: 'Narsalar interneti',
        en: 'Internet of Things',
        ru: 'Интернет вещей',
      },
      {
        uz: 'Sun’iy intellekt',
        en: 'Artificial Intelligence',
        ru: 'Искусственный интеллект',
      },
      {
        uz: 'Bulutli hisoblash',
        en: 'Cloud Computing',
        ru: 'Облачные вычисления',
      },
      {
        uz: 'Web dasturlash',
        en: 'Web Programming',
        ru: 'Веб-программирование',
      },
      {
        uz: 'Inson boshqaruv interfeysi',
        en: 'Human-Machine Interface',
        ru: 'Человеко-машинный интерфейс',
      },
      {
        uz: 'Kompyuter tarmoqlari',
        en: 'Computer Networks',
        ru: 'Компьютерные сети',
      },
    ],
    areas: [
      {
        uz: 'Sun’iy intellekt',
        en: 'Artificial Intelligence',
        ru: 'Искусственный интеллект',
      },
      {
        uz: 'Narsalar interneti',
        en: 'Internet of Things',
        ru: 'Интернет вещей',
      },
      {
        uz: 'Intellektual tibbiy monitoring tizimlari',
        en: 'Intelligent Medical Monitoring Systems',
        ru: 'Интеллектуальные системы медицинского мониторинга',
      },
      {
        uz: 'Kiberrisklarni boshqarish',
        en: 'Cyber Risk Management',
        ru: 'Управление киберрисками',
      },
      {
        uz: 'Texnologik jarayonlarni avtomatlashtirish',
        en: 'Process Automation',
        ru: 'Автоматизация технологических процессов',
      },
    ],
    bio: [
      {
        uz: 'Alishev Sherqo‘zi Abdumannonovich — Sambhram universiteti Axborot texnologiyalari muhandisligi fakulteti dekani, falsafa doktori (PhD), dotsent. Jizzax davlat pedagogika institutini va Samarqand davlat universiteti magistraturasini tamomlagan. Jizzax politexnika instituti va Jizzax davlat pedagogika universitetida o‘qituvchi, katta o‘qituvchi va katta ilmiy xodim lavozimlarida ishlagan; 2024-yildan Sambhram universitetida kafedra mudiri, 2026-yildan fakultet dekani. Ilmiy qiziqishlari: texnologik jarayonlarni avtomatlashtirish va boshqarish, tizimli tahlil, sun’iy intellekt, narsalar interneti va intellektual tibbiy monitoring tizimlari. 50 dan ortiq ilmiy maqolalar muallifi (h-indeks — 8). Asosiy maqsadi — yoshlarni Vatan oldidagi mas’uliyatini his qiladigan yetakchilar qilib tarbiyalash va O‘zbekistonni hamma uchun yashash uchun yanada yaxshi joyga aylantirishga hissa qo‘shish.',
        en: "Sherkuzi Alishev is the Dean of the Faculty of Information Technology Engineering at Sambhram University, PhD, Associate Professor. He graduated from Jizzakh State Pedagogical Institute and completed his master's degree at Samarkand State University. He has worked as a lecturer, senior lecturer and senior researcher at Jizzakh Polytechnic Institute and Jizzakh State Pedagogical University; since 2024 he has headed a department at Sambhram University and since 2026 has served as Dean. His research interests include automation and control of technological processes, system analysis, artificial intelligence, the Internet of Things and intelligent medical monitoring systems. He is the author of more than 50 scientific papers (h-index 8). His main goal is to raise young people as leaders who feel responsible for their homeland and to help make Uzbekistan a better place to live for everyone.",
        ru: 'Алишев Шеркузи Абдуманнонович — декан факультета инженерии информационных технологий Университета Самбхрам, доктор философии (PhD), доцент. Окончил Джизакский государственный педагогический институт и магистратуру Самаркандского государственного университета. Работал преподавателем, старшим преподавателем и старшим научным сотрудником в Джизакском политехническом институте и Джизакском государственном педагогическом университете; с 2024 года — заведующий кафедрой, с 2026 года — декан факультета Университета Самбхрам. Научные интересы: автоматизация и управление технологическими процессами, системный анализ, искусственный интеллект, интернет вещей и интеллектуальные системы медицинского мониторинга. Автор более 50 научных работ (h-индекс — 8). Главная цель — воспитывать молодёжь лидерами, чувствующими ответственность перед Родиной, и вносить вклад в то, чтобы Узбекистан стал лучше для всех.',
      },
    ],
    articles: [
      {
        title:
          'Predictive cyber risk management using artificial intelligence: Implications for audit and compliance',
        source: 'Taylor & Francis',
        index: 'Scopus',
      },
      {
        title:
          'Architectural approaches and multi-criteria classification of real-time intelligent medical monitoring systems',
        source: 'Uzbekistan Open Conference, 2026',
        index: 'Google Scholar',
      },
      {
        title: 'Explainable multimodal AI in cardiovascular disease prediction',
        source: 'Uzbekistan Open Conference, 2025',
        index: 'Google Scholar',
      },
    ],
    career: [
      {
        period: '2026–h.v.',
        text: {
          uz: 'Sambhram universiteti Axborot texnologiyalari muhandisligi fakulteti dekani',
          en: 'Dean, Faculty of Information Technology Engineering, Sambhram University',
          ru: 'Декан факультета инженерии информационных технологий, Университет Самбхрам',
        },
      },
      {
        period: '2025–2026',
        text: {
          uz: 'Sambhram universiteti Axborot texnologiyalari muhandisligi kafedrasi mudiri',
          en: 'Head, Department of Information Technology Engineering, Sambhram University',
          ru: 'Заведующий кафедрой инженерии информационных технологий, Университет Самбхрам',
        },
      },
      {
        period: '2024–2025',
        text: {
          uz: 'Sambhram universiteti NTM Axborot texnologiyalari muhandisligi kafedrasi mudiri',
          en: 'Head, Department of Information Technology Engineering (NTM), Sambhram University',
          ru: 'Заведующий кафедрой инженерии информационных технологий (НТМ), Университет Самбхрам',
        },
      },
      {
        period: '2022–2024',
        text: {
          uz: 'Jizzax davlat pedagogika universiteti Informatika va raqamli ta’lim texnologiyalari kafedrasi o‘qituvchisi',
          en: 'Lecturer, Department of Informatics and Digital Education Technologies, Jizzakh State Pedagogical University',
          ru: 'Преподаватель кафедры информатики и цифровых образовательных технологий, Джизакский государственный педагогический университет',
        },
      },
      {
        period: '2020–2022',
        text: {
          uz: 'Jizzax davlat pedagogika instituti Informatika va uni o‘qitish metodikasi kafedrasi o‘qituvchisi',
          en: 'Lecturer, Department of Informatics and Its Teaching Methods, Jizzakh State Pedagogical Institute',
          ru: 'Преподаватель кафедры информатики и методики её преподавания, Джизакский государственный педагогический институт',
        },
      },
      {
        period: '2017–2020',
        text: {
          uz: 'Jizzax politexnika instituti “Informatsion texnologiyalar” kafedrasi katta ilmiy xodimi',
          en: 'Senior Researcher, Department of Information Technologies, Jizzakh Polytechnic Institute',
          ru: 'Старший научный сотрудник кафедры «Информационные технологии», Джизакский политехнический институт',
        },
      },
      {
        period: '2012–2017',
        text: {
          uz: 'Jizzax davlat pedagogika instituti Informatika o‘qitish metodikasi kafedrasi o‘qituvchisi',
          en: 'Lecturer, Department of Methods of Teaching Informatics, Jizzakh State Pedagogical Institute',
          ru: 'Преподаватель кафедры методики преподавания информатики, Джизакский государственный педагогический институт',
        },
      },
      {
        period: '2011–2012',
        text: {
          uz: 'Jizzax viloyat pedagog kadrlarni qayta tayyorlash va malakasini oshirish instituti Informatika va axborot texnologiyalari kafedrasi katta o‘qituvchisi',
          en: 'Senior Lecturer, Department of Informatics and Information Technologies, Jizzakh Regional Institute for Retraining and Advanced Training of Teachers',
          ru: 'Старший преподаватель кафедры информатики и информационных технологий, Джизакский областной институт переподготовки и повышения квалификации педагогических кадров',
        },
      },
      {
        period: '2009–2011',
        text: {
          uz: 'Samarqand davlat universiteti magistranti',
          en: "Master's student, Samarkand State University",
          ru: 'Магистрант, Самаркандский государственный университет',
        },
      },
      {
        period: '2008–2009',
        text: {
          uz: 'Jizzax politexnika instituti Informatika va axborot texnologiyalari kafedrasi dasturchi-muhandisi',
          en: 'Software Engineer, Department of Informatics and Information Technologies, Jizzakh Polytechnic Institute',
          ru: 'Инженер-программист кафедры информатики и информационных технологий, Джизакский политехнический институт',
        },
      },
      {
        period: '2004–2008',
        text: {
          uz: 'Jizzax davlat pedagogika instituti talabasi',
          en: 'Student, Jizzakh State Pedagogical Institute',
          ru: 'Студент, Джизакский государственный педагогический институт',
        },
      },
    ],
  },
  'dinakaran-sabapathy': {
    position: {
      uz: 'Dotsent, Axborot texnologiyalari muhandisligi kafedrasi mudiri',
      en: 'Associate Professor & Head of the Department of Information Technology Engineering',
      ru: 'Доцент, заведующий кафедрой инженерии информационных технологий',
    },
    field: {
      uz: 'B.Sc. (Kompyuter fanlari), MCA, PhD (davom etmoqda)',
      en: 'B.Sc. (Computer Science), MCA, PhD (pursuing)',
      ru: 'B.Sc. (компьютерные науки), MCA, PhD (в процессе)',
    },
    unit: {
      uz: 'Axborot texnologiyalari muhandisligi kafedrasi',
      en: 'Department of Information Technology Engineering',
      ru: 'Кафедра инженерии информационных технологий',
    },
    unitKind: 'dept',
    country: {
      uz: 'Hindiston',
      en: 'India',
      ru: 'Индия',
    },
    flag: 'https://flagcdn.com/in.svg',
    subjects: [
      {
        uz: 'Sun’iy intellekt',
        en: 'Artificial Intelligence',
        ru: 'Искусственный интеллект',
      },
      {
        uz: 'Veb-texnologiyalar',
        en: 'Web Technology',
        ru: 'Веб-технологии',
      },
      {
        uz: 'Dasturiy ta’minotni testlash',
        en: 'Software Testing Methodologies',
        ru: 'Тестирование ПО',
      },
      {
        uz: 'Data Mining va Warehousing',
        en: 'Data Mining and Warehousing',
        ru: 'Data Mining и хранилища данных',
      },
      {
        uz: 'Mashinali va chuqur o‘rganish',
        en: 'Machine Learning & Deep Learning',
        ru: 'Машинное и глубокое обучение',
      },
      {
        uz: 'IoT',
        en: 'IoT',
        ru: 'IoT',
      },
      {
        uz: 'Simsiz tarmoqlar',
        en: 'Wireless Networks',
        ru: 'Беспроводные сети',
      },
      {
        uz: 'C',
        en: 'C',
        ru: 'C',
      },
      {
        uz: 'C++',
        en: 'C++',
        ru: 'C++',
      },
      {
        uz: 'Java',
        en: 'Java',
        ru: 'Java',
      },
      {
        uz: 'Python',
        en: 'Python',
        ru: 'Python',
      },
      {
        uz: 'Ma’lumotlar tuzilmasi',
        en: 'Data Structures',
        ru: 'Структуры данных',
      },
      {
        uz: 'Operatsion tizimlar',
        en: 'Operating Systems',
        ru: 'Операционные системы',
      },
    ],
    bio: [
      {
        uz: 'S. Dinakaran Kompyuter fanlari bo‘yicha B.Sc. va MCA darajalariga ega, hozirda Anna universitetida PhD ustida ish olib bormoqda. Sambhram universitetida (Jizzax, O‘zbekiston) B.Tech yo‘nalishining Axborot texnologiyalari muhandisligi kafedrasi mudiri va dotsenti lavozimida faoliyat yuritadi.',
        en: 'S. Dinakaran holds B.Sc. and MCA degrees in Computer Science and is currently pursuing a PhD under Anna University. He serves as Associate Professor and Head of the Department of Information Technology Engineering (B.Tech) at Sambhram University, Jizzakh, Uzbekistan.',
        ru: 'С. Динакаран имеет степени B.Sc. и MCA по компьютерным наукам и в настоящее время работает над PhD в Университете Анна. Доцент и заведующий кафедрой инженерии информационных технологий (B.Tech) Университета Самбхрам (Джизак, Узбекистан).',
      },
      {
        uz: 'O‘qitish, ilmiy tadqiqot va akademik boshqaruv sohasida 28 yildan ortiq tajribaga ega. Ishlagan muassasalari: Muthayammal san’at va fan kolleji (Rasipuram, Namakkal), Mizan-Tepi universiteti, Tepi kampusi (Efiopiya), Jimma universiteti (Efiopiya), Dr. N.G.P san’at va fan kolleji (Coimbatore).',
        en: 'He has over 28 years of teaching, research and academic administration experience, having served at institutions including Muthayammal College of Arts and Science (Rasipuram, Namakkal), Mizan-Tepi University, Tepi Campus (Ethiopia), Jimma University (Ethiopia) and Dr. N.G.P. Arts and Science College (Coimbatore).',
        ru: 'Более 28 лет опыта преподавания, научных исследований и академического администрирования. Работал, в частности, в следующих учреждениях: Колледж искусств и наук Мутхаяммал (Расипурам, Намаккал), Университет Мизан-Тепи, кампус Тепи (Эфиопия), Университет Джиммы (Эфиопия), Колледж искусств и наук Dr. N.G.P (Коимбатур).',
      },
      {
        uz: 'Ilmiy qiziqishlari: sun’iy intellekt, Internet of Things (IoT), mashinali o‘rganish, chuqur o‘rganish va bulutli hisoblash.',
        en: 'Research interests: Artificial Intelligence, Internet of Things (IoT), Machine Learning, Deep Learning and Cloud Computing.',
        ru: 'Научные интересы: искусственный интеллект, Интернет вещей (IoT), машинное обучение, глубокое обучение и облачные вычисления.',
      },
      {
        uz: 'Ilmiy rahbarlik: hozirda magistrantlarga rahbarlik qilmoqda; bakalavriat va magistratura bo‘yicha 70 dan ortiq tadqiqot loyihasiga rahbarlik qilgan.',
        en: "Research supervision: currently guiding Master's scholars; has guided more than 70 undergraduate and postgraduate research projects.",
        ru: 'Научное руководство: в настоящее время руководит магистрантами; руководил более чем 70 исследовательскими проектами бакалавриата и магистратуры.',
      },
      {
        uz: 'Asosiy yutuqlari:',
        en: 'Key achievements:',
        ru: 'Основные достижения:',
      },
      {
        uz: '• IoT va sun’iy intellekt sohasida 2 ta Hindiston patenti.',
        en: '• Two Indian patents in the field of IoT and AI.',
        ru: '• Два индийских патента в области IoT и ИИ.',
      },
      {
        uz: '• AICTSD va NITTSD a’zosi.',
        en: '• Membership in AICTSD and NITTSD.',
        ru: '• Членство в AICTSD и NITTSD.',
      },
      {
        uz: '• Scopus jurnallarida 5 ta maqola.',
        en: '• 5 papers published in Scopus journals.',
        ru: '• 5 статей в журналах Scopus.',
      },
      {
        uz: '• 10 dan ortiq xalqaro konferensiyada qatnashgan; 2 ta maqolasi IEEE Xplore’da indekslangan.',
        en: '• Attended 10+ international conferences; 2 papers indexed in IEEE Xplore.',
        ru: '• Участие в более чем 10 международных конференциях; 2 статьи проиндексированы в IEEE Xplore.',
      },
      {
        uz: '• Turli kollej va universitetlarning 50 dan ortiq FDP va vebinar dasturlarida qatnashgan.',
        en: '• Attended 50+ FDP and webinar programmes from different colleges and universities.',
        ru: '• Участие в более чем 50 программах FDP и вебинарах различных колледжей и университетов.',
      },
    ],
  },
  'sourabh-bhardwaj': {
    position: {
      uz: 'Assistant Professor, Kompyuter fanlari',
      en: 'Assistant Professor, Computer Science',
      ru: 'Ассистент-профессор, Компьютерные науки',
    },
    field: {
      uz: 'Kompyuter ilovalari magistri (MCA)',
      en: 'Master of Computer Application (MCA)',
      ru: 'Магистр компьютерных приложений (MCA)',
    },
    unit: {
      uz: 'Axborot texnologiyalari muhandisligi kafedrasi',
      en: 'Department of Information Technology Engineering',
      ru: 'Кафедра инженерии информационных технологий',
    },
    unitKind: 'dept',
    country: {
      uz: 'Hindiston',
      en: 'India',
      ru: 'Индия',
    },
    flag: 'https://flagcdn.com/in.svg',
    subjects: [
      {
        uz: 'Sun’iy intellekt',
        en: 'Artificial Intelligence',
        ru: 'Искусственный интеллект',
      },
      {
        uz: 'Mashinaviy o‘qitish',
        en: 'Machine Learning',
        ru: 'Машинное обучение',
      },
      {
        uz: 'Tarmoq xavfsizligi',
        en: 'Network Security',
        ru: 'Сетевая безопасность',
      },
      {
        uz: 'Data Science',
        en: 'Data Science',
        ru: 'Наука о данных',
      },
    ],
    bio: [
      {
        uz: 'Sourabh Bhardwaj Hindistonlik mutaxassis bo‘lib, Jizzax Sambhram universitetida Kompyuter fanlari (Computer Science) yo‘nalishi bo‘yicha Assistant Professor lavozimida faoliyat yuritadi. U Bundelkhand universitetida Kompyuter ilovalari bo‘yicha magistrlik, Dehli universitetida matematika yo‘nalishi bo‘yicha bakalavr darajasini olgan. Avval Hindistonning Dev Bhoomi Uttarakhand University, ABES Engineering College va Lovely Professional University oliy ta’lim muassasalarida ishlagan. 4,5 yillik pedagogik tajribaga ega. Asosiy ilmiy va kasbiy yo‘nalishlari: sun’iy intellekt, mashinaviy o‘qitish, tarmoq xavfsizligi. Shuningdek, UGC Junior Research Fellowship (JRF 2022), UGC NET 2022 hamda GATE CS/IT (2021, 2026) va GATE DS & AI (2026) bo‘yicha natijalarga erishgan.',
        en: 'Sourabh Bhardwaj is an Indian specialist serving as Assistant Professor of Computer Science at Jizzakh Sambhram University. He holds a Master of Computer Application from Bundelkhand University and a Bachelor of Science in Mathematics from the University of Delhi. He previously worked at Dev Bhoomi Uttarakhand University, ABES Engineering College and Lovely Professional University in India, and has 4.5 years of teaching experience. His main academic and professional areas are artificial intelligence, machine learning and network security. He has also achieved results in UGC Junior Research Fellowship (JRF 2022), UGC NET 2022, GATE CS/IT (2021, 2026) and GATE DS & AI (2026).',
        ru: 'Саураб Бхардвадж — индийский специалист, работает ассистент-профессором по направлению «Компьютерные науки» в Джизакском университете Самбхрам. Имеет степень магистра компьютерных приложений Университета Бундельханда и степень бакалавра по математике Делийского университета. Ранее работал в Dev Bhoomi Uttarakhand University, ABES Engineering College и Lovely Professional University (Индия). Педагогический стаж — 4,5 года. Основные направления: искусственный интеллект, машинное обучение, сетевая безопасность. Также имеет результаты UGC JRF 2022, UGC NET 2022, GATE CS/IT (2021, 2026) и GATE DS & AI (2026).',
      },
    ],
  },
  'dr-j-esther': {
    position: {
      uz: 'Dotsent, Axborot texnologiyalari muhandisligi yo‘nalishi',
      en: 'Associate Professor, Information Technology Engineering',
      ru: 'Доцент, направление «Инженерия информационных технологий»',
    },
    field: {
      uz: 'Ph.D. (Kompyuter fanlari), MCA, M.Phil, SET',
      en: 'Ph.D. (Computer Science), MCA, M.Phil, SET',
      ru: 'Ph.D. (компьютерные науки), MCA, M.Phil, SET',
    },
    unit: {
      uz: 'Axborot texnologiyalari muhandisligi kafedrasi',
      en: 'Department of Information Technology Engineering',
      ru: 'Кафедра инженерии информационных технологий',
    },
    unitKind: 'dept',
    country: {
      uz: 'Hindiston',
      en: 'India',
      ru: 'Индия',
    },
    flag: 'https://flagcdn.com/in.svg',
    subjects: [
      {
        uz: 'Sun’iy intellekt',
        en: 'Artificial Intelligence',
        ru: 'Искусственный интеллект',
      },
      {
        uz: 'Mashinaviy o‘rganish',
        en: 'Machine Learning',
        ru: 'Машинное обучение',
      },
      {
        uz: 'Chuqur o‘rganish',
        en: 'Deep Learning',
        ru: 'Глубокое обучение',
      },
      {
        uz: 'Raqamli tasvirlarni qayta ishlash',
        en: 'Digital Image Processing',
        ru: 'Цифровая обработка изображений',
      },
      {
        uz: 'Data Science',
        en: 'Data Science',
        ru: 'Data Science',
      },
    ],
    bio: [
      {
        uz: '22 yildan ortiq pedagogik va ilmiy faoliyat tajribasiga ega. Avval Zambiyadagi DMI St. Eugene universitetida dekan va kafedra mudiri lavozimlarida ishlagan.',
        en: 'Has more than 22 years of teaching and research experience. Previously served as Dean and Head of Department at DMI St. Eugene University, Zambia.',
        ru: 'Более 22 лет педагогической и научной деятельности. Ранее работала деканом и заведующей кафедрой в университете DMI St. Eugene (Замбия).',
      },
      {
        uz: 'Ilmiy yo‘nalishlari: sun’iy intellekt (AI), mashinaviy o‘rganish (Machine Learning), chuqur o‘rganish (Deep Learning), raqamli tasvirlarni qayta ishlash va Data Science.',
        en: 'Research interests: Artificial Intelligence (AI), Machine Learning, Deep Learning, Digital Image Processing and Data Science.',
        ru: 'Научные интересы: искусственный интеллект (AI), машинное обучение (Machine Learning), глубокое обучение (Deep Learning), цифровая обработка изображений и Data Science.',
      },
      {
        uz: 'Asosiy yutuqlari: 3 ta ilmiy kitob muallifi, xalqaro ilmiy nashrlar muallifi, 2 nafar PhD tadqiqotchisiga ilmiy rahbarlik qilgan hamda 100 dan ortiq talaba loyihalariga rahbarlik qilgan.',
        en: 'Key achievements: author of 3 academic books and of publications in international journals; supervised 2 PhD scholars and guided more than 100 student projects.',
        ru: 'Основные достижения: автор 3 научных книг и публикаций в международных научных изданиях; научный руководитель 2 соискателей PhD, руководила более чем 100 студенческими проектами.',
      },
    ],
  },
  'd-bharath-reddy': {
    position: {
      uz: 'Assistent professor, Axborot texnologiyalari (BSc IT) yo‘nalishi',
      en: 'Assistant Professor, Information Technology (BSc IT)',
      ru: 'Ассистент-профессор, информационные технологии (BSc IT)',
    },
    field: {
      uz: 'PhD (Kompyuter fanlari), MCA',
      en: 'PhD in Computer Science, MCA',
      ru: 'PhD по компьютерным наукам, MCA',
    },
    unit: {
      uz: 'Axborot texnologiyalari fanlari fakulteti',
      en: 'Faculty of Information Technology Sciences',
      ru: 'Факультет информационно-технологических наук',
    },
    unitKind: 'faculty',
    country: {
      uz: 'Hindiston',
      en: 'India',
      ru: 'Индия',
    },
    flag: 'https://flagcdn.com/in.svg',
    subjects: [
      {
        uz: 'Sun’iy intellekt',
        en: 'Artificial Intelligence',
        ru: 'Искусственный интеллект',
      },
      {
        uz: 'Mashinali o‘rganish',
        en: 'Machine Learning',
        ru: 'Машинное обучение',
      },
    ],
    bio: [
      {
        uz: 'Reva universitetida (Bangalore) MCA va Bharath universitetida (Chennai) Kompyuter fanlari bo‘yicha PhD darajasini olgan.',
        en: 'Holds an MCA from Reva University, Bangalore, and a PhD in Computer Science from Bharath University, Chennai.',
        ru: 'Имеет степень MCA Университета Рева (Бангалор) и PhD по компьютерным наукам Университета Бхарат (Ченнаи).',
      },
      {
        uz: '6 yildan ortiq kasbiy tajribaga ega. Hozirda Sambhram universitetida (Jizzax, O‘zbekiston) assistent professor; avval Sambhram texnologiya institutida (Bangalore) va Zkteco Biometrics India Pvt. Ltd kompaniyasida ishlagan.',
        en: 'Has over 6 years of professional experience. Currently an Assistant Professor at Sambhram University, Jizzakh, Uzbekistan; previously worked at Sambhram Institute of Technology, Bangalore, and Zkteco Biometrics India Pvt. Ltd.',
        ru: 'Профессиональный опыт — более 6 лет. В настоящее время — ассистент-профессор Университета Самбхрам (Джизак, Узбекистан); ранее работал в Технологическом институте Самбхрам (Бангалор) и компании Zkteco Biometrics India Pvt. Ltd.',
      },
      {
        uz: 'Ilmiy qiziqishlari: sun’iy intellekt (AI), mashinali o‘rganish, chuqur o‘rganish, raqamli tasvirlarga ishlov berish, ma’lumotlar fani va robototexnika.',
        en: 'Research interests: Artificial Intelligence (AI), Machine Learning, Deep Learning, Digital Image Processing, Data Science and Robotics.',
        ru: 'Научные интересы: искусственный интеллект (AI), машинное обучение, глубокое обучение, цифровая обработка изображений, наука о данных и робототехника.',
      },
      {
        uz: 'Asosiy yutuqlari: mashinali o‘rganish bo‘yicha 1 ta Buyuk Britaniya dizayn patenti va xalqaro nashrlarda 2 ta kitob bobi; bakalavriat talabalarining 30 dan ortiq loyihasiga rahbarlik qilgan.',
        en: 'Key achievements: 1 UK design patent on Machine Learning and 2 book chapters in international publications; guided more than 30 undergraduate student projects.',
        ru: 'Основные достижения: 1 патент Великобритании на промышленный образец по машинному обучению и 2 главы в книгах международных изданий; руководил более чем 30 студенческими проектами бакалавриата.',
      },
    ],
  },
  'radhakrishnan-m': {
    position: {
      uz: 'Assistent professor, Axborot texnologiyalari (BS-IT) yo‘nalishi',
      en: 'Assistant Professor, Information Technology (BS-IT)',
      ru: 'Ассистент-профессор, направление «Информационные технологии» (BS-IT)',
    },
    field: {
      uz: 'PhD tadqiqotchisi (kompyuter fanlari va muhandisligi, Anna University)',
      en: 'PhD Scholar (Computer Science and Engineering, Anna University)',
      ru: 'Соискатель PhD (компьютерные науки и инженерия, Anna University)',
    },
    unit: {
      uz: 'Axborot texnologiyalari fanlari fakulteti',
      en: 'Faculty of Information Technology Sciences',
      ru: 'Факультет информационно-технологических наук',
    },
    unitKind: 'faculty',
    country: {
      uz: 'Hindiston',
      en: 'India',
      ru: 'Индия',
    },
    flag: 'https://flagcdn.com/in.svg',
    bio: [
      {
        uz: 'Hindistonning Anna University universitetida kompyuter fanlari va muhandisligi yo‘nalishida tahsil olgan, ayni vaqtda PhD ilmiy darajasi ustida izlanish olib bormoqda.',
        en: 'Studied Computer Science and Engineering at Anna University, India, and is currently pursuing a PhD.',
        ru: 'Получил образование по специальности «Компьютерные науки и инженерия» в Anna University (Индия), в настоящее время работает над диссертацией PhD.',
      },
      {
        uz: '12 yillik pedagogik va 12,5 yillik umumiy kasbiy tajribaga ega.',
        en: 'Has 12 years of teaching experience and 12.5 years of overall professional experience.',
        ru: 'Имеет 12 лет преподавательского и 12,5 лет общего профессионального стажа.',
      },
      {
        uz: 'Ilmiy qiziqishlari: simsiz aloqa texnologiyalari, Device-to-Device (D2D) kommunikatsiyasi, mashinaviy o‘rganish va kompyuter tarmoqlari.',
        en: 'Research interests: wireless communication technologies, Device-to-Device (D2D) communication, machine learning and computer networks.',
        ru: 'Научные интересы: технологии беспроводной связи, коммуникация Device-to-Device (D2D), машинное обучение и компьютерные сети.',
      },
      {
        uz: 'NPTEL Star sertifikatlariga ega, 3 ta darslik muallifi hamda IEEE ilmiy maqolalari va jurnallarida chop etilgan tadqiqotlar muallifi.',
        en: 'Holds NPTEL Star certificates, is the author of 3 textbooks and of research published in IEEE papers and journals.',
        ru: 'Обладатель сертификатов NPTEL Star, автор 3 учебников и исследований, опубликованных в статьях и журналах IEEE.',
      },
    ],
  },
  's-manivannan': {
    position: {
      uz: 'Assistent professor, Axborot texnologiyalari (BSc IT) yo‘nalishi',
      en: 'Assistant Professor, Information Technology (BSc IT)',
      ru: 'Ассистент-профессор, направление «Информационные технологии» (BSc IT)',
    },
    field: {
      uz: 'B.E., M.E. (Kompyuter fanlari va muhandisligi); PhD tadqiqotchisi, Anna University',
      en: 'B.E., M.E. (Computer Science and Engineering); PhD Scholar, Anna University',
      ru: 'B.E., M.E. (компьютерные науки и инженерия); соискатель PhD, Anna University',
    },
    unit: {
      uz: 'Axborot texnologiyalari fanlari fakulteti',
      en: 'Faculty of Information Technology Sciences',
      ru: 'Факультет информационно-технологических наук',
    },
    unitKind: 'faculty',
    country: {
      uz: 'Hindiston',
      en: 'India',
      ru: 'Индия',
    },
    flag: 'https://flagcdn.com/in.svg',
    subjects: [
      {
        uz: 'Sun’iy intellekt',
        en: 'Artificial Intelligence',
        ru: 'Искусственный интеллект',
      },
      {
        uz: 'Mashinaviy o‘rganish',
        en: 'Machine Learning',
        ru: 'Машинное обучение',
      },
      {
        uz: 'Buyumlar interneti (IoT)',
        en: 'Internet of Things (IoT)',
        ru: 'Интернет вещей (IoT)',
      },
      {
        uz: 'Chuqur o‘rganish',
        en: 'Deep Learning',
        ru: 'Глубокое обучение',
      },
      {
        uz: 'Tasvirlarni qayta ishlash',
        en: 'Image Processing',
        ru: 'Обработка изображений',
      },
    ],
    bio: [
      {
        uz: 'Kompyuter fanlari va muhandisligi bo‘yicha B.E. va M.E. darajalariga ega, ayni vaqtda Anna University universitetida PhD ilmiy darajasi ustida izlanish olib bormoqda.',
        en: 'Holds B.E. and M.E. degrees in Computer Science and Engineering and is currently pursuing a PhD at Anna University.',
        ru: 'Имеет степени B.E. и M.E. по компьютерным наукам и инженерии, в настоящее время работает над диссертацией PhD в Anna University.',
      },
      {
        uz: '16 yillik pedagogik tajribaga ega. Don Bosco Polytechnic College, PSN College of Engineering and Technology hamda Malla Reddy College of Engineering oliy ta’lim muassasalarida ishlagan.',
        en: 'Has 16 years of teaching experience. Previously worked at Don Bosco Polytechnic College, PSN College of Engineering and Technology and Malla Reddy College of Engineering.',
        ru: '16 лет педагогического стажа. Работал в Don Bosco Polytechnic College, PSN College of Engineering and Technology и Malla Reddy College of Engineering.',
      },
      {
        uz: 'Ilmiy yo‘nalishlari: sun’iy intellekt (AI) va mashinaviy o‘rganish (ML), buyumlar interneti (IoT), chuqur o‘rganish va tasvirlarni qayta ishlash, aqlli qishloq xo‘jaligi tizimlari.',
        en: 'Research interests: Artificial Intelligence (AI) and Machine Learning (ML), Internet of Things (IoT), Deep Learning and Image Processing, Smart Agriculture Systems.',
        ru: 'Научные интересы: искусственный интеллект (AI) и машинное обучение (ML), Интернет вещей (IoT), глубокое обучение и обработка изображений, интеллектуальные системы для сельского хозяйства.',
      },
      {
        uz: 'Asosiy yutuqlari: blockchain kommunikatsiyasi bo‘yicha 1 ta Buyuk Britaniya dizayn patenti; IoT va ML yo‘nalishlarida 7 ta Hindiston patenti; 3 ta darslik muallifi; Scopus bazasidagi ilmiy nashrlar va bir nechta NPTEL sertifikatlari sohibi.',
        en: 'Key achievements: 1 UK design patent on blockchain communication; 7 Indian patents in IoT and ML; author of 3 textbooks; publications indexed in Scopus and several NPTEL certifications.',
        ru: 'Основные достижения: 1 патент Великобритании на промышленный образец в области блокчейн-коммуникаций; 7 патентов Индии в области IoT и ML; автор 3 учебников; публикации в базе Scopus и несколько сертификатов NPTEL.',
      },
    ],
  },
  'dilli-samadhi': {
    position: {
      uz: 'Dotsent v.b., Biznes boshqaruvi kafedrasi',
      en: 'Acting Associate Professor, Department of Business Management',
      ru: 'И.о. доцента, кафедра бизнес-управления',
    },
    field: {
      uz: 'Iqtisodiyot fanlari bo‘yicha falsafa doktori (PhD)',
      en: 'PhD in Economics',
      ru: 'PhD по экономическим наукам',
    },
    unit: {
      uz: 'Biznes boshqaruvi fakulteti',
      en: 'Faculty of Business Administration',
      ru: 'Факультет бизнес-администрирования',
    },
    unitKind: 'faculty',
    country: {
      uz: 'Hindiston',
      en: 'India',
      ru: 'Индия',
    },
    flag: 'https://flagcdn.com/in.svg',
    subjects: [
      {
        uz: 'Biznes boshqaruvi',
        en: 'Business Management',
        ru: 'Бизнес-управление',
      },
      {
        uz: 'Moliya va soliq',
        en: 'Finance and Taxation',
        ru: 'Финансы и налогообложение',
      },
    ],
    bio: [
      {
        uz: 'Ta’lim:',
        en: 'Education:',
        ru: 'Образование:',
      },
      {
        uz: '• 2007 – Sri Venkateswara universiteti (Tirupati, Andhra-Pradesh, Hindiston): bakalavr.',
        en: "• 2007 – Sri Venkateswara University (Tirupati, Andhra Pradesh, India): Bachelor's degree.",
        ru: '• 2007 – Университет Шри Венкатесвара (Тирупати, Андхра-Прадеш, Индия): бакалавриат.',
      },
      {
        uz: '• 2009 – Sri Venkateswara universiteti (Tirupati): magistratura.',
        en: "• 2009 – Sri Venkateswara University (Tirupati): Master's degree.",
        ru: '• 2009 – Университет Шри Венкатесвара (Тирупати): магистратура.',
      },
      {
        uz: '• 2013 – Annamalai universiteti (Chennai, Tamil Nadu, Hindiston): moliya va soliq bo‘yicha aspirantura diplomi.',
        en: '• 2013 – Annamalai University (Chennai, Tamil Nadu, India): PG Diploma in Finance and Taxation.',
        ru: '• 2013 – Университет Аннамалай (Ченнаи, Тамилнад, Индия): послевузовский диплом по финансам и налогообложению.',
      },
      {
        uz: '• 2014 – Sri Venkateswara universiteti (Tirupati): PhD.',
        en: '• 2014 – Sri Venkateswara University (Tirupati): PhD.',
        ru: '• 2014 – Университет Шри Венкатесвара (Тирупати): PhD.',
      },
      {
        uz: '• 2015 – Sri Venkateswara universiteti (Tirupati): magistratura (MBA).',
        en: '• 2015 – Sri Venkateswara University (Tirupati): Master of Business Administration (MBA).',
        ru: '• 2015 – Университет Шри Венкатесвара (Тирупати): магистратура (MBA).',
      },
      {
        uz: 'Ish tajribasi:',
        en: 'Work experience:',
        ru: 'Опыт работы:',
      },
      {
        uz: '• 2009–2010 – Davlat darajasi kolleji (Nagari, Andhra-Pradesh), Savdo bo‘limi: mehmon o‘qituvchi.',
        en: '• 2009–2010 – Government Degree College (Nagari, Andhra Pradesh), Department of Commerce: Guest Faculty.',
        ru: '• 2009–2010 – Государственный колледж (Нагари, Андхра-Прадеш), отделение коммерции: приглашённый преподаватель.',
      },
      {
        uz: '• 2011–2012 – Padmavati darajasi va PG kolleji (Kavali, Andhra-Pradesh), Savdo bo‘limi: o‘qituvchi.',
        en: '• 2011–2012 – Padmavati Degree and PG College (Kavali, Andhra Pradesh), Department of Commerce: Lecturer.',
        ru: '• 2011–2012 – Колледж Падмавати (Кавали, Андхра-Прадеш), отделение коммерции: преподаватель.',
      },
      {
        uz: '• 2012–2013 – MSR Degree kolleji (Kavali, Andhra-Pradesh), Savdo bo‘limi: o‘qituvchi.',
        en: '• 2012–2013 – MSR Degree College (Kavali, Andhra Pradesh), Department of Commerce: Lecturer.',
        ru: '• 2012–2013 – Колледж MSR (Кавали, Андхра-Прадеш), отделение коммерции: преподаватель.',
      },
      {
        uz: '• 2014–2015 – Seshachala Venkata Subbaiah PG kolleji (Javoharlal Neru texnologik universitetiga qarashli, Anantapur, Andhra-Pradesh).',
        en: '• 2014–2015 – Seshachala Venkata Subbaiah PG College (affiliated to Jawaharlal Nehru Technological University, Anantapur, Andhra Pradesh).',
        ru: '• 2014–2015 – PG-колледж Сешачала Венката Суббайя (при Технологическом университете имени Джавахарлала Неру, Анантапур, Андхра-Прадеш).',
      },
      {
        uz: '• 2015–2017 – Bangalor menejment tadqiqotlari instituti (Bangalor universitetiga aloqador, Karnataka): dotsent.',
        en: '• 2015–2017 – Bangalore Institute of Management Studies (affiliated to Bangalore University, Karnataka): Associate Professor.',
        ru: '• 2015–2017 – Бангалорский институт исследований менеджмента (при Бангалорском университете, Карнатака): доцент.',
      },
      {
        uz: '• 2018–2021 – Chadalavada Ramanamma muhandislik kolleji (Autonomous, Tirupati), Menejment tadqiqotlari kafedrasi: dotsent.',
        en: '• 2018–2021 – Chadalawada Ramanamma Engineering College (Autonomous, Tirupati), Department of Management Studies: Associate Professor.',
        ru: '• 2018–2021 – Инженерный колледж Чадалавада Раманамма (Autonomous, Тирупати), кафедра исследований менеджмента: доцент.',
      },
      {
        uz: '• 2022-yildan hozirgacha – Sambhram universiteti (Jizzax, O‘zbekiston), Biznes boshqaruvi kafedrasi: dotsent.',
        en: '• 2022–present – Sambhram University (Jizzakh, Uzbekistan), Department of Business Management: Associate Professor.',
        ru: '• 2022 – настоящее время – Университет Самбхрам (Джизак, Узбекистан), кафедра бизнес-управления: доцент.',
      },
    ],
  },
  'dr-venkatarathnam-nakka': {
    position: {
      uz: 'Professor-o‘qituvchi, Hisob va moliyaviy boshqaruv',
      en: 'Faculty Member, Accounting and Financial Management',
      ru: 'Преподаватель, учёт и финансовый менеджмент',
    },
    field: {
      uz: 'PhD',
      en: 'PhD',
      ru: 'PhD',
    },
    unit: {
      uz: 'Biznes boshqaruvi fakulteti',
      en: 'Faculty of Business Administration',
      ru: 'Факультет бизнес-администрирования',
    },
    unitKind: 'faculty',
    country: {
      uz: 'Hindiston',
      en: 'India',
      ru: 'Индия',
    },
    flag: 'https://flagcdn.com/in.svg',
    subjects: [
      {
        uz: 'Hisob',
        en: 'Accounting',
        ru: 'Бухгалтерский учёт',
      },
      {
        uz: 'Moliyaviy boshqaruv',
        en: 'Financial Management',
        ru: 'Финансовый менеджмент',
      },
    ],
    bio: [
      {
        uz: 'Ish tajribasi:',
        en: 'Work experience:',
        ru: 'Опыт работы:',
      },
      {
        uz: '• 2022–2024 – Sambhram Universiteti (Jizzax, O‘zbekiston): Biznes boshqaruvi fakulteti dekani.',
        en: '• 2022–2024 – Sambhram University (Jizzakh, Uzbekistan): Dean of the Faculty of Business Management.',
        ru: '• 2022–2024 – Университет Самбхрам (Джизак, Узбекистан): декан факультета бизнес-управления.',
      },
      {
        uz: '• 2022–2024 – Sambhram Universiteti: Imtihonlar nazorati bo‘yicha mas’ul shaxs (Controller of Examinations).',
        en: '• 2022–2024 – Sambhram University: Controller of Examinations.',
        ru: '• 2022–2024 – Университет Самбхрам: ответственный за контроль экзаменов (Controller of Examinations).',
      },
      {
        uz: '• 2022–2024 – Sambhram Universiteti: O‘quv dasturlari kengashi (BOS – Board of Studies) raisi.',
        en: '• 2022–2024 – Sambhram University: Chairman of the Board of Studies (BOS).',
        ru: '• 2022–2024 – Университет Самбхрам: председатель совета по учебным программам (BOS – Board of Studies).',
      },
      {
        uz: '• 2022–2024 – Sambhram Universiteti: turli akademik maslahat qo‘mitalarining mas’uli.',
        en: '• 2022–2024 – Sambhram University: In-Charge of Academic Advisory Committees.',
        ru: '• 2022–2024 – Университет Самбхрам: ответственный за академические консультативные комитеты.',
      },
      {
        uz: '• 2022-yildan hozirgacha – Bharathidasan Universiteti (Tamil Nadu): PhD dissertatsiyalarini baholovchi xorijiy ekspert (Foreign Examiner).',
        en: '• 2022–present – Bharathidasan University (Tamil Nadu): Foreign Examiner for PhD theses.',
        ru: '• 2022 – настоящее время – Университет Бхаратидасан (Тамилнад): иностранный эксперт по оценке диссертаций PhD (Foreign Examiner).',
      },
      {
        uz: '• 2020–2022 – SVEC, Tirupati: O‘quv dasturlari kengashi (BOS) a’zosi.',
        en: '• 2020–2022 – SVEC, Tirupati: Member of the Board of Studies (BOS).',
        ru: '• 2020–2022 – SVEC, Тирупати: член совета по учебным программам (BOS).',
      },
      {
        uz: '• 2018–2020 – SVEC, Tirupati: Imtihonlar bo‘yicha koordinator.',
        en: '• 2018–2020 – SVEC, Tirupati: Co-ordinator for Examinations.',
        ru: '• 2018–2020 – SVEC, Тирупати: координатор по экзаменам.',
      },
      {
        uz: '• 2017–2018 – SVEC, Tirupati: B.Com., M.Com. va MBA dasturlari uchun o‘quv rejasini tayyorlash bo‘yicha Akademik maslahat kengashi a’zosi.',
        en: '• 2017–2018 – SVEC, Tirupati: Member of the Academic Advisory Board for preparing the curriculum of the B.Com., M.Com. and MBA programmes.',
        ru: '• 2017–2018 – SVEC, Тирупати: член академического консультативного совета по разработке учебного плана программ B.Com., M.Com. и MBA.',
      },
      {
        uz: '• 2016–2017 – SVEC, Tirupati: Intizom qo‘mitasi koordinatori.',
        en: '• 2016–2017 – SVEC, Tirupati: Co-ordinator for the Discipline Committee.',
        ru: '• 2016–2017 – SVEC, Тирупати: координатор дисциплинарного комитета.',
      },
    ],
  },
  'subhadhanuraja-g': {
    position: {
      uz: 'Dotsent, Biznesni boshqarish kafedrasi',
      en: 'Associate Professor, Department of Business Administration',
      ru: 'Доцент, кафедра управления бизнесом',
    },
    field: {
      uz: 'PhD, MBA, ME',
      en: 'PhD, MBA, ME',
      ru: 'PhD, MBA, ME',
    },
    unit: {
      uz: 'Biznes boshqaruvi fakulteti',
      en: 'Faculty of Business Administration',
      ru: 'Факультет бизнес-администрирования',
    },
    unitKind: 'faculty',
    country: {
      uz: 'Hindiston',
      en: 'India',
      ru: 'Индия',
    },
    flag: 'https://flagcdn.com/in.svg',
    subjects: [
      {
        uz: 'Biznesni boshqarish',
        en: 'Business Administration',
        ru: 'Управление бизнесом',
      },
      {
        uz: 'Logistika menejmenti',
        en: 'Logistics Management',
        ru: 'Логистический менеджмент',
      },
    ],
    bio: [
      {
        uz: 'Ta’lim:',
        en: 'Education:',
        ru: 'Образование:',
      },
      {
        uz: '• 2026 – Bharath universiteti (Chennai, Hindiston): Biznesni boshqarish bo‘yicha PhD.',
        en: '• 2026 – Bharath University (Chennai, India): PhD in Business Administration.',
        ru: '• 2026 – Университет Бхарат (Ченнаи, Индия): PhD по управлению бизнесом.',
      },
      {
        uz: '• 2022 – Alagappa universiteti (Karaikudi, Hindiston): Logistika menejmenti bo‘yicha MBA.',
        en: '• 2022 – Alagappa University (Karaikudi, India): MBA in Logistics Management.',
        ru: '• 2022 – Университет Алагаппа (Карайкуди, Индия): MBA по логистическому менеджменту.',
      },
      {
        uz: '• 2016 – Anna universiteti (Chennai, Hindiston): Aviatsiya muhandisligi bo‘yicha ME.',
        en: '• 2016 – Anna University (Chennai, India): ME in Aeronautical Engineering.',
        ru: '• 2016 – Университет Анна (Ченнаи, Индия): ME по авиационной инженерии.',
      },
      {
        uz: '• 2013 – Anna universiteti (Chennai, Hindiston): Aviatsiya muhandisligi bo‘yicha BE.',
        en: '• 2013 – Anna University (Chennai, India): BE in Aeronautical Engineering.',
        ru: '• 2013 – Университет Анна (Ченнаи, Индия): BE по авиационной инженерии.',
      },
      {
        uz: 'Ish tajribasi:',
        en: 'Work experience:',
        ru: 'Опыт работы:',
      },
      {
        uz: '• 2013–2014 – PARK tadqiqot markazi (Coimbatore, Hindiston), Muhandislik kafedrasi: tadqiqotchi-yordamchi (JRF).',
        en: '• 2013–2014 – PARK Research Centre (Coimbatore, India), Department of Engineering: Junior Research Fellow (JRF).',
        ru: '• 2013–2014 – Исследовательский центр PARK (Коимбатур, Индия), инженерная кафедра: младший научный сотрудник (JRF).',
      },
      {
        uz: '• 2016 – 2019 (fevral) – Hindustan akademiyasi (Bangalore, Hindiston), Aviatsiya tadqiqotlari kafedrasi: assistent-professor.',
        en: '• 2016 – February 2019 – Hindustan Academy (Bangalore, India), Department of Aviation Studies: Assistant Professor.',
        ru: '• 2016 – февраль 2019 – Академия Хиндустан (Бангалор, Индия), кафедра авиационных исследований: ассистент-профессор.',
      },
      {
        uz: '• 2019 (mart) – 2020 – Ruanda mudofaa kuchlari (Gabiro, Ruanda), Muhandislik kafedrasi: assistent-professor.',
        en: '• March 2019 – 2020 – Rwanda Defence Force (Gabiro, Rwanda), Department of Engineering: Assistant Professor.',
        ru: '• Март 2019 – 2020 – Силы обороны Руанды (Габиро, Руанда), инженерная кафедра: ассистент-профессор.',
      },
      {
        uz: '• 2020 – 2021 (iyul) – Hindustan biznes maktabi (Bangalore, Hindiston): Aviatsiya menejmenti kafedrasi mudiri.',
        en: '• 2020 – July 2021 – Hindustan Business School (Bangalore, India): Head of the Department of Aviation Management.',
        ru: '• 2020 – июль 2021 – Бизнес-школа Хиндустан (Бангалор, Индия): заведующий кафедрой авиационного менеджмента.',
      },
      {
        uz: '• 2021–2022 – Feeali (Maldiv orollari): Menejment kafedrasi mudiri.',
        en: '• 2021–2022 – Feeali (Maldives): Head of the Department of Management.',
        ru: '• 2021–2022 – Feeali (Мальдивские острова): заведующий кафедрой менеджмента.',
      },
      {
        uz: '• 2022-yil sentabrdan hozirgacha – Sambhram universiteti (Jizzax), Biznesni boshqarish kafedrasi: assistent-professor.',
        en: '• September 2022 – present – Sambhram University (Jizzakh), Department of Business Administration: Assistant Professor.',
        ru: '• С сентября 2022 по настоящее время – Университет Самбхрам (Джизак), кафедра управления бизнесом: ассистент-профессор.',
      },
    ],
  },
  'dr-mahamani-mahadevan': {
    position: {
      uz: 'Assistent professor, Biznes boshqaruvi fakulteti',
      en: 'Assistant Professor, Faculty of Business Administration',
      ru: 'Ассистент-профессор, факультет бизнес-администрирования',
    },
    field: {
      uz: 'PhD (inson resurslarini boshqarish va tashkiliy xulq-atvor, Gandhigram Rural Institute)',
      en: 'PhD (Human Resource Management and Organizational Behaviour, Gandhigram Rural Institute)',
      ru: 'PhD (управление человеческими ресурсами и организационное поведение, Gandhigram Rural Institute)',
    },
    unit: {
      uz: 'Biznes boshqaruvi fakulteti',
      en: 'Faculty of Business Administration',
      ru: 'Факультет бизнес-администрирования',
    },
    unitKind: 'faculty',
    country: {
      uz: 'Hindiston',
      en: 'India',
      ru: 'Индия',
    },
    flag: 'https://flagcdn.com/in.svg',
    bio: [
      {
        uz: 'Hindistonning Gandhigram Rural Institute universitetida tahsil olgan, inson resurslarini boshqarish va tashkiliy xulq-atvor yo‘nalishida PhD ilmiy darajasiga ega.',
        en: 'Studied at Gandhigram Rural Institute, India, and holds a PhD in Human Resource Management and Organizational Behaviour.',
        ru: 'Образование: Gandhigram Rural Institute (Индия); степень PhD в области управления человеческими ресурсами и организационного поведения.',
      },
      {
        uz: 'Oliy ta’lim sohasida 8 yillik pedagogik va 9 yillik umumiy kasbiy tajribaga ega.',
        en: 'Has 8 years of teaching experience in higher education and 9 years of overall professional experience.',
        ru: 'Стаж: 8 лет преподавания в высшем образовании и 9 лет общего профессионального опыта.',
      },
      {
        uz: 'Ilmiy izlanishlari: inson resurslarini boshqarish, hissiy intellekt, sun’iy intellekt va raqamli biznes.',
        en: 'Research areas: human resource management, emotional intelligence, artificial intelligence and digital business.',
        ru: 'Научные интересы: управление человеческими ресурсами, эмоциональный интеллект, искусственный интеллект и цифровой бизнес.',
      },
      {
        uz: 'Ilmiy loyihalarda ishtirok etgan, kitoblar nashr ettirgan va yosh ijtimoiy olim sifatida e’tirof etilgan.',
        en: 'Has taken part in research projects, published books and has been recognized as a young social scientist.',
        ru: 'Участие в научных проектах, автор книг; признание в качестве молодого учёного в области социальных наук.',
      },
    ],
  },
  'dr-krishnasamy-srinivasan': {
    position: {
      uz: 'Professor-o‘qituvchi, B.B.A — Biznes boshqaruvi departamenti',
      en: 'Faculty member, B.B.A — Department of Business Administration',
      ru: 'Преподаватель, B.B.A — департамент бизнес-администрирования',
    },
    field: {
      uz: 'M.Com, M.Phil, M.B.A, Ph.D',
      en: 'M.Com, M.Phil, M.B.A, Ph.D',
      ru: 'M.Com, M.Phil, M.B.A, Ph.D',
    },
    unit: {
      uz: 'Biznes boshqaruvi fakulteti',
      en: 'Faculty of Business Administration',
      ru: 'Факультет бизнес-администрирования',
    },
    unitKind: 'faculty',
    country: {
      uz: 'Hindiston',
      en: 'India',
      ru: 'Индия',
    },
    flag: 'https://flagcdn.com/in.svg',
    bio: [
      {
        uz: 'Mutaxassisligi: biznes boshqaruvi.',
        en: 'Specialization: business administration.',
        ru: 'Специализация: бизнес-администрирование.',
      },
      {
        uz: 'Ilmiy darajalari: M.Com, M.Phil, M.B.A, Ph.D.',
        en: 'Degrees: M.Com, M.Phil, M.B.A, Ph.D.',
        ru: 'Учёные степени: M.Com, M.Phil, M.B.A, Ph.D.',
      },
      {
        uz: 'Jizzax Sambhram universitetining B.B.A — Biznes boshqaruvi departamentida professor-o‘qituvchi sifatida faoliyat yuritadi.',
        en: 'Teaches at the B.B.A — Department of Business Administration of Jizzakh Sambhram University.',
        ru: 'Преподаёт на департаменте бизнес-администрирования (B.B.A) Джизакского университета Sambhram.',
      },
    ],
  },
  'deepoo-siby': {
    position: {
      uz: 'Professor-o‘qituvchi, B.B.A — Biznes boshqaruvi departamenti',
      en: 'Faculty member, B.B.A — Department of Business Administration',
      ru: 'Преподаватель, B.B.A — департамент бизнес-администрирования',
    },
    field: {
      uz: 'M.Com, MBA, Ph.D',
      en: 'M.Com, MBA, Ph.D',
      ru: 'M.Com, MBA, Ph.D',
    },
    unit: {
      uz: 'Biznes boshqaruvi fakulteti',
      en: 'Faculty of Business Administration',
      ru: 'Факультет бизнес-администрирования',
    },
    unitKind: 'faculty',
    country: {
      uz: 'Hindiston',
      en: 'India',
      ru: 'Индия',
    },
    flag: 'https://flagcdn.com/in.svg',
    bio: [
      {
        uz: 'Mutaxassisligi: biznes boshqaruvi.',
        en: 'Specialization: business administration.',
        ru: 'Специализация: бизнес-администрирование.',
      },
      {
        uz: 'Ilmiy darajalari: M.Com, MBA, Ph.D.',
        en: 'Degrees: M.Com, MBA, Ph.D.',
        ru: 'Учёные степени: M.Com, MBA, Ph.D.',
      },
      {
        uz: 'Jizzax Sambhram universitetining B.B.A — Biznes boshqaruvi departamentida professor-o‘qituvchi sifatida faoliyat yuritadi.',
        en: 'Teaches at the B.B.A — Department of Business Administration of Jizzakh Sambhram University.',
        ru: 'Преподаёт на департаменте бизнес-администрирования (B.B.A) Джизакского университета Sambhram.',
      },
    ],
  },
  'dr-s-sivasubramanian': {
    position: {
      uz: 'Dotsent, Biznesni boshqarish',
      en: 'Associate Professor, Business Administration',
      ru: 'Доцент, управление бизнесом',
    },
    field: {
      uz: 'Biznesni boshqarish bo‘yicha falsafa doktori (PhD)',
      en: 'PhD in Business Administration',
      ru: 'PhD по управлению бизнесом',
    },
    unit: {
      uz: 'Biznes boshqaruvi fakulteti',
      en: 'Faculty of Business Administration',
      ru: 'Факультет бизнес-администрирования',
    },
    unitKind: 'faculty',
    country: {
      uz: 'Hindiston',
      en: 'India',
      ru: 'Индия',
    },
    flag: 'https://flagcdn.com/in.svg',
    subjects: [
      {
        uz: 'Biznesni boshqarish',
        en: 'Business Administration',
        ru: 'Управление бизнесом',
      },
    ],
    bio: [
      {
        uz: 'Ta’lim:',
        en: 'Education:',
        ru: 'Образование:',
      },
      {
        uz: '• 2007 – KLN muhandislik kolleji (Anna universiteti): avtomobilsozlik muhandisligi bo‘yicha bakalavr (BE).',
        en: '• 2007 – KLN College of Engineering (Anna University): BE in Automobile Engineering.',
        ru: '• 2007 – Инженерный колледж KLN (Университет Анна): бакалавр (BE) по автомобильной инженерии.',
      },
      {
        uz: '• 2011 – NIFE: yong‘in va xavfsizlik muhandisligi diplomi.',
        en: '• 2011 – NIFE: Diploma in Fire and Safety Engineering.',
        ru: '• 2011 – NIFE: диплом по пожарной и промышленной безопасности.',
      },
      {
        uz: '• 2012 – Koventri universiteti, London filiali (Buyuk Britaniya): global biznes bo‘yicha magistratura.',
        en: "• 2012 – Coventry University, London Campus (UK): Master's degree in Global Business.",
        ru: '• 2012 – Университет Ковентри, лондонский кампус (Великобритания): магистратура по направлению «Глобальный бизнес».',
      },
      {
        uz: '• 2020 – Madurai Kamaraj universiteti (Madurai), Yoshlarni qo‘llab-quvvatlash maktabi, Yoshlar farovonligi tadqiqotlari kafedrasi: biznesni boshqarish bo‘yicha PhD.',
        en: '• 2020 – Madurai Kamaraj University (Madurai), School of Youth Empowerment, Department of Youth Welfare Studies: PhD in Business Administration.',
        ru: '• 2020 – Университет Мадурай Камарадж (Мадурай), школа поддержки молодёжи, кафедра исследований благополучия молодёжи: PhD по управлению бизнесом.',
      },
      {
        uz: 'Ish tajribasi:',
        en: 'Work experience:',
        ru: 'Опыт работы:',
      },
      {
        uz: '• 2007–2008 – Global Refinishes kompaniyasi (DuPont bo‘yoq mahsulotlari): ombor mudiri.',
        en: '• 2007–2008 – Global Refinishes (DuPont paint products): Warehouse Manager.',
        ru: '• 2007–2008 – компания Global Refinishes (лакокрасочная продукция DuPont): заведующий складом.',
      },
      {
        uz: '• 2008–2010 – SUSEE Automobile Pvt. Ltd (Mahindra & Mahindra): yetkazib berishdan oldingi tekshiruv (PDI) guruhi rahbari.',
        en: '• 2008–2010 – SUSEE Automobile Pvt. Ltd (Mahindra & Mahindra): Pre-Delivery Inspection (PDI) Team Leader.',
        ru: '• 2008–2010 – SUSEE Automobile Pvt. Ltd (Mahindra & Mahindra): руководитель группы предпродажной проверки (PDI).',
      },
      {
        uz: '• 2022 (mart–iyun) – Mary Matha san’at va fan kolleji (Theni tumani, Tamil Nadu, Hindiston): dotsent.',
        en: '• March–June 2022 – Mary Matha College of Arts and Science (Theni District, Tamil Nadu, India): Associate Professor.',
        ru: '• Март–июнь 2022 – Колледж искусств и наук Мэри Мата (округ Тени, Тамилнад, Индия): доцент.',
      },
      {
        uz: '• 2022-yil oktyabrdan – Madurai menejment maktabi (T. Vadipatti, Madurai): dotsent (kurs, xodimlar va imtihon koordinatori, kutubxonachi).',
        en: '• From October 2022 – Madurai School of Management (T. Vadipatti, Madurai): Associate Professor (course, staff and examination coordinator, librarian).',
        ru: '• С октября 2022 – Мадурайская школа менеджмента (T. Вадипатти, Мадурай): доцент (координатор курса, персонала и экзаменов, библиотекарь).',
      },
      {
        uz: '• 2025-yil 13-martdan – IGNOU, MBA dasturi, Madurai mintaqaviy markazi: akademik maslahatchi.',
        en: '• From 13 March 2025 – IGNOU, MBA programme, Madurai Regional Centre: Academic Counsellor.',
        ru: '• С 13 марта 2025 – IGNOU, программа MBA, региональный центр в Мадурае: академический консультант.',
      },
      {
        uz: '• 2025-yil 30-iyundan – Solamalai muhandislik kolleji (Madurai): dotsent (SG).',
        en: '• From 30 June 2025 – Solamalai College of Engineering (Madurai): Associate Professor (SG).',
        ru: '• С 30 июня 2025 – Инженерный колледж Соламалай (Мадурай): доцент (SG).',
      },
    ],
  },
  'bobobekov-shokir-ravshanovich': {
    position: {
      uz: 'Katta o‘qituvchi',
      en: 'Senior Lecturer',
      ru: 'Старший преподаватель',
    },
    unit: {
      uz: 'Axborot texnologiyalari muhandisligi kafedrasi',
      en: 'Department of Information Technology Engineering',
      ru: 'Кафедра инженерии информационных технологий',
    },
    unitKind: 'dept',
    email: 'sh.r.bobobekov16@gmail.com',
    profiles: [
      {
        label: 'ORCID',
        url: 'https://orcid.org/0000-0003-4711-2643',
      },
      {
        label: 'Google Scholar',
        url: 'https://scholar.google.com/citations?user=qk7yRVYAAAAJ',
      },
      {
        label: 'Scopus',
        url: 'https://www.scopus.com/authid/detail.uri?authorId=60648972100',
      },
      {
        label: 'Web of Science',
        url: 'https://www.webofscience.com/wos/author/record/ABF-0563-2022',
      },
    ],
    metrics: [
      {
        value: 3,
        label: {
          uz: 'h-indeks',
          en: 'h-index',
          ru: 'h-индекс',
        },
      },
      {
        value: 6,
        label: {
          uz: 'Maqolalar',
          en: 'Publications',
          ru: 'Публикации',
        },
      },
      {
        value: 55,
        label: {
          uz: 'Iqtiboslar',
          en: 'Citations',
          ru: 'Цитирования',
        },
      },
    ],
    subjects: [
      {
        uz: 'Kiberxavfsizlik',
        en: 'Cybersecurity',
        ru: 'Кибербезопасность',
      },
      {
        uz: 'Kriptografiya',
        en: 'Cryptography',
        ru: 'Криптография',
      },
      {
        uz: 'Dasturlash tillari',
        en: 'Programming Languages',
        ru: 'Языки программирования',
      },
    ],
    areas: [
      {
        uz: 'Axborot xavfsizligi',
        en: 'Information Security',
        ru: 'Информационная безопасность',
      },
      {
        uz: 'Kriptografiya',
        en: 'Cryptography',
        ru: 'Криптография',
      },
      {
        uz: 'Raqamli ta’lim',
        en: 'Digital Education',
        ru: 'Цифровое образование',
      },
    ],
    bio: [
      {
        uz: 'Bobobekov Shokir Ravshanovich — Sambhram universiteti katta o‘qituvchisi, axborot xavfsizligi va kriptografiya sohasining tajribali mutaxassisi. Axborot texnologiyalari, axborot xavfsizligi va raqamli ta’lim yo‘nalishlarida ilmiy-tadqiqot faoliyatini olib boradi. Ilmiy izlanishlari raqamli ta’lim muhitida talabalarning axborot xavfsizligi kompetentligini dasturiy vositalar asosida rivojlantirish metodikasini takomillashtirish, kiberxavfsizlik texnologiyalari hamda zamonaviy axborot-kommunikatsiya texnologiyalarini ta’lim jarayoniga tatbiq etishga qaratilgan. Jizzax davlat pedagogika universitetining Informatika o‘qitish metodikasi kafedrasida faoliyat yuritgan. Feystel tarmog‘iga asoslangan blokli shifrlash algoritmlari, ma’lumotlarni deshifrlash va elektron raqamli imzoni o‘qitish metodikasi bo‘yicha ilmiy maqolalar muallifi; ishlari xalqaro jurnallarda chop etilgan va 55 dan ortiq iqtibos olgan (h-indeks — 3). Kiberxavfsizlik va kriptografiya fanlarini nazariya va amaliyot uyg‘unligida o‘qitib, talabalarda zamonaviy axborot xavfsizligi ko‘nikmalarini shakllantirishga katta hissa qo‘shmoqda.',
        en: "Shokir Bobobekov is a Senior Lecturer at Sambhram University and an experienced specialist in information security and cryptography. He conducts research in information technology, information security and digital education. His research focuses on improving methods for developing students' information-security competence with software tools in a digital learning environment, on cybersecurity technologies, and on bringing modern ICT into the educational process. He previously worked at the Department of Informatics Teaching Methods of Jizzakh State Pedagogical University. He is the author of papers on teaching Feistel-network block ciphers, data decryption and digital signatures; his work has appeared in international journals and has received over 55 citations (h-index 3). By combining theory with hands-on practice in his cybersecurity and cryptography courses, he makes a significant contribution to building students' modern information-security skills.",
        ru: 'Бобобеков Шокир Равшанович — старший преподаватель Университета Самбхрам, опытный специалист в области информационной безопасности и криптографии. Ведёт научно-исследовательскую деятельность в сферах информационных технологий, информационной безопасности и цифрового образования. Его исследования направлены на совершенствование методики развития компетентности студентов в области информационной безопасности с помощью программных средств в цифровой образовательной среде, на технологии кибербезопасности и внедрение современных ИКТ в учебный процесс. Ранее работал на кафедре методики преподавания информатики Джизакского государственного педагогического университета. Автор научных статей по методике обучения блочным шифрам на основе сети Фейстеля, дешифрованию данных и электронной цифровой подписи; его работы опубликованы в международных журналах и цитировались более 55 раз (h-индекс — 3). Сочетая теорию и практику в преподавании кибербезопасности и криптографии, он вносит значительный вклад в формирование у студентов современных навыков информационной безопасности.',
      },
    ],
    articles: [
      {
        title:
          'About teaching students an improved method of applying a block-based encryption algorithm based on the Feistel network',
        source: 'ACADEMICIA: An International Multidisciplinary Research Journal, 1398–1406, 2020',
        index: 'Google Scholar',
      },
      {
        title:
          'O‘quvchilarni ma’lumotlarni deshifrlash algoritmini qo‘llashga o‘rgatishning soddalashgan usuli',
        source: 'Academic Research in Educational Sciences, 2(5), 639–649, 2021',
        index: 'Google Scholar',
      },
      {
        title:
          'Advantages of using cloud services to monitor student learning during the teaching process',
        source: 'Open Access Repository, 8(7), 5–8, 2022',
        index: 'Google Scholar',
      },
      {
        title: 'Пользование поисковой системой Google',
        source: 'Молодой учёный, 133–136, 2017',
        index: 'Google Scholar',
      },
    ],
    career: [
      {
        period: '2024–h.v.',
        text: {
          uz: 'Sambhram universiteti katta o‘qituvchisi',
          en: 'Senior Lecturer, Sambhram University',
          ru: 'Старший преподаватель, Университет Самбхрам',
        },
      },
    ],
  },
  'esanova-dilshoda-marufjon-qizi': {
    position: {
      uz: 'Axborot texnologiyalari muhandisligi fakulteti uslubchisi',
      en: 'Methodologist, Faculty of Information Technology Engineering',
      ru: 'Методист факультета инженерии информационных технологий',
    },
    unit: {
      uz: 'Axborot texnologiyalari muhandisligi fakulteti',
      en: 'Faculty of Information Technology Engineering',
      ru: 'Факультет инженерии информационных технологий',
    },
    unitKind: 'faculty',
    email: 'esanovadilshoda5@gmail.com',
    office: {
      uz: 'Asosiy bino 3 - qavat',
      en: 'Main building, 3rd floor',
      ru: 'Главный корпус, 3-й этаж',
    },
    metrics: [
      {
        value: 3,
        label: {
          uz: 'Maqolalar',
          en: 'Publications',
          ru: 'Публикации',
        },
      },
    ],
    bio: [
      {
        uz: 'Esanova Dilshoda Ma’rufjon qizi — Sambhram universiteti Axborot texnologiyalari muhandisligi fakulteti uslubchisi. 2021–2025-yillarda Jizzax Sambhram universitetining bakalavriat bosqichida tahsil olgan. Mehnat faoliyatini 2021-yilda Mirzacho‘l tumani Maktabgacha va maktab ta’limi bo‘limida boshlagan, 2023-yilda Paxta seleksiyasi, urug‘chiligi va yetishtirish agrotexnologiyalari ilmiy-tadqiqot institutida tajriba orttirgan. 2025-yildan universitetning Fundamental, ijtimoiy-gumanitar fanlar kafedrasida uslubchi sifatida o‘quv-uslubiy hujjatlarni yuritish, talabalar bilan ishlash va o‘qituvchilarni metodik qo‘llanmalar bilan ta’minlash ishlarida faol ishtirok etib kelmoqda. Kompyuter texnologiyalaridan mukammal foydalanadi, mas’uliyatli va tashabbuskor xodim. Ilmiy qiziqishlari sun’iy intellekt va blokcheyn texnologiyalarining sog‘liqni saqlash sohasida qo‘llanilishini o‘z ichiga oladi.',
        en: "Dilshoda Esanova is a methodologist at the Faculty of Information Technology Engineering, Sambhram University. She completed her bachelor's studies at Sambhram University in Jizzakh (2021–2025). She began her career in 2021 at the Mirzachul District Department of Preschool and School Education and in 2023 gained experience at the Research Institute of Cotton Breeding, Seed Production and Cultivation Agrotechnologies. Since 2025 she has worked as a methodologist at the Department of Fundamental, Social and Humanitarian Sciences, maintaining academic and methodological documentation, working with students and supplying lecturers with teaching guides. She is highly proficient with computer technologies and is a responsible, proactive member of staff. Her research interests include applications of artificial intelligence and blockchain technologies in healthcare.",
        ru: 'Эсанова Дилшода Маъруфжон кизи — методист факультета инженерии информационных технологий Университета Самбхрам. В 2021–2025 годах обучалась в бакалавриате Джизакского университета Самбхрам. Трудовую деятельность начала в 2021 году в отделе дошкольного и школьного образования Мирзачульского района, в 2023 году получила опыт в Научно-исследовательском институте селекции, семеноводства и агротехнологий выращивания хлопка. С 2025 года работает методистом кафедры фундаментальных и социально-гуманитарных наук, ведёт учебно-методическую документацию, работает со студентами и обеспечивает преподавателей методическими пособиями. Уверенно владеет компьютерными технологиями, ответственный и инициативный сотрудник. Научные интересы: применение искусственного интеллекта и технологий блокчейн в здравоохранении.',
      },
    ],
    articles: [
      {
        title:
          'A CONCEPTUAL BLOCKCHAIN FRAMEWORK FOR SECURE AND PRIVACY-PRESERVING MANAGEMENT OF ELECTRONIC MEDICAL RECORDS',
        source: '2026',
        index: '',
      },
      {
        title:
          'RAQAMLI SOG‘LIQNI SAQLASHDA XORIJIY DAVLATLAR TAJRIBASI VA UNI O‘ZBEKISTON SHAROITIGA MOSLASHTIRISH IMKONIYATLARI',
        source: '2019',
        index: '',
      },
      {
        title:
          'Knowledge-Based AI Clinical Decision Support on a Blockchain-Secured Electronic Health Record: The Med.Jizzax System Inspired by Estonia’s E-Health Model',
        source: '2026',
        index: '',
      },
    ],
    career: [
      {
        period: '2025–2026',
        text: {
          uz: 'Jizzax Sambhram universiteti Fundamental, ijtimoiy-gumanitar fanlar kafedrasi uslubchisi',
          en: 'Methodologist, Department of Fundamental, Social and Humanitarian Sciences, Sambhram University, Jizzakh',
          ru: 'Методист кафедры фундаментальных и социально-гуманитарных наук, Университет Самбхрам, Джизак',
        },
      },
      {
        period: '2023',
        text: {
          uz: 'Paxta seleksiyasi, urug‘chiligi va yetishtirish agrotexnologiyalari ilmiy-tadqiqot instituti, DM',
          en: 'Research Institute of Cotton Breeding, Seed Production and Cultivation Agrotechnologies (DM)',
          ru: 'Научно-исследовательский институт селекции, семеноводства и агротехнологий выращивания хлопка (DM)',
        },
      },
      {
        period: '2021–2025',
        text: {
          uz: 'Jizzax Sambhram universiteti bakalavr talabasi',
          en: "Bachelor's student, Sambhram University, Jizzakh",
          ru: 'Студентка бакалавриата, Университет Самбхрам, Джизак',
        },
      },
      {
        period: '2021',
        text: {
          uz: 'Mirzacho‘l tumani Maktabgacha va maktab ta’limi bo‘limi, DM',
          en: 'Mirzachul District Department of Preschool and School Education (DM)',
          ru: 'Отдел дошкольного и школьного образования Мирзачульского района (DM)',
        },
      },
    ],
  },
  'sidikov-mexroj-sirojjon-ogli': {
    position: {
      uz: 'O‘qituvchi',
      en: 'Lecturer',
      ru: 'Преподаватель',
    },
    unit: {
      uz: 'Axborot texnologiyalari muhandisligi kafedrasi',
      en: 'Department of Information Technology Engineering',
      ru: 'Кафедра инженерии информационных технологий',
    },
    unitKind: 'dept',
    profiles: [
      {
        label: 'ORCID',
        url: 'https://orcid.org/0009-0003-1995-0372',
      },
    ],
    metrics: [
      {
        value: 1,
        label: {
          uz: 'Maqolalar',
          en: 'Publications',
          ru: 'Публикации',
        },
      },
    ],
    subjects: [
      {
        uz: 'Dasturlash asoslari',
        en: 'Programming Fundamentals',
        ru: 'Основы программирования',
      },
      {
        uz: 'Kompyuter ilmlari',
        en: 'Computer Science',
        ru: 'Компьютерные науки',
      },
      {
        uz: 'Sun’iy intellekt asoslari',
        en: 'Fundamentals of Artificial Intelligence',
        ru: 'Основы искусственного интеллекта',
      },
    ],
    areas: [
      {
        uz: 'Sun’iy intellekt algoritmlari',
        en: 'Artificial Intelligence Algorithms',
        ru: 'Алгоритмы искусственного интеллекта',
      },
      {
        uz: 'Optimallashtirish',
        en: 'Optimization',
        ru: 'Оптимизация',
      },
      {
        uz: 'Suv resurslarini boshqarishda raqamli texnologiyalar',
        en: 'Digital Technologies in Water Resource Management',
        ru: 'Цифровые технологии в управлении водными ресурсами',
      },
    ],
    bio: [
      {
        uz: 'Sidikov Mexroj Sirojjon o‘g‘li — Sambhram universiteti Axborot texnologiyalari muhandisligi kafedrasi o‘qituvchisi. 2018-yilda Jizzax davlat pedagogika institutini «Informatika o‘qitish metodikasi» yo‘nalishi bo‘yicha, 2024-yilda Sambhram universiteti magistraturasini «Kompyuter ilmlari va dasturlash texnologiyalari» mutaxassisligi bo‘yicha tamomlagan. Yoshlar bilan ishlash va jamoatchilik bilan aloqalar sohasida boy tashkilotchilik tajribasiga ega. 2022–2026-yillarda Axborot texnologiyalari muhandisligi fakulteti dekan o‘rinbosari sifatida fakultetning o‘quv-tarbiyaviy jarayonini samarali tashkil etishga munosib hissa qo‘shgan. Ilmiy faoliyati sun’iy intellekt asosidagi algoritmlarni ishlab chiqish va ularni suv taqsimotini optimallashtirish kabi amaliy masalalarga tatbiq etishga qaratilgan. Tajribali tashkilotchi va zamonaviy texnologiyalarni puxta biladigan pedagog sifatida talabalarni amaliy ko‘nikmalarga ega mutaxassis qilib tayyorlashda faol ishtirok etmoqda.',
        en: "Mekhroj Sidikov is a Lecturer at the Department of Information Technology Engineering, Sambhram University. He graduated from Jizzakh State Pedagogical Institute in Methods of Teaching Informatics (2018) and completed a master's degree in Computer Science and Programming Technologies at Sambhram University (2024). He has extensive organizational experience in youth work and public relations. From 2022 to 2026 he served as Deputy Dean of the Faculty of Information Technology Engineering, making a valuable contribution to organizing the faculty's academic and educational work. His research focuses on developing artificial-intelligence-based algorithms and applying them to practical problems such as optimizing water distribution. An experienced organizer and an educator well versed in modern technologies, he is actively engaged in preparing students as specialists with strong practical skills.",
        ru: 'Сидиков Мехрож Сирожжон угли — преподаватель кафедры инженерии информационных технологий Университета Самбхрам. В 2018 году окончил Джизакский государственный педагогический институт по направлению «Методика преподавания информатики», в 2024 году — магистратуру Университета Самбхрам по специальности «Компьютерные науки и технологии программирования». Обладает богатым организаторским опытом в сфере работы с молодёжью и связей с общественностью. В 2022–2026 годах, будучи заместителем декана факультета инженерии информационных технологий, внёс весомый вклад в организацию учебно-воспитательного процесса факультета. Научная деятельность посвящена разработке алгоритмов на основе искусственного интеллекта и их применению для решения прикладных задач, таких как оптимизация водораспределения. Как опытный организатор и педагог, хорошо владеющий современными технологиями, активно участвует в подготовке студентов — специалистов с прочными практическими навыками.',
      },
    ],
    articles: [
      {
        title:
          'Development of artificial intelligence-based algorithms for optimizing water distribution',
        source: 'Uzbekistan Open Conference, 2, 133–136, 2026',
        index: 'DOI',
      },
    ],
    career: [
      {
        period: '2026–h.v.',
        text: {
          uz: 'Sambhram universiteti Axborot texnologiyalari muhandisligi kafedrasi o‘qituvchisi',
          en: 'Lecturer, Department of Information Technology Engineering, Sambhram University',
          ru: 'Преподаватель кафедры инженерии информационных технологий, Университет Самбхрам',
        },
      },
      {
        period: '2025–2026',
        text: {
          uz: 'Sambhram universiteti Axborot texnologiyalari muhandisligi fakulteti dekan o‘rinbosari, Axborot texnologiyalari muhandisligi kafedrasi o‘qituvchisi',
          en: 'Deputy Dean, Faculty of Information Technology Engineering, and Lecturer, Department of Information Technology Engineering, Sambhram University',
          ru: 'Заместитель декана факультета инженерии информационных технологий и преподаватель кафедры инженерии информационных технологий, Университет Самбхрам',
        },
      },
      {
        period: '2024',
        text: {
          uz: 'Sambhram universiteti magistraturasini tamomlagan (Kompyuter ilmlari va dasturlash texnologiyalari)',
          en: "Master's degree, Sambhram University (Computer Science and Programming Technologies)",
          ru: 'Окончил магистратуру Университета Самбхрам (компьютерные науки и технологии программирования)',
        },
      },
      {
        period: '2022–2024',
        text: {
          uz: 'Sambhram universiteti Axborot texnologiyalari muhandisligi fakulteti dekan o‘rinbosari',
          en: 'Deputy Dean, Faculty of Information Technology Engineering, Sambhram University',
          ru: 'Заместитель декана факультета инженерии информационных технологий, Университет Самбхрам',
        },
      },
      {
        period: '2021',
        text: {
          uz: 'O‘zbekiston Ekologik partiyasi Paxtakor tumani partiya tashkiloti raisi',
          en: 'Chair, Pakhtakor District Organization of the Ecological Party of Uzbekistan',
          ru: 'Председатель Пахтакорской районной партийной организации Экологической партии Узбекистана',
        },
      },
      {
        period: '2019–2021',
        text: {
          uz: 'O‘zbekiston Ekologik partiyasi Jizzax viloyat partiya tashkiloti Ijroiya qo‘mitasi jamoatchilik bilan aloqalar va OAV bilan ishlash bo‘yicha bosh mutaxassis',
          en: 'Chief Specialist for Public and Media Relations, Executive Committee of the Jizzakh Regional Organization of the Ecological Party of Uzbekistan',
          ru: 'Главный специалист по связям с общественностью и СМИ Исполнительного комитета Джизакской областной организации Экологической партии Узбекистана',
        },
      },
      {
        period: '2018–2019',
        text: {
          uz: 'O‘zbekiston yoshlar ittifoqi Jizzax shahar Kengashi boshlang‘ich tashkilotlar bilan ishlash bo‘yicha yetakchi mutaxassis',
          en: 'Leading Specialist for Work with Primary Organizations, Jizzakh City Council of the Youth Union of Uzbekistan',
          ru: 'Ведущий специалист по работе с первичными организациями Джизакского городского совета Союза молодёжи Узбекистана',
        },
      },
      {
        period: '2018',
        text: {
          uz: 'Jizzax davlat pedagogika institutini tamomlagan (Informatika o‘qitish metodikasi, bakalavr)',
          en: "Bachelor's degree, Jizzakh State Pedagogical Institute (Methods of Teaching Informatics)",
          ru: 'Окончил бакалавриат Джизакского государственного педагогического института (методика преподавания информатики)',
        },
      },
    ],
  },
  'suvanov-salohiddin': {
    position: {
      uz: 'Axborot texnologiyalari muhandisligi fakulteti dekani o‘rinbosari',
      en: 'Deputy Dean of the Faculty of Information Technology Engineering',
      ru: 'Заместитель декана факультета инженерии информационных технологий',
    },
    unit: {
      uz: 'Axborot texnologiyalari muhandisligi fakulteti',
      en: 'Faculty of Information Technology Engineering',
      ru: 'Факультет инженерии информационных технологий',
    },
    unitKind: 'faculty',
    email: 'ssalohiddin2002@gmail.com',
    metrics: [
      {
        value: 12,
        label: {
          uz: 'Maqolalar',
          en: 'Publications',
          ru: 'Публикации',
        },
      },
    ],
    subjects: [
      {
        uz: 'Web dasturlash',
        en: 'Web Programming',
        ru: 'Веб-программирование',
      },
      {
        uz: 'Full-stack dasturlash',
        en: 'Full-Stack Development',
        ru: 'Full-stack разработка',
      },
      {
        uz: 'Ma’lumotlar bazalari',
        en: 'Databases',
        ru: 'Базы данных',
      },
      {
        uz: 'Dasturiy injiniring',
        en: 'Software Engineering',
        ru: 'Программная инженерия',
      },
    ],
    areas: [
      {
        uz: 'Sun’iy intellekt ta’limda',
        en: 'AI in Education',
        ru: 'Искусственный интеллект в образовании',
      },
      {
        uz: 'Ta’limni boshqarish axborot tizimlari',
        en: 'Education Management Information Systems',
        ru: 'Информационные системы управления образованием',
      },
      {
        uz: 'Universitetni raqamlashtirish',
        en: 'University Digitalization',
        ru: 'Цифровизация университета',
      },
      {
        uz: 'Web texnologiyalar',
        en: 'Web Technologies',
        ru: 'Веб-технологии',
      },
      {
        uz: 'Immersiv texnologiyalar',
        en: 'Immersive Technologies',
        ru: 'Иммерсивные технологии',
      },
    ],
    bio: [
      {
        uz: 'Suvanov Salohiddin Sirojiddin o‘g‘li — 2025-yildan buyon Sambhram universiteti Axborot texnologiyalari muhandisligi fakulteti dekan o‘rinbosari. Iqtidorli full-stack dasturchi bo‘lib, zamonaviy web texnologiyalar asosida murakkab tizimlarni loyihalash va ishlab chiqishda katta tajribaga ega; xalqaro dasturiy loyihalarda faol ishtirok etgan. Universitetda dasturiy ta’minot ishlab chiqish va raqamlashtirish yo‘nalishiga rahbarlik qilib, ta’lim jarayonini boshqarish uchun axborot tizimlarini yaratmoqda. Ilmiy faoliyati sun’iy intellektni ta’limda qo‘llash, talabalar o‘zlashtirishini monitoring qilish va erta aralashuv tizimlariga bag‘ishlangan. Yosh, tashabbuskor va natijaga yo‘naltirilgan rahbar sifatida fakultetda innovatsion muhit yaratishga, talabalarni zamonaviy IT kasblariga tayyorlashga katta hissa qo‘shmoqda.',
        en: 'Salokhiddin Suvanov has served as Deputy Dean of the Faculty of Information Technology Engineering at Sambhram University since 2025. A talented full-stack developer, he has extensive experience designing and building complex systems with modern web technologies and has taken an active part in international software projects. At the university he leads software development and digitalization, building information systems for managing the educational process. His research focuses on applying artificial intelligence in education, monitoring student academic performance and early-intervention systems. A young, proactive and results-driven leader, he makes a significant contribution to fostering an innovative environment at the faculty and preparing students for modern IT careers.',
        ru: 'Суванов Салохиддин Сирожиддин угли — с 2025 года заместитель декана факультета инженерии информационных технологий Университета Самбхрам. Талантливый full-stack разработчик с большим опытом проектирования и создания сложных систем на основе современных веб-технологий; активно участвовал в международных программных проектах. В университете руководит направлением разработки программного обеспечения и цифровизации, создаёт информационные системы для управления учебным процессом. Научная деятельность посвящена применению искусственного интеллекта в образовании, мониторингу успеваемости студентов и системам раннего вмешательства. Молодой, инициативный и ориентированный на результат руководитель, он вносит значительный вклад в создание инновационной среды на факультете и подготовку студентов к современным IT-профессиям.',
      },
    ],
    articles: [
      {
        title:
          'Artificial intelligence-based education management system for monitoring student academic performance, early intervention and parental involvement',
        source: 'Uzbekistan Open Conference, 1, 185–190, 2026',
        index: 'Google Scholar, DOI',
      },
      {
        title:
          'Sun’iy intellekt va immersiv texnologiyalar asosida turistik oqimlarni boshqarishning tashkiliy-iqtisodiy mexanizmlarini takomillashtirish',
        source: '2026',
        index: 'ResearchGate',
      },
    ],
    career: [
      {
        period: '2025–h.v.',
        text: {
          uz: 'Sambhram universiteti Axborot texnologiyalari muhandisligi fakulteti dekan o‘rinbosari',
          en: 'Deputy Dean, Faculty of Information Technology Engineering, Sambhram University',
          ru: 'Заместитель декана факультета инженерии информационных технологий, Университет Самбхрам',
        },
      },
    ],
  },
}

export const STAFF_ORDER = [
  'alishev-sherqozi-abdumannonovich',
  'dinakaran-sabapathy',
  'sourabh-bhardwaj',
  'dr-j-esther',
  'd-bharath-reddy',
  'radhakrishnan-m',
  's-manivannan',
  'dilli-samadhi',
  'dr-venkatarathnam-nakka',
  'subhadhanuraja-g',
  'dr-mahamani-mahadevan',
  'dr-krishnasamy-srinivasan',
  'deepoo-siby',
  'dr-s-sivasubramanian',
  'bobobekov-shokir-ravshanovich',
  'esanova-dilshoda-marufjon-qizi',
  'sidikov-mexroj-sirojjon-ogli',
  'suvanov-salohiddin',
] as const
