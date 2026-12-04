"""Seed data for the Jan(잔) prototype.

Everything here mirrors the Figma wireframe "Jan(잔) 와이어프레임".
Prices and some ABV values are sample values for the prototype, not real retail data.
This module has no third-party imports so it can be tested on its own.
"""

CATEGORIES = {
    "wine": {"label": "와인", "image": "/images/bottles/wine_sauvignon.png"},
    "whisky": {"label": "위스키", "image": "/images/bottles/jimbeam.png"},
    "liqueur": {"label": "리큐르", "image": "/images/bottles/kahlua.png"},
}

# Chip options on the 맞춤 추천 (02) screen, in the same order as the wireframe.
OPTIONS = {
    "who": {"label": "누구와", "limit": 1, "items": ["혼자", "친구", "연인", "가족·부모님", "동기·선후배"]},
    "occasion": {"label": "어떤 자리", "limit": 1, "items": ["홈파티", "생일·기념일", "데이트", "혼술", "선물", "피크닉·여행", "모임·뒤풀이"]},
    "foods": {"label": "어떤 음식", "limit": 2, "items": ["고기", "회·해산물", "치킨·튀김", "피자·파스타", "매운 음식", "치즈·과일", "디저트", "안주 없이"]},
    "budget": {"label": "예산 (1병)", "limit": 1, "items": ["~1만", "1~2만", "2~3만", "3~5만", "5만 이상"]},
    "tastes": {"label": "선호 맛", "limit": 2, "items": ["달달한", "상큼한", "깔끔한", "묵직한", "톡 쏘는", "순한"]},
}
DEFAULT_SELECTION = {"who": "친구", "occasion": "홈파티", "foods": ["피자·파스타"], "budget": "2~3만", "tastes": ["달달한"]}

TASTE_TAGS = ["달달한", "상큼한", "깔끔한", "묵직한", "톡 쏘는", "순한", "스모키"]
WHISKY_STYLES = ["하이볼", "온더락", "니트", "선물용"]

W = "/images/bottles/"

