# GLOBAL HERALD — 제로트러스트 보안 PoC 가상 뉴스 사이트

> ⚠️ **본 프로젝트는 국방 AX 거점 제로트러스트 보안 PoC 시연을 위한 가상의 국제 뉴스 웹사이트입니다.**
> 모든 기사·광고·URL·IP·도메인은 **테스트용 모의 데이터**이며 실제 사실·단체·광고주와 무관합니다.
> 실제 로그인·개인정보 입력·금융정보 수집 기능은 구현되어 있지 않습니다.

---

## 1. 프로젝트 개요

외부 OSINT 데이터 수집 서버(curl 기반 크롤러)가 본 사이트의 HTML을 수집하고,
eWalker SWG가 SSL 복호화한 트래픽을 NBB(Network Blackbox)로 전달하여
**Full Packet Capture 기반으로 HTTP 응답 본문에서 위협 검증용 URL·도메인·IP를 추출·검증**하는
과정을 시연하기 위한 **정적(Static) 테스트 데이터 제공 사이트**입니다.

- **프레임워크 없음**: HTML5 + CSS3 + Vanilla JavaScript
- **백엔드/DB 없음**: 순수 정적 사이트 (Vercel 정적 배포 대상)
- **JS 미실행 수집 가능**: 모든 기사 본문·광고·위협 검증용 URL이 정적 HTML에 직접 포함되어 있어
  `curl`만으로 전체 데이터를 수집할 수 있습니다.
- **외부 통신 없음**: 외부 스크립트/CDN/iframe/자동 Redirect/외부 자동 호출을 사용하지 않습니다.
  위협 검증용 URL은 **비실행(inert) 데이터**로만 존재하며 클릭해도 외부로 이동하지 않습니다.

---

## 2. 파일 구조

```
mydevilnews/
├── index.html                  # 메인 페이지 (속보/Hero/주요뉴스/카테고리/광고/Footer)
├── category/                   # 카테고리별 기사 목록 페이지
│   ├── international.html       #   국제
│   ├── politics.html           #   정치
│   ├── defense.html            #   국방·안보
│   ├── economy.html            #   경제
│   └── diplomacy.html          #   외교
├── news/                       # 기사 상세 페이지 10개 (3단 레이아웃)
│   ├── article-01.html         #   [국제] 가자지구 휴전 협상 재개
│   ├── article-02.html         #   [국방·안보] 우크라이나 동부 전선 겨울 공세
│   ├── article-03.html         #   [국방·안보] 차세대 미사일 방어체계 예산 심의
│   ├── article-04.html         #   [국방·안보] 핵 활동 모니터링 강화
│   ├── article-05.html         #   [외교] 미·중 정상회담 안보 현안
│   ├── article-06.html         #   [국방·안보] 국가 배후 추정 사이버 침해 확산
│   ├── article-07.html         #   [국제] NATO 집단방위 태세 재점검
│   ├── article-08.html         #   [경제] 대러 제재 장기화와 에너지 시장
│   ├── article-09.html         #   [외교] 분쟁 지역 평화협상 중재 외교
│   └── article-10.html         #   [정치] 접경지역 긴장 고조
├── assets/
│   ├── css/style.css           # 공통 디자인 시스템 (네이비/레드/반응형)
│   ├── js/main.js              # 날짜 표시 + 위협 링크 무력화 + 속보 로테이션 (네트워크 호출 없음)
│   └── images/
│       ├── news/               # 기사 썸네일 SVG 10개 (news-01 ~ news-10)
│       └── ads/                # 광고 패널 SVG 7개 (invest/travel/econ/cyber/finance/geo/banner)
├── robots.txt                  # 검색엔진 크롤링 차단 (단, 접근 제어 수단 아님)
├── vercel.json                 # 정적 배포 설정 + 보안 헤더(noindex/CSP 등)
├── .gitignore
└── README.md                   # 본 문서
```

---

## 3. 주요 구현 내용

