export const CARD_TEMPLATE_TYPES = [
  'basic',
  'quote',
  'image',
  'sticky',
  'dark',
  'link',
];

export const CARD_TEMPLATES = {
  basic: {
    layerName: '文字卡',
    width: 320,
    height: 220,
    content: { title: '新的想法', body: '双击文字开始编辑。' },
    appearance: { accent: 'yellow' },
  },
  quote: {
    layerName: '引用卡',
    width: 360,
    height: 220,
    content: { quote: '值得记住的一句话。', author: '— Unknown' },
    appearance: { accent: 'blue' },
  },
  image: {
    layerName: '图片卡',
    width: 360,
    height: 300,
    content: { title: '图片记录', imageDataUrl: '', alt: '' },
    appearance: { accent: 'red' },
  },
  sticky: {
    layerName: '便利贴',
    width: 240,
    height: 190,
    content: { body: '一张便利贴' },
    appearance: { color: 'yellow', rotation: -2 },
  },
  dark: {
    layerName: '深色卡',
    width: 340,
    height: 220,
    content: { eyebrow: 'NIGHT NOTE', title: '深色卡片', body: '用于打破画布节奏。' },
    appearance: { accent: 'green' },
  },
  link: {
    layerName: '链接卡',
    width: 360,
    height: 200,
    content: { title: '有用的链接', url: 'https://example.com', description: '保存一个稍后阅读的入口。' },
    appearance: { accent: 'blue' },
  },
};

export function createCardFromTemplate(type, center, id = `card-${crypto.randomUUID()}`) {
  const template = CARD_TEMPLATES[type];
  if (!template) throw new Error(`Unknown card template: ${type}`);

  return {
    id,
    type,
    layerName: template.layerName,
    x: center.x - template.width / 2,
    y: center.y - template.height / 2,
    width: template.width,
    height: template.height,
    zIndex: 1,
    hidden: false,
    content: structuredClone(template.content),
    appearance: structuredClone(template.appearance),
  };
}
