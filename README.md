# Yopick Notice Console

> Next.js 16 프런트엔드와 ASP.NET Core 8 + MySQL API로 구성된 공지 관리 전용 풀스택 콘솔입니다.

## 개요

Yopick Notice Console은 공지의 생성 → 검색/필터 → 고정(핀) → 수정 → 삭제(비활성화)까지 **전체 라이프사이클**을 한 곳에서 처리합니다.
프런트엔드는 Next.js App Router와 **React Server Actions**를 사용해 타입이 명확한 서비스 계층을 거쳐 백엔드와 통신합니다.
백엔드는 ASP.NET Core Minimal Hosting으로 REST API를 제공하며, **Dapper 기반 DAO/서비스**가 MariaDB을 액세스합니다.
`Yopick.Tests`의 단위 테스트로 DAO/서비스의 회귀를 방지합니다.

## 기술 스택

| 영역    | 구성                                                                                       |
| ------- | ----------------------------------------------------------------------------------------- |
| Web     | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, date-fns, react-datepicker |
| API     | ASP.NET Core 8 (Minimal Hosting), Swagger, Microsoft.Extensions.Logging                   |
| Data    | MySqlConnector, Dapper, MariaDB 11 (`notices` 테이블)                                         |
| Tooling | ESLint 9, npm scripts, .NET CLI, xUnit 기반 테스트(`Yopick.Tests`)                         |

## 주요 기능

* **일관된 목록 뷰**: `src/view-models/notice`를 공유하여 페이지네이션/검색/기간 필터가 동일한 규칙으로 동작합니다.
* **Server Action 기반 CRUD**: 생성/수정/삭제를 Server Action 단일 진입점으로 관리하고, 낙관적 UI를 지원합니다.
* **표준화된 HTTP 계층**: `/src/services/httpClient.ts`로 JSON 계약과 오류 처리를 통합합니다.
* **REST API**: `NoticesController`에서 CRUD 엔드포인트와 로깅을 제공합니다.
* **Dapper DAO**: soft-delete, pin level 정렬, 조건 검색을 처리합니다.
* **테스트**: `Yopick.Tests`에서 DAO/서비스 단위 테스트를 제공합니다.

## 디렉터리 구조

```
.
├─Yopick-web/                 # Next.js 클라이언트
│ ├─src/app/                  # App Router 라우트(create/update/delete/detail)
│ ├─src/components/notice     # 폼/목록/필터/페이지네이션 UI
│ ├─src/components/ui         # 공용 UI (Back, FilterBar, Delete 등)
│ ├─src/features/notice       # 서버 액션을 호출하는 유스케이스 계층
│ ├─src/services              # HTTP 클라이언트 + noticeService
│ └─src/view-models           # 페이지/컴포넌트가 공유하는 뷰모델
├─Yopick.Core/                # 도메인 엔터티, 서비스, DAO
│ ├─Dao/Implementations       # Dapper 기반 NoticeDao 및 MySQL 팩토리
│ ├─Entities                  # Notice/Paging 모델
│ └─Services                  # INoticeService 및 구현체
├─Yopick.Svr/                 # ASP.NET Core REST API 호스트
└─Yopick.Tests/               # DAO/서비스 테스트 (dotnet test)
```

## 시작하기

### 사전 준비물

* Node.js 20 이상 (Next.js 16 최소 18.17, 권장 20 LTS)
* npm 10 이상 (또는 pnpm/yarn)
* .NET SDK 8.0
* MariaDB 11.x (`yopick_test` 기본)

### 1) 데이터베이스 준비

1. MySQL을 실행하고 대상 스키마에 접근 가능한 계정을 준비합니다.
   현재 연결 문자열은 개발 편의상 `Yopick.Core/Dao/Infrastructure/MySqlConnectionFactory.cs`에 하드코딩되어 있습니다.
   **운영 전에는 반드시 구성/시크릿으로 이전**해 주십시오.

   * 예: `Server=localhost;Port=3306;Database=yopick_test;Uid=notice;PWD=noticepw;SslMode=None;`
