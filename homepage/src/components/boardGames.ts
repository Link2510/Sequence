import heroTabletopImg from '../assets/images/hero_tabletop_overview_1795863525614.jpg';
import sequenceImg from '../assets/images/game_sequence_board_1795863196283.jpg';
import rummikubImg from '../assets/images/game_rummikub_tiles_1795863197142.jpg';
import fotrImg from '../assets/images/game_fotr_tricktaking_1795863197434.jpg';
import tourVnImg from '../assets/images/game_tour_vietnam_1795863198231.jpg';
import meoNoImg from '../assets/images/game_meo_no_cards_1795863789831.jpg';
import unoImg from '../assets/images/game_uno_cards_1796008279120.jpg';

export type GameCategoryFilter = 'all' | 'two-player' | 'group' | 'coop' | 'ai';

export interface BoardGameItem {
  id: 'sequence' | 'rummikub' | 'fotr' | 'monopoly' | 'meono' | 'uno';
  name: string;
  tagline: string;
  metadataLine: string;
  description: string;
  winCondition: string;
  playerRange: string;
  duration: string;
  difficultyLabel: string;
  categories: Exclude<GameCategoryFilter, 'all'>[];
  image: string;
  imageAlt: string;
  accentColor: string;
  supportsBuiltInPlay: boolean;
  externalUrl: string;
  quickRules: string[];
}

export const HERO_TABLETOP_IMAGE = heroTabletopImg;

