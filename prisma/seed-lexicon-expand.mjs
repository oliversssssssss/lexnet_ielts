import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Supplementary lexicon expansion — adds more IELTS and CET6 words
 * to bring the total closer to ~3000.
 */

// ─── Additional IELTS words (topics: law, crime, psychology, more academic) ──

const MORE_IELTS = [
  // === CRIME & LAW ===
  ['verdict', '裁决', 'noun', 'C1', ['government'], 'crime'],
  ['prosecution', '起诉', 'noun', 'C1', ['government'], 'crime'],
  ['defendant', '被告', 'noun', 'C1', ['government'], 'crime'],
  ['plaintiff', '原告', 'noun', 'C2', ['government'], 'crime'],
  ['testimony', '证词', 'noun', 'C1', ['government'], 'crime'],
  ['alibi', '不在场证明', 'noun', 'C2', ['government'], 'crime'],
  ['fraud', '欺诈', 'noun', 'B2', ['government', 'economy'], 'crime'],
  ['theft', '盗窃', 'noun', 'B2', ['government'], 'crime'],
  ['assault', '袭击', 'noun', 'C1', ['government', 'health'], 'crime'],
  ['harassment', '骚扰', 'noun', 'C1', ['society', 'government'], 'crime'],
  ['vandalism', '故意破坏', 'noun', 'C1', ['government'], 'crime'],
  ['arson', '纵火', 'noun', 'C2', ['government'], 'crime'],
  ['smuggling', '走私', 'noun', 'C1', ['government'], 'crime'],
  ['extortion', '勒索', 'noun', 'C2', ['government'], 'crime'],
  ['perjury', '伪证', 'noun', 'C2', ['government'], 'crime'],
  ['litigation', '诉讼', 'noun', 'C1', ['government'], 'crime'],
  ['jurisdiction', '管辖权', 'noun', 'C2', ['government'], 'crime'],
  ['magistrate', '地方法官', 'noun', 'C1', ['government'], 'crime'],
  ['warrant', '搜查令', 'noun', 'C2', ['government'], 'crime'],
  ['probation', '缓刑', 'noun', 'C2', ['government'], 'crime'],
  ['detention', '拘留', 'noun', 'C1', ['government', 'education'], 'crime'],
  ['rehabilitation', '改造', 'noun', 'C1', ['government', 'health'], 'crime'],
  ['recidivism', '再犯', 'noun', 'C2', ['government'], 'crime'],
  ['deterrent', '威慑', 'noun', 'C2', ['government'], 'crime'],
  ['culprit', '罪犯', 'noun', 'C1', ['government'], 'crime'],
  ['accomplice', '共犯', 'noun', 'C2', ['government'], 'crime'],
  ['delinquency', '青少年犯罪', 'noun', 'C2', ['government', 'society'], 'crime'],
  ['forensics', '法医学', 'noun', 'C2', ['government', 'science'], 'crime'],
  ['incarceration', '监禁', 'noun', 'C2', ['government'], 'crime'],
  ['clemency', '宽恕', 'noun', 'C2', ['government'], 'crime'],

  // === PSYCHOLOGY & BEHAVIOR ===
  ['motivation', '动机', 'noun', 'B2', ['health', 'education'], 'psychology'],
  ['perception', '感知', 'noun', 'B2', ['health', 'academic'], 'psychology'],
  ['consciousness', '意识', 'noun', 'C1', ['health'], 'psychology'],
  ['subconscious', '潜意识的', 'adjective', 'C2', ['health'], 'psychology'],
  ['resilience', '韧性', 'noun', 'C1', ['health', 'society'], 'psychology'],
  ['coping', '应对', 'noun', 'C1', ['health'], 'psychology'],
  ['temperament', '气质', 'noun', 'C2', ['health'], 'psychology'],
  ['introvert', '内向的人', 'noun', 'C1', ['health'], 'psychology'],
  ['extrovert', '外向的人', 'noun', 'C1', ['health'], 'psychology'],
  ['empathy', '同理心', 'noun', 'B2', ['health', 'society'], 'psychology'],
  ['narcissism', '自恋', 'noun', 'C2', ['health'], 'psychology'],
  ['schizophrenia', '精神分裂症', 'noun', 'C2', ['health'], 'psychology'],
  ['placebo', '安慰剂', 'noun', 'C1', ['health', 'science'], 'psychology'],
  ['conditioning', '条件作用', 'noun', 'C1', ['health', 'academic'], 'psychology'],
  ['instinct', '本能', 'noun', 'B2', ['health', 'science'], 'psychology'],
  ['stimulus', '刺激', 'noun', 'C1', ['health', 'science'], 'psychology'],
  ['trait', '特征', 'noun', 'B2', ['health', 'academic'], 'psychology'],
  ['impulse', '冲动', 'noun', 'C1', ['health'], 'psychology'],
  ['compulsion', '强迫', 'noun', 'C2', ['health'], 'psychology'],
  ['delusion', '妄想', 'noun', 'C2', ['health'], 'psychology'],

  // === MORE ACADEMIC ===
  ['premise', '前提', 'noun', 'C1', ['academic'], 'academic'],
  ['inference', '推论', 'noun', 'C1', ['academic'], 'academic'],
  ['deduction', '演绎', 'noun', 'C1', ['academic'], 'academic'],
  ['induction', '归纳', 'noun', 'C2', ['academic'], 'academic'],
  ['generalization', '概括', 'noun', 'C1', ['academic'], 'academic'],
  ['extrapolation', '推断', 'noun', 'C2', ['academic'], 'academic'],
  ['corroboration', '证实', 'noun', 'C2', ['academic'], 'academic'],
  ['refutation', '反驳', 'noun', 'C2', ['academic'], 'academic'],
  ['rebuttal', '反驳', 'noun', 'C2', ['academic'], 'academic'],
  ['conjecture', '推测', 'noun', 'C2', ['academic'], 'academic'],
  ['postulate', '假设', 'verb', 'C2', ['academic'], 'academic'],
  ['enumerate', '列举', 'verb', 'C2', ['academic'], 'academic'],
  ['juxtapose', '并列', 'verb', 'C2', ['academic'], 'academic'],
  ['dichotomy', '二分法', 'noun', 'C2', ['academic'], 'academic'],
  ['taxonomy', '分类法', 'noun', 'C2', ['academic', 'science'], 'academic'],
  ['heuristic', '启发式的', 'adjective', 'C2', ['academic'], 'academic'],
  ['epistemology', '认识论', 'noun', 'C2', ['academic'], 'academic'],
  ['ontology', '本体论', 'noun', 'C2', ['academic'], 'academic'],
  ['axiom', '公理', 'noun', 'C2', ['academic'], 'academic'],
  ['tautology', '同义反复', 'noun', 'C2', ['academic'], 'academic'],
  ['syllogism', '三段论', 'noun', 'C2', ['academic'], 'academic'],
  ['elucidate', '阐明', 'verb', 'C2', ['academic'], 'academic'],
  ['explicate', '详细解释', 'verb', 'C2', ['academic'], 'academic'],
  ['expatiate', '详述', 'verb', 'C2', ['academic'], 'academic'],
  ['expound', '阐述', 'verb', 'C2', ['academic'], 'academic'],

  // === MORE ECONOMY & FINANCE ===
  ['equity', '权益；公平', 'noun', 'C1', ['economy', 'society'], 'economy'],
  ['derivative', '衍生品', 'noun', 'C2', ['economy'], 'economy'],
  ['liquidity', '流动性', 'noun', 'C2', ['economy'], 'economy'],
  ['arbitrage', '套利', 'noun', 'C2', ['economy'], 'economy'],
  ['securities', '证券', 'noun', 'C1', ['economy'], 'economy'],
  ['sovereign', '主权的', 'adjective', 'C2', ['economy', 'government'], 'economy'],
  ['austerity', '紧缩', 'noun', 'C1', ['economy', 'government'], 'economy'],
  ['deflation', '通货紧缩', 'noun', 'C1', ['economy'], 'economy'],
  ['stagflation', '滞胀', 'noun', 'C2', ['economy'], 'economy'],
  ['quantitative', '定量的', 'adjective', 'C1', ['economy', 'academic'], 'economy'],
  ['liberalization', '自由化', 'noun', 'C1', ['economy', 'government'], 'economy'],
  ['privatization', '私有化', 'noun', 'C1', ['economy', 'government'], 'economy'],
  ['nationalization', '国有化', 'noun', 'C1', ['economy', 'government'], 'economy'],
  ['remittance', '汇款', 'noun', 'C2', ['economy'], 'economy'],
  ['microfinance', '小额信贷', 'noun', 'C2', ['economy'], 'economy'],
  ['entrepreneurship', '企业家精神', 'noun', 'C1', ['economy', 'work'], 'economy'],
  ['franchise', '特许经营', 'noun', 'C1', ['economy'], 'economy'],
  ['conglomerate', '企业集团', 'noun', 'C2', ['economy'], 'economy'],
  ['oligopoly', '寡头垄断', 'noun', 'C2', ['economy'], 'economy'],
  ['cartel', '卡特尔', 'noun', 'C2', ['economy'], 'economy'],
  ['embargo', '禁运', 'noun', 'C2', ['economy', 'government'], 'economy'],
  ['subsidy', '补贴', 'noun', 'C1', ['economy', 'government'], 'economy'],
  ['tariff', '关税', 'noun', 'C1', ['economy', 'government'], 'economy'],
  ['bailout', '救助', 'noun', 'C1', ['economy', 'government'], 'economy'],
  ['foreclosure', '止赎', 'noun', 'C2', ['economy'], 'economy'],

  // === MORE ENVIRONMENT ===
  ['mitigation', '缓解', 'noun', 'C1', ['environment'], 'environment'],
  ['adaptation', '适应', 'noun', 'C1', ['environment', 'science'], 'environment'],
  ['permaculture', '永续农业', 'noun', 'C2', ['environment'], 'environment'],
  ['desertification', '沙漠化', 'noun', 'C1', ['environment'], 'environment'],
  ['salinity', '盐度', 'noun', 'C1', ['environment', 'science'], 'environment'],
  ['algal', '藻类的', 'adjective', 'C2', ['environment', 'science'], 'environment'],
  ['ecotourism', '生态旅游', 'noun', 'B2', ['environment', 'travel'], 'environment'],
  ['carbon neutral', '碳中和', 'adjective', 'B2', ['environment'], 'environment'],
  ['deforestation', '森林砍伐', 'noun', 'B2', ['environment'], 'environment'],
  ['afforestation', '植树造林', 'noun', 'C1', ['environment'], 'environment'],
  ['poaching', '偷猎', 'noun', 'C1', ['environment'], 'environment'],
  ['conservancy', '保护', 'noun', 'C1', ['environment'], 'environment'],
  ['watershed', '流域', 'noun', 'C2', ['environment', 'science'], 'environment'],
  ['aquifer', '含水层', 'noun', 'C2', ['environment', 'science'], 'environment'],
  ['geothermal', '地热的', 'adjective', 'C1', ['environment', 'technology'], 'environment'],
  ['photovoltaic', '光伏的', 'adjective', 'C2', ['environment', 'technology'], 'environment'],
  ['incineration', '焚烧', 'noun', 'C1', ['environment'], 'environment'],
  ['landfill', '垃圾填埋场', 'noun', 'B2', ['environment'], 'environment'],
  ['composting', '堆肥', 'noun', 'B2', ['environment'], 'environment'],
  ['biodegradable', '可生物降解的', 'adjective', 'C1', ['environment', 'science'], 'environment'],
  ['ecocide', '生态灭绝', 'noun', 'C2', ['environment'], 'environment'],
  ['rewilding', '再野化', 'noun', 'C2', ['environment'], 'environment'],

  // === MORE HEALTH ===
  ['metabolism', '新陈代谢', 'noun', 'C1', ['health', 'science'], 'health'],
  ['hormone', '激素', 'noun', 'B2', ['health', 'science'], 'health'],
  ['inflammation', '炎症', 'noun', 'C1', ['health'], 'health'],
  ['autoimmune', '自身免疫的', 'adjective', 'C2', ['health'], 'health'],
  ['palliative', '缓解性的', 'adjective', 'C2', ['health'], 'health'],
  ['prognosis', '预后', 'noun', 'C2', ['health'], 'health'],
  ['remission', '缓解', 'noun', 'C2', ['health'], 'health'],
  ['metastasis', '转移', 'noun', 'C2', ['health'], 'health'],
  ['carcinogenic', '致癌的', 'adjective', 'C2', ['health'], 'health'],
  ['asymptomatic', '无症状的', 'adjective', 'C1', ['health'], 'health'],
  ['antibiotic', '抗生素', 'noun', 'C1', ['health', 'science'], 'health'],
  ['antiviral', '抗病毒的', 'adjective', 'C2', ['health'], 'health'],
  ['sedentary', '久坐的', 'adjective', 'C1', ['health'], 'health'],
  ['obesity', '肥胖', 'noun', 'B2', ['health'], 'health'],
  ['malnutrition', '营养不良', 'noun', 'C1', ['health'], 'health'],
  ['anorexia', '厌食症', 'noun', 'C2', ['health'], 'health'],
  ['bulimia', '暴食症', 'noun', 'C2', ['health'], 'health'],
  ['insomnia', '失眠', 'noun', 'C1', ['health'], 'health'],
  ['hypertension', '高血压', 'noun', 'C1', ['health'], 'health'],
  ['cardiovascular', '心血管的', 'adjective', 'C1', ['health'], 'health'],
  ['geriatrics', '老年医学', 'noun', 'C2', ['health'], 'health'],
  ['pediatrics', '儿科', 'noun', 'C2', ['health'], 'health'],
  ['neonatal', '新生儿的', 'adjective', 'C2', ['health'], 'health'],
  ['antenatal', '产前的', 'adjective', 'C2', ['health'], 'health'],
  ['postnatal', '产后的', 'adjective', 'C2', ['health'], 'health'],

  // === MORE TECHNOLOGY ===
  ['blockchain', '区块链', 'noun', 'B2', ['technology', 'economy'], 'technology'],
  ['cryptography', '密码学', 'noun', 'C2', ['technology'], 'technology'],
  ['quantum', '量子', 'noun', 'C1', ['technology', 'science'], 'technology'],
  ['neural', '神经的', 'adjective', 'C1', ['technology', 'science'], 'technology'],
  ['algorithm', '算法', 'noun', 'C1', ['technology'], 'technology'],
  ['bandwidth', '带宽', 'noun', 'C1', ['technology'], 'technology'],
  ['latency', '延迟', 'noun', 'C1', ['technology'], 'technology'],
  ['scalability', '可扩展性', 'noun', 'C1', ['technology', 'business'], 'technology'],
  ['redundancy', '冗余', 'noun', 'C1', ['technology'], 'technology'],
  ['interoperability', '互操作性', 'noun', 'C2', ['technology'], 'technology'],
  ['deprecation', '弃用', 'noun', 'C2', ['technology'], 'technology'],
  ['abstraction', '抽象', 'noun', 'C1', ['technology', 'academic'], 'technology'],
  ['serialization', '序列化', 'noun', 'C2', ['technology'], 'technology'],
  ['virtualization', '虚拟化', 'noun', 'C1', ['technology'], 'technology'],
  ['containerization', '容器化', 'noun', 'C2', ['technology'], 'technology'],
  ['orchestration', '编排', 'noun', 'C2', ['technology'], 'technology'],

  // === MORE SOCIETY ===
  ['demographic', '人口统计的', 'adjective', 'C1', ['society'], 'society'],
  ['gentrification', '绅士化', 'noun', 'C2', ['society', 'economy'], 'society'],
  ['marginalization', '边缘化', 'noun', 'C1', ['society'], 'society'],
  ['stratification', '分层', 'noun', 'C1', ['society'], 'society'],
  ['polarization', '两极分化', 'noun', 'C1', ['society'], 'society'],
  ['radicalization', '激进化', 'noun', 'C2', ['society'], 'society'],
  ['secularization', '世俗化', 'noun', 'C2', ['society'], 'society'],
  ['urbanization', '城市化', 'noun', 'C1', ['society', 'environment'], 'society'],
  ['cosmopolitan', '世界性的', 'adjective', 'C1', ['society'], 'society'],
  ['xenophobia', '仇外心理', 'noun', 'C2', ['society'], 'society'],
  ['ethnocentrism', '民族中心主义', 'noun', 'C2', ['society'], 'society'],
  ['egalitarian', '平等主义的', 'adjective', 'C2', ['society'], 'society'],
  ['meritocracy', '精英制度', 'noun', 'C2', ['society', 'work'], 'society'],
  ['plutocracy', '财阀统治', 'noun', 'C2', ['society', 'government'], 'society'],
  ['theocracy', '神权政治', 'noun', 'C2', ['society', 'government'], 'society'],
  ['totalitarian', '极权主义的', 'adjective', 'C2', ['society', 'government'], 'society'],
  ['authoritarian', '威权主义的', 'adjective', 'C2', ['society', 'government'], 'society'],
  ['populism', '民粹主义', 'noun', 'C1', ['society', 'government'], 'society'],
  ['nationalism', '民族主义', 'noun', 'B2', ['society', 'government'], 'society'],
  ['patriotism', '爱国主义', 'noun', 'C1', ['society'], 'society'],
  ['cosmopolitanism', '世界主义', 'noun', 'C2', ['society'], 'society'],
  ['universalism', '普世主义', 'noun', 'C2', ['society'], 'society'],
  ['relativism', '相对主义', 'noun', 'C2', ['society', 'academic'], 'society'],
  ['nihilism', '虚无主义', 'noun', 'C2', ['society'], 'society'],
  ['hedonism', '享乐主义', 'noun', 'C2', ['society'], 'society'],
  ['altruism', '利他主义', 'noun', 'C2', ['society'], 'society'],
  ['philanthropy', '慈善', 'noun', 'C2', ['society'], 'society'],
  ['humanitarianism', '人道主义', 'noun', 'C2', ['society'], 'society'],

  // === HIGH FREQUENCY IELTS WRITING VERBS/NOUNS ===
  ['underscore', '强调', 'verb', 'C1', ['academic'], 'academic'],
  ['highlight', '突出', 'verb', 'B2', ['academic'], 'academic'],
  ['emphasize', '强调', 'verb', 'B1', ['academic'], 'academic'],
  ['reinforce', '加强', 'verb', 'C1', ['academic'], 'academic'],
  ['bolster', '支持', 'verb', 'C2', ['academic'], 'academic'],
  ['undermine', '削弱', 'verb', 'C1', ['academic'], 'academic'],
  ['exacerbate', '加剧', 'verb', 'C1', ['academic', 'health'], 'academic'],
  ['ameliorate', '改善', 'verb', 'C2', ['academic'], 'academic'],
  ['aggravate', '加重', 'verb', 'C1', ['academic', 'health'], 'academic'],
  ['perpetuate', '使持续', 'verb', 'C2', ['academic'], 'academic'],
  ['mitigate', '减轻', 'verb', 'C1', ['academic', 'environment'], 'academic'],
  ['alleviate', '缓解', 'verb', 'C1', ['academic', 'health'], 'academic'],
  ['rectify', '纠正', 'verb', 'C2', ['academic'], 'academic'],
  ['ameliorate', '改善', 'verb', 'C2', ['academic'], 'academic'],
  ['disseminate', '传播', 'verb', 'C2', ['academic', 'media'], 'academic'],
  ['promulgate', '颁布', 'verb', 'C2', ['academic', 'government'], 'academic'],
  ['instigate', '煽动', 'verb', 'C2', ['academic'], 'academic'],
  ['precipitate', '促成', 'verb', 'C2', ['academic'], 'academic'],
  ['engender', '产生', 'verb', 'C2', ['academic'], 'academic'],
  ['foster', '培养', 'verb', 'C1', ['academic', 'education'], 'academic'],
  ['cultivate', '培养', 'verb', 'C1', ['academic', 'education'], 'academic'],
  ['nurture', '培育', 'verb', 'C1', ['academic', 'education'], 'academic'],
  ['impede', '阻碍', 'verb', 'C2', ['academic'], 'academic'],
  ['hinder', '阻碍', 'verb', 'C1', ['academic'], 'academic'],
  ['obstruct', '阻碍', 'verb', 'C1', ['academic'], 'academic'],
  ['thwart', '挫败', 'verb', 'C2', ['academic'], 'academic'],
  ['stymie', '阻挠', 'verb', 'C2', ['academic'], 'academic'],
  ['curtail', '削减', 'verb', 'C2', ['academic', 'economy'], 'academic'],
  ['abrogate', '废除', 'verb', 'C2', ['academic', 'government'], 'academic'],
  ['rescind', '废除', 'verb', 'C2', ['academic', 'government'], 'academic'],
  ['revoke', '撤销', 'verb', 'C1', ['academic', 'government'], 'academic'],
  ['nullify', '使无效', 'verb', 'C2', ['academic'], 'academic'],
  ['ratify', '批准', 'verb', 'C2', ['academic', 'government'], 'academic'],
  ['endorse', '支持', 'verb', 'C1', ['academic', 'government'], 'academic'],
  ['sanction', '制裁；批准', 'verb', 'C1', ['academic', 'government'], 'academic'],
  ['condone', '纵容', 'verb', 'C2', ['academic'], 'academic'],
  ['repudiate', '否认', 'verb', 'C2', ['academic'], 'academic'],
  ['renounce', '放弃', 'verb', 'C2', ['academic'], 'academic'],
  ['relinquish', '放弃', 'verb', 'C2', ['academic'], 'academic'],
  ['forgo', '放弃', 'verb', 'C2', ['academic'], 'academic'],
  ['abstain', '戒绝', 'verb', 'C2', ['academic'], 'academic'],
  ['eschew', '回避', 'verb', 'C2', ['academic'], 'academic'],
  ['circumvent', '规避', 'verb', 'C2', ['academic'], 'academic'],
  ['scrutinize', '仔细审查', 'verb', 'C2', ['academic'], 'academic'],
  ['peruse', '精读', 'verb', 'C2', ['academic'], 'academic'],
  ['delineate', '描述', 'verb', 'C2', ['academic'], 'academic'],
  ['substantiate', '证实', 'verb', 'C2', ['academic'], 'academic'],
  ['vindicate', '证明无罪', 'verb', 'C2', ['academic'], 'academic'],
  ['exonerate', '免罪', 'verb', 'C2', ['academic'], 'academic'],
  ['incriminate', '使有罪', 'verb', 'C2', ['academic'], 'academic'],
  ['extradite', '引渡', 'verb', 'C2', ['academic', 'government'], 'academic'],
  ['repatriate', '遣返', 'verb', 'C2', ['academic', 'government'], 'academic'],
  ['naturalize', '归化', 'verb', 'C2', ['academic', 'society'], 'academic'],
  ['ostracize', '排斥', 'verb', 'C2', ['academic', 'society'], 'academic'],
  ['stigmatize', '污名化', 'verb', 'C2', ['academic', 'society'], 'academic'],
  ['galvanize', '激励', 'verb', 'C2', ['academic'], 'academic'],
  ['mobilize', '动员', 'verb', 'C1', ['academic', 'society'], 'academic'],
  ['incentivize', '激励', 'verb', 'C1', ['academic', 'economy'], 'academic'],
  ['monetize', '货币化', 'verb', 'C1', ['academic', 'economy'], 'academic'],
  ['commodify', '商品化', 'verb', 'C2', ['academic', 'economy'], 'academic'],
  ['homogenize', '同质化', 'verb', 'C2', ['academic', 'society'], 'academic'],
  ['standardize', '标准化', 'verb', 'C1', ['academic'], 'academic'],
  ['streamline', '简化', 'verb', 'C1', ['academic', 'business'], 'academic'],
  ['optimize', '优化', 'verb', 'B2', ['academic', 'technology'], 'academic'],
  ['maximize', '最大化', 'verb', 'B2', ['academic'], 'academic'],
  ['leverage', '利用', 'verb', 'C1', ['academic', 'business'], 'academic'],
  ['harness', '利用', 'verb', 'C1', ['academic', 'technology'], 'academic'],
  ['capitalize', '利用', 'verb', 'C1', ['academic', 'economy'], 'academic'],
  ['expedite', '加速', 'verb', 'C2', ['academic'], 'academic'],
  ['protract', '延长', 'verb', 'C2', ['academic'], 'academic'],
  ['truncate', '截断', 'verb', 'C2', ['academic'], 'academic'],
  ['propagate', '传播', 'verb', 'C2', ['academic', 'science'], 'academic'],
  ['proliferate', '激增', 'verb', 'C2', ['academic'], 'academic'],
  ['burgeon', '迅速发展', 'verb', 'C2', ['academic'], 'academic'],
  ['burgeon', '激增', 'verb', 'C2', ['academic'], 'academic'],
  ['escalate', '升级', 'verb', 'C1', ['academic'], 'academic'],
  ['vacillate', '摇摆不定', 'verb', 'C2', ['academic'], 'academic'],
  ['oscillate', '震荡', 'verb', 'C2', ['academic', 'science'], 'academic'],
  ['fluctuate', '波动', 'verb', 'C1', ['academic', 'economy'], 'academic'],
  ['stagnate', '停滞', 'verb', 'C1', ['academic', 'economy'], 'academic'],
  ['plateau', '达到稳定期', 'verb', 'C1', ['academic'], 'academic'],
  ['culminate', '达到顶点', 'verb', 'C2', ['academic'], 'academic'],
  ['emanate', '散发', 'verb', 'C2', ['academic'], 'academic'],
  ['permeate', '渗透', 'verb', 'C2', ['academic'], 'academic'],
  ['pervade', '弥漫', 'verb', 'C2', ['academic'], 'academic'],
  ['infiltrate', '渗透', 'verb', 'C2', ['academic'], 'academic'],
  ['encroach', '侵占', 'verb', 'C2', ['academic'], 'academic'],
  ['impinge', '侵犯', 'verb', 'C2', ['academic'], 'academic'],
  ['transgress', '违反', 'verb', 'C2', ['academic'], 'academic'],
  ['contravene', '违反', 'verb', 'C2', ['academic', 'government'], 'academic'],
  ['infringe', '侵犯', 'verb', 'C1', ['academic', 'government'], 'academic'],
  ['encapsulate', '概括', 'verb', 'C2', ['academic'], 'academic'],
  ['epitomize', '体现', 'verb', 'C2', ['academic'], 'academic'],
  ['exemplify', '例证', 'verb', 'C1', ['academic'], 'academic'],
  ['typify', '代表', 'verb', 'C2', ['academic'], 'academic'],
  ['characterize', '描述特征', 'verb', 'C1', ['academic'], 'academic'],
];

