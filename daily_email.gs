// job-tracker 매일 아침 채용공고 이메일 발송
// Google Apps Script: https://script.google.com
//
// 설정 방법:
// 1. script.google.com → 새 프로젝트
// 2. 이 코드 붙여넣기
// 3. 프로젝트 설정 → 스크립트 속성 → ANTHROPIC_API_KEY 추가
// 4. 트리거 추가 → sendDailyJobReport → 시간 기반 → 매일 오전 9시

const EMAIL_TO = 'planlee2025@gmail.com';

const CAREER_PROFILE = `
경력 프로필:
- 총 IT 경력: 약 15년 (이커머스·의료공공·가전 구독·케어서비스)
- 최근 직위: 차장 (㈜하이케어솔루션 / 2022.06~2026.01)
- 목표 직무: IT·DX 전략기획 / AI기획 / AX 기획 / PI·업무혁신 / PM·PMO
- 핵심 역량: IT전략기획, DX기획, AI기획, AX, PI, SCM, ERP, LLM, RAG, PM, PMO
- 주요 성과: LG전자 AX Hackathon 특별상, 연 70억 IT 투자관리, LLM PoC 10분→20초
- 선호: 정규직, 서울·수도권
`;

function sendDailyJobReport() {
  const apiKey = PropertiesService.getScriptProperties().getProperty('ANTHROPIC_API_KEY');
  const today = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd');

  const prompt = `당신은 job-tracker 스킬입니다. 오늘(${today}) 아래 경력 프로필 구직자를 위한 추천 채용공고 5건을 HTML로 작성하세요.

${CAREER_PROFILE}

중요: 마크다운 코드블록 절대 사용 금지. \`\`\`html 같은 표시 없이 HTML 태그만 바로 출력하세요.

마감 D-2 공고가 있으면 맨 위에:
<div style="background:#fee2e2;border:2px solid #e74c3c;border-radius:8px;padding:16px;margin-bottom:16px;"><b style="color:#e74c3c;">D-2 마감 알림</b><p style="margin:8px 0 0 0;color:#333;">회사명 - 직무 | 마감: 날짜</p></div>

각 공고 (채널별 검색 URL 규칙):
- 사람인: https://www.saramin.co.kr/zf_user/search/recruit?searchType=search&searchword=회사명
- 원티드: https://www.wanted.co.kr/search?query=회사명
- 잡코리아: https://www.jobkorea.co.kr/Search/?stext=회사명
- 리멤버: https://career.rememberapp.co.kr/job/search?keyword=회사명

<div style="border:1px solid #ddd;border-radius:8px;padding:16px;margin:12px 0;background:#fff;"><h3 style="margin:0 0 8px 0;color:#2c3e50;"><a href="채널URL" style="color:#2c3e50;text-decoration:none;">1. 회사명 - 직무</a> <span style="background:#3498db;color:white;padding:2px 8px;border-radius:12px;font-size:12px;">96%</span></h3><p style="margin:4px 0;color:#666;">채널: 사람인 | 고용형태: 정규직 | 근무지: 서울 | 마감: 날짜</p><p style="margin:8px 0 4px 0;">주요업무: 한 줄 요약</p><p style="margin:4px 0;color:#27ae60;">매칭 포인트: 경력 연결고리</p><p style="margin:4px 0;color:#e74c3c;">지원여부: 미결정</p></div>

회사명을 URL에 넣어 채널 검색 링크로 연결하세요. IT전략기획·AI기획·DX기획·PMO 위주로 작성하세요. 반드시 HTML 태그만 출력하세요. 각 공고 div는 반드시 </div>로 닫으세요. 5개 공고 div가 모두 닫힌 후 추가 내용 없이 끝내세요.`;

  try {
    const res = UrlFetchApp.fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      payload: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 1500,
        messages: [{ role: 'user', content: prompt }]
      })
    });

    const jobList = JSON.parse(res.getContentText()).content[0].text;
    // ```html 코드블록 제거 (Claude가 가끔 붙임)
    const cleanHtml = jobList.replace(/^```html\s*/i, '').replace(/```\s*$/i, '').trim();

    const html = `
<html>
<body style="font-family:Arial,sans-serif;max-width:620px;margin:0 auto;padding:20px;background:#f5f5f5;">
  <h2 style="color:#2c3e50;border-bottom:2px solid #3498db;padding-bottom:8px;background:#fff;padding:16px;border-radius:8px 8px 0 0;margin:0;">
    [job-tracker] 오늘의 추천 채용공고 — ${today}
  </h2>
  <div style="background:#fff;padding:16px;border-radius:0 0 8px 8px;">
    ${cleanHtml}
  </div>
  <div style="text-align:center;margin-top:16px;">
    <a href="https://claude.ai/artifact/Bc6JcDCsbxp4CVDqcaaLF3" style="background:#3498db;color:white;padding:10px 24px;border-radius:6px;text-decoration:none;font-weight:bold;">
      job-tracker 대시보드 보기
    </a>
  </div>
  <p style="color:#aaa;font-size:11px;margin-top:16px;text-align:center;">
    job-tracker 스킬 · Claude Code · 자동 발송
  </p>
</body>
</html>`;

    GmailApp.sendEmail(
      EMAIL_TO,
      `[job-tracker] 오늘의 추천 공고 ${today}`,
      jobList,
      { htmlBody: html }
    );

    Logger.log('발송 완료: ' + today);
  } catch (e) {
    Logger.log('오류: ' + e.toString());
    GmailApp.sendEmail(EMAIL_TO, '[job-tracker] 오류 발생', e.toString());
  }
}