export const BOARD_GAMES: BoardGameItem[] = [
  {
    id: 'sequence',
    name: 'Sequence',
    tagline: 'Chiến thuật xếp 5 quân liên tiếp trên bàn cờ bài',
    metadataLine: '2–12 người · Chia 2–3 đội · Có đấu máy',
    description:
      'Kết hợp giữa đánh bài tây và cờ caro chiến thuật. Mỗi lượt bạn đánh một lá bài để đặt chip lên ô tương ứng trên bàn cờ chung và chặn đường đối thủ.',
    winCondition:
      'Tạo đủ 2 hàng (hoặc 1 hàng khi chơi 3 đội) gồm 5 chip cùng màu liên tiếp theo hàng ngang, dọc hoặc chéo.',
    playerRange: '2–12 người (chia đội)',
    duration: '20–35 phút',
    difficultyLabel: 'Dễ làm quen',
    categories: ['two-player', 'group', 'ai'],
    image: sequenceImg,
    imageAlt:
      'Bàn cờ Sequence gồm lưới các lá bài tây và các quân chip đỏ, xanh dương, xanh lá xếp thành hàng chéo 5 quân',
    accentColor: '#4F8CFF',
    supportsBuiltInPlay: false,
    externalUrl: 'https://boardgameace.web.app/sequence/',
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
    metadataLine: '2–4 người · Xếp bộ số · Có hướng dẫn & AI',
    description:
      'Trò chơi xếp gạch số kinh điển đòi hỏi tư duy sắp xếp linh hoạt. Bạn có thể tách, ghép và xoay chuyển các dãy số đang có trên bàn chung để xả hết quân trên kệ.',
    winCondition:
      'Là người đầu tiên hạ toàn bộ quân số trên kệ cá nhân xuống bàn hợp lệ.',
    playerRange: '2–4 người',
    duration: '25–40 phút',
    difficultyLabel: 'Trung bình',
    categories: ['two-player', 'group', 'ai'],
    image: rummikubImg,
    imageAlt:
      'Các quân số Rummikub màu đỏ, xanh, vàng, đen xếp thành bộ 7-8-9-10 và 4-4-4 trên thảm xanh cùng giá gỗ',
    accentColor: '#FF7A45',
    supportsBuiltInPlay: false,
    externalUrl: 'https://boardgameace.web.app/rummikub/',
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
    metadataLine: '4 người (hoặc kèm AI) · Hợp tác · 18 chương',
    description:
      'Cả 4 người cùng một phe giúp Hội Đồng Nhẫn vượt qua 18 chương hành trình. Mỗi nhân vật mang một điều kiện thắng riêng biệt — thắng hay thua đều cùng đồng đội.',
    winCondition:
      'Tất cả thành viên cùng hoàn thành mục tiêu nhân vật của mình sau 9 lượt đánh (tricks) trong mỗi chương.',
    playerRange: '4 người / Đấu cùng 3 AI',
    duration: '15–25 phút / chương',
    difficultyLabel: 'Hợp tác chiến thuật',
    categories: ['group', 'coop', 'ai'],
    image: fotrImg,
    imageAlt:
      'Chiếc Nhẫn vàng đặt trên bốn lá bài minh họa kính màu Đồi Shire, Rừng Cổ, Núi Sương Mù và Nhẫn Chúa trên bàn gỗ',
    accentColor: '#3FBF7F',
    supportsBuiltInPlay: true,
    externalUrl: 'https://boardgameace.web.app/fotr/',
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
    metadataLine: '2–6 người · Cờ tỷ phú 32 ô · AI & Bạn bè',
    description:
      'Tung xúc xắc chu du qua 32 địa danh nổi tiếng từ Hà Nội, Hạ Long, Đà Nẵng đến TP.HCM. Mua đất, xây khách sạn, thu tiền thuê và thử vận may với các thẻ Cơ Hội.',
    winCondition:
      'Trở thành người giàu nhất còn trụ lại bàn cờ khi tất cả đối thủ khác phá sản.',
    playerRange: '2–6 người',
    duration: '30–60 phút',
    difficultyLabel: 'Giải trí cả nhóm',
    categories: ['two-player', 'group', 'ai'],
    image: tourVnImg,
    imageAlt:
      'Bàn cờ du lịch Việt Nam nhiều màu sắc với mô hình Tháp Rùa, Vịnh Hạ Long, Cầu Vàng, xúc xắc trắng và tiền giấy trò chơi',
    accentColor: '#D94F4F',
    supportsBuiltInPlay: false,
    externalUrl: 'https://boardgameace.web.app/monopoly/',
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
    metadataLine: '2–5 người · Thẻ bài vui nhộn · Có đấu AI',
    description:
      'Trò chơi thẻ bài tiệc tùng cực nhanh và gây cười. Lần lượt rút bài và dùng các lá chức năng như Tấn Công, Bỏ Lượt, Xem Tương Lai hay Cướp Bài để gài bẫy đối thủ.',
    winCondition:
      'Là người cuối cùng còn sống sót trên bàn khi tất cả đối thủ khác đã rút trúng Mèo Nổ.',
    playerRange: '2–5 người',
    duration: '10–20 phút',
    difficultyLabel: 'Vui nhộn siêu nhanh',
    categories: ['two-player', 'group', 'ai'],
    image: meoNoImg,
    imageAlt:
      'Các lá bài Mèo Nổ minh họa hài hước gồm Mèo Nổ, Gỡ Bom, Quả Bom và Xem Tương Lai trải trên bàn gỗ',
    accentColor: '#F97316',
    supportsBuiltInPlay: true,
    externalUrl: 'https://boardgameace.web.app/meono/',
    quickRules: [
      'Mỗi người khởi đầu với 1 lá Gỡ Bom (Defuse) và 4 lá chức năng; trong chồng bài rút có giấu sẵn các lá Mèo Nổ.',
      'Đến lượt, bạn có thể đánh tùy ý các lá chức năng trên tay (Bỏ Lượt, Tấn Công, Xem Tương Lai, Xáo Bài, Cướp Bài...) rồi rút 1 lá để kết thúc lượt.',
      'Nếu rút trúng Mèo Nổ, bạn buộc phải dùng 1 lá Gỡ Bom để thoát nạn và tự chọn vị trí giấu lại lá Mèo Nổ vào chồng bài.',
      'Không còn Gỡ Bom khi rút trúng Mèo Nổ sẽ bị loại ngay; người trụ lại cuối cùng giành chiến thắng.',
    ],
  },
  {
    id: 'uno',
    name: 'Uno',
    tagline: 'Đánh bài cùng màu hoặc cùng số — hô UNO khi còn 1 lá cuối',
    metadataLine: '2–10 người · Thẻ bài tốc độ · Có đấu AI',
    description:
      'Tựa bài quốc dân cho mọi buổi tụ họp. Xả hết bài trên tay bằng cách ghép cùng màu hoặc cùng giá trị, tung lá Cấm Lượt, Đổi Chiều, +2 và +4 Đổi Màu để lật ngược thế cờ.',
    winCondition:
      'Là người đầu tiên đánh hết toàn bộ lá bài trên tay (nhớ bấm hô UNO khi sắp chỉ còn 1 lá).',
    playerRange: '2–10 người',
    duration: '15–25 phút',
    difficultyLabel: 'Dễ chơi mọi lứa tuổi',
    categories: ['two-player', 'group', 'ai'],
    image: unoImg,
    imageAlt:
      'Các lá bài Uno nhiều màu đỏ, xanh dương, xanh lá, vàng cùng lá +4 Đổi Màu và Đổi Chiều xòe trên thảm xanh bàn gỗ',
    accentColor: '#EF4444',
    supportsBuiltInPlay: false,
    externalUrl: 'https://boardgameace.web.app/uno/',
    quickRules: [
      'Mỗi người nhận 7 lá bài ban đầu; lật 1 lá làm bài mở giữa bàn.',
      'Đến lượt, bạn đánh 1 lá trùng màu, trùng số hoặc trùng ký hiệu với lá trên cùng (hoặc đánh lá Đổi Màu / +4 bất kỳ lúc nào).',
      'Không có lá hợp lệ thì rút 1 lá từ chồng bài; nếu lá vừa rút đánh được ngay thì có thể hạ xuống luôn.',
      'Khi chuẩn bị đánh xuống còn 1 lá, hãy nhấn nút Hô UNO! trước khi đánh để tránh bị phạt rút thêm 2 lá.',
    ],
  },
];

export function resolveGameUrl(game: BoardGameItem): string {
  return game.externalUrl;
}