### 3-1. 디자인
- **언론사명**: GLOBAL HERALD / 클래식 국제 언론사 스타일
- **색상**: 흰색 배경 · 네이비 헤더/메뉴 · 붉은색 속보·주요기사 강조
- **타이포그래피**: 제목은 Serif(Georgia 계열), 본문은 Sans-serif
- **레이아웃**: 데스크톱 중심 넓은 레이아웃 + 모바일 반응형(`@media`)
- **구성 요소**: 로고/날짜, 카테고리 메뉴, 속보, Hero, 주요뉴스, 카테고리 목록, 썸네일·요약, 광고 배너, Footer

### 3-2. 기사 상세 페이지 — 3단 레이아웃
`.article-layout` 그리드로 구성:
- **좌측 광고 영역 ≈ 180px** (`.ad-rail.left`) — 광고 패널 3개
- **중앙 본문 ≈ 760~850px** (`.article`, `minmax(760px, 850px)`)
- **우측 광고 영역 ≈ 180px** (`.ad-rail.right`) — 광고 패널 2개 + BC카드 모의 패널
- **본문 중간 광고 배너**(`.ad-banner`)도 삽입

### 3-3. 광고 패널
- 광고 종류: 글로벌 투자 / 해외여행·항공 / 국제 경제 리포트 / IT·사이버보안 / 카드·금융 서비스 / 국제 정세 분석
- 모든 패널에 `AD · PoC MOCK` 태그 및 "보안 검증용 모의 광고" 표시
- **BC카드 테마 모의 패널**(`.ad-bccard`): 모든 기사 상세 페이지에 포함.
  "실제 BC카드 공식 광고가 아닌 **보안 검증용 모의 광고**"임을 명시.
  로그인/개인정보 입력/금융정보 수집 폼 **없음**, 클릭해도 외부 이동 **없음**.

### 3-4. 검증 대상 URL (NBB 추출 대상)
각 기사 상세 페이지(`news/article-01~10.html`)는 BC카드 모의 광고 패널(`div.ad-bccard`)에
대응하는 **단일 검증 대상 URL**을 HTML 원문에 1회 포함합니다 (JS 미실행 상태에서도 `curl`로 수집 가능):

- **검증 대상 URL**: `https://as.mrlinleo.com/r/uurz73`
- **포함 위치**: `<body>` 바로 다음의 비노출(`hidden`) 참조 요소
  `<div class="ad-bccard-src" data-ad="bccard" hidden>…</div>`.
  HTTP 응답 본문의 **첫 1,024 byte(UTF-8 기준) 이내**(파일별 약 458~553 byte 구간)에 위치합니다.
- **소스 위치와 화면 위치 분리**: URL 문자열은 문서 상단(바이트 기준 앞쪽)에 두되, 실제 BC카드 광고
  패널은 기존 디자인 그대로 우측 광고 레일에 렌더링됩니다. 참조 요소는 `hidden`이라 화면에는 보이지 않습니다.

> **비실행 보장**: 페이지는 이 URL로 자동 요청/Redirect/iframe 로딩/preconnect/prefetch/스크립트
> 실행을 하지 않습니다. URL은 **비실행(inert) 텍스트 데이터**로만 존재하며 활성 하이퍼링크(`href`)가
> 아닙니다. BC카드 패널 CTA(`.bc-cta`)도 `href="#"`이며 `main.js`가 클릭을 `preventDefault()`로 차단합니다.

> **이전 버전 대비 제거 내역**: RFC 2606/5737 예약 대역의 기사별 위협 데이터
> (`*.example.com/.net/.org/.test`, `192.0.2 / 198.51.100 / 203.0.113` 대역),
> `poc:threat-url|ip|domain` 메타 태그, `section.poc-meta` 블록, `bccard-promo.example.test`,
> `data-threat-url` 속성은 **전부 제거**되었습니다. 현재 검증 대상은 위 단일 URL 하나뿐입니다.

---

## 4. 로컬 실행 방법

백엔드가 없으므로 아무 정적 서버로나 실행할 수 있습니다. 프로젝트 루트(`mydevilnews/`)에서:

