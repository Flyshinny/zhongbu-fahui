// 範例資料：尚未設定 scriptUrl 時顯示，讓你先看版面
(function () {
  function photos(prefix, n) {
    var a = [];
    for (var i = 1; i <= n; i++) a.push({ id: 'demo:' + prefix + i, name: prefix + i + '.jpg' });
    return a;
  }
  window.FAHUI_DEMO = {
    updated: new Date().toISOString(),
    years: [
      {
        year: '115', name: '115年', url: '#', cover: 'demo:cover115',
        info: {
          fields: [
            { key: '日期', value: '（範例）115年○月○日（六）～○日（日）' },
            { key: '地點', value: '（範例）○○道院' },
            { key: '地址', value: '台中市（範例地址）' }
          ],
          schedule: [
            { day: '第一天', items: [
              { time: '08:30', text: '報到' },
              { time: '09:00', text: '開班典禮' },
              { time: '10:00', text: '第一堂課' },
              { time: '12:00', text: '午餐' },
              { time: '13:30', text: '第二堂課' }
            ] },
            { day: '第二天', items: [
              { time: '09:00', text: '第三堂課' },
              { time: '11:00', text: '結班典禮' }
            ] }
          ],
          videos: [],
          desc: '這是範例資料。把檔案放進雲端資料夾後，這裡會自動換成真實內容。'
        },
        courses: [
          { order: 1, teacher: '講師甲', title: '課程題目範例一', url: '#', desc: '',
            slides: [{ id: 'demo:s1', name: '投影片.pdf', mime: 'application/pdf' }], photos: photos('c1-', 8), videos: [] },
          { order: 2, teacher: '講師乙', title: '課程題目範例二', url: '#', desc: '',
            slides: [{ id: 'demo:s2', name: '投影片.pdf', mime: 'application/pdf' }], photos: photos('c2-', 5), videos: [] },
          { order: 3, teacher: '講師丙', title: '課程題目範例三', url: '#', desc: '',
            slides: [], photos: photos('c3-', 3), videos: [] }
        ],
        gallery: photos('g115-', 12)
      },
      {
        year: '114', name: '114年', url: '#', cover: null,
        info: { fields: [{ key: '日期', value: '（範例）114年○月○日' }, { key: '地點', value: '（範例）○○道院' }], schedule: [], videos: [], desc: '' },
        courses: [
          { order: 1, teacher: '講師丁', title: '往年課程範例', url: '#', desc: '',
            slides: [], photos: photos('c114-', 4), videos: [] }
        ],
        gallery: photos('g114-', 6)
      }
    ]
  };
})();
