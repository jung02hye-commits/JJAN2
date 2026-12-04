"""개발용 샘플 데이터 — 'Jan(잔) 와이어프레임' 피그마 파일의 예시 문구를 옮겨왔습니다.
가격·재고·거리·주소는 와이어프레임의 예시값이거나 임의로 넣은 값이며 실제 정보가 아닙니다."""

from sqlalchemy import select
from sqlalchemy.orm import Session

from .models import Cocktail, Inventory, Product, Store, Theme

STORES = {
    "gs": dict(name="GS25 이대점", kind="편의점", address="서대문구 이화여대길 52", open_hours="07:00 ~ 23:00", close_time="23:00", distance_m=350, walk_min=4),
    "e24": dict(name="이마트24 이대점", kind="편의점", address="서대문구 이화여대길 (샘플 주소)", open_hours="07:00 ~ 24:00", close_time="23:59", distance_m=500, walk_min=5),
    "wm": dict(name="와인앤모어 신촌점", kind="주류전문점", address="서대문구 신촌로 (샘플 주소)", open_hours="11:00 ~ 22:00", close_time="22:00", distance_m=700, walk_min=9),
    "cu": dict(name="CU 신촌역점", kind="편의점", address="서대문구 신촌역로 (샘플 주소)", open_hours="00:00 ~ 24:00", close_time="23:59", distance_m=900, walk_min=12),
}

WINE_METRICS = lambda sweet, acid, body, fizz, abv_text: [
    {"label": "단맛", "value": sweet[0], "text": sweet[1]},
    {"label": "산미", "value": acid[0], "text": acid[1]},
    {"label": "바디", "value": body[0], "text": body[1], "tooltip": "입에 꽉 차는 느낌. 물 ↔ 우유처럼 생각하면 돼요"},
    {"label": "탄산", "value": fizz[0], "text": fizz[1]},
    {"label": "도수", "value": abv_text[0], "text": abv_text[1]},
]
WHISKY_METRICS = lambda sweet, body, smoky, burn: [
    {"label": "단맛", "value": sweet[0], "text": sweet[1]},
    {"label": "바디", "value": body[0], "text": body[1], "tooltip": "입에 꽉 차는 느낌. 물 ↔ 우유처럼 생각하면 돼요"},
    {"label": "스모키", "value": smoky[0], "text": smoky[1]},
    {"label": "알코올 감", "value": burn[0], "text": burn[1]},
]
WINE_SERVING = lambda temp, glass, food: [{"label": "온도", "value": temp}, {"label": "잔", "value": glass}, {"label": "음식", "value": food}]

