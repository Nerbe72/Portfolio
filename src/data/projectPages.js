const BASE = import.meta.env.BASE_URL

export const PROJECT_PAGES = {
  'knight-ascendant-2': {
    slug: 'knight-ascendant-2',
    card: {
      mood: 1,
      summary: '플레이어의 회피 판정과 보스의 거리별 공격을 설계한 소울라이크 액션 RPG입니다. 2인 전투에서 적이 호스트만 쫓던 문제를 해결했습니다.',
      tags: ['Unity', 'C#', 'Soulslike', 'Photon', 'Node.js'],
      thumbnail: `${BASE}previews/knight.jpg`,
      preview: `${BASE}previews/knight.mp4`,
    },
    theme: 'soulslike',
    documentTitle: 'Knight Ascendant 2 | 이호진 포트폴리오',
    brandMark: 'KA',
    brandName: 'Knight Ascendant 2',
    brandSub: '3D Soulslike · Weapon Collection RPG',
    eyebrow: '3D ACTION · SOULSLIKE · MULTIPLAYER RPG',
    title: 'Knight Ascendant 2',
    lead:
      '보스가 공격을 고르는 순간부터 플레이어가 구르기로 피해를 피하는 순간까지 전투의 양쪽을 구현했습니다. 이후 싱글플레이를 2인 환경으로 확장하면서 적의 추적 대상과 처치 보상 규칙을 다듬었습니다.',
    meta: [
      { label: '개발 기간', value: '2025.04.07 ~ 2025.08.22 (20주)' },
      { label: '개발 인원', value: '1인 (클라이언트 · 서버)' },
      { label: '엔진', value: 'Unity 6000.0.49f1' },
      { label: '멀티플레이 테스트', value: '2인 환경' },
    ],
    links: {
      pdf: `${BASE}portfolio1_knight_ascendant2.pdf`,
      youtube: 'https://youtu.be/uc4My2V9fzc',
      github: 'https://github.com/Nerbe72/ProjectA2',
      serverGithub: 'https://github.com/Nerbe72/ProjectA2-Server',
    },
    chapters: [
      {
        num: '01',
        label: 'PLAYER FSM · DODGE',
        title: '구르는 시간과 피해를 피하는 시간을 분리했습니다',
        body: '전방 구르기의 시작과 끝에는 공격을 받을 수 있습니다. 동작의 약 17.3% 지점에서 피해 무시를 켜고 66.7% 지점에서 끄도록 애니메이션 이벤트를 배치했습니다. 피해를 받을 때는 이 표시를 먼저 확인합니다. 구르는 도중 다음 회피 입력이 들어오면 한 번 예약해 두고, 동작이 끝날 때 연속 회피와 이동, 대기 중 다음 행동을 결정합니다.',
        image: `${BASE}images/proj1_knight_ascendant2_p0_0.jpeg`,
        caption: '보스와 플레이어가 근거리에서 맞붙는 전투 장면',
        sources: [['회피 입력 처리','Scripts/Unit/Player/Player_IStates/DodgeState.cs'],['피해 판정','Scripts/Unit/Player/Player.cs#L149-L164'],['애니메이션 이벤트','Resources/Animation/Player/Movement/RollForward.fbx.meta#L98-L113']],
      },
      {
        num: '02',
        label: 'BOSS AI · BEHAVIOUR TREE',
        title: '공격 중인 보스가 다시 이동하지 않도록',
        body: '플레이어는 현재 동작에 따라 허용할 입력이 달라지므로 상태별로 전이 조건을 나눴습니다. 보스는 여러 행동 조건이 동시에 성립할 수 있어 행동 트리에서 우선순위를 정했습니다. 사망과 AI 비활성화를 먼저 검사하고, 공격 중에는 이동을 멈춥니다. 이동을 마치면 플레이어와의 거리를 확인해 공격 범위 안에서 80% 확률로 패턴 선택을 시도합니다.',
        image: `${BASE}previews/knight.jpg`,
        caption: '딥 드래곤과의 전투 · 거리에 따라 달라지는 공격 패턴',
        sources: [['행동 우선순위와 공격 선택','Scripts/Unit/Enemy/Boss/DeepDragon/DeepDragon_BehaviourTree.cs#L21-L92']],
      },
      {
        num: '03',
        label: 'PHOTON PUN2 REALTIME SYNC',
        title: '마스터 클라이언트의 전투 판정과 맵별 동기화',
        body:
          'Photon 방의 마스터 클라이언트가 일반 몬스터의 생성과 재생성, 적 AI, 피격·사망 판정, 피해량 계산과 보상 발생을 담당합니다. 맵을 불러오는 동안 메시지 처리를 멈추고, 맵 ID로 Photon 관심 그룹을 나눠 다른 맵의 오브젝트가 섞이지 않도록 했습니다. 플레이어의 위치·회전·속도는 OnPhotonSerializeView로 보내고, 수신한 위치를 향해 이동합니다. 몬스터의 위치와 회전도 같은 방식으로 전송합니다. 피격·사망 판정 결과와 장착한 무기 ID는 RPC로 전달합니다.',
        study: 'network',
        sources: [['추적 대상 선택','Scripts/Unit/Enemy/Enemy.cs#L112-L139'],['몬스터 동기화','Scripts/Unit/Enemy/Enemy_PhotonSync.cs']],
      },
      {
        num: '04',
        label: 'CLIENT ARCHITECTURE & PATTERNS',
        title: '같은 무기 두 자루의 강화 상태를 구분하는 방법',
        body:
          '아이템·스폰·다국어 데이터는 CSV에서 바이너리로 변환해 관리했습니다. 뽑기, 몬스터 드롭, 퀘스트 보상에는 같은 아이템 팩토리를 사용했습니다. 같은 종류의 무기도 강화 상태와 귀속 스킬이 다를 수 있어 인벤토리에서 개별 아이템을 GUID로 구분했습니다. WeaponEnhancementAdapter로 강화와 스킬 귀속을 연결하고, 이터레이터로 전체·근거리·원거리 필터에 맞는 아이템을 순회했습니다.',
        image: `${BASE}previews/equipment.jpg`,
        caption: '인벤토리에서 무기에 스킬을 귀속하는 화면',
      },
      {
        num: '05',
        label: 'HTTP SERVER & LOCAL DATA',
        title: 'JWT 인증과 서버 시각, 뽑기 기록 관리',
        body:
          'Node.js HTTP 서버는 로그인 인증과 JWT 발급(Bearer 방식)을 맡고, 퀘스트 마스터 데이터와 뽑기 배너, 서버 시각을 제공합니다. 각 클라이언트는 진행 상황을 로컬 JSON에, 설정을 PlayerPrefs에 저장합니다. 아이템 드롭 확률 계산과 퀘스트 처치 수 집계는 각 클라이언트가 담당하고, 대사 테이블도 로컬에서 관리합니다. 뽑기 결과는 클라이언트가 계산하고, 서버에 기록한 내역을 다시 읽어 누적 횟수와 다음 픽업 확정 여부를 복원합니다. 10회 뽑기에서는 AssetBundle로 불러온 미니게임에 성공하면 SSR 확률이 5%p 올라갑니다.',
        image: `${BASE}images/proj1_knight_ascendant2_p1_0.jpeg`,
        caption: '무기 뽑기 화면과 배너 선택 메뉴',
      },
    ],
    gallery: [
      { src: `${BASE}images/proj1_knight_ascendant2_p1_1.png`, caption: '뽑기 배너 설정 · 픽업 아이템 ID와 등급별 확률' },
    ],
    notes: [
      {
        num: 'MULTIPLAYER',
        title: '두 명이 함께 싸워도 적이 호스트만 쫓던 문제',
        thought:
          '처음에는 싱글플레이를 전제로 적이 특정 플레이어를 추적하도록 만들었습니다. 멀티플레이를 추가하자 다른 플레이어가 더 가까이 있어도 적이 호스트만 쫓았습니다.',
        solution:
          '추적 대상을 정할 때 모든 플레이어와의 거리를 비교해 가장 가까운 플레이어를 선택하도록 바꿨습니다. 아이템은 추적 대상과 관계없이 마지막 타격으로 적을 처치한 플레이어에게만 보입니다. 현재는 일반 몬스터마다 물리 업데이트에서 플레이어를 검색합니다. 인원이 바뀔 때만 목록을 갱신하면 검색 횟수를 줄일 수 있지만, 퇴장한 플레이어가 목록에 남지 않도록 관리해야 합니다.',
      },
      {
        num: 'SYSTEM 01',
        title: '보스 Behaviour Tree & 플레이어 FSM 분리',
        thought:
          '일반 적(고블린·스켈레톤)은 시야 감지와 거리 유지·귀환 로직이, 보스는 컷씬 조우 이후 확률 기반 이동(접근 50%, 대기/후진/좌/우 각 12.5%)과 거리별 4종 공격 패턴이 필요했습니다.',
        solution:
          '적과 보스는 노드 기반 Behaviour Tree로 행동 우선순위(사망 최우선)를 구조화하고, 플레이어는 대기·이동·공격·피격·회피·점프·사망 7개 상태의 유한상태기계(FSM)로 전이 조건을 엄격히 통제했습니다.',
      },
      {
        num: 'SYSTEM 02',
        title: '인벤토리 복원과 장비 로딩 순서',
        thought:
          '저장된 무기를 다시 장착할 때 프리팹이 아직 준비되지 않았다면 장착 요청이 누락될 수 있었습니다. 로비로 돌아갈 때는 서로 참조하는 매니저의 해제 순서도 고려해야 했습니다.',
        solution:
          '인벤토리를 복원할 때 무기별 프리팹을 비동기로 불러오고, 로드 작업이 끝나는지 확인하도록 했습니다. 로비로 돌아갈 때는 싱글톤 목록을 뒤에서부터 순회해 오브젝트를 해제하고 등록 정보를 비웁니다.',
      },
      {
        num: 'ASSETS',
        thoughtLabel: '리소스 출처',
        solutionLabel: '직접 제작',
        title: '무기 이미지와 뽑기 연출 제작',
        thought:
          '게임에 사용한 리소스는 주로 외부 무료 에셋입니다. 무기 이미지는 3D 모델을 캡처해 만들었습니다.',
        solution:
          '뽑기 이펙트는 Unity Animator로 직접 제작했습니다.',
      },
    ],
    techSummary:
      'Unity 6와 C#으로 클라이언트를 개발하고 Photon PUN2와 Node.js를 연동했습니다. 퀘스트마다 후속 퀘스트 ID를 여러 개 연결해 분기를 구성하고, JSON으로 저장하거나 불러올 수 있게 했습니다. 캐릭터의 발은 IK로 지면 기울기에 맞추고, UI는 WindowStackManager로 관리해 Esc를 누르면 마지막에 연 창부터 닫히도록 했습니다.',
    tags: ['Unity 6', 'C#', 'Photon PUN2', 'Node.js', 'JWT', 'AssetBundle', 'Behaviour Tree', 'FSM', 'IK'],
  },

  'dice-knight': {
    slug: 'dice-knight',
    card: {
      mood: 2,
      summary: '주사위를 굴리는 경로에 따라 도착 지점의 윗면이 달라집니다. 이동 전에 눈을 예측해 공격과 방어를 계획하는 턴제 전략 게임입니다.',
      tags: ['Unity', 'C#', 'Turn-based', 'Dice'],
      thumbnail: `${BASE}previews/dice.jpg`,
      preview: `${BASE}previews/dice.mp4`,
    },
    theme: 'tabletop',
    documentTitle: 'Dice Knight | 이호진 포트폴리오',
    brandMark: 'DK',
    brandName: 'Dice Knight',
    brandSub: '2D Dice Turn-Based Strategy Boardgame',
    eyebrow: '2D STRATEGY · BOARDGAME · ORIGINAL RULESET',
    title: 'Dice Knight',
    lead:
      '“주사위의 마주보는 눈의 합은 항상 7이다.” 이 단순한 성질에서 출발해, 주사위를 90도씩 굴려 이동하며 실시간으로 바뀌는 눈으로 공격과 방어를 계산하는 2D 턴제 전략 보드게임을 3주 만에 완성했습니다.',
    meta: [
      { label: '개발 기간', value: '2024.06.08 ~ 2024.06.30 (3주)' },
      { label: '개발 인원', value: '1인 (기획 · 아트 · 개발)' },
      { label: '엔진', value: 'Unity 2022.3.20f1 (2D Core)' },
      { label: '장르', value: '2D 전략 · 턴제 보드게임' },
    ],
    links: {
      pdf: `${BASE}portfolio2_dice_knight.pdf`,
      youtube: 'https://youtu.be/uuUOsFvdeG0',
      github: 'https://github.com/Nerbe72/Dice-Knight',
    },
    chapters: [
      {
        num: '01',
        label: 'ORIGINAL DICE RULE & MATH',
        title: '마주보는 눈의 합 = 7, 세 숫자로 굴러가는 실시간 주사위',
        body:
          '각 주사위는 현재 눈·우측 눈·하단 눈 3개 값만 저장하고, 상하좌우로 90도 회전할 때마다 반대면(7 - 눈)을 즉시 계산합니다. 이동 테이블에서 경로를 그으면 도착 시 나올 눈을 실시간 미리보기로 확인하며, 이동 소모량에 따라 타일이 청색에서 적색으로 변합니다. 공격은 세로 직선상 가장 앞의 적을 타격하며 ((공격력 × 주사위 눈) - (방어력 × (7 - 눈) × 0.5)) 공식으로 주사위 눈 하나에 공방의 전략을 담았습니다.',
        image: `${BASE}images/proj2_dice_knight_p0_0.jpeg`,
        caption: '직접 제작한 쿼터뷰 타일 위에서 주사위를 굴려 겨루는 Dice Knight 플레이 화면',
      },
      {
        num: '02',
        label: 'QUARTER-VIEW GRID & TURN ARCHITECTURE',
        title: '독자적 타일 좌표식과 스크립트 단위 턴 분리',
        body:
          '직접 제작한 타일을 Vector3(0.5*(x-y), 0.215*(x+y), x+y) 수식으로 동적 생성하고 z값을 (x+y)로 두어 같은 수평선의 깊이 겹침을 자연스럽게 해결했습니다. 각 턴(세팅·이동·공격·적 턴)은 개별 스크립트로 분리해 OnEnable 진입 시 PreAction → InputAction → Action 3단계 Holder 구조로 간섭 없이 순환하며, 주사위를 0.5초 이상 길게 누르면 코루틴으로 개별 스탯 창이 뜹니다.',
        image: `${BASE}images/proj2_dice_knight_p1_0.png`,
        caption: '이동 경로 미리보기 및 주사위 눈 실시간 변화 UI',
      },
      {
        num: '03',
        label: 'ENEMY AI & JSON STAGE SYSTEM',
        title: 'BFS 4방향 탐색 적 AI와 확장 가능한 스테이지 데이터',
        body:
          '적 AI는 정면에 공격 대상이 없는 주사위(또는 모두 대상이 있으면 눈이 가장 낮은 주사위)를 우선 선택해, 이동력 범위 안에서 적을 조준하면서 가장 높은 눈이 나오는 경로를 탐색합니다. 스테이지는 난이도·BGM·적 주사위 배치·코스트·사고 더미 시간을 JSON으로 내보내고 불러오도록 구성했고, 영상 기반 튜토리얼(timeScale = 0)과 enum 매핑 볼륨 시스템까지 완성했습니다.',
        image: `${BASE}images/proj2_dice_knight_p5_0.jpeg`,
        caption: '공격 범위 시각화, 데미지 피드백 및 스테이지 구성',
      },
    ],
    gallery: [
      { src: `${BASE}images/proj2_dice_knight_p5_1.png`, caption: '스탯 확인 및 UI 디테일' },
    ],
    notes: [
      {
        num: 'FIX 01',
        title: '이동과 공격에 쓸 주사위를 따로 고르는 이유',
        thoughtLabel: '초기 기획',
        thought:
          '매 턴 반드시 이동하는 규칙, 공격 범위를 밀고 당기는 규칙, 본체 직접 공격, 마지막 주사위의 공격력 두 배를 기획했습니다.',
        solutionLabel: '최종 규칙',
        solution:
          '네 가지 규칙을 덜어내고, 제자리에 머물거나 이동과 공격에 서로 다른 주사위를 쓸 수 있게 했습니다. 이동 경로를 정할 때 도착할 칸과 공격에 남겨 둘 눈을 함께 고려할 수 있습니다.',
      },
      {
        num: 'REVIEW 01',
        thoughtLabel: '받은 의견',
        solutionLabel: '반영 여부',
        title: '공격 순간의 타격감에 대한 의견',
        thought:
          '공격 애니메이션을 더 화려하게 연출하면 플레이하는 재미가 커질 것이라는 의견을 받았습니다.',
        solution:
          '개발 일정상 공격 연출은 기존 버전으로 유지했습니다. 이 의견은 별도 플레이 테스트 없이 받은 연출 피드백입니다.',
      },
      {
        num: 'FIX 02',
        title: '재귀에서 BFS로 전환한 적 AI & 6이 나오면 멈추던 버그',
        thought:
          '적 주사위 눈이 6이 나오면 제자리에 머물러 움직이지 않거나, 타일 범위 밖·이미 방문한 칸을 중복 탐색하는 문제가 발생했습니다.',
        solution:
          '탐색 알고리즘을 재귀에서 너비 우선 탐색(BFS)으로 전환하고, 경계·방문·점유 체크와 함께 선택 경로가 없을 때 강제로 1칸 이상 이동하도록 보정했습니다.',
      },
      {
        num: 'FIX 03',
        title: 'JSON 프리팹 ID 유실 & PlayerPrefs 볼륨 오류 해결',
        thought:
          '스테이지 JSON에 Prefab 참조를 직접 저장하자 Unity 에디터 재실행 시 오브젝트 ID가 바뀌어 데이터가 깨졌고, PlayerPrefs에 float 볼륨이 정상 저장되지 않는 현상도 겪었습니다.',
        solution:
          'JSON에는 Prefab 대신 Dice Type을 기록해 타입 매칭으로 로드하도록 변경했고, 볼륨은 100을 곱한 int 형식으로 저장해 안정화했습니다. 타일 틀어짐은 PPU를 가로 폭에 맞춰 해결했습니다.',
      },
      {
        num: 'FIX 04',
        title: '드래그 대신 클릭 이동 · 경계 공격 NullReference 차단',
        thought:
          '그리드 콜라이더가 작아 드래그 배치가 까다로웠고, 가장 뒷줄 타깃에 범위 공격을 가할 때 타일 밖 좌표를 참조해 NullReferenceException이 발생했습니다.',
        solution:
          '세팅 입력을 클릭 이동으로 바꾸고, 공격 대상 리스트에서 타일이 존재하지 않는 null 좌표를 최종 필터링해 아군·적군 모두 안전하게 처리했습니다.',
      },
    ],
    techSummary:
      'Unity 2D Core · C#으로 오리지널 주사위 룰, 쿼터뷰 동적 타일, 스크립트 단위 3단계 턴 구조, BFS 적 이동 AI, JSON 스테이지 관리, 영상 튜토리얼까지 3주간 단독으로 설계·완성했습니다.',
    tags: ['Unity 2D', 'C#', 'Turn-Based', 'BFS AI', 'JSON Stage', 'Original Ruleset', 'Custom UI'],
  },

  'non-euclidean': {
    slug: 'non-euclidean',
    card: {
      mood: 3,
      summary: '카메라와 셰이더로 겉보다 짧게 통과하는 통로를 만들었습니다. 별도 실험에서는 구체의 정점을 변형해 행성을 생성했습니다.',
      tags: ['Unity', 'C#', 'Tech Demo', 'Mesh', 'Shader'],
      thumbnail: `${BASE}images/proj3_non_euclidean_2.jpeg`,
    },
    theme: 'noneuc',
    documentTitle: '비유클리드 통로와 메시 제어 | 이호진 포트폴리오',
    brandMark: 'NE',
    brandName: 'Non-Euclidean & Mesh',
    brandSub: 'Spatial Portal Shader · Procedural Planet',
    eyebrow: 'TECHNICAL DEMO · SPATIAL GEOMETRY · SHADER & MESH',
    title: '비유클리드 통로와 메시 제어',
    lead:
      '겉에서 보면 길지만 안으로 들어가면 짧게 통과해 전혀 다른 지점으로 이어지는 비유클리드 통로와, 위도·경도 버텍스를 스크립트로 직접 제어해 만드는 시드 기반 절차적 행성을 2일간 집중 구현한 기술 데모입니다.',
    meta: [
      { label: '개발 기간', value: '2025.01.10 ~ 2025.01.12 (2일)' },
      { label: '개발 인원', value: '1인 연구' },
      { label: '엔진', value: 'Unity 6000.0.35f1' },
      { label: '장르', value: '시뮬레이션 · 기술 데모' },
    ],
    links: {
      pdf: `${BASE}portfolio3_non_euclidean.pdf`,
      youtube: 'https://youtu.be/dJacFIJ56L8',
      github: 'https://github.com/Nerbe72/PMGIn6',
    },
    chapters: [
      {
        num: '01',
        label: 'NON-EUCLIDEAN CORRIDOR',
        title: '겉은 길고 안은 짧은 공간 — 카메라·셰이더·트리거의 결합',
        body:
          '공간이 휘어질 수 있다는 비유클리드 기하학 개념을 Unity에서 구현했습니다. 짧은 통로를 비추는 카메라와 그 화면을 출력하는 Plane을 긴 통로 입구에 배치하고, 플레이어 카메라 시점과 입구 화면이 자연스럽게 일치하도록 커스텀 셰이더를 제작했습니다. 입구 트리거를 지나는 순간 짧은 통로로, 짧은 통로 출구에서 다시 긴 통로 끝으로 매끄럽게 순간이동시켜 포탈류 공간 트릭의 기반을 완성했습니다.',
        image: `${BASE}images/proj3_non_euclidean_2.jpeg`,
        caption: '카메라 시점 일치 셰이더와 Plane 출력으로 구현한 비유클리드 통로 입구',
      },
      {
        num: '02',
        label: 'PROCEDURAL PLANET MESH',
        title: '위도·경도 버텍스 제어로 생성하는 시드 기반 행성',
        body:
          '지름 2의 파란 바다 구 오브젝트 위에 지면에 해당하는 구 메시를 스크립트로 직접 생성했습니다. 위도와 경도를 분할해 정밀한 버텍스 좌표를 배치한 뒤, 각 버텍스에 0.9f ~ 1.1f 범위의 랜덤 배율을 곱해 대륙과 바다의 고저를 형성했습니다. 시드(Seed) 값만으로 매번 동일한 행성을 정확히 재현할 수 있습니다.',
        image: `${BASE}images/proj3_non_euclidean_3.jpeg`,
        caption: '위도·경도 버텍스 변형(0.9f~1.1f)으로 생성한 절차적 행성 메시',
      },
    ],
    gallery: [
      { src: `${BASE}images/proj3_non_euclidean_0.jpeg`, caption: '비유클리드 통로 구조 및 시점 테스트 1' },
      { src: `${BASE}images/proj3_non_euclidean_1.jpeg`, caption: '비유클리드 통로 구조 및 시점 테스트 2' },
    ],
    notes: [
      {
        num: 'TECH 01',
        title: '에셋 임포트 오류 대응과 Unity 6 버전 전환',
        thought:
          '초기 작업 환경이던 Unity 6000.0.32에서 에셋 임포트 오류가 발생해 개발 흐름이 막혔습니다.',
        solution:
          '엔진을 6000.0.35f1로 신속히 업그레이드해 환경을 안정화하고, 2일 안에 비유클리드 셰이더 통로와 절차적 행성 메시 데모를 모두 완성했습니다.',
      },
      {
        num: 'TECH 02',
        title: '포탈 기능과 절차적 지형으로의 확장성',
        thought:
          '단순 눈속임에 그치지 않고, 실제 게임의 공간 퍼즐이나 행성 탐사 시스템으로 확장할 수 있는 구조가 필요했습니다.',
        solution:
          '셰이더 기반 시점 투영 + 트리거 좌표 전환 구조를 모듈화해 ‘포탈’형 공간 이동으로 확장할 수 있게 했고, 행성 메시는 시드 기반 결정론적 생성을 지원하도록 설계했습니다.',
      },
    ],
    techSummary:
      'Unity 6에서 카메라 투영 커스텀 셰이더와 트리거 기반 비유클리드 통로를 구현하고, 위도·경도 분할 메시 버텍스를 직접 제어해 시드 재현형 절차적 행성을 제작한 기술 데모입니다.',
    tags: ['Unity 6', 'C#', 'Custom Shader', 'Portal Camera', 'Dynamic Mesh', 'Seed Generation'],
  },

  'procedural-gen': {
    slug: 'procedural-gen',
    card: {
      mood: 4,
      summary: '출구까지 이어지는 경로를 먼저 만들고 방과 분기를 추가했습니다. 적은 A*로 벽과 상자를 우회합니다.',
      tags: ['Unity', 'C#', 'Procedural Gen', 'A*'],
      thumbnail: `${BASE}images/proj4_procedural_0.jpeg`,
    },
    theme: 'pcg',
    documentTitle: '절차적 생성 & 맞춤형 A* | 이호진 포트폴리오',
    brandMark: 'PG',
    brandName: 'Procedural Generation',
    brandSub: 'PCG Dungeon · Modular Loot · Custom A*',
    eyebrow: 'ALGORITHM STUDY · PCG · CUSTOM A* PATHFINDING',
    title: '절차적 생성 & 맞춤형 A*',
    lead:
      'Procedural Content Generation 서적을 바탕으로 기존 예제의 오류를 바로잡고, 핵심 경로·랜덤 분기·9×9 챔버 던전 생성, 부위별 조합 무기, 그리고 타일 구조에 최적화한 맞춤형 A*(smartest) 경로탐색을 구현한 10일간의 기술 연구입니다.',
    meta: [
      { label: '개발 기간', value: '2025.01.15 ~ 2025.01.25 (10일)' },
      { label: '개발 인원', value: '1인 연구' },
      { label: '엔진', value: 'Unity 6000.0.35f1' },
      { label: '장르', value: '절차적 생성 · 경로탐색 연구' },
    ],
    links: {
      pdf: `${BASE}portfolio4_procedural.pdf`,
      youtube: 'https://youtu.be/vfgI2ySxaag',
      github: 'https://github.com/Nerbe72/PMGIn6',
    },
    chapters: [
      {
        num: '01',
        label: 'CORE PATH & CHAMBER DUNGEON',
        title: '끊기지 않는 핵심 경로와 9×9 챔버 던전 자동 생성',
        body:
          'Vector2(0, 랜덤 y)에서 출발해 maxBound까지 도달하는 ‘핵심 경로’를 먼저 확보해 시작점과 출구를 연결합니다. 이후 핵심 경로를 순회하며 1/5 확률로 9×9 크기의 챔버(1/70 확률 보물상자)와 랜덤 분기·적 스폰 타일을 뻗어나가고, 마지막에 그리드 외부를 전부 벽으로 감싼 뒤 최종 위치에 출구를 배치합니다.',
        image: `${BASE}images/proj4_procedural_0.jpeg`,
        caption: '핵심 경로·랜덤 분기·9×9 챔버·외벽이 자동 생성된 던전 맵',
      },
      {
        num: '02',
        label: 'PROCEDURAL ITEMS & MODULAR WEAPONS',
        title: 'ScriptableObject 등급 장비와 3부위 랜덤 조합 무기',
        body:
          '상자를 열면 1/2 확률로 방어구/장신구(부츠·장갑) 또는 무기를 생성합니다. 장비는 ScriptableObject로 관리되며 1~100 랜덤 레벨에 따라 공·방 수치가 차등 상승하고 색상으로 등급을 구분합니다. 무기는 칼날·코등이·손잡이 세 자식 오브젝트가 각각 1/n 확률로 조합되어 매번 다른 외형으로 생성됩니다.',
        image: `${BASE}images/proj4_procedural_1.jpeg`,
        caption: '레벨별 등급 색상 장비와 칼날·코등이·손잡이 조합 무기 시스템',
      },
      {
        num: '03',
        label: 'CUSTOM A* PATHFINDING (SMARTEST)',
        title: '타일 이동 규칙에 맞춰 직접 설계한 맞춤형 A* 추적 AI',
        body:
          '서적이 제공한 단순 좌표 비교 추적(normal / smarter)을 넘어, 벽과 상자를 우회하는 맞춤형 A* 알고리즘(smartest)을 직접 구현했습니다. 이동 불가 타일은 Dictionary(unitPositions)로 중복 없이 O(1) 조회하고, 상하좌우 4방향 이동 특성상 불필요한 거리 연산 대신 한 칸의 이동 비용을 1로 두고 추후 대각선 이동 확장을 고려해 유클리드 거리 hCost를 채택했습니다.',
        image: `${BASE}images/proj4_procedural_3.jpeg`,
        caption: '상자와 벽을 우회해 플레이어를 추적하는 맞춤형 A* 경로탐색',
      },
    ],
    gallery: [
      { src: `${BASE}images/proj4_procedural_2.jpeg`, caption: '던전 타일 생성 및 오브젝트 배치 과정' },
    ],
    notes: [
      {
        num: 'STUDY 01',
        title: '서적 예제의 한계를 넘어선 오류 수정과 구조 개선',
        thought:
          '원본 서적 코드는 데이터 관리가 경직되어 있었고, 적 추적 알고리즘도 장애물을 우회하지 못하는 단순 x/y 비교 수준에 머물러 있었습니다.',
        solution:
          '아이템 데이터를 ScriptableObject로 전환해 확장성을 높이고, 타일맵 전용 Dictionary 장애물 테이블과 A* 경로탐색(smartest)을 직접 설계해 실전형 난이도 확장을 가능하게 했습니다.',
      },
      {
        num: 'STUDY 02',
        title: 'A* 경로 탐색의 이동 비용과 휴리스틱 선택 · 유클리드 거리와 맨해튼 거리',
        thought:
          '상하좌우 4방향 그리드에서 매 노드마다 무거운 거리 함수를 호출하는 것은 비효율적이었지만, 향후 대각선 이동 추가 가능성도 열어두고 싶었습니다.',
        solution:
          '이동 비용 gCost는 단순 +1로 연산을 줄이고, 휴리스틱 hCost는 유클리드 거리를 적용하되 4방향 고정 시 맨해튼 거리로 전환하는 기준까지 명확히 정리했습니다.',
      },
    ],
    techSummary:
      'Unity 6 · C#으로 핵심/분기/챔버 절차적 던전 생성, ScriptableObject 기반 레벨·등급 아이템 및 3부위 조합 무기, Dictionary O(1) 장애물 맵 기반 맞춤형 A* 경로탐색을 구현했습니다.',
    tags: ['Unity 6', 'C#', 'PCG', 'Custom A*', 'ScriptableObject', 'Dictionary O(1)', 'Modular Loot'],
  },

  'crystal-match': {
    slug: 'crystal-match',
    card: {
      mood: 5,
      summary: '7×8 보드에서 타일 교환과 매칭 제거, 빈칸 채우기, 연쇄 판정이 이어지는 과정을 구현했습니다.',
      tags: ['Unity', 'C#', 'Puzzle'],
      thumbnail: `${BASE}images/proj5_crystal_match_p0_0.png`,
    },
    theme: 'crystal',
    documentTitle: 'CrystalMatch | 이호진 포트폴리오',
    brandMark: 'CM',
    brandName: 'CrystalMatch',
    brandSub: '2D 3-Match Puzzle · Combo Loop',
    eyebrow: '2D PUZZLE · 3-MATCH ALGORITHM · COLLAPSE & DROP',
    title: 'CrystalMatch',
    lead:
      '3-매치 퍼즐의 핵심 순환 구조(스왑 → 매칭 탐색 → 파괴 → 붕괴 → 드랍 → 연쇄 콤보)를 7×8 그리드 위에 구현한 2주간의 2D 퍼즐 프로젝트입니다.',
    meta: [
      { label: '개발 기간', value: '2023.08 (2주)' },
      { label: '개발 인원', value: '1인 개발' },
      { label: '엔진', value: 'Unity 2021.3.29f1 (2D Core)' },
      { label: '장르', value: '2D 3-Match 퍼즐' },
    ],
    links: {
      pdf: `${BASE}portfolio5_crystal_match.pdf`,
      youtube: 'https://youtu.be/BJo1K0iIpVs',
      github: 'https://github.com/Nerbe72/3MatchCrystal',
    },
    chapters: [
      {
        num: '01',
        label: '7×8 GRID & SWIPE CONTROLLER',
        title: '정밀한 좌표 매핑과 방향 우선순위 스왑 제어',
        body:
          '7×8 배열로 타일을 관리하고 (startYPos + y * 0.7f, startXPos + x * 0.7f) 함수로 월드 좌표를 일관되게 매핑했습니다. TouchController가 클릭 홀드와 릴리즈 지점의 변위 부호로 상하좌우 스왑 방향을 판별(대각선 드래그 시 X축 우선)하며, 스왑 후 3-매치가 성립하지 않으면 즉시 원위치로 되돌립니다.',
        image: `${BASE}images/proj5_crystal_match_p0_0.png`,
        caption: '7×8 크리스탈 그리드와 스와이프 매칭 플레이 화면',
      },
      {
        num: '02',
        label: 'MATCH · COLLAPSE · DROP LOOP',
        title: '초기 매칭 제거부터 연쇄 콤보까지 이어지는 순환 알고리즘',
        body:
          '게임 시작 전 보드에 이미 3개 이상 모인 타일이 없도록 반복 순환으로 초기 보드를 정제합니다. 플레이 중 스왑이 발생하면 (0, 0)부터 우측·상단으로 동일 ID를 탐색해 중복 없이 일괄 파괴하고, (파괴 개수) × 100 × (combo / 2) 공식(최대 4콤보)으로 점수를 반영합니다. 이후 Collapse(빈 공간 낙하)와 Drop(상단 신규 생성)을 더 이상 매칭이 없을 때까지 연쇄 반복합니다.',
        image: `${BASE}images/proj5_crystal_match_p1_0.png`,
        caption: '연쇄 콤보, 붕괴(Collapse)·드랍(Drop) 순환 및 30초 타이머 플레이',
      },
    ],
    gallery: [],
    notes: [
      {
        num: 'FIX 01',
        title: '떠 있는 타일이 한 위치로 겹쳐 떨어지던 Collapse 버그',
        thought:
          '파괴된 타일 위의 크리스탈을 아래로 내릴 때, 빈 칸 계산이 어긋나 여러 타일이 한 좌표에 겹치거나 엉뚱한 칸으로 이동하는 문제가 발생했습니다.',
        solution:
          '열마다 ‘첫 번째 빈 공간’을 먼저 기록한 뒤 위쪽(X 방향)으로 순회하며 살아 있는 타일을 발견할 때마다 첫 빈 공간부터 순차 배정하도록 구조를 바꿔 깔끔하게 해결했습니다.',
      },
      {
        num: 'FIX 02',
        title: '보드 가장자리 바깥 드래그 시 인덱스 범위 초과 방어',
        thought:
          '타일이 없는 외곽 방향으로 스왑을 드래그하면 배열 범위를 벗어나 IndexOutOfRange 예외가 발생했습니다.',
        solution:
          '스왑 대상 타일이 없는 경계 케이스를 예외 처리로 안전하게 탈출하도록 보강해 어떤 방향 입력에도 안정적으로 동작하게 했습니다.',
      },
    ],
    techSummary:
      'Unity 2D Core · C#으로 7×8 그리드 좌표 시스템, TouchController 스와이프 판별, 초기 보드 정제, 연쇄 매칭·Collapse·Drop 순환 루프와 인스펙터 연동 30초 타이머를 구현했습니다.',
    tags: ['Unity 2D', 'C#', '3-Match Algorithm', 'Grid System', 'TouchController', 'Combo Loop'],
  },

  'hollow-knight': {
    slug: 'hollow-knight',
    card: {
      mood: 6,
      summary: '점프 버튼을 누르는 시간과 벽 접촉 상태에 따라 달라지는 이동을 구현하고, 하단 공격 반동과 보스 패턴을 재현했습니다.',
      tags: ['Unity', 'C#', 'Metroidvania', 'Imitation'],
      thumbnail: `${BASE}images/proj6_hollow_knight_p0_0.jpeg`,
    },
    theme: 'hollow',
    documentTitle: 'Hollow Knight 모작 | 이호진 포트폴리오',
    brandMark: 'HK',
    brandName: 'Hollow Knight 모작',
    brandSub: '2D Metroidvania Action · Physics & Boss AI',
    eyebrow: '2D METROIDVANIA · CUSTOM PHYSICS · BOSS PATTERNS',
    title: 'Hollow Knight 모작',
    lead:
      'Unity 2D로 Hollow Knight의 조작감을 분석하고 재현한 학습 프로젝트입니다. 중력을 직접 계산해 가변 점프, 벽 슬라이딩과 사선 벽 점프, 하단 공격 반동을 구현했습니다. ScriptableObject로 부적과 오버로드를 구성하고, 네 가지 패턴을 가진 보스전과 실시간 미니맵, 디버그 모드를 만들었습니다.',
    meta: [
      { label: '개발 기간', value: '2023.05 ~ 2023.06' },
      { label: '개발 인원', value: '1인 개발' },
      { label: '엔진', value: 'Unity 2021.3.25f1 (2D Core)' },
      { label: '장르', value: '2D 플랫포머 · 메트로배니아 액션' },
    ],
    links: {
      pdf: `${BASE}portfolio6_hollow_knight.pdf`,
      youtube: 'https://youtu.be/_ruD2k1Hg1Y',
      github: 'https://github.com/Nerbe72/HollowKnight-Imitation',
    },
    chapters: [
      {
        num: '01',
        label: 'CUSTOM GRAVITY & PLATFORMER FEEL',
        title: 'gravityScale을 버리고 직접 짠 중력·벽 점프·하단 반동',
        body:
          '세밀한 조작감을 위해 Unity 기본 gravityScale 대신 지면 Raycast와 velocity.y에 -9.81 * 4 * dt를 직접 적용하는 자체 중력을 구현했습니다. 점프 홀드 시간에 따른 높이 제어, 2단 점프, Y축 고정 대시, Slidable 벽 반중력 슬라이딩과 반대 사선 강제 벽 점프(무한 슬라이딩 점프 허용), 그리고 공중 하단 공격 적중 시 velocity.y = 12f로 튕겨 오르는 원작 특유의 손맛을 재현했습니다.',
        image: `${BASE}images/proj6_hollow_knight_p0_0.jpeg`,
        caption: '자체 중력·벽 슬라이딩·4방향 공격 및 하단 반동 액션 플레이',
      },
      {
        num: '02',
        label: 'CHARM SYSTEM, GEO PHYSICS & SHOP',
        title: '벤치 휴식·오버로드 부적 시스템과 2회 바운스 Geo 재화',
        body:
          '부적은 ScriptableObject 에셋으로 확장 가능하게 설계해 체력 증가부터 소환수 추종자까지 즉시 반영하며, 벤치에 앉았을 때만 수정·전체 회복이 가능합니다. 마지막 부적 장착 시 코스트가 부족해도 착용 가능한 대신 받는 피해가 2배가 되는 ‘오버로드’까지 구현했습니다. 재화(Geo 1/10/20)는 드랍 시 공중으로 솟아 바닥에서 velocity * -0.6으로 최대 2회 튕기며, 상점에서 구매한 부적은 실시간 반영됩니다.',
        image: `${BASE}images/proj6_hollow_knight_p1_0.png`,
        caption: '벤치 휴식 시 수정 가능한 ScriptableObject 부적 및 오버로드 UI',
      },
      {
        num: '03',
        label: '4-PATTERN BOSS & DEBUG CONTROL',
        title: '외적 유도 투사체 보스전, 3모드 미니맵, 디버그 통제',
        body:
          '보스는 유도 투사체(플레이어와의 외적값 각속도), 휩쓸기, 지면 강타(화면 밖 OnBecameInvisible 충격파 해제), 휴식(피격 시 즉시 종료) 4가지 패턴을 구사하며, 처치 시 PlayerPrefs로 영구 사망이 유지됩니다. 원작에 없는 실시간 미니맵을 와이드 카메라 컬링 마스크 토글(간소화 색상 / 실제 화면 / 끄기)로 추가했고, D키 디버그 모드로 보스 부활·체력·맵 워프·재화를 실시간 통제할 수 있습니다.',
        image: `${BASE}images/proj6_hollow_knight_p1_1.png`,
        caption: '보스 패턴 전투, 미니맵 토글 및 UI 최적화 화면',
      },
    ],
    gallery: [
      { src: `${BASE}images/proj6_hollow_knight_p1_2.jpeg`, caption: '상점 · 재화 및 인게임 구현 디테일' },
    ],
    notes: [
      {
        num: 'FIX 01',
        title: '벽에 들러붙어 미끄러지지 않던 문제 & 천장·대시 속도 오류',
        thought:
          'Slidable 벽에서 미끄러지지 않고 멈춰 있거나, 점프 중 천장에 닿으면 공중에 잠시 머물고, 공중 대시 직후 낙하 속도가 누적되어 급추락하는 물리 부자연스러움이 있었습니다.',
        solution:
          '2D 기본 마찰(0.4)을 확인해 friction = 0인 Physics Material 2D를 벽에 적용했고, 천장 감지 시와 대시 종료 시점에 velocity.y를 0으로 리셋해 매끄러운 물리 감각을 완성했습니다.',
      },
      {
        num: 'FIX 02',
        title: '보스 순간이동 파티클 끊김 & 공격 방향 반전',
        thought:
          '보스가 transform.position으로 즉시 순간이동하자 이동 경로 파티클이 한 점에 뭉쳤고, 캐릭터 좌우 반전 시 상·하단 공격 이펙트가 뒤집혀 출력됐습니다.',
        solution:
          '보스 순간이동을 Sprite·Collider를 끈 고속 Lerp 이동으로 바꿔 파티클 궤적을 살렸고, 공격 회전에 localScale.x(1 / -1)를 곱해 방향을 보정했습니다.',
      },
      {
        num: 'FIX 03',
        title: 'UIToolkit 스프라이트 애니메이션 & 1프레임 레이아웃 지연',
        thought:
          'UIToolkit에서 스프라이트 시퀀스 애니메이션을 재생할 방법이 필요했고, 부적 UI 첫 생성 시 GUI가 그려지기 전 좌표를 잡아 위치가 어긋났습니다.',
        solution:
          'IVisualElementScheduledItem으로 상·중·하단 스프라이트 배열을 순차 교체하도록 구현했고, 부적 위치 지정을 1프레임 뒤로 미뤄 해결했습니다. 체력·재화 UI는 이전 값과 다를 때만 부분 갱신하도록 최적화했습니다.',
      },
    ],
    techSummary:
      'Unity 2D Core · InputSystem · UIToolkit · ScriptableObject로 자체 중력 플랫포머 물리, 오버로드 부적, 4패턴 영구사망 보스, 컬링 마스크 미니맵, 디버그 통제 모드를 구현했습니다.',
    tags: ['Unity 2D', 'C#', 'InputSystem', 'Custom Gravity', 'ScriptableObject', 'UIToolkit', 'Boss AI'],
  },

  'rhythm-thief': {
    slug: 'rhythm-thief',
    card: {
      mood: 8,
      summary: '닌텐도 3DS 게임의 비공식 한글 패치에서 일본어 대사 1만 자 이상과 UI 이미지 번역을 담당했습니다.',
      tags: ['Translation', 'Localization', 'Fan Patch', 'Nintendo 3DS'],
      thumbnail: `${BASE}images/proj8_rhythm_thief.png`,
    },
    theme: 'paris',
    documentTitle: '리듬괴도 R 한글 패치 | 이호진 포트폴리오',
    brandMark: 'R',
    brandName: '리듬괴도 R 한글 패치',
    brandSub: 'Nintendo 3DS · Fan Localization',
    eyebrow: 'LOCALIZATION · FAN PATCH · NINTENDO 3DS',
    title: '리듬괴도 R : 황제 나폴레옹의 유산',
    lead:
      '파리를 무대로 펼쳐지는 닌텐도 3DS 리듬 어드벤처 게임의 비공식 유저 한글 패치 프로젝트입니다. 총 1만 자 이상의 일본어 대사 번역과 UI 이미지 한글화를 담당해 2021년 1월 배포했습니다.',
    meta: [
      { label: '배포 시기', value: '2021.01 배포' },
      { label: '담당 역할', value: '1인 (텍스트 · UI 이미지 번역 전담)' },
      { label: '플랫폼', value: 'Nintendo 3DS' },
      { label: '작업 규모', value: '일본어 텍스트 1만 자+ & UI 이미지' },
    ],
    links: {
      blog: 'https://blog.naver.com/nerb0702/222208757481',
    },
    chapters: [
      {
        num: '01',
        label: '10,000+ CHARACTERS & NUANCE',
        title: '직접 플레이하며 한 문장씩 다듬은 캐릭터 대사의 호흡',
        body:
          '번역기를 보조 도구로만 활용하되, 파리의 실제 지명·역사적 고유 명사는 자료를 직접 찾아 교차 검증했습니다. 텍스트 파일만 보고 기계적으로 옮기지 않고 실제 게임을 처음부터 플레이하며 각 캐릭터의 성격과 말투 뉘앙스가 끝까지 일관되게 살아 있도록 한 문장씩 다듬었습니다.',
        image: `${BASE}images/proj8_rhythm_thief.png`,
        caption: '리듬괴도 R 유저 한글 패치 인게임 대사 적용 화면',
      },
      {
        num: '02',
        label: 'UI GRAPHICS & FEEDBACK LOOP',
        title: 'UI 이미지 한글화와 피드백을 통한 현지화 완성도 향상',
        body:
          '대사뿐만 아니라 플레이어가 가장 자주 마주하는 메뉴·리듬 파트 UI 이미지까지 직접 한글화해 이질감을 줄였습니다. 제작 과정에서 주변 지인들의 피드백과 조언을 적극 수용해 어색한 번역투를 걷어내고 자연스러운 한국어 리듬 게임 경험을 완성했습니다.',
        image: `${BASE}images/proj8_rhythm_thief_2.png`,
        caption: '한글화된 UI 이미지 및 스토리 진행 화면',
      },
    ],
    gallery: [
      { src: `${BASE}images/proj8_rhythm_thief_3.png`, caption: '인게임 한글 패치 적용 스크린샷 3' },
      { src: `${BASE}images/proj8_rhythm_thief_4.png`, caption: '인게임 한글 패치 적용 스크린샷 4' },
    ],
    notes: [
      {
        num: 'CRAFT 01',
        title: '고유 명사 검증과 캐릭터별 어조 통일',
        thought:
          '어드벤처 장르 특성상 파리 지역명·역사적 용어가 틀리거나 캐릭터 말투가 장면마다 흔들리면 스토리 몰입이 쉽게 깨집니다.',
        solution:
          '고유 명사 자료 검증과 실기 플레이 검수를 병행해 캐릭터별 어조와 대사 호흡을 끝까지 일관되게 유지했습니다.',
      },
      {
        num: 'CRAFT 02',
        title: '외부 피드백으로 걷어낸 번역투',
        thought:
          '혼자 오래 번역하다 보면 일본어 어순이나 직역 표현에 익숙해져 어색함을 놓치기 쉬웠습니다.',
        solution:
          '주변 지인들에게 테스트 플레이와 문장 검수를 부탁하고 피드백을 적극 반영해 자연스러운 구어체 현지화로 마무리했습니다.',
      },
    ],
    techSummary:
      '닌텐도 3DS 리듬 어드벤처 타이틀의 1만 자 이상 일본어 텍스트 번역, 고유 명사 검증, UI 이미지 한글화, 실기 검수 및 유저 배포까지 단독으로 완수한 현지화 프로젝트입니다.',
    tags: ['Localization', 'Translation', 'UI Graphics', 'Nintendo 3DS', 'Fan Patch'],
  },
}
