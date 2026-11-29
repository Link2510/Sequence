import gameSequenceImg from '../assets/images/game_sequence_board_1795863196283.jpg';
import gameRummikubImg from '../assets/images/game_rummikub_tiles_1795863197142.jpg';
import gameFotrImg from '../assets/images/game_fotr_tricktaking_1795863197434.jpg';
import gameTourVietnamImg from '../assets/images/game_tour_vietnam_1795863198231.jpg';
import gameMeoNoImg from '../assets/images/game_meo_no_cards_1795863789831.jpg';

export type GameCategoryFilter = 'all' | 'two-player' | 'group' | 'coop' | 'ai';

export type GroupSizeOption = '2' | '3-4' | '5+';
export type MoodOption = 'all' | 'strategy' | 'coop' | 'party';

export interface BoardGameItem {
  id: 'sequence' | 'rummikub' | 'fotr' | 'monopoly' | 'meono';
  name: string;
  tagline: string;
  description: string;
  winCondition: string;
  metadataLine: string;
  playerRange: string;
  duration: string;
  difficultyLabel: string;
  relativeUrl: string;
  absoluteUrl: string;
  image: string;
  imageAlt: string;
  accentColor: string;
  categories: Exclude<GameCategoryFilter, 'all'>[];
  groupSizes: GroupSizeOption[];
  moods: Exclude<MoodOption, 'all'>[];
  groupFitReason: string;
  quickRules: string[];
  supportsBuiltInPlay?: boolean;
}