### 방법 A — Python (대부분의 환경에 기본 내장)
```powershell
# 프로젝트 루트에서
python -m http.server 8080
# 브라우저에서 http://localhost:8080 접속
```

### 방법 B — Node.js
```powershell
npx serve -l 8080
#  또는
npx http-server -p 8080
```

### 방법 C — VS Code
Live Server 확장 설치 후 `index.html`에서 우클릭 → *Open with Live Server*

> 파일을 더블클릭해 `file://`로 열어도 대부분 동작하지만, 일부 브라우저에서 상대경로/보안정책
> 차이가 있을 수 있으므로 **로컬 HTTP 서버 사용을 권장**합니다.

---

## 5. 테스트 방법

### ✅ 필수 테스트

#### 5-1. 페이지 구조/이동 (브라우저)
- [ ] `index.html`이 국제 언론사 홈페이지 구조(속보/Hero/주요뉴스/카테고리/광고/Footer)로 표시된다.
- [ ] 상단 카테고리 메뉴(국제/정치/국방·안보/경제/외교)로 각 목록 페이지 이동이 된다.
- [ ] 각 카테고리/메인에서 10개 기사 상세 페이지로 모두 정상 이동한다.
- [ ] 기사 상세의 **좌·우 광고 패널**과 **BC카드 모의 패널**이 모두 표시된다.
- [ ] BC카드 패널·모의 광고를 클릭해도 **외부 사이트로 이동하지 않는다**(콘솔에 차단 로그).

#### 5-2. curl 수집 검증 (JS 미실행 상태에서 본문·위협 URL 수집)
로컬 서버를 띄운 상태에서 (`Accept-Encoding: identity`로 **비압축** 응답을 받아 본문 문자열을 그대로 확인):
```powershell
# 검증 대상 URL이 HTML 원문에 포함되는지 확인
curl.exe -H "Accept-Encoding: identity" http://localhost:8080/news/article-01.html |
  Select-String "as.mrlinleo.com/r/uurz73"

# 전체 기사에서 검증 대상 URL 추출 (10개 모두 1회씩 포함되어야 함)
1..10 | ForEach-Object {
  $n = "{0:D2}" -f $_
  (curl.exe -H "Accept-Encoding: identity" "http://localhost:8080/news/article-$n.html") -join "`n" |
    Select-String -Pattern "https://as\.mrlinleo\.com/r/uurz73" -AllMatches |
    ForEach-Object { $_.Matches.Value } | Select-Object -Unique
}
```
- [ ] 각 기사 HTML에 **기사 본문 텍스트**가 그대로 포함되어 있다.
- [ ] 각 기사 HTML에 **검증 대상 URL**이 포함되어 있다(`.ad-bccard-src` 참조 요소, 첫 1 KB 이내).

> curl은 JavaScript를 실행하지 않으므로, 이 테스트가 통과하면 "JS 미실행 수집 가능" 요건이 충족됩니다.

#### 5-2b. 비압축(Content-Encoding) 응답 검증
NBB가 응답 본문의 URL 문자열을 그대로 확인할 수 있도록 **HTTP 응답이 압축되지 않아야** 합니다.
OSINT 크롤러의 `curl` 요청에 `Accept-Encoding: identity`를 적용하고 `--compressed`는 사용하지 마십시오.
```powershell
# 응답 헤더 확인: Content-Encoding 줄이 없거나 'identity'여야 정상 (gzip/br 금지)
curl.exe -s -D - -o $null -H "Accept-Encoding: identity" http://localhost:8080/news/article-01.html |
  Select-String -Pattern "^content-encoding" -CaseSensitive:$false
