const category = (id, label, names) => ({
  id,
  label,
  types: names.split("、").map((label2, i) => ({ id: `${id}-${i}`, label: label2 }))
});

const modes = [
  {
    id: "render",
    label: "模型出图",
    short: "模型截图渲染成写实效果图",
    placeholder: "补充要求（可选），如：地面换浅色人字拼木地板、保留原有吊灯…"
  },
  {
    id: "mood",
    label: "改氛围",
    short: "效果图一键换时间、光影、天气与色调",
    placeholder: "补充氛围要求（可选），如：窗外透进落日橘光、暗藏灯带柔和点亮…"
  },
  {
    id: "style",
    label: "改风格",
    short: "保持空间结构与视角，重绘设计风格",
    placeholder: "补充风格要求（可选），如：墙面改浅米微水泥、增加胡桃木格栅…"
  },
  {
    id: "enhance",
    label: "质感精修",
    short: "保原设计提质降噪、去塑料感与细节精修",
    placeholder: "补充精修要求（可选），如：增强织物与石材纹理、柔化地面反光…"
  }
];

const categories = [
  { id: "auto", label: "通用（按原图）", types: [{ id: "auto-0", label: "自动按原图识别" }] },
  category("residential", "住宅室内", "客厅、餐厅、卧室、厨房、卫浴、书房、玄关、衣帽间、影音室"),
  category("dining", "餐饮空间", "咖啡店、茶饮店、烘焙店、甜品店、中餐厅、西餐厅、火锅店、烧烤店、日料店、快餐店、食堂、酒吧、餐酒吧、餐饮包间"),
  category("retail", "零售商业", "服装店、鞋包店、珠宝店、眼镜店、化妆品店、便利店、生鲜店、超市、书店、花店、数码店、家具店、家居店、汽车展厅、品牌旗舰店、快闪店"),
  category("service", "生活服务", "理发店、美容院、美甲店、SPA、健身房、瑜伽馆、普拉提馆、宠物店、洗护店、摄影工作室、洗衣店、汽车美容店"),
  category("hotel", "酒店民宿", "酒店大堂、前台、客房、套房、走廊、电梯厅、早餐厅、宴会厅、会议区、度假民宿、接待庭院"),
  category("office", "办公商务", "企业前厅、开放办公、独立办公室、会议室、培训室、洽谈区、茶水区、联合办公、路演空间、企业展厅"),
  category("mall", "商场公共区域", "商场中庭、商业走廊、扶梯区、电梯厅、服务台、休息区、公共卫生间、母婴室、美食广场、地下商业街"),
  category("culture", "文化教育", "图书馆、阅览室、博物馆、美术馆、文化馆、社区活动室、幼儿园、教室、培训机构、报告厅、学校大厅"),
  category("medical", "医疗康养", "医院大厅、挂号服务区、候诊区、诊室、口腔诊所、药店、康复空间、养老公共区、养老居室"),
  category("civic", "交通政务", "机场候机区、车站候车区、地铁站厅、交通通道、政务大厅、办事窗口、公共服务大厅"),
  category("leisure", "休闲娱乐", "电影院大厅、影厅、KTV、棋牌室、电竞空间、儿童乐园、游乐空间、桌游店"),
  category("exhibition", "展览展示", "展会展台、品牌展厅、产品展示区、艺术展陈、售楼处、沙盘区、接待洽谈区"),
  category("storefront", "店面门头", "餐饮门头、咖啡店门头、茶饮店门头、烘焙店门头、零售门头、美业门头、社区店面、商场内铺、沿街店铺、转角店铺、独栋商业入口"),
  category("architecture", "建筑外观", "住宅建筑、别墅、商业建筑、办公楼、酒店、公共建筑、厂房、建筑群"),
  category("landscape", "景观园林", "私家庭院、住宅景观、公园、广场、街道景观、滨水景观、屋顶花园、露台、商业外摆"),
  category("planning", "规划鸟瞰", "住宅小区、城市街区、产业园、校园、文旅园区、整体总图"),
  category("product", "家具与产品", "沙发、桌椅、柜体、灯具、卫浴产品、展示道具、产品组合"),
  category("custom", "自定义场景", "自定义场景")
];

const indoor = ["residential", "dining", "retail", "service", "hotel", "office", "mall", "culture", "medical", "civic", "leisure", "exhibition"];
const opts = (entries) => entries.map(([id, label, text]) => ({ id, label, text }));
const control = (id, label, section, entries, categoryIds) => ({
  id,
  label,
  section,
  ...(categoryIds ? { categories: categoryIds } : {}),
  options: opts([...entries, ["custom", "自定义", ""]]),
  defaultValue: entries[0][0]
});

