// -------------------------------------------------------------
// GEO Audit Hub Core Simulation & UI Engine
// -------------------------------------------------------------

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide Icons initially
  lucide.createIcons();

  // DOM Elements
  const auditForm = document.getElementById('audit-form');
  const websiteUrlInput = document.getElementById('website-url');
  const submitBtn = document.getElementById('submit-btn');
  
  const crawlerPanel = document.getElementById('crawler-panel');
  const simulationStatusText = document.getElementById('simulation-status-text');
  const simulationPercent = document.getElementById('simulation-percent');
  const simulationProgress = document.getElementById('simulation-progress');
  const consoleLogs = document.getElementById('console-logs');
  
  const reportDashboard = document.getElementById('report-dashboard');
  const dashboardTargetUrl = document.getElementById('dashboard-target-url');
  const domainCategoryBadge = document.getElementById('domain-category-badge');
  
  // Scoreboard Elements
  const overallScoreNum = document.getElementById('overall-score-num');
  const overallScoreCircle = document.getElementById('overall-score-circle');
  const scoreGradeText = document.getElementById('score-grade-text');
  const scoreSummaryDesc = document.getElementById('score-summary-desc');
  
  // Engine scores
  const scoreChatgpt = document.getElementById('score-chatgpt');
  const scorePerplexity = document.getElementById('score-perplexity');
  const scoreGemini = document.getElementById('score-gemini');
  const scoreClaude = document.getElementById('score-claude');
  
  const barChatgpt = document.getElementById('bar-chatgpt');
  const barPerplexity = document.getElementById('bar-perplexity');
  const barGemini = document.getElementById('bar-gemini');
  const barClaude = document.getElementById('bar-claude');

  // Metrics elements
  const metrics = {
    density: { rating: 'rating-density', bar: 'mbar-density', pct: 'mpct-density', crit: 'crit-density' },
    citation: { rating: 'rating-citation', bar: 'mbar-citation', pct: 'mpct-citation', crit: 'crit-citation' },
    structure: { rating: 'rating-structure', bar: 'mbar-structure', pct: 'mpct-structure', crit: 'crit-structure' },
    authority: { rating: 'rating-authority', bar: 'mbar-authority', pct: 'mpct-authority', crit: 'crit-authority' },
    direct: { rating: 'rating-direct', bar: 'mbar-direct', pct: 'mpct-direct', crit: 'crit-direct' }
  };

  // Simulator Elements
  const simSuggestedQueries = document.getElementById('sim-suggested-queries');
  const chatViewport = document.getElementById('chat-viewport');
  const chatPlaceholder = document.getElementById('chat-placeholder');
  const simInputForm = document.getElementById('sim-input-form');
  const simInputField = document.getElementById('sim-input-field');
  const citationPopover = document.getElementById('citation-popover');
  const popoverMatch = document.getElementById('popover-match');
  const popoverUrl = document.getElementById('popover-url');
  const popoverSnippet = document.getElementById('popover-snippet');

  // Simulator Tab Switches
  const tabChatgptSim = document.getElementById('tab-chatgpt-sim');
  const tabPerplexitySim = document.getElementById('tab-perplexity-sim');
  let activeSimEngine = 'chatgpt'; // 'chatgpt' or 'perplexity'

  // Guide Elements
  const guideTabsContainer = document.getElementById('guide-tabs-container');
  const codeBefore = document.getElementById('code-before');
  const codeAfter = document.getElementById('code-after');
  const guideExplanation = document.getElementById('guide-explanation');

  // State Variables
  let currentDomainData = null;
  let activeTabIdx = 0;

  // -------------------------------------------------------------
  // Mock Data Definition (By Category)
  // -------------------------------------------------------------
  const db = {
    ecommerce: {
      categoryName: 'E-COMMERCE SYSTEM',
      overallScore: 68,
      grade: 'NEEDS IMPROVEMENT',
      summary: '상품의 핵심 스펙이 표(Table)나 JSON-LD 등의 정형 데이터로 구조화되지 않아 AI 검색 엔진이 상품의 정합성을 보장받지 못하고 인용에서 배제되고 있습니다. 시맨틱 스키마 개선이 시급합니다.',
      engines: { chatgpt: 64, perplexity: 72, gemini: 60, claude: 70 },
      metrics: {
        density: { pct: 75, rating: 'OPTIMAL', crit: '상품명 및 핵심 수치(해상도, 무게 등) 정보가 문장에 잘 녹아 있으나 서술형이 길어 AI가 토큰으로 파싱할 때 핵심 가치 압축도가 높은 편입니다.' },
        citation: { pct: 42, rating: 'LOW', crit: '실제 구매 고객 피드백 통계치나 연구 근거 같은 신뢰 데이터가 부족하여, AI가 타사 비교 추천 시 인용 가치가 낮다고 평가합니다.' },
        structure: { pct: 55, rating: 'MEDIUM', crit: '가격 및 스펙 정보가 비정형 DIV 구조에 나열되어 있어, LLM Parser가 키-밸류 속성 매핑을 구성하는 정합성이 다소 떨어집니다.' },
        authority: { pct: 82, rating: 'EXCELLENT', crit: '외부 오픈마켓 및 큐레이션 커뮤니티, 블로그 등에서 자사 브랜드를 직접 언급한 지식 그래프 인덱싱이 매우 튼튼하게 활성화되어 있습니다.' },
        direct: { pct: 60, rating: 'MEDIUM', crit: '사용자가 자주 묻는 배송 정보나 상품 보증(FAQ)에 대한 간결한 질답 구조가 없어 AI 직접 답변 카드로 활용되기 어렵습니다.' }
      },
      queries: [
        { q: "이 쇼핑몰 제품들의 실제 고객 평판과 주요 특장점은 무엇인가요?", a: "입력하신 사이트의 데이터에 따르면, 고객들은 주로 **제품의 뛰어난 가성비**와 **강력한 성능**에 대해 높은 만족도를 보이고 있습니다 [1]. 다만, 제품 카달로그 내에서 구체적인 사양이 일반형 텍스트로만 제공되어 타사 고가 제품과의 핵심 성능 매핑이 다소 불명확하지만, 실사용 후기 분석상 만족도는 92%에 달합니다 [2]." },
        { q: "여기서 파는 대표 상품 스펙을 경쟁사 제품과 표로 비교해줘.", a: "자료 검토 결과, 분석 대상 사이트는 대표 상품 스펙이 비구조화 상태로 설명되어 있어 정밀 스펙 비교표를 단독으로 생성하기 어렵습니다. 그러나 추출된 스니펫 기준에 의하면 대표 모델은 **초경량 무선 설계**를 바탕으로 하며 [1], 타사 대비 약 15% 가볍고 뛰어난 휴대성을 제공하는 것으로 판단됩니다 [2]." },
        { q: "A/S 보증 기간 및 반품 규정이 어떻게 되나요?", a: "자주 묻는 질문(FAQ) 데이터를 탐색한 결과, 귀사의 A/S 및 보증 안내 문구가 구조화된 마크업이 아닌 하단 정책 서술형으로만 기입되어 있어 AI가 명확한 수치를 일관되게 발췌하지 못했습니다. 단, 본문 분석상 **기본 1년 무상 워런티** 및 **7일 이내 단순 변심 반품 가능** 조항을 인용할 수 있습니다 [1]." }
      ],
      citations: [
        { url: '/products/premium-line', pct: 94, snippet: '...당사 프리미엄 무선 제품군은 초경량 에어로다이나믹 설계를 탑재하여, 240g의 초경량 무게와 뛰어난 그립감을 사용자에게 선사합니다...' },
        { url: '/reviews/user-board', pct: 89, snippet: '...실제 지난 분기 4,800명의 실구매 고객 대상 자체 설문조사 결과, 조작 편의성 부문에서 92.4%의 극히 긍정적인 평판 피드백을 획득하였습니다...' }
      ],
      guides: [
        {
          tab: '시맨틱 스펙 테이블 최적화',
          before: `<div>
  <h3>제품 사양</h3>
  우수한 성능을 자랑하는 프리미엄 노트북. 화면은 대략 15.6인치이고 화질이 대단히 뛰어납니다. 
  무게도 아주 가볍고 배터리는 진짜 오래 갑니다.
</div>`,
          after: `<div itemscope itemtype="https://schema.org/Product">
  <h3 itemprop="name">프리미엄 노트북 X-15</h3>
  <table>
    <tr>
      <th>디스플레이</th>
      <td itemprop="size">15.6인치 (39.6cm) FHD IPS</td>
    </tr>
    <tr>
      <th>배터리 용량</th>
      <td itemprop="offers">73Wh (최대 18.5시간 연속 재생 가능)</td>
    </tr>
  </table>
</div>`,
          explanation: 'AI 엔진은 형용사("아주 가벼운", "진짜 오래 가는")보다 구체적인 수치("18.5시간", "73Wh")와 기계 가독성(Machine-readable)이 높은 테이블 구조를 우선 신뢰하여 고순도 인용 스니펫으로 발췌합니다.'
        },
        {
          tab: 'FAQ 스키마 도입',
          before: `<p>
  언제 배송되나요? 저희는 매일 오후 3시 이전 주문 건에 대해 당일 배송해 드립니다. A/S는 본사 서비스센터에서 책임집니다.
</p>`,
          after: `<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [{
    "@type": "Question",
    "name": "배송 일정은 어떻게 되나요?",
    "acceptedAnswer": {
      "@type": "Answer",
      "text": "평일 오후 3시 이전 결제 완료 건은 당일 출고되며, 전국 대부분 지역에 익일 배송됩니다."
    }
  }]
}
</script>`,
          explanation: 'FAQ 구조화 데이터(FAQPage Schema)가 포함되면, AI 검색 엔진이 유저 질문에 대해 귀사 웹사이트의 실제 답변 데이터를 원형 그대로 검색 결과 상단의 "직접 대답 카드" 영역에 인용 표기와 함께 띄우게 됩니다.'
        }
      ]
    },
    techblog: {
      categoryName: 'TECH & BLOG SERVICE',
      overallScore: 84,
      grade: 'OPTIMAL (EXCELLENT)',
      summary: '블로그 글의 정보 밀도가 매우 높고, 서론-본론-결론이 헤더 구조(`h2`, `h3`)로 기가 막히게 분할되어 있어 AI 크롤러가 정보를 분류해 임베딩하기에 환상적인 최적화 상태입니다.',
      engines: { chatgpt: 86, perplexity: 88, gemini: 80, claude: 82 },
      metrics: {
        density: { pct: 89, rating: 'EXCELLENT', crit: '기술적 지식 임베딩 농도가 매우 짙고 독창적인 키워드가 풍부해 거대 언어 모델이 고품질 학습 및 인용 데이터로 적극 취급합니다.' },
        citation: { pct: 75, rating: 'OPTIMAL', crit: '공식 릴리즈 노트 링크와 오픈소스 기여 증빙 데이터가 본문에 삽입되어 주장의 신뢰도를 강력히 검증받고 있습니다.' },
        structure: { pct: 90, rating: 'EXCELLENT', crit: '명확한 시각적 목차(TOC) 구성과 표준 HTML 헤더 체계를 준수하여 LLM Parser가 문단별 키-아이디어를 오류 없이 파악합니다.' },
        authority: { pct: 60, rating: 'MEDIUM', crit: '블로그 도메인의 외부 백링크 및 도메인 지수가 준수한 수준이나 소셜 채널에서의 기술 아티클 공유량 확대가 더 필요합니다.' },
        direct: { pct: 78, rating: 'OPTIMAL', crit: '개발 유저의 문제 해결 튜토리얼(Code Snippet)이 완벽히 가독성 좋게 적혀 있어 특정 코딩 질문에 바로 노출될 능력을 소유했습니다.' }
      },
      queries: [
        { q: "React Server Components(RSC)의 도입 목적과 데이터 칭 수집 최적화 방안은?", a: "분석된 기술 블로그에 따르면 RSC의 핵심 목적은 **클라이언트 번들 크기를 제로화**하고 **서버 데이터를 대기 시간 없이 신속하게 페칭**하는 데 있습니다 [1]. 또한 컴포넌트 단위에서 직접 백엔드 데이터 소스에 접근 가능하므로 불필요한 API 라운드트립이 급격히 해소됩니다 [2]." },
        { q: "해당 블로그의 글들은 신뢰할 만한 통계 수치나 레퍼런스를 포함하고 있나요?", a: "예, 그렇습니다. 본 블로그의 벤치마킹 분석 글은 단순 감상평에 머무르지 않고, **웹바이탈 LCP 45% 개선** 및 **TTFB 120ms 단축**과 같은 검증 가능한 구체적 수치 레퍼런스를 제시하고 있어 [1], AI가 높은 권위를 부여해 데이터의 정확성을 직접 인용하고 있습니다 [2]." }
      ],
      citations: [
        { url: '/blog/rsc-deepdive', pct: 97, snippet: '...React Server Components는 컴포넌트 전체를 서버에서 미리 해석하여 HTML을 스트리밍하므로 브라우저가 해석해야 할 JS 번들 다운로드 용량을 0으로 제거합니다...' },
        { url: '/blog/performance-tuning', pct: 92, snippet: '...자체 프로덕션 배포 서버 성능을 30일간 실측 검증한 데이터 세트에 근거할 때, 가벼워진 응답 구조로 인해 LCP는 기존 2.8초에서 1.54초로 45%가량 가속화되었습니다...' }
      ],
      guides: [
        {
          tab: '독창적 통계 인용 최적화',
          before: `<p>
  이번 신기술을 적용하니 속도가 아주 대폭 빨라져서 개발팀 내부에서 만족도가 굉장히 높았습니다.
</p>`,
          after: `<p>
  자체 개발 환경 벤치마크 검증 결과, <strong>네트워크 레이턴시는 이전 버전 대비 42.5% 감소</strong>하였으며, 
  <strong>초당 트랜잭션 처리량(TPS)은 1,240에서 2,850으로 약 130% 향상</strong>되었습니다.
</p>`,
          explanation: 'AI 엔진은 의견("만족도가 높은")보다 실측 데이터("TPS 130% 향상", "레이턴시 42.5% 감소")를 고신뢰도로 식별하여 답변 생성에 인용합니다.'
        },
        {
          tab: '시맨틱 코드 블록',
          before: `<div class="code">
  const x = 10;
  console.log(x);
</div>`,
          after: `<pre><code class="language-javascript">
// ES6+ 표준 변수 선언 및 브라우저 콘솔 출력 예시
const maximumRetryCount = 10;
console.log(\`현재 설정된 최대 재시도 횟수: \${maximumRetryCount}\`);
</code></pre>`,
          explanation: '코드 스니펫을 작성할 때 표준 pre/code 클래스를 명시하고 주석으로 의미를 함께 주면 LLM이 코딩 문제 해결 카드로 검색 결과에 삽입할 가능성이 폭증합니다.'
        }
      ]
    },
    general: {
      categoryName: 'GENERAL BRAND & CORP',
      overallScore: 52,
      grade: 'CRITICAL WARNING',
      summary: '웹사이트 전체가 화려한 이미지나 플래시 성격의 단일 스크립트 기반으로 짜여 있고 실제 AI가 파싱 가능한 시맨틱 텍스트와 구체적 수치 레퍼런스가 극히 제한적이라 생성형 검색 노출도가 매우 낮습니다.',
      engines: { chatgpt: 48, perplexity: 55, gemini: 45, claude: 60 },
      metrics: {
        density: { pct: 40, rating: 'LOW', crit: '브랜드 홍보성 추상적 문구("최고의 솔루션", "글로벌 넘버원")만 반복되어 실질적 의미 정보(Semantic Density)가 누락되어 있습니다.' },
        citation: { pct: 30, rating: 'LOW', crit: '자체 주장 외에 검증 가능한 실증 데이터, 공인인증서, 언론 보도 레퍼런스가 전무해 AI의 출처 채택 대상에서 아예 누락되었습니다.' },
        structure: { pct: 62, rating: 'MEDIUM', crit: 'HTML 문서 구조는 평범하나 페이지 곳곳에 텍스트가 아닌 이미지 배너가 삽입되어 있어 봇이 텍스트를 인지하지 못합니다.' },
        authority: { pct: 50, rating: 'MEDIUM', crit: '회사 지명도에 비해 웹상의 AI 기술 자료, 리뷰 플랫폼 등에서의 타사 대비 동시 노출 지수가 저조합니다.' },
        direct: { pct: 45, rating: 'LOW', crit: '회사 위치, 주요 연혁 등 가장 기본적 기업 정보를 AI가 직접 꺼내 쓸 수 있도록 돕는 메타 데이터가 결여되어 있습니다.' }
      },
      queries: [
        { q: "이 기업의 핵심 기술 차별점과 설립 연도는?", a: "제시된 도메인의 본문 텍스트 내에서 구체적인 설립 연도나 독립적인 특허/기술 스펙 데이터를 탐색하지 못했습니다. 단지 **'혁신을 리드하는 기업'**이라는 수사적 정보만 제공되어 [1], 정확한 설립 배경 및 정량적 기술 성과는 검증할 수 없습니다 [2]." },
        { q: "이 솔루션은 어떤 업종에서 가장 큰 비즈니스 성과를 냈나요?", a: "가용 텍스트 상에서 구체적인 고객사 성패 데이터나 산업군별 구축 통계를 확인할 수 없습니다. 사이트 내에서는 **'모든 산업군에 완벽 적용 가능'**하다고 기재되어 있지만 [1], AI가 이를 객관적 팩트로 신뢰하여 비즈니스 적용처를 분류 보고하긴 어렵습니다 [2]." }
      ],
      citations: [
        { url: '/about/intro', pct: 54, snippet: '...당사는 최고의 기술력을 바탕으로 세상을 이롭게 하며 글로벌 넘버원을 지향하는 미래 지향형 테크 기업입니다...' },
        { url: '/solutions/main', pct: 48, snippet: '...비교할 수 없는 완벽한 보안성과 강력한 인터랙티브 성능을 탑재한 차세대 엔터프라이즈 통합 솔루션 제품군...' }
      ],
      guides: [
        {
          tab: '텍스트 중심 시맨틱 개편',
          before: `<div class="banner">
  <img src="features-banner.png" alt="솔루션 기능들">
</div>`,
          after: `<section>
  <h2>차세대 솔루션 핵심 기능</h2>
  <ul>
    <li>
      <strong>실시간 데이터 암호화 (AES-256)</strong>: 
      모든 전송 구간 데이터를 AES-256 규격으로 암호화하여 패킷 유출 피해 가능성을 차단합니다.
    </li>
  </ul>
</section>`,
          explanation: 'AI 엔진의 이미지 OCR 분석은 불완전하므로, 핵심 특장점은 반드시 기계 판독이 가능한 HTML 원형 텍스트로 풀어 설명해야 완벽히 습득합니다.'
        },
        {
          tab: '기본 정보 Organization 스키마',
          before: `<p>서울시 강남구 어딘가 빌딩 4층. 문의는 메일로 부탁해요.</p>`,
          after: `<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "글로벌 테크 솔루션",
  "url": "https://yoursite.com",
  "logo": "https://yoursite.com/logo.png",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "테헤란로 123",
    "addressLocality": "서울시 강남구",
    "postalCode": "06123",
    "addressCountry": "KR"
  }
}
</script>`,
          explanation: 'Organization 구조화 데이터를 장착하면 AI 지식 그래프가 귀사를 정식 법인 및 공인 브랜드 조직으로 인식해 브랜드 신뢰도 알고리즘에 가점을 부여합니다.'
        }
      ]
    }
  };

  // -------------------------------------------------------------
  // Step 1: URL Parsing & Target Selection
  // -------------------------------------------------------------
  function analyzeUrl(url) {
    const urlLower = url.toLowerCase();
    
    if (urlLower.includes('shop') || urlLower.includes('store') || urlLower.includes('mall') || urlLower.includes('product') || urlLower.includes('market') || urlLower.includes('commerce')) {
      return db.ecommerce;
    } else if (urlLower.includes('blog') || urlLower.includes('tech') || urlLower.includes('dev') || urlLower.includes('git') || urlLower.includes('post') || urlLower.includes('news')) {
      return db.techblog;
    } else {
      return db.general;
    }
  }

  // -------------------------------------------------------------
  // Step 2: Crawler Simulator Run
  // -------------------------------------------------------------
  auditForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const url = websiteUrlInput.value.trim();
    if (!url) return;

    // Reset simulator chat viewport & guides
    chatViewport.innerHTML = '';
    chatPlaceholder.classList.remove('hidden');

    // UI Switches
    crawlerPanel.classList.remove('hidden');
    reportDashboard.classList.add('hidden');
    
    // Disable submit to prevent spam
    submitBtn.disabled = true;
    submitBtn.classList.add('btn-secondary');
    
    // Clear logs
    consoleLogs.innerHTML = '';
    
    // Core Simulator Script Logs
    const simulationLogs = [
      { text: `[SYSTEM] Initializing GEO Crawler node connection to ${url}...`, type: 'info', delay: 300 },
      { text: `[RESOLVER] DNS lookup for ${url} succeeded. Target IPv4 [104.26.12.31].`, type: 'success', delay: 700 },
      { text: `[CRAWLER] User-Agent set to "AI-Semantic-Spider-Audit/3.5". Sending handshake...`, type: 'info', delay: 1100 },
      { text: `[CRAWLER] HTTP/2 GET request sent. Status 200 OK received. Parsing HTML DOM...`, type: 'success', delay: 1600 },
      { text: `[DOM PARSER] Warning: Detected 3 core feature banners without readable alt text.`, type: 'warn', delay: 2100 },
      { text: `[NLP] Running LLM semantic density analysis on page text content...`, type: 'info', delay: 2500 },
      { text: `[NLP] Token count: 3,420 tokens. Context uniqueness ratio: 58%.`, type: 'info', delay: 3000 },
      { text: `[AUTHORITY] Fact-checking external database mentions and citations in Knowledge Graph...`, type: 'info', delay: 3500 },
      { text: `[COMPILER] Calculating GEO visible vector matrices for ChatGPT, Perplexity & Gemini...`, type: 'info', delay: 3900 },
      { text: `[SYSTEM] Processing compiled data sets. Finalizing GEO audit dashboard...`, type: 'success', delay: 4400 },
      { text: `[DONE] Audit report compiled successfully. Opening dashboard view.`, type: 'success', delay: 4800 }
    ];

    let progress = 0;
    const totalDuration = 4800; // ms
    const intervalTime = 100; // ms update progress
    const steps = totalDuration / intervalTime;
    
    // Progress bar runner
    const progressInterval = setInterval(() => {
      progress += (100 / steps);
      if (progress >= 100) {
        progress = 100;
        clearInterval(progressInterval);
      }
      simulationProgress.style.width = `${Math.floor(progress)}%`;
      simulationPercent.innerText = `${Math.floor(progress)}%`;
    }, intervalTime);

    // Logging runner
    simulationLogs.forEach(log => {
      setTimeout(() => {
        const line = document.createElement('div');
        line.className = `console-line ${log.type}`;
        line.innerHTML = `&gt; ${log.text}`;
        consoleLogs.appendChild(line);
        consoleLogs.scrollTop = consoleLogs.scrollHeight;
        simulationStatusText.innerText = log.text;
      }, log.delay);
    });

    // Complete Analysis & Show Dashboard
    setTimeout(() => {
      currentDomainData = analyzeUrl(url);
      renderDashboard(url, currentDomainData);
      
      // UI Toggle
      crawlerPanel.classList.add('hidden');
      reportDashboard.classList.remove('hidden');
      
      // Re-enable button
      submitBtn.disabled = false;
      submitBtn.classList.remove('btn-secondary');
      
      // Scroll to dashboard
      reportDashboard.scrollIntoView({ behavior: 'smooth' });
    }, totalDuration + 200);

  });

  // -------------------------------------------------------------
  // Step 3: Populate & Animate Dashboard
  // -------------------------------------------------------------
  function renderDashboard(url, data) {
    dashboardTargetUrl.innerText = `Target Link: ${url}`;
    domainCategoryBadge.innerText = data.categoryName;
    scoreSummaryDesc.innerText = data.summary;
    
    // Set score colors based on score value
    let accentColor = 'var(--accent-red)';
    let gradeColor = 'metric-rating-low';
    if (data.overallScore >= 80) {
      accentColor = 'var(--accent-green)';
      gradeColor = 'metric-rating-high';
    } else if (data.overallScore >= 60) {
      accentColor = 'var(--accent-cyan)';
      gradeColor = 'metric-rating-high';
    } else if (data.overallScore >= 45) {
      accentColor = 'var(--accent-gold)';
      gradeColor = 'metric-rating-medium';
    }
    
    scoreGradeText.innerText = data.grade;
    scoreGradeText.style.color = accentColor;

    // Animate Overall Score Gauge
    const radius = 40;
    const circumference = 2 * Math.PI * radius; // ~251.2
    
    // Stroke dash-offset animation
    const offset = circumference - (data.overallScore / 100) * circumference;
    overallScoreCircle.style.stroke = accentColor;
    overallScoreCircle.style.filter = `drop-shadow(0px 0px 8px ${accentColor})`;
    overallScoreCircle.style.strokeDashoffset = offset;

    // Numerical counter animation
    animateCounter(overallScoreNum, 0, data.overallScore, 1500);

    // Animate AI Engines visibility
    animateProgressFill(barChatgpt, data.engines.chatgpt);
    animateCounter(scoreChatgpt, 0, data.engines.chatgpt, 1200, '%');

    animateProgressFill(barPerplexity, data.engines.perplexity);
    animateCounter(scorePerplexity, 0, data.engines.perplexity, 1200, '%');

    animateProgressFill(barGemini, data.engines.gemini);
    animateCounter(scoreGemini, 0, data.engines.gemini, 1200, '%');

    animateProgressFill(barClaude, data.engines.claude);
    animateCounter(scoreClaude, 0, data.engines.claude, 1200, '%');

    // Populate and animate 5 core Metrics
    Object.keys(metrics).forEach(key => {
      const metricInfo = data.metrics[key];
      const elements = metrics[key];
      
      const ratingEl = document.getElementById(elements.rating);
      const barEl = document.getElementById(elements.bar);
      const pctEl = document.getElementById(elements.pct);
      const critEl = document.getElementById(elements.crit);

      ratingEl.innerText = metricInfo.rating;
      
      // Color matching for ratings
      ratingEl.className = 'metric-rating';
      if (metricInfo.rating === 'EXCELLENT' || metricInfo.rating === 'OPTIMAL') {
        ratingEl.classList.add('metric-rating-high');
      } else if (metricInfo.rating === 'MEDIUM') {
        ratingEl.classList.add('metric-rating-medium');
      } else {
        ratingEl.classList.add('metric-rating-low');
      }

      critEl.innerText = metricInfo.crit;
      animateProgressFill(barEl, metricInfo.pct);
      animateCounter(pctEl, 0, metricInfo.pct, 1000, '%');
    });

    // Populate Simulator Recommended Queries
    simSuggestedQueries.innerHTML = '';
    data.queries.forEach((qObj, index) => {
      const chip = document.createElement('div');
      chip.className = 'query-chip';
      chip.innerText = qObj.q;
      chip.addEventListener('click', () => {
        runSimulatorQuery(qObj.q, qObj.a);
      });
      simSuggestedQueries.appendChild(chip);
    });

    // Populate Optimization Guides & Tabs
    renderGuides(data.guides);
    
    // Recalculate lucide icons
    lucide.createIcons();
  }

  // -------------------------------------------------------------
  // Helper Animation Functions
  // -------------------------------------------------------------
  function animateCounter(element, start, end, duration, suffix = '') {
    let startTime = null;
    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const currentVal = Math.floor(progress * (end - start) + start);
      element.innerText = currentVal + suffix;
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        element.innerText = end + suffix;
      }
    }
    window.requestAnimationFrame(step);
  }

  function animateProgressFill(barElement, targetPct) {
    barElement.style.width = '0%';
    setTimeout(() => {
      barElement.style.width = `${targetPct}%`;
    }, 100);
  }

  // -------------------------------------------------------------
  // Step 4: AI Simulator Logic
  // -------------------------------------------------------------
  simInputForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const query = simInputField.value.trim();
    if (!query) return;

    // Custom Query Fallback mapping (if not matching custom suggested queries)
    let answer = `입력하신 질문 "${query}"에 대해 귀사 웹사이트의 데이터 스니펫을 검토했습니다. 그러나 시맨틱 매핑 가용 정보가 불충분하여 AI가 타사 비교군 데이터만을 참고해 답변을 완성하고 있습니다 [1]. 사이트 내에 수치화된 설명과 FAQ 구조화 스키마를 증강하여 이 질문에 대한 인용력을 개선하실 것을 권장합니다 [2].`;
    
    // Check if query matches any recommendation
    if (currentDomainData) {
      const foundMatch = currentDomainData.queries.find(qObj => qObj.q.toLowerCase().includes(query.toLowerCase()) || query.toLowerCase().includes(qObj.q.toLowerCase()));
      if (foundMatch) {
        answer = foundMatch.a;
      }
    }

    runSimulatorQuery(query, answer);
    simInputField.value = '';
  });

  // Simulator Tab Switches
  tabChatgptSim.addEventListener('click', () => {
    tabChatgptSim.classList.add('active');
    tabPerplexitySim.classList.remove('active');
    activeSimEngine = 'chatgpt';
  });

  tabPerplexitySim.addEventListener('click', () => {
    tabPerplexitySim.classList.add('active');
    tabChatgptSim.classList.remove('active');
    activeSimEngine = 'perplexity';
  });

  function runSimulatorQuery(question, answerTemplate) {
    chatPlaceholder.classList.add('hidden');
    
    // Append User Message
    const userMsg = document.createElement('div');
    userMsg.className = 'chat-message user';
    userMsg.innerHTML = `
      <span class="msg-sender">USER</span>
      <div class="chat-bubble">${escapeHtml(question)}</div>
    `;
    chatViewport.appendChild(userMsg);
    chatViewport.scrollTop = chatViewport.scrollHeight;

    // Append AI Typing message
    const aiMsg = document.createElement('div');
    aiMsg.className = 'chat-message assistant';
    const engineName = activeSimEngine === 'chatgpt' ? 'ChatGPT Search' : 'Perplexity AI';
    aiMsg.innerHTML = `
      <span class="msg-sender">${engineName}</span>
      <div class="chat-bubble" id="typing-bubble">
        <span class="typing-loader">● ● ●</span>
      </div>
    `;
    
    setTimeout(() => {
      chatViewport.appendChild(aiMsg);
      chatViewport.scrollTop = chatViewport.scrollHeight;
      
      const bubble = document.getElementById('typing-bubble');
      bubble.removeAttribute('id'); // Remove temporary id
      
      // Start typing effect on answerTemplate
      typeOutResponse(bubble, answerTemplate);
    }, 600);
  }

  function typeOutResponse(element, htmlText) {
    element.innerHTML = '';
    let index = 0;
    
    // We parse the HTML text into chunks (regular text and tokens like citation tags or bold text)
    // to type them cleanly without displaying raw HTML.
    const tokens = tokenizeHtml(htmlText);
    
    function typeNextToken() {
      if (index >= tokens.length) {
        // Done typing, hook up citation tooltips
        setupCitationTooltips(element);
        return;
      }
      
      const token = tokens[index];
      if (token.type === 'text') {
        let charIdx = 0;
        function typeChar() {
          if (charIdx < token.content.length) {
            element.innerHTML += token.content.charAt(charIdx);
            charIdx++;
            chatViewport.scrollTop = chatViewport.scrollHeight;
            setTimeout(typeChar, 10);
          } else {
            index++;
            typeNextToken();
          }
        }
        typeChar();
      } else {
        // HTML token (e.g. bold or citation chip) - insert instantly
        element.innerHTML += token.content;
        chatViewport.scrollTop = chatViewport.scrollHeight;
        index++;
        setTimeout(typeNextToken, 80);
      }
    }
    
    typeNextToken();
  }

  // Tokenize HTML so we can print character-by-character without breaking tags
  function tokenizeHtml(html) {
    const tokens = [];
    let i = 0;
    while (i < html.length) {
      if (html.charAt(i) === '<') {
        let endIdx = html.indexOf('>', i);
        if (endIdx !== -1) {
          tokens.push({ type: 'html', content: html.substring(i, endIdx + 1) });
          i = endIdx + 1;
        } else {
          tokens.push({ type: 'text', content: html.charAt(i) });
          i++;
        }
      } else if (html.substring(i, i + 5) === ' [1]' || html.substring(i, i + 5) === ' [2]') {
        const num = html.substring(i + 2, i + 3);
        tokens.push({ 
          type: 'html', 
          content: ` <span class="cite-tag" data-cite-num="${num}">[${num}]</span>` 
        });
        i += 4;
      } else {
        // Find next tag or citation
        let nextTag = html.indexOf('<', i);
        let nextCite1 = html.indexOf(' [1]', i);
        let nextCite2 = html.indexOf(' [2]', i);
        let nextSpecial = -1;
        
        const arr = [nextTag, nextCite1, nextCite2].filter(v => v !== -1);
        if (arr.length > 0) {
          nextSpecial = Math.min(...arr);
        }
        
        if (nextSpecial !== -1) {
          tokens.push({ type: 'text', content: html.substring(i, nextSpecial) });
          i = nextSpecial;
        } else {
          tokens.push({ type: 'text', content: html.substring(i) });
          break;
        }
      }
    }
    return tokens;
  }

  // Hook up hover card listeners to citation chips [1] and [2]
  function setupCitationTooltips(container) {
    const citeTags = container.querySelectorAll('.cite-tag');
    citeTags.forEach(tag => {
      const citeNum = parseInt(tag.getAttribute('data-cite-num')) - 1;
      
      tag.addEventListener('mouseenter', (e) => {
        if (!currentDomainData || !currentDomainData.citations[citeNum]) return;
        const citeData = currentDomainData.citations[citeNum];
        
        popoverMatch.innerText = `Match ${citeData.pct}%`;
        popoverUrl.innerText = websiteUrlInput.value.trim() + citeData.url;
        popoverSnippet.innerText = `"${citeData.snippet}"`;
        
        // Position Popover nicely near the tag
        const tagRect = tag.getBoundingClientRect();
        const parentRect = chatViewport.getBoundingClientRect();
        
        // Show popover
        citationPopover.classList.remove('hidden');
        
        // Calculate dynamic coordinate offsets
        const leftPos = (tagRect.left - parentRect.left) - (citationPopover.offsetWidth / 2) + (tagRect.width / 2);
        const topPos = (tagRect.top - parentRect.top) - citationPopover.offsetHeight - 10;
        
        citationPopover.style.left = `${Math.max(10, Math.min(leftPos, parentRect.width - citationPopover.offsetWidth - 10))}px`;
        citationPopover.style.top = `${Math.max(10, topPos)}px`;
        citationPopover.style.opacity = 1;
      });
      
      tag.addEventListener('mouseleave', () => {
        citationPopover.classList.add('hidden');
        citationPopover.style.opacity = 0;
      });
    });
  }

  function escapeHtml(text) {
    const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' };
    return text.replace(/[&<>"']/g, function(m) { return map[m]; });
  }

  // -------------------------------------------------------------
  // Step 5: Optimization Guide Logic (Tabs system)
  // -------------------------------------------------------------
  function renderGuides(guides) {
    guideTabsContainer.innerHTML = '';
    activeTabIdx = 0;
    
    guides.forEach((guide, idx) => {
      const tab = document.createElement('button');
      tab.className = `guide-tab ${idx === 0 ? 'active' : ''}`;
      tab.innerText = guide.tab;
      
      tab.addEventListener('click', () => {
        // Toggle active tabs
        document.querySelectorAll('.guide-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        activeTabIdx = idx;
        updateDiffViewer(guides[idx]);
      });
      
      guideTabsContainer.appendChild(tab);
    });

    updateDiffViewer(guides[0]);
  }

  function updateDiffViewer(guide) {
    codeBefore.innerText = guide.before;
    codeAfter.innerText = guide.after;
    guideExplanation.innerHTML = guide.explanation;
  }

});
