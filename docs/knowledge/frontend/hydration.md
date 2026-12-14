---
id: frontend-hydration
title: "하이드레이션: 서버 HTML에 React를 연결하는 과정"
description: "React 하이드레이션은 서버 HTML에 컴포넌트와 이벤트를 연결하는 과정입니다. CSR, SSR, SSG와 hydrateRoot, mismatch를 구분합니다."
slug: /knowledge/frontend/hydration
sidebar_position: 2
status: active
tags: [React, Frontend, Hydration, SSR, SSG]
keywords:
  - "하이드레이션: 서버 HTML에 React를 연결하는 과정"
  - "하이드레이션"
  - "Hydration"
  - "React"
  - "hydrateRoot"
  - "createRoot"
  - "CSR"
  - "SSR"
  - "SSG"
  - "hydration mismatch"
  - "BrowserOnly"
  - "Docusaurus"
---

페이지의 글과 버튼이 먼저 보였는데 잠깐 동안 버튼이 반응하지 않는 경우가 있습니다.
서버나 빌드 과정에서 만든 HTML이 먼저 도착했고, 브라우저에서 React가 그 화면을 관리할 준비를 하는 중일 수 있습니다.
물론 반응 지연이 항상 하이드레이션 때문인 것은 아니므로 실제 원인은 실행 흐름을 확인해야 합니다.

**하이드레이션(Hydration)은 미리 만들어진 HTML을 바탕으로 브라우저의 React가 컴포넌트와 상태, 이벤트 처리를 연결해 화면 관리를 이어받는 과정**입니다.
새 데이터를 받아 화면에 채우는 모든 작업을 뜻하지는 않습니다.
서버가 만든 화면과 브라우저의 첫 렌더링 결과가 맞아야 한다는 조건이 핵심입니다.

이 글은 React를 기준으로 설명합니다.
예제는 동작을 이해하기 위한 조각이며, 실제 앱에서는 프레임워크가 서버 렌더링과 하이드레이션 진입점을 관리하는 경우가 많습니다.

## HTML 표시와 상호작용 준비는 다른 시점입니다

서버가 다음 HTML을 보냈다고 가정합니다.

```html
<div id="root"><button>좋아요 0</button></div>
```

브라우저는 HTML과 CSS만으로 버튼 모양을 표시할 수 있습니다.
하지만 이 문자열에는 React의 `onClick` 함수나 실행 중인 `useState`가 들어 있지 않습니다.
기본 링크 이동이나 폼 제출처럼 브라우저 자체가 제공하는 동작과 React의 이벤트 처리를 구분해야 합니다.

```mermaid
sequenceDiagram
    participant B as 브라우저
    participant S as 서버 또는 CDN
    participant R as 브라우저 React
    B->>S: 페이지 요청
    S-->>B: 미리 생성한 HTML
    Note over B: HTML과 CSS로 내용 표시
    B->>S: JavaScript 요청
    S-->>B: 앱 코드와 필요한 데이터
    B->>R: 컴포넌트 실행 및 하이드레이션 시작
    R->>B: 기존 DOM과 연결하고 이벤트 처리 준비
    Note over B,R: 이후 상태 변경을 React가 관리
```

위 그림은 순서를 단순화한 것입니다.
실제로 HTML과 스크립트 다운로드는 겹칠 수 있고, 스트리밍과 Suspense를 사용하는 프레임워크에서는 영역별 준비 시점도 달라질 수 있습니다.
하이드레이션을 모든 HTML을 지우고 처음부터 그리는 과정으로 이해하지 않습니다.
React는 기존 마크업을 재사용할 수 있도록 서버 결과와 클라이언트 결과가 일치할 것을 기대합니다.

## CSR, SSR, SSG와 어떤 관계인가요?

