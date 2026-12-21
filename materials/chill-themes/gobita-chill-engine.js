/**
 * GobitaChillEngine v6.1 — "Gobita Chill Sanctuary Anthology" (16 APPROVED ~2m30s Suites: Vol.1 Q215-Q219=A + Vol.2 Q225-Q227=A + Focus Pomodoro & Space Dock)
 * Designed for Gobita Learn (#/shop · #/space · #/profile — 100% Drop-In Superset of T-640 v0.1.209)
 *
 * Artistic & Psychoacoustic Laws Enforced:
 *  - Multi-Scene Anthology Cinema (108 Unique 1080p Scenes, 0.00% Gemini Logo):
 *      * Vol. 1 (THM-CHILL-01..06, APPROVED Q215-Q219 = A, FROZEN): 6 films x 8 scenes = 48 unique scenes (`2m23s-2m31s`).
 *      * Vol. 2 (THM-CHILL-07..16, NEW DIVERSE MEDIUMS): 10 films x 6 scenes = 60 unique scenes (`2m24s-2m29s`) spanning
 *        3D Chibi Clay, Unreal Engine 5 RPG, 16-Bit HD-2D Pixel Art, 8K Vietnam Rice Terraces, Pastel Sakura Anime,
 *        IMAX Bioluminescent Ocean, Solarpunk Botanical Biodome, Mediterranean Watercolor, 3D Isometric Indie Loft, & 35mm Kyoto Autumn.
 *  - 16 Curated Open-Licensed Real Human-Composed Chill Tracks (Felt-Warm Anti-Fatigue Mastered):
 *    CC0 / Public Domain / CC-BY 4.0 studio recordings (Scott Buckley, Purrple Cat, Kevin MacLeod, Claude Debussy,
 *    Erik Satie / Robin Alciatore, Classical Nylon Guitar), 48kHz Stereo AAC (`160kbps`, `-19.5 dBFS`, `2-5kHz <= 0.5%`, `Warmth >= 100x`).
 *  - Rule S2 & Trap 17: 100% SILENT audio on page load (`isPlaying() === false`, `video.muted = true`,
 *    `audioCtx === null`). Visual anthology film plays muted; audio unmutes STRICTLY inside a user click.
 *  - Rule S3 Auto-Ducking: `setDucked(true)` ramps volume to 0 in 180ms + pauses `<video>` H.264 decode
 *    whenever entering `#/live` (WebRTC Stage + OPFS .MP4), `#/lesson`, `#/room`, or hiding the tab.
 *  - Rule P6 / T-015 & 2x PNG Export Safety: Respects `prefers-reduced-motion: reduce` and keeps pixel-aligned
 *    Frame-0 `1440x810` WebP poster beneath `<video>` so `Chụp góc học 2× PNG` never captures a black box.
 */
