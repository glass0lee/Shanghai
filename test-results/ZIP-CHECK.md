# 배포 ZIP 검사

- 대상: shanghai-trip-v2.9.1.zip (26970069바이트)
- 방법: Python zipfile로 빈 폴더에 풀어 검사

| 항목 | 기대값 | 관찰값 | 결과 |
|---|---|---|---|
| 파일명 | 모두 ASCII(환경에 따라 깨지지 않음) | 비ASCII 0개 / 전체 419개 | 통과 |
| 설치 안내 | shanghai-trip/INSTALL-KO.md 존재 | True | 통과 |
| 문서 안의 링크 | 가리키는 파일이 모두 있음 | 끊긴 링크 0개 | 통과 |
| 필수 오프라인 목록 | 문서·tools·test-results가 섞이지 않음 | 153개, 섞인 파일 0개 | 통과 |
| 목록의 해시 | ZIP 안의 파일과 모두 일치 | 불일치 0개 (버전 v2-15fbc86479) | 통과 |
| 실행 결과 파일 | test-results/run-*/RESULTS.md 포함(화면 캡처는 별도 ZIP일 수 있음) | True, 캡처 229개 | 통과 |