DRINKS = [
    # ---------------- 와인 ----------------
    dict(slug="moscato-dasti", name="모스카토 다스티", category="wine", subtype="화이트", abv=5.5, volume_ml=750, price=19000,
         image=W + "wine_moscato.png", badge="실패 없는 선택",
         why="달달하고 순해서 와인을 처음 마시는 친구들도 부담 없이 마실 수 있어요. 피자랑도 잘 어울려요.",
         tags=["친구", "연인", "홈파티", "생일·기념일", "데이트", "피크닉·여행", "피자·파스타", "치즈·과일", "디저트", "달달한", "순한", "톡 쏘는"],
         taste={"단맛": 4, "산미": 3, "바디": 1, "탄산": 2, "도수": 1},
         serve={"온도": "6~8℃ 차갑게", "잔": "화이트 와인잔", "음식": "피자 · 과일"}),
    dict(slug="cava-brut", name="까바 브뤼", category="wine", subtype="스파클링", abv=11.5, volume_ml=750, price=21000,
         image=W + "wine_sparkling.png", badge="건배용",
         why="드라이하고 기포가 섬세해서 첫 잔 건배용으로 좋아요. 튀김이나 해산물의 기름기를 깔끔하게 잡아줘요.",
         tags=["친구", "홈파티", "모임·뒤풀이", "생일·기념일", "회·해산물", "치킨·튀김", "상큼한", "깔끔한", "톡 쏘는"],
         taste={"단맛": 1, "산미": 4, "바디": 2, "탄산": 4, "도수": 3},
         serve={"온도": "6~8℃ 차갑게", "잔": "플루트 잔", "음식": "튀김 · 해산물"}),
    dict(slug="prosecco", name="프로세코", category="wine", subtype="스파클링", abv=11.0, volume_ml=750, price=18900,
         image=W + "wine_sparkling.png", badge="가성비",
         why="사과·배 향이 상큼하고 가볍게 톡 쏴요. 2만 원 안쪽으로 분위기 내기 좋은 스파클링이에요.",
         tags=["친구", "연인", "홈파티", "데이트", "피크닉·여행", "치즈·과일", "피자·파스타", "상큼한", "톡 쏘는", "깔끔한"],
         taste={"단맛": 2, "산미": 3, "바디": 1, "탄산": 4, "도수": 3},
         serve={"온도": "6~8℃ 차갑게", "잔": "화이트 와인잔", "음식": "치즈 · 과일"}),
    dict(slug="rose-sparkling", name="로제 스파클링", category="wine", subtype="로제", abv=11.0, volume_ml=750, price=23000,
         image=W + "wine_rose.png", badge="기념일",
         why="핑크빛이라 사진이 예쁘고 딸기 향이 은은해요. 생일이나 기념일 케이크와 잘 맞아요.",
         tags=["연인", "데이트", "생일·기념일", "선물", "홈파티", "디저트", "치즈·과일", "달달한", "상큼한", "톡 쏘는"],
         taste={"단맛": 3, "산미": 3, "바디": 2, "탄산": 3, "도수": 3},
         serve={"온도": "6~8℃ 차갑게", "잔": "플루트 잔", "음식": "케이크 · 딸기"}),
    dict(slug="russian-jack-sauvignon", name="러시안 잭 소비뇽 블랑", category="wine", subtype="화이트", abv=13.0, volume_ml=750, price=22000,
         image=W + "wine_sauvignon.png", badge=None,
         why="풀내음과 자몽 향이 산뜻한 뉴질랜드 화이트예요. 회나 해산물과 깔끔하게 어울려요.",
         tags=["혼자", "친구", "혼술", "모임·뒤풀이", "회·해산물", "치킨·튀김", "상큼한", "깔끔한"],
         taste={"단맛": 1, "산미": 4, "바디": 2, "탄산": 0, "도수": 3},
         serve={"온도": "8~10℃ 시원하게", "잔": "화이트 와인잔", "음식": "회 · 해산물"}),
    dict(slug="cabernet-sauvignon", name="까베르네 소비뇽", category="wine", subtype="레드", abv=13.5, volume_ml=750, price=25000,
         image=W + "wine_red.png", badge="고기랑",
         why="묵직하고 떫은 맛이 있어서 스테이크나 삼겹살 같은 고기 요리와 잘 맞아요.",
         tags=["가족·부모님", "동기·선후배", "모임·뒤풀이", "선물", "고기", "치즈·과일", "묵직한"],
         taste={"단맛": 1, "산미": 3, "바디": 5, "탄산": 0, "도수": 4},
         serve={"온도": "16~18℃ 상온", "잔": "레드 와인잔", "음식": "스테이크 · 삼겹살"}),
    dict(slug="malbec", name="말벡", category="wine", subtype="레드", abv=14.0, volume_ml=750, price=27000,
         image=W + "wine_red.png", badge=None,
         why="잘 익은 자두 향에 부드럽게 묵직해요. 양념 고기나 매운 음식도 받아줘요.",
         tags=["가족·부모님", "모임·뒤풀이", "동기·선후배", "고기", "매운 음식", "묵직한"],
         taste={"단맛": 2, "산미": 2, "바디": 4, "탄산": 0, "도수": 4},
         serve={"온도": "16~18℃ 상온", "잔": "레드 와인잔", "음식": "양념 고기"}),
    dict(slug="asti-spumante", name="아스티 스푸만테", category="wine", subtype="스파클링", abv=7.0, volume_ml=750, price=17000,
         image=W + "wine_sparkling.png", badge=None,
         why="모스카토로 만든 달달한 스파클링이에요. 도수가 낮아서 디저트와 가볍게 즐기기 좋아요.",
         tags=["친구", "연인", "홈파티", "생일·기념일", "디저트", "치즈·과일", "달달한", "톡 쏘는", "순한"],
         taste={"단맛": 4, "산미": 2, "바디": 1, "탄산": 4, "도수": 2},
         serve={"온도": "6~8℃ 차갑게", "잔": "플루트 잔", "음식": "디저트"}),
    dict(slug="rose-moscato", name="로제 모스카토", category="wine", subtype="로제", abv=6.0, volume_ml=750, price=20000,
         image=W + "wine_rose.png", badge=None,
         why="모스카토의 달달함에 베리 향이 더해졌어요. 피자, 파스타와 가볍게 마시기 좋아요.",
         tags=["연인", "친구", "데이트", "홈파티", "디저트", "피자·파스타", "달달한", "순한"],
         taste={"단맛": 4, "산미": 2, "바디": 1, "탄산": 2, "도수": 1},
         serve={"온도": "6~8℃ 차갑게", "잔": "화이트 와인잔", "음식": "피자 · 디저트"}),
    # ---------------- 위스키 ----------------
    dict(slug="jim-beam-white", name="짐빔 화이트", category="whisky", subtype="버번", abv=40.0, volume_ml=700, price=29000,
         image=W + "jimbeam.png", badge="하이볼 입문용", note="하이볼 입문용 · 달달한",
         why="바닐라·캐러멜 향이 나는 달달한 버번이에요. 탄산수만 있으면 하이볼로 가볍게 마시기 좋아서 위스키 입문용으로 많이 골라요.",
         tags=["혼자", "친구", "동기·선후배", "혼술", "모임·뒤풀이", "치킨·튀김", "고기", "피자·파스타", "달달한", "깔끔한", "하이볼", "온더락"],
         taste={"단맛": 4, "바디": 2, "스모키": 1, "알코올 감": 3}),
    dict(slug="jameson", name="제임슨", category="whisky", subtype="아이리시", abv=40.0, volume_ml=700, price=35000,
         image=None, badge=None, note="하이볼 · 부드러운",
         why="부드럽고 가벼운 아이리시 위스키예요. 진저에일이나 탄산수와 섞어 마시기 좋아요.",
         tags=["혼자", "친구", "혼술", "치킨·튀김", "깔끔한", "순한", "하이볼"],
         taste={"단맛": 3, "바디": 2, "스모키": 1, "알코올 감": 2}),
    dict(slug="johnnie-walker-black", name="조니워커 블랙 라벨", category="whisky", subtype="스카치", abv=40.0, volume_ml=700, price=49000,
         image=None, badge="선물용", note="온더락 · 스모키",
         why="스모키한 향이 은은하게 남는 스카치예요. 선물용으로 무난하고 온더락으로 마시기 좋아요.",
         tags=["가족·부모님", "선물", "고기", "묵직한", "스모키", "온더락", "선물용"],
         taste={"단맛": 2, "바디": 4, "스모키": 4, "알코올 감": 3}),
    dict(slug="suntory-kakubin", name="산토리 가쿠빈", category="whisky", subtype="재패니즈", abv=40.0, volume_ml=700, price=39000,
         image=None, badge=None, note="하이볼 · 깔끔한",
         why="일본 하이볼의 기본 위스키예요. 깔끔하고 가벼워서 튀김이나 회와 잘 맞아요.",
         tags=["친구", "동기·선후배", "모임·뒤풀이", "치킨·튀김", "회·해산물", "깔끔한", "하이볼"],
         taste={"단맛": 2, "바디": 2, "스모키": 1, "알코올 감": 2}),
    dict(slug="glenfiddich-12", name="글렌피딕 12년", category="whisky", subtype="싱글몰트", abv=40.0, volume_ml=700, price=69000,
         image=None, badge="선물용", note="니트 · 과일향",
         why="배와 사과 같은 과일 향이 나는 싱글몰트예요. 그대로(니트) 천천히 마시기 좋아요.",
         tags=["가족·부모님", "선물", "치즈·과일", "묵직한", "니트", "선물용"],
         taste={"단맛": 3, "바디": 3, "스모키": 1, "알코올 감": 4}),
    dict(slug="makers-mark", name="메이커스 마크", category="whisky", subtype="버번", abv=45.0, volume_ml=700, price=55000,
         image=None, badge=None, note="온더락 · 바닐라",
         why="밀을 넣어 부드럽고 달달한 버번이에요. 큰 얼음 하나 넣은 온더락으로 마시기 좋아요.",
         tags=["가족·부모님", "선물", "고기", "달달한", "묵직한", "온더락", "선물용"],
         taste={"단맛": 4, "바디": 4, "스모키": 1, "알코올 감": 4}),
    # ---------------- 리큐르 ----------------
    dict(slug="kahlua", name="깔루아", category="liqueur", subtype="커피", abv=16.0, volume_ml=700, price=29000,
         image=W + "kahlua.png", badge="칵테일 베이스",
         why="달콤한 커피 향 리큐르예요. 우유만 있으면 바로 깔루아 밀크를 만들 수 있어서 홈파티 칵테일 입문용으로 좋아요.",
         tags=["친구", "연인", "홈파티", "혼술", "디저트", "달달한", "순한"],
         taste={"단맛": 5, "쓴맛": 2, "바디": 3, "도수": 2}),
    dict(slug="baileys", name="베일리스", category="liqueur", subtype="크림", abv=17.0, volume_ml=700, price=35000,
         image=W + "baileys.png", badge=None,
         why="위스키에 크림을 섞은 부드러운 리큐르예요. 얼음만 넣어도, 라떼에 섞어도 맛있어요.",
         tags=["연인", "혼자", "혼술", "선물", "디저트", "달달한", "순한"],
         taste={"단맛": 5, "쓴맛": 1, "바디": 4, "도수": 2}),
    dict(slug="peachtree", name="피치트리", category="liqueur", subtype="복숭아", abv=20.0, volume_ml=700, price=25000,
         image=W + "peachtree.png", badge=None,
         why="잘 익은 복숭아 향 리큐르예요. 오렌지 주스만 섞으면 퍼지 네이블이 돼요.",
         tags=["친구", "홈파티", "피크닉·여행", "치킨·튀김", "달달한", "상큼한"],
         taste={"단맛": 4, "쓴맛": 0, "바디": 2, "도수": 2}),
    dict(slug="sour-apple-pucker", name="사워 애플 퍼커", category="liqueur", subtype="사과", abv=15.0, volume_ml=700, price=23000,
         image=W + "pucker.png", badge=None,
         why="새콤한 청사과 맛 리큐르예요. 보드카와 섞으면 애플 마티니가 돼요.",
         tags=["친구", "홈파티", "모임·뒤풀이", "상큼한", "달달한"],
         taste={"단맛": 4, "쓴맛": 0, "바디": 1, "도수": 2}),
    dict(slug="malibu", name="말리부", category="liqueur", subtype="코코넛", abv=21.0, volume_ml=700, price=27000,
         image=W + "malibu.png", badge=None,
         why="코코넛 향 럼이에요. 파인애플 주스와 섞으면 여름 휴양지 느낌이 나요.",
         tags=["친구", "연인", "홈파티", "피크닉·여행", "달달한"],
         taste={"단맛": 4, "쓴맛": 0, "바디": 2, "도수": 2}),
    dict(slug="midori", name="미도리", category="liqueur", subtype="멜론", abv=20.0, volume_ml=700, price=32000,
         image=W + "midori.png", badge=None,
         why="초록빛 멜론 리큐르예요. 레몬즙과 탄산수를 더한 미도리 사워가 대표 칵테일이에요.",
         tags=["친구", "홈파티", "생일·기념일", "달달한", "상큼한"],
         taste={"단맛": 5, "쓴맛": 0, "바디": 2, "도수": 2}),
]