const controls = [
  control("camera", "镜头构图", "保持要求", [
    ["strict", "严格保持", "保持原始镜头视角、透视与构图"],
    ["basic", "基本保持", "基本保持原始镜头和构图"],
    ["slight", "允许轻微调整", "允许轻微调整构图，但保持主体视角"]
  ]),
  control("structure", "结构保持", "保持要求", [
    ["strict", "严格保持", "保持原有设计结构、主要构件及其位置和比例"],
    ["basic", "基本保持", "基本保持原有空间和主体结构"],
    ["free", "允许探索", "允许在原方案基础上探索细节"]
  ]),
  control("furniture", "家具与陈设", "保持要求", [
    ["keep", "全部保持", "保持原有家具、陈设的造型和位置"],
    ["main", "保持主要家具", "保持主要家具的位置与形状"],
    ["add", "允许少量补充", "保持主要家具布局，允许少量补充软装"]
  ], indoor),
  control("materialsKeep", "原有材质", "保持要求", [
    ["keep", "保持类别与颜色", "保持原有材质类别和颜色"],
    ["quality", "保持类别优化质感", "保持原有材质类别和主色，优化质感"],
    ["replace", "允许指定替换", "允许根据目标风格或指定对象替换表面材质与配色"]
  ]),
  control("style", "设计风格", "风格", [
    ["modern", "现代简约", "现代简约风格，线条利落克制，空间明快整洁"],
    ["minimal", "极简主义", "极简主义风格，强调留白、纯净块面与隐形收口细节"],
    ["wabi", "侘寂微水泥", "侘寂自然风格，使用微水泥、做旧木石与朴素质朴肌理"],
    ["cream", "温柔奶油风", "温柔奶油风格，采用低饱和米白奶咖色系、柔弧造型与温润织物"],
    ["wood", "自然原木", "自然原木风格，以温润天然木材与棉麻质感为主导"],
    ["japandi", "日式原木 Japandi", "日式原木与北欧极简融合的 Japandi 风格，浅木色、微水泥与禅意留白"],
    ["luxury", "意式轻奢", "意式轻奢风格，融合天然大理石、精致拉丝金属与高级皮质布艺"],
    ["dark-luxury", "暗调高定奢华", "暗调高定奢华风格，采用深色木饰面、深灰石材与克制重点光影"],
    ["chinese", "新中式", "新中式风格，结合东方木构比例、雅致山水留白与温润器物"],
    ["song", "宋氏美学", "宋氏极简美学风格，低饱和雅致配色、细腻木格栅与清雅禅意"],
    ["french", "法式复古", "法式轻复古风格，融入精致石膏线脚、人字拼木地板与柔和复古配色"],
    ["nordic", "北欧清新", "北欧清新风格，明亮浅色调、自然白橡木与轻盈舒适的日常感"],
    ["bauhaus", "中古包豪斯", "中古包豪斯风格，焦糖胡桃木、经典几何金属家具与克制复古撞色"],
    ["industrial", "工业洛夫特", "工业洛夫特风格，清水混凝土、黑色钢构与做旧红砖或复古皮革质感"],
    ["resort", "现代南洋度假", "现代南洋度假风格，天然藤编、深色热带实木、石材与松弛绿意氛围"],
    ["cyber-commercial", "未来科技商业", "未来科技商业风格，流线型金属玻璃材质、干净冷白灯带与现代先锋展陈感"]
  ]),
  control("time", "时间", "光照与环境", [
    ["morning", "清晨", "清晨光线"],
    ["day", "上午", "上午自然光"],
    ["noon", "正午", "正午光线"],
    ["afternoon", "午后", "午后光线"],
    ["sunset", "黄昏", "黄昏光线"],
    ["blue", "蓝调时刻", "蓝调时刻"],
    ["night", "夜晚", "夜晚环境"],
    ["dawn", "黎明", "黎明光线"]
  ]),
  control("weather", "天气", "光照与环境", [
    ["sunny", "晴天", "晴天"],
    ["cloudy", "多云", "多云天气"],
    ["overcast", "阴天", "阴天"],
    ["mist", "薄雾", "轻微薄雾"],
    ["rain", "雨天", "雨天"],
    ["afterrain", "雨后", "雨后环境"],
    ["snow", "雪天", "雪天"]
  ]),
  control("daylight", "自然光", "光照与环境", [
    ["diffuse", "柔和漫射", "柔和自然漫射光"],
    ["side", "侧向日光", "侧向自然日光"],
    ["angled", "斜射阳光", "柔和斜射阳光"],
    ["backlit", "逆光", "自然逆光"],
    ["skylight", "天窗光", "自然天窗光"]
  ]),
  control("lighting", "人工照明", "光照与环境", [
    ["keep", "保持原样", "保持原有人工照明"],
    ["off", "关闭", "关闭人工照明"],
    ["warm", "暖光", "使用温暖的人工照明"],
    ["neutral", "中性光", "使用自然中性的人工照明"],
    ["accent", "重点照明", "使用适度重点照明"],
    ["indirect", "间接照明", "使用柔和间接照明"],
    ["no-main", "无主灯氛围光", "采用线性隐藏灯带、防眩射灯与局部洗墙构成柔和无主灯层次照明"]
  ]),
  control("shadow", "阴影", "光照与环境", [
    ["soft", "柔和", "阴影柔和自然"],
    ["natural", "自然清晰", "阴影自然清晰"],
    ["layered", "层次增强", "适度增强阴影层次"],
    ["reduce", "降低生硬阴影", "减少生硬阴影"]
  ]),
  control("materialQuality", "材质质感", "材质表现", [
    ["real", "自然真实", "材质质感自然真实"],
    ["matte", "细腻哑光", "材质呈细腻哑光质感"],
    ["rough", "粗粝自然", "材质呈自然粗粝质感"],
    ["plastic", "减少塑料感", "减少材质的塑料感与 CG 生硬感"],
    ["luxury-tactile", "高级精致肌理", "石材、木纹、织物与金属表面质感细腻丰富，高光过渡克制高级"]
  ]),
  control("materialTarget", "指定对象材质", "材质表现", [
    ["wall-paint", "墙面：暖白涂料", "墙面使用暖白色哑光涂料"],
    ["floor-wood", "地面：浅色木材", "地面使用浅色木材"],
    ["wall-stone", "墙面：石材", "墙面使用自然石材"],
    ["counter-stone", "台面：石材", "台面使用自然石材"],
    ["sofa-fabric", "沙发：织物", "沙发使用自然织物"],
    ["facade-metal", "立面：金属", "立面使用金属材质"],
    ["facade-stone", "立面：石材", "立面使用自然石材"],
    ["paving-stone", "景观铺装：石材", "景观铺装使用自然石材"],
    ["product-wood", "产品主体：木材", "产品主体使用自然木材"],
    ["product-metal", "产品主体：金属", "产品主体使用金属材质"]
  ]),
  control("color", "画面色调", "色彩与氛围", [
    ["neutral", "通透中性", "整体色调通透中性"],
    ["keep", "保持原样", "保持原有色调"],
    ["warm", "温暖柔和", "整体色调温暖柔和"],
    ["cool", "冷调清透", "整体色调冷静清透"],
    ["muted", "低饱和高级灰", "采用低饱和克制色调"],
    ["film-warm", "电影暖胶片", "呈现温暖克制的电影胶片色调，高光柔和微暖，暗部沉稳自然"],
    ["creamy", "温润奶油浅调", "整体呈温润柔和的奶油米白浅色调，明度轻盈温和"],
    ["high-key", "明亮通透高调", "整体画面明亮干净，高调通透，消除灰暗沉闷感"],
    ["moody-dark", "深邃高级暗调", "整体呈现深邃沉稳的暗调氛围，明暗反差精致有层次"]
  ]),
  control("exposure", "对比与曝光", "色彩与氛围", [
    ["keep", "保持", "保持原有曝光与对比"],
    ["soft", "柔和对比", "使用柔和对比"],
    ["contrast", "适度增强", "适度增强画面对比"],
    ["shadows", "提亮暗部", "适度提亮暗部层次"],
    ["highlights", "压低高光", "适度控制高光溢出"]
  ]),
  control("background", "窗外与背景", "光照与环境", [
    ["keep", "保持原样", "保持原有窗外环境与背景"],
    ["city", "城市", "背景为自然城市环境"],
    ["garden", "庭院", "背景为庭院"],
    ["forest", "森林", "背景为森林"],
    ["mountain", "山景", "背景为山景"],
    ["sea", "海景", "背景为海景"],
    ["plain", "纯色背景", "使用简洁纯色背景"]
  ]),
  control("season", "季节", "光照与环境", [
    ["spring", "春季", "春季环境"],
    ["summer", "夏季", "夏季环境"],
    ["autumn", "秋季", "秋季环境"],
    ["winter", "冬季", "冬季环境"]
  ]),
  control("people", "人物", "画面点缀", [
    ["none", "不添加", "不添加人物"],
    ["keep", "保持原有", "保持原有人物"],
    ["few", "少量远景", "允许添加少量远景人物"],
    ["blur", "虚化人物", "允许添加少量虚化人物"]
  ]),
  control("plants", "植物", "画面点缀", [
    ["keep", "保持原有", "保持原有植物及其位置"],
    ["none", "不添加", "不添加植物"],
    ["few", "少量绿植", "允许少量绿植点缀"],
    ["garden", "庭院植物", "适度表现庭院植物"]
  ]),
  control("decoration", "软装与点缀", "画面点缀", [
    ["keep", "保持原有", "保持原有软装与陈设"],
    ["none", "不添加", "不添加软装"],
    ["few", "少量补充", "允许少量生活化软装点缀"]
  ]),
  control("photography", "摄影表现", "表现质量", [
    ["natural", "自然写实", "自然写实的摄影表现"],
    ["interior", "室内摄影", "室内建筑摄影表现"],
    ["architecture", "建筑摄影", "建筑摄影表现"],
    ["product", "产品摄影", "产品摄影表现"]
  ]),
  control("detail", "细节优化", "表现质量", [
    ["natural", "自然增强", "适度提升细节，避免过度锐化"],
    ["denoise", "降噪", "减少噪点与锯齿"],
    ["reflection", "改善反射", "优化反射，避免夸张镜面效果"],
    ["texture", "材质细节", "适度提升材质纹理细节"]
  ]),
  control("restriction", "避免内容", "限制要求", [
    ["nochange", "不增物体", "不新增或删除设计物体"],
    ["layout", "不改布局", "不改变原有布局"],
    ["text", "不加文字水印", "不添加文字或水印"],
    ["distortion", "避免变形", "避免物体变形及透视错误"]
  ]),
  control("diningMood", "用餐氛围", "场景细节", [
    ["warm", "温暖舒适", "营造温暖舒适的用餐氛围"],
    ["bright", "明亮清新", "营造明亮清新的用餐氛围"],
    ["quiet", "安静雅致", "营造安静雅致的用餐氛围"]
  ], ["dining"]),
  control("display", "商品与展品陈列", "场景细节", [
    ["keep", "保持原有", "保持原有陈列、货架和展品位置"],
    ["accent", "重点展示", "保持陈列布局，适度突出展示重点"]
  ], ["retail", "exhibition"]),
  control("brand", "品牌标识", "场景细节", [
    ["keep", "保持原有", "保持原有品牌色、标识、招牌位置及比例"],
    ["accent", "突出品牌色", "保持原有标识并适度突出品牌色"]
  ], ["storefront", "retail", "dining", "office", "exhibition"]),
  control("signLight", "招牌照明", "场景细节", [
    ["keep", "保持原样", "保持原有招牌照明"],
    ["off", "不发光", "招牌不发光"],
    ["back", "背发光", "招牌采用柔和背发光"],
    ["front", "正面发光", "招牌采用正面发光"],
    ["box", "灯箱", "招牌使用灯箱照明"],
    ["spot", "外打光", "使用外打光照亮招牌"]
  ], ["storefront"]),
  control("window", "门窗与橱窗", "场景细节", [
    ["keep", "保持原有", "保持原有入口、门窗和橱窗分格"],
    ["clear", "玻璃通透", "保持门窗分格，适度提升玻璃通透感"]
  ], ["storefront"]),
  control("publicSpace", "公共空间", "场景细节", [
    ["clear", "通道清晰", "保持公共通道清晰，保留原有导视和座椅"],
    ["bright", "明亮通透", "保持原有设施与通道，增强明亮通透感"]
  ], ["mall", "culture", "civic", "medical"]),
  control("medicalMood", "医疗氛围", "场景细节", [
    ["gentle", "温和洁净", "保持医疗设备位置，营造温和洁净的空间"],
    ["soft", "柔和舒适", "柔和照明，减少冰冷感，保留原有设施"]
  ], ["medical"]),
  control("landscape", "景观植被", "场景细节", [
    ["keep", "保持种植", "保持主要植物位置及种植区域，增强自然层次"],
    ["lush", "层次丰富", "在原有种植区域内提升乔灌地被层次"],
    ["season", "季相表现", "保持种植区域，增强植物季相表现"]
  ], ["landscape"]),
  control("paving", "铺装与水景", "场景细节", [
    ["keep", "保持原样", "保持道路走向、铺装分区和水体边界"],
    ["wet", "雨后湿润", "保持铺装及水体边界，呈现自然轻微湿润质感"]
  ], ["landscape"]),
  control("facade", "立面与玻璃", "场景细节", [
    ["keep", "保持立面", "保持建筑体量、层数、立面分格与门窗位置"],
    ["glass", "自然玻璃", "保持立面分格，优化玻璃的自然反射"]
  ], ["architecture", "storefront"]),
  control("plan", "总图关系", "场景细节", [
    ["keep", "保持总图", "保持鸟瞰视角、建筑分布、道路网络和用地边界"],
    ["depth", "大气透视", "保持总图关系，增加自然大气透视"]
  ], ["planning"]),
  control("productShape", "产品形态", "场景细节", [
    ["keep", "保持产品", "保持产品轮廓、比例、构件及细节"],
    ["contact", "接触阴影", "保持产品形态，增强自然接触阴影"]
  ], ["product"]),
  control("workLight", "工作照明", "场景细节", [
    ["neutral", "中性均匀", "保持办公家具布局，使用均匀中性的工作照明"],
    ["daylight", "自然采光", "保持办公布局并增强自然采光"]
  ], ["office"]),
  control("serviceMood", "服务空间氛围", "场景细节", [
    ["soft", "柔和舒缓", "保留现有设备与布局，营造柔和舒缓的氛围"],
    ["bright", "明亮洁净", "保留现有设备与布局，营造明亮洁净的氛围"]
  ], ["service", "hotel"])
];

