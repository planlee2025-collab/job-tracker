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

  const prompt = `당신은 job-tracker 스킬입니다. 오늘(${today}) 아래 경력 프로필 구직자를 위한 추천 채용공고 5건을 만들어주세요.

${CAREER_PROFILE}

출력 형식:
[D-2 마감 알림] 마감 임박 공고가 있으면 상단에 표시

[오늘의 추천 채용공고 ${today}]

1. [매칭률%] 회사명 — 직무
   채널: 사람인 / 잡코리아 / 원티드 / 리멤버 중 해당
   마감: 날짜
   주요 업무: 한 줄 요약
   지원여부: 미결정

(2~5번 동일 형식)

IT전략기획·AI기획·DX기획·PMO 포지션 위주로 현실적으로 작성해주세요.`;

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

    const html = `
<html>
<body style="font-family:Arial,sans-serif;max-width:620px;margin:0 auto;padding:20px;">
  <h2 style="color:#2c3e50;border-bottom:2px solid #3498db;padding-bottom:8px;">
    [job-tracker] 오늘의 추천 채용공고 — ${today}
  </h2>
  <pre style="background:#f8f9fa;padding:16px;border-radius:8px;white-space:pre-wrap;font-size:14px;line-height:1.6;">${jobList}</pre>
  <p style="text-align:center;margin-top:20px;">
    <a href="https://claude.ai/artifact/Bc6JcDCsbxp4CVDqcaaLF3" style="color:#3498db;text-decoration:none;font-weight:bold;">
      job-tracker 대시보드 보기
    </a>
  </p>
  <p style="color:#aaa;font-size:11px;margin-top:8px;text-align:center;">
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
