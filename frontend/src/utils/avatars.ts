// 20个本地SVG头像，中国风配色
const avatarColors = [
  { bg: '#C41E3A', fg: '#fff' }, // 中国红
  { bg: '#E85A71', fg: '#fff' },
  { bg: '#D4A017', fg: '#fff' }, // 金色
  { bg: '#2E8B57', fg: '#fff' }, // 绿色
  { bg: '#1890FF', fg: '#fff' }, // 蓝色
  { bg: '#722ED1', fg: '#fff' }, // 紫色
  { bg: '#13C2C2', fg: '#fff' }, // 青色
  { bg: '#FA8C16', fg: '#fff' }, // 橙色
  { bg: '#EB2F96', fg: '#fff' }, // 粉色
  { bg: '#52C41A', fg: '#fff' }, // 草绿
];

const avatarIcons = ['🐉', '🏮', '🎋', '🌸', '🍵', '🎎', '🏯', '🎐', '🌺', '🦊', '🐼', '🦢', '🌙', '☀️', '⭐', '🔥', '💎', '🍀', '🌊', '🎭'];

/**
 * 根据用户ID或字符串生成固定的头像索引
 */
function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash = hash & hash;
  }
  return Math.abs(hash);
}

/**
 * 生成本地SVG头像Data URL
 * @param identifier 用户ID、昵称或任意字符串，用于生成固定头像
 */
export function getLocalAvatar(identifier: string = 'user'): string {
  const hash = hashString(identifier);
  const colorIndex = hash % avatarColors.length;
  const iconIndex = hash % avatarIcons.length;
  
  const { bg } = avatarColors[colorIndex];
  const icon = avatarIcons[iconIndex];
  
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <rect width="100" height="100" fill="${bg}"/>
    <text x="50" y="62" text-anchor="middle" font-size="45">${icon}</text>
  </svg>`;
  
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/**
 * 获取用户头像，优先使用用户上传的头像，否则使用本地生成
 */
export function getUserAvatar(avatar: string | undefined | null, identifier: string = 'user'): string {
  if (avatar && !avatar.includes('ui-avatars.com')) {
    return avatar;
  }
  return getLocalAvatar(identifier);
}
