/* =====================================================================
   data.js — Semua isi jadwal. Edit di sini tanpa menyentuh file lain.

   Format item latihan:
     { t:"Cobra Stretch", search:"cobra stretch tutorial", videoUrl:"" }
       • t        : teks tampil
       • search   : kata kunci tombol "Cari" (buka YouTube)
       • videoUrl : (opsional) link embed YouTube atau "assets/videos/x.mp4"
                    -> kalau diisi, tombol jadi "Tutorial" & video tampil di dalam app
   ===================================================================== */

const DATA = {
  daily: [
    { id:'pagi', title:'Rutinitas Pagi', accent:'gold', icon:'sunrise',
      sub:'04.30 – 05.15 · dekompresi tulang belakang',
      items:[
        { t:'Hanging (gelantungan) — 3×30 dtk', search:'dead hang exercise tutorial', videoUrl:'' },
        { t:'Cobra Stretch — 3×20 dtk',          search:'cobra stretch tutorial',       videoUrl:'' },
        { t:'Forward Fold — 2×30 dtk',           search:'standing forward fold stretch', videoUrl:'' },
      ]},
    { id:'makan', title:'Pola Makan Pondok', accent:'sage', icon:'utensils',
      sub:'3× sehari · jangan bolos protein',
      items:[
        'Pagi — nasi 1 kepal + protein ringan (tahu/tempe/telur)',
        'Siang — nasi 1 kepal + protein max, tiriskan minyak, habiskan sayur',
        'Malam — nasi ¾ kepal + protein (pemulihan otot)',
        'Hindari gorengan / mie instan / kerupuk di kantin',
      ]},
    { id:'tidur', title:'Pola Tidur', accent:'sky', icon:'moon',
      sub:'22.00 – 04.30 · ~6.5 jam berkualitas',
      items:[
        'Lepas HP 30 menit sebelum tidur',
        'Tidur sebelum jam 22.00',
      ]},
  ],

  workouts: {
    2:{ name:'Upper · Pull', accent:'sky', icon:'dumbbell', items:[
      { t:'Pull-Up — 4 set × maksimal',             search:'pull up proper form tutorial',     videoUrl:'' },
      { t:'Barbell Bent-Over Row 20kg — 3×10–12',   search:'barbell bent over row tutorial',   videoUrl:'' },
      { t:'Bucket Row — 3×12 (kontraksi punggung)', search:'single arm dumbbell row tutorial', videoUrl:'' },
      { t:'Dumbbell Bicep Curl 6kg — 3×10',         search:'dumbbell bicep curl tutorial',     videoUrl:'' },
    ]},
    5:{ name:'Lower & Core', accent:'sage', icon:'dumbbell', items:[
      { t:'Goblet Squat 20kg — 4×12',               search:'goblet squat tutorial',            videoUrl:'' },
      { t:'Bulgarian Split Squat 6kg — 3×10/kaki',  search:'bulgarian split squat tutorial',   videoUrl:'' },
      { t:'Hanging Leg Raise — 3×10',               search:'hanging leg raise tutorial',       videoUrl:'' },
      { t:'Plank — 3× tahan (min 45 dtk)',          search:'plank proper form tutorial',       videoUrl:'' },
    ]},
    6:{ name:'Upper · Push', accent:'gold', icon:'dumbbell', items:[
      { t:'Dips — 4×8–12 (dada bawah + triceps)',   search:'parallel bar dips tutorial',       videoUrl:'' },
      { t:'Decline Push-Up — 3×12',                 search:'decline push up tutorial',         videoUrl:'' },
      { t:'Barbell Overhead Press 20kg — 3×8–10',   search:'barbell overhead press tutorial',  videoUrl:'' },
      { t:'Diamond Push-Up — 3× maksimal',          search:'diamond push up tutorial',         videoUrl:'' },
    ]},
    0:{ name:'Full Body Conditioning', accent:'sky', icon:'flame', items:[
      { t:'Chin-Up Underhand — 3× maksimal',        search:'chin up tutorial',                 videoUrl:'' },
      { t:'Regular Push-Up — 3×15',                 search:'push up proper form tutorial',     videoUrl:'' },
      { t:'Dumbbell Lunges 6–20kg — 3×12 langkah',  search:'dumbbell lunges tutorial',         videoUrl:'' },
      { t:'Bicycle Crunch / Russian Twist — 3×20',  search:'bicycle crunch tutorial',          videoUrl:'' },
    ]},
  },

  rest:{ name:'Hari Istirahat', accent:'sage', icon:'leaf',
    sub:'pemulihan aktif · latihan lanjut besok',
    items:[ 'Jalan kaki / peregangan ringan', 'Tidur cukup untuk pemulihan otot' ]},
};