const controlExclusions = {
  product: ["weather", "season", "plants", "decoration", "facade", "furniture"],
  landscape: ["furniture", "decoration", "diningMood", "window"],
  planning: ["furniture", "decoration", "materialTarget"],
  architecture: ["furniture", "decoration"],
  storefront: ["furniture", "decoration"]
};

const targetOptions = {
  auto: ["wall-paint", "floor-wood", "wall-stone", "counter-stone", "sofa-fabric", "facade-metal", "facade-stone", "paving-stone"],
  product: ["product-wood", "product-metal"],
  landscape: ["paving-stone"],
  architecture: ["facade-metal", "facade-stone"],
  storefront: ["facade-metal", "facade-stone"]
};

const getControls = (categoryId) => controls
  .filter((item) => (!item.categories || item.categories.includes(categoryId)) && !(controlExclusions[categoryId] || []).includes(item.id))
  .map((item) => {
    if (item.id !== "materialTarget") return item;
    const allowed = targetOptions[categoryId] || ["wall-paint", "floor-wood", "wall-stone", "counter-stone", "sofa-fabric"];
    const options = item.options.filter((o) => o.id === "custom" || allowed.includes(o.id));
    return { ...item, options, defaultValue: options[0].id };
  });

const specialty = {
  dining: "diningMood",
  retail: "display",
  service: "serviceMood",
  hotel: "serviceMood",
  office: "workLight",
  mall: "publicSpace",
  culture: "publicSpace",
  medical: "medicalMood",
  civic: "publicSpace",
  exhibition: "display",
  storefront: "window",
  architecture: "facade",
  landscape: "landscape",
  planning: "plan",
  product: "productShape"
};

