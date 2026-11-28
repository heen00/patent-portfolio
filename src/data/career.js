// type: 'edu' | 'exam' | 'work'
// upcoming: true → 예정 항목 (타임라인 노드를 점선으로 표시)
export const career = [
  {
    period: '2020 — 2025',
    type: 'work',
    title: '수학 학원 · 화상과외 강사',
    desc: '어려운 개념을 구조화해 쉽게 설명하는 일을 해 왔습니다.',
  },
  {
    period: '2025',
    type: 'exam',
    title: '제62회 변리사 시험 1차 합격',
  },
  {
    period: '2026',
    type: 'exam',
    title: '제63회 변리사 시험 최종 합격',
  },
  {
    period: '2027.08',
    type: 'edu',
    title: '서울시립대학교 전자전기컴퓨터공학부 졸업 예정',
    upcoming: true,
  },
];

export const careerTypeLabel = {
  edu: 'Education',
  exam: 'Exam',
  work: 'Experience',
};
