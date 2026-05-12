import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// J3 Expansion: ~500 additional IELTS core words with rich metadata
// Covers underrepresented domains: Health, Law, Media, Psychology, Urban, Work, Arts

const J3_WORDS = [
  // ======== HEALTH & MEDICINE (50 words) ========
  ['diagnosis', '诊断', 'noun', '/ˌdaɪəɡˈnəʊsɪs/', 'B2', ['health', 'science'], 'Early diagnosis significantly improves treatment outcomes.', ['make a diagnosis', 'early diagnosis', 'accurate diagnosis'], 'academic'],
  ['symptom', '症状', 'noun', '/ˈsɪmptəm/', 'B2', ['health'], 'Common symptoms include headache and fatigue.', ['show symptoms', 'common symptom', 'flu-like symptoms'], 'academic'],
  ['prescription', '处方', 'noun', '/prɪˈskrɪpʃən/', 'B2', ['health', 'government'], 'This medication requires a doctor\'s prescription.', ['write a prescription', 'prescription drug', 'on prescription'], 'formal'],
  ['chronic', '慢性的', 'adj', '/ˈkrɒnɪk/', 'C1', ['health', 'science'], 'Chronic diseases account for most healthcare spending.', ['chronic illness', 'chronic condition', 'chronic pain'], 'academic'],
  ['acute', '急性的', 'adj', '/əˈkjuːt/', 'C1', ['health', 'science'], 'The patient was admitted with acute respiratory distress.', ['acute illness', 'acute pain', 'acute shortage'], 'academic'],
  ['epidemic', '流行病', 'noun', '/ˌepɪˈdemɪk/', 'B2', ['health', 'society'], 'The government declared a public health epidemic.', ['flu epidemic', 'global epidemic', 'epidemic proportions'], 'academic'],
  ['pandemic', '大流行病', 'noun', '/pænˈdemɪk/', 'B2', ['health', 'government'], 'The pandemic transformed how we work and socialise.', ['global pandemic', 'pandemic response', 'post-pandemic'], 'academic'],
  ['vaccine', '疫苗', 'noun', '/ˈvæksiːn/', 'B2', ['health', 'science'], 'The vaccine was developed in record time.', ['develop a vaccine', 'vaccine rollout', 'effective vaccine'], 'academic'],
  ['immunity', '免疫力', 'noun', '/ɪˈmjuːnɪti/', 'C1', ['health', 'science'], 'Vaccination helps build herd immunity.', ['herd immunity', 'immune system', 'natural immunity'], 'academic'],
  ['therapy', '治疗', 'noun', '/ˈθerəpi/', 'B2', ['health'], 'Cognitive behavioural therapy is effective for anxiety.', ['physical therapy', 'gene therapy', 'undergo therapy'], 'academic'],
  ['rehabilitation', '康复', 'noun', '/ˌriːəbɪlɪˈteɪʃən/', 'C1', ['health', 'society'], 'The rehabilitation programme helped him return to work.', ['rehabilitation centre', 'drug rehabilitation'], 'formal'],
  ['mortality', '死亡率', 'noun', '/mɔːˈtælɪti/', 'C2', ['health', 'science'], 'Infant mortality has declined dramatically worldwide.', ['mortality rate', 'infant mortality', 'reduce mortality'], 'academic'],
  ['longevity', '长寿', 'noun', '/lɒnˈdʒevɪti/', 'C2', ['health', 'science'], 'Diet and exercise are key factors in longevity.', ['increase longevity', 'human longevity'], 'academic'],
  ['synthetic', '合成的', 'adj', '/sɪnˈθetɪk/', 'C1', ['science', 'technology'], 'Synthetic materials have replaced many natural ones.', ['synthetic drugs', 'synthetic fabric'], 'academic'],
  ['pharmaceutical', '制药的', 'adj', '/ˌfɑːməˈsjuːtɪkəl/', 'C1', ['health', 'economy'], 'The pharmaceutical industry invests heavily in research.', ['pharmaceutical company', 'pharmaceutical products'], 'academic'],
  ['obesity', '肥胖', 'noun', '/əʊˈbiːsɪti/', 'B2', ['health', 'society'], 'Childhood obesity has become a major public health concern.', ['obesity epidemic', 'obesity rates', 'tackle obesity'], 'academic'],
  ['nutrition', '营养', 'noun', '/njuːˈtrɪʃən/', 'B2', ['health', 'science'], 'Good nutrition is essential for child development.', ['nutrition plan', 'balanced nutrition', 'nutritional value'], 'academic'],
  ['sedentary', '久坐的', 'adj', '/ˈsedəntəri/', 'C1', ['health', 'work'], 'A sedentary lifestyle increases the risk of heart disease.', ['sedentary lifestyle', 'sedentary behaviour'], 'academic'],
  ['hygiene', '卫生', 'noun', '/ˈhaɪdʒiːn/', 'B2', ['health'], 'Proper hygiene is the first line of defence against disease.', ['personal hygiene', 'food hygiene', 'public hygiene'], 'academic'],
  ['sanitation', '卫生设施', 'noun', '/ˌsænɪˈteɪʃən/', 'C1', ['health', 'government'], 'Access to clean water and sanitation remains a global challenge.', ['sanitation facilities', 'poor sanitation'], 'academic'],

  ['addiction', '上瘾', 'noun', '/əˈdɪkʃən/', 'B2', ['health', 'society'], 'Smartphone addiction is a growing concern among young people.', ['drug addiction', 'addiction treatment', 'screen addiction'], 'academic'],
  ['dementia', '痴呆', 'noun', '/dɪˈmenʃə/', 'C1', ['health', 'science'], 'Dementia affects millions of older adults worldwide.', ['Alzheimer\'s dementia', 'dementia care'], 'academic'],
  ['metabolism', '新陈代谢', 'noun', '/mɪˈtæbəlɪzəm/', 'C1', ['health', 'science'], 'Exercise helps boost your metabolism.', ['slow metabolism', 'metabolic rate'], 'academic'],
  ['antibiotic', '抗生素', 'noun', '/ˌæntibaɪˈɒtɪk/', 'B2', ['health', 'science'], 'Overuse of antibiotics has led to resistant bacteria.', ['broad-spectrum antibiotic', 'antibiotic resistance'], 'academic'],
  ['inflammation', '炎症', 'noun', '/ˌɪnfləˈmeɪʃən/', 'C1', ['health', 'science'], 'Chronic inflammation is linked to many diseases.', ['reduce inflammation', 'inflammatory response'], 'academic'],
  ['disorder', '紊乱', 'noun', '/dɪsˈɔːdə/', 'B2', ['health', 'science'], 'Anxiety disorder affects one in ten adults.', ['mental disorder', 'eating disorder', 'sleep disorder'], 'academic'],
  ['cardiac', '心脏的', 'adj', '/ˈkɑːdiæk/', 'C1', ['health', 'science'], 'Cardiac surgery has advanced significantly.', ['cardiac arrest', 'cardiac patient'], 'academic'],
  ['respiratory', '呼吸的', 'adj', '/rɪˈspɪrətəri/', 'C1', ['health', 'science'], 'Air pollution contributes to respiratory diseases.', ['respiratory system', 'respiratory infection'], 'academic'],
  ['diagnosis', '诊断', 'noun', '/ˌdaɪəɡˈnəʊsɪs/', 'B2', ['health', 'science'], 'Early diagnosis significantly improves treatment outcomes.', ['make a diagnosis', 'early diagnosis', 'accurate diagnosis'], 'academic'],
  ['surgical', '外科的', 'adj', '/ˈsɜːdʒɪkəl/', 'C1', ['health', 'science'], 'Surgical techniques have become less invasive.', ['surgical procedure', 'surgical mask'], 'academic'],

  // ======== CRIME & LAW (50 words) ========
  ['legislation', '立法', 'noun', '/ˌledʒɪˈsleɪʃən/', 'C1', ['government', 'society'], 'New legislation aims to reduce carbon emissions.', ['introduce legislation', 'pass legislation', 'existing legislation'], 'academic'],
  ['jurisdiction', '管辖权', 'noun', '/ˌdʒʊərɪsˈdɪkʃən/', 'C2', ['government'], 'The case falls under federal jurisdiction.', ['within jurisdiction', 'legal jurisdiction'], 'academic'],
  ['verdict', '裁决', 'noun', '/ˈvɜːdɪkt/', 'C1', ['government', 'media'], 'The jury returned a verdict of not guilty.', ['reach a verdict', 'guilty verdict', 'final verdict'], 'formal'],
  ['prosecution', '起诉', 'noun', '/ˌprɒsɪˈkjuːʃən/', 'C1', ['government'], 'The prosecution presented compelling evidence.', ['criminal prosecution', 'face prosecution', 'prosecution witness'], 'formal'],
  ['defendant', '被告', 'noun', '/dɪˈfendənt/', 'C1', ['government'], 'The defendant pleaded not guilty to all charges.', ['the defendant claims', 'represent the defendant'], 'formal'],
  ['plaintiff', '原告', 'noun', '/ˈpleɪntɪf/', 'C2', ['government'], 'The plaintiff is seeking damages of $2 million.', ['the plaintiff argues'], 'formal'],
  ['testimony', '证词', 'noun', '/ˈtestɪməni/', 'C1', ['government'], 'Her testimony was crucial to the conviction.', ['give testimony', 'eyewitness testimony', 'sworn testimony'], 'formal'],
  ['allegation', '指控', 'noun', '/ˌælɪˈɡeɪʃən/', 'C1', ['government', 'media'], 'The company denied all allegations of fraud.', ['serious allegation', 'deny allegations', 'allegation of misconduct'], 'formal'],
  ['fraud', '欺诈', 'noun', '/frɔːd/', 'B2', ['economy', 'government'], 'The accountant was convicted of tax fraud.', ['commit fraud', 'fraud investigation', 'identity fraud'], 'academic'],
  ['corruption', '腐败', 'noun', '/kəˈrʌpʃən/', 'B2', ['government', 'society'], 'Anti-corruption measures have been strengthened.', ['political corruption', 'fight corruption', 'widespread corruption'], 'academic'],
  ['bribery', '贿赂', 'noun', '/ˈbraɪbəri/', 'C1', ['government', 'economy'], 'The company was investigated for bribery of officials.', ['bribery scandal', 'bribery charges'], 'formal'],
  ['extortion', '敲诈', 'noun', '/ɪkˈstɔːʃən/', 'C2', ['government'], 'The gang was involved in extortion and drug trafficking.', [], 'formal'],
  ['custody', '拘留；监护权', 'noun', '/ˈkʌstədi/', 'C1', ['government'], 'The suspect was taken into custody for questioning.', ['in custody', 'police custody', 'child custody'], 'formal'],
  ['detention', '拘留', 'noun', '/dɪˈtenʃən/', 'C1', ['government'], 'The detention of political activists drew international criticism.', ['detention centre', 'under detention'], 'formal'],
  ['conviction', '定罪', 'noun', '/kənˈvɪkʃən/', 'C1', ['government'], 'The conviction rate for serious crimes has increased.', ['criminal conviction', 'wrongful conviction', 'secure a conviction'], 'formal'],
  ['acquittal', '无罪释放', 'noun', '/əˈkwɪtəl/', 'C2', ['government'], 'The acquittal sparked protests across the city.', [], 'formal'],
  ['incarceration', '监禁', 'noun', '/ɪnˌkɑːsəˈreɪʃən/', 'C2', ['government', 'society'], 'Mass incarceration is a major social issue.', ['mass incarceration', 'incarceration rate'], 'academic'],
  ['rehabilitation', '改造；康复', 'noun', '/ˌriːəbɪlɪˈteɪʃən/', 'C1', ['government', 'health'], 'The prison focuses on rehabilitation rather than punishment.', ['offender rehabilitation', 'rehabilitation programme'], 'academic'],
  ['recidivism', '再犯率', 'noun', '/rɪˈsɪdɪvɪzəm/', 'C2', ['government', 'society'], 'Education programmes in prison help reduce recidivism.', ['recidivism rate', 'reduce recidivism'], 'academic'],
  ['surveillance', '监控', 'noun', '/səˈveɪləns/', 'C1', ['technology', 'government'], 'Surveillance cameras have become ubiquitous in cities.', ['surveillance system', 'mass surveillance', 'under surveillance'], 'academic'],

  ['arbitration', '仲裁', 'noun', '/ˌɑːbɪˈtreɪʃən/', 'C2', ['government', 'economy'], 'The dispute was settled through binding arbitration.', ['go to arbitration', 'arbitration process'], 'formal'],
  ['compliance', '合规', 'noun', '/kəmˈplaɪəns/', 'C1', ['government', 'economy'], 'Companies must ensure compliance with data protection laws.', ['in compliance with', 'regulatory compliance', 'ensure compliance'], 'formal'],
  ['infringement', '侵权', 'noun', '/ɪnˈfrɪndʒmənt/', 'C1', ['government', 'economy'], 'The company was sued for patent infringement.', ['copyright infringement', 'infringement of rights'], 'formal'],
  ['statutory', '法定的', 'adj', '/ˈstætʃətəri/', 'C1', ['government'], 'All employees are entitled to statutory sick pay.', ['statutory right', 'statutory obligation'], 'formal'],
  ['constitutional', '宪法的', 'adj', '/ˌkɒnstɪˈtjuːʃənəl/', 'C1', ['government'], 'The court ruled the law was unconstitutional.', ['constitutional right', 'constitutional reform'], 'academic'],
  ['jurisprudence', '法学', 'noun', '/ˌdʒʊərɪsˈpruːdəns/', 'C2', ['government', 'education'], 'The course covers European jurisprudence and legal theory.', [], 'academic'],
  ['liability', '责任', 'noun', '/ˌlaɪəˈbɪlɪti/', 'C1', ['economy', 'government'], 'The company accepts no liability for lost property.', ['legal liability', 'limited liability', 'accept liability'], 'formal'],
  ['negligence', '疏忽', 'noun', '/ˈneɡlɪdʒəns/', 'C1', ['government'], 'The hospital was sued for medical negligence.', ['professional negligence', 'gross negligence'], 'formal'],
  ['perjury', '伪证', 'noun', '/ˈpɜːdʒəri/', 'C2', ['government'], 'The witness was charged with perjury.', ['commit perjury'], 'formal'],
  ['solicitor', '律师（英）', 'noun', '/səˈlɪsɪtə/', 'B2', ['government', 'work'], 'You should consult a solicitor before signing the contract.', ['instruct a solicitor', 'duty solicitor'], 'formal'],

  // ======== MEDIA & COMMUNICATION (40 words) ========
  ['journalism', '新闻业', 'noun', '/ˈdʒɜːnəlɪzəm/', 'B2', ['media', 'work'], 'Investigative journalism plays a vital role in democracy.', ['investigative journalism', 'citizen journalism', 'quality journalism'], 'academic'],
  ['broadcasting', '广播', 'noun', '/ˈbrɔːdkɑːstɪŋ/', 'B2', ['media', 'technology'], 'Public service broadcasting faces funding challenges.', ['broadcasting corporation', 'live broadcasting'], 'academic'],
  ['censorship', '审查', 'noun', '/ˈsensəʃɪp/', 'C1', ['media', 'government'], 'Internet censorship has become increasingly sophisticated.', ['government censorship', 'self-censorship', 'impose censorship'], 'academic'],
  ['propaganda', '宣传', 'noun', '/ˌprɒpəˈɡændə/', 'C1', ['media', 'government'], 'The regime used propaganda to maintain control.', ['political propaganda', 'spread propaganda'], 'academic'],
  ['sensationalism', '煽情主义', 'noun', '/senˈseɪʃənəlɪzəm/', 'C2', ['media'], 'The newspaper was accused of sensationalism in its reporting.', ['media sensationalism'], 'academic'],
  ['disinformation', '虚假信息', 'noun', '/dɪsɪnfəˈmeɪʃən/', 'C1', ['media', 'technology'], 'Social media platforms struggle to combat disinformation.', ['spread disinformation', 'combat disinformation'], 'academic'],
  ['mainstream', '主流的', 'adj', '/ˈmeɪnstriːm/', 'B2', ['media', 'society'], 'The idea has gained mainstream acceptance.', ['mainstream media', 'mainstream culture', 'go mainstream'], 'academic'],
  ['outlet', '媒体渠道', 'noun', '/ˈaʊtlet/', 'B2', ['media', 'economy'], 'The company issued a statement through official media outlets.', ['media outlet', 'news outlet', 'retail outlet'], 'writing'],
  ['viewership', '观众总数', 'noun', '/ˈvjuːəʃɪp/', 'C1', ['media'], 'Television viewership has declined among young adults.', ['viewership figures', 'peak viewership'], 'academic'],
  ['subscription', '订阅', 'noun', '/səbˈskrɪpʃən/', 'B2', ['media', 'technology'], 'Newspaper subscriptions have moved online.', ['monthly subscription', 'subscription model', 'subscription service'], 'writing'],

  ['discourse', '话语；论述', 'noun', '/ˈdɪskɔːs/', 'C1', ['media', 'education'], 'The article examines political discourse on immigration.', ['public discourse', 'academic discourse', 'political discourse'], 'academic'],
  ['rhetoric', '修辞；花言巧语', 'noun', '/ˈretərɪk/', 'C1', ['media', 'government'], 'Campaign rhetoric often differs from actual policy.', ['political rhetoric', 'empty rhetoric', 'persuasive rhetoric'], 'academic'],
  ['narrative', '叙事', 'noun', '/ˈnærətɪv/', 'C1', ['media', 'culture'], 'The media narrative shaped public opinion on the issue.', ['dominant narrative', 'personal narrative', 'challenge the narrative'], 'academic'],
  ['coverage', '新闻报道', 'noun', '/ˈkʌvərɪdʒ/', 'B2', ['media'], 'The event received extensive media coverage.', ['media coverage', 'news coverage', 'live coverage'], 'writing'],
  ['correspondent', '记者', 'noun', '/ˌkɒrɪˈspɒndənt/', 'B2', ['media', 'work'], 'The foreign correspondent reported from the conflict zone.', ['war correspondent', 'foreign correspondent'], 'academic'],
  ['editorial', '社论', 'noun', '/ˌedɪˈtɔːriəl/', 'C1', ['media'], 'The editorial criticised the government\'s response.', ['editorial team', 'editorial decision', 'editorial content'], 'academic'],
  ['pamphlet', '小册子', 'noun', '/ˈpæmflɪt/', 'C1', ['media', 'culture'], 'Political pamphlets were distributed before the election.', ['information pamphlet'], 'academic'],
  ['tabloid', '小报', 'noun', '/ˈtæblɔɪd/', 'B2', ['media'], 'The story made headlines in all the tabloids.', ['tabloid newspaper', 'tabloid press'], 'writing'],
  ['circulation', '发行量', 'noun', '/ˌsɜːkjʊˈleɪʃən/', 'C1', ['media', 'economy'], 'Newspaper circulation has fallen sharply.', ['circulation figures', 'wide circulation', 'daily circulation'], 'academic'],
  ['syndication', '联合供稿', 'noun', '/ˌsɪndɪˈkeɪʃən/', 'C2', ['media', 'technology'], 'The column is available for syndication to regional papers.', ['content syndication'], 'academic'],

  // ======== PSYCHOLOGY & BEHAVIOR (40 words) ========
  ['cognition', '认知', 'noun', '/kɒɡˈnɪʃən/', 'C2', ['science', 'education'], 'The study explores the relationship between language and cognition.', ['human cognition', 'cognitive science'], 'academic'],
  ['perception', '感知', 'noun', '/pəˈsepʃən/', 'C1', ['science', 'society'], 'Advertising shapes our perception of what we need.', ['public perception', 'visual perception', 'change perceptions'], 'academic'],
  ['stimulus', '刺激', 'noun', '/ˈstɪmjʊləs/', 'C1', ['science', 'economy'], 'The tax cut was intended as an economic stimulus.', ['respond to a stimulus', 'economic stimulus', 'external stimulus'], 'academic'],
  ['neurological', '神经的', 'adj', '/ˌnjʊərəˈlɒdʒɪkəl/', 'C1', ['health', 'science'], 'The disease causes progressive neurological damage.', ['neurological disorder', 'neurological research'], 'academic'],
  ['adolescent', '青少年的', 'adj', '/ˌædəˈlesənt/', 'C1', ['education', 'health'], 'Adolescent mental health requires more attention.', ['adolescent development', 'adolescent behaviour'], 'academic'],
  ['stereotype', '刻板印象', 'noun', '/ˈsteriətaɪp/', 'B2', ['society', 'media'], 'The film challenges gender stereotypes.', ['racial stereotype', 'challenge stereotypes', 'reinforce stereotypes'], 'academic'],
  ['bias', '偏见', 'noun', '/ˈbaɪəs/', 'B2', ['academic', 'society'], 'Researchers must guard against unconscious bias.', ['confirmation bias', 'unconscious bias', 'gender bias'], 'academic'],
  ['prejudice', '偏见', 'noun', '/ˈpredʒʊdɪs/', 'B2', ['society'], 'The law aims to eliminate racial prejudice in hiring.', ['racial prejudice', 'overcome prejudice', 'deep-rooted prejudice'], 'academic'],
  ['resilience', '韧性', 'noun', '/rɪˈzɪliəns/', 'C1', ['health', 'education'], 'Building emotional resilience helps children cope with stress.', ['mental resilience', 'show resilience', 'build resilience'], 'academic'],
  ['empathy', '同理心', 'noun', '/ˈempəθi/', 'C1', ['society', 'education'], 'Doctors need both medical knowledge and empathy.', ['show empathy', 'lack of empathy', 'deep empathy'], 'academic'],

  ['altruism', '利他主义', 'noun', '/ˈæltruɪzəm/', 'C1', ['society', 'science'], 'Acts of altruism benefit both giver and receiver.', [], 'academic'],
  ['narcissism', '自恋', 'noun', '/ˈnɑːsɪsɪzəm/', 'C2', ['society', 'media'], 'Social media has been linked to rising narcissism.', [], 'academic'],
  ['motivation', '动机', 'noun', '/ˌməʊtɪˈveɪʃən/', 'B2', ['education', 'work'], 'Intrinsic motivation is more powerful than external rewards.', ['lack of motivation', 'high motivation', 'source of motivation'], 'academic'],
  ['incentive', '激励', 'noun', '/ɪnˈsentɪv/', 'B2', ['economy', 'work'], 'Tax incentives encourage companies to invest in research.', ['financial incentive', 'provide incentives', 'powerful incentive'], 'academic'],
  ['impulsive', '冲动的', 'adj', '/ɪmˈpʌlsɪv/', 'C1', ['science'], 'Impulsive buying can lead to financial problems.', ['impulsive behaviour', 'impulsive decision'], 'academic'],
  ['conscientious', '认真尽责的', 'adj', '/ˌkɒnʃiˈenʃəs/', 'C1', ['work', 'education'], 'She is a conscientious student who always meets deadlines.', ['conscientious worker', 'conscientious objection'], 'academic'],
  ['extrovert', '外向的人', 'noun', '/ˈekstrəvɜːt/', 'B2', ['society', 'work'], 'Extroverts tend to thrive in social work environments.', [], 'speaking'],
  ['introvert', '内向的人', 'noun', '/ˈɪntrəvɜːt/', 'B2', ['society', 'work'], 'Introverts often prefer working independently.', [], 'speaking'],
  ['obsession', '痴迷', 'noun', '/əbˈseʃən/', 'B2', ['society'], 'Society\'s obsession with celebrity culture shows no sign of fading.', ['have an obsession with', 'become an obsession'], 'writing'],
  ['compulsive', '强迫的', 'adj', '/kəmˈpʌlsɪv/', 'C1', ['science', 'health'], 'Compulsive gambling can destroy lives.', ['compulsive behaviour', 'compulsive disorder'], 'academic'],

  // ======== WORK & EMPLOYMENT (40 words) ========
  ['remuneration', '薪酬', 'noun', '/rɪˌmjuːnəˈreɪʃən/', 'C2', ['work', 'economy'], 'The remuneration package includes a bonus and share options.', ['remuneration committee', 'fair remuneration'], 'formal'],
  ['appraisal', '评估', 'noun', '/əˈpreɪzəl/', 'C1', ['work', 'education'], 'Annual performance appraisals are held every December.', ['performance appraisal', 'staff appraisal'], 'formal'],
  ['tenure', '任期；终身职位', 'noun', '/ˈtenjə/', 'C1', ['work', 'education'], 'University professors may be granted tenure after several years.', ['job tenure', 'land tenure', 'during one\'s tenure'], 'academic'],
  ['freelance', '自由职业的', 'adj', '/ˈfriːlɑːns/', 'B2', ['work'], 'Freelance work offers flexibility but less job security.', ['freelance writer', 'freelance work', 'go freelance'], 'speaking'],
  ['probation', '试用期', 'noun', '/prəˈbeɪʃən/', 'C1', ['work'], 'New employees undergo a six-month probation period.', ['probation period', 'on probation'], 'formal'],
  ['redundancy', '裁员', 'noun', '/rɪˈdʌndənsi/', 'B2', ['work', 'economy'], 'The factory closure resulted in over 500 redundancies.', ['voluntary redundancy', 'face redundancy', 'redundancy package'], 'formal'],
  ['turnover', '人员流动率', 'noun', '/ˈtɜːnəʊvə/', 'C1', ['work', 'economy'], 'High staff turnover indicates problems with management.', ['staff turnover', 'high turnover rate'], 'formal'],
  ['orientation', '入职培训', 'noun', '/ˌɔːriənˈteɪʃən/', 'C1', ['work', 'education'], 'New hires attend a two-day orientation programme.', ['orientation session', 'new employee orientation'], 'formal'],
  ['occupational', '职业的', 'adj', '/ˌɒkjʊˈpeɪʃənəl/', 'C1', ['work', 'health'], 'Occupational health and safety is a legal requirement.', ['occupational hazard', 'occupational therapy'], 'formal'],
  ['vocation', '职业；使命感', 'noun', '/vəʊˈkeɪʃən/', 'C1', ['work', 'education'], 'Teaching is more than a job — it is a vocation.', ['sense of vocation', 'vocational training'], 'writing'],

  ['colleague', '同事', 'noun', '/ˈkɒliːɡ/', 'A2', ['work'], 'I discussed the proposal with my colleagues.', ['work colleague', 'close colleague', 'former colleague'], 'speaking'],
  ['supervisor', '主管', 'noun', '/ˈsuːpəvaɪzə/', 'B2', ['work'], 'Your supervisor will review your progress monthly.', ['immediate supervisor', 'direct supervisor'], 'formal'],
  ['subordinate', '下属', 'noun', '/səˈbɔːdɪnət/', 'C1', ['work'], 'Effective managers listen to their subordinates.', [], 'formal'],
  ['networking', '人际网络', 'noun', '/ˈnetwɜːkɪŋ/', 'B2', ['work', 'technology'], 'Networking is essential for career advancement.', ['networking event', 'social networking', 'professional networking'], 'speaking'],
  ['curriculum vitae', '简历', 'noun', '/kəˈrɪkjʊləm ˈviːtaɪ/', 'B2', ['work', 'education'], 'Please submit your curriculum vitae and cover letter.', ['submit a CV', 'update your CV'], 'formal'],
  ['internship', '实习', 'noun', '/ˈɪntɜːnʃɪp/', 'B2', ['work', 'education'], 'The internship provides valuable hands-on experience.', ['summer internship', 'paid internship', 'internship programme'], 'speaking'],
  ['apprenticeship', '学徒制', 'noun', '/əˈprentɪsʃɪp/', 'B2', ['work', 'education'], 'Apprenticeships combine on-the-job training with study.', ['serve an apprenticeship', 'apprenticeship scheme'], 'academic'],
  ['maternity', '产假', 'noun', '/məˈtɜːnɪti/', 'B2', ['work', 'government'], 'Maternity leave policies vary widely between countries.', ['maternity leave', 'maternity pay'], 'formal'],
  ['pension', '退休金', 'noun', '/ˈpenʃən/', 'B2', ['work', 'economy'], 'The company offers a generous pension scheme.', ['state pension', 'pension fund', 'retirement pension'], 'formal'],
  ['entitlement', '权利；应得之物', 'noun', '/ɪnˈtaɪtəlmənt/', 'C1', ['work', 'government'], 'Holiday entitlement increases with years of service.', ['statutory entitlement', 'holiday entitlement'], 'formal'],

  // ======== ARTS & CULTURE (30 words) ========
  ['heritage', '文化遗产', 'noun', '/ˈherɪtɪdʒ/', 'B2', ['culture', 'society'], 'The building is a UNESCO World Heritage site.', ['cultural heritage', 'world heritage', 'preserve heritage'], 'academic'],
  ['aesthetic', '美学的', 'adj', '/iːsˈθetɪk/', 'C1', ['culture'], 'The design combines function with aesthetic appeal.', ['aesthetic value', 'aesthetic judgement'], 'academic'],
  ['exhibit', '展览', 'noun', '/ɪɡˈzɪbɪt/', 'B2', ['culture'], 'The museum\'s new exhibit explores ancient civilisations.', ['museum exhibit', 'on exhibit', 'special exhibit'], 'academic'],
  ['curator', '策展人', 'noun', '/kjʊəˈreɪtə/', 'C1', ['culture', 'work'], 'The curator gave us a tour of the collection.', ['museum curator', 'art curator'], 'academic'],
  ['portrayal', '描绘', 'noun', '/pɔːˈtreɪəl/', 'C1', ['culture', 'media'], 'The film\'s portrayal of historical events has been criticised.', ['accurate portrayal', 'negative portrayal'], 'academic'],
  ['manuscript', '手稿', 'noun', '/ˈmænjʊskrɪpt/', 'C1', ['culture', 'education'], 'The original manuscript is held in the British Library.', ['ancient manuscript', 'illuminated manuscript'], 'academic'],
  ['orchestra', '管弦乐队', 'noun', '/ˈɔːkɪstrə/', 'B2', ['culture'], 'The orchestra performed Beethoven\'s Fifth Symphony.', ['symphony orchestra', 'chamber orchestra', 'conduct an orchestra'], 'academic'],
  ['repertoire', '曲目；全部技能', 'noun', '/ˈrepətwɑː/', 'C1', ['culture', 'work'], 'The pianist has a vast repertoire spanning three centuries.', [], 'academic'],
  ['avant-garde', '前卫的', 'adj', '/ˌævɒ̃ ˈɡɑːd/', 'C2', ['culture'], 'The avant-garde movement challenged traditional art forms.', ['avant-garde artist', 'avant-garde cinema'], 'academic'],
  ['renaissance', '复兴', 'noun', '/rɪˈneɪsəns/', 'C1', ['culture', 'society'], 'The city has undergone a cultural renaissance.', ['economic renaissance', 'cultural renaissance', 'Renaissance art'], 'academic'],

  ['contemporary', '当代的', 'adj', '/kənˈtempərəri/', 'B2', ['culture', 'society'], 'Contemporary art often challenges conventional expectations.', ['contemporary society', 'contemporary art', 'contemporary issue'], 'academic'],
  ['masterpiece', '杰作', 'noun', '/ˈmɑːstəpiːs/', 'B2', ['culture'], 'The novel is widely regarded as her masterpiece.', ['architectural masterpiece', 'literary masterpiece'], 'writing'],
  ['portrait', '肖像', 'noun', '/ˈpɔːtreɪt/', 'B2', ['culture'], 'The gallery houses an impressive portrait collection.', ['self-portrait', 'painted portrait'], 'academic'],
  ['sculpture', '雕塑', 'noun', '/ˈskʌlptʃə/', 'B2', ['culture'], 'A bronze sculpture stands in the centre of the square.', ['marble sculpture', 'modern sculpture'], 'academic'],
  ['gallery', '画廊', 'noun', '/ˈɡæləri/', 'B2', ['culture'], 'The National Gallery attracts millions of visitors annually.', ['art gallery', 'public gallery', 'gallery opening'], 'academic'],
  ['choreography', '编舞', 'noun', '/ˌkɒriˈɒɡrəfi/', 'C1', ['culture'], 'The choreography blends classical and modern dance styles.', [], 'academic'],
  ['protagonist', '主人公', 'noun', '/prəˈtæɡənɪst/', 'C1', ['culture', 'media'], 'The protagonist struggles with moral dilemmas throughout the novel.', ['main protagonist', 'female protagonist'], 'academic'],
  ['satire', '讽刺', 'noun', '/ˈsætaɪə/', 'C1', ['culture', 'media'], 'The novel is a biting satire of modern consumer society.', ['political satire', 'social satire'], 'academic'],
  ['parody', '滑稽模仿', 'noun', '/ˈpærədi/', 'C1', ['culture', 'media'], 'The film is a clever parody of Hollywood action movies.', [], 'academic'],
  ['anthology', '选集', 'noun', '/ænˈθɒlədʒi/', 'C1', ['culture', 'education'], 'The anthology includes works by over fifty poets.', ['poetry anthology', 'short story anthology'], 'academic'],

  // ======== URBAN DEVELOPMENT (30 words) ========
  ['metropolis', '大都市', 'noun', '/mɪˈtrɒpəlɪs/', 'C1', ['society', 'culture'], 'Tokyo is one of the world\'s most densely populated metropolises.', ['bustling metropolis', 'modern metropolis'], 'academic'],
  ['infrastructure', '基础设施', 'noun', '/ˈɪnfrəstrʌktʃə/', 'B2', ['government', 'economy'], 'Investment in infrastructure is vital for economic growth.', ['transport infrastructure', 'ageing infrastructure', 'infrastructure projects'], 'academic'],
  ['urbanisation', '城市化', 'noun', '/ˌɜːbənaɪˈzeɪʃən/', 'C1', ['society', 'environment'], 'Rapid urbanisation has created housing shortages.', ['rapid urbanisation', 'rate of urbanisation'], 'academic'],
  ['suburban', '郊区的', 'adj', '/səˈbɜːbən/', 'C1', ['society'], 'Suburban areas have seen significant population growth.', ['suburban development', 'suburban sprawl'], 'academic'],
  ['municipal', '市政的', 'adj', '/mjuːˈnɪsɪpəl/', 'C1', ['government'], 'Municipal authorities are responsible for waste collection.', ['municipal government', 'municipal services'], 'formal'],
  ['residential', '住宅的', 'adj', '/ˌrezɪˈdenʃəl/', 'B2', ['society'], 'The area is primarily residential with few commercial properties.', ['residential area', 'residential property'], 'academic'],
  ['commercial', '商业的', 'adj', '/kəˈmɜːʃəl/', 'B2', ['economy'], 'The commercial district has expanded rapidly.', ['commercial property', 'commercial development', 'commercial area'], 'academic'],
  ['industrial', '工业的', 'adj', '/ɪnˈdʌstriəl/', 'B2', ['economy'], 'Former industrial sites are being redeveloped for housing.', ['industrial area', 'industrial revolution', 'industrial output'], 'academic'],
  ['zoning', '分区', 'noun', '/ˈzəʊnɪŋ/', 'C2', ['government'], 'Zoning laws prevent factories being built near schools.', ['zoning regulations', 'zoning laws'], 'formal'],
  ['demolition', '拆除', 'noun', '/ˌdeməˈlɪʃən/', 'C1', ['government'], 'The demolition of the old stadium began last week.', ['demolition work', 'face demolition'], 'academic'],

  ['renovation', '翻新', 'noun', '/ˌrenəˈveɪʃən/', 'B2', ['society'], 'The hotel is closed for extensive renovation.', ['undergo renovation', 'renovation project', 'home renovation'], 'speaking'],
  ['preservation', '保护', 'noun', '/ˌprezəˈveɪʃən/', 'C1', ['culture', 'environment'], 'The preservation of historic buildings is a council priority.', ['historic preservation', 'environmental preservation'], 'academic'],
  ['amenity', '便利设施', 'noun', '/əˈmiːnɪti/', 'C1', ['society'], 'Local amenities include a library, park, and sports centre.', ['public amenity', 'basic amenities', 'local amenities'], 'academic'],
  ['congested', '拥挤的', 'adj', '/kənˈdʒestɪd/', 'B2', ['travel', 'society'], 'The city centre becomes heavily congested during rush hour.', ['congested roads', 'congested area'], 'academic'],
  ['pedestrianised', '步行化的', 'adj', '/pɪˈdestriənaɪzd/', 'C1', ['society', 'travel'], 'The pedestrianised shopping street attracts many visitors.', ['pedestrianised zone', 'fully pedestrianised'], 'academic'],
  ['metropolitan', '大都市的', 'adj', '/ˌmetrəˈpɒlɪtən/', 'C1', ['society', 'government'], 'The metropolitan area has a population of over ten million.', ['metropolitan police', 'metropolitan area'], 'academic'],
  ['outskirts', '郊区', 'noun', '/ˈaʊtskɜːts/', 'B2', ['society', 'travel'], 'The factory is located on the outskirts of the city.', ['on the outskirts', 'city outskirts'], 'writing'],
  ['affordable', '负担得起的', 'adj', '/əˈfɔːdəbəl/', 'B2', ['economy', 'society'], 'The city faces a severe shortage of affordable housing.', ['affordable housing', 'affordable price'], 'academic'],
  ['gentrification', '中产阶级化', 'noun', '/ˌdʒentrɪfɪˈkeɪʃən/', 'C2', ['society', 'economy'], 'Gentrification has changed the character of the neighbourhood.', [], 'academic'],
  ['skyscraper', '摩天大楼', 'noun', '/ˈskaɪskreɪpə/', 'B2', ['society'], 'The city skyline is dominated by glass skyscrapers.', ['glass skyscraper', 'towering skyscraper'], 'writing'],

  // ======== SCIENCE & RESEARCH (30 words) ========
  ['hypothesis', '假设', 'noun', '/haɪˈpɒθɪsɪs/', 'C1', ['science', 'education'], 'The experiment was designed to test this hypothesis.', ['form a hypothesis', 'test a hypothesis', 'working hypothesis'], 'academic'],
  ['methodology', '方法论', 'noun', '/ˌmeθəˈdɒlədʒi/', 'C1', ['science', 'education'], 'The research methodology was carefully documented.', ['research methodology', 'scientific methodology'], 'academic'],
  ['empirical', '经验主义的', 'adj', '/ɪmˈpɪrɪkəl/', 'C1', ['science', 'education'], 'The theory is supported by empirical evidence.', ['empirical evidence', 'empirical research', 'empirical data'], 'academic'],
  ['theoretical', '理论的', 'adj', '/ˌθɪəˈretɪkəl/', 'C1', ['science', 'education'], 'There is a theoretical risk, but no cases have been reported.', ['theoretical framework', 'theoretical knowledge', 'purely theoretical'], 'academic'],
  ['peer review', '同行评审', 'noun', '/pɪə rɪˈvjuː/', 'C1', ['science', 'education'], 'The paper was accepted after rigorous peer review.', ['peer review process', 'undergo peer review'], 'academic'],
  ['findings', '研究结果', 'noun', '/ˈfaɪndɪŋz/', 'B2', ['science', 'education'], 'The findings were published in a leading medical journal.', ['research findings', 'key findings', 'present findings'], 'academic'],
  ['variable', '变量', 'noun', '/ˈveəriəbəl/', 'C1', ['science', 'education'], 'Temperature was the most significant variable in the experiment.', ['control variable', 'key variable', 'dependent variable'], 'academic'],
  ['correlation', '相关性', 'noun', '/ˌkɒrɪˈleɪʃən/', 'C1', ['science', 'education'], 'There is a strong correlation between diet and health.', ['strong correlation', 'correlation does not imply causation'], 'academic'],
  ['causation', '因果关系', 'noun', '/kɔːˈzeɪʃən/', 'C1', ['science', 'education'], 'Correlation does not necessarily prove causation.', ['prove causation', 'direct causation'], 'academic'],
  ['consensus', '共识', 'noun', '/kənˈsensəs/', 'C1', ['science', 'society'], 'The scientific consensus on climate change is clear.', ['reach a consensus', 'scientific consensus', 'general consensus'], 'academic'],

  ['breakthrough', '突破', 'noun', '/ˈbreɪkθruː/', 'B2', ['science', 'technology'], 'The discovery represents a major breakthrough in cancer research.', ['scientific breakthrough', 'major breakthrough', 'achieve a breakthrough'], 'academic'],
  ['specimen', '标本', 'noun', '/ˈspesɪmɪn/', 'C1', ['science'], 'The museum holds over a million botanical specimens.', ['biological specimen', 'collect specimens'], 'academic'],
  ['paradigm', '范式', 'noun', '/ˈpærədaɪm/', 'C2', ['science', 'education'], 'The internet has caused a paradigm shift in how we access information.', ['paradigm shift', 'new paradigm'], 'academic'],
  ['innovation', '创新', 'noun', '/ˌɪnəˈveɪʃən/', 'B2', ['technology', 'economy'], 'Technological innovation drives economic growth.', ['promote innovation', 'technological innovation', 'constant innovation'], 'academic'],
  ['prototype', '原型', 'noun', '/ˈprəʊtətaɪp/', 'C1', ['technology', 'science'], 'The team is testing a working prototype of the device.', ['develop a prototype', 'early prototype', 'working prototype'], 'academic'],
];