// Preset tuple: [id, label, values, summary, swatch]
const renderPresets = [
  ["natural", "自然日光写实", { time: "day", daylight: "diffuse", materialQuality: "real", color: "neutral" }, "柔和漫射 · 通透真实", "#7dd3fc"],
  ["warm", "午后暖光写实", { time: "afternoon", daylight: "side", lighting: "warm", materialQuality: "real", color: "warm" }, "侧向日光 · 温润自然", "#fbbf24"],
  ["overcast", "阴天柔光高级灰", { weather: "overcast", daylight: "diffuse", shadow: "soft", color: "neutral" }, "柔影克制 · 干净高级", "#94a3b8"],
  ["sunset", "黄昏亮灯氛围", { time: "sunset", lighting: "warm", color: "warm", shadow: "soft" }, "暮色金光 · 室内亮灯", "#f97316"],
  ["night", "蓝调时刻夜景", { time: "blue", lighting: "accent", color: "cool" }, "蓝调天空 · 重点暖灯", "#3b82f6"],
  ["afterrain", "雨后微湿写实", { weather: "afterrain", daylight: "diffuse", detail: "reflection", color: "neutral" }, "雨后清新 · 细腻反射", "#38bdf8"],
  ["morning-fresh", "清晨通透阳光", { time: "morning", daylight: "angled", color: "high-key", materialQuality: "real" }, "清晨斜光 · 明亮通透", "#fde047"],
  ["no-main-light", "无主灯氛围精渲", { lighting: "no-main", shadow: "layered", materialQuality: "matte", color: "warm" }, "隐藏灯带 · 层次照明", "#eab308"],
  ["clay-to-real", "白模去塑料精渲", { daylight: "diffuse", materialQuality: "plastic", detail: "texture", photography: "natural" }, "去 CG 感 · 纹理写实", "#cbd5e1"],
  ["cinema-soft", "低饱和电影质感", { daylight: "side", color: "film-warm", exposure: "soft", shadow: "layered" }, "胶片暖调 · 柔光层次", "#c084fc"],
  ["dramatic-light", "斜阳雕塑光影", { time: "afternoon", daylight: "angled", shadow: "layered", exposure: "contrast" }, "斜射阳光 · 立体明暗", "#f59e0b"],
  ["cozy-night", "温馨居家夜景", { time: "night", lighting: "indirect", shadow: "soft", color: "warm" }, "夜间柔灯 · 温暖放松", "#fb923c"],
  ["luxury-photo", "商业级实拍写实", { lighting: "accent", materialQuality: "luxury-tactile", photography: "interior", detail: "natural" }, "摄影构图 · 精致触感", "#60a5fa"],
  ["sunny-clear", "晴空明亮写实", { weather: "sunny", time: "day", shadow: "natural", photography: "architecture" }, "晴朗明快 · 清晰立体", "#38bdf8"],
  ["soft-modern", "柔和暖白现代光", { daylight: "diffuse", lighting: "indirect", color: "creamy", shadow: "soft" }, "温柔奶白 · 柔和干净", "#fef3c7"]
];