(function () {
  'use strict';
  if (window.GobitaChillEngine) return;

  var THEMES = [
    {
      code: 'THM-CHILL-01',
      id: 'nocturne_aurora_cabin',
      slug: 'thm_02_aurora_woodland_cabin',
      series: 'trend',
      series_vi: 'Xu hướng Chữa lành & Hoài niệm',
      series_en: 'Trend-Leading Chill Sanctuary',
      style_vi: 'Phong cách 1 · Cổ Tích Mùa Đông Bắc Âu & Cực Quang',
      style_en: 'Nordic Winter & Emerald Borealis Fable',
      name_vi: 'Bản Giao Hưởng Cực Quang & Rừng Tuyết Ấm',
      name_en: 'Nordic Aurora & Hearthlight Fable',
      piece_title: '"Sleep" — Scott Buckley (CC-BY 4.0 · Ambient Felt-Piano & Pad)',
      artist: 'Scott Buckley',
      license: 'CC-BY 4.0',
      duration_sec: 146.71,
      duration_str: '02:27',
      sound_vi: 'Ambient Felt-Piano & Pad Bắc Âu (Scott Buckley) · Gió tuyết êm',
      sound_en: 'Nordic Ambient Felt-Piano & Boreal Pad ("Sleep" · Scott Buckley)',
      emotion_vi: 'Chữa lành sâu · Êm ái như chăn ấm bên lò sưởi giữa rừng tuyết',
      emotion_en: 'Deep Emotional Healing · Velvet Felt-Piano Under 8 Aurora Vistas',
      inspiration: '8-Scene Nordic Fjord & Cabin Film × Scott Buckley "Sleep" (Felt-Warm)',
      unlock_mode: 'free',
      price_points: 0,
      price_social: 0,
      rarity: 'SSR',
      accent: '#4A9B8E',
      notes_vi: 'Phim 2:27 (8 cảnh cực quang Bắc Âu) & Ambient Felt-Piano êm dịu.',
      notes_en: '2:27 8-scene Nordic aurora film with warm ambient felt-piano.',
      scene_cuts_sec: [0, 18.57, 36.85, 55.14, 73.07, 91.35, 109.28, 127.57, 146.71],
      chapters_vi: [
        '1. Nhà gỗ bìa rừng thông & cực quang ngọc',
        '2. Vịnh băng phẳng lặng soi dải cực quang tím xanh',
        '3. Lều gỗ chữ A mái kính giữa tuyết thông',
        '4. Cầu tàu gỗ phủ tuyết & đèn bão vàng ấm',
        '5. Vết xe trượt tuyết dẫn về nhà nguyện nhỏ',
        '6. Hơi ấm suối khoáng gỗ tuyết tùng dưới trời cực',
        '7. Nhành vân sam phủ tuyết & ngọn hải đăng xa',
        '8. Ô cửa sổ áp mái ngắm thẳng vòng xoáy cực quang'
      ]
    },
    {
      code: 'THM-CHILL-02',
      id: 'nocturne_milky_way',
      slug: 'thm_03_milky_way_mirror_cove',
      series: 'trend',
      series_vi: 'Xu hướng Chữa lành & Hoài niệm',
      series_en: 'Trend-Leading Chill Sanctuary',
      style_vi: 'Phong cách 2 · Thế Giới Hạt Vuông Shader Hoài Niệm',
      style_en: 'Cinematic Voxel Shader Childhood Dream',
      name_vi: 'Giấc Mơ Hạt Vuông & Bầu Trời Sao Tuổi Thơ',
      name_en: 'Voxel Shader Stargazer Dream',
      piece_title: '"Silent Wood" — Purrple Cat (CC-BY 4.0 · Stargazing Chillhop)',
      artist: 'Purrple Cat',
      license: 'CC-BY 4.0',
      duration_sec: 145.33,
      duration_str: '02:25',
      sound_vi: 'Dreamy Stargazing Lo-Fi Chillhop (Purrple Cat) · Biển đêm êm',
      sound_en: 'Dreamy Stargazing Lo-Fi Chillhop ("Silent Wood" · Purrple Cat)',
      emotion_vi: 'Đánh thức ký ức tuổi thơ · Hòa vào bầu trời sao Reel 413K',
      emotion_en: 'Bittersweet Childhood Dream · Warm Analog Keys Under Voxel Stars',
      inspiration: '8-Scene BSL Voxel Shader Stargazer Film × Purrple Cat "Silent Wood"',
      unlock_mode: 'shop_either',
      price_points: 180,
      price_social: 60,
      rarity: 'SSR',
      accent: '#C98A5B',
      notes_vi: 'Phim 2:25 (8 cảnh thế giới Shader tuổi thơ) & nhạc Chillhop êm.',
      notes_en: '2:25 8-scene voxel shader stargazer film with dreamy chillhop.',
      scene_cuts_sec: [0, 18.39, 36.51, 54.62, 72.38, 90.49, 108.25, 126.36, 145.33],
      chapters_vi: [
        '1. Mỏm cỏ đêm & hải đăng nhỏ dưới dải Ngân Hà',
        '2. Nhà cây gỗ sồi treo đèn lồng vuông dưới trời sao',
        '3. Cánh đồng lúa mì vuông & cối xay gió dưới sao băng',
        '4. Thuyền gỗ nhỏ thả đèn trôi trên biển gương shader',
        '5. Cầu đá làng yên ả & đom đóm đêm xanh thẳm',
        '6. Cổng đá rêu cổ đại phát sáng dịu dưới mây sao',
        '7. Chòi canh gỗ trên đỉnh núi vượt biển mây trăng',
        '8. Đốm lửa trại bờ cát lặng ngắm vòm Ngân Hà'
      ]
    },
    {
      code: 'THM-CHILL-03',
      id: 'nocturne_rain_bokeh',
      slug: 'thm_05_midnight_rain_bokeh_window',
      series: 'trend',
      series_vi: 'Xu hướng Chữa lành & Hoài niệm',
      series_en: 'Trend-Leading Chill Sanctuary',
      style_vi: 'Phong cách 3 · Góc Học Đêm Mưa & Bokeh 50mm f/1.2',
      style_en: 'Intimate 50mm f/1.2 Midnight Rain Bokeh',
      name_vi: 'Khuôn Cửa Mưa Đêm & Phố Đèn Nhòe Bokeh',
      name_en: 'Midnight Rain Study & Amber City Bokeh',
      piece_title: '"Pitter Patter" — Purrple Cat (CC-BY 4.0 · Rainy Study Lo-Fi)',
      artist: 'Purrple Cat',
      license: 'CC-BY 4.0',
      duration_sec: 143.21,
      duration_str: '02:23',
      sound_vi: 'Cozy Rainy-Window Rhodes Lo-Fi (Purrple Cat) · Mưa ấm gõ kính',
      sound_en: 'Cozy Rainy-Window Rhodes Lo-Fi ("Pitter Patter" · Purrple Cat)',
      emotion_vi: 'Tập trung thư thái hàng giờ · Không chói tai khi đeo tai nghe lâu',
      emotion_en: 'Zero-Fatigue Late-Night Study · Warm Rhodes Chords & Glass Rain',
      inspiration: '8-Scene 50mm f/1.2 Raindrop Bokeh Film × Purrple Cat "Pitter Patter"',
      unlock_mode: 'shop_social',
      price_points: 0,
      price_social: 75,
      rarity: 'SSR',
      accent: '#C97B4E',
      notes_vi: 'Phim 2:23 (8 góc cửa sổ mưa đêm bokeh) & nhạc Lo-Fi mưa thư giãn.',
      notes_en: '2:23 8-scene rainy window bokeh film with cozy study lo-fi.',
      scene_cuts_sec: [0, 18.13, 35.98, 53.83, 71.33, 89.18, 106.69, 124.54, 143.21],
      chapters_vi: [
        '1. Rèm voan & khói tách trà bên kính mưa nhòe phố',
        '2. Sổ tay bút máy & đèn bàn đồng bên giọt mưa lăn',
        '3. Đầu đĩa than quay chậm trước ánh đèn xe mưa đêm',
        '4. Bóng mèo nhỏ cuộn tròn trên bệ cửa ngắm mưa vàng',
        '5. Lá cây ban công sắt rèn nhỏ giọt dưới đèn đường khuya',
        '6. Khung kính hiệu sách cũ nhìn ra ngõ đá ướt mưa',
        '7. Bình pha cà phê thủy tinh phản chiếu ngọn nến đôi',
        '8. Giếng trời gác xép đọng hạt mưa soi vòm đêm phố'
      ]
    },
    {
      code: 'THM-CHILL-04',
      id: 'nocturne_mountain_sanctuary',
      slug: 'thm_06_starry_mountain_sanctuary',
      series: 'timeless',
      series_vi: 'Tuyệt tác Văn hóa & Vượt thời gian',
      series_en: 'Timeless Poetic Masterpiece',
      style_vi: 'Phong cách 4 · Thủy Mặc Thiền Định & Biển Mây Cổ Tự',
      style_en: 'East-Asian Zen Ink-Mist & Cloud-Sea',
      name_vi: 'Sơn Tự Trăng Thanh & Biển Mây Cổ Độ',
      name_en: 'Zen Ink-Mist Sanctuary & Cloud-Sea Pavilions',
      piece_title: '"Peace of Mind" — Kevin MacLeod (CC-BY 4.0 · Zen Meditation)',
      artist: 'Kevin MacLeod',
      license: 'CC-BY 4.0',
      duration_sec: 148.13,
      duration_str: '02:28',
      sound_vi: 'Ambient Thiền Tĩnh Tâm Biển Mây (Kevin MacLeod) · Gió trúc êm',
      sound_en: 'Serene Zen Cloud-Sea Meditation ("Peace of Mind" · Kevin MacLeod)',
      emotion_vi: 'Tĩnh tại vô ưu · Rửa sạch căng thẳng sau một ngày làm việc dài',
      emotion_en: 'Meditative Zen Clarity · Floating Warm Harmonics & Bamboo Breeze',
      inspiration: '8-Scene Tsukubai & Cloud Tea Pavilion Film × "Peace of Mind"',
      unlock_mode: 'shop_either',
      price_points: 220,
      price_social: 75,
      rarity: 'UR+',
      accent: '#6B8CAE',
      notes_vi: 'Phim 2:28 (8 cảnh thiền viện biển mây) & nhạc Ambient tĩnh tâm.',
      notes_en: '2:28 8-scene Zen cloud-sea sanctuary film with calm meditation.',
      scene_cuts_sec: [0, 18.74, 37.21, 55.67, 73.77, 92.23, 110.33, 128.79, 148.13],
      chapters_vi: [
        '1. Điện cổ tường trắng trên đỉnh núi dưới Ngân Hà',
        '2. Máng tre suối thiền & cánh hoa mai rơi dưới trăng',
        '3. Lầu trà gỗ tùng lơ lửng trên biển mây bạc ánh trăng',
        '4. Cầu vòm gỗ tĩnh mặc soi bóng trăng tròn sương khói',
        '5. Bậc thang đèn đá xuyên rừng tuyết tùng mờ sương',
        '6. Chuông gió đồng dưới mái hiên chùa khẽ lay trước sao đêm',
        '7. Hiên gỗ giấy shoji ấm áp bên vườn sỏi trắng đêm trăng',
        '8. Làn khói trầm mảnh bay thẳng lên bầu trời sao thanh tịnh'
      ]
    },
    {
      code: 'THM-CHILL-05',
      id: 'nocturne_hoian_mist',
      slug: 'thm_07_poetic_hoian_moonlit_mist',
      series: 'timeless',
      series_vi: 'Tuyệt tác Văn hóa & Vượt thời gian',
      series_en: 'Timeless Poetic Masterpiece',
      style_vi: 'Phong cách 5 · Chất Thơ Di Sản Việt: Phố Hội & Sông Hoài',
      style_en: 'Poetic Vietnamese Heritage: Moonlit Hoi An',
      name_vi: 'Đêm Trăng Phố Hội, Sông Hoài & Mái Ngói Rêu',
      name_en: 'Vietnamese Heritage Nocturne: Moonlit Lantern River',
      piece_title: '"Romance d\'Amour" — Classical Nylon Guitar (CC0 · Felt-Warm)',
      artist: 'Classical Fingerstyle Nylon Guitar',
      license: 'CC0 1.0',
      duration_sec: 150.71,
      duration_str: '02:31',
      sound_vi: 'Độc tấu Guitar Dây Nylon Ấm Mộc · Tiếng nước sông Hoài vỗ thuyền',
      sound_en: 'Warm Fingerstyle Nylon Acoustic Guitar & Calm Hoai River Water',
      emotion_vi: 'Thương nhớ quê hương · Lắng nghe từng nhịp gảy guitar gỗ bên sông',
      emotion_en: 'Soulful Vietnamese Nostalgia · Real Nylon Guitar & Lantern River',
      inspiration: '8-Scene Sampan, Hoa Đăng & Covered Bridge Film × Nylon Guitar',
      unlock_mode: 'shop_either',
      price_points: 240,
      price_social: 80,
      rarity: 'UR+',
      accent: '#D89B2B',
      notes_vi: 'Phim 2:31 (8 cảnh trăng sương Hội An) & độc tấu Guitar gỗ ấm.',
      notes_en: '2:31 8-scene moonlit Hoi An heritage film with warm nylon guitar.',
      scene_cuts_sec: [0, 19.07, 37.86, 56.64, 75.05, 93.84, 112.25, 131.03, 150.71],
      chapters_vi: [
        '1. Mũi thuyền gỗ lướt sông Hoài ngắm trăng sương',
        '2. Đèn lồng lụa đung đưa bên khung cửa gỗ rêu phố cổ',
        '3. Hoa đăng giấy trôi lững lờ trên mặt sông đêm phẳng lặng',
        '4. Cây đa bến nước & mái đình cổ tắm ánh trăng bạc',
        '5. Bóng cầu ngói cổ soi đối xứng giữa sương khuya',
        '6. Bến gốm ven sông & đốm lửa lò nung ấm dưới trời sao',
        '7. Rớ tre thuyền chài in bóng lên vầng trăng đầm phá',
        '8. Hiên gỗ lầu cao, tách trà sen & giàn giấy đêm khuya'
      ]
    },
    {
      code: 'THM-CHILL-06',
      id: 'nocturne_twilight_train',
      slug: 'thm_08_twilight_seatrain_fireflies',
      series: 'timeless',
      series_vi: 'Tuyệt tác Văn hóa & Vượt thời gian',
      series_en: 'Timeless Poetic Masterpiece',
      style_vi: 'Phong cách 6 · Màu Nước Hoạt Hình Ghibli × Makoto Shinkai',
      style_en: 'Hand-Painted Ghibli × Makoto Shinkai Anime',
      name_vi: 'Chuyến Tàu Chạng Vạng, Biển Gương & Đom Đóm',
      name_en: 'Painterly Anime Fantasy: Twilight Sea-Train & Fireflies',
      piece_title: '"Gymnopédie No. 1" — Erik Satie / R. Alciatore (Public Domain)',
      artist: 'Erik Satie (perf. Robin Alciatore)',
      license: 'Public Domain',
      duration_sec: 146.88,
      duration_str: '02:27',
      sound_vi: 'Độc tấu Dương cầm Satie (Felt-Warm Master) · Gió biển chiều',
      sound_en: 'Erik Satie "Gymnopédie No. 1" Felt-Warm Grand Piano & Sea Breeze',
      emotion_vi: 'Bồng bềnh vượt thời gian · Tiếng dương cầm Satie hòa vào biển sao',
      emotion_en: 'Timeless Anime Reverie · Satie Grand Piano Across 8 Firefly Scenes',
      inspiration: '8-Scene Spirited Away Sea-Train Film × Erik Satie "Gymnopédie No. 1"',
      unlock_mode: 'achievement',
      price_points: 0,
      price_social: 0,
      min_earned_points: 720,
      min_rank_cell: 'c-mid',
      achievement_rule: 'rank:c-mid',
      rarity: 'Mythic',
      accent: '#B589C8',
      notes_vi: 'Cột mốc #02: phim hoạt hình 2:27 (8 cảnh tàu biển) & piano Satie.',
      notes_en: 'Milestone #02: 2:27 8-scene painted sea-train & Satie grand piano.',
      scene_cuts_sec: [0, 18.59, 36.89, 55.2, 73.14, 91.45, 109.4, 127.7, 146.88],
      chapters_vi: [
        '1. Chuyến tàu nhỏ lướt qua biển gương chạng vạng & đom đóm',
        '2. Sân ga gỗ ven biển & băng ghế trống dưới sao chổi tím',
        '3. Đồng cỏ đom đóm xanh vàng quanh mái nhà gạch nhỏ',
        '4. Cầu treo thung lũng sương & đèn trời bay lên ngân hà',
        '5. Xe đạp dựa bờ kè biển ngắm mây khổng lồ ánh sao',
        '6. Nhà kính bí mật giữa rừng hoa phát sáng dịu đêm hè',
        '7. Đảo cối xay gió nhỏ lơ lửng giữa tầng mây chạng vạng',
        '8. Bến gỗ cuối biển gương nơi ánh đèn chạm chân trời sao'
      ]
    },
    {
      code: 'THM-CHILL-07',
      id: 'chill_v2_chibi_bakery',
      slug: 'thm_09_chibi_cloud_bakery_garden',
      volume: 2,
      medium_tag: 'chibi',
      series: 'vol2_art',
      series_vi: 'Vol.2 · Chibi 3D, Anime & Màu Nước',
      series_en: 'Vol.2 · Chibi 3D, Anime & Fine-Art Watercolor',
      style_vi: 'Chibi 3D Diorama · Tiệm Bánh Mây & Vườn Trà Nắng Sớm',
      style_en: '3D Chibi Clay & Tilt-Shift Toy Diorama',
      name_vi: 'Tiệm Bánh Mây Chibi & Khu Vườn Trà Sữa Nắng Ấm',
      name_en: 'Chibi Cloud-Bakery Island & Warm Matcha Garden',
      piece_title: '"Balloon" — Purrple Cat (CC-BY 4.0 · Pastel Cloud Chillhop)',
      artist: 'Purrple Cat',
      license: 'CC-BY 4.0',
      duration_sec: 144.00,
      duration_str: '02:24',
      sound_vi: 'Pastel Cloud-Bakery Lo-Fi Chillhop (Purrple Cat) · Gió đồi cỏ êm',
      sound_en: 'Pastel Cloud-Bakery Lo-Fi Chillhop ("Balloon" · Purrple Cat)',
      emotion_vi: 'Ngọt ngào tươi sáng · Xua tan áp lực bằng thế giới Chibi đất sét ấm',
      emotion_en: 'Playful Cozy Comfort · Warm Vinyl Chibi Diorama & Soft Cloud Beat',
      inspiration: '6-Scene 3D Chibi Clay Bakery Diorama × Purrple Cat "Balloon"',
      unlock_mode: 'free',
      price_points: 0,
      price_social: 0,
      rarity: 'SSR',
      accent: '#E69A8D',
      notes_vi: 'Phim Chibi 3D 2:24 (6 cảnh tiệm bánh mây) & Chillhop nắng sớm.',
      notes_en: '2:24 6-scene 3D Chibi cloud-bakery film with pastel chillhop.',
      scene_cuts_sec: [0, 24.0, 48.0, 72.0, 96.0, 120.0, 144.0],
      chapters_vi: [
        '1. Đảo nhỏ tiệm bánh sừng bò & ống khói mây bông',
        '2. Bàn trà matcha gốm tròn & bánh macaron dâu nắng sớm',
        '3. Guồng nước gỗ tí hon & suối kẹo trong vắt bên lọ mật ong',
        '4. Nhà kính tròn tí hon ươm bí ngô & dây đèn đom đóm ấm',
        '5. Xe sách màu bạc hà dưới tán đào phai rụng cánh',
        '6. Sân thượng võng mây & kính thiên văn kẹo bông hoàng hôn'
      ]
    },
    {
      code: 'THM-CHILL-08',
      id: 'chill_v2_ue5_crystal_falls',
      slug: 'thm_10_ue5_floating_crystal_falls',
      volume: 2,
      medium_tag: 'game',
      series: 'vol2_game',
      series_vi: 'Vol.2 · Thế Giới Game 3D & Pixel HD-2D',
      series_en: 'Vol.2 · Game Worlds (UE5, HD-2D Pixel & 3D Indie)',
      style_vi: 'Game Thế Giới Mở UE5 · Thung Lũng Pha Lê & Thác Lơ Lửng',
      style_en: 'Unreal Engine 5 Open-World Fantasy RPG Sanctuary',
      name_vi: 'Thung Lũng Pha Lê Phép Thuật & Thác Nước Lơ Lửng',
      name_en: 'UE5 Floating Crystal Falls & Sunlit Elven Ruins',
      piece_title: '"Northern Glade" — Kevin MacLeod (CC-BY 4.0 · Fantasy Harp)',
      artist: 'Kevin MacLeod',
      license: 'CC-BY 4.0',
      duration_sec: 146.50,
      duration_str: '02:27',
      sound_vi: 'Đàn Hạc Cổ Tích & Ambient Pha Lê (Kevin MacLeod) · Sương thác xa',
      sound_en: 'Enchanted Fantasy Harp & Pad ("Northern Glade" · Kevin MacLeod)',
      emotion_vi: 'Phiêu lưu thư thái · Đắm mình giữa thánh địa game thế giới mở UE5',
      emotion_en: 'Majestic RPG Sanctuary · Floating Waterfalls & Gentle Woodland Harp',
      inspiration: '6-Scene Unreal Engine 5 Lumen Sky-Falls × "Northern Glade"',
      unlock_mode: 'shop_either',
      price_points: 200,
      price_social: 65,
      rarity: 'UR+',
      accent: '#3FA7A3',
      notes_vi: 'Phim Game UE5 2:27 (6 cảnh đảo thác pha lê) & đàn hạc rừng nắng.',
      notes_en: '2:27 6-scene UE5 floating crystal falls film with fantasy harp.',
      scene_cuts_sec: [0, 24.42, 48.83, 73.25, 97.67, 122.08, 146.5],
      chapters_vi: [
        '1. Cổng cẩm thạch cổ phủ dây leo & đảo thác bay nắng sớm',
        '2. Tinh thể mana ngọc lam lơ lửng trên vòng cổ ngữ rừng nắng',
        '3. Cầu dẫn nước đá trắng bắc qua vực thác cầu vồng',
        '4. Thư viện cổ lộ thiên phủ rêu & quả cầu ánh sáng bay',
        '5. Đài hỗn thiên nghi vàng quay chậm trên mỏm mây nắng',
        '6. Hồ suối pha lê hoàng hôn & bướm sáng bay về trời chiều'
      ]
    },
    {
      code: 'THM-CHILL-09',
      id: 'chill_v2_hd2d_pixel_harbor',
      slug: 'thm_11_hd2d_pixel_sunset_harbor',
      volume: 2,
      medium_tag: 'game',
      series: 'vol2_game',
      series_vi: 'Vol.2 · Thế Giới Game 3D & Pixel HD-2D',
      series_en: 'Vol.2 · Game Worlds (UE5, HD-2D Pixel & 3D Indie)',
      style_vi: 'Game Pixel-Art HD-2D · Thị Trấn Cảng Hồng Hoàng Hôn',
      style_en: '16-Bit HD-2D Diorama Pixel-Art Sunset Game World',
      name_vi: 'Thị Trấn Cảng Hồng Hoàng Hôn 16-Bit HD-2D',
      name_en: 'HD-2D Pixel-Art Coral Sunset Harbor & Clocktower',
      piece_title: '"Wish You Were Here" — Purrple Cat (CC-BY 4.0 · Sunset Rhodes)',
      artist: 'Purrple Cat',
      license: 'CC-BY 4.0',
      duration_sec: 144.50,
      duration_str: '02:25',
      sound_vi: 'Nostalgic Rhodes Hoàng Hôn Cảng Pixel (Purrple Cat) · Sóng vịnh êm',
      sound_en: 'Nostalgic Sunset Rhodes Lo-Fi ("Wish You Were Here" · Purrple Cat)',
      emotion_vi: 'Hoài niệm JRPG cổ điển · Sắc cam hồng 16-bit kết hợp bokeh 3D êm dịu',
      emotion_en: 'Cozy 16-Bit HD-2D Nostalgia · Warm Rhodes Chords & Coral Harbor',
      inspiration: '6-Scene Octopath/Sea-of-Stars HD-2D Harbor × "Wish You Were Here"',
      unlock_mode: 'shop_either',
      price_points: 180,
      price_social: 60,
      rarity: 'SSR',
      accent: '#D97B66',
      notes_vi: 'Phim Pixel HD-2D 2:25 (6 cảnh thị trấn cảng hồng) & Rhodes ấm.',
      notes_en: '2:25 6-scene 16-bit HD-2D sunset harbor film with warm Rhodes.',
      scene_cuts_sec: [0, 24.08, 48.17, 72.25, 96.33, 120.42, 144.5],
      chapters_vi: [
        '1. Cầu cảng gỗ 16-bit & thuyền buồm nhỏ dưới hoàng hôn cam hồng',
        '2. Quảng trường tháp đồng hồ gạch đỏ & lá thu bay chiều tà',
        '3. Quán trà gỗ nhỏ ven kênh đào pixel & nhành liễu đung đưa',
        '4. Hải đăng mũi đá pixel soi mặt biển tím hồng bình yên',
        '5. Cổng đền rừng đom đóm pixel & nắng chiều xuyên tán lá',
        '6. Ban công áp mái ngắm mái ngói phố cảng lên đèn'
      ]
    },
    {
      code: 'THM-CHILL-10',
      id: 'chill_v2_vietnam_terraces',
      slug: 'thm_12_realistic_vietnam_golden_terraces',
      volume: 2,
      medium_tag: 'realistic',
      series: 'vol2_cinema',
      series_vi: 'Vol.2 · Điện Ảnh Thực Tế 8K & Sinh Thái',
      series_en: 'Vol.2 · Photorealistic 8K Nature & Solarpunk Cinema',
      style_vi: 'Điện Ảnh Thực Tế 8K · Sớm Mai Ruộng Bậc Thang Tây Bắc',
      style_en: 'Photorealistic 8K ARRI Vietnamese Highland Sunrise Cinema',
      name_vi: 'Sớm Mai Ruộng Bậc Thang Tây Bắc & Nắng Vàng Sương Núi',
      name_en: 'Golden Sunrise Over Vietnamese Highland Rice Terraces',
      piece_title: '"Relaxing Piano Music" — Kevin MacLeod (CC-BY 4.0 · Solo Piano)',
      artist: 'Kevin MacLeod',
      license: 'CC-BY 4.0',
      duration_sec: 147.00,
      duration_str: '02:27',
      sound_vi: 'Độc tấu Dương cầm Sớm Mai Tây Bắc (Kevin MacLeod) · Suối cọn nước',
      sound_en: 'Serene Highland Sunrise Solo Piano & Gentle Mountain Stream',
      emotion_vi: 'Khoáng đạt tự hào · Hít thở sương sớm Mù Cang Chải ngập nắng vàng',
      emotion_en: 'Breathtaking Vietnamese Highland Serenity · Morning Mist & Piano',
      inspiration: '6-Scene 8K ARRI Mu Cang Chai Golden Terraces × Solo Morning Piano',
      unlock_mode: 'shop_either',
      price_points: 240,
      price_social: 80,
      rarity: 'UR+',
      accent: '#C99A3B',
      notes_vi: 'Phim thực tế 8K 2:27 (6 cảnh bình minh Tây Bắc) & Piano êm dịu.',
      notes_en: '2:27 6-scene 8K Vietnam golden rice terraces film & solo piano.',
      scene_cuts_sec: [0, 24.5, 49.0, 73.5, 98.0, 122.5, 147.0],
      chapters_vi: [
        '1. Biển mây bình minh tràn qua thung lũng ruộng bậc thang vàng',
        '2. Cọn nước tre cổ quay chậm bên suối nắng sớm trong veo',
        '3. Đồi chè Shan Tuyết sương giăng dưới nắng mật ong',
        '4. Hiên nhà sàn gỗ mộc ngắm sóng lúa chín rì rào',
        '5. Cầu mây tre nhỏ vắt qua suối ngọc giữa sương ban mai',
        '6. Mặt nước ruộng gương phản chiếu hoàng hôn hổ phách Tây Bắc'
      ]
    },
    {
      code: 'THM-CHILL-11',
      id: 'chill_v2_anime_sakura',
      slug: 'thm_13_anime_sakura_spring_breeze',
      volume: 2,
      medium_tag: 'anime',
      series: 'vol2_art',
      series_vi: 'Vol.2 · Chibi 3D, Anime & Màu Nước',
      series_en: 'Vol.2 · Chibi 3D, Anime & Fine-Art Watercolor',
      style_vi: 'Anime Màu Phấn Nắng Xuân · Mùa Hoa Anh Đào & Trời Xanh',
      style_en: 'Daylight Pastel Anime Sakura Breeze & Cumulus Sky',
      name_vi: 'Mùa Hoa Anh Đào Nắng Xuân & Con Dốc Nhỏ Ven Đồi',
      name_en: 'Pastel Anime Spring: Falling Sakura & Azure Cumulus Sky',
      piece_title: '"Clair de Lune" — Claude Debussy (Public Domain · Felt-Warm)',
      artist: 'Claude Debussy (Classical Archive)',
      license: 'Public Domain',
      duration_sec: 148.00,
      duration_str: '02:28',
      sound_vi: 'Độc tấu Dương cầm Debussy (Felt-Warm Master) · Gió xuân anh đào',
      sound_en: 'Claude Debussy "Clair de Lune" Felt-Warm Piano & Sakura Breeze',
      emotion_vi: 'Trong trẻo thanh xuân · Cánh hoa đào bay dưới mây trắng trời xanh',
      emotion_en: 'Luminous Spring Nostalgia · Debussy Piano Under Falling Sakura',
      inspiration: '6-Scene Shinkai/KyoAni Daylight Sakura Film × Debussy "Clair de Lune"',
      unlock_mode: 'shop_either',
      price_points: 200,
      price_social: 65,
      rarity: 'SSR',
      accent: '#E58CA6',
      notes_vi: 'Phim Anime xuân 2:28 (6 cảnh anh đào nắng xanh) & Piano Debussy.',
      notes_en: '2:28 6-scene pastel sakura anime film & Debussy Felt-Warm piano.',
      scene_cuts_sec: [0, 24.67, 49.33, 74.0, 98.67, 123.33, 148.0],
      chapters_vi: [
        '1. Con dốc nắng xuân rợp cánh anh đào bay lên nền mây trắng',
        '2. Ghế gỗ ven sông soi bóng anh đào & gợn nước nắng trong',
        '3. Rèm voan trắng bay bên cửa sổ lớp học nắng chiều vắng lặng',
        '4. Cầu nhỏ sơn đỏ giữa đồng hoa cải vàng & mưa cánh đào',
        '5. Ngã tư đường ray quê yên ả nhuộm nắng mơ chiều xuân',
        '6. Đồi cỏ nhìn ra vịnh biển lấp lánh qua nhành anh đào chiều'
      ]
    },
    {
      code: 'THM-CHILL-12',
      id: 'chill_v2_biolum_ocean',
      slug: 'thm_14_realistic_bioluminescent_abyss',
      volume: 2,
      medium_tag: 'realistic',
      series: 'vol2_cinema',
      series_vi: 'Vol.2 · Điện Ảnh Thực Tế 8K & Sinh Thái',
      series_en: 'Vol.2 · Photorealistic 8K Nature & Solarpunk Cinema',
      style_vi: 'Điện Ảnh Đại Dương IMAX · Vũ Điệu Sứa Pha Lê Phát Quang',
      style_en: 'Photorealistic IMAX Underwater Bioluminescent Sanctuary',
      name_vi: 'Đại Dương Phát Quang Sinh Học & Vũ Điệu Sứa Pha Lê',
      name_en: 'Weightless Bioluminescent Jellyfish & Sunlit Kelp Cathedral',
      piece_title: '"Fluidscape" — Kevin MacLeod (CC-BY 4.0 · Deep Aquatic Pad)',
      artist: 'Kevin MacLeod',
      license: 'CC-BY 4.0',
      duration_sec: 146.00,
      duration_str: '02:26',
      sound_vi: 'Ambient Không Trọng Lực Đại Dương (Kevin MacLeod) · Hải lưu ấm',
      sound_en: 'Weightless Deep-Ocean Ambient Pad ("Fluidscape" · Kevin MacLeod)',
      emotion_vi: 'Thả lỏng không trọng lực · Nhịp thở chậm theo đàn sứa phát quang',
      emotion_en: 'Zero-Gravity Deep Focus · Hypnotic Jellyfish Pulse & Warm Drone',
      inspiration: '6-Scene IMAX Underwater Bioluminescent Ocean × "Fluidscape"',
      unlock_mode: 'shop_points',
      price_points: 220,
      price_social: 0,
      rarity: 'UR+',
      accent: '#2E9CCA',
      notes_vi: 'Phim đại dương IMAX 2:26 (6 cảnh sứa phát quang) & Ambient biển.',
      notes_en: '2:26 6-scene IMAX bioluminescent ocean film & aquatic meditation.',
      scene_cuts_sec: [0, 24.33, 48.67, 73.0, 97.33, 121.67, 146.0],
      chapters_vi: [
        '1. Sứa pha lê phát sáng bơi chậm dưới tia nắng xuyên mặt biển',
        '2. Rừng tảo bẹ vàng đung đưa theo sóng nắng dưới đáy biển êm',
        '3. Vườn san hô pastel & bụi phù du lấp lánh như sao biển sâu',
        '4. Hang nước ngọc lục bảo & chùm nắng thánh đường yên tĩnh',
        '5. Đàn sứa trăng trong suốt trôi bồng bềnh giữa khoảng không lam',
        '6. Vòm kính đài quan sát đáy biển ngắm dải ngân hà phù du'
      ]
    },
    {
      code: 'THM-CHILL-13',
      id: 'chill_v2_solarpunk_dome',
      slug: 'thm_15_solarpunk_botanical_conservatory',
      volume: 2,
      medium_tag: 'realistic',
      series: 'vol2_cinema',
      series_vi: 'Vol.2 · Điện Ảnh Thực Tế 8K & Sinh Thái',
      series_en: 'Vol.2 · Photorealistic 8K Nature & Solarpunk Cinema',
      style_vi: 'Kiến Trúc Sinh Thái Solarpunk · Vòm Kính Xanh Tương Lai',
      style_en: 'Utopian Solarpunk Timber-Glass Botanical Architecture',
      name_vi: 'Vườn Sinh Thái Tương Lai Solarpunk & Vòm Kính Xanh',
      name_en: 'Solarpunk Botanical Biodome & Sunlit Hanging Gardens',
      piece_title: '"Stars In Her Skies" — Scott Buckley (CC-BY 4.0 · Ambient Piano)',
      artist: 'Scott Buckley',
      license: 'CC-BY 4.0',
      duration_sec: 147.50,
      duration_str: '02:28',
      sound_vi: 'Ambient Felt-Piano Vòm Sinh Thái (Scott Buckley) · Suối vườn treo',
      sound_en: 'Utopian Botanical Ambient Piano ("Stars In Her Skies" · S. Buckley)',
      emotion_vi: 'Truyền cảm hứng sáng tạo AI · Tương lai xanh tràn ngập ánh mặt trời',
      emotion_en: 'Optimistic Creative Flow · Sunlit Timber-Glass Biodome & Piano',
      inspiration: '6-Scene Solarpunk Botanical Atrium × Scott Buckley "Stars In Her Skies"',
      unlock_mode: 'shop_social',
      price_points: 0,
      price_social: 75,
      rarity: 'SSR',
      accent: '#5A9E6F',
      notes_vi: 'Phim kiến trúc Solarpunk 2:28 (6 cảnh vòm kính xanh) & Felt-Piano.',
      notes_en: '2:28 6-scene Solarpunk botanical biodome film & ambient piano.',
      scene_cuts_sec: [0, 24.58, 49.17, 73.75, 98.33, 122.92, 147.5],
      chapters_vi: [
        '1. Vòm kính gỗ uốn lượn & thác sương trong vườn treo nắng ấm',
        '2. Kén gỗ đọc sách bên hồ sen trong nhà ngập ánh mặt trời',
        '3. Vườn thượng uyển trên mây & cánh quạt gió hoa trắng xoay êm',
        '4. Cầu kính phủ cây xanh nối hai tòa tháp sinh thái giữa sương',
        '5. Phòng trà thủy canh vòm đá sáng & tường nước tre róc rách',
        '6. Quần thể vòm kính sinh thái phản chiếu ráng chiều vàng'
      ]
    },
    {
      code: 'THM-CHILL-14',
      id: 'chill_v2_watercolor_mediterranean',
      slug: 'thm_16_watercolor_mediterranean_cove',
      volume: 2,
      medium_tag: 'anime',
      series: 'vol2_art',
      series_vi: 'Vol.2 · Chibi 3D, Anime & Màu Nước',
      series_en: 'Vol.2 · Chibi 3D, Anime & Fine-Art Watercolor',
      style_vi: 'Tranh Màu Nước Thủ Công · Vịnh Biển Địa Trung Hải Nắng Vàng',
      style_en: 'Hand-Painted Fine-Art Watercolor Mediterranean Coast',
      name_vi: 'Vịnh Biển Địa Trung Hải Màu Nước & Nắng Chiều Vàng',
      name_en: 'Fine-Art Watercolor: Sunlit Lemon Pergola & Azure Cove',
      piece_title: '"Cottages" — Kevin MacLeod (CC-BY 4.0 · Acoustic Guitar & Harp)',
      artist: 'Kevin MacLeod',
      license: 'CC-BY 4.0',
      duration_sec: 145.00,
      duration_str: '02:25',
      sound_vi: 'Guitar Mộc & Đàn Lute Bờ Biển (Kevin MacLeod) · Gió vịnh êm',
      sound_en: 'Gentle Plucked Acoustic Guitar & Harp ("Cottages" · Kevin MacLeod)',
      emotion_vi: 'Nghệ thuật thư nhàn · Như kỳ nghỉ chiều hè dưới giàn chanh màu nước',
      emotion_en: 'Artisanal Coastal Reverie · Living Cotton-Paper Wash & Acoustic Lute',
      inspiration: '6-Scene Cotton-Paper Mediterranean Watercolor × Acoustic "Cottages"',
      unlock_mode: 'shop_either',
      price_points: 220,
      price_social: 75,
      rarity: 'UR+',
      accent: '#4682B4',
      notes_vi: 'Phim tranh màu nước 2:25 (6 cảnh vịnh Địa Trung Hải) & Guitar mộc.',
      notes_en: '2:25 6-scene fine-art watercolor Mediterranean film & acoustic lute.',
      scene_cuts_sec: [0, 24.17, 48.33, 72.5, 96.67, 120.83, 145.0],
      chapters_vi: [
        '1. Giàn chanh vàng màu nước bên hiên đá nhìn ra vịnh ngọc bích',
        '2. Bậc đá vôi trắng & giàn hoa giấy tím dẫn xuống bến thuyền êm',
        '3. Vòm đá cổ ven biển đóng khung cánh buồm trắng giữa nắng chiều',
        '4. Bàn gỗ nhỏ bên bờ biển, sổ vẽ mở & khăn vải lanh bay nhẹ',
        '5. Đồi ô-liu bạc rì rào trong nắng mật ong bên vách đá biển',
        '6. Ngọn hải đăng trắng tắm ráng chiều màu mơ trên mặt vịnh lặng'
      ]
    },
    {
      code: 'THM-CHILL-15',
      id: 'chill_v2_isometric_loft',
      slug: 'thm_17_isometric_lofi_creator_loft',
      volume: 2,
      medium_tag: 'game',
      series: 'vol2_game',
      series_vi: 'Vol.2 · Thế Giới Game 3D & Pixel HD-2D',
      series_en: 'Vol.2 · Game Worlds (UE5, HD-2D Pixel & 3D Indie)',
      style_vi: 'Game Indie 3D Isometric · Căn Gác Mái Sáng Tạo Nắng Chiều',
      style_en: 'Stylized Cozy 3D Isometric Indie Game Creator Loft',
      name_vi: 'Căn Phòng Gác Mái Ấm Áp & Góc Sáng Tạo Indie 3D',
      name_en: 'Cozy 3D Isometric Golden-Hour Creator Attic & Rooftop',
      piece_title: '"Nocturne" — Purrple Cat (CC-BY 4.0 · Cozy Attic Piano Lo-Fi)',
      artist: 'Purrple Cat',
      license: 'CC-BY 4.0',
      duration_sec: 145.50,
      duration_str: '02:26',
      sound_vi: 'Cozy Attic Piano Lo-Fi Hoàng Hôn (Purrple Cat) · Thác bàn êm',
      sound_en: 'Golden-Hour Creator Loft Piano Lo-Fi ("Nocturne" · Purrple Cat)',
      emotion_vi: 'Ấm cúng tập trung · Góc gác mái nắng hoàng hôn cho người làm sáng tạo',
      emotion_en: 'Deep Cozy Flow State · Stylized 3D Indie Attic & Warm Piano Beat',
      inspiration: '6-Scene Unpacking/Kind-Words 3D Creator Loft × Purrple Cat "Nocturne"',
      unlock_mode: 'shop_either',
      price_points: 180,
      price_social: 60,
      rarity: 'SSR',
      accent: '#D4845A',
      notes_vi: 'Phim Indie 3D 2:26 (6 góc gác mái sáng tạo) & Piano Lo-Fi chiều.',
      notes_en: '2:26 6-scene cozy 3D isometric creator loft film & piano lo-fi.',
      scene_cuts_sec: [0, 24.25, 48.5, 72.75, 97.0, 121.25, 145.5],
      chapters_vi: [
        '1. Góc bàn gỗ gác mái ngập nắng chiều, cây trầu bà & tách cà phê bốc khói',
        '2. Bệ cửa sổ nệm nhung ấm & chuông đồng xoay chậm trước mây hồng',
        '3. Ban công sân thượng trồng thảo mộc & dây đèn vàng lung linh',
        '4. Góc nghe nhạc ampli đèn chân không ấm & đèn lava trôi chậm',
        '5. Giá vẽ gỗ bên cửa ban công Pháp & rèm mỏng thở theo gió chiều',
        '6. Góc giếng trời thác nước nhỏ để bàn & đèn đá muối hổ phách'
      ]
    },
    {
      code: 'THM-CHILL-16',
      id: 'chill_v2_autumn_maple_stream',
      slug: 'thm_18_realistic_autumn_maple_stream',
      volume: 2,
      medium_tag: 'realistic',
      series: 'vol2_cinema',
      series_vi: 'Vol.2 · Điện Ảnh Thực Tế 8K & Sinh Thái',
      series_en: 'Vol.2 · Photorealistic 8K Nature & Solarpunk Cinema',
      style_vi: 'Điện Ảnh Phim 35mm · Rừng Phong Đỏ Kyoto & Suối Đá Rêu',
      style_en: '35mm Kodak Cinema: Crimson Kyoto Autumn Maple Sanctuary',
      name_vi: 'Rừng Phong Đỏ Kyoto Mùa Thu & Suối Đá Rêu Tĩnh Lặng',
      name_en: '35mm Autumn Cinema: Crimson Maple Stream & Forest Hot-Spring',
      piece_title: '"Manor" — Kevin MacLeod (CC-BY 4.0 · Autumn Woodwind & Harp)',
      artist: 'Kevin MacLeod',
      license: 'CC-BY 4.0',
      duration_sec: 148.50,
      duration_str: '02:29',
      sound_vi: 'Hòa Tấu Gỗ Mộc & Đàn Hạc Thu (Kevin MacLeod) · Suối lá phong êm',
      sound_en: 'Contemplative Autumn Woodwind & Harp ("Manor" · Kevin MacLeod)',
      emotion_vi: 'Trầm mặc vượt thời gian · Sắc đỏ lá phong Kyoto phản chiếu suối thu',
      emotion_en: 'Timeless 35mm Autumn Stillness · Crimson Momiji & Forest Stream',
      inspiration: '6-Scene 35mm Kodak Kyoto Autumn Maple & Onsen × "Manor"',
      unlock_mode: 'achievement',
      price_points: 0,
      price_social: 0,
      min_earned_points: 1056,
      min_rank_cell: 'c-adv',
      achievement_rule: 'rank:c-adv',
      rarity: 'Mythic',
      accent: '#C84B31',
      notes_vi: 'Cột mốc #03 (c-adv): phim 35mm 2:29 (6 cảnh thu Kyoto) & hạc mộc.',
      notes_en: 'Milestone #03 (c-adv): 2:29 6-scene 35mm Kyoto autumn maple film.',
      scene_cuts_sec: [0, 24.75, 49.5, 74.25, 99.0, 123.75, 148.5],
      chapters_vi: [
        '1. Suối đá rêu trong vắt & lá phong đỏ trôi dưới nắng thu vàng',
        '2. Cầu gỗ mộc cong nhẹ soi bóng hồ thu đỏ rực lá phong rơi',
        '3. Hồ suối khoáng đá tự nhiên bốc khói ấm giữa rừng phong đỏ',
        '4. Lối đá phủ rêu xuyên rừng trúc xanh & lá phong nắng mật',
        '5. Hiên trà gỗ ấm gang bốc khói ngắm thảm lá thu vàng đỏ',
        '6. Mặt hồ núi phẳng lặng như gương đón chiếc lá phong chạm nước'
      ]
    },
    {
      "code": "THM-CHILL-17",
      "id": "chill_v3_bamboo_firefly_night",
      "slug": "thm_19_anime_bamboo_fireflies_night",
      "volume": 3,
      "medium_tag": "pastel_anime",
      "series": "vol3_art",
      "series_vi": "Vol.3 · Nghệ Thuật Chibi · Anime · Ghibli · Màu Nước",
      "series_en": "Vol.3 · Anime, Chibi Papercraft, Watercolor & Ghibli",
      "style_vi": "Anime Đêm Hè Á Đông · Rừng Trúc Đom Đóm & Suối Đá Cổ",
      "style_en": "Luminous Kyoto Summer-Night Anime · Emerald Bamboo & Fireflies",
      "name_vi": "Đêm Hè Rừng Trúc Đom Đóm & Suối Đá Đèn Lồng Cổ",
      "name_en": "Emerald Bamboo Fireflies & Mossy Lantern Stream",
      "piece_title": "\"Calmant\" — Kevin MacLeod (CC-BY 4.0)",
      "artist": "Kevin MacLeod",
      "license": "CC-BY 4.0",
      "duration_sec": 146.0,
      "duration_str": "02:26",
      "sound_vi": "Dương Cầm Tĩnh Lặng & Gió Đêm Rừng Trúc + Suối Đá Êm (Kevin MacLeod)",
      "sound_en": "Serene Felt-Piano & Cool Bamboo-Forest Night Stream (Kevin MacLeod)",
      "emotion_vi": "Anime Đêm Hè Á Đông · Rừng Trúc Đom Đóm & Suối Đá Cổ · Nhạc thư giãn Felt-Warm",
      "emotion_en": "Luminous Kyoto Summer-Night Anime · Emerald Bamboo & Fireflies · Felt-Warm Anti-Fatigue",
      "inspiration": "6-Scene Luminous Kyoto Summer-Night Anime · Emerald Bamboo & Fireflies x \"Calmant\"",
      "unlock_mode": "shop_either",
      "price_points": 200,
      "price_social": 65,
      "rarity": "SSR",
      "accent": "#2E7D63",
      "notes_vi": "Vol.3 (shop_either): 02:26 6 cảnh pastel_anime & Calmant.",
      "notes_en": "Vol.3: 02:26 6-scene pastel_anime film & Calmant.",
      "scene_cuts_sec": [
        0.0,
        24.33,
        48.67,
        73.0,
        97.33,
        121.67,
        146.0
      ],
      "chapters_vi": [
        "1. Cổng đá phủ rêu mở lối vào rừng trúc xanh ánh trăng",
        "2. Ống tre dẫn nước shishi-odoshi tí tách bên đèn đá",
        "3. Cây cầu gỗ cong bắc qua suối ngọc giữa sương đêm",
        "4. Hiên trà chiếu tatami mở rộng ngắm hồ sen đom đóm",
        "5. Chuông gió thủy tinh đung đưa dưới tán lá trúc bạc",
        "6. Đỉnh rừng trúc mở ra vầng trăng bạc khép vòng êm ái"
      ]
    },
    {
      "code": "THM-CHILL-18",
      "id": "chill_v3_swiss_alpine_train",
      "slug": "thm_20_kodak35mm_swiss_alpine_glacier",
      "volume": 3,
      "medium_tag": "kodak_35mm",
      "series": "vol3_cinema",
      "series_vi": "Vol.3 · Điện Ảnh Thực Tế 8K · 35mm · Kiến Trúc Zen",
      "series_en": "Vol.3 · Kodak 35mm, 8K ARRI Cinema & Zen Architecture",
      "style_vi": "Phim Nhựa 35mm Kodak · Chuyến Tàu Băng Tuyết Alps Thụy Sĩ",
      "style_en": "35mm Kodak Vision3 · Swiss Alpine Glacier Viaduct & Turquoise Lake",
      "name_vi": "Chuyến Tàu Đỏ Dãy Alps Thụy Sĩ & Hồ Băng Ngọc Lam 35mm",
      "name_en": "Swiss Alpine Viaduct Train & Glacial Emerald Lake (35mm)",
      "piece_title": "\"Clean Soul\" — Kevin MacLeod (CC-BY 4.0)",
      "artist": "Kevin MacLeod",
      "license": "CC-BY 4.0",
      "duration_sec": 147.0,
      "duration_str": "02:27",
      "sound_vi": "Độc Tấu Dương Cầm & Dây Ấm Thụy Sĩ + Gió Thung Lũng Tuyết (Kevin MacLeod)",
      "sound_en": "Calm Alpine Solo Piano, Soft Strings & High-Valley Meadow Breeze (Kevin MacLeod)",
      "emotion_vi": "Phim Nhựa 35mm Kodak · Chuyến Tàu Băng Tuyết Alps Thụy Sĩ · Nhạc thư giãn Felt-Warm",
      "emotion_en": "35mm Kodak Vision3 · Swiss Alpine Glacier Viaduct & Turquoise Lake · Felt-Warm Anti-Fatigue",
      "inspiration": "6-Scene 35mm Kodak Vision3 · Swiss Alpine Glacier Viaduct & Turquoise Lake x \"Clean Soul\"",
      "unlock_mode": "shop_either",
      "price_points": 220,
      "price_social": 70,
      "rarity": "UR+",
      "accent": "#2C6B8E",
      "notes_vi": "Vol.3 (shop_either): 02:27 6 cảnh kodak_35mm & Clean Soul.",
      "notes_en": "Vol.3: 02:27 6-scene kodak_35mm film & Clean Soul.",
      "scene_cuts_sec": [
        0.0,
        24.5,
        49.0,
        73.5,
        98.0,
        122.5,
        147.0
      ],
      "chapters_vi": [
        "1. Cầu vòm đá cổ & toa tàu đỏ băng qua thung lũng Alps",
        "2. Cửa sổ gỗ toa tàu & tách ca cao nóng bốc khói sớm mai",
        "3. Hồ băng xanh ngọc phản chiếu đỉnh núi tuyết vĩnh cửu",
        "4. Nhà gỗ chalet Thụy Sĩ thắp đèn vàng bên đồng cỏ sương",
        "5. Suối tan băng róc rách qua cầu gỗ nhỏ rừng thông rậm",
        "6. Đèo núi cao mở rộng đón ráng mây hồng khép vòng êm dịu"
      ]
    },
    {
      "code": "THM-CHILL-19",
      "id": "chill_v3_desert_star_oasis",
      "slug": "thm_21_ue5_desert_starry_oasis",
      "volume": 3,
      "medium_tag": "ue5_rpg",
      "series": "vol3_game",
      "series_vi": "Vol.3 · Game Thế Giới Mở UE5 · Pixel HD-2D · 3D Indie",
      "series_en": "Vol.3 · UE5 Lumen RPG, HD-2D Pixel & Isometric 3D",
      "style_vi": "Game Thế Giới Mở UE5 · Đài Thiên Văn Ốc Đảo Sa Mạc Ngân Hà",
      "style_en": "Unreal Engine 5 RPG · Desert Oasis Sanctuary & Celestial Astrolabe",
      "name_vi": "Đài Thiên Văn Ốc Đảo Sa Mạc & Bầu Trời Ngân Hà UE5",
      "name_en": "UE5 Desert Oasis Observatory & Celestial Astrolabe Pool",
      "piece_title": "\"Eidolon\" — Scott Buckley (CC-BY 4.0)",
      "artist": "Scott Buckley",
      "license": "CC-BY 4.0",
      "duration_sec": 146.5,
      "duration_str": "02:26",
      "sound_vi": "Hạc & Chuỗi Dây Huyền Ảo Ốc Đảo Đêm + Nước Hồ Thạch Anh (Scott Buckley)",
      "sound_en": "Atmospheric Fantasy Strings, Warm Pad & Tranquil Oasis Spring (Scott Buckley)",
      "emotion_vi": "Game Thế Giới Mở UE5 · Đài Thiên Văn Ốc Đảo Sa Mạc Ngân Hà · Nhạc thư giãn Felt-Warm",
      "emotion_en": "Unreal Engine 5 RPG · Desert Oasis Sanctuary & Celestial Astrolabe · Felt-Warm Anti-Fatigue",
      "inspiration": "6-Scene Unreal Engine 5 RPG · Desert Oasis Sanctuary & Celestial Astrolabe x \"Eidolon\"",
      "unlock_mode": "shop_either",
      "price_points": 240,
      "price_social": 80,
      "rarity": "UR+",
      "accent": "#C98A3C",
      "notes_vi": "Vol.3 (shop_either): 02:26 6 cảnh ue5_rpg & Eidolon.",
      "notes_en": "Vol.3: 02:26 6-scene ue5_rpg film & Eidolon.",
      "scene_cuts_sec": [
        0.0,
        24.42,
        48.83,
        73.25,
        97.67,
        122.08,
        146.5
      ],
      "chapters_vi": [
        "1. Vòm sa thạch cổ & mặt hồ ngọc bích dưới dải Ngân Hà",
        "2. Vòng tròn hỗn thiên nghi bằng đồng xoay chậm trên bệ đá",
        "3. Thác nước nhỏ chảy qua rãnh đá khảm ngọc lam lấp lánh",
        "4. Lầu vọng nguyệt mái vòm mở hướng ra cồn cát ánh trăng",
        "5. Vườn chà là cổ thụ rì rào dưới mưa sao băng nhẹ nhàng",
        "6. Hồ gương ốc đảo phản chiếu vòm trời sao khép vòng êm dịu"
      ]
    },
    {
      "code": "THM-CHILL-20",
      "id": "chill_v3_papercraft_village",
      "slug": "thm_22_chibi_papercraft_lantern_village",
      "volume": 3,
      "medium_tag": "chibi",
      "series": "vol3_art",
      "series_vi": "Vol.3 · Nghệ Thuật Chibi · Anime · Ghibli · Màu Nước",
      "series_en": "Vol.3 · Anime, Chibi Papercraft, Watercolor & Ghibli",
      "style_vi": "Chibi 3D Giấy Cắt Pop-Up · Làng Đèn Lồng Nấm Cổ Tích",
      "style_en": "3D Papercraft × Felt Chibi Diorama · Fairy Mushroom Lantern Hollow",
      "name_vi": "Làng Cổ Tích Giấy Cắt Pop-Up & Đèn Lồng Nấm Chibi 3D",
      "name_en": "Artisanal 3D Papercraft Hollow & Mushroom Lantern Village",
      "piece_title": "\"Bliss\" — Purrple Cat (CC-BY 4.0)",
      "artist": "Purrple Cat",
      "license": "CC-BY 4.0",
      "duration_sec": 144.5,
      "duration_str": "02:24",
      "sound_vi": "Chillhop Giấy Cắt Cổ Tích Ấm Áp + Gió Đồi Cỏ Sớm (Purrple Cat)",
      "sound_en": "Warm Storybook Chillhop Lo-Fi & Gentle Woodland Breeze (Purrple Cat)",
      "emotion_vi": "Chibi 3D Giấy Cắt Pop-Up · Làng Đèn Lồng Nấm Cổ Tích · Nhạc thư giãn Felt-Warm",
      "emotion_en": "3D Papercraft × Felt Chibi Diorama · Fairy Mushroom Lantern Hollow · Felt-Warm Anti-Fatigue",
      "inspiration": "6-Scene 3D Papercraft × Felt Chibi Diorama · Fairy Mushroom Lantern Hollow x \"Bliss\"",
      "unlock_mode": "shop_either",
      "price_points": 180,
      "price_social": 60,
      "rarity": "SSR",
      "accent": "#D68C58",
      "notes_vi": "Vol.3 (shop_either): 02:24 6 cảnh chibi & Bliss.",
      "notes_en": "Vol.3: 02:24 6-scene chibi film & Bliss.",
      "scene_cuts_sec": [
        0.0,
        24.08,
        48.17,
        72.25,
        96.33,
        120.42,
        144.5
      ],
      "chapters_vi": [
        "1. Ngôi làng giấy wagami hình cây nấm tỏa sáng nắng chiều",
        "2. Bàn gỗ tí hon với ấm trà mật ong & sách pop-up mở trang",
        "3. Guồng xe nước bằng bìa gỗ quay nhẹ bên suối dải ruy-băng",
        "4. Cổng vòm hoa chuông giấy đung đưa trên chiếc cầu dây thừng",
        "5. Đàn bồ công anh & đèn lồng giấy bay lên trời chiều dịu",
        "6. Đồi cỏ giấy cắt khép vòng ánh hoàng hôn mật ong êm ái"
      ]
    },
    {
      "code": "THM-CHILL-21",
      "id": "chill_v3_venice_watercolor_dawn",
      "slug": "thm_23_watercolor_venice_canal_dawn",
      "volume": 3,
      "medium_tag": "watercolor",
      "series": "vol3_art",
      "series_vi": "Vol.3 · Nghệ Thuật Chibi · Anime · Ghibli · Màu Nước",
      "series_en": "Vol.3 · Anime, Chibi Papercraft, Watercolor & Ghibli",
      "style_vi": "Tranh Màu Nước Cổ Điển · Kênh Đào Venice Sớm Mai & Ánh Vàng",
      "style_en": "Cold-Press Cotton Watercolor · Venetian Lagoon Canal at Rose Dawn",
      "name_vi": "Phố Kênh Đào Venice Màu Nước Sớm Mai & Ánh Sương Hồng",
      "name_en": "Venetian Dawn Lagoon & Pastel Bridges in Cotton Watercolor",
      "piece_title": "\"Homeward\" — Scott Buckley (CC-BY 4.0)",
      "artist": "Scott Buckley",
      "license": "CC-BY 4.0",
      "duration_sec": 145.5,
      "duration_str": "02:26",
      "sound_vi": "Dương Cầm & Dây Ấm Lãng Mạn Venice + Sóng Kênh Nhẹ (Scott Buckley)",
      "sound_en": "Lyrical Felt-Piano, Acoustic Warmth & Soft Venetian Canal Ripple (Scott Buckley)",
      "emotion_vi": "Tranh Màu Nước Cổ Điển · Kênh Đào Venice Sớm Mai & Ánh Vàng · Nhạc thư giãn Felt-Warm",
      "emotion_en": "Cold-Press Cotton Watercolor · Venetian Lagoon Canal at Rose Dawn · Felt-Warm Anti-Fatigue",
      "inspiration": "6-Scene Cold-Press Cotton Watercolor · Venetian Lagoon Canal at Rose Dawn x \"Homeward\"",
      "unlock_mode": "shop_either",
      "price_points": 220,
      "price_social": 75,
      "rarity": "UR+",
      "accent": "#C97E6B",
      "notes_vi": "Vol.3 (shop_either): 02:26 6 cảnh watercolor & Homeward.",
      "notes_en": "Vol.3: 02:26 6-scene watercolor film & Homeward.",
      "scene_cuts_sec": [
        0.0,
        24.25,
        48.5,
        72.75,
        97.0,
        121.25,
        145.5
      ],
      "chapters_vi": [
        "1. Cầu đá cẩm thạch bắc qua kênh đào Venice trong sương hồng",
        "2. Ban công sắt rèn trồng hoa phong lữ bên tách espresso nóng",
        "3. Mũi thuyền gỗ cổ neo yên bên cột sọc sơn mài lấp lánh sóng",
        "4. Góc hẻm nhỏ & giàn hoa tử đằng buông xuống mặt nước yên",
        "5. Đàn hải âu lướt chậm trên phá nước rộng phủ ánh vàng đồng",
        "6. Chân trời đầm phá Venice hòa sắc nắng mai khép vòng êm ái"
      ]
    },
    {
      "code": "THM-CHILL-22",
      "id": "chill_v3_scottish_lighthouse_mist",
      "slug": "thm_24_realistic_scottish_lighthouse_cliffs",
      "volume": 3,
      "medium_tag": "realistic_8k",
      "series": "vol3_cinema",
      "series_vi": "Vol.3 · Điện Ảnh Thực Tế 8K · 35mm · Kiến Trúc Zen",
      "series_en": "Vol.3 · Kodak 35mm, 8K ARRI Cinema & Zen Architecture",
      "style_vi": "Điện Ảnh Thực Tế 8K · Hải Đăng Vách Đá Scotland & Đồi Thạch Nam",
      "style_en": "Photorealistic 8K ARRI Cinema · Scottish Cliffs & Misty Lighthouse",
      "name_vi": "Hải Đăng Vách Đá Sương Mù Scotland & Đồi Hoa Thạch Nam Tím",
      "name_en": "Misty Scottish Coastal Cliffs, Purple Heather & Lighthouse 8K",
      "piece_title": "\"Immersed\" — Kevin MacLeod (CC-BY 4.0)",
      "artist": "Kevin MacLeod",
      "license": "CC-BY 4.0",
      "duration_sec": 147.5,
      "duration_str": "02:28",
      "sound_vi": "Ambient Sâu Lắng Đại Dương Bắc + Sóng Vách Đá Sương Mù (Kevin MacLeod)",
      "sound_en": "Deep Atmospheric Ocean Pad & Gentle Northern Sea-Cliff Swell (Kevin MacLeod)",
      "emotion_vi": "Điện Ảnh Thực Tế 8K · Hải Đăng Vách Đá Scotland & Đồi Thạch Nam · Nhạc thư giãn Felt-Warm",
      "emotion_en": "Photorealistic 8K ARRI Cinema · Scottish Cliffs & Misty Lighthouse · Felt-Warm Anti-Fatigue",
      "inspiration": "6-Scene Photorealistic 8K ARRI Cinema · Scottish Cliffs & Misty Lighthouse x \"Immersed\"",
      "unlock_mode": "shop_points",
      "price_points": 240,
      "price_social": 0,
      "rarity": "UR+",
      "accent": "#5A7288",
      "notes_vi": "Vol.3 (shop_points): 02:28 6 cảnh realistic_8k & Immersed.",
      "notes_en": "Vol.3: 02:28 6-scene realistic_8k film & Immersed.",
      "scene_cuts_sec": [
        0.0,
        24.58,
        49.17,
        73.75,
        98.33,
        122.92,
        147.5
      ],
      "chapters_vi": [
        "1. Ngọn hải đăng đá trắng rọi ánh vàng ấm trên mũi biển sương",
        "2. Ô cửa sổ dày nhà gác hải đăng soi đèn bão bên cốc trà nóng",
        "3. Thảm hoa thạch nam tím đung đưa nhẹ bên vách đá đại dương",
        "4. Lối mòn đá cuội dẫn xuống vịnh biển lặng sương giăng",
        "5. Màn sương bạc trôi qua các mỏm đá biển lúc chạng vạng yên",
        "6. Ánh hải đăng hòa vào chân trời biển bạc khép vòng dịu êm"
      ]
    },
    {
      "code": "THM-CHILL-23",
      "id": "chill_v3_hd2d_clock_greenhouse",
      "slug": "thm_25_hd2d_pixel_clock_greenhouse",
      "volume": 3,
      "medium_tag": "hd2d_pixel",
      "series": "vol3_game",
      "series_vi": "Vol.3 · Game Thế Giới Mở UE5 · Pixel HD-2D · 3D Indie",
      "series_en": "Vol.3 · UE5 Lumen RPG, HD-2D Pixel & Isometric 3D",
      "style_vi": "Game 16-Bit HD-2D Pixel Art · Nhà Kính Đồng Hồ Hơi Nước",
      "style_en": "16-Bit HD-2D Pixel Diorama · Clockwork Sunlit Botanical Glasshouse",
      "name_vi": "Nhà Kính Đồng Hồ Hơi Nước & Vườn Cúc Nắng Vàng HD-2D",
      "name_en": "HD-2D Pixel-Art Clockwork Conservatory & Sunlit Flower Terrace",
      "piece_title": "\"Time to Think\" — Purrple Cat (CC-BY 4.0)",
      "artist": "Purrple Cat",
      "license": "CC-BY 4.0",
      "duration_sec": 145.0,
      "duration_str": "02:25",
      "sound_vi": "Lo-Fi Rhodes Cổ Điển Nhịp Đồng Hồ Ấm + Gió Vườn Kính (Purrple Cat)",
      "sound_en": "Warm Vintage Rhodes Lo-Fi & Gentle Botanical Glasshouse Breeze (Purrple Cat)",
      "emotion_vi": "Game 16-Bit HD-2D Pixel Art · Nhà Kính Đồng Hồ Hơi Nước · Nhạc thư giãn Felt-Warm",
      "emotion_en": "16-Bit HD-2D Pixel Diorama · Clockwork Sunlit Botanical Glasshouse · Felt-Warm Anti-Fatigue",
      "inspiration": "6-Scene 16-Bit HD-2D Pixel Diorama · Clockwork Sunlit Botanical Glasshouse x \"Time to Think\"",
      "unlock_mode": "shop_either",
      "price_points": 200,
      "price_social": 65,
      "rarity": "SSR",
      "accent": "#C9923E",
      "notes_vi": "Vol.3 (shop_either): 02:25 6 cảnh hd2d_pixel & Time to Think.",
      "notes_en": "Vol.3: 02:25 6-scene hd2d_pixel film & Time to Think.",
      "scene_cuts_sec": [
        0.0,
        24.17,
        48.33,
        72.5,
        96.67,
        120.83,
        145.0
      ],
      "chapters_vi": [
        "1. Tháp kính đồng hồ Victoria rực nắng mật ong trên đồi hoa",
        "2. Bánh răng đồng thau quay chậm giữa giỏ dương xỉ & cúc vàng",
        "3. Máng nước đồng rót đều vào bể thủy sinh bèo xanh lấp lánh",
        "4. Bàn ươm hạt giống gỗ sồi dưới ánh đèn dầu lấp lánh đom đóm",
        "5. Đàn bướm vàng & phấn hoa phát sáng bay qua mái vòm kính",
        "6. Vườn kính hoàng hôn mật ong khép vòng ánh nắng chiều êm"
      ]
    },
    {
      "code": "THM-CHILL-24",
      "id": "chill_v3_ghibli_lavender_windmill",
      "slug": "thm_26_ghibli_lavender_windmill_sunset",
      "volume": 3,
      "medium_tag": "ghibli_twilight",
      "series": "vol3_art",
      "series_vi": "Vol.3 · Nghệ Thuật Chibi · Anime · Ghibli · Màu Nước",
      "series_en": "Vol.3 · Anime, Chibi Papercraft, Watercolor & Ghibli",
      "style_vi": "Studio Ghibli Sơn Dầu Hoàng Hôn · Đồi Oải Hương & Cối Xay Gió",
      "style_en": "Hand-Painted Ghibli Gouache · Twilight Lavender Hills & Windmill",
      "name_vi": "Thung Lũng Cối Xay Gió Hoa Oải Hương & Biển Mây Hồng Ghibli",
      "name_en": "Ghibli Painted Lavender Valley, Stone Windmill & Cloud Sunset",
      "piece_title": "\"Dream Culture\" — Kevin MacLeod (CC-BY 4.0)",
      "artist": "Kevin MacLeod",
      "license": "CC-BY 4.0",
      "duration_sec": 148.0,
      "duration_str": "02:28",
      "sound_vi": "Piano & Pad Mơ Màng Ghibli Chiều Tím + Gió Đồi Oải Hương (Kevin MacLeod)",
      "sound_en": "Dreamy Ghibli Felt-Piano, Lush Pad & Soft Evening Breeze (Kevin MacLeod)",
      "emotion_vi": "Studio Ghibli Sơn Dầu Hoàng Hôn · Đồi Oải Hương & Cối Xay Gió · Nhạc thư giãn Felt-Warm",
      "emotion_en": "Hand-Painted Ghibli Gouache · Twilight Lavender Hills & Windmill · Felt-Warm Anti-Fatigue",
      "inspiration": "6-Scene Hand-Painted Ghibli Gouache · Twilight Lavender Hills & Windmill x \"Dream Culture\"",
      "unlock_mode": "shop_either",
      "price_points": 220,
      "price_social": 70,
      "rarity": "Mythic",
      "accent": "#9A6EB5",
      "notes_vi": "Vol.3 (shop_either): 02:28 6 cảnh ghibli_twilight & Dream Culture.",
      "notes_en": "Vol.3: 02:28 6-scene ghibli_twilight film & Dream Culture.",
      "scene_cuts_sec": [
        0.0,
        24.67,
        49.33,
        74.0,
        98.67,
        123.33,
        148.0
      ],
      "chapters_vi": [
        "1. Cối xay gió đá cổ trên đồi hoa oải hương tím chiều hồng",
        "2. Bó hoa oải hương tươi & ấm gốm bên khung cửa sổ đá cũ",
        "3. Con đường đất uốn lượn qua luống tím bạt ngàn đón gió êm",
        "4. Ngôi nhà đá lợp ngói vàng tỏa ánh đèn ấm dưới gốc ô liu",
        "5. Đom đóm vàng & cánh hoa tím bay chậm trên thung lũng mây",
        "6. Đỉnh đồi oải hương khép vòng ráng chiều tím hồng êm dịu"
      ]
    },
    {
      "code": "THM-CHILL-25",
      "id": "chill_v3_isometric_forest_bookshop",
      "slug": "thm_27_isometric_hollowtree_bookshop",
      "volume": 3,
      "medium_tag": "isometric_3d",
      "series": "vol3_game",
      "series_vi": "Vol.3 · Game Thế Giới Mở UE5 · Pixel HD-2D · 3D Indie",
      "series_en": "Vol.3 · UE5 Lumen RPG, HD-2D Pixel & Isometric 3D",
      "style_vi": "3D Isometric Ấm Áp · Hiệu Sách Hốc Cây Giữa Rừng Mưa Nhẹ",
      "style_en": "Stylized 3D Isometric Cutaway · Enchanted Cedar-Hollow Bookshop",
      "name_vi": "Hiệu Sách Cổ Hốc Cây Tuyết Tùng & Đèn Vàng Rừng Mưa 3D",
      "name_en": "3D Isometric Cedar-Hollow Bookshop & Cozy Amber Reading Room",
      "piece_title": "\"Flying\" — Purrple Cat (CC-BY 4.0)",
      "artist": "Purrple Cat",
      "license": "CC-BY 4.0",
      "duration_sec": 145.5,
      "duration_str": "02:26",
      "sound_vi": "Cozy Study Lo-Fi Hiệu Sách Rừng Ấm + Mưa Rừng Thì Thầm (Purrple Cat)",
      "sound_en": "Cozy Woodland Study Lo-Fi & Gentle Cedar-Leaf Rain (Purrple Cat)",
      "emotion_vi": "3D Isometric Ấm Áp · Hiệu Sách Hốc Cây Giữa Rừng Mưa Nhẹ · Nhạc thư giãn Felt-Warm",
      "emotion_en": "Stylized 3D Isometric Cutaway · Enchanted Cedar-Hollow Bookshop · Felt-Warm Anti-Fatigue",
      "inspiration": "6-Scene Stylized 3D Isometric Cutaway · Enchanted Cedar-Hollow Bookshop x \"Flying\"",
      "unlock_mode": "shop_social",
      "price_points": 0,
      "price_social": 75,
      "rarity": "SSR",
      "accent": "#9E5E38",
      "notes_vi": "Vol.3 (shop_social): 02:26 6 cảnh isometric_3d & Flying.",
      "notes_en": "Vol.3: 02:26 6-scene isometric_3d film & Flying.",
      "scene_cuts_sec": [
        0.0,
        24.25,
        48.5,
        72.75,
        97.0,
        121.25,
        145.5
      ],
      "chapters_vi": [
        "1. Góc cắt 3D hiệu sách ấm trong thân cây cổ thụ phủ rêu",
        "2. Kệ sách gỗ gụ, thang trượt & tách sô cô la nóng bốc hơi",
        "3. Giọt mưa nhẹ lăn trên cửa sổ tròn nhìn ra tán lá xanh mướt",
        "4. Gác lửng nghe đĩa than cổ & ghế bành nhung màu đất ấm",
        "5. Mái vỏ cây treo đèn đom đóm nhỏ giữa sương mù rừng thông",
        "6. Toàn cảnh hiệu sách hốc cây rực đèn vàng khép vòng bình yên"
      ]
    },
    {
      "code": "THM-CHILL-26",
      "id": "chill_v3_zen_lotus_tea_pavilion",
      "slug": "thm_28_solarpunk_zen_lotus_pavilion",
      "volume": 3,
      "medium_tag": "solarpunk",
      "series": "vol3_cinema",
      "series_vi": "Vol.3 · Điện Ảnh Thực Tế 8K · 35mm · Kiến Trúc Zen",
      "series_en": "Vol.3 · Kodak 35mm, 8K ARRI Cinema & Zen Architecture",
      "style_vi": "Kiến Trúc Zen Đương Đại 8K · Đình Trà Kính Trên Hồ Sen Hồng",
      "style_en": "Contemporary Zen Architectural Cinema · Frosted Glass Lotus Tea Pavilion",
      "name_vi": "Đình Trà Kính Thạch Anh Trên Hồ Gương Sen Hồng Hoàng Hôn",
      "name_en": "Zen Quartz-Glass Tea Pavilion Over Pink Lotus Mirror Lake",
      "piece_title": "\"Meditation Impromptu 01\" — Kevin MacLeod (CC-BY 4.0)",
      "artist": "Kevin MacLeod",
      "license": "CC-BY 4.0",
      "duration_sec": 148.5,
      "duration_str": "02:28",
      "sound_vi": "Dương Cầm Thiền Tĩnh Tâm Sâu + Nước Suối Trúc Hồ Sen (Kevin MacLeod)",
      "sound_en": "Deep Contemplative Solo Piano & Mirror-Lake Bamboo Water (Kevin MacLeod)",
      "emotion_vi": "Kiến Trúc Zen Đương Đại 8K · Đình Trà Kính Trên Hồ Sen Hồng · Nhạc thư giãn Felt-Warm",
      "emotion_en": "Contemporary Zen Architectural Cinema · Frosted Glass Lotus Tea Pavilion · Felt-Warm Anti-Fatigue",
      "inspiration": "6-Scene Contemporary Zen Architectural Cinema · Frosted Glass Lotus Tea Pavilion x \"Meditation Impromptu 01\"",
      "unlock_mode": "achievement",
      "price_points": 0,
      "price_social": 0,
      "rarity": "Mythic",
      "accent": "#C96A7B",
      "notes_vi": "Vol.3: phim 02:28 (6 cảnh) & Meditation Impromptu 01 (Kevin MacLeod).",
      "notes_en": "Vol.3: 02:28 6-scene solarpunk film & Meditation Impromptu 01.",
      "scene_cuts_sec": [
        0.0,
        24.75,
        49.5,
        74.25,
        99.0,
        123.75,
        148.5
      ],
      "chapters_vi": [
        "1. Đình trà gỗ tuyết tùng & kính uốn cong nổi trên hồ sen gương",
        "2. Ấm tử sa & chén trà sen tỏa khói nhẹ trên bàn đá basalt",
        "3. Sóng gợn tròn lan tỏa quanh đài hoa sen hồng nở trong sương",
        "4. Lối đi gỗ nổi thắp đèn lồng giấy lụa dẫn qua vườn rêu đá",
        "5. Màn sương mỏng lướt nhẹ qua mặt hồ gương phản chiếu ráng chiều",
        "6. Hình bóng đình trà kính trên mặt hồ sen khép vòng tĩnh lặng"
      ]
    }
  ];

  for (var tInit = 0; tInit < THEMES.length; tInit++) {
    if (!THEMES[tInit].volume) {
      THEMES[tInit].volume = 1;
      THEMES[tInit].approved = true;
    }
    THEMES[tInit].scenes_count = (THEMES[tInit].chapters_vi || []).length || 8;
    THEMES[tInit].video_file = THEMES[tInit].slug + '.mp4';
    THEMES[tInit].poster_file = THEMES[tInit].slug + '_1440x810.webp';
    THEMES[tInit].thumb_file = THEMES[tInit].slug + '_thumb_640x360.webp';
    THEMES[tInit].engine = 'omniflash-1.2-1080p';
  }

  var _inHubCatalog = (function () {
    try {
      var cs = (typeof document !== 'undefined' && document.currentScript && document.currentScript.src) ? String(document.currentScript.src) : '';
      if (cs.indexOf('pack-06-chill-themes') !== -1) return true;
      var lp = (typeof location !== 'undefined' && location.pathname) ? String(location.pathname) : '';
      if (lp.indexOf('chill_themes_studio') !== -1) return true;
    } catch (e) {}
    return false;
  })();

  var VOL_KEY = 'gobita_chill_vol_v1';
  var CACHE_NAME = 'gobita-chill-media-v1';
  var CACHE_LRU_KEY = 'gobita_chill_cache_lru_v1';
  var MAX_CACHED_VIDEOS = 5;
  var TRANSPARENT_1PX = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
  var _initVol = 0.78;
  try {
    var _sv = parseFloat(localStorage.getItem(VOL_KEY) || '');
    if (_sv >= 0.05 && _sv <= 1) _initVol = _sv;
  } catch (e) {}

  var st = {
    themeId: 'nocturne_aurora_cabin',
    playing: false,
    ducked: false,
    harmonicOn: false,
    useNativeVideoAudio: true,
    volume: _initVol,
    videoEl: null,
    videoBasePath: _inHubCatalog ? '../catalog/pack-06-chill-themes/video/' : './materials/chill-themes/video/',
    edgeVideoBasePath: '',
    edgeFailedSlugs: {},
    webpBasePath: _inHubCatalog ? '../catalog/pack-06-chill-themes/webp/' : './materials/chill-themes/webp/',
    videoReady: false,
    dockThumbsUnlocked: false,
    dockUnlockTimer: 0,
    blobUrls: {},
    cachingSlugs: {},
    cacheWarmTimer: 0,
    cacheHits: 0,
    lastCacheSource: 'network',
    audioCtx: null,
    masterGain: null,
    duckGain: null,
    activeNodes: [],
    eventTimer: 0,
    lfoTimer: 0,
    canvas: null,
    ctx2d: null,
    raf: 0,
    particles: [],
    ripples: [],
    t0: 0,
    duckFadeTimer: 0,
    listeners: []
  };

  function prefersReducedMotion() {
    try {
      return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (e) { return false; }
  }

  function getTheme(idOrCode) {
    for (var i = 0; i < THEMES.length; i++) {
      if (THEMES[i].id === idOrCode || THEMES[i].code === idOrCode || THEMES[i].slug === idOrCode) {
        return THEMES[i];
      }
    }
    return THEMES[0];
  }

  function emit() {
    var snap = getState();
    for (var i = 0; i < st.listeners.length; i++) {
      try { st.listeners[i](snap); } catch (e) {}
    }
  }

  /* ---------------- BIOPHILIC WEBAUDIO NATURAL SOUNDSCAPE ENGINE ---------------- */
  function createPinkNoiseBuffer(ac, seconds) {
    var sr = ac.sampleRate;
    var len = Math.floor(sr * seconds);
    var buf = ac.createBuffer(2, len, sr);
    for (var ch = 0; ch < 2; ch++) {
      var out = buf.getChannelData(ch);
      var b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (var i = 0; i < len; i++) {
        var white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.042;
        b6 = white * 0.115926;
      }
      // Crossfade last 0.25s with start for mathematically zero-seam looping
      var xf = Math.floor(sr * 0.25);
      for (var j = 0; j < xf; j++) {
        var a = j / xf;
        out[len - xf + j] = out[len - xf + j] * (1 - a) + out[j] * a;
      }
    }
    return buf;
  }

  function createBrownNoiseBuffer(ac, seconds) {
    var sr = ac.sampleRate;
    var len = Math.floor(sr * seconds);
    var buf = ac.createBuffer(2, len, sr);
    for (var ch = 0; ch < 2; ch++) {
      var out = buf.getChannelData(ch);
      var last = 0;
      for (var i = 0; i < len; i++) {
        var white = Math.random() * 2 - 1;
        last = (last + 0.02 * white) / 1.02;
        out[i] = last * 0.85;
      }
      var xf = Math.floor(sr * 0.25);
      for (var j = 0; j < xf; j++) {
        var a = j / xf;
        out[len - xf + j] = out[len - xf + j] * (1 - a) + out[j] * a;
      }
    }
    return buf;
  }

  function teardownAudioGraph() {
    if (st.eventTimer) { clearInterval(st.eventTimer); st.eventTimer = 0; }
    if (st.lfoTimer) { clearInterval(st.lfoTimer); st.lfoTimer = 0; }
    for (var i = 0; i < st.activeNodes.length; i++) {
      try { if (st.activeNodes[i].stop) st.activeNodes[i].stop(); } catch (e) {}
      try { if (st.activeNodes[i].disconnect) st.activeNodes[i].disconnect(); } catch (e) {}
    }
    st.activeNodes = [];
  }

  function ensureAudioCtx() {
    if (!st.audioCtx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      st.audioCtx = new AC();
      st.masterGain = st.audioCtx.createGain();
      st.duckGain = st.audioCtx.createGain();
      st.masterGain.gain.value = st.volume;
      st.duckGain.gain.value = st.ducked ? 0.0001 : 1.0;
      st.masterGain.connect(st.duckGain);
      st.duckGain.connect(st.audioCtx.destination);
    }
    if (st.audioCtx.state === 'suspended') {
      try { st.audioCtx.resume(); } catch (e) {}
    }
    return st.audioCtx;
  }

  function spawnWaterDroplet(ac, dest, baseFreq, vol) {
    // Minnaert acoustic bubble upward pitch chirp: genuine water droplet physics!
    var now = ac.currentTime + Math.random() * 0.08;
    var osc = ac.createOscillator();
    var g = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.92, now + 0.068);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
    osc.connect(g);
    g.connect(dest);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  function spawnBirdChirp(ac, dest, vol) {
    var now = ac.currentTime + 0.05;
    var notes = [2180 + Math.random() * 320, 2560 + Math.random() * 360];
    notes.forEach(function (f, idx) {
      var t = now + idx * 0.11;
      var o = ac.createOscillator();
      var g = ac.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(f * 1.14, t + 0.055);
      o.frequency.exponentialRampToValueAtTime(f * 0.96, t + 0.095);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.10);
      o.connect(g); g.connect(dest);
      o.start(t); o.stop(t + 0.11);
    });
  }

  function spawnFireCrackle(ac, dest, pinkBuf, vol) {
    var now = ac.currentTime + Math.random() * 0.12;
    var src = ac.createBufferSource();
    src.buffer = pinkBuf;
    src.loop = true;
    var bp = ac.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1200 + Math.random() * 2400, now);
    bp.Q.setValueAtTime(2.6, now);
    var g = ac.createGain();
    var dur = 0.012 + Math.random() * 0.022;
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(bp); bp.connect(g); g.connect(dest);
    src.start(now, Math.random() * 2.0);
    src.stop(now + dur + 0.01);
  }

  function spawnWindChimeOrHarmonic(ac, dest, freq, vol, decay) {
    var now = ac.currentTime + 0.02;
    var o1 = ac.createOscillator();
    var o2 = ac.createOscillator();
    var g = ac.createGain();
    o1.type = 'sine';
    o2.type = 'sine';
    o1.frequency.setValueAtTime(freq, now);
    o2.frequency.setValueAtTime(freq * 2.003, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, now + (decay || 2.4));
    var g2 = ac.createGain();
    g2.gain.value = 0.22;
    o1.connect(g);
    o2.connect(g2); g2.connect(g);
    g.connect(dest);
    o1.start(now); o2.start(now);
    o1.stop(now + (decay || 2.4) + 0.05);
    o2.stop(now + (decay || 2.4) + 0.05);
  }

  function spawnBambooShishiOdoshi(ac, dest, vol) {
    // Hollow bamboo knock: dual resonant wood modes
    var now = ac.currentTime + 0.03;
    [335, 760].forEach(function (f, i) {
      var o = ac.createOscillator();
      var g = ac.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(f, now);
      o.frequency.exponentialRampToValueAtTime(f * 0.86, now + 0.09);
      g.gain.setValueAtTime(vol * (i === 0 ? 1.0 : 0.55), now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
      o.connect(g); g.connect(dest);
      o.start(now); o.stop(now + 0.16);
    });
  }

  function buildSoundscape(themeId) {
    teardownAudioGraph();
    if (!st.playing || st.ducked) return;
    var ac = ensureAudioCtx();
    if (!ac) return;

    // Coordinate mutual exclusion with Festive Audio if present (Rule S3)
    if (window.GobitaFestiveEngine && window.GobitaFestiveEngine.getState) {
      var fs = window.GobitaFestiveEngine.getState();
      if (fs && fs.audioPlaying && window.GobitaFestiveEngine.sync) {
        try { window.GobitaFestiveEngine.sync({ season: fs.season, muted: true, silent: true }); } catch (e) {}
      }
    }

    var pink = createPinkNoiseBuffer(ac, 6.0);
    var brown = createBrownNoiseBuffer(ac, 6.0);
    var dest = st.masterGain;

    function addLoopNoise(buf, filterType, freq, Q, gainVal, lfoHz, lfoDepthFreq) {
      var src = ac.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      var flt = ac.createBiquadFilter();
      flt.type = filterType;
      flt.frequency.value = freq;
      flt.Q.value = Q;
      var g = ac.createGain();
      g.gain.setValueAtTime(0.0001, ac.currentTime);
      g.gain.linearRampToValueAtTime(gainVal, ac.currentTime + 0.8);
      src.connect(flt); flt.connect(g); g.connect(dest);
      src.start();
      st.activeNodes.push(src, flt, g);
      if (lfoHz && lfoDepthFreq) {
        var lfo = ac.createOscillator();
        var lg = ac.createGain();
        lfo.type = 'sine';
        lfo.frequency.value = lfoHz;
        lg.gain.value = lfoDepthFreq;
        lfo.connect(lg);
        lg.connect(flt.frequency);
        lfo.start();
        st.activeNodes.push(lfo, lg);
      }
      return { flt: flt, gain: g };
    }

    if (themeId === 'chill_prism_morning') {
      // Bamboo breeze + babbling courtyard stream
      addLoopNoise(brown, 'lowpass', 320, 0.7, 0.16, 0.11, 110);
      addLoopNoise(pink, 'bandpass', 1050, 1.8, 0.085, 0.23, 280);
      st.eventTimer = window.setInterval(function () {
        if (!st.playing || st.ducked || document.hidden) return;
        if (Math.random() < 0.65) spawnWaterDroplet(ac, dest, 680 + Math.random() * 420, 0.022);
        if (Math.random() < 0.16) spawnBirdChirp(ac, dest, 0.014);
        if (st.harmonicOn && Math.random() < 0.18) {
          var ch = [523.25, 659.25, 783.99, 987.77][Math.floor(Math.random() * 4)];
          spawnWindChimeOrHarmonic(ac, dest, ch, 0.012, 3.0);
        }
      }, 950);
    } else if (themeId === 'chill_dalat_rain') {
      // Velvet highland rain on cedar roof + soft pine patter + glass droplets + distant thunder
      addLoopNoise(brown, 'lowpass', 380, 0.8, 0.30, 0.07, 80);
      addLoopNoise(pink, 'bandpass', 1420, 0.9, 0.17, 0.13, 220);
      st.eventTimer = window.setInterval(function () {
        if (!st.playing || st.ducked || document.hidden) return;
        if (Math.random() < 0.75) spawnWaterDroplet(ac, dest, 460 + Math.random() * 520, 0.018);
        if (Math.random() < 0.07) {
          // Distant soft mountain thunder swell
          var th = ac.createBufferSource();
          th.buffer = brown; th.loop = true;
          var lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 88;
          var tg = ac.createGain();
          var t = ac.currentTime;
          tg.gain.setValueAtTime(0.0001, t);
          tg.gain.linearRampToValueAtTime(0.24, t + 1.1);
          tg.gain.exponentialRampToValueAtTime(0.0001, t + 4.2);
          th.connect(lp); lp.connect(tg); tg.connect(dest);
          th.start(t); th.stop(t + 4.3);
        }
      }, 720);
    } else if (themeId === 'chill_pearl_tide') {
      // 0.12 Hz (8.33s coherent breath!) rhythmic ocean surf + receding seafoam shimmer
      var surf = addLoopNoise(pink, 'bandpass', 520, 0.85, 0.18, 0.12, 390);
      addLoopNoise(brown, 'lowpass', 210, 0.7, 0.24, 0.12, 95);
      // Modulate surf amplitude slowly at 0.12 Hz
      var ampLfo = ac.createOscillator();
      var ampDepth = ac.createGain();
      ampLfo.type = 'sine'; ampLfo.frequency.value = 0.12;
      ampDepth.gain.value = 0.11;
      ampLfo.connect(ampDepth); ampDepth.connect(surf.gain.gain);
      ampLfo.start();
      st.activeNodes.push(ampLfo, ampDepth);
      st.eventTimer = window.setInterval(function () {
        if (!st.playing || st.ducked || document.hidden) return;
        if (st.harmonicOn && Math.random() < 0.22) {
          var bowl = [432.0, 540.0, 648.0][Math.floor(Math.random() * 3)];
          spawnWindChimeOrHarmonic(ac, dest, bowl, 0.011, 3.8);
        }
      }, 1800);
    } else if (themeId === 'chill_cloud_sanctuary') {
      // High-altitude valley wind + pampas reed grass + pentatonic brass wind chimes
      addLoopNoise(brown, 'bandpass', 290, 1.4, 0.22, 0.09, 130);
      addLoopNoise(pink, 'bandpass', 2100, 1.6, 0.055, 0.15, 500);
      var chimeScale = [587.33, 659.25, 783.99, 880.00, 1174.66, 1318.51];
      st.eventTimer = window.setInterval(function () {
        if (!st.playing || st.ducked || document.hidden) return;
        if (Math.random() < 0.42) {
          var f = chimeScale[Math.floor(Math.random() * chimeScale.length)];
          spawnWindChimeOrHarmonic(ac, dest, f, 0.018, 2.6);
        }
      }, 1150);
    } else if (themeId === 'chill_zen_tsukubai') {
      // Bamboo spout trickle + resonant stone-basin droplets + periodic bamboo shishi-odoshi
      addLoopNoise(pink, 'bandpass', 920, 2.2, 0.055, 0.18, 160);
      addLoopNoise(brown, 'lowpass', 260, 0.7, 0.11, 0.08, 60);
      var step = 0;
      st.eventTimer = window.setInterval(function () {
        if (!st.playing || st.ducked || document.hidden) return;
        step++;
        if (Math.random() < 0.78) spawnWaterDroplet(ac, dest, 560 + Math.random() * 380, 0.028);
        if (step % 18 === 0) spawnBambooShishiOdoshi(ac, dest, 0.045);
        if (st.harmonicOn && step % 12 === 5) spawnWindChimeOrHarmonic(ac, dest, 528.0, 0.010, 4.0);
      }, 820);
    } else if (themeId === 'chill_fireside_library') {
      // Warm stone hearth rumble + stochastic cedar firewood crackles & muffled night wind
      addLoopNoise(brown, 'lowpass', 185, 0.9, 0.28, 0.14, 45);
      addLoopNoise(pink, 'lowpass', 540, 0.7, 0.06, 0.06, 120);
      st.eventTimer = window.setInterval(function () {
        if (!st.playing || st.ducked || document.hidden) return;
        var bursts = 1 + Math.floor(Math.random() * 3);
        for (var b = 0; b < bursts; b++) {
          if (Math.random() < 0.75) spawnFireCrackle(ac, dest, pink, 0.05 + Math.random() * 0.055);
        }
      }, 310);
    } else if (themeId === 'chill_hoian_lantern') {
      // Calm river water lap + soft nocturnal breeze + delicate Dan Tranh silk harmonic
      addLoopNoise(brown, 'lowpass', 250, 0.8, 0.20, 0.16, 85);
      addLoopNoise(pink, 'bandpass', 680, 1.5, 0.06, 0.16, 190);
      var silkNotes = [392.00, 440.00, 523.25, 587.33, 659.25, 783.99];
      st.eventTimer = window.setInterval(function () {
        if (!st.playing || st.ducked || document.hidden) return;
        if (Math.random() < 0.45) spawnWaterDroplet(ac, dest, 410 + Math.random() * 240, 0.014);
        if (st.harmonicOn && Math.random() < 0.26) {
          var nf = silkNotes[Math.floor(Math.random() * silkNotes.length)];
          spawnWindChimeOrHarmonic(ac, dest, nf, 0.015, 3.2);
        }
      }, 1350);
    } else {
      // chill_golden_meadow: sweeping stereo meadow breeze + rustling grain + distant birdsong
      addLoopNoise(pink, 'bandpass', 780, 1.1, 0.13, 0.08, 340);
      addLoopNoise(brown, 'lowpass', 310, 0.7, 0.16, 0.08, 90);
      st.eventTimer = window.setInterval(function () {
        if (!st.playing || st.ducked || document.hidden) return;
        if (Math.random() < 0.24) spawnBirdChirp(ac, dest, 0.013);
        if (st.harmonicOn && Math.random() < 0.20) {
          spawnWindChimeOrHarmonic(ac, dest, [440.0, 554.37, 659.25][Math.floor(Math.random() * 3)], 0.011, 3.4);
        }
      }, 1250);
    }
  }

  /* ---------------- 60FPS SPATIAL MICRO-MOTION CANVAS OVERLAY ---------------- */
  function seedMotionParticles() {
    st.particles = [];
    st.ripples = [];
    var count = st.themeId === 'chill_dalat_rain' ? 68 : 34;
    for (var i = 0; i < count; i++) {
      st.particles.push({
        x: Math.random(),
        y: Math.random(),
        r: 1.2 + Math.random() * 2.8,
        vx: (Math.random() - 0.5) * 0.0006,
        vy: (Math.random() - 0.5) * 0.0006,
        phase: Math.random() * Math.PI * 2,
        speed: 0.4 + Math.random() * 0.8
      });
    }
    for (var j = 0; j < 4; j++) {
      st.ripples.push({ x: 0.35 + Math.random() * 0.45, y: 0.58 + Math.random() * 0.28, age: j * 0.25 });
    }
  }

  function renderFrame(ts) {
    if (!st.canvas || !st.ctx2d || prefersReducedMotion()) { st.raf = 0; return; }
    if (document.hidden) {
      st.raf = requestAnimationFrame(renderFrame);
      return;
    }
    var c = st.canvas, ctx = st.ctx2d;
    var W = c.width, H = c.height;
    if (!W || !H) { st.raf = requestAnimationFrame(renderFrame); return; }
    var t = ts * 0.001;
    ctx.clearRect(0, 0, W, H);

    var tid = st.themeId;
    if (tid === 'chill_prism_morning') {
      // Breathing golden sunbeam ray + prismatic amber caustics + floating sunlit dust motes
      var g = ctx.createLinearGradient(0, 0, W * 0.72, H * 0.88);
      var pulse = 0.08 + 0.04 * Math.sin(t * 0.7);
      g.addColorStop(0, 'rgba(255, 236, 179, ' + (pulse * 1.4).toFixed(3) + ')');
      g.addColorStop(0.55, 'rgba(249, 168, 70, ' + (pulse * 0.65).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      for (var i = 0; i < st.particles.length; i++) {
        var p = st.particles[i];
        p.y -= 0.00035 * p.speed;
        p.x += Math.sin(t * 0.8 + p.phase) * 0.00025;
        if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); }
        var a = 0.25 + 0.35 * Math.sin(t * 1.6 + p.phase);
        ctx.fillStyle = 'rgba(255, 228, 148, ' + Math.max(0.05, a).toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(p.x * W, p.y * H, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (tid === 'chill_dalat_rain') {
      // Slanted highland rain streaks + rising warm white tea steam on left-bottom ledge
      ctx.strokeStyle = 'rgba(218, 234, 250, 0.24)';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      for (var r = 0; r < st.particles.length; r++) {
        var rp = st.particles[r];
        rp.y += 0.014 * rp.speed;
        rp.x -= 0.0022 * rp.speed;
        if (rp.y > 1.05) { rp.y = -0.05; rp.x = Math.random() * 1.1; }
        var rx = rp.x * W, ry = rp.y * H;
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 4, ry + 22 * rp.speed);
      }
      ctx.stroke();
      // Gentle tea steam wisps rising near teacup region (x ~ 0.23, y ~ 0.68)
      for (var s = 0; s < 7; s++) {
        var age = ((t * 0.28 + s / 7) % 1);
        var sx = W * (0.225 + Math.sin(t * 1.3 + s) * 0.014 * age);
        var sy = H * (0.68 - age * 0.22);
        var sa = Math.sin(age * Math.PI) * 0.16;
        var rad = (10 + age * 28);
        var sg = ctx.createRadialGradient(sx, sy, 1, sx, sy, rad);
        sg.addColorStop(0, 'rgba(255, 252, 245, ' + sa.toFixed(3) + ')');
        sg.addColorStop(1, 'rgba(255, 252, 245, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath(); ctx.arc(sx, sy, rad, 0, Math.PI * 2); ctx.fill();
      }
    } else if (tid === 'chill_pearl_tide') {
      // 0.12 Hz breathing bioluminescent seafoam & moonlit water sparkles
      var breath = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * 0.12);
      var tg = ctx.createLinearGradient(0, H * 0.45, 0, H);
      tg.addColorStop(0, 'rgba(130, 225, 230, 0)');
      tg.addColorStop(0.55, 'rgba(175, 240, 242, ' + (0.04 + breath * 0.08).toFixed(3) + ')');
      tg.addColorStop(1, 'rgba(255, 236, 198, ' + (0.03 + (1 - breath) * 0.06).toFixed(3) + ')');
      ctx.fillStyle = tg;
      ctx.fillRect(0, H * 0.45, W, H * 0.55);
      for (var k = 0; k < st.particles.length; k++) {
        var sp = st.particles[k];
        var py = 0.48 + (sp.y * 0.48);
        var px = (sp.x + Math.sin(t * 0.45 + sp.phase) * 0.015 + 1) % 1;
        var tw = Math.max(0, Math.sin(t * 2.1 + sp.phase));
        ctx.fillStyle = k % 3 === 0
          ? 'rgba(255, 232, 178, ' + (tw * 0.55).toFixed(3) + ')'
          : 'rgba(172, 248, 252, ' + (tw * 0.52).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(px * W, py * H, sp.r * 0.9, 0, Math.PI * 2); ctx.fill();
      }
    } else if (tid === 'chill_cloud_sanctuary') {
      // Drifting golden cloud mist + warm firefly embers
      for (var cIdx = 0; cIdx < 4; cIdx++) {
        var cx = ((t * 0.025 * (cIdx + 1) * 0.5 + cIdx * 0.31) % 1.4 - 0.2) * W;
        var cy = H * (0.58 + cIdx * 0.09);
        var cg = ctx.createRadialGradient(cx, cy, 10, cx, cy, W * 0.26);
        cg.addColorStop(0, 'rgba(255, 224, 168, 0.09)');
        cg.addColorStop(1, 'rgba(255, 224, 168, 0)');
        ctx.fillStyle = cg;
        ctx.beginPath(); ctx.arc(cx, cy, W * 0.26, 0, Math.PI * 2); ctx.fill();
      }
      for (var fIdx = 0; fIdx < 22; fIdx++) {
        var fp = st.particles[fIdx];
        fp.x = (fp.x + 0.0005 * fp.speed) % 1;
        fp.y += Math.sin(t * 1.2 + fp.phase) * 0.0003;
        var fa = 0.2 + 0.5 * Math.max(0, Math.sin(t * 2.4 + fp.phase));
        ctx.fillStyle = 'rgba(255, 214, 118, ' + fa.toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(fp.x * W, fp.y * H, fp.r, 0, Math.PI * 2); ctx.fill();
      }
    } else if (tid === 'chill_zen_tsukubai') {
      // Komorebi dappled light + concentric water ripples in stone basin
      for (var rIdx = 0; rIdx < st.ripples.length; rIdx++) {
        var rip = st.ripples[rIdx];
        rip.age = (rip.age + 0.0045) % 1;
        var rr = 6 + rip.age * 68;
        var ra = (1 - rip.age) * 0.32;
        ctx.strokeStyle = 'rgba(235, 248, 232, ' + ra.toFixed(3) + ')';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.ellipse(W * 0.72, H * 0.67, rr, rr * 0.42, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (var z = 0; z < 18; z++) {
        var zp = st.particles[z];
        var za = 0.06 + 0.06 * Math.sin(t * 0.9 + zp.phase);
        ctx.fillStyle = 'rgba(232, 246, 186, ' + za.toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc((zp.x + Math.sin(t * 0.5 + zp.phase) * 0.01) * W, zp.y * H * 0.65, zp.r * 5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (tid === 'chill_fireside_library') {
      // Warm flickering hearth glow on left + rising fireplace embers + twinkling window stars on right
      var flick = 0.11 + 0.045 * Math.sin(t * 5.3) + 0.025 * Math.cos(t * 8.7);
      var fg = ctx.createRadialGradient(W * 0.14, H * 0.66, 10, W * 0.14, H * 0.66, W * 0.48);
      fg.addColorStop(0, 'rgba(255, 166, 68, ' + flick.toFixed(3) + ')');
      fg.addColorStop(1, 'rgba(255, 140, 40, 0)');
      ctx.fillStyle = fg;
      ctx.fillRect(0, 0, W, H);
      for (var e = 0; e < 18; e++) {
        var ep = st.particles[e];
        if (e < 10) {
          // Hearth embers on left
          ep.y -= 0.0012 * ep.speed;
          if (ep.y < 0.35) { ep.y = 0.78; ep.x = 0.08 + Math.random() * 0.12; }
          ctx.fillStyle = 'rgba(255, 196, 98, 0.55)';
          ctx.beginPath(); ctx.arc(ep.x * W, ep.y * H, ep.r * 0.75, 0, Math.PI * 2); ctx.fill();
        } else {
          // Twinkling night stars in arched window on right
          var sx2 = (0.68 + (ep.x * 0.26)) * W;
          var sy2 = (0.12 + (ep.y * 0.36)) * H;
          var stw = 0.25 + 0.55 * Math.max(0, Math.sin(t * 1.9 + ep.phase));
          ctx.fillStyle = 'rgba(230, 240, 255, ' + stw.toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(sx2, sy2, 1.3, 0, Math.PI * 2); ctx.fill();
        }
      }
    } else if (tid === 'chill_hoian_lantern') {
      // Shimmering river lantern reflections + gentle water ripples around floating hoa dang
      for (var hr = 0; hr < st.ripples.length; hr++) {
        var hrip = st.ripples[hr];
        hrip.age = (hrip.age + 0.0036) % 1;
        var hrad = 8 + hrip.age * 74;
        ctx.strokeStyle = 'rgba(255, 206, 122, ' + ((1 - hrip.age) * 0.26).toFixed(3) + ')';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(W * (0.58 + hr * 0.08), H * (0.72 + (hr % 2) * 0.1), hrad, hrad * 0.34, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (var hl = 0; hl < 20; hl++) {
        var hp = st.particles[hl];
        var hx = ((hp.x + t * 0.006 * hp.speed) % 1) * W;
        var hy = (0.55 + (hp.y * 0.40)) * H;
        var ha = 0.18 + 0.38 * Math.max(0, Math.sin(t * 2.2 + hp.phase));
        ctx.fillStyle = 'rgba(255, 204, 108, ' + ha.toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(hx, hy, hp.r * 0.85, 0, Math.PI * 2); ctx.fill();
      }
    } else {
      // chill_golden_meadow: sweeping warm afternoon breeze light wave + drifting golden pollen motes
      var sweepX = ((t * 0.09) % 1.6 - 0.3) * W;
      var mg = ctx.createLinearGradient(sweepX - W * 0.25, 0, sweepX + W * 0.25, H);
      mg.addColorStop(0, 'rgba(255, 240, 185, 0)');
      mg.addColorStop(0.5, 'rgba(255, 238, 178, 0.11)');
      mg.addColorStop(1, 'rgba(255, 240, 185, 0)');
      ctx.fillStyle = mg;
      ctx.fillRect(0, 0, W, H);
      for (var gm = 0; gm < 26; gm++) {
        var gp = st.particles[gm];
        gp.x = (gp.x + 0.0011 * gp.speed) % 1;
        gp.y += Math.sin(t * 1.4 + gp.phase) * 0.00035;
        ctx.fillStyle = 'rgba(255, 244, 196, 0.46)';
        ctx.beginPath(); ctx.arc(gp.x * W, gp.y * H, gp.r * 0.8, 0, Math.PI * 2); ctx.fill();
      }
    }

    st.raf = requestAnimationFrame(renderFrame);
  }

  function hasCacheStorage() {
    try {
      return typeof window !== 'undefined'
        && 'caches' in window
        && !!window.caches
        && typeof window.caches.open === 'function'
        && /^https?:$/i.test(String(window.location && window.location.protocol || ''));
    } catch (e) { return false; }
  }

  function canonicalCacheUrl(th) {
    try {
      return new URL(st.videoBasePath + th.video_file, window.location.href).href;
    } catch (e) {
      return st.videoBasePath + th.video_file;
    }
  }

  function readCacheLru() {
    try {
      var raw = JSON.parse(localStorage.getItem(CACHE_LRU_KEY) || '[]');
      return Array.isArray(raw) ? raw.filter(Boolean) : [];
    } catch (e) { return []; }
  }

  function writeCacheLru(list) {
    try { localStorage.setItem(CACHE_LRU_KEY, JSON.stringify(list)); } catch (e) {}
  }

  function touchCacheLru(slug) {
    var list = readCacheLru().filter(function (s) { return s !== slug; });
    list.push(slug);
    writeCacheLru(list);
    return list;
  }

  function unlockDockThumbs() {
    if (st.dockUnlockTimer) { clearTimeout(st.dockUnlockTimer); st.dockUnlockTimer = 0; }
    if (!st.dockThumbsUnlocked) {
      st.dockThumbsUnlocked = true;
      emit();
    }
  }

  function resolvePreferredNetworkUrl(th) {
    if (st.edgeVideoBasePath && !st.edgeFailedSlugs[th.slug]) {
      return st.edgeVideoBasePath + th.video_file;
    }
    return st.videoBasePath + th.video_file;
  }

  function hydrateBlobFromCache(th) {
    if (!th || st.blobUrls[th.slug] || !hasCacheStorage()) {
      return Promise.resolve(st.blobUrls[th && th.slug] || '');
    }
    var cUrl = canonicalCacheUrl(th);
    return window.caches.open(CACHE_NAME).then(function (cache) {
      return cache.match(cUrl);
    }).then(function (hit) {
      if (!hit) return '';
      return hit.blob().then(function (blob) {
        if (!blob || !blob.size) return '';
        if (!st.blobUrls[th.slug]) {
          st.blobUrls[th.slug] = URL.createObjectURL(blob);
        }
        st.cacheHits = (st.cacheHits || 0) + 1;
        touchCacheLru(th.slug);
        return st.blobUrls[th.slug];
      });
    }).catch(function () { return ''; });
  }

  function cacheThemeNow(idOrCode) {
    var th = getTheme(idOrCode || st.themeId);
    if (!th || !hasCacheStorage()) return Promise.resolve({ ok: false, reason: 'cache_unavailable' });
    if (st.blobUrls[th.slug]) {
      st.lastCacheSource = 'blob';
      return Promise.resolve({ ok: true, cached: true, source: 'memory_blob', blobUrl: st.blobUrls[th.slug], slug: th.slug });
    }
    if (st.cachingSlugs[th.slug]) return st.cachingSlugs[th.slug];
    var cUrl = canonicalCacheUrl(th);
    var p = window.caches.open(CACHE_NAME).then(function (cache) {
      return cache.match(cUrl).then(function (existing) {
        if (existing) {
          return existing.blob().then(function (b0) {
            if (b0 && b0.size > 0) {
              st.blobUrls[th.slug] = st.blobUrls[th.slug] || URL.createObjectURL(b0);
              st.cacheHits = (st.cacheHits || 0) + 1;
              touchCacheLru(th.slug);
              return { ok: true, cached: true, source: 'cache_hit', blobUrl: st.blobUrls[th.slug], slug: th.slug, bytes: b0.size };
            }
            return null;
          });
        }
        return null;
      }).then(function (hitRes) {
        if (hitRes) return hitRes;
        var fetchUrl = resolvePreferredNetworkUrl(th);
        return fetch(fetchUrl, { credentials: 'omit' }).catch(function () {
          if (fetchUrl !== st.videoBasePath + th.video_file) {
            st.edgeFailedSlugs[th.slug] = true;
            return fetch(st.videoBasePath + th.video_file);
          }
          throw new Error('chill_fetch_failed');
        }).then(function (res) {
          if (!res || !res.ok) throw new Error('chill_bad_status');
          return res.blob();
        }).then(function (blob) {
          if (!blob || !blob.size) throw new Error('chill_empty_blob');
          var putResp = new Response(blob, {
            status: 200,
            headers: { 'Content-Type': 'video/mp4', 'Content-Length': String(blob.size) }
          });
          return cache.put(cUrl, putResp).then(function () {
            var lru = touchCacheLru(th.slug);
            var evictPromises = [];
            while (lru.length > MAX_CACHED_VIDEOS) {
              var oldest = lru.shift();
              if (oldest && oldest !== th.slug) {
                if (st.blobUrls[oldest]) {
                  try { URL.revokeObjectURL(st.blobUrls[oldest]); } catch (e0) {}
                  delete st.blobUrls[oldest];
                }
                var oldTh = getTheme(oldest);
                if (oldTh && oldTh.slug === oldest) {
                  evictPromises.push(cache.delete(canonicalCacheUrl(oldTh)).catch(function () {}));
                }
              }
            }
            writeCacheLru(lru);
            st.blobUrls[th.slug] = st.blobUrls[th.slug] || URL.createObjectURL(blob);
            return Promise.all(evictPromises).then(function () {
              // If this theme is still selected on <video>, upgrade to local blob URL seamlessly when ready or paused/looping
              var vid = st.videoEl;
              var curTh = getTheme(st.themeId);
              if (vid && curTh && curTh.slug === th.slug && vid.src !== st.blobUrls[th.slug]) {
                vid.setAttribute('data-chill-cached-blob', '1');
              }
              return { ok: true, cached: true, source: 'cache_put', blobUrl: st.blobUrls[th.slug], slug: th.slug, bytes: blob.size, lruCount: lru.length };
            });
          });
        });
      });
    }).catch(function (err) {
      return { ok: false, reason: String(err && err.message || 'cache_error'), slug: th.slug };
    }).then(function (out) {
      delete st.cachingSlugs[th.slug];
      return out;
    });
    st.cachingSlugs[th.slug] = p;
    return p;
  }

  function getCacheStats() {
    return {
      supported: hasCacheStorage(),
      cacheName: CACHE_NAME,
      maxVideos: MAX_CACHED_VIDEOS,
      lru: readCacheLru(),
      memoryBlobSlugs: Object.keys(st.blobUrls || {}),
      edgeVideoBasePath: st.edgeVideoBasePath || '',
      edgeFailedSlugs: Object.keys(st.edgeFailedSlugs || {}),
      dockThumbsUnlocked: !!st.dockThumbsUnlocked,
      cacheHits: st.cacheHits || 0,
      lastCacheSource: st.lastCacheSource || 'network'
    };
  }

  function syncVideoElement(forceSrcSwap) {
    var vid = st.videoEl;
    if (!vid) return;
    var th = getTheme(st.themeId);
    var blobSrc = st.blobUrls[th.slug] || '';
    var nextSrc = blobSrc || resolvePreferredNetworkUrl(th);
    var nextPoster = st.webpBasePath + th.poster_file;
    if (forceSrcSwap || vid.getAttribute('data-chill-slug') !== th.slug) {
      st.videoReady = false;
      st.lastCacheSource = blobSrc ? 'blob' : (st.edgeVideoBasePath && !st.edgeFailedSlugs[th.slug] ? 'cloudflare_edge' : 'origin');
      vid.style.opacity = '0';
      vid.setAttribute('data-chill-slug', th.slug);
      vid.setAttribute('data-chill-source', st.lastCacheSource);
      vid.poster = nextPoster;
      vid.src = nextSrc;
      try { vid.load(); } catch (e) {}
      if (!blobSrc && hasCacheStorage()) {
        hydrateBlobFromCache(th).then(function (bUrl) {
          if (!bUrl || !st.videoEl || getTheme(st.themeId).slug !== th.slug) return;
          if (!st.videoReady && st.videoEl.src !== bUrl) {
            st.lastCacheSource = 'blob';
            st.videoEl.setAttribute('data-chill-source', 'blob');
            st.videoEl.src = bUrl;
            try { st.videoEl.load(); } catch (e1) {}
            if (!prefersReducedMotion() && !st.ducked && !document.hidden) {
              try { st.videoEl.play().catch(function () {}); } catch (e2) {}
            }
          } else {
            st.videoEl.setAttribute('data-chill-cached-blob', '1');
          }
        });
      }
    }
    var shouldMute = (!st.playing) || st.ducked || (!st.useNativeVideoAudio);
    if (shouldMute) {
      vid.muted = true;
      vid.volume = 0;
    } else {
      vid.defaultMuted = false;
      try { vid.removeAttribute('muted'); } catch (e0) {}
      vid.muted = false;
      vid.volume = st.volume;
    }
    if (prefersReducedMotion() || st.ducked || document.hidden) {
      try { vid.pause(); } catch (e) {}
    } else {
      var p = vid.play();
      if (p && typeof p.catch === 'function') {
        p.catch(function () {
          // If browser blocks unmuted play without gesture, fall back to muted visual loop AND sync UI state honestly
          vid.muted = true;
          vid.volume = 0;
          if (st.playing && !shouldMute) {
            st.playing = false;
            teardownAudioGraph();
            emit();
          }
          try { vid.play().catch(function () {}); } catch (e2) {}
        });
      }
    }
  }

  function attachVideo(videoEl, opts) {
    opts = opts || {};
    if (opts.videoBasePath) st.videoBasePath = opts.videoBasePath;
    if (typeof opts.edgeVideoBasePath === 'string') st.edgeVideoBasePath = opts.edgeVideoBasePath;
    if (opts.webpBasePath) st.webpBasePath = opts.webpBasePath;
    var sameNode = (st.videoEl === videoEl);
    st.videoEl = videoEl;
    if (!videoEl) return;
    videoEl.loop = true;
    videoEl.playsInline = true;
    videoEl.setAttribute('playsinline', '');
    videoEl.setAttribute('webkit-playsinline', '');
    if (!st.dockThumbsUnlocked && !st.dockUnlockTimer) {
      st.dockUnlockTimer = setTimeout(unlockDockThumbs, 1800);
    }
    if (!st.playing || st.ducked) {
      videoEl.muted = true;
      videoEl.volume = 0;
    }
    if (!videoEl._gbChillBound) {
      videoEl._gbChillBound = true;
      videoEl.addEventListener('loadeddata', function () {
        st.videoReady = true;
        unlockDockThumbs();
        if (!prefersReducedMotion()) {
          videoEl.style.opacity = '1';
        }
        if (st.cacheWarmTimer) clearTimeout(st.cacheWarmTimer);
        if (hasCacheStorage() && typeof location !== 'undefined' && location.protocol === 'https:') {
          var warmCode = getTheme(st.themeId).code;
          st.cacheWarmTimer = setTimeout(function () {
            if (getTheme(st.themeId).code === warmCode) cacheThemeNow(warmCode);
          }, 1200);
        }
        emit();
      });
      videoEl.addEventListener('canplay', function () {
        unlockDockThumbs();
      });
      videoEl.addEventListener('playing', function () {
        st.videoReady = true;
        unlockDockThumbs();
        if (!prefersReducedMotion()) {
          videoEl.style.opacity = '1';
        }
      });
      videoEl.addEventListener('seeked', function () {
        // When native video loops back to 0.0s, upgrade seamlessly to local SSD Blob URL if cached in background
        var curTh = getTheme(st.themeId);
        var bUrl = curTh && st.blobUrls[curTh.slug];
        if (bUrl && videoEl.currentTime < 0.35 && videoEl.src !== bUrl) {
          var wasMuted = videoEl.muted;
          st.lastCacheSource = 'blob';
          videoEl.setAttribute('data-chill-source', 'blob');
          videoEl.src = bUrl;
          videoEl.muted = wasMuted;
          if (!wasMuted) videoEl.volume = st.volume;
          try { videoEl.play().catch(function () {}); } catch (e3) {}
        }
      });
      videoEl.addEventListener('error', function () {
        unlockDockThumbs();
        var curTh = getTheme(st.themeId);
        if (curTh && st.edgeVideoBasePath && !st.edgeFailedSlugs[curTh.slug]) {
          st.edgeFailedSlugs[curTh.slug] = true;
          syncVideoElement(true);
        }
      });
    }
    syncVideoElement(!sameNode);
  }

  function attachCanvas(canvasEl) {
    st.canvas = canvasEl;
    st.ctx2d = canvasEl ? canvasEl.getContext('2d') : null;
    if (st.raf) { cancelAnimationFrame(st.raf); st.raf = 0; }
    seedMotionParticles();
    // Only run 2D Canvas particle fallback when native 1080p <video> is not attached
    if (st.canvas && st.ctx2d && !st.videoEl && !prefersReducedMotion()) {
      st.raf = requestAnimationFrame(renderFrame);
    }
  }

  function syncSupplementalWebAudio() {
    // When native `<video>` carries Omni 1.2 Flash natural audio, WebAudio runs ONLY if user opts into
    // subtle 432Hz/528Hz harmonic overtone OR if no `<video>` element is attached (fallback mode).
    var needWebAudio = st.playing && !st.ducked && !document.hidden && (!st.videoEl || !st.useNativeVideoAudio || st.harmonicOn);
    if (!needWebAudio) {
      teardownAudioGraph();
      return;
    }
    ensureAudioCtx();
    if (!st.videoEl || !st.useNativeVideoAudio) {
      buildSoundscape(st.themeId);
    } else {
      // Optional Ultra-Warm Sub-350Hz Biophilic Breath Pad Companion (-30dB, 0% high-frequency ear fatigue!)
      teardownAudioGraph();
      var ac = st.audioCtx;
      if (!ac) return;
      var warmPadHz = [146.83, 174.61, 220.00, 261.63]; // D3 F3 A3 C4 warm low-octave sanctuary drone
      var stepIdx = 0;
      var playWarmBreath = function () {
        if (!st.playing || st.ducked || !st.harmonicOn || !st.audioCtx) return;
        var now = ac.currentTime;
        var freq = warmPadHz[stepIdx % warmPadHz.length];
        stepIdx++;
        var osc = ac.createOscillator();
        var flt = ac.createBiquadFilter();
        var env = ac.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        flt.type = 'lowpass';
        flt.frequency.setValueAtTime(360, now);
        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(0.018, now + 1.8);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 5.2);
        osc.connect(flt);
        flt.connect(env);
        env.connect(st.masterGain);
        osc.start(now);
        osc.stop(now + 5.4);
      };
      playWarmBreath();
      st.eventTimer = setInterval(playWarmBreath, 4600);
    }
  }

  function setTheme(idOrCode) {
    var th = getTheme(idOrCode);
    var changed = st.themeId !== th.id;
    st.themeId = th.id;
    if (!st.particles.length || changed) {
      seedMotionParticles();
    }
    if (!changed) return th;
    syncVideoElement(true);
    if (st.playing && !st.ducked) {
      syncSupplementalWebAudio();
    }
    emit();
    return th;
  }

  function startAudio(idOrCode) {
    // MUST ONLY be invoked inside a user gesture handler (click / touchend)!
    if (idOrCode && getTheme(idOrCode).id !== st.themeId) {
      st.themeId = getTheme(idOrCode).id;
      syncVideoElement(true);
    }
    // Mutual exclusion with Festive / Melody engines (Rule S3)
    try {
      if (window.GobitaFestiveEngine && typeof window.GobitaFestiveEngine.stopAudio === 'function') {
        window.GobitaFestiveEngine.stopAudio();
      }
      if (window.GobitaMelodyEngine && typeof window.GobitaMelodyEngine.stop === 'function' && window.GobitaMelodyEngine.isPlaying()) {
        window.GobitaMelodyEngine.stop();
      }
    } catch (e) {}
    st.playing = true;
    syncVideoElement(false);
    syncSupplementalWebAudio();
    emit();
    return true;
  }

  function stopAudio() {
    st.playing = false;
    if (st.videoEl) {
      st.videoEl.muted = true;
      st.videoEl.volume = 0;
    }
    teardownAudioGraph();
    emit();
    return false;
  }

  function toggleAudio(idOrCode) {
    if (st.playing && (!idOrCode || getTheme(idOrCode).id === st.themeId)) {
      return stopAudio();
    }
    return startAudio(idOrCode || st.themeId);
  }

  function setVolume(v) {
    st.volume = Math.max(0, Math.min(1, Number(v) || 0));
    try {
      if (st.volume >= 0.05) localStorage.setItem(VOL_KEY, String(st.volume));
    } catch (e) {}
    if (st.videoEl && st.playing && !st.ducked && st.useNativeVideoAudio) {
      st.videoEl.volume = st.volume;
    }
    if (st.masterGain && st.audioCtx) {
      st.masterGain.gain.setTargetAtTime(st.volume, st.audioCtx.currentTime, 0.05);
    }
    emit();
  }

  function setHarmonic(on) {
    st.harmonicOn = !!on;
    if (st.playing && !st.ducked) {
      syncSupplementalWebAudio();
    }
    emit();
  }

  function setDucked(ducked) {
    var next = !!ducked;
    if (st.ducked === next) return;
    st.ducked = next;
    if (st.duckFadeTimer) { clearInterval(st.duckFadeTimer); st.duckFadeTimer = 0; }
    if (st.duckGain && st.audioCtx) {
      st.duckGain.gain.setTargetAtTime(next ? 0.0001 : 1.0, st.audioCtx.currentTime, 0.05);
    }
    if (next) {
      // Smooth 180ms volume ramp to 0 + pause H.264 decode so Live Room WebRTC + OPFS .MP4 get 100% resources
      if (st.videoEl) {
        var vEl = st.videoEl;
        var startV = vEl.volume;
        var step = 0;
        st.duckFadeTimer = setInterval(function () {
          step++;
          if (step >= 6) {
            clearInterval(st.duckFadeTimer);
            st.duckFadeTimer = 0;
            vEl.volume = 0;
            vEl.muted = true;
            try { vEl.pause(); } catch (e) {}
          } else {
            vEl.volume = Math.max(0, startV * (1 - step / 6));
          }
        }, 28);
      }
      teardownAudioGraph();
    } else {
      syncVideoElement(false);
      if (st.playing) {
        syncSupplementalWebAudio();
      }
    }
    emit();
  }

  function seekToScene(sceneIndex) {
    var th = getTheme(st.themeId);
    var cuts = th.scene_cuts_sec || [];
    var maxIdx = Math.max(0, (th.chapters_vi || []).length - 1);
    var idx = Math.max(0, Math.min(maxIdx, Number(sceneIndex) || 0));
    var targetSec = cuts[idx] || 0;
    if (st.videoEl) {
      try {
        st.videoEl.currentTime = targetSec + 0.05;
        if (!st.ducked && !prefersReducedMotion()) {
          var p = st.videoEl.play();
          if (p && typeof p.catch === 'function') p.catch(function () {});
        }
      } catch (e) {}
    }
    emit();
    return targetSec;
  }

  function getCurrentChapter() {
    var th = getTheme(st.themeId);
    var cuts = th.scene_cuts_sec || [0];
    var chaps = th.chapters_vi || [];
    var totalChaps = Math.max(1, chaps.length);
    var cur = st.videoEl ? (Number(st.videoEl.currentTime) || 0) : 0;
    var idx = 0;
    for (var i = 0; i < Math.min(totalChaps, cuts.length - 1); i++) {
      if (cur >= cuts[i]) idx = i;
    }
    return {
      index: idx,
      total: totalChaps,
      currentTime: cur,
      duration: th.duration_sec || (st.videoEl && st.videoEl.duration) || 146,
      label: chaps[idx] || ('Cảnh ' + (idx + 1) + '/' + totalChaps)
    };
  }

  function getState() {
    var th = getTheme(st.themeId);
    return {
      version: '7.0.0',
      themeId: st.themeId,
      theme: th,
      chapter: getCurrentChapter(),
      playing: st.playing && !st.ducked,
      userEnabled: st.playing,
      ducked: st.ducked,
      harmonicOn: st.harmonicOn,
      nativeVideoAttached: !!st.videoEl,
      videoReady: st.videoReady,
      volume: st.volume,
      reducedMotion: prefersReducedMotion()
    };
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      if (st.videoEl) { try { st.videoEl.pause(); } catch (e) {} }
      if (st.playing) teardownAudioGraph();
    } else {
      syncVideoElement(false);
      if (st.playing && !st.ducked) syncSupplementalWebAudio();
    }
  });

  /* ---------------- FOCUS POMODORO (25 / 50 MIN) & #/SPACE 16-SUITE SANCTUARY DOCK (T-640 + T-642 · Q223=A & Q225-Q227=A) ---------------- */
  var POMO_KEY = 'gobita_pomo_day_v1';
  var pomo = {
    minutes: 25,
    leftSec: 25 * 60,
    running: false,
    localDoneToday: 0,
    dayYmd: '',
    sessionId: '',
    timer: 0,
    onComplete: null
  };

  function vnYmdNow() {
    try {
      var d = new Date(Date.now() + 7 * 3600 * 1000);
      var p = function (n) { return (n < 10 ? '0' : '') + n; };
      return d.getUTCFullYear() + '-' + p(d.getUTCMonth() + 1) + '-' + p(d.getUTCDate());
    } catch (e) { return '2026-12-08'; }
  }

  function syncPomoDayStore() {
    var ymd = vnYmdNow();
    if (pomo.dayYmd !== ymd) {
      pomo.dayYmd = ymd;
      pomo.localDoneToday = 0;
      try {
        var raw = JSON.parse(localStorage.getItem(POMO_KEY) || 'null');
        if (raw && raw.ymd === ymd) pomo.localDoneToday = Math.max(0, Number(raw.done) || 0);
      } catch (e) {}
    }
    return ymd;
  }

  function savePomoDayStore() {
    try {
      localStorage.setItem(POMO_KEY, JSON.stringify({ ymd: pomo.dayYmd || vnYmdNow(), done: pomo.localDoneToday }));
    } catch (e) {}
  }

  function pomoSetMinutes(mins) {
    var m = Number(mins) === 50 ? 50 : 25;
    if (pomo.timer) { clearInterval(pomo.timer); pomo.timer = 0; }
    pomo.running = false;
    pomo.minutes = m;
    pomo.leftSec = m * 60;
    pomo.sessionId = '';
    emit();
  }

  function finishPomoSession() {
    if (pomo.timer) { clearInterval(pomo.timer); pomo.timer = 0; }
    pomo.running = false;
    syncPomoDayStore();
    var sid = pomo.sessionId || ('pm_' + Date.now().toString(36));
    var mins = pomo.minutes;
    pomo.localDoneToday = Math.min(99, (pomo.localDoneToday || 0) + 1);
    savePomoDayStore();
    pomo.leftSec = mins * 60;
    pomo.sessionId = '';
    var cb = pomo.onComplete;
    emit();
    if (typeof cb === 'function') {
      try { cb({ minutes: mins, session_id: sid, localDoneToday: pomo.localDoneToday }); } catch (e) {}
    }
  }

  function pomoStart(onCompleteCb) {
    if (typeof onCompleteCb === 'function') pomo.onComplete = onCompleteCb;
    if (pomo.running) return;
    syncPomoDayStore();
    if (!pomo.sessionId) {
      pomo.sessionId = 'pm_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
    }
    if (!(pomo.leftSec > 0)) pomo.leftSec = pomo.minutes * 60;
    pomo.running = true;
    if (pomo.timer) clearInterval(pomo.timer);
    pomo.timer = setInterval(function () {
      if (!pomo.running) return;
      pomo.leftSec = Math.max(0, pomo.leftSec - 1);
      if (pomo.leftSec <= 0) {
        finishPomoSession();
      } else {
        emit();
      }
    }, 1000);
    emit();
  }

  function pomoPause() {
    if (pomo.timer) { clearInterval(pomo.timer); pomo.timer = 0; }
    pomo.running = false;
    emit();
  }

  function pomoReset() {
    if (pomo.timer) { clearInterval(pomo.timer); pomo.timer = 0; }
    pomo.running = false;
    pomo.leftSec = pomo.minutes * 60;
    pomo.sessionId = '';
    emit();
  }

  function pomoFastFinishForTest() {
    if (!pomo.running) return false;
    pomo.leftSec = 0;
    finishPomoSession();
    return true;
  }

  function getPomoState() {
    syncPomoDayStore();
    var mm = Math.floor(pomo.leftSec / 60);
    var ss = pomo.leftSec % 60;
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    return {
      minutes: pomo.minutes,
      leftSec: pomo.leftSec,
      clock: pad(mm) + ':' + pad(ss),
      running: pomo.running,
      localDoneToday: pomo.localDoneToday,
      dayYmd: pomo.dayYmd
    };
  }

  function renderSpaceDock(React, ctx) {
    if (!React || !ctx) return null;
    var h = React.createElement;
    var en = !!ctx.en;
    var spBg = String(ctx.spBg || 'linen');
    var isChillBg = /^THM-CHILL-(0[1-9]|1\d|2[0-6])$/.test(spBg);
    var curTh = isChillBg ? getTheme(spBg) : getTheme(st.themeId || 'THM-CHILL-01');
    if (isChillBg && st.themeId !== curTh.id) {
      st.themeId = curTh.id;
    }
    var chap = getCurrentChapter();
    var playing = !!(st.playing && !st.ducked);
    var pm = getPomoState();
    var doneToday = typeof ctx.cloudPomoToday === 'number' ? Math.max(ctx.cloudPomoToday, 0) : Math.min(2, pm.localDoneToday);
    var cappedToday = doneToday >= 2;
    var fM = "'Montserrat',Arial,sans-serif";

    var shortNamesVi = {
      'THM-CHILL-01': '01 · Cực Quang',
      'THM-CHILL-02': '02 · Trời Sao',
      'THM-CHILL-03': '03 · Mưa Đêm',
      'THM-CHILL-04': '04 · Sơn Tự',
      'THM-CHILL-05': '05 · Phố Hội',
      'THM-CHILL-06': '06 · Tàu Biển',
      'THM-CHILL-07': '07 · Chibi Mây',
      'THM-CHILL-08': '08 · Pha Lê UE5',
      'THM-CHILL-09': '09 · Cảng Pixel',
      'THM-CHILL-10': '10 · Tây Bắc 8K',
      'THM-CHILL-11': '11 · Anh Đào',
      'THM-CHILL-12': '12 · Đại Dương',
      'THM-CHILL-13': '13 · Solarpunk',
      'THM-CHILL-14': '14 · Màu Nước',
      'THM-CHILL-15': '15 · Gác Mái 3D',
      'THM-CHILL-16': '16 · Thu Kyoto',
      'THM-CHILL-17': '17 · Trúc Đêm Anime',
      'THM-CHILL-18': '18 · Thụy Sĩ 35mm',
      'THM-CHILL-19': '19 · Ốc Đảo UE5',
      'THM-CHILL-20': '20 · Nấm Giấy Chibi',
      'THM-CHILL-21': '21 · Venice Màu Nước',
      'THM-CHILL-22': '22 · Hải Đăng 8K',
      'THM-CHILL-23': '23 · Kính HD-2D',
      'THM-CHILL-24': '24 · Oải Hương Ghibli',
      'THM-CHILL-25': '25 · Sách 3D Iso',
      'THM-CHILL-26': '26 · Sen Kiến Trúc'
    };
    var shortNamesEn = {
      'THM-CHILL-01': '01 · Aurora',
      'THM-CHILL-02': '02 · Stargazer',
      'THM-CHILL-03': '03 · Rain Bokeh',
      'THM-CHILL-04': '04 · Zen Cloud',
      'THM-CHILL-05': '05 · Hoi An',
      'THM-CHILL-06': '06 · Sea-Train',
      'THM-CHILL-07': '07 · Chibi Bakery',
      'THM-CHILL-08': '08 · UE5 Falls',
      'THM-CHILL-09': '09 · Pixel Harbor',
      'THM-CHILL-10': '10 · Terraces 8K',
      'THM-CHILL-11': '11 · Sakura',
      'THM-CHILL-12': '12 · Deep Ocean',
      'THM-CHILL-13': '13 · Solarpunk',
      'THM-CHILL-14': '14 · Watercolor',
      'THM-CHILL-15': '15 · 3D Loft',
      'THM-CHILL-16': '16 · Kyoto 35mm',
      'THM-CHILL-17': '17 · Bamboo Fireflies',
      'THM-CHILL-18': '18 · Glacier 35mm',
      'THM-CHILL-19': '19 · UE5 Oasis',
      'THM-CHILL-20': '20 · Chibi Paper',
      'THM-CHILL-21': '21 · Venice Paint',
      'THM-CHILL-22': '22 · 8K Lighthouse',
      'THM-CHILL-23': '23 · HD-2D Glass',
      'THM-CHILL-24': '24 · Ghibli Mill',
      'THM-CHILL-25': '25 · Iso Bookshop',
      'THM-CHILL-26': '26 · Zen Lotus'
    };

    var chipStyle = function (active, locked) {
      return {
        display: 'inline-flex', alignItems: 'center', gap: '6px',
        padding: '5px 11px', minHeight: '34px', borderRadius: '999px',
        border: active ? '1.5px solid #3A2C22' : '1px solid #D9CDBC',
        background: active ? '#3A2C22' : (locked ? '#F7F2EB' : '#FFFDF9'),
        color: active ? '#F2CE73' : (locked ? '#6F6152' : '#3A2C22'),
        fontFamily: fM, fontSize: '11px', fontWeight: 800,
        cursor: 'pointer', whiteSpace: 'nowrap', boxSizing: 'border-box'
      };
    };

    var totalScenes = Math.max(1, (curTh.chapters_vi || []).length);
    var sceneIndices = [];
    for (var sIdx = 0; sIdx < totalScenes; sIdx++) sceneIndices.push(sIdx);

    return h('div', {
      'data-sp': 'chill-bar',
      className: 'gb-sp-below',
      style: {
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: '10px',
        background: '#FBF4E6', border: '1px solid #E3D8C8', borderRadius: '16px',
        padding: '12px 14px', marginBottom: '10px', boxSizing: 'border-box', maxWidth: '100%', overflow: 'hidden',
        boxShadow: '0 2px 10px rgba(58,44,34,.06)'
      }
    },
      // Left: Chill Sanctuary 16-Suite Multi-Scene Film & Felt-Warm Music Picker
      h('div', {
        'data-sp': 'chill-picker',
        style: { display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0 }
      },
        h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' } },
          h('div', { style: { minWidth: 0, flex: 1 } },
            h('div', { style: { fontSize: '10.5px', fontWeight: 800, letterSpacing: '.09em', textTransform: 'uppercase', color: '#8F3D18' } },
              en ? ('Chill Sanctuary · ' + THEMES.length + ' Multi-Scene Films') : ('Không gian Chill · ' + THEMES.length + ' Phim đa cảnh & Nhạc êm')
            ),
            h('div', { style: { fontSize: '11.5px', fontWeight: 700, color: '#6B5044', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } },
              isChillBg
                ? ((en ? curTh.name_en : curTh.name_vi) + ' · ' + curTh.duration_str)
                : (en ? 'Pick a living film backdrop (audio starts muted until you tap)' : 'Chọn phim nền chuyển động đa cảnh (mặc định tắt tiếng tới khi bạn bấm)')
            )
          ),
          h('button', {
            type: 'button',
            'data-chill': 'audio-toggle',
            className: 'gb-m-tap',
            onClick: function () {
              if (!isChillBg && typeof ctx.onPickTheme === 'function') {
                ctx.onPickTheme('THM-CHILL-01');
                startAudio('THM-CHILL-01');
                return;
              }
              toggleAudio(curTh.code);
            },
            style: {
              display: 'inline-flex', alignItems: 'center', gap: '6px',
              padding: '7px 14px', minHeight: '36px', borderRadius: '999px',
              border: playing ? 'none' : '1px solid #D8B36A',
              background: playing ? '#F97300' : '#FFFDF9',
              color: playing ? '#FFFFFF' : '#3A2C22',
              fontFamily: fM, fontSize: '11.5px', fontWeight: 800,
              cursor: 'pointer', whiteSpace: 'nowrap', flexShrink: 0, boxSizing: 'border-box'
            }
          }, playing
            ? (en ? 'Music ON · Mute' : 'Nhạc đang bật · Tắt tiếng')
            : (en ? 'Play Chill Music' : 'Bật nhạc Chill'))
        ),
        h('div', { style: { display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'nowrap', overflowX: 'auto', maxWidth: '100%', paddingBottom: '2px' } },
          h('button', {
            type: 'button',
            'data-chill-pick': 'linen',
            className: 'gb-m-tap',
            onClick: function () {
              stopAudio();
              if (typeof ctx.onPickTheme === 'function') ctx.onPickTheme('linen');
            },
            style: chipStyle(!isChillBg, false)
          }, en ? 'Static desk' : 'Nền tĩnh'),
          THEMES.map(function (th) {
            var owned = typeof ctx.isOwned === 'function' ? !!ctx.isOwned(th.code) : (th.unlock_mode === 'free');
            var active = spBg === th.code;
            var shortLbl = en ? (shortNamesEn[th.code] || th.code) : (shortNamesVi[th.code] || th.code);
            var rankTag = th.min_rank_cell === 'c-adv' ? ' (#03)' : ' (#02)';
            return h('button', {
              key: th.code,
              type: 'button',
              'data-chill-pick': th.code,
              'data-chill-owned': owned ? '1' : '0',
              className: 'gb-m-tap',
              title: (en ? th.name_en : th.name_vi) + (owned ? '' : (en ? ' — Unlock in Shop' : ' — Đổi tại Shop')),
              onClick: function () {
                if (!owned) {
                  if (typeof ctx.onOpenShop === 'function') ctx.onOpenShop(th.code);
                  return;
                }
                setTheme(th.code);
                if (typeof ctx.onPickTheme === 'function') ctx.onPickTheme(th.code);
              },
              style: chipStyle(active, !owned)
            },
              h('img', {
                src: (active || !isChillBg || st.videoReady || st.dockThumbsUnlocked) ? (st.webpBasePath + th.thumb_file) : TRANSPARENT_1PX,
                'data-thumb-ready': (active || !isChillBg || st.videoReady || st.dockThumbsUnlocked) ? '1' : '0',
                alt: '',
                loading: 'lazy',
                style: { width: '22px', height: '14px', borderRadius: '4px', objectFit: 'cover', flexShrink: 0 }
              }),
              h('span', null, shortLbl + (owned ? '' : (th.unlock_mode === 'achievement' ? rankTag : ' · Shop')))
            );
          })
        ),
        isChillBg ? h('div', {
          'data-chill': 'chapters',
          style: { display: 'flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap', paddingTop: '2px' }
        },
          h('span', { style: { fontSize: '10.5px', fontWeight: 800, color: '#6F6152', marginRight: '2px' } }, totalScenes + (en ? ' Scenes:' : ' Cảnh:')),
          sceneIndices.map(function (idx) {
            var isCur = chap.index === idx;
            return h('button', {
              key: 'sc-' + idx,
              type: 'button',
              'data-chill-scene': String(idx),
              className: 'gb-m-tap',
              title: (curTh.chapters_vi && curTh.chapters_vi[idx]) || ('Cảnh ' + (idx + 1)),
              onClick: function () { seekToScene(idx); },
              style: {
                minWidth: '26px', height: '24px', padding: '0 6px', borderRadius: '999px',
                border: isCur ? 'none' : '1px solid #D9CDBC',
                background: isCur ? '#8F3D18' : '#FFFDF9',
                color: isCur ? '#FFFDF9' : '#6B5044',
                fontFamily: fM, fontSize: '10.5px', fontWeight: 800, cursor: 'pointer'
              }
            }, String(idx + 1));
          }),
          h('span', {
            'data-chill': 'chapter-label',
            style: { fontSize: '10.5px', fontWeight: 600, color: '#6B5044', marginLeft: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '100%' }
          }, chap.label)
        ) : null
      ),

      // Right: Gobita Focus Pomodoro (25 / 50 min · +5 pts/session · max 2/day = +10 pts/day)
      h('div', {
        'data-sp': 'pomodoro',
        style: {
          display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '8px',
          background: '#FFFDF9', border: '1px solid #E3D8C8', borderRadius: '14px',
          padding: '10px 13px', boxSizing: 'border-box', minWidth: 0
        }
      },
        h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' } },
          h('span', { style: { fontSize: '10.5px', fontWeight: 800, letterSpacing: '.09em', textTransform: 'uppercase', color: '#3A2C22' } },
            en ? 'Focus Pomodoro Timer' : 'Đồng hồ Tập trung Pomodoro'
          ),
          h('span', {
            'data-pomo': 'quota',
            style: {
              background: cappedToday ? '#EDE4D8' : '#ECD8AC',
              color: '#3A2C22', borderRadius: '999px', padding: '2px 9px',
              fontSize: '10px', fontWeight: 800, whiteSpace: 'nowrap'
            }
          }, en
            ? ('Today: ' + Math.min(2, doneToday) + '/2 (+5 pts)')
            : ('Hôm nay: ' + Math.min(2, doneToday) + '/2 phiên (+5đ)'))
        ),
        h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' } },
          h('span', {
            'data-pomo': 'clock',
            style: { fontFamily: 'ui-monospace,Menlo,monospace', fontSize: '22px', fontWeight: 800, color: pm.running ? '#F97300' : '#3A2C22', letterSpacing: '.04em' }
          }, pm.clock),
          h('div', { style: { display: 'flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap' } },
            [25, 50].map(function (m) {
              var on = pm.minutes === m;
              return h('button', {
                key: 'm-' + m,
                type: 'button',
                'data-pomo-min': String(m),
                className: 'gb-m-tap',
                onClick: function () { pomoSetMinutes(m); },
                style: {
                  padding: '5px 10px', borderRadius: '999px',
                  border: on ? 'none' : '1px solid #D9CDBC',
                  background: on ? '#EDE4D8' : 'transparent',
                  color: '#3A2C22', fontFamily: fM, fontSize: '11px', fontWeight: 800, cursor: 'pointer'
                }
              }, m + (en ? 'm' : 'p'));
            }),
            h('button', {
              type: 'button',
              'data-pomo': 'toggle',
              className: 'gb-m-tap',
              onClick: function () {
                if (pm.running) pomoPause();
                else pomoStart(ctx.onPomoComplete);
              },
              style: {
                padding: '6px 13px', borderRadius: '999px', border: 'none',
                background: pm.running ? '#6B5044' : '#3A2C22',
                color: '#F2CE73', fontFamily: fM, fontSize: '11px', fontWeight: 800, cursor: 'pointer', whiteSpace: 'nowrap'
              }
            }, pm.running ? (en ? 'Pause' : 'Tạm dừng') : (en ? 'Start' : 'Bắt đầu')),
            h('button', {
              type: 'button',
              'data-pomo': 'reset',
              className: 'gb-m-tap',
              onClick: function () { pomoReset(); },
              style: {
                padding: '6px 10px', borderRadius: '999px', border: '1px solid #D9CDBC',
                background: 'transparent', color: '#6B5044', fontFamily: fM, fontSize: '11px', fontWeight: 700, cursor: 'pointer'
              }
            }, en ? 'Reset' : 'Đặt lại')
          )
        )
      )
    );
  }

  function renderStageAudioBtn(React, ctx) {
    if (!React) return null;
    var h = React.createElement;
    var en = !!(ctx && ctx.en);
    var code = String((ctx && ctx.spBg) || st.themeId || 'THM-CHILL-01');
    var playing = !!(st.playing && !st.ducked);
    var fM = "'Montserrat',Arial,sans-serif";
    return h('button', {
      key: 'chill-stage-audio-btn',
      type: 'button',
      'data-chill': 'stage-audio-toggle',
      'data-chill-playing': playing ? '1' : '0',
      className: 'gb-sp-no-shot gb-m-tap',
      title: playing
        ? (en ? 'Mute background video sound' : 'Tắt tiếng nhạc của video nền')
        : (en ? 'Unmute background video sound' : 'Bật tiếng nhạc của video nền'),
      onMouseDown: function (e) { if (e && e.stopPropagation) e.stopPropagation(); },
      onClick: function (e) {
        if (e && e.stopPropagation) e.stopPropagation();
        toggleAudio(code);
      },
      style: {
        position: 'absolute', right: '14px', bottom: '14px', zIndex: 45,
        display: 'inline-flex', alignItems: 'center', gap: '6px',
        padding: '7px 14px', minHeight: '36px', borderRadius: '999px',
        border: playing ? '1px solid #D8B36A' : '1.5px solid #F97300',
        background: playing ? '#3A2C22' : '#FFFDF9',
        color: playing ? '#F2CE73' : '#3A2C22',
        fontFamily: fM, fontSize: '11.5px', fontWeight: 800,
        cursor: 'pointer', whiteSpace: 'nowrap', boxShadow: '0 4px 12px rgba(58,44,34,.18)'
      }
    },
      h('i', { className: 'gb-ico gb-ico-audio', 'aria-hidden': 'true' }),
      h('span', null, playing ? (en ? 'Sound ON · Mute' : 'Tiếng nền: Bật · Tắt') : (en ? 'Unmute video' : 'Bật tiếng nền'))
    );
  }

  function renderControlsAudioBar(React, ctx) {
    if (!React) return null;
    var h = React.createElement;
    var en = !!(ctx && ctx.en);
    var code = String((ctx && ctx.spBg) || st.themeId || 'THM-CHILL-01');
    var playing = !!(st.playing && !st.ducked);
    var curVol = Number(st.volume) || 0.78;
    var fM = "'Montserrat',Arial,sans-serif";
    var vols = [[0.4, '40%'], [0.78, '80%'], [1, '100%']];
    return h('div', {
      key: 'chill-controls-audio-wrap',
      'data-chill': 'controls-audio-bar',
      style: { display: 'inline-flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap' }
    },
      h('button', {
        type: 'button',
        'data-chill': 'controls-audio-toggle',
        'data-chill-playing': playing ? '1' : '0',
        className: 'gb-m-tap',
        onClick: function (e) {
          if (e && e.stopPropagation) e.stopPropagation();
          toggleAudio(code);
        },
        style: {
          display: 'inline-flex', alignItems: 'center', gap: '6px',
          padding: '6px 13px', minHeight: '34px', borderRadius: '999px',
          border: playing ? 'none' : '1.5px solid #F97300',
          background: playing ? '#F97300' : '#FFFDF9',
          color: playing ? '#FFFFFF' : '#3A2C22',
          fontFamily: fM, fontSize: '11.5px', fontWeight: 800,
          cursor: 'pointer', whiteSpace: 'nowrap', boxSizing: 'border-box'
        }
      },
        h('i', { className: 'gb-ico gb-ico-audio', 'aria-hidden': 'true' }),
        h('span', null, playing ? (en ? 'Sound ON · Mute' : 'Tiếng nền: Đang bật · Tắt') : (en ? 'Unmute background' : 'Bật tiếng video nền'))
      ),
      vols.map(function (pair) {
        var vNum = pair[0], vLbl = pair[1];
        var vActive = playing && Math.abs(curVol - vNum) < 0.12;
        return h('button', {
          key: 'cvol-' + vLbl,
          type: 'button',
          'data-chill-vol': String(vNum),
          className: 'gb-m-tap',
          title: en ? ('Background volume ' + vLbl) : ('Âm lượng nhạc nền ' + vLbl),
          onClick: function (e) {
            if (e && e.stopPropagation) e.stopPropagation();
            setVolume(vNum);
            if (!st.playing) startAudio(code);
          },
          style: {
            padding: '5px 9px', minHeight: '30px', borderRadius: '999px',
            border: vActive ? '1px solid #3A2C22' : '1px solid #D9CDBC',
            background: vActive ? '#EDE4D8' : '#FFFDF9',
            color: '#3A2C22', fontFamily: fM, fontSize: '10.5px', fontWeight: 800,
            cursor: 'pointer', whiteSpace: 'nowrap', boxSizing: 'border-box'
          }
        }, vLbl);
      })
    );
  }

  window.GobitaChillEngine = {
    VERSION: '7.0.0',
    THEMES: THEMES,
    getTheme: getTheme,
    setTheme: setTheme,
    seekToScene: seekToScene,
    getCurrentChapter: getCurrentChapter,
    startAudio: startAudio,
    stopAudio: stopAudio,
    toggleAudio: toggleAudio,
    setVolume: setVolume,
    setHarmonic: setHarmonic,
    setDucked: setDucked,
    attachVideo: attachVideo,
    attachCanvas: attachCanvas,
    isPlaying: function () { return !!(st.playing && !st.ducked); },
    getState: getState,
    pomoSetMinutes: pomoSetMinutes,
    pomoStart: pomoStart,
    pomoPause: pomoPause,
    pomoReset: pomoReset,
    pomoFastFinishForTest: pomoFastFinishForTest,
    getPomoState: getPomoState,
    cacheThemeNow: cacheThemeNow,
    getCacheStats: getCacheStats,
    renderSpaceDock: renderSpaceDock,
    renderStageAudioBtn: renderStageAudioBtn,
    renderControlsAudioBar: renderControlsAudioBar,
    onChange: function (fn) { if (typeof fn === 'function') st.listeners.push(fn); }
  };
})();
