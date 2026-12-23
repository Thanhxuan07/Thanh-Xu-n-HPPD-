export const DEFAULT_BIRTHDAY_MESSAGE = `Chúc cậu có một tuổi mới thật nhiều niềm vui, luôn bình an, hạnh phúc và gặp được những điều tốt đẹp nhất.

Mong rằng mỗi ngày trong hành trình phía trước đều có những điều đáng mong đợi, những nụ cười chân thành và thật nhiều khoảnh khắc đáng nhớ.

Cảm ơn vì đã xuất hiện và trở thành một phần đặc biệt trong những kỷ niệm đẹp.

May all your wishes come true!`;

export function createInitialGiftData() {
  return {
    siteTitle: 'Merry Christmas & Happy Birthday — A Special Gift',
    recipientName: 'Bạn Đặc Biệt',
    senderName: 'With love',
    hero: {
      titleLine1: 'MERRY CHRISTMAS',
      titleLine2: '& HAPPY BIRTHDAY',
      subtitle: 'A little surprise, made just for you.',
      buttonText: 'OPEN YOUR SURPRISE',
    },
    photoHeart: {
      title: 'EVERY PICTURE TELLS A STORY',
      subtitle: 'A thousand little moments, one beautiful heart.',
      photos: [],
    },
    tree: {
      title: 'LET THE MAGIC OF CHRISTMAS BEGIN',
      mode: '2d',
      imageUrl: '/uploads/christmas-tree-default.jpg',
      imageName: 'christmas-tree-default.jpg',
      modelUrl: null,
      modelName: null,
      scale: 1,
      offsetX: 0,
      offsetY: 0,
      glowIntensity: 0.75,
      autoRotate3d: true,
      decorations: {
        snow: true,
        lights: true,
        star: true,
        ornaments: true,
        gifts: true,
        glow: true,
        sparkles: true,
      },
      giftBoxes: [
        {
          id: 'gift-1',
          label: 'Món quà nhỏ #1',
          title: 'Lời chúc bình an',
          message:
            'Chúc cậu luôn giữ được sự bình yên trong tim, dù ngoài kia có bận rộn hay gió mùa se lạnh đến đâu.',
          color: '#8f1d32',
          ribbonColor: '#e8c882',
        },
        {
          id: 'gift-2',
          label: 'Món quà nhỏ #2',
          title: 'Một điều bất ngờ ấm áp',
          message:
            'Cảm ơn vì những tiếng cười, những câu chuyện nhẹ nhàng và nguồn năng lượng tuyệt vời cậu mang đến mỗi ngày.',
          color: '#1b4739',
          ribbonColor: '#f4dda0',
        },
        {
          id: 'gift-3',
          label: 'Món quà nhỏ #3',
          title: 'Tuổi mới rực rỡ',
          message:
            'Mong rằng những ước nguyện cậu thầm giữ trong đêm Giáng sinh và sinh nhật này đều sớm trở thành hiện thực.',
          color: '#6e1423',
          ribbonColor: '#f7e5b5',
        },
        {
          id: 'gift-4',
          label: 'Món quà nhỏ #4',
          title: 'Kỷ niệm đáng trân trọng',
          message:
            'Chặng đường phía trước sẽ còn thật nhiều mùa đông ấm áp và những khung hình hạnh phúc hơn nữa đang chờ cậu.',
          color: '#b88f3d',
          ribbonColor: '#6e1423',
        },
      ],
    },
    music: {
      activeTrackId: null,
      tracks: [],
      defaultVolume: 0.65,
      startTime: 0,
    },
    birthday: {
      titleTemplate: 'HAPPY BIRTHDAY, [TÊN NGƯỜI NHẬN]!',
      message: DEFAULT_BIRTHDAY_MESSAGE,
      textColor: '#fbf7ef',
      accentColor: '#e8c882',
      showCake: true,
    },
    ending: {
      title: 'WITH LOVE, JUST FOR YOU.',
      line1:
        'Christmas is magical, but having you in this world makes this day even more special.',
      line2: 'Once again, Merry Christmas & Happy Birthday!',
      replayText: 'REPLAY OUR LITTLE STORY',
    },
    publicUrl: '',
    qrCardTitle: 'SCAN ME FOR A LITTLE SURPRISE.',
    isPublished: true,
    updatedAt: new Date().toISOString(),
    publishedAt: new Date().toISOString(),
  };
}
