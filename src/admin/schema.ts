// 자체 관리자 — 컬렉션/필드 정의 (src/content.config.ts·src/data/*.json 구조와 1:1)
export type Widget =
  | 'text' | 'textarea' | 'markdown' | 'number' | 'boolean'
  | 'select' | 'datetime' | 'image' | 'list' | 'object';

export interface Field {
  name: string;
  label: string;
  widget: Widget;
  required?: boolean;
  options?: string[];      // select
  default?: unknown;
  fields?: Field[];        // object / list-of-object
  field?: Field;           // list-of-scalar
  hint?: string;
}

export interface Collection {
  name: string;
  label: string;
  icon: string;            // 이모지
  type: 'folder' | 'file';
  folder?: string;         // type=folder: repo 내 디렉토리
  file?: string;           // type=file: 단일 json 경로
  fields: Field[];
  body?: boolean;          // 마크다운 본문 편집 여부(folder md)
  titleField?: string;     // 목록 표시 제목
}

const ICON_OPTIONS = ['mask', 'users', 'tools', 'bulb', 'music', 'palette', 'clipboard', 'megaphone'];

export const COLLECTIONS: Collection[] = [
  {
    name: 'performances',
    label: '공연',
    icon: '🎭',
    type: 'folder',
    folder: 'src/content/performances',
    body: true,
    titleField: 'title',
    fields: [
      { name: 'title', label: '제목', widget: 'text', required: true },
      { name: 'category', label: '구분', widget: 'select', options: ['정기공연', '워크샵'], default: '정기공연' },
      { name: 'round', label: '회차', widget: 'number' },
      { name: 'date', label: '시작일', widget: 'datetime', required: true },
      { name: 'dateEnd', label: '종료일', widget: 'datetime' },
      { name: 'venue', label: '장소', widget: 'text' },
      { name: 'poster', label: '포스터', widget: 'image' },
      { name: 'featured', label: '대표(홈 히어로)로 표시', widget: 'boolean', default: false },
      { name: 'logline', label: '한 줄 소개', widget: 'text' },
      { name: 'synopsis', label: '시놉시스', widget: 'textarea' },
      { name: 'admission', label: '관람료', widget: 'text', default: '무료 관람' },
      { name: 'running', label: '러닝타임', widget: 'text' },
      { name: 'ctaUrl', label: '예매·안내 링크', widget: 'text' },
      { name: 'notice', label: '관람 안내', widget: 'textarea' },
      { name: 'gallery', label: '공연 사진', widget: 'list', field: { name: 'image', label: '사진', widget: 'image' } },
      { name: 'cast', label: '출연', widget: 'list', field: { name: 'name', label: '이름', widget: 'text' } },
      {
        name: 'staff', label: '제작(스태프)', widget: 'list',
        fields: [
          { name: 'role', label: '역할', widget: 'text' },
          { name: 'name', label: '이름', widget: 'text' },
        ],
      },
    ],
  },
  {
    name: 'news',
    label: '소식',
    icon: '💌',
    type: 'folder',
    folder: 'src/content/news',
    body: true,
    titleField: 'title',
    fields: [
      { name: 'title', label: '제목', widget: 'text', required: true },
      { name: 'date', label: '날짜', widget: 'datetime', required: true },
      { name: 'thumbnail', label: '썸네일', widget: 'image' },
      { name: 'pinned', label: '상단 고정(공지)', widget: 'boolean', default: false },
    ],
  },
  {
    name: 'recruit',
    label: '부원 모집',
    icon: '🎀',
    type: 'file',
    file: 'src/data/recruit.json',
    fields: [
      { name: 'isOpen', label: '모집 중(날짜 미설정 시)', widget: 'boolean', default: true },
      { name: 'openFrom', label: '모집 시작일', widget: 'text', hint: 'YYYY-MM-DD (비우면 isOpen 사용)' },
      { name: 'openUntil', label: '모집 마감일', widget: 'text', hint: 'YYYY-MM-DD (D-7 이하면 마감임박)' },
      { name: 'period', label: '모집 기간 안내', widget: 'text' },
      { name: 'target', label: '모집 대상', widget: 'textarea' },
      { name: 'prepare', label: '준비물', widget: 'textarea' },
      { name: 'formUrl', label: '지원 폼 URL', widget: 'text' },
      { name: 'howToApply', label: '지원 방법', widget: 'textarea' },
      { name: 'assurances', label: '안심 문구(pill)', widget: 'list', field: { name: 'text', label: '문구', widget: 'text' } },
      {
        name: 'parts', label: '보직 파트', widget: 'list',
        fields: [
          { name: 'name', label: '이름', widget: 'text' },
          { name: 'icon', label: '아이콘', widget: 'select', options: ICON_OPTIONS },
          { name: 'does', label: '하는 일', widget: 'text' },
          { name: 'forWho', label: '이런 사람에게', widget: 'text' },
        ],
      },
      {
        name: 'faq', label: '자주 묻는 질문', widget: 'list',
        fields: [
          { name: 'q', label: '질문', widget: 'text' },
          { name: 'a', label: '답변', widget: 'textarea' },
        ],
      },
    ],
  },
  {
    name: 'settings',
    label: '동아리 정보',
    icon: '⚙️',
    type: 'file',
    file: 'src/data/settings.json',
    fields: [
      { name: 'name', label: '동아리명(약칭)', widget: 'text' },
      { name: 'nameFull', label: '정식 명칭', widget: 'text' },
      { name: 'nameAlias', label: '별칭', widget: 'text' },
      { name: 'foundedYear', label: '창립 연도', widget: 'number' },
      { name: 'slogan', label: '슬로건', widget: 'text' },
      { name: 'intro', label: '소개글', widget: 'textarea' },
      { name: 'instagram', label: '인스타그램 URL', widget: 'text' },
      { name: 'instagramHandle', label: '인스타그램 핸들', widget: 'text' },
      { name: 'facebook', label: '페이스북 URL', widget: 'text' },
      { name: 'kakao', label: '카카오 채널 URL', widget: 'text' },
      { name: 'email', label: '이메일', widget: 'text' },
      { name: 'location', label: '위치', widget: 'text' },
    ],
  },
];

export const REPO = { owner: 'coo001', name: 'kutheater', branch: 'main' };

export function getCollection(name: string): Collection | undefined {
  return COLLECTIONS.find((c) => c.name === name);
}
