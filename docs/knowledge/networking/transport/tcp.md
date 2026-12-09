---
format: md
id: k-tcp
title: "tcp"
description: "TCP의 연결 지향과 신뢰성, 헤더의 포트 위치, 3-way handshake 순서를 적습니다."
tags:
  - HTTP
status: active
slug: /knowledge/k-tcp
---
# tcp

> **개요:** TCP(Transmission Control Protocol, 전송 제어 프로토콜)의 연결과 신뢰성 특성을 적어 둔 메모입니다.

## 패킷에 붙는 정보 순서

TCP를 IPv4에 실으면 IP 헤더 다음에 TCP 헤더가 오고, 애플리케이션 데이터는 TCP 헤더 뒤에 옵니다.
포트 번호는 전송 데이터 뒤가 아니라 TCP 헤더에 있습니다.
RFC 9293 3.1절은 출발 포트와 도착 포트를 TCP 헤더의 맨 앞에 둡니다.
IP 헤더의 출발지와 도착지는 주소이며, 포트 필드는 없습니다.
이 구분은 RFC 791의 IPv4 헤더를 기준으로 합니다.

## 특성

- 연결 지향
- 데이터 전달 보증
- 순서 보장
- 신뢰

## 핸드셰이크

연결을 맺는 3-way handshake는 SYN, SYN-ACK, ACK 순서입니다.
클라이언트가 SYN을 보내고, 서버가 SYN과 ACK를 함께 보낸 뒤, 클라이언트가 그 SYN을 ACK합니다.
데이터를 보냈다는 사실만으로 연결 종료 절차가 시작되지는 않습니다.
종료는 FIN을 주고받는 별도 절차입니다.
