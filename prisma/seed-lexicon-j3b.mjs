import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

// J3b Rapid Expansion: ~350 additional IELTS vocabulary with basic metadata
// Phonetics and examples to be filled via AI batch enrich

const BATCH = [
  // === Education & Learning ===
  ['pedagogy', '教学法', 'noun', 'C2', ['education'], 'academic'],
  ['curriculum', '课程', 'noun', 'B2', ['education'], 'academic'],
  ['syllabus', '教学大纲', 'noun', 'B2', ['education'], 'academic'],
  ['literacy', '读写能力', 'noun', 'B2', ['education', 'society'], 'academic'],
  ['numeracy', '计算能力', 'noun', 'C1', ['education'], 'academic'],
  ['scholarship', '奖学金', 'noun', 'B2', ['education', 'economy'], 'academic'],
  ['dissertation', '学位论文', 'noun', 'C1', ['education'], 'academic'],
  ['thesis', '论文', 'noun', 'B2', ['education'], 'academic'],
  ['undergraduate', '本科生', 'noun', 'B2', ['education'], 'academic'],
  ['postgraduate', '研究生', 'noun', 'B2', ['education'], 'academic'],
  ['tutorial', '辅导课', 'noun', 'B2', ['education'], 'academic'],
  ['seminar', '研讨会', 'noun', 'B2', ['education', 'work'], 'academic'],
  ['lecturer', '讲师', 'noun', 'B2', ['education', 'work'], 'academic'],
  ['faculty', '学院；全体教员', 'noun', 'B2', ['education', 'work'], 'academic'],
  ['alumnus', '校友', 'noun', 'C1', ['education'], 'academic'],
  ['matriculation', '入学', 'noun', 'C2', ['education'], 'academic'],
  ['vocational', '职业的', 'adj', 'B2', ['education', 'work'], 'academic'],
  ['tertiary', '高等的', 'adj', 'C1', ['education'], 'academic'],
  ['compulsory', '义务的', 'adj', 'B2', ['education', 'government'], 'academic'],
  ['tuition', '学费', 'noun', 'B2', ['education', 'economy'], 'academic'],
  ['bursary', '助学金', 'noun', 'C2', ['education', 'economy'], 'academic'],
  ['grant', '拨款；助学金', 'noun', 'B2', ['education', 'government'], 'academic'],
  ['eligibility', '资格', 'noun', 'C1', ['education', 'government'], 'formal'],
  ['enrolment', '入学', 'noun', 'C1', ['education'], 'academic'],
  ['attendance', '出勤', 'noun', 'B2', ['education', 'work'], 'academic'],
  ['truancy', '逃学', 'noun', 'C2', ['education'], 'academic'],
  ['plagiarism', '抄袭', 'noun', 'C1', ['education'], 'academic'],
  ['accreditation', '认证', 'noun', 'C1', ['education', 'government'], 'formal'],
  ['proficiency', '熟练度', 'noun', 'C1', ['education', 'work'], 'academic'],
  ['aptitude', '天资', 'noun', 'C1', ['education', 'work'], 'academic'],

  // === Economy & Business ===
  ['entrepreneur', '企业家', 'noun', 'B2', ['economy', 'work'], 'academic'],
  ['startup', '初创公司', 'noun', 'B2', ['economy', 'technology'], 'speaking'],
  ['merger', '合并', 'noun', 'C1', ['economy'], 'academic'],
  ['acquisition', '收购', 'noun', 'C1', ['economy'], 'academic'],
  ['stakeholder', '利益相关者', 'noun', 'C1', ['economy', 'government'], 'academic'],
  ['shareholder', '股东', 'noun', 'B2', ['economy'], 'academic'],
  ['dividend', '股息', 'noun', 'C1', ['economy'], 'academic'],
  ['portfolio', '投资组合', 'noun', 'C1', ['economy'], 'academic'],
  ['diversification', '多元化', 'noun', 'C1', ['economy'], 'academic'],
  ['volatility', '波动性', 'noun', 'C1', ['economy'], 'academic'],
  ['liquidity', '流动性', 'noun', 'C2', ['economy'], 'academic'],
  ['solvency', '偿付能力', 'noun', 'C2', ['economy'], 'academic'],
  ['bankruptcy', '破产', 'noun', 'C1', ['economy'], 'academic'],
  ['insolvency', '无力偿债', 'noun', 'C2', ['economy'], 'academic'],
  ['fiscal', '财政的', 'adj', 'C1', ['economy', 'government'], 'academic'],
  ['monetary', '货币的', 'adj', 'C1', ['economy', 'government'], 'academic'],
  ['tariff', '关税', 'noun', 'C1', ['economy', 'government'], 'academic'],
  ['subsidy', '补贴', 'noun', 'C1', ['economy', 'government'], 'academic'],
  ['embargo', '禁运', 'noun', 'C2', ['economy', 'government'], 'academic'],
  ['surplus', '盈余', 'noun', 'C1', ['economy'], 'academic'],
  ['deficit', '赤字', 'noun', 'C1', ['economy'], 'academic'],
  ['recession', '衰退', 'noun', 'B2', ['economy'], 'academic'],
  ['inflation', '通货膨胀', 'noun', 'B2', ['economy'], 'academic'],
  ['deflation', '通货紧缩', 'noun', 'C1', ['economy'], 'academic'],
  ['stagnation', '停滞', 'noun', 'C1', ['economy'], 'academic'],
  ['commodity', '商品', 'noun', 'C1', ['economy'], 'academic'],
  ['monopoly', '垄断', 'noun', 'C1', ['economy', 'government'], 'academic'],
  ['oligopoly', '寡头垄断', 'noun', 'C2', ['economy'], 'academic'],
  ['privatisation', '私有化', 'noun', 'C1', ['economy', 'government'], 'academic'],
  ['nationalisation', '国有化', 'noun', 'C1', ['economy', 'government'], 'academic'],

  // === Environment & Climate ===
  ['ecology', '生态学', 'noun', 'C1', ['environment', 'science'], 'academic'],
  ['ecosystem', '生态系统', 'noun', 'B2', ['environment', 'science'], 'academic'],
  ['biodiversity', '生物多样性', 'noun', 'C1', ['environment', 'science'], 'academic'],
  ['deforestation', '森林砍伐', 'noun', 'B2', ['environment'], 'academic'],
  ['desertification', '沙漠化', 'noun', 'C1', ['environment'], 'academic'],
  ['erosion', '侵蚀', 'noun', 'C1', ['environment', 'science'], 'academic'],
  ['conservation', '保护', 'noun', 'B2', ['environment'], 'academic'],
  ['preservation', '维护', 'noun', 'C1', ['environment', 'culture'], 'academic'],
  ['sustainable', '可持续的', 'adj', 'B2', ['environment', 'economy'], 'academic'],
  ['renewable', '可再生的', 'adj', 'B2', ['environment', 'technology'], 'academic'],
  ['carbon footprint', '碳足迹', 'noun', 'B2', ['environment'], 'academic'],
  ['emissions', '排放物', 'noun', 'B2', ['environment', 'science'], 'academic'],
  ['greenhouse', '温室', 'noun', 'B2', ['environment', 'science'], 'academic'],
  ['pollutant', '污染物', 'noun', 'C1', ['environment', 'science'], 'academic'],
  ['contaminant', '污染物', 'noun', 'C1', ['environment', 'health'], 'academic'],
  ['toxin', '毒素', 'noun', 'C1', ['environment', 'health'], 'academic'],
  ['pesticide', '农药', 'noun', 'B2', ['environment', 'health'], 'academic'],
  ['herbicide', '除草剂', 'noun', 'C1', ['environment'], 'academic'],
  ['landfill', '垃圾填埋场', 'noun', 'B2', ['environment'], 'academic'],
  ['incineration', '焚烧', 'noun', 'C1', ['environment'], 'academic'],
  ['composting', '堆肥', 'noun', 'C1', ['environment'], 'academic'],
  ['reclamation', '开垦', 'noun', 'C1', ['environment'], 'academic'],
  ['afforestation', '植树造林', 'noun', 'C2', ['environment'], 'academic'],
  ['wetland', '湿地', 'noun', 'C1', ['environment', 'science'], 'academic'],
  ['watershed', '分水岭', 'noun', 'C2', ['environment', 'science'], 'academic'],
  ['irrigation', '灌溉', 'noun', 'C1', ['environment', 'science'], 'academic'],
  ['drought', '干旱', 'noun', 'B2', ['environment'], 'academic'],
  ['famine', '饥荒', 'noun', 'B2', ['environment', 'society'], 'academic'],
  ['habitat', '栖息地', 'noun', 'B2', ['environment', 'science'], 'academic'],
  ['endangered', '濒危的', 'adj', 'B2', ['environment'], 'academic'],

  // === Technology & Digital ===
  ['algorithm', '算法', 'noun', 'C1', ['technology', 'science'], 'academic'],
  ['artificial intelligence', '人工智能', 'noun', 'B2', ['technology', 'science'], 'academic'],
  ['machine learning', '机器学习', 'noun', 'C1', ['technology', 'science'], 'academic'],
  ['automation', '自动化', 'noun', 'B2', ['technology', 'work'], 'academic'],
  ['robotics', '机器人学', 'noun', 'C1', ['technology', 'science'], 'academic'],
  ['cybersecurity', '网络安全', 'noun', 'C1', ['technology'], 'academic'],
  ['encryption', '加密', 'noun', 'C1', ['technology'], 'academic'],
  ['bandwidth', '带宽', 'noun', 'C1', ['technology'], 'academic'],
  ['latency', '延迟', 'noun', 'C2', ['technology'], 'academic'],
  ['interface', '界面', 'noun', 'B2', ['technology'], 'academic'],
  ['database', '数据库', 'noun', 'B2', ['technology'], 'academic'],
  ['server', '服务器', 'noun', 'B2', ['technology'], 'academic'],
  ['cloud computing', '云计算', 'noun', 'C1', ['technology'], 'academic'],
  ['blockchain', '区块链', 'noun', 'C1', ['technology', 'economy'], 'academic'],
  ['cryptocurrency', '加密货币', 'noun', 'C1', ['technology', 'economy'], 'academic'],
  ['virtual reality', '虚拟现实', 'noun', 'B2', ['technology'], 'academic'],
  ['augmented reality', '增强现实', 'noun', 'C1', ['technology'], 'academic'],
  ['iteration', '迭代', 'noun', 'C1', ['technology', 'science'], 'academic'],
  ['scalability', '可扩展性', 'noun', 'C2', ['technology'], 'academic'],
  ['redundancy', '冗余', 'noun', 'C2', ['technology'], 'academic'],
  ['bandwidth', '带宽', 'noun', 'C1', ['technology'], 'academic'],
  ['compatibility', '兼容性', 'noun', 'C1', ['technology'], 'academic'],
  ['obsolete', '过时的', 'adj', 'C1', ['technology'], 'academic'],
  ['state-of-the-art', '最先进的', 'adj', 'C1', ['technology'], 'academic'],
  ['cutting-edge', '前沿的', 'adj', 'C1', ['technology'], 'academic'],
  ['breakthrough', '突破', 'noun', 'B2', ['technology', 'science'], 'academic'],
  ['patent', '专利', 'noun', 'C1', ['technology', 'economy'], 'academic'],
  ['prototype', '原型', 'noun', 'C1', ['technology', 'science'], 'academic'],
  ['deployment', '部署', 'noun', 'C1', ['technology'], 'academic'],
  ['integration', '整合', 'noun', 'C1', ['technology', 'economy'], 'academic'],

  // === Society & Demographics ===
  ['demographics', '人口统计', 'noun', 'C1', ['society', 'government'], 'academic'],
  ['census', '人口普查', 'noun', 'C1', ['government', 'society'], 'academic'],
  ['cohort', '同组人群', 'noun', 'C2', ['society', 'science'], 'academic'],
  ['migration', '迁移', 'noun', 'B2', ['society', 'government'], 'academic'],
  ['immigration', '移民入境', 'noun', 'B2', ['society', 'government'], 'academic'],
  ['emigration', '移民出境', 'noun', 'C1', ['society', 'government'], 'academic'],
  ['asylum', '庇护', 'noun', 'C1', ['government', 'society'], 'academic'],
  ['refugee', '难民', 'noun', 'B2', ['society', 'government'], 'academic'],
  ['displaced', '流离失所的', 'adj', 'C1', ['society'], 'academic'],
  ['integration', '融合', 'noun', 'C1', ['society', 'government'], 'academic'],
  ['assimilation', '同化', 'noun', 'C2', ['society'], 'academic'],
  ['multicultural', '多元文化的', 'adj', 'C1', ['society', 'culture'], 'academic'],
  ['diversity', '多样性', 'noun', 'B2', ['society', 'work'], 'academic'],
  ['inclusion', '包容', 'noun', 'C1', ['society', 'work'], 'academic'],
  ['discrimination', '歧视', 'noun', 'B2', ['society', 'government'], 'academic'],
  ['segregation', '隔离', 'noun', 'C1', ['society', 'government'], 'academic'],
  ['marginalised', '被边缘化的', 'adj', 'C1', ['society'], 'academic'],
  ['vulnerable', '弱势的', 'adj', 'B2', ['society', 'health'], 'academic'],
  ['inequality', '不平等', 'noun', 'B2', ['society', 'economy'], 'academic'],
  ['disparity', '差距', 'noun', 'C1', ['society', 'economy'], 'academic'],
  ['affluent', '富裕的', 'adj', 'C1', ['society', 'economy'], 'academic'],
  ['impoverished', '贫困的', 'adj', 'C1', ['society', 'economy'], 'academic'],
  ['deprivation', '匮乏', 'noun', 'C1', ['society', 'economy'], 'academic'],
  ['stratification', '分层', 'noun', 'C2', ['society'], 'academic'],
  ['upward mobility', '向上流动', 'noun', 'C1', ['society', 'economy'], 'academic'],
  ['welfare', '福利', 'noun', 'B2', ['society', 'government'], 'academic'],
  ['pensioner', '领取养老金者', 'noun', 'B2', ['society', 'economy'], 'academic'],
  ['beneficiary', '受益者', 'noun', 'C1', ['society', 'government'], 'academic'],
  ['demographic shift', '人口结构变化', 'noun', 'C1', ['society'], 'academic'],
  ['ageing population', '老龄化人口', 'noun', 'B2', ['society', 'government'], 'academic'],

  // === Government & Politics ===
  ['bureaucracy', '官僚体制', 'noun', 'C1', ['government'], 'academic'],
  ['referendum', '公投', 'noun', 'C1', ['government'], 'academic'],
  ['coalition', '联盟', 'noun', 'C1', ['government'], 'academic'],
  ['cabinet', '内阁', 'noun', 'C1', ['government'], 'academic'],
  ['parliament', '议会', 'noun', 'B2', ['government'], 'academic'],
  ['senate', '参议院', 'noun', 'C1', ['government'], 'academic'],
  ['congress', '国会', 'noun', 'B2', ['government'], 'academic'],
  ['executive', '行政的', 'adj', 'C1', ['government', 'work'], 'academic'],
  ['legislative', '立法的', 'adj', 'C1', ['government'], 'academic'],
  ['judicial', '司法的', 'adj', 'C1', ['government'], 'academic'],
  ['ratify', '批准', 'verb', 'C1', ['government'], 'academic'],
  ['veto', '否决', 'verb', 'C1', ['government'], 'academic'],
  ['amend', '修改', 'verb', 'C1', ['government'], 'academic'],
  ['abolish', '废除', 'verb', 'C1', ['government'], 'academic'],
  ['mandate', '授权', 'noun', 'C1', ['government'], 'academic'],
  ['constituency', '选区', 'noun', 'C1', ['government'], 'academic'],
  ['lobbying', '游说', 'noun', 'C1', ['government'], 'academic'],
  ['grassroots', '基层的', 'adj', 'C2', ['government', 'society'], 'academic'],
  ['bilateral', '双边的', 'adj', 'C1', ['government'], 'academic'],
  ['multilateral', '多边的', 'adj', 'C2', ['government'], 'academic'],
  ['diplomacy', '外交', 'noun', 'C1', ['government'], 'academic'],
  ['ambassador', '大使', 'noun', 'B2', ['government'], 'academic'],
  ['embassy', '大使馆', 'noun', 'B2', ['government'], 'academic'],
  ['consulate', '领事馆', 'noun', 'C1', ['government'], 'academic'],
  ['extradition', '引渡', 'noun', 'C2', ['government'], 'academic'],
  ['sanctions', '制裁', 'noun', 'C1', ['government', 'economy'], 'academic'],
  ['treaty', '条约', 'noun', 'C1', ['government'], 'academic'],
  ['convention', '公约', 'noun', 'C1', ['government'], 'academic'],
  ['protocol', '协议', 'noun', 'C1', ['government'], 'academic'],
  ['accord', '协议', 'noun', 'C2', ['government'], 'academic'],

  // === Abstract & Academic (IELTS Writing) ===
  ['implication', '影响；含义', 'noun', 'B2', ['academic'], 'academic'],
  ['connotation', '内涵', 'noun', 'C2', ['academic'], 'academic'],
  ['deviation', '偏离', 'noun', 'C1', ['academic'], 'academic'],
  ['discrepancy', '差异', 'noun', 'C1', ['academic'], 'academic'],
  ['anomaly', '异常', 'noun', 'C1', ['academic'], 'academic'],
  ['ambiguity', '模糊', 'noun', 'C1', ['academic'], 'academic'],
  ['contradiction', '矛盾', 'noun', 'C1', ['academic'], 'academic'],
  ['dilemma', '困境', 'noun', 'C1', ['academic'], 'academic'],
  ['paradox', '悖论', 'noun', 'C1', ['academic'], 'academic'],
  ['conundrum', '难题', 'noun', 'C2', ['academic'], 'academic'],
  ['constraint', '约束', 'noun', 'C1', ['academic'], 'academic'],
  ['criterion', '标准', 'noun', 'C1', ['academic'], 'academic'],
  ['benchmark', '基准', 'noun', 'C1', ['academic', 'economy'], 'academic'],
  ['threshold', '门槛', 'noun', 'C1', ['academic'], 'academic'],
  ['milestone', '里程碑', 'noun', 'C1', ['academic'], 'academic'],
  ['trajectory', '轨迹', 'noun', 'C1', ['academic'], 'academic'],
  ['momentum', '势头', 'noun', 'C1', ['academic'], 'academic'],
  ['magnitude', '巨大；重要性', 'noun', 'C1', ['academic'], 'academic'],
  ['scale', '规模', 'noun', 'B2', ['academic'], 'academic'],
  ['scope', '范围', 'noun', 'B2', ['academic', 'work'], 'academic'],
  ['extent', '程度', 'noun', 'B2', ['academic'], 'academic'],
  ['dimension', '维度', 'noun', 'C1', ['academic'], 'academic'],
  ['aspect', '方面', 'noun', 'B2', ['academic'], 'academic'],
  ['facet', '面', 'noun', 'C2', ['academic'], 'academic'],
  ['perspective', '角度', 'noun', 'B2', ['academic'], 'academic'],
  ['standpoint', '立场', 'noun', 'C1', ['academic'], 'academic'],
  ['outlook', '前景；观点', 'noun', 'C1', ['academic'], 'academic'],
  ['sentiment', '情绪', 'noun', 'C1', ['academic', 'media'], 'academic'],
  ['consensus', '共识', 'noun', 'C1', ['academic', 'government'], 'academic'],
  ['concession', '让步', 'noun', 'C1', ['academic'], 'academic'],

  // === More Verbs for IELTS Writing ===
  ['mitigate', '减轻', 'verb', 'C1', ['academic', 'environment'], 'academic'],
  ['alleviate', '缓解', 'verb', 'C1', ['academic', 'health'], 'academic'],
  ['exacerbate', '加剧', 'verb', 'C2', ['academic'], 'academic'],
  ['aggravate', '加重', 'verb', 'C1', ['academic'], 'academic'],
  ['deteriorate', '恶化', 'verb', 'C1', ['academic'], 'academic'],
  ['ameliorate', '改善', 'verb', 'C2', ['academic'], 'academic'],
  ['rectify', '纠正', 'verb', 'C1', ['academic'], 'academic'],
  ['remedy', '补救', 'verb', 'C1', ['academic'], 'academic'],
  ['redress', '纠正', 'verb', 'C2', ['academic'], 'academic'],
  ['counteract', '抵消', 'verb', 'C1', ['academic'], 'academic'],
  ['neutralise', '中和', 'verb', 'C1', ['academic'], 'academic'],
  ['offset', '抵消', 'verb', 'C1', ['academic', 'economy'], 'academic'],
  ['supplement', '补充', 'verb', 'C1', ['academic'], 'academic'],
  ['augment', '增加', 'verb', 'C2', ['academic'], 'academic'],
  ['amplify', '放大', 'verb', 'C1', ['academic'], 'academic'],
  ['magnify', '放大', 'verb', 'C1', ['academic'], 'academic'],
  ['diminish', '减少', 'verb', 'C1', ['academic'], 'academic'],
  ['deplete', '耗尽', 'verb', 'C1', ['academic', 'environment'], 'academic'],
  ['exhaust', '耗尽', 'verb', 'C1', ['academic'], 'academic'],
  ['dwindle', '逐渐减少', 'verb', 'C1', ['academic'], 'academic'],
  ['fluctuate', '波动', 'verb', 'C1', ['academic'], 'academic'],
  ['oscillate', '振荡', 'verb', 'C2', ['academic'], 'academic'],
  ['stabilise', '稳定', 'verb', 'C1', ['academic', 'economy'], 'academic'],
  ['consolidate', '巩固', 'verb', 'C1', ['academic'], 'academic'],
  ['reinforce', '加强', 'verb', 'C1', ['academic'], 'academic'],
  ['bolster', '支持；加强', 'verb', 'C2', ['academic'], 'academic'],
  ['undermine', '削弱', 'verb', 'C1', ['academic'], 'academic'],
  ['jeopardise', '危害', 'verb', 'C1', ['academic'], 'academic'],
  ['compromise', '妥协；损害', 'verb', 'C1', ['academic'], 'academic'],
  ['impede', '阻碍', 'verb', 'C1', ['academic'], 'academic'],
];

