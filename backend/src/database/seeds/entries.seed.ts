import { DataSource } from 'typeorm';
import { Entry, ReviewStatus, HeritageStatus, ProtectionLevel, TimeType } from '../entities/entry.entity';
import { Region } from '../entities/region.entity';
import { SolarTerm } from '../entities/solar-term.entity';
import { Category } from '../entities/category.entity';
import { User } from '../entities/user.entity';

// 全国性民俗数据（节气相关）
const nationalFolklore = [
  { title: '春节', aliases: '过年,新年,大年', summary: '中国最重要的传统节日', timeType: TimeType.LUNAR_DATE, categoryName: '岁时节庆', subCategoryName: '春节习俗', lunarDate: '正月初一', duration: '约15天', frequency: '每年一次', description: '春节是中国最隆重的传统节日，起源于殷商时期。春节期间有贴春联、放鞭炮、吃年夜饭、拜年、发红包等习俗。', culturalMeaning: '春节象征着辞旧迎新、团圆和睦、祈福纳祥。', historicalOrigin: '春节的历史可追溯到殷商时期，汉武帝时期确定以农历正月初一为岁首。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL, participantScale: '全国14亿人' },
  { title: '元宵节', aliases: '上元节,灯节', summary: '农历正月十五，赏花灯、吃元宵', timeType: TimeType.LUNAR_DATE, categoryName: '岁时节庆', subCategoryName: '元宵习俗', lunarDate: '正月十五', duration: '1-3天', frequency: '每年一次', description: '元宵节是春节之后的第一个重要节日，主要习俗有赏花灯、吃元宵、猜灯谜、舞龙舞狮等。', culturalMeaning: '元宵节象征着团圆美满，花灯代表光明和希望。', historicalOrigin: '元宵节起源于汉代，相传汉文帝为庆祝周勃于正月十五勘平诸吕之乱。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL, participantScale: '全国性参与' },
  { title: '清明节', aliases: '踏青节,祭祖节', summary: '二十四节气之一，传统祭祖节日', timeType: TimeType.SOLAR_TERM, solarTermName: '清明', categoryName: '岁时节庆', subCategoryName: '清明习俗', duration: '1-3天', frequency: '每年一次', description: '清明节是中华民族最重要的祭祖节日，主要习俗有扫墓祭祖、踏青郊游、插柳戴柳、放风筝等。', culturalMeaning: '清明节体现了中华民族慎终追远、敬祖尽孝的传统美德。', historicalOrigin: '清明节源于周代，距今已有2500多年历史。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL, participantScale: '全国性参与' },
  { title: '端午节', aliases: '端阳节,龙舟节', summary: '农历五月初五，纪念屈原', timeType: TimeType.LUNAR_DATE, categoryName: '岁时节庆', subCategoryName: '端午习俗', lunarDate: '五月初五', duration: '1-3天', frequency: '每年一次', description: '端午节是中国四大传统节日之一，主要习俗有赛龙舟、吃粽子、挂艾草菖蒲、饮雄黄酒、佩香囊等。', culturalMeaning: '端午节承载着爱国情怀和对屈原的纪念，也蕴含着驱邪避疫的美好愿望。', historicalOrigin: '端午节起源于中国古代，最初是夏季驱除瘟疫的节日。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL, participantScale: '全国性参与' },
  { title: '中秋节', aliases: '月夕,团圆节', summary: '农历八月十五，赏月、吃月饼', timeType: TimeType.LUNAR_DATE, categoryName: '岁时节庆', subCategoryName: '中秋习俗', lunarDate: '八月十五', duration: '1-3天', frequency: '每年一次', description: '中秋节是中国四大传统节日之一，主要习俗有赏月、吃月饼、饮桂花酒、猜灯谜、玩花灯等。', culturalMeaning: '中秋节象征着团圆和丰收，圆月代表团圆美满。', historicalOrigin: '中秋节起源于上古时代的秋夕祭月，唐代成为官方节日。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL, participantScale: '全国性参与' },
  { title: '重阳节', aliases: '登高节,老人节', summary: '农历九月初九，登高、赏菊', timeType: TimeType.LUNAR_DATE, categoryName: '岁时节庆', subCategoryName: '重阳习俗', lunarDate: '九月初九', duration: '1天', frequency: '每年一次', description: '重阳节是中国传统节日，主要习俗有登高望远、赏菊饮酒、插茱萸、吃重阳糕等。', culturalMeaning: '重阳节寓意长寿安康，现代也被定为敬老节。', historicalOrigin: '重阳节起源于战国时期，唐代被定为正式节日。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL, participantScale: '全国性参与' },
];

// 农历日期民俗（非节气相关）
const lunarDateFolklore = [
  { title: '龙抬头', aliases: '二月二,春龙节,青龙节', summary: '农历二月初二，理发、吃龙食', timeType: TimeType.LUNAR_DATE, categoryName: '岁时节庆', subCategoryName: '春节习俗', lunarDate: '二月初二', duration: '1天', frequency: '每年一次', description: '龙抬头是中国传统节日，民间有"二月二，龙抬头"的说法。这一天人们会理发（剃龙头）、吃龙食（如龙须面、龙鳞饼、猪头肉等），祈求新的一年顺利吉祥。', culturalMeaning: '龙抬头象征着春回大地、万物复苏，龙是中华民族的图腾，这一天理发寓意鸿运当头。', historicalOrigin: '龙抬头节起源于上古时期，与农耕文化密切相关，是祈求风调雨顺的重要节日。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL, participantScale: '全国性参与' },
  { title: '腊八节', aliases: '腊八,腊日', summary: '农历腊月初八，喝腊八粥', timeType: TimeType.LUNAR_DATE, categoryName: '岁时节庆', subCategoryName: '春节习俗', lunarDate: '腊月初八', duration: '1天', frequency: '每年一次', description: '腊八节是中国传统节日，主要习俗是喝腊八粥。腊八粥由多种谷物、豆类、干果熬制而成，寓意丰收吉祥。民间有"过了腊八就是年"的说法。', culturalMeaning: '腊八节是年节的序幕，腊八粥象征着五谷丰登、吉祥如意。', historicalOrigin: '腊八节起源于先秦时期的腊祭，后与佛教释迦牟尼成道日融合。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL, participantScale: '全国性参与' },
  { title: '七夕节', aliases: '乞巧节,女儿节,七姐诞', summary: '农历七月初七，中国情人节', timeType: TimeType.LUNAR_DATE, categoryName: '岁时节庆', subCategoryName: '中秋习俗', lunarDate: '七月初七', duration: '1天', frequency: '每年一次', description: '七夕节是中国传统节日，源于牛郎织女的传说。古时女子会在这一天乞巧，祈求心灵手巧。现代七夕被称为"中国情人节"，情侣们会互赠礼物、共度浪漫时光。', culturalMeaning: '七夕节象征着忠贞不渝的爱情，也体现了古代女子对美好生活的向往。', historicalOrigin: '七夕节起源于汉代，与牛郎织女的神话传说密切相关。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL, participantScale: '全国性参与' },
  { title: '中元节', aliases: '七月半,鬼节,盂兰盆节', summary: '农历七月十五，祭祀祖先', timeType: TimeType.LUNAR_DATE, categoryName: '祭祀仪式', subCategoryName: '祖先祭祀', lunarDate: '七月十五', duration: '1-3天', frequency: '每年一次', description: '中元节是中国传统祭祀节日，民间称为"鬼节"。这一天人们会祭祀祖先、放河灯、焚纸钱，超度亡魂。', culturalMeaning: '中元节体现了中华民族慎终追远、孝亲敬祖的传统美德。', historicalOrigin: '中元节起源于道教，后与佛教盂兰盆节融合，成为民间重要的祭祀节日。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.PROVINCIAL, participantScale: '全国性参与' },
  { title: '寒衣节', aliases: '十月朝,祭祖节,冥阴节', summary: '农历十月初一，送寒衣祭祖', timeType: TimeType.LUNAR_DATE, categoryName: '祭祀仪式', subCategoryName: '祖先祭祀', lunarDate: '十月初一', duration: '1天', frequency: '每年一次', description: '寒衣节是中国传统祭祀节日，人们会在这一天为亡故的亲人焚烧纸制的寒衣，以示关怀。', culturalMeaning: '寒衣节体现了中华民族对祖先的追思和孝道精神。', historicalOrigin: '寒衣节起源于周代，是中国三大鬼节之一。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.PROVINCIAL, participantScale: '北方地区为主' },
  { title: '下元节', aliases: '下元日,水官节', summary: '农历十月十五，祭祀水官', timeType: TimeType.LUNAR_DATE, categoryName: '祭祀仪式', subCategoryName: '天神祭祀', lunarDate: '十月十五', duration: '1天', frequency: '每年一次', description: '下元节是道教节日，传说这一天是水官大帝解厄之日。民间会祭祀祖先、祈求消灾解厄。', culturalMeaning: '下元节体现了道教文化对民间信仰的影响。', historicalOrigin: '下元节起源于道教三官信仰，与上元节、中元节并称"三元节"。', heritageStatus: HeritageStatus.ENDANGERED, protectionLevel: ProtectionLevel.NONE, participantScale: '部分地区' },
  { title: '小年', aliases: '祭灶节,灶王节', summary: '农历腊月二十三/二十四，祭灶神', timeType: TimeType.LUNAR_DATE, categoryName: '祭祀仪式', subCategoryName: '神灵崇拜', lunarDate: '腊月二十三', duration: '1天', frequency: '每年一次', description: '小年是春节的序幕，主要习俗是祭灶神。人们会在灶台前供奉糖瓜、糕点，祈求灶王爷"上天言好事，下界保平安"。', culturalMeaning: '小年标志着年节的开始，祭灶习俗体现了民间对灶神的崇拜。', historicalOrigin: '祭灶习俗起源于先秦时期，是中国最古老的民间信仰之一。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL, participantScale: '全国性参与' },
  { title: '除夕', aliases: '大年夜,年三十,岁除', summary: '农历腊月三十，守岁、年夜饭', timeType: TimeType.LUNAR_DATE, categoryName: '岁时节庆', subCategoryName: '春节习俗', lunarDate: '腊月三十', duration: '1天', frequency: '每年一次', description: '除夕是农历年的最后一天，是中国最重要的传统节日之一。主要习俗有吃年夜饭、守岁、贴春联、放鞭炮、看春晚等。', culturalMeaning: '除夕象征着辞旧迎新、阖家团圆，是中华民族最重要的团聚时刻。', historicalOrigin: '除夕习俗起源于先秦时期，"除"意为去除，"夕"指夜晚，寓意除去旧岁迎接新年。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL, participantScale: '全国14亿人' },
  { title: '天穿节', aliases: '补天节,天穿日', summary: '农历正月二十，纪念女娲补天', timeType: TimeType.LUNAR_DATE, categoryName: '岁时节庆', subCategoryName: '春节习俗', lunarDate: '正月二十', duration: '1天', frequency: '每年一次', description: '天穿节是纪念女娲补天的传统节日，民间有煎饼"补天穿"的习俗，将煎饼抛到屋顶象征补天。', culturalMeaning: '天穿节体现了中华民族对女娲的崇拜和对神话传说的传承。', historicalOrigin: '天穿节起源于女娲补天的神话传说，在客家地区尤为盛行。', heritageStatus: HeritageStatus.ENDANGERED, protectionLevel: ProtectionLevel.PROVINCIAL, participantScale: '客家地区为主' },
  { title: '花朝节', aliases: '花神节,百花生日', summary: '农历二月十五，祭祀花神', timeType: TimeType.LUNAR_DATE, categoryName: '岁时节庆', subCategoryName: '清明习俗', lunarDate: '二月十五', duration: '1天', frequency: '每年一次', description: '花朝节是纪念百花生日的传统节日，人们会在这一天赏花、祭祀花神、踏青游春。', culturalMeaning: '花朝节体现了中华民族对自然之美的热爱和对花卉的崇拜。', historicalOrigin: '花朝节起源于唐代，是古代重要的春季节日。', heritageStatus: HeritageStatus.ENDANGERED, protectionLevel: ProtectionLevel.NONE, participantScale: '部分地区' },
  { title: '上巳节', aliases: '三月三,春浴日', summary: '农历三月初三，踏青、祓禊', timeType: TimeType.LUNAR_DATE, categoryName: '岁时节庆', subCategoryName: '清明习俗', lunarDate: '三月初三', duration: '1天', frequency: '每年一次', description: '上巳节是中国传统节日，古时人们会在这一天到水边祓禊（洗涤身体以祈福消灾）、踏青、曲水流觞。', culturalMeaning: '上巳节体现了古人对春天的热爱和对健康的祈求。', historicalOrigin: '上巳节起源于周代，王羲之《兰亭集序》即记载了上巳节曲水流觞的盛况。', heritageStatus: HeritageStatus.ENDANGERED, protectionLevel: ProtectionLevel.PROVINCIAL, participantScale: '部分地区' },
];

// 各省微观民俗数据
const provincialFolklore: Array<{provinceName: string; entries: any[]}> = [
  { provinceName: '北京市', entries: [
    { title: '北京庙会', aliases: '春节庙会', summary: '北京春节期间最具特色的民俗活动', solarTermName: '立春', categoryName: '岁时节庆', subCategoryName: '春节习俗', description: '北京庙会是春节期间最热闹的民俗活动，地坛庙会、龙潭庙会等各具特色。', culturalMeaning: '庙会承载着老北京的年味儿。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.CITY },
    { title: '京剧', aliases: '国粹', summary: '中国国粹戏曲艺术', categoryName: '民间艺术', subCategoryName: '民间戏曲', description: '京剧是中国五大戏曲剧种之一，被誉为国粹，以唱、念、做、打为表演手段。', culturalMeaning: '京剧是中华传统文化的瑰宝。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '老北京叫卖', aliases: '吆喝', summary: '老北京街头商贩的叫卖声', categoryName: '生产习俗', subCategoryName: '商贸习俗', description: '老北京叫卖是旧时北京街头商贩招揽顾客的吆喝声。', culturalMeaning: '叫卖声是老北京市井文化的声音记忆。', heritageStatus: HeritageStatus.ENDANGERED, protectionLevel: ProtectionLevel.CITY },
  ]},
  { provinceName: '天津市', entries: [
    { title: '天津泥人张', aliases: '泥人张彩塑', summary: '天津著名的民间彩塑艺术', categoryName: '民间艺术', subCategoryName: '民间工艺', description: '泥人张是天津著名的民间艺术，创始于清代道光年间。', culturalMeaning: '泥人张是中国民间艺术的杰出代表。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '杨柳青年画', aliases: '杨柳青木版年画', summary: '中国四大年画之一', solarTermName: '立春', categoryName: '民间艺术', subCategoryName: '民间工艺', description: '杨柳青年画始于明代，以木版套印与手工彩绘相结合。', culturalMeaning: '年画寄托着人们对美好生活的向往。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '天津相声', aliases: '说相声', summary: '天津是相声的发祥地之一', categoryName: '民间艺术', subCategoryName: '民间戏曲', description: '天津相声以其独特的"哏儿"著称，语言幽默诙谐。', culturalMeaning: '相声是天津市民文化的重要组成部分。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.PROVINCIAL },
  ]},
  { provinceName: '河北省', entries: [
    { title: '吴桥杂技', aliases: '杂技之乡', summary: '中国杂技艺术的发源地', cityName: '沧州市', categoryName: '民间艺术', subCategoryName: '民间游艺', description: '吴桥被誉为"杂技之乡"，杂技艺术源远流长。', culturalMeaning: '吴桥杂技是中国杂技艺术的摇篮。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '井陉拉花', aliases: '拉花舞', summary: '河北省传统民间舞蹈', cityName: '石家庄市', categoryName: '民间艺术', subCategoryName: '民间舞蹈', description: '井陉拉花是河北省井陉县的传统民间舞蹈。', culturalMeaning: '拉花舞蹈表达了人们对美好生活的追求。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '常山战鼓', aliases: '正定战鼓', summary: '河北省传统打击乐', cityName: '石家庄市', categoryName: '民间艺术', subCategoryName: '民间音乐', description: '常山战鼓起源于战国时期，鼓声雄浑激昂。', culturalMeaning: '战鼓声中蕴含着燕赵儿女的豪迈气概。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
  ]},
  { provinceName: '山西省', entries: [
    { title: '平遥中国年', aliases: '平遥古城过大年', summary: '平遥古城春节民俗活动', solarTermName: '立春', cityName: '晋中市', categoryName: '岁时节庆', subCategoryName: '春节习俗', description: '平遥古城春节期间举办"平遥中国年"活动，完整保留了明清时期的过年习俗。', culturalMeaning: '平遥古城是中国保存最完整的古城之一。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '山西面食', aliases: '面食之乡', summary: '山西独特的面食制作技艺', categoryName: '饮食习俗', subCategoryName: '地方特色饮食', description: '山西面食种类繁多，有刀削面、拉面、剔尖、猫耳朵等数百种。', culturalMeaning: '面食文化体现了山西人民的勤劳智慧。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.PROVINCIAL },
    { title: '晋剧', aliases: '山西梆子', summary: '山西省主要地方戏曲', categoryName: '民间艺术', subCategoryName: '民间戏曲', description: '晋剧是山西省的主要地方戏曲，唱腔高亢激昂。', culturalMeaning: '晋剧是山西文化的重要载体。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
  ]},
  { provinceName: '内蒙古自治区', entries: [
    { title: '那达慕大会', aliases: '那达慕', summary: '蒙古族最盛大的传统节日', solarTermName: '大暑', categoryName: '岁时节庆', subCategoryName: '春节习俗', description: '那达慕是蒙古族最盛大的传统节日，主要活动有摔跤、赛马、射箭"男儿三艺"。', culturalMeaning: '那达慕是蒙古族文化的集中展示。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '蒙古族长调', aliases: '乌日汀道', summary: '蒙古族独特的歌唱艺术', categoryName: '民间艺术', subCategoryName: '民间音乐', description: '蒙古族长调是一种独特的歌唱形式，旋律悠长舒缓。', culturalMeaning: '长调是草原文化的声音符号。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '蒙古族婚礼', aliases: '草原婚礼', summary: '蒙古族传统婚嫁习俗', categoryName: '人生礼仪', subCategoryName: '婚嫁礼', description: '蒙古族婚礼隆重热烈，新郎要骑马迎亲，新娘要唱离别歌。', culturalMeaning: '婚礼习俗体现了蒙古族对婚姻的重视。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.PROVINCIAL },
  ]},
  { provinceName: '辽宁省', entries: [
    { title: '沈阳故宫祭祀', aliases: '清宫祭祀', summary: '清代皇家祭祀仪式', cityName: '沈阳市', categoryName: '祭祀仪式', subCategoryName: '祖先祭祀', description: '沈阳故宫是清朝入关前的皇宫，保留了满族皇家祭祀的传统仪式。', culturalMeaning: '清宫祭祀是满族文化的重要组成部分。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '辽宁二人转', aliases: '蹦蹦', summary: '东北地区代表性曲艺形式', categoryName: '民间艺术', subCategoryName: '民间戏曲', description: '二人转是东北地区最具代表性的民间艺术形式，由一男一女表演。', culturalMeaning: '二人转是东北人民乐观豁达性格的艺术体现。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '满族剪纸', aliases: '满族窗花', summary: '满族传统剪纸艺术', categoryName: '民间艺术', subCategoryName: '民间工艺', description: '满族剪纸以其独特的风格著称，图案多为萨满神像、动植物等。', culturalMeaning: '满族剪纸是满族文化的重要载体。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.PROVINCIAL },
  ]},
  { provinceName: '吉林省', entries: [
    { title: '朝鲜族农乐舞', aliases: '农乐舞', summary: '朝鲜族传统舞蹈', cityName: '延边朝鲜族自治州', categoryName: '民间艺术', subCategoryName: '民间舞蹈', description: '农乐舞是朝鲜族最具代表性的民间舞蹈，以象帽舞最为著名。', culturalMeaning: '农乐舞表达了朝鲜族人民对丰收的喜悦。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '查干湖冬捕', aliases: '冬季捕鱼', summary: '吉林省传统渔猎习俗', solarTermName: '大雪', categoryName: '生产习俗', subCategoryName: '渔业习俗', description: '查干湖冬捕是吉林省松原市的传统渔猎活动，每年冬季在冰封的湖面上凿冰捕鱼。', culturalMeaning: '冬捕习俗传承了古老的渔猎文化。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '朝鲜族泡菜', aliases: '辣白菜', summary: '朝鲜族传统发酵食品', categoryName: '饮食习俗', subCategoryName: '地方特色饮食', description: '朝鲜族泡菜是朝鲜族最具代表性的传统食品，以白菜、萝卜等蔬菜腌制而成。', culturalMeaning: '泡菜文化体现了朝鲜族人民的饮食智慧。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.PROVINCIAL },
  ]},
  { provinceName: '黑龙江省', entries: [
    { title: '哈尔滨冰雪节', aliases: '冰雪大世界', summary: '世界著名的冰雪艺术节', solarTermName: '小寒', cityName: '哈尔滨市', categoryName: '岁时节庆', subCategoryName: '冬至习俗', description: '哈尔滨冰雪节是世界四大冰雪节之一，以冰雕、雪雕艺术著称。', culturalMeaning: '冰雪节展示了北方人民化严寒为艺术的智慧。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.PROVINCIAL },
    { title: '赫哲族鱼皮技艺', aliases: '鱼皮衣', summary: '赫哲族独特的手工艺', categoryName: '民间艺术', subCategoryName: '民间工艺', description: '赫哲族是中国唯一以渔猎为生的民族，其鱼皮制作技艺独特。', culturalMeaning: '鱼皮技艺是赫哲族适应自然环境的智慧结晶。', heritageStatus: HeritageStatus.ENDANGERED, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '东北大秧歌', aliases: '扭秧歌', summary: '东北地区传统民间舞蹈', solarTermName: '立春', categoryName: '民间艺术', subCategoryName: '民间舞蹈', description: '东北大秧歌是东北地区最具代表性的民间舞蹈，春节期间尤为盛行。', culturalMeaning: '秧歌舞蹈表达了东北人民热情豪放的性格。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.PROVINCIAL },
  ]},
  { provinceName: '上海市', entries: [
    { title: '豫园灯会', aliases: '上海灯会', summary: '上海最具特色的元宵节活动', solarTermName: '雨水', categoryName: '岁时节庆', subCategoryName: '元宵习俗', description: '豫园灯会是上海最具特色的元宵节活动，始于清代。', culturalMeaning: '豫园灯会是上海传统文化的重要载体。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.CITY },
    { title: '沪剧', aliases: '申曲', summary: '上海地方戏曲', categoryName: '民间艺术', subCategoryName: '民间戏曲', description: '沪剧是上海的地方戏曲，以上海话演唱，曲调优美婉转。', culturalMeaning: '沪剧是上海城市文化的重要组成部分。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '上海本帮菜', aliases: '本帮菜', summary: '上海传统饮食文化', categoryName: '饮食习俗', subCategoryName: '地方特色饮食', description: '上海本帮菜是上海地区的传统菜系，以浓油赤酱、咸淡适中著称。', culturalMeaning: '本帮菜体现了上海人精致细腻的生活态度。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.CITY },
  ]},
  { provinceName: '江苏省', entries: [
    { title: '苏州评弹', aliases: '评弹', summary: '苏州传统曲艺形式', cityName: '苏州市', categoryName: '民间艺术', subCategoryName: '民间戏曲', description: '苏州评弹是苏州地区的传统曲艺形式，以吴语演唱，被誉为"中国最美的声音"。', culturalMeaning: '评弹是江南文化的声音符号。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '昆曲', aliases: '昆剧', summary: '中国最古老的戏曲剧种之一', cityName: '苏州市', categoryName: '民间艺术', subCategoryName: '民间戏曲', description: '昆曲起源于苏州昆山，是中国最古老的戏曲剧种之一，被誉为"百戏之祖"。', culturalMeaning: '昆曲是中国戏曲艺术的瑰宝。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '秦淮灯会', aliases: '南京灯会', summary: '南京传统元宵灯会', solarTermName: '雨水', cityName: '南京市', categoryName: '岁时节庆', subCategoryName: '元宵习俗', description: '秦淮灯会是南京最具特色的元宵节活动，始于六朝。', culturalMeaning: '秦淮灯会是金陵文化的重要载体。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
  ]},
  { provinceName: '浙江省', entries: [
    { title: '西湖龙井茶', aliases: '龙井茶', summary: '杭州传统茶文化', cityName: '杭州市', categoryName: '饮食习俗', subCategoryName: '地方特色饮食', description: '西湖龙井是中国十大名茶之首，杭州有悠久的茶文化传统。', culturalMeaning: '龙井茶文化体现了杭州人民精致的生活态度。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '乌镇香市', aliases: '香市', summary: '乌镇传统庙会', solarTermName: '清明', cityName: '嘉兴市', categoryName: '岁时节庆', subCategoryName: '清明习俗', description: '乌镇香市是江南水乡最具特色的传统庙会，每年清明前后举行。', culturalMeaning: '香市是江南蚕桑文化的集中体现。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.PROVINCIAL },
    { title: '越剧', aliases: '绍兴戏', summary: '浙江省主要地方戏曲', cityName: '绍兴市', categoryName: '民间艺术', subCategoryName: '民间戏曲', description: '越剧是中国第二大剧种，起源于浙江绍兴，以唱腔优美著称。', culturalMeaning: '越剧是江南文化的重要载体。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
  ]},
  { provinceName: '安徽省', entries: [
    { title: '黄梅戏', aliases: '黄梅调', summary: '安徽省主要地方戏曲', categoryName: '民间艺术', subCategoryName: '民间戏曲', description: '黄梅戏是中国五大戏曲剧种之一，起源于安徽安庆，代表剧目有《天仙配》《女驸马》等。', culturalMeaning: '黄梅戏是安徽文化的重要名片。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '徽派建筑', aliases: '徽派民居', summary: '徽州传统建筑文化', cityName: '黄山市', categoryName: '民间信仰', subCategoryName: '风水习俗', description: '徽派建筑是徽州地区独特的建筑风格，白墙黛瓦、马头墙是其典型特征。', culturalMeaning: '徽派建筑体现了徽州人民的建筑智慧。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '华佗五禽戏', aliases: '五禽戏', summary: '传统养生功法', cityName: '亳州市', categoryName: '民间信仰', subCategoryName: '禁忌习俗', description: '五禽戏是东汉名医华佗创编的养生功法，模仿虎、鹿、熊、猿、鸟五种动物的动作。', culturalMeaning: '五禽戏是中国传统养生文化的重要组成部分。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
  ]},
  { provinceName: '福建省', entries: [
    { title: '妈祖信仰', aliases: '天后信仰', summary: '福建沿海地区的海神信仰', cityName: '莆田市', categoryName: '民间信仰', subCategoryName: '神灵崇拜', description: '妈祖是中国东南沿海地区最重要的海神，起源于福建莆田。', culturalMeaning: '妈祖信仰体现了沿海人民对海洋的敬畏。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '闽南歌仔戏', aliases: '歌仔戏', summary: '闽南地区传统戏曲', cityName: '漳州市', categoryName: '民间艺术', subCategoryName: '民间戏曲', description: '歌仔戏是闽南地区最具代表性的地方戏曲，以闽南语演唱。', culturalMeaning: '歌仔戏是闽南文化的重要载体。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '福建土楼', aliases: '客家土楼', summary: '福建客家人的传统民居', cityName: '龙岩市', categoryName: '民间信仰', subCategoryName: '风水习俗', description: '福建土楼是客家人独特的民居建筑，以圆形或方形为主。', culturalMeaning: '土楼是客家文化的重要象征。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '泉州南音', aliases: '南管', summary: '中国现存最古老的乐种之一', cityName: '泉州市', categoryName: '民间艺术', subCategoryName: '民间音乐', description: '泉州南音是中国现存最古老的乐种之一，被誉为"中国音乐史上的活化石"。', culturalMeaning: '南音是闽南文化的瑰宝。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
  ]},
  { provinceName: '江西省', entries: [
    { title: '景德镇陶瓷', aliases: '瓷都文化', summary: '世界瓷都的陶瓷制作传统', cityName: '景德镇市', categoryName: '民间艺术', subCategoryName: '民间工艺', description: '景德镇是世界著名的瓷都，陶瓷制作历史悠久，青花瓷、粉彩瓷等享誉世界。', culturalMeaning: '景德镇陶瓷是中国文化的重要名片。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '赣南采茶戏', aliases: '采茶戏', summary: '江西省传统地方戏曲', cityName: '赣州市', categoryName: '民间艺术', subCategoryName: '民间戏曲', description: '赣南采茶戏是江西省最具代表性的地方戏曲，起源于茶农的劳动歌舞。', culturalMeaning: '采茶戏是赣南客家文化的重要组成部分。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '婺源晒秋', aliases: '晒秋', summary: '婺源传统农事习俗', solarTermName: '秋分', categoryName: '生产习俗', subCategoryName: '农事习俗', description: '婺源晒秋是婺源地区独特的农事习俗，秋收时节村民将农作物晾晒在屋顶。', culturalMeaning: '晒秋是农耕文化的生动体现。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.PROVINCIAL },
  ]},
  { provinceName: '山东省', entries: [
    { title: '曲阜祭孔大典', aliases: '祭孔', summary: '纪念孔子的传统祭祀仪式', cityName: '济宁市', categoryName: '祭祀仪式', subCategoryName: '祖先祭祀', description: '曲阜祭孔大典是纪念孔子的传统祭祀仪式，每年孔子诞辰日举行。', culturalMeaning: '祭孔大典是儒家文化的重要仪式。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '潍坊风筝', aliases: '潍坊纸鸢', summary: '世界风筝之都的风筝文化', cityName: '潍坊市', categoryName: '民间艺术', subCategoryName: '民间工艺', description: '潍坊是世界风筝之都，风筝制作历史悠久，每年举办国际风筝节。', culturalMeaning: '潍坊风筝是中国民间艺术的杰出代表。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '杨家埠年画', aliases: '杨家埠木版年画', summary: '中国三大年画之一', solarTermName: '立春', cityName: '潍坊市', categoryName: '民间艺术', subCategoryName: '民间工艺', description: '杨家埠木版年画是中国三大年画之一，以色彩鲜艳、线条粗犷著称。', culturalMeaning: '年画寄托着人们对美好生活的向往。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '泰山封禅', aliases: '封禅大典', summary: '古代帝王祭祀天地的仪式', cityName: '泰安市', categoryName: '祭祀仪式', subCategoryName: '天神祭祀', description: '泰山封禅是古代帝王祭祀天地的最高仪式，历代帝王登泰山封禅。', culturalMeaning: '泰山封禅体现了中华民族对天地的敬畏。', heritageStatus: HeritageStatus.ENDANGERED, protectionLevel: ProtectionLevel.NATIONAL },
  ]},
  { provinceName: '河南省', entries: [
    { title: '少林武术', aliases: '少林功夫', summary: '中国武术的重要流派', cityName: '郑州市', categoryName: '民间艺术', subCategoryName: '民间游艺', description: '少林武术起源于河南嵩山少林寺，是中国武术的重要流派。', culturalMeaning: '少林武术是中华武术文化的重要组成部分。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '洛阳牡丹花会', aliases: '牡丹节', summary: '洛阳传统花卉节庆', solarTermName: '谷雨', cityName: '洛阳市', categoryName: '岁时节庆', subCategoryName: '清明习俗', description: '洛阳牡丹花会是洛阳最盛大的节庆活动，"洛阳牡丹甲天下"闻名遐迩。', culturalMeaning: '牡丹是中国的国花，洛阳牡丹花会展示了中华民族对美的追求。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.PROVINCIAL },
    { title: '豫剧', aliases: '河南梆子', summary: '河南省主要地方戏曲', categoryName: '民间艺术', subCategoryName: '民间戏曲', description: '豫剧是中国五大戏曲剧种之一，以唱腔高亢激昂著称。', culturalMeaning: '豫剧是中原文化的重要载体。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
  ]},
  { provinceName: '湖北省', entries: [
    { title: '武汉热干面', aliases: '热干面', summary: '武汉传统早餐', categoryName: '饮食习俗', subCategoryName: '地方特色饮食', description: '热干面是武汉最具代表性的传统早餐，以芝麻酱拌面为特色。', culturalMeaning: '热干面是武汉市民文化的重要符号。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.CITY },
    { title: '秭归端午节', aliases: '屈原故里端午', summary: '屈原故里的端午习俗', solarTermName: '芒种', cityName: '宜昌市', categoryName: '岁时节庆', subCategoryName: '端午习俗', description: '秭归是屈原故里，端午节期间举办盛大的龙舟竞渡和祭祀屈原活动。', culturalMeaning: '秭归端午节是纪念屈原的重要活动。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '土家族摆手舞', aliases: '摆手舞', summary: '土家族传统舞蹈', cityName: '恩施土家族苗族自治州', categoryName: '民间艺术', subCategoryName: '民间舞蹈', description: '摆手舞是土家族最具代表性的民间舞蹈，舞者围成圆圈摆动双手。', culturalMeaning: '摆手舞是土家族文化的重要载体。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '汉剧', aliases: '楚剧', summary: '湖北省传统地方戏曲', cityName: '武汉市', categoryName: '民间艺术', subCategoryName: '民间戏曲', description: '汉剧是湖北省的传统地方戏曲，是京剧的重要源头之一。', culturalMeaning: '汉剧是楚文化的重要组成部分。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
  ]},
  { provinceName: '湖南省', entries: [
    { title: '湘西赶尸', aliases: '赶尸', summary: '湘西神秘的丧葬习俗', cityName: '湘西土家族苗族自治州', categoryName: '人生礼仪', subCategoryName: '丧葬礼', description: '湘西赶尸是湘西地区独特的丧葬习俗，充满神秘色彩。', culturalMeaning: '赶尸习俗体现了湘西人民对故土的眷恋。', heritageStatus: HeritageStatus.ENDANGERED, protectionLevel: ProtectionLevel.PROVINCIAL },
    { title: '凤凰苗银', aliases: '苗族银饰', summary: '苗族传统银饰工艺', cityName: '湘西土家族苗族自治州', categoryName: '民间艺术', subCategoryName: '民间工艺', description: '凤凰苗族银饰是苗族最具代表性的传统工艺，以精美的银饰著称。', culturalMeaning: '苗族银饰是苗族文化的重要象征。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '湖南花鼓戏', aliases: '花鼓戏', summary: '湖南省传统地方戏曲', categoryName: '民间艺术', subCategoryName: '民间戏曲', description: '湖南花鼓戏是湖南省最具代表性的地方戏曲，以活泼欢快著称。', culturalMeaning: '花鼓戏是湖湘文化的重要载体。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '长沙臭豆腐', aliases: '臭豆腐', summary: '长沙传统小吃', cityName: '长沙市', categoryName: '饮食习俗', subCategoryName: '地方特色饮食', description: '长沙臭豆腐是长沙最具代表性的传统小吃，外酥里嫩，闻着臭吃着香。', culturalMeaning: '臭豆腐是长沙市民文化的重要符号。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.CITY },
  ]},
  { provinceName: '广东省', entries: [
    { title: '广东醒狮', aliases: '南狮', summary: '广东传统舞狮艺术', categoryName: '民间艺术', subCategoryName: '民间舞蹈', description: '广东醒狮是南方舞狮的代表，以佛山醒狮最为著名。', culturalMeaning: '醒狮是岭南文化的重要象征。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '潮州工夫茶', aliases: '工夫茶', summary: '潮汕地区传统茶文化', cityName: '潮州市', categoryName: '饮食习俗', subCategoryName: '地方特色饮食', description: '潮州工夫茶是潮汕地区独特的茶文化，以精细的泡茶技艺著称。', culturalMeaning: '工夫茶是潮汕文化的重要组成部分。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '粤剧', aliases: '广东大戏', summary: '广东省主要地方戏曲', cityName: '广州市', categoryName: '民间艺术', subCategoryName: '民间戏曲', description: '粤剧是广东省最具代表性的地方戏曲，以粤语演唱。', culturalMeaning: '粤剧是岭南文化的重要载体。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '广州早茶', aliases: '饮茶', summary: '广州传统饮食文化', cityName: '广州市', categoryName: '饮食习俗', subCategoryName: '地方特色饮食', description: '广州早茶是广州最具特色的饮食文化，以"一盅两件"著称。', culturalMeaning: '早茶文化体现了广州人悠闲的生活态度。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.CITY },
    { title: '客家围龙屋', aliases: '围龙屋', summary: '客家人传统民居', cityName: '梅州市', categoryName: '民间信仰', subCategoryName: '风水习俗', description: '客家围龙屋是客家人独特的民居建筑，以半圆形围屋为特征。', culturalMeaning: '围龙屋是客家文化的重要象征。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.PROVINCIAL },
  ]},
  { provinceName: '广西壮族自治区', entries: [
    { title: '壮族三月三', aliases: '歌圩节', summary: '壮族最盛大的传统节日', solarTermName: '清明', categoryName: '岁时节庆', subCategoryName: '清明习俗', description: '壮族三月三是壮族最盛大的传统节日，以对歌、抛绣球、吃五色糯米饭等活动为主。', culturalMeaning: '三月三是壮族文化的集中展示。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '壮族铜鼓', aliases: '铜鼓文化', summary: '壮族传统乐器和文化符号', categoryName: '民间艺术', subCategoryName: '民间音乐', description: '铜鼓是壮族最重要的传统乐器和文化符号，用于祭祀、节庆等重要场合。', culturalMeaning: '铜鼓是壮族文化的重要象征。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '侗族大歌', aliases: '侗歌', summary: '侗族多声部民歌', cityName: '柳州市', categoryName: '民间艺术', subCategoryName: '民间音乐', description: '侗族大歌是侗族独特的多声部民歌，无指挥、无伴奏，被誉为"天籁之音"。', culturalMeaning: '侗族大歌是侗族文化的瑰宝。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
  ]},
  { provinceName: '海南省', entries: [
    { title: '黎族三月三', aliases: '爱情节', summary: '黎族传统节日', solarTermName: '清明', categoryName: '岁时节庆', subCategoryName: '清明习俗', description: '黎族三月三是黎族最盛大的传统节日，青年男女通过对歌、跳舞等方式表达爱情。', culturalMeaning: '三月三是黎族文化的重要载体。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.PROVINCIAL },
    { title: '黎族织锦', aliases: '黎锦', summary: '黎族传统纺织工艺', categoryName: '民间艺术', subCategoryName: '民间工艺', description: '黎族织锦是黎族最具代表性的传统工艺，以精美的图案和鲜艳的色彩著称。', culturalMeaning: '黎锦是黎族文化的重要象征。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '海南椰子文化', aliases: '椰文化', summary: '海南独特的椰子文化', categoryName: '饮食习俗', subCategoryName: '地方特色饮食', description: '椰子是海南的象征，海南形成了独特的椰子文化，包括椰子食品、椰雕工艺等。', culturalMeaning: '椰子文化是海南热带风情的重要体现。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.PROVINCIAL },
  ]},
  { provinceName: '重庆市', entries: [
    { title: '重庆火锅', aliases: '麻辣火锅', summary: '重庆最具代表性的饮食文化', categoryName: '饮食习俗', subCategoryName: '地方特色饮食', description: '重庆火锅是重庆最具代表性的饮食文化，以麻辣鲜香著称。', culturalMeaning: '火锅文化体现了重庆人热情豪爽的性格。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.CITY },
    { title: '川江号子', aliases: '船工号子', summary: '长江船工的劳动歌曲', categoryName: '民间艺术', subCategoryName: '民间音乐', description: '川江号子是长江船工在劳动中形成的歌曲，节奏有力，旋律高亢。', culturalMeaning: '川江号子是劳动人民智慧的结晶。', heritageStatus: HeritageStatus.ENDANGERED, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '酉阳摆手舞', aliases: '摆手舞', summary: '土家族传统舞蹈', categoryName: '民间艺术', subCategoryName: '民间舞蹈', description: '酉阳摆手舞是土家族最具代表性的民间舞蹈。', culturalMeaning: '摆手舞是土家族文化的重要载体。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
  ]},
  { provinceName: '四川省', entries: [
    { title: '川剧变脸', aliases: '变脸', summary: '川剧独特的表演技艺', cityName: '成都市', categoryName: '民间艺术', subCategoryName: '民间戏曲', description: '川剧变脸是川剧最具特色的表演技艺，演员在瞬间变换脸谱。', culturalMeaning: '变脸是川剧艺术的精华。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '自贡灯会', aliases: '自贡彩灯', summary: '中国最著名的灯会之一', solarTermName: '雨水', cityName: '自贡市', categoryName: '岁时节庆', subCategoryName: '元宵习俗', description: '自贡灯会是中国最著名的灯会之一，以精美的彩灯和宏大的规模著称。', culturalMeaning: '自贡灯会是中国灯文化的杰出代表。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '彝族火把节', aliases: '火把节', summary: '彝族最盛大的传统节日', solarTermName: '大暑', cityName: '凉山彝族自治州', categoryName: '岁时节庆', subCategoryName: '春节习俗', description: '火把节是彝族最盛大的传统节日，人们点燃火把，载歌载舞。', culturalMeaning: '火把节是彝族文化的集中展示。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '羌族羌绣', aliases: '羌绣', summary: '羌族传统刺绣工艺', cityName: '阿坝藏族羌族自治州', categoryName: '民间艺术', subCategoryName: '民间工艺', description: '羌绣是羌族最具代表性的传统工艺，以精美的图案和鲜艳的色彩著称。', culturalMeaning: '羌绣是羌族文化的重要象征。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '藏族锅庄舞', aliases: '锅庄', summary: '藏族传统舞蹈', cityName: '甘孜藏族自治州', categoryName: '民间艺术', subCategoryName: '民间舞蹈', description: '锅庄舞是藏族最具代表性的民间舞蹈，舞者围成圆圈载歌载舞。', culturalMeaning: '锅庄舞是藏族文化的重要载体。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
  ]},
  { provinceName: '贵州省', entries: [
    { title: '苗族姊妹节', aliases: '姊妹节', summary: '苗族传统节日', solarTermName: '谷雨', cityName: '黔东南苗族侗族自治州', categoryName: '岁时节庆', subCategoryName: '清明习俗', description: '苗族姊妹节是苗族最盛大的传统节日之一，以吃姊妹饭、跳芦笙舞、对歌等活动为主。', culturalMeaning: '姊妹节是苗族文化的集中展示。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '西江千户苗寨', aliases: '千户苗寨', summary: '世界最大的苗族聚居村寨', cityName: '黔东南苗族侗族自治州', categoryName: '民间信仰', subCategoryName: '风水习俗', description: '西江千户苗寨是世界最大的苗族聚居村寨，保存了完整的苗族传统文化。', culturalMeaning: '千户苗寨是苗族文化的活态博物馆。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '苗族蜡染', aliases: '贵州蜡染', summary: '苗族传统印染工艺', categoryName: '民间艺术', subCategoryName: '民间工艺', description: '苗族蜡染是苗族最具代表性的传统工艺，以蜡刀在布上绘制图案。', culturalMeaning: '蜡染是苗族文化的重要象征。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '侗族鼓楼', aliases: '鼓楼', summary: '侗族传统建筑', cityName: '黔东南苗族侗族自治州', categoryName: '民间信仰', subCategoryName: '风水习俗', description: '侗族鼓楼是侗族村寨的标志性建筑，是侗族人民集会、议事的场所。', culturalMeaning: '鼓楼是侗族文化的重要象征。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
  ]},
  { provinceName: '云南省', entries: [
    { title: '傣族泼水节', aliases: '泼水节', summary: '傣族最盛大的传统节日', solarTermName: '清明', cityName: '西双版纳傣族自治州', categoryName: '岁时节庆', subCategoryName: '清明习俗', description: '泼水节是傣族最盛大的传统节日，人们互相泼水祝福，载歌载舞。', culturalMeaning: '泼水节是傣族文化的集中展示。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '白族三月街', aliases: '三月街', summary: '白族传统节日', solarTermName: '清明', cityName: '大理白族自治州', categoryName: '岁时节庆', subCategoryName: '清明习俗', description: '白族三月街是白族最盛大的传统节日，以物资交流、文艺表演、赛马等活动为主。', culturalMeaning: '三月街是白族文化的集中展示。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '纳西族东巴文化', aliases: '东巴文化', summary: '纳西族独特的文化体系', cityName: '丽江市', categoryName: '民间信仰', subCategoryName: '神灵崇拜', description: '东巴文化是纳西族独特的文化体系，是世界上唯一活着的象形文字文化。', culturalMeaning: '东巴文化是人类文化的瑰宝。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '云南过桥米线', aliases: '过桥米线', summary: '云南传统美食', cityName: '昆明市', categoryName: '饮食习俗', subCategoryName: '地方特色饮食', description: '过桥米线是云南最具代表性的传统美食，以鸡汤为底，配以各种配料。', culturalMeaning: '过桥米线是云南饮食文化的代表。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.PROVINCIAL },
  ]},
  { provinceName: '西藏自治区', entries: [
    { title: '藏历新年', aliases: '洛萨', summary: '藏族最盛大的传统节日', solarTermName: '立春', cityName: '拉萨市', categoryName: '岁时节庆', subCategoryName: '春节习俗', description: '藏历新年是藏族最盛大的传统节日，有祭祀、跳神、赛马、射箭等活动。', culturalMeaning: '藏历新年是藏族文化的集中展示。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '雪顿节', aliases: '酸奶节', summary: '拉萨传统节日', solarTermName: '处暑', cityName: '拉萨市', categoryName: '岁时节庆', subCategoryName: '春节习俗', description: '雪顿节是拉萨最盛大的传统节日之一，以晒佛、藏戏表演、吃酸奶等活动为主。', culturalMeaning: '雪顿节是藏族文化的重要载体。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '藏族唐卡', aliases: '唐卡', summary: '藏族传统绘画艺术', categoryName: '民间艺术', subCategoryName: '民间工艺', description: '唐卡是藏族独特的绘画艺术，以宗教题材为主，色彩鲜艳，线条精细。', culturalMeaning: '唐卡是藏族文化的重要象征。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '藏族酥油茶', aliases: '酥油茶', summary: '藏族传统饮品', categoryName: '饮食习俗', subCategoryName: '地方特色饮食', description: '酥油茶是藏族最具代表性的传统饮品，以酥油、茶叶、盐等为原料。', culturalMeaning: '酥油茶是藏族饮食文化的代表。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.PROVINCIAL },
  ]},
  { provinceName: '陕西省', entries: [
    { title: '秦腔', aliases: '陕西梆子', summary: '陕西省主要地方戏曲', cityName: '西安市', categoryName: '民间艺术', subCategoryName: '民间戏曲', description: '秦腔是中国最古老的戏曲剧种之一，以唱腔高亢激昂著称。', culturalMeaning: '秦腔是秦文化的重要载体。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '陕北民歌', aliases: '信天游', summary: '陕北地区传统民歌', cityName: '延安市', categoryName: '民间艺术', subCategoryName: '民间音乐', description: '陕北民歌是陕北地区最具代表性的民间音乐，以信天游最为著名。', culturalMeaning: '陕北民歌是黄土高原文化的声音符号。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '西安羊肉泡馍', aliases: '羊肉泡馍', summary: '西安传统美食', cityName: '西安市', categoryName: '饮食习俗', subCategoryName: '地方特色饮食', description: '羊肉泡馍是西安最具代表性的传统美食，以羊肉汤配馍。', culturalMeaning: '羊肉泡馍是西安饮食文化的代表。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.CITY },
    { title: '陕西皮影戏', aliases: '皮影戏', summary: '陕西传统戏曲艺术', categoryName: '民间艺术', subCategoryName: '民间戏曲', description: '陕西皮影戏是中国皮影戏的重要流派，以牛皮雕刻的人物在灯光下表演。', culturalMeaning: '皮影戏是中国民间艺术的瑰宝。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
  ]},
  { provinceName: '甘肃省', entries: [
    { title: '敦煌莫高窟', aliases: '千佛洞', summary: '世界文化遗产', cityName: '敦煌市', categoryName: '民间信仰', subCategoryName: '神灵崇拜', description: '敦煌莫高窟是世界上现存规模最大、内容最丰富的佛教艺术圣地。', culturalMeaning: '莫高窟是人类文化的瑰宝。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '甘南锅庄舞', aliases: '锅庄', summary: '甘南藏族传统舞蹈', cityName: '甘南藏族自治州', categoryName: '民间艺术', subCategoryName: '民间舞蹈', description: '甘南锅庄舞是甘南藏族最具代表性的民间舞蹈。', culturalMeaning: '锅庄舞是藏族文化的重要载体。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.PROVINCIAL },
    { title: '兰州牛肉面', aliases: '兰州拉面', summary: '兰州传统美食', cityName: '兰州市', categoryName: '饮食习俗', subCategoryName: '地方特色饮食', description: '兰州牛肉面是兰州最具代表性的传统美食，以"一清二白三红四绿五黄"著称。', culturalMeaning: '兰州牛肉面是兰州饮食文化的代表。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.CITY },
    { title: '临夏花儿', aliases: '花儿', summary: '西北地区传统民歌', cityName: '临夏回族自治州', categoryName: '民间艺术', subCategoryName: '民间音乐', description: '花儿是西北地区最具代表性的民间音乐，以即兴演唱、对唱为特色。', culturalMeaning: '花儿是西北各民族共同的文化遗产。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
  ]},
  { provinceName: '青海省', entries: [
    { title: '青海湖祭海', aliases: '祭海', summary: '青海湖畔的传统祭祀活动', solarTermName: '大暑', categoryName: '祭祀仪式', subCategoryName: '天神祭祀', description: '青海湖祭海是青海湖畔各民族的传统祭祀活动，祈求风调雨顺。', culturalMeaning: '祭海活动体现了各民族对自然的敬畏。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.PROVINCIAL },
    { title: '热贡艺术', aliases: '热贡唐卡', summary: '青海藏族传统艺术', cityName: '海东市', categoryName: '民间艺术', subCategoryName: '民间工艺', description: '热贡艺术是青海藏族独特的艺术形式，以唐卡、堆绣、雕塑等为主。', culturalMeaning: '热贡艺术是藏族文化的重要组成部分。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '土族纳顿节', aliases: '纳顿节', summary: '土族传统节日', solarTermName: '处暑', cityName: '海东市', categoryName: '岁时节庆', subCategoryName: '春节习俗', description: '纳顿节是土族最盛大的传统节日，以跳会手舞、唱纳顿歌等活动为主。', culturalMeaning: '纳顿节是土族文化的集中展示。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
  ]},
  { provinceName: '宁夏回族自治区', entries: [
    { title: '回族开斋节', aliases: '开斋节', summary: '回族最重要的传统节日', categoryName: '岁时节庆', subCategoryName: '春节习俗', description: '开斋节是回族最重要的传统节日，在伊斯兰教历十月一日庆祝斋月结束。', culturalMeaning: '开斋节是回族文化的重要载体。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '回族古尔邦节', aliases: '古尔邦节', summary: '回族重要传统节日', categoryName: '岁时节庆', subCategoryName: '春节习俗', description: '古尔邦节是回族重要的传统节日，在伊斯兰教历十二月十日。', culturalMeaning: '古尔邦节是回族文化的重要组成部分。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '宁夏手抓羊肉', aliases: '手抓羊肉', summary: '宁夏传统美食', cityName: '银川市', categoryName: '饮食习俗', subCategoryName: '地方特色饮食', description: '手抓羊肉是宁夏最具代表性的传统美食，以清水煮羊肉为主。', culturalMeaning: '手抓羊肉是宁夏饮食文化的代表。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.PROVINCIAL },
  ]},
  { provinceName: '新疆维吾尔自治区', entries: [
    { title: '维吾尔族古尔邦节', aliases: '古尔邦节', summary: '维吾尔族最重要的传统节日', cityName: '乌鲁木齐市', categoryName: '岁时节庆', subCategoryName: '春节习俗', description: '古尔邦节是维吾尔族最重要的传统节日，有宰牲、礼拜、聚餐、歌舞等活动。', culturalMeaning: '古尔邦节是维吾尔族文化的集中展示。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '维吾尔族木卡姆', aliases: '十二木卡姆', summary: '维吾尔族传统音乐', categoryName: '民间艺术', subCategoryName: '民间音乐', description: '维吾尔族木卡姆是维吾尔族最具代表性的传统音乐，被誉为"东方音乐明珠"。', culturalMeaning: '木卡姆是维吾尔族文化的瑰宝。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '哈萨克族阿肯弹唱', aliases: '阿肯弹唱', summary: '哈萨克族传统艺术', cityName: '伊犁哈萨克自治州', categoryName: '民间艺术', subCategoryName: '民间音乐', description: '阿肯弹唱是哈萨克族最具代表性的民间艺术，阿肯弹奏冬不拉即兴演唱。', culturalMeaning: '阿肯弹唱是哈萨克族文化的重要载体。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
    { title: '新疆馕', aliases: '馕', summary: '新疆传统主食', categoryName: '饮食习俗', subCategoryName: '地方特色饮食', description: '馕是新疆各民族的传统主食，以面粉为原料，在馕坑中烤制而成。', culturalMeaning: '馕是新疆饮食文化的代表。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.PROVINCIAL },
  ]},
  { provinceName: '香港特别行政区', entries: [
    { title: '长洲太平清醮', aliases: '包山节', summary: '香港传统节庆活动', solarTermName: '立夏', categoryName: '岁时节庆', subCategoryName: '春节习俗', description: '长洲太平清醮是香港最具特色的传统节庆，以抢包山、飘色巡游等活动著称。', culturalMeaning: '太平清醮是香港传统文化的重要载体。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.PROVINCIAL },
    { title: '香港盂兰胜会', aliases: '盂兰节', summary: '香港传统祭祀活动', solarTermName: '处暑', categoryName: '祭祀仪式', subCategoryName: '祖先祭祀', description: '香港盂兰胜会是香港潮籍人士的传统祭祀活动，以祭祀祖先和孤魂野鬼为主。', culturalMeaning: '盂兰胜会是香港潮汕文化的重要载体。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.PROVINCIAL },
    { title: '香港粤剧', aliases: '粤剧', summary: '香港传统戏曲', categoryName: '民间艺术', subCategoryName: '民间戏曲', description: '粤剧是香港最具代表性的传统戏曲，以粤语演唱。', culturalMeaning: '粤剧是香港文化的重要组成部分。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.NATIONAL },
  ]},
  { provinceName: '澳门特别行政区', entries: [
    { title: '澳门妈祖信仰', aliases: '妈祖文化', summary: '澳门传统民间信仰', categoryName: '民间信仰', subCategoryName: '神灵崇拜', description: '妈祖信仰是澳门最重要的民间信仰，澳门的葡文名称"Macau"即源于妈阁庙。', culturalMeaning: '妈祖信仰是澳门文化的重要组成部分。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.PROVINCIAL },
    { title: '澳门土生菜', aliases: '土生葡人美食', summary: '澳门独特的饮食文化', categoryName: '饮食习俗', subCategoryName: '地方特色饮食', description: '澳门土生葡人美食是中西文化融合的产物，融合了葡萄牙、中国、东南亚等地的烹饪技艺。', culturalMeaning: '土生菜是澳门多元文化的重要体现。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.PROVINCIAL },
    { title: '澳门醉龙节', aliases: '醉龙节', summary: '澳门传统节庆', solarTermName: '立夏', categoryName: '岁时节庆', subCategoryName: '春节习俗', description: '澳门醉龙节是澳门鱼行的传统节庆，以舞醉龙、派龙船头饭等活动为主。', culturalMeaning: '醉龙节是澳门传统文化的重要载体。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.PROVINCIAL },
  ]},
  { provinceName: '台湾省', entries: [
    { title: '台湾妈祖绕境', aliases: '大甲妈祖', summary: '台湾最盛大的宗教活动', solarTermName: '清明', cityName: '台中市', categoryName: '民间信仰', subCategoryName: '神灵崇拜', description: '台湾妈祖绕境是台湾最盛大的宗教活动，以大甲妈祖绕境最为著名。', culturalMeaning: '妈祖绕境是台湾民间信仰的重要体现。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.PROVINCIAL },
    { title: '台湾布袋戏', aliases: '布袋戏', summary: '台湾传统戏曲', categoryName: '民间艺术', subCategoryName: '民间戏曲', description: '台湾布袋戏是台湾最具代表性的传统戏曲，以布袋木偶表演。', culturalMeaning: '布袋戏是台湾文化的重要载体。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.PROVINCIAL },
    { title: '原住民丰年祭', aliases: '丰年祭', summary: '台湾原住民传统节日', solarTermName: '处暑', categoryName: '岁时节庆', subCategoryName: '春节习俗', description: '丰年祭是台湾原住民最重要的传统节日，以歌舞、祭祀等活动庆祝丰收。', culturalMeaning: '丰年祭是台湾原住民文化的集中展示。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.PROVINCIAL },
    { title: '台湾珍珠奶茶', aliases: '珍珠奶茶', summary: '台湾传统饮品', categoryName: '饮食习俗', subCategoryName: '地方特色饮食', description: '珍珠奶茶是台湾最具代表性的传统饮品，以茶、奶、珍珠为原料，风靡全球。', culturalMeaning: '珍珠奶茶是台湾饮食文化的代表。', heritageStatus: HeritageStatus.ACTIVE, protectionLevel: ProtectionLevel.CITY },
  ]},
];

// 辅助函数
async function findRegion(repository: any, name: string, level?: number): Promise<Region | null> {
  const where: any = { name };
  if (level) where.level = level;
  return repository.findOne({ where });
}

async function findSolarTerm(repository: any, name: string): Promise<SolarTerm | null> {
  return repository.findOne({ where: { name } });
}

async function findCategory(repository: any, name: string, level?: number): Promise<Category | null> {
  const where: any = { name };
  if (level) where.level = level;
  return repository.findOne({ where });
}

export async function seedEntries(dataSource: DataSource) {
  const entryRepo = dataSource.getRepository(Entry);
  const regionRepo = dataSource.getRepository(Region);
  const solarTermRepo = dataSource.getRepository(SolarTerm);
  const categoryRepo = dataSource.getRepository(Category);
  const userRepo = dataSource.getRepository(User);

  const admin = await userRepo.findOne({ where: { phone: '13800000000' } });
  if (!admin) {
    console.log('Admin user not found, skipping entries seed');
    return;
  }

  const now = new Date();
  let createdCount = 0;

  // 插入全国性民俗
  for (const data of nationalFolklore) {
    const existing = await entryRepo.findOne({ where: { title: data.title } });
    if (existing) continue;

    const solarTerm = data.solarTermName ? await findSolarTerm(solarTermRepo, data.solarTermName) : null;
    const category = data.categoryName ? await findCategory(categoryRepo, data.categoryName, 1) : null;
    const subCategory = data.subCategoryName ? await findCategory(categoryRepo, data.subCategoryName, 2) : null;

    await entryRepo.save(entryRepo.create({
      title: data.title, aliases: data.aliases, summary: data.summary,
      timeType: data.timeType,
      solarTermId: solarTerm?.id, categoryId: category?.id, subCategoryId: subCategory?.id,
      lunarDate: data.lunarDate, duration: data.duration, frequency: data.frequency,
      description: data.description, culturalMeaning: data.culturalMeaning, historicalOrigin: data.historicalOrigin,
      heritageStatus: data.heritageStatus, protectionLevel: data.protectionLevel, participantScale: data.participantScale,
      authorId: admin.id, reviewStatus: ReviewStatus.APPROVED, publishedAt: now,
      viewCount: Math.floor(Math.random() * 10000) + 1000,
      upvoteCount: Math.floor(Math.random() * 500) + 50,
      favoriteCount: Math.floor(Math.random() * 200) + 20,
    }));
    createdCount++;
  }

  // 插入农历日期民俗
  for (const data of lunarDateFolklore) {
    const existing = await entryRepo.findOne({ where: { title: data.title } });
    if (existing) continue;

    const category = data.categoryName ? await findCategory(categoryRepo, data.categoryName, 1) : null;
    const subCategory = data.subCategoryName ? await findCategory(categoryRepo, data.subCategoryName, 2) : null;

    await entryRepo.save(entryRepo.create({
      title: data.title, aliases: data.aliases, summary: data.summary,
      timeType: data.timeType,
      categoryId: category?.id, subCategoryId: subCategory?.id,
      lunarDate: data.lunarDate, duration: data.duration, frequency: data.frequency,
      description: data.description, culturalMeaning: data.culturalMeaning, historicalOrigin: data.historicalOrigin,
      heritageStatus: data.heritageStatus, protectionLevel: data.protectionLevel, participantScale: data.participantScale,
      authorId: admin.id, reviewStatus: ReviewStatus.APPROVED, publishedAt: now,
      viewCount: Math.floor(Math.random() * 8000) + 800,
      upvoteCount: Math.floor(Math.random() * 400) + 40,
      favoriteCount: Math.floor(Math.random() * 150) + 15,
    }));
    createdCount++;
  }

  // 插入各省微观民俗
  for (const province of provincialFolklore) {
    const provinceRegion = await findRegion(regionRepo, province.provinceName, 1);
    
    for (const data of province.entries) {
      const existing = await entryRepo.findOne({ where: { title: data.title } });
      if (existing) continue;

      const solarTerm = data.solarTermName ? await findSolarTerm(solarTermRepo, data.solarTermName) : null;
      const category = data.categoryName ? await findCategory(categoryRepo, data.categoryName, 1) : null;
      const subCategory = data.subCategoryName ? await findCategory(categoryRepo, data.subCategoryName, 2) : null;
      
      let cityRegion: Region | null = null;
      if (data.cityName && provinceRegion) {
        cityRegion = await regionRepo.findOne({ where: { name: data.cityName, level: 2, parentId: provinceRegion.id } });
      }

      let regionPath = province.provinceName;
      if (cityRegion) regionPath += `/${data.cityName}`;

      await entryRepo.save(entryRepo.create({
        title: data.title, aliases: data.aliases, summary: data.summary,
        solarTermId: solarTerm?.id, categoryId: category?.id, subCategoryId: subCategory?.id,
        provinceId: provinceRegion?.id, cityId: cityRegion?.id, regionPath,
        lunarDate: data.lunarDate, description: data.description, culturalMeaning: data.culturalMeaning,
        heritageStatus: data.heritageStatus || HeritageStatus.ACTIVE,
        protectionLevel: data.protectionLevel || ProtectionLevel.NONE,
        authorId: admin.id, reviewStatus: ReviewStatus.APPROVED, publishedAt: now,
        viewCount: Math.floor(Math.random() * 5000) + 500,
        upvoteCount: Math.floor(Math.random() * 300) + 30,
        favoriteCount: Math.floor(Math.random() * 100) + 10,
      }));
      createdCount++;
    }
  }

  console.log(`Entries seeded successfully: ${createdCount} entries created`);
}