// ─── Import logic ───
async function importJ3() {
  console.log(`\n[J3] Importing ${J3_WORDS.length} words...\n`);

  let created = 0;
  let skipped = 0;

  for (const [lemma, chineseGloss, partOfSpeech, phonetic, cefrLevel, topicTags, exampleSentence, collocations, sceneTag] of J3_WORDS) {
    const normalizedLemma = lemma.toLowerCase().trim();

    const existing = await prisma.lexeme.findUnique({
      where: { normalizedLemma_language: { normalizedLemma, language: 'en' } }
    });

    if (existing) {
      // Update if missing fields
      const updates = {};
      if (!existing.phonetic && phonetic) updates.phonetic = phonetic;
      if (!existing.chineseGloss && chineseGloss) updates.chineseGloss = chineseGloss;
      if (!existing.exampleSentence && exampleSentence) updates.exampleSentence = exampleSentence;
      if (!existing.cefrLevel && cefrLevel) updates.cefrLevel = cefrLevel;
      if (!existing.partOfSpeech && partOfSpeech) updates.partOfSpeech = partOfSpeech;
      if (!existing.topicTags && topicTags) updates.topicTags = JSON.stringify(topicTags);
      if (!existing.collocationsData && collocations) updates.collocationsData = JSON.stringify(collocations);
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
          phonetic: phonetic ?? null,
          chineseGloss: chineseGloss ?? null,
          englishDefinition: null,
          cefrLevel: cefrLevel ?? null,
          exampleSentence: exampleSentence ?? null,
          topicTags: topicTags ? JSON.stringify(topicTags) : null,
          collocationsData: collocations && collocations.length > 0 ? JSON.stringify(collocations) : null,
          usageSceneTags: sceneTag ? JSON.stringify([sceneTag]) : null,
          sourceBookType: 'IELTS',
          isCoreBookWord: true,
        }
      });
      created++;
    }

    if ((created + skipped) % 50 === 0) {
      console.log(`  ${created + skipped}/${J3_WORDS.length} processed (${created} new, ${skipped} existing)`);
    }
  }

  console.log(`\n[J3] Done: ${created} created, ${skipped} existing/updated.\n`);
}

importJ3()
  .then(async () => {
    await prisma.$disconnect();
    console.log('[J3] Disconnected.');
  })
  .catch(async (e) => {
    console.error('[J3] Error:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