async function importJ3b() {
  console.log(`\n[J3b] Importing ${BATCH.length} rapid-expansion words...\n`);

  let created = 0;
  let skipped = 0;

  for (const [lemma, chineseGloss, partOfSpeech, cefrLevel, topicTags, sceneTag] of BATCH) {
    const normalizedLemma = lemma.toLowerCase().trim();

    const existing = await prisma.lexeme.findUnique({
      where: { normalizedLemma_language: { normalizedLemma, language: 'en' } }
    });

    if (existing) {
      const updates = {};
      if (!existing.chineseGloss && chineseGloss) updates.chineseGloss = chineseGloss;
      if (!existing.cefrLevel && cefrLevel) updates.cefrLevel = cefrLevel;
      if (!existing.partOfSpeech && partOfSpeech) updates.partOfSpeech = partOfSpeech;
      if (!existing.topicTags && topicTags) updates.topicTags = JSON.stringify(topicTags);
      if (!existing.usageSceneTags && sceneTag) updates.usageSceneTags = JSON.stringify([sceneTag]);
      if (!existing.isCoreBookWord) updates.isCoreBookWord = true;
      if (!existing.sourceBookType) updates.sourceBookType = 'IELTS';

      if (Object.keys(updates).length > 0) {
        await prisma.lexeme.update({ where: { id: existing.id }, data: updates });
      }
      skipped++;
    } else {
      await prisma.lexeme.create({
        data: {
          lemma,
          normalizedLemma,
          language: 'en',
          partOfSpeech: partOfSpeech ?? null,
          chineseGloss: chineseGloss ?? null,
          cefrLevel: cefrLevel ?? null,
          topicTags: topicTags ? JSON.stringify(topicTags) : null,
          usageSceneTags: sceneTag ? JSON.stringify([sceneTag]) : null,
          sourceBookType: 'IELTS',
          isCoreBookWord: true,
        }
      });
      created++;
    }

    if ((created + skipped) % 50 === 0) {
      console.log(`  ${created + skipped}/${BATCH.length} processed (${created} new, ${skipped} existing)`);
    }
  }

  console.log(`\n[J3b] Done: ${created} created, ${skipped} existing/updated.\n`);
}

importJ3b()
  .then(async () => {
    await prisma.$disconnect();
    console.log('[J3b] Disconnected.');
  })
  .catch(async (e) => {
    console.error('[J3b] Error:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
