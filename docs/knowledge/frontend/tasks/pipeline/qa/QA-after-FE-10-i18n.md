---
title: QA after FE 10 i18n
---

> **아카이브:** CMS 업무 백오피스 FE 표준으로 승격했습니다.
> ExampleItem 코드 경로 예: `nutech/fe-v1` (참고용).
> BE 짝 문서는 아카이브에 없을 수 있어 `be-v1/...` 경로로만 표기합니다.

# QA-after-FE-10 — i18n

> **선행:** [FE-10](../FE-10-i18n.md)

- [ ] `ko.json` + `en.json` 동일 키 세트
- [ ] 목록, 필터, 버튼, 토스트 하드코드 없음
- [ ] 언어 전환(en) 시 깨진 키(`deviceProduction.xxx`) 없음
- [ ] 상태 Badge, 필터에 `A`/`D` 리터럴 없음

**판정:** ☐ 통과, ☐ 실패