STORES = [
    dict(key="gs25", name="GS25 이대점", address="서대문구 이화여대길 52", hours="07:00 ~ 23:00", walk="도보 4분 · 350m", distance_m=350, map_x=0.62, map_y=0.38),
    dict(key="cu", name="CU 신촌역점", address="서대문구 신촌 일대", hours="00:00 ~ 24:00", walk="도보 2분 · 200m", distance_m=200, map_x=0.40, map_y=0.55),
    dict(key="emart24", name="이마트24 이대점", address="서대문구 대현동 일대", hours="08:00 ~ 24:00", walk="도보 5분 · 500m", distance_m=500, map_x=0.72, map_y=0.62),
    dict(key="winenmore", name="와인앤모어 신촌점", address="서대문구 신촌 일대", hours="11:00 ~ 22:00", walk="도보 9분 · 800m", distance_m=800, map_x=0.25, map_y=0.30),
]

# (store key, drink slug, price, qty)
STOCK = [
    ("gs25", "moscato-dasti", 19000, 6), ("gs25", "prosecco", 18900, 3), ("gs25", "rose-sparkling", 23000, 2),
    ("gs25", "jim-beam-white", 29000, 4), ("gs25", "kahlua", 29900, 2), ("gs25", "malibu", 27000, 3),
    ("cu", "moscato-dasti", 19500, 2), ("cu", "prosecco", 18500, 4), ("cu", "jim-beam-white", 28500, 5),
    ("cu", "suntory-kakubin", 39000, 2), ("cu", "peachtree", 24500, 3), ("cu", "malibu", 26500, 2),
    ("emart24", "moscato-dasti", 18900, 3), ("emart24", "cava-brut", 21000, 2), ("emart24", "kahlua", 31000, 2),
    ("emart24", "baileys", 34900, 2), ("emart24", "jameson", 35000, 3), ("emart24", "midori", 32000, 1),
    ("winenmore", "moscato-dasti", 18000, 8), ("winenmore", "cava-brut", 19900, 5), ("winenmore", "prosecco", 17900, 6),
    ("winenmore", "rose-sparkling", 21900, 4), ("winenmore", "russian-jack-sauvignon", 22000, 5),
    ("winenmore", "cabernet-sauvignon", 24000, 6), ("winenmore", "malbec", 26000, 4), ("winenmore", "asti-spumante", 16500, 5),
    ("winenmore", "rose-moscato", 19500, 4), ("winenmore", "jim-beam-white", 27900, 6), ("winenmore", "jameson", 33900, 4),
    ("winenmore", "johnnie-walker-black", 47000, 3), ("winenmore", "suntory-kakubin", 37900, 3),
    ("winenmore", "glenfiddich-12", 66000, 2), ("winenmore", "makers-mark", 52000, 2), ("winenmore", "kahlua", 29000, 5),
    ("winenmore", "baileys", 33000, 4), ("winenmore", "peachtree", 24000, 3), ("winenmore", "sour-apple-pucker", 23000, 3),
    ("winenmore", "malibu", 26000, 4), ("winenmore", "midori", 31000, 3),
]