# key: (필드, 재고 [(store, price, stock, deal)])
PRODUCTS = {
    # ---------------- 와인
    "moscato": (dict(name="모스카토 다스티", category="와인", subcategory="화이트", abv=5.5, volume_ml=750, badge="실패 없는 선택", summary="달달한",
        description="달달하고 순해서 와인을 처음 마시는 친구들도 부담 없이 마실 수 있어요. 피자랑도 잘 어울려요.", color="#FFCC00", popularity=98,
        tastes=["달달한", "순한", "톡 쏘는"], foods=["피자·파스타", "치즈·과일", "디저트"], occasions=["홈파티", "생일·기념일", "데이트", "피크닉·여행"], companions=["친구", "연인", "가족·부모님"],
        taste_metrics=WINE_METRICS((4, "꽤 달아요"), (3, "적당히 상큼해요"), (1, "가벼워요"), (2, "살짝 톡 쏴요"), (1, "순해요 · 5.5%")),
        serving=WINE_SERVING("6~8℃ 차갑게", "화이트 와인잔", "피자 · 과일"), similar=["asti", "rose_moscato", "peach"]),
        [("gs", 19000, 6, False), ("wm", 17900, 2, False), ("cu", 19500, 0, False)]),
    "cava": (dict(name="까바 브뤼", category="와인", subcategory="스파클링", abv=11.5, volume_ml=750, summary="상큼한",
        description="드라이하고 상큼한 스파클링이라 튀김이나 해산물의 기름기를 깔끔하게 잡아 줘요.", color="#FF8D28", popularity=90,
        tastes=["상큼한", "깔끔한", "톡 쏘는"], foods=["치킨·튀김", "회·해산물", "피자·파스타"], occasions=["홈파티", "모임·뒤풀이", "생일·기념일"], companions=["친구", "동기·선후배"],
        taste_metrics=WINE_METRICS((1, "거의 안 달아요"), (4, "상큼해요"), (2, "가벼운 편"), (4, "톡 쏴요"), (3, "보통 · 11.5%")),
        serving=WINE_SERVING("6~8℃ 차갑게", "플루트 잔", "튀김 · 해산물"), similar=["prosecco", "rose_sparkling"]),
        [("wm", 21000, 5, False), ("e24", 22000, 3, False)]),
    "sparkling_rose": (dict(name="스파클링 로제", category="와인", subcategory="로제", abv=11, volume_ml=750, badge="가성비 선택", summary="톡 쏘는",
        description="톡 쏘는 탄산이 피자의 기름진 맛을 깔끔하게 잡아 줘요.", color="#FF2D55", popularity=80,
        tastes=["톡 쏘는", "상큼한"], foods=["피자·파스타", "치킨·튀김"], occasions=["홈파티", "피크닉·여행", "모임·뒤풀이"], companions=["친구", "연인"],
        taste_metrics=WINE_METRICS((2, "살짝 달아요"), (3, "적당히 상큼해요"), (2, "가벼운 편"), (4, "톡 쏴요"), (3, "보통 · 11%")),
        serving=WINE_SERVING("6~8℃ 차갑게", "플루트 잔", "피자 · 치킨"), similar=["rose_sparkling", "cava"]),
        [("wm", 15000, 8, True), ("cu", 15500, 4, False)]),
    "prosecco": (dict(name="프로세코", category="와인", subcategory="스파클링", abv=11, volume_ml=750, summary="상큼한",
        description="청사과처럼 산뜻하고 가볍게 톡 쏘는 이탈리아 스파클링이에요.", color="#34C759", popularity=85,
        tastes=["상큼한", "톡 쏘는", "깔끔한"], foods=["치즈·과일", "회·해산물", "안주 없이"], occasions=["홈파티", "데이트", "생일·기념일"], companions=["친구", "연인"],
        taste_metrics=WINE_METRICS((2, "살짝 달아요"), (4, "상큼해요"), (1, "가벼워요"), (3, "톡 쏴요"), (3, "보통 · 11%")),
        serving=WINE_SERVING("6~8℃ 차갑게", "플루트 잔", "과일 · 치즈"), similar=["cava", "moscato"]),
        [("cu", 18900, 5, True), ("wm", 18500, 6, False)]),
    "rose_sparkling": (dict(name="로제 스파클링", category="와인", subcategory="로제", abv=11, volume_ml=750, summary="상큼한",
        description="딸기 향이 나는 분홍빛 스파클링이라 기념일 사진에도 잘 나와요.", color="#FF375F", popularity=70,
        tastes=["상큼한", "달달한", "톡 쏘는"], foods=["디저트", "치즈·과일"], occasions=["생일·기념일", "데이트", "선물"], companions=["연인", "친구"],
        taste_metrics=WINE_METRICS((3, "적당히 달아요"), (3, "적당히 상큼해요"), (2, "가벼운 편"), (3, "톡 쏴요"), (3, "보통 · 11%")),
        serving=WINE_SERVING("6~8℃ 차갑게", "플루트 잔", "디저트 · 과일"), similar=["sparkling_rose", "rose_moscato"]),
        [("gs", 23000, 3, True), ("wm", 22000, 4, False)]),
    "cabernet": (dict(name="까베르네 소비뇽", category="와인", subcategory="레드", abv=13.5, volume_ml=750, summary="묵직한",
        description="블랙베리와 오크 향이 나는 묵직한 레드라 고기와 잘 맞아요.", color="#B02FC2", popularity=75,
        tastes=["묵직한"], foods=["고기", "치즈·과일"], occasions=["홈파티", "선물", "모임·뒤풀이"], companions=["가족·부모님", "동기·선후배", "친구"],
        taste_metrics=WINE_METRICS((1, "거의 안 달아요"), (2, "산미 적어요"), (4, "묵직해요"), (1, "탄산 없어요"), (4, "센 편 · 13.5%")),
        serving=WINE_SERVING("16~18℃ 실온", "레드 와인잔", "고기 · 치즈"), similar=["malbec"]),
        [("wm", 25000, 6, False), ("e24", 26000, 2, False)]),
    "sauvignon": (dict(name="소비뇽 블랑", category="와인", subcategory="화이트", abv=12.5, volume_ml=750, summary="깔끔한",
        description="자몽과 풀 내음이 산뜻해서 회나 샐러드와 잘 어울려요.", color="#FEDF43", popularity=72,
        tastes=["상큼한", "깔끔한"], foods=["회·해산물", "치즈·과일"], occasions=["홈파티", "혼술", "피크닉·여행"], companions=["혼자", "친구"],
        taste_metrics=WINE_METRICS((1, "거의 안 달아요"), (4, "상큼해요"), (2, "가벼운 편"), (1, "탄산 없어요"), (3, "보통 · 12.5%")),
        serving=WINE_SERVING("8~10℃ 시원하게", "화이트 와인잔", "회 · 샐러드"), similar=["moscato", "prosecco"]),
        [("cu", 22000, 4, False), ("wm", 21000, 5, False)]),
    "malbec": (dict(name="말벡", category="와인", subcategory="레드", abv=13.5, volume_ml=750, summary="묵직한",
        description="자두와 초콜릿 향이 나는 부드럽고 진한 레드예요. 스테이크와 찰떡이에요.", color="#6155F5", popularity=66,
        tastes=["묵직한"], foods=["고기", "매운 음식"], occasions=["홈파티", "선물"], companions=["가족·부모님", "연인"],
        taste_metrics=WINE_METRICS((2, "살짝 달아요"), (2, "산미 적어요"), (4, "묵직해요"), (1, "탄산 없어요"), (4, "센 편 · 13.5%")),
        serving=WINE_SERVING("16~18℃ 실온", "레드 와인잔", "스테이크"), similar=["cabernet"]),
        [("wm", 27000, 4, False)]),
    "asti": (dict(name="아스티 스푸만테", category="와인", subcategory="스파클링", abv=7, volume_ml=750, summary="달달한",
        description="모스카토로 만든 달콤한 스파클링이라 디저트와 함께 마시기 좋아요.", color="#FFD600", popularity=60,
        tastes=["달달한", "톡 쏘는", "순한"], foods=["디저트", "치즈·과일", "피자·파스타"], occasions=["홈파티", "생일·기념일"], companions=["친구", "가족·부모님"],
        taste_metrics=WINE_METRICS((4, "꽤 달아요"), (2, "살짝 상큼해요"), (1, "가벼워요"), (4, "톡 쏴요"), (2, "순한 편 · 7%")),
        serving=WINE_SERVING("6~8℃ 차갑게", "플루트 잔", "케이크 · 과일"), similar=["moscato", "rose_moscato"]),
        [("gs", 17000, 4, False), ("wm", 16500, 3, False)]),
    "rose_moscato": (dict(name="로제 모스카토", category="와인", subcategory="로제", abv=6, volume_ml=750, summary="달달한",
        description="베리 향이 나는 달달한 로제라 와인이 처음인 친구도 편하게 마셔요.", color="#FF8AC4", popularity=58,
        tastes=["달달한", "순한"], foods=["디저트", "피자·파스타", "치즈·과일"], occasions=["홈파티", "데이트", "피크닉·여행"], companions=["친구", "연인"],
        taste_metrics=WINE_METRICS((4, "꽤 달아요"), (2, "살짝 상큼해요"), (1, "가벼워요"), (2, "살짝 톡 쏴요"), (1, "순해요 · 6%")),
        serving=WINE_SERVING("6~8℃ 차갑게", "화이트 와인잔", "디저트 · 피자"), similar=["moscato", "asti"]),
        [("gs", 20000, 3, False), ("cu", 20500, 2, False)]),
    "peach": (dict(name="복숭아 스파클링", category="과실주", subcategory="스파클링", abv=5, volume_ml=750, badge="살짝 모험", summary="달달한",
        description="복숭아 향이 가득한 가벼운 스파클링 과실주예요. 1만 원 아래로 부담 없어요.", color="#FFA056", popularity=64,
        tastes=["달달한", "순한", "톡 쏘는"], foods=["치즈·과일", "디저트", "안주 없이"], occasions=["피크닉·여행", "홈파티", "혼술"], companions=["친구", "혼자"],
        taste_metrics=WINE_METRICS((4, "꽤 달아요"), (2, "살짝 상큼해요"), (1, "가벼워요"), (3, "톡 쏴요"), (1, "순해요 · 5%")),
        serving=WINE_SERVING("4~6℃ 아주 차갑게", "아무 잔이나", "과일 · 디저트"), similar=["moscato", "asti"]),
        [("gs", 9900, 10, True), ("cu", 9900, 6, False), ("e24", 10500, 4, False)]),
    "rtd_highball": (dict(name="RTD 하이볼 6캔", category="칵테일", subcategory="하이볼", abv=7, volume_ml=2100, volume_label="350ml × 6캔", summary="깔끔한",
        description="가볍고 시원해서 여럿이 나눠 마시기 좋아요.", color="#00C0E8", popularity=88,
        tastes=["깔끔한", "톡 쏘는", "상큼한"], foods=["치킨·튀김", "피자·파스타", "고기", "매운 음식"], occasions=["홈파티", "모임·뒤풀이", "피크닉·여행"], companions=["친구", "동기·선후배"],
        taste_metrics=WINE_METRICS((2, "살짝 달아요"), (3, "레몬 향이 상큼해요"), (1, "가벼워요"), (4, "톡 쏴요"), (2, "순한 편 · 7%")),
        serving=WINE_SERVING("냉장고에서 차갑게", "얼음 잔", "치킨 · 튀김"), similar=["jim_beam"]),
        [("cu", 21000, 6, False), ("gs", 21500, 4, False)]),
    # ---------------- 위스키
    "jim_beam": (dict(name="짐빔 화이트", category="위스키", subcategory="버번", abv=40, volume_ml=700, badge="하이볼 입문용", summary="하이볼 입문용 · 달달한",
        description="바닐라·캐러멜 향이 나는 달달한 버번이에요. 탄산수만 있으면 하이볼로 가볍게 마시기 좋아서 위스키 입문용으로 많이 골라요.", color="#C55300", popularity=92,
        tastes=["달달한", "깔끔한"], foods=["치킨·튀김", "고기"], occasions=["홈파티", "모임·뒤풀이"], companions=["친구", "동기·선후배"], drink_methods=["하이볼", "온더락"],
        taste_metrics=WHISKY_METRICS((4, "달달해요"), (2, "가벼운 편"), (1, "거의 없어요"), (3, "적당해요")),
        pairings=[{"name": "탄산수", "where": "GS25 이대점", "key": "soda"}, {"name": "레몬", "where": "GS25 이대점", "key": "lemon"}, {"name": "얼음컵", "where": "GS25 이대점", "key": "ice"}, {"name": "콜라", "where": "CU 신촌역점", "key": "cola"}],
        similar=["jameson", "makers"]),
        [("gs", 29000, 5, False), ("wm", 27900, 7, False)]),
    "jameson": (dict(name="제임슨", category="위스키", subcategory="아이리시", abv=40, volume_ml=700, summary="하이볼 · 부드러운",
        description="부드럽고 가벼운 아이리시 위스키라 하이볼이나 진저에일과 잘 어울려요.", color="#34C759", popularity=78,
        tastes=["깔끔한", "순한"], foods=["치킨·튀김", "안주 없이"], occasions=["홈파티", "혼술"], companions=["친구", "혼자"], drink_methods=["하이볼", "온더락"],
        taste_metrics=WHISKY_METRICS((3, "살짝 달아요"), (2, "가벼운 편"), (1, "거의 없어요"), (2, "부드러워요")),
        pairings=[{"name": "탄산수", "where": "GS25 이대점", "key": "soda"}, {"name": "얼음컵", "where": "GS25 이대점", "key": "ice"}], similar=["jim_beam", "kakubin"]),
        [("wm", 35000, 4, False), ("e24", 36000, 2, False)]),
    "jw_black": (dict(name="조니워커 블랙 라벨", category="위스키", subcategory="스카치", abv=40, volume_ml=700, summary="온더락 · 스모키",
        description="은은한 스모키함과 꿀 향이 어우러진 블렌디드 스카치라 선물로도 많이 골라요.", color="#1E6EF4", popularity=74,
        tastes=["묵직한"], foods=["고기", "치즈·과일"], occasions=["선물", "모임·뒤풀이"], companions=["가족·부모님", "동기·선후배"], drink_methods=["온더락", "니트", "선물용"],
        taste_metrics=WHISKY_METRICS((2, "살짝 달아요"), (3, "적당해요"), (3, "은은해요"), (3, "적당해요")),
        pairings=[{"name": "얼음컵", "where": "GS25 이대점", "key": "ice"}], similar=["glenfiddich"]),
        [("wm", 49000, 3, False), ("cu", 52000, 1, False)]),
    "kakubin": (dict(name="산토리 가쿠빈", category="위스키", subcategory="재패니즈", abv=40, volume_ml=700, summary="하이볼 · 깔끔한",
        description="가볍고 깔끔해서 일본식 하이볼의 기본으로 쓰이는 위스키예요.", color="#00C3D0", popularity=86,
        tastes=["깔끔한"], foods=["치킨·튀김", "회·해산물"], occasions=["홈파티", "혼술"], companions=["친구", "혼자"], drink_methods=["하이볼"],
        taste_metrics=WHISKY_METRICS((2, "살짝 달아요"), (2, "가벼운 편"), (1, "거의 없어요"), (2, "부드러워요")),
        pairings=[{"name": "탄산수", "where": "GS25 이대점", "key": "soda"}, {"name": "레몬", "where": "GS25 이대점", "key": "lemon"}], similar=["jameson", "jim_beam"]),
        [("wm", 39000, 3, False), ("gs", 41000, 2, False)]),
    "glenfiddich": (dict(name="글렌피딕 12년", category="위스키", subcategory="싱글몰트", abv=40, volume_ml=700, summary="니트 · 과일향",
        description="서양배와 사과 향이 나는 싱글몰트라 처음 니트로 마셔 보기 좋아요.", color="#00C8B3", popularity=70,
        tastes=["깔끔한", "묵직한"], foods=["치즈·과일", "안주 없이"], occasions=["선물", "혼술"], companions=["혼자", "가족·부모님"], drink_methods=["니트", "선물용"],
        taste_metrics=WHISKY_METRICS((3, "살짝 달아요"), (3, "적당해요"), (1, "거의 없어요"), (3, "적당해요")),
        similar=["jw_black"]),
        [("wm", 69000, 2, False)]),
    "makers": (dict(name="메이커스 마크", category="위스키", subcategory="버번", abv=45, volume_ml=700, summary="온더락 · 바닐라",
        description="밀을 넣어 부드럽고 바닐라 향이 진한 버번이에요.", color="#FF383C", popularity=68,
        tastes=["달달한", "묵직한"], foods=["고기", "디저트"], occasions=["선물", "홈파티"], companions=["친구", "가족·부모님"], drink_methods=["온더락", "하이볼", "선물용"],
        taste_metrics=WHISKY_METRICS((4, "달달해요"), (3, "적당해요"), (1, "거의 없어요"), (3, "적당해요")),
        pairings=[{"name": "얼음컵", "where": "GS25 이대점", "key": "ice"}], similar=["jim_beam"]),
        [("wm", 55000, 3, False)]),
    # ---------------- 리큐르
    "kahlua": (dict(name="깔루아", category="리큐르", subcategory="커피", abv=16, volume_ml=700, badge="칵테일 베이스", summary="커피",
        description="달콤한 커피 향 리큐르예요. 우유만 있으면 바로 깔루아 밀크를 만들 수 있어서 홈파티 칵테일 입문용으로 좋아요.", color="#956D51", popularity=84,
        tastes=["달달한", "순한"], foods=["디저트", "안주 없이"], occasions=["홈파티", "혼술"], companions=["친구", "혼자"],
        pairings=[{"name": "우유", "where": "GS25 이대점", "key": "milk"}, {"name": "보드카", "where": "와인앤모어 신촌점", "key": "vodka"}, {"name": "에스프레소 샷", "where": "근처 카페 · 직접 준비"}, {"name": "얼음컵", "where": "GS25 이대점", "key": "ice"}],
        similar=["baileys"]),
        [("wm", 29000, 5, False), ("e24", 31000, 2, True), ("gs", 30000, 3, False)]),
    "baileys": (dict(name="베일리스", category="리큐르", subcategory="크림", abv=17, volume_ml=700, summary="크림",
        description="아이리시 크림 리큐르라 커피나 우유에 섞으면 디저트처럼 마실 수 있어요.", color="#AC7F5E", popularity=62,
        tastes=["달달한", "순한"], foods=["디저트"], occasions=["홈파티", "혼술", "선물"], companions=["친구", "연인"],
        pairings=[{"name": "우유", "where": "GS25 이대점", "key": "milk"}, {"name": "얼음컵", "where": "GS25 이대점", "key": "ice"}], similar=["kahlua"]),
        [("wm", 35000, 3, False)]),
    "aperol": (dict(name="아페롤", category="리큐르", subcategory="비터 오렌지", abv=11, volume_ml=700, summary="비터 오렌지",
        description="쌉싸름한 오렌지 향 리큐르라 스파클링 와인과 섞어 아페롤 스프리츠를 만들어요.", color="#FF8D28", popularity=60,
        tastes=["상큼한", "톡 쏘는"], foods=["피자·파스타", "치즈·과일"], occasions=["홈파티", "데이트"], companions=["친구", "연인"],
        pairings=[{"name": "프로세코", "where": "CU 신촌역점", "key": "prosecco"}, {"name": "탄산수", "where": "GS25 이대점", "key": "soda"}, {"name": "얼음컵", "where": "GS25 이대점", "key": "ice"}],
        similar=["campari"]),
        [("wm", 32000, 3, False)]),
    "campari": (dict(name="캄파리", category="리큐르", subcategory="비터", abv=25, volume_ml=700, summary="비터",
        description="쌉쌀한 허브 향 리큐르예요. 오렌지 주스만 섞어도 캄파리 오렌지가 돼요.", color="#E9152D", popularity=52,
        tastes=["깔끔한"], foods=["피자·파스타", "안주 없이"], occasions=["홈파티", "혼술"], companions=["친구", "혼자"],
        pairings=[{"name": "오렌지 주스", "where": "GS25 이대점", "key": "oj"}, {"name": "얼음컵", "where": "GS25 이대점", "key": "ice"}], similar=["aperol"]),
        [("wm", 33000, 2, False)]),
    "malibu": (dict(name="말리부", category="리큐르", subcategory="코코넛", abv=21, volume_ml=700, summary="코코넛",
        description="코코넛 향 럼 리큐르라 파인애플 주스와 섞으면 휴양지 느낌이 나요.", color="#54DFCB", popularity=55,
        tastes=["달달한"], foods=["치즈·과일", "안주 없이"], occasions=["피크닉·여행", "홈파티"], companions=["친구"],
        pairings=[{"name": "파인애플 주스", "where": "GS25 이대점", "key": "pineapple"}, {"name": "얼음컵", "where": "GS25 이대점", "key": "ice"}], similar=["kahlua"]),
        [("wm", 27000, 3, False), ("e24", 28000, 2, False)]),
    "cointreau": (dict(name="쿠앵트로", category="리큐르", subcategory="오렌지", abv=40, volume_ml=700, summary="오렌지",
        description="오렌지 껍질 향이 진한 리큐르로 마가리타·코스모폴리탄의 기본 재료예요.", color="#FF9230", popularity=48,
        tastes=["상큼한"], foods=["회·해산물", "안주 없이"], occasions=["홈파티"], companions=["친구"],
        similar=["aperol"]),
        [("wm", 45000, 2, False)]),
    "midori": (dict(name="미도리", category="리큐르", subcategory="멜론", abv=20, volume_ml=700, summary="멜론",
        description="일본 멜론 향의 초록빛 리큐르예요. 탄산수와 레몬만 섞어도 달콤상큼한 칵테일이 돼요.", color="#34C759", popularity=57,
        tastes=["달달한", "상큼한"], foods=["치즈·과일", "디저트", "안주 없이"], occasions=["홈파티", "피크닉·여행"], companions=["친구", "연인"],
        pairings=[{"name": "탄산수", "where": "GS25 이대점", "key": "soda"}, {"name": "레몬", "where": "GS25 이대점", "key": "lemon"}, {"name": "얼음컵", "where": "GS25 이대점", "key": "ice"}],
        similar=["pucker", "peachtree"]),
        [("wm", 32000, 3, False), ("e24", 33000, 2, False)]),
    "peachtree": (dict(name="피치트리", category="리큐르", subcategory="복숭아", abv=20, volume_ml=700, summary="복숭아",
        description="복숭아 향이 진한 리큐르라 오렌지 주스만 섞어도 퍼지 네이블이 완성돼요.", color="#FF9230", popularity=63,
        tastes=["달달한", "순한"], foods=["치즈·과일", "디저트", "피자·파스타"], occasions=["홈파티", "데이트", "피크닉·여행"], companions=["친구", "연인"],
        pairings=[{"name": "오렌지 주스", "where": "GS25 이대점", "key": "oj"}, {"name": "탄산수", "where": "GS25 이대점", "key": "soda"}, {"name": "얼음컵", "where": "GS25 이대점", "key": "ice"}],
        similar=["midori", "malibu"]),
        [("wm", 25000, 4, False), ("gs", 26000, 3, True)]),
    "pucker": (dict(name="사워 애플 퍼커", category="리큐르", subcategory="청사과", abv=15, volume_ml=700, summary="청사과",
        description="새콤한 청사과 맛 리큐르예요. 탄산수와 섞으면 애플 하이볼, 보드카와 섞으면 애플티니가 돼요.", color="#30D158", popularity=50,
        tastes=["상큼한", "달달한", "톡 쏘는"], foods=["치킨·튀김", "치즈·과일", "안주 없이"], occasions=["홈파티", "모임·뒤풀이"], companions=["친구", "동기·선후배"],
        pairings=[{"name": "탄산수", "where": "GS25 이대점", "key": "soda"}, {"name": "보드카", "where": "와인앤모어 신촌점", "key": "vodka"}, {"name": "얼음컵", "where": "GS25 이대점", "key": "ice"}],
        similar=["midori", "peachtree"]),
        [("wm", 23000, 3, False)]),
    # ---------------- 재료 (칵테일·하이볼용, 편의점 픽업)
    "milk": (dict(name="우유 500ml", category="재료", subcategory="우유", volume_ml=500, color="#8E8E93"), [("gs", 2200, 20, False), ("cu", 2300, 15, False), ("e24", 2300, 10, False)]),
    "ice": (dict(name="얼음컵", category="재료", subcategory="얼음", color="#5CB8FF"), [("gs", 1000, 30, False), ("cu", 1000, 30, False), ("e24", 1000, 20, False)]),
    "soda": (dict(name="탄산수 500ml", category="재료", subcategory="탄산수", volume_ml=500, color="#6DD9FF"), [("gs", 1500, 20, False), ("cu", 1500, 20, False), ("e24", 1600, 10, False)]),
    "lemon": (dict(name="레몬", category="재료", subcategory="과일", color="#FFD600"), [("gs", 1500, 10, False), ("e24", 1500, 5, False)]),
    "cola": (dict(name="콜라 500ml", category="재료", subcategory="음료", volume_ml=500, color="#3A3A3C"), [("cu", 2000, 20, False), ("gs", 2000, 20, False)]),
    "oj": (dict(name="오렌지 주스 1L", category="재료", subcategory="주스", volume_ml=1000, color="#FFA056"), [("gs", 3500, 8, False), ("cu", 3500, 6, False)]),
    "pineapple": (dict(name="파인애플 주스 1L", category="재료", subcategory="주스", volume_ml=1000, color="#FEDF43"), [("gs", 3500, 6, False)]),
    "vodka": (dict(name="보드카 (스미노프 레드)", category="재료", subcategory="보드카", abv=40, volume_ml=700, color="#AEAEB2"), [("wm", 22000, 5, False)]),
}

