# 작업표준 위험성평가 작성 도구

기존 서류(과거 위험성평가서, 작업표준서, 안전수칙 등)를 업로드해 비교하면서,
Step 1~4 절차에 따라 새 작업표준 위험성평가 자료를 작성하고 PPT·Word·Excel로 내보내는 로컬 웹앱입니다.

- 좌측 패널: 기존 서류 업로드 → 목차/추정방식/유해위험요인 도출수준 자동 분석
- 우측 패널: 5단계 마법사
  1. 현행 문서 수집 및 구조 분석
  2. 갭 분석 및 마스터 폼 확정
  3. 작업표준서(SOP) ↔ 위험성평가(RA) 매핑
  4. 신규 작성 및 위험성 감소대책 수립 (3단계 빈도×강도법)
  5. PPT / Word / Excel 파일로 저장

## 실행 방법

최초 1회:

```
npm run install:all
```

실행 (서버 + 클라이언트 동시 구동):

```
npm run dev
```

브라우저에서 http://localhost:5173 접속. (백엔드 API는 http://localhost:4000, Vite가 `/api`를 자동 프록시합니다.)

## 배포 시 비밀번호 보호

`NODE_ENV=production`으로 실행될 때만(즉 실제 배포 환경에서만) 전체 사이트가 HTTP 기본 인증(Basic Auth)으로 보호됩니다.
로컬 개발(`npm run dev`)에서는 편의를 위해 인증이 걸리지 않습니다.

- 기본값은 `admin` / `change-me-1234` 이며, 배포 시 **반드시 변경**해야 합니다.
- Render Blueprint로 배포하면 `APP_USERNAME`, `APP_PASSWORD` 값을 입력하라는 화면이 뜹니다 (`render.yaml`에 `sync: false`로 지정되어 있어 저장소에는 비밀번호가 커밋되지 않습니다).
- 로컬에서 프로덕션 모드를 테스트하려면 `server/.env.example`을 `server/.env`로 복사한 뒤 값을 채우고:
  ```
  cd server && NODE_ENV=production npm start
  ```
- 비밀번호를 모르는 사람은 링크에 접속해도 브라우저 로그인 창만 보이고 내용에 접근할 수 없습니다.

## 구조

- `server/` — Express API. 문서 업로드·파싱(pdf-parse/mammoth/xlsx), 갭 분석, PPT/Word/Excel 생성(pptxgenjs/docx/exceljs), 배포 시 Basic Auth
- `client/` — React(Vite) 대시보드 UI

## 참고

- 유해·위험요인 자동 인식은 키워드 기반 휴리스틱입니다. 실제 법정 서류 제출 전에는 반드시 담당자 검토가 필요합니다.
- 위험성 산정은 표준 3단계(빈도 1~3 × 강도 1~3 = 위험성 1~9, 상/중/하 등급) 방식입니다.
