PC.data.home = {
  attention: [
    { project: 'viethealth', tone: 'danger', icon: 'octagon-alert', id: 'Q-2', route: 'initial/clarifications', cta: 'home.att.resolve', ago: ['day', 1],
      title: { en: '2 blocking questions', vi: '2 câu hỏi blocking' },
      meta: { en: 'Scope cannot be frozen until they are answered', vi: 'Chưa thể chốt scope cho đến khi có câu trả lời' } },
    { project: 'saigon-tms', tone: 'info', icon: 'mic', id: 'M-01', route: 'initial/discovery', cta: 'home.att.extract', ago: ['day', 4],
      title: { en: 'Transcript not analysed', vi: 'Transcript chưa phân tích' },
      meta: { en: 'Intro call with Ops Director · extract insights', vi: 'Intro call với Ops Director · trích ý chính' } },
  ],
  last: {
    'saigon-tms': { en: 'Intro call transcript is waiting for insights', vi: 'Transcript intro call đang chờ trích ý chính' },
    'viethealth': { en: '2 blocking questions · BRD v1 in review', vi: '2 câu hỏi blocking · BRD v1 đang review' },
  },
};
