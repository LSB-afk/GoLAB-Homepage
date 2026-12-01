// 직접 관리하는 내용. 구성원·논문·과제·수상·뉴스·이벤트·세미나는
// Notion에서 자동 생성되는 notion-data.js 를 사용합니다 (scripts/notion_sync.py).
window.LAB = {
  name: "Go Lab",
  fullName: "Mobility Go Lab (Guidance & Operations)",
  slogan: "Where data meets flexible thinking",
  affiliation: "Department of Big Data Application · Hannam University",

  welcome: "데이터 세계에 오신걸 환영합니다🤗",
  about: [
    "우리는 데이터를 활용할 수 있는 모든 분야의 연구를 지향합니다. 현재 관심 분야에는 모빌리티 및 공간정보 시스템, 스포츠·음악·영화 등 미디어콘텐츠 등이 있습니다",
    "사람이 다양한 감각을 통해 세상을 인식하고 이해하듯, 텍스트/이미지/음성/영상/센서 데이터 등 다양한 형태의 데이터를 이용하여 인공지능 기술을 연구합니다.",
    "데이터와 인공지능 기술 적용을 바탕으로 세상에 존재하는 수많은 문제들을 탐구하고 싶은 연구자들을 환영합니다.",
  ],
  researchAreas: [
    "모빌리티 및 공간정보 시스템",
    "스포츠·음악·영화 등 미디어콘텐츠",
    "텍스트/이미지/음성/영상/센서 데이터 기반 인공지능",
  ],

  professor: {
    name: "Eunjeong Ko",
    nameKo: "고은정",
    title: "Assistant Professor · Department of Big Data Application · Hannam University",
    email: "eunjeong.ko@hnu.kr",
    tel: "042-629-7654",
    scholar: "https://scholar.google.com/citations?user=20hG5M0AAAAJ",
    // 연구 소개 (논문 목록 기반 초안 — 교수님 검토 필요)
    philosophy: [
      "Transportation systems are increasingly shaped by the interplay between human drivers, automated vehicles, and the data infrastructures that observe them. Our research is grounded in the premise that large-scale, heterogeneous mobility data—vehicle trajectories, probe and smart-card records, drone imagery, and survey responses—can be translated into rigorous evidence for the design and operation of safer and more efficient road networks.",
      "Building on traffic flow theory and microscopic driving-behavior analysis, the laboratory investigates how drivers and automated vehicles make decisions in critical road segments such as freeway merges, work zones, and signalized corridors. Prior work has examined work-zone capacity and delay estimation, emergency-vehicle and transit signal priority, and a game-theoretic decision-making model with probabilistic payoffs for vehicle interactions. In parallel, we study shifts in travel behavior and the adoption of emerging services—including the impact of the COVID-19 pandemic on travel patterns, Mobility-as-a-Service, and shared micro-electric vehicles—as well as safety issues concerning older drivers and children’s protection zones.",
      "By integrating statistical modeling, machine learning, and simulation, the Go Lab aims to provide data-driven guidance for transportation operations and policy, and to prepare students to address real-world mobility problems with analytical depth and practical relevance.",
    ],
    experience: [
      { period: "Mar 2025 – present", position: "Assistant Professor", affiliation: "Department of Big Data Application, Hannam University" },
    ],
    education: [
      { year: "2024", degree: "Ph.D.", school: "KAIST, Cho Chun Shik Graduate School of Mobility (Advisor: Prof. Kitae Jang) — Dissertation: “A Game-theoretic Decision-making Model with Probabilistic Payoffs in Vehicle Interactions”" },
      { year: "", degree: "M.S.", school: "KAIST (Transportation Engineering)" },
      { year: "2016", degree: "B.S.", school: "Keimyung University, Department of Transportation Engineering" },
    ],
  },

  // Notion(한글) → 사이트 영문 표기. Notion에 새 구성원/값이 생기면 여기에 추가.
  en: {
    names: {
      "고은정": "Eunjeong Ko", "박지영": "Jiyoung Park", "전효원": "Hyowon Jeon",
      "이승보": "Seungbo Lee", "이재형": "Jaehyung Lee", "이성재": "Seongjae Lee",
      "장재홍": "Jaehong Jang", "김예원": "Yewon Kim", "이동섭": "Dongseop Lee",
      "성하윤": "Hayun Seong", "함승주": "Seungju Ham",
    },
    roles: {
      "교수": "Professor", "석사과정 2년차": "M.S. Course (2nd year)", "석사과정 1년차": "M.S. Course (1st year)",
      "연구원": "Undergraduate Researcher", "학부과정 4학년": "Undergraduate Researcher (Senior)",
      "학부과정 3학년": "Undergraduate Researcher (Junior)", "학부과정 2학년": "Undergraduate Researcher (Sophomore)",
      "졸업생": "Alumni",
    },
    text: {
      "올라운더": "All-rounder", "수자원공사 인턴": "Intern, K-water (Korea Water Resources Corporation)",
      "행정안전부 인턴": "Intern, Ministry of the Interior and Safety",
      "빅데이터 분석, 모빌리티, ITS, 데이터 경제": "Big Data Analytics, Mobility, ITS, Data Economy",
      // Awards — 대회명
      "경영정보학회: 피지컬AI 경진대회": "Korea Society of MIS: Physical AI Competition",
      "2026 대전 창업 One 클럽 AI 바이브코딩 아이디어 경진대회": "2026 Daejeon Startup One Club AI Vibe Coding Idea Competition",
      "AI 프로젝트 경진대회": "AI Project Competition",
      "모두의창업 대학리그: 전국리그": "Startup for All University League: National League",
      "국토교통서비스발굴경연 수상": "Land, Infrastructure & Transport Service Discovery Contest",
      "SL프로젝트 경진대회": "SL Project Competition",
      "[DACON] JB금융그룹-Challenge": "[DACON] JB Financial Group Fin:AI Challenge",
      "2026 바이브코딩 공모전": "2026 Vibe Coding Contest",
      "모두의창업 2차 2라운드": "Startup for All: 2nd Phase, Round 2",
      // Awards — 상
      "금상": "Gold Prize", "동상": "Bronze Prize", "최우수상": "Grand Prize", "우수상": "Excellence Award",
      "장려상": "Honorable Mention", "창의상": "Creativity Award", "입선": "Finalist", "1등": "1st Place", "선정": "Selected",
      // Awards — 장소
      "연세대학교": "Yonsei University", "한남대학교": "Hannam University", "부산대학교": "Pusan National University",
      "판교": "Pangyo", "JB금융그룹": "JB Financial Group", "KEG 교육그룹": "KEG Education Group",
    },
  },

  lectures: [       // { period, title } — Lectures 페이지 (출처: 한남대 2026 교육과정편람 담당과목)
    { period: "2025 – present", title: "Data Mining" },
    { period: "2025 – present", title: "Advanced R Programming" },
    { period: "2025 – present", title: "Applied Python Programming" },
  ],

  contact: {
    email: "",
    mapQuery: "한남대학교 계의돈기념관",
    address: "Goethe Hall, Hannam University, 70 Hannam-ro, Daedeok-gu, Daejeon 34430, Republic of Korea (060101)",
    addressKo: "대전광역시 대덕구 한남로 70 한남대학교 계의돈기념관 060101",
    links: [
      { label: "🏠 학교 홈페이지", url: "https://www.hannam.ac.kr/kor/main/" },
      { label: "🖥️ 학과 홈페이지", url: "http://bigdata.hannam.ac.kr/" },
      { label: "✋ 하이클래스", url: "https://hiclass.hannam.ac.kr/learningx/main" },
    ],
  },
};