COCKTAILS = [
    dict(name="깔루아 밀크", base="kahlua", summary="깔루아 + 우유", difficulty="쉬움", minutes=2, abv_label="약 4%",
         description="커피 우유처럼 달달하고 부드러워서 술을 잘 못 마시는 친구도 좋아해요.",
         ingredients=[{"name": "깔루아", "amount": "30ml", "source": "이 술", "key": "kahlua"}, {"name": "우유", "amount": "90ml", "source": "편의점 픽업", "key": "milk"}, {"name": "얼음", "amount": "한 컵", "source": "편의점 픽업", "key": "ice"}],
         steps=["잔에 얼음을 가득 채워요.", "깔루아 30ml를 먼저 부어요.", "우유 90ml를 천천히 부어 층을 만든 뒤, 저어서 마셔요."], tip="우유 대신 두유나 아이스 라떼를 써도 맛있어요."),
    dict(name="블랙 러시안", base="kahlua", summary="보드카 + 깔루아", difficulty="쉬움", minutes=2, abv_label="약 25%",
         description="커피 향이 진하고 묵직한 클래식 칵테일이에요.",
         ingredients=[{"name": "보드카", "amount": "40ml", "source": "주류전문점", "key": "vodka"}, {"name": "깔루아", "amount": "20ml", "source": "이 술", "key": "kahlua"}, {"name": "얼음", "amount": "한 컵", "source": "편의점 픽업", "key": "ice"}],
         steps=["잔에 얼음을 채워요.", "보드카 40ml와 깔루아 20ml를 부어요.", "가볍게 저어서 마셔요."], tip="우유를 더하면 화이트 러시안이 돼요."),
    dict(name="에스프레소 마티니", base="kahlua", summary="보드카 + 깔루아 + 에스프레소", difficulty="보통", minutes=5, abv_label="약 15%",
         description="진한 커피 거품이 올라가는 디저트 칵테일이에요.",
         ingredients=[{"name": "보드카", "amount": "40ml", "source": "주류전문점", "key": "vodka"}, {"name": "깔루아", "amount": "20ml", "source": "이 술", "key": "kahlua"}, {"name": "에스프레소", "amount": "1샷", "source": "직접 준비"}, {"name": "얼음", "amount": "한 컵", "source": "편의점 픽업", "key": "ice"}],
         steps=["쉐이커(또는 뚜껑 있는 병)에 얼음을 넣어요.", "보드카, 깔루아, 식힌 에스프레소를 넣어요.", "10초 이상 세게 흔든 뒤 거품째 따라요."], tip="쉐이커가 없으면 텀블러로 흔들어도 돼요."),
    dict(name="짐빔 하이볼", base="jim_beam", summary="짐빔 1 : 탄산수 3 + 레몬", difficulty="쉬움", minutes=1, abv_label="약 9%",
         description="가장 기본적인 버번 하이볼. 레몬 한 조각이면 충분해요.",
         ingredients=[{"name": "짐빔 화이트", "amount": "45ml", "source": "이 술", "key": "jim_beam"}, {"name": "탄산수", "amount": "135ml", "source": "편의점 픽업", "key": "soda"}, {"name": "레몬", "amount": "1조각", "source": "편의점 픽업", "key": "lemon"}, {"name": "얼음", "amount": "한 컵", "source": "편의점 픽업", "key": "ice"}],
         steps=["잔에 얼음을 가득 채워요.", "짐빔 45ml를 붓고 한 번 저어요.", "탄산수를 벽을 타고 천천히 붓고 레몬을 올려요."], tip="탄산이 빠지지 않게 마지막엔 한 번만 살짝 저어요."),
    dict(name="위스키 콕", base="jim_beam", summary="짐빔 + 콜라", difficulty="쉬움", minutes=1, abv_label="약 10%",
         description="달달한 콜라와 버번의 조합이라 누구나 편하게 마셔요.",
         ingredients=[{"name": "짐빔 화이트", "amount": "45ml", "source": "이 술", "key": "jim_beam"}, {"name": "콜라", "amount": "135ml", "source": "편의점 픽업", "key": "cola"}, {"name": "얼음", "amount": "한 컵", "source": "편의점 픽업", "key": "ice"}],
         steps=["잔에 얼음을 채워요.", "짐빔 45ml를 부어요.", "콜라를 채우고 가볍게 저어요."], tip="레몬 한 조각을 짜 넣으면 더 상큼해요."),
    dict(name="온더락", base="jim_beam", summary="큰 얼음 하나에 30ml · 천천히 녹여 마셔요", difficulty="쉬움", minutes=1, abv_label="약 35%",
         description="얼음이 녹으면서 향이 천천히 풀려요.",
         ingredients=[{"name": "짐빔 화이트", "amount": "30ml", "source": "이 술", "key": "jim_beam"}, {"name": "얼음", "amount": "큰 얼음 1개", "source": "편의점 픽업", "key": "ice"}],
         steps=["잔에 큰 얼음을 하나 넣어요.", "위스키 30ml를 부어요.", "천천히 녹여 가며 마셔요."], tip=""),
    dict(name="아페롤 스프리츠", base="aperol", summary="아페롤 + 프로세코 + 탄산수", difficulty="쉬움", minutes=2, abv_label="약 8%",
         description="쌉싸름하고 상큼한 오렌지빛 칵테일이라 식전주로 좋아요.",
         ingredients=[{"name": "아페롤", "amount": "60ml", "source": "이 술", "key": "aperol"}, {"name": "프로세코", "amount": "90ml", "source": "편의점 픽업", "key": "prosecco"}, {"name": "탄산수", "amount": "30ml", "source": "편의점 픽업", "key": "soda"}, {"name": "얼음", "amount": "한 컵", "source": "편의점 픽업", "key": "ice"}],
         steps=["와인잔에 얼음을 채워요.", "프로세코, 아페롤, 탄산수 순서로 부어요.", "오렌지 조각이 있으면 올려요."], tip="비율은 3 : 2 : 1로 기억하면 쉬워요."),
    dict(name="캄파리 오렌지", base="campari", summary="캄파리 + 오렌지 주스", difficulty="쉬움", minutes=1, abv_label="약 7%",
         description="쌉쌀한 캄파리를 오렌지 주스가 부드럽게 감싸 줘요.",
         ingredients=[{"name": "캄파리", "amount": "40ml", "source": "이 술", "key": "campari"}, {"name": "오렌지 주스", "amount": "120ml", "source": "편의점 픽업", "key": "oj"}, {"name": "얼음", "amount": "한 컵", "source": "편의점 픽업", "key": "ice"}],
         steps=["잔에 얼음을 채워요.", "캄파리 40ml를 부어요.", "오렌지 주스를 채우고 저어요."], tip=""),
    dict(name="말리부 파인애플", base="malibu", summary="말리부 + 파인애플 주스", difficulty="쉬움", minutes=1, abv_label="약 6%",
         description="코코넛과 파인애플이 만나 휴양지 느낌이 나요.",
         ingredients=[{"name": "말리부", "amount": "40ml", "source": "이 술", "key": "malibu"}, {"name": "파인애플 주스", "amount": "120ml", "source": "편의점 픽업", "key": "pineapple"}, {"name": "얼음", "amount": "한 컵", "source": "편의점 픽업", "key": "ice"}],
         steps=["잔에 얼음을 채워요.", "말리부 40ml를 부어요.", "파인애플 주스를 채우고 저어요."], tip=""),
    dict(name="베일리스 라떼", base="baileys", summary="베일리스 + 우유", difficulty="쉬움", minutes=2, abv_label="약 5%",
         description="부드러운 크림 리큐르를 우유에 타서 디저트처럼 마셔요.",
         ingredients=[{"name": "베일리스", "amount": "40ml", "source": "이 술", "key": "baileys"}, {"name": "우유", "amount": "120ml", "source": "편의점 픽업", "key": "milk"}, {"name": "얼음", "amount": "한 컵", "source": "편의점 픽업", "key": "ice"}],
         steps=["잔에 얼음을 채워요.", "베일리스 40ml를 부어요.", "우유를 채우고 저어요."], tip="따뜻한 커피에 섞어도 좋아요."),
    dict(name="미도리 사워", base="midori", summary="미도리 + 레몬 + 탄산수", difficulty="쉬움", minutes=2, abv_label="약 7%",
         description="초록빛이 예쁜 달콤상큼한 멜론 칵테일이에요.",
         ingredients=[{"name": "미도리", "amount": "45ml", "source": "이 술", "key": "midori"}, {"name": "레몬", "amount": "1/2개 즙", "source": "편의점 픽업", "key": "lemon"}, {"name": "탄산수", "amount": "90ml", "source": "편의점 픽업", "key": "soda"}, {"name": "얼음", "amount": "한 컵", "source": "편의점 픽업", "key": "ice"}],
         steps=["잔에 얼음을 가득 채워요.", "미도리 45ml와 레몬즙을 넣고 저어요.", "탄산수를 천천히 채워요."], tip="레몬즙 양으로 새콤한 정도를 조절해요."),
    dict(name="퍼지 네이블", base="peachtree", summary="피치트리 + 오렌지 주스", difficulty="쉬움", minutes=1, abv_label="약 6%",
         description="복숭아와 오렌지가 만난 달달한 칵테일이라 처음 마시는 친구도 좋아해요.",
         ingredients=[{"name": "피치트리", "amount": "45ml", "source": "이 술", "key": "peachtree"}, {"name": "오렌지 주스", "amount": "120ml", "source": "편의점 픽업", "key": "oj"}, {"name": "얼음", "amount": "한 컵", "source": "편의점 픽업", "key": "ice"}],
         steps=["잔에 얼음을 채워요.", "피치트리 45ml를 부어요.", "오렌지 주스를 채우고 저어요."], tip="탄산수를 조금 더하면 더 가볍게 마실 수 있어요."),
    dict(name="피치 하이볼", base="peachtree", summary="피치트리 + 탄산수 + 레몬", difficulty="쉬움", minutes=1, abv_label="약 5%",
         description="복숭아 향이 살짝 나는 가벼운 하이볼이에요.",
         ingredients=[{"name": "피치트리", "amount": "40ml", "source": "이 술", "key": "peachtree"}, {"name": "탄산수", "amount": "120ml", "source": "편의점 픽업", "key": "soda"}, {"name": "레몬", "amount": "1조각", "source": "편의점 픽업", "key": "lemon"}, {"name": "얼음", "amount": "한 컵", "source": "편의점 픽업", "key": "ice"}],
         steps=["잔에 얼음을 채워요.", "피치트리 40ml를 부어요.", "탄산수를 천천히 채우고 레몬을 올려요."], tip=""),
    dict(name="애플 하이볼", base="pucker", summary="퍼커 + 탄산수", difficulty="쉬움", minutes=1, abv_label="약 5%",
         description="새콤한 청사과 맛이 톡 쏘는 탄산과 잘 어울려요.",
         ingredients=[{"name": "사워 애플 퍼커", "amount": "45ml", "source": "이 술", "key": "pucker"}, {"name": "탄산수", "amount": "120ml", "source": "편의점 픽업", "key": "soda"}, {"name": "얼음", "amount": "한 컵", "source": "편의점 픽업", "key": "ice"}],
         steps=["잔에 얼음을 채워요.", "퍼커 45ml를 부어요.", "탄산수를 천천히 채워요."], tip=""),
    dict(name="애플티니", base="pucker", summary="보드카 + 퍼커", difficulty="보통", minutes=3, abv_label="약 20%",
         description="새콤달콤한 청사과 마티니예요.",
         ingredients=[{"name": "보드카", "amount": "30ml", "source": "주류전문점", "key": "vodka"}, {"name": "사워 애플 퍼커", "amount": "30ml", "source": "이 술", "key": "pucker"}, {"name": "얼음", "amount": "한 컵", "source": "편의점 픽업", "key": "ice"}],
         steps=["쉐이커(또는 뚜껑 있는 병)에 얼음을 넣어요.", "보드카와 퍼커를 넣고 10초 흔들어요.", "얼음을 거르고 잔에 따라요."], tip="잔을 냉동실에 미리 넣어 두면 더 시원해요."),
]