# Where you can pick up non-alcoholic ingredients (shown on recipe/detail pages).
INGREDIENT_WHERE = {
    "우유": "GS25 이대점", "얼음": "GS25 이대점", "얼음컵": "GS25 이대점", "탄산수": "GS25 이대점", "레몬": "GS25 이대점",
    "레몬즙": "GS25 이대점", "아이스 라떼": "GS25 이대점", "콜라": "CU 신촌역점", "오렌지 주스": "CU 신촌역점",
    "파인애플 주스": "CU 신촌역점", "보드카": "와인앤모어 신촌점", "에스프레소 샷": "근처 카페 · 직접 준비",
}

COCKTAILS = [
    dict(slug="kahlua-milk", name="깔루아 밀크", base="kahlua", difficulty="쉬움", minutes=2, abv_label="약 4%",
         description="커피 우유처럼 달달하고 부드러워서 술을 잘 못 마시는 친구도 좋아해요.",
         ingredients=[("깔루아", "30ml", "kahlua"), ("우유", "90ml", None), ("얼음", "한 컵", None)],
         steps=["잔에 얼음을 가득 채워요.", "깔루아 30ml를 먼저 부어요.", "우유 90ml를 천천히 부어 층을 만든 뒤, 저어서 마셔요."],
         tip="우유 대신 두유나 아이스 라떼를 써도 맛있어요."),
    dict(slug="black-russian", name="블랙 러시안", base="kahlua", difficulty="쉬움", minutes=2, abv_label="약 30%",
         description="보드카에 깔루아를 더한 짧고 진한 칵테일이에요. 도수가 높으니 천천히 마셔요.",
         ingredients=[("보드카", "40ml", None), ("깔루아", "20ml", "kahlua"), ("얼음", "한 컵", None)],
         steps=["작은 잔에 얼음을 채워요.", "보드카 40ml와 깔루아 20ml를 붓고 저어요."],
         tip="우유를 더하면 화이트 러시안이 돼요."),
    dict(slug="espresso-martini", name="에스프레소 마티니", base="kahlua", difficulty="보통", minutes=5, abv_label="약 15%",
         description="진한 커피 향과 거품이 매력적인 디저트 칵테일이에요.",
         ingredients=[("보드카", "40ml", None), ("깔루아", "20ml", "kahlua"), ("에스프레소 샷", "30ml", None), ("얼음", "한 컵", None)],
         steps=["에스프레소를 식혀 두어요.", "셰이커나 뚜껑 있는 병에 얼음과 재료를 모두 넣고 세게 흔들어요.", "얼음을 거르고 잔에 따라요."],
         tip="세게 흔들수록 위에 고운 거품이 생겨요."),
    dict(slug="baileys-latte", name="베일리스 라떼", base="baileys", difficulty="쉬움", minutes=2, abv_label="약 5%",
         description="아이스 라떼에 베일리스를 더한 부드러운 한 잔이에요.",
         ingredients=[("베일리스", "40ml", "baileys"), ("아이스 라떼", "120ml", None), ("얼음", "한 컵", None)],
         steps=["잔에 얼음을 채워요.", "베일리스 40ml를 붓고 아이스 라떼를 채워요.", "가볍게 저어서 마셔요."],
         tip="시나몬 가루를 살짝 뿌리면 카페 메뉴 같아요."),
    dict(slug="fuzzy-navel", name="퍼지 네이블", base="peachtree", difficulty="쉬움", minutes=1, abv_label="약 6%",
         description="복숭아와 오렌지가 만난 상큼달달한 칵테일이에요. 홈파티 첫 잔으로 좋아요.",
         ingredients=[("피치트리", "45ml", "peachtree"), ("오렌지 주스", "120ml", None), ("얼음", "한 컵", None)],
         steps=["잔에 얼음을 채워요.", "피치트리 45ml를 붓고 오렌지 주스를 채워요.", "저어서 마셔요."],
         tip="오렌지 주스 대신 자몽 주스를 쓰면 덜 달아요."),
    dict(slug="apple-martini", name="애플 마티니", base="sour-apple-pucker", difficulty="보통", minutes=3, abv_label="약 20%",
         description="새콤한 청사과 맛이 나는 초록빛 칵테일이에요.",
         ingredients=[("사워 애플 퍼커", "30ml", "sour-apple-pucker"), ("보드카", "30ml", None), ("얼음", "한 컵", None)],
         steps=["뚜껑 있는 병에 얼음과 재료를 넣고 흔들어요.", "얼음을 거르고 차가운 잔에 따라요."],
         tip="사과 슬라이스를 잔에 걸치면 분위기가 살아요."),
    dict(slug="malibu-pineapple", name="말리부 파인애플", base="malibu", difficulty="쉬움", minutes=1, abv_label="약 6%",
         description="코코넛과 파인애플이 만나 휴양지 느낌이 나는 칵테일이에요.",
         ingredients=[("말리부", "45ml", "malibu"), ("파인애플 주스", "120ml", None), ("얼음", "한 컵", None)],
         steps=["잔에 얼음을 채워요.", "말리부 45ml를 붓고 파인애플 주스를 채워요.", "저어서 마셔요."],
         tip="크랜베리 주스를 살짝 더하면 색이 예뻐져요."),
    dict(slug="midori-sour", name="미도리 사워", base="midori", difficulty="보통", minutes=3, abv_label="약 8%",
         description="멜론의 달콤함과 레몬의 새콤함이 어우러져요.",
         ingredients=[("미도리", "45ml", "midori"), ("레몬즙", "20ml", None), ("탄산수", "60ml", None), ("얼음", "한 컵", None)],
         steps=["잔에 얼음을 채워요.", "미도리와 레몬즙을 붓고 저어요.", "탄산수를 채워 가볍게 섞어요."],
         tip="레몬즙 양으로 새콤한 정도를 조절해요."),
    dict(slug="jim-beam-highball", name="짐빔 하이볼", base="jim-beam-white", difficulty="쉬움", minutes=1, abv_label="약 9%",
         description="짐빔 1 : 탄산수 3. 위스키 입문으로 가장 쉬운 한 잔이에요.",
         ingredients=[("짐빔 화이트", "45ml", "jim-beam-white"), ("탄산수", "135ml", None), ("레몬", "한 조각", None), ("얼음", "한 컵", None)],
         steps=["잔에 얼음을 가득 채워요.", "짐빔 45ml를 붓고 탄산수를 천천히 채워요.", "레몬을 짜 넣고 한 번만 저어요."],
         tip="많이 저으면 탄산이 빠져요. 한 번만 살짝 저어요."),
    dict(slug="whisky-coke", name="위스키 콕", base="jim-beam-white", difficulty="쉬움", minutes=1, abv_label="약 9%",
         description="콜라의 단맛이 버번의 바닐라 향과 잘 맞아요.",
         ingredients=[("짐빔 화이트", "45ml", "jim-beam-white"), ("콜라", "135ml", None), ("얼음", "한 컵", None)],
         steps=["잔에 얼음을 채워요.", "짐빔 45ml를 붓고 콜라를 채워요."],
         tip="라임 한 조각을 넣으면 더 깔끔해요."),
]

