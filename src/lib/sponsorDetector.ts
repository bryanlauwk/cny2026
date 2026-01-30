// 品牌关键词映射
const BRAND_KEYWORDS: Record<string, string> = {
  // 咖啡/饮料
  "zus": "ZUS Coffee",
  "zus coffee": "ZUS Coffee",
  "亚发": "亚发白咖啡",
  "ah huat": "亚发白咖啡",
  "old town": "Old Town",
  "益昌": "益昌老街",
  
  // 食品
  "loong kee": "Loong Kee",
  "龙记": "Loong Kee",
  "mamee": "Mamee",
  "maggi": "Maggi",
  "gardenia": "Gardenia",
  
  // 零售
  "watson": "Watsons",
  "watsons": "Watsons",
  "guardian": "Guardian",
  "aeon": "AEON",
  "mr diy": "MR DIY",
  
  // 银行/金融
  "maybank": "Maybank",
  "public bank": "Public Bank",
  "cimb": "CIMB",
  "rhb": "RHB",
  
  // 电信
  "maxis": "Maxis",
  "celcom": "Celcom",
  "digi": "Digi",
  "unifi": "Unifi",
  
  // 电商
  "shopee": "Shopee",
  
  // 餐饮
  "pizza hut": "Pizza Hut",
  "pizzahut": "Pizza Hut",
  
  // 护肤/美容
  "aiken": "Aiken",
  
  // 本地艺人/品牌
  "金爷爷": "金爷爷",
  "金爺爺": "金爷爷",
  "jin ye ye": "金爷爷",
  
  // 媒体/娱乐
  "astro": "Astro",
  
  // 咖啡/饮料（补充）
  "nescafe": "Nescafe",
  "雀巢咖啡": "Nescafe",
  
  // 物流/服务
  "lalamove": "Lalamove",
  "啦啦快送": "Lalamove",
  
  // 其他
  "petronas": "Petronas",
  "yeo's": "Yeo's",
  "f&n": "F&N",
  "dutch lady": "Dutch Lady",
};

// 已知视频的精确品牌映射（videoId -> brands）
const KNOWN_SPONSORS: Record<string, string[]> = {
  // 示例：可根据实际情况添加
  // "dQw4w9WgXcQ": ["ZUS Coffee", "Maybank"],
};

export function detectSponsors(
  videoId: string, 
  title: string, 
  channelTitle: string
): string[] {
  // 先检查精确映射
  if (KNOWN_SPONSORS[videoId]) {
    return KNOWN_SPONSORS[videoId];
  }
  
  // 自动检测
  const searchText = `${title} ${channelTitle}`.toLowerCase();
  const detected = new Set<string>();
  
  for (const [keyword, brand] of Object.entries(BRAND_KEYWORDS)) {
    if (searchText.includes(keyword.toLowerCase())) {
      detected.add(brand);
    }
  }
  
  return Array.from(detected);
}
