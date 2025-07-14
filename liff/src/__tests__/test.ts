export const config = {
  target: 'http://localhost:8080',
  timeout: 60,
  phases: [
    {
      duration: 1,
      arrivalRate: 10,
    },
  ],
};

export const scenarios = [
  {
    name: 'Register User Scenario',
    flow: [
      {
        post: {
          url: '/form/submitForm',
          json: {
            line: {
              line_id: '{{ $randomString() }}',
              line_name: '{{ $randomString() }}',
            },
            student: {
              name: '{{ $randomString() }}',
              nickname: '{{ $randomString() }}',
              tel: '0812345678',
              school: 'Example School',
              isOld: false,
              course_id: ['MP51V', 'EP51V', 'MP52V'],
            },
            address: '123/45 Sukhumvit Rd, Klongtoei, Bangkok 10110',
            isSending: true,
          },
        },
      },
    ],
  },
];