2. 아래 예시로 `notices` 테이블을 생성합니다(필요 시 타입 조정).

   ```sql
   CREATE TABLE notices (
     id INT AUTO_INCREMENT PRIMARY KEY,
     title VARCHAR(200) NOT NULL,
     author VARCHAR(100) NOT NULL,
     content TEXT,
     pin_level TINYINT DEFAULT 0,
     is_posted TINYINT(1) DEFAULT 1,
     posted_at DATETIME NULL,
     created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
     updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
     view_count INT DEFAULT 0,
     is_modified TINYINT(1) DEFAULT 0
   );

   -- 조회 성능 향상을 위한 권장 인덱스
   CREATE INDEX ix_notices_posted_at ON notices (is_posted, pin_level, posted_at DESC);
   CREATE INDEX ix_notices_title ON notices (title);
   ```

   > 참고: soft-delete는 `is_posted=0`으로 처리합니다. 실제 삭제가 필요하면 별도 아카이빙 전략을 권장드립니다.

### 2) API 실행

```bash
cd Yopick.Svr
dotnet restore
dotnet run
```

* 기본 주소: `http://localhost:5130`
* Swagger UI: `http://localhost:5130/swagger`
* 포트 변경: `Properties/launchSettings.json`
* **연결 문자열 변경**: ASP.NET 구성 시스템(환경 변수, `appsettings.*.json`, User Secrets 등)으로 주입해 주십시오.

### 3) 웹 클라이언트 실행

1. `Yopick-web/.env.local` 생성:

   ```env
   NEXT_PUBLIC_API_BASE_URL=http://localhost:5130
   ```
2. 의존성 설치 및 개발 서버 실행:

   ```bash
   cd Yopick-web
   npm install
   npm run dev
   ```
3. 브라우저에서 `http://localhost:3000` 접속 후 콘솔 UI를 확인하실 수 있습니다.
   폼 제출은 `noticeService`가 API를 호출하므로 **API URL은 한 곳에서만 관리**됩니다.

## 스크립트 / 명령어

| 위치             | Command         | 용도                  |
| -------------- | --------------- | ------------------- |
| `Yopick-web`   | `npm run dev`   | Next.js 개발 서버       |
| `Yopick-web`   | `npm run build` | 프로덕션 빌드             |
| `Yopick-web`   | `npm run start` | 빌드 산출물 실행           |
| `Yopick-web`   | `npm run lint`  | ESLint 검사           |
| `Yopick.Svr`   | `dotnet run`    | ASP.NET Core API 실행 |
| `Yopick.Tests` | `dotnet test`   | DAO/서비스 테스트 실행      |

## API 요약

| Method | Endpoint                                                                  | 설명                         |
| ------ | ------------------------------------------------------------------------- | -------------------------- |
| GET    | `/api/Notices`                                                            | 게시된 공지 전체 최신순 조회           |
| GET    | `/api/Notices/{id}`                                                       | 단일 공지 조회(미게시/없음 → 404)     |
| GET    | `/api/Notices/page?no=&size=&searchType=&searchText=&startDate=&endDate=` | 페이지네이션 + 검색/기간 필터          |
| POST   | `/api/Notices`                                                            | 공지 생성(생성된 ID 반환)           |
| PUT    | `/api/Notices/{id}`                                                       | 제목/내용/핀/게시 상태 업데이트         |
| DELETE | `/api/Notices/{id}`                                                       | soft delete(`is_posted=0`) |

### 페이지 엔드포인트 파라미터

* `no`: 페이지 번호(0 기반 또는 1 기반은 구현에 맞게 일관 유지)
* `size`: 페이지 크기
* `searchType`: `title` | `author` | `content` 등
* `searchText`: 검색어
* `startDate`, `endDate`: 게시일 범위(예: `YYYY-MM-DD`)

### 예시 응답(요약)

```json
{
  "items": [
    {
      "id": 101,
      "title": "점검 공지",
      "author": "관리자",
      "pin_level": 1,
      "is_posted": 1,
      "posted_at": "2025-11-01T09:00:00",
      "view_count": 12,
      "is_modified": 0
    }
  ],
  "page": 1,
  "size": 20,
  "total": 134
}
```