| 구분 | 초기 HTML을 준비하는 곳과 시점 | 브라우저의 첫 작업 |
|---|---|---|
| CSR | 앱의 주요 화면을 브라우저 JavaScript가 만듭니다. | React를 마운트해 DOM을 만듭니다. |
| SSR | 보통 요청을 처리하는 서버가 HTML을 만듭니다. | 미리 받은 HTML에 React를 연결합니다. |
| SSG | 빌드할 때 페이지 HTML을 생성하고 파일로 배포합니다. | 미리 받은 HTML에 React를 연결할 수 있습니다. |

SSR과 SSG는 HTML 생성 시점의 차이이고, 하이드레이션은 그 HTML을 받은 브라우저의 작업입니다.
따라서 SSG 사이트도 React 상호작용을 사용하면 하이드레이션을 수행할 수 있습니다.
반대로 HTML만 배포하고 JavaScript 상호작용이 없는 사이트라면 React 하이드레이션이 필수는 아닙니다.

일반적인 Vite React CSR 앱은 `createRoot`로 시작합니다.
React를 쓴다는 이유만으로 모든 앱이 하이드레이션을 수행하는 것은 아닙니다.
[createRoot 공식 문서](https://react.dev/reference/react-dom/client/createRoot)는 사전 렌더링된 React HTML과 클라이언트 전용 렌더링의 진입점을 구분합니다.

## createRoot와 hydrateRoot 비교하기

| API | 전제 | 역할 |
|---|---|---|
| `createRoot` | 해당 루트에 이어받을 서버 렌더링 결과가 없습니다. | 클라이언트에서 React 화면을 렌더링합니다. |
| `hydrateRoot` | 해당 루트에 같은 React 트리로 만든 HTML이 있습니다. | 기존 HTML을 바탕으로 React 관리를 연결합니다. |

다음은 서버와 브라우저가 함께 사용하는 컴포넌트 예제입니다.

```jsx title="LikeButton.jsx"
import {useState} from 'react';

export default function LikeButton({initialCount = 0}) {
  const [count, setCount] = useState(initialCount);

  return (
    <button onClick={() => setCount(value => value + 1)}>
      좋아요 {count}
    </button>
  );
}
```

서버에서는 같은 초기값으로 HTML 문자열을 만들 수 있습니다.
다음은 서버 렌더링 부분의 조각이며 HTTP 서버 구성과 번들 로딩은 생략했습니다.

```jsx title="서버 렌더링 부분"
import {renderToString} from 'react-dom/server';
import LikeButton from './LikeButton.jsx';

const html = renderToString(<LikeButton initialCount={0} />);
// 이 html을 응답 문서의 #root 안에 넣습니다.
```

브라우저는 해당 HTML이 있는 루트에 같은 컴포넌트와 초기값을 연결합니다.

```jsx title="브라우저 진입점"
import {hydrateRoot} from 'react-dom/client';
import LikeButton from './LikeButton.jsx';

const container = document.getElementById('root');

if (!container) {
  throw new Error('root 요소가 없습니다.');
}

hydrateRoot(container, <LikeButton initialCount={0} />);
```

HTML 문자열로 React 함수나 이벤트 핸들러를 전송한 것이 아닙니다.
브라우저에서 컴포넌트 코드를 실행해 같은 초기 화면을 만들고 상호작용을 연결합니다.
서버에서 사용한 데이터도 클라이언트가 동일하게 시작할 수 있도록 전달해야 합니다.

`renderToString`은 설명이 단순하지만 스트리밍과 데이터 대기를 지원하지 않습니다.
실제 서버 구현에서는 환경에 맞는 스트리밍 API나 프레임워크의 데이터 전달 방식을 검토합니다.
[서버 렌더링 API 공식 문서](https://react.dev/reference/react-dom/server/renderToString)

## hydration mismatch는 왜 발생하나요?

서버가 만든 HTML과 브라우저의 첫 렌더링 결과가 다르면 hydration mismatch가 발생할 수 있습니다.
서버와 클라이언트가 같은 컴포넌트 파일을 사용하더라도 실행 시각, 데이터, 환경이 다르면 출력은 달라집니다.

| 원인 | 흔한 코드나 상황 | 대응 방향 |
|---|---|---|
| 실행 시점마다 값이 바뀜 | 렌더 중 `Date.now()`, `Math.random()` 사용 | 같은 초기값을 전달하거나 마운트 후 갱신합니다. |
| 사용자 환경이 다름 | 기본 시간대와 로케일에 의존한 날짜 표시 | 초기 표시 기준을 명시하고 필요하면 이후 현지화합니다. |
| 브라우저 저장소에 의존 | 첫 렌더에서 `localStorage`로 다른 UI 선택 | 공통 초기 화면을 먼저 렌더하고 이후 저장값을 읽습니다. |
| 서버와 클라이언트의 데이터가 다름 | 목록이나 로그인 상태의 초기값 불일치 | 서버 데이터 스냅샷과 클라이언트 초기 상태를 맞춥니다. |
| HTML 구조가 잘못됨 | `p` 안에 `div`를 넣는 등 잘못된 중첩 | 브라우저가 보정하기 전의 HTML 구조부터 수정합니다. |
| React 시작 전에 DOM이 바뀜 | 확장 프로그램이나 외부 스크립트의 변경 | 변경 주체와 재현 환경을 분리해서 확인합니다. |

mismatch가 나면 React가 문제가 있는 경계나 루트를 클라이언트 렌더링으로 다시 생성할 수 있습니다.
복구됐다는 이유로 무시하면 재렌더링 비용이나 화면 변화가 남을 수 있고, 속성 차이가 모두 자동으로 수정된다고 보장할 수도 없습니다.
오류를 감추기보다 첫 출력이 왜 다른지 확인해야 합니다.
[hydrateRoot 공식 문서](https://react.dev/reference/react-dom/client/hydrateRoot)

### window 검사만으로는 충분하지 않습니다

다음 코드는 서버에서 `window`를 직접 읽는 오류는 피하지만, 서버와 클라이언트의 첫 결과는 다릅니다.

```jsx
// 첫 출력이 서로 달라질 수 있는 예제입니다.
export default function EnvironmentLabel() {
  return (
    <span>
      {typeof window === 'undefined' ? '서버' : '브라우저'}
    </span>
  );
}
```

이 문제는 변수가 존재하는지만 검사해서 해결되지 않습니다.
서버와 브라우저의 첫 렌더링이 같은 마크업을 내보내는지까지 봐야 합니다.

## 브라우저 전용 값은 같은 초기 화면 뒤에 반영하기

사용자 설정을 `localStorage`에서 읽어야 한다면 먼저 공통 초기값으로 렌더링하고, 마운트 후 값을 반영할 수 있습니다.

```jsx
import {useEffect, useState} from 'react';

export default function SavedViewMode() {
  const [mode, setMode] = useState('table');

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem('view-mode');
      if (saved === 'table' || saved === 'card') {
        setMode(saved);
      }
    } catch {
      // 저장소를 사용할 수 없으면 기본값을 유지합니다.
    }
  }, []);

  return <span>보기 방식: {mode}</span>;
}
```

서버와 브라우저의 첫 렌더링은 모두 `table`입니다.
Effect가 실행된 뒤 저장값이 있으면 화면을 갱신합니다.
Effect는 서버 렌더링에서 실행되지 않으므로 이 안에서 브라우저 API에 접근할 수 있습니다.
[useEffect의 서버와 클라이언트 표시 설명](https://react.dev/reference/react/useEffect#displaying-different-content-on-the-server-and-the-client)

대신 기본값이 잠깐 보이고 저장값으로 바뀔 수 있습니다.
사용자별 값이 화면의 핵심이라면 무조건 Effect로 미루기보다 서버가 초기값을 알 수 있게 할지, 고정 크기의 자리 표시자를 둘지 제품 요구에 맞춰 선택합니다.
화면 전체를 마운트 후에만 보여 주면 mismatch를 피할 수 있어도 초기 HTML을 제공하는 이점은 줄어듭니다.

## Docusaurus에서는 빌드와 첫 진입을 함께 봅니다

Docusaurus는 빌드할 때 페이지 HTML을 생성하고 브라우저에서 React를 연결합니다.
운영 서버에 Node.js 런타임이 없어도 브라우저에서는 하이드레이션이 일어납니다.
따라서 MDX에 넣은 React 컴포넌트도 서버 렌더링 환경을 고려해야 합니다.

빌드 환경에는 `window`, `document`, `localStorage` 같은 브라우저 전역이 없습니다.
모듈 최상위에서 `window`를 읽으면 컴포넌트가 렌더링되기도 전에 실패할 수 있습니다.
단순히 브라우저 전용 컴포넌트를 감쌌더라도, 해당 라이브러리를 파일 최상위에서 import하며 접근한다면 평가 시점부터 살펴봐야 합니다.

브라우저에서만 가능한 작은 영역은 Docusaurus의 `BrowserOnly`로 분리할 수 있습니다.

```jsx
import BrowserOnly from '@docusaurus/BrowserOnly';

export default function BrowserWidth() {
  return (
    <BrowserOnly fallback={<span>화면 너비 확인 중</span>}>
      {() => <span>화면 너비: {window.innerWidth}px</span>}
    </BrowserOnly>
  );
}
```

브라우저 전용 부분을 함수 안에서 평가하는 것이 중요합니다.
이 예제는 표시 시점의 너비를 읽을 뿐, 창 크기 변경을 자동 구독하지는 않습니다.
반응형 레이아웃이 목적이라면 CSS로 해결할 수 있는지도 먼저 봅니다.
Docusaurus의 환경 차이와 `BrowserOnly` 사용법은 [공식 SSG 설명](https://docusaurus.io/docs/advanced/ssg)에 나와 있습니다.

### 빌드 성공과 하이드레이션 성공은 별도입니다

`npm run build`는 서버에서 HTML을 만들 수 있는지 확인하지만, 브라우저의 첫 렌더링 결과까지 모두 검증하지는 않습니다.
운영 빌드를 제공한 상태에서 URL을 직접 열고 새로고침해야 첫 진입 문제를 확인할 수 있습니다.
클라이언트 라우팅으로 이동했을 때만 정상인 페이지라면 이 차이를 확인합니다.

| 확인 단계 | 확인할 내용 |
|---|---|
| 빌드 | 브라우저 전역 접근 때문에 SSG가 실패하지 않는지 확인합니다. |
| URL 직접 접속 | 초기 HTML이 도착하고 React 연결 후 콘솔 오류가 없는지 확인합니다. |
| 상호작용 | 버튼, 입력과 상태 변경이 실제 동작하는지 확인합니다. |
| 환경 변경 | 시간대, 언어, 저장된 사용자 설정에 따라 첫 출력이 달라지는지 확인합니다. |
| DOM 비교 | 서버 HTML과 React 시작 전 DOM, 첫 렌더링에 사용한 데이터의 차이를 좁힙니다. |

## 경고를 숨기는 옵션은 마지막 수단입니다

`suppressHydrationWarning`은 피할 수 없는 특정 요소의 차이를 제한적으로 다루는 예외 수단입니다.
전체 화면의 데이터나 HTML 구조 불일치를 해결하지 않으며, 한 단계 범위의 경고를 숨긴다고 일치하지 않는 내용이 모두 수정되는 것도 아닙니다.

오류를 만났을 때는 먼저 어떤 값이 서버와 브라우저에서 달라지는지 찾습니다.
공통 초기값을 만들 수 있는지, 브라우저 전용 부분을 작게 분리할 수 있는지, 서버 데이터가 제대로 전달되는지 순서대로 확인합니다.
하이드레이션의 기준은 단순히 경고가 사라지는 것이 아니라 **먼저 보인 HTML과 React가 이어받는 첫 화면이 같은 의미와 구조를 갖는 것**입니다.