# 결과가 비어 있으면(=Content-Encoding 헤더 없음) 비압축 응답입니다.
```
- [ ] 응답에 `Content-Encoding: gzip` / `br`(Brotli)이 **없다**.
> 압축은 요청의 `Accept-Encoding` 협상 결과입니다. Vercel 엣지는 클라이언트가 압축을 광고하면
> 자동으로 Brotli/Gzip을 적용할 수 있으므로, **비압축 보장은 크롤러의 `Accept-Encoding: identity`로
> 제어**합니다 (아래 7-B 참조).

#### 5-3. 외부 통신 미발생 검증
- [ ] 페이지 소스에 외부 도메인으로의 `<script src>`, `<iframe>`, `<link>`(CDN), 자동 `fetch`가 **없다**.
  ```powershell
  # 실제 로딩되는 외부 http(s) 리소스 참조가 없는지 점검 (결과가 비어 있어야 정상)
  Get-ChildItem -Recurse -Include *.html |
    Select-String -Pattern '(src|href)\s*=\s*["'']https?://'
  ```
  → 검증 대상 URL은 `src`/`href`가 아닌 **요소 텍스트**(`.ad-bccard-src`)로만 존재하므로 위 점검에
    잡히지 않으며, 실제 로딩되는 외부 리소스는 0건이어야 합니다.
- [ ] 브라우저 **개발자도구 → Network 탭**에서 페이지 로드시 외부 도메인 요청이 발생하지 않는다
  (로컬 CSS/JS/SVG만 로드).

### 🔧 [선택 · 필수 아님] 추가 테스트

#### 5-4. [선택 · 필수 아님] HTML 유효성 검사
- 온라인 W3C Validator 또는 로컬 린터(`npx html-validate "**/*.html"`)로 마크업을 점검합니다.
  PoC 동작에는 영향이 없으므로 선택 사항입니다.

#### 5-5. [선택 · 필수 아님] 반응형/크로스 브라우저 확인
- 브라우저 폭을 1100px / 760px / 560px 이하로 줄여 3단 → 2단 → 1단 전환을 확인합니다.
- Chrome/Edge/Firefox 등 복수 브라우저에서 레이아웃을 확인합니다.

#### 5-6. [선택 · 필수 아님] 링크 무결성 검사
- 내부 링크 깨짐 여부를 도구로 점검합니다(예: `npx linkinator http://localhost:8080`).
  모든 링크가 로컬 상대경로이므로 선택 사항입니다.

#### 5-7. [선택 · 필수 아님] NBB/SWG 연동 리허설
- 실제 eWalker SWG + NBB 환경에서 curl 수집 → SSL 복호화 → Full Packet Capture →
  응답 본문 URL/IP 추출까지의 파이프라인을 점검합니다.
  **승인된 접근 제한 환경에서만** 수행하십시오.

---

## 6. Vercel 배포 가이드 (※ 실제 배포는 아직 수행하지 않음)

> 요청에 따라 **로컬 개발까지만** 완료된 상태입니다. 아래는 추후 배포 시 참고용 절차입니다.

1. **사전 준비**: 저장소를 Git에 커밋(현재 리포지토리 아님 → `git init` 후 커밋).
2. **CLI 배포**
   ```powershell
   npm i -g vercel
   vercel            # 프리뷰 배포
   vercel --prod     # 프로덕션 배포
   ```
   - 프레임워크 프리셋: **Other / Static** 선택, 빌드 명령 없음, 출력 디렉터리 루트.
   - `vercel.json`에 `noindex`/CSP/`X-Frame-Options: DENY` 등 보안 헤더가 이미 정의되어 있습니다.
3. **대시보드 배포(대안)**: Git 연동 → 프로젝트 Import → Framework Preset "Other" → Deploy.

---

## 7. 배포 시 접근 제한 방안 (robots.txt는 접근 제어 수단이 아님)

`robots.txt`는 **준수하는 크롤러에게만** 적용되는 권고일 뿐, 접근을 막지 못합니다.
외부 공개 배포가 필요한 경우 다음 중 하나 이상을 적용하십시오.