async function importWords() {
  console.log('Importing additional lexicon words...');
  let created = 0;
  let skipped = 0;

  for (const [lemma, chineseGloss, partOfSpeech, cefrLevel, topicTags, usageScene] of MORE_IELTS) {
    const normalizedLemma = lemma.trim().toLowerCase().replace(/\s+/g, ' ');

    try {
      const existing = await prisma.lexeme.findUnique({
        where: { normalizedLemma_language: { normalizedLemma, language: 'en' } }
      });

      if (existing) {
        // Update with richer data
        await prisma.lexeme.update({
          where: { id: existing.id },
          data: {
            chineseGloss: existing.chineseGloss ?? chineseGloss,
            partOfSpeech: existing.partOfSpeech ?? partOfSpeech,
            cefrLevel: existing.cefrLevel ?? cefrLevel,
            usageSceneTags: usageScene ? JSON.stringify([usageScene]) : existing.usageSceneTags ?? undefined,
            sourceBookType: existing.sourceBookType ?? 'IELTS',
            isCoreBookWord: true,
          }
        });
        skipped++;
      } else {
        await prisma.lexeme.create({
          data: {
            lemma,
            normalizedLemma,
            language: 'en',
            partOfSpeech,
            chineseGloss,
            cefrLevel,
            topicTags: JSON.stringify(topicTags),
            usageSceneTags: usageScene ? JSON.stringify([usageScene]) : null,
            sourceBookType: 'IELTS',
            sourceBookLevel: cefrLevel === 'C2' ? 'advanced' : 'core',
            isCoreBookWord: true,
            rank: 2000 + created
          }
        });
        created++;
      }
    } catch (error) {
      console.error(`Failed: "${lemma}" — ${error.message}`);
    }
  }

  console.log(`Additional words: ${created} created, ${skipped} updated`);
  return { created, skipped };
}

async function main() {
  console.log('=== Lexicon Expansion Seeder ===\n');
  const result = await importWords();
  console.log(`\nDone: ${result.created} new, ${result.skipped} enriched`);
}

main()
  .catch((e) => { console.error(e); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());
