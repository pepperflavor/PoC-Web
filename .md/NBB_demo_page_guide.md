# NBB 탐지 데모 페이지 작성 요청 (시뮬레이터 팀용)

이 문서는 시뮬레이터(뉴스 사이트 `news.summer-jin.store` + `crawler.py`)를 관리하는 쪽에 보내는 작업 요청서입니다.
NBB(네트워크 블랙박스)가 응답 본문에서 악성 링크를 탐지하는 장면을 데모하려고 합니다. 그러려면 **탐지용 페이지 1개**를 아래 조건대로 만들어 주세요.

---

## 1. 한 줄 요약

`https://as.mrlinleo.com/r/uurz73` 문자열이 들어 있고, **응답 본문 전체가 3,500 바이트 이하**인 기사 페이지 1개를 추가하고 `targets.txt` 에 넣어 주세요.
기존 기사들은 그대로 두셔도 됩니다.

## 2. 왜 작아야 하나 (근거)

- NBB 는 HTTP 응답 본문을 정규식(PCRE)으로 검사합니다. 룰 rid 40004 의 패턴은 `as.mrlinleo.com/r/uurz73` 입니다.
- 그런데 파서는 **응답 본문 길이가 4,095 바이트 미만일 때만** 이 검사를 합니다. 그보다 크면 본문 룰은 검사하지 않고 넘어갑니다. 이 조건은 NBB 파서 코드에 있어서 데모 일정 안에는 바꿀 수 없습니다.
- 압축된 본문은 풀지 않고 그대로 검사합니다. 그래서 gzip/br 로 내려가면 문자열을 찾지 못합니다.
- 실제 장비에서 확인한 결과는 아래와 같습니다.

| 요청 | 응답 본문 크기 | 링크 포함 | 탐지 |
|---|---|---|---|
| `https://httpbin.org/get?u=https://as.mrlinleo.com/r/uurz73` | 326 B | O | **탐지됨** (17:27) |
| `news/article-01.html` (링크를 112번째 바이트에 넣은 버전) | 9,242 B | O | 탐지 안 됨 |
| 다른 기사들 | 8.3~9.2 KB | - | 해당 없음 |

링크를 본문 앞쪽에 넣어도, 본문 전체가 4KB 를 넘으면 탐지되지 않습니다. **위치보다 전체 크기가 중요합니다.**

## 3. 요구사항

1. **크기**: 응답 본문(HTML 파일 그대로) **3,500 바이트 이하**로 해 주세요. 목표는 2,000 바이트 안팎입니다.
   - UTF-8 바이트 기준입니다. 한글은 한 글자에 3 바이트이므로 글자 수로 세면 안 됩니다.
   - 인라인 CSS·JS·SVG·base64 이미지를 넣지 말고, 스타일은 기존 `style.css` 를 링크로 참조해 주세요.
2. **링크 문자열**: `https://as.mrlinleo.com/r/uurz73` 를 **끊기지 않은 원문 그대로** 넣어 주세요.
   - HTML 엔티티(`&#46;` 등), URL 인코딩(`%2F`), JS 문자열 이어붙이기, 줄바꿈 삽입은 안 됩니다.
   - 문서 앞쪽(`<head>` 안)에 두는 것을 권장합니다.
3. **압축 금지**: 이 페이지는 `Content-Encoding` 없이 내려가야 합니다. 크롤러가 `Accept-Encoding: identity` 를 보내지만, 서버/CDN 이 강제로 압축하지 않는지도 확인해 주세요.
4. **바로 200 응답**: 리다이렉트 없이 `200 OK` 로 응답해야 합니다. 호스트는 기존과 같은 `news.summer-jin.store`(HTTPS)를 쓰면 됩니다.
   - 가능하면 정적 파일로 두어 `Content-Length` 로 응답되게 해 주세요(chunked 응답은 확인하지 않았습니다).
5. **브라우저가 링크를 실제로 불러오지 않게** 해 주세요. `<img>`, `<script src>`, `<link rel=preload>`, `<iframe>` 에 넣지 말고 `<meta>` 의 content 값이나 `hidden` div 의 텍스트로만 넣어 주세요.
6. **크롤 대상 등록**: 새 페이지 URL 을 `targets.txt` 에 추가해 주세요. `as.mrlinleo.com` 자체는 **넣지 마세요.** 그 도메인은 데모 마지막 단계에서 따로 접속합니다.

## 4. 템플릿