const moodPresets = [
  ["mood-sunset-glow", "日景转黄昏亮灯", { time: "sunset", lighting: "warm", color: "warm", shadow: "soft" }, "暖金落日 · 温暖亮灯", "#f97316"],
  ["mood-blue-hour", "日景转蓝调夜景", { time: "blue", lighting: "accent", color: "cool", shadow: "layered" }, "蓝调暮色 · 重点灯效", "#2563eb"],
  ["mood-morning-sun", "清晨通透晨光", { time: "morning", daylight: "angled", color: "high-key", shadow: "soft" }, "清晨斜阳 · 清新明亮", "#fde047"],
  ["mood-afternoon-warm", "午后慵懒斜阳", { time: "afternoon", daylight: "side", color: "warm", shadow: "layered" }, "午后阳光 · 温暖光斑", "#fbbf24"],
  ["mood-overcast-soft", "阴天高级柔光", { weather: "overcast", daylight: "diffuse", color: "muted", shadow: "soft" }, "阴天漫射 · 低饱和灰", "#94a3b8"],
  ["mood-cozy-night", "深夜静谧暖灯", { time: "night", lighting: "indirect", color: "warm", exposure: "shadows" }, "夜晚暗藏灯 · 舒缓温馨", "#d97706"],
  ["mood-afterrain", "雨后湿润清新", { weather: "afterrain", daylight: "diffuse", detail: "reflection", color: "cool" }, "雨后清透 · 湿润反光", "#0ea5e9"],
  ["mood-misty", "诗意薄雾微光", { weather: "mist", time: "dawn", color: "muted", exposure: "soft" }, "晨雾朦胧 · 柔和对比", "#cbd5e1"],
  ["mood-autumn-gold", "秋日金黄暖阳", { season: "autumn", time: "afternoon", daylight: "angled", color: "warm" }, "秋季暖阳 · 琥珀金调", "#ea580c"],
  ["mood-winter-snow", "冬日清冽雪景", { season: "winter", weather: "snow", color: "cool", exposure: "soft" }, "冬雪清光 · 冷静通透", "#7dd3fc"],
  ["mood-cinema-warm", "电影感暖调胶片", { color: "film-warm", shadow: "layered", exposure: "soft", lighting: "warm" }, "温暖胶片 · 层次电影感", "#c2410c"],
  ["mood-cool-minimal", "高级冷调清透", { color: "cool", daylight: "diffuse", exposure: "highlights", shadow: "natural" }, "冷灰清透 · 极简克制", "#38bdf8"],
  ["mood-creamy-soft", "温润奶油柔光", { color: "creamy", shadow: "reduce", exposure: "soft", daylight: "diffuse" }, "奶白浅调 · 柔和去硬影", "#f5d0a9"],
  ["mood-bright-commercial", "通透明亮商业光", { color: "high-key", lighting: "neutral", exposure: "shadows", shadow: "reduce" }, "中性高亮 · 暗部通透", "#e2e8f0"],
  ["mood-dramatic-dark", "暗调高反差氛围", { color: "moody-dark", lighting: "no-main", shadow: "layered", exposure: "contrast" }, "深邃暗调 · 重点光影", "#64748b"]
];

const stylePresets = [
  ["style-modern", "现代简约", { style: "modern", materialQuality: "real", color: "neutral", lighting: "neutral" }, "利落明快 · 经典白灰", "#cbd5e1"],
  ["style-minimal", "极简留白", { style: "minimal", materialQuality: "matte", color: "muted", shadow: "soft" }, "纯净块面 · 低饱和极简", "#e2e8f0"],
  ["style-wabi", "侘寂微水泥", { style: "wabi", materialQuality: "rough", color: "muted", daylight: "diffuse" }, "微水泥原石 · 质朴侘寂", "#a8a29e"],
  ["style-cream", "温柔奶油风", { style: "cream", materialQuality: "matte", color: "creamy", shadow: "soft" }, "奶咖浅调 · 柔弧温润", "#fde68a"],
  ["style-wood", "自然原木风", { style: "wood", materialQuality: "real", color: "warm", daylight: "side" }, "天然原木 · 阳光棉麻", "#d97706"],
  ["style-japandi", "日式原木 Japandi", { style: "japandi", materialQuality: "matte", color: "warm", daylight: "diffuse" }, "禅意浅木 · 静谧松弛", "#c29b61"],
  ["style-luxury", "意式轻奢", { style: "luxury", materialQuality: "luxury-tactile", lighting: "accent", color: "neutral" }, "大理石金属 · 精致轻奢", "#eab308"],
  ["style-dark-luxury", "暗调高定奢华", { style: "dark-luxury", materialQuality: "luxury-tactile", lighting: "no-main", color: "moody-dark" }, "深木石材 · 酒店高定", "#475569"],
  ["style-chinese", "新中式雅致", { style: "chinese", materialQuality: "real", color: "warm", lighting: "indirect" }, "东方木韵 · 雅致温润", "#92400e"],
  ["style-song", "宋氏美学", { style: "song", materialQuality: "matte", color: "muted", lighting: "indirect" }, "清雅留白 · 宋代禅韵", "#94a3b8"],
  ["style-french", "法式轻复古", { style: "french", materialQuality: "matte", color: "creamy", daylight: "side" }, "石膏线脚 · 柔光优雅", "#f0abfc"],
  ["style-nordic", "北欧清新", { style: "nordic", materialQuality: "real", color: "high-key", daylight: "diffuse" }, "明亮浅木 · 轻盈日常", "#bae6fd"],
  ["style-bauhaus", "中古包豪斯", { style: "bauhaus", materialQuality: "real", color: "film-warm", lighting: "warm" }, "胡桃木几何 · 复古腔调", "#b45309"],
  ["style-industrial", "工业洛夫特", { style: "industrial", materialQuality: "rough", color: "cool", shadow: "layered" }, "清水混凝土 · 黑钢复古", "#64748b"],
  ["style-resort", "现代南洋度假", { style: "resort", materialQuality: "real", color: "warm", daylight: "angled" }, "藤编实木 · 热带松弛", "#34d399"],
  ["style-cyber", "未来科技商业", { style: "cyber-commercial", materialQuality: "luxury-tactile", lighting: "no-main", color: "cool" }, "金属玻璃 · 先锋冷光", "#38bdf8"]
];