## 테스트 & 품질

* `dotnet test` : `Yopick.Tests`의 DAO/서비스 테스트 수행

  * 필터링, 페이지네이션, soft delete, 서비스 로깅 항목 검증
* `npm run lint` : Next.js/TypeScript ESLint 규칙 검증
* UI 로직 확장 시 **React 컴포넌트 통합 테스트** 또는 **Playwright E2E** 추가를 권장드립니다.
  Server Action 흐름 및 권한/검증 로직을 실제 사용자 플로우로 보강할 수 있습니다.

## 설계 메모

* `NoticeCreateForm`, `NoticeUpdateForm`, `NoticeDeleteButton` 등 폼은 `src/app/**/_action.ts`의 Server Action을 호출해 **검증/권한 로직을 중앙집중화**합니다.
* `src/view-models/notice`는 리스트/필터/페이지네이션 데이터를 묶어 **UI 단의 데이터 가공을 최소화**합니다.
* `MySqlConnectionFactory`는 현재 개발 편의상 하드코딩된 연결 문자열을 반환합니다.
  운영 전에는 `IConfiguration`, Secret Manager, 환경 변수 등으로 **반드시 대체**해 주십시오.
* `Yopick.Tests/TestHelper.cs`는 테스트 데이터 시드를 담당하므로 DAO/서비스 테스트 추가 시 재사용하시면 됩니다.

## DB 스키마

-- =========================================================
-- YOPICK Notice 서비스: 전체 스키마 (MariaDB 11.x 기준)
-- =========================================================

/* (선택) 깨끗한 재생성을 원하실 때만 실행하세요. */
SET FOREIGN_KEY_CHECKS = 0;
DROP TRIGGER IF EXISTS yopick.trg_notices_mark_modified;
DROP TABLE   IF EXISTS yopick.notice_tag_maps;
DROP TABLE   IF EXISTS yopick.notice_images;
DROP TABLE   IF EXISTS yopick.notice_tags;
DROP TABLE   IF EXISTS yopick.notices;
SET FOREIGN_KEY_CHECKS = 1;

-- 0) 스키마
CREATE DATABASE IF NOT EXISTS yopick
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_general_ci;

USE yopick;

