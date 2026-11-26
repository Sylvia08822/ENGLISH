// Page numbers follow the printed vocabulary list, pp. 22–26.
export const sections = ['Viewing', 'Stargazers at 4,410 meters', '“The future is in your hands”'];
const entries = [];
function add(section, page, kind, lines) {
  for (const row of lines.trim().split('\n')) {
    const [word, part, meaning] = row.split('|');
    entries.push({ id: word.toLowerCase(), word, part, meaning, section, page, kind });
  }
}
add(0,22,'单词',`
approximately|adv.|大约；大概
broaden|v.|增长知识或经验；拓宽范围
charm|n.|魅力；吸引力
continual|adj.|持续的；不断的
continuously|adv.|连续地；持续地
copycat|n.|抄袭者；模仿者
disposable|adj.|可支配的；一次性的
economy|n.|经济；经济体系
essence|n.|本质；实质；要素
horizon|n.|眼界；视野；地平线
immense|adj.|极大的
leap|v.|骤增；腾跃；跳跃
miracle|n.|奇迹；杰出的事物
mobility|n.|流动性；移动能力
poverty|n.|贫穷；贫困
prosperity|n.|繁荣；昌盛
prosperous|adj.|繁荣的；富裕的
rejuvenation|n.|复兴；恢复活力；返老还童
revitalize|v.|使恢复元气；给……注入新活力
strive|v.|努力；奋斗
thread|n.|线；线索
tolerance|n.|容忍；宽容
`);
add(0,22,'短语',`
broaden one’s horizons / mind|phr.|开阔眼界或思路
carry out sth.|phr.|执行；实行
go through sth.|phr.|经历某个过程
go up|phr.|上升；提高
leave sb. / sth. behind|phr.|把……甩在后面；超过
make a / the difference|phr.|起作用；有影响
out there|phr.|在某处
put sth. into action|phr.|把想法付诸实施
`);
add(0,23,'短语',`
relieve sb. of sth.|phr.|帮助某人减轻负担
rise above sth.|phr.|超越；克服
`);
add(1,23,'单词',`
acceleration|n.|加速度；加快
accomplish|v.|完成；实现
altitude|n.|海拔；高度
analysis|n.|分析
aspiration|n.|强烈愿望；抱负
astronomy|n.|天文学
breakthrough|n.|突破；重大进展
breathtaking|adj.|令人惊叹的；激动人心的
contribute|v.|促成；贡献；捐助
cosmic ray|n.|宇宙射线
debug|v.|排除程序错误或故障
emit|v.|散发；发出光、热或声音等
endurance|n.|忍耐力；耐力
evolution|n.|演变；逐步发展；进化
exceed|v.|超过；超出
faint|adj.|模糊的；微弱的
flee|v.|逃离；逃走
forge|v.|锻造；艰苦地创造
gamma ray|n.|伽马射线
gasp|v.|急促吸气；倒抽一口气
gaze|v.|凝视；注视
giant|adj.|巨大的；特大的
harsh|adj.|环境恶劣的；艰苦的
homegrown|adj.|本国或本地生产的
humidity|n.|湿度；湿气
insomnia|n.|失眠
install|v.|安装；设置设备
maintenance|n.|维修；养护；保养
maneuver|v.|巧妙地移动或转动
`);
add(1,24,'单词',`
marvel|v.|惊叹；钦佩；赞美
milestone|n.|里程碑；重大事件
mystery|n.|神秘的事物；奥秘
navigate|v.|导航；指引方向
observatory|n.|天文台；观象台；气象台
particle|n.|粒子；微粒
photon|n.|光子
plateau|n.|高原
prefecture|n.|县；州；区
prestigious|adj.|有威望的；有声望的
propel|v.|推动；推进；驱动
purify|v.|净化；使纯净
scan|v.|细看；审视；查找
set-up|n.|装置；布局；安排
showcase|v.|展示才能或优良品质
stargazer|n.|天文学家；占星家
symptom|n.|症状
tan|v.|晒成棕褐色
terrain|n.|地形；地势
ultraviolet|adj.|紫外线的
vigor|n.|活力；精力；热情
`);
add(1,24,'短语',`
at / in / to the forefront (of sth.)|phr.|处于……的领先地位
head for|phr.|向……行进
pave the way for sth.|phr.|为……铺平道路；创造条件
usher in sth.|phr.|开启；开创
without hesitation|phr.|毫不犹豫地
`);
add(1,24,'专名',`
Garze Tibetan Autonomous Prefecture|n.|甘孜藏族自治州
Large High Altitude Air Shower Observatory (LHAASO)|n.|高海拔宇宙线观测站
the Milky Way|n.|银河
Nature|n.|《自然》期刊
Science|n.|《科学》期刊
Water Cherenkov Detector Array|n.|水切伦科夫探测器阵列
`);
add(2,25,'单词',`
calamity|n.|灾难；祸患
compass|n.|指南针；罗盘
compassion|n.|怜悯；同情
compassionate|adj.|富有同情心的
construct|v.|构筑；组成
empathetic|adj.|能够理解他人感受的
empathy|n.|同理心；共鸣
endeavor|n.|尝试；努力
equip|v.|使能够胜任；装备
extremism|n.|极端主义
framework|n.|体系；框架
grave|adj.|严重的；严峻的
hinder|v.|阻碍；妨碍
implement|v.|执行；实施
instability|n.|不稳定；变化无常
lens|n.|镜头
mindset|n.|思维模式
overwhelm|v.|使受不了；使不知所措
passionate|adj.|热忱的；怀有强烈信念的
perspective|n.|视角；观点
prominent|adj.|重要的；卓越的；杰出的
refugee|n.|难民；避难者
solidarity|n.|团结；一致
steer|v.|引导；驾驶
stride|n.|大步；阔步
sustainability|n.|可持续性
thrive|v.|兴旺；茁壮成长
tool kit|n.|一套工具
tragic|adj.|悲惨的；悲剧性的
unapproachable|adj.|不友好的；难以接近的
`);
add(2,26,'单词',`
unity|n.|联合；团结；一致
unrest|n.|动荡；动乱；骚动
`);
add(2,26,'短语',`
be faced with (sth.)|phr.|面对；面临
first and foremost|phr.|首先；首要的是
in need|phr.|在困难时；在贫困之中
thrive on sth.|phr.|在逆境或困境中获得成功、自得其乐
`);
add(2,26,'专名',`
Paris Agreement|n.|《巴黎协定》
Sustainable Development Goals (SDGs)|n.|联合国可持续发展目标
`);
export const words = entries;
// Each excerpt is tied to the part of the teacher's reference PDF where it is quoted.
export const contexts = {};
function quote(keys, source, sentence) {
  keys.split('|').forEach(key => { contexts[key.toLowerCase()] = { source, sentence }; });
}
const video = 'Viewing · 视频脚本';
quote('approximately',video+' · PDF p.4','Since 1978, China’s economy has grown at about, approximately the average for the whole period, about nine percent a year.');
quote('broaden|horizon|broaden one’s horizons / mind|make a / the difference',video+' · PDF p.5','I believed I could make a difference by helping students broaden their horizons and learn beyond their textbooks.');
quote('essence|prosperous|revitalize',video+' · PDF p.4','The essence of the Chinese Dream is to make the country prosperous and strong, revitalize the nation, and make the people live better lives.');
quote('miracle|put sth. into action',video+' · PDF p.4','China’s miracle makers are those who dare to dream and put their thoughts into action.');
quote('immense|charm',video+' · PDF p.4','A rapidly changing China is showing the world the immense charm of the Chinese path.');
quote('go through sth.',video+' · PDF p.4','It took China just a few decades to go through the three industrial revolutions that took the West more than 200 years.');
quote('economy|leap|poverty|relieve sb. of sth.',video+' · PDF p.4','During this time, China saw its economy leap to world No. 2, over 1.4 billion people relieved of material shortage, and about 800 million lifted out of poverty.');
quote('strive|rise above sth.',video+' · PDF p.5','I hope all young people in China can rise above challenges and strive to reach their full potential.');
quote('rejuvenation',video+' · PDF p.4','Chinese people are striving to realize the Chinese Dream of national rejuvenation.');
quote('thread',video+' · PDF p.5','As teachers, we are like a thread that connects students to the world.');
quote('prosperity|tolerance',video+' · PDF p.5','Everyone dreams of a world with peace, safety, prosperity, openness, and tolerance.');
quote('continuously',video+' · PDF p.4','And China is continuously advancing toward this goal.');
quote('copycat',video+' · PDF p.4','When we’re talking about Chinese realization of (the) Chinese Dream, we do not mean we were just a copycat.');
quote('continual|disposable',video+' · PDF p.5','We have just witnessed such kind of progress, dramatic progress, during the past few years, you know, because of continual rise of income level and their disposable income.');
quote('mobility',video+' · PDF p.5','If social mobility is good enough, that means everybody can just have [an] equal opportunity to realize their own dreams.');
quote('go up',video+' · PDF p.5','The number of people being educated in China is going up.');
quote('carry out sth.',video+' · PDF p.5','All these 1.4 billion people in China, (and) as they become more prosperous and as they have more choices, they are able to carry out this dream.');
quote('leave sb. / sth. behind',video+' · PDF p.5','No one (should be) left behind.');
quote('out there',video+' · PDF p.5','But there are people out there willing to fight for this dream.');
quote('milestone|gamma ray','Stargazers · ¶2 · PDF p.8','It is now the world’s highest, largest, and most sensitive gamma-ray detection facility, marking a significant milestone in China’s scientific journey.');
quote('head for|without hesitation|homegrown','Stargazers · ¶3 · PDF p.8','However, after learning about the mission and its significance, she headed for Haizi Mountain without hesitation, realizing that only with homegrown experimental equipment could China advance research in this field.');
quote('plateau','Stargazers · ¶5 · PDF p.9','These young researchers have become a “steel army” on the plateau.');
quote('navigate|maneuver|maintenance','Stargazers · ¶6 · PDF p.9','Team members navigate small boats through the tanks, skillfully maneuvering around ropes and performing maintenance on the equipment in complete darkness.');
quote('breakthrough|harsh|altitude|insomnia|symptom','Stargazers · ¶7 · PDF p.10','The researchers suffer from headaches, insomnia, and other altitude sickness symptoms under the harsh conditions, yet they have achieved breakthroughs in core technologies in key fields.');
quote('propel|cosmic ray|prestigious|Nature|Science|usher in sth.|astronomy','Stargazers · ¶7 · PDF p.10','Their findings, published in prestigious journals such as Nature and Science, have propelled China’s cosmic-ray research to new heights and ushered in the era of “ultra-high-energy gamma astronomy.”');
quote('forge','Stargazers · ¶8 · PDF p.10','The spirit of Haizi Mountain, forged through LHAASO, is about challenging limits.');
quote('refugee','The future · ¶2 · PDF p.17','There are more refugees than ever.');
quote('unity','The future · ¶2 · PDF p.17','This may seem and sound like an enormous task, but it is not impossible to achieve if we work together and act in unity.');
quote('first and foremost|framework','The future · ¶3 · PDF p.17','Global citizenship is first and foremost a mental framework.');
quote('overwhelm|be faced with (sth.)','The future · ¶4 · PDF p.17','Anyone can feel lost and overwhelmed when faced with uncertainty.');
quote('mindset','The future · ¶4 · PDF p.17','The important thing is to keep asking questions and carry a global citizen mindset.');
quote('stride','The future · ¶5 · PDF p.18','Your curiosity, ambition, and determination backed by financial and political support of global leaders will help us take great strides toward a better future.');
quote('lens','The future · ¶7 · PDF p.18–19','That is why it is important to address events through a global lens.');
quote('implement|Paris Agreement|Sustainable Development Goals (SDGs)','The future · ¶9 · PDF p.19','Young global citizens are fundamental to implementing the Sustainable Development Goals and the Paris Agreement.');
quote('prominent','The future · ¶10 · PDF p.19','Your participation in formal and informal areas is becoming more and more prominent every single day.');
quote('compassion','The future · ¶13 · PDF p.19','Be people of the world, champion progress, and do not forget to act with passion and compassion.');