THEMES = [
    dict(slug="year-end-sparkling", title="연말 홈파티 스파클링 모음", subtitle="피자·파스타랑 잘 맞는 6병",
         description="피자·파스타와 잘 맞고, 와인을 처음 마시는 친구도 부담 없는 스파클링만 골랐어요.",
         drinks=["moscato-dasti", "asti-spumante", "rose-moscato", "prosecco", "cava-brut", "rose-sparkling"]),
    dict(slug="cocktail-starter", title="집에서 만드는 첫 칵테일", subtitle="주스 하나만 더하면 되는 리큐르",
         description="편의점 주스나 우유만 더하면 바로 칵테일이 되는 리큐르를 모았어요.",
         drinks=["kahlua", "peachtree", "malibu", "baileys", "midori"]),
]

# Demo users. "me" is the person using the prototype (no login in this prototype).
USERS = [
    dict(key="me", nickname="잔린이", avatar="나", bio="", is_me=True),
    dict(key="bear", nickname="와인초보곰", avatar="곰", bio="자주 픽업하는 곳 이대·신촌", is_me=False),
    dict(key="highball", nickname="하이볼러버", avatar="하", bio="퇴근 후 하이볼 한 잔", is_me=False),
    dict(key="sweet", nickname="달달파", avatar="달", bio="달달한 술만 마셔요", is_me=False),
    dict(key="dry", nickname="드라이한밤", avatar="밤", bio="레드 와인과 싱글몰트", is_me=False),
]