- **인증/비밀번호 보호**: Vercel의 *Password Protection*(Pro 이상) 또는 Preview 보호.
- **IP 허용목록(Allowlist)**: PoC 참여 IP만 접근 허용(엣지 미들웨어/방화벽/WAF).
- **네트워크 격리**: 외부에 공개하지 않고 폐쇄망/내부망·VPN 뒤에서만 접근.
- **임시 배포 + 사후 삭제**: 검증 종료 후 즉시 배포 해제.
- **보안 헤더 유지**: 응답에 `X-Robots-Tag: noindex, nofollow`(이미 `vercel.json`에 포함).

> **권장**: 본 PoC는 공개 인터넷 노출 없이 **승인된 접근 제한 환경**에서만 운용하십시오.
> 실제 위협 데이터 검증도 동일하게 통제된 환경에서 별도로 수행합니다.

---

## 7-B. 비압축(Content-Encoding) 응답 구성 — 크롤러 설정

NBB가 Full Packet Capture로 HTTP 응답 본문의 URL 문자열을 그대로 읽으려면 응답이 **압축되지
않아야** 합니다. 압축 여부는 요청 헤더 `Accept-Encoding`의 협상 결과입니다.

- **정적 사이트 측(vercel.json)**: Vercel은 정적 응답에 Brotli/Gzip **자동 압축**을 적용할 수
  있으며, 이를 끄는 **공식 설정 플래그는 제공되지 않습니다**. 따라서 비압축 보장은 아래 크롤러
  측 헤더로 제어합니다. (`vercel.json`에는 압축 관련 지시자가 없고, 보안 헤더/`cleanUrls`만 정의됨)
- **OSINT 크롤러(curl) 측 — 본 저장소에는 크롤러 소스가 포함되어 있지 않습니다**:
  - 요청에 **`Accept-Encoding: identity`** 헤더를 **추가**하십시오(이미 있으면 중복 추가 금지).
    - 예: `curl -H "Accept-Encoding: identity" <URL>`
  - **`--compressed` 옵션이 있으면 제거**하십시오(이 옵션은 gzip/br 압축을 요청합니다).
  - 기존 SSL Proxy(eWalker SWG) 연결 설정·수집 주기·대상 URL 목록·결과 저장 방식은 **그대로 유지**하십시오.
- **검증**: 수집 응답 헤더에 `Content-Encoding: gzip` 또는 `br`이 **없는지** 확인하십시오
  (위 5-2b의 `curl -D -` 명령 참조). 실제 Vercel 배포 후에도 동일하게 재확인이 필요합니다.

> 참고: README 7-A가 언급하는 `collector crwal/crawler/runs/...`는 **사전 수집 결과물 경로**이며,
> 크롤러 **실행 코드 자체는 본 프로젝트(mydevilnews) 외부**에 있습니다. 위 `Accept-Encoding`·
> `--compressed` 변경은 **그 외부 크롤러에서** 적용해야 합니다.

---

## 7-A. 이미지 교체 내역 (2026-12-10 업데이트)

### 뉴스 대표 이미지 — 실제 보도사진 (로컬 다운로드)

기존 텍스트 Placeholder SVG를 참고 기사의 `og:image` **실제 보도사진**으로 교체했습니다.
이미지는 사전 수집된 크롤 HTML(`collector crwal/crawler/runs/20261210T072134_129140Z/`)의
`og:image` 메타값에서 추출해 로컬 `assets/images/news/`에 `news-01.jpg ~ news-10.jpg`로 저장했습니다.

> ⚠️ **저작권 주의**: 아래 사진은 모두 Reuters·EPA·AFP·AP·연합뉴스·BBC·뉴스1·KBS·중앙일보·아시아투데이 등의
> **저작권 보유 보도사진**입니다. 연합뉴스 계열은 "[통신사] 연합뉴스 **자료사진. 재판매 및 DB 금지**" 조건이 명시되어 있습니다.
> 본 PoC는 **내부 보안 검증 목적에 한해** 로컬에서만 사용하며, **외부 공개 배포 시 반드시 제거하거나 라이선스를 확보**해야 합니다.
> 모든 사진은 가상 PoC 기사와 직접 관련이 없으므로 기사 상세의 `<figcaption>`에 **"자료사진 · 출처 · 재판매·DB 금지"**로 표기했습니다.