THEMES = [
    dict(title="연말 홈파티 스파클링 모음", subtitle="피자·파스타랑 잘 맞는 8병",
         description="피자·파스타와 잘 맞고, 와인을 처음 마시는 친구도 부담 없는 스파클링만 골랐어요.",
         keys=["moscato", "asti", "rose_moscato", "peach", "prosecco", "cava", "sparkling_rose", "rose_sparkling"], color="#FF8D28"),
    dict(title="하이볼 입문 세트", subtitle="탄산수만 있으면 되는 위스키",
         description="편의점 탄산수와 레몬만 있으면 바로 만들 수 있는 위스키를 모았어요.",
         keys=["jim_beam", "kakubin", "jameson", "rtd_highball"], color="#00C0E8"),
    dict(title="홈카페 칵테일", subtitle="우유만 있으면 완성",
         description="커피·크림 리큐르로 디저트 같은 칵테일을 만들어 보세요.",
         keys=["kahlua", "baileys"], color="#956D51"),
    dict(title="과일향 리큐르 칵테일", subtitle="주스·탄산수만 있으면 완성",
         description="멜론, 복숭아, 청사과, 코코넛 향 리큐르로 편의점 재료만 더해 만드는 칵테일이에요.",
         keys=["midori", "peachtree", "pucker", "malibu"], color="#34C759"),
    dict(title="부모님 선물용", subtitle="실패 없는 선물 술",
         description="포장해서 드리기 좋은 묵직한 레드와 위스키예요.",
         keys=["cabernet", "malbec", "jw_black", "glenfiddich"], color="#6155F5"),
]