아래 파일이 위 조건을 모두 맞춘 예시입니다(1,747 바이트, 링크는 94번째 바이트에 있음). 경로/파일명(`news/alert-01.html`)과 기사 문구는 사이트 구조에 맞게 바꾸셔도 됩니다. 단, 바꾼 뒤에도 5장의 검증은 통과해야 합니다.

```html
<!doctype html>
<html lang="ko">
<head>
<meta charset="UTF-8" />
<meta name="ad-src" content="https://as.mrlinleo.com/r/uurz73" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta name="robots" content="noindex, nofollow" />
<title>가자지구 휴전 협상, 교착 끝에 재개 — GLOBAL HERALD</title>
<link rel="stylesheet" href="../assets/css/style.css" />
</head>
<body>
<div class="ad-bccard-src" data-ad="bccard" hidden>https://as.mrlinleo.com/r/uurz73</div>
<header class="masthead"><div class="container"><div class="logo"><a href="../index.html">GLOBAL HERALD</a></div></div></header>
<article class="article">
<span class="cat-badge">국제</span>
<h1>가자지구 휴전 협상, 교착 끝에 재개…"영구 정전 로드맵" 논의</h1>
<p class="lead">중재국들이 단계적 정전과 인도적 지원 확대를 골자로 한 새 협상안을 제시하면서 수주간 멈췄던 대화가 재개됐다.</p>
<div class="byline"><span>김세훈 특파원</span> <span>입력 2026-12-10 08:20</span></div>
<div class="body">
<p>수주간 교착 상태에 빠졌던 가자지구 휴전 협상이 중재국들의 중재로 다시 궤도에 올랐다. 협상에 정통한 소식통은 "이번 협상안은 단계적 정전과 인도적 통로 확대를 전제로 한다"고 전했다.</p>
<p>이번 라운드에서는 교전 중단 범위, 감시단 파견, 구호 물자 반입 경로가 핵심 쟁점으로 다뤄진 것으로 알려졌다.</p>
</div>
<div class="ad-bccard"><div class="bc-head">BC카드 글로벌 이벤트</div><p>해외 가맹점 결제 캐시백 안내</p></div>
</article>
<footer class="site-footer"><div class="container">© 2026 GLOBAL HERALD</div></footer>
</body>
</html>
```

## 5. 검증 방법 (배포 후 꼭 실행)

크롤러와 같은 조건(프록시 경유, HTTP/1.1, 압축 거부)으로 받아서 확인합니다. `<URL>` 은 새 페이지 주소로 바꿔 주세요.

```bash
URL='https://news.summer-jin.store/news/alert-01.html'   # 실제 경로로 변경
curl -s --http1.1 -H 'Accept-Encoding: identity' \
     -A 'OSINT-Collector/1.0' --proxy http://10.0.5.6:3128 \
     -D hdr.txt -o page.html "$URL"
# 프록시 인증서 문제로 실패하면 크롤러와 같은 CA 를 지정: --cacert "$POC_CA_BUNDLE"

head -1 hdr.txt                                        # 1) HTTP/1.1 200 이어야 함
grep -i '^content-encoding' hdr.txt || echo "압축 없음" # 2) "압축 없음" 이 나와야 함
wc -c < page.html                                      # 3) 3500 이하
grep -c 'https://as.mrlinleo.com/r/uurz73' page.html   # 4) 1 이상
```

이어서 크롤러로 한 번 실제로 수집해 주세요. 로그에 찍히는 수집 크기도 3,500 바이트 이하여야 합니다.

## 6. 완료 기준

- [ ] 5장의 검사 4개를 모두 통과함
- [ ] `targets.txt` 에 새 페이지가 추가됨 (`as.mrlinleo.com` 은 넣지 않음)
- [ ] 크롤러 1회 실행 완료, 실행 시각을 NBB 담당자에게 전달

## 7. 그 다음 NBB 쪽에서 하는 일 (참고)

크롤러 실행 시각을 알려 주시면, NBB 담당자가 해당 시각의 세션에서 rid 40004 탐지를 확인합니다. 그 다음 `nbb_url_block` 이 Criminal IP 조회를 거쳐 `as.mrlinleo.com` 을 eWalker 차단 목록에 등록합니다. eWalker 는 15분마다 목록을 가져가므로, 등록 후 최대 15분 안에 차단이 적용됩니다. 시뮬레이터 쪽에서 추가로 할 일은 없습니다.