-- 1) 공지 본문
CREATE TABLE IF NOT EXISTS notices (
  id           INT UNSIGNED       NOT NULL AUTO_INCREMENT COMMENT 'PK',
  title        VARCHAR(2000)      NOT NULL                COMMENT '공지 제목',
  author       VARCHAR(120)       NOT NULL                COMMENT '작성자 표시명',
  content      TEXT               NULL                    COMMENT '공지 본문',
  pin_level    TINYINT UNSIGNED   NOT NULL DEFAULT 0      COMMENT '상단고정 레벨(0~3)',
  is_posted    TINYINT(1)         NOT NULL DEFAULT 0      COMMENT '발행 여부(0:초안,1:발행)',
  posted_at    DATETIME(6)        NULL                    COMMENT '발행 시각',
  created_at   DATETIME(6)        NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT '생성 시각',
  updated_at   DATETIME(6)        NOT NULL DEFAULT CURRENT_TIMESTAMP(6)
                                                     ON UPDATE CURRENT_TIMESTAMP(6) COMMENT '수정 시각',
  is_modified  TINYINT(1)         NOT NULL DEFAULT 0      COMMENT '수정 여부(0:미수정,1:수정됨)',
  view_count   INT UNSIGNED       NOT NULL DEFAULT 0      COMMENT '조회수',
  PRIMARY KEY (id),

  -- 목록 조회 최적화: WHERE is_posted=1 ORDER BY pin_level DESC, posted_at DESC, id DESC
  -- MariaDB는 DESC 인덱스를 무시하더라도 역주행 스캔이 가능하므로 일반 인덱스로 구성합니다.
  KEY idx_notice_list (is_posted, pin_level, posted_at, id),

  -- 데이터 유효성(서버/DB 모두에서 보강 권장)
  CHECK (pin_level BETWEEN 0 AND 3),
  CHECK (is_posted IN (0,1)),
  CHECK (is_modified IN (0,1))
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_general_ci
  ROW_FORMAT=DYNAMIC
  COMMENT='공지 본문';

-- 2) 공지 이미지 (여러 장)
CREATE TABLE IF NOT EXISTS notice_images (
  id          INT UNSIGNED   NOT NULL AUTO_INCREMENT COMMENT 'PK',
  notice_id   INT UNSIGNED   NOT NULL                COMMENT 'FK → notices.id',
  file_key    VARCHAR(500)   NOT NULL                COMMENT '스토리지 키/상대경로',
  mime        VARCHAR(100)   NOT NULL                COMMENT 'MIME 타입(image/*)',
  file_name   VARCHAR(500)   NOT NULL                COMMENT '원본/표시 파일명',
  alt_text    VARCHAR(255)   NULL                    COMMENT '대체 텍스트',
  sort_order  INT            NOT NULL DEFAULT 0      COMMENT '표시 순서(작을수록 먼저)',
  created_at  DATETIME(6)    NOT NULL DEFAULT CURRENT_TIMESTAMP(6) COMMENT '업로드 시각',
  PRIMARY KEY (id),
  UNIQUE KEY uq_notice_file (notice_id, file_key) COMMENT '공지 내 파일키 중복 방지',
  KEY idx_imgs_list (notice_id, sort_order, id) COMMENT '갤러리 조회',
  CONSTRAINT fk_notice_images_notice
    FOREIGN KEY (notice_id) REFERENCES notices (id)
    ON UPDATE RESTRICT ON DELETE RESTRICT
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_general_ci
  ROW_FORMAT=DYNAMIC
  COMMENT='공지 이미지 메타';

-- 3) 태그 사전
CREATE TABLE IF NOT EXISTS notice_tags (
  id    INT UNSIGNED  NOT NULL AUTO_INCREMENT COMMENT 'PK',
  name  VARCHAR(64)   NOT NULL                COMMENT '태그 이름',
  PRIMARY KEY (id),
  UNIQUE KEY uq_notice_tags_name (name) COMMENT '태그 이름 유일'
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_general_ci
  ROW_FORMAT=DYNAMIC
  COMMENT='태그 사전';

-- 4) 공지-태그 매핑 (N:N)
CREATE TABLE IF NOT EXISTS notice_tag_maps (
  notice_id INT UNSIGNED NOT NULL COMMENT 'FK → notices.id',
  tag_id    INT UNSIGNED NOT NULL COMMENT 'FK → notice_tags.id',
  PRIMARY KEY (notice_id, tag_id),
  KEY idx_map_tag (tag_id) COMMENT '태그→공지 역방향 조회',
  CONSTRAINT fk_tagmaps_notice
    FOREIGN KEY (notice_id) REFERENCES notices (id)
    ON UPDATE RESTRICT ON DELETE RESTRICT,
  CONSTRAINT fk_tagmaps_tag
    FOREIGN KEY (tag_id) REFERENCES notice_tags (id)
    ON UPDATE RESTRICT ON DELETE RESTRICT
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_general_ci
  ROW_FORMAT=DYNAMIC
  COMMENT='공지-태그 매핑';

-- 5) 수정 플래그 마킹 트리거
DELIMITER $$
CREATE TRIGGER trg_notices_mark_modified
BEFORE UPDATE ON notices
FOR EACH ROW
BEGIN
  IF  (NEW.title          <>  OLD.title)
   OR (NEW.author         <>  OLD.author)
   OR (NOT (NEW.content   <=> OLD.content))   -- NULL-safe 비교
   OR (NEW.pin_level      <>  OLD.pin_level)
   OR (NEW.is_posted      <>  OLD.is_posted)
   OR (NOT (NEW.posted_at <=> OLD.posted_at)) -- NULL-safe 비교
  THEN
    SET NEW.is_modified = 1;
  END IF;
END$$
DELIMITER ;

-- (선택) 점검용
-- SHOW INDEX FROM notices;