# 상품 사진 (frontend/public/img/bottles). 와인은 한 장의 사진을 색만 바꿔 나눠 씀.
IMAGES = {
    "moscato": "wine_moscato", "asti": "wine_asti", "sauvignon": "wine_sauvignon", "prosecco": "wine_prosecco",
    "cava": "wine_sparkling", "peach": "wine_peach", "sparkling_rose": "wine_rose", "rose_sparkling": "wine_rose_light",
    "rose_moscato": "wine_rose_moscato", "cabernet": "wine_red", "malbec": "wine_malbec",
    "jim_beam": "jimbeam", "kahlua": "kahlua", "baileys": "baileys", "malibu": "malibu",
    "midori": "midori", "peachtree": "peachtree", "pucker": "pucker",
}


def seed(db: Session) -> None:
    """비어 있으면 전부 넣고, 이미 데이터가 있으면 빠진 것만 추가하고 사진 경로를 맞춘다."""
    stores = {k: db.scalar(select(Store).where(Store.name == v["name"])) for k, v in STORES.items()}
    for k, v in STORES.items():
        if stores[k] is None:
            stores[k] = Store(**v)
            db.add(stores[k])

    products: dict[str, Product] = {}
    created: set[str] = set()
    for key, (fields, _) in PRODUCTS.items():
        p = db.scalar(select(Product).where(Product.name == fields["name"]))
        if p is None:
            f = dict(fields)
            f.pop("similar", None)
            p = Product(**f)
            db.add(p)
            created.add(key)
        p.image = f"/img/bottles/{IMAGES[key]}.png" if key in IMAGES else ""
        products[key] = p
    db.flush()

    def pid(key: str | None):
        return products[key].id if key and key in products else None

    for key in created:
        fields, inv = PRODUCTS[key]
        p = products[key]
        p.similar_ids = [pid(k) for k in fields.get("similar", []) if pid(k)]
        p.pairings = [{"name": x["name"], "where": x["where"], "product_id": pid(x.get("key"))} for x in fields.get("pairings", [])]
        for s, price, stock, deal in inv:
            db.add(Inventory(store_id=stores[s].id, product_id=p.id, price=price, stock=stock, is_deal=deal))

    for c in COCKTAILS:
        if db.scalar(select(Cocktail.id).where(Cocktail.name == c["name"])):
            continue
        c = dict(c)
        base = c.pop("base")
        c["ingredients"] = [{"name": i["name"], "amount": i["amount"], "source": i["source"], "product_id": pid(i.get("key"))} for i in c["ingredients"]]
        db.add(Cocktail(base_product_id=pid(base), **c))

    for t in THEMES:
        if db.scalar(select(Theme.id).where(Theme.title == t["title"])):
            continue
        t = dict(t)
        keys = t.pop("keys")
        db.add(Theme(product_ids=[pid(k) for k in keys], **t))
    db.commit()