const enhancePresets = [
  ["conservative", "保守综合提质", { materialsKeep: "quality", detail: "natural", decoration: "keep" }, "全能稳妥 · 不改原设计", "#60a5fa"],
  ["material", "去除塑料/CG感", { materialsKeep: "quality", materialQuality: "plastic", detail: "texture" }, "材质真实 · 强化纹理", "#34d399"],
  ["light", "自然光影优化", { materialsKeep: "keep", daylight: "diffuse", shadow: "soft" }, "柔化生硬光 · 自然阴影", "#fbbf24"],
  ["neutral", "通透中性校色", { materialsKeep: "keep", color: "neutral", exposure: "soft" }, "去灰蒙偏色 · 干净通透", "#93c5fd"],
  ["shadow", "暗部层次提亮", { materialsKeep: "keep", exposure: "shadows", detail: "natural" }, "还原暗部 · 立体通透", "#a78bfa"],
  ["reflection", "高光反射精修", { materialsKeep: "keep", exposure: "highlights", detail: "reflection" }, "压制过曝 · 真实镜面", "#38bdf8"],
  ["enhance-photo", "商业摄影实拍感", { materialsKeep: "quality", photography: "natural", materialQuality: "real", detail: "natural" }, "相机实拍 · 自然光学", "#818cf8"],
  ["enhance-clean", "降噪与锐度平衡", { materialsKeep: "keep", detail: "denoise", exposure: "keep" }, "去噪去锯齿 · 细腻干净", "#2dd4bf"],
  ["enhance-warm", "轻微暖润提气色", { materialsKeep: "keep", color: "warm", shadow: "soft", detail: "natural" }, "柔和提暖 · 保留原构图", "#fb923c"],
  ["enhance-soft-film", "克制低饱和精修", { materialsKeep: "quality", color: "muted", exposure: "soft", materialQuality: "matte" }, "高级哑光 · 柔和耐看", "#cbd5e1"]
];

const tailored = {
  residential: [
    ["home", "温暖居家写实", { lighting: "warm", color: "warm", materialQuality: "real" }, "温馨家装 · 柔和暖光", "#fb923c"],
    ["minimal-home", "清透居住空间", { daylight: "diffuse", color: "neutral", shadow: "soft" }, "通透自然 · 干净居住", "#93c5fd"]
  ],
  dining: [
    ["cafe", "餐饮温暖自然日光", { daylight: "side", diningMood: "warm", color: "warm" }, "自然侧光 · 舒适就餐", "#f59e0b"],
    ["restaurant-night", "餐饮夜间氛围", { time: "night", lighting: "warm", diningMood: "warm" }, "夜晚暖灯 · 情绪拉满", "#ea580c"]
  ],
  retail: [
    ["retail-clear", "明亮零售陈列", { lighting: "neutral", display: "keep", color: "neutral" }, "均匀显色 · 清晰货架", "#60a5fa"],
    ["retail-accent", "精品重点展示", { lighting: "accent", display: "accent", color: "neutral" }, "射灯聚焦 · 突出单品", "#eab308"]
  ],
  service: [
    ["service-gentle", "柔和舒缓服务空间", { serviceMood: "soft", lighting: "indirect", color: "warm" }, "舒缓灯带 · 放松氛围", "#f5d0a9"],
    ["service-clean", "明亮洁净服务空间", { serviceMood: "bright", lighting: "neutral", color: "neutral" }, "干净专业 · 明亮整洁", "#93c5fd"]
  ],
  hotel: [
    ["hotel-welcome", "暖调迎宾大堂", { serviceMood: "soft", lighting: "warm", materialQuality: "real" }, "温暖迎宾 · 酒店质感", "#d97706"],
    ["hotel-day", "酒店通透日景", { daylight: "diffuse", serviceMood: "bright", color: "neutral" }, "自然通透 · 大气舒朗", "#7dd3fc"]
  ],
  office: [
    ["office-day", "自然明亮办公", { workLight: "daylight", color: "neutral", daylight: "diffuse" }, "自然采光 · 清爽高效", "#7dd3fc"],
    ["office-neutral", "中性专业办公", { workLight: "neutral", lighting: "neutral", color: "neutral" }, "均匀中性 · 商务专业", "#94a3b8"]
  ],
  mall: [
    ["mall-day", "通透商业中庭", { publicSpace: "bright", daylight: "skylight", color: "neutral" }, "天窗采光 · 宏大通透", "#7dd3fc"],
    ["mall-evening", "商场夜间照明", { publicSpace: "clear", time: "night", lighting: "accent" }, "夜间商业 · 重点照明", "#f59e0b"]
  ],
  culture: [
    ["reading", "温暖阅读空间", { publicSpace: "clear", lighting: "warm", color: "warm" }, "温暖柔和 · 静谧阅读", "#fbbf24"],
    ["culture-day", "清晰文化空间", { publicSpace: "bright", daylight: "diffuse", color: "neutral" }, "自然漫射 · 展陈清晰", "#cbd5e1"]
  ],
  medical: [
    ["medical-clean", "明亮洁净医疗", { medicalMood: "gentle", lighting: "neutral", color: "neutral" }, "温和洁净 · 安心明亮", "#38bdf8"],
    ["medical-gentle", "温和舒适医疗", { medicalMood: "soft", shadow: "soft", color: "warm" }, "柔和暖白 · 缓解冰冷", "#f5d0a9"]
  ],
  civic: [
    ["civic-clear", "清晰公共服务", { publicSpace: "clear", lighting: "neutral", color: "neutral" }, "导视清晰 · 秩序明亮", "#94a3b8"],
    ["civic-bright", "明亮通透大厅", { publicSpace: "bright", daylight: "diffuse", color: "neutral" }, "自然大空间 · 干净通透", "#7dd3fc"]
  ],
  leisure: [
    ["leisure-warm", "暖调娱乐氛围", { lighting: "warm", color: "warm", shadow: "soft" }, "暖光氛围 · 轻松社交", "#f97316"],
    ["leisure-bright", "明亮活力空间", { lighting: "neutral", color: "neutral", exposure: "contrast" }, "通透明快 · 活力清晰", "#38bdf8"]
  ],
  exhibition: [
    ["exhibit-neutral", "中性展陈写实", { display: "keep", lighting: "neutral", color: "neutral" }, "准确显色 · 干净展陈", "#cbd5e1"],
    ["exhibit-accent", "展品重点照明", { display: "accent", lighting: "accent", color: "neutral" }, "聚光重点 · 展品突出", "#eab308"]
  ],
  storefront: [
    ["shop-day", "晴天商业摄影", { time: "day", weather: "sunny", brand: "keep", window: "keep" }, "晴朗日光 · 招牌清晰", "#7dd3fc"],
    ["shop-night", "门头夜间亮灯", { time: "blue", signLight: "back", brand: "keep", window: "keep" }, "蓝调暮色 · 招牌背发光", "#3b82f6"],
    ["shop-rain", "雨后街景门头", { weather: "afterrain", detail: "reflection", brand: "keep", window: "keep" }, "雨后地面微反光 · 氛围感", "#0ea5e9"]
  ],
  architecture: [
    ["facade-day", "晴天建筑立面", { weather: "sunny", time: "day", facade: "keep" }, "晴空日光 · 清晰立面", "#60a5fa"],
    ["facade-night", "建筑蓝调夜景", { time: "blue", lighting: "accent", facade: "keep" }, "蓝调天空 · 室内透光", "#2563eb"]
  ],
  landscape: [
    ["garden-spring", "春日庭院写实", { season: "spring", landscape: "season", daylight: "diffuse" }, "春日绿意 · 柔和日光", "#4ade80"],
    ["garden-rain", "雨后湿润景观", { weather: "afterrain", paving: "wet", landscape: "keep" }, "雨后铺装微湿 · 植物鲜活", "#38bdf8"]
  ],
  planning: [
    ["plan-day", "晴天鸟瞰总图", { weather: "sunny", time: "day", plan: "keep" }, "清晰鸟瞰 · 晴朗通透", "#60a5fa"],
    ["plan-atmosphere", "柔光规划总览", { daylight: "diffuse", plan: "depth", color: "neutral" }, "大气透视 · 层次分明", "#93c5fd"]
  ],
  product: [
    ["product-white", "白底产品摄影", { background: "plain", photography: "product", productShape: "contact" }, "纯色背景 · 接触阴影", "#e2e8f0"],
    ["product-soft", "柔光棚拍写实", { daylight: "diffuse", photography: "product", productShape: "keep" }, "均匀柔光 · 真实质感", "#cbd5e1"]
  ],
  custom: [
    ["custom-soft", "通用柔光写实", { daylight: "diffuse", color: "neutral" }, "柔和自然 · 通用保真", "#93c5fd"]
  ]
};

