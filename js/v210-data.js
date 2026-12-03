/* v2.10 확정값: 역명 표(한국어 이름·한글 읽기·영문·한자)와 도보 시간표(통합지시서 12월 3일 표, 지도 경로 A/B). tools/에서 만들지 않고 지시서 표를 그대로 옮겼어요. */
const V210 = {
 "stations": {
  "pvgT12": {
   "ko": "푸동공항 1·2터미널역",
   "read": "푸둥 이하오 얼하오 항잔러우",
   "en": "Pudong Airport Terminal 1 & 2",
   "zh": "浦东1号2号航站楼"
  },
  "longyang": {
   "ko": "롱양루역",
   "read": "룽양루",
   "en": "Longyang Road",
   "zh": "龙阳路"
  },
  "century": {
   "ko": "세기공원역",
   "read": "스지궁위안",
   "en": "Century Park",
   "zh": "世纪公园"
  },
  "sstm": {
   "ko": "상하이과학기술관역",
   "read": "상하이 커지관",
   "en": "Shanghai Science & Technology Museum",
   "zh": "上海科技馆",
   "enAlt": "Science & Technology Museum"
  },
  "cave": {
   "ko": "세기대도역",
   "read": "스지다다오",
   "en": "Century Avenue",
   "zh": "世纪大道"
  },
  "pdnr": {
   "ko": "푸둥난루역",
   "read": "푸둥난루",
   "en": "South Pudong Road",
   "zh": "浦东南路",
   "enAlt": "Pudong Road (South)"
  },
  "ljz": {
   "ko": "루자주이역",
   "read": "루자쭈이",
   "en": "Lujiazui",
   "zh": "陆家嘴"
  },
  "njdl": {
   "ko": "난징동루역",
   "read": "난징둥루",
   "en": "East Nanjing Road",
   "zh": "南京东路"
  },
  "yuyuan": {
   "ko": "예원역",
   "read": "위위안",
   "en": "Yuyuan Garden",
   "zh": "豫园"
  },
  "lxm": {
   "ko": "라오시먼역",
   "read": "라오시먼",
   "en": "Laoximen",
   "zh": "老西门"
  },
  "xtd": {
   "ko": "신천지역",
   "read": "신톈디 · 전체 이름은 이다 후이즈·신톈디",
   "en": "Site of the First CPC National Congress · Xintiandi",
   "zh": "一大会址·新天地"
  },
  "panxiang": {
   "ko": "판샹루·국가회계학원 방면",
   "read": "판샹루·궈자 콰이지 쉐위안",
   "en": "Panxiang Road · Shanghai National Accounting Institute",
   "zh": "蟠祥路·国家会计学院"
  },
  "hongqiao": {
   "ko": "훙차오 기차역 방면",
   "read": "훙차오 훠처잔",
   "en": "Hongqiao Railway Station",
   "zh": "虹桥火车站"
  },
  "hangzhong": {
   "ko": "항중루 방면",
   "read": "항중루",
   "en": "Hangzhong Road",
   "zh": "航中路"
  }
 },
 "walk": {
  "lunch1>pearl": {
   "seg": "정대광장 건물→동방명주 건물",
   "home": "바깥길 기준 약 20분",
   "routes": [
    {
     "name": "A",
     "m": 1370,
     "min": 18,
     "url": "https://routing.openstreetmap.de/routed-foot/route/v1/driving/121.49428,31.238678;121.495265,31.241897?overview=false"
    },
    {
     "name": "B",
     "m": 1366,
     "min": 19,
     "url": "https://valhalla1.openstreetmap.de/route?json=%7B%22locations%22%3A%5B%7B%22lon%22%3A121.49428%2C%22lat%22%3A31.238678%7D%2C%7B%22lon%22%3A121.495265%2C%22lat%22%3A31.241897%7D%5D%2C%22costing%22%3A%22pedestrian%22%2C%22units%22%3A%22kilometers%22%2C%22directions_options%22%3A%7B%22units%22%3A%22kilometers%22%7D%7D"
    }
   ],
   "cond": "공개 도보망의 우회로. 몰 인근 정류장이나 주차장까지의 7분과 구별한다. 6층→출구, 입장 줄 별도. 지름길·유모차용 육교 리프트 운영은 미확인."
  },
  "pearl>tower": {
   "seg": "동방명주→상하이타워",
   "home": "바깥길 기준 약 25~30분",
   "routes": [
    {
     "name": "A",
     "m": 2182,
     "min": 29,
     "url": "https://routing.openstreetmap.de/routed-foot/route/v1/driving/121.495265,31.241897;121.501308,31.235539?overview=false"
    },
    {
     "name": "B",
     "m": 2274,
     "min": 30,
     "url": "https://valhalla1.openstreetmap.de/route?json=%7B%22locations%22%3A%5B%7B%22lon%22%3A121.495265%2C%22lat%22%3A31.241897%7D%2C%7B%22lon%22%3A121.501308%2C%22lat%22%3A31.235539%7D%5D%2C%22costing%22%3A%22pedestrian%22%2C%22units%22%3A%22kilometers%22%2C%22directions_options%22%3A%7B%22units%22%3A%22kilometers%22%7D%7D"
    }
   ],
   "cond": "Rome2Rio도 지상 보행 2.2km·25분으로 안내한다. 52층까지 엘리베이터 별도."
  },
  "tower>tunnel": {
   "seg": "상하이타워→관광터널 푸동 쪽",
   "home": "푸동 쪽까지 도보 약 20분",
   "routes": [
    {
     "name": "A",
     "m": 1395,
     "min": 19,
     "url": "https://routing.openstreetmap.de/routed-foot/route/v1/driving/121.501308,31.235539;121.49315,31.240568?overview=false"
    },
    {
     "name": "B",
     "m": 1614,
     "min": 21,
     "url": "https://valhalla1.openstreetmap.de/route?json=%7B%22locations%22%3A%5B%7B%22lon%22%3A121.501308%2C%22lat%22%3A31.235539%7D%2C%7B%22lon%22%3A121.49315%2C%22lat%22%3A31.240568%7D%5D%2C%22costing%22%3A%22pedestrian%22%2C%22units%22%3A%22kilometers%22%2C%22directions_options%22%3A%7B%22units%22%3A%22kilometers%22%7D%7D"
    }
   ],
   "cond": "터널 동단 부근 기준. 지하 승강장·52층에서 내려오는 시간 제외. 상세에 滨江大道2789号 복사."
  },
  "tunnel>bund": {
   "seg": "푸시 쪽→천이광장",
   "home": "지상에서 약 1~3분",
   "routes": [
    {
     "name": "A",
     "m": 67,
     "min": 1,
     "url": "https://routing.openstreetmap.de/routed-foot/route/v1/driving/121.486092,31.241553;121.485964,31.241028?overview=false"
    },
    {
     "name": "B",
     "m": 67,
     "min": 1,
     "url": "https://valhalla1.openstreetmap.de/route?json=%7B%22locations%22%3A%5B%7B%22lon%22%3A121.486092%2C%22lat%22%3A31.241553%7D%2C%7B%22lon%22%3A121.485964%2C%22lat%22%3A31.241028%7D%5D%2C%22costing%22%3A%22pedestrian%22%2C%22units%22%3A%22kilometers%22%2C%22directions_options%22%3A%7B%22units%22%3A%22kilometers%22%7D%7D"
    }
   ],
   "cond": "터널 서단 지상 부근→천이 동상. 객차·엘리베이터 대기 제외."
  },
  "bund>dinner1": {
   "seg": "천이광장→양꼬치 제일백화점 B관",
   "home": "도보 약 30분",
   "routes": [
    {
     "name": "A",
     "m": 2045,
     "min": 28,
     "url": "https://routing.openstreetmap.de/routed-foot/route/v1/driving/121.485964,31.241028;121.470086,31.237405?overview=false"
    },
    {
     "name": "B",
     "m": 2137,
     "min": 29,
     "url": "https://valhalla1.openstreetmap.de/route?json=%7B%22locations%22%3A%5B%7B%22lon%22%3A121.485964%2C%22lat%22%3A31.241028%7D%2C%7B%22lon%22%3A121.470086%2C%22lat%22%3A31.237405%7D%5D%2C%22costing%22%3A%22pedestrian%22%2C%22units%22%3A%22kilometers%22%2C%22directions_options%22%3A%7B%22units%22%3A%22kilometers%22%7D%7D"
    }
   ],
   "cond": "가족은 35~45분 여유를 잡는 안. B관 6층까지 올라가는 시간과 식당 대기 제외."
  },
  "dinner1>home1": {
   "seg": "양꼬치 B관→호텔 직행을 고른 경우",
   "home": "도보 약 15분",
   "routes": [
    {
     "name": "A",
     "m": 974,
     "min": 13,
     "url": "https://routing.openstreetmap.de/routed-foot/route/v1/driving/121.470086,31.237405;121.477761,31.239503?overview=false"
    },
    {
     "name": "B",
     "m": 1002,
     "min": 13,
     "url": "https://valhalla1.openstreetmap.de/route?json=%7B%22locations%22%3A%5B%7B%22lon%22%3A121.470086%2C%22lat%22%3A31.237405%7D%2C%7B%22lon%22%3A121.477761%2C%22lat%22%3A31.239503%7D%5D%2C%22costing%22%3A%22pedestrian%22%2C%22units%22%3A%22kilometers%22%2C%22directions_options%22%3A%7B%22units%22%3A%22kilometers%22%7D%7D"
    }
   ],
   "cond": "난징동루 쇼핑은 체류 시간이 따로 든다. 다른 지점에서 실제로 산책을 마치면 여기에 표시한 분을 고정하지 않는다."
  },
  "yuyuan>bfc": {
   "seg": "구곡교 광장→BFC몰",
   "home": "도보 약 10~15분",
   "routes": [
    {
     "name": "A",
     "m": 824,
     "min": 11,
     "url": "https://routing.openstreetmap.de/routed-foot/route/v1/driving/121.487195,31.228402;121.493203,31.228475?overview=false"
    },
    {
     "name": "B",
     "m": 828,
     "min": 10,
     "url": "https://valhalla1.openstreetmap.de/route?json=%7B%22locations%22%3A%5B%7B%22lon%22%3A121.487195%2C%22lat%22%3A31.228402%7D%2C%7B%22lon%22%3A121.493203%2C%22lat%22%3A31.228475%7D%5D%2C%22costing%22%3A%22pedestrian%22%2C%22units%22%3A%22kilometers%22%2C%22directions_options%22%3A%7B%22units%22%3A%22kilometers%22%7D%7D"
    }
   ],
   "cond": "BFC 건물까지. 구곡교 구경·상가 혼잡·식당 층 이동 제외. 예원 식당을 고르면 그 식당에서 출발."
  },
  "gov>xintiandi": {
   "seg": "임시정부 청사→신천지 북리",
   "home": "도보 약 5~10분",
   "routes": [
    {
     "name": "A",
     "m": 407,
     "min": 6,
     "url": "https://routing.openstreetmap.de/routed-foot/route/v1/driving/121.470159,31.219221;121.470156,31.222523?overview=false"
    },
    {
     "name": "B",
     "m": 411,
     "min": 5,
     "url": "https://valhalla1.openstreetmap.de/route?json=%7B%22locations%22%3A%5B%7B%22lon%22%3A121.470159%2C%22lat%22%3A31.219221%7D%2C%7B%22lon%22%3A121.470156%2C%22lat%22%3A31.222523%7D%5D%2C%22costing%22%3A%22pedestrian%22%2C%22units%22%3A%22kilometers%22%2C%22directions_options%22%3A%7B%22units%22%3A%22kilometers%22%7D%7D"
    }
   ],
   "cond": "북리 구역 기준. 골목 관람 제외."
  },
  "xintiandi>tian": {
   "seg": "신천지 북리→티엔즈팡",
   "home": "도보 약 25분",
   "routes": [
    {
     "name": "A",
     "m": 1852,
     "min": 25,
     "url": "https://routing.openstreetmap.de/routed-foot/route/v1/driving/121.470156,31.222523;121.464009,31.2105?overview=false"
    },
    {
     "name": "B",
     "m": 1875,
     "min": 26,
     "url": "https://valhalla1.openstreetmap.de/route?json=%7B%22locations%22%3A%5B%7B%22lon%22%3A121.470156%2C%22lat%22%3A31.222523%7D%2C%7B%22lon%22%3A121.464009%2C%22lat%22%3A31.2105%7D%5D%2C%22costing%22%3A%22pedestrian%22%2C%22units%22%3A%22kilometers%22%2C%22directions_options%22%3A%7B%22units%22%3A%22kilometers%22%7D%7D"
    }
   ],
   "cond": "가족은 30~40분 여유 권장. 검색 서비스 별도 추산도 약 1.9km·22분. 기존 15분 추산과 입구 도착 목표가 혼용되지 않게 한다."
  },
  "tian>hotpot": {
   "seg": "티엔즈팡→일월광중심",
   "home": "건물 사이 도보 약 5분",
   "routes": [
    {
     "name": "A",
     "m": 299,
     "min": 4,
     "url": "https://routing.openstreetmap.de/routed-foot/route/v1/driving/121.464009,31.2105;121.464623,31.207993?overview=false"
    },
    {
     "name": "B",
     "m": 298,
     "min": 4,
     "url": "https://valhalla1.openstreetmap.de/route?json=%7B%22locations%22%3A%5B%7B%22lon%22%3A121.464009%2C%22lat%22%3A31.2105%7D%2C%7B%22lon%22%3A121.464623%2C%22lat%22%3A31.207993%7D%5D%2C%22costing%22%3A%22pedestrian%22%2C%22units%22%3A%22kilometers%22%2C%22directions_options%22%3A%7B%22units%22%3A%22kilometers%22%7D%7D"
    }
   ],
   "cond": "티엔즈팡 구역 대표점과 몰 건물 기준. 실제 1호문 횡단보도, 식당 층과 엘리베이터는 구분한다."
  },
  "shop>hotel": {
   "seg": "제일식품상점↔호텔",
   "home": "편도 도보 약 10분",
   "routes": [
    {
     "name": "A",
     "m": 695,
     "min": 9,
     "url": "https://routing.openstreetmap.de/routed-foot/route/v1/driving/121.47218,31.237581;121.477761,31.239503?overview=false"
    },
    {
     "name": "B",
     "m": 679,
     "min": 9,
     "url": "https://valhalla1.openstreetmap.de/route?json=%7B%22locations%22%3A%5B%7B%22lon%22%3A121.47218%2C%22lat%22%3A31.237581%7D%2C%7B%22lon%22%3A121.477761%2C%22lat%22%3A31.239503%7D%5D%2C%22costing%22%3A%22pedestrian%22%2C%22units%22%3A%22kilometers%22%2C%22directions_options%22%3A%7B%22units%22%3A%22kilometers%22%7D%7D"
    }
   ],
   "cond": "점포 건물과 호텔 건물 사이에 약 0.7km. 가족이 10~15분 여유를 잡는 안. 09:30 쇼핑 후 09:45 집합이면 쇼핑과 층 이동 여유가 적다. 호텔에서 출발할 때 왕복이면 두 번 걷는다."
  },
  "disney>parade": {
   "seg": "정문 안 안내소 부근→피노키오 키친 앞(퍼레이드 관람 후보)",
   "home": "도보 약 5~10분",
   "routes": [
    {
     "name": "A",
     "m": 577,
     "min": 8,
     "url": "https://routing.openstreetmap.de/routed-foot/route/v1/driving/121.658513,31.143672;121.654756,31.145482?overview=false"
    },
    {
     "name": "B",
     "m": 575,
     "min": 7,
     "url": "https://valhalla1.openstreetmap.de/route?json=%7B%22locations%22%3A%5B%7B%22lon%22%3A121.658513%2C%22lat%22%3A31.143672%7D%2C%7B%22lon%22%3A121.654756%2C%22lat%22%3A31.145482%7D%5D%2C%22costing%22%3A%22pedestrian%22%2C%22units%22%3A%22kilometers%22%2C%22directions_options%22%3A%7B%22units%22%3A%22kilometers%22%7D%7D"
    }
   ],
   "cond": "입장 후부터. 퍼레이드를 여기서 보기로 한 경우에 표시. 보안검색·자리 잡기 제외."
  },
  "parade>zooland": {
   "seg": "피노키오 앞→주토피아 경찰서 부근",
   "home": "도보 약 5~10분",
   "routes": [
    {
     "name": "A",
     "m": 459,
     "min": 6,
     "url": "https://routing.openstreetmap.de/routed-foot/route/v1/driving/121.654756,31.145482;121.655426,31.148599?overview=false"
    },
    {
     "name": "B",
     "m": 460,
     "min": 5,
     "url": "https://valhalla1.openstreetmap.de/route?json=%7B%22locations%22%3A%5B%7B%22lon%22%3A121.654756%2C%22lat%22%3A31.145482%7D%2C%7B%22lon%22%3A121.655426%2C%22lat%22%3A31.148599%7D%5D%2C%22costing%22%3A%22pedestrian%22%2C%22units%22%3A%22kilometers%22%2C%22directions_options%22%3A%7B%22units%22%3A%22kilometers%22%7D%7D"
    }
   ],
   "cond": "퍼레이드 통제 후 이동. 구역 대기·핫 퍼슈트 탑승 대기 별도."
  },
  "familyrides>dinner3:pvk": {
   "seg": "곰돌이 푸→피노키오 키친",
   "home": "도보 약 5~10분",
   "routes": [
    {
     "name": "A",
     "m": 404,
     "min": 5,
     "url": "https://routing.openstreetmap.de/routed-foot/route/v1/driving/121.654479,31.148174;121.654756,31.145482?overview=false"
    },
    {
     "name": "B",
     "m": 419,
     "min": 6,
     "url": "https://valhalla1.openstreetmap.de/route?json=%7B%22locations%22%3A%5B%7B%22lon%22%3A121.654479%2C%22lat%22%3A31.148174%7D%2C%7B%22lon%22%3A121.654756%2C%22lat%22%3A31.145482%7D%5D%2C%22costing%22%3A%22pedestrian%22%2C%22units%22%3A%22kilometers%22%2C%22directions_options%22%3A%7B%22units%22%3A%22kilometers%22%7D%7D"
    }
   ],
   "cond": "탑승·식사 대기 별도."
  },
  "break3>dinner3:pvk": {
   "seg": "주토피아→피노키오 키친 직행",
   "home": "도보 약 5~10분",
   "routes": [
    {
     "name": "A",
     "m": 459,
     "min": 6,
     "url": "https://routing.openstreetmap.de/routed-foot/route/v1/driving/121.655426,31.148599;121.654756,31.145482?overview=false"
    },
    {
     "name": "B",
     "m": 460,
     "min": 5,
     "url": "https://valhalla1.openstreetmap.de/route?json=%7B%22locations%22%3A%5B%7B%22lon%22%3A121.655426%2C%22lat%22%3A31.148599%7D%2C%7B%22lon%22%3A121.654756%2C%22lat%22%3A31.145482%7D%5D%2C%22costing%22%3A%22pedestrian%22%2C%22units%22%3A%22kilometers%22%2C%22directions_options%22%3A%7B%22units%22%3A%22kilometers%22%7D%7D"
    }
   ],
   "cond": "선택 놀이 생략 시. 출발 지점은 경찰서 부근."
  },
  "dinner3>friends3:pvk": {
   "seg": "피노키오 키친→상상의 정원",
   "home": "정원까지 도보 약 5분",
   "routes": [
    {
     "name": "A",
     "m": 272,
     "min": 4,
     "url": "https://routing.openstreetmap.de/routed-foot/route/v1/driving/121.654756,31.145482;121.656338,31.144833?overview=false"
    },
    {
     "name": "B",
     "m": 271,
     "min": 3,
     "url": "https://valhalla1.openstreetmap.de/route?json=%7B%22locations%22%3A%5B%7B%22lon%22%3A121.654756%2C%22lat%22%3A31.145482%7D%2C%7B%22lon%22%3A121.656338%2C%22lat%22%3A31.144833%7D%5D%2C%22costing%22%3A%22pedestrian%22%2C%22units%22%3A%22kilometers%22%2C%22directions_options%22%3A%7B%22units%22%3A%22kilometers%22%7D%7D"
    }
   ],
   "cond": "미키 실제 만남 장소와 줄 끝은 당일 공식 안내를 따른다."
  },
  "friends3>castle": {
   "seg": "상상의 정원→성 부근",
   "home": "성 부근까지 도보 약 3~5분",
   "routes": [
    {
     "name": "A",
     "m": 220,
     "min": 3,
     "url": "https://routing.openstreetmap.de/routed-foot/route/v1/driving/121.656338,31.144833;121.655305,31.145767?overview=false"
    },
    {
     "name": "B",
     "m": 219,
     "min": 3,
     "url": "https://valhalla1.openstreetmap.de/route?json=%7B%22locations%22%3A%5B%7B%22lon%22%3A121.656338%2C%22lat%22%3A31.144833%7D%2C%7B%22lon%22%3A121.655305%2C%22lat%22%3A31.145767%7D%5D%2C%22costing%22%3A%22pedestrian%22%2C%22units%22%3A%22kilometers%22%2C%22directions_options%22%3A%7B%22units%22%3A%22kilometers%22%7D%7D"
    }
   ],
   "cond": "당일 지정 관람 구역·통제선까지의 시간은 추가될 수 있다."
  },
  "castle>gate": {
   "seg": "성 부근→정문 쪽 안내소",
   "home": "평상시 도보 약 5~10분",
   "routes": [
    {
     "name": "A",
     "m": 524,
     "min": 7,
     "url": "https://routing.openstreetmap.de/routed-foot/route/v1/driving/121.655305,31.145767;121.658513,31.143672?overview=false"
    },
    {
     "name": "B",
     "m": 523,
     "min": 6,
     "url": "https://valhalla1.openstreetmap.de/route?json=%7B%22locations%22%3A%5B%7B%22lon%22%3A121.655305%2C%22lat%22%3A31.145767%7D%2C%7B%22lon%22%3A121.658513%2C%22lat%22%3A31.143672%7D%5D%2C%22costing%22%3A%22pedestrian%22%2C%22units%22%3A%22kilometers%22%2C%22directions_options%22%3A%7B%22units%22%3A%22kilometers%22%7D%7D"
    }
   ],
   "cond": "공연 뒤 인파는 별도. 정문 밖 승차 지점까지의 시간도 별도."
  },
  "disney>friends3": {
   "seg": "정문 안→상상의 정원(미키 먼저)",
   "home": "정원까지 도보 약 5분",
   "routes": [
    {
     "name": "A",
     "m": 327,
     "min": 4,
     "url": "https://routing.openstreetmap.de/routed-foot/route/v1/driving/121.658513,31.143672;121.656338,31.144833?overview=false"
    },
    {
     "name": "B",
     "m": 326,
     "min": 4,
     "url": "https://valhalla1.openstreetmap.de/route?json=%7B%22locations%22%3A%5B%7B%22lon%22%3A121.658513%2C%22lat%22%3A31.143672%7D%2C%7B%22lon%22%3A121.656338%2C%22lat%22%3A31.144833%7D%5D%2C%22costing%22%3A%22pedestrian%22%2C%22units%22%3A%22kilometers%22%2C%22directions_options%22%3A%7B%22units%22%3A%22kilometers%22%7D%7D"
    }
   ],
   "cond": "미키 먼저 동선을 채택한 경우에 표시."
  },
  "friends3>parade": {
   "seg": "상상의 정원→피노키오 앞",
   "home": "도보 약 5분",
   "routes": [
    {
     "name": "A",
     "m": 272,
     "min": 4,
     "url": "https://routing.openstreetmap.de/routed-foot/route/v1/driving/121.656338,31.144833;121.654756,31.145482?overview=false"
    },
    {
     "name": "B",
     "m": 271,
     "min": 3,
     "url": "https://valhalla1.openstreetmap.de/route?json=%7B%22locations%22%3A%5B%7B%22lon%22%3A121.656338%2C%22lat%22%3A31.144833%7D%2C%7B%22lon%22%3A121.654756%2C%22lat%22%3A31.145482%7D%5D%2C%22costing%22%3A%22pedestrian%22%2C%22units%22%3A%22kilometers%22%2C%22directions_options%22%3A%7B%22units%22%3A%22kilometers%22%7D%7D"
    }
   ],
   "cond": "미키 후 피노키오 앞에서 퍼레이드를 보기로 한 경우."
  },
  "familyrides>dinner3:bbq": {
   "seg": "곰돌이 푸→바보사 바운티",
   "home": "도보 약 10분",
   "routes": [
    {
     "name": "A",
     "m": 676,
     "min": 9,
     "url": "https://routing.openstreetmap.de/routed-foot/route/v1/driving/121.654479,31.148174;121.65881,31.147661?overview=false"
    },
    {
     "name": "B",
     "m": 690,
     "min": 9,
     "url": "https://valhalla1.openstreetmap.de/route?json=%7B%22locations%22%3A%5B%7B%22lon%22%3A121.654479%2C%22lat%22%3A31.148174%7D%2C%7B%22lon%22%3A121.65881%2C%22lat%22%3A31.147661%7D%5D%2C%22costing%22%3A%22pedestrian%22%2C%22units%22%3A%22kilometers%22%2C%22directions_options%22%3A%7B%22units%22%3A%22kilometers%22%7D%7D"
    }
   ],
   "cond": "대체 저녁을 실제로 선택한 경우."
  },
  "dinner3>friends3:bbq": {
   "seg": "바보사 바운티→상상의 정원",
   "home": "정원까지 도보 약 5~10분",
   "routes": [
    {
     "name": "A",
     "m": 533,
     "min": 7,
     "url": "https://routing.openstreetmap.de/routed-foot/route/v1/driving/121.65881,31.147661;121.656338,31.144833?overview=false"
    },
    {
     "name": "B",
     "m": 533,
     "min": 6,
     "url": "https://valhalla1.openstreetmap.de/route?json=%7B%22locations%22%3A%5B%7B%22lon%22%3A121.65881%2C%22lat%22%3A31.147661%7D%2C%7B%22lon%22%3A121.656338%2C%22lat%22%3A31.144833%7D%5D%2C%22costing%22%3A%22pedestrian%22%2C%22units%22%3A%22kilometers%22%2C%22directions_options%22%3A%7B%22units%22%3A%22kilometers%22%7D%7D"
    }
   ],
   "cond": "대체 식당에서 미키로 가는 경우."
  }
 },
 "sources": [
  [
   "상하이시 역명 변경 안내",
   "https://english.shanghai.gov.cn/en-Latest-WhatsNew/20240924/b625d488216241f78f743cd87a40df0c.html"
  ],
  [
   "2호선 역 순서",
   "https://www.metroman.cn/en/cities/shanghai/lines/line-2"
  ],
  [
   "10호선 역 목록",
   "https://www.metroman.cn/en/cities/shanghai/stations"
  ],
  [
   "중문·영문·병음 대조",
   "https://www.travelchinaguide.com/cityguides/shanghai/transportation/subway-stations.htm"
  ]
 ],
 "refs": {
  "hotelStation": [
   "호텔 위치·교통",
   "https://www.hotels.com/ho48971488/metropolo-clasiq-shanghai-nanjing-road-east-hotel-shanghai-china/"
  ],
  "njdlLjz": [
   "난징동루역→루자주이 열차",
   "https://www.rome2rio.com/s/East-Nanjing-Road-Station/Lujiazui-Station"
  ],
  "zdExit": [
   "정대광장 공식 2번 출구",
   "https://www.superbrandmall.com/en/contact-us"
  ],
  "zjjTour": [
   "주가각 공식 추천 코스",
   "https://www.zhujiajiao.com/en/tour/"
  ],
  "zjjBoat": [
   "주가각 공식 나룻배 코스",
   "https://www.zhujiajiao.com/cn/boad/"
  ],
  "weishui": [
   "웨이수이위안 지점",
   "https://gs.ctrip.com/html5/you/foods/fooddetail/2/5470951.html"
  ],
  "mickey": [
   "미키 만남 공식 안내",
   "https://www.shanghaidisneyresort.com/zh-cn/experience/entertainment/characters-meet-mickey-mouse-gardens-imagination"
  ],
  "xtdTzf": [
   "신천지→티엔즈팡 별도 도보 자료",
   "https://static.r2r.io/s/Xintiandi/Tianzifang"
  ],
  "ljzTowers": [
   "루자주이 두 타워 도보 자료",
   "https://www.rome2rio.com/zh/s/%E4%B8%8A%E6%B5%B7%E4%B8%AD%E5%BF%83%E5%A4%A7%E5%8E%A6/%E4%B8%9C%E6%96%B9%E6%98%8E%E7%8F%A0%E5%B9%BF%E6%92%AD%E7%94%B5%E8%A7%86%E5%A1%94"
  ]
 }
};
