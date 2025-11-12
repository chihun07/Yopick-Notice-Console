## MVVM 구조 가이드라인

이 프로젝트는 Next.js App Router와 경량화된 MVVM 계층 구조를 사용합니다. 목표는 라우팅 관련 사항을 `src/app` 내부에 유지하면서, 도메인 로직은 공유된 `models`, `services`, 그리고 `view-models` 폴더에 위치시키는 것입니다.
프런트(Yopick-web): App Router·Server Action 기반 공지 UI
```
src/
  app/
    page.tsx                # 공지사항 목록 라우트 (View 진입점)
    [noticeId]/page.tsx     # 공지사항 상세 라우트 (View 진입점)
    globals.css
    layout.tsx
  components/
    notice/
      NoticeListView.tsx
      NoticeDetailView.tsx
  models/
    notice.ts
  services/
    noticeService.ts
  view-models/
    notice/
      noticeListViewModel.ts
      noticeDetailViewModel.ts
```

### 계층별 책임
- `app/*`: Next.js 서버 컴포넌트. ViewModel을 호출하여 데이터 가져오기를 조율하고, View 컴포넌트를 렌더링합니다. 이 파일들은 간단하게 유지합니다.
- `components/*`: View 계층. 컴포넌트는 ViewModel의 출력을 props로 받아 렌더링만 담당합니다. 직접적인 데이터 가져오기나 비즈니스 로직은 여기서 피합니다.
- `models/*`: 도메인 모델과 타입 정의. 이러한 타입들은 서비스와 ViewModel 전반에 걸쳐 구조를 강제하는 데 사용됩니다.
- `services/*`: 데이터 접근과 부수 효과(API 호출, 스토리지 등). 외부 DTO를 도메인 모델로 변환합니다.
- `view-models/*`: 서비스와 모델을 조합하여 View가 필요로 하는 상태를 생성합니다. 서버 컴포넌트를 위한 비동기 함수와 클라이언트 컴포넌트를 위한 React 훅을 노출합니다.

### 데이터 흐름 요약
1. 라우트 핸들러(예: `app/page.tsx`)가 요청 컨텍스트를 받습니다.
2. 라우트는 ViewModel 메서드(`getNoticeListViewModel`, `getNoticeDetailViewModel`)를 호출하고 매개변수(예: `noticeId`)를 전달합니다.
3. ViewModel은 서비스를 호출하고, 서비스 응답을 도메인 모델로 변환하며, UI를 위한 데이터 구조를 만듭니다.
4. 라우트는 View 컴포넌트(`NoticeListView`, `NoticeDetailView`)를 렌더링하며, ViewModel 출력을 props로 전달합니다.

### 새로운 기능 추가하기
1. `src/models` 아래에 도메인 모델을 생성하거나 확장합니다.
2. `src/services`에 도메인 모델을 반환하는 서비스 함수를 구현합니다.
3. `src/view-models/<feature>` 아래에 서비스를 결합하고 View 상태를 제공하는 ViewModel을 추가합니다.
4. `src/components/<feature>`에 ViewModel 출력을 사용하는 View 컴포넌트를 구축합니다.
5. ViewModel을 `src/app`의 적절한 라우트 컴포넌트에 연결합니다.

이 구조는 MVVM 경계를 명확하게 유지하면서도 표준 Next.js 프로젝트 레이아웃에 가깝게 유지합니다. 애플리케이션이 성장함에 따라 동일한 책임 분리를 따르면서 기능별로 폴더를 조정하세요.

### 필터 추가 시 적용 방법
- View 모델(`src/view-models/notice/noticeListViewModel.ts`)의 `NoticePageFilters`에 새 필드(예: `category` 또는 `pinLevel`)를 추가합니다.
- `buildNoticePageQuery`에서 해당 필드가 값이 있을 때만 `URLSearchParams`에 추가하도록 처리합니다. 기본값이거나 비어있을 경우에는 쿼리에 포함하지 않아 URL을 깔끔하게 유지합니다.
- Service (`src/services/notice/noticeService.ts`)에서 API 호출 시 필터를 전달하도록 쿼리 문자열을 업데이트하고, API 응답에서 해당 필드가 내려오면 `meta`에 반영합니다.
- View (`src/components/notice/NoticeListView.tsx`)에서 필터 UI 컴포넌트를 추가하고, 폼 제출 시 선택된 값만 URL에 반영되도록 `buildPageHref` 혹은 별도의 링크/폼 처리 로직을 업데이트합니다.
- 서버 컨트롤러와 DAO 쪽에서도 새 필터 값을 받아 SQL 조건에 추가할 수 있도록 `PagingSearch` 및 SQL 구문을 확장합니다.