const typePresets = {
  dining: {
    "茶饮店": [["tea-fresh", "茶饮 · 明亮清新", { lighting: "neutral", color: "neutral", diningMood: "bright", brand: "keep" }, "清新明亮 · 保留品牌", "#4ade80"]],
    "烘焙店": [["bakery-warm", "烘焙 · 温暖陈列", { lighting: "warm", color: "warm", diningMood: "warm" }, "麦香暖光 · 诱人陈列", "#fbbf24"]],
    "火锅店": [["hotpot", "火锅 · 热闹暖调", { lighting: "warm", color: "warm", diningMood: "warm", exposure: "contrast" }, "热烈暖光 · 烟火氛围", "#ef4444"]],
    "日料店": [["japanese", "日料 · 安静柔光", { lighting: "indirect", diningMood: "quiet", color: "neutral" }, "克制柔光 · 禅意雅致", "#c29b61"]],
    "酒吧": [["bar", "酒吧 · 夜间氛围", { time: "night", lighting: "accent", color: "warm", diningMood: "quiet" }, "暗调夜灯 · 氛围微醺", "#a855f7"]],
    "咖啡店": [["coffee", "咖啡店 · 自然生活感", { daylight: "side", diningMood: "warm", color: "warm" }, "午后侧光 · 咖啡暖调", "#d97706"]]
  },
  retail: {
    "珠宝店": [["jewelry", "珠宝 · 重点照明", { lighting: "accent", display: "accent", materialQuality: "real", color: "neutral" }, "高光聚焦 · 精致璀璨", "#facc15"]],
    "超市": [["supermarket", "超市 · 均匀明亮", { lighting: "neutral", display: "keep", exposure: "shadows", color: "neutral" }, "明亮通透 · 货架清晰", "#60a5fa"]],
    "服装店": [["clothing", "服装 · 中性显色", { lighting: "neutral", display: "accent", color: "neutral" }, "高显色 · 突出服装质感", "#cbd5e1"]],
    "便利店": [["convenience", "便利店 · 清晰陈列", { lighting: "neutral", display: "keep", color: "neutral" }, "清晰整洁 · 日常通透", "#38bdf8"]]
  },
  service: {
    "美容院": [["beauty", "美容 · 柔和洁净", { serviceMood: "soft", lighting: "indirect", shadow: "soft", color: "warm" }, "温润柔光 · 舒适放松", "#f5d0fe"]],
    "健身房": [["fitness", "健身 · 明亮活力", { serviceMood: "bright", lighting: "neutral", exposure: "contrast" }, "立体明快 · 动感通透", "#38bdf8"]],
    "瑜伽馆": [["yoga", "瑜伽 · 舒缓自然", { serviceMood: "soft", daylight: "diffuse", color: "warm" }, "漫射柔光 · 宁静自然", "#a7f3d0"]]
  },
  culture: {
    "图书馆": [["library", "图书馆 · 温暖阅读", { publicSpace: "clear", lighting: "warm", color: "warm" }, "温暖静谧 · 柔和照明", "#fbbf24"]],
    "博物馆": [["museum", "博物馆 · 展陈重点光", { publicSpace: "clear", lighting: "accent", color: "neutral" }, "聚光展品 · 庄重克制", "#94a3b8"]]
  },
  medical: {
    "口腔诊所": [["dental", "口腔诊所 · 明亮洁净", { medicalMood: "gentle", lighting: "neutral", color: "neutral" }, "洁净安心 · 均匀亮堂", "#38bdf8"]],
    "候诊区": [["waiting", "候诊区 · 温和舒适", { medicalMood: "soft", lighting: "indirect", color: "warm" }, "柔和舒适 · 减轻焦虑", "#f5d0a9"]],
    "医院大厅": [["hospital", "医院大厅 · 清晰明亮", { publicSpace: "bright", medicalMood: "gentle", lighting: "neutral" }, "宽敞明亮 · 导视清晰", "#7dd3fc"]]
  },
  storefront: {
    "咖啡店门头": [["coffee-shop", "咖啡门头 · 暖光迎宾", { time: "sunset", signLight: "back", brand: "keep", window: "clear" }, "黄昏暖灯 · 橱窗通透", "#d97706"]],
    "茶饮店门头": [["tea-shop", "茶饮门头 · 明亮品牌", { time: "day", brand: "accent", window: "clear", color: "neutral" }, "晴朗清爽 · 品牌突出", "#4ade80"]],
    "烘焙店门头": [["bakery-shop", "烘焙门头 · 温暖街景", { time: "sunset", lighting: "warm", brand: "keep", window: "clear" }, "暖调街景 · 橱窗透暖", "#fbbf24"]]
  }
};