export const BOARD_GAMES: BoardGameItem[] = [
  {
    id: 'sequence',
    name: 'Sequence',
    tagline: 'Chiến thuật xếp 5 quân liên tiếp trên bàn cờ bài',
    description:
      'Kết hợp giữa đánh bài tây và cờ caro chiến thuật. Mỗi lượt bạn đánh một lá bài để đặt chip lên ô tương ứng trên bàn cờ chung và chặn đường đối thủ.',
    winCondition: 'Tạo đủ 2 hàng (hoặc 1 hàng khi chơi 3 đội) gồm 5 chip cùng màu liên tiếp theo hàng ngang, dọc hoặc chéo.',
    metadataLine: '2–12 người · Chia 2–3 đội · Có đấu máy',
    playerRange: '2–12 người (chia đội)',
    duration: '20–35 phút',
    difficultyLabel: 'Dễ làm quen',
    relativeUrl: './sequence/',
    absoluteUrl: 'https://boardgameace.web.app/sequence/',
    image: gameSequenceImg,
    imageAlt: 'Bàn cờ Sequence gồm lưới các lá bài tây và các quân chip đỏ, xanh dương, xanh lá xếp thành hàng chéo 5 quân',
    accentColor: '#4F8CFF',
    categories: ['two-player', 'group', 'ai'],
    groupSizes: ['2', '3-4', '5+'],
    moods: ['strategy', 'party'],
    groupFitReason: 'Rất hợp chơi theo cặp hoặc chia 2–3 đội đông người để vừa bàn chiến thuật vừa chặn bài đối phương.',
    quickRules: [
      'Mỗi người được chia bài tây; trên bàn cờ là bản đồ 10×10 in hình các lá bài (4 góc là ô tự do dùng chung).',
      'Đến lượt, đánh 1 lá bài trên tay xuống và đặt 1 chip màu của đội bạn lên ô bài tương ứng trên bàn, rồi rút bù 1 lá.',
      'Bồi (J) hai mắt là lá vạn năng đặt chip vào bất kỳ ô trống nào; Bồi một mắt giúp gỡ bỏ 1 chip của đối thủ.',
      'Ghép đủ số hàng 5 chip liên tiếp trước đội bạn để giành chiến thắng.',
    ],
  },
  {
    id: 'rummikub',
    name: 'Rummikub',
    tagline: 'Xếp quân số thành bộ và dãy để hết bài trước',
    description:
      'Trò chơi xếp gạch số kinh điển đòi hỏi tư duy sắp xếp linh hoạt. Bạn có thể tách, ghép và xoay chuyển các dãy số đang có trên bàn chung để xả hết quân trên kệ.',
    winCondition: 'Là người đầu tiên hạ toàn bộ quân số trên kệ cá nhân xuống bàn hợp lệ.',
    metadataLine: '2–4 người · Xếp bộ số · Có hướng dẫn & AI',
    playerRange: '2–4 người',
    duration: '25–40 phút',
    difficultyLabel: 'Trung bình',
    relativeUrl: './rummikub/',
    absoluteUrl: 'https://boardgameace.web.app/rummikub/',
    image: gameRummikubImg,
    imageAlt: 'Các quân số Rummikub màu đỏ, xanh, vàng, đen xếp thành bộ 7-8-9-10 và 4-4-4 trên thảm xanh cùng giá gỗ',
    accentColor: '#FF7A45',
    categories: ['two-player', 'group', 'ai'],
    groupSizes: ['2', '3-4'],
    moods: ['strategy'],
    groupFitReason: 'Lý tưởng cho nhóm 2–4 người thích động não sắp xếp logic và lật kèo vào những lượt cuối.',
    quickRules: [
      'Mỗi người rút 14 quân số từ 1–13 (4 màu khác nhau) kèm 2 quân Joker đặc biệt.',
      'Lượt mở màn cần hạ tổng điểm các bộ/dãy ít nhất 30 điểm; từ các lượt sau có thể ghép nối tự do.',
      'Bộ hợp lệ gồm: Nhóm 3–4 quân cùng số khác màu (ví dụ 4 đỏ, 4 đen, 4 xanh) hoặc Dãy ≥ 3 số liên tiếp cùng màu (7-8-9-10 đỏ).',
      'Bạn được phép sắp xếp lại toàn bộ các bộ trên bàn miễn sao kết thúc lượt mọi nhóm đều hợp lệ; nếu không đánh được, rút thêm 1 quân.',
    ],
  },
  {
    id: 'fotr',
    name: 'The Fellowship of the Ring: Trick-Taking Game',
    tagline: 'Đánh bài ăn lượt hợp tác 4 người qua 18 chương',
    description:
      'Cả 4 người cùng một phe giúp Hội Đồng Nhẫn vượt qua 18 chương hành trình. Mỗi nhân vật mang một điều kiện thắng riêng biệt — thắng hay thua đều cùng đồng đội.',
    winCondition: 'Tất cả thành viên cùng hoàn thành mục tiêu nhân vật của mình sau 9 lượt đánh (tricks) trong mỗi chương.',
    metadataLine: '4 người (hoặc kèm AI) · Hợp tác · 18 chương',
    playerRange: '4 người / Đấu cùng 3 AI',
    duration: '15–25 phút / chương',
    difficultyLabel: 'Hợp tác chiến thuật',
    relativeUrl: './fotr/',
    absoluteUrl: 'https://boardgameace.web.app/fotr/',
    image: gameFotrImg,
    imageAlt: 'Chiếc Nhẫn vàng đặt trên bốn lá bài minh họa kính màu Đồi Shire, Rừng Cổ, Núi Sương Mù và Nhẫn Chúa trên bàn gỗ',
    accentColor: '#3FBF7F',
    categories: ['group', 'coop', 'ai'],
    groupSizes: ['3-4'],
    moods: ['coop', 'strategy'],
    groupFitReason: 'Tuyệt vời cho nhóm 4 bạn muốn phối hợp ăn ý cùng phe thay vì đấu đá nhau, hoặc 1 người luyện cùng 3 AI.',
    quickRules: [
      'Bộ bài gồm 37 lá thuộc 5 chất (Đồi, Rừng, Núi, Bóng Tối và Nhẫn). Chia đều mỗi người 9 lá, dư 1 Lá Thất Lạc.',
      'Mỗi chương, từng người chọn một Nhân Vật với nhiệm vụ riêng (ví dụ: Frodo ăn đủ lá Nhẫn, Pippin không ăn lượt nào...).',
      'Người đi đầu ra 1 lá; người sau phải theo cùng chất nếu có. Chất Nhẫn là chất chủ (trump) ăn được các chất khác.',
      'Ai có lá hợp lệ cao nhất sẽ thu lượt (trick) đó. Hết 9 lượt, nếu mọi người đạt mục tiêu sẽ mở khóa chương tiếp theo.',
    ],
  },
  {
    id: 'monopoly',
    name: 'Tour Việt Nam',
    tagline: 'Cờ tỷ phú 32 ô du lịch qua các danh thắng khắp Việt Nam',
    description:
      'Tung xúc xắc chu du qua 32 địa danh nổi tiếng từ Hà Nội, Hạ Long, Đà Nẵng đến TP.HCM. Mua đất, xây khách sạn, thu tiền thuê và thử vận may với các thẻ Cơ Hội.',
    winCondition: 'Trở thành người giàu nhất còn trụ lại bàn cờ khi tất cả đối thủ khác phá sản.',
    metadataLine: '2–6 người · Cờ tỷ phú 32 ô · AI & Bạn bè',
    playerRange: '2–6 người',
    duration: '30–60 phút',
    difficultyLabel: 'Giải trí cả nhóm',
    relativeUrl: './monopoly/',
    absoluteUrl: 'https://boardgameace.web.app/monopoly/',
    image: gameTourVietnamImg,
    imageAlt: 'Bàn cờ du lịch Việt Nam nhiều màu sắc với mô hình Tháp Rùa, Vịnh Hạ Long, Cầu Vàng, xúc xắc trắng và tiền giấy trò chơi',
    accentColor: '#D94F4F',
    categories: ['two-player', 'group', 'ai'],
    groupSizes: ['2', '3-4', '5+'],
    moods: ['party', 'strategy'],
    groupFitReason: 'Không khí rôm rả, dễ hiểu ngay lập tức cho mọi thành viên từ người mới đến nhóm bạn tụ tập cuối tuần.',
    quickRules: [
      'Từng người tung hai viên xúc xắc để di chuyển quân cờ vòng quanh bản đồ 32 ô danh lam thắng cảnh Việt Nam.',
      'Khi dừng ở địa danh chưa có chủ, bạn có quyền mua lại; nếu đã thuộc về người khác, bạn phải trả tiền thuê đất.',
      'Sở hữu trọn bộ các ô cùng màu giúp tăng tiền thuê và cho phép nâng cấp nhà nghỉ, khách sạn.',
      'Tận dụng thẻ Khí Vận / Cơ Hội, tránh vào ô Tạm Giam và quản lý dòng tiền khéo léo để khiến đối thủ phá sản.',
    ],
  },
  {
    id: 'meono',
    name: 'Mèo Nổ',
    tagline: 'Rút bài giải trí hồi hộp — tránh lá Mèo Nổ và giữ thẻ Gỡ Bom',
    description:
      'Trò chơi thẻ bài tiệc tùng cực nhanh và gây cười. Lần lượt rút bài và dùng các lá chức năng như Tấn Công, Bỏ Lượt, Xem Tương Lai hay Cướp Bài để gài bẫy đối thủ.',
    winCondition: 'Là người cuối cùng còn sống sót trên bàn khi tất cả đối thủ khác đã rút trúng Mèo Nổ.',
    metadataLine: '2–5 người · Thẻ bài vui nhộn · Có đấu AI',
    playerRange: '2–5 người',
    duration: '10–20 phút',
    difficultyLabel: 'Vui nhộn siêu nhanh',
    relativeUrl: './meono/',
    absoluteUrl: 'https://boardgameace.web.app/meono/',
    image: gameMeoNoImg,
    imageAlt: 'Các lá bài Mèo Nổ minh họa hài hước gồm Mèo Nổ, Gỡ Bom, Quả Bom và Xem Tương Lai trải trên bàn gỗ',
    accentColor: '#F97316',
    categories: ['two-player', 'group', 'ai'],
    groupSizes: ['2', '3-4', '5+'],
    moods: ['party', 'strategy'],
    groupFitReason: 'Dễ học sau 1 phút, không khí hồi hộp và cực kỳ vui khi rủ bạn bè chơi nhiều ván liên tiếp.',
    quickRules: [
      'Mỗi người khởi đầu với 1 lá Gỡ Bom (Defuse) và 4 lá chức năng; trong chồng bài rút có giấu sẵn các lá Mèo Nổ.',
      'Đến lượt, bạn có thể đánh tùy ý các lá chức năng trên tay (Bỏ Lượt, Tấn Công, Xem Tương Lai, Xáo Bài, Cướp Bài...) rồi rút 1 lá để kết thúc lượt.',
      'Nếu rút trúng Mèo Nổ, bạn buộc phải dùng 1 lá Gỡ Bom để thoát nạn và tự chọn vị trí giấu lại lá Mèo Nổ vào chồng bài.',
      'Không còn Gỡ Bom khi rút trúng Mèo Nổ sẽ bị loại ngay; người trụ lại cuối cùng giành chiến thắng.',
    ],
  },
];

export function resolveGameUrl(game: BoardGameItem): string {
  if (typeof window !== 'undefined' && window.location.hostname === 'boardgameace.web.app') {
    return game.relativeUrl;
  }
  return game.absoluteUrl;
}
