/* 장소별 아이콘 · 사진 · 한국어 음성 · 색칠 도안
   파일을 바꾸는 방법은 README.md의 "장소별 자료 교체"를 보세요.

   status 값
   - "test"   : 임시 자료. 사진에는 '임시 테스트 그림', 색칠 도안에는 '테스트 색칠 도안'이라고 표시해요.
   - "sample" : 기계 합성 샘플 음성. 화면에 '샘플 음성'이라고 표시해요.
   - "final"  : 정식 자료. 사진은 caption(장소명)과 credit(출처·저작자)을 함께 보여줘요.

   icon : 지도 아이콘 그림 경로(예: "media/places/maglev/maglev-icon.png"). null이면 기본 아이콘. */
const placeMedia = {
  maglev: {
    title: "자기부상열차",
    word: "기차",
    icon: null,
    photos: [
      { src: "media/places/maglev/photo-1.svg", status: "test", caption: "테스트 그림 1", credit: "" },
      { src: "media/places/maglev/photo-2.svg", status: "test", caption: "테스트 그림 2", credit: "" },
      { src: "media/places/maglev/photo-3.svg", status: "test", caption: "테스트 그림 3", credit: "" }
    ],
    audio: {
      src: "media/places/maglev/story-ko.mp3",
      status: "sample",
      text: "자기부상열차는 바퀴 없이 떠서 달리는 기차예요. 공항에서 롱양루역까지 8분 만에 가요."
    },
    coloring: {
      src: "media/places/maglev/coloring.svg",
      status: "test",
      hint: "색을 고르고 기차 창문을 눌러 보세요.",
      /* 이름으로 고르는 색칠 영역(키보드·화면 낭독용). x·y는 도안을 800×600으로 놓았을 때 그 영역 안의 한 점이에요. */
      regions: [
        { name: "첫 번째 창문", x: 175, y: 280 },
        { name: "두 번째 창문", x: 295, y: 280 },
        { name: "세 번째 창문", x: 415, y: 280 },
        { name: "앞 창문", x: 560, y: 290 },
        { name: "기차 몸통", x: 400, y: 390 },
        { name: "해", x: 170, y: 100 },
        { name: "구름", x: 640, y: 120 }
      ]
    }
  }
  /* 다음 세트 예정: boat(주가각 나룻배 '배'), zooland(주토피아 순찰차 '순찰차'), flyhome(귀국 여객기 '비행기') */
};