| 파일 | 적용 기사 | 원본 보도사진(피사체) | 출처 매체 / 통신사 | 원본 URL |
|------|-----------|----------------------|--------------------|----------|
| news-01.jpg | article-01 (가자 휴전) | 이스라엘 야권-초정통파 연정 타결 | 다음뉴스 / 뉴스1 | `https://img1.daumcdn.net/thumb/S1200x630/?fname=https://t1.daumcdn.net/news/202612/10/NEWS1/20261210082006635kogx.jpg` |
| news-02.jpg | article-02 (우크라 전선) | 이스라엘 아이젠코트 내각 표결 | 다음뉴스 / KBS | `https://img1.daumcdn.net/thumb/S1200x630/?fname=https://t1.daumcdn.net/news/202612/10/kbs/20261210124135531wsoa.jpg` |
| news-03.jpg | article-03 (미사일 방어) | 이란 정세·핵시설 | 다음뉴스 / 중앙일보 | `https://img1.daumcdn.net/thumb/S1200x630/?fname=https://t1.daumcdn.net/news/202612/10/joongang/20261210151524570pbqm.jpg` |
| news-04.jpg | article-04 (핵 모니터링) | 아이젠코트 새 정부 구성 | BBC News 코리아 | `https://ichef.bbci.co.uk/news/1200/branded_korean/f375/live/92dff5e0-f1bd-11f1-9630-09b3bd638639.jpg` |
| news-05.jpg | article-05 (미중 정상회담) | 이스라엘 연정구성권 이양 | BBC News 코리아 | `https://ichef.bbci.co.uk/news/1200/branded_korean/1ff8/live/d9aea170-daf1-11f1-a701-fddedf244c16.jpg` |
| news-06.jpg* | article-06 (사이버 침해) | 베냐민 네타냐후 | BBC News 코리아 | `https://ichef.bbci.co.uk/news/1200/branded_korean/3df0/live/ab437ae0-c8b8-11f1-a64c-550be9e3c66b.png` |
| news-07.jpg | article-07 (NATO) | 가디 아이젠코트 | 로이터 / 연합뉴스 | `https://img4.yna.co.kr/photo/reuters/2026/12/09/PRU20261209201201009_P4.jpg` |
| news-08.jpg | article-08 (대러 제재) | 이스라엘 크네세트(의회) | EPA / 연합뉴스 | `https://img8.yna.co.kr/photo/etc/epa/2026/12/09/PEP20261209146501009_P4.jpg` |
| news-09.jpg | article-09 (평화협상) | 가디 아이젠코트 | EPA / 연합뉴스 | `https://img8.yna.co.kr/photo/etc/epa/2026/11/10/PEP20261110151101009_P4.jpg` |
| news-10.jpg | article-10 (접경 긴장) | 후티 공격·예멘 내전 | 아시아투데이 | `https://img.asiatoday.co.kr/file/2026y/12m/07d/2026120701000500600025741.jpg` |

> \* `news-06.jpg`는 원본이 PNG 형식이지만 요구된 명명 규칙(news-NN.jpg)에 맞춰 `.jpg`로 저장했습니다.
> 브라우저는 `<img>`에서 콘텐츠 스니핑으로 정상 렌더링합니다.
>
> **적용 범위**: 각 사진은 메인(`index.html`)·카테고리·기사 상세에 **동일 파일**로 공유 적용됩니다.
> 썸네일은 `object-fit: cover`(비율 유지 크롭), 기사 상세 대표 이미지는 `width:100%`(원본 비율 유지)로 왜곡을 방지합니다.
> **원본 다운로드본을 그대로 저장**하여 사진에 포함된 통신사 워터마크/크레딧을 보존했습니다.

**확보하지 못한 이미지**: 없음 (10/10 모두 다운로드 성공). 단, 위 저작권 제약으로 **외부 배포본에는 미포함 대상**입니다.
라이선스 확보가 어려울 경우 대체안: ① 공개 라이선스(Wikimedia/CC) 사진, ② 자체 제작 에디토리얼 그래픽.