const typeEnhance = {
  dining: {
    "咖啡店": ["咖啡店 · 柔光提质", { daylight: "diffuse", shadow: "soft" }],
    "烘焙店": ["烘焙店 · 暖光细节", { lighting: "warm", detail: "texture" }],
    "火锅店": ["火锅店 · 暖光层次", { lighting: "warm", exposure: "shadows" }],
    "日料店": ["日料店 · 柔和质感", { shadow: "soft", materialQuality: "matte" }],
    "酒吧": ["酒吧 · 灯光层次", { lighting: "accent", detail: "reflection" }],
    "茶饮店": ["茶饮店 · 明亮提质", { lighting: "neutral", exposure: "shadows" }]
  },
  retail: {
    "珠宝店": ["珠宝店 · 反射细节", { detail: "reflection", exposure: "highlights" }],
    "超市": ["超市 · 陈列清晰", { lighting: "neutral", detail: "natural" }],
    "服装店": ["服装店 · 中性显色", { lighting: "neutral", color: "neutral" }]
  },
  service: {
    "美容院": ["美容院 · 柔光提质", { shadow: "soft", materialQuality: "real" }],
    "健身房": ["健身房 · 明亮提质", { lighting: "neutral", detail: "natural" }],
    "瑜伽馆": ["瑜伽馆 · 柔和日光", { daylight: "diffuse", shadow: "soft" }]
  },
  culture: {
    "图书馆": ["图书馆 · 阅读光影", { shadow: "soft", exposure: "shadows" }],
    "博物馆": ["博物馆 · 展陈细节", { detail: "natural", exposure: "highlights" }]
  },
  medical: {
    "口腔诊所": ["口腔诊所 · 洁净提质", { lighting: "neutral", detail: "denoise" }],
    "候诊区": ["候诊区 · 柔和提质", { shadow: "soft", exposure: "shadows" }],
    "医院大厅": ["医院大厅 · 清晰提质", { lighting: "neutral", detail: "natural" }]
  },
  storefront: {
    "咖啡店门头": ["咖啡店门头 · 照明提质", { detail: "reflection", shadow: "soft" }],
    "茶饮店门头": ["茶饮店门头 · 清晰提质", { detail: "natural", exposure: "highlights" }],
    "烘焙店门头": ["烘焙店门头 · 暖光细节", { detail: "texture", shadow: "soft" }]
  }
};

function getPresets(mode, categoryId, typeId) {
  const categoryIdSafe = categories.some((c) => c.id === categoryId) ? categoryId : "auto";
  const availableControls = getControls(categoryIdSafe);
  const available = new Set(availableControls.map((c) => c.id));
  const type = categories.find((c) => c.id === categoryIdSafe).types.find((t) => t.id === typeId);
  const specific = type ? (typePresets[categoryIdSafe]?.[type.label] || []).map((p) => [...p, true]) : [];
  const enhancement = type && typeEnhance[categoryIdSafe]?.[type.label];
  const categoryTailored = (tailored[categoryIdSafe] || []).map((p) => [...p, true]);

  let source;
  if (mode === "enhance") {
    source = [
      ...(enhancement ? [[`enhance-${typeId}`, enhancement[0], { materialsKeep: "quality", ...enhancement[1] }, "业态专属 · 保真精修", "#60a5fa", true]] : []),
      ...enhancePresets.map((p) => [...p, false])
    ];
  } else if (mode === "mood") {
    source = moodPresets.map((p) => [...p, false]);
  } else if (mode === "style") {
    source = stylePresets.map((p) => [...p, false]);
  } else {
    source = [
      ...specific,
      ...renderPresets.map((p) => [...p, false]),
      ...categoryTailored
    ];
  }

  const keepKeys = ["furniture", "plants", "brand", "display", "window", "facade", "landscape", "plan", "productShape"];
  const seenValues = new Set();
  const out = [];

  for (const entry of source) {
    const [id, label, values, summary = "", swatch = "#60a5fa", recommended = false] = entry;
    // Drop presets whose core mood/weather/season keys aren't supported in this category (e.g. product has no weather/season).
    if (("weather" in values && !available.has("weather")) || ("season" in values && !available.has("season"))) continue;

    const applicable = Object.fromEntries(
      Object.entries(values).filter(([key, value]) => availableControls.find((c) => c.id === key)?.options.some((o) => o.id === value))
    );
    const selected = { camera: "strict", structure: "strict", ...applicable };

    if (mode === "enhance") {
      selected.restriction = "nochange";
      for (const key of keepKeys) {
        if (available.has(key) && availableControls.find((c) => c.id === key).options.some((o) => o.id === "keep")) selected[key] = "keep";
      }
    } else if (mode === "mood") {
      if (!selected.materialsKeep) selected.materialsKeep = "keep";
      selected.restriction = "nochange";
      for (const key of keepKeys) {
        if (available.has(key) && availableControls.find((c) => c.id === key).options.some((o) => o.id === "keep")) selected[key] = "keep";
      }
      if (categoryIdSafe === "landscape" && id === "mood-afterrain") selected.paving = "wet";
    } else if (mode === "style") {
      selected.materialsKeep = "replace";
      selected.restriction = "layout";
    } else {
      const special = specialty[categoryIdSafe];
      if (special && !selected[special]) selected[special] = controls.find((c) => c.id === special).defaultValue;
      if (categoryIdSafe === "landscape" && id === "afterrain") selected.paving = "wet";
    }

    const sig = JSON.stringify(selected);
    if (seenValues.has(sig)) continue;
    seenValues.add(sig);
    out.push({ id, label, summary, swatch, recommended: Boolean(recommended), values: selected });
  }
  return out;
}

export {
  modes,
  categories,
  controls,
  getControls,
  getPresets
};