# (user key, drink slug, score, comment)
RATINGS = [
    ("me", "moscato-dasti", 5.0, None), ("me", "cava-brut", 4.0, None), ("me", "prosecco", 4.5, None),
    ("me", "rose-sparkling", 4.0, None), ("me", "cabernet-sauvignon", 4.5, None), ("me", "jim-beam-white", 4.0, None),
    ("me", "kahlua", 4.5, None), ("me", "baileys", 4.0, None), ("me", "malibu", 4.0, None),
    ("me", "russian-jack-sauvignon", 3.5, None), ("me", "glenfiddich-12", 2.0, None), ("me", "johnnie-walker-black", 2.0, None),
    ("me", "midori", 3.5, None), ("me", "makers-mark", 3.0, None),

    ("bear", "moscato-dasti", 4.5, "피자랑 최고"), ("bear", "cava-brut", 4.0, None), ("bear", "prosecco", 4.5, None),
    ("bear", "rose-sparkling", 4.5, None), ("bear", "cabernet-sauvignon", 1.5, "너무 떫어요"), ("bear", "jim-beam-white", 2.0, None),
    ("bear", "kahlua", 4.5, None), ("bear", "baileys", 4.0, None), ("bear", "malibu", 4.5, None),
    ("bear", "russian-jack-sauvignon", 3.5, None), ("bear", "glenfiddich-12", 2.5, None), ("bear", "johnnie-walker-black", 1.5, "스모키한 게 안 맞아요"),
    ("bear", "midori", 4.0, None), ("bear", "makers-mark", 3.0, None),
    ("bear", "asti-spumante", 5.0, "디저트랑 인생 조합"), ("bear", "peachtree", 5.0, "퍼지 네이블로 최고"), ("bear", "rose-moscato", 4.5, None),
    ("bear", "sour-apple-pucker", 2.0, "너무 셔요"), ("bear", "suntory-kakubin", 3.0, None),

    ("highball", "jim-beam-white", 5.0, "하이볼은 이거"), ("highball", "suntory-kakubin", 4.5, None), ("highball", "jameson", 4.5, None),
    ("highball", "makers-mark", 4.0, None), ("highball", "johnnie-walker-black", 3.0, None), ("highball", "cava-brut", 4.0, None),
    ("highball", "prosecco", 4.0, None), ("highball", "moscato-dasti", 3.5, "생각보다 달아요"), ("highball", "kahlua", 4.0, None),
    ("highball", "malibu", 3.5, None), ("highball", "cabernet-sauvignon", 3.0, None), ("highball", "glenfiddich-12", 3.0, None),

    ("sweet", "moscato-dasti", 5.0, None), ("sweet", "asti-spumante", 5.0, None), ("sweet", "rose-moscato", 5.0, None),
    ("sweet", "rose-sparkling", 4.5, None), ("sweet", "kahlua", 5.0, None), ("sweet", "baileys", 5.0, None),
    ("sweet", "malibu", 4.5, None), ("sweet", "peachtree", 4.5, None), ("sweet", "midori", 5.0, None),
    ("sweet", "cabernet-sauvignon", 1.0, None), ("sweet", "johnnie-walker-black", 1.0, None), ("sweet", "jim-beam-white", 2.5, None),
    ("sweet", "cava-brut", 3.0, None),

    ("dry", "cabernet-sauvignon", 5.0, None), ("dry", "malbec", 5.0, None), ("dry", "johnnie-walker-black", 4.5, None),
    ("dry", "glenfiddich-12", 5.0, None), ("dry", "makers-mark", 4.5, None), ("dry", "russian-jack-sauvignon", 4.5, None),
    ("dry", "cava-brut", 4.5, None), ("dry", "moscato-dasti", 1.5, None), ("dry", "asti-spumante", 1.0, None),
    ("dry", "kahlua", 2.0, None), ("dry", "baileys", 1.5, None), ("dry", "malibu", 1.0, None),
]

# Past pickups by other users, used for the "지금 많이 픽업하는 술" ranking.
PICKUP_COUNTS = {"moscato-dasti": 41, "cava-brut": 27, "jim-beam-white": 25, "prosecco": 22, "kahlua": 19,
                 "rose-sparkling": 15, "malibu": 12, "peachtree": 9}