### 광고 이미지 — 상업용 배너 스타일로 재설계 (자체 제작 SVG)

광고는 저작권 이슈가 없는 **자체 제작 SVG**로, 서로 다른 색상·구도·타이포그래피의 실제 웹 배너처럼 재설계했습니다.

| 파일 | 광고 테마 | 디자인 콘셉트 |
|------|-----------|---------------|
| ad-invest.svg | 글로벌 투자 | 그린/골드, 상승 캔들스틱 차트 (스카이스크래퍼 300×400) |
| ad-travel.svg | 해외여행·항공 | 하늘 그라데이션, 항공기·구름·태양 |
| ad-econ.svg | 국제 경제 리포트 | 슬레이트/앰버, 리포트 문서·바차트 |
| ad-cyber.svg | 기업용 사이버보안 | 네이비/시안, 방패·자물쇠·네트워크 노드 |
| ad-finance.svg | 프리미엄 금융 | 퍼플/차콜, 신용카드 아트 |
| ad-geo.svg | 국제 정세 분석 | 네이비, 지구본·조준선 지정학 모티프 |
| ad-banner.svg | 가로형 배너 | 760×120 리더보드, 브랜드 그라데이션 + CTA |
| ad-bccard.svg | BC CARD 테마 **모의** 광고 | 레드 카드 아트. "MOCK / 보안 검증용 모의 광고" 표기, 외부 링크 비활성 |

> BC카드 패널은 `ad-bccard.svg` 카드 아트 + 모의 고지문(`.bc-disclaimer`) + 비활성 링크(`href="#"`, `main.js`가 클릭 차단)로 구성되어
> 실제 카드사 광고가 아니며 외부 사이트로 연결되지 않습니다.

### 수정한 파일
- **HTML(16)**: `index.html`, `category/*.html`(5), `news/article-01~10.html`(10) — 뉴스 이미지 참조 `.svg → .jpg`, 기사 상세 `figcaption`/`alt`에 자료사진 크레딧 추가, BC 패널에 카드 아트 이미지 삽입.
- **CSS(1)**: `assets/css/style.css` — `.bc-cardart` 규칙 추가.
- **이미지**: `assets/images/news/news-01~10.jpg`(신규, 실제 보도사진), `assets/images/ads/*.svg`(8개 재설계). 기존 `news-*.svg` placeholder 10개 삭제.
- **검증 결과(이미지 업데이트 시점)**: 외부 http(s) 리소스 로드 0건, `<iframe>` 0건, 참조 이미지 파일 100% 존재.

> **이후 변경(검증 데이터 구조 개편)**: `poc:threat-*` 메타·`section.poc-meta`·`data-threat-url`·
> 기사별 `example.*`/RFC 예약 IP 데이터는 **전부 제거**되었고, 검증 대상은 단일 URL
> `https://as.mrlinleo.com/r/uurz73`(각 기사 `<body>` 직후 `hidden` 참조 요소, 첫 1 KB 이내)로
> 일원화되었습니다. 상세는 §3-4 참조.

---

## 8. 안전·윤리 고지

- 모든 기사·인물·발언·수치·사건은 **가상(PoC)**이며 참고 자료의 사실을 그대로 복제하지 않았습니다.
- 모든 광고는 모의(mock)이며, BC카드 패널은 실제 카드사와 무관한 **보안 검증용 모의 광고**입니다.
- 검증 대상 URL은 **비실행(inert) 텍스트 데이터**로만 포함되며, 페이지는 이 주소로 자동 요청·리다이렉트·
  prefetch·iframe 로딩·스크립트 실행을 하지 않습니다. 활성 하이퍼링크가 아니므로 클릭해도 외부 이동이 없습니다.
- 본 사이트는 **방어적 보안 검증(Zero-Trust PoC)** 목적에 한해, **승인된 접근 제한 환경**에서만
  사용되어야 합니다. 실제 URL 평판 질의(Criminal IP 등)는 통제된 환경에서 별도로 수행하십시오.
